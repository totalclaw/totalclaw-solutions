// 跟随人脸的智能裁剪 + 本地模型下载：UltraFace 解码 / NMS、轨迹平滑、ffmpeg 表达式、真实 ffmpeg 端到端、模型下载与校验
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdtemp, readFile, rm, stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {cropXExpr, decodeUltraFace, nms, normalizeTrack, pickMain, simplifyTrack, smoothTrack, MAX_TRACK} from '../public/face-track.mjs'
import {fitChain, mediaLibrary} from '../local/media-lib.mjs'
import {parseSubjectX} from '../local/ai-edit.mjs'
import {handleModels, modelStore, normalizePrefs} from '../local/model-store.mjs'
import {MODEL_CATALOG, ORT_RUNTIME} from '../local/model-catalog.mjs'

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0
const sleep = ms => new Promise(r => setTimeout(r, ms))

test('UltraFace 解码：只留超过阈值的人脸，重叠框做 NMS，坐标夹在 0–1', () => {
  // 5 个候选：两个重叠的高分框、一个独立的中分框、一个低分框、一个越界框
  const boxes = new Float32Array([
    0.10, 0.10, 0.30, 0.40,
    0.11, 0.11, 0.31, 0.41,
    0.60, 0.20, 0.80, 0.50,
    0.40, 0.40, 0.50, 0.50,
    -0.1, 0.70, 0.05, 1.20,
  ])
  const scores = new Float32Array([0.05, 0.95, 0.1, 0.9, 0.2, 0.8, 0.5, 0.5, 0.1, 0.9])
  const faces = decodeUltraFace(scores, boxes)
  assert.equal(faces.length, 3)
  assert.ok(Math.abs(faces[0].score - 0.95) < 1e-6 && Math.abs(faces[0].x1 - 0.1) < 1e-6, '重叠的两个只留分高的')
  assert.ok(faces.every(f => f.x1 >= 0 && f.x2 <= 1 && f.y2 <= 1))
  assert.equal(decodeUltraFace(scores, boxes, {threshold: 0.92}).length, 1)
  assert.equal(nms([{x1: 0, y1: 0, x2: 1, y2: 1, score: 0.5}, {x1: 0, y1: 0, x2: 1, y2: 1, score: 0.6}]).length, 1)
})

test('主角：面积大的优先；有上一帧位置时不轻易跳到另一个人', () => {
  const big = {x1: 0.1, y1: 0.1, x2: 0.35, y2: 0.5, score: 0.9}, small = {x1: 0.7, y1: 0.2, x2: 0.9, y2: 0.45, score: 0.9}
  assert.ok(Math.abs(pickMain([small, big]).x - 0.225) < 1e-9)
  // 上一帧在右边那个人身上，面积差不多时继续跟右边
  const left = {x1: 0.1, y1: 0.1, x2: 0.32, y2: 0.45, score: 0.9}
  assert.ok(pickMain([left, small], 0.8).x > 0.7)
  assert.equal(pickMain([]), null)
})

test('轨迹平滑：小幅晃动不跟、大移动慢慢跟上、没脸时停住、换镜头直接跳', () => {
  const jitter = Array.from({length: 20}, (_, i) => ({t: i / 3, x: 0.5 + (i % 2 ? 0.015 : -0.015)}))
  const flat = smoothTrack(jitter)
  assert.ok(flat.every(p => Math.abs(p.x - flat[0].x) < 1e-9), '死区内不动：' + flat.map(p => p.x))

  const move = [...Array.from({length: 6}, (_, i) => ({t: i / 3, x: 0.3})), ...Array.from({length: 12}, (_, i) => ({t: 2 + i / 3, x: 0.7}))]
  const m = smoothTrack(move)
  assert.ok(m[5].x > 0.3 && m[6].x < 0.7, '不会一下子跳过去，而且提前开始移动（不滞后）')
  assert.ok(Math.abs(m.at(-1).x - 0.7) < 0.05 && Math.abs(m[0].x - 0.3) < 0.05, '两头贴着实际位置：' + m[0].x + ' ' + m.at(-1).x)
  for (let i = 1; i < m.length; i++) assert.ok(m[i].x >= m[i - 1].x - 1e-9, '单调靠近')

  const hold = smoothTrack([{t: 0, x: 0.2}, {t: 0.5, x: null}, {t: 1, x: null}, {t: 1.5, x: 0.2}])
  assert.ok(hold.every(p => p.x === 0.2))
  // 开头没脸：用这个镜头里第一次出现的位置；整个都没脸：fallback
  assert.equal(smoothTrack([{t: 0, x: null}, {t: 1, x: 0.8}])[0].x, 0.8)
  assert.ok(smoothTrack([{t: 0, x: null}, {t: 1, x: null}], {fallback: 0.3}).every(p => p.x === 0.3))

  const cut = smoothTrack([{t: 0, x: 0.2}, {t: 1, x: 0.2}, {t: 2, x: 0.8}, {t: 3, x: 0.8}], {cuts: [1.5]})
  const before = cut.filter(p => p.t < 1.5), after = cut.filter(p => p.t >= 1.5)
  assert.ok(before.every(p => p.x === 0.2) && after.every(p => p.x === 0.8), JSON.stringify(cut))
  assert.ok(before.at(-1).t > 1.49, '切点前一瞬还在旧位置')
  for (let i = 1; i < cut.length; i++) assert.ok(cut[i].t > cut[i - 1].t)
})

