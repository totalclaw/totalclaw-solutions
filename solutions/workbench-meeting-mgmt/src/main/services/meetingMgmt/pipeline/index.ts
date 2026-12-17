/**
 * 会议处理流水线与 AI 生成（代理 B）。接口见 docs/meeting-mgmt-workbench.md 3.1 节「B → A」。
 *
 * 录音 / 录屏：
 *   提取音轨（任意格式 → 16k 单声道 wav，多份首尾相接）
 *   → 按停顿切片（能量自适应门限，在空白处切；见 slice.ts）
 *   → 每片单独用本机 Whisper 转写 + 单独提 CAM++ 声纹（多进程并行，每个进程一批几片一起送进模型批量计算）
 *   → 聚类 + 和本场参会人声纹比对（见 diarize.ts）→ 连续同一人的片合并成一条发言段
 *   → 每位发言人截一段 5~8 秒试听片段 → 模型整理议题 / 决议 / 3 行摘要（规则兜底）。
 * 文字记录：解析 → 按昵称匹配员工 → 整理。
 *
 * 只在本机处理：音频不上传、不发给任何外部服务；模型（llm）只收到转写文字（由调用方注入，用户在 App 里选的那个）。
 */
import { createHash } from 'crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Converter } from 'opencc-js/t2cn';
import { t as i18nT } from '@totalclaw/i18n';
import type { MmMeetingFile, MmProcessStage, MmSegment, MmSpeakerSlot } from '../../../../shared/meetingMgmt/types';
import { abortError, classifyMeetingFile, concatWav16k, convertToWav16k, ensureFreeSpace, frameEnergiesDb, isDiskFullError, meetingDecodeBytesNeeded, probeAudioStreams, QUIET_TARGET_DB, readPcmRange, readWavInfo, wavHeader, type MediaKind } from './audio';
import { planSlices, type PlannedSlice } from './slice';
import { cloudTranscribe } from '../cloudAsr';
import { asrEngineLabel, asrModelArg, autoParallelism, pickMeetingAsrEngine, pipelineConfig, resolveMeetingRuntime, type AgentAsrResult, type MeetingAsrPick, type MeetingRuntime } from './runtime';
import { detectLanguage, detectOverlaps, isMeetingWorkerError, runSlices, type SliceOutput } from './workerPool';
import { diarize } from './diarize';
import { refineSlicesBySpeaker } from './segment';
import { organizeMinutes } from './organize';
import { parseTranscriptFile, joinTexts } from './transcriptParse';
import { asrInitialPrompt } from './prompts';
import { normalizeSpokenNumbersZh, proofreadSegments, stripAsrArtifacts, transferPunctuation } from './proofread';
import { ASR_HALLUCINATIONS } from './matchWords';
import { AUDIO_FILE, CLIP_DIR, clipPathFor, cutClip, workerSpecFor } from './voiceprint';
import { splitSentences } from './util';
import { hotwordsFromGlossary } from './hotwordModel';
import { transplantGlossaryTerms } from './glossaryTransplant';
import { asrChunkAudio, planAsrChunks } from './asrChunks';
import type { PipelineInput, PipelineResult } from './types';

export type { MmLlm, PipelineInput, PipelineResult } from './types';
export { diffPlanItems, generatePlan, revisePlan, type PlanReviseResult } from './plan';
export { organizeMinutes } from './organize';
export { buildReportStats, generateWeeklyReport, generateProjectSummary, isTaskOverdue, projectSummaryMaterial } from './reports';
export { enrollVoiceprint, exportSpeakerClip, meetingVoiceSample } from './voiceprint';
export { configureMeetingPipeline, type MeetingPipelineConfig } from './runtime';
export { classifyMeetingFile, mediaKindByExt, AUDIO_EXTS, VIDEO_EXTS, TRANSCRIPT_EXTS } from './audio';

/** 合并同一人连续发言的上限：太长的一段在界面上改不动 */
const MERGE_MAX_SEC = 120;
const MERGE_MAX_CHARS = 600;
/** 同一人前后两片之间停了这么久就另起一段 */
const MERGE_MAX_GAP_SEC = 10;

type Report = (stage: MmProcessStage, progress: number, text?: string) => void;

/** 进度只增不减、同阶段 0.5 秒内不重复推；回调抛错不影响处理 */
function makeReporter(onStage: PipelineInput['onStage']): Report {
  let lastStage = '';
  let lastP = -1;
  let lastAt = 0;
  return (stage, progress, text) => {
    const p = Math.max(lastP, Math.min(100, Math.round(progress)));
    const now = Date.now();
    if (!text && stage === lastStage && (p === lastP || now - lastAt < 500)) return;
    lastStage = stage;
    lastP = p;
    lastAt = now;
    try { onStage(stage, p, text); } catch { /* 调用方的问题不打断处理 */ }
  };
}

function checkAbort(signal?: AbortSignal): void {
  if (signal?.aborted) throw abortError();
}

const normForMatch = (s: string) => s.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
const HALLU_NORM = ASR_HALLUCINATIONS.map(normForMatch);

/** 繁体 → 大陆简体（OpenCC 完整字典 + 词组）。不带提示转写时 Whisper 约 7% 的字出繁体 */
const toSimplified = Converter({ from: 't', to: 'cn' });
export function simplifyZh(text: string, lang: string | null): string {
  if (!text || (lang && !lang.startsWith('zh'))) return text;
  return fullWidthPunct(toSimplified(text));
}

/**
 * 中文里的半角标点换成全角（Whisper 常输出「今天开个短会,主要…」）。只换挨着汉字的，
 * 数字里的「1,000」「10:30」「3.5」和英文句子不动。（i18n-ignore：转写文本的规整规则，不是文案）
 */
const HALF_TO_FULL: Record<string, string> = { ',': '，', '?': '？', '!': '！', ':': '：', ';': '；' };
export function fullWidthPunct(text: string): string {
  return text.replace(/([\u3400-\u9fff\uff00-\uffef])\s*([,?!:;])\s*|([,?!:;])\s*(?=[\u3400-\u9fff])/g,
    (_m, before: string | undefined, p1: string | undefined, p2: string | undefined) => (before ? before + HALF_TO_FULL[p1!] : HALF_TO_FULL[p2!]));
}

/**
 * 这一片的转写里有没有句子只是在念 initial_prompt（整句都包含在提示词里）。
 * 实测（67 分钟远场录音）：27.5% 的发言，Whisper 带提示时只输出「请使用简体中文转写」，
 * 内容整片丢掉；同样的片不带提示重转 0/30 念提示、绝大多数有字。
 */
export function echoesPrompt(raw: string, prompt: string): boolean {
  const p = normForMatch(prompt || '');
  if (!p || !raw) return false;
  return splitSentences(String(raw).replace(/\s+/g, ' ').trim()).some(s => {
    const n = normForMatch(s);
    return n.length >= 4 && p.includes(n);
  });
}

