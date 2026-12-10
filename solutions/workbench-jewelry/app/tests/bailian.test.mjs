// 阿里云百炼上的 Tripo 3D：密钥验证与切换、LibTV 原图直传 / 临时存储兜底、异步任务查询与模型下载
import test from 'node:test'
import assert from 'node:assert/strict'
import childProcess from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {existsSync,mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as pause} from 'node:timers/promises'
// 原图下载失败会自动重试；测试里不等待、不重试，失败直接交给断言
process.env.FORMA_DOWNLOAD_RETRY_MS=''
// 百炼任务默认 10 秒查一次；测试里缩短，并且不让终端里的 DASHSCOPE_API_KEY 混进来
process.env.FORMA_BAILIAN_POLL_MS='40'
const {configureTripo,hasTripoKey,modelProviderState,revealPersonalTripoKey,startModel,modelStatus,modelPath}=await import('../server/tripo.mjs')

const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),Buffer.from('png fixture')])
function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'forma-bailian-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const design={id:'d',node:'design-node',kind:'design',status:'done',file:'one.png',mime:'image/png'}
  mkdirSync(join(dir,'d'));writeFileSync(join(dir,'d','one.png'),png)
  return {lib:{dir},project:{canvas:'canvas-1',items:[design]},design}
}
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}})
function glb() {
  const meta=Buffer.from('{"asset":{"version":"2.0"}} ')
  const out=Buffer.alloc(20+meta.length)
  out.write('glTF');out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8)
  out.writeUInt32LE(meta.length,12);out.write('JSON',16);meta.copy(out,20)
  return out
}
/** 假 LibTV CLI：建侧视图节点、跑节点、下载；查询节点时返回节点的 CDN 地址 */
function mockLibtv(t) {
  const calls=[]
  const mock=t.mock.method(childProcess,'execFile',(_bin,args,_options,callback)=>{
    calls.push(args)
    let result
    if (args[0]==='node' && args[1]==='create') result={newNodeKey:args[2].includes('正视图')?'front-node':'side-node'}
    else if (args.includes('--run')) result={status:2}
    else if (args[0]==='download') {writeFileSync(join(args[args.indexOf('-o')+1],'side.png'),png);result={}}
    else if (args[0]==='node') result={nodeKey:args[1],data:{url:['https://cdn.libtv.example/'+args[1]+'.png']}}
    else throw Error('Unexpected LibTV command '+args.join(' '))
    queueMicrotask(()=>callback(null,JSON.stringify(result),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports()})
  return calls
}
async function waitFor(lib,project,expected) {
  for (let i=0;i<200;i++) {
    const state=modelStatus(lib,project,'d')
    if (state.status===expected) return state
    if (state.status==='failed') assert.fail('failed: '+state.error)
    await pause(25)
  }
  assert.fail('timed out waiting for '+expected)
}

test('百炼密钥：查询不存在的任务验证（不计费），无效密钥不保存；保存后切换为当前建模服务，原生密钥保留',async t=>{
  const {lib}=fixture(t)
  writeFileSync(join(lib.dir,'tripo-key.txt'),'native-tripo-credential')
  const seen=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    seen.push({url,auth:options.headers.Authorization})
    if (options.headers.Authorization==='Bearer sk-bad-key-000000') return json({code:'InvalidApiKey',message:'Invalid API-key provided.'},401)
    return json({code:'InvalidParameter',message:'task not found'},400)
  })
  assert.deepEqual(modelProviderState(lib),{active:'tripo',workspace:'',tripo:true,bailian:false})
  await assert.rejects(configureTripo(lib,'sk-bad-key-000000',false,{provider:'bailian'}),{status:401,message:/百炼 API Key 无效/})
  assert.ok(!existsSync(join(lib.dir,'bailian-key.txt')))
  await assert.rejects(configureTripo(lib,'sk-good-key-11111',false,{provider:'bailian',workspace:'evil.com/x'}),/业务空间 ID/)
  // 业务空间密钥带点号（sk-ws-H.XXXX.XXXX.<签名>）：形状检查要放行，交给百炼验证
  await configureTripo(lib,'sk-ws-H.TEST.SMU1.MEUCIQ-abc_def',false,{provider:'bailian'})
  assert.equal(revealPersonalTripoKey(lib,'bailian'),'sk-ws-H.TEST.SMU1.MEUCIQ-abc_def')
  await assert.rejects(configureTripo(lib,'has space key 12345',false,{provider:'bailian'}),/请输入完整的阿里云百炼 API Key/)
  await configureTripo(lib,'sk-good-key-11111',false,{provider:'bailian',workspace:'ws-abc123'})
  assert.match(seen.at(-1).url,/^https:\/\/ws-abc123\.cn-beijing\.maas\.aliyuncs\.com\/api\/v1\/tasks\/[0-9a-f-]{36}$/)
  assert.deepEqual(modelProviderState(lib),{active:'bailian',workspace:'ws-abc123',tripo:true,bailian:true})
  assert.equal(hasTripoKey(lib),true)
  assert.equal(revealPersonalTripoKey(lib,'bailian'),'sk-good-key-11111')
  assert.equal(revealPersonalTripoKey(lib),'native-tripo-credential')
})

