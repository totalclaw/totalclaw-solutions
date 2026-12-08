// 跟随人脸的智能裁剪：纯函数（页面和本机服务共用，单测直接调用）
//   decodeUltraFace  UltraFace 输出（scores [N,2]、boxes [N,4]，boxes 已是 0–1 的左上右下坐标）→ 人脸框，含 NMS
//   pickMain         一帧里挑主角：面积大、离上一帧位置近的优先
//   smoothTrack      逐帧人脸中心 → 平滑后的裁剪轨迹（死区 + 正反两遍指数平滑；没脸时停在原处；换镜头处直接跳过去）
//   simplifyTrack    去掉可以由前后两点直线插值得到的点，最多 600 个
//   normalizeTrack   本机服务收到的轨迹：校验、排序、去重、限长
//   cropXExpr        轨迹 → ffmpeg crop 的 x 表达式（分段线性插值，夹在画面内）

export const MAX_TRACK = 600

/** 两个框的交并比 */
function iou(a, b) {
  const w = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1), h = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
  if (w <= 0 || h <= 0) return 0
  const inter = w * h
  return inter / ((a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter)
}

/** 非极大值抑制：按分数从高到低，和已保留的框重叠超过 iouLimit 的丢掉 */
export function nms(boxes, iouLimit = 0.3, max = 50) {
  const out = []
  for (const b of [...boxes].sort((x, y) => y.score - x.score)) {
    if (out.every(k => iou(k, b) <= iouLimit)) out.push(b)
    if (out.length >= max) break
  }
  return out
}

/**
 * UltraFace（version-RFB-320.onnx）输出解码：scores 每个候选两个数（背景, 人脸），boxes 每个候选 x1 y1 x2 y2（0–1）。
 * 返回 [{x1,y1,x2,y2,score}]（0–1，已夹在画面内），按分数从高到低。
 */
export function decodeUltraFace(scores, boxes, {threshold = 0.7, iou: iouLimit = 0.3, minSize = 0.01} = {}) {
  const n = Math.min(Math.floor(scores.length / 2), Math.floor(boxes.length / 4))
  const found = []
  const c = v => Math.max(0, Math.min(1, v))
  for (let i = 0; i < n; i++) {
    const score = scores[i * 2 + 1]
    if (!(score > threshold)) continue
    const x1 = c(boxes[i * 4]), y1 = c(boxes[i * 4 + 1]), x2 = c(boxes[i * 4 + 2]), y2 = c(boxes[i * 4 + 3])
    if (x2 - x1 < minSize || y2 - y1 < minSize) continue
    found.push({x1, y1, x2, y2, score})
  }
  return nms(found, iouLimit)
}

/** 主角：面积 × 分数，有上一帧位置时离得越远越减分（最多减到两成），避免两个人时来回跳 */
export function pickMain(faces, prevX) {
  let best = null, bestScore = -1
  for (const f of faces || []) {
    const cx = (f.x1 + f.x2) / 2
    let s = (f.x2 - f.x1) * (f.y2 - f.y1) * (f.score ?? 1)
    if (Number.isFinite(prevX)) s *= 1 - Math.min(0.8, Math.abs(cx - prevX) * 1.5)
    if (s > bestScore) { bestScore = s; best = f }
  }
  return best ? {x: (best.x1 + best.x2) / 2, y: (best.y1 + best.y2) / 2, w: best.x2 - best.x1, h: best.y2 - best.y1} : null
}

const r4 = v => Math.round(v * 10000) / 10000

/**
 * 逐帧采样 [{t, x}]（x 为 0–1，没检测到人脸时为 null）→ 平滑轨迹 [{t, x}]。
 * cuts：换镜头的时间点（秒）。每个镜头单独平滑：镜头开头没脸时先用这个镜头里第一次出现的位置；整个镜头都没脸就用 fallback。
 * deadZone：人脸在这个范围内晃动不跟（画面不抖）；alpha：每个采样点向目标靠近的比例。
 */
