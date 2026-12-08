import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'
import {bindSignedDetail,reviewDetailSegment} from '../services/director-card.mjs'

const project={brief:'桌面上的白瓷杯',platform:'抖音',ratio:'9:16',duration:15,brandMarkSource:'',
  story:{title:'杯影',script:'手轻放白瓷杯，杯沿的光停在杯柄。'},apiKey:'test'}
const plan=['固定','横移','推近'].map((move,i)=>({duration:6-i,event:'窗边白瓷杯的第 '+(i+1)+' 个角度。',move,detail:''}))
const corrected='指尖松开时，杯底在木桌上停稳。'
function card(timing){
  const visual='白瓷杯放在木桌上。',camera=timing.edit?.move||'固定'
  return {id:timing.id,title:'白瓷杯',visual,framing:'杯沿近景',lighting:'侧窗柔光照亮釉面。',camera,
    voiceover:'无对白',sound:'杯底轻响。',stillPrompt:'商业静物摄影。木桌上的白瓷杯轮廓清楚，杯柄锐利，窗外背景虚化。',
    direction:{impact:'杯沿的亮边先入画。',performance:'手腕静止。',contrast:'侧面保留暗部。',composition:'杯子位于左侧三分线。',cut:camera,detail:'釉面颗粒清楚。',flow:'水面逐渐平静。'},
    beats:[{visual,camera,blocking:'手从右侧入画。',avoid:'杯柄保持完整。',constraint:'杯口保持朝上。',sound:'杯底轻响。',intent:'揭示杯沿的弧度。'}]}
}
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
function model(t,onReview){
  const calls=[]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){calls.push('plan');return reply({productShowcase:false,plan})}
    assert.equal(input.schedule.length,1)
    const [slot]=input.schedule
    calls.push((input.shots?'review ':'draft ')+slot.id)
    if(!input.shots)return reply({shots:[card(slot)]})
    assert.deepEqual(input.shots.map(s=>s.id),[slot.id])
    return reply(onReview(input.shots[0],messages,input))
  })
  return calls
}

test('the persisted schedule, approved prefix and current draft resume without regenerating any of them',async t=>{
  const calls=model(t,shot=>shot.id==='shot-2'
    ?{id:shot.id,verdict:'revise',issue:'交代手与杯底的接触状态。',fields:[{path:['visual'],value:corrected}]}
    :{shots:[{id:shot.id,verdict:'advisory',issue:'构图也可以更有冲击力。'}]})
  let saved
  const stopOnSecondDraft=async checkpoint=>{
    saved=structuredClone(checkpoint)
    if(checkpoint.draft?.id==='shot-2')throw Error('simulated process stop')
  }
  await assert.rejects(generateShots({...project,resumeStoryboard:true,onStoryboardCheckpoint:stopOnSecondDraft}),/simulated process stop/)
  assert.deepEqual(calls,['plan','draft shot-1','review shot-1','draft shot-2'])
  assert.deepEqual(saved.shots.map(s=>s.id),['shot-1'])
  const approved=structuredClone(saved.shots[0]),updates=[]
  const result=await generateShots({...project,resumeStoryboard:true,storyboardCheckpoint:saved,
    async onStoryboardCheckpoint(value){updates.push(structuredClone(value))}})
  assert.deepEqual(calls.slice(4),['review shot-2','draft shot-3','review shot-3'])
  assert.deepEqual(result.shots[0],approved)
  assert.equal(result.shots[1].visual,corrected)
  assert.deepEqual(result.shots.map(s=>s.duration),[6,5,4])
  assert.deepEqual(updates.at(-1).shots,result.shots)
  assert.equal(updates.at(-1).draft,undefined)
  assert.equal(saved.shots.length,1)
  assert.equal(saved.draft.visual,'白瓷杯放在木桌上。')
})

test('a known hard issue survives disconnection and an advisory cannot approve it on resume',async t=>{
  let phase='report',saved,reviewCount=0
  const calls=model(t,(shot,messages,input)=>{
    reviewCount++
    if(phase==='report'){
      if(reviewCount===1)return {shots:[{id:shot.id,verdict:'revise',issue:'须交代杯底接触木桌的时刻。'}]}
      throw Error('offline')
    }
    assert.match(input.requiredCorrections[shot.id],/杯底/)
    if(phase==='resume'){phase='fix';return {shots:[{id:shot.id,verdict:'advisory',issue:'可保持原构图。'}]}}
    return {replacement:[{path:['visual'],from:shot.visual,to:corrected}]}
  })
  const options={...project,duration:5,resumeStoryboard:true,async onStoryboardCheckpoint(c){saved=structuredClone(c)}}
  await assert.rejects(generateShots(options),/未能连接/)
  assert.match(saved.reviewIssue,/杯底/)
  assert.equal(saved.shots.length,0)
  phase='resume'
  const final=await generateShots({...options,storyboardCheckpoint:saved})
  assert.equal(final.shots[0].visual,corrected)
  assert.equal(saved.reviewIssue,undefined)
  assert.deepEqual(calls.filter(c=>c.startsWith('draft')),['draft shot-1'])
})

