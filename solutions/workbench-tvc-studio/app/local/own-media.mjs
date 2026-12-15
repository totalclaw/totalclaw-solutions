// 「模型配置」选了自有模型时，「AI 文字成片」的资产图 / 分镜图 / 镜头视频改走火山方舟（豆包 Seedream / Seedance）。
// 和 libtv.mjs 同一套动作和回执格式（页面不用分两套流程）：
//   libtvImageSubmit / libtvImageStatus / libtvImageFile   资产图、分镜图（Seedream 同步出图，在本服务后台跑，页面轮询）
//   libtvPrepare / libtvRun / libtvStatus / libtvFile      镜头视频（Prepare 只核对并存好请求，Run 才建 Seedance 任务）
//   libtvAudioPrepare / Run / Status / File                第 04 步配乐、旁白和角色音色试音（豆包 Seed Audio 1.5 同步出音频，在本服务后台跑，页面轮询）
//   libtvAuth / libtvLogin / libtvOpenLogin                自有模型配好了就回 connected，没配好报错说明去哪里配
// 密钥在 qiye-app 里：本服务只经宿主转发口（FRAME_WRITER_BASE + token，见 src/main/host-writer.cjs）调 /media/ark/*。
//
// 回执（每个 requestId 一个 JSON 文件）：
//   图片 {kind:'image', state:'submitted'|'done'|'failed', signature, file?}：先写回执再出图；本服务重启时还在出的图记为失败（可重画）。
//   音频 {kind:'audio', state:'quoted'|'submitted'|'done'|'failed', signature}：Prepare 只核对并存好请求；Run 先记 submitted 再出音频，
//     同一回执只出一次；本服务最多同时出 3 条（账号上限 5 路），被回 429 的稍后自动重试；重启时还在出的记为失败（可重新生成）。
//   视频 {kind:'video', state:'quoted'|'checking'|'submitted'|'done'|'failed', signature, remoteTaskId?}：
//     Run 先把 state 记成 checking 再建任务，拿到 remoteTaskId 马上写盘；同一回执之后只查状态，绝不再建第二条远端任务。
//     建任务没得到明确答复（超时 / 断连 / 本服务重启）记为失败并说明可能已建任务，由用户决定是否重新生成。
//     个人账号同时最多 3 条视频任务：本服务自己最多同时跑 3 条，多出来的（或被火山方舟回 429 的）排队（waiting），查状态时再提交。
// 视频参考图顺序（提示词里的 图1、图2… 与此一致）：本镜资产图（按复核顺序）→ 商品标识细节图 → 分镜构图图。
//   超过模型上限时先从后往前去掉标识细节图，再去掉分镜构图图；只剩资产图仍超限就报错，请用户拆分镜头。
import {createHash} from 'node:crypto'
import {copyFile, mkdir, readFile, readdir, rm, stat} from 'node:fs/promises'
import {extname,join} from 'node:path'
import {audioRequest,detailBinding,imageArgs,imageRequest,publicImageError} from './libtv.mjs'
import {magiVideoPrompt,videoBindingVersion} from '../public/video-prompts.mjs'
import {stripVideoDirection} from '../public/creative-direction.mjs'
import {writeFileAtomic} from './atomic-file.mjs'
import {MODEL_SETUP_MESSAGE} from '../public/model-setup.mjs'

