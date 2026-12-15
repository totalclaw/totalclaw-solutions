// 状态条上的「预计还需」：按以往几次的实际耗时学习预计时长，存在本机 localStorage。
// 存进去之前就夹到合理范围（读出来也再查一次），一次不正常的耗时不会把估计带偏、也不会卡在默认值上。
// 分镜任务在本机服务后台跑、可能跨页面刷新，开始时间按任务号记在本机（frame-studio-sb-start:<任务号>）；
// 任务中途失败或等待过（修复后会沿用同一个任务号），这次耗时就不拿来学习。

export const storyEtaRange=[20,600]
export const boardEtaRange=[30,1800]
export const boardStartPrefix='frame-studio-sb-start:'
const day=24*60*60*1000
const clamp=(value,[min,max])=>Math.min(max,Math.max(min,value))

/** 读出的学习值；不在范围内就用 fallback */
export function learnedEta(raw,range,fallback){
  const value=raw==null||raw===''?NaN:Number(raw)
  return Number.isFinite(value)&&value>=range[0]&&value<=range[1]?value:fallback
}

/** 这次实际用了 used 秒，返回要存的新值（已夹到范围内）；耗时明显不正常就不学，返回 null */
export function nextEta(oldRaw,used,range){
  if(!Number.isFinite(used)||used<range[0]/2||used>range[1]*2)return null
  const current=clamp(used,range),old=learnedEta(oldRaw,range,current)
  return Math.round(clamp(old*.6+current*.4,range))
}

/** 分镜任务开始时间记录：旧格式是一个数字，新格式是 {start,skip}；坏的返回 null */
export function readBoardStart(raw){
  if(raw==null||raw==='')return null
  let value
  try{value=JSON.parse(raw)}catch{return null}
  if(typeof value==='number')value={start:value}
  return value&&Number.isFinite(value.start)&&value.start>0?{start:value.start,skip:Boolean(value.skip)}:null
}
export const writeBoardStart=({start,skip})=>JSON.stringify({start,skip:Boolean(skip)})

/** 本机里过期（超过 maxAge 毫秒）或已损坏的分镜开始时间键 */
export function staleBoardStarts(storage,now=Date.now(),maxAge=day){
  const stale=[]
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i)
    if(!key?.startsWith(boardStartPrefix))continue
    const record=readBoardStart(storage.getItem(key))
    if(!record||now-record.start>maxAge||record.start-now>maxAge)stale.push(key)
  }
  return stale
}

/**
 * 分镜任务计时。tick 每秒调一次：
 *   job        当前项目可见的分镜任务（没有就 undefined）
 *   projectId  打开着的项目
 *   completed  打开着的项目刚完成的分镜任务号（项目里有分镜时才算）
 * 返回 {start} 表示正在跑、可以显示进度；null 表示不显示。
 */
export function boardTimer(storage,{etaKey='frame-studio-storyboard-seconds',now=()=>Date.now()}={}){
  let tracked=null
  const keyOf=id=>boardStartPrefix+id
  const save=()=>{try{storage.setItem(keyOf(tracked.id),writeBoardStart(tracked))}catch{}}
  const drop=id=>{try{storage.removeItem(keyOf(id))}catch{}}
  function learn(){
    try{
      const next=nextEta(storage.getItem(etaKey),(now()-tracked.start)/1000,boardEtaRange)
      if(next!=null)storage.setItem(etaKey,String(next))
    }catch{}
  }
  function tick({job,projectId,completed}){
    if(!job){
      // 打开着的项目里任务没了（完成、换了新任务或被放弃）：学习（只学干净跑完的），然后清掉开始时间。
      // 换到别的项目时任务可能还在后台跑，开始时间留着，回来接着算（隔天没用的由 staleBoardStarts 清理）。
      if(tracked&&tracked.projectId===projectId){
        if(completed===tracked.id&&!tracked.skip)learn()
        drop(tracked.id)
      }
      tracked=null
      return null
    }
    if(tracked?.id!==job.jobId){
      if(tracked&&tracked.projectId===projectId)drop(tracked.id)
      let saved=null
      try{saved=readBoardStart(storage.getItem(keyOf(job.jobId)))}catch{}
      tracked={id:job.jobId,projectId,start:saved?.start||now(),skip:Boolean(saved?.skip),failed:false}
      if(!saved)save()
    }
    if(job.status==='failed'||job.status==='waiting'){
      if(!tracked.skip){tracked.skip=true;save()}
      if(job.status==='failed')tracked.failed=true
    }else if(tracked.failed&&job.status!=='done'){
      // 修复后同一个任务重新跑起来：从现在重新计时（这次也不学习）
      tracked.failed=false
      tracked.start=now()
      save()
    }
    return job.status==='failed'||job.status==='done'?null:{start:tracked.start}
  }
  const estimate=fallback=>{
    try{return learnedEta(storage.getItem(etaKey),boardEtaRange,fallback)}catch{return fallback}
  }
  return {tick,estimate}
}

