// 「我的项目」每个项目的本机文件夹（服务端见 app/local/project-folders.mjs）：
// - 项目里生成的分镜视频、音频、分镜图、导出的成片，存进浏览器存储的同时写一份到项目文件夹；
// - 卡片 / 默认项目页显示位置，可以打开、更改位置（系统选择文件夹由 qiye-app 外壳弹出）。
// 只在本机工作台里有效（data-local-studio）；单独的网页版没有本机服务，这些都不做。
import {studioHeaders} from './jimeng-account.mjs'
import {t} from './locale.mjs'

export const DEFAULT_FOLDER_ID = 'default'
export const localFolders = () => typeof document !== 'undefined' && document.documentElement.hasAttribute('data-local-studio')
const embedded = () => { try { return window.parent !== window } catch { return true } }
/** 能不能更改位置：要 qiye-app 外壳弹选择框 */
export const canPickFolder = () => localFolders() && embedded()

async function post(path, body) {
  const r = await fetch(path, {method: 'POST', cache: 'no-store', headers: studioHeaders({'Content-Type': 'application/json'}), body: JSON.stringify(body || {})})
  let data = null
  try { data = await r.json() } catch { /* 下面按状态码报 */ }
  if (!r.ok) throw new Error(data?.error || t('本机服务没有完成操作（{0}）。', r.status))
  return data
}

// 写文件排队：一次一个，生成很多文件时不会同时占满本机服务
let chain = Promise.resolve()
function queued(fn) { const run = chain.then(fn, fn); chain = run.catch(() => {}); return run }

async function upload(id, name, key, blob, label = '') {
  const q = new URLSearchParams({id, name: name || '', key, type: blob.type || '', size: String(blob.size || 0), label})
  const r = await fetch('/api/project-folders/write?' + q, {method: 'POST', cache: 'no-store', headers: studioHeaders({'Content-Type': 'application/octet-stream'}), body: blob})
  if (!r.ok) { let m = ''; try { m = (await r.json()).error } catch { /* 无 */ } throw new Error(m || t('本机服务没有完成操作（{0}）。', r.status)) }
}

/** 生成的文件写一份到项目文件夹（失败不影响生成本身，只在控制台记一下） */
export function mirrorFile(id, name, key, blob, label = '') {
  if (!localFolders() || !(blob instanceof Blob) || !blob.size) return Promise.resolve()
  return queued(() => upload(id, name, key, blob, label)).catch(err => console.warn('写入项目文件夹失败', key, err?.message || err))
}

/** 把浏览器存储里这个项目已有、文件夹里还没有的文件补上（以前生成的、或搬家后） */
export async function syncFolder(id, name, items) {
  if (!localFolders() || !items?.length) return 0
  const {keys} = await post('/api/project-folders/missing', {id, name, items: items.map(({key, type, size}) => ({key, type, size}))})
  const want = new Set(keys || [])
  let n = 0
  for (const it of items) if (want.has(it.key)) { await queued(() => upload(id, name, it.key, it.blob)); n++ }
  return n
}

/** 多个项目的文件夹位置（不会建文件夹） */
export async function folderInfo(projects) {
  if (!localFolders()) return []
  return (await post('/api/project-folders/info', {projects})).folders || []
}
export const revealFolder = (id, name) => post('/api/project-folders/reveal', {id, name})

/** 请外壳弹系统选择框；外壳 2 秒内没回 ack 说明还是旧版本（方案 hotSwap:false，升级后要重启 qiye-app） */
export function pickFolder(title, defaultPath = '') {
  return new Promise((resolve, reject) => {
    const id = Math.random().toString(36).slice(2)
    let acked = false
    const timer = setTimeout(() => { if (!acked) { window.removeEventListener('message', on); reject(new Error(t('请重启 qiye-app 后再更改位置（工作台刚更新，外壳还没换成新版本）。'))) } }, 2000)
    function on(ev) {
      const d = ev.data
      if (ev.source !== window.parent || !d || d.type !== 'tvc:pick-folder-result' || d.id !== id) return
      if (d.ack) { acked = true; clearTimeout(timer); return }
      if (!d.done) return
      window.removeEventListener('message', on)
      d.error ? reject(new Error(d.error)) : resolve(d.path || '')
    }
    window.addEventListener('message', on)
    window.parent.postMessage({type: 'tvc:pick-folder', id, title, defaultPath}, '*')
  })
}

/** 更改位置：弹框选文件夹 → 本机服务把整个项目文件夹搬过去；reset 回默认位置。取消返回 null */
export async function moveFolder(id, name, {reset = false, current = ''} = {}) {
  let chosen = ''
  if (!reset) {
    chosen = await pickFolder(t('选择「{0}」的存放位置', name || t('未命名创意')), current)
    if (!chosen) return null
  }
  return post('/api/project-folders/move', {id, name, chosen, reset})
}
