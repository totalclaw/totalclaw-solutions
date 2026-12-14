import {locatedMarkLabel,normalizeMarkLabel,normalizeMarkRegions,unmarkedFeature} from './mark-crop.mjs'

// This ID stays stable across inventory extraction and re-review in one project.
export const briefProductAssetId = 'brief-product'
export const productPhotoMaxBytes = 10 * 1024 * 1024
// The source scan plus a separate inspection of the delivered crop pixels
// is required to certify an inventory at this version.
export const verifiedMarkRegionVersion = 3
// reference：上传的图一律是参考图（1.4.0 起识别只给这一种），任何资产都可以按创意的指代参考它；其余几种是旧项目里识别出的分类
export const referenceKinds=['reference','product','scene','style','character','other']
export const acceptsBriefImage=(assetType,kind)=>kind==='reference'||kind==='style'||(kind==='scene'&&assetType==='scene')||(kind==='character'&&assetType==='character')

export function briefPhotos(project){
  if(Array.isArray(project.briefPhotos))return project.briefPhotos
  return project.briefProduct?[{...project.briefProduct,number:1,assetId:briefProductAssetId,kind:'product'}]:[]
}

export function editableBriefPhotos(project){
  if(!Array.isArray(project.briefPhotos)){
    project.briefPhotos=briefPhotos(project)
    delete project.briefProduct
  }
  return project.briefPhotos
}

export const photoAssetId=photo=>photo.assetId||'brief-ref-'+photo.id
export const isBriefAsset=id=>id===briefProductAssetId||String(id).startsWith('brief-ref-')
export const photoManifest=photos=>photos.map(({number,fileName})=>({number,fileName}))
export const recognitionKey=(brief,photos)=>JSON.stringify([brief.trim(),photos.map(({number,fileName,id})=>[number,fileName,id])])

// A first-pass list (even []) is a set of proposals until the video scan
// verifies every location. Keep old versions readable as proposals.
export function proposedMarkRegions(value){
  if(!Array.isArray(value))return []
  return normalizeMarkRegions(value.map(region=>({label:region?.label,kind:region?.kind,box:region?.box})))
}
export function photoRegionFields(result){
  if(!Array.isArray(result?.markRegions))return {}
  if(result.markRegionVersion===verifiedMarkRegionVersion){
    const markRegions=normalizeMarkRegions(result.markRegions)
    if(markRegions.length===result.markRegions.length)return {markRegions,markRegionVersion:verifiedMarkRegionVersion}
  }
  return {markRegions:proposedMarkRegions(result.markRegions)}
}

