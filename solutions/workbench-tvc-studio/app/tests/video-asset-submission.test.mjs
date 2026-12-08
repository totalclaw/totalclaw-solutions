import test from 'node:test'
import assert from 'node:assert/strict'
import {applyReviews,magiVideoPrompt,videoPrompt,saveVideoPrompt} from '../public/video-prompts.mjs'
import {appearanceReviewVersion} from '../public/asset-appearance.mjs'
import {verifiedMarkRegionVersion} from '../public/brief-product.mjs'
import {soundTracks,soundSignature} from '../public/soundtrack.mjs'
import {advanceStoryboard,authorizeStoryboard,storyboardPlan} from '../public/storyboard-frames.mjs'
import {lookSignature} from '../public/character-looks.mjs'

for(const provider of ['libtv','sample']){
  test(provider+' submits high-end clips with only the selected narration and effects and keeps that decision on the finished clip',async t=>{
    const local=provider==='libtv'
    for(const [key,value] of Object.entries({
      document:{documentElement:{hasAttribute:()=>local}},indexedDB:{open:()=>({})},localStorage:{getItem:()=>null}
    })){
      const original=Object.getOwnPropertyDescriptor(globalThis,key)
      Object.defineProperty(globalThis,key,{configurable:true,value})
      t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key]})
    }
    const {prepareSample,submitSample,fetchSample}=await import('../public/sample-videos.mjs?premium='+provider)
    const requests=[]
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const request=JSON.parse(init.body)
      requests.push(request)
      if(request.action===provider+'File')return new Response(new Blob(['video'],{type:'video/mp4'}))
      if(request.action===provider+'Status')return Response.json({status:'done',taskId:request.input.taskId})
      return Response.json({status:request.action===provider+'Run'?'submitted':'quoted',credits:1})
    })
    const shot={id:'shot',title:'袖口',visual:'模特抬手。',duration:4}
    const model={id:'model',type:'character',name:'模特',shotIds:[shot.id],url:'model.png'}
    const project={id:'p',brief:'羽绒服广告',creativeCategory:'高端创意产品展示',shots:[shot],assets:[model],stories:[],duration:4,ratio:'9:16'}
    const prompt=['画面：模特抬手，袖口贴合手腕。','模特：“我来告诉你。”','旁白：轻盈随行。','配乐：弦乐渐强。','音效：面料摩擦声。'].join('\n')
    applyReviews(project,[{id:shot.id,assetIds:[model.id],prompt,defaultPrompt:prompt}])
    const tracks=soundTracks(project)
    assert.deepEqual(tracks.map(s=>s.key),['music','narration'])
    project.soundJobs={narration:{id:'narrator-take',state:'done',mediaKey:'n.wav',signature:soundSignature(tracks[1])},
      'voice:model':{id:'old-model-voice',state:'done',mediaKey:'model.wav'}}
    const save=async()=>{},read=async ref=>ref.url
    const frame=local?{frameId:'still',videoId:'first',image:'still.jpg',check(){},renewQuote:()=>crypto.randomUUID()}:undefined
    await prepareSample(project,shot,read,save,frame)
    const first=requests[0]
    assert.equal(first.action,provider+'Prepare')
    if(local){
      assert.deepEqual(first.input.voices,[{kind:'narration',taskId:'narrator-take'}])
      assert.match(first.input.prompt.split('\n\n---')[0],/\{\{Mixed 2\}\} 是旁白的音色参考/)
    }else assert.equal(first.input.voices,undefined)
    assert.match(first.input.prompt,/轻盈随行/)
    assert.match(first.input.prompt,/面料摩擦声/)
    assert.doesNotMatch(first.input.prompt,/我来告诉你|弦乐渐强/)
    assert.equal(shot.sample.narrationMode,'shot')
    project.narrationDisabled=true
    await prepareSample(project,shot,read,save,frame)
    const second=requests[1]
    assert.notEqual(second.requestId,first.requestId)
    assert.doesNotMatch(second.input.prompt,/轻盈随行|我来告诉你|弦乐渐强/)
    assert.match(second.input.prompt,/面料摩擦声/)
    assert.equal(shot.sample.narrationMode,'off')
    await submitSample(project,shot,shot.sample,save)
    project.narrationDisabled=false
    await fetchSample(shot,save)
    assert.equal(shot.video.narrationMode,'off')
    assert.equal(shot.video.speechReferenceVersion,1)
    assert.equal(shot.video.voiceTasks,'')
    assert.equal(shot.video.speechTextSignature,shot.sample.speechTextSignature)
    assert.equal(shot.video.externalNarration,undefined)
    assert.equal(shot.video.taskId,second.requestId)
    assert.deepEqual(requests.map(r=>r.action),['Prepare','Prepare','Run','Status','File'].map(s=>provider+s))
  })
}

