import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {magiService,shortcutNode,SHORTCUT_SCENES} from '../local/libtv.mjs'
import {LIBTV_SKILLS} from '../public/skills.mjs'

const owner=createHash('sha256').update('owner').digest('hex')
const wait=ms=>new Promise(r=>setTimeout(r,ms))

test('LibTV shortcuts need confirmation, run once per request, and track the new node',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-shortcut-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const imageJob=randomUUID(),videoJob=randomUUID(),runs=[]
  await mkdir(join(root,owner),{recursive:true})
  await writeFile(join(root,owner,imageJob+'.json'),JSON.stringify({state:'done',node:'img1',project:'board',imageKind:'asset'}))
  await writeFile(join(root,owner,videoJob+'.json'),JSON.stringify({state:'done',node:'vid1',project:'board'}))
  let finished=false
  const run=async args=>{
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='image'&&args[1]==='shortcut'){runs.push(args);await wait(20);return {newNodeKey:'shortcut1',taskId:'t1'}}
    if(args[0]==='video'&&args[1]==='hd'){runs.push(args);return {nodeKey:'vid1'}}
    if(args[0]==='node')return {nodeKey:args[1],data:finished?{url:'https://cdn.example/x.png',taskInfo:{status:2}}:{taskInfo:{loading:true}}}
    assert.fail(args.join(' '))
  }
  const rpc=magiService(root,run)
  const requestId=randomUUID()
  const input={op:'image',scene:'multi_camera_grid_9',sourceTaskId:imageJob}
  await assert.rejects(rpc({action:'libtvShortcutRun',requestId,input}),/确认/)
  await assert.rejects(rpc({action:'libtvShortcutRun',requestId:randomUUID(),input:{...input,scene:'rm -rf',confirmed:true}}),/未知的图片快捷/)
  await assert.rejects(rpc({action:'libtvShortcutRun',requestId:randomUUID(),input:{...input,sourceTaskId:videoJob,confirmed:true}}),/只能用在画面/)
  const first=await rpc({action:'libtvShortcutRun',requestId,input:{...input,confirmed:true}})
  assert.equal(first.status,'submitted')
  // The same request again (lost reply) must not start a second paid run
  await rpc({action:'libtvShortcutRun',requestId,input:{...input,confirmed:true}})
  await wait(60)
  assert.equal(runs.length,1)
  assert.deepEqual(runs[0],['image','shortcut','multi_camera_grid_9','-n','img1','-p','board'])
  assert.equal((await rpc({action:'libtvShortcutStatus',input:{taskId:requestId}})).status,'submitted')
  finished=true
  assert.equal((await rpc({action:'libtvShortcutStatus',input:{taskId:requestId}})).status,'done')
  // A receipt that only names the source node is treated as unknown, not done
  const hd=randomUUID()
  await rpc({action:'libtvShortcutRun',requestId:hd,input:{op:'hd',sourceTaskId:videoJob,model:'topaz-video-upscaler',confirmed:true}})
  await wait(30)
  const s=await rpc({action:'libtvShortcutStatus',input:{taskId:hd}})
  assert.equal(s.status,'unknown')
  assert.deepEqual(runs[1],['video','hd','-n','vid1','-p','board','--model','topaz-video-upscaler'])
})

test('shortcut receipts and the plaza list stay in step with the CLI',()=>{
  assert.equal(shortcutNode({newNodeKey:'a'},'src'),'a')
  assert.equal(shortcutNode({nodeKey:'src',data:{nodeKey:'b'}},'src'),'b')
  assert.equal(shortcutNode({nodeKey:'src'},'src'),'')
  const plaza=LIBTV_SKILLS.filter(x=>!x.scene.startsWith('video-')).map(x=>x.scene).sort()
  assert.deepEqual(plaza,[...SHORTCUT_SCENES].sort())
})

