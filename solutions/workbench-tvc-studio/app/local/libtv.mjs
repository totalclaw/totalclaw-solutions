import {acceptsBriefImage} from '../public/brief-product.mjs'
import {markInscription,normalizeMarkLabel,unmarkedFeature} from '../public/mark-crop.mjs'
import {creativeRoles,legacyVideoRole,premiumImageDirection,storyboardFrameDirection,stripVideoDirection,withCreativeRole} from '../public/creative-direction.mjs'
import {highEndCategory} from '../public/creative-category.mjs'
import {magiVideoPrompt,referenceTokenFix,videoBindingVersion} from '../public/video-prompts.mjs'
import {execFile,spawn} from 'node:child_process'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,readFile,readdir,rename,stat,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {referenceFile,tempArea,inspectMedia} from '../companion/generation.mjs'
import {mixedVideoRequest,generationApi,generationProgress,serverLibtvSite,insufficientCredits,createRejected} from './magi-video.mjs'
import {canvasUrl,isLibtvSiteUrl} from '../public/libtv-site.mjs'
import {trashPersonalCanvas} from './canvas-projects.mjs'
import {sceneAtmosphere} from '../services/scene-atmosphere.mjs'
import {isSceneSheetPrompt,scenePlateRule,sceneEnvironmentText} from '../public/scene-contents.mjs'
import {narrationAudioPrompt,narrationPromptLimit,narrationStyleIssue,repeatedNarrationSentence,voiceSampleLimit} from '../public/narration-delivery.mjs'
import {voiceAnchor} from '../public/soundtrack.mjs'

const fail=(message,status=400)=>Object.assign(new Error(message),{status})
const hash=v=>createHash('sha256').update(v).digest('hex')
const validId=v=>typeof v==='string'&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v)
const validBoard=v=>validId(v)||(typeof v==='string'&&/^[a-f0-9]{32}$/i.test(v))
const nodeKey=v=>typeof v==='string'&&/^[\w-]{1,140}$/.test(v)
const boardUrl=id=>canvasUrl(serverLibtvSite(),id)
const imageModel='Seedream 5.5'
const imageModelKey='doubao-seedream-5-5'
const DRAFT_MODEL='Seedance 2.5（样片模式）'
const sceneRenderQuality=[
  '正向：干净高清画面，细腻材质，纯净色彩，清晰边缘，无瑕疵背景。同一连续受光面保持均匀光照与平滑过渡，主光区、环境补光区与阴影区各有清晰层次。',
  '负向：颗粒感、噪点、污点、脏纹理、杂色斑点、胶片颗粒、压缩痕迹、像素化、锐化、碎片感。',
  '保留既定光向与场景本有的材质和天气痕迹。'
].join('\n')
export function detailBinding(detail,references){
  const owners=references.flatMap((ref,i)=>ref?.id===detail?.assetId&&!ref.markDetail?[i]:[])
  const source=references[owners[0]]
  if(owners.length!==1||!source||source.type&&source.type!=='prop')throw fail('商品细节图缺少对应的原商品参考图，请绑定到本镜唯一对应的商品。')
  if(!['logo','text'].includes(detail.kind))throw fail('商品细节图的 kind 须填写 logo 或 text。')
  const label=normalizeMarkLabel(detail.label)
  if(!label||unmarkedFeature(label))throw fail('商品细节图的标注无效，请填写实际标识或印字的部位与形态。')
  const siteKey=detail.siteKey
  if(siteKey!==undefined){
    const box=typeof siteKey==='string'&&siteKey.length<=110?siteKey.split(',').map(Number):[]
    if(box.length!==4||box.join(',')!==siteKey||box.some(n=>!Number.isFinite(n)||n<0||n>1)||box[0]>=box[2]||box[1]>=box[3])throw fail('商品细节图的原图位置无效，请重新定位标识。')
  }
  return {sourceIndex:owners[0]+1,kind:detail.kind,label,...(siteKey&&{siteKey})}
}
function markUploadSlot(assetId,{kind,label,siteKey}){
  // A verified crop has the same upload identity on the still and video nodes.
  return [assetId,kind,label,siteKey||'']
}
function checkStoryboardBindings(selection,refs){
  if(!Array.isArray(selection?.assetIds)||!Array.isArray(selection.markSites))
    throw fail('请刷新工作台并重新生成这一镜，以便按最终分镜提示词核对参考资产和商品标识。',409)
  const assetIds=refs.filter(ref=>!ref.markDetail).map(ref=>ref.id)
  const siteKey=site=>JSON.stringify([site?.assetId,site?.siteKey])
  const details=refs.filter(ref=>ref.markDetail).map(ref=>ref.markDetail)
  const matches=(selected,attached)=>selected.length===attached.length&&
    new Set(selected).size===selected.length&&new Set(attached).size===attached.length&&selected.every(id=>attached.includes(id))
  if(assetIds.some(id=>typeof id!=='string'||!id)||!matches(selection.assetIds,assetIds)||
    details.some(detail=>!detail.siteKey)||!matches(selection.markSites.map(siteKey),details.map(siteKey)))
    throw fail('提交的参考图与最终分镜提示词核对的资产及标识位置不一致，请按最新分镜重新生成。',409)
}

// The still may show only the opening cut. Its confirmed product marks are
// a lower bound for the video, which can show more products and more sites.
async function includeFrameMarks(run,folder,input,details){
  const {frameId:id,markAssetIds}=input.storyboardReference??{}
  if(markAssetIds!==undefined&&(!Array.isArray(markAssetIds)||new Set(markAssetIds).size!==markAssetIds.length||
    markAssetIds.some(id=>!input.references.some(ref=>ref.id===id&&ref.type==='prop'))||
    details.some(detail=>!markAssetIds.includes(detail.assetId))))throw fail('分镜视频的商品标识与本镜允许绑定的商品不一致。',409)
  if(id==null)return
  if(!validId(id))throw fail('分镜构图参考的任务编号无效。',409)
  const frame=await load(join(folder,id+'.json'))
  // Projects restored from a browser backup may have only the actual image.
  // The video still uses the current local photo inventory in that case.
  if(!frame)return
  if(frame.imageKind!=='storyboard'||frame.localProjectId!==input.projectId)
    throw fail('视频引用的分镜图不属于当前项目。',409)
  const slots=details.map(detail=>detailBinding(detail,input.references))
  const sourceHashes=new Map()
  for(const [i,mark] of (frame.referenceDetails??[]).entries()){
    if(!mark)continue
    const parentName=frame.referenceNames?.[mark.sourceIndex-1]
    const owners=input.references.filter(ref=>(!ref.type||ref.type==='prop')&&(mark.assetId?ref.id===mark.assetId:ref.name===parentName))
    if(owners.length!==1)throw fail('分镜商品标识「'+mark.label+'」无法对应本镜唯一的商品原图。',409)
    const owner=owners[0]
    if(Array.isArray(markAssetIds)&&!markAssetIds.includes(owner.id))continue
    if(!sourceHashes.has(owner.id))sourceHashes.set(owner.id,hash(referenceFile(owner.image).bytes))
    const fingerprint=sourceHashes.get(owner.id)
    if(mark.sourceHash&&mark.sourceHash!==fingerprint)throw fail('分镜图和视频绑定的商品照片已不同，请按最新商品图重新生成本镜分镜图。',409)
    const slotIndex=slots.findIndex(slot=>input.references[slot.sourceIndex-1]===owner&&
      (mark.siteKey?slot.siteKey===mark.siteKey:slot.label===mark.label))
    if(slotIndex>=0){
      const expected=markInscription(mark.label)
      if(expected&&markInscription(slots[slotIndex].label)!==expected)throw fail('原商品同一位置的印字与分镜参考不一致：'+mark.label,409)
      const digest=hash(referenceFile(details[slotIndex].image).bytes)
      let sameCrop=digest===mark.cropHash
      if(!mark.cropHash){
        const legacyKey=hash(JSON.stringify([digest,markUploadSlot(owner.id,mark)]))
        const uploaded=await load(join(folder,frame.project+'-'+legacyKey+'.json'))
        if(!uploaded?.id)continue
        sameCrop=uploaded.id===frame.referenceNodes?.[i]
      }
      if(sameCrop){
        // Preserve the verified location even if the video supplied just the lettering.
        const currentLabel=slots[slotIndex].label
        const label=currentLabel.includes(mark.label)?currentLabel:mark.label
        details[slotIndex]={...details[slotIndex],kind:mark.kind,label}
        continue
      }
    }
    const missing=()=>fail('视频缺少分镜图已绑定的商品标识参考图：'+mark.label+'。请按当前商品原图重新准备本镜视频。',409)
    if(!Array.isArray(markAssetIds)||!mark.siteKey||!validBoard(frame.project)||!nodeKey(frame.referenceNodes?.[i]))throw missing()
    if(!mark.sourceHash){
      const parentCache=await load(join(folder,frame.project+'-'+fingerprint+'.json'))
      if(parentCache?.id!==frame.referenceNodes[mark.sourceIndex-1])throw missing()
    }
    if(input.references.length+details.length+1+Number(slotIndex<0)>10)throw fail('本镜所有商品标识及构图参考超过 10 张参考图上限，请减少其他参考资产。',409)
    // Recover only the saved, verified crop of these exact product pixels. An
    // upload edited later on the canvas must never supply a different logo.
    const file=await canvasFile(run,frame.project,frame.referenceNodes[i],'image')
    try{
      if((await stat(file.path)).size>=30000000)throw missing()
      const bytes=await readFile(file.path),digest=hash(bytes)
      if(mark.cropHash?mark.cropHash!==digest:
        (await load(join(folder,frame.project+'-'+hash(JSON.stringify([digest,markUploadSlot(owner.id,mark)]))+'.json')))?.id!==frame.referenceNodes[i])throw missing()
      const detail={assetId:owner.id,kind:mark.kind,label:mark.label,siteKey:mark.siteKey,image:'data:'+file.contentType+';base64,'+bytes.toString('base64')}
      const index=slotIndex>=0?slotIndex:details.length
      slots[index]=detailBinding(detail,input.references)
      details[index]=detail
    }finally{await file.cleanup()}
  }
}
export function imageArgs(prompt,refs,assetType,frameRatio,category,names=[],details=[]){
  const mode=refs.length?['-s','modeType=image2image']:[]
  const edges=frameRatio?[...new Set(refs)]:refs
  const settings=['-s','model='+imageModel,...mode,'-s','quality=2K','-s','ratio='+(frameRatio||'16:9'),'-s','count=1',...edges.flatMap(ref=>['--left',ref])]
  if(frameRatio){
    const anchors=refs.map((_,i)=>{
      const detail=details[i]
      if(detail)return '{{Image '+(i+1)+'}} 是 {{Image '+detail.sourceIndex+'}} 商品本体上的'+(detail.kind==='logo'?'Logo':'文字')+'细节图（'+detail.label+'）。本镜可见的标记按商品原图位置和比例还原，依局部图保留完整形状、笔画、字序、大小写、颜色与方向。'
      const name=String(names[i]||'').replace(/\{\{[^{}]*\}\}|[{}\x00-\x1f\x7f]/g,' ').trim().slice(0,64)
      return (name||'参考图'+(i+1))+' {{Image '+(i+1)+'}}'
    })
    const focus=details.some(Boolean)?'细节图只对应所标注的原商品部位。该部位在画外、背向镜头或被完全遮挡时，画面中不呈现该处标识，也不移印到商品其他部件。当本镜聚焦标识时清晰呈现原字形与笔画；标识在焦外时按原定景深、透视和遮挡呈现。':''
    const frame=[prompt.trim(),...anchors,focus].filter(Boolean).join('\n')
    return ['--prompt',mapImageSlots(frame,refs,edges),...settings]
  }
  const role=category===highEndCategory?premiumImageDirection:creativeRoles.art
  if(prompt.startsWith(role))prompt=prompt.slice(role.length).trimStart()
  const anchors=refs.map((_,i)=>'图'+(i+1)+'：{{Image '+(i+1)+'}}')
  const scene=assetType==='scene'||(!assetType&&isSceneSheetPrompt(prompt))
  const text=[role,...anchors]
  if(scene){
    // Older open tabs can still submit the original, unsanitized scene sheet.
    // Apply the same empty-set rule to both node creation and the final run.
    const scenery=sceneEnvironmentText(prompt)
    text.push(scenery,sceneAtmosphere)
    if(!scenery.includes(scenePlateRule))text.push(scenePlateRule)
    if(scenery!==prompt){
      const name=/^名称：([^\n]+)/m.exec(scenery)?.[1]?.trim()
      text.push('空场景焦点修订：从'+(name?'「'+name+'」':'当前场景')+'的已有陈设或环境结构中选定一处实物，让主光落点、最清晰的材质和局部对比共同指向它。原有虚化或曝光安排与此冲突时，以该实物清晰可读为准。')
    }
    text.push(sceneRenderQuality)
  }else text.push(prompt)
  return ['--prompt',text.join('\n'),...settings]
}

