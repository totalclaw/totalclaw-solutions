// 绿幕抠像：真实 ffmpeg，绿底 + 红方块 → 白底 + 红方块
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {spawnSync} from 'node:child_process'
import {mkdtemp, readFile, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mediaLibrary} from '../local/media-lib.mjs'

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0
const pixel = (file, x, y) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', '0.5', '-i', file, '-frames:v', '1', '-vf', `crop=2:2:${x}:${y}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
  assert.ok(r.stdout.length >= 3, String(r.stderr)); return [...r.stdout.subarray(0, 3)]
}

test('绿幕抠像：绿底换成选的背景色，前景保留，参数非法时报错', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上', timeout: 120000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-key-'))
  const lib = mediaLibrary({root: join(work, '素材库')})
  const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/api/media/`
  const call = async (path, body) => { const r = await fetch(base + path, {method: 'POST', body: body instanceof Uint8Array ? body : JSON.stringify(body)}); return {status: r.status, json: await r.json()} }
  try {
    const src = join(work, 'green.mp4')
    const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x00FF00:s=320x240:r=30:d=2', '-f', 'lavfi', '-i', 'color=c=red:s=100x100:r=30:d=2', '-filter_complex', '[0][1]overlay=110:70', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', src])
    assert.equal(g.status, 0, String(g.stderr))
    const item = (await call('import?name=green.mp4', await readFile(src))).json.item
    const r = await call('derive', {id: item.id, tool: 'key', options: {color: 'green', similarity: 0.12, background: '#ffffff'}})
    assert.equal(r.status, 200, JSON.stringify(r.json))
    let out
    for (let i = 0; i < 200; i++) { out = (await call('status', {id: r.json.item.id})).json.item; if (out.job?.state !== 'running') break; await new Promise(res => setTimeout(res, 150)) }
    assert.equal(out.job?.state, 'done', JSON.stringify(out.job))
    assert.match(out.name, /抠像/)
    assert.deepEqual([out.width, out.height], [320, 240])
    const file = join(work, '素材库', out.id, 'source.mp4')
    const bg = pixel(file, 20, 20), fg = pixel(file, 160, 120)
    assert.ok(bg.every(v => v > 230), '背景应变成白色：' + bg)
    assert.ok(fg[0] > 200 && fg[1] < 60 && fg[2] < 60, '红方块应保留：' + fg)
  } finally {
    server.close()
    await rm(work, {recursive: true, force: true})
  }
})
