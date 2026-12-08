import assert from 'node:assert/strict'
import test from 'node:test'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}
const origin='http://localhost:47834'
const brand='CALVIN KLEIN JEANS'
let browser
test.before(async()=>{if(chromium)browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})})
test.after(async()=>{await browser?.close()})

async function studio(t,{derived=false,replacement}={}){
  const context=await browser.newContext({serviceWorkers:'block'})
  t.after(()=>context.close())
  context.setDefaultTimeout(6000)
  const errors=[],calls=[],submits=[]
  await context.route('**/*',async route=>{
    const {origin:host,pathname:path}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
    if(path.startsWith('/api/')){
      const {action,input,requestId}=route.request().postDataJSON()
      calls.push(action)
      if(action==='libtvAuth')return route.fulfill({json:{state:'connected'}})
      if(action==='identifyAssetPhoto'&&replacement)return route.fulfill({json:replacement})
      if(action==='libtvImageSubmit'){
        submits.push(input)
        return route.fulfill({json:{status:'submitted',taskId:requestId}})
      }
      if(action==='libtvImageStatus')return route.fulfill({json:{status:'running',taskId:input.taskId}})
      errors.push('unexpected action '+action)
      return route.fulfill({status:500,json:{error:errors.at(-1)}})
    }
    const mime={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
    if(!mime||!/^\/(?:media\/)?[a-z0-9-]+\.[a-z]+$/.test(path))return route.abort()
    return route.fulfill({contentType:mime,body:await readFile(new URL('../../public'+path,import.meta.url))})
  })
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(origin+'/seed')
  const images=await page.evaluate(async({brand,derived,wearer})=>{
    const {fresh,saveProject,signature}=await import('/projects.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const photo=(bg,ink)=>{
      const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96
      const draw=canvas.getContext('2d')
      draw.fillStyle=bg;draw.fillRect(0,0,96,96)
      draw.fillStyle=ink;draw.fillRect(23,17,50,69)
      return canvas.toDataURL()
    }
    // Non-white backdrop keeps the full replacement frame when the renderer trims white margins.
    const source=photo('white','#191919'),sheet=derived?photo('#aaaaaa','#191919'):source,replacement=photo('#dcdcdc','#888888')
    const observed={markRegionVersion:2,markRegions:[{kind:'logo',label:'左胸白色「'+brand+'」字标',box:[.55,.36,.73,.4]}]}
    const asset={id:'brief-ref-coat',name:'黑色连帽羽绒服',type:'prop',description:'黑色短款连帽羽绒服。',
      details:'横向绗缝，胸前可见白色标识，袖口包边。',style:'柔和侧光。',shotIds:['s1'],custom:!derived,url:sheet,
      ...(derived?{imageRevision:'generated-sheet',lastImageRequest:{id:'generated-sheet'}}:{markPhoto:{image:source,...observed},descriptionSource:'photo'})}
    const shot={id:'s1',title:'白墙与挂衣杆',duration:5,visual:'羽绒服悬挂在长廊中，近处有一只玻璃杯。'}
    const p={...fresh(),id:'prop-mark-editor',stage:2,reachedStage:2,brief:'拍摄一件黑色羽绒服的产品广告。',duration:5,
      selected:'story',shotsStory:'story',stories:[{id:'story',title:'悬挂的轮廓'}],shots:[shot],inventoryReviewed:true,lookInventoryVersion:2,featuredItemsReviewed:true,
      assets:[asset,{type:'scene',id:'gallery',name:'白墙长廊',description:'石柱长廊。',details:'前景是深色地砖，石柱排列至尽头。',style:'自然天光。',shotIds:['s1'],url:photo('#fafafa','#ddd')},
        {type:'character',id:'model',name:'陈静',description:'黑色短发。',details:'米白色衬衫和深灰色直筒裤。',style:'棚拍。',shotIds:[],url:photo('#fff','#bd8')},
        {type:'prop',id:'cup',name:'玻璃杯',description:'透明玻璃杯。',details:'透明玻璃，直壁平底。',style:'静物摄影。',shotIds:['s1'],url:photo('white','#cff')}],
      briefPhotos:[{id:'coat',number:1,kind:'product',name:asset.name,description:asset.description,url:source,...(derived?observed:{})}]}
    if(wearer){
      const {lookSignature}=await import('/character-looks.mjs')
      const model=p.assets.find(a=>a.id==='model')
      model.shotIds=['s1']
      model.details='上装：黑色连帽羽绒服，左胸白色「'+brand+'」字标。下装：深灰色直筒裤。'
      model.look={order:1,identity:'陈静',state:'黑色连帽羽绒服',wearableIds:[asset.id]}
      model.lookMatch={approved:true,signature:lookSignature(model,p.assets)}
      p.shots[0].visual='陈静穿着黑色连帽羽绒服站在白墙长廊。'
      Object.assign(p.briefPhotos[0],observed,{description:asset.description+'左胸白色「'+brand+'」字标。'})
    }
    p.storySignature=signature(p)
    await saveProject(p)
    await saveWriterPreference('local-test-key',true)
    localStorage.setItem('frame-studio-active',p.id)
    return {source,sheet,replacement}
  },{brand,derived,wearer:!!replacement})
  const open=async(id,action='editAsset')=>{
    await page.locator('[data-action="'+action+'"][data-value="'+id+'"]').click()
    await page.locator('#assetDetails').waitFor()
    return page.locator('#assetDetails').inputValue()
  }
  const asset=()=>page.evaluate(async()=> (await (await import('/projects.mjs')).getProject('prop-mark-editor')).assets[0])
  await page.goto(origin+'/studio')
  return {page,open,asset,images,calls,errors,submits}
}

function assertCoat(details){
  assert.equal(details.split(brand).length-1,1,'the product inscription should appear exactly once in features')
  for(const detail of ['左胸','白色','横向绗缝','袖口包边'])assert.ok(details.includes(detail),detail)
}

test('asset editor fills the old prop inscription from its own scan and keeps other asset fields separate',{skip:!chromium},async t=>{
  const {page,open,asset,images,calls,errors}=await studio(t)
  for(const [id,label,description] of [['gallery','前景、背景与氛围','前景是深色地砖，石柱排列至尽头。'],
    ['model','服装','米白色衬衫和深灰色直筒裤。'],['cup','特征','透明玻璃，直壁平底。']]){
    assert.equal(await open(id),description)
    assert.equal(await page.locator('label[for="assetDetails"]').innerText(),label)
    await page.locator('#modal [data-action="close"]').first().click()
  }
  const beforeEdit=await asset()
  assertCoat(await open('brief-ref-coat'))
  await page.locator('#assetDetails').fill('临时修改，取消后应丢弃。')
  await page.locator('#modal [data-action="close"]').first().click()
  assert.equal((await asset()).details,beforeEdit.details)
  assert.equal((await asset()).url,images.sheet)
  assertCoat(await open('brief-ref-coat'))
  await page.locator('[data-action="saveAsset"]').click()
  await page.locator('#assetDetails').waitFor({state:'hidden'})
  await page.reload()
  const reopened=await open('brief-ref-coat')
  assertCoat(reopened)
  await page.locator('#assetDetails').fill(reopened+' 袖口内衬为深灰色。')
  await page.locator('[data-action="saveAsset"]').click()
  await page.locator('#assetDetails').waitFor({state:'hidden'})
  assertCoat(await open('brief-ref-coat'))
  assert.match(await page.locator('#assetDetails').inputValue(),/袖口内衬为深灰色/u)
  assert.equal((await asset()).url,images.sheet)
  assert.equal((await asset()).markPhoto.image,images.source)
  assert.equal((await asset()).markPhoto.markRegionVersion,2,'displaying old lettering must not certify old crop coordinates')
  assert.deepEqual(calls.filter(action=>action!=='libtvAuth'),[])
  assert.deepEqual(errors,[])
})

test('saving enriched features on a generated product sheet preserves the existing render',{skip:!chromium},async t=>{
  const {page,open,asset,images,errors}=await studio(t,{derived:true})
  assertCoat(await open('brief-ref-coat'))
  await page.locator('[data-action="saveAsset"]').click()
  await page.locator('#assetDetails').waitFor({state:'hidden'})
  assert.equal((await asset()).url,images.sheet)
  assert.equal((await asset()).imageRevision,'generated-sheet')
  await page.reload()
  assertCoat(await open('brief-ref-coat'))
  assert.deepEqual(errors,[])
})

const jacket={name:'灰色夹克',description:'灰色立领，银色前拉链。',details:'左袖口压印字标。',style:'柔和侧光。',
  markRegions:[{kind:'text',label:'左袖口银色「NOVA」字标',box:[.12,.66,.24,.7]},
    {kind:'text',label:'右胸黑色「AERO 27」织标',box:[.32,.35,.44,.41]}]}
const dress={name:'米白色吊带裙',description:'米白色细肩带连衣裙。',details:'腰部斜褶，不对称裙摆。',style:'柔和侧光。',
  visibleMarks:[],markRegions:[]}
function assertReplacement(text,replacement){
  assert.ok(!text.includes(brand),'previous garment inscription leaked into the replacement')
  if(replacement===jacket){
    assert.match(text,/左袖口[^。；;\n]{0,30}NOVA/u)
    assert.match(text,/右胸[^。；;\n]{0,30}AERO 27/u)
  }else{
    assert.match(text,/腰部斜褶/u)
    assert.match(text,/不对称裙摆/u)
  }
}
for(const replacement of [jacket,dress]){
test('replacing a bound garment links the new original and its current markings into the requested character redraw: '+replacement.name,{skip:!chromium},async t=>{
  const {page,open,asset,images,calls,errors,submits}=await studio(t,{replacement})
  await open('brief-ref-coat','replace')
  await page.locator('#uploadImage').setInputFiles({name:'new-coat.png',mimeType:'image/png',buffer:Buffer.from(images.replacement.split(',')[1],'base64')})
  await page.waitForFunction(name=>document.querySelector('#assetName')?.value===name,replacement.name)
  assertReplacement(await page.locator('#assetDetails').inputValue(),replacement)
  await page.locator('[data-action="saveAsset"]').click()
  await page.locator('#assetDetails').waitFor({state:'hidden'})
  await page.reload()
  const details=await open('brief-ref-coat')
  assertReplacement(details,replacement)
  if(replacement===jacket){
    assert.equal(details.split('NOVA').length-1,1)
    assert.equal(details.split('AERO 27').length-1,1)
  }
  assert.notEqual((await asset()).url,images.sheet)
  assert.equal(calls.filter(action=>action==='identifyAssetPhoto').length,1)
  await page.locator('#modal [data-action="close"]').first().click()
  assert.equal(submits.length,0,'saving the replacement must wait for a user-initiated redraw')
  await Promise.all([
    page.waitForResponse(response=>response.request().method()==='POST'&&response.request().postDataJSON()?.action==='libtvImageSubmit'),
    page.locator('[data-action="oneImage"][data-value="model"]').click(),
  ])
  assert.equal(submits.length,1)
  const [input]=submits
  assert.equal(input.mode,'characterLook')
  assert.equal(input.assetType,'character')
  assert.equal(input.references.length,2)
  assert.equal(input.references[1],images.replacement,'the linked garment must be the newly uploaded photograph')
  assert.ok(!input.references.includes(images.source),'the first-step garment photo must not be reused')
  assert.match(input.prompt,new RegExp('图\\s*2[^。\\n]{0,35}'+replacement.name,'u'))
  assertReplacement(input.prompt,replacement)
  if(replacement===jacket)assert.doesNotMatch(input.prompt,/所有画面均不出现品牌名|服饰、商品、包装、招牌与屏幕采用无品牌的外观/u)
  assert.deepEqual(errors,[])
})
}
