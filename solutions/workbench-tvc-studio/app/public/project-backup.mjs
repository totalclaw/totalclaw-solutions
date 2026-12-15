// 「我的项目」记录备份到本机工作目录（服务端见 app/local/project-store.mjs）。
// 为什么要备份：项目存在页面的浏览器存储（IndexedDB）里，而浏览器存储按「页面地址 + 外层页面地址」分开——工作台在开发版和安装版里打开、
// 或本机服务换了端口，都是另一份空存储，做过的项目就看不到了。有了备份，哪一份存储缺了项目都能从工作目录补回来。
// 这里只放与存储无关的部分：记录编码（Blob 转成可存 JSON 的形式，大的内容另存成文件）和请求；读写 IndexedDB 的同步逻辑在 projects.mjs。
import {studioHeaders} from './jimeng-account.mjs'

const BLOB = '$tvcBlob'
const PART = '$tvcPart'
/** 比这个大的 Blob / data: 网址单独存成一个文件（按内容哈希命名，只传一次）；项目记录里只留引用，每次保存不用重传几百 MB */
export const PART_MIN = 256 << 10

async function toDataUrl(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(bin)}`
}
function dataUrlBlob(url) {
  const m = /^data:([^;,]*)((?:;[^;,]*)*?)(;base64)?,(.*)$/s.exec(url)
  if (!m) return null
  const raw = m[3] ? Uint8Array.from(atob(m[4]), c => c.charCodeAt(0)) : decodeURIComponent(m[4])
  return new Blob([raw], {type: m[1] || ''})
}
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
// 同一个 Blob / 字符串算过的哈希记下来，连续保存不重算
const blobHash = new WeakMap()
const stringHash = new Map()
async function hashOf(key, blob) {
  const cached = typeof key === 'string' ? stringHash.get(key) : blobHash.get(key)
  if (cached) return cached
  const h = hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()))
  if (typeof key === 'string') { if (stringHash.size > 300) stringHash.clear(); stringHash.set(key, h) } else blobHash.set(key, h)
  return h
}

/**
 * 项目记录 → 可 JSON 的对象。
 * 小的 Blob / File 换成 {$tvcBlob:dataURL,type,name}；大的 Blob 和大的 data: 网址换成 {$tvcPart:哈希,…}，内容放进 parts（哈希 → Blob）另传。
 */
export async function encodeRecord(value, parts = new Map()) {
  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    const meta = {type: value.type || '', ...(value.name ? {name: value.name} : {})}
    if (value.size < PART_MIN) return {[BLOB]: await toDataUrl(value), ...meta}
    const h = await hashOf(value, value)
    parts.set(h, value)
    return {[PART]: h, kind: 'blob', ...meta}
  }
  if (typeof value === 'string') {
    if (value.length < PART_MIN || !value.startsWith('data:')) return value
    const blob = dataUrlBlob(value)
    if (!blob) return value
    const h = await hashOf(value, blob)
    parts.set(h, blob)
    return {[PART]: h, kind: 'dataurl', type: blob.type}
  }
  if (Array.isArray(value)) { const out = []; for (const v of value) out.push(await encodeRecord(v, parts)); return out }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {}
    for (const [k, v] of Object.entries(value)) if (v !== undefined && typeof v !== 'function') out[k] = await encodeRecord(v, parts)
    return out
  }
  return value
}

/** 反过来：{$tvcBlob:…} 还原成 Blob（有名字的还原成 File）；{$tvcPart:…} 用 getPart(哈希) 取回内容 */
export async function decodeRecord(value, getPart) {
  if (Array.isArray(value)) { const out = []; for (const v of value) out.push(await decodeRecord(v, getPart)); return out }
  if (value && typeof value === 'object') {
    if (typeof value[BLOB] === 'string') {
      const blob = dataUrlBlob(value[BLOB]) || new Blob([])
      const type = value.type || blob.type
      return value.name && typeof File !== 'undefined' ? new File([blob], value.name, {type}) : new Blob([blob], {type})
    }
    if (typeof value[PART] === 'string') {
      if (!getPart) throw new Error('缺少取回大文件的方法。')
      const blob = await getPart(value[PART])
      if (value.kind === 'dataurl') return toDataUrl(new Blob([blob], {type: value.type || blob.type}))
      return value.name && typeof File !== 'undefined' ? new File([blob], value.name, {type: value.type}) : new Blob([blob], {type: value.type})
    }
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = await decodeRecord(v, getPart)
    return out
  }
  return value
}

/**
 * 两边对一遍，决定做什么（纯函数，便于单测）：
 * - restore：备份里有、本地没有（且本地没删过），或备份比本地新 → 取回本地
 * - push：本地有、备份没有，或本地比备份新 → 推上去（顺带补齐项目文件夹里的文件）
 * - drop：备份里标了已删除、本地还在 → 本地也删掉（别处删过的项目不再冒出来）
 */
export function planSync(local, remote, deletedLocally = new Set()) {
  const mine = new Map(local.map(p => [p.id, p]))
  const theirs = new Map(remote.map(r => [r.id, r]))
  const restore = [], push = [], drop = []
  for (const r of remote) {
    const p = mine.get(r.id)
    if (r.deleted) { if (p) drop.push(r.id); continue }
    if (deletedLocally.has(r.id)) continue
    if (!p || (Number(r.updated) || 0) > (Number(p.updated) || 0)) restore.push(r.id)
  }
  for (const p of local) {
    const r = theirs.get(p.id)
    if (!r || (!r.deleted && (Number(p.updated) || 0) > (Number(r.updated) || 0))) push.push(p.id)
  }
  return {restore, push, drop}
}

async function post(path, body, raw) {
  const headers = studioHeaders(raw ? {'Content-Type': 'application/octet-stream'} : {'Content-Type': 'application/json'})
  const r = await fetch(path, {method: 'POST', cache: 'no-store', headers, body: raw || JSON.stringify(body || {})})
  if (!r.ok) { let m = ''; try { m = (await r.json()).error } catch { /* 无 */ } throw new Error(m || `本机服务没有完成操作（${r.status}）。`) }
  return r
}
export const backupApi = {
  /** 先传备份里还没有的大文件，再传记录 */
  put: async project => {
    const parts = new Map()
    const record = await encodeRecord(project, parts)
    if (parts.size) {
      const {missing = []} = await (await post('/api/project-store/parts', {id: project.id, hashes: [...parts.keys()]})).json()
      for (const h of missing) await post(`/api/project-store/part?id=${encodeURIComponent(project.id)}&hash=${h}`, null, parts.get(h))
    }
    return (await post('/api/project-store/put', {project: record})).json()
  },
  list: async () => ((await (await post('/api/project-store/list')).json()).projects || []),
  get: async id => {
    const d = await (await post('/api/project-store/get', {id})).json()
    if (d.missing) return null
    const getPart = async hash => (await post('/api/project-store/part-get', {id, hash})).blob()
    return {project: await decodeRecord(d.project, getPart), media: d.media || []}
  },
  media: async (id, key) => (await post('/api/project-store/media', {id, key})).blob(),
  remove: async id => (await post('/api/project-store/delete', {id})).json(),
}
