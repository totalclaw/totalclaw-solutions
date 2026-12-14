import test from 'node:test'
import {framePair,plannedShots} from './fixtures/cut-frames.mjs'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'
import {reviewVideoPrompts} from '../services/prompt-review.mjs'
import {applyReviews,defaultVideoPrompt,reviewInput,reviewedShot,reviewPendingShots,videoPrompt,videoReferences} from '../public/video-prompts.mjs'
import {readGenerationProgress,promptReviewTimeoutMs} from '../public/story-progress.mjs'
import {highEndCategory,premiumTreatmentRule} from '../public/creative-category.mjs'

function existingProject(){
  const shots=[
    {id:'s2',title:'沙丘',visual:'沙漠女性走过沙丘。',duration:5},
    {id:'s3',title:'膏体特写',visual:'她将口红举向太阳。',duration:5,beats:[{visual:'她举起口红。',blocking:'手从下缘进入画面。'}],sample:{state:'done',id:'old'},video:{taskId:'old'},mediaKey:'original.mp4'}
  ]
  const assets=[['lip','prop','口红',['s3']],['sand','scene','金色沙漠',['s2']],['woman','character','沙漠女性',['s2']]].map(([id,type,name,shotIds])=>({id,type,name,description:name,details:'',style:'写实',url:'data:image/jpeg;base64,fake',shotIds}))
  return {shots:plannedShots(shots),assets}
}
const subject=(type,name,assetId,direction)=>({type,name,assetId,direction})
function response(){
  return {shots:[{id:'s2',coverage:{scale:'全景',angle:'侧面',height:'平视',focus:'全身转过沙丘时切出。',...framePair('woman','整体')},subjects:[subject('scene','沙丘','sand','沙丘背景。'),subject('character','沙漠女性','woman','沿沙丘前行。')],patches:[]},
    {id:'s3',coverage:{scale:'特写',angle:'前侧面',height:'仰拍',focus:'焦点锁在膏体，手腕停稳时切出。',...framePair('lip','膏体')},subjects:[subject('prop','口红','lip','焦点跟随膏体。'),subject('character','持口红的手','woman','仅角色的手入画。'),subject('scene','沙漠天空','sand','只取虚化的天空。')],patches:[{from:'她举起口红。',to:'沙漠女性的手举起口红，保持膏体特写。'}]}]}
}
async function review(project){
  return api(new Request('http://studio/api/studio',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'reviewPrompts',input:reviewInput(project),credentials:{apiKey:'test'}})}))
}

async function streamReview(project,shotId){
  return api(new Request('http://studio/api/studio',{method:'POST',headers:{'content-type':'application/json',accept:'application/x-ndjson'},body:JSON.stringify({action:'reviewPrompts',input:{...reviewInput(project),shotId},credentials:{apiKey:'test'}})}))
}
const writerReply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})

test('reviewing a saved continuous shot preserves its lateral track and supporting tilt on the first submission',async t=>{
  const p=existingProject(),shot=p.shots[1]
  // The saved previous shot carries a director note on a separate line.
  // That earlier setup stays in the recap, outside the current take's checks.
  p.shots[0].camera='围绕沙丘转半圈。\n运镜与切点：环绕后停稳。'
  const track='摄影机沿桌沿横移，同时轻微上摇，让膏体始终在焦内。'
  const cut='保持俯仰角，横移到亮边掠过膏体的瞬间切出。'
  shot.edit={move:'横移',detail:''}
  shot.camera=track
  shot.beats[0].camera=track
  shot.direction={cut}
  const row=response().shots[1]
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    calls++
    return writerReply({shots:[row]})
  })
  const result=await readGenerationProgress(await streamReview(p,shot.id),()=>{},'reviewPrompts')
  assert.equal(calls,1)
  applyReviews(p,result.reviews,shot.id)
  const prompt=videoPrompt(p,shot)
  assert.ok(prompt.includes('运镜：'+track))
  assert.ok(prompt.includes('运镜与切点：'+cut))
  assert.match(prompt,/本镜主运镜：横移/)
})

test('a dressing insert hard-cuts to a finished full-length look in one video, preserving shot timings and different camera moves',async()=>{
  const cuts=[
    {duration:2,storyShotIds:[2],framing:'特写，袖口位于画面左侧。',visual:'手从黑色羽绒服的袖口伸出，袖口回弹。',camera:'固定机位。'},
    {duration:3,storyShotIds:[3],framing:'全景，背面平视。',visual:'模特已穿好黑色羽绒服，背向镜头，逆光勾出全身轮廓。',camera:'拉远至地平线。'}
  ]
  const shot={id:'dressed',title:'衣袖与剪影',duration:5,framing:cuts[0].framing,visual:cuts.map(c=>c.visual).join(' '),cuts,
    edit:{move:'固定',detail:cuts[0].visual},beats:cuts.map(c=>({visual:c.visual,camera:c.camera}))}
  const project={shots:[{id:'before',duration:4,title:'衣料',visual:'缝线的轮廓。',edit:{move:'推近',detail:''}},shot],
    assets:[{id:'coat',type:'prop',name:'黑色羽绒服',shotIds:['dressed'],url:'coat.png'}]}
  const row={id:shot.id,subjects:[subject('prop','黑色羽绒服','coat','当前镜可见的绗缝与轮廓。')],patches:[],
    coverage:{scale:'特写',angle:'侧面',height:'平视',focus:'焦点落在袖口。',opening:framePair('coat','袖口').opening,closing:framePair('coat','整体','背面').closing}}
  async function run(editDraft=false){
    return reviewVideoPrompts({...reviewInput(project),shotId:shot.id},async(_opts,rule,input,_budget,validate)=>{
      if(!input.catalog)return validate({productShowcase:true,plan:project.shots.map(s=>({id:s.id,...s.edit}))})
      const target=input.targets[0]
      assert.match(rule,/逐段复核/)
      assert.deepEqual(target.cuts.map(c=>[c.start,c.end]),[[0,2],[2,5]])
      assert.ok(target.cuts[0].取景要求)
      assert.equal(target.cuts[1].取景要求,undefined)
      assert.deepEqual(target.allowedScales,['特写','大特写'])
      assert.ok(target.editableLines.every(line=>line.label!=='剪辑'))
      if(!editDraft){
        const wrong=structuredClone(row)
        wrong.patches=[{lineId:target.editableLines.find(l=>l.text===cuts[0].visual).id,to:cuts[0].visual+'模特的全身入画。'}]
        assert.throws(()=>validate({shots:[wrong]}),/穿戴|接触点/)
      }
      return validate({shots:[row]})
    })
  }
  const {reviews:[review]}=await run()
  assert.match(review.prompt,/卡内首镜机位：[\s\S]+0–2 秒[\s\S]+剪辑：切入[\s\S]+2–5 秒\n剪辑：硬切[\s\S]+景别：全景[\s\S]+运镜：拉远/)
  assert.doesNotMatch(review.prompt,/本镜主运镜：|本镜主机位：/)
  assert.deepEqual(review.assetIds,['coat'])
  assert.equal(review.coverage.closing.crop,'完整主体')
  shot.promptDraft={assetIds:review.assetIds,text:review.prompt.replace('2–5 秒\n剪辑：硬切','3–5 秒').replace('拉远至地平线','拉远至地平线，停在衣摆落稳的一刻')}
  const {reviews:[edited]}=await run(true)
  assert.match(edited.prompt,/2–5 秒\n剪辑：硬切/)
  assert.match(edited.prompt,/停在衣摆落稳的一刻/)
  assert.doesNotMatch(edited.prompt,/3–5 秒/)
})

