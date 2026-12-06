/**
 * 会议录音 / 录屏的格式识别与解码（只在本机，用 ffmpeg / ffprobe）。
 *
 * - 认得的扩展名直接分类；认不出的交给 ffprobe 看有没有音轨，有就当音频处理。
 * - 一律解成 16k 单声道 16 位 PCM 的 wav（Whisper 与 CAM++ 都吃这个），多份文件按上传顺序首尾相接。
 * - 录屏有好几条音轨时全部混在一起（OBS / Teams 常把麦克风放在第 2 轨，只取第 1 轨会丢掉自己的声音）；
 *   几条轨明确是不同语言（多语配音）时只取默认轨。只有一条音轨时参数与以前完全相同。
 * - 很小声的录音（说话电平远低于正常，切段时会被当成静音）自动放大；正常音量的录音一个采样都不改。
 * - 磁盘空间：解码 / 拼接前先查剩余空间，写到一半磁盘满了报「磁盘空间不足」而不是「文件损坏」。
 * - wav 的读写自己做（只认我们自己写出来的这一种格式），切片 / 试听片段不再起 ffmpeg。
 */
import { spawn } from 'child_process';
import { closeSync, createWriteStream, existsSync, openSync, readSync, renameSync, statfsSync, statSync, unlinkSync, writeSync } from 'fs';
import { basename, dirname, extname, join } from 'path';
import { createChunkDecoder } from '@totalclaw/node-runtime';
import { t as i18nT } from '@totalclaw/i18n';

export const SAMPLE_RATE = 16000;

/** 音频扩展名（不带点、小写）。webm 两边都有：交给 ffprobe 判断有没有画面，处理上没区别。 */
export const AUDIO_EXTS = [
  'mp3', 'm4a', 'm4b', 'wav', 'wave', 'aac', 'amr', 'awb', '3ga', 'flac', 'ogg', 'oga', 'opus', 'wma',
  'webm', 'weba', 'caf', 'aiff', 'aif', 'aifc', 'mp2', 'mpga', 'ac3', 'eac3', 'ape', 'wv', 'mka', 'spx', 'alac', 'au', 'snd',
];
export const VIDEO_EXTS = [
  'mp4', 'mov', 'mkv', 'avi', 'flv', 'f4v', 'wmv', 'asf', 'm4v', '3gp', '3g2', 'mpg', 'mpeg', 'ts', 'mts', 'm2ts',
  'vob', 'ogv', 'rm', 'rmvb', 'divx', 'dv', 'mxf',
];
export const TRANSCRIPT_EXTS = ['txt', 'md', 'markdown', 'docx', 'srt', 'vtt', 'json', 'text', 'log'];

export type MediaKind = 'audio' | 'video' | 'transcript';

function extOf(name: string): string {
  return extname(name).replace(/^\./, '').toLowerCase();
}

/** 只看扩展名分类；认不出返回 null（调用方再用 ffprobe 探测） */
export function mediaKindByExt(name: string): MediaKind | null {
  const ext = extOf(name);
  if (!ext) return null;
  if (TRANSCRIPT_EXTS.includes(ext)) return 'transcript';
  if (VIDEO_EXTS.includes(ext)) return 'video';
  if (AUDIO_EXTS.includes(ext)) return 'audio';
  return null;
}

export interface ProbeResult {
  hasAudio: boolean;
  hasVideo: boolean;
  duration?: number;
}

/** 跑一个子进程，收 stdout / stderr；被取消或超时就杀掉 */
export function runProcess(bin: string, args: string[], opts: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    if (opts.signal?.aborted) { reject(abortError()); return; }
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '';
    let stderr = '';
    let finished = false;
    const onAbort = () => { try { child.kill('SIGKILL'); } catch { /* */ } finish(() => reject(abortError())); };
    const timer = opts.timeoutMs ? setTimeout(() => {
      try { child.kill('SIGKILL'); } catch { /* */ }
      finish(() => reject(new Error(i18nT('处理超时'))));
    }, opts.timeoutMs) : null;
    const finish = (fn: () => void) => {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onAbort);
      fn();
    };
    const decodeOut = createChunkDecoder();
    const decodeErr = createChunkDecoder();
    opts.signal?.addEventListener('abort', onAbort, { once: true });
    child.stdout.on('data', (b: Buffer) => { if (stdout.length < 4_000_000) stdout += decodeOut(b); });
    child.stderr.on('data', (b: Buffer) => { if (stderr.length < 200_000) stderr += decodeErr(b); });
    child.on('error', (e) => finish(() => reject(e)));
    child.on('close', (code) => {
      finish(() => resolve({ code, stdout, stderr }));
    });
  });
}

export function abortError(): Error {
  const e = new Error(i18nT('处理已取消'));
  (e as any).aborted = true;
  return e;
}

/** ffprobe 看文件里有没有音轨 / 画面；探测不了（不是媒体文件）返回 null */
export async function probeMedia(ffprobe: string, path: string, signal?: AbortSignal): Promise<ProbeResult | null> {
  try {
    const r = await runProcess(ffprobe, ['-v', 'error', '-show_entries', 'stream=codec_type:format=duration', '-of', 'json', path], { signal, timeoutMs: 60_000 });
    if (r.code !== 0) return null;
    const j = JSON.parse(r.stdout || '{}');
    const streams: Array<{ codec_type?: string }> = Array.isArray(j.streams) ? j.streams : [];
    const duration = Number(j?.format?.duration);
    return {
      hasAudio: streams.some(s => s.codec_type === 'audio'),
      hasVideo: streams.some(s => s.codec_type === 'video'),
      duration: Number.isFinite(duration) && duration > 0 ? duration : undefined,
    };
  } catch (e) {
    if ((e as any)?.aborted) throw e;
    return null;
  }
}

