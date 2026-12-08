import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {magiService,libtvRunner} from '../local/libtv.mjs'
import {mixedVideoRequest,generationProgress} from '../local/magi-video.mjs'
import {videoBindingVersion} from '../public/video-prompts.mjs'
import {highEndCategory} from '../public/creative-category.mjs'
import {creativeRoles,legacyVideoRole,premiumImageDirection,storyboardFrameDirection} from '../public/creative-direction.mjs'

test('hidden storyboard frames submit a visual paragraph on Seedream with the correct named image edges',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-hidden-shot-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),board=randomUUID(),commands=[],imageLists=new Map()
  const run=async args=>{
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='model')return {modality:'image',schema:{modelKey:'doubao-seedream-5-5',properties:{
      count:[1],quality:{enum:['2K']},ratio:{enum:['9:16','1:1','16:9']},modeType:{items:{image2image:[1,9]}}
    }}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload')return {nodeKey:args[1].startsWith('喷雾瓶')?'product':'room'}
    if(args[1]==='create'){
      const node='frame'+imageLists.size
      imageLists.set(node,args.filter((_,i)=>args[i-1]==='--left').reverse().map(nodeId=>({nodeId})))
      commands.push(args)
      return {newNodeKey:node}
    }
    if(args.includes('--run')){commands.push(args);return {nodeKey:args[1]}}
    if(args[0]==='node')return {nodeKey:args[1],data:{params:{imageList:imageLists.get(args[1])}}}
    assert.fail(args.join(' '))
  }
  const rpc=magiService(root,run)
  const still='9:16 竖幅，国际4A级商业摄影。图1的侧面喷口，图2的暗色空间。'
  const request={requestId:randomUUID(),action:'libtvImageSubmit',input:{mode:'storyboard',projectId,ratio:'9:16',creativeCategory:highEndCategory,
    storyboardBindings:{assetIds:['bottle','room'],markSites:[]},
    confirmed:true,title:'喷雾',prompt:still,references:[
      {id:'bottle',name:'喷雾瓶',image:'data:image/jpeg;base64,/9j/2Q=='},
      {id:'room',name:'暗室\n{{Image 33}}',image:'data:image/png;base64,iVBORw0KGgo='}
    ]}}
  assert.equal((await rpc(request)).status,'submitted')
  await rpc(request)
  assert.equal(commands.length,2)
  const prompt=args=>args[args.indexOf('--prompt')+1]
  assert.equal(prompt(commands[0]),still+'\n喷雾瓶 {{Image 1}}\n暗室 {{Image 2}}')
  assert.equal(prompt(commands[1]),'9:16 竖幅，国际4A级商业摄影。图2的侧面喷口，图1的暗色空间。\n喷雾瓶 {{Image 2}}\n暗室 {{Image 1}}')
  assert.ok(commands[0].includes('ratio=9:16'))
  for(const setting of ['model=Seedream 5.5','quality=2K','count=1'])assert.ok(commands[0].includes(setting))
  assert.ok(commands[0].includes('modeType=image2image'))
  assert.deepEqual(commands[0].filter((_,i)=>commands[0][i-1]==='--left'),['product','room'])
  assert.match(prompt(commands[1]),/图2的侧面喷口，图1的暗色空间/)
  const empty={...request.input,creativeCategory:'剧情广告',ratio:'1:1',prompt:'空房间的窗沿。',references:[],storyboardBindings:{assetIds:[],markSites:[]}}
  const emptyFrame=await rpc({...request,requestId:randomUUID(),input:empty})
  await rpc({action:'libtvImageStatus',input:{taskId:emptyFrame.taskId}})
  assert.ok(commands[2].includes('ratio=1:1'))
  assert.ok(!commands[2].includes('modeType=image2image'))
  assert.equal(prompt(commands[2]),empty.prompt)
  assert.equal(prompt(commands[3]),empty.prompt)
  await assert.rejects(rpc({...request,requestId:randomUUID(),input:{...empty,prompt:storyboardFrameDirection}}),{status:409})
  await assert.rejects(rpc({...request,requestId:randomUUID(),input:{...empty,ratio:'3:4'}}),{status:422})
  const premiumScene={projectId,creativeCategory:highEndCategory,assetType:'scene',confirmed:true,title:'海岸',
    prompt:premiumImageDirection+'\n名称：海岸\n远景：海岸线在晨雾中延伸。'}
  const premiumSheet=await rpc({...request,requestId:randomUUID(),input:premiumScene})
  await rpc({action:'libtvImageStatus',input:{taskId:premiumSheet.taskId}})
  for(const args of commands.slice(-2)){
    assert.ok(prompt(args).startsWith(premiumImageDirection+'\n'))
    assert.equal(prompt(args).split(premiumImageDirection).length,2)
    assert.match(prompt(args),/单幅空景底图/)
  }
})

