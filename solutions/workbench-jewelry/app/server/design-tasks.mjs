import {randomUUID} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
import {accountHeaders,problem} from './cli.mjs'
import {assertDesignCredits} from './design-credits.mjs'

const lowCredits=(code,message)=>String(code)==='1200000136' || /(?:余额|积分|额度|算力)不足|insufficient\s+(?:credits?|balance)/i.test(message)

function designPayload(prompt) {
  const model='doubao-seedream-5-5'
  return {model,provider:'Seedream',taskType:'image',params:{model,prompt,modeType:'text2image',quality:'3K',
    ratio:'4:3',count:1,background:'auto',textList:[],imageList:[],audioList:[],videoList:[]}}
}

// Task submission and polling do not save canvas snapshots. The caller owns
// the separate, serialized CLI writes that attach results to their nodes.
export function designTasks(account,env) {
  const headers=accountHeaders(account,env), team=Number(account.team)
  const endpoint='https://api.liblib.tv/api/task/generation/'
  async function request(path,body) {
    let res
    try {
      res=await fetch(endpoint+path,{method:body?'POST':'GET',redirect:'error',
        headers:{...headers,'X-Log-ID':randomUUID()},signal:AbortSignal.timeout(35000),
        ...(body?{body:JSON.stringify({...body,...(team?{teamId:team}:{})})}:{})})
    } catch {throw problem('暂时无法核对 LibTV 任务，可稍后从原节点重新查询。',503)}
    const reply=await res.json().catch(()=>null)
    if(res.status===402 || lowCredits(reply?.code,String(reply?.msg||reply?.message||''))) throw problem('LibTV 账号的可用积分不足，恢复额度后可单独补生成此图。',402)
    if (!res.ok) throw problem('LibTV 任务服务返回 HTTP '+res.status+'。',res.status)
    if (!reply) throw problem('LibTV 暂未返回有效的任务信息，请重新查询。',502)
    if (reply.code!==0) {
      throw problem('LibTV 未接受任务请求（'+String(reply.code)+'）。',reply.code==null?502:422)
    }
    return reply.data
  }
  return {
    checkCredits(count,prompt) {
      return assertDesignCredits(account,env,designPayload(prompt),count)
    },
    async submit(canvas,item,prompt) {
      const task=await request('create',{...designPayload(prompt),requestId:item.designRequestId,metadata:{project_id:canvas,node_id:item.node}})
      if (!task?.taskId) throw problem('LibTV 尚未返回任务编号，可从原节点重新查询。',502)
      return String(task.taskId)
    },
    async find(canvas,item) {
      const size=50
      for (let page=1;;page++) {
        const data=await request('list?page='+page+'&page_size='+size+(team?'&team_id='+team:''))
        if (!Array.isArray(data?.tasks)) throw problem('LibTV 暂未返回任务清单。',502)
        for (const task of data.tasks) {
          if (task.requestId!==item.designRequestId) continue
          const params=typeof task.taskParams==='string'?JSON.parse(task.taskParams):task.taskParams
          if (task.taskId && params?.metadata?.node_id===item.node && params.metadata.project_id===canvas) return String(task.taskId)
        }
        const last=Number(data.tasks.at(-1)?.createdAtMs)
        if (data.tasks.length<size || page*size>=data.total || (last>0 && last<item.created-60000)) return
      }
    },
    async result(id,wait) {
      const deadline=Date.now()+1800000
      do {
        const data=await request('progress',{taskIds:[id]})
        const task=data?.progresses?.find(t=>String(t.taskId)===id)
        if (task && String(task.status)==='3') {
          const credit=lowCredits(task.failedCode || task.errorCode,String(task.failedReason||''))
          throw Object.assign(credit?problem('LibTV 账号的可用积分不足。',402):problem('LibTV 返回了生成失败的状态。',422),{generationFailed:true})
        }
        if (task && String(task.status)==='2') {
          const result=typeof task.taskResult==='string'?JSON.parse(task.taskResult):task.taskResult
          const image=result?.images?.[0]
          const url=[image?.originalPath,image?.imageUrl,image?.url,image?.previewPath].find(u=>typeof u==='string' && u.startsWith('https://'))
          if (!url) throw problem('任务已完成，LibTV 暂未返回原图地址。',502)
          return {url,width:image.width,height:image.height}
        }
        if (!wait || Date.now()>=deadline) return
        await delay(3500)
      } while (true)
    }
  }
}
