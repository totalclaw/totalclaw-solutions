import {types} from './templates.mjs'
import {normalizeMarkLabel} from './mark-crop.mjs'
import {stripVideoDirection} from './creative-direction.mjs'
import {isHighEndProject,premiumNarrationPreference,projectCreativeCategory} from './creative-category.mjs'
import {mixedUpCut} from './cut-match.mjs'
import {cleanPremiumAudio,narrationPassages,shotNarrationPlacement,sparseNarrationSlot,speechHeading,stripPremiumCue,withShotSpeech} from './premium-audio.mjs'
export {premiumPromptNarrationMode} from './premium-audio.mjs'
import {briefPhotos,isBriefAsset,photoAssetId,referenceContext} from './brief-product.mjs'
import {assetBrandProducts} from './asset-brand.mjs'
import {brandContext,stripBrandRule} from './brand-marks.mjs'
import {shotBrandContext,shotProductMarkBasis,visibleWornProducts,withShotBrand} from './shot-brand.mjs'
import {environmentScene,projectCharacterNames,projectPropNames,propTerms} from './scene-contents.mjs'
import {addVoiceAnchors,shotSpeechLines,shotSpeechSourceSignature,shotVoices,speechEnabled,stripVoiceAnchors,narrationDisabled} from './soundtrack.mjs'
import {directionFields,shotDirection,withShotDirection} from './shot-direction.mjs'
import {cutShot,cutTimeline,shotWithPromptFraming,validateShotCuts} from './shot-cuts.mjs'
import {dressingFrame,showsClothingChange} from './dressing-shots.mjs'
import {bodyInsertCue,withBodyInsertCue} from './body-inserts.mjs'
import {appearanceReviewVersion,currentVideoAppearance,fingerprint,hasAppearanceChange,photoFingerprint,previousAssetAppearances,videoPhotoRevision} from './asset-appearance.mjs'

const usage={
  character:'角色参考图：只参考角色形象和服饰。角度、构图、姿势、表情由当前动作决定。多视图中的同一角色只出现一次，除非剧情明确要求分身。',
  scene:'场景参考图：参考空间位置、大小、形状和结构关系。只还原固定环境；忽略场景参考图中偶然入画的商品或随身物品。本镜实际展示的独立道具使用本镜绑定的道具参考图。镜头角度、构图和角色站位按分镜安排，氛围、色调、光影和元素风格按剧情取用。多视图应还原为同一处连贯空间，禁止镜像或复制场景。',
  prop:'道具参考图：参考大小、形状和结构。按本镜首帧的边界直接取景，角度、距离与画中位置由本镜决定，不复刻商品参考图的居中陈列。书、信、手机、显示器、门窗等有正反面的物品须选用符合当前视角的一面，保持与人物和场景的接触、遮挡和朝向合理。'
}
const token=i=>'{{Mixed '+(i+1)+'}}'
const referenceName=value=>String(value||'').replace(/\{\{[^{}]*\}\}|[{}\x00-\x1f\x7f\u2028\u2029]/g,' ').trim()
const shotLabel=(project,shot)=>'第 '+(project.shots.findIndex(s=>s.id===shot.id)+1)+' 镜'+(shot.title?'「'+shot.title+'」':'')
const slotLabels=refs=>refs.map((a,i)=>token(i)+(referenceName(a.name)?'（'+referenceName(a.name)+'）':'')).join('、')
const referenceMarkers=/\{\{\s*Mixed\b[^}\n]*(?:\}\}|$)/giu
function invalidReference(text,slots){
  for(const [marker] of text.matchAll(referenceMarkers)){
    const canonical=/^\{\{Mixed ([1-9]\d*)\}\}$/u.exec(marker)
    if(!canonical||Number(canonical[1])>slots.length)return marker
  }
}
export function referenceTokenFix(invalid,refs){
  if(!refs.length)return '本镜没有绑定素材，请删除「'+invalid+'」。'
  const digits=/^\{\{\s*mixed\s*(\d+)\s*\}\}$/iu.exec(invalid)
  const index=digits?Number(digits[1])-1:-1
  if(index>=0&&index<refs.length)return '请将「'+invalid+'」替换为「'+token(index)+'」，对应「'+(referenceName(refs[index].name)||'参考素材 '+(index+1))+'」。'
  return '请删除「'+invalid+'」，或按该句实际指向的素材替换为 '+slotLabels(refs)+'。'
}
const anchor=(a,i)=>{
  const name=referenceName(a.name),type=Object.hasOwn(types,a.type)?types[a.type]:'参考资产'
  return name?type+' '+name+' 的参考图是 '+token(i)+' （'+name+'的参考图）':type+' '+token(i)
}
const describe=a=>[a.name,a.description,a.details].filter(Boolean).join('，')
const lines=(...parts)=>parts.filter(Boolean).join('\n')
const anchorTitle='资产图锚定：'
// Refresh unpaid quotes created before the replacement photo's mark bindings were verified.
export const videoBindingVersion=7
const noImage='本镜头无关联参考图。'
const sectionBreak='\n\n---\n\n'
const assetRow=/^(?:角色|场景|道具|参考资产) .+ 的参考图是 \{\{Mixed (\d+)\}\}/u
const privateImageRow=/^(?:分镜构图参考 \{\{(?:Mixed|Image) \d+\}\}[：:]|\{\{(?:Mixed|Image) \d+\}\} 是 \{\{(?:Mixed|Image) \d+\}\} 商品本体上的(?:Logo|文字)细节图)/u
const oldReferenceRow=/^(?:(?:\{\{(?:Mixed|Image) \d+\}\}|图\s*\d+)[\s、，,]*)+$|^(?:图\s*\d+|\{\{(?:Mixed|Image) \d+\}\})\s*(?:是|为|对应|绑定|[：:])|^[零一二三四五六七八九十\d]+张参考图[。.]?$/u

