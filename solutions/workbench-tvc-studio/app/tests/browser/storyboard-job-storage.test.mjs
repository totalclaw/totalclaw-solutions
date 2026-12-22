import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

test('tabs share storyboard authorization and commit it only once against the original story', {skip:!chromium}, async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext()
  await context.route('http://localhost:47833/**',async route=>{
    const filename=new URL(route.request().url()).pathname
    if(filename==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Storyboard</title>'})
    if(!/^\/(?:i18n\/)?[a-z0-9-]+\.mjs$/.test(filename))return route.abort()
    return route.fulfill({contentType:'application/javascript',body:await readFile(new URL('../../public'+filename,import.meta.url))})
  })
  const page=await context.newPage(),peer=await context.newPage()
  for(const tab of [page,peer])await tab.goto('http://localhost:47833/')
  const id=await page.evaluate(async()=>{
    const {fresh,saveProject}=await import('/projects.mjs')
    const project={...fresh(),stories:[{id:'story',title:'雪坡',script:'镜头1：雪地上的羽绒服。'}],selected:'story'}
    await saveProject(project)
    return project.id
  })
  const claim=tab=>tab.evaluate(async id=>{
    const store=await import('/projects.mjs')
    const p=await store.getProject(id)
    window.older=p
    return await store.claimStoryboardJob(id,store.storyboardSource(p),p.storyboardGeneration||0)
  },id)
  const [job,other]=await Promise.all([page,peer].map(claim))
  assert.equal(job.jobId,other.jobId)
  const count=await page.evaluate(async({id,job})=>{
    const store=await import('/projects.mjs')
    await store.saveStoryboardJobProgress(id,{...job,shots:[{id:'shot-1'}],total:2})
    await store.saveStoryboardJobProgress(id,job)
    const saved=await store.savedStoryboardJob(id)
    const p=await store.getProject(id)
    return [saved.shots.length,p.shots.length]
  },{id,job})
  assert.deepEqual(count,[1,0])
  const commit=tab=>tab.evaluate(async({id,job})=>{
    const store=await import('/projects.mjs')
    const done=await store.finishStoryboardJob(id,job,p=>{
      p.shots=[{id:'shot-1'},{id:'shot-2'}];p.shotsStory=p.selected
      p.shotsStoryContent=store.storyContent(p.stories[0]);p.stage=1;p.reachedStage=1
    })
    return done.storyboardGeneration
  },{id,job})
  assert.deepEqual(await Promise.all([page,peer].map(commit)),[1,1])
  assert.deepEqual(await peer.evaluate(async()=>{
    const store=await import('/projects.mjs')
    const {storyboardJobs}=await import('/storyboard-job.mjs')
    const suspended=structuredClone(window.older)
    await storyboardJobs({project:()=>suspended,adopt:latest=>store.mergeCompletedStoryboard(suspended,latest),render(){}}).restore()
    return [suspended.stage,suspended.shots.length]
  }),[1,2])
  assert.deepEqual(await peer.evaluate(async id=>{
    const store=await import('/projects.mjs')
    await store.saveProject(window.older)
    const saved=await store.getProject(id)
    return [saved.stage,saved.shots.map(s=>s.id),!!await store.savedStoryboardJob(id)]
  },id),[1,['shot-1','shot-2'],false])

  assert.equal(await page.evaluate(async id=>{
    const store=await import('/projects.mjs')
    const p=await store.getProject(id)
    const job=await store.claimStoryboardJob(id,store.storyboardSource(p),p.storyboardGeneration)
    p.stories[0].script+='镜头2：云朵中的羽毛。'
    await store.saveProject(p)
    return !!await store.finishStoryboardJob(id,job,()=>{throw Error('陈旧任务不可覆盖新故事')})
  },id),false)
})
