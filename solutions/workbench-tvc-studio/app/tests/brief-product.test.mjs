import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'
import {verifyProductMarkCrops} from '../services/writer.mjs'
import {acceptsBriefImage,referenceKinds,applyPhotoRecognition,attachBriefPhoto,attachProductPhoto,briefProductAssetId,briefPhotos,editableBriefPhotos,namedBriefPhotos,photoAssetId,photoManifest,photoVisibleMarks,recognitionKey,referenceContext,renumberBriefPhotos,productContext,saveBriefProductNames,verifiedMarkRegionVersion} from '../public/brief-product.mjs'
import {submitAssetImage} from '../public/asset-images.mjs'
import {videoReferences} from '../public/video-prompts.mjs'

const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6tMYAAAAASUVORK5CYII='
const product={name:'台灯',description:'奶白色半球灯罩，细杆连接圆形底座。'}
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
const post=(action,input)=>api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,input,credentials:{apiKey:'test'}})}))
const shot=(id,visual)=>({id,visual,title:id,framing:'近景',lighting:'侧光',voiceover:'无对白',sound:'环境声',camera:'固定',duration:5})

const originalEarbuds={id:'earbuds',number:1,kind:'product',name:'真无线耳机及充电盒',description:'白色耳机和半透明充电盒。',url:'original.jpg'}

test('older drafts recover only explicit names linked to the same original prop',()=>{
  const brief='主推月影和晨光。'
  const second={...originalEarbuds,id:'second',number:2,url:'second.jpg'}
  const props=[originalEarbuds,second]
  const project={brief,briefPhotos:props,featuredSourceBrief:brief,featuredSources:['月影','晨光'],assets:[
    {id:photoAssetId(second),type:'prop',featuredSources:['晨光'],url:second.url},
    {id:photoAssetId(originalEarbuds),type:'prop',featuredSources:['月影'],url:originalEarbuds.url}
  ]}
  const result=namedBriefPhotos(project)
  assert.deepEqual(result.map(p=>p.name),['月影','晨光'])
  assert.equal(result[0].recognizedName,originalEarbuds.name)
  assert.equal(result[0].url,originalEarbuds.url)
  assert.strictEqual(briefPhotos(project)[0],originalEarbuds)
  assert.equal(originalEarbuds.name,'真无线耳机及充电盒')
  const stale={...project,brief:brief+'在家里拍。'}
  assert.deepEqual(namedBriefPhotos(stale),props)
  assert.deepEqual(namedBriefPhotos({...project,assets:[]}),props)
  const replaced={...project,assets:[{...project.assets[0],url:'replacement.jpg'},project.assets[1]]}
  assert.strictEqual(namedBriefPhotos(replaced)[1],second)
})

test('legacy single-photo naming needs one matching product noun and avoids reference-only names or obsolete assets',()=>{
  const name='山月 Pro 耳机',brief='主推'+name+'。'
  const project={brief,briefPhotos:[originalEarbuds],featuredSourceBrief:brief,featuredSources:[name]}
  assert.equal(namedBriefPhotos(project)[0].name,name)
  for(const [text,source] of [['参考'+name+'的布光。',name],['主推腕表。','腕表'],['耳机仅作搭配。','耳机'],['推广'+name+'；图1仅作道具。',name],['推广'+name+'；图1参考色调。',name]]){
    assert.strictEqual(namedBriefPhotos({...project,brief:text,featuredSourceBrief:text,featuredSources:[source]})[0],originalEarbuds)
  }
  const moved={...originalEarbuds,id:'other',url:'other.jpg'}
  const withOldProp={...project,briefPhotos:[moved],assets:[{id:photoAssetId(originalEarbuds),type:'prop',featuredSources:[name],url:originalEarbuds.url}]}
  assert.strictEqual(namedBriefPhotos(withOldProp)[0],moved)
})

test('an explicit empty name mapping and an expired mapping both suppress legacy inference',()=>{
  const name='山月耳机',brief='主推'+name+'。',project={brief,featuredSourceBrief:brief,featuredSources:[name],briefPhotos:[originalEarbuds]}
  saveBriefProductNames(project,{})
  assert.deepEqual(project.briefProductNames.names,{})
  assert.strictEqual(namedBriefPhotos(project)[0],originalEarbuds)
  saveBriefProductNames(project,{[photoAssetId(originalEarbuds)]:name})
  assert.equal(namedBriefPhotos(project)[0].name,name)
  const replacement={...originalEarbuds,id:'other',url:'other.jpg'}
  project.briefPhotos=[replacement]
  assert.strictEqual(namedBriefPhotos(project)[0],replacement)
})

test('asset photo analysis reads the uploaded pixels and returns only four subject fields',async t=>{
  const fields={name:'米白吊带长裙',description:'细肩带，裙身侧边收褶，下摆不对称。',details:'腰侧斜褶',style:'柔和哑光'}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    const [system,user]=JSON.parse(init.body).messages
    assert.match(system.content,/画面杂乱.*单一主体/)
    assert.match(system.content,/即使穿戴在模特身上/)
    assert.deepEqual(user.content[1],{type:'image_url',image_url:{url:image}})
    assert.deepEqual(JSON.parse(user.content[0].text),{originalNameHint:'旧款长裙'})
    return reply({...fields,shotIds:['wrong']})
  })
  const result=await post('identifyAssetPhoto',{image,type:'prop',subjectHint:'旧款长裙',description:'以前的长袖',fileName:'背景.jpg'})
  assert.equal(result.status,200);assert.deepEqual(await result.json(),fields)
  assert.equal((await post('identifyAssetPhoto',{image,type:'other'})).status,400)
  assert.equal((await post('identifyAssetPhoto',{image:'invalid',type:'scene'})).status,400)
  assert.equal(calls,1)
})

