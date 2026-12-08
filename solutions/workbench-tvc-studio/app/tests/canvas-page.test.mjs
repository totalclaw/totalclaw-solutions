import test from 'node:test'
import assert from 'node:assert/strict'
import {snapshot, snapSig, createHistory, layerRanks, arrangeNodes, copySelection, pasteClip, pushResult} from '../public/canvas-page.mjs'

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

test('arrange spaces columns by widest node and stacks rows in current order', () => {
  const nodes = [{id: 'a', x: 50, y: 300}, {id: 'b', x: 10, y: 20}, {id: 'c', x: 900, y: 0}]
  const pos = arrangeNodes(nodes, [{from: 'a', to: 'c'}], n => ({w: n.id === 'c' ? 320 : 280, h: 100}))
  assert.deepEqual(pos.get('b'), {x: 10, y: 0})
  assert.deepEqual(pos.get('a'), {x: 10, y: 140})
  assert.deepEqual(pos.get('c'), {x: 430, y: 0})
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
