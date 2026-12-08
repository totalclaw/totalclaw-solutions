import {featuredItemContext,featuredWearableStatus,garmentPart,wearableItemKind,mentionsWearableItem} from './featured-items.mjs'
import {isAnonymousBodyShot} from './body-inserts.mjs'
import {briefPhotos,photoAssetId,isBriefAsset} from './brief-product.mjs'

export const changesClothing=part=>['上装','下装','整套服装'].includes(part)
export const dressConstruction='先按单品正面核对领口、肩带位置、腰部褶线走向、叠片的覆盖顺序及下摆轮廓。若为不对称剪裁，正面长端和短端与照片同侧，转身时固定在穿着者同一侧。各视图只改变观察角度，保留裁片数量与长短差，未见的叠层、饰边不自行添加。'

// Previously approved inventories can be missing a product or include sheets
// for details supplied by the writer. Re-review those on the next asset action.
export function needsFeaturedItemReview(project){
  const context=featuredItemContext(project)
  const props=project.assets.filter(a=>a.type==='prop')
  if(props.some(a=>isIncidentalWearable(a,context,project.shots)))return true
  if(resolveFeaturedItems(context,props).issue)return true
  return project.shots.some(shot=>wornItemCues(shot,context).some(({kind,clause})=>{
    const items=wornItemsInClause(props,kind,clause).filter(a=>a.shotIds.includes(shot.id))
    if(!items.length)return true
    const actors=project.assets.filter(a=>a.type==='character'&&a.shotIds.includes(shot.id))
    const named=actors.filter(a=>clause.includes(a.look?.identity||a.name.split('·')[0].trim()))
    const wearers=named.length?named:actors.length===1&&!isAnonymousBodyShot(shot)?actors:[]
    return wearers.length>0&&!wearers.some(a=>items.some(item=>a.look?.wearableIds?.includes(item.id)))
  }))
}

const productLabel=name=>String(name||'').normalize('NFKC').replace(/\(图\s*\d+\)$/u,'').replace(/[\s·「」]/gu,'').toLowerCase()

