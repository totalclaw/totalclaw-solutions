import {acceptsBriefImage,isBriefAsset} from '../public/brief-product.mjs'
import {formatPropViews,propViewNames,readPropViews} from '../public/prop-views.mjs'
import {isReviewInstruction} from './review-content.mjs'
import {bindUploadedWearable,reconcileUploadedWearables,uploadedWearableProductIds,uploadedWearerShotBindings} from '../public/character-looks.mjs'

function list(value,label){
  if(!Array.isArray(value))throw Error(label+' 须为数组。')
  return value
}

function words(value,label,allowEmpty=false){
  if(typeof value!=='string'||(!allowEmpty&&!value.trim()))throw Error(label+' 缺少成稿。')
  if(isReviewInstruction(value))throw Error(label+' 仍是修改要求，请交付实际正文。')
  return value
}

// Older providers return the editable text fields as labelled objects.
function assetText(value,label,allowEmpty=false){
  if(value&&typeof value==='object'&&!Array.isArray(value)){
    return words(Object.entries(value).map(([key,part])=>key+'：'+words(part,label+'.'+key)).join('；'),label,allowEmpty)
  }
  return words(value,label,allowEmpty)
}

function shotId(value,ids){
  if(ids.has(value))return value
  const match=/^(?:shot[\s_-]*|镜头\s*)?0*([1-9]\d*)$/iu.exec(String(value).normalize('NFKC').trim())
  const id=match&&'shot-'+match[1]
  if(ids.has(id))return id
  throw Error('资产定稿引用了本次分镜中不存在的编号「'+String(value)+'」。')
}

export function applyInventoryWearers(project,records=[],aliases=new Map()){
  const changed=new Set(),assets=new Map(project.assets.map(asset=>[asset.id,asset]))
  const photoIds=uploadedWearableProductIds(project),shots=new Set(project.shots.map(shot=>shot.id))
  for(const row of list(records,'wearers')){
    const item=assets.get(aliases.get(row?.productId)??row?.productId)
    const wearer=assets.get(aliases.get(row?.characterId)??row?.characterId)
    if(!item||!photoIds.has(item.id)||wearer?.type!=='character')throw Error('wearers 须引用这份清单中商品原图与实际穿戴角色的编号。')
    const id=shotId(row.shotId,shots)
    if(bindUploadedWearable(project,wearer,item,[id]))changed.add(wearer)
  }
  for(const actor of reconcileUploadedWearables(project))changed.add(actor)
  return [...changed]
}

