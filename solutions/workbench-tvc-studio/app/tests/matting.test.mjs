// AI 抠像（普通背景，人像）：MODNet 预处理、蒙版平滑、取帧计划、真实 ffmpeg 合成（纯色 / 虚化 / 透明）、模型目录和偏好
// 真实模型（可选）：
//   MODNET_MODEL=<model_quantized.onnx 路径> MODNET_ORT_DIST=<onnxruntime-web 1.31.1 的 dist 目录> node --test app/tests/matting.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {cleanAlpha, matteBytes, matteFps, matteSize, smoothMatte, toModelInput, MATTE_MAX_LONG} from '../public/matte-math.mjs'
import {mediaLibrary} from '../local/media-lib.mjs'
import {modelStore, normalizePrefs} from '../local/model-store.mjs'
import {MODEL_CATALOG} from '../local/model-catalog.mjs'

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0
const encoders = hasFfmpeg ? String(spawnSync('ffmpeg', ['-hide_banner', '-encoders']).stdout) : ''
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps

test('预处理：长边约 512、两边都是 32 的倍数、保持比例；超过 640 的要求夹住', () => {
  assert.deepEqual(matteSize(1920, 1080), {width: 512, height: 288})
  assert.deepEqual(matteSize(1080, 1920), {width: 288, height: 512})
  assert.deepEqual(matteSize(640, 480), {width: 512, height: 384})
  assert.deepEqual(matteSize(100, 100), {width: 512, height: 512})
  assert.deepEqual(matteSize(3000, 100), {width: 512, height: 32}, '极扁的画面至少 32')
  assert.deepEqual(matteSize(0, 0), {width: 512, height: 512})
  assert.deepEqual(matteSize(1920, 1080, 2000), {width: MATTE_MAX_LONG, height: 352}, '量化模型长边太大会输出 NaN / 全 0')
  for (const [w, h] of [[1280, 720], [720, 1280], [1440, 1080], [1000, 999], [4096, 2160]]) {
    const s = matteSize(w, h)
    assert.ok(s.width % 32 === 0 && s.height % 32 === 0 && Math.max(s.width, s.height) === 512, JSON.stringify(s))
    assert.ok(Math.abs(s.width / s.height / (w / h) - 1) < 0.07, '比例接近原画面（取 32 的倍数最多差半格）')
  }
})

test('预处理：RGBA → CHW，(像素 / 255 − 0.5) / 0.5 落在 [-1, 1]', () => {
  // 2×1：第一个像素 (0, 255, 127.5≈128)，第二个 (255, 0, 51)
  const rgba = new Uint8ClampedArray([0, 255, 128, 255, 255, 0, 51, 255])
  const x = toModelInput(rgba, 2, 1)
  assert.equal(x.length, 6)
  assert.deepEqual([x[0], x[1]], [-1, 1], 'R 平面')
  assert.deepEqual([x[2], x[3]], [1, -1], 'G 平面')
  assert.ok(close(x[4], 128 / 127.5 - 1) && close(x[5], 51 / 127.5 - 1), 'B 平面')
  assert.ok(close(x[5], (51 / 255 - 0.5) / 0.5), '和 preprocessor_config（mean 0.5、std 0.5、rescale 1/255）一致')
  const reuse = new Float32Array(6)
  assert.equal(toModelInput(rgba, 2, 1, reuse), reuse, '可以复用输出数组')
})

test('模型输出整理：NaN 当 0、夹在 0–1、数出 NaN 个数', () => {
  const {alpha, bad} = cleanAlpha(new Float32Array([NaN, -0.2, 0.5, 1.3]))
  assert.deepEqual([...alpha], [0, 0, 0.5, 1])
  assert.equal(bad, 1)
})

