import {quoteSpans} from './prompt-patches.mjs'
import {reviewedTextEdit} from './review-text-edit.mjs'
import {isReviewInstruction} from './review-content.mjs'
import {storySteps} from './story-formats.mjs'
import {maskQuotes,storyScriptParts} from '../public/story-numbering.mjs'

// The author gets the full creative direction. The reviewer gets only the
// conditions that can make this particular treatment unusable.
export const storyReviewRequirements={
  inUse:'商品细节或使用效果贯穿全案。允许模特、短动作和无人使用状态；人物发展出独立剧情时才属于类型冲突。',
  productOnly:'全案由商品独立展示。画面实际出现真人、手、其他身体局部、人影或人的倒影时才属于人物出镜。排除说明、旁白和商品的拟人化命名均不作为出镜证据。',
  narrative:'有一个具体情境、与商品有关的事件及其可见结果；允许无人事件。简单的情节也可以成立。',
}

// A broad stylistic preference does not prescribe a subject, direction or
// endpoint for a camera move. Specific instructions such as 全程固定机位 do.
const generalCreativePreference=/^(?:[\s，,、。.!！；;：:“”「」]|请|需要|要求|想要|采用|有|的|感|高端|创意|商业|产品|展示|广告|电影质感|电影感|有力度|强力|强|运镜|TVC|4A)+$/iu
const vagueFinding=/^(?:[\s，,、。.!！；;：:]|本案|方案|这段|此处|画面|内容|表现|创意|表达|文字|脚本|整体|仍|还|再|进一步|建议|需要|需|请|应该|适当|继续|优化|加强|调整|修改|改进|重写|美化|提升|一下|不够|更|高级|好看|有质感|有冲击力|抓人)+$/u

function grounds(text,quote){
  return typeof quote==='string'&&/[\p{L}\p{N}]/u.test(quote)&&quoteSpans(text,quote).length>0
}

// Models sometimes put quotation marks around an excerpt inside the JSON string.
// Save the spelling and punctuation from the draft for the storyboard planner.
const quotePairs={'「':'」','『':'』','“':'”','‘':'’','"':'"',"'":"'"}
function sourceExcerpt(text,quote,heading=''){
  if(typeof quote!=='string'||!/[\p{L}\p{N}]/u.test(quote))return
  const value=quote.trim()
  let bare=quotePairs[value[0]]===value.at(-1)?value.slice(1,-1):value
  if(heading){
    const prefix=quoteSpans(bare,heading).find(span=>span.start===0)
    if(prefix)bare=bare.slice(prefix.end).trim()
  }
  if(!/[\p{L}\p{N}]/u.test(bare))return
  const match=quoteSpans(text,bare)[0]
  if(match)return text.slice(match.start,match.end)
}

// The reviewer identifies the space semantically. Require source evidence rather
// than a dictionary of approved locations, so invented CG environments also qualify.
const bareBackdrop=/^(?:[冷暖深浅明亮暗纯单素灰银黑白粉墨红蓝黄青绿紫金橙棕色调系与在上下中内里的\s]|对比|光影|渐变|无缝|弧形|摄影|影棚|棚拍|棚内|棚景|拍摄|效果|背景纸?|幕布|色块|雾气|布光|留白|虚化|空间|环境|画面|干净|简洁|极简)+(?:$|[，,。；;])/u
const simpleSet=/简[洁单]|极简|单一|空白|空无一物|无环境|无缝|纯色|单色|素色|渐变|[黑白灰](?:底|色?影?棚)|色底|(?:全|纯)[黑白灰]|[黑白灰蓝红紫绿]色?背[景板]|simple|minimal|plain|seamless|solid.colou?r|monochrom|düz|sade|tek renk/iu
const settingTerm=/背景|背板|布景|场景|环境|空间|棚|底[色板]?|留白|back(?:ground|drop)|setting|studio|mek[aâ]n|arka plan/iu
const localSet=/首镜|尾镜|第[一二三四五六七八九十\d]+(?:个)?镜|开场|片头|片尾|仅.{0,5}(?:局部|特写)|\b(?:first|last|opening|closing) shot\b/iu
const wholeSet=/全片|全程|整片|整个广告|视频背景|从头到尾|throughout|whole film/iu
const denySet=/(?:不要|不用|无需|避免|拒绝|别用|不能|不得|禁止|不想|不使用|不采用|排除|\b(?:avoid|without|never|do not)\b).{0,10}$/iu
const productPhoto=/(?:商品|产品|单品|实物)(?:照(?:片)?|图)|(?:上传|参考)的?白底图|(?:product|packshot)\s+(?:photo|image)/iu