// Old photo records only have a description. Use its local inscription or logo
// clause and never infer a maker from a filename, a colour, or a product style.
const lettering=/字样|字标|字母标|印字|铭文|标识|标志|徽标|徽记|商标|品牌名|\blogo\b/iu
const inscription=/(?:印有|印着|绣有|刺绣|刻有|刻着|压印|印刷|烫印|绣着|写有|写着)[^，。；;]{0,24}[“‘「『"'A-Za-z0-9]|(?:左胸|右胸|胸前|胸口|领口|袖口|鞋舌|表盘|瓶身|包装|标牌)[^，。；;]{0,18}[“‘「『"']|(?:印[有着]|缝有|绣有|刻有)[^，。；;]{0,12}字母\s*[A-Za-z]|[“‘「『"'][^”’」』"']+[”’」』"'](?:文字|字母|标记|图案)/u
const unrelated=/水印|背景|路牌|招牌|橱窗|文件名|字幕|浮层|疑似|不确定|无法(?:确认|辨认|辨别|判断)|看不清|难以辨认|(?:没有|未见|未(?:看见|看到|发现|识别)|不带|不含|不出现|无|去掉|去除|不(?:能|要|再)保留)[^“「。]{0,12}(?:品牌|标识|标志|字标|商标|字样|文字|logo)|(?:标识|标志|字标|字样|品牌名|文字|logo)\s*(?:模糊|不清|不可辨|难辨|不详)/iu
export function photoVisibleMarks(photo){
  if(photo?.kind!=='product')return []
  const recognized=Array.isArray(photo.visibleMarks)?photo.visibleMarks.filter(mark=>typeof mark==='string'&&mark.trim()).map(mark=>mark.trim()):[]
  const description=String(photo.description||'')
  const clauses=(description.match(/(?:“[^”\n]*”|「[^」\n]*」|『[^』\n]*』|"[^"\n]*"|[^，,。；;\n])+/gu)||[]).map(clause=>clause.trim())
  const marks=clauses.filter(clause=>productMarkObservation(clause)&&(lettering.test(clause)||inscription.test(clause)||recognized.some(mark=>clause.includes(mark))))
  return [...new Set(marks)]
}

function productMarkObservation(label){
  // Words printed on the product (e.g. 「无印良品」) are not scene directions.
  const context=label.replace(/「[^」]*」|“[^”]*”|『[^』]*』|"[^"]*"/gu,'「」')
  return Boolean(label)&&!unrelated.test(context)&&!unmarkedFeature(context)
}

// Keep unlocated observations with their own upload. They can describe the
// product during redraw even when the first pass could not supply a crop box.
export function photoRecognitionFields(result){
  const fields=photoRegionFields(result)
  if(Array.isArray(result?.visibleMarks)){
    fields.visibleMarks=[...new Set(result.visibleMarks.map(normalizeMarkLabel).filter(productMarkObservation))]
  }
  return fields
}

// All owners supplied here must refer to the same original pixels. A later
// crop review can correct a transcription or reject every proposed mark.
export function uploadedPhotoMarkLabels(...owners){
  const scans=owners.filter(Boolean).map(owner=>({...photoRecognitionFields(owner),reviewedAt:owner.markReviewedAt||0}))
  const final=scans.filter(s=>s.markRegionVersion===verifiedMarkRegionVersion).sort((a,b)=>b.reviewedAt-a.reviewedAt)[0]
  const scan=final||scans.find(s=>s.markRegions?.length||s.visibleMarks?.length)
  if(!scan)return []
  const regions=(scan.markRegions||[]).filter(r=>productMarkObservation(r.label))
  const marks=regions.map(region=>locatedMarkLabel(region,regions))
  if(!final){
    for(const label of scan.visibleMarks||[]){
      if(!regions.some(region=>region.label===label))marks.push(label)
    }
  }
  return [...new Set(marks)]
}

// Keep explicit references in the brief pointing to the same upload after renumbering.
export function renumberBriefPhotos(project,removedId){
  const photos=editableBriefPhotos(project)
  const previousKey=recognitionKey(project.brief,photos)
  const numbers=new Map()
  const remaining=photos.filter(photo=>!removedId||photo.id!==removedId)
  const removed=removedId&&photos.find(photo=>photo.id===removedId)
  if(removed)numbers.set(removed.number,null)
  remaining.forEach((photo,i)=>{
    if(photo.number!==i+1)numbers.set(photo.number,i+1)
    photo.number=i+1
  })
  project.briefPhotos=remaining
  delete project.lastBriefPhotoNumber
  if(!numbers.size)return
  const previousBrief=project.brief.trim()
  project.brief=project.brief.replace(/(图\s*|\bimage\s+|\bgörsel\s+)(\d+)/giu,(text,prefix,digits)=>{
    const number=Number(digits)
    if(!numbers.has(number))return text
    if(numbers.get(number)!==null)return prefix+numbers.get(number)
    if(prefix.startsWith('图'))return '（已移除的参考图）'
    return /^image/i.test(prefix)?'(removed image)':'(kaldırılan görsel)'
  })
  if(project.brandMarkBrief===previousBrief)project.brandMarkBrief=project.brief.trim()
  if(!removedId){
    const key=recognitionKey(project.brief,remaining)
    for(const photo of remaining)if(photo.recognizedFor===previousKey)photo.recognizedFor=key
  }
}

export function applyPhotoRecognition(photo,result,key,replaceEdits=false){
  for(const field of ['name','description']){
    const flag=field+'Edited'
    if(!replaceEdits&&photo[flag]&&photo[field]?.trim())continue
    photo[field]=result[field]
    delete photo[flag]
  }
  photo.kind=result.kind
  const marks=photoVisibleMarks({...photo,visibleMarks:result.visibleMarks})
  if(marks.length)photo.visibleMarks=marks
  else delete photo.visibleMarks
  delete photo.markRegions
  delete photo.markRegionVersion
  if(result.kind==='product')Object.assign(photo,photoRegionFields(result))
  photo.recognizedFor=key
}

// A reference number in the brief can point to a different product after a
// replacement, edit or reorder. Keep the writer's bindings tied to its inputs.
function productNamingSource(project,photos){
  return JSON.stringify([project.brief?.trim()||'',photos.map(photo=>[photoAssetId(photo),photo.number,photo.kind,photo.name,photo.description])])
}

export function sharesProductNoun(source,recognized){
  // Compare the item noun, including the separate parts of a photographed
  // set. A shared colour or model suffix alone does not identify an item.
  const endings=name=>name.normalize('NFKC').toLowerCase().split(/以及|[、及和与+&]|\band\b/iu)
    .map(part=>part.trim().match(/([\p{Script=Han}]{2})(?:\s+[a-z\d][a-z\d -]*)?$|\b([a-z]{3,})$/iu)?.slice(1).find(Boolean))
    .filter(term=>term&&!/^(?:系列|黑色|白色|银色|金色|pro|max|mini|plus)$/iu.test(term))
  const observed=new Set(endings(recognized))
  return source===recognized||endings(source).some(term=>observed.has(term))
}

export function isSupportingPhoto(brief,number){
  if(!Number.isSafeInteger(number)||number<1)return false
  const label='(?:图\\s*|image\\s+|görsel\\s+)'+number+'(?!\\d)'
  const visual='(?:背景|场景|风格|配色|色调|光影|构图|布光)'
  const role='(?:参考|道具|陪衬|配角|点缀|'+visual+')'
  const supporting=new RegExp(label+'[^。，,；;\\n]{0,20}(?:(?:只|仅)(?:是|作(?:为)?|做|用(?:于|作)?|当作|供)\\s*'+role+'|陪衬|参考用|配角|不(?:是|作|做)主推)|'+label+'\\s*(?:(?:仅|只)?参考'+visual+'|(?:是|为)'+visual+'参考)','iu')
  return supporting.test(brief)
}

export function saveBriefProductNames(project,names){
  if(!names||typeof names!=='object'||Array.isArray(names))return
  const photos=briefPhotos(project)
  const pairs=[]
  for(const photo of photos){
    const id=photoAssetId(photo),name=names?.[id]
    if(photo.kind==='product'&&typeof name==='string'&&name.trim()&&project.brief?.includes(name))pairs.push([id,name])
  }
  project.briefProductNames={source:productNamingSource(project,photos),names:Object.fromEntries(pairs)}
}

function legacyProductNames(project,photos){
  const brief=project.brief?.trim()
  if(!brief||project.featuredSourceBrief!==brief)return {}
  const products=photos.filter(photo=>photo.kind==='product'&&photo.name)
  const assets=(project.assets||[]).filter(asset=>asset.type==='prop'&&isBriefAsset(asset.id))
  const clauses=brief.split(/[，。！？；,;!?\n]/u)
  function authored(candidates){
    const unique=new Set(Array.isArray(candidates)?candidates:[])
    return [...unique].filter(name=>{
      if(typeof name!=='string'||!name.trim()||/^(?:商品|产品|主角|实物|参考图|图\s*\d+)$/u.test(name))return false
      return clauses.some(clause=>{
        const start=clause.indexOf(name)
        if(start<0)return false
        const before=clause.slice(0,start),after=clause.slice(start+name.length)
        return !/(?:参考|借鉴|搭配|排除|不要|不拍|不主推|不展示)\s*[「“"]?$/u.test(before)&&
          !/^[」”"]?\s*(?:只|仅|用|作|作为|是|供)*(?:搭配|点缀|参考|背景|陪衬|风格参考)|^[」”"]?\s*(?:不主推|不出镜|不展示)/u.test(after)
      })
    })
  }
  const sources=authored(project.featuredSources)
  const names={}
  for(const photo of products){
    if(isSupportingPhoto(brief,photo.number))continue
    const id=photoAssetId(photo),asset=assets.find(a=>a.id===id)
    if(asset&&(asset.descriptionSource==='photo'||asset.garmentReference||asset.url&&photo.url&&asset.url!==photo.url))continue
    const bound=authored(asset?.featuredSources).filter(name=>!sources.length||sources.includes(name))
    if(bound.length===1)names[id]=bound[0]
    else if(!bound.length&&products.length===1&&sources.length===1&&(!assets.length||asset)&&sharesProductNoun(sources[0],photo.name))names[id]=sources[0]
  }
  return names
}

export function namedBriefPhotos(project){
  const photos=briefPhotos(project),saved=project.briefProductNames
  if(!photos.length||saved&&saved.source!==productNamingSource(project,photos))return photos
  const names=saved?saved.names:legacyProductNames(project,photos)
  return photos.map(photo=>{
    const name=names?.[photoAssetId(photo)]
    return photo.kind==='product'&&name&&name!==photo.name?{...photo,name,recognizedName:photo.name}:photo
  })
}

export function referenceContext(project,photos=namedBriefPhotos(project)){
  const recognized=photos.filter(photo=>photo.name&&photo.description)
  const context={}
  if(Array.isArray(project.featuredSources)&&project.featuredSources.length&&project.featuredSourceBrief===project.brief?.trim())context.featuredSources=project.featuredSources
  if(recognized.length)context.briefReferences=recognized.map(photo=>{
    const visibleMarks=photoVisibleMarks(photo)
    return {id:photoAssetId(photo),number:photo.number,fileName:photo.fileName,kind:photo.kind,name:photo.name,description:photo.description,...(photo.recognizedName?{recognizedName:photo.recognizedName}:{}),...(visibleMarks.length?{visibleMarks}:{})}
  })
  return context
}

export function attachBriefPhoto(asset,project){
  const photo=briefPhotos(project).find(p=>p.kind==='product'&&photoAssetId(p)===asset.id)
  return photo?.url&&asset.type==='prop'?{...asset,url:photo.url,custom:true}:asset
}

export function productContext(photo) {
  if (!photo?.name || !photo.description) return {}
  return {product:{name:photo.name, description:photo.description,
    ...(photo.recognizedName&&photo.recognizedName!==photo.name?{recognizedName:photo.recognizedName}:{})}}
}

export function attachProductPhoto(asset, photo) {
  if (asset.type !== 'prop' || asset.id !== briefProductAssetId || !photo?.url) return asset
  return {...asset, url:photo.url, custom:true}
}
