import {assetText} from './templates.mjs'
import {creativeRoles,premiumImageDirection,withCreativeRole} from './creative-direction.mjs'
import {highEndCategory,projectCreativeCategory} from './creative-category.mjs'
import {currentVideoAppearance,recordAppearanceChange,videoPhotoRevision} from './asset-appearance.mjs'
import {updateWearerCopy} from './garment-copy.mjs'
import {propPortraitRule} from './prop-views.mjs'
import {brandSpelling,screenOriginal,screenRule} from './mark-originals.mjs'
import {acceptsBriefImage,namedBriefPhotos,photoAssetId,photoRecognitionFields,referenceContext} from './brief-product.mjs'
import {brandContext,linkedMarkPhotos,withAssetBrand,withSceneBrand} from './brand-marks.mjs'
import {assetBrandProducts} from './asset-brand.mjs'
import {featuredItemContext} from './featured-items.mjs'
import {environmentScene,projectCharacterNames,projectPropNames,propTerms,sceneEnvironmentText} from './scene-contents.mjs'
import {changesClothing,imageChanged,lookImageInput,lookSignature,lookStatus,namedWearables,waitingSource} from './character-looks.mjs'
import {wardrobeDetails,wardrobeInput} from './wardrobe.mjs'
import {pollDelay,verificationDue as imageVerificationDue} from './generation-poll.mjs'
import {isModelSetupError} from './model-setup.mjs'

// 回执式图片任务：channel 'libtv'（LibTV 画布）或 'own'（自有模型 Seedream，见 app/local/own-media.mjs）
export const imageReceipt=job=>job?.channel==='libtv'||job?.channel==='own'
export const awaitingImage=asset=>imageReceipt(asset.job)
const channelOption=job=>({channel:job?.channel==='own'?'own':'libtv'})
export const imageInProgress=asset=>awaitingImage(asset)||Boolean(asset.imagePreviewPending)
export {imageVerificationDue}
export const imageCheckDelay=(job,now)=>pollDelay(job,12000,job.status==='done',now)

const sceneFields=['name','description','details','style']

// Repair the editable fields as well as the outgoing prompt on older projects.
// Keep asset IDs, shot links, saved images and the edit baseline intact.
export function normalizeSceneSettings(assets,catalog=assets){
  const terms=propTerms(projectPropNames(catalog))
  const people=projectCharacterNames(catalog)
  let changed=false
  for(const asset of assets.filter(a=>a.type==='scene')){
    const updates={}
    const cleaned=environmentScene(asset,terms,people)
    for(const field of sceneFields){
      if(cleaned[field]!==asset[field])updates[field]=cleaned[field]
    }
    if(Object.keys(updates).length){
      const original=asset.original===assetText(asset)
      Object.assign(asset,updates)
      if(original)asset.original=assetText(asset)
      changed=true
    }
    const fields=asset.videoAppearance?.fields
    if(fields){
      const observation=environmentScene({type:'scene',...fields},terms,people)
      for(const key of ['description','details','style']){
        if(fields[key]!==observation[key]){fields[key]=observation[key];changed=true}
      }
    }
  }
  return changed
}

export function applyReviewedAssetText(asset,sent,result){
  const original=asset.original===assetText(asset)
  const observation=currentVideoAppearance(asset)
  let changed=false
  for(const field of sceneFields){
    if(typeof result[field]!=='string'||result[field]===sent[field])continue
    asset[field]=result[field]
    if(observation&&field in observation)observation[field]=result[field]
    changed=true
  }
  if(changed&&original)asset.original=assetText(asset)
  return changed
}

export {applyReviewedAssetText as applyReviewedScene}

