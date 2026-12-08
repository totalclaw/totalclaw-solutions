// 把一段长视频切成「句子级」片段：在旁白停顿处和镜头切换处下刀，太短的并到邻段，太长的再切开。
// 纯函数，服务端（ffmpeg 检测结果）和测试共用。时间单位：秒，保留 0.01。

const r2 = x => Math.round(x * 100) / 100

/**
 * @param {{duration:number, scenes?:number[], silences?:{start:number,end:number}[], minLen?:number, maxLen?:number}} o
 *   scenes：镜头切换时间点；silences：静音区间（旁白停顿）
 * @returns {{start:number,end:number,cut:'start'|'scene'|'pause'|'split'}[]}
 */
export function splitSegments(o) {
  const duration = Number(o.duration)
  if (!(duration > 0)) return []
  const minLen = Number(o.minLen) > 0 ? Number(o.minLen) : 1.2
  const maxLen = Math.max(minLen * 2, Number(o.maxLen) > 0 ? Number(o.maxLen) : 8)
  // 候选切点：停顿取中点（离开头/结尾太近的停顿不算），镜头切换取原值
  const points = []
  for (const s of o.silences || []) {
    const a = Math.max(0, Number(s.start)), b = Math.min(duration, Number(s.end))
    if (!(b > a)) continue
    points.push({ at: r2((a + b) / 2), kind: 'pause' })
  }
  for (const t of o.scenes || []) if (t > 0 && t < duration) points.push({ at: r2(t), kind: 'scene' })
  points.sort((x, y) => x.at - y.at)
  // 同一处的停顿和镜头切换（相距 < 0.4 秒）只留一个，镜头切换优先（画面跳变处下刀更自然）
  const merged = []
  for (const p of points) {
    const last = merged.at(-1)
    if (last && p.at - last.at < 0.4) { if (p.kind === 'scene') merged[merged.length - 1] = p; continue }
    merged.push(p)
  }
  let segs = []
  let start = 0, cut = 'start'
  for (const p of merged) {
    if (p.at - start < minLen || duration - p.at < minLen) continue
    segs.push({ start, end: p.at, cut })
    start = p.at; cut = p.kind
  }
  segs.push({ start, end: r2(duration), cut })
  // 太长的段：均匀切开（尽量不超过 maxLen）
  const out = []
  for (const s of segs) {
    const len = s.end - s.start
    const n = Math.ceil(len / maxLen - 1e-9)
    if (n <= 1) { out.push(s); continue }
    for (let i = 0; i < n; i++) out.push({ start: r2(s.start + len * i / n), end: r2(s.start + len * (i + 1) / n), cut: i ? 'split' : s.cut })
  }
  return out.map(s => ({ start: r2(s.start), end: r2(s.end), cut: s.cut }))
}

/** 解析 ffmpeg showinfo 输出里的 pts_time（镜头切换） */
export function parseScenes(log) {
  return [...String(log).matchAll(/pts_time:([0-9.]+)/g)].map(m => Number(m[1])).filter(Number.isFinite)
}

/** 解析 ffmpeg silencedetect 输出 */
export function parseSilences(log) {
  const out = []
  let start = null
  for (const line of String(log).split(/\r?\n/)) {
    const a = /silence_start:\s*(-?[0-9.]+)/.exec(line)
    if (a) { start = Math.max(0, Number(a[1])); continue }
    const b = /silence_end:\s*([0-9.]+)/.exec(line)
    if (b && start != null) { out.push({ start, end: Number(b[1]) }); start = null }
  }
  return out
}
