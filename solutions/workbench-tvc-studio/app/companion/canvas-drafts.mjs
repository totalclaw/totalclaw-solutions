import {execFile} from 'node:child_process'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,readFile,rename,stat,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {referenceFile,tempArea} from './generation.mjs'
import {legacyVideoRole,storyboardFrameDirection,stripVideoDirection} from '../public/creative-direction.mjs'

const exec=promisify(execFile)
const fail=(message,status=400)=>Object.assign(new Error(message),{status})
const hash=v=>createHash('sha256').update(v).digest('hex')
const uuid=v=>typeof v==='string'&&/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(v)
function bindReferences(prompt,resources){
  const used=new Set()
  const bound=prompt.split(/(\{\{Mixed [1-9]\d*\}\})/g).map((part,i)=>{
    if(i%2===0)return part.replaceAll('{{','\\{{')
    const index=Number(part.slice(8,-2))-1
    if(!resources[index])throw fail('提示词中的参考图编号超出了当前镜头的关联素材。')
    used.add(index)
    return '{{res:'+resources[index].id+'}}'
  }).join('')
  // Clients predating editable anchors send the original text with unnumbered images.
  return [bound,...resources.flatMap((r,i)=>used.has(i)?[]:[r.name.replaceAll('{{','\\{{')+' {{res:'+r.id+'}}'])].join('\n')
}
function stableId(value){
  const h=hash(value)
  return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-a'+h.slice(17,20)+'-'+h.slice(20,32)
}
async function load(file){
  try{return JSON.parse(await readFile(file,'utf8'))}catch(err){if(err.code==='ENOENT')return null;throw err}
}
async function store(file,data){
  const tmp=file+'.'+randomUUID()
  await writeFile(tmp,JSON.stringify(data),{flag:'wx',mode:0o600})
  await rename(tmp,file)
}
export function canvasRunner(binary,command=args=>({binary,args})){
  return async(args,timeout=90000)=>{
    let raw
    const invocation=command(['--format','json','--non-interactive',...args])
    try{({stdout:raw}=await exec(invocation.binary,invocation.args,{timeout,windowsHide:true,maxBuffer:8*1024*1024}))}
    catch(err){
      if(err.code==='ENOENT')throw fail('本机缺少即梦画布 CLI，请安装后再生成样片。',503)
      raw=err.stdout?.trim()||err.stderr?.trim()
    }
    let reply
    try{reply=JSON.parse(raw)}catch{throw fail('即梦画布服务未返回完整结果。请按原任务继续查询。',502)}
    if(!reply.ok){
      const e=reply.error||{}
      const detail=e.diagnostics?.[0]?.detail||e.reason||e.message||'未知错误'
      throw Object.assign(fail('即梦画布（'+(e.code??'未知')+'）：'+String(detail).slice(0,260),e.code===3?401:422),{providerCode:e.code})
    }
    return reply.data
  }
}

export async function findSampleModel(run,mode){
  const model='seedance_2.5_draft'
  const spec=await run(['model',model,'--type','video'])
  const match=spec.matches?.map(m=>m.generation).find(g=>g?.generationKind==='sample'&&g.model===model&&g.mode===mode)
  if(match?.params?.some(p=>p.name==='resolution'&&p.rule?.stringValues?.includes('480p')))return match
  throw fail('当前即梦账号的模型目录未提供此分镜所需的 Seedance 2.5 样片模式。',422)
}