test('an unidentifiable subject produces a recoverable error and unseen details may stay empty',async t=>{
  let values={name:'',description:'',details:'',style:''}
  t.mock.method(globalThis,'fetch',async()=>reply(values))
  const inspect=()=>post('identifyAssetPhoto',{image,type:'character'})
  assert.equal((await inspect()).status,422)
  values={name:'短发女子',description:'齐耳黑发，身穿浅色上衣。',details:'',style:''}
  assert.deepEqual(await (await inspect()).json(),values)
})

test('inventoring a new product or wardrobe photo keeps each localized inscription in its visible features',async t=>{
  const cap={kind:'logo',label:'瓶盖顶面银色双环图形徽记',box:[.42,.1,.55,.16]}
  const front={kind:'text',label:'瓶身正面金色两行「Maison A / No. 5」印字',box:[.34,.43,.62,.51]}
  const rim={kind:'text',label:'瓶底边缘半圈银色细字',box:[.37,.83,.61,.87]}
  const fields={name:'玻璃香水瓶',description:'透明方瓶，短颈，银色圆盖。',details:'瓶身有棱角。',style:'透明光泽'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system]=JSON.parse(init.body).messages
    assert.match(system.content,/visibleMarks/)
    assert.match(system.content,/不受.{0,10}(?:字数|长度)/)
    return reply({...fields,visibleMarks:[cap.label,front.label],markRegions:[cap,front,rim]})
  })
  for(const subjectHint of ['先前资产名称','穿戴单品，上装']){
    const response=await post('identifyAssetPhoto',{image,type:'prop',subjectHint})
    assert.equal(response.status,200)
    const result=await response.json()
    assert.deepEqual(new Set(result.visibleMarks),new Set([cap.label,front.label,rim.label]))
    assert.deepEqual(result.markRegions,[cap,front,rim])
    assert.equal(result.markRegionVersion,undefined)
    for(const mark of result.visibleMarks)assert.ok(result.details.includes(mark))
    assert.ok(result.details.includes(fields.details))
    assert.equal(result.description,fields.description)
    assert.doesNotMatch(result.details,/LUXE|先前资产名称/)
  }
})

test('a visible feature can survive without crop coordinates; blank surfaces and ungrounded brand guesses stay empty',async t=>{
  const fields={name:'银色瓶子',description:'圆柱瓶身，表面哑光。',details:'底部内凹。',style:'哑光'}
  const mark='瓶底边缘一行深灰色细字'
  let visibleMarks=[mark,'NIKE','背景招牌「AD」字标','绿色指示灯']
  t.mock.method(globalThis,'fetch',async()=>reply({...fields,visibleMarks,markRegions:[]}))
  const inspect=async()=>await (await post('identifyAssetPhoto',{image,type:'prop',subjectHint:'旧款 NIKE'})).json()
  const unreadable=await inspect()
  assert.deepEqual(unreadable.visibleMarks,[mark])
  assert.equal(unreadable.details,fields.details+'\n'+mark)
  assert.deepEqual(unreadable.markRegions,[])
  visibleMarks=[]
  assert.deepEqual(await inspect(),{...fields,visibleMarks:[],markRegions:[]})
})

test('identifying the same scene as a brief reference or a replacement excludes people from its fields',async t=>{
  t.mock.method(globalThis,'fetch',async()=>reply({kind:'scene',name:'沙丘',description:'中景为女孩与沙丘斜面，后方山脊层叠。',
    details:'沙面有纹理，裙摆拖过沙脊。',style:'逆光落在沙脊，女孩站在暖光里。'}))
  const response=await post('identifyAssetPhoto',{image,type:'scene'}),scene=await response.json()
  assert.equal(response.status,200)
  assert.match(scene.description,/中景为沙丘斜面/);assert.doesNotMatch(JSON.stringify(scene),/女孩|裙摆/)
  // 上传的参考图一律是 reference：原样保留识别描述，人物由生成场景时的空景规则去掉
  const reference=await (await post('identifyReference',{image,number:1,manifest:[{number:1}]})).json()
  assert.deepEqual(reference,{kind:'reference',name:'沙丘',description:'中景为女孩与沙丘斜面，后方山脊层叠。'})
  t.mock.method(globalThis,'fetch',async()=>reply({kind:'scene',name:'女孩',description:'女孩在微笑。',details:'',style:''}))
  assert.equal((await post('identifyAssetPhoto',{image,type:'scene'})).status,422)
})

test('photo is sent as visual input; three photo-only stories use the identified product and inventory retains the original in its shots',async t=>{
  const shots=[shot('shot-1','台灯的灯罩被轻轻拨动。'),shot('shot-2','黑场。')]
  let audits=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[{url:'https://www.bilibili.com/video/BV123',title:'照明广告'}]})
    const {model,messages}=JSON.parse(init.body)
    const user=messages[1].content
    if(Array.isArray(user)){
      assert.equal(model,'deepseek-flash')
      assert.deepEqual(user[1],{type:'image_url',image_url:{url:image}})
      return reply(product)
    }
    assert.doesNotMatch(user,/data:image|IMG_123/)
    const input=JSON.parse(user)
    if(input.draft){
      assert.equal(input.draft.length,1)
      assert.equal(input.draft[0].id,briefProductAssetId)
      assert.equal(input.draft[0].custom,true)
      audits++
      return reply({additions:[],shots:[{id:'shot-1',uses:[{assetId:briefProductAssetId,type:'prop',interaction:''}]},{id:'shot-2',uses:[],emptyReason:'全黑'}]})
    }
    assert.deepEqual(input.product,product)
    if(input.fieldsByType)return reply({assets:[{type:'prop',name:'台灯',shotIds:['shot-1']}]})
    if(input.references)return reply({stories:['晚归','留一盏光','翻页'].map(title=>({
      title,angle:'由灯光串起剧情',summary:'一盏灯亮起。',category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',
      beats:[{step:'产品极近特写',text:'暖光沿台灯的奶白灯罩亮起。\n旁白：“灯亮了。”'},{step:'感官卖点',text:'光慢慢铺开。\n旁白：“照亮桌上的书。”'},{step:'正面定格',text:'圆底座上留下一点暖光。\n旁白：“留一盏暖光。”'}],
    }))})
    return reply({zh:'台灯 照明',en:'desk lamp',brandMarkSource:''})
  })
  const recognized=await post('identifyProduct',{image,brief:''})
  assert.equal(recognized.status,200)
  const photo={id:'upload-1',url:image,fileName:'IMG_123.png',...await recognized.json()}
  const context={brief:'',...productContext(photo)}
  const stories=await post('stories',{...context,platform:'抖音',ratio:'9:16',duration:10})
  const result=await stories.json()
  assert.equal(result.brandMarkSource,'')
  assert.equal(result.stories.length,3)
  for(const story of result.stories)assert.match(story.script,/台灯/)
  const extraction=await post('assets',{...context,brandMarkSource:'',shots})
  const {assets}=await extraction.json()
  assert.equal(assets.length,1)
  const bound=attachProductPhoto(assets[0],photo)
  assert.equal(bound.custom,true)
  assert.equal(bound.url,image)
  assert.deepEqual(videoReferences({assets:[bound]},shots[0]),[bound])
  assert.deepEqual(videoReferences({assets:[bound]},shots[1]),[])
  const rechecked=await post('reviewAssets',{brief:'',brandMarkSource:'',assets,shots})
  assert.deepEqual((await rechecked.json()).assets.map(a=>[a.id,a.shotIds]),[[briefProductAssetId,['shot-1']]])
  assert.equal(audits,2)
})

