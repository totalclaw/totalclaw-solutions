import {reviewAt} from './writer-review.mjs'
import {isReviewInstruction} from './review-content.mjs'

const punctuation={'，':',','。':'.','；':';','：':':','！':'!','？':'?','（':'(','）':')','“':'"','”':'"','‘':"'",'’':"'",'／':'/'}
function canonical(text){
  let value=''
  const offsets=[]
  for(let i=0;i<text.length;i++){
    const char=text[i]
    if(/\s/u.test(char)){
      const start=i
      while(i+1<text.length&&/\s/u.test(text[i+1]))i++
      // English words and separate numbers must retain their boundary.
      if(!/[a-z0-9]/i.test(text[start-1]||'')||!/[a-z0-9]/i.test(text[i+1]||''))continue
      value+=' ';offsets.push(start)
    }else{
      value+=punctuation[char]??char;offsets.push(i)
    }
  }
  return {value,offsets}
}

// Match within one line and retain UTF-16 offsets into the original string.
export function quoteSpans(text,quote){
  const haystack=canonical(text),needle=canonical(quote).value
  if(!needle)return []
  const found=[]
  for(let at=haystack.value.indexOf(needle);at!==-1;at=haystack.value.indexOf(needle,at+1)){
    found.push({start:haystack.offsets[at],end:haystack.offsets[at+needle.length-1]+1})
  }
  return found
}

