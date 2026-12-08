import test from 'node:test'
import assert from 'node:assert/strict'
import {bindUploadedWearable,imageChanged,lookImageInput,lookSignature,lookStatus,reconcileUploadedWearables,uploadedWearableAmbiguities,uploadedWearerShotBindings,wearableReferencePhoto} from '../public/character-looks.mjs'

const character=(id,name,shotIds=['s1'])=>({id,type:'character',name,shotIds})
const product=(id,name,shotIds=[])=>({id:'brief-ref-'+id,type:'prop',name,url:'photo-'+id,shotIds})
const project=(assets,shots)=>({assets,shots:shots.map((s,i)=>({id:'s'+(i+1),...(typeof s==='string'?{visual:s}:s)})),
  briefPhotos:assets.filter(a=>a.type==='prop').map(a=>({assetId:a.id,kind:'product',name:a.name}))})

test('角色造型中的深色羽绒服沿用原图，旧图、旧任务失效，再次加载无重复绑定',async()=>{
  const role={...character('a','林 · 深色羽绒服造型'),url:'old',job:'pending',lookMatch:{approved:true},wardrobeDraft:{}}
  const item=product('jacket','黑色连帽羽绒服',['s1'])
  const p=project([role,item],['黄昏城市天台，女性站在女儿墙内侧，深色羽绒服衣摆被风吹起。'])
  assert.deepEqual(reconcileUploadedWearables(p),[role])
  assert.deepEqual(role.look,{identity:'林',state:'深色羽绒服造型',order:1,wearableIds:[item.id]})
  assert.equal(role.lookMatch,undefined)
  assert.equal(role.wardrobeDraft,undefined)
  assert.equal(role.discardPendingImage,true)
  assert.equal(lookStatus(role,p.assets),'需要重绘')
  assert.deepEqual(reconcileUploadedWearables(p),[])
  const inputs=await lookImageInput(role,p.assets,async a=>a.url)
  assert.deepEqual(inputs.references,['old',item.url])
  const original=lookSignature(role,p.assets)
  assert.deepEqual(imageChanged(item,p.assets,'new-version'),[role])
  assert.notEqual(lookSignature(role,p.assets),original)
})

test('真实穿戴按最近的角色绑定，并补全原图实际分镜；持盒与无声角色保持独立',()=>{
  const a=character('a','阿林'),b=character('b','阿辰'),item=product('buds','vivo 真无线耳机及充电盒')
  const p=project([a,b,item],['阿林看着阿辰佩戴黑色耳机，阿林手持充电盒。'])
  assert.deepEqual(reconcileUploadedWearables(p),[b])
  assert.deepEqual(item.shotIds,['s1'])
  assert.deepEqual(b.look.wearableIds,[item.id])
  assert.equal(a.look,undefined)
})

test('《轻若无物》三镜旧版清单缺少 look 和 briefPhotos 也能从人物造型认出用户原图',()=>{
  const role=character('lin','林 · 深色羽绒服造型',['s1','s2','s3'])
  const original={id:'prop-4',type:'prop',name:'深色羽绒服',custom:true,descriptionSource:'photo',shotIds:[]}
  const p=project([role,original],[
    '黄昏城市天台，女性侧身站在齐胸水泥女儿墙内侧，深色羽绒服衣摆被右侧来风吹起。',
    '黄昏城市天台，女性右臂从画面右侧伸出，袖口拉链与手臂外侧在逆光中占据画面。',
    '女性背对镜头站立，将深色羽绒服向上轻抛，衣服在空中缓慢展开、飘落，最终轻盈覆在肩头，蓬松绗缝结构清晰可见；落定后她侧头微笑。随后硬切特写：她双手插兜转身，衣领贴合颈部。'])
  delete p.briefPhotos
  assert.deepEqual(reconcileUploadedWearables(p),[role])
  assert.deepEqual(role.look.wearableIds,['prop-4'])
  assert.deepEqual(new Set(original.shotIds),new Set(['s1','s2','s3']))
})

test('帮别人穿戴或看着柜台上另一件商品时不会把旁观者误绑',()=>{
  const a=character('a','小玲'),b=character('b','小青')
  const item=product('buds','耳机'),shirt=product('shirt','衬衫')
  const p=project([a,b,item,shirt],['小玲帮小青戴上耳机。小玲身穿衬衣看向柜台上的耳机。'])
  reconcileUploadedWearables(p)
  assert.deepEqual(a.look.wearableIds,[shirt.id])
  assert.deepEqual(b.look.wearableIds,[item.id])
  assert.deepEqual(uploadedWearerShotBindings(p),[
    {characterId:'b',productId:item.id,shotId:'s1'},
    {characterId:'a',productId:shirt.id,shotId:'s1'}])
})

