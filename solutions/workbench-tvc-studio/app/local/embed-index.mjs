// 素材语义搜索的本机索引：浏览器算好的画面向量（每段缩略图一个）存在「素材库/<id>/embed-<模型>.json」，
// 用 float16 + base64 存（512 维一段约 1 KB），素材删除时随目录一起删；素材重新分析后片段变了，索引按 analysis.at 判断过期。
// 接口挂在 /api/search/*（POST JSON，鉴权由 server.mjs 统一处理）：
//   status       {ids?, model}                     → {items:[{id, name, segments, analyzed, indexed, stale}]}
//   put          {id, model, dim, vectors:[{n|t, v}], replace?} → {count}
//   query        {vector, model, ids?, topK?}      → {results:[{id, name, n, start, end, text, score, thumb}], searched, missing}
//   embed-online {texts?, images?, shots?:[{id,n}], model?, probe?} → {model, dim, vectors}
//     在线向量：转给 qiye-app 主进程 /media/embed（火山方舟多模态向量，密钥只在主进程里）
import {mkdir, readFile, rename, writeFile} from 'node:fs/promises'
import {join} from 'node:path'

const MAX_BODY = 24 * 1024 * 1024
const MAX_DIM = 4096
const validId = id => /^[a-z0-9]{16}$/.test(String(id || ''))
/** 模型名 → 文件名里用的一段（chinese-clip、ark-doubao-embedding-vision-251215） */
export const modelSlug = m => String(m || '').toLowerCase().replace(/[^a-z0-9.-]+/g, '_').replace(/^[._]+/, '').slice(0, 80)

const fail = (message, status = 400) => Object.assign(new Error(message), {status})
function json(res, body, status = 200) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'})
  res.end(JSON.stringify(body))
}
async function readJson(req) {
  let size = 0
  const chunks = []
  for await (const c of req) { size += c.length; if (size > MAX_BODY) throw fail('请求内容过大。', 413); chunks.push(c) }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { throw fail('请求不是有效的 JSON。') }
}

// ── float16 编解码（Node 22 还没有 Float16Array） ──
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer)
export function toHalf(x) {
  f32[0] = x
  const b = u32[0], sign = (b >>> 16) & 0x8000
  let exp = ((b >>> 23) & 0xff) - 127 + 15, man = b & 0x7fffff
  if (((b >>> 23) & 0xff) === 0xff) return sign | 0x7c00 | (man ? 0x200 : 0)
  if (exp >= 0x1f) return sign | 0x7c00
  if (exp <= 0) {
    if (exp < -10) return sign
    man |= 0x800000
    const shift = 14 - exp
    let h = man >> shift
    if ((man >> (shift - 1)) & 1) h += 1
    return sign | h
  }
  let h = sign | (exp << 10) | (man >> 13)
  if (man & 0x1000) h += 1   // 四舍五入（进位到指数也正确）
  return h
}
export function fromHalf(h) {
  const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 0x1f, m = h & 0x3ff
  if (e === 0) return s * m * 2 ** -24
  if (e === 0x1f) return m ? NaN : s * Infinity
  return s * (1 + m / 1024) * 2 ** (e - 15)
}
export function encodeVec(v) {
  const u = new Uint16Array(v.length)
  for (let i = 0; i < v.length; i++) u[i] = toHalf(v[i])
  return Buffer.from(u.buffer).toString('base64')
}
export function decodeVec(b64) {
  const buf = Buffer.from(String(b64 || ''), 'base64')
  const u = new Uint16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length - buf.length % 2))
  const out = new Float32Array(u.length)
  for (let i = 0; i < u.length; i++) out[i] = fromHalf(u[i])
  return out
}

export function normalize(v) {
  let s = 0
  for (const x of v) s += x * x
  const k = s > 0 ? 1 / Math.sqrt(s) : 0
  return Float32Array.from(v, x => x * k)
}
export function dot(a, b) {
  let s = 0
  const n = Math.min(a.length, b.length)
  for (let i = 0; i < n; i++) s += a[i] * b[i]
  return s
}

/**
 * 余弦 top-K：entries = [{id, n, v}]（v 已归一化），同一段有多帧时取最高分；
 * 返回 [{id, n, score}]，分数从高到低。
 */
