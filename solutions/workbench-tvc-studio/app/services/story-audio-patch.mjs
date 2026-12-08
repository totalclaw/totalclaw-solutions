import {premiumNarrationConstraints,premiumNarrationMinimum,premiumNarrationPreference,storyNarrationSlots} from '../public/creative-category.mjs'
import {storyCutContext} from './card-planning.mjs'
import {checkStoryNarration,narrationFields,narrationShots,storyNarrationCues} from './story-formats.mjs'

// The existing shot reader normalizes numbered headings and trims lines. Find
// the resulting shot bodies in order without rebuilding the original script.
function sourceShots(script,singleTake){
  const bodies=singleTake?[script]:narrationShots(script)
  if(bodies.length===1)return [{number:1,text:script,start:0,end:script.trimEnd().length}]
  const offsets=[]
  let compact=''
  // Segmenting graphemes also maps composed text and compatibility characters
  // back to the original UTF-16 offsets used by String.slice.
  for(const {index,segment} of new Intl.Segmenter().segment(script)){
    const equivalent=segment.normalize('NFKC').replace(/\s/gu,'')
    compact+=equivalent
    for(let i=0;i<equivalent.length;i++)offsets.push({start:index,end:index+segment.length})
  }
  let cursor=0
  let probe='旁白定位核验'
  while(script.includes(probe))probe+='甲'
  return bodies.map((body,index)=>{
    const target=body.normalize('NFKC').replace(/\s/gu,'')
    let at=target?compact.indexOf(target,cursor):-1
    const repeated=at>=0&&compact.indexOf(target,at+1)>=0
    while(at>=0){
      const start=offsets[at].start
      let end=offsets[at+target.length-1].end
      // A numbered inline heading can consume the preceding sentence stop.
      while(end<script.length&&/[。；;！？!?]/u.test(script[end]))end++
      if(repeated){
        // Repeated words may also occur in a title or a shot heading. Verify
        // the insertion position against the same parser before accepting it.
        const sampled=narrationShots(script.slice(0,end)+'\n旁白：“'+probe+'。”\n'+script.slice(end))
        if(sampled.length!==bodies.length||!sampled[index].includes(probe)){
          at=compact.indexOf(target,at+1)
          continue
        }
      }
      cursor=at+target.length
      return {number:index+1,text:script.slice(start,end),start,end}
    }
    throw new Error('无法在原稿定位第 '+(index+1)+' 镜的画面，请保留完整镜头正文。')
  })
}

// Skip quoted text before looking for a standalone, explicitly empty narrator
// field. A label followed by genuine speech on the next line already has a
// parsed field and must survive when a sparse brief requests an additional line.
const emptyNarratorField=/“[^”]*”|「[^」]*」|『[^』]*』|‘[^’]*’|"[^"]*"|(?<label>(?:旁白|画外音)[ \t]*[：:][ \t]*)(?<value>待补写|无旁白|无)?(?<stop>[。.]?)/gu
function emptyFieldsForMissingShots(script,shots,missing,fields){
  const replacements=[]
  for(const match of script.matchAll(emptyNarratorField)){
    if(!match.groups.label)continue
    const start=match.index,end=start+match[0].length
    const shot=shots.find(s=>missing.includes(s.number)&&s.start<=start&&end<=s.end)
    if(!shot||fields.some(f=>f.start===start))continue
    const before=script.slice(0,start),after=script.slice(end)
    if(start!==shot.start&&!/(?:^|[\n。！？!?；;，,])[ \t]*$/u.test(before))continue
    if(/(?:字幕|屏幕文字|包装文字|字样|印字)[ \t]*[：:][ \t]*\r?\n[ \t]*$/u.test(before))continue
    if(!match.groups.stop&&!/^[ \t]*(?:$|[\r\n；;]|[，,][ \t]*(?:音效|环境声|现场声)[：:])/u.test(after))continue
    replacements.push({number:shot.number,start,end})
  }
  return replacements
}

