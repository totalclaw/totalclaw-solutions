// The editor stores text; the writer may return labelled prose, a list, or a keyed object.
const labels={
  正面:['正面','正面视图','正面图','正视图','正视','前视图','前视','前面','正前方','front','front view'],
  侧面:['侧面','侧面视图','侧面图','侧视图','侧视','左侧面','右侧面','左视图','右视图','侧部','side','side view'],
  顶部:['顶部','顶面','顶面图','顶视图','顶视','俯视图','俯视','俯拍','俯瞰图','上视图','正上方','top','top view'],
  底部:['底部','底面','底面图','底视图','底视','仰视图','仰视','仰拍','下视图','正下方','bottom','bottom view','underside']
}
export const propViewNames=Object.keys(labels)
export const propPortraitRule='每一格只画当前这件道具本体。保留属于本体的零件、端点、材质和真实比例，使用纯白背景与影棚光让透明或纤细部分清晰可辨。只展示自身轮廓，不画外部连接物、支撑物、被承载物、人物、环境或剧情动作。'
const names=new Map(Object.entries(labels).flatMap(([name,aliases])=>aliases.map(alias=>[alias,name])))
const alternatives=[...names.keys()].sort((a,b)=>b.length-a.length).join('|')
// Inline labels with a colon and sentence-initial prose such as “从侧面看…” are both common.
const heading=new RegExp([
  '(?<boundary>[\\n，,；;。|、])?[ \\t]*',
  '(?:[-*•#]+\\s*|\\d+[.、)）]\\s*)?[【\\[*]*(?:从)?',
  '(?<![a-z])(?<label>'+alternatives+')(?![a-z])',
  '(?:视角|视图)?(?:的?(?:外观|描述))?',
  '(?<marker>[】\\]*]*[ \\t]*[：:][ \\t*]*|[】\\]]+|看(?:到|去)?[，,]?)?'
].join(''),'giu')
const clean=value=>typeof value==='string'?value.trim().replace(/^[*：:\s]+|[\s；;|*]+$/gu,'').trim():''
const hasText=value=>!!value&&!/^(?:待补(?:充|写)?|未(?:提供|描述|填写)|未知|待定|N\/A|[-—]+)[。.]?$/iu.test(value)

export function readPropViews(raw){
  const views={},notes=[]
  function add(key,value){
    if(Array.isArray(value)){value.forEach(item=>add(key,item));return}
    if(value&&typeof value==='object'){add(key,value.text??value.content??value.value??value.description??value['描述']);return}
    const text=clean(value)
    if(!hasText(text))return
    if(!key){if(!notes.includes(text))notes.push(text);return}
    if(!views[key])views[key]=text
    else if(views[key]!==text)views[key]+='；'+text
  }
  function read(value){
    if(Array.isArray(value)){value.forEach(read);return}
    if(value&&typeof value==='object'){
      const angle=value.view??value.angle??value.label??value['视角']
      const key=names.get(clean(angle).toLowerCase())
      if(key){add(key,value);return}
      for(const [label,body] of Object.entries(value)){
        const name=clean(label).replace(/(?:外观|描述)$/u,'').trim().toLowerCase()
        const view=names.get(name)??names.get(name.replace(/(?:视角|视图)$/u,''))
        if(view)add(view,body)
        else read(body)
      }
      return
    }
    if(typeof value!=='string')return
    const text=value.trim()
    if(/^[{[]/u.test(text)){
      try{const parsed=JSON.parse(text);read(parsed);return}catch{/* Plain text can start with a bracketed label. */}
    }
    const candidates=[...text.matchAll(heading)]
    const explicit=new Set(candidates.filter(m=>m.groups.marker&&!m.groups.marker.startsWith('看')).map(m=>names.get(m.groups.label.toLowerCase())))
    const matches=candidates.filter((match,i)=>{
      if(match.groups.marker)return true
      if(explicit.has(names.get(match.groups.label.toLowerCase())))return false
      if(match.index===0||match.groups.boundary!==undefined)return true
      return i===0&&/^(?:可见|呈现|为|是|有|设有|采用)/u.test(text.slice(match.index+match[0].length))
    })
    add(null,text.slice(0,matches[0]?.index??text.length))
    for(const [i,m] of matches.entries()){
      const start=m.index+m[0].length
      add(names.get(m.groups.label.toLowerCase()),text.slice(start,matches[i+1]?.index))
    }
  }
  read(raw)
  return {views,notes}
}

export function formatPropViews({views,notes}){
  return [...notes,...propViewNames.filter(key=>views[key]).map(key=>key+'：'+views[key])].join('；')
}
