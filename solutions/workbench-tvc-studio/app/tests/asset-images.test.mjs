import assert from 'node:assert/strict'
import test from 'node:test'
import {applyFinishedImage,assetImageStatus,awaitingImage,imageCheckDelay,imageInProgress,migrateImageJobs,normalizeSceneSettings,refreshAssetImage,rememberFailedLookCorrection,sceneStyleInput,submitAssetImage,supersedeAssetImage,signTextRule} from '../public/asset-images.mjs'
import {sceneSpaceText} from '../public/scene-contents.mjs'
import {assetBrandProducts} from '../public/asset-brand.mjs'
import {premiumImageDirection} from '../public/creative-direction.mjs'
import {highEndCategory} from '../public/creative-category.mjs'
import {assetText} from '../public/templates.mjs'
import {defaultVideoPrompt,invalidateVideoAppearance,shotAssetSignature} from '../public/video-prompts.mjs'
import {query} from '../companion/generation.mjs'
import {imageChanged,lookSignature,lookStatus,lookWaitMessage,outfitBlocker,waitingSource} from '../public/character-looks.mjs'
import {wardrobeTargets} from '../public/wardrobe.mjs'
import {syncReplacedGarments} from '../public/garment-copy.mjs'
import {currentVideoAppearance,hasAppearanceChange,needsVideoPhotoObservation,previousAssetAppearances,recordAppearanceChange,recordVideoPhotoObservation,videoPhotoRevision} from '../public/asset-appearance.mjs'


const asset=name=>({id:name,name,type:'prop',details:'',description:'',style:'',shotIds:[]})
const submitted=id=>({taskId:id,status:'submitted'})

test('scene style refinement carries the selected category even when reference wording mentions TVC',()=>{
  const project={brief:'仅参考 TVC 的构图',stories:[{id:'chosen',category:'剧情广告'}],selected:'chosen',assets:[],shots:[]}
  assert.equal(sceneStyleInput(project,{},[]).creativeCategory,'剧情广告')
})

test('a garment change expires its wearer’s shot and the next recap while preserving unrelated reviews and submitted footage',()=>{
  const dress=asset('连衣裙'),role={...asset('女主'),type:'character',shotIds:['dress-shot'],look:{wearableIds:[dress.id]}}
  const shots=['opening','dress-shot','recap','ending'].map(id=>({id,review:{prompt:id},error:'先前的状态'}))
  const project={shots,assets:[dress,role]},[opening,worn,recap,ending]=shots
  const signedBefore=shotAssetSignature(project,worn)
  worn.review.assetSignature=signedBefore
  worn.video={url:'previous-film'};worn.sample={state:'submitted',id:'live-task',assetSignature:signedBefore}
  recap.sample={state:'quoted',id:'old-quote'}
  dress.imageRevision='new-photo';dress.details='不对称下摆'
  invalidateVideoAppearance(project,[dress.id])
  assert.deepEqual([opening.review,ending.review],[{prompt:'opening'},{prompt:'ending'}])
  assert.ok(!opening.promptChanged&&!ending.promptChanged)
  assert.equal(worn.review,undefined);assert.equal(recap.review,undefined)
  assert.equal(worn.video.url,'previous-film');assert.equal(worn.sample.id,'live-task');assert.ok(worn.promptChanged)
  assert.equal(recap.sample,undefined);assert.equal(recap.error,undefined)
  const freshReview={assetSignature:shotAssetSignature(project,worn)}
  worn.review=freshReview;worn.sample={id:'current-task',state:'quoted',...freshReview};delete worn.promptChanged
  invalidateVideoAppearance(project,[dress.id])
  assert.equal(worn.review,freshReview);assert.equal(worn.sample.id,'current-task');assert.equal(worn.promptChanged,undefined)
})

test('replacement evidence keeps successive specifications separate from the current asset, including legacy photo replacements',()=>{
  const red={...asset('红色纱裙'),details:'多层薄纱',url:'private-original-photo'}
  red.original=assetText(red)
  const blue={...red,name:'蓝色礼裙',details:'鱼尾下摆'}
  const ivory={...blue,name:'米白色吊带裙',details:'腰部斜褶，不对称裙摆'}
  recordAppearanceChange(blue,red)
  recordAppearanceChange(ivory,blue)
  assert.equal(hasAppearanceChange(red),false)
  assert.equal(hasAppearanceChange(ivory),true)
  assert.deepEqual(previousAssetAppearances(ivory),[assetText(red),assetText(blue)])
  assert.doesNotMatch(JSON.stringify(ivory.appearanceHistory),/private-original-photo|不对称裙摆/)
  const legacy={...blue,custom:true,imageRevision:'upload',original:assetText(red)}
  delete legacy.appearanceHistory;delete legacy.appearanceUpdatedAt
  assert.deepEqual(previousAssetAppearances(legacy),[assetText(red)])
  const redraw={...red}
  applyFinishedImage(redraw,'new-render',[redraw],{id:'next-image'})
  assert.equal(hasAppearanceChange(redraw),true)
  assert.deepEqual(previousAssetAppearances(redraw),[])
})

test('video appearance describes the delivered image, caches by revision and keeps user-confirmed upload text intact',()=>{
  const prop={...asset('裙子'),description:'红色薄纱裙',url:'first-photo',imageRevision:'1'}
  assert.equal(needsVideoPhotoObservation(prop),false)
  const current={...prop,url:'second-photo',imageRevision:'2'}
  recordAppearanceChange(current,prop)
  assert.equal(needsVideoPhotoObservation(current),true)
  const before=assetText(current)
  const fields={description:'米白色单层裙，腰部收褶。',details:'不对称裙摆。',style:'自然柔光。'}
  assert.equal(recordVideoPhotoObservation(current,'1',fields),false)
  assert.equal(recordVideoPhotoObservation(current,'2',{}),false)
  assert.equal(recordVideoPhotoObservation(current,videoPhotoRevision(current),{...fields,name:'忽略模型命名'}),true)
  assert.deepEqual(currentVideoAppearance(current),fields)
  assert.equal(assetText(current),before)
  assert.ok(previousAssetAppearances(current).some(old=>old.includes('红色薄纱裙')))
  assert.equal(needsVideoPhotoObservation(current),false)
  const third={...current,url:'third-photo',imageRevision:'3'}
  recordAppearanceChange(third,current)
  assert.equal(currentVideoAppearance(third),undefined)
  assert.ok(previousAssetAppearances(third).some(old=>old.includes('米白色单层裙')))
  assert.equal(needsVideoPhotoObservation(third),true)
  const uploaded={...third,custom:true}
  assert.equal(needsVideoPhotoObservation(uploaded),false)
  assert.equal(recordVideoPhotoObservation(uploaded,'3',fields),false)
})

