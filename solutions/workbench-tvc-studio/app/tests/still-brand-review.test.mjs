import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'

const coat={id:'coat',type:'prop',name:'黑色羽绒服'}
const chest='左胸白色「CALVIN KLEIN JEANS」字标'
const photo={assetId:coat.id,name:coat.name,instructions:[],observed:[chest],suppressed:[]}
const visual='侧光照亮黑色面料的绗缝，远处岩壁虚化。'
const negative='画面不出现任何品牌名、标志或文字。'

async function writeStill(productMarks,part,brief='拍摄羽绒服广告'){
  const request=new Request('http://studio.test/api/studio',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'stillPrompt',credentials:{apiKey:'test'},
      input:{brief,brandMarkSource:'',ratio:'9:16',assets:[coat],productMarks,
        shot:{id:'shot-1',title:'触感初现',visual,opening:{assetId:coat.id,part,visual}}}})})
  const response=await api(request)
  const result=await response.json()
  assert.equal(response.status,200,result.error)
  return result.stillPrompt
}

test('a no-brand sentence completes the still request on the first reply for visible, cropped, unmarked and explicitly unbranded shots',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    calls++
    const {messages}=JSON.parse(init.body)
    assert.equal(messages.length,2,'an exclusion must not trigger a writer repair')
    assert.doesNotMatch(messages[0].content,/所有画面均不出现品牌名/)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({stillPrompt:visual+negative})}}]})
  })
  const front=await writeStill([photo],'左胸')
  assert.ok(front.includes(visual)&&front.includes(chest))
  assert.doesNotMatch(front,/画面名、标志或文字|不出现任何品牌名、标志或文字/)
  for(const prompt of [await writeStill([{...photo,observed:[],suppressed:[chest]}],'后背'),
    await writeStill([],'无字面料'),await writeStill([],'正面','全片不露标')]){
    assert.ok(prompt.includes(visual))
    assert.doesNotMatch(prompt,/CALVIN|左胸|画面名、标志或文字/)
  }
  assert.equal(calls,4)
})

test('an overlay exclusion cannot excuse an invented inscription on the garment',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const wrong=visual+'画面没有水印，左胸印有蓝色「OTHER LABEL」字标。'
    calls++
    assert.equal(messages.length,2)
    const value={stillPrompt:wrong}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  })
  const prompt=await writeStill([photo],'左胸')
  assert.equal(calls,1)
  assert.ok(prompt.includes(visual))
  assert.match(prompt,/左胸(?:印有)?白色「CALVIN KLEIN JEANS」字标/u)
  assert.doesNotMatch(prompt,/OTHER LABEL/)
})
