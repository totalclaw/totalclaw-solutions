import test from 'node:test'
import assert from 'node:assert/strict'
import {applyReviews,defaultVideoPrompt,reviewedShot,reviewInput,reviewPendingShots} from '../public/video-prompts.mjs'
import {reviewPrompts} from '../services/writer.mjs'
import {plannedShots} from './fixtures/cut-frames.mjs'

const movement='灯光亮起，光圈沿着墙面移动。'
const newMovement='灯光亮起，光圈停在木框左沿。'
const note='用户补充：在门框边缘停半拍。'

function sevenShotProject(beats){
  const shots=plannedShots(Array.from({length:7},(_,i)=>({
    id:'s'+(i+1),title:'清晨 '+(i+1),duration:4,visual:i>=5?movement:'阳光落在地板上。'
  })))
  for(const shot of shots)shot.camera=shot.edit.move+'。'
  const room={id:'room',type:'scene',name:'客厅',description:'灰墙与木框。',url:'room.jpg',shotIds:shots.map(s=>s.id)}
  const project={shots,assets:[room],brief:'室内晨光',brandMarkSource:''}
  const last=shots.at(-1)
  if(beats)last.beats=beats
  last.voiceover='旁白：'+movement
  last.lighting='墙面保留暖白反光。'
  last.promptDraft={text:defaultVideoPrompt(project,last)+'\n\n---\n\n'+note,assetIds:['room']}
  for(const shot of shots.slice(0,-1)){
    applyReviews(project,[{id:shot.id,assetIds:['room'],prompt:defaultVideoPrompt(project,shot)}],shot.id)
  }
  return project
}

function mockWriter(t,project,callback){
  let reviewCalls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const request=JSON.parse(messages[1].content)
    const result=request.locked?{productShowcase:false,plan:project.shots.map(s=>({id:s.id,...s.edit}))}:
      callback(++reviewCalls,request,messages)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  return ()=>reviewCalls
}

const row=patches=>({id:'s7',subjects:[{type:'scene',assetId:'room',name:'客厅',direction:'沿用灰墙、木框及侧窗的相对位置。'}],patches})

test('video review accepts the photographed garment inscription on its wearer without authorizing other products',async t=>{
  const mark='左胸白色“CALVIN KLEIN JEANS”字标'
  // Older inventories recorded the coat on the look, but not in the shot's list.
  const coat={id:'brief-ref-coat',type:'prop',name:'黑色羽绒服',shotIds:[],custom:true,url:'coat.png'}
  const actor={id:'woman',type:'character',name:'女主角',details:'上装：黑色羽绒服。',look:{identity:'女主角',state:'羽绒服',order:1,wearableIds:[coat.id]},url:'actor.png',shotIds:['front']}
  const shot={id:'front',title:'胸前绗缝',duration:4,visual:'女主角穿着黑色羽绒服面对镜头，左胸清晰入画。',framing:'左胸近景',camera:'固定',lighting:'柔光',voiceover:'无对白',sound:'衣料摩擦声'}
  const project={brief:'羽绒服产品展示',brandMarkSource:'',shots:[shot],assets:[actor,coat],briefPhotos:[
    {id:'coat',number:1,kind:'product',name:coat.name,description:mark+'。',url:coat.url},
    {id:'watch',number:2,kind:'product',name:'手表',description:'表盘印有“TIMER”字样。',url:'watch.png'}
  ]}
  const count=mockWriter(t,project,(_attempt,input,messages)=>{
    assert.doesNotMatch(messages[0].content,/参考图均不能新增授权|所有画面均不出现品牌名/)
    assert.ok(input.productMarksByShot[0].productMarks.some(r=>r.observed.includes(mark)))
    assert.ok(!JSON.stringify(input.productMarksByShot).includes('TIMER'))
    const line=input.targets[0].editableLines.find(entry=>entry.label==='画面')
    return {shots:[{id:shot.id,subjects:[
      {assetId:actor.id,type:'character',name:actor.name,direction:'穿着黑色羽绒服，'+mark+'清晰可见。'}
    ],patches:[{lineId:line.id,to:'女主角穿着黑色羽绒服面对镜头，'+mark+'清晰入画。'}]}]}
  })
  const result=await reviewPrompts({...reviewInput(project),apiKey:'test-only'})
  assert.equal(count(),1)
  const prompt=result.reviews[0].prompt
  assert.deepEqual(result.reviews[0].assetIds,[actor.id,coat.id])
  assert.ok(prompt.includes(mark))
  assert.doesNotMatch(prompt,/TIMER|所有画面均不出现品牌名/)
  assert.ok(prompt.includes('本镜对白／旁白：无对白'))
})

