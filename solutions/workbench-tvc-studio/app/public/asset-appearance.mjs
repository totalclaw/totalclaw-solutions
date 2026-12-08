import {assetText} from './templates.mjs'

// Receipts with this version have passed the audit of the assembled prompt,
// including camera notes and the scene's art direction.
export const appearanceReviewVersion=1

// A compact change detector for older image records and video prompt receipts.
export function fingerprint(text){
  let a=2166136261,b=5381
  for(let i=0;i<text.length;i++){
    const c=text.charCodeAt(i)
    a=Math.imul(a^c,16777619)
    b=Math.imul(b,33)^c
  }
  return [text.length,a>>>0,b>>>0].map(n=>n.toString(36)).join('.')
}
const legacyImages=new WeakMap()
export function photoFingerprint(owner,url){
  const cached=legacyImages.get(owner)
  if(cached?.url===url)return cached.key
  const key=fingerprint(url)
  legacyImages.set(owner,{url,key})
  return key
}
export function videoPhotoRevision(asset){
  return asset.url?(asset.imageRevision||photoFingerprint(asset,asset.url)):''
}

export function currentVideoAppearance(asset){
  const observation=asset.videoAppearance
  if(!asset.url||asset.custom||!observation||observation.revision!==videoPhotoRevision(asset))return
  return observation.fields
}

// Keep the previous specifications separate from the authoritative current fields.
// These snapshots are also usable when the original image has been replaced.
export function previousAssetAppearances(asset){
  const observed=currentVideoAppearance(asset)
  const current=observed?assetText({...asset,...observed}):assetText(asset)
  const oldName=asset.previousWearableName
  return [...new Set([asset.original,...(asset.appearanceHistory||[]),observed&&assetText(asset),oldName&&oldName!==asset.name?'名称：'+oldName:'']
    .filter(text=>typeof text==='string'&&text.trim()&&text!==current))]
}

export function hasAppearanceChange(asset){
  return Boolean(asset.appearanceUpdatedAt||asset.wardrobeEdit||asset.garmentReference||
    asset.custom&&asset.imageRevision||Object.keys(asset.garmentTextRevisions||{}).length||previousAssetAppearances(asset).length)
}

export function needsVideoPhotoObservation(asset){
  return Boolean(asset.url&&!asset.custom&&hasAppearanceChange(asset)&&!currentVideoAppearance(asset))
}

export function recordVideoPhotoObservation(asset,revision,result){
  if(!revision||asset.custom||revision!==videoPhotoRevision(asset)||typeof result?.description!=='string'||!result.description.trim())return false
  const fields={}
  for(const key of ['description','details','style'])fields[key]=typeof result[key]==='string'?result[key].trim():''
  asset.videoAppearance={revision,fields}
  return true
}

export function recordAppearanceChange(asset,previous){
  const current=assetText(asset)
  const observed=currentVideoAppearance(previous)
  const old=[...previousAssetAppearances(previous),assetText(previous)]
  if(observed)old.push(assetText({...previous,...observed}))
  asset.appearanceHistory=[...new Set(old)].filter(text=>text!==current)
  asset.appearanceUpdatedAt=Math.max(Date.now(),(previous.appearanceUpdatedAt||0)+1)
}
