export const highEndCategory='高端创意产品展示'

// A typed photography term alone does not select an advertising category.
export function selectedTagCategory(project){
  if(project.briefPremiumTags?.some(label=>project.brief.includes(label)))return highEndCategory
}

const premiumPerformers='高端创意产品展示的三种方案中，人物只用动作、表情和视线表达，全程不说话，不安排对白、采访、对镜口播、角色内心独白或说话口型。画外旁白由独立叙述者朗读，须在对应画面写出观众实际听到的产品文案，句长适合本段时长。'
const premiumMusic='背景音乐在第四步单独制作，分镜原声中不生成背景音乐、伴奏或歌声。'
export const premiumAudioRule=premiumPerformers+'按整片节奏安排，其余镜头保留环境声与动作音效。'+premiumMusic

const narrationTerm=/(?:画外(?:旁白|音)|旁白|解说(?:词|配音)?|人声|配音)(?!字幕|字样)/u
const opening=/片头|开头|开场|开篇|首镜|首个镜头|第一(?:个)?镜|第\s*1\s*镜|\b(?:opening|beginning|start)\b/iu
const ending=/片尾|片末|结尾|收尾|收束|最后|末镜|尾镜|\b(?:ending|end|closing|final)\b/iu
const localShot=/第\s*[零一二两三四五六七八九十\d]+\s*(?:个)?(?:镜|段|秒)|镜头\s*[零一二两三四五六七八九十\d]+|前半|后半|中段|中间|其余|其[他它]镜|剩下/u
const quantities={一:1,两:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10}
const quantity=/([一两二三四五六七八九十]|\d+)\s*句/u
const placementOnly=c=>(opening.test(c)||ending.test(c))&&quantity.test(c)&&!/(?:字幕|文字|画面|文案|印|标语|写着)/u.test(c)
const optionalWording=/(?:可有可无|可选|(?:可以|可)(?:省略|没有|不(?:配|用|加|写|要|设))|(?:允许|可用)(?:零|0)句)/u
const requiresVoice=/(?:不(?:允许|可以|能|可|得|是|算)?|禁止)(?:将|把)?(?:画外音|旁白|解说词?)?(?:可选|省略|可有可无|没有|不(?:配|用|加|写|设)|(?:零|0)句)/u