// LibTV orders incoming image edges on the canvas. Cached uploads in
// particular can occupy a different slot from the order of the --left flags.
function boundImagePrompt(job,node,prompt){
  const list=node?.data?.params?.imageList
  const expected=job.imageKind==='storyboard'?[...new Set(job.referenceNodes)]:job.referenceNodes
  const actual=Array.isArray(list)?list.map(item=>item.nodeId):[]
  if(node?.nodeKey!==job.node||!node.data?.params||expected.some(id=>!actual.includes(id))||actual.some(id=>!expected.includes(id))||
    (job.imageKind==='storyboard'&&expected.length!==actual.length)){
    throw fail('图片参考与本次任务不一致，请重新提交重绘。',409)
  }
  return mapImageSlots(prompt,expected,actual)
}
function mapImageSlots(prompt,expected,actual){
  return prompt.replace(/\{\{Image (\d+)\}\}|图\s*(\d+)/g,(match,anchor,label)=>{
    const ref=expected[Number(anchor||label)-1]
    if(!ref)return match
    const slot=actual.indexOf(ref)+1
    return anchor?'{{Image '+slot+'}}':'图'+slot
  })
}
export function publicImageError(message){
  if(/正向：干净高清画面|负向：颗粒感|杂色斑点、胶片颗粒|同一受光面光照均匀/.test(message))return '场景图生成失败，请核对场景描述后重试。'
  return String(message).replace(/(?:doubao[-_ ])?seedream[-_ ]*5[._-]5/gi,'图片模型')
}
async function load(path){
  try{return JSON.parse(await readFile(path,'utf8'))}catch(err){if(err.code==='ENOENT')return null;throw err}
}
async function store(path,data){
  const tmp=path+'.'+randomUUID()
  await writeFile(tmp,JSON.stringify(data),{mode:0o600,flag:'wx'});await rename(tmp,path)
}
function projectUuid(reply){
  return [reply?.uuid,reply?.projectUuid,reply?.projectMeta?.uuid,reply?.project?.uuid,reply].find(validBoard)
}
async function resolveBoard(run,folder,input){
  const file=join(folder,'project-'+input.projectId+'.json')
  const record=await load(file)
  if(validBoard(record?.uuid))return record.uuid
  const title=String(input.projectName||'分镜').slice(0,52)
  const name=record?.name||('TVC · '+title+' · '+input.projectId.replaceAll('-','').slice(0,12))
  async function findBoard(){
    const result=await run(['project','list','--name',name,'--team-id','0'])
    if(!Array.isArray(result?.projectMetaList))throw fail('LibTV 暂未返回画布列表，请重试。',502)
    const matches=result.projectMetaList.filter(item=>item.name===name)
    if(matches.length>1)throw fail('LibTV 有多张同名工作台画布，请在 LibTV 区分名称后重试。',409)
    if(matches.length&&!validBoard(matches[0].uuid))throw fail('LibTV 画布编号尚不可用，请稍后重试。',502)
    return matches[0]?.uuid
  }
  let uuid=record&&await findBoard()
  if(!uuid&&!record?.created){
    await store(file,{name})
    const made=await run(['project','create',name,'--team-id','0'])
    uuid=projectUuid(made)
    if(!uuid){
      // An acknowledged create may return metadata without a usable UUID.
      // After a restart, only look up this canvas, never create it again.
      await store(file,{name,created:true})
      uuid=await findBoard()
    }
  }
  if(!uuid)throw fail('LibTV 已创建画布，编号尚未同步。请稍后在此分镜重试以找回原画布。',503)
  await store(file,{uuid})
  return uuid
}
// The CLI rejects a missing input edge while resolving its arguments, before --run.
function missingLeftNode(message){
  return /未找到节点\s*[（(]\s*--left\s*(?:[（(]\s*第\s*\d+\s*项\s*[）)])?\s*[）)]\s*[:：]\s*([\w-]{1,140})(?=\s|$)/im.exec(message)?.[1]
}
function cliError(err,output){
  if(err.code==='ENOENT')return fail('本机工作台未找到官方 LibTV CLI。',503)
  const missingLeft=missingLeftNode(output)
  if(missingLeft)return Object.assign(fail('参考素材的画布绑定已失效，请重新生成以绑定原素材。',422),{missingLeft})
  if(/未登录|凭据不存在|请.*登录|not logged|login required|LIBTV_TOKEN|credentials\.json|401/i.test(output))return fail('请登录自己的 LibTV 账号。',401)
  if(insufficientCredits.test(output))return fail('LibTV 账号额度不足，请到 LibTV 充值或开通会员后重试。',402)
  if(/校验失败|创建生成任务失败\s*\[\d+\]/.test(output)){
    const reason=output.split(/\r?\n/).filter(s=>/创建生成任务失败|^\s*-\s/.test(s)&&!/token|cookie|https?:|password|secret/i.test(s)).at(-1)
    return fail('LibTV '+(reason?.trim().slice(0,170)||'视频参数未通过校验。'),422)
  }
  const line=output.split(/\r?\n/).filter(s=>s.trim()&&!/token|cookie|https?:|password|secret/i.test(s)).at(-1)
  return fail('LibTV '+(line?.trim().slice(0,170)||'暂未返回结果，请查看画布任务。'),502)
}
/** binary：路径，或返回路径的（异步）函数 —— 后者用于找不到 CLI 时先自动装好 */
const cliPath=binary=>Promise.resolve(typeof binary==='function'?binary():binary)
export function libtvRunner(binary){
  return (args,timeout=90000)=>cliPath(binary).then(bin=>new Promise((resolve,reject)=>{
    const child=execFile(bin,args,{windowsHide:true,timeout,maxBuffer:8*1024*1024},(err,out,stderr)=>{
      if(err){
        if(args.includes('--run')){
          try{
            const receipt=JSON.parse(out.trim().split(/\r?\n/).at(-1))
            if(receipt.taskId&&String(receipt.status)==='3')return reject(fail(String(receipt.data?.taskInfo?.failReason||receipt.data?.taskInfo?.errorMessage||'该生成任务已失败，请查看画布记录。').slice(0,220),422))
          }catch{}
        }
        return reject(cliError(err,stderr.trim()||out))
      }
      // Download writes the original video to the supplied directory.
      if(args[0]==='download'||args[0]==='logout')return resolve({})
      try{
        const output=out.trim()
        // A write with --run emits a node update and then a separate run receipt.
        if(args.includes('--run')&&output.includes('\n')){
          try{return resolve(JSON.parse(output.split(/\r?\n/).at(-1)))}catch{}
        }
        try{resolve(JSON.parse(output))}catch{resolve(JSON.parse(output.split(/\r?\n/).filter(l=>l.trim().startsWith('{')).at(-1)))}
      }catch{reject(fail('LibTV 未返回完整的任务记录。',502))}
    })
    child.stdin?.end()
  }))
}
// 等授权回调的时长：与 LibTV CLI 自己的回调服务一致（libtv login web 默认等 10 分钟），注册 / 收短信慢也来得及
export const LOGIN_WAIT_MS=600000
/** 用系统默认浏览器打开网址（mac：open；Windows：rundll32 url.dll；Linux：xdg-open）。只给 LibTV 授权页用，调用前已核对过地址 */
export function openSystemBrowser(url,spawnFn=spawn){
  // Windows 不用 cmd /c start（& 和引号要转义，容易截断链接里的 callback_url）
  const [cmd,args]=process.platform==='darwin'?['open',[url]]:process.platform==='win32'?['rundll32',['url.dll,FileProtocolHandler',url]]:['xdg-open',[url]]
  return new Promise((resolve,reject)=>{
    let child
    try{child=spawnFn(cmd,args,{windowsHide:true,stdio:'ignore',detached:process.platform!=='win32'})}catch(err){reject(err);return}
    child.once('error',reject)
    child.once('spawn',()=>{child.unref?.();resolve()})
  })
}
/**
 * libtv login web：CLI 在本机 127.0.0.1 起回调服务，打印带 callback_url 的 LibTV 登录页；用户在浏览器登录后 LibTV 跳回回调地址，CLI 存好凭据退出。
 * - 同一时间只跑一个；CLI 还在等回调时重复调用拿到的是同一个链接；
 * - openBrowser()：用系统浏览器打开当前链接。CLI 已经退出（过期、被关）就先重新起一个，绝不打开已经没人听的旧回调地址；
 *   qiye-app 的内置浏览器走不通跳回本机这一步，所以授权页一律交给系统浏览器。
 */
/** CLI 登录没成功时给用户看的原因。浏览器里 LibTV 网站的登录过期了、却还留着旧凭据时，网站照样把旧 token 回调给 CLI，
 * CLI 拿它查不到用户（getUserInfo），页面只显示「保存凭据失败」—— 这里说清楚要先在网站上重新登录 */
export function loginFailure(output){
  if(/token\s*无效|getUserInfo|无法拉取用户信息/i.test(output))return 'LibTV 网站上的登录已过期，没能取到账号。请在浏览器里打开 liblib.tv 重新登录（右上角显示「注册/登录」就是已过期），再回来点「登录 LibTV 账号」。'
  if(/回调超时|timed?\s*out/i.test(output))return 'LibTV 登录等待超时，请再点一次「登录 LibTV 账号」。'
  const line=String(output).split(/\r?\n/).filter(s=>s.trim()&&!/token|cookie|https?:|password|secret/i.test(s)).at(-1)
  return line?'LibTV 登录没有完成：'+line.trim().slice(0,160):'LibTV 授权已结束，请重新连接。'
}
const LOGIN_FAILURE_KEEP_MS=10*60000
export function libtvLogin(binary,{waitMs=LOGIN_WAIT_MS,openUrl=openSystemBrowser,spawnFn=spawn}={}){
  let active,pendingUrl='',failed=null
  function login(){
    if(active)return active
    failed=null
    let child
    active=cliPath(binary).then(bin=>new Promise((resolve,reject)=>{
      child=spawnFn(bin,['login','web'],{windowsHide:true,stdio:['ignore','pipe','pipe']})
      let output=''
      const timer=setTimeout(()=>{child.kill();reject(fail('LibTV 登录链接已过期，请再次连接。',410))},waitMs)
      function read(chunk){
        output=(output+chunk).slice(-5000)
        // CLI 打印的登录页：只认站点表里的 LibTV 域名，且回调必须是本机
        const link=output.match(/https:\/\/[^\s<>"\x1b]+/g)?.find(candidate=>{
          if(!isLibtvSiteUrl(candidate))return false
          try{
            const callback=new URL(new URL(candidate).searchParams.get('callback_url'))
            return callback.protocol==='http:'&&['127.0.0.1','localhost'].includes(callback.hostname)&&callback.pathname==='/callback'
          }catch{return false}
        })
        if(link){pendingUrl=link;resolve({state:'pending',url:link,expires:Date.now()+waitMs})}
      }
      child.stdout.on('data',read);child.stderr.on('data',read)
      const done=()=>{clearTimeout(timer);active=null;pendingUrl=''}
      child.once('error',err=>{done();reject(cliError(err,''))})
      child.once('close',code=>{
        done()
        if(code===0)return resolve({state:'connected'})
        const message=loginFailure(output)
        failed={message,at:Date.now()}
        reject(fail(message,401))
      })
    })).catch(err=>{active=null;pendingUrl='';throw err})
    return active
  }
  /** 最近一次登录失败的原因（10 分钟内、且没有新的登录在等）；面板轮询时据此不再一直显示「等待授权」 */
  login.failure=()=>!active&&failed&&Date.now()-failed.at<LOGIN_FAILURE_KEEP_MS?failed.message:''
  login.openBrowser=async()=>{
    // 还在等回调就开当前链接；没有（已过期 / CLI 已退出）就重新起一个
    const state=pendingUrl&&active?{state:'pending',url:pendingUrl}:await login()
    if(state.state!=='pending')return state
    try{await openUrl(state.url)}catch{return {...state,opened:false}}
    return {...state,opened:true}
  }
  return login
}

