/**
 * 本机 ffmpeg：探测素材、抽帧、压图、按时间线合成 MP4。
 * 每镜先合成一段统一规格的中间文件（画面 + 字幕图 + 原声 + 旁白），再无损拼接并混入配乐。
 * 字幕是界面端用系统字体画好的透明 PNG：各平台 ffmpeg 的字体支持不一样，阿拉伯语连写也画不对，不用 drawtext。
 */
const { spawn } = require('node:child_process');
const { existsSync, mkdirSync, rmSync, writeFileSync, renameSync } = require('node:fs');
const { join, dirname } = require('node:path');

const FPS = 30;
const f3 = (n) => Number(n).toFixed(3);

function run(bin, args, { signal, cwd, capture } = {}) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) { reject(Object.assign(new Error('aborted'), { aborted: true })); return; }
    const p = spawn(bin, args, { cwd, windowsHide: true, stdio: ['ignore', capture ? 'pipe' : 'ignore', 'pipe'] });
    const out = [];
    let err = '';
    if (capture) p.stdout.on('data', (d) => out.push(d));
    p.stderr.on('data', (d) => { err = (err + d).slice(-8000); });
    const stop = () => p.kill('SIGKILL');
    if (signal) signal.addEventListener('abort', stop, { once: true });
    const done = () => signal && signal.removeEventListener('abort', stop);
    p.on('error', (e) => { done(); reject(e); });
    p.on('close', (code) => {
      done();
      if (signal && signal.aborted) reject(Object.assign(new Error('aborted'), { aborted: true }));
      else if (code === 0) resolve({ out: Buffer.concat(out), err });
      else reject(Object.assign(new Error(`ffmpeg exit ${code}`), { stderr: err, out: Buffer.concat(out) }));
    });
  });
}

