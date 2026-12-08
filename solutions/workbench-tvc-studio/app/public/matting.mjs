// AI 抠像（页面这一侧）：浏览器里逐帧跑 MODNet（模型配置 → 特殊模型，本机运行、画面不出本机），
// 得到人像蒙版，和上一帧轻微平滑后编码成一条灰度蒙版视频，上传给本机服务（/api/media/matte），再由 ffmpeg 合成（/api/media/derive）。
//   取帧：优先 mediabunny（WebCodecs 解码，按时间点取帧）；解不了的编码退回离屏 <video> 逐帧 seek（同 face-follow）
//   编码：mediabunny CanvasSource，H.264（MP4）优先，没有就 VP9 / VP8（WebM）
import {createSession, loadOrt} from './ort-loader.mjs'
import {ALL_FORMATS, BlobSource, BufferTarget, CanvasSink, CanvasSource, Input, Mp4OutputFormat, Output, WebMOutputFormat, getFirstEncodableVideoCodec} from './mediabunny.mjs'
import {cleanAlpha, matteBytes, matteFps, matteSize, smoothMatte, toModelInput} from './matte-math.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {t} from './locale.mjs'

const MODEL = {id: 'modnet', file: 'model_quantized.onnx'}
const abortError = () => Object.assign(new Error(t('已停止抠像。')), {aborted: true})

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

/** 画面来源：mediabunny 能解就用它；返回 {width, height, plan, read(W,H) 逐帧产出可 drawImage 的对象（取不到为 null）, close} */
async function bunnySource(blob) {
  const input = new Input({source: new BlobSource(blob), formats: ALL_FORMATS})
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track || !(await track.canDecode())) { input.dispose(); return null }
    const first = await track.getFirstTimestamp(), end = await track.computeDuration()
    const stats = await track.computePacketStats(120)
    const plan = matteFps(stats.averagePacketRate, end - first)
    return {
      width: await track.getDisplayWidth(), height: await track.getDisplayHeight(), plan,
      async *read(W, H) {
        const sink = new CanvasSink(track, {width: W, height: H, fit: 'fill', poolSize: 2})
        const times = Array.from({length: plan.frames}, (_, k) => first + k / plan.fps)
        for await (const c of sink.canvasesAtTimestamps(times)) yield c?.canvas || null
      },
      close: () => input.dispose(),
    }
  } catch { input.dispose(); return null }
}
async function videoSource(url, item, signal) {
  const v = await openVideo(url, signal)
  const seconds = v.duration && Number.isFinite(v.duration) ? v.duration : item?.seconds || 0
  const plan = matteFps(item?.fps || 30, seconds)
  return {
    width: v.videoWidth || item?.width, height: v.videoHeight || item?.height, plan,
    async *read() { for (let k = 0; k < plan.frames; k++) { await seek(v, Math.min(seconds - 0.01, k / plan.fps), signal); yield v } },
    close: () => { v.removeAttribute('src'); v.load() },
  }
}

/**
 * 逐帧抠像，返回 {blob, fps, frames, width, height, ms}（blob 是灰度蒙版视频，白 = 人物）。
 * onProgress(done, total)；signal 可中途停止
 */
export async function localMatte({url, item, signal, onProgress}) {
  const session = await createSession(MODEL.id, MODEL.file)
  const {Tensor} = await loadOrt()
  const blob = await (await fetch(url)).blob()
  const src = await bunnySource(blob) || await videoSource(url, item, signal)
  let output = null
  try {
    if (src.plan.error) throw new Error(t(src.plan.error))
    const {width: W, height: H} = matteSize(src.width, src.height)
    const {fps, frames} = src.plan
    const work = document.createElement('canvas'); work.width = W; work.height = H
    const wctx = work.getContext('2d', {willReadFrequently: true})
    const out = document.createElement('canvas'); out.width = W; out.height = H
    const octx = out.getContext('2d')
    const codec = await getFirstEncodableVideoCodec(['avc', 'vp9', 'vp8'], {width: W, height: H})
    if (!codec) throw new Error(t('这个浏览器不能编码视频，没法生成抠像蒙版。'))
    const target = new BufferTarget()
    output = new Output({format: codec === 'avc' ? new Mp4OutputFormat({fastStart: 'in-memory'}) : new WebMOutputFormat(), target})
    // 灰度蒙版：码率给足，边缘不糊；每 2 秒一个关键帧
    const source = new CanvasSource(out, {codec, bitrate: Math.max(1500000, Math.round(W * H * fps * 0.4)), keyFrameInterval: 2, latencyMode: 'quality'})
    output.addVideoTrack(source)
    await output.start()
    const input = new Float32Array(3 * W * H), img = octx.createImageData(W, H)
    let prev = null, k = 0, bad = 0
    const t0 = performance.now()
    for await (const frame of src.read(W, H)) {
      if (signal?.aborted) throw abortError()
      let alpha = prev
      if (frame) {
        wctx.drawImage(frame, 0, 0, W, H)
        toModelInput(wctx.getImageData(0, 0, W, H).data, W, H, input)
        const res = await session.run({input: new Tensor('float32', input, [1, 3, H, W])})
        const c = cleanAlpha(res.output.data)
        if (c.bad === c.alpha.length) bad++
        else alpha = smoothMatte(prev, c.alpha)
      }
      alpha ||= new Float32Array(W * H)
      prev = alpha
      matteBytes(alpha, {rgba: true, out: img.data})
      octx.putImageData(img, 0, 0)
      await source.add(k / fps, 1 / fps, k ? undefined : {keyFrame: true})
      k++
      onProgress?.(k, frames)
      if (k >= frames) break
    }
    if (bad > frames / 2) throw new Error(t('人像抠图模型这次没算出结果，请重试。'))
    source.close()
    await output.finalize()
    return {blob: new Blob([target.buffer], {type: codec === 'avc' ? 'video/mp4' : 'video/webm'}), fps, frames: k, width: W, height: H, ms: performance.now() - t0}
  } finally {
    try { if (output?.state === 'started') await output.cancel() } catch { /* 已结束 */ }
    src.close()
  }
}

/** 把蒙版视频交给本机服务，返回蒙版编号 */
export async function uploadMatte(itemId, result, signal) {
  const q = new URLSearchParams({id: itemId, fps: String(result.fps), frames: String(result.frames)})
  const r = await fetch('/api/media/matte?' + q, {method: 'POST', cache: 'no-store', headers: studioHeaders({'Content-Type': result.blob.type}), body: result.blob, signal})
  let data = null
  try { data = await r.json() } catch { /* 非 JSON */ }
  if (!r.ok) throw new Error(data?.error || t('抠像蒙版上传失败（{0}）。', r.status))
  return data.matte
}