test('only the two speaking actors and narrator get voice attachments, preserving all slot offsets and rejecting a changed take before billing',async t=>{
  for(const [key,value] of Object.entries({
    document:{documentElement:{hasAttribute:()=>true}},indexedDB:{open:()=>({})},localStorage:{getItem:()=>null}
  })){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]})
  }
  const {prepareSample,submitSample}=await import('../public/sample-videos.mjs?three-speakers')
  const shot={id:'scene',title:'听见',duration:5,voiceover:'旧文本。'}
  const assets=['阿青','小林','路人','展品'].map((name,i)=>({id:'asset'+i,name,type:i===3?'prop':'character',shotIds:[shot.id],url:'img'+i}))
  const p={id:'drama',creativeCategory:'剧情广告',brief:'展牌上展示“新品”',brandMarkSource:'展牌上展示“新品”',stories:[],shots:[shot],assets,duration:5,ratio:'16:9',
    soundEdits:{'voice:asset0':{line:'试音甲。'},'voice:asset1':{line:'试音乙。'},narration:{referenceOnly:true,userEdited:true,line:'试音丙。'}}}
  const prompt=['当前分镜的分段描述：','画面：阿青看向写着“新品”的展牌，轻声说：“旧对白”。',
    '本镜对白／旁白：阿青：请听。；小林：我听见了。；旁白：声音靠近。',
    '音效：门铃声，阿青：旧声。'].join('\n')
  applyReviews(p,[{id:shot.id,assetIds:assets.map(a=>a.id),prompt,defaultPrompt:prompt}])
  const specs=soundTracks(p).filter(spec=>spec.kind!=='music')
  assert.deepEqual(specs.map(spec=>spec.key),['voice:asset0','voice:asset1','narration'])
  p.soundJobs=Object.fromEntries(specs.map(spec=>[spec.key,{id:'audio-'+spec.key,state:'done',signature:soundSignature(spec),mediaKey:spec.key+'.wav'}]))
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const request=JSON.parse(init.body);calls.push(request)
    return Response.json({status:request.action==='libtvPrepare'?'quoted':'submitted',credits:1})
  })
  const read=async ref=>ref.url,save=async()=>{}
  await prepareSample(p,shot,read,save)
  const {references,voices,prompt:base}=calls[0].input
  const roleIndex=name=>references.findIndex(a=>a.name===name)+1
  assert.deepEqual(voices,[
    {taskId:'audio-voice:asset0',characterId:'asset0',imageIndex:roleIndex('阿青')},
    {taskId:'audio-voice:asset1',characterId:'asset1',imageIndex:roleIndex('小林')},
    {taskId:'audio-narration',kind:'narration'}
  ])
  const withExtras=magiVideoPrompt(base,references,true,[{kind:'logo',label:'底座标识',sourceIndex:roleIndex('展品')}])
  const [bindings,words]=withExtras.split(/\n\s*---\s*\n/u)
  assert.ok(bindings.includes('{{Mixed 7}} 是 {{Mixed '+roleIndex('阿青')+'}} 的音色参考'))
  assert.ok(bindings.includes('{{Mixed 8}} 是 {{Mixed '+roleIndex('小林')+'}} 的音色参考'))
  assert.ok(bindings.includes('{{Mixed 9}} 是旁白的音色参考'))
  assert.equal(words.trim(),'本镜配音台词：\n阿青：请听。\n小林：我听见了。\n画外旁白：声音靠近。')
  assert.doesNotMatch(withExtras,/试音[甲乙丙]|旧对白|旧文本|旧声/)
  assert.equal(shot.sample.voiceTasks,voices.map(v=>v.taskId).join(','))

  const first=shot.sample
  p.soundJobs['voice:asset1'].id='new-timbre'
  await assert.rejects(submitSample(p,shot,first,save),/参考资产已更新/)
  assert.equal(calls.length,1)
  await assert.rejects(prepareSample(p,shot,async ref=>{
    p.soundJobs['voice:asset1'].id='latest-timbre'
    return ref.url
  },save),/参考资产已更新/)
  assert.equal(calls.length,1)
  await prepareSample(p,shot,read,save)
  assert.equal(calls[1].input.prompt,base)
  assert.equal(calls[1].input.voices[1].taskId,'latest-timbre')
  assert.notEqual(calls[1].requestId,first.id)
  p.exportTracks={narration:false}
  await prepareSample(p,shot,read,save)
  const muted=calls[2].input.prompt
  assert.equal(calls[2].input.voices,undefined)
  assert.doesNotMatch(muted,/音色参考|旧对白|旧文本|旧声|请听。|我听见了|声音靠近|本镜配音台词/)
  assert.match(muted,/写着“新品”的展牌/)
  assert.match(muted,/门铃声/)
  saveVideoPrompt(p,shot,muted.replace('展牌','展台'))
  p.exportTracks.narration=true
  const edited=videoPrompt(p,shot)
  assert.match(edited,/阿青：请听。\n小林：我听见了。\n画外旁白：声音靠近。/)
  assert.match(edited,/写着“新品”的展台/)
  assert.doesNotMatch(edited,/旧声|旧对白|旧文本/)
})

