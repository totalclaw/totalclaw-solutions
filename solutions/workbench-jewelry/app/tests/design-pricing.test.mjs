import test from 'node:test'
import assert from 'node:assert/strict'
import {assertDesignCredits} from '../server/design-credits.mjs'

const account={owner:'fixture-owner',team:'0'}
const env={LIBTV_CONFIG_DIR:import.meta.dirname,LIBTV_TOKEN:'fixture-token'}
const body={model:'doubao-seedream-5-5',provider:'Seedream',taskType:'image',params:{count:1,quality:'3K',ratio:'4:3'}}

test('checks the discounted price of all requested designs against model-eligible credits',async t=>{
  const requests=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    requests.push(url)
    if(url.endsWith('/power/calculator')){
      assert.deepEqual(JSON.parse(options.body),body)
      return Response.json({code:0,data:{power:10,originalPrice:20}})
    }
    assert.ok(url.includes('/api/www/member/account'))
    return Response.json({code:0,data:{teamId:null,attr:{usablePower:8,libtvUsablePower:2,exPowerSummary:{list:[
      {usablePower:20,models:[{modelKey:[body.model]}]},
      {usablePower:200,models:[{modelKey:['other']}]},
      {usablePower:100,models:[{modelKey:[body.model],modelParams:{quality:'2K'}}]}
    ]}}}})
  })
  await assert.rejects(assertDesignCredits(account,env,body,4),{status:402,message:/40 积分，当前可用 30/})
  assert.deepEqual(await assertDesignCredits(account,env,body,3),{unitCost:10,required:30,available:30})
  assert.ok(requests.every(url=>!url.includes('/create')))
})

test('free quotes need no balance and broken replies are not interpreted as zero',async t=>{
  let power=0
  t.mock.method(globalThis,'fetch',async(url)=>{
    assert.ok(url.endsWith('/power/calculator'))
    return Response.json({code:0,data:{power}})
  })
  assert.deepEqual(await assertDesignCredits(account,env,body,4),{unitCost:0,required:0,available:null})
  power=null
  await assert.rejects(assertDesignCredits(account,env,body,4),{status:503})
})

test('uses the scoped team balance and the remaining member quota',async t=>{
  let teamId=19
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(url.endsWith('/power/calculator')){
      assert.equal(JSON.parse(options.body).teamId,19)
      return Response.json({code:0,data:{power:10}})
    }
    return Response.json({code:0,data:{teamId,attr:{usablePower:100,powerQuotaLimit:25,powerQuotaUsed:10}}})
  })
  await assert.rejects(assertDesignCredits({...account,team:'19'},env,body,2),{status:402,message:/当前可用 15/})
  teamId=null
  await assert.rejects(assertDesignCredits({...account,team:'19'},env,body,1),{status:409})
})
