import {channelRatio} from './display-copy.mjs'
import {selectedTagCategory} from './creative-category.mjs'
import {briefPhotos,briefProductAssetId,referenceContext,renumberBriefPhotos,verifiedMarkRegionVersion} from './brief-product.mjs'
import {brandContext} from './brand-marks.mjs'
import {numberStoryScript} from './story-numbering.mjs'
import {syncReplacedGarments} from './garment-copy.mjs'
import {lookSignature} from './character-looks.mjs'
import {currentVideoAppearance,videoPhotoRevision} from './asset-appearance.mjs'
import {normalizeSceneSettings} from './asset-images.mjs'
import {invalidateVideoAppearance} from './video-prompts.mjs'
import {mergeInventoryArchive} from './inventory-archive.mjs'
import {mirrorFile,localFolders,syncFolder} from './project-folders.mjs'
import {backupApi,planSync} from './project-backup.mjs'

const database = new Promise((resolve,reject)=>{
  const req = indexedDB.open('frame-studio-projects',1)
  req.onupgradeneeded=()=>{req.result.createObjectStore('projects',{keyPath:'id'});req.result.createObjectStore('media')}
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(new Error('浏览器无法打开本地草稿库。'))
})
function read(request){
  return new Promise((resolve,reject)=>{
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
  })
}
async function transaction(stores,mode,run) {
  const db=await database
  const tx=db.transaction(stores,mode)
  const finished=new Promise((resolve,reject)=>{
    tx.oncomplete=resolve
    tx.onabort=()=>reject(tx.error)
  })
  try{
    const [result]=await Promise.all([Promise.resolve().then(()=>run(tx)),finished])
    return result
  }catch(error){
    try{tx.abort()}catch{}
    if(error?.code==='PROJECT_DELETED')throw error
    throw new Error('本机存储不可用或空间不足，请检查浏览器存储设置。',{cause:error})
  }
}