test('the original suit in a change of clothes is text-to-image on both generation and redraw despite catalog prop links',async()=>{
  const suit=asset('深灰色西装'),watch=asset('银色手表'),coat=asset('卡其色风衣')
  const base={...asset('女主 · 深灰色西装'),type:'character',look:{identity:'女主',state:'深灰色西装',order:1,wearableIds:[watch.id]}}
  const after={...asset('女主 · 卡其风衣'),type:'character',look:{identity:'女主',state:'卡其风衣',order:2,wearableIds:[coat.id]}}
  const assets=[after,watch,suit,coat,base],sent=[]
  const opts={assets,...options(async(_action,input,id)=>{sent.push(input);return submitted(id)}),readReference:()=>assert.fail('the initial look does not read a reference image')}
  assert.equal(lookWaitMessage(base,assets),'')
  await submitAssetImage(base,opts)
  await refreshAssetImage(base,{call:async()=>({taskId:base.job.id,status:'done'}),download:async()=>'original face'})
  delete base.imagePreviewPending
  await submitAssetImage(base,{...opts,redraw:true})
  assert.equal(sent.length,2)
  for(const input of sent){
    assert.equal(input.mode,undefined);assert.equal(input.references,undefined)
    assert.match(input.prompt,/深灰色西装/)
  }
})

test('a worn garment must be available and displayable before a look can submit, including an older incomplete binding',async()=>{
  const base={...asset('女主 · 深灰西装'),type:'character',look:{identity:'女主',state:'深灰西装',order:1,wearableIds:[]},url:'identity-photo'}
  const after={...asset('女主 · 卡其风衣'),type:'character',look:{identity:'女主',state:'换装后',order:2,wearableIds:[]}}
  const coat=asset('卡其色风衣'),watch=asset('银色手表'),assets=[after,watch,base,coat]
  const sent=[]
  const run=()=>submitAssetImage(after,{assets,...options(async(action,input,id)=>{sent.push(input);return submitted(id)})})
  assert.equal(lookWaitMessage(after,assets),'等待「卡其色风衣」就绪')
  await assert.rejects(run(),/卡其色风衣/)
  coat.url='previous photo';coat.job={channel:'libtv',status:'submitted'}
  await assert.rejects(run(),/卡其色风衣/)
  delete coat.job;coat.url='new coat photo';coat.imagePreviewPending=true
  await assert.rejects(run(),/卡其色风衣/)
  delete coat.imagePreviewPending;coat.error='下载或显示失败'
  await assert.rejects(run(),/卡其色风衣/)
  assert.deepEqual(sent,[]);assert.equal(after.job,undefined)
  delete coat.error
  await run()
  assert.deepEqual(sent[0].references,['identity-photo','new coat photo'])
  assert.match(sent[0].prompt,/图2「卡其色风衣」/)
})

test('changing a wearable invalidates only its wearers, and redraw binds the actual new photograph and original identity',async()=>{
  const base={...asset('演员 · 西装'),type:'character',url:'face',look:{identity:'演员',state:'黑西装',order:1,wearableIds:[]}}
  const coat={...asset('外套'),url:'old garment',custom:true}
  const after={...base,id:'after',url:'old actor',custom:true,look:{...base.look,state:'外套',order:2,wearableIds:[coat.id]}}
  const assets=[base,after,coat]
  after.lookMatch={signature:lookSignature(after,assets),approved:true}
  assert.equal(outfitBlocker(assets),'')
  coat.url='new uploaded garment';imageChanged(coat,assets)
  assert.equal(lookStatus(base,assets),'');assert.equal(lookStatus(after,assets),'需要重绘')
  assert.ok(outfitBlocker(structuredClone(assets)))
  let payload
  await submitAssetImage(after,{assets,redraw:true,...options(async(_action,input,id)=>{payload=input;return submitted(id)})})
  assert.equal(payload.mode,'characterLook');assert.deepEqual(payload.references,['face','new uploaded garment'])
  assert.match(payload.prompt,/四个视图/);assert.match(payload.prompt,/照片优先/)
  const oldJob=after.job.id
  imageChanged(coat,assets);assert.equal(after.discardPendingImage,true)
  assert.equal(await refreshAssetImage(after,{call:async()=>({taskId:oldJob,status:'done'}),download:()=>assert.fail()}),false)
  assert.equal(after.url,'old actor');assert.ok(outfitBlocker(assets))
  base.url='';assert.equal(waitingSource(after,assets).asset,base)
})

test('replacing a dress updates the editable fields and the actual redraw prompt for each wearer',async()=>{
  const dress={...asset('不规则吊带裙'),previousWearableName:'白色连衣长裙',url:'new dress photo',custom:true,
    description:'米白色细肩带，腰侧斜褶',details:'不对称下摆',imageRevision:'upload1'}
  const actor={...asset('女主 · 沙漠造型'),type:'character',url:'identity photo',
    description:'年龄：20岁；发型：长直发。身穿白色连衣长裙。',details:'上装：无（裙子为连身设计）；下装：白色连衣长裙，圆领无袖，裙摆为多层薄纱；鞋子：赤脚；配饰：银色手链',
    style:'轻盈自然，白色长裙与沙漠形成柔和对比，突出薄纱的透光质感。',look:{identity:'女主',state:'沙漠造型',order:1,wearableIds:[dress.id]}}
  const second={...structuredClone(actor),id:'b',name:'乙 · 白色连衣长裙'}
  const other={...structuredClone(actor),id:'c',look:{identity:'丙',state:'沙漠造型',order:1,wearableIds:[]}}
  const before=structuredClone(other),assets=[actor,second,other,dress]
  assert.deepEqual(syncReplacedGarments(assets),[actor,second])
  for(const role of [actor,second]){
    assert.match(role.details,/米白色细肩带，腰侧斜褶/);assert.match(role.details,/不对称下摆/)
    assert.match(role.details,/鞋子：赤脚；配饰：银色手链/);assert.equal(role.style,'轻盈自然。')
    assert.match(role.description,/年龄：20岁；发型：长直发/)
    assert.doesNotMatch([role.name,role.description,role.details,role.style].join(' '),/薄纱|圆领|白色连衣长裙/)
  }
  assert.equal(second.name,'乙 · 不规则吊带裙');assert.deepEqual(other,before)
  let payload
  const focused=(source,purpose)=>purpose+' from '+source.url
  await submitAssetImage(actor,{assets,redraw:true,readReference:focused,...options(async(_action,input,id)=>{payload=input;return submitted(id)})})
  assert.deepEqual(payload.references,['portrait from identity photo','product from new dress photo'])
  assert.match(payload.prompt,/正面长端和短端与照片同侧/)
  assert.match(payload.prompt,/米白色细肩带/);assert.doesNotMatch(payload.prompt,/薄纱|圆领|白色连衣长裙/)
  actor.details+='；手工修改'
  assert.deepEqual(syncReplacedGarments(assets),[]);assert.match(actor.details,/手工修改/)
})

