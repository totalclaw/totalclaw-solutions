import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {api} from '../../services/api.mjs'
import {storyboardJobs} from '../../local/storyboard-jobs.mjs'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

const cut=(id,duration,framing,visual,camera)=>({storyShotIds:[id],duration,framing,visual,camera,scene:'日间白棚'})
const cards=[
  [cut(1,4,'微距','白底上，黑色羽绒服胸口绗线形成山脊。','从衣侧快速横移至胸口绗线，减速停稳，让起伏的织纹清晰可见。')],
  [cut(2,2,'中景','阿宁把手臂伸入羽绒服的袖管，面料撑开后迅速回弹，蓬松度清晰可见。','固定'),cut(3,4,'领口近景','阿宁穿着同一件羽绒服站在白棚，拉高领口拉链，抬头看向镜头。','上摇')],
  [cut(4,3,'近景','模特抬手，衣身轮廓在侧光里展开。','拉远'),cut(5,2,'全景','同一模特转过身，剪影定格。','固定')]
].map((cuts,i)=>({id:'shot-'+(i+1),title:['绗线','袖口与领口','轮廓'][i],duration:cuts.reduce((sum,c)=>sum+c.duration,0),
  visual:cuts.map(c=>c.visual).join(' '),framing:cuts[0].framing,camera:cuts[0].camera,lighting:'左侧柔光',
  stillPrompt:cuts[0].visual+'左侧柔光映在织纹上，后景柔化。',
  direction:{impact:'突出衣料轮廓。',performance:'衣身自然垂落。',contrast:'侧光勾勒织纹。',composition:'留出明亮后景。',
    cut:i===0?'沿绗线横移，最后轻微上摇到领口切出。':'在轮廓清晰的瞬间切出。',detail:'保留绗线起伏。',flow:'空气平静。'},
  voiceover:'无对白',sound:'布料摩擦',cuts,beats:cuts.map(c=>({...c,blocking:'主体居中。',avoid:'避免穿模。',constraint:'光向连续。',sound:'布料摩擦。',intent:'展示衣料。'}))}))

