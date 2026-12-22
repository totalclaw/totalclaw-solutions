import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

async function serveStudioFile(route,path){
  if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
  if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
  const type={mjs:'application/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp'}[path.split('.').at(-1)]
  if(!type||!/^\/(?:(?:media|i18n)\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
  return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
}

test('six paragraphs in a saved story open numbered, retain downstream work on save, and accept new unnumbered copy',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(6500)
  const origin='http://localhost:47834',requests=[],errors=[]
  await context.route('**/*',route=>{
    const {origin:host,pathname}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(pathname.startsWith('/api/')){
      requests.push(route.request().postDataJSON()?.action??pathname)
      return route.fulfill({status:400,json:{error:'Unexpected request'}})
    }
    return serveStudioFile(route,pathname)
  })
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  const paragraphs=['晨光掠过白色耳机盒。','盒盖打开，两只耳机露出轮廓。','一只耳机从充电槽升起。','镜面映出耳机的弧线。','耳机落回盒内。','盒盖合上，字标定格。']
  const numbered=lines=>lines.map((line,i)=>'镜头'+(i+1)+'：'+line).join('\n\n')
  await page.goto(origin+'/seed')
  const original=await page.evaluate(async script=>{
    const {fresh,signature,storyContent,saveProject}=await import('/projects.mjs')
    const story={id:'story',title:'晨光',script}
    const p={...fresh(),brief:'为白色耳机拍一支广告。',stories:[story],selected:story.id,reachedStage:2,
      shotsStory:story.id,shotsStoryContent:storyContent(story),inventoryReviewed:true,featuredItemsReviewed:true,lookInventoryVersion:1,
      shots:[{id:'saved-shot',title:'原有分镜',visual:'晨光照亮耳机。',duration:15}],
      assets:[{id:'earbuds',type:'prop',name:'白色耳机',shotIds:['saved-shot']}]}
    p.storySignature=signature(p)
    await saveProject(p)
    localStorage.setItem('frame-studio-active',p.id)
    return p
  },paragraphs.join('\n\n'))
  const project=()=>page.evaluate(async id=>{
    const {getProject,hasCurrentShots}=await import('/projects.mjs')
    const p=await getProject(id)
    return {...p,current:hasCurrentShots(p)}
  },original.id)
  await page.goto(origin+'/studio')
  await page.locator('.story-details summary').click()
  assert.equal(await page.locator('.story-details .script').innerText(),numbered(paragraphs))
  await page.locator('[data-action=editStory]').click()
  assert.equal(await page.locator('#storyScript').inputValue(),numbered(paragraphs))
  await page.locator('[data-action=saveStory]').click()
  await page.getByText('方案修改已保存。',{exact:true}).waitFor()
  await page.reload()
  await page.locator('[data-action=stage][data-value="1"]').click()
  await page.locator('article.shot').getByText('原有分镜',{exact:true}).waitFor()
  const retained=await project()
  assert.ok(retained.current)
  assert.deepEqual(retained.stories,original.stories)
  assert.deepEqual(retained.shots,original.shots)
  assert.equal(retained.shotsStoryContent,original.shotsStoryContent)
  assert.deepEqual(retained.assets.map(a=>a.id),['earbuds'])

  await page.locator('[data-action=stage][data-value="0"]').click()
  await page.locator('[data-action=editStory]').click()
  const revised=[...paragraphs.slice(0,-1),'耳机盒停在光里，品牌字标亮起。']
  await page.locator('#storyScript').fill(revised.join('\n\n'))
  await page.locator('[data-action=saveStory]').click()
  await page.getByText('方案修改已保存。',{exact:true}).waitFor()
  const edited=await project()
  assert.equal(edited.stories[0].script,numbered(revised))
  assert.equal(edited.current,false)
  assert.deepEqual(requests,[])
  assert.deepEqual(errors,[])
})

test('interrupted story reviews survive reload and only resume on matching project inputs',{skip:!chromium,timeout:45000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(5000)
  const origin='http://localhost:47834'
  const stories=['上身','细节','风起'].map((title,i)=>({id:'story-'+(i+1),title,summary:title,angle:title,script:'拍摄产品。'}))
  const first={version:1,stories,brandMarkSource:'',featuredSources:[],productNames:{}}
  const second={...first,stories:stories.map((story,i)=>i===2?{...story,script:'风吹过产品。'}:story)}
  const inputs=[]
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(url.pathname!=='/api/studio')return serveStudioFile(route,url.pathname)
    const {action,input}=route.request().postDataJSON()
    if(action!=='stories')return route.fulfill({status:400,json:{error:'Unexpected '+action}})
    inputs.push(input)
    const error='故事审核暂未完成，可以继续审核。'
    if(inputs.length===1||inputs.length===4)return route.fulfill({contentType:'application/x-ndjson',body:JSON.stringify({error,status:502,storyDraft:first})+'\n'})
    if(inputs.length===2)return route.fulfill({status:429,json:{error,storyDraft:second}})
    if(inputs.length===3)return route.fulfill({contentType:'application/x-ndjson',body:JSON.stringify({result:second})+'\n'})
    return route.fulfill({status:502,json:{error:'故事生成中断，请稍后再试。'}})
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  const id=await page.evaluate(async()=>{
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const {fresh,signature,saveProject}=await import('/projects.mjs')
    await saveWriterPreference('fixture',true)
    const p=fresh()
    p.brief='耳机 TVC'
    p.stories=[{id:'original',title:'原方案',angle:'耳机',summary:'耳机',script:'耳机入画。'}]
    p.selected='original';p.storySignature=signature(p)
    p.shots=[{id:'s1',title:'原分镜'}];p.shotsStory=p.selected
    await saveProject(p)
    localStorage.setItem('frame-studio-active',p.id)
    return p.id
  })
  await page.goto(origin+'/studio')
  const generate=page.getByRole('button',{name:'重新生成故事',exact:true})
  const resume=page.getByRole('button',{name:'继续审核故事',exact:true})
  await generate.click()
  await page.locator('#modal [data-action=confirmAction]').click()
  await resume.waitFor()
  const project=()=>page.evaluate(async id=>(await import('/projects.mjs')).getProject(id),id)
  let saved=await project()
  assert.deepEqual(saved.storyReviewDraft.draft,first)
  assert.equal(saved.stories[0].title,'原方案')
  assert.equal(saved.shots[0].id,'s1')
  await page.reload()
  await resume.click()
  await page.locator('[data-action=stories]:enabled').waitFor()
  assert.deepEqual(inputs[1].storyDraft,first)
  assert.deepEqual((await project()).storyReviewDraft.draft,second)
  await resume.click()
  await generate.waitFor()
  assert.deepEqual(inputs[2].storyDraft,second)
  saved=await project()
  assert.deepEqual(saved.stories,second.stories)
  assert.equal(saved.storyReviewDraft,undefined)

  await generate.click()
  await page.locator('#modal [data-action=confirmAction]').click()
  await resume.waitFor()
  await page.locator('#brief').fill('香水 TVC')
  await page.getByRole('button',{name:'生成故事',exact:true}).click()
  await page.locator('#modal [data-action=confirmAction]').click()
  await page.getByRole('alert').filter({hasText:'故事生成中断'}).waitFor()
  assert.equal(inputs.at(-1).storyDraft,undefined)
  assert.equal((await project()).storyReviewDraft,undefined)
})

for(const phase of ['review','drafting'])test('an incomplete '+phase+' automatically resumes its saved stories and repeated outages stay bounded',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(5000)
  const origin='http://localhost:47834'
  const stories=['光','杯沿','雨'].map((title,i)=>({id:'story-'+(i+1),title,angle:title,summary:title,script:'杯沿映着光。'}))
  const draft=phase==='drafting'?{version:1,phase,stories:[stories[0],stories[1],null]}:
    {version:1,stories,approvals:{'story-1':'first','story-2':'second'}}
  const requests=[]
  await context.route('**/*',async route=>{
    const {origin:actual,pathname}=new URL(route.request().url())
    if(actual!==origin)return route.abort()
    if(pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(pathname!=='/api/studio')return serveStudioFile(route,pathname)
    const {action,input}=route.request().postDataJSON()
    if(action!=='stories')return route.fulfill({status:400,json:{error:'Unexpected '+action}})
    requests.push(input)
    const response=requests.length===2?{result:{stories}}:{
      error:'方案 3 仍待处理。',status:phase==='drafting'?504:502,retryStoryReview:true,storyDraft:draft,
    }
    return route.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(response)+'\n'})
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  const id=await page.evaluate(async()=>{
    await (await import('/writer-key.mjs')).saveWriterPreference('fixture',true)
    const {fresh,saveProject}=await import('/projects.mjs')
    const project=fresh()
    project.brief='玻璃杯 TVC'
    await saveProject(project)
    localStorage.setItem('frame-studio-active',project.id)
    return project.id
  })
  await page.goto(origin+'/studio')
  await page.getByRole('button',{name:'生成故事',exact:true}).click()
  const regenerate=page.getByRole('button',{name:'重新生成故事',exact:true})
  await regenerate.waitFor()
  assert.equal(requests.length,2)
  assert.equal(requests[0].storyDraft,undefined)
  assert.deepEqual(requests[1].storyDraft,draft)
  const project=()=>page.evaluate(async id=>(await import('/projects.mjs')).getProject(id),id)
  assert.deepEqual((await project()).stories,stories)
  assert.equal((await project()).storyReviewDraft,undefined)
  await regenerate.click()
  await page.locator('#modal [data-action=confirmAction]').click()
  await page.getByRole('alert').filter({hasText:'方案 3'}).waitFor()
  assert.equal(requests.length,4)
  assert.deepEqual((await project()).storyReviewDraft.draft,draft)
})

test('story settings stay on one row, offer the new presets and preserve saved formats',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1440,height:960},serviceWorkers:'block'})
  page.setDefaultTimeout(5000)
  const origin='http://localhost:47834'
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    return url.origin===origin?serveStudioFile(route,url.pathname):route.abort()
  })
  await page.goto(origin+'/studio')
  const row=page.locator('.story-settings')
  await row.waitFor()
  const ratios=row.locator('[data-action=ratio]')
  const durations=row.locator('[data-action=duration]')
  const compact=row.locator('#durationPreset')
  const seconds=row.locator('#seconds')
  assert.deepEqual(await ratios.evaluateAll(nodes=>nodes.map(n=>n.dataset.value)),['16:9','9:16'])
  assert.deepEqual(await durations.evaluateAll(nodes=>nodes.map(n=>n.dataset.value)),['15','20','custom'])
  assert.deepEqual(await compact.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value)),['15','20','custom'])
  assert.equal(await row.locator('[data-action=duration][aria-pressed=true]').getAttribute('data-value'),'15')
  assert.equal(await compact.isVisible(),false)
  const assertRow=async()=>{
    const controls=[row.locator('#platform'),ratios.first(),await compact.isVisible()?compact:durations.first()]
    const bounds=await Promise.all(controls.map(control=>control.boundingBox()))
    assert.ok(bounds.every(b=>b&&Math.abs(b.y-bounds[0].y)<=1))
    assert.ok(bounds[0].width<(await row.boundingBox()).width*.36)
    assert.ok(await row.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  }
  await assertRow()
  await row.locator('#platform').selectOption('YouTube')
  assert.equal(await row.locator('[data-action=ratio][aria-pressed=true]').textContent(),'16:9')
  await durations.last().click()
  await seconds.fill('37')
  await assertRow()
  for(const width of [820,360,320]){
    await page.setViewportSize({width,height:850})
    await assertRow()
    assert.equal(await seconds.inputValue(),'37')
  }
  assert.equal(await compact.isVisible(),true)
  await compact.selectOption('20')
  assert.equal(await seconds.count(),0)
  assert.equal(await compact.inputValue(),'20')
  await compact.selectOption('custom')
  await seconds.fill('45')
  await page.getByRole('button',{name:'我的项目',exact:true}).click()
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    return (await getProject(localStorage.getItem('frame-studio-active')))?.duration
  }),45)
  await page.reload()
  assert.equal(await seconds.inputValue(),'45')
  for(const legacy of [30,60]){
    await page.evaluate(async duration=>{
      const {getProject,saveProject}=await import('/projects.mjs')
      const project=await getProject(localStorage.getItem('frame-studio-active'))
      await saveProject({...project,ratio:'1:1',duration,customDuration:false})
    },legacy)
    await page.reload()
    assert.equal(await seconds.inputValue(),String(legacy))
    assert.equal(await compact.inputValue(),'custom')
    assert.match(await page.locator('.hero-corner').textContent(),/1:1/)
    assert.equal(await row.locator('[data-action=ratio][aria-pressed=true]').count(),0)
  }
  await ratios.last().click()
  assert.match(await page.locator('.hero-corner').textContent(),/9:16/)
  for(const language of ['en','tr']){
    await page.locator('#studioLanguage').selectOption(language)
    await assertRow()
  }
})

