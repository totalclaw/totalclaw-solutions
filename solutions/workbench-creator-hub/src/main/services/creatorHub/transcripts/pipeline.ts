/**
 * 文案提取 · 提取流水线（L01–L03）：字幕直读（0 成本）→ 本机语音转写 → 本机画面识别兜底。
 *
 *   ① 内封文字字幕轨（ffmpeg 抽成 SRT）/ 媒体旁边的同名 .srt / .vtt；
 *   ② 有音轨：抽 16k 单声道 WAV → 按停顿切 ≤15 秒小段 → 宿主本机 Whisper 逐段转写 → 段内拆句按字数对轨；
 *      听不到人声（纯音乐 / 空镜）就落到 ③；
 *   ③ 有画面：按间隔抽关键帧 → 系统文字识别 → 相邻帧相同文字合并成段、去掉每帧都有的水印 / 账号名；
 *   图片直接识别；纯文字动态 / 粘贴的文字直接按段落用。
 * 每一步之间检查取消；临时文件放系统临时目录，结束就删。
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { CreatorHubError } from '../core';
import { compactText } from '../extract';
import type { Engines } from './engines';
import { sidecarSubtitleCandidates } from './exporters';
import { extractAudioWav, extractSubtitleTrack, probeMedia, readWavHeader, readWavSlice, sampleFrames, wavEnergyFrames, type JobSignal } from './media';
import { hasAudio, hasRealVideo, mergeOcrFrames, ocrStep, pickSubtitleStream, planChunks, silencesFromFrames, splitSentences } from './segments';
import { parseSubtitle, tidySegments } from './subtitle';
import type { ExtractMode, Segment, TranscriptItem, TranscriptKind, TranscriptMethod, TranscriptRaw, TranscriptSettings } from './types';

export type Step = 'subtitle' | 'asr' | 'ocr' | 'text';

/** 按素材类型与提取方式决定依次尝试哪些办法 */
export function methodOrder(kind: TranscriptKind, mode: ExtractMode): Step[] {
  if (kind === 'text') return ['text'];
  if (kind === 'image') return ['ocr'];
  if (kind === 'audio') return mode === 'auto' ? ['subtitle', 'asr'] : mode === 'ocr' ? [] : [mode];
  return mode === 'auto' ? ['subtitle', 'asr', 'ocr'] : [mode];
}

/** 文字够不够算「提到了」：去标点空白后至少 4 个字 */
export function enoughText(segs: Segment[]): boolean {
  return compactText(segs.map((s) => s.text).join('')).length >= 4;
}

/** 纯文字 → 段落 */
export function textSegments(text: string): Segment[] {
  return String(text || '')
    .replace(/\r\n?/g, '\n')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2000)
    .map((t) => ({ start: 0, end: 0, text: t.slice(0, 2000) }));
}

export interface ExtractResult {
  method: TranscriptMethod;
  raw: TranscriptRaw;
  notes: string[];
}

export interface ExtractDeps {
  engines: Engines;
  signal: JobSignal;
  /** 阶段与进度（0–1）回报 */
  report(stage: string, progress?: number): void;
  /** 本工作台写过的旁路文件（读同名字幕时跳过） */
  ours: Set<string>;
}

const MAX_SUB_FILE = 5 * 1024 * 1024;
const MAX_FRAMES = 120;
const OCR_BATCH = 12;

