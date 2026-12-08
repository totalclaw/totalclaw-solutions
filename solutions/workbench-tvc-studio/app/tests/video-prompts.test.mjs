import test from 'node:test'
import {framePair} from './fixtures/cut-frames.mjs'
import assert from 'node:assert/strict'
import {appearanceReviewVersion} from '../public/asset-appearance.mjs'
import {verifiedMarkRegionVersion} from '../public/brief-product.mjs'
import {legacyVideoRole,storyboardFrameDirection,premiumImageDirection} from '../public/creative-direction.mjs'
import {applyReviews,defaultVideoPrompt,magiVideoPrompt,missingWornProductRefs,videoPrompt,saveVideoPrompt,videoReferences,needsVideo,canRegenerateVideo,reviewInput,flagPreviousDirection,reviewedShot,reviewPendingShots,shotAssetSignature} from '../public/video-prompts.mjs'
import {cutTimeline,validateShotCuts} from '../public/shot-cuts.mjs'
import {shotBrandContext} from '../public/shot-brand.mjs'
import {alignShotDirection,directionFields,shotDirection,updateStoryboardShot,withShotDirection} from '../public/shot-direction.mjs'
import {reviewVideoPrompts} from '../services/prompt-review.mjs'
import {lookSignature} from '../public/character-looks.mjs'

function project(){
  const shot={id:'a',title:'醒来',duration:6,visual:'男孩睁开眼睛。起身望向窗户。',sound:'鸟鸣',framing:'中景',camera:'推近',lighting:'柔和晨光',voiceover:'无对白'}
  const assets=[['scene','卧室','层高3米'],['prop','闹钟','铜制表盘'],['character','男孩','身高1米']].map(([type,name,description])=>({type,id:type,name,description,details:'',style:'定格动画',shotIds:['a']}))
  return {shots:[shot,{...shot,id:'b',title:'窗外'}],assets}
}

function mockBrowser(t,isLocal){
  const prior=Object.fromEntries(['document','indexedDB','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{hasAttribute:isLocal}}})
  Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>({})}})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}})
  t.after(()=>{for(const [key,desc] of Object.entries(prior)){if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key]}})
}

function photographedInscription(photo,label){
  return {
    async locate({image}){
      assert.equal(image,photo.url)
      return {markRegionVersion:verifiedMarkRegionVersion,markRegions:[{label,kind:'logo',box:[.56,.39,.65,.41]}]}
    },
    async crop(image){assert.equal(image,photo.url);return 'chest-logo.png'}
  }
}

test('the editor and the LIBTV request keep only this shot’s photographed wordmark, including on a wearer and after a legacy review',async t=>{
  mockBrowser(t,()=>true)
  const mark='左胸白色“CALVIN KLEIN JEANS”字标'
  const coat={id:'jacket',kind:'product',number:1,name:'黑色羽绒服',description:'横向绗缝，'+mark+'。',url:'original-jacket.jpg'}
  const watch={id:'watch',kind:'product',number:2,name:'黑色腕表',description:'表盘印有“TIME HOUSE”字样。',url:'unused-watch.jpg'}
  const shot={id:'a',title:'胸前织物',duration:4,visual:'模特正面站立，左胸及领口入画。',framing:'正面胸部近景',camera:'固定',voiceover:'无对白'}
  const item={id:'brief-ref-jacket',type:'prop',name:coat.name,description:'羽绒服',url:coat.url,custom:true,shotIds:['a']}
  const actor={id:'actor',type:'character',name:'模特',description:'模特面向镜头。',look:{identity:'模特',state:'羽绒服',order:1,wearableIds:[item.id]},url:'actor.jpg',shotIds:['a']}
  const project={id:'studio',brief:'用图1的羽绒服拍广告',brandMarkSource:'',briefPhotos:[coat,watch],assets:[actor,item],ratio:'9:16',shots:[shot],stories:[]}
  actor.lookMatch={signature:lookSignature(actor,project.assets),approved:true}
  const oldRule='\n\n---\n\n画面品牌规范：所有画面均不出现品牌名、Logo、商标。'
  const oldPrompt='资产图锚定：\n角色 模特 的参考图是 {{Mixed 1}} （模特的参考图）\n道具 黑色羽绒服 的参考图是 {{Mixed 2}} （黑色羽绒服的参考图）\n\n---\n\n模特面向镜头，沿用原来的光线。'+oldRule
  applyReviews(project,[{id:shot.id,assetIds:[actor.id,item.id],prompt:oldPrompt,defaultPrompt:oldPrompt}])
  for(const text of [videoPrompt(project,shot),defaultVideoPrompt(project,shot)]){
    assert.match(text,/CALVIN KLEIN JEANS/)
    assert.match(text,/左胸/)
    assert.match(text,/白色/)
    assert.doesNotMatch(text,/所有画面均不出现品牌名|TIME HOUSE/)
  }
  const receipt=shot.review
  saveVideoPrompt(project,shot,videoPrompt(project,shot))
  assert.equal(shot.review,receipt)
  saveVideoPrompt(project,shot,videoPrompt(project,shot)+'\n\n保留袖口的光线。')
  assert.match(videoPrompt(project,shot),/保留袖口的光线/)
  const edited=videoPrompt(project,shot)
  applyReviews(project,[{id:shot.id,assetIds:[actor.id,item.id],prompt:edited,defaultPrompt:oldPrompt}])
  const input=reviewInput(project),packet=input.assets.find(a=>a.id===item.id)
  assert.equal(packet.productPhotoId,item.id)
  assert.doesNotMatch(JSON.stringify(input),/original-jacket\.jpg|unused-watch\.jpg/)
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    assert.equal(action,'libtvPrepare')
    assert.deepEqual(input.references.map(ref=>ref.image),[actor.url,coat.url])
    assert.deepEqual(input.markDetails,[{assetId:item.id,label:mark,kind:'logo',image:'chest-logo.png',siteKey:'0.56,0.39,0.65,0.41'}])
    assert.match(input.prompt,/CALVIN KLEIN JEANS/)
    assert.match(input.prompt,/保留袖口的光线/)
    assert.doesNotMatch(input.prompt,/所有画面均不出现品牌名|TIME HOUSE/)
    return Response.json({status:'quoted'})
  })
  const {prepareSample}=await import('../public/sample-videos.mjs?product-lettering')
  await prepareSample(project,shot,a=>a.url,async()=>{},undefined,photographedInscription(coat,mark))
  const original=shotAssetSignature(project,shot)
  coat.description='黑色横向绗缝。'
  assert.notEqual(shotAssetSignature(project,shot),original)
  assert.equal(reviewedShot(project,shot),false)
  item.url='replacement.jpg'
  assert.equal(reviewInput(project).assets.find(a=>a.id===item.id).productPhotoId,null)
})

