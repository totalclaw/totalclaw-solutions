import test from 'node:test'
import assert from 'node:assert/strict'
import {submitAssetImage} from '../public/asset-images.mjs'
import {cleanPremiumAudio,restoreSilencedLabels} from '../public/premium-audio.mjs'
import {statusText,setLanguage} from '../public/locale.mjs'
import {advanceStoryboard,authorizeStoryboard,storyboardPlan,stillPromptBasis} from '../public/storyboard-frames.mjs'
import {screenOriginalOf,markOnDark,markOriginal,mostlyBlack,readMarkReference,withoutMarkBacking} from '../public/mark-originals.mjs'
import {shotAssetSignature} from '../public/video-prompts.mjs'
import {api} from '../services/api.mjs'

// 2026-12-22：Logo 的六视图设定图被当作参考，成片里 6 个节点变 5 个、totalclaw 变 Totalclaw
function fixture(){
  const brief='开场点亮图1泰途AI品牌标识，蓝色电路T形'
  const shot={id:'s1',title:'标识点亮',duration:4,visual:'泰途AI标识点亮。',voiceover:'无旁白'}
  const logo={id:'logo',type:'prop',name:'泰途AI',description:'标识',details:'',style:'',url:'data:sheet',imageRevision:'r1',lastImageRequest:{id:'r1'},
    referenceIds:['brief-ref-p1'],shotIds:['s1']}
  const desk={id:'desk',type:'scene',name:'办公桌面',description:'桌面',details:'',style:'',url:'data:desk',shotIds:['s1']}
  const project={id:'film',name:'片',brief,brandMarkSource:'泰途AI品牌标识',ratio:'9:16',duration:4,assets:[logo,desk],shots:[shot],
    briefPhotos:[{id:'p1',number:1,kind:'reference',url:'data:original-logo',name:'泰途AI品牌标识',description:'T形标识与“totalclaw”字样'}]}
  shot.stillPrompt='9:16，泰途AI标识在办公桌面上方点亮。'
  shot.stillPromptBasis=stillPromptBasis(project,shot)
  const prompt='当前分镜的分段描述：\n0–4 秒\n画面：泰途AI标识在办公桌面上方点亮。'
  shot.review={version:1,prompt,defaultPrompt:prompt,assetIds:['desk','logo'],assetSignature:shotAssetSignature(project,shot)}
  return {project,shot,logo,desk}
}
const services=calls=>({save:async()=>{},checkCurrent:()=>{},projectName:'片',
  readReference:async(asset,purpose)=>purpose==='mark'?'white:'+asset.url:purpose==='mark-dark'?'black:'+asset.url:asset.url,
  selectReferences:async({assets})=>({assetIds:assets.map(a=>a.id)}),
  writeStill:async input=>{calls.written.push(input);return {stillPrompt:'9:16，改写 '+calls.written.length+'：泰途AI标识在办公桌面上方点亮。'}},
  call:async(action,input,{requestId})=>{calls.sent.push(input);return {status:'failed',taskId:requestId,reason:calls.reason}},
  makeVideo:async()=>assert.fail('no video after a failed frame')})

test('a frame receives the uploaded logo, not its generated sheet, with a rule to copy it exactly',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:'图片生成失败。'}
  await assert.rejects(advanceStoryboard(project,shot,authorizeStoryboard(shot,storyboardPlan(project,shot)),services(calls)))
  const [input]=calls.sent,ref=input.references.find(r=>r.id==='logo')
  assert.equal(ref.image,'white:data:original-logo')
  assert.equal(ref.taskId,undefined) // 否则服务端会改用旧设定图的画布节点
  assert.equal(input.references.find(r=>r.id==='desk').image,'data:desk')
  assert.match(input.prompt,/标识还原.*「泰途AI」.*数量与位置.*大小写/)
})

test('the user replacement and objects that only mention a logo picture keep their own image',async()=>{
  const {project,logo,desk}=fixture()
  assert.ok(markOriginal(project,logo))
  for(const other of [{...logo,custom:true},{...logo,name:'帆布袋'},{...logo,referenceIds:[]},desk])assert.equal(markOriginal(project,other),undefined)
  assert.equal(await readMarkReference(project,project.shots[0],desk,async a=>a.url),'data:desk')
})

