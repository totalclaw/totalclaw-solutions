import {cameraSubjectKey,currentWardrobeShot,defaultVideoPrompt,completeVideoPrompt,missingWornProductRefs,sourceVideoAudio,videoReferences,withPropInteractions} from '../public/video-prompts.mjs'
import {stripVideoDirection} from '../public/creative-direction.mjs'
import {isHighEndProject,premiumNarrationRule,premiumTreatmentRule,projectCreativeCategory} from '../public/creative-category.mjs'
import {types} from '../public/templates.mjs'
import {brandContext,stripBrandRule} from '../public/brand-marks.mjs'
import {checkShotBrand,shotBrandBody,shotBrandContext,withShotBrand} from '../public/shot-brand.mjs'
import {coverageBrief,withShotDirection} from '../public/shot-direction.mjs'
import {mixedUpCut} from '../public/cut-match.mjs'
import {cutShot,cutTimeline,validateShotCuts} from '../public/shot-cuts.mjs'
import {dressingConflict,dressingFrame,showsClothingChange} from '../public/dressing-shots.mjs'
import {bodyInsertRule,bodyPartOf,bodyInsertOwner,isAnonymousBodyShot,shotShowsPerson,withBodyInsertCue,videoOnlyBodyAssets} from '../public/body-inserts.mjs'
import {isIncidentalWearable,matchesWornItem,resolveFeaturedItems,wornItemCues} from '../public/character-looks.mjs'
import {featuredItemContext} from '../public/featured-items.mjs'
import {reviewAt,reviewRows} from './writer-review.mjs'
import {angles,heights,scales,cameraSetup,openingScale,onlyCloseFraming} from './camera-coverage.mjs'
import {checkCutFrames,cutInstructions,frameCue} from './cut-framing.mjs'
import {cameraExecutionRule,checkEditDetail,checkEditExecution,editPlanRule,hasEditDetail,readEditPlan,selectDetailSegment} from './edit-plan.mjs'
import {adaptShotAppearance,auditFinalAppearance} from './appearance-review.mjs'
import {editablePromptLines,applyPromptPatches} from './prompt-patches.mjs'

const reject=(message,status=422)=>Object.assign(new Error(message),{status})
const hasCuts=shot=>shot.cuts?.length>1
const multiCutRule='含多条 cuts 的卡一次生成一条视频。逐段复核已排定的取景、机位、可见动作及明确的硬切。每段的拍法可以不同；edit.move 只代表卡片的主拍法。保持各段时间和剪辑行。首帧、主机位与 focus 只描述第一段起幅；尾帧取最后一段收束。不要把景别之间的硬切改写为一镜到底或推近。各段合用同一场景，接续同一人物造型、产品状态、动作轴线和主光方向；每次硬切须揭示新的可见信息。核实真正入画的资产并绑定各段资产的并集。穿戴只在动作发生的子镜锁定一个局部接触点；后续明确穿戴完毕时可用其他景别。用 patches 修正违反上述约束的具体分段；用户已改写的画面优先于未更新的故事。'
const instructions=multiShot=>`你是分镜连续性审片师。draft 是已生成、尚未展示的提示词。独立检查每个目标镜头，结合前后镜头、原画面、每段动作、站位与用户改写，先识别真正可见的每个角色、场景和独立物品，再对照整个资产目录。旧的 shotIds、draft 中的锚定和出场清单可能漏绑或多绑，不能照抄。不要把上下文中仅在前一镜出现、只在台词音效出现、明确禁止出现或只在资产描述中列举的物品带入本镜。
全片逐人核对身份，观众在任一镜见到该人的脸或整体、能够识别该人时，本镜拍到该人的全貌或局部都沿用其角色图。依据 creativeBrief 中的用户主题和上传商品，给本镜可见的主推裙子、书包或配饰绑定独立道具图，同时引用其穿戴者的角色图。按分镜保持原裁切。模型为人物搭配的普通服装、腰带、手表等随角色设定呈现，不另列 subjects 或缺图。若另一个人全片仅露匿名局部，直接写局部动作，不把它分给片中别的角色。延续同一地点时，只要环境或其天空、沙地等背景入画，即使虚化或特写也绑定对应场景。环境固有物沿用场景图。核对本镜导演调度与画面、景别和资产的一致性。光线、景深、风场及条件性眨眼等表演要求不构成新增出镜主体；保留自然表演、主辅光关系、主体构图与焦面、运镜切点、质感和物理运动。绝不把全库图片分配给每一镜。
场景图只提供空景的空间、固定陈设和光线。旧场景图中偶然出现的物品不能作为本镜出场依据。若当前动作或画面明确展示某个独立道具，单独绑定对应的 prop 参考图，写明它的位置和交互；同一地点的其他镜头按各自的画面判断。
角色资产的 closeups 记录了局部出镜的镜头和部位。结合当前画面核对归属：同一人物的局部统一使用该人物的 character 资产 ID，将部位和取景范围写入 direction，不另列部位主体或要求补建部位参考图。手腕特写中展示的手表等独立商品仍须绑定道具图。若修改后的本镜已不再拍该人物，在 offscreen 数组中注明 assetId 与 reason。
输出 {"shots":[{"id":"目标镜头ID","subjects":[{"type":"character/scene/prop","name":"实际出镜主体","assetId":"目录中的准确ID，缺少或无法唯一判断时用 null","direction":"本镜中具体参考什么、出现哪个局部以及如何参与动作；保持原景别与叙事，避免因绑定角色而把本来只有手的画面改成人像"}]${multiShot?',"coverage":{"scale":"起幅景别","angle":"水平方位","height":"机位俯仰","focus":"具体对焦部位与切点","opening":{"assetId":"入画资产ID","crop":"取景范围","view":"观察方向","size":75,"part":"入画部位","visual":"首帧可见内容"},"closing":{"assetId":"入画资产ID","crop":"取景范围","view":"观察方向","size":50,"part":"入画部位","visual":"尾帧可见内容"}}':''},"emptyReason":"","patches":[{"lineId":"本镜 editableLines 的准确 id","to":"该行改正后的完整正文，不含原字段标签"}]}]}。每条修订只针对本镜 editableLines 中的一行；按 id 定位，一次写完该行的改动。draft、context、visual、beats 和其他镜头帮助理解，不能从中另选修订位置。引用的相同语句在不同动作段中分别按行处理。保持其他行、对白、参考编号和既定约束。逐一覆盖每个出镜主体，资产 ID 与类型必须严格对应。角色的脸、发型、服饰，道具造型、材质以及场景均以对应资产为准；当前画面或站位与资产冲突时用 patches 改正。不得改写无关文案、旁白、上镜回顾、时长或镜头意图，不在 to 或 direction 里自行编写参考图序号。没有文案冲突则 patches 为空。确实不需要任何资产时写明 emptyReason。只输出目标镜头，不输出上下文镜头。`

