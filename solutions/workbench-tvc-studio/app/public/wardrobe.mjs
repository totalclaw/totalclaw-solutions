import {assetText} from './templates.mjs'
import {withAssetBrand} from './brand-marks.mjs'
import {garmentPart,wearableItemKind} from './featured-items.mjs'
import {dressConstruction,namedWearables} from './character-looks.mjs'

export const wardrobeParts = ['上装', '下装', '整套服装', '鞋子', '帽子', '配饰']
export {garmentPart}

export function wardrobeTargets(actor,assets,draft){
  const linked=new Set([...(actor.look?.wearableIds||[]),...namedWearables(actor,assets).map(a=>a.id)])
  const options=assets.filter(a=>a.type==='prop'&&(linked.has(a.id)||garmentPart(a)))
  const samePart=options.filter(a=>garmentPart(a)===draft.part)
  const sameKind=wearableItemKind(draft.item?.name)
  const linkedPart=samePart.filter(a=>linked.has(a.id))
  const available=samePart.filter(a=>!assets.some(other=>other!==actor&&other.look?.wearableIds?.includes(a.id)))
  const inShot=available.filter(a=>a.shotIds.some(id=>actor.shotIds.includes(id)))
  const candidates=linkedPart.length?linkedPart:inShot.length?inShot:available
  const matching=sameKind?candidates.filter(a=>wearableItemKind(a)===sameKind):[]
  const preferred=matching.length?matching:candidates
  const selected=draft.targetId==='new'||options.some(a=>a.id===draft.targetId)?draft.targetId:
    preferred.length===1?preferred[0].id:preferred.length?'':'new'
  return {options,selected}
}

export function wardrobeDetails(details, part, note) {
  const targets = part === '整套服装' ? ['上装', '下装', '整套服装'] : [part]
  const segments = String(details || '').split(/[；;\n]+/).map(s => s.trim()).filter(Boolean)
  const kept = segments.filter(s => !targets.some(label => new RegExp('^' + label + '\\s*[：:]').test(s)))
  const description = note.trim() || '款式、颜色和材质见换装后的角色参考图'
  // Store the two parts separately so a later change to only the shoes or top is well defined.
  const fields = part === '整套服装' ? ['上装', '下装'] : [part]
  return [...kept, ...fields.map(label => label + '：' + description)].join('；')
}

export function wardrobeInput(asset, draft, base = asset.url, branding, products=[]) {
  if (!wardrobeParts.includes(draft.part) || !draft.photo) throw new Error('请选择换装部位并上传单品照片。')
  const reference = base
    ? '图1是原角色，保留其身份、五官、发型、肤色与原有视觉风格。图2是需要穿戴的单品，目标部位的款式只以图2为准。'
    : '图1是需要穿戴的单品。根据下方角色设定创建同一人物的四视图。'
  const details = wardrobeDetails(asset.details, draft.part, draft.note)
  const prompt = [reference, '仅替换角色的' + draft.part + '，其他服装照原设定保留。此换装指令优先于原服装描述。',
    '忠实还原单品照片中的剪裁、色彩、材质、纹理和装饰，保持自然穿戴及四视图一致。只输出一张横向角色设定图。',
    wearableItemKind(draft.item?.name||draft.note)==='裙子'&&dressConstruction,
    draft.note.trim() && '穿戴要求：' + draft.note.trim(), assetText({...asset, details}, true)]
    .filter(Boolean).join('\n')
  return {mode:'wardrobe', prompt:withAssetBrand(prompt,branding,products), references:base ? [base, draft.photo] : [draft.photo]}
}
