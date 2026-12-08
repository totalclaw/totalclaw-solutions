import test from 'node:test'
import assert from 'node:assert/strict'
import {parallelLimit,runQueued} from '../local/libtv.mjs'

const limitMsg='LibTV 创建生成任务失败 [1200000170]: 您当前已达到可并行生图的任务数量上限，请等待当前任务结束后再发起新的任务（错误码：2020057）'

test('认得 LibTV 的并行上限错误，别的错误不认', () => {
  assert.ok(parallelLimit(limitMsg))
  assert.ok(parallelLimit('生成服务创建生成任务失败 [1200000170]: 您当前已达到可并行生图的任务数量上限'))
  assert.ok(!parallelLimit('LibTV 账号额度不足，请到 LibTV 充值或开通会员后重试。'))
  assert.ok(!parallelLimit('提示词未通过审核'))
  assert.ok(!parallelLimit(undefined))
})

test('撞上并行上限时等空位后原样重跑，拿到正常回执就返回', async () => {
  let calls=0; const waits=[]
  const run=async(args)=>{calls++;if(calls<3)throw Object.assign(new Error(limitMsg),{status:422});return {ok:true,args}}
  const receipt=await runQueued(run,['node','x','--run'],1000,{sleep:async ms=>{waits.push(ms)}})
  assert.equal(calls,3); assert.equal(waits.length,2); assert.deepEqual(receipt.args,['node','x','--run'])
})

test('回执里带并行上限失败原因也重跑', async () => {
  let calls=0
  const run=async()=>++calls===1?{data:{taskInfo:{failReason:limitMsg}}}:{data:{taskInfo:{status:1}}}
  const receipt=await runQueued(run,[],1000,{sleep:async()=>{}})
  assert.equal(calls,2); assert.equal(receipt.data.taskInfo.status,1)
})

test('其它错误不重跑（避免重复扣费），等太久就放弃', async () => {
  let calls=0
  await assert.rejects(runQueued(async()=>{calls++;throw new Error('LibTV 账号额度不足')},[],1000,{sleep:async()=>{}}),/额度不足/)
  assert.equal(calls,1)
  let t=0; calls=0
  await assert.rejects(runQueued(async()=>{calls++;throw new Error(limitMsg)},[],1000,{sleep:async ms=>{t+=ms},now:()=>t,maxWaitMs:60000}),/2020057/)
  assert.ok(calls>=2&&calls<=4)
})
