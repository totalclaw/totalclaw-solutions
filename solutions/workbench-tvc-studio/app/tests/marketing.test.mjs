import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {Readable} from 'node:stream'
import {CHARS_PER_SECOND, estimateSeconds, scriptSeconds, sentenceSeconds, shotCues, speakUnits, splitSentences} from '../public/marketing-script.mjs'
import {buildShots, checkScript, cleanLine, handleMarketing, parsePicks, parseScripts, pickAngles, segmentIndex} from '../local/marketing.mjs'

const sum = list => Math.round(list.reduce((a, b) => a + b, 0) * 100) / 100

test('分句：句末标点和换行切开，长句在逗号处再切，碎句并到邻句，拼回去不丢字', () => {
  const text = '你是不是也觉得每天写周报特别累？泰途AI帮你一句话交办，任务自动拆好、进度随时看得见，汇报材料一键生成。好。现在就来试试吧！'
  const s = splitSentences(text)
  assert.equal(s.join(''), text)
  assert.ok(s.every(x => speakUnits(x) <= 34), '每句不太长')
  assert.ok(s.every(x => speakUnits(x) >= 5), '没有碎句')
  assert.deepEqual(splitSentences('第一句很长很长的话\n第二句也是一句话'), ['第一句很长很长的话', '第二句也是一句话'])
  assert.deepEqual(splitSentences('   '), [])
  assert.equal(splitSentences('这样……也行吧。').join(''), '这样……也行吧。')
})

test('时长估计：约每秒 4.5 个字，英文按两个字母一个字，标点不算', () => {
  assert.equal(CHARS_PER_SECOND, 4.5)
  assert.equal(speakUnits('泰途AI，好用！'), 5)
  assert.equal(estimateSeconds('一二三四五六七八九'), 2)
  assert.equal(estimateSeconds('好'), 0.8, '至少 0.8 秒')
  const t = '一二三四五六七八九。一二三四五六七八九。'
  assert.equal(scriptSeconds(t), 4)
})

test('配音时长按字数分到每句，加起来正好等于总长；镜头字幕按句内时间取', () => {
  const s = ['一二三四五六七八九十。', '一二三四五。', '一二三四五六七八九十一二三四五。']
  const secs = sentenceSeconds(s, 7.37)
  assert.equal(secs.length, 3)
  assert.equal(sum(secs), 7.37)
  assert.ok(secs[2] > secs[0] && secs[0] > secs[1])
  const line = '泰途AI帮你一句话交办，任务自动拆好、进度随时看得见'
  const a = shotCues(line, 5, 0, 2.5), b = shotCues(line, 5, 2.5, 5)
  assert.equal(a[0].from, 0)
  assert.ok(a.every(c => c.to <= 2.5 && c.from >= 0))
  assert.ok(b.every(c => c.to <= 2.5 && c.from >= 0), '时间相对镜头开头')
  assert.match(a.map(c => c.text).join('') + b.map(c => c.text).join(''), /一句话交办[\s\S]*进度随时看得见/)
})

test('文案解析：逐行格式（前面有思考过程）和 JSON 都认；清掉编号、旁白前缀、括号说明、表情和话题', () => {
  const raw = '先想一想……\n【文案1】\n标题：周报不再熬夜\n角度：痛点\n正文：（画面：办公室）你是不是也觉得写周报特别累？\n泰途AI帮你一句话交办。\n【文案2】标题：上班第一件事\n角度：场景\n正文：早上打开电脑，今天的任务已经排好。\n【完】'
  const p = parseScripts(raw)
  assert.equal(p.length, 2)
  assert.equal(p[0].title, '周报不再熬夜')
  assert.equal(p[1].title, '上班第一件事')
  assert.match(p[0].text, /写周报特别累？泰途AI/)
  const j = parseScripts('{"scripts":[{"title":"A","angle":"对比","sentences":["以前要三小时。","现在一句话。"]}]}')
  assert.equal(j[0].text, '以前要三小时。现在一句话。')
  assert.equal(parseScripts('没有格式的回答'), null)
  assert.equal(cleanLine('1. 旁白：“马上试试吧！”😀 #效率神器'), '马上试试吧！')
  assert.equal(cleanLine('（镜头推近）一句话交办【字幕】'), '一句话交办')
})