/** 有这么多秒的有效发声才值得重转（太短的多半真是杂音） */
const RETRY_MIN_SPEECH_SEC = 1;
/** 切段前先滤掉这个频率以下的底噪（空调、风扇），见 audio.ts frameEnergiesDb */
const SLICE_HIGHPASS_HZ = 200;

/** 一句话除了幻听词以外最多还有这么多字，才当它整句是幻听（「字幕由 Amara.org 社区提供」除「字幕由」外 12 个字） */
const HALLU_SENTENCE_SLACK = 14;

/** 转写文字清理：去模型泄漏标签 / 幻听、中文之间的空格去掉、提示词回声 / 静音幻听句整句丢掉 */
export function cleanAsrText(text: string, names: string[] = []): string {
  let t = stripAsrArtifacts(text);
  if (!t) return '';
  t = t.replace(/(?<=[㐀-鿿　-〿＀-￯])\s+(?=[㐀-鿿　-〿＀-￯])/g, '');
  const namesNorm = names.length ? normForMatch(names.join('')) : '';
  const kept = splitSentences(t).filter(s => {
    const n = normForMatch(s);
    if (!n) return false;
    // 幻听句是短短一句（「谢谢观看」「字幕由 XX 提供」）。FireRedASR2 的结果没有标点，一整块（最长 18 秒）就是「一句」，
    // 里面真说到「字幕由市场部做」时不能把整块发言删掉：只有这句基本就是那句幻听时才丢
    if (HALLU_NORM.some(h => h && n.includes(h) && n.length <= h.length + HALLU_SENTENCE_SLACK)) return false;
    // 只念了一串参会人姓名：多半是 initial_prompt 回声
    if (namesNorm && n.length >= 4 && namesNorm.includes(n)) return false;
    return true;
  });
  return joinTexts(kept);
}

/** 切片 + 标签 + 文字 → 发言段（连续同一人的合并；可选同步合并对应的辅助转写文本） */
export function buildSegments(slices: Array<{ start: number; end: number }>, texts: string[], labels: string[]): MmSegment[] {
  return buildSegmentsWithAlts(slices, texts, labels).segments;
}

function buildSegmentsWithAlts(
  slices: Array<{ start: number; end: number }>,
  texts: string[],
  labels: string[],
  alts?: Array<string | undefined>,
): { segments: MmSegment[]; altTexts: Array<string | undefined> } {
  const segments: MmSegment[] = [];
  const altTexts: Array<string | undefined> = [];
  let cur: { start: number; end: number; label: string; parts: string[]; altParts: string[]; chars: number } | null = null;
  const flush = () => {
    if (!cur) return;
    const text = joinTexts(cur.parts);
    if (text) {
      segments.push({ id: `seg_${segments.length + 1}`, start: round2(cur.start), end: round2(cur.end), speakerLabel: cur.label, text });
      const altJoined = joinTexts(cur.altParts);
      altTexts.push(altJoined || undefined);
    }
    cur = null;
  };
  slices.forEach((s, i) => {
    const text = (texts[i] || '').trim();
    if (!text) return;
    const alt = (alts?.[i] || '').trim();
    const label = labels[i] || 'S1';
    if (cur && cur.label === label && s.start - cur.end <= MERGE_MAX_GAP_SEC && s.end - cur.start <= MERGE_MAX_SEC && cur.chars + text.length <= MERGE_MAX_CHARS) {
      cur.end = s.end;
      cur.parts.push(text);
      if (alt) cur.altParts.push(alt);
      cur.chars += text.length;
      return;
    }
    flush();
    cur = { start: s.start, end: s.end, label, parts: [text], altParts: alt ? [alt] : [], chars: text.length };
  });
  flush();
  return { segments, altTexts };
}

function round2(x: number): number {
  return Math.round(x * 100) / 100;
}

/** 切片的 PCM 做成 wav 的 base64（agent 转写用） */
/** 从 16k wav 里截一段（秒），返回完整 wav 的 base64（转写上传、逐段播放共用） */
export function sliceWavBase64(wavPath: string, s: { start: number; end: number }): string {
  const info = readWavInfo(wavPath);
  const pcm = readPcmRange(wavPath, info, s.start, s.end);
  const data = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  return Buffer.concat([wavHeader(data.length), data]).toString('base64');
}

interface Classified { file: MmMeetingFile; kind: MediaKind }

async function classifyAll(files: MmMeetingFile[], rt: () => Promise<MeetingRuntime>, signal?: AbortSignal): Promise<Classified[]> {
  const out: Classified[] = [];
  for (const f of files) {
    checkAbort(signal);
    if (!f.path || !existsSync(f.path)) throw new Error(i18nT('文件「{p0}」已不在本机，请重新上传', { p0: f.name }));
    const c = await classifyMeetingFile(f.path, f.name, (await rt()).ffprobe, signal);
    if (!c) throw new Error(i18nT('文件「{p0}」的格式不支持（没有音轨，也不是文字记录）', { p0: f.name }));
    out.push({ file: f, kind: c.kind });
  }
  return out;
}

export async function runMeetingPipeline(input: PipelineInput): Promise<PipelineResult> {
  const report = makeReporter(input.onStage);
  const { signal } = input;
  if (!input.files?.length) throw new Error(i18nT('还没有上传会议文件'));
  mkdirSync(input.workDir, { recursive: true });
  let rtCache: Promise<MeetingRuntime> | null = null;
  const rt = () => (rtCache ||= resolveMeetingRuntime());
  try {
    report('extract', 0, i18nT('开始处理 {p0} 个文件', { p0: input.files.length }));
    const classified = await classifyAll(input.files, rt, signal);
    const media = classified.filter(c => c.kind !== 'transcript');
    const transcripts = classified.filter(c => c.kind === 'transcript');
    if (media.length) {
      if (transcripts.length) report('extract', 1, i18nT('同时上传了录音和文字记录，以录音为准（文字记录不参与转写）'));
      return await runAudio(input, media.map(m => m.file), await rt(), report);
    }
    return await runTranscripts(input, transcripts.map(t => t.file), report);
  } catch (e: any) {
    if (e?.aborted || signal?.aborted) throw abortError();
    const msg = String(e?.message || e || '');
    // 已经分好类的错误（语音进程崩溃 / 内存不足 / 磁盘写满 / 带错误码的「模型没下载」…）原样给：
    // 不包一层，也不丢 kind / code / detail（自动修复按它们判断；英文界面下文案没有汉字，以前会被包掉）
    if (isMeetingWorkerError(e) || isDiskFullError(e) || (typeof e?.code === 'string' && e.code)) throw e;
    // 自己抛的中文错误原样给；意外错误包一层
    if (/[一-鿿]/.test(msg)) throw e;
    const err = new Error(i18nT('会议处理失败：{p0}', { p0: msg.slice(0, 200) || i18nT('未知错误') }));
    // 诊断详情会显示在处理记录里（手机页也看得到）：只放错误类型和原文，不放 JS 调用栈（里面是本机路径）
    (err as any).detail = `${e?.name || 'Error'}: ${msg.slice(0, 500)}`;
    throw err;
  }
}