test('LibTV free generation: text to image / video on one AI board, confirmed, run once per request',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-free-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const calls=[]
  let finished=false
  const run=async args=>{
    calls.push(args)
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='model'&&args[1]==='Seedream 5.5')return {modality:'image',schema:{modelKey:'doubao-seedream-5-5',properties:{quality:{enum:['2K']},ratio:{enum:['16:9','9:16','1:1']},count:[1]}}}
    if(args[0]==='model'&&args[1]==='MAGI-2')return {modality:'video',schema:{modelKey:'magi-2',properties:{modeType:{items:{text2video:{}}},resolution:{enum:['1080p']}}}}
    if(args[0]==='project'&&args[1]==='list')return {projectMetaList:[]}
    if(args[0]==='project'&&args[1]==='create')return {projectUuid:'11111111-2222-4333-8444-555555555555'}
    if(args[0]==='node'&&args[1]==='create')return {newNodeKey:'n'+calls.filter(c=>c[1]==='create'&&c[0]==='node').length}
    if(args[0]==='node'&&args.includes('--run')){await wait(10);return {nodeKey:args[1],taskId:'t'}}
    if(args[0]==='node')return {nodeKey:args[1],data:finished?{url:'https://cdn.example/x.png',taskInfo:{status:2}}:{taskInfo:{loading:true}}}
    assert.fail(args.join(' '))
  }
  const rpc=magiService(root,run)
  const id=randomUUID()
  const input={kind:'image',prompt:'雨夜霓虹街头',ratio:'9:16'}
  await assert.rejects(rpc({action:'libtvFreeRun',requestId:id,input}),/确认/)
  await assert.rejects(rpc({action:'libtvFreeRun',requestId:randomUUID(),input:{...input,kind:'music',confirmed:true}}),/图片和视频/)
  await assert.rejects(rpc({action:'libtvFreeRun',requestId:randomUUID(),input:{...input,ratio:'5:4',confirmed:true}}),/比例/)
  await assert.rejects(rpc({action:'libtvFreeRun',requestId:randomUUID(),input:{kind:'video',prompt:'x',ratio:'16:9',duration:2,confirmed:true}}),/4–30/)
  const first=await rpc({action:'libtvFreeRun',requestId:id,input:{...input,confirmed:true}})
  assert.equal(first.status,'submitted')
  assert.equal(first.kind,'image')
  await rpc({action:'libtvFreeRun',requestId:id,input:{...input,confirmed:true}})
  await wait(40)
  const runs=calls.filter(c=>c[0]==='node'&&c.includes('--run'))
  assert.equal(runs.length,1,'同一个请求只跑一次')
  const create=calls.find(c=>c[0]==='node'&&c[1]==='create')
  assert.ok(create.includes('ratio=9:16')&&create.includes('model=Seedream 5.5')&&create.includes('雨夜霓虹街头'))
  assert.equal((await rpc({action:'libtvFreeStatus',input:{taskId:id}})).status,'submitted')
  finished=true
  assert.equal((await rpc({action:'libtvFreeStatus',input:{taskId:id}})).status,'done')
  // 视频：MAGI-2 文生视频，同一张画布（不再建第二张）
  const v=randomUUID()
  await rpc({action:'libtvFreeRun',requestId:v,input:{kind:'video',prompt:'海边日出',ratio:'16:9',duration:5,confirmed:true}})
  const vc=calls.filter(c=>c[0]==='node'&&c[1]==='create').at(-1)
  assert.ok(vc.includes('modeType=text2video')&&vc.includes('duration=5')&&vc.includes('-t')&&vc.includes('video'))
  assert.equal(calls.filter(c=>c[0]==='project'&&c[1]==='create').length,1)
  // 和快捷指令的任务不混用
  await assert.rejects(rpc({action:'libtvShortcutStatus',input:{taskId:id}}),/不一致/)
})

