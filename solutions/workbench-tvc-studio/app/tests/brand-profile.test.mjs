import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {brandAliases, brandBrief, briefInsert, mentionsBrand, normalizeProfile, pageText} from '../public/brand-core.mjs'

const host = {name: 'TotalClaw 企业助手', names: {zhName: '泰途AI', zhShort: '泰途', enName: 'Taitu AI', shortName: 'TotalClaw'}}

test('品牌资料：名称默认取宿主中文名，各种叫法都认', () => {
  const p = normalizeProfile({}, host)
  assert.equal(p.name, '泰途AI')
  assert.ok(brandAliases(p, host).includes('泰途 AI'))
  for (const s of ['根据泰途AI的介绍，你生成一个宣传视频', '泰途 ai 发布会', 'TotalClaw 宣传片', '介绍一下我们公司']) assert.ok(mentionsBrand(s, p, host), s)
  assert.ok(!mentionsBrand('清晨办公室，镜头推近咖啡杯', p, host))
})

test('品牌资料：介绍文字和插入段落', () => {
  const p = normalizeProfile({intro: '企业 AI 助手，帮团队把知识、工具和流程连起来。', points: '多岗位协作\n本地部署', tone: '专业、可靠'}, host)
  assert.deepEqual(p.points, ['多岗位协作', '本地部署'])
  assert.match(brandBrief(p), /品牌：泰途AI[\s\S]*卖点：多岗位协作；本地部署/)
  const ins = briefInsert(p, 600)
  assert.ok(ins.startsWith('【泰途AI介绍】企业 AI 助手'))
  assert.ok(briefInsert(p, 20).length <= 20)
  assert.equal(briefInsert(normalizeProfile({}, host)), '')
})

test('网页正文：去掉脚本样式和标签', () => {
  const t = pageText('<html><head><style>a{}</style><script>alert(1)</script></head><body><h1>泰途AI</h1><p>企业&nbsp;助手</p><!-- x --></body></html>')
  assert.equal(t, '泰途AI\n企业 助手')
})

test('AI 润色：提到品牌时带上品牌资料，返回改写结果', async () => {
  const seen = []
  const fake = createServer(async (req, res) => {
    let body = ''
    for await (const c of req) body += c
    seen.push(JSON.parse(body))
    res.writeHead(200, {'Content-Type': 'application/json'})
    res.end(JSON.stringify({choices: [{message: {content: '{"prompt":"泰途AI 宣传片：开场是一间明亮的办公室……","notes":"补了镜头和光线"}'}}]}))
  })
  await new Promise(r => fake.listen(0, '127.0.0.1', r))
  const work = await mkdtemp(join(tmpdir(), 'brand-'))
  const old = {...process.env}
  process.env.FRAME_WRITER_BASE = `http://127.0.0.1:${fake.address().port}`
  process.env.FRAME_WRITER_TOKEN = 'x'
  process.env.FRAME_BRAND = JSON.stringify({id: 'totalclaw', name: 'TotalClaw 企业助手'})
  try {
    const {handleBrand} = await import('../local/brand-profile.mjs')
    const call = async (path, body) => {
      const req = new (await import('node:stream')).Readable({read() {}})
      req.push(JSON.stringify(body)); req.push(null)
      let status = 0, out = ''
      const res = {headersSent: false, writableFinished: false, once() {}, writeHead(s) { status = s; this.headersSent = true }, end(x) { out = x; this.writableFinished = true }}
      await handleBrand(req, res, new URL('http://x/api/brand/' + path), {work})
      return {status, data: JSON.parse(out)}
    }
    await call('host', {id: 'totalclaw', names: host.names})
    assert.equal((await call('get', {})).data.profile.name, '泰途AI')
    await call('save', {profile: {intro: '企业 AI 助手', points: ['多岗位协作']}})
    const r = await call('polish', {text: '根据泰途AI的介绍，你生成一个宣传视频', kind: 'video', ratio: '9:16', duration: 10})
    assert.equal(r.status, 200)
    assert.equal(r.data.usedBrand, true)
    assert.match(r.data.prompt, /泰途AI 宣传片/)
    const sent = seen.at(-1).messages
    assert.match(sent[1].content, /【品牌资料】[\s\S]*介绍：企业 AI 助手/)
    assert.match(sent[0].content, /10 秒/)
    const plain = await call('polish', {text: '清晨办公室，镜头推近', kind: 'image'})
    assert.equal(plain.data.usedBrand, false)
    assert.doesNotMatch(seen.at(-1).messages[1].content, /品牌资料/)
    assert.equal((await call('polish', {text: ''})).status, 400)
  } finally {
    process.env = old
    fake.close()
    await rm(work, {recursive: true, force: true})
  }
})
