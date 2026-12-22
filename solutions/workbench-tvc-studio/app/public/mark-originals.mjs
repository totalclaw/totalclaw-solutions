import {linkedMarkPhotos} from './brand-marks.mjs'
import {namedBriefPhotos} from './brief-product.mjs'
import {photoFingerprint} from './asset-appearance.mjs'

// A generated multi-view sheet shrinks an uploaded logo to one cell and adds
// mirrored and side views. Models then redraw it with other nodes and letters.
// Frames and videos therefore receive the uploaded logo itself.
export function markOriginal(project,asset){
  if(asset?.type!=='prop'||asset.custom||asset.garmentReference)return
  const photos=linkedMarkPhotos(asset,namedBriefPhotos(project)).filter(p=>p.url)
  return photos.length===1?photos[0]:undefined
}
export function readMarkReference(project,asset,readReference){
  const photo=markOriginal(project,asset)
  // Logos are often transparent PNGs: 'mark' asks the reader for a white backing.
  return photo?readReference({...asset,url:photo.url},'mark'):readReference(asset)
}
export const markOriginalNames=(project,refs)=>refs.filter(a=>markOriginal(project,a)).map(a=>a.name)
export const markOriginalBasis=(project,refs)=>refs.flatMap(a=>{
  const photo=markOriginal(project,a)
  return photo?[[a.id,photoFingerprint(photo,photo.url)]]:[]
})
export function markFidelityRule(names){
  if(!names.length)return ''
  return '标识还原（优先于上文对标识外观的描述）：'+names.map(n=>'「'+n+'」').join('、')+'的参考图是用户的原始标识。图形轮廓、每个部件的数量与位置、图标样式、连线和弧线的形状，以及全部文字的拼写、大小写、字形与颜色，逐一照参考图还原。'+
    '动画和光效只改变亮度、流光、粒子与背景，标识本身不重画、不增减部件、不改字、不镜像，点亮后所有文字清晰可辨。参考图四周的底色换成本镜背景；标识若需要白色衬底，就完整承托整个标识，不出现只垫住一部分的白色圆盘或底板。'
}
