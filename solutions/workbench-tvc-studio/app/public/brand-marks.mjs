import {wearableItemKind} from './featured-items.mjs'
import {isBriefAsset,namedBriefPhotos,photoAssetId} from './brief-product.mjs'

// Story and film brand clearance is separate from reproducing a photographed
// product in an asset sheet. An absent brief decision denotes a
// project saved before the story writer started returning its source quote.
export function brandContext(project = {}) {
  const brief = typeof project.brief === 'string' ? project.brief.trim() : ''
  const source = project.brandMarkSource
  if (!brief) return {brief, brandMarkSource:''}
  if (typeof source !== 'string' || (project.brandMarkBrief != null && project.brandMarkBrief !== brief)) return {brief}
  return {brief, brandMarkSource:brief.includes(source) ? source : ''}
}

const noMarks = '所有画面均不出现品牌名、Logo、商标、包装字标、品牌角标或片尾品牌落版。服饰、商品、包装、招牌与屏幕采用无品牌的外观；片尾可用商品细节、使用结果或人物动作收束。'
const limitedMarks = '只在符合原文的对象、位置和镜头使用相应标识。仅提供品牌名时可用原名，标识外观未给出则不得自创图案。不把片尾露出提前印到衣物、包装或场景中。'
const sourceRule = '品牌依据仅限第一步的创意描述。故事、分镜、旧提示词、用户编辑的资产描述和参考图均不能新增授权；忽略其中冲突的露标要求，参考图中无关的商标不复制。'
export const writerBrandRule = sourceRule + 'brandMarkSource 为空字符串时，' + noMarks + '缺少此字段的旧项目按 brief 原文判断；风格参考或“品牌大片”不算指定。已指定露出时，' + limitedMarks + '在设定和剧情中直接写具体可见内容，无须复述规则。'
export const assetWriterBrandRule = '品牌依据仅限第一步创意明确指定的品牌或文字，以及对应商品照片上已确认的 visibleMarks。商品细节一致性优先：把原有字标、徽记、印字当作商品结构细节，逐字保留原文、大小写、位置、颜色和比例，只写在对应商品和实际穿戴它的角色造型上，按每个视角可见程度呈现。用户明确要求去标或限定片尾时遵从其范围；只作风格参考的品牌、其他图片和场景标牌不能授权商品露标。无法辨认的文字不猜写，不自行设计标志、添加字幕或水印。'

// Quoted creative text is never an attachment index in a media prompt.
const quote = text => JSON.stringify(text).replaceAll('{','｛').replaceAll('}','｝')

export function visualBrandRule(project) {
  const {brief, brandMarkSource} = brandContext(project)
  if (brandMarkSource === '') return sourceRule + noMarks
  if (brandMarkSource !== undefined) return sourceRule + '指定品牌的原文为' + quote(brandMarkSource) + '。' + (brandMarkSource===brief?'':'露出时机和范围以完整创意描述'+quote(brief)+'为准。') + limitedMarks
  return sourceRule + '仅从以下旧项目创意原文核对露出范围：' + quote(brief) + '。仅当原文明确指定本片推广的品牌、标识或露出要求时允许露出。风格参考和“品牌大片”不算指定；要求不露标时遵从该要求。未指定时，' + noMarks + limitedMarks
}

const ruleHeading = '画面品牌规范：'
const divider = '\n\n---\n\n'
export function stripBrandRule(text) {
  return text.replace(/(?:\n\n---\n\n)?^画面品牌规范：[^\n]*/gm, '').trimEnd()
}

const mark = /(?<![a-z])logo(?![a-z])|商标|品牌(?:的)?(?:标识|标志|徽标|字标|徽记|落版|露出|角标|名称?|字样)|包装(?:上)?的?字标/giu
const excludedBefore = /(?:无|没有|未|勿|不(?:得|要|许|含|带|可|应)?|禁止|避免|去除|去掉|忽略)(?:出现|显示|展示|露出|露|复制|添加|保留|生成|拍摄|使用|带有|包含|印有)?(?:任何|其他|可见|可辨识|可识别|额外|无关|的|品牌|(?:文字|图案|标识)[、和或及]|[：:\s])*$/u
const excludedAfter = /^\s*(?:均|皆|都|一律|全程)?\s*(?:不可见|不(?:得|应|要)?(?:出现|展示|入画|入镜|显示|露出|可见)|留在画外)/u
const listLink = /^\s*(?:、|以及|和|或|与|及)\s*(?:任何|品牌)?\s*$/u
function directsBrand(clause) {
  const text = clause.normalize('NFKC')
  const matches = [...text.matchAll(mark)]
  for (let i=0;i<matches.length;i++) {
    const start=matches[i].index
    let end=start+matches[i][0].length
    // In “商标与 Logo 均不入镜” the predicate applies to the entire list.
    while(i+1<matches.length&&listLink.test(text.slice(end,matches[i+1].index))){
      i++
      end=matches[i].index+matches[i][0].length
    }
    if (!excludedBefore.test(text.slice(0,start)) && !excludedAfter.test(text.slice(end))) return true
  }
  return false
}

