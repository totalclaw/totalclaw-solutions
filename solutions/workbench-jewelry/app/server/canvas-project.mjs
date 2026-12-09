import {randomUUID} from 'node:crypto'
import {accountHeaders,problem} from './cli.mjs'

// The “删除项目” action in the LibTV project card's menu.
export async function trashLibTvProject(uuid,account,env) {
  if (!/^(?:[0-9a-f]{32}|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/i.test(uuid)) {
    throw problem('项目保存的 LibTV 项目编号无效。',409)
  }
  const headers=accountHeaders(account,env)
  const team=Number(account.team)
  const scope=team ? {teamId:team} : {}
  const deadline=AbortSignal.timeout(30000)
  async function request(path,body) {
    const response=await fetch('https://api.liblib.tv/api/canvas/'+path,{
      headers:{...headers,'X-Log-ID':randomUUID()},redirect:'error',
      signal:AbortSignal.any([deadline,AbortSignal.timeout(10000)]),
      method:'POST',body:JSON.stringify({...scope,...body})
    })
    if (response.status===401 || response.status===403) throw problem('请检查 LibTV 登录状态和这个项目的删除权限。',response.status)
    if (!response.ok) throw problem('LibTV 项目服务暂不可用。',502)
    const reply=await response.json()
    if (reply?.code===30001) throw problem('当前 LibTV 账号无权删除这个项目。',403)
    return reply
  }
  try {
    const reply=await request('project/delete',{projectUuid:uuid})
    if (reply?.code===0 || reply?.code===10051) return
  } catch (err) {if (err.status===401 || err.status===403) throw err}
  // If a delete acknowledgement was lost, look for the exact canvas in the recycle bin.
  try {
    const pageSize=50
    for (let page=1;!deadline.aborted;page++) {
      const reply=await request('recycle/list',{page,pageSize})
      const {entries,total}=reply?.data || {}
      if (reply?.code!==0 || !Array.isArray(entries)) break
      if (entries.some(entry=>entry?.projectUuid===uuid)) return
      if (!entries.length || !Number.isSafeInteger(total) || total<=page*pageSize) break
    }
  } catch (err) {if (err.status===401 || err.status===403) throw err}
  throw problem('LibTV 尚未确认项目已删除。本机项目已保留，请重试删除。',502)
}
