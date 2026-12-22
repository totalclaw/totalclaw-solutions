import {assetBrandProducts,wornProducts} from './asset-brand.mjs'
import {assetMarkRecords,brandContext,brandMarkSubjects,markLiterals,processShotMarkText,stripBrandRule,visualBrandRule,writerBrandRule} from './brand-marks.mjs'
import {namedBriefPhotos} from './brief-product.mjs'
import {garmentPart,mentionsWearableItem,wearableItemKind} from './featured-items.mjs'
import {cutTimeline,shotWithPromptFraming} from './shot-cuts.mjs'

const surfaces=[
  ['chest',/前胸|胸前|胸口|胸部|胸襟|胸标|左胸|右胸|chest/iu],
  ['back',/后背|背部|后幅|后背板|后背片/u],
  ['sleeve',/袖口|袖筒|袖部|袖臂|袖标|衣袖|袖子/u],
  ['collar',/衣领|领口|领标|后领|帽口/u],
  ['head',/脸部|面部|眼部|眼睛|嘴唇|眼神|人脸|脸庞|脸颊|五官|只露脸/u],
  ['crown',/头顶|帽顶/u],
  ['waist',/腰部|腰间|腰侧|腰头/u],
  ['leg',/腿部|大腿|小腿|膝部/u],
  ['hem',/下摆|裙摆|裤脚/u],
  ['foot',/鞋底|鞋面|鞋舌|脚部|脚下/u],
  ['hand',/指尖|手指|手掌|手背|手部|手腕/u],
  ['cap',/瓶盖|瓶口|喷头/u],
  ['body',/瓶身|瓶腹|瓶肚/u],
  ['base',/瓶底|底座|灯座/u],
  ['dial',/表盘|表面刻度/u],
  ['strap',/表带|腕带/u],
  ['case',/充电[盒仓舱]|耳机[盒仓舱]|收纳盒/u],
  ['caseLid',/盒盖|[仓舱]盖/u],
  ['caseBody',/盒身|盒底|[仓舱]底/u],
  ['earpiece',/耳柄|耳机柄|耳塞|出音孔|音腔/u]
]
const parts=text=>surfaces.filter(([,pattern])=>pattern.test(text)).map(([part])=>part)
const productParts=new Set(['cap','body','base','dial','strap','case','caseLid','caseBody','earpiece','sleeve','collar','hem','foot'])

// Before asset IDs are assigned, a close-up often names a photographed part
// rather than the whole product. A wordmark alone cannot identify its owner.
export function photographedPartOwners(text,products){
  const removeLettering=prose=>prose.replace(/[「“"'‘『][^」”"'’』\n]+[」”"'’』]/gu,'')
  const cues=parts(removeLettering(text)).filter(part=>productParts.has(part))
  if(!cues.length)return
  const candidates=products.filter(product=>{
    const source=removeLettering([product.name,product.recognizedName,product.description,...(product.visibleMarks||[])].filter(Boolean).join('。'))
    const physical=parts(source)
    return cues.every(cue=>physical.includes(cue)||(['caseLid','caseBody'].includes(cue)&&/盒|充电[仓舱]/u.test(source)))
  })
  return candidates.length===1?candidates:[]
}
const front=/胸|正面|前幅|瓶身正标|front/iu
const rear=/后背|后幅|背面|后侧面|背影|背对镜头|背身|back view|rear view/iu
const forward=/正面|前侧面|面对镜头|面向镜头|转过身|转向镜头|front view/iu
const tight=/局部|微距|特写|只见|只拍|仅拍|仅见|仅框|只露|仅露|只取|只有|只显示|仅显示|只呈现|仅呈现|占满画面|填满画面|close[- ]?up|macro/iu
// Physically opposed surfaces stay distinct even within the same anatomical
// region. Seeing a foot does not by itself reveal which side of the shoe faces us.
const opposedSurfaces=[
  [/左胸/u,/右胸/u],
  [/鞋面|鞋背|鞋舌/u,/鞋底|大底|外底|底纹/u],
  [/表盘|表镜/u,/表底|底盖/u],
  [/盒盖|[仓舱]盖/u,/盒底|[仓舱]底/u],
  [/充电[盒仓舱]|耳机[盒仓舱]|盒盖|[仓舱]盖|盒底/u,/耳柄|耳机柄|出音孔/u],
  [/正标|正面/u,/背标|背面/u],
  [/上表面|顶面|顶部|瓶盖/u,/下表面|底面|底部|瓶底/u]
]
const wornSurfaces={
  上装:['后背','胸前','袖口','衣领','下摆'],整套服装:['后背','胸前','袖口','衣领','下摆'],
  下装:['裤脚','裙摆','腰部','腿部'],鞋子:['鞋面','鞋底'],帽子:['头顶'],手表:['表盘','表带'],
  手链:['手腕'],戒指:['手指'],手套:['手部'],袜子:['脚部'],眼镜:['眼睛'],腰带:['腰部']
}
const itemOffscreen=/^(?:本身|整体)?(?:完全|始终|仍然)?(?:不入[镜画]|不出[镜现]|在画外|留在画外|被遮住)/u
function oppositeSurface(fact,view){
  return opposedSurfaces.some(([a,b])=>a.test(fact)&&b.test(view)&&!a.test(view)||b.test(fact)&&a.test(view)&&!b.test(view))
}

