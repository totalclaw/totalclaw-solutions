import test from 'node:test'
import assert from 'node:assert/strict'
import {authorizedReplacementMarks,brandContext,checkAssetBrand,checkVisualBrand,withAssetBrand,withSceneBrand} from '../public/brand-marks.mjs'

const jacket={name:'黑色羽绒服',marks:['左胸白色“CALVIN KLEIN JEANS”标识']}
const photographed={brief:'用图1拍羽绒服广告',brandMarkSource:''}

test('an asset reproduces the mark of its own physical product while keeping overlay restrictions',()=>{
  const prompt=withAssetBrand('黑色无品牌的哑光羽绒服。左胸白色“CALVIN KLEIN JEANS”标识。不得叠加文字、水印、标签、UI元素。',photographed,[jacket])
  assert.match(prompt,/黑色哑光羽绒服/)
  assert.match(prompt,/左胸白色“CALVIN KLEIN JEANS”标识/)
  assert.match(prompt,/不得叠加文字、水印/)
  const back=withAssetBrand('背面无品牌标识。胸前无标识。',photographed,[jacket])
  assert.match(back,/背面无品牌标识/)
  assert.doesNotMatch(back,/胸前无标识/)
  assert.doesNotMatch(prompt,/无品牌|所有画面均不出现品牌名|参考图均不能新增/)
  checkAssetBrand('左胸白色品牌标识',photographed,[jacket])
  checkAssetBrand(jacket.marks[0],photographed,[jacket])
  checkAssetBrand('左胸白色 CALVIN KLEIN JEANS 标识',photographed,[jacket])
  const brandedName={...jacket,name:'Calvin Klein Jeans 黑色羽绒服'}
  checkAssetBrand('羽绒服左胸印有 CALVIN KLEIN JEANS 标识',photographed,[brandedName])
  for(const conflict of ['胸口印有北岸 Logo','正面印有“WRONG”字样','左胸为 ACME logo','正面印有“CALVIN KLEIN”字样','片尾出现品牌标识']){
    assert.throws(()=>checkAssetBrand(conflict,photographed,[jacket]),/品牌与印字/)
    assert.doesNotMatch(withAssetBrand(conflict,photographed,[jacket]),/北岸|WRONG|ACME|片尾出现品牌标识/)
  }
  assert.throws(()=>checkAssetBrand(jacket.marks[0],photographed,[]))
  checkAssetBrand(['无字样','没有明显 Logo','未见可辨认的品牌标识'],photographed,[])
  assert.doesNotMatch(withAssetBrand(jacket.marks[0],photographed,[]),/CALVIN KLEIN JEANS/)
  assert.doesNotMatch(withSceneBrand('白色摄影棚',photographed),/CALVIN KLEIN JEANS/)
  assert.throws(()=>checkVisualBrand('胸前的品牌标识',photographed))
  assert.deepEqual(brandContext(photographed),photographed)
})

test('explicit product lettering in the brief survives an old empty story-brand decision',()=>{
  const project={brief:'给羽绒服左胸印「NORTH / 01」，书包上印「WAY」',brandMarkSource:''}
  const prompt=withAssetBrand('胸口无品牌标识',project,[{name:'黑色羽绒服',marks:[]}])
  assert.match(prompt,/羽绒服左胸印「NORTH \/ 01」/)
  assert.doesNotMatch(prompt,/WAY|无品牌/)
  checkAssetBrand('左胸印「NORTH / 01」',project,[{name:'黑色羽绒服',marks:[]}])
  assert.throws(()=>checkAssetBrand('衣服正面印「WAY」',project,[jacket]))
  assert.doesNotMatch(withAssetBrand('架子',project,[]),/NORTH|WAY/)
  const named={brief:'羽绒服广告，品牌 CALVIN KLEIN JEANS',brandMarkSource:'CALVIN KLEIN JEANS'}
  assert.match(withAssetBrand('立领黑色羽绒服',named,[{...jacket,marks:[]}]),/CALVIN KLEIN JEANS/)
  for(const [name,brief,text] of [
    ['黑色T恤','黑色T恤，上面印上 HELLO WORLD','HELLO WORLD'],
    ['羽绒服','在羽绒服上印四个字：自在呼吸','自在呼吸'],
    ['羽绒服','羽绒服左胸印「Keep, moving!」','Keep, moving!']
  ]){
    const options={brief,brandMarkSource:''},subject=[{name,marks:[]}]
    assert.ok(withAssetBrand('正面',options,subject).includes(text))
    checkAssetBrand('左胸印「'+text+'」',options,subject)
  }
  assert.throws(()=>checkAssetBrand('左胸印四个字：自由飞翔',{brief:'羽绒服上印四个字：自在呼吸'},[{name:'羽绒服',marks:[]}]))
  assert.doesNotMatch(withAssetBrand('衣服',{brief:'单独做一个品牌大片',brandMarkSource:''},[{name:'羽绒服',marks:[]}]),/第一步明确指定/)
})

test('an explicit no-logo or end-only brief suppresses even a recognized product mark',()=>{
  for(const brief of ['请给羽绒服去标','羽绒服全片不要出现品牌标识','品牌 Logo 仅在片尾出现','No logos on the product']){
    const options={brief,brandMarkSource:''}
    const prompt=withAssetBrand(jacket.marks[0],options,[jacket])
    assert.doesNotMatch(prompt,/CALVIN KLEIN JEANS/,brief)
    assert.match(prompt,/所有画面均不出现品牌名/,brief)
    assert.throws(()=>checkAssetBrand(jacket.marks[0],options,[jacket]),undefined,brief)
  }
  const backgroundExcluded={brief:'羽绒服广告，背景不要出现品牌标识',brandMarkSource:''}
  assert.match(withAssetBrand('',backgroundExcluded,[jacket]),/CALVIN KLEIN JEANS/)
  assert.match(withAssetBrand('',{brief:'羽绒服广告，不要额外添加文字或水印'},[jacket]),/CALVIN KLEIN JEANS/)
})

test('lettering for one of two non-wearable products stays on its owner',()=>{
  const project={brief:'拍香水瓶与台灯，香水瓶瓶身印「MORI」',brandMarkSource:'',productNames:['香水瓶','台灯']}
  const lamp={name:'金属台灯',marks:[]}
  assert.doesNotMatch(withAssetBrand('台灯',project,[lamp]),/MORI/)
  assert.throws(()=>checkAssetBrand('台灯印「MORI」字样',project,[lamp]))
  assert.match(withAssetBrand('香水瓶',project,[{name:'琥珀香水瓶',marks:[]}]),/瓶身印「MORI」/)
  const indirect={...project,brief:'拍香水瓶和台灯。香水瓶是深色的，上面印上 HELLO WORLD'}
  assert.doesNotMatch(withAssetBrand('台灯',indirect,[lamp]),/HELLO WORLD/)
  assert.match(withAssetBrand('香水瓶',indirect,[{name:'琥珀香水瓶',marks:[]}]),/HELLO WORLD/)
})

test('a replacement uses the current marking position without inheriting missing or newly invented words',()=>{
  const matching='袖口黑色“CALVIN KLEIN JEANS”字标'
  const other='胸前“JEANS”字标'
  assert.deepEqual(authorizedReplacementMarks(photographed,jacket.name,[matching,other],jacket.marks),[matching])
  assert.deepEqual(authorizedReplacementMarks(photographed,jacket.name,[],jacket.marks),[])
  assert.deepEqual(authorizedReplacementMarks({brief:'羽绒服去标'},jacket.name,[matching],jacket.marks),[])
})
