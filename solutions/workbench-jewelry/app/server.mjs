import http from 'node:http'
import {randomBytes,createHash} from 'node:crypto'
import {createReadStream,existsSync,mkdirSync,statSync} from 'node:fs'
import {join,resolve,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {identity,hash,library,createProject,generateWithCreditCheck,recover,deleteResult,deleteProject,publicProjects,readJson,writeJson} from './server/studio.mjs'
import {trashLibTvProject} from './server/canvas-project.mjs'
import {projectFolders, safeName} from './server/project-folders.mjs'
import {problem,login} from './server/cli.mjs'
import {modelStatus,modelPath,calibrateProduction,parametricRing,exportParametric,setReview,saveProductionSettings,restoreModel,modelViews,exportProduction,originalDesign,savedModelIds,startModel,checkModelDeletion,configureTripo,hasTripoKey,revealPersonalTripoKey,resumeModels,modelProviderState} from './server/tripo.mjs'

const root = fileURLToPath(new URL('./',import.meta.url))
const dist = join(root,'dist')
const data = process.env.ATELIER_DATA || join(root,'.atelier-data')
const port = Number(process.env.ATELIER_PORT || 43821)
const local = 'http://127.0.0.1:'+port
// 方案内运行（qiye-app 珠宝设计工作台）：嵌进工作台，不接托管网页；宿主给一个固定的本机会话，重开不用重新连接账号
const embed = process.env.FORMA_EMBED === '1'
const hosted = embed ? '' : 'https://forma-ring-atelier-k8m2.candidbuddy10.chatgpt.site'
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.js':'application/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.zip':'application/zip','.hdr':'application/octet-stream'}
const sessionsDir = join(data,'profiles')
mkdirSync(sessionsDir,{recursive:true,mode:0o700})
const allowed = new Set([local,'http://localhost:'+port,...(hosted?[hosted]:[])])
const embedKey = /^[a-f0-9]{64}$/.test(process.env.FORMA_EMBED_KEY || '') ? process.env.FORMA_EMBED_KEY : ''
if (embedKey) mkdirSync(join(sessionsDir,hash(embedKey),'cli'),{recursive:true,mode:0o700})
// 宿主经 stdin 管道托管本服务：宿主没了（崩溃 / 强退）管道就断，服务自行退出
if (process.env.FORMA_EXIT_WITH_PARENT === '1') {
  const leave=()=>process.exit(0)
  process.stdin.on('end',leave);process.stdin.on('close',leave);process.stdin.on('error',leave);process.stdin.resume()
}
// 每个项目关联的本机文件夹（生成的图片和模型副本）；默认放在工作目录的「项目」下，可以改到任意位置
const folders = projectFolders({root:process.env.FORMA_PROJECTS_DIR || join(data,'..','项目'),data,appDir:root,
  modelFile:(lib,item)=>join(lib.dir,item.id,'model.glb'),noReveal:process.env.FORMA_NO_REVEAL==='1'})
const workTag = createHash('sha256').update(resolve(data)).digest('hex').slice(0,16)
function send(res, status, payload) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
  res.end(JSON.stringify(payload))
}
function sendFile(res,path,type) {
  if (!existsSync(path) || !statSync(path).isFile()) throw problem('找不到这个文件。',404)
  res.writeHead(200,{'Content-Type':type||'application/octet-stream','Content-Length':statSync(path).size,'Cache-Control':'no-cache'})
  createReadStream(path).on('error',()=>res.destroy()).pipe(res)
}
async function body(req) {
  if (req.method !== 'POST') throw problem('请求方法无效。',405)
  if (!(req.headers['content-type'] || '').startsWith('application/json')) throw problem('需要 JSON 请求。',415)
  let size=0
  const parts=[]
  for await (const part of req) {
    size+=part.length
    if (size>48000) throw problem('输入内容过长。',413)
    parts.push(part)
  }
  try {return JSON.parse(Buffer.concat(parts).toString() || '{}')} catch {throw problem('请求格式无效。')}
}
function session(req,create=false) {
  const key = req.headers.authorization?.replace(/^Bearer /,'') || req.headers.cookie?.match(/(?:^|; )forma=([a-f0-9]{64})(?:;|$)/)?.[1]
  if (key && /^[a-f0-9]{64}$/.test(key)) {
    const dir=join(sessionsDir,hash(key))
    if (existsSync(dir)) return {key,dir}
  }
  if (!create) throw problem('本机连接已失效，请重新连接。',403)
  const next=randomBytes(32).toString('hex'), dir=join(sessionsDir,hash(next))
  mkdirSync(join(dir,'cli'),{recursive:true,mode:0o700})
  return {key:next,dir}
}
const server = http.createServer(async (req,res) => {
  try {
    if (![new URL(local).host,'localhost:'+port].includes(req.headers.host)) throw problem('访问地址无效。',403)
    const origin=req.headers.origin
    if (origin && !allowed.has(origin)) throw problem('来源无效。',403)
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin',origin)
      res.setHeader('Vary','Origin')
      res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')
      res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Private-Network','true')
    }
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    if(req.method==='OPTIONS'){res.writeHead(204);res.end();return}
    const path = decodeURIComponent(new URL(req.url,local).pathname)
    if (path==='/local-health') return send(res,200,{service:'forma-jewelry-workbench',work:workTag})
    if (!path.startsWith('/api/')) {
      if (!['GET','HEAD'].includes(req.method)) throw problem('请求方法无效。',405)
      const target=resolve(dist,'.'+(path==='/'?'/index.html':path==='/pair'?'/pair.html':path))
      if (!target.startsWith(dist+sep)) throw problem('无效路径。',400)
      return sendFile(res,target,mime[extname(target)])
    }
    if (path==='/api/session') {
      if (origin===hosted) throw problem('请在本机确认连接。',403)
      await body(req)
      const s=session(req,true)
      res.setHeader('Set-Cookie','forma='+s.key+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000')
      return send(res,200,{token:s.key,hosted})
    }
    const s=session(req)
    const settingsFile=join(s.dir,'profile.json')
    const settings=readJson(settingsFile,{})
    if (path==='/api/disconnect') {
      await body(req)
      delete settings.account
      writeJson(settingsFile,settings)
      return send(res,200,{ok:true})
    }
    const env=settings.mode==='system' ? process.env : {...process.env,LIBTV_CONFIG_DIR:join(s.dir,'cli')}
    const verify=async () => {
      const account=await identity(env)
      settings.account=account
      writeJson(settingsFile,settings)
      return account
    }
    if (path==='/api/account') {
      const input=await body(req)
      if (input.mode!==undefined) {
        if (!['system','private'].includes(input.mode)) throw problem('账号模式无效。')
        settings.mode=input.mode
        delete settings.account
        writeJson(settingsFile,settings)
        const account=await identity(input.mode==='system'?process.env:{...process.env,LIBTV_CONFIG_DIR:join(s.dir,'cli')})
        settings.account=account
        writeJson(settingsFile,settings)
      } else await verify()
      return send(res,200,{name:settings.account.name})
    }
    if (path==='/api/login') {
      await body(req)
      settings.mode='private'
      delete settings.account
      writeJson(settingsFile,settings)
      return send(res,200,await login(s.dir,{...process.env,LIBTV_CONFIG_DIR:join(s.dir,'cli')}))
    }
    if (path==='/api/state') {
      const account=settings.account
      const lib=account && library(data,account.owner)
      const projects=lib ? await Promise.all(publicProjects(lib).map(async p=>{
        const record=lib.data.find(r=>r.id===p.id)
        if (record) folders.syncSoon(lib,record)
        return {...p,modelIds:savedModelIds(lib,p),folder:record?await folders.info(record):null}
      })) : []
      return send(res,200,{name:account?.name || '',owner:account?.owner || '',projects,tripoKeyConfigured:!!lib && hasTripoKey(lib),modelProvider:lib?modelProviderState(lib):null})
    }
    if (!settings.account) throw problem('请先连接自己的 LibTV 账号。',401)
    const viewRoute=path.match(/^\/api\/model-view\/([^/]+)\/([^/]+)\/(front|side)$/)
    if (viewRoute && req.method==='GET') {
      const lib=library(data,settings.account.owner), project=lib.data.find(p=>p.id===viewRoute[1] && p.canvas)
      const view=modelViews(lib,project,viewRoute[2])[viewRoute[3]]
      if (!view) throw problem('这次建模没有保存这张参考图。',404)
      return sendFile(res,view.path,view.mime)
    }
    const modelRoute=path.match(/^\/api\/(models|model-file)\/([^/]+)\/([^/]+)$/)
    if (modelRoute && req.method==='GET') {
      const [,action,projectId,id]=modelRoute, lib=library(data,settings.account.owner)
      const project=lib.data.find(p=>p.id===projectId && p.canvas)
      if (action==='model-file') return sendFile(res,modelPath(lib,project,id),'model/gltf-binary')
      return send(res,200,modelStatus(lib,project,id))
    }
    if (path.startsWith('/api/file/')) {
      const [, , ,projectId,itemId]=path.split('/')
      const lib=library(data,settings.account.owner)
      const item=lib.data.find(p=>p.id===projectId)?.items.find(i=>i.id===itemId && i.status==='done')
      if (!item) throw problem('找不到当前账号的图片。',404)
      return sendFile(res,join(lib.dir,item.id,item.file),item.mime)
    }
    const input=await body(req)
    if (path==='/api/tripo-key/reveal') {
      const cookie=req.headers.cookie?.match(/(?:^|; )forma=([a-f0-9]{64})(?:;|$)/)?.[1]
      if (origin!=='http://'+req.headers.host || (cookie!==s.key && !(embed && s.key===embedKey))) throw problem('请在本机账号设置中查看密钥。',403)
      if (input.owner!==settings.account.owner) throw problem('账号已切换，请重新打开账号设置。',409)
    }
    const previousOwner=settings.account.owner
    const account=await verify()
    if (previousOwner!==account.owner) throw problem('LibTV 账号已切换，请刷新项目图库。',409)
    const lib=library(data,account.owner)
    if (path==='/api/tripo-key/reveal') return send(res,200,{key:revealPersonalTripoKey(lib,input.provider==='bailian'?'bailian':'tripo')})
    if (path==='/api/tripo-key') {
      if (origin===hosted) throw problem('请在本机工作台更新 Tripo 密钥。',403)
      await configureTripo(lib,input.key,input.useSaved===true,{provider:input.provider==='bailian'?'bailian':'tripo',workspace:input.workspace})
      return send(res,200,{ok:true})
    }
    if (path==='/api/projects') {
      const project=await createProject(lib,account,env,input)
      return send(res,200,{id:project.id})
    }
    if (path==='/api/delete-project') {
      await deleteProject(lib,input,account,uuid=>trashLibTvProject(uuid,account,env),checkModelDeletion)
      return send(res,200,{ok:true})
    }
    const project=lib.data.find(p=>p.id===input.projectId && p.canvas)
    if (!project) throw problem('请先新建或选择自己的项目。',404)
    // 项目文件夹：打开、更改位置（chosen 为空 + reset 回到默认位置）。等待删除的项目也能打开文件夹
    if (path==='/api/project-folder/reveal') return send(res,200,await folders.reveal(lib,project))
    // 导出生产文件（STL / OBJ / 三视图 / 数据清单）到项目文件夹的「生产文件」里，并打开那个文件夹
    // 参数化模型：preview 只算数据和三视图；export 写 STEP / STL 等到项目文件夹
    if (path==='/api/parametric') {
      if (input.export!==true) {
        const built=await parametricRing(lib,project,input.id,input.params||{})
        return send(res,200,{params:built.params,rows:built.rows,svg:built.svg,solids:built.solids,from:built.from,measured:built.measured,merged:Boolean(built.cast)})
      }
      const source=originalDesign(project,input.id)
      const target=join(await folders.ensure(lib,project),'生产文件',safeName(source.title,'戒指')+'-'+source.id.slice(0,6),'参数化模型')
      const result=await exportParametric(lib,project,input.id,input.params||{},target)
      return send(res,200,{...result,folder:target,opened:folders.openPath(target)})
    }
    if (path==='/api/production-review') return send(res,200,setReview(lib,project,input.id,input))
    if (path==='/api/production-calibrate') return send(res,200,calibrateProduction(lib,input))
    if (path==='/api/production-settings') return send(res,200,saveProductionSettings(lib,input))
    if (path==='/api/model-restore') return send(res,200,restoreModel(lib,project,input.id,input.version))
    if (path==='/api/model-export') {
      const source=originalDesign(project,input.id)
      const target=join(await folders.ensure(lib,project),'生产文件',safeName(source.title,'戒指')+'-'+source.id.slice(0,6))
      const result=exportProduction(lib,project,input.id,target)
      return send(res,200,{...result,folder:target,opened:folders.openPath(target)})
    }
    if (path==='/api/project-folder/move') {
      if (origin===hosted) throw problem('请在本机工作台更改项目文件夹。',403)
      const moved=await folders.move(lib,project,{chosen:input.path,reset:input.reset===true})
      void folders.sync(lib,project).catch(()=>{})
      return send(res,200,moved)
    }
    if (project.deletion) throw problem('项目正在等待删除，请在「切换项目」中完成删除。',409)
    if (path==='/api/models') return send(res,202,await startModel(lib,project,input.id,{
      env,retryUncertain:input.retryUncertain===true,regenerateFrom:input.regenerateFrom,reuse:input.reuse,quality:input.quality
    }))
    if (path==='/api/generate') {
      const items=await generateWithCreditCheck(lib,project,input,env,account)
      return send(res,202,{ids:items.map(i=>i.id)})
    }
    if (path==='/api/delete') {
      checkModelDeletion(lib,project.items.find(i=>i.id===input.id))
      await deleteResult(lib,project,input.id,env)
      await folders.forget(lib,project,input.id).catch(()=>{})
      return send(res,200,{ok:true})
    }
    if (path==='/api/recover') {
      const item=project.items.find(i=>i.id===input.id)
      if (!item) throw problem('找不到这个任务。',404)
      if (input.regenerateMissing===true) {
        if (!['missingResult','insufficientCredits'].includes(item.status) || item.deletePending) throw problem('请重新查询这张图的状态。',409)
        void recover(lib,project,item,env,true).catch(()=>{})
        return send(res,202,{ok:true})
      }
      await recover(lib,project,item,env)
      return send(res,200,{ok:true})
    }
    throw problem('找不到这个接口。',404)
  } catch (err) {
    if (!res.headersSent) send(res,err.status || 400,{error:err.status || !err.code ? err.message : '本机文件操作失败。请检查工作台目录。'})
  }
})
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'工作台已在运行：'+local:err.message);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>{console.log('FORMA '+local);resumeModels(data)})