test('video review and the provider retain the replacement upload’s own lettering, surface and owner',()=>{
  const old='左胸灰色「OLD CO」字标',current='右胸白色「NORTH LAB」刺绣字标'
  const original={id:'coat',kind:'product',number:1,name:'连帽羽绒服',description:old,url:'first-upload.jpg'}
  const asset={id:'brief-ref-coat',type:'prop',name:original.name,shotIds:['coat-shot'],description:'黑色哑光绗缝',details:'胸口有刺绣',
    url:'padded-asset.jpg',custom:true,descriptionSource:'photo',markPhoto:{image:'replacement-original.jpg',
      markRegionVersion:verifiedMarkRegionVersion,markRegions:[{label:current,kind:'text',box:[.3,.2,.5,.25]}]}}
  const scene={id:'roof',type:'scene',name:'天台',shotIds:['coat-shot'],url:'rooftop.jpg'}
  const front={duration:2,storyShotIds:[1],visual:'羽绒服面向镜头，右胸处光线掠过。',camera:'缓推',framing:'胸前特写'}
  const back={duration:2,storyShotIds:[2],visual:'羽绒服背面绗缝充满画面。',camera:'横移',framing:'背面近景'}
  const shot={id:'coat-shot',title:'正反面',duration:4,cuts:[front,back],visual:front.visual,voiceover:'无对白'}
  const p={brief:'拍摄图1的羽绒服广告。',brandMarkSource:'',assets:[asset,scene],briefPhotos:[original],shots:[shot],stories:[]}
  const manifest=reviewInput(p),prop=manifest.assets.find(a=>a.id===asset.id)
  assert.deepEqual(prop.productPhotoMarks,[current])
  assert.equal(prop.productPhotoId,null)
  assert.doesNotMatch(JSON.stringify(manifest),/replacement-original\.jpg|padded-asset\.jpg/)
  const branded=shotBrandContext(manifest,manifest.shots[0],manifest.assets)
  assert.deepEqual(branded.cutMarks.map(c=>c.productMarks[0].observed),[[current],[]])
  assert.deepEqual(branded.cutMarks[1].productMarks[0].suppressed,[current])
  const prompt=videoPrompt(p,shot)
  const submitted=magiVideoPrompt(prompt,videoReferences(p,shot),true,[{label:current,kind:'text',sourceIndex:2}])
  assert.match(submitted,/\{\{Mixed 3\}\} 是 \{\{Mixed 2\}\} 商品本体上的文字细节图（右胸白色「NORTH LAB」刺绣字标）/)
  assert.match(submitted,/0–2 秒：[^\n]*右胸白色「NORTH LAB」刺绣字标/)
  assert.match(submitted,/2–4 秒：保持该段原取景，画外标识不入画/)
  assert.doesNotMatch(submitted,/OLD CO/)
  asset.markPhoto={...asset.markPhoto,markRegions:[]}
  assert.deepEqual(reviewInput(p).assets.find(a=>a.id===asset.id).productPhotoMarks,[])
  assert.doesNotMatch(videoPrompt(p,shot),/OLD CO|NORTH LAB/)
  delete asset.markPhoto // Earlier replacement records kept their original only in url.
  asset.description=current
  assert.deepEqual(reviewInput(p).assets.find(a=>a.id===asset.id).productPhotoMarks,[current])
})

test('the first crop scan of a replacement can finish during still or video preparation without expiring its review',async t=>{
  mockBrowser(t,()=>true)
  const {prepareSample}=await import('../public/sample-videos.mjs?first-replacement-scan')
  const {authorizeStoryboard,advanceStoryboard,storyboardPlan}=await import('../public/storyboard-frames.mjs')
  const label='右胸白色「NORTH LAB」刺绣字标'
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    assert.equal(action,'libtvPrepare')
    requests.push(input)
    return Response.json({status:'quoted'})
  })
  for(const stage of ['分镜图','视频','换图','编辑提示词']){
    const shot={id:'s',duration:4,title:'刺绣',visual:'黑色羽绒服正面，中近景拍摄胸前绗缝。',voiceover:'无对白'}
    const coat={id:'coat',name:'羽绒服',type:'prop',custom:true,descriptionSource:'photo',description:'黑色绗缝羽绒服。',
      shotIds:[shot.id],url:'padded.jpg',markPhoto:{image:'current-original.jpg'}}
    const p={id:'film',assets:[coat],shots:[shot],stories:[],brief:'羽绒服广告',brandMarkSource:'',ratio:'9:16'}
    applyReviews(p,[{id:shot.id,assetIds:[coat.id],prompt:shot.visual,defaultPrompt:shot.visual,appearanceReviewVersion}])
    const receipt=shot.review
    const callsBefore=requests.length
    let scans=0
    const scan={async locate({image}){
      scans++
      assert.equal(image,'current-original.jpg')
      if(stage==='换图')coat.markPhoto.image='replaced-during-scan.jpg'
      if(stage==='编辑提示词')saveVideoPrompt(p,shot,videoPrompt(p,shot)+'\n\n改用俯视镜头。')
      return {markRegionVersion:verifiedMarkRegionVersion,markRegions:[{label,kind:'text',box:[.3,.2,.5,.25]}]}
    },async crop(image){assert.equal(image,'current-original.jpg');return 'cropped-wordmark.png'}}
    const prepare=storyboard=>prepareSample(p,shot,a=>a.url,async()=>{},storyboard,scan)
    if(stage==='换图'||stage==='编辑提示词'){
      await assert.rejects(prepare(),/已更换|已更新/)
      assert.equal(requests.length,callsBefore)
      continue
    }
    if(stage==='分镜图'){
      const run=authorizeStoryboard(shot,storyboardPlan(p,shot))
      await advanceStoryboard(p,shot,run,{checkCurrent(){},save:async()=>{},projectName:'羽绒服测试',
        writeStill:async()=>({stillPrompt:shot.visual}),selectReferences:async()=>({assetIds:[coat.id]}),
        markOptions:scan,crop:scan.crop,readReference:async a=>a.url,
        async call(action,input,{requestId}){
          assert.equal(action,'libtvImageSubmit')
          assert.match(input.prompt,/右胸白色「NORTH LAB」刺绣字标/)
          assert.deepEqual(input.references.map(r=>r.image),[coat.url,'cropped-wordmark.png'])
          return {taskId:requestId,status:'done'}
        },makeVideo:(run,check)=>prepare({image:'frame.jpg',frameId:run.frameId,videoId:run.videoId,check})})
    }else await prepare()
    assert.equal(scans,1)
    assert.equal(shot.review,receipt)
    assert.equal(shot.sample.assetSignature,receipt.assetSignature)
    assert.equal(reviewedShot(p,shot),true)
    assert.equal(shot.sample.state,'quoted')
    assert.equal(requests.length,callsBefore+1)
    assert.equal(requests.at(-1).markDetails[0].assetId,coat.id)
    assert.match(requests.at(-1).prompt,/右胸白色「NORTH LAB」刺绣字标/)
    coat.markPhoto.image='another-original.jpg'
    assert.equal(reviewedShot(p,shot),false,'the original pixels changed under the same display image')
  }
})