// A binding records which physical item the original words refer to. Reuse
// the original photo or a verified alias on later reviews and project reloads.
export function resolveFeaturedItems(context,props,rows=[]){
  const used=props.filter(a=>a.type==='prop'&&a.shotIds?.length)
  const mapped=new Map(),sourcesById=new Map(),provided=new Map()
  const missing=source=>'请为第一步指定的主题商品「'+source+'」保留独立道具，并绑定实际展示该商品的镜头。已有同款或上传图沿用原编号；别名请在 featuredBindings 指明 source 和 assetId，缺项在 additions 补充。'
  if(!Array.isArray(rows))return {issue:'featuredBindings 须为主题商品与道具编号的数组'}
  for(const row of rows){
    if(!context.themes.includes(row?.source)||provided.has(row.source)||!used.some(a=>a.id===row.assetId))return {issue:'featuredBindings 每项须使用 featuredItems.themes 的准确原文和已在分镜绑定的唯一道具编号，请核对重复、漏绑或错误的条目'}
    provided.set(row.source,row.assetId)
  }
  const authored=new Set(context.sources||[])
  const photoNames=new Set(context.products.map(p=>p.name))
  const canShare=(a,b)=>{
    const x=productLabel(a),y=productLabel(b)
    if(x===y)return true
    const kind=wearableItemKind(a)
    if(kind&&kind===wearableItemKind(b)&&(a===kind||b===kind)&&!(authored.has(a)&&authored.has(b)))return true
    if(photoNames.has(a)&&!authored.has(a)&&!photoNames.has(b)||photoNames.has(b)&&!authored.has(b)&&!photoNames.has(a))return true
    const wording=productLabel(context.brief).replace(/[，,；;：:]/gu,'')
    const synonyms=['又称','也叫','即','也称','又叫','别名是','俗称','或称','(']
    return synonyms.some(join=>wording.includes(x+join+y)||wording.includes(y+join+x))
  }
  for(const source of context.themes){
    const label=productLabel(source),kind=wearableItemKind(source)
    const exact=used.filter(a=>productLabel(a.name)===label)
    const saved=used.filter(a=>a.featuredSources?.includes(source))
    const byName=used.filter(a=>productLabel(a.name).includes(label))
    const byKind=kind&&context.themes.filter(s=>wearableItemKind(s)===kind).length===1?used.filter(a=>matchesWornItem(a,kind)):[]
    const id=provided.get(source)
    const namedPhotos=exact.filter(a=>a.custom||isBriefAsset(a.id))
    const namedPhoto=namedPhotos.find(a=>a.id===id)||namedPhotos.find(a=>saved.includes(a))||namedPhotos[0]
    const choices=id?used.filter(a=>a.id===id):[exact,saved,byName,byKind].find(group=>group.length)||[]
    const prop=id?choices[0]:namedPhoto||choices[0]
    if(!prop||(!id&&!namedPhoto&&choices.length!==1))return {issue:missing(source)}
    if(namedPhoto&&prop!==namedPhoto)return {issue:'请让第一步的商品「'+source+'」沿用已上传的原图 '+namedPhoto.id}
    if(kind&&wearableItemKind(prop)&&!matchesWornItem(prop,kind))return {issue:'「'+source+'」与「'+prop.name+'」的商品品类不符，请修正 featuredBindings 和对应分镜绑定。'}
    const previous=sourcesById.get(prop.id)||[]
    if(previous.some(other=>!canShare(other,source)))return {issue:'「'+[...previous,source].join('」和「')+'」是不同的主题商品，请分别建立并绑定对应的独立道具。'}
    sourcesById.set(prop.id,[...previous,source])
    mapped.set(source,prop)
  }
  return {mapped}
}

// Recover an omitted catalog link only for an unambiguous item named in the outfit.
// Shared shots alone do not mean an actor wears a prop.
export function namedWearables(asset,assets){
  if(asset.type!=='character')return []
  const normalize=name=>name.normalize('NFKC').replace(/\s+/gu,'').replace(/(卡其|咖啡|藏青|[黑白红橙黄绿青蓝紫粉灰棕褐银金米驼])色/gu,'$1')
  const labels=[asset.look?.state,...(asset.name||'').split('·').slice(1)].filter(Boolean)
  const names=new Set(labels.flatMap(label=>label.split(/搭配|[、+＋]/u)).map(normalize))
  if(!names.size)return []
  const props=assets.filter(a=>a.type==='prop'&&a.name&&names.has(normalize(a.name)))
  return props.filter(a=>!props.some(b=>b.id!==a.id&&normalize(b.name)===normalize(a.name)))
}

function productPhotosById(project){
  const photos=new Map((project.briefReferences||[]).map(p=>[p.id,p]))
  for(const photo of briefPhotos(project))photos.set(photoAssetId(photo),photo)
  return photos
}

// Limit wardrobe references to an actual source photo. A generated prop with
// the same name or a style/scene reference is not a substitute for that photo.
export function uploadedWearableProductIds(project){
  const photos=productPhotosById(project)
  return new Set((project.assets||[]).filter(a=>a.type==='prop'&&(photos.has(a.id)
    ?photos.get(a.id).kind==='product'
    :isBriefAsset(a.id)||a.garmentReference?.photo||a.custom&&(wearableReferencePhoto(a)||a.hasImage||a.descriptionSource==='photo'))).map(a=>a.id))
}

export const wearableReferencePhoto=asset=>asset.garmentReference?.photo||(asset.custom&&asset.markPhoto?.image)||asset.url

const roleIdentity=role=>role.look?.identity||role.name?.split('·')[0].trim()||''
const roleState=role=>role.look?.state||role.name?.split('·').slice(1).join('·').trim()||''

