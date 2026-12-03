/**
 * 文案提取 · 纯逻辑（可单测）：媒体信息解析、按停顿切段、拆句对轨、画面文字合并、WAV 读写。
 *
 * 本机 Whisper（宿主 localAsr）只回整段文字、不给时间戳，所以这里先按停顿把音频切成 ≤15 秒的小段逐段转写，
 * 段落时间就是切点；段内再按标点 / 空格拆成字幕长度的句子，时间按字数比例分配。
 */
import type { Segment } from './types';

// ── ffmpeg -i 的输出 ────────────────────────────────────────

export interface StreamInfo {
  /** 文件内的绝对流序号（-map 0:<index>） */
  index: number;
  type: 'video' | 'audio' | 'subtitle' | 'data' | 'attachment';
  codec: string;
  lang?: string;
  /** mp3 / m4a 的封面图也算 Video 流 */
  attachedPic?: boolean;
}

export interface MediaInfo {
  durationSec: number;
  streams: StreamInfo[];
}

/** 解析 `ffmpeg -hide_banner -i <file>` 的 stderr（不依赖 ffprobe：有的环境只有 ffmpeg） */
export function parseFfmpegInfo(stderr: string): MediaInfo {
  const text = String(stderr || '');
  let durationSec = 0;
  const d = /Duration:\s*(\d+):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(text);
  if (d) durationSec = Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]);
  const streams: StreamInfo[] = [];
  const re = /Stream #0:(\d+)(?:\[[^\]]*\])?(?:\(([A-Za-z]{2,3}(?:-[A-Za-z]{2,4})?)\))?(?:\[[^\]]*\])?:\s*(Video|Audio|Subtitle|Data|Attachment):\s*([A-Za-z0-9_]+)([^\n]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    streams.push({
      index: Number(m[1]),
      type: m[3].toLowerCase() as StreamInfo['type'],
      codec: m[4].toLowerCase(),
      ...(m[2] && m[2].toLowerCase() !== 'und' ? { lang: m[2].toLowerCase() } : {}),
      ...(/attached pic/i.test(m[5]) ? { attachedPic: true } : {}),
    });
  }
  return { durationSec, streams };
}

/** 文字字幕（能转成 SRT 的）；PGS / DVD 这类图片字幕转不了文字 */
export const TEXT_SUB_CODECS = new Set(['subrip', 'srt', 'ass', 'ssa', 'mov_text', 'webvtt', 'text', 'microdvd', 'subviewer', 'subviewer1', 'mpl2', 'realtext', 'sami', 'stl', 'jacosub', 'pjs', 'vplayer']);

const LANG_RANK: Record<string, number> = { chi: 0, zho: 0, zh: 0, 'zh-cn': 0, 'zh-hans': 0, cmn: 0, eng: 1, en: 1 };

/** 挑一条文字字幕：中文优先、其次英文、再其次第一条 */
export function pickSubtitleStream(streams: StreamInfo[]): StreamInfo | null {
  const subs = streams.filter((s) => s.type === 'subtitle' && TEXT_SUB_CODECS.has(s.codec));
  if (!subs.length) return null;
  return [...subs].sort((a, b) => (LANG_RANK[a.lang || ''] ?? 2) - (LANG_RANK[b.lang || ''] ?? 2) || a.index - b.index)[0];
}

export function hasRealVideo(info: MediaInfo): boolean {
  return info.streams.some((s) => s.type === 'video' && !s.attachedPic);
}

export function hasAudio(info: MediaInfo): boolean {
  return info.streams.some((s) => s.type === 'audio');
}

// ── 停顿检测（PCM 能量） ────────────────────────────────────

export const FRAME_SEC = 0.02;

/** 逐块喂 16 位 PCM（单声道），每 20ms 一帧算响度（dBFS）；跨块的半帧留到下一块 */
export class FrameEnergy {
  readonly frames: number[] = [];
  private sum = 0;
  private n = 0;
  private readonly perFrame: number;

  constructor(sampleRate: number) {
    this.perFrame = Math.max(1, Math.round(sampleRate * FRAME_SEC));
  }

  push(samples: Int16Array): void {
    for (let i = 0; i < samples.length; i += 1) {
      const v = samples[i] / 32768;
      this.sum += v * v;
      this.n += 1;
      if (this.n >= this.perFrame) this.flushFrame();
    }
  }

  finish(): number[] {
    if (this.n > this.perFrame / 2) this.flushFrame();
    return this.frames;
  }

