import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {createRequire} from 'node:module'
import {existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {basicTokens, bertTokenize, padBatch, parseVocab, toPixelValues, l2norm, CLIP_MEAN, CLIP_STD} from '../public/semantic-search.mjs'
import {createEmbedIndex, handleSearch, encodeVec, decodeVec, toHalf, fromHalf, topShots, modelSlug, segmentAt} from '../local/embed-index.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const req = createRequire(join(here, '../../src/main/index.cjs'))

// 小词表：编号就是行号
const VOCAB = parseVocab(['[PAD]', '[UNK]', '[CLS]', '[SEP]', '一', '只', '猫', '跑', '，', '!', 'run', '##ning', 'cat', '##s', 'cafe', '3', '##d', 'the'].join('\n'))
const ids = words => words.map(w => VOCAB.get(w))

test('分词：中文逐字，前后加 [CLS] [SEP]', () => {
  assert.deepEqual(bertTokenize('一只猫', VOCAB).ids, ids(['[CLS]', '一', '只', '猫', '[SEP]']))
  assert.deepEqual(bertTokenize('一只猫', VOCAB).mask, [1, 1, 1, 1, 1])
  assert.deepEqual(basicTokens('一只猫在跑'), ['一', '只', '猫', '在', '跑'])
})

test('分词：英文小写、WordPiece 拆分、标点单独成词、去重音', () => {
  assert.deepEqual(basicTokens('Running Cats!'), ['running', 'cats', '!'])
  assert.deepEqual(bertTokenize('Running Cats!', VOCAB).ids, ids(['[CLS]', 'run', '##ning', 'cat', '##s', '!', '[SEP]']))
  assert.deepEqual(bertTokenize('Café', VOCAB).ids, ids(['[CLS]', 'cafe', '[SEP]']))
})

test('分词：中英混排、全角标点、控制字符、词表外的字 → [UNK]', () => {
  assert.deepEqual(basicTokens('猫Cat，跑\u0000\t3D'), ['猫', 'cat', '，', '跑', '3d'])
  assert.deepEqual(bertTokenize('猫Cat，跑 3D the', VOCAB).ids, ids(['[CLS]', '猫', 'cat', '，', '跑', '3', '##d', 'the', '[SEP]']))
  assert.deepEqual(bertTokenize('狗 xyz', VOCAB).ids, ids(['[CLS]', '[UNK]', '[UNK]', '[SEP]']))
})

test('分词：超长截断到 52 个（含 [CLS] [SEP]），批量补齐', () => {
  const long = bertTokenize('猫'.repeat(200), VOCAB)
  assert.equal(long.ids.length, 52)
  assert.equal(long.ids.at(-1), VOCAB.get('[SEP]'))
  const b = padBatch([bertTokenize('一只猫', VOCAB), bertTokenize('猫', VOCAB)])
  assert.equal(b.len, 5)
  assert.deepEqual(b.mask, [1, 1, 1, 1, 1, 1, 1, 1, 0, 0])
  assert.deepEqual(b.ids.slice(5), [...ids(['[CLS]', '猫', '[SEP]']), 0, 0])
})

test('图片预处理：RGBA → CHW，/255 后减均值除方差', () => {
  const rgba = new Uint8ClampedArray([255, 0, 128, 255, 0, 255, 64, 255])  // 2×1
  const px = toPixelValues(rgba, 2, 1)
  assert.equal(px.length, 6)
  const want = (v, c) => (v / 255 - CLIP_MEAN[c]) / CLIP_STD[c]
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, `${a} ≠ ${b}`)
  close(px[0], want(255, 0)); close(px[1], want(0, 0))      // R 平面
  close(px[2], want(0, 1)); close(px[3], want(255, 1))      // G 平面
  close(px[4], want(128, 2)); close(px[5], want(64, 2))     // B 平面
  // 写进一批里的第 2 张
  const batch = new Float32Array(12)
  toPixelValues(rgba, 2, 1, {out: batch, offset: 6})
  assert.deepEqual([...batch.slice(0, 6)], [0, 0, 0, 0, 0, 0])
  close(batch[6], want(255, 0))
  const n = l2norm([3, 4])
  close(n[0], 0.6); close(n[1], 0.8)
})