test('older photo replacements migrate once and preserve other accessories in a shared slot',()=>{
  const watch={...asset('金色方表'),original:'名称：银色手表\n描述：旧表',url:'photo',imageRevision:'u',custom:true,description:'方形表盘',details:'皮表带'}
  const role={...asset('男主'),type:'character',look:{identity:'男主',state:'通勤',order:1,wearableIds:[watch.id]},
    description:'短发男子',style:'冷调',details:'上装：蓝色衬衫；配饰：银色手表，圆形表盘、黑色腰带'}
  const assets=[watch,role]
  assert.deepEqual(syncReplacedGarments(assets),[role])
  assert.match(role.details,/蓝色衬衫/);assert.match(role.details,/黑色腰带/);assert.match(role.details,/金色方表，方形表盘/)
  assert.doesNotMatch(role.details,/银色手表|圆形表盘/);assert.deepEqual(syncReplacedGarments(assets),[])
})

test('a linked redrawn garment uses the original upload and only generated sheets supply a cropped identity',async()=>{
  const dress={...asset('不规则长裙'),url:'generated prop angles',garmentReference:{photo:'user upload'}}
  const role={...asset('女主'),type:'character',custom:true,url:'custom identity',look:{identity:'女主',order:1,state:'长裙',wearableIds:[dress.id]}}
  const payloads=[]
  const opts={assets:[dress,role],redraw:true,readReference:(a,purpose)=>[a.url,purpose].filter(Boolean).join('/'),
    ...options(async(_,input,id)=>{payloads.push(input);return submitted(id)})}
  await submitAssetImage(role,opts)
  assert.deepEqual(payloads[0].references,['custom identity','user upload/product'])
  delete role.job
  role.custom=false
  await submitAssetImage(role,{...opts,wardrobe:{part:'整套服装',note:'长裙',photo:'other dress'}})
  assert.deepEqual(payloads[1].references,['custom identity/portrait','other dress/product'])
  delete role.job
  await submitAssetImage(role,{...opts,wardrobe:{part:'鞋子',note:'短靴',photo:'boots'}})
  assert.deepEqual(payloads[2].references,['custom identity','boots/product'])
})

test('finished queue with no media reconciles the exact official history record',async()=>{
  const pending={submit_id:'scene',gen_status:'querying',estimated_remaining_seconds:0,queue_info:{queue_idx:0,queue_status:'Finish'}}
  const history=[{submit_id:'unrelated',gen_status:'success'}, {...pending,commerce_info:{credit_count:0}}]
  const calls=[]
  const run=async args=>{calls.push(args);return JSON.stringify(args[0]==='list_task'?history:pending)}
  assert.deepEqual(await query('image','scene',run),{taskId:'scene',status:'awaiting_result',reportedCredits:0})
  assert.deepEqual(calls[1],['list_task','--submit_id=scene','--limit=1'])
  history[1].gen_status='success'
  assert.equal((await query('image','scene',run)).status,'done')
  history[1].gen_status='fail';history[1].fail_reason='内容审核失败'
  await assert.rejects(query('image','scene',run),/内容审核失败/)
})

const options=call=>({projectId:crypto.randomUUID(),projectName:'测试',call,save:async()=>{}})

test('outfit feedback edits the reviewed four-view sheet and preserves the wearable and unrelated tasks',async()=>{
  const identity={...asset('青年原造型'),type:'character',url:'first look',look:{identity:'青年',order:1,wearableIds:[]}}
  const item={...asset('真无线耳机及充电盒'),url:'product sheet',garmentReference:{photo:'original earbud set'}}
  const actor={...asset('青年第二套'),type:'character',url:'current four views',imageRevision:'render-2',
    details:'旧设定：腰间悬挂产品。',look:{identity:'青年',order:2,wearableIds:[item.id]}}
  const other={...asset('无关场景'),job:{id:'other',channel:'libtv',status:'submitted'}}
  const assets=[identity,actor,item,other],before=structuredClone([identity,item,other])
  const signature=lookSignature(actor,assets)
  actor.wardrobeEdit={part:'鞋子',note:'换旧鞋',photo:'old shoe',signature}
  actor.lookMatch={signature,approved:false}
  const correction={feedback:'去掉人物旁边的耳机和耳机盒，去掉腰上的耳机，其余不变',
    prompt:'将人物身旁的耳机及充电盒清除为原白底。正视图腰部恢复连续的衣料，保留耳内佩戴的耳机。',sourceRevision:'render-2',signature}
  const sent=[]
  const opts={...options(async(_action,payload,id)=>{sent.push(payload);return submitted(id)}),assets,redraw:true,
    readReference:(ref,purpose)=>[ref.url,purpose].filter(Boolean).join('/')}
  await submitAssetImage(actor,{...opts,lookCorrection:correction})
  assert.equal(sent[0].mode,'characterLook')
  assert.deepEqual(sent[0].references,['current four views','original earbud set/product'])
  assert.ok(sent[0].prompt.includes(correction.prompt)&&sent[0].prompt.includes(correction.feedback))
  assert.doesNotMatch(sent[0].prompt,/腰间悬挂产品|换旧鞋/)
  assert.equal(actor.url,'current four views')
  assert.equal(actor.lookCorrection,undefined)
  const job=structuredClone(actor.job)
  assert.equal(job.wardrobe,undefined)
  const copy={...actor,job:{...job}}
  assert.equal(await refreshAssetImage(copy,{call:async()=>({taskId:job.id,status:'done'}),download:async()=>'corrected four views'}),true)
  applyFinishedImage(actor,copy.url,assets,job)
  delete actor.job;delete actor.imagePreviewPending
  assert.equal(actor.lookCorrection.sourceRevision,actor.imageRevision)
  assert.equal(lookStatus(actor,assets),'待核对穿搭')
  assert.deepEqual([identity,item,other],before)

  // A second review targets the displayed result and keeps the prior correction if it fails.
  const second={...actor.lookCorrection,feedback:'头部特写中的耳机往上微调。',prompt:'仅微调头部特写的佩戴位置。'}
  await assert.rejects(submitAssetImage(actor,{...opts,lookCorrection:second,call:async()=>{throw Object.assign(Error('额度不足'),{status:402})}}),/额度不足/)
  assert.equal(actor.url,'corrected four views');assert.equal(actor.lookCorrection.prompt,correction.prompt)
  await submitAssetImage(actor,{...opts,lookCorrection:second})
  assert.deepEqual(sent[1].references,['corrected four views','original earbud set/product'])
  assert.ok(sent[1].prompt.includes(second.prompt))
  assert.deepEqual(actor.job.lookCorrection,second)
  applyFinishedImage(actor,'second result',assets,actor.job)
  delete actor.job;delete actor.imagePreviewPending
  const reopened=structuredClone(assets),reopenedActor=reopened.find(a=>a.id===actor.id)
  await submitAssetImage(reopenedActor,{...opts,assets:reopened})
  assert.deepEqual(sent[2].references,['second result','original earbud set/product'])
  assert.ok(sent[2].prompt.includes(second.prompt))
  supersedeAssetImage(reopenedActor)
  assert.equal(reopenedActor.lookCorrection,undefined)
})

