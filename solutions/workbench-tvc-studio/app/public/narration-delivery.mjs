import {creativeRoles,withCreativeRole} from './creative-direction.mjs'
import {narrationPassages} from './premium-audio.mjs'

// Editorial limit for performance notes. The LibTV limit applies to the whole prompt.
export const narrationStyleLimit=100
export const voiceSampleLimit=20
export const narrationPromptLimit=2000

const normalized=text=>text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
const quotes=/["“”‘’「」『』]/u

// Use the whole-film writing pace (3–3.7 spoken Chinese syllables per second).
// Only spoken copy belongs here. Direction labels and sound cues take no voice time.
const speechTokens=/\d+(?:,\d{3})*(?:\.\d+)?%?|\p{Script=Latin}+(?:['’]\p{Script=Latin}+)*|[\p{L}\p{N}]|[,、。.!?;:…—\n]+/gu

function spokenUnits(token){
  if(/^\d/u.test(token)){
    const [whole,fraction='']=token.replace(/[,%]/gu,'').split('.')
    // A round number like 1000 is read as “一千”. Decimals are read digit by digit.
    let units=whole.length
    if(/^[1-9]0+$/u.test(whole))units=2
    else if(whole.length>1&&!whole.startsWith('0')&&!/^1\d$/u.test(whole))units++
    return units+(fraction?1+fraction.length:0)+(token.endsWith('%')?3:0)
  }
  if(!/^\p{Script=Latin}/u.test(token))return 1
  if(/^[A-Z]{1,3}$/u.test(token)||(/^[A-Z]+$/u.test(token)&&!/[AEIOUY]/u.test(token)))return token.length
  // Estimate pronounced word length rather than spelling out every letter of a brand.
  const word=token.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  return Math.max(1,(word.match(/[aeiouy]+/gu)||[]).length)
}

export function shotNarrationTiming(line,seconds){
  const duration=Math.max(0,Number(seconds)||0)
  // Leave a short head/tail margin even when the card has only one spoken phrase.
  const availableSeconds=Math.max(0,Math.floor(duration*10)-3)/10
  let syllables=0,pauses=0,pendingPause=0
  for(const token of String(line||'').normalize('NFKC').match(speechTokens)||[]){
    if(!/[\p{L}\p{N}]/u.test(token)){
      if(syllables)pendingPause=Math.max(pendingPause,/[。.!?;…—\n]/u.test(token) ? 0.32 : 0.16)
      continue
    }
    pauses+=pendingPause
    pendingPause=0
    syllables+=spokenUnits(token)
  }
  const estimatedSeconds=Math.ceil((syllables/3.7+pauses)*10)/10
  return {fits:estimatedSeconds<=availableSeconds,estimatedSeconds,availableSeconds,targetChars:Math.floor(availableSeconds*3.2)}
}

// 脚本正文里标了「旁白：」的原句，只用来估算朗读时间（真正分到各镜由 services/story-formats.mjs 解析）
const scriptNarration=/(?:旁白|画外音|叙述者|narrator|voice[- ]?over)[ \t]*(?:[（(][^）)\n]{0,36}[）)])?[ \t]*[：:][ \t]*(“[^”\n]*”|「[^」\n]*」|『[^』\n]*』|‘[^’\n]*’|"[^"\n]*"|[^\n]*)/giu
export function storyNarrationLines(script){
  return Array.from(String(script??'').matchAll(scriptNarration),match=>match[1].trim().replace(/^[“「『‘"]|[”」』’"]$/gu,'').trim()).filter(line=>/[\p{L}\p{N}]/u.test(line))
}
export function storyNarrationSeconds(script){
  return Math.ceil(storyNarrationLines(script).reduce((sum,line)=>sum+shotNarrationTiming(line,0).estimatedSeconds,0))
}

export function spokenSentenceCount(line){
  const text=String(line??'').normalize('NFKC').replace(/\b(?:[a-z]\.){2,}/giu,abbr=>abbr.replaceAll('.',''))
  return text.split(/[。!?;\n]+|\.(?=\s|[”’」』"')]|\p{Script=Han}|$)|[”’」』"]\s*[“‘「『"]/u)
    .filter(part=>/[\p{L}\p{N}]/u.test(part)).length
}

export function cardNarrationNeedsRewrite(voiceover,seconds,sourceLines=[]){
  const passages=narrationPassages(voiceover)
  if(!passages.length)return false
  if(passages.length>1)return true
  const line=passages[0].text
  if(spokenSentenceCount(line)>1||seconds>0&&!shotNarrationTiming(line,seconds).fits)return true
  // Changing punctuation between two complete story cues does not make them
  // a newly written card line. A single useful cue may be retained on its own.
  const words=normalized(line)
  const originals=sourceLines.map(normalized).filter(Boolean)
  return originals.some((cue,i)=>i>0&&words.includes(originals[i-1]+cue))
}

export function narrationStyleIssue(style,line){
  if(!style.trim()||style.length>narrationStyleLimit)return '请用 1–'+narrationStyleLimit+' 字描述适合本片的广告配音风格。'
  const delivery=normalized(style)
  if(!delivery)return '请用简短的词语描述读法。'
  const clauses=line.split(/[。！？!?，,；;：:\n]|\.(?=\s|$)/u).map(normalized).filter(Boolean)
  const echoes=clauses.some(part=>part.length>=2&&delivery.includes(part))
  const spoken=normalized(line)
  const fragments=Array.from(style.matchAll(/(?=(\p{Script=Han}{4}))/gu),match=>match[1])
  if(quotes.test(style)||echoes||fragments.some(part=>spoken.includes(part))){
    return '朗读风格只写读法，请移除引号和旁白原词原句。'
  }
  if(/(?:再读一次|重复朗读|读[两二三四]遍|循环朗读)/u.test(style))return '旁白只朗读一遍，请移除重复朗读的要求。'
  return ''
}

// Older direction fields sometimes quote entire sentences between performance notes.
export function compactNarrationStyle(style,line){
  if(!style||!narrationStyleIssue(style,line))return style
  const parts=style.replace(/“[^”]*”|「[^」]*」|『[^』]*』|"[^"]*"|‘[^’]*’/gu,'◆').split(/[，。；、,;.!！?？\n]/u)
  const kept=[]
  for(const part of parts.map(s=>s.trim())){
    if(part.includes('◆')||narrationStyleIssue(part,line))continue
    const next=[...kept,part].join('，')
    if(!narrationStyleIssue(next,line))kept.push(part)
  }
  return kept.join('，')
}

export function repeatedNarrationSentence(line){
  const seen=new Set()
  for(const sentence of line.split(/[。！？!?；;\n]|\.(?=\s|$)/u)){
    const key=normalized(sentence)
    if(!key)continue
    if(seen.has(key))return sentence.trim()
    seen.add(key)
  }
  return ''
}

export function narrationAudioPrompt(line,style,seconds){
  return withCreativeRole('单人干声旁白。全片'+seconds+'秒，按时长安排语速与句间呼吸，末句靠近片尾收束。读法：'+style.trim().replace(/[。；;]+$/u,'')+'。仅将下列正文按顺序读一遍，读完即停。\n正文：\n'+line.trim(),creativeRoles.voice)
}

export const narrationLineLimit=narrationPromptLimit-narrationAudioPrompt('','字'.repeat(narrationStyleLimit),600).length
