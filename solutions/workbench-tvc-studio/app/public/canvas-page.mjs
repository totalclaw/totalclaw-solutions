// 画布：节点式创作（文本 / 图片 / 视频 / 音频节点，连线表示「用作输入」）。
// 从技能广场点「使用」会带着技能进来：技能显示在底部输入框上，发送后技能要求写进新建的文本节点。
// 生成走「模型配置」里选的通道：自有模型（/api/media-generate），或 LibTV（图片 / 视频，用个人账号额度）；
// 画布跟着项目走：从技能进来先建项目，项目的画布存在项目文件夹里的「画布.json」；默认项目用工作目录「画布/canvas.json」。撤销 / 重做只记节点和连线，不记视图。
import {t,statusText} from './locale.mjs'
import {setFailure} from './content-blocked.mjs'
import {icon} from './icons.mjs'
import {keyLabel} from './shortcut-label.mjs'
import {studioHeaders,accountRequest,imageData} from './jimeng-account.mjs'
import {ALL_SKILLS} from './skills.mjs'
import {paintCovers} from './media-cover.mjs'
import {showImagePreview} from './image-viewer.mjs'
import {showVideoPreview} from './video-viewer.mjs'
import {mediaEtaText,mediaPace} from './eta-learning.mjs'
import {clockText} from './progress-eta.mjs'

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
/** 还没画出来的节点按这个高度估（画出来以后用实际高度） */
const EST_H={text:200,image:440,video:400,audio:220}
const NODE_GAP=32
/** 列距：最宽的节点类型（视频 320）+ 100。整理和新建的链共用，各行的列左右对齐 */
const COL_W=Math.max(...Object.values(TYPES).map(x=>x.w))+100

/**
 * 给新节点找空位：从想放的位置开始，压到哪个节点就挪到它下面，直到不和任何节点重叠（四周留 NODE_GAP）。
 * rects / box 都是 {x,y,w,h}；返回挪好的 {x,y,w,h}。
 */
/**
 * 图片节点用作参考时传什么：有公网地址用地址；没有（自有模型返回的图、导入的本地图都只有内嵌数据）就用内嵌数据。
 * 以前只认 http 地址，自有模型出的「画面」会被悄悄丢掉，视频变成不带首帧的文生视频。
 */
