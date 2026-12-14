// AI 润色（页面侧）：创意描述、故事方案卡、分镜卡、音乐配音卡各带一个「AI 润色」按钮。
// 点开是一个小框：一句可选的修改要求 +「润色」。模型只改这一个模块的文字，结果先给「润色前 / 润色后」对照，
// 点「采用」才保存——保存走和手动编辑同一条路径（studio.mjs 传进来的 apply），点「放弃」什么都不改。
// 页面整块重画（render）时，view.mjs 用 polishButton / polishPanel 把框按当前状态画回去；框自己的变化只重画框。
import {t,statusText} from './locale.mjs'
import {icon} from './icons.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {numberStoryScript} from './story-numbering.mjs'
import {shotFields} from './templates.mjs'
import {soundTracks} from './soundtrack.mjs'
import {briefPhotos} from './brief-product.mjs'

const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const polishInstructionLimit=200
// 长故事方案分段并发润色，最多要等几轮模型调用
const requestTimeoutMs=330000
const KEPT='原文没有改动。'

const shotLabels={title:'镜头标题',...Object.fromEntries(Object.entries(shotFields).filter(([key])=>key!=='duration'))}
const cutLocked=['visual','framing','camera']
const soundLabels={
  music:{style:'配乐风格'},
  narration:{line:'音色文案',style:'朗读风格'},
  voice:{line:'音色文案',style:'音色与气质'}
}
// 框顶写明润色的是哪一块（2026-12-14 用户反馈「不知道润色的哪里」）
const moduleNames={brief:()=>'创意描述',story:()=>'这个故事方案',shot:()=>'这个分镜镜头',
  sound:(p,id)=>{const k=soundTracks(p).find(s=>s.key===id)?.kind;return k==='narration'?'旁白':k==='music'?'这条配乐':'这个角色的音色'}}
// 只润色某一个字段时，输入框的示例换成贴这个字段的
const fieldExamples={style:'想怎么改？例如：更温柔、语速慢一点、更有高级感',line:'想怎么改？例如：更口语、更短、突出卖点'}
const pick=(record,labels)=>Object.fromEntries(Object.keys(labels).map(key=>[key,String(record?.[key]??'')]))

// 每种模块：从项目里取原文（字段 → 文字）、字段名、发给服务端的内容
const kinds={
  // 创意描述：带上已识别参考图的图号、名称和画面描述（不发图片本身），让模型把图里的内容写进创意
  brief:{
    action:'polishBrief',reply:'creative',
    labels:()=>({brief:'创意描述'}),
    source:p=>({brief:String(p.brief??'')}),
    input:(fields,p)=>({creative:fields,references:briefPhotos(p).filter(photo=>photo.name||photo.description)
      .map(({number,name,description})=>({number,name:name||'',description:description||''}))})
  },
  story:{
    action:'polishStory',reply:'story',
    labels:()=>({title:'方案标题',angle:'创意方向',summary:'故事梗概',script:'脚本正文'}),
    source(p,id){
      const story=p.stories?.find(s=>s.id===id)
      return story&&{title:story.title||'',angle:story.angle||'',summary:story.summary||'',script:numberStoryScript(story.script||'',p.brief)}
    },
    input:fields=>({story:fields})
  },
  shot:{
    action:'polishShot',reply:'shot',
    labels(p,id){
      const shot=p.shots?.find(s=>s.id===id)
      const multi=shot?.cuts?.length>1
      return Object.fromEntries(Object.entries(shotLabels).filter(([key])=>!multi||!cutLocked.includes(key)))
    },
    source(p,id){
      const shot=p.shots?.find(s=>s.id===id)
      return shot&&pick(shot,this.labels(p,id))
    },
    input(fields,p,id){
      const shot=p.shots.find(s=>s.id===id)
      return {shot:{...fields,duration:Number(shot.duration)},multiCut:shot.cuts?.length>1}
    }
  },
  sound:{
    action:'polishSound',reply:'track',
    labels(p,key){return soundLabels[soundTracks(p).find(s=>s.key===key)?.kind]||{}},
    source(p,key){
      const track=soundTracks(p).find(s=>s.key===key)
      return track&&soundLabels[track.kind]&&pick(track,soundLabels[track.kind])
    },
    input(fields,p,key){
      const track=soundTracks(p).find(s=>s.key===key)
      return {track:{kind:track.kind,name:track.name,...fields}}
    }
  }
}

