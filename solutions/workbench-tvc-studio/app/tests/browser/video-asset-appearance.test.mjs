import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {reviewVideoPrompts} from '../../services/prompt-review.mjs'
import {api} from '../../services/api.mjs'

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

// Exercise the actual selection endpoint and its evidence checks, replacing
// only the remote model. The browser still reads and sends its saved test key.
function mockStillReader(t,stillPrompt,evidence){
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const {stillPrompt:text,assets}=JSON.parse(messages[1].content)
    assert.equal(text,stillPrompt)
    assert.deepEqual(assets.map(a=>a.id).sort(),Object.keys(evidence).sort())
    const bindings=assets.map(a=>({id:a.id,evidence:evidence[a.id]}))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({bindings})}}]})
  })
  return async payload=>{
    assert.ok(payload.credentials?.apiKey)
    const result=await api(new Request('http://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}))
    const json=await result.json()
    assert.ok(result.ok,json.error)
    return json
  }
}

async function serveStudio(context,origin,mockApi,errors){
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname
    if(url.origin!==origin)return route.abort()
    if(path.startsWith('/api/')){
      try{
        const result=await mockApi(path,route.request().postDataJSON())
        return await route.fulfill(Buffer.isBuffer(result)?{contentType:'image/png',body:result}:{json:result})
      }
      catch(error){errors.push(error.message);return route.fulfill({status:500,json:{error:error.message}})}
    }
    if(path==='/seed')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Test fixture</title>'})
    if(path==='/studio')return route.fulfill({contentType:'text/html',body:await readFile(new URL('../../local/studio.html',import.meta.url))})
    if(path==='/local-session.js')return route.fulfill({contentType:'application/javascript',body:''})
    const type={mjs:'application/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'}[path.split('.').at(-1)]
    if(!type||!/^\/(?:media\/)?[a-z-]+\.[a-z]+$/.test(path))return route.abort()
    return route.fulfill({contentType:type,body:await readFile(new URL('../../public'+path,import.meta.url))})
  })
}

