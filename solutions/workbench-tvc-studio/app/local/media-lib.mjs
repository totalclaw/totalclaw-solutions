// 本机素材库：导入的视频存在工作目录「素材库/<id>/」，用 ffmpeg 做 AI 剪辑前的素材分析（参考剪映：先理解素材再剪）：
//   1. ffprobe 读时长、分辨率、有无声音
//   2. 镜头切换（scene 检测）+ 旁白停顿（silencedetect）→ 句子级片段（public/segments.mjs）
//   3. 每段截一张缩略图
//   4. 每段音频交给 qiye-app 本机语音转写（宿主 localAsr，经主进程转发口 /asr；不可用时跳过）
// 接口都挂在 /api/media/*，鉴权由 server.mjs 统一处理（POST + Origin + X-Local-Session）。
import {mkdir, readFile, readdir, rename, rm, stat, writeFile} from 'node:fs/promises'
import {createReadStream, createWriteStream} from 'node:fs'
import {spawn} from 'node:child_process'
import {createHash, randomBytes} from 'node:crypto'
import {basename, dirname, extname, join} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {Readable} from 'node:stream'
import {splitSegments, parseScenes, parseSilences} from '../public/segments.mjs'
import {beatDurations, beatGrid} from './beats.mjs'
import {cropXExpr, normalizeTrack} from '../public/face-track.mjs'
import {frameScore, pickCover, writeFrame, imageType, encodeImage, embedCover, mediaToolBroken, mediaToolError} from './video-cover.mjs'
import {replaceFile, writeFileAtomic} from './atomic-file.mjs'

const MAX_IMPORT = 4 * 1024 ** 3
const VIDEO_EXT = /\.(mp4|mov|m4v|webm|mkv)$/i
const validId = id => /^[a-z0-9]{16}$/.test(String(id || ''))

function json(res, body, status = 200) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'})
  res.end(JSON.stringify(body))
}
const fail = (message, status = 400) => Object.assign(new Error(message), {status})
async function readJson(req) {
  try { return JSON.parse(await new Response(Readable.toWeb(req)).text() || '{}') } catch { return {} }
}