function shotFrames(shot,openingOnly){
  const coverage=shot.review?.coverage||shot.coverage||{}
  const opening=coverage.opening||shot.opening
  if(openingOnly&&opening)return [opening]
  const cuts=shot.cuts||[],beats=shot.beats||[]
  if(openingOnly)return [cuts[0]||{visual:beats[0]?.visual||shot.visual,framing:beats[0]?.framing||shot.framing}]
  if(cuts.length>1)return cuts
  const textFrames=beats.length?beats.map(b=>({visual:b.visual,framing:b.framing||shot.framing})): [shot]
  return [opening,...textFrames,coverage.closing].filter(Boolean)
}

// A close-up may focus on the earbud while the front of its case remains
// visible behind it. Only explicit in-frame placement can add a second surface.
function visibleSecondarySurface(fact,frame){
  const region=parts(fact)
  if(!region.length)return false
  return String(frame.visual||'').split(/[，,。；;\n]/u).some(clause=>{
    if(!/前景|中景处|背景|后景|远景处|焦外|画面边缘|一同入画|同时入画|同框|后方|foreground|background/iu.test(clause)||
      /不入[画镜]|不出[镜现]|未入[镜画]|[镜画]外|不可见|看不见|未见|遮挡|遮住|挡住|移出|只剩.{0,8}轮廓/u.test(clause))return false
    const depicted=parts(clause)
    if(!region.some(part=>depicted.includes(part))||oppositeSurface(fact,clause))return false
    return (!front.test(fact)||front.test(clause))&&(!rear.test(fact)||rear.test(clause))
  })
}