test('outfit edits stop before submitting when either the inspected sheet or the wearable has changed',async()=>{
  const item={...asset('耳机'),url:'earbuds',imageRevision:'earbuds-v1'}
  const actor={...asset('青年'),type:'character',look:{order:1,identity:'青年',wearableIds:[item.id]},url:'actor',imageRevision:'v1'}
  const assets=[actor,item],signature=lookSignature(actor,assets)
  const correction={feedback:'移除腰间耳机',prompt:'腰部恢复成黑色衣料',sourceRevision:'v1',signature}
  const opts={...options(()=>assert.fail('must not send an obsolete edit')),assets,redraw:true,lookCorrection:correction}
  for(const change of [()=>{actor.imageRevision='v2'},()=>{item.imageRevision='earbuds-v2'}]){
    actor.imageRevision='v1';item.imageRevision='earbuds-v1'
    await assert.rejects(submitAssetImage(actor,{...opts,save:async()=>change()}),/已更新/)
    assert.equal(actor.job,undefined)
    assert.equal(actor.url,'actor')
  }
})

test('a failed accepted outfit edit can be retried against the same sheet after reopening',async()=>{
  const item={...asset('耳机'),url:'earbuds',imageRevision:'item-v1'}
  const actor={...asset('青年'),type:'character',url:'reviewed sheet',imageRevision:'v2',look:{identity:'青年',order:1,wearableIds:[item.id]}}
  const assets=[actor,item],signature=lookSignature(actor,assets)
  const previous=actor.lookCorrection={feedback:'调整耳机',prompt:'调整头部视图',sourceRevision:'v2',signature}
  const correction={...previous,feedback:'去掉腰部耳机',prompt:'恢复腰部衣料，其余保持'}
  const opts={...options(async(_,input,id)=>{assert.ok(input.prompt.includes(correction.prompt));return submitted(id)}),assets,redraw:true}
  await submitAssetImage(actor,{...opts,lookCorrection:correction})
  const job=actor.job
  assert.equal(await refreshAssetImage(actor,{call:async()=>({taskId:job.id,status:'failed',reason:'生成失败'})}),false)
  rememberFailedLookCorrection(actor,job,assets)
  assert.deepEqual(actor.lastImageRequest.failedLookCorrection,correction)
  assert.deepEqual(actor.lookCorrection,previous)
  const reopened=structuredClone(assets)
  await submitAssetImage(reopened[0],{...opts,assets:reopened})
  assert.deepEqual(reopened[0].job.lookCorrection,correction)

  delete actor.lastImageRequest.failedLookCorrection
  item.imageRevision='different'
  rememberFailedLookCorrection(actor,job,assets)
  assert.equal(actor.lastImageRequest.failedLookCorrection,undefined)
})

