import test from 'node:test'
import {framePair} from './fixtures/cut-frames.mjs'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'
import {formatPropViews,readPropViews} from '../public/prop-views.mjs'
import {submitAssetImage} from '../public/asset-images.mjs'
import {applyPhotoRecognition,attachBriefPhoto,photoManifest,referenceContext} from '../public/brief-product.mjs'
import {applyReviews,defaultVideoPrompt,reviewInput,videoPrompt} from '../public/video-prompts.mjs'
import {inventoryTimeoutMs,readGenerationProgress} from '../public/story-progress.mjs'
import {premiumImageDirection} from '../public/creative-direction.mjs'
import {highEndCategory} from '../public/creative-category.mjs'

const shot=(id,visual)=>({id,visual,title:id,framing:'特写',lighting:'日光',camera:'固定',voiceover:'无对白',sound:'环境声',duration:5})
const shots=[shot('s1','运动员在球场系鞋带。'),shot('s2','同一位运动员冲刺，特写同一双跑鞋。'),shot('s3','黑场，仅出现品牌文字。')]
const fields=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,'设定']))
const prop={type:'prop',description:fields('正面 侧面 顶部 底部'),details:fields('独有特征'),style:'写实'}
const sceneStyle={美术基调:'以暖灰球场衬出蓝色边线。',光影风格:'窗边宽幅侧光沿地板掠过。',饱和度:'压低木色，边线保留蓝色。',明度:'浅色地板占主体，深灰墙裙压底。',亮度:'地面反光最亮，远角保留细节。',对比度:'边线反差强，远墙反差缓。',疏密对比:'线条在边界处交汇，场地中心留空。',远近关系:'近处地板拼缝宽，远处看台逐层收窄。'}
const scene={id:'new-court',name:'球场',type:'scene',description:fields('室内或室外 观察尺度 长宽高'),details:fields('前景 背景 氛围'),style:sceneStyle}
const actor={id:'new-athlete',name:'运动员',type:'character',description:fields('年龄 身高 体型 发型 发色 脸型 瞳色 皮肤'),details:fields('上装 下装 鞋子 帽子 配饰'),style:'写实'}
const use=(assetId,type)=>({assetId,type,...(type==='prop'?{interaction:''}:{})})
const audit={additions:[scene,actor],propSheets:[{assetId:'asset-1',subject:'跑鞋'}],shots:[
  {id:'s3',uses:[],emptyReason:'纯黑底字幕'},
  {id:'s1',uses:[use('new-court','scene'),use('new-athlete','character'),use('asset-1','prop')]},
  {id:'s2',uses:[use('new-athlete','character'),use('asset-1','prop')]},
]}
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
const request=(action,input)=>api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,input,credentials:{apiKey:'test'}})}))
const stream=(action,input)=>api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/x-ndjson'},body:JSON.stringify({action,input,credentials:{apiKey:'test'}})}))

test('a photographed chest logo survives recognition, wearable binding, inventory re-review and the actual image request',async t=>{
  const mark='左胸白色“CALVIN KLEIN JEANS”字标'
  const name='黑色连帽羽绒服'
  const image='data:image/png;base64,iVBORw0KGgoAAA=='
  const photo={id:'coat',fileName:'coat.png',number:1,url:image}
  const take=shot('shot-1','阿宁穿着黑色连帽羽绒服，正面全身清晰可见。')
  const project={brief:'用图1的羽绒服拍广告',brandMarkSource:'',briefPhotos:[photo],shots:[take]}
  const reviews=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const content=messages[1].content
    if(Array.isArray(content))return reply({kind:'product',name,description:'黑色横向绗线，'+mark+'。',visibleMarks:[mark]})
    const input=JSON.parse(content)
    assert.deepEqual(input.briefReferences[0].visibleMarks,[mark])
    assert.doesNotMatch(messages[0].content,/参考图均不能新增授权|所有画面均不出现品牌名/)
    if(!input.draft)return reply({assets:[{...actor,name:'阿宁 · '+name,details:{...actor.details,上装:name+'，'+mark},lookState:name,shotIds:[take.id]}]})
    const wearer=input.draft.find(a=>a.type==='character'),coat=input.draft.find(a=>a.type==='prop')
    reviews.push(wearer.id)
    return reply({looks:[{characterId:wearer.id,identity:'阿宁',state:name,order:1,wearableIds:[coat.id]}],
      shots:[{id:take.id,uses:[use(wearer.id,'character'),{...use(coat.id,'prop'),wearerId:wearer.id,interaction:'阿宁穿着羽绒服，'+mark+'可见。'}]}]})
  })
  // 旧项目里识别成商品的上传图（1.4.0 起新上传的图一律是参考图，商品标识只在「识别商品」里扫描）
  const identified=await request('identifyProduct',{image})
  assert.equal(identified.status,200)
  applyPhotoRecognition(photo,{...await identified.json(),kind:'product'},'test')
  const input={brief:project.brief,brandMarkSource:'',...referenceContext(project),shots:[take]}
  const generated=await request('assets',input),initial=await generated.json()
  assert.equal(generated.status,200,JSON.stringify(initial))
  const reviewed=await request('reviewAssets',{...input,assets:initial.assets}),final=await reviewed.json()
  assert.equal(reviewed.status,200,JSON.stringify(final))
  const assets=final.assets.map(a=>attachBriefPhoto(a,project)),wearer=assets.find(a=>a.type==='character')
  assert.deepEqual(reviews,[wearer.id,wearer.id])
  let sent
  await submitAssetImage(wearer,{project,assets,save:async()=>{},call:async(action,payload,id)=>{
    assert.equal(action,'libtvImageSubmit')
    sent=payload
    return {taskId:id,status:'submitted'}
  }})
  assert.deepEqual(sent.references,[image])
  assert.ok(sent.prompt.includes(mark))
  assert.doesNotMatch(sent.prompt,/参考图均不能新增授权|所有画面均不出现品牌名/)
})

