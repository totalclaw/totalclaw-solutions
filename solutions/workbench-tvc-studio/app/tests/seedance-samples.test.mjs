import test from 'node:test'
import {legacyVideoRole,storyboardFrameDirection} from '../public/creative-direction.mjs'
import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {canvasDrafts,findSampleModel} from '../companion/canvas-drafts.mjs'
import {canvasCommand} from '../companion/isolation.mjs'
import {query} from '../companion/generation.mjs'

test('original video reports official queue position and estimate, then reconciles the exact finished receipt',async()=>{
  const status={submit_id:'test-video',gen_status:'querying',queue_info:{queue_status:'Queueing',queue_idx:21772},estimated_remaining_seconds:36140}
  const history=[{submit_id:'other-video',gen_status:'success'}]
  const run=async args=>JSON.stringify(args[0]==='list_task'?history:status)
  assert.deepEqual(await query('video','test-video',run),{taskId:'test-video',status:'queued',queuePosition:21772,etaSeconds:36140})
  status.queue_info={queue_status:'Finish'}
  assert.equal((await query('video','test-video',run)).status,'awaiting_result')
  history.push({submit_id:'test-video',gen_status:'success'})
  assert.equal((await query('video','test-video',run)).status,'done')
})

const flag=(args,key)=>args[args.indexOf(key)+1]
const sampleModel='seedance_2.5_draft'
async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'frame-samples-test-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const image={name:'场景',image:'data:image/jpeg;base64,/9j/2Q=='}
  const input={projectId:randomUUID(),projectName:'测试',title:'景别',ratio:'9:16',duration:5,prompt:'沙丘上的光影',references:[image]}
  const state={user:'test-account',cost:4,payer:'test-account',status:'running',lost:false}
  const calls=[],id=randomUUID(),resource=randomUUID()
  const run=async args=>{
    calls.push(args)
    switch(args.slice(0,2).join(' ')){
      case 'space current':return {kind:'personal',userId:state.user}
      case 'model '+sampleModel:return {matches:['t2v','m2v'].map(mode=>({generation:{generationKind:'sample',model:sampleModel,mode,params:[{name:'resolution',rule:{stringValues:['480p']}}]}}))}
      case 'canvas create':return {project:{projectId:flag(args,'--project-id')}}
      case 'resource upload':assert.ok((await readFile(flag(args,'--file'))).length);return {resourceId:flag(args,'--resource-id')}
      case 'node create':return {}
      case 'node quote':return {totalMaxCredits:state.cost,items:[{nodeId:flag(args,'--node-id'),maxCredits:state.cost}],consumptionSubject:{kind:'personal',userId:state.payer}}
      case 'node confirm':return {creditConfirmationToken:'approved',creditCeiling:Number(flag(args,'--credit-ceiling')),consumptionSubject:{kind:'personal',userId:state.payer}}
      case 'node run':if(state.lost)throw Error('连接中断');return {items:[{submitId:flag(args,'--submit-id'),state:'accepted'}]}
      case 'operation status':return {state:state.status,resources:[{resourceId:resource,state:state.status,message:'素材不可用'}]}
      case 'resource download':await writeFile(flag(args,'--output'),'video test');return {}
      default:throw Error(args.join(' '))
    }
  }
  const service=canvasDrafts(root,run)
  return {state,id,root,input,run,service,calls,matching:(first,second)=>calls.filter(a=>a[0]===first&&a[1]===second),
    perform:(action,data={})=>service({action,requestId:id,input:action==='samplePrepare'?input:{taskId:id,...data}})}
}

test('quotes a referenced portrait sample without generation and enforces the approved ceiling',async t=>{
  const f=await fixture(t)
  assert.equal((await f.perform('samplePrepare')).credits,4)
  const plan=f.matching('node','create')[0], uploaded=f.matching('resource','upload')[0],ref=flag(uploaded,'--resource-id')
  assert.equal(flag(plan,'--mode'),'m2v');assert.equal(flag(plan,'--model'),sampleModel)
  assert.equal(flag(plan,'--resolution'),'480p');assert.equal(flag(plan,'--ratio'),'9:16');assert.equal(flag(plan,'--duration'),'5')
  assert.equal(flag(plan,'--ref'),'res:'+ref);assert.ok(flag(plan,'--prompt').includes('{{res:'+ref+'}}'))
  assert.match(flag(plan,'--node-id'),/^node_[0-9a-hjkmnp-tv-z]{10}$/)
  assert.ok(!plan.includes('--run'));assert.equal(f.matching('node','confirm').length,0)
  f.state.cost=6
  assert.equal((await f.perform('samplePrepare')).credits,6)
  assert.equal(f.matching('node','create').length,1)
  await assert.rejects(f.perform('sampleRun',{credits:4}),{status:409})
  assert.equal(f.matching('node','run').length,0)
  await Promise.all([f.perform('sampleRun',{credits:6}),f.perform('sampleRun',{credits:6})])
  assert.equal(f.matching('node','run').length,1)
  assert.equal((await f.perform('sampleStatus')).status,'submitted')
  f.state.status='succeeded'
  assert.equal((await f.perform('sampleStatus')).status,'done')
  const file=await f.perform('sampleFile')
  assert.equal(file.contentType,'video/mp4');assert.equal(await readFile(file.path,'utf8'),'video test')
  await file.cleanup();await assert.rejects(readFile(file.path),{code:'ENOENT'})
})