/** 文件开头看起来是不是纯文本（UTF-8 / UTF-16 带 BOM），给认不出扩展名又没有音轨的文件兜底 */
export function looksLikeText(path: string): boolean {
  let fd = -1;
  try {
    fd = openSync(path, 'r');
    const buf = Buffer.alloc(4096);
    const n = readSync(fd, buf, 0, buf.length, 0);
    if (n === 0) return false;
    const head = buf.subarray(0, n);
    if (head[0] === 0xff && head[1] === 0xfe) return true;
    if (head[0] === 0xfe && head[1] === 0xff) return true;
    let bad = 0;
    for (const b of head) if (b === 0 || (b < 9) || (b > 13 && b < 32 && b !== 27)) bad++;
    if (bad > n * 0.01) return false;
    const text = head.toString('utf8');
    const replacement = (text.match(/�/g) || []).length;
    return replacement <= 2;
  } catch {
    return false;
  } finally {
    if (fd >= 0) try { closeSync(fd); } catch { /* */ }
  }
}

/**
 * 一个会议文件到底按什么处理：扩展名认得就按扩展名；认不出用 ffprobe 探测有没有音轨；
 * 还不是媒体就看是不是纯文本；都不是返回 null（调用方报「格式不支持」）。
 */
export async function classifyMeetingFile(path: string, name: string, ffprobe: string | null, signal?: AbortSignal): Promise<{ kind: MediaKind; probe?: ProbeResult } | null> {
  const byExt = mediaKindByExt(name || path);
  if (byExt === 'transcript') return { kind: 'transcript' };
  if (byExt) return { kind: byExt };
  if (ffprobe) {
    const p = await probeMedia(ffprobe, path, signal);
    if (p?.hasAudio) return { kind: p.hasVideo ? 'video' : 'audio', probe: p };
  }
  if (looksLikeText(path)) return { kind: 'transcript' };
  return null;
}

// ─── 磁盘空间 ────────────────────────────────────────────────────────────────

/** 磁盘满了 / 剩余空间不够（code 固定为 ENOSPC，调用方按 code 判断，不看文案） */
export class DiskFullError extends Error {
  readonly code = 'ENOSPC';
  constructor(message: string, readonly dir: string, readonly neededBytes: number | null = null, readonly freeBytes: number | null = null) {
    super(message);
    this.name = 'DiskFullError';
  }
}

export function isDiskFullError(e: unknown): boolean {
  return !!e && typeof e === 'object' && (e as { code?: unknown }).code === 'ENOSPC';
}

export function formatBytes(b: number): string {
  if (!Number.isFinite(b) || b < 0) return '?';
  if (b >= 1024 ** 3) return `${(b / 1024 ** 3).toFixed(1)} GB`;
  return `${Math.max(1, Math.round(b / 1024 ** 2))} MB`;
}

/** path 所在磁盘的剩余可用字节数（path 不存在时往上找存在的目录）；读不到返回 null */
export function freeDiskBytes(path: string): number | null {
  let p = path;
  for (let k = 0; k < 64 && p; k++) {
    try {
      if (existsSync(p)) {
        const st = statfsSync(p);
        const v = Number(st.bavail) * Number(st.bsize);
        return Number.isFinite(v) ? v : null;
      }
    } catch { return null; }
    const up = dirname(p);
    if (up === p) break;
    p = up;
  }
  return null;
}

export function diskFullError(dir: string, neededBytes: number | null = null, freeBytes: number | null = null): DiskFullError {
  const free = freeBytes ?? freeDiskBytes(dir);
  // 文案不带目录的绝对路径（里面有本机用户名，处理记录手机页也看得到）；目录留在 err.dir 里给日志用
  const msg = neededBytes !== null && free !== null
    ? i18nT('磁盘空间不足：只剩 {p0}，还需要约 {p1}。请清理磁盘空间后重试', { p0: formatBytes(free), p1: formatBytes(neededBytes) })
    : i18nT('磁盘空间不足，请清理磁盘空间后重试');
  return new DiskFullError(msg, dir, neededBytes, free);
}

/** 剩余空间不够 neededBytes + 余量就抛 DiskFullError；读不到剩余空间时放行（不因为查不到而拦人） */
export function ensureFreeSpace(dir: string, neededBytes: number, marginBytes = 64 * 1024 ** 2): void {
  const free = freeDiskBytes(dir);
  if (free === null) return;
  const need = Math.max(0, Math.ceil(neededBytes)) + marginBytes;
  if (free < need) throw diskFullError(dir, need, free);
}

/** 解成 16k 单声道 16 位 wav 后的大小 */
export function decodedWavBytes(durationSec: number): number {
  return Math.ceil(Math.max(0, Number(durationSec) || 0) * SAMPLE_RATE * 2) + 44;
}

/**
 * 处理一场会议录音大约要多少磁盘：解码出的 wav（多份文件时还有拼接后的一份，所以 ×2）+ 试听片段等余量 100MB。
 * 流水线开始前用 ensureFreeSpace(workDir, meetingDecodeBytesNeeded(总时长, 文件数)) 先查。
 */
export function meetingDecodeBytesNeeded(totalDurationSec: number, fileCount = 1): number {
  return decodedWavBytes(totalDurationSec) * (fileCount > 1 ? 2 : 1) + 100 * 1024 ** 2;
}