test('an image replacement during preparation or confirmation never submits the retired video quote',async t=>{
  for(const [key,value] of Object.entries({
    document:{documentElement:{hasAttribute:()=>true}},
    indexedDB:{open:()=>({})},
    localStorage:{getItem:()=>null}
  })){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]})
  }
  const {prepareSample,submitSample}=await import('../public/sample-videos.mjs')
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const request=JSON.parse(init.body)
    calls.push(request)
    assert.ok(['libtvPrepare','libtvRun'].includes(request.action))
    return Response.json({status:request.action==='libtvPrepare'?'quoted':'submitted',credits:1})
  })
  const shot={id:'shot',title:'裙摆',visual:'模特转身。',duration:4}
  const asset={id:'dress',type:'prop',name:'吊带裙',description:'米白色吊带，不对称下摆。',custom:true,shotIds:[shot.id]}
  const project={id:'film',shots:[shot],assets:[asset],stories:[],brief:'裙子广告',duration:4,ratio:'9:16'}
  function replaceImage(revision){
    const url=revision+'.jpg'
    Object.assign(asset,{imageRevision:revision,url,markPhoto:{image:url,markRegionVersion:verifiedMarkRegionVersion,markRegions:[]}})
  }
  function review(){
    const prompt='米白色不对称裙摆随转身轻摆。'
    applyReviews(project,[{id:shot.id,assetIds:[asset.id],prompt,defaultPrompt:prompt,appearanceReviewVersion}],shot.id)
  }
  const read=async ref=>ref.url
  const save=async()=>{}
  replaceImage('first');review()
  await assert.rejects(prepareSample(project,shot,async ref=>{
    const old=ref.url
    replaceImage('second')
    return old
  },save),/参考资产已更新/)
  assert.equal(calls.length,0)

  review()
  await prepareSample(project,shot,read,save)
  const expired=shot.sample
  await assert.rejects(submitSample(project,shot,expired,async()=>replaceImage('third')),/参考资产已更新/)
  assert.equal(shot.sample,undefined)
  assert.deepEqual(calls.map(call=>call.action),['libtvPrepare'])

  review()
  await prepareSample(project,shot,read,save)
  const current=shot.sample
  assert.notEqual(current.id,expired.id)
  assert.equal(calls[1].input.references[0].image,'third.jpg')
  assert.deepEqual(calls[1].input.references[0],{id:'dress',name:'吊带裙',type:'prop',image:'third.jpg'})
  assert.equal(calls[1].input.prompt,calls[0].input.prompt)
  await assert.rejects(submitSample(project,shot,expired,save),/参考资产已更新/)
  assert.equal(shot.sample,current)
  await submitSample(project,shot,current,save)
  assert.deepEqual(calls.map(call=>call.action),['libtvPrepare','libtvPrepare','libtvRun'])
  assert.equal(calls[2].input.taskId,current.id)
})