const refunded='生成失败，积分已返还，请稍后再试'
async function drive(project,shot,sv){
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot))
  for(let i=0;i<12;i++){
    try{await advanceStoryboard(project,shot,run,sv)}catch(error){run.phase='stopped';return error.message}
    if(run.phase==='complete')return ''
  }
  assert.fail('storyboard retries did not end')
}

test('refunded refusals are rewritten, then leave out scenery but never the logo, and stop',async()=>{
  const {project,shot,desk}=fixture(),calls={written:[],sent:[],reason:refunded}
  project.assets.push({...desk,id:'ui',type:'prop',name:'工作台界面',url:'data:ui'})
  shot.review.assetIds=['desk','logo','ui'];shot.review.assetSignature=shotAssetSignature(project,shot)
  const videoId=()=>shot.storyboardRun.videoId
  const message=await drive(project,shot,services(calls))
  assert.deepEqual(calls.sent.map(i=>i.references.map(r=>r.id).sort().join()),
    ['desk,logo,ui','desk,logo,ui','desk,logo','logo,ui','logo'])
  assert.deepEqual(calls.sent.map(i=>i.storyboardBindings.assetIds.length),[3,3,2,2,1])
  assert.equal(new Set(calls.sent.map(i=>i.prompt)).size,5)
  assert.equal(calls.written.length,4)
  assert.equal(calls.written[0].previousFailedPrompt,shot.stillPrompt)
  assert.deepEqual(calls.written[0].exactMarks,['泰途AI'])
  assert.match(message,/连续 5 次.*也试过减少参考图.*工作台界面/)
  for(const language of ['en','tr','ar','ms','vi']){
    setLanguage(language,false)
    assert.doesNotMatch(statusText(message).replace(/(?:办公桌面|泰途AI|工作台界面)、?/gu,''),/\p{Script=Han}/u,language)
  }
  setLanguage('zh-CN',false)
  // 再点一次只多试一张，不会又连跑一轮
  const before=calls.sent.length;assert.ok(videoId())
  await drive(project,shot,services(calls));assert.equal(calls.sent.length,before+1)
})

test('a frame accepted without one picture continues to the same authorized video',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:refunded};let made
  const sv=services(calls),refuse=sv.call
  sv.call=async(action,input,options)=>input.references?.some(r=>r.id==='desk')?refuse(action,input,options):{status:'done',taskId:options.requestId}
  sv.makeVideo=async run=>{made=run.videoId}
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot)),authorized=run.videoId
  for(let i=0;i<6&&run.phase!=='complete';i++)await advanceStoryboard(project,shot,run,sv)
  assert.equal(made,authorized);assert.deepEqual(run.skippedAssetIds,['desk']);assert.equal(calls.sent.length,2)
})

test('a refusal that may have been charged waits for the user',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:'图片生成失败。'}
  assert.match(await drive(project,shot,services(calls)),/换一种画面写法/);assert.equal(calls.sent.length,1)
  await drive(project,shot,services(calls));assert.equal(calls.written.length,1);assert.equal(calls.sent.length,2)
})

test('account limits keep the written prompt and their own message',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:'生成服务创建任务失败 [1200000136]：算力不足'}
  for(let i=0;i<2;i++){
    await assert.rejects(advanceStoryboard(project,shot,authorizeStoryboard(shot,storyboardPlan(project,shot)),services(calls)),/算力不足$/)
    shot.storyboardRun.phase='stopped'
  }
  assert.equal(calls.written.length,0)
  assert.equal(calls.sent[1].prompt,calls.sent[0].prompt)
})

test('the still writer is told about exact logos and the refused wording',async t=>{
  let system
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    system=JSON.parse(init.body).messages[0].content
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({stillPrompt:'9:16竖幅，泰途AI标识居中点亮，文字清晰，背景纯黑，蓝色流光环绕。'})}}]})
  })
  const input={ratio:'9:16',brief:'',brandMarkSource:'',shot:{id:'s1',title:'点亮',visual:'主体点亮。'},assets:[],reviewedPrompt:'主体点亮。',productMarks:[]}
  const send=extra=>api(new Request('http://studio/api/studio',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'stillPrompt',input:{...input,...extra},credentials:{apiKey:'k'}})}))
  await send({exactMarks:['泰途AI'],previousFailedPrompt:'旧写法'})
  assert.match(system,/exactMarks 列出的标识/);assert.match(system,/previousFailedPrompt 被图片服务拒绝过/)
  await send({})
  assert.doesNotMatch(system,/exactMarks|previousFailedPrompt/)
})

