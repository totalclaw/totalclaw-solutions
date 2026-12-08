import test from 'node:test'
import assert from 'node:assert/strict'
import {checkShotBrand,shotBrandBody,shotBrandContext,withShotBrand,withStillBrand} from '../public/shot-brand.mjs'

const lettering='左胸白色“CALVIN KLEIN JEANS”字标'
const coat={id:'brief-ref-coat',type:'prop',name:'黑色羽绒服',url:'original.png'}
const model={id:'actor',type:'character',name:'模特',look:{wearableIds:[coat.id]}}
const watch={id:'brief-ref-watch',type:'prop',name:'银色手表',url:'watch.jpg'}
const project={brief:'拍图1的羽绒服与图2的手表',brandMarkSource:'',assets:[coat,model,watch],briefPhotos:[
  {id:'coat',name:coat.name,kind:'product',url:coat.url,description:lettering},
  {id:'watch',name:watch.name,kind:'product',url:watch.url,description:'表盘内侧银色“NOON”印字'}]}
const front={duration:2,visual:'正面拍模特，左胸细节可见。',framing:'胸前近景'}
const back={duration:2,visual:'只见羽绒服背面绗缝。',framing:'背面近景'}

test('negative lists describe a clean frame without erasing visible product lettering or licensing new marks',()=>{
  const visible=shotBrandContext(project,front,[model],true)
  const excluded=shotBrandContext(project,back,[model],true)
  const plain=shotBrandContext({...project,brief:'不露标的羽绒服广告'},front,[model],true)
  const visual='9:16画幅，黑色羽绒服的绗缝起伏分明。'
  for(const deny of ['画面不出现任何品牌名、标志或文字','品牌名称、Logo及字标均不出现',
    '画面中未见清晰可辨的品牌标识或文字','画面无可读文字或品牌 Logo','没有可辨识的品牌Logo或文字',
    '画面看不到任何品牌、Logo或其他文字']){
    for(const ctx of [excluded,plain,{brief:'无字的空景',brandMarkSource:'',productMarks:[]}]){
      checkShotBrand(visual+deny+'。',ctx)
      assert.equal(withStillBrand(visual+deny+'。',ctx),visual+deny+'。')
    }
    checkShotBrand(visual+deny+'。',visible)
    const rendered=withStillBrand(visual+deny+'。',visible)
    assert.ok(rendered.startsWith(visual)&&rendered.includes(lettering))
    assert.doesNotMatch(rendered,/画面名、|^名、|不出现任何品牌|均不出现|看不到任何品牌/u)
    assert.equal(withStillBrand(rendered,visible),rendered)
  }
  for(const scoped of ['不得叠加文字、水印、标签、UI元素','背景墙面无任何标志或文字','无额外品牌标识']){
    checkShotBrand(scoped,visible)
    assert.ok(withStillBrand(scoped,visible).includes(scoped))
  }
  for(const invalid of ['无任何品牌标识但左胸印有「FAKE」字标','画面无字幕或水印但左胸印有「FAKE」Logo',
    '不出现其他水印，但右胸印有“CALVIN KLEIN JEANS”字标']){
    assert.throws(()=>checkShotBrand(invalid,visible),/修正标识/)
  }
  const slogan='瓶身印有「没有品牌名」字样'
  const printed={...visible,productMarks:[{name:'香水',observed:[slogan],instructions:[]}]}
  checkShotBrand(slogan,printed)
  assert.equal(withStillBrand(slogan,printed),slogan)
  assert.throws(()=>checkShotBrand(slogan,plain),/修正标识/)
})

