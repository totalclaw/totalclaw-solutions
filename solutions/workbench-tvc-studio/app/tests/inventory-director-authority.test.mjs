import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'
import {attachBriefPhoto,referenceContext} from '../public/brief-product.mjs'
import {readGenerationProgress} from '../public/story-progress.mjs'

const photo={id:'cup',number:1,kind:'product',name:'白瓷杯',fileName:'cup.png',
  description:'白色瓷杯，外壁印有小号深蓝色 M 字标。',url:'data:image/png;base64,iVBORw0KGgo='}
const project={brief:'展示白瓷杯的釉面和杯口。',brandMarkSource:'',briefPhotos:[photo]}
const card=(id,visual)=>({id,title:'白瓷',visual,duration:4,framing:'中近景',camera:'固定',
  lighting:'从窗户打入的侧光。',voiceover:'无旁白',sound:'窗外风声。'})
const shots=[card('shot-1','陈静在窗边的桌面拿起白瓷杯。'),card('shot-2','微距，白瓷杯口沿的釉面反光。')]
const input={brief:project.brief,brandMarkSource:'',...referenceContext(project),shots}
const cup={id:'brief-ref-cup',type:'prop',name:photo.name,description:photo.description,details:'',
  style:'以用户上传的实物照片为准',custom:true,hasImage:true,shotIds:['shot-1','shot-2']}
const characterDraft={id:'actor-1',type:'character',name:'陈静',description:{
  年龄:'约30岁',身高:'168厘米',体型:'匀称',发型:'直发齐肩',发色:'黑色',脸型:'圆脸',瞳色:'棕色',皮肤:'自然肤色'},
  details:{上装:'白衬衫',下装:'深蓝长裤',鞋子:'黑色平底鞋',帽子:'无',配饰:'无'},style:'自然光商业人像摄影。',shotIds:['shot-1']}
const formatted=record=>Object.entries(record).map(([key,value])=>key+'：'+value).join('；')
const character={...characterDraft,description:formatted(characterDraft.description),details:formatted(characterDraft.details)}
const finalDetails=formatted({...characterDraft.details,上装:'米白亚麻衬衫，袖口挽起一折'})

function mockWriter(t,makeReply,maxCalls){
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),payload=JSON.parse(messages[1].content)
    calls.push(payload)
    assert.ok(calls.length<=maxCalls,'工作台再次送回了已经交付的清单')
    const reply=makeReply(payload,calls.length,messages)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(reply)}}]})
  })
  return calls
}

async function inventoryRequest(action,options){
  const response=await api(new Request('https://studio.test/api/studio',{method:'POST',
    headers:{'Content-Type':'application/json',Accept:'application/x-ndjson'},
    body:JSON.stringify({action,input:options,credentials:{apiKey:'offline'}})}))
  return readGenerationProgress(response,()=>{},action)
}

function finalReply(draft){
  const wearer=draft.find(asset=>asset.type==='character')
  const product=draft.find(asset=>asset.id===cup.id)
  return {finalInventory:{assets:[{...wearer,details:finalDetails,shotIds:['shot-1']},
    {...product,shotIds:['shot-1','shot-2'],shotInteractions:{'shot-1':'陈静握住杯柄。'}}]}}
}

for(const action of ['assets','reviewAssets']){
  test(action+' saves the art reviewer’s actual corrected catalogue in a single review reply',async t=>{
    const maxCalls=action==='assets'?2:1
    const calls=mockWriter(t,payload=>payload.draft?finalReply(payload.draft):{assets:[characterDraft]},maxCalls)
    const result=await inventoryRequest(action,{...input,...(action==='reviewAssets'?{assets:[cup,character]}:{})})
    assert.equal(calls.length,maxCalls)
    assert.equal(result.inventoryReviewed,true)
    assert.equal(result.assets.length,2)
    const person=result.assets.find(asset=>asset.type==='character'),product=result.assets.find(asset=>asset.id===cup.id)
    assert.equal(person.id,calls.at(-1).draft.find(asset=>asset.type==='character').id)
    assert.equal(person.details,finalDetails)
    assert.deepEqual(person.shotIds,['shot-1'])
    assert.deepEqual(product.shotIds,['shot-1','shot-2'])
    assert.equal(product.shotInteractions['shot-1'],'陈静握住杯柄。')
    assert.equal(attachBriefPhoto(product,project).url,photo.url)
  })
}