test('a product-only three-cut card keeps the selected treatment, fast track and timed functional detail through video review',async()=>{
  const detail='喷头按下，雾束从喷口向右展开。'
  const cuts=[
    {duration:1,storyShotIds:[1],framing:'中景，正面。',visual:'香水瓶立在岩台上。',camera:'快速横移，越过岩棱后停在瓶肩。'},
    {duration:3,storyShotIds:[2],framing:'大特写，侧面。',visual:detail,camera:'向上俯仰，随细雾轻轻上摇。'},
    {duration:2,storyShotIds:[3],framing:'全景，背面。',visual:'香水瓶四周的金色喷雾渐薄。',camera:'拉远。'}
  ]
  const shot={id:'perfume',duration:6,visual:cuts[0].visual,cuts,edit:{move:'横移',detail}}
  const story={id:'display',category:highEndCategory,premiumTreatment:'productOnly'}
  const project={stories:[story],selected:story.id,shots:[shot,{id:'next',duration:4,visual:'石纹。'}],
    assets:[{id:'bottle',type:'prop',name:'香水瓶',url:'bottle.jpg',shotIds:['perfume']}]}
  const row={id:shot.id,subjects:[subject('prop','香水瓶','bottle','沿用同一瓶身和喷头。')],patches:[],
    coverage:{scale:'中景',angle:'正面',height:'平视',focus:'瓶肩转折。',...framePair('bottle','整体')}}
  const {reviews:[review]}=await reviewVideoPrompts({...reviewInput(project),shotId:shot.id},async(_opts,rule,input,_budget,validate)=>{
    assert.ok(rule.includes(premiumTreatmentRule('productOnly')))
    if(input.locked){
      assert.deepEqual(input.story,story)
      const plan=[{id:shot.id,...shot.edit},{id:'next',move:'推近',detail:''}]
      assert.throws(()=>validate({productShowcase:false,plan}),err=>err.reviewPath?.join('/')==='productShowcase')
      return validate({productShowcase:true,plan})
    }
    assert.equal(input.targets[0].cuts.length,3)
    const wrong=structuredClone(row)
    wrong.patches=[{lineId:input.targets[0].editableLines.find(l=>l.text===detail).id,to:'侧面瓶身。'}]
    const corrected=validate({shots:[wrong]})
    assert.equal(corrected[0].corrected,true)
    return corrected
  })
  assert.match(review.prompt,/0–1 秒[\s\S]*1–4 秒\n剪辑：硬切\n画面：喷头按下[\s\S]*4–6 秒\n剪辑：硬切[\s\S]*运镜：拉远/)
  assert.match(review.prompt,/0–1 秒[\s\S]*运镜：快速横移，越过岩棱后停在瓶肩。\s+1–4 秒\n剪辑：硬切[\s\S]*运镜：向上俯仰，随细雾轻轻上摇。/)
  assert.ok(!review.prompt.includes(premiumTreatmentRule('productOnly')))
  assert.equal(review.coverage.opening.crop,'完整主体')
  assert.equal(review.coverage.closing.crop,'完整主体')
})

test('a review can select the specific timed visual for a newly planned product detail',async()=>{
  const detail='耳机落回盒中，盒盖闭合，正面的指示灯亮起。'
  const shots=[{id:'case',title:'收束',duration:5,edit:{move:'横移',detail},cuts:[
    {duration:2,storyShotIds:[1],visual:'耳机从侧面掠过。',framing:'近景，侧面。',camera:'横移。'},
    {duration:3,storyShotIds:[2],visual:'充电盒陈列在台面。',framing:'特写，正面。',camera:'固定。'}
  ]}]
  const assets=[{id:'earbuds',name:'耳机及充电盒',type:'prop',shotIds:['case'],hasImage:true}]
  const {reviews:[result]}=await reviewVideoPrompts({shots,assets},async(_options,_rule,input,_budget,validate)=>{
    const row={id:'case',subjects:[subject('prop','耳机及充电盒','earbuds','按本镜取景展示耳机和充电盒。')],patches:[]}
    const allowed=input.targets[0].editableLines.filter(l=>l.label==='画面')
    assert.equal(allowed.length,2)
    assert.throws(()=>validate({shots:[row]}),error=>error.reviewPath.at(-1)==='detailLineId'&&error.message.includes(allowed[1].id))
    return validate({shots:[{...row,detailLineId:allowed[1].id}]})
  })
  assert.ok(result.prompt.includes('0–2 秒\n剪辑：切入\n画面：耳机从侧面掠过。'))
  assert.ok(result.prompt.includes('2–5 秒\n剪辑：硬切\n画面：'+detail))
  assert.ok(!result.prompt.includes('画面：充电盒陈列在台面。'))
  assert.equal(result.corrected,true)
})