const coverageInstructions=coverageBrief+' 全片有多镜时，凡实际拍到人物或独立道具，必须在对应 shots 行和 subjects 同级输出 coverage，包含 scale、angle、height、focus、opening、closing 六项。scale 填起幅景别，angle 填水平方位，height 填俯仰，各填一个枚举值，不写解释。scale 从 '+scales.join('/')+' 中选，angle 从 '+angles.join('/')+' 中选，height 从 '+heights.join('/')+' 中选。target 有 allowedScales 时只从该列表选。以主要动作或商品为基准。focus 写一句可直接拍摄的取景边界、焦点与切点。核对 context、已确定的 lockedCoverage 和本批其他镜头。同一人物或道具用过的主景别、方位、高度组合应避开。上下文只用于剪辑判断。若需换机位，用 patches 同步改正本镜分段、运镜、构图和用图说明里冲突的旧拍法，保留动作、台词、参考资产及用户指定的局部边界。'

function needsCloseFraming(shot,refs){
  return showsClothingChange(shot)||onlyCloseFraming(shot.framing)&&refs.some(a=>a.closeups?.some(part=>part.shotId===shot.id))
}

function checkCoverage(shot,row,refs,history,options,framing,prompt){
  const subjects=refs.map(cameraSubjectKey).filter(Boolean)
  if(options.shots.length<2||!subjects.length)return
  const detailOnly=needsCloseFraming(hasCuts(shot)?cutShot(shot,shot.cuts[0],0):shot,refs)
  const allowedScales=detailOnly?['特写','大特写']:scales
  const {scale,angle,height,focus}=reviewAt('coverage',()=>cameraSetup(row.coverage,allowedScales,framing))
  const prior=history.filter(entry=>entry.subjects.some(key=>subjects.includes(key)))
  const matches=prior.filter(c=>c.scale===scale&&c.angle===angle&&c.height===height)
  // Very long sequences can exhaust the available close-up setups. In that
  // case rotate the least used setup instead of requesting impossible repairs.
  if(matches.length){
    const counts=new Map()
    for(const c of prior){
      const key=[c.scale,c.angle,c.height].join('/')
      counts.set(key,(counts.get(key)||0)+1)
    }
    for(const s of [scale,...allowedScales.filter(s=>s!==scale)]){
      for(const h of [height,...heights.filter(h=>h!==height)]){
        const a=angles.find(a=>(counts.get([s,a,h].join('/'))||0)<matches.length)
        if(a)throw Error('与 '+matches.map(c=>c.id).join('、')+' 中同一人物或物品的「'+angle+height+'、'+scale+'」重复。可将本镜机位改为「'+a+'、'+h+'、'+s+'」，将 coverage 及其首帧、首段对应的拍摄指令同步为这组值。')
      }
    }
  }
  const branding=shotBrandContext(options,shot,refs,false,prompt)
  reviewAt('coverage',()=>reviewAt('focus',()=>checkShotBrand(focus,branding)))
  let frames
  try{
    const last=shot.cuts?.length-1
    const closingDetailOnly=hasCuts(shot)?needsCloseFraming(cutShot(shot,shot.cuts[last],last),refs):detailOnly
    frames=checkCutFrames(shot,row.coverage,refs,history,options.shots,detailOnly,closingDetailOnly)
  }catch(error){
    // Fix an individual malformed frame field in place. A genuinely repeated
    // cut also needs new timed action and patches, so repair that whole shot.
    if(error.reviewPath?.length)error.reviewPath.unshift('coverage')
    throw error
  }
  for(const frame of Object.values(frames)){
    const frameShot={...shot,cuts:undefined,visual:frame.visual,framing:frame.crop,opening:frame,review:{coverage:{opening:frame}}}
    checkShotBrand([frame.visual,frame.part],shotBrandContext(options,frameShot,refs,true,''))
  }
  const coverage={scale,angle,height,focus:focus.trim(),...frames}
  history.push({id:shot.id,subjects,...coverage})
  return coverage
}

function scrubSections(text){
  // Old editor drafts may include a previously generated binding block.
  return text.split(/\n\s*---\s*\n/).filter(section=>!/^本镜出镜与用图[：:]/.test(section.trim())).join('\n\n---\n\n').trim()
}

function firstBeat(segment){
  return segment.split(/\n\s*\d+(?:\.\d+)?\s*[–—~-]\s*\d+(?:\.\d+)?\s*秒/)[1]??segment
}
const framingLine=opening=>opening.match(/^景别[：:][^\S\n]*(.+)/m)?.[1]

function applyCameraSetup(text,coverage,multi){
  const heading='当前分镜的分段描述：'
  const {scale}=coverage
  const segment=text.split(heading)[1]?.split(/\n\s*---\s*\n/)[0]||''
  // A move may deliberately end at a second scale. Check the opening setup,
  // never a previous shot, a later beat or the framing of a reference image.
  const opening=firstBeat(segment)
  const framing=framingLine(opening)
  const scaleWord=openingScale(framing)
  if(scaleWord&&scaleWord!==scale){
    throw Error('主机位选定「'+scale+'」，本镜首段仍写「景别：'+framing+'」。在首段景别行把起幅景别从「'+scaleWord+'」改为「'+scale+'」，保留后续运镜；若保留当前首段，则将 coverage.scale 改为「'+scaleWord+'」并同步首帧取景。')
  }
  if(['主体局部','微距细节'].includes(coverage.opening.crop)){
    const starts=[coverage.opening.visual,...Array.from(opening.matchAll(/^(?:画面|景别|站位与朝向|运镜)[：:]([^\n]*)/gm),m=>m[1])]
    for(const line of starts){
      const initial=line.split(/随后|然后|继而|再切|最后|切出|拉远至|推近至/)[0]
      const clauses=initial.split(/[，。；]/).filter(c=>!/(?:不|禁止|避免|画外|镜外)/.test(c))
      if(clauses.some(c=>/(?:起始|起幅|开场|第一帧|起拍|起初|先从|先展示|先呈现).{0,12}(?:全身|全貌|(?:完整|整个)(?:的)?(?:主体|人物|产品|商品|物体|轮廓)|(?:人物|商品|产品|主体|瓶身|车身|机身)占(?:据)?画面)/.test(c))){
        throw Error('本镜选择局部切入，但首段仍要求先展示完整主体。将起幅要求「'+initial+'」改为「从'+coverage.opening.part+'局部开始，焦点落在'+coverage.focus+'」，后续动作保持原顺序。')
      }
    }
  }
  return renderCameraSetup(text,coverage,multi)
}

function renderCameraSetup(text,coverage,multi=false){
  const heading='当前分镜的分段描述：'
  const {scale,angle,height,focus}=coverage
  const cue=(multi?'卡内首镜机位：':'本镜主机位：')+angle+'、'+height+'、'+scale+'。'+focus
  text=text.replace(/^(?:卡内首镜机位|本镜主机位|切入首帧|切出尾帧)[：:][^\n]*\n?/gm,'')
  const segment=text.split(heading)[1]?.split(/\n\s*---\s*\n/)[0]||''
  const start=frameCue('切入首帧',coverage.opening),end=frameCue('切出尾帧',coverage.closing)
  if(!segment.trim())return text+'\n\n'+[cue,start,end].join('\n')
  const timed=segment.replace(/^(\s*0\s*[–—~-]\s*[\d.]+\s*秒[^\S\n]*)$/m,(_,time)=>time+'\n'+start)
  const marked=timed.includes(start)?timed:'\n'+start+'\n'+timed.trimStart()
  return text.replace(heading+segment,()=>heading+'\n'+cue+marked.trimEnd()+'\n'+end+'\n')
}
export function visibleNames(shot,assets){
  const parts=[shot.visual,...(shot.cuts||[]).map(c=>c.visual),...(shot.beats||[]).flatMap(b=>[b.visual,b.blocking])].filter(Boolean)
  const clauses=parts.join('。').split(/[，,。；;！!？?\n]/).filter(c=>!/(不见|没有|未出现|禁止|不入画|不出镜|不再|画外|镜外|提到|听见|空无)/.test(c))
  return assets.filter(a=>(a.name.length>=2&&clauses.some(c=>c.includes(a.name)))||
    (a.type==='character'&&a.closeups?.some(detail=>detail.shotId===shot.id)))
}

