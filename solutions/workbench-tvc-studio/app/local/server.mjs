import http from 'node:http'
import {createHash, randomBytes, timingSafeEqual} from 'node:crypto'
import {mkdir, open, readdir, readFile, rm, writeFile} from 'node:fs/promises'
import {MAX_SKILL_BYTES, parseSkill, scanSkill} from './skill-scan.mjs'
import {toFcpxml} from './fcpxml.mjs'
import {createReadStream,createWriteStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {basename, dirname, extname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {accountService, runCommand} from '../companion/account.mjs'
import {createService} from '../companion/service.mjs'
import {rpcHandler} from '../companion/server.mjs'
import {api} from '../services/api.mjs'
import {canvasDrafts,canvasRunner} from '../companion/canvas-drafts.mjs'
import {magiService,libtvRunner,libtvLogin} from './libtv.mjs'
import {ownService} from './own-media.mjs'
import {libtvCli} from './libtv-cli.mjs'
import {storyboardJobs} from './storyboard-jobs.mjs'
import {mediaLibrary,hostAsr} from './media-lib.mjs'
import {handleAi} from './ai-edit.mjs'
import {projectFolders,handleProjectFolders,DEFAULT_ID} from './project-folders.mjs'
import {projectStore,handleProjectStore} from './project-store.mjs'
import {replaceFile, writeFileAtomic} from './atomic-file.mjs'

const here=dirname(fileURLToPath(import.meta.url))
const project=dirname(here)
// 方案内运行时由宿主指定工作目录 / 端口 / 是否允许嵌入；单独运行时保持原默认值（项目 work/、47835、禁止嵌入）
const work=process.env.FRAME_STUDIO_WORK||join(project,'work')
const data=join(work,'personal-studio')
// 我的项目：每个项目（含默认项目）的本机文件夹，可在卡片上打开、更改位置（见 project-folders.mjs）
const folders=projectFolders({work,data,appDir:dirname(dirname(project)),onMedia:(...a)=>projects.noteMedia(...a)}) // 安装目录的上一级：各版本的安装目录都不能当项目文件夹
// 「我的项目」记录备份：换了浏览器存储（开发版 / 安装版、换端口）也能把项目找回来（见 project-store.mjs）
const projects=projectStore({data,folders})
const port=Number(process.env.FRAME_STUDIO_PORT)||47835
const embed=process.env.FRAME_STUDIO_EMBED==='1'
// 方案内运行时文本模型走宿主主模型（见 services/writer.mjs）；页面据 data-host-writer 不再要求填 DeepSeek 密钥
const hostWriter=process.env.FRAME_WRITER_BASE||''
// 素材库（导入的视频 + AI 分析结果）放在工作目录「素材库/」；ffmpeg 由宿主经 FRAME_FFMPEG 提供，没有时用系统 PATH 里的
const library=mediaLibrary({root:join(work,'素材库'),exportRoot:join(work,'分剪导出'),exportRootFor:url=>cutBase(url,true),asr:hostAsr(),log:(m,e)=>console.error(m,e?.message||e)})
// 方案内运行：宿主经 stdin 管道托管本服务。宿主进程没了（崩溃 / 被强退，来不及停服务）管道就会断，
// 本服务随之退出，并连同同一进程组里的 CLI 子进程（如等授权回调的 libtv login web）一起结束。
if(process.env.FRAME_STUDIO_EXIT_WITH_PARENT==='1'){
  let leaving=false
  const leave=()=>{
    if(leaving)return
    leaving=true
    try{process.kill(-process.pid,'SIGTERM')}catch{process.exit(0)}
  }
  process.stdin.on('end',leave);process.stdin.on('close',leave);process.stdin.on('error',leave);process.stdin.resume()
}
const authority='127.0.0.1:'+port
const origin='http://'+authority
const actor=createHash('sha256').update('personal-workstation').digest('hex')
const binary=process.env.FRAME_LOCAL_DREAMINA||join(work,process.platform==='win32'?'dreamina.exe':'dreamina')
await mkdir(data,{recursive:true,mode:0o700})
const keyPath=join(data,'browser.key')
try{
  const file=await open(keyPath,'wx',0o600)
  try{await file.writeFile(randomBytes(32).toString('hex'))}finally{await file.close()}
}catch(error){if(error.code!=='EEXIST')throw error}
const key=(await readFile(keyPath,'utf8')).trim()
if(!/^[a-f0-9]{64}$/.test(key))throw new Error('本机访问凭据无效。')
const run=(args,timeout)=>runCommand(binary,args,timeout,args[0]==='login')
function personalAccount(run,owner){
  const account=accountService(run,owner)
  const status=async(fresh=false)=>await owner.read()?account.status(fresh):account.status(true,true)
  return {status,check:account.check,async start(){
    const current=await status(true)
    return current.state==='signedOut'?account.start():current
  }}
}
const dispatch=createService({root:data,runner:()=>run,accounts:personalAccount})
const drafts=canvasDrafts(join(data,'canvas-drafts'),canvasRunner(process.env.FRAME_CANVAS_CLI||join(work,process.platform==='win32'?'dreamina-canvas.exe':'dreamina-canvas')))
// 官方 LibTV CLI：找不到就在第一次用到时自动装到 ~/.libtv（和官方一键安装脚本同一位置）
const libtvTool=libtvCli({work})
const libtvBin=()=>libtvTool.ensure()
const magi=magiService(join(data,'libtv-jobs'),libtvRunner(libtvBin),libtvLogin(libtvBin))
// 「模型配置」选了自有模型：资产图、分镜图、镜头视频、配音配乐改走火山方舟（密钥在 qiye-app，经宿主转发口调用，见 own-media.mjs）
const own=ownService(join(data,'own-jobs'),{host:hostWriter,token:process.env.FRAME_WRITER_TOKEN||''})
const handleLibtv=rpcHandler(async(_actor,body)=>await own.owns(body)?own(body):magi(body))
const storyboard=storyboardJobs(join(data,'storyboard-jobs'))
const handleStoryboard=rpcHandler((_actor,body)=>storyboard(body))
const handleAccount=rpcHandler((actor,body)=>{
  if(body.action.startsWith('sample'))return drafts(body)
  if(body.action==='logout')throw Object.assign(new Error('本机工作台使用当前电脑的即梦登录。'),{status:400})
  return dispatch(actor,body)
})
// 批量分剪：浏览器合成好的每条成片和清单写进工作目录「分剪导出/<批次>/」，可一键打开文件夹
const cutRoot=join(work,'分剪导出')
const MAX_CUT_FILE=2*1024*1024*1024
function safeName(value,fallback){
  const name=String(value||'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+/,'').trim().slice(0,80)
  return name||fallback
}
/**
 * 导出放在哪：带上项目（?project=&name=）就写进「<项目文件夹>/成片/<批次>/」，成片跟着项目走、在「我的项目」里找得回；
 * 没带项目（或默认项目）照旧写工作目录「分剪导出/<批次>/」
 */
async function cutBase(url,create=false){
  const pid=String(url.searchParams.get('project')||''),pname=String(url.searchParams.get('name')||'')
  if(!pid||pid===DEFAULT_ID)return cutRoot
  return join(create?await folders.ensure(pid,pname):await folders.folder(pid,pname),'成片')
}
async function saveCutFile(req,res,url){
  const folder=safeName(url.searchParams.get('folder'),'未命名')
  const file=safeName(url.searchParams.get('file'),'')
  if(!/\.(?:mp4|webm|csv|srt)$/i.test(file))return errorResponse(res,400,'文件名无效。')
  const length=Number(req.headers['content-length'])
  if(length>MAX_CUT_FILE)return errorResponse(res,413,'单条成片超过 2 GB。')
  const dir=join(await cutBase(url,true),folder)
  await mkdir(dir,{recursive:true})
  const target=join(dir,file),temp=target+'.part'
  let size=0
  try{
    await pipeline(req,async function*(source){for await(const chunk of source){size+=chunk.length;if(size>MAX_CUT_FILE)throw Object.assign(new Error('too large'),{status:413});yield chunk}},createWriteStream(temp))
    await replaceFile(temp,target)
  }catch(error){
    await rm(temp,{force:true})
    if(error.status===413)return errorResponse(res,413,'单条成片超过 2 GB。')
    throw error
  }
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify({saved:true,size,folder,file}))
}
// 剪辑工程：给已导出的成片写一份同名 .fcpxml（每个片段一段，导入 Final Cut / 达芬奇继续剪）
async function writeCutProject(req,res,url){
  let body={}
  try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
  const folder=safeName(body.folder,''),file=safeName(body.file,'')
  if(!folder||!/\.mp4$/i.test(file))return errorResponse(res,400,'文件名无效。')
  const video=join(await cutBase(url),folder,file)
  let info
  try{info=await library.probe(video)}catch(error){return error?.code==='MEDIA_TOOL_BROKEN'?errorResponse(res,503,error.message):errorResponse(res,404,'找不到这条成片，请先导出。')}
  const cuts=(Array.isArray(body.cuts)?body.cuts:[]).slice(0,500).map(c=>({seconds:Number(c?.seconds)||0,name:String(c?.name||'').slice(0,60)}))
  const xml=toFcpxml({name:file.replace(/\.mp4$/i,''),file:video,width:info.width,height:info.height,seconds:info.seconds,hasAudio:info.hasAudio,cuts})
  const target=video.replace(/\.mp4$/i,'.fcpxml')
  await writeFileAtomic(target,xml)
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify({saved:true,file:basename(target)}))
}
// 成片封面：已导出的 MP4 按顺序看用到的素材，第一个有自选封面（素材库「封面」里选的帧 / 上传的图）的嵌进去，另存同名 JPG；都没有就不动
async function embedCutCover(req,res,url){
  let body={}
  try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
  const folder=safeName(body.folder,''),file=safeName(body.file,'')
  if(!folder||!/\.mp4$/i.test(file))return errorResponse(res,400,'文件名无效。')
  const video=join(await cutBase(url),folder,file)
  try{await stat(video)}catch{return errorResponse(res,404,'找不到这条成片，请先导出。')}
  const r=await library.embedUserCover(video,Array.isArray(body.ids)?body.ids.map(String):[])
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify(r))
}
/** 已导出的一条成片（重新打开项目后预览、去剪辑用）：{folder, file} → MP4 本身 */
async function readCutFile(req,res,url){
  let body={}
  try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
  const folder=safeName(body.folder,''),file=safeName(body.file,'')
  if(!folder||!/\.mp4$/i.test(file))return errorResponse(res,400,'文件名无效。')
  const video=join(await cutBase(url),folder,file)
  let size
  try{size=(await stat(video)).size}catch{return errorResponse(res,404,'找不到这条成片（文件可能被移走或删掉了）。')}
  res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':size})
  await pipeline(createReadStream(video),res)
}
async function revealCutFolder(req,res,url){
  let body={}
  try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
  const base=await cutBase(url,true)
  const dir=body.folder?join(base,safeName(body.folder,'未命名')):base
  await mkdir(dir,{recursive:true})
  const [cmd,args]=process.platform==='darwin'?['open',[dir]]:process.platform==='win32'?['explorer.exe',[dir]]:['xdg-open',[dir]]
  let opened=true
  try{const child=spawn(cmd,args,{stdio:'ignore',detached:true,windowsHide:true});child.on('error',()=>{});child.unref()}catch{opened=false}
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify({opened,path:dir}))
}
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.wasm':'application/wasm'}
const localPages=new Map([['/','image.html'],['/studio','studio.html'],['/personal-image.mjs','image.mjs'],['/local-session.js','session.js']])
let launchTicket,launchExpires=0
function errorResponse(res,status,error){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'})
  res.end(JSON.stringify({error}))
}
const server=http.createServer({requestTimeout:180000},async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  if(!embed)res.setHeader('X-Frame-Options','DENY')
  try{
    if(req.headers.host!==authority)return errorResponse(res,403,'本机地址无效。')
    const url=new URL(req.url,origin)
    if(req.method==='GET'&&launchTicket&&url.pathname==='/open/'+launchTicket&&Date.now()<launchExpires){
      launchTicket=null
      res.setHeader('Content-Type','text/html; charset=utf-8')
      res.end('<!doctype html><meta charset="utf-8"><title>打开本机工作台</title><script>localStorage.setItem("frame-local-session",'+JSON.stringify(key)+');location.replace("/studio"+location.search)</script>')
      return
    }
    if(url.pathname.startsWith('/api/')){
      if(req.method!=='POST'||req.headers.origin!==origin)return errorResponse(res,403,'仅接受本机工作台发起的操作。')
      const given=String(req.headers['x-local-session']||'')
      if(!/^[a-f0-9]{64}$/.test(given)||!timingSafeEqual(Buffer.from(given),Buffer.from(key)))return errorResponse(res,403,'请从项目中的「打开本机工作台」启动此浏览器。')
      if(url.pathname==='/api/local-launch'){
        launchTicket=randomBytes(24).toString('hex');launchExpires=Date.now()+90000
        res.setHeader('Content-Type','application/json')
        res.end(JSON.stringify({url:origin+'/open/'+launchTicket}));return
      }
      if(url.pathname==='/api/jimeng-account')return await handleAccount(req,res,actor)
      if(url.pathname==='/api/libtv')return await handleLibtv(req,res,actor)
      if(url.pathname==='/api/storyboard-jobs')return await handleStoryboard(req,res,actor)
      if(url.pathname==='/api/batch-cut/save')return await saveCutFile(req,res,url)
      if(url.pathname==='/api/batch-cut/reveal')return await revealCutFolder(req,res,url)
      if(url.pathname==='/api/batch-cut/fcpxml')return await writeCutProject(req,res,url)
      if(url.pathname==='/api/batch-cut/cover')return await embedCutCover(req,res,url)
      if(url.pathname==='/api/batch-cut/file')return await readCutFile(req,res,url)
      if(url.pathname.startsWith('/api/media/'))return await library.handle(req,res,url)
      if(url.pathname.startsWith('/api/ai/'))return await handleAi(req,res,url)
      // 我的项目 → 默认项目：没选项目时生成的作品，以及从 LibTV 画布拉到本机的作品（拉取只读，不扣额度）
      // 带了项目（?project=&name=）：这个项目自己生成的作品，存在项目文件夹里（works.json + 作品/）
      if(url.pathname.startsWith('/api/works/')){
        const pid=String(url.searchParams.get('project')||'')
        const root=!pid||pid===DEFAULT_ID?await folders.folder(DEFAULT_ID):await folders.ensure(pid,String(url.searchParams.get('name')||''))
        return await (await import('./works.mjs')).handleWorks(req,res,url,{work,root,library,libtv:libtvRunner(libtvBin)})
      }
      if(url.pathname.startsWith('/api/project-folders/'))return await handleProjectFolders(req,res,url,folders)
      if(url.pathname.startsWith('/api/project-store/'))return await handleProjectStore(req,res,url,projects)
      if(url.pathname.startsWith('/api/marketing/'))return await (await import('./marketing.mjs')).handleMarketing(req,res,url)
      if(url.pathname.startsWith('/api/brand/'))return await (await import('./brand-profile.mjs')).handleBrand(req,res,url,{work})
      // 本地模型（人脸检测 / 中文图文向量）：下载、安装、状态、偏好（离线 / 在线），文件给浏览器里的 onnxruntime 读
      if(url.pathname.startsWith('/api/models/'))return await (await import('./model-store.mjs')).handleModels(req,res,url,{work,hostWriter})
      // 素材语义搜索：画面向量索引 + 用一句话找镜头
      if(url.pathname.startsWith('/api/search/'))return await (await import('./embed-index.mjs')).handleSearch(req,res,url,{work,hostWriter,library})
      if(url.pathname==='/api/media-models'){
        // qiye-app 的媒体模型配置（只读、不含密钥），给「模型配置」页面显示
        let kinds=null,ark=null
        if(hostWriter){
          const auth={Authorization:'Bearer '+(process.env.FRAME_WRITER_TOKEN||'')}
          try{
            const r=await fetch(hostWriter+'/media/state',{headers:auth,signal:AbortSignal.timeout(5000)})
            if(r.ok)kinds=(await r.json()).kinds||null
          }catch{/* 取不到就当不可用 */}
          // 「AI 文字成片」选自有模型时用的 Seedream / Seedance 型号和分辨率（不含密钥），给「模型配置」的说明
          try{
            const r=await fetch(hostWriter+'/media/ark',{headers:auth,signal:AbortSignal.timeout(5000)})
            if(r.ok){const a=await r.json();ark={ready:!!a.ready,imageModel:String(a.imageModel||''),videoModel:String(a.videoModel||''),resolution:String(a.resolution||''),maxDuration:Number(a.maxDuration)||15,audioModel:String(a.audioModel||''),platform:String(a.platform||''),platformName:String(a.platformName||'')}}
          }catch{/* 旧宿主没有 */}
        }
        res.setHeader('Content-Type','application/json')
        res.end(JSON.stringify({host:!!hostWriter,kinds,ark}));return
      }
      if(url.pathname==='/api/skills/list'||url.pathname==='/api/skills/import'||url.pathname==='/api/skills/delete'){
        // 我的技能：用户导入的 .md / .txt / .json，先过安全检测（skill-scan.mjs），只当文字要求用，从不执行
        res.setHeader('Content-Type','application/json')
        const dir=join(work,'技能')
        const list=async()=>{
          const out=[]
          let names=[]
          try{names=(await readdir(dir)).filter(n=>/^[a-z0-9]{12}\.json$/.test(n))}catch{}
          for(const n of names){try{out.push(JSON.parse(await readFile(join(dir,n),'utf8')))}catch{}}
          return out.sort((a,b)=>b.importedAt-a.importedAt)
        }
        if(url.pathname==='/api/skills/list'){res.end(JSON.stringify({skills:await list()}));return}
        if(url.pathname==='/api/skills/delete'){
          let body={};try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
          if(!/^[a-z0-9]{12}$/.test(String(body.id||''))){res.statusCode=400;res.end(JSON.stringify({error:'技能编号无效。'}));return}
          await rm(join(dir,body.id+'.json'),{force:true})
          res.end(JSON.stringify({deleted:true}));return
        }
        const name=String(url.searchParams.get('name')||'').replace(/[\\/]/g,'_').slice(0,120)
        const chunks=[];let size=0
        for await(const c of req){size+=c.length;if(size>MAX_SKILL_BYTES){res.statusCode=413;res.end(JSON.stringify({ok:false,checks:[{label:'文件大小',ok:false,detail:'超过 64 KB'}]}));return}chunks.push(c)}
        const scan=await scanSkill({name,bytes:Buffer.concat(chunks)})
        if(!scan.ok){res.end(JSON.stringify({ok:false,checks:scan.checks}));return}
        const parsed=parseSkill(name,scan.text)
        if(!parsed){res.end(JSON.stringify({ok:false,checks:[...scan.checks,{label:'技能内容',ok:false,detail:'没有读到技能要求（正文为空，或 JSON 缺少 directive）'}]}));return}
        if((await list()).length>=200){res.statusCode=409;res.end(JSON.stringify({ok:false,checks:[...scan.checks,{label:'数量',ok:false,detail:'最多导入 200 个技能'}]}));return}
        const skill={id:randomBytes(6).toString('hex'),...parsed,file:name,importedAt:Date.now(),checks:scan.checks}
        await mkdir(dir,{recursive:true})
        await writeFile(join(dir,skill.id+'.json'),JSON.stringify(skill))
        res.end(JSON.stringify({ok:true,checks:scan.checks,skill}));return
      }
      if(url.pathname==='/api/canvas/load'||url.pathname==='/api/canvas/save'){
        // 画布跟着项目走：项目的画布存在项目文件夹里的「画布.json」，项目搬家时一起搬；
        // 默认项目（没指定项目）沿用工作目录「画布/canvas.json」。图片节点的小图以 data URL 内嵌，视频引用素材库 id
        res.setHeader('Content-Type','application/json')
        const pid=String(url.searchParams.get('project')||''),pname=String(url.searchParams.get('name')||'')
        const loading=url.pathname==='/api/canvas/load'
        let file
        try{
          file=!pid||pid==='default'?join(work,'画布','canvas.json')
            :join(loading?await folders.folder(pid,pname):await folders.ensure(pid,pname),'画布.json')
        }catch(err){res.statusCode=err.status||500;res.end(JSON.stringify({error:err.message}));return}
        if(loading){
          let data=null
          try{data=JSON.parse(await readFile(file,'utf8'))}catch{/* 还没有画布 */}
          res.end(JSON.stringify({canvas:data}));return
        }
        const chunks=[];let size=0
        for await(const c of req){size+=c.length;if(size>60*1024*1024){res.statusCode=413;res.end(JSON.stringify({error:'画布太大（超过 60 MB），请删掉一些图片节点。'}));return}chunks.push(c)}
        let canvas
        try{canvas=JSON.parse(Buffer.concat(chunks).toString('utf8')).canvas}catch{}
        if(!canvas||!Array.isArray(canvas.nodes)||!Array.isArray(canvas.edges)){res.statusCode=400;res.end(JSON.stringify({error:'画布数据无效。'}));return}
        await mkdir(dirname(file),{recursive:true})
        await writeFileAtomic(file,JSON.stringify(canvas))
        res.end(JSON.stringify({saved:true}));return
      }
      if(url.pathname==='/api/host-settings'){
        // 读写 qiye-app 的模型设置（系统主模型、图片 / 视频 / 音频模型），和「设置 → 模型」是同一份
        res.setHeader('Content-Type','application/json')
        if(!hostWriter){res.statusCode=501;res.end(JSON.stringify({error:'只有在 qiye-app 里打开时才能改系统模型设置。'}));return}
        let body={}
        try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
        try{
          const r=await fetch(hostWriter+'/settings',{method:'POST',headers:{Authorization:'Bearer '+(process.env.FRAME_WRITER_TOKEN||''),'Content-Type':'application/json'},body:JSON.stringify({method:body.method,payload:body.payload}),signal:AbortSignal.timeout(120000)})
          const data=await r.json().catch(()=>null)
          if(!r.ok){res.statusCode=r.status>=400&&r.status<600?r.status:502;res.end(JSON.stringify({error:data?.error?.message||'系统设置没有完成这个操作。'}));return}
          res.end(JSON.stringify({result:data?.result??null}))
        }catch{res.statusCode=502;res.end(JSON.stringify({error:'无法联系 qiye-app。'}))}
        return
      }
      if(url.pathname==='/api/media-generate'){
        // 用 qiye-app 的媒体模型生成（图片 / 视频 / 音乐 / 配音）。视频收进素材库，图片和音频直接回给页面。
        res.setHeader('Content-Type','application/json')
        if(!hostWriter){res.statusCode=501;res.end(JSON.stringify({error:'只有在 qiye-app 里打开时才能用 qiye-app 的模型生成。'}));return}
        let body={}
        try{body=JSON.parse(await new Response(Readable.toWeb(req)).text()||'{}')}catch{}
        const ctrl=new AbortController()
        res.once('close',()=>{if(!res.writableFinished)ctrl.abort()})
        try{
          const r=await fetch(hostWriter+'/media/generate',{method:'POST',headers:{Authorization:'Bearer '+(process.env.FRAME_WRITER_TOKEN||''),'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.any([ctrl.signal,AbortSignal.timeout(900000)])})
          const data=await r.json().catch(()=>null)
          // 转发口先发 200 再生成（视频要几分钟），失败写在响应体的 error 里
          const late=r.ok&&data?.error?{message:data.error.message,status:Number(data.error.status)||502}:null
          if(!r.ok||late||!data)throw Object.assign(new Error(late?.message||data?.error?.message||data?.error||'生成失败，请稍后重试。'),{status:(late?late.status:r.status)>=400&&(late?late.status:r.status)<500?(late?late.status:r.status):502,
            ...(data?.error?.code==='CONTENT_BLOCKED'?{code:'CONTENT_BLOCKED'}:{})})
          const out={model:data.model||'',urls:data.urls||[],items:[],images:[],audio:data.audioBase64?{base64:data.audioBase64,mimeType:data.mimeType||'audio/mpeg'}:null}
          for(const f of data.files||[]){
            try{
              if(/\.(mp4|mov|m4v|webm|mkv)$/i.test(f))out.items.push(await library.adopt(f,String(body.prompt||'').slice(0,24)))
              else if(/\.(png|jpe?g|webp)$/i.test(f)&&(await stat(f)).size<30*1024*1024)out.images.push('data:image/'+(/png$/i.test(f)?'png':/webp$/i.test(f)?'webp':'jpeg')+';base64,'+(await readFile(f)).toString('base64'))
              else if(/\.(mp3|wav|m4a|ogg)$/i.test(f)&&!out.audio&&(await stat(f)).size<60*1024*1024)out.audio={base64:(await readFile(f)).toString('base64'),mimeType:/wav$/i.test(f)?'audio/wav':'audio/mpeg'}
            }catch(e){console.error('生成结果读取失败',e?.message||e)}
          }
          res.end(JSON.stringify(out))
        }catch(e){
          if(ctrl.signal.aborted)return
          // 内容审核拦下：带 code，页面当提示显示，不当报错
          res.statusCode=e.status||502;res.end(JSON.stringify({error:e.status?e.message:'无法联系 qiye-app 的生成服务。',...(e.code==='CONTENT_BLOCKED'?{code:e.code}:{})}))
        }
        return
      }
      if(url.pathname==='/api/host-writer'){
        // 方案内运行：告诉页面文本模型由 qiye-app 主模型提供，以及当前是哪个模型（取不到时只给 enabled）
        let model=''
        if(hostWriter){
          try{
            const r=await fetch(hostWriter+'/model',{headers:{Authorization:'Bearer '+(process.env.FRAME_WRITER_TOKEN||'')},signal:AbortSignal.timeout(3000)})
            if(r.ok)model=String((await r.json()).model||'')
          }catch{/* 只影响显示 */}
        }
        res.setHeader('Content-Type','application/json')
        res.end(JSON.stringify({enabled:!!hostWriter,model}));return
      }
      if(url.pathname==='/api/studio'){
        const controller=new AbortController()
        res.once('close',()=>controller.abort())
        const request=new Request(url,{method:'POST',headers:{Origin:origin,'Content-Type':req.headers['content-type']||'',Accept:req.headers.accept||'*/*'},body:Readable.toWeb(req),duplex:'half',signal:controller.signal})
        const result=await api(request)
        if(res.destroyed)return
        res.writeHead(result.status,Object.fromEntries(result.headers))
        if(result.body)await pipeline(Readable.fromWeb(result.body),res);else res.end()
        return
      }
      return errorResponse(res,404,'未知接口。')
    }
    if(req.method!=='GET')return errorResponse(res,405,'请使用 GET。')
    if(url.pathname==='/local-health'){
      res.setHeader('Content-Type','application/json')
      res.end(JSON.stringify({service:'frame-personal-studio'}));return
    }
    let path
    if(localPages.has(url.pathname))path=join(here,localPages.get(url.pathname))
    // i18n/：各语言界面文案；vendor/ort/：随方案带的 onnxruntime-web 页面脚本（本地模型用；.wasm 太大，随模型下载，见 model-catalog.mjs）
    else if(/^\/(?:[a-z-]+\.(?:mjs|css|svg)|i18n\/[a-z]{2}\.mjs|media\/[a-z0-9-]+\.webp|vendor\/ort\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:mjs|wasm))$/.test(url.pathname))path=join(project,'public',url.pathname.slice(1))
    else return errorResponse(res,404,'页面不存在。')
    let file
    try{file=await readFile(path)}catch(error){if(error.code==='ENOENT')return errorResponse(res,404,'文件不存在。');throw error}
    res.setHeader('Content-Type',types[extname(path)])
    if(hostWriter&&url.pathname==='/studio')file=Buffer.from(String(file).replace('<html lang="zh-CN" data-local-studio>','<html lang="zh-CN" data-local-studio data-host-writer>'))
    res.end(file)
  }catch{
    if(res.headersSent){res.destroy();return}
    errorResponse(res,500,'本机服务未能完成操作。')
  }
})
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'本机工作台端口已被使用。':'本机工作台启动失败。');process.exitCode=1})
server.listen(port,'127.0.0.1',()=>console.log('本机工作台已启动 '+origin))