function visibleInFrame(fact,frame,ownerIds,products){
  const text=[frame.part,frame.visual,frame.framing].filter(Boolean).join('，')
  if(/纯空[镜景]|空[镜景][，。；\s]*(?:只[有见]|仅见)|无人物[与和、及]+(?:商品|道具)|(?:^|[，,。；;])\s*(?:商品|产品|道具)(?:均|一律|全程)?(?:不入镜|不入画|留在画外)/u.test(text))return false
  const narrow=/局部|微距/u.test(frame.crop||'')||tight.test(frame.framing||'')||tight.test(text)
  if(frame.assetId&&narrow&&!ownerIds.has(frame.assetId))return false
  if(narrow&&!frame.assetId){
    const named=products.filter(p=>text.includes(p.name)||mentionsWearableItem(text,wearableItemKind(p)))
    if(named.length&&!named.some(p=>ownerIds.has(p.id)))return false
  }
  const region=parts(fact)
  if(!region.length&&!front.test(fact)&&!rear.test(fact))return true
  // Explicit occlusion applies only to the named surface. Arm movement, or
  // a mere mention of a second body part, does not hide the other surfaces.
  const covered=text.match(/(?:左胸|右胸|前胸|胸口|胸前|袖口|瓶身|表盘)(?:处|位置|部位|字标|标识)?(?:完全|始终|仍然|仍)?(?:被[^，。；]{0,10}(?:遮挡|遮住|挡住|遮盖)|(?:在|留在|位于)?(?:画外|画[框面]外)|不可见|不入画|看不见)/u)
  if(covered&&!oppositeSurface(fact,covered[0])&&parts(covered[0]).some(p=>region.includes(p)))return false
  if(narrow&&visibleSecondarySurface(fact,frame))return true
  if(front.test(fact)&&(frame.view?rear.test(frame.view):rear.test(text)&&!forward.test(text)))return false
  if(rear.test(fact)&&(frame.view?forward.test(frame.view):forward.test(text)&&!rear.test(text)))return false
  if(!narrow||!region.length)return true
  // For a reviewed crop, 'part' names precisely what fits. Free-text cues
  // are intentionally conservative when the frame might contain both parts.
  const crop=frame.part&&frame.part!=='整体'?frame.part:text
  if(oppositeSurface(fact,crop))return false
  if(/手腕|腕部/u.test(crop)&&region.some(part=>part==='dial'||part==='sleeve'))return true
  const inFrame=parts(crop)
  return !inFrame.length||region.some(part=>inFrame.includes(part))
}

// A hidden inscription can still belong to a visible product. Recover original
// photos according to the physical item in the crop, independently of its ink.
export function visibleWornProducts(shot,refs,assets){
  const offscreen=new Set(shot.review?.offscreenProductIds||shot.offscreenProductIds||[])
  const frames=shotFrames(shotWithPromptFraming(shot),false)
  const products=assets.filter(a=>a.type==='prop')
  const visible=new Set()
  for(const actor of refs.filter(a=>a.type==='character'))for(const item of wornProducts(actor,assets)){
    if(offscreen.has(item.id)||visible.has(item))continue
    const part=garmentPart(item),kind=wearableItemKind(item)
    const names=[item.name,kind,...(part==='上装'?['衣服','外套','上衣','服装']:[])].filter(Boolean)
    const ownerIds=new Set([actor.id,item.id])
    const inFrame=frame=>{
      const crop=[frame.part,frame.visual,frame.framing].filter(Boolean).join('，')
      if(crop.split(/[，,。；;]/u).some(clause=>names.some(name=>clause.includes(name)&&itemOffscreen.test(clause.split(name).at(-1)))))return false
      const named=names.some(name=>crop.includes(name))
      const surfaces=wornSurfaces[kind]||wornSurfaces[part]
      if(!surfaces)return (named||!tight.test(crop)&&!/局部|微距/u.test(frame.crop||''))&&visibleInFrame('',frame,ownerIds,products)
      const focus=frame.part||((tight.test(frame.framing)&&parts(frame.framing).length)?frame.framing:undefined)
      const framed=focus?{...frame,part:focus}:frame
      return surfaces.some(surface=>visibleInFrame(surface,framed,ownerIds,products))
    }
    if(frames.some(inFrame))visible.add(item)
  }
  return visible
}

