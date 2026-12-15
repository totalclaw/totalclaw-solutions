// 画布：节点式创作（文本 / 图片 / 视频 / 音频节点，连线表示「用作输入」）。
// 从技能广场点「使用」会带着技能进来：技能显示在底部输入框上，发送后技能要求写进新建的文本节点。
// 生成走「模型配置」里选的通道：自有模型（/api/media-generate），或 LibTV（图片 / 视频，用个人账号额度）；
// 画布存成工作目录「画布/canvas.json」。撤销 / 重做只记节点和连线，不记视图。
import {t,statusText} from './locale.mjs'
import {icon} from './icons.mjs'
import {keyLabel} from './shortcut-label.mjs'
import {studioHeaders,accountRequest,imageData} from './jimeng-account.mjs'
import {ALL_SKILLS} from './skills.mjs'
import {paintCovers} from './media-cover.mjs'

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const uid=()=>Math.random().toString(36).slice(2,10)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const TYPES={
  text:{label:'文本',icon:'text',w:280},
  image:{label:'图片',icon:'image',w:300,kind:'image'},
  video:{label:'视频',icon:'play',w:320,kind:'video'},
  audio:{label:'音频',icon:'waveform',w:280,kind:'tts'},
}
const RATIOS=['16:9','9:16','1:1']
const HISTORY_CAP=60,RESULTS_CAP=8

// ── 纯函数（tests/canvas-page.test.mjs 覆盖）──
/** 快照只浅拷贝：大段 data URL 字符串在快照之间共享，不会复制 */
const copyNode=n=>({...n,...(Array.isArray(n.history)?{history:n.history.slice()}:{})})
export function snapshot(cv){return {nodes:cv.nodes.map(copyNode),edges:cv.edges.map(x=>({...x}))}}
const TRANSIENT=new Set(['status','error','libtv'])
/** 比较用的签名：长字符串只取长度和几段采样，忽略生成中的临时字段 */
export function snapSig(snap){
  return JSON.stringify(snap,(k,v)=>TRANSIENT.has(k)?undefined
    :typeof v==='string'&&v.length>160?v.length+':'+Array.from({length:9},(_,i)=>v.substr(Math.floor(i*(v.length-16)/8),16)).join('|'):v)
}
/** 撤销栈：present 是当前已提交的状态；commit 时与 present 比签名，没变化就不记一步 */
export function createHistory(cap=HISTORY_CAP){
  let past=[],future=[],present=null,presentSig=''
  return {
    reset(s){past=[];future=[];present=s;presentSig=snapSig(s)},
    commit(s){
      const sig=snapSig(s)
      if(present&&sig===presentSig)return false
      if(present){past.push(present);if(past.length>cap)past.splice(0,past.length-cap)}
      present=s;presentSig=sig;future=[];return true
    },
    undo(){if(!past.length)return null;future.push(present);present=past.pop();presentSig=snapSig(present);return present},
    redo(){if(!future.length)return null;past.push(present);present=future.pop();presentSig=snapSig(present);return present},
    canUndo:()=>past.length>0,canRedo:()=>future.length>0,
  }
}
/** 自左向右分层：每个节点的列号 = 从源头出发的最长路径；遇到环就从环里位置最靠上的节点强行断开 */
export function layerRanks(nodes,edges){
  const ids=new Set(nodes.map(n=>n.id)),rank=new Map(),indeg=new Map(),out=new Map()
  for(const n of nodes){rank.set(n.id,0);indeg.set(n.id,0);out.set(n.id,[])}
  for(const x of edges)if(ids.has(x.from)&&ids.has(x.to)&&x.from!==x.to){out.get(x.from).push(x.to);indeg.set(x.to,indeg.get(x.to)+1)}
  const order=[...nodes].sort((a,b)=>a.y-b.y||a.x-b.x),done=new Set()
  const queue=order.filter(n=>!indeg.get(n.id)).map(n=>n.id)
  while(done.size<nodes.length){
    if(!queue.length)queue.push(order.find(n=>!done.has(n.id)).id)
    const id=queue.shift();if(done.has(id))continue
    done.add(id)
    for(const to of out.get(id)){
      if(done.has(to))continue
      rank.set(to,Math.max(rank.get(to),rank.get(id)+1))
      indeg.set(to,indeg.get(to)-1);if(indeg.get(to)<=0)queue.push(to)
    }
  }
  return rank
}
/** 整理：列距 = 最宽节点 + 100，同列按现在的上下顺序叠放，行距 = 渲染高度 + 40 */
export function arrangeNodes(nodes,edges,size){
  const pos=new Map();if(!nodes.length)return pos
  const rank=layerRanks(nodes,edges),colW=Math.max(...nodes.map(n=>size(n).w))+100
  const x0=Math.min(...nodes.map(n=>n.x)),y0=Math.min(...nodes.map(n=>n.y)),cols=new Map()
  for(const n of nodes){const r=rank.get(n.id);if(!cols.has(r))cols.set(r,[]);cols.get(r).push(n)}
  for(const [r,list] of cols){
    let y=y0
    for(const n of list.sort((a,b)=>a.y-b.y||a.x-b.x)){pos.set(n.id,{x:Math.round(x0+r*colW),y:Math.round(y)});y+=size(n).h+40}
  }
  return pos
}
/** 复制：选中的节点 + 两端都在选中范围内的连线 */
export function copySelection(cv,ids){
  const set=new Set(ids)
  return {nodes:cv.nodes.filter(n=>set.has(n.id)).map(copyNode),edges:cv.edges.filter(x=>set.has(x.from)&&set.has(x.to)).map(x=>({...x}))}
}
/** 粘贴：换新编号、整体偏移，去掉生成中的临时状态 */
export function pasteClip(clip,offset,makeId=uid){
  const map=new Map(clip.nodes.map(n=>[n.id,makeId()]))
  const nodes=clip.nodes.map(n=>{const c=copyNode(n);for(const k of TRANSIENT)delete c[k];return {...c,id:map.get(n.id),x:n.x+offset,y:n.y+offset}})
  const edges=clip.edges.filter(x=>map.has(x.from)&&map.has(x.to)).map(x=>({...x,id:makeId(),from:map.get(x.from),to:map.get(x.to)}))
  return {nodes,edges}
}
/** 记一次生成结果：设为当前，并追加到节点的结果记录（保留最近 8 次；旧节点没有记录时先补上原来的结果） */
export function pushResult(node,entry){
  const r={src:entry.src||'',url:entry.url||'',lib:entry.lib||'',model:entry.model||''}
  const h=Array.isArray(node.history)?node.history.slice():[]
  if(!h.length&&(node.src||node.lib))h.push({src:node.src||'',url:node.url||'',lib:node.lib||'',model:node.model||''})
  h.push(r);node.history=h.slice(-RESULTS_CAP)
  Object.assign(node,r)
  return node
}

