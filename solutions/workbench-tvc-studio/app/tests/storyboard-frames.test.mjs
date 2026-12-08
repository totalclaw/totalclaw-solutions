import assert from 'node:assert/strict'
import test from 'node:test'
import {advanceStoryboard,authorizeStoryboard,stillPromptBasis,storyboardPending,storyboardPlan} from '../public/storyboard-frames.mjs'
import {shotAssetSignature} from '../public/video-prompts.mjs'
import {needsMarkVerification,verifyMarkLocations} from '../public/product-mark-details.mjs'
import {verifiedMarkRegionVersion} from '../public/brief-product.mjs'
import {highEndCategory} from '../public/creative-category.mjs'
import {api} from '../services/api.mjs'

const approved=[
  '前一个分镜描述：\n前镜独有的海浪。',
  '当前分镜的分段描述：\n切入首帧：光照在池塘边。\n0–2 秒\n画面：一滴水悬在叶尖。\n音效：一声铃响。\n2–6 秒\n画面：水滴沉入深蓝色池塘。\n切出尾帧：岸边只剩倒影。',
].join('\n\n---\n\n')

function fixture(count=1,ratio='9:16'){
  const shot={id:'shot',title:'水滴',duration:6,visual:'池塘边的水滴',voiceover:'无对白'}
  const assets=Array.from({length:count},(_,i)=>({
    id:'asset-'+i,name:'叶片'+i,type:'prop',url:'leaf-'+i+'.png',shotIds:[shot.id]
  }))
  const project={id:'film',brief:'水滴广告',ratio,duration:6,assets,shots:[shot]}
  shot.stillPrompt=ratio+' 画幅，商业微距摄影。一滴水悬在深绿色叶片的尖端，前景叶脉清晰，柔白侧光勾出水珠轮廓，远处池面虚化。'
  shot.stillPromptBasis=stillPromptBasis(project,shot)
  shot.review={version:1,prompt:approved,defaultPrompt:approved,assetIds:assets.map(a=>a.id),
    assetSignature:shotAssetSignature(project,shot)}
  return {project,shot}
}

const services={
  save:async()=>{},checkCurrent:()=>{},projectName:'测试',
  readReference:async asset=>asset.url,
  selectReferences:async({assets})=>({assetIds:assets.map(asset=>asset.id)}),
  writeStill:async()=>assert.fail('An unchanged shot already has its written still prompt'),
  makeVideo:async()=>assert.fail('Video must wait for the storyboard image'),
}

test('the opening image uses the exact static paragraph authored for this shot',()=>{
  for(const ratio of ['9:16','16:9','1:1']){
    const {project,shot}=fixture(1,ratio)
    const plan=storyboardPlan(project,shot)
    assert.equal(plan.prompt,shot.stillPrompt)
    assert.doesNotMatch(plan.prompt,/海浪|铃响|深蓝色池塘|岸边只剩倒影|导演|参考图|时间码/)
    shot.visual='池面侧畔的竹枝，侧面特写。'
    assert.equal(storyboardPlan(project,shot).prompt,'')
  }
})

test('the hidden still follows only the reviewed first cut of a multi-cut card',async()=>{
  const {project,shot}=fixture()
  shot.cuts=[
    {duration:2,storyShotIds:[1],visual:'斑驳的旧叶片。',framing:'中景',camera:'固定'},
    {duration:4,storyShotIds:[2],visual:'水下石头布满青苔。',framing:'微距',camera:'侧移'}
  ]
  shot.review.prompt='当前分镜的分段描述：\n0–2 秒\n剪辑：切入\n画面：翠绿新叶边缘停着水珠。\n景别：叶尖特写\n光影：晨光\n2–6 秒\n剪辑：硬切\n画面：水下石头布满青苔。\n景别：水底微距'
  shot.review.assetSignature=shotAssetSignature(project,shot)
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot))
  await advanceStoryboard(project,shot,run,{...services,async writeStill(input){
    assert.equal(input.shot.visual,'翠绿新叶边缘停着水珠。')
    assert.equal(input.shot.framing,'叶尖特写')
    assert.equal(input.shot.lighting,'晨光')
    assert.doesNotMatch(input.reviewedPrompt,/青苔|水底|硬切|秒|旧叶片/)
    return {stillPrompt:'9:16 画幅。翠绿叶尖的一滴水珠映出晨光。'}
  },async call(action,input,{requestId}){
    assert.equal(action,'libtvImageSubmit')
    assert.equal(input.references[0].image,'leaf-0.png')
    assert.doesNotMatch(input.prompt,/青苔|水底/)
    return {taskId:requestId,status:'submitted'}
  }})
})