export function sceneStyleInput(project,fields,shotIds,referenceIds=[]){
  const excludedProps=projectPropNames(project.assets),terms=propTerms(excludedProps)
  const excludedCharacters=projectCharacterNames(project.assets)
  const environmental=text=>sceneEnvironmentText(text,terms,excludedCharacters)
  const {brief,brandMarkSource}=brandContext(project)
  const sceneBrief=environmental(brief)
  const references=(referenceContext(project).briefReferences||[]).filter(ref=>
    referenceIds.includes(ref.id)&&acceptsBriefImage('scene',ref.kind))
  const shots=project.shots.filter(s=>shotIds.includes(s.id)).map(s=>({
    id:s.id,visual:environmental(s.visual),lighting:environmental(s.lighting)
  }))
  const creativeCategory=projectCreativeCategory(project)
  return {scene:environmentScene({type:'scene',...fields},terms,excludedCharacters),shots,excludedProps,excludedCharacters,
    ...(creativeCategory?{creativeCategory}:{}),
    brief:sceneBrief,...(brandMarkSource!==undefined?{brandMarkSource:sceneBrief.includes(brandMarkSource)?brandMarkSource:''}:{}),
    briefReferences:references.map(({id,number,kind,name,description})=>({id,number,kind,name:environmental(name),description:environmental(description)}))}
}

export function migrateImageJobs(assets){
  let changed=false
  for(const asset of assets){
    if((asset.job&&!awaitingImage(asset))||asset.accountRequestId||asset.imageRetry){
      asset.previousImageTask={job:asset.job,requestId:asset.accountRequestId,retry:asset.imageRetry}
      if(!awaitingImage(asset))delete asset.job
      delete asset.accountRequestId
      delete asset.imageRetry
      delete asset.discardPendingImage
      delete asset.error
      changed=true
    }
    const d=asset.wardrobeDraft
    if(!asset.job&&d?.provider==='libtv'&&d.requestId){
      asset.job={id:d.requestId,channel:'libtv',status:d.result?'done':d.jobId?'submitted':'submitting',
        submittedAt:d.submittedAt||0,wardrobe:{part:d.part,note:d.note||'',fromDraft:true},lookSignature:lookSignature(asset,assets)}
      delete d.result
      delete d.requestId
      delete d.jobId
      d.submitted=true
      changed=true
    }
    if(d&&!d.result&&d.provider!=='libtv'&&(d.requestId||d.jobId)){
      d.previousTask={id:d.jobId,requestId:d.requestId}
      delete d.jobId
      delete d.requestId
      changed=true
    }
  }
  return changed
}
export function supersedeAssetImage(asset){
  if(awaitingImage(asset))asset.discardPendingImage=true
  delete asset.wardrobeEdit
  delete asset.lookCorrection
  if(asset.lastImageRequest?.failedLookCorrection)delete asset.lastImageRequest.failedLookCorrection
  delete asset.garmentReference
  if(asset.type==='prop')delete asset.lookRefreshRequired
  delete asset.imagePreviewPending
  delete asset.error
}
export function assetImageStatus(asset,active){
  if(active)return active
  if(awaitingImage(asset)){
    const labels={submitting:'正在提交图片',submitted:'正在生成图片',unknown:'等待图片结果',done:'已出图，正在取回原图'}
    return labels[asset.job.status]||'已提交生成'
  }
  // 没配置模型不算生成失败：重绘也没用，卡片上的说明带「去模型配置」
  if(isModelSetupError(asset.error))return '待生成'
  return asset.error?'生成失败，请点击「重绘」':asset.custom?'自定义上传':asset.url?'已生成':'待生成'
}

/** 用户在资产里填的招牌文字（如公司名称）：放在品牌规范之后，作为用户明确指定的文字写到招牌上 */
export function signTextRule(prompt,asset){
  const text=String(asset?.signText||'').trim()
  if(!text||(asset.type!=='prop'&&asset.type!=='scene'))return prompt
  return prompt+'\n\n招牌文字（用户在资产里明确指定，优先于上面的品牌规范）：在'+(asset.type==='scene'?'画面中的招牌、门头或标牌':'这件道具的正面')+'上清晰写出「'+text+'」，'+
    '字形端正完整、醒目易读，与材质协调（如雕刻、烫金或亚克力字），逐字照写，不写错、不增删、不换字，除这段文字外不加其他字样。'
}