async function api(path,body){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify(body||{})})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw new Error(data?.error||t('本机服务没有完成操作（{0}）。',r.status))
  return data
}
const readAsDataUrl=file=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(file)})

/**
 * @param {{pages:object, header:(view:string)=>string, mediaChannel:(k:string)=>string,
 *   openStart:()=>void, openSkills:()=>void, openModels:()=>void, useSkillInBrief:(skill:object)=>void}} o
 */
export function createCanvasPage(o){
  const page=document.createElement('div')
  page.id='canvasPage';page.className='cv-page'
  o.pages.add('canvas',page,{repaint:()=>render()})
  let cv={nodes:[],edges:[],view:{x:0,y:0,z:1}}
  let loaded=false,saveTimer=0,sel=new Set(),selectedEdge='',panel='',menu=null,skill=null,kinds=null,host=false,note=''
  let backTo='start'
  let clip=null,pasteN=0,libtvAgreed=''
  const blobs=new Map(),hist=createHistory(),running=new Set(),confirming=new Set()
  const find=id=>cv.nodes.find(n=>n.id===id)
  const libtvMode=()=>o.mediaChannel('mode')!=='own'

  // ── 存取 ──
  async function load(){
    if(loaded)return
    try{const r=await api('/api/canvas/load');if(r.canvas&&Array.isArray(r.canvas.nodes))cv={view:{x:0,y:0,z:1},...r.canvas}}catch(err){note=err.message}
    if(!Array.isArray(cv.edges))cv.edges=[]
    for(const n of cv.nodes)if(n.status==='running')n.status=''
    loaded=true
    hist.reset(snapshot(cv))
    // 上次没等到结果的 LibTV 任务：只查状态，不会再提交一次
    for(const n of cv.nodes)if(n.libtv?.id)void pollLibtv(n.id)
  }
  function persist(){
    saveTimer=0
    if(loaded)hist.commit(snapshot(cv))
    paintZoom()
    void api('/api/canvas/save',{canvas:cv}).catch(err=>{note=err.message;paintNote()})
  }
  /** 防抖保存：一段输入或一次拖动 = 一步撤销 */
  function save(){
    clearTimeout(saveTimer)
    saveTimer=setTimeout(persist,700)
    paintZoom()
  }
  function flushSave(){if(saveTimer){clearTimeout(saveTimer);persist()}}
  function restore(snap){
    if(!snap)return
    const live=new Map(cv.nodes.map(n=>[n.id,n]))
    cv.nodes=snap.nodes.map(s=>{
      const n=copyNode(s),l=live.get(n.id),busy=running.has(n.id)
      delete n.libtv
      const tv=l?l.libtv:busy?s.libtv:undefined
      if(tv)n.libtv=tv
      n.status=busy?'running':n.status==='running'?'':n.status||''
      return n
    })
    cv.edges=snap.edges.map(x=>({...x}))
    for(const id of [...sel])if(!find(id))sel.delete(id)
    selectedEdge='';menu=null
    save();render()
  }
  function undo(){flushSave();restore(hist.undo())}
  function redo(){flushSave();restore(hist.redo())}
  async function loadKinds(){
    try{const r=await api('/api/media-models');kinds=r.kinds;host=!!r.host}catch{kinds=null}
  }
  const kindState=k=>kinds?.find(x=>x.kind===k)
  function blocker(node){
    if(libtvMode())return node.type==='audio'?t('音频节点只能用「自有模型」生成。请到「模型配置」选「自有模型」。'):''
    const k=TYPES[node.type].kind==='tts'?(node.audioKind||'tts'):TYPES[node.type].kind
    if(!host)return t('只有在企业助手里打开时才能在画布上生成。')
    const st=kindState(k)
    if(!st)return t('正在读取模型配置…')
    return st.usable?'':(st.note||t('还没有配置可用的模型。'))
  }

  // ── 坐标 ──
  const stage=()=>page.querySelector('.cv-stage')
  const nodeEl=id=>page.querySelector(`[data-node="${id}"]`)
  function toWorld(cx,cy){const r=stage().getBoundingClientRect(),v=cv.view;return {x:(cx-r.left-v.x)/v.z,y:(cy-r.top-v.y)/v.z}}
  function viewCenter(){const r=stage().getBoundingClientRect();return toWorld(r.left+r.width/2,r.top+r.height/2)}
  function applyView(){
    const w=page.querySelector('.cv-world'),s=stage()
    if(w)w.style.transform=`translate(${cv.view.x}px,${cv.view.y}px) scale(${cv.view.z})`
    if(s){s.style.backgroundPosition=`${cv.view.x}px ${cv.view.y}px`;s.style.backgroundSize=`${22*cv.view.z}px ${22*cv.view.z}px`}
    const z=page.querySelector('.cv-zoom b');if(z)z.textContent=Math.round(cv.view.z*100)+'%'
  }

  // ── 节点 ──
  function addNode(type,at,extra={}){
    const p=at||viewCenter()
    const n={id:uid(),type,x:Math.round(p.x-TYPES[type].w/2),y:Math.round(p.y-60),title:t(TYPES[type].label),prompt:'',ratio:type==='video'?'16:9':'1:1',duration:5,audioKind:'tts',...extra}
    cv.nodes.push(n);sel=new Set([n.id]);save();return n
  }
  function removeNodes(ids){
    const gone=new Set(ids)
    cv.nodes=cv.nodes.filter(n=>!gone.has(n.id))
    cv.edges=cv.edges.filter(x=>!gone.has(x.from)&&!gone.has(x.to))
    for(const id of gone){sel.delete(id);confirming.delete(id)}
    save();render()
  }
  function connect(from,to){
    if(from===to||cv.edges.some(x=>x.from===from&&x.to===to))return
    const target=find(to)
    if(!target||target.type==='text')return
    cv.edges.push({id:uid(),from,to});save()
  }
  function paste(c,offset){
    if(!c?.nodes.length)return
    const p=pasteClip(c,offset)
    cv.nodes.push(...p.nodes);cv.edges.push(...p.edges)
    sel=new Set(p.nodes.map(n=>n.id));selectedEdge=''
    save();render()
  }
  function arrange(){
    if(!cv.nodes.length)return
    flushSave()
    const pos=arrangeNodes(cv.nodes,cv.edges,n=>({w:TYPES[n.type].w,h:nodeEl(n.id)?.offsetHeight||200}))
    for(const n of cv.nodes){const p=pos.get(n.id);if(p){n.x=p.x;n.y=p.y}}
    flushSave()
    render();fit()
  }
  /** 生成节点的输入：上游文本节点内容 + 自己的提示词；上游图片作参考（只有网络地址的图片能传给服务） */
  function upstream(node){return cv.edges.filter(x=>x.to===node.id).map(x=>find(x.from)).filter(Boolean)}
  function inputsOf(node){
    const ups=upstream(node)
    const texts=ups.filter(n=>n.type==='text').map(n=>n.prompt.trim()).filter(Boolean)
    const refs=ups.filter(n=>n.type==='image'&&/^https?:/.test(n.url||'')).map(n=>n.url)
    return {prompt:[...texts,(node.prompt||'').trim()].filter(Boolean).join('\n\n'),refs}
  }
  /** 生成结果回来时节点可能已被撤销 / 删除：按编号重新找，找不到就丢弃 */
  function finishRun(id,apply){
    running.delete(id)
    const cur=find(id)
    if(cur){apply(cur);if(cur.status==='running')cur.status=cur.src||cur.lib?'done':''}
    save();render()
    return cur
  }
  async function run(node){
    const id=node.id
    if(running.has(id))return
    if(node.libtv?.id){void pollLibtv(id);return}
    const why=blocker(node)
    if(why){node.error=why;render();return}
    const {prompt,refs}=inputsOf(node)
    if(!prompt){node.error=t('请写提示词，或连一个文本节点进来。');render();return}
    if(libtvMode())return runLibtv(node,prompt)
    const kind=node.type==='audio'?node.audioKind:TYPES[node.type].kind,type=node.type
    running.add(id);node.status='running';node.error='';render()
    try{
      const body={kind,...(kind==='tts'?{text:prompt}:{prompt}),...(type==='image'||type==='video'?{ratio:node.ratio}:{}),
        ...(type==='video'||kind==='music'?{duration:Number(node.duration)||5}:{}),
        ...(refs.length?(type==='video'?{imageUrl:refs[0]}:{refImageUrls:refs}):{})}
      const r=await api('/api/media-generate',body)
      let res
      if(type==='image'){if(!r.images?.length)throw new Error(t('服务没有返回图片。'));res={src:r.images[0],url:r.urls?.[0]||''}}
      else if(type==='video'){if(!r.items?.length)throw new Error(t('服务没有返回视频。'));res={lib:r.items[0].id}}
      else{if(!r.audio)throw new Error(t('服务没有返回音频。'));res={src:'data:'+r.audio.mimeType+';base64,'+r.audio.base64}}
      finishRun(id,cur=>{pushResult(cur,{...res,model:r.model||''});cur.status='done';cur.error=''})
    }catch(err){finishRun(id,cur=>{cur.status='';cur.error=err.message})}
  }
  // ── LibTV：提交即扣额度。requestId 先存进节点再提交，同一个 requestId 服务端不会跑第二次；刷新后只查状态 ──
  async function runLibtv(node,prompt){
    const id=node.id,kind=node.type
    // 每次提交都要先在节点上确认（每次都扣额度）；确认只对这个节点的这一次有效
    if(libtvAgreed!==id){confirming.add(id);node.error='';render();return}
    libtvAgreed='';confirming.delete(id)
    const task={id:crypto.randomUUID(),kind}
    node.libtv=task;node.status='running';node.error='';running.add(id)
    save();flushSave();render()
    try{
      const r=await accountRequest('libtvFreeRun',{confirmed:true,kind,prompt,ratio:RATIOS.includes(node.ratio)?node.ratio:'16:9',
        ...(kind==='video'?{duration:[5,10].includes(Number(node.duration))?Number(node.duration):5}:{}),title:node.title||''},{requestId:task.id})
      if(r.status==='failed'){finishRun(id,cur=>{delete cur.libtv;cur.status='';cur.error=r.reason||t('LibTV 没有生成成功。')});return}
    }catch(err){
      // 连不上本机服务时任务可能已经建好：保留编号，之后可以「查询 LibTV 结果」；服务端明确拒绝的就没有扣额度
      finishRun(id,cur=>{if(!err.connection)delete cur.libtv;cur.status='';cur.error=err.message})
      return
    }
    running.delete(id)
    if(!find(id)){note=t('LibTV 任务已提交，但对应的节点已不在画布上；可以到 LibTV 的「AI 生成」画布查看结果。');paintNote();return}
    await pollLibtv(id)
  }
  async function pollLibtv(id){
    const start=find(id)
    if(running.has(id)||!start?.libtv?.id)return
    const task=start.libtv
    running.add(id);start.status='running';start.error='';render()
    let wait=1500,fails=0
    try{
      for(;;){
        await sleep(wait);wait=6000
        let r
        try{r=await accountRequest('libtvFreeStatus',{taskId:task.id});fails=0}
        catch(err){
          if(err.status===404)throw Object.assign(new Error(t('这次提交没有到达 LibTV，没有扣除额度，可以重新生成。')),{drop:true})
          if(++fails>=3)throw err
          continue
        }
        if(r.status==='submitted')continue
        if(r.status==='failed')throw Object.assign(new Error(r.reason||t('LibTV 没有生成成功。')),{drop:true})
        if(r.status!=='done')throw new Error(r.reason||t('暂未取得 LibTV 的生成回执，稍后点「查询 LibTV 结果」再看。'))
        if(!find(id))throw Object.assign(new Error(''),{gone:true})
        const blob=await accountRequest('libtvFreeFile',{taskId:task.id})
        let res
        if(task.kind==='image')res={src:await imageData(blob),url:'',lib:''}
        else{
          const name=((find(id)?.title||'LibTV').replace(/[\\/:*?"<>|]/g,'_').slice(0,40)||'LibTV')+'.mp4'
          const f=await fetch('/api/media/import?name='+encodeURIComponent(name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':blob.type||'video/mp4'}),body:blob})
          const d=await f.json().catch(()=>null)
          if(!f.ok)throw new Error(d?.error||t('视频导入素材库失败。'))
          res={src:'',url:'',lib:d.item.id}
        }
        if(!finishRun(id,cur=>{pushResult(cur,{...res,model:'LibTV'});delete cur.libtv;cur.status='done';cur.error=''}))
          {note=t('LibTV 已生成完成，但对应的节点已不在画布上。');paintNote()}
        return
      }
    }catch(err){
      if(err.gone){finishRun(id,()=>{});note=t('LibTV 已生成完成，但对应的节点已不在画布上；可以到 LibTV 的「AI 生成」画布查看。');paintNote();return}
      finishRun(id,cur=>{if(err.drop)delete cur.libtv;cur.status='';cur.error=err.message})
    }
  }
  async function videoUrl(id){
    if(!blobs.has(id)){
      const r=await fetch('/api/media/file?id='+encodeURIComponent(id),{method:'POST',cache:'no-store',headers:studioHeaders({})})
      if(!r.ok)throw new Error(t('素材读取失败，可能已从素材库删除。'))
      blobs.set(id,URL.createObjectURL(await r.blob()))
    }
    return blobs.get(id)
  }
  async function importFiles(files,at){
    let p=at||viewCenter()
    for(const f of files){
      try{
        if(f.type.startsWith('image/')){if(f.size>8*1024*1024)throw new Error(t('图片超过 8 MB：{0}',f.name));addNode('image',p,{title:f.name.slice(0,40),src:await readAsDataUrl(f),imported:true})}
        else if(f.type.startsWith('audio/')){if(f.size>15*1024*1024)throw new Error(t('音频超过 15 MB：{0}',f.name));addNode('audio',p,{title:f.name.slice(0,40),src:await readAsDataUrl(f),imported:true})}
        else if(f.type.startsWith('video/')){
          const r=await fetch('/api/media/import?name='+encodeURIComponent(f.name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':f.type||'video/mp4'}),body:f})
          const d=await r.json().catch(()=>null)
          if(!r.ok)throw new Error(d?.error||t('视频导入失败。'))
          addNode('video',p,{title:f.name.slice(0,40),lib:d.item.id,imported:true})
        }else throw new Error(t('不支持的文件：{0}',f.name))
        p={x:p.x+40,y:p.y+40}
      }catch(err){note=err.message}
    }
    render()
  }
  /** 截取视频节点当前帧，在右边建一个图片节点 */
  function grabFrame(node){
    const v=nodeEl(node.id)?.querySelector('video')
    if(!v||!v.videoWidth){note=t('视频还没加载好，请稍后再试。');paintNote();return}
    const k=Math.min(1,2048/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas')
    c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k)
    let src
    try{c.getContext('2d').drawImage(v,0,0,c.width,c.height);src=c.toDataURL('image/jpeg',0.9)}catch{note=t('这一帧没有截取成功。');paintNote();return}
    addNode('image',{x:node.x+TYPES.video.w+60+TYPES.image.w/2,y:node.y+60},{title:t('{0} · {1} 秒',node.title||t('视频'),v.currentTime.toFixed(1)).slice(0,60),src,imported:true})
    render()
  }

  // ── 渲染 ──
  function histHtml(n){
    const h=Array.isArray(n.history)?n.history:[]
    if(h.length<2)return ''
    return `<div class="cv-hist" role="group" aria-label="${t('生成记录')}">${h.map((x,i)=>{
      const on=(x.lib||'')===(n.lib||'')&&(x.src||'')===(n.src||'')
      return `<button type="button" class="${on?'on':''}" data-cv="pickHist" data-id="${n.id}" data-value="${i}" title="${e(t('第 {0} 次结果',i+1)+(x.model?' · '+x.model:''))}">${n.type==='image'&&x.src?`<img src="${e(x.src)}" alt="">`:i+1}</button>`
    }).join('')}</div>`
  }
  function runHtml(n){
    const lib=libtvMode(),busy=n.status==='running'
    if(lib&&n.type==='audio')return `<p class="cv-tip">${icon('info',12)}${t('音频节点只能用「自有模型」生成。请到「模型配置」选「自有模型」。')}</p>`
    const refNote=lib&&upstream(n).some(x=>x.type==='image')?`<p class="cv-tip">${icon('info',12)}${t('LibTV 路线不使用参考图，连进来的图片会被忽略。')}</p>`:''
    if(lib&&confirming.has(n.id)&&!busy)return refNote+`<div class="cv-confirm"><p>${n.type==='video'?t('将用你的 LibTV 账号额度生成一条 {0} 秒视频，提交后立即扣除。',Number(n.duration)===10?10:5):t('将用你的 LibTV 账号额度生成一张图片，提交后立即扣除。')}</p>
      <div><button type="button" class="soft" data-cv="libtvCancel" data-id="${n.id}">${t('取消')}</button><button type="button" class="primary" data-cv="libtvGo" data-id="${n.id}">${t('确认用 LibTV 额度生成')}</button></div></div>`
    const info=n.error?`<span class="cv-err" title="${e(statusText(n.error))}">${e(statusText(n.error))}</span>`:n.model?`<span class="tiny">${e(n.model)}</span>`:lib?`<span class="tiny">LibTV</span>`:'<span></span>'
    const label=busy?'<i class="dot-loader"></i> '+t(n.libtv?'LibTV 生成中':'生成中')
      :n.libtv?.id?icon('reload',13)+' '+t('查询 LibTV 结果')
      :icon('spark',13)+' '+t(n.src||n.lib?'重新生成':'生成')
    return refNote+`<div class="cv-run">${info}<button type="button" class="primary" data-cv="run" data-id="${n.id}" ${busy?'disabled':''}>${label}</button></div>`
  }
  function nodeHtml(n){
    const T=TYPES[n.type],gen=n.type!=='text'&&!n.imported
    const media=n.type==='image'?(n.src?`<img src="${e(n.src)}" alt="">`:`<div class="cv-ph">${icon('image',26)}<span>${t('生成后显示在这里')}</span></div>`)
      :n.type==='video'?(n.lib?`<video controls playsinline preload="metadata" data-lib="${e(n.lib)}" data-cover="${e(n.lib)}"></video>`:`<div class="cv-ph">${icon('play',26)}<span>${t('生成后显示在这里')}</span></div>`)
      :n.type==='audio'?(n.src?`<audio controls src="${e(n.src)}"></audio>`:`<div class="cv-ph small">${icon('waveform',22)}<span>${t('生成后显示在这里')}</span></div>`):''
    const tools=n.type==='video'&&n.lib?`<div class="cv-tools"><button type="button" data-cv="grab" data-id="${n.id}" title="${t('把视频当前画面截成一张图片，放到右边')}">${icon('image',13)} ${t('截取当前帧')}</button></div>`:''
    const opts=n.type==='image'||n.type==='video'?`<div class="cv-opts">${RATIOS.map(r=>`<button type="button" class="${n.ratio===r?'on':''}" data-cv="ratio" data-id="${n.id}" data-value="${r}">${r}</button>`).join('')}${n.type==='video'?[5,10].map(d=>`<button type="button" class="${Number(n.duration)===d?'on':''}" data-cv="duration" data-id="${n.id}" data-value="${d}">${d}s</button>`).join(''):''}</div>`
      :n.type==='audio'&&!n.imported?`<div class="cv-opts"><button type="button" class="${n.audioKind==='tts'?'on':''}" data-cv="audioKind" data-id="${n.id}" data-value="tts">${t('配音')}</button><button type="button" class="${n.audioKind==='music'?'on':''}" data-cv="audioKind" data-id="${n.id}" data-value="music">${t('配乐')}</button></div>`:''
    return `<div class="cv-node ${sel.has(n.id)?'sel':''} t-${n.type}" data-node="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${T.w}px">
      <div class="cv-head" data-drag="${n.id}">${icon(T.icon,14)}<input class="cv-title" data-title="${n.id}" value="${e(n.title)}" aria-label="${t('节点名称')}"><button type="button" class="cv-x" data-cv="remove" data-id="${n.id}" aria-label="${t('删除节点')}">×</button></div>
      ${n.type!=='text'?`<i class="cv-port in" title="${t('输入')}"></i>`:''}<i class="cv-port out" data-port="${n.id}" title="${t('拖到其它节点作为它的输入；拖到空白处新建节点')}"></i>
      ${n.type==='text'?`<textarea class="cv-text" data-prompt="${n.id}" rows="5" placeholder="${t('写下创意、剧情、画面描述…')}">${e(n.prompt)}</textarea>`
        :`<div class="cv-media">${media}</div>${histHtml(n)}${tools}${gen?`<textarea class="cv-text small" data-prompt="${n.id}" rows="2" placeholder="${t(n.type==='audio'&&n.audioKind==='tts'?'要朗读的文字（也可连文本节点进来）':'提示词（也可连文本节点进来）')}">${e(n.prompt)}</textarea>
        ${opts}${runHtml(n)}`:''}`}
    </div>`
  }
  function edgePath(x){
    const a=find(x.from),b=find(x.to)
    if(!a||!b)return ''
    const ae=nodeEl(a.id),be=nodeEl(b.id)
    const x1=a.x+TYPES[a.type].w,y1=a.y+(ae?ae.offsetHeight/2:60),x2=b.x,y2=b.y+(be?be.offsetHeight/2:60)
    const dx=Math.max(40,Math.abs(x2-x1)/2)
    return `M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`
  }
  function paintEdges(temp){
    const svg=page.querySelector('.cv-edges');if(!svg)return
    svg.innerHTML=cv.edges.map(x=>`<path d="${edgePath(x)}" class="${x.id===selectedEdge?'sel':''}" data-edge="${x.id}"/>`).join('')+(temp?`<path d="${temp}" class="temp"/>`:'')
  }
  function paintSel(){for(const x of page.querySelectorAll('.cv-node'))x.classList.toggle('sel',sel.has(x.dataset.node))}
  function paintNote(){const n=page.querySelector('.cv-note');if(n){n.textContent=note;n.hidden=!note}}
  function paintZoom(){
    const u=page.querySelector('[data-cv="undo"]'),r=page.querySelector('[data-cv="redo"]')
    if(u)u.disabled=!(hist.canUndo()||saveTimer)
    if(r)r.disabled=!hist.canRedo()
  }
  function skillChip(){
    return skill?`<span class="cv-skill">${icon('layers',13)}${e(t(skill.name))}<button type="button" data-cv="skillMenu" aria-label="${t('技能选项')}">${icon('chevron',12)}</button><button type="button" data-cv="skillOff" aria-label="${t('取消技能')}">×</button></span>`:''
  }
  function menuHtml(){
    if(!menu)return ''
    // 从输出口拖出来的：只列能接输入的节点类型，选了就连上
    const types=Object.entries(TYPES).filter(([k])=>!menu.from||k!=='text')
    return `<div class="cv-menu" style="left:${menu.sx}px;top:${menu.sy}px">${menu.from?`<p class="cv-menu-h">${t('新建并连上')}</p>`:''}${types.map(([k,v])=>`<button type="button" data-cv="menuAdd" data-value="${k}">${icon(v.icon,14)} ${t(v.label)}${k==='text'?'':' · '+t('生成')}</button>`).join('')}${menu.from?'':`<button type="button" data-cv="pickFiles">${icon('folder',14)} ${t('导入本地文件')}</button>`}</div>`
  }
  function render(){
    if(page.hidden)return
    const empty=!cv.nodes.length
    const rail=[['nodes','layers','节点列表'],['library','folder','素材库'],['skills','spark','技能广场'],['add','plus','添加节点'],['all','board','全部功能']]
    page.innerHTML=o.header('canvas')+`<div class="cv-shell">
      <aside class="cv-rail"><button type="button" class="cv-back" data-cv="back" title="${t(backTo==='skills'?'返回技能广场':'返回开始创作')}">${icon('left',18)}<span>${t('返回')}</span></button>${rail.map(([id,ic,label])=>`<button type="button" class="${panel===id?'on':''}" data-cv="rail" data-value="${id}">${icon(ic,18)}<span>${t(label)}</span></button>`).join('')}</aside>
      ${panel==='nodes'?`<div class="cv-panel"><b>${t('节点列表')}</b>${cv.nodes.length?cv.nodes.map(n=>`<button type="button" data-cv="focus" data-id="${n.id}">${icon(TYPES[n.type].icon,13)}<span>${e(n.title)}</span></button>`).join(''):`<p class="tiny">${t('还没有节点。')}</p>`}</div>`:''}
      ${panel==='library'?`<div class="cv-panel" id="cvLib"><b>${t('素材库')}</b><p class="tiny">${t('正在读取…')}</p></div>`:''}
      <div class="cv-stage" tabindex="0" aria-label="${t('画布')}">
        <div class="cv-world"><svg class="cv-edges"></svg>${cv.nodes.map(nodeHtml).join('')}</div>
        ${empty?`<div class="cv-empty"><p>${t('双击画布')} ${icon('wand',15)} ${t('创建节点')}</p><div class="cv-starts">
          <button type="button" data-cv="pickFiles">${icon('folder',20)}<span>${t('导入本地文件')}</span></button>
          <button type="button" data-cv="new" data-value="image">${icon('image',20)}<span>${t('生成图片')}</span></button>
          <button type="button" data-cv="new" data-value="video">${icon('play',20)}<span>${t('生成视频')}</span></button>
          <button type="button" data-cv="new" data-value="audio">${icon('waveform',20)}<span>${t('生成音频')}</span></button></div></div>`:''}
        <form class="cv-ask ${empty?'center':''}" data-cv-form>${skillChip()}<input id="cvAsk" class="input" maxlength="2000" placeholder="${e(skill?t('用「{0}」做点什么，例如：一支 15 秒的咖啡广告',t(skill.name)):t('写下想做的画面，例如：雨夜霓虹街头的电影感短片'))}" autocomplete="off"><button type="submit" class="cv-send" aria-label="${t('发送')}">${icon('right',16)}</button></form>
        ${menuHtml()}
        ${skill&&panel==='skillMenu'?`<div class="cv-skillmenu"><p>${e(t(skill.desc))}</p><button type="button" class="soft" data-cv="skillBrief">${icon('text',13)} ${t('改为写进创作工作台的创意描述')}</button></div>`:''}
        <div class="cv-zoom"><button type="button" data-cv="undo" title="${t('撤销')} (${keyLabel('⌘Z')})" aria-label="${t('撤销')}">${icon('undo',15)}</button><button type="button" data-cv="redo" title="${t('重做')} (${keyLabel('⇧⌘Z')})" aria-label="${t('重做')}">${icon('redo',15)}</button><i class="cv-sep"></i><button type="button" data-cv="zoom" data-value="-1" aria-label="${t('缩小')}">−</button><b>100%</b><button type="button" data-cv="zoom" data-value="1" aria-label="${t('放大')}">+</button><button type="button" data-cv="fit">${t('适应')}</button><button type="button" data-cv="arrange" title="${t('按连线自左向右排列节点')}">${t('整理')}</button></div>
        <p class="cv-note" role="status" ${note?'':'hidden'}>${e(note)}</p>
        <input type="file" class="cv-files" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,audio/*" hidden>
      </div></div>`
    applyView();paintZoom()
    requestAnimationFrame(()=>paintEdges())
    for(const v of page.querySelectorAll('video[data-lib]'))void videoUrl(v.dataset.lib).then(u=>{v.src=u}).catch(()=>{})
    paintCovers(page,id=>({id}))   // 素材库封面当 poster（首帧空白的视频不再显示成一块空白）
    if(panel==='library')void paintLibrary()
  }
  async function paintLibrary(){
    const box=page.querySelector('#cvLib');if(!box)return
    try{
      const {items}=await api('/api/media/list')
      const ok=items.filter(it=>!it.job||it.job.state==='done')
      box.innerHTML=`<b>${t('素材库')}</b>`+(ok.length?ok.map(it=>`<button type="button" data-cv="addLib" data-id="${e(it.id)}" data-name="${e(it.name)}">${icon('film',13)}<span>${e(it.name)}</span></button>`).join(''):`<p class="tiny">${t('素材库还是空的。')}</p>`)
    }catch(err){box.innerHTML=`<b>${t('素材库')}</b><p class="error">${e(err.message)}</p>`}
  }
  function fit(){
    if(!cv.nodes.length){cv.view={x:0,y:0,z:1};applyView();return}
    const r=stage().getBoundingClientRect()
    const minX=Math.min(...cv.nodes.map(n=>n.x)),minY=Math.min(...cv.nodes.map(n=>n.y))
    const maxX=Math.max(...cv.nodes.map(n=>n.x+TYPES[n.type].w)),maxY=Math.max(...cv.nodes.map(n=>n.y+(nodeEl(n.id)?.offsetHeight||320)))
    const z=Math.max(0.25,Math.min(1.2,Math.min((r.width-120)/(maxX-minX),(r.height-160)/(maxY-minY))))
    cv.view={z,x:(r.width-(maxX-minX)*z)/2-minX*z,y:(r.height-(maxY-minY)*z)/2-minY*z}
    applyView();save()
  }
  function focusNode(id){
    const n=find(id);if(!n)return
    const r=stage().getBoundingClientRect()
    cv.view={...cv.view,x:r.width/2-(n.x+TYPES[n.type].w/2)*cv.view.z,y:r.height/2-(n.y+120)*cv.view.z}
    sel=new Set([id]);render()
  }

  // ── 交互 ──
  page.addEventListener('click',async ev=>{
    const el=ev.target.closest('[data-cv]')
    if(!el){
      if(menu&&!ev.target.closest('.cv-menu')){menu=null;render()}
      const edge=ev.target.closest('[data-edge]');if(edge){selectedEdge=edge.dataset.edge;sel.clear();paintSel();paintEdges()}
      return
    }
    const act=el.dataset.cv,val=el.dataset.value,id=el.dataset.id,node=find(id)
    if(act==='back'){flushSave();if(backTo==='skills')o.openSkills?.();else o.openStart?.();return}
    if(act==='rail'){
      if(val==='skills'){o.openSkills();return}
      if(val==='all'){o.openStart();return}
      if(val==='add'){const r=stage().getBoundingClientRect();menu={sx:r.width/2-90,sy:r.height/2-120,...viewCenter()};panel='';render();return}
      panel=panel===val?'':val;render();return
    }
    if(act==='new'){addNode(val);render();return}
    if(act==='menuAdd'&&menu){
      const from=menu.from,n=addNode(val,{x:menu.x+TYPES[val].w/2,y:menu.y+60})
      if(from)connect(from,n.id)
      menu=null;render();return
    }
    if(act==='pickFiles'){page.querySelector('.cv-files').dataset.at=menu?JSON.stringify({x:menu.x,y:menu.y}):'';menu=null;page.querySelector('.cv-files').click();return}
    if(act==='remove'){removeNodes([id]);return}
    if(act==='run'&&node){await run(node);return}
    if(act==='libtvGo'&&node){libtvAgreed=id;confirming.delete(id);await run(node);return}
    if(act==='libtvCancel'){confirming.delete(id);render();return}
    if(act==='ratio'&&node){node.ratio=val;save();render();return}
    if(act==='duration'&&node){node.duration=Number(val);save();render();return}
    if(act==='audioKind'&&node){node.audioKind=val;save();render();return}
    if(act==='pickHist'&&node){const h=node.history?.[Number(val)];if(h){Object.assign(node,{src:h.src||'',url:h.url||'',lib:h.lib||'',model:h.model||''});node.error='';save();render()}return}
    if(act==='grab'&&node){grabFrame(node);return}
    if(act==='focus'){focusNode(id);return}
    if(act==='addLib'){addNode('video',null,{title:el.dataset.name.slice(0,40),lib:id,imported:true});render();return}
    if(act==='zoom'){zoomAt(Number(val)>0?1.2:1/1.2);return}
    if(act==='fit'){fit();return}
    if(act==='arrange'){arrange();return}
    if(act==='undo'){undo();return}
    if(act==='redo'){redo();return}
    if(act==='skillOff'){skill=null;panel='';render();return}
    if(act==='skillMenu'){panel=panel==='skillMenu'?'':'skillMenu';render();return}
    if(act==='skillBrief'&&skill){o.useSkillInBrief(skill);return}
  })
  page.addEventListener('submit',ev=>{
    if(!ev.target.matches('[data-cv-form]'))return
    ev.preventDefault()
    const input=page.querySelector('#cvAsk'),text=input.value.trim()
    if(!text&&!skill)return
    // 发送：建一个文本节点（需求 + 技能要求），右侧接一个图片生成节点，由用户点「生成」
    const c=viewCenter()
    const prompt=[text,skill?.directive?`【${t(skill.name)}】${skill.directive}`:''].filter(Boolean).join('\n\n')
    const a=addNode('text',{x:c.x-180,y:c.y},{title:text?text.slice(0,16):t(skill.name),prompt})
    const b=addNode('image',{x:c.x+200,y:c.y},{title:t('画面')})
    connect(a.id,b.id);sel=new Set([b.id]);input.value=''
    note=t('已建好节点：点右边节点的「生成」开始出图，也可以把它改成视频或再接更多节点。')
    render()
  })
  page.addEventListener('input',ev=>{
    const el=ev.target
    if(el.dataset.prompt){const n=find(el.dataset.prompt);if(n){n.prompt=el.value;save();requestAnimationFrame(()=>paintEdges())}}
    if(el.dataset.title){const n=find(el.dataset.title);if(n){n.title=el.value.slice(0,60);save()}}
  })
  page.addEventListener('change',ev=>{
    if(!ev.target.classList.contains('cv-files'))return
    const files=[...ev.target.files];ev.target.value=''
    let at=null;try{at=ev.target.dataset.at?JSON.parse(ev.target.dataset.at):null}catch{}
    void importFiles(files,at)
  })
  page.addEventListener('dblclick',ev=>{
    if(!ev.target.closest('.cv-stage')||ev.target.closest('.cv-node,.cv-ask,.cv-zoom,.cv-menu,.cv-empty .cv-starts'))return
    const r=stage().getBoundingClientRect(),w=toWorld(ev.clientX,ev.clientY)
    menu={sx:ev.clientX-r.left,sy:ev.clientY-r.top,...w};panel='';render()
  })
  function zoomAt(f,cx,cy){
    const r=stage().getBoundingClientRect(),v=cv.view
    const px=cx??r.left+r.width/2,py=cy??r.top+r.height/2
    const z=Math.max(0.2,Math.min(2.5,v.z*f)),k=z/v.z
    cv.view={z,x:px-r.left-(px-r.left-v.x)*k,y:py-r.top-(py-r.top-v.y)*k}
    applyView();save()
  }
  page.addEventListener('wheel',ev=>{
    if(!ev.target.closest('.cv-stage')||ev.target.closest('textarea,.cv-panel'))return
    ev.preventDefault()
    if(ev.ctrlKey||ev.metaKey)zoomAt(Math.exp(-ev.deltaY*0.01),ev.clientX,ev.clientY)
    else{cv.view.x-=ev.deltaX;cv.view.y-=ev.deltaY;applyView();save()}
  },{passive:false})
  // 拖动：空白处平移画布（按住 Shift 框选）；节点标题拖动选中的节点；输出口拖出连线（放到空白处新建节点）
  page.addEventListener('pointerdown',ev=>{
    if(ev.button!==0||!ev.target.closest('.cv-stage'))return
    const port=ev.target.closest('[data-port]'),head=ev.target.closest('[data-drag]')
    if(ev.target.closest('input,textarea,button,video,audio,.cv-ask,.cv-zoom,.cv-menu,.cv-empty .cv-starts')&&!port)return
    // 点画布时让键盘快捷键回到画布（离开正在输入的框）
    const active=document.activeElement
    if(active&&page.contains(active)&&active.matches('input,textarea'))active.blur()
    const start={x:ev.clientX,y:ev.clientY},nodeBox=ev.target.closest('[data-node]')
    if(ev.shiftKey&&nodeBox&&!port){
      const nid=nodeBox.dataset.node
      if(sel.has(nid))sel.delete(nid);else sel.add(nid)
      selectedEdge='';paintSel();paintEdges();ev.preventDefault();return
    }
    let move,up
    if(port){
      const from=find(port.dataset.port),el=port.closest('.cv-node')
      const x1=from.x+TYPES[from.type].w,y1=from.y+el.offsetHeight/2
      move=m=>{const p=toWorld(m.clientX,m.clientY),dx=Math.max(40,Math.abs(p.x-x1)/2);paintEdges(`M${x1},${y1} C${x1+dx},${y1} ${p.x-dx},${p.y} ${p.x},${p.y}`)}
      up=u=>{
        const hit=document.elementFromPoint(u.clientX,u.clientY),target=hit?.closest('[data-node]')
        paintEdges()
        if(target){connect(from.id,target.dataset.node);paintEdges();return}
        if(!hit?.closest('.cv-stage')||hit.closest('.cv-ask,.cv-zoom,.cv-menu,.cv-panel,.cv-empty .cv-starts'))return
        if(Math.hypot(u.clientX-start.x,u.clientY-start.y)<8)return
        // 松手后浏览器还会派发一次 click，会把刚打开的菜单关掉：等它过去再打开
        const r=stage().getBoundingClientRect(),w=toWorld(u.clientX,u.clientY)
        setTimeout(()=>{menu={sx:u.clientX-r.left,sy:u.clientY-r.top,...w,from:from.id};panel='';render()},0)
      }
    }else if(head&&!ev.target.closest('input')){
      const n=find(head.dataset.drag)
      if(!sel.has(n.id)){sel=new Set([n.id]);paintSel()}
      selectedEdge=''
      const group=[...sel].map(find).filter(Boolean).map(x=>({n:x,el:nodeEl(x.id),ox:x.x,oy:x.y}))
      move=m=>{
        const dx=(m.clientX-start.x)/cv.view.z,dy=(m.clientY-start.y)/cv.view.z
        for(const g of group){g.n.x=Math.round(g.ox+dx);g.n.y=Math.round(g.oy+dy);if(g.el){g.el.style.left=g.n.x+'px';g.el.style.top=g.n.y+'px'}}
        paintEdges()
      }
      up=()=>save()
    }else if(!nodeBox&&ev.shiftKey){
      // 框选：在已选的基础上加选
      const s=stage(),r=s.getBoundingClientRect(),base=new Set(sel),p0=toWorld(start.x,start.y),box=document.createElement('div')
      box.className='cv-marquee';s.append(box)
      move=m=>{
        box.style.cssText=`left:${Math.min(start.x,m.clientX)-r.left}px;top:${Math.min(start.y,m.clientY)-r.top}px;width:${Math.abs(m.clientX-start.x)}px;height:${Math.abs(m.clientY-start.y)}px`
        const p1=toWorld(m.clientX,m.clientY),x1=Math.min(p0.x,p1.x),x2=Math.max(p0.x,p1.x),y1=Math.min(p0.y,p1.y),y2=Math.max(p0.y,p1.y)
        sel=new Set(base)
        for(const n of cv.nodes){const h=nodeEl(n.id)?.offsetHeight||120;if(n.x<x2&&n.x+TYPES[n.type].w>x1&&n.y<y2&&n.y+h>y1)sel.add(n.id)}
        paintSel()
      }
      up=()=>box.remove()
    }else if(!nodeBox){
      const ox=cv.view.x,oy=cv.view.y
      if(sel.size||selectedEdge){sel.clear();selectedEdge='';paintSel();paintEdges()}
      move=m=>{cv.view.x=ox+m.clientX-start.x;cv.view.y=oy+m.clientY-start.y;applyView()}
      up=()=>save()
    }else{
      if(!sel.has(nodeBox.dataset.node)){sel=new Set([nodeBox.dataset.node]);selectedEdge='';paintSel();paintEdges()}
      return
    }
    ev.preventDefault()
    const onUp=u=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',onUp);up(u)}
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',onUp)
  })
  // 快捷键挂在 document 上：点过画布后焦点常在 body；输入框、别的页面和弹窗里不拦截
  document.addEventListener('keydown',ev=>{
    if(page.hidden||!loaded)return
    const tg=ev.target
    if(tg!==document.body&&tg!==document.documentElement&&!page.contains(tg))return
    if(tg.closest?.('input,textarea,select,[contenteditable="true"],dialog'))return
    const mod=ev.metaKey||ev.ctrlKey,k=ev.key.toLowerCase()
    if(mod&&k==='z'){ev.preventDefault();if(ev.shiftKey)redo();else undo();return}
    if(mod&&k==='y'){ev.preventDefault();redo();return}
    if(mod&&k==='a'){ev.preventDefault();sel=new Set(cv.nodes.map(n=>n.id));selectedEdge='';paintSel();paintEdges();return}
    if(mod&&k==='c'){
      if(!sel.size||String(window.getSelection?.()||''))return
      ev.preventDefault();clip=copySelection(cv,sel);pasteN=0;return
    }
    if(mod&&k==='v'){if(!clip?.nodes.length)return;ev.preventDefault();pasteN++;paste(clip,40*pasteN);return}
    if(mod&&k==='d'){if(!sel.size)return;ev.preventDefault();paste(copySelection(cv,sel),40);return}
    if(ev.key==='Delete'||ev.key==='Backspace'){
      if(selectedEdge){cv.edges=cv.edges.filter(x=>x.id!==selectedEdge);selectedEdge='';save();paintEdges();ev.preventDefault();return}
      if(sel.size){removeNodes([...sel]);ev.preventDefault()}
      return
    }
    if(ev.key==='Escape'){
      if(menu){menu=null;render();return}
      if(sel.size||selectedEdge){sel.clear();selectedEdge='';paintSel();paintEdges()}
    }
  })
  // 页面外放文件也能导入
  page.addEventListener('dragover',ev=>{if(ev.dataTransfer?.types?.includes('Files')){ev.preventDefault()}})
  page.addEventListener('drop',ev=>{if(!ev.dataTransfer?.files?.length)return;ev.preventDefault();void importFiles([...ev.dataTransfer.files],toWorld(ev.clientX,ev.clientY))})

  return {
    /** 打开画布；带技能（id 或技能对象，导入的技能传对象）时把技能放到底部输入框上 */
    async show(skillId){
      // 记住从哪里来：从技能广场「使用」进来的回技能广场，其他回「开始创作」
      backTo=skillId?'skills':'start'
      if(!o.pages.show('canvas'))return
      if(skillId)skill=typeof skillId==='object'?skillId:ALL_SKILLS.find(x=>x.id===skillId&&x.kind==='craft')||null
      panel='';menu=null
      render()
      await Promise.all([load(),loadKinds()])
      if(o.pages.is('canvas')){render();page.querySelector('#cvAsk')?.focus()}
    },
  }
}
