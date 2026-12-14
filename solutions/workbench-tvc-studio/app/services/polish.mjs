// AI 润色（/api/studio 的 polishStory / polishShot / polishSound）：
// 只把这一个模块自己的文字 + 最少的项目信息（创意描述、投放渠道、时长）交给文本模型，
// 让它在不改结构的前提下改写；结果先回给页面做「润色前 / 润色后」对照，用户点「采用」才保存。
// 宿主上游单次调用最多 60 秒：输出预算压在 1500 以内，一次不行最多再试一次（仅限结果没通过检查）。
import {writeShortJSON} from './writer.mjs'
import {storyScriptParts} from '../public/story-numbering.mjs'
import {narrationPassages} from '../public/premium-audio.mjs'
import {narrationStyleIssue,narrationStyleLimit,shotNarrationTiming,voiceSampleLimit} from '../public/narration-delivery.mjs'

export const polishAttemptMs=65000
export const polishInstructionLimit=200
// 故事方案一次调用能写完的长度；更长的按镜头分段润色（见 polishLongStory），整体上限 storyPolishMax
export const storyPolishLimit=1600
export const storyPolishMax=20000
export const storyChunkLimit=1100
const storyPolishConcurrency=3
export const shotPolishLimit=1500
const otherStyleLimit=800
const TIMEOUT='AI 润色超过 1 分钟没有完成（主模型较慢），原文没有改动。请稍后再试，或把要求写得更具体些。'
const TOO_LONG='润色结果太长，一次没能写完，原文没有改动。可以在要求里写明只改哪一部分，或手动编辑。'

const fail=(message,status=400)=>Object.assign(new Error(message),{status})
const isText=value=>typeof value==='string'
const chars=value=>[...String(value??'')].length

function polishContext(options){
  const instruction=isText(options.instruction)?options.instruction.trim():''
  if(chars(instruction)>polishInstructionLimit)throw fail('润色要求最多 '+polishInstructionLimit+' 字。')
  const duration=Number(options.duration)
  const brief=isText(options.brief)?options.brief.trim().slice(0,800):''
  const platform=isText(options.platform)?options.platform.trim().slice(0,40):''
  return {...(instruction?{instruction}:{}),...(brief?{brief}:{}),...(platform?{platform}:{}),
    ...(Number.isSafeInteger(duration)&&duration>0&&duration<=600?{duration}:{})}
}

// 每一项都必须是字符串（可空），按给定顺序取出；多余的字段不发给模型
function moduleFields(source,keys,label,limit){
  if(!source||typeof source!=='object')throw fail('找不到要润色的'+label+'。')
  const fields={}
  for(const key of keys){
    const value=source[key]??''
    if(!isText(value))throw fail(label+'的内容格式有误，请刷新后重试。')
    fields[key]=value.trim()
  }
  const total=Object.values(fields).reduce((sum,value)=>sum+chars(value),0)
  if(!total)throw fail(label+'还没有内容，无法润色。')
  if(total>limit)throw fail(label+'内容太长（约 '+total+' 字），AI 润色一次写不完（上限约 '+limit+' 字），原文没有改动。可以手动编辑。')
  return fields
}

// 模型返回的字段：必须齐全、是字符串；原来有内容的不能被清空；长度不能膨胀太多
function readFields(value,original,labels){
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('请只返回一个 JSON 对象')
  const out={}
  for(const [key,label] of Object.entries(labels)){
    if(!isText(value[key]))throw Error('缺少字段 '+key+'（'+label+'）')
    const text=value[key].trim()
    if(original[key]&&!text)throw Error(key+'（'+label+'）不能为空')
    const before=chars(original[key])
    if(chars(text)>Math.max(before*2,before+200))throw Error(key+'（'+label+'）写得太长，请保持原来的篇幅')
    out[key]=text
  }
  return out
}

