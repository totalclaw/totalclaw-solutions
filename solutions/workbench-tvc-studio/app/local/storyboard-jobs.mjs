import {createHash, randomUUID} from 'node:crypto'
import {mkdir, readFile, rename, writeFile, rm} from 'node:fs/promises'
import {join} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {setTimeout as wait} from 'node:timers/promises'
import {generateShots} from '../services/writer.mjs'
import {reviewLocation} from '../services/writer-review.mjs'

const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const inputFields=['brief','duration','platform','ratio','story','brandMarkSource','briefReferences','featuredSources','product','creativeCategory']
const problem=(status,message)=>Object.assign(new Error(message),{status})
// Bump only when a new storyboard writer/validator can repair drafts that the
// previous one could not. Network and account retry windows are independent.
const storyboardWriterRevision=11
const maxReviewAttempts=4
const legacyReviewWaitingMessage='正在调整这一镜的修订方案，已通过的分镜已保存。'
const retryClock=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})

function reviewUpgradeAvailable(record,revision){
  if(record.status!=='waiting'||record.blockedBy==='credentials')return false
  const previous=record.lastFailure
  if(!previous)return record.message===legacyReviewWaitingMessage
  return previous.kind==='review'&&previous.status===422&&previous.writerRevision!==revision
}

function reviewWaitMessage(shotId,retryAt){
  const target=shotId?'镜头 '+shotId.slice(5)+' ':'分镜时间表'
  return retryAt===undefined?target+'多次复核未完成，已暂停重试。':
    target+'待重试，将于 '+retryClock.format(retryAt)+' 自动继续。'
}

function issueSummary(value){
  if(typeof value!=='string')return ''
  return value.slice(0,1500).replace(/data:[^\s，。；「」]+/gi,'[图片]')
    .replace(/(?:sk-|Bearer\s+)[a-z0-9_.-]+/gi,'[凭据已隐藏]')
    .replace(/[A-Za-z0-9+/=_-]{64,}/g,'[数据已省略]').replace(/\s+/g,' ').trim().slice(0,360)
}

function failureInfo(error,checkpoint,writerRevision){
  const status=Number(error.status)||undefined
  const phase=!checkpoint?.plan?'planning':checkpoint.draft?'review':'writing'
  const shotId=checkpoint?.plan?.[checkpoint.shots.length]?.id
  const info={status,phase,shotId}
  if(status===422){
    // Only the writer marks its own validation feedback as suitable for display.
    // Never use a provider's raw HTTP body as the public reason.
    const reason=/已通过的分镜/.test(error.message)?'approved-prefix':
      /替换结果必须与定稿一致|两份不同的改稿/.test(error.message)?'revision-conflict':
      /原文|字段|路径|edits/.test(error.message)?'revision-field':
      /运镜|取景|景别|动作|特写/.test(error.message)?'shot-continuity':'review-incomplete'
    const issue=issueSummary(error.storyboardIssue)
    const path=Array.isArray(error.reviewPath)?error.reviewPath:[]
    const location=reviewLocation(undefined,path[0]==='shots'?path.slice(2):path)
    const detail=[location,issue].filter(Boolean).join(' · ')
    return {...info,kind:'review',reason,writerRevision,...(detail&&{detail})}
  }
  const kind=status===429?'rate-limit':status===504||error.name==='TimeoutError'?'timeout':
    [401,402,403].includes(status)?'account':status>=500?'service':'request'
  return {...info,kind}
}

const reviewReasons={
  'approved-prefix':'返回的分镜改动了已经通过的镜头，工作台已保留原先的定稿。',
  'revision-conflict':'复核给同一处画面返回了两份不一致的改稿，无法确定要保存哪一份。',
  'revision-field':'复核的改稿无法对应到当前分镜的字段或原文。',
  'shot-continuity':'分镜的运镜、动作或特写位置与已排定的子镜未能对应。'
}

function blockageFor(r){
  if(r.status!=='waiting'&&r.status!=='failed')return
  const failure=r.lastFailure
  const slot=r.checkpoint?.plan?.[r.checkpoint.shots.length]
  const legacy=!failure&&(r.blockedBy==='review'||r.message===legacyReviewWaitingMessage)
  const phase=failure?.phase??(slot?r.checkpoint?.draft?'review':'writing':'planning')
  const shotId=failure?.shotId??slot?.id
  if(failure?.kind==='review'||legacy){
    const savedIssue=(!r.checkpoint?.draft||r.checkpoint.draft.id===shotId)&&issueSummary(r.checkpoint?.reviewIssue)
    const detail=failure?.detail||savedIssue||reviewReasons[failure?.reason]||
      (slot?'这次分镜未返回可保存的完整结果，记录里没有更具体的字段。':'分镜时间表未返回完整的镜号和排时，尚未确定要制作的分镜。')
    return {phase,shotId,detail,canRepair:Boolean(slot?.id&&slot.id===shotId),canRetry:true,
      failureToken:r.blockageId??[shotId??'plan',failure?.writerRevision??'legacy',r.reviewFailures??r.failures??0,r.retryAt??'paused'].join('/')}
  }
  if(!failure&&r.status!=='failed')return
  const detail=({account:r.message,'rate-limit':'文本服务暂时限流，工作台会按退避时间继续。',timeout:'文本服务在本次请求时限内没有返回完整结果。',
    service:'文本服务暂时无法完成请求，已保留本地进度。'})[failure?.kind]||r.message
  return {phase,shotId,detail,canRepair:false,canRetry:true,
    failureToken:[shotId??'plan',failure?.kind??'failed',r.failures??0,r.retryAt??'paused'].join('/')}
}

