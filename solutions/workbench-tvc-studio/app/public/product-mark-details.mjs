import {fingerprint} from './asset-appearance.mjs'
import {assetBrandProducts} from './asset-brand.mjs'
import {assetMarkRecords,authorizedReplacementMarks} from './brand-marks.mjs'
import {briefPhotos,briefProductAssetId,namedBriefPhotos,photoAssetId,photoVisibleMarks,uploadedPhotoMarkLabels,verifiedMarkRegionVersion} from './brief-product.mjs'
import {createMarkCropper,locatedMarkLabel,markInscription,normalizeMarkRegions,unmarkedFeature} from './mark-crop.mjs'
import {shotBrandContext,withShotBrand} from './shot-brand.mjs'
import {uploadedOriginal} from './mark-originals.mjs'

// Coordinates always belong to one photograph. An old first-step photo and a
// replacement can share the same asset ID, and the displayed asset can be padded.
function photoSource(project,asset,forStill=false){
  // The uploaded logo is submitted whole; crop boxes from its generated sheet do not apply.
  if(asset.type!=='prop'||uploadedOriginal(project,asset))return
  const originals=briefPhotos(project).filter(photo=>photo.kind==='product')
  const photo=asset.garmentReference?.photo||asset.markPhoto?.image||asset.url
  if(!photo)return
  const original=originals.find(p=>p.url===photo&&photoAssetId(p)===asset.id)||originals.find(p=>p.url===photo)
  if(original){
    const owner=original.assetId===briefProductAssetId&&!project.briefPhotos?project.briefProduct:original
    return {image:photo,owner,original:true}
  }
  if(asset.garmentReference?.photo)return {image:photo,owner:asset.garmentReference}
  if(asset.custom&&asset.markPhoto?.image)return {image:photo,owner:asset.markPhoto}
  if(asset.custom)return {image:photo,owner:asset}
  // A derived product sheet may have a different URL from the uploaded
  // photograph. The original still wins unless the user replaced the product.
  const linked=originals.find(p=>photoAssetId(p)===asset.id)
  if(linked?.url&&asset.imageRevision&&asset.lastImageRequest?.id===asset.imageRevision){
    const owner=linked.assetId===briefProductAssetId&&!project.briefPhotos?project.briefProduct:linked
    return {image:linked.url,owner,original:true}
  }
  const cache=asset.stillMarkPhoto
  const currentCache=cache?.url===photo&&cache.revision===(asset.imageRevision||'')?cache:undefined
  if(!forStill&&!currentCache)return
  // With no uploaded photo, only a promoted product with authorized markings
  // can use its generated sheet as the source. An incidental prop cannot
  // grant new lettering to itself or to the advertised product.
  const products=assetBrandProducts(asset,project.assets,namedBriefPhotos(project),project)
  if(!assetMarkRecords(project,products).some(record=>record.instructions.length||record.observed.length))return
  return {image:photo,owner:asset,generated:true,revision:asset.imageRevision||'',inventory:currentCache}
}

const revisions=new WeakMap()
function sourceRevision({owner,image,revision}){
  const previous=revisions.get(owner)
  if(!previous||previous.image!==image||previous.revisionKey!==revision)revisions.set(owner,{image,revisionKey:revision,revision:fingerprint(image)+(revision?'-'+revision:'')})
  return revisions.get(owner).revision
}

function markEvidence(project,asset,source,regions){
  if(!regions.length)return []
  // Verified crops are evidence from these exact uploaded pixels, including a
  // new brand on a replacement. Generated sheets cannot authorize new lettering.
  let allowed
  if(source.generated||source.owner.descriptionEdited){
    const facts=source.generated?assetBrandProducts(asset,project.assets,namedBriefPhotos(project),project).flatMap(item=>item.marks):
      photoVisibleMarks({...source.owner,kind:'product'})
    allowed=authorizedReplacementMarks(project,asset.name,regions.map(r=>r.label),facts)
  }
  const accepted=regions.filter(r=>(!allowed||allowed.includes(r.label))&&!/水印|叠加字幕|背景(?:中的?|上[的]?|的)?(?:招牌|海报|文字|字标)/u.test(r.label))
  return accepted.map(region=>({...region,label:locatedMarkLabel(region,accepted),assetId:asset.id,
    sourceRevision:sourceRevision(source),markRegionVersion:verifiedMarkRegionVersion}))
}

