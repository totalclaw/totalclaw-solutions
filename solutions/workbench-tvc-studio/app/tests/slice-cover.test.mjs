// AI 切片封面：候选帧打分避开黑场；导出时另存 JPG、嵌进 MP4、可在开头放 0.5 秒封面
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {spawnSync} from 'node:child_process'
import {mkdtemp, readFile, rm, stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mediaLibrary, frameScore} from '../local/media-lib.mjs'

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0

test('封面打分：清晰有对比的画面高于黑场、白场和纯色', () => {
  const w = 32, h = 32
  const flat = v => Buffer.alloc(w * h, v)
  const checker = Buffer.alloc(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) checker[y * w + x] = ((x >> 2) + (y >> 2)) % 2 ? 210 : 40
  assert.ok(frameScore(checker, w, h) > 0.6)
  for (const v of [0, 128, 255]) assert.ok(frameScore(flat(v), w, h) < 0.1, String(v))
  assert.equal(frameScore(Buffer.alloc(4), w, h), 0)
})

test('封面：候选帧、导出带封面的切片', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上', timeout: 180000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-cover-'))
  const lib = mediaLibrary({root: join(work, '素材库'), exportRoot: join(work, '导出')})
  const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/api/media/`
  const call = async (path, body) => { const r = await fetch(base + path, {method: 'POST', body: body instanceof Uint8Array ? body : JSON.stringify(body)}); return {status: r.status, json: await r.json()} }
  try {
    // 前 2 秒黑场，后 2 秒是清晰的测试图，带声音
    const src = join(work, 'in.mp4')
    const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=320x240:r=30:d=2', '-f', 'lavfi', '-i', 'testsrc2=s=320x240:r=30:d=2', '-f', 'lavfi', '-i', 'sine=f=440:d=4',
      '-filter_complex', '[0][1]concat=n=2:v=1:a=0[v]', '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', src])
    assert.equal(g.status, 0, String(g.stderr))
    const item = (await call('import?name=in.mp4', await readFile(src))).json.item
    for (let i = 0; i < 100 && !(item.seconds > 0); i++) { Object.assign(item, (await call('status', {id: item.id})).json.item); await new Promise(r => setTimeout(r, 100)) }

    const c = await call('cover-candidates', {id: item.id, start: 0, seconds: 4})
    assert.equal(c.status, 200, JSON.stringify(c.json))
    assert.equal(c.json.candidates.length, 6)
    assert.match(c.json.sheet, /^data:image\/jpeg;base64,/)
    assert.ok(c.json.candidates[c.json.best].t >= 2, '最佳帧应落在清晰的后半段：' + c.json.candidates[c.json.best].t)

    const r = await call('export-clips', {id: item.id, folder: '切片测试', coverEmbed: true, coverIntro: true, clips: [{start: 0, seconds: 4, name: '带封面', cover: 3}, {start: 2, seconds: 1.5, name: '无封面'}]})
    assert.equal(r.status, 200, JSON.stringify(r.json))
    assert.deepEqual(r.json.done, ['01-带封面.mp4', '02-无封面.mp4'])
    const dir = join(work, '导出', '切片测试')
    assert.ok((await stat(join(dir, '01-带封面.jpg'))).size > 1000, '另存了封面 JPG')
    await assert.rejects(stat(join(dir, '02-无封面.jpg')))
    const probe = f => JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', join(dir, f)]).stdout.toString())
    const a = probe('01-带封面.mp4'), b = probe('02-无封面.mp4')
    assert.ok(a.streams.some(s => s.disposition?.attached_pic === 1), '封面嵌进了 MP4')
    assert.ok(a.streams.some(s => s.codec_type === 'audio'), '保留声音')
    assert.ok(Math.abs(Number(a.format.duration) - 4.5) < 0.25, '开头多 0.5 秒封面：' + a.format.duration)
    assert.ok(!b.streams.some(s => s.disposition?.attached_pic === 1))
    assert.ok(Math.abs(Number(b.format.duration) - 1.5) < 0.25, String(b.format.duration))
    // 开头那一帧就是封面（测试图，不是黑场）
    const px = spawnSync('ffmpeg', ['-v', 'error', '-i', join(dir, '01-带封面.mp4'), '-frames:v', '1', '-vf', 'scale=16:16,format=gray', '-f', 'rawvideo', '-'])
    assert.ok(frameScore(px.stdout, 16, 16) > 0.2 || px.stdout.reduce((s, v) => s + v, 0) / px.stdout.length > 40, '第一帧不是黑场')
  } finally {
    server.close()
    await rm(work, {recursive: true, force: true})
  }
})