// 撰写镜头阶段：时间表排好后一镜一镜写。按「每镜实际用时」学习（frame-studio-shot-seconds），
// 预计还需 = 剩下的镜数 × 每镜用时 − 当前这镜已用的时间；当前这镜超时就只说这一镜慢，不回到整体的「比预计慢」。
export const shotEtaRange=[15,900]
export function shotPace(storage,{etaKey='frame-studio-shot-seconds',now=()=>Date.now(),fallback=110}={}){
  let s=null
  return {
    perShot:()=>learnedEta(storage.getItem(etaKey),shotEtaRange,fallback),
    /** job：{jobId,status,total,shots,attempts}；不在撰写镜头阶段返回 null */
    tick(job){
      const t=now()
      if(!job||!(job.total>0)||(job.status!=='running'&&job.status!=='waiting')){s=null;return null}
      const done=job.shots?.length||0
      if(!s||s.jobId!==job.jobId||done<s.done){s={jobId:job.jobId,since:t,done,clean:!job.attempts};}
      else if(done>s.done){
        // 中途失败重试过的这段不学
        if(s.clean&&!job.attempts){const v=nextEta(storage.getItem(etaKey),(t-s.since)/1000/(done-s.done),shotEtaRange);if(v!=null)storage.setItem(etaKey,String(v))}
        s={jobId:job.jobId,since:t,done,clean:!job.attempts}
      }else if(job.attempts)s.clean=false
      const per=this.perShot(),remaining=Math.max(0,job.total-done),current=(t-s.since)/1000
      return {done,total:job.total,remaining,perShot:per,current,left:remaining*per-current,
        share:Math.min(1,(done+Math.min(.9,current/per))/job.total)}
    }
  }
}

// 其它忙碌提示（逐镜复核、提示词、资产清单…）的通用倒计时：按提示的「类型」学习用时（数字换成 #），
// 带「第 n / m 镜」的按每一步算：剩下的步数 × 每步用时 − 当前这步已用；没有步数的按整件事的用时算。
export const stepEtaRange=[5,900]
const stepPattern=/第\s*(\d+)\s*\/\s*(\d+)\s*镜/u
export const busyKind=message=>String(message||'').replace(/(（(已等待 \d+ 秒|自动修正 \d+)）)+$/u,'').replace(/\d+/g,'#').trim().slice(0,80)
export function stepPace(storage,{prefix='frame-studio-step-seconds:',now=()=>Date.now(),fallback=60}={}){
  let s=null
  const learn=(kind,seconds)=>{const key=prefix+kind,v=nextEta(storage.getItem(key),seconds,stepEtaRange);if(v!=null)storage.setItem(key,String(v))}
  return {
    tick(message){
      const t=now()
      if(!message){if(s&&!s.step)learn(s.kind,(t-s.since)/1000);else if(s?.step)learn(s.kind,(t-s.stepSince)/1000);s=null;return null}
      const kind=busyKind(message),m=stepPattern.exec(message),step=m?Number(m[1]):0,total=m?Number(m[2]):0
      if(!s||s.kind!==kind){
        if(s)learn(s.kind,(t-(s.step?s.stepSince:s.since))/1000)
        s={kind,since:t,stepSince:t,step,total}
      }else if(step>s.step){learn(kind,(t-s.stepSince)/1000/(step-s.step));s.step=step;s.stepSince=t;s.total=total}
      const per=learnedEta(storage.getItem(prefix+kind),stepEtaRange,fallback),used=(t-s.since)/1000
      if(!step)return {used,left:per-used,share:Math.min(.95,used/per)}
      const current=(t-s.stepSince)/1000,remaining=Math.max(1,total-step+1)
      return {used,left:remaining*per-current,remaining,share:Math.min(.97,(step-1+Math.min(.9,current/per))/total)}
    }
  }
}

