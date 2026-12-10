import {existsSync, readFileSync, readdirSync, writeFileSync, renameSync, createWriteStream, statSync} from 'node:fs'
import {open, rm} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {hash, prepareModelViews, readJson, writeJson} from './studio.mjs'
import {readGlb, analyzeMesh, meshIssues} from './mesh.mjs'
import {problem} from './cli.mjs'
import {modelPhoto} from './model-photo.mjs'
import {validWorkspace,verifyBailian,libtvPublicImage,bailianTempUpload,submitBailian,pollBailian,bailianModels,bailianModelMissing,markBailianModelMissing} from './bailian.mjs'

const base = 'https://openapi.tripo3d.com/v3'
const localKey = process.env.FORMA_LOCAL_DIR ? join(process.env.FORMA_LOCAL_DIR,'tripo-key.txt') : fileURLToPath(new URL('../.local/tripo-key.txt',import.meta.url))
const stateFile = dir => join(dir,'tripo.json')
const resultFile = dir => join(dir,'model.glb')
const active = new Map()
const timers = new Map()
function visible(dir,{status,progress,error,taskId}) {
  const result={status,progress,error}
  if(status==='done')result.revision=hash(taskId||dir)
  if((status==='failed'||status==='uncertain') && existsSync(resultFile(dir)))result.hasSavedModel=true
  return result
}

// 模型检查（本机几何分析，见 mesh.mjs）：结果按模型文件的大小和修改时间缓存在 model-check.json，换了模型自动重算
const checkFile = dir => join(dir,'model-check.json')
export function modelCheck(dir,source) {
  const file=resultFile(dir)
  if (!existsSync(file)) return undefined
  const stat=statSync(file), key=stat.size+':'+Math.round(stat.mtimeMs)
  let saved=readJson(checkFile(dir),{})
  if (saved.v!==1 || saved.key!==key) {
    try {saved={v:1,key,report:analyzeMesh(readGlb(file))}}
    catch (err) {saved={v:1,key,error:err.message}}
    writeJson(checkFile(dir),saved)
  }
  if (!saved.report) return {error:saved.error}
  const openRing=(source?.spec?.choices?.type||[]).includes('开口戒')
  return {report:saved.report,issues:meshIssues(saved.report,{openRing})}
}

