import {compactNarrationStyle,voiceSampleLimit} from './narration-delivery.mjs'
import {isHighEndProject,premiumNarrationPreference} from './creative-category.mjs'
import {offscreenNarration,sparseNarrationSlot,speechHeading} from './premium-audio.mjs'
import {fingerprint} from './asset-appearance.mjs'
import {briefPhotos} from './brief-product.mjs'
export {voiceSampleLimit} from './narration-delivery.mjs'

// Sound assets are kept by character ID. Display names and Mixed indices can change.
const auditionLine='今天，让我们一起听听新的声音。'
const unquote=text=>String(text??'').trim().replace(/^[“「『‘"']([\s\S]*)[”」』’"']$/u,'$1').trim()
export function shortVoiceSample(text){
  const line=unquote(text).replace(/\s+/gu,' ')
  if(!line)return ''
  if(line.length<=voiceSampleLimit)return line
  const head=line.slice(0,voiceSampleLimit).replace(/[\uD800-\uDBFF]$/u,'')
  const phrase=head.match(/^.*?[。！？!?]/u)?.[0]||head.match(/^(.{2,})[，,、；;：:]/u)?.[1]
  // A complete short phrase makes a better audition than an arbitrary half-word.
  return phrase?phrase.replace(/[，,、；;：:]$/u,'。'):auditionLine
}

export function voiceOwnerFor(assets,character){
  if(!character?.look?.identity)return character
  const looks=assets.filter(role=>role.type==='character'&&role.look?.identity===character.look.identity)
  return looks.find(role=>role.look.order===1)||looks[0]||character
}

function voiceCast(assets=[]){
  const roles=assets.filter(a=>a.type==='character'),cast=[]
  for(const a of roles){
    if(!a.look?.identity){cast.push(a);continue}
    if(cast.some(other=>other.look?.identity===a.look.identity))continue
    const looks=roles.filter(b=>b.look?.identity===a.look.identity)
    const owner=voiceOwnerFor(roles,a)
    cast.push({...owner,name:a.look.identity,shotIds:[...new Set(looks.flatMap(b=>b.shotIds||[]))]})
  }
  return cast
}
function shotSpeech(shot){
    const text=shot.review?.prompt||shot.promptDraft?.text||''
    const narrative=text.includes('当前分镜的分段描述：')?text.split('当前分镜的分段描述：').at(-1).split(/\n\s*---/)[0]:text.split('本镜出镜与用图：')[0]
    const marked=narrative.split('\n').map(s=>s.trim()).filter(s=>/^(?:本镜对白[／/]旁白|对白旁白|对白|台词|(?:[^：:]{0,18})?(?:旁白|画外音|独白))[（(：:]/u.test(s))
      .map(s=>s.replace(/^(?:本镜对白[／/]旁白|对白旁白|对白|台词)[：:]\s*/u,''))
    const speeches=marked.length?marked:[(shot.voiceover||'').replace(/^(?:本镜对白[／/]旁白|对白旁白|对白|台词)[：:]\s*/u,'')]
    return {narrative,speeches}
}
const silentDirection=/^(?:(?:本镜头?|全片|全程|始终|保持|人物|角色|主角|画中人物|演员|模特|均|都)\s*)*(?:沉默|静默|无声|默不作声|一言不发|不开口|不说话|没(?:有)?(?:开口|说话)|(?:无|没有|不设|不安排|无需)(?:任何)?(?:人物|角色)?(?:对白|对话|台词|旁白|人声|语言)?|(?:只|仅)做动作|纯音乐|none)$/iu
const soundOnly=/^(?:仅|只|纯)(?:有|留|保留|剩下?)?(?:现场|动作|自然|背景|轻微)?(?:环境[声音]|音效|音乐|配乐|呼吸声|风声|脚步声)$/u
const visibleAction=/^(?:微微|轻轻|缓缓|默默|安静地)?(?:点头|摇头|微笑|侧目|抬头|低头|转身|抬手|挥手|望向|看向|凝视|注视|看着|站立|站在|走向|走过)/u
function silentClause(text,cast){
  const silent=value=>{
    if(!value||/^[（(][^）)]*[）)][。！]?$/u.test(value))return true
    const parts=value.split(/[。！.!，,、；;／/…—–-]/u).map(part=>part.trim()).filter(Boolean)
    const direction=part=>silentDirection.test(part)||soundOnly.test(part)
    // Silence can follow an action, e.g. “点头示意，全程不说话”. A line of
    // dialogue may also mention silence; each clause must describe staging.
    return !parts.length||parts.some(direction)&&parts.every(part=>direction(part)||visibleAction.test(part))
  }
  if(silent(text))return true
  return cast.some(a=>text.startsWith(a.name)&&silent(text.slice(a.name.length).trim().replace(/^[：:]\s*/u,'')))
}
const neutralSpeech=/^(?:对白|对话|台词|人物对白|角色对白|人物台词|独白|内心独白|口播|dialogue|dialog)$/iu
const narratorLabel=/^(?:(?:独立(?:叙述者)?|独立画外|画外|[男女]声)?旁白|画外音|叙述者|narrator|voice[- ]?over|v\.?o\.?)(?:$|[（(：:])/iu
const nonSpeech=/^(?:(?:提示|屏幕)?字幕|品牌口号|包装文字|屏幕文字|画面|音效|音乐|环境音|拟音|动作|无对白|无台词|无旁白|现场声|本镜原声|SFX)\s*[：:]/iu
const speechParts=/\n|[；;]\s*(?=[^：:，,。！？；;\n]{1,40}[：:])|[，,、]\s*(?=(?:(?:独立|画外|[男女]声)?旁白|画外音|叙述者)(?:[（(][^）)\n]+[）)])?\s*[：:])|(?<=[。！？!”」』’"'])\s*(?=[^：:，,。！？“”「」『』‘’"'；;\n]{1,40}[：:])/u
const genericPrefix=/^(?:本镜)?(?:对白\s*[／/]\s*旁白|对白旁白|配音台词|本镜台词)\s*[：:]\s*/u
function actorsNamed(label,cast){
  // The same recorded voice can be a line on camera or that character's inner voice.
  const base=label.replace(/[（(][^）)]*[）)]/gu,'').trim()
  const name=neutralSpeech.test(base)||/^(?:画外音|心声|旁白)$/u.test(base)
    ?label.match(/[（(]([^）)]+)[）)]/u)?.[1]||base:base
  const exact=cast.filter(role=>role.name===name)
  const identity=name.replace(/(?:的)?(?:内心独白|画外音|独白|心声|对白|台词)$/u,'').trim()
  return exact.length?exact:cast.filter(role=>role.name.split(/\s*[·・]\s*/u)[0]===identity)
}
function actorFor(label,cast,present){
  const matches=actorsNamed(label,cast)
  if(matches.length===1)return matches[0]
  const visible=matches.filter(role=>present.includes(role))
  if(visible.length===1)return visible[0]
}

function speechFromPrompt(text,cast){
  // Earlier/later shots and production notes must never contribute spoken words.
  const blocks=text.split(/\n\s*---\s*\n/u)
  const speech=blocks.find(block=>block.trimStart().startsWith(speechHeading))
  if(speech)return speech.trim().split('\n').slice(1).map(line=>line.trim()).filter(Boolean)
  const timeline=blocks.find(block=>/^\s*当前分镜的分段描述[：:]/u.test(block))
  const rows=(timeline??blocks.filter(block=>!/^\s*(?:前一个分镜描述|资产图锚定|输出约束|本镜出镜与用图|画面品牌规范)[：:]/u.test(block)).join('\n')).split('\n')
  return rows.map(s=>s.trim()).filter(s=>{
    const label=s.match(/^([^：:\n]+)[：:]/u)?.[1]
    return genericPrefix.test(s)||narratorLabel.test(s)||/^(?:无旁白|无对白|无台词|无人声)[。！\s]*$/u.test(s)||label&&(neutralSpeech.test(label)||actorsNamed(label,cast).length>0)
  }).map(s=>s.replace(genericPrefix,''))
}

export function shotSpeechSourceSignature(shot){
  return fingerprint(JSON.stringify([shot.voiceover??null,shot.promptDraft?.text??null]))
}

function currentSpeech(project,shot,cast){
  const draft=shot.promptDraft?.text!=null?speechFromPrompt(shot.promptDraft.text,cast):null
  const review=shot.promptReviewPending?null:shot.review
  const reviewed=speechFromPrompt(review?.prompt||'',cast)
  // An explicit edit with no words (including an intentionally empty field) stays silent.
  if(draft&&draft.every(row=>row.split(speechParts).every(part=>{
    const clause=part.trim()
    return silentClause(clause,cast)||narratorLabel.test(clause)&&!offscreenNarration(clause)
  })))return draft
  if(!draft&&isHighEndProject(project)&&/^(?:本镜)?(?:无|没有|不需要)(?:旁白|人声)[。！\s]*$/u.test((shot.voiceover||'').trim()))return []
  if(review?.speechSourceSignature){
    if(review.speechSourceSignature===shotSpeechSourceSignature(shot)&&reviewed.length)return reviewed
    return draft??[shot.voiceover||'']
  }
  // Full legacy review receipts predate the speech snapshot. Their timeline rows
  // contain the approved copy; older fragment-only caches can still quote a previous draft.
  if(review?.assetSignature&&review.version&&Array.isArray(review.assetIds)&&
      /^\s*当前分镜的分段描述[：:]/mu.test(review.prompt||'')&&reviewed.length)return reviewed
  if(draft)return draft
  if(isHighEndProject(project)&&typeof shot.voiceover==='string')return [shot.voiceover]
  return reviewed.length?reviewed:[shot.voiceover||'']
}

function scriptLines(project,shot,cast,allowNarrator){
  const premium=isHighEndProject(project)
  const present=cast.filter(a=>a.shotIds?.includes(shot.id))
  const result=[]
  const rows=currentSpeech(project,shot,cast)
  for(const row of rows){
    for(const part of row.replace(genericPrefix,'').replace(/^无(?:对白|台词)[，,、]\s*/u,'').split(speechParts)){
      const clause=part.trim().replace(/^(?:对白|人物对白|台词)[：:]\s*(?=[^：:，。！？”「“]{1,32}[：:])/u,'')
      if(!clause||nonSpeech.test(clause)||silentClause(clause,present))continue
      const tagged=clause.match(/^([^：:“「"]{1,40})[：:]\s*(.+)$/u)
      const who=tagged?.[1]?.trim(),words=tagged?tagged[2]:clause,line=unquote(words)
      if(!/[\p{L}\p{N}]/u.test(line)||silentClause(words,[])||/^(?:待定|待填写|留白|无)$/u.test(line))continue
      const direction=who?.match(/[（(]([^）)]+)[）)]/u)?.[1]?.trim()
      if(direction&&silentClause(direction,[]))continue
      const named=who&&actorFor(who,cast,present)
      if(!named&&narratorLabel.test(clause)){
        const narration=offscreenNarration(clause)
        if(narration&&allowNarrator)result.push({kind:'narration',line:unquote(narration)})
        continue
      }
      if(premium)continue
      // Visibility by itself cannot turn unlabelled prose into a role's speech.
      // Legacy generic dialogue and explicitly quoted words may use a sole performer.
      const generic=who?neutralSpeech.test(who):/^[“「『‘"']/u.test(clause)
      const role=named||(generic&&present.length===1?present[0]:null)
      if(!who&&!generic)continue
      result.push({kind:'voice',name:role?.name||who||'',characterId:role?.id,line})
    }
  }
  if(!premium&&!rows.some(s=>s.trim())&&!shot.promptDraft){
    // Legacy boards sometimes put dialogue only in a visible action.
    const visual=[shot.visual,...(shot.cuts||shot.beats||[]).map(b=>b.visual)].filter(Boolean).join('\n')
    for(const match of visual.matchAll(/([^。！？；\n：:，“「”]{1,40}?)(?:说道?|喊道?|问道?|低语)[：:，,]?\s*[“「"]([^”」"]+)[”」"]/gu)){
      const prefix=match[1]
      if(/(?:没有|并未|不曾|禁止|不要|没|不)\s*$/u.test(prefix))continue
      const role=present.filter(a=>prefix.includes(a.name)).sort((a,b)=>prefix.lastIndexOf(b.name)-prefix.lastIndexOf(a.name))[0]
      if(role)result.push({kind:'voice',name:role.name,characterId:role.id,line:match[2]})
    }
  }
  return result
}

export function shotSpeechLines(project,shot){
  if(!shot)return []
  const allowNarrator=!narrationDisabled(project)&&(!isHighEndProject(project)||sparseNarrationSlot(project,shot))
  return scriptLines(project,shot,voiceCast(project.assets),allowNarrator)
}

const describe=parts=>parts.filter(Boolean).map(s=>s.trim().replace(/[。；;]+$/u,'')).filter(Boolean).join('。')

export function narrationInput(project){
  const story=project.stories?.find(s=>s.id===project.selected)
  return {brief:project.brief||'',duration:project.duration,
    story:story&&{title:story.title,summary:story.summary,script:story.script},
    shots:project.shots.map(s=>({title:s.title,duration:s.duration,visual:s.visual,
      beats:(s.cuts||s.beats)?.map(b=>b.visual),speech:shotSpeech(s).speeches}))}
}
export function narrationEdits(project,source){
  const edit=project.soundEdits?.narration
  return edit&&(edit.referenceOnly||edit.source===(source??JSON.stringify(narrationInput(project))))?edit:{}
}

export function setNarrationEnabled(project,enabled){
  const preference=isHighEndProject(project)?premiumNarrationPreference(project.brief):'auto'
  project.narrationDisabled=!enabled
  project.narrationPreferenceAtToggle=preference
}

// Keep production cues out of the saved draft identity: changing the score
// should inform a rewrite without discarding a user's narration or recording.
export function narrationDirection(project){
  const story=project.stories?.find(s=>s.id===project.selected)
  const narratorLines=project.shots.flatMap(shot=>shotSpeechLines(project,shot)
    .filter(row=>row.kind==='narration').map(row=>row.line)).slice(0,4)
  return {angle:story?.angle,music:projectMusicStyle(project,story),
    narratorLines,
    ...(isHighEndProject(project)&&{voice:'全片由独立的画外叙述者朗读产品文案。画中人物仅做动作，旧稿中的角色台词不参与配音。'}),
    shots:project.shots.map(s=>({title:s.title,cut:s.direction?.cut||s.camera,sound:s.sound}))}
}

export const externalNarrationCue='全片旁白在最终合成时统一加入。本镜只录现场环境与动作音效，独立旁白文案仅供节奏参考，不要朗读。'
export const noNarrationCue='本片已关闭旁白。本镜仅保留环境与动作音效，不朗读旁白或画外音。'
export function narrationDisabled(project){
  if(!isHighEndProject(project))return project.narrationDisabled===true
  const preference=premiumNarrationPreference(project.brief)
  if(project.narrationDisabled!=null){
    if(project.narrationPreferenceAtToggle===preference)return project.narrationDisabled
    // Older projects did not record which brief the switch applied to.
    if(project.narrationPreferenceAtToggle==null&&(preference==='auto'||project.narrationDisabled))return project.narrationDisabled
  }
  return preference==='none'
}

export const speechEnabled=project=>project.exportTracks?.narration!==false
export function shotSpeechSignature(project,shot){
  const lines=speechEnabled(project)?shotSpeechLines(project,shot):[]
  return JSON.stringify(lines.map(row=>[row.kind,row.characterId||row.name||'',row.line]))
}
export function premiumNarrationMode(project){
  return speechEnabled(project)&&!narrationDisabled(project)?'shot':'off'
}

export function speechTakeChanged(project,shot,receipt=shot.video){
  if(!receipt)return false
  const lines=speechEnabled(project)?shotSpeechLines(project,shot):[]
  const audible=lines.length>0
  const mode=receipt.narrationMode
  const recorded=mode?mode==='shot':!receipt.externalNarration&&scriptLines(project,shot,voiceCast(project.assets),true).length>0
  if(recorded!==audible)return true
  if(receipt.speechTextSignature!=null&&receipt.speechTextSignature!==shotSpeechSignature(project,shot))return true
  if(!audible)return Boolean(receipt.voiceTasks)
  // 生成时没用音色参考（自有模型 Seedance、即梦样片都按提示词自己配音）：只看上面的开关和台词，
  // 不拿「当时没带音色」去比现在选的音色。回执里有 voiceRefs 就按它；老回执按生成方式推断（只有 MAGI-2 带音色参考）
  const usedVoiceRefs=typeof receipt.voiceRefs==='boolean'?receipt.voiceRefs:receipt.mode?receipt.mode==='magi-2':true
  if(!usedVoiceRefs)return false
  // videoReferences selects these same characters by shotId. Only their identities
  // matter after the take is rendered; reordering today's image slots is harmless.
  const refs=(project.assets||[]).filter(asset=>asset.type==='character'&&asset.shotIds?.includes(shot.id))
  const voices=shotVoices(project,refs,false,shot)
  if(receipt.speechReferenceVersion===1){
    const needed=new Set(lines.map(row=>row.kind==='narration'?'narration':'voice:'+row.characterId))
    if(needed.size!==voices.length)return true
    const recordedIds=new Set((receipt.voiceTasks||'').split(',').filter(Boolean))
    const currentIds=new Set(voices.map(voice=>voice.taskId))
    return recordedIds.size!==currentIds.size||[...currentIds].some(id=>!recordedIds.has(id))
  }
  return voices.length>0
}

export function clipAudioMix(project,shot){
  if(speechTakeChanged(project,shot)){
    const number=project.shots.indexOf(shot)+1
    throw Error('镜头 '+number+' 的原片人声与当前设置不同，请按当前「旁白和角色声音」设置重新生成这一镜。')
  }
  return {muteOriginal:false,useShotNarration:speechEnabled(project)&&shotSpeechLines(project,shot).length>0}
}

// Reconstruct the old automatic value only to recognize existing drafts and recordings.
function legacyMusicStyle(project,story){
  const scene=project.assets.find(a=>a.type==='scene')
  return (describe([story?.angle,scene?.style||project.assets.find(a=>a.style)?.style])||'电影感广告配乐').slice(0,800)
}

function musicStyle(project,story){
  const text=[project.brief,story?.title,story?.summary,story?.angle,...project.shots.map(s=>s.title)].filter(Boolean).join('。')
  const explicit=project.brief?.match(/(?:配乐(?:风格)?|音乐风格|背景音乐)[：:]\s*([^。；;\n]+)/u)?.[1]
  let arrangement='中速现代器乐，电钢琴弹出简短主题，圆润的贝斯与轻打击乐接入，旋律从克制走向明朗'
  if(/夜骑|骑行|机车|都市夜|夜间街|霓虹|电子|科技/u.test(text))arrangement='现代电子器乐，约 100 BPM。用低音合成器奏出克制的脉冲，切分电子鼓推动节奏，逐层叠入明亮的琶音，情绪从沉静转向笃定'
  else if(/冲刺|竞速|训练|运动|奔跑|热血/u.test(text))arrangement='运动风格器乐，约 128 BPM。用短促的低鼓和贝斯对答，逐步加密踩镲，主题动机随重拍抬高，蓄力后释放'
  else if(/悬疑|紧张|危机|悬念/u.test(text))arrangement='悬念感室内乐，约 78 BPM。低音弦乐保持短促脉动，稀疏的钢琴单音制造停顿，转折处用和声解决紧张感'
  else if(/温暖|温柔|亲情|陪伴|回忆|治愈|睡前/u.test(text))arrangement='温柔的原声器乐，约 76 BPM。毛毡钢琴轻奏三音主题，木吉他分解和弦与柔和弦乐依次进入，保留呼吸和停顿'
  else if(/奢华|优雅|香水|珠宝|时装|高级/u.test(text))arrangement='简约室内乐，约 88 BPM。弱奏钢琴与大提琴交织，细小的金属打击乐点出重音，渐强后回到轻盈的独奏'
  const duration=project.duration
  return [explicit?'按指定的配乐风格编曲：'+explicit:arrangement,
    duration>=6?'全长 '+duration+' 秒。前 '+Math.max(1,Math.round(duration*.2))+' 秒引入主题，中段逐层丰富织体，最后 '+Math.max(1,Math.round(duration*.15))+' 秒收束在干净的尾音':
      '全长 '+duration+' 秒，用一个清楚的音乐动机起奏并落稳',
    '纯器乐，无歌词、无人声。对白段降低伴奏密度，为台词留出空间'].join('。')+'。'
}

function projectMusicStyle(project,story){
  const edited=project.soundEdits?.music?.style
  const style=edited!=null&&edited!==legacyMusicStyle(project,story)?edited:musicStyle(project,story)
  return style.slice(0,800)
}

// Match only previously shipped recommendations when opening a saved automatic draft.
const styleKey=style=>style.replace(/[\s\p{P}]/gu,'')
const legacyNarrationStyles=new Set([
  ['吐字清晰，节奏自然','尾句放慢'],
  ['语气松弛','重音轻提'],
  ['像给并肩的队友打气，起声有劲','重音咬住即收','前半句向前赶，后半句踩实'],
  ['带一点藏不住的笑意','轻轻挑起一个重音','前半句卖个关子，后半句轻巧点破'],
  ['像和熟悉的人聊起一件小事','微笑着轻轻落音','句间换一口气，后半句带出笑意'],
  ['声音放近，像只说给一个人听','重点词轻轻落稳','前半句轻带，后半句稍稍落稳'],
  ['压低音量，语气笃定而从容','让重音轻轻浮出来','意群之间留半拍，再把重音轻轻托起'],
  ['平静笃定，像揭开一个精巧细节','落点干脆','短暂停顿后把关键词说实'],
  ['看着眼前的人，像在分享一个发现','重音只落一次','前半句轻提，后半句说得笃定'],
  ['中声区，起音结实','主重音短促有力，收音利落','前段紧凑连读，核心词加重，收音利落'],
  ['音色明亮，咬字轻快','重音微扬，尾音轻收','转折处短停，后半句轻快上扬'],
  ['中声区柔声起句','元音饱满，句尾轻收','句间略停，重音柔和下落'],
  ['中低声区，音色温润','轻起轻收，重音落稳','重音轻落，句尾干净收住'],
  ['中低声区，声线沉稳','字头轻入，尾音缓收','意群间留半拍，重音饱满，尾音缓收'],
  ['中声区，音色明净','字头利落，重音清楚','起句平稳，转折短停，重点词落稳'],
  ['中声区，气息平稳','主重音清楚，收音利落','按意群连读，重点词稍重，句尾收稳'],
  ['中声区平稳起声','重音明确'],
].flatMap(([tone,...endings])=>endings.map(ending=>styleKey(tone+ending))))

export function isLegacyNarrationStyle(style){
  return typeof style==='string'&&legacyNarrationStyles.has(styleKey(style))
}

// A short audition can be directed immediately from the approved creative.
// The creative can cast a different narrator for the same product.
const auditionReads=[
  {theme:/热血|爆发|竞速|冲刺|奔跑|运动|训练/u,product:/跑鞋|运动服/u,cast:'青年中性声线',voice:'中声区，起音结实，气息向前推进，保持蓄力感',short:'主重音短促有力，收音利落',phrased:'前段紧凑连读，核心词加重，收音利落'},
  {theme:/俏皮|玩趣|调皮|活泼|趣味|童趣/u,product:/玩具/u,cast:'明快的青年女声',voice:'音色明亮，语速稍快，咬字有弹性，笑意轻轻带出',short:'重音微扬，尾音轻收',phrased:'转折处短停，后半句轻快上扬'},
  {theme:/亲子|守护|陪伴|亲情|温柔|治愈|暖心|睡前|小憩/u,product:/母婴|婴幼儿|婴儿|奶瓶|纸尿裤|护肤|抱枕/u,cast:'温和的女声',voice:'音色柔暖，语速平稳从容，保持亲和力和信任感',short:'重点词轻放，尾音轻收',phrased:'意群之间稍停，重点词轻放，尾音柔和'},
  {theme:/历史底蕴|传承|窖藏|岁月|匠人|陈酿/u,product:/白酒|威士忌/u,cast:'成熟男声',voice:'以沉厚的中低声区叙述，语速舒缓，音量适中，带出岁月的分量',short:'重点词沉稳落下',phrased:'转意处留半拍，收音沉稳'},
  {theme:/纪录片|科研|探索|精密|硬核|未来|硬朗/u,product:/科技|数码|机械|芯片|机器人/u,cast:'沉稳男声',voice:'采用纪录片旁白，音色低沉有共鸣，节奏沉着，保留探索感',short:'吐字明晰，重音落稳',phrased:'揭示关键细节前略停，核心词清晰落稳'},
  {theme:/贴耳|亲密|静谧|轻盈|舒适|佩戴|聆听/u,product:/耳机|耳塞/u,cast:'柔和的中性声线',voice:'中低声区，音色温润，保持适中音量与轻松的呼吸感',short:'轻起轻收，重音落稳',phrased:'重音轻落，句尾干净收住'},
  {theme:/奢华|奢侈|优雅|高级定制/u,product:/珠宝|香水|时装/u,cast:'成熟的女声',voice:'中低声区，声线沉稳细腻，语速舒展，情绪克制',short:'字头轻入，尾音缓收',phrased:'意群间留半拍，重音饱满，尾音缓收'},
]
const standardRead={cast:'中性声线',voice:'中声区，气息平稳，语速适中，以笃定的语气传递产品价值',short:'主重音清楚，收音利落',phrased:'按意群连读，重点词稍重，句尾收稳'}

function requestedNarrator(brief){
  for(const clause of brief.split(/[，,。；;！？!?\n]/u)){
    const text=clause.replace(/(?:不要|避免|无需|不用|不想要|别用)[^，,。；;、\n]*/gu,'')
    const choice=text.match(/(?:旁白|画外音|配音)(?:风格|声音|声线|演员)?[：:\s]*(?:由|使用|采用|选用|选择|希望|请用|改用|想用|想要|用|为|要|偏)?(?:深沉|沉稳|温柔|温和|柔和|成熟|年轻|磁性|温暖|清亮|低沉|明亮|有力|的)*([男女]声|[男女]性|[男女][高中低]音|中性声线)/u)?.[1]
      ??text.match(/([男女]声|[男女]性|[男女][高中低]音|中性声线)(?:的)?(?:纪录片|广告|专业)?(?:的)?(?:画外音|旁白|配音)/u)?.[1]
      ??text.match(/^(?:请|希望)?(?:用|选用|采用|使用|改用)?(?:温柔|成熟|沉稳|年轻|深沉|的)*([男女]声|[男女][高中低]音|中性声线)$/u)?.[1]
    if(choice)return choice.startsWith('女')?'女声':choice.startsWith('男')?'男声':'中性声线'
  }
}

export function narrationAuditionStyle(project,line=''){
  const story=project.story??project.stories?.find(s=>s.id===project.selected)
  const brief=project.brief||''
  const specified=brief.match(/(?:旁白|配音|朗读)(?:风格|语气|声线|读法)\s*[:：]\s*([^。！？；;\n]+)/u)?.[1]
    ?.split(/[，,]\s*(?=画面|镜头|场景|机位|色调|光线|背景|产品|商品|配乐|时长|画幅)/u)[0].trim()
  const requested=compactNarrationStyle(specified??'',line)
  if(requested&&!/^(?:[男女][声性]|中性声线)$/u.test(requested))return requested
  const performance=brief.match(/(?:旁白|配音)(?:希望|请|想要|用|采用|要|偏)?([^，,。；;\n]{1,20})/u)?.[1]
  const refs=project.briefReferences??briefPhotos(project)
  const products=[project.product?.name,...(project.featuredSources||[]),...refs.filter(ref=>ref.kind==='product').map(ref=>ref.name)]
  const contexts=[performance,story?.angle??project.direction?.angle,brief,story?.summary].filter(Boolean)
    .map(text=>text.replace(/(?:不要|避免|无需|不想要|别用)[^，,。；;、\n]*/gu,''))
  const matchTheme=text=>auditionReads.find(item=>item.theme.test(text))
  const subject=[brief,...products].filter(Boolean).join(' ')
  const read=contexts.map(matchTheme).find(Boolean)??auditionReads.find(item=>item.product.test(subject))??
    matchTheme(line)??matchTheme(project.soundEdits?.music?.style??project.direction?.music??'')??standardRead
  const hasTurn=(line.match(/[\p{L}\p{N}]/gu)||[]).length>=6&&/[，,；;：:…—].*\p{L}/u.test(line)
  const instruction=[requestedNarrator(brief)??read.cast,read.voice,hasTurn?read.phrased:read.short].join('，')
  return compactNarrationStyle(instruction,line)||'中声区平稳起声，重音明确'
}

export function soundTracks(project,{includeDisabledNarration=false}={}){
  const edits=project.soundEdits||{},story=project.stories?.find(s=>s.id===project.selected)
  const cast=voiceCast(project.assets)
  const music={key:'music',kind:'music',name:'背景音乐',style:projectMusicStyle(project,story),duration:project.duration,context:describe([story?.title,story?.summary||project.brief]).slice(0,450)}
  const lines=project.shots.flatMap(shot=>scriptLines(project,shot,cast,!isHighEndProject(project)||sparseNarrationSlot(project,shot)))
  const speakers=new Set(lines.filter(row=>row.kind==='voice').map(row=>row.characterId))
  const voices=cast.filter(role=>speakers.has(role.id)).map(role=>{
    const key='voice:'+role.id,edit=edits[key]||{}
    const cues=(role.description||'').split(/[；;\n]/).filter(part=>/年龄|岁|气质|性格|声音|声线|嗓音|语调/.test(part))
    const tone=describe(['贴合'+role.name+'的年龄与气质，自然表达',cues.join('，')||role.description,story?.angle])
    const line=shortVoiceSample(edit.line??recordedSample(project,key)?.line??lines.find(row=>row.characterId===role.id)?.line??auditionLine)
    return {key,kind:'voice',name:role.name,characterId:role.id,line,style:edit.style??tone.slice(0,650),referenceOnly:true}
  })
  const tracks=[music,...voices]
  const narrator=lines.find(row=>row.kind==='narration')
  if(!narrator||narrationDisabled(project)&&!includeDisabledNarration)return tracks
  const edit=narrationEdits(project)
  const recorded=recordedSample(project,'narration')
  const line=edit.userEdited?shortVoiceSample(edit.line):shortVoiceSample(edit.line)||recorded?.line||shortVoiceSample(narrator.line)||auditionLine
  let style=(edit.compactStyle===true?edit.style:compactNarrationStyle(edit.style||'',line))||''
  if(!edit.userEdited&&(!style||isLegacyNarrationStyle(style))){
    const retained=recorded?.line===line&&(!style||recorded.style===style)&&project.soundJobs.narration.state!=='failed'
    style=retained&&recorded.style||narrationAuditionStyle(project,line)
  }
  tracks.push({key:'narration',kind:'narration',name:'旁白音色',line,style,referenceOnly:true})
  return tracks
}

export const soundSignature=spec=>JSON.stringify(spec)
function recordedSample(project,key){
  const signature=project.soundJobs?.[key]?.signature
  if(!signature)return
  try{
    const spec=JSON.parse(signature)
    if(spec.referenceOnly&&spec.key===key&&typeof spec.line==='string'&&spec.line.length<=voiceSampleLimit)return spec
  }catch{}
}

export function currentSound(project,spec){
  const job=project.soundJobs?.[spec.key]
  if(!job)return null
  if(job.signature===soundSignature(spec))return job
  if(spec.kind==='voice'&&spec.referenceOnly&&['submitted','checking','unknown','done'].includes(job.state)){
    const {referenceOnly,...legacy}=spec
    // Character takes were already recorded as short, natural-speed voice references.
    if(soundSignature(legacy)===job.signature)return job
  }
  if(spec.kind!=='music'||!['submitted','checking','unknown','done','failed'].includes(job.state))return null
  const story=project.stories?.find(s=>s.id===project.selected),oldStyle=legacyMusicStyle(project,story)
  const edit=project.soundEdits?.music?.style
  return (edit==null||edit===oldStyle)&&job.signature===soundSignature({...spec,style:oldStyle})?job:null
}

export function filmSoundtrack(project,media){
  const tracks=soundTracks(project,{includeDisabledNarration:true})
  const music=currentSound(project,tracks[0])
  const musicUrl=music?.state==='done'?media.get(music.mediaKey):undefined
  return {musicReady:!!musicUrl,musicUrl:project.exportTracks?.music===false?undefined:musicUrl}
}

export function shotVoices(project,refs,required=false,shot){
  if(!speechEnabled(project)||!shot)return []
  const lines=shotSpeechLines(project,shot)
  if(!lines.length)return []
  const tracks=soundTracks(project),voices=[]
  const speakers=new Set(lines.filter(l=>l.kind==='voice').map(l=>l.characterId))
  const covered=new Set()
  function add(spec,binding){
    const job=spec&&currentSound(project,spec)
    if(job?.state==='done'&&job.id&&job.mediaKey)voices.push({...binding,taskId:job.id})
    else if(required)throw Error('请先在第四步生成「'+spec.name+'」的音色参考。')
  }
  for(const [index,ref] of refs.entries()){
    if(ref.type!=='character')continue
    const owner=voiceOwnerFor(project.assets,ref)
    const spec=tracks.find(t=>t.kind==='voice'&&t.characterId===owner.id)
    if(!spec||!speakers.has(spec.characterId)||covered.has(spec.characterId))continue
    covered.add(spec.characterId)
    add(spec,{characterId:ref.id,imageIndex:index+1,...(spec.characterId!==ref.id&&{voiceOwnerId:spec.characterId})})
  }
  if(required&&covered.size!==speakers.size){
    const missing=lines.find(row=>row.kind==='voice'&&!covered.has(row.characterId))
    throw Error(missing.characterId?'本镜说话角色「'+missing.name+'」缺少人物参考图，请核对本镜的角色资产。':
      '本镜台词「'+missing.line+'」缺少明确对应的人物，请用角色资产中的姓名标明说话人。')
  }
  if(lines.some(row=>row.kind==='narration'))add(tracks.find(t=>t.kind==='narration'),{kind:'narration'})
  return voices
}

export const voiceAnchor=(voice,index)=>'{{Mixed '+index+'}} 是'+(voice.kind==='narration'?'旁白':' {{Mixed '+voice.imageIndex+'}} ')+'的音色参考'
export function addVoiceAnchors(prompt,refs,voices){
  if(!voices.length)return prompt
  const anchors=voices.map((voice,i)=>voiceAnchor(voice,refs.length+i+1)).join('\n')
  const title='资产图锚定：'
  if(!prompt.includes(title))return title+'\n'+anchors+'\n\n---\n\n'+prompt
  const end=prompt.indexOf('\n\n',prompt.indexOf(title))
  return end<0?prompt+'\n'+anchors:prompt.slice(0,end)+'\n'+anchors+prompt.slice(end)
}
const voiceBinding=/^\s*\{\{Mixed \d+\}\}\s*(?:音乐是\s*\{\{Mixed \d+\}\}\s*角色的音色|是\s*(?:\{\{Mixed \d+\}\}|旁白)\s*的音色参考)\s*$/u
export const stripVoiceAnchors=text=>text.split('\n').filter(line=>line!==externalNarrationCue&&line!==noNarrationCue&&!voiceBinding.test(line)).join('\n').trimEnd()

// Fit the generated instrumental to the exact timeline, even if the provider
// interpreted the requested duration loosely. Keep voice samples at their natural length.
export async function fitMusic(blob,seconds){
  const rate=48000,length=Math.round(seconds*rate)
  const offline=new OfflineAudioContext(2,length,rate)
  const decoded=await offline.decodeAudioData(await blob.arrayBuffer())
  if(!decoded.duration)throw new Error('配乐没有可用音频。')
  const source=offline.createBufferSource(),gain=offline.createGain()
  source.buffer=decoded;source.loop=decoded.duration<seconds;source.connect(gain).connect(offline.destination)
  // Seed Audio has applied 1.3 during synthesis. Only fade the cut at the end.
  gain.gain.setValueAtTime(1,Math.max(0,seconds-Math.min(.35,seconds/4)));gain.gain.linearRampToValueAtTime(0,seconds)
  source.start(0);source.stop(seconds)
  const out=await offline.startRendering()
  return waveBlob([out.getChannelData(0),out.getChannelData(1)],rate)
}

export function waveBlob(channels,rate){
  const length=channels[0].length,stride=channels.length*2
  const buffer=new ArrayBuffer(44+length*stride),view=new DataView(buffer)
  function tag(offset,word){for(let i=0;i<word.length;i++)view.setUint8(offset+i,word.charCodeAt(i))}
  tag(0,'RIFF');view.setUint32(4,buffer.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels.length,true)
  view.setUint32(24,rate,true);view.setUint32(28,rate*stride,true);view.setUint16(32,stride,true);view.setUint16(34,16,true);tag(36,'data');view.setUint32(40,length*stride,true)
  const pcm=v=>Math.round(Math.max(-1,Math.min(1,v))*(v<0?32768:32767))
  for(let c=0;c<channels.length;c++)for(let i=0;i<length;i++)view.setInt16(44+i*stride+c*2,pcm(channels[c][i]),true)
  return new Blob([buffer],{type:'audio/wav'})
}
