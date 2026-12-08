import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'
import {reviewerFinalizationRule} from '../services/review-policy.mjs'

const project={apiKey:'test',brief:'窗边的木椅。',story:{title:'木纹',script:'一把木椅立在窗边。'},platform:'抖音',ratio:'9:16',brandMarkSource:''}
const shot={id:'shot-1',duration:5,title:'木椅',visual:'木椅立在窗边。',framing:'椅面近景',lighting:'侧窗柔光。',voiceover:'无对白',sound:'窗外风声。',camera:'固定',
  stillPrompt:'商业摄影。侧窗柔光照在木椅上，椅面木纹清晰，远处窗框虚化。',
  direction:{impact:'木纹亮起。',performance:'椅面静止。',contrast:'椅背处于暗部。',composition:'椅面位于中央。',cut:'木纹显露时切入。',detail:'呈现木纹纹理。',flow:'光线平稳。'},
  beats:[{visual:'木椅立在窗边。',blocking:'木椅面向窗台。',avoid:'避免窗面过曝。',constraint:'椅脚保持落地。',camera:'固定',sound:'窗外风声。',intent:'呈现木纹。'}]}
const answer=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})

for(const specified of [false,true])test('review of a product claim '+(specified?'preserves user-specified copy':'saves the director’s revised narration to the card and schedule'),async t=>{
  const original='旁白：久坐也不会疲劳。',revised='旁白：木纹，触手可及。'
  const card={...shot,voiceover:original},timing={id:card.id,duration:5,writeNarration:1,voiceover:original}
  const brief=specified?'窗边的木椅。旁白逐字使用：“久坐也不会疲劳。”':'窗边的木椅。'
  let saved,calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(input.brief,brief)
    if(specified)assert.match(messages[0].content,/用户指定的口播原文|逐字保留用户指定朗读的原话/)
    const fields=[{path:['visual'],value:'一把木椅立在窗边，椅面木纹清晰可见。'}]
    if(!specified)fields.push({path:['voiceover'],value:revised})
    return answer({id:card.id,verdict:'revise',issue:'把产品展示落在可见的木纹上。',fields})
  })
  const result=await generateShots({...project,brief,duration:5,resumeStoryboard:true,
    storyboardCheckpoint:{plan:[timing],shots:[],draft:card},onStoryboardCheckpoint:async value=>{saved=value}})
  assert.equal(result.shots[0].voiceover,specified?original:revised)
  assert.equal(saved.plan[0].voiceover,result.shots[0].voiceover)
  assert.equal(calls,1)
})

test('a concrete director revision finalizes the title and still without another writing request',async t=>{
  const checkpoint={plan:[{id:shot.id,duration:5}],shots:[],draft:shot}
  const title='窗沿的木纹',still='9:16画幅，商业静物摄影。镜头缓缓推进，随后停在窗边木椅的椅背。'
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    if(++calls>1)return answer({replacement:shot.stillPrompt})
    return answer({id:shot.id,verdict:'revise',issue:'请补全静帧中的商品和窗边位置。',fields:[
      {path:['title'],value:title},{path:['stillPrompt'],value:still}]})
  })
  const result=await generateShots({...project,duration:5,resumeStoryboard:true,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:async()=>{}})
  assert.equal(calls,1)
  assert.equal(result.shots[0].title,title)
  assert.equal(result.shots[0].stillPrompt,still)
})

for(const rewrite of [false,true]){
  test('the director can deliver a complete changed shot '+(rewrite?'in the rewrite after stalled edits':'when a targeted retry was expecting edits'),async t=>{
    const issue='椅脚的接触位置与窗台关系不明确。'
    const visual='四只椅脚贴住窗下的木地板，靠窗一侧的椅背上方留出窗台。'
    let calls=0,rewrites=0,saved
    const checkpoint={plan:[{id:shot.id,duration:5}],shots:[],draft:shot,reviewIssue:issue}
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      assert.ok(messages[0].content.startsWith(reviewerFinalizationRule))
      assert.equal(input.requiredCorrections[shot.id],issue)
      assert.deepEqual(input.shots[0].visual,shot.visual)
      calls++
      if(calls===1)return answer({id:shot.id,verdict:'revise',issue})
      if(rewrite&&!messages[0].content.includes('重新交付这一个完整镜头')){
        return answer({replacement:[]})
      }
      if(rewrite){
        rewrites++
        assert.ok(messages[0].content.includes('"correction"'))
      }else{
        assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'edits'])
      }
      return answer({...input.shots[0],visual,...(rewrite&&{verdict:'revise',edits:[]})})
    })
    const result=await generateShots({...project,duration:5,resumeStoryboard:true,storyboardCheckpoint:checkpoint,
      async onStoryboardCheckpoint(value){saved=value}})
    assert.equal(result.shots[0].visual,visual)
    assert.equal(result.shots[0].beats[0].constraint,shot.beats[0].constraint)
    assert.equal(saved.shots[0].visual,visual)
    assert.equal(saved.reviewIssue,undefined)
    assert.equal(rewrites,rewrite?1:0)
    if(!rewrite)assert.equal(calls,2)
  })
}

test('a full shot echo cannot close a pending hard finding on an older checkpoint',async t=>{
  let calls=0
  const fixed='椅脚贴住地面，椅背朝向窗框。'
  const checkpoint={plan:[{id:shot.id,duration:5}],shots:[],draft:shot,reviewIssue:'交代椅脚及椅背的位置。'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    if(++calls===1)return answer(shot)
    assert.match(messages.at(-1).content,/实际修正/)
    return answer({shots:[{...shot,visual:fixed}]})
  })
  const result=await generateShots({...project,duration:5,resumeStoryboard:true,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:async()=>{}})
  assert.equal(result.shots[0].visual,fixed)
  assert.equal(calls,2)
})

for(const verdict of ['advisory','pass']){
  test('the '+verdict+' verdict with an optional edit cannot release an outstanding hard issue',async t=>{
    const issue='请交代椅脚接触哪一处地面。'
    const fixed='四只椅脚平贴窗下的木地板。'
    const checkpoint={plan:[{id:shot.id,duration:5}],shots:[],draft:shot,reviewIssue:issue}
    let calls=0,saved
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body)
      if(++calls===1)return answer({id:shot.id,verdict,issue:'标题可以更优美。',fields:[{path:['title'],value:'晨光'}]})
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'edits'])
      assert.ok(messages.at(-1).content.includes(issue))
      return answer({replacement:[{path:['visual'],from:shot.visual,to:fixed}]})
    })
    const result=await generateShots({...project,duration:5,resumeStoryboard:true,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:async value=>{saved=value}})
    assert.equal(calls,2)
    assert.equal(result.shots[0].title,shot.title)
    assert.equal(result.shots[0].visual,fixed)
    assert.equal(saved.reviewIssue,undefined)
  })
}

test('the schedule reviewer supplies the actual event before the schedule can be saved',async t=>{
  let calls=0,saved
  const event='落日的光落到椅背上，木纹逐渐清晰。'
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.ok(messages[0].content.startsWith(reviewerFinalizationRule))
    if(++calls===1)return answer({productShowcase:false,plan:[{event:'请重写这段文案。',duration:10,move:'固定',detail:''}]})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['plan',0,'event'])
    return answer({replacement:event})
  })
  await assert.rejects(generateShots({...project,duration:10,resumeStoryboard:true,
    async onStoryboardCheckpoint(value){saved=value;throw Error('schedule captured')}}),/schedule captured/)
  assert.equal(calls,2)
  assert.equal(saved.plan[0].event,event)
})