test('蒙版平滑：小抖动压下去、真的动了不拖影、换镜头直接用新的', () => {
  // 前 4 个像素有变化，其余 16 个不变（整张平均变化小，不算换镜头）
  const prev = new Float32Array(20), cur = new Float32Array(20)
  prev.set([0.5, 0.0, 1.0, 0.2]); cur.set([0.56, 1.0, 1.0, 0.2])
  const s = smoothMatte(prev, cur)
  assert.ok(s[0] > 0.5 && s[0] < 0.56, '小变化被平滑：' + s[0])
  assert.ok(close(s[0], 0.56 * (1 - 0.35 * (1 - 0.06 / 0.25)) + 0.5 * 0.35 * (1 - 0.06 / 0.25), 1e-5), '按变化大小线性减弱')
  assert.equal(s[1], 1, '大变化（0 → 1）直接用这一帧')
  assert.equal(s[2], 1); assert.ok(close(s[3], 0.2))
  assert.notEqual(s, cur, '不改输入')
  assert.deepEqual([...cur.subarray(0, 4)], [0.56, 1, 1, 0.2].map(Math.fround))
  // 一串来回闪的蒙版：平滑后的抖动幅度明显变小
  const raw = Array.from({length: 30}, (_, i) => new Float32Array([0.5 + (i % 2 ? 0.08 : -0.08)]))
  let p = null; const out = raw.map(f => (p = smoothMatte(p, f)))
  const swing = a => Math.max(...a.slice(10).map(x => x[0])) - Math.min(...a.slice(10).map(x => x[0]))
  assert.ok(swing(out) < swing(raw) * 0.75, `抖动 ${swing(raw)} → ${swing(out)}`)
  // 换镜头：整张平均变化很大
  const a = new Float32Array(100).fill(0), b = new Float32Array(100).fill(0.24)
  assert.deepEqual([...smoothMatte(a, b)], [...b], '平均变化超过 cut 就不平滑')
  assert.deepEqual([...smoothMatte(null, b)], [...b])
  assert.deepEqual([...smoothMatte(a, b, {strength: 0})], [...b])
})

test('蒙版取值：接近 0 / 1 压成纯黑 / 纯白，可直接写成 RGBA', () => {
  const g = matteBytes(new Float32Array([0, 0.02, 0.5, 0.98, 1]))
  assert.deepEqual([...g], [0, 0, 128, 255, 255])
  const rgba = matteBytes(new Float32Array([0.5]), {rgba: true})
  assert.deepEqual([...rgba], [128, 128, 128, 255])
})

test('取帧计划：按素材帧率、最多每秒 30 帧、最多 1800 帧，太长就不做', () => {
  assert.deepEqual(matteFps(25, 10), {fps: 25, frames: 250, error: ''})
  assert.deepEqual(matteFps(60, 10), {fps: 30, frames: 300, error: ''})
  assert.deepEqual(matteFps(0, 4), {fps: 30, frames: 120, error: ''}, '读不出帧率按 30')
  assert.deepEqual(matteFps(30, 120), {fps: 15, frames: 1800, error: ''}, '两分钟：降到每秒 15 帧')
  assert.equal(matteFps(29.97, 60).frames, 1799)
  assert.match(matteFps(30, 200).error, /最长支持 3 分钟/)
  assert.match(matteFps(30, 0).error, /时长/)
})