test('resuming an interrupted review passes the previous finding to the remaining shot',async t=>{
  const project=sevenShotProject()
  const retryIssue='原文修订位置不符'
  const count=mockWriter(t,project,(_attempt,request)=>{
    assert.deepEqual(request.targets.map(shot=>shot.id),['s7'])
    assert.equal(request.reviewIssue,retryIssue)
    return {shots:[row([])]}
  })
  const result=await reviewPrompts({...reviewInput(project),shotId:'s7',retryIssue,apiKey:'test-only'})
  assert.deepEqual(result.reviews.map(r=>r.id),['s7'])
  assert.equal(count(),1)
})

async function finishReview(project){
  const alreadyApproved=structuredClone(project.shots.slice(0,-1))
  const requested=[]
  await reviewPendingShots(project,false,(p,id)=>{
    requested.push(id)
    return reviewPrompts({...reviewInput(p),shotId:id,apiKey:'test-only'})
  },async()=>{})
  assert.deepEqual(requested,['s7'])
  assert.deepEqual(project.shots.slice(0,-1),alreadyApproved)
  const shot=project.shots.at(-1)
  assert.ok(reviewedShot(project,shot))
  assert.ok(shot.review.prompt.includes('前一个分镜描述：\n清晨 6\n'+movement))
  assert.ok(shot.review.prompt.includes('本镜对白／旁白：旁白：'+movement))
  assert.ok(shot.review.prompt.includes(note))
  return shot.review.prompt
}

test('shot seven accepts full-width punctuation and spacing variants without rewriting the recap, dialogue or manual notes',async t=>{
  const project=sevenShotProject()
  const count=mockWriter(t,project,()=>({shots:[row([{from:'灯光亮起, 光圈沿着墙面移动。',to:newMovement}])]}))
  const prompt=await finishReview(project)
  assert.equal(count(),1)
  assert.ok(prompt.includes('画面：'+newMovement))
})

test('a video reviewer supplies final shot text when its first patch only instructs the editor',async t=>{
  const project=sevenShotProject()
  const count=mockWriter(t,project,(attempt,request)=>{
    const line=request.targets[0].editableLines.find(entry=>entry.label==='画面'&&entry.text===movement)
    assert.ok(line)
    if(attempt===1)return {shots:[row([{lineId:line.id,to:'画面：请修改这段画面。'}])]}
    return {replacement:{lineId:line.id,to:newMovement}}
  })
  const prompt=await finishReview(project)
  assert.equal(count(),2)
  assert.ok(prompt.includes('画面：'+newMovement))
  assert.doesNotMatch(prompt,/请修改这段画面/)
})

test('the workbench applies the uniquely identified asset ID directly on the reviewed subject',async t=>{
  const project=sevenShotProject()
  project.assets.push({id:'actor',type:'character',name:'窗边演员',description:'穿灰色衬衣。',url:'actor.jpg',shotIds:[]})
  const count=mockWriter(t,project,()=>({shots:[{...row([]),subjects:[{type:'scene',assetId:'actor',name:'客厅',direction:'沿用灰墙、木框及侧窗的相对位置。'}]}]}))
  await finishReview(project)
  assert.equal(count(),1)
  assert.deepEqual(project.shots.at(-1).review.assetIds,['room'])
})

