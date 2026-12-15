import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {videoFrames} from '../public/canvas-page.mjs'
const {seedanceImages} = createRequire(import.meta.url)('../../src/main/media-gateway.cjs')

const A = 'data:image/png;base64,AA', B = 'https://x/b.png', C = 'https://x/c.png'

test('Seedance 图片输入：首帧、首尾帧、参考图（最多 4 张，不和首帧混用）', () => {
  assert.deepEqual(seedanceImages({imageUrl: A}).map(x => x.role), ['first_frame'])
  assert.deepEqual(seedanceImages({imageUrl: A, endImageUrl: B}).map(x => x.role), ['first_frame', 'last_frame'])
  assert.deepEqual(seedanceImages({imageUrl: A, refImageUrls: [B]}).map(x => x.role), ['first_frame'])
  assert.deepEqual(seedanceImages({refImageUrls: [A, B, C, B, C]}).map(x => x.role), Array(4).fill('reference_image'))
  assert.deepEqual(seedanceImages({imageUrl: 'http://insecure', endImageUrl: B}), [])
})

test('视频节点怎么用连进来的图：首尾帧模式取前两张；参考图模式全部当参考', () => {
  const imgs = [{id: 'a', ref: A}, {id: 'b', ref: B}, {id: 'c', ref: C}]
  assert.deepEqual(videoFrames(imgs.slice(0, 1), 'frames'), {body: {imageUrl: A}, roles: {a: '首帧'}, unused: 0})
  assert.deepEqual(videoFrames(imgs, 'frames'), {body: {imageUrl: A, endImageUrl: B}, roles: {a: '首帧', b: '尾帧', c: ''}, unused: 1})
  assert.deepEqual(videoFrames(imgs, 'refs'), {body: {refImageUrls: [A, B, C]}, roles: {a: '参考 1', b: '参考 2', c: '参考 3'}, unused: 0})
  assert.deepEqual(videoFrames([], 'frames'), {body: {}, roles: {}, unused: 0})
})

test('@ 资产：按名字认，长名字优先；光标前的 @关键字', async () => {
  const {mentionedAssets, atQuery} = await import('../public/canvas-page.mjs')
  const assets = [{name: '女主'}, {name: '女主角'}, {name: '咖啡杯'}, {name: ''}]
  assert.deepEqual(mentionedAssets('@女主角 端起 @咖啡杯', assets).map(a => a.name), ['女主角', '咖啡杯'])
  assert.deepEqual(mentionedAssets('@女主 微笑', assets).map(a => a.name), ['女主'])
  assert.deepEqual(mentionedAssets('没有引用', assets), [])
  assert.equal(atQuery('镜头里 @咖', 6), '咖')
  assert.equal(atQuery('镜头里 @', 5), '')
  assert.equal(atQuery('邮箱 a@b 后面 ', 9), null)
  assert.equal(atQuery('没有', 2), null)
})