test('衣装图输入沿用实物原图本身；原图优先级为换装、上传高清原片、当前资产图',async()=>{
  const a=character('a','林 · 黑色羽绒服造型'),item={...product('jacket','黑色羽绒服'),custom:true,url:'canvas-preview',markPhoto:{image:'full-upload'},garmentReference:{photo:'wardrobe-upload'}}
  const p=project([a,item],['林身穿黑色羽绒服。'])
  reconcileUploadedWearables(p)
  const read=async(asset,purpose)=>asset.url+' ('+(purpose||'')+')'
  assert.deepEqual((await lookImageInput(a,p.assets,read)).references,['wardrobe-upload (product)'])
  delete item.garmentReference
  assert.deepEqual((await lookImageInput(a,p.assets,read)).references,['full-upload (product)'])
  delete item.markPhoto
  assert.deepEqual((await lookImageInput(a,p.assets,read)).references,['canvas-preview (product)'])
  assert.equal(wearableReferencePhoto({url:'generated',markPhoto:{image:'unrelated'}}),'generated')
})

test('前一造型只有普通衣物时，后续造型仍有可保存的身份来源',()=>{
  const a=character('a','林 · 日常造型'),b=character('b','林 · 黑色羽绒服造型',['s2'])
  const item=product('jacket','黑色羽绒服')
  const p=project([a,b,item],['林站在桌边。','林身穿黑色羽绒服。'])
  assert.deepEqual(new Set(reconcileUploadedWearables(p)),new Set([a,b]))
  assert.deepEqual(a.look.wearableIds,[])
  assert.equal(a.look.order,1)
  assert.equal(b.look.order,2)
})

test('单纯同镜、手持、前景展示、否定、匿名他人和画外解说不构成角色穿戴',()=>{
  for(const shot of ['阿林拿起羽绒服展示。','阿林站在侧面，前景的羽绒服悬浮。','阿林没有穿上羽绒服。','阿林抚摸衣料，路人穿着羽绒服。','画面为产品展台。旁白：穿上羽绒服，就能走远。',{visual:'阿林站在天台。',dialogue:'她穿着羽绒服。',beats:[{sound:'旁白提到穿上羽绒服。'}]}]){
    const a=character('a','阿林'),item=product('jacket','黑色羽绒服',['s1'])
    const p=project([a,item],[shot])
    assert.deepEqual(reconcileUploadedWearables(p),[])
    assert.deepEqual(uploadedWearableAmbiguities(p),[])
  }
})

test('不同造型与不同实物原图按颜色和镜头区分，保留角色身份参考关系',()=>{
  const first=character('a','林 · 灰色衬衫造型'),second=character('b','林 · 黑色羽绒服造型',['s2'])
  const red=product('red','红色羽绒服'),black=product('black','黑色羽绒服'),shirt=product('shirt','灰色衬衫')
  const p=project([second,first,black,red,shirt],['林身着灰色衬衫。','林身穿黑色羽绒服。'])
  reconcileUploadedWearables(p)
  assert.deepEqual(first.look.wearableIds,[shirt.id])
  assert.deepEqual(second.look.wearableIds,[black.id])
  assert.equal(first.look.order,1)
  assert.equal(second.look.order,2)
  assert.deepEqual(red.shotIds,[])
})

test('同款归属欠明确时交给复核，已有的明确绑定可以解决归属',()=>{
  const a=character('a','甲'),b=character('b','乙'),item=product('watch','银色腕表')
  const p=project([a,b,item],['两人擦肩而过，一人戴着银色腕表。'])
  assert.deepEqual(reconcileUploadedWearables(p),[])
  assert.deepEqual(uploadedWearableAmbiguities(p),[{productId:item.id,shotId:'s1',characterIds:['a','b']}])
  assert.equal(bindUploadedWearable(p,b,item,['s1']),true)
  assert.deepEqual(uploadedWearableAmbiguities(p),[])
  assert.equal(bindUploadedWearable(p,b,item,['s1']),false)
})

test('造型仅给出品类时不擅自选择多件同类款式；排除色差、生成图和场景参考',()=>{
  const a=character('a','模特 · 羽绒服造型'),black=product('black','黑色羽绒服'),red=product('red','红色羽绒服')
  const p=project([a,black,red],['两件外套挂在展架上。'])
  assert.deepEqual(reconcileUploadedWearables(p),[])
  p.assets=[a,red,{...black,id:'generated',custom:false}]
  a.name='模特 · 黑色羽绒服造型'
  assert.deepEqual(reconcileUploadedWearables(p),[])
  p.assets=[a,black]
  p.briefPhotos.find(photo=>photo.assetId===black.id).kind='style'
  assert.deepEqual(reconcileUploadedWearables(p),[])
})