test('changing clothes on the actor updates only the linked prop; its redraw uses the upload without invalidating the new actor again',async()=>{
  const dress={...asset('旧长裙'),id:'dress',custom:true,url:'old dress',markPhoto:{image:'old upload',markRegions:[]}}
  const watch={...asset('手表'),url:'old watch'}
  const hero={...asset('女主 · 旧长裙'),type:'character',description:'长发。身穿红色旧长裙。',details:'下装：旧长裙，多层薄纱；鞋子：棕色短靴',style:'顶光，红裙透光。',url:'old actor',look:{identity:'女主',state:'旧长裙',order:1,wearableIds:[dress.id,watch.id]}}
  const other={...hero,id:'other',look:{...hero.look,identity:'另一人'}}
  const assets=[hero,other,dress,watch],sent=[]
  const markRegions=[{kind:'logo',label:'肩带金色花形徽标',box:[.32,.17,.36,.2]}]
  const draft=hero.wardrobeDraft={part:'整套服装',item:{name:'吊带连衣裙',description:'腰侧收褶',details:'斜下摆',style:'哑光',markRegions},note:'吊带连衣裙，腰侧收褶',photo:'new dress'}
  draft.targetId=wardrobeTargets(hero,assets,draft).selected
  assert.equal(draft.targetId,dress.id)
  const opts={...options(async(_,input,id)=>{sent.push(input);return submitted(id)}),assets,redraw:true,project:{stories:[{id:'selected',category:highEndCategory}],selected:'selected'}}
  await submitAssetImage(hero,{...opts,wardrobe:draft})
  assert.equal(dress.url,'old dress');assert.equal(dress.lookRefreshRequired,undefined)
  applyFinishedImage(hero,'new actor',assets,hero.job);delete hero.job;delete hero.imagePreviewPending;delete hero.discardPendingImage
  assert.deepEqual(sent[0].references,['old actor','new dress'])
  assert.equal(dress.name,'吊带连衣裙');assert.equal(lookStatus(dress,assets),'需要重绘')
  assert.equal(dress.garmentReference.photo,'new dress')
  assert.deepEqual(dress.garmentReference.markRegions,markRegions)
  assert.equal(dress.markPhoto,undefined)
  assert.match(previousAssetAppearances(dress).join('\n'),/旧长裙/)
  for(const wearer of [hero,other]){
    assert.doesNotMatch([assetText(wearer),wearer.look.state].join(' '),/旧长裙|红裙|薄纱/)
    assert.match(wearer.details,/腰侧收褶/);assert.match(wearer.details,/棕色短靴/)
    assert.match(previousAssetAppearances(wearer).join('\n'),/多层薄纱/)
  }
  assert.equal(waitingSource(hero,assets).asset.id,dress.id);assert.ok(outfitBlocker(assets))
  assert.equal(watch.lookRefreshRequired,undefined)
  await submitAssetImage(dress,opts)
  assert.deepEqual(sent[1].references,['new dress']);assert.equal(sent[1].mode,'garmentReference');assert.match(sent[1].prompt,/只输出该单品/)
  applyFinishedImage(dress,'new prop sheet',assets,dress.job);delete dress.job;delete dress.imagePreviewPending
  assert.deepEqual(dress.garmentReference.markRegions,markRegions)
  assert.equal(dress.url,'new prop sheet');assert.equal(waitingSource(hero,assets),undefined)
  assert.equal(lookStatus(hero,assets),'待核对穿搭');assert.equal(lookStatus(other,assets),'需要重绘')
  supersedeAssetImage(dress);dress.url='direct replacement';imageChanged(dress,assets)
  assert.equal(dress.garmentReference,undefined);assert.equal(lookStatus(hero,assets),'需要重绘')
  await submitAssetImage(hero,opts)
  assert.ok(sent[2].references.includes('direct replacement'));assert.ok(!sent[2].references.includes('new dress'))
  for(const input of sent){
    assert.equal(input.creativeCategory,highEndCategory)
    assert.ok(input.prompt.startsWith(premiumImageDirection+'\n'))
  }
})

test('ambiguous wardrobe items require a choice; an explicitly new item gets one linked prop after success',()=>{
  const left={...asset('银色手表'),id:'silver'},right={...asset('黑色手表'),id:'black'}
  const actor={...asset('主角'),type:'character',url:'before',shotIds:['s'],look:{identity:'主角',state:'日常',order:1,wearableIds:['silver','black']}}
  const assets=[left,right,actor],draft=actor.wardrobeDraft={part:'配饰',note:'金色手表',photo:'ref',item:{name:'金色手表'}}
  assert.equal(wardrobeTargets(actor,assets,draft).selected,'')
  draft.targetId='new'
  const job={id:'new-look',submittedAt:45,wardrobe:{part:draft.part,note:draft.note,fromDraft:true,targetId:'new'}}
  const prop=applyFinishedImage(actor,'after',assets,job)
  assert.equal(prop.type,'prop');assert.deepEqual(prop.shotIds,['s']);assert.equal(prop.garmentReference.photo,'ref')
  assert.ok(actor.look.wearableIds.includes(prop.id));assert.equal(assets.length,4)
})

test('wardrobe results replace the current actor, preserve the selected garment for redraw, and reject the previous bytes',async()=>{
  const hero={...asset('女主'),type:'character',url:'original actor',wardrobeDraft:{part:'整套服装',note:'米色连衣裙',photo:'uploaded dress'}}
  const input=[],opts={...options(async(_,payload,id)=>{input.push(payload);return submitted(id)}),redraw:true}
  await submitAssetImage(hero,{...opts,wardrobe:hero.wardrobeDraft})
  const receipt=hero.job
  const status={call:async()=>({taskId:hero.job.id,status:'done'})}
  const copy={...hero,job:{...receipt}}
  assert.ok(await refreshAssetImage(copy,{...status,download:async()=>'actor wearing dress'}))
  applyFinishedImage(hero,copy.url,[hero],receipt)
  delete hero.job;delete hero.imagePreviewPending
  assert.equal(hero.url,'actor wearing dress');assert.equal(hero.imageRevision,receipt.id)
  assert.equal(hero.wardrobeEdit.photo,'uploaded dress');assert.match(hero.details,/米色连衣裙/)
  hero.wardrobeDraft={part:'鞋子',note:'',photo:'unsubmitted shoe'}
  await submitAssetImage(hero,opts)
  assert.deepEqual(input[1].references,['actor wearing dress','uploaded dress'])
  assert.equal(await refreshAssetImage(hero,{...status,download:async()=>hero.url}),false)
  assert.match(hero.error,/重绘/);assert.equal(hero.imageRevision,receipt.id)
  assert.equal(hero.wardrobeEdit.photo,'uploaded dress')
})

test('legacy wardrobe receipt can be resumed without generating a second image',()=>{
  const hero={...asset('主角'),type:'character',url:'old',wardrobeDraft:{part:'鞋子',photo:'reference',provider:'libtv',requestId:'original',result:'preview'}}
  assert.equal(migrateImageJobs([hero]),true)
  assert.equal(hero.job.id,'original');assert.equal(hero.job.status,'done')
  assert.equal(migrateImageJobs([hero]),false)
  applyFinishedImage(hero,'new',[hero],hero.job)
  assert.equal(hero.url,'new');assert.equal(hero.wardrobeEdit.photo,'reference')
})

test('an unbranded brief does not authorize a logo invented in an old asset description',async()=>{
  const coat={...asset('旧皮衣'),description:'黑色皮衣。胸口印有北岸 Logo。'}
  for(const brandMarkSource of ['','北岸 Logo']){
    const branding={brief:brandMarkSource?'皮衣胸口展示北岸 Logo':'一件黑色皮衣',brandMarkSource}
    await submitAssetImage({...coat},{...options(async(_action,input,id)=>{
      assert.match(input.prompt,/画面品牌规范：/)
      assert.equal(input.prompt.includes('胸口印有北岸 Logo'),Boolean(brandMarkSource))
      if(!brandMarkSource)assert.match(input.prompt,/所有画面均不出现品牌名/)
      return submitted(id)
    }),branding,redraw:true})
  }
})