const subjectHeadings={character:'出场角色：',scene:'背景场景：',prop:'出场道具：'}
function subjectNotes(lines,assets){
  let remainder='\n'+lines.join('\n')
  const matched=assets.every(asset=>{
    const rows=[[asset.name,asset.description,asset.details].filter(Boolean).join('，')]
    for(const snapshot of asset.previousAppearance||[]){
      const fields=/^名称：([^\n]*)\n描述：([\s\S]*?)\n(?:服装|特征|前景、背景与氛围)：([\s\S]*?)\n视觉风格：/.exec(snapshot)
      if(fields)rows.push(fields.slice(1).filter(v=>v&&v!=='undefined'&&v!=='null').join('，'))
      else if(!snapshot.includes('\n'))rows.push(asset.name+'，'+snapshot)
    }
    const old=rows.sort((a,b)=>b.length-a.length).find(row=>{
      const start=remainder.indexOf('\n'+row)
      if(!row||start<0)return false
      const next=remainder[start+row.length+1]
      return !next||/[\s。；.!?！？;]$/.test(row)||/[\s。；.!?！？;]/.test(next)
    })
    if(!old)return false
    remainder=remainder.replace('\n'+old,'\n')
    return true
  })
  // When we know the original generated rows exactly, keep all free-form
  // notes, including a suffix the user typed directly after a specification.
  if(matched)return remainder.replace(/^\s*[。；;]+/gm,'').trim()
  return lines.filter(line=>/^\s*(?:用户(?:补充|指定|要求)|运镜(?:与切点)?|景别|机位|对白|旁白)[：:]/.test(line)).join('\n')
}
function refreshDraftAssetSpecs(project,shot){
  const draft=shot.promptDraft
  if(!draft?.text)return
  const refs=project.assets.filter(a=>draft.assetIds.includes(a.id))
  const changed=new Set(shot.appearanceAssetIds)
  const headings=new Set(refs.filter(a=>changed.has(a.id)||a.look?.wearableIds?.some(id=>changed.has(id)))
    .map(a=>subjectHeadings[a.type]))
  if(!headings.size)return
  const standard=stripBrandRule(defaultVideoPrompt(project,shot,refs))
  const current=standard.split(/\n\s*---\s*\n/).filter(block=>headings.has(block.split('\n')[0]))
  // The subject specifications and bracketed style line originate in the
  // asset catalog. Their image can change without changing any binding ID.
  // Update these before the model decides what to bind and how to shoot it.
  const freshStyle=standard.match(/^\[视觉风格：.*\]$/m)?.[0]
  const used=new Set(),blocks=draft.text.split(/\n\s*---\s*\n/)
  const refreshed=blocks.map(block=>{
    const [heading,...lines]=block.trim().split('\n')
    const spec=current.find(section=>section.split('\n')[0]===heading)
    if(!spec)return freshStyle?block.replace(/^\[视觉风格：.*\]$/gm,()=>freshStyle):block
    used.add(spec)
    const notes=subjectNotes(lines,refs.filter(a=>subjectHeadings[a.type]===heading))
    return notes?spec+'\n'+notes:spec
  })
  draft.text=[...refreshed,...current.filter(spec=>!used.has(spec))].join('\n\n---\n\n')
}
function remapReferences(text,oldIds,refs,assets){
  return text.replace(/\{\{Mixed (\d+)\}\}/g,(_,n)=>{
    const id=oldIds[Number(n)-1],index=refs.findIndex(a=>a.id===id)
    return index>=0?'{{Mixed '+(index+1)+'}}':assets.find(a=>a.id===id)?.name||'已移除的参考资产'
  })
}
const timeRow=/^\s*\d+(?:\.\d+)?\s*[–—~～-]\s*\d+(?:\.\d+)?\s*秒[^\S\n]*$/gm
const timelineHeading='当前分镜的分段描述：'

