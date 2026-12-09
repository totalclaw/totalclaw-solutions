// 素材语义搜索：用一句话找镜头。
//   离线：浏览器里用 onnxruntime 跑 Chinese-CLIP（模型在「模型配置 → 本地模型」下载，见 ort-loader.mjs），
//        每段缩略图算一个画面向量存进本机（/api/search/put），搜索时把这句话算成文字向量，本机服务按余弦相似度排出镜头。
//   在线：同一流程，向量改由 qiye-app 主进程调火山方舟多模态向量（/api/search/embed-online，密钥不出主进程）。
// 模型是图文合一的单个 ONNX（输入 input_ids / attention_mask / pixel_values，输出 text_embeds / image_embeds）：
//   算文字向量时配一张全零图，算画面向量时配一句只有 [CLS][SEP] 的空文字。
// 纯函数（分词、图片预处理、归一化）不碰 DOM，供 Node 单测。

export const CLIP_ID = 'chinese-clip'
export const CLIP_SIZE = 224
export const CLIP_MAX_TOKENS = 52   // Chinese-CLIP 的文字长度（含 [CLS]、[SEP]）
export const CLIP_MEAN = [0.48145466, 0.4578275, 0.40821073]
export const CLIP_STD = [0.26862954, 0.26130258, 0.27577711]
export const ONLINE_MODEL = 'doubao-embedding-vision-251215'
const CLIP_FILES = ['model_q4f16.onnx', 'model_quantized.onnx']

// ── 分词：BERT WordPiece（BertTokenizer，do_lower_case，中文按字切） ──

/** vocab.txt → Map(词 → 编号) */
export function parseVocab(text) {
  const vocab = new Map()
  String(text || '').split(/\r?\n/).forEach((w, i) => { if (w && !vocab.has(w)) vocab.set(w, i) })
  return vocab
}

const isCjk = cp => (cp >= 0x4e00 && cp <= 0x9fff) || (cp >= 0x3400 && cp <= 0x4dbf) || (cp >= 0x20000 && cp <= 0x2a6df) ||
  (cp >= 0x2a700 && cp <= 0x2b73f) || (cp >= 0x2b740 && cp <= 0x2b81f) || (cp >= 0x2b820 && cp <= 0x2ceaf) ||
  (cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0x2f800 && cp <= 0x2fa1f)
const isPunct = (ch, cp) => (cp >= 33 && cp <= 47) || (cp >= 58 && cp <= 64) || (cp >= 91 && cp <= 96) || (cp >= 123 && cp <= 126) || /\p{P}/u.test(ch)

/** BasicTokenizer：清理控制字符、中文逐字、小写去重音、按标点切 */
export function basicTokens(text) {
  let out = ''
  for (const ch of String(text || '')) {
    const cp = ch.codePointAt(0)
    if (cp === 0 || cp === 0xfffd) continue
    if (/[\t\n\r]/.test(ch) || /\p{Zs}/u.test(ch)) { out += ' '; continue }
    if (/[\p{Cc}\p{Cf}]/u.test(ch)) continue
    out += isCjk(cp) ? ' ' + ch + ' ' : ch
  }
  const tokens = []
  for (const word of out.split(' ')) {
    if (!word) continue
    const w = word.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '')
    let cur = ''
    for (const ch of w) {
      if (isPunct(ch, ch.codePointAt(0))) { if (cur) tokens.push(cur); tokens.push(ch); cur = '' } else cur += ch
    }
    if (cur) tokens.push(cur)
  }
  return tokens
}

/** WordPiece：最长匹配，后续片段加 ##；拼不出来就是 [UNK] */
export function wordPieces(token, vocab, unk = '[UNK]') {
  const chars = [...token]
  if (chars.length > 100) return [unk]
  const out = []
  for (let start = 0; start < chars.length;) {
    let end = chars.length, piece = null
    while (start < end) {
      const sub = (start > 0 ? '##' : '') + chars.slice(start, end).join('')
      if (vocab.has(sub)) { piece = sub; break }
      end--
    }
    if (!piece) return [unk]
    out.push(piece)
    start = end
  }
  return out
}

/** 一句话 → {ids, mask}（[CLS] … [SEP]，超长截断到 maxLen） */
export function bertTokenize(text, vocab, {maxLen = CLIP_MAX_TOKENS} = {}) {
  const id = w => vocab.get(w) ?? vocab.get('[UNK]') ?? 100
  const pieces = basicTokens(text).flatMap(t => wordPieces(t, vocab))
  const ids = [vocab.get('[CLS]') ?? 101, ...pieces.slice(0, Math.max(0, maxLen - 2)).map(id), vocab.get('[SEP]') ?? 102]
  return {ids, mask: ids.map(() => 1)}
}