test('card cuts retain authored boundaries and coverage through editing, review and the provider prompt',()=>{
  const p=project(),shot=p.shots[0]
  const first={duration:2,storyShotIds:[1],visual:'男孩在床边拿起闹钟。',framing:'中景',camera:'固定'}
  const second={duration:4,storyShotIds:[2],visual:'铜表盘秒针经过刻度。',framing:'特写',camera:'微距侧移'}
  shot.cuts=validateShotCuts([first,second],6)
  shot.beats=[{...first,sound:'闹铃响起'},{...second,sound:'旧的秒针声'}]
  const original=defaultVideoPrompt(p,shot)
  assert.match(original,/0–2 秒\n剪辑：切入\n画面：男孩在床边拿起闹钟。\n景别：中景/)
  assert.match(original,/2–6 秒\n剪辑：硬切\n画面：铜表盘秒针经过刻度。\n景别：特写/)
  assert.match(magiVideoPrompt(original,3,true),/分镜构图参考 \{\{Mixed 4\}\}：仅锚定本卡第一个镜头/)
  assert.deepEqual(reviewInput(p).shots[0].cuts,shot.cuts)
  assert.throws(()=>validateShotCuts([first,second],5),/合计/)
  assert.throws(()=>validateShotCuts([first,{...second,storyShotIds:[1]}],6),/重复/)
  assert.throws(()=>validateShotCuts([first,{...second,camera:' '}],6),/景别和运镜/)
  assert.throws(()=>validateShotCuts([first,second,first,second],12),/1–3/)
  shot.promptDraft={assetIds:[],text:original.replace('音效：闹铃响起','音效：自选滴答声')}
  const before=shotAssetSignature(p,shot)
  const fields={duration:6,title:shot.title,visual:shot.visual,framing:shot.framing,camera:shot.camera,lighting:shot.lighting,sound:shot.sound,voiceover:shot.voiceover}
  updateStoryboardShot(shot,fields,shotDirection(shot),[{...first,duration:1},{...second,duration:5,visual:'指针尖端映出一道冷光。'}])
  assert.notEqual(shotAssetSignature(p,shot),before)
  assert.deepEqual(cutTimeline(shot.cuts).map(c=>[c.start,c.end,c.storyShotIds]),[[0,1,[1]],[1,6,[2]]])
  assert.match(shot.promptDraft.text,/1–6 秒\n剪辑：硬切\n画面：指针尖端映出一道冷光。/)
  assert.match(shot.promptDraft.text,/音效：自选滴答声/)
  assert.equal(shot.beats[0].sound,'闹铃响起')
  assert.equal(shot.beats[1].sound,undefined)
  const updated=reviewInput(p).shots[0]
  assert.equal(updated.cuts[1].duration,5)
  assert.equal(updated.cuts[1].visual,'指针尖端映出一道冷光。')
})

test('a reviewed two-cut LIBTV card keeps a chest inscription out of the back view',async t=>{
  mockBrowser(t,()=>true)
  const name='黑色连帽羽绒服',mark='左胸白色“CALVIN KLEIN JEANS”字标'
  const photo={id:'coat',kind:'product',number:1,name,description:mark,url:'coat.jpg'}
  const coat={id:'brief-ref-coat',name,type:'prop',custom:true,url:photo.url,shotIds:['a']}
  const cuts=[
    {duration:2,visual:'羽绒服背面朝向镜头，后背横绗线入画。',framing:'背面近景',camera:'固定'},
    {duration:2,visual:'切到羽绒服正面左胸。',framing:'左胸特写',camera:'固定'}
  ]
  const shot={id:'a',title:'衣料',duration:4,visual:'切换正反面展示绗缝。',cuts,voiceover:'无对白'}
  const p={id:'p',ratio:'9:16',brief:'羽绒服广告',brandMarkSource:'',briefPhotos:[photo],assets:[coat],shots:[shot],stories:[]}
  const old=defaultVideoPrompt(p,shot).replace(cuts[0].visual,cuts[0].visual+mark+'清晰可见。')
  applyReviews(p,[{id:shot.id,assetIds:[coat.id],prompt:old,defaultPrompt:old}])
  let captured
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    assert.equal(action,'libtvPrepare')
    captured=magiVideoPrompt(input.prompt,input.references,!!input.storyboardReference,input.markDetails.map(d=>({...d,sourceIndex:1})))
    return Response.json({status:'quoted'})
  })
  const {prepareSample}=await import('../public/sample-videos.mjs?hidden-chest-cut')
  await prepareSample(p,shot,a=>a.url,async()=>{},{image:'opening.jpg',videoId:'video',frameId:'still',check:()=>{}},photographedInscription(photo,mark))
  assert.match(captured,/分镜构图参考 \{\{Mixed 3\}\}/)
  const timeline=captured.split('当前分镜的分段描述：')[1]
  assert.doesNotMatch(timeline.split('2–4 秒')[0],/CALVIN KLEIN JEANS/)
  assert.match(timeline.slice(timeline.indexOf('2–4 秒')),/CALVIN KLEIN JEANS/)
})

test('swapping the edited front and rear cuts moves the lettering in the draft, opening still and submitted video',async t=>{
  mockBrowser(t,()=>true)
  const mark='左胸白色“CALVIN KLEIN JEANS”字标'
  const photo={id:'coat',kind:'product',number:1,name:'羽绒服',description:mark,url:'coat.jpg'}
  const coat={id:'brief-ref-coat',name:photo.name,type:'prop',custom:true,url:photo.url,shotIds:['a']}
  const cuts=[
    {duration:2,visual:'模特背对镜头。',framing:'后背近景',camera:'固定'},
    {duration:2,visual:'模特正面朝向镜头。',framing:'左胸特写',camera:'固定'}
  ]
  const shot={id:'a',duration:4,title:'衣料',visual:'展示羽绒服。',voiceover:'无对白',cuts}
  const p={id:'p',ratio:'9:16',brief:'羽绒服广告',brandMarkSource:'',briefPhotos:[photo],assets:[coat],shots:[shot],stories:[]}
  const original=defaultVideoPrompt(p,shot)
  const coverage={opening:{view:'背面',part:'后背'},closing:{view:'正面',part:'左胸'}}
  applyReviews(p,[{id:'a',assetIds:[coat.id],prompt:original,defaultPrompt:original,coverage}])
  const edited=videoPrompt(p,shot)
    .replace('画面：'+cuts[0].visual+'\n景别：'+cuts[0].framing,'画面：模特正面面向镜头。'+mark+'清晰可见。\n景别：左胸特写')
    .replace('画面：'+cuts[1].visual+'\n景别：'+cuts[1].framing,'画面：模特背对镜头。'+mark+'清晰可见。\n景别：后背近景')
  const assertSwapped=text=>{
    const section=text.split('当前分镜的分段描述：')[1].split(/\n\s*---\s*\n/u)[0]
    const [first,last]=section.split('2–4 秒')
    assert.match(first,/正面面向镜头。左胸白色“CALVIN KLEIN JEANS”字标/)
    assert.match(last,/模特背对镜头/)
    assert.doesNotMatch(last,/CALVIN KLEIN JEANS/)
  }
  saveVideoPrompt(p,shot,edited)
  assertSwapped(shot.promptDraft.text)
  assertSwapped(videoPrompt(p,shot))
  assert.match(defaultVideoPrompt(p,shot),/画面：模特背对镜头。\n景别：后背近景/)
  const packed=reviewInput(p)
  assert.deepEqual(shotBrandContext(packed,packed.shots[0],packed.assets).cutMarks.map(c=>c.productMarks[0].observed.length),[1,0])
  applyReviews(p,[{id:'a',assetIds:[coat.id],prompt:videoPrompt(p,shot),defaultPrompt:original,coverage}])
  assert.equal(shotBrandContext(p,shot,[coat],true).productMarks[0].observed.length,1)
  let submitted
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    assert.equal(action,'libtvPrepare')
    submitted=magiVideoPrompt(input.prompt,input.references,true,input.markDetails.map(d=>({...d,sourceIndex:1})))
    return Response.json({status:'quoted'})
  })
  const {prepareSample}=await import('../public/sample-videos.mjs?edited-framing')
  await prepareSample(p,shot,a=>a.url,async()=>{},{image:'opening.jpg',videoId:'video',frameId:'still',check:()=>{}},photographedInscription(photo,mark))
  assertSwapped(submitted)
})