// ffmpeg / 系统写盘失败的原文（英文，ffmpeg 不做本地化）只作辅助信号，主判据是失败后再查一次剩余空间
const ENOSPC_HINT_RE = /No space left on device|ENOSPC|errno 28|not enough space on the disk|Disk quota exceeded/i;
const LOW_SPACE_AFTER_FAILURE = 32 * 1024 ** 2;

function looksDiskFull(dir: string, stderr: string): boolean {
  if (ENOSPC_HINT_RE.test(stderr)) return true;
  const free = freeDiskBytes(dir);
  return free !== null && free < LOW_SPACE_AFTER_FAILURE;
}

// ─── 解码 ────────────────────────────────────────────────────────────────────

export interface AudioStreamInfo { language?: string; isDefault: boolean; channels?: number }

/** 文件里的音轨（ffprobe）；探测不了返回 null */
export async function probeAudioStreams(ffprobe: string, path: string, signal?: AbortSignal): Promise<{ streams: AudioStreamInfo[]; duration?: number } | null> {
  try {
    const r = await runProcess(ffprobe, [
      '-v', 'error', '-select_streams', 'a',
      '-show_entries', 'stream=index,codec_type,channels:stream_tags=language:stream_disposition=default:format=duration',
      '-of', 'json', path,
    ], { signal, timeoutMs: 60_000 });
    if (r.code !== 0) return null;
    const j = JSON.parse(r.stdout || '{}');
    const list: any[] = Array.isArray(j.streams) ? j.streams : [];
    const duration = Number(j?.format?.duration);
    return {
      streams: list.filter(x => !x.codec_type || x.codec_type === 'audio').map(x => {
        const lang = String(x?.tags?.language || '').trim().toLowerCase();
        return { ...(lang && lang !== 'und' ? { language: lang } : {}), isDefault: Number(x?.disposition?.default) === 1, ...(Number.isFinite(Number(x.channels)) ? { channels: Number(x.channels) } : {}) };
      }),
      ...(Number.isFinite(duration) && duration > 0 ? { duration } : {}),
    };
  } catch (e) {
    if ((e as any)?.aborted) throw e;
    return null;
  }
}

/** ffmpeg 同目录下的 ffprobe（打包里两个总在一起）；找不到返回 null */
export function siblingFfprobe(ffmpeg: string): string | null {
  const base = basename(ffmpeg);
  if (!/ffmpeg/i.test(base)) return null;
  const cand = join(dirname(ffmpeg), base.replace(/ffmpeg/i, (m) => (m === 'FFMPEG' ? 'FFPROBE' : 'ffprobe')));
  try { return existsSync(cand) ? cand : null; } catch { return null; }
}

/** 混几条音轨：明确标了不同语言（多语配音）时只取默认轨（返回 [k]）；否则全混（最多 8 条） */
export function pickAudioTracks(streams: AudioStreamInfo[]): number[] {
  if (streams.length <= 1) return [0];
  const langs = new Set(streams.map(s => s.language).filter(Boolean));
  if (langs.size >= 2) {
    const def = streams.findIndex(s => s.isDefault);
    return [def >= 0 ? def : 0];
  }
  return streams.slice(0, 8).map((_, k) => k);
}

/** 多条音轨各自转成 16k 单声道后相加（不按条数压低音量），再用限幅器防削波（只动超过 0.95 满幅的峰） */
export function mixFilterGraph(tracks: number[]): string {
  const ins = tracks.map((k, j) => `[0:a:${k}]aformat=sample_fmts=fltp:sample_rates=${SAMPLE_RATE}:channel_layouts=mono[a${j}]`);
  const labels = tracks.map((_, j) => `[a${j}]`).join('');
  return `${ins.join(';')};${labels}amix=inputs=${tracks.length}:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95:level=0[m]`;
}

export interface ConvertOptions {
  /** ffprobe 路径：数音轨、取时长（缺省找 ffmpeg 同目录的）；没有 ffprobe 时只取第一条音轨 */
  ffprobe?: string | null;
  /** 已知时长（秒）：解码前先查磁盘空间；不给就用 ffprobe 探到的 */
  durationSec?: number;
  /** 很小声的录音自动放大（默认开；正常音量的录音不改） */
  boostQuiet?: boolean;
}

export interface ConvertResult {
  /** 混了几条音轨（1 = 只取一条） */
  tracks: number;
  /** 放大了多少 dB（0 = 没动） */
  gainDb: number;
  /** 放大前的说话电平估计（dBFS）；没测为 null */
  speechDb: number | null;
}

/**
 * 解成 16k 单声道 16 位 wav。有多条音轨时混在一起（见文件头），视频 / 字幕 / 数据流一律丢掉。
 * 失败抛中文错误：没有音轨 / 解码失败 / 磁盘空间不足（DiskFullError，code=ENOSPC）。
 */