test('five localized suggestions rotate on reload and new project, and append to the saved brief',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(5000)
  const origin='http://localhost:47834'
  await context.route('**/*',route=>{
    const url=new URL(route.request().url())
    return url.origin===origin?serveStudioFile(route,url.pathname):route.abort()
  })
  const page=await context.newPage()
  await page.goto(origin+'/studio')
  const brief=page.getByPlaceholder('请描述你的创意。上传多张图时，可写「图1是产品，图2参考背景」，请尽量保持上传的产品图背景干净。',{exact:true})
  assert.equal(await brief.inputValue(),'')
  const tags=page.getByRole('group',{name:'创意标签'}).getByRole('button')
  const labels=await tags.allTextContents()
  assert.equal(labels.length,5)
  assert.equal(new Set(labels).size,5)
  const original='为羽绒服拍一支广告'
  await brief.fill(original)
  await page.getByRole('button',{name:'16:9',exact:true}).click()
  await brief.evaluate(input=>input.setSelectionRange(1,3))
  assert.deepEqual(await tags.allTextContents(),labels)
  let expected=original
  for(const label of labels){
    await page.getByRole('button',{name:label,exact:true}).click()
    const value=await brief.inputValue()
    assert.equal(value,expected+'，'+label)
    assert.equal(await page.locator('#count').textContent(),value.length+' / 2000')
    expected=value
  }
  await page.waitForFunction(async expected=>{
    const {getProject}=await import('/projects.mjs')
    const active=localStorage.getItem('frame-studio-active')
    return active&&(await getProject(active))?.brief===expected
  },expected)
  await page.reload()
  await page.waitForFunction(expected=>document.querySelector('#brief')?.value===expected,expected)
  const refreshed=await tags.allTextContents()
  assert.equal(new Set(refreshed).size,5)
  assert.ok(refreshed.every(label=>!labels.includes(label)))
  assert.equal(await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    return (await getProject(localStorage.getItem('frame-studio-active')))?.brief
  }),expected)
  const almostFull='字'.repeat(1999)
  await brief.fill(almostFull)
  await tags.first().click()
  assert.equal(await brief.inputValue(),almostFull)
  assert.equal(await page.locator('#count').textContent(),'1999 / 2000')
  await page.locator('#studio [data-action=projects]').first().click()
  await page.locator('#modal [data-action=newProject]').click()
  await page.waitForFunction(()=>document.querySelector('#brief')?.value==='')
  const freshLabels=await tags.allTextContents()
  assert.equal(new Set(freshLabels).size,5)
  assert.ok(freshLabels.every(label=>!refreshed.includes(label)))
  for(const locale of ['en','tr']){
    await page.locator('#studioLanguage').selectOption(locale)
    const buttons=page.locator('[data-action=appendBriefTag]')
    const localized=await buttons.allTextContents()
    assert.equal(new Set(localized).size,5)
    assert.ok(localized.every(label=>label.trim()&&!/\p{Script=Han}/u.test(label)))
    await page.locator('#brief').fill('My brief')
    await buttons.last().click()
    assert.equal(await page.locator('#brief').inputValue(),'My brief '+localized.at(-1))
  }
})