export async function extractItem(item: TranscriptItem, settings: TranscriptSettings, deps: ExtractDeps): Promise<ExtractResult> {
  const notes: string[] = [];
  const { signal, report, engines } = deps;
  const order = methodOrder(item.kind, item.mode);
  if (!order.length) throw new CreatorHubError('BAD_MODE', i18nT('音频没有画面，不能用画面识别；请换成「自动」或「本机语音转写」'));

  if (item.kind === 'text') {
    const segments = textSegments(item.textInput || item.title);
    if (!segments.length) throw new CreatorHubError('NO_TEXT', i18nT('这条素材没有文字'));
    return { method: 'text', raw: { segments, timed: false }, notes };
  }

  if (item.kind === 'image') {
    const images = (item.images?.length ? item.images : [item.mediaPath || '']).filter(Boolean);
    if (!engines.ocrAvailable()) throw new CreatorHubError('NO_OCR', i18nT('本机画面识别目前只在 macOS 上可用（用系统自带的文字识别）；这台电脑上图片提不了文字'));
    const segments: Segment[] = [];
    for (let i = 0; i < images.length; i += OCR_BATCH) {
      signal.throwIfCancelled();
      report(i18nT('本机画面识别 {a}/{b}', { a: Math.min(images.length, i + OCR_BATCH), b: images.length }), i / images.length);
      const batch = images.slice(i, i + OCR_BATCH);
      const map = await engines.ocrImages(batch);
      for (const p of batch) {
        const t = (map.get(p) || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(' ');
        if (t) segments.push({ start: 0, end: 0, text: t });
      }
    }
    if (!enoughText(segments)) throw new CreatorHubError('NO_TEXT', i18nT('图片上没有识别到文字'));
    return { method: 'ocr', raw: { segments, timed: false }, notes };
  }

  // ── 视频 / 音频 ──
  const file = item.mediaPath || '';
  const tools = await engines.tools();
  if (!tools.ffmpeg) throw new CreatorHubError('NO_FFMPEG', i18nT('找不到 ffmpeg（本机处理音视频要用）：请重新安装应用，或在电脑上装好 ffmpeg 后重启'));
  signal.throwIfCancelled();
  report(i18nT('读取媒体信息'), 0.02);
  const info = await probeMedia(tools.ffmpeg, file, signal);
  if (!info.streams.length) throw new CreatorHubError('BAD_MEDIA', i18nT('读不出这个文件里的音视频，文件可能损坏或格式不支持'));
  const duration = info.durationSec;

  for (const step of order) {
    signal.throwIfCancelled();
    if (step === 'subtitle') {
      const r = await trySubtitles(tools.ffmpeg, file, info, deps);
      if (r) return { method: 'subtitle', raw: { ...r, durationSec: duration || undefined }, notes };
      notes.push(i18nT('没有内封字幕，也没有同名字幕文件'));
      continue;
    }
    if (step === 'asr') {
      if (!hasAudio(info)) { notes.push(i18nT('文件里没有音轨')); continue; }
      const status = await engines.status(settings.model);
      if (!status.asrRuntime) { notes.push(i18nT('本机语音转写运行时不可用')); continue; }
      if (!status.model) { notes.push(i18nT('还没有可用的本机语音模型')); continue; }
      const r = await runAsr(tools.ffmpeg, file, settings, deps);
      if (enoughText(r.segments)) return { method: 'asr', raw: { ...r, durationSec: duration || r.durationSec }, notes: [...notes, ...r.notes] };
      notes.push(...r.notes, i18nT('没有听到人声（可能是纯音乐或空镜）'));
      continue;
    }
    if (step === 'ocr') {
      if (!hasRealVideo(info)) { notes.push(i18nT('没有画面可识别')); continue; }
      if (!engines.ocrAvailable()) { notes.push(i18nT('本机画面识别目前只在 macOS 上可用')); continue; }
      const segs = await runVideoOcr(tools.ffmpeg, file, duration, deps);
      if (enoughText(segs)) return { method: 'ocr', raw: { segments: segs, timed: true, durationSec: duration || undefined }, notes };
      notes.push(i18nT('画面上没有识别到文字'));
    }
  }
  throw new CreatorHubError('NO_TEXT', i18nT('没有提到文字：{p0}', { p0: [...new Set(notes)].join('；') || i18nT('原因不明') }));
}

async function trySubtitles(ffmpeg: string, file: string, info: Awaited<ReturnType<typeof probeMedia>>, deps: ExtractDeps): Promise<Pick<TranscriptRaw, 'segments' | 'timed' | 'subtitleSource'> | null> {
  const track = pickSubtitleStream(info.streams);
  if (track) {
    deps.report(i18nT('读取内封字幕'), 0.05);
    try {
      const segs = await extractSubtitleTrack(ffmpeg, file, track.index, deps.signal);
      if (enoughText(segs)) return { segments: segs, timed: true, subtitleSource: i18nT('内封字幕轨 #{n}{p0}', { n: track.index, p0: track.lang ? ` (${track.lang})` : '' }) };
    } catch (e) {
      if ((e as Error)?.message === 'cancelled') throw e;
      /* 抽不出来就看同名字幕文件 */
    }
  }
  let entries: string[] = [];
  try { entries = readdirSync(dirname(file)); } catch { entries = []; }
  for (const cand of sidecarSubtitleCandidates(file, entries, deps.ours)) {
    try {
      if (statSync(cand).size > MAX_SUB_FILE) continue;
      const segs = parseSubtitle(readFileSync(cand, 'utf8'));
      if (enoughText(segs)) {
        deps.report(i18nT('读取同名字幕文件'), 0.05);
        return { segments: segs, timed: true, subtitleSource: cand };
      }
    } catch { /* 读不了的跳过 */ }
  }
  return null;
}

async function runAsr(ffmpeg: string, file: string, settings: TranscriptSettings, deps: ExtractDeps): Promise<TranscriptRaw & { notes: string[] }> {
  const { signal, report, engines } = deps;
  const dir = mkdtempSync(join(tmpdir(), 'ch-tr-'));
  const notes: string[] = [];
  try {
    report(i18nT('提取音轨'), 0.05);
    const wav = join(dir, 'audio.wav');
    await extractAudioWav(ffmpeg, file, wav, signal);
    signal.throwIfCancelled();
    const h = readWavHeader(wav);
    if (!h || h.bitsPerSample !== 16) throw new CreatorHubError('BAD_MEDIA', i18nT('音轨转换失败'));
    const durationSec = h.dataLength / (h.sampleRate * h.channels * 2);
    report(i18nT('按停顿切分'), 0.08);
    const chunks = planChunks(durationSec, silencesFromFrames(wavEnergyFrames(wav, h)));
    const segments: Segment[] = [];
    let model: string | undefined;
    let downgradedFrom: string | undefined;
    let language: string | undefined;
    let uncertain = false;
    let failures = 0;
    for (let i = 0; i < chunks.length; i += 1) {
      signal.throwIfCancelled();
      const c = chunks[i];
      report(i18nT('本机语音转写 {a}/{b}', { a: i + 1, b: chunks.length }), 0.1 + (0.85 * i) / Math.max(1, chunks.length));
      const r = await engines.transcribe(readWavSlice(wav, h, c.start, c.end), {
        model: settings.model,
        language: settings.language,
        // 第一段要等模型加载（large-v3 冷启动十几秒）
        timeoutMs: i === 0 ? 180_000 : 120_000,
      });
      if (!r.ok) {
        if (r.unavailable) throw new CreatorHubError('ASR_UNAVAILABLE', i18nT('本机语音转写不可用：{p0}', { p0: r.error || '' }));
        failures += 1;
        if (failures >= 3) throw new CreatorHubError('ASR_FAILED', i18nT('本机语音转写连续出错：{p0}', { p0: r.error || '' }));
        continue;
      }
      failures = 0;
      model = r.model || model;
      downgradedFrom = r.downgradedFrom || downgradedFrom;
      language = r.language || language;
      if (r.uncertain) uncertain = true;
      segments.push(...splitSentences(r.text || '', c.start, c.end));
    }
    if (downgradedFrom && model) notes.push(i18nT('{p0} 模型还没下载，这次用的是 {p1}（准确度低一些）', { p0: downgradedFrom, p1: model }));
    return { segments: tidySegments(segments), timed: true, durationSec, model, downgradedFrom, language, ...(uncertain ? { uncertain } : {}), notes };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function runVideoOcr(ffmpeg: string, file: string, duration: number, deps: ExtractDeps): Promise<Segment[]> {
  const { signal, report, engines } = deps;
  const dir = mkdtempSync(join(tmpdir(), 'ch-ocr-'));
  try {
    const step = ocrStep(duration);
    report(i18nT('抽取关键帧'), 0.1);
    const frames = await sampleFrames(ffmpeg, file, dir, step, MAX_FRAMES, signal);
    const texts: Array<{ t: number; text: string }> = [];
    for (let i = 0; i < frames.length; i += OCR_BATCH) {
      signal.throwIfCancelled();
      report(i18nT('本机画面识别 {a}/{b}', { a: Math.min(frames.length, i + OCR_BATCH), b: frames.length }), 0.15 + (0.8 * i) / Math.max(1, frames.length));
      const batch = frames.slice(i, i + OCR_BATCH);
      const map = await engines.ocrImages(batch.map((f) => f.path));
      for (const f of batch) texts.push({ t: f.t, text: map.get(f.path) || '' });
    }
    return mergeOcrFrames(texts, step);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