const boxes=new Map()   // 打开着的润色框：项目 id + 模块 → 状态（story-1、shot-3 这类 id 在各项目里会重复，所以要带上项目 id）
const locks=new Map()   // 上次画按钮时，这个模块是否正在生成 / 复核
let hooks=null
const keyOf=(kind,id)=>kind+'|'+id
const boxKey=(kind,id,projectId=hooks?.project()?.id)=>String(projectId??'')+'|'+keyOf(kind,id)

function currentBox(kind,id){
  const box=boxes.get(boxKey(kind,id))
  return box&&box.projectId===hooks?.project()?.id?box:null
}
/** 勾选要润色的字段（没勾过 = 全部） */
function selectedKeys(box,keys){return box.only?keys.filter(key=>box.only.includes(key)):keys}
function blocked(kind,id){return Boolean(hooks?.busy?.()||locks.get(keyOf(kind,id)))}

/** 某个字段旁的小「润色」按钮：打开同一个润色框，只勾这一个字段 */
export function polishFieldButton(kind,id,field,{disabled=false}={}){
  return `<button type="button" class="soft polish-field-toggle" data-polish="toggle" data-polish-kind="${e(kind)}" data-polish-id="${e(id)}" data-polish-only="${e(field)}"${disabled?' disabled title="'+e(t('正在生成或复核，完成后可以润色'))+'"':''}>${icon('wand',13)}${t('润色')}</button>`
}

/** 模块卡上的「AI 润色」按钮；disabled = 这个模块正在生成或复核 */
export function polishButton(kind,id,{disabled=false}={}){
  locks.set(keyOf(kind,id),Boolean(disabled))
  const open=Boolean(currentBox(kind,id))
  return `<button type="button" class="soft polish-toggle" data-polish="toggle" data-polish-kind="${e(kind)}" data-polish-id="${e(id)}" aria-expanded="${open}"${disabled?' disabled title="'+e(t('正在生成或复核，完成后可以润色'))+'"':''}>${icon('wand',14)}${t('AI 润色')}</button>`
}

/** 润色框的位置（关着时是空的） */
export function polishPanel(kind,id){
  return `<div class="polish-slot" data-polish-slot="${e(keyOf(kind,id))}">${panelBody(kind,id)}</div>`
}

function panelBody(kind,id){
  const box=currentBox(kind,id)
  if(!box)return ''
  const locked=blocked(kind,id),working=box.loading||box.applying
  const attrs=`data-polish-kind="${e(kind)}" data-polish-id="${e(id)}"`
  const run=box.loading?`<i class="dot-loader" aria-hidden="true"></i>${t('正在润色…')}`:`${icon('wand',14)}${t('润色')}`
  const p=hooks.project(),labels=kinds[kind].labels(p,id)||{},keys=Object.keys(labels),only=selectedKeys(box,keys)
  const name=t(moduleNames[kind]?.(p,id)||'这一块')
  const scope=keys.length>1
    ?`<div class="polish-scope" role="group" aria-label="${e(t('润色哪些内容'))}"><span>${t('润色{0}的：',name)}</span>${keys.map(key=>`<label class="polish-scope-item"><input type="checkbox" data-polish="scope" ${attrs} data-polish-field="${e(key)}"${only.includes(key)?' checked':''}${working||locked?' disabled':''}>${e(t(labels[key]))}</label>`).join('')}</div>`
    :`<div class="polish-scope"><span>${t('润色{0}的：',name)}</span><b>${e(t(labels[keys[0]]||''))}</b></div>`
  const example=only.length===1&&fieldExamples[only[0]]&&kind==='sound'?fieldExamples[only[0]]:'想怎么改？例如：更有悬念、口语一点、突出续航'
  return `<div class="polish-box" role="group" aria-label="${e(t('AI 润色'))}">
    ${scope}
    <div class="polish-ask"><input class="input polish-input" data-polish="instruction" ${attrs} maxlength="${polishInstructionLimit}" value="${e(box.instruction)}" placeholder="${e(t(example))}" aria-label="${e(t('润色要求（可不填）'))}"${working||locked?' disabled':''}>
      <button type="button" class="soft polish-run" data-polish="run" ${attrs}${working||locked||!only.length?' disabled':''}>${run}</button></div>
    <p class="tiny">${t('不填要求就做通用润色：更顺口、更具体，意思不变。只改上面勾选的内容，结果先给你对照，点「采用」才保存。')}</p>
    ${box.error?`<p class="error" role="alert">${e(box.error)}</p>`:''}
    ${box.after?preview(box,attrs,locked):''}</div>`
}

