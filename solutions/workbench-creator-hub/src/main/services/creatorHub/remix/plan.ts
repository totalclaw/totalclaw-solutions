/**
 * 视频二创 · 渲染计划：工程 → 一串 ffmpeg 参数（纯函数，单测覆盖；执行在 runner.ts）。
 *
 * 三段：
 *   ① 每个分镜单独规整成同尺寸、同帧率、同音频格式的中间片（画幅重构：模糊沉浸背景 / 裁切 / 留边，景别、运镜、倍速、调色）；
 *   ② 拼接：有转场用 xfade + acrossfade，没有转场直接串联（流复制，快）；
 *   ③ 合成：标题框 / 画布图层（透明 PNG）叠加、烧 ASS 字幕、原声 + 配音 + 配乐混音（配乐侧链闪避、原声在配音时压低）、
 *      响度标准化 -14 LUFS，最后用选中的编码器（GPU 或 libx264）出片。
 *
 * 字幕与字体用相对路径（合成这一步 cwd = 工作目录），绕开 Windows 盘符冒号在滤镜里的转义问题。
 */
import { join } from 'node:path';
import { CANVAS, round3, timeline, type ColorGrade, type Motion, type RemixProject, type Shot, type TimelineEntry } from './model';

export interface ProbeInfo {
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
  hasVideo: boolean;
}

export interface PlanStep {
  kind: 'shot' | 'join' | 'compose';
  index?: number;
  args: string[];
  out: string;
  /** 这一步产出的时长（秒，进度换算用） */
  sec: number;
  /** 跑之前要写的文本文件（串联清单） */
  writes?: Array<{ file: string; content: string }>;
  /** 以工作目录为 cwd 运行（字幕 / 字体用相对路径） */
  cwd?: string;
  /** 这一步用的视频编码器（合成那步可能是 GPU；失败时 runner 换 libx264 重跑） */
  encoder?: string;
}

export interface Overlay {
  file: string;
  /** 显示区间（秒）；to = 0 表示到结尾 */
  from: number;
  to: number;
}

export interface PlanInput {
  project: RemixProject;
  probes: Record<string, ProbeInfo>;
  workDir: string;
  output: string;
  preview: boolean;
  /** 合成那一步的视频编码参数（不含 -c:a） */
  encoder: { name: string; args: string[] };
  /** 已写好的 ASS 文件名（相对 workDir），没有字幕给空 */
  assName: string;
  /** 字体目录（相对 workDir） */
  fontsName: string;
  overlays: Overlay[];
  /** 整条配音轨（已按时间轴排好，绝对路径），没有配音给空 */
  voiceTrack: string;
}

export interface Plan {
  steps: PlanStep[];
  total: number;
  width: number;
  height: number;
}

export const FPS = 30;
const AFMT = 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo';
const COMMON = ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-progress', 'pipe:1', '-nostats'];

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
const f3 = (n: number) => round3(n).toString();

/** 输出尺寸：成片按画幅；试看把长边压到 640 */
export function outputSize(aspect: RemixProject['aspect'], preview: boolean): { w: number; h: number } {
  const c = CANVAS[aspect];
  if (!preview) return { w: c.w, h: c.h };
  const k = 640 / Math.max(c.w, c.h);
  return { w: even(c.w * k), h: even(c.h * k) };
}

/** 倍速的音频：atempo 单级只接受 0.5–2，超出拆成几级相乘 */
export function atempoChain(speed: number): string[] {
  const out: string[] = [];
  let s = speed;
  if (!Number.isFinite(s) || s <= 0 || Math.abs(s - 1) < 0.001) return out;
  while (s > 2) { out.push('atempo=2'); s /= 2; }
  while (s < 0.5) { out.push('atempo=0.5'); s /= 0.5; }
  if (Math.abs(s - 1) > 0.001) out.push(`atempo=${round3(s)}`);
  return out;
}

export function colorFilter(c: ColorGrade): string {
  switch (c) {
    case 'vivid': return 'eq=saturation=1.28:contrast=1.06';
    case 'warm': return 'colorbalance=rs=0.08:gs=0.02:bs=-0.08:rm=0.05:bm=-0.05';
    case 'cool': return 'colorbalance=rs=-0.06:bs=0.08:rm=-0.04:bm=0.06';
    case 'mono': return 'hue=s=0';
    case 'film': return 'curves=preset=vintage,eq=saturation=0.9';
    case 'bright': return 'eq=brightness=0.05:contrast=1.04:saturation=1.08';
    default: return '';
  }
}