for(const scenario of ['equivalent wording','reversed action order','incorrect badge','director omitted segment']) {
  test('snow jacket shot 2 preserves the approved prefix and its director’s final cut with '+scenario,async t=>{
    const detail='镜头从模特左肩滑向胸前，左胸深色压印的网格状图形徽记进入画面并短暂停住，随后继续短促推移，深色正面主拉链从领口一路进入视线。'
    const planned='镜头从穿蓝色连帽羽绒服的模特左肩滑至左胸，停在深色压印的网格徽记，该徽记无可见文字；随后推向领口的深色主拉链。'
    const correct='沿肩线横移，先让蓝色连帽羽绒服左胸无文字的深色压印网格徽记停在焦内，再贴近领口，让深色拉链齿从哑光面料上显出。'
    const reversed='先贴近领口的深色拉链齿，再从模特左肩横移，停在蓝色连帽羽绒服左胸无文字的深色压印网格徽记。'
    const firstVisual=scenario==='equivalent wording'?correct:scenario==='reversed action order'?reversed:correct.replace('深色压印网格徽记','白色圆形贴章')
    const cuts=[{duration:2,storyShotIds:[3],visual:planned,framing:'左胸近景',camera:'从肩部横移到左胸，再短促推近。'},
      {duration:3,storyShotIds:[4],visual:'模特从雪坡上跑过，帽体回弹，雪粒形成斜线。',framing:'全景切中景',camera:'向奔跑的模特推近。'}]
    const first={id:'shot-1',duration:5,event:'模特站在雪坡上。',edit:{move:'固定',detail:''}}
    const second={id:'shot-2',duration:5,event:planned,edit:{move:'横移',detail},cuts,storyShotIds:[3,4]}
    function jacketCard(slot){
      const visual=slot.event,camera=slot.edit.move
      return {id:slot.id,duration:slot.duration,title:'雪坡之上',visual,camera,framing:'雪坡上的模特，侧面近景。',lighting:'侧光擦过衣身绗缝。',
        voiceover:'无对白',sound:'雪地风声。',stillPrompt:'9:16画幅，商业服装摄影。雪坡前，侧光描出蓝色连帽羽绒服的肩线，深色哑光面料清晰可见。',
        direction:{impact:'雪坡衬出衣身轮廓。',performance:'模特面向坡下。',contrast:'雪地反光照亮衣身。',composition:'肩线占前景。',cut:camera,detail:'哑光面料柔和散射。',flow:'雪粒沿坡飘落。'},
        beats:[{visual,camera,blocking:'模特在雪坡中央。',avoid:'帽体不可遮住左胸。',constraint:'模特始终面向坡下。',sound:'雪地风声。',intent:'展现衣身轮廓。'}]}
    }
    const approved=jacketCard(first)
    const checkpoint={plan:[first,second],shots:[structuredClone(approved)]}
    const refs=[{id:'brief-ref-jacket',number:1,kind:'product',name:'蓝色连帽羽绒服',
      description:'蓝色哑光面料、深色主拉链，左胸有深色压印的网格徽记，无可见文字。',visibleMarks:['左胸的深色压印网格徽记']}]
    const requests=[],saved=[]
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      requests.push(input)
      assert.deepEqual(input.schedule.map(s=>s.id),[second.id])
      assert.equal(messages.length,2,'a complete draft or review saves on the first response')
      if(input.shots){
        assert.equal(input.schedule[0].defaultDetailSegment,1)
        assert.deepEqual(input.reviewForms,[{id:second.id,verdict:'pass',detailSegment:1}])
        const current=input.shots[0]
        assert.equal(current.cuts[0].visual,firstVisual)
        assert.equal(current.beats[0].visual,firstVisual)
        const issue=scenario==='reversed action order'?'先拍徽记，再拍拉链。':'左胸的图形徽记应为深色压印网格。'
        return reply({shots:[scenario==='equivalent wording'?{id:second.id,verdict:'pass',detailSegment:1}:
          {id:second.id,verdict:'revise',issue,...(scenario==='director omitted segment'?{}:{detailSegment:1}),fields:[{path:['cuts',0,'visual'],value:correct}]}]})
      }
      const draft=jacketCard(second),pictures=[{...cuts[0],visual:firstVisual},cuts[1]]
      draft.visual=pictures.map(c=>c.visual).join('')
      draft.beats=pictures.map(c=>({...draft.beats[0],...c}))
      // The writer can supply the scheduled cuts through their paired beats.
      if(scenario!=='equivalent wording')draft.cuts=pictures
      return reply({shots:[draft]})
    })
    const {shots}=await generateShots({...project,brief:'展示雪坡上的蓝色连帽羽绒服。',duration:10,
      story:{title:'雪线之上',script:'镜头1：模特在雪坡上。镜头2：左胸徽记与领口拉链。'},briefReferences:refs,
      resumeStoryboard:true,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:async state=>saved.push(structuredClone(state))})
    assert.equal(requests.filter(input=>!input.shots).length,1)
    assert.equal(requests.length,2)
    assert.deepEqual(shots[0],approved)
    assert.equal(shots[1].cuts[0].visual,correct)
    assert.equal(shots[1].edit.detail,correct)
    assert.equal(shots[1].detailSegment,1)
    assert.deepEqual(shots[1].beats.map(b=>b.visual),[correct,cuts[1].visual])
    assert.deepEqual(shots[1].cuts.map(c=>[c.storyShotIds,c.duration]),[[[3],2],[[4],3]])
    assert.deepEqual(saved.at(-1).shots,shots)
    assert.equal(checkpoint.shots.length,1)
  })
}

