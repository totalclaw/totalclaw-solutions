/**
 * 按发言导出录音（2.0.13）：把选中的一段或几段发言从原始录音里截出来，按时间顺序拼成一个 wav（段与段之间约 0.5 秒静音），
 * 可同时写一份同名 .txt（时间、发言人、确认后的文字）。
 *
 *   - 时间轴：转写时多份音视频文件首尾相接（concatWav16k），段落时间是这条合并时间轴上的秒数。
 *     会议记下了每份文件的起点与长度（MmMeeting.audioTimeline，2.0.13 起）；之前处理的会议按 ffprobe 时长推算，
 *     推算总长和转写副本对不上时不冒险，改用转写副本截取并在结果里说明。
 *   - 余量：每段前后各留约 0.2 秒，不越过录音头尾、不越过所在文件的头尾、不伸进相邻发言（最多到两段间隙的一半）。
 *   - 一段正好跨两份文件：拆成两片接起来（中间不加静音）。
 *   - 音质：从原始文件截取，保留原采样率（16k~48k）和声道（最多立体声）；多条音轨按转写时同样的规则取 / 混。
 *     原始文件不在、ffmpeg 不可用或截取失败 → 回落到 16k 单声道转写副本（audio16k.wav），结果里写明。
 *
 * 纯函数（排序、余量、映射、文件名、文字稿）都可单测；renderClips 调 ffmpeg 真截取。
 */