function preserveApproved(checkpoint,shots){
  if(!Array.isArray(shots)||checkpoint?.shots?.some((approved,i)=>!isDeepStrictEqual(approved,shots[i]))){
    throw problem(422,'已通过的分镜必须逐镜保留，再继续处理当前分镜。')
  }
}

function jobInput(input){
  if(!input||!Number.isInteger(input.duration)||input.duration<4||input.duration>600||
    typeof input.brief!=='string'||input.brief.length>2000||!input.story?.title||!input.story?.script)throw problem(400,'分镜任务缺少有效的故事或时长。')
  return Object.fromEntries(inputFields.filter(k=>input[k]!==undefined).map(k=>[k,input[k]]))
}

// A single local server owns the port and its job directory. Within that
// process all clients attach to the same worker; disconnecting only the HTTP
// request does not abort it. A restarted process reads the last atomic commit.
export function storyboardJobs(directory,{generate=generateShots,retryDelays=[4000,20000,120000,600000],now=Date.now,writerRevision=storyboardWriterRevision}={}){
  const openJobs=new Map()
  const pathFor=id=>join(directory,id+'.json')
  const fingerprint=key=>createHash('sha256').update(key).digest('hex')

  async function write(record){
    await mkdir(directory,{recursive:true,mode:0o700})
    const file=pathFor(record.jobId),temp=file+'.'+randomUUID()+'.tmp'
    try{
      await writeFile(temp,JSON.stringify(record),{encoding:'utf8',mode:0o600,flag:'wx'})
      // On Windows a brief reader or scanner can hold the target open.
      // Keep the old complete record visible until the replacement succeeds.
      for(let attempt=0;;attempt++){
        try{await rename(temp,file);break}
        catch(error){
          if(!['EPERM','EACCES','EBUSY'].includes(error.code)||attempt>=6)throw error
          await wait(16*2**attempt)
        }
      }
    }catch(error){
      await rm(temp,{force:true}).catch(()=>{})
      throw error
    }
  }

  async function load(id,input){
    let record
    try{record=JSON.parse(await readFile(pathFor(id),'utf8'))}
    catch(error){
      if(error.code!=='ENOENT')throw error
      if(!input)throw problem(404,'没有找到这次分镜任务。')
      record={jobId:id,input,status:'running',failures:0}
      await write(record)
    }
    return {record}
  }

  function entryFor(id,input){
    let entry=openJobs.get(id)
    if(!entry){
      entry=load(id,input)
      openJobs.set(id,entry)
      entry.catch(()=>{if(openJobs.get(id)===entry)openJobs.delete(id)})
    }
    return entry
  }

  async function commit(entry,patch){
    const next={...entry.record,...patch}
    await write(next)
    entry.record=next
  }

  function snapshot(entry){
    const r=entry.record
    const shots=r.checkpoint?.shots??r.result?.shots??[]
    const total=r.checkpoint?.plan?.length??r.result?.shots?.length??0
    // The write that starts a worker is asynchronous. Never announce the old
    // (possibly day-long) wait after this request has already resumed it.
    if(entry.worker&&reviewUpgradeAvailable(r,writerRevision)){
      return {jobId:r.jobId,status:'running',message:'正在继续分镜设计…',shots,total}
    }
    const needsCredentials=r.blockedBy==='credentials'||(!entry.key&&r.status!=='done'&&r.status!=='failed')
    const waiting=r.status==='waiting'&&(r.message===legacyReviewWaitingMessage||r.blockedBy==='review')
      ?reviewWaitMessage(r.lastFailure?.shotId??r.checkpoint?.plan?.[shots.length]?.id,r.retryAt):r.message
    const blockage=blockageFor(r)??(needsCredentials?{phase:'connection',detail:'分镜进度已保存，当前任务正在等待文本模型连接。',canRepair:false}:undefined)
    return {jobId:r.jobId,status:needsCredentials?'waiting':r.status,shots,total,
      message:(r.status==='running'&&entry.progress)||waiting||(needsCredentials?'等待文本服务连接。':'正在安排分镜时长…'),
      ...(r.retryAt&&{retryAt:r.retryAt}),...(needsCredentials&&{needsCredentials:true}),
      // 已失败重试的次数：页面上显示「第 N 次重试」，不让一直失败的任务看起来只是「慢」
      ...(r.failures>0&&r.status!=='done'&&{attempts:r.failures}),
      ...(blockage&&{blockage}),
      ...(r.status==='done'&&{result:r.result})}
  }

  async function execute(entry,upgrade){
    const {input,checkpoint,storyboardRepair}=entry.record
    const apiKey=entry.key
    try{
      await commit(entry,{status:'running',message:storyboardRepair?'复核正在重写镜头 '+storyboardRepair.shotId.slice(5)+'…':'正在继续分镜设计…',blockedBy:undefined,retryAt:undefined,
        ...(upgrade&&{failures:0,reviewFailures:0,lastFailure:undefined})})
      const result=await generate({...input,apiKey,resumeStoryboard:true,storyboardCheckpoint:checkpoint,
        ...(storyboardRepair&&{storyboardRepair}),
        async onStoryboardCheckpoint(next){
          preserveApproved(entry.record.checkpoint,next.shots)
          const previous=entry.record.checkpoint
          const advanced=next.shots.length>(previous?.shots?.length??0)||(!previous?.plan&&next.plan?.length)||(!previous?.draft&&next.draft)||
            (next.chapterPlans?.length??0)>(previous?.chapterPlans?.length??0)
          const repaired=entry.record.storyboardRepair&&next.shots.some(shot=>shot.id===entry.record.storyboardRepair.shotId)
          await commit(entry,{checkpoint:structuredClone(next),...(repaired&&{storyboardRepair:undefined}),
            ...(advanced&&{failures:0,reviewFailures:0,lastFailure:undefined})})
        }},message=>{entry.progress=message})
      preserveApproved(entry.record.checkpoint,result.shots)
      const saved=entry.record.checkpoint
      if(!saved||saved.plan.length!==result.shots.length||saved.shots.length!==result.shots.length){
        throw problem(422,'已通过的分镜数量须与时间表一致。')
      }
      await commit(entry,{status:'done',result,checkpoint:undefined,failures:0,reviewFailures:undefined,lastFailure:undefined,blockageId:undefined,message:'分镜已全部通过复核。'})
    }catch(error){
      const count=entry.record.failures+1
      const status=Number(error.status)
      const lastFailure=failureInfo(error,entry.record.checkpoint,writerRevision)
      if([401,402,403].includes(status)){
        entry.rejectedKey=fingerprint(apiKey)
        const message={401:'文本服务密钥无效，请核对 API 配置。',402:'文本服务余额不足。',403:'文本服务账户未获得此模型权限。'}[status]
        await commit(entry,{status:'waiting',blockedBy:'credentials',message,failures:count,lastFailure,
          retryAt:status===402?now()+600000:undefined})
      }else if(status===422){
        // Each attempt already includes the reviewer's field repairs and full-shot
        // fallback. Bound paid attempts per unfinished stage across reloads.
        const reviewFailures=(entry.record.reviewFailures??(entry.record.lastFailure?.kind==='review'?entry.record.failures:0))+1
        const paused=Boolean(entry.record.storyboardRepair)||reviewFailures>=maxReviewAttempts
        const retryAt=paused?undefined:now()+retryDelays[Math.min(reviewFailures-1,retryDelays.length-1)]
        await commit(entry,{status:'waiting',failures:count,reviewFailures,lastFailure,retryAt,storyboardRepair:undefined,blockageId:randomUUID(),
          blockedBy:paused?'review':undefined,message:reviewWaitMessage(lastFailure.shotId,retryAt)})
      }else if(status===429||status>=500||error.name==='TimeoutError'){
        const delay=retryDelays[Math.min(count-1,retryDelays.length-1)]
        await commit(entry,{status:'waiting',failures:count,retryAt:now()+delay,
          message:'文本服务暂时未完成请求，工作台将自动继续。',lastFailure})
      }else{
        const message='本机分镜任务无法继续，制作进度已保留。'
        await commit(entry,{status:'failed',failures:count,message,lastFailure})
      }
    }
  }

  function schedule(entry,resumeCurrent=false){
    const r=entry.record
    if(entry.worker||entry.repairSave||entry.timer||!entry.key||r.status==='done'||r.status==='failed')return
    const upgrade=reviewUpgradeAvailable(r,writerRevision)
    if(upgrade&&!resumeCurrent)return
    if(r.blockedBy==='review'&&!upgrade)return
    const delay=upgrade?0:(r.retryAt||0)-now()
    if(delay>0){
      entry.timer=setTimeout(()=>{entry.timer=undefined;schedule(entry)},delay)
      entry.timer.unref()
      return
    }
    if(r.blockedBy==='credentials'&&entry.rejectedKey===fingerprint(entry.key)&&!r.retryAt)return
    entry.worker=execute(entry,upgrade).catch(()=>{
      // Disk failures must stop model calls until the service can persist again.
      entry.record={...entry.record,status:'failed',lastFailure:{kind:'storage'},message:'本机无法保存分镜进度，请检查存储空间。'}
    }).finally(()=>{
      entry.worker=undefined
      entry.progress=''
      if(entry.record.status==='done'||entry.record.status==='failed'){
        entry.key=undefined
        if(entry.record.status==='done')openJobs.delete(entry.record.jobId)
      }else schedule(entry)
    })
  }

  async function repair(entry,body){
    const {shotId}=body
    if(typeof shotId!=='string'||!/^shot-[1-9]\d*$/.test(shotId))throw problem(400,'请选择要修复的镜头。')
    if(entry.repairSave)await entry.repairSave
    const r=entry.record
    if(r.status==='done'||r.checkpoint?.shots?.some(shot=>shot.id===shotId))return snapshot(entry)
    const next=r.checkpoint?.plan?.[r.checkpoint.shots.length]
    if(next?.id!==shotId)throw problem(409,'当前待处理的镜头已变更。')
    if(entry.worker||r.storyboardRepair&&r.status==='running'){
      schedule(entry,true)
      return snapshot(entry)
    }
    const blockage=blockageFor(r)
    if(body.failureToken&&body.failureToken!==blockage?.failureToken)return snapshot(entry)
    if(!blockage?.canRepair)throw problem(409,'当前镜头没有待修复的复核卡点。')
    if(!entry.key)throw problem(401,'连接文本模型后即可修复这张分镜。')

    // Claim the pending shot before replying. Refreshes, poll timers and other
    // tabs then share the same worker. A restarted server can replay the claim.
    clearTimeout(entry.timer)
    entry.timer=undefined
    entry.repairSave=commit(entry,{status:'running',blockedBy:undefined,retryAt:undefined,
      message:'复核正在重写镜头 '+shotId.slice(5)+'…',storyboardRepair:{shotId,reason:blockage.detail}})
    try{await entry.repairSave}finally{entry.repairSave=undefined}
    schedule(entry,true)
    return snapshot(entry)
  }

  // 「重试」：任何失败（排时、复核、服务、账户、存储）都能由用户立即再试一次，不等自动重试的时间。
  // 不清零复核失败次数：点一次试一次，仍不通过就再停下等用户决定，不会接着自动扣费重试。
  async function retry(entry,body){
    if(entry.repairSave)await entry.repairSave
    const r=entry.record
    if(r.status==='done'||r.status==='running'||entry.worker)return snapshot(entry)
    const blockage=blockageFor(r)
    if(body.failureToken&&body.failureToken!==blockage?.failureToken)return snapshot(entry)
    if(!blockage?.canRetry)throw problem(409,'当前没有可重试的分镜任务。')
    if(!entry.key)throw problem(401,'连接文本模型后即可重试。')
    clearTimeout(entry.timer)
    entry.timer=undefined
    entry.repairSave=commit(entry,{status:'running',blockedBy:undefined,retryAt:undefined,message:'正在继续分镜设计…'})
    try{await entry.repairSave}finally{entry.repairSave=undefined}
    schedule(entry,true)
    return snapshot(entry)
  }

  return async function dispatch(body){
    if(!['start','status','repair','retry'].includes(body.action)||typeof body.jobId!=='string'||!uuid.test(body.jobId))throw problem(400,'分镜任务编号无效。')
    const id=body.jobId.toLowerCase()
    const input=body.action==='start'?jobInput(body.input):undefined
    const entry=await entryFor(id,input)
    if(input&&!isDeepStrictEqual(entry.record.input,input))throw problem(409,'此任务编号已用于其他故事或分镜参数。')
    const key=typeof body.credentials?.apiKey==='string'?body.credentials.apiKey.trim():''
    if(key)entry.key=key
    if(body.action==='repair')return repair(entry,body)
    if(body.action==='retry')return retry(entry,body)
    if(entry.record.blockedBy==='credentials'&&entry.rejectedKey&&entry.key&&fingerprint(entry.key)!==entry.rejectedKey&&!entry.worker){
      clearTimeout(entry.timer)
      entry.timer=undefined
      entry.record={...entry.record,retryAt:undefined}
    }
    schedule(entry,Boolean(key)&&body.resumeCurrent!==false)
    const view=snapshot(entry)
    if(entry.record.status==='done')openJobs.delete(id)
    return view
  }
}
