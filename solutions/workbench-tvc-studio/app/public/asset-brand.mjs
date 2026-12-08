import {briefProductAssetId,isBriefAsset,photoAssetId,photoRecognitionFields,photoRegionFields,photoVisibleMarks,uploadedPhotoMarkLabels,verifiedMarkRegionVersion} from './brief-product.mjs'
import {authorizedReplacementMarks} from './brand-marks.mjs'
import {changesClothing,namedWearables,resolveFeaturedItems,wearableReferencePhoto} from './character-looks.mjs'
import {featuredItemContext,garmentPart,wearableCategoryFields} from './featured-items.mjs'

// Step-three replacement photos keep the old asset ID. An ID match alone
// must never transfer an earlier garment's lettering onto its replacement.
function currentProductPhoto(item,originals,linked){
  // A server-side review receives identifiers instead of image data.
  const pixels=wearableReferencePhoto(item)
  if(!pixels&&Object.hasOwn(item,'productPhotoId'))return originals.find(p=>(isBriefAsset(p.id)?p.id:photoAssetId(p))===item.productPhotoId)
  if(linked){
    // Writer-side manifests omit image bytes. Explicit replacements carry
    // descriptionSource, unlike a prop backed by the original brief photo.
    if(linked.url&&pixels){
      if(linked.url===pixels)return linked
    }else if(item.descriptionSource!=='photo'&&!item.garmentReference)return linked
  }
  return pixels?originals.find(p=>p.url===pixels):undefined
}

// Character rendering uses the same original photograph it describes. An
// earlier product can occupy the same asset slot after a wardrobe change.
function physicalProductMarks(item,photo,{includeCropEvidence,forAssetImage}){
  if(photo?.descriptionEdited)return photoVisibleMarks(photo)
  const image=wearableReferencePhoto(item)
  const sources=[]
  if(item.garmentReference?.photo&&item.garmentReference.photo===image)sources.push(item.garmentReference)
  if(item.custom&&item.markPhoto?.image&&item.markPhoto.image===image)sources.push(item.markPhoto)
  if(photo)sources.push(photo)
  if(!sources.length&&item.custom&&image){
    // A legacy editable caption alone cannot authorize a different brand for a redraw.
    // Return to the brief-authorized fallback until this upload has its own recognition.
    if(forAssetImage&&!uploadedPhotoMarkLabels(item).length&&photoRegionFields(item).markRegionVersion!==verifiedMarkRegionVersion)return
    sources.push(item)
  }
  if(!sources.length)return
  const caption=photo||(item.descriptionSource==='photo'?{kind:'product',description:[item.description,item.details].filter(Boolean).join('。')}:undefined)
  // A crop confirmation can refine an inscription after a shot was reviewed.
  // The shot's edit signature uses the uploaded description and first-pass text.
  if(!includeCropEvidence)return [...new Set([...sources.flatMap(owner=>uploadedPhotoMarkLabels({visibleMarks:owner.visibleMarks})),...photoVisibleMarks(caption)])]
  const marks=uploadedPhotoMarkLabels(...sources)
  if(marks.length||sources.some(source=>photoRegionFields(source).markRegionVersion===verifiedMarkRegionVersion))return marks
  return photoVisibleMarks(caption)
}

export function wornProducts(asset,assets){
  if(asset.type!=='character')return []
  const ids=new Set([...(asset.look?.wearableIds||[]),...(asset.explicitGarmentIds||[]),...namedWearables(asset,assets).map(a=>a.id)])
  return assets.filter(a=>a.type==='prop'&&ids.has(a.id))
}