// Media uses string keys; a compound key can retain just the deleted ID without
// upgrading IndexedDB while the user has other studio tabs open.
const deletionKey=id=>['deleted-project',id]
async function requireLiveProject(media,id){
  if(await read(media.getKey(deletionKey(id)))){
    throw Object.assign(new Error('此项目已删除。'),{code:'PROJECT_DELETED'})
  }
}
export async function getProject(id){
  // 刚从工作目录备份里取回的项目：等它的生成文件还原进浏览器存储再打开（最多等 30 秒，之后照常打开，文件陆续补上）
  const pending=restoringMedia.get(id)
  if(pending)await Promise.race([pending,new Promise(r=>setTimeout(r,30000))])
  const project=await transaction(['projects','media'],'readonly',async tx=>{
    if(await read(tx.objectStore('media').getKey(deletionKey(id))))return
    return read(tx.objectStore('projects').get(id))
  })
  if(project?.briefPhotos?.some((photo,i)=>photo.number!==i+1)){
    const current=hasCurrentStories(project)
    renumberBriefPhotos(project)
    if(current)project.storySignature=signature(project)
  }
  return project
}
const listLocal=()=>transaction(['projects','media'],'readonly',async tx=>{
  // An already-open tab running older code might have written a deleted draft.
  const deletedRange=IDBKeyRange.bound(['deleted-project'],['deleted-project',[]])
  const [projects,markers]=await Promise.all([
    read(tx.objectStore('projects').getAll()),read(tx.objectStore('media').getAllKeys(deletedRange))
  ])
  const deleted=new Set(markers.map(key=>key[1]))
  return projects.filter(p=>!deleted.has(p.id))
})
// ── 「我的项目」备份到本机工作目录（见 project-backup.mjs、app/local/project-store.mjs） ──
// 浏览器存储按「页面地址 + 外层页面地址」分开：开发版 / 安装版、换端口都是另一份存储。列项目时先和工作目录里的备份对一遍：
// 备份里有、这份存储里没有（或备份更新）的取回来；这份存储里有、备份没有（或更新）的推上去，顺带把生成文件补进项目文件夹。
const restoringMedia=new Map()
let syncing=null
const deletedLocally=()=>transaction('media','readonly',async tx=>new Set((await read(tx.objectStore('media').getAllKeys(IDBKeyRange.bound(['deleted-project'],['deleted-project',[]])))).map(key=>key[1])))
const localRecord=id=>transaction('projects','readonly',tx=>read(tx.objectStore('projects').get(id)))
async function restoreRecord(project){
  await transaction(['projects','media'],'readwrite',async tx=>{
    await requireLiveProject(tx.objectStore('media'),project.id)
    await read(tx.objectStore('projects').put(project))
  })
}
/** 备份里登记的生成文件，浏览器存储里没有的逐个取回（一次一个，不占满本机服务） */
function restoreMedia(id,list){
  const run=(async()=>{
    for(const {key} of list){
      try{
        if(await transaction('media','readonly',tx=>read(tx.objectStore('media').getKey(key))))continue
        const blob=await backupApi.media(id,key)
        await transaction('media','readwrite',async tx=>{const media=tx.objectStore('media');await requireLiveProject(media,id);await read(media.put(blob,key))})
      }catch(err){console.warn('取回项目文件失败',key,err?.message||err)}
    }
  })()
  restoringMedia.set(id,run)
  run.finally(()=>{if(restoringMedia.get(id)===run)restoringMedia.delete(id)})
  return run
}
async function syncWithDisk(){
  const [remote,local,deleted]=await Promise.all([backupApi.list(),listLocal(),deletedLocally()])
  const plan=planSync(local,remote,deleted)
  for(const id of plan.drop){try{await deleteLocal(id)}catch(err){console.warn('同步删除失败',id,err?.message||err)}}
  for(const id of plan.restore){
    try{
      const rec=await backupApi.get(id)
      if(!rec?.project||rec.project.id!==id)continue
      await restoreRecord(rec.project)
      if(rec.media.length)void restoreMedia(id,rec.media)
    }catch(err){console.warn('从备份取回项目失败',id,err?.message||err)}
  }
  for(const id of plan.push){
    const p=local.find(x=>x.id===id)
    try{
      await backupApi.put(p)
      void projectMediaFiles(id).then(items=>syncFolder(id,projectName(p,''),items)).catch(()=>{})
    }catch(err){console.warn('备份项目失败',id,err?.message||err)}
  }
}
export async function listProjects(){
  if(localFolders()){
    if(!syncing)syncing=syncWithDisk().catch(err=>console.warn('项目备份同步失败',err?.message||err)).finally(()=>{syncing=null})
    await Promise.race([syncing,new Promise(r=>setTimeout(r,8000))])
  }
  return listLocal()
}
// 每次保存后 1.2 秒把最新记录推到备份（连续保存只推最后一次）
const backupTimers=new Map()
function scheduleBackup(id){
  if(!localFolders())return
  clearTimeout(backupTimers.get(id))
  backupTimers.set(id,setTimeout(async()=>{
    backupTimers.delete(id)
    try{const p=await localRecord(id);if(p)await backupApi.put(p)}catch(err){console.warn('项目备份失败',id,err?.message||err)}
  },1200))
}

