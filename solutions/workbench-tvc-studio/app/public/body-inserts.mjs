export const bodyInsertRule='逐人通读全片分镜。任何一镜露脸或展示可辨识的整体形象，就为该人物建立角色资产；其他镜头只拍此人的头、手、脚、唇、手臂、腿等部位时，沿用同一角色在当时造型的图。若这个人全片始终只露无法辨认身份的局部，直接在对应视频分镜描述部位和动作。皮肤与身体局部均不单独建角色图或道具图。第一步用户指定的展示商品单独建道具图，即使只有局部试用也须绑定商品；模型补写的人物衣着配饰只纳入造型描述。'

const anatomy='手臂|上臂|前臂|胳膊|肘部|手肘|手腕|腕部|手指|拇指|食指|中指|掌心|手掌|手背|指尖|指腹|指甲|手部|手|脚踝|脚趾|脚背|脚掌|足部|脚部|脚|小腿|大腿|膝盖|膝部|腿部|腿|眼睛|眼部|眼眸|瞳孔|眼角|睫毛|眉毛|鼻子|面部|侧脸|脸颊|脸部|脸|嘴唇|双唇|唇部|唇瓣|唇|嘴部|嘴|耳朵|耳垂|腰部|腰|颈部|脖颈|肩部|肩膀|锁骨|背部|背影|头部|头发|头|发丝|肌肤|皮肤|眼'
export const bodyPart=new RegExp('^(?:左|右|双|单|上|下)?(?:'+anatomy+')$','u')
const cleanLabel=text=>String(text??'').normalize('NFKC').replace(/(?:超大|大|局部)?特写(?:镜头)?|近景|局部|[\s【】]/gu,'')
const partLabel=new RegExp('^(?:一只|一双|一根|一张)?(?:[男女]性?|人物|模特|人体)?(?:的)?((?:左|右|双|单|上|下)?(?:'+anatomy+'))$','u')
export function bodyPartOf(name,type){
  const [main,variant]=cleanLabel(name).split(/[·()]/u)
  if(/仿真|假肢|义肢|假人|人偶|玩偶|机械|仿生|模型|硅胶/u.test(main))return ''
  const part=partLabel.exec(main.split('的').at(-1).replace(/^裸(?:露的)?/u,''))?.[1]
  if(!part&&(type==='character'||/^(?:男主|女主|主角|人物|角色|模特|路人|手模|演员|女孩|男孩)$/u.test(main)))return partLabel.exec(variant||'')?.[1]||''
  return part?(partLabel.exec(variant||'')?.[1]||part):''
}

// Look only at what is on camera. A product name such as 手表, or an instruction
// to keep hands off screen, is insufficient evidence of a performer.
function visibleClauses(shot){
  const views=shot.cuts?.flatMap((cut,i)=>[cut.visual,cut.framing,shot.beats?.[i]?.blocking])??
    (shot.beats||[]).flatMap(beat=>[beat.visual,beat.blocking])
  return [shot.visual,shot.framing,...views].filter(Boolean).join('。').split(/[，,。；;！!？?\n]/u)
    .map(line=>line.replace(/(?:始终)?(?:未|没有|不)(?:露出|露脸|展示|见|出现|拍到|露)?(?:过)?(?:人物)?(?:正脸|侧脸|全脸|脸部|脸|面孔|全身|整体)|(?:全身|正脸|脸部|面孔|整个人)(?:始终)?(?:在画外|未出现|不可见|不入[画镜])/gu,''))
    .filter(line=>!/(?:无人|无手|禁止|避免|不(?:出现|入画|出镜|露出)|仅在画外)/u.test(line))
}
const visiblePart=/(?:手部|手指|指尖|指腹|拇指|食指|掌心|手腕|手背|手臂|胳膊|前臂|手掌|(?:一只|一双|[左右双])手(?!套|表|环|链|镯|机|袋|提|柄|动)|手(?:从|伸|入画|握|拿起|托起|捏住|按下|旋动)|嘴唇|双唇|唇部|上唇|下唇|贴唇|唇面|唇瓣|脚踝|足部|脚背|脚部|脚(?:伸入|滑入|穿入|伸进|穿进)|脚尖|脚跟|脚趾|小腿|大腿|腿部|膝盖|耳垂|耳部|颈部|肩部|腰部|锁骨|头部|脸颊|眼部|眼睛|睫毛|肌肤|皮肤)/u
const visiblePerson=/全身(?!镜|图案|印花|护理|乳液)|整张脸|全脸|正脸|侧脸|露脸|露出脸|露面|面容|面孔|五官|面部(?:轮廓|清晰|特写)|脸部(?:轮廓|清晰|特写)|整个人|人物整体|两人对视|(?:模特|人物|角色|少女|姑娘|[她他])(?:走进|走到|站在|转身|面向|出场)|身穿.{0,12}(?:走|站|转身)|半身(?:入镜|出镜|入画|中景)/u
export function mentionsBodyInText(text){return visiblePart.test(text)||visiblePerson.test(text)}
export function shotShowsPerson(shot){return visibleClauses(shot).some(line=>visiblePerson.test(line))}
const anonymous=/匿名|身份(?:不明|未知|无法辨认)|不知是谁|陌生(?:人|女子|男子|的手)|画外(?:另一个人|另一人)|路人的(?:手|脚)|另一(?:位|个)(?:未露面|未露脸|未具名)/u
export function isAnonymousBodyShot(shot){return visibleClauses(shot).some(line=>anonymous.test(line))}
function onlyBodyInsert(shot){
  const clauses=visibleClauses(shot)
  return clauses.some(line=>visiblePart.test(line))&&!clauses.some(line=>visiblePerson.test(line))
}