test('a detail present only in the recap of a legacy draft must still be filmed in the current timeline',async()=>{
  const detail='盒盖闭合，指示灯随即亮起。'
  const recap='前一个分镜描述：\n0–2 秒\n画面：'+detail
  const shot={id:'case',title:'盒盖',duration:5,visual:'耳机盒置于台面。',edit:{move:'固定',detail},
    promptDraft:{assetIds:['p'],text:recap+'\n\n---\n\n用户补充：保持逆光。'}}
  const {reviews:[result]}=await reviewVideoPrompts({shots:[shot],assets:[{id:'p',type:'prop',name:'耳机盒',shotIds:['case'],hasImage:true}]},
    async(_options,_rule,input,_budget,validate)=>{
      assert.equal(input.targets[0].editableLines.filter(l=>l.section==='当前分镜的分段描述'&&l.label==='画面').length,1)
      return validate({shots:[{id:'case',subjects:[subject('prop','耳机盒','p','近看盒盖和灯。')],patches:[]}]})
    })
  assert.ok(result.prompt.includes(recap))
  assert.ok(result.prompt.includes('用户补充：保持逆光。'))
  assert.match(result.prompt,/当前分镜的分段描述：[\s\S]*0–5 秒\n画面：盒盖闭合，指示灯随即亮起。/)
})

test('shot 2 accepts ordinary camera wording once and writes a consistent opening without changing the shot or its neighbours',async t=>{
  const p=existingProject(),shot=p.shots[1]
  shot.beats[0].framing='从微距特写起拍，随后拉远至中景。'
  p.shots[0].review={version:3,prompt:'首镜已通过',assetIds:['woman','sand']}
  const first=structuredClone(p.shots[0])
  const row=response().shots[1]
  Object.assign(row.coverage,{scale:'微距特写',angle:'右前方45°',height:'略微俯视',focus:'焦点落在膏体边缘。\n停稳后切出。'})
  row.coverage.opening.size='75%'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    assert.match(JSON.parse(init.body).messages[0].content,/"coverage":\{"scale".*"opening":\{"assetId"/)
    return writerReply({shots:[row]})
  })
  const reply=await streamReview(p,shot.id)
  const {reviews}=await readGenerationProgress(reply,()=>{},'reviewPrompts')
  applyReviews(p,reviews,shot.id)
  assert.equal(calls,1)
  assert.deepEqual(p.shots[0],first)
  assert.equal(shot.review.coverage.opening.size,75)
  assert.match(shot.review.prompt,/本镜主机位：前侧面、俯拍、大特写。焦点落在膏体边缘。 停稳后切出。/)
  assert.match(shot.review.prompt,/随后拉远至中景/)
})

test('camera fields reuse clear first-frame evidence and independently repair unresolved height with the other fields intact',async t=>{
  const p=existingProject(),shot=p.shots[1],row=response().shots[1]
  shot.framing='近景转为特写'
  delete row.coverage.scale
  delete row.coverage.angle
  delete row.coverage.height
  delete row.coverage.focus
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    if(++calls===1)return writerReply({shots:[row]})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'coverage','height'])
    return writerReply({replacement:'眼平'})
  })
  const result=await readGenerationProgress(await streamReview(p,shot.id),()=>{},'reviewPrompts')
  const {coverage,prompt,assetIds}=result.reviews[0]
  assert.equal(calls,2)
  assert.deepEqual([coverage.scale,coverage.angle,coverage.height,coverage.focus],['近景','侧面','平视',row.coverage.opening.visual])
  assert.deepEqual(assetIds,['woman','sand','lip'])
  assert.match(prompt,/沙漠女性的手举起口红/)
})

test('a dressing insert keeps its crop even if the model returns a valid wider camera label',async()=>{
  const p=existingProject(),shot=p.shots[1]
  shot.visual='她换上皮衣。';shot.framing='特写'
  const row=response().shots[1]
  row.coverage.scale='medium shot'
  await assert.rejects(reviewVideoPrompts({...reviewInput(p),shotId:shot.id},(_opts,_rule,input,_budget,validate)=>{
    assert.deepEqual(input.targets[0].allowedScales,['特写','大特写'])
    return validate({shots:[row]})
  }),err=>err.reviewPath?.join('/')==='shots/0/coverage/scale'&&err.message.includes('特写、大特写'))
})

test('prompt review saves each shot, resumes after interruption, and carries the legacy edit plan across requests',async t=>{
  let project=existingProject(),plans=0,failSecond=true,saved
  const requests=[],updates=[],rows=response().shots
  const plan=project.shots.map(({id,edit})=>({id,...edit}))
  project.shots.forEach(s=>delete s.edit)
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.locked){plans++;return writerReply({productShowcase:false,plan})}
    const id=input.targets[0].id
    requests.push(id)
    assert.equal(input.targets.length,1)
    if(id==='s3'&&failSecond)return Response.json({}, {status:502})
    if(id==='s3')assert.equal(input.lockedCoverage[0].id,'s2')
    return writerReply({shots:rows.filter(row=>row.id===id)})
  })
  const request=async(p,id)=>readGenerationProgress(await streamReview(p,id),message=>updates.push(message),'reviewPrompts')
  const save=async()=>{saved=structuredClone(project)}
  await assert.rejects(reviewPendingShots(project,true,request,save))
  assert.ok(reviewedShot(saved,saved.shots[0]))
  assert.equal(saved.shots[1].promptReviewPending,true)
  project=structuredClone(saved)
  failSecond=false
  await reviewPendingShots(project,true,request,save)
  assert.deepEqual(requests,['s2','s3','s3'])
  assert.equal(plans,1)
  assert.ok(updates.some(message=>message.includes('第 2 / 2 镜')))
  assert.ok(project.shots.every(s=>reviewedShot(project,s)))
  assert.equal(project.shots[1].mediaKey,'original.mp4')
})