function mergeImageRequest(asset,latest){
  // An older tab may autosave while the issuing tab is closing or reloading.
  // Remember finished request IDs too, so a late save cannot resurrect one.
  const remote=latest?.job
  if((remote?.channel==='libtv'||remote?.channel==='own')&&remote.id!==asset.job?.id&&remote.id!==asset.lastImageRequest?.id&&
      remote.submittedAt>Math.max(asset.imageUpdatedAt||0,asset.job?.submittedAt||0,asset.lastImageRequest?.submittedAt||0)){
    asset.job={...remote}
    asset.lastImageRequest={id:remote.id,submittedAt:remote.submittedAt}
    if(remote.wardrobe?.fromDraft&&latest.wardrobeDraft)asset.wardrobeDraft={...latest.wardrobeDraft}
    delete asset.error
    return true
  }
  if(asset.job&&!remote&&latest?.lastImageRequest?.id===asset.job.id){
    asset.lastImageRequest=latest.lastImageRequest
    delete asset.job
    delete asset.discardPendingImage
    if(latest.error)asset.error=latest.error
    return true
  }
  const receipt=latest?.lastImageRequest
  if(!remote&&!asset.job&&receipt?.failedLookCorrection&&receipt.failedLookCorrection.sourceRevision===videoPhotoRevision(asset)&&
    (receipt.submittedAt>(asset.lastImageRequest?.submittedAt||0)||receipt.id===asset.lastImageRequest?.id&&!asset.lastImageRequest.failedLookCorrection)){
    asset.lastImageRequest=structuredClone(receipt)
    if(latest.error)asset.error=latest.error
    return true
  }
  return false
}
function mergeMarkScan(target,stored){
  if(!Array.isArray(stored?.markRegions))return
  if(Array.isArray(target.markRegions)){
    if(stored.markRegionVersion!==verifiedMarkRegionVersion)return
    if(target.markRegionVersion===verifiedMarkRegionVersion){
      const local=target.markReviewedAt||0,remote=stored.markReviewedAt||0
      if(remote<local||remote===local&&(target.markRegions.length||!stored.markRegions.length))return
    }
  }
  target.markRegions=structuredClone(stored.markRegions)
  if(stored.markRegionVersion===verifiedMarkRegionVersion)target.markRegionVersion=verifiedMarkRegionVersion
  else delete target.markRegionVersion
  if(stored.markReviewedAt)target.markReviewedAt=stored.markReviewedAt
  else delete target.markReviewedAt
  return true
}
// A stale window saving a draft must not restore an earlier image.
export function mergeProjectImages(project,stored){
  if(!stored||stored.id!==project.id||stored.assetSetId!==project.assetSetId)return []
  const changed=[],requests=[],observations=[]
  const removedLinks=new Set()
  let addedAsset=false
  // Preserve a completed scan in a tab that still has the same original
  // pixels. Never move crop coordinates onto a replacement or a render.
  const storedPhotos=briefPhotos(stored)
  for(const photo of project.briefPhotos||[]){
    if(photo.kind!=='product')continue
    const previous=storedPhotos.find(p=>p.kind==='product'&&p.id===photo.id&&p.url===photo.url)
    mergeMarkScan(photo,previous)
  }
  if(!project.briefPhotos&&project.briefProduct){
    const previous=storedPhotos.find(p=>p.kind==='product'&&p.assetId===briefProductAssetId&&p.url===project.briefProduct.url)
    mergeMarkScan(project.briefProduct,previous)
  }
  for(const garment of stored.assets||[]){
    const origin=garment.wardrobeCreated&&garment.garmentReference
    const actor=origin&&project.assets?.find(a=>a.id===origin.actorId)
    if(actor&&actor.imageRevision!==origin.actorRevision&&!project.assets.some(a=>a.id===garment.id)){
      if(project.inventoryArchive?.some(entry=>entry.setId===project.assetSetId&&entry.asset.id===garment.id&&entry.asset.garmentReference?.actorRevision===origin.actorRevision))continue
      const copy=structuredClone(garment)
      project.assets.push(copy)
      addedAsset=true
      changed.push(copy)
    }
  }
  // Bring each reference up to date before comparing an incoming character
  // sheet's signature, including the first look used by later looks.
  const imageOrder=a=>a.type==='character'?1+(a.look?.order||0):0
  for(const asset of [...(project.assets||[])].sort((a,b)=>imageOrder(a)-imageOrder(b))){
    const latest=stored.assets?.find(other=>other.id===asset.id&&other.type===asset.type)
    if(mergeImageRequest(asset,latest))requests.push(asset)
    if(!latest)continue
    let preferBoundPhoto=false
    if(asset.type==='character'&&(asset.wearableBindingAt||latest.wearableBindingAt)){
      const newerBinding=(latest.wearableBindingAt||0)>(asset.wearableBindingAt||0)
      if(newerBinding){
        const expected=lookSignature(latest,stored.assets)
        // Recover the uploaded item as well when a second tab was already
        // open before the user added it on the asset page.
        for(const id of latest.look?.wearableIds||[]){
          const prop=stored.assets.find(a=>a.id===id&&a.type==='prop'&&a.custom)
          if(prop&&!project.assets.some(a=>a.id===id)){
            const copy=structuredClone(prop)
            project.assets.push(copy);changed.push(copy)
          }
        }
        for(const key of ['look','explicitGarmentIds','wearableBindingAt']){
          if(latest[key]===undefined)delete asset[key]
          else asset[key]=structuredClone(latest[key])
        }
        if(expected&&asset.lookMatch?.signature!==expected){
          // A stale tab may be trying to save an unsigned completed job over
          // the photo retained when the product binding changed.
          preferBoundPhoto=!asset.custom&&videoPhotoRevision(latest)!==videoPhotoRevision(asset)
          delete asset.lookMatch
          if(asset.url)asset.lookRefreshRequired=true
          if(asset.job&&(asset.job.lookSignature||'')!==expected)asset.discardPendingImage=true
        }
        changed.push(asset)
      }else if(asset.wearableBindingAt&&!latest.custom&&latest.imageUpdatedAt&&latest.imageRevision!==asset.imageRevision){
        const expected=lookSignature(asset,project.assets)
        if(expected&&latest.lookMatch?.signature!==expected)continue
      }
    }
    if(asset.type==='prop'&&asset.imageRevision===latest.imageRevision&&asset.url===latest.url){
      if(asset.garmentReference?.photo&&asset.garmentReference.photo===latest.garmentReference?.photo){
        mergeMarkScan(asset.garmentReference,latest.garmentReference)
      }else if(asset.custom&&!asset.garmentReference&&latest.markPhoto?.image){
        if(!asset.markPhoto)asset.markPhoto=structuredClone(latest.markPhoto)
        else if(asset.markPhoto.image===latest.markPhoto.image)mergeMarkScan(asset.markPhoto,latest.markPhoto)
      }else if(!asset.custom&&!asset.garmentReference&&latest.stillMarkPhoto&&latest.stillMarkPhoto.url===asset.url&&latest.stillMarkPhoto.revision===(asset.imageRevision||'')){
        const scan=latest.stillMarkPhoto
        if(asset.stillMarkPhoto?.url!==scan.url||asset.stillMarkPhoto.revision!==scan.revision)asset.stillMarkPhoto=structuredClone(scan)
        else if(mergeMarkScan(asset.stillMarkPhoto,scan)){
          if(scan.pixels)asset.stillMarkPhoto.pixels=scan.pixels
          else delete asset.stillMarkPhoto.pixels
        }
      }
    }
    // Two tabs may finish recognition for the same image. Reuse the saved
    // result in both, without replacing a newer image's observation.
    if(currentVideoAppearance(latest)&&videoPhotoRevision(asset)===videoPhotoRevision(latest)&&
      JSON.stringify(asset.videoAppearance)!==JSON.stringify(latest.videoAppearance)){
      asset.videoAppearance=structuredClone(latest.videoAppearance)
      observations.push(asset)
    }
    const newerCopy=latest.appearanceUpdatedAt>(asset.appearanceUpdatedAt||0)
    if(newerCopy){
      if(Array.isArray(latest.shotIds)){
        for(const id of asset.shotIds||[])if(!latest.shotIds.includes(id))removedLinks.add(id)
        asset.shotIds=[...latest.shotIds]
      }
      for(const key of ['name','description','details','featureMarkLabels','style','look','explicitGarmentIds','garmentTextRevisions','propSubject','wearableCategory','descriptionSource','previousWearableName','appearanceHistory','appearanceUpdatedAt']){
        if(latest[key]===undefined)delete asset[key]
        else asset[key]=structuredClone(latest[key])
      }
    }
    if(!preferBoundPhoto&&(!latest.imageUpdatedAt||asset.imageRevision===latest.imageRevision||(asset.imageUpdatedAt||0)>latest.imageUpdatedAt)){
      if(newerCopy)changed.push(asset)
      continue
    }
    for(const key of ['url','imageRevision','imageUpdatedAt','custom','markPhoto','stillMarkPhoto','wardrobeEdit','lookCorrection','garmentReference','lookRefreshRequired','lookMatch','videoAppearance']){
      if(latest[key]===undefined)delete asset[key]
      else asset[key]=latest[key]
    }
    const copyCurrent=(latest.appearanceUpdatedAt||0)>=(asset.appearanceUpdatedAt||0)
    if(copyCurrent&&latest.wardrobeEdit)asset.details=latest.details
    if(copyCurrent&&latest.explicitGarmentIds){
      asset.look=structuredClone(latest.look)
      asset.explicitGarmentIds=[...latest.explicitGarmentIds]
    }
    if(copyCurrent&&(latest.custom||latest.garmentReference)){
      if(latest.featureMarkLabels)asset.featureMarkLabels=structuredClone(latest.featureMarkLabels)
      else delete asset.featureMarkLabels
      if(latest.garmentReference||latest.descriptionSource==='photo'||latest.wearableCategory===undefined)delete asset.wearableCategory
      else asset.wearableCategory=latest.wearableCategory
      for(const key of ['name','description','details','style','propSubject','descriptionSource','previousWearableName']){
        if(latest[key]!==undefined)asset[key]=latest[key]
      }
    }
    if(asset.type==='character'&&asset.wearableBindingAt){
      const expected=lookSignature(asset,project.assets)
      if(expected&&asset.lookMatch?.signature!==expected){
        delete asset.lookMatch
        if(asset.url)asset.lookRefreshRequired=true
      }
    }
    if(!(asset.job?.submittedAt>latest.imageUpdatedAt)){
      if(latest.lastImageRequest)asset.lastImageRequest=latest.lastImageRequest
      delete asset.job
      delete asset.discardPendingImage
      delete asset.wardrobeDraft
      delete asset.error
    }
    delete asset.imagePreviewPending
    changed.push(asset)
  }
  if(changed.length){
    // A garment upload changes character text even though the character image is still the old one.
    for(const prop of changed.filter(a=>a.type==='prop'&&a.custom)){
      for(const local of project.assets.filter(a=>a.type==='character')){
        const remote=stored.assets.find(a=>a.id===local.id)
        if(remote?.garmentTextRevisions?.[prop.id]===prop.imageRevision&&!local.explicitGarmentIds?.includes(prop.id)){
          local.explicitGarmentIds=[...(local.explicitGarmentIds||[]),prop.id]
        }
      }
      changed.push(...syncReplacedGarments(project.assets,[prop]))
    }
    for(const prop of changed.filter(a=>a.garmentReference&&!a.lookRefreshRequired)){
      const {actorId,actorRevision}=prop.garmentReference
      const wearer=project.assets.find(a=>a.id===actorId&&a.imageRevision===actorRevision)
      const latest=stored.assets.find(a=>a.id===actorId&&a.imageRevision===actorRevision)
      if(wearer&&latest?.lookMatch){
        wearer.lookMatch={...latest.lookMatch}
        if(wearer.wardrobeEdit)wearer.wardrobeEdit.signature=latest.lookMatch.signature
      }
    }
    project.confirmed=false
  }
  if(changed.length||observations.length){
    const updated=[...changed,...observations]
    normalizeSceneSettings(updated,project.assets)
    invalidateVideoAppearance(project,updated.map(a=>a.id),removedLinks)
  }
  // A newly created wardrobe prop may be linked to additional shots by inventory review.
  if(addedAsset)for(const shot of project.shots||[])delete shot.review
  return [...new Set([...changed,...requests,...observations])]
}

