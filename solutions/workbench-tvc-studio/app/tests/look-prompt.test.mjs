import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'

const feedback='去掉人物旁边的耳机和耳机盒，去掉腰上的耳机，其余不变'
const instruction='移除人物旁边单独陈列的耳机与充电盒，恢复原背景。移除正视图腰间错挂的耳机并恢复原衣料。保留耳部佩戴的耳机及其余视图。'
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mP8/x8AAgMBAOgBqVgAAAAASUVORK5CYII='
const role={name:'青年男性',description:'黑色头发，灰色上衣。',details:'耳部佩戴耳机。',style:'棚拍'}
const product={name:'真无线耳机及充电盒',description:'深灰色入耳式耳机与充电盒。'}
const base={feedback,currentPrompt:'四视图，穿着灰色上衣，配戴耳机。',character:role,wearables:[product]}
const completion=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
const run=(input,signal)=>api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},signal,
  body:JSON.stringify({action:'reviseLookPrompt',credentials:{apiKey:'test'},input})}))

test('the look reviewer uses the actual four-view image and scopes removals to the named copies',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,'https://api.deepseek.com/chat/completions')
    const {messages}=JSON.parse(init.body)
    const [context,photo]=messages[1].content
    assert.deepEqual(photo,{type:'image_url',image_url:{url:image}})
    assert.deepEqual(JSON.parse(context.text),base)
    assert.match(messages[0].content,/保留原图中耳部正常佩戴的耳机/u)
    assert.match(messages[0].content,/用户明确要全部移除或改变佩戴方式时，以用户这次的描述为准/u)
    return completion({instruction})
  })
  const response=await run({...base,image,character:{...role,url:'unneeded-source-url',job:{id:'old-job'}}})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{instruction})
  assert.equal(fetch.mock.callCount(),1)
})

test('a correction can target any garment and an invalid writer response never submits an image',async t=>{
  const shirt={name:'棉衬衫'}
  const input={...base,feedback:'将侧视图的袖口改成蓝色',wearables:[shirt]}
  let count=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,'https://api.deepseek.com/chat/completions')
    const {messages}=JSON.parse(init.body)
    assert.deepEqual(JSON.parse(messages[1].content),input)
    if(++count===2)assert.match(messages[0].content,/完整修改指令/u)
    return completion({instruction:' '})
  })
  const result=await run(input)
  assert.equal(result.status,502)
  assert.match((await result.json()).error,/再次提交修改意见/u)
  assert.equal(count,2)
})

test('invalid feedback, asset context or images are rejected before contacting the provider',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',()=>assert.fail('unexpected provider request'))
  for(const changes of [{feedback:'   '},{feedback:'改'.repeat(2001)},{character:{}},{currentPrompt:''},{image:'https://studio.test/no-photo'}]){
    assert.equal((await run({...base,...changes})).status,400)
  }
  assert.equal(fetch.mock.callCount(),0)
})

test('a rejected four-view image returns guidance for the outfit review dialog',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',()=>Response.json({error:{message:'invalid image'}},{status:400}))
  const response=await run({...base,image})
  assert.equal(response.status,400)
  assert.match((await response.json()).error,/确认角色原图可打开，再提交修改意见/u)
  assert.equal(fetch.mock.callCount(),1)
})

test('a stalled writer releases the review without starting another provider call',async t=>{
  const nativeTimeout=AbortSignal.timeout.bind(AbortSignal)
  t.mock.method(AbortSignal,'timeout',ms=>nativeTimeout(ms===60000?5:ms))
  const fetch=t.mock.method(globalThis,'fetch',(_url,{signal})=>new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
  }))
  const timer=setTimeout(()=>{},1000)
  try{
    const response=await run(base)
    assert.equal(response.status,504)
    assert.match((await response.json()).error,/改写超时/u)
    assert.equal(fetch.mock.callCount(),1)
  }finally{clearTimeout(timer)}
})