test('the photographed chest lettering reaches the first and redrawn look with its product image, and stays off the set and incidental props',async()=>{
  const photo={id:'coat',name:'黑色连帽羽绒服',kind:'product',description:'黑色横绗缝，左胸白色“CALVIN KLEIN JEANS”字标。',url:'original coat'}
  const style={id:'style',kind:'style',name:'棚拍',description:'衣身为蓝色，印有“OTHER LABEL”字标。',url:'art direction'}
  const project={brief:'羽绒服广告',brandMarkSource:'',briefPhotos:[photo,style]}
  const coat={...asset(photo.name),id:'brief-ref-coat',url:photo.url,custom:true}
  const actor={...asset('模特 · 黑色羽绒服'),type:'character',referenceIds:['brief-ref-style'],details:'上装：羽绒服无品牌标识。',
    look:{identity:'模特',state:'黑色羽绒服',order:1,wearableIds:[coat.id]}}
  const later={...asset('模特 · 衬衫'),type:'character',look:{identity:'模特',state:'衬衫',order:2,wearableIds:[]}}
  const other=asset('金属衣架'),scene={...asset('白棚'),type:'scene'}
  const assets=[coat,actor,later,other,scene]
  const sent=async(a,opts={})=>{
    let result
    await submitAssetImage(a,{assets,project,...options(async(_,input,id)=>{result=input;return submitted(id)}),...opts})
    delete a.job
    return result
  }
  const first=await sent(actor)
  assert.deepEqual(first.references,[photo.url,style.url])
  actor.url='old look'
  const redrawn=await sent(actor,{redraw:true})
  assert.deepEqual(redrawn.references,['old look',photo.url,style.url])
  for(const input of [first,redrawn]){
    assert.match(input.prompt,/左胸白色“CALVIN KLEIN JEANS”字标/)
    assert.doesNotMatch(input.prompt,/所有画面均不出现品牌名|羽绒服无品牌标识|OTHER LABEL/)
  }
  for(const a of [other,scene])assert.doesNotMatch((await sent(a)).prompt,/CALVIN KLEIN JEANS|OTHER LABEL/)
  const switched={part:'上装',targetId:coat.id,item:{name:'新羽绒服'},photo:'replacement coat',note:'新羽绒服'}
  const replaced=await sent(actor,{wardrobe:switched})
  assert.deepEqual(replaced.references,['old look','replacement coat'])
  assert.doesNotMatch(replaced.prompt,/CALVIN KLEIN JEANS/)
  const branded={...switched,item:{name:'新羽绒服',description:'右袖为黑色“CALVIN KLEIN JEANS”刺绣字标。'}}
  const newWardrobe=await sent(actor,{wardrobe:branded})
  assert.match(newWardrobe.prompt,/右袖为黑色“CALVIN KLEIN JEANS”刺绣字标/)
  assert.doesNotMatch(newWardrobe.prompt,/左胸白色/)
  const garment={...coat,custom:false,garmentReference:{photo:photo.url}}
  const original=await sent(garment,{redraw:true})
  assert.equal(original.mode,'garmentReference')
  assert.deepEqual(original.references,[photo.url])
  assert.match(original.prompt,/左胸白色“CALVIN KLEIN JEANS”字标/)
  coat.url='new unmarked coat'
  assert.doesNotMatch((await sent(actor,{redraw:true})).prompt,/CALVIN KLEIN JEANS/)
  Object.assign(coat,{descriptionSource:'photo',description:'新外套，右袖为金色“CALVIN KLEIN JEANS”印字，背后有“UNRELATED”字样。'})
  const newCoat=await sent(actor,{redraw:true})
  assert.match(newCoat.prompt,/右袖为金色“CALVIN KLEIN JEANS”印字/)
  assert.doesNotMatch(newCoat.prompt,/左胸白色|UNRELATED/)
  const newMark='右胸白色「NORTH LAB」刺绣字标'
  coat.markPhoto={image:coat.url,visibleMarks:[newMark]}
  const identified=await sent(actor,{redraw:true})
  assert.ok(identified.prompt.includes(newMark))
  assert.doesNotMatch(identified.prompt,/CALVIN KLEIN JEANS|UNRELATED/)
})

test('legacy single-photo manifests supply brand details only to their bound product and its wearer',()=>{
  const product={name:'羽绒服',description:'左胸印有“LIGHT”字标。'}
  const prop={...asset(product.name),id:'brief-product'},other=asset('衣架')
  const role={...asset('模特'),type:'character',look:{identity:'模特',order:1,wearableIds:[prop.id]}}
  const assets=[prop,other,role],project={brief:'羽绒服广告',product}
  for(const a of [prop,role])assert.deepEqual(assetBrandProducts(a,assets,[],project),[{name:'羽绒服',marks:['左胸印有“LIGHT”字标']}])
  assert.deepEqual(assetBrandProducts(other,assets,[],project),[])
  const replacement={...prop,descriptionSource:'photo',description:'黑色哑光棉服，侧袋拉链。'}
  assert.deepEqual(assetBrandProducts(replacement,[replacement,other],[],project),[{name:'羽绒服',marks:[]}])
  const fresh={part:'上装',targetId:'new',photo:'new photo',item:{name:'羽绒服',description:'袖口金色“LIGHT”刺绣字标。'}}
  assert.deepEqual(assetBrandProducts(role,[role],[],{brief:'羽绒服广告，印有“LIGHT”字标'},fresh),[{name:'羽绒服',marks:['袖口金色“LIGHT”刺绣字标']}])
})

test('the initial text-to-image outfit honors explicit text on a bound garment without an uploaded product photo',async()=>{
  const coat={...asset('羽绒服'),shotIds:['s1']}
  const role={...asset('模特 · 羽绒服'),type:'character',look:{identity:'模特',state:'羽绒服',order:1,wearableIds:[coat.id]}}
  const later={...role,id:'later',name:'模特 · 衬衫',look:{...role.look,state:'衬衫',order:2,wearableIds:[]}}
  const project={brief:'羽绒服左胸印有“LIGHT”字标',assets:[coat,role,later]}
  let sent
  await submitAssetImage(role,{project,assets:project.assets,...options(async(_,input,id)=>{sent=input;return submitted(id)})})
  assert.equal(sent.references,undefined)
  assert.match(sent.prompt,/第一步明确指定[^。]*羽绒服左胸印有“LIGHT”字标/)
})

