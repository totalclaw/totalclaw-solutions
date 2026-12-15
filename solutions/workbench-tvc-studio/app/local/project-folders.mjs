// 「我的项目」里每个项目的本机文件夹：卡片和默认项目页显示位置，可以打开、更改位置。
// 项目草稿存在页面的浏览器存储（IndexedDB）里，另有一份记录备份在 project-store.mjs；这里存的是项目生成的文件副本：分镜视频、音频、分镜图、导出的成片。
// 默认位置：<work>/项目/<项目名>-<编号前 8 位>；默认项目是 <work>/默认项目（works.mjs 的作品库）。
// 位置登记在 <work>/personal-studio/project-folders.json：第一次写文件时定下文件夹名，之后项目改名也不换文件夹。
import {createWriteStream} from 'node:fs'
import {cp, mkdir, readFile, readdir, rm, stat, writeFile} from 'node:fs/promises'
import {basename, dirname, isAbsolute, join, relative, resolve} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {spawn} from 'node:child_process'
import {replaceFile, writeFileAtomic} from './atomic-file.mjs'

export const DEFAULT_ID = 'default'
const SEG = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/
const ID = /^[A-Za-z0-9_-]{1,80}$/
const EXT = {
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov',
  'audio/mpeg': '.mp3', 'audio/mp4': '.m4a', 'audio/aac': '.aac', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/wave': '.wav', 'audio/webm': '.webm', 'audio/ogg': '.ogg',
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp',
}
/** 生成的文件按类型放进这几个子文件夹 */
export const KIND_DIRS = {video: '分镜视频', audio: '音频', storyboard: '分镜图', film: '成片'}

const inside = (parent, child) => {
  const r = relative(resolve(parent), resolve(child))
  return r === '' || (!!r && !r.startsWith('..') && !isAbsolute(r))
}
/** 文件夹 / 文件名里不能用的字符换掉，限长 */
export function safeName(name, fallback) {
  const s = String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').slice(0, 40).trim()
  return s || fallback
}

/**
 * 媒体键 → 项目文件夹里的相对路径（页面 IndexedDB 的键：<项目>/<镜头>/<任务>、<项目>/audio/<任务>、<项目>/storyboard/<帧>；成片 <项目>/film/<时间>）
 * 认不出的键返回 ''（不写）。
 */