// An editor draft may contain free-form notes, or omit the generated cut
// markers. Keep those notes and restore the timing from the storyboard card.
function restoreCutTiming(body,standard,shot){
  const sections=body.split(/\n\s*---\s*\n/)
  const index=sections.findIndex(s=>s.trimStart().startsWith(timelineHeading))
  const timeline=standard.split(/\n\s*---\s*\n/).find(s=>s.startsWith(timelineHeading))
  if(index<0)return [body,timeline].filter(Boolean).join('\n\n---\n\n')
  const original=sections[index].trim()
  const parts=original.split(timeRow)
  if(parts.length===shot.cuts.length+1){
    const boundaries=cutTimeline(shot.cuts)
    const rows=parts.slice(1).map((part,i)=>{
      const {start,end}=boundaries[i]
      const notes=part.replace(/^\s*剪辑[：:][^\n]*\n?/gm,'').trim()
      const required=[['画面',shot.cuts[i].visual],['景别',shot.cuts[i].framing],['运镜',shot.cuts[i].camera]]
      const missing=required.filter(([label])=>!new RegExp('^'+label+'[：:]\\s*\\S','m').test(notes))
      return [start+'–'+end+' 秒','剪辑：'+(i?'硬切':'切入'),notes,...missing.map(([label,value])=>label+'：'+value)].filter(Boolean).join('\n')
    })
    sections[index]=[parts[0].trimEnd(),...rows].join('\n')
  }else{
    const notes=original.slice(timelineHeading.length).replace(timeRow,'').replace(/^\s*剪辑[：:][^\n]*\n?/gm,'').trim()
    sections[index]=[timeline,notes&&'用户分镜补充：\n'+notes].filter(Boolean).join('\n\n---\n\n')
  }
  return sections.join('\n\n---\n\n')
}
function assembledDraft(project,shot,refs,detail){
  const standard=stripBrandRule(defaultVideoPrompt(project,shot,refs))
  let text=standard
  if(shot.promptDraft){
    const draft=shot.promptDraft
    const remapped=remapReferences(shotBrandBody(stripVideoDirection(draft.text),shotBrandContext(project,shot,refs,false,draft.text)),draft.assetIds,refs,project.assets)
    const sections=standard.split('\n\n---\n\n')
    let body=scrubSections(remapped).split('\n').filter(line=>!/^资产图锚定[：:]\s*$|^本镜头无关联参考图。$|^(角色|场景|道具) .+ 的参考图是 .+ （.+的参考图）$/.test(line.trim())).join('\n').trim().replace(/^(?:---\s*)+/,'')
    const dressing=showsClothingChange(shot)
    const refsChanged=JSON.stringify(draft.assetIds)!==JSON.stringify(refs.map(a=>a.id))
    if(dressing||refsChanged){
      const managed=refsChanged?/^(穿戴取景边界|出场角色|背景场景|出场道具|参考图使用规则)：/:/^(穿戴取景边界|出场角色|参考图使用规则)：/
      const blocks=body.split(/\n\s*---\s*\n/)
      if(dressing||blocks.some(b=>managed.test(b.trim())))body=[...sections.filter(s=>managed.test(s)),...blocks.filter(b=>!managed.test(b.trim()))].join('\n\n---\n\n')
    }
    if(hasCuts(shot))body=restoreCutTiming(body,standard,shot)
    else if(detail){
      const blocks=body.split(/\n\s*---\s*\n/)
      const current=blocks.findIndex(block=>block.trimStart().startsWith(timelineHeading))
      const timed=block=>block?.split(timeRow).slice(1).some(part=>/^画面[：:]\s*\S/mu.test(part))
      if(current<0||!timed(blocks[current])){
        const authored=current<0?blocks.findIndex(block=>!block.split(timeRow)[0].trim()&&timed(block)):-1
        if(authored>=0)blocks[authored]=timelineHeading+'\n'+blocks[authored]
        else{
          const timeline=sections.find(block=>block.startsWith(timelineHeading))
          if(timeline){
            if(current<0)blocks.push(timeline)
            else blocks[current]=timeline+'\n\n---\n\n用户分镜补充：\n'+blocks[current].trimStart().slice(timelineHeading.length)
          }
        }
        body=blocks.join('\n\n---\n\n')
      }
    }
    text=sections[0]+'\n\n---\n\n'+body
  }
  return sourceVideoAudio(project,withShotDirection(withBodyInsertCue(withPropInteractions(text,shot,refs),shot,refs),shot),shot)
}
// A later reviewer can delete a detail already approved in the storyboard.
// Locate the original timed row after remapping assets, before camera/brand checks.
function restoreReviewedDetail(shot,draft,revised,detail,appearance,selectedLine){
  if(!detail)return revised
  const pictureLines=text=>editablePromptLines(text,appearance,shot.id).filter(line=>line.section==='当前分镜的分段描述'&&line.label==='画面')
  const lines=pictureLines(revised)
  if(!lines.length||lines.some(line=>hasEditDetail(detail,line.text)))return revised
  const source=pictureLines(draft)
  let index=selectDetailSegment(detail,source.map(line=>({visual:line.text})))
  const segments=hasCuts(shot)?shot.cuts:shot.beats||[{visual:shot.visual}]
  if(index===undefined&&segments.length===lines.length)index=selectDetailSegment(detail,segments)
  if(index===undefined){
    index=lines.findIndex(line=>line.id===selectedLine)
    if(index<0)return reviewAt('detailLineId',()=>{
      throw Error('给本镜的功能特写选择实际时间段，把该段画面行 ID 填入 detailLineId。可选 '+lines.map(line=>line.id+'「'+line.text+'」').join('、')+'。选定后工作台将用已批准的「'+detail+'」修订该段并复核。')
    })
  }
  const target=lines[index],original=source[index]
  if(target&&original?.id===target.id){
    const confirmed=hasEditDetail(detail,original.text)
    const authored=shot.promptDraft&&original.text!==segments[index]?.visual
    // Use the already approved visual or the newly approved planned detail.
    // Leave custom descriptions and image tokens to a scoped writer edit.
    const to=confirmed?original.text:!authored&&!/[{}]/u.test(target.text)?detail:undefined
    if(to){
      return applyPromptPatches(revised,appearance,{id:shot.id,editableLines:lines},[{lineId:target.id,to}],text=>text)
    }
  }
  const choices=target?[target]:lines
  return reviewAt('patches',()=>{
    throw Error('在本镜实际时间段的画面行 '+choices.map(line=>line.id).join('、')+' 中，选与该产品细节对应的一行，以 {lineId,to} 合并该行的修订。将冲突动作改为「'+detail+'」，保留同一行的参考图编号、用户补充和其余动作，to 填修改后的整行正文。')
  })
}
function correctedText(project,shot,refs,subjects,text,coverage,edit){
  const divider='当前分镜的分段描述：'
  const multi=hasCuts(shot)
  if(coverage)text=applyCameraSetup(text,coverage,multi)
  if(refs.length){
    const directions=refs.map((asset,i)=>types[asset.type]+'「'+asset.name+'」 {{Mixed '+(i+1)+'}}：'+subjects.filter(s=>s.assetId===asset.id).map(s=>s.direction).join(' '))
    text+='\n\n---\n\n本镜出镜与用图：\n'+directions.join('\n')+'\n仅按本镜的取景范围呈现主体；前镜描述只用于衔接动作。'
  }
  text=withShotDirection(completeVideoPrompt(text,refs),shot)
  if(edit){
    const current=text.split(divider).at(-1).split(/\n\s*---\s*\n/)[0]
    const visuals=[...current.matchAll(/^画面[：:]([^\n]+)/gm)].map(m=>m[1])
    if(multi)checkEditDetail(edit.detail,visuals)
    else{
      const direction=text.split(/\n\s*---\s*\n/).find(s=>s.trimStart().startsWith('本镜导演调度：'))||''
      const cameras=[...current.matchAll(/^运镜[：:]([^\n]+)/gm),...direction.matchAll(/^运镜与切点[：:]([^\n]+)/gm)].map(m=>m[1])
      checkEditExecution(edit,visuals.length?visuals:[current],cameras,shot.cuts?.[0]?.camera||shot.camera)
    }
    // 本镜只有场景（楼盘 / 空间类广告）时没有商品可绑，场景也不分配首尾帧取景：特写落在建筑的材质或结构上，
    // 上面已核对画面行写到了这句特写。以前一律要求绑商品，模型只能编一个没有参考图的道具或反复复核失败（2026-12-14 实测卡死）
    const sceneOnly=refs.length>0&&refs.every(a=>a.type==='scene')
    const hasProductFrame=multi?refs.some(a=>a.type!=='scene'):[coverage?.opening,coverage?.closing].some(f=>['主体局部','微距细节'].includes(f?.crop)&&refs.some(a=>a.id===f.assetId&&a.type!=='scene'))
    if(edit.detail&&project.shots.length>1&&!sceneOnly&&!hasProductFrame){
      throw Error('功能或材质特写须绑定实际商品或穿戴它的角色，'+(multi?'对应的卡内镜头':'首帧或尾帧')+'应能读清商品的具体部位')
    }
    text=text.replace(/^本镜主运镜：[^\n]*\n?/gm,'')
    if(!multi){
      const cue='本镜主运镜：'+edit.move
      if(current&&text.includes(divider))text=text.replace(divider+current,()=>divider+current.replace(/^运镜：稳定机位\s*$/gm,'运镜：'+edit.move+'。'))
      text=text.includes(divider)?text.replace(divider,divider+'\n'+cue):text+'\n'+cue
    }
  }
  const approved=coverage?{...shot,review:{...shot.review,coverage}}:shot
  return sourceVideoAudio(project,withShotBrand(withBodyInsertCue(text,shot,refs),shotBrandContext(project,approved,refs,false,text)),shot)
}