test('a visible mark crop on Seedream and MAGI shares the original upload, retains its parent after edge reordering and runs once per model',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-still-video-visible-marks-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),board=randomUUID()
  const image=i=>'data:image/jpeg;base64,'+Buffer.from([255,216,255,i]).toString('base64')
  const product={id:'bottle',type:'prop',name:'香水瓶',image:image(1)}
  const label='香水瓶身及瓶盖的同款「AURA」字标'
  const body={assetId:product.id,kind:'logo',label,siteKey:'0.4,0.5,0.6,0.6'}
  const cap={...body,siteKey:'0.4,0.1,0.6,0.2'}
  const reference={id:'detail-body',name:'瓶身字标局部',image:image(2),markDetail:body}
  const uploads=[],nodes=new Map(),launches=[],creates=[]
  let cropChanged=false
  const after=(args,option)=>args[args.indexOf(option)+1]
  const rpc=magiService(root,async args=>{
    if(args[0]==='account')return {user:{id:'owner'}}
    if(args[0]==='model')return args[1]==='MAGI-2'?
      {modality:'video',schema:{modelKey:'magi-2',properties:{modeType:{items:{mixed2video:[]}},resolution:{enum:['1080p']}}}}:
      {modality:'image',schema:{modelKey:'doubao-seedream-5-5',properties:{count:[1],quality:{enum:['2K']},ratio:{enum:['9:16']},modeType:{items:{image2image:[1,2]}}}}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){uploads.push(await readFile(args.at(-1)));return {nodeKey:'image-'+uploads.length}}
    if(args[0]==='download'){
      assert.equal(after(args,'-n'),'image-2')
      await writeFile(join(after(args,'-o'),'logo.jpg'),cropChanged?Buffer.from([255,216,255,0]):uploads[1])
      return {}
    }
    if(args[1]==='create'){
      const kind=after(args,'-t'),edges=args.filter((_,i)=>args[i-1]==='--left')
      creates.push(kind)
      nodes.set(kind,{prompt:after(args,'--prompt'),imageList:edges.reverse().map(nodeId=>({nodeId})),
        ...(kind==='video'&&{model:'magi-2',modeType:'mixed2video',count:1,settings:{resolution:'1080p',duration:5,ratio:'9:16'}})})
      return {newNodeKey:kind}
    }
    const params=nodes.get(args[1])
    if(args.includes('--prompt'))params.prompt=after(args,'--prompt')
    if(args.includes('--run')){launches.push(args[1]);return {nodeKey:args[1],taskId:'paid-'+args[1],status:1}}
    if(args.includes('--prompt')){
      for(const pair of args.filter((_,i)=>args[i-1]==='-s')){
        const [key,value]=pair.split('=')
        params[key]=JSON.parse(value)
      }
    }
    return {nodeKey:args[1],data:{params}}
  })
  const {assetId,siteKey}=body
  const storyboardBindings={assetIds:[product.id],markSites:[{assetId,siteKey}]}
  const frame={mode:'storyboard',confirmed:true,title:'瓶身',projectId,ratio:'9:16',prompt:'画面只见玻璃瓶底背面的磨砂纹理。',references:[product,reference],storyboardBindings}
  const submit=(input,requestId=randomUUID())=>rpc({action:'libtvImageSubmit',requestId,input})
  for(const variant of [
    {...body,assetId:'missing'},{...body,assetId:reference.id},{...body,kind:'indicator'},
    {...body,label:'图2 {{Image 2}}'},{...body,label:'vivo 字标上方的绿色小圆点指示灯'},{...body,siteKey:'0.8,0.1,0.6,0.2'}
  ])await assert.rejects(submit({...frame,references:[product,{...reference,markDetail:variant}]}),/商品细节图/)
  await assert.rejects(submit({...frame,references:[{...product,type:'scene'},reference]}),/原商品参考图/)
  await assert.rejects(submit({...frame,storyboardBindings:undefined}),/刷新工作台/)
  await assert.rejects(submit({...frame,references:[product]}),/核对的资产及标识位置不一致/)
  await assert.rejects(submit({...frame,references:[product,reference,{...product,id:'actor',type:'character'}]}),/核对的资产及标识位置不一致/)
  await assert.rejects(submit({...frame,references:[product,{...reference,markDetail:cap}]}),/核对的资产及标识位置不一致/)
  await assert.rejects(submit({...frame,references:[product,reference,{...reference,id:'second',markDetail:cap}],
    storyboardBindings:{assetIds:[product.id],markSites:[{assetId,siteKey},{assetId,siteKey:cap.siteKey}]}}),/图片规格/)
  assert.equal(uploads.length,0)
  const stillId=randomUUID()
  await submit(frame,stillId)
  await submit(frame,stillId)
  assert.deepEqual(nodes.get('image').imageList.map(a=>a.nodeId),['image-2','image-1'])
  assert.match(nodes.get('image').prompt,/\{\{Image 1\}\} 是 \{\{Image 2\}\} 商品本体上的Logo细节图/)
  assert.match(nodes.get('image').prompt,/聚焦标识时清晰呈现原字形与笔画；标识在焦外时按原定景深、透视和遮挡/)
  assert.match(nodes.get('image').prompt,/部位在画外、背向镜头或被完全遮挡时，画面中不呈现该处标识，也不移印到商品其他部件/)
  const requestId=randomUUID()
  const input={projectId,duration:5,title:'瓶身',ratio:'9:16',bindingVersion:videoBindingVersion,prompt:'瓶身 {{Mixed 1}}。',references:[product],
    reviewedAssetIds:[product.id],markDetails:[{...cap,image:image(2)},{...body,image:image(2)}],storyboardReference:{id:'storyboard-shot-1',image:image(3)}}
  const prepare=()=>rpc({action:'libtvPrepare',requestId,input})
  await prepare();await prepare()
  // image-2 is the exact still crop. The identical pixels on the other site get image-3.
  assert.deepEqual(uploads.map(bytes=>bytes.at(-1)),[1,2,2,3])
  assert.deepEqual(nodes.get('video').imageList.map(a=>a.nodeId),['image-4','image-2','image-3','image-1'])
  for(const i of [2,3])assert.ok(nodes.get('video').prompt.includes('{{Image '+i+'}} 是 {{Image 4}} 商品本体上的Logo细节图'))
  const runVideo=()=>rpc({action:'libtvRun',input:{taskId:requestId,confirmed:true}})
  await runVideo();await runVideo()
  assert.deepEqual(creates,['image','video'])
  assert.deepEqual(launches,['image','video'])
  const still={...input.storyboardReference,frameId:stillId,markAssetIds:[product.id]}
  const recover=(patch={})=>rpc({action:'libtvPrepare',requestId:randomUUID(),input:{...input,
    storyboardReference:still,markDetails:[],...patch}})
  assert.equal((await recover()).referenceCount,3)
  assert.deepEqual(nodes.get('video').imageList.map(a=>a.nodeId),['image-4','image-2','image-1'])
  assert.match(nodes.get('video').prompt,/\{\{Image 2\}\} 是 \{\{Image 3\}\} 商品本体上的Logo细节图（香水瓶身及瓶盖的同款「AURA」字标）/)
  assert.equal(uploads.length,4)
  await recover({markDetails:[{...body,label:'「AURA」字标',image:image(2)}]})
  assert.match(nodes.get('video').prompt,/商品本体上的Logo细节图（香水瓶身及瓶盖的同款「AURA」字标）/)
  assert.equal(uploads.length,4)
  await recover({markDetails:[{...body,image:image(9)}]})
  assert.deepEqual(nodes.get('video').imageList.map(a=>a.nodeId),['image-4','image-2','image-1'])
  assert.equal(uploads.length,4)
  const manyRefs=[product,...Array.from({length:8},(_,i)=>({id:'scene-'+i,type:'scene',name:'场景'+i,image:image(1)}))]
  await assert.rejects(recover({references:manyRefs,reviewedAssetIds:manyRefs.map(ref=>ref.id)}),/超过 10 张参考图上限/)
  await assert.rejects(recover({references:[{...product,image:image(9)}]}),/商品照片已不同/)
  await assert.rejects(recover({markDetails:[{...body,label:'瓶身「另一款」字标',image:image(2)}]}),/印字与分镜参考不一致/)
  cropChanged=true
  await assert.rejects(recover(),/缺少分镜图已绑定的商品标识/)
  cropChanged=false
  const folder=join(root,createHash('sha256').update('owner').digest('hex'))
  const receiptPath=join(folder,stillId+'.json'),legacy=JSON.parse(await readFile(receiptPath,'utf8'))
  for(const item of legacy.referenceDetails.filter(Boolean)){
    delete item.assetId
    delete item.sourceHash
    delete item.cropHash
  }
  await writeFile(receiptPath,JSON.stringify(legacy))
  await recover()
  assert.deepEqual(nodes.get('video').imageList.map(a=>a.nodeId),['image-4','image-2','image-1'])
  await assert.rejects(recover({references:[{...product,image:image(9)}]}),/缺少分镜图已绑定的商品标识/)
  await recover({storyboardReference:{...still,markAssetIds:[]}})
  assert.deepEqual(nodes.get('video').imageList.map(a=>a.nodeId),['image-4','image-1'])
  assert.deepEqual(launches,['image','video'])
})

