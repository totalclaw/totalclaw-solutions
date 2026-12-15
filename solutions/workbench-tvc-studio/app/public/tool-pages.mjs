// 「开始创作」和它下面的工具页面（都是独立页面，不是弹出层）：
//   start   开始创作：工具卡片入口（参考剪映首页）
//   slice   AI 切片：长视频 → AI 挑出若干条可单独发布的高光 → 勾选导出
//   tool    智能裁剪（改画面比例）/ 画质增强：原生 ffmpeg 处理，结果另存为素材库里的新素材
//   gen     AI 视频 / 图片 / 配音 / 配乐：用「模型配置」里的自有模型生成
//   models  模型配置：系统主模型（可更换）、图片 / 视频 / 音频用 LibTV 还是自有模型（自有模型在这里直接配置，写进系统设置），
//           以及「本地模型」页签（人脸检测、中文图文向量：下载安装、离线 / 在线偏好）
// 素材都来自本机素材库（/api/media/*），和批量分剪共用。
import {coverStyle} from './project-cover.mjs'
import {t,statusText,plural,currentLanguage,rtl} from './locale.mjs'
import {icon} from './icons.mjs'
import {accountRequest,studioHeaders} from './jimeng-account.mjs'
import {accountPanel} from './dialogs.mjs'
import {brandApi,brandNow,loadBrand,openBrandPanel,textMentionsBrand,brandFacts} from './brand.mjs'
import {SKILL_CATEGORIES,ALL_SKILLS} from './skills.mjs'
import {openLibtv as openLibtvWeb,libtvWebUrl} from './host-browser.mjs'
import {featureMode,featureWhy,modelsState,needModel,setModelsOpener} from './ort-loader.mjs'
import {localFaceTrack,onlineSubjectTrack} from './face-follow.mjs'
import {localMatte,uploadMatte} from './matting.mjs'
import {COVER_SOURCE,coverCached,coverFromFile,coverFromFrame,coverReset,paintCovers} from './media-cover.mjs'
import {MODEL_SETUP_MESSAGE} from './model-setup.mjs'
import {mediaEtaText,mediaPace} from './eta-learning.mjs'
import {clockText} from './progress-eta.mjs'
import {blockedHint,setFailure} from './content-blocked.mjs'
import {pickState,restoreState,workKey,withProject} from './work-state.mjs'

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pad=n=>String(n).padStart(2,'0')
const clock=s=>{const v=Math.max(0,s||0);return pad(Math.floor(v/60))+':'+pad(Math.floor(v%60))}
const CHANNEL_KEY='frame-media-channels'
/** 生成类型：图片 / 视频 / 配乐 / 配音 */
export const GEN_KINDS={
  video:{title:'AI 视频生成',icon:'film',hint:'描述画面、动作和镜头，例如：清晨办公室，镜头缓缓推近一位正在查看数据大屏的产品经理，电影感，浅景深。',ratio:true,duration:[5,10]},
  image:{title:'图片设计',icon:'image',hint:'描述想要的图片，例如：科技蓝的产品海报，中央是一台发光的笔记本，干净留白，适合做封面。',ratio:true},
  tts:{title:'AI 配音',icon:'mic',hint:'输入要朗读的文字（最多 5000 字）。',text:true},
  music:{title:'AI 配乐',icon:'music',hint:'描述音乐风格，例如：轻快的企业宣传片配乐，钢琴加弦乐，逐渐推进。',duration:[15,30,60]},
}
/** 各类生成用哪条通道：libtv（分镜流程）或 host（qiye-app 模型）。没选过时返回 '' */
export function mediaChannel(kind){
  try{return JSON.parse(localStorage.getItem(CHANNEL_KEY)||'{}')[kind]||''}catch{return ''}
}
function setChannel(kind,value){
  let all={}
  try{all=JSON.parse(localStorage.getItem(CHANNEL_KEY)||'{}')}catch{}
  all[kind]=value
  try{localStorage.setItem(CHANNEL_KEY,JSON.stringify(all))}catch{/* 只影响记住选择 */}
}

async function api(path,body){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify(body||{})})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw Object.assign(new Error(data?.error||t('本机服务没有完成操作（{0}）。',r.status)),{status:r.status,...(data?.code?{code:data.code}:{})})
  return data
}

/**
 * @param {{pages:object, header:(view:string)=>string, keys:()=>object, apiKey:()=>string,
 *   openBatch:(o?:{blank?:boolean})=>void, openStudio:()=>void, onModels?:()=>void}} o
 */