function canLocate(project,shot,linked,asset,forStill){
  // Check the user's opt-out and the actual framing even for older photos
  // that have neither a transcription nor a stored detector result.
  const marker='商品本体的可见细节'
  if(!assetMarkRecords(project,[{name:asset.name,marks:[marker]}]).length)return false
  if(forStill)return true
  return shotBrandContext(project,shot,linked,false,undefined,[{assetId:asset.id,label:marker}])
    .productMarks.some(r=>r.assetId===asset.id&&r.observed.includes(marker))
}

// The server may already hold this photo's certified crops from the still.
// Use the same visibility and opt-out rules as for new video crops.
export function videoMarkAssetIds(project,shot,linked){
  return linked.filter(asset=>asset.type==='prop'&&canLocate(project,shot,linked,asset,false)).map(asset=>asset.id)
}

function verified(owner){
  return owner?.markRegionVersion===verifiedMarkRegionVersion&&Array.isArray(owner.markRegions)&&
    normalizeMarkRegions(owner.markRegions).length===owner.markRegions.length
}

function inventory(source){
  return source.generated?source.inventory:source.owner
}

// Use the same photograph as the crop pipeline, without starting a scan.
// An inspected inventory (including an empty one) supersedes initial recognition.
function featureMarkLabels(project,asset){
  const source=photoSource(project,asset,true)
  if(!source)return []
  const owner=source.owner
  const caption=source.original?{...owner,kind:'product'}:
    {kind:'product',description:asset.descriptionSource==='photo'?asset.description:''}
  const observed=photoVisibleMarks(caption)
  if(owner.descriptionEdited)return observed
  // The initial upload and the asset editor can both describe these exact
  // pixels. A brief record without regions must not hide a later asset scan.
  const scans=[inventory(source)]
  if(asset.markPhoto?.image===source.image)scans.push(asset.markPhoto)
  if(asset.garmentReference?.photo===source.image)scans.push(asset.garmentReference)
  if(source.generated){
    const regions=normalizeMarkRegions(source.inventory?.markRegions)
    return markEvidence(project,asset,source,regions).map(region=>region.label)
  }
  const marks=uploadedPhotoMarkLabels(...scans)
  return marks.length||scans.some(verified)?marks:observed
}

// Only replace a generic description if it says the same thing as the
// recognized label once the literal lettering is removed. Keep unrelated prose.
function genericMarkWording(text){
  const literal=markInscription(text)
  return text.replace(/[「“『"'‘][^」”』"'’\n]*[」”』"'’]/gu,'')
    .replace(literal,'')
    .replace(/印有|印着|位置|品牌|[的\s。]/gu,'')
}

export function assetFeatureField(project,asset){
  const initial=asset?.details||''
  if(asset?.type!=='prop')return {details:initial,marks:[]}
  const marks=featureMarkLabels(project,asset)
  const previous=asset.featureMarkLabels||[]
  const lines=initial.split('\n').filter(line=>!previous.includes(line.trim())||marks.includes(line.trim()))
  for(const mark of marks){
    if(previous.includes(mark)||lines.some(line=>line.includes(mark)))continue
    const literal=markInscription(mark)
    const sameSite=literal?lines.findIndex(line=>{
      const prior=markInscription(line)
      return (!prior||prior===literal)&&genericMarkWording(line)===genericMarkWording(mark)
    }):-1
    if(sameSite>=0)lines[sameSite]=mark
    else lines.push(mark)
  }
  return {details:lines.join('\n').trim(),marks}
}