// A note the user wrote may repeat a cut on purpose; an AI rewrite may not.
function checkCutSubjects(shot,text,refs){
  const mixed=!shot.promptDraft&&mixedUpCut(shot,text,refs)
  if(!mixed)return
  if(mixed.ref)throw Error('参考图 {{Mixed '+mixed.image+'}} 是「'+mixed.ref+'」，却被写成「'+mixed.used+'」。逐张按目录中的名称对应，两张相似的界面或场景不能互换。')
  throw Error('第 '+mixed.cut+' 个卡内镜头写成了第 '+mixed.used+' 个镜头的内容。恢复该段自己的主体与画面：「'+mixed.visual+'」，并同步改回该段的景别、光影、站位和动作意图。')
}
// The final wording pass may confuse two similar screens. Try it once more, then
// keep the version that already passed the shot review instead of the mix-up.
async function auditKeepingCuts(row,shot,refs,audit){
  const approved=structuredClone(row),mixed=()=>mixedUpCut(shot,row.prompt,refs)||mixedUpCut(shot,row.defaultPrompt,refs)
  if(shot.promptDraft||mixed())return audit()
  await audit()
  if(!mixed())return
  Object.assign(row,structuredClone(approved))
  await audit()
  if(mixed())Object.assign(row,approved,{appearanceReviewVersion:row.appearanceReviewVersion})
}
function checkDressingSegments(shot,text){
  if(hasCuts(shot)){
    const narrative=text.split(timelineHeading).at(-1).split(/\n\s*---\s*\n/)[0]
    const segments=narrative.split(timeRow).slice(1)
    if(segments.length!==shot.cuts.length)throw Error('分段数量与分镜卡不符，请按已确认的卡内镜头逐段填写')
    for(const [i,cut] of shot.cuts.entries()){
      const local=cutShot(shot,cut,i)
      if(!showsClothingChange(local))continue
      const cues=segments[i].split('\n').filter(line=>!/^(?:禁止|穿戴取景边界|音效|本镜对白[／/]旁白)[：:]/.test(line))
      const conflict=dressingConflict(cues.join('\n'),local)
      if(conflict)throw Error('第 '+(i+1)+' 个卡内镜头正在穿戴，须仅展示一个局部接触点。将「'+conflict+'」改为「固定特写单品接触身体的位置，其余部位留在画外」。')
    }
  }else if(showsClothingChange(shot)){
    const cues=stripBrandRule(text).split(/\n\s*---\s*\n/).filter(section=>!/^\s*(?:资产图锚定|背景场景|前一个分镜描述|出场角色|出场道具|参考图使用规则|穿戴取景边界)[：:]/.test(section))
      .flatMap(section=>section.split('\n')).filter(line=>!/^\s*(?:禁止|音效|本镜对白[／/]旁白)[：:]/.test(line))
    const conflict=dressingConflict(cues.join('\n'),shot)
    if(conflict)throw Error('穿戴特写仍有越界指令。将「'+conflict+'」改为「固定特写单品接触身体的位置，其余部位留在画外」。')
  }
}

function reviewedSubjects(subjects,shot,assets,shots,unresolved,options,shotBindings){
  const result=[]
  for(const [index,subject] of subjects.entries()){
    if(!Object.hasOwn(types,subject?.type)||typeof subject?.name!=='string'||!subject.name.trim()||typeof subject.direction!=='string'||!subject.direction.trim())throw Error('镜头 '+shot.id+' 的主体缺少名称、类型或用图说明。请用目录中的名称填写 name，type 填 character、scene 或 prop，并在 direction 写明该资产在本镜的可见部位或背景位置。')
    const {type,name}=subject
    let asset=assets.find(a=>a.id===subject.assetId)
    if(subject.assetId===null){
      const exact=assets.filter(a=>a.type===type&&a.name===name.trim())
      if(exact.length===1)asset=exact[0]
      if(!asset&&type==='prop'){
        asset=shotBindings.get(name.trim())
        if(!asset&&/^(?:它|(?:这款|这件|该款|该|本款)?(?:单品|产品|商品))$/u.test(name.trim())){
          const candidates=[...new Set(shotBindings.values())]
          if(candidates.length===1)asset=candidates[0]
        }
      }
    }
    if(asset&&asset.type!==type){
      const matches=assets.filter(a=>a.type===type&&a.name===name.trim())
      const field=matches.length===1?'assetId':'type'
      const to=matches.length===1?matches[0].id:asset.name===name.trim()?asset.type:null
      const reason='「'+name+'」填入的 assetId「'+asset.id+'」属于'+types[asset.type]+'「'+asset.name+'」。'
      if(to)throw Object.assign(Error(reason+'将 '+field+' 改为「'+to+'」。'),{reviewPath:['subjects',index,field],reviewFix:{from:subject[field],to,reason}})
      throw Error(reason+'请改用本主体的'+types[type]+'资产 ID；目录缺少该图时将 assetId 填 null。')
    }
    if(type==='prop'&&isIncidentalWearable(asset||subject,options,shots))continue
    if(type!=='scene'&&bodyPartOf(name,type)&&!(asset?.type==='prop'&&asset.name===name)){
      // An already bound actor may be described by the visible part. A different
      // anonymous person's hand in the same film must not borrow that actor.
      const owner=bodyInsertOwner(subject,shot,assets)
      if(owner||asset?.type==='character'&&!isAnonymousBodyShot(shot)){
        result.push({...subject,type:'character',assetId:(owner||asset).id})
        continue
      }
      // A missing named performer's hand is a missing *person* only if the
      // film actually establishes that identity. Never request a hand sheet.
      const ownerName=name.includes('的')?name.split('的')[0].trim():''
      if(ownerName&&!/^(?:手?[持握拿托]|佩戴|使用|操作|匿名|陌生|画外)/u.test(ownerName)){
        const person={type:'character',name:ownerName}
        if(shots.some(s=>shotShowsPerson(s)&&visibleNames(s,[person]).length)){
          result.push({...subject,...person,assetId:null})
          continue
        }
      }
      if(!isAnonymousBodyShot(shot)&&assets.some(a=>a.type==='character')&&/[她他]/u.test(shot.visual||'')){
        const key=JSON.stringify([shot.id,'owner',name])
        if(!unresolved.has(key)){
          unresolved.add(key)
          throw Error('请核实「'+name+'」的局部归属。若属于已出镜人物，用该人物的 assetId；若全片无法辨识，只写局部动作。如果整位角色确实缺图，以角色名标记 null。')
        }
      }
      continue
    }
    if(!asset&&subject.assetId!==null){
      const matches=assets.filter(a=>a.type===type&&a.name===name.trim())
      const reason='镜头 '+shot.id+' 的「'+name+'」引用了目录外的 assetId「'+String(subject.assetId)+'」。'
      if(matches.length===1)throw Object.assign(Error(reason+'将其改为「'+matches[0].id+'」。'),{reviewPath:['subjects',index,'assetId'],reviewFix:{from:subject.assetId,to:matches[0].id,reason}})
      throw Error(reason+'按目录选择对应的'+types[type]+'资产；确实缺图时将 assetId 填 null。')
    }
    if(!asset&&type==='character'){
      const candidate={...subject,shotIds:[shot.id]}
      if(videoOnlyBodyAssets([...assets,candidate],shots).has(candidate))continue
    }
    result.push({...subject,assetId:asset?.id??null})
  }
  return result
}

