// 「我的项目 → 默认项目」：没选项目时生成的作品（自有模型 / LibTV）都收在这里，也能把 LibTV 画布上生成过的作品拉到本机。
// 存储：<work>/默认项目/works.json（作品清单）+ 作品/（文件）+ .thumbs/（缩略图）。已在素材库里的视频只记素材库 id，不复制。
// 接口（POST JSON）：
//   /api/works/list               → {works, count, cover}；{brief:true} 时不带作品列表
//   /api/works/add                登记一条生成结果：视频给 libraryId；图片给 data URL / https 地址；配音配乐给 {mimeType, base64}
//   /api/works/remove             {id, confirmed:true} 删记录和它自己的文件（素材库里的视频不动）
//   /api/works/reveal             打开作品文件夹
//   /api/works/file               {id} → 文件本身（页面读成 blob 预览）
//   /api/works/to-library         {id} 把作品视频收进素材库（去剪辑用），已收过就直接回素材库 id
//   /api/works/libtv-sync         {scope:'workbench'|'all', limit} 从 LibTV 画布拉作品（只读：列画布、看节点、下载，不生成、不改画布）
//   /api/works/libtv-sync-status  拉取进度
import {execFile, spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {mkdir, readFile, readdir, rename, rm, stat, writeFile} from 'node:fs/promises'
import {extname, join} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {downloadNode} from './libtv.mjs'
import {pickCover} from './video-cover.mjs'

export const WORKS_DIR = '默认项目'
export const WORKS_COVER = '/media/proj-4.webp'
const fail = (message, status = 400) => Object.assign(new Error(message), {status})
const KINDS = ['video', 'image', 'audio']
const EXT = {video: /\.(mp4|mov|m4v|webm)$/i, image: /\.(png|jpe?g|webp)$/i, audio: /\.(mp3|wav|m4a|aac|ogg|flac)$/i}
const MIME = {'.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.flac': 'audio/flac'}
const MAX_BODY = 120 * 1024 * 1024
const MAX_FETCH = {image: 40 * 1024 * 1024, audio: 80 * 1024 * 1024, video: 1024 * 1024 * 1024}
const validWorkId = v => typeof v === 'string' && /^[a-f0-9]{12}$/.test(v)
const validTask = v => typeof v === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v)
const validBoard = v => typeof v === 'string' && (/^[a-f0-9]{32}$/i.test(v) || validTask(v))
const nodeKey = v => typeof v === 'string' && /^[\w-]{1,140}$/.test(v)
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n)
const safeName = (v, fallback) => String(v || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').replace(/\s+/g, ' ').trim().slice(0, 40) || fallback
// 工作台建的画布：「TVC · <名称> · <12 位编号>」（见 libtv.mjs resolveBoard，含「AI 生成」画布）
export const workbenchBoard = name => /^TVC · .+ · [0-9a-f]{12}$/.test(String(name || ''))

/** LibTV 节点的时间：节点更新时间 → 任务号里的时间（yyyyMMddHHmmss，北京时间）→ 画布更新时间 */
function nodeTime(data, board) {
  if (Number(data?._updatedAtMs) > 0) return Number(data._updatedAtMs)
  const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/.exec(String(data?.taskInfo?.taskId || ''))
  if (m) {
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 8, +m[5], +m[6])
    if (t > 1.5e12 && t < Date.now() + 864e5) return t
  }
  return Number(board?.updatedAtMs) || Number(board?.createdAtMs) || Date.now()
}
/** 节点有没有生成完的媒体：要有生成记录（上传的参考素材不算）、不在生成中、没失败、有 https 地址 */
export function finishedMedia(node) {
  const data = node?.data || {}, info = data.taskInfo
  const kind = data.type || node?.nodeType
  if (!KINDS.includes(kind) || !info || typeof info !== 'object') return null
  if (info.loading === true || [0, 1, 3].includes(Number(info.status)) || info.failReason || info.errorMessage) return null
  if (![data.url, data.originalUrl].flat().some(u => typeof u === 'string' && /^https:\/\//i.test(u))) return null
  return kind
}

export function worksStore(o) {
  // 默认项目的文件夹可以在「我的项目」里改位置（project-folders.mjs），没改过就是 <work>/默认项目
  const root = o.root || join(o.work, WORKS_DIR)
  const filesDir = join(root, '作品'), thumbsDir = join(root, '.thumbs'), listFile = join(root, 'works.json')
  const libraryRoot = o.libraryRoot || join(o.work, '素材库')
  const jobsRoot = o.jobsRoot || join(o.work, 'personal-studio', 'libtv-jobs')
  const ffmpeg = o.ffmpeg === undefined ? (process.env.FRAME_FFMPEG || 'ffmpeg') : o.ffmpeg
  let tail = Promise.resolve()
  const queue = work => { const next = tail.then(work); tail = next.catch(() => {}); return next }
  const sync = {state: 'idle'}

  async function read() {
    try { const d = JSON.parse(await readFile(listFile, 'utf8')); return Array.isArray(d?.works) ? d.works : [] } catch { return [] }
  }
  async function write(works) {
    await mkdir(root, {recursive: true})
    const tmp = listFile + '.' + randomBytes(4).toString('hex')
    await writeFile(tmp, JSON.stringify({version: 1, works}, null, 1))
    await rename(tmp, listFile)
  }
  const newId = () => randomBytes(6).toString('hex')
  const fileName = (w, ext) => {
    const d = new Date(w.createdAt)
    const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0')
    return stamp + ' ' + safeName(w.title || w.prompt, w.kind === 'video' ? '视频' : w.kind === 'image' ? '图片' : '音频') + ' ' + w.id.slice(0, 6) + ext
  }
  async function libraryItem(id) {
    if (!o.library || !/^[a-z0-9]{16}$/.test(String(id || ''))) return null
    try { return await o.library.load(id) } catch { return null }
  }
  /** 作品文件的本机路径（素材库里的视频指向素材库原片） */
  async function pathOf(w) {
    if (w.file) return join(filesDir, w.file)
    const item = await libraryItem(w.libraryId)
    return item ? join(libraryRoot, item.id, 'source' + item.ext) : ''
  }
  function ff(args) {
    return new Promise(resolve => {
      if (!ffmpeg) return resolve(false)
      try { execFile(ffmpeg, args, {timeout: 30000, windowsHide: true}, err => resolve(!err)) } catch { resolve(false) }
    })
  }
  /** 缩略图文件名：素材库里的视频跟着素材封面的版本走（换了封面就重做）；本机视频文件按内容挑帧（.c）；图片照旧 */
  async function thumbName(w) {
    if (w.kind !== 'video') return w.id + '.jpg'
    if (w.libraryId && !w.file && o.library?.autoCover) {
      const item = await libraryItem(w.libraryId)
      return item?.coverV ? `${w.id}.c${item.coverV}.jpg` : ''
    }
    return w.id + '.c.jpg'
  }
  /** 缩略图：视频用素材库封面，或按内容挑一帧（避开淡入的白场 / 黑场 / 纯色），图片缩小；没有 ffmpeg 时跳过（页面显示图标） */
  async function makeThumb(w) {
    if (w.kind === 'audio') return false
    const src = await pathOf(w)
    if (!src) return false
    await mkdir(thumbsDir, {recursive: true})
    const scale = 'scale=360:-2:force_original_aspect_ratio=decrease'
    if (w.kind !== 'video') return ff(['-v', 'error', '-i', src, '-frames:v', '1', '-vf', scale, '-q:v', '6', '-y', join(thumbsDir, w.id + '.jpg')])
    const item = w.libraryId && !w.file && o.library?.autoCover ? await libraryItem(w.libraryId) : null
    let ok = false
    if (item) {
      // 素材库视频：先确保素材有封面（自动或用户选的），缩略图从封面缩小
      try { await o.library.autoCover(item) } catch { /* 下面退回取帧 */ }
      const name = await thumbName(w)
      if (name) ok = await ff(['-v', 'error', '-i', o.library.coverFile(item.id), '-frames:v', '1', '-vf', scale, '-q:v', '6', '-y', join(thumbsDir, name)])
      if (ok) await dropThumbs(w, name)
      return ok
    }
    const out = join(thumbsDir, w.id + '.c.jpg')
    const info = ffmpeg && o.library?.probe ? await o.library.probe(src).catch(() => null) : null
    const pick = info?.seconds ? await pickCover(ffmpeg, src, info.seconds).catch(() => null) : null
    ok = await ff(['-v', 'error', '-ss', String(pick ? pick.at : 0.5), '-i', src, '-frames:v', '1', '-vf', scale, '-q:v', '6', '-y', out]) || await ff(['-v', 'error', '-i', src, '-frames:v', '1', '-vf', scale, '-q:v', '6', '-y', out])
    if (ok) await dropThumbs(w, w.id + '.c.jpg')
    return ok
  }
  /** 删掉这个作品其它（旧的）缩略图 */
  async function dropThumbs(w, keep = '') {
    let names = []
    try { names = await readdir(thumbsDir) } catch { return }
    for (const n of names) if (n !== keep && (n === w.id + '.jpg' || (n.startsWith(w.id + '.c') && n.endsWith('.jpg')))) await rm(join(thumbsDir, n), {force: true}).catch(() => {})
  }
  async function thumbData(name) {
    if (!name) return ''
    try { return 'data:image/jpeg;base64,' + (await readFile(join(thumbsDir, name))).toString('base64') } catch { return '' }
  }
  const tried = new Set()

  async function list(brief) {
    const works = (await read()).sort((a, b) => b.createdAt - a.createdAt)
    const head = {count: works.length, cover: WORKS_COVER, title: WORKS_DIR}
    if (brief) return {...head, works: [], latest: works[0]?.createdAt || 0}
    const out = []
    let have = []
    try { have = await readdir(thumbsDir) } catch { /* 还没有缩略图 */ }
    for (const w of works) {
      const name = await thumbName(w)
      let thumb = await thumbData(name)
      // 缺缩略图的（刚拉下来、ffmpeg 当时不可用、旧版按固定时间取的、换了封面）后台补一次，先用旧的
      if (!thumb && w.kind !== 'audio') {
        if (!tried.has(w.id + name)) { tried.add(w.id + name); void makeThumb(w).catch(() => {}) }
        const old = have.find(n => n === w.id + '.jpg' || (n.startsWith(w.id + '.c') && n.endsWith('.jpg')))
        if (old) thumb = await thumbData(old)
      }
      const missing = w.libraryId && !w.file ? !(await libraryItem(w.libraryId)) : false
      out.push({...w, ...(thumb ? {thumb} : {}), ...(missing ? {missing: true} : {})})
    }
    return {...head, works: out}
  }

  /** 工作台自己跑的 LibTV 任务（自由生成 / 转正片）：从任务回执找到画布节点，拉取时据此去重 */
  async function remoteOfTask(taskId) {
    if (!validTask(taskId)) return null
    let owners = []
    try { owners = (await readdir(jobsRoot, {withFileTypes: true})).filter(d => d.isDirectory() && /^[a-f0-9]{64}$/.test(d.name)).map(d => d.name) } catch { return null }
    for (const owner of owners) {
      try {
        const job = JSON.parse(await readFile(join(jobsRoot, owner, taskId + '.json'), 'utf8'))
        if (validBoard(job?.project) && nodeKey(job?.node)) return {project: job.project, node: job.node}
      } catch { /* 不在这个账号下 */ }
    }
    return null
  }

  async function fetchTo(url, kind, target) {
    let u
    try { u = new URL(url) } catch { throw fail('作品地址无效。') }
    if (u.protocol !== 'https:') throw fail('只能保存 https 地址的作品。')
    const r = await fetch(u, {signal: AbortSignal.timeout(kind === 'video' ? 600000 : 120000)})
    if (!r.ok || !r.body) throw fail('作品下载失败（' + r.status + '）。', 502)
    if (Number(r.headers.get('content-length')) > MAX_FETCH[kind]) throw fail('作品文件太大。', 413)
    const type = String(r.headers.get('content-type') || '')
    const ext = (extname(u.pathname).toLowerCase().match(EXT[kind]) || [])[0]?.toLowerCase() ||
      Object.entries(MIME).find(([, m]) => type.startsWith(m))?.[0] || (kind === 'video' ? '.mp4' : kind === 'image' ? '.png' : '.mp3')
    const buf = Buffer.from(await r.arrayBuffer())
    if (buf.length > MAX_FETCH[kind]) throw fail('作品文件太大。', 413)
    await writeFile(target(ext), buf)
    return ext
  }

  async function add(body) {
    const kind = body.kind
    if (!KINDS.includes(kind)) throw fail('作品类型无效。')
    const source = body.source === 'libtv' ? 'libtv' : 'own'
    const remote = await remoteOfTask(body.libtvTask) || (validBoard(body.remote?.project) && nodeKey(body.remote?.node) ? {project: body.remote.project, node: body.remote.node} : null)
    const w = {id: newId(), kind, source, title: clean(body.title, 60), prompt: clean(body.prompt, 4000), model: clean(body.model, 80), createdAt: Date.now(), ...(remote ? {remote} : {})}
    if (!w.title) w.title = clean(w.prompt.replace(/\s+/g, ' '), 24) || (kind === 'video' ? 'AI 视频' : kind === 'image' ? 'AI 图片' : 'AI 音频')
    await mkdir(filesDir, {recursive: true})
    const temp = []
    const target = ext => { const p = join(filesDir, fileName(w, ext)); temp.push(p); return p }
    try {
      if (body.libraryId) {
        if (kind !== 'video') throw fail('只有视频可以引用素材库。')
        const item = await libraryItem(body.libraryId)
        if (!item) throw fail('素材库里找不到这条视频。', 404)
        w.libraryId = item.id
      } else if (kind === 'image' && typeof body.image === 'string' && body.image.startsWith('data:')) {
        const m = /^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(body.image)
        if (!m) throw fail('图片数据无效。')
        const buf = Buffer.from(m[2], 'base64')
        if (!buf.length || buf.length > MAX_FETCH.image) throw fail('图片数据无效或太大。')
        await writeFile(target(m[1] === 'png' ? '.png' : m[1] === 'webp' ? '.webp' : '.jpg'), buf)
      } else if (kind === 'audio' && body.audio?.base64) {
        const buf = Buffer.from(String(body.audio.base64), 'base64')
        if (!buf.length || buf.length > MAX_FETCH.audio) throw fail('音频数据无效或太大。')
        const mime = String(body.audio.mimeType || '')
        await writeFile(target(/wav/.test(mime) ? '.wav' : /mp4|m4a|aac/.test(mime) ? '.m4a' : /ogg/.test(mime) ? '.ogg' : '.mp3'), buf)
      } else if (typeof (body.url || body.image) === 'string') {
        await fetchTo(body.url || body.image, kind, target)
      } else throw fail('没有可保存的作品内容。')
      if (temp.length) w.file = temp.at(-1).slice(filesDir.length + 1)
      const saved = await queue(async () => {
        const works = await read()
        // 同一条素材库视频 / 同一个 LibTV 节点只记一次
        const dup = works.find(x => (w.libraryId && x.libraryId === w.libraryId) || (remote && x.remote?.project === remote.project && x.remote?.node === remote.node))
        if (dup) {
          if (remote && !dup.remote) { dup.remote = remote; await write(works) }
          return {work: dup, duplicate: true}
        }
        works.push(w)
        await write(works)
        return {work: w}
      })
      if (saved.duplicate) { for (const p of temp) await rm(p, {force: true}); return saved }
      await makeThumb(w).catch(() => false)
      return saved
    } catch (e) {
      for (const p of temp) await rm(p, {force: true})
      throw e
    }
  }

  async function remove(body) {
    if (!validWorkId(body.id)) throw fail('作品编号无效。')
    if (body.confirmed !== true) throw fail('请先确认删除。')
    return queue(async () => {
      const works = await read()
      const w = works.find(x => x.id === body.id)
      if (!w) return {removed: true}
      await write(works.filter(x => x !== w))
      // 只删默认项目自己的文件；素材库里的视频不动
      if (w.file && !/[\\/]/.test(w.file)) await rm(join(filesDir, w.file), {force: true})
      await dropThumbs(w)
      return {removed: true}
    })
  }

  async function find(id) {
    if (!validWorkId(id)) throw fail('作品编号无效。')
    const w = (await read()).find(x => x.id === id)
    if (!w) throw fail('作品不存在或已删除。', 404)
    return w
  }
  async function file(id) {
    const w = await find(id)
    const path = await pathOf(w)
    if (!path) throw fail('素材库里的这条视频已经删除。', 404)
    let size
    try { size = (await stat(path)).size } catch { throw fail('作品文件已不在本机。', 404) }
    return {path, size, type: MIME[extname(path).toLowerCase()] || 'application/octet-stream'}
  }
  async function toLibrary(id) {
    const w = await find(id)
    if (w.kind !== 'video') throw fail('只有视频可以去剪辑。')
    if (w.libraryId && await libraryItem(w.libraryId)) return {libraryId: w.libraryId}
    if (!w.file || !o.library?.adopt) throw fail('这条视频已不在素材库，也没有本机文件。', 404)
    const item = await o.library.adopt(join(filesDir, w.file), w.title)
    await queue(async () => {
      const works = await read(), x = works.find(v => v.id === w.id)
      if (x) { x.libraryId = item.id; await write(works) }
    })
    return {libraryId: item.id}
  }
  async function reveal() {
    await mkdir(filesDir, {recursive: true})
    const [cmd, args] = process.platform === 'darwin' ? ['open', [filesDir]] : process.platform === 'win32' ? ['explorer.exe', [filesDir]] : ['xdg-open', [filesDir]]
    let opened = true
    try { const child = spawn(cmd, args, {stdio: 'ignore', detached: true, windowsHide: true}); child.on('error', () => {}); child.unref() } catch { opened = false }
    return {opened, path: filesDir}
  }

  // ── 从 LibTV 拉取（只读）：列画布 → 列节点 → 看节点详情 → 下载没拉过的，新的在前，每次最多 limit 条 ──
  function status() {
    const {done: _done, ...s} = sync
    return s
  }
  function startSync(run, body) {
    if (!run) throw fail('本机工作台未找到官方 LibTV CLI。', 503)
    if (sync.state === 'running') return status()
    const scope = body.scope === 'all' ? 'all' : 'workbench'
    const limit = Math.max(1, Math.min(100, Math.floor(Number(body.limit)) || 30))
    Object.assign(sync, {state: 'running', scope, limit, boards: 0, scanned: 0, found: 0, pulled: 0, skipped: 0, failed: 0, more: false, message: '正在读取 LibTV 画布…', error: '', startedAt: Date.now(), finishedAt: 0})
    sync.done = runSync(run, scope, limit).finally(() => rm(join(root, '.pulling'), {recursive: true, force: true}).catch(() => {})).then(() => {
      sync.state = 'done'
      sync.message = sync.pulled ? `已拉取 ${sync.pulled} 个作品` + (sync.more ? '，还有更多，可再拉一次。' : '。') : sync.found ? '没有新的作品，之前都已拉取。' : '没有找到生成完成的作品。'
    }, err => {
      sync.state = 'failed'
      sync.error = err.status === 401 ? 'LibTV 还没登录：请到「模型配置 → LibTV 账号」连接后再拉取。' : (err.status ? err.message : 'LibTV 拉取没有完成，请稍后重试。')
      sync.message = ''
    }).finally(() => { sync.finishedAt = Date.now() })
    return status()
  }
  async function boardsOf(run, scope) {
    const boards = [], seen = new Set()
    for (let page = 1; page <= 40; page++) {
      const reply = await run(['project', 'list', '--team-id', '0', '--page', String(page), '--page-size', '50'], 60000)
      const rows = reply?.projectMetaList
      if (!Array.isArray(rows)) throw fail('LibTV 暂未返回画布列表，请重试。', 502)
      const before = seen.size
      for (const b of rows) if (validBoard(b?.uuid) && !seen.has(b.uuid)) { seen.add(b.uuid); boards.push(b) }
      if (!rows.length || seen.size === before || seen.size >= Number(reply.total || 0)) break
    }
    return boards.filter(b => scope === 'all' || workbenchBoard(b.name)).sort((a, b) => (Number(b.updatedAtMs) || 0) - (Number(a.updatedAtMs) || 0))
  }
  async function runSync(run, scope, limit) {
    const boards = await boardsOf(run, scope)
    sync.boards = boards.length
    const done = new Set((await read()).filter(w => w.remote).map(w => w.remote.project + '/' + w.remote.node))
    let detailBudget = 400
    for (const board of boards) {
      if (sync.pulled >= limit) { sync.more = true; break }
      sync.message = `正在查看画布「${clean(board.name, 40)}」（${sync.scanned + 1}/${boards.length}）…`
      const listed = await run(['node', 'list', '-p', board.uuid], 60000)
      sync.scanned++
      const nodes = (Array.isArray(listed?.nodes) ? listed.nodes : []).filter(n => KINDS.includes(n?.type) && nodeKey(n?.id))
      const ready = []
      for (const n of nodes) {
        if (done.has(board.uuid + '/' + n.id)) { sync.skipped++; sync.found++; continue }
        if (detailBudget-- <= 0) { sync.more = true; break }
        let detail
        try { detail = await run(['node', n.id, '-p', board.uuid], 30000) } catch (e) { if (e.status === 401) throw e; continue }
        if (detail?.nodeKey && detail.nodeKey !== n.id) continue
        const kind = finishedMedia(detail)
        if (!kind) continue
        sync.found++
        const data = detail.data || {}
        ready.push({node: n.id, kind, name: clean(data.name || n.name, 60), prompt: clean(data.params?.prompt, 4000), model: clean(data.params?.model, 80), createdAt: nodeTime(data, board)})
      }
      ready.sort((a, b) => b.createdAt - a.createdAt)
      for (const r of ready) {
        if (sync.pulled >= limit) { sync.more = true; break }
        sync.message = `正在下载「${r.name || r.prompt.slice(0, 20) || r.node}」…`
        try { await pull(run, board, r); sync.pulled++; done.add(board.uuid + '/' + r.node) } catch (e) { if (e.status === 401) throw e; sync.failed++ }
      }
      if (detailBudget <= 0) { sync.more = true; break }
    }
  }
  async function pull(run, board, r) {
    const w = {id: newId(), kind: r.kind, source: 'libtv', title: r.prompt ? clean(r.prompt.replace(/\s+/g, ' '), 24) : r.name.replace(/\s*·\s*[0-9a-f]{8}$/, ''), prompt: r.prompt, model: r.model,
      createdAt: r.createdAt, remote: {project: board.uuid, node: r.node}, board: clean(board.name, 60)}
    const tmp = join(root, '.pulling', w.id)
    await mkdir(tmp, {recursive: true})
    try {
      await downloadNode(run, r.node, board.uuid, tmp)
      const got = (await readdir(tmp, {withFileTypes: true})).find(d => d.isFile() && EXT[r.kind].test(d.name))
      if (!got) throw fail('LibTV 没有返回可用的文件。', 502)
      await mkdir(filesDir, {recursive: true})
      w.file = fileName(w, extname(got.name).toLowerCase())
      await rename(join(tmp, got.name), join(filesDir, w.file))
    } finally { await rm(tmp, {recursive: true, force: true}) }
    await queue(async () => { const works = await read(); works.push(w); await write(works) })
    await makeThumb(w).catch(() => false)
    return w
  }

  return {root, filesDir, list, add, remove, file, toLibrary, reveal, startSync, status, sync}
}

const stores = new Map()
async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const c of req) { size += c.length; if (size > MAX_BODY) throw fail('作品太大（超过 120 MB）。', 413); chunks.push(c) }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') || {} } catch { return {} }
}

