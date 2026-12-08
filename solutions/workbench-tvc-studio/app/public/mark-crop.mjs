// Boxes refer to the displayed source photograph, from its top-left corner.
// Keep the original coordinates separate from padding applied during cropping.
const reservedLabel=/[\u0000-\u001f\u007f-\u009f\u2028\u2029]|\{\{|\}\}|\b(?:Mixed|Image)\s*\d+|图\s*\d+/iu
const feature=/指示灯|状态灯|提示灯|呼吸灯|充电灯|指示光点|反光点|高光点|光斑|\b(?:status light|indicator light|indicator LED|LED indicator|reflection spot)\b/iu
const printed=/字标|印字|印有|字样|文字|字母|小字|图形|图案|铭文|铭牌|徽[标记章]|标[识志]|商标|\b(?:logo|wordmark|lettering|inscription|printed|engraved)\b|[「“『"]/iu
// A nearby inscription can locate a hardware component. Its name in the
// caption does not turn that component into a second inscription.
export function unmarkedFeature(label){
  const text=String(label||'').trim(),part=feature.exec(text)
  if(!part)return false
  if(!printed.test(text))return true
  const before=text.slice(0,part.index),after=text.slice(part.index+part[0].length)
  if(printed.test(after)&&!/^\s*(?:位于|位在|在|处于|紧邻|邻近|靠近|above|below|beside|near)\s*/iu.test(after))return false
  return /(?:上方|下方|左侧|右侧|旁边|旁|上面|下面|[上下左右]侧|周围|附近|[上下]方位置)(?:的|有|是|为|可见|一个|一颗|一枚|[绿红黄白蓝橙]色?|小|圆形?|点状?|发光|LED|\s)*$/iu.test(before)||
    !printed.test(before)&&/^\s*(?:位于|位在|处于|紧邻|邻近|靠近|在|above|below|beside|near)\s*/iu.test(after)
}
export function normalizeMarkLabel(value){
  if(typeof value!=='string'||reservedLabel.test(value.normalize('NFKC')))return ''
  const label=value.trim()
  return label.length<=160?label:''
}
export function markInscription(label){
  const quoted=Array.from(label.matchAll(/[「“『"'‘]([^」”』"'’]+)[」”』"'’]/gu),m=>m[1]).join(' ').normalize('NFKC').trim()
  if(quoted)return quoted
  // Older observations sometimes omitted quotation marks around a literal.
  const before=label.match(/([\p{Script=Latin}\d]+(?:[ .+&/-][\p{Script=Latin}\d]+)*)\s*(?:字标|字样|字母|印字|铭文|文字)/u)
  const after=label.match(/(?:印有|刻有|绣有|字标为|字样为|铭文为)\s*([\p{Script=Latin}\d]+(?:[ .+&/-][\p{Script=Latin}\d]+)*)/u)
  const text=(before?.[1]||after?.[1]||'').trim()
  return /^(?:logo|led|wordmark|text|brand)$/iu.test(text)?'':text
}
function sameMarkSite(a,b){
  if(a.label!==b.label){
    const words=markInscription(a.label)
    if(!words||words!==markInscription(b.label))return false
  }
  const [l,t,r,d]=a.box,[x,y,z,w]=b.box
  const overlap=Math.max(0,Math.min(r,z)-Math.max(l,x))*Math.max(0,Math.min(d,w)-Math.max(t,y))
  return overlap>=.87*((r-l)*(d-t)+(z-x)*(w-y)-overlap)
}
export function normalizeMarkRegions(value){
  if(!Array.isArray(value))return []
  const regions=[],seen=new Set()
  for(const region of value){
    if(!region||!['logo','text'].includes(region.kind))continue
    const label=normalizeMarkLabel(region.label)
    if(!label||unmarkedFeature(label))continue
    if(!Array.isArray(region.box)||region.box.length!==4)continue
    const coords=Array.from(region.box,n=>typeof n==='string'&&n.trim()?Number(n):n)
    if(coords.some(n=>!Number.isFinite(n)||n<-.02||n>1.02))continue
    const box=coords.map(n=>Math.min(1,Math.max(0,n)))
    const width=box[2]-box[0],height=box[3]-box[1]
    if(width<=0||height<=0)continue
    // The independent photo review can confirm that the source itself is
    // a close-up of a plaque or inscription extending across most of the frame.
    const large=width*height>.6
    if(large&&region.fillsFrame!==true)continue
    const key=box.join(',')
    if(seen.has(key))continue
    seen.add(key)
    const entry={label,kind:region.kind,box,...(large?{fillsFrame:true}:{})}
    const same=regions.findIndex(other=>sameMarkSite(entry,other))
    if(same<0)regions.push(entry)
    else{
      // Retain one actually inspected rectangle. Do not synthesize coordinates
      // whose pixels were never checked. Favor the more complete of two near matches.
      const [x,y,z,w]=regions[same].box
      if(width*height>(z-x)*(w-y))regions[same]=entry
    }
  }
  return regions
}

export function locatedMarkLabel(region,regions){
  if(!regions.some(other=>other!==region&&other.label===region.label))return region.label
  const [left,top,right,bottom]=region.box
  const site='（原图横向 '+Math.round((left+right)*50)+'%、纵向 '+Math.round((top+bottom)*50)+'% 处）'
  return region.label.length+site.length<=160?region.label+site:region.label
}

async function loadMarkPhoto(source){
  if(typeof source!=='string'||!source.trim())throw new Error('缺少标识原图或有效的标识位置。')
  const url=new URL(source,document.baseURI)
  const image=new Image()
  if((url.protocol==='http:'||url.protocol==='https:')&&url.origin!==location.origin)image.crossOrigin='anonymous'
  image.src=url.href
  await image.decode()
  if(!image.naturalWidth||!image.naturalHeight)throw new Error('无法读取标识原图的尺寸。')
  return image
}

// The reviewer also receives the unannotated original to inspect glyphs and
// find additional marks. Numbers correspond to the candidates in source order.
export async function markReviewOverview(source,regions){
  const marks=normalizeMarkRegions(regions)
  if(!marks.length)return
  const image=await loadMarkPhoto(source)
  const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight))
  const canvas=document.createElement('canvas')
  const width=canvas.width=Math.max(1,Math.round(image.naturalWidth*scale))
  const height=canvas.height=Math.max(1,Math.round(image.naturalHeight*scale))
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new Error('无法标注商品标识位置。')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,width,height)
  ctx.drawImage(image,0,0,width,height)
  const line=Math.max(1,Math.round(Math.max(width,height)/700))
  const fontSize=Math.max(12,Math.round(Math.max(width,height)/80))
  ctx.font='bold '+fontSize+'px sans-serif'
  ctx.textBaseline='top'
  ctx.lineWidth=line
  marks.forEach(({box},i)=>{
    const left=Math.floor(box[0]*width)-line,top=Math.floor(box[1]*height)-line
    const right=Math.ceil(box[2]*width)+line,bottom=Math.ceil(box[3]*height)+line
    ctx.strokeStyle='#ee4100'
    ctx.strokeRect(left,top,right-left,bottom-top)
    const number=String(i+1),tagWidth=Math.ceil(ctx.measureText(number).width)+6,tagHeight=fontSize+4
    const tagX=Math.max(0,Math.min(left,width-tagWidth))
    const tagY=top>=tagHeight?top-tagHeight:Math.min(bottom,height-tagHeight)
    ctx.fillStyle='#871e00'
    ctx.fillRect(tagX,tagY,tagWidth,tagHeight)
    ctx.fillStyle='#fff'
    ctx.fillText(number,tagX+3,tagY+2)
  })
  const url=canvas.toDataURL('image/jpeg',.9)
  if(!url.startsWith('data:image/jpeg;base64,'))throw new Error('无法导出商品标识定位图。')
  return url
}

