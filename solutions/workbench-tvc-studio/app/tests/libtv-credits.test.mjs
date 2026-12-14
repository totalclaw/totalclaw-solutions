// 2026-12-14：LibTV 回「算力不足」[1200000136] 时，视频任务被记成「结果未知」，卡片一直转圈、没有重试按钮；
// 这类明确拒绝（任务没有创建、没有扣费）要记成失败，充值后用「重新生成此镜头 / 重试失败的镜头」直接重提交。
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {magiService} from '../local/libtv.mjs'
import {generationApi,createRejected,insufficientCredits} from '../local/magi-video.mjs'

test('a create request refused for missing credits is a definite 402, not an uncertain outage',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'libtv-credits-'))
  const env={config:process.env.LIBTV_CONFIG_DIR,token:process.env.LIBTV_TOKEN}
  t.after(async()=>{
    for(const [key,value] of [['LIBTV_CONFIG_DIR',env.config],['LIBTV_TOKEN',env.token]])value===undefined?delete process.env[key]:process.env[key]=value
    await rm(dir,{recursive:true,force:true})
  })
  process.env.LIBTV_CONFIG_DIR=dir;process.env.LIBTV_TOKEN='token'
  for(const [msg,status] of [['算力不足',402],['积分不足，请充值',402],['参数校验失败',422],['服务繁忙',502]]){
    t.mock.method(globalThis,'fetch',async()=>Response.json({code:1200000136,msg}))
    await assert.rejects(generationApi('create',{},'owner'),err=>err.status===status&&err.message.includes(msg))
  }
  assert.ok(insufficientCredits.test('生成服务创建任务失败 [1200000136]：算力不足'))
  assert.ok(createRejected('生成服务创建任务失败 [1200000136]：算力不足'))
  assert.ok(!createRejected('生成服务创建任务失败 [500]：服务繁忙'),'说不准有没有创建的，仍按结果未知核对')
  assert.ok(!createRejected('生成服务查询任务失败 [1200000136]：算力不足'),'只认创建任务被拒')
})

test('a video already saved as unknown after a refused create becomes failed so it can be retried',async t=>{
  const root=await mkdtemp(join(tmpdir(),'libtv-credits-status-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const folder=join(root,createHash('sha256').update('personal').digest('hex'))
  await mkdir(folder)
  const board=randomUUID()
  const job=(id,reason)=>({localProjectId:randomUUID(),project:board,node:'video-'+id,state:'unknown',runVersion:3,bindingVersion:7,reason,duration:5,ratio:'9:16',referenceNodes:[]})
  const cases=[[randomUUID(),'生成服务创建任务失败 [1200000136]：算力不足','failed'],[randomUUID(),'生成服务返回 HTTP 503。','unknown']]
  for(const [id,reason] of cases)await writeFile(join(folder,id+'.json'),JSON.stringify(job(id,reason)))
  const rpc=magiService(root,async args=>{
    if(args[0]==='account')return {user:{id:'personal'}}
    if(args[0]==='node')return {nodeKey:args[1],data:{params:{model:'magi-2'}}}
    assert.fail('Unexpected command '+args.join(' '))
  },undefined,async()=>assert.fail('no generation request'))
  for(const [id,reason,state] of cases){
    const result=await rpc({action:'libtvStatus',input:{taskId:id}})
    assert.equal(result.status,state,id)
    assert.equal(result.reason,reason)
    assert.equal(JSON.parse(await readFile(join(folder,id+'.json'),'utf8')).state,state)
  }
})

test('a finished video is fetched from its result address when the canvas refuses to update a retired model node',async t=>{
  // 2026-12-14：LibTV 把 MAGI-2 移出 supportModels.video 后，CLI 拒绝把成片地址写回 MAGI-2 节点，
  // 已生成、已扣费的 6 条视频一直取不回来（卡片显示「模型不在当前环境 supportModels.video 中，无法切换」）
  const root=await mkdtemp(join(tmpdir(),'libtv-retired-model-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const folder=join(root,createHash('sha256').update('personal').digest('hex'))
  await mkdir(folder)
  const id=randomUUID(),board=randomUUID(),result='https://libtv-res.liblib.art/sd-gen-save-img/video.mp4'
  await writeFile(join(folder,id+'.json'),JSON.stringify({localProjectId:randomUUID(),project:board,node:'v-node',state:'submitted',runVersion:3,bindingVersion:7,remoteTaskId:'remote-1',duration:5,ratio:'9:16',referenceNodes:[]}))
  const refused=Object.assign(new Error('LibTV - 模型「magi-2」不在当前环境 supportModels.video 中，无法切换'),{status:502})
  const commands=[]
  const rpc=magiService(root,async args=>{
    commands.push(args.join(' '))
    if(args[0]==='account')return {user:{id:'personal'}}
    if(args[0]==='node'&&args.includes('-u'))throw refused
    if(args[0]==='download')throw Object.assign(new Error('节点没有可下载的资源'),{status:502})
    assert.fail('Unexpected command '+args.join(' '))
  },undefined,async(action,body)=>{
    assert.equal(action,'progress');assert.deepEqual(body.taskIds,['remote-1'])
    return {progresses:[{taskId:'remote-1',status:2,taskResult:{videos:[{videoUrl:result}]}}]}
  })
  const status=await rpc({action:'libtvStatus',input:{taskId:id,verify:true}})
  assert.equal(status.status,'done')
  assert.equal(JSON.parse(await readFile(join(folder,id+'.json'),'utf8')).resultUrl,result)
  const mp4=Buffer.concat([Buffer.from([0,0,0,24]),Buffer.from('ftypisom'),Buffer.alloc(32)])
  t.mock.method(globalThis,'fetch',async url=>{assert.equal(url,result);const response=new Response(mp4);Object.defineProperty(response,'url',{value:result});return response})
  const file=await rpc({action:'libtvFile',input:{taskId:id}})
  try{
    assert.equal(file.contentType,'video/mp4')
    assert.deepEqual(await readFile(file.path),mp4)
  }finally{await file.cleanup()}
  assert.ok(commands.some(c=>c.startsWith('download')),'仍先试画布节点下载')
})

test('a result address outside LibTV is never downloaded',async()=>{
  const {urlFile}=await import('../local/libtv.mjs')
  await assert.rejects(urlFile('https://evil.example/video.mp4','video',async()=>assert.fail('不应发请求')),/不是 LibTV/)
  await assert.rejects(urlFile('http://libtv-res.liblib.art/v.mp4','video',async()=>assert.fail('不应发请求')),/不是 LibTV/)
})
