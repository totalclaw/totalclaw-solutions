import test from 'node:test'
import assert from 'node:assert/strict'
import {generateAssets,generateShots,generateShotDirections,reviewAssets} from '../services/writer.mjs'
import {isIncidentalWearable,wornItemCues,needsFeaturedItemReview,resolveFeaturedItems} from '../public/character-looks.mjs'
import {submitAssetImage} from '../public/asset-images.mjs'
import {garmentPart,wardrobeTargets} from '../public/wardrobe.mjs'
import {visibleWornProducts,shotBrandContext} from '../public/shot-brand.mjs'

const take=(id,visual)=>({id,title:id,visual,framing:'跟随实际画面',lighting:'日光',sound:'环境声',voiceover:'无对白',camera:'固定',duration:5})
const role=(id,name,shotIds)=>({id,type:'character',name,shotIds,description:'已保存的人物设定',details:'已保存的穿搭设定',style:'广告摄影'})
const prop=(id,name,shotIds)=>({id,type:'prop',name,shotIds,description:{正面:'正面材质',侧面:'侧面边缘',顶部:'顶部纹理',底部:'底部轮廓'},details:{独有特征:'特征'},style:'产品棚拍'})
const use=(assetId,type,extra)=>({assetId,type,...(type==='prop'?{interaction:'参与本镜动作。'}:{}),...extra})
const sheet=a=>({assetId:a.id,subject:a.name})
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})

test('multiple photo angles with one product name retain the verified binding across re-review',()=>{
  const name='星云耳机'
  const context={brief:name,sources:[name],themes:[name],products:[{name},{name}]}
  const [front,back]=['front','back'].map((id,index)=>({id:'brief-ref-'+id,type:'prop',custom:true,name:name+'（图'+(index+1)+'）',shotIds:['s']}))
  const alias={id:'new-copy',type:'prop',name,shotIds:['s']}
  const bind=id=>[{source:name,assetId:id}]
  assert.equal(resolveFeaturedItems(context,[front,back,alias],bind(back.id)).mapped?.get(name)?.id,back.id)
  back.featuredSources=[name]
  assert.equal(resolveFeaturedItems(context,[front,back,alias]).mapped?.get(name)?.id,back.id)
  assert.ok(resolveFeaturedItems(context,[front,back,alias],bind(alias.id)).issue)
})

test('a photographed SKU keeps its type through extraction, review, wardrobe and chest lettering, until a replacement',async t=>{
  const name='星河 S2',id='brief-ref-jacket',mark='左胸白色「NOVA」字标'
  const photo={name,id,number:1,kind:'product',recognizedName:'黑色羽绒服',description:mark}
  const project={brief:'给星河 S2拍广告',featuredSources:[name],briefReferences:[photo],shots:[take('s1','衣身正面左胸清晰入画。')]}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.fieldsByType&&!input.draft)return reply({assets:[]})
    return reply({featuredBindings:[{source:name,assetId:id}],shots:[{id:'s1',uses:[use(id,'prop')]}]})
  })
  const opts={...project,apiKey:'test'}
  const extracted=await generateAssets(opts)
  const {assets}=await reviewAssets({...opts,assets:extracted.assets})
  const [item]=assets
  assert.deepEqual([item.id,item.name,item.wearableCategory,garmentPart(item)],[id,name,'羽绒服','上装'])
  const actor={...role('actor','模特',['s1']),look:{wearableIds:[id]}}
  const shot={review:{coverage:{opening:{assetId:actor.id,view:'正面',part:'左胸',crop:'主体局部'}}}}
  assert.equal(wardrobeTargets(actor,[actor,item],{part:'上装'}).selected,id)
  assert.ok(visibleWornProducts(shot,[actor],[actor,item]).has(item))
  const record=shotBrandContext({...opts,assets:[actor,item]},shot,[actor],true).productMarks[0]
  assert.deepEqual([record.name,record.kind,record.observed],[name,'羽绒服',[mark]])
  const replacement={...item,descriptionSource:'photo',name:'星河 R3',description:'平滑的银色圆面。',url:'replacement.jpg'}
  assert.equal(garmentPart(replacement),'')
  assert.equal(wardrobeTargets({...actor,look:{wearableIds:[]}},[replacement],{part:'上装'}).selected,'new')
  assert.deepEqual(shotBrandContext({...opts,assets:[actor,replacement]},shot,[actor],true).productMarks,[])
})