/** 一批句子补齐成同样长度（[PAD]=0，mask=0） */
export function padBatch(list) {
  const len = Math.max(...list.map(x => x.ids.length))
  return {len, ids: list.flatMap(x => [...x.ids, ...Array(len - x.ids.length).fill(0)]), mask: list.flatMap(x => [...x.mask, ...Array(len - x.mask.length).fill(0)])}
}

// ── 图片预处理：已缩放到 224×224 的 RGBA → CHW float（/255，减均值除方差） ──

export function toPixelValues(rgba, w = CLIP_SIZE, h = CLIP_SIZE, {mean = CLIP_MEAN, std = CLIP_STD, out, offset = 0} = {}) {
  const plane = w * h
  const dst = out || new Float32Array(3 * plane)
  for (let i = 0; i < plane; i++) {
    for (let c = 0; c < 3; c++) dst[offset + c * plane + i] = (rgba[i * 4 + c] / 255 - mean[c]) / std[c]
  }
  return dst
}

export function l2norm(v) {
  let s = 0
  for (const x of v) s += x * x
  const k = s > 0 ? 1 / Math.sqrt(s) : 0
  return Array.from(v, x => x * k)
}

/** 向量传给本机服务前留 5 位小数（JSON 小一半，排序不受影响） */
export const compact = v => v.map(x => Math.round(x * 1e5) / 1e5)

// ── 浏览器部分 ──

function headers(extra) {
  if (typeof document === 'undefined' || !document.documentElement.hasAttribute('data-local-studio')) return extra
  return {...extra, 'X-Local-Session': localStorage.getItem('frame-local-session') || ''}
}
export async function api(path, body, signal) {
  const r = await fetch(path, {method: 'POST', cache: 'no-store', headers: headers({'Content-Type': 'application/json'}), body: JSON.stringify(body || {}), signal})
  let data = null
  try { data = await r.json() } catch { /* 非 JSON */ }
  if (!r.ok) throw Object.assign(new Error(data?.error || `本机服务没有完成操作（${r.status}）。`), {status: r.status, data})
  return data
}
const loader = () => import('./ort-loader.mjs')

/** 在线向量能不能用：主进程有没有火山方舟密钥（只回是否可用，不回密钥） */
async function onlineReady(model) {
  try { const r = await api('/api/search/embed-online', {probe: true, model}); return {ready: !!r.ready, message: r.message || ''} } catch (e) { return {ready: false, message: e.message} }
}

/** 页面里只建一次的本地 Chinese-CLIP 会话（ort-loader.mjs 负责引擎和模型文件） */
let clipSession = null
async function clip() {
  if (clipSession) return clipSession
  clipSession = (async () => {
    const {loadOrt, createSession, modelFile} = await loader()
    const ort = await loadOrt()
    const vocab = parseVocab(new TextDecoder().decode(await modelFile(CLIP_ID, 'vocab.txt')))
    let session = null, err = null
    // 目录里装的是哪个 ONNX 就用哪个（4 位量化优先，没装的读不到，接着试下一个）
    for (const name of CLIP_FILES) {
      try { session = await createSession(CLIP_ID, name); break } catch (e) { err = e }
    }
    if (!session) throw Object.assign(new Error('本地模型加载失败：' + String(err?.message || err || '没有可用的模型文件').slice(0, 160)), {needModel: true})
    return {ort, session, vocab}
  })()
  try { return await clipSession } catch (e) { clipSession = null; throw e }
}

const textCache = new Map()
async function localText(text) {
  const key = String(text).trim()
  if (textCache.has(key)) return textCache.get(key)
  const {ort, session, vocab} = await clip()
  const {ids, mask} = bertTokenize(key, vocab)
  const T = (data, dims) => new ort.Tensor('int64', BigInt64Array.from(data, BigInt), dims)
  const out = await session.run({
    input_ids: T(ids, [1, ids.length]), attention_mask: T(mask, [1, mask.length]),
    pixel_values: new ort.Tensor('float32', new Float32Array(3 * CLIP_SIZE * CLIP_SIZE), [1, 3, CLIP_SIZE, CLIP_SIZE]),
  })
  const v = l2norm(out.text_embeds.data)
  textCache.set(key, v)
  if (textCache.size > 50) textCache.delete(textCache.keys().next().value)
  return v
}

/** 图片地址（data URL 也行）→ 224×224 RGBA */
async function rgbaOf(src) {
  const blob = await (await fetch(src)).blob()
  const bmp = await createImageBitmap(blob)
  const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(CLIP_SIZE, CLIP_SIZE) : Object.assign(document.createElement('canvas'), {width: CLIP_SIZE, height: CLIP_SIZE})
  const g = cv.getContext('2d', {willReadFrequently: true})
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'
  g.drawImage(bmp, 0, 0, CLIP_SIZE, CLIP_SIZE)   // Chinese-CLIP 不裁中间，直接缩放到 224×224
  bmp.close?.()
  return g.getImageData(0, 0, CLIP_SIZE, CLIP_SIZE).data
}