test('the first-step product selection travels without a photo and expires when the creative changes',()=>{
  const project={brief:'帮我拍个短片，产品是腰带',featuredSourceBrief:'帮我拍个短片，产品是腰带',featuredSources:['腰带']}
  assert.deepEqual(referenceContext(project),{featuredSources:['腰带']})
  project.brief='给手表拍一条广告'
  assert.deepEqual(referenceContext(project),{})
})

test('invalid images and an unidentified subject never become a fabricated prop',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return reply({name:'',description:''})})
  assert.equal((await post('identifyProduct',{image:'https://example.test/lamp.png'})).status,400)
  assert.equal((await post('identifyProduct',{image})).status,422)
  assert.equal(calls,1)
})

test('product photos describe visible marks on the card with an appearance fallback in both identification paths',async t=>{
  const name='黑色连帽羽绒服'
  const descriptions=[
    '左胸印有白色「CALVIN KLEIN JEANS」，黑色连帽衣身带横向绗缝。',
    '左胸缀有可辨认的 Lacoste 鳄鱼图形标志，衣身有横向绗缝。',
    '左胸有一枚浅色弧形图案，中央是黑色拉链。',
    '黑色横向绗缝衣身，连帽，中央拉链开合。'
  ]
  let description
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.match(system.content,/主体商品自身或其原包装/)
    assert.match(system.content,/逐字记录可读的原文/)
    assert.match(system.content,/图形 Logo 也能可靠认出品牌/)
    assert.match(system.content,/品牌归属不确定时，只写可见图案/)
    assert.match(system.content,/标识模糊或没有标识时，直接简述主体/)
    assert.match(system.content,/文件名、其他图片、背景招牌或水印/)
    assert.doesNotMatch(system.content,/不抄录品牌/)
    assert.deepEqual(user.content[1],{type:'image_url',image_url:{url:image}})
    return reply({kind:'product',name,description})
  })
  const photo={id:'coat',number:1,url:image,fileName:'unrelated-brand.png'}
  for(description of descriptions){
    const identified=await post('identifyProduct',{image})
    assert.equal(identified.status,200)
    const product=await identified.json()
    // 旧项目里识别成商品的上传图（1.4.0 起上传图一律是参考图）
    applyPhotoRecognition(photo,{...product,kind:'product'},recognitionKey('',[photo]))
    assert.equal(photo.name,name)
    assert.equal(photo.description,description)
    const visibleMarks=description===descriptions[0]||description===descriptions[1]?[description.split('，')[0]]:[]
    assert.deepEqual(photoVisibleMarks(photo),visibleMarks)
    assert.deepEqual(product,{name,description,...(visibleMarks.length?{visibleMarks}:{})})
  }
})

test('an observed inscription belongs to one product photo and follows edits, reanalysis and removal',async t=>{
  const mark='左胸白色“CALVIN KLEIN JEANS”标识',print='内领白底印有“Hi, World!”'
  const name='连帽羽绒服',description=mark+'，'+print+'；背景水印为“PHOTO STUDIO”。'
  t.mock.method(globalThis,'fetch',async()=>reply({kind:'product',name,description,visibleMarks:[mark,print,'PHOTO STUDIO','NIKE']}))
  const response=await post('identifyProduct',{image})
  assert.equal(response.status,200)
  const result={...await response.json(),kind:'product'}
  assert.deepEqual(result.visibleMarks,[mark,print])
  const coat={id:'coat',number:1,fileName:'NIKE_upload.png'},style={...result,id:'style',number:2,kind:'style'}
  applyPhotoRecognition(coat,result,'first')
  const p={brief:'',briefPhotos:[coat,style]}
  assert.deepEqual(referenceContext(p).briefReferences.map(ref=>[ref.id,ref.visibleMarks]),[['brief-ref-coat',[mark,print]],['brief-ref-style',undefined]])
  const updated='左胸是金色“星河”字样'
  Object.assign(coat,{description:updated+'，衣身有拉链。',descriptionEdited:true})
  applyPhotoRecognition(coat,result,'after-edit')
  assert.deepEqual(photoVisibleMarks(coat),[updated])
  coat.description='全黑，左胸无 LOGO。'
  assert.deepEqual(photoVisibleMarks(coat),[])
  assert.deepEqual(photoVisibleMarks({...coat,description:'胸前未见明显的品牌标识。背景橱窗印有“BRAND”。'}),[])
  assert.deepEqual(photoVisibleMarks({...coat,visibleMarks:undefined,description:'黑色连帽夹克，胸口有白色“CALVIN KLEIN JEANS”。'}),['胸口有白色“CALVIN KLEIN JEANS”'])
  renumberBriefPhotos(p,'coat')
  assert.equal(referenceContext(p).briefReferences[0].visibleMarks,undefined)
})

