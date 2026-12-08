import {reviewAt} from './writer-review.mjs'

// Keep the model's descriptive wording in the filmed action. These labels are
// used to compare setups across cuts, so equivalent camera terms share one key.
function vocabulary(groups){
  const terms=new Map()
  for(const [key,aliases] of Object.entries(groups)){
    for(const word of [key,...aliases])terms.set(word,key)
  }
  const pattern=[...terms.keys()].sort((a,b)=>b.length-a.length).map(word=>
    /^[a-z]/.test(word)?'\\b'+word+'\\b':word
  ).join('|')
  const matcher=new RegExp('(?:'+pattern+')(?!深)','gu')
  return {
    labels:Object.keys(groups),
    matches(value){
      if(typeof value!=='string')return []
      const text=value.normalize('NFKC').toLowerCase().replace(/[-‐‑]/gu,' ')
      return Array.from(text.matchAll(matcher)).filter(match=>{
        const before=text.slice(0,match.index).split(/[，,。；;、：:]|改用|改为|而是/u).at(-1)
        return !/(?:避免|禁止|排除|不要|不用|不取|不拍|不是|而非|非|\bnot\b|\bwithout\b)[^，。；]{0,12}$/u.test(before)
      }).map(match=>terms.get(match[0]))
    }
  }
}

const scaleTerms=vocabulary({
  远景:['大远景','远距离全貌','extreme long shot','els'],
  全景:['大全景','全身景','全身镜头','全身全景','wide shot','full shot','ws'],
  中全景:['中全身景','medium full shot','medium long shot','mls'],
  中景:['medium shot','ms'],中近景:['medium close up','mcu'],
  近景:['近距离镜头'],特写:['局部特写','close up','cu'],
  大特写:['极致特写','极近特写','极近景','超特写','微距大特写','微距局部特写','微距特写','微距','extreme close up','ecu','macro']
})
const angleTerms=vocabulary({
  正面:['正前方','正前','正视','正对镜头','frontal','front view'],
  前侧面:['正面偏侧','侧前面','前侧方','侧前方','左前方','右前方','左前','右前','侧前','前侧','front three quarter'],
  侧面:['正侧面','正侧方','左侧面','右侧面','左侧方','右侧方','正侧','侧向','侧视','profile','side view'],
  后侧面:['侧后面','后侧方','侧后方','左后方','右后方','左后','右后','侧后','后侧','rear three quarter'],
  背面:['正后方','正后','后方','背向','背视','后视','rear view','back view']
})
const heightTerms=vocabulary({
  平视:['水平视角','水平机位','视线齐平','眼平','eye level'],
  俯拍:['俯视','俯角','high angle'],仰拍:['仰视','仰角','low angle'],
  顶拍:['垂直俯拍','垂直俯视','正上方俯拍','正上方俯视','正俯拍','正顶视','顶视','正上方垂拍','top down','overhead'],
  底拍:['垂直仰拍','垂直仰视','正下方仰拍','正下方仰视','正仰拍','底视','bottom up']
})
export const scales=scaleTerms.labels,angles=angleTerms.labels,heights=heightTerms.labels
function singleTerm(terms,value){
  const matches=new Set(terms.matches(value))
  return matches.size===1?[...matches][0]:undefined
}
export const cameraAngle=value=>singleTerm(angleTerms,value)
export const cameraHeight=value=>singleTerm(heightTerms,value)

// Framing can describe a move from one scale to another. Only the opening
// clause defines the first frame; a later reveal cannot establish its scale.
export function openingScale(value){
  if(typeof value!=='string')return
  const first=value.split(/随后|接着|然后|最终|最后|切至|切到|转为|转至|转入|推至|拉至|拉远至|推近至|→/u)[0]
  if(/(?:或|任选|二选一|\/)/u.test(first))return singleTerm(scaleTerms,first)
  return scaleTerms.matches(first)[0]
}
export function onlyCloseFraming(value){
  const words=scaleTerms.matches(value)
  return words.length?words.every(s=>s==='特写'||s==='大特写'):/局部/.test(value||'')
}

export function cameraSetup(coverage,allowedScales,framing){
  if(!coverage||typeof coverage!=='object'||Array.isArray(coverage)){
    throw Error('请补齐本镜机位与首尾帧，按给定结构返回完整 coverage 对象。')
  }
  function field(key,label,allowed,value){
    return reviewAt(key,()=>{
      if(!allowed.includes(value))throw Error('本镜的'+label+'须填写一个明确的起幅值，可选「'+allowed.join('、')+'」。')
      return value
    })
  }
  const {opening}=coverage
  const scale=field('scale','景别',allowedScales,singleTerm(scaleTerms,coverage.scale)??openingScale(framing)??openingScale(opening?.crop))
  const angle=field('angle','水平方位',angles,cameraAngle(coverage.angle)??cameraAngle(opening?.view)??cameraAngle(framing))
  const height=field('height','机位俯仰',heights,cameraHeight(coverage.height)??cameraHeight(coverage.angle)??cameraHeight(opening?.view)??cameraHeight(framing))
  const focus=reviewAt('focus',()=>{
    const text=(typeof coverage.focus==='string'&&coverage.focus.trim())||opening?.visual
    if(typeof text!=='string'||!text.trim()||/[{}]/u.test(text))throw Error('请用一句话写清起幅可见的部位和焦点。')
    return text.trim().replace(/\s*[\r\n]+\s*/gu,' ')
  })
  return {scale,angle,height,focus}
}