test('画布：@ 资产进参考图；存为资产；@ 了资产的视频默认参考图模式；停止生成；尾帧续拍', () => {
  const page = readFileSync(new URL('../public/canvas-page.mjs', import.meta.url), 'utf8')
  assert.match(page, /mentionedAssets\(text,allAssets\(\)\)\.map\(a=>\(\{id:'@'\+a\.key/)
  assert.match(page, /const modeOf=node=>node\.frameMode\|\|\(frameItems\(node\)\.some\(x=>x\.id\.startsWith\('@'\)\)\?'refs':'frames'\)/)
  assert.match(page, /if\(act==='saveAsset'&&node\)\{saveAsset\(node\);return\}/)
  assert.match(page, /const r=await api\('\/api\/media-generate',body,ctrl\.signal\)/)
  assert.match(page, /catch\(err\)\{if\(!ctrl\.signal\.aborted\)finishRun/)
  assert.match(page, /const frame=await grabFrame\(node,'last'\);if\(!frame\)return[\s\S]{0,200}connect\(frame\.id,next\.id\)/)
  const studio = readFileSync(new URL('../public/studio.mjs', import.meta.url), 'utf8')
  assert.match(studio, /projectAssets:async id=>/)
})

test('分组框包住组里节点；只整理选中的节点，整体留在原来的位置', async () => {
  const {groupBox, arrangeSelection} = await import('../public/canvas-page.mjs')
  assert.deepEqual(groupBox([{x: 100, y: 200, w: 280, h: 200}, {x: 500, y: 260, w: 300, h: 400}], 20, 34), {x: 80, y: 146, w: 740, h: 534})
  assert.equal(groupBox([]), null)
  const nodes = [{id: 'a', type: 'text', x: 900, y: 500}, {id: 'b', type: 'image', x: 300, y: 900}, {id: 'c', type: 'video', x: 600, y: 300}, {id: 'z', type: 'text', x: 0, y: 0}]
  const edges = [{from: 'a', to: 'b'}, {from: 'b', to: 'c'}, {from: 'z', to: 'b'}]
  const size = n => ({w: 300, h: 200})
  const pos = arrangeSelection(nodes, edges, size, ['a', 'b', 'c'])
  assert.deepEqual([...pos.keys()].sort(), ['a', 'b', 'c'])
  assert.ok(pos.get('a').x < pos.get('b').x && pos.get('b').x < pos.get('c').x, '按连线从左到右')
  assert.equal(Math.min(...[...pos.values()].map(p => p.x)), 300)
  assert.equal(Math.min(...[...pos.values()].map(p => p.y)), 300)
  assert.equal(arrangeSelection(nodes, edges, size, ['a']).size, 0)
})

test('连线、删线后重画节点（参考图用途的标注跟着变）', () => {
  const page = readFileSync(new URL('../public/canvas-page.mjs', import.meta.url), 'utf8')
  assert.match(page, /if\(target\)\{connect\(from\.id,target\.dataset\.node\);render\(\);return\}/)
  assert.match(page, /cv\.edges=cv\.edges\.filter\(x=>x\.id!==selectedEdge\);selectedEdge='';save\(\);render\(\);/)
})

test('生成中：不显示忙碌光标；节点内容不撑出节点；截帧等解码完、黑图不用', () => {
  const css = readFileSync(new URL('../public/studio.css', import.meta.url), 'utf8') + readFileSync(new URL('../public/canvas.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css, /button:disabled\{cursor:wait/)
  assert.match(css, /\.cv-node\{grid-template-columns:minmax\(0,1fr\)\}/)
  assert.match(css, /\.cv-run\{flex-wrap:wrap\}/)
  const page = readFileSync(new URL('../public/canvas-page.mjs', import.meta.url), 'utf8')
  assert.match(page, /if\(v\.readyState<2\)await new Promise/)
  assert.match(page, /if\(isBlankFrame\(c\)\)throw new Error/)
})

test('配音失败说清楚：旧客户端没按默认服务走 → 升级；fal 账号被锁 → 换默认服务', () => {
  const {ttsFailureMessage} = createRequire(import.meta.url)('../../src/main/media-gateway.cjs')
  const locked = {ok: false, provider: 'none', error: 'fal HTTP 403 POST https://fal.run/fal-ai/minimax/speech-02-hd：User is locked. Reason: Admin lock.'}
  const volc = {activeProvider: 'volcengine', providers: [{id: 'volcengine', label: '火山引擎 TTS'}, {id: 'fal', label: 'fal.ai'}]}
  assert.match(ttsFailureMessage(locked, volc), /客户端版本较旧[\s\S]*火山引擎 TTS[\s\S]*升级/)
  assert.match(ttsFailureMessage(locked, {activeProvider: 'fal', providers: []}), /fal 配音通道不可用[\s\S]*语音合成/)
  assert.match(ttsFailureMessage(locked, null), /fal 配音通道不可用/)
  assert.equal(ttsFailureMessage({ok: false, error: '火山 TTS 超时'}, volc), '火山 TTS 超时')
})

test('模型配置：宿主给的服务清单没有地区标注（旧版企业助手）时提示升级', () => {
  const src = readFileSync(new URL('../public/tool-pages.mjs', import.meta.url), 'utf8')
  assert.match(src, /const oldHost=md\.kinds\.length&&!md\.kinds\.some\(regional\)\?/)
})