async function runTranscripts(input: PipelineInput, files: MmMeetingFile[], report: Report): Promise<PipelineResult> {
  report('parse', 2, i18nT('解析文字记录'));
  const segments: MmSegment[] = [];
  const speakers: MmSpeakerSlot[] = [];
  let offset = 0;
  let meetingTime: number | undefined;
  let declared = 0;
  for (let k = 0; k < files.length; k++) {
    checkAbort(input.signal);
    const f = files[k]!;
    const parsed = await parseTranscriptFile(f.path, f.name, { attendees: input.attendees });
    // 开头写了「2026-12-01 14:00-14:40」：会议时间与时长按它，不按创建时刻 / 字数估（B-105）
    if (meetingTime === undefined && parsed.meetingTime) meetingTime = parsed.meetingTime;
    declared = parsed.declaredDurationSec && declared >= 0 ? declared + parsed.declaredDurationSec : -1;
    for (const s of parsed.segments) segments.push({ ...s, id: `seg_${segments.length + 1}`, start: round2(s.start + offset), end: round2(s.end + offset) });
    for (const sp of parsed.speakers) if (!speakers.some(x => x.label === sp.label)) speakers.push(sp);
    offset += (parsed.durationSec || 0) + (parsed.segments.length ? 1 : 0);
    report('parse', 2 + Math.round(((k + 1) / files.length) * 48));
  }
  if (!segments.length) throw new Error(i18nT('文字记录里没有可识别的发言内容'));
  const matched = speakers.filter(s => s.personId).length;
  report('parse', 50, i18nT('解析出 {p0} 段发言、{p1} 位发言人，其中 {p2} 位已按昵称匹配到员工', { p0: segments.length, p1: speakers.length, p2: matched }));
  const durationSec = declared > 0 ? declared : offset > 0 ? Math.round(offset) : undefined;
  const r = await finish(input, segments, speakers, durationSec, report, 50);
  return meetingTime ? { ...r, meetingTime } : r;
}

async function finish(input: PipelineInput, segments: MmSegment[], speakers: MmSpeakerSlot[], durationSec: number | undefined, report: Report, from: number): Promise<PipelineResult> {
  checkAbort(input.signal);
  report('organize', from, i18nT('整理议题、决议与摘要'));
  const byId = new Map(input.attendees.map(p => [p.id, p.name]));
  const speakerNames: Record<string, string> = {};
  for (const s of speakers) speakerNames[s.label] = (s.personId && byId.get(s.personId)) || s.label;
  // 大模型整理不收取消信号（最长约 12 分钟）：用户取消时不等它，立刻结束这一场，后面排队的会议才能马上开始
  const org = await raceAbort(organizeMinutes({
    segments,
    speakerNames,
    attendeeNames: input.attendees.map(p => p.name),
    llm: input.llm,
    prompt: input.organizePrompt,
  }), input.signal);
  checkAbort(input.signal);
  if (org.note) report('organize', 99, org.note);
  report('done', 100, i18nT('处理完成：{p0} 段发言、{p1} 个议题、{p2} 项决议', { p0: org.segments.length, p1: org.topics.length, p2: org.decisions.length }));
  return { segments: org.segments, speakers, topics: org.topics, decisions: org.decisions, summaryLines: org.summaryLines, durationSec };
}