test('a replacement jacket carries the same left-chest crop from the storyboard into the video and its numbered prompt',async t=>{
  for(const [key,value] of Object.entries({
    document:{documentElement:{hasAttribute:()=>true}},indexedDB:{open:()=>({})},localStorage:{getItem:()=>null}
  })){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]})
  }
  const {prepareSample,submitSample}=await import('../public/sample-videos.mjs?replacement-jacket')
  const mark={kind:'logo',label:'左胸白色「CALVIN KLEIN JEANS」字标',box:[.549,.393,.664,.427]}
  const shot={id:'snow',title:'雪线之上',visual:'模特穿着羽绒服站在雪坡，正面中景可见左胸。',duration:5}
  const assets=[
    {id:'actor',name:'模特 · 羽绒服',type:'character',url:'actor.png',look:{identity:'模特',order:1,wearableIds:['brief-ref-coat']}},
    {id:'snowfield',name:'阴天雪坡与开阔雪原',type:'scene',url:'scene.png'},
    {id:'brief-ref-coat',name:'羽绒服',type:'prop',url:'replacement-padded.png',custom:true,imageRevision:'replacement',
      description:'黑色连帽羽绒服。',descriptionSource:'photo',markPhoto:{image:'replacement-original.png',
        visibleMarks:[mark.label],markRegions:[mark],markRegionVersion:verifiedMarkRegionVersion}}
  ].map(asset=>({...asset,shotIds:[shot.id]}))
  assets[0].lookMatch={signature:lookSignature(assets[0],assets),approved:true}
  const project={id:'jacket-film',brief:'羽绒服广告',brandMarkSource:'',ratio:'9:16',shots:[shot],assets,stories:[],
    briefPhotos:[{id:'coat',number:1,kind:'product',name:'羽绒服',url:'retired.png',description:'衣袖绣有「OLD LABEL」字样。'}]}
  applyReviews(project,[{id:shot.id,assetIds:assets.map(a=>a.id),prompt:shot.visual,defaultPrompt:shot.visual,appearanceReviewVersion}])
  const read=async ref=>ref.url,save=async()=>{}
  function crop(image,region){
    assert.equal(image,'replacement-original.png')
    assert.deepEqual(region.box,mark.box)
    return 'current-chest-crop.png'
  }
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot))
  let still
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const request=JSON.parse(init.body);requests.push(request)
    assert.ok(['libtvPrepare','libtvRun'].includes(request.action))
    return Response.json({status:request.action==='libtvPrepare'?'quoted':'submitted',credits:1})
  })
  await advanceStoryboard(project,shot,run,{save,readReference:read,checkCurrent(){},projectName:'雪线之上',crop,
    selectReferences:async({assets})=>({assetIds:assets.map(a=>a.id)}),writeStill:async()=>({stillPrompt:shot.visual}),
    async call(action,input,{requestId}){
      assert.equal(action,'libtvImageSubmit');still=input
      return {taskId:requestId,status:'done'}
    },
    async makeVideo({frameId,videoId},check){
      await prepareSample(project,shot,read,save,{frameId,videoId,image:'finished-still.png',check},{crop})
      await submitSample(project,shot,shot.sample,save)
    }
  })
  assert.equal(run.phase,'complete')
  assert.deepEqual(requests.map(r=>r.action),['libtvPrepare','libtvRun'])
  const video=requests[0].input,owner=assets[2]
  assert.deepEqual(video.references.map(r=>r.image),still.references.slice(0,3).map(r=>r.image))
  assert.equal(still.references[3].markDetail.assetId,owner.id)
  assert.deepEqual(video.markDetails,[{assetId:owner.id,kind:mark.kind,label:mark.label,image:still.references[3].image,siteKey:mark.box.join(',')}])
  assert.equal(video.storyboardReference.frameId,run.frameId)
  assert.deepEqual(video.storyboardReference.markAssetIds,[owner.id])
  assert.equal(shot.sample.referenceCount,5)
  const finalPrompt=magiVideoPrompt(video.prompt,video.references,true,video.markDetails.map(detail=>({...detail,
    sourceIndex:video.references.findIndex(ref=>ref.id===detail.assetId)+1})))
  const anchors=finalPrompt.split(/\n\s*---\s*\n/u)[0]
  assert.match(anchors,/\{\{Mixed 4\}\} 是 \{\{Mixed 3\}\} 商品本体上的Logo细节图（左胸白色「CALVIN KLEIN JEANS」字标）/)
  assert.match(anchors,/分镜构图参考 \{\{Mixed 5\}\}/)
  assert.doesNotMatch(finalPrompt,/OLD LABEL|所有画面均不出现品牌名/)
})

