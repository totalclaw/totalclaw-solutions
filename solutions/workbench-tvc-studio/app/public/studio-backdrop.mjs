// Prop sheets are drawn on a white studio backdrop, and that wording ends up in
// the prop's own style. In a shot it competes with the real setting and paints
// white plates or flat studio light into it. The setting belongs to the shot, so
// only a prop's borrowed backdrop is dropped; scenes and the shot's own text stay.
const backdrop=/(?:纯白|白色|浅色|中性灰?)(?:色)?(?:无缝)?背景|无缝背景|白底影棚|影棚(?:灯)?光|棚拍/u
const inline=/(?:在)?(?:(?:纯白|白色)(?:色)?(?:无缝)?背景|无缝背景)(?:与影棚(?:灯)?光)?(?:之?上|之?中|前|下)?(?:居中为)?|影棚(?:灯)?光(?:之?下)?/gu
const clauses=text=>String(text||'').split(/[，,。；;\n]+/u).map(s=>s.trim()).filter(Boolean)
const tidy=text=>text.replace(/[，；][，；\s]*(?=[，；。\]])/gu,'').replace(/([：])[，；]+/gu,'$1').replace(/；{2,}/gu,'；').replace(/，{2,}/gu,'，')

export function withoutPropBackdrop(asset){
  if(asset.type!=='prop')return asset
  const next={...asset}
  if(backdrop.test(asset.style||''))next.style=clauses(asset.style).filter(c=>!backdrop.test(c)).join('，')
  for(const key of ['description','details'])if(backdrop.test(asset[key]||''))next[key]=tidy(asset[key].replace(inline,''))
  return next
}
export function withoutStudioBackdrop(text,refs){
  const kept=new Set(refs.filter(a=>a.type!=='prop').flatMap(a=>clauses(a.style)))
  const borrowed=[...new Set(refs.filter(a=>a.type==='prop').flatMap(a=>clauses(a.style)))]
    .filter(c=>backdrop.test(c)&&!kept.has(c)).sort((a,b)=>b.length-a.length)
  return text.split(/(\n\s*---\s*\n)/u).map(section=>{
    if(/^\s*出场道具[：:]/u.test(section)&&backdrop.test(section))return tidy(section.replace(inline,''))
    if(!borrowed.length||!section.includes('[视觉风格：'))return section
    return section.split('\n').map(line=>{
      if(!line.trimStart().startsWith('[视觉风格：'))return line
      const cleaned=tidy(borrowed.reduce((value,clause)=>value.replaceAll(clause,''),line))
      return cleaned===line?line:/^\s*\[视觉风格：\]?$/u.test(cleaned)?'[视觉风格：延续本片既定美术风格]':cleaned
    }).join('\n')
  }).join('')
}