async function sequenceEdits(options,generateJSON,context,selected,premiumTreatment,treatmentRule){
  const {shots}=options
  if(shots.length===1)return new Map(shots[0].edit?[[shots[0].id,shots[0].edit]]:[])
  const editable=new Set(selected.filter(s=>s.promptDraft).map(s=>s.id))
  if(!editable.size&&shots.every(s=>s.edit?.move))return new Map(shots.map(s=>[s.id,s.edit]))
  const locked=shots.filter(s=>s.edit?.move&&!editable.has(s.id)).map(s=>({id:s.id,...s.edit}))
  const edits=await generateJSON(options,editPlanRule+treatmentRule+
    (shots.some(hasCuts)?' '+multiCutRule:'')+
    ' 这是第五步全片剪辑复核。顺序、镜头数、时长和已有素材均已确定。依据故事、参考图、实际素材、用户改写与上下镜的已拍动作，保留合适的镜头，把重复的陈列镜改为不同的信息。在只重做一个镜头时，比较其余镜头 filmedCamera 中已有成片的实际运镜。围绕 creativeBrief 中用户指定或上传的商品安排特写，普通穿搭仅保持角色连续性。优先使用已经绑定的商品。在只有空景和商品的项目里可从画外触发使用动作。不得凭空增加人物、场景或其他道具。锁定 locked 中的 move 与 detail。只返回 {productShowcase,plan:[{id,move,detail}]}，含每镜一行。',
    {creativeBrief:featuredItemContext(options),story:options.story,context,locked,targets:selected.map(s=>s.id),edits:selected.filter(s=>s.promptDraft).map(s=>({id:s.id,text:s.promptDraft.text})),assets:options.assets.map(({id,name,type,description,shotIds})=>({id,name,type,description,shotIds}))},
    Math.min(16384,Math.max(1024,shots.length*130)),value=>{
      if(value?.plan?.length!==shots.length||shots.some((s,i)=>value.plan[i].id!==s.id))throw Error('请按全片镜头顺序逐镜填写导演计划')
      const rows=readEditPlan(value,{premiumTreatment,brief:options.brief})
      for(const [i,s] of shots.entries()){
        checkShotBrand(rows[i].detail,shotBrandContext(options,s,videoReferences(options,s)))
        const keep=locked.find(l=>l.id===s.id)
        if(keep&&(keep.move!==rows[i].move||keep.detail!==rows[i].detail))throw Error('请保留已确定的 '+s.id+' 的运镜与特写')
      }
      return rows
    },'全片运镜与产品特写编排')
  return new Map(shots.map((s,i)=>[s.id,edits[i]]))
}
export async function reviewVideoPrompts(options,generateJSON){
  if(!Array.isArray(options.shots)||!options.shots.length||!Array.isArray(options.assets))throw reject('请先准备分镜和参考资产。')
  if(options.shots.some(s=>(!options.shotId||s.id===options.shotId)&&s.appearanceAssetIds?.length)){
    options={...options,shots:structuredClone(options.shots),assets:structuredClone(options.assets),currentAppearanceReview:true}
  }
  // Older clients can send costume states and crop directions saved before
  // visible dressing actions were distinguished from simply wearing an item.
  const shots=options.shots.map(shot=>currentWardrobeShot(shot,options.assets))
  options={...options,shots}
  const appearanceCatalog=options.assets
  const inserts=videoOnlyBodyAssets(options.assets,shots)
  const creativeBrief=featuredItemContext(options)
  const assets=options.assets.filter(a=>!inserts.has(a)&&!isIncidentalWearable(a,creativeBrief,shots))
  const recoverBrand=options.brandMarkSource===undefined
  options={...options,assets}
  const featuredBindings=resolveFeaturedItems(creativeBrief,assets).mapped??new Map()
  const catalog=new Map(assets.map(a=>[a.id,a]))
  if(catalog.size!==assets.length||new Set(shots.map(s=>s.id)).size!==shots.length||assets.some(a=>!Object.hasOwn(types,a.type)||!Array.isArray(a.shotIds)))throw reject('分镜或资产目录无效。')
  const selected=options.shotId?shots.filter(s=>s.id===options.shotId):shots
  if(!selected.length)throw reject('待复核的镜头不存在。')
  for(const s of selected)if(s.cuts)validateShotCuts(s.cuts,s.duration)
  const appearance=new Map()
  for(const shot of selected){
    if(!shot.appearanceAssetIds?.length)continue
    refreshDraftAssetSpecs(options,shot)
    appearance.set(shot.id,await adaptShotAppearance(options,shot,generateJSON,appearanceCatalog))
  }
  // Keep the old snapshots for the final consistency check, never as current
  // subject specifications in the binding writer's catalog.
  const bindingCatalog=options.currentAppearanceReview?assets.map(({previousAppearance,...current})=>current):assets
  const context=shots.map(({id,title,visual,framing,camera,coverage,filmedCamera,beats,cuts,wardrobeChanges})=>({id,title,visual,framing,camera,coverage,filmedCamera,wardrobeChanges,segments:beats?.map(b=>b.visual),...(cuts?.length>1?{cuts}: {})}))
  const premium=isHighEndProject(options)
  const premiumTreatment=premium?options.story?.premiumTreatment:undefined
  const treatment=premiumTreatmentRule(premiumTreatment)
  const treatmentRule=treatment?'\n所选方案的拍法：'+treatment+' 复核已排定的时间段时保留具体的起幅、速度变化、停稳落点和切点。只修正与用户最新改写或商品实物冲突的部分，不在每镜另外添加运镜或人物。\n':''
  const editPlan=await sequenceEdits(options,generateJSON,context,selected,premiumTreatment,treatmentRule)
  const project={...brandContext(options),creativeCategory:projectCreativeCategory(options),briefReferences:options.briefReferences,featuredSources:options.featuredSources,product:options.product,shots,assets},reviews=[],missing=[]
  const lockedCoverage=[]
  for(const s of shots.filter(s=>!selected.includes(s))){
    const subjects=assets.filter(a=>a.shotIds.includes(s.id)).map(cameraSubjectKey).filter(Boolean)
    if(s.coverage)lockedCoverage.push({id:s.id,...s.coverage,subjects})
    const take=s.filmedCamera?.match(/^(?:卡内首镜机位|本镜主机位)：([^、]+)、([^、]+)、([^。]+)。/m)
    if(s.filmedCoverage&&JSON.stringify(s.filmedCoverage)!==JSON.stringify(s.coverage)){
      lockedCoverage.push({id:s.id,...s.filmedCoverage,subjects})
    }else if(take&&(!s.coverage||take[1]!==s.coverage.angle||take[2]!==s.coverage.height||take[3]!==s.coverage.scale)){
      lockedCoverage.push({id:s.id,angle:take[1],height:take[2],scale:take[3],subjects})
    }
  }
  for(let start=0;start<selected.length;start+=6){
    const targets=selected.slice(start,start+6)
    const drafts=targets.map(s=>{
      const draft=assembledDraft(project,s,videoReferences(project,s),editPlan.get(s.id)?.detail)
      const target={id:s.id,draft,editableLines:editablePromptLines(draft,appearance.has(s.id),s.id),visual:s.visual,beats:s.beats,edit:editPlan.get(s.id),
        ...(appearance.has(s.id)?{appearanceAssetIds:s.appearanceAssetIds}:{})}
      if(needsCloseFraming(hasCuts(s)?cutShot(s,s.cuts[0],0):s,assets))target.allowedScales=['特写','大特写']
      if(hasCuts(s)){
        target.cuts=cutTimeline(s.cuts).map((cut,i)=>{
          const crop=dressingFrame(cutShot(s,cut,i))
          return {...cut,...(crop?{取景要求:crop}:{})}
        })
      }else{
        const frame=dressingFrame(s)
        if(frame)target.取景要求=frame+' 核对每段的画框边界、接触前后状态和机位，用 patches 改正越界指令，subjects.direction 只写实际入画的局部。'
      }
      return target
    })
    const unresolved=new Set()
    const cameraRule=shots.length>1?'\n'+coverageInstructions+'\n'+cutInstructions+' scale 填真实起幅景别。filmedCamera 是已提交版本的实拍指令；整组纠正重复开场时，优先保留已成片且符合剧情的建立镜，改后续重复镜头。保持原参考资产和剧情事件。':''
    const propRule='道具参考图只提供本体。逐镜核对 shotInteractions 中属于当前镜头的连接点、接触与摆放关系，落实在本镜动作和 direction 里。独立物品各自绑定，固定布景沿用场景图，不从其他镜头移入交互。'+bodyInsertRule+' 匿名局部写入相关道具的 direction 或本镜动作。仅在真正缺少可识别角色或独立物品的参考图时用 null，填写人物身份或物品名称。'
    const soundRule=premium?'\n'+premiumNarrationRule(options.brief)+' 逐行审查旧稿及用户编辑中的画面、表演、用图说明和声音指令。发现开口说话、对口型或对话事件时，以同镜的无声动作及产品细节替代；音效中仅保留现场声与拟音。沿用本镜获准的画外旁白原句；留白镜头只复核音效，不补旁白或朗读屏幕文字。':''
    const cutRule=(targets.some(hasCuts)?'\n'+multiCutRule:'')+soundRule+
      ' 已有 edit.detail 的卡若有多个时间段，请在结果的 detailLineId 填写承担该特写的画面行 ID。需保留用户行内补充或引用时，用 patches 提交同一行完整改文。'
    const rows=await generateJSON(options,instructions(shots.length>1)+treatmentRule+cameraRule+'\n'+propRule+'\n'+cameraExecutionRule+' 连续单镜头带 edit 时，用 patches 同步改正真正冲突的运镜、导演切点和站位。edit.detail 有内容时，原样写入本镜实际时间段的画面句，改成商品局部入画，交代触点、可见变化、焦点和切出时机。若旧稿只有静态陈列，这一镜改拍该细节。只绑定实际入画的主体。仅在目标镜头有取景要求时逐条核对，要求只约束对应的镜头 ID。'+cutRule,{creativeBrief,context,lockedCoverage,catalog:bindingCatalog,targets:drafts},10000,value=>{
      Object.assign(project,brandContext(options))
      const history=[...lockedCoverage]
      return reviewRows(value.shots,targets,(shot,row)=>{
        if(!Array.isArray(row?.subjects)||(!row.subjects.length&&!row.emptyReason?.trim())||!Array.isArray(row.patches))throw Error('出镜主体缺失')
        const shotBindings=new Map([...featuredBindings].filter(([,asset])=>asset.shotIds.includes(shot.id)))
        const submittedSubjects=row.subjects
        row={...row,subjects:reviewedSubjects(submittedSubjects,shot,assets,shots,unresolved,options,shotBindings)}
        // Some older inventories linked the product to the wearer but omitted
        // its photo from the shot. Repair the actual provider bindings as well.
        const onScreen=row.subjects.map(s=>catalog.get(s.assetId)).filter(Boolean)
        const offscreen=new Set((Array.isArray(row.offscreen)?row.offscreen:[]).filter(s=>s?.reason?.trim()).map(s=>s.assetId))
        const offscreenProductIds=[]
        for(const product of missingWornProductRefs(project,{...shot,coverage:row.coverage},onScreen)){
          if(offscreen.has(product.id)){offscreenProductIds.push(product.id);continue}
          row.subjects.push({type:'prop',name:product.name,assetId:product.id,direction:'按照本镜穿戴与取景还原这件商品，原有细节仅在对应部位入画时可见。'})
        }
        if(offscreenProductIds.length)shot={...shot,offscreenProductIds}
        for(const a of assets.filter(a=>a.look)){
          if(a.shotIds.includes(shot.id)!==row.subjects.some(s=>s.assetId===a.id))throw Error('镜头 '+shot.id+' 须沿用已确认的角色造型绑定。请在 subjects '+(a.shotIds.includes(shot.id)?'添加':'移除')+'角色「'+a.name+'」的绑定项（assetId「'+a.id+'」）。')
        }
        for(const item of wornItemCues(shot,creativeBrief)){
          const outside=[...offscreen].some(id=>(shot.promptDraft||offscreenProductIds.includes(id))&&matchesWornItem(catalog.get(id),item.kind))
          if(!outside&&!row.subjects.some(s=>matchesWornItem(catalog.get(s.assetId)||s,item.kind)))throw Error('请核对本镜用户指定的穿戴商品「'+item.kind+'」，并绑定其独立道具；确实缺图时以该商品名填写 null。')
        }
        const worn=new Set(row.subjects.flatMap(s=>catalog.get(s.assetId)?.look?.wearableIds??[]))
        // The inventory already established which take shows each featured item.
        // A pronoun or an empty interaction does not remove that shot binding.
        for(const prop of new Set(shotBindings.values())){
          if(row.subjects.some(s=>s.assetId===prop.id))continue
          if((shot.promptDraft||offscreenProductIds.includes(prop.id))&&offscreen.has(prop.id))continue
          row.subjects.push({type:'prop',name:prop.name,assetId:prop.id,direction:prop.shotInteractions?.[shot.id]||'本镜入画的商品沿用这张参考图，按照分镜中的动作与景别呈现。'})
        }
        for(const a of assets.filter(a=>a.type==='prop'&&a.shotIds.includes(shot.id)&&(a.shotInteractions?.[shot.id]||worn.has(a.id)))){
          const explicitlyRemoved=(shot.promptDraft||offscreenProductIds.includes(a.id))&&offscreen.has(a.id)
          if(!explicitlyRemoved&&!row.subjects.some(s=>s.assetId===a.id))throw Error('请在本镜绑定参与交互的道具「'+a.name+'」，并按该镜已复核的连接或接触方式安排动作')
        }
        const target=drafts.find(d=>d.id===shot.id)
        for(const asset of visibleNames(shot,assets)){
          if(!row.subjects.some(s=>s.assetId===asset.id)&&!row.offscreen?.some(s=>s.assetId===asset.id&&s.reason?.trim()))throw Error('请复查「'+asset.name+'」是否入画，局部特写使用所属人物参考图；确在画外时用 offscreen 数组注明 assetId 与 reason')
          const parts=asset.closeups?.filter(d=>d.shotId===shot.id)??[]
          if(parts.some(d=>row.subjects.some(s=>s.assetId===null&&[d.part,asset.name+'的'+d.part].includes(s.name.trim())))){
            throw Error('角色局部仅列所属人物的 assetId，在 direction 写明特写部位，不要将其列为缺失的独立资产')
          }
        }
        const unknown=row.subjects.filter(s=>s.assetId===null&&assets.some(a=>a.type===s.type&&a.hasImage))
        const unchecked=unknown.filter(s=>!unresolved.has(JSON.stringify([shot.id,s.type,s.name])))
        if(unchecked.length){
          for(const s of unchecked)unresolved.add(JSON.stringify([shot.id,s.type,s.name]))
          throw Error('请对照现有目录再次核实「'+unchecked.map(s=>s.name).join('、')+'」的别名或局部归属。能匹配时填准确 assetId，确实缺少对应图时保留 null。')
        }
        const ids=new Set(row.subjects.map(s=>s.assetId))
        const refs=Object.keys(types).flatMap(type=>assets.filter(a=>a.type===type&&ids.has(a.id)))
        const ready=row.subjects.every(s=>catalog.get(s.assetId)?.hasImage)
        const draft=assembledDraft(project,shot,refs,editPlan.get(shot.id)?.detail)
        const oldIds=videoReferences(project,shot).map(a=>a.id)
        const edit=editPlan.get(shot.id)
        const patched=applyPromptPatches(draft,appearance.has(shot.id),target,row.patches,text=>remapReferences(text,oldIds,refs,project.assets))
        const revised=ready?restoreReviewedDetail(shot,draft,patched,edit?.detail,appearance.has(shot.id),row.detailLineId):patched
        const branding=shotBrandContext(project,shot,refs,false,revised)
        for(const subject of row.subjects){
          const asset=catalog.get(subject.assetId)
          // One subject may hold or reveal the logo that is another subject.
          const context={...shotBrandContext(project,shot,asset?[asset]:[],false,revised),...(branding.markSubjects?{markSubjects:branding.markSubjects}:{})}
          const index=submittedSubjects.findIndex(src=>src.name===subject.name&&src.direction===subject.direction)
          if(index<0)checkShotBrand(subject.direction,context)
          else reviewAt('subjects',()=>reviewAt(index,()=>reviewAt('direction',()=>checkShotBrand(subject.direction,context))))
        }
        reviewAt('patches',()=>row.patches.forEach((patch,index)=>reviewAt(index,()=>reviewAt('to',()=>checkShotBrand(patch.to,branding)))))
        if(revised!==patched)checkShotBrand(edit.detail,branding)
        const narrative=revised.split('当前分镜的分段描述：').at(-1).split(/\n\s*---\s*\n/)[0]
        const coverage=ready?checkCoverage(shot,row,refs,history,options,framingLine(firstBeat(narrative)),revised):undefined
        const prompt=ready?correctedText(project,shot,refs,row.subjects,revised,coverage,edit):''
        if(ready){checkDressingSegments(shot,prompt);checkCutSubjects(shot,prompt,refs)}
        let defaultPrompt
        if(ready&&appearance.has(shot.id)){
          defaultPrompt=shot.promptDraft?defaultVideoPrompt(project,{...shot,promptDraft:undefined},refs):prompt
          const generated=[...row.patches.map((p,i)=>[['patches',i,'to'],p.to]),...submittedSubjects.map((s,i)=>[['subjects',i,'direction'],s.direction]),
            [['coverage','focus'],coverage?.focus],[['coverage','opening','part'],coverage?.opening.part],[['coverage','opening','visual'],coverage?.opening.visual],
            [['coverage','closing','part'],coverage?.closing.part],[['coverage','closing','visual'],coverage?.closing.visual]]
          for(const {from,to} of appearance.get(shot.id)){
            const field=generated.find(([,value])=>value?.includes(from))
            if(field){
              const [path]=field,reason='换图前的描述「'+from+'」被重新写入 '+path.join('.')+'。'
              throw Object.assign(Error(reason+'将「'+from+'」改为已核对的「'+to+'」。'),{reviewPath:path,reviewFix:{from,to,reason}})
            }
          }
        }
        return {subjects:row.subjects,assetIds:refs.map(a=>a.id),prompt,corrected:appearance.has(shot.id)||row.patches.length>0||revised!==patched,...(offscreenProductIds.length?{offscreenProductIds}:{}),...(coverage?{coverage}:{}),...(defaultPrompt?{defaultPrompt}:{})}
      })
    },'分镜提示词复核')
    for(const [i,row] of rows.entries()){
      const shot=targets[i]
      for(const s of row.subjects){
        if(!s.assetId||!catalog.get(s.assetId).hasImage)missing.push('镜头 '+(shots.indexOf(shot)+1)+'「'+shot.title+'」的'+types[s.type]+'「'+s.name+'」')
      }
      if(row.prompt&&appearance.has(shot.id))await auditKeepingCuts(row,shot,row.assetIds.map(id=>catalog.get(id)),()=>auditFinalAppearance(options,shot,row,editPlan.get(shot.id),appearanceCatalog,generateJSON,renderCameraSetup))
      if(row.coverage)lockedCoverage.push({id:shot.id,...row.coverage,subjects:row.assetIds.map(id=>cameraSubjectKey(catalog.get(id))).filter(Boolean)})
      if(!missing.length)reviews.push({id:shot.id,assetIds:row.assetIds,prompt:row.prompt,corrected:row.corrected,...(row.offscreenProductIds?{offscreenProductIds:row.offscreenProductIds}:{}),...(row.defaultPrompt?{defaultPrompt:row.defaultPrompt,appearanceReviewVersion:row.appearanceReviewVersion}:{}),...(row.coverage?{coverage:row.coverage}:{}),...(editPlan.has(shot.id)?{edit:editPlan.get(shot.id)}:{})})
    }
  }
  if(missing.length){
    const names=[...new Set(missing)].join('、')
    // 带上可执行的修正说明：页面会据此自动再复核一次（多半是把建筑 / 陈设的局部列成了独立道具）
    throw Object.assign(reject('请在资产生成步骤补全或明确关联以下参考图，再重新复核：'+names+'。'),{
      reviewIssue:'这些主体在目录里没有参考图：'+names+'。逐个核对：它若是已有场景（建筑、空间、陈设）或已有角色、道具的一部分，改填那个资产的 assetId，并在 direction 写明是哪个局部；它若不必单独入画，从 subjects 中删去，画面里按文字描述呈现。不要为它另列没有参考图的主体。'
    })
  }
  const result={reviews}
  if(options.shotId&&shots.some(s=>!s.edit?.move)&&editPlan.size===shots.length){
    result.editPlan=shots.map(s=>({id:s.id,edit:editPlan.get(s.id)}))
  }
  if(recoverBrand&&typeof options.brandMarkSource==='string')result.brandMarkSource=options.brandMarkSource
  return result
}
