// 剪辑操作（纯函数，页面、本机服务、测试共用）。
// AI 助手不直接改时间线：模型只给「操作」，这里解析、校验、执行；页面把结果当草案给用户逐条确认。
// 片段用「C序号」指代（当前这条里从左到右 C1、C2…，一批操作里编号不变）；素材库里的片段用「M素材#块」。
//   {op:'delete', clip}                 删除
//   {op:'trim', clip, head, tail}       掐头去尾（秒）
//   {op:'split', clip, at}              在片段内 at 秒处分开
//   {op:'move', clip, where}            移动；where = {pos:'start'|'end'} 或 {pos:'before'|'after', clip}
//   {op:'insert', segment, where}       从素材库插入
//   {op:'replace', clip, segment}       换成素材库里的另一段
const r1 = x => Math.round(x * 10) / 10
const MIN = 0.3
const NAMES = {删除: 'delete', 裁剪: 'trim', 分割: 'split', 移动: 'move', 插入: 'insert', 替换: 'replace'}

function where(text) {
  const t = String(text || '')
  if (/开头|最前/.test(t)) return {pos: 'start'}
  if (/结尾|最后|末尾/.test(t)) return {pos: 'end'}
  const m = /C(\d+)/i.exec(t)
  return m ? {pos: /前/.test(t) ? 'before' : 'after', clip: 'C' + m[1]} : null
}

/**
 * 解析模型的逐行回复：
 *   理解：……
 *   删除｜C3｜原因          裁剪｜C4｜头 0.5｜尾 1｜原因      分割｜C2｜1.5｜原因
 *   移动｜C5｜C2 前｜原因    插入｜M1#12｜C3 后｜原因         替换｜C2｜M1#7｜原因
 * 有「【操作】」就只看最后一个之后的内容。看不懂的行丢掉。
 */
export function parseOps(text) {
  const t = String(text || '')
  const at = t.lastIndexOf('【操作】')
  const out = {brief: '', ops: []}
  for (const raw of (at >= 0 ? t.slice(at) : t).split(/\r?\n/)) {
    const line = raw.replace(/^[\s>*\-\d.、）)]+(?=[理删裁分移插替])/, '').trim()
    const b = /^理解\s*[:：]\s*(.+)$/.exec(line)
    if (b) { out.brief ||= b[1].trim().slice(0, 200); continue }
    const parts = line.split(/\s*[|｜]\s*/)
    const op = NAMES[parts[0]]
    if (!op) continue
    const clip = (/^C(\d+)$/i.exec(parts[1] || '') || [])[1]
    const seg = x => (/M\d+#\d+/.exec(x || '') || [])[0]
    const num = (x, re) => { const m = re.exec(x || ''); return m ? Math.max(0, Number(m[1])) : 0 }
    const reason = s => String(parts.slice(s).join('，') || '').slice(0, 80)
    if (op === 'delete' && clip) out.ops.push({op, clip: 'C' + clip, reason: reason(2)})
    else if (op === 'trim' && clip) {
      const rest = parts.slice(2).join(' ')
      const head = num(rest, /头\s*([0-9.]+)/), tail = num(rest, /尾\s*([0-9.]+)/)
      if (head || tail) out.ops.push({op, clip: 'C' + clip, head, tail, reason: reason(2).replace(/头\s*[0-9.]+\s*秒?|尾\s*[0-9.]+\s*秒?|，/g, '').trim()})
    } else if (op === 'split' && clip) {
      const v = num(parts[2], /([0-9.]+)/)
      if (v) out.ops.push({op, clip: 'C' + clip, at: v, reason: reason(3)})
    } else if (op === 'move' && clip) {
      const w = where(parts[2])
      if (w && w.clip !== 'C' + clip) out.ops.push({op, clip: 'C' + clip, where: w, reason: reason(3)})
    } else if (op === 'insert' && seg(parts[1])) {
      const w = where(parts[2])
      if (w) out.ops.push({op, segment: seg(parts[1]), where: w, reason: reason(3)})
    } else if (op === 'replace' && clip && seg(parts[2])) out.ops.push({op, clip: 'C' + clip, segment: seg(parts[2]), reason: reason(3)})
  }
  return out
}

