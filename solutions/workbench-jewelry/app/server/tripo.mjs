import {existsSync, readFileSync, readdirSync, writeFileSync, renameSync, createWriteStream, statSync} from 'node:fs'
import {open, rm} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {hash, prepareModelViews, readJson, writeJson} from './studio.mjs'
import {readGlb, analyzeMesh, meshIssues} from './mesh.mjs'
import {shrinkFromSample, lossFromSample, productionEstimate, lossSettings, stoneList, metalOf, ringSize, STONE_SIZES, roundDiameter} from '../dist/production.mjs'
import {castingSolid} from './solid.mjs'
import {buildRing, stepFile, tessellate, unionVolume, seatVolume, PARAMETRIC_TYPES, BAND_PROFILES} from './parametric.mjs'
import {infoRows} from '../dist/catalog.mjs'
import {orientToMillimetres, writeStl, writeObj, threeViewSvg, writeText} from './export.mjs'
import {mkdirSync, copyFileSync, rmSync} from 'node:fs'
import {problem} from './cli.mjs'
import {modelPhoto} from './model-photo.mjs'
import {validWorkspace,verifyBailian,libtvPublicImage,bailianTempUpload,submitBailian,pollBailian,bailianModels,bailianModelMissing,markBailianModelMissing} from './bailian.mjs'

const base = 'https://openapi.tripo3d.com/v3'
const localKey = process.env.FORMA_LOCAL_DIR ? join(process.env.FORMA_LOCAL_DIR,'tripo-key.txt') : fileURLToPath(new URL('../.local/tripo-key.txt',import.meta.url))
const stateFile = dir => join(dir,'tripo.json')
const resultFile = dir => join(dir,'model.glb')
const active = new Map()
const timers = new Map()
function visible(dir,{status,progress,error,taskId,restored}) {
  const result={status,progress,error}
  if(status==='done')result.revision=hash((taskId||dir)+(restored?':'+restored:''))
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
  // 按圈号内径换算成毫米，估体积和金重（损耗设置按账号存在 production-settings.json）
  const production=productionEstimate(saved.report,source?.spec,readJson(join(dir,'..','production-settings.json'),{}))
  return {report:saved.report,issues:meshIssues(saved.report,{openRing}),production}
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
    keepHistory(dir)
    renameSync(temp,resultFile(dir))
  } finally {await rm(temp,{force:true})}
}
// 旧模型不直接覆盖：新模型保存前把上一版挪进 model-history/，留最近 3 版，修补或重建得更差时可以恢复
const HISTORY_KEEP=3
const historyDir = dir => join(dir,'model-history')
function modelHistory(dir) {
  if (!existsSync(historyDir(dir))) return []
  return readdirSync(historyDir(dir)).filter(name=>/^\d+\.glb$/.test(name)).map(name=>Number(name.slice(0,-4))).sort((a,b)=>b-a)
}
function keepHistory(dir) {
  if (!existsSync(resultFile(dir))) return
  mkdirSync(historyDir(dir),{recursive:true})
  renameSync(resultFile(dir),join(historyDir(dir),Math.round(statSync(resultFile(dir)).mtimeMs)+'.glb'))
  for (const old of modelHistory(dir).slice(HISTORY_KEEP)) rmSync(join(historyDir(dir),old+'.glb'),{force:true})
}
/** 恢复某一版旧模型：当前模型换进历史，选中的那版成为当前模型 */
export function restoreModel(lib,project,id,version) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id)
  if (active.has(dir)) throw problem('模型正在生成，完成后再恢复旧版本。',409)
  const record=readJson(stateFile(dir),{status:'idle'})
  const file=join(historyDir(dir),Number(version)+'.glb')
  if (!modelHistory(dir).includes(Number(version)) || !existsSync(file)) throw problem('找不到这一版模型。',404)
  const temp=file+'.restoring'
  renameSync(file,temp)
  keepHistory(dir)
  renameSync(temp,resultFile(dir))
  return save(dir,{...record,status:'done',progress:100,restored:Number(version),error:undefined})
}
/** 最近一次建模用的参考图：{front,side} 各为 {path,mime}（没有就缺省） */
export function modelViews(lib,project,id) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id), inputs=join(dir,'model-inputs')
  let attempt=readJson(stateFile(dir),{}).attempt
  if ((!attempt || !existsSync(join(inputs,attempt))) && existsSync(inputs))
    attempt=readdirSync(inputs).map(name=>({name,at:statSync(join(inputs,name)).mtimeMs})).sort((a,b)=>b.at-a.at)[0]?.name
  const out={}
  if (!attempt) return out
  for (const [name,sub] of [['front','front'],['side','.']]) {
    const record=readJson(join(inputs,attempt,sub,'view.json'),{})
    if (record.file && existsSync(join(inputs,attempt,sub,record.file))) out[name]={path:join(inputs,attempt,sub,record.file),mime:record.mime,dir:join(inputs,attempt,sub)}
  }
  return out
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
  if (result.status==='done' || result.hasSavedModel) {
    result.check=modelCheck(dir,source)
    result.history=modelHistory(dir)
    result.review=productionReview(dir,result.revision)
    result.settings=productionSettings(lib)
    result.stones=stoneList(source.spec,readJson(settingsFile(lib),{}))
    result.views=Object.keys(modelViews(lib,project,id))
  }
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
    const result=save(dir,{attempt,taskId,model,status:'queued',progress:3,provider:'bailian',workspace:cred.workspace,submittedAt:Date.now()})
    schedule(lib,dir,bailianPollMs)
    return result
  } catch (err) {
    const uncertain=submitting && (!err.status || err.status>=500)
    return save(dir,{attempt,provider:'bailian',status:uncertain?'uncertain':'failed',
      error:uncertain?'提交回执中断。请在阿里云百炼核对任务后再决定是否重新提交。':err.message})
  }
}
async function submit(lib,project,dir,source,key,env,attempt,quality) {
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
            texture_version:'v3.5-20260815',delight:true,
            // 高精度几何（Tripo 的 Ultra 档，多 15 credits）：镶爪、花纹等细小部件更规整
            ...(quality==='detailed'?{geometry_quality:'detailed'}:{})})})
        model=candidate
        break
      } catch (err) {
        if (!tripoParamRejected(err) || candidate===TRIPO_MODELS.at(-1)) throw err
      }
    }
    if (typeof task?.task_id!=='string' || !task.task_id) throw problem('Tripo 未返回任务编号。',502)
    const result=save(dir,{attempt,taskId:task.task_id,model,quality,status:'queued'})
    schedule(lib,dir,500)
    return result
  } catch (err) {
    const uncertain=submitting && (!err.status || err.status>=500)
    return save(dir,{attempt,status:uncertain?'uncertain':'failed',
      error:uncertain?'提交回执中断。请在 Tripo 核对任务后再决定是否重新提交。':err.message})
  }
}
/**
 * reuse：重新生成时沿用上一次的参考图，不再花 LibTV 额度重画——'both' 两张都沿用（只让 Tripo 重建一次），
 * 'front' 沿用正视图只重画侧视图，'side' 沿用侧视图只重画正视图；不传则两张都重画。
 * quality：'detailed' 用 Tripo 的高精度几何（仅官方 Tripo）。
 */