test('storyboard images link verified original canvas assets and recover the approved snapshot if the source changes or disappears',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-native-ref-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const folder=join(root,createHash('sha256').update('owner').digest('hex'))
  await mkdir(folder)
  const projectId=randomUUID(),board=randomUUID(),taskId=randomUUID()
  const original=Buffer.from('89504e470d0a1a0a00000001','hex'),edited=Buffer.from('89504e470d0a1a0a00000002','hex')
  const file=join(folder,taskId+'.json')
  const source={project:board,localProjectId:projectId,node:'original',imageKind:'asset',state:'done',remoteTaskId:'generation'}
  await writeFile(file,JSON.stringify(source))
  let current=original,version=1,downloaded=0,uploaded=0,deleted=false,missingAtCreate=false,omitEdge=false
  const frames=new Map(),paid=[]
  const run=async args=>{
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='model')return {modality:'image',schema:{modelKey:'doubao-seedream-5-5',properties:{
      count:[1],quality:{enum:['2K']},ratio:{enum:['9:16']},modeType:{items:{image2image:[1,9]}}
    }}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){
      assert.deepEqual(await readFile(args.at(-1)),original)
      return {nodeKey:'upload'+(++uploaded)}
    }
    if(args[0]==='download'){
      assert.equal(args[2],'original');downloaded++
      await writeFile(join(args.at(-1),'result.png'),current)
      return {}
    }
    if(args[1]==='original'){
      if(deleted)throw new Error('Source removed')
      return {nodeKey:'original',data:{url:['https://media.example/'+version+'.png'],taskInfo:{status:2,taskId:'generation'}}}
    }
    if(args[1]==='create'){
      const edges=args.filter((_,i)=>args[i-1]==='--left')
      if(missingAtCreate&&edges.includes('original')){missingAtCreate=false;throw Object.assign(new Error('Source removed'),{missingLeft:'original'})}
      const node='frame'+frames.size
      frames.set(node,edges)
      return {newNodeKey:node}
    }
    if(args.includes('--run')){paid.push(args);return {nodeKey:args[1]}}
    if(args[0]==='node')return {nodeKey:args[1],data:{params:{imageList:(omitEdge?[]:frames.get(args[1])).map(nodeId=>({nodeId}))}}}
    assert.fail(args.join(' '))
  }
  const rpc=magiService(root,run),ref={id:'first',name:'礼盒',taskId,image:'data:image/png;base64,'+original.toString('base64')}
  const create=(refs,requestId=randomUUID())=>rpc({requestId,action:'libtvImageSubmit',input:{
    projectId,mode:'storyboard',confirmed:true,ratio:'9:16',prompt:'9:16 竖幅，礼盒位于柔光之中。',references:refs,
    storyboardBindings:{assetIds:refs.map(ref=>ref.id),markSites:[]}
  }})
  const duplicate=[ref,{...ref,id:'second',name:'包装'}],id=randomUUID()
  assert.equal((await create(duplicate,id)).status,'submitted')
  await create(duplicate,id)
  assert.deepEqual(frames.get('frame0'),['original'])
  assert.equal(paid[0][paid[0].indexOf('--prompt')+1],'9:16 竖幅，礼盒位于柔光之中。\n礼盒 {{Image 1}}\n包装 {{Image 1}}')
  assert.equal(paid.length,1);assert.equal(downloaded,1);assert.equal(uploaded,0)
  current=edited;version++
  await create([ref])
  assert.deepEqual(frames.get('frame1'),['upload1'])
  assert.equal(downloaded,2);assert.equal(uploaded,1)
  deleted=true
  await create([ref])
  assert.deepEqual(frames.get('frame2'),['upload1'])
  deleted=false;current=original;version++;missingAtCreate=true
  await create(duplicate)
  assert.deepEqual(frames.get('frame3'),['upload1'])
  await writeFile(file,JSON.stringify({...source,imageKind:'storyboard'}))
  await create([ref])
  assert.deepEqual(frames.get('frame4'),['upload1'])
  await writeFile(file,JSON.stringify({...source,localProjectId:randomUUID()}))
  await create([ref])
  assert.deepEqual(frames.get('frame5'),['upload1'])
  await assert.rejects(create([{...ref,taskId:'not-a-uuid'}]),/有效的图片或来源/)
  omitEdge=true
  await assert.rejects(create([ref]),{status:409})
  assert.equal(paid.length,6)
})

test('mixed video reads the duration of legacy voice WAVs, preserves precision, and rejects invalid bindings before submission',async()=>{
  const job={project:'board',node:'video',modelVendor:'SandAI',duration:5,ratio:'9:16'}
  const voice={url:'https://media.example/voice.wav',nodeId:'voice'}
  const params={imageList:[],audioList:[voice],prompt:'{{Mixed 1}}'}
  let seconds,wrongSource=false
  const run=async args=>{
    if(args[0]==='node')return {nodeKey:'voice',data:{url:[wrongSource?'https://media.example/other.wav':voice.url],resourceMeta:{items:[{kind:'audio',durationSec:seconds}]}}}
    assert.equal(args[0],'download')
    const size=26246,wav=Buffer.alloc(44+size)
    wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
    wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28)
    wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);wav.write('data',36);wav.writeUInt32LE(size,40)
    await writeFile(join(args.at(-1),'voice.wav'),wav)
  }
  const build=()=>mixedVideoRequest(job,params,run,'request')
  const {audioListV2,mixedList}= (await build()).params
  assert.equal(audioListV2[0].duration,26246/8000)
  assert.equal(mixedList[0].duration,audioListV2[0].duration)
  seconds=1.99
  await assert.rejects(build(),/2–30 秒/)
  seconds=16;params.audioList.push({...voice})
  await assert.rejects(build(),/总时长/)
  wrongSource=true
  await assert.rejects(build(),/原件已变化/)
})

test('mixed video accepts only the original progress receipt and a playable result',()=>{
  const p=(progresses)=>generationProgress({progresses},'original','video')
  assert.equal(p([{taskId:'other',status:2,taskResult:{videos:[{url:'https://example.test/other.mp4'}]}}]),undefined)
  assert.equal(p([{taskId:'original',status:2,taskResult:'pending'}]),undefined)
  assert.equal(p([{status:3}]),undefined)
  assert.equal(p([{taskId:'original',status:2,taskResult:{images:[{previewPath:'https://example.test/poster.jpg'}]}}]),undefined)
  assert.equal(p([{taskId:'original',status:1}]).taskInfo.loading,true)
  assert.equal(p([{taskId:'original',status:3,failedReason:'参考文件不可用'}]).taskInfo.failReason,'参考文件不可用')
})

test('video verification recovers remote results for CLI and legacy shots by exact task ID without running again',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-verify-shot-'));t.after(()=>rm(root,{recursive:true,force:true}))
  const folder=join(root,createHash('sha256').update('personal').digest('hex'));await mkdir(folder)
  const project=randomUUID(),id=randomUUID(),file=join(folder,id+'.json')
  const old={project,node:'shot',runVersion:2,state:'submitted'}
  let progress,published
  const run=async args=>{
    if(args[0]==='account')return {user:{id:'personal'}}
    assert.equal(args[1],'shot');assert.ok(!args.includes('--run'))
    if(args.includes('-u'))published=JSON.parse(args.at(-1).slice(4))
    return {nodeKey:'shot',data:{taskInfo:{loading:true,taskId:'remote-1'}}}
  }
  const rpc=magiService(root,run,undefined,async(action,body)=>{
    assert.equal(action,'progress');assert.deepEqual(body.taskIds,['remote-1']);return {progresses:[progress]}
  })
  const check=()=>rpc({action:'libtvStatus',input:{taskId:id,verify:true}})
  await writeFile(file,JSON.stringify(old))
  progress={taskId:'other-shot',status:3};assert.equal((await check()).status,'submitted')
  progress={taskId:'remote-1',status:3,failedReason:'提交内容未通过审核'}
  assert.equal((await check()).reason,progress.failedReason);assert.equal((await check()).status,'failed')
  await writeFile(file,JSON.stringify({...old,remoteTaskId:'remote-1'}))
  progress={taskId:'remote-1',status:2,taskResult:{videos:[{videoUrl:'https://example.test/shot.mp4'}]}}
  assert.equal((await check()).status,'done');assert.deepEqual(published,['https://example.test/shot.mp4'])
})

test('video launch reads the generation receipt after the node update and preserves CLI validation errors',async()=>{
  const run=libtvRunner(process.execPath)
  const receipt={nodeKey:'video',taskId:'remote-task',status:2}
  const lines='console.log(JSON.stringify({nodeKey:"video"}));console.log(JSON.stringify('+JSON.stringify(receipt)+'))'
  assert.deepEqual(await run(['-e',lines,'--','--run']),receipt)
  const invalid='console.log(JSON.stringify({nodeKey:"video"}));console.error("校验失败:\\n  - 参考音频时长超过限制");process.exitCode=1'
  await assert.rejects(run(['-e',invalid,'--','--run']),{status:422,message:/参考音频时长超过限制/})
})