export async function convertToWav16k(ffmpeg: string, input: string, output: string, displayName: string, signal?: AbortSignal, opts: ConvertOptions = {}): Promise<ConvertResult> {
  const outDir = dirname(output);
  const ffprobe = opts.ffprobe === undefined ? siblingFfprobe(ffmpeg) : opts.ffprobe;
  const probe = ffprobe ? await probeAudioStreams(ffprobe, input, signal) : null;
  const duration = opts.durationSec ?? probe?.duration;
  if (duration && duration > 0) ensureFreeSpace(outDir, decodedWavBytes(duration));
  const tracks = probe && probe.streams.length > 1 ? pickAudioTracks(probe.streams) : [0];
  const tail = ['-vn', '-sn', '-dn', '-ac', '1', '-ar', String(SAMPLE_RATE), '-c:a', 'pcm_s16le', '-f', 'wav', output];
  const head = ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', input];
  const single = [...head, '-map', `0:a:${tracks.length === 1 ? tracks[0] : 0}`, ...tail];
  const cleanup = () => { try { if (existsSync(output)) unlinkSync(output); } catch { /* ignore */ } };
  let used = 1;
  let r: { code: number | null; stdout: string; stderr: string };
  if (tracks.length > 1) {
    r = await runProcess(ffmpeg, [...head, '-filter_complex', mixFilterGraph(tracks), '-map', '[m]', ...tail], { signal, timeoutMs: 60 * 60_000 });
    used = tracks.length;
    if (r.code !== 0 || !existsSync(output)) {
      // 某条轨解不了 / ffmpeg 太老不认参数：退回只取第一条音轨（磁盘满了就别再试）
      cleanup();
      if (looksDiskFull(outDir, r.stderr || '')) throw diskFullError(outDir, duration ? decodedWavBytes(duration) : null);
      r = await runProcess(ffmpeg, single, { signal, timeoutMs: 60 * 60_000 });
      used = 1;
    }
  } else {
    r = await runProcess(ffmpeg, single, { signal, timeoutMs: 60 * 60_000 });
  }
  if (r.code !== 0 || !existsSync(output)) {
    const err = r.stderr || '';
    cleanup();
    if (looksDiskFull(outDir, err)) throw diskFullError(outDir, duration ? decodedWavBytes(duration) : null);
    if (/matches no streams|does not contain any stream|Output file .*does not contain/i.test(err)) {
      throw new Error(i18nT('文件「{p0}」里没有音轨，无法转写', { p0: displayName }));
    }
    throw new Error(i18nT('文件「{p0}」解码失败（文件可能已损坏或格式特殊）', { p0: displayName }));
  }
  if (opts.boostQuiet === false) return { tracks: used, gainDb: 0, speechDb: null };
  const q = boostQuietRecording(output);
  return { tracks: used, gainDb: q.gainDb, speechDb: q.speechDb };
}

// ─── 很小声的录音自动放大 ──────────────────────────────────────────────────────

/**
 * 说话电平（高通后 10ms 帧能量的 99 分位）低于这个才放大 —— 也就是离目标电平差 6dB 以上（再少不值得动）。
 *
 * 2026-12-05 以前是 -40（只管「很小声」的录音）。实测 8 场公开远场会议（AliMeeting Eval），有 5 场说话电平在 -27 ~ -34dBFS：
 * 这个电平下轻声的话有不少落在切段的绝对静音线（-55dBFS）以下，切片就没切到。放大到 -20 后，
 * 切片盖住的说话时间 92.7% → 94.3%，字错率（按时间顺序）26.84% → 26.39%；5 场里 3 场变好（-0.6 / -0.6 / -3.9），
 * 2 场变差（+0.2 / +0.5）。把握不如同一轮的其它几项，有新的标注录音应该再量一次（docs/meeting-mgmt-workbench.md 第十九节）。
 */
export const QUIET_SPEECH_DB = -26;
/** 放大到说话电平约 -20dBFS */
export const QUIET_TARGET_DB = -20;
/** 最多放大 30dB（再多只是在放大底噪） */
export const QUIET_MAX_GAIN_DB = 30;
/** 不到 6dB 不值得动 */
export const QUIET_MIN_GAIN_DB = 6;
/**
 * 说话的峰值最多比说话电平高这么多。实测 8 场会议录音（AliMeeting 远场）是 15~22dB；
 * 比这还高的峰值是关门、杯子放桌上这类响动，不是说话，不能让它决定「还能放大多少」。
 */
export const SPEECH_CREST_MAX_DB = 24;
/** 与切段一致的高通（index.ts 的 SLICE_HIGHPASS_HZ），空调 / 风扇的低频底噪不算说话 */
const LEVEL_HIGHPASS_HZ = 200;

export interface LevelStats {
  /** 说话电平：高通后 10ms 帧能量的 99 分位（dBFS） */
  speechDb: number;
  /** 峰值：每 10ms 帧最大幅度的 99.99 分位（dBFS），偶发的一两下爆音不算 */
  peakDb: number;
  /**
   * 持续的响度：每 10ms 帧最大幅度的 99 分位（dBFS，没过高通）—— 至少有 1% 的时间比这还响。
   * 说话电平是过了 200Hz 高通量的，电源哼声、空调 / 车辆的低频轰鸣不算在里面，但它们照样占着波形的幅度：
   * 这种录音放大多了，整段波形顶到满幅，骑在上面的说话声就被削掉了。不给 = 没有这种持续的大声。
   */
  loudDb?: number;
  frames: number;
}

