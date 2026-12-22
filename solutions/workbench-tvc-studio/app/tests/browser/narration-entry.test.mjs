import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

async function openProject(t,{lines=[],voiceovers=lines.map(line=>line?'旁白：'+line:'无旁白'),characters=[],
  brief='耳机高端商业广告',soundStage=false,disabled=false,videoStage=false,oldNarration,writer}){
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(6500)
  const origin='http://localhost:47834',requests=[],errors=[]
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname
    if(url.origin!==origin)return route.abort()
    if(path==='/api/studio'){
      const {action}=route.request().postDataJSON()
      requests.push(action)
      if(action==='narration'&&writer)return writer(route,requests.length)
      return route.fulfill({status:500,json:{error:'Unexpected '+action}})
    }
    if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
    if(!type||!/^\/(?:(?:media|i18n)\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
  })
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(origin+'/seed')
  await page.evaluate(async({voiceovers,characters,brief,soundStage,disabled,videoStage,oldNarration})=>{
    const {fresh,saveProject,saveMedia,signature}=await import('/projects.mjs')
    const {narrationInput,soundTracks,soundSignature}=await import('/soundtrack.mjs')
    const {videoReferences,shotAssetSignature}=await import('/video-prompts.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const stage=videoStage?4:soundStage||disabled?3:2
    const p={...fresh(),stage,reachedStage:stage,duration:16,brief,
      stories:[{id:'story',title:'听见'}],selected:'story',shotsStory:'story',
      inventoryReviewed:true,featuredItemsReviewed:true,lookInventoryVersion:1,confirmed:stage>=3,
      shots:voiceovers.map((voiceover,index)=>({id:'s'+index,title:'耳机 '+index,duration:8,
        visual:characters.length?characters.join('、')+'入画，镜头切至耳机特写。':'耳机特写。',voiceover,
        review:{version:voiceovers.length===1?1:3,assetIds:[],prompt:'当前分镜的分段描述：\n本镜对白／旁白：'+voiceover}}))}
    p.assets=characters.map((name,index)=>({id:'actor'+index,type:'character',name,description:'办公室职员',
      details:'白色上衣',style:'写实',url:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',shotIds:p.shots.map(shot=>shot.id)}))
    if(characters.length){
      for(const shot of p.shots){
        const refs=videoReferences(p,shot)
        Object.assign(shot.review,{defaultPrompt:shot.review.prompt,assetIds:refs.map(ref=>ref.id),
          assetSignature:shotAssetSignature(p,shot,refs),coverage:{opening:'人物中景',closing:'耳机特写'}})
      }
      const key='voice:'+p.assets.at(-1).id,mediaKey=p.id+'/audio/'+key
      p.soundEdits={[key]:{line:'旧项目保存的试音。',style:'自然、轻声'}}
      p.soundJobs={[key]:{id:'old-audio',state:'done',mediaKey,signature:JSON.stringify({key,referenceOnly:true,line:p.soundEdits[key].line})}}
      await saveMedia(mediaKey,new Blob(['archived voice'],{type:'audio/wav'}))
    }
    p.storySignature=signature(p)
    if(disabled){
      p.narrationDisabled=true
      p.narrationPreferenceAtToggle='auto'
      p.soundEdits={narration:{source:JSON.stringify(narrationInput(p)),line:'',style:'',compactStyle:true}}
    }
    if(videoStage){
      const key=p.id+'/audio/music'
      p.soundJobs={music:{id:'music',state:'done',signature:soundSignature(soundTracks(p)[0]),mediaKey:key}}
      await saveMedia(key,new Blob(['music'],{type:'audio/wav'}))
    }
    if(oldNarration){
      const spec={...soundTracks(p).find(s=>s.key==='narration'),...oldNarration}
      const mediaKey=p.id+'/audio/narration'
      p.soundEdits={...p.soundEdits,narration:{...oldNarration,referenceOnly:true,compactStyle:true}}
      p.soundJobs={...p.soundJobs,narration:{id:'saved-narration',state:'done',signature:soundSignature(spec),mediaKey}}
      await saveMedia(mediaKey,new Blob(['old audition'],{type:'audio/wav'}))
    }
    await saveProject(p)
    await saveWriterPreference('isolated-fixture',true)
    localStorage.setItem('frame-studio-active',p.id)
  },{voiceovers,characters,brief,soundStage,disabled,videoStage,oldNarration})
  await page.goto(origin+'/studio')
  return {page,card:page.locator('[data-track="narration"]'),requests,errors}
}

test('first entry shows reviewed narration immediately, and reopening retains the edited draft without calling the writer',{skip:!chromium,timeout:30000},async t=>{
  const lines=['光影之间，舒适自有轮廓。','无感佩戴，自在聆听。']
  const {page,card,requests,errors}=await openProject(t,{lines})
  await page.locator('[data-action="confirmAssets"]').click()
  await card.getByRole('heading',{name:'选择音色',exact:true}).waitFor()
  const copy=card.getByLabel('音色文案'),style=card.getByLabel('朗读风格')
  const count=page.locator('[data-voice-count]')
  assert.equal(await count.innerText(),'当前启用 1 种音色')
  assert.equal(await copy.inputValue(),lines[0])
  assert.equal(await copy.getAttribute('maxlength'),'20')
  assert.equal(await style.getAttribute('maxlength'),'100')
  assert.ok((await style.inputValue()).trim())
  assert.ok(await card.getByRole('button',{name:'生成旁白音色',exact:true}).isEnabled())
  const edited='让每一声都更近。'
  await copy.fill(edited)
  const direction='选用温暖清亮的女声，语速舒展，音量适中，开场带一点笑意，最后两个字轻轻收住。'
  await style.fill(direction)
  await card.locator('[data-action="disableNarration"]').click()
  await card.getByText('已关闭',{exact:true}).waitFor()
  assert.equal(await count.innerText(),'当前启用 0 种音色')
  await card.locator('[data-action="enableNarration"]').click()
  assert.equal(await count.innerText(),'当前启用 1 种音色')
  assert.equal(await copy.inputValue(),edited)
  await page.reload()
  assert.equal(await copy.inputValue(),edited)
  assert.equal(await style.inputValue(),direction)
  assert.deepEqual(requests,[])
  assert.deepEqual(errors,[])
})

test('an existing audition can adopt the professional read without changing copy or submitting audio',{skip:!chromium,timeout:30000},async t=>{
  const oldNarration={line:'光影之间，舒适自有轮廓。',style:'声音放近，像只说给一个人听，前半句轻带，后半句稍稍落稳'}
  const {page,card,requests}=await openProject(t,{lines:[oldNarration.line],soundStage:true,oldNarration})
  const style=card.getByLabel('朗读风格')
  assert.equal(await style.inputValue(),oldNarration.style)
  await card.getByRole('button',{name:'应用专业配音风格'}).click()
  const suggested=await style.inputValue()
  assert.notEqual(suggested,oldNarration.style)
  assert.equal(await card.getByLabel('音色文案').inputValue(),oldNarration.line)
  await card.getByText('上版录音（仅试听）',{exact:true}).waitFor()
  await page.reload()
  assert.equal(await style.inputValue(),suggested)
  assert.equal(await card.locator('audio').count(),1)
  assert.deepEqual(requests,[])
})

test('enabling a legacy empty draft gives an immediate short sample and manual rewriting can retry',{skip:!chromium,timeout:30000},async t=>{
  const draft={line:'自在入耳，听见细节。',style:'轻快清晰，收尾舒缓'}
  const {page,card,requests,errors}=await openProject(t,{lines:['听见清晨。',''],disabled:true,writer:(route,attempt)=>attempt===1
    ?route.fulfill({status:503,json:{error:'暂时无法编写配音。'}}):route.fulfill({json:draft})})
  await card.getByRole('heading',{name:'选择音色',exact:true}).waitFor()
  assert.deepEqual(requests,[])
  await card.locator('[data-action="enableNarration"]').click()
  assert.ok((await card.getByLabel('音色文案').inputValue()).trim())
  assert.deepEqual(requests,[])
  await card.locator('[data-action="writeNarration"]').click()
  await card.getByRole('alert').waitFor()
  assert.deepEqual(requests,['narration'])
  await card.locator('[data-action="writeNarration"]').click()
  const copy=card.getByLabel('音色文案')
  await page.waitForFunction(line=>document.querySelector('[data-sound-key="narration"][data-sound-field="line"]')?.value===line,draft.line)
  assert.equal(await card.getByLabel('朗读风格').inputValue(),draft.style)
  await page.reload()
  assert.equal(await copy.inputValue(),draft.line)
  assert.deepEqual(requests,['narration','narration'])
  assert.deepEqual(errors,[])
})

test('a slow writer leaves the draft editable and its late reply cannot replace what the user wrote',{skip:!chromium,timeout:30000},async t=>{
  const started=Promise.withResolvers(),release=Promise.withResolvers(),delivered=Promise.withResolvers()
  const {page,card,requests,errors}=await openProject(t,{lines:['听见清晨。',''],disabled:true,writer:async route=>{
    started.resolve()
    await release.promise
    await route.fulfill({json:{line:'模型的旧稿。',style:'轻松自然'}})
    delivered.resolve()
  }})
  t.after(()=>release.resolve())
  await card.locator('[data-action="enableNarration"]').click()
  await card.locator('[data-action="writeNarration"]').click()
  await started.promise
  await card.getByRole('button',{name:'正在编写…'}).waitFor()
  const copy=card.getByLabel('音色文案'),style=card.getByLabel('朗读风格')
  const myCopy='听见，便心动。',myStyle='轻声慢读，句末放缓'
  assert.ok(await copy.isEditable())
  assert.ok(await style.isEditable())
  await copy.fill(myCopy)
  await style.fill(myStyle)
  assert.ok(await card.getByRole('button',{name:'重新生成',exact:true}).isEnabled())
  assert.ok(await card.getByRole('button',{name:'生成旁白音色',exact:true}).isEnabled())
  release.resolve()
  await delivered.promise
  await page.evaluate(async({myCopy,myStyle})=>{
    const {getProject}=await import('/projects.mjs')
    const id=localStorage.getItem('frame-studio-active'),deadline=Date.now()+5000
    while(Date.now()<deadline){
      const saved=(await getProject(id)).soundEdits.narration
      if(saved.line===myCopy&&saved.style===myStyle)return
      await new Promise(resolve=>setTimeout(resolve,20))
    }
    throw new Error('Manual narration was not saved')
  },{myCopy,myStyle})
  assert.equal(await copy.inputValue(),myCopy)
  await page.reload()
  assert.equal(await copy.inputValue(),myCopy)
  assert.equal(await style.inputValue(),myStyle)
  assert.deepEqual(requests,['narration'])
  assert.deepEqual(errors,[])
})

test('the video speech switch works before generating any voice reference and persists on reload',{skip:!chromium,timeout:30000},async t=>{
  const {page,requests,errors}=await openProject(t,{lines:['听见细节。'],videoStage:true})
  const toggle=page.getByRole('checkbox',{name:'旁白和角色声音',exact:true})
  assert.ok(await toggle.isChecked())
  await toggle.uncheck()
  await page.waitForFunction(async()=>{
    const {getProject}=await import('/projects.mjs')
    return (await getProject(localStorage.getItem('frame-studio-active'))).exportTracks?.narration===false
  })
  await page.reload()
  assert.equal(await toggle.isChecked(),false)
  await toggle.check()
  assert.ok(await toggle.isChecked())
  assert.deepEqual(requests,[])
  assert.deepEqual(errors,[])
})

const speakerCases=[
  {name:'a premium product spot with a silent wearer and narration',brief:'耳机高端商业广告',
    characters:['耳机佩戴者'],voiceovers:['旁白：冷光中，一枚温润鹅卵石。','无旁白'],expected:['narration']},
  {name:'dialogue from two speakers alongside a silent actor',brief:'办公室里的交谈',characters:['小齐','阿青','同事'],
    voiceovers:['小齐：听到了吗？','阿青：听见了。'],expected:['voice:actor0','voice:actor1']},
  {name:'one speaker and a separate narrator across shots',brief:'办公室里的交谈',characters:['小齐','同事'],
    voiceovers:['旁白：清晨，新的工作开始。','小齐：早上好。'],expected:['narration','voice:actor0']},
  {name:'a silent cast with sound effects and subtitles only',brief:'办公室里的交谈',characters:['小齐'],
    voiceovers:['无对白，无旁白。','音效：提示音。\n字幕：欢迎回来。'],expected:[]}
]
for(const {name,expected,...setup} of speakerCases){
  test('step four only offers the scripted voice references for '+name,{skip:!chromium,timeout:30000},async t=>{
    const {page,requests,errors}=await openProject(t,{...setup,soundStage:true})
    const trackKeys=async()=>{
      await page.locator('[data-track="music"]').waitFor()
      assert.equal(await page.locator('[data-voice-count]').innerText(),'当前启用 '+expected.length+' 种音色')
      return page.locator('[data-track]:not([data-track="music"])').evaluateAll(cards=>cards.map(card=>card.dataset.track).sort())
    }
    assert.deepEqual(await trackKeys(),expected)
    await page.reload()
    assert.deepEqual(await trackKeys(),expected)
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
  })
}