function boundProductMarks(project,refs,{detailMarks=[],includeCropEvidence=true}={}){
  const assets=project.assets||refs
  const photos=project.briefReferences||namedBriefPhotos(project)
  const owners=new Map()
  for(const ref of refs){
    for(const item of ref.type==='prop'?[ref]:wornProducts(ref,assets)){
      if(!owners.has(item))owners.set(item,new Set([item.id]))
      owners.get(item).add(ref.id)
    }
  }
  const records=[]
  for(const [item,ids] of owners){
    let products=assetBrandProducts(item,assets,photos,project,undefined,{includeCropEvidence})
    // reviewInput stripped the local original and its crop coordinates. Its
    // verified labels still describe this asset, even if it retains a former ID.
    if(!item.url&&item.hasImage&&Array.isArray(item.productPhotoMarks)){
      products=[{...products[0],name:item.name,marks:item.productPhotoMarks,
        ...(Array.isArray(item.supersededPhotoMarks)&&{supersededPhotoMarks:item.supersededPhotoMarks})}]
    }
    const photographed=detailMarks.filter(detail=>detail.assetId===item.id).map(detail=>detail.label)
    if(photographed.length){
      const marks=[...new Set([...products.flatMap(p=>p.marks),...photographed])]
      products=[{...products[0],name:item.name,marks}]
    }
    for(const record of assetMarkRecords(project,products)){
      records.push({record:{...record,assetId:item.id},ids})
    }
  }
  const products=[...owners.keys()]
  // A second, unmarked product is still an identifiable owner. Keep its
  // name so an old line cannot transplant a sibling product's lettering.
  if(records.length)for(const [item,ids] of owners){
    if(!records.some(({record})=>record.assetId===item.id)){
      records.push({ids,record:{assetId:item.id,name:item.name,kind:wearableItemKind(item),observed:[],instructions:[]}})
    }
  }
  return {products,records}
}

// Finishing a crop for these same pixels only enriches the renderer's references.
// Receipts follow the uploaded product and its authored appearance, independent of framing.
export function shotProductMarkBasis(project,refs){
  const {records}=boundProductMarks(project,refs,{includeCropEvidence:false})
  return records.map(({record})=>({...record,suppressed:[]}))
}

export function shotBrandContext(project,shot,refs,openingOnly=false,text,detailMarks=[],{includeCropEvidence=true}={}){
  shot=shotWithPromptFraming(shot,text)
  const markSubjects=brandMarkSubjects(project,refs)
  const context={...brandContext(project),...(markSubjects.length?{markSubjects}:{})}
  const offscreen=new Set(shot.review?.offscreenProductIds||shot.offscreenProductIds||[])
  const {products,records}=boundProductMarks(project,refs,{detailMarks,includeCropEvidence})
  const inFrames=frames=>records.map(({record,ids})=>{
    const visible=fact=>!offscreen.has(record.assetId)&&(!frames.length||frames.some(frame=>visibleInFrame(fact,frame,ids,products)))
    const {observed,instructions}=record
    return {...record,observed:observed.filter(visible),instructions:instructions.filter(visible),
      suppressed:[...observed,...instructions].filter(fact=>!visible(fact))}
  })
  const productMarks=inFrames(shotFrames(shot,openingOnly))
  if(openingOnly||!records.length||!(shot.cuts?.length>1))return {...context,productMarks}
  const cutMarks=cutTimeline(shot.cuts).map(cut=>({start:cut.start,end:cut.end,productMarks:inFrames([cut])}))
  return {...context,productMarks,cutMarks}
}

const picturePriority='每个商品只沿用自己的参考图及第一步指定的实物印字。按当前机位、裁切和遮挡，仅在原部位可见时保留原文、颜色、位置、大小与方向。背面、画外或被遮住的部位不补画，不为露标改变构图。'
const narrativeRule='商品原有标识不用于字幕、旁白、独立品牌落版或其他商品；这些露出仅依第一步创意原文。'
export function shotWriterBrandRule(context){
  return context.productMarks?.length?picturePriority+' 本镜 productMarks 按商品列出可用的 observed 和 instructions；suppressed 中的标识留在画外。无对应依据时不自行添加标识。'+narrativeRule:writerBrandRule
}

