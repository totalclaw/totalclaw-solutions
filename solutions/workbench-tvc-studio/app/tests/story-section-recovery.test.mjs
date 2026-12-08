import assert from 'node:assert/strict'
import test from 'node:test'
import {generateStories} from '../services/writer.mjs'
import {storyScript} from '../services/story-formats.mjs'

const steps=['产品极近特写','感官卖点','正面定格']
const beats={
  '产品极近特写':'杯把投下弯曲的影子。\n旁白：“顺着光，看见它的弧度。”',
  '感官卖点':'晨光沿釉面移动。\n旁白：“釉面，接住第一缕光。”',
  '正面定格':'热气从杯口升起。\n旁白：“给清晨留一口暖意。”'
}
const base={category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',angle:'沿着杯把的影子靠近釉面。',summary:'瓷杯在晨光里渐渐亮起。'}

function respond(value){
  return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
}
function write(t,broken,repair,review){
  const drafts=['窗影','晨光','余温'].map((title,i)=>({...base,title,beats:i===1?broken:beats}))
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.targets)return respond(review(input.targets))
    if(input.references)return respond({stories:drafts})
    if(!input.story)return respond({zh:'瓷杯',en:'cup',featuredSources:review?['瓷杯']:[]})
    assert.equal(input.story.title,'晨光')
    return respond(repair(input,messages))
  })
  return generateStories({apiKey:'test',brief:'拍一支瓷杯短片',duration:15,ratio:'9:16',platform:'抖音',waitForWriterRepair:async()=>{}})
}
function assertScripts(result){
  assert.deepEqual(result.stories.map(s=>s.title),['窗影','晨光','余温'])
  assert.deepEqual(result.stories.map(s=>s.script),Array(3).fill(storyScript({...base,beats})))
}

test('a stalled narration patch can finish the remaining beat after another beat was already repaired',async t=>{
  const broken={...beats,[steps[1]]:'晨光沿釉面移动。',[steps[2]]:'热气从杯口升起。'}
  let firstRepairs=0,stalledRepairs=0,singleWrites=0,reviews=0
  const result=await write(t,broken,(input,messages)=>{
    if(input.step){
      assert.equal(messages.length,2)
      assert.equal(input.step,steps[2])
      assert.equal(input.sections[steps[1]],beats[steps[1]])
      singleWrites++
      return {text:beats[steps[2]]}
    }
    const step=JSON.parse(messages.at(-1).content).path.at(-1)
    if(step===steps[1]){firstRepairs++;return {replacement:beats[steps[1]]}}
    assert.equal(step,steps[2])
    stalledRepairs++
    return {replacement:broken[step]}
  },targets=>{
    reviews++
    assert.deepEqual(targets.map(s=>s.id),['story-1','story-2','story-3'])
    assertScripts({stories:targets})
    return {checks:Object.fromEntries(targets.map(s=>[s.id,{type:'pass'}]))}
  })
  assertScripts(result)
  assert.equal(firstRepairs,1)
  assert.ok(stalledRepairs>0)
  assert.equal(singleWrites,1)
  assert.equal(reviews,1)
})

test('a stalled structural repair recovers the missing named beat and keeps both original neighbors',async t=>{
  const broken=Object.fromEntries([steps[0],steps[2]].map(step=>[step,beats[step]]))
  let singleWrites=0
  const result=await write(t,broken,input=>{
    if(input.step){
      assert.equal(input.step,steps[1])
      singleWrites++
      return {text:beats[steps[1]]}
    }
    return {sections:{...broken,[steps[0]]:'改写了正确的开场。'}}
  })
  assertScripts(result)
  assert.equal(singleWrites,1)
})

test('an unusable brand patch still removes the logo and enforces the original silent cast during recovery',async t=>{
  const broken={...beats,[steps[1]]:'晨光沿釉面移动。',[steps[2]]:beats[steps[2]]+'北岸 Logo 浮现。'}
  let singleWrites=0
  const result=await write(t,broken,(input,messages)=>{
    if(!input.step){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['sections',steps[2]])
      return {unrelated:true}
    }
    assert.equal(input.step,steps[1])
    singleWrites++
    return {text:singleWrites===1?'顾客说：“这层釉真好看。”':beats[steps[1]]}
  })
  assertScripts(result)
  assert.equal(singleWrites,2)
})

test('when two stages are missing, the second request keeps the first successful targeted patch',async t=>{
  const result=await write(t,[{step:steps[0],text:beats[steps[0]]}],(input,messages)=>{
    if(!input.step){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['sections',steps[1]])
      return {replacement:beats[steps[1]]}
    }
    assert.equal(input.step,steps[2])
    assert.equal(input.sections[steps[1]],beats[steps[1]])
    return {text:beats[steps[2]]}
  })
  assertScripts(result)
})

test('a model that keeps returning inaudible copy ends with a section-specific failure',async t=>{
  const broken={...beats,[steps[2]]:'热气从杯口升起。'}
  let singleWrites=0
  await assert.rejects(write(t,broken,input=>{
    if(input.step){singleWrites++;return {text:broken[steps[2]]}}
    return {replacement:broken[steps[2]]}
  }),error=>error.status===502&&error.publicMessage.includes('晨光')&&error.publicMessage.includes(steps[2]))
  assert.equal(singleWrites,1)
})
