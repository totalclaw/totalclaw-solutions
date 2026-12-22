import {linkedMarkPhotos} from './brand-marks.mjs'
import {namedBriefPhotos,photoAssetId} from './brief-product.mjs'
import {photoFingerprint} from './asset-appearance.mjs'

// A generated multi-view sheet shrinks an uploaded logo to one cell and adds
// mirrored and side views. Models then redraw it with other nodes and letters.
// Frames and videos therefore receive the uploaded logo itself.
export function markOriginal(project,asset){
  if(asset?.type!=='prop'||asset.custom||asset.garmentReference)return
  const photos=linkedMarkPhotos(asset,namedBriefPhotos(project)).filter(p=>p.url)
  return photos.length===1?photos[0]:undefined
}
// A software screenshot is not a location. Redrawn as an "empty scene without
// signage" it loses the real logo, menus and wording and gets invented ones, so
// frames and videos receive the uploaded screenshot itself.
const screenPhoto=/(?:软件|系统|SaaS|应用|网页|网站|后台|平台|工作台|工作流|操作|产品|功能|三栏|主)[^，。；]{0,8}界面|界面截图|屏幕截图|网页截图|软件截图|仪表盘|\b(?:dashboard|screenshot|web ?app)\b/iu
const showsScreen=text=>screenPhoto.test(text)||new Set(text.match(/导航|侧边栏|表单|按钮|卡片|标签栏|搜索栏|输入[区框]|下拉|菜单/gu)).size>=2
const screenAsset=/界面|截图|页面|仪表盘|\b(?:dashboard|screenshot|UI)\b/iu
const tone=text=>/(深色|暗色|暗调|黑色|深黑)|(浅色|浅灰|浅白|灰白|白色|明亮|亮色)/u.exec(text||'')
const toneOf=text=>{const found=tone(text);return found&&(found[1]?'dark':'light')}
export function screenOriginal(asset,photos){
  if(!['scene','prop'].includes(asset?.type)||asset.custom||asset.garmentReference||asset.referenceIds?.length!==1||!screenAsset.test(asset.name||''))return
  const photo=photos.find(p=>photoAssetId(p)===asset.referenceIds[0])
  if(!photo?.url||photo.kind==='product'||!showsScreen([photo.name,photo.description].join('，')))return
  // A screen deliberately restyled from light to dark keeps its approved design.
  const wanted=toneOf(asset.name),actual=toneOf(photo.description)
  return wanted&&actual&&wanted!==actual?undefined:photo
}
// Small interface titles are where a redraw swaps look-alike characters:
// 泰途 came back as 泰逸 and 泰迪. Spell the brand out from its own logo asset.
export function brandSpelling(project,assets=project.assets||[]){
  const photos=namedBriefPhotos(project)
  const words=[...new Set(assets.filter(a=>linkedMarkPhotos(a,photos).length).flatMap(a=>a.name.match(/\p{Script=Han}{2,}/gu)||[]))].slice(0,3)
  return words.length?'品牌名逐字写作'+words.map(w=>'「'+w+'」').join('、')+'，标题和各处文字都不得写成形近字或同音字。品牌名所在的标题栏放大到清晰可读。':''
}
export const screenOriginalOf=(project,asset)=>screenOriginal(asset,namedBriefPhotos(project))
export const uploadedOriginal=(project,asset)=>markOriginal(project,asset)||screenOriginalOf(project,asset)
export const screenRule='界面布局、栏目、按钮、文字与配色，以及界面里的品牌标识，全部照截图还原。标识的图形、文字和颜色保持截图原样，不换成其他标识，不自创图案、菜单或内容。竖幅取景时放大裁切截图的局部，不重新排版。太小看不清的文字保持原有的行与块，不编造新字。账号昵称、头像、手机号等个人信息留空不显示。'
// A transparent logo needs a backing colour before upload. White under a dark
// shot comes back as a white plate behind part of the logo, so match the shot.
const darkScene=/全黑|纯黑|漆黑|黑色(?:背景|空间|虚空)|黑场|背景(?:保持|为)?(?:纯|深)?黑|深黑|夜(?:晚|景|色|空|里|间|幕)|[冬春夏秋深]夜|暗场/u
const lightScene=/(?:纯白|白色|浅色|明亮)(?:的)?(?:背景|空间|场景)|白场|高调白/u
const names=asset=>[asset.name,...asset.name.split(/[（）()]/u)].map(s=>s.trim()).filter(s=>s.length>1)
export function markOnDark(shot,asset){
  const cuts=shot?.cuts?.length?shot.cuts:[shot??{}]
  const shown=cuts.filter(cut=>names(asset).some(name=>cut.visual?.includes(name))||/标识|logo|字标/iu.test(cut.visual||''))
  const scene=(shown.length?shown:cuts).map(cut=>[cut.visual,cut.lighting].filter(Boolean).join('；')).join('；')
  if(lightScene.test(scene))return false
  if(darkScene.test(scene)||cuts.length===1&&darkScene.test(shot?.lighting||''))return true
  // Night is often stated only in the reviewed setting of a single-cut shot.
  const setting=(shot?.review?.prompt||'').split(/\n\s*---\s*\n/).find(section=>/^\s*背景场景[：:]/u.test(section))||''
  return cuts.length===1&&!lightScene.test(setting)&&!/白底/u.test(scene)&&darkScene.test(setting)
}
export function readMarkReference(project,shot,asset,readReference){
  const photo=markOriginal(project,asset)
  if(photo)return readReference({...asset,url:photo.url},markOnDark(shot,asset)?'mark-dark':'mark')
  const screen=screenOriginalOf(project,asset)
  return readReference(screen?{...asset,url:screen.url}:asset)
}
// The generated sheet's wording (white studio backdrop, side views, a base
// that carries the logo) contradicts a dark shot. The uploaded logo is the only
// authority on its look. Saved prompts stay as the user reviewed them.
const whiteBacking=/白底(?:上的?|的)?(?!卡片|界面|按钮|页面|桌面|文档|纸)/gu
export function withoutMarkBacking(project,shot,refs,text){
  for(const asset of refs.filter(a=>markOriginal(project,a))){
    const dark=markOnDark(shot,asset)
    if(dark&&asset.style&&/纯白|白底|白色背景/u.test(asset.style))text=text.replaceAll(asset.style,'')
    text=text.split('\n').map(line=>{
      if(new RegExp('^\\s*'+asset.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[，,：:；;]\\s*(?:正面|描述)[：:]','u').test(line))
        return asset.name+'：平面标识，图形、文字和颜色完全以参考图为准。'
      if(!dark||!names(asset).some(name=>line.includes(name))&&!/标识|logo|字标/iu.test(line))return line
      return line.replace(/[，,；;]?\s*白底区域[^。；;\n]*/gu,'').replace(whiteBacking,'')
    }).join('\n')
  }
  return text
}
export const markOriginalNames=(project,refs)=>refs.filter(a=>markOriginal(project,a)).map(a=>a.name)
export const markOriginalBasis=(project,shot,refs)=>refs.flatMap(a=>{
  const photo=uploadedOriginal(project,a)
  return photo?[[a.id,photoFingerprint(photo,photo.url),...(markOriginal(project,a)&&markOnDark(shot,a)?['dark']:[])]]:[]
})
export function markFidelityRule(project,shot,refs){
  const screens=refs.filter(a=>screenOriginalOf(project,a))
  return [logoRule(project,shot,refs),screens.length&&'界面还原（优先于上文对界面外观的描述）：'+screens.map(a=>'「'+a.name+'」').join('、')+'的参考图是用户产品的真实界面截图，不是实景空间。'+screenRule+brandSpelling(project)].filter(Boolean).join('\n')
}
function logoRule(project,shot,refs){
  const marks=refs.filter(a=>markOriginal(project,a))
  if(!marks.length)return ''
  const dark=marks.some(a=>markOnDark(shot,a))
  return '标识还原（优先于上文对标识外观的描述）：'+marks.map(a=>'「'+a.name+'」').join('、')+'的参考图是用户的原始标识。图形轮廓、每个部件的数量与位置、图标样式、连线和弧线的形状，以及全部文字的拼写、大小写、字形与颜色，逐一照参考图还原。'+
    '动画和光效只改变亮度、流光、粒子与背景，标识本身不重画、不增减部件、不改字、不镜像，点亮后所有文字清晰可辨。'+
    (dark?'标识是镂空的，没有底板：参考图的底色不属于标识，弧线以内、线条之间和文字四周直接露出本镜的深色背景。标识后方不出现白色或浅色的圆盘、半圆、底座、卡片或承托面。线条与文字的颜色和参考图一样鲜亮，不压暗、不加深，可用同色辉光提亮。开口的弧线保持开口，不补成整圈。'
      :'参考图四周的底色换成本镜背景，标识后方不另加圆盘、底座或只垫住一部分的底板。')
}

export function mostlyBlack(rgba){
  let shown=0,black=0
  for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]>127){
    shown++
    if(Math.max(rgba[i],rgba[i+1],rgba[i+2])<70)black++
  }
  return shown>0&&black/shown>.25
}