test('original-product, numbered-reference and replacement uploads return only localized marks from that photograph',async t=>{
  const wordmark={kind:'logo',label:'左胸白色「CALVIN KLEIN JEANS」字标',box:[.58,.34,.66,.35]}
  const emblem={kind:'logo',label:'拉链头下端银色圆形徽标',box:[.487,.42,.508,.434]}
  const subjects={name:'黑色羽绒服',description:wordmark.label+'，中间为拉链。',details:'横向绗缝',style:'哑光'}
  let kind='product',markRegions=[wordmark,emblem,{...wordmark,box:[0,0,1,1]},{...wordmark,box:[.3,.4,.2,.6]}],calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.equal(user.content[1].image_url.url,image)
    calls++
    if(/用户上传的参考图/.test(system.content)){
      assert.doesNotMatch(system.content,/markRegions|visibleMarks/,'参考图不做商品标识扫描')
      return reply({...subjects,kind,visibleMarks:[wordmark.label],markRegions})
    }
    assert.match(system.content,/整张图片（含全部留白）的左上角/)
    assert.match(system.content,/文字能读清时逐字保留完整原文、大小写与空格/)
    assert.match(system.content,/仅由文字组成的 Logo.*用 logo.*普通印字用 text/)
    return reply({...subjects,kind,visibleMarks:[wordmark.label],markRegions,markRegionVersion:verifiedMarkRegionVersion})
  })
  const brief={image,number:1,manifest:[{number:1}]}
  const photo={id:'coat',url:image,name:'用户命名',nameEdited:true,description:'用户的商品描述',descriptionEdited:true,markRegionVersion:verifiedMarkRegionVersion}
  for(const [action,input] of [['identifyProduct',{image}],['identifyAssetPhoto',{image,type:'prop'}]]){
    const response=await post(action,input)
    assert.equal(response.status,200)
    const result=await response.json()
    assert.deepEqual(result.markRegions,[wordmark,emblem])
    assert.equal(result.markRegionVersion,undefined)
    if(action==='identifyProduct')applyPhotoRecognition(photo,{...result,kind:'product'},'ref')
  }
  assert.equal(photo.name,'用户命名');assert.equal(photo.description,'用户的商品描述')
  assert.deepEqual(structuredClone(photo).markRegions,[wordmark,emblem])
  assert.equal(photo.markRegionVersion,undefined)
  const result=await (await post('identifyReference',brief)).json()
  assert.equal(result.kind,'reference')
  assert.equal(result.markRegions,undefined);assert.equal(result.visibleMarks,undefined)
  applyPhotoRecognition(photo,result,'色调')
  assert.equal(photo.markRegions,undefined)
  assert.equal(calls,3)
})

test('legacy region detection independently scans the original even if the first pass missed every mark',async t=>{
  const region={kind:'text',label:'表盘下缘银色细字',box:[.29,.74,.45,.753]}
  let reviews=0,detections=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.equal(user.content[1].image_url.url,image)
    const context=JSON.parse(user.content[0].text)
    assert.equal(context.originalNameHint,'手表')
    assert.deepEqual(context.searchHints,['表盘下缘细字'])
    assert.match(system.content,/图中看不清的内容不要按提示补全/)
    if(system.content.includes('独立检查图一')){
      assert.deepEqual(context.candidates,[])
      const regions=reviews++?[{candidate:null,...region}]:[]
      return reply({regions,rejected:[],incomplete:[],name:'错误的名称'})
    }
    detections++
    assert.match(system.content,/只返回 JSON \{"markRegions":\[\]\}/)
    return reply({markRegions:[]})
  })
  const scan=()=>post('identifyAssetPhoto',{image,type:'prop',subjectHint:'手表',regionsOnly:true,marks:[null,' 表盘下缘细字 ','表盘下缘细字']})
  assert.deepEqual(await (await scan()).json(),{markRegions:[]})
  assert.deepEqual(await (await scan()).json(),{markRegions:[region]})
  assert.equal(reviews,2)
  assert.equal(detections,2)
})

test('marked overview and original are reviewed together to repair a clipped cap logo and find additional bottle lettering',async t=>{
  const cap={kind:'logo',label:'瓶盖顶部金色「MUSE」字标',box:[.48,.11,.55,.14]}
  const completeCap={...cap,box:[.468,.098,.562,.148]}
  const body={kind:'logo',label:'瓶身中央金色「MUSE」字标',box:[.39,.56,.61,.595]}
  const finePrint={kind:'text',label:'瓶底两行浅色小字',box:[.41,.80,.60,.854]}
  const markOverview='data:image/jpeg;base64,/9j/AA=='
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.match(system.content,/逐处确认完整外轮廓.*最高与最低笔画/)
    assert.match(system.content,/同样的字在不同位置仍须分别返回/)
    assert.deepEqual(user.content.slice(1).map(part=>part.image_url.url),[image,markOverview])
    assert.deepEqual(JSON.parse(user.content[0].text).candidates,[{candidate:1,...cap}])
    return reply({regions:[{candidate:1,...completeCap},{candidate:null,...body},{candidate:null,...finePrint}],rejected:[],incomplete:[]})
  })
  const response=await post('identifyAssetPhoto',{image,type:'prop',regionsOnly:true,markCandidates:[cap],markOverview})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{markRegions:[completeCap,body,finePrint]})
})

