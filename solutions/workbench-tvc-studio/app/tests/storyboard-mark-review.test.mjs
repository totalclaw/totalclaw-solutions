import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'

const correct='CALVIN KLEIN JEANS'
const typo='CALVIN KELVIN JEANS'
const markIssue='beats[0].visual 与 cuts[0].visual 中字标错拼为「'+typo+'」，与商品参考图可见标识「'+correct+'」不符；推近轨迹、4秒时长、侧光与落点可读时间保持不变。'
const picture='黑色连帽羽绒服左胸的白色「'+correct+'」字标在侧光下清晰可见。'
const product={id:'brief-ref-jacket',number:1,kind:'product',name:'黑色连帽羽绒服',
  description:'黑色绗缝衣身，左胸印有白色「'+correct+'」字标。',visibleMarks:['左胸印有白色「'+correct+'」字标']}
const options={apiKey:'offline',brief:'高端创意羽绒服广告，卖点是轻和舒适',platform:'抖音',ratio:'9:16',duration:4,
  brandMarkSource:'',briefReferences:[product],resumeStoryboard:true,
  story:{title:'轻若无物',script:'镜头1：镜头从黑色连帽羽绒服的面料纹理慢速推近至左胸白色「'+typo+'」字标。'}}
const pass={id:'shot-1',verdict:'pass'}

function fixture(reviewIssue,wrongField){
  const cut={duration:4,storyShotIds:[1],visual:picture,framing:'左胸字标特写。',camera:'慢速推近至左胸字标并停稳。'}
  const beat={visual:picture,camera:cut.camera,blocking:'衣身平铺，左胸在画面中央。',avoid:'避免字标裁切。',
    constraint:'绗缝方向与左胸位置保持稳定。',sound:'轻微的布料摩擦声。',intent:'呈现字标与面料质感。'}
  const timing={id:'shot-1',duration:4,event:picture,storyShotIds:[1],cuts:[{...cut}]}
  const draft={id:'shot-1',duration:4,title:'微距触感',visual:picture,framing:cut.framing,camera:cut.camera,
    lighting:'侧光掠过绗缝纹理。',voiceover:'无旁白',sound:beat.sound,
    stillPrompt:'9:16画幅，黑色连帽羽绒服的左胸特写，白色字标与黑色面料清晰可见。',
    direction:{impact:'侧光下白色字标清晰。',performance:'衣身静置。',contrast:'白色字标与黑色面料形成反差。',
      composition:'左胸位于画面中央。',cut:'字标清晰后切出。',detail:'绗缝线平整。',flow:'空气静止。'},
    cuts:[cut],beats:[beat]}
  if(wrongField)draft[wrongField][0].visual=picture.replace(correct,typo)
  return {plan:[timing],shots:[],draft,...(reviewIssue&&{reviewIssue})}
}

async function runReview(t,checkpoint,replies,source=options){
  let calls=0,saved,mockError
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    try{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      assert.deepEqual(input.schedule.map(card=>card.id),['shot-1'])
      const reply=replies[calls++]
      assert.ok(reply,'unexpected repeat of the same director review: '+messages.at(-1).content.slice(0,420))
      const content=typeof reply==='function'?reply(messages,input):reply
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(content)}}]})
    }catch(error){mockError=error;throw error}
  })
  let result
  try{result=await generateShots({...source,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:async value=>{saved=value}})}
  catch(error){throw mockError??error}
  assert.equal(calls,replies.length)
  assert.deepEqual(saved.shots,result.shots)
  assert.equal(saved.reviewIssue,undefined)
  return result.shots[0]
}

for(const savedFinding of [true,false]){
  test((savedFinding?'resumed':'new')+' product spelling finding closes against the actual fields even with the typo in the selected story',async t=>{
    const checkpoint=fixture(savedFinding&&markIssue)
    const result=await runReview(t,checkpoint,[(messages,input)=>{
      assert.equal(input.story.script,savedFinding?options.story.script.replace(typo,correct):options.story.script)
      assert.equal(input.shots[0].cuts[0].visual,picture)
      assert.equal(input.shots[0].beats[0].visual,picture)
      return savedFinding?pass:{id:'shot-1',verdict:'revise',issue:markIssue}
    }])
    assert.equal(result.cuts[0].visual,picture)
    assert.equal(result.beats[0].visual,picture)
    assert.equal(result.duration,4)
    assert.ok(options.story.script.includes(typo),'the selected story retains its original text')
  })
}