export async function handleWorks(req, res, url, {work, root, library, libtv}) {
  const send = (code, data) => { if (res.headersSent) return; res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}); res.end(JSON.stringify(data)) }
  try {
    const at = root || work
    if (!stores.has(at)) stores.set(at, worksStore({work, root, library}))
    const s = stores.get(at)
    const path = url.pathname.slice('/api/works/'.length)
    const body = await readBody(req)
    if (path === 'list') return send(200, await s.list(body.brief === true))
    if (path === 'add') return send(200, await s.add(body))
    if (path === 'remove') return send(200, await s.remove(body))
    if (path === 'reveal') return send(200, await s.reveal())
    if (path === 'to-library') return send(200, await s.toLibrary(body.id))
    if (path === 'libtv-sync') return send(200, s.startSync(libtv, body))
    if (path === 'libtv-sync-status') return send(200, s.status())
    if (path === 'file') {
      const f = await s.file(body.id)
      res.writeHead(200, {'Content-Type': f.type, 'Content-Length': f.size, 'Cache-Control': 'no-store'})
      return await pipeline(createReadStream(f.path), res)
    }
    throw fail('未知接口。', 404)
  } catch (e) {
    if (res.headersSent) { res.destroy(); return }
    send(e.status || 500, {error: e.status ? e.message : '默认项目操作失败。'})
  }
}
