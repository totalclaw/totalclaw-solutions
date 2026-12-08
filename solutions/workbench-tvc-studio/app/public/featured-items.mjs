import {isBriefAsset,namedBriefPhotos} from './brief-product.mjs'

// The category is shared by the brief, the wardrobe description and the prop
// sheet. An uploaded product keeps its own name and ID elsewhere in the app.
const wearables=[
  ['裙子','连衣裙|半身裙|长裙|短裙|礼裙|礼服裙|百褶裙|蓬蓬裙|吊带裙|包臀裙|裙装|裙子|裙','dress(?:es)?|skirts?|elbise|etek'],
  ['腰带','腰带|皮带|裤带|束腰带','belts?|kemer'],
  ['手表','智能手表|腕表|手表|怀表|运动表|机械表|石英表|电子表|智能表','(?:wrist)?watch(?:es)?|smartwatch(?:es)?|kol saati|saat'],
  ['背包','双肩包|双肩背包|登山包|旅行背包|书包|背包','backpacks?|rucksacks?|schoolbags?|sırt çantası|okul çantası'],
  ['手袋','单肩包|手拎包|手提包|腋下包|斜挎包|托特包|挎包|手袋|包包','handbags?|tote bags?|shoulder bags?|el çantası'],
  ['鞋子','运动鞋|跑步鞋|跑鞋|板鞋|皮鞋|凉鞋|高跟鞋|球鞋|靴子|短靴|长靴|鞋子|鞋靴|鞋|靴','sneakers?|running shoes?|shoes?|boots?|ayakkabı|bot'],
  ['上衣','上衣','tops?'],
  ['衬衫','衬衫|衬衣','shirts?|gömlek'],
  ['T恤','T恤|体恤衫','t-shirts?'],
  ['运动衣','运动上衣|运动服|运动衣|运动衫','sportswear|jerseys?'],
  ['卫衣','连帽衫|卫衣','hoodies?'],
  ['毛衣','毛衣|针织衫','sweaters?|kazak'],
  ['背心','背心|马甲','vests?'],
  ['皮衣','皮衣|皮夹克','leather jackets?'],
  ['风衣','风衣','trench coats?'],
  ['西装','西装|西服','blazers?|suits?'],
  ['羽绒服','羽绒服|羽绒衣','down jackets?'],
  ['冲锋衣','冲锋衣','shell jackets?'],
  ['外套','夹克|大衣|外套','jackets?|coats?|ceket|mont'],
  ['裤子','牛仔裤|长裤|运动裤|短裤|西裤|裤子','trousers|pants|jeans|shorts|pantolon'],
  ['耳饰','耳环|耳坠|耳钉|耳夹|耳饰','earrings?|küpe'],
  ['项链','项链|颈链|吊坠|锁骨链','necklaces?|pendants?|kolye'],
  ['手链','手镯|手链|手环|腕带|腕链','bracelets?|bangles?|bileklik'],
  ['戒指','戒指|指环|婚戒|钻戒','rings?|yüzük'],
  ['眼镜','太阳镜|墨镜|眼镜','sunglasses|eyeglasses|gözlük'],
  ['帽子','棒球帽|渔夫帽|遮阳帽|头盔|帽子','hats?|caps?|helmets?|şapka'],
  ['手套','手套','gloves?|eldiven'],
  ['围巾','围巾|丝巾|围脖','scarves|scarf|eşarp|atkı'],
  ['领带','领带|领结','neckties?|ties?|kravat'],
  ['胸针','胸针|胸花|领针','brooch(?:es)?|broş'],
  ['发饰','发饰|发夹|发簪|发箍|头绳','hair clips?|headbands?|toka'],
  ['袜子','袜子|长袜|短袜|丝袜','socks?|stockings|çorap'],
  ['首饰','珠宝首饰|珠宝|首饰','jewell?ery|mücevher'],
  ['配饰','穿戴配饰|时尚配饰|配饰|饰品','fashion accessories|accessories|aksesuar'],
]
const families=new Map([
  ...['衬衫','T恤','运动衣','卫衣','毛衣','背心'].map(kind=>[kind,'上衣']),
  ...['皮衣','风衣','西装','羽绒服','冲锋衣'].map(kind=>[kind,'外套']),
])
const sameProductKind=(a,b)=>a===b||families.get(a)===b||families.get(b)===a
const jewelry=new Set(['耳饰','项链','手链','戒指','胸针','发饰'])
const accessories=new Set([...jewelry,'首饰','手表','腰带','围巾','领带','眼镜','帽子','手袋','手套'])
const inAccessoryFamily=(kind,family)=>family==='首饰'?jewelry.has(kind):family==='配饰'&&accessories.has(kind)
const categoryPatterns=wearables.map(([kind,cn,latin])=>[kind,new RegExp('(?:'+cn+')|(?<!\\p{Script=Latin})(?:'+latin+')(?!\\p{Script=Latin})','giu')])
const normalize=value=>typeof value==='string'?value.normalize('NFKC').trim():''
const textClauses=text=>normalize(text).split(/[，,。.;；！!？?\n]|而是|而非(?=主推)/u).filter(Boolean)
const physicalSuffix=/^(?:的)?(?:包装|礼盒|陈列架|展示架|展台|海报|广告牌|货架|衣架|模型底座|图案|挂钩|挂架)/u
function mentions(text){
  const result=[]
  for(const [kind,pattern] of categoryPatterns){
    for(const match of text.matchAll(pattern)){
      const end=match.index+match[0].length
      if(!physicalSuffix.test(text.slice(end)))result.push({kind,at:match.index,end})
    }
  }
  return result.sort((a,b)=>a.at-b.at||b.end-a.end).filter((m,i,rows)=>!rows.slice(0,i).some(other=>other.at<=m.at&&other.end>=m.end))
}

