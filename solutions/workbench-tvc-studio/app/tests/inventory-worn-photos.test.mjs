import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewAssets} from '../services/writer.mjs'

const shot=(id,visual)=>({id,title:id,duration:5,visual,framing:'中景',camera:'固定',lighting:'侧光',sound:'环境声',voiceover:'无对白'})
const actor=(id,name,shotIds)=>({id,type:'character',name,shotIds,description:'一位青年，黑色短发。',details:'黑色长裤、短靴。',style:'商业人像摄影'})
const photo=(id,name,shotIds)=>({id,type:'prop',name,shotIds,description:name+'的实物原图。',details:'',style:'以实物照片为准。',hasImage:true,custom:true,descriptionSource:'photo'})
const card=shot('shot-1','黄昏城市天台，女性侧身站在齐胸水泥女儿墙内侧，深色羽绒服衣摆被右侧来风吹起。')
const role=actor('asset-1','林 · 深色羽绒服造型',[card.id])
const jacket=photo('asset-4','深色羽绒服',[card.id])
const options=(shots,assets)=>({apiKey:'offline',brief:'冬季广告',brandMarkSource:'',shots,assets})
const signed=assets=>({finalInventory:{assets:assets.map(({id,shotIds})=>({id,shotIds}))}})

function model(t,makeReply){
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const body=JSON.parse(init.body),input=JSON.parse(body.messages[1].content)
    calls.push(input)
    const response=makeReply(input,calls.length)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(response)}}]})
  })
  return calls
}

for(const format of ['signed','legacy']){
  test(format+' review binds the actual uploaded jacket to the existing styled character',async t=>{
    const assets=[role,jacket]
    const calls=model(t,()=>format==='signed'?signed(assets):{additions:[],shots:[{id:card.id,uses:[
      {assetId:role.id,type:'character'},{assetId:jacket.id,type:'prop',interaction:'穿在女性身上。'}]}]})
    const result=await reviewAssets(options([card],assets))
    assert.equal(calls.length,1)
    assert.deepEqual(result.assets.find(a=>a.id===role.id).look.wearableIds,[jacket.id])
    assert.deepEqual(result.assets.find(a=>a.id===jacket.id).shotIds,[card.id])
    assert.equal(result.inventoryReviewed,true)
  })
}

for(const format of ['signed','legacy']){
  test(format+' review restores omitted uploaded jacket and its existing wearer only when current footage supports the pair',async t=>{
    const other=actor('actor-b','顾客',[card.id]),display=photo('scarf','米色围巾',[card.id])
    const backdrop={id:'roof',type:'scene',name:'天台',shotIds:[card.id],description:'黄昏的水泥天台。',details:'水泥地面。',style:'冷色实景。'}
    const shots=[{...card,visual:'林身穿深色羽绒服站在天台。'}]
    const calls=model(t,()=>format==='signed'?signed([backdrop]):{additions:[],shots:[{id:card.id,uses:[{type:'scene',assetId:backdrop.id}]}]})
    const result=await reviewAssets(options(shots,[role,other,jacket,display,backdrop]))
    assert.equal(calls.length,1)
    assert.deepEqual(result.assets.find(a=>a.id===role.id)?.look?.wearableIds,[jacket.id])
    assert.deepEqual(result.assets.find(a=>a.id===jacket.id)?.shotIds,[card.id])
    assert.equal(result.assets.some(a=>a.id===other.id),false)
    assert.deepEqual(result.assets.find(a=>a.id===display.id)?.shotIds,[])
  })
}

for(const owner of ['b',null]){
  test('only unresolved wearer is reviewed once, returning '+(owner?'a specific character':'an explicit no-owner receipt'),async t=>{
    const s=shot('shot-1','两人擦肩而过，一人戴着银色腕表。')
    const assets=[actor('a','甲',[s.id]),actor('b','乙',[s.id]),photo('watch','银色腕表',[s.id])]
    const decision={shotId:s.id,productId:'watch',characterIds:owner?[owner]:[],...(!owner?{reason:'只有匿名手腕入画，无法归于甲乙。'}:{})}
    const calls=model(t,(input,index)=>index===1?signed(assets):{bindings:[decision]})
    const result=await reviewAssets(options([s],assets))
    assert.equal(calls.length,2)
    assert.deepEqual(Object.keys(calls[1]),['assignments'])
    assert.deepEqual(calls[1].assignments[0].candidates.map(a=>a.id),['a','b'])
    const wearing=result.assets.filter(a=>a.look?.wearableIds?.includes('watch')).map(a=>a.id)
    assert.deepEqual(wearing,owner?[owner]:[])
    assert.deepEqual(result.wearerDecisions,[decision])
  })
}

test('a cut with a hand-held product and a different character wearing it binds only the wearer',async t=>{
  const s={...shot('shot-1','两名年轻人经过展台。'),cuts:[
    {duration:2,storyShotIds:[1],framing:'手部特写',camera:'固定',visual:'阿林手持充电盒。'},
    {duration:3,storyShotIds:[2],framing:'近景',camera:'拉远',visual:'阿辰佩戴黑色耳机，耳机贴于耳廓。'}]}
  const assets=[actor('a','阿林',[s.id]),actor('b','阿辰',[s.id]),photo('earbuds','真无线耳机及充电盒',[s.id])]
  const calls=model(t,()=>signed(assets))
  const result=await reviewAssets(options([s],assets))
  assert.equal(calls.length,1)
  assert.equal(result.assets[0].look,undefined)
  assert.deepEqual(result.assets[1].look.wearableIds,['earbuds'])
})
