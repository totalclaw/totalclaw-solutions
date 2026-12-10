import test from 'node:test'
import assert from 'node:assert/strict'
import childProcess from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {randomUUID} from 'node:crypto'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {defaults,catalog,validateSpec,infoRows} from '../dist/catalog.mjs'
import {boardPrompt,designPrompt} from '../server/prompts.mjs'
import {hash,library,identity,createProject,generate,publicProjects,recover,deleteResult} from '../server/studio.mjs'
// 原图下载失败会自动重试；测试里不等待、不重试，失败直接交给断言
process.env.FORMA_DOWNLOAD_RETRY_MS=''

test('parameter tabs enforce their individual selection limits',()=>{
  assert.deepEqual(Object.keys(catalog),['类型','风格','版型','材质','工艺','镶嵌','尺寸'])
  for(const groups of Object.values(catalog))for(const g of groups){
    const spec={idea:'',choices:structuredClone(defaults)}
    spec.choices[g.field]=g.values.slice(0,g.limit)
    assert.deepEqual(validateSpec(spec),spec)
    spec.choices[g.field]=[...spec.choices[g.field],g.values[0]]
    assert.throws(()=>validateSpec(spec))
  }
  const spec={idea:'',choices:{...defaults,metal:['18K黄金','925银']}}
  assert.throws(()=>validateSpec(spec))
  assert.throws(()=>validateSpec({idea:'',choices:{...defaults,stone:['未配置宝石']}}))
})
test('prompts preserve group order, empty idea, stone fields and the fixed briefs',()=>{
  const spec={idea:'',choices:{...defaults,craft:['古法金'],detail:['花丝','浮雕'],layers:['镂空透空','高浮雕']}}
  const rows=Object.fromEntries(infoRows(spec))
  assert.equal(rows.工艺,'古法金、花丝、浮雕、镜面抛光、高亮边缘')
  assert.equal(rows.版型,'圆润饱满、镂空透空、高浮雕')
  for(const prompt of [designPrompt(spec),boardPrompt(spec)]){
    for(const [k,v] of Object.entries(rows))assert.ok(prompt.includes(k+'：'+v))
    assert.match(prompt,/【用户输入】\n无/)
  }
  assert.match(designPrompt(spec),/【负面提示词】/)
  assert.match(boardPrompt(spec),/戒孔不可见/)
})
test('four designs run in two pairs and one proposal uses the chosen historical design',async t=>{
  const root=mkdtempSync(join(tmpdir(),'forma-workflow-'))
  const log=[]
  let failDownload=false
  const waiting=new Map()
  const submissions=new Map(),finishes=new Map(),nodeImages=new Map()
  const env={LIBTV_TOKEN:'fixture-token',LIBTV_CONFIG_DIR:root}
  const model='doubao-seedream-5-5'
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const body=JSON.parse(options.body)
    const ok=data=>Response.json({code:0,data})
    if(url.endsWith('/create')){
      assert.equal(log.filter(args=>args[1]==='create' && args[0]==='node').length,4)
      assert.equal(body.model,model);assert.equal(body.params.model,model)
      assert.equal(body.provider,'Seedream');assert.equal(body.params.count,1)
      assert.equal(body.params.quality,'3K');assert.equal(body.params.ratio,'4:3')
      assert.equal(body.metadata.project_id,'test-canvas')
      submissions.set(body.metadata.node_id,body)
      return ok({taskId:'task-'+body.metadata.node_id})
    }
    assert.ok(url.endsWith('/progress'))
    const [taskId]=body.taskIds
    await new Promise(resolve=>finishes.set(taskId,resolve))
    return ok({progresses:[{taskId,status:2,taskResult:{images:[{previewPath:'https://example.test/'+taskId+'.jpg',width:3072,height:2304}]}}]})
  })
  const mock=t.mock.method(childProcess,'execFile',(_file,args,_opts,cb)=>{
    log.push(args)
    let out={}
    let err
    if(args[0]==='account')out={user:{uuid:'test-owner',nickname:'测试用户'},teamId:0}
    if(args[0]==='project')out={projectMeta:{uuid:'test-canvas'}}
    if(args[0]==='node'&&args[1]==='create')out={newNodeKey:'node-'+log.length}
    else if(args[0]==='node'&&args.includes('-u')){
      assert.deepEqual(args.slice(0,-1),['node',args[1],'-p','test-canvas','-u'])
      const assigned=JSON.parse(args.find(arg=>arg.startsWith('url=')).slice(4))
      assert.deepEqual(assigned,['https://example.test/task-'+args[1]+'.jpg'])
      nodeImages.set(args[1],assigned[0])
    }
    else if(args.includes('--run'))out={taskId:'test-run',status:2}
    else if(args[0]==='node')out={nodeKey:args[1],data:{taskInfo:{status:2}}}
    if(args[0]==='download'){
      if(failDownload)err=Error('test transfer interruption')
      else copyFileSync(new URL('../dist/assets/ring-b.jpg',import.meta.url),join(args[args.indexOf('-o')+1],'result.jpg'))
    }
    if(args.includes('--run'))waiting.set(args[1],()=>cb(err,JSON.stringify(out),''))
    else queueMicrotask(()=>cb(err,JSON.stringify(out),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports();rmSync(root,{recursive:true,force:true})})
  const drain=()=>new Promise(resolve=>setImmediate(resolve))
  const account=await identity({})
  const lib=library(root,account.owner)
  const request={name:'戒指专案',requestId:randomUUID()}
  const project=await createProject(lib,account,{},request)
  assert.equal(project.canvas,'test-canvas')
  assert.equal((await createProject(lib,account,{},request)).id,project.id)
  assert.equal(log.filter(a=>a[0]==='project').length,1)
  const spec={idea:'原始构想',choices:structuredClone(defaults)}
  const input={kind:'design',requestId:randomUUID(),spec}
  const legacyBatch=randomUUID()
  const oldItems=['A','B'].map(suffix=>({id:randomUUID(),kind:'design',status:'done',batch:legacyBatch,round:1,
    title:'第 1 组 · 方案 '+suffix,node:'old-'+suffix,spec:structuredClone(spec)}))
  project.items.push(...oldItems)
  const designs=generate(lib,project,input,env)
  assert.deepEqual(generate(lib,project,input,{}),designs)
  assert.deepEqual(generate(lib,project,{...input,requestId:legacyBatch},{}),oldItems)
  await drain()
  const [aDesign,bDesign,cDesign,dDesign]=designs
  assert.deepEqual([...submissions.keys()],[aDesign.node,bDesign.node])
  assert.deepEqual(designs.map(i=>i.status),['generating','generating','queued','queued'])
  await assert.rejects(deleteResult(lib,project,designs[0].id,{}),{status:409})
  for (const item of [bDesign,aDesign,dDesign,cDesign]) {
    const body=submissions.get(item.node)
    assert.equal(body.requestId,item.id)
    assert.equal(body.params.prompt,designPrompt(item.spec))
    finishes.get(item.remoteTaskId)()
    await drain()
    assert.equal(item.status,'done')
    assert.ok(nodeImages.has(item.node))
    assert.equal(item.remoteTaskId,'task-'+item.node)
    if(item===bDesign)assert.deepEqual([...submissions.keys()],[aDesign.node,bDesign.node])
    if(item===aDesign){
      assert.deepEqual([...submissions.keys()],designs.map(i=>i.node))
      assert.deepEqual(designs.map(i=>i.status),['done','done','generating','generating'])
    }
  }
  assert.deepEqual(designs.map(i=>i.status),['done','done','done','done'])
  assert.deepEqual(designs.map(i=>i.title),['第 2 组 · 方案 A','第 2 组 · 方案 B','第 2 组 · 方案 C','第 2 组 · 方案 D'])
  assert.equal(new Set(designs.map(i=>i.node)).size,4)
  assert.deepEqual(publicProjects(lib)[0].items.map(i=>i.id),[...designs,...oldItems].map(i=>i.id))
  const renders=log.filter(a=>a[0]==='node'&&a[1]==='create')
  assert.equal(renders.length,4)
  for(const a of renders)for(const v of ['model=Seedream 5.5','quality=3K','ratio=4:3','count=1','test-canvas'])assert.ok(a.includes(v))
  spec.idea='后来输入的新构想'
  spec.choices.stone=['红宝石']
  const chosen=oldItems[1]
  const boardRequest={kind:'board',requestId:randomUUID(),source:chosen.id,spec}
  const [board]=generate(lib,project,boardRequest,{})
  await assert.rejects(deleteResult(lib,project,chosen.id,{}),{status:409})
  assert.deepEqual(generate(lib,project,{...boardRequest,requestId:randomUUID()},{}),[board])
  assert.throws(()=>generate(lib,project,{...boardRequest,source:designs[2].id},{}))
  await drain()
  const a=log.filter(v=>v[1]==='create'&&v[0]==='node').at(-1)
  assert.equal(a[a.indexOf('--left')+1],chosen.node)
  const settings=a.flatMap((value,index)=>value==='-s'?[a[index+1]]:[])
  assert.deepEqual(settings.sort(),['model=Lib Image 2.6 Pro','modeType=image2image','ratio=3:4','quality=medium','resolution=2K','count=1'].sort())
  assert.ok(a[a.indexOf('--prompt')+1].includes('原始构想'))
  assert.ok(!a[a.indexOf('--prompt')+1].includes('后来输入的新构想'))
  failDownload=true;waiting.get(board.node)();await drain()
  assert.equal(board.status,'recoverable')
  failDownload=false;await recover(lib,project,board,{})
  assert.equal(board.status,'done')
  assert.deepEqual(generate(lib,project,{...boardRequest,requestId:randomUUID()},{}),[board])
  assert.deepEqual(project.items.filter(i=>i.kind==='board').map(i=>i.source),[chosen.id])
  assert.equal(log.filter(a=>a.includes('--run')).length,1)
  assert.deepEqual(publicProjects(library(root,'other-person')),[])
  assert.throws(()=>generate(lib,{...project,items:[]},{kind:'board',requestId:randomUUID(),source:designs[0].id},{}))
  assert.equal(publicProjects(lib)[0].items.length,7)

})