/** 一遍扫完整个 wav（按块读，几个小时也不进内存）：说话电平与峰值 */
export function measureLevels(path: string, info: WavInfo = readWavInfo(path)): LevelStats {
  assertMono16k(info);
  const hop = SAMPLE_RATE / 100;
  const totalSamples = Math.floor(info.dataBytes / 2);
  const frames = Math.floor(totalSamples / hop);
  // 0.25dB 一格，-130 ~ 0dB
  const BINS = 520;
  const eHist = new Uint32Array(BINS);
  const pHist = new Uint32Array(BINS);
  const bin = (db: number) => Math.max(0, Math.min(BINS - 1, Math.floor((db + 130) * 4)));
  const rc = 1 / (2 * Math.PI * LEVEL_HIGHPASS_HZ);
  const a = rc / (rc + 1 / SAMPLE_RATE);
  let y1 = 0, x1p = 0, y2 = 0, y1p = 0;
  let counted = 0;
  const framesPerChunk = 2000;
  const fd = openSync(path, 'r');
  try {
    const buf = Buffer.alloc(framesPerChunk * hop * 2);
    const view = new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2);
    for (let f0 = 0; f0 < frames; f0 += framesPerChunk) {
      const nFrames = Math.min(framesPerChunk, frames - f0);
      readSync(fd, buf, 0, nFrames * hop * 2, info.dataOffset + f0 * hop * 2);
      for (let k = 0; k < nFrames; k++) {
        let sum = 0;
        let peak = 0;
        const base = k * hop;
        for (let i = 0; i < hop; i++) {
          const raw = view[base + i]!;
          const abs = raw < 0 ? -raw : raw;
          if (abs > peak) peak = abs;
          const v = raw / 32768;
          y1 = a * (y1 + v - x1p); x1p = v;
          y2 = a * (y2 + y1 - y1p); y1p = y1;
          sum += y2 * y2;
        }
        const db = 10 * Math.log10(sum / hop + 1e-13);
        // 数字静音（补零 / 静音段）不参与统计，免得把「说话电平」拉低
        if (peak === 0) continue;
        counted++;
        eHist[bin(db)]!++;
        pHist[bin(20 * Math.log10(peak / 32768))]!++;
      }
    }
  } finally {
    closeSync(fd);
  }
  const pct = (h: Uint32Array, q: number): number => {
    if (!counted) return -130;
    const want = Math.ceil(counted * q);
    let acc = 0;
    for (let b = 0; b < BINS; b++) { acc += h[b]!; if (acc >= want) return b / 4 - 130; }
    return 0;
  };
  return { speechDb: pct(eHist, 0.99), peakDb: pct(pHist, 0.9999), loudDb: pct(pHist, 0.99), frames: counted };
}

/**
 * 该放大多少 dB（0 = 不动）：只在说话电平低于 quietSpeechDb 时放大，且不让说话的峰值超过 -1dBFS。
 *
 * 「说话的峰值」= 实测峰值，但最多按「说话电平 + SPEECH_CREST_MAX_DB」算：
 * 以前直接用实测峰值，很小声的录音里只要有几下大响动（占 0.01% 以上的帧，半小时里不到 0.2 秒），
 * 峰值就已经顶到满幅 → 一点都不放大 → 说话声大半落在切段的绝对静音线（-55dBFS）以下，被当成静音丢掉。
 * 实测（AliMeeting 一场 27 分钟的会议，衰减后插 30 下响动）：说话 -43dBFS 时切出来的发言只剩一半（1467 → 752 秒），
 * -53dBFS 时只剩 31 秒。比「说话的峰值」还响的地方，放大时把那里的增益压回满幅以内（applyGainInPlace），不削顶。
 *
 * 「偶发」要量过才算：有 1% 以上的时间都比「说话电平 + SPEECH_CREST_MAX_DB」响（loudDb），那不是几下响动，
 * 是一直都在的低频噪声（电源哼声、轰鸣 —— 说话电平过了高通量不到它）或者很频繁的敲击声；
 * 这时按它（最响的 1% 时间里的峰值）算，不然整段都得靠限幅压着，实际放大不了多少、音量还忽大忽小。
 */
export function quietGainDb(stats: LevelStats, quietSpeechDb: number = QUIET_SPEECH_DB): number {
  if (stats.frames < 50) return 0; // 不到半秒有声，没什么可放大的
  if (stats.speechDb >= quietSpeechDb) return 0;
  if (stats.speechDb <= -100) return 0; // 实际是数字静音
  const speechPeakDb = Math.min(stats.peakDb, Math.max(stats.speechDb + SPEECH_CREST_MAX_DB, stats.loudDb ?? -Infinity));
  const gain = Math.min(QUIET_TARGET_DB - stats.speechDb, QUIET_MAX_GAIN_DB, -1 - speechPeakDb);
  return gain >= QUIET_MIN_GAIN_DB ? Math.round(gain * 10) / 10 : 0;
}

/** 限幅按这么长一块算（采样点，10 毫秒） */
const LIMIT_BLOCK = 160;
/** 连着超的地方压下去以后每秒最多回升多少 dB */
const LIMIT_RELEASE_DB_PER_SEC = 6;
/** 前后各看这么多块（0.3 秒）里超了几块 */
const LIMIT_SUSTAIN_WINDOW = 30;
/** 超了这么多块以上算「连着超」（近处有人在说话），少于这个数算磕碰一下、过了就回到原来的增益 */
const LIMIT_SUSTAIN_BLOCKS = 6;

