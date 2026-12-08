import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'
import {reviewerFinalizationRule} from '../services/review-policy.mjs'

const input={apiKey:'test',brief:'木椅的高端广告，产品独立展示。',story:{title:'木纹',script:'晨光照亮木椅，光线从椅背移向椅脚。'},brandMarkSource:'',platform:'抖音',ratio:'9:16'}
const beat={visual:'椅背木纹被晨光照亮。',blocking:'木椅立在窗框右侧。',camera:'镜头从窗框横移至椅背。',sound:'风吹窗帘。',avoid:'木椅与窗框边缘错开。',constraint:'椅脚固定在地板上。',intent:'显出木纹。'}
const shot={id:'shot-1',duration:5,title:'窗边木椅',visual:'晨光照亮窗边木椅。',framing:'椅背近景',lighting:'清晨侧窗柔光',voiceover:'无旁白',sound:'风吹窗帘。',camera:'机位缓慢横移。',stillPrompt:'9:16画幅，商业摄影。金色窗光斜照木椅，椅背纤维纹理清晰，窗框在远处虚化。',
  direction:{impact:'木纹亮起。',performance:'木椅静止。',contrast:'光只照到椅背。',composition:'椅背居中。',cut:'光落定时切走。',detail:'木纹纹路清晰。',flow:'风从左侧吹入。'},beats:[beat]}
const response=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
const cuts=[
  {duration:2,storyShotIds:[2],visual:'晨光下木椅的椅背木纹亮起。',camera:'固定',framing:'特写'},
  {duration:3,storyShotIds:[3],visual:'此前的另一个旧画面。',camera:'横移',framing:'近景'}
]
const schedule=[{id:'shot-1',duration:5},{id:'shot-2',duration:5,cuts,edit:{move:'横移',detail:cuts[0].visual},voiceover:'无旁白'}]
const rewrite={...shot,id:'shot-2',title:'木纹与椅脚',visual:'斜光亮出椅背纹理，继而掠过落地的椅脚。',detailSegment:1,voiceover:'旁白：不应覆盖已确定的静音。',
  beats:[{...beat,framing:'木纹特写'},{...beat,visual:'侧光贴着地板掠过椅脚。',framing:'椅脚近景',camera:'沿椅脚横移'}]}

for(const hasDraft of [false,true])test('one reviewer can rewrite a blocked card '+(hasDraft?'with':'without')+' a saved draft, then the next card resumes normally',async t=>{
  const checkpoint={plan:[...schedule,{id:'shot-3',duration:5}],shots:[shot],reviewIssue:'旧描述混淆了椅脚和椅背。',
    ...(hasDraft&&{draft:{...shot,id:'shot-2',visual:'错误草稿。'}})}
  const stages=[],snapshots=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),system=messages[0].content,payload=JSON.parse(messages[1].content)
    if(system.includes('现在执行一键修复')){
      stages.push('rewrite 2')
      assert.ok(system.startsWith(reviewerFinalizationRule))
      assert.equal(payload.schedule.id,'shot-2')
      assert.equal(payload.reason,'动作与特写次序错误')
      assert.equal(payload.requiredVoiceover,'无旁白')
      assert.equal(payload.defaultDetailSegment,1)
      if(hasDraft)assert.equal(payload.draft.visual,'错误草稿。')
      return response({shot:rewrite})
    }
    assert.equal(payload.schedule[0].id,'shot-3')
    if(payload.shots){
      stages.push('review 3')
      return response({shots:[{id:'shot-3',verdict:'pass'}]})
    }
    stages.push('write 3')
    return response({shots:[{...shot,id:'shot-3'}]})
  })
  const {shots}=await generateShots({...input,duration:15,resumeStoryboard:true,storyboardCheckpoint:checkpoint,
    storyboardRepair:{shotId:'shot-2',reason:'动作与特写次序错误'},onStoryboardCheckpoint:async c=>snapshots.push(c)})
  assert.deepEqual(stages,['rewrite 2','write 3','review 3'])
  assert.deepEqual(shots[0],checkpoint.shots[0])
  assert.deepEqual(snapshots[0].shots,shots.slice(0,2))
  assert.equal(snapshots[0].draft,undefined)
  assert.equal(snapshots[0].reviewIssue,undefined)
  assert.equal(shots[1].voiceover,'无旁白')
  assert.equal(shots[1].detailSegment,1)
  assert.deepEqual(shots[1].cuts.map(c=>[c.duration,c.storyShotIds]),[[2,[2]],[3,[3]]])
  assert.deepEqual(shots[1].cuts.map(c=>c.visual),rewrite.beats.map(b=>b.visual))
  assert.deepEqual(shots[1].beats.map(b=>b.visual),rewrite.beats.map(b=>b.visual))
  assert.deepEqual(shots[1].direction,rewrite.direction)
})

test('a bare pass or incomplete rewrite cannot copy the old card into the checkpoint',async t=>{
  const checkpoint={plan:schedule,shots:[shot],draft:{...shot,id:'shot-2'}}
  let calls=0,saves=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return response({id:'shot-2',verdict:'pass'})})
  await assert.rejects(generateShots({...input,duration:10,storyboardRepair:{shotId:'shot-2',reason:'画面缺失'},resumeStoryboard:true,storyboardCheckpoint:checkpoint,
    onStoryboardCheckpoint:async()=>{saves++}}),e=>e.status===422&&e.storyboardIssue.includes('visual'))
  assert.equal(calls,1)
  assert.equal(saves,0)
  assert.deepEqual(checkpoint.shots,[shot])
})

test('a signed picture supplied once per cut also fills the card, beat and direction duplicates in one call',async t=>{
  const checkpoint={plan:schedule,shots:[shot],draft:{...shot,id:'shot-2',stillPrompt:'旧的静帧描述。'}}
  const pictures=rewrite.beats.map(({visual,framing,camera,sound},i)=>({visual,framing,camera,sound,...(i===0&&{blocking:'木椅紧靠窗下的地板。'})}))
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    calls++
    return response({shot:{id:'shot-2',visual:rewrite.visual,lighting:'侧窗斜光勾出纤维纹理。',cuts:pictures}})
  })
  const result=await generateShots({...input,duration:10,resumeStoryboard:true,storyboardCheckpoint:checkpoint,
    storyboardRepair:{shotId:'shot-2',reason:'重写动作'},onStoryboardCheckpoint:async()=>{}})
  assert.equal(calls,1)
  const card=result.shots[1]
  assert.equal(card.voiceover,'无旁白')
  assert.equal(card.beats[0].blocking,pictures[0].blocking)
  assert.equal(card.beats[0].intent,pictures[0].visual)
  assert.ok(card.beats[0].avoid.includes(pictures[0].framing))
  assert.ok(card.beats[0].constraint.includes('木椅紧靠窗下的地板'))
  assert.ok(card.stillPrompt.includes(pictures[0].visual))
  assert.equal(card.direction.contrast,'侧窗斜光勾出纤维纹理。')
  assert.ok(card.direction.composition.includes(pictures[0].framing))
  assert.deepEqual(card.cuts.map(c=>[c.duration,c.storyShotIds,c.visual]),[[2,[2],pictures[0].visual],[3,[3],pictures[1].visual]])
})