test('prompt review caps recurring validation errors and reports a targeted repair before success',async t=>{
  const project=existingProject()
  const row=response().shots[0]
  const invalid={...row,subjects:[]}
  let canRepair=false,requests=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    requests++
    const {messages}=JSON.parse(init.body)
    if(messages.length===2)return writerReply({shots:[invalid]})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0])
    return writerReply({replacement:canRepair?row:invalid})
  })
  const updates=[]
  const run=async()=>readGenerationProgress(await streamReview(project,'s2'),msg=>updates.push(msg),'reviewPrompts')
  await assert.rejects(run(),err=>err.status===422&&err.message==='本次提示词复核未能完成。'&&/出镜主体缺失/.test(err.reviewIssue))
  assert.equal(requests,4)
  canRepair=true
  const result=await run()
  assert.equal(result.reviews[0].id,'s2')
  assert.match(updates.at(-1),/第 1 \/ 2 镜.*自动修正 1/)
})

test('a stalled prompt review releases on either deadline and leaving the page cancels the upstream call',async t=>{
  const timeout=AbortSignal.timeout.bind(AbortSignal)
  let deadline=90000,upstream
  t.mock.method(AbortSignal,'timeout',ms=>timeout(ms===deadline?20:ms))
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    upstream=init.signal
    return new Promise((_resolve,reject)=>upstream.addEventListener('abort',()=>reject(upstream.reason),{once:true}))
  })
  const timer=setTimeout(()=>{},2000)
  try{
    for(deadline of [90000,promptReviewTimeoutMs()]){
      const res=await streamReview(existingProject(),'s2')
      await assert.rejects(readGenerationProgress(res,()=>{},'reviewPrompts'),err=>err.status===504&&/复核等待超时/.test(err.message))
      assert.ok(upstream.aborted)
    }
    deadline=0
    const reader=(await streamReview(existingProject(),'s3')).body.getReader()
    await reader.read()
    await reader.cancel()
    assert.ok(upstream.aborted)
  }finally{clearTimeout(timer)}
})

test('a featured skirt and its identifiable wearer have separate anchors; an incidental watch is part of the look',async()=>{
  const shot={id:'s',title:'裙摆展开',visual:'林晴正脸入画，身穿红裙，腕上戴着手表，转身展示裙摆。',duration:6}
  const skirt={id:'skirt',type:'prop',name:'红裙',shotIds:['s'],url:'skirt.jpg'}
  const actor={id:'lin',type:'character',name:'林晴',shotIds:['s'],url:'actor.jpg',look:{identity:'林晴',state:'红裙',wearableIds:['skirt']}}
  const project={brief:'为红裙拍一支广告',shots:[shot],assets:[actor,skirt]}
  const rows={id:'s',patches:[],subjects:[subject('character','林晴','lin','随转身保持身份连续。'),
    subject('prop','手表',null,'腕上的日常搭配。')]}
  const run=(opts,system,input,budget,validate)=>{
    assert.equal(input.creativeBrief.brief,project.brief)
    assert.throws(()=>validate({shots:[rows]}),/穿戴商品|道具|红裙/)
    return validate({shots:[{...rows,subjects:[...rows.subjects,subject('prop','红裙','skirt','转身展开裙摆。')]}]})
  }
  const {reviews}=await reviewVideoPrompts(reviewInput(project),run)
  applyReviews(project,reviews)
  assert.deepEqual(reviews[0].assetIds,['lin','skirt'])
  assert.match(reviews[0].prompt,/红裙.*同一件物品只出现一次/)
  assert.doesNotMatch(reviews[0].prompt,/手表 的参考图/)
  skirt.url=''
  await assert.rejects(reviewVideoPrompts(reviewInput(project),run),err=>/道具「红裙」/.test(err.message)&&!err.message.includes('手表'))
})

test('a reviewed featured item stays bound through pronouns and aliases until an edit takes it off screen',async()=>{
  const brief='给蓝牙音箱拍广告'
  const shot={id:'s',title:'转台',visual:'镜头靠近，它在展台上转动。',duration:5}
  const item={id:'device',type:'prop',name:'晨雾一号',featuredSources:['蓝牙音箱'],shotIds:['s'],url:'device.jpg'}
  const stage={id:'stage',type:'scene',name:'展台',shotIds:['s'],url:'stage.jpg'}
  const project={brief,featuredSources:['蓝牙音箱'],featuredSourceBrief:brief,shots:[shot],assets:[stage,item]}
  const run=(name,offscreen=[])=>reviewVideoPrompts(reviewInput(project),(_opts,_rule,_input,_budget,validate)=>{
    const subjects=[subject('scene','展台','stage','沿用展台。')]
    if(name)subjects.push(subject('prop',name,null,'随转动展现外形。'))
    return validate({shots:[{id:'s',subjects,patches:[],offscreen}]})
  })
  for(const name of [undefined,'蓝牙音箱','单品','它']){
    const {reviews}=await run(name,[{assetId:'device',reason:'原镜头没有写全名。'}])
    assert.deepEqual(reviews[0].assetIds,['stage','device'])
    assert.match(reviews[0].prompt,/晨雾一号 的参考图/)
  }
  shot.promptDraft={text:'只取展台空景，商品移到画外。',assetIds:['stage']}
  const {reviews}=await run(undefined,[{assetId:'device',reason:'用户改为展台空景。'}])
  assert.deepEqual(reviews[0].assetIds,['stage'])
})

