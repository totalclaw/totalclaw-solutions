import {reviewedShot,reviewPendingShots} from './video-prompts.mjs'

/** 一镜复核没通过检查时，带着原因自动重写的最多轮数 */
export const reviewRepairLimit=6

export function reviewDestination(project){
  const run=project.promptReviewRun
  if(run)return !run.paused&&run.from===project.stage&&[3,4].includes(run.to)?run.to:undefined
  const pending=project.shots.filter(shot=>!reviewedShot(project,shot))
  if(!pending.length)return
  if(project.stage>=3)return project.stage
  // Old versions saved completed shots but not the transition out of Assets.
  if(project.stage===2&&!project.confirmed&&
    (pending.length<project.shots.length||pending.some(shot=>shot.promptReviewPending)))return 3
}

export function beginReview(project,to,rebuild){
  const existing=project.promptReviewRun
  if(existing?.from===project.stage&&existing.to===to){
    if(existing.paused){
      // 暂停后再继续（多半已升级或改过资产）：上次没通过的原因可能已过时，不再拿它去指引模型
      delete existing.paused;existing.failures=0;delete existing.retryAt;delete existing.issue
    }
    delete existing.message;delete existing.offline
    return existing
  }
  // A deliberate rebuild of an approved sequence starts a fresh pass. A
  // partial pass (including a legacy project) keeps its approved checkpoints.
  if(rebuild&&project.shots.every(shot=>reviewedShot(project,shot))){
    for(const shot of project.shots)shot.promptReviewPending=true
  }
  return project.promptReviewRun={from:project.stage,to,resetSoundEdits:rebuild&&to===3}
}

function waitForRetry(ms,signal){
  signal.throwIfAborted()
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms)
    function abort(){clearTimeout(timer);reject(signal.reason)}
    signal.addEventListener('abort',abort,{once:true})
  })
}

export async function continueReviews(project,run,{request,save,progress,signal,wait=waitForRetry}){
  await save()
  while(true){
    let requested
    try{
      await reviewPendingShots(project,false,async(p,id)=>{
        requested=id
        signal.throwIfAborted()
        if(run.shotId===id&&run.retryAt>Date.now()){
          progress(p.shots.findIndex(s=>s.id===id)+1)
          await wait(run.retryAt-Date.now(),signal)
        }
        const result=await request(p,id,run.shotId===id?run.issue:'')
        signal.throwIfAborted()
        return result
      },async()=>{
        if(run.shotId===requested&&reviewedShot(project,project.shots.find(s=>s.id===requested))){
          delete run.shotId;delete run.failures;delete run.issue;delete run.retryAt
        }
        await save()
      })
      return
    }catch(error){
      signal.throwIfAborted()
      const id=error.shotId||requested
      const cause=error.cause||error
      const issue=cause.reviewIssue||cause.message||''
      const repairable=(cause.status===422&&(cause.reviewIssue||/仍需修正/.test(issue)))||
        (!cause.status&&/分镜复核结果不完整|分镜参考图与复核顺序不一致/.test(issue))
      const temporary=[408,429,500,502,503,504].includes(cause.status)||/^(?:提示词复核(?:等待超时|连接中断)|连接中断。)/.test(issue)
      if(id!==run.shotId){run.shotId=id;run.failures=0;delete run.issue}
      if(repairable)run.issue=issue.slice(0,500)
      if(temporary&&globalThis.navigator?.onLine===false){
        run.offline=true
        delete run.retryAt
        await save()
        throw error
      }
      run.failures=(run.failures||0)+1
      // 能自我修正的问题（带着没通过的原因重写）多给几轮；临时故障照旧重试 3 次
      if(!id||(!repairable&&!temporary)||run.failures>(repairable?reviewRepairLimit:2)){
        run.paused=true
        run.message=error.message
        delete run.retryAt
        await save()
        throw error
      }
      const backoff=cause.status===429?[15000,45000]:[1500,4500]
      run.retryAt=Date.now()+backoff[Math.min(run.failures,backoff.length)-1]
      await save()
    }
  }
}
