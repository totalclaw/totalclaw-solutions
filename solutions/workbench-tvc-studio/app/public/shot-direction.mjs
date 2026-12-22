import {showsClothingChange} from './dressing-shots.mjs'
import {cutTimeline,validateShotCuts} from './shot-cuts.mjs'
import {cardNarrationNeedsRewrite} from './narration-delivery.mjs'
export {showsClothingChange} from './dressing-shots.mjs'
// The same ordered fields are used in the storyboard and the video request.
export const directionVersion=4
export function needsNarrationReview(shot){
  // 用户自己定稿的旁白不送去改写，念不完只在分镜卡上提示
  return !shot.keepNarration&&cardNarrationNeedsRewrite(shot.voiceover,shot.duration)
}
export function needsDirectionReview(shot){
  return shot.directionVersion!==directionVersion||needsNarrationReview(shot)
}
export const directionFields={
  impact:'视觉重音',performance:'表情与动作',contrast:'明暗与布光',
  composition:'画面构图',cut:'运镜与切点',detail:'质感细节',flow:'风场与流体'
}
export const coverageBrief='按整片剪辑设计取景。同一人物（含不同造型）或同一商品再次入画时，比较本镜第一眼可见的内容、前镜最后可读的画面，以及此前各镜的开场。每镜先确定新揭示的信息，再决定从哪个部位或空间关系切入，写清主体占幅、画中位置、观察方向和出画边界。在 framing 先写起幅景别，再写必要的变化；把首帧落实到第一段画面和站位，把尾帧落实到最后一段。特写直接从细节起拍并停留到观众能看清，不要先从居中全貌推近。相同主体全貌只微调正面角度、左右位置、光效或推拉仍算重复。全景体现环境尺度，局部展示触点或材质，关系镜揭示主体与环境或另一物品的联系，按故事选用。守住动作轴线、视线、运动方向、产品展示面及局部取景边界。'
export const directionBrief=`每镜交付 direction 对象，七项各写一句可在本镜时长内拍出的具体指令，落实到 visual、framing、lighting、camera 和对应的 beats。各镜随故事变化，仅执行本镜的取景要求，保留其他镜头各自的景别与动作。
impact：指定观众第一眼看什么，利用构图、前后景或动静反差，在动作顶点或产品揭示处形成视觉冲击。
performance：人物表情和动作自然连贯，写清发力、节奏和落点，用眼神、眉眼或嘴角的细微变化表现情绪。眼睛清晰入画且剧情允许时，安排随情绪与视线变化的自然眨眼，避免机械定时、频繁连眨或长时间僵视。遵循闭眼等明确表演要求；仅拍手、背影、产品或空镜时只描述画内变化。
contrast：按顶级导演级别的布光设计本镜。依据现场光源写清主光来自哪一侧、光质软硬、如何用补光或负补光塑造主体，以及轮廓如何与背景分离。拉开亮暗层次，保留高光纹理和暗部细节，连续镜头维持光向与曝光。
composition：采用顶级电影美术构图，结合画幅、视线和动作方向安排主体位置、前中后景与留白，明确视觉重心。特写和微距镜头必须设计景深，写清焦点落在哪个可见细节、清晰范围覆盖哪里、前后景如何逐层虚化；主体的关键动作和产品细节须清晰可辨。
cut：导演按角色动作与主体展示选择机位、景别、运动方向、焦点和切点。切在视线落定、动作接点或产品揭示处；克制的镜头可固定机位，用画内变化接下一镜，片尾落稳。${coverageBrief}
detail：选取本镜真正可见的一处材质或微表情，明确掠射光、焦面或反射怎样揭示其细节。
flow：判断现场的风源、风向、强弱和可见介质，如实描述环境或材质受力、流动和消散。液体遵循惯性、重力与接触面。静稳场景写明静止条件；只使用故事里已有的物质和主体。保留既定风格、台词、产品特征、景别和时长。`

// Add the new defaults to older, already authored lines without replacing their decisions.
function supplementEarlierLine(key,value){
  const cue=key==='performance'?'人物入画时表情与动作自然连贯；眼睛可见且剧情允许时，随视线和情绪自然眨眼。':
    key==='contrast'?'按顶级导演级别的布光控制主辅光比和轮廓分离，保持既定光向与曝光。':''
  return !cue||value.includes(cue)?value:value+' '+cue
}