// This is the signed, complete list. Only resolve storage types and links here.
// Product photographs and media metadata belong to the user's existing assets.
export function finalizeInventory(finalInventory,shots,draft,refs=[],options={}){
  const rows=list(finalInventory?.assets,'finalInventory.assets')
  if(!rows.length&&!finalInventory.emptyShots?.length&&!finalInventory.emptyReason)throw Error('空资产清单须交付分镜的资产绑定或空镜原因。')
  const ids=new Set(shots.map(shot=>shot.id))
  const originals=new Map(draft.map(asset=>[asset.id,asset]))
  const productRefs=new Map(refs.filter(ref=>ref.kind==='product').map(ref=>[ref.id,ref]))
  for(const ref of productRefs.values()){
    if(originals.has(ref.id))continue
    originals.set(ref.id,{id:ref.id,type:'prop',name:ref.name,description:ref.description,details:'',
      style:'以用户上传的实物照片为准',shotIds:[],custom:true,hasImage:true})
  }
  const suppliedAssets=[...originals.values()]
  const uploaded=uploadedWearableProductIds({...options,assets:suppliedAssets,shots,briefReferences:refs})
  const photos=suppliedAssets.filter(asset=>uploaded.has(asset.id))
  function photoNamed(photo,name){
    const ref=productRefs.get(photo.id)
    return typeof name==='string'&&[photo.name,ref?.name,ref?.recognizedName].includes(name)
  }
  const byId=new Map(),aliases=new Map()
  function append(row){
    const suppliedId=words(row?.id,'资产编号')
    let original=originals.get(suppliedId)
    if(!original&&row.type==='prop'){
      const matches=photos.filter(photo=>photoNamed(photo,row.name))
      if(matches.length>1)throw Error('有多张同名商品原图，请填写对应原图的资产编号。')
      original=matches[0]
    }
    const id=original?.id??suppliedId,type=row.type??original?.type
    if(byId.has(id))throw Error('资产清单包含重复编号「'+id+'」。')
    if(!['character','scene','prop'].includes(type)||original&&type!==original.type)throw Error('请为 '+id+' 使用正确的资产类型；改变类型时应使用新编号。')
    if(isBriefAsset(id)&&!original)throw Error('商品原图编号「'+id+'」不在上传清单中。')
    aliases.set(suppliedId,id)
    const asset={...original,id,type}
    delete asset.lookState
    const photo=isBriefAsset(id)
    const observedPhoto=photo||original?.custom&&original.descriptionSource==='photo'
    if(photo&&row.name&&!photoNamed(original,row.name)&&photos.some(other=>other.id!==id&&photoNamed(other,row.name))){
      throw Error('商品名称与另一张原图相符，请交付该商品实际使用的原图编号。')
    }
    for(const key of ['name','description','details','style']){
      if(type==='prop'&&!observedPhoto&&key==='description'){
        const previous=readPropViews(original?.description)
        const description=row.description??original?.description
        const submitted=readPropViews(description)
        const views={...previous.views,...submitted.views}
        const missing=propViewNames.filter(view=>!views[view])
        if(missing.length)throw Error(id+' 的道具定稿缺少'+missing.join('、')+'视角，请补齐对应视角的实际文字。')
        for(const [view,text] of Object.entries(submitted.views))words(text,view+'定稿')
        for(const note of submitted.notes)words(note,'道具定稿')
        asset.description=typeof description==='string'&&propViewNames.every(view=>submitted.views[view])?
          description:formatPropViews({views,notes:submitted.notes})
        continue
      }
      const value=observedPhoto?original[key]:row[key]??original?.[key]
      const optional=Boolean(original)&&['details','style'].includes(key)
      asset[key]=key==='name'?words(value,key):assetText(value??(optional?'':undefined),key,optional)
    }
    const rawShots=row.shotIds??original?.shotIds
    asset.shotIds=[...new Set(list(rawShots,id+'.shotIds').map(value=>shotId(value,ids)))]
    if(row.referenceIds!==undefined){
      const resolved=list(row.referenceIds,id+'.referenceIds').map(raw=>{
        const index=/^(?:图\s*)?(\d+)$/u.exec(String(raw).trim())
        const ref=refs.find(ref=>ref.id===raw||index&&ref.number===Number(index[1]))
        if(!ref||!acceptsBriefImage(type,ref.kind))throw Error(id+' 的参考图 '+raw+' 与上传图的类型或编号不符。')
        return ref.id
      })
      asset.referenceIds=[...new Set(resolved)]
    }
    if(type==='prop'){
      if(!photo){
        const subject=observedPhoto?original?.propSubject:row.propSubject??original?.propSubject
        asset.propSubject=words(subject??asset.name,'道具本体')
      }
      const interactions=row.shotInteractions??original?.shotInteractions??{}
      if(typeof interactions!=='object'||Array.isArray(interactions))throw Error(id+'.shotInteractions 须按镜号填写。')
      const linked=[]
      for(const [raw,text] of Object.entries(interactions)){
        const shot=shotId(raw,ids)
        if(!asset.shotIds.includes(shot)){
          if(row.shotInteractions!==undefined)throw Error(id+' 的交互须关联该道具实际绑定的分镜 '+shot+'。')
          continue
        }
        if(words(text,'道具交互',true).trim())linked.push([shot,text])
      }
      if(linked.length)asset.shotInteractions=Object.fromEntries(linked)
      else delete asset.shotInteractions
      if(row.featuredSources!==undefined)asset.featuredSources=[...new Set(list(row.featuredSources,'featuredSources').map(source=>words(source,'商品称呼')))]
    }
    if(type==='character'){
      const closeups=list(row.closeups??original?.closeups??[],id+'.closeups').map(part=>({
        shotId:shotId(part?.shotId,ids),part:words(part?.part,'特写部位')}))
      if(row.closeups!==undefined&&closeups.some(part=>!asset.shotIds.includes(part.shotId)))throw Error(id+' 的特写须关联该人物实际绑定的分镜。')
      asset.closeups=closeups.filter(part=>asset.shotIds.includes(part.shotId))
      if(!asset.closeups.length)delete asset.closeups
      const look=row.look===undefined?original?.look:row.look
      if(look){
        if(!Number.isSafeInteger(look.order)||look.order<1)throw Error(id+' 的穿搭顺序须为正整数。')
        asset.look={identity:words(look.identity,'角色身份'),state:words(look.state,'穿搭状态'),order:look.order,
          wearableIds:[...new Set(list(look.wearableIds??[],'wearableIds'))]}
      }else delete asset.look
    }
    byId.set(id,asset)
  }
  rows.forEach(append)
  // Keep the uploaded original available even when the reviewer removes it
  // from every shot. Its previous bindings belong to the superseded draft.
  for(const photo of photos)if(!byId.has(photo.id))append({id:photo.id,shotIds:[],shotInteractions:{}})
  // An accidentally omitted existing wearer can only be restored from actual
  // shot evidence. A wardrobe mentioned only in an old profile is insufficient.
  const omittedActors=suppliedAssets.filter(a=>a.type==='character'&&!byId.has(a.id)&&
    ![...byId.values()].some(included=>included.type==='character'&&included.name===a.name));
  const evidence=omittedActors.length&&photos.length?uploadedWearerShotBindings({...options,shots,briefReferences:refs,
    assets:[...byId.values(),...omittedActors]}):[];
  for(const actor of omittedActors){
    const shotIds=evidence.filter(row=>row.characterId===actor.id).map(row=>row.shotId)
    if(shotIds.length)append({id:actor.id,shotIds:[...new Set(shotIds)]})
  }
  const assets=[...byId.values()]
  for(const asset of assets.filter(asset=>asset.look)){
    asset.look.wearableIds=[...new Set(asset.look.wearableIds.map(raw=>{
      const id=aliases.get(raw)??raw
      if(byId.get(id)?.type!=='prop')throw Error(asset.id+' 的穿搭绑定缺少道具 '+raw+'。')
      return id
    }))]
  }
  applyInventoryWearers({...options,assets,shots,briefReferences:refs},finalInventory.wearers,aliases)
  const linkedShots=new Set(assets.flatMap(asset=>asset.shotIds))
  for(const entry of list(finalInventory.emptyShots??[],'emptyShots')){
    const id=shotId(entry?.id,ids)
    words(entry.reason,'空镜原因')
    if(linkedShots.has(id))throw Error(id+' 已经有资产绑定，请仅在空镜记录未绑定资产的镜头。')
    linkedShots.add(id)
  }
  if(!linkedShots.size&&typeof finalInventory.emptyReason==='string')words(finalInventory.emptyReason,'全片无需资产的画面原因')
  else for(const id of ids)if(!linkedShots.has(id))throw Error('请交付 '+id+' 的资产绑定，或在 emptyShots 填写无需资产的画面原因。')
  return {assets,inventoryReviewed:true}
}

