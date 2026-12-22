import {premiumNarrationConstraints,premiumNarrationPreference} from './creative-category.mjs'

// Only an explicitly identified independent narrator may supply a spoken line.
// In particular an old field named "对白／旁白" contains both kinds of speech.
const narrationLabel=/^(?:(?:独立(?:叙述者)?|画外|独立画外|[男女]声)?旁白|画外音|叙述者|narrator|voice[- ]?over|v\.?o\.?)\s*(?:[（(]([^）)\n]{0,36})[）)])?\s*[：:]\s*(.+)$/iu
const emptySpeech=/^(?:(?:本镜|全片|此段)?(?:无|没有|无需|不需要|不设)(?:旁白|对白|画外音|人声)?|静音|静默|none|n\/a)[。.!！\s]*$/iu
const silentDirection=/^(?:本镜|全片|此段)?(?:无|没有|无需|不需要)(?:旁白|画外音|人声|解说)?\s*[，,、（(]\s*(?:留白|(?:仅|只)[^。！？；;，,\n]*(?:声|音))/u
const placeholderSpeech=/^(?:暂无(?:旁白|文案)?|留白|略|仅(?:保留|有|用)?(?:现场|环境|动作)?(?:声|音效)|(?:待(?:定|填写|补写|补充|生成)|占位)(?:旁白|文案|词)?|(?:旁白|文案)(?:待定|占位|留白)|(?:一句|简短|实际|具体|可朗读的)*(?:文案|旁白|台词|解说词)|tbd|todo|null|undefined|placeholder)$/iu
const stripSpeechField=text=>text.replace(/^(?:本镜)?(?:对白[／/]旁白|对白旁白)\s*[：:]\s*/u,'')
const speaker=/^(?:(?:对话|对白|台词|角色独白|内心独白|人物对白|口播|独白|人物台词|[男女]主角?|[男女]孩|模特|角色|人物|演员|主持人|顾客|店员|dialogue|dialog|monologue)(?:[（(][^）)]*[）)])?)\s*[：:]/iu