test('regenerating a five-shot story opens three cards with editable cut times that survive reload and reach the video prompt',{skip:!chromium,timeout:45000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(8000)
  const origin='http://localhost:47835'
  const calls=[],errors=[],writerCalls=[]
  const directory=await mkdtemp(join(tmpdir(),'frame-browser-cuts-'))
  t.after(()=>rm(directory,{recursive:true,force:true}))
  const jobs=storyboardJobs(directory),submitted=new Set(),secondCard=Promise.withResolvers()
  t.after(()=>secondCard.resolve())
  const shortVoice='旁白：袖口回弹，轻轻贴腕。'
  let failTiming=false
  // Exercise the local job store, storyboard writer and review validators.
  // Only the external text provider is replaced.
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const input=JSON.parse(messages[1].content)
    if(input.narrationEdits){
      writerCalls.push('timing')
      assert.deepEqual(input.narrationEdits.map(({id,duration})=>[id,duration]),[['shot-2',6]])
      const revised={shots:[{id:'shot-2',voiceover:shortVoice}]}
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(revised)}}]})
    }
    assert.equal(input.story.premiumTreatment,'inUse')
    const phase=input.shotCountRange?'plan':input.shots?'review':'draft'
    writerCalls.push(phase)
    if(phase==='draft'&&input.schedule[0].id==='shot-2')await secondCard.promise
    assert.equal(messages.length,2,'a valid motion must not trigger a provider repair')
    const result=phase==='plan'?{productShowcase:true,plan:cards.map((card,i)=>({
      duration:card.duration,event:card.title,move:['横移','俯仰','拉远'][i],detail:i===0?card.visual:'',cuts:card.cuts
    }))}:{shots:input.schedule.map(s=>{
      const card=cards.find(card=>card.id===s.id)
      if(phase==='draft'&&s.id==='shot-2')return {...card,voiceover:'旁白：'+line,wardrobeChanges:[{identity:'阿宁',before:'白色内搭',after:'黑色羽绒服'}]}
      // The director corrects the wardrobe here and signs off on the draft's narration.
      if(phase==='review')return {...card,voiceover:input.shots.find(shot=>shot.id===s.id).voiceover}
      return card
    })}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  await context.route('**/*',async route=>{
    const {pathname,origin:host}=new URL(route.request().url())
    if(host!==origin)return route.abort()
    if(pathname==='/api/storyboard-jobs'){
      const body=route.request().postDataJSON()
      if(body.action==='start'&&!submitted.has(body.jobId)){
        calls.push(['shots',body.input.story.script])
        submitted.add(body.jobId)
      }
      try{return route.fulfill({json:await jobs(body)})}
      catch(error){return route.fulfill({status:error.status||500,json:{error:error.message}})}
    }
    if(pathname==='/api/studio'){
      const {action,input}=route.request().postDataJSON()
      calls.push([action,input.story?.script])
      if(action==='shotDirections'&&failTiming)return route.fulfill({status:503,json:{error:'文本服务暂时不可用。'}})
      if(action==='assets'){
        assert.equal(input.shots[1].voiceover,shortVoice)
        return route.fulfill({json:{inventoryReviewed:true,assets:[]}})
      }
      if(action!=='shots'&&action!=='shotDirections')return route.fulfill({status:400,json:{error:'Unexpected '+action}})
      const response=await api(new Request(route.request().url(),{method:'POST',body:route.request().postData(),headers:{
        'content-type':'application/json',accept:'application/x-ndjson',origin
      },signal:AbortSignal.timeout(6000)}))
      const body=await response.text()
      for(const event of body.trim().split('\n').map(line=>JSON.parse(line)))if(event.error)errors.push(event.error)
      return route.fulfill({status:response.status,contentType:response.headers.get('content-type'),body})
    }
    if(pathname==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixture</title>'})
    if(pathname==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(pathname==='/local-session.js')return route.fulfill({contentType:'text/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[pathname.split('.').at(-1)]
    if(!type||!/^\/(?:(?:media|i18n)\/)?[a-z0-9-]+\.[a-z]+$/.test(pathname))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+pathname,import.meta.url))})
  })
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  const line='轻轻伸展，温度随行。'
  const script=cards.flatMap(card=>card.cuts).map(c=>'镜头'+c.storyShotIds[0]+'：'+c.visual+
    (c.storyShotIds[0]===2?'旁白：“'+line+'”':'')).join('\n')
  await page.goto(origin+'/seed')
  await page.evaluate(async script=>{
    const {fresh,signature,saveProject}=await import('/projects.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const p={...fresh(),id:'cuts-browser',stage:0,reachedStage:1,brief:'黑色羽绒服 TVC，全片用白棚拍摄。',duration:15,selected:'story',
      stories:[{id:'story',category:'高端创意产品展示',premiumTreatment:'inUse',title:'黑与白',summary:'羽绒服的轻与暖',script}],shotsStory:'story',shots:[{id:'old',duration:15,title:'旧镜头'}]}
    p.brandMarkSource='';p.brandMarkBrief=p.brief;p.storySignature=signature(p)
    await saveProject(p)
    await saveWriterPreference('fixture',true)
    localStorage.setItem('frame-studio-active',p.id)
  },script)
  await page.goto(origin+'/studio')
  await page.getByText('方案 01 · 产品使用展示',{exact:true}).waitFor()
  await page.locator('[data-action="editStory"]').click()
  await page.locator('#storyTitle').fill('黑与白 · 上身展示')
  await page.locator('[data-action="saveStory"]').click()
  await page.locator('[data-action="shots"]').click()
  await page.locator('[data-action="confirmAction"]').click()
  const status=page.locator('.workspace-status .busy[role="status"]')
  async function expectPartialProgress(){
    await status.filter({hasText:'已完成 1 / 3 镜'}).waitFor()
    assert.equal(await status.count(),1)
    assert.match(await status.innerText(),/正在/)
    assert.equal(await page.locator('#storyboard-progress, article.shot').count(),0)
  }
  await expectPartialProgress()
  await page.reload()
  await expectPartialProgress()
  assert.equal(submitted.size,1)
  secondCard.resolve()
  await page.locator('[data-action="assets"]').waitFor()
  assert.equal(await status.count(),0)
  const card=page.locator('article.shot').nth(1)
  await card.locator('.shot-cuts').waitFor()
  assert.equal(await page.locator('article.shot').count(),3)
  assert.match(await card.innerText(),/2–6 秒/)
  const savedChanges=await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    return (await getProject('cuts-browser')).shots[1].wardrobeChanges
  })
  assert.equal(savedChanges,undefined)
  await card.locator('[data-action="editShot"]').click()
  await page.locator('#shot-cut-0-duration').fill('1')
  await page.locator('[data-action="saveShot"]').click()
  await page.getByText('卡内镜头时长合计须等于生成卡时长。',{exact:true}).waitFor()
  await page.locator('#shot-cut-1-duration').fill('5')
  const edited='手掌抚平身上羽绒服的左袖，露出细密绗线。'
  await page.locator('#shot-cut-0-visual').fill(edited)
  await page.locator('[data-action="saveShot"]').click()
  await card.getByText(edited,{exact:true}).waitFor()
  await page.reload()
  await card.locator('.shot-cuts').waitFor()
  assert.match(await card.innerText(),/1–6 秒/)
  const result=await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    const {reviewInput,defaultVideoPrompt,magiVideoPrompt}=await import('/video-prompts.mjs')
    const p=await getProject('cuts-browser'),shot=p.shots[1]
    return {treatment:reviewInput(p).story.premiumTreatment,firstPrompt:defaultVideoPrompt(p,p.shots[0]),
      ids:p.shots.flatMap(s=>s.cuts.flatMap(c=>c.storyShotIds)),durations:p.shots.map(s=>s.duration),
      cuts:reviewInput(p).shots[1].cuts,prompt:magiVideoPrompt(defaultVideoPrompt(p,shot),0,true)}
  })
  assert.deepEqual(result.ids,[1,2,3,4,5])
  assert.equal(result.treatment,'inUse')
  assert.match(result.firstPrompt,/快速横移至胸口绗线，减速停稳/)
  assert.deepEqual(result.durations,[4,6,5])
  assert.deepEqual(result.cuts.map(c=>c.duration),[1,5])
  assert.ok(result.prompt.includes(edited))
  assert.ok(result.prompt.includes(line))
  assert.doesNotMatch(result.prompt,/白色内搭|整个穿脱过程不出现全身或半身/)
  assert.match(result.prompt,/1–6 秒[\s\S]*剪辑：硬切/)
  assert.match(result.prompt,/第一个镜头的起始画面/)
  assert.deepEqual(calls,[['shots',script.replace(/\n(?=镜头)/g,'\n\n')]])
  assert.deepEqual(writerCalls,['plan','draft','review','draft','review','draft','review'])
  assert.deepEqual(errors,[])

  // Both short sentences fit in six seconds, but the card needs one line
  // of narration. Reloading the saved edit must not call the writer.
  await card.locator('[data-action="editShot"]').click()
  await page.locator('#shot-voiceover').fill('旁白：袖口回弹。抬手自如。')
  await page.locator('[data-action="saveShot"]').click()
  await page.locator('#shot-voiceover').waitFor({state:'hidden'})
  await page.reload()
  await page.locator('[data-action="refineDirections"]').waitFor()
  assert.equal(calls.length,1)
  failTiming=true
  await page.locator('[data-action="assets"]').click()
  await page.getByText('文本服务暂时不可用。',{exact:true}).waitFor()
  assert.deepEqual(calls.slice(1).map(([action])=>action),['shotDirections'])
  failTiming=false
  await page.locator('[data-action="assets"]').click()
  await page.getByText('资产生成',{exact:true}).first().waitFor()
  await page.waitForFunction(async()=>{
    const {getProject}=await import('/projects.mjs')
    return (await getProject('cuts-browser')).stage===2
  })
  const saved=await page.evaluate(async()=>{
    const {getProject}=await import('/projects.mjs')
    return (await getProject('cuts-browser')).shots[1]
  })
  assert.equal(saved.voiceover,shortVoice)
  assert.deepEqual(saved.cuts,result.cuts)
  assert.deepEqual(calls.slice(1).map(([action])=>action),['shotDirections','shotDirections','assets'])
  assert.deepEqual(writerCalls,['plan','draft','review','draft','review','draft','review','timing'])
  assert.deepEqual(errors,[])
})
