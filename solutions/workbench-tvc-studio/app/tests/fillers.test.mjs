// 口播去口癖：口癖文字判断、按微停顿切小块、口癖剪切和去停顿合并、真实 ffmpeg 端到端（假转写）
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {spawnSync} from 'node:child_process'
import {mkdtemp, readFile, rm, stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {FILLER_WORDS, OPTIONAL_FILLERS, isFillerText, speechChunks, fillerCuts, mergeCuts, tightenRanges, pcmWav, mediaLibrary} from '../local/media-lib.mjs'

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} 期望约 ${b}，实际 ${a}`)
// 0–1 秒说话，0.3 秒小停顿，1.3–1.7「嗯」，0.3 秒小停顿，2–3 秒说话，1.2 秒长停顿，4.2–5 秒说话
const SPEECH = [[0, 1], [1.3, 1.7], [2, 3], [4.2, 5]]
const toneExpr = `if(${SPEECH.map(([a, b]) => `between(t,${a},${b})`).join('+')},0.3*sin(2*PI*440*t),0)`

test('口癖词表：必备词都在，「对吧」默认不在', () => {
  for (const w of ['嗯', '啊', '呃', '额', '哦', '唔', '嗯嗯', '啊啊', '那个', '就是', '然后', '这个']) assert.ok(FILLER_WORDS.includes(w), w)
  assert.ok(!FILLER_WORDS.includes('对吧'))
  assert.ok(OPTIONAL_FILLERS.includes('对吧'))
})

test('口癖判断：整块都是口癖词才算；很短又转写为空的也算', () => {
  for (const s of ['嗯', '嗯。', '呃……', '嗯，那个', '那個', '然后，', ' 就是 ', '嗯嗯嗯', '啊啊', '这个这个', 'Um.', 'uh', 'Hmm...']) assert.equal(isFillerText(s, 0.5), true, s)
  for (const s of ['今天', '那个人', '就是这样', '然后我们出发', '好', '对', '对吧', '嗯好的']) assert.equal(isFillerText(s, 0.5), false, s)
  assert.equal(isFillerText('对吧', 0.5, [...FILLER_WORDS, ...OPTIONAL_FILLERS]), true)
  assert.equal(isFillerText('', 0.3), true, '短而空：气声 / 含糊的嗯')
  assert.equal(isFillerText('。', 0.4), true)
  assert.equal(isFillerText('', 1.2), false, '长而空：不敢剪')
  assert.equal(isFillerText('嗯', 1.5), true, '单个口癖字不管长短都算')
})

test('按微停顿切小块：合成 PCM，短于 0.1 秒的停顿不切，咂嘴声不算一块', () => {
  const rate = 16000, pcm = new Int16Array(rate * 5)
  let seed = 7
  for (let i = 0; i < pcm.length; i++) {
    const t = i / rate
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const noise = ((seed / 0x7fffffff) - 0.5) * 2 * 32768 * 0.003   // 约 -55 dB 底噪
    const on = SPEECH.some(([a, b]) => t >= a && t < b) && !(t >= 0.5 && t < 0.55)   // 第一句中间 0.05 秒换气，不该切开
      || (t >= 1.1 && t < 1.12)                                                    // 0.02 秒咂嘴
    pcm[i] = Math.round(noise + (on ? 0.3 * 32767 * Math.sin(2 * Math.PI * 440 * t) : 0))
  }
  const chunks = speechChunks(pcm, {rate, noiseDb: -35, minGap: 0.1})
  assert.equal(chunks.length, 4, JSON.stringify(chunks))
  chunks.forEach((c, i) => { near(c.start, SPEECH[i][0], 0.011, `第 ${i + 1} 块开头`); near(c.end, SPEECH[i][1], 0.011, `第 ${i + 1} 块结尾`) })
  assert.equal(speechChunks(new Int16Array(rate)).length, 0, '全静音没有语音块')
})

test('按微停顿切小块：ffmpeg 合成的音频', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上'}, () => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${toneExpr}':s=16000:d=5`, '-ac', '1', '-f', 's16le', '-'], {maxBuffer: 1 << 26})
  assert.equal(r.status, 0, String(r.stderr))
  const pcm = new Int16Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 1)
  const chunks = speechChunks(pcm)
  assert.equal(chunks.length, 4, JSON.stringify(chunks))
  chunks.forEach((c, i) => { near(c.start, SPEECH[i][0], 0.02); near(c.end, SPEECH[i][1], 0.02) })
})

test('口癖剪切：连同两边微停顿一起剪，离前后的话各留 0.05 秒；文件头尾不留', () => {
  const chunks = SPEECH.map(([start, end]) => ({start, end}))
  assert.deepEqual(fillerCuts(chunks, [false, true, false, false], 5).map(c => [c.start, c.end].map(x => +x.toFixed(3))), [[1.05, 1.95]])
  assert.deepEqual(fillerCuts(chunks, [true, false, false, true], 5).map(c => [c.start, c.end].map(x => +x.toFixed(3))), [[0, 1.25], [3.05, 5]])
})