test('a legacy card retains a close-up in the second cut even when the reviewer omits the number',async t=>{
  const detail='指尖压住网布，网布回弹时可见细密的纹理。'
  const cuts=['椅背轮廓进入窗光。','指尖按下椅面的网布，织物随指尖松开迅速回弹。']
    .map((visual,i)=>({duration:i?3:2,storyShotIds:[i+1],visual,framing:'近景',camera:'固定'}))
  const slot={id:'shot-1',duration:5,edit:{move:'固定',detail},cuts,storyShotIds:[1,2]}
  const draft={...card(slot),duration:5,cuts}
  draft.beats=cuts.map(c=>({...draft.beats[0],...c}))
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.deepEqual(input.reviewForms,[{id:'shot-1',verdict:'pass',detailSegment:2}])
    assert.equal(++calls,1)
    return reply({shots:[{id:'shot-1',verdict:'pass'}]})
  })
  const result=await generateShots({...project,duration:5,resumeStoryboard:true,storyboardCheckpoint:{plan:[slot],shots:[],draft},onStoryboardCheckpoint:async()=>{}})
  assert.equal(calls,1)
  assert.equal(result.shots[0].detailSegment,2)
  assert.equal(result.shots[0].edit.detail,cuts[1].visual)
})

test('an unidentified or tied close-up is left for the reviewer to assign in the first response',()=>{
  const edit={detail:'拉链咬合时刻，银色扣件上映出蓝光。'}
  for(const visual of ['远处松林落入晨光。',edit.detail]){
    const cuts=[{visual,framing:'特写'},{visual,framing:'近景'}]
    const timing={edit,cuts},draft={edit,cuts}
    assert.equal(reviewDetailSegment(draft,timing),undefined)
    assert.throws(()=>bindSignedDetail({...draft},draft,timing),/无法唯一确定/)
    assert.equal(bindSignedDetail({...draft},draft,timing,2).detailSegment,2)
  }
})

test('clear evidence in the newly signed picture takes precedence over an earlier cut assignment',()=>{
  const edit={detail:'银色扣件折射金色光线。'}
  const cuts=[{visual:edit.detail},{visual:'模特拾级而上。'}],timing={edit,cuts,detailSegment:1}
  const signed={edit,cuts:[{visual:'晨光落在台阶上。'},{visual:'接着转向领口。'+edit.detail}]}
  assert.equal(reviewDetailSegment({edit,cuts},timing),1)
  assert.equal(bindSignedDetail(signed,{edit,cuts},timing).detailSegment,2)
})