test('a new logo asset is drawn as one front view',async()=>{
  const {project,logo}=fixture();let sent
  delete logo.url
  await submitAssetImage(logo,{project,projectId:project.id,projectName:'片',assets:project.assets,save:async()=>{},
    call:async(_a,input,id)=>{sent=input;return {taskId:id,status:'submitted'}}})
  assert.match(sent.prompt,/单幅正面平视.*不画侧面、背面或镜像/)
  assert.doesNotMatch(sent.prompt,/六视图|2 行 3 列|每一格/)
  assert.deepEqual(sent.references,['data:original-logo'])
})

test('a button label is not rewritten as a silent performance',()=>{
  assert.equal(cleanPremiumAudio('画面：卡片带紫色“开始对话”按钮。'),'画面：卡片带紫色“开始对话”按钮。')
  assert.equal(cleanPremiumAudio('画面：两人开始对话。'),'画面：两人保持沉默。')
})

test('another open tab adopts the automatic retry instead of drawing its own',async()=>{
  globalThis.indexedDB??={open:()=>({})}
  const {mergeStoryboardReceipts}=await import('../public/projects.mjs')
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:refunded}
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot)),stale=structuredClone(project)
  await advanceStoryboard(project,shot,run,services(calls))
  assert.notEqual(run.frameId,stale.shots[0].storyboardRun.frameId)
  const newer=structuredClone(project)
  mergeStoryboardReceipts(newer,stale);assert.equal(newer.shots[0].storyboardRun.frameId,run.frameId)
  mergeStoryboardReceipts(stale,project);assert.equal(stale.shots[0].storyboardRun.frameId,run.frameId)
})

test('a saved prompt gets its button label back only when the shot names exactly one',()=>{
  const shot=(visual,prompt='画面：紫色“保持沉默”按钮。人物保持沉默。')=>({visual,cuts:[{visual}],review:{prompt}})
  const damaged=shot('卡片带紫色“开始对话”按钮')
  assert.equal(restoreSilencedLabels(damaged),true)
  assert.equal(damaged.review.prompt,'画面：紫色“开始对话”按钮。人物保持沉默。')
  assert.equal(restoreSilencedLabels(damaged),false)
  for(const other of [shot('“开始对话”与“正在对话”两个按钮'),shot('“保持沉默”标语牌'),shot('没有按钮')])assert.equal(restoreSilencedLabels(other),false)
})