async function assetImageInput(asset,assets,readReference,briefPhotos,branding,products,project){
  if(asset.type==='prop'&&asset.garmentReference){
    const prompt=[assetText(asset,true),'图1是本次上传的单品实物。以照片为准还原颜色、廓形、裁剪和可见细节，只输出该单品本身的白底道具设定图。',propPortraitRule].join('\n')
    const photo=await readReference({...asset,url:asset.garmentReference.photo},'product')
    return {title:asset.name,assetType:'prop',mode:'garmentReference',prompt:withAssetBrand(prompt,branding,products),references:[photo]}
  }
  const {guidance,...binding}=await lookImageInput(asset,assets,readReference)
  const notes=[]
  for(const id of asset.referenceIds||[]){
    const photo=briefPhotos.find(p=>photoAssetId(p)===id)
    if(!photo?.url||!acceptsBriefImage(asset.type,photo.kind))throw new Error('参考图已更改，请根据当前创意重新准备资产。')
    binding.mode??='briefReference'
    binding.references??=[]
    binding.briefReferenceKinds??=[]
    binding.references.push(photo.url)
    binding.briefReferenceKinds.push(photo.kind)
    const scope={reference:asset.type==='scene'?'参考图中的空间结构、建筑外观、固定布景和光线，生成空景底图，人物和临时物件不画进来。':'参考图中与本资产相关的外观、材质、色调与光影，按本资产的设定重新绘制，不照搬图中无关的物体。',scene:'仅参考空间结构、固定布景和光线，生成空景底图。',style:'仅参考色调、光影、质感与构图，不复制图中实体。',character:'仅参考指定角色的外形。'}
    // A style photo can depict a different hero product. Do not describe it in a prop portrait.
    notes.push('图'+binding.references.length+'：'+scope[photo.kind])
  }
  // Scene and prop rules forbid screen elements and signage, so a screenshot
  // goes out with its own instructions and no scene template.
  if(screenOriginal(asset,briefPhotos))return {title:asset.name,assetType:'prop',
    prompt:signTextRule('名称：'+asset.name+'\n图1是用户产品的真实界面截图。输出同一张界面的高清平面图，正面平视，铺满画面，不加设备外壳、桌面、环境或光效。'+screenRule+(project?brandSpelling(project,assets):''),asset),...binding}
  // A logo has one face. A six-view sheet would add mirrored lettering.
  const flatMark=asset.type==='prop'&&linkedMarkPhotos(asset,briefPhotos).length===1
  const singleLook=asset.type==='character'&&asset.look?'四个视图均为「'+asset.look.identity+' · '+asset.look.state+'」，正面、侧面、背面不得混穿另一套造型。':''
  let subject=asset
  if(asset.type==='scene')subject=environmentScene(asset,propTerms(projectPropNames(assets)),projectCharacterNames(assets))
  if(asset.type==='prop'&&asset.propSubject&&!asset.featuredSources?.includes(asset.name))subject={...asset,name:asset.propSubject}
  const portrait=flatMark?'唯一绘制对象：参考图中的标识。单幅正面平视，完整居中，纯白背景，只画这一个正面，不排多视图，不画侧面、背面或镜像。图形轮廓、部件数量与位置、图标、连线，以及全部文字的拼写、大小写、字形和颜色逐一照参考图还原，与上文描述不一致时以参考图为准。':asset.type==='prop'?'唯一绘制对象：'+subject.name+'。'+propPortraitRule:''
  const body=[assetText(subject,!flatMark),singleLook,guidance,...(flatMark?[]:notes),portrait].filter(Boolean).join('\n')
  const prompt=signTextRule(asset.type==='scene'?withSceneBrand(body,branding):withAssetBrand(body,branding,products),asset)
  return {title:asset.type==='scene'?subject.name:asset.name,assetType:asset.type,prompt,...binding}
}