test('lipstick inventory streams stages, keeps the uploaded product and resolves numbered references and body inserts',async t=>{
  const takes=[shot('shot-1','口红立在花丛中。'),shot('shot-2','手握口红旋出膏体。'),shot('shot-3','口红贴唇划过。')]
  const refs=[{id:'brief-ref-lip',number:1,kind:'product',name:'口红',description:'红膏金管。'},{id:'brief-ref-set',number:2,kind:'scene',name:'花丛',description:'枯木和花。'}]
  const progress=[],paths=[]
  const labelled=fields=>Object.entries(fields).map(([key,text])=>key+'：'+text).join('；')
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.match(messages[0].content,/^你是一位高端广告制作的美术指导。/)
    if(!input.draft)return reply({brandMarkSource:'',assets:[
      {...scene,name:'花丛',description:labelled(scene.description),details:labelled(scene.details),style:labelled(scene.style),referenceIds:['图2'],shotIds:['SHOT 01','镜头 02','shot-3']},
      {...actor,name:'模特',shotIds:['shot-2','shot-3'],closeups:[{shotId:'镜头 02',part:'手'},{shotId:'SHOT 03',part:'嘴唇'}]}]})
    if(messages.length>2){
      paths.push(JSON.parse(messages.at(-1).content).path)
      return reply({replacement:'手握口红，旋出膏体。'})
    }
    assert.match(messages[0].content,/含用户上传的商品.*interaction/u)
    assert.deepEqual(input.draft.map(a=>a.name),['口红','花丛'])
    return reply({shots:takes.map((_,i)=>({id:'SHOT 0'+(i+1),uses:[
      {...use('图1','prop'),interaction:i===1?undefined:'口红入画。'},use('asset-1','scene')]})),
      propSheets:[{assetId:refs[0].id,subject:'原图不需要重绘'}]})
  })
  const res=await stream('assets',{brief:'用图1的口红、图2的花丛拍广告',shots:takes,briefReferences:refs})
  assert.match(res.headers.get('content-type'),/ndjson/)
  const result=await readGenerationProgress(res,p=>progress.push(p),'assets')
  assert.equal(result.inventoryReviewed,true);assert.equal(result.brandMarkSource,'')
  assert.deepEqual(paths,[['shots',1,'uses',0,'interaction']])
  assert.deepEqual(progress.slice(0,-1),['正在从分镜提取角色、场景和道具…','正在逐镜核对资产数量、类别和出镜关系…'])
  assert.match(progress.at(-1),/自动修正 1/u)
  assert.doesNotMatch(progress.at(-1),/空字符串|请|interaction/u)
  const [lip,background]=result.assets
  assert.equal(lip.id,refs[0].id);assert.equal(lip.shotInteractions['shot-2'],'手握口红，旋出膏体。')
  assert.deepEqual(background.referenceIds,[refs[1].id]);assert.deepEqual(background.shotIds,takes.map(s=>s.id))
  assert.equal(result.assets.length,2)
})