async function runAudio(input: PipelineInput, files: MmMeetingFile[], rt: MeetingRuntime, report: Report): Promise<PipelineResult> {
  const { signal, workDir } = input;
  const cfg = pipelineConfig();
  if (!rt.ffmpeg) throw new Error(i18nT('找不到 ffmpeg，无法处理录音'));

  // 1. 提取音轨
  const tmp = join(workDir, '_audio');
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const wav = join(workDir, AUDIO_FILE);
  let offsets: number[] = [0];
  let partSec: number[] = [];
  // 中间文件（每份文件解出来的 part-k.wav）失败 / 取消时也删掉，不在会议目录里留一份完整录音的副本
  try {
    // 先估一下要多少磁盘（16k 单声道 wav + 拼接副本），不够就直接说，别跑到一半才报「文件可能已损坏」
    if (rt.ffprobe) {
      let total = 0;
      for (const f of files) {
        const pr = await probeAudioStreams(rt.ffprobe, f.path, signal).catch(() => null);
        total += pr?.duration || 0;
      }
      if (total > 0) ensureFreeSpace(workDir, meetingDecodeBytesNeeded(total, files.length));
    }
    const parts: string[] = [];
    for (let k = 0; k < files.length; k++) {
      checkAbort(signal);
      report('extract', 1 + Math.round((k / files.length) * 4), i18nT('正在提取音轨（{p0}/{p1}）', { p0: k + 1, p1: files.length }));
      const p = join(tmp, `part-${k}.wav`);
      const cv = await convertToWav16k(rt.ffmpeg, files[k]!.path, p, files[k]!.name, signal, { ffprobe: rt.ffprobe || undefined });
      if (cv && cv.tracks > 1) report('extract', 1 + Math.round(((k + 1) / files.length) * 4), i18nT('{p0} 里有 {p1} 条音轨，已合在一起转写', { p0: files[k]!.name, p1: cv.tracks }));
      if (cv && cv.gainDb > 0) {
        // 「很小」= 放大前的说话电平离正常音量差 15dB 以上；只是偏低（-26 ~ -35dBFS）的说「偏小」。
        // 看电平、不看放大了多少：一直有很响的低频声时放大会受限，只放大了 10dB 的录音原来可能是 -45dBFS
        const args = { p0: files[k]!.name, p1: Math.round(cv.gainDb) };
        const veryQuiet = cv.speechDb != null ? cv.speechDb <= QUIET_TARGET_DB - 15 : cv.gainDb >= 15;
        report('extract', 1 + Math.round(((k + 1) / files.length) * 4), veryQuiet
          ? i18nT('{p0} 录音音量很小，已自动放大 {p1} dB', args)
          : i18nT('{p0} 录音音量偏小，已自动放大 {p1} dB', args));
      }
      parts.push(p);
    }
    // 每份文件在转写时间轴上的起点与长度（按发言导出时回到原文件截取用）：按解出来的音轨实际长度算，不信文件头时长
    partSec = parts.map((p) => { try { return readWavInfo(p).duration; } catch { return 0; } });
    if (parts.length === 1) renameSync(parts[0]!, wav);
    else offsets = await concatWav16k(parts, wav);
  } finally {
    try { rmSync(tmp, { recursive: true, force: true }); } catch { /* 删不掉不影响处理结果 */ }
  }
  const audioTimeline = files.map((f, k) => ({ fileId: f.id, offsetSec: Math.round((offsets[k] ?? 0) * 1000) / 1000, durationSec: Math.round((partSec[k] ?? 0) * 1000) / 1000 }));
  const info = readWavInfo(wav);
  const durationSec = Math.round(info.duration);
  if (info.duration < 0.5) throw new Error(i18nT('录音太短，没有可转写的内容'));

  // 2. 按停顿切片
  checkAbort(signal);
  const rawDb = frameEnergiesDb(wav, info, 10, { highPassHz: SLICE_HIGHPASS_HZ });
  let slices: PlannedSlice[] = planSlices(rawDb);
  if (!slices.length) throw new Error(i18nT('录音里没有检测到说话声（可能是静音或音量太小）'));
  report('extract', 5, i18nT('音频时长 {p0} 分钟，按停顿切成 {p1} 段', { p0: Math.round(info.duration / 6) / 10, p1: slices.length }));

  // 3. 转写 + 声纹
  // 远程转写：App 自带的 AI 服务（agent），或用户自己填的在线语音识别接口（cloud）；声纹一直在本机算
  const useCloud = input.asr === 'cloud' && !!input.cloudAsr;
  let useAgent = useCloud || (input.asr === 'agent' && !!cfg.agentTranscribe);
  // AI 服务转写（agent）没装 / 没起来（unavailable）：同没接入时一样回落本机转写。先送一片探一下，不让整场每段都失败一遍再报错
  if (useAgent && !useCloud) {
    const first = slices.find((s) => s.end - s.start >= 0.3);
    const r = first ? await cfg.agentTranscribe!(sliceWavBase64(wav, first)).catch(() => null) : null;
    checkAbort(signal);
    if (r && !r.ok && r.unavailable) {
      useAgent = false;
      report('transcribe', 6, i18nT('AI 服务转写暂不可用，改用本机转写') + (r.error ? `（${String(r.error).slice(0, 120)}）` : ''));
    }
  }
  // 本机 Python 只在本机转写和声纹要用：在线转写时缺了它只是不区分发言人，不挡转写（不然报错叫用户「改用在线识别」，改了还是报错）
  if (!rt.python && !useAgent) throw new Error(i18nT('找不到本地语音识别运行时，无法转写录音'));
  if (input.asr === 'agent' && !cfg.agentTranscribe) report('transcribe', 6, i18nT('未接入 AI 服务转写，改用本机转写'));
  const hasLocalAsr = !!(rt.whisperModel || rt.senseVoiceDir || rt.fireRedDir);
  if (!useAgent && !hasLocalAsr) throw modelMissingError();
  const hasSpeakerModel = !!rt.python && !!(rt.campp || rt.campp2);
  if (!rt.python) report('transcribe', 6, i18nT('本机语音运行组件不可用，本次不区分发言人（全部归为 S1，请主持人分配）'));
  else if (!hasSpeakerModel) report('transcribe', 6, i18nT('未下载声纹识别模型，不区分发言人（全部归为 S1，请主持人分配）'));
  const names = input.attendees.map(p => p.name).filter(Boolean);

  // 判语种：优先用 SenseVoice（已下载且未指定 Whisper 时更快且不依赖 ctranslate2），否则用 Whisper
  let lang: string | null = 'zh';
  if (!useAgent) {
    report('transcribe', 6, i18nT('识别语种'));
    const svDetect = !!rt.senseVoiceDir && (input.asrModel !== 'whisper' || (!rt.detectModel && !rt.whisperModel));
    const detectArg = svDetect ? asrModelArg('sensevoice', rt) : (rt.detectModel || rt.whisperModel || '');
    // SenseVoice 判得快：按时间分散取 9 片；Whisper 判一片要转一遍，还是只取最长的 3 片
    const sample = svDetect ? languageSamples(slices, LANG_SAMPLES_SPREAD) : slices.slice().sort((a, b) => (b.end - b.start) - (a.end - a.start)).slice(0, 3);
    if (detectArg) {
      try {
        const d = await detectLanguage(workerSpecFor(rt, { asr: true, emb: false, threads: 4, model: detectArg }), wav, sample, cfg.createWorker, signal);
        if (d.lang && d.prob >= 0.5 && languageVoteOk(d)) lang = d.lang;
      } catch (e: any) {
        if (e?.aborted || signal?.aborted) throw abortError();
        /* 判不出就按中文 */
      }
    }
    checkAbort(signal);
  }
  const pick: MeetingAsrPick = useAgent ? { engine: null } : pickMeetingAsrEngine(rt, input.asrModel ?? 'auto', lang);
  if (!useAgent && !pick.engine) throw modelMissingError();
  const engine = pick.engine;
  // 热词增强：填了术语表、下好了热词模型、本机用 FireRedASR2 / SenseVoice 转写时，每块再带热词转一遍，把术语移植进主转写
  const glossary = input.glossary || [];
  const hotwords = !useAgent && (engine === 'firered' || engine === 'sensevoice') && rt.hotwordDir && glossary.length ? hotwordsFromGlossary(glossary) : [];
  const asrArg = engine ? asrModelArg(engine, rt, lang, hotwords.length ? { dir: rt.hotwordDir!, words: hotwords } : null) : null;
  // 热词模型是普通话的：判成别的语种时不带热词，要说清楚是这个原因（不然看着像热词增强坏了；语种判错了也能从这里看出来）
  if (hotwords.length && lang && !String(lang).toLowerCase().startsWith('zh')) {
    report('transcribe', 6, i18nT('这场会议识别为{p0}，热词增强只支持普通话：术语表这次只在大模型校对时参考', { p0: languageName(lang) }));
  }
  if (glossary.length && !useAgent && (engine === 'firered' || engine === 'sensevoice') && !rt.hotwordDir) {
    report('transcribe', 6, i18nT('填了转写术语表，但还没下载热词增强模型：术语表只在大模型校对时参考（系统设置 → AI 能力配置里可以下载）'));
  }
  if (pick.note === 'firered_low_mem') report('transcribe', 6, i18nT('这台电脑内存不足 12GB，本次用 SenseVoice 转写（FireRedASR2 需要更多内存）'));
  if (pick.note === 'pref_missing' && engine) report('transcribe', 6, i18nT('设置里选的转写模型没有下载，本次改用 {p0}', { p0: asrEngineLabel(engine, rt) }));
  if (engine === 'whisper' && rt.whisperDowngradedFrom) report('transcribe', 6, i18nT('未下载 {p0} 模型，改用 {p1}（识别准确率会低一些）', { p0: rt.whisperDowngradedFrom, p1: rt.whisperModel || '' }));
  const par = autoParallelism(useAgent ? null : asrArg, cfg.workers);
  const attendeeIds = new Set(input.attendees.map(p => p.id));
  const vps = (input.voiceprints || []).filter(v => attendeeIds.has(v.personId) && ((Array.isArray(v.vector) && v.vector.length) || (Array.isArray((v as any).vector2) && (v as any).vector2.length)));
  const vpInputs = vps.map(v => ({ personId: v.personId, vector: v.vector, vector2: v.vector2, samples: v.extra }));

  // 2b. 声纹驱动的段内插话 / 换人细切（在 ASR 之前完成，同时产出干净的单人声纹供后续复用）
  let preEmbs: Array<number[] | null> | null = null;
  let preEmb2s: Array<number[] | null> | null = null;
  let islandFlags: boolean[] | null = null;
  let speakerScanFailed = false;
  if (hasSpeakerModel) {
    report('transcribe', 7, i18nT('分析说话人切换与插话'));
    // 两人同时说话：装了重叠检测模型才做；检测失败不影响后面（照旧不切重叠）
    let overlaps: Array<[number, number]> = [];
    if (rt.overlapModel) {
      try {
        let shown = 0;
        overlaps = await detectOverlaps({ ...workerSpecFor(rt, { asr: false, emb: false, threads: Math.min(4, par.threads) }), overlap: rt.overlapModel }, wav, info.duration, cfg.createWorker, signal, (done, total) => {
          const pct = Math.floor((done / Math.max(1, total)) * 10);
          if (pct > shown && done < total) { shown = pct; report('transcribe', 7, i18nT('正在检测两人同时说话（{p0}%）', { p0: pct * 10 })); }
        });
      } catch (e: any) {
        if (e?.aborted || signal?.aborted) throw abortError();
      }
      checkAbort(signal);
    }
    try {
      const refined = await refineSlicesBySpeaker({
        overlaps,
        spec: workerSpecFor(rt, { asr: false, emb: true, threads: Math.min(4, par.threads) }),
        wavPath: wav,
        rawDb,
        baseSlices: slices,
        voiceprints: vpInputs,
        threshold: input.threshold,
        workers: Math.min(2, par.workers),
        signal,
        createWorker: cfg.createWorker,
        onProgress: (() => {
          let shown = 0;
          return (done: number, total: number) => {
            const pct = Math.floor((done / Math.max(1, total)) * 10);
            if (pct > shown && done < total) {
              shown = pct;
              report('transcribe', 7 + done / Math.max(1, total), i18nT('正在分析说话人切换与插话（{p0}/{p1}）', { p0: done, p1: total }));
            }
          };
        })(),
      });
      slices = refined.slices;
      preEmbs = refined.embs;
      preEmb2s = refined.emb2s;
      islandFlags = refined.islands ?? null;
      if (refined.overlapCuts) {
        report('transcribe', 8, i18nT('检测到 {p0} 处两人同时说话，已在重叠处分开', { p0: refined.overlapCuts }));
      }
      if (refined.splitCount > 0) {
        report('transcribe', 8, i18nT('检测到 {p0} 处插话或换人，细分为 {p1} 段', { p0: refined.splitCount, p1: slices.length }));
      }
    } catch (e: any) {
      if (e?.aborted || signal?.aborted) throw abortError();
      speakerScanFailed = true;
    }
    checkAbort(signal);
  }

  // sherpa 引擎在已有声纹时先做说话人归类，再把同一个人挨着的切片拼成块送转写（asrChunks.ts，停顿 ≤ 3 秒、整块 ≤ 18 秒），
  // 每块两头各多带 0.2 秒音频：既保留插话边界，又不让模型因为 2~5 秒的碎片看不到上下文、句头句尾的轻声被切在片外。
  // 没下载声纹模型时不拼、不多带（照旧逐片转写）：不分人硬拼实测 3 场里 2 场变好、1 场变差 3 个点，没有把握（见 asrChunks.ts）。
  let preDiar: ReturnType<typeof diarize> | null = null;
  let asrSlices: PlannedSlice[] = slices;
  // 实际送进模型的音频（和 asrSlices 一一对应）：拼块后每块两头各多带一点，块本身的起止时间（纪要里这一段的时间）不变
  let asrAudio: Array<{ start: number; end: number }> = slices;
  let asrLabels: string[] | null = null;
  if (!useAgent && (engine === 'firered' || engine === 'sensevoice') && hasSpeakerModel && preEmbs) {
    preDiar = diarize({
      slices: slices.map((s, i) => ({ start: s.start, end: s.end, speech: s.speech, emb: preEmbs![i] || null, emb2: preEmb2s?.[i] || null, island: !!islandFlags?.[i] })),
      voiceprints: vpInputs,
      threshold: input.threshold,
    });
    const merged = planAsrChunks(slices, preDiar.labels);
    asrSlices = merged;
    asrAudio = asrChunkAudio(merged);
    asrLabels = merged.map(m => m.label);
  }

  const started = Date.now();
  let lastMilestone = 0;
  const onProgress = (done: number, total: number) => {
    const p = 8 + (done / total) * 74;
    const pct = Math.floor((done / total) * 10);
    if (pct > lastMilestone && done < total) {
      lastMilestone = pct;
      const elapsed = (Date.now() - started) / 1000;
      const remain = Math.max(1, Math.round((elapsed / done) * (total - done) / 60));
      report('transcribe', p, i18nT('已处理 {p0}/{p1} 段，预计还需约 {p2} 分钟', { p0: done, p1: total, p2: remain }));
    } else report('transcribe', p);
  };
  report('transcribe', 8, useAgent
    ? (useCloud ? i18nT('正在转写与提取声纹（在线接口 {p0} 转写，声纹在本机）', { p0: input.cloudAsr?.model || '' }) : i18nT('正在转写与提取声纹（AI 服务转写）'))
    : i18nT('正在转写与提取声纹（{p0} 模型，{p1} 个进程并行）', { p0: engine ? asrEngineLabel(engine, rt) : '', p1: par.workers }));

  let outs: SliceOutput[];
  // 提示词只有 Whisper 用（sherpa 引擎不吃提示词，也就没有「只念提示词」的问题）
  const prompt = engine === 'whisper' ? asrInitialPrompt(lang, names) : '';
  const beam = /large|medium/.test(rt.whisperModel || '') ? 1 : 3;
  if (useAgent) {
    const cloud = input.cloudAsr;
    const fn = useCloud && cloud
      ? (b64: string) => cloudTranscribe(cloud, Buffer.from(b64, 'base64'), { signal })
      : cfg.agentTranscribe!;
    if (speakerScanFailed) {
      report('transcribe', 8, i18nT('本机声纹识别暂不可用，本次跳过发言人区分（全部归为 S1，可由主持人分配）'));
    }
    const resume = { file: join(workDir, REMOTE_ASR_RESUME_FILE), scope: useCloud && cloud ? `cloud:${cloud.provider}:${cloud.baseUrl}:${cloud.model}` : 'agent' };
    outs = await agentTranscribeAll(wav, asrSlices, rt, par, signal, onProgress, report, fn, useCloud ? 3 : 2, preEmbs, preEmb2s, speakerScanFailed, resume);
  } else {
    const needEmbInAsr = hasSpeakerModel && !preEmbs;
    let svWarned = false;
    outs = await runSlices(workerSpecFor(rt, { asr: true, emb: needEmbInAsr, threads: par.threads, model: asrArg }), wav, asrAudio, {
      workers: par.workers, asr: true, emb: needEmbInAsr, lang, prompt,
      beam, batchCount: par.batch,
      signal, onProgress, createWorker: cfg.createWorker,
      // FireRedASR2 自己不出标点，跑飞时也靠 SenseVoice 兜底：它没加载上时转写照常，但全场没标点、没兜底，得让人知道为什么
      onReady: (ready) => {
        if (!ready.svError || svWarned) return;
        svWarned = true;
        report('transcribe', 9, i18nT('标点和兜底用的 SenseVoice 模型没有加载上，本次转写没有标点、个别听不清的地方也没有第二个模型兜底；可在设置里重新下载转写模型后重新转写'));
      },
    });
    if (preEmbs && !preDiar) {
      outs.forEach((o, i) => {
        if (!o.emb && preEmbs![i]) o.emb = preEmbs![i];
        if (!o.emb2 && preEmb2s?.[i]) o.emb2 = preEmb2s![i];
      });
    }
  }
  checkAbort(signal);
  const texts = outs.map(o => cleanAsrText(o.text || '', names));
  const alts = outs.map(o => (o.alt ? cleanAsrText(o.alt, names) : ''));
  const hws = outs.map(o => (o.hw ? cleanAsrText(o.hw, names) : ''));
  let hotwordFixes = 0;

  // 3b. 只念出了提示词的片：不带提示重转一次（只转写，声纹第一遍已经有了），比原来多出字才换
  const retry = useAgent ? [] : asrSlices.map((_, i) => i).filter(i =>
    !outs[i]!.asrError && asrSlices[i]!.speech >= RETRY_MIN_SPEECH_SEC && echoesPrompt(outs[i]!.text || '', prompt));
  if (retry.length) {
    report('transcribe', 82, i18nT('有 {p0} 段只识别出了提示语，正在不带提示重新转写', { p0: retry.length }));
    let rescued = 0;
    try {
      const again = await runSlices(workerSpecFor(rt, { asr: true, emb: false, threads: par.threads, model: asrArg }), wav, retry.map(i => asrAudio[i]!), {
        workers: par.workers, asr: true, emb: false, lang, prompt: '',
        beam, batchCount: par.batch,
        signal, createWorker: cfg.createWorker,
        onProgress: (d, t) => report('transcribe', 82 + (d / t) * 6),
      });
      again.forEach((o, k) => {
        const i = retry[k]!;
        const t = cleanAsrText(o.text || '', names);
        if (!o.asrError && t.length > texts[i]!.length) {
          if (!texts[i]) rescued++;
          texts[i] = t;
        }
      });
    } catch (e: any) {
      if (e?.aborted || signal?.aborted) throw abortError();
      // 重转失败不影响第一遍的结果
    }
    report('transcribe', 88, i18nT('重新转写找回 {p0} 段发言', { p0: rescued }));
  }
  // sherpa 引擎按片给语种：粤语也转成简体（「呢幾個字」→「呢几个字」），英文句子不动；
  // 离线补齐标点（从并行 SenseVoice 对齐迁移）与中文口语数字规整（百分之/千分之/百分点/钟点）
  for (let i = 0; i < texts.length; i++) {
    const sl = String(outs[i]?.lang || '').toLowerCase();
    const effective = /^(zh|yue|cantonese|chinese|mandarin)/.test(sl) ? 'zh' : /^[a-z]{2,3}$/.test(sl) ? sl : lang;
    let t = simplifyZh(texts[i]!, effective);
    const alt = alts[i] ? simplifyZh(alts[i]!, effective) : '';
    alts[i] = alt;
    if (hws[i] && (!effective || effective.startsWith('zh'))) {
      const tp = transplantGlossaryTerms(t, simplifyZh(hws[i]!, effective), glossary);
      t = tp.text;
      hotwordFixes += tp.changes.length;
    }
    if (!effective || effective.startsWith('zh')) {
      t = normalizeSpokenNumbersZh(t);
      if (alt) t = transferPunctuation(t, alt);
    }
    texts[i] = t;
  }
  if (hotwords.length) {
    const got = outs.filter(o => typeof o.hw === 'string').length;
    if (!got) report('transcribe', 88, i18nT('热词增强模型没有加载起来，这次只用术语表做大模型校对'));
    else report('transcribe', 88, i18nT('热词增强：按术语表纠正了 {p0} 处', { p0: hotwordFixes }));
  }
  const failedIdx = outs.map((o, i) => (o.asrError ? i : -1)).filter(i => i >= 0);
  const failed = failedIdx.length;
  if (failed > asrSlices.length / 2) {
    const why = outs.find(o => o.asrError)?.asrError || '';
    throw new Error(i18nT('转写失败的片段太多（{p0}/{p1}），请重试', { p0: failed, p1: asrSlices.length }) + (why ? `：${why}` : ''));
  }
  if (failed > 0) {
    // 少数片段失败：照常出纪要，但要说清楚哪部分没字（以前什么都不说，最多能静默丢掉一半发言）
    const lostSec = failedIdx.reduce((a, i) => a + (asrSlices[i]!.end - asrSlices[i]!.start), 0);
    const at = failedIdx.slice(0, 3).map(i => fmtClock(asrSlices[i]!.start)).join(i18nT('、'));
    report('transcribe', 88, i18nT('有 {p0} 段（约 {p1} 分钟，如 {p2}）没能转写，纪要里这些地方没有文字；可在「文件与处理记录」里重新转写', {
      p0: failed, p1: Math.max(0.1, Math.round(lostSec / 6) / 10), p2: at,
    }) + (outs[failedIdx[0]!]?.asrError ? `（${String(outs[failedIdx[0]!]!.asrError).slice(0, 120)}）` : ''));
  }
  if (!texts.some(Boolean)) throw new Error(i18nT('没有识别出任何发言（录音可能是静音或太嘈杂）'));
  report('transcribe', 88, i18nT('转写完成，用时 {p0} 分钟', { p0: Math.max(1, Math.round((Date.now() - started) / 60000)) }));

  // 4. 认人 / 聚类
  report('diarize', 89, i18nT('识别发言人'));
  const d = preDiar ?? diarize({
    slices: slices.map((s, i) => ({ start: s.start, end: s.end, speech: s.speech, emb: outs[i]?.emb || null, emb2: outs[i]?.emb2 || null, island: !!islandFlags?.[i] })),
    voiceprints: vpInputs,
    threshold: input.threshold,
  });
  const built = buildSegmentsWithAlts(asrSlices, texts, asrLabels ?? d.labels, alts);
  const rawSegments = built.segments;
  const rawAlts = built.altTexts;
  // 只保留有发言的发言人，按首次发言重新编号 S1、S2…；分不清是谁的零散短句（diarize 4b）排在最后
  const order: string[] = [];
  for (const s of rawSegments) if (!order.includes(s.speakerLabel)) order.push(s.speakerLabel);
  const isUncertain = (l: string) => !!d.speakers.find(x => x.label === l)?.uncertain;
  order.sort((a, b) => Number(isUncertain(a)) - Number(isUncertain(b)));
  const relabel = new Map(order.map((l, k) => [l, `S${k + 1}`]));
  let segments = rawSegments.map(s => ({ ...s, speakerLabel: relabel.get(s.speakerLabel)! }));
  mkdirSync(join(workDir, CLIP_DIR), { recursive: true });
  const speakers: MmSpeakerSlot[] = [];
  for (const old of order) {
    const sp = d.speakers.find(x => x.label === old)!;
    const label = relabel.get(old)!;
    const slot: MmSpeakerSlot = { label };
    if (sp.personId) { slot.personId = sp.personId; slot.matchedBy = 'voiceprint'; if (sp.score !== undefined) slot.score = sp.score; }
    if (sp.uncertain) slot.uncertain = true;
    const ranges = preDiar
      ? slices.filter((_, i) => d.labels[i] === old)
      : slices.filter((_, i) => d.labels[i] === old && texts[i]);
    const rep = sp.repSlice !== null ? slices[sp.repSlice] : undefined;
    try {
      const out = clipPathFor(workDir, label);
      if (cutClip(wav, rep && (rep.end - rep.start) >= 5 ? [rep] : ranges, out)) slot.clipPath = out;
    } catch { /* 试听片段失败不影响纪要 */ }
    speakers.push(slot);
  }
  const matched = speakers.filter(s => s.personId).length;
  report('diarize', 92, i18nT('识别出 {p0} 位发言人，其中 {p1} 位已按声纹认出', { p0: speakers.filter(s => !s.uncertain).length, p1: matched }));

  // 5. 大模型上下文校对与双模型融合（有可用模型时修正同音错字、术语与标点；离线/不可用时无缝跳过）
  checkAbort(signal);
  const byId = new Map(input.attendees.map(p => [p.id, p.name]));
  const speakerNames: Record<string, string> = {};
  for (const s of speakers) speakerNames[s.label] = (s.personId && byId.get(s.personId)) || s.label;
  report('organize', 92, i18nT('正在校对转写文字与标点'));
  const pr = await proofreadSegments({
    segments,
    altTexts: rawAlts,
    speakerNames,
    meetingTitle: input.meetingTitle,
    projectName: input.projectName,
    attendeeNames: names,
    deptNames: input.deptNames,
    glossary: input.glossary,
    lang,
    llm: input.llm,
    signal,
    onProgress: (done, total) => report('organize', 92 + (done / Math.max(1, total)) * 4),
  });
  checkAbort(signal);
  segments = pr.segments;
  // 校对有没有跑、跑成什么样写进处理记录：没连上大模型时转写就是模型原样（同音错字、术语表都没用上），以前不留任何痕迹，看不出差在哪
  if (!pr.llmAvailable) {
    report('organize', 96, i18nT('没有连上大模型，跳过了转写校对（同音错字、术语表都没有用上）'));
  } else if (pr.corrected > 0) {
    report('organize', 96, i18nT('已完成转写校对与标点恢复（优化 {p0} 段）', { p0: pr.corrected }));
  }
  if (pr.llmAvailable && pr.rejected > 0) {
    report('organize', 96, i18nT('{p0} 段的校对结果没通过核对（凭空多出数字、大段删改等），保留了原文', { p0: pr.rejected }));
  }
  return { ...(await finish(input, segments, speakers, durationSec, report, 96)), audioTimeline };
}