test('切回 Tripo 官方：用已保存的原生密钥验证后切换，百炼密钥保留',async t=>{
  const {lib}=fixture(t)
  writeFileSync(join(lib.dir,'tripo-key.txt'),'native-tripo-credential')
  writeFileSync(join(lib.dir,'bailian-key.txt'),'sk-saved-bailian-1')
  writeFileSync(join(lib.dir,'model-provider.json'),JSON.stringify({provider:'bailian',workspace:''}))
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(url,'https://openapi.tripo3d.com/v3/account/balance')
    return json({code:0,data:{balance:1}})
  })
  await configureTripo(lib,undefined,true,{provider:'tripo'})
  assert.deepEqual(modelProviderState(lib),{active:'tripo',workspace:'',tripo:true,bailian:true})
})

test('百炼建模：LibTV 原图可公开读取时直接给地址，正视图 + 左视图提交，查询到完成后下载 PBR 模型',async t=>{
  const {lib,project}=fixture(t)
  writeFileSync(join(lib.dir,'bailian-key.txt'),'sk-bailian-test-1')
  writeFileSync(join(lib.dir,'model-provider.json'),JSON.stringify({provider:'bailian',workspace:''}))
  const cli=mockLibtv(t), model=glb(), calls=[], submitted=[]
  let polls=0
  t.mock.method(globalThis,'fetch',async(url,options={})=>{
    calls.push(url)
    if (url.startsWith('https://cdn.libtv.example/')) {
      assert.equal(options.headers.Range,'bytes=0-31');assert.equal(options.headers.Authorization,undefined)
      return new Response(png)
    }
    if (url==='https://dashscope.aliyuncs.com/api/v1/services/aigc/video-generation/3d-generation') {
      submitted.push(JSON.parse(options.body).model)
      // 百炼还没上架 H3.5：提交即拒收，不建任务
      if (JSON.parse(options.body).model==='Tripo/Tripo-H3.5') return json({request_id:'r0',code:'InvalidParameter',message:'Model not exist.'},400)
      assert.equal(options.headers['X-DashScope-Async'],'enable')
      assert.equal(options.headers['X-DashScope-OssResourceResolve'],undefined,'直接用公开地址时不需要解析 oss://')
      assert.equal(options.headers.Authorization,'Bearer sk-bailian-test-1')
      const body=JSON.parse(options.body)
      assert.equal(body.model,'Tripo/Tripo-H3.1')
      assert.deepEqual(body.input.images,[{type:'png',file_token:'https://cdn.libtv.example/front-node.png'},{type:'png',file_token:'https://cdn.libtv.example/side-node.png'},{},{}])
      assert.deepEqual(body.parameters,{texture:true,pbr:true,texture_quality:'standard',orientation:'align_image'})
      return json({request_id:'r1',output:{task_id:'bl-task-1',task_status:'PENDING'}})
    }
    if (url==='https://dashscope.aliyuncs.com/api/v1/tasks/bl-task-1') {
      polls++
      return polls===1 ? json({output:{task_id:'bl-task-1',task_status:'RUNNING'}})
        : json({output:{task_id:'bl-task-1',task_status:'SUCCEEDED',results:[{model_url:'https://oss.example/plain.glb',pbr_model_url:'https://oss.example/pbr.glb'}]}})
    }
    assert.equal(url,'https://oss.example/pbr.glb')
    return new Response(model)
  })
  const first=await startModel(lib,project,'d',{env:{}})
  assert.equal(first.status,'preparing')
  const running=await waitFor(lib,project,'running')
  assert.ok(running.progress>=10 && running.progress<=95,'百炼没有进度值，按已用时间估')
  const record=JSON.parse(readFileSync(join(lib.dir,'d','tripo.json'),'utf8'))
  assert.equal(record.provider,'bailian');assert.equal(record.taskId,'bl-task-1')
  assert.deepEqual(submitted,['Tripo/Tripo-H3.5','Tripo/Tripo-H3.1'],'先试 H3.5，百炼没有时退回 H3.1')
  assert.equal(record.model,'Tripo/Tripo-H3.1')
  await waitFor(lib,project,'done')
  assert.deepEqual(readFileSync(modelPath(lib,project,'d')),model)
  assert.ok(cli.some(args=>args[0]==='node' && args[1]==='front-node' && args.includes('-p')),'正面传生成的正视图，不是款式原图')
  assert.equal(calls.filter(u=>u.includes('/uploads')).length,0,'公开地址可用时不走临时存储')
})

