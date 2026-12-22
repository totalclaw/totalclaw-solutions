import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {storyboardJobs} from '../local/storyboard-jobs.mjs'

const input={brief:'演示商品',duration:10,platform:'抖音',ratio:'9:16',story:{title:'产品',script:'镜头1：拿起杯子。镜头2：放下杯子。'}}
const plan=[{id:'shot-1',duration:6},{id:'shot-2',duration:4}]
const shots=plan.map(card=>({...card,title:'已复核'+card.id}))
async function fixture(t){
  const directory=await mkdtemp(join(tmpdir(),'frame-storyboard-'))
  t.after(()=>rm(directory,{recursive:true,force:true}))
  const jobId=randomUUID()
  return {directory,jobId,file:join(directory,jobId+'.json'),
    start:{action:'start',jobId,input,credentials:{apiKey:'test-secret-key'}},status:{action:'status',jobId}}
}
async function until(check){
  for(let i=0;i<200;i++){
    const result=await check()
    if(result)return result
    await wait(10)
  }
  throw Error('expected durable state was not reached')
}

test('a refresh attaches to the same in-flight worker and approved cards are durable before completion',async t=>{
  const {directory,file,start,status}=await fixture(t)
  let calls=0
  const gate=Promise.withResolvers(),saved=Promise.withResolvers()
  const job=storyboardJobs(directory,{async generate(options){
    calls++
    assert.equal(options.resumeStoryboard,true)
    assert.equal(options.apiKey,'test-secret-key')
    await options.onStoryboardCheckpoint({plan,shots:[shots[0]],draft:{id:'shot-2'}})
    saved.resolve()
    await gate.promise
    await options.onStoryboardCheckpoint({plan,shots})
    return {shots}
  }})
  await Promise.all([job(start),job(start)])
  await saved.promise
  assert.equal(calls,1)
  const partial=await job(status)
  assert.equal(partial.status,'running')
  assert.deepEqual(partial.shots,[shots[0]])
  const disk=await readFile(file,'utf8')
  assert.ok(!disk.includes('test-secret-key'))
  assert.deepEqual(JSON.parse(disk).checkpoint.shots,[shots[0]])
  await assert.rejects(job({...start,input:{...input,brief:'不同商品'}}),{status:409})
  gate.resolve()
  await until(async()=>(await job(status)).status==='done')
  const finished=await job(start)
  assert.deepEqual(finished.result.shots,shots)
  assert.equal(calls,1)
})

test('the browser supplies its original model connection after restart and resumes only from the saved checkpoint',async t=>{
  const {directory,file,jobId,status,start}=await fixture(t)
  const checkpoint={plan,shots:[shots[0]],draft:{id:'shot-2'},reviewIssue:'补全第二镜的落点'}
  await writeFile(file,JSON.stringify({jobId,input,status:'running',failures:0,checkpoint}))
  let calls=0
  const job=storyboardJobs(directory,{async generate(options){
    calls++
    assert.deepEqual(options.storyboardCheckpoint,checkpoint)
    await options.onStoryboardCheckpoint({plan,shots})
    return {shots}
  }})
  assert.equal((await job(status)).needsCredentials,true)
  assert.equal(calls,0)
  await Promise.all([job({...status,credentials:start.credentials}),job(start)])
  const finished=await until(async()=>{const v=await job(status);return v.status==='done'&&v})
  assert.equal(calls,1)
  assert.deepEqual(finished.result.shots,shots)
  assert.deepEqual(await readdir(directory),[jobId+'.json'])
})

test('a failed review retries from the single pending draft without any browser action',async t=>{
  const {directory,start,status}=await fixture(t)
  const checkpoint={plan,shots:[shots[0]],draft:{id:'shot-2'},reviewIssue:'补全取景'}
  const completed=Promise.withResolvers()
  let calls=0
  const job=storyboardJobs(directory,{retryDelays:[10],async generate(options){
    if(++calls===1){
      await options.onStoryboardCheckpoint(checkpoint)
      throw Object.assign(Error('自动调整分镜'),{status:422})
    }
    assert.deepEqual(options.storyboardCheckpoint,checkpoint)
    await options.onStoryboardCheckpoint({plan,shots})
    completed.resolve()
    return {shots}
  }})
  await job(start)
  const timer=setTimeout(()=>completed.reject(Error('自动恢复超时')),2500)
  try{await completed.promise}finally{clearTimeout(timer)}
  await until(async()=>(await job(status)).status==='done')
  assert.equal(calls,2)
})