/** 运镜（推 / 拉 / 摇）：在已规整到画布尺寸的画面上用 zoompan 逐帧取景 */
export function motionFilter(m: Motion, w: number, h: number, frames: number): string {
  const n = Math.max(1, frames);
  const center = "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'";
  const tail = `d=1:s=${w}x${h}:fps=${FPS}`;
  switch (m) {
    case 'zoomIn': return `zoompan=z='min(1+0.12*on/${n},1.12)':${center}:${tail}`;
    case 'zoomOut': return `zoompan=z='max(1.12-0.12*on/${n},1)':${center}:${tail}`;
    case 'panLeft': return `zoompan=z='1.12':x='(iw-iw/zoom)*(1-on/${n})':y='ih/2-(ih/zoom/2)':${tail}`;
    case 'panRight': return `zoompan=z='1.12':x='(iw-iw/zoom)*on/${n}':y='ih/2-(ih/zoom/2)':${tail}`;
    default: return '';
  }
}

/** 画幅重构：把任意比例的画面规整到 w×h（blur = 高斯模糊沉浸背景；crop = 铺满裁切；fit = 留黑边） */
export function fitGraph(inLabel: string, outLabel: string, s: Pick<Shot, 'fit' | 'zoom' | 'focusX' | 'focusY'>, w: number, h: number): string {
  const fx = round3(s.focusX);
  const fy = round3(s.focusY);
  const zw = even(w * s.zoom);
  const zh = even(h * s.zoom);
  if (s.fit === 'crop') {
    return `[${inLabel}]scale=${zw}:${zh}:force_original_aspect_ratio=increase,crop=${w}:${h}:(iw-${w})*${fx}:(ih-${h})*${fy},setsar=1[${outLabel}]`;
  }
  if (s.fit === 'fit') {
    const zoom = s.zoom > 1.001 ? `,scale=${zw}:${zh},crop=${w}:${h}:(iw-${w})*${fx}:(ih-${h})*${fy}` : '';
    return `[${inLabel}]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=black${zoom},setsar=1[${outLabel}]`;
  }
  const r = Math.max(4, Math.round(Math.min(w, h) / 45));
  return [
    `[${inLabel}]split=2[${outLabel}_b][${outLabel}_f]`,
    `[${outLabel}_b]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},boxblur=luma_radius=${r}:luma_power=2,eq=brightness=-0.06[${outLabel}_bg]`,
    `[${outLabel}_f]scale=${zw}:${zh}:force_original_aspect_ratio=decrease[${outLabel}_fg]`,
    `[${outLabel}_bg][${outLabel}_fg]overlay=(W-w)*${fx}:(H-h)*${fy},setsar=1[${outLabel}]`,
  ].join(';');
}

function quoteConcat(path: string): string {
  return `file '${path.replace(/'/g, "'\\''")}'`;
}

/** 渲染前的素材检查：文件探测不到、入点超过时长、图片当视频用… 返回人能看懂的问题（索引从 0） */
export function checkSources(p: RemixProject, probes: Record<string, ProbeInfo>): Array<{ index: number; problem: 'missing' | 'no_video' | 'in_after_end' }> {
  const out: Array<{ index: number; problem: 'missing' | 'no_video' | 'in_after_end' }> = [];
  p.shots.forEach((s, index) => {
    if (!s.enabled) return;
    for (const f of [s.src, s.visual].filter((x): x is string => !!x)) {
      const pr = probes[f];
      if (!pr) { out.push({ index, problem: 'missing' }); return; }
      if (!pr.hasVideo) { out.push({ index, problem: 'no_video' }); return; }
    }
    const pr = probes[s.src];
    if (s.kind === 'video' && pr && pr.duration > 0 && s.in >= pr.duration - 0.05) out.push({ index, problem: 'in_after_end' });
  });
  return out;
}

/** 把入出点夹进源文件时长（视频）；返回实际取的源时长与成片时长 */
export function effectiveSpan(s: Shot, probe: ProbeInfo | undefined): { inSec: number; srcSec: number; dur: number } {
  let inSec = s.in;
  let out = s.out;
  if (s.kind === 'video' && probe && probe.duration > 0) {
    inSec = Math.min(inSec, Math.max(0, probe.duration - 0.1));
    out = Math.min(out, probe.duration);
    if (out - inSec < 0.1) out = inSec + 0.1;
  }
  const srcSec = Math.max(0.1, out - inSec);
  return { inSec: round3(inSec), srcSec: round3(srcSec), dur: round3(srcSec / (s.kind === 'video' ? s.speed || 1 : 1)) };
}