test('each clicked suggestion submits the premium category until all clicked text is removed',{skip:!chromium,timeout:45000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(5000)
  const origin='http://localhost:47834'
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(url.pathname!=='/api/studio')return serveStudioFile(route,url.pathname)
    const {action}=route.request().postDataJSON()
    if(action!=='stories')return route.fulfill({status:400,json:{error:'Unexpected '+action}})
    const story={id:'story-1',title:'耳机',angle:'细节',summary:'耳机入画。',script:'打开充电盒。'}
    return route.fulfill({json:{stories:[story],featuredSources:[],productNames:{},brandMarkSource:''}})
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  await page.evaluate(async()=>{
    const {saveWriterPreference}=await import('/writer-key.mjs')
    await saveWriterPreference('fixture',true)
  })
  await page.goto(origin+'/studio')
  const field=page.locator('#brief'),tags=page.locator('[data-action=appendBriefTag]')
  const original='用耳机拍一支短片',premium='高端创意产品展示'
  const submit=async(confirmExisting=false)=>{
    const sent=page.waitForRequest(req=>req.url()===origin+'/api/studio'&&req.postDataJSON().action==='stories')
    await page.locator('[data-action=stories]').click()
    if(confirmExisting)await page.locator('#modal [data-action=confirmAction]').click()
    const {input}=(await sent).postDataJSON()
    await page.locator('#stories').waitFor()
    await page.locator('[data-action=stories]:enabled').waitFor()
    return input
  }
  await field.fill(original)
  assert.notEqual((await submit()).creativeCategory,premium)
  for(let index=0;index<5;index++){
    await field.fill(original)
    const tag=tags.nth(index),label=await tag.textContent()
    await tag.click()
    const input=await submit(true)
    assert.equal(input.brief,original+'，'+label)
    assert.equal(input.creativeCategory,premium)
  }
  await field.fill(original)
  await tags.first().click()
  await tags.last().click()
  const kept=original+'，'+await tags.last().textContent()
  await field.fill(kept)
  assert.equal((await submit(true)).creativeCategory,premium)
  await page.reload()
  await page.waitForFunction(expected=>document.querySelector('#brief')?.value===expected,kept)
  assert.equal((await submit(true)).creativeCategory,premium)
  await field.fill(original)
  assert.notEqual((await submit(true)).creativeCategory,premium)
  await page.locator('#studioLanguage').selectOption('tr')
  const translated=await tags.first().textContent()
  await tags.first().click()
  const translatedRequest=await submit(true)
  assert.equal(translatedRequest.brief,original+' '+translated)
  assert.equal(translatedRequest.creativeCategory,premium)
})

