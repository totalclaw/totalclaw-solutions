import test from 'node:test'
import assert from 'node:assert/strict'
import {assetFeatureField,certifyMarkCrops,getMarkDetails,markDetailVideoPrompt,needsMarkVerification,planMarkDetails,verifyMarkLocations,videoMarkAssetIds} from '../public/product-mark-details.mjs'
import {photoRecognitionFields,uploadedPhotoMarkLabels,verifiedMarkRegionVersion} from '../public/brief-product.mjs'
import {shotBrandContext} from '../public/shot-brand.mjs'

const chest='左胸白色「CALVIN KLEIN JEANS」字标'
const chestBox={label:chest,kind:'logo',box:[.562,.395,.649,.409]}
const textBox={label:'袖口银色「23」印字',kind:'text',box:[.22,.68,.25,.69]}
const dial={label:'表盘下缘「C20」字样',kind:'text',box:[.39,.45,.45,.47]}
const verified=markRegions=>({markRegions,markRegionVersion:verifiedMarkRegionVersion})
test('replacement features keep legible markings without crop coordinates and prefer subsequent final evidence',()=>{
  const observed=photoRecognitionFields({markRegions:[chestBox],visibleMarks:[chest,textBox.label,textBox.label,'背景水印「OTHER」','绿色圆点指示灯']})
  const asset={id:'coat',name:'夹克',type:'prop',custom:true,descriptionSource:'photo',markPhoto:{image:'new',...observed},details:'袖口包边'}
  assert.deepEqual(uploadedPhotoMarkLabels(observed),[chest,textBox.label])
  assert.equal(assetFeatureField({assets:[asset]},asset).details,['袖口包边',chest,textBox.label].join('\n'))
  assert.deepEqual(uploadedPhotoMarkLabels(observed,verified([])),[])
  assert.deepEqual(uploadedPhotoMarkLabels({...verified([chestBox]),markReviewedAt:5},{...verified([textBox]),markReviewedAt:10}),[textBox.label])
})
test('editable product features use the final marks on each site of the same photo, even after saving early recognition',()=>{
  const early='左胸白色「CALVIN」字标'
  const asset={type:'prop',id:'brief-ref-coat',name:'羽绒服',custom:true,url:'coat',markPhoto:{image:'coat',markRegions:[{...chestBox,label:early}]},
    details:'左胸印有白色品牌字标\n横向绗缝'}
  const photo={id:'coat',kind:'product',name:'羽绒服',url:'coat'}
  const project={assets:[asset],briefPhotos:[photo]}
  const initial=assetFeatureField(project,asset)
  assert.equal(initial.details,early+'\n横向绗缝')
  Object.assign(asset,{details:initial.details,featureMarkLabels:initial.marks})
  const sleeve={...textBox,label:'袖口白色「CALVIN KLEIN JEANS」字标'}
  const badge={label:'后领压印三角形徽标',kind:'logo',box:[.3,.2,.36,.26]}
  Object.assign(photo,verified([chestBox,sleeve,badge]))
  const final=assetFeatureField(project,asset)
  assert.deepEqual(final.marks,[chest,sleeve.label,badge.label])
  assert.deepEqual(final.details.split('\n'),['横向绗缝',...final.marks])
  Object.assign(asset,{details:final.details,featureMarkLabels:final.marks})
  Object.assign(photo,verified([]))
  assert.deepEqual(assetFeatureField(project,asset),{details:'横向绗缝',marks:[]})
})