test('a shot may repair a missing new asset together with its definition',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.ok(messages[0].content.startsWith(premiumImageDirection))
    const rows=[{id:'s1',uses:[use('new-court','scene')]}]
    if(++calls===1)return reply({shots:rows})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,[])
    return reply({additions:[scene],shots:rows})
  })
  const res=await stream('reviewAssets',{story:{category:highEndCategory},assets:[],shots:shots.slice(0,1)})
  const result=await readGenerationProgress(res,()=>{},'reviewAssets')
  assert.equal(result.assets[0].id,'new-court')
  assert.equal(calls,2)
})

test('multiple missing art direction fields are fixed in one section repair, including bare-list drafts',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    calls++
    if(input.draft){
      assert.ok(!input.recovery)
      assert.match(input.draft[0].style,/光影风格：窗边/)
      return reply({shots:[{id:'shot-1',uses:[use('asset-1','scene')]}]})
    }
    assert.deepEqual(Object.keys(input.assetFormats.scene.style),Object.keys(sceneStyle))
    if(calls===1)return reply([{...scene,description:'室内或室外：室内，观察尺度：中景。长宽高：长八米',style:'暖色摄影棚',shotIds:'镜头 01'}])
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['assets',0,'style'])
    assert.match(messages[0].content,/一次补全这些字段：美术基调.*远近关系/)
    return reply({replacement:sceneStyle})
  })
  const res=await request('assets',{shots:[shot('shot-1','球场的地板与看台。')]})
  assert.equal(res.status,200);assert.equal((await res.json()).assets[0].description,'室内或室外：室内；观察尺度：中景；长宽高：长八米')
  assert.equal(calls,3)
})

test('a persistently invalid lipstick scene is rebuilt from the original shots without discarding the uploaded photo or completed character',async t=>{
  const ref={id:'brief-ref-lip',number:1,kind:'product',name:'口红',description:'红膏金管。'}
  const takes=[shot('shot-1','花丛间的口红。'),shot('shot-2','模特拿起口红旋出膏体。'),shot('shot-3','模特用口红涂抹嘴唇。')]
  const set={...scene,name:'花丛',shotIds:takes.map(s=>s.id)}
  const background={id:'brief-ref-set',number:2,kind:'scene',name:'花丛',description:'黄花和枯木。'}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(++calls===1)return reply({assets:[{...actor,name:'模特',shotIds:['shot-2','shot-3']},{...set,referenceIds:['图1']}]})
    if(calls===2){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['assets',1,'referenceIds'])
      return reply({replacement:['图9']})
    }
    assert.equal(calls,3)
    assert.deepEqual(input.shots.map(s=>s.visual),takes.map(s=>s.visual))
    assert.deepEqual(input.draft.map(a=>a.name),['口红','模特'])
    assert.deepEqual(input.recovery.candidates.map(a=>a.name),['花丛'])
    return reply({additions:[{...set,id:'new-set',referenceIds:['图2']}],shots:takes.map((s,i)=>({id:s.id,
      uses:[use(ref.id,'prop'),use('new-set','scene'),...(i?[{...use(input.draft[1].id,'character'),parts:[i===1?'手':'嘴唇']}]:[])]}))})
  })
  const res=await stream('assets',{briefReferences:[ref,background],shots:takes})
  const {assets,inventoryReviewed}=await readGenerationProgress(res,()=>{},'assets')
  assert.equal(inventoryReviewed,true);assert.equal(calls,3)
  assert.deepEqual(assets.find(a=>a.type==='scene').referenceIds,[background.id])
  assert.equal(assets.find(a=>a.type==='prop').id,ref.id)
  assert.deepEqual(assets.find(a=>a.type==='character').closeups.map(p=>p.part),['手','嘴唇'])
})

test('unparseable drafts recover, a refusal stops generation, and a concrete type repair uses the bound asset',async t=>{
  let mode='recover',calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(mode==='refuse')return Response.json({choices:[{finish_reason:'content_filter'}]})
    if(!input.draft)return Response.json({choices:[{finish_reason:'stop',message:{content:'{"assets":['}}]})
    assert.deepEqual(input.draft,[])
    assert.match(input.recovery.issue,/JSON/)
    return reply({additions:[scene],shots:[{id:'s1',uses:[use(scene.id,mode==='recover'?'scene':'prop')]}]})
  })
  const run=async()=>readGenerationProgress(await stream('assets',{shots:shots.slice(0,1)}),()=>{},'assets')
  assert.equal((await run()).assets[0].type,'scene');assert.equal(calls,3)
  calls=0;mode='refuse'
  await assert.rejects(run(),err=>err.status===422&&/拒绝/.test(err.message))
  assert.equal(calls,1)
  calls=0;mode='invalid'
  const corrected=await run()
  assert.equal(corrected.inventoryReviewed,true)
  assert.deepEqual(corrected.assets.map(a=>[a.name,a.type,a.shotIds]),[['球场','scene',['s1']]])
  assert.equal(calls,3)
})