test('a legacy wearer-only review recovers the visible product photo in reviewed order and enforces the storyboard reference limit',async t=>{
  mockBrowser(t,()=>true)
  const photo={id:'coat',number:1,kind:'product',name:'羽绒服',description:'左胸白色“CALVIN KLEIN JEANS”字标',url:'uploaded-coat'}
  const coat={id:'brief-ref-coat',type:'prop',name:photo.name,url:photo.url,custom:true,shotIds:[]}
  const actor={id:'actor',type:'character',name:'模特',url:'wearer',look:{identity:'模特',order:1,wearableIds:[coat.id]},shotIds:['a']}
  const shot={id:'a',title:'胸前',visual:'模特正面朝向镜头，左胸入画。',framing:'正面胸部近景',duration:5,review:{version:1,prompt:'正面入画。',assetIds:[actor.id]}}
  const project={id:'studio',brief:'羽绒服广告',brandMarkSource:'',briefPhotos:[photo],assets:[coat,actor],shots:[shot],stories:[]}
  assert.equal(reviewedShot(project,shot),false)
  const packed=reviewInput(project)
  assert.deepEqual(missingWornProductRefs(packed,packed.shots[0],videoReferences(packed,shot)).map(a=>a.id),[coat.id])
  const back={...shot,visual:'模特背对镜头，画面仅见外套后背。',framing:'背面特写'}
  assert.deepEqual(missingWornProductRefs(project,back,[actor]),[coat])
  assert.equal(reviewedShot(project,back),false)
  assert.equal(shotBrandContext(project,back,[actor]).productMarks[0].observed.length,0)
  const sleeve={...shot,visual:'手腕抬起，袖口的绗缝入画。',framing:'袖口特写'}
  assert.deepEqual(missingWornProductRefs(project,sleeve,[actor]),[coat])
  assert.equal(shotBrandContext(project,sleeve,[actor]).productMarks[0].observed.length,0)
  for(const [visual,framing] of [['穿羽绒服的模特只露脸。','脸部特写'],['外套留在画外。','中景'],
    ['男孩按压瓶盖。','香水瓶盖特写']]){
    assert.deepEqual(missingWornProductRefs(project,{...shot,visual,framing},[actor]),[],visual)
  }
  applyReviews(project,[{id:'a',assetIds:[actor.id],prompt:'模特入画，服装由道具遮住。',offscreenProductIds:[coat.id]}])
  assert.equal(reviewedShot(project,shot),true)
  assert.doesNotMatch(videoPrompt(project,shot),/CALVIN KLEIN JEANS/)
  applyReviews(project,[{id:'a',assetIds:[actor.id,coat.id],prompt:'正面入画。'}])
  assert.deepEqual(coat.shotIds,['a'])
  assert.deepEqual(videoReferences(project,shot).map(a=>a.id),[actor.id,coat.id])
  assert.equal(reviewedShot(project,shot),true)
  for(let i=0;i<8;i++)project.assets.push({id:'set-'+i,type:'scene',name:'布景'+i,url:'set-photo',shotIds:['a']})
  actor.lookMatch={signature:lookSignature(actor,project.assets),approved:true}
  applyReviews(project,[{id:'a',assetIds:videoReferences(project,shot).map(a=>a.id),prompt:'正面入画。'}])
  const {validateVideoInputs}=await import('../public/sample-videos.mjs?recovered-garment-limit')
  assert.throws(()=>validateVideoInputs(project,shot,{storyboard:true}),/最多 10 张/)
})

test('replacing a reference under the same ID expires its shot and the following recap, with current defaults for the editor and both video channels',async t=>{
  const p=project(),[a,b]=p.shots
  const dress={type:'prop',id:'dress',name:'红色长裙',description:'红色多层纱裙摆',details:'',style:'',shotIds:[a.id],url:'red.jpg'}
  p.assets=[dress];p.shots.push({...b,id:'c'});p.stories=[];p.brief='长裙广告';p.ratio='9:16'
  a.visual='她转身，红色裙摆完全绽开。'
  a.direction={...shotDirection(a),impact:'红色充满画面。',detail:'红裙色彩饱和明亮。'}
  for(const s of p.shots)applyReviews(p,[{id:s.id,assetIds:videoReferences(p,s).map(r=>r.id),prompt:defaultVideoPrompt(p,s)}],s.id)
  const old=s=>s.review.assetSignature
  a.sample={id:'red-take',state:'done',assetSignature:old(a),coverage:{focus:'红纱'},prompt:a.review.prompt}
  a.video={taskId:'red-take',url:'original.mp4'}
  a.promptDraft={text:'红纱飘起。保留远处红灯。',assetIds:['dress']}
  Object.assign(dress,{original:'名称：红色长裙\n描述：红色多层纱裙摆',custom:true,imageRevision:'new',name:'吊带不规则长裙',description:'米白色，斜裁下摆',url:'cream.jpg',
    markPhoto:{image:'cream.jpg',markRegionVersion:verifiedMarkRegionVersion,markRegions:[]}})
  assert.deepEqual(p.shots.map(s=>reviewedShot(p,s)),[false,false,true])
  assert.notEqual(shotAssetSignature(p,a),old(a))
  const input=reviewInput(p)
  assert.deepEqual(input.shots.map(s=>s.appearanceAssetIds),[['dress'],['dress'],undefined])
  assert.deepEqual(input.assets[0].previousAppearance,[dress.original])
  assert.equal(input.shots[0].filmedCamera,undefined)
  assert.equal(input.shots[0].filmedCoverage,undefined)
  flagPreviousDirection(a,p);assert.ok(a.promptChanged);assert.equal(a.video.url,'original.mp4')
  const base='{{Mixed 1}} 米白裙的斜裁下摆随脚步轻轻摆动。'
  const output=base+' 保留远处红灯。'
  applyReviews(p,[{id:a.id,assetIds:['dress'],prompt:output,defaultPrompt:base,appearanceReviewVersion}],a.id)
  assert.ok(reviewedShot(p,a));assert.doesNotMatch(a.promptDraft.text,/红纱|红裙|红色充满/)
  const legacy={...a,review:{version:a.review.version,assetIds:a.review.assetIds,prompt:'红裙色彩饱和明亮。'}}
  assert.equal(reviewedShot(p,legacy),false)
  const staleCamera={focus:'红裙女子转身'}
  const oldPass={...a,review:{...a.review,coverage:staleCamera},sample:{...a.sample,
    assetSignature:a.review.assetSignature,coverage:staleCamera,prompt:'当前分镜的分段描述：\n本镜主机位：红裙女子'}}
  delete oldPass.review.appearanceReviewVersion
  const oldProject={...p,shots:[oldPass,b,p.shots[2]]}
  assert.equal(reviewedShot(oldProject,oldPass),false)
  const [staleInput]=reviewInput(oldProject).shots
  for(const field of ['coverage','filmedCoverage','filmedCamera'])assert.equal(staleInput[field],undefined)
  assert.match(videoPrompt(p,a),/保留远处红灯/);assert.doesNotMatch(videoPrompt(p,a),/红裙|红色充满|完全绽开/)
  assert.match(defaultVideoPrompt(p,a),/斜裁下摆/);assert.doesNotMatch(defaultVideoPrompt(p,a),/红灯|红色|红纱/)
  const approved=a.review
  saveVideoPrompt(p,a,videoPrompt(p,a));assert.equal(a.review,approved)
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{requests.push(JSON.parse(init.body));return Response.json({status:'quoted'})})
  let local=false;mockBrowser(t,()=>local)
  for(local of [false,true]){
    const {prepareSample}=await import('../public/sample-videos.mjs?asset-update='+local)
    await prepareSample(p,a,ref=>ref.url,async()=>{})
  }
  assert.deepEqual(requests.map(r=>[r.action,r.input.references[0].image]),[['samplePrepare','cream.jpg'],['libtvPrepare','cream.jpg']])
  for(const req of requests){
    assert.doesNotMatch(req.input.prompt,/国际4A水准|为本镜确定一个值得停留的画面/)
    assert.match(req.input.prompt,/斜裁下摆/);assert.doesNotMatch(req.input.prompt,/红色充满|红裙|红纱|绽开/)
  }
  saveVideoPrompt(p,a,defaultVideoPrompt(p,a));assert.equal(a.promptDraft,undefined)
  applyReviews(p,[{id:a.id,assetIds:['dress'],prompt:base,defaultPrompt:base,appearanceReviewVersion}],a.id)
  dress.description='浅蓝色，斜裁下摆'
  assert.equal(reviewedShot(p,a),false)
})