// The saved text can predate the current asset list. A generated reference
// section is rebuilt from that list; camera notes outside it remain editable.
function promptSections(text,refs){
  const voices=new Set(),oldRows=new Map()
  let hadHeading=false
  const blocks=text.replace(/\r\n/g,'\n').split(/\n\s*---\s*\n/).map(block=>{
    let inBindings=false
    return block.split('\n').map(line=>{
      const content=line.replace(/\{\{Mixed \d+\}\}[ \t]*(?:音乐是[ \t]*\{\{Mixed \d+\}\}[ \t]*角色的音色|是[ \t]*(?:\{\{Mixed \d+\}\}[ \t]*|旁白)的音色参考)/g,voice=>{voices.add(voice);return ''}).trimEnd()
      const row=content.trim()
      if(/^资产图锚定[：:]/u.test(row)){inBindings=true;hadHeading=true;return ''}
      const asset=assetRow.exec(row)
      if(asset)oldRows.set(Number(asset[1]),row)
      if(asset||row===noImage||privateImageRow.test(row)||inBindings&&oldReferenceRow.test(row))return ''
      if(row)inBindings=false
      if(!Array.isArray(refs))return content
      // Review direction rows contain a redundant slot. If the named subject
      // has changed, keep its camera note without pointing at another image.
      return content.replace(/^(角色|场景|道具)「([^」]+)」\s*\{\{Mixed (\d+)\}\}(?=[：:])/u,(match,type,name,n)=>{
        const matches=refs.map((a,i)=>types[a.type]===type&&referenceName(a.name)===name?i:-1).filter(i=>i>=0)
        if(matches.includes(Number(n)-1))return match
        return type+'「'+name+'」'+(matches.length===1?' '+token(matches[0]):'')
      })
    }).join('\n').trim()
  }).filter(Boolean)
  return {body:blocks.join(sectionBreak),voices:[...voices],oldRows,hadHeading}
}

function withReferenceSection(parts,refs,extras=[]){
  const rows=Array.isArray(refs)?refs.map(anchor):Array.from({length:refs},(_,i)=>parts.oldRows.get(i+1)||'参考资产 '+token(i))
  rows.push(...extras)
  if(!rows.length&&!parts.hadHeading)return parts.body
  return [lines(anchorTitle,...(rows.length?rows:[noImage])),parts.body].filter(Boolean).join(sectionBreak)
}

export function videoReferences(project,shot){
  return Object.keys(types).flatMap(type=>project.assets.filter(a=>a.type===type&&a.shotIds.includes(shot.id)))
}

// Older inventories sometimes bound the source garment only to the wearer.
// Recover its image through the normal shot review so the card, still image
// and video provider all receive the same approved, ordered references.
export function missingWornProductRefs(project,shot,refs){
  if(!refs.some(a=>a.type==='character'))return []
  const bound=new Set(refs.map(a=>a.id))
  const visible=visibleWornProducts(shot,refs,project.assets)
  return project.assets.filter(a=>!bound.has(a.id)&&visible.has(a)&&(a.url||a.hasImage)&&
    (isBriefAsset(a.id)||a.custom||a.garmentReference||a.descriptionSource==='photo'))
}

const precedingShot=(project,shot)=>project.shots[project.shots.findIndex(s=>s.id===shot.id)-1]

function shotAssetSources(project,refs){
  const worn=new Set(refs.flatMap(a=>[...(a.look?.wearableIds||[]),...(a.explicitGarmentIds||[])]))
  return [...refs,...project.assets.filter(a=>worn.has(a.id)&&!refs.includes(a))]
}
export function shotAssetSignature(project,shot,refs=videoReferences(project,shot)){
  const snapshot=(s,assets)=>shotAssetSources(project,assets).map(a=>{
    const fields=[a.id,a.type,videoPhotoRevision(a),a.appearanceUpdatedAt,a.name,a.description,a.details,a.style,currentVideoAppearance(a),a.look,
      a.shotInteractions?.[s.id],a.closeups?.filter(c=>c.shotId===s.id)]
    const original=a.garmentReference?.photo||a.custom&&a.markPhoto?.image
    if(original&&original!==a.url)fields.push(photoFingerprint(a.garmentReference?.photo?a.garmentReference:a.markPhoto,original))
    return fields
  })
  const prior=precedingShot(project,shot)
  const signature=[snapshot(shot,refs),prior&&snapshot(prior,videoReferences(project,prior))]
  if(shot.cuts||prior?.cuts)signature.push(shot.cuts,prior?.cuts)
  // The review can update framing after this signature is captured. Only
  // include the underlying product evidence here, independent of the camera.
  const productMarks=shotProductMarkBasis(project,refs)
  if(productMarks.length)signature.push(productMarks)
  return fingerprint(JSON.stringify(signature))
}
export function appearanceAssetIds(project,shot,refs=videoReferences(project,shot)){
  const prior=precedingShot(project,shot)
  const sources=[...shotAssetSources(project,refs),...(prior?shotAssetSources(project,videoReferences(project,prior)):[])]
  return [...new Set(sources.filter(hasAppearanceChange).map(a=>a.id))]
}

export function withPropInteractions(text,shot,refs){
  const heading='本镜道具交互：'
  // A hand-edited line in the prompt editor is newer than the asset's saved one.
  const edited=shot.promptDraft?text.split(/\n\s*---\s*\n/).find(block=>block.trimStart().startsWith(heading))?.trim().split('\n').slice(1)||[]:[]
  const interactions=refs.flatMap(a=>a.type==='prop'&&a.shotInteractions?.[shot.id]?
    [edited.find(line=>line.startsWith(a.name+'：')&&line.slice(a.name.length+1).trim())||a.name+'：'+a.shotInteractions[shot.id]]:[])
  if(!interactions.length&&!text.includes(heading))return text
  const sections=text.split(/\n\s*---\s*\n/).filter(block=>!block.trimStart().startsWith(heading))
  if(interactions.length){
    const at=sections.findIndex(block=>block.trimStart().startsWith('当前分镜的分段描述：'))
    sections.splice(at<0?sections.length:at,0,lines(heading,...interactions))
  }
  return sections.map(block=>block.trim()).join('\n\n---\n\n')
}