test('step five uses the edited appearance for an internal storyboard and submits the shot after one confirmation',{skip:!chromium,timeout:70000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(6000)
  const origin='http://localhost:47834',requests=[],errors=[]
  const observed='米白色吊带裙，不对称下摆自然垂落。'
  const freshAction='米白色不对称裙摆随转身轻荡',oldAction='红色充满画面',custom='机位再停留半拍'
  const oldPalette='红色仅作为零星点缀，由人物携带的视觉元素入画',freshPalette='用米白裙面的明暗交代人物转身'
  const savedEdit='最后半秒保留地平线'
  const still='9:16 画幅，高端商业服装摄影。米白色吊带裙侧腰的褶裥清晰可见，裙摆下沿映着沙丘的金色反光，远处地平线上方悬着红色风筝。'
  const selectReferences=mockStillReader(t,still,{dunes:'沙丘的金色反光',dress:'米白色吊带裙侧腰的褶裥清晰可见',kite:'远处地平线上方悬着红色风筝'})
  let frameId,frameImage
  const releaseFrame=Promise.withResolvers()
  async function mockApi(path,payload){
    const {action,input}=payload
    requests.push({action,input})
    if(path==='/api/studio'&&action==='identifyAssetPhoto'){
      assert.match(input.image,/^data:image\//)
      return {name:'吊带裙',description:observed,details:'侧腰褶裥',style:''}
    }
    if(path==='/api/studio'&&action==='reviewPrompts'){
      assert.equal(input.assets[0].description,observed)
      assert.deepEqual(input.shots[0].appearanceAssetIds,['dress'])
      return reviewVideoPrompts(input,(_o,_rules,request,_budget,parse)=>{
        if(request.lines){
          const keep=[],changes=[]
          for(const {line,text} of request.lines){
            if(request.phase==='finalAppearance'&&text.includes(oldPalette))changes.push({line,edits:[{from:oldPalette,to:freshPalette}]})
            else if(text.includes(oldAction))changes.push({line,edits:[{from:oldAction,to:freshAction}]})
            else keep.push(line)
          }
          return parse({keep,changes})
        }
        assert.doesNotMatch(request.targets[0].draft,/红纱长裙/)
        return parse({shots:[{id:'turn',subjects:[{assetId:'dress',name:'吊带裙',type:'prop',direction:'焦点跟随下摆。'},
          {assetId:'dunes',name:'沙丘',type:'scene',direction:'地平线入画。'},
          {assetId:'kite',name:'风筝',type:'prop',direction:'保留风筝的轮廓。'}],patches:[]}]})
      })
    }
    if(path==='/api/libtv'&&action==='libtvAuth')return {state:'connected'}
    if(path==='/api/studio'&&action==='stillPrompt'){
      assert.equal(input.shot.id,'turn')
      assert.equal(input.assets.find(a=>a.id==='dress').description,observed)
      assert.deepEqual(input.assets.map(a=>a.id),['dunes','dress','kite'])
      assert.ok(input.reviewedPrompt.includes(savedEdit))
      return {stillPrompt:still}
    }
    if(path==='/api/studio'&&action==='stillReferences')return selectReferences(payload)
    if(path==='/api/libtv'&&action==='libtvImageSubmit'){
      assert.equal(input.mode,'storyboard')
      assert.equal(input.prompt,still)
      assert.equal(input.confirmed,true)
      assert.deepEqual(input.references.map(ref=>[ref.id,ref.name,ref.image]),[['dunes','沙丘',photo],['dress','吊带裙',photo],['kite','风筝',photo]])
      assert.deepEqual(input.storyboardBindings,{assetIds:['dunes','dress','kite'],markSites:[]})
      assert.doesNotMatch(input.prompt,/红色充满画面|红纱长裙/)
      frameId=payload.requestId
      return {taskId:frameId,status:'submitted'}
    }
    if(path==='/api/libtv'&&action==='libtvImageStatus'){
      assert.equal(input.taskId,frameId)
      await releaseFrame.promise
      return {taskId:frameId,status:'done'}
    }
    if(path==='/api/libtv'&&action==='libtvImageFile'){
      assert.equal(input.taskId,frameId)
      return Buffer.from(frameImage.split(',')[1],'base64')
    }
    if(path==='/api/libtv'&&action==='libtvPrepare')return {status:'quoted'}
    if(path==='/api/libtv'&&action==='libtvRun')return {status:'submitted'}
    if(path==='/api/libtv'&&action==='libtvStatus')return {status:'submitted'}
    throw new Error('Unexpected request: '+action)
  }
  await serveStudio(context,origin,mockApi,errors)
  const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(origin+'/seed')
  const photo=await page.evaluate(async({oldAction,oldPalette,custom})=>{
    const {fresh,saveProject,saveMedia,signature}=await import('/projects.mjs')
    const {soundTracks,soundSignature}=await import('/soundtrack.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const {defaultVideoPrompt,shotAssetSignature,videoReferences}=await import('/video-prompts.mjs')
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=4
    const ctx=canvas.getContext('2d');ctx.fillStyle='ivory';ctx.fillRect(0,0,4,4)
    const photo=canvas.toDataURL()
    const p={...fresh(),id:'appearance-browser-test',stage:4,reachedStage:4,confirmed:true,brief:'沙丘裙装广告',brandMarkSource:'',duration:5,
      stories:[{id:'story',title:'沙丘转身'}],selected:'story',shotsStory:'story',featuredItemsReviewed:true,inventoryReviewed:true,narrationDisabled:true,
      assets:[{id:'dress',type:'prop',name:'吊带裙',description:'红纱长裙',url:photo,imageRevision:'redraw-2',
        appearanceUpdatedAt:1,appearanceHistory:['红纱长裙'],shotIds:['turn']},
        {id:'dunes',type:'scene',name:'沙丘',description:'沙丘的地平线。',style:'视觉风格：沙色调。\n美术基调：'+oldPalette+'。\n明度：迎光面偏亮。\n远近关系：前景为沙脊波纹细沙，中景为女孩与沙丘斜面，远景为层叠沙丘与天空。',url:photo,shotIds:['turn']},
        {id:'kite',type:'prop',name:'风筝',description:'红色菱形纸面',url:photo,shotIds:['turn']}],
      shots:[{id:'turn',title:'转身',duration:5,visual:'天边保留红色夕阳。'+oldAction+'。',lighting:oldPalette+'。',camera:'机位固定。'}]}
    p.storySignature=signature(p)
    const shot=p.shots[0],oldPrompt=defaultVideoPrompt(p,shot)
    const edited=oldPrompt.replace('风筝，红色菱形纸面','风筝，红色菱形纸面。让风筝线先掠过焦面。')
    const assetIds=videoReferences(p,shot).map(a=>a.id)
    shot.promptDraft={text:edited+'\n\n---\n\n用户补充：'+custom+'。',assetIds}
    shot.review={version:1,prompt:shot.promptDraft.text,defaultPrompt:oldPrompt,assetSignature:shotAssetSignature(p,shot),assetIds}
    const mediaKey=p.id+'/music'
    p.soundJobs={music:{id:'fixture-music',state:'done',mediaKey,signature:soundSignature(soundTracks(p)[0])}}
    await saveMedia(mediaKey,new Blob(['fixture'],{type:'audio/wav'}))
    await saveProject(p)
    await saveWriterPreference('isolated-fixture',true)
    localStorage.setItem('frame-studio-active',p.id)
    return photo
  },{oldAction,oldPalette,custom})
  await page.goto(origin+'/studio')
  await page.locator('[data-action="editVideoPrompt"]').click()
  const textarea=page.locator('#videoPromptText')
  function assertAppearance(text){
    assert.ok(text.includes(freshAction))
    assert.ok(text.includes('红色夕阳'))
    assert.ok(text.includes(observed))
    assert.ok(text.includes('侧腰褶裥'))
    assert.ok(text.includes('风筝，红色菱形纸面'))
    assert.ok(text.includes(freshPalette))
    assert.ok(text.includes('明度：迎光面偏亮'))
    assert.ok(!text.includes(oldPalette))
    assert.doesNotMatch(text,/红色充满画面|红纱长裙/)
  }
  const edited=await textarea.inputValue().catch(async error=>{
    throw new Error([error.message,...errors,...await page.getByRole('alert').allTextContents()].join('\n'))
  })
  assertAppearance(edited)
  assert.ok(edited.includes(custom))
  assert.ok(edited.includes('让风筝线先掠过焦面'))
  await page.locator('#modal [data-action="resetVideoPrompt"]').click()
  const restored=await textarea.inputValue()
  assertAppearance(restored)
  assert.ok(!restored.includes(custom))
  assert.ok(!restored.includes('让风筝线先掠过焦面'))
  await page.locator('#modal [data-action="close"]').last().click()
  await page.locator('[data-action="editVideoPrompt"]').click()
  await textarea.fill(edited+'\n\n---\n\n用户补充：'+savedEdit+'。')
  await page.locator('#modal [data-action="saveVideoPrompt"]').click()
  await textarea.waitFor({state:'hidden'})
  await page.reload()

  frameImage=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=9;canvas.height=16
    const pen=canvas.getContext('2d');pen.fillStyle='navy';pen.fillRect(0,0,9,16)
    return canvas.toDataURL()
  })
  await page.clock.install()
  await page.locator('[data-action="oneVideo"]').click()
  const dialog=page.locator('#modal')
  await dialog.getByText(/分镜参考图/).first().waitFor()
  assert.equal(requests.filter(r=>r.action==='libtvImageSubmit'||r.action==='libtvRun').length,0)
  const requestFor=action=>page.waitForRequest(req=>req.url()===origin+'/api/libtv'&&req.postDataJSON().action===action,{timeout:45000})
  const frameRequested=requestFor('libtvImageSubmit')
  await dialog.locator('[data-action="confirmAction"]').click()
  await frameRequested
  await page.locator('.video-wait').waitFor()
  assert.equal(requests.filter(r=>r.action==='libtvPrepare').length,0)
  const prepared=requestFor('libtvPrepare'),submitted=requestFor('libtvRun')
  releaseFrame.resolve()
  await page.clock.fastForward(31000)
  const {input,requestId}=(await prepared).postDataJSON()
  assert.equal(input.storyboardReference.image,frameImage)
  assert.doesNotMatch(input.prompt,/国际4A水准|为本镜确定一个值得停留的画面/)
  assert.equal(requests.filter(r=>r.action==='libtvImageSubmit').length,1)
  assert.equal(requests.filter(r=>r.action==='stillPrompt').length,1)
  assert.equal(requests.filter(r=>r.action==='libtvImageFile').length,1)
  assertAppearance(input.prompt)
  assert.ok(input.prompt.includes(custom))
  assert.ok(input.prompt.includes(savedEdit))
  assert.ok(input.prompt.includes('让风筝线先掠过焦面'))
  assert.deepEqual(input.references,[{id:'dunes',type:'scene',name:'沙丘',image:photo},{id:'dress',type:'prop',name:'吊带裙',image:photo},{id:'kite',type:'prop',name:'风筝',image:photo}])
  const receipt=(await submitted).postDataJSON().input
  assert.equal(receipt.taskId,requestId)
  assert.equal(receipt.confirmed,true)
  await page.locator('.flowstep[data-value="2"]').click()
  assert.equal(await page.locator('.assetcard').count(),3)
  await page.locator('[data-action="editAsset"][data-value="dunes"]').click()
  const sceneStyle=await page.locator('#assetStyle').inputValue()
  assert.match(sceneStyle,/前景为沙脊波纹细沙，中景为沙丘斜面，远景为层叠沙丘与天空/)
  assert.doesNotMatch(sceneStyle,/女孩|人物|零星点缀/)
  assert.equal(requests.filter(r=>r.action==='identifyAssetPhoto').length,1)
  assert.equal(requests.filter(r=>r.action==='reviewPrompts').length,2)
  assert.deepEqual(errors,[])
})

