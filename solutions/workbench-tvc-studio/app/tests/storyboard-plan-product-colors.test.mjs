import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'

const product={id:'brief-ref-jacket',kind:'product',number:1,name:'黑色连帽羽绒服',
  description:'黑色绗缝衣身，中央拉链，左胸有白色「NORTH」字标。',visibleMarks:['左胸白色「NORTH」字标']}
const options={brief:'拍出绗缝质感。',brandMarkSource:'',platform:'抖音',ratio:'9:16',duration:15,
  story:{title:'轻如呼吸',script:'黑色连帽羽绒服平铺在白色大理石台面上。镜头由下摆拉远，呈现拉链与胸前字标，再转向拉链布带。'},
  briefReferences:[product],apiKey:'offline',resumeStoryboard:true}
const visual='黑色连帽羽绒服平铺在白色大理石台面上。'
const oldDetail='绿色面料在侧光下显出细密颗粒。'
const newDetail='黑色面料在侧光下显出细密颗粒。'
const backdrop='背景是绿色灯光。'
const second='拉远至黑色连帽羽绒服正面，立领拉链头在中央，穿着者左胸的白色「NORTH」字标在画面右侧，两者同框。'
const beat={blocking:'衣身静置于台面中央。',avoid:'保持轮廓完整。',constraint:'衣摆与台面保持接触。',sound:'布料微响。',intent:'呈现绗缝质感。'}
const shot={id:'shot-2',duration:5,title:'纹理',visual,framing:'下摆微距',lighting:'侧光。',camera:'横移',voiceover:'无对白',sound:'布料微响。',
  direction:{impact:'一线侧光。',performance:'衣身平铺。',contrast:'衣身和台面形成明暗对比。',composition:'下摆横穿画幅。',cut:'横移后硬切全景。',detail:'可见织纹。',flow:'空气平静。'},
  stillPrompt:'商业静物摄影。白色大理石台面上的黑色绗缝衣摆，细纹清晰。'}
const response=data=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(data)}}]})

function fixture(){
  const cuts=[{duration:2,storyShotIds:[2],visual:visual+oldDetail+backdrop,framing:'绿色绗缝填满画面。',camera:'横移'},
    {duration:3,storyShotIds:[3],visual:'拉远到羽绒服全景。',framing:'正面全景。',camera:'后拉'}]
  const approved={...shot,id:'shot-1',duration:6,title:'已通过'}
  const plan=[{id:'shot-1',duration:6,event:'已确认的绿色面料背景与黑色连帽羽绒服。',edit:{move:'固定',detail:''}},
    {id:'shot-2',duration:5,event:visual+oldDetail+backdrop,edit:{move:'横移',detail:oldDetail},cuts,storyShotIds:[2,3]},
    {id:'shot-3',duration:4,event:visual+'微距展示拉链。',edit:{move:'固定',detail:'拉链齿面与绿色布带纹理同框。'}}]
  const draft={...shot,cuts:structuredClone(cuts),beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera,framing:c.framing})),edit:plan[1].edit}
  return {plan,shots:[approved],draft,reviewIssue:'时间表将黑色羽绒服写成绿色，需同时交代拉链和字标的位置。'}
}

test('one evidence-based review fixes only the unapproved plan fields, then the director can deliver the product-colour correction',async t=>{
  const checkpoint=fixture(),calls=[],written=[]
  let saved
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.sources){
      calls.push('plan colors')
      assert.ok(input.targets.every(t=>t.shotId!=='shot-1'))
      assert.deepEqual(new Set(input.targets.map(t=>t.part)),new Set(['面料','绗缝','布带']))
      return response({colors:input.targets.map(({id,part})=>({id,color:part==='布带'?'':'黑色',evidence:product.name}))})
    }
    const card=input.schedule[0]
    assert.equal(card.id,'shot-2')
    assert.equal(card.edit.detail,newDetail)
    assert.match(card.event,/背景是绿色灯光/u)
    assert.ok(input.shots[0].cuts[0].visual.includes(oldDetail),'director sees the original unapproved picture')
    calls.push('director')
    return response({shots:[{id:card.id,verdict:'revise',fields:[
      {path:['cuts',0,'visual'],value:visual+newDetail+backdrop},
      {path:['cuts',0,'framing'],value:'黑色绗缝填满画面。'},
      {path:['cuts',1,'visual'],value:second}]}]})
  })
  const stop=async value=>{
    saved=structuredClone(value)
    if(value.shots.length===2)throw Error('end isolated replay')
    if(value.planColorsReviewed){written.push(saved);throw Error('reload between plan repair and card review')}
  }
  await assert.rejects(generateShots({...options,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:stop}),/reload between plan repair/)
  assert.deepEqual(written[0].plan[0],checkpoint.plan[0])
  assert.equal(written[0].plan[2].edit.detail,'拉链齿面与布带纹理同框。')
  await assert.rejects(generateShots({...options,storyboardCheckpoint:saved,onStoryboardCheckpoint:stop}),/end isolated replay/)
  assert.deepEqual(calls,['plan colors','director'])
  assert.deepEqual(saved.shots[0],checkpoint.shots[0])
  assert.deepEqual(saved.shots[1].cuts.map(c=>c.duration),[2,3])
  assert.equal(saved.shots[1].cuts[0].visual,visual+newDetail+backdrop)
  assert.equal(saved.shots[1].beats[1].visual,second)
  assert.equal(saved.shots[1].edit.detail,newDetail)
})

test('an expressly specified accent is retained and a consistent plan does not purchase another review',async t=>{
  const checkpoint=fixture()
  const story={...options.story,script:options.story.script+'本片采用绿色面料、绿色绗缝和绿色布带的配色。'}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    calls++
    assert.equal(input.sources,undefined)
    assert.equal(input.schedule[0].edit.detail,oldDetail)
    return response({shots:[{id:'shot-2',verdict:'revise',fields:[{path:['cuts',1,'visual'],value:second}]}]})
  })
  await assert.rejects(generateShots({...options,story,storyboardCheckpoint:checkpoint,
    onStoryboardCheckpoint:async value=>{if(value.shots.length===2)throw Error('already verified')}}),/already verified/)
  assert.equal(calls,1)
})