test('editable features can recover a mark from a caption-only original without using other product photos',()=>{
  const photo={id:'watch',kind:'product',url:'watch',description:'磨砂黑表盘。表盘下缘「C20」字样。'}
  const other={id:'coat',kind:'product',url:'coat',...verified([chestBox])}
  const asset={id:'brief-ref-watch',type:'prop',name:'手表',url:'watch',details:'不锈钢表冠'}
  assert.equal(assetFeatureField({assets:[asset],briefPhotos:[other,photo]},asset).details,'不锈钢表冠\n'+dial.label)
})
test('only complete marks seen in the delivered crop enter the inventory, preserving source order across batches and corrections',async()=>{
  const marks=Array.from({length:5},(_,i)=>({kind:'text',label:'标牌 '+i,box:[.1,i*.15,.5,i*.15+.09]}))
  const corrected={...marks[1],box:[.09,.14,.52,.25]}
  let pass=0
  const result=await certifyMarkCrops('uploaded-original',marks,async crops=>{
    for(const {region,image} of crops)assert.equal(image,'original pixels at '+region.box.join(','))
    pass++
    if(pass===1)return {accepted:[3,0],rejected:[2],recrop:[{index:1,region:corrected}]}
    assert.equal(crops.length,1)
    assert.deepEqual(crops[0].region,pass===2?corrected:marks[4])
    return {accepted:[0],rejected:[],recrop:[]}
  },{createCropper:async original=>{
    assert.equal(original,'uploaded-original')
    return region=>'original pixels at '+region.box.join(',')
  }})
  assert.equal(pass,3)
  assert.deepEqual(result,verified([marks[0],corrected,marks[3],marks[4]]))
  const review=async()=>({accepted:[0],rejected:[0],recrop:[]})
  await assert.rejects(certifyMarkCrops('photo',marks,review,{createCropper:async()=>()=>'png'}),/逐一对应/)
  assert.deepEqual(await certifyMarkCrops('photo',[],()=>assert.fail('no crops')),verified([]))
})
test('corrections converging on one inspected mark share a crop while the same mark on a second site remains',async()=>{
  const first={kind:'logo',label:'字标「vivo」',box:[.1,.2,.25,.3]}
  const other={...first,box:[.6,.65,.8,.75]}
  const candidate={...first,box:[.1,.05,.25,.15]}
  const fixed={...first,box:[.098,.2,.252,.3]}
  let rounds=0
  const result=await certifyMarkCrops('photo',[first,candidate,other],async crops=>{
    rounds++
    if(rounds===1)return {accepted:[0,2],rejected:[],recrop:[{index:1,region:fixed}]}
    assert.deepEqual(crops.map(crop=>crop.region),[fixed])
    return {accepted:[0],rejected:[],recrop:[]}
  },{createCropper:async()=>region=>region.box.join(',')})
  assert.equal(rounds,2)
  assert.deepEqual(result,verified([fixed,other]))
})
function sample(){
  const photos=[
    {id:'coat',name:'黑色羽绒服',kind:'product',url:'coat-original',description:chest+'。'+textBox.label,...verified([textBox,chestBox])},
    {id:'watch',name:'银色手表',kind:'product',url:'watch-original',description:dial.label,...verified([dial])}
  ]
  const assets=photos.map(p=>({id:'brief-ref-'+p.id,type:'prop',name:p.name,url:p.url,custom:true,shotIds:['s']}))
  const shot={id:'s',duration:4,visual:'羽绒服和银色手表一同正面入画。',framing:'中景'}
  return {brief:'拍摄这两件商品',brandMarkSource:'',briefPhotos:photos,assets,shots:[shot]}
}
test('each visible physical inscription uses a slot on its own product or the request reports insufficient capacity',()=>{
  const p=sample(),[s]=p.shots
  assert.deepEqual(planMarkDetails(p,s,p.assets,3).map(d=>[d.assetId,d.label]),[
    [p.assets[0].id,textBox.label],[p.assets[0].id,chest],[p.assets[1].id,dial.label]])
  assert.throws(()=>planMarkDetails(p,s,p.assets,2),/3 处标识.*2 个参考图名额/u)
  const back={...s,visual:'只拍羽绒服背后的绗缝。',framing:'背面特写'}
  assert.deepEqual(videoMarkAssetIds(p,back,[p.assets[0]]),[p.assets[0].id])
  assert.ok(planMarkDetails(p,back,[p.assets[0]],8).some(d=>d.label===chest))
  const multi={...s,cuts:[{...back,visual:'只拍羽绒服背面。',duration:2},{visual:'正面拍羽绒服的左胸。',framing:'左胸特写',duration:2}]}
  const details=planMarkDetails(p,multi,[p.assets[0]],2)
  assert.ok(details.some(d=>d.label===chest))
  const rendered=markDetailVideoPrompt(p,multi,[p.assets[0]],'本镜对白／旁白：无对白',details)
  assert.match(rendered,/2–4 秒：[^。]+CALVIN KLEIN JEANS/u)
  assert.doesNotMatch(rendered,/0–2 秒：[^。]+CALVIN/u)
  assert.deepEqual(planMarkDetails({...p,brief:'全片不露标'},s,p.assets,8),[])
  assert.deepEqual(planMarkDetails(p,{...s,offscreenProductIds:[p.assets[0].id]},[p.assets[0]],8),[])
  assert.deepEqual(videoMarkAssetIds(p,{...s,offscreenProductIds:[p.assets[0].id]},p.assets),[p.assets[1].id])
  assert.deepEqual(videoMarkAssetIds({...p,brief:'全片不露标'},s,p.assets),[])
  assert.deepEqual(videoMarkAssetIds(p,{...s,visual:'纯空镜，城市天际线。'},p.assets),[])
})

