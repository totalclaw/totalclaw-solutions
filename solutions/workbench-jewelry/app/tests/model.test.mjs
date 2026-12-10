import test from 'node:test'
import assert from 'node:assert/strict'
import childProcess from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as pause} from 'node:timers/promises'
import {modelStatus,startModel,modelPath,restoreModel,modelViews,savedModelIds,originalDesign,checkModelDeletion,configureTripo,hasTripoKey,revealPersonalTripoKey} from '../server/tripo.mjs'
// 原图下载失败会自动重试；测试里不等待、不重试，失败直接交给断言
process.env.FORMA_DOWNLOAD_RETRY_MS=''

function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'forma-tripo-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  writeFileSync(join(dir,'tripo-key.txt'),'unit-test-credential')
  const design={id:'d',node:'design-node',kind:'design',status:'done',file:'one.png',mime:'image/png'}
  const board={...design,id:'b',node:'board-node',kind:'board',source:'d'}
  for(const item of [design,board]){
    mkdirSync(join(dir,item.id));writeFileSync(join(dir,item.id,item.file),item.kind)
  }
  return {lib:{dir},project:{canvas:'project-canvas',items:[design,board]},design,board}
}
const sideBytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),Buffer.from('side fixture')])
const frontBytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),Buffer.from('front fixture')])
function mockSideView(t,{failRender=false}={}) {
  const calls=[]
  const mock=t.mock.method(childProcess,'execFile',(_binary,args,options,callback)=>{
    calls.push({args,env:options.env})
    let result
    if (args[0]==='node' && args[1]==='create') result={newNodeKey:'side-'+calls.length}
    else if (args.includes('--run')) result={status:failRender?3:2}
    else if (args[0]==='download') {
      const out=args[args.indexOf('-o')+1]
      writeFileSync(join(out,'view.png'),out.endsWith('front')?frontBytes:sideBytes)
      result={}
    } else throw Error('Unexpected LibTV command')
    queueMicrotask(()=>callback(null,JSON.stringify(result),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports()})
  return calls
}
const ok=data=>Response.json({code:0,data})
test('revealing a saved key is scoped to the account and excludes shared defaults',t=>{
  const {lib}=fixture(t)
  assert.equal(revealPersonalTripoKey(lib),'unit-test-credential')
  const other={dir:join(lib.dir,'other-account')}
  mkdirSync(other.dir)
  assert.throws(()=>revealPersonalTripoKey(other),{status:404})
})
test('saved Tripo credentials can be verified again, and a failed replacement leaves the original in place',async t=>{
  const {lib}=fixture(t)
  const file=join(lib.dir,'tripo-key.txt')
  const verified=[]
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    assert.ok(url.endsWith('/account/balance'))
    verified.push(options.headers.Authorization)
    return verified.at(-1)==='Bearer test-key-invalid'?Response.json({code:1},{status:401}):ok({})
  })
  assert.equal(hasTripoKey(lib),true)
  await configureTripo(lib,undefined,true)
  await assert.rejects(configureTripo(lib,'test-key-invalid'))
  assert.equal(readFileSync(file,'utf8'),'unit-test-credential')
  await configureTripo(lib,'test-key-updated')
  await configureTripo(lib,undefined,true)
  assert.deepEqual(verified,['Bearer unit-test-credential','Bearer test-key-invalid','Bearer test-key-updated','Bearer test-key-updated'])
})
async function waitForResult(lib,project,expected){
  for(let i=0;i<150;i++){
    const state=modelStatus(lib,project,'b')
    if(state.status===expected)return state
    await pause(50)
  }
  assert.fail('timed out waiting for '+expected)
}
test('both entry points share one private side view, two uploads and one multiview task',async t=>{
  const {lib,project,design}=fixture(t)
  const cli=mockSideView(t), env={LIBTV_CONFIG_DIR:'test-profile'}
  const calls=[],progress=[]
  const json=Buffer.from('{"asset":{"version":"2.0"}} ')
  const glb=Buffer.alloc(20+json.length)
  glb.write('glTF');glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8)
  glb.writeUInt32LE(json.length,12);glb.write('JSON',16);json.copy(glb,20)
  t.mock.method(globalThis,'fetch',async(url,options={})=>{
    calls.push(url)
    if(url.endsWith('/files')){
      const file=options.body.get('file')
      if (file.name==='front.png') {assert.deepEqual(Buffer.from(await file.arrayBuffer()),frontBytes,'正面传的是生成的正视图，不是款式原图');return ok({file_token:'front'})}
      assert.equal(file.name,'side.png')
      assert.deepEqual(Buffer.from(await file.arrayBuffer()),sideBytes)
      return ok({file_token:'side'})
    }
    if(url.endsWith('/generation/multiview-to-model')){
      const body=JSON.parse(options.body)
      assert.deepEqual(body.inputs,[{front:'front'},{left:'side'}])
      assert.equal(body.model,'v3.5-20261108','官方默认用最新的 H3.5')
      assert.equal(body.texture_version,'v3.5-20260815');assert.equal(body.delight,true,'去掉参考图里的光影，避免金属发黑')
      return ok({task_id:'task-1'})
    }
    if(url.endsWith('/tasks/task-1')){
      progress.push(1)
      return ok(progress.length===1?{status:'running',progress:42}:{status:'success',progress:100,output:{model_url:'https://storage.example/ring.glb'}})
    }
    assert.equal(url,'https://storage.example/ring.glb');assert.equal(options.headers,undefined)
    return new Response(glb)
  })
  assert.equal(originalDesign(project,'b'),design)
  assert.equal(modelStatus(lib,project,'b').status,'idle');assert.equal(calls.length,0)
  assert.deepEqual(savedModelIds(lib,project),[])
  assert.equal(cli.length,0)
  const starts=await Promise.all([startModel(lib,project,'b',{env}),startModel(lib,project,'d',{env})])
  assert.ok(starts.every(state=>state.status==='preparing'))
  assert.throws(()=>checkModelDeletion(lib,design),/模型正在/)
  assert.equal((await waitForResult(lib,project,'running')).progress,42)
  assert.equal((await waitForResult(lib,project,'done')).progress,100)
  const path=modelPath(lib,project,'b')
  assert.deepEqual(savedModelIds(lib,project),['d'])
  assert.deepEqual(readFileSync(path),glb);assert.equal(path,modelPath(lib,project,'d'))
  assert.equal((await startModel(lib,project,'b')).status,'done')
  assert.equal(calls.filter(url=>url.endsWith('/generation/multiview-to-model')).length,1)
  assert.equal(calls.filter(url=>url.endsWith('/files')).length,2)
  assert.equal(cli.length,6,'正视图、侧视图各建节点、跑、下载一次')
  assert.ok(cli.every(call=>call.env===env))
  const creates=cli.filter(call=>call.args[1]==='create').map(call=>call.args)
  assert.equal(creates.length,2)
  for (const create of creates) {
    assert.equal(create[create.indexOf('--left')+1],design.node)
    assert.equal(create[create.indexOf('-p')+1],project.canvas)
    assert.deepEqual(create.flatMap((arg,i)=>arg==='-s'?[create[i+1]]:[]).sort(),['model=Lib Image 2.6 Pro','quality=medium','resolution=2K','ratio=4:3','modeType=image2image'].sort())
  }
  assert.match(creates[0][creates[0].indexOf('--prompt')+1],/纯黑背景，戒指正视图.*戒孔呈完整的圆形.*底部闭合、不被任何物体遮挡.*锁定整体轮廓/s)
  assert.match(creates[1][creates[1].indexOf('--prompt')+1],/纯黑背景，戒臂侧视图（侧缘朝向镜头）.*戒孔不可见.*取左侧视角.*锁定整体轮廓/s)
  assert.deepEqual(project.items.map(item=>item.kind),['design','board'])
  assert.doesNotThrow(()=>checkModelDeletion(lib,design))
})
test('a missing source never falls back to a proposal or starts an upload',async t=>{
  const {lib,project,design}=fixture(t)
  const fetch=t.mock.method(globalThis,'fetch',()=>assert.fail('unexpected upload'))
  design.deletePending=true
  await assert.rejects(startModel(lib,project,'b'),/原始款式图/)
  project.items.shift()
  assert.throws(()=>modelStatus(lib,project,'b'),/原始款式图/)
  assert.equal(fetch.mock.callCount(),0)
})
test('regeneration uses the viewed revision once and preserves the last model when a later attempt fails',async t=>{
  const {lib,project,design}=fixture(t)
  const cli=mockSideView(t)
  const dir=join(lib.dir,design.id),file=join(dir,'model.glb')
  writeFileSync(file,'old-model')
  writeFileSync(join(dir,'tripo.json'),JSON.stringify({status:'done',taskId:'original',progress:100}))
  let jobs=0
  const replacement=Buffer.alloc(20)
  replacement.write('glTF');replacement.writeUInt32LE(2,4);replacement.writeUInt32LE(replacement.length,8)
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(url.endsWith('/files')){
      return ok({file_token:options.body.get('file').name})
    }
    if(url.endsWith('/generation/multiview-to-model'))return ok({task_id:'revision-'+(++jobs)})
    if(url.endsWith('/tasks/revision-1'))return ok({status:'success',output:{model_url:'https://storage.example/new.glb'}})
    if(url.endsWith('/tasks/revision-2'))return ok({status:'failed'})
    assert.equal(url,'https://storage.example/new.glb')
    return new Response(replacement)
  })
  const original=modelStatus(lib,project,'d')
  assert.ok(original.revision)
  const again=(revision,id='d')=>startModel(lib,project,id,{regenerateFrom:revision})
  await Promise.all([again(original.revision),again(original.revision,'b')])
  await waitForResult(lib,project,'queued')
  assert.equal(jobs,1)
  assert.equal(readFileSync(file,'utf8'),'old-model')
  const next=await waitForResult(lib,project,'done')
  assert.notEqual(next.revision,original.revision)
  assert.deepEqual(readFileSync(modelPath(lib,project,'b')),replacement)
  assert.equal((await again(original.revision)).revision,next.revision)
  assert.equal(jobs,1)
  await again(next.revision)
  assert.equal((await waitForResult(lib,project,'failed')).hasSavedModel,true)
  assert.deepEqual(readFileSync(modelPath(lib,project,'d')),replacement)
  assert.equal((await again(next.revision)).status,'failed')
  assert.equal(jobs,2)
  assert.equal(cli.filter(call=>call.args.includes('--run')).length,4,'两次尝试各画一张正视图和一张侧视图')
})
test('a lost receipt requires deliberate confirmation before a second submission',async t=>{
  const {lib,project}=fixture(t)
  mockSideView(t)
  let submitted=0
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.endsWith('/files'))return ok({file_token:'photo'})
    submitted++;throw Error('connection reset')
  })
  await startModel(lib,project,'d')
  await waitForResult(lib,project,'uncertain')
  assert.equal((await startModel(lib,project,'b')).status,'uncertain')
  assert.equal(submitted,1)
})
test('a failed reference render stops before either upload',async t=>{
  const {lib,project}=fixture(t)
  const cli=mockSideView(t,{failRender:true})
  const fetch=t.mock.method(globalThis,'fetch',()=>assert.fail('unexpected Tripo call'))
  await startModel(lib,project,'b')
  assert.match((await waitForResult(lib,project,'failed')).error,/参考图生成失败/)
  assert.equal(cli.filter(call=>call.args.includes('--run')).length,1,'正视图失败就停，不再画侧视图')
  assert.equal(fetch.mock.callCount(),0)
})
test('retry after an incomplete upload reuses the finished front and side views',async t=>{
  const {lib,project}=fixture(t)
  const cli=mockSideView(t)
  let sideUploads=0,jobs=0
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if (url.endsWith('/files')) {
      const name=options.body.get('file').name
      if(name==='side.png' && ++sideUploads===1) return ok({})
      return ok({file_token:name})
    }
    assert.ok(url.endsWith('/generation/multiview-to-model'))
    jobs++
    return ok({task_id:'retried'})
  })
  await startModel(lib,project,'d')
  await waitForResult(lib,project,'failed')
  assert.equal(jobs,0)
  await startModel(lib,project,'b')
  await waitForResult(lib,project,'queued')
  assert.equal(jobs,1)
  assert.equal(sideUploads,2)
  assert.equal(cli.filter(call=>call.args.includes('--run')).length,2,'正视图、侧视图都只画一次')
})

