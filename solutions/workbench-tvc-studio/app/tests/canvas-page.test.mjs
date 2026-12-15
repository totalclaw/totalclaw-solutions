import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {snapshot, snapSig, createHistory, layerRanks, arrangeNodes, copySelection, pasteClip, pushResult, refSource,FIRST_FRAME_RULE,findFreeSpot, untangleNodes} from '../public/canvas-page.mjs'

const big = 'data:image/png;base64,' + 'A'.repeat(200000)
const canvas = () => ({
  nodes: [
    {id: 'a', type: 'text', x: 0, y: 0, prompt: 'hi'},
    {id: 'b', type: 'image', x: 400, y: 0, prompt: '', src: big, history: [{src: big, url: '', lib: '', model: 'm'}]},
  ],
  edges: [{id: 'e1', from: 'a', to: 'b'}],
  view: {x: 5, y: 5, z: 1},
})

test('snapshots are shallow copies that share big strings and skip the view', () => {
  const cv = canvas(), s = snapshot(cv)
  assert.equal(s.view, undefined)
  assert.notEqual(s.nodes[1], cv.nodes[1])
  assert.notEqual(s.nodes[1].history, cv.nodes[1].history)
  assert.equal(s.nodes[1].src, cv.nodes[1].src)
  cv.nodes[1].x = 999
  assert.equal(s.nodes[1].x, 400)
})

test('signature ignores transient fields and abbreviates long strings', () => {
  const cv = canvas(), a = snapSig(snapshot(cv))
  assert.ok(a.length < 2000)
  cv.nodes[1].status = 'running'; cv.nodes[1].error = 'x'; cv.nodes[1].libtv = {id: 'r'}
  assert.equal(snapSig(snapshot(cv)), a)
  // 另一张同样长度的图（内容处处不同）
  cv.nodes[1].src = 'data:image/png;base64,' + 'AB'.repeat(100000)
  assert.notEqual(snapSig(snapshot(cv)), a)
})

test('history commits only real changes, caps steps and clears redo on a new commit', () => {
  const h = createHistory(3), cv = canvas()
  h.reset(snapshot(cv))
  assert.equal(h.commit(snapshot(cv)), false)
  for (let i = 1; i <= 5; i++) { cv.nodes[0].x = i; assert.equal(h.commit(snapshot(cv)), true) }
  let n = 0
  while (h.undo()) n++
  assert.equal(n, 3)
  assert.equal(h.canRedo(), true)
  assert.equal(h.redo().nodes[0].x, 3)
  cv.nodes[0].x = 42; h.commit(snapshot(cv))
  assert.equal(h.canRedo(), false)
  assert.equal(h.undo().nodes[0].x, 3)
})

test('layering uses the longest path and survives cycles', () => {
  const nodes = ['a', 'b', 'c', 'd'].map((id, i) => ({id, x: 0, y: i * 10}))
  const r = layerRanks(nodes, [{from: 'a', to: 'b'}, {from: 'b', to: 'c'}, {from: 'a', to: 'c'}])
  assert.deepEqual([r.get('a'), r.get('b'), r.get('c'), r.get('d')], [0, 1, 2, 0])
  const cyc = layerRanks(nodes.slice(0, 3), [{from: 'a', to: 'b'}, {from: 'b', to: 'c'}, {from: 'c', to: 'a'}])
  assert.equal(cyc.size, 3)
  assert.ok([...cyc.values()].every(Number.isFinite))
})

test('整理：连着的节点一组一行、从左到右；不相连的另起一行，不交叉', () => {
  const nodes = [{id: 'a', x: 50, y: 300}, {id: 'b', x: 10, y: 20}, {id: 'c', x: 900, y: 0}]
  const pos = arrangeNodes(nodes, [{from: 'a', to: 'c'}], n => ({w: n.id === 'c' ? 320 : 280, h: 100}))
  // a→c 这一组最靠上（c 在 y=0），排第一行：a 在左、c 在右，同一高度
  assert.deepEqual(pos.get('a'), {x: 10, y: 0})
  assert.deepEqual(pos.get('c'), {x: 430, y: 0})
  // 单独的 b 另起一行
  assert.deepEqual(pos.get('b'), {x: 10, y: 180})
})