test('an unlocatable quotation is repaired in the same request and preserves the other approved change',async t=>{
  const project=sevenShotProject()
  const newLight='木框右侧保留暖白反光。'
  const count=mockWriter(t,project,(attempt,request,messages)=>{
    if(attempt===1)return {shots:[row([
      {from:'光影：墙面保留暖白反光。',to:'光影：'+newLight},
      {from:'墙外有一座红色铁桥。',to:newMovement}
    ])]}
    const fix=JSON.parse(messages.at(-1).content)
    assert.deepEqual(fix.path,['shots',0,'patches',1])
    const target=request.targets.find(s=>s.id==='s7')
    const visual=target.editableLines.find(line=>line.label==='画面'&&line.text===movement)
    return {replacement:{lineId:visual.id,to:newMovement}}
  })
  const prompt=await finishReview(project)
  assert.equal(count(),2)
  assert.ok(prompt.includes('光影：'+newLight))
  assert.ok(prompt.includes('画面：'+newMovement))
  assert.ok(!prompt.includes('红色铁桥'))
})

test('when two beats share an action, the repaired line ID changes only the chosen beat',async t=>{
  const project=sevenShotProject([{visual:movement},{visual:movement}])
  const count=mockWriter(t,project,(attempt,request,messages)=>{
    if(attempt===1)return {shots:[row([{from:movement,to:newMovement}])]}
    const fix=JSON.parse(messages.at(-1).content)
    assert.deepEqual(fix.path,['shots',0,'patches',0])
    const visuals=request.targets[0].editableLines.filter(line=>line.label==='画面'&&line.text===movement)
    assert.equal(visuals.length,2)
    assert.notEqual(visuals[0].id,visuals[1].id)
    return {replacement:{lineId:visuals[1].id,to:newMovement}}
  })
  const prompt=await finishReview(project)
  assert.equal(count(),2)
  assert.ok(prompt.includes('0–2 秒\n画面：'+movement))
  assert.ok(prompt.includes('2–4 秒\n画面：'+newMovement))
})

test('a manually rewritten prompt without a timeline heading has an editable narrative while its reference anchor stays intact',async t=>{
  const project=sevenShotProject()
  const shot=project.shots.at(-1)
  project.shots=[shot]
  delete shot.edit
  shot.promptDraft.text=movement+'\n保留前景的木框。'
  mockWriter(t,project,(_attempt,request)=>{
    const lines=request.targets[0].editableLines
    const visual=lines.find(line=>line.text===movement)
    assert.ok(visual)
    assert.ok(!lines.some(line=>line.text.includes('的参考图是')))
    return {shots:[row([{lineId:visual.id,to:newMovement}])]}
  })
  const {reviews:[review]}=await reviewPrompts({...reviewInput(project),shotId:shot.id,apiKey:'test-only'})
  assert.ok(review.prompt.includes(newMovement+'\n保留前景的木框。'))
  assert.ok(review.prompt.includes('场景 客厅 的参考图是 {{Mixed 1}}'))
})

test('adding a missing scene reference during review keeps a revised line attached to the same product',async t=>{
  const shot={id:'s7',title:'灯光',duration:4,visual:'客厅内的台灯亮起。',
    promptDraft:{text:'台灯 {{Mixed 1}} 亮起。',assetIds:['lamp']}}
  const project={brief:'室内晨光',brandMarkSource:'',shots:[shot],assets:[
    {id:'room',type:'scene',name:'客厅',url:'room.jpg',shotIds:[]},
    {id:'lamp',type:'prop',name:'台灯',url:'lamp.jpg',shotIds:['s7']}
  ]}
  mockWriter(t,project,(attempt,request)=>{
    const line=request.targets[0].editableLines.find(line=>line.text.includes('亮起。'))
    const patch={lineId:line.id,to:line.text.replace('亮起','逐渐变亮')}
    if(attempt>1)return {replacement:patch}
    return {shots:[{...row([patch]),subjects:[
      {type:'scene',name:'客厅',assetId:'room',direction:'保持木框与墙面的相对位置。'},
      {type:'prop',name:'台灯',assetId:'lamp',direction:'灯照亮木框。'}
    ]}]}
  })
  const {reviews:[review]}=await reviewPrompts({...reviewInput(project),shotId:shot.id,apiKey:'test-only'})
  assert.deepEqual(review.assetIds,['room','lamp'])
  assert.ok(review.prompt.includes('台灯 {{Mixed 2}} 逐渐变亮。'))
  assert.ok(review.prompt.includes('场景 客厅 的参考图是 {{Mixed 1}}'))
})

