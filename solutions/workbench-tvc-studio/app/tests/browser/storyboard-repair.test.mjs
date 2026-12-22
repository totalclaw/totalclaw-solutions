import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

test('a paused shot shows its cause on demand and repairs once across reload and double click',{skip:!chromium,timeout:45000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block',locale:'zh-CN'})
  context.setDefaultTimeout(8000)
  const origin='http://localhost:47835'
  const shots=[{id:'shot-1',duration:2,title:'雪地'},{id:'shot-2',duration:4,title:'领口特写'}]
  const blockage={shotId:'shot-2',phase:'review',detail:'镜头 2 复核未完成。请在第一个子镜补齐领口特写的画面，保留衣领上的「<UP>」字标。',canRepair:true,failureToken:'failure-2'}
  const release=Promise.withResolvers()
  t.after(()=>release.resolve())
  const repairs=[],retries=[]
  const schedule={phase:'planning',detail:'第 3 镜 · 子镜 · 每张生成卡填写 1–3 个子镜',canRepair:false,canRetry:true,failureToken:'plan-4'}
  const retryRelease=Promise.withResolvers()
  t.after(()=>retryRelease.resolve())
  let stage='credentials'
  await context.route('**/*',async route=>{
    const {pathname,origin:host}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(pathname==='/api/storyboard-jobs'){
      const data=route.request().postDataJSON()
      const progress={jobId:data.jobId,total:2,shots:shots.slice(0,1)}
      if(data.action==='repair'){
        repairs.push(data)
        await release.promise
        stage='done'
        return route.fulfill({json:{...progress,status:'running',message:'正在修复镜头 2…'}})
      }
      if(data.action==='retry'){
        retries.push(data)
        await retryRelease.promise
        stage='waiting'
        return route.fulfill({json:{...progress,status:'running',message:'正在继续分镜设计…'}})
      }
      assert.equal(data.action,'status')
      if(stage==='schedule')return route.fulfill({json:{...progress,shots:[],total:0,status:'waiting',message:'分镜时间表多次复核未完成，已暂停重试。',blockage:schedule}})
      if(stage==='disconnected')return route.abort('failed')
      if(stage==='done')return route.fulfill({json:{...progress,status:'done',shots,result:{shots}}})
      if(stage==='credentials')return route.fulfill({json:{...progress,status:'waiting',message:'等待文本服务连接。',blockage:{phase:'credentials',detail:'文本服务余额不足。',canRepair:false}}})
      return route.fulfill({json:{...progress,status:'waiting',message:'镜头 2 已暂停。',blockage}})
    }
    if(pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Seed</title>'})
    if(pathname==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(pathname==='/local-session.js')return route.fulfill({contentType:'text/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[pathname.split('.').at(-1)]
    if(!type||!/^\/(?:(?:media|i18n)\/)?[a-z0-9-]+\.[a-z]+$/.test(pathname))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+pathname,import.meta.url))})
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  await page.evaluate(async()=>{
    const {fresh,signature,saveProject,claimStoryboardJob,storyboardSource}=await import('/projects.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const p={...fresh(),brief:'雪地羽绒服',selected:'story',stories:[{id:'story',title:'雪地',script:'镜头1：雪地。镜头2：领口。'}]}
    p.storySignature=signature(p)
    await saveProject(p)
    await claimStoryboardJob(p.id,storyboardSource(p),0)
    await saveWriterPreference('fixture',true)
    localStorage.setItem('frame-studio-active',p.id)
  })
  await page.goto(origin+'/studio')
  const details=page.locator('#storyboard-status.storyboard-blockage')
  await details.locator('summary').click()
  await details.getByText('文本服务余额不足。',{exact:true}).waitFor()
  assert.equal(await details.getByRole('button').count(),0)
  stage='schedule'
  await page.reload()
  await details.getByText('分镜时间表多次复核未完成，已暂停重试。',{exact:false}).waitFor()
  assert.equal(await details.evaluate(node=>node.open),false)
  const retry=page.getByRole('button',{name:'重试',exact:true})
  if(process.env.TEST_SCREENSHOT)await page.locator('.workspace-status').screenshot({path:process.env.TEST_SCREENSHOT})
  await retry.evaluate(button=>{button.click();button.click()})
  const retrying=page.getByRole('button',{name:'正在重试…'})
  await retrying.waitFor()
  assert.equal(await retrying.isDisabled(),true)
  retryRelease.resolve()
  await details.getByText('镜头 2 已暂停。',{exact:false}).waitFor()
  assert.deepEqual(retries.map(({action,failureToken})=>[action,failureToken]),[['retry','plan-4']])
  await page.reload()
  async function expectPaused(){
    await details.getByText('镜头 2 已暂停。',{exact:false}).waitFor()
    assert.equal(await details.evaluate(node=>node.open),false)
    assert.equal(await page.locator('article.shot').count(),0)
    await details.locator('summary').focus()
    await page.keyboard.press('Enter')
    await details.getByText(blockage.detail,{exact:true}).waitFor()
  }
  await expectPaused()
  stage='disconnected'
  await page.reload()
  await details.locator('summary').filter({hasText:'正在重新连接本机工作台'}).click()
  await details.getByText('暂时无法从本机工作台读取这次任务的进度。',{exact:true}).waitFor()
  assert.equal(await details.getByRole('button').count(),0)
  stage='waiting'
  await expectPaused()
  const repair=details.getByRole('button',{name:'一键修复'})
  await repair.evaluate(button=>{button.click();button.click()})
  const sending=details.getByRole('button',{name:'正在提交修复…'})
  await sending.waitFor()
  assert.equal(await sending.isDisabled(),true)
  release.resolve()
  await page.locator('article.shot').nth(1).waitFor()
  assert.equal(await details.count(),0)
  assert.deepEqual(repairs.map(({action,shotId,failureToken})=>[action,shotId,failureToken]),[['repair','shot-2','failure-2']])
  assert.deepEqual(await page.locator('article.shot h3').allTextContents(),['雪地','领口特写'])
})