test('review revisits a saved shot when another window changes its reference while later shots are being checked',async()=>{
  const p=project(),[a,b]=p.shots
  const prop=p.assets[1]
  p.assets=[prop]
  Object.assign(prop,{url:'first.jpg',imageRevision:'first'})
  const requested=[]
  await reviewPendingShots(p,true,async(project,id)=>{
    requested.push(id)
    if(id===b.id&&prop.imageRevision==='first'){
      prop.imageRevision='second';prop.url='second.jpg';prop.appearanceUpdatedAt=2
      prop.videoAppearance={revision:'second',fields:{description:'磨砂银色表盘',details:'竖形刻纹',style:'低光泽'}}
    }
    const input=reviewInput(project)
    if(prop.imageRevision==='second'){
      assert.equal(input.assets[0].description,'磨砂银色表盘')
      assert.ok(input.assets[0].previousAppearance.some(text=>text.includes('铜制表盘')))
    }
    const s=project.shots.find(shot=>shot.id===id)
    const prompt=input.assets[0].description
    return {reviews:[{id,assetIds:videoReferences(project,s).map(ref=>ref.id),prompt,defaultPrompt:prompt,appearanceReviewVersion}]}
  },async()=>{})
  assert.deepEqual(requested,[a.id,b.id,a.id])
  assert.equal(a.review.prompt,'磨砂银色表盘')
  assert.ok(p.shots.every(s=>reviewedShot(p,s)))
})

test('storyboard edits reach the inventory input and video timeline, replacing outdated action cues',()=>{
  const p=project(),shot=p.shots[0]
  const {id,...fields}=shot
  shot.beats=[{visual:'戴上帽子',camera:'摇镜头'}]
  shot.edit={move:'摇镜头'}
  shot.wardrobeChanges=[{after:'戴帽'}]
  const direction=shotDirection(shot)
  assert.equal(updateStoryboardShot(shot,fields,direction),false)
  assert.equal(shot.beats.length,1)
  const edits={...fields,visual:'指尖轻触表盘',camera:'固定机位',sound:'滴答声',duration:4}
  assert.ok(updateStoryboardShot(shot,edits,{...direction,detail:'突出手指接触玻璃的反光。'}))
  const input=reviewInput(p).shots[0]
  assert.equal(input.id,id);assert.equal(input.duration,4);assert.equal(input.visual,edits.visual)
  assert.equal(input.direction.detail,'突出手指接触玻璃的反光。')
  assert.equal(input.wardrobeChanges,undefined);assert.equal(input.edit,undefined)
  const prompt=defaultVideoPrompt(p,shot)
  assert.match(prompt,/0–4 秒\n画面：指尖轻触表盘/)
  assert.match(prompt,/运镜：固定机位/)
  assert.doesNotMatch(prompt,/戴上帽子|摇镜头/)
})

test('video footer controls narration and dialogue independently of the music mix and available samples',async t=>{
  mockBrowser(t,()=>true)
  const {workspace}=await import('../public/view.mjs')
  const {fresh}=await import('../public/projects.mjs')
  const {soundTracks,soundSignature,narrationInput}=await import('../public/soundtrack.mjs')
  const p=fresh(),media=new Map([['score','blob:score'],['voice','blob:voice']])
  p.stage=4
  p.shots=[{id:'a',duration:5,title:'片尾',voiceover:'旁白：皮衣有型，我不定型。',review:{version:1,assetIds:[],prompt:'片尾定格'}}]
  p.soundEdits={narration:{source:JSON.stringify(narrationInput(p)),line:'皮衣有型，我不定型。',style:'轻快',compactStyle:true}}
  const [music,narration]=soundTracks(p)
  p.soundJobs={music:{state:'done',signature:soundSignature(music),mediaKey:'score'}}
  const footer=()=>workspace(p,{media}).match(/<footer class="formfoot video-footer">[\s\S]*?<\/footer>/)[0]
  assert.match(footer(),/data-export-track="music" checked/)
  assert.match(footer(),/data-export-track="narration" checked[^>]*>旁白和角色声音/)
  p.soundJobs.narration={state:'done',signature:soundSignature(narration),mediaKey:'voice'}
  assert.match(footer(),/data-export-track="narration" checked/)
  p.exportTracks={music:false,narration:false}
  assert.doesNotMatch(footer(),/checked|disabled|role="tooltip"/)
  p.shots[0].voiceover='店员：欢迎回来！'
  assert.match(footer(),/data-export-track="narration"[^>]*>旁白和角色声音/)
  assert.match(footer(),/data-export-track="music"/)
  p.exportTracks.narration=true
  p.shots[0].voiceover='无对白，无旁白。'
  assert.match(footer(),/data-export-track="narration"[^>]*disabled/)
  assert.doesNotMatch(footer(),/data-export-track="narration"[^>]*checked/)
})

test('sharing a restaurant binds the garment only in the shot showing it, as a separate video input',async t=>{
  const shots=[{id:'a',title:'餐厅空镜',duration:4,visual:'镜头掠过靠窗的桌面。'},{id:'b',title:'衣料细节',duration:7,visual:'卡其色风衣的袖口入画。'}]
  const place={type:'scene',id:'set',name:'餐厅',description:'橡木墙板。',details:'桌面映出风衣。',style:'将衣摆作为布光焦点。',shotIds:['a','b']}
  const coat={type:'prop',id:'coat',name:'卡其色风衣',description:'卡其斜纹',shotIds:['b']}
  const p={shots,assets:[place,coat,{type:'prop',id:'watch',name:'银色手表',shotIds:[]}]}
  assert.doesNotMatch(defaultVideoPrompt(p,shots[0]),/风衣|衣摆|手表|\{\{Mixed 2\}\}/)
  const prompt=defaultVideoPrompt(p,shots[1])
  assert.match(prompt,/道具 卡其色风衣 的参考图是 \{\{Mixed 2\}\}/)
  assert.match(prompt,/卡其色风衣的袖口入画/);assert.doesNotMatch(prompt,/映出风衣|布光焦点|手表/)
  const [reviewScene,reviewCoat]=reviewInput(p).assets
  assert.doesNotMatch(reviewScene.style+reviewScene.details,/衣摆|风衣/);assert.equal(reviewCoat.name,coat.name)

  mockBrowser(t,()=>true)
  p.brief='餐厅广告';p.stories=[];p.ratio='16:9'
  place.url='empty-restaurant';coat.url='coat-photo'
  applyReviews(p,shots.map(s=>({id:s.id,assetIds:videoReferences(p,s).map(a=>a.id),prompt:defaultVideoPrompt(p,s)})))
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    assert.equal(action,'libtvPrepare');requests.push(input)
    return Response.json({status:'quoted'})
  })
  const {prepareSample}=await import('../public/sample-videos.mjs?scene-plate-test')
  for(const shot of shots)await prepareSample(p,shot,a=>a.url,async()=>{})
  assert.deepEqual(requests.map(r=>r.duration),[4,7])
  requests.forEach(r=>assert.ok(r.prompt.includes('0–'+r.duration+' 秒')))
  assert.deepEqual(requests.map(r=>r.references.map(ref=>[ref.id,ref.image])),[
    [['set','empty-restaurant']],
    [['set','empty-restaurant'],['coat','coat-photo']]
  ])
  assert.deepEqual(requests[1].reviewedAssetIds,['set','coat'])
  assert.match(requests[1].prompt,/场景 餐厅 的参考图是 \{\{Mixed 1\}\}/)
  assert.match(requests[1].prompt,/道具 卡其色风衣 的参考图是 \{\{Mixed 2\}\}/)
})
test('a completed shot can be regenerated with the same prompt, but not during an outstanding replacement',()=>{
  const shot={sample:{id:'original',state:'done'},video:{taskId:'original',url:'first.mp4'}}
  assert.ok(!needsVideo(shot))
  assert.equal(canRegenerateVideo(shot),true)
  assert.equal(canRegenerateVideo({mediaKey:'legacy'}),true)
  assert.equal(canRegenerateVideo({}),false)
  for(const state of ['submitted','checking','unknown','done']){
    assert.equal(canRegenerateVideo({...shot,sample:{id:'replacement',state}}),false)
  }
  assert.equal(canRegenerateVideo({...shot,sample:{id:'replacement',state:'failed'}}),true)
})