const fail=(message,status=400)=>Object.assign(new Error(message),{status})
const hash=v=>createHash('sha256').update(v).digest('hex')
const validId=v=>typeof v==='string'&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v)
const nodeKey=v=>typeof v==='string'&&/^[\w-]{1,140}$/.test(v)
export const OWN_NOT_READY=MODEL_SETUP_MESSAGE
const NO_HOST='只有在 qiye-app 里打开时，才能用自有模型生成图片和视频。'
const RATIOS=['16:9','9:16','1:1','4:3','3:4','21:9']
export const OWN_MAX_SECONDS=15
const MAX_ACTIVE=3
const MAX_AUDIO=3
// LibTV Seed Audio 1.0 用 vol=1.3；Seed Audio 1.5 只有 loudness_rate（-50–100），按 +30% 对应
const AUDIO_LOUDNESS=30
const WAIT_LIMIT_MS=3*3600000
const KEEP_MEDIA_MS=7*86400000
const IMAGE_ACTIONS=new Set(['libtvImageSubmit','libtvImageStatus','libtvImageFile'])
const VIDEO_ACTIONS=new Set(['libtvPrepare','libtvRun','libtvStatus','libtvFile'])
const AUTH_ACTIONS=new Set(['libtvAuth','libtvLogin','libtvOpenLogin'])
const AUDIO_ACTIONS=new Set(['libtvAudioPrepare','libtvAudioRun','libtvAudioStatus','libtvAudioFile'])
const CREATE_ACTIONS=new Set(['libtvImageSubmit','libtvPrepare','libtvAudioPrepare'])
const types={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.wav':'audio/wav','.mp3':'audio/mpeg'}

async function load(path){
  try{return JSON.parse(await readFile(path,'utf8'))}catch(err){if(err.code==='ENOENT')return null;throw err}
}
async function store(path,data){
  await writeFileAtomic(path,JSON.stringify(data),{mode:0o600,flag:'wx'})
}

/** 资产图 / 分镜图的提示词：沿用 LibTV 的整理规则（imageArgs），画布槽位 {{Image n}} 换成 图n（与参考图数组顺序一致） */
export function ownImagePrompt(input,refs,referenceDetails,{wardrobe,storyboard}){
  const slots=refs.map((_,i)=>'ref-'+i)
  const names=storyboard?refs.map((ref,i)=>typeof ref==='string'?'分镜资产 '+(i+1):ref.name):[]
  const args=imageArgs(input.prompt,slots,wardrobe?undefined:input.assetType,storyboard?input.ratio:undefined,input.creativeCategory,names,referenceDetails)
  return args[1].replace(/\{\{Image (\d+)\}\}/g,'图$1').split('\n')
    // 「图1：{{Image 1}}」只是告诉 LibTV 画布槽位，Seedream 按参考图顺序认 图n，不需要
    .filter(line=>!/^图\d+：图\d+$/.test(line.trim())).join('\n')
}

// Seedance 拒收含「真人」人脸的参考图（防深伪）。它信任本账号用 Seedream 文生图直接出的原图，
// 但不信任拿参考图「图生图」出来的图（分镜构图图就是这样出的）。网关报错文案见 media-gateway.cjs seedanceReason
// 网关给结构化的 code:'REAL_FACE'（和 image：第几张图）；老版本网关只有文案，按文案认
const realFace=err=>!err.noReply&&(err.code==='REAL_FACE'||/真人人脸|real person|PrivacyInformation/i.test(err.message||''))
const DERIVED_DROPPED='这一镜的分镜构图图或商品细节图里有人脸，Seedance 不收（这些图是拿资产图再加工出来的），已去掉它们、只用资产图生成；构图按提示词走。'
function faceHelp(role,n){
  const which=role?.kind==='asset'&&role.name?'资产「'+role.name+'」的图':n?'第 '+n+' 张参考图':'参考图'
  return fail('Seedance 判定'+which+'里有真人人脸，没有生成（不扣费）。Seedance 只认本账号 Seedream 直接文字生成的原图；上传的照片、拿图再加工出的图都不认。请在「资产生成」里把它点「重绘」（不要用上传的照片），或改成插画、3D 等非写实风格后再生成这一镜。')
}

/**
 * 镜头视频的提示词与参考图：沿用 MAGI-2 的整理规则（magiVideoPrompt），{{Mixed n}} 换成 图n。
 * @returns {{prompt:string, images:string[], dropped:{details:number, storyboard:boolean}}}
 */
export function ownVideoRequest(input,limit,label='本镜',{derived=true}={}){
  const refs=input.references,storyboard=derived?input.storyboardReference:null
  if(refs.length>limit)throw fail(label+'绑定了 '+refs.length+' 张资产图，自有视频模型每镜最多 '+limit+' 张参考图。请拆分这一镜或减少引用的资产后重新复核。')
  let details=derived?[...(input.markDetails??[])]:[]
  let withFrame=storyboard!=null
  // 超限：先从后往前去掉商品标识细节图，再去掉分镜构图图（资产图都在提示词里点名，不能去）
  while(refs.length+details.length+Number(withFrame)>limit&&details.length)details.pop()
  if(refs.length+Number(withFrame)>limit)withFrame=false
  const dropped={details:(input.markDetails?.length||0)-details.length,storyboard:storyboard!=null&&!withFrame}
  const slots=details.map(ref=>detailBinding(ref,refs))
  const directed=magiVideoPrompt(input.prompt,refs,withFrame,slots,label)
  const images=[...refs.map(ref=>ref.image),...details.map(ref=>ref.image),...(withFrame?[storyboard.image]:[])]
  const prompt=directed.replace(/\{\{Mixed (\d+)\}\}/g,(m,n)=>Number(n)>=1&&Number(n)<=images.length?'图'+n:m)
  if(/\{\{Mixed \d+\}\}/.test(prompt))throw fail('自有视频模型暂不支持角色音色参考。请刷新工作台后重新生成这一镜。',409)
  // 每张图的来历：asset = 资产图（提示词里点名，不能去）；detail / frame = 从资产图派生的细节裁图、分镜构图图（去掉后仍能出片）
  const roles=[...refs.map(ref=>({kind:'asset',name:ref.name||''})),...details.map(()=>({kind:'detail'})),...(withFrame?[{kind:'frame'}]:[])]
  return {prompt,images,dropped,roles}
}

/**
 * @param {string} root  回执和结果文件目录
 * @param {{host?:string, token?:string, fetch?:Function, now?:()=>number, retryMs?:number}} [o]
 */
export function ownService(root,o={}){
  const http=o.fetch||((u,init)=>fetch(u,init))
  const now=o.now||Date.now
  const launching=new Set()          // 本进程里正在出图 / 正在建任务的回执
  let active=null                     // 正在 Seedance 上跑的视频回执（启动后第一次用到时从磁盘恢复）
  let createTail=Promise.resolve()    // 建视频任务一条一条来
  const receiptWork=new Map()
  function queueReceipt(id,work){
    const next=(receiptWork.get(id)||Promise.resolve()).catch(()=>{}).then(work)
    receiptWork.set(id,next)
    return next.finally(()=>{if(receiptWork.get(id)===next)receiptWork.delete(id)})
  }
  const jobPath=id=>join(root,id+'.json')
  const requestPath=id=>join(root,id+'.request.json')

  /** 宿主转发口；noReply：请求发出后没拿到答复（不知道对方做没做） */
  async function bridge(path,body,timeout=60000){
    if(!o.host)throw fail(NO_HOST,501)
    let r
    try{
      r=await http(o.host+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+(o.token||''),...(body?{'Content-Type':'application/json'}:{})},
        ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(timeout)})
    }catch{throw Object.assign(fail('联系不上 qiye-app 的生成服务，请确认 qiye-app 正常运行后重试。',502),{noReply:true})}
    const data=await r.json().catch(()=>null)
    // 出图接口先回 200 再生成，失败写在响应体的 error 里
    const late=r.ok&&data?.error
    if(!r.ok||late||!data){
      const status=late?Number(data.error.status)||502:r.status
      const err=fail(String(data?.error?.message||'qiye-app 的生成服务没有完成操作。').slice(0,500),status>=400&&status<600?status:502)
      if(typeof data?.error?.code==='string')err.code=data.error.code
      if(Number.isInteger(data?.error?.image))err.image=data.error.image
      throw err
    }
    return data
  }
  async function info(){
    const r=await bridge('/media/ark',null,8000)
    if(!r.ready)throw fail(OWN_NOT_READY,403)
    return r
  }
  async function sweep(){
    try{
      for(const name of await readdir(root)){
        if(!/^[\da-f-]{36}\.(png|jpe?g|webp|mp4|wav|mp3)$/i.test(name))continue
        const file=join(root,name)
        try{if(now()-(await stat(file)).mtimeMs>KEEP_MEDIA_MS)await rm(file,{force:true})}catch{/* 忽略 */}
      }
    }catch{/* 目录还没有 */}
  }
  /** 宿主落在 _generated 里的文件收进回执目录（宿主一天后会清掉自己的） */
  async function adopt(id,file){
    const ext=extname(String(file||'')).toLowerCase()
    if(!types[ext])throw fail('生成服务返回的文件类型不对。',502)
    const target=join(root,id+ext)
    await copyFile(file,target)
    await rm(file,{force:true}).catch(()=>{})
    return {file:id+ext,contentType:types[ext]}
  }
  const response=(id,job)=>({taskId:id,status:job.state,...(job.reason?{reason:job.reason}:{}),channel:'own',
    ...(job.kind==='video'&&job.state==='done'?{model:job.model,resolution:job.resolution}:{})})

  // ── 资产图 / 分镜图 ──
  async function imageSubmit(input,id){
    if(!validId(id))throw fail('图片任务编号无效。')
    const path=jobPath(id)
    const job=await load(path)
    if(job&&job.kind!=='image')throw fail('任务类型与请求不一致。',409)
    const {refs,wardrobe,storyboard,referenceDetails}=imageRequest(input,{fresh:!job,signature:job?job.signature??null:undefined})
    if(job)return response(id,job)
    const meta=await info()
    if(refs.length>meta.maxImageRefs)throw fail('本次有 '+refs.length+' 张参考图，自有图片模型最多 '+meta.maxImageRefs+' 张。请减少本镜资产或拆分镜头。')
    const prompt=ownImagePrompt(input,refs,referenceDetails,{wardrobe,storyboard})
    const images=refs.map(ref=>typeof ref==='string'?ref:ref.image)
    const ratio=storyboard?input.ratio:'16:9'
    const fresh={kind:'image',imageKind:storyboard?'storyboard':wardrobe?'wardrobe':'asset',signature:hash(JSON.stringify(input)),
      localProjectId:input.projectId,state:'submitted',createdAt:now(),...(storyboard?{ratio}:{})}
    await mkdir(root,{recursive:true,mode:0o700})
    await store(path,fresh)
    void sweep()
    launching.add(id)
    bridge('/media/ark/image',{prompt,ratio,images},330000).then(async out=>{
      const saved=await adopt(id,out.file)
      await queueReceipt(id,async()=>{const latest=await load(path);if(latest?.state!=='submitted')return;await store(path,{...latest,...saved,model:out.model,state:'done'})})
    }).catch(err=>queueReceipt(id,async()=>{
      const latest=await load(path);if(!latest||latest.state!=='submitted')return
      latest.state='failed';latest.reason=publicImageError(err.noReply?'图片生成没有返回结果（qiye-app 连接中断），请重新生成。':err.message)
      await store(path,latest)
    })).catch(()=>{}).finally(()=>launching.delete(id))
    return response(id,fresh)
  }
  async function imageStatus(input){
    const id=input.taskId
    if(!validId(id))throw fail('图片任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(!job||job.kind!=='image')throw fail('找不到这个图片任务。',404)
    if(job.state==='submitted'&&!launching.has(id)){
      job.state='failed';job.reason='图片生成被中断（本机服务重启过），请重新生成。'
      await store(path,job)
    }
    return response(id,job)
  }

  // ── 镜头视频 ──
  function checkVideoInput(input,limit){
    const storyboard=input.storyboardReference
    if(!validId(input.projectId)||typeof input.prompt!=='string'||!input.prompt.trim()||!RATIOS.includes(input.ratio)||!Array.isArray(input.references))
      throw fail('请确认本镜的提示词、画面比例和参考图后再生成。')
    if(!Number.isInteger(input.duration)||input.duration<4||input.duration>OWN_MAX_SECONDS)
      throw fail('自有视频模型（Seedance）每镜 4–'+OWN_MAX_SECONDS+' 秒，本镜 '+input.duration+' 秒。请在分镜里把这一镜拆成两镜，或把时长改到 '+OWN_MAX_SECONDS+' 秒以内。')
    if(input.voices?.length)throw fail('自有视频模型暂不支持角色音色参考。请刷新工作台后重新生成这一镜。',409)
    if(input.references.some(ref=>!ref?.type||ref.type==='prop')&&input.bindingVersion!==videoBindingVersion)
      throw fail('工作台页面的商品标识核对规则已更新，请刷新后再生成本镜视频。',409)
    const details=input.markDetails??[]
    if(!Array.isArray(details)||details.some(ref=>!ref||typeof ref.assetId!=='string'||typeof ref.image!=='string'||!ref.image))throw fail('商品细节参考图无效。')
    if(input.references.some(ref=>!ref||typeof ref!=='object'||typeof ref.id!=='string'||!ref.id||typeof ref.image!=='string'))
      throw fail('本镜的参考资产缺少图片或标识，请重新准备视频。',409)
    if(input.references.some(ref=>ref?.type!==undefined)&&input.references.some(ref=>!['character','scene','prop'].includes(ref?.type)))
      throw fail('分镜参考图的资产类型不完整，请重新准备视频。',409)
    if(!Array.isArray(input.reviewedAssetIds)||input.reviewedAssetIds.length!==input.references.length||
      input.references.some((ref,i)=>ref.id!==input.reviewedAssetIds[i])||new Set(input.reviewedAssetIds).size!==input.reviewedAssetIds.length)
      throw fail('请刷新工作台，完成分镜参考图复核后再准备视频。',409)
    if(storyboard!=null){
      if(!nodeKey(storyboard.id)||!storyboard.id.startsWith('storyboard-')||input.reviewedAssetIds.includes(storyboard.id)||typeof storyboard.image!=='string')
        throw fail('本镜构图参考图无效，请重新准备视频。')
      const marks=storyboard.markAssetIds
      if(marks!==undefined&&(!Array.isArray(marks)||new Set(marks).size!==marks.length||
        marks.some(id=>!input.references.some(ref=>ref.id===id&&ref.type==='prop'))||details.some(detail=>!marks.includes(detail.assetId))))
        throw fail('分镜视频的商品标识与本镜允许绑定的商品不一致。',409)
    }
    const number=/^storyboard-shot-(\d+)$/u.exec(storyboard?.id||'')?.[1]
    const label=(number?'第 '+number+' 镜':'本镜')+(input.title?'「'+input.title+'」':'')
    const request=ownVideoRequest(input,limit,label)
    // 派生图（细节裁图、分镜构图图）是拿资产图再加工出来的，露脸时 Seedance 不当本账号可信的生成图，会报「可能含真人」。
    // 先备好一份只带资产图的请求（提示词按新图号重排），被拒的是派生图时自动改用它重提一次
    if(request.roles.some(role=>role.kind!=='asset')){
      const plain=ownVideoRequest(input,limit,label,{derived:false})
      request.assetsOnly={prompt:plain.prompt,count:plain.images.length}
    }
    return request
  }
  async function prepare(input,id){
    if(!validId(id))throw fail('视频任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(job&&job.kind!=='video')throw fail('任务类型与请求不一致。',409)
    const signature=hash(JSON.stringify({...input,prompt:stripVideoDirection(input.prompt)}))
    if(job){
      if(job.signature!==signature)throw fail('分镜内容已变化，请重新准备视频。',409)
      return {...response(id,job),referenceCount:job.referenceCount}
    }
    const meta=await info()
    // 分镜流程按 10 张以内设计（与 MAGI-2 一致）；模型上限更低时按模型
    const limit=Math.min(10,Number(meta.maxVideoRefs)||9)
    const request=checkVideoInput(input,limit)
    await mkdir(root,{recursive:true,mode:0o700})
    await store(requestPath(id),{prompt:request.prompt,images:request.images,ratio:input.ratio,duration:input.duration,roles:request.roles,...(request.assetsOnly?{assetsOnly:request.assetsOnly}:{})})
    const fresh={kind:'video',signature,localProjectId:input.projectId,state:'quoted',ratio:input.ratio,duration:input.duration,
      referenceCount:request.images.length,...(request.dropped.details||request.dropped.storyboard?{dropped:request.dropped}:{}),createdAt:now()}
    await store(path,fresh)
    return {...response(id,fresh),referenceCount:fresh.referenceCount}
  }
  async function activeJobs(){
    if(active)return active
    const found=new Set()
    try{
      for(const name of await readdir(root)){
        if(!/^[\da-f-]{36}\.json$/i.test(name))continue
        const job=await load(join(root,name)).catch(()=>null)
        if(job?.kind==='video'&&job.state==='submitted'&&job.remoteTaskId&&now()-(job.submittedAt||0)<6*3600000)found.add(name.slice(0,-5))
      }
    }catch{/* 目录还没有 */}
    return active??=found
  }
  /** 建 Seedance 任务（调用方已在同一回执队列里）。成功、排队、失败都写回 job，由调用方存盘 */
  function createRemote(id,job){
    const work=async()=>{
      const running=await activeJobs()
      if(running.size>=MAX_ACTIVE){job.state='submitted';job.waiting=true;job.waitingSince??=now();return}
      const request=await load(requestPath(id))
      if(!request)throw fail('这条视频的请求记录丢失了，请重新生成这一镜。',410)
      // 先记下「正在建任务」：建任务没回答复时，重启后也不会再建第二条
      job.state='checking';delete job.reason
      await store(jobPath(id),job)
      launching.add(id)
      const send=body=>bridge('/media/ark/video/create',body,90000)
      try{
        let r
        try{r=await send({prompt:request.prompt,images:request.images,ratio:request.ratio,duration:request.duration})}
        catch(err){
          // 被拒没建任务、不计费。按被拒的是哪张图处理：资产图 → 说清是哪个资产；派生图（或说不清哪张）→ 只带资产图重提一次
          if(!realFace(err))throw err
          const roles=request.roles||[]
          const hit=roles[(err.image||0)-1]
          if(hit?.kind==='asset'||!request.assetsOnly)throw faceHelp(hit,err.image)
          const plain=request.assetsOnly
          try{r=await send({prompt:plain.prompt,images:request.images.slice(0,plain.count),ratio:request.ratio,duration:request.duration})}
          catch(again){throw realFace(again)?faceHelp(roles[(again.image||0)-1],again.image):again}
          job.dropped={...(job.dropped||{}),derived:true};job.note=DERIVED_DROPPED
        }
        job.remoteTaskId=String(r.remoteTaskId);job.model=r.model;job.resolution=r.resolution
        job.state='submitted';job.submittedAt=now();delete job.waiting;delete job.waitingSince
        running.add(id)
      }catch(err){
        if(err.status===429&&!err.noReply){job.state='submitted';job.waiting=true;job.waitingSince??=now();return}
        job.state='failed'
        job.reason=err.noReply?'没有收到火山方舟建任务的答复，可能已经建了任务。请先到火山方舟控制台核对，再决定是否重新生成这一镜。':err.message
      }finally{launching.delete(id)}
    }
    const next=createTail.then(work,work)
    createTail=next.catch(()=>{})
    return next
  }
  async function run(input){
    const id=input.taskId
    if(!validId(id))throw fail('视频任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(!job||job.kind!=='video')throw fail('找不到这条视频任务，请重新准备。',404)
    if(job.state==='quoted'){
      if(input.confirmed!==true)throw fail('请先确认使用自有模型生成。',409)
      await info()
      await createRemote(id,job)
      await store(path,job)
    }
    return response(id,job)
  }
  async function videoStatus(input){
    const id=input.taskId
    if(!validId(id))throw fail('视频任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(!job||job.kind!=='video')throw fail('找不到这条视频任务。',404)
    if(job.state==='checking'&&!launching.has(id)){
      job.state='failed';job.reason='提交视频时本机服务中断，不确定火山方舟是否已建任务。请先到火山方舟控制台核对，再决定是否重新生成这一镜。'
      await store(path,job)
    }else if(job.state==='submitted'&&job.waiting){
      if(now()-(job.waitingSince||now())>WAIT_LIMIT_MS){job.state='failed';job.reason='排队超过 3 小时仍没能提交（火山方舟并发已满），请稍后重新生成这一镜。'}
      else await createRemote(id,job)
      await store(path,job)
    }else if(job.state==='submitted'&&job.remoteTaskId){
      const r=await bridge('/media/ark/video/status',{remoteTaskId:job.remoteTaskId},12*60000)
      if(r.status==='done'){
        Object.assign(job,await adopt(id,r.file));job.state='done';delete job.reason
        ;(await activeJobs()).delete(id)
      }else if(r.status==='failed'){
        job.state='failed';job.reason=String(r.reason||'视频生成失败。').slice(0,400)
        ;(await activeJobs()).delete(id)
      }
      await store(path,job)
    }
    return response(id,job)
  }

  // ── 配乐、旁白、角色音色试音（Seed Audio 1.5）──
  let audioRunning=0
  const audioWaiting=[]
  /** 同时最多出 MAX_AUDIO 条，其余按提交顺序等 */
  function audioSlot(work){
    return new Promise((resolve,reject)=>{
      const go=()=>{audioRunning++;work().then(resolve,reject).finally(()=>{audioRunning--;audioWaiting.shift()?.()})}
      if(audioRunning<MAX_AUDIO)go();else audioWaiting.push(go)
    })
  }
  async function audioPrepare(input,id){
    if(!validId(id))throw fail('音频任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(job&&job.kind!=='audio')throw fail('任务类型与请求不一致。',409)
    const request=audioRequest(input)
    const signature=hash(JSON.stringify(input))
    if(job){
      if(job.signature!==signature)throw fail('音频设置已修改，请重新准备。',409)
      return response(id,job)
    }
    const meta=await info()
    const longest=Number(meta.maxAudioSeconds)||360
    // Seed Audio 1.5 单条最长 6 分钟：更长的配乐按 6 分钟写提示词，页面合成时循环铺满全片（soundtrack.mjs fitMusic）
    const prompt=request.music&&input.duration>longest?audioRequest({...input,duration:longest}).prompt:request.prompt
    if(prompt.length>10000)throw fail('旁白文案与读法合计超过模型输入上限，请缩短文案。')
    await mkdir(root,{recursive:true,mode:0o700})
    await store(requestPath(id),{prompt,loudness:AUDIO_LOUDNESS})
    const fresh={kind:'audio',audioKind:input.kind,signature,localProjectId:input.projectId,state:'quoted',createdAt:now(),
      ...(request.sample?{referenceOnly:true}:{}),...(input.characterId?{characterId:input.characterId}:{})}
    await store(path,fresh)
    return response(id,fresh)
  }
  function launchAudio(id,path,request){
    launching.add(id)
    const wait=ms=>new Promise(r=>setTimeout(r,ms))
    audioSlot(async()=>{
      for(let attempt=0;;attempt++){
        try{return await bridge('/media/ark/audio',request,15*60000)}
        catch(err){
          // 429：接口没有执行，过一会儿再发不会重复计费
          if(err.status===429&&!err.noReply&&attempt<5){await wait((o.retryMs??30000)*(attempt+1));continue}
          throw err
        }
      }
    }).then(async out=>{
      const saved=await adopt(id,out.file)
      await queueReceipt(id,async()=>{const latest=await load(path);if(latest?.state!=='submitted')return;await store(path,{...latest,...saved,model:out.model,state:'done'})})
    }).catch(err=>queueReceipt(id,async()=>{
      const latest=await load(path);if(!latest||latest.state!=='submitted')return
      latest.state='failed'
      latest.reason=err.noReply?'没有收到 Seed Audio 的答复（可能已经生成并计费），可以重新生成。':err.message
      await store(path,latest)
    })).catch(()=>{}).finally(()=>launching.delete(id))
  }
  async function audioRun(input){
    const id=input.taskId
    if(!validId(id))throw fail('音频任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(!job||job.kind!=='audio')throw fail('找不到这条音频任务，请重新准备。',404)
    if(job.state==='quoted'){
      if(input.confirmed!==true)throw fail('请先确认使用自有模型生成。',409)
      await info()
      const request=await load(requestPath(id))
      if(!request)throw fail('这条音频的请求记录丢失了，请重新生成。',410)
      // 先记下「已提交」再出音频：同一回执之后只查状态
      job.state='submitted';job.submittedAt=now();delete job.reason
      await store(path,job)
      launchAudio(id,path,request)
    }
    return response(id,job)
  }
  async function audioStatus(input){
    const id=input.taskId
    if(!validId(id))throw fail('音频任务编号无效。')
    const path=jobPath(id),job=await load(path)
    if(!job||job.kind!=='audio')throw fail('找不到这条音频任务。',404)
    if(job.state==='submitted'&&!launching.has(id)){
      job.state='failed';job.reason='配音配乐生成被中断（本机服务重启过），请重新生成。'
      await store(path,job)
    }
    return response(id,job)
  }

  async function file(input,kind){
    const id=input.taskId
    if(!validId(id))throw fail('任务编号无效。')
    const job=await load(jobPath(id))
    if(!job||job.kind!==kind)throw fail('找不到这个任务。',404)
    if(job.state!=='done'||!job.file)throw fail('生成结果还没有就绪。',409)
    const path=join(root,job.file)
    try{await stat(path)}catch{throw fail('生成结果文件已清理（保留 7 天），请重新生成。',410)}
    // 结果文件留在回执目录里（取回中断可以再取），7 天后清理
    return {path,contentType:job.contentType||types[extname(path)]||'application/octet-stream',cleanup:async()=>{}}
  }

  async function handle({action,input={},requestId}){
    // 连上时顺带回当前型号的限制（分辨率、每镜时长、参考图上限），页面按它写说明，不在页面里写死
    if(AUTH_ACTIONS.has(action)){const m=await info();return {state:'connected',channel:'own',limits:{videoModel:m.videoModel,resolution:m.resolution,maxVideoRefs:m.maxVideoRefs,minDuration:m.minDuration,maxDuration:m.maxDuration}}}
    if(action==='libtvImageSubmit')return imageSubmit(input,requestId)
    if(action==='libtvImageStatus')return imageStatus(input)
    if(action==='libtvImageFile')return file(input,'image')
    if(action==='libtvPrepare')return prepare(input,requestId)
    if(action==='libtvRun')return run(input)
    if(action==='libtvStatus')return videoStatus(input)
    if(action==='libtvFile')return file(input,'video')
    if(action==='libtvAudioPrepare')return audioPrepare(input,requestId)
    if(action==='libtvAudioRun')return audioRun(input)
    if(action==='libtvAudioStatus')return audioStatus(input)
    if(action==='libtvAudioFile')return file(input,'audio')
    throw fail('自有模型不支持这个操作。')
  }
  const service=body=>{
    const id=CREATE_ACTIONS.has(body.action)?body.requestId:body.input?.taskId
    return queueReceipt(String(id||''),()=>handle(body))
  }
  /** 这次请求该不该交给自有模型：新建和授权按页面带的 channel；后续操作看回执在不在这里 */
  service.owns=async body=>{
    const action=body?.action
    if(!IMAGE_ACTIONS.has(action)&&!VIDEO_ACTIONS.has(action)&&!AUDIO_ACTIONS.has(action)&&!AUTH_ACTIONS.has(action))return false
    if(body.channel==='own')return true
    if(body.channel==='libtv'||CREATE_ACTIONS.has(action)||AUTH_ACTIONS.has(action))return false
    const id=body.input?.taskId
    return validId(id)&&!!(await load(jobPath(id)).catch(()=>null))
  }
  return service
}