test('an invalid credential is not retried on every poll; a changed credential resumes the saved job',async t=>{
  const {directory,start,status}=await fixture(t)
  let calls=0
  const job=storyboardJobs(directory,{async generate(options){
    calls++
    if(options.apiKey==='test-secret-key')throw Object.assign(Error('配置无效'),{status:401})
    await options.onStoryboardCheckpoint({plan,shots})
    return {shots}
  }})
  await assert.rejects(job(status),{status:404})
  await job(start)
  await until(async()=>(await job(status)).needsCredentials)
  for(let i=0;i<3;i++)await job({...status,credentials:start.credentials})
  assert.equal(calls,1)
  await job({...status,credentials:{apiKey:'correct-key'}})
  await until(async()=>(await job(status)).status==='done')
  assert.equal(calls,2)
})

const reviewWaiting='正在调整这一镜的修订方案，已通过的分镜已保存。'
const serviceWaiting='文本服务暂时未完成请求，工作台将自动继续。'

test('a changed writer revision or legacy review record bypasses only review backoff, preserving the accepted prefix',async t=>{
  for(const lastFailure of [undefined,{kind:'review',status:422,writerRevision:1}]){
    const {directory,file,jobId,status,start}=await fixture(t)
    const checkpoint={plan,shots:[shots[0]],draft:{id:'shot-2'},reviewIssue:'补全第二镜取景'}
    await writeFile(file,JSON.stringify({jobId,input,status:'waiting',checkpoint,failures:3,
      message:reviewWaiting,retryAt:Date.now()+86400000,lastFailure}))
    let calls=0
    const job=storyboardJobs(directory,{writerRevision:2,async generate(options){
      calls++
      assert.deepEqual(options.storyboardCheckpoint,checkpoint)
      await options.onStoryboardCheckpoint({plan,shots})
      return {shots}
    }})
    await Promise.all([job({...status,credentials:start.credentials}),job(start)])
    const done=await until(async()=>{const v=await job(status);return v.status==='done'&&v})
    assert.deepEqual(done.result.shots,shots)
    assert.equal(calls,1)
  }
})

test('page reload and service restart preserve same-revision review and external service backoff',async t=>{
  for(const lastFailure of [{kind:'review',status:422,writerRevision:2},{kind:'rate-limit',status:429},
    {kind:'service',status:503},undefined]){
    const {directory,file,jobId,status,start}=await fixture(t)
    const retryAt=Date.now()+120000
    await writeFile(file,JSON.stringify({jobId,input,status:'waiting',checkpoint:{plan,shots:[shots[0]]},failures:3,
      message:lastFailure?.kind==='review'?reviewWaiting:serviceWaiting,retryAt,lastFailure}))
    let calls=0
    for(let restart=0;restart<2;restart++){
      const job=storyboardJobs(directory,{writerRevision:2,async generate(){calls++}})
      for(let poll=0;poll<2;poll++){
        const view=await job({...status,credentials:start.credentials})
        assert.equal(view.status,'waiting')
        assert.equal(view.retryAt,retryAt)
        assert.deepEqual(view.shots,[shots[0]])
      }
    }
    assert.equal(calls,0)
  }
})

test('a third content failure schedules a prompt final attempt and reports the actual retry time',async t=>{
  const {directory,file,jobId,start,status}=await fixture(t)
  const checkpoint={plan,shots:[],draft:{id:'shot-1'},reviewIssue:'纠正面料颜色'}
  const lastFailure={status:422,kind:'review',phase:'review',shotId:'shot-1',writerRevision:4}
  const now=Date.now()
  await writeFile(file,JSON.stringify({jobId,input,status:'running',checkpoint,failures:2,lastFailure}))
  const job=storyboardJobs(directory,{writerRevision:4,now:()=>now,async generate(options,progress){
    assert.deepEqual(options.storyboardCheckpoint,checkpoint)
    progress('正在修正镜头 1…')
    throw Object.assign(Error('字段尚未通过'),{status:422})
  }})
  await job(start)
  const view=await until(async()=>{const v=await job(status);return v.retryAt&&v})
  assert.equal(view.retryAt-now,120000)
  assert.match(view.message,/^镜头 1 待重试，将于 \d{2}:\d{2}:\d{2} 自动继续。$/u)
  assert.equal(view.status,'waiting')
  assert.deepEqual(view.shots,[])
})