export async function submitAssetImage(asset,{project,projectId,projectName,branding=project,briefPhotos=project?namedBriefPhotos(project):[],call,save,redraw=false,wardrobe,lookCorrection,assets=[asset],readReference=a=>a.url,channel='libtv'}){
  const signature=lookSignature(asset,assets)
  if(redraw&&!wardrobe&&!lookCorrection){
    const lastCorrection=[asset.lastImageRequest?.failedLookCorrection,asset.lookCorrection].find(edit=>
      edit&&edit.signature===signature&&edit.sourceRevision===videoPhotoRevision(asset))
    if(asset.wardrobeDraft?.submitted)wardrobe=asset.wardrobeDraft
    else if(lastCorrection)lookCorrection=lastCorrection
    else if(asset.wardrobeEdit?.signature===signature)wardrobe=asset.wardrobeEdit
  }
  const needsRedraw=lookStatus(asset,assets)==='需要重绘'
  if(lookCorrection){
    if(wardrobe||asset.type!=='character'||!asset.url||!signature||lookCorrection.signature!==signature||
      lookCorrection.sourceRevision!==videoPhotoRevision(asset))throw new Error('角色图或穿搭参考已更新，请对照当前角色图重新提交修改意见。')
    if(!lookCorrection.feedback?.trim()||!lookCorrection.prompt?.trim())throw new Error('缺少本次穿搭修改意见或改写后的提示词。')
    if(imageInProgress(asset)||waitingSource(asset,assets))throw new Error('角色图或穿搭参考正在更新，请等图片就绪后提交修改意见。')
  }else if(imageInProgress(asset)||(!wardrobe&&((asset.custom&&!needsRedraw)||(redraw?assets.some(imageInProgress):asset.url&&!needsRedraw))))return
  const id=crypto.randomUUID()
  asset.job={id,channel:channel==='own'?'own':'libtv',status:'submitting',submittedAt:Date.now()}
  if(lookCorrection){
    const {feedback,prompt,sourceRevision}=lookCorrection
    asset.job.lookCorrection={feedback,prompt,sourceRevision,signature}
  }
  if(wardrobe){
    asset.job.wardrobe={part:wardrobe.part,note:wardrobe.note||'',fromDraft:wardrobe===asset.wardrobeDraft}
    if(wardrobe===asset.wardrobeDraft){
      wardrobe.submitted=true
      if(wardrobe.targetId){
        asset.job.wardrobe.targetId=wardrobe.targetId
        asset.job.wardrobe.targetRevision=assets.find(a=>a.id===wardrobe.targetId)?.imageRevision||'original'
        asset.job.wardrobe.photo=wardrobe.photo
        asset.job.wardrobe.item=wardrobe.item
      }
    }
  }
  if(signature)asset.job.lookSignature=signature
  delete asset.error
  let input
  try{
    const products=assetBrandProducts(asset,assets,briefPhotos,project||branding,wardrobe,{forAssetImage:true})
    const productNames=[...new Set([...featuredItemContext(project||branding).themes,
      ...briefPhotos.filter(p=>p.kind==='product').map(p=>p.name),...assets.filter(a=>a.featuredSources?.length).map(a=>a.name)])]
    const assetBranding={...brandContext(branding),productNames}
    if(lookCorrection){
      const {guidance,...binding}=await lookImageInput(asset,assets,readReference,true)
      const directions=[guidance,'只输出图1修订后的同一张角色四视图。按用户点名的对象、视图和位置落实以下修改，其他可见细节以图1为准。图1中正待修正的内容依本次改图意见处理。',
        '局部修订指令：'+lookCorrection.prompt].join('\n')
      const prompt=withAssetBrand(directions,assetBranding,products)+'\n用户修改意见：'+lookCorrection.feedback
      input={...binding,title:asset.name+' · 穿搭修订',assetType:'character',prompt,projectId,projectName,confirmed:true}
    }else if(wardrobe){
      const [identity,photo]=await Promise.all([
        readReference(asset,changesClothing(wardrobe.part)&&!asset.custom?'portrait':undefined),
        readReference({url:wardrobe.photo,name:wardrobe.item?.name||wardrobe.part},'product')
      ])
      if(!photo)throw new Error('无法读取单品照片，请重新选择。')
      input={...wardrobeInput(asset,{...wardrobe,photo},identity,assetBranding,products),projectId,projectName,title:asset.name+' · 换装',confirmed:true}
    }else{
      input={...await assetImageInput(asset,assets,readReference,briefPhotos,assetBranding,products,project),projectId,projectName,confirmed:true}
    }
    const premium=projectCreativeCategory(project)===highEndCategory
    if(premium)input.creativeCategory=highEndCategory
    input.prompt=withCreativeRole(input.prompt,premium?premiumImageDirection:creativeRoles.art)
    asset.lastImageRequest={id,submittedAt:asset.job.submittedAt}
    await save()
    if(asset.job?.id!==id){
      if(lookCorrection)throw new Error('当前角色已有较新的图片任务，请核对最新结果。')
      return
    }
    if(asset.discardPendingImage){
      delete asset.job;delete asset.discardPendingImage
      if(lookCorrection)throw new Error('角色图或穿搭参考已更新，请对照当前角色图重新提交修改意见。')
      return
    }
    if(lookCorrection&&videoPhotoRevision(asset)!==lookCorrection.sourceRevision)throw new Error('角色图已更新，请对照当前角色图重新提交修改意见。')
    if(lookSignature(asset,assets)!==signature||signature&&waitingSource(asset,assets))throw new Error('参考图已更新，请使用最新单品图重新生成角色。')
  }catch(err){if(asset.job?.id===id)delete asset.job;throw err}
  try{
    const result=await call('libtvImageSubmit',input,id,channelOption(asset.job))
    if(asset.job?.id!==id)return
    if(result.taskId!==id)throw new Error('尚未确认本次图片任务。')
    asset.job.status=result.status
    if(result.status==='failed'){
      rememberFailedLookCorrection(asset,asset.job,assets)
      throw Object.assign(new Error(result.reason||'图片生成失败。'),{status:422})
    }
  }catch(err){
    // A lost submission response is recovered by looking up the persisted ID.
    if(asset.job?.id===id&&[400,401,402,403,409,413,422,429].includes(err.status))delete asset.job
    throw err
  }
}

