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
  const type={mjs:'application/javascript',js:'application/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',png:'image/png',json:'application/json'}[path.split('.').at(-1)]
  if(!type||path.includes('..'))return route.abort()
  try{return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})}catch{return route.fulfill({status:404,body:''})}
}

test('an empty model account stops after the first reference photo, explains once and keeps every photo',{skip:!chromium,timeout:30000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block',locale:'zh-CN'})
  context.setDefaultTimeout(6500)
  const origin='http://localhost:47836',actions=[]
  const empty='AI 模型账户余额不足。请到当前所用模型服务的平台充值，或在 qiye-app 设置里换一个可用的模型，然后重试。'
  await context.route('**/*',async route=>{
    const {origin:host,pathname}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(pathname!=='/api/studio')return serveStudioFile(route,pathname)
    actions.push(route.request().postDataJSON().action)
    return route.fulfill({status:402,json:{error:empty}})
  })
  const page=await context.newPage()
  await page.goto(origin+'/seed')
  const id=await page.evaluate(async()=>{
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const {fresh,saveProject}=await import('/projects.mjs')
    await saveWriterPreference('fixture',true)
    const p=fresh();p.brief='元旦广告'
    await saveProject(p)
    localStorage.setItem('frame-studio-active',p.id)
    return p.id
  })
  // 启动时页面会重画几次：等加载停下再选文件，否则选中的输入框可能已被换掉
  await page.goto(origin+'/studio',{waitUntil:'networkidle'})
  const buffer=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')
  await page.locator('#briefPhotoInput').setInputFiles([1,2,3].map(i=>({name:'图'+i+'.png',mimeType:'image/png',buffer})))
  await page.getByText(empty+'（参考图已保留，还没有识别。）',{exact:true}).waitFor()
  assert.deepEqual(actions,['identifyReference'])
  const photos=await page.evaluate(async id=>(await import('/projects.mjs')).getProject(id).then(async p=>(await import('/brief-product.mjs')).briefPhotos(p)),id)
  assert.deepEqual(photos.map(photo=>[photo.fileName,photo.issue]),[1,2,3].map(i=>['图'+i+'.png',empty]))
})