test('repeated unsuccessful review is bounded across refresh and restart; a new reviewer resumes only on an active attachment',async t=>{
  const {directory,file,jobId,start,status}=await fixture(t)
  const checkpoint={plan,shots:[shots[0]],draft:{id:'shot-2'},reviewIssue:'保持商品原色'}
  const lastFailure={status:422,kind:'review',phase:'review',shotId:'shot-2',writerRevision:4}
  await writeFile(file,JSON.stringify({jobId,input,status:'running',checkpoint,failures:3,lastFailure}))
  let failedCalls=0
  const broken={writerRevision:4,retryDelays:[1],async generate(){
    failedCalls++
    throw Object.assign(Error('修订字段与原图不符'),{status:422})
  }}
  const job=storyboardJobs(directory,broken)
  await job(start)
  const paused=await until(async()=>{const v=await job(status);return v.message.includes('已暂停重试')&&v})
  assert.equal(paused.status,'waiting')
  assert.equal(paused.retryAt,undefined)
  assert.ok(paused.message.startsWith('镜头 2 '))
  const restarted=storyboardJobs(directory,broken)
  for(let i=0;i<3;i++)assert.deepEqual((await restarted(start)).shots,[shots[0]])
  await wait(20)
  assert.equal(failedCalls,1)
  const saved=await readFile(file,'utf8')
  let repairedCalls=0
  const updated=storyboardJobs(directory,{writerRevision:5,async generate(options){
    repairedCalls++
    assert.deepEqual(options.storyboardCheckpoint,checkpoint)
    await options.onStoryboardCheckpoint({plan,shots})
    return {shots}
  }})
  await updated(status)
  await updated({...status,credentials:start.credentials,resumeCurrent:false})
  await updated(status)
  assert.equal(await readFile(file,'utf8'),saved)
  assert.equal(repairedCalls,0)
  const resuming=await updated({...status,credentials:start.credentials,resumeCurrent:true})
  assert.equal(resuming.status,'running')
  assert.equal(resuming.retryAt,undefined)
  const done=await until(async()=>{const v=await updated(status);return v.status==='done'&&v})
  assert.deepEqual(done.result.shots,shots)
  assert.equal(repairedCalls,1)
})

test('the next approved shot gets its own review budget even after repeated failures on its predecessor',async t=>{
  const {directory,file,jobId,start,status}=await fixture(t)
  const lastFailure={status:422,kind:'review',shotId:'shot-1',writerRevision:4}
  await writeFile(file,JSON.stringify({jobId,input,status:'running',checkpoint:{plan,shots:[],draft:{id:'shot-1'}},
    failures:3,reviewFailures:3,lastFailure}))
  const job=storyboardJobs(directory,{writerRevision:4,retryDelays:[120000],async generate(options){
    await options.onStoryboardCheckpoint({plan,shots:[shots[0]],draft:{id:'shot-2'}})
    throw Object.assign(Error('动作待复核'),{status:422})
  }})
  await job(start)
  const view=await until(async()=>{const v=await job(status);return v.retryAt&&v})
  assert.ok(view.message.startsWith('镜头 2 待重试'))
  assert.deepEqual(view.shots,[shots[0]])
  assert.equal(JSON.parse(await readFile(file,'utf8')).reviewFailures,1)
})

test('a faulty writer cannot change an approved card in either checkpoints or final results',async t=>{
  for(const writeCheckpoint of [true,false]){
    const {directory,file,start,status,jobId}=await fixture(t)
    const checkpoint={plan,shots:[shots[0]],draft:{id:'shot-2'}}
    await writeFile(file,JSON.stringify({jobId,input,status:'running',checkpoint,failures:0}))
    const changed=[{...shots[0],title:'被覆盖'},shots[1]]
    const job=storyboardJobs(directory,{writerRevision:2,retryDelays:[120000],async generate(options){
      if(writeCheckpoint)await options.onStoryboardCheckpoint({plan,shots:changed})
      return {shots:changed}
    }})
    await job(start)
    await until(async()=>Boolean((await job(status)).retryAt))
    const record=JSON.parse(await readFile(file,'utf8'))
    assert.deepEqual(record.checkpoint,checkpoint)
    assert.deepEqual(record.lastFailure,{status:422,phase:'review',shotId:'shot-2',kind:'review',reason:'approved-prefix',writerRevision:2})
  }
})

