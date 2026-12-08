// AI 抠像的纯计算（页面和单测共用）：MODNet 输入尺寸、归一化、蒙版取值、时间平滑、取帧计划。
// MODNet（Xenova/modnet 的 8 位量化 ONNX）：输入 1×3×H×W，RGB、CHW、(像素 / 255 − 0.5) / 0.5 即 [-1, 1]；
// H、W 必须是 32 的倍数；输出 1×1×H×W 的 alpha（0–1）。实测量化模型长边 832 以上整张输出 NaN、768 时有的画面整张输出 0，所以最长 640。

export const MATTE_LONG = 512
export const MATTE_MAX_LONG = 640
export const MATTE_MAX_FPS = 30
export const MATTE_MAX_FRAMES = 1800
export const MATTE_MIN_FPS = 10

const r32 = v => Math.max(32, Math.round(v / 32) * 32)
/** 模型输入尺寸：保持画面比例，长边约 long（默认 512），两边都取 32 的倍数 */
export function matteSize(width, height, long = MATTE_LONG) {
  const w = Number(width) || 0, h = Number(height) || 0
  const L = r32(Math.min(MATTE_MAX_LONG, Math.max(32, Number(long) || MATTE_LONG)))
  if (!(w > 0 && h > 0)) return {width: L, height: L}
  return w >= h ? {width: L, height: Math.min(L, r32(h * L / w))} : {width: Math.min(L, r32(w * L / h)), height: L}
}

/** RGBA 像素（canvas getImageData 的 data）→ 模型输入（CHW、[-1, 1]）。out 可复用 */
export function toModelInput(rgba, width, height, out = new Float32Array(3 * width * height)) {
  const n = width * height
  for (let p = 0, i = 0; p < n; p++, i += 4) {
    out[p] = rgba[i] / 127.5 - 1
    out[n + p] = rgba[i + 1] / 127.5 - 1
    out[2 * n + p] = rgba[i + 2] / 127.5 - 1
  }
  return out
}

/** 模型输出整理：NaN 当 0、夹在 0–1；返回 {alpha, bad}（bad = NaN 的个数，整张都是 NaN 说明模型这次没算出来） */
export function cleanAlpha(raw, out = new Float32Array(raw.length)) {
  let bad = 0
  for (let i = 0; i < raw.length; i++) {
    const v = raw[i]
    if (v !== v) { out[i] = 0; bad++ } else out[i] = v < 0 ? 0 : v > 1 ? 1 : v
  }
  return {alpha: out, bad}
}

/**
 * 时间平滑：和上一帧的蒙版做指数平滑（EMA），减少边缘闪烁。
 *  - strength：变化很小的像素，上一帧占多少（默认 0.35，轻度）
 *  - motion：单个像素变化超过这个值就当成真的在动，不平滑（不拖影）；中间线性过渡
 *  - cut：整张平均变化超过这个值当成换镜头，直接用这一帧
 * 返回新的 Float32Array（不改 prev / cur）
 */
export function smoothMatte(prev, cur, {strength = 0.35, motion = 0.25, cut = 0.2} = {}) {
  const out = new Float32Array(cur.length)
  if (!prev || prev.length !== cur.length || !(strength > 0)) { out.set(cur); return out }
  let diff = 0
  for (let i = 0; i < cur.length; i++) diff += Math.abs(cur[i] - prev[i])
  if (diff / cur.length > cut) { out.set(cur); return out }
  for (let i = 0; i < cur.length; i++) {
    const d = Math.abs(cur[i] - prev[i])
    const k = d >= motion ? 0 : strength * (1 - d / motion)
    out[i] = cur[i] * (1 - k) + prev[i] * k
  }
  return out
}

/**
 * alpha（0–1）→ 8 位灰度（0–255）。接近 0 / 1 的一点点残留压成纯黑 / 纯白（lo / hi），背景不会透出一层灰，人物不会半透明。
 * out 可传 Uint8ClampedArray(n)；rgba 为真时写成 RGBA（r=g=b=灰度，a=255），可以直接 putImageData
 */
export function matteBytes(alpha, {lo = 0.03, hi = 0.97, rgba = false, out} = {}) {
  const n = alpha.length
  const o = out || new Uint8ClampedArray(rgba ? n * 4 : n)
  const span = hi - lo
  for (let i = 0; i < n; i++) {
    const a = alpha[i]
    const v = a <= lo ? 0 : a >= hi ? 255 : Math.round((a - lo) / span * 255)
    if (rgba) { const j = i * 4; o[j] = o[j + 1] = o[j + 2] = v; o[j + 3] = 255 } else o[i] = v
  }
  return o
}

/**
 * 取帧计划：按素材帧率逐帧抠（最多每秒 30 帧、最多 1800 帧）；太长时降帧率，低于每秒 10 帧就不做（返回 error）。
 * 返回 {fps, frames, error}
 */
export function matteFps(sourceFps, seconds, {max = MATTE_MAX_FPS, maxFrames = MATTE_MAX_FRAMES, min = MATTE_MIN_FPS} = {}) {
  const s = Number(seconds) || 0
  if (!(s > 0)) return {fps: 0, frames: 0, error: '读不出视频时长。'}
  let fps = Number(sourceFps) > 0 ? Math.min(max, Number(sourceFps)) : max
  if (s * fps > maxFrames) fps = maxFrames / s
  if (fps < min) return {fps: 0, frames: 0, error: `AI 抠像最长支持 ${Math.floor(maxFrames / min / 6) / 10} 分钟的视频，请先剪短。`}
  fps = Math.round(fps * 1000) / 1000
  return {fps, frames: Math.max(1, Math.min(maxFrames, Math.ceil(s * fps - 1e-6))), error: ''}
}