test('correcting the photographed word for director context preserves narration, dialogue and the source story',async t=>{
  const dialogue='模特说：“我看到的是「'+typo+'」字标。”'
  const narration='旁白：“仔细看「'+typo+'」字标。”'
  const original=options.story.script+'\n'+dialogue+'\n'+narration
  const project={...options,story:{...options.story,script:original}}
  await runReview(t,fixture(markIssue),[(_messages,input)=>{
    assert.equal(input.story.script,options.story.script.replace(typo,correct)+'\n'+dialogue+'\n'+narration)
    return pass
  }],project)
  assert.equal(project.story.script,original)
})

for(const separateFinding of [false,true]){
  test('a structured spelling finding closes in one review'+(separateFinding?' while the same reply fixes a separate lighting issue':''),async t=>{
    const checkpoint=fixture()
    const report={id:'shot-1',verdict:'revise',markFindings:[
      {paths:[['beats',0,'visual'],['cuts',0,'visual']],wrong:typo,expected:correct}]}
    const lighting='左侧光掠过绗缝凸缘。'
    if(separateFinding){
      checkpoint.draft.lighting='右侧光掠过绗缝纹理。'
      report.hardIssues=['lighting 中光源方向与本镜要求的左侧入光矛盾。']
      report.fields=[{path:['lighting'],value:lighting}]
    }
    const result=await runReview(t,checkpoint,[report])
    assert.equal(result.beats[0].visual,picture)
    assert.equal(result.cuts[0].visual,picture)
    assert.equal(result.lighting,separateFinding?lighting:checkpoint.draft.lighting)
  })
}

test('closing a stale spelling finding still saves a separate final field without a second issue description',async t=>{
  const lighting='侧后方的窗光勾亮绗缝边缘，衣身正面保留柔和暗部。'
  const report={id:'shot-1',verdict:'revise',
    markFindings:[{paths:[['beats',0,'visual']],wrong:typo,expected:correct}],
    fields:[{path:['lighting'],value:lighting}]}
  const result=await runReview(t,fixture(),[report])
  assert.equal(result.lighting,lighting)
  assert.equal(result.beats[0].visual,picture)
  assert.equal(result.cuts[0].visual,picture)
})

test('an incomplete optional mark finding does not delay a concrete correction to the misspelled field',async t=>{
  const checkpoint=fixture(markIssue,'beats')
  assert.ok(checkpoint.draft.beats[0].visual.includes(typo))
  const report={id:'shot-1',verdict:'revise',issue:markIssue,
    markFindings:[{paths:[['beats',0,'visual']],wrong:typo}],
    fields:[{path:['beats',0,'visual'],value:picture}]}
  const result=await runReview(t,checkpoint,[report])
  assert.equal(result.beats[0].visual,picture)
  assert.equal(result.cuts[0].visual,picture)
})

for(const unrelated of [false,true])test('a correct cut cannot clear a real misspelling in the named beat via '+(unrelated?'an unrelated edit':'a pass verdict'),async t=>{
  const checkpoint=fixture(markIssue,'beats')
  const corrected=picture+'字标四周的黑色绗缝完整入画。'
  const first=unrelated?{id:'shot-1',verdict:'revise',issue:markIssue,fields:[{path:['title'],value:'胸前织纹'}]}:pass
  const result=await runReview(t,checkpoint,[first,(_messages,input)=>{
    assert.ok(input.shots[0].beats[0].visual.includes(typo))
    return {id:'shot-1',verdict:'revise',issue:markIssue,fields:[{path:['beats',0,'visual'],value:corrected}]}
  }])
  assert.equal(result.beats[0].visual,corrected)
  assert.equal(result.cuts[0].visual,picture)
})

for(const repeated of [false,true]){
  test('a verified spelling cannot close '+(repeated?'an earlier hard finding':'another hard finding on the same review record'),async t=>{
    const secondIssue='lighting 写明右侧来光，但第一镜应由左侧来光。'
    const checkpoint=fixture(repeated?secondIssue:markIssue+' '+secondIssue)
    checkpoint.draft.lighting='右侧光掠过绗缝纹理。'
    const lighting='左侧光掠过绗缝凸缘。'
    const first=repeated?{id:'shot-1',verdict:'revise',issue:markIssue}:pass
    const result=await runReview(t,checkpoint,[first,{id:'shot-1',verdict:'revise',issue:secondIssue,
      fields:[{path:['lighting'],value:lighting}]}])
    assert.equal(result.lighting,lighting)
    assert.equal(result.beats[0].visual,picture)
  })
}