  private flushFrame(): void {
    const rms = Math.sqrt(this.sum / Math.max(1, this.n));
    this.frames.push(rms > 0 ? Math.max(-100, 20 * Math.log10(rms)) : -100);
    this.sum = 0;
    this.n = 0;
  }
}

export interface Span { start: number; end: number }

/**
 * 帧响度 → 停顿区间。门限自适应：底噪（第 15 百分位）+ 12dB，夹在 [-50, -28] dBFS，且至少比响段（第 90 百分位）低 6dB；
 * 连续低于门限 ≥ minSilence 秒算一个停顿。
 * 整段都很安静（第 90 百分位 < -55dB）= 全是停顿；响度起伏不到 8dB（一直在说、没有明显停顿）= 不切，交给硬切。
 */
export function silencesFromFrames(frameDb: number[], opts: { frameSec?: number; minSilence?: number } = {}): Span[] {
  const fs = opts.frameSec ?? FRAME_SEC;
  const minSilence = opts.minSilence ?? 0.35;
  if (!frameDb.length) return [];
  const sorted = [...frameDb].sort((a, b) => a - b);
  // 底噪取低分位（3%）：口播的停顿往往只占一成上下，取 15% 分位会把底噪估成说话声、一刀都切不出来
  const floor = sorted[Math.floor(sorted.length * 0.03)];
  const loud = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
  if (loud < -55) return [{ start: 0, end: round3(frameDb.length * fs) }];
  if (loud - floor < 8) return [];
  const thresh = Math.min(loud - 6, Math.min(-28, Math.max(-50, floor + 12)));
  const out: Span[] = [];
  let runStart = -1;
  for (let i = 0; i <= frameDb.length; i += 1) {
    const quiet = i < frameDb.length && frameDb[i] < thresh;
    if (quiet && runStart < 0) runStart = i;
    if (!quiet && runStart >= 0) {
      if ((i - runStart) * fs >= minSilence) out.push({ start: round3(runStart * fs), end: round3(i * fs) });
      runStart = -1;
    }
  }
  return out;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * 按停顿切成转写小段：先取出有声区间，相邻的（间隔 ≤ 1.2 秒）在不超过 maxLen 秒的前提下拼起来；
 * 一口气超过 maxLen 秒没停顿的硬切。每段前后各留 0.15 秒，别把字头字尾切掉。
 */
export function planChunks(durationSec: number, silences: Span[], opts: { maxLen?: number; minSpeech?: number; joinGap?: number; pad?: number } = {}): Span[] {
  const maxLen = opts.maxLen ?? 15;
  const minSpeech = opts.minSpeech ?? 0.3;
  const joinGap = opts.joinGap ?? 1.2;
  const pad = opts.pad ?? 0.15;
  const dur = Math.max(0, durationSec || 0);
  if (dur <= 0) return [];
  const sil = [...silences].filter((s) => s.end > s.start).sort((a, b) => a.start - b.start);
  const speech: Span[] = [];
  let cur = 0;
  for (const s of sil) {
    if (s.start > cur) speech.push({ start: cur, end: Math.min(dur, s.start) });
    cur = Math.max(cur, s.end);
  }
  if (cur < dur) speech.push({ start: cur, end: dur });
  const voiced = speech.filter((s) => s.end - s.start >= minSpeech);
  // 超长的有声区间先硬切
  const pieces: Span[] = [];
  for (const s of voiced) {
    const len = s.end - s.start;
    if (len <= maxLen) { pieces.push(s); continue; }
    const n = Math.ceil(len / maxLen);
    const step = len / n;
    for (let k = 0; k < n; k += 1) pieces.push({ start: s.start + k * step, end: k === n - 1 ? s.end : s.start + (k + 1) * step });
  }
  const chunks: Span[] = [];
  for (const p of pieces) {
    const last = chunks[chunks.length - 1];
    if (last && p.start - last.end <= joinGap && p.end - last.start <= maxLen) last.end = p.end;
    else chunks.push({ ...p });
  }
  return chunks.map((c) => ({ start: round3(Math.max(0, c.start - pad)), end: round3(Math.min(dur, c.end + pad)) }));
}

// ── 拆句对轨 ──────────────────────────────────────────────

const CJK = /[㐀-鿿぀-ヿ가-힯]/;

function visibleLen(s: string): number {
  return s.replace(/\s+/g, '').length;
}

/** 一句字幕的长度上限（中日韩按字、其余按字符） */
function maxCharsFor(text: string): number {
  return CJK.test(text) ? 22 : 84;
}

function splitKeep(text: string, re: RegExp): string[] {
  const out: string[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const g = new RegExp(re.source, 'g');
  while ((m = g.exec(text))) {
    const end = m.index + m[0].length;
    out.push(text.slice(last, end));
    last = end;
    if (m[0].length === 0) g.lastIndex += 1;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.map((s) => s.trim()).filter(Boolean);
}

function hardSplit(piece: string, max: number): string[] {
  if (visibleLen(piece) <= max) return [piece];
  if (!CJK.test(piece)) {
    const words = piece.split(/\s+/);
    const out: string[] = [];
    let cur = '';
    for (const w of words) {
      if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
    }
    if (cur) out.push(cur);
    return out;
  }
  const chars = [...piece.replace(/\s+/g, '')];
  const n = Math.ceil(chars.length / max);
  const size = Math.ceil(chars.length / n);
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += size) out.push(chars.slice(i, i + size).join(''));
  return out;
}

/**
 * 一段转写文字 → 若干句：先按句末标点，过长的再按逗号 / 空格（Whisper 子段之间是空格），仍过长就硬切；
 * 时间按可见字数比例分到 [start, end]。
 */
export function splitSentences(text: string, start: number, end: number): Segment[] {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const max = maxCharsFor(clean);
  const strong = splitKeep(clean, /[。！？!?；;…]+["”’」』)]*|\.(?=\s)|\.$/);
  const pieces: string[] = [];
  for (const s of strong) {
    if (visibleLen(s) <= max) { pieces.push(s); continue; }
    const soft = CJK.test(s) ? splitKeep(s, /[，,、：:]+|\s+/) : splitKeep(s, /[,，;:]+/);
    // 软切出来的碎片太短就和下一片拼回去
    let buf = '';
    for (const f of soft) {
      const joined = buf ? (CJK.test(f) ? buf + f : `${buf} ${f}`) : f;
      if (buf && visibleLen(joined) > max) { pieces.push(...hardSplit(buf, max)); buf = f; } else buf = joined;
    }
    if (buf) pieces.push(...hardSplit(buf, max));
  }
  const total = pieces.reduce((n, p) => n + Math.max(1, visibleLen(p)), 0);
  const span = Math.max(0, end - start);
  const out: Segment[] = [];
  let t = start;
  for (const p of pieces) {
    const len = Math.max(1, visibleLen(p));
    const d = total ? (span * len) / total : 0;
    out.push({ start: round3(t), end: round3(t + d), text: p });
    t += d;
  }
  if (out.length) out[out.length - 1].end = round3(end);
  return out;
}

// ── 画面文字（OCR）合并 ─────────────────────────────────────

/** 字符二元组 Dice 相似度（0–1） */
export function textSimilarity(a: string, b: string): number {
  const x = a.replace(/\s+/g, '');
  const y = b.replace(/\s+/g, '');
  if (!x && !y) return 1;
  if (!x || !y) return 0;
  if (x === y) return 1;
  const grams = (s: string) => {
    const m = new Map<string, number>();
    const chars = [...s];
    if (chars.length === 1) m.set(s, 1);
    for (let i = 0; i < chars.length - 1; i += 1) {
      const g = chars[i] + chars[i + 1];
      m.set(g, (m.get(g) || 0) + 1);
    }
    return m;
  };
  const ga = grams(x);
  const gb = grams(y);
  let inter = 0;
  let na = 0;
  let nb = 0;
  for (const v of ga.values()) na += v;
  for (const v of gb.values()) nb += v;
  for (const [k, v] of ga) inter += Math.min(v, gb.get(k) || 0);
  return (2 * inter) / (na + nb);
}

function ocrLines(text: string): string[] {
  return String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    // 只有符号 / 只有一个字符的行多半是界面元素或识别噪点
    .filter((l) => l.replace(/[\p{P}\p{S}\s\d]/gu, '').length >= 2);
}

/**
 * 关键帧 OCR 结果 → 段落：每帧一组行；几乎每帧都有的行（水印、账号名、固定标题）去掉；
 * 相邻帧文字相似（≥0.8）就合成一段，时间从第一帧到最后一帧 + 采样间隔。
 */
export function mergeOcrFrames(frames: Array<{ t: number; text: string }>, step: number): Segment[] {
  const rows = frames.map((f) => ({ t: f.t, lines: ocrLines(f.text) }));
  if (rows.length >= 5) {
    const count = new Map<string, number>();
    for (const r of rows) for (const l of new Set(r.lines)) count.set(l, (count.get(l) || 0) + 1);
    const staticLines = new Set([...count].filter(([, n]) => n / rows.length > 0.6).map(([l]) => l));
    for (const r of rows) r.lines = r.lines.filter((l) => !staticLines.has(l));
  }
  const out: Segment[] = [];
  let cur: { start: number; last: number; text: string } | null = null;
  const flush = () => {
    if (cur) out.push({ start: round3(cur.start), end: round3(cur.last + step), text: cur.text });
    cur = null;
  };
  for (const r of rows) {
    const text = r.lines.join(' ').trim();
    if (!text) { flush(); continue; }
    if (cur && textSimilarity(cur.text, text) >= 0.8) {
      cur.last = r.t;
      if (text.length > cur.text.length) cur.text = text;
      continue;
    }
    flush();
    cur = { start: r.t, last: r.t, text };
  }
  flush();
  return out;
}

/** 关键帧采样间隔（秒）：短视频每秒一帧，长的拉开，最多约 120 帧 */
export function ocrStep(durationSec: number): number {
  if (!(durationSec > 0)) return 2;
  if (durationSec <= 60) return 1;
  if (durationSec <= 180) return 1.5;
  return Math.ceil((durationSec / 120) * 2) / 2;
}

// ── WAV ───────────────────────────────────────────────────

export interface WavHeader {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  dataOffset: number;
  dataLength: number;
}

/** 解析 RIFF/WAVE 头，找 fmt 与 data 块（ffmpeg 会塞 LIST 块，不能假定 44 字节） */
export function parseWavHeader(buf: Buffer, fileSize?: number): WavHeader | null {
  if (buf.length < 12 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') return null;
  let off = 12;
  let fmt: { channels: number; sampleRate: number; bits: number } | null = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    let size = buf.readUInt32LE(off + 4);
    if (id === 'fmt ' && off + 24 <= buf.length) {
      fmt = { channels: buf.readUInt16LE(off + 10), sampleRate: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
    }
    if (id === 'data') {
      if (!fmt) return null;
      const dataOffset = off + 8;
      // 流式写出的 WAV 长度字段可能是 0 / 0xFFFFFFFF：按文件实际大小算
      const avail = (fileSize ?? buf.length) - dataOffset;
      if (size === 0 || size === 0xffffffff || size > avail) size = Math.max(0, avail);
      return { sampleRate: fmt.sampleRate, channels: fmt.channels, bitsPerSample: fmt.bits, dataOffset, dataLength: size };
    }
    off += 8 + size + (size % 2);
  }
  return null;
}

/** 16 位 PCM → 完整 WAV 文件 */
export function wavFromPcm(pcm: Buffer, sampleRate: number, channels = 1): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'ascii');
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8, 'ascii');
  h.write('fmt ', 12, 'ascii');
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36, 'ascii');
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** 一键检测用的测试音（正弦波，单声道 16 位） */
export function toneWav(sec: number, freq = 440, sampleRate = 16000): Buffer {
  const n = Math.max(1, Math.round(sec * sampleRate));
  const pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i += 1) pcm.writeInt16LE(Math.round(Math.sin((2 * Math.PI * freq * i) / sampleRate) * 8000), i * 2);
  return wavFromPcm(pcm, sampleRate);
}

/** 秒 → 该 WAV 里的字节区间（按帧对齐） */
export function pcmRange(h: WavHeader, start: number, end: number): { offset: number; length: number } {
  const bpf = Math.max(1, (h.bitsPerSample / 8) * h.channels);
  const a = Math.max(0, Math.floor(start * h.sampleRate)) * bpf;
  const b = Math.min(h.dataLength, Math.ceil(end * h.sampleRate) * bpf);
  return { offset: h.dataOffset + a, length: Math.max(0, b - a) };
}

// ── 段落工具 ──────────────────────────────────────────────

/** 逐字稿全文：中日韩段落直接接，其余加空格；每段一行 */
export function segmentsText(segs: Segment[]): string {
  return segs.map((s) => s.text.trim()).filter(Boolean).join('\n');
}

/** 前 N 秒说了什么（爆款拆解看钩子用）；没有时间的素材返回第一段 */
export function firstSecondsText(segs: Segment[], sec: number, timed: boolean): string {
  if (!segs.length) return '';
  if (!timed) return segs[0].text;
  return segs.filter((s) => s.start < sec).map((s) => s.text).join(' ').trim();
}