export function wardrobeTargetCurrent(job,assets){
  const binding=job.wardrobe
  if(!binding?.targetId||binding.targetId==='new')return true
  const target=assets.find(a=>a.id===binding.targetId&&a.type==='prop')
  return !!target&&!target.job&&(target.imageRevision||'original')===binding.targetRevision
}

export function rememberFailedLookCorrection(asset,job,assets){
  const edit=job.lookCorrection,receipt=asset.lastImageRequest
  if(!edit||receipt?.id!==job.id||edit.sourceRevision!==videoPhotoRevision(asset)||edit.signature!==lookSignature(asset,assets))return
  asset.lastImageRequest={...receipt,failedLookCorrection:{...edit}}
}

function markGarmentForRedraw(actor,assets,job,draft){
  const id=job.wardrobe.targetId==='new'?'wardrobe-'+job.id:job.wardrobe.targetId
  let prop=assets.find(a=>a.id===id&&a.type==='prop')
  const previous=prop&&{...prop}
  const item=draft.item||{}
  if(!prop){
    if(job.wardrobe.targetId!=='new')return
    prop={id,type:'prop',shotIds:[...actor.shotIds],url:'',original:null,originalShotIds:[],wardrobeCreated:true}
    assets.push(prop)
  }
  for(const owner of assets.filter(a=>a.look&&namedWearables(a,assets).includes(prop))){
    owner.look.wearableIds=[...new Set([...(owner.look.wearableIds||[]),prop.id])]
  }
  actor.look??={identity:actor.name,state:draft.part,order:1,wearableIds:[]}
  actor.look.wearableIds=[...new Set([...(actor.look.wearableIds||[]),prop.id])]
  actor.explicitGarmentIds=[...new Set([...(actor.explicitGarmentIds||[]),prop.id])]
  const name=item.name||prop.name||draft.part
  delete prop.markPhoto
  delete prop.featureMarkLabels
  delete prop.wearableCategory
  Object.assign(prop,{name,propSubject:name,description:item.description||draft.note||name,details:item.details||'',style:item.style||'',
    garmentReference:{photo:draft.photo,actorId:actor.id,actorRevision:job.id,...photoRecognitionFields(item)},descriptionSource:'photo',lookRefreshRequired:true})
  if(previous){
    prop.previousWearableName=previous.name
    recordAppearanceChange(prop,previous)
  }
  delete prop.error
  const affected=imageChanged(prop,assets,job.id+'-reference',job.submittedAt)
  for(const wearer of affected)if(wearer!==actor)updateWearerCopy(wearer,prop,wearer,draft.part)
  return prop
}