test('successfully fixing different prop interactions does not exhaust a shared repair count',async t=>{
  const items=Array.from({length:7},(_,i)=>({id:'prop-'+i,...prop,name:'样品'+i,shotIds:['s1']}))
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    if(++calls===1)return reply({shots:[{id:'s1',uses:items.map(item=>({assetId:item.id,type:'prop'}))}],
      propSheets:items.map(item=>({assetId:item.id,subject:item.name}))})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'uses',calls-2,'interaction'])
    return reply({replacement:'在台面上展示。'})
  })
  const res=await request('reviewAssets',{assets:items,shots:shots.slice(0,1)})
  assert.equal(res.status,200)
  for(const item of (await res.json()).assets)assert.equal(item.shotInteractions.s1,'在台面上展示。')
  assert.equal(calls,8)
})

test('stalled extraction, audit and prop view completion release the request on the per-call or overall deadline',async t=>{
  const timeout=AbortSignal.timeout.bind(AbortSignal)
  let selected=90000,stalledStage='draft'
  t.mock.method(AbortSignal,'timeout',ms=>timeout(ms===selected?20:ms))
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(!input.draft&&!input.missing&&stalledStage!=='draft')return reply({assets:[{...prop,name:'跑鞋',description:'正面：黑色',shotIds:['s1']}]})
    if(input.draft&&stalledStage==='views')return reply({additions:[],shots:[{id:'s1',uses:[use('asset-1','prop')]}],propSheets:[{assetId:'asset-1',subject:'跑鞋'}]})
    return new Promise((_resolve,reject)=>init.signal.addEventListener('abort',()=>reject(init.signal.reason),{once:true}))
  })
  const timer=setTimeout(()=>{},2000)
  try{
    for(const stage of ['draft','audit','views']){
      stalledStage=stage
      selected=stage==='audit'?inventoryTimeoutMs(1):90000
      const res=await stream('assets',{shots:shots.slice(0,1)}),updates=[]
      await assert.rejects(readGenerationProgress(res,p=>updates.push(p),'assets'),err=>err.status===504&&/资产清单等待超时/.test(err.message))
      assert.match(updates.at(-1),stage==='draft'?/提取/:stage==='audit'?/逐镜核对/:/视角/)
    }
  }finally{clearTimeout(timer)}
})

test('leaving inventory aborts the active call, and reviewed empty inventories can finish',async t=>{
  let upstream
  const mock=t.mock.method(globalThis,'fetch',async(_url,init)=>{
    upstream=init.signal
    return new Promise((_resolve,reject)=>upstream.addEventListener('abort',()=>reject(upstream.reason),{once:true}))
  })
  const reader=(await stream('assets',{shots:[shots[2]]})).body.getReader()
  await reader.read()
  await reader.cancel()
  assert.equal(upstream.aborted,true)
  mock.mock.mockImplementation(async(_url,init)=>reply(JSON.parse(JSON.parse(init.body).messages[1].content).draft?
    {shots:[{id:'s3',uses:[],emptyReason:'黑场字幕'}]}:{assets:[]}))
  const res=await stream('assets',{shots:[shots[2]]})
  assert.deepEqual(await readGenerationProgress(res,()=>{},'assets'),{assets:[],inventoryReviewed:true})
})

test('prop view labels in prose, lists and structured descriptions preserve the original material and each angle',()=>{
  const cases=[
    ['黑色羊皮；**正视图**：斜拉链\n- 侧面：腰侧收紧\n【俯视图】立领；仰视图：齐腰下摆',
      {views:{正面:'斜拉链',侧面:'腰侧收紧',顶部:'立领',底部:'齐腰下摆'},notes:['黑色羊皮']}],
    [['正面双排扣','侧面收腰',{view:'顶视图',text:'立领'},{底视图:'平直下摆'}],
      {views:{正面:'双排扣',侧面:'收腰',顶部:'立领',底部:'平直下摆'},notes:[]}],
    [{front:'glass',side:'bolts',top:'',bottom:'待补充'}, {views:{正面:'glass',侧面:'bolts'},notes:[]}],
    ['拉链从顶部延伸至底部。',{views:{},notes:['拉链从顶部延伸至底部。']}]
  ]
  for(const [raw,wanted] of cases){
    assert.deepEqual(readPropViews(raw),wanted)
    assert.deepEqual(readPropViews(formatPropViews(wanted)),wanted)
  }
})