test('MAGI-2 binds numbered image anchors and submits only one confirmed personal video, including after restart',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-libtv-test-'));t.after(()=>rm(root,{force:true,recursive:true}))
  const id=randomUUID(),board='0123456789abcdef0123456789abcdef'
  const calls=[],idOf=(args,flag)=>args[args.indexOf(flag)+1]
  let account='a',complete=false,model='MAGI-2',images=['i-person','i-scene']
  let submittedPrompt
  const input={projectId:randomUUID(),projectName:'测试画布',title:'分镜',reviewedAssetIds:['person','set'],references:[{id:'person',name:'角色',image:'data:image/jpeg;base64,/9j/2Q=='},{id:'set',name:'场景',image:'data:image/jpeg;base64,/9j/AA=='}],prompt:'{{Mixed 2}} 中的 {{Mixed 1}}',duration:5,ratio:'9:16'}
  const run=async args=>{
    calls.push(args)
    if(args[0]==='account')return {user:{uuid:account},teamId:0}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',properties:{resolution:{enum:[{value:'1080p'}]},modeType:{items:{mixed2video:[1,20]}}}}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){assert.ok((await readFile(idOf(args,'-f'))).length);return {nodeKey:args[1].startsWith('角色')?'i-person':'i-scene'}}
    if(args[1]==='create'){submittedPrompt=idOf(args,'--prompt');return {newNodeKey:'v-unique'}}
    if(args.includes('--run')){
      assert.deepEqual(args,['node','v-unique','-p',board,'--run'])
      return {nodeKey:'v-unique',taskId:'real-video-id',status:1}
    }
    if(args[0]==='node')return {nodeKey:'v-unique',data:{params:{model,prompt:submittedPrompt,imageList:images.map(nodeId=>({nodeId})),imageListOrder:images,mixedListOrder:images,count:1,modeType:'mixed2video',settings:{resolution:'1080p',duration:5,ratio:'9:16'}},url:complete?['https://media.example/test.mp4']:[]}}
    if(args[0]==='download'){await writeFile(join(idOf(args,'-o'),'original.mp4'),Buffer.from('000000186674797069736f6d00000000','hex'));return {}}
    assert.fail(args.join(' '))
  }
  const service=magiService(root,run)
  const prepare=()=>service({action:'libtvPrepare',requestId:id,input:{...input,bindingVersion:videoBindingVersion}})
  await assert.rejects(service({action:'libtvPrepare',requestId:randomUUID(),input:{...input,bindingVersion:videoBindingVersion,
    title:'晨光',storyboardReference:{id:'storyboard-shot-2',name:'分镜构图参考',image:'data:image/jpeg;base64,/9j/AA=='},prompt:'推向 {{Mixed 7}}。'}}),
    /分镜提示词引用了不存在的资产.*第 2 镜「晨光」.*请删除「\{\{Mixed 7\}\}」.*\{\{Mixed 1\}\}（角色）.*\{\{Mixed 2\}\}（场景）/u)
  assert.ok(calls.every(args=>args[0]!=='node'||args[1]!=='create'))
  assert.equal((await prepare()).status,'quoted');await prepare()
  const create=calls.find(args=>args[1]==='create'&&args[0]==='node')
  assert.ok(create.includes('model=MAGI-2')&&create.includes('resolution=1080p'))
  assert.equal(idOf(create,'--prompt'),submittedPrompt)
  assert.ok(submittedPrompt.endsWith('{{Image 2}} 中的 {{Image 1}}'))
  assert.deepEqual(create.slice(-4),['--left','i-person','--left','i-scene'])
  assert.equal(calls.filter(a=>a.includes('--run')).length,0)
  const send=(action,extra={})=>service({action,input:{taskId:id,...extra}})
  await assert.rejects(send('libtvRun'),{status:409})
  model='different';await assert.rejects(send('libtvRun',{confirmed:true}),{status:409});model='MAGI-2'
  images.reverse();await assert.rejects(send('libtvRun',{confirmed:true}),/资产顺序/);images.reverse()
  await Promise.all([send('libtvRun',{confirmed:true}),send('libtvRun',{confirmed:true})])
  const restored=magiService(root,run)
  await restored({action:'libtvRun',input:{taskId:id,confirmed:true}})
  assert.equal(calls.filter(a=>a.includes('--run')).length,1)
  assert.equal((await send('libtvStatus')).status,'submitted');complete=true
  assert.equal((await send('libtvStatus')).status,'done')
  const file=await send('libtvFile');assert.equal(file.contentType,'video/mp4');await file.cleanup()
  account='b';await assert.rejects(send('libtvFile'),{status:404})
  input.references=Array(11).fill(input.references[0]);await assert.rejects(prepare(),/10 张/)
})

test('a storyboard can be the only video reference and counts toward the provider limits',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-storyboard-binding-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),board=randomUUID(),writes=[]
  const rpc=magiService(root,async args=>{
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',properties:{resolution:{enum:['1080p']},modeType:{items:{mixed2video:[1,10]}}}}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){writes.push(args);return {nodeKey:'frame'}}
    if(args[1]==='create'){writes.push(args);return {newNodeKey:'video'}}
    if(args[1]==='video')return {nodeKey:'video',data:{params:{prompt:writes[1][writes[1].indexOf('--prompt')+1],imageList:[{nodeId:'frame'}],imageListOrder:['frame'],mixedListOrder:['frame']}}}
    assert.fail(args.join(' '))
  })
  const image='data:image/jpeg;base64,/9j/2Q=='
  const prepare=extra=>rpc({action:'libtvPrepare',requestId:randomUUID(),input:{
    projectId,duration:5,ratio:'9:16',bindingVersion:videoBindingVersion,references:[],reviewedAssetIds:[],prompt:'透过纱帘的晨光。',
    storyboardReference:{id:'storyboard-shot-1',name:'分镜构图参考',image},...extra
  }})
  const references=Array.from({length:10},(_,i)=>({id:'prop-'+i,image}))
  await assert.rejects(prepare({references,reviewedAssetIds:references.map(ref=>ref.id)}),/最多 10 张/)
  await assert.rejects(prepare({prompt:'晨'.repeat(14999)}),/15000/)
  assert.equal(writes.length,0)
  assert.equal((await prepare({})).status,'quoted')
  assert.equal(writes.length,2)
  const create=writes[1],prompt=create[create.indexOf('--prompt')+1]
  assert.ok(create.includes('modeType=mixed2video'))
  assert.deepEqual(create.slice(-2),['--left','frame'])
  assert.ok(prompt.startsWith('资产图锚定：')&&prompt.endsWith('透过纱帘的晨光。'))
  assert.doesNotMatch(prompt,/国际4A水准|值得停留的画面/)
  assert.match(prompt,/分镜构图参考 {{Image 1}}/)
  assert.doesNotMatch(prompt,/\{\{Mixed/)
})

