import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'
import {readStillPrompt} from '../services/still-prompt.mjs'

function requestStill(input,action='stillPrompt'){
  return api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action,credentials:{apiKey:'test'},input})}))
}
function answer(value){
  return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
}

test('the final still selects visible product components and their scene from exact prose; the rest of the video is outside this request',async t=>{
  const assets=[{id:'actor',name:'青年男性',type:'character',description:'佩戴耳机',url:'unused-person.jpg'},
    {id:'scene',name:'冷蓝无缝棚景',type:'scene'},{id:'buds',name:'真无线耳机及充电盒',type:'prop'},
    {id:'perfume',name:'男士香水',type:'prop'}]
  const stillPrompt='9:16画幅，单只黑色入耳式耳机特写。耳柄末端可见。背景为深蓝渐变，青年男性不入画。'
  const input={stillPrompt,assets,reviewedPrompt:'后来青年男性佩戴耳机并取出香水'}
  const bindings=[{id:'buds',evidence:'耳柄末端可见'},{id:'actor',evidence:''},{id:'perfume',evidence:''},{id:'scene',evidence:'背景为深蓝渐变'}]
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const packet=JSON.parse(messages[1].content)
    assert.equal(packet.stillPrompt,stillPrompt)
    assert.deepEqual(Object.keys(packet).sort(),['assets','stillPrompt'])
    assert.ok(!messages[1].content.includes('unused-person.jpg'))
    assert.match(messages[0].content,/部件使用整件商品的参考图/)
    const wrong=['青年男性','黑色入耳式耳机']
    const rows=structuredClone(bindings)
    if(calls<2)rows[1].evidence=wrong[calls]
    else if(calls===2)assert.match(messages.at(-1).content,/青年男性.*填空字符串/u)
    calls++
    return answer({bindings:rows})
  })
  const response=await requestStill(input,'stillReferences')
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{assetIds:['scene','buds']})
  assert.equal(calls,3)
})

test('the still binding review keeps visible performers, treats defocus as visible and distinguishes two owners',async t=>{
  const assets=[{id:'perfume',type:'prop',name:'香水'},{id:'actor',type:'character',name:'李莎 · 都市造型'},
    {id:'box',type:'prop',name:'方形充电盒'},{id:'other',type:'prop',name:'圆形充电盒'}]
  const stillPrompt='李莎的侧脸处于焦点。前方的方形盒盖化为浅色虚影，香水瓶身倒映窗光，圆盒在画外。'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const rows=[{id:'other',evidence:''},{id:'actor',evidence:'李莎的侧脸'},
      {id:'box',evidence:'方形盒盖化为浅色虚影'},{id:'perfume',evidence:'香水瓶身倒映窗光'}]
    if(!calls++)rows[2].evidence='来自资产描述的另一个位置'
    else assert.match(JSON.parse(init.body).messages.at(-1).content,/逐字摘录静帧原文/)
    return answer({bindings:rows})
  })
  const response=await requestStill({stillPrompt,assets},'stillReferences')
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{assetIds:['perfume','actor','box']})
  assert.equal(calls,2)
})

test('reference selection validates the whole candidate set and can draw an original frame with no borrowed assets',async t=>{
  const mock=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected writer request')})
  const stillPrompt='雨滴映出扭曲的霓虹灯。'
  const asset={id:'scene',name:'阳光树影',type:'scene'}
  const result=await requestStill({stillPrompt,assets:[]},'stillReferences')
  assert.deepEqual(await result.json(),{assetIds:[]})
  assert.equal((await requestStill({stillPrompt,assets:[asset,asset]},'stillReferences')).status,400)
  assert.equal(mock.mock.callCount(),0)
})

test('an omitted but uniquely depicted product or component is identified before drawing; an accessory or an ambiguous sibling does not force a binding',async t=>{
  const actor={id:'actor',type:'character',name:'青年男性'}
  const buds={id:'buds',type:'prop',name:'真无线耳机及充电盒'}
  const box={id:'blue',type:'prop',name:'蓝色玻璃瓶'}
  let calls=0,rounds=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const {assets,stillPrompt}=JSON.parse(messages[1].content)
    const bindings=assets.map(({id})=>({id,evidence:''}))
    calls++
    if(messages.length>2){
      assert.match(messages.at(-1).content,/有可辨别的实物或部件/)
      bindings[1].evidence=stillPrompt.split('。')[0]
      rounds++
    }
    return answer({bindings})
  })
  for(const [stillPrompt,assets,ids] of [
    ['单只黑色入耳式耳机的正面微距特写。背景为冷蓝渐变。',[actor,buds],['buds']],
    ['耳柄占满画幅。',[actor,buds],['buds']],
    ['蓝色玻璃瓶位于台面中央。',[actor,box],['blue']],
    ['单只黑色入耳式耳机的特写。',[actor,buds,{...buds,id:'second',name:'另一款入耳式耳机'}],[]],
    ['真无线耳机及充电盒不入画。黑色腕带微距。',[actor,buds],[]],
    ['耳机支架位于台面中央。',[{id:'headset',type:'prop',name:'耳机'},{id:'case',type:'prop',name:'手机'}],[]],
    ['海报印着「蓝色玻璃瓶」的字样，墙面清晰。',[box],[]],
  ]){
    const response=await requestStill({stillPrompt,assets},'stillReferences')
    assert.equal(response.status,200,stillPrompt)
    assert.deepEqual(await response.json(),{assetIds:ids},stillPrompt)
  }
  assert.equal(rounds,3)
  assert.equal(calls,10)
})