/** 「本地转写模型没下载」的错误码：自动修复按它判断（不认界面文案，英文界面下也能自动去下载） */
export const MEETING_MODEL_MISSING = 'MM_MODEL_MISSING';
function modelMissingError(): Error {
  const e = new Error(i18nT('本地语音识别模型未下载，请到 配置引导 → 语音模型 下载「会议转写 · SenseVoice」后重试'));
  (e as any).code = MEETING_MODEL_MISSING;
  return e;
}

/** 在线接口返回里带的状态（cloudAsr 提供；老的 AI 服务转写没有这些字段） */
type RemoteAsrResult = AgentAsrResult & { status?: number; retryable?: boolean; fatal?: boolean; attempts?: number };
/** 开头连续这么多段都失败、一段都没成功 → 判定接口不可用，不再把整场每一段都发一遍（3 小时会议约 1300 段） */
export const REMOTE_ASR_FAST_FAIL_AFTER = 6;
/** 能不能再试：优先看接口给的 retryable / HTTP 状态；老接口只有文字时按状态码数字和通用英文词判断（不认中文界面文案） */
export function isRetryableAsr(r: RemoteAsrResult): boolean {
  if (typeof r.retryable === 'boolean') return r.retryable;
  if (typeof r.status === 'number') return r.status === 408 || r.status === 429 || r.status >= 500;
  return /\b(429|5\d\d|408)\b|timeout|timed out|rate.?limit|too many|ETIMEDOUT|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(r.error || '');
}