test('MAGI-2 links real detail images to their own products, remapping the hidden frame and voice slots when the canvas reorders images',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-video-mark-details-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),board=randomUUID(),voiceId=randomUUID(),narratorId=randomUUID(),requestId=randomUUID()
  const folder=join(root,createHash('sha256').update('account').digest('hex'))
  await mkdir(folder)
  await writeFile(join(folder,voiceId+'.json'),JSON.stringify({audioKind:'voice',state:'done',project:board,node:'voice',characterId:'actor'}))
  await writeFile(join(folder,narratorId+'.json'),JSON.stringify({audioKind:'narration',referenceOnly:true,state:'done',localProjectId:projectId,project:board,node:'narrator'}))
  const pixels=n=>Buffer.from([255,216,255,n])
  const image=n=>'data:image/jpeg;base64,'+pixels(n).toString('base64')
  const references=['演员','羽绒服','香水'].map((name,i)=>({name,type:i===0?'character':'prop',id:['actor','coat','bottle'][i],image:image(i+1)}))
  const input={projectId,duration:5,ratio:'9:16',references,reviewedAssetIds:references.map(a=>a.id),
    markDetails:[{assetId:'coat',kind:'logo',label:'左胸白色「CALVIN KLEIN JEANS」字标',image:image(4)},
      {assetId:'bottle',kind:'logo',label:'瓶盖圆形徽标',image:image(5)},{assetId:'bottle',kind:'text',label:'瓶身“0123”小字',image:image(5)}],
    storyboardReference:{id:'storyboard-shot',image:image(7)},
    voices:[{taskId:voiceId,imageIndex:1,characterId:'actor'},{taskId:narratorId,kind:'narration'}],
    prompt:'资产图锚定：\n{{Mixed 4}} 是 {{Mixed 1}} 的音色参考\n{{Mixed 5}} 是旁白的音色参考\n\n---\n\n{{Mixed 1}} 穿 {{Mixed 2}}，拿起 {{Mixed 3}}。'}
  const actual=['img7','img3','img1','img5','img2','img4','img6'],uploads=[],creates=[]
  let prompt,updated=0,orders={}
  const api=magiService(root,async args=>{
    if(args[0]==='account')return {user:{id:'account'}}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',properties:{modeType:{items:{mixed2video:[]}},resolution:{enum:['1080p']}}}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){uploads.push(await readFile(args.at(-1)));return {nodeKey:'img'+uploads.length}}
    assert.ok(!args.includes('--run'))
    if(args[1]==='create'){
      creates.push(args);prompt=args[args.indexOf('--prompt')+1]
      return {newNodeKey:'video'}
    }
    if(args.includes('--prompt')){
      prompt=args[args.indexOf('--prompt')+1];updated++
      orders=Object.fromEntries(args.filter((_,i)=>args[i-1]==='-s').map(value=>{const [key,list]=value.split('=');return [key,JSON.parse(list)]}))
      return {nodeKey:'video'}
    }
    return {nodeKey:'video',data:{params:{imageList:actual.map(nodeId=>({nodeId})),audioList:[{nodeId:'narrator'},{nodeId:'voice'}],mixedListOrder:[...actual,'narrator','voice'],prompt,...orders}}}
  })
  const prepare=(extra={})=>api({action:'libtvPrepare',requestId,input:{...input,bindingVersion:videoBindingVersion,...extra}})
  await assert.rejects(prepare({bindingVersion:2}),/请刷新/)
  await assert.rejects(prepare({markDetails:[{assetId:'absent',kind:'logo',image:image(4)}]}),/原商品参考图/)
  await assert.rejects(prepare({markDetails:Array(7).fill(input.markDetails[0])}),/最多 10 张/)
  for(const label of ['标识\n错行','袖口 {{Mixed 2}}','图片标注 Image 5','错误图9','长'.repeat(161)]){
    await assert.rejects(prepare({markDetails:[{...input.markDetails[0],label}]}),/标注无效/)
  }
  assert.equal(creates.length,0)
  const [actor,narrator]=input.voices
  await assert.rejects(prepare({voices:[{...actor,voiceOwnerId:'other'},narrator]}),/换装身份/)
  await assert.rejects(prepare({voices:[actor,{...narrator,imageIndex:1}]}),/旁白音色/)
  await assert.rejects(prepare({voices:[actor,actor]}),/同一说话者/)
  await assert.rejects(prepare({voices:[actor,{...narrator,taskId:voiceId}]}),/旁白/)
  await assert.rejects(prepare({prompt:input.prompt.replace('{{Mixed 5}} 是旁白的音色参考','')+'\n{{Mixed 5}} 是旁白的音色参考'}),/第一部分/)
  assert.equal((await prepare()).status,'quoted')
  assert.equal((await prepare()).status,'quoted')
  assert.deepEqual(uploads,[1,2,3,4,5,5,7].map(pixels))
  assert.equal(creates.length,1);assert.equal(updated,1)
  assert.deepEqual(creates[0].filter((_,i)=>creates[0][i-1]==='--left'),['img1','img2','img3','img4','img5','img6','img7','voice','narrator'])
  assert.match(prompt,/\{\{Mixed 6\}\} 是 \{\{Mixed 5\}\} 商品本体上的Logo细节图（左胸白色「CALVIN KLEIN JEANS」字标）/)
  assert.match(prompt,/\{\{Mixed 7\}\} 是 \{\{Mixed 2\}\} 商品本体上的文字细节图（瓶身“0123”小字）/)
  assert.match(prompt,/\{\{Mixed 4\}\} 是 \{\{Mixed 2\}\} 商品本体上的Logo细节图（瓶盖圆形徽标）/)
  assert.match(prompt,/分镜构图参考 \{\{Mixed 1\}\}/)
  assert.match(prompt,/\{\{Mixed 9\}\} 是 \{\{Mixed 3\}\} 的音色参考/)
  assert.match(prompt,/\{\{Mixed 8\}\} 是旁白的音色参考/)
  const receipt=JSON.parse(await readFile(join(folder,requestId+'.json'),'utf8'))
  assert.deepEqual(receipt.referenceNodes,actual)
})

test('a narrator sample can be the only reference, while a whole-film recording cannot be used as an audition',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-narrator-edge-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const folder=join(root,createHash('sha256').update('personal').digest('hex'))
  await mkdir(folder)
  const projectId=randomUUID(),board=randomUUID(),sampleId=randomUUID(),videoId=randomUUID()
  const path=join(folder,sampleId+'.json')
  const receipt={audioKind:'narration',project:board,localProjectId:projectId,node:'narrator',state:'done'}
  const sampleUrl='https://example.test/narrator.wav'
  const prompt='资产图锚定：\n{{Mixed 1}} 是旁白的音色参考\n\n---\n\n画外旁白：看见光的形状。'
  const input={projectId,duration:4,ratio:'9:16',references:[],reviewedAssetIds:[],voices:[{kind:'narration',taskId:sampleId}],prompt}
  let created,packet
  const rpc=magiService(root,async args=>{
    if(args[0]==='account')return {user:{id:'personal'}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',modelVendor:'SandAI',properties:{modeType:{items:{mixed2video:[]}},resolution:{enum:['1080p']}}}}
    if(args[1]==='create'){
      created=args
      return {nodeKey:'video'}
    }
    if(args[1]==='narrator')return {nodeKey:'narrator',data:{url:[sampleUrl],resourceMeta:{items:[{kind:'audio',durationSec:3.6}]}}}
    if(args[1]==='video')return {nodeKey:'video',data:{params:{model:'magi-2',modeType:'mixed2video',settings:{duration:4,ratio:'9:16',resolution:'1080p'},
      imageList:[],imageListOrder:[],audioList:[{nodeId:'narrator',url:sampleUrl}],mixedListOrder:['narrator'],prompt:created[created.indexOf('--prompt')+1]}}}
    assert.fail('Unexpected command '+args[0])
  },undefined,async(action,body)=>{assert.equal(action,'create');packet=body;return {taskId:'remote'}})
  const prepare=()=>rpc({action:'libtvPrepare',input,requestId:videoId})
  for(const stale of [receipt,{...receipt,referenceOnly:true,localProjectId:randomUUID()},{...receipt,referenceOnly:true,state:'submitted'}]){
    await writeFile(path,JSON.stringify(stale))
    await assert.rejects(prepare(),/本项目中旁白/)
    assert.equal(created,undefined)
  }
  await writeFile(path,JSON.stringify({...receipt,referenceOnly:true}))
  await prepare()
  assert.deepEqual(created.slice(-2),['--left','narrator'])
  await rpc({action:'libtvRun',input:{taskId:videoId,confirmed:true}})
  assert.deepEqual(packet.params.imageListV2,[])
  assert.deepEqual(packet.params.mixedList,[{type:'audio',url:sampleUrl,duration:3.6}])
  assert.match(packet.params.prompt,/^资产图锚定：\n\{\{Mixed 1\}\} 是旁白的音色参考/)
  assert.match(packet.params.prompt,/画外旁白：看见光的形状。/)
})