export function storyNarrationRepairPlan(script,brief){
  const preference=premiumNarrationPreference(brief)
  const shots=sourceShots(script,preference==='auto'&&storyCutContext(script,brief).singleTake)
  const fields=narrationFields(script)
  const cues=storyNarrationCues(script)
  const lines=fields.flatMap(field=>{
    const shot=shots.findLast(s=>s.start<=field.start)??shots[0]
    return cues.filter(cue=>cue.index===field.start).map(cue=>({number:shot.number,text:cue.text,field}))
  })
  const missing=[],keep=new Set()
  if(preference==='auto'){
    const slots=storyNarrationSlots(brief,shots.length)
    for(const line of lines)if(!slots||slots[line.number-1])keep.add(line)
    for(const shot of shots)if(slots?.[shot.number-1]&&!lines.some(line=>line.number===shot.number))missing.push(shot.number)
  }else if(preference==='sparse'){
    const minimum=premiumNarrationMinimum(brief,preference)
    const {position,maxLines}=premiumNarrationConstraints(brief)
    const last=shots.length
    const allowed=position==='opening'?[1]:position==='ending'?[last]:position==='both'?[...new Set([1,last])]:shots.map(s=>s.number)
    // Reserve one line at each specifically required position before filling
    // remaining capacity, even when several sentences share the opening cue.
    if(position&&minimum===maxLines){
      for(const number of allowed){
        const line=lines.find(line=>line.number===number)
        if(line)keep.add(line)
        else missing.push(number)
      }
    }
    for(const line of lines){
      if(keep.size+missing.length>=maxLines)break
      if(allowed.includes(line.number))keep.add(line)
    }
    while(keep.size+missing.length<minimum){
      const unfilled=allowed.find(number=>!missing.includes(number)&&![...keep].some(line=>line.number===number))
      missing.push(unfilled??allowed.at(-1))
    }
  }
  const edits=[]
  for(const field of fields){
    const spoken=lines.filter(line=>line.field===field)
    const retained=spoken.filter(line=>keep.has(line))
    if(retained.length===spoken.length)continue
    if(!retained.length)edits.push({start:field.start,end:field.end,text:''})
    else{
      // The retained lines are a prefix of this field. Trim the excess at its
      // actual offset so spacing and punctuation within that prefix survive.
      let end=0
      for(const line of retained)end=field.copy.indexOf(line.text,end)+line.text.length
      edits.push({start:field.copyStart+end,end:field.copyEnd,text:''})
    }
  }
  const emptyFields=missing.length?emptyFieldsForMissingShots(script,shots,missing,fields):[]
  return {script,brief,shots,missing,edits,emptyFields}
}

export function applyStoryNarrationRepair(plan,addedLines){
  const {script,brief,shots,missing}=plan
  if(!Array.isArray(addedLines)||addedLines.length!==missing.length)throw new Error('请逐条填写指定镜头缺少的旁白。')
  const additions=new Map()
  for(const [i,raw] of addedLines.entries()){
    const number=missing[i],text=typeof raw==='string'?raw.trim():''
    if(!text||/[\r\n“”]/u.test(text)||storyNarrationCues('旁白：“'+text+'”').length!==1){
      throw new Error('第 '+number+' 镜需填写一句可直接朗读的旁白正文。')
    }
    if(!additions.has(number))additions.set(number,[])
    additions.get(number).push('旁白：“'+text+'”')
  }
  const eol=script.includes('\r\n')?'\r\n':'\n'
  const edits=[...plan.edits]
  for(const [number,lines] of additions){
    const placeholders=plan.emptyFields.filter(field=>field.number===number)
    if(placeholders.length){
      for(const [index,{start,end}] of placeholders.entries())edits.push({start,end,text:index?'':lines.join(eol)})
      continue
    }
    const end=shots[number-1].end,tail=script.slice(end)
    const close=tail.trim()&&!/^[\t ]*\r?\n/u.test(tail)?eol:''
    edits.push({start:end,end,text:eol+lines.join(eol)+close})
  }
  let result=script
  for(const edit of edits.sort((a,b)=>b.start-a.start||b.end-a.end))result=result.slice(0,edit.start)+edit.text+result.slice(edit.end)
  checkStoryNarration(result,brief)
  return result
}
