// 「我的项目」独立页面（原来是弹出层）。按钮沿用 studio.mjs 的 data-action：openProject / deleteProject / newProject。
// 第一张固定是「默认项目」：没选项目时生成的作品（自有模型 / LibTV）都存在本机「默认项目」文件夹（/api/works/*），
// 点开是本页里的作品视图（不进创作工作台）：预览、打开文件夹、去剪辑、删除，以及「从 LibTV 拉取」。
import {t,currentLanguage,statusText,plural} from './locale.mjs'
import {icon} from './icons.mjs'
import {projectName,durationText} from './projects.mjs'
import {stages} from './templates.mjs'
import {coverStyle} from './project-cover.mjs'
import {coverUrl} from './media-cover.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {DEFAULT_FOLDER_ID,localFolders,canPickFolder,folderInfo,revealFolder,moveFolder,syncFolder} from './project-folders.mjs'
import {projectMediaFiles} from './projects.mjs'
import {WORK_TOOLS,workTool} from './work-state.mjs'

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const DEFAULT_COVER='/media/proj-4.webp'
const when=ms=>new Date(ms).toLocaleString(currentLanguage(),{dateStyle:'short',timeStyle:'short'})
async function api(path,body){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify(body||{})})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw new Error(data?.error||t('本机服务没有完成操作（{0}）。',r.status))
  return data
}