test('flattened draft props and additions with complete views pass inventory without a repair call',async t=>{
  const description='正面：交叠前襟；侧面：收腰；顶部：立领；底部：短下摆'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(++calls===1)return reply({assets:[{...prop,name:'夹克',description,details:'金属扣',shotIds:['s1']}]})
    assert.equal(calls,2);assert.equal(input.draft[0].description,description)
    return reply({propSheets:[{assetId:'asset-1',subject:'夹克'},{assetId:'new-coat',subject:'黑色光面羊皮短款皮衣'}],additions:[{...prop,id:'new-coat',name:'黑色光面羊皮短款皮衣',description:description.replace('顶部','俯视图'),details:'独有特征：细纹'}],
      shots:[{id:'s1',uses:[use('asset-1','prop'),use('new-coat','prop')]}]})
  })
  const res=await request('assets',{shots:shots.slice(0,1)})
  assert.equal(res.status,200)
  assert.deepEqual((await res.json()).assets.map(a=>[a.description,a.details]),[[description,'独有特征：金属扣'],[description,'独有特征：细纹']])
  assert.equal(calls,2)
})

test('an existing custom prop fills only absent views; partial and plain-text replies never replace known angles',async t=>{
  const original='黑色羊皮；正视图：双排扣；侧视图：收腰'
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.draft)return reply({additions:[],shots:[{id:'s1',uses:[use('my-coat','prop')]}]})
    calls.push(input.missing)
    assert.equal(input.known.正面,'双排扣')
    if(calls.length===1)return reply({views:{正面:'错误覆盖',俯视图:'立领'}})
    assert.equal(input.known.顶部,'立领')
    assert.equal(calls.length,2)
    return Response.json({choices:[{finish_reason:'stop',message:{content:'弧形下摆，内衬紧贴边缘。'}}]})
  })
  const res=await request('reviewAssets',{shots:shots.slice(0,1),assets:[{...prop,id:'my-coat',name:'夹克',description:original,custom:true,hasImage:true,shotIds:['s1']}]})
  assert.equal(res.status,200)
  const [coat]=(await res.json()).assets
  assert.deepEqual(calls,[['顶部','底部'],['底部']])
  assert.equal(coat.description,'黑色羊皮；正面：双排扣；侧面：收腰；顶部：立领；底部：弧形下摆，内衬紧贴边缘。')
  assert.ok(coat.custom&&coat.hasImage)
})

test('a legacy prop reviewer can sign off optical details without another content check',async t=>{
  const lens={...prop,id:'lens',name:'双镜片物镜',shotIds:['s1']}
  const description={正面:'圆形物镜',侧面:'双镜片间距很小',顶部:'金属镜筒',底部:'环形卡口'}
  const details='仅在第一镜片外缘刻有细线，第二镜片边缘透明。'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.equal(++calls,1)
    assert.match(messages[0].content,/亲自/)
    return reply({propSheets:[{assetId:lens.id,subject:lens.name,correction:{description,details,style:'光学器材棚拍。'}}],
      shots:[{id:'s1',uses:[{assetId:lens.id,interaction:''}]}]})
  })
  const res=await request('reviewAssets',{propSheetsOnly:true,shots:[shot('s1','近看双镜片物镜。')],assets:[lens]})
  assert.equal(res.status,200)
  const {assets}=await res.json()
  assert.equal(assets[0].details,details)
  assert.deepEqual(assets[0].shotIds,['s1'])
  assert.equal(calls,1)
})

test('review preserves a replacement photo caption without inventing other views',async t=>{
  const description='米色细肩带长裙，裙身有斜褶，下摆不对称。'
  const asset={...prop,id:'dress',name:'吊带长裙',description,custom:true,descriptionSource:'photo',hasImage:true,shotIds:['s1']}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    assert.ok(input.draft);assert.equal(input.missing,undefined)
    return reply({additions:[],shots:[{id:'s1',uses:[use('dress','prop')]}]})
  })
  const res=await request('reviewAssets',{shots:shots.slice(0,1),assets:[asset]})
  assert.equal(res.status,200);assert.equal((await res.json()).assets[0].description,description)
})

