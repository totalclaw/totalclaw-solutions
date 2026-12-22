import {productDirection} from './edit-plan.mjs'
import {hasBrandDisplay} from '../public/brand-marks.mjs'
import {highEndCategory,highEndPlanningRule,premiumNarrationConstraints,premiumNarrationMinimum,premiumNarrationPreference,premiumNarrationRule,premiumTreatments,premiumTreatmentRule,storyNarrationRule,storyNarrationSlots} from '../public/creative-category.mjs'
import {storyCutContext} from './card-planning.mjs'
import {offscreenNarration} from '../public/premium-audio.mjs'

export const storySceneRule='用户只给出笼统的场所或拍摄风格时，沿用指定的地点、风格和适用镜头，在故事脚本的画面正文中补全场景。为实景选可辨认的布置，为虚拟 CG 空间设计可见的结构。只说“影棚拍摄效果”时，也要为本案设计具体布景。选一个合适的镜头，写出一处具体结构，并交代商品相对它的位置，或来自该处的光影怎样落在商品上。按本案的商品与创意选择布置，保持产品外观、功能和人物设定。同一场地的后续特写可用已有反光或背景虚化延续空间。用户明确指定纯色、无缝或其他简单背景时，按原要求及其适用范围取景。'

const formats = {
  'LD-01': ['情感反转剧情', '低落情绪 → 商品触发状态变化 → 新场景定格'],
  'XQ-01': ['场景错位短剧反转', '强冲突 → 商品动作 → 场面反转 → 记忆点文案'],
  'XQ-02': ['AI 工具能力展示', '创作难题 → 输入/生成过程 → 多结果证明 → 工具口号'],
  'LV-05': ['产品英雄广告', '产品极近特写 → 感官卖点 → 正面定格'],
  'LV-06': ['电影感 TV 广告', '强氛围世界观 → 角色体验 → 产品定格'],
  'LV-08': ['时尚生活方式跟拍', '真人跟拍 → 商品细节 → 生活方式定格'],
  'XQ-03': ['运动性能品牌片', '运动动作 → 性能细节 → 训练氛围 → 品牌短句'],
  'XQ-04': ['科技配饰冷感品牌片', '极简空间 → 产品佩戴 → 冷感城市 → 正面定格'],
}

const categories = [
  { name: '剧情广告', fit: '需要强钩子、反转、戏剧冲突、短剧带货或情绪带货的商品', codes: ['LD-01', 'XQ-01', 'XQ-02'] },
  { name: '品牌大片', fit: '视觉质感强、客单较高，或需要高级感、氛围感、品牌调性的商品', codes: ['LV-05', 'LV-06', 'LV-08', 'XQ-02', 'XQ-03', 'XQ-04'] },
]

const hooks = {
  信息差: '现状否定 → 工具/商品揭秘 → 方法讲解',
  机遇焦虑: '别人已跑通 → 你还在观望 → 立刻行动',
  视觉震撼: '先展示成片/效果 → 成本揭秘 → 工具或商品安利',
  痛点共鸣: '翻车现场 → 解决方案 → 干货总结',
}

export const storyBrandRule = '品牌标识的唯一依据是用户创意描述 brief。brandMarkSource 是用户指定本片品牌、描述标识或要求露出的原文。为空时，三个方案的片名、创作角度、简介和全部剧情都省去自行添加的品牌名、商标、Logo、包装字标、品牌角标及片尾品牌落版，连“品牌 Logo 浮现”等占位描述也省去。用产品本身、使用结果或人物动作收尾；模板中的“品牌短句”可写成无署名的产品短句。检索参考片中的品牌和用户仅用作风格参考的品牌均不可移入故事。有依据时只按用户提供的信息呈现：只有品牌名可用其原名，未提供标识外观就不设计图案。用户指定不露标时，所有画面遵循该要求。'

export function checkStoryBrand(text, source) {
  if (!source && hasBrandDisplay(text)) {
    throw new Error('创意描述未指定品牌标识，请移除露标内容，以商品或剧情收尾')
  }
}

