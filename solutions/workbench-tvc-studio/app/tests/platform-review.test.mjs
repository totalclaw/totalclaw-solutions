// 平台版本 / 成片检查：纯函数单测 + 用真实 ffmpeg 跑一遍素材库接口
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {spawnSync} from 'node:child_process'
import {mkdtemp, readFile, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mediaLibrary, PLATFORM_PRESETS, platformWarning, fitChain, parseBlack, parseFreeze, parseSilenceSpans, parseLoudness, reviewFindings} from '../local/media-lib.mjs'

const EBUR = `[Parsed_ebur128_1 @ 0x1] t: 0.1  TARGET:-23 LUFS    M: -20.1 S:-120.7     I: -19.0 LUFS       LRA:   0.0 LU  FTPK: -9.0 dBFS  TPK: -9.0 dBFS
[Parsed_ebur128_1 @ 0xc17049bc0] Summary:

  Integrated loudness:
    I:         -15.1 LUFS
    Threshold: -25.4 LUFS

  Loudness range:
    LRA:         3.4 LU
    Threshold: -40.1 LUFS
    LRA low:   -21.9 LUFS
    LRA high:  -18.5 LUFS

  True peak:
    Peak:       -0.4 dBFS
`

test('presets: five platforms with ratio, size, fps and an optional duration warning', () => {
  assert.deepEqual(Object.keys(PLATFORM_PRESETS).sort(), ['bilibili', 'channels', 'douyin', 'kuaishou', 'xiaohongshu'])
  for (const p of Object.values(PLATFORM_PRESETS)) {
    const [rw, rh] = p.ratio.split(':').map(Number)
    assert.ok(Math.abs(p.width / p.height - rw / rh) < 0.01, p.name)
    assert.equal(p.fps, 30)
  }
  assert.deepEqual([PLATFORM_PRESETS.douyin.width, PLATFORM_PRESETS.douyin.height], [1080, 1920])
  assert.deepEqual([PLATFORM_PRESETS.xiaohongshu.width, PLATFORM_PRESETS.xiaohongshu.height], [1080, 1440])
  assert.deepEqual([PLATFORM_PRESETS.bilibili.width, PLATFORM_PRESETS.bilibili.height], [1920, 1080])
  assert.equal(platformWarning(PLATFORM_PRESETS.xiaohongshu, 400), '超过小红书建议时长 5 分钟')
  assert.equal(platformWarning(PLATFORM_PRESETS.xiaohongshu, 120), '')
  assert.equal(platformWarning(PLATFORM_PRESETS.bilibili, 99999), '')
})

