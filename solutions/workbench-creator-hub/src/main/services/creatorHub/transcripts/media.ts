/**
 * 文案提取 · 本机媒体处理：ffmpeg 子进程（读信息 / 抽字幕轨 / 抽音轨 / 抽关键帧）、SHA-256 指纹、WAV 分段读取。
 *
 * 子进程都可取消（取消 = 立即杀掉），都有超时；输出有上限，不会因为一个怪文件把内存吃光。
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, createReadStream, existsSync, mkdirSync, openSync, readdirSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { FrameEnergy, parseFfmpegInfo, parseWavHeader, pcmRange, wavFromPcm, type MediaInfo, type WavHeader } from './segments';
import { parseSubtitle } from './subtitle';
import type { Segment } from './types';

export class JobCancelled extends Error {
  constructor() {
    super('cancelled');
  }
}

/** 一条提取任务的取消开关：取消时把挂在上面的子进程一起杀掉 */
export class JobSignal {
  cancelled = false;
  private readonly hooks = new Set<() => void>();

  onCancel(fn: () => void): () => void {
    this.hooks.add(fn);
    return () => this.hooks.delete(fn);
  }

  cancel(): void {
    if (this.cancelled) return;
    this.cancelled = true;
    for (const fn of this.hooks) {
      try { fn(); } catch { /* 子进程已经退了 */ }
    }
    this.hooks.clear();
  }

  throwIfCancelled(): void {
    if (this.cancelled) throw new JobCancelled();
  }
}

export interface RunResult {
  code: number | null;
  stdout: Buffer;
  stderr: string;
}

/** 跑一个子进程：收 stdout（上限）与 stderr 开头（上限）；超时 / 取消就杀 */
export function runProcess(bin: string, args: string[], opts: { timeoutMs: number; signal?: JobSignal; stdoutLimit?: number; stderrLimit?: number }): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    if (opts.signal?.cancelled) { reject(new JobCancelled()); return; }
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    const out: Buffer[] = [];
    let outLen = 0;
    let err = '';
    const outCap = opts.stdoutLimit ?? 32 * 1024 * 1024;
    const errCap = opts.stderrLimit ?? 256 * 1024;
    let killedBy: 'timeout' | 'cancel' | null = null;
    const kill = (why: 'timeout' | 'cancel') => {
      killedBy = why;
      try { child.kill('SIGKILL'); } catch { /* 已退出 */ }
    };
    const timer = setTimeout(() => kill('timeout'), opts.timeoutMs);
    const off = opts.signal?.onCancel(() => kill('cancel'));
    child.stdout.on('data', (b: Buffer) => {
      if (outLen >= outCap) return;
      out.push(b);
      outLen += b.length;
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (s: string) => {
      if (err.length < errCap) err += s;
    });
    child.once('error', (e) => {
      clearTimeout(timer);
      off?.();
      reject(e);
    });
    child.once('close', (code) => {
      clearTimeout(timer);
      off?.();
      if (killedBy === 'cancel') { reject(new JobCancelled()); return; }
      if (killedBy === 'timeout') { reject(new Error(`timeout: ${bin.split(/[\\/]/).pop()}`)); return; }
      resolve({ code, stdout: Buffer.concat(out), stderr: err });
    });
  });
}

/** 读媒体信息（`ffmpeg -i`：没有输出文件会以 1 退出，照常解析 stderr） */
export async function probeMedia(ffmpeg: string, file: string, signal?: JobSignal): Promise<MediaInfo> {
  const r = await runProcess(ffmpeg, ['-hide_banner', '-nostdin', '-i', file], { timeoutMs: 60_000, signal });
  return parseFfmpegInfo(r.stderr);
}

/** 抽一条内封文字字幕，转 SRT 再解析 */
export async function extractSubtitleTrack(ffmpeg: string, file: string, streamIndex: number, signal?: JobSignal): Promise<Segment[]> {
  const r = await runProcess(ffmpeg, ['-v', 'error', '-nostdin', '-i', file, '-map', `0:${streamIndex}`, '-f', 'srt', 'pipe:1'], { timeoutMs: 180_000, signal, stdoutLimit: 16 * 1024 * 1024 });
  if (r.code !== 0 && !r.stdout.length) return [];
  return parseSubtitle(r.stdout.toString('utf8'));
}