test('a physical inscription follows its own surface, wearer and approved framing',()=>{
  for(const opening of [
    {assetId:model.id,crop:'主体局部',part:'右胸',view:'正面'},
    {assetId:model.id,crop:'完整主体',part:'整体',view:'背面'},
    {assetId:model.id,visual:'围巾垂在身前，左胸被围巾遮住。',view:'正面'},
    {assetId:model.id,visual:'只取袖口特写，左胸位于画框外。',view:'正面'},
    {assetId:watch.id,crop:'微距细节',part:'表盘',view:'正面'}
  ]){
    const ctx=shotBrandContext(project,{review:{coverage:{opening}}},[model,watch],true)
    assert.deepEqual(ctx.productMarks.find(r=>r.assetId===coat.id).suppressed,[lettering])
    const rendered=withStillBrand('实际可见处有织纹。'+lettering+'。',ctx)
    assert.doesNotMatch(rendered,/CALVIN KLEIN JEANS/)
    if(opening.assetId===watch.id)assert.match(rendered,/银色“NOON”印字/)
  }
  const ctx=shotBrandContext(project,{...front},[model],true)
  assert.match(withStillBrand('正面胸口露出黑色绗缝。',ctx),/左胸白色“CALVIN KLEIN JEANS”字标/)
  assert.doesNotMatch(withStillBrand('正面胸口露出黑色绗缝。',ctx),/NOON/)
  for(const bad of ['右胸白色“CALVIN KLEIN JEANS”字标','左胸红色“CALVIN KLEIN JEANS”字标','左胸白色“NOON”字标']){
    assert.throws(()=>checkShotBrand(bad,ctx))
    assert.ok(!withStillBrand(bad,ctx).includes(bad))
  }
  const scene={id:'set',type:'scene',name:'白棚'}
  assert.doesNotMatch(withShotBrand('上一镜：'+lettering+'清晰。',shotBrandContext(project,{},[scene])),/CALVIN KLEIN JEANS/)
  const offscreen=shotBrandContext(project,{...front,review:{offscreenProductIds:[coat.id]}},[model])
  assert.deepEqual(offscreen.productMarks[0].suppressed,[lettering])
  assert.doesNotMatch(withShotBrand(lettering,offscreen),/CALVIN KLEIN JEANS/)
  const closeup=shotBrandContext(project,{cuts:[{...front,visual:'只见羽绒服左胸。',framing:'特写'},back]},[model,watch],true)
  assert.doesNotMatch(withStillBrand('羽绒服胸前绗缝。',closeup),/NOON/)
})

test('hard cuts retain the inscription only during the front view in either order',()=>{
  for(const cuts of [[back,front],[front,back]]){
    const ctx=shotBrandContext(project,{cuts},[model])
    const timeline='0–2 秒\n画面：'+lettering+'。\n\n2–4 秒\n画面：'+lettering+'。'
    assert.throws(()=>checkShotBrand(timeline,ctx))
    const clean=shotBrandBody(timeline,ctx)
    const [first,second]=clean.split('2–4 秒')
    assert.equal(first.includes(lettering),cuts[0]===front)
    assert.equal(second.includes(lettering),cuts[1]===front)
    checkShotBrand(clean,ctx)
    const submitted=withShotBrand(timeline,ctx)
    assert.equal(withShotBrand(submitted,ctx),submitted)
    assert.doesNotMatch(submitted,/NOON/)
  }
})

test('a sole stamp stays on the sole, and cannot be assigned to a second unmarked item',()=>{
  const stamp='鞋底印有“SPARK”字样'
  const shoe={id:'brief-ref-shoe',type:'prop',name:'跑鞋',url:'shoe.jpg'}
  const item={id:'bracelet',type:'prop',name:'银手环'}
  const project={brief:'运动用品广告',brandMarkSource:'',assets:[shoe,item],briefPhotos:[
    {id:'shoe',name:shoe.name,kind:'product',url:shoe.url,description:stamp}]}
  const upper=shotBrandContext(project,{opening:{assetId:shoe.id,crop:'微距细节',part:'鞋面',view:'俯视'}},[shoe],true)
  assert.doesNotMatch(withStillBrand('鞋面网眼织纹。',upper),/SPARK/)
  const whole=shotBrandContext(project,{visual:'银手环与翻转后露出鞋底的跑鞋同框。'},[shoe,item])
  assert.throws(()=>checkShotBrand('银手环表面印有“SPARK”字样。',whole))
  const prompt=withShotBrand('银手环表面印有“SPARK”字样。',whole)
  assert.doesNotMatch(prompt,/银手环表面印有/)
  assert.ok(prompt.includes(stamp))
})