test('a whole negative character clause cannot bind a human to a product-only still',async t=>{
  let calls=0
  const assets=[{id:'actor',type:'character',name:'青年男性'}],stillPrompt='耳机前端特写。没有人物入画。'
  t.mock.method(globalThis,'fetch',async()=>answer({bindings:[{id:'actor',evidence:calls++?'':'没有人物入画'}]}))
  assert.deepEqual(await (await requestStill({stillPrompt,assets},'stillReferences')).json(),{assetIds:[]})
  assert.equal(calls,2)
})

test('the still uses only its current asset descriptions, confirmed opening and the visual language of its own product category',async t=>{
  const opening={assetId:'headphones',name:'无线耳机',part:'右耳罩',crop:'局部',visual:'右耳罩占画面右下方，上部留白。',size:65}
  const input={brief:'无线耳机 TVC 广告',ratio:'9:16',brandMarkSource:'',
    shot:{id:'shot-2',title:'耳罩',opening,visual:'红色耳罩位于左侧。',stillPrompt:'商业摄影。酒红色皮面环绕耳罩。',camera:'绕主体旋转。'},
    reviewedPrompt:'米白色耳罩占右下方，细密织纹清晰。',assets:[{id:'headphones',type:'prop',name:'无线耳机',description:'米白色耳罩，灰色织纹。',imageUrl:'discarded-image-url'}]}
  const paragraph='高端商业电子产品摄影，电影质感。右下方是米白色耳罩特写，灰色细密织纹处于焦平面，左侧光勾出弧形轮廓，上部留白。'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages,data=JSON.parse(user.content)
    assert.deepEqual(data.shot.opening,opening)
    assert.equal(data.assets[0].description,input.assets[0].description)
    assert.equal(data.reviewedPrompt,input.reviewedPrompt)
    assert.ok(!user.content.includes('discarded-image-url'))
    assert.ok(!user.content.includes('绕主体旋转'))
    assert.match(system.content,/现图冲突时，重写/)
    assert.match(system.content,/品牌依据仅限第一步/)
    assert.doesNotMatch(system.content,/为每个环节安排配合节奏的音效或旁白/)
    calls++
    return answer({stillPrompt:'16:9横幅，'+paragraph})
  })
  const response=await requestStill(input)
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{stillPrompt:'9:16竖幅，'+paragraph})
  assert.equal(calls,1)
})

test('a new still preserves an authorized garment mark and repairs an unauthorized mark before it reaches image generation',async t=>{
  const brand='CALVIN KLEIN JEANS'
  const permitted='服装商业摄影。黑色短款羽绒服的胸口清晰可见白色 '+brand+' 品牌标识，侧光勾勒拉链轮廓。'
  const base={ratio:'16:9',shot:{id:'shot-1',visual:'胸口近景。'},assets:[{id:'coat',type:'prop',name:'羽绒服',description:'胸前可见 '+brand+' 字样'}]}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    calls++
    assert.equal(messages.length,2,'a uniquely located branding correction is applied before another writer call')
    return answer({stillPrompt:permitted})
  })
  const branded=await requestStill({...base,brief:'展示羽绒服胸前 '+brand+' 标识',brandMarkSource:brand})
  assert.deepEqual(await branded.json(),{stillPrompt:'16:9画幅，'+permitted})
  const unbranded=await requestStill({...base,brief:'展示羽绒服',brandMarkSource:''})
  const {stillPrompt}=await unbranded.json()
  assert.match(stillPrompt,/^16:9画幅，服装商业摄影。黑色短款羽绒服的胸口.*，侧光勾勒拉链轮廓。$/u)
  assert.doesNotMatch(stillPrompt,/CALVIN|品牌标识/u)
  assert.equal(calls,2)
})