// A positive observation on this particular photograph is useful even if
// the frame only shows another part of the product. Do not use a filename,
// an instruction to add artwork, or an earlier product's caption as evidence.
function missingPhotographedMarks(source,asset,scan){
  let photo
  if(source.original&&!source.owner.descriptionEdited)photo={...source.owner,kind:'product'}
  else if(!source.generated&&asset.descriptionSource==='photo'&&!source.owner.descriptionEdited){
    photo={kind:'product',description:[asset.description,asset.details].filter(Boolean).join('。')}
  }
  if(!photo)return []
  const observed=[...new Set([...photoVisibleMarks(photo),...uploadedPhotoMarkLabels({visibleMarks:source.owner.visibleMarks})])]
  // A description like “vivo 字标上方有指示灯” identifies a real wordmark
  // but must never generate a crop of the LED. Recover just that inscription.
  for(const clause of String(photo.description||'').split(/[，,。；;\n]/u)){
    if(!unmarkedFeature(clause))continue
    const word=clause.match(/(?:[「“『"'‘][^」”』"'’\n]+[」”』"'’]|[\p{Script=Latin}\d]+(?:[ -]+[\p{Script=Latin}\d]+)*)\s*(?:字标|字样|印字|铭文)(?=.{0,4}(?:上方|下方|左侧|右侧|旁边|附近))/u)?.[0]
    if(word&&!/(?:无|没有|移除|去掉|不可见).{0,8}(?:字标|字样|印字|铭文)/u.test(clause))observed.push(word)
  }
  const words=observed.flatMap(fact=>{
    const quoted=Array.from(fact.matchAll(/[「“『"'‘]([^」”』"'’\n]+)[」”』"'’]/gu),m=>m[1])
    return quoted.length?quoted:[markInscription(fact)]
  }).filter(Boolean)
  const comparable=text=>text.normalize('NFKC').replace(/\s+/gu,' ').trim().toLowerCase()
  const regions=scan?.markRegions||[]
  const missing=words.filter(text=>!regions.some(region=>comparable(region.label).includes(comparable(text))))
  if(!regions.length)missing.push(...observed.filter(fact=>!markInscription(fact)&&
    /徽标|徽记|徽章|图形(?:标志|标识|商标)|[几三四五六圆环星菱盾]形.{0,6}(?:标志|标识)|(?:压有|印有|刻有|绣有).{0,15}(?:标志|标识|商标|小字)/u.test(fact)))
  return [...new Set(missing)]
}

function completeInventory(source,asset){
  const scan=inventory(source)
  return verified(scan)&&!missingPhotographedMarks(source,asset,scan).length
}

// Confirm the very pixels the renderers will receive. A revised box needs a
// fresh crop and a fresh verdict before that position can be saved.
export async function certifyMarkCrops(image,regions,review,{createCropper=createMarkCropper,signal}={}){
  if(!Array.isArray(regions)||regions.some(region=>!normalizeMarkRegions([region]).length))throw new Error('商品标识定位结果不完整，请重新核对原图。')
  regions=normalizeMarkRegions(regions)
  const confirmed=[]
  if(regions.length){
    const render=await createCropper(image)
    for(let offset=0;offset<regions.length;offset+=4){
      let pending=regions.slice(offset,offset+4).map((region,i)=>({region,sourceIndex:offset+i}))
      for(let attempt=0;pending.length;attempt++){
        signal?.throwIfAborted()
        const crops=pending.map(({region})=>({region,image:render(region)}))
        const {accepted,rejected,recrop}=await review(crops)
        if(!Array.isArray(accepted)||!Array.isArray(rejected)||!Array.isArray(recrop))throw new Error('缺少商品裁图的逐图核对结果。')
        const indices=[...accepted,...rejected,...recrop.map(entry=>entry.index)]
        if(indices.length!==pending.length||new Set(indices).size!==pending.length||indices.some(i=>!Number.isInteger(i)||!pending[i]))throw new Error('商品裁图与核对结果未能逐一对应。')
        for(const i of accepted)confirmed[pending[i].sourceIndex]=pending[i].region
        pending=recrop.map(({index,region})=>{
          const [corrected]=normalizeMarkRegions([region])
          if(!corrected)throw new Error('商品标识的新裁切位置无效。')
          if(attempt>=2||JSON.stringify(corrected.box)===JSON.stringify(pending[index].region.box))throw new Error('无法从原图完整截取「'+corrected.label+'」，请提供能看全该处的清晰商品图。')
          return {region:corrected,sourceIndex:pending[index].sourceIndex}
        })
      }
    }
  }
  const markRegions=normalizeMarkRegions(confirmed.filter(Boolean))
  return {markRegions,markRegionVersion:verifiedMarkRegionVersion}
}