test('a legacy single mark is rechecked and all bottle locations ride with the original and still, or generation stops before submission',async t=>{
  for(const [key,value] of Object.entries({
    document:{documentElement:{hasAttribute:()=>true}},indexedDB:{open:()=>({})},localStorage:{getItem:()=>null}
  })){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]})
  }
  const {prepareSample,submitSample}=await import('../public/sample-videos.mjs?mark-quote')
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const r=JSON.parse(init.body);calls.push(r)
    return Response.json({status:r.action==='libtvPrepare'?'quoted':'submitted'})
  })
  const cap={label:'瓶盖压印的圆形徽标',kind:'logo',box:[.45,.12,.53,.18]}
  const body={label:'瓶身正面的「ESSENCE」和容量文字',kind:'text',box:[.31,.48,.69,.63]}
  const photo={id:'bottle',kind:'product',number:1,name:'香水瓶',url:'bottle.jpg',description:'透明香水瓶。',markRegions:[cap]}
  const bottle={id:'brief-ref-bottle',type:'prop',name:'晨雾香氛',url:photo.url,custom:true,shotIds:['shot']}
  const shot={id:'shot',duration:5,title:'瓶身',visual:'完整香水瓶正面入画。',framing:'整瓶正面'}
  const p={id:'project',brief:'给晨雾香氛拍广告',brandMarkSource:'',briefPhotos:[photo],assets:[bottle],shots:[shot],stories:[],ratio:'9:16'}
  const {saveBriefProductNames}=await import('../public/brief-product.mjs')
  saveBriefProductNames(p,{[bottle.id]:bottle.name})
  const review=(prompt=shot.visual)=>applyReviews(p,[{id:shot.id,prompt,assetIds:p.assets.map(a=>a.id)}])
  review()
  const read=async a=>a.url,save=async()=>{},frame={image:'still.jpg',frameId:'still',videoId:'first',check(){},renewQuote:()=>crypto.randomUUID()}
  await assert.rejects(prepareSample(p,shot,read,save,frame),/视觉识别/)
  shot.sample={id:frame.videoId,state:'quoted',bindingVersion:2}
  let writes=0,crops=0
  const options={async locate({image,asset,markCandidates}){assert.equal(image,photo.url);assert.equal(asset,bottle)
      assert.deepEqual(markCandidates,[cap]);return {markRegions:[cap,body],markRegionVersion:verifiedMarkRegionVersion}},
    async crop(image,descriptor){assert.equal(image,photo.url);crops++;return 'png:'+descriptor.box.join(',')},
    save:async()=>{writes++}}
  await prepareSample(p,shot,read,save,frame,options)
  const current=shot.sample,request=calls[0]
  assert.notEqual(current.id,'first')
  assert.equal(current.id,frame.videoId)
  assert.equal(writes,1);assert.equal(current.referenceCount,4)
  assert.deepEqual(request.input.references.map(ref=>ref.image),[photo.url])
  assert.equal(request.input.references[0].name,bottle.name)
  assert.ok(request.input.prompt.includes(bottle.name))
  assert.deepEqual(request.input.markDetails,[cap,body].map(r=>({assetId:bottle.id,kind:r.kind,label:r.label,image:'png:'+r.box.join(','),siteKey:r.box.join(',')})))
  assert.match(request.input.prompt,/ESSENCE/)
  assert.doesNotMatch(request.input.prompt,/所有画面均不出现品牌名/)
  assert.equal(request.input.storyboardReference.image,frame.image)
  await prepareSample(p,shot,read,save,frame,options)
  assert.equal(shot.sample.id,current.id)
  assert.equal(calls[1].requestId,request.requestId)
  photo.markRegions[0].box=[.25,.18,.34,.24]
  await assert.rejects(submitSample(p,shot,current,save),/参考资产已更新/)
  assert.equal(shot.sample,undefined)
  const used=crops
  for(let i=0;i<8;i++)p.assets.push({id:'extra'+i,type:'prop',name:'物品'+i,url:'extra'+i,shotIds:[shot.id]})
  review()
  await assert.rejects(prepareSample(p,shot,read,save,{...frame,videoId:'last'},options),/名额/)
  assert.equal(crops,used)
  assert.equal(shot.sample,undefined)
  p.assets=[bottle]
  review('静'.repeat(14900))
  await assert.rejects(prepareSample(p,shot,read,save,frame,options),/15000/)
  assert.deepEqual(calls.map(c=>c.action),['libtvPrepare','libtvPrepare'])
})
