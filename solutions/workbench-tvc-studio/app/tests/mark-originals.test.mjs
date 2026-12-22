import test from 'node:test'
import assert from 'node:assert/strict'
import {submitAssetImage} from '../public/asset-images.mjs'
import {cleanPremiumAudio} from '../public/premium-audio.mjs'
import {statusText,setLanguage} from '../public/locale.mjs'
import {advanceStoryboard,authorizeStoryboard,storyboardPlan,stillPromptBasis} from '../public/storyboard-frames.mjs'
import {markOriginal,readMarkReference} from '../public/mark-originals.mjs'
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
  readReference:async(asset,purpose)=>purpose==='mark'?'white:'+asset.url:asset.url,
  selectReferences:async({assets})=>({assetIds:assets.map(a=>a.id)}),
  writeStill:async input=>{calls.written.push(input);return {stillPrompt:'9:16，改写 '+calls.written.length+'：泰途AI标识在办公桌面上方点亮。'}},
  call:async(action,input,{requestId})=>{calls.sent.push(input);return {status:'failed',taskId:requestId,reason:calls.reason}},
  makeVideo:async()=>assert.fail('no video after a failed frame')})

test('a frame receives the uploaded logo, not its generated sheet, with a rule to copy it exactly',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:'生成失败，积分已返还，请稍后再试'}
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
  assert.equal(await readMarkReference(project,desk,async a=>a.url),'data:desk')
})

test('a refused frame is rewritten on retry, then names the pictures to change',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:'生成失败，积分已返还，请稍后再试'}
  const attempt=()=>advanceStoryboard(project,shot,authorizeStoryboard(shot,storyboardPlan(project,shot)),services(calls)).then(()=>'',error=>{
    shot.storyboardRun.phase='stopped';return error.message})
  assert.match(await attempt(),/^生成失败，积分已返还。再点「生成视频」会换一种画面写法/)
  assert.equal(calls.written.length,0)
  const second=await attempt()
  assert.equal(calls.written.length,1)
  assert.equal(calls.written[0].previousFailedPrompt,shot.stillPrompt)
  assert.deepEqual(calls.written[0].exactMarks,['泰途AI'])
  assert.notEqual(calls.sent[1].prompt,calls.sent[0].prompt)
  assert.match(second,/连续 2 次生成失败（生成失败，积分已返还）.*不是网络问题.*办公桌面、泰途AI。$/)
  await attempt()
  assert.equal(calls.written.length,2)
  assert.equal(new Set(calls.sent.map(i=>i.prompt)).size,3)
  for(const language of ['en','tr','ar','ms','vi']){
    setLanguage(language,false)
    assert.doesNotMatch(statusText(second).replace(/办公桌面、泰途AI/u,''),/\p{Script=Han}/u,language)
  }
  setLanguage('zh-CN',false)
})

test('account limits keep the written prompt and their own message',async()=>{
  const {project,shot}=fixture(),calls={written:[],sent:[],reason:'积分不足，请充值。'}
  for(let i=0;i<2;i++){
    await assert.rejects(advanceStoryboard(project,shot,authorizeStoryboard(shot,storyboardPlan(project,shot)),services(calls)),/^Error: 积分不足，请充值。$/)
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