test('persistent diagnostics only record categories and do not copy sensitive provider messages',async t=>{
  const {directory,file,start,status}=await fixture(t)
  const job=storyboardJobs(directory,{retryDelays:[120000],async generate(){
    throw Object.assign(Error('provider-body-placeholder, test-secret-key'),{status:503})
  }})
  await job(start)
  await until(async()=>Boolean((await job(status)).retryAt))
  const disk=await readFile(file,'utf8')
  assert.deepEqual(JSON.parse(disk).lastFailure,{kind:'service',phase:'planning',status:503})
  assert.doesNotMatch(disk,/provider-body-placeholder|test-secret-key/)
})

test('a complete-looking result cannot advance a card that has not been saved as approved',async t=>{
  const {directory,start,status}=await fixture(t)
  const job=storyboardJobs(directory,{retryDelays:[120000],async generate(options){
    await options.onStoryboardCheckpoint({plan,shots:[shots[0]],draft:{id:'shot-2'}})
    return {shots}
  }})
  await job(start)
  const view=await until(async()=>{const v=await job(status);return v.retryAt&&v})
  assert.equal(view.status,'waiting')
  assert.equal(view.result,undefined)
  assert.deepEqual(view.shots,[shots[0]])
})

test('a blocked shot exposes the actual field and one durable reviewer rewrite overrides the retry timer',async t=>{
  const {directory,file,jobId,start,status}=await fixture(t)
  const checkpoint={plan,shots:[shots[0]],draft:{id:'shot-2'}}
  await writeFile(file,JSON.stringify({jobId,input,status:'running',checkpoint,failures:0}))
  const gate=Promise.withResolvers()
  let calls=0
  const job=storyboardJobs(directory,{retryDelays:[60000],async generate(options){
    if(++calls===1)throw Object.assign(Error('private model body'),{status:422,
      storyboardIssue:'拉链特写未填写所在子镜编号。',reviewPath:['shots',0,'detailSegment']})
    assert.equal(options.storyboardRepair.shotId,'shot-2')
    assert.match(options.storyboardRepair.reason,/拉链特写/)
    assert.deepEqual(options.storyboardCheckpoint,checkpoint)
    await gate.promise
    await options.onStoryboardCheckpoint({plan,shots})
    return {shots}
  }})
  await job(start)
  const blocked=await until(async()=>{const v=await job(status);return v.blockage&&v})
  assert.equal(blocked.blockage.canRepair,true)
  assert.equal(blocked.blockage.shotId,'shot-2')
  assert.match(blocked.blockage.detail,/拉链特写未填写所在子镜编号/)
  assert.doesNotMatch(JSON.stringify(blocked),/private model body/)
  assert.deepEqual((await job({...status,action:'repair',shotId:'shot-1'})).shots,[shots[0]])
  await assert.rejects(job({...status,action:'repair',shotId:'shot-3'}),{status:409})
  const request={...status,action:'repair',shotId:'shot-2',failureToken:blocked.blockage.failureToken}
  const [a,b]=await Promise.all([job(request),job(request)])
  assert.equal(a.status,'running')
  assert.equal(b.status,'running')
  assert.equal(a.blockage,undefined)
  assert.equal(JSON.parse(await readFile(file)).storyboardRepair.shotId,'shot-2')
  gate.resolve()
  const completed=await until(async()=>{const v=await job(status);return v.status==='done'&&v})
  assert.deepEqual(completed.result.shots,shots)
  assert.equal(JSON.parse(await readFile(file)).storyboardRepair,undefined)
  await job(request)
  assert.equal(calls,2)
})

test('a restarted full rewrite remains scoped and a new hard failure requires a fresh click',async t=>{
  const {directory,file,jobId,start,status}=await fixture(t)
  const storyboardRepair={shotId:'shot-2',reason:'补齐子镜 2 的拉链特写'}
  await writeFile(file,JSON.stringify({jobId,input,status:'running',checkpoint:{plan,shots:[shots[0]]},storyboardRepair,failures:2}))
  let calls=0
  const job=storyboardJobs(directory,{retryDelays:[1],async generate(options){
    calls++
    assert.equal(options.storyboardRepair.shotId,'shot-2')
    assert.deepEqual(options.storyboardCheckpoint.shots,[shots[0]])
    throw Object.assign(Error('invalid card'),{status:422,storyboardIssue:'第二个子镜缺少画面描述。'})
  }})
  await job({...status,credentials:start.credentials})
  const first=await until(async()=>{const v=await job(status);return v.blockage?.canRepair&&v})
  assert.equal(first.retryAt,undefined)
  assert.match(first.blockage.detail,/第二个子镜缺少画面/)
  assert.equal(calls,1)
  const req={...status,action:'repair',shotId:'shot-2',failureToken:first.blockage.failureToken}
  await job(req)
  const second=await until(async()=>{const v=await job(status);return v.blockage?.failureToken!==first.blockage.failureToken&&v.blockage&&v})
  assert.deepEqual((await job(req)).blockage,second.blockage)
  assert.equal(calls,2)
})