async function polish(options,{role,rules,format,payload,budget,check}){
  const context=polishContext(options)
  const input={...context,...payload}
  const system=[role,
    '你在做「AI 润色」：只改写 JSON 里给出的这一段文字，结构和硬性条件不变。brief、platform、duration 只是背景。',
    ...rules,
    context.instruction?'instruction 是用户这次的修改要求，在不违反上面条件的前提下照做。':'用户没有给具体要求：做通用润色——更顺口、更具体、更有画面感，去掉空话和重复，意思和信息不变。',
    '保留商品名称、品牌、型号、数字和引号里的原话；不编造卖点、数据、奖项和客户名；不新增或删除字段。',
    format,
    '只输出一个 JSON 对象，文案使用简体中文。'
  ].join('\n')
  let issue=''
  for(let attempt=0;attempt<2;attempt++){
    const deadline=AbortSignal.timeout(polishAttemptMs)
    const signal=options.signal?AbortSignal.any([options.signal,deadline]):deadline
    let value
    try{
      value=await writeShortJSON({apiKey:options.apiKey,signal},issue?system+'\n上一次的结果没有通过检查：'+issue+'。请修正后重新给出完整 JSON。':system,input,budget)
    }catch(error){
      options.signal?.throwIfAborted()
      if(deadline.aborted||error.name==='TimeoutError'||/超过 ?\d+ ?分钟|aborted|timed? ?out|超时/iu.test(String(error.message)))throw fail(TIMEOUT,504)
      if(error.code==='WRITER_LENGTH')throw fail(TOO_LONG,502)
      if(error.code==='WRITER_OUTPUT'&&!attempt){issue='返回的不是完整的 JSON';continue}
      if(error.code==='WRITER_OUTPUT')throw fail('AI 润色没有返回完整结果，原文没有改动。请再试一次。',502)
      throw Object.assign(fail(error.message||'AI 润色没有完成，原文没有改动。',error.status||502),error.code?{code:error.code}:{})
    }
    try{return check(value)}catch(problem){issue=String(problem.message).slice(0,300)}
  }
  throw fail('AI 润色的结果没有通过检查（'+issue+'），原文没有改动。请换个说法再试。',422)
}

// ---------- 故事方案 ----------
const storyLabels={title:'方案标题',angle:'创意方向',summary:'故事梗概',script:'脚本正文'}
const timeMark=/(\d+(?:\.\d+)?)\s*(?:秒|s)?\s*(?:[-–—~～]|至|到)\s*(\d+(?:\.\d+)?)\s*(?:秒|s)/giu
const timeMarks=text=>new Set([...String(text).matchAll(timeMark)].map(m=>Number(m[1])+'-'+Number(m[2])))

export async function polishStory(options){
  const story=moduleFields(options.story,Object.keys(storyLabels),'故事方案',storyPolishMax)
  if(!story.title||!story.script)throw fail('故事方案缺少标题或脚本正文，无法润色。')
  const brief=isText(options.brief)?options.brief:''
  if(Object.values(story).reduce((sum,value)=>sum+chars(value),0)>storyPolishLimit)return {story:await polishLongStory(options,story,brief)}
  const shots=storyScriptParts(story.script,brief).shots.length
  const marks=timeMarks(story.script)
  return {story:await polish(options,{
    role:'你是一位国际 4A 广告公司的资深文案创意总监。',
    rules:[
      'story 是一支广告的故事方案：title 方案标题，angle 创意方向，summary 故事梗概，script 脚本正文。',
      '脚本保持原来的镜头数（共 '+shots+' 个镜头）、先后顺序、镜头编号、时间段标记和「画面 / 旁白 / 音效」这类字段标签；每个镜头只改写措辞，不合并、不拆分、不增删镜头。',
      '旁白和台词的长度与原文相当，不要明显变长；不加入原方案没有的人物、场景和商品。'
    ],
    format:'返回 {"title":"","angle":"","summary":"","script":""}，四项都要写。',
    payload:{story},
    budget:1500,
    check(value){
      const out=readFields(value,story,storyLabels)
      const count=storyScriptParts(out.script,brief).shots.length
      if(count!==shots)throw Error('脚本应保持 '+shots+' 个镜头，现在是 '+count+' 个')
      const kept=timeMarks(out.script)
      const lost=[...marks].filter(mark=>!kept.has(mark))
      if(lost.length)throw Error('请保留脚本里的时间段标记：'+lost.map(m=>m.replace('-','–')+' 秒').join('、'))
      return out
    }
  })}
}