test('resume recovers the original before quoting a pending legacy local rewrite and lets the reviewer author the final action',async t=>{
  const detail='手指按压绗缝块，面料回弹。'
  const planned='手先拉合拉链，再用指尖按下衣身，绗缝布料迅速弹起。'
  const cuts=['雪地前衣摆被风托起。',planned].map((visual,i)=>({storyShotIds:[i+1],duration:i?2:3,visual,framing:'近景',camera:'固定'}))
  const slot={id:'shot-1',duration:5,event:planned,edit:{move:'固定',detail},cuts,storyShotIds:[1,2]}
  const draft=card(slot)
  draft.duration=5
  const legacyText=planned+detail,authorText='食指与拇指先把拉链拉到领口。'+detail
  draft.cuts=[cuts[0],{...cuts[1],visual:legacyText}]
  draft.beats=draft.cuts.map(c=>({...draft.beats[0],...c}))
  let checkpoint={plan:[slot],shots:[],draft,reviewIssue:'补上拉合拉链，并同步动作段。',
    appliedCorrection:{id:'shot-1',index:1,before:detail,value:legacyText}},paused=true,calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    calls++
    assert.equal(input.shots.length,1)
    assert.equal(input.shots[0].cuts[1].visual,detail)
    assert.equal(input.schedule[0].cuts[1].visual,planned)
    assert.equal(input.shots[0].cuts[1].visual,input.shots[0].beats[1].visual)
    assert.equal(input.appliedCorrection,undefined)
    assert.ok(input.requiredCorrections['shot-1'].includes('补上拉合拉链'))
    return reply({shots:[{id:'shot-1',verdict:'revise',fields:[{path:['cuts',1,'visual'],value:authorText}]}]})
  })
  const run=()=>generateShots({...project,duration:5,resumeStoryboard:true,storyboardCheckpoint:checkpoint,async onStoryboardCheckpoint(value){
    checkpoint=structuredClone(value)
    if(paused){paused=false;throw Error('interrupted before restored draft verification')}
  }})
  await assert.rejects(run(),/interrupted/)
  assert.equal(calls,0)
  assert.equal(checkpoint.shots.length,0)
  const final=await run()
  assert.equal(final.shots[0].cuts[1].visual,authorText)
  assert.equal(final.shots[0].beats[1].visual,authorText)
  assert.equal(calls,1)
  assert.equal(checkpoint.reviewIssue,undefined)
})

test('unchanged fields may accompany actual edits but cannot release a reported hard problem',async t=>{
  let reviews=0
  model(t,(shot,messages)=>{
    reviews++
    const fixed={id:shot.id,verdict:'revise',issue:'交代杯底接触桌面。',edits:[],
      fields:[{path:['title'],value:shot.title},{path:['visual'],value:corrected}]}
    if(reviews===1)return {shots:[{id:shot.id,verdict:'pass',hardIssues:[fixed.issue],fields:[fixed.fields[0]]}]}
    assert.ok(messages.at(-1).content.includes('至少一个有实际修改'))
    const path=JSON.parse(messages.at(-1).content).path
    return {replacement:path.reduce((value,key)=>value[key],{shots:[fixed]})}
  })
  const result=await generateShots({...project,duration:5,resumeStoryboard:true,onStoryboardCheckpoint:async()=>{}})
  assert.equal(reviews,2)
  assert.equal(result.shots[0].visual,corrected)
})

test('the director receives the repeated jacket action unchanged and writes the actual close-up and contact point',async t=>{
  const detail='手指拉合黑色中央拉链，齿列咬合瞬间反光划过，随即按压左胸绗缝块，布料压陷后迅速回弹蓬起。'
  const source='一只手快速拉合黑色中央拉链，齿列咬合瞬间一道反光划过；手指按压左胸绗缝块，布料被压陷后迅速回弹，填充蓬松度直接可见。'
  const duplicate='一只手快速拉合黑色连帽羽绒服的黑色中央拉链，齿列咬合瞬间一道反光划过；随后手指按压这件羽绒服左胸绗缝块，布料被压陷后迅速回弹，填充蓬松度直接可见。'+detail
  const cuts=['枯枝上的羽绒服被风托起。',source].map((visual,i)=>({duration:i?2:3,storyShotIds:[i+1],visual,framing:'微距',camera:'固定'}))
  const slot={id:'shot-1',duration:5,event:source,edit:{move:'固定',detail},cuts,storyShotIds:[1,2]}
  const draft=card(slot);draft.duration=5;draft.cuts=[cuts[0],{...cuts[1],visual:duplicate}]
  draft.beats=draft.cuts.map(c=>({...draft.beats[0],...c}))
  const reviewIssue='第二段只保留按压回弹动作，拉链操作省略。还需要明确手部接触关系。'
  const final='极近微距中的商品为黑色连帽羽绒服。'+detail+'填充蓬松度直接可见。'
  const blocking='拇指与食指捏住拉片，拉合后松开，以食指指腹按在左胸绗缝块中心。'
  let reviews=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    reviews++
    assert.equal(input.shots[0].cuts[1].visual,duplicate)
    assert.equal(input.previousFinding,reviewIssue)
    assert.deepEqual(input.repeatedActions[0].productNames,['黑色连帽羽绒服'])
    assert.ok(input.repeatedActions[0].paraphrase.includes('随后手指按压'))
    assert.ok(!input.requiredCorrections['shot-1'].includes('拉链操作省略'))
    return reply({shots:[{id:'shot-1',verdict:'revise',issue:'精简重复动作，落实手部接触点。',fields:[
      {path:['beats',1,'visual'],value:final},{path:['beats',1,'blocking'],value:blocking}]}]})
  })
  const {shots}=await generateShots({...project,duration:5,briefReferences:[{id:'brief-ref-coat',number:1,kind:'product',name:'黑色连帽羽绒服',description:'带拉链的羽绒服'}],
    resumeStoryboard:true,storyboardCheckpoint:{plan:[slot],shots:[],draft,reviewIssue},onStoryboardCheckpoint:async()=>{}})
  assert.equal(reviews,1)
  assert.equal(shots[0].cuts[1].visual,final)
  assert.equal(shots[0].beats[1].visual,final)
  assert.equal(shots[0].beats[1].blocking,blocking)
  assert.equal(shots[0].cuts[0].visual,cuts[0].visual)
})