// Offsets let a timing edit replace only the narrator's words, even inside a
// legacy field shared with character dialogue.
export function narrationPassages(value){
  const field=String(value??'')
  const source=stripSpeechField(field.trim()).replace(/^无(?:对白|台词)[，,、]\s*/u,'')
  const offset=field.trimEnd().length-source.length
  let cursor=0
  let previous
  return source.split(/\n|[；;，,]\s*(?=[^。！？；;：:，,“「”\n]{1,36}[：:])|[ \t]+(?=(?:旁白|画外旁白|画外音|叙述者)\s*[：:])|(?<=[。！？!”」』"])\s*(?=[^。！？；;：:，,“「”\n]{1,36}[：:])/u).flatMap(part=>{
    const partStart=source.indexOf(part,cursor)
    cursor=partStart+part.length
    const trimmed=part.trim()
    const match=narrationLabel.exec(trimmed)
    if(!match){
      // The voiceover field can wrap one speaker's copy over consecutive
      // lines. A blank row, speaker/scene heading or direction ends that cue.
      if(!previous||!trimmed||/^(?:[（(【\[]|[^。！？；;：:，,“「『"]{1,48}[：:])/u.test(trimmed)||
        emptySpeech.test(trimmed)||silentDirection.test(trimmed)||placeholderSpeech.test(trimmed))return []
      const start=offset+partStart+part.indexOf(trimmed)
      if(/^[ \t]*\r?\n[ \t]*$/u.test(field.slice(previous.end,start))){
        previous.end=start+trimmed.length
        previous.text=field.slice(previous.start,previous.end)
      }
      return []
    }
    if(/内心|自言自语|独白|主角|模特|角色|人物|演员|角色名/iu.test(match[1]||''))return []
    const line=match[2].trim()
    // A delivery note on its own supplies no words for the narrator to read.
    if(/^[（(](?:(?:男声|女声|轻柔|轻声|温柔|低沉|平缓|舒缓|轻快|坚定|缓慢|沉稳|耳语|朗读|语气|语速|停顿)[、，,\s]*)+[）)][。.!！\s]*$/u.test(line))return []
    const words=line.replace(/^[\p{P}\p{S}\s]+|[\p{P}\p{S}\s]+$/gu,'')
    const onlyDirections=words.split(/[；;，,、]/u).every(part=>emptySpeech.test(part.trim())||placeholderSpeech.test(part.trim()))
    // "旁白：林莎：……" is still a named character's line.
    if(!/[\p{L}\p{N}]/u.test(words)||onlyDirections||silentDirection.test(words)||/^[^：:。！？，“「『"]{1,20}[：:]/u.test(words))return []
    const start=offset+partStart+part.lastIndexOf(line)
    const labelStart=offset+partStart+part.search(/\S/u)
    previous={text:line,labelStart,start,end:start+line.length}
    return [previous]
  })
}

export function offscreenNarration(value){
  return narrationPassages(value).map(p=>p.text).join(' ')
}

// Keep the first narrator cue's placement and delivery note, including in
// legacy cards where named speakers have dialogue between two narrator cues.
export function replaceOffscreenNarration(field,line){
  const [first,...others]=narrationPassages(field)
  if(!first)return field
  let result=field
  for(const passage of others.reverse()){
    const before=result.slice(0,passage.labelStart)
    const tail=result.slice(passage.end)
    const separator=tail&&!/^[\s；;]/u.test(tail)?'\n':''
    result=before.replace(/(?:\r?\n[ \t]*|[；;，,][ \t]*|[ \t]+)$/u,'')+separator+tail
  }
  const tail=result.slice(first.end)
  const separator=tail&&!/^[\s；;]/u.test(tail)?'\n':''
  return result.slice(0,first.start)+line+separator+tail
}

// 用户逐字定稿的旁白：本镜只念 line 这一段，角色台词和语气标注保留；line 为空表示本镜没有旁白。
export function lockNarration(field,line){
  const text=String(field??'').trim(),passages=narrationPassages(text)
  if(line){
    if(passages.length)return replaceOffscreenNarration(text,line)
    return !text||emptySpeech.test(text)||placeholderSpeech.test(text)?'旁白：'+line:text+'\n旁白：'+line
  }
  let rest=text
  for(const passage of [...passages].reverse())rest=rest.slice(0,passage.labelStart).replace(/[\s；;，,]+$/u,'')+rest.slice(passage.end)
  return rest.trim()||'无旁白'
}

// A saved video draft or review must not add speech back to a quiet storyboard
// card. Older boards can have a line on every card, so apply the film-wide cap.
export function sparseNarrationSlot(project,shot){
  if(premiumNarrationPreference(project.brief)!=='sparse')return true
  const shots=project.shots||[],{position,maxLines}=premiumNarrationConstraints(project.brief)
  const eligible=shots.filter((s,index)=>{
    if(!offscreenNarration(s.voiceover))return false
    const first=index===0,last=index===shots.length-1
    return !position||position==='opening'&&first||position==='ending'&&last||position==='both'&&(first||last)
  })
  return eligible.slice(0,maxLines).some(s=>s.id===shot?.id)
}

const placementCues={
  opening:'本镜朗读时机：在本镜开头朗读，读完后只留现场音效。',
  ending:'本镜朗读时机：只在本镜末段朗读，前面的时间留给现场音效。',
  both:'本镜朗读时机：第一句在开头、最后一句在结尾朗读，中段留给现场音效。'
}
export function shotNarrationPlacement(project,shot){
  if(premiumNarrationPreference(project.brief)!=='sparse')return
  const {position}=premiumNarrationConstraints(project.brief)
  if(position!=='both')return position
  if(project.shots.length===1)return 'ending'
  return project.shots[0].id===shot.id?'opening':'ending'
}

const music=/背景音乐|配乐|伴奏|背景乐|乐曲|旋律|歌声|人声演唱|歌曲|弦乐|钢琴曲|鼓点|音乐(?!盒|播放器|教室)|\b(?:bgm|background music|score|soundtrack|singing)\b/iu
const audibleSpeech=/(?:人物|角色|模特|男孩|女孩|男子|女子)(?:开口|说话|低语|交谈)|对白|旁白|口播|对话|台词|内心独白|对口型|\b(?:dialogue|voice[- ]?over)\b/iu

export function effectsOnly(value,keepMusic=false,cast=[]){
  const sounds=String(value??'').replace(/^(?:音效|环境音|拟音|SFX)[：:]\s*/iu,'')
  const parts=sounds.split(/[；;\n]/u).filter(part=>!speaker.test(part.trim())&&!narrationLabel.test(part.trim()))
  return parts.flatMap(s=>s.split(/[，,、。]+/u)).map(s=>s.trim()).filter(s=>s&&(keepMusic||!music.test(s))&&!audibleSpeech.test(s)&&!speaker.test(s)&&!cast.includes(s.match(/^([^：:]+)[：:]/u)?.[1])&&!/^.{1,18}[：:]\s*[“「『"]/u.test(s)).join('，')
}

const musicHeader=/^(?:背景音乐|配乐(?:风格)?|音轨配乐|背景乐|音乐|歌曲|BGM|soundtrack|background music)\s*[：:]/iu
const effectsHeader=/^((?:音效|声音|现场声|环境音效|SFX|sound effects)\s*[：:])\s*(.*)$/iu
const speechHeader=/^(?:(?:本镜)?(?:对白[／/]旁白|对白旁白)|(?:独立(?:叙述者)?|画外|[男女]声)?旁白|画外音|叙述者|narrator|voice[- ]?over|v\.?o\.?)\s*(?:[（(][^）)\n]{0,36}[）)])?\s*[：:]/iu
const actorSpeech=/(?:[轻低柔]声|对着?镜头|面向镜头|开口|微笑着|笑着|轻轻)?(?:说道?|问道?|喊道?|低语|呢喃|介绍道?|回答道?|口播)\s*[：:,，]?\s*(?:[“‘「『"'][^”’」』"'\n]*[”’」』"']|[：:][^。；\n]*)/gu
const performSpeech=/(?:对着?镜头|面对镜头|面向镜头)(?:口播|介绍|讲解|说出|念出)[^。；;，,\n]*|(?:对着?镜头|对镜|开口|张嘴|正面|面向镜头)(?:口播|说话|讲话)|(?:正在|开始|彼此|相互|轻声|低声)(?:对话|交谈)|(?:同步|配合台词|准确)?对口型/gu
const scoreDirection=/(?:伴随(?:着)?|响起|叠入|加入|播放|配上)(?:[舒轻]缓的?|悠扬的?|激昂的?|轻快的?)?(?:背景音乐|配乐|背景乐|钢琴曲|弦乐伴奏|BGM)(?:响起)?|(?:背景音乐|配乐|背景乐|钢琴曲|弦乐伴奏|BGM)(?:渐强|渐弱|响起|渐起|渐入|淡出|淡入|收束|奏响)/giu
const physicalField=/^(?:(?:包装|屏幕|商品|产品|品牌|道具|场景|服装|图案|标牌|标签|海报|印刷|背景|画面|字幕)(?:文字|文案|字样|说明|字标|标识|名称|内容|标题|铭文)?|资产图锚定|(?:人物|角色|道具|场景)参考图)\s*[：:]/u
const namedQuote=/^[\p{L}][\p{L}\p{M}· .'-]{0,31}(?:[（(][^）)]{0,18}[）)])?\s*[：:]\s*[“‘「『"']/u
const technicalField=/^(?:参考图使用规则|禁止|约束|景别|光影|运镜|剪辑|站位与朝向|视觉重音|明暗与布光|画面构图|质感细节|本镜主运镜|本镜主机位|卡内首镜机位|穿戴取景边界)\s*[：:]/u
const performanceText=text=>text.replace(actorSpeech,silentAction).replace(performSpeech,silentAction)
function silentAction(match,offset,text){
  // “开始对话” on a button is lettering on screen, not a performance.
  if(/[“‘「『"']$/u.test(text.slice(0,offset))&&/^[”’」』"']/u.test(text.slice(offset+match.length)))return match
  return /(?:不(?:要|用|会|做|作)?|没有|避免|禁止)\s*$/u.test(text.slice(0,offset))?match:'保持沉默'
}
const audioCues={
  shot:'本镜原声：独立叙述者只朗读本镜标明的画外旁白，搭配环境与动作音效。画中人物只做动作，全程不说话、不做说话口型。禁止生成背景音乐、伴奏或歌声。',
  external:'本镜原声：全片旁白使用独立录音，本镜仅生成环境与动作音效。画中人物只做动作，全程不说话、不做说话口型。禁止生成旁白、背景音乐、伴奏或歌声。',
  off:'本镜原声：本镜仅生成环境与动作音效。画中人物只做动作，全程不说话、不做说话口型。禁止生成旁白、背景音乐、伴奏或歌声。'
}
const dialogueCue='本镜原声：按照本镜配音台词的顺序和对应音色逐句说一次，画外旁白不对应人物口型，只有说出台词的角色开口。保留现场音效。'
const quietCue='本镜原声：全镜无对白、旁白或其他人声。画中人物全程不说话、不做口型。保留现场音效。'
const sampleCue='音色参考仅用于还原说话者的声音特征，试音录音中的文案不作为本镜台词。'
const narratorSampleCue='旁白表演：沿用旁白试听中的说话距离、轻重和气口，按本镜句意安排重音和停顿，在本镜留给旁白的时间内说完。只读本镜台词，省略试音文案。'
export const speechHeading='本镜配音台词：'
export function premiumPromptNarrationMode(text){
  const last=String(text??'').trimEnd().split('\n').at(-1)?.trim()
  if(last===dialogueCue)return 'shot'
  if(last===quietCue)return 'off'
  return Object.keys(audioCues).find(mode=>audioCues[mode]===last)
}
export function stripPremiumCue(text){
  const generated=[...Object.values(audioCues),...Object.values(placementCues),dialogueCue,quietCue,sampleCue,narratorSampleCue]
  return text.split('\n').filter(line=>!generated.includes(line.trim())).join('\n').trim()
}

// Normalize the structured soundtrack rows used by old saved projects and
// by the prompt editor. Leave product names, artwork, asset IDs and shot timing intact.
export function cleanPremiumAudio(text,{allowNarration=true,keepMusic=false,speaking=false,cast=[]}={}){
  const performance=line=>speaking?line.replace(actorSpeech,'开口说话'):performanceText(line)
  return stripPremiumCue(text).split('\n').flatMap(line=>{
    const row=line.trim()
    if(musicHeader.test(row))return keepMusic&&!audibleSpeech.test(row)?[line]:[]
    if(row===speechHeading||/^本镜原声[：:]/u.test(row))return []
    if(speechHeader.test(row)){
      const narration=allowNarration&&offscreenNarration(row)
      return narration?['画外旁白：'+narration]:[]
    }
    const sound=effectsHeader.exec(row)
    if(sound){
      const fx=effectsOnly(sound[2],keepMusic,cast)
      return [sound[1]+(fx||'现场环境声')]
    }
    // Stage directions may quote actual product lettering. Remove performed
    // speech only when introduced by a speech verb, preserving printed words.
    if(/^(?:画面|动作|动作意图|表情与动作|风场与流体|运镜与切点|切入首帧|切出尾帧)\s*[：:]/u.test(row))return [keepMusic?performance(line):performance(line).replace(scoreDirection,'')]
    if(physicalField.test(row)||/^(?:人物|角色|模特)\s*[：:].*(?:参考图|入画|服饰|穿着|造型)/u.test(row))return [line]
    const label=row.split(/[：:]/u,1)[0].replace(/[（(][^（）()]*[）)]\s*$/u,'').trim()
    if((row.includes('：')||row.includes(':'))&&cast.includes(label)||speaker.test(row)||namedQuote.test(row)&&!technicalField.test(row))return []
    return [performance(line)]
  }).join('\n').trim()
}

export function withShotSpeech(text,{speech,premium,cast,placement,references,narratorReference}){
  const speaking=speech.some(s=>s.kind==='voice')
  const body=cleanPremiumAudio(text,{allowNarration:false,speaking,cast,keepMusic:!premium})
  const blocks=body.split(/\n\s*---\s*\n/u).filter(block=>block.trim())
  if(speech.length){
    const rows=speech.map(s=>(s.kind==='narration'?'画外旁白':s.name||'角色')+'：'+s.line)
    const at=blocks[0]?.trimStart().startsWith('资产图锚定：')?1:0
    blocks.splice(at,0,[speechHeading,...rows].join('\n'))
  }
  const cue=premium?audioCues[speech.length?'shot':'off']:speech.length?dialogueCue:quietCue
  const referenceCue=narratorReference&&speech.some(s=>s.kind==='narration')?narratorSampleCue:sampleCue
  return [blocks.join('\n\n---\n\n'),references&&referenceCue,speech.length&&placementCues[placement],cue].filter(Boolean).join('\n')
}

// Up to 1.5.23 a quoted button label such as “开始对话” was saved in the reviewed
// prompt as “保持沉默” and drawn that way. The shot's own text still has the
// label; restore it only when that text names exactly one.
const quotedText=/[“‘「『"']([^“”‘’「」『』"'\n]{1,40})[”’」』"']/gu
const silencedLabel=/([“‘「『"'])保持沉默(?=[”’」』"'])/gu
export function restoreSilencedLabels(shot){
  const review=shot.review
  const damaged=['prompt','defaultPrompt'].filter(key=>typeof review?.[key]==='string'&&review[key].search(silencedLabel)>=0)
  if(!damaged.length)return false
  const words=[]
  const collect=value=>{
    if(typeof value==='string')for(const match of value.matchAll(quotedText))words.push(match[1])
    else if(value&&typeof value==='object')Object.values(value).forEach(collect)
  }
  collect([shot.visual,shot.beats,shot.cuts,review.coverage])
  if(words.includes('保持沉默'))return false
  const labels=[...new Set(words.filter(word=>performanceText(word)==='保持沉默'))]
  if(labels.length!==1)return false
  for(const key of damaged)review[key]=review[key].replace(silencedLabel,(_match,quote)=>quote+labels[0])
  return true
}