const insertCue='未辨明身份的身体局部随视频动作直接生成，只呈现分镜指定的部位、动作和接触位置。'
export function bodyInsertCue(shot,refs){
  if(!isAnonymousBodyShot(shot)&&(refs.some(a=>a.type==='character')||!onlyBodyInsert(shot)))return ''
  if(!visibleClauses(shot).some(line=>visiblePart.test(line)))return ''
  return insertCue
}

export function withBodyInsertCue(text,shot,refs){
  const cue=bodyInsertCue(shot,refs)
  const old='本镜的身体局部随视频动作直接生成。保持分镜指定的取景范围、接触位置及运动方向，其余身体留在画外。'
  text=text.replaceAll(old,'')
  if(!cue)return text.replaceAll(insertCue,'').trimEnd()
  return text.includes(cue)?text:text+'\n'+cue
}

const identityOf=a=>cleanLabel(a.look?.identity||a.name).split(/[·(]/u)[0]
const array=value=>Array.isArray(value)?value:[]
const linkedIds=a=>new Set([...array(a.shotIds),...array(a.closeups).map(d=>d?.shotId)])
const protectedItem=a=>a.custom||String(a.id).startsWith('brief-')

// Resolve a part only when its owner (and, if needed, outfit) is distinguishable.
// Merely sharing a shot with the only actor in the catalogue is not attribution.
export function bodyInsertOwner(asset,shot,assets){
  const part=bodyPartOf(asset?.name,asset?.type)
  if(!part)return
  const roles=assets.filter(a=>a!==asset&&a?.type==='character'&&a.name&&!bodyPartOf(a.name,a.type))
  const label=cleanLabel(asset.name)
  const named=roles.filter(role=>label.startsWith(identityOf(role)))
  const local=roles.filter(role=>array(role.closeups).some(c=>c.shotId===shot.id&&bodyPartOf(c.part)===part))
  if(!named.length&&(anonymous.test(label)||isAnonymousBodyShot(shot)))return
  const clauses=visibleClauses(shot)
  const mentioned=roles.filter(role=>clauses.some(line=>line.includes(identityOf(role)+'的'+part)||line.includes(identityOf(role)+part)))
  const candidates=named.length?named:mentioned.length?mentioned:local
  if(candidates.length===1)return candidates[0]
  const bound=candidates.filter(role=>local.includes(role)||array(role.shotIds).includes(shot.id))
  if(bound.length===1)return bound[0]
}

// Legacy projects have no explicit identity assessment. Only discard a whole
// character row when their own appearances give positive evidence of inserts.
// Other performers and their wardrobe changes do not determine this identity.
export function videoOnlyBodyAssets(assets,shots){
  const omitted=new Set()
  const groups=new Map()
  for(const asset of assets){
    if(typeof asset?.name!=='string'||!['character','prop'].includes(asset.type))continue
    if(bodyPartOf(asset.name,asset.type)){
      if(!(asset.type==='prop'&&protectedItem(asset)))omitted.add(asset)
    }else if(asset.type==='character'){
      const id=identityOf(asset)
      if(!groups.has(id))groups.set(id,[])
      groups.get(id).push(asset)
    }
  }
  for(const [identity,roles] of groups){
    if(!identity||roles.some(protectedItem))continue
    const ids=new Set(roles.flatMap(role=>[...linkedIds(role)]))
    const appearances=shots.filter(s=>ids.has(s.id)||visibleClauses(s).some(line=>line.includes(identity)))
    if(!appearances.length)continue
    const partialOnly=appearances.every(shot=>{
      const own=visibleClauses(shot).filter(line=>line.includes(identity))
      if(onlyBodyInsert(shot)){
        // Holding a strap in one clause doesn't turn a walking character in
        // another clause into an anonymous wrist.
        return !own.some(line=>!visiblePart.test(line)&&/走进|走入|走出|走过|走向|走到|迈步|站在|站定|奔跑|起身|转身|登场|对视/u.test(line))
      }
      // A named actor may be established in one clause while someone else's
      // anonymous hand appears in another clause of the same shot.
      return own.length>0&&own.every(line=>visiblePart.test(line)&&!visiblePerson.test(line))&&isAnonymousBodyShot(shot)
    })
    if(partialOnly)for(const role of roles)omitted.add(role)
  }
  return omitted
}

export function removeSavedBodyInserts(project){
  const omitted=videoOnlyBodyAssets(project.assets,project.shots)
  if(!omitted.size)return false
  const ids=new Set([...omitted].map(a=>a.id))
  const retained=project.assets.filter(a=>!omitted.has(a))
  const affectedShots=new Set()
  for(const asset of omitted){
    for(const id of linkedIds(asset)){
      affectedShots.add(id)
      const shot=project.shots.find(s=>s.id===id)
      const owner=shot&&bodyInsertOwner(asset,shot,retained)
      if(!owner)continue
      const part=bodyPartOf(asset.name,asset.type)
      if(!owner.shotIds.includes(id))owner.shotIds.push(id)
      owner.closeups??=[]
      if(!owner.closeups.some(c=>c.shotId===id&&c.part===part))owner.closeups.push({shotId:id,part})
    }
  }
  project.assets=retained
  if(project.queuedLookImages)project.queuedLookImages=project.queuedLookImages.filter(id=>!ids.has(id))
  for(const shot of project.shots){
    if(!affectedShots.has(shot.id)&&!shot.review?.assetIds?.some(id=>ids.has(id)))continue
    delete shot.review
    shot.promptChanged=true
    if(['quoted','preparing'].includes(shot.sample?.state))delete shot.sample
  }
  return true
}
