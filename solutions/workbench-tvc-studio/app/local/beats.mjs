// 音乐卡点：从单声道 PCM 估出固定速度的节拍网格（BPM + 第一拍的位置），不需要模型。
//   1. 频谱通量做起音强度曲线（512 点 FFT，帧移 256）
//   2. 自相关找周期，60–200 BPM，按 120 BPM 附近的先验加权，防止翻倍 / 减半
//   3. 在一个周期内找相位：各拍位置起音强度之和最大的那个
// 适合短视频常用的稳定节奏音乐；速度不稳或没有节奏时返回 null，由调用方退回固定时长。

const HOP = 256, WIN = 512, GAMMA = 10, CENTER = 0.5

function fft(re, im) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang)
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr
      }
    }
  }
}

/** 起音强度曲线（每 HOP 个采样一个值） */
export function onsetEnvelope(samples, sr) {
  const frames = Math.max(0, Math.floor((samples.length - WIN) / HOP) + 1)
  const env = new Float64Array(frames)
  const win = new Float64Array(WIN).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / WIN))
  const bins = WIN / 2, top = Math.min(bins, Math.round(8000 / (sr / WIN)))
  let prev = new Float64Array(bins)
  const re = new Float64Array(WIN), im = new Float64Array(WIN)
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < WIN; i++) { re[i] = samples[f * HOP + i] * win[i]; im[i] = 0 }
    fft(re, im)
    const mag = new Float64Array(bins)
    let flux = 0
    for (let k = 1; k < top; k++) {
      mag[k] = Math.log1p(GAMMA * Math.hypot(re[k], im[k]))
      const d = mag[k] - prev[k]
      if (d > 0) flux += d
    }
    env[f] = flux; prev = mag
  }
  // 减去约 0.5 秒的滑动平均，只留突起
  const w = Math.max(1, Math.round(0.25 * sr / HOP)), out = new Float64Array(frames)
  let sum = 0
  const pre = new Float64Array(frames + 1)
  for (let i = 0; i < frames; i++) { sum += env[i]; pre[i + 1] = sum }
  for (let i = 0; i < frames; i++) {
    const a = Math.max(0, i - w), b = Math.min(frames, i + w + 1)
    out[i] = Math.max(0, env[i] - (pre[b] - pre[a]) / (b - a))
  }
  return out
}

/**
 * @param {Float32Array|Float64Array} samples 单声道 PCM（-1..1）
 * @param {number} sr 采样率
 * @returns {{bpm:number, period:number, offset:number, confidence:number}|null} period / offset 单位是秒
 */
export function beatGrid(samples, sr) {
  const env = onsetEnvelope(samples, sr)
  const fps = sr / HOP
  if (env.length < fps * 4) return null                     // 不到 4 秒，估不准
  const mean = env.reduce((a, b) => a + b, 0) / env.length
  if (!(mean > 1e-6)) return null
  // 自相关前先轻微平滑（三角核，半宽 2 帧）：拍子周期不是整帧时，峰值会在相邻两帧间来回落，不平滑就会偏向整帧对齐的 2 倍周期
  const K = [1, 2, 3, 2, 1]
  const e = env.map((_, i) => { let s = 0, w = 0; for (let k = -2; k <= 2; k++) { const j = i + k; if (j >= 0 && j < env.length) { s += env[j] * K[k + 2]; w += K[k + 2] } } return s / w - mean })
  let energy = 0
  for (const v of e) energy += v * v
  if (!(energy > 0)) return null
  const minLag = Math.floor(fps * 60 / 200), maxLag = Math.ceil(fps * 60 / 60)
  const ac = new Float64Array(maxLag + 2)
  for (let lag = minLag - 1; lag <= maxLag + 1; lag++) {
    let s = 0
    for (let i = 0; i + lag < e.length; i++) s += e[i] * e[i + lag]
    ac[lag] = s / energy
  }
  // 先验：以 120 BPM 为中心、标准差 1 个八度的对数高斯，防止翻倍 / 减半
  let best = -1, bestScore = -Infinity
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (!(ac[lag] >= ac[lag - 1] && ac[lag] >= ac[lag + 1])) continue
    const bpm = 60 * fps / lag
    const prior = Math.exp(-0.5 * Math.log2(bpm / 120) ** 2)
    const score = ac[lag] * prior
    if (score > bestScore) { bestScore = score; best = lag }
  }
  if (best < 0 || ac[best] < 0.08) return null               // 没有明显的周期
  // 周期和相位一起细调：周期在 ±2% 内、相位在一个周期内，找各拍位置起音强度之和最大的组合（周期差 0.5% 在 30 秒里就会累计偏出 0.1 秒）
  const comb = (per, p) => { let s = 0, n = 0; for (let t = p; t < env.length - 1; t += per) { const i = Math.floor(t), f = t - i; s += env[i] * (1 - f) + env[i + 1] * f; n++ } return n ? s / n : 0 }
  const den = ac[best - 1] - 2 * ac[best] + ac[best + 1]
  const rough = best + (den ? (ac[best - 1] - ac[best + 1]) / (2 * den) : 0)
  let lag = rough, phase = 0, top = -Infinity
  for (let d = -20; d <= 20; d++) {
    const per = rough * (1 + d / 1000)
    for (let p = 0; p < per; p += 0.25) { const s = comb(per, p); if (s > top) { top = s; phase = p; lag = per } }
  }
  // 起音时间取峰值那一帧窗口的中点（合成节拍实测误差 ≤ 6 毫秒）
  const offset = Math.max(0, (phase * HOP + CENTER * WIN) / sr)
  const period = lag / fps
  return {bpm: Math.round(600 / period) / 10, period, offset, confidence: Math.round(ac[best] * 100) / 100}
}

/**
 * 按节拍算每张图停留多久：每 every 拍换一张，画面切换落在拍点上。
 * every 为 'auto' 时取每张不短于 0.9 秒的最小拍数（1 / 2 / 4 / 8）。
 * fade 是叠化时长：叠化的中点落在拍点上。
 * @returns {{durations:number[], every:number, seconds:number}}
 */
export function beatDurations(grid, count, every = 'auto', fade = 0) {
  const k = every === 'auto' ? [1, 2, 4, 8].find(n => n * grid.period >= 0.9) || 8 : Math.max(1, Math.min(8, Math.round(Number(every)) || 1))
  const step = k * grid.period
  // 第一张从 0 开始，到第一个落在「offset + step」处的拍点为止
  const bounds = Array.from({length: count}, (_, i) => grid.offset + (i + 1) * step)
  const durations = bounds.map((b, i) => b - (i ? bounds[i - 1] : 0))
  if (fade > 0 && count > 1) durations[0] -= fade / 2
  const seconds = durations.reduce((a, b) => a + b, 0) + (count > 1 ? fade : 0)
  return {durations: durations.map(d => Math.round(d * 1000) / 1000), every: k, seconds: Math.round(seconds * 1000) / 1000}
}