test('a failed node keeps its pair position and later batches in the project wait their turn',async t=>{
  const root=mkdtempSync(join(tmpdir(),'forma-design-pairs-'))
  const env={LIBTV_TOKEN:'fixture-token',LIBTV_CONFIG_DIR:root}
  const finish=new Map()
  const cli=t.mock.method(childProcess,'execFile',(_file,args,_opts,cb)=>{
    const name=args[2]
    const out=args[0]==='account'?{user:{uuid:'test-owner'},teamId:0}:{newNodeKey:name}
    const err=name?.startsWith('第 1 组 · 方案 B')?Error('node creation failed'):null
    queueMicrotask(()=>cb(err,JSON.stringify(out),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{cli.mock.restore();syncBuiltinESMExports();rmSync(root,{recursive:true,force:true})})
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const body=JSON.parse(options.body)
    if(url.endsWith('/power/calculator'))return Response.json({code:0,data:{power:0}})
    if(url.endsWith('/create'))return Response.json({code:0,data:{taskId:body.metadata.node_id}})
    assert.ok(url.endsWith('/progress'))
    const [taskId]=body.taskIds
    await new Promise(resolve=>finish.set(taskId,resolve))
    return Response.json({code:0,data:{progresses:[{taskId,status:3}]}})
  })
  const lib=library(root,(await identity(env)).owner)
  const project={id:randomUUID(),canvas:'canvas',items:[]}
  lib.data.push(project)
  const batch=()=>generate(lib,project,{kind:'design',requestId:randomUUID(),spec:{idea:'',choices:defaults}},env)
  const first=batch(),second=batch()
  const drain=()=>new Promise(resolve=>setImmediate(resolve))
  await drain()
  assert.deepEqual([...finish.keys()],[first[0].node])
  assert.equal(first[1].status,'failed')
  await assert.rejects(deleteResult(lib,project,second[0].id,env),{status:409})
  finish.get(first[0].node)()
  await drain()
  assert.deepEqual(first.map(i=>i.status),['failed','failed','generating','generating'])
  assert.ok(second.every(i=>i.status==='queued'))
  finish.get(first[2].node)()
  await drain()
  assert.equal(finish.size,3)
  finish.get(first[3].node)()
  await drain()
  assert.deepEqual(second.map(i=>i.status),['generating','generating','queued','queued'])
  for(const pair of [second.slice(0,2),second.slice(2)]){
    for(const item of pair)finish.get(item.node)()
    await drain()
  }
  assert.ok(second.every(i=>i.status==='failed'))
})

test('empty image nodes are checked for free; only an explicitly confirmed still-empty node is submitted',async t=>{
  const root=mkdtempSync(join(tmpdir(),'forma-reconcile-'))
  const lib=library(root,hash('test-owner/0'))
  const env={LIBTV_TOKEN:'fixture-token',LIBTV_CONFIG_DIR:root}
  const items=['A','B','C'].map(key=>({id:randomUUID(),node:key,kind:'design',status:'recoverable',spec:{idea:'',choices:defaults}}))
  t.mock.method(globalThis,'fetch',async url=>{
    assert.ok(url.endsWith('/power/calculator'))
    return Response.json({code:0,data:{power:0}})
  })
  const project={id:randomUUID(),canvas:'canvas',items}
  lib.data.push(project)
  const nodes=new Map(items.map(item=>[item.node,{url:[]}]))
  const runs=[],downloads=[]
  const mock=t.mock.method(childProcess,'execFile',(_file,args,_opts,cb)=>{
    const id=args[1]
    let result={}
    if(args[0]==='account')result={user:{uuid:'test-owner'},teamId:0}
    else if(args.includes('--run')){
      runs.push(id)
      result={taskId:'regenerated-'+id,status:2}
    }else if(args[0]==='download'){
      downloads.push(args[args.indexOf('-n')+1])
      copyFileSync(new URL('../dist/assets/ring-b.jpg',import.meta.url),join(args[args.indexOf('-o')+1],'result.jpg'))
    }else result={nodeKey:id,data:nodes.get(id)}
    queueMicrotask(()=>cb(null,JSON.stringify(result),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports();rmSync(root,{recursive:true,force:true})})
  const [a,b,c]=items
  c.remoteTaskId='existing-task'
  for(const item of items)await recover(lib,project,item,{})
  assert.deepEqual(items.map(i=>i.status),['missingResult','missingResult','recoverable'])
  assert.deepEqual([runs,downloads],[[],[]])
  await assert.rejects(recover(lib,project,c,{},true),{status:409})
  nodes.set('A',{url:['https://example.test/existing.jpg']})
  await recover(lib,project,a,{},true)
  assert.equal(a.status,'done')
  assert.deepEqual(runs,[])
  await Promise.all([recover(lib,project,b,env,true),recover(lib,project,b,env,true)])
  assert.deepEqual(runs,['B'])
  assert.deepEqual(downloads,['A','B'])
  assert.equal(b.status,'done')
})

test('lost design receipt is recovered by request, canvas and node without resubmission',async t=>{
  const root=mkdtempSync(join(tmpdir(),'forma-design-receipt-'))
  const env={LIBTV_TOKEN:'fixture-token',LIBTV_CONFIG_DIR:root}
  const mock=t.mock.method(childProcess,'execFile',(_file,args,_opts,cb)=>{
    let out={}
    if(args[0]==='account')out={user:{uuid:'test-owner'},teamId:0}
    else if(args[0]==='download')copyFileSync(new URL('../dist/assets/ring-b.jpg',import.meta.url),join(args.at(-1),'found.jpg'))
    else {
      assert.equal(args[1],'chosen-node')
      assert.ok(args.includes('url=["https://example.test/chosen.jpg"]'))
    }
    queueMicrotask(()=>cb(null,JSON.stringify(out),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports();rmSync(root,{recursive:true,force:true})})
  const owner=await identity(env),lib=library(root,owner.owner)
  const item={id:randomUUID(),designRequestId:randomUUID(),node:'chosen-node',kind:'design',status:'recoverable',created:Date.now()}
  const project={id:randomUUID(),canvas:'canvas',items:[item]}
  lib.data.push(project)
  const task=(id,canvas,node)=>({taskId:id,requestId:item.designRequestId,taskParams:JSON.stringify({metadata:{project_id:canvas,node_id:node}})})
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const ok=data=>Response.json({code:0,data})
    if(url.includes('/list?'))return ok({total:3,tasks:[task('wrong','canvas','other'),task('wrong','other','chosen-node'),task('right','canvas','chosen-node')]})
    assert.ok(url.endsWith('/progress'))
    assert.deepEqual(JSON.parse(options.body).taskIds,['right'])
    return ok({progresses:[{taskId:'right',status:2,taskResult:{images:[{previewPath:'https://example.test/chosen.jpg'}]}}]})
  })
  await recover(lib,project,item,env)
  assert.equal(item.remoteTaskId,'right')
  assert.equal(item.status,'done')
})

test('a completed task with an interrupted canvas update recovers only its own original image',async t=>{
  const root=mkdtempSync(join(tmpdir(),'forma-design-sync-'))
  const env={LIBTV_TOKEN:'fixture-token',LIBTV_CONFIG_DIR:root}
  const url='https://example.test/completed.jpg'
  let nodeUrl='https://example.test/other.jpg',applyUpdate=false,downloads=0
  const mock=t.mock.method(childProcess,'execFile',(_file,args,_opts,cb)=>{
    let out={},err
    if(args[0]==='account')out={user:{uuid:'test-owner'},teamId:0}
    else if(args[0]==='download'){
      assert.equal(nodeUrl,url)
      downloads++
      copyFileSync(new URL('../dist/assets/ring-b.jpg',import.meta.url),join(args.at(-1),'result.jpg'))
    }else if(args.includes('-u')){
      assert.deepEqual(args,['node','target','-p','canvas','-u','url='+JSON.stringify([url])])
      if(applyUpdate)nodeUrl=url
      err=Error('interrupted response')
    }else{
      assert.deepEqual(args,['node','target','-p','canvas'])
      out={nodeKey:'target',data:{url:[nodeUrl]}}
    }
    queueMicrotask(()=>cb(err,JSON.stringify(out),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports();rmSync(root,{recursive:true,force:true})})
  const account=await identity(env),lib=library(root,account.owner)
  const item={id:randomUUID(),designRequestId:randomUUID(),remoteTaskId:'completed',node:'target',kind:'design',status:'recoverable'}
  const project={id:randomUUID(),canvas:'canvas',items:[item]}
  lib.data.push(project)
  t.mock.method(globalThis,'fetch',async(endpoint,options)=>{
    assert.ok(endpoint.endsWith('/progress'))
    assert.deepEqual(JSON.parse(options.body).taskIds,['completed'])
    return Response.json({code:0,data:{progresses:[{taskId:'completed',status:2,taskResult:{images:[{previewPath:url}]}}]}})
  })
  await assert.rejects(recover(lib,project,item,env),/图片地址尚未同步/)
  assert.equal(downloads,0)
  assert.equal(item.status,'recoverable')
  applyUpdate=true
  await recover(lib,project,item,env)
  await recover(lib,project,item,env)
  assert.equal(downloads,1)
  assert.equal(item.status,'done')
  assert.equal(item.file,'result.jpg')
})

test('delete a single canvas node and its local files, including retries after an interrupted response',async t=>{
  const root=mkdtempSync(join(tmpdir(),'forma-delete-'))
  const lib=library(root,'fixture-owner')
  const project={id:randomUUID(),canvas:'mock-canvas',items:[]}
  lib.data.push(project)
  const remote=new Map()
  function fixture(kind,source){
    const id=randomUUID(),node=randomUUID()
    const item={id,node,kind,source,title:kind==='design'?'方案 A':'方案 A · 参数提案',status:'done',file:'result.jpg'}
    remote.set(node,{id:node,type:'image',name:item.title+' · '+id.slice(0,8)})
    project.items.unshift(item)
    mkdirSync(join(lib.dir,id))
    writeFileSync(join(lib.dir,id,item.file),'test image')
    return item
  }
  const source=fixture('design')
  const first=fixture('board',source.id),second=fixture('board',source.id)
  lib.save()
  const log=[]
  let scope='all',failDelete=false,loseReceipt=false,loseVerification=false,offline=false
  const mock=t.mock.method(childProcess,'execFile',(_file,args,_opts,cb)=>{
    log.push(args)
    assert.equal(args[0],'node')
    assert.equal(args.at(-1),project.canvas)
    let result={},error
    if(args[1]==='list'){
      if(offline)error=Error('offline')
      result={projectUuid:project.canvas,scope,count:remote.size,nodes:[...remote.values()]}
    }else{
      assert.equal(args[1],'delete')
      if(failDelete)error=Error('remote refused delete')
      else {
        remote.delete(args[2])
        if(loseReceipt)error=Error('lost response')
        if(loseVerification)offline=true
      }
    }
    queueMicrotask(()=>cb(error,JSON.stringify(result),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports();rmSync(root,{recursive:true,force:true})})
  const stored=()=>JSON.parse(readFileSync(join(lib.dir,'projects.json'),'utf8'))[0].items
  const hasFile=item=>existsSync(join(lib.dir,item.id,item.file))
  await assert.rejects(deleteResult(lib,project,'../',{}))
  await deleteResult(lib,{...project,items:[]},first.id,{})
  assert.equal(log.length,0)

  scope='group'
  await assert.rejects(deleteResult(lib,project,first.id,{}),{status:502})
  assert.ok(hasFile(first))
  assert.equal(log.filter(a=>a[1]==='delete').length,0)
  scope='all';failDelete=true
  await assert.rejects(deleteResult(lib,project,first.id,{}))
  assert.ok(stored().some(i=>i.id===first.id))
  assert.ok(hasFile(first) && remote.has(first.node))
  failDelete=false;loseReceipt=true;loseVerification=true
  await assert.rejects(deleteResult(lib,project,first.id,{}))
  assert.ok(stored().find(i=>i.id===first.id).deletePending)
  assert.ok(hasFile(first) && !remote.has(first.node))
  offline=false;loseVerification=false
  await Promise.all([deleteResult(lib,project,first.id,{}),deleteResult(lib,project,first.id,{})])
  assert.deepEqual(stored().map(i=>i.id),[second.id,source.id])
  assert.equal(second.version,2)
  assert.ok(!existsSync(join(lib.dir,first.id)) && hasFile(second) && hasFile(source))
  const logSize=log.length
  await deleteResult(lib,project,first.id,{})
  assert.equal(log.length,logSize)
  await deleteResult(lib,project,source.id,{})
  assert.deepEqual(stored().map(i=>i.id),[second.id])
  assert.ok(!hasFile(source) && hasFile(second) && remote.has(second.node))
  assert.deepEqual(log.filter(a=>a[1]==='delete').map(a=>a[2]),[first.node,first.node,source.node])
})