function narrationInstructions(brief){
  return String(brief??'').normalize('NFKC')
    .replace(/(?:字样|文字|字幕|印着|写着|标注|印有)\s*[：:]?\s*[“「『"]([^”」』"\n]*)[”」』"]/gu,'')
    .split(/[。；;，,！!？?\n]/u).map(s=>s.trim()).filter(Boolean)
}
function narrationClause(clause){
  const term=narrationTerm.exec(clause)
  if(!term){
    if(/(?:全程|全片|整片)静音|^静音$|纯画面|(?:只(?:要|有|用|留|保留)|仅(?:用|有|保留)?|纯)(?:现场声|自然声|环境[音声]|动作音效|背景音乐|音乐|画面和音效|配乐|音效|拟音|声音效果)/u.test(clause)&&!localShot.test(clause)&&!opening.test(clause)&&!ending.test(clause))return 'none'
    if(/\b(?:no|without|omit|skip)\s+(?:any\s+)?(?:voice[ -]?over|narration)\b|\b(?:seslendirme|anlat[ıi]m)\s+(?:yok|olmasın)/iu.test(clause)&&!opening.test(clause)&&!ending.test(clause))return 'none'
    if(/\b(?:minimal|sparse|little|less|occasional)\s+(?:voice[ -]?over|narration)\b|\b(?:az|seyrek)\s+seslendirme\b/iu.test(clause))return 'sparse'
    if(/\b(?:voice[ -]?over|narration)\b/iu.test(clause)&&/\bonly\b/iu.test(clause)&&(opening.test(clause)||ending.test(clause)))return 'sparse'
    return
  }
  if(requiresVoice.test(clause))return
  if(optionalWording.test(clause)&&!quantity.test(clause.replace(/(?<!\d)0\s*句/gu,'')))return
  if(/(?:不用|无需|不要|不必)(?:刻意)?(?:减少|少用|控制)|(?:不是|不要|不允许|不能|不可|不得|并非)(?:全程|全片)?(?:无|没有|零|0)|少不了|(?:不能|不可|不得)少|不少|每(?:一|个|段|条)?镜(?:头)?(?:都|各|至少)?(?:要|有|配|写)?(?:一|两|\d+)句/u.test(clause))return
  const before=clause.slice(0,term.index),after=clause.slice(term.index+term[0].length)
  if(/(?:不要|不必|不用|避免|无需|别).*(?:每|逐)\s*(?:一|个|段|条|镜)|(?:别|不要|不需要)(?:加|用|配|有)?(?:那么多|太多|过多)的?\s*$|非必要不(?:加|用|配)?\s*$/u.test(before)||
     /少(?:量|点|一点|一些|许|用|加|写|配|说|几句|来|安排|给|留|一点儿)*的?\s*$/u.test(before)||
     /(?:减少|精简|偶尔|零星)(?:使用|添加|安排|配|加|用|一点|一些)?\s*$/u.test(before)||
     /^(?:控制得?|需要|要|可以|请|尽量|稍微|尽可能|能|再|用|写|加|配|用得|安排得|数量|的量|频率|字数|保持|就|得|只要|风格)*\s*(?:减少|精简|偶尔|点到为止|为辅|克制|少|[别不](?:要)?太多|不宜过多|越少越好)/u.test(after))return 'sparse'
  const negative=/(?:(?:零|(?<!\d)0)句?|无|没有|省去|取消|去掉|免去|关闭|禁止|不要|不需要|不想(?:要)?|无需|不用|不(?:加|用|要|做|写|设|配|念|安排|使用|需要|想听到)|别)(?:再|有|任何|出现|添加|加入|安排|加|配|写|念|用|上|使用|保留|设置|做|给)*\s*$/u.test(before)||
    /^(?:[一律全部都也]*)\s*(?:不要|取消|去掉|关闭|关掉|不用|不加|禁用|省略)/u.test(after)
  if(negative)return opening.test(clause)||ending.test(clause)||localShot.test(clause)?undefined:'none'
  if(quantity.test(clause)||/(?:仅|只|才|限).*(?:片尾|片头|开场|开头|结尾|最后|收尾)|(?:旁白|画外音|解说).*(?:只在|仅在|只留|仅限)/u.test(clause))return 'sparse'
}
export function premiumNarrationPreference(brief){
  const clauses=narrationInstructions(brief)
  let preference='auto'
  for(const clause of clauses){
    const next=narrationClause(clause)
    if(next)preference=next
    else if(placementOnly(clause)&&clauses.some(c=>narrationTerm.test(c)))preference='sparse'
  }
  return preference
}

export function premiumNarrationConstraints(brief){
  const clauses=narrationInstructions(brief).filter(c=>narrationClause(c)==='sparse'||placementOnly(c)||/^(?:全片|一共|总共|最多|至多|不超过|仅|只)(?:留|要|写|用)?\s*[一两二三四五六七八九十\d]+句(?:就好|即可|以内)?$/u.test(c))
  const atOpening=clauses.some(c=>opening.test(c)),atEnd=clauses.some(c=>ending.test(c))
  const position=atOpening&&atEnd?'both':atOpening?'opening':atEnd?'ending':null
  const count=clauses.map(c=>quantity.exec(c)?.[1]).find(Boolean)
  return {position,maxLines:Math.max(position==='both'?2:1,Number(count)||quantities[count]||1)}
}

export function premiumNarrationRequired(brief){
  if(premiumNarrationPreference(brief)!=='sparse')return false
  return narrationInstructions(brief).some(c=>(narrationClause(c)==='sparse'||placementOnly(c))&&
    quantity.test(c)&&!/最多|至多|以内|不超过|可选|可以|视情况|酌情|少几句|一两句|[一二两三四五六七八九十\d]\s*[-–~至到]\s*[一二两三四五六七八九十\d]/u.test(c))
}

export function premiumNarrationMinimum(brief,preference=premiumNarrationPreference(brief)){
  if(preference==='none')return 0
  const clauses=narrationInstructions(brief)
  if(clauses.some((c,i)=>!requiresVoice.test(c)&&optionalWording.test(c)&&(narrationTerm.test(c)||
    i>0&&narrationTerm.test(clauses[i-1])&&/^(?:也|或|或者|本次|全片)?(?:可|允许)/u.test(c))))return 0
  if(preference==='sparse'&&premiumNarrationRequired(brief))return premiumNarrationConstraints(brief).maxLines
  return 1
}

export function premiumNarrationRule(brief){
  const preference=premiumNarrationPreference(brief)
  if(preference==='none')return premiumAudioRule+' 本次简报要求全片无旁白：三个方案所有镜头都保留旁白留白，不写、不朗读任何解说词或片尾口号。画面中已有的商品字标、包装和字幕可照常展示。'
  if(preference==='sparse'){
    const {position,maxLines}=premiumNarrationConstraints(brief)
    const when={opening:'片头',ending:'片尾',both:'片头与片尾'}[position]||'最有必要的落点'
    const minimum=premiumNarrationMinimum(brief,preference)
    const count=minimum===maxLines?'写 '+maxLines+' 句':minimum?'写 '+minimum+' 至 '+maxLines+' 句':'最多写 '+maxLines+' 句'
    return premiumAudioRule+' 本次简报要求少旁白：每个完整方案'+count+'短旁白，只在'+when+'安排，其余镜头仅用现场音效。按整片分配，分镜拆分、分批生成与复核时共用此额度。'
  }
  if(!premiumNarrationMinimum(brief,preference))return premiumAudioRule+' 用户明确允许省略旁白，按创意决定是否朗读。'
  return premiumAudioRule+' 自动模式下每一份完整方案至少写一句独立画外旁白，分别结合该方案中的商品与卖点，在最合适的画面后给出可直接朗读的原句。逐镜不必配满，允许部分镜头只保留音效。'
}

// First-step defaults apply to each proposed film. A local silence cue only
// exempts its designated shots; explicit film-wide quantities retain priority.
export function storyNarrationSlots(brief,shotCount){
  const preference=premiumNarrationPreference(brief)
  if(preference!=='auto'||!premiumNarrationMinimum(brief,preference))return null
  const slots=Array(shotCount).fill(true)
  const numbered=/(?:第\s*([一两二三四五六七八九十\d]+)\s*(?:个)?(?:镜头?|段)|(?:镜头|分镜)\s*([一两二三四五六七八九十\d]+))/gu
  for(const clause of narrationInstructions(brief)){
    const positions=[]
    if(opening.test(clause))positions.push(0)
    if(ending.test(clause))positions.push(shotCount-1)
    const unnumbered=clause.replace(numbered,(_match,ordinal,number)=>{
      const value=ordinal||number
      const [tens,ones]=value.split('十')
      const n=ones===undefined?(quantities[value]??Number(value)):(quantities[tens]??1)*10+(quantities[ones]??0)
      positions.push(n-1)
      return ''
    })
    if(!positions.length)continue
    const local=unnumbered.replace(opening,'').replace(ending,'')
    if(narrationClause(local)!=='none')continue
    for(const index of positions)if(index>=0&&index<shotCount)slots[index]=false
  }
  return slots
}

export function storyNarrationRule(brief,highEnd=false){
  const preference=premiumNarrationPreference(brief)
  if(preference!=='auto'||!premiumNarrationMinimum(brief,preference)){
    if(highEnd)return premiumNarrationRule(brief)
    return '旁白遵从用户明确指定的数量、位置和留白要求，按本方案原有安排处理人物台词与音效。'
  }
  const perShot='逐份方案判断全片。如果全片没有人物说话，包括无人产品展示和人物只做动作的广告，默认每个镜头都写可直接朗读的独立画外旁白。在每镜对应的画面后用「旁白：“实际文案”」写出原句，贴合该镜画面及可用时长。用户明确要求某镜留白时，该镜只保留相应画面与音效。'
  return highEnd?premiumPerformers+perShot+premiumMusic:perShot+'全片只要有人物实际说出台词，就沿用该方案原有的对白与旁白安排。'
}

export const highEndPlanningRule='从用户简报和产品参考图中选择有依据的卖点、风格及可见视觉特征。为每个分镜写明景别、观察角度与运镜，以及观众由此看清的产品信息。具体描述入画部位、朝向和使用状态，形状、材质、颜色、结构和可见字标以原商品为准。'

export const premiumTreatments=Object.freeze(['inUse','productOnly','narrative'])

const showcaseCamera='在适合揭示产品信息的段落安排有力度的运镜或转场。可从整体快推至部件，从微距快拉到正面特写，也可保持同一景别横移或绕转，让接口、轮廓或使用状态进入视线。按商品与片长自由选择方向、起止景别和速度。落点可见商品整体、局部、侧面、部件间的位置关系或商品与周围空间的关系。写清观众在运动或转场中能看清什么，给落点留出辨认时间，其余画面可静可慢。这些拍法是示例，不指定必须从整体推到部件。全片主运镜按镜头任务去重，两个展示方案各选合适的拍法。用户明确限制运镜时优先遵从；全片限定固定机位时，各镜可以重复固定，通过构图、产品状态与切点变化组织节奏。'

export const premiumSceneRule='场景设计：优先落实用户指定的背景、场景参考图及其适用镜头。未指定简单背景时，按商品、使用情境或创意设计一个可辨认、有层次的空间。可用现实地点、搭建的实景或虚拟 CG 空间。全片至少有一个画面让观众同时看清商品和环境，在脚本与分镜实际画面写出场所或结构，以及它与商品的具体空间或视觉关系。可用遮挡、透视、材质、倒影、具有来源的光线或运动视差表现纵深；元素按品类自选。近景可让背景虚化，微距可由商品细节占满画面。仅在用户明确要求整片使用简单场景，或明确把相应简洁参考图指定为整体背景时，才允许整片采用单色、渐变、无缝棚景或无可辨环境。仅指定局部的要求只适用于该镜；笼统的棚拍效果或 CG 风格应落实为具体布景。白底商品图、风格参考、冷暖配色、无人物和模型自己的创作理由均不构成全片豁免。保留用户指定的取景尺度，可在微距中用有空间来源的倒影、遮挡或边缘交代环境。场景按整片统筹，分批写作与单镜修订只落实该镜承担的画面。'

export function premiumTreatmentRule(mode){
  switch(mode){
    case 'inUse':
      return '产品使用展示。以一项项可见的产品细节和使用效果组织镜头。按品类呈现穿戴版型、操作反馈、真实尺度或实际使用状态；人物可以露脸、全身入画或做一个简短动作，每个动作都要直接展示产品。省去人物背景、动机、遭遇及连续剧情；简报要求无人时，通过物件与环境呈现使用效果。'+showcaseCamera+premiumSceneRule
    case 'productOnly':
      return '纯产品展示动画。产品是唯一主角，全片无人出镜，包括手、身体局部、人影与倒影。用整体轮廓、结构特写、材质和可见功能之间的视觉呼应组织剪辑。需要真人操作的产品可拍其关键部件或使用结果，保持动作可信。可用实拍质感、定格或 CG，保持参考图里的款式和结构，只演示有依据的功能。'+showcaseCamera+premiumSceneRule
    case 'narrative':
      return '产品剧情广告。沿用高端广告叙事，用一个具体情境、触发事件和可见结果串起前后镜头，让产品在事件中起实际作用；角色及其连续行动按简报决定。运镜服从剧情节奏。'+premiumSceneRule
    default:
      return ''
  }
}

const highEndFormat=/(?<![a-z])t\.?v\.?c\.?(?![a-z])|电视(?:商业)?广告|(?:高端|高级感|精品级|奢侈品级|电影级|国际\s*4a(?:级|水准)?)\s*(?:的|感)?\s*(?:创意|产品|商品|品牌|商业|视觉|广告)*\s*(?:宣传|展示|广告|大片)|\b(?:premium|high[- ]end|luxury)\s+(?:(?:product|creative|brand)\s+)*(?:showcase|commercial|advert(?:isement)?|promotion)\b|\btv\s+commercial\b/gi
const excludedBefore=/(?:不要|不需要|不做|不拍|不走|不用|不想|别|避免|拒绝|排除|取消|并非|不是|不按|无需|无须|反对|不采用|不考虑|仅参考|只参考|仅借鉴|只借鉴|\b(?:no|not|avoid|without)\s+)\s*(?:(?:以|像|有|做|做成|拍|拍成|走|采用|选择|类似|任何|一条|一支|这种|这类|\ba\s+|\ban\s+|\bthe\s+)\s*)*[「“"『《]*\s*$/i
const excludedAfter=/^[」”"』》\s]*(?:风格|路线|形式|方向|广告)?\s*(?:只是参考|仅供参考|仅作参考|是反例|只是反例|不要|除外|不考虑|不采用)/u

// Common format names work for both new briefs and older drafts without a
// saved category. The research model can also quote an equivalent request.
export function isHighEndBrief(brief,source=''){
  const text=String(brief??'').normalize('NFKC')
  const quote=String(source??'').normalize('NFKC').trim()
  return text.split(/[，,。！？!?；;\n]/u).some(clause=>{
    const direct=[...clause.matchAll(highEndFormat)]
    if(direct.length)return direct.some(hit=>!excludedBefore.test(clause.slice(0,hit.index))&&!excludedAfter.test(clause.slice(hit.index+hit[0].length)))
    const i=quote?clause.indexOf(quote):-1
    return i>=0&&!excludedBefore.test(clause.slice(0,i))&&!excludedAfter.test(clause.slice(i+quote.length))
  })
}

export function projectCreativeCategory(project={}){
  const story=project.story??project.stories?.find(item=>item.id===project.selected)
  return story?.category||project.creativeCategory||(isHighEndBrief(project.brief)?highEndCategory:undefined)
}

export function isHighEndProject(project={}){
  return projectCreativeCategory(project)===highEndCategory
}
