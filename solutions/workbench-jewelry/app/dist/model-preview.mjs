import {mountParticles} from './ring-particles.mjs'
import {icon} from './icons.mjs'

const labels={idle:'等待生成模型',preparing:'正在准备正视图和侧视图',uploading:'正在上传两张参考图',submitting:'正在提交模型任务',queued:'正在排队',running:'正在生成模型',downloading:'正在保存模型',done:'模型已生成',failed:'生成失败',uncertain:'需要核对提交状态'}
const pending=new Set(['preparing','uploading','submitting','queued','running','downloading'])
// 宝石像素：很亮、几乎无彩色（sRGB）。Tripo 常把钻石也标成金属，黄金类校正时据此认出宝石，不给它上金色
export function stoneTexel(r,g,b){const hi=Math.max(r,g,b);return hi>=170 && (hi-Math.min(r,g,b))/hi<0.15}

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
  // 模型检查结果（本机几何分析）：有问题逐条列出，没问题给一句结论
  const check=document.createElement('div');check.className='model-check';check.hidden=true;message.after(check)
  function paintCheck(record){
    const result=record.check, show=!!result?.report && !pending.has(record.status)
    check.hidden=!show
    if(!show)return
    const issues=result.issues||[]
    check.classList.toggle('has-issues',issues.length>0)
    const title=document.createElement('strong')
    title.textContent=issues.length?'模型检查：发现 '+issues.length+' 处问题':'模型检查通过：一整块、戒圈闭合、表面封闭'
    const list=document.createElement('ul')
    for(const issue of issues){const li=document.createElement('li');li.textContent=issue.text;list.append(li)}
    check.replaceChildren(title,...(issues.length?[list]:[]))
  }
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
  // Tripo 常把款式照里的暗光和偏色烤进金属基础色（白金实测中位数只有线性 0.085，即 sRGB≈82；黄金偏成铜色），
  // 镜面金属于是发黑、发红。加载后按金属度贴图（B 通道）找出金属像素：明暗层次取自贴图，颜色换成所选材质的真实反射色
  // （物理 F0），中位亮度落在 F0 的 80%，最亮处不超过 F0——不会比真金属还亮。双色、拼色或没有材质信息时保留贴图色相，只提亮并收一点偏色。
  // 只改显示，不改保存的模型文件；宝石不上色（黄金类里被标成金属的钻石改回非金属）；基础色本来就正常的模型不改颜色
  const METAL_F0={ // 线性 RGB
    gold:[1,0.766,0.336], fine:[0.98,0.70,0.26], white:[0.80,0.79,0.76], platinum:[0.673,0.637,0.585], silver:[0.95,0.93,0.88], rose:[0.94,0.62,0.50]}
  function metalTone(metal=''){
    if (/双色|拼色|黄白|玫白/.test(metal)) return 'mixed'
    if (/玫瑰金/.test(metal)) return METAL_F0.rose
    if (/足金|古法金|5G/.test(metal)) return METAL_F0.fine
    if (/黄金|14K金/.test(metal)) return METAL_F0.gold
    if (/白金/.test(metal)) return METAL_F0.white
    if (/铂金|Pt/.test(metal)) return METAL_F0.platinum
    if (/银/.test(metal)) return METAL_F0.silver
    return null
  }
  const linear=c=>{c/=255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4}
  const gamma=l=>255*(l<=0.0031308?l*12.92:1.055*l**(1/2.4)-0.055)
  async function brightenMetal(viewer) {
    const load=url=>new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=no;img.src=url})
    // 材质：先看所选参数，没选就看构想里写的金属；都没有时按贴图冷暖判断（见下）
    const spec=source.spec||{}
    const named=metalTone((spec.choices?.metal||[]).join('')) || metalTone((String(spec.idea||'').match(/(足金|古法金|5G黄金|18K黄金|14K金|黄金|18K白金|白金|铂金|Pt950|925银|泰银|银|玫瑰金|双色|拼色)/)||[])[1])
    for (const material of viewer.model?.materials || []) {
      const pbr=material.pbrMetallicRoughness, base=pbr.baseColorTexture?.texture, mr=pbr.metallicRoughnessTexture?.texture
      if (!base?.source || !mr?.source || pbr.metallicFactor<0.5) continue
      const size=2048
      const [baseImg,mrImg]=await Promise.all([load(await base.source.createThumbnail(size,size)),load(await mr.source.createThumbnail(size,size))])
      const canvas=document.createElement('canvas');canvas.width=canvas.height=size
      const g=canvas.getContext('2d',{willReadFrequently:true})
      g.drawImage(mrImg,0,0,size,size);const metal=g.getImageData(0,0,size,size).data
      g.drawImage(baseImg,0,0,size,size);const image=g.getImageData(0,0,size,size),d=image.data
      // 材质色：所选参数或构想里的金属；都没有时贴图偏暖就是黄金，否则按白金
      let tone=named==='mixed'?null:named
      if (!tone && named!=='mixed') {
        let warm=0,n=0
        for (let i=0;i<d.length;i+=256) if (metal[i+2]>=128) {warm+=(d[i]-d[i+2])/Math.max(1,(d[i]+d[i+1]+d[i+2])/3);n++}
        tone=n&&warm/n>0.25?METAL_F0.gold:METAL_F0.white
      }
      const warmTone=tone && tone[2]<0.5
      // 黄金类：Tripo 常把钻石也标成镜面金属，校正时会被涂成金色。很亮且几乎无彩色的像素当宝石：不上色，改成非金属，显示为白色宝石。
      // 白金、银等本身就是无彩色，分不出宝石，不做这一步
      const stone=i=>warmTone && stoneTexel(d[i],d[i+1],d[i+2])
      const levels=[]
      let stones=0
      for (let i=0;i<d.length;i+=64) if (metal[i+2]>=128) { if (stone(i)) stones++; else levels.push((linear(d[i])+linear(d[i+1])+linear(d[i+2]))/3) }
      if (!levels.length) continue
      levels.sort((x,y)=>x-y)
      const median=Math.max(levels[levels.length>>1],1e-3)
      const recolor=median<0.35 // 已经够亮（例如 Tripo 去掉光影后的新模型）就不改金属颜色
      if (!recolor && !stones) continue
      // 黄金类：Tripo 偶尔把戒臂内侧标成非金属，留下铜褐色斑块；明显偏暖的非金属像素也按金属上色
      let stoneFixed=false
      for (let i=0;i<d.length;i+=4) {
        if (stone(i)) { if (metal[i+2]>=128) {metal[i+2]=0;stoneFixed=true} continue }
        if (!recolor) continue
        if (metal[i+2]<128 && !(warmTone && (d[i]-d[i+2])/Math.max(1,(d[i]+d[i+1]+d[i+2])/3)>0.45)) continue
        const r=linear(d[i]),gg=linear(d[i+1]),b=linear(d[i+2]),l=(r+gg+b)/3
        const level=Math.min(1,0.8*l/median)
        let out
        if (tone) out=tone.map(c=>c*level)
        else { const k=0.8*0.75/median, grey=l*k; out=[r,gg,b].map(c=>Math.min(0.95,grey+(c*k-grey)*0.6)) }
        d[i]=gamma(out[0]);d[i+1]=gamma(out[1]);d[i+2]=gamma(out[2])
      }
      if (stoneFixed) {
        const mc=document.createElement('canvas');mc.width=mc.height=size
        const mg=mc.getContext('2d');const mrImage=mg.createImageData(size,size);mrImage.data.set(metal);mg.putImageData(mrImage,0,0)
        pbr.metallicRoughnessTexture.setTexture(await viewer.createTexture(mc.toDataURL('image/png')))
      }
      if (!recolor) continue
      g.putImageData(image,0,0)
      pbr.baseColorTexture.setTexture(await viewer.createTexture(canvas.toDataURL('image/png')))
    }
  }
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
      // 环境光用珠宝影棚 HDR（tools/make-studio-hdr.mjs 生成）：Tripo 的金属是镜面材质，只反射环境，
      // 用 model-viewer 自带的 neutral 环境会整体发黑
      const studio=new URL('./assets/jewelry-studio.hdr',import.meta.url).href
      for(const [name,value] of Object.entries({'camera-controls':'','touch-action':'none','interaction-prompt':'none','shadow-intensity':'.65','exposure':'1.1','environment-image':studio,'tone-mapping':'neutral'}))viewer.setAttribute(name,value)
      viewer.addEventListener('load',async()=>{
        if(!valid())return
        // 先校正金属颜色再显示，避免先黑一下再变亮；校正失败也照常显示
        await brightenMetal(viewer).catch(()=>{})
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
    paintCheck(record)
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