// The caller has identified both endpoints (by direct evidence or review).
// Do not make a pending render for the old source set eligible for approval.
export function bindUploadedWearable(project,role,product,shotIds=[]){
  const {assets=[],shots=[]}=project
  if(role?.type!=='character'||product?.type!=='prop'||!assets.includes(role)||!assets.includes(product)||
    !uploadedWearableProductIds(project).has(product.id)||!shotIds.every(id=>shots.some(s=>s.id===id)))return false
  let changed=false
  for(const asset of [role,product]){
    const missing=shotIds.filter(id=>!asset.shotIds?.includes(id))
    if(missing.length){asset.shotIds=[...new Set([...(asset.shotIds||[]),...missing])];changed=true}
  }
  if(role.look?.wearableIds?.includes(product.id))return changed
  const identity=roleIdentity(role)
  const looks=assets.filter(a=>a.type==='character'&&roleIdentity(a)===identity)
  const firstShot=a=>{const i=shots.findIndex(s=>a.shotIds?.includes(s.id));return i<0?Infinity:i}
  looks.sort((a,b)=>firstShot(a)-firstShot(b))
  const usedOrders=new Set(looks.flatMap(a=>a.look?.order?[a.look.order]:[]))
  let order=0
  for(const look of looks){
    if(look.look?.order)continue
    do{order++}while(usedOrders.has(order))
    if(look===role)break
    // A later look needs an actual identity source even when the first
    // costume is ordinary wardrobe with no uploaded product of its own.
    if(order===1&&!look.look)look.look={identity,state:roleState(look)||look.name,order,wearableIds:[]}
  }
  role.look={identity,state:roleState(role)||product.name,order:role.look?.order||order||1,...role.look,
    wearableIds:[...(role.look?.wearableIds||[]),product.id]}
  delete role.lookMatch
  delete role.wardrobeDraft
  if(role.url)role.lookRefreshRequired=true
  if(role.job||role.imagePreviewPending)role.discardPendingImage=true
  return true
}

