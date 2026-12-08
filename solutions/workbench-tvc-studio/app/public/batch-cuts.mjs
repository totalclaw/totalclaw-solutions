// 批量分剪：从一组素材（分镜视频 / 本地视频）规划出 N 条互不相同的成片。
// 纯函数、同一种子结果固定，界面与合成在 batch-cut.mjs。
//
// 每一条成片 = 若干片段 {id, start, seconds}，按顺序拼接。不同版本之间：
//   1. 优先「结构不同」：用到的素材或先后顺序不一样；
//   2. 结构组合用完时，再用「剪点不同」补足：同样的素材顺序，至少有一段的入点或长度相差 ≥ 1 秒。
// 固定开头 / 固定结尾时，第一段 / 最后一段素材不参与打乱（常用于开场钩子与品牌落版）。

export const MAX_VARIANTS = 30
export const DEFAULT_VARIANTS = 20
const STEP = 0.1
const TRIM_GAP = 1

const round = x => Math.round(x / STEP) * STEP
const fix = x => Number(round(x).toFixed(1))

/** 可复现的随机数（mulberry32） */
export function seededRandom(seed) {
  let a = (Number(seed) >>> 0) || 1
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle(list, random) {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** 把 total 秒分给各段：每段先给最短时长，余下的按随机权重分，单段不超过素材长度；取整到 0.1 秒后总长正好等于目标 */
function allocate(caps, total, minSegment, random) {
  const lows = caps.map(c => Math.min(c, minSegment))
  const lowSum = lows.reduce((a, b) => a + b, 0)
  const want = Math.max(lowSum, Math.min(total, caps.reduce((a, b) => a + b, 0)))
  const weights = caps.map(() => 0.6 + random() * 0.8)
  const out = lows.slice()
  let left = want - lowSum
  const free = new Set(caps.map((_, i) => i).filter(i => caps[i] > lows[i] + 1e-9))
  while (left > 1e-9 && free.size) {
    const sum = [...free].reduce((a, i) => a + weights[i], 0)
    let spent = 0
    for (const i of [...free]) {
      const add = Math.min(left * weights[i] / sum, caps[i] - out[i])
      out[i] += add
      spent += add
      if (out[i] >= caps[i] - 1e-9) free.delete(i)
    }
    left -= spent
    if (spent < 1e-9) break
  }
  const res = out.map((x, i) => Math.min(caps[i], fix(Math.floor(x / STEP + 1e-6) * STEP)))
  let diff = Math.round((fix(want) - res.reduce((a, b) => a + b, 0)) / STEP)
  for (let guard = 0; diff > 0 && guard < 100000; guard++) {
    const i = guard % res.length
    if (res[i] + STEP <= caps[i] + 1e-9) { res[i] = fix(res[i] + STEP); diff-- }
    else if (res.every((x, j) => x + STEP > caps[j] + 1e-9)) break
  }
  return res
}

/** 需要几段素材（按可用长度从长到短）才够凑满 total 秒 */
function minimumCount(caps, total) {
  const sorted = caps.slice().sort((a, b) => b - a)
  let sum = 0
  for (let i = 0; i < sorted.length; i++) {
    sum += sorted[i]
    if (sum >= total - 1e-9) return i + 1
  }
  return sorted.length
}

function checkOptions(clips, o) {
  if (!Array.isArray(clips) || !clips.length) throw new Error('请先准备至少一段素材视频。')
  const ids = new Set()
  for (const c of clips) {
    if (!c || typeof c.id !== 'string' || !c.id || ids.has(c.id)) throw new Error('素材编号无效。')
    if (!(Number(c.seconds) > 0)) throw new Error('素材「' + (c.label || c.id) + '」没有可用的时长。')
    ids.add(c.id)
  }
  const count = Math.floor(Number(o.count ?? DEFAULT_VARIANTS))
  if (!(count >= 1 && count <= MAX_VARIANTS)) throw new Error('分剪条数须为 1–' + MAX_VARIANTS + ' 条。')
  const minSegment = Number(o.minSegment ?? 1.5)
  if (!(minSegment >= 0.5 && minSegment <= 10)) throw new Error('每段最短时长须为 0.5–10 秒。')
  const duration = Number(o.duration)
  if (!(duration >= minSegment && duration <= 600)) throw new Error('每条时长须为 ' + minSegment + '–600 秒。')
  return { count, minSegment, duration, keepFirst: !!o.keepFirst && clips.length > 1, keepLast: !!o.keepLast && clips.length > 1, seed: o.seed ?? 1 }
}

/** 两条成片算不算「一样」：素材顺序相同，且每段入点、时长都相差不到 1 秒 */
export function sameCut(a, b) {
  return a.structure === b.structure && sameTrim(a, b)
}

function sameTrim(a, b) {
  return a.segments.every((s, i) => Math.abs(s.start - b.segments[i].start) < TRIM_GAP && Math.abs(s.seconds - b.segments[i].seconds) < TRIM_GAP)
}

/**
 * @param {{id:string,seconds:number,label?:string}[]} clips  素材（按原顺序；seconds = 可用长度）
 * @param {{count?:number,duration:number,keepFirst?:boolean,keepLast?:boolean,minSegment?:number,seed?:number}} options
 * @returns {{variants:{index:number,segments:{id:string,start:number,seconds:number}[],seconds:number,structure:string}[],
 *   structural:number,requested:number,shortBy:number,note:string}}
 */
export function planVariants(clips, options) {
  const o = checkOptions(clips, options || {})
  const random = seededRandom(o.seed)
  const head = o.keepFirst ? [clips[0]] : []
  const tail = o.keepLast ? [clips[clips.length - 1]] : []
  const pool = clips.slice(head.length, clips.length - tail.length)
  const fixedCap = [...head, ...tail].reduce((a, c) => a + c.seconds, 0)

  function candidate() {
    const order = shuffle(pool, random)
    const fixedShare = Math.min(fixedCap, o.duration * (head.length + tail.length) / Math.max(1, head.length + tail.length + pool.length))
    const rest = Math.max(0, o.duration - fixedShare)
    const caps = order.map(c => c.seconds)
    const lo = pool.length ? Math.max(1, minimumCount(caps, rest)) : 0
    // 段数上限：所有段都按最短时长算也不超过目标时长
    const room = Math.floor(o.duration / o.minSegment + 1e-9) - head.length - tail.length
    const hi = pool.length ? Math.max(lo, Math.min(pool.length, Math.max(1, room))) : 0
    const k = pool.length ? lo + Math.floor(random() * (hi - lo + 1)) : 0
    const chosen = [...head, ...order.slice(0, k), ...tail]
    const lengths = allocate(chosen.map(c => c.seconds), o.duration, o.minSegment, random)
    const segments = chosen.map((c, i) => {
      const slack = Math.max(0, c.seconds - lengths[i])
      return { id: c.id, start: fix(Math.min(slack, random() * slack)), seconds: lengths[i] }
    })
    return { segments, seconds: fix(segments.reduce((a, s) => a + s.seconds, 0)), structure: segments.map(s => s.id).join('>') }
  }

  const picked = []
  const structures = new Set()
  // 第一轮：只收结构（素材 / 顺序）没出现过的
  for (let tries = 0; tries < o.count * 60 && picked.length < o.count; tries++) {
    const c = candidate()
    if (structures.has(c.structure)) continue
    structures.add(c.structure)
    picked.push(c)
  }
  const structural = picked.length
  // 第二轮：结构用完了，用剪点不同补足
  for (let tries = 0; tries < o.count * 120 && picked.length < o.count; tries++) {
    const c = candidate()
    if (picked.some(p => p.structure === c.structure && sameTrim(p, c))) continue
    picked.push(c)
  }
  const variants = picked.map((v, i) => ({ index: i + 1, ...v }))
  const capacity = clips.reduce((a, c) => a + c.seconds, 0)
  const shortBy = capacity + 1e-9 < o.duration ? fix(o.duration - Math.min(...variants.map(v => v.seconds))) : 0
  let note = ''
  if (variants.length < o.count) note = '这组素材最多能分剪出 ' + variants.length + ' 条互不相同的成片，可添加素材或缩短每段最短时长。'
  else if (structural < variants.length) note = '素材组合只够 ' + structural + ' 种不同的镜头组合，其余 ' + (variants.length - structural) + ' 条在入点和时长上做了区分。'
  if (shortBy > 0) note += (note ? ' ' : '') + '素材总长只有 ' + fix(capacity) + ' 秒，比设定时长短，成片按素材实际长度输出。'
  return { variants, structural, requested: o.count, shortBy, note }
}

/** 清单（CSV，带 BOM，Excel 直接打开不乱码）；prefix / headers 由页面按界面语言传入，默认中文 */
export function variantsCsv(plan, labels = {}, {prefix, headers = ['成片', '时长(秒)', '片段数', '片段（素材 入点-出点）']} = {}) {
  const q = v => '"' + String(v).replace(/"/g, '""') + '"'
  const rows = [headers.map(q).join(',')]
  for (const v of plan.variants) {
    const parts = v.segments.map(s => (labels[s.id] || s.id) + ' ' + s.start.toFixed(1) + '-' + (s.start + s.seconds).toFixed(1))
    rows.push([variantFileName(v.index, prefix), v.seconds.toFixed(1), v.segments.length, parts.join(' | ')].map(q).join(','))
  }
  return '﻿' + rows.join('\r\n') + '\r\n'
}

export const variantFileName = (index, prefix = '分剪') => (prefix || '分剪') + '-' + String(index).padStart(2, '0') + '.mp4'

/** 手动改过片段后重新算总长和结构 */
export function retime(variant) {
  const segments = variant.segments.map(s => ({ id: s.id, start: fix(Math.max(0, s.start)), seconds: fix(Math.max(STEP, s.seconds)) }))
  return { ...variant, segments, seconds: fix(segments.reduce((a, s) => a + s.seconds, 0)), structure: segments.map(s => s.id).join('>') }
}

/** 重新随机某一条：换一个和其它各条都不一样的组合；找不到返回 null */
export function rerollVariant(clips, options, variants, index) {
  const others = variants.filter(v => v.index !== index)
  for (let round = 0; round < 6; round++) {
    const plan = planVariants(clips, { ...options, count: Math.min(MAX_VARIANTS, others.length + 6), seed: (Number(options.seed) || 1) * 7919 + index * 104729 + round * 15485863 })
    const fresh = plan.variants.find(v => !others.some(o => sameCut(o, v)) && !variants.some(o => o.index === index && sameCut(o, v)))
    if (fresh) return { ...fresh, index }
  }
  return null
}