// 2026-12-22：“全黑画面”与“白底标识”同时出现，成片里 Logo 下半部分多出白色半圆
test('a logo in a dark shot gets a black backing and no contradictory white base',async()=>{
  const {project,shot,logo}=fixture(),calls={written:[],sent:[],reason:'图片生成失败。'}
  shot.visual='全黑画面中，白底蓝色电路T形标识点亮。'
  shot.stillPrompt='9:16，纯黑空间中，泰途AI标识为白底蓝色T形，旁边是白底卡片。'
  shot.stillPromptBasis=stillPromptBasis(project,shot);shot.review.assetSignature=shotAssetSignature(project,shot)
  await assert.rejects(advanceStoryboard(project,shot,authorizeStoryboard(shot,storyboardPlan(project,shot)),services(calls)))
  const [input]=calls.sent
  assert.equal(input.references.find(r=>r.id==='logo').image,'black:data:original-logo')
  assert.match(input.prompt,/标识为蓝色T形，旁边是白底卡片/);assert.match(input.prompt,/没有底板/)
  assert.match(shot.stillPrompt,/白底蓝色/) // 用户复核过的原文不改
  logo.style='蓝白色调，纯白背景与影棚光'
  const text='泰途AI，正面：纯白背景上的标识；侧面：薄片。\n[视觉风格：冷光；蓝白色调，纯白背景与影棚光]\n标识参考该道具图，白底区域仅作为标识承托与发光面，不扩张。\n白底卡片逐张浮现。'
  assert.equal(withoutMarkBacking(project,shot,[logo],text),
    '泰途AI：平面标识，图形、文字和颜色完全以参考图为准。\n[视觉风格：冷光；]\n标识参考该道具图。\n白底卡片逐张浮现。')
})
test('the backing follows the cut that shows the logo',()=>{
  const {logo}=fixture(),dark=visual=>markOnDark({cuts:[{visual},{visual:'全黑舞台上的手机。'}]},logo)
  assert.equal(dark('白色背景中，泰途AI标识浮现。'),false)
  assert.equal(dark('明亮办公室里，泰途AI标识浮现。'),false)
  assert.equal(dark('纯黑空间中，泰途AI标识浮现。'),true)
  const night={visual:'兵马俑托举泰途AI标识。',review:{prompt:'背景场景：\n城墙舞台，冬夜室外。\n\n---\n\n当前分镜的分段描述：\n画面：托举标识。'}}
  assert.equal(markOnDark(night,logo),true)
  assert.equal(markOnDark({...night,visual:'白底上泰途AI标识浮现。'},logo),false)
  assert.equal(mostlyBlack([0,0,0,255, 20,20,20,255, 255,255,255,0]),true)
  assert.equal(mostlyBlack([0,60,255,255, 255,0,0,255, 0,0,0,0]),false)
})

// 2026-12-22：界面截图被当作实景重画，左上角的泰途AI标识变成了别的图案
function screenFixture(){
  const f=fixture(),{project,shot,desk}=f
  Object.assign(desk,{name:'浅灰白外贸获客工作台界面',referenceIds:['brief-ref-p4'],imageRevision:'r4',lastImageRequest:{id:'r4'}})
  project.briefPhotos.push({id:'p4',number:4,kind:'reference',url:'data:screenshot',name:'外贸获客工作台',description:'浅灰白企业级SaaS界面，采用三栏布局'})
  shot.review.assetSignature=shotAssetSignature(project,shot)
  return f
}
test('a frame of a software screen receives the uploaded screenshot, not its redrawn scene',async()=>{
  const {project,shot}=screenFixture(),calls={written:[],sent:[],reason:'图片生成失败。'}
  await assert.rejects(advanceStoryboard(project,shot,authorizeStoryboard(shot,storyboardPlan(project,shot)),services(calls)))
  const ref=calls.sent[0].references.find(r=>r.id==='desk')
  assert.equal(ref.image,'data:screenshot');assert.equal(ref.taskId,undefined)
  assert.match(calls.sent[0].prompt,/界面还原.*「浅灰白外贸获客工作台界面」.*真实界面截图.*不换成其他标识/)
})
test('restyled screens, real places and user pictures keep their own image',()=>{
  const {project,desk}=screenFixture()
  assert.equal(screenOriginalOf(project,desk)?.url,'data:screenshot')
  for(const other of [{...desk,name:'深色外贸获客工作台界面'},{...desk,name:'简洁办公桌面'},{...desk,custom:true},{...desk,referenceIds:[]}])
    assert.equal(screenOriginalOf(project,other),undefined,other.name)
  project.briefPhotos[1].description='左侧导航，中部是故事设定表单，底部绿色按钮'
  assert.ok(screenOriginalOf(project,desk))
  project.briefPhotos[1].description='明亮的开放办公室';project.briefPhotos[1].name='办公室'
  assert.equal(screenOriginalOf(project,desk),undefined)
})
test('a screenshot asset is drawn without the empty-scene template',async()=>{
  const {project,desk}=screenFixture();let sent
  delete desk.url
  await submitAssetImage(desk,{project,projectId:project.id,projectName:'片',assets:project.assets,save:async()=>{},
    call:async(_a,input,id)=>{sent=input;return {taskId:id,status:'submitted'}}})
  assert.equal(sent.assetType,'prop');assert.deepEqual(sent.references,['data:screenshot'])
  assert.match(sent.prompt,/真实界面截图/);assert.doesNotMatch(sent.prompt,/空景|建筑|无标识|UI 元素|六视图/)
})