test('video cards offer one shot-specific retake beside edit and lock it while a replacement is pending',async t=>{
  mockBrowser(t,()=>true)
  const {workspace}=await import('../public/view.mjs')
  const {fresh}=await import('../public/projects.mjs')
  const p=fresh()
  p.stage=4
  const shot={id:'a',title:'路边停车',duration:5,review:{version:3,prompt:'熄火',assetIds:[]}}
  p.shots=[shot,{...shot,id:'b',title:'结尾'}]
  const cards=()=>workspace(p,{media:new Map()}).match(/<article class="videocard">[\s\S]*?<\/article>/g)
  const retake=/data-action="regenerateFromCard"/g
  assert.doesNotMatch(cards()[0],retake)
  shot.video={url:'old.mp4',taskId:'first'}
  shot.sample={provider:'libtv',id:'first',state:'done'}
  const [ready,other]=cards()
  assert.match(ready,/编辑提示词<\/button><button[^>]*data-action="regenerateFromCard"[^>]*data-value="a"/)
  assert.match(ready,/重新生成<\/button><a[^>]*download=/)
  assert.doesNotMatch(ready,/data-action="regenerateFromCard"[^>]*disabled/)
  assert.doesNotMatch(other,retake)
  shot.sample={provider:'libtv',id:'next',state:'submitted'}
  assert.match(cards()[0],/data-action="regenerateFromCard"[^>]*disabled/)
  shot.sample.state='failed'
  const failed=cards()[0]
  assert.equal(failed.match(retake)?.length,1)
  assert.doesNotMatch(failed,/data-action="oneVideo"|data-action="regenerateFromCard"[^>]*disabled/)
})

test('two shots verify independently at 30 seconds, keep earlier footage on failure and download only a successful take',async t=>{
  mockBrowser(t,()=>true)
  const {fetchSample,sampleCheckDelay}=await import('../public/sample-videos.mjs?verify-shot')
  let now=120000
  t.mock.method(Date,'now',()=>now)
  const a={sample:{provider:'libtv',id:'a',state:'submitted',submittedAt:100000},video:{url:'original.mp4',taskId:'old'}}
  const b={sample:{provider:'libtv',id:'b',state:'submitted',submittedAt:105000}}
  const checked=[],downloaded=[]
  let failed=false
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    if(action==='libtvFile'){assert.equal(input.taskId,'b');return new Response(new Blob(['video'],{type:'video/mp4'}))}
    assert.equal(action,'libtvStatus')
    checked.push([input.taskId,!!input.verify])
    return Response.json({taskId:input.taskId,status:input.taskId==='b'&&input.verify?'done':failed?'failed':'submitted'})
  })
  const collect=shot=>fetchSample(shot,async(item,blob)=>{assert.equal(blob.type,'video/mp4');downloaded.push(item.sample.id)})
  await collect(a);now=125000;await collect(b)
  now=130000;assert.equal(sampleCheckDelay(a.sample),0);assert.equal(sampleCheckDelay(b.sample),5000)
  await collect(a);now=135000;await collect(b);assert.deepEqual(downloaded,['b']);assert.equal(b.video.taskId,'b')
  failed=true;now=160000;await collect(a);assert.equal(a.sample.state,'failed');assert.equal(a.video.url,'original.mp4')
  assert.deepEqual(checked,[['a',false],['b',false],['a',true],['b',true],['a',true]])
  assert.equal(sampleCheckDelay({id:'older',state:'unknown'}),0)
})
test('older shots acquire timed directions, actual references and predecessor context',()=>{
  const p=project(),[a,b]=p.shots
  const text=videoPrompt(p,a)
  for(const term of ['角色 男孩 的参考图是 {{Mixed 1}}','场景 卧室 的参考图是 {{Mixed 2}}','道具 闹钟 的参考图是 {{Mixed 3}}','身高1米','层高3米','柔和晨光','当前分镜为故事开篇','0–6 秒','站位与朝向','推近','鸟鸣','无对白','[视觉风格：定格动画]'])assert.ok(text.includes(term),term)
  const next=videoPrompt(p,b)
  assert.ok(next.includes('前一个分镜描述：\n醒来\n男孩睁开眼睛。起身望向窗户。'))
  assert.ok(!next.includes('{{Mixed'));assert.ok(!next.includes('身高1米'))
  a.beats=[{visual:'睁眼',blocking:'面向窗户',intent:'察觉窗外动静'},{visual:'坐起',sound:'床架轻响'}]
  const split=defaultVideoPrompt(p,a)
  for(const term of ['0–3 秒','3–6 秒','动作意图：察觉窗外动静'])assert.ok(split.includes(term),term)
  a.beats=[{visual:'产品定格，保持静止。'}]
  assert.match(defaultVideoPrompt(p,a),/0–6 秒\n画面：产品定格，保持静止。/)
})
test('an already authored direction replaces conflicting older camera positions in each timed segment',()=>{
  const p=project(),shot=p.shots[0],direction={...shotDirection(shot),cut:'侧面跟拍，随后推向窗边。'}
  shot.beats=[{visual:'起身',camera:'背后跟拍'},{visual:'张望',camera:'反打'}]
  Object.assign(shot,alignShotDirection(shot,direction))
  assert.equal(shot.camera,direction.cut);assert.equal(shot.lighting,direction.contrast)
  assert.equal(shot.beats[1].camera,'随后推向窗边。')
  assert.doesNotMatch(defaultVideoPrompt(p,shot),/背后跟拍|反打/)
})
test('saving edits invalidates only unsubmitted quotes and remaps anchors by asset identity',()=>{
  const p=project(),[a,b]=p.shots
  a.sample={id:'existing',state:'submitted'};saveVideoPrompt(p,a,'定格 {{Mixed 3}}，背景淡出 {{Mixed 2}}。')
  assert.equal(a.sample.id,'existing');assert.ok(a.promptChanged);assert.ok(!b.promptDraft)
  p.assets=p.assets.filter(asset=>asset.type!=='scene')
  assert.deepEqual(videoReferences(p,a).map(x=>x.id),['character','prop'])
  assert.match(videoPrompt(p,a),/^资产图锚定：[\s\S]*\n---\n\n定格 \{\{Mixed 2\}\}，背景淡出 （参考图已解除关联）。/)
  assert.ok(!a.promptDraft.text.includes(legacyVideoRole))
  assert.ok(videoPrompt(p,a).includes('参考图已解除关联'))
  a.sample.state='quoted';saveVideoPrompt(p,a,defaultVideoPrompt(p,a))
  assert.equal(a.sample,undefined);assert.equal(a.promptDraft,undefined)
  assert.throws(()=>saveVideoPrompt(p,a,'{{Mixed 5}}'),/参考图编号无效.*第 1 镜「醒来」.*删除「\{\{Mixed 5\}\}」.*\{\{Mixed 1\}\}（男孩）.*\{\{Mixed 2\}\}（闹钟）/u)
  assert.throws(()=>saveVideoPrompt(p,a,'定格 {{mixed  2}}。'),/替换为「\{\{Mixed 2\}\}」，对应「闹钟」/u)
  assert.throws(()=>saveVideoPrompt(p,b,'聚焦 {{Mixed 1}}。'),/第 2 镜「窗外」.*本镜没有绑定素材，请删除「\{\{Mixed 1\}\}」/u)
  assert.throws(()=>saveVideoPrompt(p,a,' '),/请输入/)
  a.video={taskId:'old',url:'old.mp4'};assert.equal(needsVideo(a),true)
})