test('百炼建模：LibTV 地址取不到时改传百炼临时存储，提交时带 oss:// 解析头',async t=>{
  const {lib,project}=fixture(t)
  writeFileSync(join(lib.dir,'bailian-key.txt'),'sk-bailian-test-2')
  writeFileSync(join(lib.dir,'model-provider.json'),JSON.stringify({provider:'bailian',workspace:''}))
  mockLibtv(t)
  const uploads=[]
  t.mock.method(globalThis,'fetch',async(url,options={})=>{
    if (url.startsWith('https://cdn.libtv.example/')) return new Response('forbidden',{status:403})
    if (url.startsWith('https://dashscope.aliyuncs.com/api/v1/uploads?action=getPolicy&model=Tripo%2FTripo-H3.')) {
      return json({data:{upload_host:'https://dashscope-file.oss.example',upload_dir:'dashscope-instant/u/2026-12-09/x',oss_access_key_id:'id',signature:'sig',policy:'pol',x_oss_object_acl:'private',x_oss_forbid_overwrite:'true'}})
    }
    if (url==='https://dashscope-file.oss.example') {
      const form=options.body
      assert.equal(form.get('OSSAccessKeyId'),'id');assert.equal(form.get('policy'),'pol')
      assert.deepEqual([...form.keys()].at(-1),'file','file 必须是最后一个字段')
      uploads.push(form.get('key'))
      return new Response('',{status:200})
    }
    if (url.endsWith('/3d-generation')) {
      if (JSON.parse(options.body).model==='Tripo/Tripo-H3.5') return json({code:'InvalidParameter',message:'Model not exist.'},400)
      assert.equal(options.headers['X-DashScope-OssResourceResolve'],'enable')
      const images=JSON.parse(options.body).input.images
      assert.deepEqual(images.slice(0,2).map(i=>i.file_token),uploads.slice(-2).map(k=>'oss://'+k),'换模型后用重新上传的那两张')
      return json({output:{task_id:'bl-task-2',task_status:'PENDING'}})
    }
    if (url.endsWith('/tasks/bl-task-2')) return json({output:{task_status:'FAILED',code:'InvalidParameter',message:'image too small'}})
    assert.fail('unexpected '+url)
  })
  await startModel(lib,project,'d',{env:{}})
  let state
  for (let i=0;i<200;i++) {state=modelStatus(lib,project,'d');if (state.status==='failed') break;await pause(25)}
  assert.equal(state.status,'failed')
  assert.match(state.error,/百炼建模失败：image too small/)
  assert.equal(uploads.length,2,'上一条测试已记下百炼没有 H3.5，一小时内直接用 H3.1，不多传一遍')
  assert.ok(uploads.every(k=>k.startsWith('dashscope-instant/u/2026-12-09/x/')))
})

test('百炼任务失败原因：没开通 Tripo 给出开通步骤，其它原因附原文',async t=>{
  const {pollBailian}=await import('../server/bailian.mjs')
  const replies={
    'not-open':{task_status:'FAILED',message:'The product is not activated, please confirm that you have activated products and try again after activation.'},
    other:{task_status:'FAILED',code:'InvalidParameter',message:'image too small'}}
  t.mock.method(globalThis,'fetch',async url=>json({output:replies[String(url).split('/').at(-1)]}))
  const cred={key:'sk-test-000000000000'}
  const off=await pollBailian(cred,'not-open')
  assert.equal(off.status,'failed')
  assert.match(off.error,/还没有开通 Tripo 3D.*立即开通.*模型授权/)
  assert.equal((await pollBailian(cred,'other')).error,'阿里云百炼建模失败：image too small')
})

test('百炼模型顺序：先 H3.5 后 H3.1；记下 H3.5 不存在后一小时内只用 H3.1，过后再试',async()=>{
  const {BAILIAN_MODELS,bailianModels,markBailianModelMissing,bailianModelMissing}=await import('../server/bailian.mjs')
  assert.deepEqual(BAILIAN_MODELS,['Tripo/Tripo-H3.5','Tripo/Tripo-H3.1'])
  const now=Date.now()+10*3600000
  markBailianModelMissing('Tripo/Tripo-H3.5',now)
  assert.deepEqual(bailianModels(now+1000),['Tripo/Tripo-H3.1'])
  assert.deepEqual(bailianModels(now+3600001),BAILIAN_MODELS)
  assert.ok(bailianModelMissing({code:'InvalidParameter',detail:'Model not exist.'}))
  assert.ok(!bailianModelMissing({code:'InvalidParameter',detail:'input must contain prompt, image, or images'}))
})