export function createToolPages(o){
  const make=(name,cls,canLeave)=>{const el=document.createElement('div');el.id=name+'Page';el.className='tp-page '+cls;o.pages.add(name,el,{...(canLeave?{canLeave}:{}),repaint:()=>renders[name]?.()});return el}
  const start=make('start','tp-start'),slice=make('slice','tp-work'),tool=make('tool','tp-work'),slides=make('slides','tp-work'),skillsPage=make('skills','tp-skills'),gen=make('gen','tp-work'),models=make('models','tp-models')

  // ── 素材库（各工具页共用）──
  const lib={items:[],loaded:false,error:'',uploading:0,timer:0}
  const ready=it=>!it.job||it.job.state==='done'
  async function loadLib(){
    try{lib.items=(await api('/api/media/list')).items;lib.loaded=true;lib.error=''}catch(err){lib.error=err.message}
    clearTimeout(lib.timer)
    // 有分析中 / 处理中的素材就继续刷新
    if(lib.items.some(it=>it.analysis?.state==='running'||it.job?.state==='running'))lib.timer=setTimeout(async()=>{await loadLib();repaint()},1800)
  }
  async function importFiles(files,after){
    for(const file of files){
      if(!file.type.startsWith('video/')&&!/\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name))continue
      lib.uploading++;repaint()
      try{
        const r=await fetch('/api/media/import?name='+encodeURIComponent(file.name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':file.type||'video/mp4'}),body:file})
        const data=await r.json().catch(()=>null)
        if(!r.ok)throw new Error(data?.error||t('导入失败（{0}）。',r.status))
        await after?.(data.item)
      }catch(err){lib.error=err.message}
      lib.uploading--
      await loadLib();repaint()
    }
  }
  const blobs=new Map()
  /** 素材的本地播放地址（整段读进来；4 GB 以内） */
  async function mediaUrl(id){
    if(!blobs.has(id)){
      const r=await fetch('/api/media/file?id='+encodeURIComponent(id),{method:'POST',cache:'no-store',headers:studioHeaders({})})
      if(!r.ok)throw new Error(t('素材读取失败，可能已从素材库删除。'))
      blobs.set(id,URL.createObjectURL(await r.blob()))
    }
    return blobs.get(id)
  }
  const statusTag=it=>{
    if(it.job?.state==='running')return `<i class="tp-tag run"><i class="dot-loader"></i>${t('处理中')}</i>`
    if(it.job?.state==='failed')return `<i class="tp-tag bad">${t('处理失败')}</i>`
    const a=it.analysis
    if(a?.state==='running')return `<i class="tp-tag run"><i class="dot-loader"></i>${t('AI 分析 {0}%',Math.round((a.progress||0)*100))}</i>`
    if(a?.state==='done')return `<i class="tp-tag ok">${plural(a.segments?.length||0,'{0} 段',a.segments?.length||0)}${a.asr==='ok'?' · '+t('有字幕'):''}</i>`
    return ''
  }
  /** 左栏：素材列表 + 导入 */
  function picker(selected,busy){
    const rows=lib.items.map(it=>`<button type="button" class="tp-item has-thumb ${it.id===selected?'on':''}" data-tp="pick" data-value="${e(it.id)}" ${busy||!ready(it)?'disabled':''} title="${e(it.name)}">
        <span class="tp-item-thumb">${ready(it)?coverImg(it):''}</span><span class="tp-item-name">${e(it.name)}</span><span class="tp-item-meta"><small class="mono">${clock(it.seconds)} · ${it.width||'?'}×${it.height||'?'}</small>${statusTag(it)}</span></button>`).join('')
    return `<aside class="tp-side" aria-label="${t('素材库')}"><div class="tp-head"><b>${t('素材库')}</b><button type="button" class="soft" data-tp="add" ${busy?'disabled':''}>${icon('upload',15)} ${t('导入视频')}</button></div>
      <input type="file" class="tp-files" accept="video/mp4,video/webm,video/quicktime,video/*" multiple hidden>
      ${lib.uploading?`<p class="busy"><i class="dot-loader"></i>${plural(lib.uploading,'正在导入 {0} 个视频…',lib.uploading)}</p>`:''}${lib.error?`<p class="error">${e(statusText(lib.error))}</p>`:''}
      ${lib.items.length?`<div class="tp-items">${rows}</div>`:`<div class="tp-empty">${icon('film',28)}<p>${t(lib.loaded?'素材库还是空的，先导入一段视频。':'正在读取素材库…')}</p></div>`}</aside>`
  }
  // ── 封面（首屏图）：列表缩略图、预览 poster 都用素材库封面（自动按内容挑帧，避开淡入的白场 / 黑场）；预览下面一条可换封面 ──
  const coverImg=it=>{const u=coverCached(it);return `<img data-cover="${e(it.id)}" alt="" ${u?`src="${u}"`:'hidden'}>`}
  const cv={id:'',busy:'',error:''}
  function coverBar(it,busy){
    if(!it||!ready(it))return ''
    const mine=cv.id===it.id,dis=busy||cv.busy?'disabled':'',src=it.coverSource
    return `<div class="tp-coverbar" role="group" aria-label="${t('封面')}"><span class="tp-coverbar-img">${coverImg(it)}</span>
      <span class="tp-coverbar-text"><b>${t('封面')}</b><small>${src?t(COVER_SOURCE[src]||src)+(src==='frame'&&Number.isFinite(it.coverAt)?' · '+clock(it.coverAt):''):t('正在按内容挑选…')}</small></span>
      <span class="tp-coverbar-acts"><button type="button" class="soft" data-tp="coverNow" data-value="${e(it.id)}" ${dis} title="${t('先在播放器里停到想要的画面')}">${icon('image',14)} ${t('用当前画面')}</button><button type="button" class="soft" data-tp="coverUp" data-value="${e(it.id)}" ${dis} title="${t('JPG、PNG、WebP，10 MB 以内')}">${icon('upload',14)} ${t('上传图片')}</button>${src&&src!=='auto'?`<button type="button" class="soft" data-tp="coverAuto" data-value="${e(it.id)}" ${dis}>${icon('undo',14)} ${t('恢复自动')}</button>`:''}</span>
      <input type="file" class="tp-cover-file" data-id="${e(it.id)}" accept="image/jpeg,image/png,image/webp" hidden>
      ${mine&&cv.busy?`<p class="busy"><i class="dot-loader"></i>${e(cv.busy)}</p>`:''}${mine&&cv.error?`<p class="error">${e(statusText(cv.error))}</p>`:''}</div>`
  }
  const findItem=id=>lib.items.find(x=>x.id===id)
  /** 换封面：改完把素材库里这一条换成新的（带新的封面版本），整页重绘 */
  async function changeCover(id,label,run){
    cv.id=id;cv.busy=label;cv.error='';repaint()
    try{const item=await run();const i=lib.items.findIndex(x=>x.id===id);if(i>=0)lib.items[i]={...lib.items[i],...item}}catch(err){cv.error=err.message}
    cv.busy='';repaint()
  }
  const head=(title,sub)=>`<div class="tp-top"><button type="button" class="soft tp-back" data-tp="start">${icon('left',14)} ${t('开始创作')}</button><div><h1>${t(title)}</h1><p class="tiny">${t(sub)}</p></div></div>`

  // ── 开始创作 ──
  // 版式：顶部大横幅（新建一条）→ 一排工具小方块 → 「常用流程」带封面的大卡 → 最近项目
  const TILES=[
    {id:'canvas',title:'画布',icon:'board'},{id:'marketing',title:'营销成片',icon:'megaphone'},{id:'slice',title:'AI 切片',icon:'scissors'},{id:'edit',title:'视频剪辑',icon:'film'},
    {id:'slides',title:'图文成片',icon:'image'},{id:'reframe',title:'智能裁剪',icon:'crop'},{id:'enhance',title:'画质增强',icon:'hd'},{id:'color',title:'调色',icon:'palette'},{id:'voice',title:'人声降噪',icon:'waveform'},{id:'tighten',title:'口播去停顿',icon:'gap'},{id:'key',title:'绿幕抠像',icon:'cutout'},{id:'platform',title:'平台版本',icon:'copy'},{id:'review',title:'成片检查',icon:'search'},{id:'gen:video',title:'AI 视频生成',icon:'play'},
    {id:'gen:image',title:'图片设计',icon:'wand'},{id:'gen:tts',title:'AI 配音',icon:'mic'},{id:'gen:music',title:'AI 配乐',icon:'music'},
  ]
  const FEATURES=[
    {id:'story',title:'AI 文字成片',desc:'一句话需求，自动出故事、分镜、画面和成片',art:'a',icon:'spark'},
    {id:'marketing',title:'营销成片',desc:'填产品和卖点，AI 写文案、配素材、配音出片',art:'b',icon:'megaphone'},
    {id:'slice',title:'AI 切片',desc:'长视频自动挑出能单独发布的高光',art:'c',icon:'scissors'},
    {id:'edit',title:'视频剪辑',desc:'多轨时间线手动剪，随时让 AI 帮忙改',art:'d',icon:'film'},
  ]
  const st={recent:null,current:''}
  /** 工具行两端：能往哪边滚，就在哪边淡出并显示箭头 */
  function tileEdges(row){
    const bar=row?.parentElement;if(!bar)return
    const max=row.scrollWidth-row.clientWidth-2
    // 阿拉伯语整行从右到左：scrollLeft 从 0 往负数走，取绝对值就是离行首多远
    const at=Math.abs(row.scrollLeft)
    bar.classList.toggle('can-prev',at>2)
    bar.classList.toggle('can-next',at<max)
  }
  start.addEventListener('scroll',ev=>{if(ev.target.classList?.contains('tp-tiles'))tileEdges(ev.target)},true)
  window.addEventListener('resize',()=>tileEdges(start.querySelector('.tp-tiles')))
  function renderStart(){
    const tile=c=>`<button type="button" class="tp-tile" data-tp="open" data-value="${c.id}"><span>${icon(c.icon,22)}</span><b>${t(c.title)}</b></button>`
    const feat=c=>`<button type="button" class="tp-feat art-${c.art}" data-tp="open" data-value="${c.id}"><span class="tp-feat-art" aria-hidden="true">${icon(c.icon,54)}</span><span class="tp-feat-text"><b>${t(c.title)}</b><small>${t(c.desc)}</small></span></button>`
    // 默认项目（没选项目时生成的作品）固定排第一
    const pinned=`<button type="button" class="tp-draft dw-draft" data-action="defaultProject" title="${t('默认项目')}"><span class="tp-draft-cover" aria-hidden="true" style="background-image:linear-gradient(180deg,#0004,#0008),url('/media/proj-4.webp')">${icon('folder',26)}<i class="dw-badge">${t('默认')}</i></span><b>${t('默认项目')}</b><small>${st.works==null?t('生成的作品都在这里'):plural(st.works,'{0} 个作品',st.works)}</small></button>`
    const recent=pinned+(st.recent||[]).slice(0,7).map(p=>`<button type="button" class="tp-draft ${p.id===st.current?'current':''}" data-action="openProject" data-value="${e(p.id)}" title="${e(p.name)}"><span class="tp-draft-cover" aria-hidden="true" style="${e(coverStyle(p))}">${e(p.name.slice(0,2))}</span><b>${e(p.name)}</b><small>${e(p.meta)}</small></button>`).join('')
    queueMicrotask(()=>tileEdges(start.querySelector('.tp-tiles')))
    start.innerHTML=o.header('start')+`<main class="tp-main tp-home">
      <button type="button" class="tp-banner" data-action="newProject"><span class="tp-banner-plus">${icon('plus',22)}</span><b>${t('开始创作')}</b><small>${t('写一句需求，从故事到成片')}</small></button>
      <div class="tp-tilebar"><button type="button" class="tp-tilenav prev" data-tp="tiles" data-value="-1" aria-label="${t(rtl(currentLanguage())?'向右滚动':'向左滚动')}">${icon('left',14)}</button><div class="tp-tiles" role="list">${TILES.map(tile).join('')}</div><button type="button" class="tp-tilenav next" data-tp="tiles" data-value="1" aria-label="${t(rtl(currentLanguage())?'向左滚动':'向右滚动')}">${icon('left',14)}</button></div>
      <h2 class="tp-sub">${t('常用流程')}</h2><div class="tp-feats">${FEATURES.map(feat).join('')}</div>
      <div class="tp-sub-row"><h2 class="tp-sub">${t('最近项目')}</h2><button type="button" class="tp-more" data-action="projects">${t('全部项目')} ${icon('right',14)}</button></div>
      ${st.recent===null?`<p class="tiny">${t('正在读取项目…')}</p>`:recent?`<div class="tp-drafts">${recent}</div>`:`<p class="tiny">${t('还没有项目，点上面的「开始创作」新建一个。')}</p>`}</main>`
  }
  async function loadRecent(){
    try{const r=await o.projects?.();st.recent=(r?.list||[]).sort((x,y)=>y.updated-x.updated);st.current=r?.current||''}catch{st.recent=[]}
    try{st.works=(await api('/api/works/list',{brief:true})).count}catch{st.works=null}
    if(o.pages.is('start'))renderStart()
  }

  // ── AI 切片 ──
  const sl={id:'',prompt:'',count:5,min:15,max:60,busy:'',error:'',brief:'',clips:[],on:[],exporting:false,folder:'',done:[],failed:[],url:'',stopAt:0,coverOpen:-1,coverEmbed:true,coverIntro:false,coverRun:0}
  const slItem=()=>lib.items.find(it=>it.id===sl.id)
  function renderSlice(){
    const it=slItem(),done=it?.analysis?.state==='done'
    const working=!!sl.busy||sl.exporting
    const video=slice.querySelector('video')
    const results=sl.clips.length?`<div class="tp-results"><div class="tp-head"><b>${t('AI 挑出 {0} 条',sl.clips.length)}</b><span class="tiny">${e(sl.brief)}</span></div>
        ${sl.clips.map((c,i)=>`<div class="tp-clip has-cover"><input type="checkbox" data-tp-clip="${i}" ${sl.on[i]?'checked':''} ${working?'disabled':''} aria-label="${t('选中')}">
          ${coverThumb(c,i)}
          <div><b>${e(c.title||t('切片 {0}',i+1))}</b><small>${e(c.reason)}</small></div><span class="mono tiny">${clock(c.start)}–${clock(c.start+c.seconds)} · ${c.seconds.toFixed(1)}s</span>
          <button type="button" class="soft" data-tp="playClip" data-value="${i}">${icon('play',14)} ${t('试看')}</button></div>${sl.coverOpen===i?coverStrip(c,i,working):''}`).join('')}
        <div class="tp-cover-opts"><label class="input-check"><input type="checkbox" id="slCoverEmbed" ${sl.coverEmbed?'checked':''} ${working?'disabled':''}>${t('封面嵌进视频文件（另存一张同名 JPG）')}</label><label class="input-check"><input type="checkbox" id="slCoverIntro" ${sl.coverIntro?'checked':''} ${working?'disabled':''}>${t('开头放 0.5 秒封面画面（平台默认取第一帧当封面）')}</label></div>
        <div class="tp-actions"><button type="button" class="primary" data-tp="exportClips" ${working||!sl.on.some(Boolean)?'disabled':''}>${icon('download',15)} ${t('导出选中的 {0} 条',sl.on.filter(Boolean).length)}</button>
          ${sl.done.length?`<button type="button" class="soft" data-tp="reveal">${icon('folder',15)} ${t('打开文件夹')}</button><span class="tiny">${o.work?t('已导出 {0} 条到：项目文件夹 / 成片 / {1}',sl.done.length,e(sl.folder)):t('已导出 {0} 条到：工作目录 / 分剪导出 / {1}',sl.done.length,e(sl.folder))}${sl.failed.length?' · '+t('{0} 条失败',sl.failed.length):''}</span>`:''}</div></div>`:''
    slice.innerHTML=o.header('start')+`<main class="tp-main">${head('AI 切片','长视频自动切成句子片段，AI 读完文字后挑出能单独发布的高光，勾选后一键导出。')}
      ${sl.busy?`<p class="busy"><i class="dot-loader"></i>${e(sl.busy)}</p>`:''}${sl.error?`<p class="error">${e(statusText(sl.error))}</p>`:''}
      <div class="tp-body">${picker(sl.id,working)}
        <section class="tp-center"><div class="tp-stage">${it?`<video class="tp-video" controls playsinline preload="metadata" data-cover="${e(it.id)}"></video>`:`<div class="tp-empty">${icon('film',30)}<p>${t('在左侧选一个视频')}</p></div>`}</div>${coverBar(it,working)}${results}</section>
        <aside class="tp-props"><div class="field"><label for="slPrompt">${t('想挑什么样的片段')}</label><textarea class="textarea" id="slPrompt" rows="4" maxlength="2000" placeholder="${t('例如：挑观点鲜明、能独立看懂的段落，适合发视频号。留空则由 AI 自己判断。')}" ${working?'disabled':''}>${e(sl.prompt)}</textarea></div>
          <div class="tp-row3"><label>${t('条数')}<input class="input" type="number" id="slCount" min="1" max="20" value="${sl.count}" ${working?'disabled':''}></label><label>${t('最短（秒）')}<input class="input" type="number" id="slMin" min="3" max="300" value="${sl.min}" ${working?'disabled':''}></label><label>${t('最长（秒）')}<input class="input" type="number" id="slMax" min="5" max="600" value="${sl.max}" ${working?'disabled':''}></label></div>
          ${it&&!done?`<p class="tiny">${t(it.analysis?.state==='running'?'这个视频正在做 AI 分析，分析完才能切片。':'这个视频还没做 AI 分析。')}</p>${it.analysis?.state==='running'?'':`<button type="button" class="soft tp-wide" data-tp="analyze">${icon('wand',15)} ${t('开始 AI 分析')}</button>`}`:''}
          ${done&&it.analysis.asr!=='ok'?`<p class="tiny">${t('这个视频没有识别到语音文字，AI 只能按镜头和时长判断，效果有限。')}</p>`:''}
          <button type="button" class="primary tp-wide" data-tp="slice" ${!done||working?'disabled':''}>${icon('scissors',15)} ${t(sl.clips.length?'重新挑选':'AI 挑高光')}</button></aside></div></main>`
    const slot=slice.querySelector('.tp-video')
    if(slot&&video&&video.dataset.id===sl.id)slot.replaceWith(video)
    else if(slot&&it)void mediaUrl(it.id).then(u=>{slot.dataset.id=it.id;slot.src=u}).catch(err=>{sl.error=err.message;renderSlice()})
    paintCovers(slice,findItem)
    remember('slice')
  }
  /** 切片卡片左边的封面：点开换帧 */
  function coverThumb(c,i){
    const cur=c.covers?.find(x=>x.t===c.cover)
    if(!c.covers)return `<span class="tp-cover loading" title="${e(c.coverError||t('正在按内容选封面…'))}">${c.coverError?icon('image',16):'<i class="dot-loader"></i>'}</span>`
    return `<button type="button" class="tp-cover ${sl.coverOpen===i?'on':''}" data-tp="coverOpen" data-value="${i}" title="${e(t('点击更换封面')+(c.coverReason?' · '+c.coverReason:''))}">${cur?`<img src="${cur.img}" alt="">`:icon('image',16)}<i>${c.coverBy==='ai'?t('AI 封面'):c.coverBy==='manual'?t('自选'):t('自动')}</i></button>`
  }
  function coverStrip(c,i,working){
    return `<div class="tp-cover-strip" role="group" aria-label="${t('选封面')}"><span class="tiny">${t('选一帧做封面')}${c.coverReason?` · ${c.coverBy==='ai'?t('AI：'):''}${e(c.coverReason)}`:''}</span>
      <div class="tp-cover-cands">${c.covers.map((x,j)=>`<button type="button" class="${x.t===c.cover?'on':''}" data-tp="coverSet" data-value="${i}:${j}" ${working?'disabled':''} title="${clock(x.t)}"><img src="${x.img}" alt=""><small class="mono">${clock(x.t)}</small></button>`).join('')}
      <button type="button" class="tp-cover-here" data-tp="coverHere" data-value="${i}" ${working?'disabled':''} title="${t('先在上面的播放器里停到想要的画面')}">${icon('image',16)}<small>${t('用播放器当前画面')}</small></button></div></div>`
  }
  /** 这一条的语音文字（给 AI 选封面参考） */
  function clipText(it,c){
    return (it.analysis?.segments||[]).filter(g=>g.end>c.start&&g.start<c.start+c.seconds).map(g=>g.text||'').join('').slice(0,600)
  }
  /** 没有能看图的模型时，按内容挑：候选帧那一刻说的话和这一条标题重合得越多越好（中文按双字词比），再和画质合起来打分 */
  function contentPick(it,c,cands,best){
    const grams=x=>{const z=String(x||'').replace(/[\s，。！？、；：“”‘’（）,.!?;:'"()]/g,'');const out=new Set();for(let i=0;i<z.length-1;i++)out.add(z.slice(i,i+2));return out}
    const want=grams(c.title)
    if(!want.size)return best
    const segs=it.analysis?.segments||[]
    const rel=cands.map(x=>{const g=segs.find(s=>x.t>=s.start&&x.t<s.end);if(!g?.text)return 0;const have=grams(g.text);let hit=0;for(const w of want)if(have.has(w))hit++;return hit/want.size})
    if(!rel.some(Boolean))return best
    const top=Math.max(...cands.map(x=>x.score))||1
    return cands.reduce((b,x,i,a)=>{const v=0.6*x.score/top+0.4*rel[i],bv=0.6*a[b].score/top+0.4*rel[b];return v>bv?i:b},0)
  }
  /** 逐条取候选帧 → 先按画质挑一帧，再请 AI 看拼图按内容挑；AI 不可用时保留画质最好的那帧 */
  async function autoCovers(){
    const run=++sl.coverRun,it=slItem()
    if(!it)return
    for(const c of sl.clips){
      if(run!==sl.coverRun)return
      try{
        const r=await api('/api/media/cover-candidates',{id:it.id,start:c.start,seconds:c.seconds})
        if(run!==sl.coverRun)return
        const pick=contentPick(it,c,r.candidates,r.best)
        c.covers=r.candidates;c.cover=r.candidates[pick].t;c.coverBy='auto';c.coverReason=pick===r.best?t('画面最清晰'):t('画面清晰，且这时说的话最贴标题');renderSlice()
        if(r.sheet){
          try{
            const p=await api('/api/ai/cover-pick',{sheet:r.sheet,count:r.candidates.length,title:c.title||'',text:clipText(it,c),apiKey:o.apiKey?.()||''})
            if(run!==sl.coverRun)return
            if(c.coverBy==='auto'&&r.candidates[p.pick-1]){c.cover=r.candidates[p.pick-1].t;c.coverBy='ai';c.coverReason=p.reason;renderSlice()}
          }catch{/* 模型看不了图或不可用：保留按画质和台词挑的那帧 */}
        }
      }catch(err){c.coverError=err.message;renderSlice()}
    }
  }
  function readSlice(){
    const v=id=>slice.querySelector('#'+id)
    if(!v('slPrompt'))return
    sl.prompt=v('slPrompt').value.slice(0,2000)
    if(v('slCoverEmbed')){sl.coverEmbed=v('slCoverEmbed').checked;sl.coverIntro=v('slCoverIntro').checked}
    sl.count=Math.max(1,Math.min(20,Math.floor(Number(v('slCount').value)||5)))
    sl.min=Math.max(3,Math.min(300,Number(v('slMin').value)||15))
    sl.max=Math.max(sl.min+2,Math.min(600,Number(v('slMax').value)||60))
  }
  async function runSlice(){
    readSlice()
    const it=slItem()
    if(!it)return
    sl.busy=t('AI 正在读这段视频的文字、挑高光…');sl.error='';sl.clips=[];sl.on=[];sl.done=[];sl.failed=[];renderSlice()
    try{
      const r=await api('/api/ai/highlights',{prompt:sl.prompt,count:sl.count,minLen:sl.min,maxLen:sl.max,apiKey:o.apiKey?.()||'',
        materials:[{id:it.id,name:it.name,seconds:it.seconds,asr:it.analysis.asr,segments:it.analysis.segments}]})
      sl.clips=r.clips;sl.on=r.clips.map(()=>true);sl.brief=r.brief;sl.coverOpen=-1
    }catch(err){sl.error=err.message}
    sl.busy='';renderSlice()
    if(sl.clips.length)void autoCovers()
  }
  async function exportSlice(){
    const it=slItem()
    if(!it)return
    const d=new Date()
    sl.exporting=true;sl.busy=t('正在导出切片，请稍候…');sl.error='';renderSlice()
    try{
      readSlice()
      const clips=sl.clips.filter((_,i)=>sl.on[i]).map(c=>({start:c.start,seconds:c.seconds,name:c.title,...(Number.isFinite(c.cover)?{cover:c.cover}:{})}))
      const r=await api(withProject('/api/media/export-clips',o.work?.project()),{id:it.id,clips,coverEmbed:sl.coverEmbed,coverIntro:sl.coverIntro,folder:t('切片')+'-'+it.name.replace(/\.[a-z0-9]+$/i,'').slice(0,30)+'-'+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())})
      sl.folder=r.folder;sl.done=r.done;sl.failed=r.failed
      if(!r.done.length)sl.error=t('没有导出成功，请重试。')
    }catch(err){sl.error=err.message}
    sl.exporting=false;sl.busy='';renderSlice()
  }

  // ── 智能裁剪 / 画质增强 ──
  const tl={tool:'reframe',id:'',ratio:'9:16',mode:'blur',focus:50,scale:2,sharpen:'normal',denoise:true,level:'normal',loudness:true,target:'short',brightness:0,contrast:1,saturation:1,temperature:6500,deflicker:false,minPause:'0.6',room:'normal',pad:'0.15',fillers:false,lut:'',luts:null,lutBusy:false,busy:false,error:'',made:'',platforms:['douyin'],presets:null,madeList:[],rplat:'',review:null,kcolor:'green',kcustom:'#00ff00',ksim:'0.12',kbg:'#ffffff',kmode:'color',kai:'color',kfmt:null,matte:null,follow:false,step:'',need:'',trackNote:'',trackCtrl:null}
  const TOOL_TEXT={key:['绿幕抠像','绿幕或蓝幕拍的视频按颜色抠掉背景，换成纯色底；普通背景的人像视频用「AI 抠像」，可换纯色、虚化原背景或导出透明视频。原素材不动，结果另存为新素材。'],platform:['平台版本','一条视频按抖音、视频号、小红书、B站、快手的画面比例、分辨率和响度各出一版。原素材不动，每个平台另存为一条新素材。'],review:['成片检查','发布前查一遍：黑场、画面定格、长静音、响度和峰值；选了平台还会对照比例、分辨率和时长。只检查，不改视频。'],tighten:['口播去停顿','找出说话之间的长停顿并剪短，两头留一点气口，画面和声音一起剪，口播更紧凑。原素材不动，结果另存为新素材。'],reframe:['智能裁剪','把视频改成别的画面比例，适合横屏素材发竖屏平台。原素材不动，结果另存为新素材。'],enhance:['画质增强','放大、降噪、锐化。原素材不动，结果另存为新素材。'],voice:['人声降噪','去掉底噪、电流声和低频嗡嗡声，并把音量统一到平台常用响度。画面不动，结果另存为新素材。'],color:['调色','调亮度、对比度、饱和度和色温，可去掉灯光频闪。原素材不动，结果另存为新素材。']}
  const tlItem=()=>lib.items.find(it=>it.id===tl.id)
  // 平台规格从本机服务读（和服务端 PLATFORM_PRESETS 同一份）
  async function loadPresets(){try{tl.presets=(await api('/api/media/platforms')).presets||{}}catch{tl.presets={}}}
  const at=s=>clock(s)+'.'+Math.floor((s%1)*10)
  const LEVELS=[['error','必须处理','close'],['warn','建议处理','info'],['info','提示','eye']]
  /** 平台版本：所选平台的超时长提醒 */
  function platformNotes(it){
    const P=tl.presets||{},out=[]
    for(const k of tl.platforms){const p=P[k];if(!p)continue
      if(it&&p.maxSeconds&&it.seconds>p.maxSeconds)out.push(t('超过{0}建议时长 {1} 分钟',p.name,Math.round(p.maxSeconds/6)/10))
      if(p.note)out.push(t(p.note))}
    return out
  }
  /** 平台版本的结果：每个平台一条 */
  function platformBox(){
    const rows=tl.madeList.map(id=>lib.items.find(x=>x.id===id)).filter(Boolean)
    if(!rows.length)return ''
    const running=rows.some(x=>x.job?.state==='running')
    return `<div class="tp-results"><div class="tp-head"><b>${running?t('正在处理…'):t('已另存为 {0} 条新素材',rows.filter(x=>x.job?.state==='done').length)}</b><span class="tiny">${t('几个平台依次处理，做完会出现在素材库里')}</span></div>
      <div class="tp-pv-list">${rows.map(x=>`<div class="tp-pv"><span class="tp-pv-name" title="${e(x.name)}">${e(x.name)}</span>
        ${x.job?.state==='running'?`<i class="tp-tag run"><i class="dot-loader"></i>${t('处理中')}</i>`:x.job?.state==='failed'?`<i class="tp-tag bad">${t('处理失败')}</i>`:`<span class="tiny mono">${x.width}×${x.height} · ${clock(x.seconds)}</span><button type="button" class="soft" data-tp="pick" data-value="${e(x.id)}">${icon('play',14)} ${t('查看')}</button>`}</div>`).join('')}</div>
      ${running?'':`<div class="tp-actions"><button type="button" class="soft" data-tp="toBatch">${icon('film',14)} ${t('去剪辑')}</button></div>`}</div>`
  }
  /** 成片检查的结果：按严重程度分组；有时间点的可以点，预览跳过去 */
  function reviewBox(){
    const r=tl.review
    if(!r)return ''
    const s=r.stats||{},f=r.findings||[]
    const issues=f.filter(x=>x.level!=='info')
    const statLine=[s.loudness!=null?t('响度 {0} LUFS',s.loudness):'',s.truePeak!=null?t('真峰值 {0} dBTP',s.truePeak):'',clock(s.seconds),`${s.width}×${s.height}`].filter(Boolean).join(' · ')
    const item=x=>{
      const time=x.start!=null?`<span class="mono tiny">${at(x.start)}${x.end!=null?'–'+at(x.end):''}</span>`:''
      const inner=`<span class="tp-find-icon">${icon(LEVELS.find(l=>l[0]===x.level)?.[2]||'info',15)}</span><span class="tp-find-text"><b>${t(x.label)}</b><small>${e(x.detail)}</small></span>${time}`
      return x.start!=null?`<button type="button" class="tp-find lv-${e(x.level)}" data-tp="seek" data-value="${Number(x.start)}" title="${t('跳到这里')}">${inner}</button>`:`<div class="tp-find lv-${e(x.level)}">${inner}</div>`
    }
    const groups=LEVELS.map(([lv,title])=>{const xs=f.filter(x=>x.level===lv);return xs.length?`<div class="tp-find-group"><h3 class="lv-${lv}">${t(title)} <span class="tiny">${xs.length}</span></h3>${xs.map(item).join('')}</div>`:''}).join('')
    const toPlat=f.some(x=>x.kind==='ratio'||x.kind==='resolution'),toVoice=f.some(x=>['loud-low','loud-high','peak'].includes(x.kind))
    return `<div class="tp-results tp-review"><div class="tp-head"><b>${t('检查结果')}</b><span class="tiny">${e(statLine)}</span></div>
      ${issues.length?'':`<div class="tp-review-ok">${icon('check',20)}<div><b>${t('没有发现问题')}</b><small>${t('黑场、定格、静音、响度、分辨率等各项检查都通过了{0}。',r.platform&&tl.presets?.[r.platform]?t('，也符合{0}的规格',tl.presets[r.platform].name):'')}</small></div></div>`}
      ${groups}
      ${toPlat||toVoice?`<div class="tp-actions">${toPlat?`<button type="button" class="soft" data-tp="toPlatform">${icon('copy',14)} ${t('用「平台版本」转一版')}</button>`:''}${toVoice?`<button type="button" class="soft" data-tp="open" data-value="voice">${icon('waveform',14)} ${t('用「人声降噪」统一响度')}</button>`:''}</div>`:''}</div>`
  }
  function renderTool(){
    const it=tlItem(),re=tl.tool==='reframe'
    const made=lib.items.find(x=>x.id===tl.made)
    const video=tool.querySelector('video')
    const choice=(key,value,label)=>`<button type="button" class="choice ${String(tl[key])===String(value)?'selected':''}" data-tp="set" data-key="${key}" data-value="${value}" aria-pressed="${String(tl[key])===String(value)}" ${tl.busy?'disabled':''}><b>${t(label)}</b></button>`
    const P=tl.presets
    const plats=()=>P?Object.entries(P):[]
    const forms={platform:()=>`<div class="field"><div class="fieldhead"><span>${t('发到哪些平台')}</span><span class="tiny">${t('可多选')}</span></div>
        ${P?`<div class="tp-choices col">${plats().map(([k,p])=>`<button type="button" class="choice tp-plat ${tl.platforms.includes(k)?'selected':''}" data-tp="plat" data-value="${e(k)}" aria-pressed="${tl.platforms.includes(k)}" ${tl.busy?'disabled':''}><b>${e(t(p.name))}</b><small class="mono">${e(p.ratio)} · ${p.width}×${p.height}</small></button>`).join('')}</div>`:`<p class="tiny">${t('正在读取平台规格…')}</p>`}</div>
        <div class="field"><div class="fieldhead"><span>${t('比例不一样时')}</span></div><div class="tp-choices col">${choice('mode','blur','模糊背景（画面完整）')}${choice('mode','fill','裁满（会裁掉两边）')}${choice('mode','pad','黑边')}</div></div>
        ${tl.mode==='fill'?`<div class="field"><label for="tlFocus">${t('保留画面的哪一侧')}</label><input type="range" id="tlFocus" min="0" max="100" step="5" value="${tl.focus}" ${tl.busy?'disabled':''}><div class="tp-range"><span>${t('左')}</span><span>${t('中')}</span><span>${t('右')}</span></div></div>`:''}
        ${platformNotes(it).map(n=>`<p class="tp-warn">${icon('info',14)} ${e(n)}</p>`).join('')}
        <p class="tiny">${t('统一成 30 帧；有声音的会把响度统一到 −14 LUFS（峰值 −1.5 dBTP）。时长只做提醒，不会剪短。')}</p>`,
      review:()=>`<div class="field"><div class="fieldhead"><span>${t('准备发到哪个平台（可选）')}</span></div>
        <div class="tp-choices">${choice('rplat','','不指定')}${plats().map(([k,p])=>choice('rplat',k,p.name)).join('')}</div></div>
        <p class="tiny">${t('会检查：黑场和开头黑屏、画面定格、长静音和开头静音、整体响度和峰值、分辨率；选了平台再对照它的比例、分辨率和建议时长。')}</p>
        <p class="tiny">${t('只读取视频，不会改动；视频越长检查越久。')}</p>`,
      reframe:()=>`<div class="field"><div class="fieldhead"><span>${t('目标比例')}</span></div><div class="tp-choices">${['9:16','1:1','16:9','4:5','3:4'].map(r=>choice('ratio',r,r)).join('')}</div></div>
        <div class="field"><div class="fieldhead"><span>${t('多出来的地方怎么处理')}</span></div><div class="tp-choices col">${choice('mode','blur','模糊背景垫底（画面完整）')}${choice('mode','fill','裁满（会裁掉两边）')}${choice('mode','pad','加黑边')}</div></div>
        ${tl.mode==='fill'?`<div class="field"><div class="fieldhead"><span>${t('裁剪框位置')}</span></div><div class="tp-choices">${choice('follow','false','固定位置')}${choice('follow','true','跟随人脸')}</div></div>
          ${tl.follow?`<p class="tiny">${t('先找出每一帧里的人脸，裁剪框跟着主要人物左右移动：小幅晃动不跟，换镜头时直接切到新位置，没人脸时停在原处。用本地模型还是在线识别，在「模型配置 → 特殊模型」里设置。')}</p>
            ${tl.need?needModel({},{feature:'face',message:tl.need}):''}
            ${tl.mode==='fill'&&!followUseful()?`<p class="tp-warn">${icon('info',14)} ${t('这个比例是上下裁剪，跟随人脸只在左右裁剪时起作用。')}</p>`:''}`
          :`<div class="field"><label for="tlFocus">${t('保留画面的哪一侧')}</label><input type="range" id="tlFocus" min="0" max="100" step="5" value="${tl.focus}" ${tl.busy?'disabled':''}><div class="tp-range"><span>${t('左')}</span><span>${t('中')}</span><span>${t('右')}</span></div></div>`}`:''}
        ${tl.mode==='fill'?'':`<p class="tiny">${t('裁满时可以选「跟随人脸」，裁剪框跟着人走；只想画面完整就用「模糊背景垫底」。')}</p>`}`,
      enhance:()=>`<div class="field"><div class="fieldhead"><span>${t('尺寸')}</span></div><div class="tp-choices">${choice('scale',2,'放大 2 倍')}${choice('scale',1,'保持原尺寸')}</div></div>
        <div class="field"><div class="fieldhead"><span>${t('锐化')}</span></div><div class="tp-choices">${choice('sharpen','normal','标准')}${choice('sharpen','strong','更强')}</div></div>
        <label class="input-check"><input type="checkbox" id="tlDenoise" ${tl.denoise?'checked':''} ${tl.busy?'disabled':''}>${t('先降噪')}</label>
        <p class="tiny">${t('这是传统的放大、降噪、锐化，能让画面更清楚一些，但不是 AI 超分，补不出原本没有的细节。最长边不超过 3840。')}</p>`,
      tighten:()=>`<div class="field"><div class="fieldhead"><span>${t('多长的停顿要剪')}</span></div><div class="tp-choices">${choice('minPause','0.4','0.4 秒以上')}${choice('minPause','0.6','0.6 秒以上')}${choice('minPause','1','1 秒以上')}</div></div>
        <div class="field"><div class="fieldhead"><span>${t('录音环境')}</span></div><div class="tp-choices">${choice('room','quiet','安静')}${choice('room','normal','一般')}${choice('room','noisy','有底噪')}</div></div>
        <div class="field"><div class="fieldhead"><span>${t('停顿两头保留')}</span></div><div class="tp-choices">${choice('pad','0.08','紧凑')}${choice('pad','0.15','自然')}${choice('pad','0.25','从容')}</div></div>
        <label class="input-check"><input type="checkbox" id="tlFillers" ${tl.fillers?'checked':''} ${tl.busy?'disabled':''}>${t('同时去掉口癖（嗯、啊、那个…）')}</label>
        <p class="tiny">${tl.fillers?t('用本机语音转写把说话里前后有小停顿的短音逐个听一遍，整块都是「嗯、啊、呃、那个、就是、然后、这个」才剪。和前后的字连着说、中间没停顿的口癖分不出来，不会剪；视频越长越久。'):t('只剪没有声音的停顿。')}</p>`,
      key:()=>{
        // 抠像方式：绿幕 / 纯色背景按颜色抠（ffmpeg chromakey）；AI 抠像用本机人像抠图模型逐帧算蒙版（matting.mjs），再由 ffmpeg 合成
        const ai=tl.kmode==='ai'
        const mode=`<div class="field"><div class="fieldhead"><span>${t('抠像方式')}</span></div><div class="tp-choices col">${choice('kmode','color','绿幕 / 纯色背景')}${choice('kmode','ai','AI 抠像（普通背景，人像）')}</div></div>`
        if(!ai)return mode+`<div class="field"><div class="fieldhead"><span>${t('幕布颜色')}</span></div><div class="tp-choices">${[['green','绿幕'],['blue','蓝幕'],['custom','自选颜色']].map(([v,l])=>`<button type="button" class="choice ${tl.kcolor===v?'selected':''}" data-tp="set" data-key="kcolor" data-value="${v}" aria-pressed="${tl.kcolor===v}" ${tl.busy?'disabled':''}><b>${t(l)}</b></button>`).join('')}</div>
          ${tl.kcolor==='custom'?`<label class="tp-colorpick">${t('幕布颜色')} <input type="color" id="tlKeyCustom" value="${e(tl.kcustom)}" ${tl.busy?'disabled':''}></label>`:''}</div>
        <div class="field"><div class="fieldhead"><span>${t('抠多少')}</span></div><div class="tp-choices">${choice('ksim','0.08','保守')}${choice('ksim','0.12','标准')}${choice('ksim','0.2','多抠一些')}</div></div>
        <div class="field"><label class="tp-colorpick">${t('换成的背景色')} <input type="color" id="tlKeyBg" value="${e(tl.kbg)}" ${tl.busy?'disabled':''}></label></div>
        <p class="tiny">${t('人物边缘还有绿边就选「多抠一些」；衣服被抠出洞就选「保守」。这是按颜色抠：普通背景（非纯色幕布）抠不干净，请改用「AI 抠像」。')}</p>`
        // 透明背景能导出哪些格式要看本机 ffmpeg，第一次进来读一次
        if(tl.kfmt===null){tl.kfmt=false;void api('/api/media/key-formats').then(r=>{tl.kfmt=r},()=>{tl.kfmt={}}).then(()=>{if(o.pages.is('tool')&&tl.tool==='key')renderTool()})}
        const F=tl.kfmt||{}
        const bg=(v,l,d,off)=>`<button type="button" class="choice tall ${tl.kai===v?'selected':''}" data-tp="set" data-key="kai" data-value="${v}" aria-pressed="${tl.kai===v}" ${tl.busy||off?'disabled':''}><b>${t(l)}</b><small>${t(d)}</small></button>`
        return mode+`<div class="field"><div class="fieldhead"><span>${t('换成什么背景')}</span></div><div class="tp-choices col">${bg('color','纯色','MP4')}${bg('blur','原画面虚化','MP4 · 人物清楚，背景模糊')}${bg('webm','透明背景（WebM · VP9）',F.webm===false?'本机 ffmpeg 不支持 VP9，不能导出':'带透明通道，浏览器和多数剪辑软件能用',F.webm===false)}${bg('mov','透明背景（MOV · ProRes 4444）',F.mov===false?'本机 ffmpeg 不支持 ProRes，不能导出':'剪辑软件常用；文件很大，页面里不能预览',F.mov===false)}</div></div>
          ${tl.kai==='color'?`<div class="field"><label class="tp-colorpick">${t('换成的背景色')} <input type="color" id="tlKeyBg" value="${e(tl.kbg)}" ${tl.busy?'disabled':''}></label></div>`:''}
          ${tl.need?needModel({},{feature:'matting',message:tl.need}):''}
          ${tl.matte&&tl.matte.item===tl.id?`<p class="tiny">${t('这个素材已经算过抠像蒙版，换个背景再处理会直接用，不用重新算。')}</p>`:''}
          <p class="tiny">${t('不需要绿幕：用本机的人像抠图模型（MODNet，在「模型配置 → 特殊模型」下载）逐帧找出人物，画面不出本机。适合人物清楚的画面；发丝、半透明的东西、手里拿的物品可能抠不干净。逐帧计算比较慢：每帧约 0.5–1 秒，1 秒视频大约要半分钟，最长 3 分钟。')}</p>`
      },
      voice:()=>`<div class="field"><div class="fieldhead"><span>${t('降噪强度')}</span></div><div class="tp-choices">${choice('level','light','轻')}${choice('level','normal','标准')}${choice('level','strong','强')}</div></div>
        <label class="input-check"><input type="checkbox" id="tlLoud" ${tl.loudness?'checked':''} ${tl.busy?'disabled':''}>${t('统一响度')}</label>
        ${tl.loudness?`<div class="tp-choices col">${choice('target','short','短视频平台（-14 LUFS）')}${choice('target','broadcast','电视广播（-23 LUFS）')}</div>`:''}
        <p class="tiny">${t('降噪太强会让人声发闷，先用「标准」。没有声音的素材不能处理。')}</p>`,
      color:()=>`<div class="field"><label for="tl_brightness">${t('亮度')} <span class="tiny mono">${tl.brightness}</span></label><input type="range" id="tl_brightness" data-tl-num="brightness" min="-0.3" max="0.3" step="0.02" value="${tl.brightness}" ${tl.busy?'disabled':''}><div class="tp-range"><span>${t('暗')}</span><span>${t('亮')}</span></div></div><div class="field"><label for="tl_contrast">${t('对比度')} <span class="tiny mono">${tl.contrast}</span></label><input type="range" id="tl_contrast" data-tl-num="contrast" min="0.5" max="1.8" step="0.05" value="${tl.contrast}" ${tl.busy?'disabled':''}><div class="tp-range"><span>${t('低')}</span><span>${t('高')}</span></div></div><div class="field"><label for="tl_saturation">${t('饱和度')} <span class="tiny mono">${tl.saturation}</span></label><input type="range" id="tl_saturation" data-tl-num="saturation" min="0" max="2" step="0.05" value="${tl.saturation}" ${tl.busy?'disabled':''}><div class="tp-range"><span>${t('黑白')}</span><span>${t('浓')}</span></div></div><div class="field"><label for="tl_temperature">${t('色温')} <span class="tiny mono">${tl.temperature}</span></label><input type="range" id="tl_temperature" data-tl-num="temperature" min="3000" max="10000" step="100" value="${tl.temperature}" ${tl.busy?'disabled':''}><div class="tp-range"><span>${t('暖')}</span><span>${t('冷')}</span></div></div>
        <div class="field"><label for="tlLut">${t('LUT 调色预设（可选）')}</label><div class="tp-lut"><select class="input" id="tlLut" ${tl.busy?'disabled':''}><option value="">${t('不用 LUT')}</option>${(tl.luts||[]).map(x=>`<option value="${e(x.id)}" ${x.id===tl.lut?'selected':''}>${e(x.name)}（${x.size}³）</option>`).join('')}</select>
          <button type="button" class="soft" data-tp="lutImport" ${tl.busy||tl.lutBusy?'disabled':''}>${tl.lutBusy?'<i class="dot-loader"></i>':icon('upload',14)} ${t('导入 .cube')}</button>${tl.lut?`<button type="button" class="soft" data-tp="lutDelete" ${tl.busy?'disabled':''}>${icon('trash',14)}</button>`:''}<input type="file" id="tlLutFile" accept=".cube" hidden></div>
          <p class="tiny">${t('先套 LUT，再按上面的滑块微调。支持达芬奇、Premiere 等导出的 3D LUT（.cube）。LUT 效果不在预览里显示。')}</p></div>
        <label class="input-check"><input type="checkbox" id="tlFlicker" ${tl.deflicker?'checked':''} ${tl.busy?'disabled':''}>${t('去频闪（室内灯光闪烁）')}</label>
        <p class="tiny">${t('预览按当前参数近似显示，处理后以成品为准。')}</p>`}
    const form=forms[tl.tool]()
    const result=tl.tool==='review'?reviewBox():tl.tool==='platform'?platformBox():made?`<div class="tp-results"><div class="tp-head"><b>${made.job?.state==='running'?t('正在处理…'):made.job?.state==='failed'?t('处理失败'):t('已另存为新素材')}</b><span class="tiny">${e(made.name)}</span></div>
        ${tl.trackNote&&(made.tool==='reframe'||made.tool==='key')?`<p class="tiny">${e(tl.trackNote)}</p>`:''}
        ${made.tool==='tighten'&&made.fillers&&made.job?.state==='done'?`<p class="tiny">${made.fillers.count?t('去掉 {0} 处口癖，共 {1} 秒（连同前后的小停顿）。下面是原视频里剪掉的位置：',made.fillers.count,made.fillers.seconds):t('没有找到能单独剪掉的口癖，只去了停顿。')}${made.fillers.skipped?' '+t('素材较长，还有 {0} 小段没来得及听，没有剪。',made.fillers.skipped):''}</p>${made.fillers.removed?.length?`<ol class="tiny" style="max-height:140px;overflow:auto;margin:0 0 8px;padding-left:20px">${made.fillers.removed.map(x=>`<li><span class="mono">${clock(x.start)}.${Math.floor(x.start*10)%10}</span> ${e(x.text)}</li>`).join('')}</ol>`:''}`:''}
        ${made.job?.state==='running'?`<p class="busy"><i class="dot-loader"></i>${made.job.step?e(made.job.step)+' · ':''}${t('视频越长越久，可以先去做别的，处理完会出现在素材库里。')}</p>`:made.job?.state==='failed'?`<p class="error">${e(statusText(made.job.error)||'')}</p>`:
          `<div class="tp-actions"><button type="button" class="soft" data-tp="pick" data-value="${e(made.id)}">${icon('play',14)} ${t('查看结果')}</button><button type="button" class="soft" data-tp="toBatch">${icon('film',14)} ${t('去剪辑')}</button><span class="tiny">${made.width}×${made.height} · ${clock(made.seconds)}</span></div>`}</div>`:''
    tool.innerHTML=o.header('start')+`<main class="tp-main">${head(TOOL_TEXT[tl.tool][0],TOOL_TEXT[tl.tool][1])}
      ${tl.error?`<p class="error">${e(statusText(tl.error))}</p>`:''}
      <div class="tp-body">${picker(tl.id,tl.busy)}
        <section class="tp-center"><div class="tp-stage">${it?`<video class="tp-video" controls playsinline preload="metadata" data-cover="${e(it.id)}"></video>`:`<div class="tp-empty">${icon('film',30)}<p>${t('在左侧选一个视频')}</p></div>`}</div>${coverBar(it,tl.busy)}${result}</section>
        <aside class="tp-props">${form}${tl.tool==='review'?`<button type="button" class="primary tp-wide" data-tp="derive" ${!it||tl.busy?'disabled':''}>${tl.busy?'<i class="dot-loader"></i> '+t('正在检查…'):icon('search',15)+' '+t('开始检查')}</button>`
          :tl.step?`<p class="busy"><i class="dot-loader"></i>${e(tl.step)}</p><button type="button" class="soft tp-wide" data-tp="stopTrack">${t(tl.tool==='key'?'停止':'停止识别')}</button>`
          :`<button type="button" class="primary tp-wide" data-tp="derive" ${!it||tl.busy||(tl.tool==='platform'&&!tl.platforms.length)?'disabled':''}>${icon('wand',15)} ${t(tl.tool==='platform'?'生成 {0} 个平台版本':'开始处理',tl.platforms.length)}</button>`}</aside></div></main>`
    const slot=tool.querySelector('.tp-video')
    if(slot&&video&&video.dataset.id===tl.id)slot.replaceWith(video)
    else if(slot&&it)void mediaUrl(it.id).then(u=>{slot.dataset.id=it.id;slot.src=u}).catch(err=>{tl.error=err.message;renderTool()})
    paintCovers(tool,findItem)
    queueMicrotask(colorPreview)
    remember('tool')
  }
  async function runTool(){
    const it=tlItem()
    if(!it)return
    tl.busy=true;tl.error='';if(tl.tool==='review')tl.review=null;renderTool()
    try{
      if(tl.tool==='review'){tl.review=await api('/api/media/review',{id:it.id,...(tl.rplat?{platform:tl.rplat}:{})});tl.busy=false;renderTool();return}
      if(tl.tool==='platform'){
        const r=await api('/api/media/platform',{id:it.id,platforms:tl.platforms,mode:tl.mode,focusX:tl.focus/100})
        tl.madeList=r.items.map(x=>x.id);await loadLib();tl.busy=false;renderTool();return
      }
      const track=tl.tool==='reframe'&&tl.mode==='fill'&&tl.follow&&followUseful()?await followTrack(it):null
      if(tl.tool==='reframe'&&tl.mode==='fill'&&tl.follow&&followUseful()&&!track){tl.busy=false;renderTool();return}
      const ai=tl.tool==='key'&&tl.kmode==='ai'
      const matte=ai?await aiMatte(it):null
      if(ai&&!matte){tl.busy=false;tl.step='';tl.trackCtrl=null;renderTool();return}
      const options={key:ai?{mode:'ai',matte,background:tl.kai,color:tl.kbg}:{color:tl.kcolor,custom:tl.kcustom,similarity:Number(tl.ksim),background:tl.kbg},tighten:{minPause:Number(tl.minPause),room:tl.room,pad:Number(tl.pad),fillers:tl.fillers},reframe:{ratio:tl.ratio,mode:tl.mode,focusX:tl.focus/100,...(track?{track}:{})},enhance:{scale:tl.scale,sharpen:tl.sharpen,denoise:tl.denoise},voice:{level:tl.level,loudness:tl.loudness,target:tl.target},color:{brightness:tl.brightness,contrast:tl.contrast,saturation:tl.saturation,temperature:tl.temperature,deflicker:tl.deflicker,...(tl.lut?{lut:tl.lut}:{})}}[tl.tool]
      const r=await api('/api/media/derive',{id:it.id,tool:tl.tool,options})
      tl.made=r.item.id
      await loadLib()
    }catch(err){if(!err.aborted)tl.error=err.message;if(/重新抠像/.test(err.message))tl.matte=null}
    tl.busy=false;tl.step='';tl.trackCtrl=null;renderTool()
  }
  /** AI 抠像：要本机人像抠图模型；逐帧算蒙版并上传，返回蒙版编号（同一素材算过就直接用）；模型没装时显示引导，返回 null */
  async function aiMatte(it){
    tl.need='';tl.trackNote=''
    if(tl.matte?.item===it.id){tl.trackNote=t('沿用这个素材上次算好的抠像蒙版。');return tl.matte.id}
    let state
    try{state=await modelsState(true)}catch(err){tl.error=err.message;return null}
    if(featureMode(state,'matting')!=='local'){tl.need=featureWhy(state,'matting');return null}
    const ctrl=new AbortController();tl.trackCtrl=ctrl
    const show=s=>{tl.step=s;const b=tool.querySelector('.tp-props .busy');if(b)b.lastChild.textContent=s}
    tl.step=t('正在加载人像抠图模型…');renderTool()
    const url=await mediaUrl(it.id)
    const r=await localMatte({url,item:it,signal:ctrl.signal,onProgress:(n,m)=>show(t('正在抠像 {0} / {1} 帧',n,m))})
    show(t('正在上传抠像蒙版…'))
    const id=await uploadMatte(it.id,r,ctrl.signal)
    tl.matte={item:it.id,id}
    tl.trackNote=t('AI 抠像：本地模型逐帧处理了 {0} 帧（每秒 {1} 帧，蒙版 {2}×{3}），用时 {4} 秒。',r.frames,Math.round(r.fps*100)/100,r.width,r.height,Math.round(r.ms/1000))
    show(t('正在合成…'))
    return id
  }
  /** 目标比例比原画面「更竖」时才是左右裁剪，跟随人脸才有意义 */
  function followUseful(){
    const it=tlItem(),[rw,rh]=tl.ratio.split(':').map(Number)
    return !it||!it.width||!it.height||rw/rh<it.width/it.height-0.01
  }
  /** 跟随人脸：按「模型配置 → 本地模型」的偏好用本地模型或在线识别，得到裁剪轨迹；都用不了时显示引导，返回 null */
  async function followTrack(it){
    tl.need='';tl.trackNote=''
    let state
    try{state=await modelsState(true)}catch(err){tl.error=err.message;return null}
    const mode=featureMode(state,'face')
    if(!mode){tl.need=featureWhy(state,'face');return null}
    const ctrl=new AbortController();tl.trackCtrl=ctrl
    const label=mode==='local'?t('正在用本地模型识别人脸'):t('正在用在线模型识别画面主体')
    let last=0
    const onProgress=p=>{const n=Math.round(p*100);if(n===last)return;last=n;tl.step=label+' '+n+'%';const b=tool.querySelector('.tp-props .busy');if(b)b.lastChild.textContent=tl.step}
    tl.step=label+'…';renderTool()
    const url=await mediaUrl(it.id)
    const r=mode==='local'?await localFaceTrack({url,item:it,signal:ctrl.signal,onProgress,fallback:tl.focus/100})
      :await onlineSubjectTrack({url,item:it,signal:ctrl.signal,onProgress,fallback:tl.focus/100,apiKey:o.apiKey?.()||''})
    if(!r.faces){tl.error=t(mode==='local'?'整段视频都没有找到人脸，可以改用固定位置。':'没有看出画面主体，可以改用固定位置。');return null}
    tl.trackNote=mode==='local'?t('人脸位置：本地模型，看了 {0} 帧，{1} 帧有人脸。',r.samples,r.faces):t('主体位置：在线识别，{0} 个镜头里看出 {1} 个。',r.samples,r.faces)
    tl.step=t('正在裁剪…')
    return r.track
  }

  // ── AI 生成（qiye-app 媒体模型）──
  const gn={polishing:false,prevPrompt:'',polishNote:'',kind:'video',prompt:'',ratio:'9:16',duration:5,busy:false,error:'',result:null,kinds:null,host:false,checked:false,confirm:false,lt:null,ltTimer:0,tier:'draft',fin:null}
  // 「模型配置」选了 LibTV：图片用 Seedream、视频用 MAGI-2 文生视频，在 LibTV 的「AI 生成」画布上跑；配音、配乐仍用自有模型
  const viaLibtv=()=>mediaChannel('mode')!=='own'
  const LT_KINDS=['image','video']
  async function loadKinds(){
    try{const r=await api('/api/media-models');gn.kinds=r.kinds;gn.host=!!r.host}catch{gn.kinds=null}
    gn.checked=true
  }
  const kindState=kind=>gn.kinds?.find(k=>k.kind===kind)||null
  /** 提示词提到自家品牌时提示会带上品牌资料；没提到时给一个入口 */
  function brandHint(text){
    const b=brandNow(),name=b?.profile?.name
    if(!name)return ''
    const edit=`<button type="button" class="linkbtn" data-tp="brand">${t(brandFacts()?'品牌资料':'补充品牌资料')}</button>`
    if(textMentionsBrand(text))return brandFacts()?t('润色会带上「{0}」的品牌资料',e(name))+' · '+edit:t('提到了「{0}」，但还没有品牌介绍',e(name))+' · '+edit
    return t('品牌：{0}',e(name))+' · '+edit
  }
  // 生成倒计时：图片、视频按本机以往的实际用时估「预计还需」（eta-learning.mjs 的 image / video 段，按视频时长缩放）；
  // 配音、配乐很快，只报已用时间。每秒原地更新按钮里的 data-gen-eta，不整页重绘
  const genTimes=mediaPace(localStorage,{prefix:'frame-studio-gen-seconds:'})
  const genPhase=()=>gn.kind==='video'?'video':gn.kind==='image'?'image':''
  function genEtaText(){
    if(!gn.busy||!gn.startedAt)return ''
    const phase=genPhase()
    const c=phase&&genTimes.tick([{id:'gen',phase,start:gn.startedAt,seconds:Number(gn.duration)||undefined}]).get('gen')
    return c?t(...mediaEtaText(c,clockText)):t('已用 {0}',clockText((Date.now()-gn.startedAt)/1000))
  }
  setInterval(()=>{
    const el=document.querySelector('[data-gen-eta]')
    if(gn.busy){if(el)el.textContent=genEtaText();return}
    // 结束了：成功就让计时器学这次的用时（失败不学）
    if(gn.startedAt){genTimes.tick([{id:'gen',phase:gn.error?'failed':'done'}]);gn.startedAt=0}
  },1000)
  function renderGen(){
    const def=GEN_KINDS[gn.kind],st=kindState(gn.kind)
    const libtv=viaLibtv()
    const usable=libtv?LT_KINDS.includes(gn.kind):!!st?.usable
    const why=libtv?(usable?'':t('LibTV 这里只接了图片和视频。配音、配乐请到「模型配置」选「自有模型」配置。'))
      :!gn.checked?t('正在读取模型配置…'):!gn.host?t('只有在企业助手里打开时才能用自有模型生成。'):!gn.kinds?t('当前版本读不到模型配置。'):!usable?(st?.note||t('还没有配置可用的模型。')):''
    const lt=gn.lt
    const ltState=libtv&&lt?(lt.status==='failed'?(blockedHint(lt.code,lt.reason)?`<p class="tp-warn">${icon('info',14)} ${e(statusText(blockedHint(lt.code,lt.reason)))}</p>`:`<p class="error">${e(lt.reason||t('LibTV 生成失败。'))}</p>`):lt.status==='unknown'?`<p class="tp-warn">${icon('info',14)} ${e(lt.reason||t('暂时查不到结果。'))}${lt.projectUrl?` <a href="${e(lt.projectUrl)}" target="_blank" rel="noreferrer">${t('打开 LibTV 画布')}</a>`:''}</p>`:lt.status==='done'?'':`<p class="busy"><i class="dot-loader"></i>${t(gn.kind==='video'?'正在 LibTV 上生成视频，通常几分钟，可以先去做别的…':'正在 LibTV 上生成，通常 1–3 分钟…')}</p>`):''
    const r=gn.result
    // 结果标题写服务的名字（「火山引擎 TTS」），不写内部代号（volcengine）；模型名不同于服务代号时附在后面
    const made=st?.active?.label?st.active.label+(r?.model&&r.model!==st.active.id&&r.model!==st.active.label?' · '+r.model:''):(r?.model||'')
    const out=r?`<div class="tp-results"><div class="tp-head"><b>${t('生成结果')}</b><span class="tiny">${e(made)}</span></div>
        ${r.images.map(u=>`<img class="tp-out" src="${u}" alt="">`).join('')}${r.urls.filter(u=>/\.(png|jpe?g|webp)(\?|$)/i.test(u)&&!r.images.length).map(u=>`<img class="tp-out" src="${e(u)}" alt="">`).join('')}
        ${r.audio?`<audio controls src="data:${e(r.audio.mimeType)};base64,${r.audio.base64}"></audio>`:''}
        ${r.items.map(it=>`<video class="tp-out" controls playsinline preload="metadata" data-gen-video="${e(it.id)}" data-cover="${e(it.id)}"></video><p>${icon('check',14)} ${t('视频已存进素材库：{0}',e(it.name))}</p>`).join('')}
        ${r.items.length?`<div class="tp-actions"><button type="button" class="soft" data-tp="toBatch">${icon('film',14)} ${t('去剪辑')}</button>${r.draft&&!gn.fin?.job?`<button type="button" class="primary" data-tp="genFinal">${icon('spark',14)} ${t(gn.fin?.confirm?'确认用 LibTV 额度生成正片':'满意，生成正片（1080P）')}</button>`:''}</div>
          ${r.draft&&gn.fin?.confirm&&!gn.fin.job?`<p class="tp-warn">${icon('info',14)} ${t('会按这条样片的原参数在 LibTV 上生成 1080P 正片，立即扣除额度。样片 7 天内有效。')}</p>`:''}
          ${gn.fin?.job?(gn.fin.job.status==='failed'?(blockedHint(gn.fin.job.code,gn.fin.job.reason)?`<p class="tp-warn">${icon('info',14)} ${e(statusText(blockedHint(gn.fin.job.code,gn.fin.job.reason)))}</p>`:`<p class="error">${e(gn.fin.job.reason||t('正片生成失败。'))}</p>`):gn.fin.job.status==='unknown'?`<p class="tp-warn">${icon('info',14)} ${e(gn.fin.job.reason||t('暂时查不到正片结果。'))}</p>`:gn.fin.item?`<p>${icon('check',14)} ${t('正片已存进素材库：{0}',e(gn.fin.item.name))}</p>`:`<p class="busy"><i class="dot-loader"></i>${t('正在 LibTV 上生成正片，可能需要几分钟…')}</p>`):''}`:''}
        ${!r.images.length&&!r.audio&&!r.items.length&&r.urls.length?r.urls.map(u=>`<p><a href="${e(u)}" target="_blank" rel="noreferrer">${e(u)}</a></p>`).join(''):''}${savedLine()}</div>`:''
    gen.innerHTML=o.header('start')+`<main class="tp-main">${head(def.title,libtv?'用你的 LibTV 个人账号生成（图片 Seedream、视频 MAGI-2），消耗 LibTV 额度。':'用「模型配置」里配置的自有模型生成，费用按对应服务计费。')}
      ${ltState}
      ${gn.error?`<p class="error">${e(statusText(gn.error))}</p>`:''}
      ${gn.hint?`<p class="tp-warn">${icon('info',14)} ${e(statusText(gn.hint))}</p>`:''}
      <div class="tp-body two"><section class="tp-center">${out||`<div class="tp-stage"><div class="tp-empty">${icon(def.icon,30)}<p>${t('生成结果会显示在这里')}</p></div></div>`}</section>
        <aside class="tp-props"><div class="tp-kinds">${Object.entries(GEN_KINDS).map(([k,d])=>`<button type="button" class="choice ${k===gn.kind?'selected':''}" data-tp="kind" data-value="${k}" ${gn.busy?'disabled':''}><b>${t(d.title)}</b></button>`).join('')}</div>
          <div class="field"><label for="gnPrompt">${t(def.text?'要朗读的文字':'提示词')}</label><textarea class="textarea" id="gnPrompt" rows="6" maxlength="5000" placeholder="${t(def.hint)}" ${gn.busy||gn.polishing?'disabled':''}>${e(gn.prompt)}</textarea>
            <div class="gn-polish"><button type="button" class="soft" data-tp="polish" ${gn.busy||gn.polishing?'disabled':''}>${gn.polishing?'<i class="dot-loader"></i> '+t('正在润色…'):icon('wand',14)+' '+t(def.text?'AI 润色文案':'AI 润色提示词')}</button>${gn.prevPrompt&&!gn.polishing?`<button type="button" class="linkbtn" data-tp="unpolish">${t('撤销润色')}</button>`:''}
              <span class="gn-brand tiny" id="gnBrand">${brandHint(gn.prompt)}</span></div>
            ${gn.polishNote?`<p class="tiny gn-note">${icon('check',13)} ${e(gn.polishNote)}</p>`:''}</div>
          ${def.ratio?`<div class="field"><div class="fieldhead"><span>${t('画面比例')}</span></div><div class="tp-choices">${['9:16','16:9','1:1'].map(x=>`<button type="button" class="choice ${gn.ratio===x?'selected':''}" data-tp="gset" data-key="ratio" data-value="${x}" ${gn.busy?'disabled':''}><b>${x}</b></button>`).join('')}</div></div>`:''}
          ${libtv&&gn.kind==='video'?`<div class="field"><div class="fieldhead"><span>${t('先出样片')}</span></div><div class="tp-choices">${[['draft','样片 480P','Seedance 2.5，便宜，满意再转正片'],['final','直接出正片','MAGI-2 · 1080P']].map(([v,l,d])=>`<button type="button" class="choice tall ${gn.tier===v?'selected':''}" data-tp="gset" data-key="tier" data-value="${v}" ${gn.busy?'disabled':''}><b>${t(l)}</b><small>${t(d)}</small></button>`).join('')}</div></div>`:''}
          ${def.duration?`<div class="field"><div class="fieldhead"><span>${t('时长（秒）')}</span></div><div class="tp-choices">${def.duration.map(x=>`<button type="button" class="choice ${Number(gn.duration)===x?'selected':''}" data-tp="gset" data-key="duration" data-value="${x}" ${gn.busy?'disabled':''}><b>${x}</b></button>`).join('')}</div></div>`:''}
          <p class="tiny">${libtv?(usable?t('当前通道：LibTV · {0}',gn.kind==='video'?(gn.tier==='draft'?t('Seedance 2.5 样片 480P'):'MAGI-2 1080p'):'Seedream 5.5 · 2K'):''):st?.active?t('当前默认：{0}',e(st.active.label+(st.active.model?' · '+st.active.model:''))):''}${!libtv&&usable&&st?.note?' '+e(st.note):''}</p>
          ${libtv&&usable&&gn.confirm?`<p class="tp-warn">${icon('info',14)} ${t('会立即在你的 LibTV 个人账号上生成并扣除额度，生成开始后不能撤回。')}</p>`:''}
          ${why?`<p class="tp-warn">${icon('info',14)} ${e(why)}</p><button type="button" class="soft tp-wide" data-tp="models">${icon('settings',15)} ${t('查看模型配置')}</button>`:''}
          <button type="button" class="primary tp-wide" data-tp="generate" ${!usable||gn.busy?'disabled':''}>${gn.busy?'<i class="dot-loader"></i> '+t('正在生成')+' <span class="mono" data-gen-eta aria-hidden="true">'+e(genEtaText())+'</span>':icon('wand',15)+' '+t(libtv&&gn.confirm?'确认用 LibTV 额度生成':'生成')}</button>
          ${libtv&&gn.confirm&&!gn.busy?`<button type="button" class="soft tp-wide" data-tp="genCancel">${t('取消')}</button>`:''}</aside></div></main>`
    // 生成的视频就地可看（和图片、音频一样），不只说一句「已存进素材库」
    for(const v of gen.querySelectorAll('video[data-gen-video]')){
      const id=v.dataset.genVideo
      void mediaUrl(id).then(u=>{if(v.isConnected&&v.getAttribute('src')!==u)v.src=u}).catch(()=>{})
    }
    paintCovers(gen,id=>lib.items?.find(it=>it.id===id))
    remember('gen')
  }
  async function runGen(){
    const p=gen.querySelector('#gnPrompt')
    if(p)gn.prompt=p.value.slice(0,5000)
    if(!gn.prompt.trim()){gn.error=t('请先写提示词。');renderGen();return}
    const def=GEN_KINDS[gn.kind]
    if(viaLibtv()){
      if(!LT_KINDS.includes(gn.kind))return
      if(!gn.confirm){gn.confirm=true;gn.error=gn.hint='';renderGen();return}
      gn.confirm=false;gn.busy=true;gn.startedAt=Date.now();gn.error=gn.hint='';gn.result=null;gn.lt=null;gn.saved=0;gn.savedError='';renderGen()
      try{
        gn.fin=null
        gn.lt=await accountRequest('libtvFreeRun',{confirmed:true,kind:gn.kind,prompt:gn.prompt.trim(),ratio:gn.ratio,...(gn.kind==='video'?{duration:Number(gn.duration),...(gn.tier==='draft'?{tier:'draft'}:{})}:{}),title:def.title},{requestId:crypto.randomUUID()})
        gn.lt.kind=gn.kind;pollGen()
      }catch(err){setFailure(gn,err.message,err.code);gn.busy=false}
      renderGen();return
    }
    gn.busy=true;gn.startedAt=Date.now();gn.error=gn.hint='';gn.result=null;gn.saved=0;gn.savedError='';renderGen()
    try{
      gn.result=await api('/api/media-generate',{kind:gn.kind,...(def.text?{text:gn.prompt}:{prompt:gn.prompt}),...(def.ratio?{ratio:gn.ratio}:{}),...(def.duration?{duration:Number(gn.duration)}:{})})
      if(gn.result.items.length)await loadLib()
      void keepWorks(ownWorks(gn.result))
    }catch(err){setFailure(gn,err.message,err.code)}
    gn.busy=false;renderGen()
  }

  // ── 生成结果收进「我的项目 → 默认项目」：视频记素材库 id，图片、音频存成文件；LibTV 的带上任务号（从 LibTV 拉取时据此去重）──
  async function keepWorks(list){
    const prompt=gn.prompt.trim()
    for(const w of list){try{await api(withProject('/api/works/add',o.work?.project()),{source:'own',prompt,...w});gn.saved=(gn.saved||0)+1}catch(err){gn.savedError=err.message}}
    if(o.pages.is('gen'))renderGen()
  }
  const ownWorks=r=>[...r.items.map(it=>({kind:'video',libraryId:it.id})),...r.images.map(image=>({kind:'image',image})),
    ...(r.images.length?[]:r.urls.filter(u=>/\.(png|jpe?g|webp)(\?|$)/i.test(u)).map(url=>({kind:'image',url}))),...(r.audio?[{kind:'audio',audio:r.audio}]:[])].map(w=>({...w,model:r.model||''}))
  const blobData=b=>new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(b)})
  function savedLine(){
    const pr=o.work?.project()
    if(gn.saved)return pr?`<p class="dw-saved">${icon('check',14)} ${t('已存进项目「{0}」',e(pr.name||t('未命名创意')))} <button type="button" class="linkbtn" data-tp="genReveal">${t('打开文件夹')}</button></p>`
      :`<p class="dw-saved">${icon('check',14)} ${t('已存进 我的项目 → 默认项目')} <button type="button" class="linkbtn" data-action="defaultProject">${t('去看看')}</button></p>`
    return gn.savedError?`<p class="tp-warn">${icon('info',14)} ${pr?t('没能存进项目：{0}',e(gn.savedError)):t('没能存进默认项目：{0}',e(gn.savedError))}</p>`:''
  }

  /** 样片 → 正片：libtv video final，在样片节点旁生成 1080P 正片；同样先在按钮上确认 */
  async function runFinal(){
    const src=gn.result?.draft;if(!src||gn.fin?.job)return
    if(!gn.fin?.confirm){gn.fin={confirm:true};renderGen();return}
    gn.fin={confirm:false,job:{status:'submitted'}};renderGen()
    try{gn.fin.job=await accountRequest('libtvShortcutRun',{op:'final',sourceTaskId:src,confirmed:true},{requestId:crypto.randomUUID()});pollFinal(1500)}
    catch(err){gn.fin.job={status:'failed',reason:err.message}}
    renderGen()
  }
  function pollFinal(ms){
    setTimeout(async()=>{
      const f=gn.fin;if(!f?.job?.taskId)return
      try{
        f.job=await accountRequest('libtvShortcutStatus',{taskId:f.job.taskId})
        if(f.job.status==='done'){
          const blob=await accountRequest('libtvShortcutFile',{taskId:f.job.taskId})
          const name=(gn.prompt.trim().replace(/\s+/g,' ').slice(0,20)||t('AI 生成'))+' · '+t('正片')
          const up=await fetch('/api/media/import?name='+encodeURIComponent(name+'.mp4'),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':blob.type||'video/mp4'}),body:blob})
          const d=await up.json().catch(()=>null)
          if(!up.ok)throw new Error(d?.error||t('视频导入失败。'))
          f.item=d.item;await loadLib()
          void keepWorks([{kind:'video',source:'libtv',libraryId:d.item.id,libtvTask:f.job.taskId,title:name,model:'LibTV · '+t('正片')}])
        }else if(!['failed','unknown'].includes(f.job.status))pollFinal(6000)
      }catch(err){if(!err.status||err.status>=500)pollFinal(6000);else f.job={status:'failed',reason:err.message}}
      if(o.pages.is('gen'))renderGen()
    },ms)
  }
  /** LibTV 生成进度：先 1.5 秒查一次，之后每 6 秒；出了结果取回来：图片直接显示，视频存进素材库 */
  function pollGen(){
    clearTimeout(gn.ltTimer)
    gn.ltTimer=setTimeout(async()=>{
      const job=gn.lt;if(!job)return
      try{
        const r=await accountRequest('libtvFreeStatus',{taskId:job.taskId})
        gn.lt={...job,...r}
        if(r.status==='done'){
          const blob=await accountRequest('libtvFreeFile',{taskId:job.taskId})
          const name=(gn.prompt.trim().replace(/\s+/g,' ').slice(0,24)||t('AI 生成'))
          if(job.kind==='video'){
            const up=await fetch('/api/media/import?name='+encodeURIComponent(name+'.mp4'),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':blob.type||'video/mp4'}),body:blob})
            const d=await up.json().catch(()=>null)
            if(!up.ok)throw new Error(d?.error||t('视频导入失败。'))
            gn.result={images:[],urls:[],items:[d.item],model:gn.lt.draft?'LibTV · Seedance 2.5 '+t('样片'):'LibTV · MAGI-2',draft:gn.lt.draft?job.taskId:''};await loadLib()
            void keepWorks([{kind:'video',source:'libtv',libraryId:d.item.id,libtvTask:job.taskId,model:gn.result.model}])
          }else{
            gn.result={images:[URL.createObjectURL(blob)],urls:[],items:[],model:'LibTV · Seedream 5.5'}
            void blobData(blob).then(image=>keepWorks([{kind:'image',source:'libtv',image,libtvTask:job.taskId,model:gn.result.model}]))
          }
          gn.busy=false
        }else if(['failed','unknown'].includes(r.status))gn.busy=false
        else pollGen()
      }catch(err){gn.error=err.message;if(!err.status||err.status>=500)pollGen();else gn.busy=false}
      if(o.pages.is('gen'))renderGen()
    },gn.lt?.status==='submitted'&&gn.lt.polled?6000:1500)
    if(gn.lt)gn.lt.polled=true
  }

  // ── 图文成片：选图片 → 本机 ffmpeg 合成一条视频（进素材库）──
  const ss={files:[],ratio:'9:16',seconds:3,fade:true,motion:true,busy:false,error:'',made:'',step:'',music:null,beat:'auto'}
  // 背景音乐：只在本页暂存，合成时和图片一起上传；读一下时长，用来提示「音乐比视频短」
  function setMusic(f){
    if(!f)return
    if(!/^audio\//.test(f.type)||f.size>60*1024**2){ss.error=t('音乐只支持 MP3、M4A、AAC、WAV、OGG、FLAC，且不超过 60 MB。');renderSlides();return}
    if(ss.music)URL.revokeObjectURL(ss.music.url)
    ss.error='';ss.music={file:f,name:f.name,url:URL.createObjectURL(f),seconds:0}
    const a=new Audio();a.preload='metadata';a.onloadedmetadata=()=>{if(ss.music?.file===f){ss.music.seconds=a.duration||0;renderSlides()}};a.src=ss.music.url
    renderSlides()
  }
  function addSlides(files){
    const ok=files.filter(f=>/^image\/(jpeg|png|webp)$/.test(f.type))
    if(ok.length<files.length)ss.error=t('只支持 JPG、PNG、WebP 图片，其它文件已跳过。');else ss.error=''
    for(const f of ok){if(ss.files.length>=30){ss.error=t('最多 30 张图片。');break}ss.files.push({file:f,url:URL.createObjectURL(f)})}
    renderSlides()
  }
  function renderSlides(){
    const made=lib.items.find(x=>x.id===ss.made)
    const video=slides.querySelector('video')
    const choice=(key,value,label)=>`<button type="button" class="choice ${String(ss[key])===String(value)?'selected':''}" data-tp="sset" data-key="${key}" data-value="${value}" aria-pressed="${String(ss[key])===String(value)}" ${ss.busy?'disabled':''}><b>${t(label)}</b></button>`
    const total=ss.files.length*ss.seconds+(ss.fade&&ss.files.length>1?0.5:0)
    const onBeat=!!ss.music&&ss.beat!=='off'
    const beatNote=made?.beat?(made.beat.bpm?t('卡点：{0} BPM，每 {1} 拍换一张',made.beat.bpm,made.beat.every):t('这段音乐测不出稳定的节拍，已按每张 {0} 秒合成',ss.seconds)):''
    const thumbs=ss.files.map((f,i)=>`<div class="tp-slide"><img src="${f.url}" alt=""><i>${i+1}</i><span><button type="button" data-tp="sleft" data-value="${i}" ${i?'':'disabled'} aria-label="${t('前移')}">${icon('left',12)}</button><button type="button" data-tp="sright" data-value="${i}" ${i<ss.files.length-1?'':'disabled'} aria-label="${t('后移')}">${icon('right',12)}</button><button type="button" data-tp="sdrop" data-value="${i}" aria-label="${t('移除')}">${icon('trash',12)}</button></span></div>`).join('')
    const result=made?`<div class="tp-results"><div class="tp-head"><b>${made.job?.state==='running'?t('正在合成…'):made.job?.state==='failed'?t('合成失败'):t('已存进素材库')}</b><span class="tiny">${e(made.name)}</span></div>
        ${made.job?.state==='running'?`<p class="busy"><i class="dot-loader"></i>${t('图片越多越久，一般几十秒。')}</p>`:made.job?.state==='failed'?`<p class="error">${e(statusText(made.job.error)||'')}</p>`:
          `<div class="tp-actions"><button type="button" class="soft" data-tp="toBatch">${icon('film',14)} ${t('去剪辑（加旁白、字幕）')}</button><span class="tiny">${made.width}×${made.height} · ${clock(made.seconds)}${beatNote?' · '+e(beatNote):''}</span></div>`}</div>`:''
    slides.innerHTML=o.header('start')+`<main class="tp-main">${head('图文成片','选几张图片，合成一条带缓慢推近和叠化的视频；加上背景音乐可以自动卡点。结果存进素材库，可以接着去剪辑。')}
      ${ss.error?`<p class="error">${e(statusText(ss.error))}</p>`:''}
      <div class="tp-body"><aside class="tp-side"><div class="tp-head"><b>${t('图片')} <span class="tiny">${ss.files.length}/30</span></b><button type="button" class="soft" data-tp="addImages" ${ss.busy?'disabled':''}>${icon('plus',14)} ${t('添加')}</button></div>
          <input type="file" class="tp-images" accept="image/jpeg,image/png,image/webp" multiple hidden>
          ${thumbs?`<div class="tp-slides">${thumbs}</div>`:`<p class="tiny">${t('添加 JPG、PNG、WebP 图片，按这里的顺序播放。')}</p>`}</aside>
        <section class="tp-center"><div class="tp-stage">${made&&ready(made)?`<video class="tp-video" controls playsinline preload="metadata" data-cover="${e(made.id)}"></video>`:`<div class="tp-empty">${icon('image',30)}<p>${t(ss.files.length?'点右侧「合成视频」':'先在左侧添加图片')}</p></div>`}</div>${made&&ready(made)?coverBar(made,ss.busy):''}${result}</section>
        <aside class="tp-props"><div class="field"><div class="fieldhead"><span>${t('画面比例')}</span></div><div class="tp-choices">${['9:16','16:9','1:1','4:5','3:4'].map(r=>choice('ratio',r,r)).join('')}</div></div>
          <div class="field"><div class="fieldhead"><span>${t('背景音乐')}</span>${ss.music?`<button type="button" class="link-btn" data-tp="dropMusic" ${ss.busy?'disabled':''}>${t('移除')}</button>`:''}</div>
            <input type="file" class="tp-music" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/wav,audio/x-wav,audio/ogg,audio/flac" hidden>
            ${ss.music?`<p class="tp-music-name">${icon('music',14)} <span>${e(ss.music.name)}</span>${ss.music.seconds?` <small class="mono">${clock(ss.music.seconds)}</small>`:''}</p>`:`<button type="button" class="soft tp-wide" data-tp="addMusic" ${ss.busy?'disabled':''}>${icon('music',14)} ${t('选择音乐')}</button>`}</div>
          ${ss.music?`<div class="field"><div class="fieldhead"><span>${t('音乐卡点')}</span></div><div class="tp-choices">${[['off','不卡点'],['auto','自动'],['1','每拍'],['2','每 2 拍'],['4','每 4 拍']].map(([v,l])=>choice('beat',v,l)).join('')}</div>
            <p class="tiny">${t(onBeat?'自动测出音乐的节拍，图片在拍点上切换。「自动」让每张至少停留约 1 秒。':'每张按固定秒数播放，音乐截到和视频一样长。')}</p></div>`:''}
          <div class="field"><div class="fieldhead"><span>${t(onBeat?'测不出节拍时每张停留':'每张停留')}</span></div><div class="tp-choices">${[2,3,4,5].map(n=>choice('seconds',n,t('{0} 秒',n))).join('')}</div></div>
          <label class="input-check"><input type="checkbox" id="ssMotion" ${ss.motion?'checked':''} ${ss.busy?'disabled':''}>${t('缓慢推近')}</label>
          <label class="input-check"><input type="checkbox" id="ssFade" ${ss.fade?'checked':''} ${ss.busy?'disabled':''}>${t('图片之间叠化')}</label>
          ${ss.music&&!onBeat&&ss.music.seconds&&ss.music.seconds<total?`<p class="tiny">${t('音乐只有 {0}，比视频短，后面会没有声音。',clock(ss.music.seconds))}</p>`:''}
          <p class="tiny">${t('比例不一样的图片会完整显示，四周用模糊的同一张图垫底。这里不加文字和配音，合成后可以去剪辑里加。')}</p>
          <button type="button" class="primary tp-wide" data-tp="slideshow" ${!ss.files.length||ss.busy?'disabled':''}>${ss.busy?'<i class="dot-loader"></i> '+e(ss.step||t('正在上传图片…')):icon('wand',15)+' '+t('合成视频')+(ss.files.length?` · ${onBeat?t('按节拍'):clock(total)}`:'')}</button></aside></div></main>`
    const slot=slides.querySelector('.tp-video')
    if(slot&&video&&video.dataset.id===ss.made)slot.replaceWith(video)
    else if(slot&&made)void mediaUrl(made.id).then(u=>{slot.dataset.id=made.id;slot.src=u}).catch(err=>{ss.error=err.message;renderSlides()})
    paintCovers(slides,findItem)
    remember('slides')
  }
  async function runSlides(){
    if(!ss.files.length||ss.busy)return
    ss.busy=true;ss.error='';ss.made=''
    const job=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('')
    try{
      for(let i=0;i<ss.files.length;i++){
        ss.step=t('正在上传图片 {0}/{1}…',i+1,ss.files.length);renderSlides()
        const f=ss.files[i].file
        const r=await fetch(`/api/media/slide-image?job=${job}&n=${i}`,{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':f.type}),body:f})
        if(!r.ok){let d=null;try{d=await r.json()}catch{};throw new Error(d?.error||t('图片没有上传成功。'))}
      }
      if(ss.music){
        ss.step=t('正在上传音乐…');renderSlides()
        const f=ss.music.file
        const r=await fetch(`/api/media/slide-music?job=${job}`,{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':f.type}),body:f})
        if(!r.ok){let d=null;try{d=await r.json()}catch{};throw new Error(d?.error||t('音乐没有上传成功。'))}
        if(ss.beat!=='off'){ss.step=t('正在测音乐节拍、合成…');renderSlides()}
      }
      const r=await api('/api/media/slideshow',{job,ratio:ss.ratio,seconds:ss.seconds,fade:ss.fade,motion:ss.motion,beat:ss.music?ss.beat:'off',name:t('图文成片')+' '+new Date().toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}).replace(':','')})
      ss.made=r.item.id
      await loadLib()
    }catch(err){ss.error=err.message}
    ss.busy=false;ss.step='';renderSlides()
  }

  // ── 技能广场 ──
  const sk={cat:'hot',q:'',open:'',mine:[],scan:null,importing:false}
  // 导入的技能：和内置技能一样当作文字要求使用
  const mineSkill=x=>({id:'mine-'+x.id,mineId:x.id,kind:'craft',mine:true,cats:['mine'],type:'我的',cover:'g-ink',name:x.name,desc:x.desc||x.directive.slice(0,80),directive:x.directive,file:x.file})
  const allSkills=()=>[...sk.mine.map(mineSkill),...ALL_SKILLS]
  async function loadMine(){try{sk.mine=(await api('/api/skills/list')).skills||[]}catch{sk.mine=[]}}
  async function importSkill(file){
    sk.importing=true;sk.scan=null;renderSkills()
    try{
      const r=await fetch('/api/skills/import?name='+encodeURIComponent(file.name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/octet-stream'}),body:file})
      const d=await r.json().catch(()=>null)
      sk.scan={file:file.name,ok:!!d?.ok,checks:d?.checks||[{label:t('导入'),ok:false,detail:d?.error||t('本机服务没有完成操作（{0}）。',r.status)}],name:d?.skill?.name||''}
      if(d?.ok){await loadMine();sk.cat='mine';sk.q=''}
    }catch(err){sk.scan={file:file.name,ok:false,checks:[{label:t('导入'),ok:false,detail:err.message}]}}
    sk.importing=false;renderSkills()
  }
  // LibTV 官方快捷：对当前项目里已在 LibTV 生成完的画面 / 视频运行，扣用户自己的 LibTV 额度
  const lt={sources:null,projectId:'',src:'',hdModel:'',confirm:false,job:null,result:null,error:'',timer:0}
  const ltOp=x=>x.scene==='video-hd'?'hd':x.scene==='video-final'?'final':'image'
  function openLibtv(x){
    clearTimeout(lt.timer)
    const r=o.libtvSources?.()||{projectId:'',items:[]}
    lt.projectId=r.projectId;lt.sources=r.items.filter(it=>it.type===(ltOp(x)==='image'?'image':'video'))
    lt.src=lt.sources[0]?.id||'';lt.confirm=false;lt.job=null;lt.result=null;lt.error=''
    sk.open=x.id
  }
  async function runLibtv(x){
    lt.error='';lt.result=null
    try{
      const requestId=crypto.randomUUID()
      lt.job=await accountRequest('libtvShortcutRun',{op:ltOp(x),scene:ltOp(x)==='image'?x.scene:undefined,sourceTaskId:lt.src,projectId:lt.projectId,model:lt.hdModel||undefined,confirmed:true},{requestId})
      lt.confirm=false;renderSkills();pollLibtv(x)
    }catch(err){lt.error=err.message;renderSkills()}
  }
  function pollLibtv(x){
    clearTimeout(lt.timer)
    lt.timer=setTimeout(async()=>{
      if(sk.open!==x.id||!lt.job)return
      try{
        lt.job=await accountRequest('libtvShortcutStatus',{taskId:lt.job.taskId})
        if(lt.job.status==='done'){
          const blob=await accountRequest('libtvShortcutFile',{taskId:lt.job.taskId})
          if(lt.job.kind==='video'){
            const r=await fetch('/api/media/import?name='+encodeURIComponent(t(x.name)+'.mp4'),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':blob.type||'video/mp4'}),body:blob})
            const d=await r.json().catch(()=>null)
            if(!r.ok)throw new Error(d?.error||t('视频导入失败。'))
            lt.result={kind:'video',url:URL.createObjectURL(blob),name:d.item?.name||'',item:d.item||null}
          }else lt.result={kind:'image',url:URL.createObjectURL(blob),name:t(x.name)}
        }else if(!['failed','unknown'].includes(lt.job.status))pollLibtv(x)
      }catch(err){lt.error=err.message;if(!err.status||err.status>=500)pollLibtv(x)}
      if(sk.open===x.id)renderSkills()
    },lt.job?.status==='submitted'?6000:1500)
  }
  function ltPanel(x){
    const op=ltOp(x),srcs=lt.sources||[],j=lt.job
    const what=op==='image'?t('画面'):op==='final'?t('样片视频'):t('视频')
    const state=j?(j.status==='done'?(lt.result?'':`<p class="busy"><i class="dot-loader"></i>${t('已完成，正在取回结果…')}</p>`)
      :j.status==='failed'?(blockedHint(j.code,j.reason)?`<p class="tp-warn">${icon('info',14)} ${e(statusText(blockedHint(j.code,j.reason)))}</p>`:`<p class="error">${e(j.reason||t('LibTV 生成失败。'))}</p>`)
      :j.status==='unknown'?`<p class="tp-warn">${icon('info',14)} ${e(j.reason||t('暂时查不到结果。'))}</p>`
      :`<p class="busy"><i class="dot-loader"></i>${t(op==='image'?'正在 LibTV 上生成，通常 1–3 分钟…':'正在 LibTV 上处理视频，可能需要几分钟，可以先去做别的…')}</p>`):''
    const result=lt.result?(lt.result.kind==='image'?`<div class="sk-lt-result"><img src="${lt.result.url}" alt=""><a class="soft btn" href="${lt.result.url}" download="${e(lt.result.name)}.png">${icon('save',14)} ${t('保存图片')}</a></div>`
      :`<div class="sk-lt-result"><video controls src="${lt.result.url}" ${lt.result.item?`data-cover="${e(lt.result.item.id)}"`:''}></video><p class="tiny">${t('已存进素材库：{0}',e(lt.result.name))}</p></div>`):''
    return `<div class="sk-tip sk-lt" role="region" aria-label="${e(t(x.name))}">${icon('plug',15)}<div><b>${e(t(x.name))}</b><p>${e(t(x.desc))}</p>
      ${srcs.length?`<div class="tp-row2"><label>${t('选择{0}',what)}<select class="input" id="ltSrc" ${j&&!['done','failed','unknown'].includes(j.status)?'disabled':''}>${srcs.map(it=>`<option value="${e(it.id)}" ${it.id===lt.src?'selected':''}>${e(it.name)}</option>`).join('')}</select></label>
        ${op==='hd'?`<label>${t('高清模型')}<select class="input" id="ltHd"><option value="">${t('默认')}</option><option value="topaz-video-upscaler" ${lt.hdModel==='topaz-video-upscaler'?'selected':''}>Topaz</option><option value="volcano-video-upscaler" ${lt.hdModel==='volcano-video-upscaler'?'selected':''}>${t('火山')}</option></select></label>`:'<span></span>'}</div>
        ${j&&!['done','failed','unknown'].includes(j.status)?'':lt.confirm?`<p class="tp-warn">${icon('info',14)} ${t('会在你的 LibTV 画布上立即运行，并按 LibTV 的价格扣你自己的 LibTV 额度，开始后不能撤回。')}</p>
          <div class="tp-actions"><button type="button" class="primary" data-tp="ltRun" data-value="${e(x.id)}">${t('确认运行')}</button><button type="button" class="soft" data-tp="ltConfirm" data-value="">${t('取消')}</button></div>`
          :`<div class="tp-actions"><button type="button" class="primary" data-tp="ltConfirm" data-value="1">${icon('spark',14)} ${t('在 LibTV 上运行')}</button></div>`}`
        :`<p>${t(op==='image'?'当前项目里还没有在 LibTV 上生成好的画面。先在创作工作台的「资产生成」里用 LibTV 生成画面，再回来使用，也可以直接在 LibTV 画布上用这个技能。':op==='final'?'当前项目里还没有生成好的样片视频。先在「视频生成」里用 LibTV 生成样片（7 天内可转正片），也可以直接在 LibTV 画布上操作。':'当前项目里还没有在 LibTV 上生成好的视频。先在「视频生成」里用 LibTV 生成，也可以直接在 LibTV 画布上操作。')}</p>
          <div class="tp-actions"><button type="button" class="primary" data-tp="ltOpenWeb" data-value="${e(libtvWebUrl(lt.projectId))}">${icon('board',14)} ${t('在 LibTV 中打开')}</button></div>`}
      ${state}${lt.error?`<p class="error">${e(statusText(lt.error))}</p>`:''}${result}${j?.projectUrl?`<p class="tiny"><a href="${e(j.projectUrl)}" target="_blank" rel="noopener">${t('在 LibTV 画布里查看')}</a></p>`:''}</div>
      <button type="button" class="soft" data-tp="skClose">${t('关闭')}</button></div>`
  }
  const scanPanel=()=>{
    const s=sk.scan;if(!s)return ''
    return `<div class="sk-scan ${s.ok?'ok':'bad'}" role="status"><div class="sk-scan-head">${icon(s.ok?'check':'info',16)}<b>${s.ok?t('「{0}」已通过安全检测并导入',e(s.name)):t('「{0}」没有通过安全检测，未导入',e(s.file))}</b><button type="button" class="cv-x" data-tp="skScanClose" aria-label="${t('关闭')}">×</button></div>
      <ul>${s.checks.map(c=>`<li class="${c.skipped?'skip':c.ok?'ok':'bad'}"><span>${c.skipped?'–':c.ok?'✓':'✗'}</span>${e(t(c.label))}${c.detail?` <small>${e(t(c.detail))}</small>`:''}</li>`).join('')}</ul></div>`
  }
  const COVER_IMG={hero:'/media/hero.webp',perfume:'/media/perfume.webp',auto:'/media/auto.webp',runner:'/media/runner.webp'}
  // 按技能 id 配的封面图（免费图库，来源见 media/CREDITS.json）；文件还没有时照旧用渐变 / 线条图形
  let SKILL_COVERS={}
  void import('./covers.mjs').then(m=>{SKILL_COVERS=m.SKILL_COVERS||{};if(m.STORY_HERO)document.documentElement.style.setProperty('--story-hero',`url('${m.STORY_HERO}')`);if(o.pages.is('skills'))renderSkills()}).catch(()=>{})
  /** LibTV 官方技能封面上的线条图形（自绘，按技能类型） */
  const ltGlyph=g=>{
    const grid=n=>{let r='';const c=48/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)r+=`<rect x="${12+j*c+1.5}" y="${12+i*c+1.5}" width="${c-3}" height="${c-3}" rx="2"/>`;return r}
    const body=(x,s=1)=>`<circle cx="${x}" cy="${26}" r="${6*s}"/><path d="M${x-11*s} ${58}c0-${12*s} ${5*s}-${19*s} ${11*s}-${19*s}s${11*s} ${7*s} ${11*s} ${19*s}"/>`
    const P={board:'<rect x="10" y="16" width="20" height="14" rx="2"/><rect x="34" y="16" width="20" height="14" rx="2"/><rect x="10" y="36" width="20" height="14" rx="2"/><rect x="34" y="36" width="20" height="14" rx="2"/><path d="M16 26l6-5M40 23h8l-3-3"/>',
      grid2:grid(2),grid3:grid(3),grid5:grid(5),
      clockf:'<circle cx="32" cy="34" r="18"/><path d="M32 24v10l7 5M46 12l6 6-6 6"/>',clockb:'<circle cx="32" cy="34" r="18"/><path d="M32 24v10l-7 5M18 12l-6 6 6 6"/>',
      person:body(32,1.25),person3:body(14,.8)+body(32,.8)+body(50,.8),
      face:'<circle cx="32" cy="30" r="15"/><path d="M26 28h.1M38 28h.1M26 37c3 3 9 3 12 0M32 45v12M20 57h24"/>',
      scene:'<path d="M8 50l14-18 10 12 8-9 16 15z"/><circle cx="44" cy="20" r="5"/><rect x="6" y="10" width="52" height="44" rx="3"/>',
      box:'<path d="M32 10l20 10v24L32 54 12 44V20z"/><path d="M12 20l20 10 20-10M32 30v24"/>',box3:'<path d="M14 22l10-5 10 5v12l-10 5-10-5z"/><path d="M34 30l10-5 10 5v12l-10 5-10-5z"/><path d="M14 22l10 5 10-5M24 27v12M34 30l10 5 10-5M44 35v12"/>',
      light:'<circle cx="32" cy="32" r="9"/><path d="M32 10v6M32 48v6M10 32h6M48 32h6M16.5 16.5l4.2 4.2M43.3 43.3l4.2 4.2M16.5 47.5l4.2-4.2M43.3 20.7l4.2-4.2"/>',
      hd:'<rect x="8" y="16" width="48" height="32" rx="4"/><path d="M18 26v12M18 32h8M26 26v12M34 26v12h5a6 6 0 0 0 0-12z"/>',
      play:'<rect x="8" y="14" width="48" height="36" rx="4"/><path d="M27 24l12 8-12 8z"/>'}
    return `<svg class="lt-glyph" viewBox="0 0 64 64" aria-hidden="true">${P[g]||P.board}</svg>`
  }
  function renderSkills(){
    const q=sk.q.trim().toLowerCase()
    const list=allSkills().filter(x=>q?(x.name+x.desc).toLowerCase().includes(q):x.cats.includes(sk.cat))
    const card=x=>{
      const img=SKILL_COVERS[x.id]||COVER_IMG[x.cover]
      return `<article class="sk-card"><div class="sk-cover ${img?'has-img':x.cover}" ${img?`style="background-image:url('${e(img)}')"`:''}>${x.kind==='libtv'?(img?'':ltGlyph(x.glyph))+(x.group?`<i class="lt-group">${e(t(x.group))}</i>`:''):''}<i class="sk-type">${t(x.type)}</i>${x.kind==='libtv'?`<i class="sk-src">LibTV</i>`:''}</div>
        <div class="sk-body"><b title="${e(x.name)}">${e(t(x.name))}</b><p>${e(t(x.desc))}</p>
          <div class="sk-foot"><span class="tiny">${x.mine?`<button type="button" class="link-btn" data-tp="skDelete" data-value="${e(x.mineId)}">${t('删除')}</button> · ${e(x.file||'')}`:x.kind==='libtv'?t('LibTV 官方 · 用你的 LibTV 额度'):t('内置 · 系统主模型')}</span><button type="button" class="${x.kind==='libtv'?'soft':'primary'} sk-use" data-tp="useSkill" data-value="${e(x.id)}">${t('使用')}</button></div></div></article>`
    }
    const open=allSkills().find(x=>x.id===sk.open)
    skillsPage.innerHTML=o.header('skills')+`<main class="tp-main sk-main">
      <div class="sk-top"><div class="sk-tabs" role="tablist">${[...SKILL_CATEGORIES,{id:'mine',label:'我的技能'}].map(c=>`<button type="button" role="tab" class="${!q&&c.id===sk.cat?'on':''}" aria-selected="${!q&&c.id===sk.cat}" data-tp="skCat" data-value="${c.id}">${t(c.label)}</button>`).join('')}<span class="sk-help" tabindex="0" aria-label="${t('技能说明')}">?<span class="sk-help-tip" role="tooltip">${t('内置技能由本工作台编写；导入的技能先过安全检测（文件类型、可执行文件、隐藏字符、提示词注入，装了 ClamAV 时再做病毒库扫描），只当作文字要求使用，不会执行其中任何内容。「使用」会带着技能打开画布。LibTV 官方技能在 LibTV 上运行。')}</span></span></div>
        <label class="sk-search">${icon('search',15)}<input class="input" id="skSearch" type="search" placeholder="${t('搜索技能')}" value="${e(sk.q)}"></label>
        <button type="button" class="soft" data-tp="skImport" ${sk.importing?'disabled':''}>${sk.importing?'<i class="dot-loader"></i> '+t('正在检测…'):icon('upload',15)+' '+t('导入技能')}</button><input type="file" id="skFile" accept=".md,.markdown,.txt,.json,text/plain,text/markdown,application/json" hidden></div>
      ${scanPanel()}
      ${open?ltPanel(open):''}
      ${list.length?`<div class="sk-grid">${list.map(card).join('')}</div>`:`<p class="tiny">${t(!q&&sk.cat==='mine'?'还没有导入技能。点右上角「导入技能」，选一个 .md / .txt / .json 文件：会先做安全检测，通过后才收进来。':'没有找到相关技能。')}</p>`}
</main>`
    paintCovers(skillsPage,id=>lt.result?.item?.id===id?lt.result.item:null)
  }

  // ── 模型配置 ──
  // 图片 / 视频 / 音频只有一个单选：用 LibTV（显示 LibTV 账号），或用自有模型（按类型分页签，在这里直接配置）。
  // 自有模型和系统主模型都直接写进系统设置（和「设置 → 模型」同一份），所以这里配好那边也就配好了。
  const OWN_KINDS=['image','video','music','tts']
  const md={tab:'image',kinds:null,active:null,providers:[],loaded:false,error:'',saving:false,note:'',confirm:null,provider:{},editMain:false,mainNote:'',shared:{},syncing:false,syncNote:'',dsConfigured:false,ds:{open:false,saving:false,error:'',model:'deepseek-v4-pro'}}
  const settings=(method,payload)=>api('/api/host-settings',{method,payload}).then(r=>r.result)
  async function loadModels(){
    md.error=''
    try{
      const [media,main,shared,state]=await Promise.all([settings('mediaGet'),settings('mainGet').catch(()=>null),settings('mediaShared').catch(()=>null),api('/api/media-models').catch(()=>null)])
      md.ark=state?.ark||null
      md.shared=shared?.envs||{}
      md.kinds=(media?.kinds||[]).filter(k=>OWN_KINDS.includes(k.kind)).sort((x,y)=>OWN_KINDS.indexOf(x.kind)-OWN_KINDS.indexOf(y.kind))
      md.active=main?.active?.provider?main.active:null
      // 已配置的排前面；没配置过的也列出来（选了就填 API Key），本机 / 自定义这类填不了 Key 的只列已配置的
      md.providers=(main?.providers||[]).filter(x=>x.configured||x.id===main?.active?.provider||!x.keyless).sort((x,y)=>(y.configured?1:0)-(x.configured?1:0))
      md.dsConfigured=!!(main?.providers||[]).find(x=>x.id==='deepseek'&&x.configured)
    }catch(err){md.kinds=null;md.error=err.message}
    md.loaded=true
  }
  const mdKind=()=>md.kinds?.find(k=>k.kind===md.tab)||md.kinds?.[0]||null
  // 和系统主模型同一家的服务（如主模型用豆包 → 豆包 Seedream / Seedance 的火山方舟密钥）可以直接用主模型的密钥
  const sharedFrom=f=>f.secret&&!f.set?md.shared[f.env]||'':''
  const coverable=p=>{const req=p.keys.filter(f=>f.required!==false&&f.secret);return req.length>0&&req.every(f=>f.set||sharedFrom(f))&&req.some(f=>sharedFrom(f))}
  // 服务分地区（宿主给每家标了 region：cn = 中国大陆，intl = 海外，不标 = 两边都能用）。
  // 地区跟着界面语言走：中文界面列国内的服务（火山方舟、通义、可灵…），其它语言列海外的（BytePlus、OpenAI、ElevenLabs…），
  // 不另设「地区」开关。已经配好的、正设为默认的照常列出，换了界面语言也不会看不到自己在用的服务。
  const uiRegion=()=>/^zh/i.test(currentLanguage()||'')?'cn':'intl'
  const regional=k=>!!k?.providers.some(p=>p.region)
  const inRegion=k=>{
    if(!regional(k))return k.providers
    const r=uiRegion()
    return k.providers.filter(p=>!p.region||p.region===r||p.id===k.activeProvider||(p.configured&&p.keys.some(f=>f.secret&&f.set)))
  }
  const mdProvider=k=>{const list=inRegion(k);return list.find(p=>p.id===(md.provider[k.kind]||k.activeProvider))||list.find(p=>p.configured)||list.find(p=>p.featured&&coverable(p))||list.find(coverable)||(regional(k)&&list.find(p=>p.featured))||list[0]||null}
  /** 这家服务要什么密钥：Seed Audio 用的是已配置的火山方舟 Key，说清楚不用另申请 */
  function keyHint(pv){
    const need=pv.keys.filter(f=>f.secret&&f.required!==false)
    if(!need.length)return t('这个服务不需要填密钥。')
    if(need.every(f=>f.set||sharedFrom(f)))return need.some(f=>f.env==='ARK_API_KEY')?t('用已配置的火山方舟 Key'):t('密钥已填写')
    return t('需要填写：{0}',need.map(f=>f.label).join('、'))
  }
  /** 有官方型号清单的服务用下拉选模型（第一项「默认」= 留空），没有清单的照旧手填 */
  function modelField(k,pv){
    const cur=pv.id===k.activeProvider?k.activeModel||'':pv.model||''
    if(!pv.models?.length)return `<label>${t(k.kind==='tts'?'音色（可不填）':'模型（可不填）')}<input class="input" id="mdModel" value="${e(cur)}" placeholder="${e(pv.defaultModel||t('用默认'))}"></label>`
    const def=pv.models.find(m=>m.id===pv.defaultModel)
    const opts=[...pv.models,...(cur&&!pv.models.some(m=>m.id===cur)?[{id:cur,label:cur}]:[])]
    return `<label>${t('模型')}<select class="input" id="mdModel"><option value="" ${cur?'':'selected'}>${e(t('默认（{0}）',def&&!/[（(]/.test(def.label)?def.label:pv.defaultModel||t('用默认')))}</option>${opts.map(m=>`<option value="${e(m.id)}" ${m.id===cur?'selected':''}>${e(m.label+(m.note?' · '+m.note:''))}</option>`).join('')}</select></label>`
  }
  /** 这一地区（跟界面语言）有哪些服务、各自适合做什么（用户不用先知道有哪些模型） */
  function regionBlock(k){
    const list=inRegion(k).map(p=>`<li><b>${e(p.label)}</b>${p.featured?` <span class="pill green">${t('推荐')}</span>`:''}${p.configured?` <span class="pill">${t('已就绪')}</span>`:''}${p.bestFor?`<span class="tiny"> — ${e(p.bestFor)}</span>`:''}</li>`).join('')
    return `<div class="tp-md-region"><p class="tiny">${t(uiRegion()==='cn'?'按界面语言列出中国大陆能用的服务；切换成其它语言会列海外服务（如火山方舟国际版 BytePlus）。':'按界面语言列出海外能用的服务（如火山方舟国际版 BytePlus）；切换成中文会列中国大陆的服务。')}</p>
      <p class="tiny">${t('可选的服务')}</p><ul class="tp-md-list">${list}</ul></div>`
  }
  /** 还没设默认、但能用主模型密钥配好的类型 → 用哪个服务 */
  const syncable=()=>(md.kinds||[]).filter(k=>!k.activeProvider).map(k=>({k,p:k.providers.find(p=>p.featured&&coverable(p))||k.providers.find(coverable)})).filter(x=>x.p)

  // ── 本地模型（人脸检测、中文图文向量、人像抠图）：下载安装 / 取消 / 删除，各功能用本地还是在线 ──
  const ml={state:null,error:'',note:'',confirm:'',focus:'',flash:'',timer:0,busy:'',online:null,arkEdit:false,arkConfirm:''}
  // 素材语义搜索的在线向量：没填模型名称时用的默认模型（和 semantic-search.mjs 的 ONLINE_MODEL 一致）
  const SEARCH_ONLINE_MODEL='doubao-embedding-vision-251215'
  /** 在线向量现在能不能用（主进程看有没有火山方舟密钥）；不在企业助手里打开时为 null */
  async function probeOnline(){
    if(!ml.state?.host){ml.online=null;return}
    const model=ml.state.prefs?.searchOnline?.model||SEARCH_ONLINE_MODEL
    try{const r=await api('/api/search/embed-online',{probe:true,model});ml.online={ready:!!r.ready,message:r.message||''}}catch(err){ml.online={ready:false,message:err.message}}
  }
  const ML_USE={face:'人脸跟随裁剪（智能裁剪 → 跟随人脸）',search:'素材语义搜索（用一句话找镜头）',matting:'AI 抠像（绿幕抠像 → AI 抠像，普通背景的人像视频）'}
  const mb=n=>n>=1024*1024?(Math.round(n/1024/1024*10)/10)+' MB':Math.max(1,Math.round(n/1024))+' KB'
  async function loadLocal(){
    try{ml.state=await modelsState(true);ml.error=''}catch(err){ml.error=err.message}
    if(!ml.state?.models?.some(m=>m.state==='downloading'))await probeOnline()
    pollLocal()
  }
  /** 有模型在下载就每秒刷新一次；正在输入在线模型名称时不重画（免得打断输入） */
  function pollLocal(){
    clearTimeout(ml.timer)
    if(!ml.state?.models?.some(m=>m.state==='downloading'))return
    ml.timer=setTimeout(async()=>{
      await loadLocal()
      if(o.pages.is('models')&&md.tab==='local'&&document.activeElement?.id!=='mlSearchModel')renderModels()
    },1000)
  }
  /** 打开「模型配置」的某个页签并滚到某个模型（引导块、其它页面用） */
  function openModels(tab,id){
    if(tab)md.tab=tab
    ml.focus=id||''
    void show('models')
  }
  setModelsOpener(openModels)
  /** 语义搜索的在线配置：火山方舟密钥（和「自有模型 → 图片 → 豆包 Seedream」同一份）+ 在线向量模型名称 */
  function searchOnlinePanel(P){
    const o=ml.online,ready=!!o?.ready
    const status=!o?`<span class="tiny">${t('正在检查…')}</span>`:ready?`<span class="pill green">${icon('check',12)} ${t('在线可用')}</span>`:`<span class="pill ml-bad">${t('在线还不能用')}</span>`
    const keyForm=!ready||ml.arkEdit
      ?`<div class="tp-row2"><label>${t('火山方舟 API Key')}<input class="input" id="mlArkKey" type="password" autocomplete="off" spellcheck="false" maxlength="400" placeholder="${t(ready?'留空就不改':'粘贴火山方舟（豆包）的 API Key')}"></label>
        <div class="tp-actions"><button type="button" class="primary" data-tp="mlSaveArk" ${ml.busy?'disabled':''}>${ml.busy==='ark'?'<i class="dot-loader"></i> '+t('正在保存…'):icon('key',14)+' '+t('保存密钥')}</button>${ready?`<button type="button" class="soft" data-tp="mlArkEdit" data-value="">${t('取消')}</button>`:''}</div></div>
        ${ml.arkConfirm?`<p class="tp-warn">${icon('info',14)} ${e(ml.arkConfirm)}</p><div class="tp-actions"><button type="button" class="soft" data-tp="mlSaveArk" data-value="confirm">${t('仍然保存')}</button></div>`:''}
        <p class="tiny">${t('在火山引擎控制台「火山方舟 → API Key 管理」创建，并开通多模态向量模型。这份密钥和「自有模型 → 图片 → 豆包 Seedream」共用，只存在本机系统设置里。')}</p>`
      :`<div class="tp-actions"><span class="tiny">${t('火山方舟密钥已配置。')}</span><button type="button" class="soft" data-tp="mlArkEdit" data-value="1">${icon('key',14)} ${t('更换密钥')}</button></div>`
    return `<div class="field ml-online"><div class="fieldhead"><span>${t('在线配置')}</span>${status}</div>
      ${o&&!ready&&o.message?`<p class="tiny">${e(statusText(o.message))}</p>`:''}
      ${keyForm}
      <div class="tp-row2"><label>${t('在线向量模型名称（可不填）')}<input class="input" id="mlSearchModel" value="${e(P.searchOnline?.model||'')}" placeholder="${e(SEARCH_ONLINE_MODEL)}" autocomplete="off" maxlength="80"></label>
        <div class="tp-actions"><button type="button" class="soft" data-tp="mlSaveOnline" ${ml.busy?'disabled':''}>${icon('check',14)} ${t('保存')}</button></div></div></div>`
  }
  /** 存火山方舟密钥：走宿主「模型配置」同一个接口（豆包 Seedream 那一项），不改默认服务；宿主验证不了时让用户确认 */
  async function saveArkKey(confirmed){
    const key=models.querySelector('#mlArkKey')?.value.trim()||''
    if(!key&&!confirmed){ml.error=t('请粘贴火山方舟 API Key。');renderModels();return}
    if(/\s/.test(key)){ml.error=t('密钥里不能有空格或换行，请重新粘贴。');renderModels();return}
    if(key)ml.arkKey=key
    const apiKey=key||ml.arkKey||''
    if(!apiKey){ml.arkConfirm='';renderModels();return}
    ml.busy='ark';ml.error='';ml.note='';ml.arkConfirm='';renderModels()
    try{
      const r=await settings('mediaSave',{kind:'image',provider:'seedream',env:{ARK_API_KEY:apiKey},setDefault:false,...(confirmed?{confirmUnverified:true}:{})})
      if(r?.ok){ml.note=t('已保存火山方舟密钥。');ml.arkEdit=false;ml.arkKey=''}
      else if(r?.needsConfirm)ml.arkConfirm=(r.message||t('没能验证这个服务是否可用。'))+' '+t('确认无误可以仍然保存。')
      else ml.error=r?.message||t('没有保存成功。')
    }catch(err){ml.error=err.message}
    ml.busy='';await probeOnline();if(o.pages.is('models'))renderModels()
  }
  function localCard(m){
    const s=ml.state,P=s.prefs||{},pref=P[m.feature]||'auto',now=featureMode(s,m.feature)
    const pill=m.state==='ready'?`<span class="pill green">${icon('check',12)} ${t('已安装')}</span>`:m.state==='downloading'?`<span class="pill">${t('下载中 {0}%',Math.round(m.progress*100))}</span>`:m.state==='failed'?`<span class="pill ml-bad">${t('下载失败')}</span>`:`<span class="pill">${t('未安装')}</span>`
    const extra=m.state!=='ready'&&m.download>m.size?t('（第一次安装另需下载推理引擎 {0}）',mb(m.download-m.size)):''
    const choice=(v,l)=>`<button type="button" class="choice ${pref===v?'selected':''}" data-tp="mlMode" data-key="${e(m.feature)}" data-value="${v}" aria-pressed="${pref===v}" ${ml.busy?'disabled':''}><b>${t(l)}</b></button>`
    const actions=m.state==='downloading'?`<div class="ml-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(m.progress*100)}"><i style="width:${Math.round(m.progress*100)}%"></i></div>
        <div class="tp-actions"><button type="button" class="soft" data-tp="mlCancel" data-value="${e(m.id)}">${t('取消下载')}</button><span class="tiny">${t('关掉这个页面也会继续下载。')}</span></div>`
      :m.state==='ready'?(ml.confirm===m.id?`<p class="tp-warn">${icon('info',14)} ${t('删除后，要用这个功能时需要重新下载（{0}）。',mb(m.size))}</p>
        <div class="tp-actions"><button type="button" class="primary" data-tp="mlRemove" data-value="${e(m.id)}" ${ml.busy?'disabled':''}>${icon('trash',14)} ${t('确认删除')}</button><button type="button" class="soft" data-tp="mlRemoveCancel">${t('取消')}</button></div>`
        :`<div class="tp-actions"><button type="button" class="soft" data-tp="mlRemove" data-value="${e(m.id)}" ${ml.busy?'disabled':''}>${icon('trash',14)} ${t('删除')}</button></div>`)
      :`${m.error?`<p class="error">${e(statusText(m.error))}</p>`:''}<div class="tp-actions"><button type="button" class="primary" data-tp="mlInstall" data-value="${e(m.id)}" ${ml.busy||!m.files?'disabled':''}>${icon('download',14)} ${t(m.state==='failed'?'重新下载':'下载安装')}</button>${m.files?'':`<span class="tiny">${t('还没有可下载的文件。')}</span>`}</div>`
    const online=m.feature==='face'
      ?t('在线：系统主模型看图（每个镜头看一帧），按主模型计费。')+(s.host?'':' '+t('在线只有在企业助手里打开时才能用。'))
      :t('在线：火山方舟多模态向量模型，按调用计费，在下面配置。')+(s.host?'':' '+t('在线只有在企业助手里打开时才能用。'))
    const searchField=m.feature==='search'&&s.host&&pref!=='local'?searchOnlinePanel(P):''
    return `<div class="ml-card ${ml.flash===m.id?'focus':''}" id="ml-${e(m.id)}">
      <div class="ml-head"><b>${e(m.label)}</b>${pill}</div>
      <dl class="ml-meta"><dt>${t('用途')}</dt><dd>${t(ML_USE[m.feature]||'')}</dd><dt>${t('大小')}</dt><dd>${m.size?mb(m.size):'—'}${e(extra)}</dd><dt>${t('许可')}</dt><dd>${e(m.license)}</dd><dt>${t('来源')}</dt><dd>${e(m.source)}</dd></dl>
      ${actions}
      ${m.feature==='matting'?`<div class="field ml-mode"><div class="fieldhead"><span>${t('运行方式')}</span><span class="tiny">${now==='local'?t('现在会用：本地模型'):t('现在用不了，请先下载安装')}</span></div>
        <p class="tiny">${t('只能在本机运行，暂无在线抠像。')}</p></div>`
      :`<div class="field ml-mode"><div class="fieldhead"><span>${t('用本地还是在线')}</span><span class="tiny">${now==='local'?t('现在会用：本地模型'):now==='online'?t('现在会用：在线模型'):t('现在用不了，请安装或改用在线')}</span></div>
        <div class="tp-choices">${choice('auto','自动')}${choice('local','只用本地')}${choice('online','只用在线')}</div>
        <p class="tiny">${t('自动：装了本地模型就用本地，没装就用在线。')} ${e(online)}</p></div>`}
      ${searchField}</div>`
  }
  function localPanel(){
    const s=ml.state
    if(!s)return ml.error?`<p class="tp-warn">${icon('info',14)} ${e(statusText(ml.error))}</p>`:`<p class="busy"><i class="dot-loader"></i>${t('正在读取本地模型…')}</p>`
    const rt=s.runtime
    return `<p class="tiny">${t('本地模型下载到本机的工作目录，在页面里运行，画面不出本机；不装也可以用在线模型（AI 抠像只能在本机运行）。每个文件下载完都会校验大小和 sha256，对不上就不用。')}</p>
      ${ml.error?`<p class="error">${e(statusText(ml.error))}</p>`:''}${ml.note?`<p class="tiny">${e(ml.note)}</p>`:''}
      <div class="ml-list">${s.models.map(localCard).join('')}</div>
      ${rt?`<p class="tiny ml-runtime">${t('推理引擎：{0} · {1} · 许可 {2} · {3} · {4}',e(rt.label),mb(rt.size),e(rt.license),e(rt.source),rt.state==='ready'?t('已安装'):rt.state==='downloading'?t('下载中'):t('随第一个本地模型一起下载'))}</p>`:''}`
  }
  async function localAct(path,body,after){
    ml.busy=path;ml.error='';ml.note='';renderModels()
    try{const r=await api('/api/models/'+path,body);await after?.(r)}catch(err){ml.error=err.message}
    ml.busy='';await loadLocal();if(o.pages.is('models'))renderModels()
  }
  // ── LibTV MCP：把 qiye-app MCP 市场里的 LibTV 装成系统连接器，对话 / 智能体里就能直接用 LibTV ──
  // 和上面的「LibTV 账号」（本工作台生成用的 LibTV CLI）分开授权；授权由智能体内核在系统浏览器里完成，令牌不经过页面。
  const mc={state:null,loading:false,busy:'',error:'',note:'',confirm:false,login:false,timer:0}
  async function loadMcp(){
    mc.loading=true
    try{mc.state=await settings('mcpGet');mc.error=''}catch(err){mc.error=err.message}
    mc.loading=false
  }
  const mcpRepaint=()=>{if(o.pages.is('models')&&md.tab==='mcp')renderModels()}
  /** 授权进行中：每 2 秒看一次，直到智能体那边结束（最长约 6 分钟） */
  function pollMcpLogin(started=Date.now()){
    clearTimeout(mc.timer)
    mc.timer=setTimeout(async()=>{
      let st=null
      try{st=await settings('mcpLoginState')}catch{}
      await loadMcp()
      if(st?.running&&mc.state?.oauth!=='logged_in'&&Date.now()-started<9*60000){mcpRepaint();pollMcpLogin(started);return}
      mc.login=false
      if(mc.state?.oauth==='logged_in'){mc.note=t('LibTV MCP 已授权，正在测试连接…');mcpRepaint();await mcpAct('mcpTest',null,r=>{mc.note=r?.status==='ready'?t('LibTV MCP 已连接，可用工具 {0} 个。',r.tools.length):''})}
      else{mc.note='';mc.error=st?.result?.message||t('没有拿到 LibTV 的授权，请在浏览器里完成登录后再试。');mcpRepaint()}
    },2000)
  }
  async function mcpAct(method,payload,after){
    mc.busy=method;mc.error='';if(method!=='mcpTest')mc.note='';mcpRepaint()
    try{
      const r=await settings(method,payload)
      if(r?.unsupported)mc.state={unsupported:true}
      else if(r&&r.ok===false)mc.error=r.error||t('没有完成这个操作。')
      else{if(r&&'installed' in r)mc.state=r;await after?.(r)}
    }catch(err){mc.error=err.message}
    mc.busy='';mcpRepaint()
  }
  /** fresh：刚装好（宿主已经在重启智能体服务、会自己开授权页），不再额外触发重连 */
  async function mcpLogin(reopen,fresh){
    mc.error='';if(!reopen)mc.note=''
    try{
      const r=await settings('mcpLogin',reopen?{reopen:true}:fresh?{fresh:true}:{})
      if(r?.ok===false){mc.error=r.error;mcpRepaint();return}
      if(reopen){
        // 宿主那边的话（已重新打开 / 登录页还没准备好 / 没有等待中的登录页）原样给用户
        mc.note=r?.message||(r?.opened?t('已重新打开登录页。'):'')
        if(!r?.opened&&!r?.running){clearTimeout(mc.timer);mc.login=false}
        mcpRepaint();return
      }
      if(r?.loggedIn){await loadMcp();await mcpAct('mcpTest',null,x=>{mc.note=x?.status==='ready'?t('LibTV MCP 已连接，可用工具 {0} 个。',x.tools.length):''});return}
      mc.login=true
      mc.note=r?.opened?t('已在浏览器里打开 LibTV 授权页，请在 5 分钟内登录并同意授权。'):t('正在让智能体重新连接 LibTV，浏览器一般半分钟内弹出授权页（有对话在进行时会等它跑完）；请在 5 分钟内登录并同意授权。')
      mcpRepaint();pollMcpLogin()
    }catch(err){mc.error=err.message;mcpRepaint()}
  }
  /** 不再等这次授权（宿主那边的登录照常在后台结束；之后授权成功，再进这页就是已授权） */
  function mcpCancelLogin(){
    clearTimeout(mc.timer);mc.login=false;mc.note='';mc.error='';mcpRepaint()
  }
  // 授权前先登录 LibTV 网站：LibTV 授权页在网站登录过期时不会跳去登录（还显示旧账号，点「允许」没反应）。
  // 文案以 MCP 市场（totalclaw-mcp）条目 runtimes[].signin 为准，宿主没带过来时用这里的同款文字。
  const MCP_SIGNIN={url:'https://www.liblib.tv',label_zh:'先登录 LibTV 网站',note_zh:'授权前请先在浏览器里打开 liblib.tv 并登录（右上角显示头像，而不是「注册/登录」）。没登录时授权页可能还显示旧账号，点「允许」会没反应。'}
  function mcpSignin(){
    const g=mc.state?.signin
    const url=/^https:\/\/([a-z0-9-]+\.)*(liblib\.tv|libtv\.com|liblib\.art)\//i.test(String(g?.url||'')+'/')?g.url:MCP_SIGNIN.url
    return {url,label:g?.label_zh||MCP_SIGNIN.label_zh,note:g?.note_zh||MCP_SIGNIN.note_zh}
  }
  function mcpSigninStep(busy){
    const g=mcpSignin()
    return `<div class="tp-form"><p class="tiny"><b>1. ${e(t(g.label))}</b> ${e(t(g.note))}</p><div class="tp-actions"><button type="button" class="primary" data-tp="mcpSignin" ${busy?'disabled':''}>${icon('link',14)} ${t('打开 liblib.tv 登录')}</button></div><p class="tiny"><b>2. ${t('登录好了再授权')}</b></p></div>`
  }
  function mcpPanel(){
    const s=mc.state
    const intro=''
    const msg=`${mc.error?`<p class="error">${e(statusText(mc.error))}</p>`:''}${mc.note?`<p class="tiny" aria-live="polite">${e(mc.note)}</p>`:''}`
    if(!s)return intro+(mc.error?msg:`<p class="busy"><i class="dot-loader"></i>${t('正在读取 MCP 连接器…')}</p>`)
    if(s.unsupported)return intro+`<p class="tp-warn">${icon('info',14)} ${t('当前 qiye-app 版本不支持在工作台里安装 MCP，请升级 qiye-app，或到「连接器 → MCP 市场」里安装 LibTV。')}</p>`
    const busy=!!mc.busy||mc.login
    if(!s.installed)return intro+msg+`<div class="tp-actions"><button type="button" class="primary" data-tp="mcpInstall" ${busy?'disabled':''}>${mc.busy==='mcpInstall'?'<i class="dot-loader"></i> '+t('正在安装…'):icon('download',14)+' '+t('从 MCP 市场安装并授权')}</button></div>`
    const authed=s.oauth==='logged_in'
    const pill=!s.enabled?`<span class="pill">${t('已停用')}</span>`:authed?`<span class="pill green">${icon('check',12)} ${t('已授权')}</span>`:`<span class="pill">${t(s.oauth==='expired'?'授权已过期':'未授权')}</span>`
    const status=s.status==='ready'?t('已连接 · 可用工具 {0} 个',s.tools.length):s.status==='error'?t('连接出错'):''
    const actions=mc.login
      ?`<p class="busy"><i class="dot-loader"></i>${t('正在等你在浏览器里完成授权…')}</p><div class="tp-actions"><button type="button" class="soft" data-tp="mcpReopen">${icon('link',14)} ${t('浏览器没弹出或登录页关掉了？重新打开')}</button><button type="button" class="soft" data-tp="mcpCancel">${t('取消')}</button><button type="button" class="soft" data-tp="mcpSignin">${icon('link',14)} ${t('打开 liblib.tv 登录')}</button></div><p class="tiny">${t('点了「允许」没反应，或页面显示「保存凭据失败」？多半是浏览器里 LibTV 网站的登录过期了（网站右上角显示「注册/登录」）。先在 liblib.tv 重新登录，再点上面的「重新打开」。')}</p>`
      :mc.confirm?`<p class="tp-warn">${icon('info',14)} ${t('移除后对话里就用不了 LibTV MCP，授权也一起清掉；需要时可以再装。')}</p><div class="tp-actions"><button type="button" class="primary" data-tp="mcpRemove" ${busy?'disabled':''}>${icon('trash',14)} ${t('确认移除')}</button><button type="button" class="soft" data-tp="mcpRemoveCancel">${t('取消')}</button></div>`
      :`${authed?'':mcpSigninStep(busy)}<div class="tp-actions">${authed?'':`<button type="button" class="primary" data-tp="mcpLogin" ${busy?'disabled':''}>${icon('key',14)} ${t(s.oauth==='expired'?'重新授权':'授权 LibTV 账号')}</button>`}
        ${authed?`<button type="button" class="soft" data-tp="mcpTest" ${busy?'disabled':''}>${mc.busy==='mcpTest'?'<i class="dot-loader"></i> '+t('正在测试…'):icon('reload',14)+' '+t('测试连接')}</button>`:''}
        <button type="button" class="soft" data-tp="mcpRemove" ${busy?'disabled':''}>${icon('trash',14)} ${t('移除')}</button></div>`
    return intro+`<p class="tp-line">${pill}<b>${e(s.name||'LibTV')}</b>${status?`<span class="tiny">${e(status)}</span>`:''}</p>`
      +(s.lastError&&s.status==='error'?`<p class="error">${e(statusText(s.lastError))}</p>`:'')+msg+actions
      +(s.toolTimeoutMs&&s.toolTimeoutMs<600000?`<p class="tiny">${t('提示：这个连接器的调用超时只有 {0} 秒，生成视频可能等不完；移除后在这里重新安装会按 1200 秒。',Math.round(s.toolTimeoutMs/1000))}</p>`:'')
  }
  function renderModels(){
    const keys=o.keys()
    const mode=mediaChannel('mode')==='own'?'own':'libtv'
    const a=md.active
    // 泰途通道的免费自动选模型：界面显示 auto，实际值是 totalclaw-free（和系统设置页一致）
    const shown=m=>m==='totalclaw-free'?'auto':m
    const pname=id=>id==='totalclaw'?t('泰途'):md.providers.find(x=>x.id===id)?.name||id
    const mainLabel=a?`${pname(a.provider)} · ${shown(a.model)}`:(keys.hostModel||t('系统默认'))
    // 更换主模型（和 qiye-app「设置 → 模型」一致）：选服务 → 模型从这家的推荐列表下拉选，也可以「自定义模型」；
    // API Key 跟着服务变：已配置的显示打码后的 Key、留空沿用，没配置的必填
    const mainPv=()=>md.providers.find(x=>x.id===(md.mainProvider||a?.provider))||null
    const lang=String(currentLanguage()||'zh').slice(0,2)
    const modelName=m=>{const n=m.name||{};return n[lang]||n.zh||''}
    const savedModel=pv=>shown(pv.id===a?.provider?a?.model||'':pv.model||'')
    const modelOptions=pv=>{
      const list=[]
      if(pv.id==='totalclaw')list.push({id:'auto',label:t('auto（自动选模型）')})
      for(const m of pv.models||[]){const n=modelName(m);list.push({id:m.id,label:(n&&n!==m.id?`${n} · ${m.id}`:m.id)+(m.featured?' ★':'')})}
      const saved=savedModel(pv)
      if(saved&&!list.some(x=>x.id===saved))list.unshift({id:saved,label:saved})
      return list
    }
    const pickedModel=pv=>{
      const list=modelOptions(pv)
      const want=md.mainModel??(savedModel(pv)||pv.defaultModel||list[0]?.id||'')
      return want==='__custom'||list.some(x=>x.id===want)?want:'__custom'
    }
    const mainKeyField=pv=>{
      if(!pv||pv.keyless)return '<span></span>'
      // 已配置的把打码后的 Key 显示在输入框里（占位文字），和 qiye-app 设置页一样；没配置的提示必填
      const hint=pv.configured?(pv.keyMasked?t('已配置：{0}，留空就沿用',pv.keyMasked):t('已配置，留空就沿用已保存的 Key')):t('填写这个服务的 API Key')
      return `<label>${t('API Key')}<input class="input" id="mdMainKey" type="password" autocomplete="off" spellcheck="false" maxlength="400" placeholder="${e(hint)}"></label>`
    }
    const mainForm=(()=>{
      if(!md.editMain)return ''
      const pv=mainPv()
      if(!pv)return ''
      const options=modelOptions(pv),sel=pickedModel(pv),custom=sel==='__custom'
      const select=`<select class="input" id="mdMainModel">${options.map(x=>`<option value="${e(x.id)}" ${x.id===sel?'selected':''}>${e(x.label)}</option>`).join('')}<option value="__custom" ${custom?'selected':''}>${t('自定义模型…')}</option></select>`
      const customField=custom?`<label>${t('自定义模型名称')}<input class="input" id="mdMainName" value="${e(md.mainDraft??(options.some(x=>x.id===savedModel(pv))?'':savedModel(pv)))}" placeholder="${pv.id==='totalclaw'?t('填指定模型，如 deepseek-v4-flash'):e(pv.defaultModel||t('填这个服务的模型名称'))}"></label>`:'<span></span>'
      return `<div class="tp-form"><div class="tp-row2"><label>${t('服务')}<select class="input" id="mdMainProvider">${md.providers.map(x=>`<option value="${e(x.id)}" ${x.id===pv.id?'selected':''}>${e(pname(x.id))}${x.configured?' ✓':' '+t('（未配置）')}</option>`).join('')}</select></label>
          <label>${t('模型')}${select}</label></div>
        <div class="tp-row2">${mainKeyField(pv)}${customField}</div>
        <div class="tp-actions"><button type="button" class="primary" data-tp="saveMain" ${md.saving?'disabled':''}>${md.saving?'<i class="dot-loader"></i> '+t('正在验证并保存…'):icon('check',14)+' '+t('更换系统主模型')}</button><button type="button" class="soft" data-tp="editMain" data-value="">${t('取消')}</button><span class="tiny">${t('没配置过的服务填上 API Key 就能用（先验证再保存）；更换后整个系统（对话、各工作台）都用新的主模型，顶栏的通道也会跟着变。')}</span></div></div>`
    })()
    const text=keys.hostWriter
      ?`<p>${t('故事、分镜、提示词、AI 剪辑和图片识别都用系统主模型，不需要另填密钥。')}</p>${deepseekNotice()}<p class="tp-line"><span class="pill green">${icon('check',14)} ${t('系统主模型')}</span><b ${a?'':'id="hostModelName"'}>${e(mainLabel)}</b>${md.editMain||!md.loaded||!md.providers.length?'':`<button type="button" class="soft" data-tp="editMain" data-value="1">${icon('reload',14)} ${t('更换')}</button>`}</p>${mainForm}${deepseekForm()}${md.mainNote?`<p class="tiny">${e(md.mainNote)}</p>`:''}`
      :`<p>${t('单独运行时，文本模型用你自己的 DeepSeek 密钥。')}</p><p class="tp-line"><span class="pill ${keys.writer?'green':''}">${t(keys.writer?'已填写':'未填写')}</span><button type="button" class="soft" data-action="settingsDialog">${icon('key',15)} ${t('填写 DeepSeek 密钥')}</button></p>`
    const radio=(value,title,desc)=>`<label class="tp-opt ${mode===value&&md.tab!=='local'?'on':''}"><input type="radio" name="md-mode" data-tp-mode value="${value}" ${mode===value?'checked':''}><span><b>${t(title)}</b><small>${t(desc)}</small></span></label>`
    let body=''
    // 页签：自有模型时是各类型，LibTV 时是「LibTV 账号」；最后都有「本地模型」
    const local=md.tab==='local'
    const tabBtn=(value,label,on,dot)=>`<button type="button" role="tab" aria-selected="${on}" class="${on?'on':''}" data-tp="mdTab" data-value="${e(value)}">${e(label)}${dot?`<i class="tp-dot"></i>`:''}</button>`
    const tabRow=first=>first?`<div class="bc-tabs tp-tabs" role="tablist">${first}</div>`:''
    const kindTabs=on=>(md.kinds||[]).map(x=>tabBtn(x.kind,x.label.replace(/（.*）/,''),x.kind===on,!!x.activeProvider)).join('')
    if(local)body=localPanel()
    else if(mode==='libtv'&&md.tab==='mcp')body=tabRow(tabBtn('libtv',t('LibTV 账号'),false)+tabBtn('mcp',t('LibTV MCP'),true,mc.state?.oauth==='logged_in'))+`<div class="tp-sub2"><h3>${icon('plug',16)} ${t('LibTV MCP（对话里用）')}</h3><div class="mcp-panel">${mcpPanel()}</div></div>`
    else if(mode==='libtv')body=tabRow(tabBtn('libtv',t('LibTV 账号'),true)+tabBtn('mcp',t('LibTV MCP'),false,mc.state?.oauth==='logged_in'))+`<div class="tp-sub2"><h3>${icon('plug',16)} ${t('LibTV 个人账号')}</h3><div class="account-panel" id="accountPanel" aria-live="polite" data-resume="">${accountPanel(keys.account)}</div></div>`
    else if(!md.loaded)body=tabRow('')+`<p class="busy"><i class="dot-loader"></i>${t('正在读取系统的模型设置…')}</p>`
    else if(!md.kinds)body=tabRow('')+`<p class="tp-warn">${icon('info',14)} ${e(statusText(md.error)||t('读不到系统的模型设置。'))}</p>`
    else{
      const k=mdKind(),pv=k&&mdProvider(k)
      const tabs=kindTabs(k.kind)
      const cur=k.providers.find(p=>p.id===k.activeProvider)
      const fields=pv?pv.keys.map(f=>`<label>${e(f.label)}${f.required?' *':''}${sharedFrom(f)?` <span class="pill green tp-shared">${icon('check',12)} ${t('已同步系统主模型')}</span>`:''}<input class="input" data-md-env="${e(f.env)}" type="${f.secret?'password':'text'}" autocomplete="off" placeholder="${e(f.set?(f.masked||t('已填写，留空则不改')):sharedFrom(f)?t('留空：使用系统主模型「{0}」的密钥',sharedFrom(f)):(f.placeholder||''))}"></label>`).join(''):''
      const sync=syncable()
      const syncBar=sync.length?`<div class="tp-sync">${icon('key',15)}<span>${t('系统主模型的密钥也能用于：{0}',sync.map(x=>e(x.k.label.replace(/（.*）/,''))+'（'+e(x.p.label)+'）').join('、'))}</span><button type="button" class="primary" data-tp="syncMain" ${md.syncing||md.saving?'disabled':''}>${md.syncing?'<i class="dot-loader"></i> '+t('正在同步…'):t('一键同步并设为默认')}</button></div>`:''
      // 旧版企业助手给的服务清单不分国内 / 海外，也没有豆包 Seed Audio 等新服务（配音还不认「设置里的默认服务」）：提示升级
      const oldHost=md.kinds.length&&!md.kinds.some(regional)?`<p class="tp-warn">${icon('info',14)} ${t('当前企业助手版本较旧：这里的服务清单不分国内 / 海外，也没有豆包 Seed Audio 等新服务，配音也可能不按「语音合成」的默认服务走。请把企业助手升级到最新版。')}</p>`:''
      body=`${oldHost}${syncBar}${md.syncNote?`<p class="tiny">${e(md.syncNote)}</p>`:''}<div class="bc-tabs tp-tabs" role="tablist">${tabs}</div>
        <p class="tp-line"><span class="pill ${cur?'green':''}">${cur?icon('check',14)+' '+t('当前默认'):t('还没有设置默认')}</span>${cur?`<b>${e(cur.label)}${k.activeModel?' · '+e(k.activeModel):''}</b>`:''}</p>
        ${pv?`${regional(k)?regionBlock(k):''}<div class="tp-form"><div class="tp-row2"><label>${t('服务')}<select class="input" id="mdProvider">${inRegion(k).map(p=>`<option value="${e(p.id)}" ${p.id===pv.id?'selected':''}>${e(p.label)}${p.configured?' ✓':coverable(p)?' · '+t('可用主模型密钥'):''}</option>`).join('')}</select></label>
            ${pv.hasModel?modelField(k,pv):'<span></span>'}</div>
          ${fields?`<div class="tp-row2">${fields}</div>`:`<p class="tiny">${t('这个服务不需要填密钥。')}</p>`}
          ${pv.bestFor?`<p class="tiny">${e(pv.bestFor)}</p>`:''}${regional(k)?`<p class="tiny">${icon('key',12)} ${e(keyHint(pv))}</p>`:''}
          ${md.confirm?`<p class="tp-warn">${icon('info',14)} ${e(md.confirm)}</p>`:''}${md.note?`<p class="tiny">${e(md.note)}</p>`:''}${md.error?`<p class="error">${e(statusText(md.error))}</p>`:''}
          <div class="tp-actions"><button type="button" class="primary" data-tp="saveMedia" ${md.saving?'disabled':''}>${md.saving?'<i class="dot-loader"></i> '+t('正在验证并保存…'):icon('check',14)+' '+t(md.confirm?'仍然保存并设为默认':'保存并设为默认')}</button>
            <span class="tiny">${t('保存后系统「设置 → 模型」里同步生效；密钥只保存在本机。')}</span></div></div>`:`<p class="tiny">${t('这一类还没有可选的服务。')}</p>`}`
    }
    models.innerHTML=o.header('models')+`<main class="tp-main"><div class="tp-hero"><h1>${t('模型配置')}</h1><p class="tiny">${t('文本、图片、视频、音频各用什么模型，都在这里看和配；人脸检测、图文向量这类特殊模型也在这里下载。')}</p></div>
      <section class="tp-panel"><h2>${icon('text',17)} ${t('文本模型')}</h2>${text}</section>
      <section class="tp-panel"><h2>${icon('image',17)} ${t('图片 / 视频 / 音频 / 特殊模型')}</h2>
        <div class="tp-opts three">${radio('libtv','LibTV','用 LibTV 个人账号生成画面、视频和配乐')}${radio('own','自有模型','用自己的模型服务，在下面按类型配置')}<button type="button" class="tp-opt tp-opt-special ${local?'on':''}" data-tp="mdTab" data-value="local" aria-pressed="${local}"><span class="tp-opt-ico">${icon('layers',16)}</span><span><b>${t('特殊模型')}${ml.state?.models?.some(m=>m.state==='ready')?'<i class="tp-dot"></i>':''}</b><small>${t('人脸检测、图文向量等，按需下载到本机或改用在线')}</small></span></button></div>${body}
        ${mode==='own'&&!local?ownNote():''}</section></main>`
    // 从引导块过来：滚到对应模型并闪一下
    if(local&&ml.focus&&ml.state){
      const id=ml.focus;ml.focus='';ml.flash=id
      const card=models.querySelector('#ml-'+CSS.escape(id))
      card?.classList.add('focus');card?.scrollIntoView({block:'center',behavior:'smooth'})
      setTimeout(()=>{if(ml.flash===id){ml.flash='';models.querySelector('#ml-'+CSS.escape(id))?.classList.remove('focus')}},2600)
    }
  }
  /** 自有模型时「AI 文字成片」各步用什么：资产图 / 分镜图走 Seedream，镜头视频走 Seedance（型号、分辨率取宿主实际配置），配音配乐走 Seed Audio 1.5 */
  function ownNote(){
    const a=md.ark
    // 平台名、型号都取宿主实际配置（火山方舟或国际版 BytePlus），不写死某一家
    const flow=a?t('说明：「AI 文字成片」的资产图、分镜图用{0}的图片模型（{1}），镜头视频用视频模型（{2}，{3}，每镜 4–{4} 秒，更长的镜头需拆成两镜）。',t(a.platformName||'火山方舟'),a.imageModel,a.videoModel,a.resolution,a.maxDuration||15)
        +(a.audioModel?t('配音、配乐用音频模型（{0}）。',a.audioModel):t('这个平台还没有设置配音、配乐模型，配音、配乐请改用 LibTV。'))
      :t('说明：「AI 文字成片」的资产图、分镜图用自有图片模型，镜头视频用自有视频模型（每镜 4–15 秒），配音、配乐用自有音频模型。')
    const warn=a&&!a.ready?`<p class="tp-warn">${icon('info',14)} ${t(MODEL_SETUP_MESSAGE)}</p>`:''
    return `${warn}<p class="tiny tp-note">${e(flow)} ${t('「开始创作」里的 AI 视频生成、图片设计、AI 配音、AI 配乐也用这里配置的自有模型。')}</p>`
  }
  function readMedia(){
    const k=mdKind()
    const sel=models.querySelector('#mdProvider')
    if(k&&sel)md.provider[k.kind]=sel.value
  }
  async function saveMedia(){
    const k=mdKind(),pv=k&&mdProvider(k)
    if(!pv)return
    const env={}
    models.querySelectorAll('[data-md-env]').forEach(i=>{if(i.value.trim())env[i.dataset.mdEnv]=i.value.trim()})
    const model=models.querySelector('#mdModel')?.value.trim()
    const useMain=pv.keys.filter(f=>sharedFrom(f)&&!env[f.env]).map(f=>f.env)
    const confirmed=!!md.confirm
    md.saving=true;md.error='';md.note='';md.confirm=null;renderModels()
    try{
      const r=await settings('mediaSave',{kind:k.kind,provider:pv.id,env,...(useMain.length?{useMain}:{}),setDefault:true,...(pv.hasModel?{model:model||''}:{}),...(confirmed?{confirmUnverified:true}:{})})
      if(r?.ok){md.note=r.message||t('已保存并设为默认。');await loadModels();await loadKinds()}
      else if(r?.needsConfirm)md.confirm=(r.message||t('没能验证这个服务是否可用。'))+' '+t('确认无误可以仍然保存。')
      else md.error=r?.message||t('没有保存成功。')
    }catch(err){md.error=err.message}
    md.saving=false;renderModels()
  }
  /** 一键：没设默认、但能用主模型密钥的类型，逐个保存并设为默认（宿主照常验证；验证不了的说明原因，不硬存） */
  async function syncMain(){
    const list=syncable();if(!list.length)return
    md.syncing=true;md.syncNote='';md.error='';renderModels()
    const done=[],left=[]
    for(const {k,p} of list){
      try{
        const r=await settings('mediaSave',{kind:k.kind,provider:p.id,env:{},useMain:p.keys.filter(f=>sharedFrom(f)).map(f=>f.env),setDefault:true})
        if(r?.ok)done.push(k.label.replace(/（.*）/,''))
        else left.push(k.label.replace(/（.*）/,'')+'：'+(r?.message||t('没能验证这个服务是否可用')))
      }catch(err){left.push(k.label.replace(/（.*）/,'')+'：'+err.message)}
    }
    await loadModels();await loadKinds()
    md.syncing=false
    md.syncNote=[done.length?t('已用系统主模型的密钥配好并设为默认：{0}。',done.join('、')):'',left.length?t('没有配好：{0}。可以切到对应页签手动保存。',left.join('；')):''].filter(Boolean).join(' ')
    renderModels()
  }
  // ── DeepSeek 引导：系统默认的泰途模型写不出创作工作台要的长故事 / 分镜，这里提示并一步配好 DeepSeek 官方 ──
  const DS_MODELS=[['deepseek-v4-pro','DeepSeek V4 Pro（推荐）'],['deepseek-flash','DeepSeek Flash（更快、更省）']]
  function deepseekNotice(){
    const p=md.active?.provider
    if(!md.loaded||p==='deepseek'||md.ds.open)return ''
    const open=`<button type="button" class="soft" data-tp="dsOpen">${icon('key',14)} ${t('配置 DeepSeek')}</button>`
    if(p==='totalclaw')return `<div class="tp-ds-warn" role="note"><p class="tp-warn">${icon('info',14)} <span>${t('当前用的是泰途默认模型，创作工作台的故事、分镜这类长内容经常生成不出来。建议填写你自己的 DeepSeek API Key，改用 DeepSeek 官方模型。')}</span></p><div class="tp-actions">${open}</div></div>`
    return `<p class="tiny tp-line">${t('创作工作台推荐用 DeepSeek 官方模型（需要你自己的 DeepSeek API Key）。')} ${open}</p>`
  }
  function deepseekForm(){
    const d=md.ds
    if(!d.open)return ''
    return `<div class="tp-form" id="dsForm"><div class="tp-row2">
        <label>${t('DeepSeek API Key')}${md.dsConfigured?'':' *'}<input class="input" id="dsKey" type="password" autocomplete="off" spellcheck="false" placeholder="${e(md.dsConfigured?t('已填写，留空则沿用'):'sk-…')}" ${d.saving?'disabled':''}></label>
        <label>${t('模型名称')}<select class="input" id="dsModel" ${d.saving?'disabled':''}>${DS_MODELS.map(([v,l])=>`<option value="${v}" ${v===d.model?'selected':''}>${e(t(l))}</option>`).join('')}</select></label></div>
      <p class="tiny">${t('还没有 Key？到 DeepSeek 开放平台注册并创建：')} <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer">platform.deepseek.com ${icon('link',12)}</a></p>
      ${d.error?`<p class="error">${e(d.error)}</p>`:''}
      <div class="tp-actions"><button type="button" class="primary" data-tp="dsSave" ${d.saving?'disabled':''}>${d.saving?'<i class="dot-loader"></i> '+t('正在验证并保存…'):icon('check',14)+' '+t('验证并设为系统主模型')}</button><button type="button" class="soft" data-tp="dsClose" ${d.saving?'disabled':''}>${t('取消')}</button>
        <span class="tiny">${t('会先用这个 Key 试一次；通过后整个系统（对话、各工作台）都改用 DeepSeek，费用按你自己的 DeepSeek 账号计，密钥只保存在本机。')}</span></div></div>`
  }
  async function saveDeepseek(){
    const apiKey=models.querySelector('#dsKey')?.value.trim()||''
    const model=models.querySelector('#dsModel')?.value||md.ds.model
    md.ds.model=model
    if(!apiKey&&!md.dsConfigured){md.ds.error=t('请填写 DeepSeek API Key。');renderModels();models.querySelector('#dsKey')?.focus();return}
    md.ds.saving=true;md.ds.error='';md.mainNote='';renderModels()
    try{
      const r=await settings('deepseekSetup',{apiKey,model})
      if(!r?.ok){
        const why=String(r?.error||'').trim()
        throw new Error(r?.stage==='test'?t('这个 Key 没有通过验证：{0}',why||t('DeepSeek 没有响应')):why||t('系统没有接受这个模型'))
      }
      md.ds.open=false;md.editMain=false;await loadModels()
      md.mainNote=t('已改用 DeepSeek 官方 · {0}，顶栏的通道已同步。',model)
    }catch(err){md.ds.error=t('没有配置成功：{0}',statusText(err.message))}
    md.ds.saving=false;renderModels();o.onModels?.()
  }
  /** 从其它页面（如故事设定的提示）直接打开「模型配置」并展开 DeepSeek 表单 */
  function openDeepseek(){
    md.tab=md.tab==='local'?'image':md.tab
    md.ds.open=true;md.ds.error='';md.editMain=false
    void show('models').then(()=>{const f=models.querySelector('#dsForm');f?.scrollIntoView({block:'center',behavior:'smooth'});models.querySelector('#dsKey')?.focus()})
  }
  async function saveMain(){
    const provider=models.querySelector('#mdMainProvider')?.value||''
    const sel=models.querySelector('#mdMainModel')?.value||'__custom'
    let model=sel==='__custom'?models.querySelector('#mdMainName')?.value.trim()||'':sel
    if(provider==='totalclaw'&&(!model||model.toLowerCase()==='auto'))model='totalclaw-free'
    md.mainModel=sel;md.mainDraft=models.querySelector('#mdMainName')?.value??null
    if(!model){md.mainNote=t('请选择模型，或填写自定义模型名称。');renderModels();models.querySelector('#mdMainName')?.focus();return}
    const apiKey=models.querySelector('#mdMainKey')?.value.trim()||''
    const pv=md.providers.find(x=>x.id===provider)
    if(pv&&!pv.keyless&&!pv.configured&&!apiKey){md.mainNote=t('这个服务还没配置，请填写 API Key。');renderModels();models.querySelector('#mdMainKey')?.focus();return}
    md.saving=true;md.mainNote='';renderModels()
    try{
      const r=await settings('mainSet',{provider,model,...(apiKey?{apiKey}:{})})
      if(r&&r.ok===false)throw new Error(r.stage==='test'?t('这个 Key 没有通过验证：{0}',String(r.error||'').trim()||t('服务没有响应')):r.error||t('系统没有接受这个模型'))
      md.editMain=false;md.mainProvider='';md.mainModel=null;md.mainDraft=null;await loadModels()
      md.mainNote=t('系统主模型已更换，顶栏的通道已同步。')
    }catch(err){md.mainNote=t('没有更换成功：{0}',err.message)}
    md.saving=false;renderModels();o.onModels?.()
  }

  const renders={start:renderStart,slice:renderSlice,tool:renderTool,slides:renderSlides,skills:renderSkills,gen:renderGen,models:renderModels}
  function repaint(){const r=renders[o.pages.current];if(r)r()}
  async function show(name){
    if(!o.pages.show(name))return
    renders[name]()
    if(name==='start')void loadRecent()
    if(name==='skills'){await loadMine();if(o.pages.is(name))renders[name]()}
    if(name==='slice'||name==='tool'||name==='slides'){await Promise.all([loadLib(),name==='tool'&&tl.tool==='color'?loadLuts():null,name==='tool'&&(tl.tool==='platform'||tl.tool==='review')&&!tl.presets?loadPresets():null]);if(o.pages.is(name))renders[name]()}
    if(name==='gen'){await Promise.all([loadKinds(),loadBrand().catch(()=>{})]);if(o.pages.is(name))renders[name]()}
    if(name==='models'){o.onModels?.();await Promise.all([loadModels(),loadLocal()]);if(o.pages.is(name)){renders[name]();o.onModels?.()}}
  }
  async function loadLuts(){try{tl.luts=(await api('/api/media/luts')).luts||[]}catch{tl.luts=[]}}
  async function importLut(f){
    tl.lutBusy=true;tl.error='';renderTool()
    try{
      if(f.size>12*1024*1024)throw new Error(t('LUT 文件不能超过 12 MB。'))
      const r=await fetch('/api/media/lut?name='+encodeURIComponent(f.name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'text/plain'}),body:f})
      const d=await r.json().catch(()=>null)
      if(!r.ok)throw new Error(d?.error||t('LUT 导入失败。'))
      await loadLuts();tl.lut=d.lut.id
    }catch(err){tl.error=err.message}
    tl.lutBusy=false;renderTool()
  }
  // ── 每个功能的工作状态跟着项目走（work-state.mjs）：打开功能时换成当前项目里存的，改动后存回项目 ──
  const SL_KEYS=['id','prompt','count','min','max','brief','clips','on','folder','done','failed','coverEmbed','coverIntro']
  const TL_KEYS=['tool','id','ratio','mode','focus','scale','sharpen','denoise','level','loudness','target','brightness','contrast','saturation','temperature','deflicker','minPause','room','pad','fillers','lut','made','platforms','madeList','rplat','review','kcolor','kcustom','ksim','kbg','kmode','kai','kfmt','matte','follow']
  const SS_KEYS=['ratio','seconds','fade','motion','made','beat']
  const GN_KEYS=['kind','prompt','ratio','duration','tier','saved']
  const DEF={sl:pickState(sl,Object.keys(sl)),tl:pickState(tl,Object.keys(tl)),ss:pickState(ss,Object.keys(ss)),gn:pickState(gn,Object.keys(gn))}
  /** 生成结果太大（好几张大图、长音频）就只留素材库里的视频和模型名，别把项目记录撑爆 */
  const lightResult=r=>{
    if(!r)return null
    const keep={model:r.model||'',items:r.items||[],images:r.images||[],urls:r.urls||[],audio:r.audio||null,draft:r.draft||false}
    return JSON.stringify(keep).length<12e6?keep:{...keep,images:[],audio:null}
  }
  function remember(name){
    if(!o.work||!o.pages.is(name))return
    if(name==='slice')o.work.save('slice',pickState(sl,SL_KEYS))
    else if(name==='tool')o.work.save(tl.tool,pickState(tl,TL_KEYS))
    else if(name==='slides')o.work.save('slides',{...pickState(ss,SS_KEYS),files:ss.files.map(f=>({file:f.file})),music:ss.music?{file:ss.music.file,name:ss.music.name,seconds:ss.music.seconds}:null})
    else if(name==='gen')o.work.save('gen:'+gn.kind,{...pickState(gn,GN_KEYS),result:lightResult(gn.result)})
  }
  /** 正在处理时不换内容（换了正在跑的任务就对不上了），只打开页面 */
  const pageBusy=id=>id==='slice'?!!(sl.busy||sl.exporting):id==='slides'?!!ss.busy:id.startsWith('gen:')?!!(gn.busy||gn.polishing):TOOL_IDS.includes(id)?!!(tl.busy||tl.step):false
  const TOOL_IDS=['key','reframe','enhance','voice','color','tighten','platform','review']
  /** 打开一个功能页，内容换成当前项目里存的（没存过就是空白的新内容） */
  function openWork(id){
    const saved=o.work?.load(workKey(id))||null
    const busyNow=pageBusy(id)
    if(id==='slice'){if(!busyNow)restoreState(sl,DEF.sl,saved);void show('slice');return}
    if(id==='slides'){
      if(!busyNow){
        for(const f of ss.files)URL.revokeObjectURL(f.url)
        if(ss.music?.url)URL.revokeObjectURL(ss.music.url)
        restoreState(ss,DEF.ss,saved)
        ss.files=(saved?.files||[]).filter(f=>f?.file instanceof Blob).map(f=>({file:f.file,url:URL.createObjectURL(f.file)}))
        const m=saved?.music
        ss.music=m?.file instanceof Blob?{file:m.file,name:m.name||m.file.name||'',seconds:Number(m.seconds)||0,url:URL.createObjectURL(m.file)}:null
      }
      void show('slides');return
    }
    if(TOOL_IDS.includes(id)){
      if(!busyNow)restoreState(tl,DEF.tl,{...(saved||{}),tool:id})
      void show('tool');return
    }
    if(id.startsWith('gen:')){
      const kind=id.slice(4)
      if(!busyNow){
        const keep={kinds:gn.kinds,host:gn.host,checked:gn.checked}
        restoreState(gn,DEF.gn,saved||{kind,duration:GEN_KINDS[kind]?.duration?.[0]||5})
        Object.assign(gn,keep,{kind,result:saved?.result||null})
      }
      void show('gen');return
    }
    open(id)
  }
  function open(id){
    if(id==='story'){o.openStudio();return}
    if(id==='canvas'){o.openCanvas?.();return}
    if(id==='batch'){o.openBatch();return}
    if(id==='marketing'){o.openMarketing?o.openMarketing():o.openBatch();return}
    if(id==='edit'){o.openBatch({blank:true});return}
    if(id==='slice'){void show('slice');return}
    if(id==='slides'){void show('slides');return}
    if(id==='key'||id==='reframe'||id==='enhance'||id==='voice'||id==='color'||id==='tighten'||id==='platform'||id==='review'){tl.tool=id;tl.made='';tl.madeList=[];tl.review=null;tl.error='';void show('tool');return}
    if(id.startsWith('gen:')){gn.kind=id.slice(4);gn.result=null;gn.error=gn.hint='';gn.duration=GEN_KINDS[gn.kind].duration?.[0]||5;void show('gen')}
  }

  for(const page of [start,slice,tool,slides,skillsPage,gen,models]){
    page.addEventListener('click',async ev=>{
      const el=ev.target.closest('[data-tp]')
      if(!el||el.disabled)return
      const act=el.dataset.tp,val=el.dataset.value
      if(act==='start'){void show('start');return}
      // 从「开始创作」点开一个功能：先建项目（studio 弹「新建项目」），这次的内容都落在项目里
      if(act==='open'){if(o.newWork)o.newWork(val);else open(val);return}
      if(act==='models'){void show('models');return}
      if(act==='add'){page.querySelector('.tp-files')?.click();return}
      if(act==='toBatch'){o.openBatch();return}
      if(act==='tiles'){const row=page.querySelector('.tp-tiles');if(row)row.scrollBy({left:Number(val)*row.clientWidth*.8*(getComputedStyle(row).direction==='rtl'?-1:1),behavior:'smooth'});return}
      if(act==='coverNow'){
        // 用播放器当前画面：只把时间点交给本机服务，由 ffmpeg 按原尺寸取帧（不经过 canvas）
        const v=page.querySelector('video.tp-video')
        if(!v||v.dataset.id!==val||!(v.readyState>=1)){cv.id=val;cv.error=t('视频还没加载好，稍等再试。');repaint();return}
        v.pause()
        const at=v.currentTime
        await changeCover(val,t('正在取这一帧…'),()=>coverFromFrame(val,at));return
      }
      if(act==='coverUp'){page.querySelector('.tp-cover-file')?.click();return}
      if(act==='coverAuto'){await changeCover(val,t('正在按内容重新挑选…'),()=>coverReset(val));return}
      if(page===models){
        if(act==='mdTab'){md.tab=val;md.note='';md.error='';md.confirm=null;ml.confirm='';mc.confirm=false;renderModels();if(val==='local')void loadLocal().then(()=>{if(o.pages.is('models')&&md.tab==='local')renderModels()});if(val==='mcp')void loadMcp().then(mcpRepaint);return}
        if(act==='mcpInstall'){await mcpAct('mcpInstall',null,async r=>{if(r?.installed)await mcpLogin(false,true)});return}
        if(act==='mcpLogin'){await mcpLogin(false);return}
        if(act==='mcpReopen'){await mcpLogin(true);return}
        if(act==='mcpTest'){await mcpAct('mcpTest',null,r=>{mc.note=r?.status==='ready'?t('LibTV MCP 已连接，可用工具 {0} 个。',r.tools.length):''});return}
        if(act==='mcpCancel'){mcpCancelLogin();return}
        // 用系统浏览器打开：授权页也是在系统浏览器里开的，登录状态要在同一个浏览器里
        if(act==='mcpSignin'){if(window.parent!==window)window.parent.postMessage({type:'tvc:open-external',url:mcpSignin().url,purpose:'signin'},'*');else window.open(mcpSignin().url,'_blank','noopener');return}
        if(act==='mcpRemoveCancel'){mc.confirm=false;renderModels();return}
        if(act==='mcpRemove'){if(!mc.confirm){mc.confirm=true;renderModels();return}mc.confirm=false;await mcpAct('mcpRemove',{confirmed:true},()=>{mc.note=t('已移除 LibTV MCP。')});return}
        if(act==='mlInstall'){await localAct('install',{id:val});return}
        if(act==='mlCancel'){await localAct('cancel',{id:val});return}
        if(act==='mlRemoveCancel'){ml.confirm='';renderModels();return}
        if(act==='mlRemove'){if(ml.confirm!==val){ml.confirm=val;renderModels();return}ml.confirm='';await localAct('remove',{id:val,confirmed:true});return}
        if(act==='mlMode'){await localAct('prefs-save',{[el.dataset.key]:val});return}
        if(act==='mlSaveArk'){await saveArkKey(val==='confirm');return}
        if(act==='mlArkEdit'){ml.arkEdit=!!val;ml.arkConfirm='';renderModels();if(val)models.querySelector('#mlArkKey')?.focus();return}
        if(act==='mlSaveOnline'){const v=models.querySelector('#mlSearchModel')?.value.trim()||'';await localAct('prefs-save',{searchOnline:{model:v}},()=>{ml.note=v?t('已保存在线向量模型：{0}',v):t('已清空在线向量模型。')});return}
        if(act==='editMain'){md.editMain=!!val;md.mainDraft=null;md.mainModel=null;md.mainProvider='';md.mainNote='';if(val)md.ds.open=false;renderModels();return}
        if(act==='dsOpen'){md.ds.open=true;md.ds.error='';md.editMain=false;md.mainNote='';renderModels();models.querySelector('#dsKey')?.focus();return}
        if(act==='dsClose'){md.ds.open=false;md.ds.error='';renderModels();return}
        if(act==='dsSave'){await saveDeepseek();return}
        if(act==='saveMedia'){await saveMedia();return}
        if(act==='syncMain'){await syncMain();return}
        if(act==='saveMain'){await saveMain();return}
      }
      if(page===slice){
        if(act==='pick'){readSlice();if(sl.id!==val){sl.id=val;sl.clips=[];sl.on=[];sl.done=[];sl.error=''}renderSlice();return}
        if(act==='analyze'){try{await api('/api/media/analyze',{id:sl.id})}catch(err){sl.error=err.message}await loadLib();renderSlice();return}
        if(act==='slice'){await runSlice();return}
        if(act==='playClip'){const c=sl.clips[Number(val)],v=slice.querySelector('video');if(c&&v){sl.stopAt=c.start+c.seconds;v.currentTime=c.start;void v.play().catch(()=>{})}return}
        if(act==='exportClips'){await exportSlice();return}
        if(act==='coverOpen'){readSlice();sl.coverOpen=sl.coverOpen===Number(val)?-1:Number(val);renderSlice();return}
        if(act==='coverSet'){readSlice();const [i,j]=val.split(':').map(Number),c=sl.clips[i],x=c?.covers?.[j];if(x){c.cover=x.t;c.coverBy='manual';c.coverReason=''}renderSlice();return}
        if(act==='coverHere'){
          readSlice()
          const c=sl.clips[Number(val)],v=slice.querySelector('video')
          if(!c||!v||!v.videoWidth)return
          const at=Math.round(v.currentTime*100)/100
          if(at<c.start||at>c.start+c.seconds){sl.error=t('播放器当前画面不在这一条里：先点「试看」，停在想要的画面再选。');renderSlice();return}
          try{
            const cv=document.createElement('canvas'),h=360,w=Math.round(v.videoWidth*h/v.videoHeight/2)*2
            cv.width=w;cv.height=h;cv.getContext('2d').drawImage(v,0,0,w,h)
            const img=cv.toDataURL('image/jpeg',0.8)
            c.covers=[...c.covers.filter(x=>x.t!==at),{t:at,img,score:0}].sort((a,b)=>a.t-b.t);c.cover=at;c.coverBy='manual';c.coverReason='';sl.error=''
          }catch{sl.error=t('取不到当前画面，请从候选帧里选。')}
          renderSlice();return
        }
        if(act==='reveal'){try{await api(withProject('/api/batch-cut/reveal',o.work?.project()),{folder:sl.folder})}catch(err){sl.error=err.message;renderSlice()}return}
      }
      if(page===skillsPage){
        if(act==='skCat'){sk.cat=val;sk.q='';renderSkills();return}
        if(act==='ltOpenWeb'){openLibtvWeb(val);return}
        if(act==='skClose'){sk.open='';clearTimeout(lt.timer);lt.job=null;renderSkills();return}
        if(act==='ltConfirm'){lt.src=skillsPage.querySelector('#ltSrc')?.value||lt.src;lt.hdModel=skillsPage.querySelector('#ltHd')?.value||'';lt.confirm=!!val;renderSkills();return}
        if(act==='ltRun'){const x=allSkills().find(y=>y.id===val);if(x)await runLibtv(x);return}
        if(act==='skImport'){skillsPage.querySelector('#skFile')?.click();return}
        if(act==='skScanClose'){sk.scan=null;renderSkills();return}
        if(act==='skDelete'){try{await api('/api/skills/delete',{id:val});await loadMine()}catch(err){sk.scan={file:'',ok:false,checks:[{label:t('删除'),ok:false,detail:err.message}]}}renderSkills();return}
        if(act==='useSkill'){const x=allSkills().find(y=>y.id===val);if(!x)return;if(x.kind==='craft'){o.useSkill?.(x);return}openLibtv(x);renderSkills();skillsPage.querySelector('.sk-tip')?.scrollIntoView({block:'nearest',behavior:'smooth'});return}
      }
      if(page===slides){
        if(act==='addImages'){slides.querySelector('.tp-images')?.click();return}
        if(act==='addMusic'){slides.querySelector('.tp-music')?.click();return}
        if(act==='dropMusic'){if(ss.music)URL.revokeObjectURL(ss.music.url);ss.music=null;renderSlides();return}
        if(act==='sset'){const key=el.dataset.key;ss[key]=key==='seconds'?Number(val):val;renderSlides();return}
        if(act==='sleft'||act==='sright'){const i=Number(val),j=act==='sleft'?i-1:i+1;if(ss.files[j]){[ss.files[i],ss.files[j]]=[ss.files[j],ss.files[i]];renderSlides()}return}
        if(act==='sdrop'){const [x]=ss.files.splice(Number(val),1);if(x)URL.revokeObjectURL(x.url);renderSlides();return}
        if(act==='slideshow'){await runSlides();return}
      }
      if(page===tool){
        if(act==='pick'){if(tl.id!==val)tl.review=null;tl.id=val;renderTool();return}
        if(act==='plat'){const i=tl.platforms.indexOf(val);if(i>=0)tl.platforms.splice(i,1);else if(tl.platforms.length<5)tl.platforms.push(val);renderTool();return}
        if(act==='seek'){const v=tool.querySelector('video');if(v){v.pause();v.currentTime=Math.max(0,Number(val)||0);v.scrollIntoView({block:'nearest',behavior:'smooth'})}return}
        if(act==='toPlatform'){const k=tl.review?.platform;if(k)tl.platforms=[k];open('platform');return}
        if(act==='set'){const key=el.dataset.key;tl[key]=key==='scale'?Number(val):key==='follow'?val==='true':val;if(key==='follow'||key==='kmode')tl.need='';renderTool();return}
        if(act==='stopTrack'){tl.trackCtrl?.abort();return}
        if(act==='derive'){await runTool();return}
        if(act==='lutImport'){tool.querySelector('#tlLutFile')?.click();return}
        if(act==='lutDelete'){try{await api('/api/media/lut-delete',{id:tl.lut});tl.lut='';await loadLuts()}catch(err){tl.error=err.message}renderTool();return}
      }
      if(page===gen){
        if(act==='genReveal'){try{await api(withProject('/api/works/reveal',o.work?.project()),{})}catch(err){gn.error=err.message;renderGen()}return}
        if(act==='kind'){const p=gen.querySelector('#gnPrompt');if(p)gn.prompt=p.value;gn.confirm=false;gn.prevPrompt='';gn.polishNote='';open('gen:'+val);return}
        if(act==='brand'){const p=gen.querySelector('#gnPrompt');if(p)gn.prompt=p.value;await openBrandPanel({toast:o.toast});renderGen();return}
        if(act==='unpolish'){gn.prompt=gn.prevPrompt;gn.prevPrompt='';gn.polishNote='';renderGen();return}
        if(act==='polish'){
          const p=gen.querySelector('#gnPrompt');if(p)gn.prompt=p.value.slice(0,5000)
          if(!gn.prompt.trim()){gn.error=t('请先写提示词。');renderGen();return}
          const def=GEN_KINDS[gn.kind]
          gn.polishing=true;gn.error=gn.hint='';gn.polishNote='';renderGen()
          try{
            const r=await brandApi('polish',{text:gn.prompt,kind:def.text?'speech':gn.kind,ratio:def.ratio?gn.ratio:'',duration:Number(gn.duration)||5})
            gn.prevPrompt=gn.prompt;gn.prompt=r.prompt
            gn.polishNote=(r.usedBrand?t('已带上「{0}」的品牌资料。',r.brandName):'')+(r.notes||'')
          }catch(err){setFailure(gn,err.message,err.code)}
          gn.polishing=false;renderGen();return
        }
        if(act==='gset'){const p=gen.querySelector('#gnPrompt');if(p)gn.prompt=p.value;gn[el.dataset.key]=el.dataset.key==='duration'?Number(val):val;renderGen();return}
        if(act==='generate'){await runGen();return}
        if(act==='genCancel'){gn.confirm=false;renderGen();return}
        if(act==='genFinal'){await runFinal();return}
      }
    })
    page.addEventListener('change',ev=>{
      const el=ev.target
      if(el.classList.contains('tp-files')){
        const files=[...el.files];el.value=''
        void importFiles(files,async item=>{
          if(page===slice){sl.id=item.id;sl.clips=[];sl.on=[];try{await api('/api/media/analyze',{id:item.id})}catch{/* 可在页面上手动重试 */}}
          if(page===tool)tl.id=item.id
        })
        return
      }
      if(el.classList.contains('tp-cover-file')){const f=el.files?.[0],id=el.dataset.id;el.value='';if(f&&id)void changeCover(id,t('正在上传封面…'),()=>coverFromFile(id,f));return}
      if(el.classList.contains('tp-images')){const files=[...el.files];el.value='';addSlides(files);return}
      if(el.classList.contains('tp-music')){const f=el.files?.[0];el.value='';setMusic(f);return}
      if(el.id==='ssMotion'){ss.motion=el.checked;return}
      if(el.id==='ssFade'){ss.fade=el.checked;renderSlides();return}
      if(el.dataset.tpClip!==undefined){sl.on[Number(el.dataset.tpClip)]=el.checked;readSlice();renderSlice();return}
      if(el.id==='tlFocus'){tl.focus=Number(el.value);return}
      if(el.id==='tlDenoise'){tl.denoise=el.checked;return}
      if(el.id==='tlLoud'){tl.loudness=el.checked;renderTool();return}
      if(el.id==='tlFlicker'){tl.deflicker=el.checked;return}
      if(el.id==='tlFillers'){tl.fillers=el.checked;renderTool();return}
      if(el.id==='tlKeyCustom'){tl.kcustom=el.value;return}
      if(el.id==='tlKeyBg'){tl.kbg=el.value;return}
      if(el.id==='tlLut'){tl.lut=el.value;renderTool();return}
      if(el.id==='tlLutFile'){const f=el.files?.[0];el.value='';if(f)void importLut(f);return}
      if(el.dataset.tpMode!==undefined){setChannel('mode',el.value);if(md.tab==='local')md.tab='';renderModels();o.onModels?.();return}
      if(el.id==='mdProvider'){readMedia();md.note='';md.error='';md.confirm=null;renderModels()}
      if(el.id==='mdMainProvider'){md.mainProvider=el.value;md.mainModel=null;md.mainDraft=null;renderModels()}
      if(el.id==='mdMainModel'){md.mainDraft=models.querySelector('#mdMainName')?.value??md.mainDraft;md.mainModel=el.value;renderModels();if(el.value==='__custom')models.querySelector('#mdMainName')?.focus()}
      if(el.id==='dsModel'){md.ds.model=el.value}
    })
  }
  skillsPage.addEventListener('change',ev=>{
    if(ev.target.id!=='skFile')return
    const f=ev.target.files?.[0];ev.target.value=''
    if(f)void importSkill(f)
  })
  // 正在看「特殊模型」时点已选中的 LibTV / 自有模型：不会触发 change，这里切回去
  models.addEventListener('click',ev=>{const r=ev.target.closest?.('input[data-tp-mode]');if(r&&r.checked&&md.tab==='local'){md.tab='';renderModels()}})
  gen.addEventListener('input',ev=>{if(ev.target.id!=='gnPrompt')return;const h=gen.querySelector('#gnBrand');if(h)h.innerHTML=brandHint(ev.target.value)})
  skillsPage.addEventListener('input',ev=>{
    if(ev.target.id!=='skSearch')return
    sk.q=ev.target.value
    const pos=ev.target.selectionStart
    renderSkills()
    const box=skillsPage.querySelector('#skSearch');box.focus();box.setSelectionRange(pos,pos)
  })
  // 调色滑块：只改数字和预览，不整页重绘（拖动时不丢焦点）
  function colorPreview(){
    const v=tool.querySelector('video');if(!v)return
    if(tl.tool!=='color'){v.style.filter='';return}
    const warm=(6500-tl.temperature)/3500
    v.style.filter=`brightness(${1+tl.brightness}) contrast(${tl.contrast}) saturate(${tl.saturation}) sepia(${Math.max(0,warm)*0.35}) hue-rotate(${Math.min(0,warm)*-12}deg)`
  }
  tool.addEventListener('input',ev=>{
    const el=ev.target,key=el.dataset?.tlNum
    if(!key)return
    tl[key]=Number(el.value)
    const label=el.closest('.field')?.querySelector('.mono');if(label)label.textContent=el.value
    colorPreview()
  })
  // 打字、拖滑块、勾选这些不整页重绘的改动也存进项目（停手 0.4 秒后存一次）；输入框里的字先收进页面状态
  for(const [page,name] of [[slice,'slice'],[tool,'tool'],[slides,'slides'],[gen,'gen']]){
    let timer=0
    const later=()=>{clearTimeout(timer);timer=setTimeout(()=>{
      if(!o.pages.is(name))return
      if(name==='slice')readSlice()
      if(name==='gen'&&!gn.busy){const p=gen.querySelector('#gnPrompt');if(p)gn.prompt=p.value.slice(0,5000)}
      remember(name)
    },400)}
    page.addEventListener('input',later);page.addEventListener('change',later)
  }
  // 试看切片：播到这条的结尾就停
  slice.addEventListener('timeupdate',ev=>{const v=ev.target;if(sl.stopAt&&v.currentTime>=sl.stopAt){v.pause();sl.stopAt=0}},true)

  return {show,open,openWork,repaint,openModels,openDeepseek,mainProvider:()=>md.loaded?md.active?.provider||'':null,is:name=>o.pages.is(name)}
}