const earbuds=/(?:耳机(?!(?:的)?(?:充电盒|充电仓|盒|仓|收纳盒|保护套))|耳塞(?!套)|\bearbuds?\b|\bheadphones?\b)/iu
const notWorn=/(?:不再|不曾|没有|并未|未曾|不应|不需|不必|不会|无需|禁止|避免|切勿|并非|不|未)(?:再|要|能|可|会|曾|实际|被|让人物)?(?:穿|佩戴|配戴|戴|披|系|背|入耳|插入)|(?:摘下|取下|脱下|脱去|脱掉|脱离|手(?:里|中)(?:拿|握|捧)|手持|拿(?:起|着)|捧(?:起|着)|托(?:起|着)|提(?:起|着)|握(?:住|着)|悬浮|陈列|搁置|置于桌面|衣架上|前景(?:是|为|摆)|充电盒中的耳机)/u
const visualSpeech=/旁白|内心独白|画外音|对白|台词|对镜(?:头)?说|说道|说[：:「“]/u
const noItem=/^(?:角色|人物|配饰[：:]|造型[：:])?\s*(?:无|没有|未见|去掉|移除|摘掉)(?!线|缝)/u
const outfitCategoryColors=/(?:藏青|卡其|深色|浅色|透明|[黑白红橙黄绿蓝紫粉灰棕褐米驼]色|黑|白|红|蓝|灰)/gu
function compatibleColor(text,name){
  const colors=s=>[...s.matchAll(outfitCategoryColors)].map(m=>m[0].replace(/^(.)色$/u,'$1'))
  const described=colors(text),actual=colors(name)
  if(!described.length||!actual.length)return true
  const group=c=>['深','黑','藏青','棕','褐'].includes(c)?'深':['浅','白','米'].includes(c)?'浅':''
  return described.some(x=>actual.some(y=>x===y||(['深','浅'].includes(x)||['深','浅'].includes(y))&&group(x)&&group(x)===group(y)))
}
const wardrobeSegments=text=>String(text||'').split(/[，,。；;！!？?\n]/u).map(s=>s.trim()).filter(Boolean)
function outfitNotes(role){
  const details=typeof role.details==='string'?role.details:Object.entries(role.details||{}).map(([k,v])=>k+'：'+v).join('；')
  const clothes=wardrobeSegments(details).filter(s=>/^(?:穿戴|服装|上装|下装|外套|鞋子|配饰|穿搭|造型)[：:]/u.test(s))
  return [...wardrobeSegments(roleState(role)),...wardrobeSegments(role.name?.split('·').slice(1).join('·')),...clothes]
    .flatMap(s=>s.split(/搭配|[、+＋]/u)).filter(s=>!notWorn.test(s)&&!noItem.test(s)&&!visualSpeech.test(s))
}
function wearableEvidence(project){
  const {assets=[],shots=[]}=project
  const photoIds=uploadedWearableProductIds(project),photos=productPhotosById(project)
  const roles=assets.filter(a=>a.type==='character'),items=[]
  for(const asset of assets.filter(a=>photoIds.has(a.id))){
    const photo=photos.get(asset.id)
    const names=[asset.name,asset.recognizedName,photo?.name,photo?.recognizedName,...(asset.featuredSources||[])].filter(Boolean)
    const kind=wearableItemKind(asset)||names.map(wearableItemKind).find(Boolean)||(names.some(n=>earbuds.test(n))?'耳机':'')
    if(kind)items.push({asset,kind,names})
  }
  const confirmed=[],ambiguous=[]
  const mentions=(text,kind)=>kind==='耳机'?earbuds.test(text):mentionsWearableItem(text,kind)
  function matching(text){
    const sameKind=items.filter(item=>mentions(text,item.kind)&&compatibleColor(text,item.names.join(' ')))
    return sameKind.filter(item=>{
      const alternatives=sameKind.filter(other=>other.kind===item.kind)
      if(alternatives.length===1)return true
      const exact=alternatives.filter(other=>other.names.some(n=>n!==other.kind&&text.includes(n)))
      return exact.length===1&&exact[0]===item
    })
  }
  function confirm(role,item,ids){
    const explicit=[...(role.explicitGarmentIds||[]),...(role.look?.wearableIds||[])]
    if(explicit.some(id=>id!==item.asset.id&&items.some(i=>i.asset.id===id&&i.kind===item.kind)))return
    confirmed.push({role,product:item.asset,ids})
  }
  const outfits=new Map()
  for(const role of roles){
    const knownItems=new Set()
    for(const item of items){
      if(role.explicitGarmentIds?.includes(item.asset.id)){knownItems.add(item);confirm(role,item,[])}
    }
    for(const note of outfitNotes(role)){
      for(const item of matching(note)){knownItems.add(item);confirm(role,item,[])}
    }
    outfits.set(role,knownItems)
  }
  for(const shot of shots){
    const onstage=roles.filter(r=>r.shotIds?.includes(shot.id))
    const scenes=[shot.visual,...(shot.cuts||[]).map(c=>c.visual),...(shot.beats||[]).flatMap(b=>[b.visual,b.blocking])]
    for(const scene of scenes){
      // Ignore text following a speech label even when it contains commas.
      for(const clause of wardrobeSegments(String(scene||'').split(visualSpeech)[0])){
        if(notWorn.test(clause))continue
        const verbs=[...clause.matchAll(wearing)].filter(v=>!/^者|搭(?:配|方)|戴者/u.test(clause.slice(v.index+v[0].length)))
        const cues=verbs.map((v,i)=>({before:clause.slice(0,v.index),object:clause.slice(v.index+v[0].length,verbs[i+1]?.index)
          .split(/看(?:向|着|到)|望(?:向|着)|注视|观察|面向|旁边|旁的|前景|背后|身旁|走向|手(?:里|中)|货架|桌上/u)[0]}))
        if(!cues.length&&earbuds.test(clause)&&/(?:耳(?:内|中|上|边|廓)(?:清晰可见|可见|戴有|可见一只)|耳机[^，。]{0,10}(?:贴合耳廓|贴合耳道|稳稳入耳|嵌入耳廓|佩戴在耳))/u.test(clause)){
          cues.push({before:clause,object:clause})
        }
        // A detail shot may describe only a visible hem or neckline. The
        // reviewed outfit supplies the wearer; co-occurrence alone cannot.
        if(!cues.length&&!/路人|旁人|另一(?:名|位|个)|对方/u.test(clause)&&!isAnonymousBodyShot(shot)&&
          /(?:衣摆|前襟|衣襟|领口|衣领|袖口|肩部|贴合颈部|覆在肩头|披在肩上)/u.test(clause)){
          const named=matching(clause)
          for(const item of named){
            const owners=onstage.filter(r=>outfits.get(r).has(item))
            if(owners.length===1)confirm(owners[0],item,[shot.id])
          }
          // In close-ups the name can disappear entirely ("袖口拉链与手臂外侧").
          // Require contact on the body and exactly one known upper garment.
          if(!named.length&&onstage.length===1&&/(?:袖口.{0,12}(?:手臂|手腕)|衣领.{0,12}(?:颈部|脖颈)|(?:覆|披|落)在肩(?:头|上))/u.test(clause)){
            const tops=[...outfits.get(onstage[0])].filter(i=>['上装','整套服装'].includes(garmentPart(i.kind)))
            if(tops.length===1)confirm(onstage[0],tops[0],[shot.id])
          }
        }
        for(const {before,object} of cues){
          const named=roles.filter(r=>roleIdentity(r)&&before.includes(roleIdentity(r)))
          const eligible=named.filter(r=>!roles.some(other=>other!==r&&roleIdentity(other)===roleIdentity(r))||onstage.includes(r))
          const nearest=Math.max(-1,...eligible.map(r=>before.lastIndexOf(roleIdentity(r))))
          const owners=eligible.filter(r=>before.lastIndexOf(roleIdentity(r))===nearest)
          if(/另一(?:名|位|个)|路人|旁人|对方/u.test(before)&&!owners.some(r=>before.endsWith(roleIdentity(r))))continue
          // A puts it on for B. The recipient can be resolved only when B
          // appears after the last verb introducing that recipient.
          const recipient=[...before.matchAll(/给|替|帮(?:忙)?|让|为(?:其|她|他)?/gu)].at(-1)
          const unknownRecipient=recipient&&nearest<recipient.index+recipient[0].length
          for(const item of matching(object)){
            const candidates=unknownRecipient?(onstage.length>1?onstage:[]):named.length?owners:onstage
            if(candidates.length===1&&(named.length||!isAnonymousBodyShot(shot)))confirm(candidates[0],item,[shot.id])
            else if(candidates.length>1){
              const ids=candidates.map(r=>r.id)
              if(!ambiguous.some(a=>a.productId===item.asset.id&&a.shotId===shot.id))ambiguous.push({productId:item.asset.id,shotId:shot.id,characterIds:ids})
            }
          }
        }
      }
    }
  }
  return {confirmed,ambiguous}
}

