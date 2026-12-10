import {createHash, randomUUID} from 'node:crypto'
import {mkdirSync, existsSync, readFileSync, writeFileSync, renameSync, readdirSync, rmSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {validateSpec} from '../dist/catalog.mjs'
import {designPrompt, boardPrompt, sideViewPrompt, frontViewPrompt} from './prompts.mjs'
import {problem, run} from './cli.mjs'
import {designTasks} from './design-tasks.mjs'

export const hash = value => createHash('sha256').update(value).digest('hex')
export function writeJson(path, value) {
  const temp = path + '.' + randomUUID()
  writeFileSync(temp, JSON.stringify(value), {mode:0o600})
  renameSync(temp, path)
}
export function readJson(path, fallback) {return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback}
export async function identity(env) {
  const account = await run(['account','info'], {env})
  const id = account.user?.uuid || account.user?.id
  if (!id) throw problem('请先连接自己的 LibTV 账号。',401)
  return {owner:hash(String(id) + '/' + String(account.teamId ?? 0)), name:account.user.nickname || 'LibTV 用户', team:String(account.teamId ?? 0)}
}
const stores = new Map()
const creditMessage='上次提交时 LibTV 返回积分不足。可在额度恢复后单独补生成这张图。'
export function library(root, owner) {
  const dir = join(root, 'accounts', owner)
  if (!stores.has(dir)) {
    mkdirSync(dir, {recursive:true})
    const file = join(dir, 'projects.json')
    const data = readJson(file, [])
    for (const project of data) for (const item of project.items) {
      if (item.kind==='design' && item.status==='failed' && item.node && /1200000136|(?:算力|余额|积分|额度)不足/.test(item.error || '')) {
        Object.assign(item,{status:'insufficientCredits',error:creditMessage})
      }
    }
    stores.set(dir, {data, dir, owner, save:() => writeJson(file,data)})
  }
  return stores.get(dir)
}
const creating = new Map()
export async function createProject(lib, account, env, input) {
  const name = String(input.name || '').trim()
  if (!name || name.length > 60) throw problem('请输入 1 至 60 字的项目名称。')
  if (!/^[a-f\d-]{36}$/.test(input.requestId || '')) throw problem('项目请求无效。')
  let project = lib.data.find(p => p.id === input.requestId)
  if (project?.canvas) return project
  const key = lib.dir + input.requestId
  if (creating.has(key)) return creating.get(key)
  const operation = (async () => {
    const recover = !!project
    if (!project) {
      project = {id:input.requestId,name,remoteName:name+' · '+input.requestId.slice(0,8),created:Date.now(),items:[]}
      lib.data.unshift(project)
      lib.save()
    }
    let uuid
    if (recover) {
      const list = await run(['project','list','--name',project.remoteName,'--team-id',account.team], {env})
      if (!Array.isArray(list.projectMetaList)) throw problem('无法确认已有项目，请稍后再试。',502)
      uuid = list.projectMetaList.find(p => p.name === project.remoteName)?.uuid
    }
    if (!uuid) {
      const remote = await run(['project','create',project.remoteName,'--team-id',account.team], {env})
      uuid = remote.uuid || remote.projectUuid || remote.projectMeta?.uuid || remote.project?.uuid
    }
    if (!uuid || typeof uuid !== 'string') throw problem('LibTV 项目编号尚未返回。请重试以找回项目。',502)
    project.canvas = uuid
    lib.save()
    return project
  })()
  creating.set(key,operation)
  try {return await operation} finally {creating.delete(key)}
}
const active = new Set()
const deletions = new Map()
const projectDeletions = new Map()
const localId = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i
function keyedQueue() {
  const pending=new Map()
  return async (key,work)=>{
    const previous=pending.get(key) || Promise.resolve()
    const queued=pending.has(key)
    const operation=previous.catch(()=>{}).then(()=>work(queued))
    pending.set(key,operation)
    try {return await operation} finally {if (pending.get(key)===operation) pending.delete(key)}
  }
}
const withCanvasWrite=keyedQueue()
const enqueueDesignBatch=keyedQueue()
function inspectFile(path) {
  const bytes = readFileSync(path)
  if (bytes[0] === 255 && bytes[1] === 216) return 'jpeg'
  if (bytes.subarray(0,8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP') return 'webp'
}
// LibTV CLI 1.2 起 download 必须带 --watermark，且要与账号会员态一致（会员 false、非会员 true），不一致直接报错退出。
// 按账号记住上次成功的值（默认 false）；报错里点名要另一个值就换一次；旧版 CLI 不认这个选项就不带。
const watermarks=new Map()
async function runDownload(args,env) {
  const key=env?.LIBTV_CONFIG_DIR || ''
  const first=watermarks.has(key)?watermarks.get(key):'false'
  const attempt=value=>run(value===null?args:[...args.slice(0,-2),'--watermark',value,...args.slice(-2)],{env,timeout:180000})
  try {
    await attempt(first)
    watermarks.set(key,first)
  } catch (err) {
    const detail=String(err.detail || '')
    const named=detail.match(/请改传\s*--watermark\s*(true|false)/)?.[1]
      || (/--watermark/.test(detail) && /不一致|mismatch/i.test(detail) ? (first==='false'?'true':'false') : null)
    const unknown=/unknown option ['"]?--watermark|未知选项.*--watermark/i.test(detail)
    if (!named && !unknown) throw err
    const next=unknown?null:named
    await attempt(next)
    watermarks.set(key,next)
  }
}
async function downloadImage(dir, canvas, node, env) {
  mkdirSync(dir, {recursive:true})
  await runDownload(['download','-p',canvas,'-n',node,'-o',dir], env)
  for (const file of readdirSync(dir, {withFileTypes:true})) {
    if (!file.isFile()) continue
    const type = inspectFile(join(dir,file.name))
    if (type) return {file:file.name,mime:'image/'+type}
  }
  throw problem('暂未取得原图，可从原节点重新取图。',502)
}
// 图已生成、正在把原图存到本机：页面显示「正在取图」进度条。网络抖动时自动再试两次（3 秒、8 秒后），都不成才交给用户
const downloadRetryMs=()=>(process.env.FORMA_DOWNLOAD_RETRY_MS ?? '3000,8000').split(',').filter(Boolean).map(Number).filter(n=>n>=0)
async function collect(lib, project, item, env) {
  item.status='downloading';item.downloadStartedAt=Date.now()
  delete item.error
  lib.save()
  let image
  const delays=downloadRetryMs()
  for (let attempt=0;;attempt++) {
    try {image=await downloadImage(join(lib.dir,item.id),project.canvas,item.node,env);break}
    catch (err) {
      if ((err.status && err.status<500 && err.status!==409) || attempt>=delays.length) {
        item.status='recoverable';item.error=err.message;delete item.downloadStartedAt;lib.save()
        throw err
      }
      await new Promise(r=>setTimeout(r,delays[attempt]))
    }
  }
  Object.assign(item,image,{status:'done',doneAt:Date.now(),downloadMs:Date.now()-item.downloadStartedAt})
  delete item.error;delete item.downloadStartedAt
  lib.save()
}
/**
 * 建模用的两张参考图，都以款式原图为参考、用 Lib Image 2.6 Pro 重画成纯黑背景的单枚戒指：
 * - 正视图（front）：正对戒圈，戒孔是完整的圆，整圈可见。款式原图多是斜角的场景照，戒圈底部常被石头、布料挡住，
 *   直接拿去当正面，Tripo 看不到戒圈底部，会建出断开、破碎的底部；斜角也和正交的侧视图对不上。
 * - 左侧视图（left）：戒臂侧视图，与正视图成 90°。
 * 侧视图记录放在本次尝试目录（沿用 view.json），正视图放在 front/ 子目录，两张图各自下载、互不混淆。
 */
export async function prepareModelViews(project,source,dir,env) {
  const front=await prepareModelView(project,source,join(dir,'front'),env,{label:'正视图',prompt:frontViewPrompt(source.spec)})
  const side=await prepareModelView(project,source,dir,env,{label:'戒臂侧视图',prompt:sideViewPrompt(source.spec)})
  return {front,side}
}
async function prepareModelView(project,source,dir,env,{label,prompt}) {
  if (!source.node || source.kind!=='design' || source.status!=='done' || source.deletePending) throw problem('缺少可引用的 LibTV 款式原图。',409)
  mkdirSync(dir,{recursive:true})
  const file=join(dir,'view.json')
  const record=readJson(file,{})
  if (!record.node) {
    const args=['node','create','模型参考 · '+label+' · '+randomUUID(),'-p',project.canvas,'-t','image',
      '--prompt',prompt,'-s','model=Lib Image 2.6 Pro','-s','quality=medium','-s','resolution=2K','-s','ratio=4:3','-s','modeType=image2image','--left',source.node]
    const created=await withCanvasWrite(project.canvas,()=>run(args,{env}))
    record.node=created.newNodeKey || created.nodeKey
    if (!record.node) throw problem('LibTV 尚未返回模型参考图节点。',502)
    writeJson(file,record)
  }
  if (!record.started) {
    let receipt
    try {
      receipt=await withCanvasWrite(project.canvas,()=>{
        record.started=true
        writeJson(file,record)
        return run(['node',record.node,'-p',project.canvas,'--run'],{env,timeout:1800000})
      })
    } catch (err) {
      if (err.status && err.status<500) {record.started=false;writeJson(file,record)}
      throw err
    }
    if (String(receipt.status)==='3') {
      record.started=false;writeJson(file,record)
      throw problem('LibTV 模型参考图生成失败，请重试。',422)
    }
  } else if (!record.file) {
    const result=await run(['node',record.node,'-p',project.canvas],{env})
    const task=result.data?.taskInfo
    if (task?.failReason || String(task?.status)==='3') {
      record.started=false;writeJson(file,record)
      throw problem('LibTV 模型参考图生成失败，可重新生成。',422)
    }
    if (task?.loading || [0,1].includes(Number(task?.status))) throw problem('LibTV 正在处理上一次的参考图，请稍后重试。',409)
  }
  if (!record.file || !existsSync(join(dir,record.file))) {
    Object.assign(record,await downloadImage(dir,project.canvas,record.node,env))
    writeJson(file,record)
  }
  return {path:join(dir,record.file),mime:record.mime,node:record.node}
}
async function designSession(lib,env) {
  const account=await identity(env)
  if (account.owner!==lib.owner) throw problem('LibTV 账号已切换，请切回创建该项目的账号。',403)
  return designTasks(account,env)
}
async function collectDesignTask(lib,project,item,env,tasks,wait=false) {
  if (!item.remoteTaskId) {
    item.remoteTaskId=await tasks.find(project.canvas,item)
    lib.save()
    if (!item.remoteTaskId) {
      item.status=Date.now()-(item.submittedAt || item.created)<60000?'recoverable':'missingResult'
      item.error='LibTV 任务记录中暂时查不到这张图，可重新查询。'
      lib.save()
      return
    }
  }
  const image=await tasks.result(item.remoteTaskId,wait)
  // 只有一路等着它出图时记下出图时间（页面倒计时按它估算）；事后补取的图不记，免得把卡住的时间算进去
  if (image && wait) item.generatedAt ||= Date.now()
  if (!image) {
    item.status='recoverable';item.error='LibTV 仍在处理这张图，可稍后重新取图。'
    lib.save()
    return
  }
  const nodeArgs=['node',item.node,'-p',project.canvas]
  await withCanvasWrite(project.canvas,async()=>{
    // LibTV owns taskInfo. Including it in --update also rejects the URL in that write.
    try {
      await run([...nodeArgs,'-u','url='+JSON.stringify([image.url])],{env})
    } catch (err) {
      // A lost acknowledgement can follow a successful write. Verify this task's exact image before downloading.
      const node=await run(nodeArgs,{env}).catch(()=>null)
      const urls=node?.data?.url
      if (node?.nodeKey!==item.node || !Array.isArray(urls) || urls.length!==1 || urls[0]!==image.url) {
        throw problem('款式图已生成，图片地址尚未同步到原节点。点击「从原节点取图」可以重试。',err.status || 502)
      }
    }
  })
  try {
    await collect(lib,project,item,env)
  } catch (err) {
    throw problem('款式图已生成，原图下载未完成。点击「从原节点取图」可以继续下载。',err.status || 502)
  }
}
async function readImageResult(lib,project,item,env) {
  if (item.designRequestId) {
    await collectDesignTask(lib,project,item,env,await designSession(lib,env))
    return
  }
  const node=await run(['node',item.node,'-p',project.canvas],{env})
  if (node.nodeKey!==item.node || !node.data) throw problem('未能核对原图片节点，请稍后重新查询。',502)
  const data=node.data, info=data.taskInfo || {}
  const status=String(info.status ?? '')
  if (info.failReason || status==='3') {
    item.status='failed';item.error='LibTV 返回了生成失败的状态。'
  } else if ([data.url,data.originalUrl].flat().some(Boolean) || status==='2') {
    await collect(lib,project,item,env)
  } else if (info.loading || ['0','1'].includes(status)) {
    item.status='recoverable';item.error='LibTV 仍在生成，请稍后从原节点取图。'
  } else if (!item.remoteTaskId && !info.taskId && !Object.keys(info).length && Object.hasOwn(data,'url')) {
    item.status='missingResult';item.error='原节点没有图片或生成回执。可以重新查询，也可以单独补生成这张图。'
  } else {
    item.status='recoverable';item.error='原节点暂未返回图片，请稍后重新查询。'
  }
}
async function submitDesign(lib,project,item,env,tasks,prompt,requestId=item.designRequestId || item.id) {
  item.designRequestId=requestId
  delete item.remoteTaskId
  item.submittedAt=Date.now();delete item.generatedAt
  item.status='generating'
  delete item.error
  lib.save()
  item.remoteTaskId=await tasks.submit(project.canvas,item,prompt)
  lib.save()
}
async function runImageNode(lib,project,item,env) {
  item.status='generating'
  item.submittedAt=Date.now();delete item.generatedAt
  delete item.error
  lib.save()
  try {
    const receipt=await run(['node',item.node,'-p',project.canvas,'--run'],{env,timeout:1800000})
    if (receipt.taskId) {item.remoteTaskId=String(receipt.taskId);lib.save()}
    if (String(receipt.status)==='3') throw problem('LibTV 生成失败，请查看画布任务。',422)
    item.generatedAt=Date.now()
    await collect(lib,project,item,env)
  } catch (err) {
    if (err.status && err.status<500) {item.status=err.status===402 && item.kind==='design'?'insufficientCredits':'failed';item.error=err.message}
    else {
      item.status='recoverable';item.error='暂未取得图片，可从原节点重新查询。'
      try {await readImageResult(lib,project,item,env)} catch (queryError) {item.error=queryError.message}
    }
  }
  lib.save()
}
async function prepareImageNode(lib,project,item,env,source,prompt) {
  const args=['node','create',item.title+' · '+item.id.slice(0,8),'-p',project.canvas,'-t','image','--prompt',prompt,'-s','count=1']
  if (source) args.push('-s','model=Lib Image 2.6 Pro','-s','quality=medium','-s','resolution=2K','-s','ratio=3:4','-s','modeType=image2image','--left',source.node)
  else args.push('-s','model=Seedream 5.5','-s','quality=3K','-s','ratio=4:3')
  const result=await run(args,{env})
  item.node=result.newNodeKey || result.nodeKey
  if (!item.node) throw problem('LibTV 尚未返回图片节点。',502)
  lib.save()
}
async function produceBatch(lib,project,items,env,source,recheckCredits) {
  const prompt=source?boardPrompt(items[0].spec):designPrompt(items[0].spec)
  let creditsExhausted=false
  function fail(item,err) {
    const canQuery=item.node && !err.generationFailed && (item.remoteTaskId || !err.status || err.status>=500)
    if (!source && item.node && err.status===402) {
      item.status='insufficientCredits'
      creditsExhausted=true
    } else item.status=canQuery?'recoverable':'failed'
    item.error=err.message
    lib.save()
  }
  try {
    const tasks=source?null:await designSession(lib,env)
    const ready=new Set()
    await withCanvasWrite(project.canvas,async()=>{
      for (const item of items) {
        try {
          await prepareImageNode(lib,project,item,env,source,prompt)
          ready.add(item)
        } catch(err) {fail(item,err);active.delete(item.id)}
      }
    })
    if (recheckCredits && ready.size) {
      try {await tasks.checkCredits(ready.size,prompt)} catch (err) {
        for (const item of ready) {fail(item,err);active.delete(item.id)}
        return
      }
    }
    for (let start=0;start<items.length;start+=2) {
      const pair=items.slice(start,start+2).filter(item=>ready.has(item))
      const results=[]
      for (const item of pair) {
        if (creditsExhausted) {
          Object.assign(item,{status:'insufficientCredits',error:'本组积分不足，这张图已暂停提交。额度恢复后可单独生成。'})
          active.delete(item.id)
          lib.save()
          continue
        }
        try {
          if (!source) await submitDesign(lib,project,item,env,tasks,prompt)
          const result=source?withCanvasWrite(project.canvas,()=>runImageNode(lib,project,item,env)):
            collectDesignTask(lib,project,item,env,tasks,true)
          results.push(result.catch(err=>fail(item,err)).finally(()=>active.delete(item.id)))
        } catch(err) {fail(item,err);active.delete(item.id)}
      }
      await Promise.all(results)
    }
  } catch(err) {
    for (const item of items) if (active.delete(item.id)) fail(item,err)
  }
}
function numberBoards(project, sourceId) {
  let version=0
  for (const item of project.items.filter(i=>i.kind==='board' && i.source===sourceId).reverse()) {
    item.version ??= version+1
    version=Math.max(version,item.version)
  }
  return version
}
export function generate(lib, project, input, env) {
  if (!/^[\da-f-]{36}$/.test(input.requestId || '')) throw problem('生成请求无效。')
  const prior = project.items.filter(i => i.batch === input.requestId)
  const board = input.kind === 'board'
  if (!board && input.kind !== 'design') throw problem('请选择有效的生成步骤。')
  const source = board && project.items.find(i => i.id === input.source && i.kind === 'design' && i.status === 'done' && !i.deletePending)
  if (board && !source) throw problem('请先在当前项目中选定一张已生成的款式图。')
  if (prior.length) {
    if (prior.some(i => i.kind !== input.kind || (board && i.source !== source.id))) throw problem('该请求已用于其他款式。',409)
    return prior
  }
  if (board && input.again !== true) {
    const existing = project.items.find(i => i.kind === 'board' && i.source === source.id && !i.deletePending && i.status !== 'failed' && !(i.status === 'queued' && !active.has(i.id)))
    if (existing) return [existing]
  }
  const spec = source ? structuredClone(source.spec) : validateSpec(input.spec)
  const round = source?.round ?? (Math.max(0,...project.items.map(i => i.round || 0))+1)
  const items = (board ? ['参数提案'] : ['方案 A','方案 B','方案 C','方案 D']).map(label => ({
    id:randomUUID(), batch:input.requestId, kind:input.kind, status:'queued', created:Date.now(), round, spec,
    title:board ? source.title+' · 参数提案' : '第 '+round+' 组 · '+label, source:source?.id,
    ...(board ? {version:numberBoards(project,source.id)+1} : {})
  }))
  project.items.unshift(...items)
  lib.save()
  for (const item of items) active.add(item.id)
  const produce=(queued=false)=>produceBatch(lib,project,items,env,source,queued)
  if (board) void produce()
  else void enqueueDesignBatch(lib.owner,produce)
  return items
}

export async function generateWithCreditCheck(lib,project,input,env,account) {
  if (input.kind==='design' && !project.items.some(i=>i.batch===input.requestId)) {
    const prompt=designPrompt(validateSpec(input.spec))
    await designTasks(account,env).checkCredits(4,prompt)
    if (project.deletion || !lib.data.includes(project)) throw problem('项目已关闭，请重新选择。',409)
  }
  return generate(lib,project,input,env)
}

async function recoverCreditItem(lib,project,item,env,again) {
  const tasks=await designSession(lib,env)
  if (!item.remoteTaskId && item.designRequestId) {
    item.remoteTaskId=await tasks.find(project.canvas,item)
    lib.save()
  }
  if (item.remoteTaskId) {
    try {
      await collectDesignTask(lib,project,item,env,tasks)
      if (item.status==='recoverable') item.status='insufficientCredits'
      return
    } catch (err) {if (!err.generationFailed) throw err}
  }
  const node=await run(['node',item.node,'-p',project.canvas],{env})
  if (node.nodeKey!==item.node || !node.data) throw problem('未能核对原节点，请重新查询。',502)
  if ([node.data.url,node.data.originalUrl].flat().some(Boolean)) {
    await collect(lib,project,item,env)
    return
  }
  const info=node.data.taskInfo
  if (info?.loading || ['0','1','2'].includes(String(info?.status)) || (info?.taskId && String(info.status)!=='3')) {
    item.error='原节点已有任务，请稍后重新查询。'
    return
  }
  item.error=creditMessage
  if (!again) return
  const prompt=designPrompt(item.spec)
  await tasks.checkCredits(1,prompt)
  // Only a confirmed terminal task needs a new request ID. An unacknowledged submission keeps its idempotency key.
  await submitDesign(lib,project,item,env,tasks,prompt,item.remoteTaskId?randomUUID():item.designRequestId || item.id)
  await collectDesignTask(lib,project,item,env,tasks,true)
}
async function regenerateMissingImage(lib,project,item,env) {
  item.status='queued';delete item.error;lib.save()
  if (item.designRequestId) {
    const tasks=await designSession(lib,env)
    await collectDesignTask(lib,project,item,env,tasks)
    if (item.status==='missingResult') {
      const prompt=designPrompt(item.spec)
      await tasks.checkCredits(1,prompt)
      await submitDesign(lib,project,item,env,tasks,prompt)
      await collectDesignTask(lib,project,item,env,tasks,true)
    }
  } else {
    await withCanvasWrite(project.canvas,async()=>{
      await readImageResult(lib,project,item,env)
      if (item.status!=='missingResult') return
      if (item.kind==='design') {
        const tasks=await designSession(lib,env)
        await tasks.checkCredits(1,designPrompt(item.spec))
      }
      await runImageNode(lib,project,item,env)
    })
  }
}
export async function recover(lib,project,item,env,regenerateMissing=false) {
  if (item.deletePending) throw problem('图片正在删除。',409)
  if (active.has(item.id) || item.status === 'done') return
  if (!item.node) throw problem('尚未取得可恢复的节点。请在画布中检查任务。',409)
  const creditBlocked=item.status==='insufficientCredits'
  if (regenerateMissing && !creditBlocked && item.status!=='missingResult') throw problem('请重新查询这张图的状态。',409)
  active.add(item.id)
  try {
    if (regenerateMissing) {
      const retry=()=>creditBlocked?recoverCreditItem(lib,project,item,env,true):regenerateMissingImage(lib,project,item,env)
      if (item.kind==='design') await enqueueDesignBatch(lib.owner,retry)
      else await retry()
    } else if (creditBlocked) await recoverCreditItem(lib,project,item,env,false)
    else await readImageResult(lib,project,item,env)
  } catch(err) {
    if ((err.status===402 && item.kind==='design') || (creditBlocked && item.status==='insufficientCredits')) item.status='insufficientCredits'
    else item.status=err.generationFailed?'failed':'recoverable'
    item.error=err.message
    throw err
  } finally {active.delete(item.id);lib.save()}
}
async function canvasNodes(project,env) {
  const list=await run(['node','list','-p',project.canvas],{env})
  if (list.projectUuid!==project.canvas || list.scope!=='all' || !Array.isArray(list.nodes) ||
      list.count!==list.nodes.length || list.nodes.some(n=>!n || typeof n.id!=='string' || !n.id)) {
    throw problem('无法确认完整的 LibTV 节点清单，请重试删除。',502)
  }
  return list.nodes
}
export async function deleteResult(lib,project,id,env) {
  if (typeof id!=='string' || !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)) throw problem('图片编号无效。')
  const item=project.items.find(i=>i.id===id)
  if (!item) return
  if (deletions.has(item)) return deletions.get(item)
  if (active.has(id) || project.items.some(i=>i.source===id && active.has(i.id))) throw problem('正在处理这张图片或其参数提案，请完成后再删除。',409)
  if (item.kind==='board') numberBoards(project,item.source)
  item.deletePending=true
  lib.save()
  const operation=withCanvasWrite(project.canvas,async()=>{
    const nodes=await canvasNodes(project,env)
    // A service interruption may leave a created node without its returned ID in the index.
    const matches=item.node ? nodes.filter(n=>n.id===item.node) : nodes.filter(n=>n.type==='image' && n.name===item.title+' · '+id.slice(0,8))
    if (matches.length>1) throw problem('LibTV 中有多个同名节点，无法确定要删除的图片。',409)
    if (matches.length) {
      const nodeId=matches[0].id
      let deleteError
      try {await run(['node','delete',nodeId,'-p',project.canvas],{env})}
      catch (err) {deleteError=err}
      // A lost response can still mean the canvas was updated. Confirm before unlinking local data.
      if ((await canvasNodes(project,env)).some(n=>n.id===nodeId)) {
        delete item.deletePending
        lib.save()
        throw deleteError || problem('LibTV 节点仍在画布中，请重试删除。',502)
      }
    }
    rmSync(join(lib.dir,id),{recursive:true,force:true})
    const index=project.items.indexOf(item)
    project.items.splice(index,1)
    try {lib.save()} catch (err) {project.items.splice(index,0,item);throw err}
  })
  deletions.set(item,operation)
  try {await operation} finally {deletions.delete(item)}
}
export async function deleteProject(lib,input,account,removeRemoteProject,checkModel) {
  if (input.confirmed!==true || !localId.test(input.projectId || '')) throw problem('请确认要删除的项目。')
  if (input.owner!==account.owner) throw problem('账号已切换，请重新打开项目列表。',409)
  const project=lib.data.find(p=>p.id===input.projectId)
  if (!project) return
  if (!project.canvas) throw problem('对应的 LibTV 项目尚未就绪。',409)
  if (projectDeletions.has(project)) return projectDeletions.get(project)
  const root=resolve(lib.dir)
  const others=lib.data.filter(p=>p!==project)
  const otherItems=new Set(others.flatMap(p=>p.items.map(i=>i.id.toLowerCase())))
  if (others.some(p=>p.canvas?.toLowerCase()===project.canvas.toLowerCase())) throw problem('多个本机项目关联了同一个 LibTV 项目，请先核对项目记录。',409)
  const folders=project.items.map(item=>{
    if (!localId.test(item.id) || dirname(resolve(root,item.id))!==root || otherItems.has(item.id.toLowerCase())) {
      throw problem('项目文件记录异常，请先核对项目内容。',409)
    }
    if (active.has(item.id) || deletions.has(item)) throw problem('项目中有图片正在处理，请完成后再删除。',409)
    checkModel(lib,item)
    return resolve(root,item.id)
  })
  const operation=(async()=>{
    if (project.deletion!=='remote-deleted') {
      project.deletion='pending'
      lib.save()
      try {await removeRemoteProject(project.canvas)} catch (err) {
        if (err.status && err.status<500) {delete project.deletion;lib.save()}
        throw err
      }
      project.deletion='remote-deleted'
      lib.save()
    }
    for (const folder of folders) rmSync(folder,{recursive:true,force:true})
    const index=lib.data.indexOf(project)
    lib.data.splice(index,1)
    try {lib.save()} catch (err) {lib.data.splice(index,0,project);throw err}
  })()
  projectDeletions.set(project,operation)
  try {await operation} finally {projectDeletions.delete(project)}
}
export function publicProjects(lib) {
  return lib.data.filter(p => p.canvas).map(p => ({id:p.id,name:p.name,remoteName:p.remoteName,canvas:p.canvas,created:p.created,
    ...(p.deletion ? {deletePending:true} : {}),
    items:p.items.map(({file,mime,node,remoteTaskId,designRequestId,submittedAt,...item}) => {
      // 页面倒计时用：提交给 LibTV 的时间（还没提交 = 排队等前一组）
      if (submittedAt) item={...item,startedAt:submittedAt}
      if (item.deletePending) return {...item,status:'deletePending'}
      if (item.status==='downloading' && !active.has(item.id)) return {...item,status:'recoverable',error:'原图还没存到本机，正在重新取图。'}
      if (item.status==='insufficientCredits' && active.has(item.id)) return {...item,status:'queued',error:''}
      if (item.status==='queued' && !active.has(item.id)) return node
        ? {...item,status:'recoverable',error:'可从原节点查询结果。'}
        : {...item,status:'failed',error:'上次服务在创建节点时中断。请核对 LibTV 画布后重新生成。'}
      if (item.status==='generating' && !active.has(item.id)) return {...item,status:'recoverable',error:'可从原节点查询结果。'}
      return item
    })}))
}
