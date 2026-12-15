// 批量分剪页面（独立页面，不是弹出层）。版式参考剪映：
//   左：素材库（当前项目已完成的分镜视频 + 本机素材库里的视频；导入后自动做 AI 分析：镜头、停顿、句子级片段、语音文字）
//   中：预览（按所选版本的片段顺序连播）
//   右：「AI 剪辑」写一句需求让主模型出方案 / 「规则分剪」按条数和规则随机组合；选中片段时显示入点、时长、前后移、删除
//   下：版本条（分剪-01…，带 AI 给的版本名）+ 剪映式多轨时间线（文字 / 视频 / 音频三轨、刻度尺、播放头、缩放）。
//       手动剪辑：从素材库拖片段进来（长视频可展开成句子级片段）、Ctrl/⌘+B 在播放头处分割、拖片段两边裁剪、拖动排序、Delete 删除、撤销 / 重做；
//       也可以「新建空白版本」完全手剪，或在 AI / 规则出的版本上再精修。
// 片段编号：整段素材用素材 id（如 shot-1），分析过的长视频按句子级片段用「素材 id~片段号」（如 lib-xxxx~12），入点相对该片段。
// 规划在 batch-cuts.mjs（纯函数），AI 方案由本机服务 /api/ai/cut-plan 校验后返回，合成用 assemble-film.mjs，成片存进「分剪导出/」。
import {t,statusText,fileLabel,plural} from './locale.mjs'
import {icon} from './icons.mjs'
import {CAPTION_STYLES} from './captions.mjs'
import {mountSearch} from './search-panel.mjs'
import {projectName} from './projects.mjs'
import {clipAudioMix,filmSoundtrack} from './soundtrack.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {COVER_SOURCE,coverCached,coverFromFile,coverReset,coverUrl} from './media-cover.mjs'
import {toSrt} from './subtitles.mjs'
import {keyLabel} from './shortcut-label.mjs'
import {applyOps,describeOp} from './edit-ops.mjs'
import {planVariants,rerollVariant,retime,sameCut,variantsCsv,variantFileName,MAX_VARIANTS,DEFAULT_VARIANTS} from './batch-cuts.mjs'
import {etaText,fractionEta} from './progress-eta.mjs'
import {PUBLISH_BITRATE} from './film-quality.mjs'
import {pickState,restoreState,withProject} from './work-state.mjs'
// 导出的成片、字幕、剪辑工程和清单按界面语言命名（中文仍是「分剪-01.mp4」）；工作目录「分剪导出」本身不改
const cutFile=index=>variantFileName(index,fileLabel('分剪'))

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pad=n=>String(n).padStart(2,'0')
const r1=x=>Math.round(x*10)/10
const ratios=['9:16','16:9','1:1']
/** 条数快捷选项；也可以在旁边自己填 1–30 之间的任意数 */
export const COUNT_PRESETS=[10,20,25,30]
/** AI 剪辑的常用需求（参考剪映的营销成片 / 智能混剪），点一下加进需求框 */
export const PROMPT_CHIPS=['痛点开场，再讲卖点','3 秒钩子，快节奏','结果先行，结尾行动号召','口播精简，去掉废话','每条突出一个不同卖点']
const PALETTE=['#5b8def','#e0a33a','#4fb286','#c86dd7','#e26d5a','#3fb3c7','#a3b94a','#d9739b','#7f8be6','#c9a26b']
const clock=s=>{const v=Math.max(0,s||0);return pad(Math.floor(v/60))+':'+pad(Math.floor(v%60))+'.'+Math.floor((v*10)%10)}

function stamp(){
  const d=new Date()
  return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())
}

/** 读视频时长并截一张缩略图；读不出时长返回 0 */
function probe(blob){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(blob),video=document.createElement('video')
    let seconds=0
    const done=thumb=>{clearTimeout(timer);video.removeAttribute('src');video.load();URL.revokeObjectURL(url);resolve({seconds,thumb})}
    const timer=setTimeout(()=>done(''),20000)
    video.preload='auto';video.muted=true;video.playsInline=true
    video.onloadedmetadata=()=>{seconds=Number.isFinite(video.duration)?video.duration:0;video.currentTime=Math.min(0.5,seconds/3)}
    video.onseeked=()=>{
      try{
        const c=document.createElement('canvas'),h=90,w=Math.max(40,Math.round(h*video.videoWidth/Math.max(1,video.videoHeight)))
        c.width=w;c.height=h;c.getContext('2d').drawImage(video,0,0,w,h);done(c.toDataURL('image/jpeg',0.7))
      }catch{done('')}
    }
    video.onerror=()=>done('')
    video.src=url
  })
}

async function post(path,body,headers={}){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders(headers),body})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw new Error(data?.error||t('本机服务没有完成操作（{0}）。',r.status))
  return data
}
const api=(path,body)=>post(path,JSON.stringify(body||{}),{'Content-Type':'application/json'})

/**
 * @param {{pages:ReturnType<import('./pages.mjs').createPages>, header:()=>string, project:()=>object, media:()=>Map, apiKey?:()=>string}} o
 */