// ---------- 长故事方案：分段润色 ----------
// 一次调用的输出有上限（宿主单次约 60 秒），长方案一次写不完。拆成：标题 / 创意方向 / 梗概一段，
// 脚本按镜头分成若干段（只在镜头开头处断开，每段约 1100 字以内），并发润色后按原顺序拼回。
// 每段各自检查镜头数和时间段标记，拼回后再整体核对一遍；任何一段没通过，原文都不改。

/** 脚本按镜头分段：只在新镜头开始的那一行断开；保留原文的换行和空行（各段用 \n 拼回即是原文） */
export function storyScriptChunks(script,brief='',limit=storyChunkLimit){
  const lines=String(script??'').split('\n')
  const starts=new Set()
  let count=0
  for(let i=0;i<lines.length;i++){
    const next=storyScriptParts(lines.slice(0,i+1).join('\n'),brief).shots.length
    if(next>count&&i>0)starts.add(i)
    count=next
  }
  // 先按镜头切成块（开头的引言并入第一块），再把整块整块地装进不超过 limit 的段
  const blocks=[]
  lines.forEach((line,i)=>{
    if(!blocks.length||starts.has(i))blocks.push([])
    blocks.at(-1).push(line)
  })
  const chunks=[]
  let current=[],size=0
  for(const block of blocks){
    const length=block.reduce((sum,line)=>sum+chars(line)+1,0)
    if(current.length&&size+length>limit){chunks.push(current.join('\n'));current=[];size=0}
    current.push(...block);size+=length
  }
  if(current.length)chunks.push(current.join('\n'))
  return chunks
}

async function inBatches(tasks,limit){
  const results=new Array(tasks.length)
  let next=0
  async function worker(){while(next<tasks.length){const i=next++;results[i]=await tasks[i]()}}
  await Promise.all(Array.from({length:Math.min(limit,tasks.length)},worker))
  return results
}

const storyRole='你是一位国际 4A 广告公司的资深文案创意总监。'
const headLabels={title:'方案标题',angle:'创意方向',summary:'故事梗概'}