/** 跑一个命令，收集 stdout（Buffer）和 stderr（文本） */
function exec(cmd, args, {timeout = 600000, signal} = {}) {
  return new Promise((resolve, reject) => {
    let child
    try { child = spawn(cmd, args, {windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']}) } catch (e) { reject(mediaToolBroken({error: e}) ? mediaToolError() : e); return }
    const out = [], err = []
    let errSize = 0
    child.stdout.on('data', c => out.push(c))
    child.stderr.on('data', c => { if (errSize < 8 * 1024 * 1024) { err.push(c); errSize += c.length } })
    const timer = setTimeout(() => child.kill('SIGKILL'), timeout)
    const abort = () => child.kill('SIGKILL')
    signal?.addEventListener('abort', abort, {once: true})
    child.on('error', e => { clearTimeout(timer); signal?.removeEventListener('abort', abort); reject(mediaToolBroken({error: e}) ? mediaToolError() : e) })
    child.on('close', code => {
      clearTimeout(timer); signal?.removeEventListener('abort', abort)
      const stderr = Buffer.concat(err).toString('utf8')
      if (signal?.aborted) return reject(fail('已取消', 499))
      if (code !== 0 && mediaToolBroken({code, stderr})) return reject(mediaToolError())
      resolve({code, stdout: Buffer.concat(out), stderr})
    })
  })
}

// 封面候选帧打分在 video-cover.mjs（素材库自动封面、AI 切片、作品缩略图共用）
export {frameScore} from './video-cover.mjs'

/** 去停顿要保留的时间段：停顿两头各留 pad 秒，太碎的保留段（<0.1 秒）并掉；最多 600 段 */
export function tightenRanges(silences, duration, {pad = 0.15} = {}) {
  const keep = []
  let at = 0
  for (const s of [...silences].sort((a, b) => a.start - b.start)) {
    const a = Math.max(at, s.start + pad), b = Math.min(duration, s.end - pad)
    if (b - a < 0.05) continue
    if (a - at >= 0.1) keep.push({start: at, end: a})
    at = b
  }
  if (duration - at >= 0.05) keep.push({start: at, end: duration})
  if (keep.length > 600) throw fail('停顿太多（超过 600 处），请先把素材剪短再处理。')
  return keep.length ? keep : [{start: 0, end: duration}]
}

// ── 去口癖：宿主语音转写只给文字、没有逐字时间，所以按「微停顿」把语音切成小块，短块单独再转写一次，整块都是口癖才剪 ──
/** 口癖词（整块文字去掉标点空格后，全部由这些词拼成才算口癖）。「对吧」默认不算，可经 words 参数加上 */
export const FILLER_WORDS = ['嗯', '恩', '啊', '呃', '额', '哦', '唔', '嗯嗯', '啊啊', '那个', '那個', '就是', '然后', '然後', '这个', '這個']
export const OPTIONAL_FILLERS = ['对吧']
const FILLER_LATIN = 'u+m+|u+h+|h+m+|m+|a+h+|e+r+m*|o+h+'   // 转写模型有时把「嗯、呃」写成 um / uh / hmm
export const FILLER_SHORT = 0.6     // 短于这个秒数、转写为空的小块也当口癖（气声、含糊的「嗯」）
export const FILLER_MAX_CHUNK = 2   // 长于这个秒数的小块不可能整块都是口癖，不送转写
export const FILLER_ROOM = 0.05     // 剪口癖时离两边的话各留的空隙
const fillerRe = words => new RegExp(`^(?:${[...words].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}|${FILLER_LATIN})+$`, 'i')
const FILLER_RE = fillerRe(FILLER_WORDS)
export const fillerNorm = text => String(text || '').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '')
/** 一小块语音是不是口癖：去掉标点空格后整块都是口癖词；或很短且转写为空 */
export function isFillerText(text, seconds = Infinity, words = FILLER_WORDS) {
  const n = fillerNorm(text)
  if (!n) return seconds < FILLER_SHORT
  return (words === FILLER_WORDS ? FILLER_RE : fillerRe(words)).test(n)
}
/**
 * 16 位单声道 PCM → 语音小块：每 10 毫秒算一次音量（dBFS），低于 noiseDb 且连续 ≥ minGap 秒算微停顿；
 * 短于 minChunk 秒的小块（咂嘴、碰麦）不算语音
 */
export function speechChunks(pcm, {rate = 16000, noiseDb = -35, minGap = 0.1, minChunk = 0.08, frame = 0.01} = {}) {
  const step = Math.max(1, Math.round(rate * frame)), frames = Math.floor(pcm.length / step)
  const loud = new Uint8Array(frames)
  for (let f = 0; f < frames; f++) {
    let sq = 0
    for (let i = f * step, end = i + step; i < end; i++) sq += pcm[i] * pcm[i]
    const rms = Math.sqrt(sq / step) / 32768
    loud[f] = rms > 0 && 20 * Math.log10(rms) >= noiseDb ? 1 : 0
  }
  const runs = []
  for (let f = 0; f < frames;) {
    if (!loud[f]) { f++; continue }
    let g = f
    while (g < frames && loud[g]) g++
    const last = runs.at(-1)
    if (last && (f - last.b) * frame < minGap) last.b = g
    else runs.push({a: f, b: g})
    f = g
  }
  const r3 = x => Math.round(x * 1000) / 1000
  return runs.filter(r => (r.b - r.a) * frame >= minChunk).map(r => ({start: r3(r.a * frame), end: r3(r.b * frame)}))
}
/** 口癖小块 → 要剪的区间：连同两边的微停顿一起剪，离前后的话各留 room 秒；文件开头 / 结尾不留 */
export function fillerCuts(chunks, flags, duration, room = FILLER_ROOM) {
  const cuts = []
  chunks.forEach((c, i) => {
    if (!flags[i]) return
    const a = i > 0 ? Math.min(c.start, chunks[i - 1].end + room) : 0
    const b = i < chunks.length - 1 ? Math.max(c.end, chunks[i + 1].start - room) : duration
    cuts.push({start: Math.max(0, a), end: Math.min(duration, b)})
  })
  return cuts
}
/** 去停顿的保留段 + 口癖剪切区间 → 新的保留段（区间合并不重叠；碎于 0.1 秒的保留段一并剪掉；最多 600 段） */
export function mergeCuts(keep, cuts, duration) {
  const all = []
  let at = 0
  for (const k of [...keep].sort((a, b) => a.start - b.start)) { if (k.start > at) all.push({start: at, end: k.start}); at = Math.max(at, k.end) }
  if (at < duration) all.push({start: at, end: duration})
  for (const c of cuts) if (c.end > c.start) all.push({start: Math.max(0, c.start), end: Math.min(duration, c.end)})
  all.sort((a, b) => a.start - b.start)
  const out = []
  at = 0
  for (const c of all) {
    if (c.start - at >= 0.1) out.push({start: at, end: c.start})
    at = Math.max(at, c.end)
  }
  if (duration - at >= 0.05) out.push({start: at, end: duration})
  if (out.length > 600) throw fail('要剪的地方太多（超过 600 处），请先把素材剪短再处理。')
  return out.length ? out : [{start: 0, end: duration}]
}
/** 16 位单声道 PCM 片段包成 WAV（送宿主转写） */
export function pcmWav(pcm, rate = 16000) {
  const data = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.length * 2), h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34)
  h.write('data', 36); h.writeUInt32LE(data.length, 40)
  return Buffer.concat([h, data])
}
/** 解析 .cube 3D LUT：LUT_3D_SIZE 2–65，数据行数 = N³，每行 3 个数；不合格就拒收 */
export function parseCube(text) {
  if (typeof text !== 'string' || !text.trim()) throw fail('LUT 文件是空的。')
  if (/[\u0000-\u0008\u000e-\u001f]/.test(text)) throw fail('这不是文本格式的 .cube 文件。')
  let size = 0, rows = 0
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = line.match(/^LUT_3D_SIZE\s+(\d+)$/i)
    if (m) { size = Number(m[1]); continue }
    if (/^LUT_1D_SIZE/i.test(line)) throw fail('只支持 3D LUT（LUT_3D_SIZE）。')
    if (/^(TITLE|DOMAIN_MIN|DOMAIN_MAX|LUT_3D_INPUT_RANGE)\b/i.test(line)) continue
    const nums = line.split(/\s+/)
    if (nums.length !== 3 || nums.some(v => !/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(v))) throw fail('LUT 里有无法识别的行：' + line.slice(0, 40))
    rows++
  }
  if (size < 2 || size > 65) throw fail('LUT 缺少 LUT_3D_SIZE，或尺寸不在 2–65 之间。')
  if (rows !== size ** 3) throw fail(`LUT 数据行数不对：应为 ${size ** 3} 行，实际 ${rows} 行。`)
  return {size}
}
/** 给 ffmpeg 滤镜参数用的路径：统一成正斜杠，冒号和引号转义（Windows 盘符 C: 也能用） */
export function filterPath(p) {
  return "'" + String(p).replace(/\\/g, '/').replace(/'/g, "'\\''").replace(/:/g, '\\:') + "'"
}

/** 各平台成片规格（平台版本 / 成片检查共用）。maxSeconds 只用来提醒「超过建议时长」，不硬拦；0 表示不提醒 */
export const PLATFORM_PRESETS = {
  douyin: {name: '抖音', ratio: '9:16', width: 1080, height: 1920, fps: 30, maxSeconds: 900},
  channels: {name: '视频号', ratio: '9:16', width: 1080, height: 1920, fps: 30, maxSeconds: 1800, note: '视频号也支持 16:9 横屏'},
  xiaohongshu: {name: '小红书', ratio: '3:4', width: 1080, height: 1440, fps: 30, maxSeconds: 300},
  bilibili: {name: 'B站', ratio: '16:9', width: 1920, height: 1080, fps: 30, maxSeconds: 0},
  kuaishou: {name: '快手', ratio: '9:16', width: 1080, height: 1920, fps: 30, maxSeconds: 900},
}
const minutes = s => s % 60 ? `${Math.round(s / 6) / 10} 分钟` : `${s / 60} 分钟`
/** 超过平台建议时长的提醒文字；没超就是 '' */
export function platformWarning(preset, seconds) {
  return preset.maxSeconds && seconds > preset.maxSeconds ? `超过${preset.name}建议时长 ${minutes(preset.maxSeconds)}` : ''
}

/** 把一路画面放进 w×h（智能裁剪、平台版本共用）：blur 模糊背景垫底 / pad 黑边 / 其它 = 裁满（focusX 0–1 决定保留哪一侧）。
 *  track（跟随人脸，[{t,x}]，x 是人脸中心占画面宽度的比例）：裁满时裁剪框随时间跟着它走，取代固定的 focusX。
 *  返回 {chain, split}：split 为真时 chain 里有 split / 标签，只能放进 -filter_complex（前面接 [0:v]、后面接输出标签） */
export function fitChain(w, h, mode, focusX = 0.5, track = null) {
  const x = Math.max(0, Math.min(1, Number(focusX ?? 0.5)))
  if (mode === 'blur') return {split: true, chain: `split[a][b];[a]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},boxblur=24:4[bg];[b]scale=${w}:${h}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1`}
  if (mode === 'pad') return {chain: `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2,setsar=1`}
  if (track?.length) return {chain: `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}:'${cropXExpr(track)}':(ih-${h})/2,setsar=1`}
  return {chain: `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}:(iw-${w})*${x}:(ih-${h})/2,setsar=1`}
}

// ── 成片检查：ffmpeg 输出解析（纯函数，单测直接喂 stderr 文本）──
const num = v => v === '-inf' ? -Infinity : v === 'inf' ? Infinity : Number(v)
/** blackdetect → [{start,end,duration}] */
export function parseBlack(log) {
  const out = []
  for (const m of String(log).matchAll(/black_start:\s*([-0-9.e]+)\s+black_end:\s*([-0-9.e]+)(?:\s+black_duration:\s*([-0-9.e]+))?/g)) {
    const start = Math.max(0, Number(m[1])), end = Number(m[2])
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) out.push({start, end, duration: end - start})
  }
  return out
}
/** freezedetect → [{start,end}]；定格到片尾时 ffmpeg 不打印 freeze_end，用 duration 补上 */
export function parseFreeze(log, duration = 0) {
  const out = []
  let start = null
  for (const line of String(log).split(/\r?\n/)) {
    const a = /freeze_start:\s*([-0-9.e]+)/.exec(line)
    if (a) { start = Math.max(0, Number(a[1])); continue }
    const b = /freeze_end:\s*([-0-9.e]+)/.exec(line)
    if (b && start != null) { out.push({start, end: Number(b[1])}); start = null }
  }
  if (start != null && duration > start) out.push({start, end: duration})
  return out
}
/** silencedetect → [{start,end}]；静音到片尾没打印 silence_end 时用 duration 补上 */
export function parseSilenceSpans(log, duration = 0) {
  const out = parseSilences(log)
  const lastStart = [...String(log).matchAll(/silence_start:\s*(-?[0-9.e]+)/g)].pop()
  const ends = [...String(log).matchAll(/silence_end:/g)].length
  if (lastStart && ends < [...String(log).matchAll(/silence_start:/g)].length && duration > Number(lastStart[1])) out.push({start: Math.max(0, Number(lastStart[1])), end: duration})
  return out
}
/** ebur128 汇总 → {integrated, truePeak, lra}（LUFS / dBTP / LU）；静音时 truePeak 为 -Infinity；没有汇总返回 null */
export function parseLoudness(log) {
  const text = String(log), at = text.lastIndexOf('Summary:')
  if (at < 0) return null
  const tail = text.slice(at)
  const i = /\bI:\s*(-?[0-9.]+|-inf)\s*LUFS/.exec(tail), p = /\bPeak:\s*(-?[0-9.]+|-?inf)\s*dB/.exec(tail), r = /\bLRA:\s*(-?[0-9.]+)\s*LU\b/.exec(tail)
  if (!i) return null
  return {integrated: num(i[1]), truePeak: p ? num(p[1]) : null, lra: r ? Number(r[1]) : null}
}
const sec = v => (Math.round(v * 10) / 10).toFixed(1)
const near = (a, b) => Math.abs(a - b) / b < 0.02
/** 成片检查的结论：info 只看信息、warn 建议处理、error 发布前应处理。preset 可选（选了平台才查比例 / 分辨率 / 时长） */
export function reviewFindings(info, {black = [], freeze = [], silences = [], loudness = null} = {}, preset = null) {
  const f = [], D = Number(info.seconds) || 0
  // 黑场：开头 ≥0.3 秒算「开头黑屏」，其它 ≥0.5 秒才算；贴着片尾的算结尾黑场（常见的淡出，只提示）
  for (const b of black) {
    if (b.start <= 0.05 && b.duration >= 0.3) f.push({level: 'warn', kind: 'black-start', label: '开头黑屏', start: b.start, end: b.end, detail: `开头 ${sec(b.duration)} 秒是黑屏，平台首帧 / 封面可能是黑的，观众容易直接划走。`})
    else if (b.duration >= 0.5 && D && b.end >= D - 0.1) f.push({level: 'info', kind: 'black-end', label: '结尾黑场', start: b.start, end: b.end, detail: `结尾 ${sec(b.duration)} 秒黑场，如果是有意的淡出可以忽略。`})
    else if (b.duration >= 0.5) f.push({level: 'warn', kind: 'black', label: '黑场', start: b.start, end: b.end, detail: `中间有 ${sec(b.duration)} 秒黑屏，检查是不是漏了素材或转场没接好。`})
  }
  for (const z of freeze) {
    const d = z.end - z.start
    f.push({level: 'warn', kind: 'freeze', label: '画面定格', start: z.start, end: z.end, detail: d >= D - 0.2 && D ? '整条视频画面都没有变化，如果是静态图配音可以忽略。' : `画面 ${sec(d)} 秒没有变化，如果不是有意的静帧，检查是不是素材卡住了。`})
  }
  if (!info.hasAudio) f.push({level: 'info', kind: 'no-audio', label: '没有声音轨', detail: '这条视频没有声音，发布到平台会是无声的。'})
  else {
    const quiet = silences.reduce((a, s) => a + s.end - s.start, 0)
    if (D && quiet >= D * 0.95) f.push({level: 'warn', kind: 'all-silent', label: '整条几乎没有声音', start: 0, end: D, detail: '声音轨是空的或音量极小，检查是不是漏了配音 / 配乐。'})
    else {
      for (const s of silences) {
        const d = s.end - s.start
        if (s.start <= 0.05 && d >= 1) f.push({level: 'warn', kind: 'silence-start', label: '开头静音', start: s.start, end: s.end, detail: `开头 ${sec(d)} 秒没有声音，短视频前一两秒最要紧，建议剪掉或垫上声音。`})
        else if (d >= 2) f.push({level: 'warn', kind: 'silence', label: '长静音', start: s.start, end: s.end, detail: `有 ${sec(d)} 秒没有声音，检查是不是漏了配音或配乐。`})
      }
      const I = loudness?.integrated, TP = loudness?.truePeak
      const expect = '抖音、视频号、B站等平台一般按 −14 LUFS 左右播放，太小听不清，太大会被平台压低。'
      if (Number.isFinite(I) && I < -18) f.push({level: 'warn', kind: 'loud-low', label: '响度偏低', detail: `整体响度 ${I.toFixed(1)} LUFS，偏小。${expect}`})
      if (Number.isFinite(I) && I > -10) f.push({level: 'warn', kind: 'loud-high', label: '响度偏高', detail: `整体响度 ${I.toFixed(1)} LUFS，偏大。${expect}`})
      if (Number.isFinite(TP) && TP > -1) f.push({level: 'error', kind: 'peak', label: '峰值过高', detail: `真峰值 ${TP.toFixed(1)} dBTP，超过 −1 dBTP，平台转码后容易爆音、破音。`})
    }
  }
  const w = Number(info.width) || 0, h = Number(info.height) || 0
  if (w && h && Math.min(w, h) < 720) f.push({level: 'warn', kind: 'low-res', label: '分辨率偏低', detail: `画面只有 ${w}×${h}，低于 720p，在手机上会发糊。`})
  if (preset && w && h) {
    const [rw, rh] = preset.ratio.split(':').map(Number)
    if (!near(w / h, rw / rh)) f.push({level: 'warn', kind: 'ratio', label: '画面比例不符', detail: `${preset.name}要 ${preset.ratio}（${preset.width}×${preset.height}），这条是 ${w}×${h}，发布后会被裁切或加黑边。可以用「平台版本」转一版。${preset.note ? preset.note + '。' : ''}`})
    else if (Math.min(w, h) >= 720 && Math.min(w, h) < Math.min(preset.width, preset.height)) f.push({level: 'info', kind: 'resolution', label: '分辨率低于推荐', detail: `${preset.name}推荐 ${preset.width}×${preset.height}，这条是 ${w}×${h}。`})
    const warn = platformWarning(preset, D)
    if (warn) f.push({level: 'warn', kind: 'duration', label: '时长超过建议', detail: warn + '，平台可能限流或不让发。'})
  }
  const order = {error: 0, warn: 1, info: 2}
  return f.sort((a, b) => order[a.level] - order[b.level] || (a.start ?? 1e9) - (b.start ?? 1e9))
}