test('a text-only hero keeps its user name through inventory and prop drawing even when the auditor uses a visual alias',async t=>{
  const name='云翼 S3 耳机',alias='银色入耳式耳塞'
  const project={brief:'为云翼 S3 耳机拍广告。',featuredSources:[name],shots:[take('s1','一对耳塞在台面上转动。')]}
  const candidate=prop('asset-1',alias,['s1'])
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.fieldsByType&&!input.draft)return reply({assets:[candidate]})
    assert.ok(input.draft)
    return reply({featuredBindings:[{source:name,assetId:candidate.id}],propSheets:[sheet(candidate)],
      shots:[{id:'s1',uses:[use(candidate.id,'prop')]}]})
  })
  const {assets}=await generateAssets({...project,apiKey:'test'})
  const [product]=assets
  assert.equal(product.name,name)
  assert.equal(product.propSubject,name)
  assert.deepEqual(product.featuredSources,[name])
  product.propSubject=alias  // A later sheet audit can specify the physical subject in other words.
  await submitAssetImage(product,{project,assets,save:async()=>{},call:async(_action,input,id)=>{
    assert.equal(input.title,name)
    assert.ok(input.prompt.includes('唯一绘制对象：'+name))
    assert.ok(!input.prompt.includes(alias))
    return {taskId:id,status:'submitted'}
  }})
})

test('anonymous shoe try-on passes both storyboard stages without invented wardrobe identities',async t=>{
  const visual='只见一只脚从鞋口滑入跑鞋，随后脚跟贴合鞋后帮。'
  const shot={...take('shot-1',visual),title:'鞋口接触',stillPrompt:'运动鞋商业摄影。鞋口微距，画内只有脚后跟和绒面包边，柔光落在细密织纹上。',framing:'鞋口微距特写',direction:{impact:'突出鞋口。',performance:'脚趾轻伸。',contrast:'侧光勾出鞋帮。',composition:'画框只含鞋口与脚踝。',cut:'脚跟贴合时切出。',detail:'织纹清晰。',flow:'鞋面轻微回弹。'},
    beats:[{visual,blocking:'脚尖对准鞋口。',avoid:'避免穿模。',constraint:'鞋底贴地。',camera:'固定',sound:'轻响',intent:'展示包裹感。'}]}
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return reply({shots:[shot]})})
  const options={apiKey:'test',brief:'跑鞋广告，只拍脚部',platform:'测试',ratio:'16:9',duration:5,story:{title:'贴合',script:visual}}
  const {shots}=await generateShots(options)
  assert.equal(shots[0].wardrobeChanges,undefined)
  const {directions}=await generateShotDirections({...options,shots})
  assert.equal(directions[0].wardrobeChanges,undefined)
  assert.equal(calls,3)
})

test('a visible dress model keeps the dress as a separate product while invented costume accessories stay in her look',async t=>{
  const brief='主推连衣裙，模特穿裙出场。'
  const shots=[take('s1','阿宁穿着蓝色连衣裙，背着书包，戴着腕表，全身入画。阿宁把腕表递给朋友。'),take('s2','阿宁的手指捏起裙摆，指尖与布料同框。')]
  const actor=role('woman','阿宁',shots.map(s=>s.id)),dress=prop('dress','蓝色长裙',['s1','s2'])
  const bag=prop('bag','书包',['s1']),watch=prop('watch','腕表',['s1'])
  const fingers=prop('fingers','阿宁的手指',['s2'])
  let received
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const payload=JSON.parse(JSON.parse(init.body).messages[1].content)
    received=payload.featuredItems
    return reply({additions:[],looks:[{characterId:'woman',identity:'阿宁',state:'蓝色长裙',order:1,wearableIds:['dress','bag','watch']}],
      propSheets:[dress,bag,watch,fingers].map(sheet),shots:[
        {id:'s1',uses:[use('woman','character'),use('dress','prop',{wearerId:'woman'}),use('bag','prop'),use('watch','prop')]},
        {id:'s2',uses:[use('dress','prop'),use('fingers','prop')]}]})
  })
  const {assets}=await reviewAssets({brief,shots,assets:[actor,dress,bag,watch,fingers],apiKey:'test'})
  assert.equal(received?.brief,brief.normalize('NFKC'))
  assert.deepEqual(assets.map(a=>a.id),['woman','dress'])
  assert.deepEqual(assets[0].look.wearableIds,['dress']);assert.deepEqual(assets[0].shotIds,['s1','s2'])
  assert.deepEqual(assets[0].closeups,[{shotId:'s2',part:'手指'}])
  assert.deepEqual(assets[1].shotIds,['s1','s2'])
})