/** 等一个不收取消信号的异步步骤：取消时立刻按「已取消」结束（那一步自己在后台跑完、结果丢掉） */
function raceAbort<T>(p: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (!signal) return p;
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    p.then(
      (v) => { signal.removeEventListener('abort', onAbort); resolve(v); },
      (e) => { signal.removeEventListener('abort', onAbort); reject(e); },
    );
  });
}

/** 用 SenseVoice 判语种时取几片 */
const LANG_SAMPLES_SPREAD = 9;
/** 判成普通话以外的语种，至少要拿到这么大比例的票（不够就按普通话：普通话模型本来也认夹着的英文和方言口音） */
const LANG_MIN_SHARE = 0.6;

/**
 * 判语种用的样本：把会议按时间均分成 n 段，每段取最长的一片。
 * 原来只取全场最长的 3 片 —— 它们常常落在同一个人的长篇发言或同一段噪声 / 音乐上，一判成粤语全场就锁成粤语、热词也不带了。
 */
export function languageSamples<T extends { start: number; end: number }>(slices: T[], n: number): T[] {
  if (slices.length <= n) return slices.slice();
  const out: T[] = [];
  for (let k = 0; k < n; k++) {
    const from = Math.floor((k * slices.length) / n);
    const to = Math.floor(((k + 1) * slices.length) / n);
    let best = slices[from]!;
    for (let i = from + 1; i < to; i++) if (slices[i]!.end - slices[i]!.start > best.end - best.start) best = slices[i]!;
    out.push(best);
  }
  return out;
}