const frameProgress={draw:0,poll:1,video:2,stopped:3,complete:4}
const videoProgress={preparing:0,quoted:1,unstarted:1,checking:2,unknown:2,submitted:3,failed:4,done:5}
function newerStoryboardRun(local,remote){
  if(!local)return true
  if(local.videoId!==remote.videoId){
    // A late poll from an old take must not supersede a more recent authorization.
    return (remote.startedAt??remote.updatedAt)>(local.startedAt??local.updatedAt)
  }
  // An automatic retry keeps the authorized take but draws a new frame.
  if(local.frameId!==remote.frameId)return (remote.previousFailure?.count||0)>(local.previousFailure?.count||0)
  if(local.signature!==remote.signature){
    // Another tab may have finished reading the final paragraph and binding
    // its images since this tab saved the unbound authorization for this take.
    return !local.binding&&!!remote.binding&&local.signature===remote.unboundSignature&&
      local.sourceSignature===remote.binding.sourceSignature&&local.startedAt===remote.startedAt
  }
  if(frameProgress[local.phase]!==frameProgress[remote.phase])return frameProgress[remote.phase]>frameProgress[local.phase]
  return remote.updatedAt>local.updatedAt
}
function newerStoryboardSample(local,remote){
  if(local?.id!==remote.id)return true
  if(local.state==='done'||remote.state==='done')return remote.state==='done'&&local.state!=='done'
  if(local.state==='failed'||remote.state==='failed')return remote.state==='failed'&&local.state!=='failed'
  // A later platform check can report 'unstarted' after an ambiguous submission.
  const time=s=>Math.max(s.checkedAt||0,s.verifiedAt||0,s.submittedAt||0)
  if(time(local)!==time(remote))return time(remote)>time(local)
  return videoProgress[remote.state]>videoProgress[local.state]
}