test('the frontend review identifies the failing shot and supplies the current editable field or ordered references',()=>{
  const p=project(),[a,b]=p.shots
  const row={id:a.id,prompt:'镜头对准闹钟。',assetIds:['prop','scene']}
  assert.throws(()=>applyReviews(p,[row],a.id),err=>err.shotId===a.id&&/分镜参考图与复核顺序不一致.*第 1 镜「醒来」.*应按 \["scene","prop"\].*\{\{Mixed 1\}\}（卧室）.*\{\{Mixed 2\}\}（闹钟）/u.test(err.message))
  assert.throws(()=>applyReviews(p,[{...row,prompt:' ',assetIds:undefined}],a.id),/在 prompt 填写.*把 assetIds 填为.*\["character","scene","prop"\]/u)
  assert.throws(()=>applyReviews(p,[row,row]),err=>/分镜复核结果不完整.*第 2 镜「窗外」.*id=b/u.test(err.message))
  assert.equal(a.review,undefined)
  assert.equal(b.review,undefined)
  applyReviews(p,[{...row,assetIds:['scene','prop']}],a.id)
  assert.deepEqual(a.review.assetIds,['scene','prop'])
})

test('old reviews and manual edits retain the directions, reference numbering, and existing footage',()=>{
  const p=project(),[shot]=p.shots,refs=videoReferences(p,shot)
  p.shots=[shot]
  shot.visual='特写只拍沙漠女性握住口红的手。'
  const preamble=legacyVideoRole+'\r\n'+storyboardFrameDirection+'\r\n\r\n'
  shot.review={version:1,prompt:preamble+'资产图锚定：\n{{Mixed 1}} {{Mixed 2}} {{Mixed 3}}\n\n---\n自定义镜头，只拍手。',assetIds:refs.map(a=>a.id)}
  shot.promptDraft={text:preamble+'我的取景。',assetIds:shot.review.assetIds}
  assert.equal(reviewInput(p).shots[0].promptDraft.text,'我的取景。')
  shot.sample={id:'previous',state:'done',prompt:shot.review.prompt}
  shot.video={taskId:'previous',url:'original.mp4'}
  flagPreviousDirection(shot)
  assert.equal(needsVideo(shot),true);assert.equal(shot.video.url,'original.mp4')
  const prompt=videoPrompt(p,shot)
  for(const text of [prompt,defaultVideoPrompt(p,shot)]){
    assert.doesNotMatch(text,/国际4A水准|一个值得停留的画面/)
    assert.ok(text.startsWith('资产图锚定：'))
  }
  for(const [key,label] of Object.entries(directionFields))assert.ok(prompt.includes(label+'：'+shotDirection(shot)[key]))
  assert.doesNotMatch(shotDirection(shot).flow,/细沙/)
  saveVideoPrompt(p,shot,prompt)
  assert.ok(shot.review)
  const changed=prompt.replace(/运镜与切点：[^\n]+/,'运镜与切点：随指尖送出，在停稳时切出。')
  saveVideoPrompt(p,shot,premiumImageDirection+'\n'+changed)
  const edited=videoPrompt(p,shot)
  assert.equal(edited.match(/本镜导演调度：/g).length,1)
  assert.match(edited,/自定义镜头，只拍手。/);assert.match(edited,/随指尖送出/)
  assert.equal(shot.sample.id,'previous')
  assert.doesNotMatch(shot.promptDraft.text,/你现在是世界顶级的视觉策划专家|国际4A水准/)
})

test('a saved six-line direction block gains composition between lighting and camera while preserving edits',()=>{
  const p=project(),shot=p.shots[0]
  p.shots=[shot]
  shot.framing='面部特写'
  shot.direction={impact:'左眼入画',performance:'视线随窗外移动。',contrast:'靠窗一侧受光。',cut:'保持原机位',detail:'睫毛',flow:'无风'}
  const legacy='本镜导演调度：\n'+Object.entries(shot.direction).map(([key,value])=>directionFields[key]+'：'+value).join('\n')
  const edited=legacy.replace('靠窗一侧受光。','保留我指定的右侧窗光。')
  shot.review={version:1,assetIds:videoReferences(p,shot).map(a=>a.id),prompt:'我写的开场。\n\n---\n\n'+edited}
  const prompt=videoPrompt(p,shot)
  assert.match(prompt,/^资产图锚定：[\s\S]*\n---\n\n我写的开场。/)
  assert.match(prompt,/表情与动作：视线随窗外移动。[^\n]*自然眨眼/)
  assert.match(prompt,/明暗与布光：保留我指定的右侧窗光。[^\n]*顶级导演级别的布光[^\n]*\n画面构图：[^\n]*特写景深[^\n]*\n运镜与切点：保持原机位/)
  assert.equal(withShotDirection(prompt,shot),prompt)
})