test('the story product name survives reload and is used for the next storyboard request',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  const origin='http://localhost:47834',requests=[]
  const brief='为图1的星河 S2 耳机拍一支 TVC 广告，图2参考布景。'
  const official='星河 S2 耳机',recognized='真无线耳机及充电盒'
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Product naming test</title>'})
    if(url.pathname!=='/api/studio')return serveStudioFile(route,url.pathname)
    const {action,input}=route.request().postDataJSON()
    requests.push({action,input})
    if(action==='stories'){
      const story={id:'story-1',title:'开盒之间',angle:'近景',summary:official,script:'充电盒打开，镜头切到一对耳机。'}
      return route.fulfill({json:{stories:[story],featuredSources:[official],productNames:{'brief-ref-headphones':official},brandMarkSource:''}})
    }
    if(action==='shots')return route.fulfill({json:{shots:[{id:'shot-1',title:'开盒',duration:15,visual:'盒盖打开。'}]}})
    return route.fulfill({status:400,json:{error:'Unexpected '+action}})
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  await page.evaluate(async({brief,recognized})=>{
    const {fresh,saveProject}=await import('/projects.mjs')
    const {recognitionKey}=await import('/brief-product.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const p=fresh()
    p.brief=brief
    p.briefPhotos=[{id:'headphones',number:1,fileName:'product.png',kind:'product',name:recognized,description:'白色耳机放在充电盒内。'},
      {id:'stage',number:2,fileName:'stage.png',kind:'scene',name:'窗台',description:'浅灰色石材台面。'}]
    for(const photo of p.briefPhotos)photo.recognizedFor=recognitionKey(brief,p.briefPhotos)
    await saveWriterPreference('fixture',true)
    await saveProject(p)
    localStorage.setItem('frame-studio-active',p.id)
  },{brief,recognized})
  await page.goto(origin+'/studio')
  await page.locator('.brief-photo').first().waitFor()
  await page.locator('[data-action=stories]').click()
  await page.locator('#stories').waitFor()
  await page.reload()
  await Promise.all([page.waitForResponse(response=>response.url()===origin+'/api/studio'&&response.request().postDataJSON().action==='shots'),
    page.locator('[data-action=shots]').click()])
  assert.deepEqual(requests.map(r=>r.action),['stories','shots'])
  assert.equal(requests[0].input.briefReferences[0].name,recognized)
  const refs=requests[1].input.briefReferences
  assert.deepEqual(refs.map(r=>[r.id,r.name]),[['brief-ref-headphones',official],['brief-ref-stage','窗台']])
  assert.equal(refs[0].recognizedName,recognized)
})

