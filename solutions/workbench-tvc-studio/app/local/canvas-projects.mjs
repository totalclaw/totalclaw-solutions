import {personalHeaders,serverLibtvSite} from './magi-video.mjs'

const fail=(message,status)=>Object.assign(new Error(message),{status})

// Personal canvases use the same delete operation as the LibTV project menu.
// The personal endpoint omits teamId. Only pass an ID from the server's mapping.
export async function trashPersonalCanvas(uuid,owner){
  const headers=await personalHeaders(owner)
  const deadline=AbortSignal.timeout(30000)
  const origin=serverLibtvSite().api+'/api/canvas/'
  async function request(path,body){
    const response=await fetch(origin+path,{
      headers,redirect:'error',signal:AbortSignal.any([deadline,AbortSignal.timeout(12000)]),
      ...(body?{method:'POST',body:JSON.stringify(body)}:{})
    })
    if(!response.ok)throw fail('LIBtv 画布服务暂不可用，请稍后重试。',response.status===401||response.status===403?response.status:502)
    return response.json()
  }
  let issue
  try{
    const reply=await request('project/delete',{projectUuid:uuid})
    if(reply?.code===0)return
    issue=reply?.code===30001?fail('请切换到创建该画布的 LIBtv 个人账号后重试。',403):undefined
  }catch(err){issue=err}
  if(issue?.status===401)throw issue

  // A timeout can lose the acknowledgement after the canvas was moved.
  // Verify this UUID only. A failed lookup or a short first page is not proof.
  const uncertain=fail('LIBtv 暂未确认画布删除。项目已保留，请稍后重试。',502)
  try{
    const detail=await request('project/detail?uuid='+encodeURIComponent(uuid))
    if(detail?.code===10051&&issue?.status!==403)return // provider explicitly reports “数据不存在”
    if(detail?.code===30001)issue=fail('请切换到创建该画布的 LIBtv 个人账号后重试。',403)
  }catch(err){if(err.status===401)throw err}
  try{
    const pageSize=50
    for(let page=1;page<=100&&!deadline.aborted;page++){
      const reply=await request('recycle/list',{page,pageSize})
      const entries=reply?.data?.entries,total=reply?.data?.total
      if(reply?.code!==0||!Array.isArray(entries)||!Number.isSafeInteger(total)||total<0)break
      if(entries.some(entry=>entry?.projectUuid===uuid))return
      if(!entries.length||page*pageSize>=total)break
    }
  }catch(err){if(err.status===401||err.status===403)throw err}
  throw issue?.status===403?issue:uncertain
}