test('older blocked cards use saved findings; an unavailable service has no editorial rewrite action',async t=>{
  for(const kind of ['review','service']){
    const {directory,file,jobId,status}=await fixture(t)
    await writeFile(file,JSON.stringify({jobId,input,status:'waiting',failures:4,
      checkpoint:{plan,shots:[shots[0]],draft:{id:'shot-2'},reviewIssue:'领口字标的位置与商品原图不同。'},
      ...(kind==='review'?{blockedBy:'review'}:{}),lastFailure:{shotId:'shot-2',kind,status:kind==='review'?422:503}}))
    const job=storyboardJobs(directory)
    const {blockage}=await job(status)
    assert.equal(blockage.canRepair,kind==='review')
    assert.match(blockage.detail,kind==='review'?/领口字标/:/文本服务/)
    await assert.rejects(job({...status,action:'repair',shotId:'shot-2'}),{status:kind==='review'?401:409})
  }
})

test('Retry runs a paused schedule failure once per click and pauses again when it still fails',async t=>{
  const {directory,file,jobId,start,status}=await fixture(t)
  await writeFile(file,JSON.stringify({jobId,input,status:'waiting',blockedBy:'review',failures:4,reviewFailures:4,blockageId:'first',
    lastFailure:{status:422,kind:'review',phase:'planning',writerRevision:4,detail:'每张生成卡填写 1–3 个子镜'}}))
  let calls=0
  const job=storyboardJobs(directory,{writerRevision:4,retryDelays:[1],async generate(options){
    if(++calls===1)throw Object.assign(Error('still invalid'),{status:422})
    await options.onStoryboardCheckpoint({plan,shots})
    return {shots}
  }})
  const paused=await job({...status,credentials:start.credentials})
  assert.equal(paused.blockage.canRetry,true)
  assert.equal(paused.blockage.canRepair,false)
  const request={...status,action:'retry',failureToken:paused.blockage.failureToken}
  const views=await Promise.all([job(request),job(request)])
  assert.deepEqual(views.map(v=>v.status),['running','running'])
  const again=await until(async()=>{const v=await job(status);return v.blockage&&v})
  assert.equal(again.retryAt,undefined)
  await job(request)
  await wait(20)
  assert.equal(calls,1)
  await job({...request,failureToken:again.blockage.failureToken})
  const done=await until(async()=>{const v=await job(status);return v.status==='done'&&v})
  assert.deepEqual(done.result.shots,shots)
  assert.equal(calls,2)
})

test('Retry skips the automatic wait and also restarts failed, account and service failures',async t=>{
  for(const record of [
    {status:'waiting',retryAt:Date.now()+600000,lastFailure:{kind:'review',status:422,phase:'planning',writerRevision:4}},
    {status:'waiting',retryAt:Date.now()+600000,lastFailure:{kind:'service',status:503}},
    {status:'waiting',blockedBy:'credentials',retryAt:Date.now()+600000,lastFailure:{kind:'account',status:402}},
    {status:'failed',message:'本机分镜任务无法继续，制作进度已保留。',lastFailure:{kind:'request'}}
  ]){
    const {directory,file,jobId,start,status}=await fixture(t)
    await writeFile(file,JSON.stringify({jobId,input,failures:1,checkpoint:{plan,shots:[shots[0]]},...record}))
    let calls=0
    const job=storyboardJobs(directory,{writerRevision:4,async generate(options){
      calls++
      assert.deepEqual(options.storyboardCheckpoint.shots,[shots[0]])
      await options.onStoryboardCheckpoint({plan,shots})
      return {shots}
    }})
    const {blockage}=await job(status)
    assert.equal(blockage.canRetry,true)
    const request={...status,action:'retry',failureToken:blockage.failureToken}
    await assert.rejects(job(request),{status:401})
    assert.equal((await job({...request,credentials:start.credentials})).status,'running')
    await until(async()=>(await job(status)).status==='done')
    assert.equal(calls,1)
  }
})
