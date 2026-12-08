import test from 'node:test'
import assert from 'node:assert/strict'
import {locateStillEvidence} from '../services/writer.mjs'
import {samePromptText} from '../local/libtv.mjs'

const still='清晨的酒店房间，床尾放着打开的深灰色硬壳行李箱。一只男士的手从右侧伸入画面，抓起一台银灰色圆柱形便携咖啡机，机身外壳为纵向拉丝铝合金。'

test('evidence 逐字对上原文时原样使用', () => {
  assert.equal(locateStillEvidence(still,'抓起一台银灰色圆柱形便携咖啡机','便携咖啡机'),'抓起一台银灰色圆柱形便携咖啡机')
})

test('把相邻短语拼起来的 evidence 找回原文里最长的那一段', () => {
  assert.equal(locateStillEvidence(still,'酒店房间，床尾行李箱旁清晨','行李箱'),'酒店房间')
  assert.equal(locateStillEvidence(still,'银灰色圆柱形便携咖啡机机身外壳为拉丝铝合金','便携咖啡机'),'银灰色圆柱形便携咖啡机')
})

test('完全对不上原文的 evidence 原样退回（照旧判为没摘录）', () => {
  assert.equal(locateStillEvidence(still,'桌上放着一部智能手机','手机'),'桌上放着一部智能手机')
})

test('画布提示词只差首尾空白、换行符或全角空格时视为一致', () => {
  assert.ok(samePromptText('资产图锚定：\n{{Image 1}} 男士\n镜头推近','  资产图锚定：\r\n{{Image 1}}　男士 \n镜头推近\n'))
  assert.ok(!samePromptText('镜头推近','镜头拉远'))
})

test('画布把 {{Mixed n}} 改写成 {{Node 节点号}}：按本镜素材顺序认作同一份提示词', async () => {
  const {nodeBoundPrompt} = await import('../local/libtv.mjs')
  const mixed=['i-UBwfoaPI2b','i-UNzDAfGhpM','a-NEC4mg0b8']
  const ours='角色 白衬衫男士 的参考图是 {{Mixed 1}}\n场景 酒店房间 的参考图是 {{Mixed 2}}\n旁白音色 {{Mixed 3}}'
  const stored='角色 白衬衫男士 的参考图是 {{Node i-UBwfoaPI2b}}\n场景 酒店房间 的参考图是 {{Node i-UNzDAfGhpM}}\n旁白音色 {{Node a-NEC4mg0b8}}'
  assert.equal(nodeBoundPrompt(ours,mixed),stored)
  assert.ok(samePromptText(nodeBoundPrompt(ours,mixed),stored+'\n'))
})

test('提交混合视频时把 {{Node 节点号}} 按 mixedList 位置换回 {{Mixed n}}', async () => {
  const {mixedVideoRequest} = await import('../local/magi-video.mjs')
  const params={prompt:'人物 {{Node i-b}} 在 {{Node i-a}}，旁白 {{Node a-v}}',
    imageList:[{nodeId:'i-a',url:'https://x.test/i-a.png'},{nodeId:'i-b',url:'https://x.test/i-b.png'}],
    audioList:[{nodeId:'a-v',url:'https://x.test/a-v.wav',duration:3}],mixedListOrder:['i-b','i-a','a-v']}
  const run=async(args)=>({nodeKey:args[1],data:{url:'https://x.test/'+args[1]+(args[1]==='a-v'?'.wav':'.png')}})
  const body=await mixedVideoRequest({project:'p',node:'n',ratio:'9:16',duration:4,modelVendor:'v'},params,run,'r1')
  assert.equal(body.params.prompt,'人物 {{Mixed 1}} 在 {{Mixed 2}}，旁白 {{Mixed 3}}')
})
