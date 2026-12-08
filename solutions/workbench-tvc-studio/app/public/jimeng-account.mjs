export function studioHeaders(headers){
  if(!document.documentElement.hasAttribute('data-local-studio'))return headers
  return {...headers,'X-Local-Session':localStorage.getItem('frame-local-session')||''}
}
export async function accountRequest(action,input={},options={}){
  let reply
  const libtv=action.startsWith('libtv')
  try {
    reply=await fetch(libtv?'/api/libtv':'/api/jimeng-account',{method:'POST',credentials:'same-origin',cache:'no-store',
      headers:studioHeaders({'Content-Type':'application/json','X-Frame-Studio':'1'}),
      body:JSON.stringify({action,input,requestId:options.requestId}),signal:AbortSignal.timeout(180000)})
  } catch {throw Object.assign(new Error('无法联系生成服务，请检查网页连接后重试。'),{connection:true})}
  if(reply.ok&&['videoFile','imageFile','sampleFile','libtvFile','libtvAudioFile','libtvImageFile','libtvShortcutFile','libtvFreeFile'].includes(action))return reply.blob()
  const data=await reply.json().catch(()=>({error:'生成服务暂时无法响应。'}))
  if(!reply.ok||data.error)throw Object.assign(new Error(data.error||(libtv?'LibTV 操作未完成。':'即梦操作未完成。')),{status:reply.status})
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