test('文案校验：资料里没有的数字和夸大说法整句删掉；太长从倒数第二句往前删；太短不要', () => {
  const facts = '泰途AI\n一句话交办，任务自动拆好\n新用户免费试用 14 天'
  const r = checkScript({title: '周报不再熬夜。', angle: '痛点', text: '你是不是也觉得写周报特别累？泰途AI帮你一句话交办。全网销量第一的效率工具！已有10万家企业在用。新用户免费试用14天。现在就来试试吧！'}, {facts, duration: 15})
  assert.equal(r.dropped, 2)
  assert.ok(!/第一|10万/.test(r.script.text))
  assert.match(r.script.text, /免费试用14天/, '资料里有的数字保留')
  assert.equal(r.script.title, '周报不再熬夜')
  assert.deepEqual(r.script.sentences, splitSentences(r.script.text))
  // 15 秒约 68 字，上限约 81 字：超出时删中间，保留开头和行动号召
  const long = ['开头一句抓住注意力的话。', ...Array.from({length: 12}, (_, i) => `中间第${'一二三四五六七八九十'[i % 10]}句讲一个卖点的内容。`), '现在就来试试吧！']
  const c = checkScript({title: 'x', text: long.join('')}, {facts, duration: 15})
  assert.ok(speakUnits(c.script.text) <= 15 * CHARS_PER_SECOND * 1.2)
  assert.ok(c.script.text.startsWith('开头一句') && c.script.text.endsWith('现在就来试试吧！'))
  assert.equal(checkScript({text: '太短了。'}, {facts, duration: 30}).script, null)
})

test('角度：各条不同，没有优惠活动时不写优惠；重新生成可指定角度', () => {
  assert.deepEqual(pickAngles(3, {}).map(a => a.id), ['痛点', '场景', '对比'])
  assert.ok(!pickAngles(5, {}).some(a => a.id === '优惠'))
  assert.ok(pickAngles(5, {offer: '首月免费'}).some(a => a.id === '优惠'))
  assert.deepEqual(pickAngles(1, {angles: ['口碑']}).map(a => a.id), ['口碑'])
})

const materials = [
  {id: 'lib-a', name: '办公室.mp4', segments: [{n: 1, start: 0, end: 2, text: '早上好'}, {n: 2, start: 2, end: 5, text: '一句话交办'}, {n: 3, start: 5, end: 8, text: '进度看得见'}, {n: 4, start: 8, end: 8.1, text: ''}]},
  {id: 'img-1', name: '产品图.jpg', still: true, segments: [{n: 1, start: 0, end: 4, text: ''}]},
]

test('配画面：编出来的编号丢掉；没挑到的句子按轮换补没用过的片段；每句镜头时长加起来等于这句秒数', () => {
  const {index, text} = segmentIndex(materials)
  assert.ok(!index.has('M1#4'), '太短的片段不进表')
  assert.match(text, /M2 图片「产品图\.jpg」/)
  const seconds = [3, 4.2, 2.5, 6]
  const {shots, dropped} = buildShots(index, seconds, [{sentence: 0, ids: ['M1#2', 'M9#1']}, {sentence: 1, ids: ['M1#7']}, {sentence: 8, ids: ['M1#1']}])
  assert.equal(dropped, 3)
  for (let i = 0; i < seconds.length; i++) assert.equal(sum(shots.filter(s => s.sentence === i).map(s => s.seconds)), seconds[i], `第 ${i + 1} 句`)
  assert.deepEqual(shots[0], {sentence: 0, id: 'lib-a', n: 2, start: 2, seconds: 3})
  assert.ok(shots.every(s => ['lib-a', 'img-1'].includes(s.id)))
  // 视频镜头不超出片段；图片一个镜头最多 5 秒
  for (const s of shots) {
    const g = s.id === 'lib-a' ? materials[0].segments.find(x => x.n === s.n) : null
    if (g) assert.ok(s.start >= g.start && s.start + s.seconds <= g.end + 0.011)
    else assert.ok(s.seconds <= 5)
  }
  // 片段够用时同一条里不重复：前两句用到的片段不会再被挑
  const first = new Set(shots.filter(s => s.sentence <= 1).map(s => s.id + '#' + s.n))
  assert.equal(first.size, shots.filter(s => s.sentence <= 1).length)
})

test('配画面：模型挑了已用过的片段而还有没用过的，就换没用过的；全用完才重复', () => {
  const many = [{id: 'v', name: 'v.mp4', segments: Array.from({length: 6}, (_, i) => ({n: i + 1, start: i * 3, end: i * 3 + 3, text: ''}))}]
  const {index} = segmentIndex(many)
  const {shots} = buildShots(index, [2, 2, 2], [{sentence: 0, ids: ['M1#1']}, {sentence: 1, ids: ['M1#1']}, {sentence: 2, ids: ['M1#1']}])
  assert.equal(new Set(shots.map(s => s.n)).size, 3)
  const few = buildShots(segmentIndex([{id: 'v', segments: [{n: 1, start: 0, end: 3}]}]).index, [2, 2], [])
  assert.deepEqual(few.shots.map(s => s.n), [1, 1])
  assert.equal(parsePicks('想一想\n【镜头】\n句1｜M1#2 M1#3\n- 句2: M2#1\n【完】').length, 2)
  assert.throws(() => buildShots(new Map(), [2]), /没有可用的画面/)
})