// 第 05 步「视频生成」每张视频卡上的倒计时，分两段、各自按以往的实际用时学习（frame-studio-media-seconds:<段>）：
//   prepare  从开始生成这一镜到视频任务提交（写画面提示词、核对参考图、出分镜参考图、报价）。
//            默认 120 秒：提示词与参考图核对约 30–60 秒，分镜参考图生成加上每 30 秒一次的查询约 60 秒。
//   video    视频任务提交后到视频生成完成。默认按 MAGI-2 1080p 估：排队/启动 120 秒 + 每秒成片 20 秒（5 秒镜头约 220 秒）。
//            学习时折算成 5 秒镜头的用时存下，别的时长按默认公式的比例放大缩小。
// 开始时间直接用任务自带的 storyboardRun.startedAt / sample.submittedAt（存在项目里，刷新页面不丢），不另记本机键。
// 只学在本页看着干净跑完的一段：中途失败、重试过、换了新回执、页面休眠过（两次 tick 间隔过长），
// 或打开页面时这一段就已经超出预计一倍（多半是关着工作台时跑完的），都不学。
// image：资产图、图片设计这类单张出图（Seedream 几十秒，LibTV 画布 1–3 分钟）
export const mediaEtaRanges={prepare:[15,900],video:[30,3600],image:[10,900]}
const referenceClip=5
const clipSeconds=seconds=>Number.isFinite(seconds)&&seconds>0?seconds:referenceClip
export const defaultMediaEta=(phase,seconds)=>phase==='prepare'?120:phase==='image'?60:120+20*clipSeconds(seconds)
const videoScale=seconds=>defaultMediaEta('video',seconds)/defaultMediaEta('video',referenceClip)
const nextPhase={prepare:'video',video:'done',image:'done'}

/**
 * 视频卡计时。tick(items) 每秒调一次，items 是打开着的项目里每个镜头的状态：
 *   {id, phase:'prepare'|'video'|'done'|'failed', start(毫秒), seconds(镜头时长), retried(这一段失败重试过)}
 * 返回 Map：镜头 id → {phase,used,left,share,overdue}，只含正在准备/生成的镜头；没列出的镜头不再计时、也不学习。
 */
export function mediaPace(storage,{prefix='frame-studio-media-seconds:',now=()=>Date.now(),maxGap=15000}={}){
  const tracked=new Map()
  function estimate(phase,seconds){
    const fallback=defaultMediaEta(phase,referenceClip)
    let value=fallback
    try{value=learnedEta(storage.getItem(prefix+phase),mediaEtaRanges[phase],fallback)}catch{}
    return phase==='video'?value*videoScale(seconds):value
  }
  function learn(entry,end){
    const used=(end-entry.start)/1000/(entry.phase==='video'?videoScale(entry.seconds):1)
    try{
      const value=nextEta(storage.getItem(prefix+entry.phase),used,mediaEtaRanges[entry.phase])
      if(value!=null)storage.setItem(prefix+entry.phase,String(value))
    }catch{}
  }
  function tick(items=[]){
    const t=now(),out=new Map(),seen=new Set()
    for(const item of items){
      if(!item?.id)continue
      seen.add(item.id)
      const old=tracked.get(item.id)
      if(old&&old.phase!==item.phase){
        // 一段干净地走到下一段才学：准备段的结束取视频提交时间（有的话），生成段的结束取看到完成的这一刻
        if(old.clean&&t-old.seen<=maxGap&&nextPhase[old.phase]===item.phase){
          learn(old,item.phase==='video'&&item.start>old.start?Math.min(t,item.start):t)
        }
        tracked.delete(item.id)
      }
      const busy=item.phase==='prepare'||item.phase==='video'||item.phase==='image'
      if(!busy||!Number.isFinite(item.start)||item.start<=0){tracked.delete(item.id);continue}
      let entry=tracked.get(item.id)
      const total=estimate(item.phase,item.seconds)
      if(!entry||entry.start!==item.start){
        // 第一次看到，或同一段换了新回执（重新计时，这次不学）
        entry={phase:item.phase,start:item.start,seconds:item.seconds,seen:t,
          clean:!entry&&!item.retried&&(t-item.start)/1000<=total*2}
        tracked.set(item.id,entry)
      }
      if(item.retried||t-entry.seen>maxGap)entry.clean=false
      entry.seen=t
      const used=Math.max(0,(t-entry.start)/1000),left=total-used
      out.set(item.id,{phase:item.phase,used,left,total,share:Math.min(.95,used/total),overdue:left<=5})
    }
    for(const id of [...tracked.keys()])if(!seen.has(id))tracked.delete(id)
    return out
  }
  return {tick,estimate}
}

/** 视频卡上的倒计时文案（未翻译的中文键和参数）：超出预计就只说还在准备/生成 */
export function mediaEtaText({phase,used,left,overdue},clock){
  if(!overdue)return ['已用 {0} · 预计还需约 {1}',clock(used),clock(left)]
  return [phase==='video'||phase==='image'?'已用 {0} · 比预计慢，仍在生成':'已用 {0} · 比预计慢，仍在处理',clock(used)]
}
