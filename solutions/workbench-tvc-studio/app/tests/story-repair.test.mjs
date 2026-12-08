import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeStoryRepair} from '../services/story-repair.mjs'

const stories=[
  {title:'窗台',angle:'窗边的水杯',script:'晨光落下。'},
  {title:'雨滴',angle:'雨里的玻璃',script:'细雨落下。'}
]
const candidate={stories}
const path=['stories',1,'script']
const text='细雨落进杯中。'
const revised={...stories[1],script:text}
const expected={stories:[stories[0],revised]}

test('updates only the requested story field from scoped replies and reordered full drafts',()=>{
  const full={stories:[{...revised,angle:'改写其他栏'},{...stories[0],script:'改写另一案'}]}
  for(const reply of [
    {replacement:text},{script:text},{replacement:{script:text}},full,{replacement:full},
    {...revised,id:'story-2'},
    {stories:[{...revised,id:'story-2',title:'新标题'},{id:'story-1',...stories[0]}]},
    {edit:{field:'script',from:'落下',to:'落进杯中'}},
    {replacement:{from:'落下',to:'落进杯中'}}
  ])assert.deepEqual(mergeStoryRepair(candidate,path,reply),expected)
  assert.equal(stories[1].script,'细雨落下。')
})

test('refuses ambiguous ownership, conflicting IDs, wrong fields and non-unique text edits',()=>{
  for(const reply of [
    {stories:[{script:'甲'},{script:'乙'}]},
    {replacement:{stories:[{...revised,id:'story-1'}]}},
    {stories:[{...revised,angle:stories[0].angle},stories[0]]},
    {stories:[revised,revised]},
    {id:'story-1',script:text},{id:'story-1',replacement:text},
    {path:['stories',0,'script'],replacement:text},
    {title:'别案',script:text},{replacement:{unknown:text}},
    {edit:{field:'title',from:'细雨',to:'晨光'}},
    {field:'title',edit:{from:'细雨',to:'晨光'}},
    {edit:{from:'别处原文',to:'新文'}}
  ])assert.throws(()=>mergeStoryRepair(candidate,path,reply),/replacement/)
  assert.throws(()=>mergeStoryRepair({stories:[stories[0],{...revised,script:'雨中有雨'}]},path,
    {edit:{from:'雨',to:'雾'}}),/replacement/)
})

test('changes a renamed story by exact unchanged copy and honors the owner in keyed review replies',()=>{
  const changedTitle='杯中雨'
  const result=mergeStoryRepair(candidate,['stories',1,'title'],{stories:[{...stories[1],title:changedTitle},stories[0]]})
  assert.deepEqual(result.stories.map(s=>s.title),[stories[0].title,changedTitle])
  const review={checks:{'story-2':{type:'briefConflict',correction:stories[1]}}}
  const correction=['checks','story-2','correction','script']
  assert.deepEqual(mergeStoryRepair(review,correction,{id:'story-2',correction:revised}),
    {checks:{'story-2':{type:'briefConflict',correction:revised}}})
  assert.throws(()=>mergeStoryRepair(review,correction,{checks:{'story-2':{id:'story-1',correction:revised}}}),/replacement/)
  assert.throws(()=>mergeStoryRepair(review,correction,{storyId:'story-2',correction:{...revised,id:'story-1'}}),/replacement/)
})

test('retains root, row, and named section replacement contracts',()=>{
  assert.deepEqual(mergeStoryRepair(undefined,[],candidate),candidate)
  assert.deepEqual(mergeStoryRepair(undefined,[],{replacement:candidate}),candidate)
  assert.deepEqual(mergeStoryRepair(candidate,[],{replacement:candidate}),candidate)
  assert.deepEqual(mergeStoryRepair({stories:[stories[0]]},['stories',1],{replacement:revised}),expected)
  const sections={sections:{开场:'晨光落下。',发展:'细雨落下。'}}
  for(const reply of [{发展:text},{replacement:{sections:{开场:'另一稿',发展:text}}}]){
    assert.deepEqual(mergeStoryRepair(sections,['sections','发展'],reply),{sections:{开场:'晨光落下。',发展:text}})
  }
})