test('region review retries an unaccounted-for location and cannot collapse the same mark on separate parts',async t=>{
  const cap={kind:'logo',label:'瓶盖字标',box:[.36,.12,.45,.15]}
  const body={kind:'logo',label:'瓶身字标',box:[.32,.51,.49,.58]}
  const scan=()=>post('identifyAssetPhoto',{image,type:'prop',regionsOnly:true,markCandidates:[cap,body]})
  let attempts=0,rejectDuplicate=false
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {recheck}=JSON.parse(JSON.parse(init.body).messages[1].content[0].text)
    if(recheck)assert.match(recheck,rejectDuplicate?/候选 2「瓶身字标」 与 候选 1「瓶盖字标」.*从 rejected 移入 regions/u:/漏查候选 2「瓶身字标」.*沿用上述编号/u)
    ++attempts
    const review={regions:[{candidate:1,...cap}],rejected:[],incomplete:[]}
    if(rejectDuplicate)review.rejected.push({candidate:2,reason:'duplicate',sameAs:1})
    else if(recheck)review.regions.push({candidate:2,...body})
    return reply(review)
  })
  assert.deepEqual(await (await scan()).json(),{markRegions:[cap,body]})
  assert.equal(attempts,2)
  rejectDuplicate=true
  const failure=await scan()
  const message=await failure.json()
  assert.equal(failure.status,502);assert.equal(message.markRegionVersion,undefined)
  assert.match(message.error,/候选 2「瓶身字标」 与 候选 1「瓶盖字标」.*单独测框/u)
  assert.equal(attempts,4)
})

test('a near-full-frame inscription is accepted only after the original photo independently confirms the entire mark',async t=>{
  const plate={kind:'text',label:'盒盖正面的整块金色多行铭牌',box:[.05,.08,.94,.92],fillsFrame:true}
  const product={name:'香水盒',description:'盒盖有一整块金色铭牌。',details:'',style:''}
  let reviewed=false
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    if(!system.content.includes('独立检查图一'))return reply({...product,markRegions:[plate],markRegionVersion:verifiedMarkRegionVersion})
    reviewed=true
    assert.match(system.content,/超过整张原图面积的 60%.*四边全部轮廓.*"fillsFrame":true/)
    assert.equal(user.content[1].image_url.url,image)
    assert.deepEqual(JSON.parse(user.content[0].text).candidates,[])
    return reply({regions:[{...plate,candidate:null}],rejected:[],incomplete:[]})
  })
  const first=await post('identifyAssetPhoto',{type:'prop',image})
  assert.deepEqual(await first.json(),{...product,markRegions:[]})
  const review=await post('identifyAssetPhoto',{type:'prop',image,regionsOnly:true,markCandidates:[plate]})
  assert.equal(review.status,200);assert.equal(reviewed,true)
  assert.deepEqual(await review.json(),{markRegions:[plate]})
})

test('only a complete review may certify an empty or confirmed list',async t=>{
  const mark={kind:'text',label:'盒身印字',box:[.4,.3,.6,.4]}
  const scan=()=>post('identifyAssetPhoto',{image,type:'prop',regionsOnly:true,markCandidates:[]})
  let result={},attempts=0
  t.mock.method(globalThis,'fetch',async()=>{attempts++;return reply(result)})
  const missing=await scan()
  assert.equal(missing.status,502);assert.match((await missing.json()).error,/regions、rejected、incomplete.*数组/u)
  assert.equal(attempts,2)
  result={regions:[{candidate:null,...mark,box:[-.01,.22,.3,.27]}],rejected:[],incomplete:[]}
  const outOfRange=await scan()
  assert.equal(outOfRange.status,502);assert.match((await outOfRange.json()).error,/盒身印字.*左边界.*原图重测/u)
  result={regions:[],rejected:[],incomplete:['盒身左侧文字超出原图']}
  const blocked=await scan()
  const problem=await blocked.json()
  assert.equal(blocked.status,422);assert.equal(problem.markRegionVersion,undefined)
  assert.match(problem.error,/盒身左侧文字超出原图.*四边、完整笔画和末行/u)
  assert.equal(attempts,5)
  result={regions:[],rejected:[],incomplete:[]}
  assert.deepEqual(await (await scan()).json(),{markRegions:[]})
  assert.equal(attempts,6)
})

test('region review returns specific repairs for swapped and repeated candidate IDs without additional provider calls',async t=>{
  const cap={kind:'logo',label:'瓶盖印字',box:[.31,.12,.45,.18]}
  const body={kind:'text',label:'瓶身小字',box:[.29,.57,.59,.68]}
  let problems=[],calls=0,swap=true
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    const {recheck}=JSON.parse(JSON.parse(init.body).messages[1].content[0].text)
    if(recheck)problems.push(recheck)
    return reply({regions:swap?[{candidate:2,...cap},{candidate:1,...body}]:[
      {candidate:3,...cap},{candidate:2,...body},{candidate:2,...body}
    ],rejected:[],incomplete:[]})
  })
  const scan=()=>post('identifyAssetPhoto',{image,type:'prop',regionsOnly:true,markCandidates:[cap,body]})
  for(const expected of [
    [/将 candidate 从 2 改为 1/u,/将 candidate 从 1 改为 2/u],
    [/candidate 「3」.*原编号/u,/候选 2「瓶身小字」.*重复结案/u,/漏查候选 1「瓶盖印字」/u]
  ]){
    const result=await scan()
    assert.equal(result.status,502)
    const {error}=await result.json()
    assert.equal(error,problems.at(-1))
    for(const pattern of expected)assert.match(error,pattern)
    swap=false
  }
  assert.equal(calls,4)
})