test('front and rear views of a product share its verified detail reference while their descriptions respect the visible side',async t=>{
  const {project,shot}=fixture()
  const mark='左胸白色“CALVIN KLEIN JEANS”字标'
  const coat={id:'brief-ref-coat',type:'prop',name:'黑色连帽羽绒服',url:'coat.png',custom:true,shotIds:[shot.id]}
  project.brief='羽绒服广告';project.brandMarkSource=''
  project.assets=[coat]
  project.briefPhotos=[{id:'coat',number:1,kind:'product',name:coat.name,url:coat.url,description:'黑色哑光面料'},
    {id:'bag',number:2,kind:'product',name:'蓝色书包',url:'bag.png',description:'正面绣有“OTHER LABEL”'}]
  shot.title='绗缝';shot.visual='黑色连帽羽绒服正面，左胸清晰可见。'
  shot.review.assetIds=[coat.id];shot.review.prompt=shot.visual
  shot.review.assetSignature=shotAssetSignature(project,shot)
  const old=authorizeStoryboard(shot,storyboardPlan(project,shot))
  old.frameReady=true;old.phase='complete'
  project.briefPhotos[0].description+='，'+mark+'。'
  project.briefPhotos[0].markRegions=[{kind:'logo',label:mark,box:[.4,.3,.6,.37]}]
  project.briefPhotos[0].markRegionVersion=verifiedMarkRegionVersion
  shot.review.assetSignature=shotAssetSignature(project,shot)
  assert.notEqual(storyboardPlan(project,shot).signature,old.signature)
  const front=shot.visual,back='只看羽绒服背面，背部绗缝充满画面。'
  let written
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const input=JSON.parse(messages[1].content)
    assert.doesNotMatch(messages[0].content,/所有画面均不出现品牌名/)
    assert.ok(input.productMarks.some(r=>r.name===coat.name))
    assert.doesNotMatch(JSON.stringify(input.productMarks),/OTHER LABEL/)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({stillPrompt:written})}}]})
  })
  async function render(first,second,view){
    shot.cuts=[first,second].map((visual,i)=>({duration:3,storyShotIds:[i+1],visual,framing:'近景',camera:'固定'}))
    if(view)shot.review.coverage={opening:{assetId:coat.id,view,part:view==='正面'?'左胸':'后背',visual:first}}
    else delete shot.review.coverage
    shot.review.assetSignature=shotAssetSignature(project,shot)
    const plan=storyboardPlan(project,shot),run=authorizeStoryboard(shot,plan)
    assert.notEqual(run.frameId,old.frameId)
    let image
    await advanceStoryboard(project,shot,run,{...services,async writeStill(input){
      const response=await api(new Request('https://studio.test/api/studio',{method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'stillPrompt',input,credentials:{apiKey:'test'}})}))
      const result=await response.json()
      assert.equal(response.status,200,JSON.stringify(result))
      return result
    },crop:async()=> 'chest-mark.png',async call(_action,input,{requestId}){
      assert.deepEqual(input.references.map(ref=>ref.image),[coat.url,'chest-mark.png'])
      assert.equal(input.references[1].markDetail.assetId,coat.id)
      image=input.prompt
      return {taskId:requestId,status:'submitted'}
    }})
    assert.doesNotMatch(image,/OTHER LABEL|画面品牌规范|0–3 秒/)
    return image
  }
  written='羽绒服商业摄影。正面左胸白色“CALVIN KLEIN JEANS”字标和细密绗缝清晰，柔和侧光映出哑光布面。'
  assert.match(await render(front,back,'正面'),/左胸.*白色.*CALVIN KLEIN JEANS/)
  written='羽绒服商业摄影。背面绗缝清晰，黑色面料在柔和侧光下显出折痕。'
  assert.doesNotMatch(await render(back,front,'背面'),/CALVIN KLEIN JEANS|左胸/)
  shot.review.prompt='当前分镜的分段描述：\n0–3 秒\n画面：'+back+'\n景别：背面近景\n3–6 秒\n画面：'+front
  assert.doesNotMatch(await render(front,back),/CALVIN KLEIN JEANS|左胸/)
})