export function uploadedWearableAmbiguities(project){
  const {confirmed,ambiguous}=wearableEvidence(project)
  return ambiguous.filter(a=>!confirmed.some(c=>c.product.id===a.productId&&a.characterIds.includes(c.role.id)&&
    (c.ids.includes(a.shotId)||!c.ids.length&&c.role.shotIds?.includes(a.shotId)))&&
    !project.assets.some(r=>a.characterIds.includes(r.id)&&r.shotIds?.includes(a.shotId)&&r.look?.wearableIds?.includes(a.productId)))
}

export function uploadedWearerShotBindings(project){
  const result=[]
  for(const {role,product,ids} of wearableEvidence(project).confirmed)for(const shotId of ids){
    if(!result.some(row=>row.shotId===shotId&&row.characterId===role.id&&row.productId===product.id))
      result.push({characterId:role.id,productId:product.id,shotId})
  }
  return result
}

export function reconcileUploadedWearables(project){
  const previous=new Map((project.assets||[]).filter(r=>r.type==='character').map(r=>[r,r.look]))
  const changed=new Set()
  for(const {role,product,ids} of wearableEvidence(project).confirmed){
    if(bindUploadedWearable(project,role,product,ids))changed.add(role)
  }
  for(const [role,look] of previous)if(role.look!==look)changed.add(role)
  return [...changed]
}