test('fitChain: reframe filter shapes are unchanged', () => {
  assert.equal(fitChain(1080, 1920, 'pad').chain, 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1')
  assert.equal(fitChain(1080, 1920, 'fill').chain, 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*0.5:(ih-1920)/2,setsar=1')
  assert.equal(fitChain(1080, 1920, 'fill', 0).chain.includes('(iw-1080)*0:'), true)
  const blur = fitChain(1080, 1920, 'blur')
  assert.equal(blur.split, true)
  assert.match(blur.chain, /^split\[a\]\[b\];.*boxblur=24:4\[bg\];.*overlay=\(W-w\)\/2:\(H-h\)\/2,setsar=1$/)
})

test('parsers: loudness summary, black, freeze (open end) and silence (open end)', () => {
  assert.deepEqual(parseLoudness(EBUR), {integrated: -15.1, truePeak: -0.4, lra: 3.4})
  const silent = parseLoudness('[x] Summary:\n  Integrated loudness:\n    I:         -70.0 LUFS\n  True peak:\n    Peak:       -inf dBFS\n')
  assert.equal(silent.integrated, -70); assert.equal(silent.truePeak, -Infinity)
  assert.equal(parseLoudness('no summary here I: -10.0 LUFS'), null)
  assert.deepEqual(parseBlack('[Parsed_blackdetect_1 @ 0x1] black_start:0 black_end:1 black_duration:1\n[b] black_start:2.5 black_end:3.25 black_duration:0.75'), [{start: 0, end: 1, duration: 1}, {start: 2.5, end: 3.25, duration: 0.75}])
  assert.deepEqual(parseFreeze('[f] lavfi.freezedetect.freeze_start: 1\n[f] lavfi.freezedetect.freeze_duration: 2.5\n[f] lavfi.freezedetect.freeze_end: 3.5\n[f] lavfi.freezedetect.freeze_start: 6', 9), [{start: 1, end: 3.5}, {start: 6, end: 9}])
  assert.deepEqual(parseSilenceSpans('[s] silence_start: 1.2\n[s] silence_end: 3.7 | silence_duration: 2.5\n[s] silence_start: 8', 10), [{start: 1.2, end: 3.7}, {start: 8, end: 10}])
})

test('reviewFindings: levels, loudness thresholds and platform mismatch', () => {
  const info = {seconds: 10, width: 1920, height: 1080, hasAudio: true}
  const f = reviewFindings(info, {black: [{start: 0, end: 0.4, duration: 0.4}, {start: 5, end: 5.3, duration: 0.3}], silences: [{start: 0, end: 1.5}, {start: 4, end: 6.5}], loudness: {integrated: -22, truePeak: -0.5}}, PLATFORM_PRESETS.douyin)
  const kinds = f.map(x => x.kind)
  assert.equal(f[0].level, 'error'); assert.equal(f[0].kind, 'peak')
  for (const k of ['black-start', 'silence-start', 'silence', 'loud-low', 'ratio']) assert.ok(kinds.includes(k), k)
  assert.ok(!kinds.includes('black'), '0.3 秒的中间黑场不算')
  assert.match(f.find(x => x.kind === 'loud-low').detail, /−14 LUFS/)
  const clean = reviewFindings({seconds: 10, width: 1080, height: 1920, hasAudio: true}, {loudness: {integrated: -14.2, truePeak: -2}}, PLATFORM_PRESETS.douyin)
  assert.deepEqual(clean, [])
  const loud = reviewFindings({seconds: 400, width: 480, height: 640, hasAudio: true}, {loudness: {integrated: -8, truePeak: -3}}, PLATFORM_PRESETS.xiaohongshu)
  assert.deepEqual(loud.map(x => x.kind).sort(), ['duration', 'loud-high', 'low-res'])
  assert.deepEqual(reviewFindings({seconds: 4, width: 1080, height: 1920, hasAudio: true}, {silences: [{start: 0, end: 4}], loudness: {integrated: -70, truePeak: -Infinity}}).map(x => x.kind), ['all-silent'])
  assert.deepEqual(reviewFindings({seconds: 4, width: 1080, height: 1920, hasAudio: false}, {}).map(x => x.kind), ['no-audio'])
})

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0

test('media routes: review finds black start + long silence; platform makes 1080×1920 with audio', {skip: !hasFfmpeg && 'ffmpeg 不在 PATH 上', timeout: 180000}, async () => {
  const work = await mkdtemp(join(tmpdir(), 'tvc-pr-'))
  const lib = mediaLibrary({root: join(work, '素材库')})
  const server = http.createServer((req, res) => lib.handle(req, res, new URL(req.url, 'http://127.0.0.1')))
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/api/media/`
  const call = async (path, body) => { const r = await fetch(base + path, {method: 'POST', body: typeof body === 'string' || body instanceof Uint8Array ? body : JSON.stringify(body)}); return {status: r.status, json: await r.json()} }
  const make = async (name, args) => {
    const file = join(work, name)
    const g = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', file])
    assert.equal(g.status, 0, String(g.stderr))
    const r = await call('import?name=' + encodeURIComponent(name), await readFile(file))
    assert.equal(r.status, 200, JSON.stringify(r.json))
    return r.json.item
  }
  const waitDone = async id => {
    for (let i = 0; i < 300; i++) {
      const it = (await call('status', {id})).json.item
      if (it.job?.state !== 'running') return it
      await new Promise(r => setTimeout(r, 200))
    }
    throw new Error('timeout')
  }
  try {
    // 4 秒：开头 1 秒黑屏，1.2–3.7 秒静音
    const clip = await make('片子.mp4', ['-f', 'lavfi', '-i', 'color=c=black:size=320x240:rate=30:d=1,format=yuv420p[b];testsrc=size=320x240:rate=30:d=3[t];[b][t]concat=n=2:v=1:a=0', '-f', 'lavfi', '-i', "aevalsrc='if(lt(t,1.2)+gt(t,3.7),0.3*sin(2*PI*440*t),0)':d=4"])
    const rv = await call('review', {id: clip.id})
    assert.equal(rv.status, 200, JSON.stringify(rv.json))
    const labels = rv.json.findings.map(x => x.label)
    assert.ok(labels.includes('开头黑屏'), labels.join())
    assert.ok(labels.includes('长静音'), labels.join())
    const gap = rv.json.findings.find(x => x.kind === 'silence')
    assert.ok(gap.start > 1 && gap.start < 1.4 && gap.end > 3.5 && gap.end < 3.9, JSON.stringify(gap))
    assert.equal(typeof rv.json.stats.loudness, 'number')
    assert.equal(rv.json.stats.width, 320)
    assert.ok(labels.includes('分辨率偏低'))
    assert.equal((await call('review', {id: clip.id, platform: 'tiktok'})).status, 400)

    // 16:9 横屏 → 抖音竖版 + 小红书 3:4，各一条新素材，原素材不动
    const wide = await make('横屏.mp4', ['-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=25:d=2', '-f', 'lavfi', '-i', 'sine=f=440:d=2'])
    assert.equal((await call('platform', {id: wide.id, platforms: ['douyin', 'weibo']})).status, 400)
    assert.equal((await call('platform', {id: wide.id, platforms: []})).status, 400)
    assert.equal((await call('platform', {id: wide.id, platforms: ['douyin', 'channels', 'xiaohongshu', 'bilibili', 'kuaishou', 'x']})).status, 400)
    const pr = await call('platform', {id: wide.id, platforms: ['douyin', 'xiaohongshu'], mode: 'blur'})
    assert.equal(pr.status, 200, JSON.stringify(pr.json))
    assert.equal(pr.json.items.length, 2)
    assert.deepEqual(pr.json.items.map(x => x.name), ['横屏 · 抖音.mp4', '横屏 · 小红书.mp4'])
    assert.ok(pr.json.items.every(x => x.job.state === 'running' && x.from === wide.id))
    const [dy, xhs] = [await waitDone(pr.json.items[0].id), await waitDone(pr.json.items[1].id)]
    assert.equal(dy.job.state, 'done', JSON.stringify(dy.job))
    assert.deepEqual([dy.width, dy.height, dy.hasAudio], [1080, 1920, true])
    assert.deepEqual([xhs.width, xhs.height, xhs.hasAudio], [1080, 1440, true])
    const fps = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', join(work, '素材库', dy.id, 'source.mp4')]).stdout.toString().trim()
    assert.equal(fps, '30/1')
    const orig = (await call('status', {id: wide.id})).json.item
    assert.deepEqual([orig.width, orig.height], [640, 360])
    // 抖音版过检查：比例对上了，响度在平台范围内
    const after = await call('review', {id: dy.id, platform: 'douyin'})
    const kinds = after.json.findings.map(x => x.kind)
    assert.ok(!kinds.includes('ratio') && !kinds.includes('loud-low') && !kinds.includes('loud-high') && !kinds.includes('peak'), JSON.stringify(after.json))
    assert.ok(Math.abs(after.json.stats.loudness + 14) < 2.5, String(after.json.stats.loudness))
    // 原片对抖音：比例不符
    assert.ok((await call('review', {id: wide.id, platform: 'douyin'})).json.findings.some(x => x.kind === 'ratio'))
  } finally {
    server.close()
    await rm(work, {recursive: true, force: true})
  }
})