test('an identified actor’s hand inherits her reference; a different anonymous hand elsewhere in the film does not',async()=>{
  const shots=plannedShots([
    {id:'face',visual:'林晴正脸清晰入画，背着蓝色书包走向门口。'},
    {id:'owner',visual:'林晴的右手扣住蓝色书包的搭扣，画面裁到手腕。'},
    {id:'other',visual:'另一位匿名者的右手伸入画面，接过蓝色书包。全片只见此人的手。'},
  ].map(s=>({...s,title:s.id,duration:5})))
  const bag={id:'bag',type:'prop',name:'蓝色书包',url:'bag.jpg',shotIds:shots.map(s=>s.id)}
  const actor={id:'lin',type:'character',name:'林晴',url:'actor.jpg',shotIds:['face','owner'],closeups:[{shotId:'owner',part:'右手'}]}
  const project={brief:'书包广告',assets:[actor,bag],shots}
  for(const id of ['owner','other']){
    const known=id==='owner'
    const result=await reviewVideoPrompts({...reviewInput(project),shotId:id},(opts,rule,input,budget,validate)=>validate({shots:[{
      id,patches:[],coverage:{scale:'特写',angle:known?'侧面':'前侧面',height:'平视',focus:'焦点在书包扣。',...framePair('bag',known?'搭扣':'背带')},
      subjects:[subject('prop','蓝色书包','bag','蓝色书包清晰入画。'),subject('character',known?'林晴的右手':'右手',known?null:'lin','只取右手。')],
    }]}))
    applyReviews(project,result.reviews,id)
    assert.deepEqual(result.reviews[0].assetIds,known?['lin','bag']:['bag'])
    if(known)assert.match(result.reviews[0].prompt,/林晴.*右手入画时沿用/)
    else assert.doesNotMatch(result.reviews[0].prompt,/角色 林晴 的参考图/)
  }
  // The face was established in shot one. If that actor's reference really
  // is missing, ask for the person even when the current shot shows a hand.
  const withoutActor=reviewInput({...project,assets:[bag]})
  await assert.rejects(reviewVideoPrompts({...withoutActor,shotId:'owner'},(opts,rule,input,budget,validate)=>validate({shots:[{
    id:'owner',patches:[],subjects:[subject('character','林晴的右手',null,'只见局部。'),subject('prop','蓝色书包','bag','扣合书包。')],
  }]})),err=>/角色「林晴」/.test(err.message)&&!err.message.includes('「林晴的右手」'))
})
test('backend reviews generated drafts and beats, repairs legacy links in submission order and preserves existing footage',async t=>{
  const project=existingProject(),shot=project.shots[1]
  assert.equal(reviewedShot(project,shot),false)
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    assert.equal(input.targets[1].beats[0].blocking,'手从下缘进入画面。')
    assert.ok(!JSON.stringify(input).includes('data:image'))
    assert.ok(input.targets[1].draft.includes('口红 的参考图是 {{Mixed 1}}'))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(response())}}]})
  })
  const res=await review(project);assert.equal(res.status,200)
  applyReviews(project,(await res.json()).reviews)
  assert.deepEqual(videoReferences(project,shot).map(a=>a.id),['woman','sand','lip'])
  assert.ok(reviewedShot(project,shot));assert.equal(shot.mediaKey,'original.mp4');assert.equal(shot.sample.id,'old');assert.ok(shot.promptChanged)
  const text=videoPrompt(project,shot)
  assert.match(text,/口红 的参考图是 \{\{Mixed 3\}\}/);assert.match(text,/沙漠女性的手举起口红，保持膏体特写/);assert.match(text,/仅角色的手入画/)
  assert.ok(!videoPrompt(project,project.shots[0]).includes('口红 的参考图是'))
})
test('unresolved entities and missing pictures block the draft before it is returned',async t=>{
  const project=existingProject();project.assets[0].url=''
  const result=response()
  result.shots[1].subjects.push(subject('prop','手镜',null,'手持展示。'))
  t.mock.method(globalThis,'fetch',async()=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]}))
  const res=await review(project),body=await res.json()
  assert.equal(res.status,422);assert.match(body.error,/膏体特写.*口红/);assert.match(body.error,/手镜/);assert.equal(body.reviews,undefined)
  // 页面据此自动再复核：把局部并回已有资产或删去，而不是停在报错上
  assert.match(body.reviewIssue,/手镜/);assert.match(body.reviewIssue,/assetId/)
})

test('a scene-only shot can film its material close-up on the scene itself',async()=>{
  // 楼盘 / 空间类广告只有场景：特写落在建筑的材质或结构上，不必编一个没有参考图的道具
  const detail='金属檐口的拉丝纹理在侧光下泛起细光。'
  const shots=[{id:'street',title:'街景',duration:4,visual:'商业街全景。',edit:{move:'横移',detail:''}},
    {id:'eave',title:'檐口',duration:5,visual:detail,edit:{move:'推近',detail}}]
  const assets=[{id:'mall',name:'商业街区',type:'scene',shotIds:['street','eave'],hasImage:true}]
  const {reviews:[result]}=await reviewVideoPrompts({shots,assets,shotId:'eave'},async(_o,_r,_i,_b,validate)=>
    validate({shots:[{id:'eave',subjects:[subject('scene','商业街区','mall','只取檐口一段。')],patches:[]}]}))
  assert.deepEqual(result.assetIds,['mall'])
  assert.match(result.prompt,/金属檐口的拉丝纹理/)
})