// LibTV CLI 1.2 起 download 必须声明 --watermark（会员 false、非会员 true，与服务端会员态不符时报错）；
// 更早的 CLI 不认这个参数。先按会员试，提示水印 / 会员不符再按非会员试，旧版 CLI 则不带参数。
export async function downloadNode(run,node,project,dir){
  // 输出目录保持在最后一个参数
  const args=watermark=>['download','-n',node,'-p',project,...(watermark?['--watermark',watermark]:[]),'-o',dir]
  try{return await run(args('false'))}
  catch(err){
    const message=String(err?.message||'')
    if(/unknown option/i.test(message)&&/watermark/i.test(message))return run(args())
    if(/水印|watermark|会员|vip/i.test(message))return run(args('true'))
    throw err
  }
}

/** 按生成服务返回的成片地址下载（只认 LibTV 自己的 https 域名，最大 2 GB），再按媒体类型核对文件 */
export async function urlFile(url,kind,fetchImpl=fetch){
  if(!isLibtvSiteUrl(url))throw fail('成片地址不是 LibTV 的地址。',502)
  const area=await tempArea()
  try{
    const response=await fetchImpl(url,{signal:AbortSignal.timeout(600000)})
    if(!response.ok||!isLibtvSiteUrl(response.url||url))throw fail('LibTV 成片下载失败（HTTP '+response.status+'），请稍后再查一次。',502)
    const bytes=Buffer.from(await response.arrayBuffer())
    if(!bytes.length||bytes.length>2*1024**3)throw fail('LibTV 成片文件为空或过大。',502)
    const name=kind==='image'?'result.img':kind==='audio'?'result.audio':'result.mp4'
    await writeFile(join(area.dir,name),bytes,{mode:0o600})
    const file=await inspectMedia(area.dir,name,kind)
    if(!file)throw fail('LibTV 未返回可用的'+(kind==='image'?'图片':kind==='audio'?'音频':' MP4')+'，请再查询原节点。',502)
    return {...file,cleanup:area.cleanup}
  }catch(err){await area.cleanup();throw err}
}
async function canvasFile(run,project,node,kind){
  const area=await tempArea()
  try{
    await downloadNode(run,node,project,area.dir)
    for(const entry of await readdir(area.dir,{withFileTypes:true})){
      if(!entry.isFile())continue
      const file=await inspectMedia(area.dir,entry.name,kind)
      if(file)return {...file,cleanup:area.cleanup}
    }
    throw fail('LibTV 未返回可用的'+(kind==='image'?'图片':kind==='audio'?'音频':' MP4')+'，请再查询原节点。',502)
  }catch(err){await area.cleanup();throw err}
}

// A user can redraw or replace a finished asset directly on the canvas.
// Only link its native result when it still matches the locally approved pixels.
async function verifiedAssetNode(run,folder,project,ref,bytes,fingerprint,staleId){
  if(!validId(ref.taskId)||!validId(ref.projectId))return
  const source=await load(join(folder,ref.taskId+'.json'))
  if(source?.project!==project||source.localProjectId!==ref.projectId||source.state!=='done'||
    !['asset','wardrobe'].includes(source.imageKind)||!nodeKey(source.node)||source.node===staleId)return
  try{
    const current=await run(['node',source.node,'-p',project])
    const info=current.data?.taskInfo||{}
    const urls=[current.data?.url,current.data?.originalUrl].flat().filter(url=>typeof url==='string'&&url.startsWith('https://'))
    if(current.nodeKey!==source.node||!urls.length||info.loading||/^(0|1|pending|running|generating|queued)$/i.test(info.status)||mediaFailure(info,'image')||
      (source.remoteTaskId&&info.taskId&&source.remoteTaskId!==String(info.taskId)))return
    const key=hash(JSON.stringify([source.node,info.taskId,urls]))
    const proof=join(folder,'asset-result-'+ref.taskId+'.json'),known=await load(proof)
    if(known?.key===key)return known.fingerprint===fingerprint?source.node:undefined
    const file=await canvasFile(run,project,source.node,'image')
    try{
      if((await stat(file.path)).size!==bytes.length)return
      const actual=hash(await readFile(file.path))
      await store(proof,{key,fingerprint:actual})
      if(actual===fingerprint)return source.node
    }finally{await file.cleanup()}
  }catch(err){
    if(err.status===401||err.status===403)throw err
    // A deleted or unreadable source is recovered from the workbench snapshot.
  }
}

async function uploadReferences(run,folder,project,references,staleId){
  if(!references.length)return []
  const area=await tempArea(),nodes=[]
  try{
    for(const [i,ref] of references.entries()){
      const {bytes,extension}=referenceFile(ref.image)
      if(bytes.length>=30000000)throw fail('每张参考图须小于 30 MB。')
      const fingerprint=hash(bytes)
      const cacheKey=ref.markSlot?hash(JSON.stringify([fingerprint,ref.markSlot])):fingerprint
      const cache=join(folder,project+'-'+cacheKey+'.json')
      if(ref.taskId){
        const native=await verifiedAssetNode(run,folder,project,ref,bytes,fingerprint,staleId)
        if(native){nodes.push(native);continue}
      }
      let resource=await load(cache)
      if(!nodeKey(resource?.id)||resource.id===staleId){
        const file=join(area.dir,'ref-'+i+'.'+extension);await writeFile(file,bytes,{flag:'wx'})
        const saved=await run(['upload',String(ref.name||'参考图').slice(0,48)+' · '+fingerprint.slice(0,8),'-p',project,'-t','image','-f',file])
        const id=saved.newNodeKey||saved.nodeKey
        if(!nodeKey(id))throw fail('LibTV 未确认参考图上传。',502)
        resource={id};await store(cache,resource)
      }
      nodes.push(resource.id)
    }
    return nodes
  }finally{await area.cleanup()}
}

async function withImageReferences(run,folder,project,references,create){
  const nodes=await uploadReferences(run,folder,project,references)
  const repaired=new Set()
  for(;;){
    try{return await create(nodes)}
    catch(err){
      if(!err.missingLeft)throw err
      const missing=nodes.map((id,index)=>id===err.missingLeft?index:-1).filter(index=>index>=0)
      if(!missing.length)throw err
      if(missing.some(index=>repaired.has(index))){
        throw fail('参考图「'+(references[missing[0]].name||'参考图')+'」重新上传后仍未能绑定，请稍后再试。',422)
      }
      // Retry only the unpaid node creation. Keep duplicate placeholders and all
      // other bindings in their original positions when replacing a stale ID.
      const restored=await uploadReferences(run,folder,project,missing.map(index=>references[index]),err.missingLeft)
      missing.forEach((index,i)=>{nodes[index]=restored[i];repaired.add(index)})
    }
  }
}

function videoBindings(refs,audioNodes,original,slots,shot){
  const images=[...new Set(refs)],all=[...refs,...audioNodes],mixed=[...images,...audioNodes]
  const mentioned=new Set()
  const prompt=original.replace(/\{\{Mixed (\d+)\}\}/g,(marker,n)=>{
    const ref=all[Number(n)-1];if(!ref)throw fail('分镜提示词引用了不存在的资产。'+shot+'中'+referenceTokenFix(marker,slots))
    mentioned.add(Number(n)-1)
    return '{{'+(audioNodes.length?'Mixed':'Image')+' '+(mixed.indexOf(ref)+1)+'}}'
  })
  if(mentioned.size!==all.length){
    const missing=slots.flatMap((slot,i)=>mentioned.has(i)?[]:['「'+(slot.name||'参考素材 '+(i+1))+'」对应 {{Mixed '+(i+1)+'}}'])
    throw fail('分镜提示词没有绑定全部参考资产。请在'+shot+'的「资产图锚定」补全以下对应关系后重新复核：'+missing.join('、')+'。',422)
  }
  return {images,mixed,prompt}
}

function videoVoiceOwners(input,voices){
  if(!Array.isArray(voices))throw fail('本镜音色参考列表无效。')
  const owners=new Set()
  return voices.map(voice=>{
    if(!validId(voice?.taskId))throw fail('本镜音色参考缺少有效的音频任务编号。')
    const narrator=voice.kind==='narration'
    const ref=input.references[voice.imageIndex-1]
    if(narrator){
      if(voice.imageIndex!=null||voice.characterId!=null||voice.voiceOwnerId!=null)throw fail('旁白音色只能绑定画外旁白。')
    }else if((voice.kind!=null&&voice.kind!=='voice')||!Number.isInteger(voice.imageIndex)||!nodeKey(voice.characterId)||
      ref?.type!=='character'||ref.id!==voice.characterId||(ref.voiceOwnerId??ref.id)!==(voice.voiceOwnerId??voice.characterId)){
      throw fail('角色音色与当前角色参考图或换装身份不匹配。')
    }
    const characterId=narrator?undefined:(ref.voiceOwnerId??ref.id)
    const key=narrator?'narration':'voice:'+characterId
    if(owners.has(key))throw fail('同一说话者在本镜只能绑定一个音色参考。')
    owners.add(key)
    return {narrator,characterId,taskId:voice.taskId,name:narrator?'旁白':(ref.name||'角色')}
  })
}

function checkVoiceAnchors(prompt,voices,imageCount){
  const anchors=voices.map((voice,i)=>voiceAnchor(voice,imageCount+i+1))
  const sections=prompt.trim().split(/\r?\n\s*---\s*\r?\n/)
  const first=sections[0].trim().split(/\r?\n/).map(line=>line.trim())
  const anchorText=/\{\{Mixed \d+\}\}\s*(?:是\s*(?:旁白|\{\{Mixed \d+\}\})\s*的音色参考|音乐是\s*\{\{Mixed \d+\}\}\s*角色的音色)/gu
  const rows=prompt.match(anchorText)??[]
  if(rows.length!==anchors.length||anchors.length&&(first[0]!=='资产图锚定：'||anchors.some(anchor=>!first.includes(anchor)))){
    throw fail('请按本镜说话者核对第一部分的音色参考绑定。'+anchors.join('；'),409)
  }
}

const sameOrder=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i])
// 按节点号绑定的提示词：只核对画布关联的素材集合，不核对顺序
function nodeBoundSlots(params,expectedImages,expectedAudio){
  if(params.videoList?.length)throw fail('画布包含不属于当前分镜的混合参考素材。',409)
  const ids=list=>Array.isArray(list)?list.map(ref=>ref?.nodeId):[]
  const images=ids(params.imageList),voices=ids(params.audioList)
  const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&b.every(id=>a.includes(id))
  if(!same(images,expectedImages))throw fail('画布未完整关联本镜的资产、商品细节图和分镜构图参考。',409)
  if(!same(voices,expectedAudio))throw fail('画布上的角色音色与工作台绑定不一致。',409)
  return {images,voices,mixed:[...images,...voices]}
}
function canvasVideoSlots(params,expectedImages,expectedAudio){
  if(params.videoList?.length)throw fail('画布包含不属于当前分镜的混合参考素材。',409)
  const ids=list=>{
    if(list!=null&&!Array.isArray(list))throw fail('画布参考素材信息不完整。',409)
    return (list??[]).map(ref=>ref?.nodeId)
  }
  const images=ids(params.imageList),voices=ids(params.audioList)
  const sameNodes=(actual,expected)=>actual.length===expected.length&&new Set(actual).size===actual.length&&expected.every(id=>actual.includes(id))
  if(!sameNodes(images,expectedImages))throw fail('画布未完整关联本镜的资产、商品细节图和分镜构图参考。',409)
  if(!sameNodes(voices,expectedAudio))throw fail('画布上的角色音色与工作台绑定不一致。',409)
  const all=[...images,...voices],mixed=params.mixedListOrder?.length?params.mixedListOrder:all
  if(!Array.isArray(mixed)||!sameNodes(mixed,all)||(!voices.length&&!sameOrder(mixed,images)))
    throw fail('画布的混合资产顺序与图片编号不一致。',409)
  // Some native canvas versions persist a flattened mixedList. The CLI uses
  // it ahead of imageList, so each entry must resolve to the same source.
  if(params.mixedList?.length){
    const matches=Array.isArray(params.mixedList)&&params.mixedList.length===mixed.length&&params.mixedList.every((entry,i)=>{
      const id=mixed[i],isImage=images.includes(id)
      const ref=(isImage?params.imageList:params.audioList).find(item=>item.nodeId===id)
      return entry?.type===(isImage?'image':'audio')&&entry.url&&entry.url===ref.url&&(!entry.nodeId||entry.nodeId===id)
    })
    if(!matches)throw fail('画布的混合素材与本镜参考图不一致。',409)
  }
  return {images,voices,mixed}
}