test('向量存储：float16 编解码误差很小，余弦 top-K 按段取最高分', () => {
  for (const x of [0, 1, -1, 0.1234, -0.0456, 1e-5, 65504]) assert.ok(Math.abs(fromHalf(toHalf(x)) - x) <= Math.abs(x) * 1e-3 + 1e-7, String(x))
  const v = Array.from({length: 512}, (_, i) => Math.sin(i))
  const back = decodeVec(encodeVec(v))
  assert.equal(back.length, 512)
  assert.ok(back.every((x, i) => Math.abs(x - v[i]) < 1e-3))
  const e = [
    {id: 'a', n: 1, v: l2norm([1, 0, 0])},
    {id: 'a', n: 2, v: l2norm([0.6, 0.8, 0])},
    {id: 'a', n: 2, v: l2norm([0.9, 0.1, 0])},   // 同一段的另一帧，分数更高
    {id: 'b', n: 1, v: l2norm([0, 0, 1])},
    {id: 'b', n: 2, v: l2norm([1, 2])},          // 维度不对，忽略
  ]
  const top = topShots(e, [1, 0.05, 0], 3)
  assert.deepEqual(top.map(x => x.id + x.n), ['a1', 'a2', 'b1'])
  assert.ok(top[1].score > 0.99)
  assert.equal(topShots(e, [1, 0, 0], 1).length, 1)
  assert.equal(modelSlug('ark-doubao-embedding-vision-251215'), 'ark-doubao-embedding-vision-251215')
  assert.equal(modelSlug('../x/y'), 'x_y')
  assert.equal(segmentAt([{n: 1, start: 0, end: 2}, {n: 2, start: 2, end: 5}], 3), 2)
})