test('legacy redraw isolates a fine line and sends the suspension setup to its reveal shot only',async t=>{
  const line={id:'line',type:'prop',name:'透明悬吊细线',description:'正面：从瓶盖中心连至粗木枝；侧面：细而挺直；顶部：接木枝上沿；底部：与瓶盖中心对齐',
    details:'第三镜拉远揭示，不改变瓶身自转轴线',style:'细线融入米金雾气',shotIds:['s3'],url:'old-bottle-sheet'}
  const takes=[{...shot('s2','暖光移动。'),edit:{move:'横移',detail:''}},{...shot('s3','镜头拉远揭示悬吊结构。'),camera:'拉远',edit:{move:'拉远',detail:''}}]
  const cue='上端系于粗木枝，下端接在金色香水瓶的瓶盖中心，逆光时可见。'
  const correction={description:{正面:'极细透明单丝',侧面:'细而挺直',顶部:'圆形自由端截面',底部:'平整的透明切口'},details:'侧光勾出银白亮边',style:'白底棚拍，清晰边缘'}
  let phase='legacy',rounds=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages,input=JSON.parse(user.content)
    if(phase==='video'){
      assert.match(system.content,/shotInteractions/)
      return reply({shots:[{id:'s3',subjects:[{name:line.name,type:'prop',assetId:'line',direction:'取细线接触点。'}],
        patches:[],coverage:{scale:'特写',angle:'侧面',height:'平视',focus:'银亮边缘显现。',...framePair('line','接触点')}}]})
    }
    assert.match(system.content,/只画当前这件道具本体/)
    if(phase==='extract'&&!input.draft)return reply({assets:[{...prop,name:line.name,description:line.description,details:line.details,style:line.style,shotIds:['s3']}]})
    const id=input.draft[0].id
    const sheets=[{assetId:id,subject:line.name,correction}]
    if(phase==='legacy'){
      assert.deepEqual(input.shots.map(s=>s.id),['s3'])
      assert.equal(++rounds,1)
      return reply({propSheets:sheets,shots:[{id:'s3',uses:[{assetId:id,interaction:cue}]}]})
    }
    return reply({additions:[],propSheets:sheets,shots:[{id:'s2',uses:[],emptyReason:'仅光影'},{id:'s3',uses:[{assetId:id,type:'prop',interaction:cue}]}]})
  })
  const res=await request('reviewAssets',{propSheetsOnly:true,assets:[line],shots:takes})
  assert.equal(res.status,200)
  const [reviewed]=(await res.json()).assets
  assert.deepEqual(reviewed.shotInteractions,{s3:cue})
  let sent
  await submitAssetImage({...line,...reviewed},{redraw:true,save:async()=>{},call:async(_action,input,id)=>{sent=input;return {taskId:id,status:'submitted'}}})
  assert.match(sent.prompt,/极细透明单丝/);assert.match(sent.prompt,/只画当前这件道具本体/)
  assert.doesNotMatch(sent.prompt,/木枝|瓶盖|瓶身|香水|米金雾气|第三镜/)
  assert.equal(sent.references,undefined)
  phase='extract'
  const created=await request('assets',{shots:takes})
  assert.equal(created.status,200)
  const [fresh]=(await created.json()).assets
  assert.equal(fresh.description,reviewed.description);assert.deepEqual(fresh.shotInteractions,{s3:cue})
  phase='video'
  const project={shots:takes,assets:[{...reviewed,url:'new-sheet'}]}
  assert.doesNotMatch(defaultVideoPrompt(project,takes[0]),/本镜道具交互|瓶盖/)
  const result=await request('reviewPrompts',{...reviewInput(project),shotId:'s3'})
  assert.equal(result.status,200)
  applyReviews(project,(await result.json()).reviews,'s3')
  assert.ok(videoPrompt(project,takes[1]).includes(cue))
})

test('asset generation audits every take before returning the corrected catalog',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    for(const label of Object.keys(sceneStyle))assert.ok(messages[0].content.includes(label))
    assert.match(messages[0].content,/TVC 场景美术与摄影/)
    assert.match(messages[0].content,/“中部留空供香水瓶放置”.{0,4}“中部留空”/)
    assert.match(messages[0].content,/品牌依据仅限第一步/)
    assert.equal(input.brandMarkSource,'')
    assert.deepEqual(input.shots.map(s=>s.visual),shots.map(s=>s.visual))
    if(++calls===1)return reply({assets:['跑鞋','运动鞋','球场','空水瓶'].map(name=>({...prop,name,shotIds:['s1']}))})
    assert.equal(input.draft.length,4)
    assert.match(messages[0].content,/逐|每一镜/)
    const reviewed=structuredClone(audit)
    reviewed.additions[0].details.前景='球场中央留空供广告商品放置，左侧标线清晰。'
    return reply(reviewed)
  })
  const result=await request('assets',{shots})
  assert.equal(result.status,200)
  const body=await result.json()
  assert.equal(calls,2)
  assert.equal(body.inventoryReviewed,true)
  assert.match(body.assets.find(a=>a.type==='scene').details,/球场中央留空，左侧标线清晰/)
  assert.doesNotMatch(body.assets.find(a=>a.type==='scene').details,/广告商品/)
  assert.ok(body.assets.find(asset=>asset.type==='scene').style.includes('远近关系：'+sceneStyle.远近关系))
  assert.deepEqual(body.assets.map(a=>[a.name,a.type,a.shotIds]),[
    ['跑鞋','prop',['s1','s2']],['球场','scene',['s1']],['运动员','character',['s1','s2']]
  ])
})