test('scene generation and redraw discard staged props from saved fields and keep the actual setting',async()=>{
  const coat=asset('卡其色风衣'),watch=asset('银色手表')
  coat.shotIds=['s1'];coat.url='coat-original'
  for(const [name,detail,setting,redraw] of [
    ['衣柜前（风衣挂在门上）','前景：木柜门框，挂着长款风衣。背景是暖白墙。','木柜门框',false],
    ['办公楼大门与街道','背景：玻璃门上映着风衣。街道与楼体之间有窄台阶。','窄台阶',true],
    ['餐厅','氛围：暖光掠过桌面，椅背上搭着外套，其倒影落入玻璃。','暖光掠过桌面',true]
  ]){
    const scene={...asset(name),type:'scene',shotIds:['s1'],details:detail,description:'受光边缘清晰。衣摆从中景垂下。',style:'亮度：手表映出金光；远近关系：窗框分隔前后景。',url:redraw?'legacy-image':''}
    let payload
    await submitAssetImage(scene,{...options(async(action,input,id)=>{payload=input;return submitted(id)}),assets:[coat,scene,watch],redraw,readReference:()=>assert.fail('a plate cannot use a prop image')})
    assert.equal(payload.assetType,'scene');assert.equal(payload.references,undefined)
    assert.doesNotMatch(payload.prompt,/风衣|外套|衣摆|手表|其倒影/)
    assert.ok(payload.prompt.includes(setting));assert.ok(payload.prompt.includes('窗框分隔前后景'))
    assert.match(payload.prompt,/空景底图/)
    assert.doesNotMatch(payload.prompt,/角色衣物|人物动作/)
    assert.equal(scene.details,detail);assert.deepEqual(scene.shotIds,['s1'])
  }
})

test('empty areas retain their location and adjacent environment without naming a future occupant',()=>{
  const cases=[
    ['中部留空供香水瓶放置','中部留空'],
    ['浅色细砂，中部留空，供无名新品陈列，右前方有黄花。','浅色细砂，中部留空，右前方有黄花。'],
    ['台面中央为耳机预留展示空间；后墙有侧光。','台面中央留空；后墙有侧光。'],
    ['台面中央留出摆放台灯的位置。','台面中央留空。'],
    ['门前留白（供演员站立），门框清晰。','门前留白，门框清晰。'],
    ['右侧预留来宾入镜的位置，后方为磨砂玻璃。','右侧留空，后方为磨砂玻璃。'],
    ['台面为浅色木板且中部留空，左侧花枝伸入画面。','台面为浅色木板且中部留空，左侧花枝伸入画面。']
  ]
  for(const [input,expected] of cases){
    assert.equal(sceneSpaceText(input),expected)
    assert.equal(sceneSpaceText(expected),expected)
  }
})

test('an existing perfume scene can be edited and redrawn as an empty plate, while the bottle remains in its video shot',async()=>{
  const bottle={...asset('金色多面香水瓶'),url:'user-original',shotIds:['s1']}
  const plate={...asset('暖调花卉静物台'),type:'scene',shotIds:['s1'],url:'previous-scene',
    description:'观察尺度：中近景静物台面，产品居中预留空白',
    details:'前景：浅色细砂纹理台面，中部留空供香水瓶放置；左前方一丛黄色大花，右后方散落白色小花。',
    style:['美术基调：温润自然的产品展示氛围','明度：枯木与花影为中等暗部，瓶身投影局部加深，后墙渐亮。',
      '对比度：瓶身放置位与背景的明暗分界最强，枯木与台面过渡最柔和','疏密对比：中部留白承接瓶身，视线向中心汇聚',
      '远近关系：前景黄花虚化点缀，中景枯木与台面承载产品，背景浅米色纸平柔退远'].join('\n'),
    referenceIds:['brief-ref-background']}
  const expected=plate.details.replace('供香水瓶放置','')
  plate.original=assetText(plate)
  const assets=[plate,bottle], photo={id:'background',kind:'scene',url:'reference-photo',description:'香水瓶放在暖色花丛之间'}
  const brief='香水广告，把金色多面香水瓶放在台面上'
  // A direct redraw is safe even if a draft has not yet run the migration.
  for(const branding of [{brief},{brief:brief+'，品牌北岸',brandMarkSource:'品牌北岸'}]){
    await submitAssetImage({...plate},{assets,redraw:true,branding,briefPhotos:[photo],...options(async(action,input,id)=>{
      assert.equal(action,'libtvImageSubmit')
      assert.ok(input.prompt.includes(expected))
      assert.doesNotMatch(input.prompt,/香水|瓶身|瓶盖|承载产品|产品展示氛围|产品居中/)
      assert.match(input.prompt,/留白区域与背景的明暗分界最强/);assert.match(input.prompt,/枯木与花影为中等暗部，后墙渐亮/)
      assert.deepEqual(input.references,['reference-photo'])
      return submitted(id)
    })})
  }
  assert.equal(normalizeSceneSettings(assets),true)
  assert.equal(plate.details,expected);assert.equal(plate.original,assetText(plate))
  assert.match(plate.description,/中近景静物台面，中部留空/)
  assert.doesNotMatch(plate.style,/瓶身|产品/);assert.match(plate.style,/中部留白，视线向中心汇聚/)
  assert.equal(plate.url,'previous-scene');assert.equal(bottle.url,'user-original')
  assert.equal(normalizeSceneSettings(assets),false)
  const shot={id:'s1',duration:5,title:'瓶身定格',visual:'金色多面香水瓶置于台面中央。'}
  const video=defaultVideoPrompt({shots:[shot],assets},shot)
  assert.match(video,/道具 金色多面香水瓶 的参考图是/)
  assert.ok(video.includes(shot.visual))
})