// Merge only receipts belonging to this cut and the exact authorized video.
// Keep the user's current shot, review, editable prompt and unrelated takes.
export function mergeStoryboardReceipts(project,stored){
  if(!stored||project.id!==stored.id||project.assetSetId!==stored.assetSetId||
    project.shotsStory!==stored.shotsStory||project.shotsStoryContent!==stored.shotsStoryContent)return []
  const changed=[]
  for(const shot of project.shots||[]){
    const latest=stored.shots?.find(other=>other.id===shot.id),remote=latest?.storyboardRun
    if(!remote?.videoId||!remote.frameId||!remote.signature||!Number.isFinite(remote.updatedAt))continue
    const local=shot.storyboardRun
    if(!local&&!shot.review&&project.inventoryReviewed===false)continue
    let updated=false
    if(newerStoryboardRun(local,remote)){
      shot.storyboardRun=structuredClone(remote)
      if(remote.phase==='stopped'&&latest.error&&!shot.error)shot.error=latest.error
      updated=true
    }
    if(shot.storyboardRun?.videoId===remote.videoId&&shot.storyboardRun.frameId===remote.frameId&&shot.storyboardRun.signature===remote.signature&&
      latest.sample?.id===remote.videoId&&latest.sample.frameId===remote.frameId){
      const sample=shot.sample
      if((!sample||sample.id===remote.videoId||sample.id===remote.previousSampleId||
        (local&&local.videoId!==remote.videoId&&sample.id===local.videoId))&&newerStoryboardSample(sample,latest.sample)){
        shot.sample=structuredClone(latest.sample)
        if(latest.sample.state==='failed'&&latest.error&&!shot.error)shot.error=latest.error
        updated=true
      }
      const key=project.id+'/'+shot.id+'/'+remote.videoId
      if(shot.sample?.id===remote.videoId&&latest.video?.taskId===remote.videoId&&latest.mediaKey===key&&
        (shot.mediaKey!==key||shot.video?.taskId!==remote.videoId)){
        shot.video=structuredClone(latest.video)
        shot.mediaKey=key
        if(Number.isFinite(latest.sourceDuration))shot.sourceDuration=latest.sourceDuration
        updated=true
      }
    }
    if(updated)changed.push(shot)
  }
  return changed
}

