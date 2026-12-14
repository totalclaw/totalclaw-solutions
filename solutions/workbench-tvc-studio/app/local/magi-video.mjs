import {createHash,randomUUID} from 'node:crypto'
import {readFile,readdir,stat} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {inspectMedia,tempArea} from '../companion/generation.mjs'
import {libtvSite} from '../public/libtv-site.mjs'

const issue=(message,status=422)=>Object.assign(new Error(message),{status})
/** 账号余额 / 算力 / 积分不够：任务没有创建，充值后可以直接重新提交（2026-12-14：LibTV 回「算力不足」[1200000136] 时被当成说不准的网络错误，镜头一直转圈、没有重试按钮） */
export const insufficientCredits=/算力不足|积分不足|余额不足|额度不足|点数不足|insufficient.*(?:credit|balance|point)/i
/** 生成服务明确拒绝创建任务（参数、审核、余额）：没有任务、没有扣费，可以安全地重新提交 */
export const createRejected=message=>/^生成服务创建任务失败 \[/.test(String(message||''))&&(insufficientCredits.test(message)||/参数|校验|审核未通过/.test(message))
const positive=value=>typeof value==='number'&&Number.isFinite(value)&&value>0

// Older voice nodes may have the WAV itself but no duration in their saved metadata.
function waveSeconds(bytes){
  if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WAVE')return
  let rate,size
  for(let i=12;i+8<=bytes.length;){
    const name=bytes.toString('ascii',i,i+4),length=bytes.readUInt32LE(i+4),start=i+8
    if(start+length>bytes.length)return
    if(name==='fmt '&&length>=16&&[1,3,65534].includes(bytes.readUInt16LE(start)))rate=bytes.readUInt32LE(start+8)
    if(name==='data')size=length
    i=start+length+(length%2)
  }
  if(rate&&size)return size/rate
}

async function originalVoiceSeconds(run,node,project){
  const area=await tempArea()
  try{
    await run(['download','-n',node,'-p',project,'-o',area.dir])
    for(const entry of await readdir(area.dir,{withFileTypes:true})){
      if(!entry.isFile())continue
      const file=await inspectMedia(area.dir,entry.name,'audio')
      if(file?.contentType!=='audio/wav')continue
      if((await stat(file.path)).size>15000000)throw issue('单个音色参考文件不能超过 15 MB。')
      const seconds=waveSeconds(await readFile(file.path))
      if(positive(seconds))return seconds
    }
    throw issue('无法读取音色参考的实际时长，请在第四步检查这条音色。')
  }finally{await area.cleanup()}
}

async function referenceEntry(run,project,ref,kind){
  if(typeof ref.url!=='string'||!ref.url.startsWith('https://'))throw issue('画布参考素材还没有可用的原件，请检查该资产。')
  const node=await run(['node',ref.nodeId,'-p',project])
  const urls=[node.data?.url].flat()
  const index=urls.indexOf(ref.url)
  if(node.nodeKey!==ref.nodeId||index<0)throw issue('参考素材的原件已变化，请重新确认当前分镜的资产。')
  const items=(node.data.resourceMeta??node.data._resourceMeta??node.resourceMeta)?.items
  const meta=items?.[index]
  if(meta?.kind&&meta.kind!==kind)throw issue('参考素材的类型与分镜绑定不一致。')
  if(kind==='image'){
    const width=ref.width??meta?.width,height=ref.height??meta?.height
    return {url:ref.url,...(positive(width)&&positive(height)?{width,height}:{})}
  }
  const known=[meta?.durationSec,ref.durationSec,ref.duration].find(positive)
  const duration=known??await originalVoiceSeconds(run,ref.nodeId,project)
  if(duration<2||duration>30)throw issue('音色参考的实际时长为 '+duration+' 秒，每条参考音频须为 2–30 秒。')
  return {url:ref.url,duration}
}

// Personal CLI 1.0.2 drops audio metadata when flattening mixed references.
// Serialize the same two ordered reference lists used by the canvas at submission.
export async function mixedVideoRequest(job,params,run,requestId){
  const imageRefs=params.imageList??[],voiceRefs=params.audioList??[]
  const images=await Promise.all(imageRefs.map(ref=>referenceEntry(run,job.project,ref,'image')))
  const voices=await Promise.all(voiceRefs.map(ref=>referenceEntry(run,job.project,ref,'audio')))
  if(voices.reduce((total,ref)=>total+ref.duration,0)>30+1e-8)throw issue('同一分镜绑定的音色总时长不能超过 30 秒。')
  const byNode=new Map([
    ...imageRefs.map(({nodeId},i)=>[nodeId,{type:'image',url:images[i].url}]),
    ...voiceRefs.map(({nodeId},i)=>[nodeId,{type:'audio',...voices[i]}])
  ])
  const order=params.mixedListOrder?.length?params.mixedListOrder:[...byNode.keys()]
  if(!Array.isArray(order)||byNode.size!==imageRefs.length+voiceRefs.length||order.length!==byNode.size||
    new Set(order).size!==order.length||order.some(node=>!byNode.has(node))){
    throw issue('画布的混合资产顺序与本镜不一致。',409)
  }
  const mixedList=order.map(node=>byNode.get(node))
  // 画布新格式把参考写成 {{Node 节点号}}；提交给生成接口时按 mixedList 的位置换回 {{Mixed n}}（接口一直认的写法）
  const prompt=String(params.prompt??'').replace(/\{\{Node ([^\s{}]+)\}\}/g,(m,key)=>{const i=order.indexOf(key);return i>=0?'{{Mixed '+(i+1)+'}}':m})
  if(/\{\{Node /.test(prompt))throw issue('提示词引用了本镜没有关联的画布素材，请重新准备视频。',409)
  return {
    model:'magi-2',provider:job.modelVendor,taskType:'video',requestId,
    metadata:{node_id:job.node,project_id:job.project},
    params:{model:'magi-2',modeType:'mixed2video',count:1,prompt,
      ratio:job.ratio,duration:job.duration,resolution:'1080p',portraitGridRetry:0,
      textList:[],imageList:[],imageLabelList:[],videoList:[],audioList:[],
      imageListV2:images,audioListV2:voices,mixedList}
  }
}

// 本机服务用的 LibTV 站点：地址都在 public/libtv-site.mjs 的站点表里；管理员可用环境变量 LIBTV_REGION 指定表里的站点。
// LibTV 目前只有中国站，指定表里没有的值会被忽略（仍走 cn），凭据不会被送到表外的地址。
export const serverLibtvSite=()=>libtvSite({override:process.env.LIBTV_REGION})

// Use only the connected personal generation session, server-side, at its own origin.
export async function personalHeaders(owner){
  const dir=process.env.LIBTV_CONFIG_DIR||join(homedir(),'.libtv')
  let saved
  try{saved=JSON.parse(await readFile(join(dir,'credentials.json'),'utf8'))}catch{}
  const token=process.env.LIBTV_TOKEN?.trim()||saved?.usertoken
  if(!token)throw issue('请在 API 配置中重新连接视频生成账号。',401)
  const same=saved?.usertoken===token
  if(same&&(Number(saved.activeTeamId||0)!==0||createHash('sha256').update(String(saved.useruuid)).digest('hex')!==owner)){
    throw issue('当前登录账号已变化，请切换回准备该分镜的个人账号。',403)
  }
  return {token,...(same&&saved.webid?{webid:saved.webid}:{}),'X-from-client':'cli','x-language':serverLibtvSite().language,'X-Log-ID':randomUUID(),'Content-Type':'application/json'}
}

export async function generationApi(action,body,owner){
  if(!['create','progress'].includes(action))throw new TypeError('Unknown generation action')
  const response=await fetch(serverLibtvSite().api+'/api/task/generation/'+action,{
    method:'POST',redirect:'error',headers:await personalHeaders(owner),body:JSON.stringify(body),signal:AbortSignal.timeout(35000)
  })
  if(!response.ok)throw issue('生成服务返回 HTTP '+response.status+'。',[400,401,402,403,422,429].includes(response.status)?response.status:502)
  const result=await response.json()
  if(result.code!==0){
    const message=String(result.msg||'请查看生成记录。').replace(/https?:\/\/\S+/gi,'').slice(0,160)
    const code=Number(result.code)
    const funds=insufficientCredits.test(message)
    const rejected=funds||[10002,10003].includes(code)||/参数|校验|余额|审核未通过/.test(message)
    throw issue('生成服务'+(action==='create'?'创建任务':'查询任务')+'失败 ['+result.code+']：'+message,funds?402:rejected?422:502)
  }
  return result.data||{}
}

export function generationProgress(reply,taskId,kind){
  const list=reply.progresses||[]
  const progress=list.find(item=>String(item.taskId??item.task_id)===taskId)
  if(progress?.status==null)return
  const status=Number(progress.status)
  if(![0,1,2,3].includes(status))return
  const taskInfo={taskId,status,loading:status<2,progressPercent:progress.progressPercent??0}
  if(status===3)taskInfo.failReason=String(progress.failedReason||progress.failReason||progress.errorMessage||({image:'图片',video:'视频',audio:'音频'}[kind]+'生成失败。')).slice(0,220)
  if(status!==2)return {taskInfo}
  let result=progress.taskResult
  if(typeof result==='string'){
    try{result=JSON.parse(result)}catch{return}
  }
  if(kind==='audio'){
    if(!Array.isArray(result?.audios))return
    const url=result.audios.map(a=>[a?.audioUrl,a?.originalPath,a?.url,a?.previewPath].find(u=>
      typeof u==='string'&&u.startsWith('https://')&&!/\.(?:webp|png|jpe?g|mp4|webm)(?:[?#]|$)/i.test(u))).filter(Boolean)
    return url.length?{url,taskInfo}:undefined
  }
  const hasVideoList=Array.isArray(result?.videos)&&result.videos.length>0
  const media=kind==='video'&&hasVideoList?result.videos:result?.images||[]
  if(!Array.isArray(media))return
  const url=media.map(item=>(kind==='image'?[item?.originalPath,item?.imageUrl,item?.url,item?.storagePath,item?.previewPath]:
    [item?.videoUrl,item?.originalPath,item?.url,item?.storagePath,item?.previewPath]).find(value=>{
      if(typeof value!=='string'||!value.startsWith('https://'))return false
      if(kind==='image')return true
      const path=value.split(/[?#]/,1)[0]
      return !/\.(?:webp|png|jpe?g|gif|avif)$/i.test(path)&&(hasVideoList||value===item?.videoUrl||/\.(?:mp4|webm|mov|m4v)$/i.test(path))
    })).filter(Boolean)
  return url.length?{url,taskInfo}:undefined
}
