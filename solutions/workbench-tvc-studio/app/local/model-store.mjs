// 本地模型：下载、校验、安装、删除，以及「离线 / 在线」偏好。
// 模型存在工作目录「本地模型/<id>/」，偏好存在「本地模型/prefs.json」；页面里的 onnxruntime-web 通过 /api/models/file/* 读取文件。
// 接口都挂在 /api/models/*，鉴权由 server.mjs 统一处理（POST + Origin + X-Local-Session）：
//   list                     → {models:[{id,label,feature,license,source,size,download,state,progress,error}], runtime, prefs, host}
//   install {id}             后台下载（先写 .part，大小和 sha256 都对上才改名），第一次装还会带上推理引擎
//   status {id} / cancel {id} / remove {id, confirmed:true}
//   prefs / prefs-save {face, search, matting, searchOnline:{model}}
//   file/<id>/<name>         把已安装的模型文件交给页面（页面带鉴权头 POST 取回，再交给 onnxruntime）
import {createHash} from 'node:crypto'
import {createReadStream, createWriteStream} from 'node:fs'
import {mkdir, readFile, rm, stat, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {MODEL_CATALOG, ORT_RUNTIME} from './model-catalog.mjs'
import {replaceFile, writeFileAtomic} from './atomic-file.mjs'

const fail = (message, status = 400) => Object.assign(new Error(message), {status})
const MODES = ['auto', 'local', 'online']
const sum = files => files.reduce((a, f) => a + (Number(f.size) || 0), 0)

/** 偏好：face / search 各是 auto（有本地模型用本地，没有就用在线）/ local / online；searchOnline.model 是在线向量模型名称。
 *  matting（AI 抠像）没有在线服务，只有 auto / local */
export function normalizePrefs(raw) {
  const p = raw && typeof raw === 'object' ? raw : {}
  const model = String(p.searchOnline?.model ?? '').trim()
  return {
    face: MODES.includes(p.face) ? p.face : 'auto',
    search: MODES.includes(p.search) ? p.search : 'auto',
    matting: p.matting === 'local' ? 'local' : 'auto',
    searchOnline: {model: /^[A-Za-z0-9._:/-]{1,80}$/.test(model) ? model : ''},
  }
}

/**
 * @param {{root:string, catalog?:object[], runtime?:object, fetch?:typeof fetch, stallMs?:number}} o
 */
export function modelStore(o) {
  const root = o.root
  const catalog = o.catalog || MODEL_CATALOG
  const runtime = o.runtime === undefined ? ORT_RUNTIME : o.runtime
  const get = o.fetch || globalThis.fetch
  const stallMs = o.stallMs || 60000
  const jobs = new Map()      // id → {ctrl, total, parts:[{done}], promise}
  const errors = new Map()    // id → 上次失败原因
  let runtimeJob = null       // 推理引擎下载（几个模型同时装时共用）
  const dirOf = id => join(root, id)
  const find = id => catalog.find(m => m.id === String(id || ''))

  /** 已安装：installed.json 记的文件和目录里的文件名、sha256 一致，且文件都在、大小对 */
  async function installed(entry) {
    if (!entry?.files?.length) return false
    try {
      const mark = JSON.parse(await readFile(join(dirOf(entry.id), 'installed.json'), 'utf8'))
      for (const f of entry.files) {
        if (!mark.files?.some(x => x.name === f.name && x.sha256 === f.sha256)) return false
        if ((await stat(join(dirOf(entry.id), f.name))).size !== f.size) return false
      }
      return true
    } catch { return false }
  }
  const runtimeReady = async () => !runtime || installed(runtime)

  async function view(entry) {
    const job = jobs.get(entry.id)
    const rt = await runtimeReady()
    const own = await installed(entry)
    const size = sum(entry.files || [])
    const state = job ? 'downloading' : own && rt ? 'ready' : errors.has(entry.id) ? 'failed' : 'none'
    const done = job ? job.parts.reduce((a, p) => a + p.done, 0) : 0
    return {
      id: entry.id, label: entry.label, feature: entry.feature, license: entry.license, source: entry.source,
      size, download: (own ? 0 : size) + (rt || !runtime ? 0 : sum(runtime.files)), files: (entry.files || []).length,
      state, progress: job ? Math.min(1, job.total ? done / job.total : 0) : state === 'ready' ? 1 : 0,
      error: state === 'failed' ? errors.get(entry.id) : '',
    }
  }
  async function runtimeView() {
    if (!runtime) return null
    const ready = await runtimeReady()
    return {id: runtime.id, label: runtime.label, license: runtime.license, source: runtime.source, size: sum(runtime.files),
      state: runtimeJob ? 'downloading' : ready ? 'ready' : 'none', progress: runtimeJob ? runtimeJob.part.done / sum(runtime.files) : ready ? 1 : 0}
  }

  /** 下载一个文件：主地址不行就换镜像；边下边算 sha256，超出大小立即停；全对上才从 .part 改名 */
  async function fetchFile(dir, f, part, signal) {
    const target = join(dir, f.name), temp = target + '.part'
    let last = null
    for (const url of [f.url, ...(f.mirrors || [])]) {
      const start = part.done
      const stall = new AbortController()
      let timer = setTimeout(() => stall.abort(), stallMs)
      const kick = () => { clearTimeout(timer); timer = setTimeout(() => stall.abort(), stallMs) }
      try {
        const r = await get(url, {signal: AbortSignal.any([signal, stall.signal]), redirect: 'follow'})
        if (!r.ok || !r.body) throw fail(`下载失败（HTTP ${r.status}）`, 502)
        const length = Number(r.headers.get('content-length'))
        if (length && length !== f.size) throw fail('文件大小和目录里写的不一致', 502)
        const hash = createHash('sha256')
        let got = 0
        await pipeline(Readable.fromWeb(r.body), async function* (src) {
          for await (const c of src) {
            got += c.length; part.done += c.length; kick()
            if (got > f.size) throw fail('文件比目录里写的大', 502)
            hash.update(c); yield c
          }
        }, createWriteStream(temp))
        if (got !== f.size) throw fail('文件没有下载完整', 502)
        if (hash.digest('hex') !== f.sha256) throw fail('文件校验没有通过（sha256 不一致）', 502)
        await replaceFile(temp, target)
        return
      } catch (e) {
        await rm(temp, {force: true})
        part.done = start
        if (signal.aborted) throw fail('已取消', 499)
        last = stall.signal.aborted ? fail('下载长时间没有进度', 504) : e
      } finally { clearTimeout(timer) }
    }
    throw last?.status ? last : fail('连不上下载地址，请检查网络', 502)
  }
  async function fetchEntry(entry, part, signal) {
    const dir = dirOf(entry.id)
    await mkdir(dir, {recursive: true})
    await rm(join(dir, 'installed.json'), {force: true})
    for (const f of entry.files) await fetchFile(dir, f, part, signal)
    await writeFile(join(dir, 'installed.json'), JSON.stringify({id: entry.id, files: entry.files.map(f => ({name: f.name, size: f.size, sha256: f.sha256})), at: Date.now()}))
  }
  /** 推理引擎：没装就下载；别的模型正在下载它时等那一份（那一份被取消了就自己再下一次） */
  async function ensureRuntime(job) {
    for (let i = 0; i < 2; i++) {
      if (await runtimeReady()) return
      if (!runtimeJob) {
        const part = {done: 0}, ctrl = new AbortController()
        const promise = fetchEntry(runtime, part, ctrl.signal).finally(() => { if (runtimeJob?.promise === promise) runtimeJob = null })
        runtimeJob = {part, ctrl, promise, owner: job}
      }
      const rj = runtimeJob
      job.parts.push(rj.part)
      const stop = () => { if (rj.owner === job) rj.ctrl.abort() }
      job.ctrl.signal.addEventListener('abort', stop, {once: true})
      try { await rj.promise; return } catch (e) {
        job.parts.splice(job.parts.indexOf(rj.part), 1)
        if (job.ctrl.signal.aborted || rj.owner === job) throw e
      } finally { job.ctrl.signal.removeEventListener('abort', stop) }
    }
    throw fail('推理引擎没有下载成功', 502)
  }

  async function install(id) {
    const entry = find(id)
    if (!entry) throw fail('不认识的模型。', 404)
    if (!entry.files?.length) throw fail('这个模型还没有可下载的文件。')
    if (jobs.has(entry.id) || (await view(entry)).state === 'ready') return view(entry)
    errors.delete(entry.id)
    const own = await installed(entry)
    const job = {ctrl: new AbortController(), parts: [], total: (own ? 0 : sum(entry.files)) + (runtime && !(await runtimeReady()) ? sum(runtime.files) : 0)}
    jobs.set(entry.id, job)
    job.promise = (async () => {
      try {
        if (runtime) await ensureRuntime(job)
        if (!own) {
          const part = {done: 0}
          job.parts.push(part)
          await fetchEntry(entry, part, job.ctrl.signal)
        }
      } catch (e) {
        if (!job.ctrl.signal.aborted) errors.set(entry.id, e.status ? e.message : '下载失败，请重试。')
      } finally { jobs.delete(entry.id) }
    })()
    return view(entry)
  }
  async function cancel(id) {
    const entry = find(id)
    if (!entry) throw fail('不认识的模型。', 404)
    const job = jobs.get(entry.id)
    if (job) { job.ctrl.abort(); await job.promise }
    return view(entry)
  }
  async function remove(id, confirmed) {
    const entry = find(id)
    if (!entry) throw fail('不认识的模型。', 404)
    if (confirmed !== true) throw fail('删除前请先确认。')
    await cancel(entry.id)
    await rm(dirOf(entry.id), {recursive: true, force: true})
    errors.delete(entry.id)
    // 一个本地模型都不剩了，推理引擎也一起删掉
    if (runtime && !runtimeJob) {
      let any = false
      for (const m of catalog) if (await installed(m)) { any = true; break }
      if (!any) await rm(dirOf(runtime.id), {recursive: true, force: true})
    }
    return view(entry)
  }
  async function list() {
    return {models: await Promise.all(catalog.map(view)), runtime: await runtimeView()}
  }

  const prefsFile = () => join(root, 'prefs.json')
  async function prefs() {
    try { return normalizePrefs(JSON.parse(await readFile(prefsFile(), 'utf8'))) } catch { return normalizePrefs({}) }
  }
  async function savePrefs(body) {
    const cur = await prefs()
    const next = normalizePrefs({...cur, ...body, searchOnline: {...cur.searchOnline, ...(body?.searchOnline || {})}})
    if (body?.searchOnline?.model && !next.searchOnline.model) throw fail('在线模型名称只能用字母、数字和 . _ : / -，最多 80 个字符。')
    await mkdir(root, {recursive: true})
    await writeFileAtomic(prefsFile(), JSON.stringify(next))
    return next
  }

  /** 已安装的文件路径（只认目录里列出的文件名）；没装好返回 null */
  async function filePath(id, name) {
    const entry = runtime && id === runtime.id ? runtime : find(id)
    const f = entry?.files?.find(x => x.name === name)
    if (!f || !(await installed(entry))) return null
    return {path: join(dirOf(entry.id), f.name), size: f.size, wasm: /\.wasm$/i.test(f.name)}
  }

  return {list, install, cancel, remove, prefs, savePrefs, filePath, status: id => { const e = find(id); if (!e) throw fail('不认识的模型。', 404); return view(e) }, jobs}
}

const stores = new Map()
function storeFor(work) {
  const root = join(work, '本地模型')
  if (!stores.has(root)) stores.set(root, modelStore({root}))
  return stores.get(root)
}

function json(res, body, status = 200) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'})
  res.end(JSON.stringify(body))
}