test('an older product with no coordinates is located once and cropped from the original, never from another asset',async()=>{
  const p=sample(),[s]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
  delete photo.markRegions
  photo.description=chest
  const crop=async(image,{box})=>({image,box})
  let lookups=0,saves=0
  const options={crop,save:async()=>{saves++},locate:async({image,asset:owner})=>{
    assert.equal(image,photo.url)
    assert.equal(owner,asset)
    lookups++
    return verified([chestBox])
  }}
  const [a,b]=await Promise.all([getMarkDetails(p,s,[asset],1,options),getMarkDetails(p,s,[asset],1,options)])
  assert.equal(lookups,1)
  assert.equal(saves,1)
  assert.deepEqual(a,b)
  assert.deepEqual(a[0].image,{image:'coat-original',box:chestBox.box})
  assert.deepEqual(photo.markRegions,[chestBox])
  assert.deepEqual(planMarkDetails(p,s,[p.assets[1]],1).map(d=>d.label),[dial.label])
  asset.descriptionSource='photo'
  asset.description=chest
  asset.url='padded-replacement'
  asset.markPhoto={image:'uploaded-replacement',...verified([{...chestBox,box:[.2,.3,.3,.32]}])}
  const [replacement]=await getMarkDetails(p,s,[asset],1,options)
  assert.deepEqual(replacement.image,{image:'uploaded-replacement',box:[.2,.3,.3,.32]})
  assert.notEqual(replacement.sourceRevision,a[0].sourceRevision)
  const careLabel={label:'下摆内侧「M/170」尺码',kind:'text',box:[.24,.73,.3,.81]}
  asset.markPhoto.markRegions.push(careLabel)
  assert.deepEqual(planMarkDetails(p,s,[asset],2).map(mark=>mark.label),[chest,careLabel.label])
  asset.markPhoto.markRegions=[{...chestBox,label:'左胸「WRONG」字标'}]
  assert.deepEqual(planMarkDetails(p,s,[asset],1),[])
})

test('localization failures can retry, while empty and superseded photos cannot produce stale crops',async()=>{
  const p=sample(),[s]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
  delete photo.markRegions
  const attempt=locate=>getMarkDetails(p,s,[asset],1,{locate,crop:async()=>{throw Error('stale crop')}})
  await assert.rejects(attempt(async()=>{throw Error('timeout')}),/无法核对.*timeout/u)
  assert.equal(photo.markRegions,undefined)
  let deliver
  const result=attempt(()=>new Promise(resolve=>{deliver=resolve}))
  await Promise.resolve()
  asset.url='replacement'
  deliver(verified([chestBox]))
  await assert.rejects(result,/商品照片已更换/u)
  assert.equal(photo.markRegions,undefined)
  asset.url=photo.url
  await assert.rejects(attempt(async()=>({markRegions:[]})),/未确认全部标识位置/u)
  photo.description='面料哑光，通体无标识。'
  await attempt(async()=>verified([]))
  await attempt(async()=>assert.fail('a confirmed empty result was rechecked'))
  assert.deepEqual(photo.markRegions,[])
})

test('incomplete crops and edits to the source in flight block submission',async()=>{
  const p=sample(),[shot]=p.shots,[coat]=p.assets
  await assert.rejects(getMarkDetails(p,shot,p.assets,3,{crop:async image=>{
    if(image===coat.url)throw Error('decode failed')
    return 'watch crop'
  }}),/无法从「黑色羽绒服」原图裁出完整的/u)
  await assert.rejects(getMarkDetails(p,shot,[coat],2,{crop:async()=>{
    p.briefPhotos[0].markRegions=[]
    return 'old crop'
  }}),/商品照片或标识位置已更新/)
})

test('newly located small print from an original product replaces a legacy blanket prohibition in the submitted prompt',()=>{
  const p=sample(),[shot]=p.shots
  const region={label:'正面下缘「125 mL」印字',kind:'text',box:[.42,.51,.54,.55]}
  p.briefPhotos[0].description='黑色容器，侧面有凹槽。'
  p.briefPhotos[0].markRegions=[region]
  const details=planMarkDetails(p,shot,[p.assets[0]],1)
  const base='本镜对白／旁白：无对白\n\n---\n\n画面品牌规范：所有画面均不出现品牌名、Logo、商标、包装字标。'
  const rendered=markDetailVideoPrompt(p,shot,[p.assets[0]],base,details)
  assert.ok(rendered.includes(region.label))
  assert.doesNotMatch(rendered,/所有画面均不出现/)
  assert.match(rendered,/本镜对白／旁白：无对白/)
})