export function createBatchPage(o){
  const page=document.createElement('div')
  page.id='batchPage';page.className='bc-page'
  o.pages.add('batch',page,{canLeave(){
    if(state.running){state.error=t('正在合成，请等合成结束或点「停止」后再离开。');render();return false}
    stopPlay();return true
  },repaint:()=>{readForm();render()}})

  // 素材：{id,label,url,blob,seconds,thumb,on,shot,color,fromProject, lib?,analysis?,thumbs?}
  const sources=[]
  let uploads=0,projectId=null,libraryLoaded=false
  const watching=new Set()
  const state={
    mode:'ai',prompt:'',brief:'',
    count:DEFAULT_VARIANTS,duration:15,minSegment:1.5,keepFirst:true,keepLast:true,music:true,keepAudio:true,ratio:'9:16',
    plan:null,seed:1,current:1,selected:-1,running:false,stop:false,done:0,status:{},folder:'',error:'',note:'',busy:'',
    zoom:1,pps:20,browse:'',help:false,burn:false,burnStyle:'clean',
    ask:'',asking:false,draft:null, // AI 助手：draft = {index, brief, ops, on:[bool]}
  }
  const undoStack=[],redoStack=[]
  const player={video:null,audio:null,playing:false,seg:0,urls:new Map(),timer:0}

  const project=()=>o.project()
  // ── 跟着项目走（work-state.mjs）：剪辑方案（时间线）、选项、勾选的素材存进项目，导出写进项目文件夹「成片/」──
  const here=path=>withProject(path,o.work?.project())
  const DEF=pickState(state,Object.keys(state))
  const KEYS=['mode','prompt','brief','count','duration','minSegment','keepFirst','keepLast','music','keepAudio','ratio','plan','seed','current','folder','done','status','burn','burnStyle','editor']
  let wantOn=null // 存档里勾着的素材：素材库读完再勾上
  /** 素材的长期编号：导入时临时叫 up-n，进了素材库就按素材库 id 记（重新打开时素材列表按素材库重建） */
  const keepId=src=>src?.lib?'lib-'+src.lib:src?.id
  function remember(){
    if(!o.work||page.hidden)return
    const plan=state.plan?structuredClone(state.plan):null
    for(const v of plan?.variants||[])for(const seg of v.segments||[]){const [sid,n]=String(seg.id).split('~');const id=keepId(byId(sid));if(id&&id!==sid)seg.id=n?id+'~'+n:id}
    const status=Object.fromEntries(Object.entries(state.status||{}).filter(([,v])=>v!=='working'))
    o.work.save('batch',{...pickState(state,KEYS),plan,status,on:sources.filter(x=>x.on).map(keepId)})
  }
  // 打字、改选项这些不整页重绘的改动也存（停手 0.4 秒后存一次）
  let rememberTimer=0
  const rememberSoon=()=>{clearTimeout(rememberTimer);rememberTimer=setTimeout(()=>{if(page.hidden)return;readForm();remember()},400)}
  /** 换成当前项目里存的剪辑（没存过就是新的） */
  function restoreWork(){
    const saved=o.work?.load('batch')||null
    restoreState(state,DEF,null)
    projectId=null;syncProject()
    if(saved)restoreState(state,pickState(state,Object.keys(state)),saved)
    undoStack.length=0;redoStack.length=0;state.selected=-1
    wantOn=saved?new Set(saved.on||[]):null
    for(const x of sources)if(!x.fromProject||wantOn)x.on=wantOn?wantOn.has(keepId(x)):false
  }
  const music=()=>filmSoundtrack(project(),o.media())
  const active=()=>sources.filter(s=>s.on)
  const byId=id=>sources.find(s=>s.id===id)
  const variant=()=>state.plan?.variants.find(v=>v.index===state.current)||null
  const short=s=>(s.label||s.id).split(' · ')[0].replace(/\.(mp4|mov|m4v|webm|mkv)$/i,'')
  const segmentsOf=s=>s?.analysis?.state==='done'&&s.analysis.segments?.length>1?s.analysis.segments:null
  const recolor=()=>sources.forEach((s,i)=>{s.color=PALETTE[i%PALETTE.length]})
  const planOptions=()=>({count:state.count,duration:state.duration,keepFirst:state.keepFirst,keepLast:state.keepLast,minSegment:state.minSegment,seed:state.seed})

  /** 片段 → 素材、在素材里的绝对入点、所属句子片段 */
  function resolve(seg){
    const [sid,n]=String(seg.id).split('~')
    const src=byId(sid)
    if(!n||!src)return {src,start:seg.start,n:0,max:src?.seconds||seg.start+seg.seconds,thumb:src?.thumb||''}
    const g=src.analysis?.segments?.find(x=>x.n===Number(n))
    return {src,start:(g?.start||0)+seg.start,n:Number(n),max:g?r1(g.end-g.start):seg.start+seg.seconds,thumb:src.thumbs?.[Number(n)-1]||src.thumb||'',text:g?.text||''}
  }
  /** 规划用的素材单位：分析过的长视频按句子级片段，其它整段 */
  function planClips(){
    const out=[]
    for(const s of active()){
      const segs=segmentsOf(s)
      if(segs)for(const g of segs)out.push({id:s.id+'~'+g.n,seconds:r1(g.end-g.start),label:s.label})
      else out.push({id:s.id,seconds:s.seconds,label:s.label})
    }
    return out
  }

  /** 把当前项目已完成的分镜同步进素材库（新完成的补上；换了项目就换一批） */
  function syncProject(){
    const p=project(),media=o.media()
    const switched=projectId!==p.id
    if(switched){
      for(let i=sources.length-1;i>=0;i--)if(sources[i].fromProject)sources.splice(i,1)
      projectId=p.id;state.plan=null;state.status={};state.done=0;state.folder=''
      const storySeconds=p.shots.reduce((a,s)=>a+(Number(s.duration)||0),0)
      state.duration=Math.max(5,Math.min(60,Math.round(storySeconds)||15))
      state.ratio=ratios.includes(p.ratio)?p.ratio:'9:16'
      state.music=!!music().musicUrl
    }
    const fromProject=[]
    p.shots.forEach((shot,i)=>{
      const url=media.get(shot.mediaKey)||shot.video?.url
      if(!url)return
      const id='shot-'+(i+1)
      const old=byId(id)
      if(old&&old.url===url){fromProject.push(old);return}
      fromProject.push({id,label:t('镜头 {0}',pad(i+1))+(shot.title?' · '+shot.title:''),url,blob:null,seconds:0,thumb:'',on:true,shot,fromProject:true})
    })
    const local=sources.filter(s=>!s.fromProject)
    sources.splice(0,sources.length,...fromProject,...local)
    recolor()
    if(switched)state.keepFirst=state.keepLast=fromProject.length>2
  }

  // ── 本机素材库：导入即上传到工作目录「素材库/」并自动分析 ──
  const libSource=(item,on)=>({id:'lib-'+item.id,lib:item.id,label:item.name,url:'',blob:null,seconds:item.seconds,thumb:'',thumbs:[],on,analysis:item.analysis||{state:'idle'},coverV:item.coverV||0,coverSource:item.coverSource||''})
  /** 素材库封面（自动按内容挑帧，或用户选的）当素材卡片缩略图和预览 poster */
  async function loadCover(s){
    if(!s.lib)return
    const u=await coverUrl({id:s.lib,coverV:s.coverV})
    if(u&&s.thumb!==u){s.thumb=u;paintBin();paintPoster()}
  }
  async function loadLibrary(){
    if(libraryLoaded)return
    libraryLoaded=true
    try{
      const {items}=await api('/api/media/list')
      for(const it of items){
        if(byId('lib-'+it.id)||(it.job&&it.job.state!=='done'))continue
        const s=libSource(it,!!wantOn?.has('lib-'+it.id))
        sources.push(s)
        void loadCover(s)
        if(s.analysis.state==='running')watch(s)
        else if(s.analysis.state==='done')void loadThumbs(s)
      }
      recolor();paintBin()
    }catch(err){libraryLoaded=false;state.error=err.message;render()}
  }
  async function loadThumbs(s){
    try{const r=await api('/api/media/status',{id:s.lib,thumbs:true});s.analysis=r.item.analysis;s.thumbs=r.thumbs||[];s.thumb||=s.thumbs[0]||'';paintBin()}catch{/* 只影响缩略图 */}
  }
  /** 分析中：每 1.5 秒取一次进度，完成后取缩略图 */
  async function watch(s){
    if(watching.has(s.id))return
    watching.add(s.id)
    try{
      for(;;){
        await new Promise(r=>setTimeout(r,1500))
        const r=await api('/api/media/status',{id:s.lib,thumbs:true})
        s.analysis=r.item.analysis
        if(r.thumbs){s.thumbs=r.thumbs;s.thumb||=r.thumbs[0]||''}
        paintBin()
        if(s.analysis.state!=='running')break
      }
      if(s.analysis.state==='done'&&state.plan&&s.on&&!state.running)state.note=t('「{0}」分析完成，可以重新生成方案用上它的片段。',short(s))
      paintBin()
    }catch(err){s.analysis={state:'failed',error:err.message};paintBin()}
    finally{watching.delete(s.id)}
  }
  async function analyze(s,force=false){
    if(!s.lib)return
    s.analysis={state:'running',progress:0,step:t('准备分析')}
    paintBin()
    try{await api('/api/media/analyze',{id:s.lib,force});watch(s)}catch(err){s.analysis={state:'failed',error:err.message};paintBin()}
  }
  async function importFiles(files){
    for(const file of files){
      if(!file.type.startsWith('video/')&&!/\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name))continue
      uploads++
      const s={id:'up-'+uploads,label:file.name,url:'',blob:file,seconds:0,thumb:'',thumbs:[],on:true,analysis:{state:'uploading'}}
      sources.push(s);recolor();paintBin()
      probe(file).then(info=>{s.thumb||=info.thumb;if(!s.seconds)s.seconds=Math.floor(info.seconds*10)/10;paintBin()})
      try{
        const r=await fetch('/api/media/import?name='+encodeURIComponent(file.name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':file.type||'video/mp4'}),body:file})
        const data=await r.json().catch(()=>null)
        if(!r.ok)throw new Error(data?.error||t('导入失败（{0}）。',r.status))
        const thumb=s.thumb
        Object.assign(s,libSource(data.item,true),{blob:file,thumb})
        recolor()
        void loadCover(s)
        await analyze(s)
      }catch(err){s.analysis={state:'failed',error:err.message};paintBin()}
    }
  }

  async function loadSources(list){
    for(const [n,s] of list.entries()){
      if(s.blob&&s.seconds&&s.thumb)continue
      state.busy=t('正在读取素材 {0} / {1}…',n+1,list.length);paintBusy()
      if(!s.blob){
        if(s.lib){
          const r=await fetch('/api/media/file?id='+encodeURIComponent(s.lib),{method:'POST',cache:'no-store',headers:studioHeaders({})})
          if(!r.ok)throw new Error(t('素材「{0}」读取失败，可能已从素材库删除。',s.label))
          s.blob=await r.blob()
        }else{
          let r
          try{r=await fetch(s.url,{referrerPolicy:'no-referrer'})}catch{throw new Error(t('素材「{0}」无法读取，请先下载原片后用「导入素材」加入。',s.label))}
          if(!r.ok)throw new Error(t('素材「{0}」的链接已失效。',s.label))
          s.blob=await r.blob()
        }
      }
      if(!s.seconds||!s.thumb){
        const info=await probe(s.blob)
        if(!s.seconds)s.seconds=Math.floor(info.seconds*10)/10
        s.thumb||=s.thumbs?.[0]||info.thumb
      }
      if(!(s.seconds>0))throw new Error(t('素材「{0}」读不出时长，请确认视频可以播放。',s.label))
    }
    state.busy=''
  }

  // ── 预览：一个 <video> 按片段顺序切换播放，背景音乐用 <audio> 跟着走 ──
  function urlOf(src){
    if(!player.urls.has(src.id))player.urls.set(src.id,URL.createObjectURL(src.blob))
    return player.urls.get(src.id)
  }
  const segOffset=(v,i)=>v.segments.slice(0,i).reduce((a,s)=>a+s.seconds,0)
  async function playFrom(index,within=0){
    const v=variant(),video=player.video
    if(!v||!video||!v.segments.length)return
    if(index>=v.segments.length){stopPlay(true);return}
    const seg=v.segments[index],{src,start}=resolve(seg)
    if(!src?.blob)return
    player.seg=index
    const url=urlOf(src)
    if(video.dataset.src!==url){video.dataset.src=url;video.src=url;await new Promise(r=>{video.onloadedmetadata=r;video.onerror=r})}
    video.currentTime=start+within
    video.muted=!state.keepAudio
    if(player.playing){
      try{await video.play()}catch{/* 用户手势之外可能被拦，再点一次播放即可 */}
      const a=player.audio
      if(a&&state.music&&music().musicUrl){a.currentTime=segOffset(v,index)+within;try{await a.play()}catch{}}
    }
    paintHead()
  }
  function tick(){
    const v=variant(),video=player.video
    if(!player.playing||!v||!video)return
    const seg=v.segments[player.seg]
    if(seg&&video.currentTime>=resolve(seg).start+seg.seconds-0.03){
      if(player.seg+1<v.segments.length)void playFrom(player.seg+1)
      else{stopPlay(true);return}
    }
    paintHead()
    player.timer=requestAnimationFrame(tick)
  }
  function startPlay(){
    const v=variant()
    if(!v)return
    player.playing=true
    if(!player.audio)player.audio=new Audio()
    const m=music().musicUrl
    if(state.music&&m&&player.audio.dataset.src!==m){player.audio.dataset.src=m;player.audio.src=m}
    const seg=v.segments[player.seg]
    const within=player.video&&seg?Math.max(0,player.video.currentTime-resolve(seg).start):0
    void playFrom(player.seg,seg&&within<seg.seconds-0.05?within:0)
    cancelAnimationFrame(player.timer);player.timer=requestAnimationFrame(tick)
    paintTransport()
  }
  function stopPlay(rewind=false){
    player.playing=false
    cancelAnimationFrame(player.timer)
    player.video?.pause();player.audio?.pause()
    if(rewind){player.seg=0;void playFrom(0)}
    paintTransport()
  }
  function elapsed(){
    const v=variant(),video=player.video
    if(!v||!video)return 0
    const seg=v.segments[player.seg]
    return segOffset(v,player.seg)+(seg?Math.min(seg.seconds,Math.max(0,video.currentTime-resolve(seg).start)):0)
  }
  function paintHead(){
    const v=variant(),head=page.querySelector('.bc-playhead'),time=page.querySelector('.bc-time')
    if(!v)return
    const now=elapsed()
    if(head){
      head.style.left=now*state.pps+'px'
      const box=page.querySelector('.bc-tl-scroll')
      if(box&&player.playing){const x=now*state.pps;if(x<box.scrollLeft||x>box.scrollLeft+box.clientWidth-40)box.scrollLeft=Math.max(0,x-80)}
    }
    if(time)time.textContent=clock(now)+' / '+clock(v.seconds)
  }
  function paintTransport(){
    const b=page.querySelector('[data-bc="play"]')
    if(b)b.innerHTML=(player.playing?icon('pause',16)+' '+t('暂停'):icon('play',16)+' '+t('播放'))
  }

  // ── 规划 / 编辑 ──
  function resetPlan(){stopPlay();state.error='';state.note='';state.brief='';state.status={};state.done=0;state.folder='';state.selected=-1}
  async function makePlan(){
    readForm();resetPlan()
    const list=active()
    if(!list.length){state.plan=null;state.error=t('请在左侧素材库里至少勾选一段素材。');render();return}
    try{
      await loadSources(list)
      state.seed=Date.now()%2147483647
      state.plan=planVariants(planClips(),planOptions())
      state.note=state.plan.note;state.current=1;undoStack.length=redoStack.length=0
    }catch(err){state.error=err.message;state.busy=''}
    render();void playFrom(0)
  }
  /** AI 剪辑：把已选素材的片段表和需求交给主模型；给的条数不够时按规则补足 */
  async function aiPlan(){
    readForm();resetPlan()
    const list=active()
    if(!list.length){state.plan=null;state.error=t('请在左侧素材库里至少勾选一段素材。');render();return}
    const pending=list.filter(s=>s.lib&&s.analysis?.state!=='done')
    if(pending.length){state.error=t('「{0}」还在分析，分析完成后 AI 才能看懂它的内容。',short(pending[0]));render();return}
    try{
      await loadSources(list)
      state.busy=t('AI 正在看素材、写剪辑方案（{0} 条）…',state.count);render()
      const materials=list.map(s=>{
        const segs=segmentsOf(s)
        return segs?{id:s.id,name:s.label,seconds:s.seconds,asr:s.analysis.asr,segments:segs}
          :{id:s.id,name:s.label,seconds:s.seconds,asr:'none',segments:[{n:1,start:0,end:s.seconds,cut:'start',text:s.shot?.title||s.label}]}
      })
      const r=await api('/api/ai/cut-plan',{prompt:state.prompt,count:state.count,duration:state.duration,ratio:state.ratio,materials,apiKey:o.apiKey?.()||''})
      const variants=r.variants.map((v,i)=>{
        const segments=v.clips.map(c=>{
          return {id:segmentsOf(byId(c.material))?c.material+'~'+c.seg:c.material,start:0,seconds:c.seconds}
        })
        return {...retime({index:i+1,segments}),title:v.title,angle:v.angle}
      })
      let note=''
      if(variants.length<state.count){
        state.seed=Date.now()%2147483647
        const extra=planVariants(planClips(),{...planOptions(),count:Math.min(MAX_VARIANTS,state.count+variants.length)}).variants
          .filter(x=>!variants.some(v=>sameCut(v,x))).slice(0,state.count-variants.length)
        for(const x of extra)variants.push({...x,index:variants.length+1,title:t('规则补足'),angle:''})
        note=t('AI 给出 {0} 条可用方案，其余 {1} 条按规则随机组合补足。',r.variants.length,extra.length)
      }
      state.plan={variants,structural:variants.length,requested:state.count,shortBy:0,note}
      state.brief=r.brief;state.note=note;state.current=1;state.busy='';undoStack.length=redoStack.length=0
    }catch(err){state.error=err.message;state.busy=''}
    render();void playFrom(0)
  }
  function editSegments(fn,at){
    const v=variant()
    if(!v||state.running)return
    const keep=at??elapsed()
    const segs=v.segments.map(s=>({...s}))
    if(fn(segs)===false)return
    state.draft=null
    undoStack.push(snapshot(v));if(undoStack.length>100)undoStack.shift()
    redoStack.length=0
    const next={...retime({...v,segments:segs}),title:v.title,angle:v.angle,manual:v.manual}
    state.plan.variants=state.plan.variants.map(x=>x.index===v.index?next:x)
    delete state.status[v.index]
    const twin=state.plan.variants.find(x=>x.index!==v.index&&sameCut(x,next))
    state.note=twin?t('{0} 改完后和 {1} 一样了，合成出来会是两条相同的成片。',cutFile(v.index),cutFile(twin.index)):state.plan.note
    render();if(next.segments.length)seek(Math.max(0,Math.min(keep,next.seconds-0.05)))
  }

  // ── 手动剪辑（参考剪映时间线）──
  const snapshot=v=>({index:v.index,segments:v.segments.map(s=>({...s})),title:v.title,angle:v.angle,manual:v.manual})
  function restore(from,to){
    const snap=from.pop()
    if(!snap||!state.plan||state.running)return
    const cur=state.plan.variants.find(x=>x.index===snap.index)
    if(!cur)return
    to.push(snapshot(cur))
    stopPlay()
    state.plan.variants=state.plan.variants.map(x=>x.index===snap.index?{...retime(snap),title:snap.title,angle:snap.angle,manual:snap.manual}:x)
    delete state.status[snap.index]
    state.current=snap.index;state.selected=-1;player.seg=0
    render();void playFrom(0)
  }
  // ── AI 助手：对当前这一条说一句话，模型给操作，用户勾选后应用（一步可撤销）──
  const aiMaterials=()=>active().filter(s=>s.seconds>0&&(!s.lib||s.analysis?.state==='done')).map(s=>{
    const segs=segmentsOf(s)
    return segs?{id:s.id,name:s.label,seconds:s.seconds,asr:s.analysis.asr,segments:segs}
      :{id:s.id,name:s.label,seconds:s.seconds,asr:'none',segments:[{n:1,start:0,end:s.seconds,cut:'start',text:s.shot?.title||s.label}]}
  })
  const draftLookup=d=>ref=>{
    const o=d.ops.find(x=>x.segment===ref)
    return o?.parts?.map(p=>({id:segmentsOf(byId(p.material))?p.material+'~'+p.seg:p.material,start:0,seconds:p.seconds}))||null
  }
  /** 草案预览：把勾选的操作在副本上跑一遍，得到每条是否可行和改完的总时长 */
  function draftPreview(){
    const d=state.draft,v=variant()
    if(!d||!v||d.index!==v.index)return null
    const chosen=d.ops.filter((_,i)=>d.on[i])
    const r=applyOps(v.segments,chosen,{lookup:draftLookup(d)})
    let k=0
    return {results:d.ops.map((_,i)=>d.on[i]?r.results[k++]:null),seconds:r1(r.segments.reduce((a,x)=>a+x.seconds,0)),count:r.segments.length}
  }
  async function askAi(){
    const v=variant()
    readForm()
    if(!v?.segments.length||state.running||state.asking)return
    if(!state.ask.trim()){state.note=t('先写下想怎么改这一条，例如「开头换个更抓人的，控制在 20 秒」。');render();return}
    state.asking=true;state.draft=null;state.error='';render()
    try{
      const clips=v.segments.map(seg=>{const r=resolve(seg);return {seconds:seg.seconds,text:r.text||'',label:r.src?short(r.src):seg.id}})
      const r=await api('/api/ai/edit',{prompt:state.ask,clips,materials:aiMaterials(),apiKey:o.apiKey?.()||''})
      if(variant()?.index===v.index&&sameCut(variant(),v))state.draft={index:v.index,brief:r.brief,ops:r.ops,on:r.ops.map(()=>true)}
      else state.note=t('AI 回来时这一条已经改过了，请再问一次。')
    }catch(err){state.error=err.message}
    state.asking=false;render()
  }
  function applyDraft(){
    const d=state.draft
    if(!d||state.running)return
    const chosen=d.ops.filter((_,i)=>d.on[i])
    if(!chosen.length){state.draft=null;render();return}
    const lookup=draftLookup(d)
    state.selected=-1
    editSegments(s=>{const r=applyOps(s,chosen,{lookup});s.splice(0,s.length,...r.segments)})
    state.ask=''
    render()
  }

  /** 新建一条空白版本（完全手剪）；copy 为真时复制当前这条再改 */
  function newVersion(copy=false){
    if(state.running)return
    if(state.plan&&state.plan.variants.length>=MAX_VARIANTS){state.note=t('最多 {0} 条，删掉不要的版本后再新建。',MAX_VARIANTS);render();return}
    stopPlay()
    if(!state.plan)state.plan={variants:[],structural:0,requested:0,shortBy:0,note:''}
    const from=copy?variant():null
    const index=state.plan.variants.length+1
    state.plan.variants.push(from?{...retime({index,segments:from.segments}),title:(from.title||cutFile(from.index))+' '+t('副本'),angle:from.angle,manual:true}
      :{...retime({index,segments:[]}),title:t('手动剪辑'),angle:'',manual:true})
    state.current=index;state.selected=-1;player.seg=0
    render();if(from)void playFrom(0)
  }
  function removeVersion(){
    const v=variant()
    if(!v||state.running)return
    stopPlay()
    state.plan.variants=state.plan.variants.filter(x=>x!==v).map((x,i)=>({...x,index:i+1}))
    state.status={};state.selected=-1;player.seg=0;undoStack.length=redoStack.length=0
    if(!state.plan.variants.length)state.plan=null
    state.current=Math.min(v.index,state.plan?.variants.length||1)
    render();void playFrom(0)
  }
  /** 素材（整段）或句子级片段 → 时间线上的新片段 */
  function segFor(id){
    const [sid,n]=String(id).split('~'),src=byId(sid)
    if(!src)return null
    if(n){const g=src.analysis?.segments?.find(x=>x.n===Number(n));return g?{id,start:0,seconds:r1(g.end-g.start)}:null}
    return src.seconds>0?{id,start:0,seconds:r1(src.seconds)}:null
  }
  /** 加到时间线：at 为插入位置（默认放在选中片段后面，没选中放最后） */
  async function addSegment(id,at){
    if(state.running)return
    const src=byId(String(id).split('~')[0])
    if(!src)return
    try{await loadSources([src])}catch(err){state.busy='';state.error=err.message;render();return}
    const seg=segFor(id)
    if(!seg)return
    if(!variant())newVersion()
    const v=variant(),pos=Math.max(0,Math.min(v.segments.length,at??(state.selected>=0?state.selected+1:v.segments.length)))
    state.selected=pos
    editSegments(s=>{s.splice(pos,0,seg)})
  }
  function moveSegment(from,to){
    const v=variant()
    if(!v||from===to||from+1===to)return
    const dest=to>from?to-1:to
    state.selected=dest
    editSegments(s=>{const [x]=s.splice(from,1);s.splice(dest,0,x)})
  }
  /** 播放头落在第几段、段内第几秒 */
  function underHead(){
    const v=variant()
    if(!v?.segments.length)return null
    const now=elapsed()
    let acc=0
    for(let i=0;i<v.segments.length;i++){
      const s=v.segments[i]
      if(now<acc+s.seconds||i===v.segments.length-1)return {i,seg:s,within:r1(Math.min(s.seconds,now-acc)),acc}
      acc+=s.seconds
    }
    return null
  }
  /** 删掉播放头左边 / 右边的部分（剪映「向左裁剪 Q / 向右裁剪 W」） */
  function trimAtHead(side){
    if(state.running)return
    const h=underHead()
    if(!h)return
    const {i,seg,within,acc}=h
    if(within<0.2||seg.seconds-within<0.2){state.note=t('播放头离片段边缘太近，挪开一点再裁剪。');render();return}
    state.selected=i
    if(side==='left')editSegments(x=>{x[i]={...x[i],start:r1(seg.start+within),seconds:r1(seg.seconds-within)}},acc)
    else editSegments(x=>{x[i]={...x[i],seconds:within}},acc+within-0.05)
  }
  /** 播放头左右微调（秒，可为负） */
  function nudge(d){const v=variant();if(!v?.segments.length)return;stopPlay();seek(Math.max(0,Math.min(v.seconds-0.05,elapsed()+d)))}
  /** 跳到上一个 / 下一个剪切点（剪映 ↑ ↓） */
  function jumpCut(dir){
    const v=variant();if(!v?.segments.length)return
    const now=elapsed(),cuts=[0];let acc=0
    for(const s of v.segments){acc+=s.seconds;cuts.push(r1(acc))}
    const to=dir<0?[...cuts].reverse().find(c=>c<now-0.05):cuts.find(c=>c>now+0.05)
    if(to===undefined)return
    stopPlay();seek(Math.min(to,v.seconds-0.05))
  }
  /** 在播放头处一分为二（剪映 Ctrl+B） */
  function splitAtHead(){
    const v=variant()
    if(!v?.segments.length||state.running)return
    const now=elapsed()
    let acc=0
    for(let i=0;i<v.segments.length;i++){
      const s=v.segments[i]
      if(now<acc+s.seconds||i===v.segments.length-1){
        const w=r1(now-acc)
        if(w<0.2||s.seconds-w<0.2){state.note=t('播放头离片段边缘太近，挪开一点再分割。');render();return}
        state.selected=i+1
        editSegments(x=>{x.splice(i,1,{id:s.id,start:s.start,seconds:w},{id:s.id,start:r1(s.start+w),seconds:r1(s.seconds-w)})},acc+w)
        return
      }
      acc+=s.seconds
    }
  }
  /** 播放头跳到 time 秒（点刻度尺 / 空白轨道） */
  function seek(time){
    const v=variant()
    if(!v?.segments.length)return
    let acc=0
    for(let i=0;i<v.segments.length;i++){
      const s=v.segments[i]
      if(time<acc+s.seconds||i===v.segments.length-1){void playFrom(i,Math.max(0,Math.min(s.seconds-0.05,time-acc)));return}
      acc+=s.seconds
    }
  }
  function reroll(){
    const v=variant()
    if(!v||state.running)return
    stopPlay()
    const fresh=rerollVariant(planClips(),{...planOptions(),seed:Date.now()%2147483647},state.plan.variants,v.index)
    if(!fresh){state.note=t('这组素材找不到和其它各条都不一样的新组合了。');render();return}
    state.plan.variants=state.plan.variants.map(x=>x.index===v.index?{...fresh,title:t('重新随机'),angle:''}:x)
    delete state.status[v.index];state.selected=-1
    render();void playFrom(0)
  }

  // ── 合成 ──
  async function run(){
    if(!state.plan)return
    readForm();stopPlay()
    const plan=state.plan
    state.running=true;state.stop=false;state.error='';state.done=0;state.status={}
    state.folder=projectName(project(),t('批量分剪'))+'-'+stamp()
    render()
    try{
      let musicBlob=null
      const m=music()
      if(state.music&&m.musicUrl){
        const r=await fetch(m.musicUrl)
        if(!r.ok)throw new Error(t('背景音乐无法读取，请在第四步检查后重试，或取消「背景音乐」。'))
        musicBlob=await r.blob()
      }
      const {assembleFilm}=await import('./assemble-film.mjs')
      for(const v of plan.variants){
        if(state.stop)break
        if(!v.segments.length){state.status[v.index]=t('这一条还没有片段');continue}
        state.status[v.index]='working';state.current=v.index
        state.busy=t('正在合成 {0}（{1} / {2}），请保持此页面在前台…',cutFile(v.index),v.index,plan.variants.length);render()
        try{
          const files=v.segments.map(seg=>{
            const {src,start}=resolve(seg)
            let mute=!state.keepAudio
            if(!mute&&src.shot){try{mute=clipAudioMix(project(),src.shot).muteOriginal}catch{/* 人声设置变更过：照原片声音 */}}
            return {blob:src.blob,seconds:seg.seconds,trimStart:start,muteOriginal:mute,useShotNarration:false,caption:state.burn?resolve(seg).text||'':''}
          })
          // 每条显示已用时间和按合成进度估的「预计还需」，不只转圈
          const startedAt=Date.now()
          const blob=await assembleFilm(files,state.ratio,musicBlob,(msg,frac)=>{state.busy=cutFile(v.index)+' · '+msg+' · '+etaText(t,fractionEta(startedAt,frac));paintBusy()},null,v.seconds,{...(state.burn?{captionStyle:state.burnStyle}:{}),bitrate:PUBLISH_BITRATE})
          if(!blob)throw new Error(t('当前环境没有可用的视频编码器，无法批量合成。'))
          await post(here('/api/batch-cut/save?folder='+encodeURIComponent(state.folder))+'&file='+encodeURIComponent(cutFile(v.index)),blob,{'Content-Type':'video/mp4'})
          // 封面：用到的素材里有自选封面的，按片段顺序取第一个嵌进成片（另存同名 JPG）；失败不影响成片
          const coverIds=[...new Set(v.segments.map(seg=>resolve(seg).src).filter(x=>x?.lib&&x.coverSource&&x.coverSource!=='auto').map(x=>x.lib))]
          if(coverIds.length&&/\.mp4$/i.test(cutFile(v.index)))await api(here('/api/batch-cut/cover'),{folder:state.folder,file:cutFile(v.index),ids:coverIds}).catch(()=>{})
          // 字幕：有语音文字就一并写一份 SRT（同名 .srt），导入剪辑软件可直接用
          const srt=toSrt(v.segments.map(seg=>({seconds:seg.seconds,text:resolve(seg).text})))
          if(srt)await post(here('/api/batch-cut/save?folder='+encodeURIComponent(state.folder))+'&file='+encodeURIComponent(cutFile(v.index).replace(/\.\w+$/,'.srt')),new Blob([srt],{type:'application/x-subrip'}),{'Content-Type':'application/x-subrip'}).catch(()=>{/* 字幕失败不影响成片 */})
          // 剪辑工程：同名 .fcpxml，每个片段一段（失败不影响成片）
          try{await post(here('/api/batch-cut/fcpxml'),new Blob([JSON.stringify({folder:state.folder,file:cutFile(v.index),cuts:v.segments.map((seg,i)=>({seconds:seg.seconds,name:(resolve(seg).src?.label||resolve(seg).src?.name||t('片段'))+' · '+(i+1)}))})],{type:'application/json'}),{'Content-Type':'application/json'})}catch{/* 工程文件可选 */}
          state.status[v.index]='done';state.done++
        }catch(err){
          state.status[v.index]=err.message||t('合成失败')
          if(/编码器/.test(err.message||''))throw err
        }
        render()
      }
      if(state.done){
        // 清单：每段写素材名（长视频带片段号）和在原素材里的入点出点
        const labels={}
        const kept={...plan,variants:plan.variants.filter(v=>state.status[v.index]==='done').map(v=>({...v,segments:v.segments.map(seg=>{
          const r=resolve(seg)
          labels[seg.id]=(r.src?.label||seg.id)+(r.n?' #'+r.n:'')
          return {id:seg.id,start:r.start,seconds:seg.seconds}
        })}))}
        await post(here('/api/batch-cut/save?folder='+encodeURIComponent(state.folder))+'&file='+encodeURIComponent(fileLabel('分剪清单')+'.csv'),new Blob([variantsCsv(kept,labels,{prefix:fileLabel('分剪'),headers:[t('成片'),t('时长(秒)'),t('片段数'),t('片段（素材 入点-出点）')]})],{type:'text/csv'}),{'Content-Type':'text/csv'})
      }
      const failed=plan.variants.filter(v=>state.status[v.index]&&!['done','working'].includes(state.status[v.index])).length
      if(failed)state.error=t('{0} 条合成失败，把鼠标移到版本上的「!」可看原因，再点「开始合成」重试。',failed)
    }catch(err){state.error=err.message}
    finally{state.running=false;state.busy='';render()}
  }

  // ── 界面 ──
  function readForm(){
    const v=id=>page.querySelector('#'+id)
    if(v('bcPrompt'))state.prompt=v('bcPrompt').value.slice(0,2000)
    if(v('bcAsk'))state.ask=v('bcAsk').value.slice(0,2000)
    if(!v('bcCount'))return
    state.count=Math.max(1,Math.min(MAX_VARIANTS,Math.floor(Number(v('bcCount').value)||DEFAULT_VARIANTS)))
    state.duration=Math.max(3,Math.min(600,Number(v('bcDuration').value)||state.duration))
    state.ratio=ratios.includes(v('bcRatio').value)?v('bcRatio').value:state.ratio
    if(v('bcMin'))state.minSegment=Math.max(0.5,Math.min(10,Number(v('bcMin').value)||1.5))
    if(v('bcFirst')){state.keepFirst=v('bcFirst').checked;state.keepLast=v('bcLast').checked}
    state.music=v('bcMusic').checked&&music().musicReady;state.keepAudio=v('bcAudio').checked
    if(v('bcBurn')){state.burn=v('bcBurn').checked;state.burnStyle=CAPTION_STYLES.some(x=>x.id===v('bcBurnStyle').value)?v('bcBurnStyle').value:'clean'}
  }
  function paintBusy(){const b=page.querySelector('.bc-busy-text');if(b)b.textContent=state.busy;else if(state.busy&&!page.hidden)render()}
  function paintBin(){const b=page.querySelector('.bc-bin');if(b)b.outerHTML=bin();placeSearch();remember()}
  // 「找镜头」（素材语义搜索）：面板只建一次，跨重绘挪到素材库里的占位处，输入和结果不丢
  let searchHost=null,search=null
  function placeSearch(){
    const slot=page.querySelector('#bcSearchSlot')
    if(!slot)return
    if(!searchHost){
      searchHost=document.createElement('div');searchHost.className='bc-ss'
      search=mountSearch(searchHost,{ids:()=>sources.filter(s=>s.lib).map(s=>s.lib),onPreview:(id,n)=>showHit(id,n),onAdd:key=>{const [id,n]=String(key).split('~');void addSegment('lib-'+id+'~'+n)}})
    }
    slot.replaceWith(searchHost)
  }
  /** 「试看」：打开这条素材的片段列表，定位并高亮那一段 */
  function showHit(id,n){
    state.search=false;state.browse='lib-'+id;paintBin()
    const row=page.querySelector('.bc-segrow[data-drag="'+CSS.escape('lib-'+id+'~'+n)+'"]')
    if(row){row.scrollIntoView({block:'center'});row.classList.add('flash')}
  }

  function badge(s){
    const a=s.analysis
    if(!s.lib&&a?.state!=='uploading'&&a?.state!=='failed')return s.fromProject?`<i class="bc-tag">${t('分镜')}</i>`:''
    if(a?.state==='uploading')return `<i class="bc-tag run"><i class="dot-loader"></i>${t('导入中')}</i>`
    if(a?.state==='running')return `<i class="bc-tag run" title="${e(a.step||'')}"><i class="dot-loader"></i>${t('AI 分析 {0}%',Math.round((a.progress||0)*100))}</i>`
    if(a?.state==='done')return `<i class="bc-tag ok" title="${e(t('镜头切换 {0} 处',a.scenes||0))}">${plural(a.segments?.length||0,'{0} 段',a.segments?.length||0)}${a.asr==='ok'?' · '+t('有字幕'):''}</i>`
    if(a?.state==='failed')return `<button type="button" class="bc-tag bad" data-bc="reanalyze" data-value="${e(s.id)}" title="${e(statusText(a.error)||'')}">${t('分析失败，重试')}</button>`
    return `<button type="button" class="bc-tag" data-bc="reanalyze" data-value="${e(s.id)}">${t('AI 分析')}</button>`
  }
  // 素材卡片「封面」：上传图片 / 恢复自动（用某一帧做封面在工具页的预览下面选）
  const cover={open:'',busy:'',error:''}
  function coverMenu(s){
    const dis=cover.busy||state.running?'disabled':''
    return `<div class="bc-cover-menu"><small>${t('封面')} · ${t(COVER_SOURCE[s.coverSource]||'自动')}</small>
      <button type="button" class="bc-mini" data-bc="coverUp" data-value="${e(s.id)}" ${dis}>${icon('upload',12)} ${t('上传图片')}</button>${s.coverSource&&s.coverSource!=='auto'?`<button type="button" class="bc-mini" data-bc="coverAuto" data-value="${e(s.id)}" ${dis}>${t('恢复自动')}</button>`:''}
      ${cover.busy?`<small><i class="dot-loader"></i> ${e(cover.busy)}</small>`:''}${cover.error?`<small class="error">${e(statusText(cover.error))}</small>`:''}</div>`
  }
  async function changeCover(s,label,run){
    cover.busy=label;cover.error='';paintBin()
    try{const item=await run();s.coverV=item.coverV||0;s.coverSource=item.coverSource||'';await loadCover(s)}catch(err){cover.error=err.message}
    cover.busy='';paintBin()
  }
  /** 预览还没播时显示第一段素材的封面 */
  function paintPoster(){
    const video=player.video,v=variant()
    if(!video)return
    const src=v?.segments.length?resolve(v.segments[0]).src:null
    if(!src?.lib){video.removeAttribute('poster');return}
    const it={id:src.lib,coverV:src.coverV},now=coverCached(it)
    if(now){video.poster=now;return}
    void coverUrl(it).then(u=>{if(u&&player.video===video&&variant()===v)video.poster=u})
  }
  function bin(){
    if(state.search)return `<aside class="bc-bin" aria-label="${t('找镜头')}"><div class="bc-pane-head"><button type="button" class="soft bc-back" data-bc="browse" data-value="">${icon('left',14)} ${t('素材库')}</button><span class="tiny">${t('在已选素材里按画面内容找')}</span></div><div id="bcSearchSlot"></div></aside>`
    const open=state.browse&&byId(state.browse),segs=open&&segmentsOf(open)
    if(segs){
      const rows=segs.map(g=>{
        const id=open.id+'~'+g.n
        return `<div class="bc-segrow" draggable="true" data-drag="${e(id)}" style="--clip:${open.color}" title="${e(t('拖到下方时间线'))}">
          <span class="bc-segthumb">${open.thumbs?.[g.n-1]?`<img src="${open.thumbs[g.n-1]}" alt="">`:''}<b>${(g.end-g.start).toFixed(1)}s</b></span>
          <span class="bc-segtext"><small class="mono">#${g.n} · ${clock(g.start)}</small>${e(g.text||t('（无语音）'))}</span>
          <button type="button" class="iconbtn" data-bc="addSeg" data-value="${e(id)}" aria-label="${t('加到时间线')}" title="${t('加到时间线')}" ${state.running?'disabled':''}>${icon('plus',15)}</button></div>`
      }).join('')
      return `<aside class="bc-bin" aria-label="${t('素材库')}"><div class="bc-pane-head"><button type="button" class="soft bc-back" data-bc="browse" data-value="">${icon('left',14)} ${t('素材库')}</button><span class="tiny" title="${e(open.label)}">${e(short(open))} · ${plural(segs.length,'{0} 段',segs.length)}</span></div>
        <div class="bc-segs">${rows}</div><p class="tiny bc-bin-foot">${t('拖到下方时间线，或点「+」放到选中片段后面')}</p></aside>`
    }
    const cards=sources.map((s,i)=>`<div class="bc-clip ${s.on?'on':''}" style="--clip:${s.color}" draggable="${s.analysis?.state==='uploading'?'false':'true'}" data-drag="${e(s.id)}">
        <label class="bc-thumb">${s.thumb?`<img src="${s.thumb}" alt="">`:icon('film',20)}<b>${s.seconds?clock(s.seconds):''}</b>${badge(s)}</label>
        <label class="bc-clip-name" title="${e(s.label)}"><input type="checkbox" data-bc-source="${i}" ${s.on?'checked':''} ${state.running?'disabled':''}><span>${e(short(s))}</span></label>
        <div class="bc-clip-acts">${segmentsOf(s)?`<button type="button" class="bc-mini" data-bc="browse" data-value="${e(s.id)}">${t('片段')}</button>`:''}${s.lib?`<button type="button" class="bc-mini ${cover.open===s.id?'on':''}" data-bc="coverMenu" data-value="${e(s.id)}" title="${t('换封面')}">${t('封面')}</button>`:''}<button type="button" class="bc-mini" data-bc="addSeg" data-value="${e(s.id)}" ${state.running||s.analysis?.state==='uploading'?'disabled':''}>${icon('plus',12)} ${t('加入')}</button></div>${cover.open===s.id?coverMenu(s):''}</div>`).join('')
    return `<aside class="bc-bin" aria-label="${t('素材库')}"><div class="bc-pane-head"><b>${t('素材库')}</b><span class="bc-bin-acts">${sources.some(s=>s.lib)?`<button type="button" class="soft" data-bc="search" title="${t('用一句话找镜头')}">${icon('search',15)} ${t('找镜头')}</button>`:''}<button type="button" class="soft" data-bc="add" ${state.running?'disabled':''}>${icon('upload',15)} ${t('导入素材')}</button></span></div>
      <input type="file" id="bcFiles" accept="video/mp4,video/webm,video/quicktime,video/*" multiple hidden>
      <input type="file" id="bcCoverFile" accept="image/jpeg,image/png,image/webp" hidden>
      ${sources.length?`<div class="bc-clips">${cards}</div>`:`<div class="bc-empty">${icon('film',28)}<p>${t('还没有素材。')}</p><p class="tiny">${t('导入的视频会存进本机素材库，并自动做 AI 分析（镜头、停顿、语音文字）。当前项目完成的分镜视频也会出现在这里。')}</p></div>`}
      <p class="tiny bc-bin-foot">${t('已选 {0} / {1} 个素材',active().length,sources.length)}</p></aside>`
  }

  function preview(){
    const v=variant()
    const [w,h]=state.ratio.split(':').map(Number)
    return `<section class="bc-preview" aria-label="${t('预览')}"><div class="bc-pane-head"><b>${t('预览')}</b><span class="tiny">${v?cutFile(v.index)+(v.title?' · '+e(v.title):''):t('生成方案后可预览每一条')}</span></div>
      <div class="bc-stage"><div class="bc-frame" style="aspect-ratio:${w}/${h}"><video class="bc-video" playsinline preload="auto"></video>${v?'':`<div class="bc-frame-empty">${icon('film',30)}</div>`}</div></div>
      <div class="bc-transport"><button type="button" class="soft" data-bc="play" ${v?'':'disabled'}>${icon('play',16)} ${t('播放')}</button><span class="bc-time mono">${v?clock(0)+' / '+clock(v.seconds):'00:00.0 / 00:00.0'}</span><span class="tiny">${state.music&&music().musicUrl?t('含背景音乐'):''}</span></div></section>`
  }

  function props(){
    const v=variant(),seg=v&&state.selected>=0?v.segments[state.selected]:null
    const dis=state.running?'disabled':''
    const num=(id,value,min,max,step=1)=>`<input class="input" type="number" id="${id}" value="${value}" min="${min}" max="${max}" step="${step}" ${dis}>`
    const check=(id,on,label,disabled=false)=>`<label class="input-check"><input type="checkbox" id="${id}" ${on?'checked':''} ${disabled||state.running?'disabled':''}>${t(label)}</label>`
    const segPanel=seg?(()=>{
      const r=resolve(seg),max=r.max
      return `<div class="bc-seg"><div class="bc-pane-head"><b>${t('片段 {0}',state.selected+1)}</b><button type="button" class="iconbtn" data-bc="deselect" aria-label="${t('取消选择')}">${icon('close',14)}</button></div>
        <p class="tiny">${e(r.src?.label||seg.id)}${r.n?' #'+r.n:''} · ${t('可用 {0} 秒',max.toFixed(1))}</p>${r.text?`<p class="bc-seg-text">“${e(r.text)}”</p>`:''}
        <div class="bc-row2"><label>${t('入点（秒）')}<input class="input" type="number" id="bcSegStart" value="${seg.start}" min="0" max="${Math.max(0,max-0.1).toFixed(1)}" step="0.1" ${dis}></label>
        <label>${t('时长（秒）')}<input class="input" type="number" id="bcSegLen" value="${seg.seconds}" min="0.1" max="${max.toFixed(1)}" step="0.1" ${dis}></label></div>
        <div class="bc-seg-actions"><button type="button" class="soft" data-bc="segLeft" ${state.selected===0||state.running?'disabled':''}>← ${t('前移')}</button><button type="button" class="soft" data-bc="segRight" ${state.selected>=v.segments.length-1||state.running?'disabled':''}>${t('后移')} →</button><button type="button" class="soft bc-danger" data-bc="segDelete" ${state.running?'disabled':''}>${t('删除')}</button></div></div>`
    })():''
    const ai=state.mode==='ai'
    const countField=`<div class="field bc-count-field" role="group" aria-labelledby="bcCountLabel"><div class="fieldhead"><span id="bcCountLabel">${t('要剪几条')}</span><span class="tiny">${t('可选 1–{0} 条',MAX_VARIANTS)}</span></div>
        <div class="bc-count">${COUNT_PRESETS.map(n=>`<button type="button" class="choice ${state.count===n?'selected':''}" data-bc="count" data-value="${n}" aria-pressed="${state.count===n}" ${dis}><b>${n}</b></button>`).join('')}</div>
        <label class="bc-custom">${t('自定义')}${num('bcCount',state.count,1,MAX_VARIANTS)}${t('条')}</label></div>`
    const common=`<div class="bc-row2"><label>${t('每条时长（秒）')}${num('bcDuration',state.duration,3,600)}</label><label>${t('画面比例')}<select class="input" id="bcRatio" ${dis}>${ratios.map(r=>`<option ${r===state.ratio?'selected':''}>${r}</option>`).join('')}</select></label></div>`
    const sound=`${check('bcMusic',state.music&&music().musicReady,'背景音乐',!music().musicReady)}${check('bcAudio',state.keepAudio,'保留素材原声')}
      <div class="bc-burn">${check('bcBurn',state.burn,'字幕烧进画面（用 AI 分析出的语音文字）')}<select class="input" id="bcBurnStyle" aria-label="${t('字幕样式')}" ${dis||(!state.burn?'disabled':'')}>${CAPTION_STYLES.map(x=>`<option value="${x.id}" ${x.id===state.burnStyle?'selected':''}>${t(x.label)}</option>`).join('')}</select></div>`
    const aiPanel=`<div class="field"><div class="fieldhead"><label for="bcPrompt">${t('你想剪成什么样')}</label></div>
        <textarea class="textarea bc-prompt" id="bcPrompt" rows="4" maxlength="2000" placeholder="${t('例如：投抖音信息流，开头 3 秒用「一句话交办」的痛点提问，中间讲 2 个卖点，结尾放品牌和行动号召。')}" ${dis}>${e(state.prompt)}</textarea>
        <div class="bc-chips">${PROMPT_CHIPS.map(c=>`<button type="button" class="bc-chip" data-bc="chip" data-value="${e(c)}" ${dis}>${e(t(c))}</button>`).join('')}</div></div>
      ${countField}${common}<div class="bc-checks">${sound}</div>
      <p class="tiny">${t('AI 会先看每个素材的片段和语音文字，再按你的要求挑片段、排顺序；每条都不一样。')}</p>
      <button type="button" class="primary bc-wide" data-bc="aiPlan" ${dis}>${icon('wand',15)} ${t(state.plan?'AI 重新生成 {0} 条':'AI 生成 {0} 条',state.count)}</button>`
    const rulePanel=`${countField}${common}<div class="bc-row2"><label>${t('每段最短（秒）')}${num('bcMin',state.minSegment,0.5,10,0.5)}</label><span></span></div>
      <div class="bc-checks">${check('bcFirst',state.keepFirst,'固定开头（第一段素材放最前）')}${check('bcLast',state.keepLast,'固定结尾（最后一段素材放最后，如品牌落版）')}${sound}</div>
      <button type="button" class="primary bc-wide" data-bc="plan" ${dis}>${icon('layers',15)} ${t(state.plan?'重新生成方案':'生成分剪方案')}</button>`
    return `<aside class="bc-props" aria-label="${t('参数')}">${segPanel}
      <div class="bc-tabs" role="tablist"><button type="button" role="tab" aria-selected="${ai}" class="${ai?'on':''}" data-bc="mode" data-value="ai" ${dis}>${icon('wand',14)} ${t('AI 剪辑')}</button><button type="button" role="tab" aria-selected="${!ai}" class="${ai?'':'on'}" data-bc="mode" data-value="rules" ${dis}>${icon('layers',14)} ${t('规则分剪')}</button></div>
      ${ai?aiPanel:rulePanel}
      ${music().musicReady?'':`<p class="tiny">${t('当前项目还没有背景音乐（第四步生成）。')}</p>`}</aside>`
  }

  /** 每秒多少像素：默认让当前这条铺满时间线宽度，再乘缩放 */
  function fitPps(total){
    const w=(page.querySelector('.bc-tl-scroll')?.clientWidth||Math.max(600,window.innerWidth-150))-24
    return Math.max(2,Math.min(400,w/Math.max(total,8)*state.zoom))
  }
  function timeline(){
    const plan=state.plan,v=variant()
    const chips=(plan?.variants||[]).map(x=>{
      const st=state.status[x.index]
      const mark=st==='done'?`<i class="bc-ok">${icon('check',11)}</i>`:st==='working'?'<i class="dot-loader"></i>':st?`<i class="bc-bad" title="${e(statusText(st))}">!</i>`:''
      return `<button type="button" class="bc-ver ${x.index===state.current?'on':''} ${x.manual?'manual':''}" data-bc="version" data-value="${x.index}" title="${e([x.title,x.angle].filter(Boolean).join(' · '))}" aria-label="${cutFile(x.index)}">${pad(x.index)}${mark}</button>`
    }).join('')
    const total=v?.seconds||0
    const pps=state.pps=fitPps(total)
    const span=Math.max(total,8)
    const step=[0.5,1,2,5,10,15,30,60,120].find(x=>x*pps>=70)||300
    const ticks=Array.from({length:Math.floor((span+10)/step)+1},(_,i)=>`<span style="left:${i*step*pps}px">${step<1?clock(i*step).slice(3):clock(i*step).slice(0,5)}</span>`).join('')
    // 草案里勾选的操作，在片段上做标记（删 / 改 / 移）
    const marks={}
    if(state.draft&&v&&state.draft.index===v.index)state.draft.ops.forEach((x,i)=>{if(state.draft.on[i]&&x.clip)marks[x.clip]=x.op==='delete'||x.op==='replace'?'mark-del':x.op==='move'?'mark-move':'mark-trim'})
    const pre=draftPreview()
    const draft=pre?`<div class="bc-draft" role="group" aria-label="${t('AI 建议的修改')}">
        <div class="bc-draft-head"><b>${icon('wand',14)} ${e(state.draft.brief||t('AI 建议的修改'))}</b><span class="tiny">${t('改完 {0} 段 · {1} 秒（现在 {2} 秒）',pre.count,pre.seconds.toFixed(1),total.toFixed(1))}</span></div>
        ${state.draft.ops.map((x,i)=>{const r=pre.results[i];return `<label class="bc-op ${r&&!r.ok?'bad':''}"><input type="checkbox" data-bc-op="${i}" ${state.draft.on[i]?'checked':''} ${state.running?'disabled':''}><span>${e(t(describeOp(x)))}</span><small>${e(r&&!r.ok?r.error:x.reason||'')}</small></label>`}).join('')}
        <div class="bc-draft-acts"><button type="button" class="primary" data-bc="applyDraft" ${state.running?'disabled':''}>${icon('check',14)} ${t('应用勾选的修改')}</button><button type="button" class="soft" data-bc="dropDraft">${t('放弃')}</button><span class="tiny">${t('应用后可以一步撤销')}</span></div></div>`:''
    const assist=v?.segments.length?`<div class="bc-assist"><span class="bc-assist-ic">${icon('wand',15)}</span><input class="input" id="bcAsk" maxlength="2000" value="${e(state.ask)}" placeholder="${t('让 AI 改这一条：如「开头换个更抓人的，去掉重复的话，控制在 20 秒」')}" ${state.running||state.asking?'disabled':''}>
        <button type="button" class="soft" data-bc="askAi" ${state.running||state.asking?'disabled':''}>${state.asking?'<i class="dot-loader"></i> '+t('AI 正在看…'):t('让 AI 改')}</button></div>${draft}`:''
    let acc=0
    const lanes=(v?.segments||[]).map((s,i)=>{
      const r=resolve(s),left=acc*pps,w=s.seconds*pps
      acc+=s.seconds
      const name=`<b class="bc-cn">C${i+1}</b> `+e(r.src?(r.n?'#'+r.n+' ':'')+short(r.src):s.id)
      const mark=marks['C'+(i+1)]||''
      const tip=e((r.src?.label||s.id)+(r.n?' #'+r.n:'')+' · '+r.start.toFixed(1)+'–'+(r.start+s.seconds).toFixed(1)+'s'+(r.text?'\n'+r.text:''))
      return {
        video:`<div class="bc-block ${i===state.selected?'on':''} ${mark}" role="button" tabindex="0" draggable="${state.running?'false':'true'}" data-drag="move:${i}" style="width:${w}px;--clip:${r.src?.color||'#666'}${r.thumb?`;--thumb:url('${r.thumb}')`:''}" data-bc="segment" data-value="${i}" title="${tip}">
          <i class="bc-trim l" data-trim="l" data-i="${i}" title="${t('拖动裁剪入点')}"></i><span>${name}</span><small>${s.seconds.toFixed(1)}s</small><i class="bc-trim r" data-trim="r" data-i="${i}" title="${t('拖动裁剪出点')}"></i></div>`,
        text:r.text?`<div class="bc-cap ${i===state.selected?'on':''}" style="left:${left}px;width:${Math.max(4,w-2)}px" data-bc="segment" data-value="${i}" title="${e(r.text)}">${e(r.text)}</div>`:'',
      }
    })
    const m=music(),withMusic=state.music&&m.musicUrl
    const audio=total?(withMusic?`<div class="bc-audio" style="width:${total*pps}px">${icon('music',12)} ${t('背景音乐')}</div>`:(state.keepAudio?`<div class="bc-audio orig" style="width:${total*pps}px">${icon('waveform',12)} ${t('素材原声')}</div>`:'')):''
    const empty=!v?.segments.length?`<div class="bc-lane-hint">${t('把左侧素材（或展开后的片段）拖到这里，或点素材上的「加入」；也可以在右侧让 AI 一次排出多条。')}</div>`:''
    const dis=state.running?'disabled':''
    const can=v&&!state.running
    const tool=(act,ic,label,on=true,key='')=>`<button type="button" class="iconbtn bc-tool" data-bc="${act}" title="${e(t(label)+(key?' ('+keyLabel(key)+')':''))}" aria-label="${e(t(label))}" ${on?'':'disabled'}>${icon(ic,16)}</button>`
    // 主要剪辑动作带文字，一眼看得懂
    const ltool=(act,ic,label,on=true,key='')=>`<button type="button" class="bc-tool bc-ltool" data-bc="${act}" title="${e(t(label)+(key?' ('+keyLabel(key)+')':''))}" ${on?'':'disabled'}>${icon(ic,15)}<span>${t(label)}</span>${key?`<kbd>${e(keyLabel(key))}</kbd>`:''}</button>`
    const has=can&&v.segments.length
    // 工具栏后面的「小手 + 问号」：点一下弹出手动剪辑说明
    const guide=`<div class="bc-helpwrap"><button type="button" class="bc-handhelp ${state.help?'on':''}" data-bc="help" title="${t('怎么手动剪')}" aria-label="${t('怎么手动剪')}" aria-expanded="${state.help}">${icon('hand',17)}<i>?</i></button>${state.help?`<div class="bc-guide" role="dialog" aria-label="${t('怎么手动剪')}"><b>${t('怎么手动剪')}</b>
        <ol><li>${t('拖红色播放头（或点刻度尺、点片段）到要剪的位置，← → 键可逐帧微调，↑ ↓ 跳到上一个 / 下一个剪切点')}</li>
        <li>${keyLabel(t('点「分割」(⌘B) 把片段一刀切开，再点选不要的那段，按「删除」(Delete)'))}</li>
        <li>${t('只想去掉开头或结尾：播放头停在那里，点「删左」(Q) 或「删右」(W)')}</li>
        <li>${t('拖片段左右两边的白条可以细调入点出点；按住片段拖动可以换顺序；左侧素材拖进来可以插入')}</li></ol>
        <button type="button" class="iconbtn" data-bc="help" aria-label="${t('关闭')}">${icon('close',13)}</button></div>`:''}</div>`
    const title=v?[cutFile(v.index),v.title,v.angle].filter(Boolean).join(' · '):''
    return `<section class="bc-timeline" aria-label="${t('时间线')}">
      <div class="bc-tl-head"><div class="bc-vers" aria-label="${t('版本')}">${chips}<button type="button" class="bc-ver bc-ver-add" data-bc="newVersion" title="${t('新建空白版本，手动剪辑')}" ${dis}>${icon('plus',13)} ${t('空白版本')}</button></div>
        <div class="bc-tl-actions"><span class="tiny" title="${e(title)}">${v?e(title)+' · '+t('{0} 段 · {1} 秒',v.segments.length,total.toFixed(1)):''}</span>${v&&!v.manual&&!state.running?`<button type="button" class="soft" data-bc="reroll">${t('重新随机此条')}</button>`:''}</div></div>
      <div class="bc-tools" role="toolbar" aria-label="${t('剪辑工具')}">
        ${tool('undo','undo','撤销',undoStack.length&&!state.running,'⌘Z')}${tool('redo','redo','重做',redoStack.length&&!state.running,'⇧⌘Z')}<i class="bc-sep"></i>
        ${ltool('split','scissors','分割',has,'⌘B')}${ltool('trimLeft','trimLeft','删左',has,'Q')}${ltool('trimRight','trimRight','删右',has,'W')}${ltool('segDelete','trash','删除',can&&state.selected>=0,'Del')}<i class="bc-sep"></i>
        ${tool('segLeft','left','选中片段前移',can&&state.selected>0)}${tool('segRight','right','选中片段后移',can&&state.selected>=0&&state.selected<v.segments.length-1)}<i class="bc-sep"></i>
        ${tool('copyVersion','copy','复制此条再改',can&&v.segments.length)}${tool('removeVersion','close','删除此条',can)}${guide}
        <span class="bc-tools-gap"></span>
        ${tool('zoomOut','zoomOut','缩小',state.zoom>0.25)}<input type="range" id="bcZoom" min="-2" max="3" step="0.25" value="${Math.log2(state.zoom)}" aria-label="${t('缩放')}">${tool('zoomIn','zoomIn','放大',state.zoom<8)}
      </div>
      ${assist}
      <div class="bc-tl-grid">
        <div class="bc-tl-labels"><span></span><span title="${t('语音文字（来自 AI 分析）')}">${icon('text',14)}</span><span title="${t('视频')}">${icon('film',14)}</span><span title="${t('音频')}">${icon('music',14)}</span></div>
        <div class="bc-tl-scroll"><div class="bc-tl-inner" style="width:${(span+10)*pps}px">
          <div class="bc-ruler" data-seek>${ticks}</div>
          <div class="bc-lane bc-lane-text" data-seek>${lanes.map(x=>x.text).join('')}</div>
          <div class="bc-lane bc-track">${lanes.map(x=>x.video).join('')}${empty}<i class="bc-drop" hidden></i></div>
          <div class="bc-lane bc-lane-audio" data-seek>${audio}</div>
          <i class="bc-playhead" ${v?.segments.length?'':'hidden'}><b class="bc-ph-grip" title="${t('拖动播放头')}"></b></i>
        </div></div>
      </div></section>`
  }

  function render(){
    if(page.hidden)return
    const keepVideo=player.video
    const plan=state.plan
    const top=`<div class="bc-top"><div><h1>${t(state.editor?'视频剪辑':'批量分剪')}</h1><p class="tiny">${t(state.editor?'多轨时间线手动剪：拖素材进时间线，分割、删左删右、调顺序；也可以写一句话让 AI 帮忙改。':'同一组素材剪出多条互不重复的成片：写一句需求让 AI 剪，或按规则随机组合，适合多账号、多计划投放。')}</p></div>
      <div class="bc-top-actions">${state.running?`<button type="button" class="soft" data-bc="stop" ${state.stop?'disabled':''}>${t(state.stop?'正在停止…':'合成完当前这条后停止')}</button>`:
        (state.done?`<button type="button" class="soft" data-bc="reveal">${icon('folder',15)} ${t('打开文件夹')}</button>`:'')+
        (plan?`<button type="button" class="primary" data-bc="run" ${plan.variants.some(v=>v.segments.length)?'':'disabled'}>${icon('download',15)} ${t('开始合成 {0} 条',plan.variants.filter(v=>v.segments.length).length)}</button>`:'')}</div></div>
      ${state.busy?`<p class="busy"><i class="dot-loader"></i><span class="bc-busy-text">${e(state.busy)}</span></p>`:''}
      ${state.error?`<p class="error">${e(statusText(state.error))}</p>`:''}
      ${state.brief?`<p class="bc-brief">${icon('wand',14)} ${e(state.brief)}</p>`:''}
      ${state.note?`<p class="tiny bc-note">${e(state.note)}</p>`:''}
      ${state.folder&&state.done?`<p class="tiny">${o.work?t('已保存 {0} 条到：项目文件夹 / 成片 / {1}',state.done,e(state.folder)):t('已保存 {0} 条到：工作目录 / 分剪导出 / {1}',state.done,e(state.folder))}</p>`:''}`
    page.innerHTML=o.header()+`<main class="bc-main">${top}<div class="bc-body">${bin()}${preview()}${props()}</div>${timeline()}</main>`
    // 预览用的 <video> 跨重绘保留（不打断播放）
    const slot=page.querySelector('.bc-video')
    if(keepVideo){slot.replaceWith(keepVideo);player.video=keepVideo}else player.video=slot
    paintHead();paintTransport();placeSearch();paintPoster()
    remember()
  }

  // ── 事件 ──
  page.addEventListener('click',async ev=>{
    if(state.help&&!ev.target.closest('.bc-helpwrap')){state.help=false;readForm();render()}
    if(ev.target.closest('.bc-trim'))return
    const seekEl=ev.target.closest('[data-seek]')
    if(seekEl&&!ev.target.closest('[data-bc]')){const inner=page.querySelector('.bc-tl-inner');if(inner)seek((ev.clientX-inner.getBoundingClientRect().left)/state.pps);return}
    const el=ev.target.closest('[data-bc]')
    if(!el||el.disabled)return
    const act=el.dataset.bc,val=el.dataset.value
    if(act==='add'){page.querySelector('#bcFiles').click();return}
    if(act==='reanalyze'){ev.preventDefault();const s=byId(val);if(s)void analyze(s,true);return}
    if(act==='mode'){readForm();state.mode=val;render();return}
    if(act==='chip'){readForm();state.prompt=(state.prompt.trim()?state.prompt.trim()+'；':'')+val;render();page.querySelector('#bcPrompt')?.focus();return}
    if(act==='count'){readForm();state.count=Number(val);if(state.plan&&!state.running&&state.mode==='rules'){stopPlay();state.plan=null;state.status={};state.done=0}render();return}
    if(act==='plan'){await makePlan();return}
    if(act==='aiPlan'){await aiPlan();return}
    if(act==='run'){await run();return}
    if(act==='stop'){state.stop=true;render();return}
    if(act==='play'){player.playing?stopPlay():startPlay();return}
    if(act==='version'){stopPlay();state.draft=null;state.current=Number(val);state.selected=-1;player.seg=0;render();void playFrom(0);return}
    // 点片段：选中它，同时把播放头放到点的位置（长素材也能直接点到要剪的地方）
    if(act==='segment'){const i=Number(val);state.selected=i;readForm();render();const inner=page.querySelector('.bc-tl-inner');if(inner)seek(Math.max(0,(ev.clientX-inner.getBoundingClientRect().left)/state.pps));return}
    if(act==='trimLeft'||act==='trimRight'){trimAtHead(act==='trimLeft'?'left':'right');return}
    if(act==='help'){state.help=!state.help;readForm();render();return}
    if(act==='deselect'){state.selected=-1;readForm();render();return}
    if(act==='segLeft'){const i=state.selected;state.selected=i-1;editSegments(s=>{[s[i-1],s[i]]=[s[i],s[i-1]]});return}
    if(act==='segRight'){const i=state.selected;state.selected=i+1;editSegments(s=>{[s[i+1],s[i]]=[s[i],s[i+1]]});return}
    if(act==='segDelete'){const i=state.selected;if(i<0)return;state.selected=Math.min(i,(variant()?.segments.length||1)-2);editSegments(s=>{s.splice(i,1)});return}
    if(act==='split'){splitAtHead();return}
    if(act==='askAi'){await askAi();return}
    if(act==='applyDraft'){applyDraft();return}
    if(act==='dropDraft'){state.draft=null;readForm();render();return}
    if(act==='undo'){restore(undoStack,redoStack);return}
    if(act==='redo'){restore(redoStack,undoStack);return}
    if(act==='newVersion'){readForm();newVersion();return}
    if(act==='copyVersion'){newVersion(true);return}
    if(act==='removeVersion'){removeVersion();return}
    if(act==='zoomIn'||act==='zoomOut'){const box=page.querySelector('.bc-tl-scroll'),at=box?box.scrollLeft/state.pps:0;state.zoom=Math.max(0.25,Math.min(8,state.zoom*(act==='zoomIn'?1.5:1/1.5)));render();const b=page.querySelector('.bc-tl-scroll');if(b)b.scrollLeft=at*state.pps;return}
    if(act==='browse'){state.search=false;state.browse=val||'';paintBin();return}
    if(act==='coverMenu'){
      cover.open=cover.open===val?'':val;cover.error='';paintBin()
      // 封面可能在工具页换过：打开时取一次最新的
      const s=byId(val)
      if(cover.open&&s?.lib)try{const r=await api('/api/media/status',{id:s.lib});s.coverV=r.item.coverV||0;s.coverSource=r.item.coverSource||'';await loadCover(s);paintBin()}catch{/* 只影响显示 */}
      return
    }
    if(act==='coverUp'){const f=page.querySelector('#bcCoverFile');if(f){f.dataset.id=val;f.click()}return}
    if(act==='coverAuto'){const s=byId(val);if(s?.lib)await changeCover(s,t('正在按内容重新挑选…'),()=>coverReset(s.lib));return}
    if(act==='search'){state.search=true;state.browse='';paintBin();search?.focus();return}
    if(act==='addSeg'){ev.preventDefault();await addSegment(val);return}
    if(act==='reroll'){reroll();return}
    if(act==='reveal'){
      try{const r=await api(here('/api/batch-cut/reveal'),{folder:state.folder});if(!r.opened)state.error=t('请到这个文件夹查看：{0}',r.path)}
      catch(err){state.error=err.message}
      render()
    }
  })
  page.addEventListener('change',ev=>{
    const el=ev.target
    if(el.id==='bcCoverFile'){const f=el.files?.[0],s=byId(el.dataset.id||'');el.value='';if(f&&s?.lib)void changeCover(s,t('正在上传封面…'),()=>coverFromFile(s.lib,f));return}
    if(el.dataset.bcSource!==undefined){
      const s=sources[Number(el.dataset.bcSource)]
      s.on=el.checked
      if(s.on&&s.lib&&s.analysis?.state==='idle')void analyze(s)
      readForm()
      if(!state.running){stopPlay();state.plan=null;state.status={};state.done=0}
      render();return
    }
    if(el.id==='bcFiles'){
      readForm()
      const files=[...el.files]
      el.value=''
      void importFiles(files)
      return
    }
    if(el.dataset.bcOp!==undefined&&state.draft){state.draft.on[Number(el.dataset.bcOp)]=el.checked;readForm();render();return}
    if(el.id==='bcZoom'){state.zoom=Math.pow(2,Number(el.value)||0);render();return}
    if(el.id==='bcSegStart'||el.id==='bcSegLen'){
      const i=state.selected,seg=variant()?.segments[i]
      if(!seg)return
      const max=resolve(seg).max
      editSegments(s=>{
        const x=s[i]
        if(el.id==='bcSegStart')x.start=Math.max(0,Math.min(max-0.1,Number(el.value)||0))
        else x.seconds=Math.max(0.1,Number(el.value)||x.seconds)
        x.seconds=Math.min(x.seconds,max-x.start)
      })
      return
    }
    if(['bcCount','bcDuration','bcMin','bcFirst','bcLast','bcRatio','bcMusic','bcAudio','bcBurn','bcBurnStyle'].includes(el.id)){
      readForm()
      const replan=!!state.plan&&!state.running&&state.mode==='rules'&&!['bcMusic','bcAudio','bcRatio','bcBurn','bcBurnStyle'].includes(el.id)
      if(replan){stopPlay();state.plan=null;state.status={};state.done=0}
      render()
    }
  })

  // 拖片段两边裁剪：拖动中只改样式，松手再记一步（可撤销）
  let trim=null,scrub=false
  page.addEventListener('pointerdown',ev=>{
    const h=ev.target.closest('.bc-trim')
    if(h&&!state.running){
      const i=Number(h.dataset.i),seg=variant()?.segments[i]
      if(!seg)return
      ev.preventDefault();ev.stopPropagation();stopPlay()
      trim={i,side:h.dataset.trim,x:ev.clientX,start:seg.start,seconds:seg.seconds,max:resolve(seg).max,block:h.parentElement,next:null}
      h.setPointerCapture(ev.pointerId)
      return
    }
    // 刻度尺、播放头把手、空白轨道：按住拖动 = 拖播放头
    const lane=ev.target.closest('.bc-ph-grip,.bc-ruler,.bc-lane-text,.bc-lane-audio')
    if(lane&&ev.button===0&&!ev.target.closest('[data-bc]')){
      scrub=true;stopPlay();lane.setPointerCapture(ev.pointerId)
      const inner=page.querySelector('.bc-tl-inner');if(inner)seek(Math.max(0,(ev.clientX-inner.getBoundingClientRect().left)/state.pps))
      ev.preventDefault()
    }
  })
  page.addEventListener('pointermove',ev=>{
    if(scrub){const inner=page.querySelector('.bc-tl-inner');if(inner)seek(Math.max(0,(ev.clientX-inner.getBoundingClientRect().left)/state.pps));return}
    if(!trim)return
    const d=(ev.clientX-trim.x)/state.pps
    let {start,seconds}=trim
    if(trim.side==='l'){const k=Math.max(-start,Math.min(seconds-0.2,d));start+=k;seconds-=k}
    else seconds=Math.max(0.2,Math.min(trim.max-start,seconds+d))
    trim.next={start:r1(start),seconds:r1(seconds)}
    trim.block.style.width=seconds*state.pps+'px'
    const label=trim.block.querySelector('small');if(label)label.textContent=seconds.toFixed(1)+'s'
  })
  const endPointer=()=>{
    scrub=false
    if(!trim)return
    const {i,next}=trim
    trim=null
    if(!next)return
    state.selected=i
    editSegments(s=>{if(s[i].start===next.start&&s[i].seconds===next.seconds)return false;Object.assign(s[i],next)})
  }
  page.addEventListener('pointerup',endPointer)
  page.addEventListener('pointercancel',endPointer)

  // 拖放：素材库 → 时间线（插入），时间线内拖动（排序）
  const dropAt=(lane,x)=>{const blocks=[...lane.querySelectorAll('.bc-block')];const i=blocks.findIndex(b=>{const r=b.getBoundingClientRect();return x<r.left+r.width/2});return i<0?blocks.length:i}
  const clearDrop=()=>page.querySelectorAll('.bc-track.drag-on').forEach(l=>{l.classList.remove('drag-on');const m=l.querySelector('.bc-drop');if(m)m.hidden=true})
  page.addEventListener('dragstart',ev=>{
    const src=ev.target.closest?.('[data-drag]')
    if(trim||!src||state.running||src.getAttribute('draggable')==='false'){if(trim)ev.preventDefault();return}
    ev.dataTransfer.setData('text/plain',src.dataset.drag)
    ev.dataTransfer.effectAllowed=src.dataset.drag.startsWith('move:')?'move':'copy'
  })
  page.addEventListener('dragover',ev=>{
    const lane=ev.target.closest('.bc-track')
    if(!lane||state.running)return
    ev.preventDefault()
    lane.classList.add('drag-on')
    const blocks=[...lane.querySelectorAll('.bc-block')],i=dropAt(lane,ev.clientX),mark=lane.querySelector('.bc-drop')
    const x=blocks[i]?blocks[i].offsetLeft:blocks.length?blocks.at(-1).offsetLeft+blocks.at(-1).offsetWidth:0
    if(mark){mark.hidden=false;mark.style.left=x+'px'}
  })
  page.addEventListener('dragleave',ev=>{if(ev.target.classList?.contains('bc-track')&&!ev.target.contains(ev.relatedTarget))clearDrop()})
  page.addEventListener('dragend',clearDrop)
  page.addEventListener('drop',ev=>{
    const lane=ev.target.closest('.bc-track')
    if(!lane)return
    ev.preventDefault()
    const data=ev.dataTransfer.getData('text/plain'),at=dropAt(lane,ev.clientX)
    clearDrop()
    if(!data||state.running)return
    if(data.startsWith('move:'))moveSegment(Number(data.slice(5)),at)
    else void addSegment(data,at)
  })

  // ⌘/Ctrl + 滚轮：以鼠标位置为中心缩放时间线
  page.addEventListener('wheel',ev=>{
    const box=ev.target.closest('.bc-tl-scroll')
    if(!box||!(ev.metaKey||ev.ctrlKey))return
    ev.preventDefault()
    const x=ev.clientX-box.getBoundingClientRect().left,at=(box.scrollLeft+x)/state.pps
    state.zoom=Math.max(0.25,Math.min(8,state.zoom*(ev.deltaY<0?1.25:0.8)));render()
    const b=page.querySelector('.bc-tl-scroll');if(b)b.scrollLeft=Math.max(0,at*state.pps-x)
  },{passive:false})
  // 快捷键（参考剪映）：空格播放、⌘/Ctrl+B 分割、Q/W 删左/删右、←→ 逐帧（⇧ 1 秒）、↑↓ 上/下一个剪切点、Delete 删除、⌘/Ctrl+Z 撤销、⇧⌘Z 重做
  page.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.id==='bcAsk'&&!ev.isComposing){ev.preventDefault();void askAi()}})
  document.addEventListener('keydown',ev=>{
    if(page.hidden||ev.target.closest?.('input,textarea,select,[contenteditable]'))return
    const mod=ev.metaKey||ev.ctrlKey,k=ev.key.toLowerCase()
    if(k==='escape'&&state.help){state.help=false;readForm();render();return}
    if(k===' '&&!mod&&variant()?.segments.length){ev.preventDefault();player.playing?stopPlay():startPlay()}
    else if(mod&&k==='b'){ev.preventDefault();splitAtHead()}
    else if(!mod&&k==='q'){ev.preventDefault();trimAtHead('left')}
    else if(!mod&&k==='w'){ev.preventDefault();trimAtHead('right')}
    else if(!mod&&(k==='arrowleft'||k==='arrowright')&&variant()?.segments.length){ev.preventDefault();nudge((k==='arrowleft'?-1:1)*(ev.shiftKey?1:1/30))}
    else if(!mod&&(k==='arrowup'||k==='arrowdown')&&variant()?.segments.length){ev.preventDefault();jumpCut(k==='arrowup'?-1:1)}
    else if(mod&&k==='z'){ev.preventDefault();ev.shiftKey?restore(redoStack,undoStack):restore(undoStack,redoStack)}
    else if((k==='delete'||k==='backspace')&&state.selected>=0&&!state.running){ev.preventDefault();page.querySelector('[data-bc="segDelete"]')?.click()}
  })

  page.addEventListener('input',rememberSoon);page.addEventListener('change',rememberSoon)
  return {
    get open(){return o.pages.is('batch')},
    /** blank：带一条空白版本进来（「视频剪辑」入口，直接手剪） */
    /** fresh：换成当前项目里存的剪辑（从「开始创作」新建 / 从「我的项目」继续时）；正在合成时不换 */
    show(opts={}){
      if(opts.fresh&&!state.running)restoreWork()
      syncProject()
      if(!o.pages.show('batch'))return
      // 从「视频剪辑」进来页头叫视频剪辑，从导航「批量分剪」等其它入口进来叫批量分剪
      state.editor=!!opts.blank
      if(opts.blank&&!state.running&&!variant()?.manual)newVersion()
      render()
      libraryLoaded=false
      void loadLibrary()
      const pending=active().filter(s=>!s.lib&&!s.seconds)
      if(pending.length)void loadSources(pending).then(()=>render(),err=>{state.busy='';state.error=err.message;render()})
    },
  }
}