test('camera review catches a repeated setup across a cutaway, a wardrobe change and a batch boundary',async ()=>{
  const shots=plannedShots(Array.from({length:7},(_,i)=>({id:'s'+i,duration:5,title:'镜头'+i,visual:'停在原位。',framing:'中景'})))
  const assets=[
    {id:'before',name:'阿凯 · 夹克',type:'character',look:{identity:'阿凯'},shotIds:['s0']},
    {id:'after',name:'阿凯 · 皮衣',type:'character',look:{identity:'阿凯'},shotIds:['s6']},
    {id:'other',name:'路人',type:'character',shotIds:['s1']},
    {id:'street',name:'街道',type:'scene',shotIds:shots.map(s=>s.id)}
  ].map(a=>({...a,url:'image'}))
  const project={shots,assets},original={angle:'正面',height:'平视',scale:'中景',focus:'沿原轴线看向街口。'}
  shots[0].review={version:1,prompt:'原镜头',assetIds:['before','street']}
  assert.equal(reviewedShot(project,shots[0]),false)
  const result=await reviewVideoPrompts(reviewInput(project),async(_opts,_rule,input,_budget,validate)=>{
    const rows=input.targets.map(s=>({id:s.id,patches:[],coverage:{...original,...framePair(assets.find(a=>a.shotIds.includes(s.id)).id,'整体')},
      subjects:assets.filter(a=>a.shotIds.includes(s.id)).map(a=>subject(a.type,a.name,a.id,'保留出镜范围。'))}))
    if(rows[0].id==='s6'){
      assert.ok(input.lockedCoverage.some(c=>c.id==='s0'))
      assert.throws(()=>validate({shots:rows}),/s0.*重复/)
      rows[0].coverage={angle:'前侧面',height:'平视',scale:'近景',focus:'保持原视线，停在眼神落点。',...framePair('after','眼部')}
      assert.throws(()=>validate({shots:rows}),/首段仍写/)
      rows[0].patches=[{from:'景别：中景',to:'景别：近景'}]
    }
    return validate({shots:rows})
  })
  applyReviews(project,result.reviews)
  assert.ok(shots.every(s=>reviewedShot(project,s)))
  const prompt=videoPrompt(project,shots[6])
  assert.match(prompt,/本镜主机位：前侧面、平视、近景/)
  assert.match(prompt,/景别：近景/)
  assert.doesNotMatch(videoPrompt(project,shots[2]),/本镜主机位/)
})

test('single-shot review protects a recurring product setup on both sides including the neighbouring filmed take',async ()=>{
  const project={shots:plannedShots(['a','b','c'].map(id=>({id,duration:5,title:id,visual:'杯身停稳。'}))),
    assets:[{id:'cup',type:'prop',name:'水杯',shotIds:['a','b','c'],url:'image'}]}
  const setup={angle:'正面',height:'平视',scale:'近景',focus:'焦点在杯沿。'}
  project.shots[0].review={version:1,assetIds:['cup'],prompt:'原片',coverage:setup}
  project.shots[2].review={version:1,assetIds:['cup'],prompt:'修订',coverage:{...setup,angle:'侧面'}}
  project.shots[2].sample={id:'old',prompt:'当前分镜的分段描述：\n本镜主机位：前侧面、俯拍、特写。杯口停稳。'}
  project.shots[2].video={url:'existing.mp4',taskId:'old'}
  const result=await reviewVideoPrompts({...reviewInput(project),shotId:'b'},async(_opts,_rule,input,_budget,validate)=>{
    assert.deepEqual(input.targets.map(s=>s.id),['b'])
    const row={id:'b',patches:[],subjects:[subject('prop','水杯','cup','杯沿清晰。')]}
    for(const locked of input.lockedCoverage){
      row.coverage={...locked,focus:'焦点在杯沿。'}
      assert.throws(()=>validate({shots:[row]}),/重复/)
    }
    row.coverage={...setup,angle:'侧面',height:'仰拍',scale:'大特写',...framePair('cup','杯沿')}
    return validate({shots:[row]})
  })
  applyReviews(project,result.reviews,'b')
  assert.match(videoPrompt(project,project.shots[1]),/侧面、仰拍、大特写/)
  assert.equal(project.shots[2].video.url,'existing.mp4')
})