export const saveProject=p=>transaction(['projects','media'],'readwrite',async tx=>{
  await requireLiveProject(tx.objectStore('media'),p.id)
  const store=tx.objectStore('projects')
  const previous=await read(store.get(p.id))
  mergeInventoryArchive(p,previous)
  mergeCompletedStoryboard(p,previous)
  mergeProjectImages(p,previous)
  mergeStoryboardReceipts(p,previous)
  await read(store.put(p))
  return previous
}).then(previous=>{scheduleBackup(p.id);return previous})

export function storyboardInput(project){
  const story=project.stories.find(s=>s.id===project.selected)
  if(!story)return
  return {brief:project.brief.trim(),duration:project.duration,platform:project.platform,ratio:project.ratio,
    ...referenceContext(project),...brandContext(project),story:{...story,script:numberStoryScript(story.script,project.brief)}}
}
export const storyboardSource=project=>JSON.stringify(storyboardInput(project))
const storyJobKey=id=>id+'/storyboard-job'
export const savedStoryboardJob=id=>getMedia(storyJobKey(id))

// The authorization is a distinct record, so routine autosaves from another
// tab cannot erase a running job or give a double-click a second request ID.
export const claimStoryboardJob=(id,source,version)=>transaction(['projects','media'],'readwrite',async tx=>{
  const media=tx.objectStore('media')
  await requireLiveProject(media,id)
  const project=await read(tx.objectStore('projects').get(id))
  if(!project||storyboardSource(project)!==source||(project.storyboardGeneration||0)!==version)return
  const key=storyJobKey(id),previous=await read(media.get(key))
  if(previous?.source===source&&previous.status!=='failed')return previous
  const job={jobId:crypto.randomUUID(),source,status:'running',message:'正在安排分镜时长…',shots:[],total:0}
  await read(media.put(job,key))
  return job
})

