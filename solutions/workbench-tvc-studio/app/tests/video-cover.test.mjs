// 视频封面（首屏图）：开头空白（淡入白场）的视频自动挑有内容的帧；用当前画面 / 上传图片 / 恢复自动；导出时嵌进 MP4
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {spawnSync} from 'node:child_process'
import {mkdtemp, readFile, readdir, rm, stat, writeFile, copyFile, mkdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mediaLibrary} from '../local/media-lib.mjs'
import {worksStore} from '../local/works.mjs'
import {coverTimes, frameStats, imageType, isBlank} from '../local/video-cover.mjs'

const ffmpeg = process.env.FRAME_FFMPEG || 'ffmpeg'
const ffprobe = process.env.FRAME_FFPROBE || ffmpeg.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1')
const hasFfmpeg = spawnSync(ffmpeg, ['-version']).status === 0
const sleep = ms => new Promise(r => setTimeout(r, ms))
/** 图片 / 视频某一帧的 96×96 灰度统计 */
function statsOf(file, at = 0) {
  // 图片输入不能带 -ss（ffmpeg 8 对单张图片 -ss 0 会什么都不输出）
  const r = spawnSync(ffmpeg, ['-v', 'error', ...(at ? ['-ss', String(at)] : []), '-i', file, '-frames:v', '1', '-vf', 'scale=96:96,format=gray', '-f', 'rawvideo', '-'])
  return frameStats(r.stdout, 96, 96)
}

test('空白帧判定、候选时间点、图片文件头', () => {
  const w = 96, h = 96
  const flat = Buffer.alloc(w * h, 205)
  const grad = Buffer.alloc(w * h); for (let i = 0; i < w * h; i++) grad[i] = 200 + (i % w) / 16   // 很淡的渐变（像淡入的白场）
  const checker = Buffer.alloc(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) checker[y * w + x] = ((x >> 3) + (y >> 3)) % 2 ? 200 : 50
  assert.ok(isBlank(frameStats(flat, w, h)))
  assert.ok(isBlank(frameStats(grad, w, h)))
  assert.ok(isBlank(frameStats(Buffer.alloc(w * h, 3), w, h)), '黑场')
  assert.ok(!isBlank(frameStats(checker, w, h)))
  // 加了黑边的淡入白场（平台版本 / 改比例后的开头）也算空白；黑边里的测试图不算
  const boxed = inner => { const b = Buffer.alloc(w * h, 0); for (let y = 20; y < 76; y++) for (let x = 0; x < w; x++) b[y * w + x] = inner(x, y); return b }
  assert.ok(isBlank(frameStats(boxed(() => 205), w, h)))
  assert.ok(!isBlank(frameStats(boxed((x, y) => ((x >> 3) + (y >> 3)) % 2 ? 200 : 50), w, h)))
  const ts = coverTimes(100)
  assert.equal(ts.length, 8)
  assert.ok(ts.slice(0, 6).every(t => t <= 30), '前 30% 取 6 个')
  assert.ok(ts.some(t => t > 40), '片中也取')
  assert.ok(coverTimes(1).every(t => t >= 0 && t <= 0.9))
  assert.deepEqual(coverTimes(0), [0])
  assert.equal(imageType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), 'jpg')
  assert.equal(imageType(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(8)])), 'png')
  assert.equal(imageType(Buffer.from('RIFF\0\0\0\0WEBPVP8 ', 'latin1')), 'webp')
  assert.equal(imageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), '')
  assert.equal(imageType(Buffer.from('GIF89a......')), '')
})