// A later look borrows only the first look's identity. Garments are independent inputs.
export function lookSources(asset,assets){
  const look=asset.look
  if(asset.type!=='character')return []
  // The first look establishes the person's identity from text. A product
  // photo already supplied for what they wear still anchors that item's details.
  if(look?.order===1&&assets.some(a=>a.look?.order>1&&a.look.identity===look.identity)){
    const ids=new Set(asset.explicitGarmentIds||[])
    for(const id of [...(look.wearableIds||[]),...namedWearables(asset,assets).map(a=>a.id)]){
      const item=assets.find(a=>a.id===id&&a.type==='prop')
      if(item&&(isBriefAsset(id)||item.custom||item.garmentReference))ids.add(id)
    }
    return [...ids].map(id=>({kind:'garment',asset:assets.find(a=>a.id===id&&a.type==='prop')}))
  }
  const sources=[]
  if(look?.order>1){
    const base=assets.find(a=>a.look?.identity===look.identity&&a.look.order===1)
    sources.push({kind:'identity',asset:base})
  }
  const ids=new Set([...(look?.wearableIds||[]),...(asset.explicitGarmentIds||[]),...namedWearables(asset,assets).map(a=>a.id)])
  for(const id of ids)sources.push({kind:'garment',asset:assets.find(a=>a.id===id&&a.type==='prop')})
  return sources
}

export function lookSignature(asset,assets){
  const sources=lookSources(asset,assets)
  if(!sources.length)return ''
  return JSON.stringify([asset.look,...sources.map(s=>[s.kind,s.asset?.id,s.asset?.imageRevision||'original'])])
}

export function lookStatus(asset,assets){
  if(asset.lookRefreshRequired)return '需要重绘'
  const signature=lookSignature(asset,assets)
  if(!signature)return ''
  if(!asset.url||asset.lookMatch?.signature!==signature)return asset.url?'需要重绘':'待生成'
  return asset.lookMatch.approved?'':'待核对穿搭'
}

function pendingSources(asset,assets){
  return lookSources(asset,assets).filter(s=>!s.asset?.url||s.asset.job||s.asset.imagePreviewPending||s.asset.error||s.asset.lookRefreshRequired||
    (s.kind==='identity'&&lookStatus(s.asset,assets)==='需要重绘'))
}
export function waitingSource(asset,assets){
  return pendingSources(asset,assets)[0]
}
export function lookWaitMessage(asset,assets){
  const missing=pendingSources(asset,assets)
  if(!missing.length)return ''
  const items=[...missing.filter(s=>s.kind==='garment'),...missing.filter(s=>s.kind==='identity')]
  const names=items.map(s=>'「'+(s.asset?.name||(s.kind==='garment'?'单品参考图':'原角色图'))+'」')
  return '等待'+names.join('、')+'就绪'
}

export function outfitBlocker(assets){
  const garment=assets.find(a=>a.garmentReference&&(a.lookRefreshRequired||a.job||a.imagePreviewPending))
  if(garment)return '请先完成「'+garment.name+'」的道具重绘。'
  const a=assets.find(a=>lookStatus(a,assets)||a.look&&(a.job||a.imagePreviewPending||waitingSource(a,assets)))
  return a?'请先完成「'+a.name+'」的生成与穿搭核对。':''
}