/** 假素材库：两条已分析的素材 + 一条没分析的 */
function fixture() {
  const work = mkdtempSync(join(tmpdir(), 'ss-'))
  const root = join(work, '素材库')
  const items = new Map([
    ['aaaaaaaaaaaaaaaa', {id: 'aaaaaaaaaaaaaaaa', name: '海边.mp4', addedAt: 2, analysis: {state: 'done', at: 100, segments: [{n: 1, start: 0, end: 2, text: '海浪'}, {n: 2, start: 2, end: 4.5, text: '沙滩'}]}}],
    ['bbbbbbbbbbbbbbbb', {id: 'bbbbbbbbbbbbbbbb', name: '城市.mov', addedAt: 1, analysis: {state: 'done', at: 200, segments: [{n: 1, start: 0, end: 3, text: ''}]}}],
    ['cccccccccccccccc', {id: 'cccccccccccccccc', name: '没分析.mp4', addedAt: 0, analysis: {state: 'idle'}}],
  ])
  for (const id of items.keys()) mkdirSync(join(root, id, 'thumbs'), {recursive: true})
  writeFileSync(join(root, 'aaaaaaaaaaaaaaaa', 'thumbs', '1.jpg'), Buffer.from([0xff, 0xd8, 1, 2]))
  const library = {
    async load(id) { const it = items.get(id); if (!it) throw Object.assign(new Error('素材不存在或已删除。'), {status: 404}); return structuredClone(it) },
    async list() { return [...items.values()].map(x => structuredClone(x)) },
  }
  return {work, root, items, library}
}
async function serve(handler) {
  const s = http.createServer((req, res) => { handler(req, res, new URL(req.url, 'http://127.0.0.1')).catch(e => { res.statusCode = 500; res.end(String(e)) }) })
  await new Promise(r => s.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${s.address().port}`
  const call = async (path, body) => { const r = await fetch(base + path, {method: 'POST', body: JSON.stringify(body || {})}); return {status: r.status, data: await r.json()} }
  return {s, base, call}
}

test('索引：put → status → query 往返（handleSearch，临时工作目录）', async () => {
  const {work, root, items, library} = fixture()
  const {s, call} = await serve((req, res, url) => handleSearch(req, res, url, {work, hostWriter: '', library}))
  try {
    const model = 'chinese-clip'
    let r = await call('/api/search/status', {model})
    assert.equal(r.status, 200)
    assert.deepEqual(r.data.items.map(x => [x.id[0], x.analyzed, x.indexed, x.complete]), [['a', true, 0, false], ['b', true, 0, false], ['c', false, 0, false]])
    r = await call('/api/search/put', {id: 'aaaaaaaaaaaaaaaa', model, dim: 3, replace: true, vectors: [{n: 1, v: [1, 0, 0]}, {t: 3, v: [0, 1, 0]}, {n: 9, v: [0, 0, 1]}]})
    assert.deepEqual(r.data, {count: 2}, '时间点落到第 2 段；不存在的段忽略')
    r = await call('/api/search/put', {id: 'bbbbbbbbbbbbbbbb', model, dim: 3, vectors: [{n: 1, v: [0.7, 0.7, 0]}]})
    assert.equal(r.data.count, 1)
    const saved = JSON.parse(readFileSync(join(root, 'aaaaaaaaaaaaaaaa', 'embed-chinese-clip.json'), 'utf8'))
    assert.equal(saved.sig, 100)
    assert.equal(typeof saved.entries[0].v, 'string', '向量以 float16 base64 存')
    r = await call('/api/search/status', {model, ids: ['aaaaaaaaaaaaaaaa', 'bbbbbbbbbbbbbbbb']})
    assert.deepEqual(r.data.items.map(x => [x.indexed, x.complete]), [[2, true], [1, true]])
    r = await call('/api/search/query', {model, vector: [0, 1, 0.1], topK: 2})
    assert.equal(r.data.searched, 2)
    assert.deepEqual(r.data.results.map(x => [x.id[0], x.n]), [['a', 2], ['b', 1]])
    assert.equal(r.data.results[0].start, 2)
    assert.equal(r.data.results[0].end, 4.5)
    assert.equal(r.data.results[0].name, '海边.mp4')
    assert.equal(r.data.results[0].thumb, '', '没有缩略图文件时给空')
    r = await call('/api/search/query', {model, vector: [1, 0, 0], ids: ['aaaaaaaaaaaaaaaa'], topK: 5})
    assert.deepEqual(r.data.results.map(x => x.n), [1, 2])
    assert.match(r.data.results[0].thumb, /^data:image\/jpeg;base64,/)
    assert.ok(r.data.results[0].score > 0.99)
    // 另一个模型的索引互不相干
    r = await call('/api/search/query', {model: 'ark-doubao-embedding-vision-251215', vector: [1, 0, 0]})
    assert.deepEqual(r.data.results, [])
    assert.deepEqual(r.data.missing.sort(), ['aaaaaaaaaaaaaaaa', 'bbbbbbbbbbbbbbbb'])
    // 素材重新分析后（片段变了）旧索引作废
    items.get('aaaaaaaaaaaaaaaa').analysis.at = 101
    r = await call('/api/search/status', {model, ids: ['aaaaaaaaaaaaaaaa']})
    assert.deepEqual([r.data.items[0].stale, r.data.items[0].indexed], [true, 0])
    r = await call('/api/search/query', {model, vector: [1, 0, 0]})
    assert.deepEqual(r.data.results.map(x => x.id[0]), ['b'])
    assert.deepEqual(r.data.missing, ['aaaaaaaaaaaaaaaa'])
    // 出错
    assert.equal((await call('/api/search/put', {id: 'cccccccccccccccc', model, dim: 3, vectors: [{n: 1, v: [1, 0, 0]}]})).status, 400)
    assert.equal((await call('/api/search/put', {id: 'aaaaaaaaaaaaaaaa', model, dim: 3, vectors: [{n: 1, v: [1, 0]}]})).status, 400)
    assert.equal((await call('/api/search/put', {id: '../etc', model, dim: 3, vectors: [{n: 1, v: [1, 0, 0]}]})).status, 404)
    assert.equal((await call('/api/search/query', {model, vector: ['x']})).status, 400)
    assert.equal((await call('/api/search/nope', {})).status, 404)
    r = await call('/api/search/embed-online', {probe: true, model: 'x'})
    assert.equal(r.data.ready, false, '不在 qiye-app 里打开时在线不可用')
    assert.equal((await call('/api/search/embed-online', {texts: ['猫']})).status, 501)
  } finally { s.close() }
})

test('在线向量：本机服务转给主进程 /media/embed（带上缩略图），主进程按方舟格式逐条请求', async () => {
  const {root, library} = fixture()
  const seen = []
  const host = await serve(async (req, res) => {
    let body = ''
    for await (const c of req) body += c
    seen.push({auth: req.headers.authorization, path: req.url, body: JSON.parse(body)})
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({model: 'm', dim: 2, vectors: [[1, 0], [0, 1]]}))
  })
  try {
    const idx = createEmbedIndex({root, library, hostWriter: host.base, token: 'tok'})
    const r = await idx.embedOnline({model: 'm', texts: ['海边'], shots: [{id: 'aaaaaaaaaaaaaaaa', n: 1}, {id: 'aaaaaaaaaaaaaaaa', n: 2}]})
    assert.deepEqual(r.vectors, [[1, 0], [0, 1]])
    assert.equal(seen[0].path, '/media/embed')
    assert.equal(seen[0].auth, 'Bearer tok')
    assert.deepEqual(seen[0].body.texts, ['海边'])
    assert.equal(seen[0].body.images.length, 1, '没有缩略图的段跳过')
    assert.match(seen[0].body.images[0], /^data:image\/jpeg;base64,/)
    await assert.rejects(idx.embedOnline({texts: Array(17).fill('x')}), /16/)
  } finally { host.s.close() }

  const {createMediaGateway, EMBED_MODEL} = req('./media-gateway.cjs')
  const calls = []
  const fake = async (url, init) => {
    calls.push({url, init, body: JSON.parse(init.body)})
    const b = JSON.parse(init.body)
    // 文档写 data 是列表，示例是对象：两种都返回过
    const v = b.input[0].type === 'text' ? [3, 4] : [0, 2]
    return new Response(JSON.stringify(calls.length % 2 ? {object: 'list', data: {object: 'embedding', embedding: v}} : {data: [{embedding: v}]}), {status: 200})
  }
  const g = createMediaGateway({ark: () => ({apiKey: 'sk-x', baseUrl: 'https://ark.example/api/v3/'}), fetch: fake})
  assert.deepEqual(await g.embed({probe: true}), {ready: true, model: EMBED_MODEL})
  const out = await g.embed({texts: ['一只猫'], images: ['data:image/jpeg;base64,AA', 'http://insecure/x.jpg']})
  assert.deepEqual(out.vectors, [[3, 4], [0, 2]])
  assert.equal(out.dim, 2)
  assert.equal(calls.length, 2, '每条单独请求（多条会融合成一个向量）；非 https 图片地址丢掉')
  assert.equal(calls[0].url, 'https://ark.example/api/v3/embeddings/multimodal')
  assert.equal(calls[0].init.headers.Authorization, 'Bearer sk-x')
  assert.deepEqual(calls[0].body, {model: EMBED_MODEL, input: [{type: 'text', text: '一只猫'}], encoding_format: 'float'})
  assert.deepEqual(calls[1].body.input, [{type: 'image_url', image_url: {url: 'data:image/jpeg;base64,AA'}}])
  const noKey = createMediaGateway({ark: () => ({apiKey: ''}), fetch: fake})
  assert.equal((await noKey.embed({probe: true})).ready, false)
  await assert.rejects(noKey.embed({texts: ['x']}), /火山方舟密钥/)
  const bad = createMediaGateway({ark: () => ({apiKey: 'k'}), fetch: async () => new Response('{"error":{"message":"bad key"}}', {status: 401})})
  await assert.rejects(bad.embed({texts: ['x']}), /密钥无效/)

  // 主进程转发口 /media/embed
  const {createHostWriter} = req('./host-writer.cjs')
  const w = createHostWriter({complete: async () => '', media: {state: () => [], generate: async () => ({}), embed: async b => ({model: 'm', dim: 1, vectors: b.texts.map(() => [1])})}})
  const {base, token} = await w.start()
  try {
    const r = await fetch(base + '/media/embed', {method: 'POST', headers: {Authorization: 'Bearer ' + token}, body: JSON.stringify({texts: ['a', 'b']})})
    assert.equal(r.status, 200)
    assert.deepEqual((await r.json()).vectors, [[1], [1]])
    assert.equal((await fetch(base + '/media/embed', {method: 'POST', body: '{}'})).status, 401)
  } finally { await w.stop() }
  const old = createHostWriter({complete: async () => '', media: {state: () => [], generate: async () => ({})}})
  const o2 = await old.start()
  try {
    const r = await fetch(o2.base + '/media/embed', {method: 'POST', headers: {Authorization: 'Bearer ' + o2.token}, body: '{}'})
    assert.equal(r.status, 404, '旧网关没有 embed')
  } finally { await old.stop() }
})

// 可选：真模型（Chinese-CLIP q4f16 + onnxruntime-web 1.31.1 的 wasm）。模型目录用 CHINESE_CLIP_DIR 指定，
// 推理引擎 .wasm 用 ORT_WASM 指定（默认找同一工作目录「本地模型/onnxruntime-web/」）；解 webp 要 ffmpeg。缺任何一样就跳过。
const clipDir = process.env.CHINESE_CLIP_DIR || join(here, '../work/本地模型/chinese-clip')
const ortWasm = process.env.ORT_WASM || join(clipDir, '../onnxruntime-web/ort-wasm-simd-threaded.wasm')
const onnx = ['model_q4f16.onnx', 'onnx/model_q4f16.onnx', 'model_quantized.onnx', 'onnx/model_quantized.onnx'].map(f => join(clipDir, f)).find(f => existsSync(f))
let ffmpeg = true
try { execFileSync(process.env.FRAME_FFMPEG || 'ffmpeg', ['-version'], {stdio: 'ignore'}) } catch { ffmpeg = false }
const why = !onnx ? '没有 Chinese-CLIP 模型文件（CHINESE_CLIP_DIR）' : !existsSync(ortWasm) ? '没有 onnxruntime-web 的 .wasm（ORT_WASM）' : !ffmpeg ? '没有 ffmpeg' : ''

test('真模型：「一辆跑车」排在纯色图前面，「香水」找到香水图', {skip: why || false, timeout: 120000}, async () => {
  const ort = await import(pathToFileURL(join(here, '../public/vendor/ort/ort.wasm.min.mjs')).href)
  ort.env.wasm.numThreads = 1
  ort.env.wasm.wasmPaths = {mjs: pathToFileURL(join(here, '../public/vendor/ort/ort-wasm-simd-threaded.mjs')).href, wasm: pathToFileURL(ortWasm).href}
  const vocab = parseVocab(readFileSync(join(clipDir, 'vocab.txt'), 'utf8'))
  const s = await ort.InferenceSession.create(new Uint8Array(readFileSync(onnx)), {executionProviders: ['wasm']})
  const T = (d, dims) => new ort.Tensor('int64', BigInt64Array.from(d, BigInt), dims)
  const plane = 3 * 224 * 224
  const rgbaOf = f => execFileSync(process.env.FRAME_FFMPEG || 'ffmpeg', ['-v', 'error', '-i', f, '-vf', 'scale=224:224:flags=bicubic', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'])
  const plain = new Uint8Array(224 * 224 * 4).map((_, i) => [51, 102, 204, 255][i % 4])
  const imgs = [rgbaOf(join(here, '../public/media/auto.webp')), rgbaOf(join(here, '../public/media/perfume.webp')), plain]
  const px = new Float32Array(imgs.length * plane)
  imgs.forEach((im, i) => toPixelValues(im, 224, 224, {out: px, offset: i * plane}))
  const io = await s.run({input_ids: T([101, 102], [1, 2]), attention_mask: T([1, 1], [1, 2]), pixel_values: new ort.Tensor('float32', px, [imgs.length, 3, 224, 224])})
  const dim = io.image_embeds.data.length / imgs.length
  const iv = imgs.map((_, i) => l2norm(io.image_embeds.data.subarray(i * dim, (i + 1) * dim)))
  const score = async q => {
    const {ids: a, mask} = bertTokenize(q, vocab)
    const o = await s.run({input_ids: T(a, [1, a.length]), attention_mask: T(mask, [1, mask.length]), pixel_values: new ort.Tensor('float32', new Float32Array(plane), [1, 3, 224, 224])})
    const v = l2norm(o.text_embeds.data)
    return iv.map(x => x.reduce((acc, y, i) => acc + y * v[i], 0))
  }
  const car = await score('一辆跑车')
  assert.ok(car[0] > car[2] && car[0] > car[1], `跑车：${car}`)
  const perfume = await score('香水')
  assert.ok(perfume[1] > perfume[0] && perfume[1] > perfume[2], `香水：${perfume}`)
})