test('素材库封面：自动避开开头空白、用某一帧、上传图片、恢复自动、导出嵌封面', {skip: !hasFfmpeg && 'ffmpeg 不可用', timeout: 240000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-video-cover-'))
  const root = join(work, '素材库'), out = join(work, '导出')
  const lib = mediaLibrary({root, exportRoot: out, ffmpeg, ffprobe})
  const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/api/media/`
  const call = async (path, body, headers = {}) => {
    const r = await fetch(base + path, {method: 'POST', headers, body: body instanceof Uint8Array ? body : JSON.stringify(body || {})})
    const type = r.headers.get('content-type') || ''
    return {status: r.status, headers: r.headers, json: type.includes('json') ? await r.json() : null, buf: type.includes('json') ? null : Buffer.from(await r.arrayBuffer())}
  }
  try {
    // 前 2 秒是一片淡蓝灰（像淡入的白场），后 4 秒是测试图，带声音
    const src = join(work, 'fade.mp4')
    const g = spawnSync(ffmpeg, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0xC8D2DC:s=320x240:r=25:d=2', '-f', 'lavfi', '-i', 'testsrc=s=320x240:r=25:d=4', '-f', 'lavfi', '-i', 'sine=f=440:d=6',
      '-filter_complex', '[0][1]concat=n=2:v=1:a=0[v]', '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', src])
    assert.equal(g.status, 0, String(g.stderr))
    assert.ok(isBlank(statsOf(src, 0)), '原视频第一帧是空白的')
    const item = (await call('import?name=fade.mp4', await readFile(src))).json.item
    const dir = join(root, item.id)

    // 自动封面：当场算（后台队列也可能先算好），落在测试图那段
    const img = await call('cover-image?id=' + item.id)
    assert.equal(img.status, 200)
    assert.equal(img.headers.get('content-type'), 'image/jpeg')
    assert.equal(img.headers.get('x-cover-source'), 'auto')
    assert.equal(imageType(img.buf), 'jpg')
    let it = (await call('status', {id: item.id})).json.item
    assert.equal(it.coverSource, 'auto')
    assert.ok(it.coverAt >= 2, '自动封面应避开开头 2 秒空白：' + it.coverAt)
    assert.ok(!isBlank(statsOf(join(dir, 'cover.jpg'))), '封面有内容')
    assert.ok(it.coverV > 0)
    assert.ok(!JSON.parse(await readFile(join(dir, 'meta.json'), 'utf8')).coverSource, '封面信息不写进 meta.json')
    // 再要一次直接用缓存，不重算
    const again = await call('cover-image?id=' + item.id)
    assert.equal(again.headers.get('x-cover-v'), String(it.coverV))

    // 用某一帧：0.5 秒处（空白那段，用户就是要它也照做）
    const f = await call(`cover?id=${item.id}&at=0.5`)
    assert.equal(f.status, 200, JSON.stringify(f.json))
    assert.equal(f.json.item.coverSource, 'frame')
    assert.equal(f.json.item.coverAt, 0.5)
    assert.ok(f.json.item.coverV > it.coverV - 1)
    assert.ok(isBlank(statsOf(join(dir, 'cover.jpg'))), '取的是 0.5 秒那帧')
    assert.equal((await call(`cover?id=${item.id}&at=abc`)).status, 400)
    // 时间点超过片长：夹到片尾
    const end = await call(`cover?id=${item.id}&at=999`)
    assert.equal(end.status, 200)
    assert.ok(end.json.item.coverAt <= 6 && end.json.item.coverAt > 5)

    // 编号校验：不能借编号跳出素材库
    for (const bad of ['../../etc', 'ABCDEF0123456789', '']) {
      assert.equal((await call('cover-image?id=' + encodeURIComponent(bad))).status, 400)
      assert.equal((await call('cover?at=1&id=' + encodeURIComponent(bad))).status, 400)
      assert.equal((await call('cover-upload?id=' + encodeURIComponent(bad), Buffer.from('x'))).status, 400)
    }

    // 上传：不是图片（扩展名、类型都可以骗人，按文件头判断）→ 拒收；太大 → 拒收；PNG → 收下并重新编码成 JPEG
    const notImage = await call('cover-upload?id=' + item.id, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), {'Content-Type': 'image/png'})
    assert.equal(notImage.status, 415)
    assert.match(notImage.json.error, /JPG、PNG、WebP/)
    const huge = await call('cover-upload?id=' + item.id, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(10 * 1024 * 1024 + 10)]), {'Content-Type': 'image/png'})
    assert.equal(huge.status, 413)
    const broken = await call('cover-upload?id=' + item.id, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]), {'Content-Type': 'image/png'})
    assert.equal(broken.status, 400, '文件头像 PNG 但读不出来')
    assert.equal((await call('status', {id: item.id})).json.item.coverSource, 'frame', '失败的上传不改封面')
    const png = join(work, 'up.png')
    assert.equal(spawnSync(ffmpeg, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=640x360', '-frames:v', '1', png]).status, 0)
    const up = await call('cover-upload?id=' + item.id, await readFile(png), {'Content-Type': 'image/png'})
    assert.equal(up.status, 200, JSON.stringify(up.json))
    assert.equal(up.json.item.coverSource, 'upload')
    assert.equal(up.json.item.coverAt, null)
    assert.equal(imageType(await readFile(join(dir, 'cover.jpg'))), 'jpg', '存的是重新编码的 JPEG')
    assert.deepEqual((await readdir(dir)).filter(n => /upload|\.part|\.png$/.test(n)), [], '不留上传的原文件和半截文件')

    // 导出：自选封面嵌进成片（attached_pic），另存同名 JPG；自动封面不嵌
    await mkdir(out, {recursive: true})
    const film = join(out, '成片.mp4')
    await copyFile(src, film)
    const e1 = await lib.embedUserCover(film, ['0000000000000000', item.id])
    assert.deepEqual(e1, {embedded: true, from: item.id})
    const probe = file => JSON.parse(spawnSync(ffprobe, ['-v', 'error', '-show_streams', '-of', 'json', file]).stdout.toString())
    const p1 = probe(film)
    assert.equal(p1.streams.filter(s => s.disposition?.attached_pic === 1).length, 1, '嵌了封面')
    assert.ok(p1.streams.some(s => s.codec_type === 'audio'), '保留声音')
    assert.equal(p1.streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic).codec_name, 'h264', '主画面没重新编码')
    assert.ok((await stat(join(out, '成片.jpg'))).size > 1000)
    // 再嵌一次：旧封面换掉，不叠两张
    await lib.embedUserCover(film, [item.id])
    assert.equal(probe(film).streams.filter(s => s.disposition?.attached_pic === 1).length, 1)

    // 恢复自动
    const reset = await call('cover-reset?id=' + item.id)
    assert.equal(reset.status, 200)
    assert.equal(reset.json.item.coverSource, 'auto')
    assert.ok(reset.json.item.coverAt >= 2)
    assert.ok(!isBlank(statsOf(join(dir, 'cover.jpg'))))
    const film2 = join(out, '成片2.mp4')
    await copyFile(src, film2)
    assert.deepEqual(await lib.embedUserCover(film2, [item.id]), {embedded: false}, '自动封面不嵌')
    assert.ok(!probe(film2).streams.some(s => s.disposition?.attached_pic === 1))

    // 旧素材（没有 cover.json）：列表不等封面，后台补算并缓存
    await rm(join(dir, 'cover.json')); await rm(join(dir, 'cover.jpg'))
    const listed = await call('list')
    assert.equal(listed.json.items.find(x => x.id === item.id).coverV, undefined, '列表先返回，不等封面')
    for (let i = 0; i < 100; i++) { if (await stat(join(dir, 'cover.json')).then(() => true, () => false)) break; await sleep(100) }
    const cached = JSON.parse(await readFile(join(dir, 'cover.json'), 'utf8'))
    assert.equal(cached.source, 'auto')
    assert.ok(cached.at >= 2)

    // 加工出的新素材：自己算封面；源素材的封面不嵌进素材库文件
    await call(`cover?id=${item.id}&at=3`)
    const d = await call('derive', {id: item.id, tool: 'reframe', options: {ratio: '1:1', mode: 'pad'}})
    assert.equal(d.status, 200, JSON.stringify(d.json))
    let made
    for (let i = 0; i < 300; i++) { made = (await call('status', {id: d.json.item.id})).json.item; if (made.job.state !== 'running' && made.coverV) break; await sleep(100) }
    assert.equal(made.job.state, 'done')
    assert.equal(made.coverSource, 'auto')
    assert.ok(made.coverAt >= 2, '新素材的自动封面也避开空白：' + made.coverAt)
    assert.ok(!probe(join(root, made.id, 'source.mp4')).streams.some(s => s.disposition?.attached_pic === 1))

    // 默认项目作品：素材库里的视频，缩略图用素材封面（按内容挑的帧）
    const ws = worksStore({work, library: lib, ffmpeg})
    const added = await ws.add({kind: 'video', libraryId: made.id, title: '方图'})
    const w = (await ws.list()).works.find(x => x.id === added.work.id)
    assert.match(w.thumb || '', /^data:image\/jpeg;base64,/)
    const thumbFile = join(work, '默认项目', '.thumbs', 'thumb.jpg')
    await writeFile(thumbFile, Buffer.from(w.thumb.split(',')[1], 'base64'))
    assert.ok(!isBlank(statsOf(thumbFile)), '作品缩略图不是空白帧')
  } finally {
    server.close()
    await rm(work, {recursive: true, force: true})
  }
})