/** 用作视频首帧的图片要加的要求（模型看的，不翻译） */
export const FIRST_FRAME_RULE='这张图用作视频的第一帧：只要一整幅连续的画面，不要多格拼图、分镜表、九宫格，不要排版文字和标注。'
export function refSource(n){
  if(/^https:\/\//i.test(n?.url||''))return n.url
  if(/^data:image\//i.test(n?.src||''))return n.src
  return ''
}
/**
 * 视频节点怎么用连进来的图片（images 已按节点上的顺序排好：[{id, ref}]）：
 * - frames（默认）：第 1 张首帧、第 2 张尾帧，多出来的不用；
 * - refs：全部当参考图（最多 4 张），模型按参考生成，不限定首尾画面。
 * 返回请求字段、每张图的用途（界面标注用）、没用上的张数。
 */
export function videoFrames(images,mode){
  const roles={},body={}
  if(mode==='refs'){
    const used=images.slice(0,4)
    images.forEach((x,i)=>{roles[x.id]=i<4?'参考 '+(i+1):''})
    if(used.length)body.refImageUrls=used.map(x=>x.ref)
    return {body,roles,unused:Math.max(0,images.length-4)}
  }
  images.forEach((x,i)=>{roles[x.id]=i===0?'首帧':i===1?'尾帧':''})
  if(images[0])body.imageUrl=images[0].ref
  if(images[1])body.endImageUrl=images[1].ref
  return {body,roles,unused:Math.max(0,images.length-2)}
}
/** 提示词里 @ 了哪些资产（按名字认，「@名字」出现就算；长名字优先，免得「@女主角」也算成「@女主」） */
export function mentionedAssets(text,assets){
  const s=String(text||''),hit=[],used=[]
  for(const a of [...assets].filter(a=>a.name).sort((x,y)=>y.name.length-x.name.length)){
    const at=s.indexOf('@'+a.name)
    if(at<0||used.some(([b,e])=>at>=b&&at<e))continue
    used.push([at,at+a.name.length+1]);hit.push(a)
  }
  return hit
}
/** 光标前正在输入的「@关键字」（还没有空白），不是在 @ 就返回 null */
export function atQuery(text,caret){
  const before=String(text||'').slice(0,caret),i=before.lastIndexOf('@')
  if(i<0)return null
  const q=before.slice(i+1)
  return /[\s@]/.test(q)||q.length>20?null:q
}
/** 分组框：包住组里所有节点（rects: {x,y,w,h}），四周留 pad，上面多留一条放组名 */
export function groupBox(rects,pad=20,head=34){
  if(!rects.length)return null
  const x=Math.min(...rects.map(r=>r.x))-pad,y=Math.min(...rects.map(r=>r.y))-pad-head
  return {x,y,w:Math.max(...rects.map(r=>r.x+r.w))+pad-x,h:Math.max(...rects.map(r=>r.y+r.h))+pad-y}
}
/** 只整理选中的节点：按它们之间的连线从左到右排，整体仍放在原来选区的左上角 */
export function arrangeSelection(nodes,edges,size,ids){
  const pick=new Set(ids),sub=nodes.filter(n=>pick.has(n.id))
  if(sub.length<2)return new Map()
  const pos=arrangeNodes(sub,edges.filter(x=>pick.has(x.from)&&pick.has(x.to)),size)
  const ox=Math.min(...sub.map(n=>n.x)),oy=Math.min(...sub.map(n=>n.y))
  const px=Math.min(...[...pos.values()].map(p=>p.x)),py=Math.min(...[...pos.values()].map(p=>p.y))
  return new Map([...pos].map(([id,p])=>[id,{x:p.x-px+ox,y:p.y-py+oy}]))
}
/** 截下来的画面几乎全黑（没解码出来）：抽样看亮度 */
export function isBlankFrame(canvas){
  try{
    const w=Math.min(64,canvas.width),h=Math.min(36,canvas.height),c=document.createElement('canvas');c.width=w;c.height=h
    const g=c.getContext('2d');g.drawImage(canvas,0,0,w,h)
    const d=g.getImageData(0,0,w,h).data;let max=0
    for(let i=0;i<d.length;i+=4)max=Math.max(max,d[i],d[i+1],d[i+2])
    return max<8
  }catch{return false}
}
export function findFreeSpot(rects,box,gap=NODE_GAP){
  const b={...box}
  const hit=r=>b.x<r.x+r.w+gap&&r.x<b.x+b.w+gap&&b.y<r.y+r.h+gap&&r.y<b.y+b.h+gap
  for(let i=0;i<500;i++){
    const r=rects.find(hit)
    if(!r)return b
    b.y=r.y+r.h+gap
  }
  return b
}

/**
 * 打开画布时把真正重叠的节点分开（以前新建节点一律放在视图正中，会叠在一起）。
 * 从上到下逐个看：和已看过的节点有重叠才挪，挪到所有其它节点都让开的地方；没重叠的一个都不动。
 * boxes：[{id,x,y,w,h}]；返回要挪的 [{id,x,y}]。
 */
export function untangleNodes(boxes,gap=NODE_GAP){
  const cur=boxes.map(b=>({...b}))
  const order=[...cur].sort((a,b)=>a.y-b.y||a.x-b.x)
  const overlap=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h
  const seen=[],moved=[]
  for(const b of order){
    if(seen.some(x=>overlap(x,b))){
      const f=findFreeSpot(cur.filter(x=>x!==b),b,gap)
      b.x=f.x;b.y=f.y;moved.push({id:b.id,x:Math.round(b.x),y:Math.round(b.y)})
    }
    seen.push(b)
  }
  return moved
}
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
/**
 * 整理：从左到右按连线顺序排。
 *   · 互相连着的节点算一组（一条创作链），每组占一行，组与组从上到下排，组间留 80；
 *   · 组内按上下游分列（列距 = 最宽节点 + 100，所有组共用同一套列，左右对齐），
 *     下游节点尽量和它的上游对齐（取上游的平均高度），同列往下叠，行距 = 渲染高度 + 40；
 *   · 组的先后、同列的先后都按现在的上下位置，不打乱用户的习惯。
 */
export function arrangeNodes(nodes,edges,size){
  const pos=new Map();if(!nodes.length)return pos
  const rank=layerRanks(nodes,edges),colW=Math.max(COL_W,...nodes.map(n=>size(n).w+100))
  const x0=Math.min(...nodes.map(n=>n.x)),ids=new Set(nodes.map(n=>n.id))
  const links=edges.filter(x=>ids.has(x.from)&&ids.has(x.to)&&x.from!==x.to)
  // 连通分组（并查集）
  const up=new Map(nodes.map(n=>[n.id,n.id]))
  const root=id=>{while(up.get(id)!==id){up.set(id,up.get(up.get(id)));id=up.get(id)}return id}
  for(const x of links)up.set(root(x.from),root(x.to))
  const groups=new Map()
  for(const n of nodes){const r=root(n.id);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(n)}
  const topOf=list=>Math.min(...list.map(n=>n.y))
  const ordered=[...groups.values()].sort((a,b)=>topOf(a)-topOf(b)||Math.min(...a.map(n=>n.x))-Math.min(...b.map(n=>n.x)))
  let top=Math.min(...nodes.map(n=>n.y))
  for(const list of ordered){
    const minRank=Math.min(...list.map(n=>rank.get(n.id)))
    const byRank=new Map()
    for(const n of list){const r=rank.get(n.id)-minRank;if(!byRank.has(r))byRank.set(r,[]);byRank.get(r).push(n)}
    const cursor=new Map();let bottom=top
    for(const r of [...byRank.keys()].sort((a,b)=>a-b)){
      for(const n of byRank.get(r).sort((a,b)=>a.y-b.y||a.x-b.x)){
        const srcs=links.filter(x=>x.to===n.id).map(x=>pos.get(x.from)).filter(Boolean)
        const want=srcs.length?srcs.reduce((v,p)=>v+p.y,0)/srcs.length:top
        const y=Math.max(want,cursor.get(r)??top)
        pos.set(n.id,{x:Math.round(x0+r*colW),y:Math.round(y)})
        cursor.set(r,y+size(n).h+40);bottom=Math.max(bottom,y+size(n).h)
      }
    }
    top=bottom+80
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

async function api(path,body,signal){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify(body||{}),signal})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw Object.assign(new Error(data?.error||t('本机服务没有完成操作（{0}）。',r.status)),{status:r.status,...(data?.code?{code:data.code}:{})})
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
  // 画布跟着项目走：每个项目一张画布（存在项目文件夹里），没指定项目时用默认项目那张
  const PROJECT_KEY='frame-studio-canvas-project'
  let project={id:'default',name:''}
  const remembered=()=>{try{const v=JSON.parse(localStorage.getItem(PROJECT_KEY)||'null');return v?.id?{id:String(v.id),name:String(v.name||'')}:null}catch{return null}}
  const projectQuery=()=>'?'+new URLSearchParams({project:project.id,name:project.name})
  let clip=null,pasteN=0,libtvAgreed=''
  const blobs=new Map(),hist=createHistory(),running=new Set(),confirming=new Set()
  const find=id=>cv.nodes.find(n=>n.id===id)
  const libtvMode=()=>o.mediaChannel('mode')!=='own'

  // ── 存取 ──
  async function load(){
    if(loaded)return
    try{const r=await api('/api/canvas/load'+projectQuery());if(r.canvas&&Array.isArray(r.canvas.nodes))cv={view:{x:0,y:0,z:1},...r.canvas}}catch(err){note=err.message}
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
    void api('/api/canvas/save'+projectQuery(),{canvas:cv}).catch(err=>{note=err.message;paintNote()})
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
  const boxOf=n=>({x:n.x,y:n.y,w:TYPES[n.type].w,h:nodeEl(n.id)?.offsetHeight||EST_H[n.type]})
  /** 新建节点。默认自动避开已有节点（place:false 表示调用方已经算好了空位） */
  function addNode(type,at,extra={},{place=true}={}){
    const p=at||viewCenter()
    const n={id:uid(),type,x:Math.round(p.x-TYPES[type].w/2),y:Math.round(p.y-60),title:t(TYPES[type].label),prompt:'',ratio:type==='video'?'16:9':'1:1',duration:5,audioKind:'tts',...extra}
    if(place){const f=findFreeSpot(cv.nodes.map(boxOf),{x:n.x,y:n.y,w:TYPES[type].w,h:EST_H[type]});n.x=Math.round(f.x);n.y=Math.round(f.y)}
    cv.nodes.push(n);sel=new Set([n.id]);save();return n
  }
  /** 新的一行：已有内容的最左边、最下面再往下 80；画布是空的就放在视图中间 */
  function nextRow(){
    if(!cv.nodes.length){const c=viewCenter();return {x:c.x-200,y:c.y-120}}
    const b=cv.nodes.map(boxOf)
    return {x:Math.min(...b.map(r=>r.x)),y:Math.max(...b.map(r=>r.y+r.h))+80}
  }
  /** 在新的一行最左边放一个节点（at 是节点左上角） */
  const addRowNode=(type,extra)=>{const r=nextRow();return addNode(type,{x:r.x+TYPES[type].w/2,y:r.y+60},extra,{place:false})}
  /** 新节点落在可视范围外时，把视图移过去（缩放不变），免得用户以为没建出来 */
  function revealNodes(list){
    const st=stage();if(!st||!list.length)return
    const r=st.getBoundingClientRect(),v=cv.view
    const x1=Math.min(...list.map(n=>n.x)),y1=Math.min(...list.map(n=>n.y))
    const x2=Math.max(...list.map(n=>n.x+TYPES[n.type].w)),y2=Math.max(...list.map(n=>n.y+(nodeEl(n.id)?.offsetHeight||EST_H[n.type])))
    const inside=x1*v.z+v.x>=0&&y1*v.z+v.y>=0&&x2*v.z+v.x<=r.width&&y2*v.z+v.y<=r.height
    if(inside)return
    cv.view={z:v.z,x:Math.round(r.width/2-(x1+x2)/2*v.z),y:Math.round(r.height/2-(y1+y2)/2*v.z)}
    applyView();save()
  }
  function removeNodes(ids){
    const gone=new Set(ids)
    cv.nodes=cv.nodes.filter(n=>!gone.has(n.id))
    cv.edges=cv.edges.filter(x=>!gone.has(x.from)&&!gone.has(x.to))
    for(const id of gone){sel.delete(id);confirming.delete(id)}
    if(Array.isArray(cv.groups))cv.groups=cv.groups.map(g=>({...g,ids:g.ids.filter(x=>!gone.has(x))})).filter(g=>g.ids.length)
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
    const pos=arrangeNodes(cv.nodes,cv.edges,boxOf)
    for(const n of cv.nodes){const p=pos.get(n.id);if(p){n.x=p.x;n.y=p.y}}
    flushSave()
    render();fit()
  }
  // ── 分组、选中工具栏 ──
  const groups=()=>Array.isArray(cv.groups)?cv.groups:(cv.groups=[])
  function makeGroup(ids){
    const pick=new Set(ids)
    cv.groups=groups().map(g=>({...g,ids:g.ids.filter(x=>!pick.has(x))})).filter(g=>g.ids.length)
    cv.groups.push({id:uid(),title:t('分组 {0}',cv.groups.length+1),ids:[...pick]})
    save();render()
  }
  function paintGroups(){
    const box=page.querySelector('.cv-groups');if(!box)return
    box.innerHTML=groups().map(g=>{
      const b=groupBox(g.ids.map(find).filter(Boolean).map(n=>({x:n.x,y:n.y,w:TYPES[n.type].w,h:nodeEl(n.id)?.offsetHeight||EST_H[n.type]})))
      if(!b)return ''
      return `<div class="cv-group" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"><div class="cv-group-head" data-group-drag="${g.id}" title="${e(t('拖动整组'))}">${icon('layers',13)}<input data-group-title="${g.id}" value="${e(g.title)}" aria-label="${e(t('分组名称'))}"><button type="button" data-cv="ungroup" data-value="${g.id}">${t('解组')}</button></div></div>`
    }).join('')
  }
  function paintSelBar(){
    const bar=page.querySelector('.cv-selbar');if(!bar)return
    const n=sel.size;bar.hidden=n<2
    if(n<2)return
    const gens=[...sel].map(find).filter(x=>x&&x.type!=='text'&&!x.imported).length
    bar.innerHTML=`<span>${t('已选 {0} 个节点',n)}</span>
      <button type="button" data-cv="selArrange">${icon('layers',13)} ${t('整理所选')}</button>
      <button type="button" data-cv="selGroup">${icon('board',13)} ${t('打组')}</button>
      ${gens?`<button type="button" data-cv="selRun" title="${e(t('按连线顺序依次生成（先出图，再出视频）'))}">${icon('spark',13)} ${t('批量生成（{0}）',gens)}</button>`:''}
      <button type="button" data-cv="selDelete">${icon('trash',13)} ${t('删除')}</button>
      <button type="button" class="cv-x" data-cv="selClear" aria-label="${e(t('取消选择'))}">×</button>`
  }
  /** 批量生成：选中的生成节点按连线先后依次生成（上游的图出完，下游视频才能用它做首帧）；LibTV 每次要确认扣额度，不批量 */
  async function runSelected(){
    if(libtvMode()){note=t('LibTV 每次生成都要确认扣额度，请逐个节点点「生成」。');paintNote();return}
    const ids=[...sel],rank=layerRanks(cv.nodes.filter(n=>ids.includes(n.id)),cv.edges)
    const list=ids.map(find).filter(n=>n&&n.type!=='text'&&!n.imported).sort((a,b)=>(rank.get(a.id)||0)-(rank.get(b.id)||0))
    for(const n of list){
      if(page.hidden)return
      const cur=find(n.id);if(!cur)continue
      await run(cur)
      if(find(n.id)?.error){note=t('「{0}」没有生成成功，后面的先不生成了。',cur.title||t('节点'));paintNote();return}
    }
  }
  /** 生成节点的输入：上游文本节点内容 + 自己的提示词；上游图片作参考（只有网络地址的图片能传给服务） */
  function upstream(node){return cv.edges.filter(x=>x.to===node.id).map(x=>find(x.from)).filter(Boolean)}
  /** 资产：项目在创作工作台里的资产（角色 / 场景 / 产品）+ 画布里「存为资产」的图片 */
  let projectAssets=[]
  const allAssets=()=>[...projectAssets.map(a=>({key:'p:'+a.id,name:a.name,src:a.url,from:'project'})),
    ...(Array.isArray(cv.assets)?cv.assets:[]).map(a=>({key:'c:'+a.id,name:a.name,src:a.src,from:'canvas'}))].filter(a=>a.name&&a.src)
  /** 节点要用的参考图：连进来的图片节点 + 提示词（含连进来的文本）里 @ 的资产，按节点上记的顺序（可调换），新的排在后面 */
  /** 视频怎么用参考图：自己选过就按选的；没选过时，@ 了资产默认「参考图」（人物、产品保持一致），否则「首尾帧」 */
  const modeOf=node=>node.frameMode||(frameItems(node).some(x=>x.id.startsWith('@'))?'refs':'frames')
  function frameItems(node){
    const text=[node.prompt||'',...upstream(node).filter(n=>n.type==='text').map(n=>n.prompt||'')].join('\n')
    const items=[...upstream(node).filter(n=>n.type==='image').map(n=>({id:n.id,src:n.src||n.url||'',ref:refSource(n)})),
      ...mentionedAssets(text,allAssets()).map(a=>({id:'@'+a.key,src:a.src,ref:refSource({url:a.src,src:a.src}),name:a.name}))]
    const order=Array.isArray(node.order)?node.order:[]
    const rank=x=>{const k=order.indexOf(x.id);return k<0?order.length+items.indexOf(x):k}
    return items.sort((a,b)=>rank(a)-rank(b))
  }
  function downstream(node){return cv.edges.filter(x=>x.from===node.id).map(x=>find(x.to)).filter(Boolean)}
  function inputsOf(node){
    const ups=upstream(node)
    let texts=ups.filter(n=>n.type==='text').map(n=>n.prompt.trim()).filter(Boolean)
    // 自己没连文本、也没写提示词：沿用上游画面 / 视频节点的文字（文本 → 画面 → 视频 这样的链，视频不用再写一遍）
    if(!texts.length&&!(node.prompt||'').trim()){
      const seen=new Set([node.id]);let layer=ups.filter(n=>n.type!=='text')
      while(layer.length&&!texts.length){
        for(const n of layer)seen.add(n.id)
        texts=layer.flatMap(n=>[...upstream(n).filter(x=>x.type==='text').map(x=>x.prompt.trim()),(n.prompt||'').trim()]).filter(Boolean)
        layer=layer.flatMap(n=>upstream(n)).filter(n=>n.type!=='text'&&!seen.has(n.id))
      }
    }
    const images=frameItems(node).filter(x=>x.ref).map(x=>({id:x.id,ref:x.ref}))
    return {prompt:[...texts,(node.prompt||'').trim()].filter(Boolean).join('\n\n'),refs:images.map(x=>x.ref),images}
  }
  /** 生成结果回来时节点可能已被撤销 / 删除：按编号重新找，找不到就丢弃 */
  // 生成倒计时：图片、视频按以往实际用时估「预计还需」（和生成工具共用一份学习记录）；音频只报已用时间。
  // 每秒只改节点按钮里的 data-cv-eta 文字，不重绘画布
  const runStart=new Map(),etaTimes=mediaPace(localStorage,{prefix:'frame-studio-gen-seconds:'})
  const etaPhase=n=>n.type==='video'?'video':n.type==='image'?'image':''
  function etaText(n){
    const at=runStart.get(n.id)
    if(!at)return ''
    const phase=etaPhase(n)
    const c=phase&&etaTimes.tick([{id:n.id,phase,start:at,seconds:n.type==='video'?Number(n.duration)||5:undefined}]).get(n.id)
    return c?t(...mediaEtaText(c,clockText)):t('已用 {0}',clockText((Date.now()-at)/1000))
  }
  setInterval(()=>{
    for(const el of document.querySelectorAll('[data-cv-eta]')){const n=find(el.dataset.cvEta);if(n)el.textContent=etaText(n)}
  },1000)
  function finishRun(id,apply){
    running.delete(id)
    const cur=find(id)
    if(cur){apply(cur);if(cur.status==='running')cur.status=cur.src||cur.lib?'done':''}
    // 成功的这次用时记下来，下次估得更准（失败不学）
    if(runStart.has(id)){etaTimes.tick([{id,phase:cur&&!cur.error&&cur.status==='done'?'done':'failed'}]);runStart.delete(id)}
    save();render()
    return cur
  }
  /** 参考图太大（自有模型返回的整张 PNG、导入的大图）先缩到长边 2048 的 JPEG，请求不至于几十 MB */
  async function shrinkRef(url){
    if(!url.startsWith('data:image/')||url.length<1.5e6)return url
    try{
      const img=new Image();img.src=url;await img.decode()
      const k=Math.min(1,2048/Math.max(img.naturalWidth,img.naturalHeight))
      const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k)
      c.getContext('2d').drawImage(img,0,0,c.width,c.height)
      return c.toDataURL('image/jpeg',0.9)
    }catch{return url}
  }
  /** 停止生成：断开请求（本机服务随之停止等待，排队中的视频任务会被取消）；节点回到可生成状态 */
  const stoppers=new Map()
  function stopRun(id){
    const ctrl=stoppers.get(id);if(!ctrl)return
    ctrl.abort();stoppers.delete(id)
    finishRun(id,cur=>{cur.status='';cur.error=t('已停止生成。已经开始生成的任务，模型那边可能仍会计费。')})
  }
  async function run(node){
    const id=node.id
    if(running.has(id))return
    if(node.libtv?.id){void pollLibtv(id);return}
    const why=blocker(node)
    if(why){node.error=why;render();return}
    const {prompt:asked,refs,images}=inputsOf(node)
    // 图片连着视频 = 它是视频首帧：要一整幅画面。分镜 / 海报类技能的要求容易让模型出多格拼图，拿来当首帧视频会从拼图开始
    const prompt=asked&&node.type==='image'&&downstream(node).some(n=>n.type==='video'&&modeOf(n)!=='refs')?asked+'\n\n'+FIRST_FRAME_RULE:asked
    if(!prompt){node.error=t('请写提示词，或连一个文本节点进来。');render();return}
    // 视频接了画面却还没出图：先出图，否则会悄悄变成不带首帧的视频
    if(node.type==='video'&&upstream(node).some(n=>n.type==='image'&&!n.src)){node.error=t('请先生成左边的「画面」，视频会用它做首帧。');render();return}
    note=''   // 「已建好…先点生成」这类提示，开始生成后就过时了
    if(libtvMode())return runLibtv(node,prompt)
    const kind=node.type==='audio'?node.audioKind:TYPES[node.type].kind,type=node.type
    const ctrl=new AbortController();stoppers.set(id,ctrl)
    running.add(id);runStart.set(id,Date.now());node.status='running';node.error=node.hint='';render()
    try{
      const refUrls=await Promise.all(refs.map(shrinkRef))
      const frames=type==='video'?videoFrames(images.map((x,i)=>({id:x.id,ref:refUrls[i]})),modeOf(node)).body:null
      const body={kind,...(kind==='tts'?{text:prompt}:{prompt}),...(type==='image'||type==='video'?{ratio:node.ratio}:{}),
        ...(type==='video'||kind==='music'?{duration:Number(node.duration)||5}:{}),
        ...(type==='video'?frames:refUrls.length?{refImageUrls:refUrls}:{})}
      const r=await api('/api/media-generate',body,ctrl.signal)
      let res
      if(type==='image'){if(!r.images?.length)throw new Error(t('服务没有返回图片。'));res={src:r.images[0],url:r.urls?.[0]||''}}
      else if(type==='video'){if(!r.items?.length)throw new Error(t('服务没有返回视频。'));res={lib:r.items[0].id}}
      else{if(!r.audio)throw new Error(t('服务没有返回音频。'));res={src:'data:'+r.audio.mimeType+';base64,'+r.audio.base64}}
      finishRun(id,cur=>{pushResult(cur,{...res,model:r.model||''});cur.status='done';cur.error=cur.hint=''})
    }catch(err){if(!ctrl.signal.aborted)finishRun(id,cur=>{cur.status='';setFailure(cur,err.message,err.code)})}
    finally{stoppers.delete(id)}
  }
  // ── LibTV：提交即扣额度。requestId 先存进节点再提交，同一个 requestId 服务端不会跑第二次；刷新后只查状态 ──
  async function runLibtv(node,prompt){
    const id=node.id,kind=node.type
    // 每次提交都要先在节点上确认（每次都扣额度）；确认只对这个节点的这一次有效
    if(libtvAgreed!==id){confirming.add(id);node.error=node.hint='';render();return}
    libtvAgreed='';confirming.delete(id)
    const task={id:crypto.randomUUID(),kind,at:Date.now()}
    node.libtv=task;node.status='running';node.error=node.hint='';running.add(id);runStart.set(id,task.at)
    save();flushSave();render()
    try{
      const r=await accountRequest('libtvFreeRun',{confirmed:true,kind,prompt,ratio:RATIOS.includes(node.ratio)?node.ratio:'16:9',
        ...(kind==='video'?{duration:[5,10].includes(Number(node.duration))?Number(node.duration):5}:{}),title:node.title||''},{requestId:task.id})
      if(r.status==='failed'){finishRun(id,cur=>{delete cur.libtv;cur.status='';setFailure(cur,r.reason||t('LibTV 没有生成成功。'),r.code)});return}
    }catch(err){
      // 连不上本机服务时任务可能已经建好：保留编号，之后可以「查询 LibTV 结果」；服务端明确拒绝的就没有扣额度
      finishRun(id,cur=>{if(!err.connection)delete cur.libtv;cur.status='';setFailure(cur,err.message,err.code)})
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
    running.add(id);if(!runStart.has(id))runStart.set(id,task.at||Date.now());start.status='running';start.error=start.hint='';render()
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
        if(!finishRun(id,cur=>{pushResult(cur,{...res,model:'LibTV'});delete cur.libtv;cur.status='done';cur.error=cur.hint=''}))
          {note=t('LibTV 已生成完成，但对应的节点已不在画布上。');paintNote()}
        return
      }
    }catch(err){
      if(err.gone){finishRun(id,()=>{});note=t('LibTV 已生成完成，但对应的节点已不在画布上；可以到 LibTV 的「AI 生成」画布查看。');paintNote();return}
      finishRun(id,cur=>{if(err.drop)delete cur.libtv;cur.status='';setFailure(cur,err.message,err.code)})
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
    const added=[]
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
        added.push(cv.nodes.at(-1))
      }catch(err){note=err.message}
    }
    render();revealNodes(added)
  }
  // 节点名常带着原文件的扩展名（导入的「xx.mp4」）：去掉再按实际格式加，免得下成「xx.mp4.mp4」
  const fileBase=n=>String(n.title||t(TYPES[n.type].label)).replace(/\.(mp4|mov|webm|m4v|png|jpe?g|webp|gif|mp3|wav|ogg|m4a|aac)$/i,'').replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,60)||t(TYPES[n.type].label)
  const extOf=(mime,fallback)=>({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','audio/mpeg':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/ogg':'ogg','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'})[String(mime||'').split(';')[0]]||fallback
  async function nodeFile(n){
    if(n.type==='video'){const url=await videoUrl(n.lib);return {url,ext:'mp4'}}
    const src=n.src||''
    if(src.startsWith('data:'))return {url:src,ext:extOf(src.slice(5,src.indexOf(';')),n.type==='image'?'png':'mp3')}
    // 远程地址：先取成本地文件再下载，否则浏览器会忽略文件名、直接打开网页
    const r=await fetch(src);if(!r.ok)throw new Error(t('文件读取失败，请重新生成。'))
    const blob=await r.blob()
    return {url:URL.createObjectURL(blob),ext:extOf(blob.type,n.type==='image'?'png':'mp3')}
  }
  async function previewNode(n){
    if(n.type==='image'){const img=nodeEl(n.id)?.querySelector('.cv-media img');if(img)showImagePreview(img,fileBase(n)+'.'+extOf(n.src.startsWith('data:')?n.src.slice(5,n.src.indexOf(';')):'','png'));return}
    try{const {url,ext}=await nodeFile(n);showVideoPreview(url,n.title||t('视频'),fileBase(n)+'.'+ext)}catch(err){note=err.message;paintNote()}
  }
  async function downloadNode(n){
    try{
      const {url,ext}=await nodeFile(n)
      const a=document.createElement('a');a.href=url;a.download=fileBase(n)+'.'+ext;document.body.append(a);a.click();a.remove()
    }catch(err){note=err.message;paintNote()}
  }
  /** 把视频跳到某一刻（first 首帧 / last 尾帧 / current 当前），截成 JPEG（长边 ≤2048）；返回 {src,time} */
  async function captureFrame(node,at){
    const v=nodeEl(node.id)?.querySelector('video')
    if(!v||!v.videoWidth||!Number.isFinite(v.duration))throw new Error(t('视频还没加载好，请稍后再试。'))
    const back=v.currentTime,target=at==='first'?0:at==='last'?Math.max(0,v.duration-0.05):back
    // 一定要等这一帧解码出来再画：视频只加载了元数据、或本来就停在 0 秒时，直接画出来是一张黑图
    const seek=x=>new Promise(ok=>{v.addEventListener('seeked',ok,{once:true});v.currentTime=Math.min(Math.max(x,0.001),Math.max(0.001,v.duration-0.05))})
    if(v.preload!=='auto')v.preload='auto'
    v.pause();await seek(target)
    if(v.readyState<2)await new Promise(ok=>{v.addEventListener('loadeddata',ok,{once:true});setTimeout(ok,5000)})
    const k=Math.min(1,2048/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas')
    c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k)
    let src
    try{c.getContext('2d').drawImage(v,0,0,c.width,c.height);src=c.toDataURL('image/jpeg',0.9)}catch{throw new Error(t('这一帧没有截取成功。'))}
    const time=v.currentTime
    if(at!=='current')await seek(back)
    // 万一还是黑的（解码失败），不要悄悄拿黑图去当首尾帧
    if(isBlankFrame(c))throw new Error(t('截到的是一张黑图（视频这一帧还没加载出来），请播放一下视频再截。'))
    return {src,time}
  }
  /** 截帧：在视频右边建一个图片节点，并从视频连过去（看得出它从哪来） */
  async function grabFrame(node,at='current'){
    let shot
    try{shot=await captureFrame(node,at)}catch(err){note=err.message;paintNote();return null}
    const label=at==='first'?t('首帧'):at==='last'?t('尾帧'):t('{0} 秒',shot.time.toFixed(1))
    const made=addNode('image',{x:node.x+TYPES.video.w+60+TYPES.image.w/2,y:node.y+60},{title:((node.title||t('视频'))+' · '+label).slice(0,60),src:shot.src,ratio:node.ratio,imported:true})
    connect(node.id,made.id)
    render();revealNodes([made])
    return made
  }
  /** @ 选资产：在提示词框下面弹一个小列表（不重画整页，免得丢光标） */
  async function loadAssets(){
    try{projectAssets=project.id==='default'?[]:(await o.projectAssets?.(project.id))||[]}catch{projectAssets=[]}
  }
  function closeAt(){page.querySelector('.cv-at')?.remove()}
  function paintAt(el){
    closeAt()
    const q=atQuery(el.value,el.selectionStart??el.value.length);if(q===null)return
    const list=allAssets().filter(a=>a.name.includes(q)).slice(0,8)
    const box=document.createElement('div');box.className='cv-at';box.setAttribute('role','listbox')
    box.innerHTML=list.length?list.map(a=>`<button type="button" role="option" data-cv="atPick" data-id="${e(el.dataset.prompt)}" data-value="${e(a.key)}">${a.src?`<img src="${e(a.src)}" alt="">`:''}<span>@${e(a.name)}</span></button>`).join('')
      :`<p class="tiny">${t(allAssets().length?'没有叫这个名字的资产。':'这个项目还没有资产：图片节点点「存为资产」，或在创作工作台里生成角色、场景。')}</p>`
    box.addEventListener('mousedown',ev=>ev.preventDefault())   // 点选时不让提示词框失去焦点
    el.after(box)
  }
  function pickAsset(nodeId,key){
    const a=allAssets().find(x=>x.key===key),el=nodeEl(nodeId)?.querySelector('[data-prompt]'),n=find(nodeId)
    if(!a||!el||!n)return closeAt()
    const caret=el.selectionStart??el.value.length,before=el.value.slice(0,caret),at=before.lastIndexOf('@')
    el.value=before.slice(0,at)+'@'+a.name+' '+el.value.slice(caret)
    const pos=at+a.name.length+2;el.setSelectionRange(pos,pos)
    n.prompt=el.value;closeAt();save()
    render();const again=nodeEl(nodeId)?.querySelector('[data-prompt]');again?.focus();again?.setSelectionRange(pos,pos)
  }
  /** 图片节点存为资产：名字用节点名称（重名加序号），同一个节点再存就是更新 */
  function saveAsset(node){
    const src=node.src||node.url;if(!src)return
    cv.assets=Array.isArray(cv.assets)?cv.assets:[]
    let a=cv.assets.find(x=>x.node===node.id)
    const base=String(node.title||t('资产')).replace(/[\s@]+/g,'').slice(0,20)||t('资产')
    const taken=new Set(allAssets().filter(x=>x.key!=='c:'+a?.id).map(x=>x.name))
    let name=base;for(let k=2;taken.has(name);k++)name=base+k
    if(a){a.name=name;a.src=src}else{a={id:uid(),node:node.id,name,src};cv.assets.push(a)}
    note=t('已存为资产「@{0}」：在任何节点的提示词里输入 @ 就能引用它。',name)
    save();render()
  }
  /** 尾帧续拍：截尾帧 → 新视频节点用它做首帧，接着拍下一段（同样的画面比例和时长） */
  async function continueShot(node){
    const frame=await grabFrame(node,'last');if(!frame)return
    const next=addNode('video',{x:frame.x+TYPES.image.w+60+TYPES.video.w/2,y:frame.y+60},{title:t('下一段'),ratio:node.ratio,duration:node.duration})
    connect(frame.id,next.id);sel=new Set([next.id])
    note=t('已用尾帧接好下一段：在「下一段」里写接下来发生什么（不写就沿用上一段的描述），再点「生成」。')
    render();revealNodes([frame,next])
    nodeEl(next.id)?.querySelector('[data-prompt]')?.focus()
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
  /** 视频节点：连进来的图片怎么用（首尾帧 / 参考图），每张标出用途，可调换顺序 */
  function framesHtml(n){
    if(n.type!=='video'||n.imported||libtvMode())return ''
    const imgs=frameItems(n);if(!imgs.length)return ''
    const mode=modeOf(n)
    const {roles,unused}=videoFrames(imgs.map(x=>({id:x.id,ref:x.src||x.url||'-'})),mode)
    const chip=(v,label,title)=>`<button type="button" class="${mode===v?'on':''}" data-cv="frameMode" data-id="${n.id}" data-value="${v}" title="${e(t(title))}">${t(label)}</button>`
    return `<div class="cv-frames"><div class="cv-opts">${chip('frames','首尾帧','第 1 张做首帧，第 2 张做尾帧，视频从首帧过渡到尾帧')}${chip('refs','参考图','连进来的图都当参考（人物、场景、产品），不限定首尾画面；最多 4 张')}
      ${imgs.length>1?`<button type="button" data-cv="swapRefs" data-id="${n.id}" title="${e(t('把第一张移到最后'))}">${icon('reload',12)} ${t('调换顺序')}</button>`:''}</div>
      <div class="cv-frame-list">${imgs.map(x=>`<figure title="${e(x.name?'@'+x.name:'')}">${x.src?`<img src="${e(x.src)}" alt="">`:`<span class="cv-ph small">${icon('image',14)}</span>`}<figcaption class="${roles[x.id]?'':'off'}">${e(roles[x.id]?t(roles[x.id].replace(/\d+$/,'{0}'),roles[x.id].match(/\d+$/)?.[0]):t('不使用'))}</figcaption></figure>`).join('')}</div>
      ${unused?`<p class="tiny">${t(mode==='refs'?'最多用 4 张参考图，后面 {0} 张不使用。':'首尾帧只用前两张，后面 {0} 张不使用。',unused)}</p>`:''}</div>`
  }
  function assetsPanel(){
    const list=allAssets()
    const row=a=>`<div class="cv-asset">${a.src?`<img src="${e(a.src)}" alt="">`:''}<span>@${e(a.name)}<small class="tiny">${t(a.from==='project'?'来自创作工作台':'画布里存的')}</small></span>${a.from==='canvas'?`<button type="button" class="cv-x" data-cv="dropAsset" data-value="${e(a.key)}" aria-label="${e(t('移除资产「{0}」',a.name))}">×</button>`:''}</div>`
    return `<div class="cv-panel cv-assets"><b>${t('资产')}</b><p class="tiny">${t('在节点的提示词里输入 @ 选一个资产，生成时它会作为参考图，多个镜头里的人物、产品保持一致。图片节点点「存为资产」就能加进来。')}</p>${list.length?list.map(row).join(''):`<p class="tiny">${t('这个项目还没有资产。')}</p>`}</div>`
  }
  /** 图片节点：用到了哪些参考（连进来的图 + @ 的资产） */
  function refLine(n){
    if(n.type!=='image'||n.imported)return ''
    const items=frameItems(n);if(!items.length)return ''
    return `<p class="tiny cv-refline">${icon('image',11)} ${t('参考图')}：${items.map(x=>e(x.name?'@'+x.name:t('连入的图片'))).join('、')}</p>`
  }
  function runHtml(n){
    const lib=libtvMode(),busy=n.status==='running'
    if(lib&&n.type==='audio')return `<p class="cv-tip">${icon('info',12)}${t('音频节点只能用「自有模型」生成。请到「模型配置」选「自有模型」。')}</p>`
    const refNote=lib&&upstream(n).some(x=>x.type==='image')?`<p class="cv-tip">${icon('info',12)}${t('LibTV 路线不使用参考图，连进来的图片会被忽略。')}</p>`:''
    if(lib&&confirming.has(n.id)&&!busy)return refNote+`<div class="cv-confirm"><p>${n.type==='video'?t('将用你的 LibTV 账号额度生成一条 {0} 秒视频，提交后立即扣除。',Number(n.duration)===10?10:5):t('将用你的 LibTV 账号额度生成一张图片，提交后立即扣除。')}</p>
      <div><button type="button" class="soft" data-cv="libtvCancel" data-id="${n.id}">${t('取消')}</button><button type="button" class="primary" data-cv="libtvGo" data-id="${n.id}">${t('确认用 LibTV 额度生成')}</button></div></div>`
    const info=n.error?`<span class="cv-err" title="${e(statusText(n.error))}">${e(statusText(n.error))}</span>`:n.hint?`<span class="cv-hint" title="${e(statusText(n.hint))}">${icon('info',13)}${e(statusText(n.hint))}</span>`:n.model?`<span class="tiny">${e(n.model)}</span>`:lib?`<span class="tiny">LibTV</span>`:'<span></span>'
    const label=busy?'<i class="dot-loader"></i> '+t(n.libtv?'LibTV 生成中':'生成中')+' <span class="mono" data-cv-eta="'+e(n.id)+'" aria-hidden="true">'+e(etaText(n))+'</span>'
      :n.libtv?.id?icon('reload',13)+' '+t('查询 LibTV 结果')
      :icon('spark',13)+' '+t(n.src||n.lib?'重新生成':'生成')
    const stop=busy&&!n.libtv?`<button type="button" class="soft cv-stop" data-cv="stop" data-id="${n.id}" title="${e(t('停止生成'))}">${icon('close',12)} ${t('停止')}</button>`:''
    return refNote+`<div class="cv-run">${info}${stop}<button type="button" class="primary" data-cv="run" data-id="${n.id}" ${busy?'disabled':''}>${label}</button></div>`
  }
  function nodeHtml(n){
    const T=TYPES[n.type],gen=n.type!=='text'&&!n.imported
    const media=n.type==='image'?(n.src?`<img src="${e(n.src)}" alt="">`:`<div class="cv-ph">${icon('image',26)}<span>${t('生成后显示在这里')}</span></div>`)
      :n.type==='video'?(n.lib?`<video controls playsinline preload="metadata" data-lib="${e(n.lib)}" data-cover="${e(n.lib)}"></video>`:`<div class="cv-ph">${icon('play',26)}<span>${t('生成后显示在这里')}</span></div>`)
      :n.type==='audio'?(n.src?`<audio controls src="${e(n.src)}"></audio>`:`<div class="cv-ph small">${icon('waveform',22)}<span>${t('生成后显示在这里')}</span></div>`):''
    // 有结果就能放大看、下载；生成的视频同时存进了素材库，写明在哪里找
    const has=n.type==='video'?!!n.lib:!!n.src
    const btn=(act,ic,label,title='',data={})=>`<button type="button" data-cv="${act}" data-id="${n.id}"${Object.entries(data).map(([k,v])=>` data-${k}="${e(v)}"`).join('')}${title?` title="${e(title)}"`:''}>${icon(ic,13)} ${t(label)}</button>`
    const tools=n.type!=='text'&&has?`<div class="cv-tools">${n.type!=='audio'?btn('preview','search','放大预览'):''}${btn('download','download','下载')}${n.type==='image'?btn('saveAsset','bookmark','存为资产',t('存进这个项目的资产，在任何节点的提示词里输入 @ 就能引用它')):''}</div>${n.type==='video'?`<div class="cv-tools cv-grab"><span class="tiny">${t('截帧')}</span>${btn('grab','image','首帧','',{at:'first'})}${btn('grab','image','当前帧',t('把视频当前画面截成一张图片，放到右边'),{at:'current'})}${btn('grab','image','尾帧','',{at:'last'})}${btn('continue','play','尾帧续拍',t('截下最后一帧，接一个新视频节点用它做首帧，拍下一段'))}</div>`:''}`
      +(n.type==='video'&&!n.imported?`<p class="tiny cv-saved">${t('已存进素材库，左侧「素材库」里也能找到。')}</p>`:''):''
    const opts=n.type==='image'||n.type==='video'?`<div class="cv-opts">${RATIOS.map(r=>`<button type="button" class="${n.ratio===r?'on':''}" data-cv="ratio" data-id="${n.id}" data-value="${r}">${r}</button>`).join('')}${n.type==='video'?[5,10].map(d=>`<button type="button" class="${Number(n.duration)===d?'on':''}" data-cv="duration" data-id="${n.id}" data-value="${d}">${d}s</button>`).join(''):''}</div>`
      :n.type==='audio'&&!n.imported?`<div class="cv-opts"><button type="button" class="${n.audioKind==='tts'?'on':''}" data-cv="audioKind" data-id="${n.id}" data-value="tts">${t('配音')}</button><button type="button" class="${n.audioKind==='music'?'on':''}" data-cv="audioKind" data-id="${n.id}" data-value="music">${t('配乐')}</button></div>`:''
    return `<div class="cv-node ${sel.has(n.id)?'sel':''} t-${n.type}" data-node="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${T.w}px">
      <div class="cv-head" data-drag="${n.id}">${icon(T.icon,14)}<input class="cv-title" data-title="${n.id}" value="${e(n.title)}" aria-label="${t('节点名称')}"><button type="button" class="cv-x" data-cv="remove" data-id="${n.id}" aria-label="${t('删除节点')}">×</button></div>
      ${n.type!=='text'?`<i class="cv-port in" title="${t('输入')}"></i>`:''}<i class="cv-port out" data-port="${n.id}" title="${t('拖到其它节点作为它的输入；拖到空白处新建节点')}"></i>
      ${n.type==='text'?`<textarea class="cv-text" data-prompt="${n.id}" rows="5" placeholder="${t('写下创意、剧情、画面描述…')}">${e(n.prompt)}</textarea>`
        :`<div class="cv-media">${media}</div>${histHtml(n)}${tools}${gen?`<textarea class="cv-text small" data-prompt="${n.id}" rows="2" placeholder="${t(n.type==='audio'&&n.audioKind==='tts'?'要朗读的文字（也可连文本节点进来）':'提示词（也可连文本节点进来）')}">${e(n.prompt)}</textarea>
        ${framesHtml(n)}${refLine(n)}${opts}${runHtml(n)}`:''}`}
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
    paintGroups()
    const svg=page.querySelector('.cv-edges');if(!svg)return
    svg.innerHTML=cv.edges.map(x=>`<path d="${edgePath(x)}" class="${x.id===selectedEdge?'sel':''}" data-edge="${x.id}"/>`).join('')+(temp?`<path d="${temp}" class="temp"/>`:'')
  }
  function paintSel(){for(const x of page.querySelectorAll('.cv-node'))x.classList.toggle('sel',sel.has(x.dataset.node));paintSelBar()}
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
    const rail=[['nodes','layers','节点列表'],['assets','bookmark','资产'],['library','folder','素材库'],['skills','spark','技能广场'],['add','plus','添加节点'],['all','board','全部功能']]
    page.innerHTML=o.header('canvas')+`<div class="cv-shell">
      <aside class="cv-rail"><button type="button" class="cv-back" data-cv="back" title="${t(backTo==='skills'?'返回技能广场':'返回开始创作')}">${icon('left',18)}<span>${t('返回')}</span></button>${rail.map(([id,ic,label])=>`<button type="button" class="${panel===id?'on':''}" data-cv="rail" data-value="${id}">${icon(ic,18)}<span>${t(label)}</span></button>`).join('')}</aside>
      ${panel==='nodes'?`<div class="cv-panel"><b>${t('节点列表')}</b>${cv.nodes.length?cv.nodes.map(n=>`<button type="button" data-cv="focus" data-id="${n.id}">${icon(TYPES[n.type].icon,13)}<span>${e(n.title)}</span></button>`).join(''):`<p class="tiny">${t('还没有节点。')}</p>`}</div>`:''}
      ${panel==='assets'?assetsPanel():''}
      ${panel==='library'?`<div class="cv-panel" id="cvLib"><b>${t('素材库')}</b><p class="tiny">${t('正在读取…')}</p></div>`:''}
      <div class="cv-stage" tabindex="0" aria-label="${t('画布')}">
        <p class="cv-project" title="${e(t('这张画布属于这个项目，存在项目文件夹里'))}">${icon('folder',13)} <span>${t('项目')}</span> <b>${e(project.id==='default'?t('默认项目'):project.name||t('未命名项目'))}</b></p>
        <div class="cv-selbar" role="toolbar" aria-label="${t('选中的节点')}" hidden></div>
        <div class="cv-world"><div class="cv-groups"></div><svg class="cv-edges"></svg>${cv.nodes.map(nodeHtml).join('')}</div>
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
    paintSelBar()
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
    if(act==='new'){const n=addRowNode(val);render();revealNodes([n]);return}
    if(act==='menuAdd'&&menu){
      const from=menu.from,n=addNode(val,{x:menu.x+TYPES[val].w/2,y:menu.y+60})
      if(from)connect(from,n.id)
      menu=null;render();revealNodes([n]);return
    }
    if(act==='pickFiles'){page.querySelector('.cv-files').dataset.at=menu?JSON.stringify({x:menu.x,y:menu.y}):'';menu=null;page.querySelector('.cv-files').click();return}
    if(act==='remove'){removeNodes([id]);return}
    if(act==='run'&&node){await run(node);return}
    if(act==='libtvGo'&&node){libtvAgreed=id;confirming.delete(id);await run(node);return}
    if(act==='libtvCancel'){confirming.delete(id);render();return}
    if(act==='ratio'&&node){node.ratio=val;save();render();return}
    if(act==='duration'&&node){node.duration=Number(val);save();render();return}
    if(act==='frameMode'&&node){node.frameMode=val==='refs'?'refs':'frames';save();render();return}
    if(act==='swapRefs'&&node){const ids=frameItems(node).map(x=>x.id);node.order=[...ids.slice(1),ids[0]];save();render();return}
    if(act==='audioKind'&&node){node.audioKind=val;save();render();return}
    if(act==='pickHist'&&node){const h=node.history?.[Number(val)];if(h){Object.assign(node,{src:h.src||'',url:h.url||'',lib:h.lib||'',model:h.model||''});node.error=node.hint='';save();render()}return}
    if(act==='grab'&&node){void grabFrame(node,el.dataset.at||'current');return}
    if(act==='continue'&&node){void continueShot(node);return}
    if(act==='stop'){stopRun(id);return}
    if(act==='saveAsset'&&node){saveAsset(node);return}
    if(act==='selArrange'){const pos=arrangeSelection(cv.nodes,cv.edges,boxOf,[...sel]);for(const n of cv.nodes){const p=pos.get(n.id);if(p){n.x=p.x;n.y=p.y}};save();render();return}
    if(act==='selGroup'){makeGroup([...sel]);return}
    if(act==='selRun'){void runSelected();return}
    if(act==='selDelete'){removeNodes([...sel]);return}
    if(act==='selClear'){sel.clear();paintSel();return}
    if(act==='ungroup'){cv.groups=groups().filter(g=>g.id!==val);save();render();return}
    if(act==='dropAsset'){cv.assets=(cv.assets||[]).filter(a=>'c:'+a.id!==val);save();render();return}
    if(act==='atPick'){pickAsset(id,val);return}
    if(act==='preview'&&node){previewNode(node);return}
    if(act==='download'&&node){void downloadNode(node);return}
    if(act==='focus'){focusNode(id);return}
    if(act==='addLib'){const n=addRowNode('video',{title:el.dataset.name.slice(0,40),lib:id,imported:true});render();revealNodes([n]);return}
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
    const prompt=[text,skill?.directive?`【${t(skill.name)}】${skill.directive}`:''].filter(Boolean).join('\n\n')
    // 文本 → 画面 是一条新的创作链：放在已有内容下面新起一行，左边对齐，从左到右（画布空着就放在视图中间）
    const row=nextRow()
    const a=addNode('text',{x:row.x+TYPES.text.w/2,y:row.y+60},{title:text?text.slice(0,16):t(skill.name),prompt},{place:false})
    // 一条完整的链：文本 → 画面 → 视频（视频在最后，用画面做首帧；两者同一画面比例，首帧不会被裁）
    const bx=row.x+COL_W,cx=row.x+2*COL_W
    const b=addNode('image',{x:bx+TYPES.image.w/2,y:row.y+60},{title:t('画面'),ratio:'16:9'},{place:false})
    const v=addNode('video',{x:cx+TYPES.video.w/2,y:row.y+60},{title:t('视频'),ratio:'16:9'},{place:false})
    connect(a.id,b.id);connect(b.id,v.id);sel=new Set([b.id]);input.value=''
    note=t('已建好「文本 → 画面 → 视频」：先点「画面」的「生成」出图，再点「视频」的「生成」，视频会用这张图做首帧。')
    render();revealNodes([a,b,v])
  })
  // @ 列表：Esc 或离开提示词框就收起
  page.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&page.querySelector('.cv-at')){ev.stopPropagation();closeAt()}},true)
  page.addEventListener('focusout',ev=>{if(ev.target.dataset?.prompt)setTimeout(closeAt,0)})
  page.addEventListener('input',ev=>{
    const el=ev.target
    if(el.dataset.prompt){const n=find(el.dataset.prompt);if(n){n.prompt=el.value;save();requestAnimationFrame(()=>paintEdges());paintAt(el)}}
    if(el.dataset.title){const n=find(el.dataset.title);if(n){n.title=el.value.slice(0,60);save()}}
    if(el.dataset.groupTitle){const g=groups().find(x=>x.id===el.dataset.groupTitle);if(g){g.title=el.value.slice(0,40);save()}}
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
    const port=ev.target.closest('[data-port]'),gHead=ev.target.closest('[data-group-drag]')
    let head=ev.target.closest('[data-drag]')
    // 拖组名那一条 = 选中整组一起拖
    if(gHead&&!ev.target.closest('input,button')){
      const g=groups().find(x=>x.id===gHead.dataset.groupDrag)
      if(g?.ids.length){sel=new Set(g.ids);selectedEdge='';paintSel();head={dataset:{drag:g.ids[0]}}}
    }
    if(ev.target.closest('input,textarea,button,video,audio,.cv-ask,.cv-zoom,.cv-menu,.cv-selbar,.cv-empty .cv-starts')&&!port)return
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
        // 连好后整页重画：下游节点上「首帧 / 尾帧 / 参考」的标注要跟着变
        if(target){connect(from.id,target.dataset.node);render();return}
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
      if(selectedEdge){cv.edges=cv.edges.filter(x=>x.id!==selectedEdge);selectedEdge='';save();render();ev.preventDefault();return}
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
    async show(skillId,opts={}){
      // 记住从哪里来：从技能广场「使用」进来的回技能广场，其他回「开始创作」
      backTo=skillId?'skills':'start'
      // 换项目：先把上一个项目的画布存好，再换成这个项目的（有节点在生成时不换，结果要落回原来的节点上）
      const target=opts.project||remembered()||{id:'default',name:''}
      let busyNote=''
      if(target.id!==project.id){
        if(running.size){busyNote=t('上一个项目的画布还有节点在生成，等它完成后再打开别的项目。')}
        else{
          flushSave()
          project={id:String(target.id),name:String(target.name||'')}
          cv={nodes:[],edges:[],view:{x:0,y:0,z:1}};loaded=false;sel=new Set();selectedEdge=''
        }
      }else if(target.name)project.name=String(target.name)
      try{localStorage.setItem(PROJECT_KEY,JSON.stringify(project))}catch{}
      if(!o.pages.show('canvas'))return
      if(skillId)skill=typeof skillId==='object'?skillId:ALL_SKILLS.find(x=>x.id===skillId&&x.kind==='craft')||null
      // 上一次留下的提示（「已建好节点…」「视频还没加载好…」）只对当时的操作有效：重新进来不再显示
      panel='';menu=null;note=busyNote
      render()
      await Promise.all([load(),loadKinds(),loadAssets()])
      if(o.pages.is('canvas')){
        render()
        // 有节点叠在一起（旧版本把新节点都放在视图正中）：按实际高度整理一遍，从左到右、一组一行
        if(untangleNodes(cv.nodes.map(n=>({id:n.id,...boxOf(n)}))).length)arrange()
        page.querySelector('#cvAsk')?.focus()
      }
    },
  }
}