export async function handleModels(req, res, url, {work, hostWriter, store} = {}) {
  const s = store || storeFor(work)
  const path = url.pathname.slice('/api/models/'.length)
  try {
    if (path.startsWith('file/')) {
      const [id, name] = path.slice(5).split('/').map(x => { try { return decodeURIComponent(x) } catch { return '' } })
      const f = await s.filePath(id, name)
      if (!f) return json(res, {error: '这个模型还没有安装。'}, 404)
      res.writeHead(200, {'Content-Type': f.wasm ? 'application/wasm' : 'application/octet-stream', 'Content-Length': f.size})
      return await pipeline(createReadStream(f.path), res)
    }
    let body = {}
    try { body = JSON.parse(await new Response(Readable.toWeb(req)).text() || '{}') } catch { /* 空 */ }
    if (path === 'list') return json(res, {...await s.list(), prefs: await s.prefs(), host: !!hostWriter})
    if (path === 'install') return json(res, {model: await s.install(body.id)})
    if (path === 'status') return json(res, {model: await s.status(body.id)})
    if (path === 'cancel') return json(res, {model: await s.cancel(body.id)})
    if (path === 'remove') return json(res, {model: await s.remove(body.id, body.confirmed)})
    if (path === 'prefs') return json(res, {prefs: await s.prefs()})
    if (path === 'prefs-save') return json(res, {prefs: await s.savePrefs(body)})
    return json(res, {error: '未知接口。'}, 404)
  } catch (e) {
    if (res.headersSent) { res.destroy(); return }
    return json(res, {error: e.status ? e.message : '本地模型操作失败。'}, e.status && e.status !== 499 ? e.status : e.status ? 400 : 500)
  }
}