for(const [scenario,incomplete] of [
  ['review instructions without a completed catalogue',()=>({issue:'人物的袖口写错，请把袖口改对。'})],
  ['an empty report with no explicit empty shots',()=>({finalInventory:{assets:[]}})],
  ['an unmappable shot ID in the final catalogue',draft=>{
    const result=finalReply(draft)
    result.finalInventory.assets[0].shotIds=['shot-999']
    return result
  }],
  ['binding an uploaded product photo as the character portrait',draft=>{
    const result=finalReply(draft)
    result.finalInventory.assets[0].referenceIds=[cup.id]
    return result
  }],
]){
  test(scenario+' is filled in by the reviewer during the same request',async t=>{
    const calls=mockWriter(t,(payload,n)=>n===1?incomplete(payload.draft):finalReply(payload.draft),2)
    const result=await inventoryRequest('reviewAssets',{...input,assets:[cup,character]})
    assert.equal(calls.length,2)
    assert.equal(result.inventoryReviewed,true)
    const person=result.assets.find(a=>a.type==='character')
    assert.equal(person.details,finalDetails)
    assert.deepEqual(person.shotIds,['shot-1'])
    assert.ok(!person.referenceIds?.includes(cup.id))
    assert.equal(attachBriefPhoto(result.assets.find(a=>a.id===cup.id),project).url,photo.url)
  })
}

test('the reviewer can sign off a genuinely empty card without another request',async t=>{
  const title=card('shot-1','黑场，仅有片尾字幕。')
  const calls=mockWriter(t,()=>({finalInventory:{assets:[],emptyShots:[{id:title.id,reason:'纯黑底字幕。'}]}}),1)
  const result=await inventoryRequest('reviewAssets',{brief:'片尾字幕',assets:[],shots:[title]})
  assert.equal(calls.length,1)
  assert.equal(result.inventoryReviewed,true)
  assert.deepEqual(result.assets,[])
})

test('removing an obsolete shot binding keeps the product photo available after review',async t=>{
  const title=card('shot-1','黑场，仅有片尾字幕。')
  const calls=mockWriter(t,()=>({finalInventory:{assets:[],emptyShots:[{id:title.id,reason:'纯黑底字幕。'}]}}),1)
  const result=await inventoryRequest('reviewAssets',{...input,shots:[title],assets:[
    {...cup,shotIds:[title.id],shotInteractions:{[title.id]:'放下杯子。'}},
  ]})
  assert.equal(calls.length,1)
  const saved=result.assets.find(asset=>asset.id===cup.id)
  assert.deepEqual(saved.shotIds,[])
  assert.equal(saved.shotInteractions,undefined)
  assert.equal(attachBriefPhoto(saved,project).url,photo.url)
})

test('a binding-only final leaves the existing prop subject and four views intact',async t=>{
  const feather={id:'feather',type:'prop',name:'飘羽',propSubject:'一根白色羽毛',
    description:'正面：白色羽片；侧面：弧形羽轴；顶部：细尖；底部：中空羽根',details:'白色细绒。',style:'柔光。',shotIds:['shot-1']}
  const calls=mockWriter(t,()=>({finalInventory:{assets:[{id:feather.id,shotIds:['shot-2']}],
    emptyShots:[{id:'shot-1',reason:'空黑场。'}]}}),1)
  const result=await inventoryRequest('reviewAssets',{shots:[card('shot-1','黑场。'),card('shot-2','白色羽毛飘落。')],assets:[feather]})
  assert.equal(calls.length,1)
  assert.equal(result.assets[0].propSubject,feather.propSubject)
  assert.equal(result.assets[0].description,feather.description)
  assert.deepEqual(result.assets[0].shotIds,['shot-2'])
})

test('a repeated field error changes to a complete review delivery and ends in the same request',async t=>{
  const calls=mockWriter(t,(payload,round,messages)=>{
    const reply=finalReply(payload.draft)
    if(round<3){
      reply.finalInventory.assets[0].shotIds=['shot-999']
      return reply
    }
    assert.match(JSON.parse(messages.at(-1).content).request,/finalInventory/u)
    return reply
  },3)
  const result=await inventoryRequest('reviewAssets',{...input,assets:[cup,character]})
  assert.equal(calls.length,3)
  assert.equal(result.inventoryReviewed,true)
  assert.equal(result.assets.find(a=>a.id===character.id).details,finalDetails)
})

test('an existing-format scene correction directly saves its rewritten text and shot link',async t=>{
  const scene={id:'corridor',type:'scene',name:'回廊',description:'室内或室外：室内；观察尺度：中景；长宽高：长六米。',
    details:'前景：素色石阶；背景：直墙；氛围：安静。',style:'冷灰侧光。',shotIds:['shot-1']}
  const reviewedDescription='两侧石墙间留出六米长的回廊，尽头的天窗将一道窄光投在地面。'
  const take=card('shot-1','空回廊尽头的石阶被一道窄光照亮。')
  const calls=mockWriter(t,()=>({shots:[{id:take.id,uses:[{assetId:scene.id,type:'scene'}]}],
    sceneCorrections:[{assetId:scene.id,field:'description',text:reviewedDescription}]}),1)
  const result=await inventoryRequest('reviewAssets',{brief:'回廊里的光',assets:[scene],shots:[take]})
  assert.equal(calls.length,1)
  assert.equal(result.inventoryReviewed,true)
  assert.equal(result.assets[0].description,reviewedDescription)
  assert.deepEqual(result.assets[0].shotIds,[take.id])
})