test('模型目录和偏好：MODNet 写明大小、sha256、Apache-2.0；抠像只有本地', async () => {
  const m = MODEL_CATALOG.find(x => x.id === 'modnet')
  assert.equal(m.feature, 'matting')
  assert.equal(m.label, '人像抠图（MODNet）')
  assert.equal(m.license, 'Apache-2.0')
  assert.match(m.source, /Xenova\/modnet.*ZHKKKe\/MODNet/)
  assert.equal(m.files.length, 1)
  const f = m.files[0]
  assert.equal(f.name, 'model_quantized.onnx')
  assert.equal(f.size, 6632188)
  assert.equal(f.sha256, '92e49898c3e05a6d7a944fc67a8cb87c4aad754ffb6ebd949528c7d1105fee3a')
  assert.match(f.url, /^https:\/\/huggingface\.co\/Xenova\/modnet\/resolve\/main\/onnx\/model_quantized\.onnx$/)
  assert.ok(f.mirrors.some(u => u.startsWith('https://hf-mirror.com/Xenova/modnet/')))

  assert.equal(normalizePrefs({}).matting, 'auto')
  assert.equal(normalizePrefs({matting: 'local'}).matting, 'local')
  assert.equal(normalizePrefs({matting: 'online'}).matting, 'auto', '没有在线抠像')
  const work = await mkdtemp(join(tmpdir(), 'tvc-matte-prefs-'))
  try {
    const store = modelStore({root: join(work, '本地模型'), runtime: null})
    assert.equal((await store.savePrefs({matting: 'local'})).matting, 'local')
    assert.equal((await store.prefs()).matting, 'local')
    assert.equal((await store.savePrefs({face: 'online'})).matting, 'local', '改别的偏好不影响抠像')
    const view = (await store.list()).models.find(x => x.id === 'modnet')
    assert.equal(view.state, 'none'); assert.equal(view.feature, 'matting'); assert.equal(view.size, 6632188)
  } finally { await rm(work, {recursive: true, force: true}) }
})

// ── 真实 ffmpeg：蓝底 + 红方块，蒙版里方块处是白的 → 合成到绿色 / 虚化 / 透明 ──
const rgbAt = (file, x, y, {t = '0.5', fmt = 'rgb24', pre = []} = {}) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', ...pre, '-ss', t, '-i', file, '-frames:v', '1', '-vf', `crop=2:2:${x}:${y}`, '-f', 'rawvideo', '-pix_fmt', fmt, '-'])
  const n = fmt === 'rgba' ? 4 : 3
  assert.ok(r.stdout.length >= n, String(r.stderr)); return [...r.stdout.subarray(0, n)]
}