function preview(box,attrs,locked){
  const changed=Object.keys(box.after).filter(key=>box.after[key]!==box.before[key])
  const same=Object.keys(box.after).filter(key=>!changed.includes(key)).map(key=>t(box.labels[key]))
  const rows=changed.map(key=>`<div class="polish-field"><b>${e(t(box.labels[key]))}</b><div class="polish-pair">
      <div class="polish-before"><small>${t('润色前')}</small><p>${e(box.before[key])}</p></div>
      <div class="polish-after"><small>${t('润色后')}</small><p>${e(box.after[key])}</p></div></div></div>`).join('')
  return `<div class="polish-preview" aria-live="polite"><p class="polish-head">${t('润色结果（还没保存）')}</p>
    ${rows||`<p class="tiny">${t('模型没有改动任何内容。')}</p>`}
    ${changed.length&&same.length?`<p class="tiny">${e(t('未改动：{0}',same.join(t('、'))))}</p>`:''}
    <div class="actionrow end"><button type="button" class="soft" data-polish="discard" ${attrs}${box.applying?' disabled':''}>${t('放弃')}</button><button type="button" class="primary" data-polish="apply" ${attrs}${!changed.length||locked||box.applying?' disabled':''}>${icon('check',14)}${t(box.applying?'正在保存…':'采用')}</button></div></div>`
}