/**
 * 原地给 wav 的 PCM 乘增益。乘完会超出 16 位的地方不削顶，而是把那里的增益压低到刚好不超：波形的形状不变，只是没有放大那么多。
 *
 * 为什么不直接削顶：放大多少是按「说话的峰值」算的（quietGainDb），比它还响的东西会超。那多半是关门、
 * 杯子放桌上这类响动，削了也无所谓；但也可能是坐在录音设备旁边、全场只说了几句话的人（说话时间不到 1%，
 * 量不进「说话的峰值」）—— 削顶会把他的话削成方波。
 *
 * 按 10 毫秒一块算：
 *   - 会超的块：增益压到刚好不超，前后各一块跟着压，块与块之间以块的中心为节点线性过渡
 *     （所以改动的范围 = 会超的那几块，加上前后各一块半）；
 *   - 孤零零超一下的（磕碰）：过了就回到原来的增益；
 *   - 一阵一阵连着超的（前后 0.3 秒里有 LIMIT_SUSTAIN_BLOCKS 块以上会超 —— 近处有人在说话）：压下去以后每秒最多回升
 *     LIMIT_RELEASE_DB_PER_SEC。不这样的话每 10 毫秒各压各的，响的音节和轻的音节都被顶到满幅，音节的起伏没了。
 * 没压过的地方和直接乘增益逐个采样点相同。
 *
 * 回升速度是量出来的（2026-12-05）：把一场会议整场调小到说话 -38dBFS，其中 4 段 14 秒的独白调到峰值 -3dBFS，
 * 按规则放大 13 dB。这 4 段的声纹和原声的相似度（越接近 1 越好）：削顶 0.89，每块各压各的 0.86，
 * 连着超的每秒回升 20 dB 0.94、12 dB 0.96、6 dB 0.98、3 dB 0.99；转写没有差别（354 字里错 80~86 个，原声错 83~86 个）。
 * 回升越慢，近处的人说完以后远处的人有越长一截没放大够（不会比原始音量小），取 6。
 * 8 场评测录音里连着超的只有 2 处：受影响的 12 块重新转写，10 块逐字相同，2 块各差一个字（一好一坏），总的字错率不变。
 *
 * opts 里的 releaseDbPerSec / sustainBlocks 只给评测脚本（scripts/meeting-asr-bench/nearexp.ts）和测试用。
 */
export function applyGainInPlace(path: string, gainDb: number, info: WavInfo = readWavInfo(path), opts: { stepBytes?: number; releaseDbPerSec?: number; sustainBlocks?: number } = {}): void {
  assertMono16k(info);
  const g = 10 ** (gainDb / 20);
  const bytes = info.dataBytes - (info.dataBytes % 2);
  const blockBytes = LIMIT_BLOCK * 2;
  // 每次读写的字节数是整块的倍数：块的边界和读写的边界对齐
  const step = Math.max(blockBytes, Math.floor((opts.stepBytes ?? 4 * 1024 * 1024) / blockBytes) * blockBytes);
  const nBlocks = Math.ceil(bytes / blockBytes);
  const fd = openSync(path, 'r+');
  try {
    const buf = Buffer.alloc(step);
    // 第一遍：哪些块乘完会超、最多能乘多少
    let cap: Float64Array | null = null;
    for (let off = 0; off < bytes; off += step) {
      const n = readSync(fd, buf, 0, Math.min(step, bytes - off), info.dataOffset + off);
      if (n <= 0) break;
      const view = new Int16Array(buf.buffer, buf.byteOffset, Math.floor(n / 2));
      for (let i = 0; i < view.length; i += LIMIT_BLOCK) {
        const end = Math.min(view.length, i + LIMIT_BLOCK);
        // 正负两边分开看：16 位能装 -32768 ~ 32767，乘完正好落在 -32768 的不算超
        let pos = 0, neg = 0;
        for (let k = i; k < end; k++) { const v = view[k]!; if (v > pos) pos = v; else if (-v > neg) neg = -v; }
        if (Math.round(pos * g) > 32767 || Math.round(neg * g) > 32768) {
          if (!cap) cap = new Float64Array(nBlocks).fill(g);
          cap[(off / 2 + i) / LIMIT_BLOCK] = Math.min(g, pos > 0 ? 32767 / pos : Infinity, neg > 0 ? 32768 / neg : Infinity);
        }
      }
    }
    // 每块用的增益 = 自己和前后各一块里最小的那个（过渡段里也不会超）
    let gains: Float64Array | null = null;
    if (cap) {
      gains = new Float64Array(nBlocks);
      for (let b = 0; b < nBlocks; b++) gains[b] = Math.min(b > 0 ? cap[b - 1]! : g, cap[b]!, b + 1 < nBlocks ? cap[b + 1]! : g);
      // 一阵一阵连着超的（前后 0.3 秒里超了 sustain 块以上）：压下去以后慢慢放回来，每秒最多回升 rel dB
      const rel = opts.releaseDbPerSec ?? LIMIT_RELEASE_DB_PER_SEC;
      const sustain = opts.sustainBlocks ?? LIMIT_SUSTAIN_BLOCKS;
      if (rel > 0) {
        const up = 10 ** (rel * (LIMIT_BLOCK / 16000) / 20);
        const over = new Int32Array(nBlocks + 1);
        for (let b = 0; b < nBlocks; b++) over[b + 1] = over[b]! + (cap[b]! < g ? 1 : 0);
        let hold = Infinity;
        for (let b = 0; b < nBlocks; b++) {
          hold = hold < g ? hold * up : Infinity;
          if (cap[b]! < g && over[Math.min(nBlocks, b + LIMIT_SUSTAIN_WINDOW + 1)]! - over[Math.max(0, b - LIMIT_SUSTAIN_WINDOW)]! >= sustain && gains[b]! < hold) hold = gains[b]!;
          if (hold < gains[b]!) gains[b] = hold;
        }
      }
    }
    // 第二遍：乘增益
    for (let off = 0; off < bytes; off += step) {
      const n = readSync(fd, buf, 0, Math.min(step, bytes - off), info.dataOffset + off);
      if (n <= 0) break;
      const view = new Int16Array(buf.buffer, buf.byteOffset, Math.floor(n / 2));
      for (let i = 0; i < view.length; i += LIMIT_BLOCK) {
        const end = Math.min(view.length, i + LIMIT_BLOCK);
        const b = (off / 2 + i) / LIMIT_BLOCK;
        const gPrev = gains ? gains[Math.max(0, b - 1)]! : g;
        const gCur = gains ? gains[b]! : g;
        const gNext = gains ? gains[Math.min(nBlocks - 1, b + 1)]! : g;
        if (gPrev === g && gCur === g && gNext === g) {
          for (let k = i; k < end; k++) {
            const v = Math.round(view[k]! * g);
            view[k] = v > 32767 ? 32767 : v < -32768 ? -32768 : v;
          }
          continue;
        }
        // 以块的中心为节点线性过渡：前半块从上一块的增益过渡到这一块的，后半块从这一块的过渡到下一块的
        for (let k = i; k < end; k++) {
          const t = (k - i + 0.5) / LIMIT_BLOCK;
          const gi = t < 0.5 ? gPrev + (gCur - gPrev) * (t + 0.5) : gCur + (gNext - gCur) * (t - 0.5);
          const v = Math.round(view[k]! * gi);
          view[k] = v > 32767 ? 32767 : v < -32768 ? -32768 : v;
        }
      }
      writeSync(fd, buf, 0, view.length * 2, info.dataOffset + off);
    }
  } finally {
    closeSync(fd);
  }
}

