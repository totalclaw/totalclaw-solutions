import test from 'node:test'
import assert from 'node:assert/strict'
import {applyReviews,reviewedShot} from '../public/video-prompts.mjs'
import {beginReview,continueReviews,reviewDestination,reviewRepairLimit} from '../public/review-continuation.mjs'
import {generationFailure} from '../public/story-progress.mjs'

const correction='分镜提示词复核仍需修正：原文修订位置不符'
const result=id=>({reviews:[{id,assetIds:[],prompt:'审核通过的提示词'}]})
function partialProject(){
  const shots=Array.from({length:7},(_,i)=>({id:String(i+1),title:'镜头'+(i+1),duration:4}))
  const project={stage:2,confirmed:false,shots,assets:[]}
  for(const shot of shots.slice(0,6))applyReviews(project,result(shot.id).reviews,shot.id)
  return project
}
const options={signal:new AbortController().signal,progress:()=>{},save:async()=>{},wait:async()=>{}}

test('a legacy partial review preserves six approved shots, repairs only the seventh and retains the destination across reload',async()=>{
  const p=partialProject(),approved=structuredClone(p.shots.slice(0,6))
  assert.equal(reviewDestination(p),3)
  const run=beginReview(p,3,true),calls=[]
  let checkpoint
  await continueReviews(p,run,{...options,save:async()=>{if(run.retryAt)checkpoint=structuredClone(p)},request:async(_,id,issue)=>{
    calls.push([id,issue])
    if(calls.length===1)throw generationFailure('reviewPrompts',{error:'本次提示词复核未能完成。',reviewIssue:correction},422)
    return result(id)
  }})
  assert.deepEqual(calls,[['7',''],['7',correction]])
  assert.deepEqual(p.shots.slice(0,6),approved)
  assert.ok(p.shots.every(shot=>reviewedShot(p,shot)))
  assert.equal(reviewDestination(checkpoint),3)
  const resumed=beginReview(checkpoint,3,false)
  assert.equal(resumed.resetSoundEdits,true)
  const restored=[]
  await continueReviews(checkpoint,resumed,{...options,request:async(_,id,issue)=>{restored.push([id,issue]);return result(id)}})
  assert.deepEqual(restored,[['7',correction]])
})

test('the pending audio-to-video transition remains distinct from reviewing the audio page',()=>{
  const p=partialProject();p.stage=3
  beginReview(p,4,false)
  assert.equal(reviewDestination(structuredClone(p)),4)
  p.stage=2
  assert.equal(reviewDestination(p),undefined)
  delete p.promptReviewRun
  for(const shot of p.shots)delete shot.review
  assert.equal(reviewDestination(p),undefined)
})

test('provider outages have bounded retries and an actionable missing asset is surfaced immediately',async()=>{
  for(const [status,message,count] of [[503,'服务暂时不可用。',3],[422,'请在资产生成步骤补全或明确关联以下参考图，再重新复核：裙子。',1],[401,'请配置密钥。',1],[429,'请求过于频繁。',3]]){
    const p=partialProject(),run=beginReview(p,3,false),ids=[]
    await assert.rejects(continueReviews(p,run,{...options,request:async(_,id,issue)=>{
      assert.equal(issue||'','');ids.push(id)
      throw Object.assign(new Error(message),{status})
    }}),{message})
    assert.deepEqual(ids,Array(count).fill('7'))
    assert.equal(reviewDestination(p),undefined)
    assert.ok(p.shots.slice(0,6).every(shot=>reviewedShot(p,shot)))
    beginReview(p,3,false)
    assert.equal(reviewDestination(p),3)
  }
})

test('leaving during a request never applies its result and keeps the saved checkpoint resumable',async()=>{
  const p=partialProject(),run=beginReview(p,3,false),controller=new AbortController()
  await assert.rejects(continueReviews(p,run,{...options,signal:controller.signal,request:async(_,id)=>{
    controller.abort();return result(id)
  }}),{name:'AbortError'})
  assert.equal(p.shots[6].review,undefined)
  assert.equal(reviewDestination(p),3)
})

test('a shot whose review keeps failing a check is rewritten with the reason several times before it pauses',async()=>{
  // 2026-12-14：镜头 2 两次没通过「特写须绑定商品」就停在「本次提示词复核未能完成」，用户卡住
  const p=partialProject(),run=beginReview(p,3,false),calls=[]
  await continueReviews(p,run,{...options,request:async(_,id,issue)=>{
    calls.push(issue)
    if(calls.length<5)throw generationFailure('reviewPrompts',{error:'本次提示词复核未能完成。',reviewIssue:correction+calls.length},422)
    return result(id)
  }})
  assert.deepEqual(calls,['',correction+1,correction+2,correction+3,correction+4])
  assert.ok(p.shots.every(shot=>reviewedShot(p,shot)))
  assert.equal(run.paused,undefined)

  const q=partialProject(),stuck=beginReview(q,3,false)
  let count=0
  await assert.rejects(continueReviews(q,stuck,{...options,request:async()=>{
    count++
    throw generationFailure('reviewPrompts',{error:'本次提示词复核未能完成。',reviewIssue:correction},422)
  }}),/未能完成/)
  assert.equal(count,reviewRepairLimit+1)
  assert.equal(stuck.paused,true)
})