function timeline(shot){
  const duration=shot.duration
  if(shot.cuts?.length>1){
    return cutTimeline(validateShotCuts(shot.cuts,duration)).map((cut,i)=>{
      const beat=shot.beats?.[i]||{}
      const crop=dressingFrame(cutShot(shot,cut,i))
      return lines(cut.start+'–'+cut.end+' 秒','剪辑：'+(i?'硬切':'切入'),'画面：'+cut.visual,'景别：'+cut.framing,
        shot.lighting&&'光影：'+shot.lighting,beat.avoid&&'禁止：'+beat.avoid,crop&&'穿戴取景边界：'+crop,
        '约束：'+(beat.constraint||'同场光向、人物穿搭、动作轴线和道具状态连续。'),
        beat.blocking&&'站位与朝向：'+beat.blocking,'运镜：'+cut.camera,(beat.sound||shot.sound)&&'音效：'+(beat.sound||shot.sound),
        beat.intent&&'动作意图：'+beat.intent)
    }).join('\n\n')
  }
  // An older shot without authored beats keeps its complete visual as a single passage.
  const beats=shot.beats?.length?shot.beats:[{visual:shot.visual||shot.title}]
  const precision=beats.length>duration?1000:1
  const boundary=i=>Math.round(i*duration*precision/beats.length)/precision
  return beats.map((beat,i)=>{
    const start=boundary(i),end=boundary(i+1)
    return lines(start+'–'+end+' 秒','画面：'+beat.visual,
      (beat.framing||i===0&&shot.framing)&&'景别：'+(beat.framing||shot.framing),shot.lighting&&'光影：'+shot.lighting,
      '禁止：'+(beat.avoid||'避免主体重复、物体穿模和无剧情依据的跳切。'),
      '约束：'+(beat.constraint||'衔接前一动作，保持物理尺寸、接触关系和运动方向连贯。'),
      '站位与朝向：'+(beat.blocking||'依据画面描述安排主体，保持空间轴线和视线方向一致。'),
      '运镜：'+(beat.camera||shot.camera||'稳定机位'),'音效：'+(beat.sound||shot.sound||'现场环境声'),
      beat.intent&&'动作意图：'+beat.intent)
  }).join('\n\n')
}

export function sourceVideoAudio(project,text,shot){
  if(!isHighEndProject(project))return text
  const allowNarration=!(premiumNarrationPreference(project.brief)==='none'&&narrationDisabled(project))&&sparseNarrationSlot(project,shot)
  return cleanPremiumAudio(stripVoiceAnchors(text),{allowNarration})
}

export function defaultVideoPrompt(project,shot,refs=videoReferences(project,shot)){
  const branding=shotBrandContext(project,shot,refs,false,shot.review?.defaultPrompt||'')
  if(shot.review?.defaultPrompt&&reviewedShot(project,shot,refs))return sourceVideoAudio(project,withShotBrand(completeVideoPrompt(stripVideoDirection(shot.review.defaultPrompt),refs),branding),shot)
  const previous=precedingShot(project,shot)
  const terms=propTerms(projectPropNames(project.assets))
  const people=projectCharacterNames(project.assets)
  const subjects=refs.map(a=>environmentScene({...a,...currentVideoAppearance(a)},terms,people))
  const of=type=>subjects.filter(a=>a.type===type)
  const styles=[...new Set(subjects.map(a=>a.style).filter(Boolean))]
  const multiCut=shot.cuts?.length>1
  const crop=!multiCut&&dressingFrame(shot)
  const anonymousCue=bodyInsertCue(shot,refs)
  const characters=of('character').map(a=>{
    const identity=a.look?.identity||a.name
    const parts=(a.closeups||[]).filter(d=>d.shotId===shot.id).map(d=>d.part)
    if(crop)return identity+'，仅引用接触点内可见的角色局部。'
    if(parts.length)return identity+'，'+parts.join('、')+'入画时沿用该角色的外观，取景范围按本镜动作。'
    return describe(a)
  })
  const worn=of('character').flatMap(a=>of('prop').filter(p=>a.look?.wearableIds?.includes(p.id))
    .map(p=>a.name+'穿戴或携带的「'+p.name+'」按该道具参考图还原，同一件物品只出现一次。'))
  const sections=[
    lines(anchorTitle,refs.length?refs.map(anchor).join('\n'):noImage),
    crop&&lines('穿戴取景边界：',crop),
    lines('出场角色：',...characters,anonymousCue,!characters.length&&!anonymousCue&&'按本镜画面描述。'),
    lines('背景场景：',of('scene').map(describe).join('\n')||'按本镜画面描述。'),
    of('prop').length&&lines('出场道具：',...of('prop').map(describe)),
    lines('参考图使用规则：',...Object.keys(types).filter(type=>of(type).length).map(type=>crop&&type==='character'?'角色参考图：只取接触点所需的局部外观，画外服饰和全身四视图的构图均不复现。':multiCut&&type==='prop'?usage.prop.replace('按本镜首帧的边界直接取景','随卡内各镜头各自的景别与机位取景'):usage[type]),...worn,!refs.length&&'根据分镜文字生成画面。'),
    lines('前一个分镜描述：',previous?lines(previous.title,previous.visual,previous.camera&&'运镜：'+previous.camera):'当前分镜为故事开篇。'),
    lines('当前分镜的分段描述：',timeline(shot),shot.voiceover&&'本镜对白／旁白：'+shot.voiceover),
    lines('输出约束：',[
      !crop&&of('character').some(a=>a.look)&&'各镜按所绑定的角色状态连续衔接。同一角色的服饰、鞋款、配饰以本镜已确认的穿搭图为准，覆盖冲突的旧文字。',
      !crop&&of('character').length&&'角色外形、身高比例及服饰与各自的设定一致。',
      of('scene').length&&'场景布局、空间尺度和光源与本镜设定一致。',
      of('prop').length&&'道具的造型、材质、正反面和相对尺寸与参考一致。',
      '保持光影连续'+(shot.lighting?'，遵循本镜设定「'+shot.lighting+'」。':'。'),
      multiCut?'每段依照各自的机位拍摄，在标明的切点直接硬切，保持同场光向、动作方向与物理比例。':'按分镜控制运镜速度，动作过渡平滑，主体与环境的物理比例准确。'
    ].filter(Boolean).map((s,i)=>(i+1)+'. '+s).join('\n'),'[视觉风格：'+(styles.join('；')||'延续本片既定美术风格')+']')
  ]
  return sourceVideoAudio(project,withShotBrand(withShotDirection(withPropInteractions(sections.filter(Boolean).join('\n\n---\n\n'),shot,refs),shot),branding),shot)
}