test('an earbud-only still omits a later video character and binds the case wordmark crop even when its surface is outside the final frame',{skip:!chromium,timeout:35000},async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'}),origin='http://localhost:47834'
  const requests=[],errors=[],productId='brief-ref-buds'
  const logo={label:'充电盒正面深灰色「vivo」字标',kind:'logo',box:[.25,.43,.56,.62]}
  const led={label:'充电盒正面「vivo」字标上方的绿色小圆点指示灯',kind:'text',box:[.35,.12,.41,.2]}
  const blank={label:'盒身侧缘细小刻字',kind:'text',box:[.75,.2,.82,.3]}
  const still='商业微距摄影。单只黑色入耳式耳机填满画面，耳柄底端的弧面和边缘高光清晰，深蓝色渐变背景中冷光渐暗。'
  const selectReferences=mockStillReader(t,still,{'young-man':'',room:'深蓝色渐变背景中冷光渐暗',[productId]:'单只黑色入耳式耳机填满画面'})
  const done=Promise.withResolvers()
  let original,verifiedCrop,frameId
  await serveStudio(context,origin,async(path,payload)=>{
    const {action,input,requestId}=payload
    requests.push(action)
    if(path==='/api/studio'&&action==='identifyAssetPhoto'){
      assert.equal(input.regionsOnly,true)
      assert.ok(input.markCandidates.some(r=>r.label===logo.label))
      assert.match(input.markOverview,/^data:image\/jpeg;base64,/u)
      return {markRegions:[logo,blank]}
    }
    if(path==='/api/studio'&&action==='verifyProductMarkCrops'){
      assert.deepEqual(input.crops.map(c=>c.region.label),[logo.label,blank.label])
      assert.ok(input.crops.every(c=>c.image.startsWith('data:image/png;base64,')))
      const hasDarkInk=await page.evaluate(async images=>Promise.all(images.map(async url=>{
        const image=new Image()
        image.src=url
        await image.decode()
        const canvas=document.createElement('canvas')
        canvas.width=image.naturalWidth
        canvas.height=image.naturalHeight
        const ctx=canvas.getContext('2d')
        ctx.drawImage(image,0,0)
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i]<65&&pixels[i+1]<75&&pixels[i+2]<90)return true
        }
        return false
      })),input.crops.map(c=>c.image))
      assert.deepEqual(hasDarkInk,[true,false])
      verifiedCrop=input.crops[0].image
      return {accepted:[0],rejected:[1],recrop:[]}
    }
    if(action==='stillPrompt')return {stillPrompt:still}
    if(action==='stillReferences')return selectReferences(payload)
    if(action==='libtvAuth')return {state:'connected'}
    if(action==='libtvImageSubmit'){
      assert.deepEqual(input.references.filter(ref=>!ref.markDetail).map(ref=>ref.id),['room',productId])
      assert.equal(input.references.length,3)
      const [,product,detail]=input.references
      assert.equal(product.id,productId)
      assert.equal(product.image,original)
      assert.equal(detail.image,verifiedCrop)
      assert.deepEqual(detail.markDetail,{assetId:productId,kind:logo.kind,label:logo.label,siteKey:logo.box.join(',')})
      assert.deepEqual(input.storyboardBindings,{assetIds:['room',productId],markSites:[{assetId:productId,siteKey:logo.box.join(',')}]})
      frameId=requestId
      return {taskId:frameId,status:'done'}
    }
    if(action==='libtvImageFile'){
      assert.equal(input.taskId,frameId)
      return Buffer.from(original.split(',')[1],'base64')
    }
    if(action==='libtvPrepare'){
      assert.deepEqual(input.references.map(r=>r.id),['young-man','room',productId])
      assert.equal(input.references.at(-1).image,original)
      assert.deepEqual(input.markDetails,[{assetId:productId,kind:logo.kind,label:logo.label,siteKey:logo.box.join(','),image:verifiedCrop}])
      assert.equal(input.storyboardReference.id,'storyboard-shot-1')
      return {status:'quoted'}
    }
    if(action==='libtvRun'){done.resolve();return {status:'submitted'}}
    if(action==='libtvStatus')return {status:'submitted'}
    throw new Error('Unexpected request: '+action)
  },errors)
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(origin+'/seed')
  original=await page.evaluate(async({logo,led,productId})=>{
    const {fresh,saveProject,saveMedia,signature}=await import('/projects.mjs')
    const {soundTracks,soundSignature}=await import('/soundtrack.mjs')
    const {defaultVideoPrompt,shotAssetSignature,videoReferences}=await import('/video-prompts.mjs')
    const {saveWriterPreference}=await import('/writer-key.mjs')
    const canvas=document.createElement('canvas')
    canvas.width=320;canvas.height=180
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#7a93a3';ctx.fillRect(0,0,320,180)
    ctx.fillStyle='#2b3440';ctx.font='31px sans-serif';ctx.fillText('vivo',84,107)
    ctx.fillStyle='lime';ctx.beginPath();ctx.arc(120,29,5,0,Math.PI*2);ctx.fill()
    const image=canvas.toDataURL('image/png'),name='真无线耳机及充电盒',visual='前景为单只耳机，随后切到青年男性将充电盒正面朝向镜头。'
    ctx.fillStyle='navy';ctx.fillRect(0,0,320,180)
    const room=canvas.toDataURL('image/png')
    ctx.fillStyle='ivory';ctx.fillRect(0,0,320,180)
    const actor=canvas.toDataURL('image/png')
    const p={...fresh(),id:'legacy-logo-browser',brief:'真无线耳机广告',duration:5,stage:4,reachedStage:4,brandMarkSource:'',
      featuredItemsReviewed:true,inventoryReviewed:true,confirmed:true,narrationDisabled:true,
      stories:[{id:'story',title:'冷光'}],selected:'story',shotsStory:'story',
      briefPhotos:[{number:1,id:'buds',kind:'product',fileName:'buds.png',url:image,name,description:logo.label,markRegionVersion:2,markRegions:[logo,led]}],
      assets:[{id:productId,type:'prop',name,url:image,description:logo.label,custom:true,shotIds:['shot-1']},
        {id:'young-man',type:'character',name:'青年男性',url:actor,description:'黑色短发。',shotIds:['shot-1']},
        {id:'room',type:'scene',name:'冷蓝无缝棚景',url:room,description:'深蓝渐变和冷光。',shotIds:['shot-1']}],
      shots:[{id:'shot-1',title:'机身',visual,framing:'耳柄微距',duration:5}]}
    p.storySignature=signature(p)
    const [shot]=p.shots,prompt=defaultVideoPrompt(p,shot)
    shot.review={version:1,defaultPrompt:prompt,prompt,assetIds:videoReferences(p,shot).map(ref=>ref.id),assetSignature:shotAssetSignature(p,shot)}
    const mediaKey=p.id+'/music'
    p.soundJobs={music:{id:'music',state:'done',mediaKey,signature:soundSignature(soundTracks(p)[0])}}
    await saveMedia(mediaKey,new Blob(['fixture'],{type:'audio/wav'}))
    await saveProject(p)
    await saveWriterPreference('fixture',true)
    localStorage.setItem('frame-studio-active',p.id)
    return image
  },{logo,led,productId})
  await page.goto(origin+'/studio')
  await page.locator('[data-action="oneVideo"]').click()
  assert.ok(!requests.includes('libtvImageSubmit'))
  await page.locator('#modal [data-action="confirmAction"]').click()
  await Promise.race([done.promise,page.waitForFunction(()=>document.querySelector('[role="alert"]')?.textContent,{},{timeout:10000}).then(()=>{throw Error('Video not submitted')})])
    .catch(async err=>{throw Error([err.message,...errors,...await page.getByRole('alert').allTextContents()].join('\n'))})
  assert.deepEqual(requests.filter(a=>['identifyAssetPhoto','verifyProductMarkCrops','libtvImageSubmit','libtvPrepare','libtvRun'].includes(a)),
    ['identifyAssetPhoto','verifyProductMarkCrops','libtvImageSubmit','libtvPrepare','libtvRun'])
  assert.equal(requests.filter(a=>a==='stillReferences').length,1)
  const photo=await page.evaluate(async()=>{const {getProject}=await import('/projects.mjs');return (await getProject('legacy-logo-browser')).briefPhotos[0]})
  assert.deepEqual(photo.markRegions,[logo])
  assert.ok(photo.markRegionVersion>2)
  assert.deepEqual(errors,[])
})
