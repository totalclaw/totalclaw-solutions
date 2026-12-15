// 自有模型跑「AI 文字成片」：本机服务的回执协议（own-media.mjs）、宿主转发口（host-writer.cjs）和火山方舟网关（media-gateway.cjs）。
// 全部用假的 fetch，不调真实接口、不花钱。
import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {ownService,ownVideoRequest,ownImagePrompt,OWN_NOT_READY} from '../local/own-media.mjs'
import {audioRequest,imageRequest} from '../local/libtv.mjs'
import {videoBindingVersion} from '../public/video-prompts.mjs'

const req=createRequire(import.meta.url)
const {createMediaGateway,seedanceSpec,SEED_AUDIO_MODEL}=req('../../src/main/media-gateway.cjs')
const {createHostWriter}=req('../../src/main/host-writer.cjs')

const png='data:image/png;base64,'+Buffer.from([0x89,0x50,0x4e,0x47,1,2,3]).toString('base64')
const pngBytes=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,1,2,3,4])
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}})
async function tempDir(t,name){const dir=await mkdtemp(join(tmpdir(),name));t.after(()=>rm(dir,{recursive:true,force:true}));return dir}

// ── 火山方舟网关 ──

test('Seedance 型号决定参考图上限和分辨率：2.0 家族 9 张，2.5 30 张，2.5 flash 10 张；fast / mini 只出 720p',()=>{
  assert.deepEqual(seedanceSpec('doubao-seedance-2-0-fast-260128'),{maxRefs:9,tiers:['720p']})
  assert.deepEqual(seedanceSpec('doubao-seedance-2-0-mini-260615'),{maxRefs:9,tiers:['720p']})
  assert.deepEqual(seedanceSpec('doubao-seedance-2-0-260128'),{maxRefs:9,tiers:['1080p','720p']})
  assert.equal(seedanceSpec('doubao-seedance-2-5-260628').maxRefs,30)
  assert.equal(seedanceSpec('doubao-seedance-2-5-flash-261115').maxRefs,10)
})

test('网关：没有火山方舟密钥时说明去哪里配，信息里不带密钥',async t=>{
  const out=await tempDir(t,'own-gw-')
  const none=createMediaGateway({ark:()=>({apiKey:''}),outDir:out,fetch:()=>assert.fail('不应调用')})
  assert.equal(none.arkInfo().ready,false)
  await assert.rejects(none.arkImage({prompt:'杯子'}),e=>e.status===403&&e.message===OWN_NOT_READY)
  await assert.rejects(none.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5}),e=>e.status===403)
  const g=createMediaGateway({ark:()=>({apiKey:'sk-secret',videoModel:'doubao-seedance-2-0-fast-260128'}),outDir:out})
  const info=g.arkInfo()
  assert.equal(info.ready,true)
  assert.equal(info.resolution,'720p')
  assert.equal(info.maxVideoRefs,9)
  assert.doesNotMatch(JSON.stringify(info),/sk-secret/)
})

test('网关：Seedream 出图按画幅取尺寸、参考图按顺序传、结果落在本机',async t=>{
  const out=await tempDir(t,'own-gw-')
  const calls=[]
  const g=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async(url,init)=>{
    calls.push({url,body:JSON.parse(init.body),auth:init.headers.Authorization})
    return json({data:[{b64_json:pngBytes.toString('base64')}]})
  }})
  const r=await g.arkImage({prompt:'图1 的杯子放在 图2 的桌上',ratio:'21:9',images:[png,png.replace('AQID','AQIE')]})
  assert.match(calls[0].url,/\/images\/generations$/)
  assert.equal(calls[0].auth,'Bearer k')
  assert.equal(calls[0].body.size,'2688x1152')
  assert.equal(calls[0].body.watermark,false)
  assert.deepEqual(calls[0].body.image,[png,png.replace('AQID','AQIE')])
  assert.match(r.file,/seedream-.*\.png$/)
  assert.ok(existsSync(r.file))
  await assert.rejects(g.arkImage({prompt:'x',images:Array(11).fill(png)}),/最多 10 张参考图/)
  await assert.rejects(g.arkImage({prompt:'x',images:['http://insecure/a.png']}),/不是有效的图片/)
  await assert.rejects(g.arkImage({prompt:'x'.repeat(4001)}),/最多 4000 字/)
})

test('网关：Seedance 只建任务、全部参考图按 reference_image 传、fast 型号要 720p、按型号限制张数',async t=>{
  const out=await tempDir(t,'own-gw-')
  const bodies=[]
  const g=createMediaGateway({ark:()=>({apiKey:'k',videoModel:'doubao-seedance-2-0-fast-260128'}),outDir:out,fetch:async(url,init)=>{
    bodies.push(JSON.parse(init.body));return json({id:'cgt-20261214-abc'})
  }})
  const r=await g.arkVideoCreate({prompt:'图1 的人走过来',ratio:'9:16',duration:8,images:[png,png]})
  assert.deepEqual(r,{remoteTaskId:'cgt-20261214-abc',model:'doubao-seedance-2-0-fast-260128',resolution:'720p'})
  const b=bodies[0]
  assert.equal(b.model,'doubao-seedance-2-0-fast-260128')
  assert.deepEqual([b.ratio,b.duration,b.resolution,b.generate_audio,b.watermark],['9:16',8,'720p',true,false])
  assert.deepEqual(b.content.map(c=>c.type+':'+(c.role||'')),['text:','image_url:reference_image','image_url:reference_image'])
  await assert.rejects(g.arkVideoCreate({prompt:'x',ratio:'16:9',duration:20}),/4–15 秒.*拆成两镜/)
  await assert.rejects(g.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5,images:Array(10).fill(png)}),/最多 9 张参考图/)
  const wide=createMediaGateway({ark:()=>({apiKey:'k',videoModel:'doubao-seedance-2-5-flash-261115'}),outDir:out,fetch:async(url,init)=>{bodies.push(JSON.parse(init.body));return json({id:'t2'})}})
  await wide.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5,images:Array(10).fill(png)})
  assert.equal(bodies.at(-1).resolution,'1080p')
})