/** 只用 ffmpeg 也能探测（有的安装包没带 ffprobe） */
async function probe(ffmpeg, file) {
  let text = '';
  try { text = (await run(ffmpeg, ['-hide_banner', '-i', file])).err; } catch (e) { text = String((e && e.stderr) || ''); }
  const d = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(text);
  const v = /Stream #[^\n]*Video:[^\n]*?\b(\d{2,5})x(\d{2,5})\b/.exec(text);
  return { duration: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : 0, width: v ? Number(v[1]) : 0, height: v ? Number(v[2]) : 0, hasVideo: !!v, hasAudio: /Stream #[^\n]*Audio:/.test(text) };
}

/** 发给模型的参考图：长边压到 1536，转 JPEG */
async function toDataUrl(ffmpeg, file) {
  const r = await run(ffmpeg, ['-v', 'error', '-i', file, '-frames:v', '1', '-vf', "scale='if(gte(iw,ih),min(1536,iw),-2)':'if(gte(iw,ih),-2,min(1536,ih))'", '-f', 'image2pipe', '-c:v', 'mjpeg', '-q:v', '3', '-'], { capture: true });
  return `data:image/jpeg;base64,${r.out.toString('base64')}`;
}

async function lastFrame(ffmpeg, file, out, atSeconds) {
  mkdirSync(dirname(out), { recursive: true });
  const at = Math.max(0, atSeconds - 0.12);
  await run(ffmpeg, ['-v', 'error', '-y', '-ss', f3(at), '-i', file, '-frames:v', '1', out]);
  if (!existsSync(out)) await run(ffmpeg, ['-v', 'error', '-y', '-sseof', '-1', '-i', file, '-update', '1', out]);
}

/** 列表里用的小图：镜头一多，直接放原图和视频元素会很卡 */
async function thumb(ffmpeg, file, out, isVideo) {
  try { await run(ffmpeg, ['-v', 'error', '-y', ...(isVideo ? ['-ss', '0.1'] : []), '-i', file, '-frames:v', '1', '-vf', "scale='min(320,iw)':-2", '-q:v', '4', out]); } catch { /* 没有小图就用原文件 */ }
  return existsSync(out);
}

function zoom(motion, n, W, H) {
  const k = `on/${Math.max(1, n - 1)}`;
  const mid = "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'";
  const m = {
    in: `z='1+0.10*${k}':${mid}`,
    out: `z='1.10-0.10*${k}':${mid}`,
    left: `z='1.10':x='(iw-iw/zoom)*(1-${k})':y='ih/2-(ih/zoom/2)'`,
    right: `z='1.10':x='(iw-iw/zoom)*${k}':y='ih/2-(ih/zoom/2)'`,
  }[motion];
  return m ? `zoompan=${m}:d=1:s=${W}x${H}:fps=${FPS}` : `scale=${W}:${H}`;
}

/** 一镜的 ffmpeg 参数（纯函数，单测直接看） */
function segmentArgs(seg, { W, H, fit, quality }, out) {
  const n = Math.max(1, Math.round(seg.dur * FPS));
  const D = f3(n / FPS);
  const img = seg.kind === 'image';
  const k = img && seg.motion !== 'none' ? 2 : 1;
  const [w, h] = [W * k, H * k];
  const args = ['-v', 'error', '-y'];
  if (img) args.push('-loop', '1', '-framerate', String(FPS), '-t', D, '-i', seg.file);
  else args.push(...(seg.trimStart > 0 ? ['-ss', f3(seg.trimStart)] : []), '-i', seg.file);
  let i = 1;
  const g = [];
  const src = img ? '[0:v]setsar=1' : `[0:v]fps=${FPS},setsar=1`;
  if (fit === 'contain') {
    g.push(`${src},split[a][b]`, `[a]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},boxblur=${20 * k}:2[bg]`,
      `[b]scale=${w}:${h}:force_original_aspect_ratio=decrease[fg]`, '[bg][fg]overlay=(W-w)/2:(H-h)/2[v0]');
  } else g.push(`${src},scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}[v0]`);
  g.push(img ? `[v0]${zoom(seg.motion, n, W, H)},setsar=1[v1]` : `[v0]tpad=stop_mode=clone:stop_duration=${D},trim=duration=${D},setpts=PTS-STARTPTS[v1]`);
  let v = 'v1';
  for (const [j, c] of (seg.cues || []).entries()) {
    args.push('-i', c.png);
    // 端点用半开区间，相邻两句不会在同一帧叠在一起
    g.push(`[${i}:v]scale=${W}:${H}[c${j}]`, `[${v}][c${j}]overlay=0:0:enable='gte(t,${f3(c.from)})*lt(t,${f3(c.to)})'[o${j}]`);
    v = `o${j}`; i++;
  }
  const fd = Math.min(0.35, n / FPS / 3);
  const fades = [seg.fadeIn ? `fade=t=in:st=0:d=${f3(fd)}` : '', seg.fadeOut ? `fade=t=out:st=${f3(n / FPS - fd)}:d=${f3(fd)}` : ''].filter(Boolean);
  g.push(`[${v}]${[...fades, 'format=yuv420p'].join(',')}[vout]`);
  args.push('-f', 'lavfi', '-t', D, '-i', 'anullsrc=r=48000:cl=stereo');
  const tracks = [`[${i++}:a]`];
  const shape = (vol) => `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${f3(vol)},apad,atrim=duration=${D}`;
  if (!img && seg.hasAudio && seg.clipVolume > 0) { g.push(`[0:a]${shape(seg.clipVolume)}[ca]`); tracks.push('[ca]'); }
  if (seg.voice) { args.push('-i', seg.voice); g.push(`[${i++}:a]${shape(1)}[va]`); tracks.push('[va]'); }
  // amix 会按路数压低音量，用 volume 补回来；每路都垫满全长，所以压低的比例前后不变
  g.push(`${tracks.join('')}amix=inputs=${tracks.length}:duration=first:dropout_transition=0,volume=${tracks.length}[aout]`);
  args.push('-filter_complex', g.join(';'), '-map', '[vout]', '-map', '[aout]', '-frames:v', String(n), '-t', D,
    '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', quality === 'draft' ? '27' : '19', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', out);
  return args;
}

/**
 * @param {{ffmpeg:string, segments:any[], music?:{file:string,volume:number}|null, W:number, H:number, fit:string, quality:string, tmp:string, out:string, signal?:AbortSignal, onProgress?:(done:number,total:number)=>void}} o
 */
async function render(o) {
  mkdirSync(o.tmp, { recursive: true });
  mkdirSync(dirname(o.out), { recursive: true });
  try {
    const total = o.segments.length + 1;
    for (const [i, seg] of o.segments.entries()) {
      const hasAudio = seg.kind === 'video' ? (await probe(o.ffmpeg, seg.file)).hasAudio : false;
      await run(o.ffmpeg, segmentArgs({ ...seg, hasAudio }, o, join(o.tmp, `s${i}.mkv`)), { signal: o.signal });
      if (o.onProgress) o.onProgress(i + 1, total);
    }
    writeFileSync(join(o.tmp, 'list.txt'), o.segments.map((_, i) => `file 's${i}.mkv'`).join('\n'));
    const T = o.segments.reduce((n, s) => n + Math.max(1, Math.round(s.dur * FPS)) / FPS, 0);
    const part = join(o.tmp, 'out.mp4');
    const args = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'list.txt'];
    if (o.music) {
      const fo = Math.min(2, T / 4);
      args.push('-stream_loop', '-1', '-i', o.music.file, '-filter_complex',
        `[1:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${f3(o.music.volume)},atrim=duration=${f3(T)},afade=t=out:st=${f3(T - fo)}:d=${f3(fo)},apad[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=0,volume=2[a]`,
        '-map', '0:v', '-map', '[a]');
    }
    args.push('-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f3(T), '-movflags', '+faststart', part);
    await run(o.ffmpeg, args, { signal: o.signal, cwd: o.tmp });
    renameSync(part, o.out);
    if (o.onProgress) o.onProgress(total, total);
    return { duration: T };
  } finally {
    rmSync(o.tmp, { recursive: true, force: true });
  }
}

module.exports = { run, probe, toDataUrl, lastFrame, thumb, segmentArgs, render };
