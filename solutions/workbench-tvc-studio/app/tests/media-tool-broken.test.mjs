// 本机 ffmpeg / ffprobe 用不了（找不到、被隔离、缺 DLL / 动态库）时，素材库要明说「视频组件坏了」，
// 不能报成「素材库操作失败」「读不出这个视频的信息」「合成失败，请换几张图片」让用户换素材白试。
// （Windows 实测：源码运行的机器上没有 ffmpeg，导入素材一律 500「素材库操作失败」。）
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mediaLibrary} from '../local/media-lib.mjs'
import {MEDIA_TOOL_BROKEN, mediaToolBroken, run} from '../local/video-cover.mjs'

test('识别「组件本身跑不起来」：找不到 / 无权限 / 系统加载器退出码 / 缺动态库', () => {
  for (const c of ['ENOENT', 'EACCES', 'EPERM', 'UNKNOWN']) assert.equal(mediaToolBroken({error: Object.assign(new Error(c), {code: c})}), true, c)
  assert.equal(mediaToolBroken({code: 0xC0000135}), true)            // STATUS_DLL_NOT_FOUND（无符号）
  assert.equal(mediaToolBroken({code: 0xC0000135 - 0x100000000}), true)  // 有符号写法
  assert.equal(mediaToolBroken({code: 0xC000007B}), true)            // 32/64 位不匹配
  assert.equal(mediaToolBroken({code: 6, stderr: 'dyld[123]: Library not loaded: /opt/x265/lib/libx265.216.dylib'}), true)
  assert.equal(mediaToolBroken({code: 127, stderr: 'ffmpeg: error while loading shared libraries: libavdevice.so.61'}), true)
  // 素材本身的问题不算
  assert.equal(mediaToolBroken({code: 1, stderr: 'moov atom not found\nInvalid data found when processing input'}), false)
  assert.equal(mediaToolBroken({error: Object.assign(new Error('x'), {code: 'ETIMEDOUT'})}), false)
})

test('run：命令不存在时抛「视频组件用不了」（503），不是原始 spawn 错误', async () => {
  await assert.rejects(run(join(tmpdir(), 'no-such-dir', 'ffmpeg'), ['-version']), e => e.code === 'MEDIA_TOOL_BROKEN' && e.status === 503 && e.message === MEDIA_TOOL_BROKEN)
})

test('素材库：ffprobe 找不到时 probe 报组件问题；list 的 ffmpeg 标记如实为 false', async () => {
  const root = await mkdtemp(join(tmpdir(), 'media-broken-'))
  try {
    const missing = join(root, 'bin', process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')
    const lib = mediaLibrary({root: join(root, 'lib'), ffmpeg: missing, ffprobe: missing.replace('ffmpeg', 'ffprobe')})
    await assert.rejects(lib.probe(join(root, 'a.mp4')), e => e.code === 'MEDIA_TOOL_BROKEN' && e.status === 503)
    // 走一遍 HTTP 处理：list 里的 ffmpeg 标记
    let body = '', status = 0
    const res = {headersSent: false, writeHead(s) { status = s }, setHeader() {}, end(b) { body = String(b || '') }, statusCode: 200}
    const req = Object.assign((async function* () { yield Buffer.from('{}') })(), {method: 'POST', headers: {}})
    await lib.handle(req, res, new URL('http://x/api/media/list'))
    const parsed = JSON.parse(body)
    assert.equal(parsed.ffmpeg, false)
    assert.ok(status === 0 || status === 200)
  } finally { await rm(root, {recursive: true, force: true}) }
})