// Keep complete, usable sentences. Dropping the whole offending sentence also
// drops any invented name attached to its logo or end card.
export function unbrandedStoryText(text,fallback){
  if(!hasBrandDisplay(text))return text
  const sentences=text.match(/[^。！？!?\n]+[。！？!?]*[”’」』"]*(?:\n+)?/gu)??[]
  return sentences.filter(s=>!hasBrandDisplay(s)).join('').trim()||fallback
}

// Skip quoted product lettering and subtitles while looking for explicit audio
// fields. A label in the middle of a narrative sentence is not an audio field.
const quotedText = /“[^”\n]*”|「[^」\n]*」|『[^』\n]*』|‘[^’\n]*’|"[^"\n]*"/u
const narrator = /(?:(?:独立(?:叙述者)?|独立画外|画外|[男女]声)?旁白|画外音|叙述者|narrator|voice[- ]?over|v\.?o\.?)[ \t]*(?:[（(][^）)\n]{0,36}[）)][ \t]*)?/iu
const narrationField = new RegExp('(?:【'+narrator.source+'】[ \\t]*[：:]?|(?:\\*\\*)?'+narrator.source+'(?:\\*\\*)?[：:](?:\\*\\*)?)[ \\t]*','iu')
const narrationTokens = new RegExp(quotedText.source+'|(?<label>'+narrationField.source+')','giu')
const cueStart = /(?:^|[\n。！？!?；;，,】\]｜|.”’」』"]|(?:镜头|分镜|shot)\s*[一二三四五六七八九十零\d]+\s*[：:]|(?:对白[／/]旁白|音频|声音)[：:])[ \t]*(?:[-*•]+[ \t]*)?$/iu
const quotedStart=new RegExp('^(?:'+quotedText.source+')','u')

export function narrationFields(script){
  const source=String(script??'')
  const fields=[]
  for(const token of source.matchAll(narrationTokens)){
    const label=token.groups.label
    if(!label||!cueStart.test(source.slice(0,token.index)))continue
    let start=token.index+label.length
    const continuation=/^\r?\n[ \t]*(?=[“「『‘"])/u.exec(source.slice(start))
    if(continuation)start+=continuation[0].length
    const tail=source.slice(start)
    const quoted=quotedStart.exec(tail)
    // Quoted copy has an explicit end. For older inline scripts an unquoted
    // sentence ends before the next visual direction or sound-effect field.
    const copy=quoted?quoted[0].slice(1,-1):
      tail.split(/[；;\n]|[，,][ \t]*(?=[\p{L} ]{1,12}[：:])|(?<=[。！？!?])|(?<=\.)(?=\s)/u)[0].trim()
    const spokenLabel=narrator.exec(label)[0].trimEnd()+'：'
    if(!offscreenNarration(spokenLabel+copy))continue
    const copyStart=start+(quoted?1:tail.indexOf(copy)),copyEnd=copyStart+copy.length
    fields.push({start:token.index,end:copyEnd+(quoted?1:0),copyStart,copyEnd,copy})
  }
  return fields
}

export function prepareStoryNarration(script,revise){
  const source=String(script??'')
  const cues=[]
  let edited='',cursor=0
  for(const {start,copyStart,copyEnd,copy} of narrationFields(source)){
    const index=start+edited.length-cursor
    const speech=revise?revise(copy):copy
    if(speech!==copy){
      edited+=source.slice(cursor,copyStart)+(speech||'待补写。')
      cursor=copyEnd
    }
    // Keep the card assignment when the whole spoken line needs new copy.
    if(!speech)cues.push({text:'',index})
    for(const sentence of speech.split(/(?<=[。！？!?])(?=[^。！？!?])|(?<=\.)(?=\s)/u)){
      if(offscreenNarration('旁白：'+sentence))cues.push({text:sentence.trim(),index})
    }
  }
  return {script:edited+source.slice(cursor),cues}
}

// 用户逐字定稿的旁白。引号里带冒号的句子（“经典案例：珠宝设计工作台”）会被当成「角色名：台词」而丢掉，
// 冒号换成逗号，念出来一样；长度不变，cue.index 仍对应原脚本。
const quotedNarration=new RegExp('('+narrationField.source+'(?:\\r?\\n[ \\t]*)?)('+quotedText.source+')','giu')
export function lockedStoryCues(script){
  return prepareStoryNarration(String(script??'').replace(quotedNarration,(_match,label,quote)=>label+quote.replace(/[：:]/gu,'，'))).cues
}

export function storyNarrationCues(script){
  return prepareStoryNarration(script).cues
}

const speechField=/^(?:人物|角色|现场)?(?:对白|对话|口播|台词|独白|内心独白|dialogue|dialog|monologue)(?:\s*[（(][^）)]{0,30}[）)])?\s*[：:]\s*/iu
const nonSpeaker=/旁白|画外音|叙述者|narrator|voice[ -]?over|V\.?O\.?|字幕|包装|印字|字标|印着|文字|文案|屏幕|海报|招牌|标语|便签|标签|片名|标题|卡片|品牌|编号|字样|口号|显示|写着|镜头|分镜|画面|场景|声音|音效|构图|灯光|动作|景别|开场|发展|收束|落点|^(?:注|字|图)$/iu
const speakingVerb=/(?:[说问喊答]|说道|答道|笑道|回道|说着|回答|低语|开口|耳语|叫道|问道|says?|asks?|replies|whispers?)\s*[：:]?\s*$/iu
const printedOrNarrated=/^(?:(?:独立)?(?:画外)?旁白|画外音|叙述者|旁白字幕|字幕|包装文字|屏幕(?:文字|字幕)|VO\b|voice[ -]?over)\s*[（(：:]|(?:印着|印有|写着|屏显|显示字幕|显示文字|写有)[^，。]*$/iu
function spokenWords(value){
  const words=value.trim().replace(/^[^：:,，]{1,15}[：:]\s*/u,'')
  return !/^(?:本镜|全片|角色|人物)?(?:无|没有|不含|不设|无需)(?:角色|人物)?(?:对白|台词|独白|对话|口播|声音|人声)|^(?:无人说话|不说话|一言不发|沉默|无声|静音)(?:[。；;，,]|$)/u.test(words)&&!!offscreenNarration('旁白：'+words)
}
export function storyHasCharacterSpeech(input){
  const script=Array.isArray(input)?input.join('\n\n'):input
  // Only the attribution outside a quotation can identify a speaker. A prop
  // inscribed with “她说……” and a narrator quoting a character stay silent.
  const masked=script.replace(new RegExp(quotedText.source,'gu'),quote=>
    spokenWords(quote.slice(1,-1))?'①':'…').replace(/[，,]\s*(?=①)/gu,'：')
  return masked.split(/[。！？!?；;，,\n]/u).some(sentence=>{
    const clause=sentence.trim().replace(/^【?(?:镜头|分镜|SHOT)\s*[\d零一二三四五六七八九十]+\s*(?:】|[：:])\s*/iu,'')
    if(printedOrNarrated.test(clause))return false
    const dialogue=speechField.exec(clause)
    if(dialogue)return spokenWords(clause.slice(dialogue[0].length))
    const before=clause.split('①')[0].trim()
    if(!before||/(?:不曾|没有|并未|未曾|并非|不|没)[^,，]{0,6}(?:[说道问喊答]|开口|交谈)/u.test(before))return false
    if(before!==clause&&speakingVerb.test(before))return true
    const inline=clause.match(/^(.+?[：:])\s*(.+)$/u)
    if(inline&&speakingVerb.test(inline[1])&&spokenWords(inline[2]))return true
    if(nonSpeaker.test(before))return false
    if(before!==clause&&/^[\p{L}· ]{1,24}(?:[（(][^）)]{1,20}[）)])?\s*[：:]$/u.test(before))return true
    const named=clause.match(/^([\p{Script=Han}]{1,8})\s*[：:]\s*(.+)$/u)
    return !!(named&&(/^(?:[男女](?:主角?|生|人|孩)|[小老阿][\p{Script=Han}]{1,3}|主持人|顾客|店员|妈妈|爸爸|孩子)$/u.test(named[1])||script.split(named[1]).length>2)&&spokenWords(named[2]))
  })
}

const shotDetailField=new RegExp('^(?:'+narrationField.source+'|(?:【|\\*\\*)?(?:对白|台词|音效|声效|环境[声音]|现场[声音]|同期声|拟音|声音(?:设计)?|音乐|字幕|口播|运镜|景别|光影|构图|焦点|SFX)(?:\\*\\*)?\\s*[（(:：】])','iu')
const cutBoundary=new RegExp(quotedText.source+'|([。；;！!？?，,]\\s*)(?=(?:镜头|画面)?(?:硬切|切至|切到))','gu')
const newView=/^(?:(?:镜头|画面)?(?:切至|切到|硬切)|转切|画面[：:]|\d+(?:\.\d+)?\s*(?:[-–—~～]|至|到)\s*\d+(?:\.\d+)?\s*秒)/u
const shotNumberLabel=/^(?:(?:镜头|分镜|shot)\s*[\d零一二三四五六七八九十]+|第\s*[\d零一二三四五六七八九十]+\s*镜(?:头)?)/iu
const timeRange=/^\d+(?:\.\d+)?\s*(?:秒|s)?\s*(?:[-–—~]|至|到)\s*\d+(?:\.\d+)?\s*(?:秒|s)$/iu
const narrationLabelEnd=new RegExp(narrationField.source+'$','iu')
function shotHeading(line){
  const normalized=line.normalize('NFKC').trim()
  if(/^(?:\d{1,3}|[一二三四五六七八九十]{1,3})[.)、]$/u.test(normalized))return true
  const title=normalized.replace(/[【】\[\]()#*]/gu,' ').trim().replace(/:$/u,'').trimEnd()
  const number=shotNumberLabel.exec(title)
  const time=number?title.slice(number[0].length).replace(/^[\s|:·—-]+/u,''):title
  return !!number&&!time||timeRange.test(time)
}
export function narrationShots(section){
  const numbered=section.replace(/【((?:分镜|镜头|SHOT)\s*[零一二三四五六七八九十\d]+)】/giu,'\n$1：')
    .replace(/(^|[\n。；;！？])\s*【?第\s*([零一二三四五六七八九十\d]+)\s*镜(?:头)?(?:】|[：:])/gu,'$1\n镜头$2：')
  const {storyShots,leadIn}=storyCutContext(numbered)
  if(storyShots.length){
    const bodies=storyShots.map(shot=>shot.text)
    // Some scripts begin directly on the first picture, then label shot 2.
    // Strip introductory headings before testing the prefix for actual prose.
    const opening=leadIn.replace(/^(?:(?:[ \t]*(?:(?:片名|标题|简介|梗概|创作角度|创意角度|脚本(?:正文)?)[：:].*|#+[ \t]+.*|《[^》\n]+》)|[ \t]*)\r?\n)*/u,'').trim()
    if(storyShots[0].id>1&&opening&&!/^(?:片名|标题|简介|梗概|创作角度|创意角度|脚本(?:正文)?)[：:]/u.test(opening)&&
      (/[，,。！？!?]/u.test(opening)||/^(?:画面|开场)[：:]/u.test(opening)||narrationFields(opening).length)){
      return [...narrationShots(opening),...bodies]
    }
    return bodies
  }
  // Natural prose can separate pictures with a blank line, or alternate a
  // picture and its audio lines. Keep a technical/audio-only row with its shot.
  const shots=[]
  let previousAudio=false,previousHeading=false,previousLabel=false,paragraph=false
  const separated=section.replace(cutBoundary,(match,delimiter)=>delimiter?match+'\n':match)
  for(const raw of separated.split(/\r?\n/u)){
    const line=raw.trim()
    if(!line){paragraph=true;continue}
    const heading=shotHeading(line)
    const audioRow=shotDetailField.test(line)||(previousLabel&&quotedStart.test(line))
    if(!shots.length||!previousHeading&&!audioRow&&(heading||paragraph||previousAudio||newView.test(line)))shots.push(line)
    else shots[shots.length-1]+='\n'+line
    paragraph=false
    previousAudio=audioRow
    previousHeading=heading
    previousLabel=narrationLabelEnd.test(line)
  }
  return shots.length?shots:['']
}

export function checkStoryNarration(input,brief,{highEnd=true}={}){
  const sections=Array.isArray(input)?input:[input]
  const script=sections.join('\n\n')
  const preference=premiumNarrationPreference(brief)
  // Ordinary dramas can already have their own spoken scenes and voice
  // arrangement. Apply only the new default to ordinary, silent stories.
  if(!highEnd&&(preference!=='auto'||storyHasCharacterSpeech(script)))return
  if(preference==='auto'){
    const {singleTake}=storyCutContext(script,brief)
    const shots=singleTake?[{text:script,section:0}]:sections.flatMap((text,section)=>narrationShots(text).map(text=>({text,section})))
    const slots=storyNarrationSlots(brief,shots.length)
    if(!slots)return
    const missing=[],unexpected=[]
    shots.forEach(({text},i)=>{
      const hasLine=storyNarrationCues(text).length>0
      if(slots[i]&&!hasLine)missing.push(i)
      if(!slots[i]&&hasLine)unexpected.push(i)
    })
    const describe=indices=>indices.map(i=>'第 '+(i+1)+' 镜').join('、')
    if(missing.length||unexpected.length){
      const edit=missing.length?'请在'+describe(missing)+'的画面后各另起一行，用「旁白：」补写一句与该镜画面和时长相配、可朗读的画外旁白。':''
      const silence=unexpected.length?'用户指定'+describe(unexpected)+'留白，删除这些镜头的朗读。':''
      const error=new Error(edit+silence+'保留其他镜头的旁白、原画面与音效。')
      error.storySection=shots[(missing[0]??unexpected[0])].section
      throw error
    }
    return
  }
  const cues=storyNarrationCues(script)
  if(preference==='none'){
    if(cues.length)throw new Error('用户要求全片无旁白。只删除朗读，保留画面、实际音效和包装文字。')
    return
  }
  const minimum=premiumNarrationMinimum(brief,preference)
  if(minimum>0&&!cues.length){
    throw new Error('这份方案缺少可朗读的画外旁白。保留原有画面与音效，按本案产品和卖点创作'+(minimum===1?'一句':minimum+'句')+'简短原句，在指定或最合适的画面后另起一行以「旁白：」写出实际台词。')
  }
  const {position,maxLines}=premiumNarrationConstraints(brief)
  const required=minimum===maxLines
  if(cues.length>maxLines||cues.length<minimum){
    throw new Error('按用户的创意调整这份方案：全片'+(required?'需要':'最多')+' '+maxLines+' 句画外旁白。只调整朗读，保留画面和动作音效。')
  }
  if(!position||!cues.length)return
  const shots=sections.flatMap(narrationShots)
  if(shots.length<2)return
  const counts=shots.map(s=>storyNarrationCues(s).length)
  const positions=position==='both'?[0,counts.length-1]:[position==='opening'?0:counts.length-1]
  if(counts.some((count,index)=>count&&!positions.includes(index))||required&&positions.some(i=>!counts[i])){
    throw new Error('请按用户指定的段落安排旁白，保留其他段落的画面与音效。'+premiumNarrationRule(brief))
  }
}

export function storyInstructions(highEnd=false,brief='',storyNumber){
  const single=storyNumber!==undefined
  const schema=highEnd
    ? {title:'片名',angle:'一句话写明本方案的具体创作手法',summary:'一句话概括观众能看到什么',script:'以「镜头1：」开头、按实际镜头顺序编号的可拍摄脚本正文'}
    : {category:'大类名称',subtype:'小类编号',hook:'钩子名称',title:'片名',angle:'一句话写明本方案的具体创作手法',summary:'一句话故事',beats:[{step:'该小类的环节原名',text:'可直接拍摄的脚本正文'}]}
  const formatRules=highEnd ? [
    (single?'本案归入「'+highEndCategory+'」。':'三个方案均归入「'+highEndCategory+'」。按以下固定顺序写三份可独立投放的广告。')+'自主决定创意、开场、段落和结尾，标题、创作角度、简介和脚本都须落实本案的拍法。',
    ...premiumTreatments.flatMap((mode,index)=>!single||storyNumber===index+1?['方案 '+(index+1)+'：'+premiumTreatmentRule(mode)]:[]),
    highEndPlanningRule,
  ] : [
    '动笔前，为每个方案各选一个广告大类、该类下的一个正式小类，以及一种开场钩子。用户明确指定的风格或小类优先。三个方案允许同属一个大类，通过人物视角、场景、冲突或产品揭示方式做出明显区别。',
    ...categories.flatMap(({name, fit, codes}) => [
      name + '｜适合' + fit,
      ...codes.map(code => code + ' ' + formats[code][0] + '｜' + formats[code][1]),
    ]),
    '可选钩子（每个方案只选一种）：',
    ...Object.entries(hooks).map(([name, sequence]) => name + '｜' + sequence),
    '小类决定剧情的先后顺序。把选中的钩子融入这些段落：第一段用可见的动作、画面或一句台词抓住观众，后续兑现它的承诺。避免叠加多种钩子或另写一条平行剧情。',
  ]
  return [
    '根据用户简报中的商品、受众和使用场景，参考已检索的同类视频标题与摘要，'+(single?'独立编写方案 '+storyNumber:'独立写三个可拍摄的'+(highEnd?'广告方案':'故事'))+'。匹配投放平台、画幅和总时长。',
    ...formatRules,
    storySceneRule,
    storyNarrationRule(brief,highEnd),
    '每份方案的脚本都按播放顺序排列。每个实际镜头从行首的「镜头1：」「镜头2：」依次编号，冒号后直接写画面，镜与镜之间空一行。每份方案从 1 开始，全篇使用连续阿拉伯数字。'+(highEnd?'':'各 beats 的 text 共用同一套连续镜号。')+'镜头数量按创意和片长决定，一镜到底只写「镜头1：」。同一镜的旁白、对白和音效归入该镜。',
    '脚本正文要写清谁或什么入画、做了什么、观众能看到什么变化。每次切到新镜头另起一段，属于同一镜头的画面、声音写在一起。旁白放在对应画面后，另起一行写「旁白：“实际文案”」。'+(highEnd?'前两案用产品细节与音效、光影的呼应衔接画面。':'有人物对白或口播时，在对应画面注明说话者和实际台词。纯产品片可以用动作、声音和光影讲故事。')+'短时长可用同一镜头连续完成相邻环节。最后一段落实产品或故事落点。',
    storyBrandRule,
    productDirection,
    '价格、成本、性能数据、成分功效、活动优惠与用户见证以简报提供的事实为准。缺少某种表达所需的依据时，选择能用画面或使用过程证明的方案。检索素材用于参考表现手法。',
    '输出 '+JSON.stringify(single?{story:{id:'story-'+storyNumber,...schema}}:{stories:[schema]})+'。'+(single?'仅返回指定的一案。':'stories 共三个方案。')+
      (highEnd?'正文省去分析过程和参考片名。':'beats 按所选小类箭头顺序逐项填写，每项一段；text 直接写正文。面向用户的文案中省去分类编号、分析过程和参考片名。'),
  ].join('\n')
}

export function storyFormat(story) {
  const clean=value=>typeof value==='string'?value.normalize('NFKC').trim():''
  const category = categories.find(item => item.name === clean(story.category))
  const subtype=clean(story.subtype).toUpperCase().replace(/\s+/g,'')
  const code=category?.codes.find(id=>{
    const [name]=formats[id]
    return [id,name,name+'('+id+')',id+'('+name+')',id+name,name+id].some(label=>label.replace(/\s+/g,'')===subtype)
  })
  if (!code) throw new Error('category 和 subtype 必须是目录中对应的大类和小类编号')
  if (!Object.hasOwn(hooks, clean(story.hook))) throw new Error('hook 只填四种钩子中的一个名称')
  return {category:category.name,subtype:code}
}

export function storySteps(format){
  return formats[format.subtype][1].split(' → ')
}

export function storySections(story) {
  const steps = storySteps(storyFormat(story))
  const beats = []
  if (Array.isArray(story.beats)) {
    for (const row of story.beats) {
      const step = typeof row?.step === 'string' ? row.step.trim().normalize('NFKC') : ''
      const text = typeof row?.text === 'string' ? row.text.trim() : ''
      if (!text) throw new Error('请为「'+step+'」填写脚本正文')
      if (beats.length && beats.at(-1).step === step) beats.at(-1).text += '\n' + text
      else beats.push({step,text})
    }
  } else if (story.beats && typeof story.beats === 'object' && Object.keys(story.beats).length === steps.length) {
    for (const step of steps) beats.push({step,text:story.beats[step]})
  }
  if (beats.length !== steps.length) throw new Error(story.subtype + ' 的 beats 必须依次包含：' + steps.join('、'))
  return Object.fromEntries(steps.map((step, i) => {
    const beat = beats[i]
    if (beat?.step !== step || typeof beat.text !== 'string' || !beat.text.trim()) {
      throw new Error(story.subtype + ' 第 ' + (i + 1) + ' 段应为「' + step + '」，并填写脚本正文')
    }
    return [step,beat.text.trim()]
  }))
}

export function formatStorySections(sections) {
  const texts=Object.values(sections)
  const labels = texts.length === 3 ? ['开场', '发展', '收束与产品落点'] : ['开场', '发展', '收束', '产品落点']
  return texts.map((text,i)=>labels[i]+'：'+text).join('\n\n')
}

export function storyScript(story){
  if(story.category!==highEndCategory)return formatStorySections(storySections(story))
  if(typeof story.script==='string'&&story.script.trim())return story.script.trim()
  // A draft from the older high-end catalogue may still have named beats.
  // Read their prose in order without imposing any stage names on the script.
  if(story.beats&&typeof story.beats==='object'){
    const lines=Array.isArray(story.beats)?story.beats.map(row=>row?.text):Object.values(story.beats)
    if(lines.length&&lines.every(line=>typeof line==='string'&&line.trim()))return lines.map(line=>line.trim()).join('\n\n')
  }
  throw new Error('请填写可拍摄的完整脚本正文')
}