export function planMarkDetails(project,shot,linked,capacity,{forStill=false}={}){
  const candidates=[]
  for(const asset of linked){
    const source=photoSource(project,asset,forStill)
    if(!source||!completeInventory(source,asset)||!canLocate(project,shot,linked,asset,forStill))continue
    candidates.push(...markEvidence(project,asset,source,normalizeMarkRegions(inventory(source).markRegions)))
  }
  if(!candidates.length)return []
  // The renderer gets the entire physical inventory for each on-screen
  // product. shotBrandContext independently governs which marks may be drawn.
  if(candidates.length>capacity)throw new Error('本镜商品共有 '+candidates.length+' 处标识，需要逐处附图。当前仅剩 '+Math.max(0,capacity)+' 个参考图名额，请减少本镜的其他参考图或拆分镜头后再生成。')
  return candidates
}

const locating=new WeakMap()
async function locateOnce(project,asset,source,{locate,readReference,forStill},marks){
  function currentSource(){
    const currentAsset=project.assets.find(a=>a.id===asset.id)
    const current=currentAsset&&photoSource(project,currentAsset,forStill)
    if(current?.image!==source.image||current.revision!==source.revision)throw new Error('商品照片已更换，请按最新参考图生成。')
    return {current,currentAsset}
  }
  let pending=locating.get(source.owner)
  if(!pending||pending.image!==source.image||pending.revision!==source.revision){
    const signal=AbortSignal.timeout(180000)
    const request=Promise.resolve().then(async()=>{
      const image=source.generated&&readReference?await readReference(asset):source.image
      let result=await locate({image,asset,marks,markCandidates:inventory(source)?.markRegions,signal})
      const missing=verified(result)?missingPhotographedMarks(source,asset,result):[]
      if(missing.length){
        currentSource()
        // Retry once with the exact missing transcription and all surviving
        // candidates, so a blank or partial first pass cannot silently win.
        const retry=await locate({image,asset,marks:[...new Set([...marks,...missing])],markCandidates:result.markRegions,signal})
        result=verified(retry)?{...retry,markRegions:normalizeMarkRegions([...retry.markRegions,...result.markRegions])}:retry
      }
      return {image,result}
    })
    pending={image:source.image,revision:source.revision,request}
    locating.set(source.owner,pending)
  }
  try{
    const {image,result}=await pending.request
    const {current,currentAsset}=currentSource()
    if(completeInventory(current,currentAsset))return false
    if(current.owner!==source.owner)throw new Error('商品资料已更新，请按最新参考图生成。')
    if(!verified(result))throw new Error('视觉模型未确认全部标识位置。')
    const missing=missingPhotographedMarks(source,currentAsset,result)
    if(missing.length)throw new Error('原图已识别出「'+missing.join('」「')+'」，但尚未取得完整标识裁图。请重新识别这张商品图，或更换更清晰的原图。')
    const markRegions=normalizeMarkRegions(result.markRegions)
    const fields={markRegions,markRegionVersion:verifiedMarkRegionVersion,markReviewedAt:Date.now()}
    if(source.generated){
      currentAsset.stillMarkPhoto={url:source.image,revision:source.revision,...fields,...(markRegions.length&&image!==source.image?{pixels:image}:{})}
    }else if(source.owner===currentAsset){
      // Older replacements kept only the displayed photo. Store the exact
      // pixels we located so these boxes cannot migrate to a later upload.
      currentAsset.markPhoto={image:source.image,...fields}
    }else Object.assign(source.owner,fields)
    return true
  }catch(error){
    throw new Error('无法核对「'+asset.name+'」的全部标识位置：'+error.message,{cause:error})
  }finally{
    if(locating.get(source.owner)===pending)locating.delete(source.owner)
  }
}