import { closeSync, existsSync, mkdtempSync, openSync, readSync, renameSync, rmSync, unlinkSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { SAMPLE_RATE, abortError, pickAudioTracks, probeAudioStreams, readPcmRange, readWavInfo, runProcess, type WavInfo } from './audio';

/** 每段前后的余量（秒） */
export const CLIP_PAD_SEC = 0.2;
/** 段与段之间的静音（秒） */
export const CLIP_GAP_SEC = 0.5;
/** 一次最多导出几段（每段一次 ffmpeg，几百段也就几十秒） */
export const CLIP_MAX_SEGMENTS = 500;

export interface ClipSegment {
  id: string;
  start: number;
  end: number;
  speakerLabel: string;
  /** 确认后的文字（发言人改过的以改后为准） */
  text: string;
  /** 现在认定的发言人（员工姓名 / 外部人员称呼 / 无效杂音 / 还没认出的编号） */
  speakerName: string;
}

/** 时间轴上的一份源文件 */
export interface SourceSpan { fileId: string; path: string; name: string; offsetSec: number; durationSec: number }

/** 截一片：合并时间轴 [start, end)；source = 对应源文件里的位置（null = 只能从转写副本截）；gapBefore = 前面加多少秒静音 */
export interface ClipPiece {
  segId: string;
  start: number;
  end: number;
  gapBefore: number;
  source: { index: number; from: number; to: number } | null;
}

const r3 = (v: number): number => Math.round(v * 1000) / 1000;

/** 选中的段按时间排序（同一起点按结束、再按 id），去重、丢掉无效时间 */
export function orderSegments<T extends { id: string; start: number; end: number }>(all: T[], ids: string[]): T[] {
  const want = new Set(ids);
  return all
    .filter((s) => want.has(s.id) && Number.isFinite(s.start) && Number.isFinite(s.end) && s.end > s.start)
    .sort((a, b) => a.start - b.start || a.end - b.end || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** 哪份文件盖住时间 t（落在两份交界处时算后一份）；都不盖返回 -1 */
function spanAt(spans: Array<{ offsetSec: number; durationSec: number }>, t: number, preferEnd = false): number {
  for (let k = 0; k < spans.length; k++) {
    const s = spans[k]!;
    const a = s.offsetSec;
    const b = s.offsetSec + s.durationSec;
    if (preferEnd ? t > a && t <= b : t >= a && t < b) return k;
  }
  return -1;
}

/**
 * 给每段加余量：前后各 pad 秒，但
 *   - 不早于 0、不晚于录音总长 total；
 *   - 不越过这段所在文件的头尾（文件交界是人为接起来的，不把另一份文件的声音带进来）；
 *   - 不伸进相邻发言：最多到和前 / 后一段（整场会议里的任何一段）间隙的一半；两段本来就重叠时不加。
 */
export function padRanges(
  selected: Array<{ id: string; start: number; end: number }>,
  all: Array<{ start: number; end: number }>,
  total: number,
  spans: Array<{ offsetSec: number; durationSec: number }> | null,
  pad = CLIP_PAD_SEC,
): Array<{ id: string; start: number; end: number }> {
  const sorted = [...all].filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end)).sort((a, b) => a.start - b.start);
  return selected.map((s) => {
    let lo = Math.max(0, s.start - pad);
    let hi = Math.min(total > 0 ? total : Infinity, s.end + pad);
    // 相邻发言：前一段的结束（取开始早于我的段里最晚的结束）、后一段的开始
    let prevEnd = -Infinity;
    let nextStart = Infinity;
    for (const o of sorted) {
      if (o.start === s.start && o.end === s.end) continue;
      if (o.start < s.start) prevEnd = Math.max(prevEnd, o.end);
      if (o.start > s.start) { nextStart = Math.min(nextStart, o.start); }
    }
    if (prevEnd > -Infinity) lo = Math.max(lo, prevEnd >= s.start ? s.start : s.start - (s.start - prevEnd) / 2);
    if (nextStart < Infinity) hi = Math.min(hi, nextStart <= s.end ? s.end : s.end + (nextStart - s.end) / 2);
    if (spans?.length) {
      const a = spanAt(spans, s.start);
      if (a >= 0) lo = Math.max(lo, spans[a]!.offsetSec);
      const b = spanAt(spans, s.end, true);
      if (b >= 0) hi = Math.min(hi, spans[b]!.offsetSec + spans[b]!.durationSec);
    }
    lo = Math.min(lo, s.start);
    hi = Math.max(hi, Math.min(s.end, total > 0 ? total : s.end));
    return { id: s.id, start: r3(lo), end: r3(hi) };
  });
}

/**
 * 加好余量的范围 → 截取片：映射到源文件（跨文件的一段拆成两片，中间不加静音），段与段之间 gap 秒静音。
 * spans 为空 = 只能从转写副本截（source 都是 null）。
 */
export function mapToSources(
  ranges: Array<{ id: string; start: number; end: number }>,
  spans: Array<{ offsetSec: number; durationSec: number }> | null,
  gap = CLIP_GAP_SEC,
): ClipPiece[] {
  const out: ClipPiece[] = [];
  ranges.forEach((r, i) => {
    const gapBefore = i === 0 ? 0 : gap;
    if (!spans?.length) {
      out.push({ segId: r.id, start: r.start, end: r.end, gapBefore, source: null });
      return;
    }
    let first = true;
    for (let k = 0; k < spans.length; k++) {
      const a = spans[k]!.offsetSec;
      const b = a + spans[k]!.durationSec;
      const s = Math.max(r.start, a);
      const e = Math.min(r.end, b);
      if (e - s < 0.001) continue;
      out.push({ segId: r.id, start: r3(s), end: r3(e), gapBefore: first ? gapBefore : 0, source: { index: k, from: r3(s - a), to: r3(e - a) } });
      first = false;
    }
    // 落在所有文件之外（时间轴对不上）：交给转写副本
    if (first) out.push({ segId: r.id, start: r.start, end: r.end, gapBefore, source: null });
  });
  return out;
}

/** 文件名里系统不允许的字符、控制字符去掉；首尾的点和空格去掉；太长截断；Windows 保留名前面加下划线 */
export function sanitizeFileName(raw: string, fallback = 'meeting', max = 100): string {
  let s = String(raw ?? '')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/_{2,}/g, '_')
    .trim()
    .replace(/^[.\s]+|[.\s]+$/g, '');
  if (Array.from(s).length > max) s = Array.from(s).slice(0, max).join('').replace(/[.\s]+$/g, '');
  if (!s) s = fallback;
  if (/^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i.test(s)) s = `_${s}`;
  return s;
}

