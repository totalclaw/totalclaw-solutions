import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

async function serveStudioFile(route,path){
  if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
  if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
  if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
  const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
  if(!type||!/^\/(?:media\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
  return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
}

test('outfit review retains edits across failed writing and rendering, retries and replaces only the character',{skip:!chromium,timeout:65000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(6500)
  const origin='http://localhost:47834'
  const feedback='去掉人物旁边的耳机和耳机盒，去掉腰上的耳机，其余不变'
  const instruction='清除角色旁单独陈列的耳机与充电盒，正视图腰部恢复自然衣料。保留耳朵上佩戴的耳机。'
  const firstRewrite=Promise.withResolvers(),finishFirst=Promise.withResolvers()
  const rewrites=[],submits=[],errors=[]
  const renderingFailure='测试图片生成失败'
  let photos
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname
    if(url.origin!==origin)return route.abort()
    if(path.startsWith('/api/')){
      const {action,input,requestId}=route.request().postDataJSON()
      if(action==='libtvAuth')return route.fulfill({json:{state:'connected'}})
      if(action==='reviseLookPrompt'){
        const attempt=rewrites.push(input)
        if(attempt===1){
          firstRewrite.resolve()
          await finishFirst.promise
        }
        if(attempt===2)return route.fulfill({status:502,json:{error:'测试修订服务暂时不可用'}})
        return route.fulfill({json:{instruction}})
      }
      if(action==='libtvImageSubmit'){
        const attempt=submits.push({input,requestId})
        return route.fulfill({json:{status:attempt===1?'submitted':'done',taskId:requestId}})
      }
      if(action==='libtvImageStatus'){
        const result=input.taskId===submits[0]?.requestId?{status:'failed',reason:renderingFailure}:{status:'done'}
        return route.fulfill({json:{...result,taskId:input.taskId}})
      }
      if(action==='libtvImageFile')return route.fulfill({contentType:'image/png',body:Buffer.from(photos.after.split(',')[1],'base64')})
      errors.push('Unexpected API action '+action)
      return route.fulfill({status:500,json:{error:errors.at(-1)}})
    }
    return serveStudioFile(route,path)
  })
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(origin+'/seed')
  photos=await page.evaluate(async()=>{
    const {fresh,saveProject,signature}=await import('/projects.mjs')
    const {lookSignature}=await import('/character-looks.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const image=color=>{
      const canvas=document.createElement('canvas')
      canvas.width=32;canvas.height=18
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=color;ctx.fillRect(0,0,32,18)
      return canvas.toDataURL()
    }
    const before=image('black'),item=image('gray'),after=image('ivory')
    const actor={id:'actor',type:'character',name:'青年男性',description:'青年男性，黑衣。',details:'耳朵佩戴耳机。',style:'写实',url:before,
      shotIds:['s1'],imageRevision:'old-sheet',look:{identity:'青年男性',state:'佩戴耳机',order:1,wearableIds:['earbuds']}}
    const prop={id:'earbuds',type:'prop',name:'真无线耳机及充电盒',description:'深灰色耳机及充电盒。',custom:true,url:item,shotIds:['s1']}
    const p={...fresh(),id:'outfit-review-browser',stage:2,reachedStage:2,brief:'耳机广告',duration:5,
      selected:'story',shotsStory:'story',stories:[{id:'story',title:'听见'}],shots:[{id:'s1',title:'正面',duration:5,visual:'青年男性佩戴耳机。'}],
      assets:[actor,prop],lookInventoryVersion:1,featuredItemsReviewed:true,inventoryReviewed:true}
    actor.lookMatch={approved:false,signature:lookSignature(actor,p.assets)}
    p.storySignature=signature(p)
    await saveProject(p)
    await saveWriterPreference('isolated-test-key',true)
    localStorage.setItem('frame-studio-active',p.id)
    return {before,item,after}
  })
  await page.goto(origin+'/studio')
  const review=page.locator('[data-action="compareLook"][data-value="actor"]'),modal=page.locator('#modal')
  const input=modal.getByLabel('修改意见（选填）'),redraw=modal.getByRole('button',{name:'按意见重绘',exact:true})
  await review.click()
  await input.fill('   ')
  assert.ok(await redraw.isDisabled())
  await input.fill(feedback)
  await redraw.click()
  await firstRewrite.promise
  assert.ok(await redraw.isDisabled())
  await page.keyboard.press('Escape')
  await modal.waitFor({state:'hidden'})
  finishFirst.resolve()
  await review.click()
  await input.fill(feedback)
  await redraw.click()
  await modal.getByRole('alert').filter({hasText:'测试修订服务暂时不可用'}).waitFor()
  assert.equal(await input.inputValue(),feedback)
  assert.equal(submits.length,0)
  await redraw.click()
  await page.locator('.assetcard').getByText(renderingFailure,{exact:true}).waitFor({timeout:22000})
  assert.ok(await review.isEnabled())
  await page.reload()
  await review.click()
  assert.equal(await input.inputValue(),feedback)
  assert.equal(await modal.locator('[data-preview-asset="actor"] img').getAttribute('src'),photos.before)
  assert.equal(await modal.locator('[data-preview-asset="earbuds"] img').getAttribute('src'),photos.item)
  await redraw.click()
  await page.waitForFunction(src=>document.querySelector('.assetcard [data-action="imageview"][data-value="actor"] img')?.getAttribute('src')===src,photos.after)
  if(!await modal.isVisible())await review.click()
  const result=modal.locator('[data-preview-asset="actor"] img')
  assert.equal(await result.getAttribute('src'),photos.after)
  assert.equal(await modal.locator('[data-preview-asset="earbuds"] img').getAttribute('src'),photos.item)
  assert.equal(rewrites.length,3)
  assert.ok(rewrites.every(input=>input.feedback===feedback&&input.character?.name==='青年男性'))
  assert.match(rewrites[2].currentPrompt,/耳朵佩戴耳机/)
  assert.match(rewrites[2].image,/^data:image\//)
  assert.deepEqual(rewrites[2].wearables.map(item=>item.name),['真无线耳机及充电盒'])
  assert.equal(submits.length,2)
  assert.ok(submits[0].input.prompt.includes(instruction))
  assert.deepEqual(submits[0].input.references,[photos.before,photos.item])
  assert.notEqual(submits[0].requestId,submits[1].requestId)
  assert.deepEqual(submits[0].input,submits[1].input)
  await modal.getByRole('button',{name:'一致，确认穿搭',exact:true}).click()
  await review.waitFor({state:'detached'})
  await page.reload()
  await page.waitForFunction(src=>document.querySelector('.assetcard [data-action="imageview"][data-value="actor"] img')?.getAttribute('src')===src,photos.after)
  assert.equal(await review.count(),0)
  assert.deepEqual(errors,[])
})

test('an uploaded jacket in an existing project requires a referenced redraw and personal approval before sound',{skip:!chromium,timeout:45000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const page=await browser.newPage({serviceWorkers:'block'})
  page.setDefaultTimeout(6500)
  const origin='http://localhost:47834',submissions=[],errors=[]
  const receivingImage=Promise.withResolvers()
  t.after(()=>receivingImage.resolve())
  let photos
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/*',async route=>{
    const {origin:host,pathname}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(!pathname.startsWith('/api/'))return serveStudioFile(route,pathname)
    const {action,input,requestId}=route.request().postDataJSON()
    if(action==='libtvAuth')return route.fulfill({json:{state:'connected'}})
    if(action==='libtvImageSubmit'){
      submissions.push(input)
      return route.fulfill({json:{status:'done',taskId:requestId}})
    }
    if(action==='libtvImageStatus')return route.fulfill({json:{status:'done',taskId:input.taskId}})
    if(action==='libtvImageFile'){
      await receivingImage.promise
      return route.fulfill({contentType:'image/png',body:Buffer.from(photos.newActor.split(',')[1],'base64')})
    }
    errors.push(action)
    return route.fulfill({status:500,json:{error:action}})
  })
  await page.goto(origin+'/seed')
  photos=await page.evaluate(async()=>{
    const {fresh,saveProject,signature}=await import('/projects.mjs')
    const colorImage=color=>{
      const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32
      const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,32,32)
      return canvas.toDataURL()
    }
    const oldActor=colorImage('#333333'),product=colorImage('#151515'),newActor=colorImage('#787878')
    const actor={id:'actor',type:'character',name:'林 · 深色羽绒服造型',shotIds:['shot-1'],description:'年轻女性，黑色长发。',details:'上装：深色羽绒服。',style:'写实',url:oldActor}
    const coat={id:'coat',type:'prop',name:'深色羽绒服',shotIds:['shot-1'],description:'黑色连帽羽绒服。',details:'',style:'实物',url:colorImage('#454545'),markPhoto:{image:product},descriptionSource:'photo',custom:true,imageRevision:'upload'}
    const project={...fresh(),id:'uploaded-outfit-test',stage:2,reachedStage:4,confirmed:true,brief:'羽绒服广告',duration:5,
      selected:'story',shotsStory:'story',stories:[{id:'story',title:'轻若无物'}],shots:[{id:'shot-1',title:'天台风起',duration:5,visual:'林穿着深色羽绒服站在天台，风吹动衣摆。'}],
      assets:[actor,coat],inventoryReviewed:true,featuredItemsReviewed:true,lookInventoryVersion:2}
    project.storySignature=signature(project)
    await saveProject(project)
    localStorage.setItem('frame-studio-active',project.id)
    return {product,newActor}
  })
  await page.goto(origin+'/studio')
  const advance=page.locator('[data-action="confirmAssets"]'),sound=page.locator('[data-action="stage"][data-value="3"]')
  const isGray=button=>button.evaluate(el=>{
    const [red,green,blue]=getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number)
    return Math.max(red,green,blue)-Math.min(red,green,blue)<15
  })
  await advance.waitFor()
  assert.ok(await advance.isDisabled())
  assert.ok(await isGray(advance))
  assert.ok(await sound.isDisabled())
  assert.equal(submissions.length,0)
  const redraw=page.locator('[data-action="oneImage"][data-value="actor"]')
  await Promise.all([
    page.waitForRequest(req=>req.method()==='POST'&&req.postDataJSON()?.action==='libtvImageFile'),
    redraw.click(),
  ])
  assert.equal(submissions.length,1)
  assert.equal(submissions[0].mode,'characterLook')
  assert.ok(submissions[0].references.includes(photos.product))
  assert.ok(await advance.isDisabled())
  receivingImage.resolve()
  const compare=page.locator('[data-action="compareLook"][data-value="actor"]')
  await compare.waitFor()
  await page.reload()
  await compare.waitFor()
  assert.ok(await advance.isDisabled())
  assert.ok(await isGray(advance))
  await compare.click()
  const modal=page.locator('#modal')
  assert.equal(await modal.locator('[data-preview-asset="coat"] img').getAttribute('src'),photos.product)
  await modal.getByRole('button',{name:'一致，确认穿搭',exact:true}).click()
  await page.waitForFunction(()=>!document.querySelector('[data-action="confirmAssets"]').disabled)
  assert.ok(await sound.isEnabled())
  assert.equal(await advance.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(194, 247, 119)')
  await page.reload()
  await advance.waitFor()
  assert.ok(await advance.isEnabled())
  await page.locator('[data-action="replace"][data-value="coat"]').click()
  await modal.locator('#uploadImage').setInputFiles({name:'new-jacket.png',mimeType:'image/png',buffer:Buffer.from(photos.newActor.split(',')[1],'base64')})
  await modal.locator('#assetName').fill('深色羽绒服')
  await modal.locator('#assetDescription').fill('新上传的羽绒服原图。')
  await modal.locator('[data-action="saveAsset"]').click()
  await modal.waitFor({state:'hidden'})
  assert.ok(await advance.isDisabled())
  assert.ok(await isGray(advance))
  assert.ok(await sound.isDisabled())
  assert.equal(await compare.count(),0)
  assert.equal(submissions.length,1)
  assert.deepEqual(errors,[])
})