test('轨迹精简与校验：直线上的点去掉、最多 600 个、非法值丢掉', () => {
  const line = Array.from({length: 100}, (_, i) => ({t: i, x: i / 100}))
  assert.equal(simplifyTrack(line).length, 2)
  const wave = Array.from({length: 5000}, (_, i) => ({t: i / 10, x: 0.5 + 0.4 * Math.sin(i / 3)}))
  assert.ok(simplifyTrack(wave).length <= MAX_TRACK)
  assert.ok(normalizeTrack(wave).length <= MAX_TRACK)
  const n = normalizeTrack([{t: 3, x: 2}, {t: 1, x: -1}, {t: 'a', x: 0.5}, {t: 1, x: 0.4}, null, {t: 99, x: 0.5}], 10)
  assert.deepEqual(n, [{t: 1, x: 0.4}, {t: 3, x: 1}, {t: 10, x: 0.5}])
  assert.equal(normalizeTrack([]), null)
  assert.equal(normalizeTrack('x'), null)
})

test('ffmpeg 表达式：分段线性、二分 if 树（嵌套浅）、夹在画面内；fitChain 裁满时用它', () => {
  // 用 JS 按 ffmpeg 的规则算 x（iw=1000、ow=200）
  const run = (expr, t) => new Function('t', `const lt=(a,b)=>a<b?1:0,gte=(a,b)=>a>=b?1:0,IF=(c,a,b)=>c?a:b,clip=(v,a,b)=>Math.min(Math.max(v,a),b),iw=1000,ow=200;return ${expr.replace(/\bif\(/g, 'IF(')}`)(t)
  const expr = cropXExpr([{t: 0, x: 0.2}, {t: 2, x: 0.8}, {t: 4, x: 0.8}])
  assert.match(expr, /^clip\(\(.+\)\*iw-ow\/2,0,iw-ow\)$/)
  assert.ok(Math.abs(run(expr, 1) - 400) < 1e-6, '中点插值')
  assert.ok(Math.abs(run(expr, 0) - 100) < 1e-6 && Math.abs(run(expr, 3) - 700) < 1e-6 && Math.abs(run(expr, 9) - 700) < 1e-6 && Math.abs(run(expr, -1) - 100) < 1e-6)
  assert.equal(run(cropXExpr([{t: 0, x: 0.01}, {t: 1, x: 0.99}]), 0), 0, '夹在左边')
  assert.equal(run(cropXExpr([{t: 0, x: 0.99}]), 5), 800, '夹在右边')
  assert.equal(cropXExpr([{t: 1, x: 0.3}]), 'clip((0.3)*iw-ow/2,0,iw-ow)')
  // 600 个点：每个时间都和逐段线性插值一致，嵌套不超过 15 层
  const many = Array.from({length: MAX_TRACK}, (_, i) => ({t: i / 5, x: Math.round((0.5 + 0.3 * Math.sin(i / 7)) * 10000) / 10000}))
  const long = cropXExpr(many)
  let depth = 0, max = 0
  for (const c of long) { if (c === '(') max = Math.max(max, ++depth); else if (c === ')') depth-- }
  assert.ok(max <= 30, '括号嵌套：' + max)
  for (const t of [0.1, 13.37, 60.2, 119.7]) {
    const i = Math.floor(t * 5), a = many[i], b = many[i + 1], want = (a.x + (b.x - a.x) * (t - a.t) / (b.t - a.t)) * 1000 - 100
    assert.ok(Math.abs(run(long, t) - want) < 0.05, `t=${t}`)
  }
  const fit = fitChain(360, 640, 'fill', 0.5, [{t: 0, x: 0.3}, {t: 1, x: 0.6}])
  assert.match(fit.chain, /crop=360:640:'clip\(/)
  assert.equal(fitChain(360, 640, 'blur', 0.5, [{t: 0, x: 0.3}]).split, true)
  assert.match(fitChain(360, 640, 'fill', 0.25).chain, /crop=360:640:\(iw-360\)\*0\.25/)
})

test('在线识别回复解析：0–1 或 null，百分比换算，个数不够算无效', () => {
  assert.deepEqual(parseSubjectX({x: [0.42, null, '0.7', 55, 300, -1]}, 6), [0.42, null, 0.7, 0.55, null, null])
  assert.equal(parseSubjectX({x: [0.5]}, 2), null)
  assert.equal(parseSubjectX({x: [null, null]}, 2), null)
  assert.equal(parseSubjectX(null, 1), null)
})

test('跟随人脸端到端：白方块从左移到右，按轨迹裁成 9:16 后方块始终在画面中间附近', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上', timeout: 180000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-face-'))
  const lib = mediaLibrary({root: join(work, '素材库')})
  const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/api/media/`
  const call = async (path, body) => { const r = await fetch(base + path, {method: 'POST', body: body instanceof Uint8Array ? body : JSON.stringify(body)}); return {status: r.status, json: await r.json()} }
  // 方块中心 x = 150 + 70t（640 宽，4 秒）
  const centerAt = t => (150 + 70 * t) / 640
  /** 输出第 t 秒那一帧，方块所在那一行的白色像素中心（输出 360 宽） */
  const squareX = (file, t) => {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'crop=iw:2:0:320', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'])
    const row = [...r.stdout.subarray(0, 360)]
    const white = row.map((v, i) => v > 200 ? i : -1).filter(i => i >= 0)
    return white.length ? (white[0] + white.at(-1)) / 2 : null
  }
  const waitDone = async id => {
    let out
    for (let i = 0; i < 300; i++) { out = (await call('status', {id})).json.item; if (out.job?.state !== 'running') break; await sleep(150) }
    return out
  }
  try {
    const src = join(work, 'move.mp4')
    const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=640x360:r=25:d=4', '-f', 'lavfi', '-i', 'color=c=white:s=60x60:r=25:d=4',
      '-filter_complex', "[0][1]overlay=x='120+70*t':y=150", '-c:v', 'libx264', '-pix_fmt', 'yuv420p', src])
    assert.equal(g.status, 0, String(g.stderr))
    const item = (await call('import?name=move.mp4', await readFile(src))).json.item
    // 600 个点（ffmpeg 表达式最长的情况），每段都带一点起伏，精简不掉
    const track = Array.from({length: 600}, (_, i) => ({t: i * 4 / 600, x: centerAt(i * 4 / 600) + (i % 2 ? 0.003 : -0.003)}))
    const r = await call('derive', {id: item.id, tool: 'reframe', options: {ratio: '9:16', mode: 'fill', focusX: 0.5, track}})
    assert.equal(r.status, 200, JSON.stringify(r.json))
    const out = await waitDone(r.json.item.id)
    assert.equal(out.job?.state, 'done', JSON.stringify(out.job))
    assert.match(out.name, /跟随人脸/)
    assert.deepEqual([out.width, out.height], [360, 640])
    const file = join(work, '素材库', out.id, 'source.mp4')
    for (const t of [0.5, 2, 3.5]) {
      const x = squareX(file, t)
      assert.ok(x != null && Math.abs(x - 180) < 24, `第 ${t} 秒方块应在中间附近：${x}`)
    }
    // 对照：不跟随（居中裁）时，开头方块不在画面里
    const fixed = await call('derive', {id: item.id, tool: 'reframe', options: {ratio: '9:16', mode: 'fill', focusX: 0.5}})
    const plain = await waitDone(fixed.json.item.id)
    assert.equal(squareX(join(work, '素材库', plain.id, 'source.mp4'), 0.5), null)
    // 轨迹不合法
    const bad = await call('derive', {id: item.id, tool: 'reframe', options: {ratio: '9:16', mode: 'fill', track: [{t: 'x'}]}})
    assert.equal(bad.status, 400)
  } finally {
    server.close()
    await rm(work, {recursive: true, force: true})
  }
})

test('模型目录：人脸、图文向量、抠像模型都在，人脸模型写明大小、sha256、MIT', () => {
  const face = MODEL_CATALOG.find(m => m.id === 'ultraface')
  assert.equal(face.feature, 'face')
  assert.equal(face.license, 'MIT')
  assert.equal(face.files[0].size, 1270727)
  assert.match(face.files[0].sha256, /^[a-f0-9]{64}$/)
  assert.ok(MODEL_CATALOG.some(m => m.id === 'chinese-clip' && m.feature === 'search'))
  assert.match(ORT_RUNTIME.files[0].sha256, /^[a-f0-9]{64}$/)
})

test('本地模型下载：校验大小和 sha256、主地址坏了换镜像、取消、删除要确认、文件只给已安装的', async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-models-'))
  const files = {'/m.bin': Buffer.alloc(300000, 7), '/rt.wasm': Buffer.alloc(120000, 3), '/bad.bin': Buffer.alloc(300000, 9)}
  let slow = false
  const src = http.createServer(async (req, res) => {
    const body = files[req.url]
    if (!body) { res.writeHead(404); res.end(); return }
    res.writeHead(200, {'Content-Length': body.length})
    if (slow) { for (let i = 0; i < body.length; i += 10000) { if (res.destroyed) return; res.write(body.subarray(i, i + 10000)); await sleep(30) } res.end(); return }
    res.end(body)
  })
  await new Promise(r => src.listen(0, '127.0.0.1', r))
  const at = p => `http://127.0.0.1:${src.address().port}${p}`
  const sha = b => createHash('sha256').update(b).digest('hex')
  const runtime = {id: 'rt', label: '引擎', license: 'MIT', source: '测试', files: [{name: 'rt.wasm', url: at('/rt.wasm'), size: 120000, sha256: sha(files['/rt.wasm'])}]}
  const catalog = [
    {id: 'face', label: '人脸', feature: 'face', license: 'MIT', source: '测试', files: [{name: 'm.bin', url: at('/missing.bin'), mirrors: [at('/m.bin')], size: 300000, sha256: sha(files['/m.bin'])}]},
    {id: 'bad', label: '坏的', feature: 'search', license: 'MIT', source: '测试', files: [{name: 'b.bin', url: at('/bad.bin'), size: 300000, sha256: sha(files['/m.bin'])}]},
    {id: 'empty', label: '空', feature: 'search', license: '', source: '', files: []},
  ]
  const root = join(work, '本地模型')
  const store = modelStore({root, catalog, runtime})
  const api = http.createServer((req, res) => handleModels(req, res, new URL(req.url, 'http://127.0.0.1'), {work, hostWriter: '', store}))
  await new Promise(r => api.listen(0, '127.0.0.1', r))
  const call = async (path, body) => { const r = await fetch(`http://127.0.0.1:${api.address().port}/api/models/${path}`, {method: 'POST', body: JSON.stringify(body || {})}); return {status: r.status, json: r.headers.get('content-type')?.includes('json') ? await r.json() : null, bytes: r.headers.get('content-type')?.includes('json') ? null : Buffer.from(await r.arrayBuffer()), type: r.headers.get('content-type')} }
  const until = async (id, ok) => { let m; for (let i = 0; i < 200; i++) { m = (await call('status', {id})).json.model; if (ok(m)) return m; await sleep(50) } return m }
  try {
    let list = (await call('list')).json
    assert.deepEqual(list.models.map(m => m.state), ['none', 'none', 'none'])
    assert.equal(list.models[0].download, 420000, '第一次安装要带上推理引擎')
    assert.equal(list.runtime.state, 'none')
    assert.deepEqual(list.prefs, {face: 'auto', search: 'auto', matting: 'auto', searchOnline: {model: ''}})
    assert.equal(list.host, false)

    assert.equal((await call('file/face/m.bin')).status, 404, '没装好不给文件')
    assert.equal((await call('install', {id: 'empty'})).status, 400)
    assert.equal((await call('install', {id: 'nope'})).status, 404)

    // 主地址 404 → 换镜像；引擎一起装
    await call('install', {id: 'face'})
    const face = await until('face', m => m.state !== 'downloading')
    assert.equal(face.state, 'ready', JSON.stringify(face))
    assert.equal((await stat(join(root, 'face', 'm.bin'))).size, 300000)
    assert.ok(existsSync(join(root, 'rt', 'rt.wasm')))
    const got = await call('file/face/m.bin')
    assert.equal(got.status, 200); assert.ok(got.bytes.equals(files['/m.bin']))
    const wasm = await call('file/rt/rt.wasm')
    assert.equal(wasm.type, 'application/wasm')
    assert.equal((await call('file/face/other.bin')).status, 404, '只给目录里列出的文件')
    assert.equal((await call('file/face/..%2Finstalled.json')).status, 404)

    // sha256 对不上 → 失败，不留文件
    await call('install', {id: 'bad'})
    const bad = await until('bad', m => m.state !== 'downloading')
    assert.equal(bad.state, 'failed')
    assert.match(bad.error, /sha256/)
    assert.ok(!existsSync(join(root, 'bad', 'b.bin')) && !existsSync(join(root, 'bad', 'b.bin.part')))

    // 删除要确认；删掉后状态回到未安装；一个模型都不剩时引擎也删
    assert.equal((await call('remove', {id: 'face'})).status, 400)
    assert.equal((await call('remove', {id: 'face', confirmed: true})).json.model.state, 'none')
    assert.ok(!existsSync(join(root, 'face')) && !existsSync(join(root, 'rt')))

    // 取消：慢速下载中途取消，回到未安装，不留 .part
    slow = true
    await call('install', {id: 'face'})
    const mid = await until('face', m => m.progress > 0)
    assert.equal(mid.state, 'downloading')
    assert.equal((await call('cancel', {id: 'face'})).json.model.state, 'none')
    assert.ok(!existsSync(join(root, 'rt', 'rt.wasm.part')) && !existsSync(join(root, 'face', 'm.bin.part')))

    // 偏好
    const saved = (await call('prefs-save', {face: 'online', search: 'bogus', searchOnline: {model: 'doubao-embedding-vision-250615'}})).json.prefs
    assert.deepEqual(saved, {face: 'online', search: 'auto', matting: 'auto', searchOnline: {model: 'doubao-embedding-vision-250615'}})
    assert.deepEqual((await call('prefs')).json.prefs, saved)
    assert.equal((await call('prefs-save', {searchOnline: {model: 'bad name; rm'}})).status, 400)
    assert.deepEqual(JSON.parse(await readFile(join(root, 'prefs.json'), 'utf8')), saved)
    assert.deepEqual(normalizePrefs({face: 'local', searchOnline: {model: 'x'.repeat(81)}}), {face: 'local', search: 'auto', matting: 'auto', searchOnline: {model: ''}})
  } finally {
    api.close(); src.close()
    await rm(work, {recursive: true, force: true})
  }
})