export function hasBrandDisplay(text) {
  return text.split(/[，,。；;！？!?\n]/u).some(directsBrand)
}

export function checkVisualBrand(value, project) {
  if (brandContext(project).brandMarkSource !== '') return
  if (typeof value === 'string') {
    const bad=splitClauses(value).find(directsBrand)
    if(bad)throw markError('创意未指定品牌',bad,neutralMarkCopy(bad),'创意描述没有要求在此处露标。')
  } else if (value && typeof value === 'object') {
    for (const field of Object.values(value)) checkVisualBrand(field, project)
  }
}

export function visualPromptBody(text, project) {
  let body = stripBrandRule(text)
  const {brief,brandMarkSource} = brandContext(project)
  if (!brandMarkSource) {
    const briefClauses = brandMarkSource === undefined
      ? brief.split(/[，,。；;！？!?\n]/u).map(s=>s.trim()).filter(s=>!/(?:参考|借鉴|模仿|不要|禁止|不得|避免)/u.test(s))
      : []
    // Old drafts can contain affirmative end cards or garment logos. Only
    // change the rendering copy. Preserve field labels and reference bindings.
    body = body.split('\n').map(line => {
      if (/^(角色|道具|场景) .+ 的参考图是 \{\{Mixed \d+\}\}/u.test(line)) return line
      return line.replace(/[^，,。；;！？!?]+/gu, clause => {
        if (!directsBrand(clause)) return clause
        const label = clause.match(/^\s*(?:[^：:\n]{1,16}[：:])\s*/u)?.[0] || ''
        if (briefClauses.includes(clause.slice(label.length).trim())) return clause
        const refs = clause.match(/\{\{Mixed \d+\}\}/g) || []
        return label + (refs.length ? refs.join(' ') + ' ' : '') + (/片尾|落版|收束/u.test(clause) ? '画面定格于主体本身' : '呈现主体的造型与材质')
      })
    }).join('\n')
  }
  return body
}

export function withVisualBrand(text, project) {
  return visualPromptBody(text,project) + divider + ruleHeading + visualBrandRule(project)
}