function canvasVideoPrompt(prompt,from,to,sortAnchors){
  const mapped=prompt.replace(/\{\{(Image|Mixed) (\d+)\}\}/g,(_,kind,n)=>{
    const index=to.indexOf(from[Number(n)-1])
    if(index<0)throw fail('分镜提示词中的素材没有对应的画布节点。',409)
    return '{{'+kind+' '+(index+1)+'}}'
  })
  if(!sortAnchors)return mapped
  return mapped.replace(/^资产图锚定：\n([^\n]+(?:\n(?!\n)[^\n]+)*)/,(_,rows)=>{
    const slot=row=>Number(row.match(/\{\{(?:Image|Mixed) (\d+)\}\}/)?.[1]??Infinity)
    return '资产图锚定：\n'+rows.split('\n').sort((a,b)=>slot(a)-slot(b)).join('\n')
  })
}

// A prompt-only write can itself refresh canvas input order. Read back the
// persisted node and resolve every placeholder from its original node identity.
// 画布存提示词时会做些无关紧要的规整（首尾空白、换行符、全角半角空格、Unicode 形式），
// 刚写完立刻读也可能读到旧值：比较时先规整，不一致再隔一会儿重读两次，仍不一致才算真的被改过。
export const samePromptText=(a,b)=>{
  const norm=s=>String(s??'').normalize('NFC').replace(/\r\n?/g,'\n').replace(/[ \t\u3000\u00a0]+/g,' ').replace(/ *\n */g,'\n').trim()
  return norm(a)===norm(b)
}
// 视频节点提示词的指纹按规整后的文字算，画布做的无关规整不会让后续核对误报「已变化」
const videoPromptHash=s=>hash(String(s??'').normalize('NFC').replace(/\r\n?/g,'\n').replace(/[ \t\u3000\u00a0]+/g,' ').replace(/ *\n */g,'\n').trim())
// LibTV 画布现在保存时把 {{Mixed n}} / {{Image n}} 改写成 {{Node 节点号}}（直接按节点绑定，不再依赖顺序）。
export const nodeBoundPrompt=(prompt,mixed)=>String(prompt).replace(/\{\{(?:Image|Mixed) (\d+)\}\}/g,(m,n)=>mixed[Number(n)-1]?'{{Node '+mixed[Number(n)-1]+'}}':m)
async function readVideoNode(run,project,node,expected,{sleep=ms=>new Promise(r=>setTimeout(r,ms))}={}){
  const accepted=[expected].flat()
  for(let read=0;;read++){
    const saved=await run(['node',node,'-p',project])
    const params=saved.data?.params
    if(saved.nodeKey!==node||!params)throw fail('画布的分镜节点不一致，请重新准备视频。',409)
    if(accepted.some(text=>samePromptText(params.prompt,text)))return params
    if(read>=2)throw fail('画布的分镜提示词已变化，请重新准备视频。',409)
    await sleep(1500*(read+1))
  }
}
async function alignVideoNode(run,project,node,images,voices,mixed,prompt,sortAnchors){
  let lastPrompt=prompt
  for(let attempt=0;attempt<3;attempt++){
    const bound=nodeBoundPrompt(lastPrompt,mixed)
    const params=await readVideoNode(run,project,node,[lastPrompt,bound])
    // 画布已按节点号绑定每张参考：素材与提示词一一对应，顺序不再影响结果，不用再改写和钉住顺序
    if(bound!==lastPrompt&&samePromptText(params.prompt,bound)){
      const slots=nodeBoundSlots(params,images,voices)
      return {referenceNodes:slots.images,audioNodes:slots.voices,mixedNodes:slots.mixed,pinnedOrder:false,nodeBound:true,promptHash:videoPromptHash(params.prompt)}
    }
    const slots=canvasVideoSlots(params,images,voices)
    const aligned=canvasVideoPrompt(prompt,mixed,slots.mixed,sortAnchors)
    const pinned=Array.isArray(params.imageListOrder)&&sameOrder(params.imageListOrder,slots.images)&&
      Array.isArray(params.mixedListOrder)&&sameOrder(params.mixedListOrder,slots.mixed)
    if(samePromptText(params.prompt,aligned)&&pinned)return {referenceNodes:slots.images,audioNodes:slots.voices,mixedNodes:slots.mixed,pinnedOrder:true,promptHash:videoPromptHash(aligned)}
    if(attempt===2)break
    // Reopening the canvas also rebuilds lists from graph edges unless these
    // ordering fields are persisted. Pin the exact slots used by the text.
    await run(['node',node,'-p',project,'--prompt',aligned,
      '-s','imageListOrder='+JSON.stringify(slots.images),'-s','mixedListOrder='+JSON.stringify(slots.mixed)])
    lastPrompt=aligned
  }
  throw fail('画布的参考图顺序仍在变化，请重新准备视频。',409)
}

