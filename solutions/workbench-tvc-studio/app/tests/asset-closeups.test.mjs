import test from 'node:test'
import assert from 'node:assert/strict'
import {generateAssets,reviewAssets,reviewPrompts} from '../services/writer.mjs'
import {applyReviews,reviewInput,videoPrompt,videoReferences} from '../public/video-prompts.mjs'
import {removeSavedBodyInserts,videoOnlyBodyAssets} from '../public/body-inserts.mjs'
import {needsFeaturedItemReview} from '../public/character-looks.mjs'
import {framePair} from './fixtures/cut-frames.mjs'

const shots=['姐姐走到桌前。','手腕转动，表盘入画。','两人对视，镜头切至妹妹的眼睛。'].map((visual,i)=>({
  id:'s'+(i+1),title:'镜头'+(i+1),visual,framing:'特写',lighting:'日光',camera:'固定',sound:'环境声',voiceover:'无',duration:5,
}))
const fields=names=>Object.fromEntries(names.split(' ').map(name=>[name,'设定']))
const role=(name,shotIds,closeups=[])=>({type:'character',name,shotIds,closeups,style:'写实',
  description:fields('年龄 身高 体型 发型 发色 脸型 瞳色 皮肤'),details:fields('上装 下装 鞋子 帽子 配饰')})
const watch={type:'prop',name:'手表',shotIds:['s2'],style:'写实',description:fields('正面 侧面 顶部 底部'),details:fields('独有特征')}
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})

test('anonymous product-demo inserts are filmed with the product, including old inventories and erroneous audit additions',async t=>{
  const shot={...shots[0],visual:'一只右手从画外伸入，握住口红并旋出膏体。'}
  const lip={...watch,id:'lip',name:'口红',url:'photo',custom:true,shotIds:[shot.id]}
  const hand={...role('持口红的手 · 右手',[shot.id]),id:'hand',look:{identity:'持口红的手',state:'右手',order:1,wearableIds:[]}}
  const project={assets:[lip,hand],queuedLookImages:['hand'],shots:[{...shot,review:{assetIds:['hand','lip']},sample:{state:'submitted',id:'existing'}}]}
  assert.equal(removeSavedBodyInserts(project),true)
  assert.equal(removeSavedBodyInserts(project),false)
  assert.deepEqual(project.assets,[lip]);assert.deepEqual(project.queuedLookImages,[])
  assert.equal(project.shots[0].review,undefined);assert.equal(project.shots[0].sample.id,'existing')
  let phase='inventory'
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(phase==='inventory')return reply({additions:[{id:'new-hand',type:'prop',name:'手部特写'}],looks:[{...hand.look,characterId:'hand'}],
      propSheets:[{assetId:'new-hand',subject:'手部'}],shots:[{id:shot.id,uses:[
        {type:'character',assetId:'hand'},{type:'prop',assetId:'new-hand'},{type:'prop',assetId:'lip',interaction:'右手旋动管身。'}]}]})
    assert.deepEqual(input.catalog.map(a=>a.id),['lip'])
    return reply({shots:[{id:shot.id,subjects:[{type:'character',name:'右手',assetId:null,direction:'右手握住口红。'},
      {type:'prop',name:'口红',assetId:'lip',direction:'右手旋出膏体。'}],patches:[]}]})
  })
  const inventory=await reviewAssets({shots:[shot],assets:[lip,hand],apiKey:'test'})
  assert.deepEqual(inventory.assets.map(a=>a.name),['口红'])
  assert.equal(inventory.assets[0].shotInteractions[shot.id],'右手旋动管身。')
  phase='video'
  const {reviews}=await reviewPrompts({...reviewInput(project),apiKey:'test'})
  applyReviews(project,reviews)
  const prompt=videoPrompt(project,project.shots[0])
  assert.deepEqual(reviews[0].assetIds,['lip'])
  assert.match(prompt,/右手旋出膏体/);assert.match(prompt,/随视频动作直接生成/)
  assert.doesNotMatch(prompt,/Mixed 2|持口红的手 · 右手/)
})

