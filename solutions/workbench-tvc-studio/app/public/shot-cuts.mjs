// A card is a provider clip. A cut describes one uninterrupted view within it.
export function validateShotCuts(cuts,duration){
  if(!Array.isArray(cuts)||!cuts.length||cuts.length>3)throw Error('一张生成卡可包含 1–3 个镜头。')
  const usedIds=new Set()
  const result=cuts.map(cut=>{
    if(!Number.isInteger(cut?.duration)||cut.duration<1)throw Error('卡内每个镜头的时长须为正整数秒。')
    const ids=cut.storyShotIds??[]
    if(!Array.isArray(ids)||ids.some(id=>!Number.isSafeInteger(id)||id<1))throw Error('故事镜头编号须为正整数。')
    for(const id of ids){
      if(usedIds.has(id))throw Error('卡内故事镜头编号重复。')
      usedIds.add(id)
    }
    const {visual,framing,camera}=cut
    if([visual,framing,camera].some(value=>typeof value!=='string'||!value.trim()))throw Error('请填写卡内每个镜头的画面、景别和运镜。')
    return {duration:cut.duration,storyShotIds:[...ids],visual:visual.trim(),framing:framing.trim(),camera:camera.trim()}
  })
  if(result.reduce((sum,cut)=>sum+cut.duration,0)!==duration)throw Error('卡内镜头时长合计须等于生成卡时长。')
  return result
}

export function cutTimeline(cuts){
  let end=0
  return cuts.map(cut=>{
    const start=end
    end+=cut.duration
    return {...cut,start,end}
  })
}

// Only the current card's actual picture and framing establish what is visible.
// Old lettering claims, recap text and the appended brand policy are not camera edits.
function pictureGeometry(text=''){
  return text.split(/[，,。；;]/u).filter(clause=>!/字标|字样|徽标|标识|商标|印字|logo|wordmark/iu.test(clause)).join('，').replace(/，+$/u,'').trim()
}

export function shotWithPromptFraming(shot,text=shot.review?.prompt??shot.promptDraft?.text){
  if(!text)return shot
  const sections=text.split(/\n\s*---\s*\n/u)
  const block=sections.find(section=>/^\s*当前分镜的分段描述[：:]/u.test(section))||
    sections.find(section=>/^\s*0\s*[–—~～-]\s*\d/u.test(section))
  if(!block)return shot
  const ranges=[...block.matchAll(/^[^\S\n]*(\d+(?:\.\d+)?)\s*[–—~～-]\s*(\d+(?:\.\d+)?)[^\S\n]*(?:秒|s)[^\S\n]*$/gimu)]
  const multi=shot.cuts?.length>1
  const frames=multi?shot.cuts:shot.beats?.length?shot.beats:[shot]
  if(!ranges.length||ranges.length!==frames.length||Number(ranges[0][1])!==0||Number(ranges.at(-1)[2])!==shot.duration)return shot
  const planned=multi?cutTimeline(frames):null
  if(ranges.some((match,i)=>Number(match[2])<=Number(match[1])||i&&Number(match[1])!==Number(ranges[i-1][2])||
    planned&&(Number(match[1])!==planned[i].start||Number(match[2])!==planned[i].end)))return shot
  const edited=frames.map((frame,i)=>{
    const part=block.slice(ranges[i].index,ranges[i+1]?.index)
    const visual=pictureGeometry(part.match(/^\s*画面[：:]([^\n]+)/mu)?.[1])
    const framing=part.match(/^\s*景别[：:]([^\n]+)/mu)?.[1]?.trim()
    const changedPicture=visual&&visual!==pictureGeometry(frame.visual)
    const changedCrop=framing&&framing!==(frame.framing||(!i&&shot.framing))
    if(!changedPicture&&!changedCrop)return frame
    const geometry=changedCrop?framing:visual
    const rear=/背面|后背|背影|背对镜头|rear view|back view/iu.test(geometry)
    const front=/正面|前胸|胸前|[左右]胸|面向镜头|front view/iu.test(geometry)
    const view=front!==rear?(rear?'背面':'正面'):undefined
    return {...frame,visual:visual||frame.visual,framing:framing||frame.framing,view}
  })
  if(edited.every((frame,i)=>frame===frames[i]))return shot
  const coverage={...(shot.review?.coverage||shot.coverage)}
  const updated=multi?{...shot,cuts:edited}:{...shot,beats:edited}
  for(const [side,i] of [['opening',0],['closing',frames.length-1]]){
    if(edited[i]!==frames[i]){
      const {visual,framing,view}=edited[i]
      coverage[side]={visual,framing,...(view?{view}:{})}
      updated[side]=coverage[side]
    }
  }
  updated.coverage=coverage
  if(shot.review)updated.review={...shot.review,coverage}
  return updated
}

// Pass only this cut's visual evidence to close-up and wardrobe rules.
export function cutShot(shot,cut,index){
  const beat={...shot.beats?.[index],visual:cut.visual,framing:cut.framing,camera:cut.camera}
  return {id:shot.id,visual:cut.visual,framing:cut.framing,camera:cut.camera,duration:cut.duration,
    lighting:shot.lighting,beats:[beat]}
}