// Existing projects can adopt the direction without rewriting their scripts
// or issuing another model request. Only cues visible in this shot drive it.
export function shotDirection(shot,dressing=showsClothingChange(shot)){
  const visual=[shot.visual,...(shot.beats||[]).map(b=>b.visual)].filter(Boolean).join('。')
  const detailShot=dressing||/特写|微距|局部/.test((shot.framing||'')+visual)
  const product=/产品|商品|膏体|瓶身|包装|口红/.test(visual)
  const hasFace=!dressing&&/眼神|眼睛|凝视|目光|嘴角|面部|脸庞|微笑|嘴唇/.test(visual)
  const still=/无风|空气静止|风平浪静|密闭/.test(visual)
  let flow='按现场气流强弱表现画内可动材质的轻微响应；缺少风源或流动介质时保持静稳。'
  if(still)flow='保持原有静稳空气，可动材质仅随主体动作产生惯性位移并自然停稳。'
  else if(/水流|流水|水面|液体|倒入|倾倒|浪花|水滴/.test(visual))flow='沿原有流向与接触面展开，受扰处先变形再衰减，流速、重力方向与前后镜一致。'
  else if(/沙丘|沙面|沙地|沙粒|扬沙|风沙|沙漠(?:地表|背景|环境)/.test(visual))flow='仅在取景包含沙面处表现贴地风，松散细沙顺风短移、在背风侧沉降；保持主体轮廓清楚。'
  else if(/发丝|发梢|裙摆|衣摆/.test(visual))flow='画内发丝或衣料从受风侧先动，末端滞后回落；风向与人物位移保持连续。'
  const fallback={
    impact:detailShot?'让焦点落在主体轮廓和动作接触点，以局部的动静反差突出揭示瞬间。':'用前后景的明暗分区引导视线，在主体动作达到峰值时收稳构图。',
    performance:hasFace?'沿原有情绪推进，先捕捉可见的眼神或唇部变化，再让身体动作跟上，落点短暂停住。':detailShot||product?'强调画内主体的启动、受力与停顿；仅局部入镜时，以局部动作传达力度和情绪。':'人物入画时用重心转移、目光和动作停顿传递情绪；空镜以原有环境变化形成节奏。',
    contrast:'沿本镜既定光向拉开强烈明暗对比，用负补光压深暗侧，让亮面和轮廓从阴影中显出；高光保留纹理，暗部保留层次。',
    composition:detailShot?'采用顶级电影美术构图，以主体动作接触点或产品纹理为焦点，控制特写景深，让关键细节处于清晰范围，前后景随距离渐次虚化。':'采用顶级电影美术构图，以主体为视觉重心，沿动作方向留白，利用现场已有的前中后景分出空间层次。',
    cut:shot.cuts?.length>1?'按每段时长与景别硬切，在共同动作或产品细节处衔接，保持动作方向与光向。':detailShot?'沿原机位保持特写，跟焦到展示细节，在动作落点或反光到位时切出或收镜。':'顺主体动作轴线安排原定机位与运镜，接住视线或动作落点，再匹配切镜或停稳收束。',
    detail:hasFace?'让焦面跟随画内表情细节，以细窄高光勾出起伏，暗侧保留自然纹理。':product?'将产品轮廓、表面纹理和高光边界留在清晰焦面，使材质变化在镜头运动中可辨。':'选取焦点所在的表面纹理，用侧光分开凸起与凹处，前后景层次清晰。',
    flow
  }
  return Object.fromEntries(Object.keys(directionFields).map(key=>{
    const value=shot.direction?.[key]?.trim()||fallback[key]
    return [key,shot.direction?.composition||dressing&&key==='performance'?value:supplementEarlierLine(key,value)]
  }))
}

const heading='本镜导演调度：'

// Preserve custom video copy outside the affected segment and fields. The
// new boundaries belong to the authorized cut plan even if the draft is old.
function updateDraftCuts(shot,cuts){
  if(!shot.promptDraft?.text)return
  const previous=shot.cuts
  const ranges=cutTimeline(cuts)
  const sections=shot.promptDraft.text.split(/\n\s*---\s*\n/)
  const at=sections.findIndex(block=>block.trimStart().startsWith('当前分镜的分段描述：'))
  if(at<0)return
  let i=-1
  sections[at]=sections[at].split('\n').map(line=>{
    if(/^\s*\d+(?:\.\d+)?\s*[–—~-]\s*\d+(?:\.\d+)?\s*秒\s*$/.test(line)){
      i++
      return ranges[i]?ranges[i].start+'–'+ranges[i].end+' 秒':line
    }
    const match=/^(画面|景别|运镜)[：:]/.exec(line)
    if(!match||!cuts[i])return line
    const key={画面:'visual',景别:'framing',运镜:'camera'}[match[1]]
    return previous[i]?.[key]!==cuts[i][key]?match[1]+'：'+cuts[i][key]:line
  }).join('\n')
  shot.promptDraft={...shot.promptDraft,text:sections.join('\n\n---\n\n')}
}