export function imageChanged(asset,assets,revision=crypto.randomUUID(),updatedAt=Date.now()){
  asset.imageRevision=revision
  asset.imageUpdatedAt=updatedAt
  const affected=assets.filter(other=>lookSources(other,assets).some(s=>s.asset?.id===asset.id))
  for(const other of affected){
    delete other.lookMatch
    if(other.job)other.discardPendingImage=true
    delete other.wardrobeDraft
  }
  return affected
}

export async function lookImageInput(asset,assets,readReference,correcting=false){
  let sources=lookSources(asset,assets)
  if(!sources.length)return {}
  const waiting=lookWaitMessage(asset,assets)
  if(waiting)throw new Error(waiting)
  if(!asset.look&&!correcting)throw new Error('请先复核角色造型与单品绑定。')
  // An edit targets the sheet the user actually inspected, including later
  // looks. A cropped face or the first outfit omits the defects to retouch.
  if(correcting)sources=[{kind:'sheet',asset},...sources.filter(s=>s.kind==='garment')]
  else if(asset.url&&asset.look.order===1)sources.unshift({kind:'identity',asset})
  const garmentChange=sources.some(s=>s.kind==='garment'&&changesClothing(garmentPart(s.asset)))
  const notes=sources.map((source,i)=>{
    const label='图'+(i+1)+'「'+source.asset.name+'」'
    if(source.kind==='sheet')return label+'是待修订的完整角色设定图。按原位置逐视图局部修改，保留其余画面。'
    if(source.kind==='identity')return label+'仅锁定同一个人的五官、发型、肤色和身体比例，服饰以当前造型和单品图为准。'
    if(correcting)return label+'仅供核对修改后仍可见的穿戴单品外观。商品照中的单独陈列、组合附件与摆放位置不带入角色图。'
    return label+'是实际穿戴的单品。照片优先于冲突的文字描述，按实物还原颜色、材质、版型、纹理和扣件。'+
      (wearableItemKind(source.asset)==='裙子'?dressConstruction:'')+
      ([source.asset.name,source.asset.recognizedName].some(name=>earbuds.test(name||''))?'仅在耳部表现实际佩戴的耳机单元；充电盒、包装和单独陈列的耳机不进入人物视图。':'')
  })
  const references=await Promise.all(sources.map(({kind,asset:source})=>{
    if(kind==='sheet')return readReference(source)
    if(kind==='identity')return readReference(source,garmentChange&&!source.custom?'portrait':undefined)
    const original=wearableReferencePhoto(source)
    return readReference(original===source.url?source:{...source,url:original},source.garmentReference?.photo||source.custom?'product':undefined)
  }))
  if(references.some(ref=>typeof ref!=='string'||!ref.trim()))throw new Error('无法读取造型所需的原图，请检查单品和角色参考图。')
  return {mode:'characterLook',references,
    guidance:correcting?notes.join('\n'):['身份：'+asset.look.identity+'。当前穿搭：'+asset.look.state+'。',...notes,'四视图全部表现这一种穿搭，逐一核对头部特写可见的领口与三个全身视图的服饰、鞋子及配饰一致。'].join('\n')}
}
export function matchesWornItem(asset,kind){
  if(asset?.type!=='prop'||!kind)return false
  if(wearableItemKind(kind))return mentionsWearableItem(asset,kind)
  return asset.featuredSources?.includes(kind)||productLabel(asset.name).includes(productLabel(kind))
}

export function wornItemsInClause(assets,kind,clause){
  const candidates=assets.filter(a=>matchesWornItem(a,kind))
  const named=candidates.filter(a=>clause.includes(a.name)||a.featuredSources?.some(source=>clause.includes(source)))
  return named.length?named:candidates
}