test('manual LibTV redraw locks sibling cards until its original file is displayed',async()=>{
  const a={...asset('香水瓶'),url:'old',shotIds:['shot-3']},b={...asset('街道'),url:'street'}
  const assets=[a,b],ids=[]
  const opts=options(async(action,input,id)=>{
    assert.equal(action,'libtvImageSubmit');assert.equal(id,a.job.id);assert.equal(input.confirmed,true)
    assert.equal(input.assetType,'prop')
    assert.equal(input.projectId,opts.projectId);assert.match(input.prompt,/香水瓶/)
    ids.push(id);return submitted(id)
  })
  const redraw=target=>submitAssetImage(target,{...opts,assets,redraw:true})
  await Promise.all([redraw(a),redraw(a),redraw(b)])
  assert.equal(ids.length,1);assert.equal(a.job.channel,'libtv')
  const call=async(action,input)=>{assert.equal(action,'libtvImageStatus');return {taskId:input.taskId,status:'done'}}
  await assert.rejects(refreshAssetImage(a,{call,download:async()=>{throw Error('下载中断')}}),/下载中断/)
  assert.equal(a.url,'old');assert.equal(a.job.id,ids[0])
  assert.ok(await refreshAssetImage(a,{call,download:async()=>{await redraw(b);return 'new'}}))
  assert.equal(a.url,'new');assert.equal(awaitingImage(a),false);assert.ok(imageInProgress(a))
  await redraw(a);await redraw(b);assert.equal(ids.length,1)
  delete a.imagePreviewPending
  await submitAssetImage(b,{...options(async(action,input,id)=>submitted(id)),assets,redraw:true})
  assert.ok(b.job.id);assert.deepEqual(a.shotIds,['shot-3'])
})

test('interrupted submit recovers only the saved LibTV task, failures release it',async()=>{
  const a=asset('森林')
  await assert.rejects(submitAssetImage(a,options(async()=>{throw Error('连接中断')})),/连接中断/)
  const id=a.job.id
  await refreshAssetImage(a,{call:async(action,input)=>{
    assert.equal(action,'libtvImageStatus');assert.equal(input.taskId,id);return submitted(id)
  }})
  assert.equal(assetImageStatus(a),'正在生成图片')
  await refreshAssetImage(a,{call:async()=>({taskId:id,status:'failed',reason:'队列拒绝'})})
  assert.equal(imageInProgress(a),false);assert.equal(a.error,'队列拒绝')
  await assert.rejects(submitAssetImage(a,{...options(()=>assert.fail()),save:async()=>{throw Error('存储失败')}}),/存储失败/)
  assert.equal(imageInProgress(a),false)
})

test('each pending image checks its original platform task at 30 seconds and repeats until resolved',async t=>{
  let now=100000
  t.mock.method(Date,'now',()=>now)
  const card=asset('餐厅'),params=[]
  await submitAssetImage(card,options(async(_action,_input,id)=>submitted(id)))
  const id=card.job.id,other={...card.job,submittedAt:now+5000}
  const poll=status=>refreshAssetImage(card,{call:async(action,input)=>{
    assert.equal(action,'libtvImageStatus');params.push(input);return {taskId:id,status}
  }})
  for(const passed of [12000,24000]){now=100000+passed;await poll('submitted')}
  now=129999
  assert.equal(imageCheckDelay(card.job,now),1)
  now++
  assert.equal(imageCheckDelay(card.job,now),0)
  assert.equal(imageCheckDelay({...other,checkedAt:now},now),5000)
  await poll('unknown')
  for(const passed of [42000,54000]){now=100000+passed;await poll('submitted')}
  now=160000;await poll('failed')
  assert.deepEqual(params.filter(input=>input.verify),[{taskId:id,verify:true},{taskId:id,verify:true}])
  assert.equal(imageInProgress(card),false);assert.match(assetImageStatus(card),/生成失败，请点击「重绘」/)
  card.job={id,channel:'libtv',status:'submitted'}
  assert.equal(imageCheckDelay(card.job,now),0)
  await poll('unknown')
  assert.ok(params.at(-1).verify);assert.equal(imageInProgress(card),true)
})

test('migration retains finished art, links, old receipts and uploaded wardrobe photos; no paid migration',async()=>{
  const items=[{...asset('角色'),url:'old-art',shotIds:['1'],wardrobeDraft:{requestId:'old-request',jobId:'old-id',photo:'photo'}},
    {...asset('道具'),job:{channel:'account',id:'old-job'},accountRequestId:'receipt'},
    {...asset('上传'),custom:true,url:'uploaded'},asset('森林')]
  assert.ok(migrateImageJobs(items));assert.equal(migrateImageJobs(items),false)
  assert.equal(items[0].url,'old-art');assert.deepEqual(items[0].shotIds,['1'])
  assert.equal(items[0].wardrobeDraft.photo,'photo');assert.equal(items[0].wardrobeDraft.requestId,undefined)
  assert.equal(items[1].previousImageTask.job.id,'old-job');assert.ok(!items.some(imageInProgress))
  const labels=[]
  for(const a of items)await submitAssetImage(a,options(async(action,input,id)=>{labels.push(input.title);return submitted(id)}))
  assert.deepEqual(labels,['道具','森林'])
  supersedeAssetImage(items[1]);items[1].url='replacement'
  await refreshAssetImage(items[1],{call:async(_,v)=>({taskId:v.taskId,status:'done'}),download:()=>assert.fail()})
  assert.equal(items[1].url,'replacement');assert.ok(!imageInProgress(items[1]))
})

test('招牌文字（如公司名称）写进资产图提示词，放在品牌规范之后；没填或角色资产不加',async()=>{
  const sign={id:'sign',type:'prop',name:'简约木质招牌',description:'胡桃木长方形招牌',details:'圆角',style:'暖光',shotIds:[],signText:'泰途物业'}
  const sent=[]
  const call=async(_action,payload,taskId)=>{sent.push(payload);return {taskId,status:'submitted'}}
  await submitAssetImage(sign,{project:{brief:'商业物业招商广告',brandMarkSource:''},assets:[sign],save:async()=>{},call})
  const prompt=sent[0].prompt
  assert.match(prompt,/上清晰写出「泰途物业」/)
  assert.ok(prompt.indexOf('招牌文字（用户在资产里明确指定')>prompt.indexOf('画面品牌规范'),'在品牌规范之后，不被它去掉')
  assert.equal(signTextRule('原文',{type:'prop',signText:'  '}),'原文')
  assert.equal(signTextRule('原文',{type:'character',signText:'泰途物业'}),'原文')
  assert.match(signTextRule('原文',{type:'scene',signText:'泰途物业'}),/画面中的招牌、门头或标牌上清晰写出「泰途物业」/)
})