/** 很小声的录音放大到正常电平；正常录音不打开写（文件一个字节都不变） */
export function boostQuietRecording(path: string): { gainDb: number; speechDb: number | null } {
  let info: WavInfo;
  try { info = readWavInfo(path); assertMono16k(info); } catch { return { gainDb: 0, speechDb: null }; }
  const stats = measureLevels(path, info);
  const gainDb = quietGainDb(stats);
  if (gainDb > 0) applyGainInPlace(path, gainDb, info);
  return { gainDb, speechDb: stats.frames ? stats.speechDb : null };
}

// ─── wav 读写（只认 RIFF / PCM 16 位单声道）──────────────────────────────────

export interface WavInfo {
  dataOffset: number;
  /** 按文件实际大小校正过的数据字节数（ffmpeg 管道输出时头里的长度可能是 0 / 0xFFFFFFFF） */
  dataBytes: number;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  /** 秒 */
  duration: number;
}

export function readWavInfo(path: string): WavInfo {
  const fd = openSync(path, 'r');
  try {
    const head = Buffer.alloc(12);
    readSync(fd, head, 0, 12, 0);
    if (head.toString('ascii', 0, 4) !== 'RIFF' || head.toString('ascii', 8, 12) !== 'WAVE') throw new Error(i18nT('音频中间文件格式不对'));
    const fileSize = statSync(path).size;
    let pos = 12;
    let fmt: { channels: number; sampleRate: number; bits: number } | null = null;
    const ch = Buffer.alloc(8);
    while (pos + 8 <= fileSize) {
      readSync(fd, ch, 0, 8, pos);
      const id = ch.toString('ascii', 0, 4);
      const size = ch.readUInt32LE(4);
      if (id === 'fmt ') {
        const f = Buffer.alloc(Math.min(size, 40));
        readSync(fd, f, 0, f.length, pos + 8);
        fmt = { channels: f.readUInt16LE(2), sampleRate: f.readUInt32LE(4), bits: f.readUInt16LE(14) };
      } else if (id === 'data') {
        if (!fmt) break;
        const dataOffset = pos + 8;
        const avail = fileSize - dataOffset;
        const dataBytes = size === 0 || size === 0xffffffff || size > avail ? avail : size;
        const bytesPerSec = fmt.sampleRate * fmt.channels * (fmt.bits / 8);
        return { dataOffset, dataBytes, sampleRate: fmt.sampleRate, channels: fmt.channels, bitsPerSample: fmt.bits, duration: bytesPerSec ? dataBytes / bytesPerSec : 0 };
      }
      pos += 8 + size + (size % 2);
    }
    throw new Error(i18nT('音频中间文件格式不对'));
  } finally {
    closeSync(fd);
  }
}

function assertMono16k(info: WavInfo): void {
  if (info.sampleRate !== SAMPLE_RATE || info.channels !== 1 || info.bitsPerSample !== 16) throw new Error(i18nT('音频中间文件格式不对'));
}

export function wavHeader(dataBytes: number, sampleRate = SAMPLE_RATE): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'ascii');
  h.writeUInt32LE(Math.min(0xffffffff, 36 + dataBytes), 4);
  h.write('WAVE', 8, 'ascii');
  h.write('fmt ', 12, 'ascii');
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36, 'ascii');
  h.writeUInt32LE(Math.min(0xffffffff, dataBytes), 40);
  return h;
}

/** 读一段 PCM（秒）；越界自动裁到文件范围 */
export function readPcmRange(path: string, info: WavInfo, startSec: number, endSec: number): Int16Array {
  assertMono16k(info);
  const total = Math.floor(info.dataBytes / 2);
  const s = Math.max(0, Math.min(total, Math.floor(startSec * SAMPLE_RATE)));
  const e = Math.max(s, Math.min(total, Math.floor(endSec * SAMPLE_RATE)));
  const buf = Buffer.alloc((e - s) * 2);
  const fd = openSync(path, 'r');
  try {
    let off = 0;
    while (off < buf.length) {
      const n = readSync(fd, buf, off, buf.length - off, info.dataOffset + s * 2 + off);
      if (n <= 0) break;
      off += n;
    }
  } finally {
    closeSync(fd);
  }
  return new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 2));
}

export function writeWav16k(path: string, pcm: Int16Array): void {
  const fd = openSync(path, 'w');
  try {
    const data = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    writeSync(fd, wavHeader(data.length));
    writeSync(fd, data);
  } finally {
    closeSync(fd);
  }
}