test('video pins the saved five canvas slots, including the logo parent, and runs that exact node without rewriting its edges',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-video-canvas-slots-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),board=randomUUID()
  const original=['actor','scene','coat','logo','frame']
  const order=['scene','frame','coat','logo','actor']
  const image=i=>'data:image/jpeg;base64,'+Buffer.from([255,216,255,i]).toString('base64')
  const input={projectId,duration:5,ratio:'9:16',references:[
    {id:'actor',type:'character',name:'女性',image:image(1)},
    {id:'scene',type:'scene',name:'公园步道',image:image(2)},
    {id:'coat',type:'prop',name:'羽绒服',image:image(3)}
  ],reviewedAssetIds:['actor','scene','coat'],markDetails:[{assetId:'coat',kind:'logo',label:'白色胸标',image:image(4)}],
    storyboardReference:{id:'storyboard-s',image:image(5)},prompt:'角色 {{Mixed 1}} 穿 {{Mixed 3}}，位于 {{Mixed 2}}。'}
  let prompt,params,wrongOrder=false,omit=false,launches=0,writes=0,uploads=0
  const run=async args=>{
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',properties:{modeType:{items:{mixed2video:[]}},resolution:{enum:['1080p']}}}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload')return {nodeKey:original[uploads++]}
    if(args[1]==='create'){
      prompt=args[args.indexOf('--prompt')+1]
      assert.deepEqual(args.filter((_,i)=>args[i-1]==='--left'),original)
      params={model:'magi-2',modeType:'mixed2video',imageList:(omit?order.slice(1):order).map(nodeId=>({nodeId,url:'https://example.test/'+nodeId})),
        settings:{resolution:'1080p',duration:5,ratio:'9:16'}}
      return {nodeKey:'video'}
    }
    if(args.includes('--run')){
      assert.deepEqual(args,['node','video','-p',board,'--run'])
      assert.deepEqual(params.imageListOrder,order);assert.deepEqual(params.mixedListOrder,order)
      launches++;return {nodeKey:'video',taskId:'remote',status:1}
    }
    if(args.includes('--prompt')){
      assert.ok(!args.includes('--left'));writes++
      prompt=args[args.indexOf('--prompt')+1]
      for(const pair of args.filter((_,i)=>args[i-1]==='-s')){
        const [key,ids]=pair.split('=')
        params[key]=JSON.parse(ids)
      }
      return {nodeKey:'video'}
    }
    return {nodeKey:'video',data:{params:{...params,prompt,...(wrongOrder?{mixedListOrder:[...original]}:{})}}}
  }
  const rpc=magiService(root,run),requestId=randomUUID()
  const prepare=id=>rpc({action:'libtvPrepare',requestId:id,input:{...input,bindingVersion:videoBindingVersion}})
  const generate=()=>rpc({action:'libtvRun',input:{taskId:requestId,confirmed:true}})
  assert.equal((await prepare(requestId)).status,'quoted')
  const [section,body]=prompt.split('\n\n---\n\n')
  assert.deepEqual(section.split('\n').slice(1).map(row=>row.match(/\{\{Image (\d+)\}\}/)[1]),['1','2','3','4','5'])
  assert.match(section,/场景 公园步道[^\n]*\{\{Image 1\}\}/)
  assert.match(section,/分镜构图参考 \{\{Image 2\}\}/)
  assert.match(section,/道具 羽绒服[^\n]*\{\{Image 3\}\}/)
  assert.match(section,/\{\{Image 4\}\} 是 \{\{Image 3\}\} 商品本体上的Logo细节图/)
  assert.match(section,/角色 女性[^\n]*\{\{Image 5\}\}/)
  assert.equal(body,'角色 {{Image 5}} 穿 {{Image 3}}，位于 {{Image 1}}。')
  assert.equal(writes,1);assert.equal(launches,0)
  wrongOrder=true;await assert.rejects(generate(),/顺序/);wrongOrder=false
  params.videoList=[{nodeId:'unexpected'}];await assert.rejects(generate(),/混合参考/);delete params.videoList
  params.mixedList=original.map(nodeId=>({type:'image',url:'https://example.test/'+nodeId}))
  await assert.rejects(generate(),/混合素材/);assert.equal(launches,0)
  params.mixedList=order.map(nodeId=>({type:'image',url:'https://example.test/'+nodeId}))
  await generate();await generate();assert.equal(launches,1);assert.equal(writes,1)
  omit=true;await assert.rejects(prepare(randomUUID()),/未完整关联/);assert.equal(launches,1)
})

test('a batch can recover legacy drafts without rerunning live or ambiguous video submissions',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-video-recovery-'));t.after(()=>rm(root,{recursive:true,force:true}))
  const sha=value=>createHash('sha256').update(value).digest('hex')
  const folder=join(root,sha('personal'));await mkdir(folder)
  const project=randomUUID(),id=randomUUID(),file=join(folder,id+'.json'),prompt='{{Mixed 1}}'
  const legacyPrompt=legacyVideoRole+'\n'+storyboardFrameDirection+'\n\n'+prompt
  const old={project,node:'video',state:'unknown',bindingVersion:videoBindingVersion,mode:'mixed2video',duration:5,ratio:'9:16',referenceNodes:['img'],audioNodes:[],promptHash:sha(legacyPrompt)}
  const params={prompt:legacyPrompt,model:'MAGI-2',modeType:old.mode,imageList:[{nodeId:'img'}],settings:{resolution:'1080p',duration:5,ratio:'9:16'}}
  let info,launches=0,runError
  const run=async args=>{
    if(args[0]==='account')return {user:{id:'personal'}}
    if(args.includes('--run')){assert.deepEqual(args,['node','video','-p',project,'--run']);assert.equal(params.prompt,prompt);launches++;if(runError)throw runError;return {nodeKey:'video',status:1,taskId:'confirmed-online'}}
    if(args.includes('--prompt')){params.prompt=args[args.indexOf('--prompt')+1];return {nodeKey:'video'}}
    return {nodeKey:'video',data:{params,taskInfo:info,url:[]}}
  }
  const api=magiService(root,run),call=(action,extra={})=>api({action,input:{taskId:id,...extra}})
  const status=()=>call('libtvStatus'),resume=()=>call('libtvRun',{confirmed:true,resumeUnstarted:true})
  await writeFile(file,JSON.stringify(old))
  assert.equal((await status()).status,'unstarted')
  assert.equal((await call('libtvRun',{confirmed:true})).status,'unstarted')
  info={loading:true,taskId:'already-running'}
  assert.equal((await resume()).status,'submitted');assert.equal(launches,0)
  await writeFile(file,JSON.stringify(old));info=undefined
  params.prompt='画布中另行修改的内容'
  assert.equal((await status()).status,'failed');assert.equal(launches,0)
  params.prompt=legacyPrompt
  await writeFile(file,JSON.stringify(old));await status()
  await Promise.all([resume(),resume()]);assert.equal((await status()).status,'submitted');assert.equal(launches,1)
  assert.equal(params.prompt,prompt)
  params.prompt=legacyPrompt
  info={status:3,failReason:'素材无效'}
  assert.equal((await status()).reason,'素材无效')
  info=undefined
  await writeFile(file,JSON.stringify({...old,bindingVersion:undefined,state:'quoted'}))
  await assert.rejects(resume(),/逐图核对绑定/);assert.equal(launches,1)
  await writeFile(file,JSON.stringify({...old,runVersion:2}))
  assert.equal((await status()).status,'unknown');await resume();assert.equal(launches,1)
  const rejected={...old,runVersion:2,reason:'LibTV 按节点 id 或显示名未找到节点（--left（第 3 项））：gone'}
  await writeFile(file,JSON.stringify(rejected))
  assert.equal((await status()).status,'failed');assert.equal(launches,1)
  info={loading:true,taskId:'live'}
  await writeFile(file,JSON.stringify(rejected))
  assert.equal((await status()).status,'submitted');await resume();assert.equal(launches,1)
  info=undefined
  await writeFile(file,JSON.stringify(old));await status()
  runError=Object.assign(new Error('参考音频时长未通过校验'),{status:422})
  await resume()
  for(let i=0;i<3;i++)if((await status()).status==='failed')break
  assert.equal((await status()).reason,runError.message)
})