test('legacy partial and empty inventories are reviewed once against the original before slot accounting',async()=>{
  const cap={label:'瓶盖顶部的小型「N」徽标',kind:'logo',box:[.42,.12,.52,.16]}
  const label={label:'瓶身正面下方的「N」印字',kind:'text',box:[.41,.61,.55,.65]}
  const back={label:'瓶身背面生产文字',kind:'text',box:[.65,.54,.71,.6]}
  for(const legacy of [[],[cap],[cap,label,back]]){
    const p=sample(),[shot]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
    asset.name=photo.name='香水'
    photo.description='透明玻璃瓶，带浅金色瓶盖。'
    photo.markRegions=legacy
    delete photo.markRegionVersion
    shot.visual='正面展示香水瓶，整瓶入画。'
    assert.deepEqual(planMarkDetails(p,shot,[asset],0),[])
    let scans=0
    const options={locate:async({image,markCandidates})=>{
      assert.equal(image,photo.url)
      assert.deepEqual(markCandidates,legacy)
      scans++
      return verified([cap,label,back])
    },crop:async(image,{box})=>({image,box})}
    await verifyMarkLocations(p,shot,[asset],options)
    await assert.rejects(getMarkDetails(p,shot,[asset],0,options),/3 处标识.*0 个参考图名额/u)
    const details=await getMarkDetails(p,shot,[asset],3,options)
    assert.equal(scans,1)
    assert.deepEqual(details.map(d=>d.label),[cap.label,label.label,back.label])
    assert.deepEqual(details.map(d=>d.image),[cap,label,back].map(r=>({image:photo.url,box:r.box})))
    const prompt=markDetailVideoPrompt(p,shot,[asset],'本镜生成提示词',details)
    assert.ok(prompt.includes(cap.label)&&prompt.includes(label.label))
    assert.ok(!prompt.includes(back.label))
  }
})

test('a back shot still scans unrecognized surfaces when the only existing caption describes a front logo',async()=>{
  const p=sample(),[shot]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
  const rear={...chestBox,label:'后背印有白色「K」',box:[.25,.24,.33,.26]}
  photo.description=chest
  delete photo.markRegionVersion
  shot.visual='羽绒服背面入画。'
  shot.framing='背面特写'
  const details=await getMarkDetails(p,shot,[asset],2,{locate:async()=>verified([chestBox,rear]),crop:async()=> 'product crop'})
  assert.deepEqual(details.map(d=>d.label),[chest,rear.label])
  const prompt=markDetailVideoPrompt(p,shot,[asset],'本镜生成提示词',details)
  assert.ok(prompt.includes(rear.label)&&!prompt.includes(chest))
})

test('identical transcriptions on separate positions are sent as two independent, distinguishable references',async()=>{
  const p=sample(),[shot]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
  const label='表面白色「N」'
  photo.description=label
  photo.markRegions=[{...chestBox,label},{...textBox,label}]
  const details=await getMarkDetails(p,shot,[asset],2,{crop:async(image,entry)=>entry.box})
  assert.deepEqual(details.map(d=>d.image),[chestBox.box,textBox.box])
  assert.ok(details.every(d=>d.label.startsWith(label)))
  assert.notEqual(details[0].label,details[1].label)
})

test('a current upload can be the first source of a brand, including legible text and an untranscribed graphic',async()=>{
  const p=sample(),[shot]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
  asset.name=photo.name='香水瓶'
  photo.description='透明瓶身和银色瓶盖。'
  delete photo.markRegions
  delete photo.markRegionVersion
  asset.descriptionSource='photo'
  asset.description='正面静置的香水瓶。'
  asset.url='edited-preview'
  asset.markPhoto={image:'current-upload'}
  const emblem={kind:'logo',label:'瓶盖顶部环形徽记',box:[.44,.12,.49,.19]}
  const name={kind:'text',label:'瓶身正标「CÍEL」',box:[.34,.62,.57,.68]}
  const finePrint={kind:'text',label:'瓶身下缘双行小字，按原图字形还原',box:[.38,.71,.61,.77]}
  const regions=[emblem,name,finePrint]
  shot.visual='香水瓶整体正面入画。'
  const details=await getMarkDetails(p,shot,[asset],3,{
    locate:async({image})=>{assert.equal(image,asset.markPhoto.image);return verified(regions)},
    crop:async(image,{box})=>({image,box})
  })
  assert.deepEqual(details.map(d=>[d.label,d.image]),regions.map(r=>[r.label,{image:'current-upload',box:r.box}]))
  assert.ok(details.every(r=>r.assetId===asset.id))
})