/** ① 单个分镜 → 中间片 */
export function shotStep(e: TimelineEntry, probes: Record<string, ProbeInfo>, w: number, h: number, workDir: string, preview: boolean): PlanStep {
  const s = e.shot;
  const probe = probes[s.src];
  const span = effectiveSpan(s, probe);
  const dur = e.dur;
  const args: string[] = [...COMMON];
  // 画面输入
  const pictureIsVisual = !!s.visual;
  const picKind = pictureIsVisual ? s.visualKind || 'video' : s.kind;
  const picPath = pictureIsVisual ? (s.visual as string) : s.src;
  if (picKind === 'image') {
    args.push('-loop', '1', '-framerate', String(FPS), '-t', f3(dur + 0.2), '-i', picPath);
  } else if (pictureIsVisual) {
    args.push('-ss', f3(s.visualIn || 0), '-t', f3(dur + 0.2), '-i', picPath);
  } else {
    args.push('-ss', f3(span.inSec), '-t', f3(span.srcSec), '-i', picPath);
  }
  // 声音输入：原片有声音且没静音 → 用原片（B-roll 时另开一路只取声音）；否则静音
  const srcHasAudio = s.kind === 'video' && !!probe?.hasAudio && !s.mute && s.volume > 0;
  let audioIdx = -1;
  if (srcHasAudio) {
    if (pictureIsVisual) {
      args.push('-ss', f3(span.inSec), '-t', f3(span.srcSec), '-i', s.src);
      audioIdx = 1;
    } else {
      audioIdx = 0;
    }
  }
  let silenceIdx = -1;
  if (audioIdx < 0) {
    silenceIdx = 1;
    args.push('-f', 'lavfi', '-t', f3(dur), '-i', 'anullsrc=r=48000:cl=stereo');
  }
  const parts: string[] = [];
  const speedPts = picKind === 'video' && !pictureIsVisual && Math.abs(s.speed - 1) > 0.001 ? `setpts=(PTS-STARTPTS)/${round3(s.speed)}` : 'setpts=PTS-STARTPTS';
  parts.push(`[0:v]${speedPts},tpad=stop_mode=clone:stop_duration=${f3(dur + 0.5)}[p0]`);
  parts.push(fitGraph('p0', 'p1', s, w, h));
  const chain: string[] = [];
  const mo = motionFilter(s.motion, w, h, Math.round(dur * FPS));
  if (mo) chain.push(mo);
  const cf = colorFilter(s.color);
  if (cf) chain.push(cf);
  chain.push(`fps=${FPS}`, 'format=yuv420p');
  parts.push(`[p1]${chain.join(',')}[v]`);
  if (audioIdx >= 0) {
    const a = [`asetpts=PTS-STARTPTS`, ...atempoChain(s.speed), `volume=${round3(s.volume)}`, 'aresample=48000', 'aformat=sample_fmts=fltp:channel_layouts=stereo', `apad=whole_dur=${f3(dur)}`];
    parts.push(`[${audioIdx}:a]${a.join(',')}[a]`);
  } else {
    parts.push(`[${silenceIdx}:a]aformat=sample_fmts=fltp:channel_layouts=stereo[a]`);
  }
  const out = join(workDir, `shot-${String(e.index).padStart(3, '0')}.mkv`);
  args.push(
    '-filter_complex', parts.join(';'), '-map', '[v]', '-map', '[a]', '-t', f3(dur),
    '-c:v', 'libx264', '-preset', preview ? 'ultrafast' : 'veryfast', '-crf', preview ? '28' : '16', '-pix_fmt', 'yuv420p',
    '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', out,
  );
  return { kind: 'shot', index: e.index, args, out, sec: dur, encoder: 'libx264' };
}