test('a hardware light beside a wordmark is not a second inscription in the caption or inventory',async t=>{
  const mark={kind:'logo',label:'充电盒绿色指示灯下方的深灰色「vivo」字标',box:[.39,.51,.51,.54]}
  const lamp={kind:'text',label:'充电盒盖正面「vivo」字标上方的绿色小圆点指示灯',box:[.44,.45,.45,.46]}
  const printed={kind:'text',label:'指示灯旁的「L」印字',box:[.48,.45,.49,.46]}
  const photo={kind:'product',description:[mark.label,lamp.label,printed.label].join('。'),visibleMarks:[mark.label,lamp.label,printed.label]}
  assert.deepEqual(photoVisibleMarks(photo),[mark.label,printed.label])
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.match(system.content,/指示灯.*不单独框选/u)
    const {candidates}=JSON.parse(user.content[0].text)
    assert.deepEqual(candidates,[{candidate:1,...mark}])
    return reply({regions:[{candidate:1,...mark},{candidate:null,...lamp},{candidate:null,...printed}],rejected:[],incomplete:[]})
  })
  const result=await post('identifyAssetPhoto',{type:'prop',image,regionsOnly:true,markCandidates:[mark,lamp]})
  assert.equal(result.status,200)
  assert.deepEqual(await result.json(),{markRegions:[mark,printed]})
})

test('crop review examines original and each delivered pixel tile, preserves multiple sites, and corrects a clipped inscription',async t=>{
  const logo={kind:'logo',label:'瓶盖「飞鸟」图形徽记',box:[.42,.11,.5,.16]}
  const copy={kind:'text',label:'瓶身金色「EDP」印字',box:[.32,.55,.56,.6]}
  const blank={kind:'text',label:'瓶肩的一处细字',box:[.44,.3,.46,.33]}
  const clipped={kind:'logo',label:'瓶盖侧面「MUSE」字标',box:[.21,.15,.25,.17]}
  const fixed={...clipped,box:[.198,.14,.286,.19]}
  const crops=[logo,copy,blank,clipped].map((region,i)=>({region,image:'data:image/jpeg;base64,/9j/'+String(i).padStart(4,'0')}))
  const checks=[{index:2,status:'notMark'},{index:1,status:'complete',form:'lettering',visible:'EDP'},
    {index:0,status:'complete',form:'graphic',visible:'双翅伸展的飞鸟轮廓'},{index:3,status:'recrop',box:fixed.box}]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    assert.match(system.content,/局部像素/u)
    assert.deepEqual(user.content.slice(1).map(part=>part.image_url.url),[image,...crops.map(c=>c.image)])
    assert.deepEqual(JSON.parse(user.content[0].text).crops,crops.map(({region},index)=>({index,...region})))
    return reply({checks})
  })
  assert.deepEqual(await verifyProductMarkCrops({image,crops,apiKey:'fixture'}),{accepted:[1,0],rejected:[2],recrop:[{index:3,region:fixed}]})
})

test('a claimed readable logo requires matching lettering in the crop; a dot or a clipped word cannot be accepted',async t=>{
  const region={kind:'logo',label:'充电盒正面「vivo」字标',box:[.4,.5,.53,.54]}
  const options={image,crops:[{image,region}],apiKey:'fixture'}
  let observed,form='lettering',calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const context=JSON.parse(JSON.parse(init.body).messages[1].content[0].text)
    calls++
    if(context.recheck)assert.match(context.recheck,/局部.*实际原文/u)
    return reply({checks:[{index:0,status:'complete',form,visible:observed}]})
  })
  for(observed of ['绿色指示灯','空白','只见灰色背景','viv','VIVO']){
    await assert.rejects(verifyProductMarkCrops(options),/实际原文/u)
  }
  observed='vivo'
  form='graphic'
  await assert.rejects(verifyProductMarkCrops(options),/实际原文/u)
  form='lettering'
  assert.deepEqual(await verifyProductMarkCrops(options),{accepted:[0],rejected:[],recrop:[]})
  region.label='充电盒正面深灰色 vivo 字标'
  observed='ivo'
  await assert.rejects(verifyProductMarkCrops(options),/实际原文/u)
  assert.equal(calls,15)
})

test('a combined emblem and readable brand stay together in the accepted tile',async t=>{
  const region={kind:'logo',label:'盖顶飞鸟图案与「MUSE」字标',box:[.3,.1,.5,.22]}
  const options={image,crops:[{image,region}],apiKey:'fixture'}
  let form='lettering'
  t.mock.method(globalThis,'fetch',async()=>reply({checks:[{index:0,status:'complete',form,visible:'MUSE',shape:'上侧一对展开的羽翼'}]}))
  await assert.rejects(verifyProductMarkCrops(options),/实际原文/u)
  form='combined'
  assert.deepEqual(await verifyProductMarkCrops(options),{accepted:[0],rejected:[],recrop:[]})
})

