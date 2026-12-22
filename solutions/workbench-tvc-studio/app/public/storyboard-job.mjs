import {studioHeaders} from './jimeng-account.mjs'
import {claimStoryboardJob,finishStoryboardJob,getProject,savedStoryboardJob,saveStoryboardJobProgress,storyboardInput,storyboardSource} from './projects.mjs'

async function request(action,jobId,input,apiKey,repairTarget){
  const response=await fetch('/api/storyboard-jobs',{method:'POST',cache:'no-store',
    headers:studioHeaders({'content-type':'application/json'}),signal:AbortSignal.timeout(15000),
    body:JSON.stringify({action,jobId,resumeCurrent:document.visibilityState==='visible',...(input&&{input}),...repairTarget,...(apiKey&&{credentials:{apiKey}})})})
  if(response.status===404&&action==='status')return
  const result=await response.json()
  if(!response.ok)throw Object.assign(Error(result.error||'本机分镜服务暂时无法连接。'),{status:response.status})
  if(result.jobId!==jobId||!Array.isArray(result.shots))throw Error('暂未收到这次分镜任务的完整进度。')
  return result
}

export function storyboardJobs({project,writer,flush,apply,adopt,render,announce}){
  let watch,timer
  function visible(){
    if(watch?.owner===project()&&storyboardSource(watch.owner)===watch.job.source){
      return {...watch.job,repairing:watch.repairing,repairError:watch.repairError}
    }
  }
  function stop(){
    clearTimeout(timer)
    watch=undefined
  }
  function schedule(item,delay=0){
    if(watch!==item)return
    clearTimeout(timer)
    timer=setTimeout(()=>void poll(item),delay)
  }
  async function applyUpdate(item,update){
    const {owner,job}=item
    if(update.status==='done'){
      if(!update.result?.shots?.length)throw Error('暂未收到完整分镜。')
      const completed=await finishStoryboardJob(owner.id,job,latest=>apply(latest,update.result))
      if(watch!==item)return
      stop()
      if(completed&&project()===owner){adopt(completed);announce(owner.id)}
      render()
      return
    }
    const blockageChanged=JSON.stringify(update.blockage)!==JSON.stringify(job.blockage)
    if(update.status!==job.status||update.message!==job.message||update.total!==job.total||update.shots.length!==job.shots.length||blockageChanged||update.attempts!==job.attempts||update.retryAt!==job.retryAt){
      if(blockageChanged)item.repairError=''
      Object.assign(job,{status:update.status,message:update.message,total:update.total,shots:update.shots,blockage:update.blockage,attempts:update.attempts,retryAt:update.retryAt})
      await saveStoryboardJobProgress(owner.id,job)
      if(watch===item)render()
    }
  }
  async function poll(item){
    if(watch!==item||item.polling||item.repairing)return
    const {owner,job}=item
    if(!visible()){if(project()===owner)schedule(item,5000);return}
    item.polling=true
    const revision=item.revision
    let delay=1200
    try{
      let update=await request('status',job.jobId,undefined,writer())
      if(watch!==item||item.revision!==revision||!visible())return
      if(!update){
        if(!writer())throw Object.assign(Error('分镜进度已保存，配置文本模型后将自动继续。'),{status:401})
        update=await request('start',job.jobId,storyboardInput(owner),writer())
      }
      if(watch!==item||item.revision!==revision||!visible())return
      delay=update.status==='waiting'?5000:1200
      await applyUpdate(item,update)
    }catch(error){
      if(watch!==item||item.revision!==revision||!visible())return
      const message=error.status===401||error.status===403?error.message:'分镜进度已保留，正在重新连接本机工作台…'
      const detail=error.status?error.message:'暂时无法从本机工作台读取这次任务的进度。'
      if(job.status!=='waiting'||job.message!==message||job.blockage?.detail!==detail){
        Object.assign(job,{status:'waiting',message,blockage:{phase:'connection',detail,canRepair:false}})
        item.repairError=''
        render()
      }
      delay=5000
    }finally{
      item.polling=false
      if(watch===item&&project()===owner&&!item.repairing&&item.job.status!=='failed')schedule(item,delay)
    }
  }
  async function repair(shotId,failureToken){
    const blockage=visible()?.blockage
    if(!blockage?.canRepair||blockage.shotId!==shotId||blockage.failureToken!==failureToken)return
    await resume('repair',{shotId,failureToken})
  }
  async function retry(failureToken){
    const blockage=visible()?.blockage
    if(!blockage?.canRetry||blockage.failureToken!==failureToken)return
    await resume('retry',{failureToken})
  }
  async function resume(action,target){
    const item=watch,job=visible()
    if(item.repairing)return
    // An earlier status request can finish after the user starts the repair.
    item.revision++
    item.repairing=action
    item.repairError=''
    clearTimeout(timer)
    render()
    try{
      const update=await request(action,job.jobId,undefined,writer(),target)
      if(watch!==item||!visible())return
      await applyUpdate(item,update)
      if(watch===item)announce(item.owner.id)
    }catch(err){
      if(watch===item&&visible())item.repairError=err.status?err.message:action==='retry'?'重试请求暂未得到确认，正在核对任务状态。':'修复请求暂未得到确认，正在核对任务状态。'
    }finally{
      if(watch===item&&visible()){
        item.repairing=false
        render()
        schedule(item)
      }
    }
  }
  function attach(owner,job){
    if(!job||job.source!==storyboardSource(owner)){if(watch){stop();render()}return}
    if(watch?.owner===owner&&watch.job.jobId===job.jobId){
      schedule(watch)
      return
    }
    stop()
    watch={owner,job,revision:0}
    render()
    schedule(watch)
  }
  async function restore(){
    const owner=project(),previous=watch,job=await savedStoryboardJob(owner.id)
    if(project()!==owner||watch!==previous)return
    attach(owner,job)
    // A suspended tab can miss the other tab's completion broadcast; the
    // winning transaction has already retired the pointer in that case.
    if(!job&&owner.stories.length){
      const latest=await getProject(owner.id)
      if(project()===owner&&latest?.storyboardGeneration>(owner.storyboardGeneration||0)){
        adopt(latest);render()
      }
    }
  }
  async function begin(){
    const owner=project(),source=storyboardSource(owner)
    await flush()
    if(project()!==owner||source!==storyboardSource(owner))return
    const job=await claimStoryboardJob(owner.id,source,owner.storyboardGeneration||0)
    if(project()!==owner||source!==storyboardSource(owner))return
    if(!job){await restore();return}
    // Always probe the durable id first. A different tab may have submitted it
    // before this tab arrived, or a start response may have been lost.
    attach(owner,job)
    announce(owner.id)
  }
  return {visible,begin,repair,retry,restore,stop}
}
