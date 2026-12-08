import {validateShotCuts} from '../public/shot-cuts.mjs'
import {directionFields,directionVersion} from '../public/shot-direction.mjs'
import {isReviewInstruction} from './review-content.mjs'
import {hasEditDetail,selectDetailSegment} from './edit-plan.mjs'
import {reviewAt} from './writer-review.mjs'

const shotFields=['title','visual','framing','lighting','voiceover','sound','camera']
const beatFields=['visual','blocking','avoid','constraint','camera','sound','intent']
const sharedFields=['visual','framing','camera']
const aliases={title:'镜头标题',visual:'画面描述',framing:'景别',lighting:'光影氛围',voiceover:'对白或旁白',sound:'音效',camera:'运镜',blocking:'站位与朝向',avoid:'禁止事项',constraint:'动作约束',intent:'动作意图',beats:'动作段',...directionFields}

function segmentNumber(value,count){
  const n=typeof value==='string'&&/^\d+$/.test(value.trim())?Number(value):value
  if(Number.isInteger(n)&&n>=1&&n<=count)return n
}

const detailWords=new Intl.Segmenter('zh',{granularity:'word'})
const genericShotWords=new Set('镜头 画面 模特 产品 商品 特写 近景 微距 随后 清晰 可见 进入 展示 呈现 展现 the and from into shot close product'.split(' '))

// This only locates a signed picture; it does not grade the action. Require
// independent distinguishing cues so similar adjacent cuts don't tie-break to 1.
function picturedSegment(detail,segments){
  if(!segments?.length)return
  const exact=selectDetailSegment(detail,segments)
  if(exact!==undefined)return exact+1
  const words=new Set()
  let precedingHan=''
  for(const {segment,isWordLike} of detailWords.segment(detail)){
    const word=segment.toLowerCase()
    // ICU may tokenize a compound such as 网布 or 回弹 as separate Han letters.
    const singleHan=/^\p{Script=Han}$/u.test(word)
    if(precedingHan&&singleHan)words.add(precedingHan+word)
    precedingHan=singleHan?word:''
    if(isWordLike&&word.length>=2&&!genericShotWords.has(word))words.add(word)
  }
  const pictures=segments.map(segment=>String(segment.visual??'').toLowerCase())
  const scores=pictures.map(()=>0)
  for(const word of words){
    const hits=pictures.map(picture=>picture.includes(word))
    const index=hits.indexOf(true)
    if(index!==-1&&index===hits.lastIndexOf(true))scores[index]++
  }
  const [highest,second]=[...scores].sort((a,b)=>b-a)
  if(highest>=2&&highest-second>=2)return scores.indexOf(highest)+1
}

export function reviewDetailSegment(initial,timing){
  const detail=timing.edit?.detail??initial.edit?.detail
  if(!detail)return
  const segments=initial.cuts?.length>1?initial.cuts:(timing.cuts?.length>1?timing.cuts:initial.beats)
  if(!segments?.length)return
  const cuts=timing.cuts?.length===segments.length?timing.cuts:undefined
  return segmentNumber(timing.detailSegment,segments.length)??segmentNumber(initial.detailSegment,segments.length)??
    picturedSegment(detail,segments)??picturedSegment(detail,cuts)
}

// Later video prompts anchor the approved close-up to the signed picture.
// The plan describes its intent. Never copy its old prose back into that picture.
export function bindSignedDetail(card,initial,timing,selected){
  const detail=card.edit?.detail
  if(!detail)return card
  const multi=card.cuts?.length>1
  const segments=multi?card.cuts:card.beats
  const before=multi?initial.cuts:initial.beats
  const original=reviewDetailSegment(initial,timing)
  const planned=multi&&timing.cuts?.length===segments.length?selectDetailSegment(timing.edit?.detail,timing.cuts):undefined
  const samePicture=before?.length===segments.length&&original&&before[original-1]?.visual===segments[original-1]?.visual
  const number=segmentNumber(selected,segments.length)??picturedSegment(detail,segments)??
    segmentNumber(timing.detailSegment,segments.length)??(planned!==undefined?planned+1:undefined)??(samePicture?original:undefined)
  if(!number){
    return reviewAt('detailSegment',()=>{
      throw Error('从已签画面无法唯一确定商品特写。请确认实际拍摄的那一段并填写 detailSegment（1 至 '+segments.length+'）；尚未入镜时亲自补写对应子镜的画面。')
    })
  }
  const index=number-1
  if(!hasEditDetail(detail,segments[index].visual))card.edit={...card.edit,detail:segments[index].visual}
  card.detailSegment=index+1
  return card
}

function object(value,name){
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error(name+' 须为对象。')
  return value
}

function field(row,key){
  if(!row)return
  for(const name of [key,aliases[key],...(key==='constraint'?['constraints','约束','连续性约束']:[])]){
    if(name&&Object.hasOwn(row,name)){
      const value=row[name]
      if(key==='constraint'&&Array.isArray(value)&&value.every(item=>typeof item==='string'))return value.join(' ')
      return value
    }
  }
}

function textFields(row,original,keys){
  object(row,'分镜定稿字段')
  const result={}
  for(const key of keys){
    const supplied=field(row,key)
    const previous=field(original,key)
    const value=supplied===undefined?previous:supplied
    if(typeof value!=='string'||!value.trim())throw Error('定稿缺少可保存的字段 '+key+'。')
    if(value!==previous&&isReviewInstruction(value))throw Error('请在 '+key+' 交付实际正文，目前只有修改要求。')
    result[key]=value
  }
  return result
}

function beatRows(value){
  return Array.isArray(value)?value:value?[value]:[]
}