async function polishLongStory(options,story,brief){
  const chunks=storyScriptChunks(story.script,brief)
  const oversize=chunks.findIndex(chunk=>chars(chunk.trim())>storyPolishLimit)
  if(oversize>=0)throw fail('脚本第 '+(oversize+1)+' 段一个镜头就有约 '+chars(chunks[oversize].trim())+' 字，AI 润色一次写不完（单个镜头上限约 '+storyPolishLimit+' 字），原文没有改动。可以手动编辑这个镜头。')
  const totalShots=storyScriptParts(story.script,brief).shots.length
  const marks=timeMarks(story.script)
  const head=Object.fromEntries(Object.keys(headLabels).map(key=>[key,story[key]]))
  const polishHead=()=>polish(options,{
    role:storyRole,
    rules:[
      'story 是一支广告故事方案的开头部分：title 方案标题，angle 创意方向，summary 故事梗概（脚本正文另行润色，这里不用写）。',
      '梗概里提到的镜头、人物、场景和商品不增不减，篇幅与原文相当。'
    ],
    format:'返回 {"title":"","angle":"","summary":""}，三项都要写（原来是空的可以留空）。',
    payload:{story:head},
    budget:1500,
    check:value=>readFields(value,head,headLabels)
  })
  const polishChunk=(chunk,index)=>async()=>{
    const lead=chunk.match(/^\s*/u)[0],trail=chunk.match(/\s*$/u)[0],text=chunk.trim()
    if(!text)return chunk
    const shots=storyScriptParts(text,brief).shots.length
    const chunkMarks=timeMarks(text)
    const part={script:text}
    const out=await polish(options,{
      role:storyRole,
      rules:[
        'part.script 是一支广告脚本正文的第 '+(index+1)+' / '+chunks.length+' 段（前后还有别的段落，各自单独润色后按顺序拼回）；title、angle 只是背景。',
        '这一段保持原来的镜头数（共 '+shots+' 个镜头）、先后顺序、镜头编号、时间段标记和「画面 / 旁白 / 音效」这类字段标签；每个镜头只改写措辞，不合并、不拆分、不增删镜头。',
        '旁白和台词的长度与原文相当，不要明显变长；不加入原方案没有的人物、场景和商品；不要在开头或结尾补写过渡语。'
      ],
      format:'返回 {"script":""}。',
      payload:{story:{title:story.title,angle:story.angle},part},
      budget:1500,
      check(value){
        const result=readFields(value,part,{script:'脚本正文'})
        const count=storyScriptParts(result.script,brief).shots.length
        if(count!==shots)throw Error('这一段应保持 '+shots+' 个镜头，现在是 '+count+' 个')
        const kept=timeMarks(result.script)
        const lost=[...chunkMarks].filter(mark=>!kept.has(mark))
        if(lost.length)throw Error('请保留这一段的时间段标记：'+lost.map(m=>m.replace('-','–')+' 秒').join('、'))
        return result
      }
    }).catch(error=>{throw Object.assign(error,{message:chunks.length>1?'脚本第 '+(index+1)+' 段：'+error.message:error.message})})
    return lead+out.script+trail
  }
  const [polishedHead,...parts]=await inBatches([polishHead,...chunks.map(polishChunk)],storyPolishConcurrency)
  const script=parts.join('\n').trim()
  const count=storyScriptParts(script,brief).shots.length
  if(count!==totalShots)throw fail('AI 润色的结果没有通过检查（脚本应保持 '+totalShots+' 个镜头，拼回后是 '+count+' 个），原文没有改动。请再试一次。',422)
  const kept=timeMarks(script)
  if([...marks].some(mark=>!kept.has(mark)))throw fail('AI 润色的结果没有通过检查（时间段标记有遗漏），原文没有改动。请再试一次。',422)
  return {...polishedHead,script}
}

// ---------- 分镜卡 ----------
const shotLabels={title:'镜头标题',visual:'画面描述',framing:'景别',lighting:'光影氛围',voiceover:'对白旁白',sound:'音效',camera:'运镜'}
const cutLockedKeys=['visual','framing','camera']
const spokenText=voiceover=>narrationPassages(voiceover).map(passage=>passage.text).join('。')

export async function polishShot(options){
  const seconds=Number(options.shot?.duration)
  if(!Number.isSafeInteger(seconds)||seconds<1||seconds>600)throw fail('分镜时长无效，请刷新后重试。')
  // 一张卡里有多个硬切镜头时，画面 / 景别 / 运镜按卡内镜头分别保存，这里不动（和「编辑分镜」一致）
  const multiCut=options.multiCut===true
  const keys=Object.keys(shotLabels).filter(key=>!multiCut||!cutLockedKeys.includes(key))
  const labels=Object.fromEntries(keys.map(key=>[key,shotLabels[key]]))
  const shot=moduleFields(options.shot,keys,'分镜',shotPolishLimit)
  const timing=shotNarrationTiming('',seconds)
  return {shot:await polish(options,{
    role:'你是一位世界顶级的 TVC 短片导演兼广告文案。',
    rules:[
      'shot 是一张分镜卡：'+keys.map(key=>key+' '+shotLabels[key]).join('，')+'。duration 是本镜时长 '+seconds+' 秒，不能改。',
      '每一项只改写措辞，信息和镜头内容不变：画面里的人物、商品、动作和场景不增不减。景别、运镜写成可执行的摄影术语。',
      shot.voiceover?'voiceover 要念出来的旁白和台词必须在本镜 '+seconds+' 秒内念完：可用约 '+timing.availableSeconds+' 秒，念出来的字控制在约 '+timing.targetChars+' 字以内；保留「旁白：」「角色名：」这类标签，原来写「无对白」就保持。':'voiceover 原来为空，保持为空。'
    ],
    format:'返回 {'+keys.map(key=>'"'+key+'":""').join(',')+'}，每一项都要写，不要返回 duration。',
    payload:{shot:{...shot,duration:seconds}},
    budget:Math.min(1200,400+Math.ceil(Object.values(shot).reduce((sum,value)=>sum+chars(value),0)*1.2)),
    check(value){
      const out=readFields(value,shot,labels)
      const spoken=spokenText(out.voiceover)
      if(spoken){
        const fit=shotNarrationTiming(spoken,seconds)
        if(!fit.fits)throw Error('对白旁白念完约需 '+fit.estimatedSeconds+' 秒，超过本镜可用的 '+fit.availableSeconds+' 秒，请压缩到约 '+fit.targetChars+' 字以内')
      }
      return out
    }
  })}
}

