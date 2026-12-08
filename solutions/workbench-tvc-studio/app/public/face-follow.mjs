// 跟随人脸（页面这一侧）：在浏览器里逐帧找人脸，得到裁剪框要跟的水平位置轨迹 [{t, x}]，交给 /api/media/derive。
//   本地：UltraFace（模型配置 → 本地模型）每秒 2–4 帧，onnxruntime-web 在本机跑，画面不出本机
//   在线：每个镜头取一帧拼成联系表，交给系统主模型看图（/api/ai/subject-track），每个镜头一个位置
import {createSession, loadOrt} from './ort-loader.mjs'
import {decodeUltraFace, pickMain, simplifyTrack, smoothTrack} from './face-track.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {t} from './locale.mjs'

const W = 320, H = 240
const MAX_SAMPLES = 1200

const abortError = () => Object.assign(new Error(t('已停止识别。')), {aborted: true})
/** 离屏 video：不打扰页面上正在播放的那个 */
async function openVideo(url, signal) {
  const v = document.createElement('video')
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url
  await new Promise((resolve, reject) => {
    v.onloadeddata = resolve
    v.onerror = () => reject(new Error(t('视频读取失败，换个格式（MP4 / H.264）再试。')))
    signal?.addEventListener('abort', () => reject(abortError()), {once: true})
  })
  return v
}
function seek(v, time, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError())
    const done = () => { clearTimeout(timer); v.removeEventListener('seeked', done); resolve() }
    const timer = setTimeout(done, 4000)
    v.addEventListener('seeked', done)
    v.currentTime = time
  })
}

/** 换镜头时间：素材分析过就用分析结果（cut === 'scene' 的片段开头） */
export function sceneCuts(item) {
  return (item?.analysis?.segments || []).filter(s => s.cut === 'scene' && s.start > 0).map(s => s.start)
}
/** 镜头列表 [{start,end}]：有分析结果就按换镜头分，没有就每 3 秒一段（最多 48 段） */
function shots(item, seconds) {
  const cuts = sceneCuts(item)
  if (cuts.length) return [0, ...cuts].map((s, i, a) => ({start: s, end: a[i + 1] ?? seconds}))
  const n = Math.max(1, Math.min(48, Math.round(seconds / 3)))
  return Array.from({length: n}, (_, i) => ({start: seconds * i / n, end: seconds * (i + 1) / n}))
}

/** 画面亮度缩略（40×30），用来在没分析过的素材上发现硬切（灰边一起算，不影响差值） */
function thumb(data) {
  const out = new Float32Array(40 * 30)
  for (let y = 0; y < 30; y++) for (let x = 0; x < 40; x++) {
    const i = ((y * 8) * W + x * 8) * 4
    out[y * 40 + x] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
  }
  return out
}
const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length }

/**
 * 本地识别：返回 {track, samples, faces}。onProgress(0–1)；signal 可中途停止。
 * fallback：整个镜头都找不到人脸时裁剪框放在哪（0–1，一般用页面上「保留哪一侧」的值）
 */
export async function localFaceTrack({url, item, signal, onProgress, fallback = 0.5}) {
  const session = await createSession('ultraface', 'version-RFB-320.onnx')
  const {Tensor} = await loadOrt()
  const v = await openVideo(url, signal)
  const seconds = v.duration && Number.isFinite(v.duration) ? v.duration : item?.seconds || 0
  if (!seconds) throw new Error(t('读不出视频时长。'))
  const fps = Math.max(0.5, Math.min(3, MAX_SAMPLES / seconds))
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d', {willReadFrequently: true})
  const input = new Float32Array(3 * W * H)
  // 保持画面比例缩进 320×240（多出来的地方填灰），人脸不被压扁；dx/dw 用来把检测框换算回原画面的横向比例
  const vw = v.videoWidth || W, vh = v.videoHeight || H, k = Math.min(W / vw, H / vh)
  const dw = Math.round(vw * k), dh = Math.round(vh * k), dx = Math.round((W - dw) / 2), dy = Math.round((H - dh) / 2)
  const samples = []
  const cuts = sceneCuts(item)
  const own = !cuts.length
  let prev = null, prevThumb = null, faces = 0
  const count = Math.max(1, Math.floor(seconds * fps))
  for (let k = 0; k <= count; k++) {
    const time = Math.min(seconds - 0.05, k / fps)
    await seek(v, Math.max(0, time), signal)
    ctx.fillStyle = 'rgb(127,127,127)'; ctx.fillRect(0, 0, W, H)
    ctx.drawImage(v, dx, dy, dw, dh)
    const {data} = ctx.getImageData(0, 0, W, H)
    // UltraFace 输入：RGB、CHW、(像素 − 127) / 128
    for (let i = 0, p = 0; p < W * H; i += 4, p++) {
      input[p] = (data[i] - 127) / 128
      input[W * H + p] = (data[i + 1] - 127) / 128
      input[2 * W * H + p] = (data[i + 2] - 127) / 128
    }
    if (own) {
      const th = thumb(data)
      if (prevThumb && diff(th, prevThumb) > 40) cuts.push(time)
      prevThumb = th
    }
    const out = await session.run({input: new Tensor('float32', input, [1, 3, H, W])})
    const hit = pickMain(decodeUltraFace(out.scores.data, out.boxes.data), prev == null ? undefined : prev * dw / W + dx / W)
    const x = hit ? Math.max(0, Math.min(1, (hit.x * W - dx) / dw)) : null
    if (x != null) { faces++; prev = x }
    samples.push({t: Math.round(time * 1000) / 1000, x})
    onProgress?.(k / count)
  }
  v.removeAttribute('src'); v.load()
  const track = simplifyTrack(smoothTrack(samples, {cuts, fallback}))
  return {track, samples: samples.length, faces}
}

