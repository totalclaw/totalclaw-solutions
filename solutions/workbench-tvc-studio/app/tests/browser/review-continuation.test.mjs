import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(err){if(err.code!=='MODULE_NOT_FOUND')throw err}

test('after a reload two tabs resume only shot seven and advance to audio without a second click',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(7000)
  const origin='http://localhost:47834',requests=[],errors=[]
  const retry=Promise.withResolvers(),release=Promise.withResolvers()
  const issue='第 7 镜：请将 2–4 秒的「充电盒静止」替换为「耳机落回盒中，盒盖闭合」。'
  const corrected='2–4 秒，耳机落回盒中，盒盖闭合。'
  await context.addInitScript(()=>{
    // Catch transient progress and error text, including nodes removed before
    // the next paint. Retain the observation across the reload and the two tabs.
    new MutationObserver(records=>{
      const internal=text=>text?.includes('替换为「耳机落回盒中')
      for(const record of records){
        const nodes=[...record.addedNodes,...record.removedNodes]
        if(internal(record.oldValue)||internal(record.target.nodeValue)||nodes.some(node=>internal(node.textContent))){
          localStorage.setItem('review-fixture-exposed','yes')
        }
      }
    }).observe(document,{childList:true,subtree:true,characterData:true,characterDataOldValue:true})
  })
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname
    if(url.origin!==origin)return route.abort()
    if(path==='/api/studio'){
      const {action,input}=route.request().postDataJSON()
      requests.push([action,input.shotId,input.retryIssue])
      if(action!=='reviewPrompts')return route.fulfill({status:400,json:{error:'Unexpected '+action}})
      if(input.shotId==='s7'){
        if(!input.retryIssue)return route.fulfill({contentType:'application/x-ndjson',body:JSON.stringify({
          status:422,error:'本次提示词复核未能完成。',reviewIssue:issue
        })+'\n'})
        retry.resolve();await release.promise
      }
      return route.fulfill({json:{reviews:[{id:input.shotId,assetIds:[],prompt:input.shotId==='s7'?corrected:'已核对的画面。'}]}})
    }
    if(path.startsWith('/api/')){errors.push('Unexpected '+path);return route.abort()}
    if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixture</title>'})
    if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
    if(!type||!/^\/(?:media\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
  })
  const [page,peer]=await Promise.all([context.newPage(),context.newPage()])
  for(const tab of [page,peer])tab.on('pageerror',e=>errors.push(e.message))
  await page.goto(origin+'/seed')
  await page.evaluate(async()=>{
    const {fresh,signature,saveProject}=await import('/projects.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const p={...fresh(),id:'resume-test',stage:2,reachedStage:2,brief:'街景广告',duration:28,
      stories:[{id:'story',title:'街景'}],selected:'story',shotsStory:'story',inventoryReviewed:true,
      featuredItemsReviewed:true,lookInventoryVersion:1,narrationDisabled:true,
      shots:Array.from({length:7},(_,i)=>({id:'s'+(i+1),duration:4,title:'街景'+(i+1),visual:'阳光从街角铺开。'}))}
    p.storySignature=signature(p)
    await saveProject(p);await saveWriterPreference('isolated-fixture',true)
    localStorage.setItem('frame-studio-active',p.id)
  })
  await page.goto(origin+'/studio')
  await page.locator('[data-action="confirmAssets"]').click()
  // waitForFunction treats an async IndexedDB predicate as a truthy Promise.
  // Observe the actual committed checkpoint before interrupting this tab.
  const checkpoint=await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    const deadline=Date.now()+7000
    while(Date.now()<deadline){
      const p=await getProject('resume-test'),run=p.promptReviewRun
      if(run?.shotId==='s7'&&run.retryAt&&run.issue){
        return {approved:p.shots.filter(s=>s.review).map(s=>s.id),issue:run.issue}
      }
      await new Promise(resolve=>setTimeout(resolve,20))
    }
    throw new Error('Shot seven did not save its retry checkpoint')
  })
  assert.deepEqual(checkpoint,{approved:['s1','s2','s3','s4','s5','s6'],issue})
  await page.reload()
  await retry.promise
  await peer.goto(origin+'/studio')
  await peer.locator('.busy').waitFor()
  release.resolve()
  for(const tab of [page,peer])await tab.locator('[data-track="music"]').waitFor()
  assert.deepEqual(requests.map(row=>row[1]),['s1','s2','s3','s4','s5','s6','s7','s7'])
  assert.equal(requests.at(-1)[2],issue)
  assert.deepEqual(errors,[])
  assert.deepEqual(await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    const p=await getProject('resume-test')
    return [p.stage,!!p.promptReviewRun,p.shots.filter(s=>s.review).length,p.shots.at(-1).review.prompt,localStorage.getItem('review-fixture-exposed')]
  }),[3,false,7,corrected,null])
})