test('AI 抠像合成：蒙版放大到原尺寸、按蒙版留人换背景；蒙版上传 / 过期 / 只留最新', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上', timeout: 240000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-matte-'))
  const lib = mediaLibrary({root: join(work, '素材库')})
  const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/api/media/`
  const call = async (path, body, type) => { const r = await fetch(base + path, {method: 'POST', headers: type ? {'Content-Type': type} : {}, body: body instanceof Uint8Array ? body : JSON.stringify(body)}); return {status: r.status, json: await r.json()} }
  const until = async id => { let out; for (let i = 0; i < 400; i++) { out = (await call('status', {id})).json.item; if (out.job?.state !== 'running') break; await new Promise(res => setTimeout(res, 150)) } return out }
  try {
    // 原视频 320×240、带声音；红方块 100×100 在 (110,70)
    const src = join(work, 'blue.mp4')
    const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x0000FF:s=320x240:r=30:d=2', '-f', 'lavfi', '-i', 'color=c=red:s=100x100:r=30:d=2', '-f', 'lavfi', '-i', 'sine=f=440:d=2',
      '-filter_complex', '[0][1]overlay=110:70[v]', '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', src])
    assert.equal(g.status, 0, String(g.stderr))
    // 蒙版：160×128（和页面一样比原画面小、32 的倍数，比例略有出入），H.264 灰度；方块处是白的
    const matte = join(work, 'matte.mp4')
    const mm = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=160x128:r=30:d=2', '-f', 'lavfi', '-i', 'color=c=white:s=50x53:r=30:d=2',
      '-filter_complex', '[0][1]overlay=55:37,format=gray', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', matte])
    assert.equal(mm.status, 0, String(mm.stderr))
    const item = (await call('import?name=blue.mp4', await readFile(src))).json.item

    assert.equal((await call('matte?id=' + item.id, Buffer.from('not a video'), 'video/mp4')).status, 400, '不是视频不收')
    const up = await call('matte?id=' + item.id, await readFile(matte), 'video/mp4')
    assert.equal(up.status, 200, JSON.stringify(up.json))
    assert.match(up.json.matte, /^[a-f0-9]{16}$/)
    assert.equal((await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: 'zz', background: 'color'}})).status, 400)
    assert.equal((await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: 'a'.repeat(16), background: 'color'}})).status, 410, '蒙版不存在要提示重新抠像')

    // 纯色背景：绿
    const r = await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: up.json.matte, background: 'color', color: '#00ff00'}})
    assert.equal(r.status, 200, JSON.stringify(r.json))
    const out = await until(r.json.item.id)
    assert.equal(out.job?.state, 'done', JSON.stringify(out.job))
    assert.match(out.name, /AI 抠像\.mp4$/)
    assert.deepEqual([out.width, out.height, out.hasAudio], [320, 240, true])
    assert.ok(Math.abs(out.seconds - 2) < 0.15, '时长不变：' + out.seconds)
    const file = join(work, '素材库', out.id, 'source.mp4')
    for (const [x, y] of [[20, 20], [300, 220], [60, 120]]) {
      const bg = rgbAt(file, x, y)
      assert.ok(bg[1] > 240 && bg[0] < 12 && bg[2] < 12, `背景 (${x},${y}) 应完全换成绿色（蒙版黑处 alpha = 0）：${bg}`)
    }
    for (const t of ['0.1', '0.5', '1.8']) {
      const fg = rgbAt(file, 160, 120, {t})
      assert.ok(fg[0] > 240 && fg[1] < 12 && fg[2] < 12, `红方块中间应完整保留（蒙版白处 alpha = 1）（${t}s）：${fg}`)
    }
    const edge = rgbAt(file, 116, 76)
    assert.ok(edge[0] > 150 && edge[2] < 80, '方块里靠边的地方也是前景：' + edge)

    // 原画面虚化：背景还是蓝的（虚化后），人物照旧
    const b = await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: up.json.matte, background: 'blur'}})
    const blur = await until(b.json.item.id)
    assert.equal(blur.job?.state, 'done', JSON.stringify(blur.job))
    assert.match(blur.name, /虚化背景/)
    const bfile = join(work, '素材库', blur.id, 'source.mp4')
    const bb = rgbAt(bfile, 10, 10), bf = rgbAt(bfile, 160, 120)
    assert.ok(bb[2] > 200 && bb[0] < 60, '虚化背景还是蓝：' + bb)
    assert.ok(bf[0] > 220 && bf[2] < 40, '前景红：' + bf)

    // 透明：本机 ffmpeg 支持哪种就测哪种
    const fm = (await call('key-formats', {})).json
    assert.equal(fm.webm, /\blibvpx-vp9\b/.test(encoders)); assert.equal(fm.mov, /\bprores_ks\b/.test(encoders))
    if (fm.webm) {
      const w = await until((await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: up.json.matte, background: 'webm'}})).json.item.id)
      assert.equal(w.job?.state, 'done', JSON.stringify(w.job))
      assert.equal(w.ext, '.webm'); assert.match(w.name, /透明\.webm$/)
      const wf = join(work, '素材库', w.id, 'source.webm')
      const pre = ['-c:v', 'libvpx-vp9']   // 自带的 vp9 解码器不读 alpha
      assert.ok(rgbAt(wf, 20, 20, {fmt: 'rgba', pre})[3] < 10, '背景透明')
      const p = rgbAt(wf, 160, 120, {fmt: 'rgba', pre})
      assert.ok(p[3] > 245 && p[0] > 200, '人物不透明：' + p)
    }
    if (fm.mov) {
      const mv = await until((await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: up.json.matte, background: 'mov'}})).json.item.id)
      assert.equal(mv.job?.state, 'done', JSON.stringify(mv.job))
      assert.equal(mv.ext, '.mov')
      const mf = join(work, '素材库', mv.id, 'source.mov')
      const codec = String(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt', '-of', 'csv=p=0', mf]).stdout).trim()
      assert.match(codec, /^prores,yuva444p/)
      assert.ok(rgbAt(mf, 20, 20, {fmt: 'rgba'})[3] < 10, '背景透明')
      assert.ok(rgbAt(mf, 160, 120, {fmt: 'rgba'})[3] > 245, '人物不透明')
    }

    // 再传一份：旧蒙版删掉，旧编号失效
    const up2 = await call('matte?id=' + item.id, await readFile(matte), 'video/webm')
    assert.equal(up2.status, 200)
    const names = (await readdir(join(work, '素材库', item.id))).filter(n => n.startsWith('matte-'))
    assert.deepEqual(names, [`matte-${up2.json.matte}.webm`])
    assert.equal((await call('derive', {id: item.id, tool: 'key', options: {mode: 'ai', matte: up.json.matte}})).status, 410)

    // 绿幕模式照旧（没有 mode: 'ai' 不需要蒙版）
    const k = await call('derive', {id: item.id, tool: 'key', options: {color: 'blue', similarity: 0.12, background: '#ffffff'}})
    assert.equal(k.status, 200)
    assert.equal((await until(k.json.item.id)).job?.state, 'done')
  } finally {
    server.close()
    await rm(work, {recursive: true, force: true})
  }
})

// 真实模型：在 Node 里用随方案带的 ort.wasm.min.mjs + 下载的 wasm 跑一张有人物的图（runner.webp，短跑运动员在画面右半）
const modnet = process.env.MODNET_MODEL, ortDist = process.env.MODNET_ORT_DIST || process.env.FACE_ORT_DIST
test('真实 MODNet：人物处的 alpha 明显高于画面两边', {skip: !(modnet && ortDist && hasFfmpeg) && '没有设置 MODNET_MODEL / MODNET_ORT_DIST', timeout: 120000}, async () => {
  const buf = await readFile(modnet)
  assert.equal(createHash('sha256').update(buf).digest('hex'), MODEL_CATALOG.find(m => m.id === 'modnet').files[0].sha256)
  const ort = await import(new URL('../public/vendor/ort/ort.wasm.min.mjs', import.meta.url))
  ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'
  ort.env.wasm.wasmBinary = await readFile(join(ortDist, 'ort-wasm-simd-threaded.wasm'))
  const session = await ort.InferenceSession.create(new Uint8Array(buf), {logSeverityLevel: 3})
  assert.deepEqual([session.inputNames, session.outputNames], [['input'], ['output']])
  const img = new URL('../public/media/runner.webp', import.meta.url).pathname
  const {width: W, height: H} = matteSize(640, 360)
  const px = spawnSync('ffmpeg', ['-v', 'error', '-i', img, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-']).stdout
  const t0 = performance.now()
  const out = await session.run({input: new ort.Tensor('float32', toModelInput(px, W, H), [1, 3, H, W])})
  const ms = performance.now() - t0
  assert.deepEqual(out.output.dims, [1, 1, H, W])
  const {alpha, bad} = cleanAlpha(out.output.data)
  assert.equal(bad, 0)
  let c = 0, cn = 0, e = 0, en = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = alpha[y * W + x]
    if (x > W * 0.35 && x < W * 0.65 && y > H * 0.3 && y < H * 0.8) { c += v; cn++ }
    if (x < W * 0.08 || x > W * 0.92) { e += v; en++ }
  }
  assert.ok(c / cn > 0.3 && e / en < 0.1 && c / cn > 4 * e / en, `中间 ${(c / cn).toFixed(3)}，两边 ${(e / en).toFixed(3)}`)
  if (process.env.MODNET_SAVE) await writeFile(process.env.MODNET_SAVE, matteBytes(alpha))
  console.log(`MODNet ${W}×${H}：${Math.round(ms)} ms / 帧（单线程 wasm）`)
  assert.ok(existsSync(img))
})
