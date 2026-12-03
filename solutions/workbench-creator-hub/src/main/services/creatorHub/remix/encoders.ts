/**
 * 视频二创 · 编码器：GPU 硬件编码自动探测（VideoToolbox / NVENC / QSV / AMF）+ 回退 libx264，
 * 以及 ffmpeg -progress 输出的解析。纯函数（探测的执行在 runner.ts）。
 */

export type EncoderName = 'libx264' | 'h264_videotoolbox' | 'h264_nvenc' | 'h264_qsv' | 'h264_amf';
export const GPU_ENCODERS: readonly EncoderName[] = ['h264_videotoolbox', 'h264_nvenc', 'h264_qsv', 'h264_amf'];

/** `ffmpeg -encoders` 的输出里有哪些我们认的 H.264 编码器 */
export function parseEncoderList(output: string): EncoderName[] {
  const found = new Set<string>();
  for (const line of String(output || '').split(/\r?\n/)) {
    const m = /^\s*V[.A-Z]{5}\s+(\S+)/.exec(line);
    if (m) found.add(m[1]);
  }
  return (['libx264', ...GPU_ENCODERS] as EncoderName[]).filter((e) => found.has(e));
}

/** 这台机器上值得试的 GPU 编码器（按平台过滤：mac 只有 VideoToolbox，Windows / Linux 试 N 卡 / Intel / AMD） */
export function gpuCandidates(listed: EncoderName[], platform: string): EncoderName[] {
  const order: EncoderName[] = platform === 'darwin' ? ['h264_videotoolbox'] : ['h264_nvenc', 'h264_qsv', 'h264_amf'];
  return order.filter((e) => listed.includes(e));
}

/** 试编码用的参数：0.5 秒黑场编到 null，能跑通才算可用（驱动没装 / 没有对应显卡时这里会失败） */
export function testEncodeArgs(enc: EncoderName): string[] {
  return ['-hide_banner', '-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=320x240:r=30:d=0.5', ...encoderArgs(enc, { preview: true, width: 320, height: 240 }), '-f', 'null', '-'];
}

/** 码率按像素量估（GPU 编码器多数用码率控制更稳） */
export function bitrateFor(width: number, height: number, preview: boolean): number {
  const px = width * height;
  const base = px >= 1920 * 1080 * 0.9 ? 10 : px >= 1080 * 1350 ? 8 : 6;
  return preview ? 1.5 : base;
}

export function encoderArgs(enc: EncoderName, o: { preview: boolean; width: number; height: number }): string[] {
  const mbps = bitrateFor(o.width, o.height, o.preview);
  const br = `${mbps}M`;
  const max = `${Math.round(mbps * 1.6)}M`;
  switch (enc) {
    case 'h264_videotoolbox':
      return ['-c:v', 'h264_videotoolbox', '-b:v', br, '-maxrate', max, '-allow_sw', '1', '-pix_fmt', 'yuv420p'];
    case 'h264_nvenc':
      return ['-c:v', 'h264_nvenc', '-rc', 'vbr', '-cq', o.preview ? '30' : '21', '-b:v', br, '-maxrate', max, '-pix_fmt', 'yuv420p'];
    case 'h264_qsv':
      return ['-c:v', 'h264_qsv', '-global_quality', o.preview ? '30' : '22', '-b:v', br, '-maxrate', max, '-pix_fmt', 'nv12'];
    case 'h264_amf':
      return ['-c:v', 'h264_amf', '-quality', o.preview ? 'speed' : 'balanced', '-rc', 'vbr_peak', '-b:v', br, '-maxrate', max, '-pix_fmt', 'yuv420p'];
    default:
      return ['-c:v', 'libx264', '-preset', o.preview ? 'ultrafast' : 'medium', '-crf', o.preview ? '30' : '20', '-pix_fmt', 'yuv420p'];
  }
}

export interface EncoderProbe {
  ffmpeg: string;
  listed: EncoderName[];
  usable: EncoderName[];
  /** 选中：第一个能用的 GPU，否则 libx264 */
  chosen: EncoderName;
  at: number;
  errors: Partial<Record<EncoderName, string>>;
}

export function chooseEncoder(usable: EncoderName[], prefer: 'auto' | EncoderName): EncoderName {
  if (prefer !== 'auto' && (prefer === 'libx264' || usable.includes(prefer))) return prefer;
  return usable.find((e) => e !== 'libx264') || 'libx264';
}

/**
 * ffmpeg `-progress pipe:1` 是 key=value 一行一个、每批以 progress=continue|end 结尾。
 * 喂一行，凑够一批返回这批的「已输出秒数」；out_time_us 与 out_time_ms 实际单位都是微秒。
 */
export function createProgressParser(): (line: string) => { sec: number; end: boolean } | null {
  let cur = NaN;
  return (line: string) => {
    const i = line.indexOf('=');
    if (i < 0) return null;
    const k = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim();
    if (k === 'out_time_us' || k === 'out_time_ms') {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) cur = n / 1e6;
    } else if (k === 'out_time' && !Number.isFinite(cur)) {
      const m = /^(\d+):(\d+):(\d+(?:\.\d+)?)$/.exec(v);
      if (m) cur = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    } else if (k === 'progress') {
      const sec = Number.isFinite(cur) ? cur : 0;
      cur = NaN;
      return { sec, end: v === 'end' };
    }
    return null;
  };
}

/** 多步渲染的总进度：已完成步骤的权重 + 当前步骤的完成比例 */
export function overallProgress(weights: number[], stepIndex: number, stepFraction: number): number {
  const total = weights.reduce((n, w) => n + w, 0) || 1;
  const done = weights.slice(0, stepIndex).reduce((n, w) => n + w, 0);
  const cur = (weights[stepIndex] || 0) * Math.min(1, Math.max(0, stepFraction));
  return Math.min(1, Math.max(0, (done + cur) / total));
}

/** 进度事件节流：同一任务两次推送至少间隔 ms，进度变化不足 1% 不推（结束 / 阶段变化总是推） */
export function createThrottle(ms: number, now: () => number): (progress: number, force?: boolean) => boolean {
  let lastAt = -Infinity;
  let lastP = -1;
  return (progress: number, force = false) => {
    const t = now();
    if (force || (t - lastAt >= ms && Math.abs(progress - lastP) >= 0.01)) {
      lastAt = t;
      lastP = progress;
      return true;
    }
    return false;
  };
}