function processTimedText(text,context,validate){
  if(!context.cutMarks?.length)return processShotMarkText(text,context,{validate})
  let active=context
  return stripBrandRule(text).split('\n').map(line=>{
    if(/^\s*---\s*$/u.test(line))active=context
    const interval=line.match(/^\s*(\d+(?:\.\d+)?)\s*[–—~-]\s*(\d+(?:\.\d+)?)\s*(?:秒|s)/iu)
    if(interval){
      const cut=context.cutMarks.find(c=>c.start===Number(interval[1])&&c.end===Number(interval[2]))
      active=cut?{...context,productMarks:cut.productMarks}:context
    }
    return processShotMarkText(line,active,{validate})
  }).join('\n').trimEnd()
}
export function shotBrandBody(text,context){
  return processTimedText(text,context,false)
}
export function checkShotBrand(value,context){
  if(typeof value==='string')processTimedText(value,context,true)
  else if(value&&typeof value==='object')for(const field of Object.values(value))checkShotBrand(field,context)
}
export function withShotBrand(text,context){
  const body=shotBrandBody(text,context)
  if(!context.productMarks?.length)return body+'\n\n---\n\n画面品牌规范：'+visualBrandRule(context)
  const facts=context.productMarks.filter(r=>r.observed.length||r.instructions.length).map(r=>
    r.name+'：'+[...r.observed,...r.instructions].join('；')+'。')
  const scope=context.brandMarkSource?'创意明确指定的独立露出限于原文'+JSON.stringify(context.brandMarkSource)+'的范围。':''
  const timed=(context.cutMarks||[]).map(cut=>{
    const parts=cut.productMarks.flatMap(r=>r.observed.concat(r.instructions).map(fact=>r.name+'的实物细节「'+fact+'」'))
    return cut.start+'–'+cut.end+' 秒：'+(parts.length?'按该段可见部位呈现'+parts.join('、'):'保持该段原取景，画外标识不入画')+'。'
  })
  return body+'\n\n---\n\n画面品牌规范：'+(timed.length?timed:facts).join('')+picturePriority+narrativeRule+scope
}

export function withStillBrand(text,context){
  const body=shotBrandBody(text,context).trim()
  if(!context.productMarks?.length)return body
  const extras=context.productMarks.flatMap(r=>{
    const inText=(fact,prose)=>{
      if(prose.includes(fact))return true
      const words=markLiterals(fact)
      if(!words.length||!words.every(word=>prose.includes(word)))return false
      const sideOrColor=fact.match(/(?:左|右)胸|[黑白红绿黄蓝青橙紫银金粉灰棕]色/gu)||[]
      return sideOrColor.every(word=>prose.includes(word))&&parts(fact).every(part=>parts(prose).includes(part))
    }
    const details=r.observed.filter(fact=>!inText(fact,body))
    for(const instruction of r.instructions){
      if(inText(instruction,body+' '+r.observed.join(' ')))continue
      // Brief instructions can include a shot list or promotion request.
      // For a still, keep just the literal inscription and its physical site.
      const quote=instruction.match(/[「“『"]([^」”』"\n]+)[」”』"]/u)?.[1]
      const source=context.brandMarkSource
      const sourceWords=source&&instruction.includes(source)?markLiterals(source):[]
      const bareSource=source&&source!==instruction&&instruction.includes(source)&&/^[\p{L}\p{N} .&’-]{1,60}$/u.test(source)?source:''
      const words=[quote,...sourceWords,bareSource,...markLiterals(instruction)].filter(word=>word&&!/^(?:TVC|HDR|UHD|4K|8K|4A|logo)$/iu.test(word))
      if(!words.length)continue
      const location=instruction.match(/左胸|右胸|胸前|胸口|袖口|领口|鞋舌|瓶身|瓶盖|表盘|灯座|正面|背面/u)?.[0]||'表面'
      const color=instruction.match(/[黑白红绿黄蓝青橙紫银金粉灰棕]色/u)?.[0]||''
      details.push(location+'带有'+color+'「'+words[0]+'」字样')
    }
    return details.length?[r.name+'，'+[...new Set(details)].join('，')+'。']:[]
  })
  return extras.length?body.replace(/[。；，]?$/u,'。')+extras.join(''):body
}