test('deleted image edges are restored from the exact original, retaining duplicate anchors and voice order across shots',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-reference-repair-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const board=randomUUID(),projectId=randomUUID(),voiceId=randomUUID()
  const folder=join(root,createHash('sha256').update('personal').digest('hex'))
  await mkdir(folder)
  await writeFile(join(folder,voiceId+'.json'),JSON.stringify({audioKind:'voice',state:'done',project:board,node:'voice',characterId:'actor'}))
  const names=['演员','街道','口红','口红特写']
  const references=names.map((name,i)=>({name,type:['character','scene','prop','prop'][i],id:i===0?'actor':'a'+i,image:'data:image/jpeg;base64,'+Buffer.from([255,216,255,Math.min(i,2)]).toString('base64')}))
  const input={projectId,references,reviewedAssetIds:references.map(r=>r.id),voices:[{taskId:voiceId,imageIndex:1,characterId:'actor'}],
    prompt:'资产图锚定：\n{{Mixed 5}} 是 {{Mixed 1}} 的音色参考\n\n---\n\n{{Mixed 1}} {{Mixed 2}} {{Mixed 3}} {{Mixed 4}}。',duration:5,ratio:'9:16'}
  const fresh=['actor','street','old-prop','new-prop'],uploads=[],edges=[]
  let rejectNode='',failure,prompt
  const diagnostic=libtvRunner(process.execPath)
  const run=async args=>{
    assert.ok(!args.includes('--run'))
    if(args[0]==='account')return {user:{uuid:'personal'}}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',properties:{resolution:{enum:['1080p']},modeType:{items:{mixed2video:[]}}}}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){
      uploads.push(await readFile(args.at(-1)))
      return {newNodeKey:fresh[uploads.length-1]||'unavailable'}
    }
    if(args[0]==='node'&&args[1]!=='create'){
      const left=edges.at(-1)
      return {nodeKey:args[1],data:{params:{prompt,imageList:left.slice(0,-1).map(nodeId=>({nodeId})),imageListOrder:left.slice(0,-1),mixedListOrder:left,audioList:[{nodeId:'voice'}]}}}
    }
    assert.deepEqual(args.slice(0,2),['node','create'])
    const left=args.filter((_,i)=>args[i-1]==='--left')
    edges.push(left)
    prompt=args[args.indexOf('--prompt')+1]
    assert.match(prompt,/\{\{Mixed 4\}\} 是 \{\{Mixed 1\}\} 的音色参考/)
    assert.ok(prompt.endsWith('{{Mixed 1}} {{Mixed 2}} {{Mixed 3}} {{Mixed 3}}。'))
    if(failure)throw failure
    if(left.includes(rejectNode)||left.includes('unavailable')){
      const missing=left.includes(rejectNode)?rejectNode:'unavailable'
      return diagnostic(['-e','console.error(process.argv[1]);process.exitCode=1','--','按节点 id 或显示名未找到节点（--left（第 '+(left.indexOf(missing)+1)+' 项））：'+missing])
    }
    return {newNodeKey:'video-'+edges.length}
  }
  const prepare=(requestId=randomUUID())=>magiService(root,run)({action:'libtvPrepare',requestId,input:{...input,bindingVersion:videoBindingVersion}})
  await prepare()
  assert.equal(uploads.length,3)
  rejectNode='old-prop'
  const id=randomUUID()
  await prepare(id);await prepare(id);await prepare()
  assert.deepEqual(edges,[['actor','street','old-prop','voice'],['actor','street','old-prop','voice'],['actor','street','new-prop','voice'],['actor','street','new-prop','voice']])
  assert.equal(uploads.length,4);assert.deepEqual(uploads[3],uploads[2])
  const job=JSON.parse(await readFile(join(folder,id+'.json'),'utf8'))
  assert.deepEqual(job.referenceNodes,['actor','street','new-prop']);assert.deepEqual(job.audioNodes,['voice'])
  rejectNode='voice'
  await assert.rejects(prepare(),/演员.*音色/)
  failure=new Error('连接超时');await assert.rejects(prepare(),/连接超时/);assert.equal(uploads.length,4)
  failure=null;rejectNode='new-prop'
  await assert.rejects(prepare(),/口红.*重新上传后仍未能绑定/)
  assert.equal(uploads.length,5)
})

test('image checks reconcile only the original task, recover a finished image, and surface numeric failures',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-image-check-'));t.after(()=>rm(root,{force:true,recursive:true}))
  const folder=join(root,createHash('sha256').update('personal').digest('hex'))
  await mkdir(folder)
  const id=randomUUID(),job={project:randomUUID(),imageKind:'asset',node:'image-node',state:'submitted'}
  const path=join(folder,id+'.json'),reset=()=>writeFile(path,JSON.stringify(job))
  let progress,info={taskId:'remote-original',loading:true},url=[],checks=0
  const run=async args=>{
    if(args[0]==='account')return {user:{id:'personal'}}
    assert.equal(args[0],'node');assert.equal(args[1],job.node);assert.ok(!args.includes('--run'))
    if(args.includes('-u'))url=JSON.parse(args.at(-1).slice(4))
    return {nodeKey:job.node,data:{taskInfo:info,url}}
  }
  const rpc=magiService(root,run,undefined,async(action,body)=>{
    assert.equal(action,'progress');assert.deepEqual(body,{taskIds:['remote-original']})
    checks++;return {progresses:[progress]}
  })
  const check=verify=>rpc({action:'libtvImageStatus',input:{taskId:id,verify}})
  await reset()
  assert.equal((await check(false)).status,'submitted');assert.equal(checks,0)
  assert.equal(JSON.parse(await readFile(path)).remoteTaskId,'remote-original')
  progress={taskId:'unrelated',status:3};assert.equal((await check(true)).status,'submitted')
  progress={taskId:'remote-original',status:3,failedReason:'输入图片不可用'}
  const failure=await check(true);assert.equal(failure.status,'failed');assert.equal(failure.reason,'输入图片不可用')
  assert.equal((await check(true)).status,'failed');assert.equal(checks,2)
  await reset();info={...info,status:'3'}
  assert.equal((await check(false)).status,'failed')
  await reset();delete info.status
  progress={taskId:'remote-original',status:2,taskResult:JSON.stringify({images:[{previewPath:'https://images.test/preview',originalPath:'https://images.test/original'}]})}
  assert.equal((await check(true)).status,'done');assert.deepEqual(url,['https://images.test/original'])
})