// The editor numbers the visible assets and then their voices. MAGI receives
// the private storyboard in the last image slot, before every voice.
export function magiVideoPrompt(prompt,refs,hasStoryboard=false,details=[],label='本镜'){
  const assetCount=Array.isArray(refs)?refs.length:refs
  const extra=details.length+Number(hasStoryboard)
  if(assetCount+extra>10)throw Object.assign(new Error('MAGI-2 每镜最多 10 张参考图（含分镜构图参考）。当前有 '+assetCount+' 张资产图、'+details.length+' 张商品细节图'+(hasStoryboard?'和 1 张分镜构图图':'')+'。请拆分本镜展示内容或减少 '+(assetCount+extra-10)+' 张引用后复核。'),{status:400})
  const directed=stripVideoDirection(prompt)
  if(!directed.trim())throw Object.assign(new Error('请输入分镜提示词。'),{status:400})
  const parts=promptSections(directed,refs)
  // The editor has no hidden-image slots. Diagnose its original token before
  // inserting storyboard/detail references and shifting all voice numbers.
  const editorImages=Array.isArray(refs)?refs:Array.from({length:assetCount},()=>({}))
  const editorSlots=[...editorImages,...parts.voices.map(line=>{
    const image=Number(/是\s*\{\{Mixed (\d+)\}\}/u.exec(line)?.[1])
    return {name:(image?referenceName(editorImages[image-1]?.name)||'角色':'旁白')+'的音色'}
  })]
  const invalid=invalidReference(parts.body,editorSlots)
  if(invalid)throw Object.assign(new Error('分镜提示词引用了不存在的资产或无效编号。'+label+'中'+referenceTokenFix(invalid,editorSlots)),{status:400})
  const afterImages=text=>text.replace(/\{\{Mixed (\d+)\}\}/g,(original,n)=>Number(n)>assetCount?token(Number(n)-1+extra):original)
  parts.body=afterImages(parts.body)
  const extras=[]
  for(const [i,detail] of details.entries()){
    const sourceType=Array.isArray(refs)&&refs[detail.sourceIndex-1]?.type
    if(!Number.isInteger(detail.sourceIndex)||detail.sourceIndex<1||detail.sourceIndex>assetCount||sourceType&&sourceType!=='prop'){
      const props=Array.isArray(refs)?refs.flatMap((asset,n)=>!asset.type||asset.type==='prop'?[token(n)+'（'+referenceName(asset.name||asset.id)+'）']:[]):[]
      throw Object.assign(new Error('商品细节图缺少对应的原商品参考图。请将第 '+(i+1)+' 张细节图'+(detail.label?'「'+detail.label+'」':'')+'关联到'+(props.length?'它所属的商品 '+props.join('、'):'本镜实际展示的道具原图，先补齐该道具引用')+'。'),{status:400})
    }
    if(!['logo','text'].includes(detail.kind))throw Object.assign(new Error('第 '+(i+1)+' 张商品细节图的 kind 须填写 logo（图形标识）或 text（文字）。'),{status:400})
    const kind=detail.kind==='logo'?'Logo':'文字'
    const label=normalizeMarkLabel(detail.label)
    if(detail.label!==undefined&&!label)throw Object.assign(new Error('商品细节图的标注无效。请将第 '+(i+1)+' 张细节图的 label 填为 1–160 个字符的单行文字，写明原图可见部位和标识，例如「瓶身正面文字」。图号由工作台另行绑定。'),{status:400})
    extras.push(token(assetCount+i)+' 是 '+token(detail.sourceIndex-1)+' 商品本体上的'+kind+'细节图'+(label?'（'+label+'）':'')+'。仅在对应部位入画时，按原图位置还原其形状、颜色、比例与方向。保留完整图形、笔画、字序及大小写。')
  }
  if(hasStoryboard){
    const framing=/^剪辑：硬切\s*$/m.test(directed)?'仅锚定本卡第一个镜头的起始画面。硬切后按对应时段的景别和机位取景。':'只参考本镜机位、裁切、光影与产品状态。'
    extras.push('分镜构图参考 '+token(assetCount+extra-1)+'：'+framing+'产品和角色外观以各自的原资产图为准。')
  }
  const result=withReferenceSection(parts,refs,[...extras,...parts.voices.map(afterImages)])
  if(result.length>15000)throw Object.assign(new Error('分镜提示词连同参考图说明须在 15000 字符以内，当前共 '+result.length+' 字符。请从本镜正文删减至少 '+(result.length-15000)+' 个字符，优先精简重复的镜头描述。'),{status:400,code:'MAGI_PROMPT_LENGTH'})
  return result
}

// Anchor order is shared by the card, editor and generation request. Custom edits
// keep asset IDs so changing a shot's links cannot silently bind the wrong image.
const generatedDressingBoundary=/^穿戴取景边界：\s*整个穿脱过程不出现全身或半身。/m
const obsoleteDressingCrop=(shot,text)=>generatedDressingBoundary.test(text||'')&&!showsClothingChange(shot)

// Remove only the previous generator's dressing instructions. An authored
// product or fabric close-up can coexist with an ordinary full-body view.
function currentDraftText(shot,text,refs){
  if(!obsoleteDressingCrop(shot,text))return text
  const legacy=shotDirection({...shot,direction:undefined},true),current=shotDirection(shot)
  const defaultLines=new Map(Object.entries(directionFields).map(([key,label])=>[label+'：'+legacy[key],label+'：'+current[key]]))
  const cast=refs.filter(a=>a.type==='character'&&shot.promptDraft?.assetIds?.includes(a.id))
  return text.split(/\n\s*---\s*\n/).map(block=>{
    const clean=block.replace(/^穿戴取景边界：\s*整个穿脱过程不出现全身或半身。[^\n]*\n?/gm,'')
    return clean.split('\n').map(line=>{
      if(line==='角色参考图：只取接触点所需的局部外观，画外服饰和全身四视图的构图均不复现。')return usage.character
      if(defaultLines.has(line))return defaultLines.get(line)
      const actor=cast.find(a=>line===(a.look?.identity||a.name)+'，仅引用接触点内可见的角色局部。')
      return actor?describe({...actor,...currentVideoAppearance(actor)}):line
    }).join('\n').trim()
  }).filter(Boolean).join('\n\n---\n\n')
}

export function currentWardrobeShot(shot,refs){
  let current=shot
  if(shot.wardrobeChanges?.length&&!showsClothingChange(shot)){
    const {wardrobeChanges,...rest}=shot
    current=rest
  }
  const draft=shot.promptDraft
  if(draft?.text){
    const text=currentDraftText(shot,draft.text,refs)
    if(text!==draft.text)current={...current,promptDraft:{...draft,text}}
  }
  return current
}