test('adjusting the same jacket keeps one character look and the featured product even with a stale draft change',async t=>{
  const shot={...take('s2','阿宁一直穿着同一件黑色羽绒服，她正面站定，拉高拉链，抚平袖口。'),
    wardrobeChanges:[{identity:'阿宁',before:'白色内搭',after:'黑色羽绒服'}]}
  const actor=role('actor','阿宁',['s2']),coat=prop('coat','黑色羽绒服',['s2'])
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    assert.equal(input.shots[0].wardrobeChanges,undefined)
    return reply({looks:[{characterId:'actor',identity:'阿宁',state:'黑色羽绒服',order:1,wearableIds:['coat']}],
      propSheets:[sheet(coat)],shots:[{id:'s2',uses:[use('actor','character'),use('coat','prop',{wearerId:'actor'})]}]})
  })
  const {assets}=await reviewAssets({brief:'黑色羽绒服广告',shots:[shot],assets:[actor,coat],apiKey:'test'})
  assert.deepEqual(assets.map(a=>a.id),['actor','coat'])
  assert.deepEqual(assets[0].look.wearableIds,['coat'])
  assert.equal(calls,1)
})

test('an audit that omitted the advertised accessory repairs its inventory even when the shot calls it only the product',async t=>{
  const brief='主推腕表，不露脸。'
  const shots=[take('s1','只有手腕与商品同框，拇指按下按钮。')]
  const product=prop('new-watch','银色手表',['s1'])
  let audits=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(!input.draft)return reply({assets:[{type:'prop',name:'右手',shotIds:['s1']}]})
    if(++audits===1)return reply({additions:[],shots:[{id:'s1',uses:[],emptyReason:'无角色图'}]})
    assert.match(messages[0].content,/第一步指定的主题商品/)
    return reply({additions:[product],propSheets:[sheet(product)],shots:[{id:'s1',uses:[use(product.id,'prop')]}]})
  })
  const {assets}=await generateAssets({brief,shots,apiKey:'test'})
  assert.deepEqual(assets.map(a=>a.name),['银色手表'])
  assert.equal(audits,2)
})

test('a visible backpack wearer and a different anonymous hand are accounted for separately',async t=>{
  const brief='书包广告。'
  const shots=[take('s1','小乐背着蓝色书包，全身入镜，她的脸清晰可见。'),take('s2','陌生人的右手从画外递过书包，只露指尖。')]
  const actor=role('actor','小乐',['s1']),bag=prop('bag','蓝色双肩包',['s1','s2'])
  const hand=role('hand','陌生人的右手',['s2'])
  t.mock.method(globalThis,'fetch',async()=>reply({looks:[{characterId:'actor',identity:'小乐',state:'校服',order:1,wearableIds:['bag']}],propSheets:[sheet(bag)],
    shots:[{id:'s1',uses:[use('actor','character'),use('bag','prop')]},{id:'s2',uses:[use('hand','character'),use('bag','prop')]}]}))
  const {assets}=await reviewAssets({brief,shots,assets:[actor,hand,bag],apiKey:'test'})
  assert.deepEqual(assets.map(a=>[a.name,a.shotIds]),[['小乐',['s1']],['蓝色双肩包',['s1','s2']]])
})

test('only a change or exchange requested in the creative brief can promote an incidental wearable',()=>{
  const shot={...take('s1','她摘下腕表递给朋友，随后换掉跑鞋。'),wardrobeChanges:[{identity:'她',before:'银色腕表',after:'皮革手表'},{identity:'她',before:'白色跑鞋',after:'黑色跑鞋'}]}
  const watch=prop('watch','腕表',['s1']),shoe=prop('shoe','跑鞋',['s1'])
  assert.equal(isIncidentalWearable(watch,{brief:'连衣裙广告。'},[shot]),true)
  assert.equal(isIncidentalWearable(watch,{brief:'连衣裙广告，女主换鞋。'},[shot]),true)
  assert.equal(isIncidentalWearable(shoe,{brief:'连衣裙广告，女主换鞋。'},[shot]),false)
  assert.equal(isIncidentalWearable(watch,{brief:'连衣裙广告，女主把腕表递给朋友。'},[shot]),false)
  assert.deepEqual(wornItemCues(take('s1','小乐背书包上学。'),{brief:'书包广告。'}).map(c=>c.kind),['背包'])
})

