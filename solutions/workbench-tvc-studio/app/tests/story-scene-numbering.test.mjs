import assert from 'node:assert/strict'
import test from 'node:test'
import {numberStoryScript} from '../public/story-numbering.mjs'
import {checkSceneEvidence,sceneReviewExcerpts} from '../services/story-review.mjs'

test('indexed and quoted scene evidence refer to the same shots before and after numbering',()=>{
  const script='石砌窗台，晨光落在杯沿。切至玻璃拱廊，拱门的倒影映在杯壁。\n旁白：“远处传来港口的汽笛。”'
  const output=numberStoryScript(script)
  const excerpts=sceneReviewExcerpts(script)
  assert.deepEqual(excerpts,sceneReviewExcerpts(output))
  assert.deepEqual(excerpts.map(row=>row.id),['1-1','1-2','2-1','2-2'])
  assert.ok(!excerpts.some(row=>row.text.includes('港口')))
  const indexed={spaceId:'2-1',relationId:'2-2'}
  const evidence=checkSceneEvidence(indexed,script)
  assert.equal(evidence.relationQuote,'拱门的倒影映在杯壁')
  assert.deepEqual(checkSceneEvidence(evidence,output),evidence)
  assert.deepEqual(checkSceneEvidence(indexed,output),evidence)
  for(const text of [script,output]){
    assert.throws(()=>checkSceneEvidence({spaceId:'1-1',relationId:'2-2'},text))
    assert.throws(()=>checkSceneEvidence({spaceQuote:'石砌窗台',relationQuote:evidence.relationQuote},text))
  }
})

test('a cited legacy heading is verified against the source before its clean quote is published',()=>{
  const script='【镜头三】玻璃拱廊，窗影落在杯沿。\n【镜头八】石砌窗台，水珠沿着斜面滴落。'
  const clean={kind:'space',spaceQuote:'石砌窗台',relationQuote:'水珠沿着斜面滴落'}
  assert.deepEqual(checkSceneEvidence({...clean,spaceQuote:'【镜头八】石砌窗台'},script),clean)
  assert.deepEqual(checkSceneEvidence(clean,numberStoryScript(script)),clean)
  assert.throws(()=>checkSceneEvidence({...clean,spaceQuote:'【镜头三】石砌窗台'},script))
})

test('the focused reviewer uses the published shot number when the brief specifies a continuous take',()=>{
  const script='镜头掠过石砌窗台。\n\n窗棂的倒影映在杯壁。'
  const brief='全片一镜到底。'
  const output=numberStoryScript(script,brief)
  const evidence={kind:'space',spaceQuote:'镜头掠过石砌窗台',relationQuote:'窗棂的倒影映在杯壁'}
  assert.deepEqual(sceneReviewExcerpts(script,brief),[
    {id:'1-1',text:evidence.spaceQuote},{id:'1-2',text:evidence.relationQuote},
  ])
  assert.deepEqual(checkSceneEvidence({spaceId:'1-1',relationId:'1-2'},script,brief),evidence)
  assert.deepEqual(checkSceneEvidence(evidence,output,brief),evidence)
  assert.throws(()=>checkSceneEvidence(evidence,script))
})