test('both an extracted scene and an existing scene are empty plates while the actor stays bound to the original shot',async t=>{
  const take=shot('s1','运动员在沙丘斜面停步，面部清晰。')
  const sceneAsset={...scene,name:'女孩与沙丘斜面',shotIds:['s1'],
    details:{...scene.details,前景:'沙面有波纹，裙摆拂过沙脊。'},
    style:{...sceneStyle,远近关系:'前景为沙脊波纹，中景为女孩与沙丘斜面，远景为层叠沙丘。'}}
  const actorAsset={...actor,shotIds:['s1']}
  const input={shots:[take],brandMarkSource:''}
  let seenAudits=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const data=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(!data.draft)return reply({assets:[sceneAsset,actorAsset]})
    seenAudits++
    assert.equal(data.shots[0].visual,take.visual)
    const set=data.draft.find(a=>a.type==='scene'),role=data.draft.find(a=>a.type==='character')
    assert.doesNotMatch(JSON.stringify(set),/女孩|裙摆/)
    return reply({shots:[{id:'s1',uses:[use(set.id,'scene'),use(role.id,'character')]}],
      sceneCorrections:[{assetId:set.id,field:'name',text:'沙丘斜面'}]})
  })
  const run=async(action,data)=>{
    const response=await request(action,data)
    assert.equal(response.status,200)
    const {assets}=await response.json(),set=assets.find(a=>a.type==='scene')
    assert.equal(set.name,'沙丘斜面')
    assert.match(set.style,/沙丘斜面/);assert.match(set.style,/层叠沙丘/)
    assert.doesNotMatch(JSON.stringify(set),/女孩|裙摆/)
    assert.deepEqual(assets.find(a=>a.type==='character').shotIds,['s1'])
    return assets
  }
  const assets=await run('assets',input)
  const existing=assets.find(a=>a.type==='scene')
  existing.name='女孩与沙丘斜面'
  existing.style+='\n对比度：裙摆透光，夕阳照亮沙丘。'
  await run('reviewAssets',{...input,assets})
  assert.equal(seenAudits,2)
})

test('scene refinement isolates old client shot context and returns the eight environment-only art settings',async t=>{
  const stale='中景为女孩与沙丘斜面'
  const take={...shot('s1','女孩站在沙丘边，沙面留有波纹。'),beats:[{visual:'林莎举起手'}],lighting:'阳光照亮沙脊，女孩的裙摆透光。'}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const data=JSON.parse(JSON.parse(init.body).messages[1].content)
    assert.doesNotMatch(JSON.stringify(data),/女孩|林莎|裙摆|旧衣装参考|服装照片/)
    assert.equal(data.brandMarkSource,'木牌上写 MORI')
    assert.deepEqual(data.references.map(r=>r.kind),['scene'])
    calls++
    return reply({style:{...sceneStyle,疏密对比:'细节集中在裙摆织纹与沙粒漏下的网孔处，沙丘大面积留白。',远近关系:'前景为沙脊波纹细沙，'+stale+'，远景为层叠沙丘。'}})
  })
  const result=await request('refineSceneStyle',{brief:'女孩穿着长裙。木牌上写 MORI',brandMarkSource:'木牌上写 MORI',
    scene:{name:'沙丘',description:'沙面布满波纹。',style:stale},shots:[take],
    briefReferences:[{id:'brief-ref-role',number:1,kind:'character',name:'林莎',description:'旧衣装参考'},{id:'brief-ref-set',number:2,kind:'scene',name:'沙丘',description:'沙脊呈金色。'}],
    product:{name:'裙子',description:'服装照片'},excludedCharacters:['林莎']})
  assert.equal(result.status,200);assert.equal(calls,1)
  const {style}=await result.json()
  assert.doesNotMatch(style,/女孩|裙摆/);assert.match(style,/中景为沙丘斜面/)
  assert.equal(style.split('\n').length,8)
})

