import test from 'node:test'
import assert from 'node:assert/strict'
import childProcess from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {randomUUID} from 'node:crypto'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {designTasks} from '../server/design-tasks.mjs'
import {generateWithCreditCheck,hash,library,publicProjects,recover} from '../server/studio.mjs'
import {defaults} from '../dist/catalog.mjs'
// 原图下载失败会自动重试；测试里不等待、不重试，失败直接交给断言
process.env.FORMA_DOWNLOAD_RETRY_MS=''

const account={owner:hash('credit-test-user/0'),team:'0'}
function environment(t) {
  const dir=mkdtempSync(join(tmpdir(),'forma-credits-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return {LIBTV_TOKEN:'test-token',LIBTV_CONFIG_DIR:dir}
}

function mockCli(t,handle) {
  const cli=t.mock.method(childProcess,'execFile',(_binary,args,_opts,callback)=>{
    const reply=args[0]==='account'?{user:{uuid:'credit-test-user'},teamId:0}:handle(args)
    queueMicrotask(()=>callback(null,JSON.stringify(reply||{}),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{cli.mock.restore();syncBuiltinESMExports()})
}
const ok=data=>Response.json({code:0,data})
function quoteReply(path,available) {
  if(path.endsWith('/power/calculator'))return ok({power:10})
  if(path.includes('/api/www/member/account'))return ok({teamId:0,attr:{usablePower:available,libtvUsablePower:0,exPowerSummary:{usablePower:0,list:[]}}})
}

test('design submission reports actionable insufficient credit errors for the code and message variants',async t=>{
  const tasks=designTasks(account,environment(t))
  const item={node:'node-D',designRequestId:randomUUID()}
  const replies=[{code:1200000136,msg:''},{code:12345,msg:'算力不足'}]
  const transport=t.mock.method(globalThis,'fetch',async url=>{
    assert.ok(url.endsWith('/create'))
    return Response.json(replies.shift())
  })
  for(let attempt=0;attempt<2;attempt++){
    await assert.rejects(tasks.submit('canvas',item,'戒指'),err=>err.status===402 && /积分|额度/.test(err.message))
  }
  assert.equal(transport.mock.callCount(),2)
})

test('the persisted legacy credit rejection is distinguished from unrelated errors on historical cards',t=>{
  const env=environment(t)
  const historical={id:randomUUID(),node:'node-D',designRequestId:randomUUID(),kind:'design',status:'failed',error:'LibTV 未接受任务请求（1200000136）。'}
  const unrelated={...historical,id:randomUUID(),node:'node-E',error:'LibTV 未接受任务请求（10003）。'}
  const dir=join(env.LIBTV_CONFIG_DIR,'accounts',account.owner)
  mkdirSync(dir,{recursive:true})
  writeFileSync(join(dir,'projects.json'),JSON.stringify([{id:randomUUID(),canvas:'canvas',items:[historical,unrelated]}]))
  const lib=library(env.LIBTV_CONFIG_DIR,account.owner)
  assert.deepEqual(publicProjects(lib)[0].items.map(i=>i.status),['insufficientCredits','failed'])
})

for(const [status,description] of [[3,'a failed receipt stays retryable without charging'],[2,'a completed receipt restores the original card without charging']]){
  test('credit recovery: '+description,async t=>{
    const env=environment(t),lib=library(env.LIBTV_CONFIG_DIR,account.owner)
    const item={id:randomUUID(),node:'node-D',designRequestId:randomUUID(),kind:'design',status:'insufficientCredits',created:Date.now()}
    const project={id:randomUUID(),canvas:'canvas',items:[item]}
    lib.data.push(project)
    const imageUrl='https://example.test/ring-D.jpg'
    const imageFile='result.jpg'
    mockCli(t,args=>{
      let reply={}
      if(args[0]==='download'){
        assert.equal(status,2)
        assert.equal(args[args.indexOf('-n')+1],item.node)
        copyFileSync(new URL('../dist/assets/ring-b.jpg',import.meta.url),join(args.at(-1),imageFile))
      }else if(args.includes('-u')){
        assert.equal(status,2)
        assert.deepEqual(args,['node',item.node,'-p',project.canvas,'-u','url='+JSON.stringify([imageUrl])])
      }else{
        assert.deepEqual(args,['node',item.node,'-p',project.canvas])
        reply={nodeKey:item.node,data:{url:[]}}
      }
      return reply
    })
    const taskId='historical-task',requested=[]
    t.mock.method(globalThis,'fetch',async(endpoint,options)=>{
      const path=new URL(endpoint).pathname.split('/').at(-1)
      requested.push(path)
      if(path==='list')return ok({total:1,tasks:[{requestId:item.designRequestId,taskId,status,taskParams:JSON.stringify({metadata:{project_id:project.canvas,node_id:item.node}})}]})
      assert.equal(path,'progress')
      assert.deepEqual(JSON.parse(options.body).taskIds,[taskId])
      return ok({progresses:[{taskId,status,taskResult:JSON.stringify({images:status===2?[{previewPath:imageUrl}]:[]})}]})
    })
    // Even a confirmed retry must collect a completed result instead of creating another task.
    await recover(lib,project,item,env,status===2)
    assert.ok(requested.includes('list'))
    assert.ok(!requested.includes('create'))
    assert.equal(item.status,status===2?'done':'insufficientCredits')
    assert.equal(existsSync(join(lib.dir,item.id,imageFile)),status===2)
  })
}

test('concurrent confirmed retries of a terminal credit rejection persist exactly one fresh request',async t=>{
  const env=environment(t),lib=library(env.LIBTV_CONFIG_DIR,account.owner)
  const prior=randomUUID(),imageUrl='https://example.test/retry-D.jpg'
  const item={id:randomUUID(),node:'node-D',designRequestId:prior,remoteTaskId:'old-task',kind:'design',
    status:'insufficientCredits',spec:{idea:'花朵',choices:defaults},created:Date.now()}
  const project={id:randomUUID(),canvas:'canvas',items:[item]}
  lib.data.push(project)
  lib.save()
  let checkedNode=false,sawFailedReceipt=false,createCount=0
  mockCli(t,args=>{
    if(args[0]==='download'){
      copyFileSync(new URL('../dist/assets/ring-b.jpg',import.meta.url),join(args.at(-1),'retry.jpg'))
    }else if(args.includes('-u')){
      assert.deepEqual(args,['node',item.node,'-p',project.canvas,'-u','url='+JSON.stringify([imageUrl])])
    }else{
      assert.deepEqual(args,['node',item.node,'-p',project.canvas])
      checkedNode=true
      return {nodeKey:item.node,data:{url:[],taskInfo:{status:3,taskId:'old-task'}}}
    }
  })
  t.mock.method(globalThis,'fetch',async(endpoint,options)=>{
    const path=new URL(endpoint).pathname
    const quote=quoteReply(path,10)
    if(quote)return quote
    const body=JSON.parse(options.body)
    if(path.endsWith('/progress')){
      if(body.taskIds[0]==='old-task'){
        sawFailedReceipt=true
        return ok({progresses:[{taskId:'old-task',status:3}]})
      }
      assert.deepEqual(body.taskIds,['new-task'])
      return ok({progresses:[{taskId:'new-task',status:2,taskResult:{images:[{previewPath:imageUrl}]}}]})
    }
    assert.ok(path.endsWith('/create'))
    createCount++
    assert.ok(checkedNode&&sawFailedReceipt)
    assert.deepEqual(body.metadata,{project_id:project.canvas,node_id:item.node})
    const [persistedProject]=JSON.parse(readFileSync(join(lib.dir,'projects.json'),'utf8'))
    const [saved]=persistedProject.items
    assert.equal(saved.id,item.id)
    assert.ok(saved.designRequestId && saved.designRequestId!==prior)
    assert.equal(saved.designRequestId,body.requestId)
    assert.ok(!saved.remoteTaskId)
    return ok({taskId:'new-task'})
  })
  await Promise.all([recover(lib,project,item,env,true),recover(lib,project,item,env,true)])
  assert.equal(createCount,1)
  assert.equal(item.remoteTaskId,'new-task')
  assert.equal(item.status,'done')
  assert.equal(project.items.length,1)
})

test('four-card preflight rejects a budget that covers only three, before creating cards or tasks',async t=>{
  const env=environment(t),lib=library(env.LIBTV_CONFIG_DIR,account.owner)
  const project={id:randomUUID(),canvas:'canvas',items:[]}
  lib.data.push(project)
  lib.save()
  const calls=[]
  mockCli(t,args=>assert.fail('Unexpected CLI action '+args[0]))
  t.mock.method(globalThis,'fetch',async endpoint=>{
    const path=new URL(endpoint).pathname
    calls.push(path)
    return quoteReply(path,30) || assert.fail('Unexpected request '+path)
  })
  const request={kind:'design',requestId:randomUUID(),spec:{idea:'花朵',choices:defaults}}
  await assert.rejects(generateWithCreditCheck(lib,project,request,env,account),{status:402})
  assert.ok(calls.some(path=>path.endsWith('/power/calculator')))
  assert.ok(calls.some(path=>path.includes('/api/www/member/account')))
  assert.deepEqual(project.items,[])
  assert.deepEqual(JSON.parse(readFileSync(join(lib.dir,'projects.json'),'utf8'))[0].items,[])
})

test('an upstream credit rejection in the first pair leaves C and D on their cards without submitting them',async t=>{
  const env=environment(t),lib=library(env.LIBTV_CONFIG_DIR,account.owner)
  const project={id:randomUUID(),canvas:'canvas',items:[]}
  lib.data.push(project)
  let nodes=0
  mockCli(t,args=>{
    assert.deepEqual(args.slice(0,2),['node','create'])
    return {newNodeKey:'node-'+ ++nodes}
  })
  const created=[]
  t.mock.method(globalThis,'fetch',async(endpoint,options)=>{
    const path=new URL(endpoint).pathname
    const quote=quoteReply(path,40)
    if(quote)return quote
    assert.ok(path.endsWith('/create'))
    created.push(JSON.parse(options.body).metadata.node_id)
    return Response.json({code:1200000136,msg:'算力不足'})
  })
  const request={kind:'design',requestId:randomUUID(),spec:{idea:'花朵',choices:defaults}}
  const cards=await generateWithCreditCheck(lib,project,request,env,account)
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(cards.length,4)
  assert.deepEqual(created,[cards[0].node])
  assert.ok(cards.every(item=>item.status==='insufficientCredits'))
  assert.ok(cards.slice(1).every(item=>!item.submittedAt))
})