// Match requests against their own clause. A preceding shot heading can scope a
// setting across a comma, while a following shot direction cannot scope it retroactively.
function* wholeFilmSettingQuotes(brief,quote,fromReference){
  for(const sentence of brief.split(/[。！？!?;；\n]/u)){
    const spans=quoteSpans(sentence,quote)
    if(!spans.length)continue
    let shotOnly=false
    let offset=0
    for(const clause of sentence.split(/(?<=[,，])|(?=并且|并(?:全片|全程|整片)|同时|但是|另外)/u)){
      const index=offset
      offset+=clause.length
      if(wholeSet.test(clause))shotOnly=false
      if(localSet.test(clause))shotOnly=true
      if(shotOnly)continue
      for(const {start,end} of spans){
        const left=Math.max(start,index),right=Math.min(end,index+clause.length)
        if(right<=left)continue
        const excerpt=sentence.slice(left,right)
        const marker=(fromReference?settingTerm:simpleSet).exec(excerpt)
        if(!marker||!settingTerm.test(excerpt))continue
        const lead=sentence.slice(index,left+marker.index).split(/并且?|同时|但(?:是)?|另外/iu).at(-1)
        if(denySet.test(lead)||(!fromReference&&productPhoto.test(clause)&&!wholeSet.test(clause)))continue
        yield excerpt
      }
    }
  }
}