test('one confirmation pairs a product with every mark even when its description features only one visible surface',async()=>{
  const {project,shot}=fixture()
  const bottle={id:'brief-ref-bottle',type:'prop',name:'香水瓶',url:'bottle.jpg',custom:true,shotIds:[shot.id]}
  const photo={id:'bottle',number:1,kind:'product',name:bottle.name,url:bottle.url,description:'透明玻璃瓶，金色瓶盖。'}
  const cap={label:'瓶盖银色圆形徽标',kind:'logo',box:[.4,.12,.56,.22]}
  const body={label:'瓶身下缘白色「50 mL」字样',kind:'text',box:[.3,.66,.55,.71]}
  project.assets=[bottle];project.brief='香水广告';project.brandMarkSource='';project.briefPhotos=[photo]
  shot.title='瓶身';shot.visual='香水瓶下缘的玻璃反光。';shot.framing='瓶身特写'
  delete shot.stillPrompt
  shot.review.assetIds=[bottle.id]
  shot.review.coverage={opening:{assetId:bottle.id,view:'正面',part:'瓶身',crop:'局部',visual:shot.visual}}
  shot.review.prompt=shot.visual+'画面不出现任何品牌名、标志或文字。'
  shot.review.assetSignature=shotAssetSignature(project,shot)
  const confirmed=storyboardPlan(project,shot)
  const prior=authorizeStoryboard(shot,confirmed)
  prior.phase='stopped' // The previous writer stopped before returning a frame.
  assert.ok(needsMarkVerification(project,shot,confirmed.refs))
  await verifyMarkLocations(project,shot,confirmed.refs,{locate:async()=>({markRegions:[cap,body],markRegionVersion:verifiedMarkRegionVersion})})
  assert.ok(!needsMarkVerification(project,shot,confirmed.refs))
  const plan=storyboardPlan(project,shot,confirmed)
  assert.notEqual(plan.signature,confirmed.signature)
  assert.deepEqual(plan.marking.productMarks[0].observed,[body.label])
  assert.deepEqual(plan.marking.productMarks[0].suppressed,[cap.label])
  const run=authorizeStoryboard(shot,plan)
  let drawn=0,videoCalls=0
  await advanceStoryboard(project,shot,run,{...services,async writeStill(input){
    assert.deepEqual(input.productMarks[0].observed,[body.label])
    assert.doesNotMatch(input.reviewedPrompt,/画面不出现任何品牌名/)
    return {stillPrompt:'9:16 画幅，玻璃瓶身下缘的高光清晰。'}
  },async crop(source,region){
    assert.equal(source,bottle.url)
    return region.label===body.label?'cropped-body.png':'cropped-cap.png'
  },async call(action,input,{requestId}){
    assert.equal(action,'libtvImageSubmit')
    assert.equal(input.references.length,3)
    assert.equal(input.references[0].id,bottle.id)
    assert.deepEqual(input.references.slice(1).map(ref=>ref.image),['cropped-cap.png','cropped-body.png'])
    assert.deepEqual(input.references[2].markDetail,{assetId:bottle.id,label:body.label,kind:body.kind,siteKey:body.box.join(',')})
    assert.deepEqual(input.storyboardBindings.markSites.map(site=>site.siteKey),[cap.box.join(','),body.box.join(',')])
    assert.doesNotMatch(input.prompt,/圆形徽标|不出现任何品牌/)
    drawn++
    return {taskId:requestId,status:'done'}
  },async makeVideo(){videoCalls++}})
  assert.equal(drawn,1);assert.equal(videoCalls,1)

  // Even an offscreen label belongs to the selected product's reference set.
  photo.markRegions=[body]
  const withoutCap=storyboardPlan(project,shot)
  assert.notEqual(withoutCap.signature,run.signature)
  photo.markRegions=[{...body,box:[.26,.61,.58,.75]}]
  assert.notEqual(storyboardPlan(project,shot).signature,withoutCap.signature,'a corrected rectangle changes the actual pixels sent to the first frame')
  photo.markRegions=[cap,body]
  const same=storyboardPlan(project,shot,withoutCap)
  assert.equal(authorizeStoryboard(shot,same).frameId,run.frameId)
  shot.review.prompt+='改用蓝色侧光。'
  assert.throws(()=>storyboardPlan(project,shot,same),/分镜或参考资产已更新/)
})

