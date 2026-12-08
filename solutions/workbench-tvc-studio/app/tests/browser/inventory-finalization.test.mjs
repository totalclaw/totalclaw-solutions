import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}
const origin='http://localhost:47834'
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/WMpP4sAAAAASUVORK5CYII='
let browser
test.before(async()=>{if(chromium)browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})})
test.after(async()=>{await browser?.close()})

for(const scenario of ['linked assets change','removing other saved media','removing the requested asset','removing a selected redraw','archiving a pending image']){
  test('existing inventory automatically continues when '+scenario,{skip:!chromium,timeout:30000},async t=>{
    const context=await browser.newContext({serviceWorkers:'block'})
    t.after(()=>context.close())
    context.setDefaultTimeout(5500)
    const selectedRemoved=scenario==='removing the requested asset'||scenario==='removing a selected redraw'
    const selectedId=selectedRemoved?'holder':'brief-ref-cup'
    let reviews=0
    const errors=[]
    await context.route('**/*',async route=>{
      const url=new URL(route.request().url()),path=url.pathname
      if(url.origin!==origin)return route.abort()
      if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
      if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
      if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
      if(path.startsWith('/api/')){
        const {action,input}=route.request().postDataJSON()
        if(action==='libtvAuth')return route.fulfill({json:{state:'connected'}})
        if(action==='libtvImageStatus'&&scenario==='archiving a pending image'&&input.taskId==='existing-job')return route.fulfill({json:{taskId:input.taskId,status:'submitted'}})
        if(action==='reviewAssets'){
          reviews++
          const assets=input.assets.filter(a=>a.id!=='holder').map(a=>a.id!=='actor'?a:
            {...a,name:'陈静',description:'深棕直发齐肩。',details:'米白衬衫，袖口挽起一折。',style:'柔和侧光。',referenceIds:['brief-ref-portrait']})
          return route.fulfill({json:{inventoryReviewed:true,assets}})
        }
        errors.push('unexpected action '+action)
        return route.fulfill({status:500,json:{error:errors.at(-1)}})
      }
      const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
      if(!type||!/^\/(?:media\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
      return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
    })
    const page=await context.newPage()
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(origin+'/seed')
    await page.evaluate(async({image,scenario})=>{
      const {fresh,signature,saveProject}=await import('/projects.mjs')
      const {saveWriterPreference}=await import('/writer-key.mjs')
      const actor={id:'actor',type:'character',name:'模特',description:'黑发。',details:'衬衫。',style:'摄影。',shotIds:['s1'],url:image,custom:true}
      const cup={id:'brief-ref-cup',type:'prop',name:'白瓷杯',description:'白色瓷杯。',details:'',style:'按照片。',shotIds:['s1'],url:image,custom:true}
      const holder={id:'holder',type:'prop',name:'托盘',description:'圆形托盘。',details:'',style:'写实。',shotIds:['s1'],url:scenario==='linked assets change'?'':image,
        propSubject:'手绘陶盘',referenceIds:['brief-ref-cup']}
      if(scenario==='archiving a pending image')holder.job={id:'existing-job',channel:'libtv',status:'submitted',checkedAt:Date.now()+120000}
      const p={...fresh(),id:'inventory-browser',stage:2,reachedStage:2,brief:'陈静拿起白瓷杯。',duration:5,
        selected:'story',shotsStory:'story',stories:[{id:'story',title:'瓷光'}],shots:[{id:'s1',title:'杯身',duration:5,visual:'陈静拿起白瓷杯。'}],
        assets:[actor,cup,holder],inventoryReviewed:false,lookInventoryVersion:1,featuredItemsReviewed:true,
        briefPhotos:[{id:'cup',number:1,kind:'product',name:cup.name,description:cup.description,url:image},
          {id:'portrait',number:2,kind:'character',name:'陈静',description:'直发齐肩。',url:image}]}
      p.storySignature=signature(p)
      await saveProject(p)
      await saveWriterPreference('offline-test-key',true)
      localStorage.setItem('frame-studio-active',p.id)
    },{image,scenario})
    await page.goto(origin+'/studio')
    const action=scenario==='removing a selected redraw'?'oneImage':'replace'
    await page.locator('[data-action="'+action+'"][data-value="'+selectedId+'"]').click()
    const modal=page.locator('#modal')
    if(!selectedRemoved){
      await modal.locator('#assetName').waitFor()
      assert.equal(await modal.locator('#assetName').inputValue(),'白瓷杯')
    }else{
      await page.waitForFunction(()=>!document.querySelector('#modal').open&&!document.querySelector('[data-action="replace"][data-value="holder"]'))
      assert.equal(await modal.locator('#assetName').count(),0)
    }
    const saved=await page.evaluate(async()=>{
      const {getProject}=await import('/projects.mjs')
      return getProject('inventory-browser')
    })
    assert.equal(reviews,1)
    assert.equal(saved.inventoryReviewed,true)
    assert.deepEqual(saved.assets.map(a=>a.id),['actor','brief-ref-cup'])
    assert.deepEqual(saved.assets.map(a=>a.url),[image,image])
    assert.equal(saved.assets[0].name,'陈静')
    assert.equal(saved.assets[0].details,'米白衬衫，袖口挽起一折。')
    assert.deepEqual(saved.assets[0].referenceIds,['brief-ref-portrait'])
    if(scenario==='linked assets change'){
      assert.equal(saved.inventoryArchive,undefined)
      await page.reload()
      await page.locator('[data-action="replace"][data-value="brief-ref-cup"]').click()
      await modal.locator('#assetName').waitFor()
      assert.equal(reviews,1)
    }else{
      assert.equal(saved.inventoryArchive.length,1)
      await page.reload()
      await page.locator('.inventory-archive summary').click()
      await page.locator('[data-action="previewArchivedAsset"]').click()
      assert.equal(await page.locator('dialog.image-viewer img').getAttribute('src'),image)
      await page.locator('dialog.image-viewer .iconbtn').click()
      await page.getByRole('button',{name:'还原素材'}).click()
      await page.locator('[data-action="editAsset"][data-value="holder"]').waitFor()
      await page.reload()
      await page.locator('[data-action="editAsset"][data-value="holder"]').waitFor()
      const restored=await page.evaluate(async()=> (await (await import('/projects.mjs')).getProject('inventory-browser')).assets.find(a=>a.id==='holder'))
      assert.equal(restored.url,image)
      assert.equal(restored.propSubject,'手绘陶盘')
      assert.deepEqual(restored.referenceIds,['brief-ref-cup'])
      if(scenario==='archiving a pending image')assert.equal(restored.job.id,'existing-job')
      assert.equal(await page.locator('.inventory-archive').count(),0)
      assert.equal(reviews,1)
    }
    assert.deepEqual(errors,[])
  })
}