function requireMark(region){
  const [mark]=normalizeMarkRegions([region])
  if(!mark)throw new Error('缺少标识原图或有效的标识位置。')
  return mark
}

export async function createMarkCropper(source){
  const image=await loadMarkPhoto(source)
  return region=>cropMarkPixels(image,requireMark(region))
}

export async function cropMarkImage(source,region){
  const mark=requireMark(region)
  return cropMarkPixels(await loadMarkPhoto(source),mark)
}

function cropMarkPixels(image,mark){
  const {naturalWidth:width,naturalHeight:height}=image
  const [left,top,right,bottom]=mark.box
  // A shallow box around the middle of a sloping wordmark can miss whole
  // glyph tops or descenders. Use the long dimension in source pixels for
  // clearance on all four sides, with a small floor for tiny inscriptions.
  const markSpan=Math.max((right-left)*width,(bottom-top)*height)
  const margin=Math.max(3,markSpan*.14,Math.min(24,Math.min(width,height)*.006))
  const x=Math.max(0,Math.floor(left*width-margin)),y=Math.max(0,Math.floor(top*height-margin))
  const w=Math.min(width,Math.ceil(right*width+margin))-x,h=Math.min(height,Math.ceil(bottom*height+margin))-y
  const longSide=Math.max(w,h)
  const scale=longSide<320?Math.min(4,Math.ceil(320/longSide)):Math.min(1,1024/longSide)
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(w*scale))
  canvas.height=Math.max(1,Math.round(h*scale))
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new Error('无法裁切商品标识原图。')
  // Integer enlargement repeats real source pixels, including alpha.
  ctx.imageSmoothingEnabled=scale<=1
  ctx.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height)
  const png=canvas.toDataURL('image/png')
  if(!png.startsWith('data:image/png;base64,'))throw new Error('无法导出标识局部图片。')
  return png
}