test('the still image receives the vivo crop on its own case in the background of an earbud close-up',async()=>{
  const {project,shot}=fixture()
  const mark={kind:'logo',label:'充电盒正面深灰色「vivo」字标',box:[.46,.61,.55,.66]}
  const product={id:'brief-ref-buds',type:'prop',name:'耳机及充电盒',url:'buds.png',custom:true,shotIds:[shot.id]}
  project.assets=[product];project.brandMarkSource=''
  project.briefPhotos=[{id:'buds',kind:'product',number:1,url:product.url,name:product.name,description:mark.label,markRegions:[mark],markRegionVersion:verifiedMarkRegionVersion}]
  shot.review.assetIds=[product.id]
  for(const visible of [true,false]){
    shot.visual=visible?'耳柄位于最清晰的前景，后景中充电盒正面朝向镜头。':'只见前景耳柄，整个充电盒在画外。'
    shot.framing='耳柄微距';shot.review.prompt=shot.visual
    shot.review.coverage={opening:{assetId:product.id,view:'侧面',part:'耳柄',crop:'局部',visual:shot.visual}}
    shot.review.assetSignature=shotAssetSignature(project,shot)
    const plan=storyboardPlan(project,shot)
    assert.equal(plan.openingDetails.length,1)
    if(visible){
      project.briefPhotos[0].markRegions=[]
      const textOnly=storyboardPlan(project,shot)
      assert.notEqual(plan.signature,textOnly.signature,'formerly mentioning vivo in text cannot reuse a frame drawn without its reference pixels')
      project.briefPhotos[0].markRegions=[mark]
    }
    const run=authorizeStoryboard(shot,plan)
    await advanceStoryboard(project,shot,run,{...services,
      writeStill:async()=>({stillPrompt:shot.visual}),crop:async(source,entry)=>{
        assert.equal(source,product.url)
        assert.deepEqual(entry.box,mark.box)
        return 'original-vivo-crop.png'
      },call:async(action,input,{requestId})=>{
        assert.equal(action,'libtvImageSubmit')
        assert.deepEqual(input.references.map(r=>r.image),[product.url,'original-vivo-crop.png'])
        if(visible){
          assert.equal(input.references[0].type,'prop')
          assert.equal(input.references[1].markDetail.assetId,product.id)
          assert.match(input.references[1].markDetail.label,/vivo/u)
        }else assert.doesNotMatch(input.prompt,/vivo/u)
        return {taskId:requestId,status:'submitted'}
      }})
  }
})

test('nine asset references leave room for the storyboard, while unreferenced shots can render an opening still',async()=>{
  const {project,shot}=fixture(9)
  const plan=storyboardPlan(project,shot)
  assert.deepEqual(plan.refs.map(a=>a.id),shot.review.assetIds)
  const full=fixture(10)
  assert.throws(()=>storyboardPlan(full.project,full.shot),/9 张/)
  const empty=fixture(0,'1:1')
  const run=authorizeStoryboard(empty.shot,storyboardPlan(empty.project,empty.shot))
  let videoCalls=0
  await advanceStoryboard(empty.project,empty.shot,run,{...services,
    readReference:async()=>assert.fail('An empty scene has no reference to load'),
    async call(action,input,opts){
      assert.equal(action,'libtvImageSubmit')
      assert.deepEqual(input.references,[])
      assert.equal(input.mode,'storyboard')
      assert.equal(input.ratio,'1:1')
      return {status:'done',taskId:opts.requestId}
    },
    async makeVideo(receipt){assert.ok(receipt.frameReady);videoCalls++}
  })
  assert.equal(run.phase,'complete')
  assert.equal(videoCalls,1)
})