export function assetBrandProducts(asset,assets,photos=[],project={},wardrobe,{forAssetImage=false,includeCropEvidence=true}={}){
  if(asset.type==='scene')return []
  const evidence={forAssetImage,includeCropEvidence}
  const originals=photos.filter(p=>p.kind==='product')
  const superseded=new Map()
  const legacy=project?.product||project?.briefProduct
  if(!originals.length&&legacy?.description)originals.push({...legacy,id:briefProductAssetId,kind:'product'})
  let props=assets.filter(a=>a.type==='prop')
  // A first look may be drawn from text alone. Its bound clothing still
  // carries any explicit lettering requested for that product in the brief.
  let items=asset.type==='prop'?[asset]:wornProducts(asset,assets)
  if(wardrobe){
    const current=assets.find(a=>a.id===wardrobe.targetId&&a.type==='prop')||
      items.find(a=>wearableReferencePhoto(a)===wardrobe.photo)
    items=items.filter(a=>current?a!==current:garmentPart(a)!==wardrobe.part&&!(wardrobe.part==='整套服装'&&changesClothing(garmentPart(a))))
    const reuseCurrent=current&&!wardrobe.item&&wearableReferencePhoto(current)===wardrobe.photo
    const replacement=reuseCurrent?current:{...current,id:current?.id||'new',type:'prop',name:wardrobe.item?.name||current?.name||wardrobe.part,
      description:wardrobe.item?.description||'',details:wardrobe.item?.details||'',shotIds:current?.shotIds||asset.shotIds,
      url:wardrobe.photo,custom:true,garmentReference:undefined,markPhoto:{image:wardrobe.photo,...photoRecognitionFields(wardrobe.item)},descriptionSource:'photo'}
    if(forAssetImage&&current&&wearableReferencePhoto(current)!==wardrobe.photo){
      const old=originals.find(p=>(isBriefAsset(p.id)?p.id:photoAssetId(p))===current.id)
      superseded.set(replacement,physicalProductMarks(current,currentProductPhoto(current,originals,old),evidence)||[])
    }
    items.push(replacement)
    props=current?props.map(p=>p===current?replacement:p):[...props,replacement]
  }
  if(!items.length)return []
  const context=featuredItemContext(project)
  const {mapped}=resolveFeaturedItems(context,props)
  const featured=new Set(Array.from(mapped?.values()||[],p=>p.id))
  return items.flatMap(item=>{
    const linked=originals.find(p=>(isBriefAsset(p.id)?p.id:photoAssetId(p))===item.id)
    const photo=currentProductPhoto(item,originals,linked)
    if(forAssetImage||item.garmentReference?.photo||item.custom&&wearableReferencePhoto(item)){
      const marks=physicalProductMarks(item,photo,evidence)
      if(marks!==undefined){
        const oldPhoto=linked&&photo!==linked
        const previous=[...(superseded.get(item)||[]),...(oldPhoto?physicalProductMarks({},linked,evidence):[])]
        return [{name:item.name,...wearableCategoryFields(item.name,photo?.recognizedName||photo?.name||item.wearableCategory),marks,
          ...(oldPhoto||superseded.has(item)?{supersededPhotoMarks:[...new Set(previous)]}:{})}]
      }
    }
    if(photo)return [{name:item.name,...wearableCategoryFields(item.name,photo.recognizedName||photo.name),marks:photoVisibleMarks(photo)}]
    // Unmapped older inventories can still have a single promoted prop.
    const named=item.featuredSources?.some(s=>context.brief.includes(s))||
      context.themes.some(s=>!mapped?.has(s)&&item.name.includes(s)&&props.filter(p=>p.name.includes(s)).length===1)
    const onlyProp=!context.themes.length&&props.length===1&&props[0].id===item.id
    if(linked||featured.has(item.id)||named||onlyProp){
      const current=item.descriptionSource==='photo'?photoVisibleMarks({kind:'product',description:[item.description,item.details].filter(Boolean).join('。')}):[]
      return [{name:item.name,...wearableCategoryFields(item.name,item.descriptionSource==='photo'||item.garmentReference?'':item.wearableCategory),marks:authorizedReplacementMarks(project,item.name,current,photoVisibleMarks(linked))}]
    }
    return []
  })
}