test('官方 Tripo：H3.5 被以参数错误拒收（不建任务）时改用 H3.1 再提交一次；额度不足等其它错误不重试',async t=>{
  for (const [reject,expectModels,expected] of [
    [Response.json({code:1004,message:'model invalid'},{status:400}),['v3.5-20261108','v3.1-20260211'],'queued'],
    [Response.json({code:2010,message:'balance'},{status:402}),['v3.5-20261108'],'failed']]) {
    const {lib,project}=fixture(t)
    mockSideView(t)
    const models=[]
    t.mock.method(globalThis,'fetch',async(url,options)=>{
      if (url.endsWith('/files')) return ok({file_token:options.body.get('file').name})
      assert.ok(url.endsWith('/generation/multiview-to-model'),url)
      models.push(JSON.parse(options.body).model)
      return models.length===1 ? reject.clone() : ok({task_id:'fallback-task'})
    })
    await startModel(lib,project,'b')
    await waitForResult(lib,project,expected)
    assert.deepEqual(models,expectModels)
    if (expected==='queued') assert.equal(JSON.parse(readFileSync(join(lib.dir,'d','tripo.json'),'utf8')).model,'v3.1-20260211')
    t.mock.restoreAll()
  }
})

test('补救：沿用参考图重建不再画图；只重画一张；旧模型留在历史里可以恢复；高精度参数',async t=>{
  const {lib,project,design}=fixture(t)
  const cli=mockSideView(t)
  const dir=join(lib.dir,design.id),file=join(dir,'model.glb')
  const glb=text=>{const b=Buffer.alloc(20+text.length);b.write('glTF');b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.write(text,20);return b}
  let jobs=0
  const bodies=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(url.endsWith('/files'))return ok({file_token:options.body.get('file').name})
    if(url.endsWith('/generation/multiview-to-model')){bodies.push(JSON.parse(options.body));return ok({task_id:'job-'+(++jobs)})}
    const task=url.match(/\/tasks\/job-(\d)$/)
    if(task)return ok({status:'success',output:{model_url:'https://storage.example/'+task[1]+'.glb'}})
    return new Response(glb('model-'+url.match(/(\d)\.glb$/)[1]))
  })
  const runs=()=>cli.filter(call=>call.args.includes('--run')).length
  const done=async()=>{for(let i=0;i<150;i++){const s=modelStatus(lib,project,'d');if(s.status==='done'&&!['preparing'].includes(s.status)&&readFileSync(file).length)return s;await pause(50)}assert.fail('timeout')}
  const settle=async previous=>{for(let i=0;i<150;i++){const s=modelStatus(lib,project,'d');if(s.status==='done'&&s.revision!==previous)return s;await pause(50)}assert.fail('timeout')}
  await startModel(lib,project,'d')
  const first=await done()
  assert.equal(runs(),2);assert.deepEqual(first.views.sort(),['front','side']);assert.deepEqual(first.history,[])
  assert.equal(bodies[0].geometry_quality,undefined)
  // 两张都沿用：不画图，只重建
  await startModel(lib,project,'d',{regenerateFrom:first.revision,reuse:'both',quality:'detailed'})
  const second=await settle(first.revision)
  assert.equal(runs(),2,'沿用两张参考图，不再调用 LibTV 画图');assert.equal(jobs,2)
  assert.equal(bodies[1].geometry_quality,'detailed')
  assert.equal(second.history.length,1,'上一版进了历史')
  assert.equal(readFileSync(file).toString('utf8',20),'model-2')
  assert.ok(modelViews(lib,project,'d').front && modelViews(lib,project,'d').side,'新一次尝试里仍有两张参考图')
  // 沿用正视图，只重画侧视图
  await startModel(lib,project,'d',{regenerateFrom:second.revision,reuse:'front'})
  const third=await settle(second.revision)
  assert.equal(runs(),3,'只多画了一张');assert.equal(third.history.length,2)
  const create=cli.filter(call=>call.args[1]==='create').at(-1).args
  assert.match(create[2],/戒臂侧视图/)
  // 恢复第一版
  const oldest=third.history.at(-1)
  const restored=restoreModel(lib,project,'d',oldest)
  assert.equal(restored.status,'done');assert.notEqual(restored.revision,third.revision)
  assert.equal(readFileSync(file).toString('utf8',20),'model-1')
  assert.equal(modelStatus(lib,project,'d').history.length,2,'被换下的当前模型进了历史')
  assert.throws(()=>restoreModel(lib,project,'d',12345),{status:404})
})