test('the paragraph for reference selection never appends a mark on a different object from the original card',async t=>{
  const paragraph='黑色亮面耳柄正面微距，背景为深蓝渐变，焦点落在弧形边缘。'
  const input={ratio:'9:16',brandMarkSource:'',planReferences:true,shot:{id:'s',visual:paragraph},assets:[
    {id:'buds',type:'prop',name:'真无线耳机及充电盒'}],
    productMarks:[{assetId:'buds',name:'真无线耳机及充电盒',observed:['充电盒正面深灰色「vivo」字标'],instructions:[],suppressed:[]}]}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    assert.match(JSON.parse(init.body).messages[0].content,/整条视频卡片的候选资料/)
    return answer({stillPrompt:paragraph})
  })
  const result=await requestStill(input)
  assert.deepEqual(await result.json(),{stillPrompt:'9:16画幅，'+paragraph})
})

test('aspect and orientation track the project and a static low-angle or macro view remains valid',()=>{
  const detail='低角度特写，光从侧后方落在金属相机镜头的滚花齿纹上。'
  for(const [raw,ratio,expected] of [
    ['画幅：16:9，横幅，','9:16','9:16竖幅，'],
    ['9:16 竖幅，','9:16','9:16竖幅，'],
    ['16:9的横幅画面，','9:16','9:16竖幅，'],
    ['横版 16:9 构图。','1:1','1:1方形画幅，'],
    ['','16:9','16:9画幅，'],
  ])assert.equal(readStillPrompt(raw+detail,ratio),expected+detail)
  for(const invalid of ['0–2 秒，正面特写。','背景音乐响起。','镜头缓缓推进。','你现在是摄影导演。','资产图锚定：图1。',
    '画面描述：耳罩的特写。','配音：享受聆听。','摄影机急推至左胸字标。','快进快出，甩镜掠过帽领。'])assert.throws(()=>readStillPrompt(invalid,'16:9'),/静帧/)
})

test('incomplete or excess reference data is rejected before sending a writer request',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected writer request')})
  const base={ratio:'16:9',brief:'耳机',shot:{id:'shot-1',visual:'耳罩特写'}}
  for(const input of [{...base,shot:{id:'shot-1',opening:{}}},{...base,assets:Array(10).fill({})},{...base,assets:[{id:{},type:'scene',name:'棚拍'}]}]){
    const response=await requestStill(input)
    assert.equal(response.status,400)
  }
  assert.equal(fetch.mock.callCount(),0)
})

test('a verified still edit is applied to the first reply and returns the corrected picture description',async t=>{
  const visible='米白色耳罩位于右下方，侧光照亮灰色织纹。'
  const original=visible+'音效：风声。'
  const input={ratio:'9:16',brandMarkSource:'',shot:{id:'shot-2',visual:visible},assets:[]}
  const replacement='9:16画幅，'+visible
  const provider=t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.equal(messages.length,2)
    return answer({stillPrompt:original})
  })
  const response=await requestStill(input)
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{stillPrompt:replacement})
  assert.equal(provider.mock.callCount(),1)
})

test('automatic still edits are rechecked for other conflicts and ambiguous excerpts remain for targeted revision',async t=>{
  const visible='米白色耳罩处在画面右侧。'
  const bad=visible+'盒盖有品牌标识。盒盖有品牌标识。'
  const original=bad+'音效：风声。'
  const input={ratio:'9:16',brandMarkSource:'',shot:{id:'shot-2',visual:visible},assets:[]}
  let resolveAmbiguity=true
  const repairs=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    if(messages.length===2)return answer({stillPrompt:original})
    const fix=JSON.parse(messages.at(-1).content)
    repairs.push(fix)
    assert.equal(JSON.parse(messages[2].content).stillPrompt,'9:16画幅，'+bad)
    assert.deepEqual(fix.path,['stillPrompt'])
    assert.equal(fix.reviewFix.from,'盒盖有品牌标识')
    return answer({replacement:resolveAmbiguity?visible:'9:16画幅，'+bad})
  })
  const corrected=await requestStill(input)
  assert.equal(corrected.status,200)
  assert.deepEqual(await corrected.json(),{stillPrompt:'9:16画幅，'+visible})
  assert.equal(repairs.length,1)
  resolveAmbiguity=false
  const unresolved=await requestStill(input)
  assert.equal(unresolved.status,422)
  const {error}=await unresolved.json()
  assert.match(error,/静帧.*复核/u)
  assert.doesNotMatch(error,/请|替换|品牌标识|修改为|原样使用/u)
})

test('a still containing only video instructions needs newly authored visible content',()=>{
  for(const source of ['音效：风声。随后镜头拉远。','9:16画幅，国际4A级高端商业摄影与电影质感。随后镜头拉远。']){
    assert.throws(()=>readStillPrompt(source,'9:16'),error=>/按本镜切入首帧补写/u.test(error.message)&&!error.reviewFix)
  }
})