async function fakeWriter(reply) {
  const seen = []
  const server = createServer(async (req, res) => {
    let body = ''
    for await (const c of req) body += c
    seen.push(JSON.parse(body))
    const out = reply(seen.at(-1))
    if (out === null) { res.writeHead(500, {'Content-Type': 'application/json'}); res.end('{"error":{"message":"坏了"}}'); return }
    res.writeHead(200, {'Content-Type': 'application/json'})
    res.end(JSON.stringify({choices: [{message: {content: out}}]}))
  })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  return {server, seen, base: `http://127.0.0.1:${server.address().port}`}
}
async function call(path, body) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))])
  let status = 0, out = ''
  const res = {writableFinished: false, once() {}, writeHead(s) { status = s }, end(x) { out = x; this.writableFinished = true }}
  await handleMarketing(req, res, new URL('http://x/api/marketing/' + path))
  return {status, data: JSON.parse(out)}
}

test('接口：写文案按时长要字数、每条一个角度，回复经过清理和事实检查', async () => {
  const w = await fakeWriter(() => '【文案1】\n标题：周报不再熬夜\n角度：痛点\n正文：1. 你是不是也觉得每天写周报特别累？泰途AI帮你一句话交办，任务自动拆好。荣获年度大奖！进度随时看得见，老板一眼就懂。现在就来试试吧！\n【文案2】\n标题：太短\n角度：场景\n正文：好用。\n【完】')
  const old = {...process.env}
  process.env.FRAME_WRITER_BASE = w.base
  process.env.FRAME_WRITER_TOKEN = 'x'
  try {
    const r = await call('scripts', {product: '泰途AI', points: '一句话交办，任务自动拆好', duration: 15, count: 2})
    assert.equal(r.status, 200)
    assert.equal(r.data.scripts.length, 1, '太短的那条不要')
    const s = r.data.scripts[0]
    assert.equal(s.angle, '痛点')
    assert.ok(!/大奖|^1\./.test(s.text))
    assert.deepEqual(s.sentences, splitSentences(s.text))
    const sent = w.seen.at(-1).messages
    assert.match(sent[0].content, /约 68 字/)
    assert.match(sent[0].content, /15 秒口播/)
    assert.match(sent[1].content, /文案1：痛点[\s\S]*文案2：场景/)
    assert.match(sent[1].content, /优惠活动：无/)
    assert.equal((await call('scripts', {product: '', points: 'x'})).status, 400)
  } finally {
    process.env = old
    w.server.close()
  }
})

test('接口：配画面校验模型的编号；模型不可用时按顺序配，照样返回', async () => {
  let broken = false
  const w = await fakeWriter(() => broken ? null : '【镜头】\n句1｜M1#3 M7#1\n句2｜M2#1\n【完】')
  const old = {...process.env}
  process.env.FRAME_WRITER_BASE = w.base
  process.env.FRAME_WRITER_TOKEN = 'x'
  try {
    const body = {script: {sentences: ['每天写周报特别累？', '一句话交办，任务自动拆好。', '现在就来试试吧！']}, materials, seconds: [2.5, 4, 2.2]}
    const r = await call('plan', body)
    assert.equal(r.status, 200)
    assert.equal(r.data.dropped, 1)
    assert.equal(r.data.shots[0].id, 'lib-a')
    assert.equal(r.data.shots[0].n, 3)
    assert.equal(r.data.shots.find(s => s.sentence === 1).id, 'img-1')
    for (const [i, x] of body.seconds.entries()) assert.equal(sum(r.data.shots.filter(s => s.sentence === i).map(s => s.seconds)), x)
    assert.match(w.seen.at(-1).messages[1].content, /句2（约 4 秒）：一句话交办/)
    broken = true
    const f = await call('plan', body)
    assert.equal(f.status, 200)
    assert.match(f.data.note, /按素材顺序/)
    assert.equal(sum(f.data.shots.map(s => s.seconds)), sum(body.seconds))
    // 没给每句秒数：按语速估
    const e = await call('plan', {script: body.script, materials})
    assert.deepEqual(e.data.seconds, body.script.sentences.map(estimateSeconds))
    assert.equal((await call('plan', {script: {sentences: []}, materials})).status, 400)
    assert.equal((await call('plan', {script: body.script, materials: []})).status, 400)
  } finally {
    process.env = old
    w.server.close()
  }
})