/** @param {{pages:ReturnType<import('./pages.mjs').createPages>, header:()=>string, openBatch?:()=>void}} o */
export function createProjectsPage(o){
  const page=o.pages.add('projects',document.createElement('div'),{repaint:()=>render()})
  page.id='projectsPage'
  let list=[],current='',query='',error='',view='list'
  // 默认项目：作品列表、删除确认、去剪辑中、LibTV 拉取
  const dw={count:null,works:null,error:'',confirm:'',busy:'',scope:'workbench',sync:null,timer:0}
  const blobs=new Map()
  // 每个项目的本机文件夹：位置、正在操作的项目、提示
  const pf={info:new Map(),busy:'',note:'',error:''}
  async function fileUrl(id){
    if(!blobs.has(id)){
      const r=await fetch('/api/works/file',{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify({id})})
      if(!r.ok){let m='';try{m=(await r.json()).error}catch{}throw new Error(m||t('作品文件读取失败。'))}
      blobs.set(id,URL.createObjectURL(await r.blob()))
    }
    return blobs.get(id)
  }

  function card(p){
    const name=projectName(p,t('未命名创意')),id=`data-value="${e(p.id)}"`,mine=p.id===current
    const stage=Math.max(0,Math.min(stages.length-1,Number(p.stage)||0))
    const done=Math.round(stage/Math.max(1,stages.length-1)*100)
    // 从「开始创作」某个功能建的项目：卡片写功能名，主按钮回到那个功能接着做
    const tool=workTool(p),toolName=t(WORK_TOOLS[tool]||'')
    // 「继续」+ 功能名：功能名以字母开头（AI 配音）时中间空一格
    const cont=t('继续{0}',(/^[A-Za-z]/.test(toolName)&&/^[\u4e00-\u9fff]/.test(t('继续{0}',''))?' ':'')+toolName)
    return `<article class="pp-card ${mine?'current':''}">
      <div class="pp-cover" aria-hidden="true" style="${e(coverStyle(p))}"><span>${e(name.slice(0,2))}</span>${mine?`<i class="pill green">${t('当前项目')}</i>`:''}</div>
      <div class="pp-body"><div class="pp-name"><b dir="auto" title="${e(name)}">${e(name)}</b><button type="button" class="soft pp-rename" data-action="renameProject" ${id} aria-label="${e(t('修改项目「{0}」的名称',name))}" title="${e(t('修改名称'))}">${icon('edit',13)}${t('改名')}</button></div>
        <p class="tiny">${tool==='canvas'?e(t('画布项目')):tool!=='story'?e(toolName):e(t(stages[stage]))+' · '+e(durationText(p.duration,t))} · ${new Date(p.updated).toLocaleString(currentLanguage(),{dateStyle:'short',timeStyle:'short'})}</p>
        ${tool==='story'?`<div class="pp-progress" title="${t('进度 {0}%',done)}"><i style="width:${done}%"></i></div>`:''}${folderRow(p.id)}</div>
      <div class="pp-actions">${tool==='canvas'
        // 从技能建的项目：主要内容在画布上
        ?`<button type="button" class="primary" data-dw="openCanvas" ${id} data-name="${e(name)}">${t('打开画布')}</button><button type="button" class="soft" data-action="openProjectStudio" ${id}>${t('在创作工作台打开')}</button>`
        :tool!=='story'?`<button type="button" class="primary" data-action="openProject" ${id}>${cont}</button>`
        :`<button type="button" class="${mine?'soft':'primary'}" data-action="openProject" ${id}>${t(mine?'继续编辑':'打开')}</button>`}
        <button type="button" class="soft project-delete" data-action="deleteProject" ${id} aria-label="${e(t('删除项目「{0}」',name))}">${t('删除')}</button></div></article>`
  }
  /** 固定第一张：默认项目（不能删、不能改名） */
  function defaultCard(){
    return `<article class="pp-card dw-card-pin">
      <div class="pp-cover" aria-hidden="true" style="background-image:linear-gradient(180deg,#0003,#0008),url('${DEFAULT_COVER}')">${icon('folder',30)}<i class="pill green dw-pill">${t('默认')}</i></div>
      <div class="pp-body"><b>${t('默认项目')}</b>
        <p class="tiny">${dw.count==null?t('没选项目时生成的作品都在这里'):plural(dw.count,'{0} 个作品',dw.count)} · ${t('自有模型和 LibTV 生成的都收在本机')}</p>${folderRow(DEFAULT_FOLDER_ID)}</div>
      <div class="pp-actions"><button type="button" class="primary" data-dw="open">${t('打开')}</button></div></article>`
  }

  /** 项目的本机文件夹：路径（悬停看全路径）+ 打开 + 更改位置（改过的可恢复默认） */
  function folderRow(id,wide=false){
    if(!localFolders())return ''
    const i=pf.info.get(id),busy=pf.busy===id,path=i?.path||''
    const missing=i&&i.custom&&!i.exists
    return `<div class="pp-folder${wide?' wide':''}${missing?' missing':''}">
      <span class="pp-folder-label">${icon('folder',13)}${t('存放位置')}</span>
      <span class="pp-folder-path" title="${e(path)}">\u200e${e(path||t('读取中…'))}\u200e</span>
      <span class="pp-folder-tools">
        <button type="button" class="soft" data-pf="reveal" data-value="${e(id)}" ${!i||busy?'disabled':''} title="${t('打开文件夹')}">${busy&&pf.busyAct==='reveal'?'<i class="dot-loader"></i>':icon('folder',13)} ${t('打开')}</button>
        ${canPickFolder()?`<button type="button" class="soft" data-pf="move" data-value="${e(id)}" ${!i||busy?'disabled':''}>${busy&&pf.busyAct!=='reveal'?'<i class="dot-loader"></i> '+t('正在搬移…'):t('更改位置')}</button>`:''}
        ${canPickFolder()&&i?.custom&&!busy?`<button type="button" class="linkbtn" data-pf="reset" data-value="${e(id)}">${t('恢复默认')}</button>`:''}
      </span>
      ${missing?`<p class="error">${t('找不到这个文件夹（移动硬盘没接上，或文件夹被移走了）。')}</p>`:''}</div>`
  }
  const nameOf=id=>id===DEFAULT_FOLDER_ID?t('默认项目'):projectName(list.find(p=>p.id===id)||{stories:[],brief:''},'')
  async function loadFolders(){
    if(!localFolders())return
    try{
      const all=[{id:DEFAULT_FOLDER_ID,name:''},...list.map(p=>({id:p.id,name:projectName(p,'')}))]
      for(const f of await folderInfo(all))pf.info.set(f.id,f)
    }catch(err){pf.error=err.message}
    if(o.pages.is('projects'))render()
  }
  /** 打开前先把浏览器里已有、文件夹里还没有的文件补上（以前生成的） */
  async function fillFolder(id){
    if(id===DEFAULT_FOLDER_ID)return
    await syncFolder(id,nameOf(id),await projectMediaFiles(id))
  }
  async function folderAction(act,id){
    pf.busy=id;pf.busyAct=act;pf.error='';pf.note='';render()
    try{
      if(act==='reveal'){
        await fillFolder(id)
        const r=await revealFolder(id,nameOf(id))
        if(r.missing)pf.error=t('找不到这个文件夹（移动硬盘没接上，或文件夹被移走了）。')
        else if(!r.opened)pf.note=r.path
        pf.info.set(id,{...pf.info.get(id),...r})
      }else{
        const r=await moveFolder(id,nameOf(id),{reset:act==='reset',current:pf.info.get(id)?.path||''})
        if(r&&!r.unchanged){
          pf.info.set(id,r)
          pf.note=t('「{0}」已搬到 {1}',nameOf(id)||t('未命名创意'),r.path)
          if(id===DEFAULT_FOLDER_ID){blobs.clear();dw.works=null;void loadWorks()}
          else await fillFolder(id)
        }
      }
    }catch(err){pf.error=err.message}
    pf.busy='';render()
  }
  function folderMessages(){
    return `${pf.error?`<p class="error">${e(pf.error)}</p>`:''}${pf.note?`<p class="dw-saved">${icon('check',14)} ${e(pf.note)}</p>`:''}`
  }

  function render(){
    if(page.hidden)return
    if(view==='works'){renderWorks();return}
    const shown=[...list].sort((a,b)=>b.updated-a.updated).filter(p=>!query||projectName(p,'').toLowerCase().includes(query.toLowerCase()))
    const pin=!query||t('默认项目').toLowerCase().includes(query.toLowerCase())
    page.innerHTML=o.header()+`<main class="pp-main">
      <div class="pp-top"><div><h1>${t('我的项目')}</h1><p class="tiny">${plural(list.length,'共 {0} 个项目，保存在当前浏览器中。',list.length)}</p></div>
        <div class="pp-tools"><label class="pp-search">${icon('search',15)}<input class="input" id="ppSearch" type="search" placeholder="${t('搜索项目名称')}" value="${e(query)}"></label>
        <button type="button" class="primary" data-action="newProject">${icon('plus',15)} ${t('新建项目')}</button></div></div>
      ${error?`<p class="error">${e(error)}</p>`:''}
      ${folderMessages()}
      ${shown.length||pin?`<div class="pp-grid">${pin?defaultCard():''}${shown.map(card).join('')}</div>`:
        `<div class="pp-empty">${icon('folder',30)}<p>${t(list.length?'没有匹配的项目。':'暂无项目。')}</p>${list.length?'':`<button type="button" class="primary" data-action="newProject">${icon('plus',15)} ${t('新建项目')}</button>`}</div>`}</main>`
  }

  // ── 默认项目的作品视图 ──
  const SOURCE={own:'自有模型',libtv:'LibTV'}
  const KIND={video:['film','视频'],image:['image','图片'],audio:['waveform','音频']}
  function workCard(w){
    const [ic,label]=KIND[w.kind]||KIND.video
    const confirm=dw.confirm===w.id,busy=dw.busy===w.id
    const thumb=w.thumb?`<img src="${e(w.thumb)}" alt="" loading="lazy">`:w.kind==='image'&&!w.missing?`<img data-dw-img="${e(w.id)}" alt="">`:`<span class="dw-ph">${icon(ic,30)}</span>`
    return `<article class="dw-card ${w.missing?'missing':''}">
      <button type="button" class="dw-thumb" data-dw="preview" data-value="${e(w.id)}" ${w.missing?'disabled':''} aria-label="${t('预览')}">${thumb}${w.kind==='video'&&!w.missing?`<i class="dw-play">${icon('play',18)}</i>`:''}<i class="dw-kind">${t(label)}</i></button>
      <div class="dw-body"><div class="dw-meta"><i class="dw-src ${w.source==='libtv'?'libtv':'own'}">${t(SOURCE[w.source]||'自有模型')}</i><small>${e(when(w.createdAt))}</small>${w.missing?`<i class="tp-tag bad">${t('素材库里已删除')}</i>`:''}</div>
        <p class="dw-prompt" dir="auto" title="${e(w.prompt||w.title)}">${e(w.prompt||w.title||t('（没有提示词）'))}</p></div>
      ${confirm?`<div class="dw-actions dw-confirm"><span class="tiny">${t(w.libraryId&&!w.file?'从默认项目移除？素材库里的视频会保留。':'删除这个作品和它的本机文件？')}</span>
          <button type="button" class="soft dw-danger" data-dw="removeYes" data-value="${e(w.id)}">${t('确认删除')}</button><button type="button" class="soft" data-dw="removeNo">${t('取消')}</button></div>`
        :`<div class="dw-actions"><button type="button" class="soft" data-dw="preview" data-value="${e(w.id)}" ${w.missing?'disabled':''}>${icon('eye',14)} ${t('预览')}</button>
          ${w.kind==='video'?`<button type="button" class="soft" data-dw="cut" data-value="${e(w.id)}" ${w.missing||busy?'disabled':''}>${busy?'<i class="dot-loader"></i>':icon('film',14)} ${t('去剪辑')}</button>`:''}
          <button type="button" class="soft" data-dw="reveal" title="${t('打开文件夹')}" aria-label="${t('打开文件夹')}">${icon('folder',14)}</button>
          <button type="button" class="soft" data-dw="remove" data-value="${e(w.id)}" title="${t('删除')}" aria-label="${t('删除')}">${icon('trash',14)}</button></div>`}</article>`
  }
  function syncBox(){
    const s=dw.sync,running=s?.state==='running'
    const status=!s||s.state==='idle'?'':running?`<p class="busy"><i class="dot-loader"></i>${e(s.message||t('正在拉取…'))}${s.boards?` <span class="tiny">${t('画布 {0}/{1} · 已下载 {2}',s.scanned,s.boards,s.pulled)}</span>`:''}</p>`
      :s.state==='failed'?`<p class="error">${e(statusText(s.error))}${/登录/.test(s.error||'')?` <button type="button" class="linkbtn" data-action="settings">${t('去模型配置')}</button>`:''}</p>`
      :`<p class="dw-saved">${icon('check',14)} ${e(s.message)}${s.failed?' '+t('{0} 个下载失败，可再拉一次。',s.failed):''}</p>`
    return `<section class="dw-sync"><div class="dw-sync-row"><b>${icon('download',16)} ${t('从 LibTV 拉取')}</b>
        <div class="tp-choices">${[['workbench','本工作台生成的'],['all','全部画布']].map(([v,l])=>`<button type="button" class="choice ${dw.scope===v?'selected':''}" data-dw="scope" data-value="${v}" ${running?'disabled':''}><b>${t(l)}</b></button>`).join('')}</div>
        <button type="button" class="primary" data-dw="sync" ${running?'disabled':''}>${running?'<i class="dot-loader"></i> '+t('拉取中…'):icon('download',15)+' '+t('开始拉取')}</button></div>
      <p class="tiny">${t('只读取你的 LibTV 个人画布并下载生成好的图片、视频、音频，不会生成、不扣额度；拉过的不会重复下载，每次最多 30 个，新的在前。')}</p>${status}</section>`
  }
  function renderWorks(){
    const works=dw.works
    page.innerHTML=o.header()+`<main class="pp-main dw-main">
      <div class="pp-top"><div class="dw-title"><button type="button" class="soft tp-back" data-dw="back">${icon('left',14)} ${t('我的项目')}</button>
          <div><h1>${t('默认项目')} <i class="pill green dw-pill">${t('默认')}</i></h1><p class="tiny">${t('没选项目时生成的作品都存在这里（本机「默认项目」文件夹）。')}${works?' '+plural(works.length,'共 {0} 个作品。',works.length):''}</p></div></div>
        ${localFolders()?'':`<div class="pp-tools"><button type="button" class="soft" data-dw="reveal">${icon('folder',15)} ${t('打开文件夹')}</button></div>`}</div>
      ${folderRow(DEFAULT_FOLDER_ID,true)}
      ${folderMessages()}
      ${syncBox()}
      ${dw.error?`<p class="error">${e(statusText(dw.error))}</p>`:''}
      ${works==null?`<p class="tiny">${t('正在读取作品…')}</p>`:works.length?`<div class="dw-grid">${works.map(workCard).join('')}</div>`
        :`<div class="pp-empty">${icon('folder',30)}<p>${t('还没有作品。在「开始创作 → AI 视频生成 / 图片设计」生成的作品会自动存进来，也可以从 LibTV 拉取。')}</p></div>`}</main>`
    // 没有缩略图的图片直接读原图
    for(const img of page.querySelectorAll('img[data-dw-img]'))void fileUrl(img.dataset.dwImg).then(u=>{img.src=u}).catch(()=>{})
  }
  async function loadCount(){
    try{dw.count=(await api('/api/works/list',{brief:true})).count}catch{dw.count=null}
    if(view==='list')render()
  }
  async function loadWorks(){
    try{const r=await api('/api/works/list');dw.works=r.works;dw.count=r.count;dw.error=''}catch(err){dw.error=err.message;dw.works??=[]}
    if(view==='works')render()
  }
  function pollSync(ms){
    clearTimeout(dw.timer)
    dw.timer=setTimeout(async()=>{
      const was=dw.sync?.pulled||0
      try{dw.sync=await api('/api/works/libtv-sync-status')}catch(err){dw.sync={state:'failed',error:err.message}}
      if(dw.sync.state==='running')pollSync(1500)
      if((dw.sync.pulled||0)>was||dw.sync.state!=='running')await loadWorks();else if(view==='works'&&o.pages.is('projects'))render()
    },ms)
  }
  function openWorks(){
    view='works';dw.confirm='';pf.note='';pf.error='';render()
    void loadWorks()
    // 上次的拉取还在跑就接着显示进度
    void api('/api/works/libtv-sync-status').then(s=>{if(s.state!=='idle'){dw.sync=s;if(s.state==='running')pollSync(1500);else if(view==='works')render()}}).catch(()=>{})
  }

  // 预览弹层：放在 body 上，页面重画不打断播放
  let modal
  function closePreview(){if(!modal)return;modal.querySelector('video,audio')?.pause();modal.remove();modal=null}
  async function preview(id){
    const w=dw.works?.find(x=>x.id===id);if(!w)return
    closePreview()
    modal=document.createElement('div')
    modal.className='dw-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true')
    modal.innerHTML=`<div class="dw-modal-box"><div class="dw-modal-head"><b dir="auto">${e(w.title||t('作品预览'))}</b><button type="button" class="iconbtn" data-dw-close aria-label="${t('关闭')}">${icon('close',14)}</button></div>
      <div class="dw-modal-media"><p class="busy"><i class="dot-loader"></i>${t('正在读取…')}</p></div>${w.prompt?`<p class="dw-modal-prompt" dir="auto">${e(w.prompt)}</p>`:''}</div>`
    modal.addEventListener('click',ev=>{if(ev.target===modal||ev.target.closest('[data-dw-close]'))closePreview()})
    document.body.append(modal)
    modal.querySelector('[data-dw-close]').focus()
    const box=modal.querySelector('.dw-modal-media'),mine=modal
    try{
      const u=await fileUrl(id)
      if(modal!==mine)return
      // 视频先显示封面（缩略图按内容挑帧；素材库里的视频换成原尺寸封面），首帧空白的也不会是一块空白
      box.innerHTML=w.kind==='video'?`<video src="${u}" controls autoplay playsinline ${w.thumb?`poster="${e(w.thumb)}"`:''}></video>`:w.kind==='image'?`<img src="${u}" alt="">`:`<audio src="${u}" controls autoplay></audio>`
      if(w.kind==='video'&&w.libraryId)void coverUrl({id:w.libraryId}).then(p=>{const v=box.querySelector('video');if(p&&v&&modal===mine)v.poster=p})
    }catch(err){if(modal===mine)box.innerHTML=`<p class="error">${e(err.message)}</p>`}
  }
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&modal)closePreview()})

  page.addEventListener('click',async ev=>{
    const fb=ev.target.closest('[data-pf]')
    if(fb){if(!fb.disabled&&!pf.busy)void folderAction(fb.dataset.pf,fb.dataset.value);return}
    const el=ev.target.closest('[data-dw]')
    if(!el||el.disabled)return
    const act=el.dataset.dw,val=el.dataset.value
    if(act==='open'){openWorks();return}
    if(act==='openCanvas'){o.openCanvas?.({id:val,name:el.dataset.name||''});return}
    if(act==='back'){view='list';pf.note='';pf.error='';closePreview();render();void loadCount();return}
    if(act==='preview'){void preview(val);return}
    if(act==='reveal'){try{await api('/api/works/reveal')}catch(err){dw.error=err.message;render()}return}
    if(act==='remove'){dw.confirm=val;render();return}
    if(act==='removeNo'){dw.confirm='';render();return}
    if(act==='removeYes'){
      dw.confirm=''
      try{await api('/api/works/remove',{id:val,confirmed:true});blobs.delete(val)}catch(err){dw.error=err.message}
      await loadWorks();return
    }
    if(act==='cut'){
      // 去剪辑：作品视频先收进素材库（已在素材库的直接用），再打开批量分剪
      dw.busy=val;render()
      try{await api('/api/works/to-library',{id:val});dw.busy='';o.openBatch?.()}catch(err){dw.busy='';dw.error=err.message;render()}
      return
    }
    if(act==='scope'){dw.scope=val;render();return}
    if(act==='sync'){
      try{dw.sync=await api('/api/works/libtv-sync',{scope:dw.scope,limit:30});dw.error=''}catch(err){dw.sync={state:'failed',error:err.message}}
      render()
      if(dw.sync.state==='running')pollSync(1200)
    }
  })
  page.addEventListener('input',ev=>{
    if(ev.target.id!=='ppSearch')return
    query=ev.target.value
    const pos=ev.target.selectionStart
    render()
    const box=page.querySelector('#ppSearch');box.focus();box.setSelectionRange(pos,pos)
  })

  return {
    get open(){return o.pages.is('projects')},
    /** 打开或刷新：传最新的项目列表和当前项目 id；view='works' 直接打开默认项目 */
    show(projects,currentId,message='',to='list'){
      list=projects;current=currentId;error=message;pf.note='';pf.error=''
      if(!o.pages.show('projects'))return false
      void loadFolders()
      if(to==='works'){openWorks();return true}
      view='list';closePreview()
      render();void loadCount()
      return true
    },
    refresh(projects,currentId){list=projects;current=currentId;render();void loadFolders()},
    fail(message){error=message;view='list';render()},
  }
}