/** 这次语种判断够不够把握：普通话照收；别的语种要拿到明显多数的票（进程没回票数时照旧只看置信度） */
export function languageVoteOk(d: { lang: string | null; share?: number }): boolean {
  if (!d.lang) return false;
  if (String(d.lang).toLowerCase().startsWith('zh')) return true;
  return d.share === undefined || d.share >= LANG_MIN_SHARE;
}

function languageName(lang: string): string {
  switch (String(lang).toLowerCase()) {
    case 'yue': return i18nT('粤语');
    case 'en': return i18nT('英语');
    case 'ja': return i18nT('日语');
    case 'ko': return i18nT('韩语');
    default: return lang;
  }
}

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/**
 * 在线转写有段没转成（中途 Key 失效 / 额度用完 / 个别段出错）时，已转好的段按「转写方式 + 这段音频的摘要」记在会议目录里：
 * 重试时这些段不再发、接着转（3 小时会议中途停下，原来重试要从头全部再发一遍）。全部转成后删掉。
 */
export const REMOTE_ASR_RESUME_FILE = '_remote-asr-done.json';

function loadRemoteResume(file: string, scope: string): Map<string, string> {
  try {
    const j = JSON.parse(readFileSync(file, 'utf8'));
    if (j?.scope === scope && j.texts && typeof j.texts === 'object') return new Map(Object.entries(j.texts).filter((e): e is [string, string] => typeof e[1] === 'string'));
  } catch { /* 没有 / 坏了就从头转 */ }
  return new Map();
}

