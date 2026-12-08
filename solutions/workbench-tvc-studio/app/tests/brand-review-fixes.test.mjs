import test from 'node:test'
import assert from 'node:assert/strict'
import {checkAssetBrand, checkVisualBrand, markLiterals, processShotMarkText} from '../public/brand-marks.mjs'
import {checkShotBrand} from '../public/shot-brand.mjs'

const brief={brief:'拍耳机广告',brandMarkSource:''}
const earphones={name:'真无线耳机',observed:['盒盖正面深灰色“vivo”字标'],instructions:[]}
const shot={...brief,productMarks:[earphones]}
const original="快推至盒盖正面深灰色'vivo'字标"

function reviewFix(check,original){
  let fix
  assert.throws(()=>check(original),error=>{
    fix=error.reviewFix
    assert.equal(fix.from,original)
    assert.notEqual(fix.to,original)
    assert.ok(error.message.includes(fix.to))
    return true
  })
  check(fix.to)
  return fix.to
}

test('script quote choices leave photographed lettering intact in asset, shot and rendering checks',()=>{
  for(const [a,b] of [["'","'"],['‘','’'],['"','"'],['“','”'],['「','」'],['『','』'],['','']]){
    const text='快推至盒盖正面深灰色'+a+'vivo'+b+'字标'
    checkAssetBrand(text,brief,[{name:earphones.name,marks:earphones.observed}])
    checkShotBrand(text,shot)
    assert.equal(processShotMarkText(text,shot),text)
    checkShotBrand(earphones.observed[0],{...brief,productMarks:[{...earphones,observed:[text]}]})
  }
  for(const name of ["L'Oréal","O’Neill","Keep, moving!"]){
    const fact='瓶身印有「'+name+'」字样'
    const context={...brief,productMarks:[{name:'香水',observed:[fact],instructions:[]}]}
    for(const [a,b] of [["'","'"],['‘','’']]){
      const draft='瓶身印有'+a+name+b+'字样'
      assert.deepEqual(markLiterals(draft),[name])
      checkShotBrand(draft,context)
    }
  }
})

test('inscription reviews return an exact replacement that passes the same review',()=>{
  const check=text=>checkShotBrand(text,shot)
  assert.equal(reviewFix(check,original.replace('vivo','VIVO')),original)
  assert.equal(reviewFix(check,original.replace('深灰色','红色')),original)
  const checkAsset=text=>checkAssetBrand(text,brief,[{name:earphones.name,marks:earphones.observed}])
  assert.equal(reviewFix(checkAsset,original.replace('vivo','vivoX')),original)
  assert.equal(reviewFix(checkAsset,original.replace('深灰色','红色')),original)
  const optical={...brief,productMarks:[{name:'香水',observed:["瓶身印有“L'Oréal”字标"],instructions:[]}]}
  assert.equal(reviewFix(text=>checkShotBrand(text,optical),"瓶身印有‘LOréal’字标"),"瓶身印有‘L'Oréal’字标")
})

test('a correction never borrows a hidden marking, another product or a bare brand in the brief',()=>{
  const watch={name:'腕表',observed:['表盘银色“NOON”字标'],instructions:[]}
  const hidden={...earphones,observed:[],suppressed:earphones.observed}
  const ambiguous={brief:'拍 vivo 耳机和另一件商品',brandMarkSource:'vivo',requireProductBinding:true,productMarks:[]}
  for(const [ctx,draft] of [
    [{...brief,productMarks:[hidden]},original],
    [{...brief,productMarks:[watch,earphones]},"腕表表盘印有'vivo'字标"],
    [shot,"瓶盖印有'vivo'字标"],
    [ambiguous,original]
  ]){
    const replacement=reviewFix(text=>checkShotBrand(text,ctx),draft)
    assert.doesNotMatch(replacement,/vivo|NOON/u)
  }
  assert.match(reviewFix(text=>checkShotBrand(text,ambiguous),original),/^快推至盒盖正面/u)
  assert.throws(()=>checkShotBrand(original,ambiguous),{code:'UNBOUND_PRODUCT_MARK'})
  assert.equal(reviewFix(text=>checkVisualBrand(text,brief),'片尾展示品牌标识'),'画面定格于主体本身')
  assert.equal(reviewFix(text=>checkVisualBrand(text,brief),'品牌标识：VIVO'),'呈现主体的造型与材质')
})

test('repeated lettering on two surfaces keeps the ink of each surface and never transfers to an unmarked item',()=>{
  const perfume={name:'香水瓶',observed:['瓶盖金色“KM”字标','瓶身白色“KM”字标'],instructions:[]}
  const inkError='瓶盖白色“KM”字标'
  const products=[{name:perfume.name,marks:perfume.observed},{name:'台灯',marks:[]}]
  const checkAsset=text=>checkAssetBrand(text,brief,products)
  const checkShot=text=>checkShotBrand(text,{...brief,productMarks:[perfume]})
  for(const check of [checkAsset,checkShot]){
    assert.equal(reviewFix(check,inkError),'瓶盖金色“KM”字标')
    check('瓶身白色“KM”字标')
  }
  assert.doesNotMatch(reviewFix(checkAsset,'台灯的灯座印有“KM”字标'),/KM/u)
})
