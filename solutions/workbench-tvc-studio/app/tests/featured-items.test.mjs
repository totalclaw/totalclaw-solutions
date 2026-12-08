import test from 'node:test'
import assert from 'node:assert/strict'
import {featuredItemContext,featuredWearableStatus,mentionsWearableItem,wearableItemKind} from '../public/featured-items.mjs'
import {saveBriefProductNames} from '../public/brief-product.mjs'

test('wearable themes come from the first-step product brief, not a person’s costume',()=>{
  const brief='卖裙子，模特戴表，穿白色运动鞋走向舞台。'
  const options={brief,story:{summary:'突出银色腕表。'},shots:[{visual:'黑色书包特写。'}]}
  assert.deepEqual(featuredItemContext(options).themes,['裙子'])
  assert.equal(featuredWearableStatus('绸缎连衣裙',options),'featured')
  for(const name of ['银色腕表','黑色双肩包','白色跑鞋'])assert.equal(featuredWearableStatus(name,options),'incidental')
  assert.equal(featuredWearableStatus('梳妆台',options),'unknown')
  assert.equal(featuredWearableStatus('银色腕表',{shots:options.shots}),'unknown')
})

test('coordinated products, focus and exclusions are read in their own clauses',()=>{
  for(const brief of ['主推裙子、皮带和腕表。','连衣裙、腰带与手表广告，耳环仅作搭配。']){
    assert.deepEqual(featuredItemContext({brief}).themes,['裙子','腰带','手表'])
  }
  assert.deepEqual(featuredItemContext({brief:'不要腰带和手表，主推双肩包，耳环仅作点缀。'}).themes,['背包'])
  assert.deepEqual(featuredItemContext({brief:'一支口红广告，模特穿连衣裙戴手表。'}).themes,[])
  assert.deepEqual(featuredItemContext({brief:'蓝色连衣裙，强运镜，20秒。'}).themes,['裙子'])
  assert.deepEqual(featuredItemContext({brief:'穿着裙子的模特主推银色腕表。'}).themes,['手表'])
  assert.deepEqual(featuredItemContext({brief:'以腰带为点缀，以手表为主。'}).themes,['手表'])
  assert.deepEqual(featuredItemContext({brief:'不要拍手表或腰带广告。'}).themes,[])
  assert.deepEqual(featuredItemContext({brief:'裙子，另一件主打是手表。'}).themes,['裙子','手表'])
  assert.equal(featuredWearableStatus('米色风衣',{brief:'女士皮衣广告，配角穿风衣。'}),'incidental')
  assert.deepEqual(featuredItemContext({brief:'Promote a dress and a belt, model wearing a watch.'}).themes,['裙子','腰带'])
})

test('confirmed product photos carry their edited names while other reference purposes do not establish products',()=>{
  const refs=[
    {kind:'product',name:'金属腕表',description:'表旁有一根棕色腰带，模特穿裙子。'},
    {kind:'style',name:'蓝色长裙与银色耳环',description:'造型参考'},
    {kind:'scene',name:'皮带与手袋陈列柜'},
    {kind:'character',name:'背书包的女生'},
  ]
  const context=featuredItemContext({brief:'给图1拍商业广告。',briefReferences:refs})
  assert.deepEqual(context.themes,['金属腕表'])
  assert.equal(featuredWearableStatus('银色手表',context),'featured')
  for(const name of ['腰带','裙子','银色耳环','双肩包','手提包'])assert.equal(featuredWearableStatus(name,context),'incidental')
  assert.deepEqual(featuredItemContext({briefPhotos:refs}).themes,['金属腕表'])
  assert.deepEqual(featuredItemContext({product:{name:'腰带',description:'皮革。'}}).themes,['腰带'])
  assert.deepEqual(featuredItemContext({brief:'广告',briefReferences:[{kind:'product',name:'香水',description:'旁边是书包。'}]}).themes,['香水'])
})