test('existing scene style is refined as editable text; missing art direction is repaired before returning',async t=>{
  const existing={name:'球场',description:'室内木地板球馆',details:'远处看台',style:'保留蓝色边线'}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const input=JSON.parse(messages[1].content)
    assert.deepEqual(input.scene,{...existing,type:'scene'})
    assert.deepEqual(input.shots.map(s=>s.id),shots.map(s=>s.id))
    assert.ok(input.shots.every(s=>s.lighting==='日光'&&s.voiceover===undefined&&s.camera===undefined))
    assert.doesNotMatch(messages[0].content,/负向：|胶片颗粒/)
    if(++calls===1)return reply({style:{...sceneStyle,明度:''}})
    assert.match(messages[0].content,/上次输出未通过结构校验.*明度/)
    return reply({style:sceneStyle})
  })
  const result=await request('refineSceneStyle',{scene:existing,shots})
  assert.equal(result.status,200);assert.equal(calls,2)
  assert.deepEqual((await result.json()).style.split('\n'),Object.entries(sceneStyle).map(([key,text])=>key+'：'+text))
})

test('scene refinement moves a portrait focus onto a lit feature of the empty set',async t=>{
  let calls=0
  const art={...sceneStyle,美术基调:'冷灰墙面衬托中景梳妆台，留出右侧空白。',光影风格:'左窗冷光勾出镜框，台灯暖光掠过木纹。',对比度:'窗帘压暗，最强局部对比在镜框与木台接缝。'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.match(messages[0].content,/TVC 场景美术与摄影/)
    calls++
    return reply({style:{...art,远近关系:'前景梳妆台虚化，中景人物清晰，背景墙面渐暗。'}})
  })
  const result=await request('refineSceneStyle',{scene:{name:'卧室梳妆台',description:'室内窗边的木质梳妆台'},shots:[]})
  assert.equal(result.status,200);assert.equal(calls,1)
  const {style}=await result.json()
  assert.match(style,/左窗冷光勾出镜框/);assert.doesNotMatch(style,/中景人物清晰/)
})

test('scene style refinement replaces a catalog prop used as the lighting focus',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.doesNotMatch(messages[1].content,/卡其色风衣/)
    if(++calls===1)return reply({style:{...sceneStyle,光影风格:'侧光在风衣上留下暖色高光。'}})
    assert.match(messages[0].content,/涉及独立道具/)
    return reply({style:sceneStyle})
  })
  const result=await request('refineSceneStyle',{scene:{name:'球场',description:'室内木地板球馆'},shots,excludedProps:['卡其色风衣']})
  assert.equal(result.status,200);assert.equal(calls,2)
  assert.match((await result.json()).style,/窗边宽幅侧光沿地板掠过/)
})

test('inventory repairs repeated coverage errors and validates the complete inventory before release',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    if(++calls===2)assert.match(JSON.parse(init.body).messages[0].content,/上次输出未通过结构校验/)
    if(calls===4)return reply({replacement:{id:'s2',uses:[use('asset-1','prop')]}})
    return reply({additions:[],propSheets:[{assetId:'asset-1',subject:'跑鞋'}],shots:[{id:'s1',uses:[],emptyReason:'字幕'},{id:'s1',uses:[],emptyReason:'字幕'},{id:'s3',uses:[],emptyReason:'字幕'}]})
  })
  const result=await request('reviewAssets',{shots,assets:[{id:'asset-1',name:'跑鞋',...prop,shotIds:['s1']}]})
  assert.equal(result.status,200)
  assert.equal(calls,4)
  assert.equal((await result.json()).inventoryReviewed,true)
})

test('pure typography can pass both inventory and video prompt reviews without invented assets',async t=>{
  const titles=[shots[2]]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.targets)return reply({shots:[{id:'s3',subjects:[],patches:[],emptyReason:'仅有黑场字幕'}]})
    if(input.draft)return reply({additions:[],shots:[{id:'s3',uses:[],emptyReason:'仅有黑场字幕'}]})
    return reply({assets:[]})
  })
  const assets=await request('assets',{shots:titles})
  assert.deepEqual(await assets.json(),{assets:[],inventoryReviewed:true})
  const result=await request('reviewPrompts',{shots:titles,assets:[]})
  assert.equal(result.status,200)
  assert.deepEqual((await result.json()).reviews[0].assetIds,[])
})
