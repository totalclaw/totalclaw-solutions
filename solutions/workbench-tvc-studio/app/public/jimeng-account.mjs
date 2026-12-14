export function studioHeaders(headers){
  if(!document.documentElement.hasAttribute('data-local-studio'))return headers
  return {...headers,'X-Local-Session':localStorage.getItem('frame-local-session')||''}
}
/**
 * 「模型配置」里图片 / 视频选了「自有模型」（存在 frame-media-channels 里，见 tool-pages.mjs mediaChannel）：
 * 「AI 文字成片」的资产图、分镜图、镜头视频和配音配乐改走自有模型（豆包 Seedream / Seedance / Seed Audio）。
 */
export function ownMedia(){
  try{return JSON.parse(localStorage.getItem('frame-media-channels')||'{}').mode==='own'}catch{return false}
}
// 新建的图片 / 视频任务没指定通道时按当前选择；之后的查询、取文件按回执记下的通道（options.channel），本机服务也会按回执所在位置转发
const CREATE_ACTIONS=new Set(['libtvImageSubmit','libtvPrepare','libtvAudioPrepare'])
export async function accountRequest(action,input={},options={}){
  let reply
  const libtv=action.startsWith('libtv')
  const channel=options.channel||(CREATE_ACTIONS.has(action)&&ownMedia()?'own':'')
  try {
    reply=await fetch(libtv?'/api/libtv':'/api/jimeng-account',{method:'POST',credentials:'same-origin',cache:'no-store',
      headers:studioHeaders({'Content-Type':'application/json','X-Frame-Studio':'1'}),
      body:JSON.stringify({action,input,requestId:options.requestId,...(libtv&&channel?{channel}:{})}),signal:AbortSignal.timeout(180000)})
  } catch {throw Object.assign(new Error('无法联系生成服务，请检查网页连接后重试。'),{connection:true})}
  if(reply.ok&&['videoFile','imageFile','sampleFile','libtvFile','libtvAudioFile','libtvImageFile','libtvShortcutFile','libtvFreeFile'].includes(action))return reply.blob()
  const data=await reply.json().catch(()=>({error:'生成服务暂时无法响应。'}))
  if(!reply.ok||data.error)throw Object.assign(new Error(data.error||(channel==='own'?'自有模型操作未完成。':libtv?'LibTV 操作未完成。':'即梦操作未完成。')),{status:reply.status})
  return data
}
export function imageData(blob){
  if(!blob.size||!blob.type.startsWith('image/'))throw new Error('生成服务未返回有效图片，请继续查询此任务。')
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(new Error('图片读取失败，请重新查询任务。'))
    reader.readAsDataURL(blob)
  })
}

