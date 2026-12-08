// 本地模型（页面这一侧）：加载 onnxruntime-web、读模型状态和偏好、取模型文件，以及「模型没装好」时的引导块。
//   loadOrt()                  加载随方案带的 vendor/ort/ort.wasm.min.mjs；.wasm 由本机服务从「本地模型/onnxruntime-web/」交给它
//   modelsState(fresh)         /api/models/list（几秒内重复调用共用一次结果）
//   modelReady(id)             这个模型装好了没有
//   modelFile(id, name)        取已安装的模型文件（ArrayBuffer）；/api/* 只收带鉴权头的 POST，所以不能直接把地址交给 onnxruntime
//   createSession(id, name)    用本地模型建一个推理会话
//   featureMode(state, f)      'face' / 'search' / 'matting' 这次该用 'local' 还是 'online'；都用不了返回 ''（matting 只有本地）
//   needModel(o, {feature, message})  引导块 HTML：按钮带用户去「模型配置 → 特殊模型」并滚到对应模型
import {studioHeaders} from './jimeng-account.mjs'
import {t} from './locale.mjs'

const RUNTIME = {id: 'onnxruntime-web', wasm: 'ort-wasm-simd-threaded.wasm'}
const FEATURE_MODEL = {face: 'ultraface', search: 'chinese-clip', matting: 'modnet'}
const FEATURE_TEXT = {
  face: {name: '跟随人脸', model: '人脸检测模型', online: '在线识别（用系统主模型看图）'},
  search: {name: '素材语义搜索', model: '中文图文向量模型', online: '在线向量模型'},
  matting: {name: 'AI 抠像', model: '人像抠图模型（MODNet）', online: ''},
}

async function post(path, body) {
  const r = await fetch(path, {method: 'POST', cache: 'no-store', headers: studioHeaders({'Content-Type': 'application/json'}), body: JSON.stringify(body || {})})
  let data = null
  try { data = await r.json() } catch { /* 非 JSON */ }
  if (!r.ok) throw new Error(data?.error || t('本机服务没有完成操作（{0}）。', r.status))
  return data
}

let cached = null, cachedAt = 0
/** 模型列表 + 偏好 + 是否在企业助手里打开（host）。fresh 为真时不用缓存 */
export async function modelsState(fresh = false) {
  if (!fresh && cached && Date.now() - cachedAt < 3000) return cached
  cached = await post('/api/models/list')
  cachedAt = Date.now()
  return cached
}
export async function modelReady(id) {
  return (await modelsState()).models?.find(m => m.id === id)?.state === 'ready'
}

/** 已安装的模型文件（ArrayBuffer） */
export async function modelFile(id, name) {
  const r = await fetch('/api/models/file/' + encodeURIComponent(id) + '/' + encodeURIComponent(name), {method: 'POST', cache: 'no-store', headers: studioHeaders({})})
  if (!r.ok) {
    let msg = ''
    try { msg = (await r.json()).error } catch { /* 非 JSON */ }
    throw new Error(msg || t('读取本地模型失败（{0}）。', r.status))
  }
  return r.arrayBuffer()
}

let ortPromise = null
/** onnxruntime-web（只用 WebAssembly 后端）。页面没有跨源隔离时只能单线程 */
export function loadOrt() {
  ortPromise ||= (async () => {
    const ort = await import('/vendor/ort/ort.wasm.min.mjs')
    ort.env.wasm.wasmPaths = '/vendor/ort/'
    ort.env.wasm.wasmBinary = await modelFile(RUNTIME.id, RUNTIME.wasm)
    if (!globalThis.crossOriginIsolated) ort.env.wasm.numThreads = 1
    ort.env.logLevel = 'error'
    return ort
  })()
  ortPromise.catch(() => { ortPromise = null })
  return ortPromise
}

const sessions = new Map()
/** 本地模型推理会话（同一个文件只建一次） */
export function createSession(id, name, options = {}) {
  const key = id + '/' + name
  if (!sessions.has(key)) {
    const p = (async () => {
      const ort = await loadOrt()
      return ort.InferenceSession.create(new Uint8Array(await modelFile(id, name)), {executionProviders: ['wasm'], graphOptimizationLevel: 'all', logSeverityLevel: 3, ...options})
    })()
    sessions.set(key, p)
    p.catch(() => sessions.delete(key))
  }
  return sessions.get(key)
}

/** 在线是否可用：人脸跟随用系统主模型看图（要在企业助手里打开）；语义搜索还要填了在线向量模型名称；抠像没有在线服务 */
function onlineOk(state, feature) {
  if (!state?.host || feature === 'matting') return false
  return feature === 'search' ? !!state.prefs?.searchOnline?.model : true
}
/** 按偏好决定这次用本地还是在线：auto = 本地模型装好了用本地，否则在线能用就在线；都不行返回 '' */
export function featureMode(state, feature) {
  const pref = state?.prefs?.[feature] || 'auto'
  const local = state?.models?.find(m => m.id === FEATURE_MODEL[feature])?.state === 'ready'
  if (pref === 'local') return local ? 'local' : ''
  if (pref === 'online') return onlineOk(state, feature) ? 'online' : ''
  return local ? 'local' : onlineOk(state, feature) ? 'online' : ''
}
/** 用不了时给用户看的原因（配合 needModel 的 message） */
export function featureWhy(state, feature) {
  const x = FEATURE_TEXT[feature] || FEATURE_TEXT.face
  const pref = state?.prefs?.[feature] || 'auto'
  const m = state?.models?.find(y => y.id === FEATURE_MODEL[feature])
  if (m?.state === 'downloading') return t('{0}正在下载（{1}%），装好后就能用。', t(x.model), Math.round((m.progress || 0) * 100))
  if (feature === 'matting') return t('「{0}」要用{1}，在本机运行、画面不出本机（暂无在线抠像）。请先下载安装。', t(x.name), t(x.model))
  if (pref === 'local') return t('「{0}」设成了只用本地模型，但{1}还没有安装。', t(x.name), t(x.model))
  if (pref === 'online') return state?.host ? t('「{0}」设成了只用在线模型，但还没有配置{1}。', t(x.name), t(x.online)) : t('在线模型只有在企业助手里打开时才能用。')
  return t('「{0}」需要先下载安装{1}，或者配置{2}。', t(x.name), t(x.model), t(x.online))
}

// 引导块的按钮：页面一般用 innerHTML 重画，所以统一在 document 上接点击
let opener = null
let bound = false
/** 告诉引导块怎么打开模型配置页（tool-pages 创建时设置） */
export function setModelsOpener(fn) { opener = fn }
function bind() {
  if (bound || typeof document === 'undefined') return
  bound = true
  document.addEventListener('click', ev => {
    const el = ev.target?.closest?.('[data-need-model]')
    if (!el || !opener) return
    ev.preventDefault()
    opener('local', el.dataset.needModel)
  })
}
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]))
/**
 * 「模型没装好」引导块：返回 HTML，按钮点了打开「模型配置 → 特殊模型」并滚到对应模型。
 * o.openModels(tab, id) 有就用它，没有就用 setModelsOpener 设好的；feature：'face' / 'search' / 'matting'
 */
export function needModel(o, {feature = 'face', message = ''} = {}) {
  if (o?.openModels) opener = o.openModels
  bind()
  const id = FEATURE_MODEL[feature] || feature
  return `<div class="need-model" role="note"><p>${esc(message || t('这个功能需要本地模型或在线模型。'))}</p>
    <button type="button" class="soft" data-need-model="${esc(id)}">${t('去「模型配置 → 特殊模型」下载安装')}</button></div>`
}