test('the first MAGI section binds every image, crop and voice from the current named assets despite a stale review',()=>{
  const refs=[
    {id:'park',name:'清晨公园',type:'scene'},{id:'path',name:'林间步道',type:'scene'},
    {id:'jacket',name:'黑色羽绒服',type:'prop'},{id:'actor',name:'模特',type:'character'}
  ]
  const prompt=[
    '保留我的构图：镜头从 {{Mixed 1}} 横移到 {{Mixed 2}}。',
    '资产图锚定：\n角色 模特 的参考图是 {{Mixed 1}} （模特的参考图）\n场景 林间步道 的参考图是 {{Mixed 17}} （林间步道的参考图）\n停在袖口半秒。',
    '本镜出镜与用图：\n角色「模特」 {{Mixed 1}}：人物背靠树干。',
    '资产图锚定：\n{{Mixed 5}} 音乐是 {{Mixed 4}} 角色的音色',
    '{{Mixed 8}} 是 {{Mixed 3}} 商品本体上的文字细节图（旧字样）。旧图。\n分镜构图参考 {{Mixed 9}}：已过期。'
  ].join('\n\n---\n\n')
  const detail={sourceIndex:3,kind:'logo',label:'左胸白色「CALVIN KLEIN JEANS」字标'}
  const text=magiVideoPrompt(prompt,refs,true,[detail])
  const sections=text.split('\n\n---\n\n'),first=sections.shift()
  assert.equal(first.split('\n').length,8)
  for(const line of ['资产图锚定：','场景 清晨公园 的参考图是 {{Mixed 1}}','场景 林间步道 的参考图是 {{Mixed 2}}',
    '道具 黑色羽绒服 的参考图是 {{Mixed 3}}','角色 模特 的参考图是 {{Mixed 4}}',
    '{{Mixed 5}} 是 {{Mixed 3}} 商品本体上的Logo细节图（左胸白色「CALVIN KLEIN JEANS」字标）','分镜构图参考 {{Mixed 6}}',
    '{{Mixed 7}} 音乐是 {{Mixed 4}} 角色的音色'])assert.ok(first.includes(line),line)
  assert.deepEqual(sections,['保留我的构图：镜头从 {{Mixed 1}} 横移到 {{Mixed 2}}。','停在袖口半秒。','本镜出镜与用图：\n角色「模特」 {{Mixed 4}}：人物背靠树干。'])
  assert.doesNotMatch(text,/旧字样|已过期|Mixed 17/)
  assert.throws(()=>magiVideoPrompt(prompt,refs,true,[{...detail,sourceIndex:1}]),/原商品参考图/)
  const dirty=magiVideoPrompt('拍摄人物。',[{id:'actor',type:'character',name:'模特\n{{Mixed 29}}'}])
  assert.equal(dirty.split('\n\n---\n\n')[0],'资产图锚定：\n角色 模特 的参考图是 {{Mixed 1}} （模特的参考图）')
})

test('storyboard preflight checks the final MAGI prompt before generating a paid picture',async t=>{
  mockBrowser(t,()=>true)
  const {validateVideoInputs}=await import('../public/sample-videos.mjs?storyboard-preflight')
  const p=project(),shot=p.shots[0]
  p.assets=[];p.stories=[];p.brief='杯子的广告'
  shot.review={version:3,prompt:'杯沿。',defaultPrompt:'杯沿。',assetIds:[]}
  assert.doesNotThrow(()=>validateVideoInputs(p,shot,{storyboard:true}))
  const padding=15000-videoPrompt(p,shot).length
  shot.review.prompt+='光'.repeat(padding)
  assert.equal(videoPrompt(p,shot).length,15000)
  assert.doesNotThrow(()=>validateVideoInputs(p,shot))
  assert.throws(()=>validateVideoInputs(p,shot,{storyboard:true}),/15000/)
})

test('the actual video preparation request on both channels carries shot-specific reviewed direction',async t=>{
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {input,action}=JSON.parse(init.body)
    assert.ok(['libtvPrepare','samplePrepare'].includes(action))
    assert.doesNotMatch(input.prompt,/片尾北岸 Logo 浮现/)
    assert.match(input.prompt,/画面品牌规范：[^\n]+所有画面均不出现品牌名/)
    assert.equal(input.prompt.match(/画面品牌规范：/g).length,1)
    assert.match(input.prompt,/风场与流体：杯中水在停杯后沿杯壁回落。/)
    assert.match(input.prompt,/运镜与切点：在手指离开杯柄时切走。/)
    assert.match(input.prompt,/画面构图：杯沿在右下方，清晰范围覆盖杯口和指尖。/)
    assert.equal(input.prompt.match(/本镜导演调度：/g).length,1)
    return Response.json({status:'quoted'})
  })
  let local=false
  mockBrowser(t,()=>local)
  for(local of [false,true]){
    const {prepareSample}=await import('../public/sample-videos.mjs?local='+local)
    const p=project(),shot=p.shots[0]
    p.assets=[];p.stories=[];p.brief='杯子的广告';p.ratio='9:16'
    shot.direction={...shotDirection(shot),composition:'杯沿在右下方，清晰范围覆盖杯口和指尖。',cut:'在手指离开杯柄时切走。',flow:'杯中水在停杯后沿杯壁回落。'}
    assert.deepEqual(reviewInput(p).shots[0].direction,shot.direction)
    shot.review={version:3,prompt:'原有手动提示词。片尾北岸 Logo 浮现。',assetIds:[]}
    await prepareSample(p,shot,()=>{},async()=>{})
    assert.equal(shot.sample.provider,local?'libtv':'jimeng')
    assert.equal(shot.sample.prompt,videoPrompt(p,shot))
  }
})

test('video submission uses the shoe insert on the changing shot and retains the full-body reveal on the next',async t=>{
  mockBrowser(t,()=>true)
  const {prepareSample}=await import('../public/sample-videos.mjs?shoe-insert')
  const p=project()
  p.stories=[];p.brief='球鞋广告';p.ratio='9:16'
  const [change,reveal]=p.shots
  change.edit={move:'固定',detail:''};change.camera='固定机位'
  reveal.edit={move:'跟拍',detail:''};reveal.camera='跟拍'
  Object.assign(change,{title:'场边换鞋',visual:'男孩换上跑鞋。',framing:'脚跟特写',beats:[{visual:'脚跟滑入鞋口。'}]})
  Object.assign(reveal,{title:'冲线',visual:'他穿着跑鞋冲过终点。',framing:'全身跟拍'})
  const boy=p.assets.find(a=>a.type==='character')
  Object.assign(boy,{details:'上装白色外套，左胸别着徽章。',url:'boy.png',shotIds:['a','b']})
  const shoe={id:'shoe',type:'prop',name:'跑鞋',url:'shoe.png',shotIds:['a','b']}
  p.assets=[boy,shoe]
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {action,input}=JSON.parse(init.body)
    assert.equal(action,'libtvPrepare')
    requests.push(input)
    return Response.json({status:'quoted'})
  })
  change.review={version:1,prompt:'旧版人物穿戴提示词',assetIds:[boy.id,shoe.id]}
  await assert.rejects(prepareSample(p,change,a=>a.url,async()=>{}),/复核/)
  assert.equal(requests.length,0)
  const {reviews}=await reviewVideoPrompts(reviewInput(p),async(_opts,_rule,input,_budget,validate)=>validate({shots:input.targets.map(({id})=>({
    id,patches:[],subjects:[{type:'character',assetId:boy.id,name:boy.name,direction:id==='a'?'只取脚跟。':'跟随冲线。'},
      {type:'prop',assetId:shoe.id,name:shoe.name,direction:'沿用同一鞋款。'}],
    coverage:id==='a'?{scale:'特写',angle:'侧面',height:'平视',focus:'停在鞋口。',...framePair(shoe.id,'鞋口')}:{scale:'全景',angle:'前侧面',height:'仰拍',focus:'跟到冲线落步。',...framePair(boy.id,'整体')}
  }))}))
  applyReviews(p,reviews)
  for(const s of p.shots)await prepareSample(p,s,a=>a.url,async()=>{})
  assert.match(requests[0].prompt,/只拍脚跟滑入这只鞋口/)
  assert.match(requests[0].prompt,/本镜主机位：侧面、平视、特写/)
  assert.match(requests[1].prompt,/本镜主机位：前侧面、仰拍、全景/)
  assert.doesNotMatch(requests[0].prompt,/左胸别着徽章/);assert.deepEqual(requests[0].references.map(a=>a.id),[boy.id,shoe.id])
  assert.doesNotMatch(requests[1].prompt,/穿戴取景边界/);assert.match(requests[1].prompt,/全身跟拍/)
})