test('an unresolved alias is repaired only in its shot and a malformed repair keeps the original draft',async t=>{
  const project=existingProject(),initial=response()
  initial.shots[1].subjects[1].assetId=null
  let rounds=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    let result=initial
    if(++rounds>1){
      const fix=JSON.parse(messages.at(-1).content)
      assert.deepEqual(fix.path,['shots',1])
      assert.match(fix.issue,/局部归属/)
      assert.deepEqual(JSON.parse(messages.at(-2).content),initial)
      result=rounds===2?{unrelated:'这轮没有返回修正值'}:{replacement:response().shots[1]}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  const res=await review(project)
  assert.equal(res.status,200);assert.equal(rounds,3)
  const {reviews}=await res.json()
  assert.deepEqual(reviews.map(r=>r.assetIds),[['woman','sand'],['woman','sand','lip']])
  assert.equal(project.shots[1].mediaKey,'original.mp4')
})

test('perfume edit rejects three similar full-bottle openings despite distinct camera labels and repairs timed cuts',async()=>{
  const shots=plannedShots([
    {id:'a',title:'悬浮初现',duration:6,framing:'中近景',visual:'瓶身悬浮。'},
    {id:'b',title:'旋光与雾',duration:5,framing:'近景转特写，起始瓶身占画面二分之一',beats:[{visual:'瓶盖上掠过高光。'},{visual:'薄雾掠过切面。'}]},
    {id:'c',title:'悬线揭示与落定',duration:4,framing:'全景',visual:'细线连接瓶盖与木枝。'}
  ])
  const assets=[{id:'bottle',name:'金色香水瓶',type:'prop',url:'product.jpg',shotIds:['a','b','c']},{id:'line',name:'细线',type:'prop',url:'line.jpg',shotIds:['c']}]
  const project={shots,assets}
  const views=['正面','前侧面','正面'],scales=['中近景','特写','全景']
  const rows=shots.map((s,i)=>({id:s.id,subjects:assets.filter(a=>a.shotIds.includes(s.id)).map(a=>subject('prop',a.name,a.id,'依剧情入画。')),patches:[],
    coverage:{scale:scales[i],angle:views[i],height:'平视',focus:'保持悬浮轴线。',...framePair('bottle','整体',views[i],45-i*3)}}))
  for(const [i,s] of shots.entries()){
    const {scale,angle,height,focus}=rows[i].coverage
    s.review={version:1,prompt:'旧版',assetIds:rows[i].subjects.map(a=>a.assetId),coverage:{scale,angle,height,focus}}
    s.sample={id:s.id,state:'done',prompt:'当前分镜的分段描述：\n画面：居中的金色瓶身。'};s.video={taskId:s.id,url:s.id+'.mp4'}
    assert.equal(reviewedShot(project,s),false)
  }
  const {reviews}=await reviewVideoPrompts(reviewInput(project),async(_opts,_rule,input,_budget,validate)=>{
    assert.match(input.context[0].filmedCamera,/居中的金色瓶身/)
    assert.throws(()=>validate({shots:rows}),/a.*前镜尾帧与本镜首帧/)
    Object.assign(rows[1].coverage,framePair('bottle','喷头','侧面',90))
    assert.throws(()=>validate({shots:rows}),/首段仍写/)
    rows[1].patches=[{from:'近景转特写，起始瓶身占画面二分之一',to:'特写，喷头边缘直接切入，瓶身其余部分在画外'}]
    assert.throws(()=>validate({shots:rows}),/a.*两镜首帧/)
    Object.assign(rows[2].coverage,framePair('line','连接点','仰视',35))
    rows[2].coverage.scale='特写'
    rows[2].patches=[{from:'景别：全景',to:'景别：特写，随后拉远揭示悬挂位置'}]
    return validate({shots:rows})
  })
  applyReviews(project,reviews)
  assert.ok(shots.every(s=>reviewedShot(project,s)&&s.promptChanged&&s.video.url===s.id+'.mp4'))
  const prompt=videoPrompt(project,shots[1])
  assert.match(prompt,/0–3 秒\n切入首帧：金色香水瓶，主体局部，侧面/)
  assert.match(prompt,/3–5 秒[\s\S]*切出尾帧：/)
  assert.doesNotMatch(prompt,/起始瓶身占画面二分之一/)
  assert.match(videoPrompt(project,shots[2]),/切入首帧：细线/)
  // When redoing the middle shot, even a unique opening must cut into the
  // existing next take without repeating its first frame.
  const next=shots[2]
  next.sample.coverage=next.review.coverage
  next.review={...next.review,coverage:{...next.review.coverage,opening:{...next.review.coverage.opening,subject:'prop:bottle'}}}
  await reviewVideoPrompts({...reviewInput(project),shotId:'b'},async(_opts,_rule,input,_budget,validate)=>{
    const row=structuredClone(rows[1])
    row.subjects.push(subject('prop','细线','line','焦点从瓶盖移向线结。'))
    row.coverage.closing=rows[2].coverage.opening
    assert.throws(()=>validate({shots:[row]}),/c.*本镜尾帧与后镜首帧/)
    assert.ok(input.lockedCoverage.some(c=>c.opening?.subject==='prop:line'))
    return validate({shots:[rows[1]]})
  })
})

test('a sleeve resilience demonstration keeps its medium framing through video review and submission',async()=>{
  const visual='一只手臂伸入羽绒服的袖筒，面料被撑开又迅速回弹，蓬松度清晰可见。'
  const shots=plannedShots([{id:'a',duration:4,visual,framing:'中景',camera:'固定'},{id:'b',duration:6,visual:'羽绒服在逆光中定格。'}])
  const project={brief:'拍羽绒服广告',shots,assets:[{id:'coat',name:'羽绒服',type:'prop',shotIds:['a','b'],url:'coat.jpg'}]}
  const result=await reviewVideoPrompts({...reviewInput(project),shotId:'a'},async(_opts,_rule,input,_budget,validate)=>{
    const [target]=input.targets
    assert.equal(target.allowedScales,undefined);assert.equal(target.取景要求,undefined)
    const row={id:'a',subjects:[subject('prop','羽绒服','coat','保持袖筒的绗缝纹路。')],patches:[],
      coverage:{scale:'中景',angle:'侧面',height:'平视',focus:'袖管撑开再回弹。',...framePair('coat','袖管')}}
    return validate({shots:[row]})
  })
  applyReviews(project,result.reviews,'a')
  const prompt=videoPrompt(project,shots[0])
  assert.match(prompt,/景别：中景/);assert.ok(prompt.includes(visual))
  assert.doesNotMatch(prompt,/穿戴取景边界|整个穿脱过程/)
})

test('reopening a dressed model shot clears obsolete wardrobe metadata and generated crops, including requests from older clients',async()=>{
  const project=existingProject(),shot=project.shots[0]
  const actual='她身穿羽绒服走过沙丘，双手插入口袋。'
  shot.visual=actual
  shot.framing='全景'
  shot.wardrobeChanges=[{identity:'沙漠女性',before:'便服',after:'羽绒服'}]
  const references=videoReferences(project,shot).map(a=>a.id)
  const old=defaultVideoPrompt(project,{...shot,visual:'她换上羽绒服。'}).replace('画面：她换上羽绒服。','画面：'+actual)
  const note='用户指定：保留衣料特写作插入画面。'
  shot.promptDraft={assetIds:references,text:old+'\n'+note}
  shot.review={version:3,assetIds:references,prompt:old,defaultPrompt:old,coverage:{scale:'大特写'}}
  assert.equal(reviewedShot(project,shot),false)
  assert.doesNotMatch(defaultVideoPrompt(project,shot),/穿戴取景边界|整个穿脱过程/)
  const refreshed=videoPrompt(project,shot)
  assert.ok(refreshed.includes(note))
  assert.doesNotMatch(refreshed,/穿戴取景边界|只取接触点所需的局部外观|沿原机位保持特写/)
  const input=reviewInput(project),s=input.shots[0]
  assert.equal(s.wardrobeChanges,undefined);assert.equal(s.coverage,undefined)
  Object.assign(s,{wardrobeChanges:shot.wardrobeChanges,promptDraft:shot.promptDraft})
  const {reviews}=await reviewVideoPrompts({...input,shotId:s.id},async(_opts,_rule,payload,_budget,validate)=>{
    assert.equal(payload.context[0].wardrobeChanges,undefined)
    if(!payload.catalog)return validate({productShowcase:false,plan:project.shots.map(s=>({id:s.id,...s.edit}))})
    const [target]=payload.targets
    assert.equal(target.allowedScales,undefined);assert.equal(target.取景要求,undefined)
    assert.ok(target.draft.includes(actual));assert.ok(target.draft.includes(note))
    assert.doesNotMatch(target.draft,/穿戴取景边界|整个穿脱过程/)
    return validate({shots:[response().shots[0]]})
  })
  applyReviews(project,reviews,s.id)
  assert.ok(reviewedShot(project,shot))
  assert.match(videoPrompt(project,shot),/景别：全景/)
})

test('a saved dressing take is re-reviewed until both timed action and reference use stay inside the crop',async t=>{
  const unsafe='固定拉链特写，另一侧已经穿好皮衣。'
  const safe='指尖捏住唯一的拉链头向上移动两厘米。'
  const shot={id:'shot-2',title:'路边换装',duration:5,visual:'阿凯穿上皮衣。',framing:'极近特写',
    wardrobeChanges:[{identity:'阿凯',before:'普通夹克',after:'黑色皮衣'}],
    promptDraft:{assetIds:['actor','jacket'],text:'资产图锚定：\n\n---\n\n出场角色：\n阿凯全身穿皮衣和长裤，戴头盔。\n\n---\n\n当前分镜的分段描述：\n0–5 秒\n画面：'+unsafe+'\n音效：远处的摩托声。'},
    mediaKey:'old-film',review:{version:1,assetIds:['actor','jacket'],prompt:unsafe}}
  const assets=[{id:'actor',type:'character',name:'阿凯 · 皮衣',details:'上装黑皮衣，腰部挂钥匙，戴头盔。'},
    {id:'jacket',type:'prop',name:'黑色皮衣',details:'金属拉链'}].map(a=>({...a,shotIds:[shot.id],url:'old-image'}))
  const project={shots:[shot],assets}
  assert.equal(reviewedShot(project,shot),false)
  let rounds=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.match(system.content,/^你负责复核本镜的出镜资产、动作与拍摄要求。/)
    assert.doesNotMatch(system.content,/单品静物细节/)
    const rule=JSON.parse(user.content).targets[0].取景要求
    assert.match(rule,/单品静物细节/);assert.match(rule,/同一件单品在每帧只出现一次/)
    rounds++
    const subjects=[subject('character','阿凯','actor',rounds===1?'特写露出胸口。':'只取阿凯的指尖。'),subject('prop','皮衣','jacket','取同一件衣服的拉链头。')]
    const shots=[{id:shot.id,subjects,patches:[{from:unsafe,to:safe}]}]
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  const res=await review(project)
  const body=await res.json()
  assert.equal(res.status,200,body.error);assert.equal(rounds,2)
  applyReviews(project,body.reviews)
  assert.ok(reviewedShot(project,shot))
  const prompt=videoPrompt(project,shot)
  assert.match(prompt,/画面：指尖捏住唯一的拉链头/);assert.match(prompt,/远处的摩托声/)
  assert.match(prompt,/穿戴取景边界：/);assert.match(prompt,/同一件单品在每帧只出现一次/)
  assert.match(prompt,/角色 阿凯 · 皮衣 的参考图是 \{\{Mixed 1\}\}/);assert.match(prompt,/黑色皮衣 的参考图是 \{\{Mixed 2\}\}/)
  assert.doesNotMatch(prompt,/另一侧已经穿好|露出胸口|挂钥匙|戴头盔/);assert.equal(shot.mediaKey,'old-film')
})

test('an existing all-packshot perfume film gets a spray insert and distinct moves in the actual timed video prompt',async()=>{
  const detail='压头落下，一束细雾从喷口向右展开。'
  const shots=['a','b','c'].map(id=>({id,title:id,duration:5,visual:'完整瓶身在暖光中转动。',camera:'缓慢推近。',video:{url:id+'.mp4'}}))
  const project={selected:'story',stories:[{id:'story',title:'气息',script:'喷雾式香水展示。'}],brief:'拍喷雾式香水',shots,
    assets:[{id:'perfume',type:'prop',name:'香水瓶',shotIds:['a','b','c'],url:'perfume.jpg'}]}
  const moves=['横移','固定','拉远']
  let plans=0
  const {reviews}=await reviewVideoPrompts(reviewInput(project),async(_options,_rule,input,_budget,validate)=>{
    if(!input.catalog){
      plans++
      assert.equal(input.story.script,project.stories[0].script)
      const plan=shots.map(({id},i)=>({id,move:moves[i],detail:''}))
      assert.throws(()=>validate({productShowcase:true,plan}),/缺少.*材质特写/)
      plan[1].detail=detail
      assert.throws(()=>validate({productShowcase:true,plan:plan.map(s=>({...s,move:'推近'}))}),/运镜.*重复/)
      return validate({productShowcase:true,plan})
    }
    const rows=input.targets.map(({id,edit},i)=>({id,subjects:[subject('prop','香水瓶','perfume','按取景使用原瓶造型。')],
      patches:[{from:'缓慢推近。',to:edit.move+'。'}],coverage:{scale:['中景','大特写','全景'][i],angle:['正面','侧面','背面'][i],height:'平视',focus:'让入画的部分清楚。',
        ...framePair('perfume',i===1?'喷口':'整体',['正面','侧面','背面'][i])}}))
    const restored=validate({shots:rows})
    assert.ok(restored[1].prompt.includes('画面：'+detail))
    rows[1].patches.push({from:'完整瓶身在暖光中转动。',to:detail})
    rows[1].patches[0].to='慢推到喷口。'
    assert.throws(()=>validate({shots:rows}),/已安排「固定」.*「推近」/)
    rows[1].patches[0].to='锁定机位，在雾束散开时切出。'
    return validate({shots:rows})
  })
  applyReviews(project,reviews)
  assert.equal(plans,1)
  assert.deepEqual(shots.map(s=>s.edit.move),moves)
  assert.match(videoPrompt(project,shots[1]),/本镜主运镜：固定[\s\S]*0–5 秒[\s\S]*画面：压头落下，一束细雾从喷口向右展开。/)
  assert.deepEqual(shots.map(s=>s.video.url),['a.mp4','b.mp4','c.mp4'])
})