async function post(path, body, signal) {
  const r = await fetch(path, {method: 'POST', cache: 'no-store', headers: studioHeaders({'Content-Type': 'application/json'}), body: JSON.stringify(body), signal})
  let data = null
  try { data = await r.json() } catch { /* 非 JSON */ }
  if (!r.ok) throw new Error(data?.error || t('本机服务没有完成操作（{0}）。', r.status))
  return data
}

/**
 * 在线识别：每个镜头取中间一帧，12 帧一张联系表（4 列 3 行，每格标号），让系统主模型说出每帧主体的水平位置。
 * 返回 {track, samples, faces}；每个镜头内位置不变，换镜头处直接跳。
 */
export async function onlineSubjectTrack({url, item, signal, onProgress, fallback = 0.5, apiKey = ''}) {
  const v = await openVideo(url, signal)
  const seconds = v.duration && Number.isFinite(v.duration) ? v.duration : item?.seconds || 0
  if (!seconds) throw new Error(t('读不出视频时长。'))
  const list = shots(item, seconds)
  const cw = 320, ch = Math.round(320 * (v.videoHeight || 180) / (v.videoWidth || 320)), cols = 4, rows = 3
  const xs = []
  for (let at = 0; at < list.length; at += cols * rows) {
    const group = list.slice(at, at + cols * rows)
    const sheet = document.createElement('canvas')
    sheet.width = cols * cw; sheet.height = Math.ceil(group.length / cols) * ch
    const g = sheet.getContext('2d')
    g.fillStyle = '#000'; g.fillRect(0, 0, sheet.width, sheet.height)
    for (let i = 0; i < group.length; i++) {
      const s = group[i]
      await seek(v, Math.min(seconds - 0.05, (s.start + s.end) / 2), signal)
      const x = (i % cols) * cw, y = Math.floor(i / cols) * ch
      g.drawImage(v, x, y, cw, ch)
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, cw - 2, ch - 2)
      g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x + 4, y + 4, 26, 20)
      g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.fillText(String(i + 1), x + 9, y + 19)
    }
    const r = await post('/api/ai/subject-track', {sheet: sheet.toDataURL('image/jpeg', 0.8), count: group.length, cols, apiKey}, signal)
    xs.push(...group.map((_, i) => r.x?.[i] ?? null))
    onProgress?.(Math.min(1, (at + group.length) / list.length))
  }
  v.removeAttribute('src'); v.load()
  // 没看出主体的镜头沿用上一个镜头的位置，第一个镜头就没有时用 fallback
  let last = xs.find(x => Number.isFinite(x)) ?? fallback
  const points = []
  list.forEach((s, i) => {
    if (Number.isFinite(xs[i])) last = xs[i]
    const x = Math.round(last * 10000) / 10000
    points.push({t: Math.round(s.start * 1000) / 1000, x}, {t: Math.max(Math.round(s.start * 1000) / 1000, Math.round((s.end - 0.001) * 1000) / 1000), x})
  })
  const track = simplifyTrack(points.filter((p, i) => !i || p.t > points[i - 1].t))
  return {track, samples: list.length, faces: xs.filter(Number.isFinite).length}
}