/** 文件名里的时刻：12分05秒、1时02分05秒 */
export function fileClock(sec: number): string {
  const t = Math.max(0, Math.floor(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, '0');
  return h > 0 ? i18nT('{h}时{m}分{s}秒', { h, m: String(m).padStart(2, '0'), s }) : i18nT('{m}分{s}秒', { m, s });
}

/** 文字稿里的时刻：12:05、1:02:05 */
export function textClock(sec: number): string {
  const t = Math.max(0, Math.floor(sec));
  const h = Math.floor(t / 3600);
  const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
  const ss = String(t % 60).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * 默认文件名（不带扩展名）：
 *   一段  → 会议名_发言人_12分05秒-13分40秒
 *   多段同一人 → 会议名_发言人_所选3段
 *   多段多人 → 会议名_所选3段
 */
export function clipBaseName(meetingTitle: string, segs: Array<Pick<ClipSegment, 'start' | 'end' | 'speakerName'>>): string {
  const title = meetingTitle.trim() || i18nT('会议');
  if (segs.length === 1) {
    const s = segs[0]!;
    return sanitizeFileName(`${title}_${s.speakerName}_${fileClock(s.start)}-${fileClock(s.end)}`);
  }
  const names = [...new Set(segs.map((s) => s.speakerName))];
  const n = i18nT('所选{n}段', { n: segs.length });
  return sanitizeFileName(names.length === 1 ? `${title}_${names[0]}_${n}` : `${title}_${n}`);
}

/** 同名 .txt：会议、导出说明，每段「[开始 - 结束] 发言人」+ 文字 */
export function clipsText(o: { meetingTitle: string; meetingTime?: string; segs: ClipSegment[]; note?: string }): string {
  const lines = [i18nT('会议：{p0}', { p0: o.meetingTitle })];
  if (o.meetingTime) lines.push(i18nT('会议时间：{p0}', { p0: o.meetingTime }));
  lines.push(i18nT('导出 {n} 段发言（按时间顺序，录音里段与段之间有约 0.5 秒静音）', { n: o.segs.length }));
  if (o.note) lines.push(o.note);
  lines.push('');
  for (const s of o.segs) {
    lines.push(`[${textClock(s.start)} - ${textClock(s.end)}] ${s.speakerName}`);
    lines.push(String(s.text || '').trim());
    lines.push('');
  }
  return lines.join('\n').replace(/\n+$/, '\n');
}

// ─── 真截取 ───────────────────────────────────────────────────────────────

export interface RenderOptions {
  pieces: ClipPiece[];
  /** 源文件（下标对应 ClipPiece.source.index）；null = 没有可信的时间轴 */
  sources: Array<{ path: string; name: string }> | null;
  /** 转写用的 16k 单声道副本（回落用） */
  wav16k: string | null;
  outPath: string;
  ffmpeg: string | null;
  ffprobe: string | null;
  signal?: AbortSignal;
}

export interface RenderResult {
  durationSec: number;
  sampleRate: number;
  channels: number;
  /** original = 全部从原始文件截；transcode16k = 全部从转写副本截；mixed = 部分回落 */
  from: 'original' | 'transcode16k' | 'mixed';
  note?: string;
}

function header(dataBytes: number, rate: number, channels: number): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'ascii');
  h.writeUInt32LE(Math.min(0xffffffff, 36 + dataBytes), 4);
  h.write('WAVE', 8, 'ascii');
  h.write('fmt ', 12, 'ascii');
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36, 'ascii');
  h.writeUInt32LE(Math.min(0xffffffff, dataBytes), 40);
  return h;
}