export async function startModel(lib,project,id,{env,retryUncertain=false,regenerateFrom,reuse,quality}={}) {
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
  const kept=['both','front','side'].includes(reuse) && previous.status==='done' ? modelViews(lib,project,id) : null
  const attempt=(previous.status!=='done' && readJson(stateFile(dir),{}).attempt) || randomUUID()
  if (kept) for (const [name,sub] of [['front','front'],['side','.']]) {
    if ((reuse!=='both' && reuse!==name) || !kept[name]) continue
    // 把上一次的这张参考图（记录和文件）放进新一次尝试的目录，准备参考图时发现已有就不会重画
    const target=join(dir,'model-inputs',attempt,sub)
    mkdirSync(target,{recursive:true})
    copyFileSync(join(kept[name].dir,'view.json'),join(target,'view.json'))
    copyFileSync(kept[name].path,join(target,readJson(join(kept[name].dir,'view.json'),{}).file))
  }
  const state=save(dir,{attempt,status:'preparing'})
  const work=cred.provider==='bailian' ? submitToBailian(lib,project,dir,source,cred,env,attempt) : submit(lib,project,dir,source,cred.key,env,attempt,quality==='detailed'?'detailed':undefined)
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
// 损耗设置：按账号存一份（铸造收缩、各类金属的加工损耗率、配石备用率），见 production.mjs
const settingsFile = lib => join(lib.dir,'production-settings.json')
export const productionSettings = lib => lossSettings(readJson(settingsFile(lib),{}))
export function saveProductionSettings(lib,input={}) {
  const check=(value,max,name)=>{const n=Number(value);if(!Number.isFinite(n) || n<0 || n>max) throw problem(name+'请填 0–'+max+' 之间的数字。',400);return Math.round(n*100)/100}
  const next={shrink:check(input.shrink,10,'铸造收缩补偿'),stoneSpare:check(input.stoneSpare,100,'配石备用率'),loss:{}}
  for (const kind of Object.keys(productionSettings(lib).loss)) next.loss[kind]=check(input.loss?.[kind],50,kind+'损耗率')
  // 校准记录只在数值没被手改时保留
  const before=readJson(settingsFile(lib),{}), kept={loss:{}}
  if (before.calibration?.shrink && before.shrink===next.shrink) kept.shrink=before.calibration.shrink
  for (const kind of Object.keys(next.loss)) if (before.calibration?.loss?.[kind] && before.loss?.[kind]===next.loss[kind]) kept.loss[kind]=before.calibration.loss[kind]
  next.calibration=kept
  writeJson(settingsFile(lib),next)
  return productionSettings(lib)
}
/** 工厂校准：用实测数据算出收缩或损耗并保存，记下依据。input = {kind:'shrink',model,cast} 或 {kind:'loss',metal,issued,finished,recovered} */
export function calibrateProduction(lib,input={}) {
  const current=productionSettings(lib), saved=readJson(settingsFile(lib),{})
  const next={shrink:current.shrink,stoneSpare:current.stoneSpare,loss:{...current.loss},calibration:{shrink:saved.calibration?.shrink,loss:{...(saved.calibration?.loss||{})}}}
  const at=new Date().toISOString()
  try {
    if (input.kind==='shrink') {
      next.shrink=shrinkFromSample(input.model,input.cast)
      next.calibration.shrink={at,model:Number(input.model),cast:Number(input.cast)}
    } else if (input.kind==='loss') {
      if (!(input.metal in current.loss)) throw Error('请选择金属类别。')
      next.loss[input.metal]=lossFromSample(input.issued,input.finished,input.recovered)
      next.calibration.loss[input.metal]={at,issued:Number(input.issued),finished:Number(input.finished),recovered:Number(input.recovered)||0}
    } else throw Error('不支持的校准项。')
  } catch (error) {throw problem(error.message,400)}
  writeJson(settingsFile(lib),next)
  return productionSettings(lib)
}
// 审核记录：每款一份（production.json）。状态 draft 草稿 → reviewed 设计师已审核 → approved 工厂已确认；
// 记下审核时的模型版本，之后模型换了（重新生成、恢复旧版）就标记「模型已变更，需重新审核」。每次导出也记一笔。
const REVIEW={draft:'草稿（未审核）',reviewed:'设计师已审核',approved:'工厂已确认'}
const reviewFile = dir => join(dir,'production.json')
function productionReview(dir,revision) {
  const saved=readJson(reviewFile(dir),{status:'draft',log:[]})
  const stale=saved.status!=='draft' && saved.revision!==revision
  return {status:saved.status,label:REVIEW[saved.status]+(stale?'（之后模型已变更，需重新审核）':''),stale,log:(saved.log||[]).slice(-20)}
}
function logReview(dir,entry,patch={}) {
  const saved=readJson(reviewFile(dir),{status:'draft',log:[]})
  writeJson(reviewFile(dir),{...saved,...patch,log:[...(saved.log||[]),{at:Date.now(),...entry}].slice(-200)})
}
export function setReview(lib,project,id,{status,by,note}={}) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id)
  if (!REVIEW[status]) throw problem('审核状态无效。',400)
  const current=modelStatus(lib,project,id)
  if (current.status!=='done') throw problem('模型生成完成后才能审核。',409)
  if (status!=='draft' && current.check?.issues?.length) throw problem('模型检查还有问题（'+current.check.issues.map(i=>i.text).join(' ')+'），先修补或重新生成再审核。',409)
  const clean=text=>String(text||'').trim().slice(0,200)
  logReview(dir,{action:REVIEW[status],by:clean(by),note:clean(note),revision:current.revision},{status,revision:current.revision})
  return modelStatus(lib,project,id)
}