test('a repeated quotation failure narrows the writer context to the one outstanding edit',async t=>{
  const project=sevenShotProject()
  const bad={from:'上一版中才有的空镜。',to:newMovement}
  const light={from:'光影：墙面保留暖白反光。',to:'光影：保留木框右侧的暖光。'}
  const count=mockWriter(t,project,(attempt,request,messages)=>{
    if(attempt===1)return {shots:[row([light,bad])]}
    if(attempt===2)return {replacement:bad}
    assert.equal(messages.length,2)
    assert.equal(request.shotId,'s7')
    assert.deepEqual(request.path,['shots',0,'patches',1])
    assert.deepEqual(request.correction,bad)
    assert.deepEqual(request.otherCorrections,[light])
    for(const key of ['catalog','context','targets'])assert.ok(!(key in request))
    return {replacement:{lineId:request.editableLines.find(l=>l.label==='画面').id,to:newMovement}}
  })
  const prompt=await finishReview(project)
  assert.equal(count(),3)
  assert.ok(prompt.includes('画面：'+newMovement))
  assert.ok(prompt.includes(light.to))
})

test('another shot’s valid line ID cannot redirect a change even when the two shots have identical visuals',async t=>{
  const project=sevenShotProject()
  project.shots=project.shots.slice(-2)
  const count=mockWriter(t,project,(attempt,request,messages)=>{
    const [prior,current]=request.targets
    const line=(attempt===1?prior:current).editableLines.find(l=>l.label==='画面')
    const patch={lineId:line.id,to:newMovement}
    if(attempt===1)return {shots:[{...row([]),id:'s6'},row([patch])]}
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',1,'patches',0])
    return {replacement:patch}
  })
  const {reviews:[prior,current]}=await reviewPrompts({...reviewInput(project),apiKey:'test-only'})
  assert.equal(count(),2)
  assert.ok(prior.prompt.includes('画面：'+movement))
  assert.ok(!prior.prompt.includes(newMovement))
  assert.ok(current.prompt.includes('画面：'+newMovement))
})

test('a legacy substring correction cannot edit a digit inside a reference token',async t=>{
  const shot={id:'s7',title:'光圈',visual:movement,duration:4,promptDraft:{text:'沙发旁的 {{Mixed 1}} 亮起。',assetIds:['lamp']}}
  const project={brief:'照明广告',brandMarkSource:'',shots:[shot],
    assets:[{id:'lamp',type:'prop',name:'台灯',url:'lamp.jpg',shotIds:['s7']}]}
  const count=mockWriter(t,project,(attempt,request,messages)=>{
    if(attempt===1)return {shots:[{id:'s7',subjects:[{type:'prop',assetId:'lamp',name:'台灯',direction:'灯光照向墙。'}],patches:[{from:'1',to:'2'}]}]}
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'patches',0])
    const line=request.targets[0].editableLines.find(l=>l.text.includes('沙发旁'))
    return {replacement:{lineId:line.id,to:line.text.replace('亮起','逐渐变亮')}}
  })
  const {reviews:[review]}=await reviewPrompts({...reviewInput(project),shotId:'s7',apiKey:'test-only'})
  assert.equal(count(),2)
  assert.ok(review.prompt.includes('沙发旁的 {{Mixed 1}} 逐渐变亮。'))
  assert.ok(!review.prompt.includes('{{Mixed 2}}'))
})