export function wearableItemKind(name){
  if(name&&typeof name==='object')return wearableItemKind(garmentLabel(name))
  const text=normalize(name),item=mentions(text)[0]
  if(!item||/^(?:的)?(?:[金银黑白]色|金属|皮革)?(?:拉链|纽扣|扣头|标识铭牌|吊牌|衣架|鞋带|表带|表盘)$/u.test(text.slice(item.end)))return ''
  return item.kind
}

// A model number can name the item without saying what part of the body it
// fits. Keep its physical category separate from the name shown to users.
function garmentLabel(item){
  if(typeof item!=='object'||!item)return item
  if(wearableItemKind(item.name)||item.descriptionSource==='photo'||item.garmentReference)return item.name
  return item.wearableCategory||item.recognizedName||item.name
}
export function wearableCategoryFields(name,recognized){
  if(!recognized||wearableItemKind(name))return {}
  let category=wearableItemKind(recognized)
  if(category==='裙子'&&garmentPart(recognized)==='下装')category='半身裙'
  return category?{wearableCategory:category}:{}
}

const negative=/(?:不要|无需|不用|不必|不需|禁止|避免|去掉|去除|不卖|不拍|不主推|不展示|排除|除外|没有|不含|并非|不是|而非|without|exclude|omit)\s*(?:展示|生成|出现|建立|单独|为|给|拍摄?|佩戴|穿着|主推|销售|营销|任何|这款|这个|那条|一块|一件|的|[红黑白金银蓝色]+)*\s*$/iu
const passive=/^\s*(?:都|皆|均|全部|一律)?(?:仅|只|纯)?(?:是|作为|作|为)?(?:人物的?)?(?:配饰|陪衬|衬托|搭配|点缀|背景|参考|造型点缀|装饰|用来搭配|无需|不用|不(?:需要|必|建图|作为|单独|入画|出现|是主题)|在画外|不上镜|不出镜|留在画外)/u
const active=/(?:主推|主打|推广|广告(?:主题|主角)|围绕|主题(?:是|为)?|主要(?:产品|商品)|(?:产品|商品|主角)(?:是|为|[:：])|卖点(?:是|为)?|推销|卖|重点(?:拍摄|拍|展示|突出)|突出|专门拍|单独(?:拍|展示|建档|建图|建立资产)|feature(?:d)?|showcase|promote|sell|focus on|advertis(?:e|ing))\s*[:：]?/giu
const contextual=/(?:搭配|配搭|衬托|仅作|作为背景|造型参考|穿着|身穿|穿上|(?:模特|女孩|男孩|人物|学生|女主角?|男主角?|她|他)(?:穿|背|戴|拿|带)|佩戴|戴着|背着|wearing|wears?|in the background|as a prop|paired with|accessori[sz]ed with)/giu
const topicAfter=/^\s*(?:的)?(?:拍(?:摄|一支|一条)?|品牌|产品|商品|时尚|创意|新品|TVC|视频|电视|电商|短片|投放|系列|展示)*(?:广告|宣传片|大片|产品片|推广片|展示片|带货|种草|为(?:本片)?(?:主题|主角|主推|主)|是(?:主题|本片主角))|^\s*(?:commercial|campaign|advert(?:isement)?|reklam[ıi]?|tanıtım[ıi]?)(?!\p{Script=Latin})/iu
const listJoin=/^\s*(?:、|和|与|及|或|以及|还有|\+|&|and|or|ve)\s*/iu
const promotePronoun=/(?:展示|推广|推销|介绍|主推|突出|推荐|围绕|showcase|promote|feature)\s*(?:它(?:们)?|这(?:一)?[件条款块只双]|it\b|them\b)/iu
const lastIndex=(text,pattern)=>[...text.matchAll(pattern)].at(-1)?.index??-1
function excluded(clause,item){
  const before=clause.slice(0,item.at),after=clause.slice(item.end)
  return negative.test(before)||passive.test(after)
}