const timeline='当前分镜的分段描述'
const sections=new Map([[timeline,'beat'],['本镜导演调度','director'],['前一个分镜描述','recap'],['本镜道具交互','interaction']])
const generatedHeadings=new Set(['资产图锚定','穿戴取景边界','出场角色','背景场景','出场道具','参考图使用规则','本镜出镜与用图','输出约束','品牌标识规则'])
const protectedLabels=/^(?:(?:本镜|角色|人物)?(?:对白(?:[／/]?旁白)?|台词|旁白)|画外旁白|卡内首镜机位|本镜主机位|本镜主运镜|切入首帧|切出尾帧)$/
function scanLines(text,appearance,shotId){
  let section='',prefix='note',sectionStart=true
  const counts=new Map(),rows=[]
  for(const [index,raw] of text.split('\n').entries()){
    const line=raw.trim()
    if(!line)continue
    if(line==='---'){section='';prefix='note';sectionStart=true;continue}
    if(sectionStart){
      sectionStart=false
      if(/^[^：:]{1,30}[：:]$/.test(line)){
        section=line.slice(0,-1)
        prefix=sections.get(section)||'note'
        continue
      }
    }
    if(generatedHeadings.has(section)||!appearance&&(prefix==='recap'||prefix==='interaction'))continue
    if(/^\d+(?:\.\d+)?\s*[–—~～-]\s*\d+(?:\.\d+)?\s*秒$|的参考图是\s*\{\{Mixed|^本镜头无关联参考图。$/.test(line))continue
    const field=/^(\s*([^：:\r\n]{1,24})[：:]\s*)/.exec(raw)
    const label=field?.[2].trim()||''
    if(protectedLabels.test(label)||section===timeline&&label==='剪辑')continue
    const start=field?field[1].length:raw.indexOf(line)
    const body=raw.slice(start).trimEnd()
    if(!body)continue
    const count=(counts.get(prefix)||0)+1
    counts.set(prefix,count)
    rows.push({id:shotId+'/'+prefix+'-'+count,section,label,text:body,index,start})
  }
  return rows
}

export const editablePromptLines=(text,appearance,shotId)=>scanLines(text,appearance,shotId).map(({id,section,label,text})=>({id,section,label,text}))

const lineHint='请从本镜 editableLines 选择准确的 lineId，to 填可直接交给视频模型的完整正文，保留其他内容。'
function bodyFor(label,input){
  if(!label)return input
  const prefix=/^([^：:]+)[：:]\s*/.exec(input)
  return prefix?.[1].trim()===label?input.slice(prefix[0].length):input
}
function phraseMatches(lines,from){
  return lines.flatMap(line=>{
    // Legacy model replies may quote the field label with the value.
    const quote=bodyFor(line.label,from)
    return quoteSpans(line.text,quote).map(span=>({line,...span}))
  })
}
function alreadyCurrent(lines,from,to){
  const field=/^([^：:]{1,24})[：:]/.exec(from)
  if(!field)return false
  const named=lines.filter(row=>row.label===field[1].trim())
  return named.length===1&&canonical(named[0].text).value===canonical(bodyFor(named[0].label,to)).value
}

const anchors=text=>(text.match(/\{\{Mixed \d+\}\}|[{}]/g)||[]).join('|')
export function applyPromptPatches(text,appearance,target,patches,remap){
  if(!patches.length)return text
  const lines=scanLines(text,appearance,target.id),advertised=target.editableLines
  const changes=new Map()
  const output=text.split('\n')
  reviewAt('patches',()=>patches.forEach((patch,i)=>reviewAt(i,()=>{
    if(typeof patch?.to!=='string'||/[\r\n]/.test(patch.to)||!patch.to.trim())throw Error(lineHint)
    const to=patch.to.trim()
    let line,start,end
    if(patch.lineId!==undefined){
      line=advertised.find(row=>row.id===patch.lineId)
      if(!line)throw Error('该行不属于本镜当前可修改的内容。'+lineHint)
      start=0
      end=line.text.length
    }else{
      if(typeof patch.from!=='string'||!patch.from.trim()||/[\r\n{}]/.test(patch.from+to))throw Error(lineHint)
      const quote=patch.from.trim(),matches=phraseMatches(advertised,quote)
      if(!matches.length&&alreadyCurrent(advertised,quote,to))return
      if(matches.length!==1)throw Error((matches.length?'引文同时出现于多处，请分别定位。':'引文未出现在本镜可修改行中。')+lineHint)
      const match=matches[0]
      line=match.line;start=match.start;end=match.end
    }
    const replacement=bodyFor(line.label,to)
    if(!replacement)throw Error(lineHint)
    if(isReviewInstruction(to)||isReviewInstruction(replacement))throw Error('这项修改只给出了审核意见。'+lineHint)
    const prior=line.text.slice(start,end)
    // Preserve every reference anchor exactly, including its order and index.
    const revised=line.text.slice(0,start)+replacement+line.text.slice(end)
    if(anchors(revised)!==anchors(line.text))throw Error('保留原行的参考图编号。'+lineHint)
    if(prior===replacement)return
    const edits=changes.get(line)||[]
    if(edits.some(edit=>edit.start===start&&edit.end===end&&edit.replacement===replacement))return
    if(edits.some(edit=>edit.start<end&&edit.end>start))throw Error('所选内容已在其他修订中修改，请合并该行改动。'+lineHint)
    edits.push({start,end,replacement,index:i});changes.set(line,edits)
  })))
  // All offsets refer to the advertised original. A correction must never
  // become the source text of a later correction in another beat.
  for(const [line,edits] of changes){
    let body=line.text
    for(const {start,end,replacement} of edits.sort((a,b)=>b.start-a.start))body=body.slice(0,start)+replacement+body.slice(end)
    // Subject review can change the linked images. Compare and apply edits
    // by asset identity even if a user-written line contains a renumbered token.
    const current=remap(line.text)
    const candidates=lines.filter(row=>row.section===line.section&&row.label===line.label&&row.text===current)
    const destination=candidates.find(row=>row.id===line.id)||(candidates.length===1?candidates[0]:null)
    if(!destination){
      // Removing an offscreen prop also removes its managed interaction row.
      if(line.section==='本镜道具交互'&&!lines.some(row=>row.section===line.section&&row.label===line.label))continue
      reviewAt('patches',()=>reviewAt(edits[0].index,()=>{throw Error('该行已随本镜的资产绑定更新，请核对需要保留的拍摄内容。'+lineHint)}))
    }
    const raw=output[destination.index]
    output[destination.index]=raw.slice(0,destination.start)+remap(body)+raw.slice(destination.start+destination.text.length)
  }
  return output.join('\n')
}
