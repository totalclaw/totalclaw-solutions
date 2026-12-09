import {mountParticles} from './ring-particles.mjs'
import {icon} from './icons.mjs'

const labels={idle:'等待生成模型',preparing:'正在准备戒臂侧视图',uploading:'正在上传两张参考图',submitting:'正在提交模型任务',queued:'正在排队',running:'正在生成模型',downloading:'正在保存模型',done:'模型已生成',failed:'生成失败',uncertain:'需要核对提交状态'}
const pending=new Set(['preparing','uploading','submitting','queued','running','downloading'])

function mountModelFullscreen(viewport){
  const toggle=viewport.querySelector('.model-fullscreen')
  let dialog,disposed=false
  function update(){
    const expanded=document.fullscreenElement===viewport || dialog?.open
    toggle.title=expanded?'退出全屏':'全屏查看戒指'
    toggle.setAttribute('aria-label',toggle.title)
    toggle.innerHTML=icon(expanded?'collapse':'full',18)
  }
  function restore(){
    if(!dialog)return
    dialog.before(viewport)
    dialog.remove();dialog=null
    update()
    if(!disposed)toggle.focus({preventScroll:true})
  }
  toggle.onclick=async()=>{
    if(dialog?.open){dialog.close();return}
    if(document.fullscreenElement===viewport){await document.exitFullscreen();return}
    if(viewport.requestFullscreen && document.fullscreenEnabled){
      try{await viewport.requestFullscreen();return}catch{/* Embedded browsers may only allow a full-window dialog. */}
    }
    if(disposed || dialog || !viewport.isConnected)return
    dialog=document.createElement('dialog')
    dialog.className='model-full-dialog'
    dialog.setAttribute('aria-label','戒指模型全屏预览')
    viewport.before(dialog);dialog.append(viewport)
    dialog.addEventListener('close',restore,{once:true})
    dialog.showModal()
    update();toggle.focus({preventScroll:true})
  }
  document.addEventListener('fullscreenchange',update)
  return ()=>{
    disposed=true
    document.removeEventListener('fullscreenchange',update)
    toggle.onclick=null
    if(dialog){dialog.close();restore()}
  }
}

