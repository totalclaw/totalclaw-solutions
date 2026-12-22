import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

test('story narration that cannot fit is flagged in the editor, on the story and on the storyboard card',{skip:!chromium,timeout:45000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(8000)
  const origin='http://localhost:47861',errors=[]
  await context.route('**/*',async route=>{
    const {pathname,origin:host}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixture</title>'})
    if(pathname==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(pathname==='/local-session.js')return route.fulfill({contentType:'text/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[pathname.split('.').at(-1)]
    if(!type||!/^\/(?:(?:media|i18n)\/)?[a-z0-9-]+\.[a-z]+$/.test(pathname))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+pathname,import.meta.url))})
  })
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(origin+'/seed')
  await page.evaluate(async()=>{
    const {fresh,signature,storyContent,saveProject}=await import('/projects.mjs')
    const story={id:'story',title:'点亮',angle:'',summary:'点亮团队',script:'镜头1：面板亮起。\n旁白：“一句话交办。”'}
    const p={...fresh(),id:'lock-browser',stage:0,reachedStage:1,brief:'办公平台短片',duration:10,selected:'story',stories:[story],shotsStory:'story',shotsStoryContent:storyContent(story),
      shots:[{id:'shot-1',duration:4,title:'界面',visual:'面板亮起。',framing:'近景',lighting:'冷光',sound:'轻响',camera:'固定',keepNarration:true,
        voiceover:'旁白：日常办公、企业级工作流、企业业务智能体，仅需一句话下达任务指令。'}]}
    p.brandMarkSource='';p.brandMarkBrief=p.brief;p.storySignature=signature(p)
    await saveProject(p)
    localStorage.setItem('frame-studio-active',p.id)
  })
  const input=()=>page.evaluate(async()=>{
    const {getProject,hasCurrentShots,storyboardInput}=await import('/projects.mjs')
    const p=await getProject('lock-browser')
    return {story:storyboardInput(p).story,current:hasCurrentShots(p)}
  })
  const open=()=>page.locator('[data-action=editStory]').click()
  const save=async()=>{await page.locator('[data-action=saveStory]').click();await page.locator('#storyScript').waitFor({state:'hidden'})}
  const hint=page.locator('#storyNarrationHint'),line='仅需一句话下达任务指令，即可拿到最终结果。'
  await page.goto(origin+'/studio')
  await page.locator('[data-action=stage][data-value="1"]').click()
  assert.match(await page.locator('[data-long-narration]').innerText(),/本镜只有 4 秒/)
  await page.locator('[data-action=stage][data-value="0"]').click()
  assert.equal(await page.locator('.story-narration-long').count(),0)
  await open()
  assert.equal(await hint.innerText(),'')
  await page.locator('#storyScript').fill('镜头1：面板亮起。\n旁白：“'+line.repeat(3)+'”')
  assert.match(await hint.innerText(),/念完约需 \d+ 秒，全片 10 秒/)
  await save()
  const saved=await input()
  assert.ok(saved.story.script.includes(line.repeat(3)))
  assert.equal(saved.current,false)
  assert.match(await page.locator('.story-narration-long').innerText(),/念完约需 \d+ 秒/)
  if(process.env.SHOT_DIR)await page.locator('.storycard').screenshot({path:process.env.SHOT_DIR+'/story.png'})
  assert.deepEqual(errors,[])
})