test('body insert cleanup protects physical products, uploaded items and real performers',()=>{
  const take={...shots[0],visual:'镜头只拍嘴唇与指尖，口红贴唇。'}
  const props=['手表','手套','硅胶假手','脚部模型'].map(name=>({...watch,name}))
  const parts=['嘴唇','右脚','指尖','小柳 · 右手'].map(name=>({...watch,type:'character',name}))
  const uploaded={...watch,name:'右手',custom:true}
  assert.deepEqual([...videoOnlyBodyAssets([...props,uploaded,...parts],[take])],parts)
  const model={...role('模特',[take.id]),referenceIds:['style-photo']}
  assert.deepEqual([...videoOnlyBodyAssets([...props,model],[take])],[model])
  const otherShot={...shots[1],visual:'模特全身入画，随后坐下。'}
  assert.equal(videoOnlyBodyAssets([...props,model],[take,otherShot]).size,0)
  assert.doesNotMatch(videoPrompt({assets:props,shots:[take]}, {...take,visual:'桌面只有一只手表。'}),/随视频动作直接生成/)
})
function checkedDraft({shots,draft}){
  return {additions:[],propSheets:draft.filter(a=>a.type==='prop').map(a=>({assetId:a.id,subject:a.name})),shots:shots.map(s=>({id:s.id,uses:draft.filter(a=>a.shotIds.includes(s.id))
    .map(a=>({type:a.type,assetId:a.id,interaction:'',parts:(a.closeups||[]).filter(d=>d.shotId===s.id).map(d=>d.part)}))}))}
}

test('old projects attach named inserts to the performer and leave a different anonymous hand off the asset list',()=>{
  const scene=(id,visual)=>({id,visual})
  const shots=[scene('face','林岚的正脸清晰入画。'),scene('strap','林岚的手指收紧书包肩带。'),
    scene('ring','另一位未露脸的路人，只有手指扣紧戒指。')]
  const props=['书包','戒指'].map((name,i)=>({type:'prop',id:'p'+i,name,shotIds:[shots[i+1].id]}))
  const actress={...role('林岚',['face']),id:'actor',url:'portrait'}
  const hand={...role('林岚的手指',['strap']),id:'part'}
  const stranger={...role('另一位路人',['ring']),id:'other'}
  const project={assets:[actress,hand,stranger,...props],shots}
  assert.equal(removeSavedBodyInserts(project),true)
  assert.deepEqual(project.assets,[actress,...props]);assert.equal(project.assets[0].url,'portrait')
  assert.deepEqual(actress.shotIds,['face','strap']);assert.deepEqual(actress.closeups,[{shotId:'strap',part:'手指'}])
  assert.equal(removeSavedBodyInserts(project),false)
})

test('old wardrobes are rechecked when a user-featured item is missing or an invented styling detail has its own sheet',()=>{
  const shot={id:'s1',visual:'小柳穿着长裙出场，手腕上戴着银色手表。'}
  const actor=role('小柳',['s1'])
  const dress={type:'prop',id:'dress',name:'白色连衣裙',shotIds:['s1']}
  const project={brief:'连衣裙广告',shots:[shot],assets:[actor]}
  assert.equal(needsFeaturedItemReview(project),true)
  project.assets.push(dress)
  assert.equal(needsFeaturedItemReview(project),true)
  actor.look={identity:'小柳',state:'连衣裙造型',order:1,wearableIds:['dress']}
  assert.equal(needsFeaturedItemReview(project),false)
  project.assets.push({...watch,id:'watch',shotIds:['s1']})
  assert.equal(needsFeaturedItemReview(project),true)
  project.brief='连衣裙与手表联名广告'
  actor.look.wearableIds.push('watch')
  assert.equal(needsFeaturedItemReview(project),false)
})