/** agent 转写：逐片发 wav（并发 2），声纹仍在本机提（声纹异常时降级跳过，不阻断在线转写兜底） */
async function agentTranscribeAll(
  wav: string, slices: PlannedSlice[], rt: MeetingRuntime, par: { workers: number; threads: number }, signal: AbortSignal | undefined,
  onProgress: (d: number, t: number) => void,
  report: Report,
  transcribe: (wavBase64: string) => Promise<AgentAsrResult>, concurrency = 2,
  preEmbs: Array<number[] | null> | null = null,
  preEmb2s: Array<number[] | null> | null = null,
  skipEmb = false,
  resume: { file: string; scope: string } | null = null,
): Promise<SliceOutput[]> {
  const cfg = pipelineConfig();
  let embs: SliceOutput[] = slices.map((_, i) => ({
    i,
    ...(preEmbs?.[i] ? { emb: preEmbs[i] } : {}),
    ...(preEmb2s?.[i] ? { emb2: preEmb2s[i] } : {}),
  }));
  if (!preEmbs && !skipEmb && rt.python && (rt.campp || rt.campp2)) {
    try {
      embs = await runSlices(workerSpecFor(rt, { asr: false, threads: par.threads }), wav, slices, { workers: Math.min(2, par.workers), asr: false, emb: true, signal, createWorker: cfg.createWorker });
    } catch (e: any) {
      if (e?.aborted || signal?.aborted) throw abortError();
      report('transcribe', 8, i18nT('本机声纹识别暂不可用，本次跳过发言人区分（全部归为 S1，可由主持人分配）'));
    }
  }
  const out: SliceOutput[] = slices.map((_, i) => ({ ...embs[i], i }));
  let next = 0;
  let done = 0;
  let ok = 0;
  let tried = 0;
  /** 停下来的原因：Key 错 / 无权限 / 模型不存在（再发多少段都一样），或开头一连 N 段全失败（网络不通 / 服务挂了） */
  let stop: string | null = null;
  const saved = resume ? loadRemoteResume(resume.file, resume.scope) : new Map<string, string>();
  const loop = async () => {
    while (next < slices.length && !stop) {
      checkAbort(signal);
      const i = next++;
      const s = slices[i]!;
      if (s.end - s.start < 0.3) { done++; continue; }
      try {
        const b64 = sliceWavBase64(wav, s);
        const key = createHash('sha256').update(b64).digest('hex');
        const hit = saved.get(key);
        if (hit !== undefined) { out[i]!.text = hit; ok++; done++; onProgress(done, slices.length); continue; }
        let r = (await transcribe(b64)) as RemoteAsrResult;
        // 限流 / 服务端一时出错：等一会儿再试一次（在线接口本身已按 Retry-After 退避过的，这里只兜底一次）
        if (!r.ok && !r.fatal && typeof r.attempts !== 'number' && isRetryableAsr(r)) {
          await new Promise((res) => setTimeout(res, 2000 + Math.floor(Math.random() * 1000)));
          checkAbort(signal);
          r = (await transcribe(b64)) as RemoteAsrResult;
        }
        tried++;
        if (r.ok) { out[i]!.text = r.text || ''; ok++; saved.set(key, out[i]!.text!); }
        else {
          out[i]!.asrError = r.error || 'failed';
          if (r.fatal) stop = r.error || 'failed';
          else if (ok === 0 && tried >= REMOTE_ASR_FAST_FAIL_AFTER) stop = r.error || 'failed';
        }
      } catch (e: any) {
        if (e?.aborted || signal?.aborted) throw abortError();
        out[i]!.asrError = String(e?.message || e);
        tried++;
        if (ok === 0 && tried >= REMOTE_ASR_FAST_FAIL_AFTER) stop = out[i]!.asrError!;
      }
      done++;
      onProgress(done, slices.length);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, () => loop()));
  if (resume) {
    try {
      if (saved.size && (stop || out.some((o) => o.asrError))) writeFileSync(resume.file, JSON.stringify({ scope: resume.scope, texts: Object.fromEntries(saved) }));
      else rmSync(resume.file, { force: true });
    } catch { /* 记不下来只是重试时要从头转 */ }
  }
  if (stop) {
    throw new Error(ok === 0
      ? i18nT('在线语音识别不可用，已停止转写：{p0}', { p0: String(stop).slice(0, 200) })
      : i18nT('在线语音识别中途不可用（已转写 {p0} 段），已停止：{p1}', { p0: ok, p1: String(stop).slice(0, 200) }) + (resume ? i18nT('。已转好的段已保存，重试时接着转') : ''));
  }
  return out;
}
