/**
 * 视频二创 · 本机 ffmpeg / ffprobe：找二进制、探测素材、跑一步并把 -progress 换成进度、抽帧、静音检测、截音频。
 *
 * 二进制优先用宿主统一解析（打包的静态 ffmpeg 7.x → 系统 PATH / brew，且要求 ≥ 5）；宿主一个都没找到时
 * 退一步认 PATH 上更旧的 ffmpeg（能跑大部分功能，界面提示版本旧、个别转场可能失败）。
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { resolveFfmpegPair } from '../../ffmpegPath';
import { resolveResourcesDir } from '../../localAsr';
import { runProc, type ProcRegistry, type RunResult } from '../../charityContent/media';
import { createProgressParser } from './encoders';
import type { ProbeInfo } from './plan';
import { parseSilence } from './analysis';

export interface Tools {
  ffmpeg: string;
  ffprobe: string;
  /** ffmpeg 主版本（认不出 = 0） */
  major: number;
  /** 宿主没找到合格的，用了 PATH 上的旧版 */
  legacy: boolean;
}

let cached: Tools | null = null;
let cachedAt = 0;

function versionOf(bin: string): number {
  try {
    const out = execFileSync(bin, ['-version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10_000 });
    const m = /version n?(\d+)\./.exec(out);
    return m ? Number(m[1]) : 0;
  } catch {
    return -1;
  }
}

function pathCandidates(tool: 'ffmpeg' | 'ffprobe'): string[] {
  const bin = process.platform === 'win32' ? `${tool}.exe` : tool;
  const dirs = (process.env.PATH || '').split(delimiter).filter(Boolean);
  if (process.platform !== 'win32') dirs.push('/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', join(process.env.HOME || '', '.local/bin'));
  return [...new Set(dirs.map((d) => join(d, bin)))].filter((p) => existsSync(p));
}

/** 找 ffmpeg / ffprobe；找不到返回 null（调用方报「本机缺少 ffmpeg」） */
export function resolveTools(force = false): Tools | null {
  if (cached && !force && Date.now() - cachedAt < 10 * 60_000) return cached;
  let ffmpeg = process.env.TOTALCLAW_FFMPEG && existsSync(process.env.TOTALCLAW_FFMPEG) ? process.env.TOTALCLAW_FFMPEG : '';
  let ffprobe = process.env.TOTALCLAW_FFPROBE && existsSync(process.env.TOTALCLAW_FFPROBE) ? process.env.TOTALCLAW_FFPROBE : '';
  if (!ffmpeg || !ffprobe) {
    try {
      const pair = resolveFfmpegPair(resolveResourcesDir());
      ffmpeg = ffmpeg || pair.ffmpeg || '';
      ffprobe = ffprobe || pair.ffprobe || '';
    } catch { /* 宿主解析失败就走下面的兜底 */ }
  }
  let legacy = false;
  if (!ffmpeg) {
    const hit = pathCandidates('ffmpeg').find((p) => versionOf(p) >= 0);
    if (hit) { ffmpeg = hit; legacy = true; }
  }
  if (!ffprobe) ffprobe = pathCandidates('ffprobe').find((p) => versionOf(p) >= 0) || '';
  if (!ffmpeg || !ffprobe) return null;
  cached = { ffmpeg, ffprobe, major: Math.max(0, versionOf(ffmpeg)), legacy };
  cachedAt = Date.now();
  return cached;
}

/** 素材探测（时长、尺寸、有没有画面 / 声音）；读不了返回 null */
export async function probe(tools: Tools, file: string, registry?: ProcRegistry): Promise<ProbeInfo | null> {
  if (!existsSync(file)) return null;
  const r = await runProc(tools.ffprobe, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,duration', '-of', 'json', file], { timeoutMs: 30_000, registry });
  if (r.code !== 0) return null;
  try {
    const j = JSON.parse(r.stdout);
    const streams: any[] = j.streams || [];
    const v = streams.find((s) => s.codec_type === 'video');
    const dur = Number(j.format?.duration) || Number(v?.duration) || 0;
    return { duration: dur, width: Number(v?.width) || 0, height: Number(v?.height) || 0, hasAudio: streams.some((s) => s.codec_type === 'audio'), hasVideo: !!v };
  } catch {
    return null;
  }
}

/** 跑一步 ffmpeg（参数里已带 -progress pipe:1），把输出秒数回调出去 */
export function runWithProgress(tools: Tools, args: string[], opts: { registry?: ProcRegistry; cwd?: string; timeoutMs?: number; onSec?: (sec: number) => void }): Promise<RunResult> {
  const feed = createProgressParser();
  return runProc(tools.ffmpeg, args, {
    registry: opts.registry,
    cwd: opts.cwd,
    timeoutMs: opts.timeoutMs ?? 3 * 3600_000,
    onStdoutLine: (line) => {
      const r = feed(line);
      if (r) opts.onSec?.(r.sec);
    },
  });
}

/** 一帧截图（JPEG）；失败返回 false */
export async function frameAt(tools: Tools, video: string, sec: number, out: string, width: number, registry?: ProcRegistry): Promise<boolean> {
  const r = await runProc(tools.ffmpeg, ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(Math.max(0, sec)), '-i', video, '-frames:v', '1', '-vf', `scale=${width}:-2`, '-q:v', '4', out], { timeoutMs: 60_000, registry });
  return r.code === 0 && existsSync(out);
}

/** 均匀抽 n 帧（看片写解说 / 看图辅助用），返回帧文件与对应秒数 */
export async function sampleFrames(tools: Tools, video: string, duration: number, n: number, outDir: string, width: number, registry?: ProcRegistry): Promise<Array<{ file: string; sec: number }>> {
  mkdirSync(outDir, { recursive: true });
  const out: Array<{ file: string; sec: number }> = [];
  for (let i = 0; i < n; i += 1) {
    const sec = Math.round(((duration * (i + 0.5)) / n) * 10) / 10;
    const f = join(outDir, `f${String(i).padStart(3, '0')}.jpg`);
    if (await frameAt(tools, video, sec, f, width, registry)) out.push({ file: f, sec });
  }
  return out;
}

/** 静音检测 → 静音区间（经 ametadata 打到 stdout 逐行收，长片也不丢；stderr 只留了尾巴） */
export async function detectSilence(tools: Tools, file: string, registry?: ProcRegistry, noiseDb = -32, minSilence = 0.45): Promise<Array<{ start: number; end: number }>> {
  const lines: string[] = [];
  await runProc(tools.ffmpeg, ['-hide_banner', '-nostdin', '-v', 'error', '-i', file, '-vn', '-af', `silencedetect=noise=${noiseDb}dB:d=${minSilence},ametadata=mode=print:file=-`, '-f', 'null', '-'], {
    timeoutMs: 30 * 60_000, registry, onStdoutLine: (l) => { if (l.includes('silence_')) lines.push(l); },
  });
  return parseSilence(lines.join('\n'));
}

/** 截一段音频成 16k 单声道 WAV（本机语音识别用） */
export async function cutWav(tools: Tools, file: string, start: number, dur: number, out: string, registry?: ProcRegistry): Promise<boolean> {
  const r = await runProc(tools.ffmpeg, ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(start), '-t', String(dur), '-i', file, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', out], { timeoutMs: 120_000, registry });
  return r.code === 0 && existsSync(out);
}

/** 任意音频 → 48k 立体声 WAV（配音逐句统一格式，时长按采样数精确） */
export async function toWav48(tools: Tools, src: string, out: string, tempo = 1, registry?: ProcRegistry): Promise<boolean> {
  const af = Math.abs(tempo - 1) > 0.001 ? ['-af', `atempo=${Math.round(tempo * 1000) / 1000}`] : [];
  const r = await runProc(tools.ffmpeg, ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-i', src, ...af, '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', out], { timeoutMs: 120_000, registry });
  return r.code === 0 && existsSync(out);
}

/** WAV 时长（按文件头的数据块大小算，比 ffprobe 估码率准） */
export function wavDuration(file: string): number {
  try {
    const buf = readFileSync(file);
    if (buf.toString('ascii', 0, 4) !== 'RIFF') return 0;
    let off = 12;
    let byteRate = 0;
    while (off + 8 <= buf.length) {
      const id = buf.toString('ascii', off, off + 4);
      const size = buf.readUInt32LE(off + 4);
      if (id === 'fmt ') byteRate = buf.readUInt32LE(off + 16);
      if (id === 'data') return byteRate ? Math.min(size, buf.length - off - 8) / byteRate : 0;
      off += 8 + size + (size % 2);
    }
    return 0;
  } catch {
    return 0;
  }
}

/** 目录大小（缓存清理前后给人看） */
export function dirSize(dir: string): number {
  let total = 0;
  const walk = (d: string, depth: number) => {
    if (depth > 6) return;
    let names: string[] = [];
    try { names = readdirSync(d); } catch { return; }
    for (const n of names) {
      const p = join(d, n);
      try {
        const st = statSync(p);
        if (st.isDirectory()) walk(p, depth + 1);
        else total += st.size;
      } catch { /* 读不了跳过 */ }
    }
  };
  walk(dir, 0);
  return total;
}
