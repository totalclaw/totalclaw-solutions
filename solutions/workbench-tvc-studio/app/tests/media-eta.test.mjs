import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultMediaEta,mediaEtaText,mediaPace} from '../public/eta-learning.mjs'

function memoryStorage(entries={}){
  const map=new Map(Object.entries(entries))
  return {map,getItem:key=>map.has(key)?map.get(key):null,setItem:(key,value)=>map.set(key,String(value)),removeItem:key=>map.delete(key)}
}
const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
// 每秒 tick 一次，直到 until 毫秒
function run(pace,state,from,until,items){
  let last
  for(state.now=from;state.now<=until;state.now+=1000)last=pace.tick(items())
  state.now-=1000
  return last
}

test('defaults: reference prep 120 s, MAGI-2 video 120 s + 20 s per second of footage',()=>{
  assert.equal(defaultMediaEta('prepare',5),120)
  assert.equal(defaultMediaEta('video',5),220)
  assert.equal(defaultMediaEta('video',10),320)
  const pace=mediaPace(memoryStorage())
  assert.equal(pace.estimate('prepare'),120)
  assert.equal(pace.estimate('video',10),320)
})

test('a busy card starts from the job start time and counts down',()=>{
  const state={now:1_000_000}
  const pace=mediaPace(memoryStorage(),{now:()=>state.now})
  const items=[{id:'s1',phase:'prepare',start:1_000_000-30_000,seconds:5},{id:'s2',phase:'done'},{id:'s3',phase:'video',start:1_000_000,seconds:10}]
  const out=pace.tick(items)
  assert.deepEqual([...out.keys()],['s1','s3'],'finished cards get no countdown')
  const s1=out.get('s1')
  assert.equal(s1.used,30)
  assert.equal(s1.left,90)
  assert.equal(s1.overdue,false)
  assert.ok(Math.abs(s1.share-.25)<1e-9)
  assert.deepEqual(mediaEtaText(s1,clock),['已用 {0} · 预计还需约 {1}','0:30','1:30'])
  assert.equal(out.get('s3').left,320)
  assert.equal(pace.tick([{id:'s1',phase:'prepare',start:-1}]).size,0,'no start time, no countdown')
})

test('overdue cards say they are still working instead of a negative countdown',()=>{
  const pace=mediaPace(memoryStorage(),{now:()=>1_000_000})
  const prep=pace.tick([{id:'a',phase:'prepare',start:1_000_000-200_000}]).get('a')
  assert.equal(prep.overdue,true)
  assert.deepEqual(mediaEtaText(prep,clock),['已用 {0} · 比预计慢，仍在处理','3:20'])
  const video=pace.tick([{id:'a',phase:'video',start:1_000_000-300_000,seconds:5}]).get('a')
  assert.deepEqual(mediaEtaText(video,clock),['已用 {0} · 比预计慢，仍在生成','5:00'])
  assert.ok(video.share<=.95)
})

test('clean runs teach both phases; video is learned per 5-second clip',()=>{
  const state={},storage=memoryStorage()
  const pace=mediaPace(storage,{now:()=>state.now})
  const t0=1_000_000
  run(pace,state,t0,t0+60_000,()=>[{id:'s',phase:'prepare',start:t0,seconds:10}])
  // 视频在 t0+60 秒提交，下一次 tick 看到的是生成段：准备段按提交时间学，60 秒（第一次学习直接存实际用时）
  const submitted=t0+60_000
  run(pace,state,t0+61_000,t0+61_000+160_000,()=>[{id:'s',phase:'video',start:submitted,seconds:10}])
  assert.equal(storage.getItem('frame-studio-media-seconds:prepare'),'60')
  state.now+=1000
  pace.tick([{id:'s',phase:'done'}])
  // 10 秒镜头用了 161+1 秒 → 折算成 5 秒镜头 = 162×220/320 ≈ 111 秒
  const used=(state.now-submitted)/1000*220/320
  assert.equal(storage.getItem('frame-studio-media-seconds:video'),String(Math.round(used)))
  assert.equal(pace.estimate('video',10),Math.round(used)*320/220)
  // 之后再学就和旧值加权平均
  const t1=state.now+1000
  run(pace,state,t1,t1+100_000,()=>[{id:'s2',phase:'prepare',start:t1}])
  state.now+=1000
  pace.tick([{id:'s2',phase:'video',start:state.now}])
  assert.equal(storage.getItem('frame-studio-media-seconds:prepare'),String(Math.round(60*.6+101*.4)))
})

test('failed, retried, restarted or slept-through runs teach nothing',()=>{
  const t0=1_000_000
  const cases={
    failed:[[{phase:'prepare',start:t0}],[{phase:'failed'}]],
    retried:[[{phase:'prepare',start:t0},{phase:'prepare',start:t0,retried:true}],[{phase:'video',start:t0+50_000}]],
    restarted:[[{phase:'prepare',start:t0},{phase:'prepare',start:t0+5_000}],[{phase:'video',start:t0+50_000}]],
    skipped:[[{phase:'prepare',start:t0}],[{phase:'done'}]],
    'already overdue when first seen':[[{phase:'video',start:t0-10*60_000,seconds:5}],[{phase:'done'}]],
    'card left the page':[[{phase:'prepare',start:t0}],[],[{phase:'video',start:t0+50_000}]],
  }
  for(const [name,steps] of Object.entries(cases)){
    const state={now:t0},storage=memoryStorage()
    const pace=mediaPace(storage,{now:()=>state.now})
    for(const step of steps)for(const item of step.length?step:[null]){
      pace.tick(item?[{id:'s',...item}]:[])
      state.now+=1000
    }
    assert.equal(storage.map.size,0,name)
  }
  // 页面休眠（两次 tick 间隔很久）也不学
  const state={now:t0},storage=memoryStorage()
  const pace=mediaPace(storage,{now:()=>state.now})
  pace.tick([{id:'s',phase:'prepare',start:t0}])
  state.now+=60_000
  pace.tick([{id:'s',phase:'prepare',start:t0}])
  state.now+=1000
  pace.tick([{id:'s',phase:'video',start:state.now}])
  assert.equal(storage.map.size,0,'slept')
})

test('stored values outside the range fall back to the defaults',()=>{
  const pace=mediaPace(memoryStorage({'frame-studio-media-seconds:prepare':'5','frame-studio-media-seconds:video':'99999'}))
  assert.equal(pace.estimate('prepare'),120)
  assert.equal(pace.estimate('video',5),220)
})