/** 原始文件的音轨：采样率、声道、要取 / 混的轨 */
async function probeSource(ffprobe: string | null, path: string, signal?: AbortSignal): Promise<{ rate: number; channels: number; tracks: number[] }> {
  let rate = 0;
  let channels = 0;
  let tracks = [0];
  if (ffprobe) {
    const r = await runProcess(ffprobe, ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=sample_rate,channels', '-of', 'json', path], { signal, timeoutMs: 60_000 }).catch(() => null);
    try {
      const j = JSON.parse(r?.stdout || '{}');
      const list: any[] = Array.isArray(j.streams) ? j.streams : [];
      for (const s of list) { rate = Math.max(rate, Number(s.sample_rate) || 0); channels = Math.max(channels, Number(s.channels) || 0); }
    } catch { /* 探测不了按默认 */ }
    const pr = await probeAudioStreams(ffprobe, path, signal).catch(() => null);
    if (pr && pr.streams.length > 1) tracks = pickAudioTracks(pr.streams);
  }
  return { rate, channels, tracks };
}

/** 从原始文件截 [from, to) 秒成 pcm_s16le wav（统一采样率 / 声道）；多条音轨按转写时的规则混 */
async function cutOriginal(ffmpeg: string, src: string, from: number, to: number, out: string, rate: number, channels: number, tracks: number[], signal?: AbortSignal): Promise<boolean> {
  const dur = Math.max(0.001, to - from);
  const head = ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-ss', from.toFixed(3), '-t', dur.toFixed(3), '-i', src];
  const tail = ['-vn', '-sn', '-dn', '-ac', String(channels), '-ar', String(rate), '-c:a', 'pcm_s16le', '-f', 'wav', out];
  const layout = channels === 1 ? 'mono' : 'stereo';
  const args = tracks.length > 1
    ? [...head, '-filter_complex', `${tracks.map((k, j) => `[0:a:${k}]aformat=sample_fmts=fltp:sample_rates=${rate}:channel_layouts=${layout}[a${j}]`).join(';')};${tracks.map((_, j) => `[a${j}]`).join('')}amix=inputs=${tracks.length}:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95:level=0[m]`, '-map', '[m]', ...tail]
    : [...head, '-map', `0:a:${tracks[0] ?? 0}`, ...tail];
  const r = await runProcess(ffmpeg, args, { signal, timeoutMs: 10 * 60_000 });
  if (signal?.aborted) throw abortError();
  return r.code === 0 && existsSync(out);
}

/** 读一个 pcm_s16le wav 的数据，按目标格式（采样率一致才收）取出 */
function readPcmBytes(path: string): { info: WavInfo; data: Buffer } {
  const info = readWavInfo(path);
  const bytes = info.dataBytes - (info.dataBytes % (info.channels * 2));
  const data = Buffer.alloc(bytes);
  const fd = openSync(path, 'r');
  try {
    let off = 0;
    while (off < bytes) { const n = readSync(fd, data, off, bytes - off, info.dataOffset + off); if (n <= 0) break; off += n; }
  } finally { closeSync(fd); }
  return { info, data };
}

/** 16k 单声道 → 目标格式（只做声道复制和最近点重采样：回落路径音质本来就是 16k，够用） */
function convertPcm(pcm: Int16Array, rate: number, channels: number): Buffer {
  const ratio = rate / SAMPLE_RATE;
  const frames = Math.round(pcm.length * ratio);
  const out = Buffer.alloc(frames * channels * 2);
  for (let i = 0; i < frames; i++) {
    const v = pcm[Math.min(pcm.length - 1, Math.floor(i / ratio))] ?? 0;
    for (let c = 0; c < channels; c++) out.writeInt16LE(v, (i * channels + c) * 2);
  }
  return out;
}

function writeAll(fd: number, buf: Buffer, pos: number): number {
  let off = 0;
  while (off < buf.length) off += writeSync(fd, buf, off, buf.length - off, pos + off);
  return pos + buf.length;
}

/**
 * 截取并拼接，写到 outPath（先写临时文件再改名，失败不留半个文件）。
 * 原始文件优先；任何一片原始截取失败就整段改用转写副本截那一片（结果标 mixed / transcode16k 并说明）。
 */
export async function renderClips(o: RenderOptions): Promise<RenderResult> {
  const { pieces, signal } = o;
  if (!pieces.length) throw new Error(i18nT('请选择要导出的发言'));
  const useSrc = !!(o.ffmpeg && o.sources?.length);
  // 目标格式：用到的原始文件里最高的采样率（16k~48k）和声道（最多立体声）
  const probes = new Map<number, { rate: number; channels: number; tracks: number[] }>();
  if (useSrc) {
    for (const p of pieces) {
      if (!p.source || probes.has(p.source.index)) continue;
      const src = o.sources![p.source.index];
      if (!src || !existsSync(src.path)) continue;
      probes.set(p.source.index, await probeSource(o.ffprobe, src.path, signal));
    }
  }
  let rate = SAMPLE_RATE;
  let channels = 1;
  for (const pr of probes.values()) { rate = Math.max(rate, pr.rate || 0); channels = Math.max(channels, pr.channels || 0); }
  rate = Math.min(48000, Math.max(SAMPLE_RATE, rate));
  channels = Math.min(2, Math.max(1, channels));

  const tmp = mkdtempSync(join(tmpdir(), 'mm-clip-'));
  const outTmp = `${o.outPath}.${process.pid}.${Date.now()}.part`;
  let fromOriginal = 0;
  let fromCopy = 0;
  let missingCopy = false;
  // 边截边写（几个小时的选段也不整段进内存）：先占 44 字节头，写完再回填长度
  let fd: number | null = openSync(outTmp, 'w');
  try {
    let pos = writeAll(fd, header(0, rate, channels), 0);
    for (let i = 0; i < pieces.length; i++) {
      if (signal?.aborted) throw abortError();
      const p = pieces[i]!;
      if (p.gapBefore > 0) pos = writeAll(fd, Buffer.alloc(Math.round(p.gapBefore * rate) * channels * 2), pos);
      let data: Buffer | null = null;
      const src = p.source && o.sources ? o.sources[p.source.index] : null;
      const pr = p.source ? probes.get(p.source.index) : undefined;
      if (useSrc && p.source && src && pr && existsSync(src.path)) {
        const f = join(tmp, `p${i}.wav`);
        if (await cutOriginal(o.ffmpeg!, src.path, p.source.from, p.source.to, f, rate, channels, pr.tracks, signal)) {
          const r = readPcmBytes(f);
          if (r.info.sampleRate === rate && r.info.channels === channels && r.info.bitsPerSample === 16) data = r.data;
          try { unlinkSync(f); } catch { /* ignore */ }
        }
      }
      if (data) fromOriginal += 1;
      else {
        if (!o.wav16k || !existsSync(o.wav16k)) { missingCopy = true; continue; }
        data = convertPcm(readPcmRange(o.wav16k, readWavInfo(o.wav16k), p.start, p.end), rate, channels);
        fromCopy += 1;
      }
      pos = writeAll(fd, data, pos);
    }
    if (missingCopy && !fromOriginal && !fromCopy) throw new Error(i18nT('找不到这场会议的录音文件（原始文件和转写副本都不在了），无法导出'));
    if (missingCopy) throw new Error(i18nT('有几段在原始录音里截取失败，转写副本也不在了，无法导出'));
    writeAll(fd, header(pos - 44, rate, channels), 0);
    closeSync(fd);
    fd = null;
    renameSync(outTmp, o.outPath);
  } catch (e) {
    if (fd !== null) { try { closeSync(fd); } catch { /* ignore */ } }
    try { if (existsSync(outTmp)) unlinkSync(outTmp); } catch { /* ignore */ }
    throw e;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const info = readWavInfo(o.outPath);
  const from = fromCopy === 0 ? 'original' : fromOriginal === 0 ? 'transcode16k' : 'mixed';
  const note = from === 'original' ? undefined
    : !useSrc
      ? i18nT('原始录音不可用（或这场会议的时间轴对不上原始文件），已改用转写用的 16k 单声道副本导出，音质会差一些')
      : i18nT('有 {n} 段没能从原始录音截取，已改用转写用的 16k 单声道副本', { n: fromCopy });
  return { durationSec: Math.round(info.duration * 1000) / 1000, sampleRate: info.sampleRate, channels: info.channels, from, ...(note ? { note } : {}) };
}

/** 截取前确认输出目录还在（保存框选的目录被删了的情况） */
export function outputDirOk(path: string): boolean {
  try { return existsSync(dirname(path)); } catch { return false; }
}
