export const stillPromptRule = 'stillPrompt 用一段可直接用于单帧生图的中文摄影描述。开头写项目实际画幅和适合本片主题、品类的摄影风格；高端产品片写国际4A级高端商业摄影与电影质感。选本镜切入时的一个瞬间，依次交代地点与环境、景别、主体可见部位的状态和位置、焦点、前后景与景深、光向和色彩、可见材质细节。根据画内内容取舍，不为填满格式编造人物、布景、标识或道具。只写这一幅画上看得见的内容，不罗列字段，不写角色职责、创作指令、参考图编号、时间码、运镜轨迹、连续动作、转场、对白、音效或画外解释。'

const movingCamera = /运镜|快进快出|(?:快|急)推(?:快|急)拉|甩镜|甩摇|匹配剪辑|推镜|拉镜|摇镜|移镜|跟拍|推轨|跟焦|移焦|拉焦|变焦|切镜|切至|切出|切入|转场|淡入|淡出|(?:镜头|机位|摄影机|摄像机)(?:由|从|随|朝|向|快速|急速|高速|迅速|猛然|急|缓缓|缓慢|慢慢|逐渐|持续|开始|平稳|匀速|水平|垂直)*(?:推|拉|滑|摇|跟|移动|移向|后退|前进|横移|升起|降下|下沉|环绕|跟随|旋转)|镜头(?:由|从)[^，。；]{1,24}(?:移至|转向|推向|拉至|推至|拉远|推近|过渡到)|(?:缓缓|匀速|快速|缓慢|平稳)(?:推进|推近|拉远|横移|后拉)|(?:焦点|对焦)(?:从|由)[^，。；]{1,20}(?:移至|移向|转到|转向|切换到)/u
const videoLanguage = /(?:音乐|音效|声音|配音|旁白|台词|对白|配乐|时长)\s*[：:]|背景音乐|响起|伴随着?[^。；，]{0,12}(?:声音|音乐)|随后|紧接着|这一镜接|上一镜|下一镜|\d+(?:[.．]\d+)?\s*[-–—至~]\s*\d+(?:[.．]\d+)?\s*秒|\d+(?:\.\d+)?\s*秒后|(?:第\s*)?\d+\s*号镜头/u
const instruction = /你(?:现在)?是(?:一位)?|你的任务|请(?:生成|绘制|输出)|资产图锚定|输出约束|画面品牌规范|导演调度|镜头标号|镜号|\{\{|参考图\s*[一二三四五六七八九十\d]|图\s*\d+\s*[：:]|画面描述\s*[：:]|stillPrompt\s*[：:]|\bSHOT\s*\d+\b/iu

export function readStillPrompt(raw,ratio){
  if(typeof raw!=='string'||!raw.trim())throw new Error('请填写 stillPrompt 的单帧可见画面')
  const text=raw.replaceAll('**','').trim().replace(/\s*[\r\n]+\s*/gu,' ')
  if(text.length>1600||!/[\p{Script=Han}]/u.test(text))throw new Error('请用一段精炼的中文描述本镜静帧，填写切入时看得见的主体、位置和光线，限 1600 字。')
  const conflict=movingCamera.exec(text)??videoLanguage.exec(text)??instruction.exec(text)
  if(conflict){
    const chunks=text.match(/[^，,。！？；;]+[，,。！？；;]*/gu)??[]
    const clean=chunks.filter(part=>![movingCamera,videoLanguage,instruction].some(pattern=>pattern.test(part))).join('').replace(/[，,；;]+$/u,'。').trim()
    // Offer the exact remaining prose only when it passes the same still-frame checks.
    let replacement
    // Camera labels or a style header alone cannot replace the lost subject.
    const styleOnly=/^(?:[\p{P}\d\s]|国际|4A|级|高端|商业|广告|产品|服装|摄影|写实|风格|电影|质感|高清|画质|[248]K|横幅|竖幅|画幅|特写|近景|中景|远景|全景|微距|低角度|与|和)+$/iu
    if(clean&&clean!==text&&!styleOnly.test(clean)){
      try{replacement=readStillPrompt(clean,ratio)}catch{/* The original has no standalone visual description. */}
    }
    const action=replacement?'去掉含「'+conflict[0]+'」等画外指令的部分，本段可改为「'+replacement+'」。':
      '删除「'+conflict[0]+'」所在的运镜、声音或时序指令，按本镜切入首帧补写“可见主体＋当下状态或位置”。'
    const error=new Error('stillPrompt 只描述一张静帧。'+action)
    if(replacement)error.reviewFix={from:raw,to:replacement,reason:'静帧只保留经核对的可见画面'}
    throw error
  }
  // The writer supplies the visual prose. Set the one technical frame size from
  // the project, even when a model copies the aspect ratio of an uploaded photo.
  const dimensions=/^(?:(?:画面比例|画幅比例|宽高比|画幅|画面)\s*[为是：:]?\s*)?\d{1,2}\s*[:：]\s*\d{1,2}/u
  const orientation=/^(?:[横竖直](?:版|幅|屏)|[横竖](?:向|式)(?=画幅|构图|画面)|方形(?:画幅|构图|画面))/u
  const framing=/^(?:的?画幅|构图|画面)/u
  let body=text,hasOrientation=false
  while(body){
    const direction=body.match(orientation)
    const token=direction||body.match(dimensions)
    if(!token)break
    if(direction)hasOrientation=true
    body=body.slice(token[0].length).trimStart().replace(framing,'').replace(/^[\s，,。;；：:（）()]+/u,'').replace(/^的(?=[横竖](?:版|幅|屏))/u,'')
  }
  if(!/[\p{Script=Han}]/u.test(body))throw new Error('请补写本镜具体可见的主体和场景')
  if(!ratio)return text
  const [width,height]=ratio.split(':').map(Number)
  const display=hasOrientation?(width===height?'方形画幅':width>height?'横幅':'竖幅'):'画幅'
  return ratio+display+'，'+body
}
