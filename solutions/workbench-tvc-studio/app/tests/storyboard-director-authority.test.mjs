import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'

const project={apiKey:'offline',brief:'拍摄窗边的瓷杯，展示釉面与口沿。',duration:10,platform:'抖音',ratio:'9:16',brandMarkSource:'',
  story:{title:'晨光',script:'镜头1：侧窗光照在杯身。镜头2：近看口沿细密的釉面。'}}
const oldDetail='杯沿在侧光中显出细密的釉面颗粒。'
const picture='白瓷杯立在窗边。'+oldDetail
const still='9:16画幅，商业静物摄影。窗边瓷杯口沿微距，焦点落在白瓷边缘。'
function makeCard(id){
  const cut={duration:5,storyShotIds:[id],visual:picture,framing:'口沿微距。',camera:'固定'}
  return {id:'shot-'+id,title:'杯沿',duration:5,visual:picture,stillPrompt:still,
    camera:'固定',framing:cut.framing,lighting:'左侧窗光描出杯身。',voiceover:'旁白：晨光入杯。',sound:'窗外风声。',
    direction:{impact:'杯沿亮起。',performance:'杯身静止。',contrast:'侧窗光勾出杯沿。',composition:'杯沿占画面上半部。',
      cut:'高光停稳后切出。',detail:oldDetail,flow:'窗边气流轻微。'},
    directionVersion:4,cuts:[cut],beats:[{visual:picture,framing:cut.framing,camera:cut.camera,blocking:'杯底接触木桌。',
      avoid:'避免杯沿过曝。',constraint:'杯身保持竖直。',sound:'窗外风声。',intent:'展示瓷釉的质地。'}]}
}

function startReview(t,reply,{prepareDraft,briefReferences,reviewIssue}={}){
  const approved=makeCard(1),draft=makeCard(2)
  const previouslyApproved=structuredClone(approved)
  prepareDraft?.(draft)
  const plan=[approved,draft].map(card=>({id:card.id,duration:card.duration,storyShotIds:card.cuts[0].storyShotIds,
    cuts:structuredClone(card.cuts),event:picture,edit:{move:'固定',detail:oldDetail},voiceover:card.voiceover}))
  const saved=[],calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    calls.push(input.shots?.map(shot=>shot.id))
    if(calls.length>1)throw Error('offline after the first review reply')
    const record=reply(structuredClone(draft))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[record]})}}]})
  })
  const result=generateShots({...project,briefReferences,resumeStoryboard:true,storyboardCheckpoint:{plan,shots:[approved],draft,reviewIssue},
    onStoryboardCheckpoint:async state=>saved.push(structuredClone(state))})
  return {result,calls,saved,approved:previouslyApproved}
}

test('one director reply delivers written field values and saves the card without another content review',async t=>{
  const finalStill='9:16画幅，镜头推近后的静帧里，瓷杯边缘与窗栅的倒影同时清晰可见。'
  const finalVoice='旁白：釉色，映着晨光。'
  const run=startReview(t,draft=>({id:draft.id,verdict:'revise',issue:'把口沿反射写清，并使文案呼应这个细节。',fields:[
    {path:['stillPrompt'],value:finalStill},{path:['voiceover'],value:finalVoice}]}))
  const {shots}=await run.result
  assert.deepEqual(run.calls,[['shot-2']])
  assert.deepEqual(shots[0],run.approved)
  assert.equal(shots[1].stillPrompt,finalStill)
  assert.equal(shots[1].voiceover,finalVoice)
  assert.deepEqual(run.saved.at(-1).shots,shots)
  assert.equal(run.saved.at(-1).reviewIssue,undefined)
})

for(const nested of [true,false]){
  test((nested?'a nested':'a direct')+' complete director correction survives in both the cut and the beat',async t=>{
    const finalPicture='左侧窗光掠过白瓷杯口，釉面一粒粒从暗处显出来。'
    const run=startReview(t,draft=>{
      draft.visual=finalPicture
      draft.cuts[0].visual=finalPicture
      draft.beats[0].visual=finalPicture
      return nested?{id:draft.id,verdict:'revise',issue:'将旧特写改为可见的釉面细节。',correction:draft}:draft
    })
    const {shots}=await run.result
    assert.deepEqual(run.calls,[['shot-2']])
    assert.deepEqual(shots[0],run.approved)
    assert.equal(shots[1].duration,5)
    assert.equal(shots[1].visual,finalPicture)
    assert.equal(shots[1].cuts[0].visual,finalPicture)
    assert.equal(shots[1].beats[0].visual,finalPicture)
    assert.deepEqual(run.saved.at(-1).shots,shots)
  })
}

test('a photographed spelling corrected in a resumed card is final, including its paired visual',async t=>{
  const typo='MORINNG',expected='MORNING'
  const wrongPicture='白瓷杯正面的深色「'+typo+'」字标位于画面中央。'
  const finalPicture='白瓷杯正面的深色「'+expected+'」字标和杯身轮廓完整入画以避免裁掉杯沿。'
  const reviewIssue='beats[0].visual 与 cuts[0].visual 中字标错拼为「'+typo+'」，与商品参考图可见标识「'+expected+'」不符。'
  const product={id:'brief-ref-cup',number:1,kind:'product',name:'白瓷杯',description:'白瓷杯正面印有深色「MORNING」字标。',
    visibleMarks:['正面深色「MORNING」字标']}
  const run=startReview(t,draft=>({id:draft.id,verdict:'revise',issue:reviewIssue,
    edits:[{path:['cuts',0,'visual'],from:wrongPicture,to:finalPicture},{path:['beats',0,'visual'],from:wrongPicture,to:finalPicture}]}),
    {briefReferences:[product],reviewIssue,prepareDraft(draft){
      draft.cuts[0].visual=wrongPicture
      draft.beats[0].visual=wrongPicture
    }})
  const {shots}=await run.result
  assert.deepEqual(run.calls,[['shot-2']])
  assert.deepEqual(shots[0],run.approved)
  assert.equal(shots[1].cuts[0].visual,finalPicture)
  assert.equal(shots[1].beats[0].visual,finalPicture)
  assert.deepEqual(run.saved.at(-1).shots,shots)
  assert.equal(run.saved.at(-1).reviewIssue,undefined)
})

for(const [scenario,badCorrection] of [
  ['a direction without a written correction',()=>({})],
  ['a request to rewrite pasted into a full card',draft=>({correction:{...draft,visual:'请重写这段画面。'}})],
  ['an unaddressable edit',()=>({fields:[{path:['beats',9,'visual'],value:'侧窗倒映在杯口内沿。'}]})],
  ['a correction for a different card',draft=>({correction:{...draft,id:'shot-1',visual:'侧窗倒映在杯口内沿。'}})],
]){
  test(scenario+' cannot become an approved card',async t=>{
    const run=startReview(t,draft=>({id:draft.id,verdict:'revise',issue:'请改清杯沿反射。',
      ...badCorrection(draft)}))
    await assert.rejects(run.result)
    assert.deepEqual(run.calls,[['shot-2'],['shot-2']])
    assert.ok(run.saved.every(state=>state.shots.length===1))
    for(const state of run.saved)assert.deepEqual(state.shots[0],run.approved)
  })
}