// ---------- 音乐配音卡 ----------
const soundKinds={
  music:{labels:{style:'配乐风格'},role:'你是一位国际广告作曲家兼音乐总监。',rule:'style 是这支广告背景音乐的风格描述：写清风格、情绪、节奏、主奏乐器和起伏，纯音乐，不写歌词。'},
  narration:{labels:{line:'音色文案',style:'朗读风格'},role:'你是一位 TVC 配音导演。',rule:'line 是用来试听旁白音色的一句短句；style 只写读法（声线、语速、音量、情绪），不要引号，不要照抄 line 的原词原句，也不要要求重复朗读。'},
  voice:{labels:{line:'音色文案',style:'音色与气质'},role:'你是一位 TVC 配音导演。',rule:'line 是这个角色用来试音的一句短句；style 写这个角色的声音特点、年龄感和说话气质。'}
}

export async function polishSound(options){
  const spec=soundKinds[options.track?.kind]
  if(!spec)throw fail('找不到要润色的音乐配音卡。')
  const keys=Object.keys(spec.labels)
  const track=moduleFields(options.track,keys,'音乐配音卡',otherStyleLimit+voiceSampleLimit)
  const name=isText(options.track.name)?options.track.name.trim().slice(0,40):''
  const styleLimit=options.track.kind==='narration'?narrationStyleLimit:otherStyleLimit
  return {track:await polish(options,{
    role:spec.role,
    rules:[spec.rule,
      ...(keys.includes('line')?['line 不超过 '+voiceSampleLimit+' 字，是一句完整、好念的话。',
        // 音色文案尽量押韵：广告口号式的两个短分句、句尾同韵，好记好念
        'line 尽量押韵：写成两个短分句（中间用逗号），两句的最后一个字押同一个韵，像广告口号一样顺口好记，例如「旺铺亮新颜，好运到门前」「一杯好茶香，一天好时光」；意思贴合原句和创意，不要为了押韵硬凑生僻字。']:[]),
      'style 不超过 '+styleLimit+' 字。'],
    format:'返回 {'+keys.map(key=>'"'+key+'":""').join(',')+'}，每一项都要写。',
    payload:{track:{kind:options.track.kind,...(name?{name}:{}),...track}},
    budget:600,
    check(value){
      if(!value||typeof value!=='object'||Array.isArray(value))throw Error('请只返回一个 JSON 对象')
      const out={}
      for(const [key,label] of Object.entries(spec.labels)){
        if(!isText(value[key])||!value[key].trim())throw Error(key+'（'+label+'）不能为空')
        out[key]=value[key].trim()
      }
      if(out.line!==undefined&&chars(out.line)>voiceSampleLimit)throw Error('line（音色文案）最多 '+voiceSampleLimit+' 字')
      if(chars(out.style)>styleLimit)throw Error('style 最多 '+styleLimit+' 字')
      if(options.track.kind==='narration'){
        const issue=narrationStyleIssue(out.style,out.line)
        if(issue)throw Error(issue)
      }
      return out
    }
  })}
}