test('assets visible only after a hard cut are audited and bound to the same card',async t=>{
  const cuts=[
    {duration:2,storyShotIds:[4],framing:'手部特写',visual:'一只手伸向门把手。',camera:'固定'},
    {duration:3,storyShotIds:[5],framing:'全景',visual:'小乐背着蓝色书包走出门，全身入画，脸清晰可见。',camera:'拉远'}
  ]
  const shot={...take('s1','从开门到出发。'),cuts}
  const actor=role('actor','小乐',['s1']),bag=prop('bag','蓝色双肩包',['s1'])
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.deepEqual(JSON.parse(messages[1].content).shots[0].cuts,cuts)
    assert.match(messages[0].content,/核对每个子镜/)
    return reply({looks:[{characterId:'actor',identity:'小乐',state:'校服',order:1,wearableIds:['bag']}],
      propSheets:[sheet(bag)],shots:[{id:'s1',uses:[use('actor','character'),use('bag','prop',{wearerId:'actor'})]}]})
  })
  const {assets}=await reviewAssets({brief:'书包广告。',shots:[shot],assets:[actor,bag],apiKey:'test'})
  assert.deepEqual(assets.map(a=>[a.id,a.shotIds]),[['actor',['s1']],['bag',['s1']]])
})

test('an out-of-vocabulary product in the original brief is repaired, bound by its alias and retained on reload',async t=>{
  const opts={brief:'主推袖扣。',featuredSources:['袖扣'],shots:[take('s1','袖口的那件单品在光下缓缓转动。')]}
  const product=prop('new-cufflink','珐琅袖钉',['s1'])
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    calls++
    if(calls===1)return reply({shots:[{id:'s1',uses:[],emptyReason:'仅静物特写。'}]})
    return reply({additions:[product],featuredBindings:[{source:'袖扣',assetId:product.id}],propSheets:[sheet(product)],shots:[{id:'s1',uses:[use(product.id,'prop')]}]})
  })
  const {assets}=await reviewAssets({...opts,assets:[],apiKey:'test'})
  assert.equal(calls,2)
  assert.deepEqual(assets.map(a=>a.featuredSources),[['袖扣']])
  assert.equal(needsFeaturedItemReview({...opts,assets}),false)
  assert.equal(needsFeaturedItemReview({...opts,assets:[]}),true)
})

test('different individually requested watches require separate used assets even when the model gives both the same binding',async t=>{
  const opts={brief:'主推银色腕表和黑色腕表。',featuredSources:['银色腕表','黑色腕表'],shots:[take('s1','两件商品并排摆好。')]}
  const silver=prop('silver','银色腕表',['s1']),black=prop('new-black','黑色腕表',['s1'])
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    const products=++calls===1?[silver]:[silver,black]
    return reply({additions:products.slice(1),featuredBindings:opts.featuredSources.map((source,i)=>({source,assetId:(products[i]||silver).id})),
      propSheets:products.map(sheet),shots:[{id:'s1',uses:products.map(a=>use(a.id,'prop'))}]})
  })
  assert.equal(needsFeaturedItemReview({...opts,assets:[silver]}),true)
  const {assets}=await reviewAssets({...opts,assets:[silver],apiKey:'test'})
  assert.equal(calls,2)
  assert.deepEqual(assets.map(a=>a.featuredSources),[['银色腕表'],['黑色腕表']])
  assert.equal(needsFeaturedItemReview({...opts,assets}),false)
})

test('a brief name and its uploaded original photo can refer to the same product',async t=>{
  const opts={brief:'主推袖扣，图1是这款产品。',featuredSources:['袖扣'],shots:[take('s1','商品在台面上轻轻转动。')],product:{name:'银色袖钉',description:'银色金属原图'}}
  const item={...prop('brief-product','银色袖钉',['s1']),custom:true}
  t.mock.method(globalThis,'fetch',async()=>reply({featuredBindings:[{source:'袖扣',assetId:item.id},{source:'银色袖钉',assetId:item.id}],shots:[{id:'s1',uses:[use(item.id,'prop')]}]}))
  const {assets}=await reviewAssets({...opts,assets:[item],apiKey:'test'})
  assert.deepEqual(assets.map(a=>[a.id,a.featuredSources]),[[item.id,['袖扣','银色袖钉']]])
  assert.equal(needsFeaturedItemReview({...opts,assets}),false)
})