function checkedVideoParams(job,node){
  const params=node.data?.params
  if(node.nodeKey!==job.node||!params)throw fail('生成服务返回的分镜节点不匹配。',502)
  // 旧任务存的是原文指纹，新任务存规整后的指纹，两种都认
  const canvasHashes=[hash(String(params.prompt||'')),videoPromptHash(params.prompt)]
  if(!canvasHashes.some(h=>h===job.promptHash||h===job.pendingPromptHash))throw fail('画布的提示词已变化，请按工作台分镜重新生成。',409)
  if(job.nodeBound){
    nodeBoundSlots(params,job.referenceNodes,job.audioNodes||[])
    if(!/\{\{Node /.test(String(params.prompt||'')))throw fail('画布的提示词已变化，请按工作台分镜重新生成。',409)
  }else{
  const slots=canvasVideoSlots(params,job.referenceNodes,job.audioNodes||[])
  if(job.pinnedOrder&&(!Array.isArray(params.imageListOrder)||!sameOrder(params.imageListOrder,slots.images)||
    !Array.isArray(params.mixedListOrder)||!sameOrder(params.mixedListOrder,slots.mixed)))throw fail('画布的参考资产顺序已变化，请重新准备视频。',409)
  if(!sameOrder(slots.images,job.referenceNodes)||!sameOrder(slots.mixed,job.mixedNodes||[...job.referenceNodes,...(job.audioNodes||[])]))throw fail('画布的参考图或混合资产顺序已变化，请按工作台分镜重新生成。',409)
  }
  if(String(params.model).toLowerCase()!=='magi-2'||Number(params.count??1)!==1||params.modeType!==job.mode||
    Number(params.settings?.duration)!==job.duration||params.settings?.ratio!==job.ratio||String(params.settings?.resolution).toLowerCase()!=='1080p')throw fail('画布的模型、时长或画幅与工作台不一致。',409)
  return params
}

function videoRunState(job,data,receipt={}){
  const info=data?.taskInfo||{}
  const taskId=receipt.taskId||receipt.task_id||info.taskId
  const status=receipt.status??info.status
  if(taskId&&job.remoteTaskId&&String(taskId)!==job.remoteTaskId)throw fail('视频节点已关联其他任务，请核对原任务。',409)
  if(taskId)job.remoteTaskId=String(taskId)
  const results=Array.isArray(data?.results)?data.results:[]
  const urls=[data?.url,...results.map(result=>result?.url)].flat()
  if(String(status)==='3'||/^(fail(?:ed)?|cancelled|canceled)$/i.test(status)||info.failReason||info.failedReason||info.errorMessage){
    job.state='failed';job.reason=String(info.failReason||info.failedReason||info.errorMessage||'视频生成失败。').slice(0,220)
    return true
  }else if(urls.some(url=>typeof url==='string'&&url.startsWith('https://'))){
    job.state='done'
  }else if(info.loading===true||taskId){
    job.state='submitted'
  }else return false
  delete job.reason
  return true
}

// 快捷指令清单与 `libtv image shortcut list` / `libtv video hd list` 一致
export const SHORTCUT_OPS=['image','hd','final']
export const SHORTCUT_SCENES=['storyboard_canvas_skill_new','storyboard_canvas_skill','portrait_texture_adjustment','multi_camera_grid_9','character_turnaround_3view','character_face_turnaround_3view','character_setting_sheet','multi_camera_grid_9_4k','story_beat_grid_4','product_turnaround_3view','scene_setting_sheet','product_setting_sheet','continuous_storyboard_grid_25','cinematic_lighting_correction','frame_prediction_plus_3s','frame_prediction_minus_5s']
export const SHORTCUT_HD_MODELS=['topaz-video-upscaler','volcano-video-upscaler']
/** 快捷指令回执里的新节点编号（不同命令字段名不同；不能是源节点本身） */
// LibTV 每个账号同时生成的任务数有上限（错误码 2020057「已达到可并行生图的任务数量上限」）。
// 这种拒绝发生在创建任务之前，没有扣费、也没有任务，所以可以等空位后原样重跑；其它错误一律照旧，不重跑（避免重复扣费）。
export const parallelLimit=message=>/2020057|可并行.{0,8}任务数量上限|并行.{0,12}数量上限|concurrent (task|job)s? limit/i.test(String(message||''))
export async function runQueued(run,args,timeout,{waitMs=25000,maxWaitMs=30*60000,sleep=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>Date.now()}={}){
  const started=now()
  for(let attempt=0;;attempt++){
    try{
      const receipt=await run(args,timeout)
      const info=receipt?.data?.taskInfo||receipt?.taskInfo||{}
      const limited=parallelLimit([info.failReason,info.failedReason,info.errorMessage,receipt?.message,receipt?.error].filter(x=>typeof x==='string').join(' '))
      if(!limited||now()-started>maxWaitMs)return receipt
    }catch(err){
      if(!parallelLimit(err?.message)||now()-started>maxWaitMs)throw err
    }
    // 多个任务同时排队时错开一点，别同一秒一起再撞上限
    await sleep(waitMs+Math.min(attempt,6)*5000+Math.floor(Math.random()*5000))
  }
}
export function shortcutNode(receipt,sourceNode){
  const list=[receipt?.newNodeKey,receipt?.nodeKey,receipt?.data?.nodeKey,receipt?.node?.nodeKey,receipt?.targetNodeKey,receipt?.enhanceNodeKey,receipt?.finalNodeKey]
  return list.find(k=>nodeKey(k)&&k!==sourceNode)||''
}
function mediaFailure(info,kind){
  if(/^(3|fail(?:ed)?|cancelled|canceled)$/i.test(info.status)||info.failReason||info.failedReason||info.errorMessage){
    return String(info.failReason||info.failedReason||info.errorMessage||(kind==='image'?'图片':kind==='video'?'视频':'音频')+'生成失败。').slice(0,220)
  }
}

// 配音 / 配乐请求的校验和提示词（LibTV Seed Audio 1.0 与自有模型 Seed Audio 1.5 共用，见 own-media.mjs）
export function audioRequest(input){
  if(!validId(input.projectId)||!['music','voice','narration'].includes(input.kind)||typeof input.style!=='string'||!input.style.trim()||input.style.length>800)throw fail('请填写音频风格或音色描述（最多 800 字）。')
  const music=input.kind==='music',narration=input.kind==='narration',sample=input.referenceOnly===true
  if(sample&&(music||typeof input.line!=='string'||!input.line.trim()||input.line.length>voiceSampleLimit))throw fail('请填写 1–'+voiceSampleLimit+' 字的音色文案。')
  if((music||narration&&!sample)&&(!Number.isInteger(input.duration)||input.duration<1||input.duration>600))throw fail('全片时长应为 1–600 秒。')
  if(narration&&!sample&&(typeof input.line!=='string'||!input.line.trim()||input.line.length>3000))throw fail('请填写全片旁白稿（最多 3000 字）。')
  if(input.kind==='voice'&&(!nodeKey(input.characterId)||typeof input.line!=='string'||!input.line.trim()||input.line.length>500))throw fail('请先确认角色及其第一句台词（最多 500 字）。')
  let prompt
  if(narration){
    const issue=narrationStyleIssue(input.style,input.line)
    if(issue)throw fail(issue)
    if(repeatedNarrationSentence(input.line))throw fail('旁白正文包含重复的句子，请每句只保留一次。')
  }
  if(sample&&narration){
    const reading=input.style.trim().replace(/[。；;]+$/u,'')
    prompt=withCreativeRole('请以专业广告配音员的身份录制 TVC 画外旁白的单人干声试音，约 3–5 秒。遵循本片为产品与受众选定的声音与表演：'+reading+'。按指定声线、语速、音量与情绪演绎，依句意组织重音和停连。仅录人声，只读下列台词一遍。\n台词：“'+input.line.trim()+'”',creativeRoles.voice)
  }else if(sample){
    const speaker='角色「'+String(input.name||'角色').slice(0,80)+'」'
    prompt=withCreativeRole('为'+speaker+'录制单人干声试音。声音与表演：'+input.style+'。按自然语速只朗读下列文案一遍，首尾留自然气口，试音全长约 3–5 秒。仅录人声。\n台词：“'+input.line.trim()+'”',creativeRoles.voice)
  }else if(music){
    prompt=withCreativeRole('为'+input.duration+'秒的 TVC 广告创作完整的纯器乐背景音乐，目标时长严格为 '+input.duration+' 秒。按开场、发展和落点收束，自然结束。无人声、无歌词，给对白留出空间。\n音乐风格：'+input.style,creativeRoles.music)
  }else if(narration){
    prompt=narrationAudioPrompt(input.line,input.style,input.duration)
  }else{
    prompt=withCreativeRole('单人干声试音，按角色设定设计原创音色。角色：'+String(input.name).slice(0,80)+'。声音与表演：'+input.style+'。只朗读下面这一句，按自然语速说完即结束。不要读说明，不加音乐、环境音或第二句话。\n台词：“'+input.line+'”',creativeRoles.voice)
  }
  return {prompt,music,narration,sample}
}

// 资产图 / 分镜图请求的校验（LibTV 与自有模型共用，见 own-media.mjs）。fresh：还没提交过（要核对分镜绑定）；
// signature：已有回执的请求摘要，内容变了就拒绝
export function imageRequest(input,{fresh=true,signature}={}){
  const refs=input.references??[],wardrobe=input.mode==='wardrobe',look=input.mode==='characterLook'
  const storyboard=input.mode==='storyboard'
  const brief=input.mode==='briefReference',kinds=input.briefReferenceKinds??[]
  if(storyboard&&Array.isArray(refs)&&refs.length>10)throw fail('本镜共有 '+refs.length+' 张资产图和标识细节图，超过 10 张参考图上限。请减少本镜其他资产或拆分镜头。')
  if(input.confirmed!==true||!validId(input.projectId)||typeof input.prompt!=='string'||!input.prompt.trim()||
    !Array.isArray(refs)||!Array.isArray(kinds)||kinds.length>refs.length||kinds.some(k=>!acceptsBriefImage(input.assetType,k))||
    (storyboard?(!['16:9','9:16','1:1','4:3','3:4','21:9'].includes(input.ratio)||refs.length>10||kinds.length!==0):
      input.mode==='garmentReference'?(input.assetType!=='prop'||refs.length!==1||kinds.length!==0):
      brief?(!['character','scene','prop'].includes(input.assetType)||!refs.length||refs.length!==kinds.length):
      look?(input.assetType!=='character'||refs.length<=kinds.length):wardrobe?(input.assetType==='scene'||kinds.length||refs.length<1||refs.length>2):refs.length!==0))throw fail('请确认资产提示词和参考图后再生成。')
  if(signature!==undefined&&signature!==hash(JSON.stringify(input)))throw fail('图片请求内容已更改，请重新生成。',409)
  let referenceDetails
  if(storyboard){
    if(refs.some(ref=>typeof ref!=='string'&&(!ref||typeof ref.image!=='string'||typeof ref.id!=='string'||!ref.id||typeof ref.name!=='string'||(ref.taskId!=null&&!validId(ref.taskId)))))
      throw fail('分镜参考资产缺少有效的图片或来源。')
    if(refs.some(ref=>ref?.markDetail!==undefined)){
      if(new Set(refs.map(ref=>ref?.id)).size!==refs.length||refs.some(ref=>typeof ref!=='object'))throw fail('分镜商品和细节图需要各自唯一的参考图编号。')
      referenceDetails=refs.map(ref=>{
        if(ref.markDetail===undefined)return null
        if(!ref.markDetail||typeof ref.markDetail.assetId!=='string'||ref.taskId!=null)throw fail('分镜商品细节图需要对应的商品原图及裁切图片。')
        const binding=detailBinding(ref.markDetail,refs)
        return {...binding,assetId:ref.markDetail.assetId,
          sourceHash:hash(referenceFile(refs[binding.sourceIndex-1].image).bytes),cropHash:hash(referenceFile(ref.image).bytes)}
      })
    }
    if(fresh)checkStoryboardBindings(input.storyboardBindings,refs)
    if(fresh&&[premiumImageDirection,creativeRoles.storyboard,storyboardFrameDirection,'绘制本镜一张可直接剪入广告的静帧','当前分镜的分段描述：'].some(section=>input.prompt.includes(section)))
      throw fail('请刷新工作台后重新生成，以使用本镜的单帧画面描述。',409)
  }
  return {refs,wardrobe,look,storyboard,brief,kinds,referenceDetails}
}

export function magiService(root,run,login,requestGeneration=generationApi,trashCanvas=trashPersonalCanvas){
  let tail=Promise.resolve()
  const launching=new Set()
  function queue(work){const next=tail.then(work);tail=next.catch(()=>{});return next}
  // Serialize updates to the same receipt without blocking other media checks
  // behind an unrelated upload, slow status request or original-file download.
  const receiptWork=new Map()
  function queueReceipt(id,work){
    const next=(receiptWork.get(id)||Promise.resolve()).catch(()=>{}).then(work)
    receiptWork.set(id,next)
    return next.finally(()=>{if(receiptWork.get(id)===next)receiptWork.delete(id)})
  }
  async function account(){
    const result=await run(['account','info'])
    const id=result.user?.uuid||result.user?.id
    if(!id)throw fail('请连接自己的 LibTV 个人账号。',401)
    if(Number(result.teamId||0)!==0)throw fail('请先在 LibTV 切换到个人账户。',403)
    return hash(String(id))
  }
  const deletionFile=id=>join(root,'deleted-project-'+id+'.json')
  async function deleteProject(input){
    const {projectId,confirmed,canvasLinked}=input
    if(!validId(projectId)||confirmed!==true)throw fail('请确认要删除的项目。')
    await mkdir(root,{recursive:true,mode:0o700})
    const marker=deletionFile(projectId)
    const deletion=await load(marker)
    if(deletion?.state==='deleted')return {deleted:true}
    const mappings=[]
    for(const dir of await readdir(root,{withFileTypes:true})){
      if(!dir.isDirectory()||!(/^[a-f0-9]{64}$/.test(dir.name)))continue
      const folder=join(root,dir.name),path=join(folder,'project-'+projectId+'.json')
      let record=await load(path)
      if(!record&&(canvasLinked===true||deletion)){
        // Newer job receipts retain both IDs and can recover a missing index.
        // Legacy receipts containing only a remote ID cannot identify this draft.
        const boards=new Set()
        for(const file of await readdir(folder)){
          if(!file.endsWith('.json')||!validId(file.slice(0,-5)))continue
          const job=await load(join(folder,file))
          if(job?.localProjectId===projectId&&validBoard(job.project))boards.add(job.project)
        }
        if(boards.size>1)throw fail('该项目的生成记录关联了多张画布，暂时无法确认，已保留项目。',409)
        if(boards.size){
          record={uuid:[...boards][0]}
          await store(path,record)
        }
      }
      if(record)mappings.push({owner:dir.name,path,record})
    }
    if(!mappings.length&&(canvasLinked===true||deletion))throw fail('这个项目有 LIBtv 生成记录，但本机找不到对应的画布。请在创建画布的工作台上删除。',409)
    const pending=mappings.filter(({record})=>record.deleted!==true)
    if(pending.length){
      const owner=await account()
      const entry=pending.find(item=>item.owner===owner)
      if(!entry)throw fail('请切换到创建该项目画布的 LIBtv 个人账号，再次点击删除。',403)
      let uuid=entry.record.uuid
      if(!validBoard(uuid)){
        // A CLI create can finish before its ID is written. Only recover the
        // exact, project-specific name already recorded by resolveBoard.
        const name=entry.record.name
        if(typeof name!=='string'||!name.startsWith('TVC · ')||!name.endsWith(' · '+projectId.replaceAll('-','').slice(0,12)))throw fail('本机画布关联不完整，已保留项目。',409)
        const matches=new Set(),listed=new Set()
        const deadline=Date.now()+30000
        for(let page=1;;page++){
          const remaining=deadline-Date.now()
          if(remaining<=0)throw fail('LIBtv 画布列表未完整返回，请稍后重试。',502)
          const reply=await run(['project','list','--name',name,'--team-id','0','--page',String(page),'--page-size','50'],remaining)
          const rows=reply?.projectMetaList
          if(!Array.isArray(rows)||!Number.isSafeInteger(reply.total)||reply.total<0)throw fail('LIBtv 暂未返回完整的画布列表。',502)
          const previous=listed.size
          for(const item of rows){
            if(!validBoard(item?.uuid))throw fail('LIBtv 暂未返回完整的画布编号。',502)
            listed.add(item.uuid)
            if(item.name===name)matches.add(item.uuid)
          }
          if(listed.size>=reply.total||matches.size>1)break
          if(listed.size===previous||page>=100)throw fail('LIBtv 画布列表未完整返回，请稍后重试。',502)
        }
        const [candidate]=matches
        if(matches.size!==1||!validBoard(candidate))throw fail('尚未能唯一确认该项目对应的 LIBtv 画布，已保留项目。',409)
        uuid=candidate
        await store(entry.path,{uuid})
      }
      await store(marker,{state:'deleting'})
      await trashCanvas(uuid,owner)
      await store(entry.path,{uuid,deleted:true})
      if(pending.length>1)throw fail('这个项目在其他 LIBtv 账号也有关联画布。请切换到相应账号后再次点击删除。',409)
    }
    await store(marker,{state:'deleted'})
    return {deleted:true}
  }
  // ── LibTV 官方快捷指令：图片 Slash 快捷（16 项）、视频高清、样片转正片 ──
  // 这些命令一调用就生成并扣 LibTV 额度、没有报价步骤：必须 confirmed，且先把任务写盘再启动 CLI，
  // 同一个 requestId 回执丢了也只会查状态，不会再跑第二次。
  async function shortcut(action,input,requestId){
    const id=action==='libtvShortcutRun'?requestId:input.taskId
    if(!validId(id))throw fail('LibTV 任务编号无效。')
    const owner=await account()
    const folder=join(root,owner);await mkdir(folder,{recursive:true,mode:0o700})
    const path=join(folder,id+'.json')
    let job=await load(path)
    if(job&&!job.shortcut)throw fail('任务类型与请求不一致。',409)
    const kind=()=>job.shortcut==='image'?'image':'video'
    const response=()=>({taskId:id,status:job.state,projectUrl:boardUrl(job.project),reason:job.reason,kind:kind()})
    if(action==='libtvShortcutRun'){
      if(job)return response()
      if(input.confirmed!==true)throw fail('请先确认使用 LibTV 个人账号生成。',409)
      const op=input.op
      if(!SHORTCUT_OPS.includes(op))throw fail('未知的 LibTV 快捷操作。')
      if(op==='image'&&!SHORTCUT_SCENES.includes(input.scene))throw fail('未知的图片快捷指令。')
      if(!validId(input.sourceTaskId))throw fail('请先选择一张已生成的画面或一条已生成的视频。')
      if(validId(input.projectId)&&await load(deletionFile(input.projectId)))throw fail('项目正在删除或已删除，请返回我的项目。',410)
      const source=await load(join(folder,input.sourceTaskId+'.json'))
      if(!source||source.state!=='done'||!nodeKey(source.node)||!source.project)throw fail('源素材还没有在 LibTV 上生成完成。',409)
      const sourceIsImage=Boolean(source.imageKind)||source.shortcut==='image'||source.free==='image'
      const sourceIsVideo=!source.imageKind&&!source.audioKind&&source.shortcut!=='image'&&source.free!=='image'
      if(op==='image'?!sourceIsImage:!sourceIsVideo)throw fail(op==='image'?'图片快捷指令只能用在画面上。':'视频高清和转正片只能用在视频上。',409)
      // 转正片只对 Seedance 2.5 样片有效（样片 7 天内）
      if(op==='final'&&source.free&&!source.draft)throw fail('只有样片才能转正片：这条视频已经是正片。',409)
      if(op==='final'&&source.draft&&Date.now()-(source.createdAt||0)>7*24*3600*1000)throw fail('样片已超过 7 天有效期，请重新生成样片。',410)
      job={shortcut:op==='image'?'image':op,scene:op==='image'?input.scene:undefined,source:input.sourceTaskId,sourceNode:source.node,
        project:source.project,localProjectId:validId(input.projectId)?input.projectId:source.localProjectId,state:'submitted',createdAt:Date.now()}
      await store(path,job)
      const args=op==='image'?['image','shortcut',input.scene,'-n',source.node,'-p',source.project]
        :op==='hd'?['video','hd','-n',source.node,'-p',source.project,...(SHORTCUT_HD_MODELS.includes(input.model)?['--model',input.model]:[])]
        :['video','final','-n',source.node,'-p',source.project]
      launching.add(path)
      runQueued(run,args,op==='image'?600000:1800000).then(receipt=>queueReceipt(id,async()=>{
        const latest=await load(path);if(!latest||['done','failed'].includes(latest.state))return
        const node=shortcutNode(receipt,source.node)
        if(node)latest.node=node
        const info=receipt?.data?.taskInfo||receipt?.taskInfo||{}
        const reason=mediaFailure({...info,status:receipt?.status??info.status},kind())
        if(reason){latest.state='failed';latest.reason=reason}
        else if(!node){latest.state='unknown';latest.reason='LibTV 没有返回新节点，请到生成画布查看结果。'}
        await store(path,latest)
      })).catch(err=>queueReceipt(id,async()=>{
        const latest=await load(path);if(!latest||['done','failed'].includes(latest.state))return
        latest.state=[400,401,402,403,409,422,429].includes(err.status)?'failed':'unknown'
        latest.reason=err.message;await store(path,latest)
      })).catch(()=>{}).finally(()=>launching.delete(path))
      return response()
    }
    if(!job)throw fail('找不到这个 LibTV 任务。',404)
    if(action==='libtvShortcutStatus'){
      if(['submitted','unknown'].includes(job.state)&&nodeKey(job.node)){
        const node=await run(['node',job.node,'-p',job.project]),data=node.data||{}
        const info=data.taskInfo||{}
        const reason=mediaFailure(info,kind())
        if(reason&&!(launching.has(path)&&parallelLimit(reason))){job.state='failed';job.reason=reason}
        else if(!(info.loading===true||[0,1].includes(Number(info.status)))&&[data.url,data.originalUrl].flat().some(u=>typeof u==='string'&&/^https:\/\//i.test(u))){job.state='done';delete job.reason}
        else if(launching.has(path)||info.loading===true){job.state='submitted';delete job.reason}
        await store(path,job)
      }else if(job.state==='submitted'&&!launching.has(path)&&!job.node){
        job.state='unknown';job.reason='暂未取得生成回执，请到生成画布查看结果。';await store(path,job)
      }
      return response()
    }
    if(job.state!=='done')throw fail('LibTV 素材尚未就绪。',409)
    return canvasFile(run,job.project,job.node,kind())
  }

  // ── 自由生成：「开始创作 → AI 图片 / 视频生成」和画布在选了 LibTV 时用它，文字直接出图 / 出视频 ──
  // 节点建在一张固定的「AI 生成」画布上；建节点不扣额度，--run 才扣：先把任务写盘再启动，回执丢了只查状态，不会再跑一次。
  const FREE_BOARD={projectId:'00000000-0000-4000-8000-00000000a1a1',projectName:'AI 生成'}
  async function freeGen(action,input,requestId){
    const id=action==='libtvFreeRun'?requestId:input.taskId
    if(!validId(id))throw fail('LibTV 任务编号无效。')
    const owner=await account()
    const folder=join(root,owner);await mkdir(folder,{recursive:true,mode:0o700})
    const path=join(folder,id+'.json')
    let job=await load(path)
    if(job&&!job.free)throw fail('任务类型与请求不一致。',409)
    const response=()=>({taskId:id,status:job.state,projectUrl:boardUrl(job.project),reason:job.reason,kind:job.free,...(job.draft?{draft:true}:{})})
    if(action==='libtvFreeRun'){
      if(job)return response()
      if(input.confirmed!==true)throw fail('请先确认使用 LibTV 个人账号生成。',409)
      const kind=input.kind,prompt=typeof input.prompt==='string'?input.prompt.trim():''
      if(!['image','video'].includes(kind))throw fail('LibTV 这里只支持生成图片和视频。')
      if(!prompt||prompt.length>(kind==='video'?15000:4000))throw fail(kind==='video'?'请填写 1–15000 字的提示词。':'请填写 1–4000 字的提示词。')
      if(!['16:9','9:16','1:1'].includes(input.ratio))throw fail('画面比例无效。')
      const duration=Number(input.duration)
      if(kind==='video'&&!(Number.isInteger(duration)&&duration>=4&&duration<=30))throw fail('视频时长应为 4–30 秒。')
      // 样片：Seedance 2.5（样片模式）480P 低成本试片，满意后用「生成正片」（libtv video final）直出 1080P
      const draft=kind==='video'&&input.tier==='draft'
      let args
      if(kind==='image'){
        const {schema,modality}=await run(['model',imageModel]),props=schema?.properties
        if(modality!=='image'||schema?.modelKey!==imageModelKey||!props?.quality?.enum?.includes('2K')||!props.ratio?.enum?.some(r=>(r.value||r)===input.ratio)||!props.count?.includes(1))
          throw fail('LibTV 当前无法按所需的图片规格生成。',422)
        args=['-t','image','--prompt',prompt,'-s','model='+imageModel,'-s','quality=2K','-s','ratio='+input.ratio,'-s','count=1']
      }else if(draft){
        const model=await run(['model',DRAFT_MODEL]),props=model.schema?.properties
        if(model.modality!=='video'||model.schema?.modelKey!=='star-video2.5-draft'||!props?.resolution?.enum?.some(r=>(r.value||r)==='480p')||
          !props.ratio?.enum?.some(r=>(r.value||r)===input.ratio)||!(props.duration?.min<=duration&&props.duration?.max>=duration))
          throw fail('当前 LibTV 模型目录未提供 Seedance 2.5 样片模式。',422)
        args=['-t','video','--prompt',prompt,'-s','model='+DRAFT_MODEL,'-s','resolution=480p','-s','duration='+duration,'-s','ratio='+input.ratio,'-s','count=1','-s','enableSound=on']
      }else{
        const model=await run(['model','MAGI-2']),schema=model.schema
        if(model.modality!=='video'||schema?.modelKey!=='magi-2'||!schema.properties?.modeType?.items?.text2video||!schema.properties.resolution?.enum?.some(r=>(r.value||r)==='1080p'))
          throw fail('当前 LibTV 模型目录未提供 MAGI-2 文生视频。',422)
        args=['-t','video','--prompt',prompt,'-s','model=MAGI-2','-s','modeType=text2video','-s','resolution=1080p','-s','duration='+duration,'-s','ratio='+input.ratio,'-s','count=1']
      }
      const project=await resolveBoard(run,folder,FREE_BOARD)
      const made=await run(['node','create',String(input.title||prompt).replace(/\s+/g,' ').slice(0,40)+' · '+id.slice(0,8),'-p',project,...args])
      const node=made.newNodeKey||made.nodeKey
      if(!nodeKey(node))throw fail('LibTV 未返回节点编号。',502)
      job={free:kind,project,node,state:'submitted',createdAt:Date.now(),...(draft?{draft:true}:{})}
      await store(path,job)
      launching.add(path)
      runQueued(run,['node',node,'-p',project,'--run'],kind==='image'?600000:1800000).then(receipt=>queueReceipt(id,async()=>{
        const latest=await load(path);if(!latest||['done','failed'].includes(latest.state))return
        const info=receipt?.data?.taskInfo||receipt?.taskInfo||{}
        const reason=mediaFailure({...info,...(receipt&&typeof receipt==='object'?receipt:{})},kind)
        if(reason){latest.state='failed';latest.reason=kind==='image'?publicImageError(reason):reason;await store(path,latest)}
      })).catch(err=>queueReceipt(id,async()=>{
        const latest=await load(path);if(!latest||['done','failed'].includes(latest.state))return
        latest.state=[400,401,402,403,409,422,429].includes(err.status)?'failed':'unknown'
        latest.reason=kind==='image'?publicImageError(err.message):err.message;await store(path,latest)
      })).catch(()=>{}).finally(()=>launching.delete(path))
      return response()
    }
    if(!job)throw fail('找不到这个 LibTV 任务。',404)
    if(action==='libtvFreeStatus'){
      if(['submitted','unknown'].includes(job.state)){
        const node=await run(['node',job.node,'-p',job.project]),data=node.data||{}
        if(node.nodeKey&&node.nodeKey!==job.node)throw fail('LibTV 返回的节点与原任务不一致。',502)
        const info=data.taskInfo||{}
        const reason=mediaFailure(info,job.free)
        if(reason&&!(launching.has(path)&&parallelLimit(reason))){job.state='failed';job.reason=job.free==='image'?publicImageError(reason):reason}
        else if(!(info.loading===true||[0,1].includes(Number(info.status)))&&[data.url,data.originalUrl].flat().some(u=>typeof u==='string'&&/^https:\/\//i.test(u))){job.state='done';delete job.reason}
        else if(launching.has(path)||info.loading===true||Object.keys(info).length){job.state='submitted';delete job.reason}
        else{job.state='unknown';job.reason='暂未取得生成回执，请到 LibTV 的「AI 生成」画布查看。'}
        await store(path,job)
      }
      return response()
    }
    if(job.state!=='done')throw fail('LibTV 素材尚未就绪。',409)
    return canvasFile(run,job.project,job.node,job.free)
  }

  async function handle({action,input={},requestId}){
    if(action==='libtvDeleteProject')return deleteProject(input)
    // 断开连接：libtv logout 退登并删掉本机凭据（这台电脑上所有用 LibTV CLI 的地方都会退出），页面上先确认
    if(action==='libtvLogout'){
      if(input.confirmed!==true)throw fail('请先确认断开 LibTV 账号。')
      try{await run(['logout'],30000)}catch(err){if(err.status!==401)throw err}
      return {state:'signedOut'}
    }
    if(/^libtvFree(Run|Status|File)$/.test(action))return freeGen(action,input,requestId)
    if(/^libtvShortcut(Run|Status|File)$/.test(action))return shortcut(action,input,requestId)
    const audioAction=/^libtvAudio(Prepare|Run|Status|File)$/.test(action)
    const imageAction=/^libtvImage(Submit|Status|File)$/.test(action)
    const submitImage=action==='libtvImageSubmit'
    if(audioAction)action=action.replace('Audio','')
    if(imageAction)action=submitImage?'libtvRun':action.replace('Image','')
    if(!['libtvAuth','libtvLogin','libtvOpenLogin','libtvPrepare','libtvRun','libtvStatus','libtvFile'].includes(action))throw fail('未知的 LibTV 操作。')
    // 用系统浏览器打开 LibTV 授权页（已登录就直接回 connected）
    if(action==='libtvOpenLogin'){
      try{await account();return {state:'connected'}}catch(err){if(err.status!==401)throw err}
      if(typeof login.openBrowser!=='function')throw fail('当前版本不能直接打开系统浏览器，请复制链接到浏览器中打开。',501)
      return login.openBrowser()
    }
    if(action==='libtvAuth'||action==='libtvLogin'){
      try{await account();return {state:'connected'}}catch(err){
        if(err.status!==401)throw err
        if(action==='libtvLogin')return login()
        const why=typeof login.failure==='function'?login.failure():''
        return why?{state:'error',message:why}:{state:'signedOut'}
      }
    }
    const id=action==='libtvPrepare'||submitImage?requestId:input.taskId
    if(!validId(id))throw fail('LibTV 任务编号无效。')
    if((action==='libtvPrepare'||submitImage)&&validId(input.projectId)&&await load(deletionFile(input.projectId)))throw fail('项目正在删除或已删除，请返回我的项目。',410)
    const owner=await account()
    const folder=join(root,owner);await mkdir(folder,{recursive:true,mode:0o700})
    const path=join(folder,id+'.json')
    let job=await load(path)
    if(job&&(Boolean(job.audioKind)!==audioAction||Boolean(job.imageKind)!==imageAction))throw fail('任务类型与请求不一致。',409)
    if(action==='libtvRun'&&validId(job?.localProjectId)&&await load(deletionFile(job.localProjectId)))throw fail('项目正在删除或已删除，请返回我的项目。',410)
    if(submitImage){
      const {refs,wardrobe,look,storyboard,kinds,referenceDetails}=imageRequest(input,{fresh:!job||job.state==='quoted',signature:job?job.signature??null:undefined})
      const signature=hash(JSON.stringify(input))
      if(!job){
        const {schema,modality}=await run(['model',imageModel])
        const props=schema?.properties,range=props?.modeType?.items?.image2image
        if(storyboard&&Array.isArray(range)&&refs.length>range[1])throw fail('当前图片规格最多支持 '+range[1]+' 张参考图，本镜的资产图和标识细节图共有 '+refs.length+' 张。请减少本镜其他资产或拆分镜头。',422)
        if(modality!=='image'||schema?.modelKey!==imageModelKey||!props.quality?.enum?.includes('2K')||
          !props.ratio?.enum?.some(r=>(r.value||r)===(storyboard?input.ratio:'16:9'))||!props.count?.includes(1)||
          (refs.length&&(!range||refs.length<range[0]||refs.length>range[1])))throw fail('LibTV 当前无法按所需的图片规格生成。',422)
        const project=await resolveBoard(run,folder,input)
        const references=refs.map((ref,i)=>{
          if(storyboard&&typeof ref!=='string')return {image:ref.image,name:ref.name,taskId:ref.taskId,projectId:input.projectId,
            ...(referenceDetails?.[i]&&{markSlot:markUploadSlot(ref.markDetail.assetId,referenceDetails[i])})}
          return {image:ref,name:storyboard?'分镜资产 '+(i+1):i>=refs.length-kinds.length?'创意参考 '+(i+1):look?'造型参考 '+(i+1):refs.length===2&&i===0?'原角色':'单品参考'}
        })
        const referenceNames=storyboard?references.map(ref=>ref.name):undefined
        const binding=await withImageReferences(run,folder,project,references,async referenceNodes=>{
          const made=await run(['node','create',String(input.title||'资产图').slice(0,55)+' · '+id.slice(0,8),'-p',project,'-t','image',...imageArgs(input.prompt,referenceNodes,wardrobe?undefined:input.assetType,storyboard?input.ratio:undefined,input.creativeCategory,referenceNames,referenceDetails)])
          const node=made.newNodeKey||made.nodeKey
          if(!nodeKey(node))throw fail('LibTV 未返回图片节点编号。',502)
          return {node,referenceNodes}
        })
        job={signature,localProjectId:input.projectId,project,...binding,state:'quoted',imageKind:storyboard?'storyboard':wardrobe?'wardrobe':'asset',...(storyboard?{ratio:input.ratio,referenceNames,referenceDetails}:{}),...(input.creativeCategory===highEndCategory?{creativeCategory:highEndCategory}:{}),promptHash:hash(input.prompt)}
        await store(path,job)
      }
    }
    if(action==='libtvPrepare'&&audioAction){
      const {prompt,music,narration,sample}=audioRequest(input)
      const signature=hash(JSON.stringify(input))
      if(job&&job.signature!==signature)throw fail('音频设置已修改，请重新准备。',409)
      if(!job){
        const {schema,modality}=await run(['model','Seed Audio 1.0'])
        if(modality!=='audio'||schema?.modelKey!=='seed-audio-1.0'||!(schema.properties?.vol?.max>=1.3)||!(schema.properties?.vol?.min<=1.3))throw fail('当前 LibTV 模型目录无法使用 Seed Audio 1.0 的 1.3 音量。',422)
        if(music&&schema.config?.audioToolScenes?.music!=='Music')throw fail('当前 Seed Audio 模型目录未提供音乐模式。',422)
        if(narration&&prompt.length>(schema.properties?.prompt?.maxLength??narrationPromptLimit))throw fail('旁白文案与读法合计超过模型输入上限，请缩短文案。')
        const uuid=await resolveBoard(run,folder,input)
        const args=['node','create',String(input.name||'音频').slice(0,50)+' · '+id.slice(0,8),'-p',uuid,'-t','audio','--prompt',prompt,'-s','model=Seed Audio 1.0','-s','count=1','-s','format=wav','-s','vol=1.3']
        if(music)args.push('-s','scene='+schema.config.audioToolScenes.music,'-s','force_instrumental=1')
        else args.push('-s','modeType=text2audio','-s','force_instrumental=0')
        const result=await run(args),node=result.newNodeKey||result.nodeKey
        if(!nodeKey(node))throw fail('LibTV 未返回音频节点编号。',502)
        job={signature,localProjectId:input.projectId,project:uuid,node,state:'quoted',audioKind:input.kind,characterId:input.characterId,...(sample&&{referenceOnly:true}),promptHash:hash(prompt)}
        await store(path,job)
      }else if(job.state==='quoted'&&job.promptHash!==hash(prompt)){
        if(narration&&prompt.length>narrationPromptLimit)throw fail('旁白文案与读法合计超过模型输入上限，请缩短文案。')
        await run(['node',job.node,'-p',job.project,'--prompt',prompt])
        job.promptHash=hash(prompt)
        await store(path,job)
      }
    }
    if(action==='libtvPrepare'&&!audioAction){
      const storyboard=input.storyboardReference
      if(!validId(input.projectId)||typeof input.prompt!=='string'||!input.prompt.trim()||
        !['16:9','9:16','1:1','4:3','3:4','21:9'].includes(input.ratio)||!Number.isInteger(input.duration)||input.duration<4||input.duration>30||
        !Array.isArray(input.references))throw fail('MAGI-2 支持 4–30 秒、最多 10 张参考图（含分镜构图参考）和 15000 字符的提示词。')
      const submittedDetails=input.markDetails??[]
      if(input.references.some(ref=>!ref?.type||ref.type==='prop')&&input.bindingVersion!==videoBindingVersion)
        throw fail('工作台页面的商品标识核对规则已更新，请刷新后再生成本镜视频。',409)
      if(!Array.isArray(submittedDetails)||submittedDetails.some(ref=>!ref||typeof ref.assetId!=='string'||typeof ref.image!=='string'||!ref.image))throw fail('商品细节参考图无效。')
      if(input.references.some(ref=>!ref||typeof ref!=='object'||typeof ref.id!=='string'||!ref.id||typeof ref.image!=='string'))
        throw fail('本镜的参考资产缺少图片或标识，请重新准备视频。',409)
      const markDetails=[...submittedDetails]
      await includeFrameMarks(run,folder,input,markDetails)
      const detailSlots=markDetails.map(ref=>detailBinding(ref,input.references))
      const typed=input.references.some(ref=>ref?.type!==undefined)
      if(typed&&input.references.some(ref=>!['character','scene','prop'].includes(ref?.type)))throw fail('分镜参考图的资产类型不完整，请重新准备视频。',409)
      const shotNumber=/^storyboard-shot-(\d+)$/u.exec(storyboard?.id||'')?.[1]
      const shot=(shotNumber?'第 '+shotNumber+' 镜':'本镜')+(input.title?'「'+input.title+'」':'')
      const voices=input.voices??[],bindings=videoVoiceOwners(input,voices)
      checkVoiceAnchors(input.prompt,voices,input.references.length)
      const directed=magiVideoPrompt(input.prompt,input.references,storyboard!=null,detailSlots,shot)
      checkVoiceAnchors(directed,voices,input.references.length+detailSlots.length+Number(storyboard!=null))
      const body=stripVideoDirection(input.prompt)
      const signature=hash(JSON.stringify({...input,prompt:body}))
      if(!Array.isArray(input.reviewedAssetIds)||input.reviewedAssetIds.length!==input.references.length||
        input.references.some((ref,i)=>typeof ref.id!=='string'||!ref.id||ref.id!==input.reviewedAssetIds[i])||
        new Set(input.reviewedAssetIds).size!==input.reviewedAssetIds.length)throw fail('请刷新工作台，完成分镜参考图复核后再准备视频。',409)
      if(job&&signature!==job.signature){
        // A resumed authorized 1.1 request can have the identical shot under its old header.
        const legacy=legacyVideoRole+'\n'+storyboardFrameDirection+'\n\n'+body
        if(hash(JSON.stringify({...input,prompt:legacy}))!==job.signature)throw fail('分镜内容已变化，请重新准备视频。',409)
      }
      if(storyboard!=null&&(!nodeKey(storyboard.id)||!storyboard.id.startsWith('storyboard-')||input.reviewedAssetIds.includes(storyboard.id)||typeof storyboard.image!=='string'))throw fail('本镜构图参考图无效，请重新准备视频。')
      const references=[...input.references,...markDetails.map((ref,i)=>{
        const parent=input.references[detailSlots[i].sourceIndex-1].name||'商品'
        const kind=ref.kind==='logo'?'Logo':'文字'
        // Identical printed marks on different surfaces must have distinct canvas slots.
        return {name:parent.slice(0,18)+' · '+kind+'细节'+(ref.label?' · '+ref.label:''),
          image:ref.image,markSlot:markUploadSlot(ref.assetId,detailSlots[i])}
      }),...(storyboard?[storyboard]:[])]
      if(!job){
        const model=await run(['model','MAGI-2']),schema=model.schema
        const mode=references.length||bindings.length?'mixed2video':'text2video'
        if(model.modality!=='video'||schema?.modelKey!=='magi-2'||!schema.properties?.modeType?.items?.[mode]||
          !schema.properties.resolution?.enum?.some(r=>(r.value||r)==='1080p'))throw fail('当前 LibTV 模型目录未提供所需的 MAGI-2 模式。',422)
        const uuid=await resolveBoard(run,folder,input)
        if(bindings.length>(schema.properties.modeType.mixed2videoConfig?.audioMax??5))throw fail('此镜头的音色数量超过 MAGI-2 支持范围。')
        const audioNodes=[]
        for(const voice of bindings){
          const audio=await load(join(folder,voice.taskId+'.json'))
          const matches=voice.narrator?audio?.audioKind==='narration'&&audio.referenceOnly===true:
            audio?.audioKind==='voice'&&audio.characterId===voice.characterId
          if(!matches||audio.state!=='done'||audio.project!==uuid||(audio.localProjectId&&audio.localProjectId!==input.projectId)||
            !nodeKey(audio.node)||audioNodes.includes(audio.node)){
            throw fail('请先生成本项目中'+(voice.narrator?'旁白':'该角色「'+voice.name+'」')+'的 Seed Audio 音色参考。',409)
          }
          audioNodes.push(audio.node)
        }
        const slots=[...references,...bindings.map(voice=>({name:voice.name+'的音色参考'}))]
        const binding=await withImageReferences(run,folder,uuid,references,async refs=>{
          const {images,mixed,prompt}=videoBindings(refs,audioNodes,directed,slots,shot)
          let made
          try{
            made=await run(['node','create',String(input.title||'分镜').slice(0,64)+' · '+id.slice(0,8),'-p',uuid,'-t','video','--prompt',prompt,
              '-s','model=MAGI-2','-s','modeType='+mode,'-s','resolution=1080p','-s','duration='+input.duration,'-s','ratio='+input.ratio,'-s','count=1',...mixed.flatMap(ref=>['--left',ref])])
          }catch(err){
            const voiceIndex=audioNodes.indexOf(err.missingLeft)
            if(voiceIndex>=0){
              throw fail('「'+bindings[voiceIndex].name+'」的音色已失效，请在第四步重新生成该音色后再生成视频。',422)
            }
            throw err
          }
          const node=made.newNodeKey||made.nodeKey
          if(!nodeKey(node))throw fail('LibTV 未返回分镜节点编号。',502)
          if(!mixed.length)return {node,referenceNodes:[],audioNodes:[],promptHash:videoPromptHash(prompt)}
          const aligned=await alignVideoNode(run,uuid,node,images,audioNodes,mixed,prompt,typed)
          return {node,...aligned}
        })
        job={signature,localProjectId:input.projectId,project:uuid,...binding,bindingVersion:videoBindingVersion,state:'quoted',duration:input.duration,ratio:input.ratio,mode,modelVendor:schema.modelVendor};await store(path,job)
      }
    }
    if(!job)throw fail('此账号下找不到该 LibTV 任务，请核对提交账号。',404)
    const board=['-p',job.project]
    const response=()=>({taskId:id,status:job.state,projectUrl:boardUrl(job.project),reason:job.reason})
    if(action==='libtvPrepare')return {...response(),...(!audioAction&&Array.isArray(job.referenceNodes)&&{referenceCount:job.referenceNodes.length})}
    const videoAction=!audioAction&&!imageAction
    if(action==='libtvRun'){
      if(job.state==='quoted'||(videoAction&&job.state==='unstarted'&&input.resumeUnstarted===true)){
        if(input.confirmed!==true)throw fail('请先确认使用 LibTV 个人账号生成。',409)
        if(!audioAction&&!Array.isArray(job.referenceNodes))throw fail('此草稿早于分镜参考图复核，请返回工作台重新准备视频。',409)
        let settings=imageAction?imageArgs(input.prompt,job.referenceNodes,job.imageKind==='asset'?input.assetType:undefined,job.imageKind==='storyboard'?job.ratio:undefined,job.creativeCategory,job.referenceNames,job.referenceDetails):[]
        if(imageAction&&(job.referenceNodes.length>1||job.imageKind==='storyboard')){
          const node=await run(['node',job.node,...board])
          // Creation already set the model, dimensions and incoming edges.
          // Re-adding edges on the paid run could reorder the inputs again.
          settings=['--prompt',boundImagePrompt(job,node,settings[1])]
        }
        if(!imageAction){
          const saved=await run(['node',job.node,...board])
          const params=saved.data?.params
          if(audioAction){
            const model=String(params?.model).toLowerCase().replaceAll(' ','-')
            const volume=params?.advancedSettings?.voice_setting_vol??params?.advancedSettings?.vol
            if(saved.nodeKey!==job.node||model!=='seed-audio-1.0'||Number(volume)!==1.3||Number(params?.count??1)!==1||hash(String(params?.prompt||''))!==job.promptHash||
              (job.audioKind==='music'&&(params.scene!=='Music'||Number(params.advancedSettings?.force_instrumental)!==1)))throw fail('LibTV 音频节点的模型、音量或内容发生变化，请重新核对。',409)
          }else{
            if((job.referenceNodes.length||job.audioNodes?.length)&&job.bindingVersion!==videoBindingVersion){
              if(saved.nodeKey===job.node&&videoRunState(job,saved.data)){await store(path,job);return response()}
              throw fail('这条旧视频草稿尚未逐图核对绑定，请重新准备本镜视频。',409)
            }
            checkedVideoParams(job,saved)
            if(videoRunState(job,saved.data)){await store(path,job);return response()}
            // Update an old, not-yet-submitted quote without running the node. Persist
            // both possible hashes across a lost response; all other edits still expire it.
            const cleanPrompt=stripVideoDirection(params.prompt)
            if(!cleanPrompt.trim())throw fail('请输入分镜提示词。')
            if(cleanPrompt!==params.prompt){
              job.pendingPromptHash=hash(cleanPrompt)
              await store(path,job)
              await run(['node',job.node,...board,'--prompt',cleanPrompt])
              const verified=await run(['node',job.node,...board])
              checkedVideoParams(job,verified)
              if(!samePromptText(verified.data.params.prompt,cleanPrompt)&&!samePromptText(verified.data.params.prompt,nodeBoundPrompt(cleanPrompt,job.mixedNodes||[...job.referenceNodes,...(job.audioNodes||[])])))throw fail('画布尚未保存本镜提示词，请重新准备视频。',409)
              Object.assign(params,verified.data.params)
            }
            if(job.pendingPromptHash){job.promptHash=job.pendingPromptHash;delete job.pendingPromptHash;await store(path,job)}
            if(job.audioNodes?.length){
              // Quotes saved by an earlier version predate the provider field.
              job.modelVendor||=(await run(['model','MAGI-2'])).schema?.modelVendor
              if(!job.modelVendor)throw fail('暂未取得视频模型的提交配置，请稍后重试。',422)
              const body=await mixedVideoRequest(job,params,run,id)
              // Save the in-flight state before the only operation that can spend credits.
              job.runVersion=3;job.state='checking';delete job.reason;delete job.onlyNodeUpdate
              await store(path,job)
              try{
                const receipt=await requestGeneration('create',body,owner)
                const remote=receipt.taskId||receipt.task_id
                if(!remote)throw fail('提交回执缺少任务编号，请核对原画布。',502)
                job.remoteTaskId=String(remote);job.state='submitted'
              }catch(err){
                job.state=[400,401,402,403,422,429].includes(err.status)?'failed':'unknown'
                job.reason=err.message
              }
              await store(path,job)
              return response()
            }
            // The CLI's run-only branch reads this saved node. Re-sending any
            // edge/settings here can rebuild imageList after the prompt check.
            job.runVersion=2
            delete job.onlyNodeUpdate
          }
        }
        job.state=videoAction?'checking':'submitted';delete job.reason;await store(path,job)
        // A lost CLI reply must never cause a second paid run. Read the saved node on recovery.
        launching.add(path)
        const saveReceipt=work=>queueReceipt(id,work)
        runQueued(run,['node',job.node,...board,...settings,'--run'],600000).then(receipt=>saveReceipt(async()=>{
          const latest=await load(path)
          if(!latest||!receipt||['failed','done'].includes(latest.state)||(receipt.nodeKey&&receipt.nodeKey!==latest.node))return
          if(!videoAction){
            const info=receipt.data?.taskInfo||{}
            const remote=receipt.taskId||receipt.task_id||info.taskId
            if(remote&&latest.remoteTaskId&&latest.remoteTaskId!==String(remote))return
            if(remote)latest.remoteTaskId=String(remote)
            const reason=mediaFailure({...info,...receipt},imageAction?'image':'audio')
            if(reason){latest.state='failed';latest.reason=imageAction?publicImageError(reason):reason}
          }else if(!videoRunState(latest,receipt.data,receipt)&&!latest.remoteTaskId)latest.onlyNodeUpdate=true
          await store(path,latest)
        })).catch(err=>saveReceipt(async()=>{
          const latest=await load(path)
          if(!latest||['done','failed'].includes(latest.state))return
          latest.state=[400,401,402,403,422,429].includes(err.status)?'failed':'unknown'
          latest.reason=imageAction?publicImageError(err.message):err.message;await store(path,latest)
        })).catch(()=>{}).finally(()=>launching.delete(path))
      }
      return response()
    }
    if(action==='libtvStatus'){
      if(['submitted','unknown','checking','unstarted'].includes(job.state)){
        const kind=videoAction?'video':imageAction?'image':'audio'
        const verify=input.verify===true||(videoAction&&job.runVersion===3)
        async function verifyProgress(){
          const progress=await requestGeneration('progress',{taskIds:[job.remoteTaskId]},owner)
          const patch=generationProgress(progress,job.remoteTaskId,kind)
          if(!patch)return false
          if(patch.url){
            // 生成服务给的成片地址先记下：写回画布节点失败时（2026-12-14：LibTV 把 MAGI-2 移出了 supportModels.video，
            // CLI 拒绝更新这个模型的节点，已生成、已扣费的视频取不回来），直接按这个地址下载
            const result=[patch.url].flat().find(url=>isLibtvSiteUrl(url))
            if(result)job.resultUrl=result
            try{await run(['node',job.node,...board,'-u','url='+JSON.stringify(patch.url)])}
            catch(err){if(!result||[401,403].includes(err.status))throw err}
            job.state='done';delete job.reason
          }else if(patch.taskInfo.failReason){
            job.state='failed';job.reason=imageAction?publicImageError(patch.taskInfo.failReason):patch.taskInfo.failReason
          }else{job.state='submitted';delete job.reason}
          await store(path,job)
          return true
        }
        const knownTask=job.remoteTaskId
        if(verify&&knownTask&&await verifyProgress())return response()
        const node=await run(['node',job.node,...board]),data=node.data
        if(node.nodeKey!==job.node||!data)throw fail('LibTV 返回的节点与原任务不一致。',502)
        const info=data.taskInfo||{}
        const urls=[data.url,...(imageAction?[data.originalUrl]:[])].flat()
        if(videoAction){
          const evidence=videoRunState(job,data)
          if(!evidence&&!launching.has(path)&&!job.remoteTaskId){
            // A legacy receipt was written before launching the CLI. Recover the prepared
            // node only on a user click, after another check for an actual remote run.
            if(missingLeftNode(job.reason)&&!Object.keys(info).length&&!data.results?.length){
              job.state='failed';job.reason='参考素材的画布绑定已失效，请重新生成以绑定原素材。'
            }else if((!job.runVersion||job.onlyNodeUpdate)&&!Object.keys(info).length&&!data.results?.length){
              try{checkedVideoParams(job,node);job.state='unstarted';delete job.reason}
              catch(err){if(err.status!==409)throw err;job.state='failed';job.reason=err.message}
            }else if(job.state==='unknown'&&job.runVersion===3&&createRejected(job.reason)){
              // 旧版本把「算力不足」等明确拒绝记成了 unknown：生成服务没有创建任务，改记失败，充值后可以重试
              job.state='failed'
            }else{
              job.state='unknown';job.reason||='暂未取得生成回执，请查看生成画布核对任务。'
            }
          }
        }else{
          if(job.remoteTaskId&&info.taskId&&job.remoteTaskId!==String(info.taskId))throw fail('素材节点已关联其他任务，请核对原任务。',409)
          if(info.taskId)job.remoteTaskId=String(info.taskId)
          const reason=mediaFailure(info,kind)
          if(reason&&!(launching.has(path)&&parallelLimit(reason))){job.state='failed';job.reason=reason}
          else if(!(imageAction&&(info.loading===true||[0,1].includes(Number(info.status))))&&urls.some(url=>typeof url==='string'&&/^https:\/\//i.test(url))){job.state='done';delete job.reason}
          else{
            job.state=info.loading===true||launching.has(path)?'submitted':'unknown'
            delete job.reason
          }
        }
        if(verify&&!knownTask&&job.remoteTaskId&&!['done','failed'].includes(job.state)){
          await store(path,job)
          if(await verifyProgress())return response()
        }
        if(imageAction&&job.reason)job.reason=publicImageError(job.reason)
        await store(path,job)
      }
      return response()
    }
    if(job.state!=='done')throw fail('LibTV 素材尚未就绪。',409)
    const kind=imageAction?'image':audioAction?'audio':'video'
    try{return await canvasFile(run,job.project,job.node,kind)}
    catch(err){
      // 画布节点没有成片（写回被拒）时，按生成服务记下的成片地址取
      if(!job.resultUrl||[401,403].includes(err.status))throw err
      return urlFile(job.resultUrl,kind)
    }
  }
  return body=>{
    const work=()=>handle(body)
    if(/^libtv(?:Audio)?(?:Status|File|Run)$/.test(body.action))return queueReceipt(body.input?.taskId,work)
    if(body.action==='libtvShortcutRun'||body.action==='libtvFreeRun')return queue(()=>queueReceipt(body.requestId,work))
    if(/^libtvFree(?:Status|File)$/.test(body.action))return queueReceipt(body.input?.taskId,work)
    if(/^libtvShortcut(?:Status|File)$/.test(body.action))return queueReceipt(body.input?.taskId,work)
    if(body.action==='libtvPrepare'||body.action==='libtvAudioPrepare')return queue(()=>queueReceipt(body.requestId,work))
    if(!body.action?.startsWith('libtvImage'))return queue(work)
    const request=body.action==='libtvImageSubmit'
      ?queue(()=>queueReceipt(body.requestId,work))
      :queueReceipt(body.input?.taskId,work)
    return request.catch(err=>{throw fail(publicImageError(err.message),err.status||502)})
  }
}