test('网关：并发满（429）和真人人脸被拒换成用户看得懂的话',async t=>{
  const out=await tempDir(t,'own-gw-')
  const busy=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async()=>json({error:{code:'RateLimitExceeded',message:'too many'}},429)})
  await assert.rejects(busy.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5}),e=>e.status===429&&/并发上限/.test(e.message))
  const face=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async()=>json({error:{code:'InputImageSensitiveContentDetected.PrivacyInformation',message:'real person face'}},400)})
  await assert.rejects(face.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5}),e=>e.status===400&&/真人人脸/.test(e.message))
  const indexed=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async()=>json({error:{code:'InputImageSensitiveContentDetected.PrivacyInformation',message:"The request failed because the input image 'content[3]' may contain real person."}},400)})
  await assert.rejects(indexed.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5}),e=>e.code==='REAL_FACE'&&e.image===3&&/第 3 张参考图/.test(e.message))
  const broke=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async()=>json({error:{message:'account overdue'}},403)})
  await assert.rejects(broke.arkVideoCreate({prompt:'x',ratio:'16:9',duration:5}),/密钥无效|欠费/)
})

test('网关：内容审核拦下时不当报错，只提示哪里含敏感内容，上游原文一律不外传',async t=>{
  const out=await tempDir(t,'own-gw-')
  const gw=(body,status=400)=>createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async()=>json(body,status)})
  const blocked=(text)=>e=>e.status===400&&e.code==='CONTENT_BLOCKED'&&e.message===text
  await assert.rejects(gw({error:{code:'InputTextSensitiveContentDetected',message:'The request failed because the input text may contain sensitive information. Request id: 0217'}}).arkImage({prompt:'x'}),blocked('提示词含有敏感词，请修改后再生成。'))
  await assert.rejects(gw({error:{code:'InputImageSensitiveContentDetected',message:'The request failed because the input image may contain sensitive information.'}}).arkImage({prompt:'x',images:[png]}),blocked('参考图含有敏感内容，请换一张图再生成。'))
  await assert.rejects(gw({error:{code:'OutputImageSensitiveContentDetected',message:'The generated image may contain sensitive information.'}}).arkImage({prompt:'x'}),blocked('生成的内容含有敏感信息，请修改提示词后再生成。'))
  // 200 但单张结果里带审核错误
  await assert.rejects(gw({data:[{error:{code:'OutputImageSensitiveContentDetected',message:'sensitive'}}]},200).arkImage({prompt:'x'}),blocked('生成的内容含有敏感信息，请修改提示词后再生成。'))
  // 国际版同样只提示
  const bp=createMediaGateway({ark:()=>({apiKey:'k',platform:'byteplus'}),outDir:out,fetch:async()=>json({error:{code:'InputTextSensitiveContentDetected',message:'sensitive'}},400)})
  await assert.rejects(bp.arkImage({prompt:'x'}),blocked('提示词含有敏感词，请修改后再生成。'))
  // 视频建任务、视频任务失败也一样
  await assert.rejects(gw({error:{code:'InputTextSensitiveContentDetected',message:'sensitive'}}).arkVideoCreate({prompt:'x',ratio:'16:9',duration:5}),blocked('提示词含有敏感词，请修改后再生成。'))
  const st=await gw({status:'failed',error:{code:'OutputVideoSensitiveContentDetected',message:'The generated video may contain sensitive information.'}},200).arkVideoStatus({remoteTaskId:'cgt-1'})
  assert.deepEqual(st,{status:'failed',reason:'生成的内容含有敏感信息，请修改提示词后再生成。',code:'CONTENT_BLOCKED'})
  // 不是审核的 400 仍原样说明
  await assert.rejects(gw({error:{code:'InvalidParameter',message:'size is invalid'}}).arkImage({prompt:'x'}),/返回错误（400）：size is invalid/)
})
test('网关：fal / 自定义服务被内容审核拦下，同样只提示、带 CONTENT_BLOCKED',async()=>{
  const g=createMediaGateway({readState:()=>[{kind:'image',activeProvider:'fal',providers:[{id:'fal',configured:true}]}],
    runFal:async()=>{throw Object.assign(new Error('fal HTTP 422: content_policy_violation: prompt flagged'),{status:502})}})
  await assert.rejects(g.generate({kind:'image',prompt:'x'}),e=>e.code==='CONTENT_BLOCKED'&&e.status===400&&e.message==='提示词含有敏感词，请修改后再生成。')
  const plain=createMediaGateway({readState:()=>[],runFal:async()=>{throw Object.assign(new Error('fal HTTP 500: boom'),{status:502})}})
  await assert.rejects(plain.generate({kind:'image',prompt:'x'}),e=>!e.code&&/boom/.test(e.message))
})
test('页面：审核拦截写成提示（hint）不写成报错（error），网关提示原样保留，LibTV 原文换成提示',async()=>{
  const {blockedHint,setFailure}=await import('../public/content-blocked.mjs')
  assert.deepEqual(setFailure({},'提示词含有敏感词，请修改后再生成。','CONTENT_BLOCKED'),{hint:'提示词含有敏感词，请修改后再生成。',error:''})
  assert.deepEqual(setFailure({},'size is invalid'),{hint:'',error:'size is invalid'})
  assert.equal(blockedHint('','生成的内容含有敏感信息，请修改提示词后再生成。'),'生成的内容含有敏感信息，请修改提示词后再生成。')
  assert.equal(blockedHint('','提示词或参考图含有敏感内容，请修改后再生成。'),'提示词或参考图含有敏感内容，请修改后再生成。')
  assert.equal(blockedHint('','The request failed because the input text may contain sensitive information. Request id: 1'),'提示词含有敏感词，请修改后再生成。')
  assert.equal(blockedHint('','LibTV 任务失败：内容违规'),'提示词或参考图含有敏感内容，请修改后再生成。')
})
test('网关：查 Seedance 状态，成功后马上下载到本机，再查不再下载',async t=>{
  const out=await tempDir(t,'own-gw-')
  let state='running',downloads=0
  const g=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async url=>{
    if(url.startsWith('https://cdn.example/')){downloads++;return new Response(Buffer.from('mp4-bytes'))}
    if(state==='failed')return json({id:'t1',status:'failed',error:{code:'OutputVideoSensitiveContentDetected',message:'risk'}})
    return json({id:'t1',status:state,content:{video_url:'https://cdn.example/v.mp4'}})
  }})
  assert.deepEqual(await g.arkVideoStatus({remoteTaskId:'t1'}),{status:'running',state:'running'})
  state='succeeded'
  const done=await g.arkVideoStatus({remoteTaskId:'t1'})
  assert.equal(done.status,'done')
  assert.equal(await readFile(done.file,'utf8'),'mp4-bytes')
  assert.deepEqual(await g.arkVideoStatus({remoteTaskId:'t1'}),done)
  assert.equal(downloads,1)
  state='failed'
  const bad=await g.arkVideoStatus({remoteTaskId:'t2'})
  assert.equal(bad.status,'failed')
  assert.match(bad.reason,/含有敏感/);assert.equal(bad.code,'CONTENT_BLOCKED')
  await assert.rejects(g.arkVideoStatus({remoteTaskId:'../x'}),/编号无效/)
})