test('reopened projects use the same named products as the writer without adding their old recognition labels as extra props',()=>{
  const original={kind:'product',name:'玻璃香水瓶',description:'透明瓶身和黑色瓶盖。'}
  const project={brief:'图1是晨雾，图2是秋露。',briefPhotos:[{...original,id:'a',number:1},{...original,id:'b',number:2}]}
  saveBriefProductNames(project,{'brief-ref-a':'晨雾','brief-ref-b':'秋露'})
  assert.deepEqual(featuredItemContext(structuredClone(project)).themes,['晨雾','秋露'])
  assert.deepEqual(project.briefPhotos.map(p=>p.name),['玻璃香水瓶','玻璃香水瓶'])
})

test('product predicates, a demonstrated item and a whole excluded list work without semantic metadata',()=>{
  assert.deepEqual(featuredItemContext({brief:'拍个短片，产品是腰带'}).themes,['腰带'])
  assert.deepEqual(featuredItemContext({brief:'给模特穿上一条红裙，拍一条展示它的广告'}).themes,['裙子'])
  assert.deepEqual(featuredItemContext({brief:'裙子、腰带和手表都不需要建图'}).themes,[])
  const jewelryAd={brief:'这是一条首饰广告，模特佩戴项链。耳环只作点缀。',featuredSources:['首饰']}
  assert.deepEqual(featuredItemContext(jewelryAd).themes,['项链'])
  assert.equal(featuredWearableStatus('银色耳环',jewelryAd),'incidental')
  assert.equal(mentionsWearableItem('金色项链','首饰'),true)
})

test('semantic product names must be exact quotes from a permitted occurrence in the user brief',()=>{
  const brief='给模特穿上一条红裙，拍一条展示它的广告。手表和腰带都只是人物的造型点缀，别把图2当商品。'
  const options={brief,featuredSources:['红裙','手表','腰带','银色耳钉','红色连衣裙']}
  assert.deepEqual(featuredItemContext(options).themes,['红裙'])
  assert.deepEqual(featuredItemContext(options).sources,['红裙'])
  assert.deepEqual(featuredItemContext({brief:'裙子、腰带和手表都不需要建图',featuredSources:['裙子','腰带','手表']}).themes,[])
  assert.deepEqual(featuredItemContext({brief:'不要裙子，产品是腰带。',featuredSources:['不要裙子','腰带']}).themes,['腰带'])
  assert.deepEqual(featuredItemContext({brief:'广告主推乌龙茶，模特戴着手表。',featuredSources:['乌龙茶','手表']}).themes,['乌龙茶'])
  assert.deepEqual(featuredItemContext({brief:'裙子广告',featuredSources:['连衣裙','手袋']}).themes,['裙子'])
  const older={brief:'模特拿起乌龙茶。',featuredSources:['乌龙茶'],featuredSourceBrief:'乌龙茶广告'}
  assert.deepEqual(featuredItemContext(older).themes,[])
  assert.deepEqual(featuredItemContext({...older,featuredSourceBrief:older.brief}).themes,['乌龙茶'])
})

test('a quoted hero outranks inferred wardrobe cues while explicitly co-promoted products survive',()=>{
  for(const brief of ['口红广告里模特戴着手表','镜头先掠过裙摆再落到口红','口红广告里有一块手表','从丝绸长裙的褶皱转场到口红','先摆好手表，再特写商品口红']){
    assert.deepEqual(featuredItemContext({brief,featuredSources:['口红']}).themes,['口红'])
  }
  assert.deepEqual(featuredItemContext({brief:'腰带与口红一起主推',featuredSources:['口红']}).themes,['腰带','口红'])
  assert.deepEqual(featuredItemContext({brief:'镜头先掠过裙摆再落到口红'}).themes,[])
  assert.deepEqual(featuredItemContext({brief:'女士长裙，强运镜'}).themes,['裙子'])
})

test('visual matching distinguishes a wearable from packaging, an offscreen item or a different product',()=>{
  assert.equal(wearableItemKind('装饰用手表展示架'),'')
  assert.equal(wearableItemKind('皮衣金属标识铭牌'),'')
  assert.equal(mentionsWearableItem('她背着双肩包，手腕上是一块腕表。','背包'),true)
  assert.equal(mentionsWearableItem('她背着双肩包，手腕上是一块腕表。','手表'),true)
  assert.equal(mentionsWearableItem('她身穿长裙，手表不出镜。','手表'),false)
  assert.equal(mentionsWearableItem('她的腕部入画，远处是时刻表。','手表'),false)
})