for(const configured of [true,false])test('photo-only uploads are recognized and saved with '+(configured?'an existing':'a newly configured')+' writer key', {skip:!chromium,timeout:30000}, async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(7000)
  const origin='http://localhost:47834'
  const descriptions=['黑色连帽羽绒服，左胸印有白色 CALVIN KLEIN JEANS 字样。','米色布包，提手缝线清晰。']
  const chest={label:'左胸白色「CALVIN KLEIN JEANS」字标',kind:'logo',box:[.55,.21,.69,.23]}
  const replacement={label:'瓶身下方银色双叶徽标',kind:'logo',box:[.6,.78,.65,.81]}
  const requests=[]
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname
    if(url.origin!==origin)return route.abort()
    if(path==='/api/studio'){
      const {action,input}=route.request().postDataJSON()
      if(action==='identifyAssetPhoto'){
        requests.push(input)
        return route.fulfill({json:{name:'玻璃瓶',description:'底部带银色徽标',details:'',style:'',markRegions:[replacement]}})
      }
      if(action!=='identifyReference')return route.fulfill({status:400,json:{error:'Unexpected '+action}})
      requests.push(input)
      return route.fulfill({json:{kind:'product',name:['羽绒服','布包'][input.number-1],description:descriptions[input.number-1],markRegions:input.number===1?[chest]:[]}})
    }
    if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Reference photo test</title>'})
    return serveStudioFile(route,path)
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  const encoded=await page.evaluate(async configured=>{
    if(configured){
      const {saveWriterPreference}=await import('/writer-key.mjs')
      await saveWriterPreference('fixture',true)
    }
    const canvas=document.createElement('canvas'),first=canvas.toDataURL()
    canvas.width=90;canvas.height=240
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='white';ctx.fillRect(0,0,90,240)
    ctx.fillStyle='#282828';ctx.fillRect(0,0,45,120)
    ctx.fillStyle='silver';ctx.fillRect(54,187,5,7)
    return [first,canvas.toDataURL('image/jpeg')].map(url=>url.split(',')[1])
  },configured)
  const jpeg=Buffer.from(encoded[1],'base64')
  const exif=Buffer.from('ffe1002245786966000049492a000800000001001201030001000000'+(configured?'06':'02')+'00000000000000','hex')
  const tagged=Buffer.concat([jpeg.subarray(0,2),exif,jpeg.subarray(2)])
  const original='data:image/jpeg;base64,'+tagged.toString('base64')
  await page.goto(origin+'/studio')
  const files=[{name:'coat.png',mimeType:'image/png',buffer:Buffer.from(encoded[0],'base64')},{name:'bag.jpg',mimeType:'image/jpeg',buffer:tagged}]
  await page.locator('#briefPhotoInput').setInputFiles(files)
  if(!configured){
    await page.locator('#deepseekKey').fill('fixture')
    assert.equal(await page.locator('.brief-photo').count(),2)
    assert.equal(requests.length,0)
    await page.locator('#modal [data-action=saveKeys]').click()
  }
  await page.getByText(descriptions[1],{exact:true}).waitFor()
  assert.deepEqual(requests.map(({brief,number,manifest})=>[brief,number,manifest.length]),[['',1,2],['',2,2]])
  await page.reload()
  await page.getByText(descriptions[0],{exact:true}).waitFor()
  assert.deepEqual(await page.locator('.brief-photo-description').allTextContents(),descriptions)
  assert.equal(requests.length,2)
  assert.equal(requests[0].image,'data:image/png;base64,'+encoded[0])
  assert.notEqual(requests[1].image,original)
  assert.ok(!Buffer.from(requests[1].image.split(',')[1],'base64').includes('Exif'))
  // Both a 90-degree camera rotation and mirrored front-camera metadata
  // resolve to exactly the view that cropMarkImage reads in the browser.
  const views=await page.evaluate(async urls=>Promise.all(urls.map(async url=>{
    const img=new Image();img.src=url;await img.decode()
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0)
    const corners=[[.25,.25],[.75,.25],[.25,.75],[.75,.75]].map(([x,y])=>ctx.getImageData(x*canvas.width,y*canvas.height,1,1).data[0]<100)
    return [canvas.width,canvas.height,corners]
  })),[original,requests[1].image])
  assert.deepEqual(views[0],configured?[240,90,[false,true,false,false]]:[90,240,[false,true,false,false]])
  assert.deepEqual(views[1],views[0])
  assert.deepEqual(await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    const p=await getProject(localStorage.getItem('frame-studio-active'))
    return p.briefPhotos.map(photo=>photo.markRegions)
  }),[[chest],[]])
  if(!configured)return
  // A non-wearable replacement has a padded 16:9 preview. Its mark boxes
  // belong to the original upload, even when the textual fields are edited.
  await page.evaluate(async()=>{
    const {getProject,saveProject,signature}=await import('/projects.mjs')
    const p=await getProject(localStorage.getItem('frame-studio-active'))
    Object.assign(p,{stage:2,reachedStage:2,inventoryReviewed:true,featuredItemsReviewed:true,lookInventoryVersion:1,
      shotsStory:'s',selected:'s',stories:[{id:'s',title:'商品'}],shots:[{id:'shot',title:'产品',visual:'展示瓶身',duration:5}],
      assets:[{id:'bottle',type:'prop',name:'旧瓶',description:'旧图',shotIds:['shot'],url:p.briefPhotos[0].url,custom:true,
        markPhoto:{image:p.briefPhotos[0].url,markRegions:p.briefPhotos[0].markRegions}}]})
    p.storySignature=signature(p)
    await saveProject(p)
  })
  await page.reload()
  await page.locator('[data-action="replace"][data-value="bottle"]').click()
  await page.locator('#uploadImage').setInputFiles(files[1])
  await page.getByText('已识别，可编辑后保存。',{exact:true}).waitFor()
  await page.locator('#assetName').fill('新瓶')
  await page.locator('[data-action=saveAsset]').click()
  await page.getByText('新瓶',{exact:true}).waitFor()
  const saved=await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    const p=await getProject(localStorage.getItem('frame-studio-active'))
    return p.assets[0]
  })
  assert.equal(saved.name,'新瓶')
  assert.notEqual(saved.url,saved.markPhoto.image)
  assert.equal(requests.at(-1).image,requests[1].image)
  assert.deepEqual(saved.markPhoto,{image:original,markRegions:[replacement]})
})