test('asset images and wardrobe submit one durable 2K LibTV image and stream the original',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-image-'));t.after(()=>rm(root,{force:true,recursive:true}))
  const id=randomUUID(),projectId=randomUUID(),board=randomUUID()
  const prompt='图1锁定人物，图2提供衣服，生成角色四视图',references=['data:image/jpeg;base64,/9j/2Q==','data:image/png;base64,iVBORw0KGgo=']
  const input={projectId,projectName:'项目',title:'换装',confirmed:true,mode:'wardrobe',prompt,references}
  const calls=[]
  let identity='self',ready=false,modelKey='doubao-seedream-5-5',imageList=[],missingRef=false
  const after=(args,flag)=>args[args.indexOf(flag)+1]
  const run=async args=>{
    calls.push(args)
    if(args[0]==='account')return {user:{uuid:identity}}
    if(args[0]==='model'){
      assert.equal(args[1],'Seedream 5.5')
      return {modality:'image',schema:{modelKey,properties:{count:[1,2,4],quality:{enum:['2K']},ratio:{enum:['16:9']},modeType:{items:{image2image:[0,10]}}}}}
    }
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='upload'){
      assert.ok((await readFile(after(args,'-f'))).length)
      return {nodeKey:args[1].startsWith('原角色')?'role':'clothes'}
    }
    if(args[1]==='create'||args.includes('--run')){
      if(args[1]==='create')imageList=args.filter((_,i)=>args[i-1]==='--left').reverse().map(nodeId=>({nodeId}))
      if(args[1]==='create'||imageList.length<2)assert.ok(args.includes('model=Seedream 5.5')&&args.includes('quality=2K')&&args.includes('ratio=16:9')&&args.includes('count=1'))
      else{
        assert.ok(!args.includes('--left'))
        if(!after(args,'--prompt').includes('卧室梳妆台'))assert.match(after(args,'--prompt'),/图2锁定人物，图1提供衣服/)
      }
      if(args.includes('--left')){
        const edges=args.filter((_,i)=>args[i-1]==='--left')
        assert.deepEqual(edges,edges.length===1?['clothes']:['role','clothes'])
        const anchored=edges.length===1?'图1：{{Image 1}}\n':'图1：{{Image 1}}\n图2：{{Image 2}}\n'
        if(after(args,'--prompt').includes('卧室梳妆台')){
          assert.ok(after(args,'--prompt').startsWith(creativeRoles.art+'\n'+anchored))
          assert.match(after(args,'--prompt'),/单幅空景底图/)
          assert.doesNotMatch(after(args,'--prompt'),/女孩|裙摆|人物|人影/)
        }else assert.equal(after(args,'--prompt'),creativeRoles.art+'\n'+anchored+prompt)
      }
      return {newNodeKey:'asset-node'}
    }
    if(args[0]==='node')return {nodeKey:'asset-node',data:{params:{imageList:missingRef?[]:imageList},taskInfo:{loading:!ready},url:[ready?'https://media.example/image.webp':'https://media.example/old.webp']}}
    if(args[0]==='download'){
      await writeFile(join(after(args,'-o'),'asset.webp'),Buffer.from('52494646000000005745425056503820','hex'))
      return {}
    }
    assert.fail(args.join(' '))
  }
  let service=magiService(root,run)
  const body={action:'libtvImageSubmit',requestId:id,input}
  assert.equal((await service(body)).status,'submitted')
  service=magiService(root,run)
  await service(body)
  assert.equal(calls.filter(args=>args.includes('--run')).length,1)
  const lookup=action=>service({action,input:{taskId:id}})
  await assert.rejects(lookup('libtvFile'),{status:409})
  assert.equal((await lookup('libtvImageStatus')).status,'submitted')
  ready=true;assert.equal((await lookup('libtvImageStatus')).status,'done')
  const file=await lookup('libtvImageFile');assert.equal(file.contentType,'image/webp');await file.cleanup()
  identity='other';await assert.rejects(lookup('libtvImageFile'),{status:404});identity='self'
  const plain={projectId,projectName:'项目',title:'森林',confirmed:true,prompt:'空场景'}
  await service({action:'libtvImageSubmit',input:plain,requestId:randomUUID()})
  const last=calls.filter(args=>args.includes('--run')).at(-1)
  assert.equal(after(last,'--prompt'),creativeRoles.art+'\n空场景');assert.ok(!last.includes('--left'))
  const typedScene={...plain,assetType:'scene',prompt:'名称：卧室梳妆台\n前景：台面中部留空供香水瓶放置，边沿有细木纹。\n视觉风格：冷灰墙面，前景梳妆台虚化，中景人物清晰，墙面留白引导视线至人物。\n远近关系：前景为沙脊波纹细沙，中景为女孩与沙丘斜面，远景为层叠沙丘与天空。\n镜面中映出她的裙摆和人影。'}
  const beforeScene=calls.length
  const sceneReply=await service({action:'libtvImageSubmit',input:typedScene,requestId:randomUUID()})
  const sceneCommands=calls.slice(beforeScene).filter(args=>args[0]==='node'&&(args[1]==='create'||args.includes('--run')))
  assert.equal(sceneCommands.length,2)
  const scenePrompt=after(sceneCommands[0],'--prompt')
  assert.equal(after(sceneCommands[1],'--prompt'),scenePrompt)
  assert.match(scenePrompt,/台面中部留空，边沿有细木纹/);assert.doesNotMatch(scenePrompt,/香水瓶/)
  assert.match(scenePrompt,/单幅空景底图/)
  assert.match(scenePrompt,/中景为沙丘斜面/)
  assert.match(scenePrompt,/层叠沙丘与天空/)
  assert.doesNotMatch(scenePrompt,/女孩|裙摆|人物|人影/)
  assert.ok(sceneCommands.every(args=>!args.includes('--left')))
  await assert.rejects(service({action:'libtvImageSubmit',input:{...typedScene,mode:'wardrobe',references},requestId:randomUUID()}),{status:400})
  assert.equal(scenePrompt.match(/TVC 场景美术与摄影/g)?.length,1)
  assert.match(scenePrompt,/冷灰墙面/);assert.doesNotMatch(scenePrompt,/中景人物清晰|引导视线至人物/)
  assert.match(scenePrompt,/空场景焦点修订：从「卧室梳妆台」/)
  for(const term of ['主光来源','最有辨识度的局部对比','暖主光和冷环境光','前景、中景、远景','材质对光的反应'])assert.ok(scenePrompt.includes(term),term)
  assert.match(scenePrompt,/同一连续受光面保持均匀光照/)
  assert.doesNotMatch(after(last,'--prompt'),/TVC 场景美术与摄影/)
  assert.match(scenePrompt,/负向：颗粒感、噪点、污点、脏纹理、杂色斑点、胶片颗粒、压缩痕迹、像素化、锐化、碎片感。/)
  assert.doesNotMatch(JSON.stringify(sceneReply)+typedScene.prompt,/正向：|负向：/)
  const outfit=await service({action:'libtvImageSubmit',input:{...input,mode:'characterLook',assetType:'character'},requestId:randomUUID()})
  assert.equal(outfit.status,'submitted')
  await service({action:'libtvImageSubmit',input:{...input,references:[references[1]]},requestId:randomUUID()})
  const imageCommands=calls.filter(args=>args[0]==='node'&&(args[1]==='create'||args.includes('--run')))
  assert.equal(imageCommands.length,10)
  for(const args of imageCommands){
    const modes=args.filter((arg,i)=>args[i-1]==='-s'&&arg.startsWith('modeType='))
    assert.deepEqual(modes,args.includes('--left')?['modeType=image2image']:[])
  }
  const guided={...typedScene,mode:'briefReference',references,briefReferenceKinds:['scene','style']}
  const guidedReply=await service({action:'libtvImageSubmit',input:guided,requestId:randomUUID()})
  assert.equal(guidedReply.status,'submitted')
  assert.ok(calls.filter(args=>args[1]==='create').at(-1).includes('modeType=image2image'))
  const garment={...input,mode:'garmentReference',assetType:'prop',references:[references[1]]}
  assert.equal((await service({action:'libtvImageSubmit',input:garment,requestId:randomUUID()})).status,'submitted')
  await assert.rejects(service({action:'libtvImageSubmit',input:{...garment,references},requestId:randomUUID()}),{status:400})
  await assert.rejects(service({action:'libtvImageSubmit',input:{...garment,assetType:'scene'},requestId:randomUUID()}),{status:400})
  missingRef=true
  await assert.rejects(service({action:'libtvImageSubmit',input,requestId:randomUUID()}),{status:409})
  await assert.rejects(service({action:'libtvImageSubmit',input:{...guided,briefReferenceKinds:['product','style']},requestId:randomUUID()}),{status:400})
  modelKey='other'
  await assert.rejects(service({action:'libtvImageSubmit',input:plain,requestId:randomUUID()}),{status:422})
  assert.equal(calls.filter(args=>args.includes('--run')).length,7)
})

test('an accepted canvas without a UUID is recovered by exact name after restart without creating a second one',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-libtv-recovery-'));t.after(()=>rm(root,{force:true,recursive:true}))
  const id=randomUUID(),uuid='0123456789abcdef0123456789abcdef'
  const input={projectId:randomUUID(),projectName:'同名故事',title:'开场',prompt:'清晨',duration:5,ratio:'9:16',references:[],reviewedAssetIds:[]}
  let canvasName='',creates=0,lists=0
  const run=async args=>{
    if(args[0]==='account')return {user:{uuid:'personal'},teamId:0}
    if(args[0]==='model')return {modality:'video',schema:{modelKey:'magi-2',properties:{resolution:{enum:['1080p']},modeType:{items:{text2video:[]}}}}}
    if(args[0]==='project'&&args[1]==='create'){creates++;canvasName=args[2];return {id:123}}
    if(args[0]==='project'&&args[1]==='list'){
      assert.equal(args[args.indexOf('--name')+1],canvasName)
      lists++
      return {projectMetaList:[{name:canvasName+' 副本',uuid:randomUUID()},...(lists===1?[]:[{name:canvasName,uuid}])]}
    }
    if(args[0]==='node'&&args[1]==='create'){
      assert.equal(args[args.indexOf('-p')+1],uuid);assert.ok(!args.includes('--run'));return {newNodeKey:'v-first'}
    }
    assert.fail(args.join(' '))
  }
  const body={action:'libtvPrepare',requestId:id,input}
  await assert.rejects(magiService(root,run)(body),{status:503})
  const restored=magiService(root,run)
  assert.equal((await restored(body)).status,'quoted')
  const anotherShot={...body,requestId:randomUUID(),input:{...input,title:'次镜'}}
  assert.equal((await restored(anotherShot)).projectUrl,'https://www.liblib.tv/canvas?projectId='+uuid)
  assert.equal(creates,1);assert.equal(lists,2)
})