function pendingPhotoScans(project,shot,linked,forStill){
  return linked.flatMap(asset=>{
    const source=photoSource(project,asset,forStill)
    if(!source||completeInventory(source,asset)||!canLocate(project,shot,linked,asset,forStill))return []
    return [{asset,source}]
  })
}

export function needsMarkVerification(project,shot,linked,{forStill=false}={}){
  return pendingPhotoScans(project,shot,linked,forStill).length>0
}

export async function verifyMarkLocations(project,shot,linked,{locate,save,forStill=false,readReference}={}){
  const scans=pendingPhotoScans(project,shot,linked,forStill)
  if(scans.length){
    if(!locate)throw new Error('请先连接视觉识别模型，以核对商品原图中的全部标识位置。')
    const scope=shotBrandContext(project,shot,linked)
    let changed=false
    async function scanPhotos(){
      while(scans.length){
        const {asset,source}=scans.shift()
        const record=scope.productMarks.find(r=>r.assetId===asset.id)
        const marks=[...new Set([...(record?.observed||[]),...(record?.suppressed||[]),...missingPhotographedMarks(source,asset,inventory(source))])]
        if(await locateOnce(project,asset,source,{locate,readReference,forStill},marks))changed=true
      }
    }
    const workers=await Promise.allSettled([scanPhotos(),scanPhotos()])
    if(changed)await save?.()
    const failure=workers.find(worker=>worker.status==='rejected')
    if(failure)throw failure.reason
  }
}

export async function renderMarkDetails(project,linked,planned,crop){
  const details=[]
  // planMarkDetails groups marks by owner. Decode one original at a time
  // and reuse its pixels for all of that product's crops.
  let cropper
  for(const entry of planned){
    const asset=linked.find(a=>a.id===entry.assetId)
    const source=photoSource(project,asset,true)
    if(!source||sourceRevision(source)!==entry.sourceRevision)throw new Error('商品照片已更换，请按最新参考图生成。')
    try{
      const pixels=source.inventory?.pixels||source.image
      if(!crop&&cropper?.source!==pixels)cropper={source:pixels,render:await createMarkCropper(pixels)}
      const image=crop?await crop(pixels,entry):await cropper.render(entry)
      if(!image)throw new Error('裁切结果为空。')
      details.push({...entry,image})
    }catch(error){
      throw new Error('无法从「'+asset.name+'」原图裁出完整的「'+entry.label+'」：'+error.message,{cause:error})
    }
  }
  return details
}

export async function getMarkDetails(project,shot,linked,capacity,options={}){
  await verifyMarkLocations(project,shot,linked,options)
  const planned=planMarkDetails(project,shot,linked,capacity,options)
  const details=await renderMarkDetails(project,linked,planned,options.crop)
  const currentRefs=linked.map(a=>project.assets.find(current=>current.id===a.id)).filter(Boolean)
  if(JSON.stringify(planned)!==JSON.stringify(planMarkDetails(project,shot,currentRefs,capacity,options)))
    throw new Error('商品照片或标识位置已更新，请按最新参考图生成这一镜。')
  return details
}

// A confirmed crop can be the first evidence of a fine inscription in an older
// project. Apply it only to this LIBTV take, without invalidating the saved
// storyboard, changing audio permissions, or rewriting the user's shot draft.
export function markDetailVideoPrompt(project,shot,linked,basePrompt,descriptors){
  if(!descriptors.length)return basePrompt
  const context=shotBrandContext(project,shot,linked,false,basePrompt,descriptors)
  return withShotBrand(basePrompt,context)
}