export function originalDesign(project,id) {
  const item = project?.items.find(i => i.id === id && i.status === 'done' && !i.deletePending)
  const source = item?.kind === 'board' ? project.items.find(i => i.id === item.source) : item
  if (source?.kind !== 'design' || source.status !== 'done' || source.deletePending || !source.file)
    throw problem('找不到这张提案对应的原始款式图。请重新选择款式。',404)
  return source
}
// 建模服务：Tripo 国内站（原生）或阿里云百炼上的 Tripo（provider='bailian'）。两家的密钥各存一份，model-provider.json 记当前用哪家
// 密钥只做形状检查（12–512 个可见 ASCII 字符、不含空白和引号），真假交给服务方验证：
// 百炼的业务空间密钥形如 sk-ws-H.XXXX.XXXX.<签名>，带点号，以前按 [\w-] 检查会被误拒
const KEY_SHAPE = /^[!#-&(-~]{12,512}$/
const providerFile = lib => join(lib.dir,'model-provider.json')
const bailianKeyFile = lib => join(lib.dir,'bailian-key.txt')
export function modelProvider(lib) {
  const saved=readJson(providerFile(lib),{})
  return {provider:saved.provider==='bailian'?'bailian':'tripo',workspace:typeof saved.workspace==='string'?saved.workspace:''}
}
// 只认在「模型设置」里明确保存的百炼密钥：不读环境变量 DASHSCOPE_API_KEY（宿主或终端里的那把可能另有用途，不能悄悄拿来计费）
function bailianKey(lib) {
  return (existsSync(bailianKeyFile(lib)) ? readFileSync(bailianKeyFile(lib),'utf8') : '').trim()
}
const bailianPollMs = Number(process.env.FORMA_BAILIAN_POLL_MS) || 10000
export function modelProviderState(lib) {
  const {provider,workspace}=modelProvider(lib)
  return {active:provider,workspace,tripo:Boolean(storedCredential(lib)),bailian:Boolean(bailianKey(lib))}
}
function storedCredential(lib) {
  const personal = join(lib.dir,'tripo-key.txt')
  return (existsSync(personal) ? readFileSync(personal,'utf8') : process.env.TRIPO_API_KEY ||
    (existsSync(localKey) ? readFileSync(localKey,'utf8') : '')).trim()
}
export function hasTripoKey(lib) {return modelProvider(lib).provider==='bailian' ? Boolean(bailianKey(lib)) : Boolean(storedCredential(lib))}
export function revealPersonalTripoKey(lib,provider='tripo') {
  const file=provider==='bailian' ? bailianKeyFile(lib) : join(lib.dir,'tripo-key.txt')
  if (!existsSync(file)) throw problem('当前使用本机服务配置的密钥。输入并保存个人密钥后即可查看。',404)
  return readFileSync(file,'utf8').trim()
}
function bailianCredential(lib,workspace=modelProvider(lib).workspace) {
  const key=bailianKey(lib)
  if (!key) throw problem('请先在「模型设置 → 3D 建模服务」中配置阿里云百炼 API Key。',401)
  return {key,workspace}
}
function activeCredential(lib) {
  const {provider}=modelProvider(lib)
  return provider==='bailian' ? {provider,...bailianCredential(lib)} : {provider,key:credential(lib)}
}
function credential(lib) {
  const key = storedCredential(lib)
  if (!key) throw problem('请先在「模型设置 → 3D 建模服务」中配置 Tripo 国内站 API Key。',401)
  return key
}
async function request(key,path,options={}) {
  let res
  try {
    res = await fetch(base + path,{...options,redirect:'error',signal:AbortSignal.timeout(60000),
      headers:{...options.headers,Authorization:'Bearer ' + key}})
  } catch { throw problem('暂时无法连接 Tripo 国内站，请稍后重试。',503) }
  const payload = await res.json().catch(() => null)
  if (res.ok && payload?.code==null) throw problem('Tripo 未返回可识别的回执。',502)
  if (!res.ok || payload?.code !== 0) {
    const message = {401:'Tripo 国内站密钥无效，请更新密钥。',403:'Tripo 账户没有此操作权限。',402:'Tripo 账户额度不足。',429:'Tripo 请求较多，请稍后再试。'}[res.status]
    throw Object.assign(problem(message || 'Tripo 请求失败' + (payload?.code ? '（'+payload.code+'）' : '')+'。',res.ok ? 422 : res.status),
      {code:payload?.code,detail:String(payload?.message || '').slice(0,300)})
  }
  return payload.data
}
function writePrivate(file,text) {
  const temp=file+'.'+randomUUID()
  writeFileSync(temp,text,{mode:0o600})
  renameSync(temp,file)
}
export async function configureTripo(lib,value,useSaved=false,{provider='tripo',workspace}={}) {
  if (provider==='bailian') {
    const space=validWorkspace(workspace)
    if (useSaved) await verifyBailian(bailianCredential(lib,space))
    else {
      const key = typeof value === 'string' ? value.trim() : ''
      if (!KEY_SHAPE.test(key)) throw problem('请输入完整的阿里云百炼 API Key。')
      await verifyBailian({key,workspace:space})
      writePrivate(bailianKeyFile(lib),key)
    }
    writeJson(providerFile(lib),{provider:'bailian',workspace:space})
    return
  }
  if (provider!=='tripo') throw problem('建模服务无效。')
  if (useSaved) {
    await request(credential(lib),'/account/balance')
  } else {
    const key = typeof value === 'string' ? value.trim() : ''
    if (!KEY_SHAPE.test(key)) throw problem('请输入完整的 Tripo 国内站 API Key。')
    await request(key,'/account/balance')
    writePrivate(join(lib.dir,'tripo-key.txt'),key)
  }
  if (existsSync(providerFile(lib))) writeJson(providerFile(lib),{...modelProvider(lib),provider:'tripo'})
}
async function download(dir,url) {
  if (!url || new URL(url).protocol !== 'https:') throw problem('Tripo 暂未返回模型文件。',502)
  const res = await fetch(url,{signal:AbortSignal.timeout(180000)})
  if (!res.ok || !res.body) throw problem('暂时无法下载模型文件。',502)
  const temp = resultFile(dir)+'.'+randomUUID()
  try {
    await pipeline(Readable.fromWeb(res.body),createWriteStream(temp,{flags:'wx',mode:0o600}))
    const file = await open(temp,'r')
    try {
      const header = Buffer.alloc(12)
      await file.read(header,0,12,0)
      if (header.toString('ascii',0,4)!=='glTF' || header.readUInt32LE(4)!==2 || header.readUInt32LE(8)!==(await file.stat()).size)
        throw problem('模型文件不完整。',502)
    } finally {await file.close()}
    renameSync(temp,resultFile(dir))
  } finally {await rm(temp,{force:true})}
}
function save(dir,record) {writeJson(stateFile(dir),record);return visible(dir,record)}
function schedule(lib,dir,delay=3500) {
  if (timers.has(dir)) return
  const timer=setTimeout(() => {
    timers.delete(dir)
    if (!existsSync(stateFile(dir))) return
    void sync(lib,dir).catch(() => schedule(lib,dir,15000))
  },delay)
  timer.unref()
  timers.set(dir,timer)
}
/** 百炼任务没有进度值：排队记 3%，生成中按已用时间估到最多 95%（通常 1–3 分钟） */
async function pollBailianTask(lib,dir,record) {
  const task=await pollBailian(bailianCredential(lib,record.workspace||''),record.taskId)
  delete record.error
  if (task.status==='success') {
    record.status='downloading'
    save(dir,record)
    await download(dir,task.url)
    record.status='done';record.progress=100
  } else if (task.status==='failed') {
    record.status='failed';record.error=task.error
  } else {
    const elapsed=(Date.now()-(record.submittedAt||Date.now()))/1000
    record.status=task.status
    record.progress=task.status==='queued'?3:Math.min(95,Math.round(10+elapsed/180*85))
    schedule(lib,dir,bailianPollMs)
  }
}
async function poll(lib,dir,record) {
  if (record.provider==='bailian') {
    try {await pollBailianTask(lib,dir,record)} catch (err) {
      record.error=err.status?err.message:'模型同步中断，正在重连。'
      schedule(lib,dir,15000)
    }
    return save(dir,record)
  }
  try {
    const task = await request(credential(lib),'/tasks/'+encodeURIComponent(record.taskId))
    delete record.error
    if (Number.isFinite(task.progress)) record.progress=Math.max(0,Math.min(100,task.progress))
    if (task.status==='success' && !task.files_expired) {
      record.status='downloading'
      save(dir,record)
      await download(dir,task.output?.model_url)
      record.status='done';record.progress=100
    } else if (task.files_expired || ['failed','banned','expired','cancelled','canceled'].includes(task.status)) {
      record.status='failed'
      record.error=task.files_expired?'Tripo 模型文件已过期。':'Tripo 任务已终止（'+task.status+'）。'
    } else {
      record.status=['queued','pending','submitted'].includes(task.status)?'queued':'running'
      schedule(lib,dir)
    }
  } catch (err) {
    if (err.status===404 && record.status!=='downloading') {
      record.status='failed';record.error='Tripo 已找不到这项任务。'
    } else {
      record.error=err.status?err.message:'模型同步中断，正在重连。'
      schedule(lib,dir,15000)
    }
  }
  return save(dir,record)
}
async function sync(lib,dir) {
  if (active.has(dir)) return active.get(dir)
  const record=readJson(stateFile(dir),{})
  if (!record.taskId || !['queued','running','downloading'].includes(record.status)) return visible(dir,record)
  const work=poll(lib,dir,record)
  active.set(dir,work)
  try {return await work} finally {active.delete(dir)}
}
export function modelStatus(lib,project,id) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id)
  const record=readJson(stateFile(dir),{status:'idle'})
  if (!active.has(dir)) {
    if (['preparing','uploading'].includes(record.status)) return save(dir,{...record,status:'failed',error:'上次准备模型参考图时中断，请重试以继续。'})
    if (record.status==='submitting') return save(dir,{...record,status:'uncertain',error:'提交回执中断。请在'+(record.provider==='bailian'?'阿里云百炼':' Tripo ')+'核对是否已创建任务。'})
    if (record.taskId && ['queued','running','downloading'].includes(record.status)) schedule(lib,dir,50)
  }
  const result=visible(dir,record)
  if (result.status==='done' || result.hasSavedModel) result.check=modelCheck(dir,source)
  return result
}
async function uploadPhoto(key,{bytes,mime},name) {
  const body=new FormData()
  body.append('file',new Blob([bytes],{type:mime}),name+'.'+mime.split('/')[1])
  const result=await request(key,'/files',{method:'POST',body})
  if (typeof result?.file_token!=='string' || !result.file_token) throw problem('Tripo 未返回参考图的上传凭据。',502)
  return result.file_token
}
/** 百炼只收图片地址：LibTV 原图能公开读取就直接用，否则转成 JPEG / PNG 传到百炼临时存储 */
async function bailianImage(cred,project,node,file,mime,name,env,model) {
  if (['image/png','image/jpeg'].includes(mime)) {
    const direct=await libtvPublicImage(project.canvas,node,env)
    if (direct) return direct
  }
  return bailianTempUpload(cred,await modelPhoto(file,mime),name,model)
}
// Tripo 官方：最新 H3.5（v3.5-20261108，公开预览）。多视图接口的文档对 H3.5 前后不一，
// 若 Tripo 以参数错误拒收（不建任务、不计费），改用 H3.1 再提交一次
export const TRIPO_MODELS=['v3.5-20261108','v3.1-20260211']
const tripoParamRejected=err=>err?.status===400 || err?.status===422 || [1004,2001,2002].includes(Number(err?.code))
async function submitToBailian(lib,project,dir,source,cred,env,attempt) {
  let submitting=false
  try {
    const views=await prepareModelViews(project,source,join(dir,'model-inputs',attempt),env)
    save(dir,{attempt,status:'uploading',provider:'bailian'})
    let taskId,model
    for (const candidate of bailianModels()) {
      // 临时存储的文件按模型发放，换模型时重新上传（LibTV 公开原图不受影响）
      const front=await bailianImage(cred,project,views.front.node,views.front.path,views.front.mime,'front',env,candidate)
      const left=await bailianImage(cred,project,views.side.node,views.side.path,views.side.mime,'side',env,candidate)
      save(dir,{attempt,status:'submitting',provider:'bailian'})
      submitting=true
      try {taskId=await submitBailian(cred,front,left,candidate);model=candidate;break}
      catch (err) {
        if (!bailianModelMissing(err) || candidate===bailianModels().at(-1)) throw err
        markBailianModelMissing(candidate)
        submitting=false
      }
    }
    const result=save(dir,{taskId,model,status:'queued',progress:3,provider:'bailian',workspace:cred.workspace,submittedAt:Date.now()})
    schedule(lib,dir,bailianPollMs)
    return result
  } catch (err) {
    const uncertain=submitting && (!err.status || err.status>=500)
    return save(dir,{attempt,provider:'bailian',status:uncertain?'uncertain':'failed',
      error:uncertain?'提交回执中断。请在阿里云百炼核对任务后再决定是否重新提交。':err.message})
  }
}
async function submit(lib,project,dir,source,key,env,attempt) {
  let submitting=false
  try {
    const views=await prepareModelViews(project,source,join(dir,'model-inputs',attempt),env)
    const frontPhoto=await modelPhoto(views.front.path,views.front.mime)
    const sidePhoto=await modelPhoto(views.side.path,views.side.mime)
    save(dir,{attempt,status:'uploading'})
    const front=await uploadPhoto(key,frontPhoto,'front')
    const left=await uploadPhoto(key,sidePhoto,'side')
    save(dir,{attempt,status:'submitting'})
    submitting=true
    let task,model
    for (const candidate of TRIPO_MODELS) {
      try {
        task=await request(key,'/generation/multiview-to-model',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({inputs:[{front},{left}],model:candidate,orientation:'align_image',texture:true,pbr:true,texture_quality:'standard',
            // 去掉参考图里拍进去的光影（delight 只有贴图模型 v3.5-20260815 认）：款式图多为深色背景下的镜面金属，
            // 不去光影时 Tripo 把暗反射烤进基础色，模型在预览里发黑
            texture_version:'v3.5-20260815',delight:true})})
        model=candidate
        break
      } catch (err) {
        if (!tripoParamRejected(err) || candidate===TRIPO_MODELS.at(-1)) throw err
      }
    }
    if (typeof task?.task_id!=='string' || !task.task_id) throw problem('Tripo 未返回任务编号。',502)
    const result=save(dir,{taskId:task.task_id,model,status:'queued'})
    schedule(lib,dir,500)
    return result
  } catch (err) {
    const uncertain=submitting && (!err.status || err.status>=500)
    return save(dir,{attempt,status:uncertain?'uncertain':'failed',
      error:uncertain?'提交回执中断。请在 Tripo 核对任务后再决定是否重新提交。':err.message})
  }
}
export async function startModel(lib,project,id,{env,retryUncertain=false,regenerateFrom}={}) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id)
  const previous=modelStatus(lib,project,id)
  if (active.has(dir)) return previous
  if (regenerateFrom!==undefined) {
    // Only replace the completed result the user actually viewed. A replay or
    // an older tab cannot submit another paid task after the replacement finishes.
    if (previous.status!=='done' || previous.revision!==regenerateFrom) return previous
  } else if (!['idle','failed'].includes(previous.status) && !(retryUncertain && previous.status==='uncertain')) return previous
  const cred=activeCredential(lib)
  if (!source.node || !project.canvas) throw problem('缺少可引用的 LibTV 款式原图。',409)
  const attempt=(previous.status!=='done' && readJson(stateFile(dir),{}).attempt) || randomUUID()
  const state=save(dir,{attempt,status:'preparing'})
  const work=cred.provider==='bailian' ? submitToBailian(lib,project,dir,source,cred,env,attempt) : submit(lib,project,dir,source,cred.key,env,attempt)
  active.set(dir,work)
  // The browser can poll preparation immediately, even when LibTV takes minutes.
  void work.finally(()=>active.delete(dir)).catch(()=>{})
  return state
}
export function modelPath(lib,project,id) {
  const source=originalDesign(project,id), file=resultFile(join(lib.dir,source.id))
  if (!existsSync(file)) throw problem('模型尚未就绪。',404)
  return file
}
export function savedModelIds(lib,project) {
  return project.items.filter(i=>i.kind==='design' && i.status==='done' && !i.deletePending &&
    existsSync(resultFile(join(lib.dir,i.id)))).map(i=>i.id)
}
export function checkModelDeletion(lib,item) {
  if (item?.kind!=='design') return
  const dir=join(lib.dir,item.id)
  if (active.has(dir) || ['queued','running','downloading'].includes(readJson(stateFile(dir),{}).status))
    throw problem('这款戒指的模型正在生成或同步，请完成后再删除。',409)
}
export function resumeModels(data) {
  const accounts=join(data,'accounts')
  if (!existsSync(accounts)) return
  for (const entry of readdirSync(accounts,{withFileTypes:true})) {
    if (!entry.isDirectory()) continue
    const lib={dir:join(accounts,entry.name)}
    for (const project of readJson(join(lib.dir,'projects.json'),[])) {
      for (const item of project.items) {
        if (item.kind!=='design' || item.status!=='done' || item.deletePending) continue
        const dir=join(lib.dir,item.id), record=readJson(stateFile(dir),{})
        if (record.taskId && ['queued','running','downloading'].includes(record.status)) schedule(lib,dir)
      }
    }
  }
}
