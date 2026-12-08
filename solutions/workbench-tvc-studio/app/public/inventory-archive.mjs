import {assetText} from './templates.mjs'

function shouldKeep(asset){
  if(asset.url||asset.custom||asset.job||asset.wardrobeDraft||asset.garmentReference||asset.previousImageTask||asset.lastImageRequest)return true
  if(asset.appearanceUpdatedAt||asset.appearanceHistory?.length||asset.original===null)return true
  if(typeof asset.original==='string'&&asset.original!==assetText(asset))return true
  return Array.isArray(asset.originalShotIds)&&JSON.stringify(asset.shotIds)!==JSON.stringify(asset.originalShotIds)
}

export function archiveRemovedAssets(project,assets){
  for(const asset of assets.filter(shouldKeep)){
    const archive=project.inventoryArchive??=[]
    const snapshot=structuredClone(asset)
    const previous=archive.find(entry=>entry.key===snapshot.inventoryArchiveKey)
    // A restored copy may have received a new ID to avoid replacing an active asset.
    if(previous)snapshot.id=previous.asset.id
    delete snapshot.inventoryArchiveKey
    const matches=archive.filter(entry=>entry.setId===project.assetSetId&&entry.asset.id===snapshot.id)
    if(matches.some(entry=>JSON.stringify(entry.asset)===JSON.stringify(snapshot)))continue
    archive.push({key:crypto.randomUUID(),setId:project.assetSetId,asset:snapshot})
  }
}

// Historical snapshots survive a save from a tab that hasn't seen them yet.
export function mergeInventoryArchive(project,stored){
  if(project.id!==stored?.id||!stored.inventoryArchive?.length)return
  const archive=project.inventoryArchive??=[]
  const known=new Set(archive.map(entry=>entry.key))
  for(const entry of stored.inventoryArchive)if(!known.has(entry.key))archive.push(structuredClone(entry))
}

export function restoreInventoryAsset(project,key){
  const entry=project.inventoryArchive?.find(entry=>entry.key===key)
  if(!entry||project.assets.some(a=>a.inventoryArchiveKey===key))return
  const asset=structuredClone(entry.asset)
  if(project.assets.some(a=>a.id===asset.id))asset.id=crypto.randomUUID()
  const shotIds=new Set(entry.setId===project.assetSetId?project.shots.map(shot=>shot.id):[])
  asset.shotIds=(asset.shotIds||[]).filter(id=>shotIds.has(id))
  if(asset.closeups)asset.closeups=asset.closeups.filter(c=>shotIds.has(c.shotId))
  if(asset.shotInteractions)asset.shotInteractions=Object.fromEntries(Object.entries(asset.shotInteractions).filter(([id])=>shotIds.has(id)))
  asset.inventoryArchiveKey=key
  project.assets.push(asset)
  return asset
}