/** 把几份 16k 单声道 wav 首尾相接成一份；返回每份在合并后的起点（秒） */
export async function concatWav16k(inputs: string[], output: string): Promise<number[]> {
  const infos = inputs.map(readWavInfo);
  infos.forEach(assertMono16k);
  const total = infos.reduce((s, i) => s + i.dataBytes - (i.dataBytes % 2), 0);
  const outDir = dirname(output);
  ensureFreeSpace(outDir, total + 44);
  const offsets: number[] = [];
  const tmp = `${output}.${process.pid}.${Date.now()}.tmp`;
  const out = createWriteStream(tmp);
  // 常驻 error 监听：写入返回 true（进了缓冲）之后才失败（如磁盘写满）时，没有监听器就成了主进程的未捕获异常
  let streamErr: Error | null = null;
  out.on('error', (err: Error) => { streamErr ||= err; });
  const writeChunk = (buf: Buffer): Promise<void> => {
    if (streamErr) return Promise.reject(streamErr);
    return out.write(buf)
      ? Promise.resolve()
      : new Promise<void>((res, rej) => {
        if (streamErr) { rej(streamErr); return; }
        const onDrain = () => { out.off('error', onErr); res(); };
        const onErr = (err: Error) => { out.off('drain', onDrain); rej(err); };
        out.once('drain', onDrain);
        out.once('error', onErr);
      });
  };
  try {
    await writeChunk(wavHeader(total));
    let acc = 0;
    const step = 4 * 1024 * 1024;
    for (let k = 0; k < inputs.length; k++) {
      offsets.push(acc / 2 / SAMPLE_RATE);
      const info = infos[k]!;
      const bytes = info.dataBytes - (info.dataBytes % 2);
      const fd = openSync(inputs[k]!, 'r');
      try {
        for (let off = 0; off < bytes; off += step) {
          const len = Math.min(step, bytes - off);
          const buf = Buffer.alloc(len);
          readSync(fd, buf, 0, len, info.dataOffset + off);
          await writeChunk(buf);
        }
      } finally {
        closeSync(fd);
      }
      acc += bytes;
    }
    await new Promise<void>((res, rej) => {
      if (streamErr) { rej(streamErr); return; }
      const onErr = (err: Error) => rej(err);
      out.once('error', onErr);
      out.end(() => { out.off('error', onErr); if (streamErr) rej(streamErr); else res(); });
    });
    renameSync(tmp, output);
  } catch (err) {
    out.destroy();
    try { unlinkSync(tmp); } catch { /* ignore */ }
    if (isDiskFullError(err)) throw err instanceof DiskFullError ? err : diskFullError(outDir, total + 44);
    throw err;
  }
  return offsets;
}

/**
 * 每 10ms 一帧的能量（dB，满幅 = 0dB）。按块读文件，几个小时的录音也不会整段进内存。
 *
 * highPassHz > 0：先过两级一阶高通再算能量（切段用）。空调、风扇、投影仪这类底噪的能量大多在低频，
 * 会把句间停顿「填平」，按能量就找不到空白；人声能量主要在 300Hz 以上，高通后几乎不受影响。
 * 合成 4 人会议加粉红噪声实测：10dB / 5dB 信噪比下换人处没切开的从 3~4 处降到 0。
 */
export function frameEnergiesDb(path: string, info: WavInfo, hopMs = 10, opts: { highPassHz?: number } = {}): Float32Array {
  assertMono16k(info);
  const hpHz = opts.highPassHz && opts.highPassHz > 0 ? opts.highPassHz : 0;
  const rc = hpHz ? 1 / (2 * Math.PI * hpHz) : 0;
  const a = hpHz ? rc / (rc + 1 / SAMPLE_RATE) : 0;
  // 两级一阶高通的状态（跨块保留）
  let y1 = 0, x1p = 0, y2 = 0, y1p = 0;
  const hop = Math.round(SAMPLE_RATE * hopMs / 1000);
  const totalSamples = Math.floor(info.dataBytes / 2);
  const frames = Math.floor(totalSamples / hop);
  const out = new Float32Array(frames);
  const framesPerChunk = 2000;
  const fd = openSync(path, 'r');
  try {
    // Buffer.alloc（非 allocUnsafe）不走内存池，byteOffset 恒为 0，可以直接套 Int16Array（小端机器）
    const buf = Buffer.alloc(framesPerChunk * hop * 2);
    const view = new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2);
    for (let f0 = 0; f0 < frames; f0 += framesPerChunk) {
      const nFrames = Math.min(framesPerChunk, frames - f0);
      const bytes = nFrames * hop * 2;
      readSync(fd, buf, 0, bytes, info.dataOffset + f0 * hop * 2);
      for (let k = 0; k < nFrames; k++) {
        let sum = 0;
        const base = k * hop;
        for (let i = 0; i < hop; i++) {
          let v = view[base + i]! / 32768;
          if (hpHz) {
            y1 = a * (y1 + v - x1p); x1p = v;
            y2 = a * (y2 + y1 - y1p); y1p = y1;
            v = y2;
          }
          sum += v * v;
        }
        out[f0 + k] = 10 * Math.log10(sum / hop + 1e-10);
      }
    }
  } finally {
    closeSync(fd);
  }
  return out;
}

/** 一段 PCM 的能量统计（声纹采集质量校验用） */
export function pcmFrameDb(pcm: Int16Array, hopMs = 10): Float32Array {
  const hop = Math.round(SAMPLE_RATE * hopMs / 1000);
  const frames = Math.floor(pcm.length / hop);
  const out = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let i = 0; i < hop; i++) { const v = pcm[f * hop + i]! / 32768; sum += v * v; }
    out[f] = 10 * Math.log10(sum / hop + 1e-10);
  }
  return out;
}