// Older reviewers deliver the same decision as per-shot uses plus corrections.
// Only a complete addressable report with changed copy can be a signed list.
// If it is incomplete, keep the original diagnostic so the reviewer can
// switch to finalInventory on the very next attempt.
export function legacyInventoryFinal(report,shots,draft,refs=[],options={}){
  if(!Array.isArray(report?.shots))return
  const propCorrection=Array.isArray(report.propSheets)&&report.propSheets.some(row=>row?.correction)
  if(!report.sceneCorrections?.length&&!propCorrection)return
  try{
    const ids=new Set(shots.map(shot=>shot.id)),seenShots=new Set(),emptyShots=[]
    const all=[...draft,...list(report.additions??[],'additions')]
    const catalog=new Map(all.map(asset=>[asset.id,{...asset,shotIds:[],closeups:[],shotInteractions:{}}]))
    if(catalog.size!==all.length)return
    const retained=new Set(),wearers=[]
    const uploaded=uploadedWearableProductIds({...options,assets:[...catalog.values()],shots,briefReferences:refs})
    for(const row of report.shots){
      const id=shotId(row?.id,ids)
      if(seenShots.has(id))return
      seenShots.add(id)
      const uses=list(row.uses,'uses')
      if(!uses.length)emptyShots.push({id,reason:words(row.emptyReason,'空镜原因')})
      for(const use of uses){
        const asset=catalog.get(use?.assetId)
        if(!asset||asset.type!==use.type||asset.shotIds.includes(id))return
        retained.add(asset.id)
        asset.shotIds.push(id)
        const parts=list(use.parts??[],'parts')
        if(parts.length&&asset.type!=='character')return
        for(const part of parts)asset.closeups.push({shotId:id,part})
        if(asset.type==='prop'&&typeof use.interaction==='string'&&use.interaction.trim())asset.shotInteractions[id]=use.interaction
        if(use.wearerId){
          if(!uses.some(link=>link.assetId===use.wearerId&&link.type==='character')||asset.type!=='prop')return
          if(uploaded.has(asset.id))wearers.push({productId:asset.id,characterId:use.wearerId,shotId:id})
        }
      }
    }
    if(seenShots.size!==ids.size)return
    for(const look of list(report.looks??[],'looks')){
      const actor=catalog.get(look?.characterId)
      if(actor?.type!=='character')return
      actor.look=look
      retained.add(actor.id)
      for(const id of list(look.wearableIds,'wearableIds')){
        if(catalog.get(id)?.type!=='prop')return
        retained.add(id)
      }
    }
    for(const row of list(report.featuredBindings??[],'featuredBindings')){
      const item=catalog.get(row?.assetId)
      if(item?.type!=='prop'||!retained.has(item.id))return
      item.featuredSources=[...new Set([...(item.featuredSources??[]),words(row.source,'主题商品名称')])]
    }
    let changed=false
    for(const row of list(report.sceneCorrections??[],'sceneCorrections')){
      const scene=catalog.get(row?.assetId)
      if(scene?.type!=='scene'||!retained.has(scene.id)||!['name','description','details','style'].includes(row.field))return
      const text=words(row.text,'场景定稿')
      if(scene[row.field]!==text)changed=true
      scene[row.field]=text
    }
    for(const row of list(report.propSheets??[],'propSheets')){
      const asset=catalog.get(row?.assetId)
      if(asset?.type!=='prop'||!retained.has(asset.id)&&!isBriefAsset(asset.id))return
      if(asset.custom||isBriefAsset(asset.id))continue
      asset.propSubject=words(row.subject,'道具本体')
      for(const [field,value] of Object.entries(row.correction??{})){
        if(!['description','details','style'].includes(field))return
        let text=assetText(value,'道具定稿')
        if(field==='description'){
          const submitted=readPropViews(value)
          if(Object.keys(submitted.views).length){
            const prior=readPropViews(asset.description)
            text=formatPropViews({views:{...prior.views,...submitted.views},notes:submitted.notes})
          }
        }
        if(asset[field]!==text)changed=true
        asset[field]=text
      }
    }
    if(!changed||report.additions?.some(asset=>!retained.has(asset.id)))return
    const assets=[...catalog.values()].filter(asset=>retained.has(asset.id))
    return finalizeInventory({assets,emptyShots,wearers},shots,draft,refs,options)
  }catch{
    return undefined
  }
}