export function smoothTrack(samples, {cuts = [], deadZone = 0.04, alpha = 0.35, fallback = 0.5} = {}) {
  const list = (samples || []).filter(s => Number.isFinite(s?.t)).sort((a, b) => a.t - b.t)
  if (!list.length) return []
  const marks = [...new Set((cuts || []).filter(Number.isFinite))].sort((a, b) => a - b)
  // 按换镜头时间分组
  const shots = []
  let shot = [], next = 0
  for (const s of list) {
    let crossed = false
    while (next < marks.length && s.t >= marks[next]) { next++; crossed = true }
    if (crossed && shot.length) { shots.push(shot); shot = [] }
    shot.push(s)
  }
  if (shot.length) shots.push(shot)
  const out = []
  for (const g of shots) {
    // 正着、倒着各平滑一遍再取平均（整段视频都在手里，不用只看过去）：位置不滞后，人还没走远裁剪框就开始跟
    const pass = list => {
      const first = list.find(s => Number.isFinite(s.x))
      let cur = first ? first.x : fallback
      return list.map(s => {
        if (Number.isFinite(s.x)) {
          const d = s.x - cur
          // 死区：小幅晃动不跟；出了死区再按比例靠过去（只追超出死区的那部分）
          if (Math.abs(d) > deadZone) cur += alpha * (d - Math.sign(d) * deadZone)
        }
        return cur
      })
    }
    const fwd = pass(g), back = pass([...g].reverse()).reverse()
    const start = out.length
    g.forEach((s, i) => out.push({t: s.t, x: r4(Math.max(0, Math.min(1, (fwd[i] + back[i]) / 2)))}))
    // 换镜头：前一镜头最后的位置保持到切点前一瞬，切点处直接换到新位置（不在两个镜头之间滑过去）
    if (start > 0) {
      const prev = out[start - 1], cut = marks.find(m => m > prev.t && m <= g[0].t) ?? g[0].t
      out.splice(start, 0, {t: r4(Math.max(prev.t, cut - 0.001)), x: prev.x}, {t: r4(cut), x: out[start].x})
    }
  }
  return dedupe(out)
}

function dedupe(track) {
  const out = []
  for (const p of track) {
    if (out.length && p.t <= out[out.length - 1].t) { if (p.t === out[out.length - 1].t) out[out.length - 1] = p; continue }
    out.push(p)
  }
  return out
}

/** 去掉可由前后两点直线插值得到的点（误差不超过 epsilon），再限到 max 个（均匀抽，保留首尾） */
export function simplifyTrack(track, {epsilon = 0.004, max = MAX_TRACK} = {}) {
  const pts = track || []
  if (pts.length <= 2) return pts.slice()
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    let worst = -1, at = -1
    for (let i = a + 1; i < b; i++) {
      const k = (pts[i].t - pts[a].t) / ((pts[b].t - pts[a].t) || 1)
      const d = Math.abs(pts[i].x - (pts[a].x + (pts[b].x - pts[a].x) * k))
      if (d > worst) { worst = d; at = i }
    }
    if (worst > epsilon) { keep[at] = 1; stack.push([a, at], [at, b]) }
  }
  let out = pts.filter((_, i) => keep[i])
  if (out.length > max) {
    const step = (out.length - 1) / (max - 1)
    out = Array.from({length: max}, (_, i) => out[Math.round(i * step)])
  }
  return out
}

/** 本机服务收到的轨迹：只收有限数字，t 夹在 [0, duration]，x 夹在 [0,1]；按时间排序去重，最多 MAX_TRACK 个点。无效返回 null */
export function normalizeTrack(raw, duration = Infinity) {
  if (!Array.isArray(raw) || !raw.length) return null
  const list = raw.slice(0, 20000).map(p => ({t: Number(p?.t), x: Number(p?.x)}))
    .filter(p => Number.isFinite(p.t) && Number.isFinite(p.x) && p.t >= 0)
    .map(p => ({t: r4(Math.min(p.t, Number.isFinite(duration) ? duration : p.t)), x: r4(Math.max(0, Math.min(1, p.x)))}))
    .sort((a, b) => a.t - b.t)
  const out = dedupe(list)
  if (!out.length) return null
  return out.length > MAX_TRACK ? simplifyTrack(out, {epsilon: 0.002}) : out
}

const n = v => String(Math.round(v * 10000) / 10000)
/**
 * 轨迹 → ffmpeg crop 滤镜 x 表达式：人脸中心 F(t)（0–1，分段线性）放到裁剪框中间，再夹在 [0, iw-ow]。
 * ffmpeg 表达式的嵌套深度有上限（平铺相加超过约 90 项就解析失败），所以按时间二分成 if 树：600 个点也只嵌套 10 层左右，
 * 每帧只比较十来次。表达式里有逗号，放进滤镜时要用单引号括起来。
 */
export function cropXExpr(track) {
  const pts = normalizeTrack(track)
  if (!pts) return '(iw-ow)/2'
  let f
  if (pts.length === 1) f = n(pts[0].x)
  else {
    const piece = i => {
      const a = pts[i], b = pts[i + 1]
      const slope = Math.round((b.x - a.x) / (b.t - a.t) * 1e6) / 1e6
      return slope === 0 ? n(a.x) : `${n(a.x)}+(t-${n(a.t)})*${String(slope)}`
    }
    // 第 lo..hi 段（第 i 段是 pts[i] 到 pts[i+1]）
    const tree = (lo, hi) => {
      if (lo === hi) return piece(lo)
      const mid = (lo + hi + 1) >> 1
      return `if(lt(t,${n(pts[mid].t)}),${tree(lo, mid - 1)},${tree(mid, hi)})`
    }
    const last = pts[pts.length - 1]
    f = `if(lt(t,${n(pts[0].t)}),${n(pts[0].x)},if(gte(t,${n(last.t)}),${n(last.x)},${tree(0, pts.length - 2)}))`
  }
  return `clip((${f})*iw-ow/2,0,iw-ow)`
}