test('和去停顿合并：区间不重叠、碎段并掉、总长对得上', () => {
  const keep = tightenRanges([{start: 3, end: 4.2}], 5, {pad: 0.15})   // 停顿剪掉 3.15–4.05
  const fill = [{start: 1.05, end: 1.95}, {start: 3.05, end: 3.5}]       // 第二个和停顿区间重叠
  const out = mergeCuts(keep, fill, 5).map(k => [k.start, k.end].map(x => +x.toFixed(3)))
  assert.deepEqual(out, [[0, 1.05], [1.95, 3.05], [4.05, 5]])
  for (let i = 1; i < out.length; i++) assert.ok(out[i][0] >= out[i - 1][1], '保留段不重叠')
  assert.deepEqual(mergeCuts([{start: 0, end: 5}], [{start: 1, end: 2}, {start: 2.05, end: 3}], 5).map(k => [k.start, k.end]), [[0, 1], [3, 5]], '两刀之间 0.05 秒的碎段并掉')
  assert.deepEqual(mergeCuts([{start: 0, end: 5}], [], 5), [{start: 0, end: 5}])
})

test('PCM 包成 WAV：16k 单声道 16 位', () => {
  const w = pcmWav(new Int16Array(160))
  assert.equal(w.length, 44 + 320)
  assert.equal(w.toString('ascii', 0, 4), 'RIFF'); assert.equal(w.toString('ascii', 8, 12), 'WAVE')
  assert.equal(w.readUInt32LE(24), 16000); assert.equal(w.readUInt16LE(22), 1); assert.equal(w.readUInt32LE(40), 320)
})

test('端到端：假转写把 0.4 秒那块听成「嗯」，成片少掉口癖和长停顿；没有转写时说清楚，只去停顿照常', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上', timeout: 180000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-fillers-'))
  let asrCalls = 0
  const asr = async wav => {
    asrCalls++
    const seconds = (wav.length - 44) / 32000
    return {ok: true, text: seconds < 0.6 ? '嗯。' : '今天给大家介绍一下'}
  }
  const servers = []
  const serve = async lib => {
    const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
    await new Promise(r => server.listen(0, '127.0.0.1', r)); servers.push(server)
    const base = `http://127.0.0.1:${server.address().port}/api/media/`
    return async (path, body) => { const r = await fetch(base + path, {method: 'POST', body: body instanceof Uint8Array ? body : JSON.stringify(body)}); return {status: r.status, json: await r.json()} }
  }
  const finish = async (call, id) => {
    let out
    for (let i = 0; i < 400; i++) { out = (await call('status', {id})).json.item; if (out.job?.state !== 'running') break; await new Promise(res => setTimeout(res, 150)) }
    assert.equal(out.job?.state, 'done', JSON.stringify(out.job))
    return out
  }
  try {
    const src = join(work, 'talk.mp4')
    const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=gray:s=160x120:r=30:d=5', '-f', 'lavfi', '-i', `aevalsrc='${toneExpr}':s=48000:d=5`,
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', src])
    assert.equal(g.status, 0, String(g.stderr))
    const bytes = await readFile(src)

    const call = await serve(mediaLibrary({root: join(work, '素材库'), asr}))
    const item = (await call('import?name=talk.mp4', bytes)).json.item
    const r = await call('derive', {id: item.id, tool: 'tighten', options: {minPause: 0.6, room: 'normal', pad: 0.15, fillers: true}})
    assert.equal(r.status, 200, JSON.stringify(r.json))
    const out = await finish(call, r.json.item.id)
    assert.match(out.name, /去口癖/)
    assert.equal(out.fillers.count, 1, JSON.stringify(out.fillers))
    assert.equal(out.fillers.removed[0].text, '嗯')
    near(out.fillers.removed[0].start, 1.3, 0.03)
    near(out.fillers.seconds, 0.9, 0.05, '口癖连同两边小停顿')
    near(out.seconds, 5 - 0.9 - 0.9, 0.15, '成片 = 5 秒 − 口癖 0.9 − 长停顿 0.9')
    assert.equal(asrCalls, 4, '4 块都不超过 2 秒，各听一次')
    await stat(join(work, '素材库', item.id, 'fillers-asr.json'))
    const again = await call('derive', {id: item.id, tool: 'tighten', options: {minPause: 0.6, fillers: true}})
    assert.equal((await finish(call, again.json.item.id)).fillers.count, 1)
    assert.equal(asrCalls, 4, '第二次全用缓存，不再转写')

    const bare = await serve(mediaLibrary({root: join(work, '素材库2')}))
    const it2 = (await bare('import?name=talk.mp4', bytes)).json.item
    const no = await bare('derive', {id: it2.id, tool: 'tighten', options: {minPause: 0.6, fillers: true}})
    assert.equal(no.status, 400)
    assert.match(no.json.error, /语音转写/)
    const plain = await bare('derive', {id: it2.id, tool: 'tighten', options: {minPause: 0.6, room: 'normal', pad: 0.15}})
    assert.equal(plain.status, 200, JSON.stringify(plain.json))
    const p = await finish(bare, plain.json.item.id)
    assert.equal(p.fillers, undefined)
    near(p.seconds, 5 - 0.9, 0.15, '只去长停顿')
  } finally {
    for (const s of servers) s.close()
    await rm(work, {recursive: true, force: true})
  }
})