export function garmentPart(name){
  name=garmentLabel(name)
  const kind=wearableItemKind(name)
  if(kind==='裙子')return /半身|短裙|百褶裙|包臀裙|skirt|etek/i.test(name)?'下装':'整套服装'
  if(/礼服|套装|连体/.test(name))return '整套服装'
  if(kind==='裤子')return '下装'
  if(kind==='鞋子'||kind==='帽子')return kind
  if(['外套','上衣','衬衫','T恤','运动衣','卫衣','毛衣','背心','皮衣','风衣','西装','羽绒服','冲锋衣'].includes(kind))return '上装'
  return kind?'配饰':''
}

export function mentionsWearableItem(text,kind){
  if(!kind)return false
  text=garmentLabel(text)
  return textClauses(text).some(clause=>itemGroups(clause).some(group=>{
    if(negative.test(clause.slice(0,group[0].at))||passive.test(clause.slice(group.at(-1).end)))return false
    return group.some(item=>(sameProductKind(item.kind,kind)||inAccessoryFamily(item.kind,kind))&&!excluded(clause,item))
  }))
}

// Only explicit focus or a short product brief establishes a wearable as a
// hero. "Sell a dress, model wearing a watch" has one hero, not two.
function itemGroups(clause){
  const groups=[]
  for(const item of mentions(clause)){
    const group=groups.at(-1)
    const between=group&&clause.slice(group.at(-1).end,item.at)
    if(group&&listJoin.test(between)&&lastIndex(between,contextual)<0)group.push(item)
    else groups.push([item])
  }
  return groups
}

function nextPromotesItem(after,next=''){
  if(after.trim())return false
  const subject=promotePronoun.exec(next)
  return !!subject&&!negative.test(next.slice(0,subject.index))
}

function briefThemes(clauses,allowImplicit){
  const explicit=new Set(),implicit=new Set()
  for(const [index,clause] of clauses.entries()){
    const groups=itemGroups(clause)
    for(const group of groups){
      const before=clause.slice(0,group[0].at),after=clause.slice(group.at(-1).end)
      if(negative.test(before)||passive.test(after))continue
      const authored=lastIndex(before,active),costume=lastIndex(before,contextual)
      const staging=/(?:镜头|画面|前景|背景|掠过|扫过|落到|路过|广告[里中]|出镜|入画|取景|模特|人物)/u.test(before)
      const productTitle=index===0&&groups.length===1&&!after.trim()&&before.trim().length<10&&costume<0&&!staging&&(allowImplicit||!before.trim())
      const coPromoted=costume<0&&/(?:共同|一起|同时|一同)(?:主推|主打|推广|带货|种草)/u.test(clause)
      if(topicAfter.test(after)||authored>=0&&authored>costume||productTitle||coPromoted||nextPromotesItem(after,clauses[index+1])){
        for(const item of group)if(!excluded(clause,item))explicit.add(item.kind)
      }else if(allowImplicit&&!staging&&index===0&&group===groups[0]&&costume<0&&clause.length<=40){
        for(const item of group)if(!excluded(clause,item))implicit.add(item.kind)
      }
    }
  }
  const themes=explicit.size?explicit:implicit
  // If the brief advertises jewellery and says which piece is worn, use that
  // piece as the product. Other embellishments from the screenplay stay styling.
  for(const family of ['首饰','配饰']){
    if(!themes.has(family))continue
    const specific=[...new Set(clauses.flatMap(clause=>mentions(clause).filter(item=>
      inAccessoryFamily(item.kind,family)&&mentionsWearableItem(clause,item.kind)).map(item=>item.kind)))]
    if(specific.length){
      themes.delete(family)
      for(const kind of specific)themes.add(kind)
    }
  }
  return [...themes]
}