test('LibTV 样片 → 正片: 480P draft first, then video final on the draft node only',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-draft-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const calls=[],made=[]
  const run=async args=>{
    calls.push(args)
    if(args[0]==='account')return {user:{uuid:'owner'}}
    if(args[0]==='model'&&args[1]==='Seedance 2.5（样片模式）')return {modality:'video',schema:{modelKey:'star-video2.5-draft',properties:{resolution:{enum:[{value:'480p'}]},ratio:{enum:[{value:'adaptive'},'16:9','9:16','1:1']},duration:{min:4,max:30}}}}
    if(args[0]==='model'&&args[1]==='MAGI-2')return {modality:'video',schema:{modelKey:'magi-2',properties:{modeType:{items:{text2video:{}}},resolution:{enum:['1080p']}}}}
    if(args[0]==='project'&&args[1]==='list')return {projectMetaList:[]}
    if(args[0]==='project'&&args[1]==='create')return {projectUuid:'11111111-2222-4333-8444-555555555555'}
    if(args[0]==='node'&&args[1]==='create'){made.push('d'+calls.length);return {newNodeKey:made.at(-1)}}
    if(args[0]==='node'&&args.includes('--run'))return {nodeKey:args[1]}
    if(args[0]==='node')return {nodeKey:args[1],data:{url:'https://cdn.example/v.mp4',taskInfo:{status:2}}}
    if(args[0]==='video'&&args[1]==='final')return {newNodeKey:'final1'}
    assert.fail(args.join(' '))
  }
  const rpc=magiService(root,run)
  const draft=randomUUID()
  const r=await rpc({action:'libtvFreeRun',requestId:draft,input:{kind:'video',tier:'draft',prompt:'海边日出',ratio:'9:16',duration:6,confirmed:true}})
  assert.equal(r.draft,true)
  const create=calls.find(c=>c[0]==='node'&&c[1]==='create')
  assert.ok(create.includes('model=Seedance 2.5（样片模式）')&&create.includes('resolution=480p')&&create.includes('duration=6'))
  await wait(10)
  assert.equal((await rpc({action:'libtvFreeStatus',input:{taskId:draft}})).status,'done')
  const fin=randomUUID()
  await rpc({action:'libtvShortcutRun',requestId:fin,input:{op:'final',sourceTaskId:draft,confirmed:true}})
  await wait(10)
  const finalCall=calls.find(c=>c[0]==='video'&&c[1]==='final')
  assert.deepEqual(finalCall.slice(0,6),['video','final','-n',made[0],'-p','11111111-2222-4333-8444-555555555555'],'转正片跑在样片节点上')
  assert.equal((await rpc({action:'libtvShortcutStatus',input:{taskId:fin}})).status,'done')
  // 正片（MAGI-2）不能再转正片
  const hd=randomUUID()
  await rpc({action:'libtvFreeRun',requestId:hd,input:{kind:'video',prompt:'海边日出',ratio:'9:16',duration:5,confirmed:true}})
  await wait(10);await rpc({action:'libtvFreeStatus',input:{taskId:hd}})
  await assert.rejects(rpc({action:'libtvShortcutRun',requestId:randomUUID(),input:{op:'final',sourceTaskId:hd,confirmed:true}}),/已经是正片/)
  // 生成的图片不能当视频转
  const img=randomUUID()
  await assert.rejects(rpc({action:'libtvShortcutRun',requestId:randomUUID(),input:{op:'final',sourceTaskId:img,confirmed:true}}),/源素材/)
})

test('断开 LibTV：没确认不退登；确认后调 libtv logout，已经退出也算成功',async()=>{
  const root=await mkdtemp(join(tmpdir(),'libtv-logout-'))
  const calls=[]
  let signedOut=false
  const run=async args=>{calls.push(args);if(args[0]==='logout'&&signedOut)throw Object.assign(new Error('未登录'),{status:401});return {}}
  const rpc=magiService(root,run)
  try{
    await assert.rejects(rpc({action:'libtvLogout',input:{}}),/确认/)
    assert.equal(calls.length,0)
    assert.deepEqual(await rpc({action:'libtvLogout',input:{confirmed:true}}),{state:'signedOut'})
    assert.deepEqual(calls,[['logout']])
    signedOut=true
    assert.deepEqual(await rpc({action:'libtvLogout',input:{confirmed:true}}),{state:'signedOut'})
  }finally{await rm(root,{recursive:true,force:true})}
})