test('an interrupted submission keeps both request IDs after reload and polls the original image before video',async()=>{
  const {project,shot}=fixture(2)
  const node=crypto.randomUUID()
  Object.assign(project.assets[0],{imageRevision:node,lastImageRequest:{id:node}})
  Object.assign(project.assets[1],{custom:true,imageRevision:node,lastImageRequest:{id:node},
    markPhoto:{image:project.assets[1].url,markRegionVersion:verifiedMarkRegionVersion,markRegions:[]}})
  shot.review.assetSignature=shotAssetSignature(project,shot)
  shot.review.appearanceReviewVersion=1
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot))
  const writtenPrompt=shot.stillPrompt+' 背景呈明亮青色。'
  const saved=structuredClone(project)
  await assert.rejects(advanceStoryboard(project,shot,run,{...services,
    writeStill:async()=>({stillPrompt:writtenPrompt}),
    save:async()=>Object.assign(saved,structuredClone(project)),
    async call(action,input,{requestId}){
      assert.equal(action,'libtvImageSubmit')
      assert.equal(requestId,run.frameId)
      assert.equal(input.prompt,writtenPrompt)
      assert.deepEqual(input.references,[{id:'asset-0',name:'叶片0',image:'leaf-0.png',taskId:node},
        {id:'asset-1',name:'叶片1',image:'leaf-1.png'}])
      throw new Error('connection interrupted after submission')
    }
  }),/connection interrupted/)
  const restored=saved.shots[0]
  const resumed=authorizeStoryboard(restored,storyboardPlan(saved,restored))
  assert.deepEqual([resumed.frameId,resumed.videoId],[run.frameId,run.videoId])
  await advanceStoryboard(saved,restored,resumed,{...services,
    async call(action,input,{requestId}){
      assert.equal(action,'libtvImageSubmit')
      assert.equal(requestId,run.frameId)
      return {taskId:requestId,status:'submitted'}
    }
  })
  assert.equal(resumed.phase,'poll')
  const reopened=structuredClone(saved)
  const reopenedShot=reopened.shots[0]
  const polled=authorizeStoryboard(reopenedShot,storyboardPlan(reopened,reopenedShot))
  await advanceStoryboard(reopened,reopenedShot,polled,{...services,
    async call(action,input){
      assert.equal(action,'libtvImageStatus')
      assert.deepEqual(input,{taskId:run.frameId,verify:true})
      return {taskId:input.taskId,status:'done'}
    },
    async makeVideo(receipt){assert.equal(receipt.videoId,run.videoId)}
  })
  assert.equal(storyboardPending(reopenedShot),false)
  const next=authorizeStoryboard(reopenedShot,storyboardPlan(reopened,reopenedShot))
  assert.equal(next.frameId,run.frameId)
  assert.notEqual(next.videoId,run.videoId)
  assert.equal(next.phase,'video')
})

test('a revised approved prompt, asset photograph or aspect ratio starts a new image',()=>{
  const {project,shot}=fixture()
  const authorize=()=>authorizeStoryboard(shot,storyboardPlan(project,shot))
  const original=authorize()
  shot.review.prompt=approved.replace('叶尖','瓶口')
  const revision=authorize()
  assert.notEqual(revision.frameId,original.frameId)
  shot.review.prompt=shot.review.prompt.replace('深蓝色池塘','透明容器')
  const laterBeatEdit=authorize()
  assert.notEqual(laterBeatEdit.frameId,revision.frameId)
  project.assets[0].url='replacement.png'
  assert.throws(()=>storyboardPlan(project,shot),/复核/)
  shot.review.assetSignature=shotAssetSignature(project,shot)
  const replacement=authorize()
  assert.notEqual(replacement.frameId,laterBeatEdit.frameId)
  project.ratio='1:1'
  assert.notEqual(authorize().frameId,replacement.frameId)
})

test('a revised opening or shot prompt writes a current still using all three bound assets in order',async()=>{
  const {project,shot}=fixture(3)
  const unchanged=storyboardPlan(project,shot)
  assert.equal(unchanged.prompt,shot.stillPrompt)
  shot.review.coverage={opening:{view:'俯视',crop:'微距',part:'叶脉'}}
  const revised=storyboardPlan(project,shot)
  assert.notEqual(revised.signature,unchanged.signature)
  assert.equal(revised.prompt,'')
  const run=authorizeStoryboard(shot,revised)
  const resultText='9:16 画幅，俯视叶脉交汇处的水珠，细密的纹理清晰可见。'
  await advanceStoryboard(project,shot,run,{...services,writeStill:async input=>{
    assert.equal(input.shot.opening.part,'叶脉')
    assert.deepEqual(input.assets.map(a=>a.id),['asset-0','asset-1','asset-2'])
    return {stillPrompt:resultText}
  },call:async(action,input,{requestId})=>{
    assert.equal(input.prompt,resultText)
    assert.deepEqual(input.references.map(r=>r.image),['leaf-0.png','leaf-1.png','leaf-2.png'])
    return {taskId:requestId,status:'submitted'}
  }})
  assert.equal(storyboardPlan(project,shot).prompt,resultText)
  shot.stillPrompt='9:16 画幅，一滴水挂在淡青色叶片边缘。'
  const rewritten=storyboardPlan(project,shot)
  assert.notEqual(rewritten.signature,revised.signature)
  assert.equal(rewritten.prompt,'')
})