export function mountModel(root,{projectId,source,getSourceURL,api,savedOnly=false}) {
  const find=s=>root.querySelector(s)
  const viewport=find('.model-viewport'),canvas=viewport.querySelector('canvas'),button=find('[data-start-model]')
  const status=find('.model-status'),bar=find('progress'),percent=find('.model-percent'),message=find('.model-message')
  const progressBox=find('.model-progress')
  const hint=find('.model-gesture'),full=find('.model-fullscreen'),placeholder=find('.model-placeholder')
  const releaseFullscreen=mountModelFullscreen(viewport)
  let closed=false,timer,modelURL='',loading=false,current,particles
  let modelEpoch=0,readEpoch=0
  const path=encodeURIComponent(projectId)+'/'+encodeURIComponent(source.id)
  function stopParticles(){
    particles?.dispose();particles=null
    canvas.hidden=true
  }
  function clearModel(){
    modelEpoch++;loading=false
    viewport.classList.remove('mesh-ready')
    viewport.querySelector('model-viewer')?.remove()
    if(modelURL)URL.revokeObjectURL(modelURL)
    modelURL=''
  }
  function stage(interactive,emptyText=''){
    placeholder.hidden=interactive
    placeholder.querySelector('span').textContent=emptyText
    hint.hidden=!interactive
    full.hidden=!interactive && !document.fullscreenElement && !viewport.closest('.model-full-dialog[open]')
  }
  function loadError(detail){
    stopParticles();stage(false,'模型预览暂时无法加载')
    viewport.classList.remove('is-generating')
    message.before(progressBox);bar.hidden=true;percent.textContent=''
    message.textContent=detail
    const reload=document.createElement('button')
    reload.type='button';reload.className='text-btn';reload.textContent='重新加载模型'
    reload.onclick=()=>{message.textContent=current.error||'';void showModel()}
    message.append(' ',reload)
  }
  function later(ms=3500){clearTimeout(timer);if(!closed)timer=setTimeout(read,ms)}
  async function showModel() {
    if(loading||modelURL)return
    loading=true
    const epoch=modelEpoch
    const valid=()=>!closed && epoch===modelEpoch
    try{
      const [,blob]=await Promise.all([import('./vendor/model-viewer/model-viewer.min.js'),api('model-file/'+path,undefined,{blob:true})])
      if(!valid())return
      modelURL=URL.createObjectURL(blob)
      const viewer=document.createElement('model-viewer')
      viewer.alt=source.title+' · 三维戒指模型'
      viewer.setAttribute('loading','eager')
      viewer.setAttribute('max-camera-orbit','auto auto 150%')
      for(const [name,value] of Object.entries({'camera-controls':'','touch-action':'none','interaction-prompt':'none','shadow-intensity':'.65','exposure':'1.08','environment-image':'neutral'}))viewer.setAttribute(name,value)
      viewer.addEventListener('load',()=>{
        if(!valid())return
        stopParticles();stage(true)
        viewport.classList.remove('is-generating')
        viewport.classList.add('mesh-ready')
        message.before(progressBox);bar.hidden=true;percent.textContent=''
        status.textContent=current.hasSavedModel?'显示上一次生成的模型':labels.done
        hint.textContent='拖动旋转 · 滚轮或双指缩放'
      },{once:true})
      viewer.addEventListener('error',()=>{
        if(!valid())return
        clearModel()
        loadError('模型已保存，可重新加载或检查浏览器的 WebGL 支持。')
      },{once:true})
      viewer.src=modelURL
      viewport.append(viewer)
    }catch(err){
      if(valid())loadError(err.message)
    }finally{if(valid())loading=false}
  }
  function paint(record){
    if(closed)return
    current=record
    const state=record.status,hasProgress=Number.isFinite(record.progress)
    const active=pending.has(state)
    const saved=state==='done' || record.hasSavedModel===true
    const showProgress=active || (state==='done' && !!particles)
    viewport.classList.toggle('is-generating',showProgress)
    if(showProgress && progressBox.parentElement!==viewport)viewport.append(progressBox)
    if(!showProgress && progressBox.parentElement===viewport)message.before(progressBox)
    if(active){
      if(loading||modelURL)clearModel()
      canvas.hidden=false
      stage(true)
      particles??=mountParticles(canvas,getSourceURL,view=>{
        const action=view==='photo'?'平移':'旋转'
        hint.textContent='拖动'+action+' · 滚轮或双指缩放'
        canvas.setAttribute('aria-label',(view==='photo'?'所选款式原图的绿色点阵':'开场粒子标志')+'，方向键'+action+'，加减键缩放')
      })
      particles.setTask(record)
    }else if(saved){
      if(state!=='done')stopParticles()
      stage(!!particles || viewport.classList.contains('mesh-ready'),'正在加载模型')
    }else{
      stopParticles();stage(false,labels[state]||'正在查询模型')
    }
    status.parentElement.hidden=!active && !saved
    status.textContent=state==='done' && particles?'正在加载模型':labels[state]||'正在查询模型'
    percent.textContent=showProgress&&hasProgress?record.progress+'%':''
    bar.hidden=!showProgress
    if(hasProgress)bar.value=record.progress
    else bar.removeAttribute('value')
    message.textContent=record.error||''
    if(button){
      button.disabled=active
      button.textContent=state==='failed'?'重新生成模型':state==='uncertain'?'核对后重新提交':state==='done'?'重新生成':active?'正在生成…':'生成模型'
    }
    if(saved)void showModel()
    if(pending.has(state))later()
  }
  async function read(){
    const epoch=++readEpoch
    try{
      const record=await api('models/'+path)
      if(epoch===readEpoch)paint(record)
    }
    catch(err){
      if(closed || epoch!==readEpoch)return
      message.textContent=err.message
      if(current && pending.has(current.status))status.textContent='正在重连'
      else stage(false,'正在重连')
      button.disabled=true;later(7000)
    }
  }
  if(button)button.onclick=async()=>{
    if(button.disabled)return
    const regenerateFrom=current?.status==='done'?current.revision:undefined
    const retryUncertain=current?.status==='uncertain'
    if(retryUncertain&&!window.confirm('请先在 Tripo 任务列表核对。继续可能会创建第二个计费任务，确认重新提交？'))return
    readEpoch++;clearTimeout(timer)
    paint({status:'preparing'})
    clearTimeout(timer)
    try{paint(await api('models',{projectId,id:source.id,retryUncertain,regenerateFrom}))}
    catch(err){
      if(closed)return
      const reason=err.message
      await read()
      if(!closed)message.textContent=reason
    }
  }
  function keySaved(){
    if(current?.status!=='done' && !pending.has(current?.status))void read()
  }
  if(!savedOnly)document.addEventListener('tripo-key-saved',keySaved)
  if(savedOnly)paint({status:'done'})
  else void read()
  return ()=>{closed=true;releaseFullscreen();document.removeEventListener('tripo-key-saved',keySaved);clearTimeout(timer);stopParticles();clearModel()}
}
