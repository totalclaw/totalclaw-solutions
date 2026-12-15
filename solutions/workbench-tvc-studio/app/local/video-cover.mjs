// 视频封面（首屏图）：按画面内容挑一帧，避开空白、纯色、全黑全白的画面（淡入的第一帧常常是一片白）。
// 素材库自动封面、AI 切片候选帧、默认项目作品缩略图、导出时嵌封面共用。
import {spawn} from 'node:child_process'
import {rm, stat} from 'node:fs/promises'
import {replaceFile} from './atomic-file.mjs'

/**
 * 本机 ffmpeg / ffprobe 根本用不了（不是素材的问题）：找不到文件、没有执行权限、被杀毒软件隔离，
 * 或程序还没开始就被系统加载器掐掉（Windows 缺 DLL：0xC0000135 / 0xC0000139 / 0xC000007B；
 * mac 缺动态库：dyld「Library not loaded」；Linux：error while loading shared libraries）。
 * 这时任何素材都会失败，报「读不出视频信息 / 合成失败，换几张图片」会让用户白白换素材重试。
 */
export const MEDIA_TOOL_BROKEN = '本机的视频处理组件（ffmpeg / ffprobe）找不到或运行不起来，这不是素材的问题，重试也不会好。请重启软件；还不行就重新安装或升级到最新版。'
const SPAWN_BROKEN = new Set(['ENOENT', 'EACCES', 'EPERM', 'UNKNOWN', 'EFTYPE'])
const LOADER_EXIT = new Set([0xC0000135, 0xC0000139, 0xC000007B].flatMap(c => [c, c - 0x100000000]))
export function mediaToolBroken({error, code, stderr} = {}) {
  if (error) return SPAWN_BROKEN.has(error.code)
  if (LOADER_EXIT.has(code)) return true
  return /Library not loaded|dyld\[\d+\]|error while loading shared libraries/.test(String(stderr || '').slice(0, 4000))
}
export const mediaToolError = () => Object.assign(new Error(MEDIA_TOOL_BROKEN), {status: 503, code: 'MEDIA_TOOL_BROKEN'})