export const saveStoryboardJobProgress=(id,job)=>transaction('media','readwrite',async tx=>{
  const media=tx.objectStore('media'),key=storyJobKey(id)
  const previous=await read(media.get(key))
  if(previous?.jobId===job.jobId&&job.shots.length>=previous.shots.length)await read(media.put(job,key))
})

// Commit against the latest project in the same transaction as retiring the
// job, even when two tabs observe the same completion.
export const finishStoryboardJob=(id,job,apply)=>transaction(['projects','media'],'readwrite',async tx=>{
  const media=tx.objectStore('media'),projects=tx.objectStore('projects'),key=storyJobKey(id)
  const latest=await read(projects.get(id))
  if(latest?.completedStoryboardJob===job.jobId)return latest
  const active=await read(media.get(key))
  if(!latest||active?.jobId!==job.jobId||storyboardSource(latest)!==job.source)return
  apply(latest)
  latest.storyboardGeneration=(latest.storyboardGeneration||0)+1
  latest.completedStoryboardJob=job.jobId
  latest.updated=Date.now()
  await Promise.all([read(projects.put(latest)),read(media.delete(key))])
  return latest
})

export function mergeCompletedStoryboard(project,stored){
  if(project.id!==stored?.id||!stored.storyboardGeneration||stored.storyboardGeneration<=(project.storyboardGeneration||0))return false
  project.storyboardGeneration=stored.storyboardGeneration
  project.completedStoryboardJob=stored.completedStoryboardJob
  // A newly generated set of stories in this tab intentionally resets its
  // downstream content. Do not attach a storyboard for a different script.
  if(!project.stories.some(s=>s.id===stored.shotsStory&&storyContent(s)===stored.shotsStoryContent))return false
  if(project.selected===stored.shotsStory&&signature(project)===signature(stored))project.stage=stored.stage
  for(const key of ['shots','shotsStory','shotsStoryContent','assets','assetSetId','inventoryReviewed','lookInventoryVersion','queuedLookImages','soundEdits','soundJobs','voiceTakes','subtitles','confirmed','reachedStage']){
    if(stored[key]===undefined)delete project[key]
    else project[key]=structuredClone(stored[key])
  }
  if(stored.brandMarkBrief===project.brief.trim()&&typeof stored.brandMarkSource==='string'){
    project.brandMarkSource=stored.brandMarkSource
    project.brandMarkBrief=stored.brandMarkBrief
  }
  return true
}
export const saveMedia=async(key,blob)=>{
  const id=key.split('/',1)[0]
  const out=await transaction('media','readwrite',async tx=>{
    const media=tx.objectStore('media')
    await requireLiveProject(media,id)
    return read(media.put(blob,key))
  })
  // 同时写一份到项目的本机文件夹（我的项目卡片上能看到、能改位置）；不等它，失败也不影响生成
  void storedProjectName(id).then(name=>mirrorFile(id,name,key,blob)).catch(()=>{})
  return out
}
/** 项目名（不走 getProject 的合并，只读原记录） */
async function storedProjectName(id){
  const p=await transaction('projects','readonly',tx=>read(tx.objectStore('projects').get(id)))
  return p?projectName(p,''):''
}
/** 这个项目存在浏览器里的生成文件（只要 Blob；任务记录等不算），给项目文件夹补齐用 */
export const projectMediaFiles=id=>transaction('media','readonly',async tx=>{
  const range=IDBKeyRange.bound(id+'/',id+'0',false,true)
  const [keys,values]=await Promise.all([read(tx.objectStore('media').getAllKeys(range)),read(tx.objectStore('media').getAll(range))])
  return keys.map((key,i)=>({key,blob:values[i]})).filter(x=>x.blob instanceof Blob&&x.blob.size).map(x=>({...x,type:x.blob.type,size:x.blob.size}))
})
export const getMedia=key=>transaction('media','readonly',tx=>read(tx.objectStore('media').get(key)))

