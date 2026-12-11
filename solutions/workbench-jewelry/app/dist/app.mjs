import {catalog,infoRows,validateSpec,applyTypePreset,typePresets} from './catalog.mjs'
import {icon} from './icons.mjs'
import {stage,mountStage} from './viewer.mjs'
import {mountModel} from './model-preview.mjs'

const $=s=>document.querySelector(s)
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const localHost=['127.0.0.1','localhost'].includes(location.hostname)
const localURL='http://127.0.0.1:43821'
const savedKeyMask='••••••••••••'
const apiBase=localHost?'':localURL
const clone=structuredClone
const firstTab=Object.keys(catalog)[0]
const emptyDraft=()=>validateSpec({idea:'',choices:{}})
const state={page:'studio',step:'design',projects:[],name:'',owner:'',tripoKeyConfigured:false,projectId:'',selected:'',tab:firstTab,sub:0,form:emptyDraft()}
const modal=$('#modal')
const photoViewer=$('#photo-viewer')
const photoCleanups=[]
let modalType='',selectedBoard='',busy=false,connecting=false,nextProject=false,projectRequest=null
let token=localStorage.getItem('forma-bridge')||'',previewCleanups=[],dialogCleanups=[],toastTimer,polling=false
const cache=new Map()
const hashParams=new URLSearchParams(location.hash.slice(1))
if(/^[a-f0-9]{64}$/.test(hashParams.get('bridge')||'')){
  token=hashParams.get('bridge');localStorage.setItem('forma-bridge',token);history.replaceState(null,'',location.pathname);connecting=true
}
// 嵌在 qiye-app 珠宝设计工作台里：宿主在地址里带固定的本机会话（重开不用重新连接账号）；LibTV 授权页交给宿主用系统浏览器打开
const embedded=(()=>{try{return window.parent!==window}catch{return true}})()
if(localHost&&/^[a-f0-9]{64}$/.test(hashParams.get('session')||'')){token=hashParams.get('session');history.replaceState(null,'',location.pathname+location.search)}
// 页面里的外链（LibTV 授权页、Tripo 国内站与阿里云百炼的控制台）：嵌入时交给宿主用系统浏览器打开
const externalHosts=/(^|\.)(liblib\.tv|liblib\.art|liblib\.cloud|tripo3d\.com|tripo3d\.ai|aliyun\.com)$/i
if(embedded)document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href^="https://"]')
  if(!link)return
  try{if(!externalHosts.test(new URL(link.href).hostname))return}catch{return}
  event.preventDefault()
  window.parent.postMessage({type:'forma:open-external',url:link.href},'*')
},true)
const activeProject=()=>state.projects.find(p=>p.id===state.projectId)
const activeItems=()=>activeProject()?.items||[]
const selected=()=>activeItems().find(i=>i.id===state.selected && i.kind==='design')
const selectedProposal=()=>activeItems().find(i=>i.kind==='board' && i.id===selectedBoard)
function selectBoard(board){
  state.selected=board.source
  selectedBoard=board.id
  state.step='board'
}
const projectKey=()=> 'forma-draft:'+state.owner+':'+state.projectId
function saveDraft(){try{localStorage.setItem(projectKey(),JSON.stringify(state.form))}catch{}}
function restoreDraft(){
  try{
    const raw=localStorage.getItem(projectKey())
    if(raw){state.form=validateSpec(JSON.parse(raw));return}
  }catch{}
  state.form=emptyDraft()
}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3300)}
const btn=(act,label,cls='btn',glyph='')=>'<button type="button" class="'+cls+'" data-act="'+act+'">'+(glyph?icon(glyph):'')+label+'</button>'
const waiting=i=>['generating','queued','downloading'].includes(i?.status)
const labelOf=i=>i?.name||i?.title||'款式图'
const metaOf=i=>[i?.spec?.choices.metal[0],i?.spec?.choices.stone[0]].filter(Boolean).join(' · ')
const statusText={queued:'等待生成',generating:'正在生成',downloading:'正在取图',recoverable:'等待取图',missingResult:'原节点暂无图片',insufficientCredits:'生图额度不足',failed:'生成失败',done:'已完成',deletePending:'删除待确认'}
function titleIcon(glyph,title){return '<h2><span class="heading-icon">'+icon(glyph,19)+'</span>'+title+'</h2>'}
async function api(path,data,options={}){
  let response
  try {response=await fetch(apiBase+'/api/'+path,{method:data===undefined?'GET':'POST',cache:'no-store',
    headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data===undefined?{}:{'Content-Type':'application/json'})},
    ...(data===undefined?{}:{body:JSON.stringify(data)})})}
  catch {throw Error('无法连接本机工作台。请启动本机服务，并允许浏览器访问本地网络。')}
  if(!response.ok){const result=await response.json().catch(()=>({}));throw Error(result.error||'请求失败，请重试。')}
  return options.blob?response.blob():response.json()
}
async function srcOf(item,projectId){
  if(item.url)return item.url
  const key=state.owner+'/'+projectId+'/'+item.id
  if(!cache.has(key))cache.set(key,api('file/'+projectId+'/'+item.id,undefined,{blob:true}).then(blob=>URL.createObjectURL(blob)).catch(e=>{cache.delete(key);throw e}))
  return cache.get(key)
}
function imageEl(item,cls=''){return '<img class="'+cls+'" data-photo="'+esc(item.id)+'" alt="'+esc(labelOf(item))+'" draggable="false">'}
function loadPhoto(img,item,projectId){
  if(item?.status==='done')srcOf(item,projectId).then(url=>{if(img.isConnected)img.src=url}).catch(()=>{img.alt='图片暂未加载'})
}
function hydrate(root,cleanups=previewCleanups){
  const p=activeProject()
  const items=new Map(p?.items.map(item=>[item.id,item]))
  const photos=root.querySelectorAll('img[data-photo]')
  const load=img=>{
    const cover=img.closest('[data-gallery-project]')
    if(!cover)return loadPhoto(img,items.get(img.dataset.photo),p?.id)
    const project=state.projects.find(project=>project.id===cover.dataset.galleryProject)
    if(project)loadPhoto(img,project.items.find(item=>item.id===img.dataset.photo),project.id)
  }
  if(photos.length && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries)if(isIntersecting){observer.unobserve(target);load(target)}
    },{rootMargin:'180px'})
    photos.forEach(img=>observer.observe(img))
    cleanups.push(()=>observer.disconnect())
  }else photos.forEach(load)
  for(const box of root.querySelectorAll('[data-view]')){
    const item=items.get(box.dataset.view)
    if(!item)continue
    srcOf(item,p.id).then(url=>{if(box.isConnected)cleanups.push(mountStage(box.querySelector('.stage'),url,labelOf(item)))}).catch(e=>toast(e.message))
  }
}
function openDialog(type,html,wide=''){
  dialogCleanups.splice(0).forEach(f=>f())
  modalType=type;modal.className=wide
  $('#dialog-content').innerHTML=html
  if(!modal.open)modal.showModal()
  hydrate($('#dialog-content'),dialogCleanups)
}
function closeDialog(){modal.close()}
modal.addEventListener('cancel',e=>{if(modal.getAttribute('aria-busy')==='true')e.preventDefault()})
modal.addEventListener('close',()=>{if(modal.open)return;dialogCleanups.splice(0).forEach(f=>f());modalType='';nextProject=false})
modal.addEventListener('click',e=>{if(e.target===modal && modal.getAttribute('aria-busy')!=='true')closeDialog()})
const dialogTop=title=>'<div class="dialog-top"><h2>'+title+'</h2><button data-act="close" class="icon-btn" aria-label="关闭">'+icon('close',18)+'</button></div>'
function errorInDialog(message){const target=$('#dialog-error');if(target)target.textContent=message;else toast(message)}
// 密钥在哪儿拿：两家的控制台和开通说明。嵌在工作台里点这些链接由宿主用系统浏览器打开（见上面的外链拦截）
const keyHelp={
  tripo:[['https://developers.tripo3d.com/zh/keys','Tripo 国内站控制台 · 新建 API Key'],['https://developers.tripo3d.com/zh/docs/quick-start','取密钥步骤与计费说明']],
  bailian:[['https://bailian.console.aliyun.com/?apiKey=1#/api-key','阿里云百炼控制台 · 新建 API-KEY'],['https://help.aliyun.com/zh/model-studio/tripo-3d-generation-guide','百炼上的 Tripo 3D：开通与计费']]
}
const externalLink=(href,label)=>'<a class="text-btn" href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+icon('expand',13)+'</a>'
function tripoSettings(){
  let content
  if(!localHost)content='<a class="text-btn" href="'+localURL+'/#account" target="_blank" rel="noopener">在本机设置 Tripo 密钥</a>'
  else if(!state.name)content='<p class="helper">连接 LibTV 账号后，即可为该账号设置密钥。</p>'
  else {
    // 建模服务二选一：Tripo 国内站（原生）或阿里云百炼上的 Tripo；两家的密钥分别保存，「使用中」的那家用于生成模型
    const mp=state.modelProvider||{active:'tripo',workspace:'',tripo:state.tripoKeyConfigured,bailian:false}
    const choice=state.providerChoice||mp.active,bailian=choice==='bailian',saved=!!mp[choice],inUse=saved&&mp.active===choice
    const names={tripo:'Tripo 官方（国内站）',bailian:'阿里云百炼'}
    content='<div class="provider-switch" role="radiogroup" aria-label="建模服务">'+['tripo','bailian'].map(p=>'<label class="'+(p===choice?'active':'')+'"><input type="radio" name="model-provider" value="'+p+'"'+(p===choice?' checked':'')+'>'+names[p]+(mp[p]&&mp.active===p?'<span class="provider-tag">使用中</span>':'')+'</label>').join('')+'</div>'+
      '<p class="helper provider-note">'+(bailian?'通过阿里云百炼调用 Tripo 3D：优先用最新的 H3.5，百炼尚未上架时自动用 H3.1。请使用华北 2（北京）地域的 API Key，费用计入百炼账号。':'直接调用 Tripo 国内站的最新模型 H3.5（预览版），费用计入 Tripo 账号。')+'</p>'+
      (saved?'':'<p class="helper key-hint">'+(bailian?'还没有密钥：在百炼控制台的「API-KEY」页新建，地域切到华北 2（北京）；首次使用还要在模型广场开通 Tripo 3D。':'还没有密钥：登录 Tripo 国内站控制台，在「API Keys」页新建。密钥只在创建时显示一次，请立刻复制。')+'</p>')+
      '<p class="provider-help">'+(keyHelp[choice]||keyHelp.tripo).map(([href,label])=>externalLink(href,label)).join('')+'</p>'+
      '<form class="tripo-key-form" data-provider="'+choice+'" data-saved="'+(saved?'1':'')+'"><div><label for="tripo-api-key">'+(bailian?'百炼 API Key':'国内站 API Key')+'</label><div class="tripo-key-field">'+
      '<input id="tripo-api-key" class="masked" type="text" '+(saved?'placeholder="'+savedKeyMask+'"':'required')+' autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" data-1p-ignore data-lpignore="true" aria-describedby="tripo-key-status">'+
      '<button type="button" class="icon-btn key-paste" aria-label="从剪贴板粘贴" title="从剪贴板粘贴" aria-controls="tripo-api-key">'+icon('paste',18)+'</button>'+
      '<button type="button" class="icon-btn key-eye" aria-label="显示密钥" title="显示密钥" aria-pressed="false" aria-controls="tripo-api-key">'+icon('eyeOff',18)+'</button></div></div>'+
      (bailian?'<div><label for="bailian-workspace">业务空间 ID（可选）</label><input id="bailian-workspace" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="64" placeholder="留空使用默认业务空间" value="'+esc(mp.workspace||'')+'"><p class="helper key-hint">只在用非默认业务空间时填，ID 在百炼控制台的业务空间里查看：'+externalLink('https://bailian.console.aliyun.com/#/workspace/list','打开业务空间管理')+'</p></div>':'')+
      '<button type="submit" class="btn compact">'+(saved&&!inUse?'验证并切换到此服务':'验证并保存')+'</button><output id="tripo-key-status" aria-live="polite">'+(inUse?'已配置密钥，正在使用。':saved?'已配置密钥。验证后切换为此服务。':'')+'</output></form>'
  }
  return '<details class="tripo-settings" open><summary>3D 建模服务</summary>'+content+'</details>'
}
async function saveTripoKey(event){
  event.preventDefault()
  const form=event.currentTarget,input=form.querySelector('input'),save=form.querySelector('[type=submit]'),feedback=form.querySelector('output')
  if(save.disabled)return
  const owner=state.owner,key=input.value.trim(),provider=form.dataset.provider||'tripo'
  const workspace=form.querySelector('#bailian-workspace')?.value.trim()||''
  save.disabled=true;input.readOnly=true;feedback.textContent='正在验证…'
  try{
    await api('tripo-key',{provider,workspace,...(!input.value && form.dataset.saved==='1'?{useSaved:true}:{key})})
    if(state.owner!==owner)return
    state.tripoKeyConfigured=true
    state.modelProvider={...(state.modelProvider||{}),active:provider,[provider]:true,...(provider==='bailian'?{workspace}:{})}
    state.providerChoice=provider
    document.dispatchEvent(new Event('tripo-key-saved'))
    if(state.page==='settings'){render();toast('密钥已验证并保存，3D 建模使用'+(provider==='bailian'?'阿里云百炼':'Tripo 官方（国内站）'))}
    else{input.required=false;input.placeholder=savedKeyMask;feedback.textContent='密钥已验证并保存在本机。'}
  }catch(err){feedback.textContent=err.message}
  finally{save.disabled=false;input.readOnly=false}
}
/** 嵌在 qiye-app 里时请宿主办事：发 {type,id,...}，等宿主回 {type:reply,id,...}；宿主回 error 或超时就失败 */
function askHost(type,reply,payload,timeoutMs,timeoutMessage='timeout'){
  return new Promise((resolve,reject)=>{
    const id=crypto.randomUUID()
    const finish=(fn,value)=>{clearTimeout(timer);window.removeEventListener('message',onMessage);fn(value)}
    const onMessage=ev=>{
      const d=ev.data
      if(ev.source!==window.parent||!d||d.type!==reply||d.id!==id)return
      if(d.error)finish(reject,Error(d.error));else finish(resolve,d)
    }
    const timer=setTimeout(()=>finish(reject,Error(timeoutMessage)),timeoutMs)
    window.addEventListener('message',onMessage)
    window.parent.postMessage({...payload,type,id},'*')
  })
}
/** 读剪贴板：嵌在 qiye-app 里时请宿主读（主进程 clipboard），宿主没回应再用浏览器剪贴板接口 */
function readClipboard(){
  const viaBrowser=()=>navigator.clipboard.readText()
  if(!embedded)return viaBrowser()
  return askHost('forma:clipboard-read','forma:clipboard-text',{},3000).then(d=>String(d.text||'')).catch(viaBrowser)
}
function mountKeyVisibility(form){
  const input=form.querySelector('input'),eye=form.querySelector('.key-eye'),save=form.querySelector('[type=submit]')
  const details=form.closest('details'),owner=state.owner
  let fromStorage=false,version=0
  // 图标表示当前状态：睁眼 = 密钥可见，闭眼（划线）= 已隐藏。输入框用文本框 + CSS 遮挡，不用 password：
  // macOS 在密码框获得焦点时开启「安全输入」，输入法和剪贴板工具都无法往里粘贴
  function display(visible){
    input.classList.toggle('masked',!visible)
    const action=visible?'隐藏密钥':'显示密钥'
    eye.title=action;eye.setAttribute('aria-label',action);eye.setAttribute('aria-pressed',String(visible))
    eye.innerHTML=icon(visible?'eye':'eyeOff',18)
  }
  function hide(){
    version++
    if(fromStorage){input.value='';fromStorage=false}
    display(false)
  }
  async function toggle(){
    if(!input.classList.contains('masked')){hide();return}
    if(input.value || form.dataset.saved!=='1'){display(true);return}
    if(save.disabled)return
    const attempt=version
    eye.disabled=true;save.disabled=true
    try{
      const result=await api('tripo-key/reveal',{owner,provider:form.dataset.provider||'tripo'})
      if(attempt!==version || !form.isConnected || !details.open || state.owner!==owner)return
      if(!input.value){input.value=result.key;fromStorage=true}
      display(true)
    }catch(err){if(attempt===version)form.querySelector('output').textContent=err.message}
    finally{eye.disabled=false;save.disabled=false}
  }
  const paste=form.querySelector('.key-paste')
  async function pasteKey(){
    let text=''
    try{text=await readClipboard()}catch{}
    text=String(text||'').replace(/\s+/g,'')
    const output=form.querySelector('output')
    if(!text){output.textContent='剪贴板里没有可粘贴的文字。也可以点输入框后按 ⌘V / Ctrl+V。';input.focus();return}
    input.value=text;fromStorage=false
    input.dispatchEvent(new Event('input',{bubbles:true}))
    input.focus()
    output.textContent='已粘贴，点「'+save.textContent+'」完成。'
  }
  const edited=()=>{fromStorage=false}
  const folded=()=>{if(!details.open)hide()}
  input.addEventListener('input',edited)
  eye.addEventListener('click',toggle)
  paste?.addEventListener('click',pasteKey)
  details.addEventListener('toggle',folded)
  return ()=>{
    hide();input.removeEventListener('input',edited)
    eye.removeEventListener('click',toggle);paste?.removeEventListener('click',pasteKey);details.removeEventListener('toggle',folded)
  }
}
// 模型设置是导航里的一个模块（页面），不再是右上角账号按钮弹出的对话框；页面右上角「返回」回到进来前的页面
let settingsFrom='studio'
function openSettings(){closeDialog();if(state.page!=='settings')settingsFrom=state.page;state.page='settings';render()}
async function leaveSettings(){
  state.page=settingsFrom==='album'&&!activeProject()?'library':settingsFrom||'studio';render()
  if(state.page!=='studio'&&state.owner)await refresh()
}
function settingsSection(){
  return '<section class="panel settings-panel">'+accountBody()+'</section>'
}
function mountSettings(cleanups){
  const form=$('#app .tripo-key-form')
  if(!form)return
  cleanups.push(mountKeyVisibility(form))
  form.addEventListener('submit',saveTripoKey)
  cleanups.push(()=>{form.reset();form.removeEventListener('submit',saveTripoKey)})
}
function accountBody(){
  const remoteSetup=!localHost&&!token
  let body
  if(remoteSetup)body='<p>启动本机工作台后，连接此网页即可使用自己的 LibTV 账号生成设计。</p><div class="dialog-actions"><a class="primary" href="'+localURL+'/pair">连接本机工作台</a><a class="btn" href="./forma-local.zip" download>下载本机工作台</a></div><p class="helper">解压后双击“启动工作台.cmd”。需要 Node.js 以及官方 LibTV CLI。</p>'
  else body='<p>'+(state.name?'当前连接账号为 <strong>'+esc(state.name)+'</strong>。':'使用本机 CLI 已登录的账号，或在 LibTV 官方页面授权一个账号。')+'</p><div class="account-options">'+btn('system-account','使用本机已登录账号','primary','user')+btn('login','登录其他 LibTV 账号','btn','link')+'</div><div id="authorize-link"></div>'
  return '<h3 class="account-section-title">LibTV 账号</h3>'+body+'<p class="dialog-error" id="dialog-error" role="alert"></p>'+(state.name?'<p>'+btn('disconnect','断开账号连接','text-btn')+'</p>':'')+(!localHost&&token?'<p><a class="text-btn" href="'+localURL+'">使用本机网页版</a></p><a class="text-btn" href="'+localURL+'/pair">重新配对本机服务</a>':'')+tripoSettings()
}
function newProject(){
  if(!state.name){nextProject=true;openSettings();toast('请先连接 LibTV 账号');return}
  projectRequest=crypto.randomUUID()
  openDialog('new',dialogTop('新建项目')+'<form id="project-form"><label for="project-name">项目名称</label><input id="project-name" required maxlength="60" autocomplete="off" placeholder="例如：鸢尾系列 · 秋冬订制"><p class="helper">同时在 LibTV 创建对应画布，保存本项目的所有款式及参数提案。</p><p class="dialog-error" id="dialog-error" role="alert"></p><div class="dialog-actions">'+btn('close','取消')+'<button class="primary" type="submit">'+icon('plus')+'创建项目</button></div></form>')
  $('#project-name').focus()
}
function pickProject(id){
  const project=state.projects.find(p=>p.id===id)||state.projects[0]
  state.projectId=project?.id||'';state.selected=project?.items.find(i=>i.kind==='design')?.id||'';state.step='design';selectedBoard=''
  restoreDraft()
  if(project)localStorage.setItem('forma-project:'+state.owner,project.id)
  else localStorage.removeItem('forma-project:'+state.owner)
  render()
}
// 项目关联的本机文件夹：生成的款式图、参数提案、三维模型副本放在这里；可以打开、更改位置、恢复默认位置
let editingFolder=''
function folderRow(p){
  const f=p.folder
  if(!f)return ''
  const id=esc(p.id),path=esc(f.path)
  if(editingFolder===p.id)return '<form class="project-folder folder-form" data-id="'+id+'"><label for="folder-path-'+id+'">项目文件夹位置</label>'+
    '<div class="folder-form-row"><input id="folder-path-'+id+'" name="path" value="'+path+'" autocomplete="off" spellcheck="false" required>'+
    '<button type="submit" class="btn compact">保存</button><button type="button" class="text-btn" data-act="cancel-folder">取消</button></div>'+
    '<small>填写完整路径。选的是空文件夹就直接使用，否则在里面新建同名项目文件夹，已有文件会一起搬过去。</small></form>'
  const missing=f.custom&&!f.exists
  return '<div class="project-folder'+(missing?' missing':'')+'">'+icon('folder',14)+
    (missing?'<span class="folder-missing">找不到文件夹：</span>':'')+'<span class="folder-path" title="'+path+'"><bdi dir="ltr">'+esc(f.display||f.path)+'</bdi></span>'+
    '<span class="folder-actions">'+
    (missing?'':'<button type="button" class="text-btn" data-act="reveal-folder" data-id="'+id+'">打开</button>')+
    '<button type="button" class="text-btn" data-act="change-folder" data-id="'+id+'">更改位置</button>'+
    (f.custom?'<button type="button" class="text-btn" data-act="reset-folder" data-id="'+id+'">恢复默认</button>':'')+
    '</span></div>'
}
async function moveFolder(projectId,body){
  const r=await api('project-folder/move',{projectId,...body})
  editingFolder=''
  await refresh().catch(()=>{})
  projectMenu()
  toast(r.unchanged?'位置没有变化':'项目文件夹已改到：'+r.path)
}
function projectMenu(){
  const rows=state.projects.map(p=>{
    const id=esc(p.id),name=esc(p.name)
    const info=p.deletePending?'等待重试删除':p.items.filter(i=>i.kind==='design'&&i.status==='done').length+' 款设计'
    const select='<button type="button" data-project="'+id+'">'+icon('folder')+'<span><strong>'+name+'</strong><small>'+info+'</small></span>'+(p.id===state.projectId?icon('check'):'')+'</button>'
    const remove='<button type="button" class="project-delete" data-act="delete-project" data-id="'+id+'" data-owner="'+esc(state.owner)+'" aria-label="删除项目「'+name+'」">'+icon('trash',15)+(p.deletePending?'重试删除':'删除')+'</button>'
    return '<div class="project-entry"><div class="project-row">'+select+remove+'</div>'+folderRow(p)+'</div>'
  })
  openDialog('projects',dialogTop('切换项目')+'<div class="project-list">'+(rows.join('')||'<p class="choice-note">暂无项目</p>')+'</div>'+btn('new','新建项目','primary','plus'))
}
function heading(){
  const studio=state.page==='studio'
  const album=state.page==='album'
  if(state.page==='settings')return '<div class="crumb"><span class="crumb-icon">'+icon('grid',14)+'</span> 工作空间 <span>/</span> 模型设置</div><div class="page-heading"><div><h1>模型设置</h1><p class="gallery-sub">连接生成用的 LibTV 账号，配置 3D 建模服务（Tripo 官方或阿里云百炼）。</p></div><div class="project-bar">'+btn('settings-back','返回','btn settings-back')+'</div></div>'
  const projectName=esc(activeProject()?.name)
  const trail=album?btn('library','项目图库','crumb-link')+'<span>/</span><span class="crumb-name">'+projectName+'</span>':'项目图库'
  const breadcrumb=studio?'':'<div class="crumb"><span class="crumb-icon">'+icon('grid',14)+'</span> 工作空间 <span>/</span> '+trail+'</div>'
  const switcher=studio && state.projectId?btn('projects',projectName+icon('chevron',14),'btn project-select','folder'):''
  const steps='<div class="steps"><button data-act="design-step" class="'+(state.step==='design'?'current':'')+'"><b>1</b>款式设计</button><i></i><button data-act="details" class="'+(state.step==='board'?'current':'')+'"><b>2</b>参数细节</button><i></i><button data-act="model-step" class="'+(state.step==='model'?'current':'')+'"><b>3</b>模型预览</button></div>'
  return breadcrumb+'<div class="page-heading"><div><h1>'+(album?projectName:studio?'戒指设计工作台':'项目图库')+'</h1>'+
    (studio?steps:album?'':'<p class="gallery-sub">查看项目中的款式图与参数提案。</p>')+'</div><div class="project-bar">'+switcher+btn('new','新建项目','btn','plus')+'</div></div>'
}
const metalImages={
  '足金':'fine-gold','18K黄金':'18k-yellow','18K白金':'18k-white','18K玫瑰金':'18k-rose',
  '18K双色黄白':'18k-yellow-white','18K双色玫白':'18k-rose-white','14K金':'14k-gold',
  '金银拼色':'gold-silver','Pt950铂金':'pt950','925银':'silver-925','泰银':'thai-silver'
}
function paramsHTML(){
  const groups=catalog[state.tab],g=groups[state.sub]||groups[0]
  return '<div class="param-tabs" role="tablist" aria-label="设计参数">'+Object.keys(catalog).map(t=>'<button role="tab" aria-selected="'+(t===state.tab)+'" data-tab="'+t+'" class="'+(t===state.tab?'active':'')+'">'+t+'</button>').join('')+'</div>'+
    '<div class="param-body">'+(groups.length>1?'<div class="subtabs">'+groups.map((g,i)=>'<button data-sub="'+i+'" class="'+(i===state.sub?'active':'')+'">'+g.name+'</button>').join('')+'</div>':'')+
    '<div class="choice-grid">'+g.values.map(v=>{
      const on=state.form.choices[g.field].includes(v)
      const image=g.field==='metal'
        ? './assets/metals/'+metalImages[v]+'.jpg'
        : './assets/options/'+g.field+'/'+encodeURIComponent(v)+'.jpg'
      return '<button type="button" class="choice '+(on?'on':'')+'" data-choice="'+esc(v)+'" aria-pressed="'+on+'">'+
        '<img class="choice-photo" src="'+image+'" alt="" draggable="false">'+
        '<span class="choice-name">'+esc(v)+'</span>'+
        (on?'<span class="choice-check">'+icon('check',10)+'</span>':'')+'</button>'
    }).join('')+'</div><div class="choice-note">'+(g.limit>1?'最多可选 '+g.limit+' 项':g.field==='type'?'单选 · 选中后带出这类戒指的推荐参数，已手动选过的项不变':'单选')+'</div></div>'
}
const categoryByField=new Map()
for(const [category,groups] of Object.entries(catalog)){
  for(const group of groups){
    categoryByField.set(group.field,category==='镶嵌'?group.name:category)
  }
}
function summaryHTML(){
  const tags=Object.entries(state.form.choices).flatMap(([field,values])=>values.map(value=>{
    const label=esc(value)
    const caption=esc(categoryByField.get(field))+'：'+label
    return '<span class="selected-tag" role="listitem"><span class="tag-label">'+caption+'</span>'+
      '<button type="button" class="remove-tag" data-field="'+esc(field)+'" data-remove-tag="'+label+
      '" aria-label="移除'+label+'">'+icon('close',10)+'</button></span>'
  }))
  const header='<div class="summary-title"><span>已选参数</span><button type="button" class="text-btn" data-act="clear-params"'+(tags.length?'':' disabled')+'>一键清除</button></div>'
  if(!tags.length)return header+'<small class="choice-note">暂无已选参数</small>'
  return header+'<div class="summary-tags" role="list" aria-label="已选参数">'+tags.join('')+'</div>'
}
function updateChoices(){
  saveDraft()
  $('#parameter-controls').innerHTML=paramsHTML()
  $('#selection').innerHTML=summaryHTML()
}
// 设计构想「AI 润色」：嵌在 qiye-app 里时可用（由宿主调主模型）；润色后可以撤销，回到润色前的原文
let polishing=false,ideaBeforePolish=null
function polishActions(){
  if(!embedded)return ''
  return '<div class="polish-actions">'+(ideaBeforePolish!==null&&!polishing?btn('undo-polish','撤销','text-btn polish-undo'):'')+
    '<button type="button" class="btn compact polish-btn" data-act="polish-idea"'+(polishing?' disabled aria-busy="true"':'')+' title="用 qiye-app 主模型按下方已选参数，把构想写成完整的设计描述；与参数冲突的内容以参数为准">'+icon('sparkle',15)+(polishing?'润色中…':'AI 润色')+'</button></div>'
}
function refreshPolishActions(){const old=$('.idea-section .polish-actions');if(old)old.outerHTML=polishActions();else $('.idea-section .section-head')?.insertAdjacentHTML('beforeend',polishActions())}
function askHostPolish(idea){
  return askHost('forma:polish','forma:polish-result',{idea,params:infoRows(state.form)},120000,'主模型响应超时，请稍后重试。').then(d=>String(d.idea||''))
}
function setIdea(text){
  state.form.idea=text.slice(0,1500);saveDraft()
  const box=$('#idea');if(box){box.value=state.form.idea;box.focus({preventScroll:true})}
  const counter=$('#counter');if(counter)counter.textContent=state.form.idea.length+' / 1500'
}
function editor(){
  return '<aside class="panel editor"><section class="idea-section"><div class="section-head">'+titleIcon('pen','设计构想')+polishActions()+'</div><div class="textarea-box"><textarea id="idea" maxlength="1500" aria-label="设计构想" placeholder="请简单描述你的构想或创意元素">'+esc(state.form.idea)+'</textarea><small id="counter">'+state.form.idea.length+' / 1500</small></div></section>'+
    '<section class="parameter-section"><div class="section-head">'+titleIcon('sliders','设计参数')+'</div><div id="parameter-controls">'+paramsHTML()+'</div></section>'+
    '<section class="selection" id="selection">'+summaryHTML()+'</section><div class="generate-footer">'+
    btn('generate','一键生成','primary generate')+'</div></aside>'
}
function rows(spec){return '<dl class="info-rows">'+infoRows(spec).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'}
function boardSidebar(){
  const s=selected(),board=selectedProposal(),spec=board?.spec||s?.spec
  const reference=s?'<div class="ref-tile">'+imageEl(s)+'<div><strong>'+esc(labelOf(s))+'</strong><small>'+esc(metaOf(s))+'</small></div></div>':
    '<div class="ref-tile"><div><strong>'+esc(board?.title?.replace(/ · 参数提案$/,''))+'</strong><small>原款式图已删除</small></div></div>'
  return '<aside class="panel editor board-editor"><div class="section-head">'+titleIcon('link','款式参考')+btn('design-step','返回款式','text-btn')+'</div>'+reference+
    (spec?'<div class="section-head">'+titleIcon('sliders','款式参数')+'</div>'+rows(spec)+'<div class="board-idea"><h3>设计构想</h3><p>'+esc(spec.idea||'无')+'</p></div>':'')+
    (s?.status==='done'?'<div class="generate-footer">'+btn('new-board','重新生成','primary generate')+'</div>':'')+'</aside>'
}
function emptyStage(){
  return '<div class="empty-stage">'+icon('image',34)+'<h3>等待第一组设计</h3><p>填写构想或选择参数，然后生成四张设计图。</p></div>'
}
function boardVersion(item){
  if(item.version!=null)return item.version
  const siblings=activeItems().filter(i=>i.kind==='board' && i.source===item.source)
  return siblings.length-siblings.findIndex(i=>i.id===item.id)
}
function resultTitle(item){
  if(item.kind!=='board')return item.title+(item.name?' · '+item.name:'')
  return item.title.replace(/ · 参数提案$/,'')+' · 提案 '+boardVersion(item)
}
function deleteButton(item){
  if(waiting(item))return ''
  return btn('delete-card',item.deletePending?'重试删除':'删除','card-action delete-card','trash')
}
// ── 生成倒计时 / 取图进度条 ──
// 预计时长按本机最近完成的同类图片算（中位数），没有记录时用默认值：款式图 75 秒、提案 100 秒、存原图 12 秒
const fmtClock=ms=>{const t=Math.max(0,Math.round(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function typicalMs(kind,phase){
  const done=state.projects.flatMap(p=>p.items).filter(i=>i.kind===kind&&i.status==='done')
    .sort((a,b)=>(a.doneAt||0)-(b.doneAt||0)).slice(-9)
  const spans=done.map(i=>phase==='generate'?(i.generatedAt&&i.startedAt?i.generatedAt-i.startedAt:0):i.downloadMs||0)
    .filter(ms=>ms>0&&ms<1800000).sort((a,b)=>a-b)
  const fallback=phase==='generate'?(kind==='board'?100000:75000):12000
  const median=spans.length?spans[Math.floor(spans.length/2)]:fallback
  return Math.min(phase==='generate'?600000:180000,Math.max(phase==='generate'?20000:4000,median))
}
// 卡片里不需要按钮的「等待中」统一画成进度条：排队、生成（倒计时）、存原图、自动重新取图
function progressStatus(item){
  const auto=autoRecovery.get(item.id)
  let phase,label,start=0,est=0
  if(item.status==='downloading'){phase='download';label='正在取图';start=item.downloadStartedAt||Date.now();est=typicalMs(item.kind,'download')}
  else if(item.status==='recoverable'&&auto&&!auto.exhausted){phase='retry';label='正在取图'}
  else if(waiting(item)&&item.startedAt){phase='generate';label='正在生成';start=item.startedAt;est=typicalMs(item.kind,'generate')}
  else if(waiting(item)){phase='queue';label=item.status==='queued'?'等待生成':'排队中'}
  else return ''
  return '<div class="design-card-status progress-status" data-phase="'+phase+'" data-start="'+start+'" data-est="'+est+'" data-attempt="'+(auto?.attempts||0)+'">'+
    icon(phase==='generate'||phase==='queue'?'clock':'image',24)+'<strong>'+label+'</strong>'+
    '<div class="gen-progress" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="100"><span></span></div><small class="gen-eta"></small></div>'
}
function paintProgress(root=document){
  for(const el of root.querySelectorAll('.progress-status')){
    const {phase}=el.dataset,start=Number(el.dataset.start),est=Number(el.dataset.est)
    const bar=el.querySelector('.gen-progress'),fill=bar.firstElementChild,eta=el.querySelector('.gen-eta')
    const elapsed=Date.now()-start
    let pct=null,text=''
    if(phase==='generate'){
      // 线性走到预计时间的 92%，超出后慢慢逼近 97%，不提前到 100%
      pct=elapsed<=est?elapsed/est*92:92+5*(1-Math.exp(-(elapsed-est)/est))
      text=elapsed<est?'预计还需 '+fmtClock(est-elapsed):'比预计稍慢，已用 '+fmtClock(elapsed)
    }else if(phase==='download'){
      pct=elapsed<=est?elapsed/est*90:90+8*(1-Math.exp(-(elapsed-est)/est))
      text='正在把原图存到本机…'
    }else if(phase==='retry'){text=Number(el.dataset.attempt)>1?'刚才没取到，正在第 '+el.dataset.attempt+' 次重试…':'正在从 LibTV 取回原图…'}
    else text='前面的图完成后自动开始'
    bar.classList.toggle('indeterminate',pct===null)
    if(pct===null){bar.removeAttribute('aria-valuenow');fill.style.width=''}
    else{const v=Math.max(2,Math.min(99,pct));fill.style.width=v.toFixed(1)+'%';bar.setAttribute('aria-valuenow',String(Math.round(v)))}
    if(eta.textContent!==text)eta.textContent=text
  }
}
setInterval(()=>{if(!document.hidden)paintProgress()},1000)
// 「等待取图」不再等用户点：页面自己去原节点取（只查询和下载，不扣额度），间隔 3、10、20、30、60、60 秒，都不成再显示「从原节点取图」
const autoRecovery=new Map(),autoRecoveryDelays=[3000,10000,20000,30000,60000,60000]
function scheduleAutoRecovery(){
  for(const project of state.projects)for(const item of project.items){
    if(item.status!=='recoverable'||item.deletePending){if(item.status==='done')autoRecovery.delete(item.id);continue}
    let entry=autoRecovery.get(item.id)
    if(!entry){entry={attempts:0,timer:0,running:false,exhausted:false};autoRecovery.set(item.id,entry)}
    if(entry.running||entry.timer||entry.exhausted)continue
    if(entry.attempts>=autoRecoveryDelays.length){entry.exhausted=true;render();continue}
    entry.timer=setTimeout(async()=>{
      entry.timer=0;entry.running=true;entry.attempts++
      $('[data-result="'+CSS.escape(item.id)+'"] .progress-status')?.setAttribute('data-attempt',String(entry.attempts))
      try{await api('recover',{projectId:project.id,id:item.id})}catch{}
      finally{entry.running=false;try{await refresh()}catch{};scheduleAutoRecovery()}
    },entry.attempts?autoRecoveryDelays[entry.attempts]:0)
  }
}
function resultCard(item){
  const name=esc(resultTitle(item))
  const board=item.kind==='board',ready=item.status==='done',id=esc(item.id)
  const selector=board?'<button type="button" class="select-proposal" data-act="select-proposal" aria-label="选择'+name+'" aria-pressed="'+(item.id===selectedBoard)+'"></button><span class="proposal-check" aria-hidden="true">'+icon('check',13)+'</span>':''
  const details=ready && !board?btn('card-details','生成提案','card-action','board'):''
  const model=ready && modelSource(item)?btn('card-model','预览模型','card-action','cube'):''
  const controls=details+model+deleteButton(item)
  const recovery=['missingResult','insufficientCredits'].includes(item.status)
    ? btn('recover','重新查询','btn compact')+btn('regenerate-missing','补生成此图','btn compact')
    : item.status==='recoverable'?btn('recover','从原节点取图','btn compact'):''
  const progress=progressStatus(item)
  const visual=ready
    ? '<button type="button" class="result-photo" data-zoom-photo="'+id+'" aria-label="放大查看'+name+'">'+imageEl(item)+'</button>'
    : progress || '<div class="design-card-status">'+icon(waiting(item)?'clock':'image',24)+'<strong>'+esc(statusText[item.status])+'</strong>'+(item.error?'<small>'+esc(item.error)+'</small>':'')+(recovery?'<div class="recovery-actions">'+recovery+'</div>':'')+'</div>'
  return '<article class="design-card" data-result="'+id+'" aria-label="'+name+'">'+selector+'<div class="design-card-image">'+visual+'</div><div class="design-card-caption"><h3>'+name+'</h3><p>'+esc(metaOf(item))+'</p>'+
    (controls?'<div class="design-card-actions">'+controls+'</div>':'')+'</div></article>'
}
function designPreview(){
  const items=activeItems().filter(i=>i.kind==='design')
  const count=items.filter(i=>i.status==='done').length
  const compare='<button data-act="compare" class="btn compact" '+(count<2?'disabled':'')+'>'+icon('compare',16)+'分屏对比</button>'
  return '<section class="panel preview design-preview"><div class="preview-head">'+titleIcon('frames','设计预览')+'<div class="preview-actions"><span class="design-count">'+items.length+' 款</span>'+compare+'</div></div>'+
    (items.length?'<div class="design-grid">'+items.map(item=>resultCard(item)).join('')+'</div>':emptyStage())+'</section>'
}
function boardPreview(){
  const boards=activeItems().filter(item=>item.kind==='board')
  const cards=boards.map(resultCard)
  return '<section class="panel preview design-preview board-preview"><div class="preview-head">'+titleIcon('board','参数提案')+'<span class="design-count">'+boards.length+' 张</span></div>'+
    (cards.length?'<div class="design-grid">'+cards.join('')+'</div>':'<p class="choice-note">当前项目暂无参数提案</p>')+'</section>'
}
function modelSource(item){
  const source=item?.kind==='board'?activeItems().find(i=>i.id===item.source):item
  return source?.kind==='design' && source.status==='done' && !source.deletePending?source:null
}
function enterModel(item){
  const source=modelSource(item)
  if(!source)return toast('请先选择一张已完成的原始款式图。')
  selectedBoard=item?.kind==='board'?item.id:''
  state.selected=source.id;state.step='model';render()
  $('.model-preview h2')?.scrollIntoView({block:'nearest'})
}
function modelWorkspace(){
  const source=selected()
  if(!source)return ''
  const boards=activeItems().filter(i=>i.kind==='board' && i.source===source.id && i.status==='done' && !i.deletePending)
  const board=boards.find(i=>i.id===selectedBoard)||boards[0]
  const thumbnail=(item,label)=>'<button type="button" class="ref-zoom" data-zoom-photo="'+esc(item.id)+'" aria-label="放大查看'+label+'">'+imageEl(item)+'<span>'+label+'</span></button>'
  return '<aside class="panel editor board-editor model-sidebar"><div class="section-head">'+titleIcon('link','款式参考')+btn('design-step','返回款式','text-btn')+'</div>'+
    '<div class="ref-tile model-refs"><div class="ref-thumbs">'+thumbnail(source,'款式设计')+(board?thumbnail(board,'参数细节'):'')+'</div><div><strong>'+esc(resultTitle(source))+'</strong><small>'+esc(metaOf(source))+'</small></div></div>'+
    '<div class="section-head">'+titleIcon('sliders','款式参数')+'</div>'+rows(source.spec)+
    '<div class="model-submit"><button type="button" class="primary generate" data-start-model disabled>生成模型</button></div></aside>'+
    '<section class="panel preview model-preview"><div class="preview-head">'+titleIcon('cube','模型预览')+'</div>'+modelStage()+'</section>'
}
function modelStage(){
  return '<div class="model-viewport"><div class="model-placeholder">'+icon('cube',44)+'<span role="status">正在读取模型状态</span></div>'+
    '<canvas hidden tabindex="0" aria-label="生成中的绿色粒子预览，方向键旋转，加减键缩放"></canvas>'+
    '<button hidden type="button" class="expand model-fullscreen" aria-label="全屏查看戒指" title="全屏查看戒指">'+icon('full',18)+'</button>'+
    '<span hidden class="model-gesture">拖动旋转 · 滚轮或双指缩放</span></div><div class="model-progress"><div hidden><strong class="model-status" role="status"></strong><span class="model-percent"></span></div>'+
    '<progress max="100" hidden aria-label="模型生成进度"></progress></div><p class="model-message" aria-live="polite"></p>'
}
function projectCard(project){
  const ready=project.items.filter(item=>item.status==='done')
  const designs=ready.filter(item=>item.kind==='design'),boards=ready.filter(item=>item.kind==='board')
  const covers=[...designs,...boards].slice(0,3)
  const cover=covers.length?covers.map(item=>imageEl(item)).join(''):icon('folder',38)
  return '<button type="button" class="project-card" data-gallery-project="'+esc(project.id)+'" aria-label="打开项目「'+esc(project.name)+'」">'+
    '<span class="project-cover" aria-hidden="true" data-count="'+covers.length+'">'+cover+'</span>'+
    '<span class="project-caption"><strong>'+esc(project.name)+'</strong><span>'+icon('frames',14)+'款式设计 '+designs.length+'<i></i>'+icon('board',14)+'参数细节 '+boards.length+'<i></i>'+icon('cube',14)+'款式模型 '+(project.modelIds?.length||0)+'</span></span></button>'
}
function projectIndex(){
  const projects=state.projects
  if(!projects.length)return '<section class="panel gallery-empty">'+icon('folder',32)+'<h3>暂无项目</h3>'+btn('new','新建项目')+'</section>'
  return '<section class="panel library-panel" aria-label="项目列表"><div class="project-grid">'+projects.map(projectCard).join('')+'</div></section>'
}
function albumSection(kind){
  const designs=kind==='design',models=kind==='model',project=activeProject()
  const label=models?'款式模型':designs?'款式设计':'参数细节'
  const items=project.items.filter(item=>models?item.kind==='design' && project.modelIds?.includes(item.id):item.kind===kind)
  const count=items.filter(item=>item.status==='done').length
  const compare=designs?'<button data-act="compare" class="btn compact" '+(count<2?'disabled':'')+'>'+icon('compare',16)+'分屏对比</button>':''
  const cards=items.map(item=>'<article class="gallery-entry" data-result="'+esc(item.id)+'"><button class="gallery-card" data-open="'+esc(item.id)+'"'+(item.status==='done'?' aria-haspopup="dialog"':'')+'><div>'+
    (item.status==='done'?imageEl(item):'<span>'+esc(statusText[item.status])+'</span>')+(models?'<small>'+icon('cube',14)+' 预览模型</small>':'')+'</div><strong>'+esc(resultTitle(item))+'</strong><p>'+esc(metaOf(item))+'</p></button>'+(models?'':deleteButton(item))+'</article>')
  return '<section class="panel library-panel album-section" aria-label="'+label+'" data-kind="'+kind+'"><div class="library-head">'+titleIcon(models?'cube':designs?'frames':'board',label)+
    '<div class="preview-actions"><span class="design-count">'+count+(models?' 个':' 张')+'</span>'+compare+'</div></div>'+
    (items.length?'<div class="gallery-grid">'+cards.join('')+'</div>':'<p class="choice-note">'+(models?'暂无已生成的款式模型':'暂无'+label+'图片')+'</p>')+'</section>'
}
function ringDialog(item,entryKind){
  const project=activeProject()
  const sourceId=item.kind==='board'?item.source:item.id
  const source=modelSource(item)
  const boards=project.items.filter(i=>i.kind==='board' && i.status==='done' && !i.deletePending &&
    (i.id===item.id || (sourceId && i.source===sourceId)))
  const hasModel=source && project.modelIds?.includes(source.id)
  const title=source?resultTitle(source):item.title.replace(/ · 参数提案$/,'')
  const panes=[]
  function pane(kind,label,html){
    return '<section class="ring-pane" data-kind="'+kind+'"'+(entryKind===kind?' data-entry':'')+'><h3>'+label+'</h3>'+html+'</section>'
  }
  function photo(i,label,thumbnail=false){
    const caption=thumbnail?'<span>'+esc(label)+'</span>':'<span class="ring-expand">'+icon('full',16)+'</span>'
    return '<button type="button" class="'+(thumbnail?'ring-thumb':'ring-image')+'" data-zoom-photo="'+esc(i.id)+'" aria-label="放大查看'+esc(label)+'">'+imageEl(i)+caption+'</button>'
  }
  if(boards.length){
    const main=item.kind==='board'?item:boards[0]
    const label='参数细节'+(boards.length>1?' · 提案 '+boardVersion(main):'')
    const others=boards.filter(i=>i.id!==main.id).map(i=>photo(i,'提案 '+boardVersion(i),true))
    panes.push(pane('board',label,photo(main,label)+(others.length?'<div class="ring-thumbs">'+others.join('')+'</div>':'')))
  }
  if(source)panes.push(pane('design','款式设计',photo(source,'款式设计')))
  if(hasModel)panes.push(pane('model','款式模型',modelStage()))
  openDialog('ring',dialogTop(esc(title))+(!source?'<p class="choice-note">原款式图已删除</p>':'')+
    '<div class="ring-assets">'+panes.join('')+'</div>','ring-dialog')
  if(hasModel)dialogCleanups.push(mountModel(modal.querySelector('.ring-pane[data-kind="model"]'),{projectId:project.id,source,api,savedOnly:true}))
}
function render(){
  previewCleanups.splice(0).forEach(f=>f())
  $('#nav-studio').innerHTML=icon('grid',16)+'设计工作台';$('#nav-library').innerHTML=icon('folder',17)+'项目图库'
  $('#nav-settings').innerHTML='<span class="account-dot '+(state.name?'online':'')+'"></span>模型设置'
  $('#nav-settings').title=state.name?'当前 LibTV 账号：'+state.name:'尚未连接 LibTV 账号'
  $('#nav-studio').classList.toggle('active',state.page==='studio');$('#nav-library').classList.toggle('active',['library','album'].includes(state.page));$('#nav-settings').classList.toggle('active',state.page==='settings')
  $('#app').innerHTML=heading()+(state.page==='settings'?settingsSection():state.page==='studio'?'<div class="workspace">'+(state.step==='model'?modelWorkspace():state.step==='board'?boardSidebar()+boardPreview():editor()+designPreview())+'</div>':state.page==='album'?albumSection('design')+albumSection('board')+albumSection('model'):projectIndex())
  paintProgress($('#app'))
  hydrate($('#app'))
  if(state.page==='settings')mountSettings(previewCleanups)
  if(state.page==='studio' && state.step==='model' && selected()){
    const source=selected()
    const projectId=state.projectId
    previewCleanups.push(mountModel($('.workspace'),{projectId,source,getSourceURL:()=>srcOf(source,projectId),api}))
  }
}
async function refresh(initial=false){
  const data=await api('state')
  const changed=JSON.stringify([state.projects,state.name,state.owner])!==JSON.stringify([data.projects,data.name,data.owner])
  state.name=data.name;state.owner=data.owner;state.projects=data.projects;state.tripoKeyConfigured=data.tripoKeyConfigured===true;state.modelProvider=data.modelProvider||null
  queueMicrotask(scheduleAutoRecovery)
  if(initial){if(state.page==='album')state.page='library';pickProject(localStorage.getItem('forma-project:'+state.owner));return}
  if(changed){
    if(!activeProject()){if(state.page==='album')state.page='library';pickProject();return}
    if(state.step==='board' && !selectedProposal()){
      const boards=activeItems().filter(i=>i.kind==='board')
      const next=boards.find(i=>i.source===state.selected)||boards[0]
      if(next)selectBoard(next)
      else selectedBoard=''
    }
    if(!selected() && !selectedProposal()){
      state.selected=activeItems().find(i=>i.kind==='design')?.id||''
      selectedBoard='';state.step='design'
    }
    if(state.page==='settings' && document.activeElement?.closest?.('.tripo-key-form'))return
    if(document.activeElement?.id==='idea'){
      const a=$('#idea').selectionStart,b=$('#idea').selectionEnd;render();$('#idea')?.focus({preventScroll:true});$('#idea')?.setSelectionRange(a,b)
    }else render()
  }
}
async function loginComplete(){
  await refresh(true)
  if(nextProject){nextProject=false;newProject()}
  else{closeDialog();if(state.page==='settings')render();toast('LibTV 账号已连接')}
}
let comparePair=[]
function compareDialog(first,second){
  const items=activeItems().filter(i=>i.kind==='design'&&i.status==='done')
  if(items.length<2)return toast('项目中需要两款已完成的设计。')
  const left=items.find(i=>i.id===first)||items.find(i=>i.id===state.selected)||items[0]
  const right=items.find(i=>i.id===second&&i.id!==left.id)||items.find(i=>i.id!==left.id)
  comparePair=[left.id,right.id]
  openDialog('compare',dialogTop('左右分屏对比')+'<div class="compare-grid">'+[left,right].map((item,idx)=>'<section><div class="compare-select"><label for="sel-'+idx+'">'+(idx?'右侧':'左侧')+'款式</label><select id="sel-'+idx+'" data-side="'+idx+'">'+items.map(i=>'<option value="'+i.id+'" '+(i.id===item.id?'selected':'')+'>'+esc(i.title+(i.name?' · '+i.name:''))+'</option>').join('')+'</select></div><div data-view="'+item.id+'">'+stage(esc(item.title),{expand:false})+'</div><p class="compare-meta">'+esc(metaOf(item)+' · '+(item.spec.choices.cut[0]||''))+'</p></section>').join('')+'</div>','wide')
}
let viewerFullscreen=false
function fullView(item=state.step==='board'?selectedProposal():selected()){
  if(item?.status!=='done')return
  const title=esc(item.kind==='board'?resultTitle(item):labelOf(item))
  photoViewer.querySelector('.dialog-box').innerHTML='<div class="dialog-top"><h2 id="photo-title">'+title+'</h2><button type="button" class="icon-btn" data-act="close-photo" aria-label="关闭原图">'+icon('close',18)+'</button></div>'+
    '<div data-view="'+esc(item.id)+'">'+stage('原图查看',{expand:false})+'</div>'
  photoViewer.showModal()
  hydrate(photoViewer,photoCleanups)
  // 这个对话框自己已经铺满视口，点图就是直接放大看原图。
  // 嵌在 qiye-app 工作台里时不要再请求全屏：全屏的是整个工作台页面（iframe），它进顶层后盖在对话框上面，
  // 得先按一次 Esc 退出全屏才看见原图。独立浏览器里仍然可以用整块屏幕，但全屏的元素必须是对话框自己。
  if(embedded || modal.open || document.fullscreenElement || !document.fullscreenEnabled)return
  photoViewer.requestFullscreen?.().then(()=>{
    viewerFullscreen=true
    if(!photoViewer.open)document.exitFullscreen().catch(()=>{})
  }).catch(()=>{})
}
photoViewer.addEventListener('close',()=>{
  photoCleanups.splice(0).forEach(cleanup=>cleanup())
  photoViewer.querySelector('.dialog-box').replaceChildren()
  if(viewerFullscreen && document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  viewerFullscreen=false
})
async function submitDesign(kind,again=false,s=selected()){
  const p=activeProject()
  if(!p){newProject();return}
  if(kind==='board'){
    if(!s || s.status!=='done')return toast('请先选定一张已完成的款式图。')
    const existing=p.items.find(i=>i.kind==='board'&&i.source===s.id&&i.status!=='failed'&&!i.deletePending)
    if(!again&&existing){selectBoard(existing);render();return}
  }
  if(!state.name){openSettings();toast('请先连接 LibTV 账号');return}
  const payload={kind,projectId:p.id,...(kind==='board'?{source:s.id,again}:{spec:clone(state.form)})}
  const attemptKey='forma-pending:'+state.owner+':'+p.id+':'+kind+(kind==='board'?':'+s.id:'')
  const pending=JSON.parse(sessionStorage.getItem(attemptKey)||'null')
  const requestId=pending?.payload===JSON.stringify(payload)?pending.requestId:crypto.randomUUID()
  const previousBoard=selectedBoard
  sessionStorage.setItem(attemptKey,JSON.stringify({requestId,payload:JSON.stringify(payload)}))
  const {ids}=await api('generate',{...payload,requestId})
  sessionStorage.removeItem(attemptKey)
  await refresh()
  if(state.projectId===p.id && (!again || (state.page==='studio' && state.step==='board' && selectedBoard===previousBoard))){
    if(kind==='design'){state.selected=ids[0];state.step='design'}else{state.selected=s.id;selectedBoard=ids[0];state.step='board'}
    render()
  }
  toast(kind==='design'?'四款设计已加入队列，每次生成两张':'已打开所选款式的参数提案')
}
function cardItem(el){
  const id=el.closest('[data-result]')?.dataset.result
  return activeItems().find(i=>i.id===id)
}
const actions={
  studio(){state.page='studio';render()},async library(){state.page='library';render();if(state.owner)await refresh()},'design-step'(){state.step='design';render()},
  'card-model'(el){enterModel(cardItem(el))},
  'model-step'(){
    const pick=state.step==='board' && selectedProposal()?selectedProposal():
      modelSource(selected()) || activeItems().find(i=>i.kind==='design' && modelSource(i))
    enterModel(pick)
  },
  'close-photo'(){photoViewer.close()},
  account:openSettings,settings:openSettings,'settings-back':leaveSettings,projects:projectMenu,new:newProject,close:closeDialog,fullscreen:()=>fullView(),compare:()=>compareDialog(),
  'clear-params'(){
    for(const field of Object.keys(state.form.choices))state.form.choices[field]=[]
    updateChoices()
  },
  generate:()=>submitDesign('design'),
  'select-proposal'(el){
    const board=cardItem(el)
    if(!board || board.kind!=='board' || board.id===selectedBoard)return
    selectBoard(board)
    $('.board-preview [aria-pressed="true"]')?.setAttribute('aria-pressed','false')
    el.setAttribute('aria-pressed','true')
    $('.board-editor').outerHTML=boardSidebar()
    const img=$('.board-editor .ref-tile img')
    if(img)loadPhoto(img,selected(),state.projectId)
  },
  'delete-card'(el){
    const item=cardItem(el)
    if(!item || waiting(item))return
    const target='<button type="button" class="primary confirm-delete" data-act="confirm-delete" data-id="'+esc(item.id)+'" data-project-id="'+esc(state.projectId)+'" data-owner="'+esc(state.owner)+'">确认删除</button>'
    openDialog('delete',dialogTop('删除图片')+(item.status==='done'?imageEl(item,'delete-preview'):'')+
      '<p>确认删除「'+esc(resultTitle(item))+'」？这会移除项目中的原图和 LibTV 画布上的对应节点。</p>'+
      '<p class="dialog-error" id="dialog-error" role="alert"></p><div class="dialog-actions">'+btn('close','取消')+target+'</div>')
    modal.querySelector('.dialog-actions [data-act="close"]').focus()
  },
  'delete-project'(el){
    const project=state.projects.find(p=>p.id===el.dataset.id)
    if(!project || el.dataset.owner!==state.owner)return
    const confirm='<button type="button" class="primary confirm-delete" data-act="confirm-delete" data-project-id="'+esc(project.id)+'" data-owner="'+esc(state.owner)+'">确认删除</button>'
    openDialog('delete-project',dialogTop('删除项目')+'<p>确认删除「'+esc(project.name)+'」？LibTV「画布项目」中的对应项目「'+esc(project.remoteName||project.name)+'」将移入回收站。本机保存的款式图、参数提案和模型也会一并删除。</p>'+
      '<p class="dialog-error" id="dialog-error" role="alert"></p><div class="dialog-actions">'+btn('projects','取消')+confirm+'</div>')
    modal.querySelector('[data-act="projects"]').focus()
  },
  async 'confirm-delete'(el){
    const {id,projectId,owner}=el.dataset
    const wholeProject=modalType==='delete-project'
    if(owner!==state.owner || (!wholeProject && (modalType!=='delete' || projectId!==state.projectId)))return
    modal.setAttribute('aria-busy','true')
    const cancelButtons=modal.querySelectorAll('[data-act="close"],[data-act="projects"]')
    cancelButtons.forEach(button=>button.disabled=true)
    el.textContent='正在删除…'
    try {
      if(wholeProject){
        await api('delete-project',{projectId,owner,confirmed:true})
        localStorage.removeItem('forma-draft:'+owner+':'+projectId)
        const prefix='forma-pending:'+owner+':'+projectId+':'
        for(const key of Object.keys(sessionStorage))if(key.startsWith(prefix))sessionStorage.removeItem(key)
      }else await api('delete',{projectId,id})
      const photoPrefix=owner+'/'+projectId+'/'
      for(const [key,url] of cache){
        if(wholeProject ? key.startsWith(photoPrefix) : key===photoPrefix+id){
          url.then(value=>URL.revokeObjectURL(value)).catch(()=>{})
          cache.delete(key)
        }
      }
      await refresh()
      if(el.isConnected){
        if(wholeProject){projectMenu();modal.querySelector('[data-project],[data-act="new"]')?.focus()}
        else closeDialog()
      }
      toast(wholeProject?'已从工作台和 LibTV 项目列表中删除':'已从 LibTV 和项目中删除图片')
    }catch(err){
      await refresh().catch(()=>{})
      throw err
    }finally{
      modal.removeAttribute('aria-busy');cancelButtons.forEach(button=>button.disabled=false);el.textContent='确认删除'
    }
  },
  'card-details'(el){const item=cardItem(el);if(item?.kind==='design')return submitDesign('board',false,item)},
  details(){
    const board=selectedProposal()||activeItems().find(i=>i.kind==='board')
    if(!board)return toast('请在款式卡片内点击「生成提案」。')
    selectBoard(board);render()
  },
  'new-board':()=>submitDesign('board',true),
  async 'polish-idea'(){
    const idea=($('#idea')?.value||state.form.idea).trim()
    // 构想空着也能润色：只要选了参数，就按参数写一段描述
    const picked=Object.values(state.form.choices).some(v=>v.length)
    if(!idea&&!picked){toast('先写几个字的设计构想，或在下方选好参数，再让 AI 润色');$('#idea')?.focus();return}
    if(polishing)return
    polishing=true;refreshPolishActions()
    try{
      const text=(await askHostPolish(idea)).trim()
      if(!text)throw Error('主模型返回的内容为空，请重试。')
      ideaBeforePolish=idea;setIdea(text);toast('已用 qiye-app 主模型润色，可点「撤销」恢复原文')
    }catch(err){toast(err.message)}
    finally{polishing=false;refreshPolishActions()}
  },
  async 'reveal-folder'(el){
    const r=await api('project-folder/reveal',{projectId:el.dataset.id})
    if(r.missing)toast('找不到这个文件夹，可点「更改位置」重新选择')
    else if(!r.opened)toast('文件夹位置：'+r.path)
  },
  async 'change-folder'(el){
    const p=state.projects.find(x=>x.id===el.dataset.id);if(!p)return
    if(!embedded){editingFolder=p.id;projectMenu();$('.folder-form input')?.focus();return}
    let picked
    try{picked=await askHost('forma:pick-folder','forma:folder-picked',{title:'选择「'+p.name+'」的项目文件夹',defaultPath:p.folder?.path||''},600000)}
    catch{editingFolder=p.id;projectMenu();$('.folder-form input')?.focus();return}
    if(picked.path)await moveFolder(p.id,{path:picked.path})
  },
  async 'reset-folder'(el){await moveFolder(el.dataset.id,{reset:true})},
  'cancel-folder'(){editingFolder='';projectMenu()},
  'undo-polish'(){if(ideaBeforePolish===null)return;setIdea(ideaBeforePolish);ideaBeforePolish=null;refreshPolishActions()},
  async 'system-account'(){await api('account',{mode:'system'});await loginComplete()},
  async login(){
    const r=await api('login',{})
    if(r.ready){await api('account',{});await loginComplete();return}
    const u=new URL(r.url)
    if(u.protocol!=='https:'||!['liblib.tv','www.liblib.tv'].includes(u.hostname))throw Error('授权链接无效。')
    $('#authorize-link').innerHTML='<a class="primary" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">打开 LibTV 授权页</a><button data-act="verify" class="btn">已完成授权</button>'
  },
  async verify(){await api('account',{});await loginComplete()},
  async disconnect(){
    await api('disconnect',{})
    for(const url of cache.values())url.then(value=>URL.revokeObjectURL(value)).catch(()=>{})
    cache.clear();await refresh(true);closeDialog();if(state.page==='settings')render();toast('工作台已断开账号连接')
  },
  async recover(el){const item=cardItem(el);if(!item)return;autoRecovery.delete(item.id);try{await api('recover',{projectId:state.projectId,id:item.id})}finally{await refresh()}toast('已查询原节点')},
  async 'regenerate-missing'(el){
    const item=cardItem(el)
    if(!item)return
    const message=item.status==='insufficientCredits'
      ? '请先确认 LibTV 生图额度已恢复。本次只补生成「'+resultTitle(item)+'」，会使用这张图的生图额度。确认继续？'
      : '补生成「'+resultTitle(item)+'」会使用一次 LibTV 生图额度，确认继续？'
    if(!window.confirm(message))return
    await api('recover',{projectId:state.projectId,id:item.id,regenerateMissing:true})
    await refresh()
  }
}
document.addEventListener('click',async e=>{
  const el=e.target.closest('button,[data-act]')
  if(!el||el.disabled)return
  if(el.dataset.tab){state.tab=el.dataset.tab;state.sub=0;$('#parameter-controls').innerHTML=paramsHTML();return}
  if(el.dataset.sub!==undefined){state.sub=Number(el.dataset.sub);$('#parameter-controls').innerHTML=paramsHTML();return}
  if(el.dataset.removeTag){
    const {field,removeTag}=el.dataset
    state.form.choices[field]=state.form.choices[field].filter(value=>value!==removeTag)
    updateChoices()
    return
  }
  if(el.dataset.choice){
    const g=catalog[state.tab][state.sub],v=el.dataset.choice,list=state.form.choices[g.field]
    if(list.includes(v))state.form.choices[g.field]=list.filter(x=>x!==v)
    else if(g.field==='type'){
      // 选类型时带出这类戒指的推荐参数；用户自己选过的项保留
      const before=JSON.stringify(state.form.choices)
      state.form.choices=applyTypePreset(state.form.choices,v,list[0])
      updateChoices()
      if(JSON.stringify(state.form.choices)!==before && typePresets[v])toast('已带出「'+v+'」的推荐参数，可在各分类里调整')
      return
    }
    else if(g.limit===1)state.form.choices[g.field]=[v]
    else if(list.length<g.limit)list.push(v)
    else return toast(g.name+'最多选择 '+g.limit+' 项')
    updateChoices();return
  }
  if(el.dataset.project){pickProject(el.dataset.project);closeDialog();return}
  if(el.dataset.galleryProject){
    state.page='album'
    if(state.projectId===el.dataset.galleryProject)render()
    else pickProject(el.dataset.galleryProject)
    $('.crumb-link')?.focus()
    return
  }
  if(el.dataset.zoomPhoto){
    const item=activeItems().find(item=>item.id===el.dataset.zoomPhoto)
    const selector=el.closest('.design-card')?.querySelector('.select-proposal')
    if(selector)actions['select-proposal'](selector)
    if(item)fullView(item)
    return
  }
  if(el.dataset.open){
    const i=activeItems().find(i=>i.id===el.dataset.open)
    if(!i)return
    if(i.status==='done'){ringDialog(i,el.closest('.album-section').dataset.kind);return}
    if(i.kind==='board')selectBoard(i)
    else{state.selected=i.id;state.step='design'}
    state.page='studio';render()
    const target=document.querySelector('[data-result="'+CSS.escape(i.id)+'"]')
    target?.scrollIntoView({block:'nearest'})
    target?.querySelector('button')?.focus({preventScroll:true})
    return
  }
  const act=el.dataset.act
  if(!actions[act])return
  e.preventDefault()
  const asyncAct=['system-account','login','verify','generate','card-details','recover','regenerate-missing','new-board','confirm-delete'].includes(act)
  if(asyncAct&&busy)return
  if(asyncAct){busy=true;el.disabled=true}
  try{await actions[act](el)}catch(err){errorInDialog(err.message)}finally{if(asyncAct){busy=false;el.disabled=false}}
})
document.addEventListener('input',e=>{if(e.target.id==='idea'){state.form.idea=e.target.value;$('#counter').textContent=state.form.idea.length+' / 1500';saveDraft();if(ideaBeforePolish!==null){ideaBeforePolish=null;refreshPolishActions()}}})
document.addEventListener('change',e=>{
  if(e.target.name==='model-provider'){state.providerChoice=e.target.value;render();$('input[name=model-provider]:checked')?.focus();return}
  if(e.target.dataset.side===undefined)return
  const index=Number(e.target.dataset.side),other=1-index,val=e.target.value
  if(comparePair[other]===val)comparePair[other]=comparePair[index]
  comparePair[index]=val;compareDialog(...comparePair)
})
document.addEventListener('submit',async e=>{
  if(e.target.classList?.contains('folder-form')){
    e.preventDefault()
    const form=e.target,submit=form.querySelector('[type=submit]')
    submit.disabled=true
    try{await moveFolder(form.dataset.id,{path:form.elements.path.value.trim()})}
    catch(err){toast(err.message)}
    finally{if(submit.isConnected)submit.disabled=false}
    return
  }
  if(e.target.id!=='project-form')return;e.preventDefault()
  const button=e.target.querySelector('[type=submit]');if(button.disabled)return;button.disabled=true
  try{
    const created=await api('projects',{name:$('#project-name').value,requestId:projectRequest})
    await refresh()
    state.page='studio';state.tab=firstTab;state.sub=0
    pickProject(created.id)
    closeDialog();toast('项目和 LibTV 画布已创建')
  }catch(err){errorInDialog(err.message)}finally{button.disabled=false}
})
const navShell=$('#workspace-navigation')
try{navShell.open=localStorage.getItem('forma-nav-hidden')!=='true'}catch{}
navShell.querySelector('summary').addEventListener('click',event=>{
  event.preventDefault()
  navShell.open=!navShell.open
  try{localStorage.setItem('forma-nav-hidden',String(!navShell.open))}catch{}
})
restoreDraft();render()
async function initialize(){
  try{
    if(localHost){const session=await api('session',{});token=session.token}
    if(localHost||token){await refresh(true);if(connecting||location.hash==='#account'){openSettings();connecting=false;history.replaceState(null,'',location.pathname+location.search)}}
  }catch(err){if(localHost||token)toast(err.message)}
}
initialize()
setInterval(async()=>{
  if(polling || (!state.projects.some(p=>p.items.some(waiting)) && !(state.owner && state.page==='album' && !document.hidden && !modal.open)))return
  polling=true
  try{await refresh()}catch{}finally{polling=false}
},3500)