export function draftVideoPrompt(project,shot,refs=videoReferences(project,shot)){
  const draft=shot.promptDraft
  if(!draft)return defaultVideoPrompt(project,shot,refs)
  let remapped=currentDraftText(shot,stripVideoDirection(draft.text),refs).replace(/\{\{Mixed (\d+)\}\}/g,(_,n)=>{
    const index=refs.findIndex(a=>a.id===draft.assetIds[Number(n)-1])
    return index<0?'（参考图已解除关联）':token(index)
  })
  if(shot.cuts?.length>1&&!remapped.includes('当前分镜的分段描述：')){
    const editedTimeline=/^(\s*0\s*[–—~～-]\s*\d+(?:\.\d+)?\s*(?:秒|s)\s*$)/mu
    if(editedTimeline.test(remapped))remapped=remapped.replace(editedTimeline,'当前分镜的分段描述：\n$1')
    else remapped+='\n\n---\n\n当前分镜的分段描述：\n'+timeline(shot)
  }
  return sourceVideoAudio(project,withShotBrand(withShotDirection(withBodyInsertCue(withPropInteractions(completeVideoPrompt(stripBrandRule(remapped),refs),shot,refs),shot,refs),shot),shotBrandContext(project,shot,refs,false,remapped)),shot)
}