test('close-ups reuse the correct character across shots, preserve independent products and bind the owner in video review',async t=>{
  let phase='assets',reviews=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const body=JSON.parse(init.body)
    const input=JSON.parse(body.messages[1].content)
    if(input.draft)return reply(checkedDraft(input))
    if(phase==='assets')return reply({assets:[
      {type:'prop',name:'姐姐的手腕特写',shotIds:['s2']},
      role('姐姐',['s1']),role('妹妹',[],[{part:'眼睛',shotId:'s3'}]),watch,
      {type:'character',name:'眼睛特写',shotIds:['s3']},
    ]})
    const sister=input.catalog.find(a=>a.name==='姐姐'),product=input.catalog.find(a=>a.name==='手表')
    assert.deepEqual(sister.closeups,[{shotId:'s2',part:'手腕'}])
    const subjects=[{type:'prop',name:'手表',assetId:product.id,direction:'只取表盘。'}]
    if(++reviews===2){
      assert.match(body.messages[0].content,/上次输出未通过结构校验.*姐姐/)
      subjects.push({type:'character',name:'姐姐',assetId:sister.id,direction:'只取姐姐的手腕，保持表盘特写。'})
    }
    return reply({shots:[{id:'s2',subjects,patches:[],coverage:{scale:'特写',angle:'侧面',height:'俯拍',focus:'手腕转正时锁住表盘。',...framePair(product.id,'表盘')}}]})
  })
  const {assets}=await generateAssets({shots,apiKey:'test'})
  assert.deepEqual(assets.map(a=>[a.name,a.shotIds]),[['姐姐',['s1','s2']],['妹妹',['s3']],['手表',['s2']]])
  const project={shots:shots.map((s,i)=>({...s,edit:{move:['推近','固定','拉远'][i],detail:''}})),assets:assets.map(a=>({...a,url:'image'}))}
  phase='review'
  const result=await reviewPrompts({...reviewInput(project),shotId:'s2',apiKey:'test'})
  applyReviews(project,result.reviews,'s2')
  assert.deepEqual(videoReferences(project,project.shots[1]).map(a=>a.name),['姐姐','手表'])
  assert.match(result.reviews[0].prompt,/只取姐姐的手腕/)
  assert.equal(reviews,2)
})

test('an unassigned hand shared by a cast is corrected before creating assets',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.draft)return reply(checkedDraft(input))
    if(++calls===1)return reply({assets:[role('姐姐',['s1']),role('妹妹',['s3']),{type:'prop',name:'手部特写',shotIds:['s2']},watch]})
    assert.match(JSON.parse(init.body).messages[0].content,/上次输出未通过结构校验.*归属/)
    return reply({assets:[role('姐姐',['s1']),role('妹妹',['s3'],[{shotId:'s2',part:'手部'}]),watch]})
  })
  const {assets}=await generateAssets({shots,apiKey:'test'})
  assert.deepEqual(assets.filter(a=>a.shotIds.includes('s2')).map(a=>a.name),['妹妹','手表'])
  assert.equal(calls,2)
})

test('separate clothing states keep hand inserts with the correct actor and reject a premature outfit',async t=>{
  const changes={identity:'姐姐',before:'黑西装',after:'米色风衣'}
  const takes=shots.map((s,i)=>({...s,visual:['姐姐身穿黑西装。','姐姐的手从风衣袖口伸出。','姐姐穿着风衣走远。'][i],...(i===1?{wardrobeChanges:[changes]}:{})}))
  let audits=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(!input.draft)return reply({assets:[
      {...role('姐姐 · 黑西装',['s1']),lookState:'黑西装'},
      {...role('姐姐 · 米色风衣',['s2','s3']),lookState:'米色风衣'},
      {name:'姐姐的手',type:'prop',shotIds:['s2']},{...watch,name:'米色风衣',shotIds:['s2','s3']}]})
    const audit=checkedDraft(input)
    audit.looks=[{characterId:'asset-1',identity:'姐姐',state:'黑西装',order:1,wearableIds:[]},
      {characterId:'asset-2',identity:'姐姐',state:'米色风衣',order:2,wearableIds:[]}]
    if(++audits===1)audit.shots[0].uses.push({type:'character',assetId:'asset-2'})
    return reply(audit)
  })
  const {assets}=await generateAssets({shots:takes,apiKey:'test'})
  assert.equal(audits,2);assert.equal(assets.length,3)
  assert.deepEqual(assets[1].closeups,[{part:'手',shotId:'s2'}])
  assert.deepEqual(assets.map(a=>a.shotIds),[['s1'],['s2','s3'],['s2','s3']])
  assert.deepEqual(reviewInput({assets,shots:takes}).assets[1].look.wearableIds,['asset-3'])
})