function cardCuts(revised,initial,timing,card){
  const original=initial.cuts??timing.cuts
  const locked=timing.cuts??original
  let input=revised.cuts===undefined?original:revised.cuts
  if(input===undefined){
    if(!timing.storyShotIds?.length)return
    if(timing.storyShotIds.length>1&&!timing.singleTake)throw Error('本卡缺少各故事镜头对应的子镜。')
    input=[{...card,duration:timing.duration,storyShotIds:timing.storyShotIds}]
  }
  if(!Array.isArray(input)||(locked&&input.length!==locked.length))throw Error('定稿子镜须与本卡的切点逐项对应。')
  const projected=input.map((cut,i)=>{
    const slot=locked?.[i]
    const source=original?.[i]
    const words=textFields(cut,source,sharedFields)
    if(slot?.storyShotIds&&Array.isArray(cut.storyShotIds)&&cut.storyShotIds.join(',')!==slot.storyShotIds.join(',')){
      throw Error('定稿子镜的故事镜头编号或顺序与本卡不符。')
    }
    return {...words,duration:slot?.duration??cut.duration,storyShotIds:slot?.storyShotIds??cut.storyShotIds}
  })
  const valid=validateShotCuts(projected,timing.duration)
  if(!locked&&Array.isArray(timing.storyShotIds)){
    const ordered=valid.flatMap(cut=>cut.storyShotIds)
    if(ordered.join(',')!==timing.storyShotIds.join(','))throw Error('定稿子镜须对应本卡的故事镜头编号和顺序。')
  }
  return projected.map((cut,i)=>({...cut,storyShotIds:valid[i].storyShotIds}))
}

// A cut and its matching action beat share the camera, size and picture on a
// multi-cut card. A single take can legitimately have a more detailed beat.
function syncSharedText(card,initial,originalBeats,timing){
  if(!card.cuts||card.cuts.length!==card.beats.length)return
  for(const [i,cut] of card.cuts.entries()){
    const beat=card.beats[i],oldCut=initial.cuts?.[i]??timing.cuts?.[i],oldBeat=originalBeats[i]
    for(const key of sharedFields){
      const first=field(oldCut,key),second=field(oldBeat,key)
      const cutChanged=cut[key]!==first,beatChanged=beat[key]!==second
      if(card.cuts.length>1){
        // The actual cut owns these shared values if the director supplies two
        // new versions. A change authored only on the beat still wins.
        if(beat[key]!==undefined&&beatChanged&&!cutChanged)cut[key]=beat[key]
        else beat[key]=cut[key]
        continue
      }
      if(first===undefined)continue
      const before=field(initial,key),shotChanged=card[key]!==before
      if(shotChanged){
        if(!cutChanged&&first===before)cut[key]=card[key]
        if(!beatChanged&&second===before)beat[key]=card[key]
      }else if(first===before&&cutChanged)card[key]=cut[key]
      else if(second===before&&beatChanged)card[key]=beat[key]
      if(first!==second)continue
      if(cutChanged&&!beatChanged)beat[key]=cut[key]
      if(beatChanged&&!cutChanged)cut[key]=beat[key]
    }
  }
}

// The director submits publishable copy. Only assemble the persisted card DTO
// and its locked timeline here; never send the wording through a writer again.
export function finalizeDirectorCard(revised,initial,timing){
  object(revised,'复核定稿')
  object(initial,'原分镜')
  if(typeof timing?.id!=='string'||!timing.id||!Number.isInteger(timing.duration)||timing.duration<1)throw Error('缺少本卡编号或时长。')
  if(revised.id!==undefined&&revised.id!==timing.id)throw Error('复核定稿的镜头编号与本卡不符。')
  const card={id:timing.id,duration:timing.duration,...textFields(revised,initial,[...shotFields,'stillPrompt'])}
  const direction=revised.direction===undefined?initial.direction:revised.direction
  card.direction=textFields(direction,initial.direction,Object.keys(directionFields))
  card.directionVersion=directionVersion
  const originalBeats=beatRows(field(initial,'beats'))
  const supplied=field(revised,'beats')
  const rows=supplied===undefined?originalBeats:beatRows(supplied)
  if(!rows.length)throw Error('定稿缺少动作段。')
  card.beats=rows.map((row,i)=>{
    const original=rows.length===originalBeats.length?originalBeats[i]:undefined
    const keys=field(row,'framing')!==undefined||field(original,'framing')!==undefined?[...beatFields,'framing']:beatFields
    return textFields(row,original,keys)
  })
  const cuts=cardCuts(revised,initial,timing,card)
  if(cuts){
    if(cuts.length>1&&cuts.length!==card.beats.length)throw Error('每个子镜须对应一个动作段。')
    card.cuts=cuts
    syncSharedText(card,initial,originalBeats,timing)
  }
  if(timing.edit||initial.edit)card.edit={...initial.edit,...timing.edit}
  if(revised.edit!==undefined){
    const edit=object(revised.edit,'edit')
    if(Object.hasOwn(edit,'detail')&&edit.detail!==initial.edit?.detail){
      if(typeof edit.detail!=='string')throw Error('edit.detail 须为文字。')
      card.edit={...card.edit,detail:edit.detail}
    }
  }
  const wardrobe=revised.wardrobeChanges===undefined?initial.wardrobeChanges:revised.wardrobeChanges
  if(wardrobe!==undefined){
    if(!Array.isArray(wardrobe))throw Error('wardrobeChanges 须为数组。')
    card.wardrobeChanges=wardrobe.map(change=>textFields(change,undefined,['identity','before','after']))
  }
  return card
}