test('宿主转发口：/media/ark* 要 token，出图先回 200 再把结果写进响应体，不回密钥',async t=>{
  const media={state:()=>[],generate:async()=>({}),arkInfo:()=>({ready:true,videoModel:'m'}),
    arkImage:async b=>{if(b.prompt==='bad')throw Object.assign(new Error('图片提示词无效'),{status:400});return {file:'/tmp/x.png',model:'s'}},
    arkVideoCreate:async b=>({remoteTaskId:'t-'+b.duration,model:'m',resolution:'720p'}),
    arkVideoStatus:async()=>({status:'running'}),
    arkAudio:async b=>{if(b.prompt==='bad')throw Object.assign(new Error('并发上限'),{status:429});return {file:'/tmp/a.wav',model:'sa',durationMs:4000}}}
  const w=createHostWriter({complete:async()=>'',media})
  const {base,token}=await w.start()
  t.after(()=>w.stop())
  const call=(path,body,auth='Bearer '+token)=>fetch(base+path,{method:body?'POST':'GET',headers:{Authorization:auth,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
  assert.equal((await call('/media/ark',null,'Bearer wrong')).status,401)
  assert.deepEqual(await (await call('/media/ark')).json(),{ready:true,videoModel:'m'})
  assert.deepEqual(await (await call('/media/ark/image',{prompt:'杯子'})).json(),{file:'/tmp/x.png',model:'s'})
  const late=await call('/media/ark/image',{prompt:'bad'})
  assert.equal(late.status,200)
  assert.deepEqual(await late.json(),{error:{message:'图片提示词无效',status:400}})
  assert.equal((await (await call('/media/ark/video/create',{duration:6})).json()).remoteTaskId,'t-6')
  assert.equal((await call('/media/ark/video/nope',{})).status,404)
  assert.deepEqual(await (await call('/media/ark/audio',{prompt:'旁白'})).json(),{file:'/tmp/a.wav',model:'sa',durationMs:4000})
  const busy=await call('/media/ark/audio',{prompt:'bad'})
  assert.equal(busy.status,200)
  assert.deepEqual(await busy.json(),{error:{message:'并发上限',status:429}})
})

// ── 本机服务：同一套 libtv* 回执协议 ──

/** 假的宿主转发口：记下每次调用，按路径回结果 */
function fakeHost(dir,over={}){
  const calls=[]
  let status={status:'running'}
  const routes={
    '/media/ark':()=>({ready:true,maxAudioSeconds:360,maxVideoRefs:9,maxImageRefs:10,videoModel:'doubao-seedance-2-0-fast-260128',resolution:'720p'}),
    '/media/ark/image':()=>{const f=join(dir,'gen-'+calls.length+'.png');writeFileSync(f,pngBytes);return {file:f,model:'doubao-seedream-5-5-261028'}},
    '/media/ark/video/create':()=>({remoteTaskId:'cgt-'+calls.length,model:'doubao-seedance-2-0-fast-260128',resolution:'720p'}),
    '/media/ark/audio':()=>{const f=join(dir,'a-'+calls.length+'.wav');writeFileSync(f,'RIFFwave');return {file:f,model:'doubao-seed-audio-1-5-261128',durationMs:4200}},
    '/media/ark/video/status':()=>{
      if(status.status!=='done')return status
      const f=join(dir,'v-'+calls.length+'.mp4');writeFileSync(f,'video');return {status:'done',file:f}
    },
    ...over,
  }
  const fetch=async(url,init)=>{
    const path=new URL(url).pathname
    const body=init.body?JSON.parse(init.body):null
    calls.push({path,body,auth:init.headers.Authorization})
    const out=await routes[path](body)
    return out instanceof Response?out:json(out)
  }
  return {fetch,calls,setStatus:s=>{status=s}}
}
async function setup(t,over){
  const dir=await tempDir(t,'own-media-')
  mkdirSync(join(dir,'host'),{recursive:true})
  const host=fakeHost(join(dir,'host'),over)
  const own=ownService(join(dir,'jobs'),{host:'http://127.0.0.1:9',token:'tok',fetch:host.fetch,retryMs:5})
  return {dir,host,own}
}
const settle=()=>new Promise(r=>setTimeout(r,20))
const videoInput=(extra={})=>({projectId:randomUUID(),projectName:'测试',title:'开场',prompt:'资产图锚定：\n角色 小明 的参考图是 {{Mixed 1}} （小明的参考图）\n场景 客厅 的参考图是 {{Mixed 2}} （客厅的参考图）\n\n---\n\n当前分镜的分段描述：\n0–5 秒\n画面：{{Mixed 1}} 走进 {{Mixed 2}}。',
  duration:5,ratio:'16:9',references:[{id:'a1',name:'小明',type:'character',image:png},{id:'a2',name:'客厅',type:'scene',image:png.replace('AQID','AQIE')}],
  reviewedAssetIds:['a1','a2'],bindingVersion:videoBindingVersion,...extra})

test('通道：新建按页面带的 channel，后续操作按回执在哪里（图片、视频、音频都一样）',async t=>{
  const {own}=await setup(t)
  assert.equal(await own.owns({action:'libtvImageSubmit',channel:'own'}),true)
  assert.equal(await own.owns({action:'libtvImageSubmit'}),false)
  assert.equal(await own.owns({action:'libtvAudioPrepare',channel:'own'}),true)
  assert.equal(await own.owns({action:'libtvAudioPrepare'}),false)
  assert.equal(await own.owns({action:'libtvAuth'}),false)
  assert.equal(await own.owns({action:'libtvAuth',channel:'own'}),true)
  const id=randomUUID()
  assert.equal(await own.owns({action:'libtvStatus',input:{taskId:id}}),false)
  await own({action:'libtvPrepare',input:videoInput(),requestId:id,channel:'own'})
  assert.equal(await own.owns({action:'libtvStatus',input:{taskId:id}}),true,'回执在自有模型这边：没带 channel 也转过来')
  assert.equal(await own.owns({action:'libtvStatus',input:{taskId:id},channel:'libtv'}),false)
})

test('授权：自有模型配好了回 connected；没配好报错说明去「模型配置」；不在 qiye-app 里说明原因',async t=>{
  const {own,host}=await setup(t)
  const auth=await own({action:'libtvAuth',channel:'own'})
  assert.deepEqual([auth.state,auth.channel],['connected','own'])
  // 当前型号的限制一起回，页面按它写说明（不写死 1080p / 张数）
  assert.deepEqual(auth.limits,{videoModel:'doubao-seedance-2-0-fast-260128',resolution:'720p',maxVideoRefs:9,minDuration:undefined,maxDuration:undefined})
  assert.equal(host.calls[0].auth,'Bearer tok')
  const {own:off}=await setup(t,{'/media/ark':()=>({ready:false})})
  await assert.rejects(off({action:'libtvAuth',channel:'own'}),e=>e.status===403&&e.message===OWN_NOT_READY)
  const alone=ownService(join(await tempDir(t,'own-alone-'),'jobs'),{host:''})
  await assert.rejects(alone({action:'libtvOpenLogin',channel:'own'}),e=>e.status===501&&/qiye-app/.test(e.message))
})

test('资产图：先写回执再出图，出完可查可取；同一编号内容变了拒绝，没变只回原回执',async t=>{
  const {own,host}=await setup(t)
  const id=randomUUID(),input={confirmed:true,projectId:randomUUID(),prompt:'一只红色马克杯，白底道具设定图。',assetType:'prop',title:'杯子'}
  const first=await own({action:'libtvImageSubmit',input,requestId:id,channel:'own'})
  assert.equal(first.taskId,id)
  assert.equal(first.status,'submitted')
  await settle()
  const status=await own({action:'libtvImageStatus',input:{taskId:id,verify:true}})
  assert.equal(status.status,'done')
  const file=await own({action:'libtvImageFile',input:{taskId:id}})
  assert.equal(file.contentType,'image/png')
  assert.deepEqual(await readFile(file.path),pngBytes)
  const image=host.calls.find(c=>c.path==='/media/ark/image')
  assert.equal(image.body.ratio,'16:9')
  assert.deepEqual(image.body.images,[])
  assert.match(image.body.prompt,/红色马克杯/)
  assert.equal((await own({action:'libtvImageSubmit',input,requestId:id,channel:'own'})).status,'done')
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/image').length,1,'同一回执不会再出一次图')
  await assert.rejects(own({action:'libtvImageSubmit',input:{...input,prompt:'蓝色杯子'},requestId:id,channel:'own'}),e=>e.status===409)
})

test('分镜图：参考图顺序就是 图1、图2…，画布槽位写法换成 图n；出图失败如实记下',async t=>{
  const {own,host}=await setup(t,{'/media/ark/image':()=>new Response(JSON.stringify({error:{message:'火山方舟账户余额不足或已欠费，请到火山引擎控制台充值后重试。',status:402}}),{status:200})})
  const id=randomUUID()
  const input={mode:'storyboard',confirmed:true,projectId:randomUUID(),title:'开场',ratio:'9:16',prompt:'小明坐在客厅沙发上看手机。',
    references:[{id:'a1',name:'小明',image:png},{id:'a2',name:'客厅',image:png.replace('AQID','AQIE')}],storyboardBindings:{assetIds:['a1','a2'],markSites:[]}}
  await own({action:'libtvImageSubmit',input,requestId:id,channel:'own'})
  await settle()
  const sent=host.calls.find(c=>c.path==='/media/ark/image').body
  assert.equal(sent.ratio,'9:16')
  assert.deepEqual(sent.images,[png,png.replace('AQID','AQIE')])
  assert.match(sent.prompt,/小明 图1\n客厅 图2/)
  assert.doesNotMatch(sent.prompt,/\{\{Image/)
  const failed=await own({action:'libtvImageStatus',input:{taskId:id}})
  assert.equal(failed.status,'failed')
  assert.match(failed.reason,/余额不足/)
})

test('资产图提示词：去掉只给 LibTV 画布用的「图n：{{Image n}}」行，保留正文里的 图n',()=>{
  const input={mode:'wardrobe',confirmed:true,projectId:randomUUID(),assetType:'character',prompt:'图1是角色，图2是要换上的外套。',references:[png,png]}
  const {refs,referenceDetails}=imageRequest(input)
  const prompt=ownImagePrompt(input,refs,referenceDetails,{wardrobe:true,storyboard:false})
  assert.doesNotMatch(prompt,/^图\d+：图\d+$/m)
  assert.match(prompt,/图1是角色，图2是要换上的外套。/)
})

test('视频提示词：{{Mixed n}} 换成 图n，参考图按 资产图 → 标识细节图 → 分镜构图图 排；超限先去细节图再去构图图',()=>{
  const input=videoInput({storyboardReference:{id:'storyboard-shot-1',name:'分镜构图参考',image:'data:image/png;base64,U1RPUlk='}})
  const r=ownVideoRequest(input,9)
  assert.equal(r.images.length,3)
  assert.equal(r.images[2],'data:image/png;base64,U1RPUlk=')
  assert.doesNotMatch(r.prompt,/\{\{Mixed/)
  assert.match(r.prompt,/角色 小明 的参考图是 图1/)
  assert.match(r.prompt,/分镜构图参考 图3/)
  const tight=ownVideoRequest(input,2)
  assert.deepEqual(tight.dropped,{details:0,storyboard:true})
  assert.equal(tight.images.length,2)
  assert.throws(()=>ownVideoRequest(input,1),/最多 1 张参考图/)
})

test('镜头视频：Prepare 只存请求，Run 建一次远端任务，重复 Run 不再建，查到完成后可取文件',async t=>{
  const {own,host}=await setup(t)
  const id=randomUUID()
  const prepared=await own({action:'libtvPrepare',input:videoInput(),requestId:id,channel:'own'})
  assert.deepEqual([prepared.status,prepared.referenceCount],['quoted',2])
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/video/create').length,0)
  await assert.rejects(own({action:'libtvRun',input:{taskId:id}}),e=>e.status===409)
  const [a,b]=await Promise.all([own({action:'libtvRun',input:{taskId:id,confirmed:true}}),own({action:'libtvRun',input:{taskId:id,confirmed:true}})])
  assert.equal(a.status,'submitted')
  assert.equal(b.status,'submitted')
  const creates=host.calls.filter(c=>c.path==='/media/ark/video/create')
  assert.equal(creates.length,1,'同一回执只建一次远端任务')
  assert.equal(creates[0].body.duration,5)
  assert.equal(creates[0].body.images.length,2)
  assert.match(creates[0].body.prompt,/图1 走进 图2/)
  assert.equal((await own({action:'libtvStatus',input:{taskId:id,verify:true}})).status,'submitted')
  host.setStatus({status:'done'})
  const done=await own({action:'libtvStatus',input:{taskId:id}})
  assert.deepEqual([done.status,done.resolution],['done','720p'])
  const file=await own({action:'libtvFile',input:{taskId:id}})
  assert.equal(file.contentType,'video/mp4')
  assert.equal(await readFile(file.path,'utf8'),'video')
  assert.equal((await own({action:'libtvRun',input:{taskId:id,confirmed:true}})).status,'done')
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/video/create').length,1)
})

test('镜头视频：超过 15 秒说明要拆镜头；内容变了的同一编号拒绝；音色参考不支持',async t=>{
  const {own}=await setup(t)
  await assert.rejects(own({action:'libtvPrepare',input:videoInput({duration:20}),requestId:randomUUID(),channel:'own'}),/4–15 秒，本镜 20 秒。请在分镜里把这一镜拆成两镜/)
  await assert.rejects(own({action:'libtvPrepare',input:videoInput({voices:[{taskId:randomUUID()}]}),requestId:randomUUID(),channel:'own'}),/音色参考/)
  const id=randomUUID(),input=videoInput()
  await own({action:'libtvPrepare',input,requestId:id,channel:'own'})
  await assert.rejects(own({action:'libtvPrepare',input:{...input,duration:6},requestId:id,channel:'own'}),e=>e.status===409)
})

test('镜头视频：建任务没答复记为失败且不会再建；被火山方舟回 429 的排队，查状态时再提交',async t=>{
  let creates=0,mode='lost'
  const {own,host}=await setup(t,{'/media/ark/video/create':()=>{
    creates++
    if(mode==='lost')throw new Error('socket hang up')
    if(mode==='busy')return new Response(JSON.stringify({error:{message:'火山方舟视频任务已到并发上限'}}),{status:429})
    return {remoteTaskId:'cgt-ok',model:'m',resolution:'720p'}
  }})
  const lost=randomUUID()
  await own({action:'libtvPrepare',input:videoInput(),requestId:lost,channel:'own'})
  const r=await own({action:'libtvRun',input:{taskId:lost,confirmed:true}})
  assert.equal(r.status,'failed')
  assert.match(r.reason,/可能已经建了任务/)
  await own({action:'libtvRun',input:{taskId:lost,confirmed:true}})
  await own({action:'libtvStatus',input:{taskId:lost}})
  assert.equal(creates,1,'没答复的不再自动重建')
  mode='busy'
  const queued=randomUUID()
  await own({action:'libtvPrepare',input:videoInput(),requestId:queued,channel:'own'})
  assert.equal((await own({action:'libtvRun',input:{taskId:queued,confirmed:true}})).status,'submitted')
  mode='ok'
  assert.equal((await own({action:'libtvStatus',input:{taskId:queued}})).status,'submitted')
  assert.equal(creates,3)
  const statusCalls=host.calls.filter(c=>c.path==='/media/ark/video/status').length
  await own({action:'libtvStatus',input:{taskId:queued}})
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/video/status').length,statusCalls+1,'提交后改为查远端状态')
  assert.equal(creates,3)
})

test('镜头视频：本服务自己最多同时跑 3 条，第 4 条排队，前面完成后再提交',async t=>{
  const {own,host}=await setup(t)
  const ids=[randomUUID(),randomUUID(),randomUUID(),randomUUID()]
  for(const id of ids)await own({action:'libtvPrepare',input:videoInput(),requestId:id,channel:'own'})
  for(const id of ids)assert.equal((await own({action:'libtvRun',input:{taskId:id,confirmed:true}})).status,'submitted')
  const creates=()=>host.calls.filter(c=>c.path==='/media/ark/video/create').length
  assert.equal(creates(),3)
  await own({action:'libtvStatus',input:{taskId:ids[3]}})
  assert.equal(creates(),3,'还在排队')
  host.setStatus({status:'done'})
  await own({action:'libtvStatus',input:{taskId:ids[0]}})
  host.setStatus({status:'running'})
  await own({action:'libtvStatus',input:{taskId:ids[3]}})
  assert.equal(creates(),4)
})

test('本服务重启：还在提交的视频记为失败并说明可能已建任务；还在出的图记为失败可重画',async t=>{
  const dir=await tempDir(t,'own-restart-')
  mkdirSync(join(dir,'host'))
  let release
  const host=fakeHost(join(dir,'host'),{
    '/media/ark/video/create':()=>new Promise(()=>{}),
    '/media/ark/image':()=>new Promise(r=>{release=r}),
  })
  const before=ownService(join(dir,'jobs'),{host:'http://h',token:'t',fetch:host.fetch})
  const video=randomUUID(),image=randomUUID()
  await before({action:'libtvPrepare',input:videoInput(),requestId:video,channel:'own'})
  void before({action:'libtvRun',input:{taskId:video,confirmed:true}})
  await before({action:'libtvImageSubmit',input:{confirmed:true,projectId:randomUUID(),prompt:'杯子',assetType:'prop'},requestId:image,channel:'own'})
  await settle()
  const after=ownService(join(dir,'jobs'),{host:'http://h',token:'t',fetch:host.fetch})
  const v=await after({action:'libtvStatus',input:{taskId:video}})
  assert.equal(v.status,'failed')
  assert.match(v.reason,/不确定火山方舟是否已建任务/)
  const i=await after({action:'libtvImageStatus',input:{taskId:image}})
  assert.equal(i.status,'failed')
  release?.(json({file:'/nope.png'}))
})

// ── 配音、配乐（Seed Audio 1.5）──

const wavBytes=Buffer.concat([Buffer.from('RIFF'),Buffer.alloc(4),Buffer.from('WAVE'),Buffer.alloc(8)])
const voiceData='data:audio/wav;base64,'+wavBytes.toString('base64')

test('网关：Seed Audio 1.5 同步出音频，提示词一段 text、参考音色按 reference_audio 传，wav 拿到就下载到本机，不回密钥',async t=>{
  const out=await tempDir(t,'own-gw-')
  const calls=[]
  const g=createMediaGateway({ark:()=>({apiKey:'sk-audio'}),outDir:out,fetch:async(url,init)=>{
    calls.push({url,init})
    if(url.startsWith('https://ark-'))return new Response(wavBytes,{status:200})
    return json({id:'cgt-audio-1',model:SEED_AUDIO_MODEL,output_format:'wav',content:{audios:[{url:'https://ark-cdn.example/a.wav'}]},usage:{duration_ms:4100}})
  }})
  assert.equal(g.arkInfo().audioModel,SEED_AUDIO_MODEL)
  const r=await g.arkAudio({prompt:'为 15 秒的 TVC 广告创作纯器乐背景音乐',references:[voiceData]})
  const body=JSON.parse(calls[0].init.body)
  assert.match(calls[0].url,/\/api\/v3\/contents\/generations$/)
  assert.equal(calls[0].init.headers.Authorization,'Bearer sk-audio')
  assert.equal(body.model,'doubao-seed-audio-1-5-261128')
  assert.deepEqual(body.content,[{type:'text',text:'为 15 秒的 TVC 广告创作纯器乐背景音乐'},{type:'audio_url',audio_url:{url:voiceData},role:'reference_audio'}])
  assert.deepEqual([body.output_format,body.watermark,body.audio_config],['wav',false,{sample_rate:44100,loudness_rate:30}])
  assert.equal(calls[1].url,'https://ark-cdn.example/a.wav')
  assert.match(r.file,/seedaudio-cgt-audio-1\.wav$/)
  assert.deepEqual(await readFile(r.file),wavBytes)
  assert.equal(r.durationMs,4100)
  assert.doesNotMatch(JSON.stringify(r),/sk-audio/)
  const custom=createMediaGateway({ark:()=>({apiKey:'k',audioModel:'doubao-seed-audio-1-5-270101'}),outDir:out})
  assert.equal(custom.arkInfo().audioModel,'doubao-seed-audio-1-5-270101','型号可以换')
})

test('网关：Seed Audio 超长文案自己拦下（接口会悄悄截断）；参考音色只收 wav / mp3、最多 6 段；429 换成并发说明',async t=>{
  const out=await tempDir(t,'own-gw-')
  const g=createMediaGateway({ark:()=>({apiKey:'k'}),outDir:out,fetch:async()=>json({error:{code:'RateLimitExceeded',message:'too many'}},429)})
  await assert.rejects(g.arkAudio({prompt:'字'.repeat(10001)}),e=>e.status===400&&/10000 字/.test(e.message))
  await assert.rejects(g.arkAudio({prompt:'x',references:Array(7).fill(voiceData)}),/最多 6 段/)
  await assert.rejects(g.arkAudio({prompt:'x',references:['data:audio/ogg;base64,AAAA']}),/不是 wav \/ mp3/)
  await assert.rejects(g.arkAudio({prompt:'x'}),e=>e.status===429&&/并发上限/.test(e.message))
  const none=createMediaGateway({ark:()=>({apiKey:''}),outDir:out,fetch:()=>assert.fail('不应调用')})
  await assert.rejects(none.arkAudio({prompt:'x'}),e=>e.status===403&&e.message===OWN_NOT_READY)
})

const audioInput=(extra={})=>({key:'music',kind:'music',name:'背景音乐',style:'温暖钢琴，轻快',duration:30,projectId:randomUUID(),projectName:'测试',...extra})

test('配音配乐：提示词与 LibTV 同一套（audioRequest）；Prepare 只存请求不花钱，Run 出一次，查到完成后取回 wav',async t=>{
  const {own,host}=await setup(t)
  const id=randomUUID(),input=audioInput()
  const prepared=await own({action:'libtvAudioPrepare',input,requestId:id,channel:'own'})
  assert.deepEqual(prepared,{taskId:id,status:'quoted',channel:'own'})
  assert.deepEqual(host.calls.map(c=>c.path),['/media/ark'],'Prepare 不出音频')
  const again=await own({action:'libtvAudioPrepare',input,requestId:id,channel:'own'})
  assert.equal(again.status,'quoted')
  await assert.rejects(own({action:'libtvAudioPrepare',input:{...input,style:'摇滚'},requestId:id,channel:'own'}),e=>e.status===409)
  await assert.rejects(own({action:'libtvAudioRun',input:{taskId:id}}),e=>e.status===409)
  const run=await own({action:'libtvAudioRun',input:{taskId:id,confirmed:true}})
  assert.equal(run.status,'submitted')
  await own({action:'libtvAudioRun',input:{taskId:id,confirmed:true}})
  await settle()
  const sent=host.calls.filter(c=>c.path==='/media/ark/audio')
  assert.equal(sent.length,1,'同一回执只出一次')
  assert.equal(sent[0].body.prompt,audioRequest(input).prompt)
  assert.match(sent[0].body.prompt,/无人声、无歌词/)
  assert.equal(sent[0].body.loudness,30)
  assert.equal(await own.owns({action:'libtvAudioStatus',input:{taskId:id}}),true,'回执在自有模型这边：查询自动转过来')
  assert.equal((await own({action:'libtvAudioStatus',input:{taskId:id}})).status,'done')
  const f=await own({action:'libtvAudioFile',input:{taskId:id}})
  assert.equal(f.contentType,'audio/wav')
  assert.equal(await readFile(f.path,'utf8'),'RIFFwave')
  await assert.rejects(own({action:'libtvAudioFile',input:{taskId:randomUUID()}}),e=>e.status===404)
})

test('配音配乐：旁白三条候选和角色音色试音走同一套校验；超过 6 分钟的配乐按 6 分钟写，页面再循环铺满',async t=>{
  const {own,host}=await setup(t)
  const take=audioInput({key:'narration-take-1',kind:'narration',name:'旁白候选一',line:'好咖啡，慢慢来。',style:'温暖女声，语速适中，亲切自然',referenceOnly:true,duration:undefined})
  await own({action:'libtvAudioPrepare',input:take,requestId:randomUUID(),channel:'own'})
  await assert.rejects(own({action:'libtvAudioPrepare',input:{...take,line:'字'.repeat(40)},requestId:randomUUID(),channel:'own'}),/音色文案/)
  await assert.rejects(own({action:'libtvAudioPrepare',input:audioInput({kind:'voice',key:'voice:x',line:'你好',style:'少年',characterId:'bad id!'}),requestId:randomUUID(),channel:'own'}),/角色/)
  const long=randomUUID()
  await own({action:'libtvAudioPrepare',input:audioInput({duration:500}),requestId:long,channel:'own'})
  await own({action:'libtvAudioRun',input:{taskId:long,confirmed:true}})
  await settle()
  const prompt=host.calls.find(c=>c.path==='/media/ark/audio').body.prompt
  assert.match(prompt,/360秒/)
  assert.doesNotMatch(prompt,/500/)
})

test('配音配乐：被回 429 稍后自动重发；失败如实记下；本服务重启时还在出的记为失败，可重新生成',async t=>{
  let busy=1
  const {own,host}=await setup(t,{'/media/ark/audio':()=>busy-->0?json({error:{message:'火山方舟配音配乐请求已到并发上限，稍后自动重试。',status:429}}):json({error:{message:'Seed Audio 判定文案或描述不合规',status:400}})})
  const id=randomUUID()
  await own({action:'libtvAudioPrepare',input:audioInput(),requestId:id,channel:'own'})
  await own({action:'libtvAudioRun',input:{taskId:id,confirmed:true}})
  await settle();await settle()
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/audio').length,2,'429 没有执行，再发一次')
  const failed=await own({action:'libtvAudioStatus',input:{taskId:id}})
  assert.equal(failed.status,'failed')
  assert.match(failed.reason,/不合规/)

  const dir=await tempDir(t,'own-audio-restart-')
  const stuck=fakeHost(dir,{'/media/ark/audio':()=>new Promise(()=>{})})
  const before=ownService(join(dir,'jobs'),{host:'http://h',token:'t',fetch:stuck.fetch})
  const job=randomUUID()
  await before({action:'libtvAudioPrepare',input:audioInput(),requestId:job,channel:'own'})
  await before({action:'libtvAudioRun',input:{taskId:job,confirmed:true}})
  const after=ownService(join(dir,'jobs'),{host:'http://h',token:'t',fetch:stuck.fetch})
  const r=await after({action:'libtvAudioStatus',input:{taskId:job}})
  assert.equal(r.status,'failed')
  assert.match(r.reason,/中断/)
})

test('配音配乐：本服务最多同时出 3 条，第 4 条等前面出完再发',async t=>{
  const waits=[]
  const {own,host}=await setup(t,{'/media/ark/audio':()=>new Promise(r=>waits.push(r))})
  const ids=[randomUUID(),randomUUID(),randomUUID(),randomUUID()]
  for(const id of ids){
    await own({action:'libtvAudioPrepare',input:audioInput({style:'风格'+id.slice(0,4)}),requestId:id,channel:'own'})
    await own({action:'libtvAudioRun',input:{taskId:id,confirmed:true}})
  }
  await settle()
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/audio').length,3)
  waits[0](json({error:{message:'失败',status:400}}))
  await settle()
  assert.equal(host.calls.filter(c=>c.path==='/media/ark/audio').length,4)
  for(const w of waits.slice(1))w(json({error:{message:'失败',status:400}}))
  await settle()
})

test('镜头视频：Seedance 说「可能含真人」时按被拒的是哪张图处理——派生图（构图图、细节图）去掉重提，资产图说清是哪个资产',async t=>{
  const face=image=>json({error:{message:'Seedance 判定参考图里有真人人脸，没有生成（不扣费）。',status:400,code:'REAL_FACE',...(image?{image}:{})}},400)
  const frame='data:image/png;base64,U1RPUlk='
  const withFrame=()=>videoInput({storyboardReference:{id:'storyboard-shot-1',name:'分镜构图参考',image:frame}})
  // 1) 被拒的是第 3 张（构图图）：只带资产图重提一次
  let n=0
  const a=await setup(t,{'/media/ark/video/create':()=>++n===1?face(3):({remoteTaskId:'cgt-ok',model:'m',resolution:'720p'})})
  const id=randomUUID()
  await a.own({action:'libtvPrepare',input:withFrame(),requestId:id,channel:'own'})
  assert.equal((await a.own({action:'libtvRun',input:{taskId:id,confirmed:true}})).status,'submitted')
  const creates=a.host.calls.filter(c=>c.path==='/media/ark/video/create')
  assert.equal(creates.length,2)
  assert.deepEqual(creates[1].body.images,creates[0].body.images.slice(0,2),'第二次只带资产图')
  assert.doesNotMatch(creates[1].body.prompt,/图3|\{\{Mixed/)
  assert.match(creates[1].body.prompt,/图1 走进 图2/)
  // 2) 被拒的是第 1 张（资产「小明」）：不重提，报错点名资产
  const b=await setup(t,{'/media/ark/video/create':()=>face(1)})
  const id2=randomUUID()
  await b.own({action:'libtvPrepare',input:withFrame(),requestId:id2,channel:'own'})
  const r2=await b.own({action:'libtvRun',input:{taskId:id2,confirmed:true}})
  assert.equal(r2.status,'failed')
  assert.match(r2.reason,/资产「小明」的图[\s\S]*只认本账号 Seedream 直接文字生成的原图[\s\S]*重绘/)
  assert.equal(b.host.calls.filter(c=>c.path==='/media/ark/video/create').length,1)
  // 3) 没说是哪张（老网关只有文案）：有派生图就先去掉派生图重提；没有派生图直接说明
  let m=0
  const c=await setup(t,{'/media/ark/video/create':()=>++m===1?json({error:{message:'Seedance 判定参考图里有真人人脸',status:400}},400):({remoteTaskId:'cgt-2',model:'m',resolution:'720p'})})
  const id3=randomUUID()
  await c.own({action:'libtvPrepare',input:withFrame(),requestId:id3,channel:'own'})
  assert.equal((await c.own({action:'libtvRun',input:{taskId:id3,confirmed:true}})).status,'submitted')
  const d=await setup(t,{'/media/ark/video/create':()=>face(0)})
  const id4=randomUUID()
  await d.own({action:'libtvPrepare',input:videoInput(),requestId:id4,channel:'own'})
  const r4=await d.own({action:'libtvRun',input:{taskId:id4,confirmed:true}})
  assert.equal(r4.status,'failed')
  assert.equal(d.host.calls.filter(c=>c.path==='/media/ark/video/create').length,1)
})