export function canvasDrafts(root,run){
  let challenge,tail=Promise.resolve()
  function verifyPayer(result,owner){
    const subject=result.consumptionSubject
    if(subject&&(subject.kind!=='personal'||hash(String(subject.userId))!==owner))throw fail('即梦报价的扣费账号与当前个人账号不一致。',403)
  }
  async function price(job,file,id){
    const quote=await run(['node','quote','--project-id',job.projectId,'--node-id',job.nodeId])
    verifyPayer(quote,job.owner)
    if(!Number.isSafeInteger(quote.totalMaxCredits)||quote.totalMaxCredits<0||quote.confirmable===false||quote.items?.length!==1||quote.items[0].nodeId!==job.nodeId||quote.items[0].error)throw fail('即梦未返回可确认的样片积分报价。',422)
    job.credits=quote.totalMaxCredits;job.state='quoted';await store(file,job)
    return {taskId:id,status:job.state,credits:job.credits}
  }
  async function refreshLegacyQuote(job,file,id){
    if(job.shotPromptVersion===1)return
    const where=['--project-id',job.projectId,'--node-id',job.nodeId]
    const saved=await run(['node','show',...where])
    const node=saved.nodes?.find(row=>row.nodeId===job.nodeId)?.node
    const draft=node?.generation
    if(typeof draft?.prompt!=='string')throw fail('原样片缺少可恢复的分镜提示词，请重新准备样片。',409)
    const prompt=stripVideoDirection(draft.prompt)
    if(!prompt.trim())throw fail('请输入分镜提示词。')
    if(prompt!==draft.prompt){
      const refs=(draft.references||[]).map(r=>r.resource?.resourceId||r.id)
      if(!['t2v','m2v'].includes(draft.mode)||refs.some(ref=>!uuid(ref)))throw fail('原样片无法恢复已绑定的参考图，请重新准备样片。',409)
      await run(['node','edit','video',...where,'--update-id',stableId(id+':shot-prompt'),'--mode',draft.mode,'--model',job.model,
        '--ratio',draft.ratio,'--duration',String(draft.durationSeconds),'--resolution',draft.resolution,'--count',String(draft.outputCount),
        '--prompt',prompt,...refs.flatMap(ref=>['--ref','res:'+ref])])
    }
    job.shotPromptVersion=1;await store(file,job)
  }
  async function auth(action){
    if((await run(['auth','status'])).loggedIn)return {state:'connected'}
    if(challenge&&Date.now()<challenge.expires)return challenge.public
    if(action!=='sampleLogin')return {state:'signedOut'}
    const login=await run(['auth','login','--no-browser'])
    if(['logged_in','reused'].includes(login.status))return {state:'connected'}
    const c=login.challenge
    const url=new URL(c?.verificationUriComplete||c?.verificationUri)
    if(url.protocol!=='https:'||url.username||url.password||!/(^|\.)jianying\.com$/.test(url.hostname)||!c.deviceCode)throw fail('即梦未返回有效的授权地址。',502)
    const entry={expires:Date.parse(c.expiresAt)||Date.now()+300000,public:{state:'pending',url:url.href,code:c.userCode}}
    challenge=entry
    run(['auth','wait','--device-code',c.deviceCode,'--timeout','5m'],310000).catch(()=>{}).finally(()=>{if(challenge===entry)challenge=null})
    return entry.public
  }
  async function handle({action,input={},requestId}){
    if(action==='sampleLogin'||action==='sampleAuth')return auth(action)
    if(!['samplePrepare','sampleRun','sampleStatus','sampleFile'].includes(action))throw fail('未知的样片操作。')
    const id=action==='samplePrepare'?requestId:input.taskId
    if(!uuid(id))throw fail('样片任务编号无效。')
    const space=await run(['space','current'])
    if(space.kind!=='personal'||!space.userId)throw fail('请在即梦画布选择个人空间后生成样片。',403)
    const owner=hash(String(space.userId))
    await mkdir(root,{recursive:true,mode:0o700})
    const file=join(root,id+'.json')
    let job=await load(file)
    if(job&&job.owner!==owner)throw fail('请使用提交此样片的即梦账号。',403)
    if(action==='samplePrepare'){
      if(!uuid(input.projectId)||typeof input.prompt!=='string'||!input.prompt.trim()||!Number.isInteger(input.duration)||input.duration<4||input.duration>30||
        !['16:9','9:16','4:3','3:4','1:1','21:9'].includes(input.ratio)||!Array.isArray(input.references)||input.references.length>30)throw fail('请检查样片时长（4–30 秒）、画幅和参考素材。')
      const body=stripVideoDirection(input.prompt)
      if(!body.trim())throw fail('请输入分镜提示词。')
      const signature=hash(JSON.stringify({...input,prompt:body}))
      if(job&&signature!==job.signature&&hash(JSON.stringify({...input,prompt:legacyVideoRole+'\n'+storyboardFrameDirection+'\n\n'+body}))!==job.signature)throw fail('分镜内容已变化，请重新准备这条样片。',409)
      if(job?.state==='quoted'){await refreshLegacyQuote(job,file,id);return price(job,file,id)}
      if(job&&job.state!=='preparing')return {taskId:id,status:job.state,credits:job.credits}
      const mode=input.references.length?'m2v':'t2v'
      const model=await findSampleModel(run,mode)
      const projectId=stableId(owner+':canvas:'+input.projectId)
      const nodeId='node_'+Array.from(Buffer.from(hash(id).slice(0,20),'hex'),b=>'0123456789abcdefghjkmnpqrstvwxyz'[b&31]).join('')
      job??={owner,signature,state:'preparing',projectId,nodeId,model:model.model}
      await store(file,job)
      const projectFile=join(root,'project-'+projectId+'.json')
      if(!await load(projectFile)){
        const created=await run(['canvas','create','TVC · '+String(input.projectName||'分镜样片').slice(0,60),'--project-id',projectId])
        if(created.project?.projectId!==projectId)throw fail('即梦画布编号与请求不一致。',502)
        await store(projectFile,{owner,projectId})
      }
      const project=['--project-id',projectId], resources=[]
      const area=await tempArea()
      try{
        for(const [i,ref] of input.references.entries()){
          const {bytes,extension}=referenceFile(ref?.image)
          const resourceId=stableId(projectId+':reference:'+hash(bytes))
          const cacheFile=join(root,'ref-'+resourceId+'.json')
          if(!await load(cacheFile)){
            const path=join(area.dir,'ref-'+i+'.'+extension)
            await writeFile(path,bytes,{flag:'wx',mode:0o600})
            const uploaded=await run(['resource','upload',...project,'--file',path,'--type','image','--resource-id',resourceId])
            if(uploaded.resourceId!==resourceId)throw fail('即梦未确认参考图上传。',502)
            await store(cacheFile,{resourceId})
          }
          resources.push({id:resourceId,name:String(ref.name||'参考图')})
        }
        const prompt=bindReferences(body,resources)
        const refs=[...new Set(resources.map(r=>r.id))].flatMap(id=>['--ref','res:'+id])
        await run(['node','create','video',...project,'--node-id',job.nodeId,'--update-id',id,'--mode',mode,'--model',job.model,
          '--resolution','480p','--ratio',input.ratio,'--duration',String(input.duration),'--count','1','--title',String(input.title||'分镜样片'),'--prompt',prompt,...refs])
        job.shotPromptVersion=1
      }finally{await area.cleanup()}
      return price(job,file,id)
    }
    if(!job)throw fail('找不到此账号的样片任务。',404)
    const project=['--project-id',job.projectId]
    if(action==='sampleRun'){
      if(job.state==='preparing')throw fail('请先完成样片报价。',409)
      if(job.state==='quoted'){
        await refreshLegacyQuote(job,file,id)
        if(input.credits!==job.credits)throw fail('积分报价已变化，请重新确认。',409)
        const confirmed=await run(['node','confirm',...project,'--node-id',job.nodeId,'--credit-ceiling',String(job.credits)])
        verifyPayer(confirmed,owner)
        if(!confirmed.creditConfirmationToken||confirmed.creditCeiling!==job.credits)throw fail('即梦未确认本次消费上限。',422)
        job.state='submitted';await store(file,job)
        const result=await run(['node','run',...project,'--node-id',job.nodeId,'--submit-id',id,'--credit-token',confirmed.creditConfirmationToken])
        const item=result.items?.find(i=>i.submitId===id)
        if(item&&/^(rejected|failed)$/i.test(item.state)){
          job.state='failed';job.reason=String(item.error?.message||'即梦拒绝了本次生成，请检查分镜后重新获取报价。').slice(0,300);await store(file,job)
        }else if(!item||item.error||!/^accepted$/i.test(item.state))throw fail('即梦未确认样片已受理，请按原任务编号核对。',502)
      }
      return {taskId:id,status:job.state,reason:job.reason}
    }
    if(['preparing','quoted'].includes(job.state))return {taskId:id,status:job.state,credits:job.credits}
    if(!job.resource&&job.state!=='failed'){
      let op
      try{op=await run(['operation','status',id,...project])}
      catch(err){
        if(![40012,20089].includes(err.providerCode))throw err
        op={state:'unknown'}
      }
      const ready=op.resources?.find(r=>uuid(r.resourceId)&&/^(success|succeeded|completed|ready)$/i.test(r.state))
      if(ready){job.resource=ready.resourceId;job.state='done';await store(file,job)}
      else if(/^(failed|rejected|cancelled|canceled)$/i.test(op.state)||op.resources?.some(r=>/^failed$/i.test(r.state))){
        job.reason=String(op.submissionError?.message||op.resources?.find(r=>r.message)?.message||'请查看即梦画布任务记录。').slice(0,300)
        job.state='failed';await store(file,job)
      }else if(op.state==='awaiting_confirmation'&&op.submission?.resubmittable===true){
        job.state='quoted';await store(file,job)
      }else if(/^(unknown|awaiting_confirmation)$/i.test(op.state)||op.submissionOutcome==='unknown'){
        job.state='unknown';await store(file,job)
      }else if(job.state==='unknown'){
        job.state='submitted';await store(file,job)
      }
    }
    if(action==='sampleStatus')return {taskId:id,status:job.state,credits:job.credits,reason:job.reason}
    if(!job.resource)throw fail('样片尚未生成完成。',409)
    const area=await tempArea(),path=join(area.dir,'sample.mp4')
    try{
      await run(['resource','download',job.resource,...project,'--output',path])
      if(!(await stat(path)).size)throw fail('即梦未返回样片文件。',502)
      return {path,contentType:'video/mp4',cleanup:area.cleanup}
    }catch(err){await area.cleanup();throw err}
  }
  return body=>{const next=tail.then(()=>handle(body));tail=next.catch(()=>{});return next}
}