test('整理：三条链各占一行，下游和上游对齐，两个上游的取中间', () => {
  const size = n => ({w: 300, h: n.h || 200})
  const nodes = [
    {id: 'p', x: 486, y: 317, h: 270}, {id: 't1', x: 133, y: 231}, {id: 'i1', x: 838, y: 219, h: 500},
    {id: 't2', x: 81, y: 505}, {id: 'i2', x: 1053, y: 304, h: 500},
    {id: 't3', x: 375, y: 840}, {id: 'i3', x: 745, y: 840, h: 340},
  ]
  const edges = [{from: 't1', to: 'i1'}, {from: 'p', to: 'i1'}, {from: 't2', to: 'i2'}, {from: 't3', to: 'i3'}]
  const pos = arrangeNodes(nodes, edges, size)
  // 第一行：t1、p 在第一列上下叠，i1 在第二列，高度取两个上游的平均
  assert.equal(pos.get('t1').x, pos.get('p').x)
  assert.equal(pos.get('i1').x, pos.get('t1').x + 420)
  assert.equal(pos.get('i1').y, Math.round((pos.get('t1').y + pos.get('p').y) / 2))
  // 每条链的下游都在上游右边、同一行；行与行不重叠
  for (const [a, b] of [['t2', 'i2'], ['t3', 'i3']]) { assert.equal(pos.get(b).x, pos.get(a).x + 420); assert.equal(pos.get(b).y, pos.get(a).y) }
  assert.ok(pos.get('t2').y >= pos.get('i1').y + 500 + 80)
  assert.ok(pos.get('t3').y >= pos.get('i2').y + 500 + 80)
})

test('copy and paste keep inner edges, renumber and strip run state', () => {
  const cv = canvas()
  cv.nodes.push({id: 'c', type: 'video', x: 0, y: 500})
  cv.edges.push({id: 'e2', from: 'b', to: 'c'})
  cv.nodes[1].status = 'running'; cv.nodes[1].libtv = {id: 'r'}; cv.nodes[1].error = 'x'
  const clip = copySelection(cv, new Set(['a', 'b']))
  assert.equal(clip.nodes.length, 2)
  assert.deepEqual(clip.edges.map(x => x.id), ['e1'])
  let k = 0
  const p = pasteClip(clip, 40, () => 'n' + ++k)
  assert.ok(p.nodes.every(n => !['a', 'b'].includes(n.id)))
  assert.equal(p.nodes[1].x, 440)
  assert.equal(p.nodes[1].status, undefined)
  assert.equal(p.nodes[1].libtv, undefined)
  assert.equal(p.nodes[1].error, undefined)
  assert.deepEqual([p.edges[0].from, p.edges[0].to], [p.nodes[0].id, p.nodes[1].id])
  assert.equal(cv.nodes[1].status, 'running')
})

test('results history seeds the old result, keeps the last 8 and sets the current one', () => {
  const n = {src: 'old', url: 'https://x', model: 'm0'}
  pushResult(n, {src: 's1', model: 'm1'})
  assert.equal(n.history.length, 2)
  assert.deepEqual(n.history[0], {src: 'old', url: 'https://x', lib: '', model: 'm0'})
  assert.equal(n.src, 's1'); assert.equal(n.url, '')
  for (let i = 2; i <= 10; i++) pushResult(n, {lib: 'v' + i, model: 'LibTV'})
  assert.equal(n.history.length, 8)
  assert.equal(n.lib, 'v10'); assert.equal(n.src, '')
})

test('新节点找空位：压到已有节点就挪到它下面，不叠在一起', ()=>{
  const rects=[{x:0,y:0,w:300,h:400},{x:0,y:440,w:300,h:200}]
  // 正好压在第一个上：挪到两个都避开的位置
  assert.deepEqual(findFreeSpot(rects,{x:100,y:100,w:280,h:200}),{x:100,y:672,w:280,h:200})
  // 本来就空：原地不动
  assert.deepEqual(findFreeSpot(rects,{x:400,y:0,w:280,h:200}),{x:400,y:0,w:280,h:200})
  // 只隔 10px 也算挤：留出间距
  assert.equal(findFreeSpot([{x:0,y:0,w:100,h:100}],{x:105,y:0,w:100,h:100}).y,132)
})