// 可选：用真实 UltraFace 模型和 onnxruntime-web 跑一张有人脸的图（需要事先在别处下载好，方案里不带）
//   FACE_ORT_DIST=<onnxruntime-web 包的 dist 目录> FACE_MODEL=<version-RFB-320.onnx 路径> node --test app/tests/face-follow.test.mjs
const ortDist = process.env.FACE_ORT_DIST, faceModel = process.env.FACE_MODEL
test('真实 UltraFace：示例图里能找到人脸', {skip: !(ortDist && faceModel && hasFfmpeg) && '没有设置 FACE_ORT_DIST / FACE_MODEL', timeout: 60000}, async () => {
  const buf = await readFile(faceModel)
  assert.equal(createHash('sha256').update(buf).digest('hex'), MODEL_CATALOG.find(m => m.id === 'ultraface').files[0].sha256)
  const ort = await import(join(ortDist, 'ort.wasm.min.mjs'))
  ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'
  ort.env.wasm.wasmBinary = await readFile(join(ortDist, 'ort-wasm-simd-threaded.wasm'))
  const session = await ort.InferenceSession.create(new Uint8Array(buf), {logSeverityLevel: 3})
  const img = new URL('../public/media/sk-lt-face3.webp', import.meta.url).pathname
  const px = spawnSync('ffmpeg', ['-v', 'error', '-i', img, '-vf', 'scale=320:240', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout
  const N = 320 * 240, x = new Float32Array(3 * N)
  for (let p = 0; p < N; p++) { x[p] = (px[p * 3] - 127) / 128; x[N + p] = (px[p * 3 + 1] - 127) / 128; x[2 * N + p] = (px[p * 3 + 2] - 127) / 128 }
  const out = await session.run({input: new ort.Tensor('float32', x, [1, 3, 240, 320])})
  const faces = decodeUltraFace(out.scores.data, out.boxes.data)
  assert.ok(faces.length >= 1, '应找到人脸')
  const main = pickMain(faces)
  assert.ok(main.x > 0.35 && main.x < 0.85, '主角位置：' + main.x)
})