/** 抽音轨成 16kHz 单声道 16 位 WAV（本机语音转写的输入格式） */
export async function extractAudioWav(ffmpeg: string, file: string, out: string, signal?: JobSignal): Promise<void> {
  const r = await runProcess(ffmpeg, ['-v', 'error', '-nostdin', '-y', '-i', file, '-vn', '-sn', '-dn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 'wav', out], { timeoutMs: 20 * 60_000, signal });
  if (r.code !== 0 || !existsSync(out)) throw new Error(r.stderr.trim().split('\n').slice(-2).join(' ').slice(0, 300) || `ffmpeg exit ${r.code}`);
}

/** 按固定间隔抽关键帧（长边 ≤1280 的 JPG），返回帧文件与对应时间 */
export async function sampleFrames(ffmpeg: string, file: string, dir: string, step: number, maxFrames: number, signal?: JobSignal): Promise<Array<{ path: string; t: number }>> {
  mkdirSync(dir, { recursive: true });
  const fps = (1 / Math.max(0.2, step)).toFixed(4);
  const r = await runProcess(ffmpeg, [
    '-v', 'error', '-nostdin', '-y', '-i', file, '-an', '-sn',
    '-vf', `fps=${fps},scale=w=1280:h=1280:force_original_aspect_ratio=decrease`,
    '-frames:v', String(maxFrames), '-q:v', '3', join(dir, 'f_%04d.jpg'),
  ], { timeoutMs: 20 * 60_000, signal });
  const names = readdirSync(dir).filter((n) => /^f_\d+\.jpg$/.test(n)).sort();
  if (!names.length && r.code !== 0) throw new Error(r.stderr.trim().split('\n').slice(-2).join(' ').slice(0, 300) || `ffmpeg exit ${r.code}`);
  return names.map((n, i) => ({ path: join(dir, n), t: Math.round(i * step * 1000) / 1000 }));
}

/** ffmpeg 版本行（一键检测展示用） */
export async function ffmpegVersion(ffmpeg: string): Promise<string> {
  const r = await runProcess(ffmpeg, ['-hide_banner', '-version'], { timeoutMs: 15_000, stdoutLimit: 64 * 1024 });
  return r.stdout.toString('utf8').split('\n')[0].trim().slice(0, 120);
}

/** 文件 SHA-256（流式；可取消） */
export function sha256File(file: string, signal?: JobSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const s = createReadStream(file, { highWaterMark: 1024 * 1024 });
    const off = signal?.onCancel(() => s.destroy(new JobCancelled()));
    s.on('data', (b) => hash.update(b));
    s.once('error', (e) => { off?.(); reject(e); });
    s.once('end', () => { off?.(); resolve(hash.digest('hex')); });
  });
}

export function readWavHeader(file: string): WavHeader | null {
  const fd = openSync(file, 'r');
  try {
    const buf = Buffer.alloc(64 * 1024);
    const n = readSync(fd, buf, 0, buf.length, 0);
    return parseWavHeader(buf.subarray(0, n), statSync(file).size);
  } finally {
    closeSync(fd);
  }
}

/** 整个 WAV（16 位单声道）每 20ms 的响度，分块读，不整文件进内存 */
export function wavEnergyFrames(file: string, h: WavHeader): number[] {
  const fe = new FrameEnergy(h.sampleRate);
  const fd = openSync(file, 'r');
  try {
    const block = Buffer.alloc(1024 * 1024);
    let pos = h.dataOffset;
    const end = h.dataOffset + h.dataLength;
    while (pos < end) {
      const want = Math.min(block.length, end - pos);
      const n = readSync(fd, block, 0, want - (want % 2), pos);
      if (n <= 0) break;
      fe.push(new Int16Array(block.buffer, block.byteOffset, Math.floor(n / 2)));
      pos += n;
    }
  } finally {
    closeSync(fd);
  }
  return fe.finish();
}

/** 取 [start, end] 秒的那一段，包成完整 WAV */
export function readWavSlice(file: string, h: WavHeader, start: number, end: number): Buffer {
  const { offset, length } = pcmRange(h, start, end);
  const pcm = Buffer.alloc(length);
  const fd = openSync(file, 'r');
  try {
    let got = 0;
    while (got < length) {
      const n = readSync(fd, pcm, got, length - got, offset + got);
      if (n <= 0) break;
      got += n;
    }
    return wavFromPcm(pcm.subarray(0, got), h.sampleRate, h.channels);
  } finally {
    closeSync(fd);
  }
}