test('numbered photos follow the creative brief through identification, story writing, asset binding and image submission',async t=>{
  const brief='图1是主推香水，图2参考房间布局，图3只参考色调。'
  const photos=['瓶身.png','客厅.png','色板.png'].map((fileName,i)=>({id:'pic-'+i,number:i+1,url:image,fileName}))
  const records=[{kind:'product',name:'香水',description:'琥珀色瓶身。'},{kind:'scene',name:'客厅',description:'窗边的长桌。'},{kind:'style',name:'蓝灰色调',description:'蓝灰阴影配柔金高光。'}]
  const userProduct={name:'白瓷香水',description:'白瓷瓶身，哑光黑盖。'}
  const ids=photos.map(p=>'brief-ref-'+p.id),shots=[shot('shot-1','香水摆在客厅。')]
  const fields=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,'窗边透进柔光。']))
  let inspected=0,wrote=false
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[{url:'https://www.bilibili.com/video/BV123',title:'香水广告'}]})
    const {messages,response_format}=JSON.parse(init.body)
    const [system,user]=messages
    if(Array.isArray(user.content)){
      assert.deepEqual(response_format,{type:'json_object'})
      if(!/\bjson\b/i.test(system.content+' '+user.content[0].text)){
        return Response.json({error:{message:"'messages' must contain the word 'json' when using json_object"}},{status:400})
      }
      assert.equal(user.content.filter(part=>part.type==='image_url').length,1)
      const {manifest,currentImage,brief:text}=JSON.parse(user.content[0].text)
      assert.deepEqual(manifest,photoManifest(photos))
      assert.equal(user.content[1].image_url.url,image)
      inspected++
      return reply(text===brief?records[currentImage-1]:{...records[2],name:'瓶身上的柔金反光'})
    }
    const input=JSON.parse(user.content)
    assert.deepEqual(input.briefReferences.map(r=>r.id),ids)
    assert.equal(input.briefReferences[0].name,userProduct.name)
    assert.equal(input.briefReferences[0].description,userProduct.description)
    assert.equal(input.product,undefined);assert.doesNotMatch(user.content,/data:image/)
    if(input.references){
      assert.match(system.content,/按图号/)
      wrote=true
      return reply({stories:['初见','留香','光影'].map(title=>({title,summary:'客厅里的白瓷香水。',angle:'柔金反光',category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',
        beats:[{step:'产品极近特写',text:'白瓷香水的瓶口亮起。\n旁白：“瓷白映光。”'},{step:'感官卖点',text:'微光落在长桌上。\n旁白：“一抹柔金。”'},{step:'正面定格',text:'瓶身在蓝灰背景中定格。\n旁白：“香气留在这里。”'}]}))})
    }
    if(input.draft)return reply({additions:[],shots:[{id:'shot-1',uses:[{assetId:ids[0],type:'prop',interaction:''},{assetId:'asset-1',type:'scene'}]}]})
    if(input.fieldsByType)return reply({assets:[{type:'scene',name:'客厅',description:fields('室内或室外 观察尺度 长宽高'),details:fields('前景 背景 氛围'),style:fields('美术基调 光影风格 饱和度 明度 亮度 对比度 疏密对比 远近关系'),shotIds:['shot-1'],referenceIds:ids.slice(1)}]})
    return reply({zh:'香水',en:'perfume',brandMarkSource:''})
  })
  const identify=async(p,text)=>{const res=await post('identifyReference',{image:p.url,brief:text,number:p.number,manifest:photoManifest(photos)});assert.equal(res.status,200);return res.json()}
  for(const p of photos){
    const result=await identify(p,brief)
    assert.equal(result.kind,'reference','上传图一律识别为参考图')
    // 以下按旧项目的分类（产品 / 场景 / 风格）走完整流程，旧草稿仍按原分类工作
    Object.assign(p,result,{kind:records[p.number-1].kind})
  }
  Object.assign(photos[0],userProduct,{nameEdited:true,descriptionEdited:true})
  applyPhotoRecognition(photos[0],records[0],recognitionKey(brief,photos))
  const project={brief,briefPhotos:photos},input={brief,...referenceContext(project)}
  assert.equal((await post('stories',{...input,platform:'抖音',ratio:'9:16',duration:15})).status,200)
  assert.ok(wrote)
  const inventory=await post('assets',{...input,shots})
  assert.equal(inventory.status,200)
  const {assets}=await inventory.json()
  assert.deepEqual(assets.map(a=>[a.type,a.name]),[['prop',userProduct.name],['scene','客厅']])
  assert.equal(assets[0].description,userProduct.description)
  assert.equal(attachBriefPhoto(assets[0],project).url,image)
  let submitted
  const originals=photos.map((p,i)=>({...p,url:'original-'+i}))
  await submitAssetImage(assets[1],{briefPhotos:originals,save:async()=>{},call:async(_action,payload,taskId)=>{submitted=payload;return {taskId,status:'submitted'}}})
  assert.deepEqual(submitted.references,['original-1','original-2'])
  assert.deepEqual(submitted.briefReferenceKinds,['scene','style'])
  assert.match(submitted.prompt,/图1：仅参考空间结构/);assert.match(submitted.prompt,/图2：仅参考色调/)
  const edited='图1只参考反光和色调。'
  assert.notEqual(recognitionKey(brief,photos),recognitionKey(edited,photos))
  assert.equal((await identify(photos[0],edited)).kind,'reference');assert.equal(inspected,4)
})

test('a rejected reference reports an image-specific error and can be retried on its own',async t=>{
  const numbers=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const user=JSON.parse(init.body).messages[1].content
    const number=JSON.parse(user[0].text).currentImage
    numbers.push(number)
    if(number===2&&numbers.length===2)return Response.json({error:{message:'bad request'}},{status:400})
    return reply({kind:'style',name:'光线',description:'柔和的暖光'})
  })
  const manifest=[1,2,3].map(number=>({number,fileName:number+'.png'}))
  const identify=number=>post('identifyReference',{image,number,manifest,brief:'参考这三张图的光线。'})
  assert.equal((await identify(1)).status,200)
  const rejected=await identify(2)
  assert.equal(rejected.status,400)
  assert.match((await rejected.json()).error,/原图已保留.*重新识别/)
  assert.equal((await identify(3)).status,200)
  assert.equal((await identify(2)).status,200)
  assert.deepEqual(numbers,[1,2,3,2])
})

test('old and removed photo numbers compact in the brief and model input without changing attachment identities',()=>{
  const photos=[4,5].map(number=>({id:'ref'+number,number,fileName:number+'.jpg',kind:'product',name:'产品',description:'已识别'}))
  const project={brief:'图4是商品，图5参考背景。',briefPhotos:photos,lastBriefPhotoNumber:5}
  for(const photo of photos)photo.recognizedFor=recognitionKey(project.brief,photos)
  renumberBriefPhotos(project)
  assert.equal(project.brief,'图1是商品，图2参考背景。')
  assert.deepEqual(photoManifest(project.briefPhotos).map(photo=>photo.number),[1,2])
  assert.equal(photos[0].recognizedFor,recognitionKey(project.brief,photos))
  renumberBriefPhotos(project,'ref4')
  assert.equal(project.brief,'（已移除的参考图）是商品，图1参考背景。')
  assert.deepEqual(referenceContext(project).briefReferences.map(photo=>[photo.number,photo.id]),[[1,'brief-ref-ref5']])
})