for(const existing of [false,true]){
  test('an infeasible 3+3 second '+(existing?'saved':'new')+' review returns a verified 2+2 second third card without revisiting the first two',async t=>{
    const issue='本卡仅4秒，两段时长不足；请调整为跟拍3秒、硬切全景固定3秒，另需明确切点及落点。'
    const entries=plan.map((slot,i)=>({id:'shot-'+(i+1),...slot,edit:{move:slot.move,detail:''}}))
    const final=entries[2]
    final.storyShotIds=[5,6]
    final.cuts=[{duration:2,storyShotIds:[5],visual:'模特侧身一步，冷光切至暖光。',framing:'侧面全身',camera:'跟拍侧移'},
      {duration:2,storyShotIds:[6],visual:'黑色衣身平铺于雪面。',framing:'正面全景',camera:'快速后拉至全景后固定'}]
    const draft=card(final)
    draft.duration=4;draft.cuts=structuredClone(final.cuts);draft.beats=draft.cuts.map(c=>({...draft.beats[0],...c}))
    const approved=entries.slice(0,2).map(slot=>({...card(slot),duration:slot.duration}))
    const checkpoint={plan:entries,shots:approved,draft,...(existing&&{reviewIssue:issue})}
    const stored=[],reviewed=[]
    const take='低机位随人物踏出一步，在光线转暖时剪出。'
    const landing='硬切到俯拍机位，镜头迅速拉至平铺全景，随后停稳交代衣身轮廓。'
    const timeline='0–2秒，'+take+'2–4秒，'+landing
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content),[shot]=input.shots
      assert.equal(input.schedule.length,1)
      reviewed.push(shot.id)
      assert.equal(shot.id,'shot-3')
      if(!existing&&reviewed.length===1){
        return reply({shots:[{id:shot.id,verdict:'revise',issue,fields:[{path:['cuts',0,'duration'],value:3}]}]})
      }
      assert.deepEqual(input.lockedCutTimes.map(({start,end})=>[start,end]),[[0,2],[2,4]])
      assert.equal(input.previousFinding,issue)
      assert.equal(shot.camera,draft.camera)
      assert.deepEqual(shot.cuts.map(c=>c.camera),shot.beats.map(b=>b.camera))
      assert.deepEqual(shot.cuts.map(c=>c.duration),[2,2])
      return reply({shots:[{id:shot.id,verdict:'revise',issue:'补全两景的硬切及落点。',fields:[
        {path:['cuts',0,'camera'],value:take},{path:['cuts',1,'camera'],value:landing},
        {path:['camera'],value:timeline},{path:['direction','cut'],value:timeline}]}]})
    })
    const result=await generateShots({...project,resumeStoryboard:true,storyboardCheckpoint:checkpoint,onStoryboardCheckpoint:async value=>stored.push(structuredClone(value))})
    assert.deepEqual(reviewed,existing?['shot-3']:['shot-3','shot-3'])
    assert.deepEqual(stored.map(s=>s.shots.length),existing?[3]:[2,3])
    assert.deepEqual(result.shots.slice(0,2),approved)
    assert.deepEqual(result.shots.map(s=>s.duration),[6,5,4])
    assert.deepEqual(result.shots[2].cuts.map(c=>c.visual),final.cuts.map(c=>c.visual))
    assert.deepEqual(result.shots[2].beats.map(c=>c.camera),[take,landing])
    assert.equal(result.shots[2].direction.cut,timeline)
    assert.equal(stored.at(-1).reviewIssue,undefined)
  })
}