test('画布：所有新建节点都会避开已有节点；结果能放大预览和下载；生成的视频写明在素材库', ()=>{
  const s=readFileSync(new URL('../public/canvas-page.mjs',import.meta.url),'utf8')
  assert.match(s,/if\(place\)\{const f=findFreeSpot/)
  assert.match(s,/const bx=row\.x\+COL_W,cx=row\.x\+2\*COL_W/)
  assert.match(s,/if\(untangleNodes\([^\n]*\.length\)arrange\(\)/)
  assert.match(s,/btn\('preview','search','放大预览'\)/)
  assert.match(s,/btn\('download','download','下载'\)/)
  assert.match(s,/已存进素材库，左侧「素材库」里也能找到/)
})

test('打开画布时只分开真正叠在一起的节点，其它不动', ()=>{
  const boxes=[
    {id:'a',x:838,y:219,w:300,h:504},{id:'b',x:1053,y:304,w:300,h:504},   // 叠在一起
    {id:'c',x:133,y:231,w:280,h:190},{id:'d',x:486,y:317,w:300,h:269},   // 各自分开
  ]
  const moved=untangleNodes(boxes)
  assert.deepEqual(moved.map(m=>m.id),['b'])
  assert.ok(moved[0].y>=219+504+32,'挪到上面那个的下方')
  assert.deepEqual(untangleNodes([{id:'x',x:0,y:0,w:100,h:100},{id:'y',x:200,y:0,w:100,h:100}]),[])
})

test('下载文件名不重复扩展名；视频预览竖屏也完整放进窗口', ()=>{
  const s=readFileSync(new URL('../public/canvas-page.mjs',import.meta.url),'utf8')
  assert.match(s,/const fileBase=n=>String\(n\.title[^\n]*\.replace\(\/\\\.\(mp4\|/)
  const css=readFileSync(new URL('../public/studio.css',import.meta.url),'utf8')
  assert.match(css,/\.video-viewer \.video-viewport video\{position:absolute;inset:0;width:100%;height:100%;object-fit:contain/)
})

test('输入框发送建一整条「文本 → 画面 → 视频」，视频在最后、沿用文字、画面没出图先拦下', ()=>{
  const s=readFileSync(new URL('../public/canvas-page.mjs',import.meta.url),'utf8')
  assert.match(s,/connect\(a\.id,b\.id\);connect\(b\.id,v\.id\)/)
  assert.match(s,/addNode\('image',[^\n]*ratio:'16:9'[^\n]*\n[^\n]*addNode\('video',[^\n]*ratio:'16:9'/)
  assert.match(s,/沿用上游画面 \/ 视频节点的文字/)
  assert.match(s,/请先生成左边的「画面」，视频会用它做首帧。/)
})

test('画布跟着项目走：从技能先建项目，画布按项目读写、存在项目文件夹里', ()=>{
  const studio=readFileSync(new URL('../public/studio.mjs',import.meta.url),'utf8')
  assert.match(studio,/useSkill:skill=>void newWorkDialog\('canvas',skill\)/)
  assert.match(studio,/if\(tool==='canvas'\)project\.canvas=true[\s\S]{0,200}await openWork\(tool,project,skill\)/)
  assert.match(studio,/if\(tool==='canvas'\)\{await flushDraft\(\);await canvasPage\.show\(skill,\{project:\{id:project\.id,/)
  const page=readFileSync(new URL('../public/canvas-page.mjs',import.meta.url),'utf8')
  assert.match(page,/api\('\/api\/canvas\/load'\+projectQuery\(\)\)/)
  assert.match(page,/api\('\/api\/canvas\/save'\+projectQuery\(\),\{canvas:cv\}\)/)
  // 换项目前先把上一个项目的画布存好
  assert.match(page,/flushSave\(\)\n\s*project=\{id:String\(target\.id\)/)
  const server=readFileSync(new URL('../local/server.mjs',import.meta.url),'utf8')
  assert.match(server,/!pid\|\|pid==='default'\?join\(work,'画布','canvas\.json'\)[\s\S]{0,120}folders\.ensure\(pid,pname\),'画布\.json'\)/)
  const projects=readFileSync(new URL('../public/projects-page.mjs',import.meta.url),'utf8')
  assert.match(projects,/data-dw="openCanvas"/)
})

test('参考图：有 https 地址用地址，自有模型 / 导入的图只有内嵌数据时用内嵌数据（不再悄悄丢掉首帧）', ()=>{
  assert.equal(refSource({url:'https://x/a.png',src:'data:image/png;base64,AA'}),'https://x/a.png')
  assert.equal(refSource({url:'',src:'data:image/png;base64,AA'}),'data:image/png;base64,AA')
  assert.equal(refSource({url:'http://insecure/a.png',src:''}),'')
  assert.equal(refSource({}),'')
  const page=readFileSync(new URL('../public/canvas-page.mjs',import.meta.url),'utf8')
  assert.match(page,/upstream\(node\)\.filter\(n=>n\.type==='image'\)\.map\(n=>\(\{id:n\.id,src:n\.src\|\|n\.url\|\|'',ref:refSource\(n\)\}\)\)/)
  assert.match(page,/\.\.\.\(type==='video'\?frames:refUrls\.length\?\{refImageUrls:refUrls\}:\{\}\)/)
  assert.match(page,/const refUrls=await Promise\.all\(refs\.map\(shrinkRef\)\)/)
  // 连着视频的图片是首帧：要一整幅画面
  assert.match(page,/node\.type==='image'&&downstream\(node\)\.some\(n=>n\.type==='video'&&modeOf\(n\)!=='refs'\)\?asked\+'\\n\\n'\+FIRST_FRAME_RULE/)
  assert.match(FIRST_FRAME_RULE,/不要多格拼图/)
})