// The semantic reader may quote a new product name outside the wearable
// vocabulary. Check its actual mention, including list-wide exclusions and
// styling directions, before accepting it as a first-step product.
function acceptsQuotedSource(source,clauses){
  return clauses.some((clause,i)=>{
    for(let at=clause.indexOf(source);at>=0;at=clause.indexOf(source,at+source.length)){
      const end=at+source.length
      const group=itemGroups(clause).find(items=>items.some(item=>item.at<end&&item.end>at))
      const before=clause.slice(0,group?.[0].at??at)
      const after=clause.slice(group?.at(-1).end??end)
      if(negative.test(before)||passive.test(after))continue
      // Picking up the promoted drink is a use action. A performer wearing a
      // watch beside that drink is a wardrobe cue, unless the brief promotes it.
      const styling=wearableItemKind(source)?contextual:/(?:搭配|配搭|衬托|仅作|作为背景|造型参考|as a prop|in the background)/giu
      const costume=lastIndex(before,styling)
      if(costume>=0&&costume>lastIndex(before,active)&&!topicAfter.test(after)&&!nextPromotesItem(after,clauses[i+1]))continue
      return true
    }
    return false
  })
}

const contexts=new WeakSet()
export function featuredItemContext(options={}){
  if(contexts.has(options))return options
  const brief=normalize(options?.brief)
  const photos=options?.briefReferences??namedBriefPhotos(options??{})
  const originals=Array.isArray(photos)?photos.filter(photo=>photo?.kind==='product'):[]
  if(!originals.length&&(options?.product||options?.briefProduct))originals.push(options.product||options.briefProduct)
  const products=originals.filter(photo=>normalize(photo.name)).map(photo=>({name:normalize(photo.name),description:normalize(photo.description),...wearableCategoryFields(photo.name,photo.recognizedName)}))
  const clauses=textClauses(brief)
  const sameBrief=options?.featuredSourceBrief==null||typeof options.brief==='string'&&options.featuredSourceBrief===options.brief.trim()
  const sources=(sameBrief&&Array.isArray(options?.featuredSources)?options.featuredSources:[])
    .filter(source=>typeof source==='string'&&source.trim()&&typeof options.brief==='string'&&options.brief.includes(source)&&acceptsQuotedSource(normalize(source),clauses))
  const fromBrief=briefThemes(clauses,!sources.length)
  const quoted=[...new Set(sources.filter(source=>!fromBrief.some(kind=>inAccessoryFamily(kind,wearableItemKind(source)))))]
  const named=[...quoted,...products.map(p=>p.name)]
  const namedKinds=new Set([...named,...products].map(wearableItemKind))
  const themes=[...new Set([...fromBrief.filter(kind=>!namedKinds.has(kind)),...named])]
  const context={brief,products,themes,sources:quoted}
  contexts.add(context)
  return context
}

// Only the initial inventory applies the user's own terms to new generated
// props. By a later review the user may have renamed or replaced the asset.
export function nameFeaturedAssets(assets,options){
  const {sources}=featuredItemContext(options)
  for(const asset of assets){
    if(asset.type!=='prop'||asset.custom||isBriefAsset(asset.id))continue
    const name=sources.find(source=>asset.featuredSources?.includes(source))
    if(name)Object.assign(asset,wearableCategoryFields(name,asset.name),{name,propSubject:name})
  }
}

export function featuredWearableStatus(name,options){
  const kind=wearableItemKind(name)
  if(!kind)return 'unknown'
  const context=featuredItemContext(options)
  if([...context.themes,...context.products].some(theme=>sameProductKind(wearableItemKind(theme),kind)))return 'featured'
  if(context.themes.some(theme=>inAccessoryFamily(kind,wearableItemKind(theme))))return 'unknown'
  return context.brief||context.products.length?'incidental':'unknown'
}