test('a product selected by the final still takes every verified site even when the old shot marks it offscreen',async()=>{
  const p=sample(),[shot]=p.shots,[asset]=p.assets,[photo]=p.briefPhotos
  asset.name=photo.name='真无线耳机及充电盒'
  photo.description='充电盒正面深灰色 vivo 字标上方中央有绿色小圆点指示灯。'
  shot.visual='单只黑色入耳式耳机的耳柄微距。'
  shot.offscreenProductIds=[asset.id]
  const brand={label:'充电盒正面「vivo」字标',kind:'logo',box:[.45,.55,.52,.58]}
  const text={label:'盒底「X1」印字',kind:'text',box:[.3,.88,.49,.91]}
  Object.assign(photo,verified([]))
  assert.equal(needsMarkVerification(p,shot,[asset]),false)
  assert.equal(needsMarkVerification(p,shot,[asset],{forStill:true}),true)
  const scans=[]
  const options={forStill:true,crop:async(image,{box})=>({image,box}),
    locate:async({image,marks,markCandidates})=>{
      assert.equal(image,photo.url)
      assert.ok(marks.includes('vivo'))
      scans.push(markCandidates)
      return verified(scans.length===1?[text]:[brand])
    }}
  const details=await getMarkDetails(p,shot,[asset],2,options)
  assert.deepEqual(scans,[[],[text]])
  assert.deepEqual(details.map(d=>d.image),[brand,text].map(r=>({image:photo.url,box:r.box})))
  assert.equal(needsMarkVerification(p,shot,[asset],options),false)
  photo.description='正面印有「VIVO」与「X1」两处字样。'
  assert.equal(needsMarkVerification(p,shot,[asset],options),false)
  assert.deepEqual(planMarkDetails(p,shot,[asset],2),[])
  assert.throws(()=>planMarkDetails(p,shot,[asset],1,options),/2 处标识/u)
  assert.deepEqual(planMarkDetails({...p,brief:'全片不露标'},shot,[asset],2,options),[])
  // A generic first-step product photo can legitimately be unbranded.
  photo.description='只有一枚绿色指示灯。'
  Object.assign(photo,verified([]))
  assert.equal(needsMarkVerification(p,shot,[asset],options),false)
  // A failed recheck must never permit a paid still with a known absent crop.
  photo.description='正面印有「vivo」字标。'
  await assert.rejects(getMarkDetails(p,shot,[asset],2,{...options,locate:async()=>verified([])}),/vivo.*未取得完整标识/u)
  photo.description='盒身中央压有一个银色盾形徽标。'
  assert.equal(needsMarkVerification(p,shot,[asset],options),true)
})

test('a text-only promoted product can use its current rendered brand while unrelated props and old renders cannot provide lettering',async()=>{
  const logo={label:'充电盒正面「vivo」字标',kind:'logo',box:[.45,.55,.52,.58]}
  const invented={label:'盒底「invented」印字',kind:'text',box:[.3,.88,.49,.91]}
  const asset={id:'earbuds',type:'prop',name:'耳机',url:'https://generated.example/earbuds',imageRevision:'rev1',shotIds:['s']}
  const table={id:'table',type:'prop',name:'石台',url:'https://generated.example/table',shotIds:['s']}
  const shot={id:'s',visual:'耳柄特写。'}
  const p={brief:'耳机正面印上「vivo」字标。',brandMarkSource:'耳机正面印上「vivo」字标',assets:[asset,table],shots:[shot],featuredSources:['耳机'],featuredSourceBrief:'耳机正面印上「vivo」字标。'}
  asset.featuredSources=['耳机']
  let scans=0
  const options={forStill:true,readReference:async item=>{
    assert.equal(item,asset)
    return 'product pixels '+item.imageRevision
  },crop:async(image)=>image,locate:async({image})=>{
    scans++
    assert.equal(image,'product pixels '+asset.imageRevision)
    return verified([logo,invented])
  }}
  assert.equal(needsMarkVerification(p,shot,[table],options),false)
  const details=await getMarkDetails(p,shot,[table,asset],2,options)
  assert.deepEqual(details.map(d=>[d.label,d.image]),[[logo.label,'product pixels rev1']])
  assert.equal(needsMarkVerification(p,shot,[asset],options),false)
  asset.imageRevision='rev2'
  const updated=await getMarkDetails(p,shot,[asset],2,options)
  assert.equal(scans,2)
  assert.equal(updated[0].image,'product pixels rev2')
  assert.notEqual(details[0].sourceRevision,updated[0].sourceRevision)
})