export function topShots(entries, query, topK = 30) {
  const q = normalize(query)
  const best = new Map()
  for (const e of entries) {
    if (!e.v || e.v.length !== q.length) continue
    const score = dot(e.v, q), key = e.id + '~' + e.n
    const cur = best.get(key)
    if (!cur || score > cur.score) best.set(key, {id: e.id, n: e.n, score})
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, Math.max(1, Math.min(200, Number(topK) || 30)))
}

/** 时间点 → 所在片段编号 */
export const segmentAt = (segments, t) => (segments.find(s => t >= s.start && t < s.end) || segments.at(-1))?.n

export function createEmbedIndex({root, library, hostWriter = '', token = process.env.FRAME_WRITER_TOKEN || '', fetch: http = globalThis.fetch}) {
  const file = (id, model) => join(root, id, `embed-${modelSlug(model)}.json`)
  const items = async ids => {
    if (Array.isArray(ids) && ids.length) {
      const out = []
      for (const id of ids.slice(0, 500)) { if (validId(id)) { try { out.push(await library.load(id)) } catch { /* 已删除 */ } } }
      return out
    }
    return library.list()
  }
  async function readIndex(id, model) {
    try { return JSON.parse(await readFile(file(id, model), 'utf8')) } catch { return null }
  }
  const sigOf = item => Number(item.analysis?.at) || 0
  const segmentsOf = item => item.analysis?.state === 'done' ? item.analysis.segments || [] : []

  async function status({ids, model}) {
    if (!model) throw fail('缺少模型。')
    const out = []
    for (const it of await items(ids)) {
      const segs = segmentsOf(it)
      const idx = await readIndex(it.id, model)
      const stale = !!idx && idx.sig !== sigOf(it)
      const indexed = idx && !stale ? new Set((idx.entries || []).map(e => e.n)).size : 0
      out.push({id: it.id, name: it.name, segments: segs.length, analyzed: segs.length > 0, indexed, stale, complete: segs.length > 0 && indexed >= segs.length})
    }
    return {model, items: out}
  }

  async function put({id, model, dim, vectors, replace}) {
    if (!model || !modelSlug(model)) throw fail('缺少模型。')
    const item = await library.load(id)
    const segs = segmentsOf(item)
    if (!segs.length) throw fail('这条素材还没分析完，不能建索引。')
    dim = Number(dim)
    if (!Number.isInteger(dim) || dim < 2 || dim > MAX_DIM) throw fail('向量维度无效。')
    if (!Array.isArray(vectors) || !vectors.length || vectors.length > 2000) throw fail('缺少向量。')
    const known = new Set(segs.map(s => s.n))
    let idx = replace ? null : await readIndex(item.id, model)
    if (idx && (idx.sig !== sigOf(item) || idx.dim !== dim)) idx = null
    const entries = new Map((idx?.entries || []).map(e => [e.n + '@' + (e.t ?? ''), e]))
    for (const x of vectors) {
      if (!Array.isArray(x?.v) || x.v.length !== dim || !x.v.every(Number.isFinite)) throw fail('向量格式无效。')
      const t = x.t == null ? null : Number(x.t)
      const n = x.n != null ? Number(x.n) : Number.isFinite(t) ? segmentAt(segs, t) : NaN
      if (!known.has(n)) continue
      const e = {n, ...(Number.isFinite(t) ? {t: Math.round(t * 100) / 100} : {}), v: encodeVec(normalize(x.v))}
      entries.set(n + '@' + (e.t ?? ''), e)
    }
    const data = {model: String(model).slice(0, 120), dim, sig: sigOf(item), at: Date.now(), entries: [...entries.values()].sort((a, b) => a.n - b.n || (a.t ?? 0) - (b.t ?? 0))}
    const target = file(item.id, model)
    await mkdir(join(root, item.id), {recursive: true})
    await writeFile(target + '.part', JSON.stringify(data))
    await rename(target + '.part', target)
    return {count: data.entries.length}
  }

  async function thumbData(id, n) {
    try { return 'data:image/jpeg;base64,' + (await readFile(join(root, id, 'thumbs', Number(n) + '.jpg'))).toString('base64') } catch { return '' }
  }

  async function query({vector, model, ids, topK = 30, thumbs = true}) {
    if (!model) throw fail('缺少模型。')
    if (!Array.isArray(vector) || vector.length < 2 || vector.length > MAX_DIM || !vector.every(Number.isFinite)) throw fail('查询向量无效。')
    const all = await items(ids)
    const byId = new Map(), entries = [], missing = []
    for (const it of all) {
      const segs = segmentsOf(it)
      if (!segs.length) continue
      const idx = await readIndex(it.id, model)
      if (!idx || idx.sig !== sigOf(it) || idx.dim !== vector.length) { missing.push(it.id); continue }
      byId.set(it.id, it)
      for (const e of idx.entries || []) entries.push({id: it.id, n: e.n, v: decodeVec(e.v)})
    }
    const top = topShots(entries, vector, topK)
    const results = []
    for (const r of top) {
      const it = byId.get(r.id), s = segmentsOf(it).find(x => x.n === r.n)
      if (!s) continue
      results.push({id: r.id, name: it.name, n: r.n, start: s.start, end: s.end, text: s.text || '', score: Math.round(r.score * 1e4) / 1e4, ...(thumbs ? {thumb: await thumbData(r.id, r.n)} : {})})
    }
    return {model, results, searched: byId.size, missing}
  }

  /** 在线向量：本机服务不碰密钥，只把文字 / 图片（data URL）转给主进程 */
  async function embedOnline(body) {
    if (!hostWriter) {
      if (body.probe) return {ready: false, model: String(body.model || ''), message: '在线向量模型只能在 qiye-app 里打开时使用（密钥在 qiye-app 的系统设置里）。'}
      throw fail('只有在 qiye-app 里打开时才能用在线向量模型。', 501)
    }
    const texts = (Array.isArray(body.texts) ? body.texts : []).map(t => String(t || '').slice(0, 2000)).filter(Boolean)
    const images = (Array.isArray(body.images) ? body.images : []).filter(u => /^data:image\/(png|jpe?g|webp);base64,/.test(String(u || '')))
    for (const s of Array.isArray(body.shots) ? body.shots : []) {
      if (!validId(s?.id)) continue
      const d = await thumbData(s.id, s.n)
      if (d) images.push(d)
    }
    if (!body.probe && !texts.length && !images.length) throw fail('没有要向量化的文字或图片。')
    if (texts.length + images.length > 16) throw fail('一次最多 16 条。')
    let r
    try {
      r = await http(hostWriter + '/media/embed', {method: 'POST', headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
        body: JSON.stringify({model: String(body.model || ''), texts, images, probe: !!body.probe}), signal: AbortSignal.timeout(120000)})
    } catch { throw fail('无法联系 qiye-app 的在线向量服务。', 502) }
    const data = await r.json().catch(() => null)
    if (r.status === 404 && body.probe) return {ready: false, model: String(body.model || ''), message: '当前 qiye-app 版本不提供在线向量模型。'}
    if (!r.ok || !data) throw fail(data?.error?.message || '在线向量模型没有返回结果。', r.status >= 400 && r.status < 500 ? r.status : 502)
    return data
  }

  async function handle(req, res, url) {
    const path = url.pathname.slice('/api/search/'.length)
    try {
      const body = await readJson(req)
      if (path === 'status') return json(res, await status(body))
      if (path === 'put') return json(res, await put(body))
      if (path === 'query') return json(res, await query(body))
      if (path === 'embed-online') return json(res, await embedOnline(body))
      return json(res, {error: '未知接口。'}, 404)
    } catch (e) {
      if (res.headersSent) { res.destroy(); return }
      return json(res, {error: e.status ? e.message : '语义搜索没有完成操作。'}, e.status || 500)
    }
  }
  return {handle, status, put, query, embedOnline}
}

const cache = new Map()
/** server.mjs 的入口：按工作目录复用一个索引实例 */
export async function handleSearch(req, res, url, {work, hostWriter, library}) {
  let idx = cache.get(work)
  if (!idx) { idx = createEmbedIndex({root: join(work, '素材库'), library, hostWriter}); cache.set(work, idx) }
  return idx.handle(req, res, url)
}
