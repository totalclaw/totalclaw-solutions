import {quoteSpans} from './prompt-patches.mjs'
import {isReviewInstruction} from './review-content.mjs'
import {mergeRepair} from './writer-review.mjs'

// Always locate the excerpt in the current draft. Display its actual characters,
// even when the reviewer used typographically equivalent punctuation.
export function reviewedTextEdit(source,edit,evidence){
  if(typeof source!=='string'||typeof edit?.from!=='string'||!edit.from.trim()||typeof edit.to!=='string')return
  const spans=quoteSpans(source,edit.from)
  if(spans.length!==1)return
  const [{start,end}]=spans
  if(evidence&&!quoteSpans(source,evidence).some(span=>span.start<end&&span.end>start))return
  const from=source.slice(start,end),to=edit.to.trim()
  if(isReviewInstruction(to))return
  const text=source.slice(0,start)+to+source.slice(end)
  if(from===to||!/[\p{L}\p{N}]/u.test(text))return
  return {text,instruction:to?'将「'+from+'」改为「'+to+'」':'删除「'+from+'」'}
}

const reviewNotes=new Set(['issue','reason','revision','feedback','evidence','from','quote','briefQuote','sourceQuote'])

// A report may quote the rejected instruction as evidence. Check what will be
// written into the draft, including nested values supplied as a replacement.
function checkReplacementCopy(value,previous,key){
  if(value===previous||reviewNotes.has(key))return
  if(typeof value==='string'&&isReviewInstruction(value)){
    throw new Error('收到的是修改要求。复核须返回可直接使用的成稿，补齐具体文字或字段值。')
  }
  if(value&&typeof value==='object'){
    for(const [field,part] of Object.entries(value))checkReplacementCopy(part,previous?.[field],field)
  }
}

export function applyReviewProposal(candidate,path,reply,merge=mergeRepair){
  if(reply&&Object.hasOwn(reply,'path')&&JSON.stringify(reply.path)!==JSON.stringify(path)){
    throw new Error('修改位置与本轮复核不符，请对指定 path 提交最终 replacement。')
  }
  const current=path.reduce((value,key)=>value?.[key],candidate)
  // A provider can echo a full, reordered shot list when asked for one field.
  // Pull the value from the matching shot ID; a different shot cannot supply it.
  const [group,index,...fieldPath]=path
  const shotId=group==='shots'&&Number.isInteger(index)&&fieldPath.length&&fieldPath[0]!=='id'&&candidate?.shots?.[index]?.id
  if(shotId&&reply){
    if(reply.shotId!==undefined&&reply.shotId!==shotId)throw new Error('请提交 '+shotId+' 的修订稿。')
    if(Array.isArray(reply.shots)&&!Object.hasOwn(reply,'replacement')){
      const matches=reply.shots.filter(row=>row?.id===shotId)
      if(matches.length!==1)throw new Error('完整回包须包含唯一的 '+shotId+' 修订记录。')
      reply={...reply,replacement:fieldPath.reduce((value,key)=>value?.[key],matches[0])}
    }
  }
  if(path.length&&typeof current==='string'&&reply&&(Object.hasOwn(reply,'edit')||Object.hasOwn(reply,'from'))){
    const edit=reply.edit??reply
    const located=reviewedTextEdit(current,edit)
    if(!located||edit.field!==undefined&&edit.field!==path.at(-1)){
      throw new Error('请从本字段逐字摘取可唯一定位的原文，并给出对应的替换成稿。')
    }
    // An explicit edit wins over an alternative rewrite returned alongside it.
    reply={...reply,replacement:located.text}
  }
  const next=merge(candidate,path,reply)
  const corrected=path.reduce((value,key)=>value?.[key],next)
  checkReplacementCopy(corrected,current,path.at(-1))
  return next
}