test('older uploaded product assets with only their displayed photograph still supply the original crop',async()=>{
  const asset={id:'jar',name:'香水瓶',type:'prop',custom:true,url:'user-photo',shotIds:['s']}
  const shot={id:'s',visual:'瓶盖细节。'}
  const p={brief:'香水近景。',shots:[shot],assets:[asset]}
  const details=await getMarkDetails(p,shot,[asset],1,{forStill:true,locate:async({image})=>{
    assert.equal(image,'user-photo')
    return verified([dial])
  },crop:async(image,region)=>[image,region.box]})
  assert.deepEqual(details[0].image,['user-photo',dial.box])
  assert.equal(asset.markPhoto.image,'user-photo')
})

test('after replacing a previously branded jacket, the still and video use the same newly certified sites and original pixels',async()=>{
  const p=sample(),old=p.briefPhotos[0],coat=p.assets[0],shot=p.shots[0]
  const retired='右侧衣领银色「OLD」字标'
  Object.assign(old,{description:retired,descriptionEdited:true,...verified([{...chestBox,label:retired}])})
  p.brief='保留羽绒服原有的「OLD」字标，拍一支雪地广告。'
  p.brandMarkSource='保留羽绒服原有的「OLD」字标'
  Object.assign(coat,{url:'padded-16-9',description:'黑色连帽羽绒服。',descriptionSource:'photo',
    markPhoto:{image:'replacement-original',...verified([chestBox,textBox])}})
  const reopened=structuredClone(p),asset=reopened.assets[0]
  const crop=(image,{box})=>image+':'+box.join(',')
  const options={locate:()=>assert.fail('the same inspected photograph must be reused'),crop}
  const still=await getMarkDetails(reopened,shot,[asset],2,{...options,forStill:true})
  const video=await getMarkDetails(reopened,shot,[asset],2,options)
  assert.deepEqual(video,still)
  assert.deepEqual(video.map(d=>[d.assetId,d.label,d.image]),[chestBox,textBox].map(r=>[asset.id,r.label,crop('replacement-original',r)]))
  const marks=shotBrandContext(reopened,shot,[asset]).productMarks[0]
  assert.deepEqual(marks.observed,[chest,textBox.label])
  assert.doesNotMatch(marks.instructions.join(' '),/OLD/)
  const prompt=markDetailVideoPrompt(reopened,shot,[asset],'画面聚焦羽绒服。',video)
  assert.ok(prompt.includes(chest)&&prompt.includes(textBox.label))
  assert.doesNotMatch(prompt,/右侧衣领银色/)
  Object.assign(asset,{url:'blank-preview',description:'灰色棉服，通体素面。',markPhoto:{image:'blank-original',...verified([])}})
  assert.deepEqual(await getMarkDetails(reopened,shot,[asset],2,options),[])
  assert.deepEqual(shotBrandContext(reopened,shot,[asset]).productMarks,[])
})

test('a caption-free replacement with a recognized logo recovers an incomplete inventory before the video can be submitted',async()=>{
  const p=sample(),shot=p.shots[0],asset=p.assets[0]
  Object.assign(asset,{url:'replacement-preview',descriptionSource:'photo',description:'黑色羽绒服。',
    markPhoto:{image:'replacement-original',visibleMarks:[chest],...verified([])}})
  let scans=0
  const options={crop:async(image,{box})=>[image,box],locate:async({image,marks})=>{
    assert.equal(image,'replacement-original')
    assert.ok(marks.includes('CALVIN KLEIN JEANS'))
    return verified(++scans===1?[]:[chestBox])
  }}
  assert.equal(needsMarkVerification(p,shot,[asset]),true)
  assert.deepEqual((await getMarkDetails(p,shot,[asset],2,options))[0].image,['replacement-original',chestBox.box])
  assert.equal(scans,2)
  assert.equal(needsMarkVerification(p,shot,[asset]),false)
})