test('the chosen category reaches the still writer, while the drawing node gets only the finished paragraph',async()=>{
  const {project,shot}=fixture()
  project.stories=[{id:'drama',category:'剧情广告'},{id:'product',category:highEndCategory}]
  project.selected='drama'
  const ordinary=storyboardPlan(project,shot)
  assert.equal(ordinary.prompt,'')
  project.selected='product'
  shot.review.prompt=shot.review.prompt.replace('音效：一声铃响。','音效：一声铃响。\n运镜：摄影机快进快出，越过叶缘后甩镜。')+'\n\n---\n\n用户补充：远处地平线保留。'
  const premium=storyboardPlan(project,shot)
  assert.notEqual(premium.signature,ordinary.signature)
  const written='9:16 画幅，国际4A级高端商业摄影。一滴透明水珠悬于叶尖，水面虚化，侧逆光照亮轮廓。'
  await advanceStoryboard(project,shot,authorizeStoryboard(shot,premium),{...services,
    async writeStill(input){
      assert.equal(input.creativeCategory,highEndCategory)
      assert.equal(input.shot.stillPrompt,shot.stillPrompt)
      assert.match(input.reviewedPrompt,/一滴水悬在叶尖/)
      assert.match(input.reviewedPrompt,/远处地平线保留/)
      assert.doesNotMatch(input.reviewedPrompt,/海浪|铃响|快进快出|甩镜|深蓝色池塘/)
      return {stillPrompt:written}
    },async call(action,input,{requestId}){
    assert.equal(action,'libtvImageSubmit')
    assert.equal(input.prompt,written)
    return {taskId:requestId,status:'submitted'}
  }})
})

test('an old confirmed submission is polled, never redrawn with obsolete prompt instructions',async()=>{
  const {project,shot}=fixture()
  // Digest recorded by 1.1 before the separate still-prompt writer shipped.
  const run=shot.storyboardRun={signature:'rt.guwqf4.t2y574',frameId:crypto.randomUUID(),videoId:crypto.randomUUID(),phase:'draw'}
  const lookup=async(action,input)=>{
    assert.equal(action,'libtvImageStatus')
    return {taskId:input.taskId,status:'quoted'}
  }
  await assert.rejects(advanceStoryboard(project,shot,run,{...services,call:lookup}),/尚未提交/)
  shot.review.prompt+='\n采用新的俯拍角度。'
  await assert.rejects(advanceStoryboard(project,shot,run,{...services,call:()=>assert.fail('Edited legacy shot cannot use the earlier frame')}),/已更新/)
  shot.review.prompt=approved
  await assert.rejects(advanceStoryboard(project,shot,run,{...services,call:async(action,input)=>{
    assert.equal(action,'libtvImageStatus')
    return {taskId:input.taskId,status:'done'}
  },makeVideo:async()=>assert.fail('a legacy frame cannot start another paid video')}),/旧分镜图/)
  shot.sample={id:run.videoId,state:'submitted'}
  await advanceStoryboard(project,shot,run,{...services,call:()=>assert.fail('the existing video was already submitted')})
  assert.equal(run.phase,'complete')
})

test('an old project writes its missing still on demand and a concurrent edit invalidates the result before drawing',async()=>{
  const {project,shot}=fixture()
  delete shot.stillPrompt
  delete shot.stillPromptBasis
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot))
  await assert.rejects(advanceStoryboard(project,shot,run,{...services,
    async writeStill(input){
      assert.equal(input.shot.id,shot.id)
      assert.deepEqual(input.assets.map(a=>a.id),['asset-0'])
      shot.review.prompt+='\n用户补充：水滴在左上角。'
      return {stillPrompt:'9:16，水珠在右下角。'}
    },call:async()=>assert.fail('Discarded writing cannot generate an image')
  }),/已更新/)
  assert.equal(run.stillPrompt,'')
})

test('retrying a confirmed failed image after the UI stops it creates a fresh image and video request',async()=>{
  const {project,shot}=fixture()
  const run=authorizeStoryboard(shot,storyboardPlan(project,shot))
  await assert.rejects(advanceStoryboard(project,shot,run,{...services,
    async call(action,input,{requestId}){return {status:'failed',taskId:requestId,reason:'image generation failed'}}
  }),/image generation failed/)
  assert.equal(run.imageFailed,true)
  run.phase='stopped'
  const next=authorizeStoryboard(shot,storyboardPlan(project,shot))
  assert.notEqual(next.frameId,run.frameId)
  assert.notEqual(next.videoId,run.videoId)
  assert.equal(next.phase,'draw')
})
