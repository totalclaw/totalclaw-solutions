// 「我的项目」的本机备份：项目草稿以前只存在页面的浏览器存储（IndexedDB）里，而浏览器存储按「页面地址 + 外层页面地址」分开——
// 工作台在开发版（外层 http://localhost）和安装版（外层 file://）里打开、或本机服务换了端口，都是另一份空存储，做过的项目就「丢了」。
// 这里把每个项目的记录存一份到工作目录：<data>/project-store/<项目编号>.json，内容是
//   {project, media:{<媒体键>:{rel,type,size}}, savedAt}
// 媒体文件本身就是项目文件夹里那份副本（project-folders.mjs 写的），这里只记「哪个键对应哪个文件」，取回时按键还原进浏览器存储。
// 记录里大的图片（Blob、data: 网址，例如资产图、参考照片）另存成 <data>/project-store/<项目编号>.parts/<sha256>，记录里只留引用：
// 每个文件只传一次，之后的保存只传记录本身。
// 删除的项目留一个标记 {id, deleted:true}，别的窗口 / 另一份浏览器存储里的旧副本不会再把它写回来。
import {mkdir, readFile, readdir, rm, stat} from 'node:fs/promises'
import {createReadStream, createWriteStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {join, resolve, relative, isAbsolute} from 'node:path'
import {Transform} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {replaceFile, writeFileAtomic} from './atomic-file.mjs'

const ID = /^[A-Za-z0-9_-]{1,80}$/
const MAX_RECORD = 64 << 20
const MAX_PART = 1 << 30
const HASH = /^[a-f0-9]{64}$/
// 没被记录引用的大文件过这么久才清掉：另一次保存可能刚传完、记录还没写
const PRUNE_AFTER = 60 * 60 * 1000
/** 记录里引用到的大文件哈希 */
export function partRefs(value, out = new Set()) {
  if (Array.isArray(value)) for (const v of value) partRefs(v, out)
  else if (value && typeof value === 'object') {
    if (typeof value.$tvcPart === 'string' && HASH.test(value.$tvcPart)) out.add(value.$tvcPart)
    else for (const v of Object.values(value)) partRefs(v, out)
  }
  return out
}
const inside = (parent, child) => { const r = relative(resolve(parent), resolve(child)); return !!r && !r.startsWith('..') && !isAbsolute(r) }
const fail = (message, status = 400) => Object.assign(new Error(message), {status})

/**
 * @param {{data:string, folders:{folder:(id:string,name?:string)=>Promise<string>}}} o
 */
export function projectStore(o) {
  const dir = join(o.data, 'project-store')
  const file = id => { if (!ID.test(String(id || ''))) throw fail('项目编号无效。'); return join(dir, id + '.json') }
  // 同一个项目的读改写排队，媒体登记和记录保存不会互相覆盖
  const queues = new Map()
  function locked(id, fn) {
    const prev = queues.get(id) || Promise.resolve()
    const run = prev.then(fn, fn)
    const tail = run.catch(() => {})
    queues.set(id, tail)
    tail.then(() => { if (queues.get(id) === tail) queues.delete(id) })
    return run
  }
  const partsDir = id => { file(id); return join(dir, id + '.parts') }
  const partFile = (id, hash) => { if (!HASH.test(String(hash || ''))) throw fail('文件编号无效。'); return join(partsDir(id), hash) }
  async function load(id) { try { return JSON.parse(await readFile(file(id), 'utf8')) } catch { return null } }
  async function store(id, rec) { await mkdir(dir, {recursive: true}); await writeFileAtomic(file(id), JSON.stringify(rec)) }

  /** 保存项目记录：比已存的旧才写；已删除的不写回 */
  const put = project => {
    const id = String(project?.id || '')
    file(id)
    return locked(id, async () => {
      const rec = await load(id)
      if (rec?.deleted) return {deleted: true}
      const updated = Number(project.updated) || 0
      if (rec?.project && (Number(rec.project.updated) || 0) > updated) return {stale: true}
      const refs = partRefs(project)
      for (const h of refs) if (!(await stat(partFile(id, h)).catch(() => null))) throw fail('项目里的图片还没传完，请稍后再保存。', 409)
      await store(id, {project, media: rec?.media || {}, savedAt: Date.now()})
      await prune(id, refs)
      return {saved: true}
    })
  }
  /** 清掉记录不再引用、且放了一阵子的大文件 */
  async function prune(id, refs) {
    let names = []
    try { names = await readdir(partsDir(id)) } catch { return }
    for (const n of names) {
      if (refs.has(n)) continue
      const path = join(partsDir(id), n)
      const s = await stat(path).catch(() => null)
      if (s && Date.now() - s.mtimeMs > PRUNE_AFTER) await rm(path, {force: true}).catch(() => {})
    }
  }
  /** 这些大文件里备份还没有的 */
  async function missingParts(id, hashes) {
    const out = []
    for (const h of Array.isArray(hashes) ? hashes.slice(0, 5000) : []) if (!(await stat(partFile(id, h)).catch(() => null))) out.push(h)
    return out
  }
  /** 收一个大文件（请求体就是内容），校验内容哈希和文件名一致才留下 */
  async function putPart(req, id, hash) {
    const target = partFile(id, hash)
    if (await stat(target).catch(() => null)) { req.resume(); return {existed: true} }
    await mkdir(partsDir(id), {recursive: true})
    const part = `${target}.${process.pid}.${Date.now()}.part`
    const sha = createHash('sha256')
    let size = 0
    const tap = new Transform({transform(c, _e, cb) { size += c.length; if (size > MAX_PART) return cb(fail('文件太大。', 413)); sha.update(c); cb(null, c) }})
    try {
      await pipeline(req, tap, createWriteStream(part))
      if (sha.digest('hex') !== hash) throw fail('文件内容和编号对不上，没有保存。')
      await replaceFile(part, target)
    } catch (e) { await rm(part, {force: true}).catch(() => {}); throw e }
    return {saved: true}
  }
  async function partPath(id, hash) {
    const path = partFile(String(id), hash)
    const s = await stat(path).catch(() => null)
    if (!s?.isFile()) throw fail('备份里找不到这张图片。', 404)
    return {path, size: s.size}
  }
  /** 项目文件夹里写好（或已有）一个媒体文件后登记：键 → 文件夹里的相对路径 */
  const noteMedia = (id, key, rel, type, size) => locked(id, async () => {
    const rec = await load(id)
    if (rec?.deleted) return
    const media = rec?.media || {}
    const prev = media[key]
    if (prev && prev.rel === rel && prev.size === Number(size)) return
    media[key] = {rel, type: String(type || ''), size: Number(size) || 0}
    await store(id, {...(rec || {}), media, savedAt: Date.now()})
  })
  const remove = id => { file(id); return locked(id, async () => { await store(id, {id, deleted: true, at: Date.now()}); await rm(partsDir(id), {recursive: true, force: true}) }) }

  async function list() {
    let names = []
    try { names = await readdir(dir) } catch { return [] }
    const out = []
    for (const n of names) {
      if (!n.endsWith('.json')) continue
      const id = n.slice(0, -5)
      if (!ID.test(id)) continue
      const rec = await load(id)
      if (!rec) continue
      if (rec.deleted) out.push({id, deleted: true})
      else if (rec.project) out.push({id, updated: Number(rec.project.updated) || 0, media: Object.keys(rec.media || {}).length})
    }
    return out
  }
  async function get(id) {
    const rec = await load(String(id))
    if (!rec || rec.deleted || !rec.project) return null
    return {project: rec.project, media: Object.entries(rec.media || {}).map(([key, m]) => ({key, type: m.type, size: m.size}))}
  }
  /** 媒体文件的位置：只认登记过的键，且必须在这个项目的文件夹里 */
  async function mediaPath(id, key) {
    const rec = await load(String(id))
    const m = rec?.media?.[key]
    if (!m || !String(key).startsWith(id + '/')) throw fail('没有这个文件。', 404)
    const root = await o.folders.folder(id, rec.project ? rec.project.name || '' : '')
    const path = join(root, m.rel)
    if (!inside(root, path)) throw fail('没有这个文件。', 404)
    const s = await stat(path).catch(() => null)
    if (!s?.isFile()) throw fail('项目文件夹里找不到这个文件（可能被移走了）。', 404)
    return {path, type: m.type, size: s.size}
  }
  return {put, noteMedia, remove, list, get, mediaPath, missingParts, putPart, partPath}
}

async function readBody(req, max) {
  const chunks = []; let size = 0
  for await (const c of req) { size += c.length; if (size > max) throw fail('项目太大，无法备份。', 413); chunks.push(c) }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { throw fail('请求不是有效的 JSON。') }
}

/** /api/project-store/*：put、list、get、media（回文件内容）、delete；大文件：parts（问缺哪些）、part（上传，内容在请求体）、part-get */
export async function handleProjectStore(req, res, url, s) {
  const send = (code, data) => { if (res.headersSent) return; res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}); res.end(JSON.stringify(data)) }
  try {
    const action = url.pathname.slice('/api/project-store/'.length)
    if (action === 'part') return send(200, await s.putPart(req, String(url.searchParams.get('id') || ''), String(url.searchParams.get('hash') || '')))
    const body = await readBody(req, action === 'put' ? MAX_RECORD : 1 << 20)
    if (action === 'put') return send(200, await s.put(body.project))
    if (action === 'list') return send(200, {projects: await s.list()})
    if (action === 'get') return send(200, (await s.get(String(body.id || ''))) || {missing: true})
    if (action === 'delete') { await s.remove(String(body.id || '')); return send(200, {deleted: true}) }
    if (action === 'parts') return send(200, {missing: await s.missingParts(String(body.id || ''), body.hashes)})
    if (action === 'part-get') {
      const m = await s.partPath(String(body.id || ''), String(body.hash || ''))
      res.writeHead(200, {'Content-Type': 'application/octet-stream', 'Content-Length': m.size, 'Cache-Control': 'no-store'})
      createReadStream(m.path).pipe(res)
      return
    }
    if (action === 'media') {
      const m = await s.mediaPath(String(body.id || ''), String(body.key || ''))
      res.writeHead(200, {'Content-Type': m.type || 'application/octet-stream', 'Content-Length': m.size, 'Cache-Control': 'no-store'})
      createReadStream(m.path).pipe(res)
      return
    }
    send(404, {error: '没有这个操作。'})
  } catch (e) {
    send(e.status || 500, {error: e.status ? e.message : `项目备份操作失败：${e?.message || e}`})
  }
}