/** 给人看的一句话 */
export function describeOp(o) {
  const w = x => !x ? '' : x.pos === 'start' ? '开头' : x.pos === 'end' ? '结尾' : x.clip + (x.pos === 'before' ? ' 前面' : ' 后面')
  if (o.op === 'delete') return `删除 ${o.clip}`
  if (o.op === 'trim') return `裁剪 ${o.clip}：` + [o.head ? `开头去掉 ${o.head} 秒` : '', o.tail ? `结尾去掉 ${o.tail} 秒` : ''].filter(Boolean).join('，')
  if (o.op === 'split') return `在 ${o.clip} 的第 ${o.at} 秒处分开`
  if (o.op === 'move') return `把 ${o.clip} 移到${w(o.where)}`
  if (o.op === 'insert') return `在${w(o.where)}插入素材 ${o.segment}`
  if (o.op === 'replace') return `把 ${o.clip} 换成素材 ${o.segment}`
  return ''
}

/**
 * 依次执行操作。segments: [{id,start,seconds}]；lookup(segmentRef) → 要放进时间线的片段数组（或 null）；limit(seg) → 这段素材最多可用的秒数。
 * 每条操作独立成败：失败的记下原因、不影响其它。返回 {segments, results:[{ok, error}]}（results 与 ops 一一对应）
 */
export function applyOps(segments, ops, {lookup = () => null} = {}) {
  let list = segments.map((s, i) => ({id: s.id, start: s.start, seconds: s.seconds, key: 'C' + (i + 1)}))
  let fresh = 0
  const find = key => list.findIndex(s => s.key === key)
  const spot = w => {
    if (!w) return -1
    if (w.pos === 'start') return 0
    if (w.pos === 'end') return list.length
    const i = find(w.clip)
    return i < 0 ? -1 : w.pos === 'before' ? i : i + 1
  }
  const bring = ref => { const parts = lookup(ref); return parts && parts.length ? parts.map(p => ({id: p.id, start: p.start || 0, seconds: p.seconds, key: 'N' + (++fresh)})) : null }
  const results = (ops || []).map(o => {
    const i = o.clip ? find(o.clip) : -1
    if (o.clip && i < 0) return {ok: false, error: `${o.clip} 不在这一条里（可能已被前面的操作删掉）`}
    if (o.op === 'delete') { list.splice(i, 1); return {ok: true} }
    if (o.op === 'trim') {
      const s = list[i], head = Math.max(0, Number(o.head) || 0), tail = Math.max(0, Number(o.tail) || 0)
      if (s.seconds - head - tail < MIN) return {ok: false, error: `${o.clip} 只有 ${s.seconds} 秒，裁不了这么多`}
      list[i] = {...s, start: r1(s.start + head), seconds: r1(s.seconds - head - tail)}
      return {ok: true}
    }
    if (o.op === 'split') {
      const s = list[i], at = r1(Number(o.at) || 0)
      if (at < MIN || s.seconds - at < MIN) return {ok: false, error: `${o.clip} 只有 ${s.seconds} 秒，不能在 ${at} 秒处分开`}
      list.splice(i, 1, {...s, seconds: at}, {...s, start: r1(s.start + at), seconds: r1(s.seconds - at), key: s.key + 'b'})
      return {ok: true}
    }
    if (o.op === 'move') {
      const [s] = list.splice(i, 1)
      const to = spot(o.where)
      if (to < 0) { list.splice(i, 0, s); return {ok: false, error: '找不到要移到的位置'} }
      list.splice(to, 0, s)
      return {ok: true}
    }
    if (o.op === 'insert') {
      const to = spot(o.where), parts = bring(o.segment)
      if (to < 0) return {ok: false, error: '找不到要插入的位置'}
      if (!parts) return {ok: false, error: `素材库里没有 ${o.segment}`}
      list.splice(to, 0, ...parts)
      return {ok: true}
    }
    if (o.op === 'replace') {
      const parts = bring(o.segment)
      if (!parts) return {ok: false, error: `素材库里没有 ${o.segment}`}
      list.splice(i, 1, ...parts)
      return {ok: true}
    }
    return {ok: false, error: '不认识的操作'}
  })
  if (!list.length && segments.length) return {segments: segments.map(s => ({...s})), results: results.map(() => ({ok: false, error: '这些操作会把整条删空，已全部放弃'}))}
  return {segments: list.map(({key, ...s}) => s), results}
}
