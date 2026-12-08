import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

// A fresh context, synthetic project IDs and fully intercepted requests keep
// this deletion test independent of the user's storage, server and account.
test('project deletion confirms the exact ID, preserves data on remote failure and updates both open tabs',{skip:!chromium,timeout:35000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(5000)
  const origin='http://localhost:47834'
  const name='同名的沙丘项目',active='project-one',other='project-two'
  const canvases=new Set([active,other]),requests=[],unexpected=[]
  let replyToDelete
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname
    if(url.origin!==origin)return route.abort()
    if(path.startsWith('/api/')){
      const {action,input}=route.request().postDataJSON()
      if(path!=='/api/libtv'||action!=='libtvDeleteProject'){
        unexpected.push(action)
        return route.fulfill({status:400,json:{error:'Unexpected test request'}})
      }
      requests.push(input)
      const ok=await new Promise(resolve=>{replyToDelete=resolve})
      if(ok)canvases.delete(input.projectId)
      return route.fulfill(ok?{json:{deleted:true}}:{status:502,json:{error:'尚未确认 LIBtv 画布已删除，项目已保留，请重试。'}})
    }
    if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Project test setup</title>'})
    if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
    if(!type||!/^\/(?:media\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
  })
  const db=await context.newPage(),first=await context.newPage(),second=await context.newPage()
  const pageErrors=[]
  for(const tab of [first,second])tab.on('pageerror',err=>pageErrors.push(err.message))
  await db.goto(origin+'/seed')
  await db.evaluate(async({ids,name})=>{
    const {fresh,saveProject,saveMedia}=await import('/projects.mjs')
    for(const id of ids){
      await saveProject({...fresh(),id,brief:'测试创意 '+id,selected:'chosen',stories:[{id:'chosen',title:name}]})
      await saveMedia(id+'/audio/test',new Blob([id]))
    }
    localStorage.setItem('frame-studio-active',ids[0])
  },{ids:[active,other],name})
  const stored=()=>db.evaluate(async()=>{
    const {listProjects,getMedia}=await import('/projects.mjs')
    const ids=(await listProjects()).map(p=>p.id).sort()
    return {ids,media:await Promise.all(['project-one','project-two'].map(async id=>!!await getMedia(id+'/audio/test')))}
  })
  const list=page=>page.locator('#studio [data-action="projects"]').first().click()
  const remove=id=>first.locator('#modal [data-action="deleteProject"][data-value="'+id+'"]').click()
  const confirm=id=>first.locator('#modal [data-action="confirmDeleteProject"][data-value="'+id+'"]').click()
  const respond=async(id,ok)=>{
    const received=first.waitForRequest(req=>req.url()===origin+'/api/libtv'&&req.postDataJSON().input.projectId===id)
    await confirm(id)
    await received
    // The intercepted provider replies only after these assertions have run.
    assert.ok((await stored()).ids.includes(id))
    assert.equal(await first.locator('#modal [data-action=confirmDeleteProject]').count(),0)
    assert.ok(await first.locator('#modal [data-action=close]').isDisabled())
    replyToDelete(ok)
  }

  await Promise.all([first,second].map(async page=>{
    await page.goto(origin+'/studio')
    await page.waitForFunction(expected=>document.querySelector('#brief')?.value===expected,'测试创意 '+active)
  }))
  await list(first)
  await first.locator('#modal [data-action="newProject"]').waitFor()
  assert.equal(await first.locator('#modal .project-text b').allTextContents().then(labels=>labels.filter(s=>s===name).length),2)
  await remove(other)
  assert.equal(await first.locator('#projectDeletionNotice').textContent(),'将永久删除项目「'+name+'」及其本地素材。关联的 LIBtv 画布将移入 LIBtv 回收站。')
  await first.locator('#modal [data-action="projects"]').click()
  assert.equal(requests.length,0)
  assert.deepEqual([...canvases],[active,other])

  await remove(other)
  await respond(other,false)
  await first.getByRole('alert').filter({hasText:'项目已保留'}).waitFor()
  assert.deepEqual(await stored(),{ids:[active,other],media:[true,true]})
  assert.ok(canvases.has(other))
  await respond(other,true)
  await first.locator('#modal [data-action="newProject"]').waitFor()
  assert.deepEqual(await stored(),{ids:[active],media:[true,false]})
  assert.deepEqual([...canvases],[active])
  assert.equal(await first.locator('#modal .project').count(),1)

  await remove(active)
  await respond(active,true)
  for(const page of [first,second]){
    await page.locator('#modal').getByText('暂无项目。').waitFor()
    assert.equal(await page.locator('#brief').inputValue(),'')
  }
  assert.equal(canvases.size,0)
  assert.deepEqual(requests.map(({projectId,confirmed})=>[projectId,confirmed]),[[other,true],[other,true],[active,true]])
  await first.reload()
  await list(first)
  await first.locator('#modal').getByText('暂无项目。').waitFor()
  assert.deepEqual(await stored(),{ids:[],media:[false,false]})
  assert.deepEqual(unexpected,[])
  assert.deepEqual(pageErrors,[])
})