test('automatic recognition preserves a saved description and an explicit reanalysis can replace it',()=>{
  const photo={id:'lipstick',number:1,description:'只参考哑光质感',descriptionEdited:true}
  const result={name:'口红',description:'红色膏体',kind:'style'}
  applyPhotoRecognition(photo,result,'new brief')
  assert.equal(referenceContext({briefPhotos:[photo]}).briefReferences[0].description,'只参考哑光质感')
  assert.equal(photo.kind,'style')
  applyPhotoRecognition(photo,result,'new brief',true)
  assert.equal(photo.description,'红色膏体')
  assert.equal(photo.descriptionEdited,undefined)
})

test('a saved photo renders with its original file name and replacing it invalidates the old stories',async t=>{
  // Browser modules open the local store at import time.
  const globals=['document','indexedDB']
  const previous=globals.map(key=>Object.getOwnPropertyDescriptor(globalThis,key))
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{hasAttribute:()=>true}}})
  Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>({})}})
  t.after(()=>globals.forEach((key,i)=>previous[i]?Object.defineProperty(globalThis,key,previous[i]):delete globalThis[key]))
  const {fresh,signature}=await import('../public/projects.mjs')
  const {workspace}=await import('../public/view.mjs')
  const p=fresh()
  const old=signature(p)
  const emptyForm=workspace(p,{})
  const actionLabel=project=>workspace(project,{}).match(/id="storyActionLabel">([^<]+)/)[1]
  assert.equal(actionLabel(p),'生成故事')
  assert.match(emptyForm,/data-action="chooseBriefPhoto"[^>]*>[\s\S]*?上传<\/button><\/div>/)
  assert.doesNotMatch(emptyForm,/上传后自动识别物品/)
  assert.equal(old,JSON.stringify([p.brief,p.platform,p.ratio,p.duration]))
  p.briefProduct={id:'one',fileName:'台灯原片.png',url:image,...product}
  const saved=signature(p)
  const form=workspace(structuredClone(p),{})
  assert.match(form,/台灯原片.png/)
  assert.ok(form.includes(image)&&form.includes(product.description))
  const migrated=structuredClone(p),photos=editableBriefPhotos(migrated)
  assert.equal(signature(migrated),saved)
  photos.push({id:'second',number:2,fileName:'房间.png',kind:'scene',url:image,name:'房间',description:'窗边。'})
  const gallery=workspace(migrated,{})
  assert.match(gallery,/type="file" multiple/);assert.match(gallery,/图2 · <bdi>房间<\/bdi>/)
  assert.match(gallery,/data-action="chooseBriefPhoto"/)
  assert.equal((gallery.match(/data-action="removeBriefPhoto"/g)||[]).length,2)
  assert.match(gallery,/<p class="brief-photo-description" dir="auto">窗边。<\/p>/)
  for(const card of gallery.matchAll(/<div class="brief-photo">([\s\S]*?)<\/button><\/div><\/div><\/div>/g)){
    assert.doesNotMatch(card[1],/<(?:input|textarea)\b|contenteditable/i)
  }
  const edits=[...gallery.matchAll(/data-action="replaceBriefPhoto" data-value="([^"]+)"[^>]*>[\s\S]*?<\/button><button[^>]*data-action="editBriefPhoto" data-value="\1"[^>]*>[\s\S]*?编辑<\/button>/g)]
  assert.deepEqual(edits.map(match=>match[1]),['one','second'])
  assert.match(gallery,/class="brief-photo-remove"[^>]*aria-label="移除图2"/)
  assert.doesNotMatch(gallery,/>移除<\/button>/)
  assert.notEqual(signature(migrated),saved)
  assert.equal(briefPhotos(structuredClone(migrated))[0].url,image)
  p.briefProduct.id='two'
  assert.notEqual(signature(p),saved)
  delete p.briefProduct
  assert.equal(signature(p),old)
  p.brief='皮衣'
  p.stories=[{id:'one',title:'夜行',script:'街灯亮起。'}]
  p.storySignature=signature(p)
  assert.equal(actionLabel(p),'重新生成故事')
  for(const brief of ['香水','']){
    p.brief=brief
    assert.equal(actionLabel(p),'生成故事')
    assert.match(workspace(p,{}),/id="stories"[^>]* hidden/)
  }
  p.brief='皮衣'
  assert.equal(actionLabel(p),'重新生成故事')
  assert.doesNotMatch(workspace(p,{}),/id="stories"[^>]* hidden/)
})

test('上传的图一律是参考图：场景、道具、角色资产都可以引用，生成时按资产类型说明怎么参考',async()=>{
  assert.ok(referenceKinds.includes('reference'))
  for(const type of ['scene','prop','character'])assert.ok(acceptsBriefImage(type,'reference'),type)
  const photos=[{id:'tower',number:1,url:'tower-photo',kind:'reference',name:'曲线塔楼',description:'弧形双塔与步行广场。'}]
  const sent=[]
  const call=async(_action,payload,taskId)=>{sent.push(payload);return {taskId,status:'submitted'}}
  const scene={id:'scene-1',type:'scene',name:'商业广场',description:'塔楼下的步行广场',details:'',style:'',referenceIds:['brief-ref-tower']}
  const sign={id:'prop-1',type:'prop',name:'木质招牌',description:'胡桃木招牌',details:'',style:'',referenceIds:['brief-ref-tower']}
  for(const asset of [scene,sign])await submitAssetImage(asset,{briefPhotos:photos,assets:[scene,sign],save:async()=>{},call})
  assert.deepEqual(sent.map(p=>p.references),[['tower-photo'],['tower-photo']])
  assert.deepEqual(sent.map(p=>p.briefReferenceKinds),[['reference'],['reference']])
  assert.match(sent[0].prompt,/图1：参考图中的空间结构/)
  assert.match(sent[1].prompt,/图1：参考图中与本资产相关的外观/)
})