const shotHeading=/(?:【|\[|(?<=^|[\n。！？!?；;])[ \t]*(?:[-#*]+[ \t]*)?)(?:第[ \t]*[零一二三四五六七八九十\d]+[ \t]*镜(?:头)?|(?:分镜|镜头|shot)[ \t]*[零一二三四五六七八九十\d]+)[ \t]*(?:[：:】\]、）)]|(?=\r?\n))/giu
const audioCue=/(?:^|(?<=[。！？!?，,；;\n]))[ \t]*(?:(?:独立)?(?:画外)?旁白|画外音|音效|对白|环境声|拟音|voice[- ]?over|v\.?o\.?|sfx)[ \t]*(?:[（(][^）)\n]*[）)])?[ \t]*[:：][ \t]*(?:“[^”\n]*”|‘[^’\n]*’|「[^」\n]*」|『[^』\n]*』|"[^"\n]*"|(?:(?![，,][ \t]*(?:画面(?:描述)?|场景(?:设定)?|环境)[：:])[^。！？!?；;\n])*)/giu

function originalVisualShots(script){
  const headings=Array.from(script.matchAll(shotHeading))
  const shots=headings.length?[{text:script.slice(0,headings[0].index)},...headings.map((match,i)=>({
    heading:match[0],text:script.slice(match.index+match[0].length,headings[i+1]?.index),
  }))]:script.split(/\r?\n[ \t]*\r?\n/u).map(text=>({text}))
  // Keep an audio boundary so matching cannot join disjoint visual excerpts.
  return shots.filter(shot=>shot.text.trim()).map(({text,heading})=>({visual:text.replace(audioCue,'\u0000'),heading}))
}

function numberedVisualShots(script,brief){
  return storyScriptParts(script,brief).shots.map(text=>({visual:text.replace(audioCue,'\u0000')}))
}

function quotedScene(scene,shots,recover=false){
  for(const {visual,heading} of shots){
    const spaceQuote=sourceExcerpt(visual,scene.spaceQuote,heading)
    const relationQuote=sourceExcerpt(visual,scene.relationQuote,heading)
    if(!spaceQuote||!relationQuote)continue
    if(!recover)return {kind:'space',spaceQuote,relationQuote}
    if(!genericSceneCue(spaceQuote)&&!genericSceneCue(relationQuote))return {kind:'space',spaceQuote,relationQuote}
    const rows=visualExcerpts(visual,0)
    const space=rows.find(row=>grounds(row.text,spaceQuote)||grounds(spaceQuote,row.text))
    const relation=rows.find(row=>grounds(row.text,relationQuote))??
      rows.find(row=>grounds(relationQuote,row.text)&&likelyRelation(row.text)&&!likelySpace(row.text))
    const alternative=space&&relation&&recoverSpace(rows,space,relation)
    if(alternative)return {kind:'space',spaceQuote:alternative.text,relationQuote:genericSceneCue(relationQuote)?relation.text:relationQuote}
  }
}

// A focused reviewer can point at the source instead of reproducing two
// quotations verbatim. These IDs are scoped to this version of this script.
export function sceneReviewExcerpts(script,brief=''){
  return numberedVisualShots(script,brief).flatMap(({visual},shot)=>visualExcerpts(visual,shot))
}

function visualExcerpts(visual,shot){
  return visual.split(/[\u0000\r\n，,。；;！？!?]/u)
    .map(clause=>clause.trim().replace(/^(?:画面(?:描述)?|场景(?:设定)?|环境)[：:]\s*/u,''))
    .filter(clause=>/[\p{L}\p{N}]/u.test(clause))
    .map((text,i)=>({id:(shot+1)+'-'+(i+1),text}))
}

const cameraLabel=/^(?:(?:俯拍|仰拍|平拍|推镜|拉镜|特写|微距|近景|全景|中景|远景|广角|固定|机位|镜头|画面|空镜|切至|硬切|极近|大|小|正面|侧面|背面|低角度|高角度|正|侧|\s))+$/u
const productFraming=/^(?:(?:主推)?(?:产品|商品|单品|主体)(?:本身|外观|整体|局部|表面|轮廓|细节|的|正面|微距|极近|超近)*(?:特写|全景|近景)|(?:特写|全景|近景)(?:展示|呈现|拍摄)?(?:产品|商品|单品)(?:整体|轮廓|细节)?)$/u
function genericSceneCue(text){
  return bareBackdrop.test(text)||cameraLabel.test(text)||productFraming.test(text)
}

// These cues rank excerpts and resolve an ambiguous citation. They are not
// a vocabulary that an independently identified location or CG set has to use.
const landmark=/拱[廊门窗]|[窗廊]柱|窗[棂台框]|隧道|站台|桥墩|屋顶|台阶|阶梯|山脊|崖壁|栈道|长廊|展厅|门洞/u
const surface=/台面|墙面|墙体|侧墙|背墙|地面|地板|展台|石台|基座|立柱|顶棚|隔板|幕墙/gu
const spatialDetail=/纵深|延伸|围合|环绕|错落|层叠|向后收窄|由近[及到]远|连接|交错/u
const spatialLink=/置于|落[在向入进到]|放[在入上]|立[在于]|悬于|投[在向射]|倒影|映[在入上出]|映照|窗影|掠过|扫过|照亮|穿过|前景|前后纵深|沿着|沿[^，。]{1,8}(?:移动|滑过)|从[^，。]{1,12}(?:落进|穿入)/u

function likelySpace(text){
  return !genericSceneCue(text)&&(landmark.test(text)||
    (spatialDetail.test(text)&&new Set(text.match(surface)).size>=2))
}

function likelyRelation(text){
  return !genericSceneCue(text)&&spatialLink.test(text)
}

function shotId(row){return row.id.split('-')[0]}

export function sceneEvidenceCandidates(excerpts){
  const shots=new Map()
  for(const row of excerpts){
    const id=shotId(row)
    if(!shots.has(id))shots.set(id,{spaceIds:[],relationIds:[]})
    const group=shots.get(id)
    if(likelySpace(row.text))group.spaceIds.push(row.id)
    if(likelyRelation(row.text))group.relationIds.push(row.id)
  }
  return [...shots.values()].filter(group=>group.spaceIds.length&&group.relationIds.length)
}

function recoverSpace(rows,space,relation){
  if(!genericSceneCue(space.text)||!likelyRelation(relation.text))return
  const anchored=text=>landmark.test(text)||text.match(surface)||/窗影|树影|桥影/u.test(text)
  if(!anchored(relation.text))return
  // A wall/table depth cue can establish the spatial relation only when
  // the shot also explicitly places the subject within that set.
  if(spatialDetail.test(relation.text)&&!rows.some(({text})=>
    anchored(text)&&/(?:置于|放[在置]|摆[在放]|搁在|立[在于]|悬于|靠在)/u.test(text)))return
  // A generic label commonly introduces the following set. If it is
  // separated by a product insert, use only an unambiguous same-shot set.
  const index=rows.indexOf(space)
  const candidates=rows.filter(row=>row!==relation&&likelySpace(row.text))
  const adjacent=[rows[index+1],rows[index-1]].filter(row=>candidates.includes(row))
  if(adjacent.length===1)return adjacent[0]
  if(candidates.length===1)return candidates[0]
}

function excerptId(value){
  return typeof value==='string'?value.normalize('NFKC').trim().replace(/[‐‑–—]/gu,'-'):''
}

export function checkSceneEvidence(scene,script,brief='',references=[]){
  const kind=scene?.kind??((scene?.spaceQuote&&scene.relationQuote||scene?.spaceId&&scene.relationId)&&!scene.briefQuote?'space':
    scene?.briefQuote&&!scene.spaceQuote&&!scene.relationQuote?'simpleByRequest':undefined)
  if(kind==='space'){
    if(scene.spaceId!=null||scene.relationId!=null){
      const excerpts=sceneReviewExcerpts(script,brief)
      const space=excerpts.find(row=>row.id===excerptId(scene.spaceId)),relation=excerpts.find(row=>row.id===excerptId(scene.relationId))
      if(!space||!relation)throw new Error((space?'relationId':relation?'spaceId':'spaceId 或 relationId')+' 未匹配当前脚本的编号；请从 visualExcerpts 原样选取，或引用同一镜两处原文。')
      if(shotId(space)!==shotId(relation))throw new Error('spaceId '+space.id+' 与 relationId '+relation.id+' 分属不同镜头。请改为同一镜的场所原句和商品空间关系原句。')
      const missing='若全片仅有色调或棚景名称，返回 missingScene，给出可直接替换的原句与补全空间后的改文。'
      if(genericSceneCue(relation.text))throw new Error('relationId '+relation.id+'「'+relation.text+'」仅为环境或景别标签。请选择同一镜内描述商品位置、接触、遮挡或空间光影关系的原句。'+missing)
      if(!genericSceneCue(space.text))return {kind,spaceQuote:space.text,relationQuote:relation.text}
      const sameShot=excerpts.filter(row=>shotId(row)===shotId(space))
      const alternative=recoverSpace(sameShot,space,relation)
      if(alternative)return {kind,spaceQuote:alternative.text,relationQuote:relation.text}
      throw new Error('spaceId '+space.id+'「'+space.text+'」只描述布景风格或景别，请改引本镜具体场所、布景结构或 CG 空间的原句。'+missing)
    }
    // A review of a legacy draft can quote its original heading along with
    // the prose. Remove only a heading verified against that draft, then
    // require both resulting excerpts to occur in the same published shot.
    const cited=quotedScene(scene,originalVisualShots(script))??scene
    const evidence=quotedScene(cited,numberedVisualShots(script,brief),true)
    if(evidence)return evidence
  }
  const briefQuote=kind==='simpleByRequest'&&sourceExcerpt(brief,scene.briefQuote)
  if(briefQuote){
    const {referenceId}=scene
    for(const excerpt of wholeFilmSettingQuotes(brief,briefQuote,Boolean(referenceId))){
      if(!referenceId)return {kind:'simpleByRequest',briefQuote}
      const ref=references.find(ref=>(ref.kind==='scene'||ref.kind==='reference')&&ref.id===referenceId)
      const referenceQuote=ref&&sourceExcerpt([ref.name,ref.description].filter(Boolean).join('\n'),scene.referenceQuote)
      const numbers=[...excerpt.normalize('NFKC').matchAll(/(?:图(?:片)?|照(?:片)?|image|photo)\s*#?\s*(\d+)/giu)].map(m=>Number(m[1]))
      const sceneRefs=references.filter(ref=>ref.kind==='scene'||ref.kind==='reference')
      if(ref&&(numbers.includes(ref.number)||!numbers.length&&(excerpt.includes(ref.name)||sceneRefs.length===1&&/图|照片|photo|image|reference|referans/iu.test(excerpt)))&&
        referenceQuote&&simpleSet.test(referenceQuote)){
        return {kind:'simpleByRequest',briefQuote,referenceId,referenceQuote}
      }
    }
  }
  throw new Error('请逐案从当前脚本的一幅画面摘录可辨场所或 CG 结构的 spaceQuote 和商品与它的关系 relationQuote。仅有色调、扫光、棚纸或微距不算环境依据。全片简景须引用用户确切要求；如引用相应背景图，请给出其 referenceId 和描述原文 referenceQuote。若全片缺少这样的画面，返回 missingScene 及一处可直接使用的场景修改。')
}

export function storyReviewOutcome(item,story,brief){
  if(!item||typeof item!=='object'||Array.isArray(item))throw new Error('请逐案返回复核结论')
  if(item.type==='pass'||item.type==='advice'||(item.type===undefined&&item.issue===''))return 'pass'
  if(typeof item.issue!=='string'||!item.issue.trim())throw new Error('缺少方案复核结论。请明确返回 pass、advice，或指出脚本中的具体冲突。')
  if(vagueFinding.test(item.issue)||!grounds(story.script,item.quote))return 'unconfirmed'
  const mode=story.premiumTreatment
  switch(item.type){
    case 'productMismatch':
    case 'brandConflict':return 'conflict'
    case 'personInProductOnly':return mode==='productOnly'?'conflict':'unconfirmed'
    case 'independentPlot':return mode==='inUse'?'conflict':'unconfirmed'
    case 'missingPlot':return mode==='narrative'?'conflict':'unconfirmed'
    case 'audioConflict':return mode?'conflict':'unconfirmed'
    case 'missingScene':return mode?'conflict':'unconfirmed'
    case 'briefConflict':
      return grounds(brief,item.briefQuote)&&!generalCreativePreference.test(item.briefQuote)?'conflict':'unconfirmed'
    default:return 'unconfirmed'
  }
}

export function storyEditSuggestion(item,story,brief){
  if(item.type==='briefConflict'){
    const specified=/(?:^|[。！？!？;；\n])\s*(?:请|必须)?(?:把|将)\s*[「“『]([^」”』\n]+)[」”』]\s*(?:替换为|改[成为]|换成)\s*[「“『]([^」”』\n]+)[」”』]/gu
    for(const [,from,to] of brief.brief.matchAll(specified)){
      const exact=reviewedTextEdit(story.script,{from,to},item.quote)
      if(exact)return exact
    }
  }
  const proposed=reviewedTextEdit(story.script,item.edit,item.quote)
  // A replacement that appends to a still-visible forbidden human action
  // does not remove the conflict. Fall back to a clean product-only clause.
  if(item.edit!=null)return proposed&&(item.type!=='personInProductOnly'||!grounds(item.edit.to,item.quote))?proposed:undefined
  // Older reviews may only quote a human action in a product-only treatment.
  // Replace a complete offending clause, keeping any neighbouring product detail.
  if(item.type==='personInProductOnly'&&story.premiumTreatment==='productOnly'){
    const matches=quoteSpans(story.script,item.quote)
    if(matches.length===1){
      const {start,end}=matches[0],breaks=/[，,；;。！？!?\n]/u
      let left=start,right=end
      while(left>0&&!breaks.test(story.script[left-1]))left--
      while(right<story.script.length&&!breaks.test(story.script[right])&&!breaks.test(story.script[right-1]))right++
      const source=brief.product?.name||brief.briefReferences?.find(ref=>ref.kind==='product')?.name||brief.featuredSources?.[0]||'主推商品'
      return reviewedTextEdit(story.script,{from:story.script.slice(left,right),to:source+'单独入画，轮廓清晰'+(/[。！？!?]$/u.test(story.script.slice(left,right))?'。':'')},item.quote)
    }
  }
}

// A legacy reviewer can return final copy for a whole story. Inspect only new
// unquoted directions so a character can still voice an imperative as dialogue.
export function storyCorrectionInstruction(before,after){
  const sentences=text=>storyScriptParts(maskQuotes(text)).shots.flatMap(shot=>shot.split(/[。！？；;\n]+/u))
    .map(part=>part.trim().replace(/^(?:画面|开场|发展|收束与产品落点|收束|产品落点)[：:]\s*/u,'')).filter(Boolean)
  const previous=new Set(sentences(before.script))
  return ['title','angle','summary'].some(key=>after[key]!==before[key]&&isReviewInstruction(after[key]))||
    sentences(after.script).some(line=>!previous.has(line)&&isReviewInstruction(line))
}

export function editedStoryDraft(story,script){
  if(story.premiumTreatment)return {...story,script}
  // Conventional formats store labelled paragraphs in the published script
  // and use beats in the writer contract. Preserve its existing section titles.
  const paragraphs=text=>text.split(/\n\n(?=(?:开场|发展|收束与产品落点|收束|产品落点)：)/u)
  const before=paragraphs(story.script),after=paragraphs(script),steps=storySteps(story)
  if(before.length!==steps.length||after.length!==steps.length)return
  const beats={}
  for(const [i,step] of steps.entries()){
    const heading=before[i].match(/^[^\n：]+：/u)?.[0]
    if(!heading||!after[i].startsWith(heading)||!after[i].slice(heading.length).trim())return
    beats[step]=after[i].slice(heading.length)
  }
  return {...story,beats}
}