/**
 * 导出生产文件到 target 文件夹：按圈号换算成毫米的 STL、OBJ，按铸造收缩放大的 STL，带标注的三视图，数据清单。
 * 返回 {files, issues, production}；模型里找不到戒孔（定不了尺寸）时报错。
 */
export function exportProduction(lib,project,id,target) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id), file=modelPath(lib,project,id)
  const check=modelCheck(dir,source)
  if (!check?.production) throw problem(check?.error || '模型里找不到戒孔，没法按圈号定尺寸。可重新生成模型后再导出。',422)
  const {report,issues,production:p}=check
  const mesh=readGlb(file)
  const stem=(source.title||'戒指').replace(/[\\/:*?"<>|]/g,' ').trim()+' · 港度'+p.ring.size+'号'
  mkdirSync(target,{recursive:true})
  const sized=orientToMillimetres(mesh,report,p.scale)
  const files=[stem+'.stl',stem+'.obj',stem+' · 铸造放大'+p.shrink+'%.stl',stem+' · 三视图.svg',stem+' · 生产数据.txt',stem+' · 工艺单.html']
  const stones=stoneList(source.spec,readJson(settingsFile(lib),{}))
  const stoneText=stone=>stone.role+'：'+stone.name+(stone.cut?'，'+stone.cut:'')+(stone.carat?'，'+stone.carat+' 克拉':'')+(stone.diameter?'（直径约 '+stone.diameter+' mm）':'')+'，'+(stone.count?stone.count+' 颗':'颗数待定')+'。'+stone.note
  const status=modelStatus(lib,project,id), review=productionReview(dir,status.revision)
  writeStl(join(target,files[0]),sized,'ring HK'+p.ring.size)
  writeObj(join(target,files[1]),sized,'ring HK'+p.ring.size)
  writeStl(join(target,files[2]),orientToMillimetres(mesh,report,p.castScale),'ring HK'+p.ring.size+' cast +'+p.shrink+'%')
  const rows=[['圈号','港度 '+p.ring.size+' 号，内径 '+p.ring.diameter+' mm'+(p.ring.assumed?'（未选，按默认）':'')],
    ['外形','高 '+p.size.height+' × 宽 '+p.size.across+' × 厚 '+p.size.width+' mm'],
    ['戒臂','宽 '+p.band.width+' mm，厚 '+p.band.thickness+' mm（最薄 '+p.band.minThickness+' mm）'],
    ['体积',p.volume+' mm³'+(p.reliable?'':'（模型不封闭或不是一整块，数值不可靠）')]]
  if (p.metal) rows.push(['材质',p.metal.name+(p.metal.assumed?'（按构想）':'')+'，密度 '+p.metal.density+' g/cm³'],
    ['净重','约 '+p.metal.net+' g'],['含损耗用金','约 '+p.metal.gross+' g（损耗 '+p.metal.lossRate+'%），折纯约 '+p.metal.pure+' g'])
  rows.push(['铸造放大','收缩补偿 '+p.shrink+'%'])
  const svg=threeViewSvg(sized,{title:source.title||'戒指',rows,hole:p.ring.diameter,band:p.band})
  writeText(join(target,files[3]),svg)
  writeText(join(target,files[4]),[source.title||'戒指','',...rows.map(([k,v])=>k+'：'+v),'',
    '模型检查：'+(issues.length?issues.map(i=>i.text).join(' '):'通过（一整块、戒圈闭合、表面封闭）'),
    '审核状态：'+review.label,'',
    '石头清单',...(stones.length?stones.map(stone=>'- '+stoneText(stone)):['- 无宝石']),'',
    '文件说明','- '+files[0]+'：设计尺寸的网格（毫米），可导入 Rhino / MatrixGold / JewelCAD 作参考',
    '- '+files[1]+'：同上，OBJ 格式','- '+files[2]+'：按铸造收缩放大后的网格，用于打印蜡模',
    '- '+files[3]+'：带尺寸标注的三视图，用浏览器打开可打印','- '+files[5]+'：工艺单（款式参数、尺寸、用料、石头清单、审核记录、三视图），用浏览器打开可打印','',
    '坐标：原点在戒孔中心，X 沿戒孔方向，Z 朝戒头，单位毫米。',
    '注意：体积和金重含宝石部分，带石款偏重；损耗和收缩比例'+(p.lossCustom?'按已保存的设置':'是默认值，请按工厂实际调整')+'；金属密度为参考值。',
    '这些文件由 AI 模型换算得到，供打样和 CAD 建模参考，不是可直接开模的生产图纸。'].join('\n'))
  // 工艺单：一页可打印的 HTML
  const esc=text=>String(text??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))
  const table=list=>'<table>'+list.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</table>'
  const time=at=>new Date(at).toLocaleString('zh-CN',{hour12:false})
  writeText(join(target,files[5]),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${esc(source.title||'戒指')} · 工艺单</title>
<style>body{font:14px/1.6 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#222;max-width:960px;margin:24px auto;padding:0 20px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 6px;border-bottom:1px solid #ccc;padding-bottom:4px}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:5px 9px;text-align:left;vertical-align:top}th{width:130px;background:#f5f5f5;font-weight:600}
.status{display:inline-block;padding:2px 10px;border:1px solid #999;border-radius:4px}.warn{color:#b45309}.sign td{height:46px}svg{max-width:100%;height:auto}small{color:#666}
@media print{body{margin:0}}</style>
<h1>${esc(source.title||'戒指')} · 工艺单</h1>
<p><span class="status">${esc(review.label)}</span> <small>导出时间 ${esc(time(Date.now()))} · 模型版本 ${esc(String(status.revision||'').slice(0,8))}</small></p>
<h2>款式参数</h2>${table(infoRows(source.spec))}
${source.spec?.idea?'<h2>设计构想</h2><p>'+esc(source.spec.idea)+'</p>':''}
<h2>尺寸与用料</h2>${table(rows)}
<h2>石头清单</h2>${stones.length?'<table><tr><th>位置</th><th>宝石</th><th>切工</th><th>大小</th><th>颗数</th><th>备注</th></tr>'+stones.map(stone=>'<tr><td>'+esc(stone.role)+'</td><td>'+esc(stone.name)+'</td><td>'+esc(stone.cut||'—')+'</td><td>'+esc(stone.carat?stone.carat+' 克拉'+(stone.diameter?'，约 '+stone.diameter+' mm':''):'待定')+'</td><td>'+esc(stone.count||'待定')+'</td><td>'+esc(stone.note)+'</td></tr>').join('')+'</table>':'<p>无宝石</p>'}
<h2>模型检查</h2><p class="${issues.length?'warn':''}">${esc(issues.length?issues.map(i=>i.text).join(' '):'通过：一整块、戒圈闭合、表面封闭')}</p>
<h2>三视图</h2>${svg}
<h2>审核记录</h2>${review.log.length?'<table><tr><th>时间</th><th>事项</th><th>经手人</th><th>备注</th></tr>'+review.log.map(entry=>'<tr><td>'+esc(time(entry.at))+'</td><td>'+esc(entry.action)+'</td><td>'+esc(entry.by||'—')+'</td><td>'+esc(entry.note||'')+'</td></tr>').join('')+'</table>':'<p>暂无记录</p>'}
<h2>签字</h2><table class="sign"><tr><th>设计师</th><td></td><th>工厂</th><td></td><th>日期</th><td></td></tr></table>
<p><small>尺寸、体积和金重由 AI 模型按圈号换算得到，含宝石部分；损耗和收缩比例${p.lossCustom?'按已保存的设置':'是默认值，请按工厂实际调整'}；金属密度为参考值。本单供打样和 CAD 建模参考，开模前请由设计师复核。</small></p>`)
  logReview(dir,{action:'导出生产文件',note:files.length+' 个文件 · 港度 '+p.ring.size+' 号',revision:status.revision})
  return {files,issues,production:p}
}
// —— 参数化模型（阶段三）：按参数生成精确几何，见 parametric.mjs ——
/** 这款的参数化起始参数：存过就用存的，否则按款式参数猜（类型、圈号、主石大小） */
export function parametricDefaults(lib,project,id) {
  const source=originalDesign(project,id), dir=join(lib.dir,source.id), c=source.spec?.choices||{}
  const saved=readJson(join(dir,'parametric.json'),null)
  if (saved) return {params:saved,from:'saved'}
  const type=(c.type||[])[0], noStone=(c.stone||[]).includes('无主石') || !(c.stone||[]).length
  const carat=STONE_SIZES[(c.stoneSize||[])[0]], text=String(source.spec?.idea||'')
  const kind=type==='排钻戒'?'row':noStone || ['素圈戒','宽版戒','常规男戒'].includes(type)?'band':/包镶/.test(text)?'bezel':'solitaire'
  const params={type:kind,size:ringSize(c).size,...(type==='宽版戒'?{bandWidth:6}:{}),...(carat && kind!=='row'?{stoneDiameter:roundDiameter(carat)}:{}),...(/四爪/.test(text)&&kind==='solitaire'?{prongs:4}:{})}
  // 这款已经有 AI 模型且检查通过时，戒臂宽厚取模型上量出来的值（取整到 0.05 mm），让参数化模型贴近款式
  const check=modelCheck(dir,source), band=check?.production?.band
  let measured=null
  if (band && !check.issues?.length && band.width>0 && band.thickness>0) {
    const snap=value=>Math.round(value*20)/20
    measured={bandWidth:snap(band.width),bandThickness:snap(band.thickness)}
    if (kind!=='row' && !params.bandWidth) Object.assign(params,measured); else if (kind==='row') params.bandThickness=measured.bandThickness
  }
  return {params,from:measured?'model':'choices',measured}
}
/** 生成参数化戒指的数据（不写文件）：整理后的参数、尺寸、金重、石头清单、三视图。金属先合并成一个整体并切出石位，体积取合并后的实体 */
export async function parametricRing(lib,project,id,input) {
  const source=originalDesign(project,id)
  const settings=productionSettings(lib)
  const start=parametricDefaults(lib,project,id)
  const ring=buildRing({...start.params,...input},settings)
  const metalSolids=ring.solids.filter(solid=>solid.kind==='metal')
  let cast=null, volume
  try {cast=await castingSolid(ring);volume=cast.volume}
  catch {volume=unionVolume(metalSolids)-seatVolume(metalSolids,ring.solids.filter(solid=>solid.kind==='stone'))} // 布尔库加载不了时退回估算
  const metal=metalOf(source.spec)
  const round=value=>Math.round(value*1000)/1000
  const mesh=tessellate(ring.solids,160)
  const size=mesh.max.map((v,a)=>round(v-mesh.min[a]))
  const p=ring.params
  const rows=[['类型',PARAMETRIC_TYPES[p.type]],['圈号','港度 '+p.size+' 号，内径 '+p.innerDiameter+' mm'],
    ['戒臂','宽 '+p.bandWidth+' mm，厚 '+p.bandThickness+' mm，截面'+BAND_PROFILES[p.profile]],
    ['外形','高 '+size[2]+' × 宽 '+size[1]+' × 厚 '+size[0]+' mm'],['金属体积',round(volume)+' mm³（'+(cast?'已合并成一个整体'+(ring.cutters.length?'并切出石位':''):'估算，未能合并')+'）']]
  let weight=null
  if (metal) {
    const net=volume/1000*metal.density, rate=settings.loss[metal.kind]
    weight={name:metal.name,density:metal.density,net:round(net),lossRate:rate,gross:round(net*(1+rate/100)),pure:round(net*(1+rate/100)*metal.fineness)}
    rows.push(['材质',metal.name+'，密度 '+metal.density+' g/cm³'],['净重',weight.net+' g'],['含损耗用金',weight.gross+' g（损耗 '+rate+'%'+(settings.calibrated?.loss?.[metal.kind]?'，已按工厂实测校准':'，未校准')+'），折纯 '+weight.pure+' g'])
  }
  for (const stone of ring.stones) rows.push([stone.role,stone.cut+' Ø'+stone.diameter+' mm（约 '+stone.carat+' 克拉）× '+stone.count+' 颗，共 '+stone.totalCarat+' 克拉'
    +(stone.order>stone.count?'，配石 '+stone.order+' 颗':'')+'；石位内径 '+stone.seat+' mm'+(stone.prongs?'，'+stone.prongs+' 爪，爪径 '+stone.prongDiameter+' mm':'')+(stone.wall?'，包边厚 '+stone.wall+' mm':'')+(stone.pitch?'，石距 '+stone.pitch+' mm':'')])
  rows.push(['铸造放大','收缩补偿 '+settings.shrink+'%'+(settings.calibrated?.shrink?'（已按工厂实测校准）':'（未校准）')])
  const svg=threeViewSvg(mesh,{title:(source.title||'戒指')+' · 参数化模型',rows,hole:p.innerDiameter,band:{width:p.bandWidth,thickness:p.bandThickness},
    stone:ring.stones[0]?.role==='主石'?ring.stones[0]:null,note:'按参数生成，图形与 STEP 实体一致，尺寸即参数值 · 第一角画法：正视沿戒孔方向'})
  return {source,ring,cast,metalSolids,rows,svg,weight,settings,params:p,size,volume:round(volume),stones:ring.stones,solids:ring.solids.length,from:start.from,measured:start.measured}
}
/** 导出参数化模型：整体金属 STL（已合并、已开石位；设计尺寸和铸造放大各一份）、STEP（各部件和宝石是分开的实体）、宝石 STL、三视图、数据清单；并记住这款的参数 */
export async function exportParametric(lib,project,id,input,target) {
  const built=await parametricRing(lib,project,id,input), {source,ring,cast,metalSolids,rows,svg,settings,params:p}=built
  const dir=join(lib.dir,source.id)
  writeJson(join(dir,'parametric.json'),p)
  mkdirSync(target,{recursive:true})
  const stem=(source.title||'戒指').replace(/[\\/:*?"<>|]/g,' ').trim()+' · 参数化 · 港度'+p.size+'号'
  const files=[stem+'.step',stem+' · 金属.stl',stem+' · 金属 · 铸造放大'+settings.shrink+'%.stl',stem+' · 三视图.svg',stem+' · 生产数据.txt']
  writeText(join(target,files[0]),stepFile(ring.solids,'ring HK'+p.size))
  const metalMesh=cast||tessellate(metalSolids,256)
  writeStl(join(target,files[1]),metalMesh,'ring metal HK'+p.size)
  const k=1+settings.shrink/100
  writeStl(join(target,files[2]),{positions:metalMesh.positions.map(v=>v*k),indices:metalMesh.indices},'ring metal cast')
  writeText(join(target,files[3]),svg)
  const stoneSolids=ring.solids.filter(solid=>solid.kind==='stone')
  if (stoneSolids.length) {files.push(stem+' · 宝石.stl');writeStl(join(target,files.at(-1)),tessellate(stoneSolids,128),'stones')}
  const uncalibrated=[!settings.calibrated?.shrink&&'铸造收缩',!Object.values(settings.calibrated?.loss||{}).some(Boolean)&&'金属损耗'].filter(Boolean)
  writeText(join(target,files[4]),[(source.title||'戒指')+' · 参数化模型','',...rows.map(([key,value])=>key+'：'+value),'',
    ...(uncalibrated.length?['【未校准】'+uncalibrated.join('、')+'用的是默认值，不是工厂实测值。打样后请在「损耗设置」里用实测数据校准，再重新导出。','']:[]),
    '文件说明',
    '- '+files[1]+'：'+(cast?'金属整体，一个封闭实体：各部件已合并，石位已按石头直径加石位余量切好。可直接用于打印蜡模（设计尺寸）':'金属部分的网格（各部件未合并）'),
    '- '+files[2]+'：同上，按铸造收缩放大，用于打印蜡模后铸造',
    '- '+files[0]+'：STEP 实体，供 CAD 继续编辑。各金属部件和宝石是分开的实体（名称以 METAL / STONE 开头），在 Rhino、MatrixGold、SolidWorks 等 CAD 里可合并、可改',
    ...(stoneSolids.length?['- '+files.at(-1)+'：宝石的网格，仅作位置参考，不铸造']:[]),'- '+files[3]+'：带尺寸标注的三视图','',
    '坐标：原点在戒孔中心，X 沿戒孔方向，Z 朝戒头，单位毫米。尺寸由参数直接生成。',
    '镶爪按直爪生成（圆头、向外张开），爪上的卡位已按石头外形切出，镶石时由师傅压爪；槽镶的石位腰棱以上是直筒，石头从上方放入后由师傅压边。金属密度为参考值。',
    '实体合并使用开源几何库 Manifold（Apache-2.0）。'].join('\n'))
  logReview(dir,{action:'导出参数化模型',note:PARAMETRIC_TYPES[p.type]+' · 港度 '+p.size+' 号 · '+files.length+' 个文件'})
  return {files,rows:built.rows,params:p,merged:Boolean(cast)}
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