async function localImages(srcs) {
  const {ort, session} = await clip()
  const plane = 3 * CLIP_SIZE * CLIP_SIZE
  const px = new Float32Array(srcs.length * plane)
  for (let i = 0; i < srcs.length; i++) toPixelValues(await rgbaOf(srcs[i]), CLIP_SIZE, CLIP_SIZE, {out: px, offset: i * plane})
  const T = (data, dims) => new ort.Tensor('int64', BigInt64Array.from(data, BigInt), dims)
  const out = await session.run({input_ids: T([101, 102], [1, 2]), attention_mask: T([1, 1], [1, 2]), pixel_values: new ort.Tensor('float32', px, [srcs.length, 3, CLIP_SIZE, CLIP_SIZE])})
  const d = out.image_embeds.data, dim = d.length / srcs.length
  return srcs.map((_, i) => l2norm(d.subarray(i * dim, (i + 1) * dim)))
}

/**
 * 语义搜索引擎（页面里一个实例即可）。
 * mode()：{mode:'local'|'online'|'none', model, label, message?}
 */
export function createSemanticSearch() {
  let picked = null
  /** 按偏好选（ort-loader.featureMode）：auto = 装了本地模型就离线，否则配了在线模型就在线，都没有就引导去「模型配置」 */
  async function mode(fresh = false) {
    if (picked && !fresh) return picked
    const {modelsState, featureMode, featureWhy} = await loader()
    const state = await modelsState(fresh)
    const via = featureMode(state, 'search')
    const online = String(state?.prefs?.searchOnline?.model || ONLINE_MODEL)
    if (via === 'local') picked = {mode: 'local', model: CLIP_ID, label: '本地模型 · Chinese-CLIP'}
    else if (via === 'online') {
      const ok = await onlineReady(online)
      picked = ok.ready ? {mode: 'online', model: 'ark-' + online, online, label: '在线模型 · ' + online} : {mode: 'none', model: '', label: '', message: ok.message || featureWhy(state, 'search')}
    } else picked = {mode: 'none', model: '', label: '', message: featureWhy(state, 'search')}
    return picked
  }

  async function embedTexts(texts, m) {
    if (m.mode === 'local') return Promise.all(texts.map(localText))
    const r = await api('/api/search/embed-online', {model: m.online, texts})
    return r.vectors.map(l2norm)
  }

  /** 各素材的索引情况：{items:[{id, segments, analyzed, indexed, stale}]} */
  async function status(ids, m) {
    m ||= await mode()
    return api('/api/search/status', {ids, model: m.model})
  }

  /** 给一条素材建索引：每段一张缩略图，分批算向量，onProgress(done, total) */
  async function indexItem(id, {onProgress, signal, batch = 8} = {}) {
    const m = await mode()
    if (m.mode === 'none') throw Object.assign(new Error(m.message), {needModel: true})
    const st = await api('/api/media/status', {id, thumbs: true}, signal)
    const segs = st.item?.analysis?.state === 'done' ? st.item.analysis.segments || [] : []
    if (!segs.length) throw new Error('这条素材还没分析完，分析后才能建索引。')
    const shots = segs.map((s, i) => ({n: s.n, thumb: st.thumbs?.[i] || ''})).filter(s => s.thumb)
    const step = m.mode === 'online' ? 4 : batch
    let done = 0, first = true
    onProgress?.(0, shots.length)
    for (let i = 0; i < shots.length; i += step) {
      if (signal?.aborted) throw Object.assign(new Error('已取消'), {name: 'AbortError'})
      const part = shots.slice(i, i + step)
      const vecs = m.mode === 'local'
        ? await localImages(part.map(s => s.thumb))
        : (await api('/api/search/embed-online', {model: m.online, shots: part.map(s => ({id, n: s.n}))}, signal)).vectors.map(l2norm)
      await api('/api/search/put', {id, model: m.model, dim: vecs[0]?.length || 0, replace: first, vectors: part.map((s, k) => ({n: s.n, v: compact(vecs[k])}))}, signal)
      first = false
      done += part.length
      onProgress?.(done, shots.length)
    }
    return {count: done}
  }

  /** 一句话 → 最像的镜头 [{id, name, n, start, end, text, score, thumb}] */
  async function search(text, {ids, topK = 30} = {}) {
    const m = await mode()
    if (m.mode === 'none') throw Object.assign(new Error(m.message), {needModel: true})
    const [vector] = await embedTexts([String(text).trim()], m)
    return api('/api/search/query', {vector: compact(vector), model: m.model, ids, topK})
  }

  return {mode, status, indexItem, search, reset() { picked = null }}
}