/**
 * @param {{root:string, ffmpeg?:string, ffprobe?:string, asr?:(wav:Buffer)=>Promise<{ok:boolean,text?:string,unavailable?:boolean,error?:string}>, log?:Function}} o
 */
export function mediaLibrary(o) {
  const ffmpeg = o.ffmpeg || process.env.FRAME_FFMPEG || 'ffmpeg'
  const ffprobe = o.ffprobe || process.env.FRAME_FFPROBE || (o.ffmpeg || process.env.FRAME_FFMPEG ? join(dirname(o.ffmpeg || process.env.FRAME_FFMPEG), basename(o.ffmpeg || process.env.FRAME_FFMPEG).replace(/ffmpeg/i, 'ffprobe')) : 'ffprobe')
  const root = o.root
  const jobs = new Map()         // id → AbortController（分析中 / 加工中）
  const log = (m, e) => o.log?.(m, e)
  const dir = id => join(root, id)
  const metaFile = id => join(dir(id), 'meta.json')

  async function load(id) {
    if (!validId(id)) throw fail('素材编号无效。')
    let item
    try { item = JSON.parse(await readFile(metaFile(id), 'utf8')) } catch { throw fail('素材不存在或已删除。', 404) }
    const c = await readCover(id)
    return c ? Object.assign(item, {coverAt: c.at, coverSource: c.source, coverV: c.v}) : item
  }
  // 封面信息单独存在 cover.json（分析、加工任务会拿着旧的 item 反复保存，不能让它们把封面改回去）
  async function save(item) {
    const {coverAt, coverSource, coverV, ...rest} = item
    await writeFileAtomic(metaFile(item.id), JSON.stringify(rest))
  }
  const sourceOf = item => join(dir(item.id), 'source' + item.ext)
  // ffmpeg / ffprobe 真能跑起来才算有（以前只看配没配路径，找不到文件也报 true）；能用就记住，不能用 30 秒后再试
  let toolsCheck = null
  function toolsReady() {
    if (toolsCheck && (toolsCheck.ok || Date.now() - toolsCheck.at < 30000)) return toolsCheck.ok
    return Promise.all([ffmpeg, ffprobe].map(c => exec(c, ['-version'], {timeout: 15000}).then(r => r.code === 0, () => false)))
      .then(r => (toolsCheck = {ok: r.every(Boolean), at: Date.now()}).ok)
  }

  // ── 封面（首屏图）：素材目录里的 cover.jpg + cover.json {at, source:'auto'|'frame'|'upload', v}。
  //    auto 按内容挑帧（video-cover.mjs，避开淡入白场 / 黑场 / 纯色）；frame 用户指定的时间点；upload 用户上传的图片（重新编码成 JPEG）
  const coverFile = id => join(dir(id), 'cover.jpg')
  const coverJson = id => join(dir(id), 'cover.json')
  async function readCover(id) {
    try { const c = JSON.parse(await readFile(coverJson(id), 'utf8')); return c && c.v ? c : null } catch { return null }
  }
  async function writeCover(id, c) {
    await writeFileAtomic(coverJson(id), JSON.stringify(c))
    return c
  }
  // 同一素材的封面操作排队（后台自动封面不会盖掉用户刚选的）
  const coverLocks = new Map()
  function coverLock(id, fn) {
    const next = (coverLocks.get(id) || Promise.resolve()).then(fn)
    const tail = next.catch(() => {})
    coverLocks.set(id, tail)
    void tail.then(() => { if (coverLocks.get(id) === tail) coverLocks.delete(id) })
    return next
  }
  const coverFailed = new Set()   // 本次运行里自动封面失败过的素材，不反复重试
  const coverReady = it => !it.job || it.job.state === 'done'
  /** 自动封面：已有封面（任何来源）就不重算；force 时重算并改回 auto */
  function autoCover(item, {force = false} = {}) {
    return coverLock(item.id, async () => {
      const cur = await readCover(item.id)
      if (cur && !force) { try { await stat(coverFile(item.id)); return cur } catch { /* 图片丢了，重算 */ } }
      if (!ffmpeg) throw fail('本机没有可用的 ffmpeg。', 501)
      const src = sourceOf(item)
      const pick = await pickCover(ffmpeg, src, item.seconds)
      if (!pick || !await writeFrame(ffmpeg, src, pick.at, coverFile(item.id))) { coverFailed.add(item.id); throw fail('取不到画面，这个视频可能已损坏。', 502) }
      coverFailed.delete(item.id)
      return writeCover(item.id, {at: pick.at, source: 'auto', v: Date.now(), score: pick.score, ...(pick.blank ? {blank: true} : {})})
    })
  }
  // 后台补封面：列表里没有封面的素材逐个排队算（不阻塞列表）
  let coverTail = Promise.resolve()
  const coverQueued = new Set()
  function queueCover(item) {
    if (!ffmpeg || coverQueued.has(item.id) || coverFailed.has(item.id) || !coverReady(item)) return
    coverQueued.add(item.id)
    coverTail = coverTail.then(async () => {
      try { await autoCover(await load(item.id)) } catch (e) { coverFailed.add(item.id); if (e.status !== 404) log('自动封面失败', e) } finally { coverQueued.delete(item.id) }
    })
  }
  /** 用户换封面：frame 取 at 秒处一帧；upload 上传的图片；reset 改回自动 */
  async function coverFrame(item, at) {
    if (!coverReady(item)) throw fail('这个素材还没处理完。')
    const t = Number(at)
    if (!Number.isFinite(t) || t < 0) throw fail('时间点无效。')
    const when = Math.round(Math.min(Math.max(0, (item.seconds || 0) - 0.05), t) * 100) / 100
    return coverLock(item.id, async () => {
      if (!await writeFrame(ffmpeg, sourceOf(item), when, coverFile(item.id))) throw fail('取不到这一帧，换个时间点再试。', 502)
      return writeCover(item.id, {at: when, source: 'frame', v: Date.now()})
    })
  }
  const MAX_COVER = 10 * 1024 ** 2
  async function coverUpload(req, url) {
    const item = await load(url.searchParams.get('id'))
    if (!coverReady(item)) throw fail('这个素材还没处理完。')
    if (Number(req.headers['content-length']) > MAX_COVER) throw fail('封面图片不能超过 10 MB。', 413)
    const chunks = []
    let size = 0
    for await (const c of req) { size += c.length; if (size > MAX_COVER) throw fail('封面图片不能超过 10 MB。', 413); chunks.push(c) }
    const buf = Buffer.concat(chunks), kind = imageType(buf)
    if (!kind) throw fail('只支持 JPG、PNG、WebP 图片。', 415)
    return coverLock(item.id, async () => {
      const raw = join(dir(item.id), 'cover-upload.' + randomBytes(4).toString('hex') + '.' + kind)
      try {
        await writeFile(raw, buf)
        if (!await encodeImage(ffmpeg, raw, coverFile(item.id))) throw fail('这张图片读不出来，请换一张。')
      } finally { await rm(raw, {force: true}) }
      return writeCover(item.id, {at: null, source: 'upload', v: Date.now()})
    })
  }
  /** 导出时要嵌进成片的封面：只有用户自己选的（frame / upload）才嵌；ids 按顺序取第一个有的 */
  async function userCover(ids) {
    for (const id of (Array.isArray(ids) ? ids : [ids]).slice(0, 60)) {
      if (!validId(id)) continue
      const c = await readCover(id)
      if (c && c.source !== 'auto') { try { await stat(coverFile(id)); return {id, file: coverFile(id), ...c} } catch { /* 图片丢了 */ } }
    }
    return null
  }
  /** 给已导出的 MP4 嵌封面（另存一张同名 JPG）；素材都没有自选封面时不动 */
  async function embedUserCover(file, ids) {
    const c = await userCover(ids)
    if (!c || !ffmpeg || !/\.mp4$/i.test(file)) return {embedded: false}
    await writeFile(file.replace(/\.mp4$/i, '.jpg'), await readFile(c.file))
    return {embedded: await embedCover(ffmpeg, file, c.file, {log}), from: c.id}
  }

  async function probe(file) {
    const r = await exec(ffprobe, ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], {timeout: 60000})
    if (r.code !== 0) throw fail('读不出这个视频的信息，请确认文件能正常播放。')
    const info = JSON.parse(r.stdout.toString('utf8') || '{}')
    const video = (info.streams || []).find(s => s.codec_type === 'video')
    if (!video) throw fail('文件里没有视频画面。')
    const rotate = Math.abs(Number(video.tags?.rotate || video.side_data_list?.find(d => d.rotation != null)?.rotation || 0)) % 180 === 90
    return {
      seconds: Math.round(Number(info.format?.duration || video.duration || 0) * 100) / 100,
      width: rotate ? video.height : video.width,
      height: rotate ? video.width : video.height,
      hasAudio: (info.streams || []).some(s => s.codec_type === 'audio'),
    }
  }

  /** 素材导入：请求体就是文件本身 */
  async function importFile(req, res, url) {
    const name = String(url.searchParams.get('name') || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 120) || '素材.mp4'
    if (!VIDEO_EXT.test(name)) throw fail('只支持 MP4、MOV、M4V、WebM、MKV 视频。')
    if (Number(req.headers['content-length']) > MAX_IMPORT) throw fail('单个素材不能超过 4 GB。', 413)
    const id = randomBytes(8).toString('hex')
    const ext = extname(name).toLowerCase()
    await mkdir(dir(id), {recursive: true})
    const target = join(dir(id), 'source' + ext), temp = target + '.part'
    let size = 0
    try {
      await pipeline(req, async function* (src) { for await (const c of src) { size += c.length; if (size > MAX_IMPORT) throw fail('单个素材不能超过 4 GB。', 413); yield c } }, createWriteStream(temp))
      await replaceFile(temp, target)
      const info = await probe(target)
      const item = {id, name, ext, size, ...info, addedAt: Date.now(), analysis: {state: 'idle'}}
      await save(item)
      queueCover(item)
      json(res, {item})
    } catch (e) {
      await rm(dir(id), {recursive: true, force: true})
      throw e
    }
  }

  async function list() {
    let names = []
    try { names = await readdir(root) } catch { return [] }
    const items = []
    for (const n of names) if (validId(n)) { try { items.push(await load(n)) } catch { /* 半截导入 */ } }
    for (const it of items) if (!it.coverV) queueCover(it)   // 还没有封面的（旧素材、刚做完的）后台补
    return items.sort((a, b) => b.addedAt - a.addedAt)
  }

  async function thumbs(item) {
    const out = []
    for (const s of item.analysis?.segments || []) {
      try { out.push('data:image/jpeg;base64,' + (await readFile(join(dir(item.id), 'thumbs', s.n + '.jpg'))).toString('base64')) } catch { out.push('') }
    }
    return out
  }

  async function analyze(item, {transcribe = true} = {}) {
    if (jobs.has(item.id)) return
    const ctrl = new AbortController()
    jobs.set(item.id, ctrl)
    const signal = ctrl.signal
    const src = sourceOf(item)
    const step = async (name, progress, extra = {}) => { item.analysis = {...item.analysis, state: 'running', step: name, progress, ...extra}; await save(item) }
    try {
      await step('镜头与停顿检测', 0.05, {error: ''})
      const [sc, si] = await Promise.all([
        exec(ffmpeg, ['-hide_banner', '-nostats', '-i', src, '-an', '-vf', "scale=160:-2,select='gt(scene,0.12)',showinfo", '-f', 'null', '-'], {signal}),
        item.hasAudio ? exec(ffmpeg, ['-hide_banner', '-nostats', '-i', src, '-vn', '-af', 'silencedetect=noise=-35dB:d=0.35', '-f', 'null', '-'], {signal}) : Promise.resolve({stderr: ''}),
      ])
      if (sc.code !== 0) throw fail('ffmpeg 没能读完这个视频。')
      const scenes = parseScenes(sc.stderr), silences = parseSilences(si.stderr)
      const segments = splitSegments({duration: item.seconds, scenes, silences}).map((s, i) => ({n: i + 1, ...s, text: ''}))
      await step('截取缩略图', 0.2, {scenes: scenes.length, segments})
      await mkdir(join(dir(item.id), 'thumbs'), {recursive: true})
      for (let i = 0; i < segments.length; i += 4) {
        await Promise.all(segments.slice(i, i + 4).map(s => exec(ffmpeg, ['-v', 'error', '-ss', String(Math.min(s.start + 0.6, (s.start + s.end) / 2)), '-i', src, '-frames:v', '1', '-vf', 'scale=-2:120', '-q:v', '5', '-y', join(dir(item.id), 'thumbs', s.n + '.jpg')], {signal, timeout: 60000})))
        await step('截取缩略图', 0.2 + 0.2 * Math.min(1, (i + 4) / segments.length))
      }
      let asr = item.hasAudio ? 'pending' : 'none'
      if (transcribe && item.hasAudio && o.asr) {
        let ok = 0
        for (const s of segments) {
          await step(`语音转写 ${s.n} / ${segments.length}`, 0.4 + 0.58 * (s.n - 1) / segments.length, {asr: 'running'})
          const wav = await exec(ffmpeg, ['-v', 'error', '-ss', String(s.start), '-t', String(s.end - s.start), '-i', src, '-vn', '-ac', '1', '-ar', '16000', '-f', 'wav', '-'], {signal, timeout: 60000})
          if (wav.code !== 0 || wav.stdout.length < 2000) continue
          let r
          try { r = await o.asr(wav.stdout, signal) } catch (e) { if (signal.aborted) throw e; r = {ok: false, error: e.message} }
          if (r?.unavailable) { asr = 'unavailable'; break }
          if (r?.ok && r.text) { s.text = String(r.text).trim(); ok++ }
        }
        if (asr !== 'unavailable') asr = ok ? 'ok' : 'empty'
      } else if (item.hasAudio) asr = o.asr ? 'skipped' : 'unavailable'
      item.analysis = {state: 'done', step: '', progress: 1, scenes: scenes.length, segments, asr, at: Date.now()}
      await save(item)
    } catch (e) {
      item.analysis = {...item.analysis, state: signal.aborted ? 'idle' : 'failed', error: signal.aborted ? '' : (e.status ? e.message : '素材分析失败：' + String(e.message || e).slice(0, 200))}
      await save(item).catch(() => {})
      o.log?.('素材分析失败', e)
    } finally {
      jobs.delete(item.id)
    }
  }

  // ── 导出与加工（原生 ffmpeg）──
  let encoder = null
  /** 选一个这台机器的 ffmpeg 支持的 H.264 编码器（随应用分发的 ffmpeg 可能没有 libx264） */
  async function videoEncoder() {
    if (encoder) return encoder
    const r = await exec(ffmpeg, ['-hide_banner', '-encoders'], {timeout: 20000}).catch(() => ({stdout: Buffer.alloc(0)}))
    const list = r.stdout.toString('utf8')
    encoder = /\blibx264\b/.test(list) ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20']
      : /\bh264_videotoolbox\b/.test(list) ? ['-c:v', 'h264_videotoolbox', '-b:v', '8M']
        : /\blibopenh264\b/.test(list) ? ['-c:v', 'libopenh264', '-b:v', '8M'] : ['-c:v', 'mpeg4', '-q:v', '3']
    return encoder
  }
  const outArgs = async (hasAudio) => [...await videoEncoder(), '-pix_fmt', 'yuv420p', ...(hasAudio ? ['-c:a', 'aac', '-b:a', '160k'] : ['-an']), '-movflags', '+faststart']
  const safe = (v, fallback) => String(v || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim().slice(0, 80) || fallback

  /** 封面候选：在这一条里均匀取 6 帧（避开头尾），逐帧打分；另拼一张 3×2 拼图（从左到右、从上到下 1–6）给 AI 按内容挑 */
  async function coverCandidates(body) {
    if (!ffmpeg) throw fail('本机没有可用的 ffmpeg。', 501)
    const item = await load(body.id)
    const start = Math.max(0, Number(body.start) || 0), end = Math.min(item.seconds, start + (Number(body.seconds) || item.seconds))
    if (!(end - start > 0.3)) throw fail('时长无效。')
    const n = 6, pad = Math.min(0.4, (end - start) / 10)
    const times = Array.from({length: n}, (_, i) => Math.round((start + pad + (end - start - 2 * pad) * (i + 0.5) / n) * 100) / 100)
    const tmp = join(dir(item.id), 'covers-' + randomBytes(4).toString('hex'))
    await mkdir(tmp, {recursive: true})
    try {
      const src = sourceOf(item)
      const frames = await Promise.all(times.map(async (t, i) => {
        const jpg = join(tmp, `c${i + 1}.jpg`)
        const a = await exec(ffmpeg, ['-v', 'error', '-ss', String(t), '-i', src, '-frames:v', '1', '-vf', 'scale=-2:360', '-q:v', '4', '-y', jpg], {timeout: 60000})
        if (a.code !== 0) return null
        const g = await exec(ffmpeg, ['-v', 'error', '-ss', String(t), '-i', src, '-frames:v', '1', '-vf', 'scale=96:96,format=gray', '-f', 'rawvideo', 'pipe:1'], {timeout: 60000})
        return {t, img: 'data:image/jpeg;base64,' + (await readFile(jpg)).toString('base64'), score: g.code === 0 ? frameScore(g.stdout, 96, 96) : 0}
      }))
      const candidates = frames.filter(Boolean)
      if (!candidates.length) throw fail('取不到画面，这段视频可能已损坏。', 502)
      const best = candidates.reduce((b, c, i) => c.score > candidates[b].score ? i : b, 0)
      let sheet = ''
      if (candidates.length === n) {
        const out = join(tmp, 'sheet.jpg')
        const r = await exec(ffmpeg, ['-v', 'error', '-i', join(tmp, 'c%d.jpg'), '-vf', 'scale=-2:240,tile=3x2:padding=6:color=black', '-frames:v', '1', '-q:v', '5', '-y', out], {timeout: 60000})
        if (r.code === 0) sheet = 'data:image/jpeg;base64,' + (await readFile(out)).toString('base64')
      }
      return {candidates, best, sheet}
    } finally { await rm(tmp, {recursive: true, force: true}) }
  }

  /** AI 切片导出：把素材里的若干段各存成一个 MP4，放进「分剪导出/<folder>/」 */
  async function exportClips(body, url) {
    if (!o.exportRoot) throw fail('当前环境不能导出。', 501)
    // 带了项目就导出到项目文件夹（server.mjs 的 cutBase），否则工作目录「分剪导出」
    const root = (url && o.exportRootFor ? await o.exportRootFor(url) : '') || o.exportRoot
    const item = await load(body.id)
    const clips = (Array.isArray(body.clips) ? body.clips : []).slice(0, 60)
    if (!clips.length) throw fail('请至少选一条切片。')
    const folder = safe(body.folder, '切片')
    const target = join(root, folder)
    await mkdir(target, {recursive: true})
    const done = [], failed = []
    for (const [i, c] of clips.entries()) {
      const start = Math.max(0, Number(c.start) || 0), seconds = Math.min(item.seconds - start, Number(c.seconds) || 0)
      const name = String(i + 1).padStart(2, '0') + '-' + safe(c.name, '切片') + '.mp4'
      if (!(seconds > 0.3)) { failed.push({name, error: '时长无效'}); continue }
      const temp = join(target, name + '.part.mp4'), src = sourceOf(item)
      // 封面：选了封面帧就另存一张同名 JPG（原尺寸）；可嵌进 MP4（播放器 / 文件夹缩略图显示它），也可放在开头 0.5 秒（平台默认取第一帧当封面）
      const coverAt = c.cover === undefined || c.cover === null || c.cover === '' ? NaN : Number(c.cover)
      let coverJpg = ''
      if (Number.isFinite(coverAt)) {
        coverJpg = join(target, name.replace(/\.mp4$/, '.jpg'))
        const k = await exec(ffmpeg, ['-v', 'error', '-ss', String(Math.max(0, Math.min(item.seconds - 0.05, coverAt))), '-i', src, '-frames:v', '1', '-q:v', '2', '-y', coverJpg], {timeout: 60000})
        if (k.code !== 0) { await rm(coverJpg, {force: true}); coverJpg = '' }
      }
      let args = ['-hide_banner', '-nostdin', '-y', '-ss', String(start), '-t', String(seconds), '-i', src, ...await outArgs(item.hasAudio), temp]
      if (coverJpg && body.coverIntro) {
        const even = x => Math.max(2, Math.round(x / 2) * 2), W = even(item.width || 1080), H = even(item.height || 1920)
        const fc = [`[1:v]scale=${W}:${H},setsar=1,fps=30,format=yuv420p[c]`, `[0:v]scale=${W}:${H},setsar=1,fps=30,format=yuv420p[m]`]
        if (item.hasAudio) fc.push('[2:a]aformat=sample_rates=48000:channel_layouts=stereo[s]', '[0:a]aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo[ma]', '[c][s][m][ma]concat=n=2:v=1:a=1[v][a]')
        else fc.push('[c][m]concat=n=2:v=1:a=0[v]')
        args = ['-hide_banner', '-nostdin', '-y', '-ss', String(start), '-t', String(seconds), '-i', src, '-loop', '1', '-framerate', '30', '-t', '0.5', '-i', coverJpg,
          ...(item.hasAudio ? ['-f', 'lavfi', '-t', '0.5', '-i', 'anullsrc=r=48000:cl=stereo'] : []),
          '-filter_complex', fc.join(';'), '-map', '[v]', ...(item.hasAudio ? ['-map', '[a]'] : []), ...await outArgs(item.hasAudio), temp]
      }
      const r = await exec(ffmpeg, args, {timeout: 900000})
      if (r.code !== 0) { await rm(temp, {force: true}); failed.push({name, error: '导出失败'}); log('切片导出失败', {name, error: r.stderr.slice(-300)}); continue }
      if (coverJpg && body.coverEmbed !== false) await embedCover(ffmpeg, temp, coverJpg, {log})
      await replaceFile(temp, join(target, name))
      done.push(name)
    }
    return {folder, done, failed}
  }

  /** 画面加工的滤镜。reframe：改画面比例（fill 居中裁满，可带 track 跟随人脸 / blur 模糊背景垫底 / pad 黑边）；enhance：放大 + 降噪 + 锐化（传统算法，不是 AI 超分） */
  function toolFilter(item, tool, opt) {
    const even = x => Math.max(2, Math.round(x / 2) * 2)
    if (tool === 'reframe') {
      const [rw, rh] = String(opt.ratio || '9:16').split(':').map(Number)
      if (!(rw > 0 && rh > 0)) throw fail('画面比例无效。')
      const short = Math.min(1080, Math.min(item.width, item.height) || 1080)
      const w = even(rw >= rh ? short * rw / rh : short), h = even(rw >= rh ? short : short * rh / rw)
      // 跟随人脸：页面按画面识别出的人脸中心轨迹（本地模型或在线识别），只在裁满时用
      const follow = opt.mode !== 'blur' && opt.mode !== 'pad' && opt.track != null
      const track = follow ? normalizeTrack(opt.track, item.seconds || Infinity) : null
      if (follow && !track) throw fail('人脸位置数据无效，请重新识别。')
      const fit = fitChain(w, h, opt.mode, opt.focusX, track)
      const label = `${rw}x${rh} ` + (opt.mode === 'blur' ? '模糊背景' : opt.mode === 'pad' ? '黑边' : track ? '裁满 · 跟随人脸' : '裁满')
      return fit.split ? {complex: `[0:v]${fit.chain}[v]`, label} : {vf: fit.chain, label}
    }
    if (tool === 'enhance') {
      const scale = Number(opt.scale) === 1 ? 1 : 2
      const longest = Math.max(item.width, item.height) * scale
      const k = longest > 3840 ? 3840 / longest : 1
      const w = even(item.width * scale * k), h = even(item.height * scale * k)
      return {vf: `${opt.denoise === false ? '' : 'hqdn3d=1.5:1.5:6:6,'}scale=${w}:${h}:flags=lanczos,unsharp=5:5:${opt.sharpen === 'strong' ? 1.2 : 0.7}:5:5:0`, label: `${scale > 1 ? '放大 2 倍' : '原尺寸'}增强`}
    }
    if (tool === 'voice') {
      // 人声降噪 + 响度统一（借鉴剪映的 RNNoise 降噪；这里用 ffmpeg 自带的 FFT 降噪，不需要额外模型）
      if (!item.hasAudio) throw fail('这个素材没有声音。')
      const nf = {light: -20, normal: -25, strong: -32}[opt.level] ?? -25
      const loud = opt.loudness === false ? '' : `,loudnorm=I=${opt.target === 'broadcast' ? -23 : -14}:TP=-1.5:LRA=11`
      return {af: `highpass=f=70,afftdn=nf=${nf}:tn=1${loud}`, label: '人声降噪'}
    }
    if (tool === 'color') {
      // 调色：亮度 / 对比度 / 饱和度 / 色温 / 去频闪，参数都夹在安全范围内
      const n = (v, lo, hi, d) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d }
      const b = n(opt.brightness, -0.3, 0.3, 0), c = n(opt.contrast, 0.5, 1.8, 1), sat = n(opt.saturation, 0, 2, 1), temp = Math.round(n(opt.temperature, 3000, 10000, 6500))
      const parts = [`eq=brightness=${b}:contrast=${c}:saturation=${sat}`]
      if (temp !== 6500) parts.push(`colortemperature=temperature=${temp}`)
      // LUT 先套，再在它上面微调亮度 / 对比度 / 饱和度 / 色温
      if (opt.lut) { if (!/^[a-f0-9]{16}$/.test(String(opt.lut))) throw fail('LUT 编号不对。'); parts.unshift(`lut3d=file=${filterPath(lutPath(opt.lut))}:interp=tetrahedral`) }
      if (opt.deflicker) parts.unshift('deflicker=size=5:mode=am')
      return {vf: parts.join(','), label: '调色'}
    }
    if (tool === 'key') {
      // 绿幕 / 蓝幕抠像：chromakey 抠掉背景色，despill 去掉边缘反光的绿 / 蓝，再垫一层纯色背景
      const hex = (v, d) => (/^#?[0-9a-f]{6}$/i.test(String(v || '')) ? String(v).replace('#', '') : d)
      const keyColor = {green: '00FF00', blue: '0047BB'}[opt.color] || hex(opt.custom, '00FF00')
      const sim = Math.min(0.4, Math.max(0.03, Number(opt.similarity) || 0.12))
      const blend = Math.min(0.3, Math.max(0, Number(opt.blend ?? 0.06)))
      const bg = hex(opt.background, 'FFFFFF')
      const spill = opt.color === 'blue' ? ',despill=type=blue' : opt.color === 'green' ? ',despill=type=green' : ''
      const w = even(item.width || 1080), h = even(item.height || 1920)
      return {complex: `color=c=0x${bg}:s=${w}x${h}:r=30[bg];[0:v]scale=${w}:${h},format=yuva420p,chromakey=0x${keyColor}:${sim}:${blend}${spill}[fg];[bg][fg]overlay=shortest=1:format=auto,format=yuv420p[v]`, label: '抠像'}
    }
    throw fail('不认识的工具。')
  }

  // ── AI 抠像：页面逐帧算好的灰度蒙版视频（白 = 人物）存在素材目录里，每个素材只留最新一份；合成时放大到原尺寸、按时间对齐 ──
  const MAX_MATTE = 512 * 1024 ** 2
  const matteName = /^matte-([a-f0-9]{16})\.(mp4|webm)$/
  async function matteUpload(req, url) {
    const item = await load(url.searchParams.get('id'))
    if (item.job && item.job.state !== 'done') throw fail('这个素材还没处理完。')
    if (Number(req.headers['content-length']) > MAX_MATTE) throw fail('抠像蒙版太大了。', 413)
    const mid = randomBytes(8).toString('hex')
    const target = join(dir(item.id), `matte-${mid}${/webm/i.test(String(req.headers['content-type'] || '')) ? '.webm' : '.mp4'}`), temp = target + '.part'
    let size = 0
    try {
      await pipeline(req, async function* (src) { for await (const c of src) { size += c.length; if (size > MAX_MATTE) throw fail('抠像蒙版太大了。', 413); yield c } }, createWriteStream(temp))
      const r = await exec(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', temp], {timeout: 60000})
      const v = r.code === 0 ? JSON.parse(r.stdout.toString('utf8') || '{}').streams?.[0] : null
      if (!(v?.width > 0 && v?.height > 0)) throw fail('抠像蒙版不是有效的视频，请重新抠像。')
      await replaceFile(temp, target)
    } catch (e) { await rm(temp, {force: true}); throw e }
    for (const n of await readdir(dir(item.id))) {
      const m = matteName.exec(n)
      if (m && m[1] !== mid) await rm(join(dir(item.id), n), {force: true}).catch(() => {})   // 旧蒙版；正在合成占用时下次再删
    }
    return {matte: mid}
  }
  async function mattePath(item, mid) {
    if (!/^[a-f0-9]{16}$/.test(String(mid || ''))) throw fail('抠像蒙版编号不对。')
    for (const ext of ['.mp4', '.webm']) {
      const p = join(dir(item.id), `matte-${mid}${ext}`)
      try { await stat(p); return p } catch { /* 换个扩展名 */ }
    }
    throw fail('抠像蒙版已失效，请重新抠像。', 410)
  }
  let encoderList = null
  const encoderNames = () => (encoderList ||= exec(ffmpeg, ['-hide_banner', '-encoders'], {timeout: 20000}).then(r => r.stdout.toString('utf8')).catch(() => ''))
  /** 透明背景能导出哪些格式（看本机 ffmpeg 有没有对应编码器） */
  async function keyFormats() {
    const l = await encoderNames()
    return {webm: /\blibvpx-vp9\b/.test(l), mov: /\bprores_ks\b/.test(l)}
  }
  /** 视频流比整个文件晚开始多少秒（ffmpeg 读入时按文件起点归零，蒙版要对齐到画面第一帧） */
  async function videoOffset(file) {
    const r = await exec(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=start_time:format=start_time', '-of', 'json', file], {timeout: 60000}).catch(() => null)
    try {
      const j = JSON.parse(r.stdout.toString('utf8'))
      const d = Number(j.streams?.[0]?.start_time) - Number(j.format?.start_time)
      return Number.isFinite(d) && d > 0 && d < 5 ? Math.round(d * 1e6) / 1e6 : 0
    } catch { return 0 }
  }
  /** AI 抠像合成：蒙版 → 放大到原尺寸 → alphamerge；背景 color 纯色 / blur 原画面虚化 / webm 透明（VP9）/ mov 透明（ProRes 4444） */
  async function aiKeyFilter(item, opt) {
    const file = await mattePath(item, opt.matte)
    const bg = ['color', 'blur', 'webm', 'mov'].includes(opt.background) ? opt.background : 'color'
    const even = x => Math.max(2, Math.round(x / 2) * 2)
    const w = even(item.width || 1080), h = even(item.height || 1920)
    const off = await videoOffset(sourceOf(item))
    const m = `[1:v]setpts=PTS-STARTPTS${off ? `+${off}/TB` : ''},scale=${w}:${h}:flags=bicubic,format=gray[m]`
    const s = `[0:v]scale=${w}:${h},setsar=1`
    if (bg === 'color' || bg === 'blur') {
      const hex = /^#?[0-9a-f]{6}$/i.test(String(opt.color || '')) ? String(opt.color).replace('#', '') : 'FFFFFF'
      const back = bg === 'blur' ? 'boxblur=20:3' : `drawbox=x=0:y=0:w=iw:h=ih:color=0x${hex}:t=fill`
      return {inputs: ['-i', file], label: bg === 'blur' ? 'AI 抠像 · 虚化背景' : 'AI 抠像',
        complex: `${m};${s},split[a][b];[a]${back}[bg];[b]format=yuva420p[c];[c][m]alphamerge[fg];[bg][fg]overlay=format=auto,format=yuv420p[v]`}
    }
    const can = await keyFormats()
    if (!can[bg]) throw fail(bg === 'webm' ? '本机的 ffmpeg 不支持 VP9 编码，导不出透明 WebM。' : '本机的 ffmpeg 不支持 ProRes 编码，导不出透明 MOV。', 501)
    const opus = /\blibopus\b/.test(await encoderNames())
    if (bg === 'webm') {
      return {inputs: ['-i', file], label: 'AI 抠像 · 透明', ext: '.webm',
        complex: `${m};${s},format=yuva420p[c];[c][m]alphamerge,format=yuva420p[v]`,
        out: ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-auto-alt-ref', '0',
          ...(item.hasAudio && opus ? ['-c:a', 'libopus', '-b:a', '128k'] : ['-an'])]}
    }
    return {inputs: ['-i', file], label: 'AI 抠像 · 透明', ext: '.mov',
      complex: `${m};${s},format=yuva444p10le[c];[c][m]alphamerge,format=yuva444p10le[v]`,
      out: ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-alpha_bits', '16', '-vendor', 'apl0', ...(item.hasAudio ? ['-c:a', 'pcm_s16le'] : ['-an'])]}
  }

  // ── LUT（.cube）：只收合法的 3D LUT 文本，按内容哈希存到「素材库/_luts」，旁边存一份名称 ──
  const lutDir = () => join(root, '_luts')
  const lutPath = (id) => join(lutDir(), id + '.cube')
  async function lutUpload(req, url) {
    const chunks = []; let size = 0
    for await (const c of req) { size += c.length; if (size > 12 * 1024 ** 2) throw fail('LUT 文件不能超过 12 MB。', 413); chunks.push(c) }
    const text = Buffer.concat(chunks).toString('utf8')
    const lut = parseCube(text)
    const id = createHash('sha256').update(text).digest('hex').slice(0, 16)
    const name = basename(String(url.searchParams.get('name') || 'LUT')).replace(/\.cube$/i, '').replace(/[\u0000-\u001f]/g, '').slice(0, 60) || 'LUT'
    await mkdir(lutDir(), {recursive: true})
    await writeFileAtomic(lutPath(id), text)
    await writeFile(join(lutDir(), id + '.json'), JSON.stringify({id, name, size: lut.size, addedAt: Date.now()}))
    return {lut: {id, name, size: lut.size}}
  }
  async function luts() {
    let names = []
    try { names = (await readdir(lutDir())).filter(n => /^[a-f0-9]{16}\.json$/.test(n)) } catch { /* 还没有 */ }
    const out = []
    for (const n of names) { try { out.push(JSON.parse(await readFile(join(lutDir(), n), 'utf8'))) } catch { /* 跳过坏文件 */ } }
    return {luts: out.sort((a, b) => b.addedAt - a.addedAt)}
  }
  async function lutDelete(body) {
    if (!/^[a-f0-9]{16}$/.test(String(body.id || ''))) throw fail('LUT 编号不对。')
    await rm(lutPath(body.id), {force: true}); await rm(join(lutDir(), body.id + '.json'), {force: true})
    return {deleted: true}
  }

  /** 加工出一个新素材（原素材不动）：先登记为「处理中」，做完再变成可用素材 */
  /** 去停顿：现场跑一遍 silencedetect，把长停顿剪短（两头各留一点气口），画面和声音一起剪 */
  async function tightenFilter(item, opt) {
    if (!item.hasAudio) throw fail('这个素材没有声音，没法按停顿剪。')
    const minPause = Math.min(2, Math.max(0.3, Number(opt.minPause) || 0.6))
    const noise = {quiet: -40, normal: -35, noisy: -28}[opt.room] ?? -35
    if (opt.fillers && !o.asr) throw fail('去口癖要用 qiye-app 的本机语音转写，现在连不上。请取消「同时去掉口癖」，只去停顿。')
    if (opt.fillers && item.seconds > 1800) throw fail('去口癖最长支持 30 分钟的素材，请先剪短，或只去停顿。')
    const r = await exec(ffmpeg, ['-hide_banner', '-nostats', '-i', sourceOf(item), '-vn', '-af', `silencedetect=noise=${noise}dB:d=${minPause}`, '-f', 'null', '-'], {timeout: 600000})
    const pauseKeep = tightenRanges(parseSilences(r.stderr), item.seconds, {pad: Math.min(0.4, Math.max(0, Number(opt.pad ?? 0.15)))})
    const build = keep => {
      const cut = item.seconds - keep.reduce((a, k) => a + k.end - k.start, 0)
      const expr = keep.map(k => `between(t,${k.start.toFixed(3)},${k.end.toFixed(3)})`).join('+')
      return {cut, complex: `[0:v]select='${expr}',setpts=N/FRAME_RATE/TB[v];[0:a]aselect='${expr}',asetpts=N/SR/TB[a]`, seconds: Math.round((item.seconds - cut) * 100) / 100}
    }
    if (!opt.fillers) {
      const b = build(pauseKeep)
      if (b.cut < 0.3) throw fail('没有找到可以剪掉的停顿。可以把「最短停顿」调小一点再试。')
      return {complex: b.complex, audioOut: true, label: '去停顿', seconds: b.seconds}
    }
    // 去口癖要逐块转写，放到后台任务里做（deriveJob 的 prepare），页面按进度轮询
    return {audioOut: true, label: '去停顿去口癖', prepare: async (signal, progress) => {
      const found = await findFillers(item, noise, signal, progress)
      const b = build(mergeCuts(pauseKeep, found.cuts, item.seconds))
      if (b.cut < 0.3) throw fail('没有找到可以剪掉的停顿或口癖。可以把「最短停顿」调小一点再试。')
      return {filter: {complex: b.complex, seconds: b.seconds}, extra: {fillers: found.report, cutSeconds: Math.round(b.cut * 100) / 100}}
    }}
  }
  /** 找口癖：解出整条 16k 单声道 PCM → 按微停顿切小块 → 短块（≤ 2 秒）逐块转写，最短的先查；结果按「素材 + 起止时间」缓存 */
  async function findFillers(item, noiseDb, signal, progress) {
    const r = await exec(ffmpeg, ['-v', 'error', '-i', sourceOf(item), '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], {signal, timeout: 600000})
    if (r.code !== 0) throw fail('读不出这个素材的声音。')
    const buf = r.stdout.byteOffset % 2 ? Buffer.from(r.stdout) : r.stdout
    const pcm = new Int16Array(buf.buffer, buf.byteOffset, buf.length >> 1)
    const duration = Math.min(item.seconds, pcm.length / 16000)
    const chunks = speechChunks(pcm, {noiseDb, minGap: 0.1})
    const cacheFile = join(dir(item.id), 'fillers-asr.json')
    let cache = {}
    try { cache = JSON.parse(await readFile(cacheFile, 'utf8')) || {} } catch { /* 第一次 */ }
    const key = c => c.start.toFixed(2) + '-' + c.end.toFixed(2)
    const todo = chunks.map((c, i) => ({c, i})).filter(x => x.c.end - x.c.start <= FILLER_MAX_CHUNK).sort((a, b) => (a.c.end - a.c.start) - (b.c.end - b.c.start))
    const MAX_CHUNKS = 240, BUDGET = 300000, t0 = Date.now()
    const texts = new Array(chunks.length).fill(null)
    let checked = 0, stopped = 0, calls = 0
    for (const [n, {c, i}] of todo.entries()) {
      if (signal.aborted) throw fail('已取消', 499)
      const k = key(c)
      if (typeof cache[k] === 'string') { texts[i] = cache[k]; checked++; continue }
      if (calls >= MAX_CHUNKS || Date.now() - t0 > BUDGET) { stopped++; continue }
      if (calls++ % 5 === 0) await progress(`识别口癖 ${n + 1} / ${todo.length}`)
      const a = Math.max(0, Math.round((c.start - 0.05) * 16000)), b = Math.min(pcm.length, Math.round((c.end + 0.05) * 16000))
      let res
      try { res = await o.asr(pcmWav(pcm.subarray(a, b)), signal) } catch (e) { if (signal.aborted) throw fail('已取消', 499); res = {ok: false, error: e.message} }
      if (res?.unavailable) throw fail('qiye-app 的本机语音转写不可用，没法识别口癖。请只去停顿。')
      if (!res?.ok) continue
      texts[i] = cache[k] = String(res.text || '').trim(); checked++
    }
    await writeFile(cacheFile, JSON.stringify(cache)).catch(() => {})
    const flags = texts.map((t, i) => t != null && isFillerText(t, chunks[i].end - chunks[i].start))
    const cuts = fillerCuts(chunks, flags, duration)
    const removed = chunks.map((c, i) => flags[i] ? {start: c.start, end: c.end, text: fillerNorm(texts[i]) || '（含糊短音）'} : null).filter(Boolean)
    let seconds = 0, at = 0
    for (const c of [...cuts].sort((x, y) => x.start - y.start)) { seconds += Math.max(0, c.end - Math.max(at, c.start)); at = Math.max(at, c.end) }
    return {cuts, report: {count: removed.length, seconds: Math.round(seconds * 100) / 100, removed: removed.slice(0, 300), chunks: chunks.length, checked, skipped: stopped}}
  }

  async function derive(body) {
    const item = await load(body.id)
    const tool = String(body.tool), opt = body.options || {}
    const f = tool === 'tighten' ? await tightenFilter(item, opt) : tool === 'key' && opt.mode === 'ai' ? await aiKeyFilter(item, opt) : toolFilter(item, tool, opt)
    if (body.options?.lut) { try { await stat(lutPath(body.options.lut)) } catch { throw fail('这个 LUT 已被删除，请重新导入。') } }
    return {item: (await deriveJob(item, f, String(body.tool))).item}
  }
  /** 登记新素材并在后台跑 ffmpeg；wait：等前一个任务做完再开始（平台版本一次出几版时排队，不同时抢 CPU）。
   *  f.inputs：原视频之后的其它输入（如抠像蒙版）；f.ext / f.out：输出不是 H.264 MP4 时的扩展名和编码参数（透明视频） */
  async function deriveJob(item, f, tool, {wait, extra} = {}) {
    const id = randomBytes(8).toString('hex')
    const ext = f.ext || '.mp4'
    await mkdir(dir(id), {recursive: true})
    const next = {id, name: basename(item.name, extname(item.name)) + ' · ' + f.label + ext, ext, size: 0, seconds: f.seconds ?? item.seconds, width: f.width ?? item.width, height: f.height ?? item.height, hasAudio: item.hasAudio,
      addedAt: Date.now(), from: item.id, tool, ...extra, job: {state: 'running'}, analysis: {state: 'idle'}}
    await save(next)
    const ctrl = new AbortController()
    jobs.set(id, ctrl)
    const done = (async () => {
      const temp = join(dir(id), 'source.part' + ext)
      try {
        if (wait) await wait.catch(() => {})
        if (ctrl.signal.aborted) throw fail('已取消', 499)
        if (f.prepare) {   // 去口癖：先逐块转写找口癖，再定剪辑滤镜；进度写在 job.step
          const p = await f.prepare(ctrl.signal, async step => { next.job = {state: 'running', step}; await save(next) })
          Object.assign(f, p.filter); Object.assign(next, p.extra)
        }
        const copyVideo = f.af && /^\.(mp4|mov|m4v)$/i.test(item.ext)
        const args = f.af
          ? ['-hide_banner', '-nostdin', '-y', '-i', sourceOf(item), '-map', '0:v:0', '-map', '0:a:0', ...(copyVideo ? ['-c:v', 'copy'] : [...await videoEncoder(), '-pix_fmt', 'yuv420p']), '-af', f.af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', temp]
          : ['-hide_banner', '-nostdin', '-y', '-i', sourceOf(item), ...(f.inputs || []), ...(f.complex ? ['-filter_complex', f.complex, '-map', '[v]', ...(f.audioOut ? ['-map', '[a]'] : item.hasAudio ? ['-map', '0:a:0'] : [])] : ['-vf', f.vf]), ...(f.out || await outArgs(item.hasAudio)), temp]
        const r = await exec(ffmpeg, args, {timeout: 3600000, signal: ctrl.signal})
        if (r.code !== 0) throw new Error(r.stderr.slice(-300))
        const final = join(dir(id), 'source' + ext)
        await replaceFile(temp, final)
        const info = await probe(final)
        Object.assign(next, info, {size: (await stat(final)).size, job: {state: 'done'}})
        await save(next)
        queueCover(next)   // 新素材自己算封面（比例、画面可能都变了）
      } catch (e) {
        await rm(temp, {force: true})
        if (ctrl.signal.aborted) { await rm(dir(id), {recursive: true, force: true}); return }
        log('素材加工失败', {tool, error: String(e.message || e).slice(-300)})
        next.job = {state: 'failed', error: e.status ? e.message : '处理失败，请重试。'}
        await save(next).catch(() => {})
      } finally { jobs.delete(id) }
    })()
    return {item: next, done}
  }

  /** 平台版本：一条视频按所选平台的规格各出一版（比例 / 分辨率 / 30fps / 响度 −14 LUFS），原素材不动 */
  async function platform(body) {
    const item = await load(body.id)
    if (item.job && item.job.state !== 'done') throw fail('这个素材还没处理完。')
    const keys = Array.isArray(body.platforms) ? [...new Set(body.platforms.map(String))] : []
    if (keys.length < 1 || keys.length > 5) throw fail('请选 1–5 个平台。')
    const bad = keys.find(k => !Object.hasOwn(PLATFORM_PRESETS, k))
    if (bad) throw fail('不认识的平台：' + bad.slice(0, 20))
    const mode = ['blur', 'fill', 'pad'].includes(body.mode) ? body.mode : 'blur'
    const items = [], warnings = []
    let wait = null
    for (const k of keys) {
      const p = PLATFORM_PRESETS[k]
      const fit = fitChain(p.width, p.height, mode, body.focusX)
      const complex = `[0:v]${fit.chain},fps=${p.fps}[v]` + (item.hasAudio ? ';[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]' : '')
      const warning = platformWarning(p, item.seconds)
      if (warning) warnings.push(warning)
      const job = await deriveJob(item, {complex, audioOut: item.hasAudio, label: p.name, width: p.width, height: p.height}, 'platform', {wait, extra: {platform: k, mode, ...(warning ? {warning} : {})}})
      items.push(job.item); wait = job.done
    }
    return {items, warnings}
  }

  /** 成片检查：一遍 ffmpeg 同时跑黑场 / 定格 / 静音 / 响度，只读不改 */
  async function review(body) {
    const item = await load(body.id)
    if (item.job && item.job.state !== 'done') throw fail('这个素材还没处理完。')
    const key = body.platform ? String(body.platform) : ''
    if (key && !Object.hasOwn(PLATFORM_PRESETS, key)) throw fail('不认识的平台：' + key.slice(0, 20))
    const preset = key ? PLATFORM_PRESETS[key] : null
    const D = Number(item.seconds) || 0
    const args = ['-hide_banner', '-nostdin', '-nostats', '-i', sourceOf(item), '-map', '0:v:0', '-vf', 'scale=320:-2,blackdetect=d=0.3:pix_th=0.10,freezedetect=n=-60dB:d=2',
      ...(item.hasAudio ? ['-map', '0:a:0', '-af', 'silencedetect=n=-50dB:d=1,ebur128=peak=true:framelog=verbose'] : []), '-f', 'null', '-']
    const r = await exec(ffmpeg, args, {timeout: Math.min(600000, 60000 + D * 2000)})
    if (r.code !== 0) {
      log('成片检查失败', {code: r.code, error: r.stderr.slice(-300)})
      throw fail(r.code === null ? '检查超时，视频太长了，请先剪短再查。' : 'ffmpeg 没能读完这个视频。', 500)
    }
    const loudness = item.hasAudio ? parseLoudness(r.stderr) : null
    const findings = reviewFindings(item, {black: parseBlack(r.stderr), freeze: parseFreeze(r.stderr, D), silences: item.hasAudio ? parseSilenceSpans(r.stderr, D) : [], loudness}, preset)
    const fin = v => Number.isFinite(v) ? Math.round(v * 10) / 10 : null
    return {findings, stats: {loudness: fin(loudness?.integrated), truePeak: fin(loudness?.truePeak), lra: fin(loudness?.lra), seconds: item.seconds, width: item.width, height: item.height, hasAudio: item.hasAudio}, platform: key || null}
  }

  // ── 图文成片：若干张图片 → 一条视频（每张停留几秒，可加缓慢推近和叠化）──
  const slideDir = job => join(root, '_slides', job)
  const SLIDE_SIZE = {'9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350], '3:4': [1080, 1440]}
  const SLIDE_TYPES = {'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp'}
  async function slideImage(req, res, url) {
    const job = String(url.searchParams.get('job') || ''), n = Number(url.searchParams.get('n'))
    const ext = SLIDE_TYPES[String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()]
    if (!validId(job) || !Number.isInteger(n) || n < 0 || n >= 40) throw fail('图片参数不对。')
    if (!ext) throw fail('只支持 JPG、PNG、WebP 图片。')
    await mkdir(slideDir(job), {recursive: true})
    const target = join(slideDir(job), String(n).padStart(2, '0') + ext)
    let size = 0
    await pipeline(req, async function* (src) { for await (const c of src) { size += c.length; if (size > 30 * 1024 ** 2) throw fail('单张图片不能超过 30 MB。', 413); yield c } }, createWriteStream(target + '.part'))
    await replaceFile(target + '.part', target)
    json(res, {ok: true})
  }
  /** @returns {{inputs:string[], complex:string, seconds:number}} 供单测检查 */
  // durations：每张停留的秒数（音乐卡点时按节拍算出来，各张不一样）；不给就每张 seconds 秒
  // fadeSec：叠化时长；music：背景音乐文件，截到和画面一样长，最后 1 秒淡出
  function slideGraph(files, {ratio = '9:16', seconds = 3, fade = true, motion = true, durations, fadeSec, music} = {}) {
    const [W, H] = SLIDE_SIZE[ratio] || SLIDE_SIZE['9:16']
    const S = Math.min(10, Math.max(1, Number(seconds) || 3)), F = fade && files.length > 1 ? (fadeSec ?? 0.5) : 0
    const ds = files.map((_, i) => Math.min(10, Math.max(0.2, Number(durations?.[i]) || S)))
    const parts = files.map((_, i) => {
      const FR = Math.round((ds[i] + F) * 30)
      return `[${i}:v]split[a${i}][b${i}];[a${i}]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=24:2[g${i}];[b${i}]scale=${W}:${H}:force_original_aspect_ratio=decrease[f${i}];` +
        `[g${i}][f${i}]overlay=(W-w)/2:(H-h)/2,scale=${W * 2}:${H * 2},zoompan=z='${motion ? `1+0.08*on/${FR}` : '1'}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${FR}:s=${W}x${H}:fps=30,setsar=1,format=yuv420p[v${i}]`
    })
    let last = '[v0]', at = 0
    if (files.length > 1 && F) for (let i = 1; i < files.length; i++) { at += ds[i - 1]; parts.push(`${last}[v${i}]xfade=transition=fade:duration=${F}:offset=${at.toFixed(3)}[x${i}]`); last = `[x${i}]` }
    else if (files.length > 1) { parts.push(files.map((_, i) => `[v${i}]`).join('') + `concat=n=${files.length}:v=1:a=0[x]`); last = '[x]' }
    const total = Math.round((ds.reduce((a, b) => a + b, 0) + F) * 1000) / 1000
    // 画面按帧取整后可能比 total 长一点，统一截到 total
    parts.push(`${last}trim=duration=${total}[v]`)
    if (music) parts.push(`[${files.length}:a]atrim=0:${total},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, total - 1).toFixed(3)}:d=1[a]`)
    return {inputs: [...files.flatMap(f => ['-i', f]), ...(music ? ['-i', music] : [])], complex: parts.join(';'), seconds: total, audio: !!music}
  }
  /** 背景音乐的节拍：取前 3 分钟解成 11025 Hz 单声道 */
  async function musicGrid(file) {
    const r = await exec(ffmpeg, ['-hide_banner', '-nostdin', '-v', 'error', '-t', '180', '-i', file, '-vn', '-ac', '1', '-ar', '11025', '-f', 'f32le', '-'], {timeout: 120000})
    if (r.code !== 0 || r.stdout.length < 11025 * 4) throw fail('背景音乐读不出来，请换一个 MP3、M4A 或 WAV 文件。')
    const pcm = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3)))
    return beatGrid(pcm, 11025)
  }
  const MUSIC_TYPES = {'audio/mpeg': '.mp3', 'audio/mp3': '.mp3', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/aac': '.aac', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/wave': '.wav', 'audio/ogg': '.ogg', 'audio/flac': '.flac', 'audio/x-flac': '.flac'}
  async function slideMusic(req, res, url) {
    const job = String(url.searchParams.get('job') || '')
    const ext = MUSIC_TYPES[String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()]
    if (!validId(job)) throw fail('音乐参数不对。')
    if (!ext) throw fail('只支持 MP3、M4A、AAC、WAV、OGG、FLAC 音乐。')
    await mkdir(slideDir(job), {recursive: true})
    const target = join(slideDir(job), 'music' + ext)
    let size = 0
    await pipeline(req, async function* (src) { for await (const c of src) { size += c.length; if (size > 60 * 1024 ** 2) throw fail('音乐文件不能超过 60 MB。', 413); yield c } }, createWriteStream(target + '.part'))
    await replaceFile(target + '.part', target)
    json(res, {ok: true})
  }
  async function slideshow(body) {
    const job = String(body.job || '')
    if (!validId(job)) throw fail('图片参数不对。')
    let all = []
    try { all = await readdir(slideDir(job)) } catch { /* 下面报错 */ }
    const names = all.filter(n => /^\d\d\.(jpg|png|webp)$/.test(n)).sort()
    if (!names.length) throw fail('请先添加图片。')
    const musicName = all.find(n => /^music\.(mp3|m4a|aac|wav|ogg|flac)$/.test(n))
    const music = musicName ? join(slideDir(job), musicName) : null
    // 音乐卡点：每 1 / 2 / 4 拍换一张，切换落在拍点上（叠化缩短到 0.15 秒，中点对拍）；测不出节拍就按每张固定秒数
    let beat = null, opts = {...body, music}
    if (music && body.beat && body.beat !== 'off') {
      const grid = await musicGrid(music)
      if (grid) {
        const fadeSec = body.fade ? 0.15 : 0
        const d = beatDurations(grid, names.length, body.beat, fadeSec)
        beat = {bpm: grid.bpm, every: d.every}
        opts = {...opts, durations: d.durations, fadeSec}
      } else beat = {found: false}
    }
    const g = slideGraph(names.map(n => join(slideDir(job), n)), opts)
    const id = randomBytes(8).toString('hex')
    await mkdir(dir(id), {recursive: true})
    const [W, H] = SLIDE_SIZE[body.ratio] || SLIDE_SIZE['9:16']
    const next = {id, name: safe(body.name, '图文成片') + '.mp4', ext: '.mp4', size: 0, seconds: g.seconds, width: W, height: H, hasAudio: g.audio,
      addedAt: Date.now(), tool: 'slideshow', ...(beat ? {beat} : {}), job: {state: 'running'}, analysis: {state: 'idle'}}
    await save(next)
    const ctrl = new AbortController()
    jobs.set(id, ctrl)
    void (async () => {
      const temp = join(dir(id), 'source.part.mp4')
      try {
        const r = await exec(ffmpeg, ['-hide_banner', '-nostdin', '-y', ...g.inputs, '-filter_complex', g.complex, '-map', '[v]', ...(g.audio ? ['-map', '[a]'] : []), '-r', '30', ...await outArgs(g.audio), '-f', 'mp4', temp], {timeout: 1800000, signal: ctrl.signal})
        if (r.code !== 0) throw new Error(r.stderr.slice(-300))
        await replaceFile(temp, join(dir(id), 'source.mp4'))
        Object.assign(next, await probe(join(dir(id), 'source.mp4')), {size: (await stat(join(dir(id), 'source.mp4'))).size, job: {state: 'done'}})
        await save(next)
        queueCover(next)
      } catch (e) {
        await rm(temp, {force: true})
        if (ctrl.signal.aborted) { await rm(dir(id), {recursive: true, force: true}); return }
        log('图文成片失败', {error: String(e.message || e).slice(-300)})
        next.job = {state: 'failed', error: e.code === 'MEDIA_TOOL_BROKEN' ? e.message : '合成失败，请换几张图片再试。'}
        await save(next).catch(() => {})
      } finally { jobs.delete(id); await rm(slideDir(job), {recursive: true, force: true}).catch(() => {}) }
    })()
    return {item: next}
  }

  async function handle(req, res, url) {
    const path = url.pathname.slice('/api/media/'.length)
    try {
      if (path === 'import') return await importFile(req, res, url)
      if (path === 'slide-image') return await slideImage(req, res, url)
      if (path === 'slide-music') return await slideMusic(req, res, url)
      if (path === 'lut') return json(res, await lutUpload(req, url))
      if (path === 'matte') return json(res, await matteUpload(req, url))
      if (path === 'cover-upload') { await coverUpload(req, url); return json(res, {item: await load(url.searchParams.get('id'))}) }
      if (path === 'cover-image') {
        // 封面图片本身（页面读成 blob 当 poster / 缩略图）；还没有就当场算一次
        const item = await load(url.searchParams.get('id'))
        if (!coverReady(item)) throw fail('这个素材还没处理完。', 409)
        const c = await autoCover(item)
        const buf = await readFile(coverFile(item.id))
        res.writeHead(200, {'Content-Type': 'image/jpeg', 'Content-Length': buf.length, 'X-Cover-V': String(c.v), 'X-Cover-Source': c.source})
        return res.end(buf)
      }
      if (path === 'file') {
        const item = await load(url.searchParams.get('id'))
        const file = sourceOf(item), size = (await stat(file)).size
        res.writeHead(200, {'Content-Type': item.ext === '.webm' ? 'video/webm' : item.ext === '.mov' ? 'video/quicktime' : 'video/mp4', 'Content-Length': size})
        return await pipeline(createReadStream(file), res)
      }
      const body = await readJson(req)
      if (path === 'list') return json(res, {items: await list(), ffmpeg: await toolsReady(), asr: !!o.asr})
      if (path === 'status') {
        const item = await load(body.id)
        return json(res, {item, ...(body.thumbs && item.analysis?.state === 'done' ? {thumbs: await thumbs(item)} : {})})
      }
      if (path === 'analyze') {
        const item = await load(body.id)
        if (item.analysis?.state !== 'done' || body.force) void analyze(item, {transcribe: body.transcribe !== false})
        return json(res, {item})
      }
      if (path === 'export-clips') return json(res, await exportClips(body, url))
      if (path === 'cover-candidates') return json(res, await coverCandidates(body))
      if (path === 'cover') {
        const item = await load(url.searchParams.get('id') || body.id)
        await coverFrame(item, url.searchParams.get('at') ?? body.at)
        return json(res, {item: await load(item.id)})
      }
      if (path === 'cover-reset') {
        const item = await load(url.searchParams.get('id') || body.id)
        if (!coverReady(item)) throw fail('这个素材还没处理完。')
        await autoCover(item, {force: true})
        return json(res, {item: await load(item.id)})
      }
      if (path === 'derive') return json(res, await derive(body))
      if (path === 'platform') return json(res, await platform(body))
      if (path === 'platforms') return json(res, {presets: PLATFORM_PRESETS})
      if (path === 'review') return json(res, await review(body))
      if (path === 'key-formats') return json(res, await keyFormats())
      if (path === 'luts') return json(res, await luts())
      if (path === 'lut-delete') return json(res, await lutDelete(body))
      if (path === 'slideshow') return json(res, await slideshow(body))
      if (path === 'cancel') { jobs.get(String(body.id))?.abort(); return json(res, {ok: true}) }
      if (path === 'remove') {
        const item = await load(body.id)
        jobs.get(item.id)?.abort()
        await rm(dir(item.id), {recursive: true, force: true})
        return json(res, {removed: true})
      }
      if (path === 'rename') {
        const item = await load(body.id)
        item.name = String(body.name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 120) || item.name
        await save(item)
        return json(res, {item})
      }
      return json(res, {error: '未知接口。'}, 404)
    } catch (e) {
      if (res.headersSent) { res.destroy(); return }
      return json(res, {error: e.status ? e.message : '素材库操作失败。'}, e.status || 500)
    }
  }

  /** 把本机已有的视频文件收进素材库（如 qiye-app 模型生成的视频） */
  async function adopt(file, name) {
    const ext = extname(file).toLowerCase()
    if (!VIDEO_EXT.test(file)) throw fail('不是支持的视频文件。')
    const id = randomBytes(8).toString('hex')
    await mkdir(dir(id), {recursive: true})
    try {
      const target = join(dir(id), 'source' + ext)
      await pipeline(createReadStream(file), createWriteStream(target))
      const item = {id, name: (String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 100) || 'AI 生成') + ext, ext, size: (await stat(target)).size, ...await probe(target), addedAt: Date.now(), analysis: {state: 'idle'}}
      await save(item)
      queueCover(item)
      return item
    } catch (e) { await rm(dir(id), {recursive: true, force: true}); throw e }
  }

  return {handle, list, load, analyze, probe, adopt, slideGraph, platform, review, autoCover, coverFile, userCover, embedUserCover}
}

/** 交给宿主（qiye-app 本机语音转写）：主进程转发口 POST /asr { wav: base64 } → { ok, text, unavailable } */
export function hostAsr(base = process.env.FRAME_WRITER_BASE, token = process.env.FRAME_WRITER_TOKEN) {
  if (!base) return null
  return async (wav, signal) => {
    const r = await fetch(base + '/asr', {method: 'POST', headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'}, body: JSON.stringify({wav: wav.toString('base64')}), signal})
    const data = await r.json().catch(() => ({}))
    if (r.status === 404) return {ok: false, unavailable: true}
    return data
  }
}