/** ② 拼接（有转场 xfade / acrossfade，没有就串联） */
export function joinStep(entries: TimelineEntry[], clips: string[], total: number, workDir: string, preview: boolean): PlanStep | null {
  if (clips.length <= 1) return null;
  const out = join(workDir, 'body.mkv');
  const anyTransition = entries.some((e) => e.xfade > 0);
  if (!anyTransition) {
    const list = join(workDir, 'concat.txt');
    return {
      kind: 'join', sec: total, out,
      writes: [{ file: list, content: `${clips.map(quoteConcat).join('\n')}\n` }],
      args: [...COMMON, '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out],
    };
  }
  const args: string[] = [...COMMON];
  clips.forEach((c) => args.push('-i', c));
  const g: string[] = [];
  clips.forEach((_, i) => {
    g.push(`[${i}:v]settb=AVTB,setpts=PTS-STARTPTS[v${i}]`);
    g.push(`[${i}:a]asetpts=PTS-STARTPTS[a${i}]`);
  });
  let vCur = 'v0';
  let aCur = 'a0';
  let len = entries[0].dur;
  for (let k = 1; k < clips.length; k += 1) {
    const prev = entries[k - 1];
    const vOut = `vj${k}`;
    const aOut = `aj${k}`;
    if (prev.xfade > 0) {
      const offset = round3(len - prev.xfade);
      g.push(`[${vCur}][v${k}]xfade=transition=${prev.shot.transition}:duration=${f3(prev.xfade)}:offset=${f3(offset)}[${vOut}]`);
      g.push(`[${aCur}][a${k}]acrossfade=d=${f3(prev.xfade)}[${aOut}]`);
      len = len + entries[k].dur - prev.xfade;
    } else {
      g.push(`[${vCur}][${aCur}][v${k}][a${k}]concat=n=2:v=1:a=1[${vOut}][${aOut}]`);
      len += entries[k].dur;
    }
    vCur = vOut;
    aCur = aOut;
  }
  args.push(
    '-filter_complex', g.join(';'), '-map', `[${vCur}]`, '-map', `[${aCur}]`,
    '-c:v', 'libx264', '-preset', preview ? 'ultrafast' : 'veryfast', '-crf', preview ? '28' : '16', '-pix_fmt', 'yuv420p',
    '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', out,
  );
  return { kind: 'join', sec: total, out, args };
}

/** 原声在配音时压低的侧链比例：留下 duck 的音量 ≈ 1 / ratio */
export function duckRatio(keep: number): number {
  if (keep <= 0.05) return 20;
  return Math.min(20, Math.max(2, round3(1 / keep)));
}

/** ③ 合成：叠图层 + 烧字幕 + 混音 + 响度标准化 + 出片 */
export function composeStep(input: PlanInput, body: string, total: number, w: number, h: number): PlanStep {
  const p = input.project;
  const args: string[] = [...COMMON, '-i', body];
  let idx = 1;
  const g: string[] = [];
  // 视频：图层 PNG 逐个叠加（试看时先缩到输出尺寸）
  let v = '0:v';
  input.overlays.forEach((o, i) => {
    args.push('-i', o.file);
    const scaled = `ov${i}`;
    g.push(`[${idx}:v]scale=${w}:${h},format=rgba[${scaled}]`);
    const to = o.to > 0 ? o.to : total + 1;
    const enable = o.from > 0 || o.to > 0 ? `:enable='between(t,${f3(o.from)},${f3(to)})'` : '';
    g.push(`[${v}][${scaled}]overlay=0:0:format=auto${enable}[vo${i}]`);
    v = `vo${i}`;
    idx += 1;
  });
  const vChain: string[] = [];
  if (input.assName) vChain.push(`ass=${input.assName}${input.fontsName ? `:fontsdir=${input.fontsName}` : ''}`);
  vChain.push('format=yuv420p');
  g.push(`[${v}]${vChain.join(',')}[vout]`);

  // 音频：每条进 sidechaincompress / amix 的流都统一成 48k 立体声 fltp（两路格式不同 ffmpeg 会协商失败）
  const a = p.audio;
  const orig = `[0:a]volume=${round3(a.originalVolume)},${AFMT}[orig]`;
  g.push(orig);
  let speech = 'orig';
  const hasVoice = !!input.voiceTrack;
  if (hasVoice) {
    args.push('-i', input.voiceTrack);
    const vi = idx;
    idx += 1;
    g.push(`[${vi}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${round3(a.voice.volume)},apad=whole_dur=${f3(total)},${AFMT},asplit=2[voice][vkey]`);
    if (a.voice.duckOriginal < 0.999 && a.originalVolume > 0) {
      g.push(`[orig][vkey]sidechaincompress=threshold=0.02:ratio=${duckRatio(a.voice.duckOriginal)}:attack=15:release=350[origd]`);
    } else {
      g.push('[vkey]anullsink');
      g.push('[orig]anull[origd]');
    }
    g.push(`[origd][voice]amix=inputs=2:duration=first:dropout_transition=0,volume=2,${AFMT}[speech]`);
    speech = 'speech';
  }
  let mixed = speech;
  if (a.bgm.path && a.bgm.volume > 0) {
    args.push('-stream_loop', '-1', '-ss', f3(a.bgm.offset), '-i', a.bgm.path);
    const bi = idx;
    idx += 1;
    const fades: string[] = [];
    if (a.bgm.fadeIn > 0) fades.push(`afade=t=in:st=0:d=${f3(a.bgm.fadeIn)}`);
    if (a.bgm.fadeOut > 0 && total > a.bgm.fadeOut + 1) fades.push(`afade=t=out:st=${f3(total - a.bgm.fadeOut)}:d=${f3(a.bgm.fadeOut)}`);
    g.push(`[${bi}:a]atrim=0:${f3(total)},asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${round3(a.bgm.volume)}${fades.length ? `,${fades.join(',')}` : ''},${AFMT}[bgm]`);
    if (a.bgm.duck) {
      g.push(`[${speech}]asplit=2[sp][skey]`);
      g.push('[bgm][skey]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=500[bgmd]');
      g.push('[sp][bgmd]amix=inputs=2:duration=first:dropout_transition=0,volume=2[mixed]');
    } else {
      g.push(`[${speech}][bgm]amix=inputs=2:duration=first:dropout_transition=0,volume=2[mixed]`);
    }
    mixed = 'mixed';
  }
  const post = a.loudnorm ? 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000' : 'alimiter=limit=0.97,aresample=48000';
  g.push(`[${mixed}]${post}[aout]`);

  args.push(
    '-filter_complex', g.join(';'), '-map', '[vout]', '-map', '[aout]', '-t', f3(total), '-r', String(FPS),
    ...input.encoder.args,
    '-c:a', 'aac', '-b:a', input.preview ? '96k' : '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', input.output,
  );
  return { kind: 'compose', args, out: input.output, sec: total, cwd: input.workDir, encoder: input.encoder.name };
}

export class PlanError extends Error {
  constructor(public code: 'NO_SHOTS' | 'TOO_SHORT', message: string) {
    super(message);
  }
}

export function buildPlan(input: PlanInput): Plan {
  const { entries, total } = timeline(input.project);
  if (!entries.length) throw new PlanError('NO_SHOTS', 'no shots');
  if (total < 0.3) throw new PlanError('TOO_SHORT', 'too short');
  const { w, h } = outputSize(input.project.aspect, input.preview);
  const steps: PlanStep[] = entries.map((e) => shotStep(e, input.probes, w, h, input.workDir, input.preview));
  const join1 = joinStep(entries, steps.map((s) => s.out), total, input.workDir, input.preview);
  if (join1) steps.push(join1);
  const body = join1 ? join1.out : steps[0].out;
  steps.push(composeStep(input, body, total, w, h));
  return { steps, total, width: w, height: h };
}

// ── 配音轨：逐句音频按时间轴排成一整条 ──

/**
 * 句子按开始时间排好、实测时长已知：前一句没念完时后一句顺延（不叠在一起），返回每句实际开始时间。
 * gap = 句间最少留白。
 */
export function layoutVoice(segs: Array<{ start: number; dur: number }>, gap = 0.12): number[] {
  const out: number[] = [];
  let free = 0;
  for (const s of segs) {
    const st = Math.max(s.start, free);
    out.push(round3(st));
    free = st + s.dur + gap;
  }
  return out;
}

/** 配音轨合成参数：每句前面补静音再串起来（逐句 wav，已是 48k 立体声） */
export function voiceTrackArgs(files: string[], starts: number[], durs: number[], out: string): string[] {
  const args: string[] = [...COMMON];
  files.forEach((f) => args.push('-i', f));
  const g: string[] = [];
  const labels: string[] = [];
  let t = 0;
  files.forEach((_, i) => {
    // 句子之间补静音；万一时间重叠（调用方没排过），就接在上一句后面
    const at = Math.max(starts[i], t);
    const gapSec = at - t;
    if (gapSec > 0.001) {
      g.push(`aevalsrc=0|0:s=48000:d=${f3(gapSec)},aformat=sample_fmts=fltp:channel_layouts=stereo[g${i}]`);
      labels.push(`[g${i}]`);
    }
    g.push(`[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:${f3(durs[i])},asetpts=PTS-STARTPTS[s${i}]`);
    labels.push(`[s${i}]`);
    t = at + durs[i];
  });
  g.push(`${labels.join('')}concat=n=${labels.length}:v=0:a=1[out]`);
  args.push('-filter_complex', g.join(';'), '-map', '[out]', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', out);
  return args;
}