test('text-only samples recover the original submission after a lost response and persist terminal failure',async t=>{
  const f=await fixture(t);f.input.references=[]
  await f.perform('samplePrepare')
  const plan=f.matching('node','create')[0]
  assert.equal(flag(plan,'--mode'),'t2v');assert.ok(!plan.includes('--ref'))
  f.state.lost=true
  await assert.rejects(f.perform('sampleRun',{credits:4}),/连接中断/)
  const resumed=canvasDrafts(f.root,f.run)
  const read=action=>resumed({action,input:{taskId:f.id,credits:4}})
  assert.equal((await read('sampleRun')).status,'submitted')
  assert.equal(f.matching('node','run').length,1)
  f.state.status='failed';assert.equal((await read('sampleStatus')).reason,'素材不可用')
  assert.equal((await read('sampleStatus')).status,'failed');assert.equal(f.matching('operation','status').length,1)
  f.state.user='different-account';await assert.rejects(read('sampleFile'),{status:403})
})

test('editable Mixed anchors bind in place to the matching image, including repeated mentions',async t=>{
  const f=await fixture(t)
  f.input.references.push({name:'道具',image:'data:image/jpeg;base64,/9j/AA=='})
  f.input.prompt=[legacyVideoRole,storyboardFrameDirection,'','先看 {{Mixed 2}}，转向 {{Mixed 1}}，回到 {{Mixed 2}}。'].join('\n')
  await f.perform('samplePrepare')
  const [a,b]=f.matching('resource','upload').map(args=>'{{res:'+flag(args,'--resource-id')+'}}')
  assert.equal(flag(f.matching('node','create')[0],'--prompt'),'先看 '+b+'，转向 '+a+'，回到 '+b+'。')
})

test('a saved pre-update sample quote retains its paid request ID and resource when the legacy header is removed',async t=>{
  const f=await fixture(t)
  await f.perform('samplePrepare')
  const oldPath=join(f.root,f.id+'.json'),job=JSON.parse(await readFile(oldPath,'utf8'))
  const header=legacyVideoRole+'\n'+storyboardFrameDirection+'\n\n'
  job.signature=createHash('sha256').update(JSON.stringify({...f.input,prompt:header+f.input.prompt})).digest('hex')
  delete job.shotPromptVersion
  await writeFile(oldPath,JSON.stringify(job))
  const ref=flag(f.matching('resource','upload')[0],'--resource-id'),plan=f.matching('node','create')[0]
  const prompt=flag(plan,'--prompt')
  let edits=0
  const migrated=canvasDrafts(f.root,async args=>{
    if(args[1]==='show')return {nodes:[{nodeId:job.nodeId,node:{generation:{mode:'m2v',prompt:header+prompt,ratio:'9:16',resolution:'480p',outputCount:1,durationSeconds:5,references:[{id:ref}]}}}]}
    if(args[1]==='edit'){
      assert.equal(flag(args,'--node-id'),job.nodeId);assert.equal(flag(args,'--ref'),'res:'+ref)
      assert.equal(flag(args,'--prompt'),prompt);assert.ok(!args.includes('--run'))
      edits++
      return {}
    }
    return f.run(args)
  })
  assert.equal((await migrated({action:'samplePrepare',requestId:f.id,input:f.input})).status,'quoted')
  assert.equal((await migrated({action:'sampleRun',input:{taskId:f.id,credits:4}})).status,'submitted')
  assert.equal(edits,1);assert.equal(f.matching('node','run').length,1)
})

test('preparation checks model capability, payer and shot bounds',async t=>{
  const fake=async()=>({matches:[{generation:{generationKind:'normal',model:sampleModel,mode:'m2v',params:[{name:'resolution',rule:{stringValues:['480p']}}]}}]})
  await assert.rejects(findSampleModel(fake,'m2v'),/样片模式/)
  const f=await fixture(t);f.input.duration=31
  await assert.rejects(f.perform('samplePrepare'),/4–30/);f.input.duration=4
  f.state.payer='other';await assert.rejects(f.perform('samplePrepare'),{status:403})
  assert.equal(f.matching('node','run').length,0)
})

test('hosted canvas mounts only the generated reference or result directory',()=>{
  for(const [cmd,flag,mode] of [['upload','--file','--ro-bind'],['download','--output','--bind']]){
    const {args}=canvasCommand('/profiles/a','/bin/canvas',['--format','json','--non-interactive','resource',cmd,flag,'/temporary/task/file.jpg'])
    const at=args.indexOf('/job');assert.equal(args[at-2],mode)
    assert.equal(args.at(-1),'/job/file.jpg')
  }
})
