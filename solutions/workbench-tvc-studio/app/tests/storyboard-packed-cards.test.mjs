import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots} from '../services/writer.mjs'
import {draftCuts,mapPlannedCuts,packedCards,packedCardRule} from '../services/card-planning.mjs'

const context=n=>({storyShots:Array.from({length:n},(_,i)=>({id:i+1,text:'画面'+(i+1)})),singleTake:false})
const cut=(id,duration=1,scene='界面'+id)=>({duration,storyShotIds:[id].flat(),scene,framing:'近景',visual:'面板 '+id+' 亮起。',camera:'固定'})
const row=(cuts,extra)=>({event:'界面依次亮起',duration:cuts.reduce((n,c)=>n+c.duration,0),move:'固定',detail:'',cuts,...extra})
const timed=rows=>rows.map((r,i)=>({id:'shot-'+(i+1),duration:r.duration}))
const good=()=>[row([cut(1,3),cut(2,2),cut(3)]),row([cut(4,2),cut(5,2),cut(6)]),row([cut(7,2),cut(8,2)])]

test('packed cards cover every story shot once with at most three per card',()=>{
  assert.deepEqual(packedCards([1,2,3,4,5,6,7,8],3),[[1,2,3],[4,5,6],[7,8]])
  for(let max=2;max<=8;max++)for(let n=1;n<=3*max+2;n++){
    const ids=Array.from({length:n},(_,i)=>i+1),cards=packedCards(ids,max)
    if(n<=max||n>3*max){assert.deepEqual(cards,[]);continue}
    assert.equal(cards.length,max)
    assert.deepEqual(cards.flat(),ids)
    assert.ok(cards.every(c=>c.length>=1&&c.length<=3))
  }
  assert.match(packedCardRule(context(8),3),/第 3 张卡放原镜头 7、8/)
  assert.equal(packedCardRule(context(3),3),'')
})

test('eight different scenes in three cards are accepted, and the draft keeps its own scenes',()=>{
  const rows=good(),plan=mapPlannedCuts(rows,timed(rows),context(8),3)
  assert.deepEqual(plan.map(c=>c.storyShotIds),[[1,2,3],[4,5,6],[7,8]])
  assert.equal(plan[0].scene,'界面1 → 界面2 → 界面3')
  assert.equal(plan[0].mixedScenes,true)
  assert.equal(draftCuts({cuts:rows[0].cuts},plan[0]).length,3)
})

test('mixed scenes are still rejected when grouping by scene fits the available cards',()=>{
  const s=(id,scene)=>cut(id,2,scene)
  const mixed=[row([s(1,'甲'),s(2,'甲')]),row([s(3,'甲'),s(4,'乙')]),row([s(5,'乙')],{duration:2})]
  assert.throws(()=>mapPlannedCuts(mixed,timed(mixed),context(5),3),/同一个明确的地点/)
})

test('an overfull card or merged shots send the whole schedule back with a workable layout',()=>{
  const overfull=[row([cut(1,4)]),row([cut(2,2),cut(3,2)]),row([cut(4),cut(5),cut(6),cut(7),cut(8)])]
  const merged=[row([cut(1,4)]),row([cut([2,3],4)]),row([cut([4,5],2),cut([6,7],2),cut(8)])]
  for(const rows of [overfull,merged])assert.throws(()=>mapPlannedCuts(rows,timed(rows),context(8),3),error=>{
    assert.deepEqual(error.reviewPath,['plan'])
    assert.match(error.message,/第 1 张卡放原镜头 1、2、3；第 2 张卡放原镜头 4、5、6；第 3 张卡放原镜头 7、8/)
    return true
  })
})

test('the reported 15-second, eight-scene story repairs an overfull schedule in one round and saves it',async t=>{
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    requests.push(messages)
    const overfull=[row([cut(1,3),cut(2,2)],{pace:'展开'}),row([cut(3,2),cut(4,2)],{pace:'短切'}),row([cut(5,2),cut(6),cut(7),cut(8,2)])]
    const moved=rows=>rows.map((r,i)=>({...r,move:['固定','推近','横移'][i]}))
    const value=requests.length===1?{productShowcase:false,plan:moved(overfull)}:{replacement:moved(good())}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  })
  let saved
  await assert.rejects(generateShots({brief:'企业办公平台',platform:'抖音',ratio:'9:16',duration:15,brandMarkSource:'',apiKey:'test',
    story:{title:'点亮团队',script:Array.from({length:8},(_,i)=>'镜头'+(i+1)+'：界面'+(i+1)+'的面板亮起。').join('\n\n')},
    resumeStoryboard:true,async onStoryboardCheckpoint(checkpoint){saved=structuredClone(checkpoint);throw Error('stop after plan')}}),/stop after plan/)
  assert.equal(requests.length,2)
  assert.match(requests[0][0].content,/可行分法：第 1 张卡放原镜头 1、2、3/)
  assert.deepEqual(JSON.parse(requests[1].at(-1).content).path,['plan'])
  assert.deepEqual(saved.plan.map(c=>c.storyShotIds),[[1,2,3],[4,5,6],[7,8]])
  assert.equal(saved.plan.reduce((n,c)=>n+c.duration,0),15)
})