// ---------- 创意描述（结合上传的参考图） ----------
export const briefPolishLimit=2000
const briefReferenceLimit=30
const imageNumbers=text=>[...String(text).normalize('NFKC').matchAll(/图\s*(\d+)/gu)].map(m=>Number(m[1]))

/** 页面发来的参考图：只要图号、识别出的名称和画面描述（不发图片本身） */
function briefReferences(value){
  if(!Array.isArray(value))return []
  const out=[],seen=new Set()
  for(const ref of value.slice(0,briefReferenceLimit)){
    const number=Number(ref?.number),name=isText(ref?.name)?ref.name.trim().slice(0,60):'',description=isText(ref?.description)?ref.description.trim().slice(0,300):''
    if(!Number.isSafeInteger(number)||number<1||seen.has(number)||!name&&!description)continue
    seen.add(number);out.push({number,...(name?{name}:{}),...(description?{description}:{})})
  }
  return out
}

export async function polishBrief(options){
  const brief=isText(options.creative?.brief)?options.creative.brief.trim():''
  if(chars(brief)>briefPolishLimit)throw fail('创意描述最多 '+briefPolishLimit+' 字。')
  const references=briefReferences(options.references)
  if(!brief&&!references.length)throw fail('先写几句创意描述，或上传参考图并识别后再润色。')
  const numbers=new Set(references.map(ref=>ref.number))
  const before=chars(brief)
  const maxChars=Math.min(briefPolishLimit,Math.max(Math.ceil(before*2.5),before+800))
  // 创意描述本身就是要改写的内容，不再作为背景重复发送
  return {creative:await polish({...options,brief:''},{
    role:'你是一位国际 4A 广告公司的资深创意总监，擅长把客户需求和参考图整理成清晰、有画面感的广告创意简报。',
    rules:[
      'creative.brief 是用户写的创意描述（后面会据此写故事脚本和分镜）；references 是用户上传的参考图，每项有图号 number、识别出的名称 name 和画面描述 description。',
      references.length?'结合参考图润色：写清要拍什么、主推什么、目标人群和画面风格氛围；把参考图里看得到的具体内容（建筑外观、空间布局、材质、光线、色调）用「图N」点名写进去，说明它在片中怎么用（例如开场外景、室内展示、风格基调）。只写图中确实有的内容，不要提没有上传的图号。':'没有参考图：只润色文字本身，写得更具体、更有画面感。',
      brief?'保留用户原文的全部要求、卖点、数字、联系方式和限制条件（例如「不要杂乱元素」「文字醒目」），可以重新组织语序，但不能丢。':'用户还没写创意描述：根据参考图写一段可直接使用的创意描述，主题按图中内容判断，不编造品牌名和价格。',
      '不编造优惠、价格、面积、地址、奖项等原文和参考图里都没有的信息。写成连贯的中文段落，不用 Markdown 标题和列表符号，不超过 '+maxChars+' 字。'
    ],
    format:'返回 {"brief":""}。',
    payload:{creative:{brief},...(references.length?{references}:{})},
    budget:Math.min(3000,800+Math.ceil(maxChars*1.3)),
    check(value){
      if(!value||typeof value!=='object'||Array.isArray(value))throw Error('请只返回一个 JSON 对象')
      if(!isText(value.brief)||!value.brief.trim())throw Error('brief（创意描述）不能为空')
      const text=value.brief.trim()
      if(chars(text)>maxChars)throw Error('创意描述写得太长（'+chars(text)+' 字），请控制在 '+maxChars+' 字以内')
      const unknown=[...new Set(imageNumbers(text).filter(n=>!numbers.has(n)&&!imageNumbers(brief).includes(n)))]
      if(unknown.length)throw Error('只能引用上传了的参考图，没有 '+unknown.map(n=>'图'+n).join('、'))
      return {brief:text}
    }
  })}
}
