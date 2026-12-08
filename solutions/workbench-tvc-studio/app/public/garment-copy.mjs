import {lookSources} from './character-looks.mjs'
import {wearableItemKind} from './featured-items.mjs'
import {garmentPart} from './wardrobe.mjs'
import {recordAppearanceChange} from './asset-appearance.mjs'

// Update the editable character data itself so the editor and image prompt use the same outfit.
function garmentWords(text, names, kinds) {
  return names.some(name=>text.includes(name)) || kinds.has(wearableItemKind(text))
}

function outfitCopy(details, prop, names, kinds, part, oldPart) {
  const slots=new Set([oldPart,part])
  if(slots.has('整套服装')){slots.add('上装');slots.add('下装')}
  const copy=[...new Set([prop.name,prop.description,prop.details].filter(Boolean))]
    .map(s=>s.trim().replace(/[。；;]+$/u,'')).join('，')
  const rows=[]
  const replacement=part==='整套服装'?new Map([['上装','与下装为同一件'+prop.name],['下装',copy]]):new Map([[part,copy]])
  // The editor uses labelled slots. Older or hand-edited outfits can also be free text.
  const fields=[]
  for(const row of (details||'').split(/[；;\n]+|[，,](?=\s*(?:上装|下装|整套服装|鞋子|帽子|配饰)[：:])/u)){
    const field=row.trim().match(/^([^：:，,]{1,12})[：:]\s*(.*)$/u)
    if(field)fields.push({label:field[1],value:field[2]})
    else if(row.trim()&&fields.length)fields.at(-1).value+='，'+row.trim()
    else if(row.trim())fields.push({label:'',value:row.trim()})
  }
  for(const {label,value} of fields){
    if(label&&!slots.has(label)&&!kinds.has(wearableItemKind(label))){rows.push(label+'：'+value);continue}
    let replacing=false
    const keep=[]
    for(const phrase of value.split(/[、，,]|搭配|配搭|外搭|内搭/u).map(s=>s.trim()).filter(Boolean)){
      const kind=wearableItemKind(phrase)
      if(garmentWords(phrase,names,kinds))replacing=true
      else if(kind)replacing=false
      else if(label&&slots.has(label)&&!keep.length)replacing=true
      if(!replacing)keep.push(phrase)
    }
    if(replacement.has(label)){keep.push(replacement.get(label));replacement.delete(label)}
    if(keep.length)rows.push((label?label+'：':'')+keep.join('，'))
  }
  for(const [label,garment] of replacement)rows.push(label+'：'+garment)
  return rows.join('；')
}

function cleanGarmentProse(text, names, kinds, oldFabric, part) {
  if(!text)return text
  const apparel=['上装','下装','整套服装'].includes(part)
  const dress=kinds.has('裙子')
  const kept=text.split(/(?<=[，,。；;！!？?\n])/u).map(phrase=>{
    if(garmentWords(phrase,names,kinds)){
      // A prose appearance field may describe the actor and what they wear in the same clause.
      const appearance=phrase.match(/^(.+?)(?:身穿|身着|穿着|佩戴着?|脚穿|头戴)/u)
      return appearance?appearance[1]+'。':''
    }
    if(wearableItemKind(phrase)||/^(?:年龄|身高|体型|发型|发色|脸型|瞳色|皮肤)[：:]/u.test(phrase.trim()))return phrase
    if(dress&&/裙摆|裙身|裙边|裙角|裙裾|裙长|薄纱|雪纺/u.test(phrase))return ''
    if(apparel&&/衣料|衣摆|衣领|袖口|领口|面料/u.test(phrase))return ''
    return oldFabric.some(fabric=>phrase.includes(fabric))?'':phrase
  })
  if(kept.length&&kept.join('')!==text)return kept.join('').trim().replace(/[，,；;]$/u,'。')
  return kept.join('')
}

// The generated wearer can change through the prop card or the wardrobe dialog.
// Both paths must remove the superseded outfit from all of its descriptive fields.
export function updateWearerCopy(role,prop,previousRole=role,selectedPart){
  const oldName=prop.previousWearableName||prop.original?.match(/^名称：([^\n]+)/u)?.[1]||prop.name
  const oldPart=garmentPart(oldName),part=selectedPart||garmentPart(prop)||oldPart
  if(!part)return
  const names=[oldName,prop.name].filter(Boolean)
  const kinds=new Set(names.map(wearableItemKind).filter(Boolean))
  const before={...previousRole}
  const oldDetails=before.details||''
  const oldFabric=[...new Set(oldDetails.split(/[；;\n]/u).filter(s=>garmentWords(s,names,kinds))
    .flatMap(s=>s.match(/棉麻|薄纱|雪纺|真丝|缎面|丝绸|蕾丝|皮革|牛仔布|羊毛/gu)||[]))]
  role.details=outfitCopy(oldDetails,prop,names,kinds,part,oldPart)
  role.description=cleanGarmentProse(before.description,names,kinds,oldFabric,oldPart||part)||role.look?.identity||role.name
  role.style=cleanGarmentProse(before.style,names,kinds,oldFabric,oldPart||part)||'按单品参考图呈现服装的色彩与质感。'
  const updateLabel=label=>label.split(/(搭配|[、+＋])/u).map(s=>garmentWords(s,names,kinds)?s.replace(s.trim(),prop.name):s).join('')
  if(role.look){
    role.look={...role.look,state:updateLabel(role.look.state||''),wearableIds:[...new Set([...(role.look.wearableIds||[]),prop.id])]}
  }
  const separator=role.name.indexOf('·')
  if(separator>=0)role.name=role.name.slice(0,separator+1)+updateLabel(role.name.slice(separator+1))
  role.explicitGarmentIds=[...new Set([...(role.explicitGarmentIds||[]),prop.id])]
  role.garmentTextRevisions={...role.garmentTextRevisions,[prop.id]:prop.imageRevision}
  recordAppearanceChange(role,before)
}

export function syncReplacedGarments(assets, props=assets) {
  const changed=new Set()
  for(const prop of props){
    if(prop.type!=='prop'||!prop.custom||!prop.imageRevision||prop.garmentReference)continue
    const oldName=prop.previousWearableName||prop.original?.match(/^名称：([^\n]+)/u)?.[1]||prop.name
    const oldPart=garmentPart(oldName),part=garmentPart(prop)||oldPart
    if(!part)continue
    const names=[oldName,prop.name].filter(Boolean)
    for(const role of assets){
      if(role.type!=='character'||role.garmentTextRevisions?.[prop.id]===prop.imageRevision)continue
      const bound=lookSources(role,assets).some(s=>s.kind==='garment'&&s.asset===prop)
      // Some old first looks list the next look's product for inventory only.
      if(!bound&&!(role.look?.wearableIds?.includes(prop.id)&&names.some(n=>[role.details,role.look.state].some(s=>s?.includes(n)))))continue
      updateWearerCopy(role,prop)
      changed.add(role)
    }
  }
  return [...changed]
}
