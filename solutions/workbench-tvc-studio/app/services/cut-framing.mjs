import {cameraSubjectKey} from '../public/video-prompts.mjs'
import {cameraAngle,cameraHeight} from './camera-coverage.mjs'
import {reviewAt} from './writer-review.mjs'

const crops=['环境带主体','完整主体','主体局部','微距细节']
const views=['正面','前侧面','侧面','后侧面','背面','俯视','仰视']
export const cutInstructions='coverage 还须给 opening 和 closing，分别描述剪入的第一帧与剪出前最后可读的一帧。各为 {assetId,crop,view,size,part,visual}。assetId 是该帧视觉中心已绑定的人物、道具或场景 ID；crop 选 '+crops.join('/')+'；view 选 '+views.join('/')+'；size 是可见主体沿自身长轴占画幅对应方向的百分比整数 1–100；part 用简短一致的部位名（完整主体填“整体”）；visual 只写这一帧真正可见的部位、位置和焦点。对照实际分段的起幅和落幅，不把推近后的结果冒充开场。切入时直接给出新信息，并让观众有时间读清。若前镜落在完整人物或产品上，下镜可直接从局部动作、材质或另一侧的空间关系起拍。把冲突的旧画面、站位、景别和运镜用 patches 一并改正。允许固定镜头的开头与结尾相同。'

const cropAliases=new Map([
  ['主体与环境','环境带主体'],['主体及环境','环境带主体'],
  ['主体全貌','完整主体'],['主体整体','完整主体'],['主体完整入画','完整主体'],['全身入画','完整主体'],
  ['局部','主体局部'],['局部特写','主体局部'],['主体局部特写','主体局部'],
  ['微距','微距细节'],['微距特写','微距细节'],['微距细节特写','微距细节']
])
function frameView(value){
  if(typeof value!=='string')return
  const text=value.trim()
  if(views.includes(text))return text
  const horizontal=cameraAngle(text),height=cameraHeight(text)
  const vertical=['俯拍','顶拍'].includes(height)?'俯视':['仰拍','底拍'].includes(height)?'仰视':undefined
  // "平视" alone gives no subject-facing direction. If both axes are
  // specified, ask which view dominates this cut instead of guessing.
  if(!(horizontal&&vertical))return horizontal||vertical
}
function readFrame(frame,refs,label,detailOnly){
  if(!frame||typeof frame!=='object'||Array.isArray(frame))throw Error(label+'须包含 assetId、crop、view、size、part、visual 六项')
  const asset=reviewAt('assetId',()=>{
    const id=typeof frame.assetId==='string'?frame.assetId.trim():frame.assetId
    const matched=refs.find(a=>a.id===id)
    if(!matched)throw Error(label+'的 assetId 须填写本镜实际入画的已绑定资产 ID：'+refs.map(a=>a.id).join('、'))
    return matched
  })
  const crop=reviewAt('crop',()=>{
    const raw=typeof frame.crop==='string'?frame.crop.trim():''
    const crop=cropAliases.get(raw)??raw
    const allowed=detailOnly?crops.slice(2):crops
    if(!allowed.includes(crop))throw Error(label+'的 crop 须按取景边界选择：'+allowed.join('、'))
    return crop
  })
  const view=reviewAt('view',()=>{
    const view=frameView(frame.view)
    if(!views.includes(view))throw Error(label+'的 view 须填写实际观察方向：'+views.join('、'))
    return view
  })
  const size=reviewAt('size',()=>{
    const raw=typeof frame.size==='string'?frame.size.normalize('NFKC').trim():frame.size
    const percent=typeof raw==='string'?/^(?:约\s*)?(?:占(?:画幅|画面)?\s*)?(\d{1,3}(?:\.0+)?)\s*%?$/u.exec(raw):null
    const size=percent?Number(percent[1]):raw
    if(!Number.isInteger(size)||size<1||size>100)throw Error(label+'的 size 须填写 1–100 的整数百分比')
    return size
  })
  function textField(key,description){
    return reviewAt(key,()=>{
      const value=frame[key]
      if(typeof value!=='string'||!value.trim()||/[{}]/.test(value))throw Error(label+'的 '+key+' 须填写'+description)
      const line=value.trim().replace(/\s+/gu,' ')
      const text=key==='part'?line.replace(/(\p{Script=Han}) (?=\p{Script=Han})/gu,'$1'):line
      if(key==='part'&&crops.indexOf(crop)>=2&&/^(?:整体|主体整体|完整主体|全身|全貌)$/.test(text))throw Error(label+'的 part 须写清特写的具体部位，遵守局部取景边界')
      return text
    })
  }
  const part=textField('part','画面实际可见的部位'),visual=textField('visual','具体可见的画面和焦点')
  return {assetId:asset.id,subject:cameraSubjectKey(asset)||'scene:'+asset.id,name:asset.name,crop,view,size,part,visual}
}

const viewGroup=view=>({'前侧面':'正面','后侧面':'背面'}[view]||view)
function similarFrame(a,b){
  if(!a||!b||a.subject!==b.subject||viewGroup(a.view)!==viewGroup(b.view))return false
  const local=f=>crops.indexOf(f.crop)>=2
  if(local(a)!==local(b)||Math.abs(a.size-b.size)>22)return false
  return !local(a)||a.part===b.part
}

export function checkCutFrames(shot,coverage,refs,history,shots,detailOnly,closingDetailOnly=detailOnly){
  const opening=reviewAt('opening',()=>readFrame(coverage.opening,refs,'首帧',detailOnly))
  const closing=reviewAt('closing',()=>readFrame(coverage.closing,refs,'尾帧',closingDetailOnly))
  const index=shots.findIndex(s=>s.id===shot.id)
  for(const other of history){
    const distance=shots.findIndex(s=>s.id===other.id)-index
    let conflict
    if(distance===-1&&similarFrame(other.closing,opening))conflict='前镜尾帧与本镜首帧'
    else if(distance===1&&similarFrame(closing,other.opening))conflict='本镜尾帧与后镜首帧'
    else if(similarFrame(opening,other.opening))conflict='两镜首帧'
    if(conflict)throw Error('与 '+other.id+' 的构图重复（'+conflict+'）。请直接改变第一眼看到的部位、主体占幅或观察面，并同步改写冲突的分段。')
  }
  return {opening,closing}
}

export function frameCue(label,frame){
  return label+'：'+frame.name+'，'+frame.crop+'，'+frame.view+'，约占画幅 '+frame.size+'%，焦点在'+frame.part+'。'+frame.visual
}