export async function deleteProject(id){
  await deleteLocal(id)
  // 备份里也标成已删除：别的浏览器存储里的旧副本不会再把它带回来
  clearTimeout(backupTimers.get(id));backupTimers.delete(id)
  if(localFolders())await backupApi.remove(id).catch(err=>console.warn('删除项目备份失败',id,err?.message||err))
}
async function deleteLocal(id){
  if(typeof id!=='string'||!id||id.includes('/'))throw new Error('项目编号无效。')
  await transaction(['projects','media'],'readwrite',async tx=>{
    const media=tx.objectStore('media')
    // '/' is followed by '0' in IndexedDB string ordering. This range includes
    // all takes and derived narration of this project, including superseded ones.
    const mediaRange=IDBKeyRange.bound(id+'/',id+'0',false,true)
    await Promise.all([read(media.put(true,deletionKey(id))),read(tx.objectStore('projects').delete(id)),read(media.delete(mediaRange))])
  })
}
export {durationPresets,maxFilmSeconds,durationText} from './film-duration.mjs'
import {durationPresets} from './film-duration.mjs'

export function fresh(){
  const platform='抖音'
  return {id:crypto.randomUUID(),created:Date.now(),updated:Date.now(),stage:0,reachedStage:0,brief:'',platform,ratio:channelRatio(platform),duration:durationPresets[0],customDuration:false,stories:[],selected:'',shots:[],assets:[],confirmed:false,storySignature:'',shotsStory:''}
}
export function reachedStage(p){
  if(Number.isInteger(p.reachedStage))return p.reachedStage
  // Older drafts stored the open tab but did not record visits separately.
  const video=p.shots.some(s=>s.sample||s.video||s.job||s.mediaKey||s.promptDraft||s.originalVideo||s.accountRequestId)
  const audio=p.confirmed||Object.keys(p.soundEdits||{}).length||Object.keys(p.soundJobs||{}).length||p.shots.some(s=>s.review)
  return Math.max(p.stage,video?4:audio?3:p.assets.length?2:p.shots.length?1:0)
}
export function signature(p){
  const fields=[p.brief.trim(),p.platform,p.ratio,p.duration]
  const category=selectedTagCategory(p)
  if(category)fields.push(category)
  const photos=briefPhotos(p)
  if(photos.length===1&&photos[0].assetId===briefProductAssetId&&photos[0].kind==='product')fields.push(photos[0].id,photos[0].name,photos[0].description)
  else if(photos.length)fields.push(photos.map(({number,id,kind,name,description})=>[number,id,kind,name,description]))
  return JSON.stringify(fields)
}
export function storyContent(story){
  const fields=[story.title,story.angle,story.summary,story.script]
  if(story.premiumTreatment)fields.push(story.premiumTreatment)
  // 1.5.21 勾选过「旁白照原文使用」的方案，保留当时的指纹，已生成的分镜不失效
  if(story.keepNarration)fields.push('keepNarration')
  return JSON.stringify(fields)
}
export function hasCurrentStories(p){return p.stories.length>0&&signature(p)===p.storySignature}
export function currentStoryDraft(p){
  const pending=p.storyReviewDraft
  return pending&&pending.signature===signature(p)?pending.draft:undefined
}
export function hasCurrentShots(p){
  if(!p.shots.length||p.selected!==p.shotsStory)return false
  const story=p.stories.find(s=>s.id===p.selected)
  return !!story&&(!p.shotsStoryContent||p.shotsStoryContent===storyContent(story))
}
// 用户起的项目名（新建时填、项目名称栏里可改，2026-12-14 用户要求）优先；没起名的老项目照旧按故事标题 / 创意描述推断
export function projectName(p,fallback='未命名创意'){return String(p.name||'').trim() || p.stories.find(s=>s.id===p.selected)?.title || p.brief.trim().slice(0,19) || briefPhotos(p)[0]?.name || fallback}