function visibleWardrobeClauses(shot){
  const actions=shot.cuts?.flatMap((cut,i)=>[cut.visual,shot.beats?.[i]?.blocking])??
    (shot.beats||[]).flatMap(b=>[b.visual,b.blocking])
  return [shot.visual,...actions].filter(Boolean)
    .join('。').split(/[，,。；;！!？?\n]/u).filter(s=>!/(?:未出现|没有|不得|禁止|不穿|不戴|未戴|未穿|不入画|画外音|不展示|不露出)/u.test(s))
}
const wearing=/(?:身穿|身着|穿(?:着|上)?(?!过|梭|越|透|行)|佩戴|配戴|戴(?:着|上)?|背(?:着|起|上)|背(?=(?:一[只个款]|了|[红黑白蓝棕灰色新旧])*[双书背肩挎皮手包])|带(?=(?:着|上)?(?:配饰|饰品|首饰|耳环|项链|手表))|斜挎|挎着|系(?:着|上)|披(?:着|上)|围(?:着|上)|别着)/gu

// Use the shot only to locate the item on its wearer. Its status as a featured
// product comes from the original brief or product photos, never the storyboard.
export function wornItemCues(shot,context={}){
  const cues=[]
  const {themes,products}=featuredItemContext(context)
  const kinds=new Set([...themes.map(name=>wearableItemKind(name)||name),...products.map(wearableItemKind).filter(Boolean)])
  if(!kinds.size)return cues
  for(const clause of visibleWardrobeClauses(shot)){
    const verbs=[...clause.matchAll(wearing)]
    for(const [i,verb] of verbs.entries()){
      const objects=clause.slice(verb.index+verb[0].length,verbs[i+1]?.index)
      for(const kind of kinds){
        const mentioned=wearableItemKind(kind)?mentionsWearableItem(objects,kind):objects.includes(kind)
        if(mentioned&&!cues.some(c=>c.kind===kind&&c.clause===clause))cues.push({kind,clause})
      }
    }
  }
  return cues
}

export function isIncidentalWearable(asset,context,shots){
  if(asset?.type!=='prop'||asset.custom||String(asset.id).startsWith('brief-')||featuredWearableStatus(asset.name,context)!=='incidental')return false
  const kind=wearableItemKind(asset.name)
  const brief=featuredItemContext(context).brief
  const clauses=brief.split(/[，,。；;！!？?\n]/u)
  const changes=clauses.filter(clause=>/(?:换装|变装|更衣|换衣|换鞋|换戴|换成|换上|换下|更换|替换)/u.test(clause)&&
    !/(?:不要|不必|不用|不需要|无需|没有|不)(?:再)?(?:换|变装|更衣|替换|更换)/u.test(clause))
  const changeRequested=changes.some(clause=>mentionsWearableItem(clause,kind)||
    /换鞋/u.test(clause)&&mentionsWearableItem('鞋子',kind)||
    /(?:换装|变装|更衣|换衣)/u.test(clause)&&!wearableItemKind(clause)&&
    /^(?:裙子|裤子|外套|衬衫|T恤|运动衣|卫衣|毛衣|背心|皮衣|风衣|西装|羽绒服|冲锋衣|上衣)$/u.test(kind))
  const independentMove=/(?:交换|递给|交给|交还|归还|赠送|送给|遗失|丢失|捡起)/u
  const requestedExchange=clauses.some(clause=>independentMove.test(clause)&&mentionsWearableItem(clause,kind))
  if(!changeRequested&&!requestedExchange)return true
  return !shots.some(shot=>{
    if(changeRequested&&shot.wardrobeChanges?.some(change=>[change.before,change.after].some(state=>mentionsWearableItem(state,kind))))return true
    return requestedExchange&&visibleWardrobeClauses(shot).some(clause=>independentMove.test(clause)&&mentionsWearableItem(clause,kind))
  })
}