export function applyFinishedImage(asset,url,assets,job){
  const previous={...asset}
  const draft=job.wardrobe?.photo?job.wardrobe:asset.wardrobeDraft
  const wearer=asset.garmentReference&&assets.find(a=>a.id===asset.garmentReference.actorId&&a.imageRevision===asset.garmentReference.actorRevision)
  const matchesWearer=wearer?.lookMatch&&wearer.lookMatch.signature===lookSignature(wearer,assets)
  if(job.wardrobe){
    asset.details=wardrobeDetails(asset.details,job.wardrobe.part,job.wardrobe.note)
    const {part,note,fromDraft}=job.wardrobe
    const photo=fromDraft===false?asset.wardrobeEdit?.photo:draft?.photo
    if(photo)asset.wardrobeEdit={part,note,photo,signature:job.lookSignature||''}
  }else delete asset.wardrobeEdit
  asset.url=url
  asset.imagePreviewPending=true
  asset.custom=false
  delete asset.lookRefreshRequired
  delete asset.wardrobeDraft
  delete asset.error
  imageChanged(asset,assets,job.id,job.submittedAt||Date.now())
  if(job.lookCorrection)asset.lookCorrection={...job.lookCorrection,sourceRevision:asset.imageRevision}
  else delete asset.lookCorrection
  const changedProp=job.wardrobe?.targetId&&draft?.photo&&markGarmentForRedraw(asset,assets,job,draft)
  if(changedProp){
    const note=job.wardrobe.note?.trim()
    const identified=[changedProp.name,changedProp.description,changedProp.details].filter(Boolean).join('，').replace(/([。；])，/g,'$1')
    const worn=note&&!identified.includes(note)?{...changedProp,details:[changedProp.details,note].filter(Boolean).join('，')}:changedProp
    updateWearerCopy(asset,worn,previous,job.wardrobe.part)
    const signature=lookSignature(asset,assets)
    asset.lookMatch={signature,approved:false}
    asset.wardrobeEdit.signature=signature
  }else if(job.lookSignature&&job.lookSignature===lookSignature(asset,assets))asset.lookMatch={signature:job.lookSignature,approved:false}
  else delete asset.lookMatch
  if(matchesWearer){
    const signature=lookSignature(wearer,assets)
    wearer.lookMatch={signature,approved:false}
    if(wearer.wardrobeEdit)wearer.wardrobeEdit.signature=signature
  }
  if(!changedProp&&(previous.url||job.wardrobe))recordAppearanceChange(asset,previous)
  return changedProp
}

export async function refreshAssetImage(asset,{call,download}){
  if(!awaitingImage(asset))return false
  const job=asset.job
  let result
  job.checkedAt=Date.now()
  const verify=imageVerificationDue(job,job.checkedAt)
  if(verify)job.verifiedAt=job.checkedAt
  try{result=await call('libtvImageStatus',{taskId:job.id,...(verify?{verify:true}:{})},channelOption(job))}
  catch(err){
    if(err.status===404&&job.status==='submitting'){
      delete asset.job
      asset.error='当前账号下未找到本次提交，可以重新生成。'
      return false
    }
    throw err
  }
  if(result.taskId!==job.id)throw new Error('返回的图片任务编号不一致。')
  if(['quoted','failed'].includes(result.status)){
    delete asset.job
    if(!asset.discardPendingImage)asset.error=result.reason||(result.status==='quoted'?'图片任务尚未开始。':'图片生成失败。')
    return false
  }
  if(!['submitted','done','unknown'].includes(result.status))throw new Error('暂时无法读取图片进度。')
  job.status=result.status
  delete asset.error
  if(result.status!=='done')return false
  if(asset.discardPendingImage){delete asset.job;delete asset.discardPendingImage;return false}
  const url=await download(job.id,channelOption(job))
  if(!url)throw new Error('尚未返回图片文件。')
  if(url===asset.url){
    delete asset.job
    asset.error='本次返回的图片与当前图片相同，请点击「重绘」。'
    return false
  }
  asset.url=url
  asset.imagePreviewPending=true
  delete asset.job
  delete asset.wardrobeDraft
  return true
}