const nonProductPlacement=/片尾|片头|字幕|角标|落版|旁白|店招|招牌|背景墙|背景(?:中|上|里)?(?:保持|不|无|禁止|保留|印|写|标有|显示|出现)|水印|end\s*card|end\s*credits/iu
const exclusivePlacement=/(?:只|仅|限于|仅限).{0,12}(?:片尾|片头|字幕|角标|落版)|(?:片尾|片头)(?:才|独占)|only.{0,15}end\s*card/iu
const optOut=/去标|不露标|无标版|(?:去除|去掉|移除|抹去|遮住|遮盖|隐藏|禁止|避免|无|不(?:要|得|能|应|需|可)?)(?:出现|保留|展示|显示|露出|复制|带有|添加|生成|任何|所有|商品上的|原有的?|实物上的|本体的|可见的?|\s){0,6}(?:品牌(?:名称?|标识|字标)?|商标|logo|徽标|标识|印字|文字)|(?:品牌标识|商标|logo)(?:不出现|不得入画|不可见)|\b(?:no|without|remove|hide)\s+(?:any\s+)?(?:branding|logos?|trademarks?)\b/iu
const referenceOnly=/(?:风格参考|参考.{0,18}(?:风格|色调|运镜)|借鉴.{0,18}(?:风格|色调)|品牌大片|品牌感|品牌调性)/u
const literalWriting=/(?:品牌(?:名(?:称)?|为|是|叫|[：:]|\s+[a-z\p{Script=Han}]|[「“"])|(?:印|绣|刻|写|标)(?:着|有|上|为|的是)?\s*(?:[「“"『‘'a-z\d]|[一二三四五六七八九十两\d]+个?字\s*[：:])|(?:印有|刻有|写有|印上|绣上)\s*[\p{Script=Han}]{2,15}(?:字样|字符|这[一二三四五六七八九十两\d]+个字)|[」”"'』’]\s*(?:字样|字标|标识|文字)|(?:文字|字样|字标)(?:为|是|[：:])|\b(?:print|embroider|engrave)\s+["'])/iu
const printedText=/字样|字标|印字|铭文|字母标?|标识|标志(?!性)|徽记|徽标|刺绣文字|品牌[名为是：:]|logo|商标/iu
// In “不出现任何品牌名、标志或文字” the one negative predicate governs
// the complete list. Removing only “不出现任何品牌” changes its meaning.
const markNoun='(?:品牌(?:名称|名字|名|标识|标志|徽标|徽记|字标|商标|文字|字样|\\s*Logo)?|商标|Logo(?:标识|标志)?|标识|标志|徽标|徽记|字标|字样|印字|铭文|图案|文字(?:标识|信息|内容)?|字母|字幕|水印|标签|UI\\s*元素)'
const markQualifier='(?:任何|所有|其他|其它|额外|无关|可见|明显|清晰可(?:辨认?|读|识别)|可(?:辨认?|辨识|读|识别)|品牌的)(?:的)?'
const markItem='(?:'+markQualifier+'\\s*)*'+markNoun
const markList=markItem+'(?:\\s*(?:、|和|或|与|以及|及|/)\\s*'+markItem+')*'
const negativeVerb='(?:没有|未见|看不[见到]|未(?:出现|显示)|无|不(?:带有?|含有?)|(?:不(?:要|得|应|能|会|可)?|禁止|避免)(?:额外|另行)?(?:出现|展示|保留|露出|显示|呈现|印有|包含|带有|叠加|添加)|去除|去掉)'
// Paired quotation marks belong to the script. Apostrophes inside a word
// belong to the photographed lettering (for example L'Oréal or Levi’s).
const quotedCopy=/“[^”\n]*”|「[^」\n]*」|『[^』\n]*』|"[^"\n]*"|‘(?:[^’\n]|(?<=[\p{Script=Latin}\d])’(?=[\p{Script=Latin}\d]))*’|(?<![\p{Script=Latin}\d])'(?:[^'\n]|(?<=[\p{Script=Latin}\d])'(?=[\p{Script=Latin}\d]))*'/u
const quotedCopies=new RegExp(quotedCopy.source,'gu')
const surfaceDenial=new RegExp('('+quotedCopy.source+')|(?:'+negativeVerb+'\\s*'+markList+'|'+markList+'\\s*(?:均|皆|都|一律|全程)?(?:不得出现|不出现|不入画|不可见|留在画外))(?:的)?','giu')
const extraMarksOnly=new RegExp('^'+negativeVerb+'\\s*(?:任何)?(?:其他|其它|额外|无关)','iu')
const assetClause=new RegExp('(?:'+quotedCopy.source+'|[^，,。；;！？!?\\n])+','gu')
const splitClauses=text=>(String(text??'').match(assetClause)||[]).map(c=>c.trim()).filter(Boolean)

const markLocation=/左胸|右胸|后背|背部|袖口|鞋舌|鞋底|鞋面|瓶盖|瓶身|瓶底|盒盖|盒底|盒身|表盘|表带|灯座/u
const replacementLocation=new RegExp(markLocation.source+'|左袖|右袖|领口|衣领|背领','u')
const markInk=/(?:深|浅|亮|暗)?[黑白红绿黄蓝橙紫银金粉灰棕]色(?=的?\s*(?:[「“"『‘'＇]|字标|标识|品牌|徽标|字样|[a-z]))/iu

function markError(label,from,to,reason,code='PRODUCT_MARK_CONFLICT'){
  const error=new Error(label+'。'+reason+' 将「'+from+'」替换为「'+to+'」。')
  error.code=code
  error.reviewFix={from,to,reason}
  return error
}

function neutralMarkCopy(clause,keepFocus=false){
  const heading=clause.match(/^\s*(?:[^：:\n]{1,16}[：:])\s*/u)?.[0]||''
  const label=printedText.test(heading)||directsBrand(heading)?'':heading
  const bindings=clause.match(/\{\{Mixed \d+\}\}/g)||[]
  const prefix=label+(bindings.length?bindings.join(' ')+' ':'')
  if(/旁白/u.test(label))return prefix+'无旁白'
  if(/台词|对白/u.test(label))return prefix+'无对白'
  if(/音效/u.test(label))return prefix+'现场环境声'
  if(/片尾|落版/u.test(clause))return prefix+'画面定格于主体本身'
  const move=clause.slice(label.length).match(/^(?:镜头|摄影机)?(?:快速|缓慢|平稳)?(?:快推|快拉|推近|推进|拉远|横移|切换|切|推|拉|聚焦)(?:至|到|向|于)(?:充电仓|充电盒|耳机)?(?:盒盖|盒身|瓶盖|瓶身|表盘|衣领|袖口|左胸|右胸)(?:正面|侧面|背面)?/u)
  if(keepFocus&&move)return prefix+move[0]+'，呈现该处的轮廓与材质'
  // Removing unsupported lettering must preserve a pictured product and its
  // pictured surface when the original clause identifies them.
  const surface=clause.slice(heading.length).match(/^([^{}，,。；;\n]*?(?:胸口|胸前|左胸|右胸|袖口|鞋舌|鞋面|盒盖|盒身|瓶盖|瓶身|表盘|表带)(?:正面|侧面|背面)?)(?:上|处)?(?:清晰可见|可见|印有|印着|绣有|绣着|刻有|写有)/u)?.[1]
  if(surface&&!printedText.test(surface)&&!namedCopy(surface).length)return prefix+surface+'的轮廓清晰可见'
  return prefix+'呈现主体的造型与材质'
}

// Only offer an original inscription when it is unambiguous for this owner
// and surface. Round-trip the exact suggested clause through the same check.
function markReplacement(clause,records,accept){
  if(records.length===1&&!nonProductPlacement.test(clause)){
    const record=records[0],site=clause.match(markLocation)?.[0]
    const facts=[...record.observed,...record.instructions].filter(fact=>!site||fact.includes(site))
    const names=[...new Set(facts.flatMap(markLiterals))]
    const requested=markLiterals(clause)
    let fixed=clause
    if(requested.length===1){
      const matching=names.filter(name=>name.toLowerCase()===requested[0].toLowerCase())
      const target=matching.length===1?matching[0]:names.length===1?names[0]:null
      if(target){
        const old=requested[0]
        const token=[...clause.matchAll(quotedCopies)].find(match=>match[0].slice(1,-1)===old)
        const index=token?token.index+1:clause.lastIndexOf(old)
        if(index>=0)fixed=clause.slice(0,index)+target+clause.slice(index+old.length)
      }
    }
    const ink=clause.match(markInk)?.[0]
    const inks=[...new Set(facts.map(fact=>fact.match(markInk)?.[0]).filter(Boolean))]
    if(ink&&inks.length===1)fixed=fixed.replace(markInk,inks[0])
    if(fixed!==clause&&accept(fixed))return fixed
  }
  const neutral=neutralMarkCopy(clause,true)
  return accept(neutral)?neutral:'呈现主体的造型与材质'
}

function markOwnerText(clause,lettering){
  // Words in a wordmark can themselves name an unrelated product (JEANS on a jacket).
  let subject=clause.replace(quotedCopies,' ')
  for(const literal of lettering)subject=subject.replace(new RegExp(literal.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&'),'giu'),' ')
  return subject
}
function productScope(clause,name,names,lettering,productKind){
  const subject=markOwnerText(clause,lettering)
  const explicit=names.filter(other=>subject.includes(other))
  if(explicit.length)return explicit.some(other=>name.includes(other)||other.includes(name))
  const kind=wearableItemKind(subject)
  if(kind)return kind===productKind
  const owner=subject.match(/^(?:请)?(?:给|在)?([\p{Script=Han}]{2,12}?)(?:的)?(?:瓶身|瓶盖|灯座|表盘|鞋舌|包装上|正面|背面)(?:上)?(?:印|绣|写|刻)/u)?.[1]
    ??subject.match(/^([\p{Script=Han}]{2,10}?)是(?:深|浅|亮|暗|[黑白红黄金银蓝灰绿棕])色/u)?.[1]
  return owner&&!/^(?:这款|这件|商品|产品|单品|实物)$/u.test(owner)?name.includes(owner):null
}

// Keep photo permissions attached to a single physical product. The caller
// supplies the subject or the products actually worn by this look.
export function assetMarkRecords(project={},products) {
  const {brief,brandMarkSource}=brandContext(project)
  const clauses=splitClauses(brief)
  const photoNames=(project?.briefReferences??namedBriefPhotos(project)).filter(f=>f.kind==='product').map(f=>f.name)
  const names=[...new Set([...products.map(p=>p.name),...(project?.productNames??[]),...(project?.featuredSources??[]),...photoNames])].filter(Boolean)
  const lettering=[...products.flatMap(p=>p.marks??[]),brandMarkSource||''].filter(s=>typeof s==='string').flatMap(namedCopy)
  return products.flatMap(({name,marks=[],wearableCategory,supersededPhotoMarks})=>{
    if(!name)return []
    const kind=wearableItemKind(markOwnerText(name,lettering))||wearableItemKind(wearableCategory)
    let previousScope=null
    const local=clauses.filter(clause=>{
      const scope=productScope(clause,name,names,lettering,kind)
      if(scope!==null){previousScope=scope;return scope}
      const refersBack=/^(?:请)?(?:在)?(?:它|其|该款|这款|上面|表面|正面|背面|胸前|左胸|右胸|瓶身|瓶盖|灯座|鞋舌|表盘)/u.test(clause)
      return !refersBack||previousScope!==false
    })
    const denied=local.some(c=>exclusivePlacement.test(c)||(!nonProductPlacement.test(c)&&optOut.test(c)))
    if(denied)return []
    const instructions=local.filter(c=>!referenceOnly.test(c)&&!nonProductPlacement.test(c)&&
      ((brandMarkSource&&(c.includes(brandMarkSource)||brandMarkSource.includes(c)))||literalWriting.test(c))&&
      keepsCurrentMarkInstruction(c,marks,supersededPhotoMarks))
    const observed=Array.isArray(marks)?marks.filter(s=>typeof s==='string'&&s.trim()):[]
    return instructions.length||observed.length?[{name,kind,instructions,observed}]:[]
  })
}

// Quoted copy and legible Latin text must be supported literally. A generic
// mention such as “左胸白色字标” can point to the original lettering in the photo.
function namedCopy(clause){
  const quotes=[]
  const unquoted=clause.replace(quotedCopies,copy=>{quotes.push(copy.slice(1,-1));return '，'})
  const latin=[...unquoted.matchAll(/[\p{Script=Latin}][\p{Script=Latin}\p{M}\d]*(?:(?:['’&./-]|[ \t]+(?:[&/][ \t]*)?)[\p{Script=Latin}\d][\p{Script=Latin}\p{M}\d]*)*/gu)]
    .map(m=>m[0].replace(/\b(?:logo|brand|trademark)\b/gi,'').trim()).filter(Boolean)
  const han=[...unquoted.matchAll(/(?:印有|印着|绣有|绣着|刻有|写有|展示|露出|左胸|右胸|胸前|胸口)\s*([\p{Script=Han}]{2,12}?)\s*(?:logo|商标|字标|品牌标识)/giu)]
    .map(m=>m[1].replace(/^(?:展示|露出|印有|印着|绣有|绣着|刻有|写有|[黑白红黄金银棕蓝灰绿]色|原有|原厂|原版|品牌|印刷|刺绣|织唛|清晰|可辨|可见|细小|小型|精细|的)+/u,'').replace(/的$/u,'')).filter(Boolean)
  const specified=clause.match(/(?:[一二三四五六七八九十两\d]+个?字|文字|字样|品牌名?)\s*[：:]\s*([\p{Script=Han}]{1,40})$/u)?.[1]
  return [...quotes.filter(Boolean),...latin,...han,...(specified?[specified]:[])]
}
export function markLiterals(fact){
  return [...new Set(namedCopy(fact))]
}

// A logo or a glowing word can itself be the prop on screen. Its uploaded
// picture is a reference rather than a product photo, so it has no visibleMarks.
const markSuffix=/(?:的)?(?:品牌)?(?:标识|标志|徽标|徽记|商标|字标|字样|logo)(?:图案?)?$/iu
const literalWords=text=>markLiterals(text).flatMap(copy=>copy.split(/\s+/u)).filter(Boolean).map(word=>word.toLowerCase())
// The uploaded logo pictures this prop itself depicts. A tote bag that merely
// refers to a logo picture is a different object and gets none.
export function linkedMarkPhotos(asset,photos){
  if(asset.type!=='prop'||!asset.name||wearableItemKind(asset))return []
  const name=asset.name.trim()
  const aliases=[name,...name.split(/[（）()]/u)].map(s=>s.trim().toLowerCase()).filter(Boolean)
  return photos.filter(p=>p.kind!=='product'&&markSuffix.test(p.name?.trim()||'')&&
    asset.referenceIds?.includes(isBriefAsset(p.id)?p.id:photoAssetId(p))&&
    (markSuffix.test(name)||aliases.includes(p.name.trim().replace(markSuffix,'').toLowerCase())||
      literalWords(p.description||'').some(word=>aliases.includes(word))))
}
export function brandMarkSubjects(project,assets){
  const {brief,brandMarkSource}=brandContext(project)
  if(!brandMarkSource)return []
  const photos=project.briefReferences??namedBriefPhotos(project)
  const source=brief.toLowerCase()
  return assets.flatMap(asset=>{
    if(asset.type!=='prop'||!asset.name||wearableItemKind(asset))return []
    const name=asset.name.trim()
    const linked=linkedMarkPhotos(asset,photos)
    if(linked.length)return [{name,words:[...new Set([name,...linked.flatMap(p=>[p.name,p.description||''])].flatMap(literalWords))]}]
    // Without an uploaded picture, the brief itself must spell the lettering.
    const words=literalWords(name),stem=name.replace(markSuffix,'').toLowerCase()
    return markSuffix.test(name)&&(words.length?words.every(word=>source.includes(word)):stem&&source.includes(stem))?[{name,words}]:[]
  })
}
const appliedMark=/(?:印|绣|刻|贴|烙|喷涂)(?:着|有|上|在|了|于|的)/u
const markCarrier=/包装|胸|衣|袖|领口|帽|鞋|瓶|表盘|表带|腕|灯座|盒[盖身底]/u
const holding=/托|举|捧|持|握|拿/u
// Holding, lighting up or framing the mark is the authored action. Applying
// it to another object still needs that product's own inscription record.
function depictsMarkSubject(clause,context,records){
  const subjects=context.markSubjects||[],source=brandContext(context).brandMarkSource
  if(!subjects.length||!source)return false
  const text=withoutSurfaceDenials(clause.normalize('NFKC'))
  const subject=markOwnerText(text,namedCopy(text))
  if(appliedMark.test(subject)||(markCarrier.test(subject)&&!holding.test(subject))||wearableItemKind(subject)||
    records.some(r=>r.observed.length&&!subjects.some(s=>s.name===r.name)&&subject.includes(r.name)))return false
  const known=new Set([...subjects.flatMap(s=>s.words),...literalWords(source)])
  return literalWords(text).every(word=>known.has(word))
}

function supportsLiteral(facts,literal){
  return facts.some(fact=>{
    const names=namedCopy(fact)
    return names.length?names.includes(literal):fact.includes(literal)
  })
}

// An instruction to reproduce the replaced product's original branding
// applies to that photo. Keep explicit requests to add or customize artwork.
function keepsCurrentMarkInstruction(clause,current,previous){
  if(!previous||/(?:改印|改成|改为|改写|替换为|新印|加印|印上|新增|自定义|定制|额外添加|换(?:图|装|款)后仍)/u.test(clause))return true
  const copying=/保留|沿用|还原|照原|原有|原图|原款|旧款|原厂|旧(?:图|外套|衣服|单品)/u.test(clause)
  const oldWords=markLiterals(clause).filter(word=>copying||supportsLiteral(previous,word))
  return oldWords.every(word=>supportsLiteral(current,word))&&!markAppearanceIssue(clause,oldWords,current,replacementLocation)
}
function markAppearanceIssue(clause,literals,facts,locations=markLocation){
  const site=clause.match(locations)?.[0]
  const ink=clause.match(markInk)?.[0]
  for(const word of literals){
    const sources=facts.filter(fact=>supportsLiteral([fact],word))
    if(!sources.length)continue
    const visible=sources.filter(fact=>!site||!locations.test(fact)||fact.includes(site))
    if(!visible.length)return '这段字样在原图标注的部位与本句不同。'
    if(ink&&visible.every(fact=>markInk.test(fact)&&!fact.match(markInk)[0].endsWith(ink)))return '字标颜色与该部位的原图记录不一致。'
  }
  return ''
}
const withoutSurfaceDenials=clause=>clause.replace(surfaceDenial,(_match,quoted)=>quoted||'')
function supportedAssetClause(clause,records,products=records){
  const normalized=withoutSurfaceDenials(clause.normalize('NFKC'))
  if(directsBrand(normalized)||printedText.test(normalized)||literalWriting.test(normalized)){
    if(!directsBrand(normalized)&&!namedCopy(normalized).length&&(optOut.test(normalized)||/画外|不可见/u.test(normalized)))return true
    const literals=namedCopy(normalized)
    const subject=markOwnerText(normalized,literals)
    const kind=wearableItemKind(subject)
    const owners=products.filter(product=>product.name&&subject.includes(product.name))
    const applicable=records.filter(record=>(!kind||record.kind===kind)&&(!owners.length||owners.some(owner=>owner.name===record.name)))
    if(!applicable.length||nonProductPlacement.test(normalized))return false
    const facts=applicable.flatMap(r=>[...r.observed,...r.instructions]).map(s=>s.normalize('NFKC'))
    const locations=products.some(p=>p.supersededPhotoMarks)?replacementLocation:markLocation
    return literals.every(literal=>supportsLiteral(facts,literal))&&!markAppearanceIssue(normalized,literals,facts,locations)
  }
  return true
}

function contradictsProductSurface(clause,records){
  const kind=wearableItemKind(clause)
  const location=clause.match(/(?:左|右)胸|胸口|胸前|前胸|后领|后背|背面|正面|袖口|鞋舌|鞋底|鞋面|瓶盖|瓶身|瓶底|表盘|表带/u)?.[0]
  return records.some(record=>{
    if(kind&&record.kind!==kind)return false
    if(!location)return true
    const surface=record.observed.concat(record.instructions).join(' ')
    if(/^(?:胸口|胸前|前胸)$/u.test(location))return /胸/u.test(surface)
    if(location==='正面')return /正面|胸/u.test(surface)
    if(location==='背面'||location==='后背')return /后背|背面|后领/u.test(surface)
    return surface.includes(location)
  })
}

function reconcileSurfaceDenials(clause,records){
  if(!contradictsProductSurface(clause,records))return clause
  return clause.replace(surfaceDenial,(denial,quoted,offset)=>{
    if(quoted)return quoted
    const before=clause.slice(0,offset)
    // Blank scenery, clean overlays and bans on additional logos can coexist
    // with a photographed inscription on the product.
    if(/背景|墙面|墙上|画外|字幕|水印|叠加/u.test(before)||/叠加|添加/u.test(denial)||extraMarksOnly.test(denial))return denial
    if(!/品牌|商标|Logo|标识|标志|徽标|徽记|字标|字样|印字|铭文|文字|字母/iu.test(denial))return denial
    if(offset+denial.length===clause.length){
      return /^(?:\s*(?:画面|图像|全画面|整个画面)(?:中|上|内)?|\s*)$/u.test(before)?'无额外叠加图文':'保持实物原貌'
    }
    return ''
  })
}

export function checkAssetBrand(value,project,products=[]){
  const records=assetMarkRecords(project,products)
  function check(field){
    if(typeof field==='string'){
      const bad=splitClauses(field).find(c=>!supportedAssetClause(c,records,products))
      if(bad){
        const replacement=markReplacement(bad,records,text=>supportedAssetClause(text,records,products))
        throw markError('请核对此资产上的品牌与印字',bad,replacement,'该处印字与此资产的商品原图或创意指定的文字不一致。')
      }
    }else if(field&&typeof field==='object'){
      for(const part of Object.values(field))check(part)
    }
  }
  check(value)
}

// A replacement photo supplies the current location and appearance. It may
// carry forward a confirmed inscription, but it cannot introduce a new brand.
export function authorizedReplacementMarks(project,name,currentMarks,originalMarks=[]){
  const records=assetMarkRecords(project,[{name,marks:originalMarks}])
  const facts=records.flatMap(r=>[...r.observed,...r.instructions])
  return currentMarks.filter(mark=>{
    if(facts.includes(mark))return true
    const literals=namedCopy(mark)
    return literals.length>0&&literals.every(literal=>supportsLiteral(facts,literal))
  })
}

export function withAssetBrand(text,project,products=[]){
  const records=assetMarkRecords(project,products)
  const body=stripBrandRule(text).replace(assetClause,clause=>{
    // Keep the prohibition on a caption/watermark overlay and the original
    // labels in layout instructions; it does not govern the product surface.
    clause=reconcileSurfaceDenials(clause,records)
    if(supportedAssetClause(clause,records,products))return clause
    const label=clause.match(/^\s*[^：:\n]{1,12}[：:]/u)?.[0]||''
    return label+'依照对应商品实物的表面细节'
  })
  const rule=records.length
    ?records.map(({name,instructions,observed})=>[
      '对应商品'+quote(name)+'。',instructions.length?'第一步明确指定'+instructions.map(quote).join('、')+'。':'',
      observed.length?'商品原图可见细节'+observed.map(quote).join('、')+'。':''
    ].join('')).join('')+'以商品细节一致性为首要要求。保留本体的原字样或徽记，精确还原大小写、标点、颜色、大小和相对位置；依实际视角与遮挡呈现。仅在相应部位可见的视图还原，不移到另一侧或其他部位。用户明确指定改字时依其原文。其余衣物、道具和背景不得借用这些字样，不能自创图案或补写看不清的字符。'
    :noMarks+'参考图中无关的商标不复制。'
  return body+divider+ruleHeading+rule
}

// Video and still descriptions use identical source permissions to the asset
// sheet, while narrative copy and end-card permissions still come from the brief.
export function processShotMarkText(text,context,{validate=false}={}){
  const records=context.productMarks||[]
  const setting=brandContext(context)
  const allowed=records.filter(r=>r.observed.length||r.instructions.length)
  const occurrences=(clause,facts)=>facts.flatMap(namedCopy).filter(literal=>literal&&clause.includes(literal))
  function invalid(clause,reason,local=[],keepFocus=false){
    if(!validate)return neutralMarkCopy(clause,keepFocus)
    const replacement=local.length
      ?markReplacement(clause,local,candidate=>processShotMarkText(candidate,context)===candidate)
      :neutralMarkCopy(clause,keepFocus)
    throw markError('请按本镜绑定的商品原图及可见部位修正标识',clause,replacement,reason,records.length?'PRODUCT_MARK_CONFLICT':'UNBOUND_PRODUCT_MARK')
  }
  return stripBrandRule(text).split('\n').map(line=>{
    if(/^(?:角色|道具|场景) .+ 的参考图是 \{\{Mixed \d+\}\}/u.test(line))return line
    if(/^(?:本镜)?(?:对白[／/]旁白|对白|旁白|台词|音效)[：:]/u.test(line)){
      if(validate)checkVisualBrand(line,context)
      return validate?line:visualPromptBody(line,context)
    }
    return line.replace(assetClause,clause=>{
      // Preserve explicit permissions for signage, titles or a branded end
      // card without turning a photographed wordmark into a licence for them.
      if(nonProductPlacement.test(withoutSurfaceDenials(clause))&&setting.brandMarkSource){
        if(namedCopy(clause).every(word=>supportsLiteral([setting.brandMarkSource],word)))return clause
        return invalid(clause,'创意没有指定该位置使用这段品牌文字。')
      }
      if(depictsMarkSubject(clause,context,records))return clause
      const subject=markOwnerText(clause,namedCopy(clause))
      const local=allowed.filter(r=>!records.some(other=>other!==r&&other.name!==r.name&&subject.includes(other.name))||subject.includes(r.name))
      const known=local.flatMap(r=>[...r.instructions,...r.observed])
      const other=allowed.filter(r=>!local.includes(r)).flatMap(r=>[...r.instructions,...r.observed])
      if(occurrences(clause,other).some(word=>!known.some(fact=>fact.includes(word))))return invalid(clause,'这段字样属于另一件商品。')
      const hidden=records.flatMap(r=>r.suppressed||[])
      if(occurrences(clause,hidden).some(word=>!known.some(fact=>fact.includes(word))))return invalid(clause,'该字样所在的部位在本镜不可见。')
      const literals=occurrences(clause,known)
      const issue=markAppearanceIssue(clause,literals,known)
      if(issue)return invalid(clause,issue,local)
      clause=reconcileSurfaceDenials(clause,local)
      if(supportedAssetClause(clause,local))return clause
      if(!records.length&&!context.requireProductBinding&&(setting.brandMarkSource||setting.brandMarkSource===undefined)){
        const source=setting.brandMarkSource||setting.brief
        const literals=namedCopy(clause)
        if(literals.length&&literals.every(word=>source.includes(word)))return clause
      }
      return local.length
        ?invalid(clause,'原图或创意指定的可见字样与这段文字不一致。',local)
        :invalid(clause,'本镜没有能确认这处字样的商品记录。',[],true)
    })
  }).join('\n')
}

// The creative brief can describe the hero product. Never echo it into an
// empty-location image, even when it contains an authorized brand.
export function withSceneBrand(text, project) {
  const {brief,brandMarkSource}=brandContext(project)
  const allowSigns=brandMarkSource || (brandMarkSource===undefined && brief.split(/[，,。；;！？!?\n]/u).some(directsBrand))
  const rule=allowSigns?'仅保留上述环境设定中由创意原文明确指定的固定标识及其位置。其他表面无标识。':'环境各表面保持原有材质与纹理，采用无品牌、无标识的布景。'
  return visualPromptBody(text,project)+divider+ruleHeading+rule
}