function update(kind,id){
  const key=keyOf(kind,id)
  for(const slot of document.querySelectorAll('[data-polish-slot="'+CSS.escape(key)+'"]'))slot.innerHTML=panelBody(kind,id)
  for(const toggle of document.querySelectorAll('[data-polish=toggle][data-polish-kind="'+CSS.escape(kind)+'"][data-polish-id="'+CSS.escape(id)+'"]'))toggle.setAttribute('aria-expanded',String(Boolean(currentBox(kind,id))))
}
function focusInput(kind,id){
  document.querySelector('[data-polish=instruction][data-polish-kind="'+CSS.escape(kind)+'"][data-polish-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true})
}

function failure(message){
  const text=statusText(String(message||'').trim())||t('AI 润色没有完成。')
  return t('润色没有完成：{0}',text)+(String(message).includes(KEPT)?'':' '+t(KEPT))
}

async function request(action,input,signal){
  const timeout=AbortSignal.timeout(requestTimeoutMs)
  let response
  try{
    response=await fetch('/api/studio',{method:'POST',cache:'no-store',headers:studioHeaders({'content-type':'application/json'}),
      body:JSON.stringify({action,input,credentials:{apiKey:hooks.writerKey()}}),signal:AbortSignal.any([signal,timeout])})
  }catch(error){
    if(signal.aborted)throw error
    throw new Error(timeout.aborted?'AI 润色等待超时。':'没有连上本机服务。')
  }
  let data
  try{data=await response.json()}catch{throw new Error(signal.aborted?'已取消。':'AI 润色的回复不完整。')}
  if(!response.ok)throw new Error(data?.error||'AI 润色没有完成。')
  return data
}

function toggle(kind,id,only){
  const key=boxKey(kind,id),box=currentBox(kind,id)
  // 字段旁的「润色」：框已开着就改成只润色这个字段（再点一次同一个字段才关）
  if(box&&only&&!(box.only?.length===1&&box.only[0]===only)&&!box.loading&&!box.applying){box.only=[only];box.after=null;box.error='';update(kind,id);focusInput(kind,id);return}
  if(box){box.controller?.abort();boxes.delete(key);update(kind,id);return}
  if(blocked(kind,id))return
  // 万一同一个键下还留着旧框（例如项目被替换成同 id 的新对象），先停掉它还在等的润色请求
  boxes.get(key)?.controller?.abort()
  boxes.set(key,{projectId:hooks.project().id,instruction:'',loading:false,applying:false,error:'',before:null,after:null,labels:{},...(only?{only:[only]}:{})})
  update(kind,id);focusInput(kind,id)
}

async function run(kind,id){
  const box=currentBox(kind,id),spec=kinds[kind]
  if(!box||box.loading||box.applying||blocked(kind,id))return
  const p=hooks.project(),fields=spec.source(p,id)
  if(!fields){box.error=t('找不到这段内容，请刷新后重试。');update(kind,id);return}
  if(!hooks.writerReady())return
  const labels=spec.labels(p,id),keys=Object.keys(fields),only=selectedKeys(box,keys)
  if(!only.length){box.error=t('请至少勾选一项要润色的内容。');update(kind,id);return}
  const partial=only.length<keys.length
  const scopeNote=partial?`只改「${only.map(key=>labels[key]).join('」「')}」，其他内容一字不改。`:''
  const instruction=(scopeNote+box.instruction.trim()).slice(0,polishInstructionLimit)
  const controller=new AbortController()
  Object.assign(box,{loading:true,error:'',after:null,before:fields,labels,snapshot:JSON.stringify(fields),controller})
  update(kind,id)
  try{
    const reply=await request(spec.action,{...hooks.context(),...(instruction?{instruction}:{}),...spec.input(fields,p,id)},controller.signal)
    if(controller.signal.aborted)return
    const result=reply?.[spec.reply]
    if(!result||Object.keys(fields).some(key=>typeof result[key]!=='string'))throw new Error('AI 润色的回复不完整。')
    box.after=pick(result,fields)
    // 没勾的字段即使模型改了也不收
    for(const key of keys)if(!only.includes(key))box.after[key]=fields[key]
  }catch(error){
    if(controller.signal.aborted)return
    box.error=failure(error.message)
  }finally{
    if(box.controller===controller){box.loading=false;box.controller=null}
  }
  if(currentBox(kind,id)===box){update(kind,id);document.querySelector('[data-polish=apply][data-polish-kind="'+CSS.escape(kind)+'"][data-polish-id="'+CSS.escape(id)+'"]:enabled')?.focus({preventScroll:true})}
}

async function apply(kind,id){
  const box=currentBox(kind,id),spec=kinds[kind]
  if(!box?.after||box.applying||blocked(kind,id))return
  const p=hooks.project(),current=spec.source(p,id)
  if(!current||JSON.stringify(current)!==box.snapshot){
    Object.assign(box,{after:null,error:t('这段内容在润色期间被改过了，请重新润色。')})
    update(kind,id);return
  }
  box.applying=true;update(kind,id)
  try{
    // 和手动编辑同一条保存路径：失效、复核状态与手动修改完全一样
    const saved=await hooks.apply[kind](id,{...current,...box.after})
    if(saved===false)throw new Error('没能保存润色结果。')
    if(boxes.get(boxKey(kind,id,box.projectId))===box)boxes.delete(boxKey(kind,id,box.projectId))
  }catch(error){
    box.error=failure(error.message)
  }finally{box.applying=false}
  update(kind,id)
}

function discard(kind,id){
  const box=currentBox(kind,id)
  if(!box||box.applying)return
  Object.assign(box,{after:null,error:''})
  update(kind,id);focusInput(kind,id)
}

/**
 * studio.mjs 启动时调用一次。
 * hooks: project() 当前项目；busy() 页面忙；writerKey() / writerReady() 文本服务；context() {brief,platform,duration}；
 *        apply.story|shot|sound(id, fields) 走手动编辑的同一条保存路径，返回 false 表示没保存
 */
export function initPolish(options){
  if(hooks){hooks=options;return}
  hooks=options
  document.addEventListener('click',event=>{
    const target=event.target.closest?.('[data-polish]')
    if(!target||target.disabled||target.dataset.polish==='instruction')return
    const {polish:act,polishKind:kind,polishId:id}=target.dataset
    if(!kinds[kind])return
    if(act==='toggle')toggle(kind,id,target.dataset.polishOnly||'')
    else if(act==='scope'){
      const box=currentBox(kind,id)
      if(!box||box.loading||box.applying)return
      const keys=Object.keys(kinds[kind].labels(hooks.project(),id)||{})
      const set=new Set(selectedKeys(box,keys)),field=target.dataset.polishField
      if(target.checked)set.add(field);else set.delete(field)
      box.only=keys.filter(key=>set.has(key));box.after=null;box.error=''
      update(kind,id)
    }
    else if(act==='run')void run(kind,id)
    else if(act==='apply')void apply(kind,id)
    else if(act==='discard')discard(kind,id)
  })
  document.addEventListener('input',event=>{
    const target=event.target
    if(target.dataset?.polish!=='instruction')return
    const box=currentBox(target.dataset.polishKind,target.dataset.polishId)
    if(box)box.instruction=target.value.slice(0,polishInstructionLimit)
  })
  document.addEventListener('keydown',event=>{
    const target=event.target
    if(event.key!=='Enter'||event.isComposing||target.dataset?.polish!=='instruction')return
    event.preventDefault()
    void run(target.dataset.polishKind,target.dataset.polishId)
  })
}
