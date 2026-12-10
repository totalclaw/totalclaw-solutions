import {mountParticles} from './ring-particles.mjs'
import {icon} from './icons.mjs'

const labels={idle:'等待生成模型',preparing:'正在准备正视图和侧视图',uploading:'正在上传两张参考图',submitting:'正在提交模型任务',queued:'正在排队',running:'正在生成模型',downloading:'正在保存模型',done:'模型已生成',failed:'生成失败',uncertain:'需要核对提交状态'}
const pending=new Set(['preparing','uploading','submitting','queued','running','downloading'])
// 宝石像素：很亮、几乎无彩色（sRGB）。Tripo 常把钻石也标成金属，黄金类校正时据此认出宝石，不给它上金色
// 宝石像素的粗糙度上限（0–255）：越小越亮、反射越清晰
export const STONE_ROUGHNESS=26
// 紧挨着宝石的像素：无彩色（不论明暗）或接近黑色，是烤进贴图的反光暗斑；偏暖的是金属，不算
export function nearStoneTexel(r,g,b){const hi=Math.max(r,g,b);return hi<60 || (hi-Math.min(r,g,b))/hi<0.2}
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
    const parts=[title,...(issues.length?[list]:[])]
    // 生产数据：按圈号内径把模型换算成毫米（见 production.mjs）
    const p=result.production
    if(p){
      const rows=[['圈号','港度 '+p.ring.size+' 号 · 内径 '+p.ring.diameter+' mm'+(p.ring.assumed?'（未选，按默认）':'')],
        ['外形','高 '+p.size.height+' × 宽 '+p.size.across+' × 厚 '+p.size.width+' mm'],
        ['戒臂','宽 '+p.band.width+' mm · 厚 '+p.band.thickness+' mm（最薄 '+p.band.minThickness+' mm）'],
        ['体积',p.volume+' mm³'+(p.reliable?'':'（模型不封闭或不是一整块，数值不可靠）')]]
      if(p.metal)rows.push(['估算金重',p.metal.name+(p.metal.assumed?'（按构想）':'')+' 净重约 '+p.metal.net+' g'],
        ['含损耗用金','约 '+p.metal.gross+' g（损耗 '+p.metal.lossRate+'%），折纯约 '+p.metal.pure+' g'])
      rows.push(['铸造放大','收缩补偿 '+p.shrink+'%，出模比例 ×'+p.castScale])
      const table=document.createElement('dl');table.className='model-production'
      for(const [k,v] of rows){const dt=document.createElement('dt');dt.textContent=k;const dd=document.createElement('dd');dd.textContent=v;table.append(dt,dd)}
      const note=document.createElement('p');note.className='model-production-note'
      note.textContent='体积和金重含宝石部分，带石款会偏重；损耗和收缩比例'+(p.lossCustom?'按已保存的设置':'是默认值，请按工厂实际调整')+'。AI 模型的尺寸只供打样参考。'
      parts.push(table,note)
      // 导出生产文件：STL / OBJ（毫米）、铸造放大的 STL、带标注的三视图、数据清单，放进项目文件夹
      const exportButton=document.createElement('button')
      exportButton.type='button';exportButton.className='btn model-export';exportButton.textContent='导出生产文件'
      const exportNote=document.createElement('p');exportNote.className='model-production-note';exportNote.hidden=true
      exportButton.onclick=async()=>{
        exportButton.disabled=true;exportButton.textContent='正在导出…';exportNote.hidden=true
        try{
          const done=await api('model-export',{projectId,id:source.id})
          exportNote.textContent='已导出 '+done.files.length+' 个文件到：'+done.folder+(done.opened?'（已打开文件夹）':'')
        }catch(err){exportNote.textContent='导出失败：'+err.message}
        exportNote.hidden=false;exportButton.disabled=false;exportButton.textContent='导出生产文件'
      }
      parts.push(exportButton,exportNote)
      const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node}
      const refresh=next=>{paint(next)}
      // 石头清单（按款式参数能确定的部分）
      if(record.stones?.length){
        const stones=el('ul','','model-stones')
        for(const stone of record.stones)stones.append(el('li',stone.role+'：'+stone.name+(stone.cut?' · '+stone.cut:'')+(stone.carat?' · '+stone.carat+' 克拉':'')+(stone.diameter?'（约 '+stone.diameter+' mm）':'')+' · '+(stone.count?stone.count+' 颗':'颗数待定')+'。'+stone.note))
        parts.push(el('strong','石头清单'),stones)
      }
      // 审核：设计师审核 → 工厂确认；模型换了要重新审核
      if(record.review && !savedOnly){
        const review=el('div','','model-review')
        review.append(el('strong','审核状态：'+record.review.label))
        const by=document.createElement('input');by.placeholder='经手人';by.maxLength=40
        const note=document.createElement('input');note.placeholder='备注（可不填）';note.maxLength=200
        const row=el('div','','model-review-row');row.append(by,note)
        const set=(text,status)=>{const b=el('button',text,'btn');b.type='button'
          b.onclick=async()=>{b.disabled=true
            try{refresh(await api('production-review',{projectId,id:source.id,status,by:by.value,note:note.value}))}
            catch(err){exportNote.textContent=err.message;exportNote.hidden=false;b.disabled=false}}
          row.append(b)}
        const state=record.review.stale?'draft':record.review.status
        if(state==='draft')set('设计师审核通过','reviewed')
        if(state==='reviewed')set('工厂确认','approved')
        if(state!=='draft'||record.review.stale)set('退回草稿','draft')
        review.append(row)
        if(record.review.log.length){
          const log=el('ul','','model-history')
          for(const entry of record.review.log.slice(-5).reverse())log.append(el('li',new Date(entry.at).toLocaleString('zh-CN',{hour12:false})+' · '+entry.action+(entry.by?' · '+entry.by:'')+(entry.note?' · '+entry.note:'')))
          review.append(log)
        }
        parts.push(review)
      }
      // 损耗设置：按账号保存
      if(record.settings && !savedOnly){
        const box=document.createElement('details');box.className='model-loss'
        const cal=record.settings.calibrated||{loss:{}}, calibratedLoss=Object.entries(cal.loss||{}).filter(([,v])=>v).map(([k])=>k)
        box.append(el('summary','损耗设置'+(cal.shrink&&calibratedLoss.length?'（收缩和'+calibratedLoss.join('、')+'损耗已按工厂实测校准）':'（'+[!cal.shrink&&'收缩',!calibratedLoss.length&&'损耗'].filter(Boolean).join('、')+'未校准，是'+(record.settings.custom?'手填值':'默认值')+'）')))
        const fields=[['shrink','铸造收缩补偿 %',record.settings.shrink],...Object.entries(record.settings.loss).map(([kind,value])=>['loss.'+kind,kind+'损耗率 %',value]),['stoneSpare','配石备用率 %',record.settings.stoneSpare]]
        const inputs={}
        for(const [key,label,value] of fields){const wrap=el('label',label+' ');const input=document.createElement('input');input.type='number';input.min='0';input.step='0.1';input.value=value;inputs[key]=input;wrap.append(input);box.append(wrap)}
        const save=el('button','保存','btn');save.type='button'
        save.onclick=async()=>{save.disabled=true
          const body={projectId,shrink:inputs.shrink.value,stoneSpare:inputs.stoneSpare.value,loss:{}}
          for(const key of Object.keys(inputs))if(key.startsWith('loss.'))body.loss[key.slice(5)]=inputs[key].value
          try{await api('production-settings',body);await read()}
          catch(err){exportNote.textContent=err.message;exportNote.hidden=false;save.disabled=false}}
        box.append(save)
        // 工厂校准：用一次打样的实测数据算出收缩和损耗
        const num=(placeholder)=>{const input=document.createElement('input');input.type='number';input.min='0';input.step='0.001';input.placeholder=placeholder;return input}
        const calNote=el('p','','model-production-note')
        const run=async(body,button)=>{button.disabled=true;calNote.textContent=''
          try{await api('production-calibrate',{projectId,...body});await read()}catch(err){calNote.textContent=err.message;button.disabled=false}}
        const shrinkRow=el('div','','model-calibrate');const m=num('模型尺寸 mm'),c=num('铸件实测 mm'),sb=el('button','算出收缩并保存','btn');sb.type='button'
        sb.onclick=()=>void run({kind:'shrink',model:m.value,cast:c.value},sb)
        shrinkRow.append(el('span','校准收缩：量同一处（建议外径）'),m,c,sb)
        const lossRow=el('div','','model-calibrate');const kind=document.createElement('select');for(const k of Object.keys(record.settings.loss)){const o=el('option',k);o.value=k;kind.append(o)}
        const issued=num('发料重 g'),finished=num('成品净重 g'),recovered=num('回收 g（可空）'),lb=el('button','算出损耗并保存','btn');lb.type='button'
        lb.onclick=()=>void run({kind:'loss',metal:kind.value,issued:issued.value,finished:finished.value,recovered:recovered.value},lb)
        lossRow.append(el('span','校准损耗：'),kind,issued,finished,recovered,lb)
        const done=[]
        if(cal.shrink)done.push('收缩 '+record.settings.shrink+'%：模型 '+cal.shrink.model+' mm → 铸件 '+cal.shrink.cast+' mm（'+String(cal.shrink.at).slice(0,10)+'）')
        for(const [k,v] of Object.entries(cal.loss||{}))if(v)done.push(k+'损耗 '+record.settings.loss[k]+'%：发料 '+v.issued+' g，成品 '+v.finished+' g，回收 '+v.recovered+' g（'+String(v.at).slice(0,10)+'）')
        box.append(el('p','打样后用实测数据校准，比填经验值准：','model-production-note'),shrinkRow,lossRow,calNote)
        if(done.length)box.append(el('p','校准依据：'+done.join('；'),'model-production-note'))
        parts.push(box)
      }
    }
    check.replaceChildren(...parts)
  }
  // 补救：看这次建模用的两张参考图，哪张不对就只重画哪张；参考图没问题就只让 Tripo 重建一次；旧版本可以恢复
  const remedy=document.createElement('div');remedy.className='model-remedy';remedy.hidden=true;check.after(remedy)
  const precise=document.createElement('input');precise.type='checkbox'
  let remedyKey=''
  function paintRemedy(record){
    const show=!savedOnly && (record.status==='done'||record.hasSavedModel) && !pending.has(record.status)
    remedy.hidden=!show
    if(!show){remedyKey='';return}
    const key=[record.revision,record.status,(record.views||[]).join(),(record.history||[]).join()].join('|')
    if(key===remedyKey)return
    remedyKey=key
    const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node}
    const parts=[el('strong','模型不满意？')]
    const views=record.views||[]
    if(views.length){
      const thumbs=el('div','','model-views')
      for(const [name,label] of [['front','正视图'],['side','侧视图']]){
        if(!views.includes(name))continue
        const figure=el('figure');const img=document.createElement('img')
        img.alt='建模用的'+label;img.loading='lazy'
        api('model-view/'+path+'/'+name,undefined,{blob:true}).then(blob=>{if(!closed)img.src=URL.createObjectURL(blob)}).catch(()=>{})
        figure.append(img,el('figcaption','建模用的'+label));thumbs.append(figure)
      }
      parts.push(thumbs,el('p','先看这两张参考图：哪张和款式不符就只重画哪张；两张都没问题，说明是建模本身的偏差，重建一次即可。','model-production-note'))
    }
    if(record.status==='done'){
      const actions=el('div','','model-remedy-actions')
      const act=(text,title,options)=>{const b=el('button',text,'btn');b.type='button';b.title=title
        b.onclick=()=>void start({...options,quality:precise.checked?'detailed':undefined});actions.append(b)}
      if(views.length===2)act('只重建模型','沿用这两张参考图，只用一次 Tripo 额度',{reuse:'both'})
      if(views.includes('side'))act('重画正视图','沿用侧视图：一次 LibTV 额度 + 一次 Tripo 额度',{reuse:'side'})
      if(views.includes('front'))act('重画侧视图','沿用正视图：一次 LibTV 额度 + 一次 Tripo 额度',{reuse:'front'})
      const label=el('label','','model-precise');label.append(precise,' 高精度建模（镶爪、花纹更规整；Tripo 多收 15 credits，仅官方 Tripo）')
      parts.push(actions,label)
    }
    const history=record.history||[]
    if(history.length){
      const list=el('ul','','model-history')
      for(const version of history){
        const li=el('li',new Date(version).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 的版本 ')
        const back=el('button','恢复','text-btn');back.type='button'
        back.onclick=async()=>{back.disabled=true
          try{const next=await api('model-restore',{projectId,id:source.id,version});clearModel();paint(next);void read()}
          catch(err){message.textContent=err.message;back.disabled=false}}
        li.append(back);list.append(li)
      }
      parts.push(el('strong','之前的模型（保留最近 3 版）'),list)
    }
    remedy.replaceChildren(...parts)
  }
  // 参数化模型（可开模）：按参数由程序生成精确几何，导出 STEP。不依赖 AI 模型，也不花额度
  if(!savedOnly){
    const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node}
    const panel=document.createElement('details');panel.className='model-parametric'
    panel.append(el('summary','参数化模型（可导出 STEP，尺寸精确）'))
    const form=el('div','','model-parametric-form'),result=el('div','','model-parametric-result'),note=el('p','','model-production-note')
    const fields={}
    const field=(key,label,make)=>{const wrap=el('label',label+' ');const input=make();fields[key]=input;wrap.append(input);wrap.dataset.field=key;form.append(wrap);return input}
    const select=options=>()=>{const node=document.createElement('select');for(const [value,text] of options){const o=el('option',text);o.value=value;node.append(o)}return node}
    const number=(min,max,step)=>()=>{const node=document.createElement('input');node.type='number';node.min=min;node.max=max;node.step=step;return node}
    field('type','类型',select([['band','素圈戒'],['solitaire','单钻戒（爪镶）'],['bezel','单石戒（包镶）'],['row','排钻戒（槽镶）']]))
    field('size','圈号（港度）',number(5,30,1))
    field('bandWidth','戒臂宽 mm',number(1.2,12,0.05))
    field('bandThickness','戒臂厚 mm',number(0.8,4,0.05))
    field('profile','截面',select([['flat','平面'],['dome','弧面'],['comfort','内弧舒适']]))
    field('stoneDiameter','石头直径 mm',number(1,12,0.01))
    field('prongs','镶爪',select([['4','四爪'],['6','六爪']]))
    field('stoneCount','排钻颗数',number(3,40,1))
    field('seatClearance','石位余量 mm',number(0,0.3,0.01))
    const visible=()=>{const type=fields.type.value
      for(const wrap of form.querySelectorAll('label')){const key=wrap.dataset.field
        wrap.hidden=(['stoneDiameter','seatClearance'].includes(key)&&type==='band')||(key==='prongs'&&type!=='solitaire')||(key==='stoneCount'&&type!=='row')}}
    const collect=()=>{const out={};for(const [key,input] of Object.entries(fields))if(input.value!==''&&!input.closest('label').hidden)out[key]=input.value;return out}
    const fill=params=>{for(const [key,input] of Object.entries(fields))if(params[key]!==undefined)input.value=String(params[key]);visible()}
    const show=data=>{fill(data.params)
      const table=el('dl','','model-production');for(const [k,v] of data.rows){table.append(el('dt',k),el('dd',v))}
      const drawing=el('div','','model-parametric-drawing');drawing.innerHTML=data.svg
      result.replaceChildren(drawing,table)
      if(data.from==='model'&&data.measured)note.textContent='戒臂宽厚取自这款的 AI 模型（宽 '+data.measured.bandWidth+' mm，厚 '+data.measured.bandThickness+' mm），可以改。'}
    const run=async(send={})=>{note.textContent='';try{show(await api('parametric',{projectId,id:source.id,params:send}))}catch(err){note.textContent=err.message}}
    const preview=el('button','按参数生成','btn');preview.type='button';preview.onclick=()=>void run(collect())
    const save=el('button','导出 STEP 和生产文件','btn');save.type='button'
    save.onclick=async()=>{save.disabled=true;note.textContent='正在导出…'
      try{const done=await api('parametric',{projectId,id:source.id,params:collect(),export:true});note.textContent='已导出 '+done.files.length+' 个文件到：'+done.folder+(done.opened?'（已打开文件夹）':'')}
      catch(err){note.textContent='导出失败：'+err.message}
      save.disabled=false}
    fields.type.onchange=()=>{for(const key of ['bandWidth','bandThickness','profile','stoneDiameter','stoneCount'])fields[key].value='';visible();void run({type:fields.type.value,size:fields.size.value})}
    const actions=el('div','','model-remedy-actions');actions.append(preview,save)
    panel.append(el('p','戒圈、托圈、镶爪和宝石由程序按下面的数值生成，STEP 文件里的尺寸就是这些数值，金属和宝石是分开的实体。款式上的雕花等自由造型不在其中，可在 CAD 里以此为基础添加。','model-production-note'),form,actions,note,result)
    let loaded=false
    panel.addEventListener('toggle',()=>{if(panel.open&&!loaded){loaded=true;void run()}})
    root.querySelector('.model-preview').append(panel)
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
  // 模型文件里某个材质的原始基础色贴图（不经过缩略图转换，颜色不变）
  async function originalBase(index) {
    const bytes=new Uint8Array(await (await fetch(modelURL)).arrayBuffer()), view=new DataView(bytes.buffer)
    const jsonLength=view.getUint32(12,true), gltf=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLength)))
    const texture=gltf.textures?.[gltf.materials?.[index]?.pbrMetallicRoughness?.baseColorTexture?.index], image=gltf.images?.[texture?.source], bv=gltf.bufferViews?.[image?.bufferView]
    if (!bv) return null
    const start=20+jsonLength+8+(bv.byteOffset||0)
    return createImageBitmap(new Blob([bytes.subarray(start,start+bv.byteLength)],{type:image.mimeType||'image/png'}))
  }
  async function brightenMetal(viewer) {
    const load=url=>new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=no;img.src=url})
    // 材质：先看所选参数，没选就看构想里写的金属；都没有时按贴图冷暖判断（见下）
    const spec=source.spec||{}
    const named=metalTone((spec.choices?.metal||[]).join('')) || metalTone((String(spec.idea||'').match(/(足金|古法金|5G黄金|18K黄金|14K金|黄金|18K白金|白金|铂金|Pt950|925银|泰银|银|玫瑰金|双色|拼色)/)||[])[1])
    for (const [materialIndex,material] of (viewer.model?.materials || []).entries()) {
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
      // 黄金类：Tripo 常把钻石也标成镜面金属，校正时会被涂成金色。很亮且几乎无彩色的像素当宝石：不上色，保持无色并改成高光亮面，
      // 靠环境反射出明暗（像钻石的闪光）。以前改成非金属，小钻会显示成一块死白。
      // 白金、银等本身就是无彩色，分不出宝石，不做这一步
      // 宝石区域：先找很亮的无彩色像素，再把它周围几像素内的无彩色或很暗的像素也算进来——
      // Tripo 常把钻石的反光烤成黑色碎斑，不补上就会在钻石上留下黑点
      let mask=null
      if (warmTone) {
        mask=new Uint8Array(size*size)
        let any=false
        for (let p=0,i=0;p<mask.length;p++,i+=4) if (stoneTexel(d[i],d[i+1],d[i+2])) {mask[p]=1;any=true}
        if (any) {
          const R=10, row=new Uint8Array(size*size), near=new Uint8Array(size*size)
          for (let y=0;y<size;y++) {let last=-1e9;const o=y*size
            for (let x=0;x<size;x++) {if (mask[o+x]) last=x;if (x-last<=R) row[o+x]=1}
            last=1e9;for (let x=size-1;x>=0;x--) {if (mask[o+x]) last=x;if (last-x<=R) row[o+x]=1}}
          for (let x=0;x<size;x++) {let last=-1e9
            for (let y=0;y<size;y++) {if (row[y*size+x]) last=y;if (y-last<=R) near[y*size+x]=1}
            last=1e9;for (let y=size-1;y>=0;y--) {if (row[y*size+x]) last=y;if (last-y<=R) near[y*size+x]=1}}
          for (let p=0,i=0;p<mask.length;p++,i+=4) if (!mask[p] && near[p] && nearStoneTexel(d[i],d[i+1],d[i+2])) mask[p]=2
        } else mask=null
      }
      const stone=i=>mask!==null && mask[i>>2]>0
      const levels=[]
      let stones=0
      for (let i=0;i<d.length;i+=64) if (stone(i)) stones++; else if (metal[i+2]>=128) levels.push((linear(d[i])+linear(d[i+1])+linear(d[i+2]))/3)
      if (!levels.length) continue
      levels.sort((x,y)=>x-y)
      const median=Math.max(levels[levels.length>>1],1e-3)
      const recolor=median<0.35 // 已经够亮（例如 Tripo 去掉光影后的新模型）就不改金属颜色
      if (!recolor && !stones) continue
      // 黄金类：Tripo 偶尔把戒臂内侧标成非金属，留下铜褐色斑块；明显偏暖的非金属像素也按金属上色
      let stoneFixed=false
      for (let i=0;i<d.length;i+=4) {
        if (stone(i)) { metal[i+2]=255;metal[i+1]=Math.min(metal[i+1],STONE_ROUGHNESS);stoneFixed=true
          if (mask[i>>2]===2) {d[i]=228;d[i+1]=231;d[i+2]=236} // 补进来的暗斑改成和钻石一样的浅色
          continue }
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
      if (!recolor) {
        // 金属颜色不用改：只在原始贴图上把钻石里的暗斑补成浅色。不能把缩略图写回去——缩略图的颜色经过转换，写回去金属会偏橙
        if (!stoneFixed || !mask.includes(2)) continue
        const original=await originalBase(materialIndex).catch(()=>null)
        if (!original) continue
        g.clearRect(0,0,size,size);g.drawImage(original,0,0,size,size)
        const true_=g.getImageData(0,0,size,size), t=true_.data
        for (let p=0,i=0;p<mask.length;p++,i+=4) if (mask[p]===2) {t[i]=228;t[i+1]=231;t[i+2]=236;t[i+3]=255}
        g.putImageData(true_,0,0)
        pbr.baseColorTexture.setTexture(await viewer.createTexture(canvas.toDataURL('image/png')))
        continue
      }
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
    paintRemedy(record)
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
  async function start(options={}){
    if(pending.has(current?.status))return
    const regenerateFrom=current?.status==='done'?current.revision:undefined
    const retryUncertain=current?.status==='uncertain'
    if(retryUncertain&&!window.confirm('请先在 Tripo 任务列表核对。继续可能会创建第二个计费任务，确认重新提交？'))return
    readEpoch++;clearTimeout(timer)
    paint({status:'preparing'})
    clearTimeout(timer)
    try{paint(await api('models',{projectId,id:source.id,retryUncertain,regenerateFrom,...options}))}
    catch(err){
      if(closed)return
      const reason=err.message
      await read()
      if(!closed)message.textContent=reason
    }
  }
  if(button)button.onclick=()=>{if(!button.disabled)void start({quality:precise.checked?'detailed':undefined})}
  function keySaved(){
    if(current?.status!=='done' && !pending.has(current?.status))void read()
  }
  if(!savedOnly)document.addEventListener('tripo-key-saved',keySaved)
  if(savedOnly)paint({status:'done'})
  else void read()
  return ()=>{closed=true;releaseFullscreen();document.removeEventListener('tripo-key-saved',keySaved);clearTimeout(timer);stopParticles();clearModel()}
}