// A saved edit can contain the original timeline rows or their rendered audio
// labels. Update exact rows from the old shot and leave custom copy intact.
// The prompt editor can save the original voiceover as a single timeline field
// or as separate speaker rows. Only migrate words still matching the old card.
function consolidateSavedNarration(text,before,after){
  const old=narrationPassages(before),next=narrationPassages(after)
  if(!old.length||next.length!==1)return text
  const unwrap=words=>words.trim().replace(/^[“「『‘"']([\s\S]*)[”」』’"']$/u,'$1')
  const hasTimeline=/^\s*当前分镜的分段描述[：:]/mu.test(text)
  return text.split(/(\n[ \t]*---[ \t]*\n)/u).map(block=>{
    if(hasTimeline&&!/^\s*(?:当前分镜的分段描述|本镜配音台词)[：:]/u.test(block))return block
    const header='本镜对白／旁白：'
    const raw='\n'+header+before+'\n',padded='\n'+block+'\n'
    if(padded.includes(raw))return padded.replace(raw,()=>'\n'+header+after+'\n').slice(1,-1)
    const rows=block.split('\n'),matches=[]
    for(const [i,row] of rows.entries()){
      const content=row.trimStart().replace(/^本镜对白[／/]旁白[：:]\s*/u,'')
      const [passage]=narrationPassages(content)
      if(passage?.labelStart===0&&passage.end===content.trimEnd().length){
        const start=row.length-content.length+passage.start
        matches.push({i,prefix:row.slice(0,start),words:unwrap(passage.text)})
      }
    }
    if(matches.length!==old.length||!matches.every((m,i)=>m.words===unwrap(old[i].text)))return block
    const [first,...rest]=matches
    rows[first.i]=first.prefix+unwrap(next[0].text)
    for(const {i} of rest.reverse())rows.splice(i,1)
    return rows.join('\n')
  }).join('')
}

export function withReviewedShotAudio(text,shot,update){
  const replacements=new Map()
  function record(from,to){
    if(!from||from.includes('\n')||to.includes('\n'))return
    if(replacements.has(from)&&replacements.get(from)!==to)replacements.set(from,null)
    else replacements.set(from,to)
  }
  function row(label,before,after){
    if(typeof before!=='string'||!before||typeof after!=='string')return
    const from=label+before,to=label+after
    record(from,to)
    record(cleanPremiumAudio(from),cleanPremiumAudio(to))
  }
  if(typeof shot.voiceover==='string'&&typeof update.voiceover==='string'&&shot.voiceover!==update.voiceover){
    text=consolidateSavedNarration(text,shot.voiceover,update.voiceover)
    const before=shot.voiceover.split('\n'),after=update.voiceover.split('\n')
    // One-to-one edits can also appear as individual lines in a saved prompt.
    if(before.length===after.length)before.forEach((line,i)=>{
      if(i===0)row('本镜对白／旁白：',line,after[i])
      if(/^[^：:\n]{1,32}[：:]/u.test(line))row('',line,after[i])
    })
  }
  const sound=update.sound??shot.sound
  row('音效：',shot.sound,sound)
  if(update.beats?.length===shot.beats?.length){
    for(const [i,beat] of (shot.beats||[]).entries()){
      row('音效：',beat.sound||shot.sound,update.beats[i].sound||sound)
    }
  }
  return text.split('\n').flatMap(line=>{
    const original=line.trim(),replacement=replacements.get(original)
    if(replacement==null||original===replacement)return [line]
    return replacement?[line.replace(original,()=>replacement)]:[]
  }).join('\n')
}

export const reviewVersion=1
const requiredReviewVersion=(project,shot)=>project.shots.length>1?3:showsClothingChange(shot)?2:reviewVersion
export function cameraSubjectKey(asset){
  if(asset.type==='character')return 'character:'+String(asset.look?.identity||asset.name).trim()
  if(asset.type==='prop')return 'prop:'+asset.id
}
function needsCutFrames(project,shot,refs){
  if(project.shots.length<2)return false
  const subjects=new Set(refs.map(cameraSubjectKey).filter(Boolean))
  return project.assets.some(a=>subjects.has(cameraSubjectKey(a))&&a.shotIds.some(id=>id!==shot.id))
}

export function reviewedShot(project,shot,refs=videoReferences(project,shot)){
  if(shot.promptReviewPending)return false
  const review=shot.review
  if(review?.version!==requiredReviewVersion(project,shot)||!review.prompt||!Array.isArray(review.assetIds)||review.assetIds.length!==refs.length||!refs.every((a,i)=>a.id===review.assetIds[i]))return false
  if(missingWornProductRefs(project,shot,refs).length)return false
  if(obsoleteDressingCrop(shot,review.prompt)||obsoleteDressingCrop(shot,review.defaultPrompt))return false
  if(mixedUpCut(shot,review.prompt,refs))return false
  if(review.assetSignature&&review.assetSignature!==shotAssetSignature(project,shot,refs))return false
  if(appearanceAssetIds(project,shot,refs).length&&
    (review.appearanceReviewVersion!==appearanceReviewVersion||!review.defaultPrompt||!review.assetSignature))return false
  return Boolean(review.coverage?.opening&&review.coverage?.closing)||!needsCutFrames(project,shot,refs)
}
export function reviewedVideoText(project,shot,refs,text){
  const body=shot.review.defaultPrompt?text:withShotDirection(withBodyInsertCue(stripBrandRule(text),shot,refs),shot)
  return withShotBrand(body,shotBrandContext(project,shot,refs))
}
export function videoPrompt(project,shot,refs=videoReferences(project,shot),includeVoices=true){
  const reviewed=reviewedShot(project,shot,refs)
  const prompt=reviewed?reviewedVideoText(project,shot,refs,completeVideoPrompt(stripVideoDirection(shot.review.prompt),refs)):draftVideoPrompt(project,shot,refs)
  const speech=speechEnabled(project)?shotSpeechLines(project,shot):[]
  const voices=includeVoices&&speech.length?shotVoices(project,refs,false,shot):[]
  const premium=isHighEndProject(project)
  const cast=project.assets.filter(a=>a.type==='character').flatMap(a=>[a.name,a.look?.identity]).filter(Boolean)
  const body=withShotSpeech(stripVoiceAnchors(prompt),{speech,premium,cast,
    placement:premium&&shotNarrationPlacement(project,shot),references:voices.length>0,narratorReference:voices.some(v=>v.kind==='narration')})
  return addVoiceAnchors(body,refs,voices)
}

// Only send text and asset identifiers to the writer. Images stay with the video provider.
export function reviewInput(project){
  const shots=project.shots.map(s=>{
    // Keep the actual take's camera notes available when only its neighbour
    // is being changed, including footage made before structured coverage.
    const refs=videoReferences(project,s)
    const {id,title,visual,framing,lighting,voiceover,sound,camera,duration,beats,direction,promptDraft,wardrobeChanges}=currentWardrobeShot(s,refs)
    const affected=appearanceAssetIds(project,s,refs)
    const currentSignature=shotAssetSignature(project,s,refs)
    const currentReceipt=receipt=>!obsoleteDressingCrop(s,receipt?.prompt)&&!obsoleteDressingCrop(s,receipt?.defaultPrompt)&&(!affected.length||receipt?.appearanceReviewVersion===appearanceReviewVersion)&&
      (receipt?.assetSignature?receipt.assetSignature===currentSignature:!affected.length)
    const sampleCurrent=currentReceipt(s.sample)
    const submitted=hasLatestVideo(s)&&sampleCurrent?s.sample?.prompt:''
    const takeSection=submitted?.split('当前分镜的分段描述：').at(-1)?.split(/\n\s*---\s*\n/)[0]
    const filmedCamera=takeSection?.match(/^(?:卡内首镜机位|本镜主机位|本镜主运镜|切入首帧|画面|景别|站位与朝向|运镜)[：:][^\n]*/gm)?.slice(0,9).join('\n')
    const filmedCoverage=submitted&&s.sample.coverage
    const currentCoverage=s.review?.coverage&&currentReceipt(s.review)
    return {id,title,visual,framing,lighting,voiceover,sound,camera,duration,beats,direction,...(s.keepNarration?{keepNarration:true}:{}),...(s.cuts?{cuts:s.cuts}:{}),promptDraft:promptDraft?.text?{...promptDraft,text:stripVideoDirection(promptDraft.text)}:promptDraft,...(affected.length?{appearanceAssetIds:affected}:{}),...(s.edit?{edit:s.edit}:{}),...(currentCoverage?{coverage:s.review.coverage}:{}),...(filmedCamera?{filmedCamera}:{}),...(filmedCoverage?{filmedCoverage}:{}),...(wardrobeChanges?.length?{wardrobeChanges}:{})}
  })
  const terms=propTerms(projectPropNames(project.assets))
  const people=projectCharacterNames(project.assets)
  const photos=briefPhotos(project).filter(p=>p.kind==='product')
  const assets=project.assets.map(a=>{
    const observed=currentVideoAppearance(a)
    const current=observed?{...a,...observed}:a
    const {id,type,name,description,details,style,shotIds,url,custom,closeups,look,referenceIds,shotInteractions,featuredSources}=current
    const previousAppearance=previousAssetAppearances(a)
    // A replacement keeps its asset ID. Identify the photo actually in use
    // before stripping image bytes for the writer request.
    const upload=a.garmentReference?.photo||(a.custom&&(a.markPhoto?.image||a.url))
    const pixels=upload||a.url
    const photo=type==='prop'&&pixels&&photos.find(p=>p.url===pixels)
    const productPhotoId=photo?photoAssetId(photo):null
    // The reviewer gets no image bytes. Carry the current upload's own
    // inscription inventory, including an empty inventory for a plain replacement.
    const physical=type==='prop'&&upload?assetBrandProducts(a,project.assets,photos,project)[0]:undefined
    return {...environmentScene({type,name,description,details,style},terms,people),id,name,shotIds,hasImage:!!url,...(custom?{custom:true}:{}),...(featuredSources?.length?{featuredSources}:{}),...(shotInteractions?{shotInteractions}:{}),...(referenceIds?.length?{referenceIds}:{}),...(look?{look}:{}),
      ...(type==='prop'&&pixels&&(photo||photos.some(p=>p.url&&photoAssetId(p)===id))?{productPhotoId}:{}),
      ...(physical&&{productPhotoMarks:physical.marks,...(physical.supersededPhotoMarks?.length&&{supersededPhotoMarks:physical.supersededPhotoMarks})}),
      ...(a.descriptionSource==='photo'?{descriptionSource:'photo'}:{}),
      ...(type==='prop'&&a.wearableCategory&&a.descriptionSource!=='photo'&&!a.garmentReference?{wearableCategory:a.wearableCategory}:{}),
      ...(a.explicitGarmentIds?.length?{explicitGarmentIds:a.explicitGarmentIds}:{}),
      ...(type==='character'&&closeups?.length?{closeups:closeups.filter(d=>shotIds.includes(d.shotId))}:{}),...(previousAppearance.length?{previousAppearance}:{})}
  })
  const story=project.story??project.stories?.find(s=>s.id===project.selected)
  const category=projectCreativeCategory(project)
  return {...brandContext(project),...referenceContext(project),...(category?{creativeCategory:category}:{}),...(story?{story}:{}),shots,assets}
}

export function applyReviews(project,results,shotId,editPlan=[]){
  const selected=shotId?project.shots.filter(s=>s.id===shotId):project.shots
  const oldIds=new Map(project.shots.map(s=>[s.id,videoReferences(project,s).map(a=>a.id)]))
  const rows=Array.isArray(results)?results:[]
  const byId=new Map(rows.map(row=>[row?.id,row]))
  if(byId.size!==selected.length||rows.length!==selected.length||selected.some(shot=>!byId.has(shot.id))){
    const missing=selected.filter(shot=>rows.filter(row=>row?.id===shot.id).length!==1)
    const expected=(missing.length?missing:selected).map(shot=>shotLabel(project,shot)+'（id='+shot.id+'）').join('、')
    throw Object.assign(new Error('分镜复核结果不完整。请为'+expected+'各返回一条复核记录，删除本次复核范围外或重复的记录。'),{shotId:missing[0]?.id||shotId})
  }
  for(const shot of selected){
    const row=byId.get(shot.id)
    const label=shotLabel(project,shot)
    if(typeof row?.prompt!=='string'||!row.prompt.trim()||!Array.isArray(row.assetIds)){
      const fixes=[]
      if(typeof row?.prompt!=='string'||!row.prompt.trim())fixes.push('在 prompt 填写沿用本镜画面、运镜和已确认资产的完整提示词')
      if(!Array.isArray(row.assetIds))fixes.push('把 assetIds 填为按参考图顺序排列的资产 ID 数组，沿用当前绑定时填写 '+JSON.stringify(oldIds.get(shot.id)))
      throw Object.assign(new Error('分镜复核结果不完整。'+label+'请'+fixes.join('，并')+'。'),{shotId:shot.id})
    }
    const ordered=Object.keys(types).flatMap(type=>project.assets.filter(a=>a.type===type&&row.assetIds.includes(a.id)))
    const ids=ordered.map(a=>a.id)
    if(JSON.stringify(ids)!==JSON.stringify(row.assetIds)){
      const unknown=row.assetIds.filter(id=>!project.assets.some(a=>a.id===id))
      const detail=unknown.length?'请从 assetIds 删除项目中不存在的 '+JSON.stringify(unknown)+'。若画面需要该资产，请先在资产页关联正确的项目资产。':''
      throw Object.assign(new Error('分镜参考图与复核顺序不一致。'+label+'收到 '+JSON.stringify(row.assetIds)+'。'+detail+'本次已识别的资产应按 '+JSON.stringify(ids)+' 返回'+(ordered.length?'，对应 '+slotLabels(ordered):'')+'。'),{shotId:shot.id})
    }
  }
  for(const a of project.assets)a.shotIds=project.shots.filter(s=>byId.has(s.id)?byId.get(s.id).assetIds.includes(a.id):a.shotIds.includes(s.id)).map(s=>s.id)
  for(const s of selected){
    const row=byId.get(s.id)
    const refs=videoReferences(project,s),assetSignature=shotAssetSignature(project,s,refs)
    const prompt=stripVideoDirection(row.prompt)
    const previousSignature=s.review?.assetSignature||s.sample?.assetSignature
    const staleTake=row.defaultPrompt&&(s.sample||s.job||hasVideo(s))&&s.sample?.assetSignature!==assetSignature
    const changed=JSON.stringify(oldIds.get(s.id))!==JSON.stringify(row.assetIds)||row.corrected||
      (s.review&&stripVideoDirection(s.review.prompt||'')!==prompt)||(previousSignature&&previousSignature!==assetSignature)||staleTake
    if(changed){
      s.promptChanged=true
      if(['quoted','preparing'].includes(s.sample?.state))delete s.sample
    }
    if(row.edit)s.edit=row.edit
    const defaultPrompt=row.defaultPrompt&&stripVideoDirection(row.defaultPrompt)
    s.review={version:requiredReviewVersion(project,s),prompt,assetIds:row.assetIds,assetSignature,
      ...(row.offscreenProductIds?.length?{offscreenProductIds:row.offscreenProductIds}:{}),
      ...(row.appearanceReviewVersion===appearanceReviewVersion?{appearanceReviewVersion}:{}),
      ...(defaultPrompt?{defaultPrompt}:{}),...(row.coverage?{coverage:row.coverage}:{})}
    // Carry the approved edit forward on the next asset change. A previously
    // saved full editor draft may still describe the very first uploaded image.
    if(defaultPrompt&&s.promptDraft){
      const body=stripBrandRule(stripVoiceAnchors(prompt)).split(/\n\s*---\s*\n/).filter(block=>!/^本镜出镜与用图[：:]/.test(block.trimStart())).join('\n\n---\n\n')
      s.promptDraft={text:body,assetIds:[...row.assetIds]}
    }
    s.review.speechSourceSignature=shotSpeechSourceSignature(s)
  }
  // A legacy project may receive its whole-film plan with the first reviewed shot.
  // Carry the other moves into subsequent requests so they keep the same cut plan.
  for(const row of editPlan){
    const shot=project.shots.find(s=>s.id===row.id)
    if(shot&&!shot.edit?.move&&row.edit?.move)shot.edit=row.edit
  }
}

export async function reviewPendingShots(project,rebuild,request,save){
  if(rebuild&&!project.shots.some(s=>s.promptReviewPending)){
    for(const shot of project.shots)shot.promptReviewPending=true
  }
  const attempted=new Map()
  // Revisit an earlier shot if its assets changed while a later shot was being
  // reviewed, or if a new binding made coverage necessary. Stop on no progress.
  let shot
  while((shot=project.shots.find(s=>!reviewedShot(project,s)))){
    const refs=videoReferences(project,shot)
    const state=JSON.stringify([shotAssetSignature(project,shot,refs),appearanceAssetIds(project,shot,refs),needsCutFrames(project,shot,refs)])
    const tried=attempted.get(shot.id)||new Set()
    if(tried.has(state)){
      const worn=missingWornProductRefs(project,shot,refs)
      const fix=worn.length?'把实际入镜的 '+worn.map(a=>'「'+a.name+'」（'+a.id+'）').join('、')+' 加入 assetIds，并按当前参考图顺序重建锚定文字。'
        :needsCutFrames(project,shot,refs)&&(!shot.review?.coverage?.opening||!shot.review?.coverage?.closing)?'在 coverage.opening 和 coverage.closing 分别填写本镜首尾的实际主体、景别、方位和可见部位。'
        :appearanceAssetIds(project,shot,refs).length?'依据最新资产外观重写 defaultPrompt 和 prompt，返回本次外观复核版本 '+appearanceReviewVersion+'。'
        :'重新读取本镜的出镜资产，按最新取景返回完整 prompt、defaultPrompt 和 assetIds '+JSON.stringify(refs.map(a=>a.id))+'。'
      throw Object.assign(new Error('分镜复核结果不完整。'+shotLabel(project,shot)+'请'+fix),{shotId:shot.id})
    }
    tried.add(state)
    attempted.set(shot.id,tried)
    const {reviews,editPlan}=await request(project,shot.id)
    applyReviews(project,reviews,shot.id,editPlan)
    delete shot.promptReviewPending
    await save()
  }
}

export function completeVideoPrompt(text,refs,label='本镜'){
  const prompt=text.trim()
  if(!prompt)throw new Error('请输入分镜提示词。')
  const parts=promptSections(prompt,refs)
  const invalid=invalidReference(parts.body,refs)
  if(invalid)throw new Error('参考图编号无效。'+label+'的引用为「'+invalid+'」。'+referenceTokenFix(invalid,refs))
  return withReferenceSection(parts,refs)
}

export function saveVideoPrompt(project,shot,text){
  const refs=videoReferences(project,shot)
  const premium=isHighEndProject(project)
  const displayed=videoPrompt(project,shot,refs)
  if(text.trim()===displayed)return
  function cleanEditor(value){
    // Keep the editable spoken lines in the saved timeline. Voice nodes and
    // their positions are rebuilt from the actual speaker's current recording.
    const blocks=stripBrandRule(stripVoiceAnchors(stripVideoDirection(stripPremiumCue(value)))).split(/\n\s*---\s*\n/).filter(Boolean)
    const at=blocks.findIndex(block=>block.trimStart().startsWith(speechHeading))
    const spoken=at<0?[]:blocks.splice(at,1)[0].trim().split('\n').slice(1).filter(line=>line.trim())
    if(!speechEnabled(project)&&at<0){
      for(const s of shotSpeechLines(project,shot))spoken.push((s.kind==='narration'?'画外旁白':s.name||'角色')+'：'+s.line)
    }
    if(spoken.length){
      const rows=spoken.map(line=>'本镜对白／旁白：'+line).join('\n')
      const timeline=blocks.findIndex(block=>block.trimStart().startsWith('当前分镜的分段描述：'))
      if(timeline>=0)blocks[timeline]+='\n'+rows
      else blocks.push(rows)
    }
    return blocks.join(sectionBreak)
  }
  let body=completeVideoPrompt(cleanEditor(text),refs,shotLabel(project,shot))
  if(body===completeVideoPrompt(cleanEditor(displayed),refs))return
  if(premium)body=sourceVideoAudio(project,body,shot)
  let scope=shot
  if(shot.review?.offscreenProductIds?.length){
    const prior=shotWithPromptFraming(shot)
    if(shotWithPromptFraming(prior,body)!==prior)scope={...shot,review:{...shot.review,offscreenProductIds:[]}}
  }
  const prompt=withShotBrand(shot.review?.defaultPrompt?body:withShotDirection(body,shot),shotBrandContext(project,scope,refs,false,body))
  if(prompt===stripVoiceAnchors(stripVideoDirection(videoPrompt(project,shot,refs))))return
  if(prompt===defaultVideoPrompt(project,shot,refs))delete shot.promptDraft
  else {
    const marker='\n\n---\n\n本镜出镜与用图：',at=prompt.indexOf(marker)
    let edited=stripBrandRule(prompt)
    if(at>=0){
      const prior=stripBrandRule(shot.review?.prompt||'')
      edited=prior.endsWith(edited.slice(at))?edited.slice(0,at):edited.replace(marker,'\n\n---\n\n用户指定的出镜要求：')
    }
    shot.promptDraft={text:edited,assetIds:refs.map(a=>a.id)}
  }
  delete shot.review
  shot.promptChanged=true
  if(['quoted','preparing'].includes(shot.sample?.state))delete shot.sample
}

export const hasVideo=shot=>Boolean(shot.mediaKey||shot.video?.url)
export const hasLatestVideo=shot=>hasVideo(shot)&&(!shot.sample||shot.sample.id===shot.video?.taskId)
export function awaitingVideoResult(shot){
  const state=shot.sample?.state
  return ['checking','submitted','unknown'].includes(state)||(state==='done'&&!hasLatestVideo(shot))
}
export const canRegenerateVideo=shot=>hasVideo(shot)&&!awaitingVideoResult(shot)
// Keep old footage and in-flight receipts. A new take will use the updated
// prompt only after the user explicitly confirms video generation.
export function flagPreviousDirection(shot,project){
  if(!shot.sample&&!shot.job&&!hasVideo(shot))return
  const submitted=stripVideoDirection(shot.sample?.prompt||'')
  if(project){
    const refs=videoReferences(project,shot)
    if(shot.sample?.assetSignature&&shot.sample.assetSignature!==shotAssetSignature(project,shot,refs)){
      shot.promptChanged=true
      return
    }
    if(isHighEndProject(project)||appearanceAssetIds(project,shot,refs).length||shotBrandContext(project,shot,refs).productMarks.length){
      if(!submitted||!reviewedShot(project,shot,refs)||stripVoiceAnchors(submitted)!==stripVoiceAnchors(videoPrompt(project,shot,refs)))shot.promptChanged=true
      return
    }
  }
  if(!submitted||withShotDirection(submitted,shot)!==submitted)shot.promptChanged=true
}
export const needsVideo=shot=>!hasLatestVideo(shot)||shot.promptChanged||shot.speechChanged

// A shot can use a prop through its wearer's reference. The next shot can
// also quote its look in the recap. Older receipts only recorded asset IDs.
export function invalidateVideoAppearance(project,assetIds=[],shotIds=[]){
  const changed=new Set(assetIds),linked=new Set(shotIds)
  let previousUsesAsset=false
  for(const shot of project.shots||[]){
    const refs=videoReferences(project,shot)
    const usesAsset=linked.has(shot.id)||shot.review?.assetIds?.some(id=>changed.has(id))||
      shotAssetSources(project,refs).some(a=>changed.has(a.id))
    const affected=usesAsset||previousUsesAsset
    previousUsesAsset=usesAsset
    if(!affected)continue
    const signature=shotAssetSignature(project,shot,refs)
    if(shot.review?.assetSignature!==signature)delete shot.review
    if(shot.sample?.assetSignature!==signature){
      if(shot.sample||shot.video||shot.mediaKey||shot.job)shot.promptChanged=true
      if(['preparing','quoted','unstarted'].includes(shot.sample?.state))delete shot.sample
      delete shot.error
    }
  }
}