export function fileFor(key, type, label = '') {
  const parts = String(key || '').split('/')
  if (parts.length !== 3 || !ID.test(parts[0]) || !SEG.test(parts[1]) || !SEG.test(parts[2])) return ''
  const [, a, b] = parts
  const ext = EXT[String(type || '').split(';')[0].trim().toLowerCase()] || ''
  if (a === 'audio') return join(KIND_DIRS.audio, b + ext)
  if (a === 'storyboard') return join(KIND_DIRS.storyboard, b + ext)
  if (a === 'film') return join(KIND_DIRS.film, `${safeName(label, '成片')}-${b}${ext}`)
  if (!ext.startsWith('.') || !/^video\//.test(String(type))) return ''
  return join(KIND_DIRS.video, `${a}-${b}${ext}`)
}

async function isDir(p) { try { return (await stat(p)).isDirectory() } catch { return false } }
async function isEmptyDir(p) { try { return (await readdir(p)).filter(n => n !== '.DS_Store').length === 0 } catch { return false } }

/** 整个文件夹搬过去：同一块磁盘直接改名；跨磁盘先完整复制到临时名、再换名、最后删原文件夹（复制失败原文件夹不动） */
export async function moveDir(src, dst) {
  await mkdir(dirname(dst), {recursive: true})
  if (await isDir(dst)) await rm(dst, {recursive: true, force: true}) // 调用方已确认是空文件夹
  try { await replaceFile(src, dst); return } catch (e) { if (e?.code !== 'EXDEV') throw e }
  const tmp = dst + '.tvc-moving'
  await rm(tmp, {recursive: true, force: true})
  try {
    await cp(src, tmp, {recursive: true, preserveTimestamps: true, errorOnExist: true, force: false})
  } catch (e) {
    await rm(tmp, {recursive: true, force: true}).catch(() => {})
    throw Object.assign(new Error(`复制文件失败（${e?.code || e?.message || e}），原来的文件没有动。`), {status: 500})
  }
  await replaceFile(tmp, dst)
  await rm(src, {recursive: true, force: true}).catch(() => {})
}

/**
 * @param {{work:string, data:string, appDir?:string, onMoved?:(id:string, path:string)=>void}} o
 */
export function projectFolders(o) {
  const regFile = join(o.data, 'project-folders.json')
  let reg = null
  let queue = Promise.resolve()
  const locked = fn => { const run = queue.then(fn, fn); queue = run.catch(() => {}); return run }
  async function load() {
    if (!reg) { try { reg = JSON.parse(await readFile(regFile, 'utf8')) || {} } catch { reg = {} } }
    return reg
  }
  async function save() {
    await mkdir(dirname(regFile), {recursive: true})
    await writeFileAtomic(regFile, JSON.stringify(reg, null, 1))
  }
  // 文件写好（或已有）后告诉项目备份（project-store.mjs）：哪个媒体键对应哪个文件，换一份浏览器存储时能还原
  const noted = (id, key, rel, type, size) => Promise.resolve(o.onMedia?.(id, key, rel, type, size)).catch(() => {})
  const checkId = id => { if (id !== DEFAULT_ID && !ID.test(String(id || ''))) throw Object.assign(new Error('项目编号无效。'), {status: 400}) }
  const defaultPath = (id, name) => id === DEFAULT_ID ? join(o.work, '默认项目') : join(o.work, '项目', `${safeName(name, '未命名创意')}-${String(id).slice(0, 8)}`)

  async function folder(id, name) { checkId(id); const r = await load(); return r[id]?.path || defaultPath(id, name) }
  async function info(id, name) {
    checkId(id)
    const r = await load()
    const path = r[id]?.path || defaultPath(id, name)
    return {id, path, custom: !!r[id]?.custom, exists: await isDir(path)}
  }
  /** 第一次用到时把默认文件夹名定下来（之后项目改名不换文件夹）；改过位置但文件夹不在了（移动硬盘没接上）就报错，不替用户建空文件夹 */
  const ensure = (id, name) => locked(async () => {
    checkId(id)
    const r = await load()
    if (!r[id]) { r[id] = {path: defaultPath(id, name), custom: false}; await save() }
    const path = r[id].path
    if (r[id].custom && !(await isDir(path))) throw Object.assign(new Error('找不到这个项目的文件夹（移动硬盘没接上，或文件夹被移走了）。'), {status: 409})
    await mkdir(path, {recursive: true})
    return path
  })

  /** 写一个生成的文件（请求体就是文件内容）；已存在同样大小的就跳过 */
  async function write(req, {id, name, key, type, label, size}) {
    if (!String(key).startsWith(id + '/')) throw Object.assign(new Error('文件不属于这个项目。'), {status: 400})
    const rel = fileFor(key, type, label)
    if (!rel) { req.resume(); return {skipped: true} }
    const dir = await ensure(id, name)
    const target = join(dir, rel)
    try { if ((await stat(target)).size === Number(size)) { req.resume(); await noted(id, key, rel, type, size); return {path: target, existed: true} } } catch { /* 还没有 */ }
    await mkdir(dirname(target), {recursive: true})
    const part = `${target}.${process.pid}.${Date.now()}.part`
    try {
      await pipeline(req, createWriteStream(part))
      await replaceFile(part, target)
    } catch (e) { await rm(part, {force: true}).catch(() => {}); throw e }
    await noted(id, key, rel, type, size)
    return {path: target}
  }
  /** 页面列出 IndexedDB 里这个项目的文件，返回文件夹里还没有的（用来补齐以前生成的） */
  async function missing(id, name, items) {
    const path = await folder(id, name)
    const out = []
    for (const it of Array.isArray(items) ? items.slice(0, 2000) : []) {
      const rel = fileFor(it?.key, it?.type, it?.label)
      if (!rel || !String(it.key).startsWith(id + '/')) continue
      try { if ((await stat(join(path, rel))).size === Number(it.size)) { await noted(id, it.key, rel, it.type, it.size); continue } } catch { /* 缺 */ }
      out.push(it.key)
    }
    return out
  }

  /** 更改位置：chosen 是用户在系统对话框里选的文件夹；reset 回到默认位置 */
  const move = (id, name, {chosen, reset}) => locked(async () => {
    checkId(id)
    const r = await load()
    const from = r[id]?.path || defaultPath(id, name)
    let to
    if (reset) to = defaultPath(id, name)
    else {
      const dir = String(chosen || '')
      if (!dir || !isAbsolute(dir)) throw Object.assign(new Error('请选择一个文件夹。'), {status: 400})
      // 选的是空文件夹就直接用；否则在里面建一个和原来同名的项目文件夹
      to = (await isEmptyDir(dir)) ? resolve(dir) : join(resolve(dir), basename(from))
    }
    if (resolve(to) === resolve(from)) return {...(await info(id, name)), unchanged: true}
    if (inside(from, to)) throw Object.assign(new Error('不能放在这个项目原来的文件夹里面。'), {status: 400})
    if (o.appDir && inside(o.appDir, to)) throw Object.assign(new Error('不能放在工作台的安装目录里（升级时会被替换）。'), {status: 400})
    if (inside(o.data, to)) throw Object.assign(new Error('不能放在工作台的内部数据目录里。'), {status: 400})
    if (await isDir(to) && !(await isEmptyDir(to))) throw Object.assign(new Error(`那里已经有一个同名的文件夹「${basename(to)}」，请换一个位置，或先把它移走。`), {status: 409})
    const probe = join(dirname(to), `.tvc-write-test-${process.pid}-${Date.now()}`)
    try { await mkdir(dirname(to), {recursive: true}); await writeFile(probe, '') } catch (e) {
      throw Object.assign(new Error(`这个位置不能写入（${e?.code || '没有权限'}），请换一个。`), {status: 400})
    } finally { await rm(probe, {force: true}).catch(() => {}) }
    if (await isDir(from)) await moveDir(from, to)
    else await mkdir(to, {recursive: true})
    r[id] = {path: to, custom: !reset}
    await save()
    o.onMoved?.(id, to)
    return {...(await info(id, name)), from}
  })

  function reveal(path) {
    const [cmd, args] = process.platform === 'darwin' ? ['open', [path]] : process.platform === 'win32' ? ['explorer.exe', [path]] : ['xdg-open', [path]]
    try { const child = spawn(cmd, args, {stdio: 'ignore', detached: true, windowsHide: true}); child.on('error', () => {}); child.unref(); return true } catch { return false }
  }

  return {folder, info, ensure, write, missing, move, reveal}
}

const readJson = async req => {
  const chunks = []; let size = 0
  for await (const c of req) { size += c.length; if (size > 4 << 20) throw Object.assign(new Error('请求太大。'), {status: 413}); chunks.push(c) }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { return {} }
}

/** /api/project-folders/*：info（批量）、write（文件内容在请求体，参数在网址上）、missing、reveal、move */
export async function handleProjectFolders(req, res, url, folders) {
  const send = (code, data) => { if (res.headersSent) return; res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}); res.end(JSON.stringify(data)) }
  try {
    const action = url.pathname.slice('/api/project-folders/'.length)
    if (action === 'write') {
      const q = url.searchParams
      return send(200, await folders.write(req, {id: q.get('id'), name: q.get('name'), key: q.get('key'), type: q.get('type'), label: q.get('label'), size: q.get('size')}))
    }
    const body = await readJson(req)
    if (action === 'info') {
      const list = Array.isArray(body.projects) ? body.projects.slice(0, 500) : []
      const out = []
      for (const p of list) { try { out.push(await folders.info(String(p.id), p.name)) } catch { /* 编号无效就跳过 */ } }
      return send(200, {folders: out})
    }
    if (action === 'missing') return send(200, {keys: await folders.missing(String(body.id), body.name, body.items)})
    if (action === 'reveal') {
      const info = await folders.info(String(body.id), body.name)
      if (!info.exists && info.custom) return send(200, {...info, opened: false, missing: true})
      const path = await folders.ensure(String(body.id), body.name)
      return send(200, {...info, exists: true, opened: folders.reveal(path)})
    }
    if (action === 'move') return send(200, await folders.move(String(body.id), body.name, {chosen: body.chosen, reset: !!body.reset}))
    send(404, {error: '没有这个操作。'})
  } catch (e) {
    send(e.status || 500, {error: e.status ? e.message : `项目文件夹操作失败：${e?.message || e}`})
  }
}