export function updateStoryboardShot(shot,fields,direction,editedCuts){
  const previous=shotDirection(shot)
  const cuts=editedCuts&&validateShotCuts(editedCuts,fields.duration)
  const cutsChanged=cuts?.some((cut,i)=>['duration','visual','framing','camera'].some(key=>cut[key]!==shot.cuts?.[i]?.[key]))
  if(cutsChanged){
    fields={...fields}
    for(const key of ['visual','framing','camera']){
      if(cuts.some((cut,i)=>cut[key]!==shot.cuts[i][key]))fields[key]=cuts.map(c=>c[key]).join('；')
    }
    updateDraftCuts(shot,cuts)
  }
  const changed=key=>fields[key]!==shot[key]
  const directionChanged=key=>direction[key]!==previous[key]
  if(!cutsChanged&&!Object.keys(fields).some(changed)&&!Object.keys(directionFields).some(directionChanged))return false
  if(changed('voiceover'))shot.keepNarration=true
  const oldBeats=shot.beats
  const visualChanged=changed('visual')
  const cameraChanged=changed('camera')||directionChanged('cut')
  if(visualChanged){
    // The old timed actions and wearable transitions belong to the previous scene.
    delete shot.beats
    delete shot.wardrobeChanges
  }else if(shot.beats){
    for(const beat of shot.beats){
      if(cameraChanged)delete beat.camera
      if(changed('framing'))delete beat.framing
      if(changed('sound'))delete beat.sound
    }
  }
  if(visualChanged||cameraChanged||changed('framing'))delete shot.edit
  const nextDirection={...direction}
  if(visualChanged){
    const fallback=shotDirection({...shot,...fields,direction:undefined,promptDraft:undefined})
    for(const key of Object.keys(directionFields))if(!directionChanged(key))nextDirection[key]=fallback[key]
  }
  for(const [field,key] of [['camera','cut'],['lighting','contrast'],['framing','composition']]){
    if((visualChanged||changed(field))&&!directionChanged(key))nextDirection[key]=fields[field]
  }
  if(cutsChanged){
    if(cuts.length>1)shot.beats=cuts.map(({visual,framing,camera},i)=>{
      const continuity=shot.cuts[i].visual===visual?oldBeats?.[i]:undefined
      return {...continuity,visual,framing,camera}
    })
    shot.cuts=cuts
  }
  Object.assign(shot,fields,{direction:nextDirection,directionVersion})
  return true
}
// Apply a completed camera plan to older timed beats without sending the same
// approved direction to the model again. Keep uninterrupted moves continuous.
export function alignShotDirection(shot,direction){
  const beats=shot.beats?.length?shot.beats:[{visual:shot.visual}]
  if(shot.cuts?.length>1)return {direction,directionVersion,visual:shot.visual,framing:shot.framing,camera:shot.camera,
    lighting:direction.contrast,cuts:shot.cuts,beats:shot.cuts.map((cut,i)=>({...beats[i],visual:cut.visual,camera:cut.camera,framing:cut.framing}))}
  const moves=direction.cut.split(/(?<=[，,。；;])\s*(?=随后|继而|最后|再|在.+?时|[^，。；]{1,14}后切)/u)
  return {
    direction,directionVersion,visual:shot.visual,framing:shot.framing,
    camera:direction.cut,lighting:direction.contrast,
    beats:beats.map((beat,i)=>({...beat,camera:moves.length===beats.length?moves[i].replace(/[，,；;]$/,'。'):
      i===0?direction.cut:'延续本镜既定机位和运动轴线，按上述切点收束。'}))
  }
}

const divider='\n\n---\n\n'
export function withShotDirection(text,shot){
  const direction=shotDirection(shot),sections=text.split(/\n\s*---\s*\n/)
  const at=sections.findIndex(section=>section.trimStart().startsWith(heading))
  const existing=at<0?'':sections[at]
  const fields=Object.entries(directionFields)
  if(at<0){
    const before=sections.findIndex(section=>/^(输出约束|本镜出镜与用图)[：:]/.test(section.trimStart()))
    const lines=fields.map(([key,label])=>label+'：'+direction[key]).join('\n')
    sections.splice(before<0?sections.length:before,0,heading+'\n'+lines)
  }else{
    const lines=existing.trimEnd().split('\n')
    const hasValue=label=>lines.some(line=>line.startsWith(label+'：')&&line.slice(label.length+1).trim())
    if(fields.every(([,label])=>hasValue(label)))return text
    const earlier=!hasValue(directionFields.composition)
    for(const [i,[key,label]] of fields.entries()){
      const prefix=label+'：',index=lines.findIndex(line=>line.startsWith(prefix))
      if(index>=0){
        const original=lines[index].slice(prefix.length)
        if(!original.trim())lines[index]=prefix+direction[key]
        else if(earlier)lines[index]=prefix+supplementEarlierLine(key,original)
      }else{
        const later=fields.slice(i+1).map(([,name])=>name+'：')
        const next=lines.findIndex(line=>later.some(prefix=>line.startsWith(prefix)))
        lines.splice(next<0?lines.length:next,0,prefix+direction[key])
      }
    }
    sections[at]=lines.join('\n')
  }
  return sections.join(divider)
}