/** 跑一个命令，收集 stdout（Buffer）和 stderr 末尾；命令本身跑不起来时抛 mediaToolError */
export function run(cmd, args, {timeout = 60000, signal} = {}) {
  return new Promise((resolve, reject) => {
    let child
    try { child = spawn(cmd, args, {windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']}) } catch (e) { reject(mediaToolBroken({error: e}) ? mediaToolError() : e); return }
    const out = [], err = []
    child.stdout.on('data', c => out.push(c))
    child.stderr.on('data', c => { if (err.length < 64) err.push(c) })
    const timer = setTimeout(() => child.kill('SIGKILL'), timeout)
    const abort = () => child.kill('SIGKILL')
    signal?.addEventListener('abort', abort, {once: true})
    child.on('error', e => { clearTimeout(timer); signal?.removeEventListener('abort', abort); reject(mediaToolBroken({error: e}) ? mediaToolError() : e) })
    child.on('close', code => {
      clearTimeout(timer); signal?.removeEventListener('abort', abort)
      const stderr = Buffer.concat(err).toString('utf8')
      if (code !== 0 && mediaToolBroken({code, stderr})) return reject(mediaToolError())
      resolve({code, stdout: Buffer.concat(out), stderr})
    })
  })
}

/** 去掉四周一色的边（黑边、留白、平台版本的垫边）：从外往里，整行 / 整列亮度标准差 < 4 的都算边；返回内容区 {x0,y0,x1,y1} */
export function contentBox(buf, w, h, flat = 4) {
  const rowStd = (y, x0, x1) => { let s = 0, q = 0; for (let x = x0; x < x1; x++) { const v = buf[y * w + x]; s += v; q += v * v } const n = x1 - x0; return Math.sqrt(Math.max(0, q / n - (s / n) ** 2)) }
  const colStd = (x, y0, y1) => { let s = 0, q = 0; for (let y = y0; y < y1; y++) { const v = buf[y * w + x]; s += v; q += v * v } const n = y1 - y0; return Math.sqrt(Math.max(0, q / n - (s / n) ** 2)) }
  let y0 = 0, y1 = h, x0 = 0, x1 = w
  while (y0 < y1 && rowStd(y0, 0, w) < flat) y0++
  while (y1 > y0 && rowStd(y1 - 1, 0, w) < flat) y1--
  if (y1 - y0 < 3) return {x0, y0, x1: x0, y1: y0}
  while (x0 < x1 && colStd(x0, y0, y1) < flat) x0++
  while (x1 > x0 && colStd(x1 - 1, y0, y1) < flat) x1--
  return {x0, y0, x1, y1}
}

/**
 * 灰度帧的统计（只看去掉一色边之后的内容区）：mean 平均亮度、std 亮度标准差、edge 边缘能量（拉普拉斯标准差）、
 * area 内容区占整帧的比例、score 封面分（0–1）。整帧几乎一个颜色（含很淡的渐变）时内容区为空，各项都是 0
 */
export function frameStats(buf, w, h) {
  const r = v => Math.round(v * 1000) / 1000
  if (!buf || buf.length < w * h || w < 3 || h < 3) return {mean: 0, std: 0, edge: 0, area: 0, score: 0}
  const {x0, y0, x1, y1} = contentBox(buf, w, h)
  const cw = x1 - x0, ch = y1 - y0
  if (cw < 3 || ch < 3) { let sum = 0; for (let i = 0; i < w * h; i++) sum += buf[i]; return {mean: r(sum / (w * h)), std: 0, edge: 0, area: 0, score: 0} }
  let sum = 0, sq = 0
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = buf[y * w + x]; sum += v; sq += v * v }
  const n = cw * ch, mean = sum / n, std = Math.sqrt(Math.max(0, sq / n - mean * mean))
  let ls = 0, lq = 0, m = 0
  for (let y = y0 + 1; y < y1 - 1; y++) for (let x = x0 + 1; x < x1 - 1; x++) {
    const i = y * w + x, l = 4 * buf[i] - buf[i - 1] - buf[i + 1] - buf[i - w] - buf[i + w]
    ls += l; lq += l * l; m++
  }
  const edge = m ? Math.sqrt(Math.max(0, lq / m - (ls / m) ** 2)) : 0
  // 清晰度 0.5 + 对比度 0.3 + 曝光适中 0.2；接近全黑 / 全白 / 纯色的过场帧大幅降分
  const sharp = Math.min(1, edge / 40), contrast = Math.min(1, std / 60), exposure = 1 - Math.min(1, Math.abs(mean - 125) / 125)
  let score = 0.5 * sharp + 0.3 * contrast + 0.2 * exposure
  if (mean < 22 || mean > 238 || std < 6) score *= 0.2
  return {mean: r(mean), std: r(std), edge: r(edge), area: r(n / (w * h)), score: r(score)}
}
/** 封面候选帧打分（0–1），AI 切片沿用 */
export const frameScore = (buf, w, h) => frameStats(buf, w, h).score

/** 空白帧的门槛（看去掉一色边后的内容区）：亮度标准差 < 10（几乎一个颜色）、边缘能量 < 2（没有轮廓）、
 *  平均亮度 < 18（黑场）或 > 240（白场）、内容区不到整帧 5%（只剩一条细线） */
export const BLANK = {std: 10, edge: 2, dark: 18, light: 240, area: 0.05}
export const isBlank = s => s.std < BLANK.std || s.edge < BLANK.edge || s.mean < BLANK.dark || s.mean > BLANK.light || s.area < BLANK.area

/** 候选时间点：前 30% 均匀取 6 个，再加片中 2 个（避开淡入；片头片尾各让一点） */
export function coverTimes(seconds) {
  const D = Number(seconds) || 0
  if (!(D > 0.3)) return [0]
  const lo = Math.min(0.1, D / 4), hi = Math.max(lo, D - 0.1)
  const at = [0.03, 0.08, 0.13, 0.18, 0.24, 0.3, 0.45, 0.6].map(f => Math.round(Math.min(hi, Math.max(lo, D * f)) * 100) / 100)
  return [...new Set(at)]
}

const GRAY = 96
/** 取 t 秒处一帧的 96×96 灰度图并打分；取不到返回 null */
export async function grabStats(ffmpeg, src, t, {signal} = {}) {
  const r = await run(ffmpeg, ['-v', 'error', '-ss', String(t), '-i', src, '-frames:v', '1', '-vf', `scale=${GRAY}:${GRAY},format=gray`, '-f', 'rawvideo', 'pipe:1'], {signal})
  if (r.code !== 0 || r.stdout.length < GRAY * GRAY) return null
  return frameStats(r.stdout, GRAY, GRAY)
}

/** 自动封面：在候选时间点逐帧打分，跳过空白帧；首屏图偏向开头，取第一个分数达到最高分 GOOD 倍的帧。全都空白时取分最高的那帧（blank: true） */
export const GOOD = 0.75
export async function pickCover(ffmpeg, src, seconds, {signal} = {}) {
  const times = coverTimes(seconds), scored = []
  for (let i = 0; i < times.length; i += 4) {
    const part = await Promise.all(times.slice(i, i + 4).map(async t => { const s = await grabStats(ffmpeg, src, t, {signal}); return s && {at: t, ...s, blank: isBlank(s)} }))
    scored.push(...part.filter(Boolean))
  }
  if (!scored.length) return null
  const pool = scored.some(s => !s.blank) ? scored.filter(s => !s.blank) : scored
  const top = Math.max(...pool.map(s => s.score))
  const best = pool.find(s => s.score >= top * GOOD) || pool[0]
  return {...best, candidates: scored}
}

/** 把 t 秒处一帧存成 JPEG（最长边不超过 1280）；先写临时文件，成功才替换 out */
export async function writeFrame(ffmpeg, src, t, out, {signal} = {}) {
  const temp = out + '.part.jpg'
  const r = await run(ffmpeg, ['-v', 'error', '-ss', String(Math.max(0, t)), '-i', src, '-frames:v', '1', '-vf', "scale='if(gte(iw,ih),min(1280,iw),-2)':'if(gte(iw,ih),-2,min(1280,ih))'", '-q:v', '3', '-y', temp], {signal})
  const ok = r.code === 0 && await stat(temp).then(s => s.size > 0, () => false)
  if (!ok) { await rm(temp, {force: true}); return false }
  await replaceFile(temp, out)
  return true
}

/** 上传图片的真实类型（看文件头，不信扩展名）：jpg / png / webp，其它返回 '' */
export function imageType(buf) {
  if (!buf || buf.length < 12) return ''
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  return ''
}

/** 上传的图片重新编码成 JPEG（最长边不超过 1920，透明处垫白），不存原文件 */
export async function encodeImage(ffmpeg, input, out) {
  const temp = out + '.part.jpg'
  const vf = "scale='if(gte(iw,ih),min(1920,iw),-2)':'if(gte(iw,ih),-2,min(1920,ih))',format=rgba,geq=r='r(X,Y)*alpha(X,Y)/255+255-alpha(X,Y)':g='g(X,Y)*alpha(X,Y)/255+255-alpha(X,Y)':b='b(X,Y)*alpha(X,Y)/255+255-alpha(X,Y)':a=255,format=yuvj420p"
  const r = await run(ffmpeg, ['-v', 'error', '-i', input, '-frames:v', '1', '-vf', vf, '-q:v', '3', '-y', temp], {timeout: 60000})
  const ok = r.code === 0 && await stat(temp).then(s => s.size > 0, () => false)
  if (!ok) { await rm(temp, {force: true}); return false }
  await replaceFile(temp, out)
  return true
}

/** 把封面 JPG 作为 attached_pic 嵌进 MP4（不重新编码；只保留主画面 + 声音 + 字幕，旧封面换掉）。成功返回 true，失败原文件不动 */
export async function embedCover(ffmpeg, mp4, jpg, {log} = {}) {
  const temp = mp4 + '.cover.mp4'
  const r = await run(ffmpeg, ['-v', 'error', '-y', '-i', mp4, '-i', jpg, '-map', '0:V:0', '-map', '0:a?', '-map', '1', '-c', 'copy', '-disposition:v:0', 'default', '-disposition:v:1', 'attached_pic', '-movflags', '+faststart', temp], {timeout: 180000})
  if (r.code === 0) { await replaceFile(temp, mp4); return true }
  await rm(temp, {force: true})
  log?.('封面嵌入失败（成片照常导出）', {error: r.stderr.slice(-200)})
  return false
}
