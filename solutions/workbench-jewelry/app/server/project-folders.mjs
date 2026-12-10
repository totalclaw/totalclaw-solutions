// 每个项目关联一个本机文件夹：生成的款式图、参数提案、三维模型按名字放进去，方便直接在访达 / 资源管理器里取用。
// 工作台自己的原图仍存在内部数据目录（<data>/accounts/<账号>/<图片编号>/），这里放的是副本：用户在文件夹里改动、删掉都不影响工作台。
// 默认位置：<projects>/<项目名>-<编号前 8 位>；可以改到任意文件夹（文件跟着搬过去），也可以改回默认位置。
// 位置记在项目记录里（project.folder = {path, custom, files}）：第一次用到时定下文件夹名，之后项目改名也不换。
import {cp, copyFile, mkdir, readdir, rename, rm, stat, writeFile} from 'node:fs/promises'
import {basename, dirname, extname, isAbsolute, join, relative, resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {homedir} from 'node:os'
import {problem} from './cli.mjs'

export const KIND_DIRS = {design: '款式图', board: '参数提案', model: '三维模型'}

const inside = (parent, child) => {
  const r = relative(resolve(parent), resolve(child))
  return r === '' || (!!r && !r.startsWith('..') && !isAbsolute(r))
}
/** 文件夹 / 文件名里不能用的字符换掉，限长 */
export function safeName(name, fallback) {
  const s = String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').slice(0, 60).trim()
  return s || fallback
}
async function isDir(p) { try { return (await stat(p)).isDirectory() } catch { return false } }
async function sizeOf(p) { try { const s = await stat(p); return s.isFile() ? s.size : -1 } catch { return -1 } }
async function isEmptyDir(p) { try { return (await readdir(p)).filter(n => n !== '.DS_Store').length === 0 } catch { return false } }

/** 整个文件夹搬过去：同一块磁盘直接改名；跨磁盘先完整复制到临时名、再换名、最后删原文件夹（复制失败原文件夹不动） */
export async function moveDir(src, dst) {
  await mkdir(dirname(dst), {recursive: true})
  if (await isDir(dst)) await rm(dst, {recursive: true, force: true}) // 调用方已确认是空文件夹
  try { await rename(src, dst); return } catch (e) { if (e?.code !== 'EXDEV') throw e }
  const tmp = dst + '.forma-moving'
  await rm(tmp, {recursive: true, force: true})
  try {
    await cp(src, tmp, {recursive: true, preserveTimestamps: true, errorOnExist: true, force: false})
  } catch (e) {
    await rm(tmp, {recursive: true, force: true}).catch(() => {})
    throw problem(`复制文件失败（${e?.code || e?.message || e}），原来的文件没有动。`, 500)
  }
  await rename(tmp, dst)
  await rm(src, {recursive: true, force: true}).catch(() => {})
}

/**
 * @param {{root:string, data:string, appDir?:string, modelFile:(lib:object, item:object)=>string}} o
 *   root 默认项目文件夹的上级；data 工作台内部数据目录（不许把项目文件夹放进去）；modelFile 这款设计的模型文件路径
 */
export function projectFolders(o) {
  const locks = new Map()
  const lastSync = new Map()
  const locked = (project, fn) => {
    const prev = locks.get(project) || Promise.resolve()
    const run = prev.then(fn, fn)
    locks.set(project, run.catch(() => {}))
    return run
  }
  const defaultPath = project => join(o.root, `${safeName(project.name, '未命名项目')}-${String(project.id).slice(0, 8)}`)
  const pathOf = project => project.folder?.path || defaultPath(project)

  async function info(project) {
    const path = pathOf(project), home = homedir()
    // 显示用：用户目录写成 ~
    const display = home && (path === home || path.startsWith(home + '/') || path.startsWith(home + '\\')) ? '~' + path.slice(home.length) : path
    return {path, display, custom: !!project.folder?.custom, exists: await isDir(path)}
  }
  /** 第一次用到时定下文件夹名；改过位置但文件夹不在了（移动硬盘没接上）就报错，不替用户建空文件夹 */
  async function ensure(lib, project) {
    if (!project.folder) { project.folder = {path: defaultPath(project), custom: false, files: {}}; lib.save() }
    const path = project.folder.path
    if (project.folder.custom && !(await isDir(path))) throw problem('找不到这个项目的文件夹（移动硬盘没接上，或文件夹被移走了）。可以在「切换项目」里重新选择位置。', 409)
    await mkdir(path, {recursive: true})
    return path
  }

  /** 应放进文件夹的文件：[键, 内部文件, 子文件夹, 文件名主干] */
  function wanted(lib, project) {
    const out = []
    const titles = new Map()
    for (const item of project.items) {
      if (item.status !== 'done' || item.deletePending || !item.file) continue
      const kind = item.kind === 'board' ? 'board' : 'design'
      const stem = safeName(item.title + (item.name ? ' · ' + item.name : ''), kind === 'board' ? '参数提案' : '款式图')
      titles.set(item.id, stem)
      out.push([item.id, join(lib.dir, item.id, item.file), KIND_DIRS[kind], stem, extname(item.file) || (item.mime === 'image/jpeg' ? '.jpg' : '.png')])
    }
    for (const item of project.items) {
      if (item.kind !== 'design' || item.status !== 'done' || item.deletePending) continue
      out.push(['model:' + item.id, o.modelFile(lib, item), KIND_DIRS.model, titles.get(item.id) || '模型', '.glb'])
    }
    return out
  }

  /**
   * 把还没放进文件夹（或内容变了）的文件复制过去。已登记的文件名不变；同名冲突时在名字后加编号前 6 位。
   * 文件夹不在（自选位置没接上）就不复制，返回 {skipped:true}。
   */
  const sync = (lib, project) => locked(project, async () => {
    if (project.deletion) return {skipped: true}
    const files = wanted(lib, project)
    const present = []
    for (const f of files) if ((await sizeOf(f[1])) > 0) present.push(f)
    if (!present.length && !project.folder) return {copied: 0}
    let dir
    try { dir = await ensure(lib, project) } catch { return {skipped: true} }
    const map = project.folder.files ||= {}
    // 同一子文件夹里名字（不算扩展名）相同就算冲突：两款都叫「方案 A」时第二款加编号
    const stemOf = rel => rel.slice(0, rel.length - extname(rel).length)
    const used = new Set(Object.values(map).map(stemOf))
    let copied = 0, changed = false
    for (const [key, src, sub, stem, ext] of present) {
      let rel = map[key]
      if (!rel) {
        rel = join(sub, stem + ext)
        if (used.has(stemOf(rel))) rel = join(sub, `${stem}-${key.replace(/^model:/, '').slice(0, 6)}${ext}`)
        map[key] = rel; used.add(stemOf(rel)); changed = true
      }
      const target = join(dir, rel)
      const want = await sizeOf(src)
      if ((await sizeOf(target)) === want) continue
      await mkdir(dirname(target), {recursive: true})
      const part = `${target}.${process.pid}.part`
      try { await copyFile(src, part); await rename(part, target); copied++ } catch { await rm(part, {force: true}).catch(() => {}) }
    }
    if (changed) lib.save()
    return {copied}
  })
  /** 页面轮询时顺带补齐；同一项目 5 秒内只做一次，后台进行不拖慢请求 */
  function syncSoon(lib, project) {
    const now = Date.now()
    if (now - (lastSync.get(project) || 0) < 5000) return
    lastSync.set(project, now)
    void sync(lib, project).catch(() => {})
  }
  /** 工作台里删了图片 / 模型：把当初放进文件夹的那份也删掉（只删登记过的文件） */
  const forget = (lib, project, id) => locked(project, async () => {
    const map = project.folder?.files
    if (!map) return
    for (const key of [id, 'model:' + id]) {
      if (!map[key]) continue
      await rm(join(project.folder.path, map[key]), {force: true}).catch(() => {})
      delete map[key]
    }
    lib.save()
  })

  /** 更改位置：chosen 是用户选的文件夹（空文件夹直接用，否则在里面建同名项目文件夹）；reset 回到默认位置 */
  const move = (lib, project, {chosen, reset}) => locked(project, async () => {
    const from = pathOf(project)
    let to
    if (reset) to = defaultPath(project)
    else {
      const dir = String(chosen || '').trim()
      if (!dir || !isAbsolute(dir)) throw problem('请选择或填写一个完整的文件夹路径。', 400)
      to = (await isEmptyDir(dir)) || !(await isDir(dir)) ? resolve(dir) : join(resolve(dir), basename(from))
    }
    if (resolve(to) === resolve(from)) return {...(await info(project)), unchanged: true}
    if (inside(from, to)) throw problem('不能放在这个项目原来的文件夹里面。', 400)
    if (o.appDir && inside(o.appDir, to)) throw problem('不能放在工作台的安装目录里（升级时会被替换）。', 400)
    if (inside(o.data, to)) throw problem('不能放在工作台的内部数据目录里。', 400)
    if (await isDir(to) && !(await isEmptyDir(to))) throw problem(`那里已经有一个同名的文件夹「${basename(to)}」，请换一个位置，或先把它移走。`, 409)
    const probe = join(dirname(to), `.forma-write-test-${process.pid}-${Date.now()}`)
    try { await mkdir(dirname(to), {recursive: true}); await writeFile(probe, '') } catch (e) {
      throw problem(`这个位置不能写入（${e?.code || '没有权限'}），请换一个。`, 400)
    } finally { await rm(probe, {force: true}).catch(() => {}) }
    if (await isDir(from)) await moveDir(from, to)
    else await mkdir(to, {recursive: true})
    project.folder = {...(project.folder || {files: {}}), path: to, custom: !reset}
    lib.save()
    lastSync.delete(project)
    return {...(await info(project)), from}
  })

  /** 在访达 / 资源管理器里打开；默认位置还没建就先建好 */
  async function reveal(lib, project) {
    const current = await info(project)
    if (current.custom && !current.exists) return {...current, opened: false, missing: true}
    const path = await ensure(lib, project)
    await sync(lib, project).catch(() => {})
    return {...(await info(project)), opened: openPath(path)}
  }
  /** 在访达 / 资源管理器里打开一个文件夹 */
  function openPath(path) {
    if (o.noReveal) return false
    const [cmd, args] = process.platform === 'darwin' ? ['open', [path]] : process.platform === 'win32' ? ['explorer.exe', [path]] : ['xdg-open', [path]]
    try { const child = spawn(cmd, args, {stdio: 'ignore', detached: true, windowsHide: true}); child.on('error', () => {}); child.unref(); return true } catch { return false }
  }

  return {info, ensure, sync, syncSoon, forget, move, reveal, defaultPath, openPath}
}
