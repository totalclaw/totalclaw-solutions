import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {magiService} from '../local/libtv.mjs'
import {trashPersonalCanvas} from '../local/canvas-projects.mjs'

const hash=id=>createHash('sha256').update(id).digest('hex')
async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'frame-delete-project-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),deleted=[]
  const state={account:'personal',list:[],error:null}
  const run=async args=>{
    if(args[0]==='account')return {user:{id:state.account},teamId:0}
    assert.deepEqual(args.slice(0,2),['project','list'])
    return {projectMetaList:state.list,total:state.list.length}
  }
  const service=()=>magiService(root,run,undefined,undefined,async(uuid,owner)=>{
    assert.equal(hash(state.account),owner)
    if(state.error)throw state.error
    deleted.push(uuid)
  })
  const rpc=service()
  async function bind(record,acct=state.account,id=projectId){
    const dir=join(root,hash(acct));await mkdir(dir,{recursive:true})
    const path=join(dir,'project-'+id+'.json')
    await writeFile(path,JSON.stringify(record))
    return path
  }
  const remove=(patch={},client=rpc)=>client({action:'libtvDeleteProject',input:{projectId,confirmed:true,...patch}})
  return {root,projectId,state,deleted,bind,rpc,service,remove}
}

test('local-only deletion is idempotent; stale tabs cannot recreate the project; linked drafts need a mapping',async t=>{
  const {remove,projectId,rpc,deleted}=await fixture(t)
  await assert.rejects(remove({canvasLinked:true}),{status:409})
  await assert.rejects(remove({confirmed:false}),{status:400})
  await assert.rejects(remove({projectId:'../another-project'}),{status:400})
  assert.deepEqual(await remove(),{deleted:true})
  assert.deepEqual(await remove(),{deleted:true})
  await assert.rejects(rpc({action:'libtvImageSubmit',requestId:randomUUID(),input:{projectId}}),{status:410})
  assert.deepEqual(deleted,[])
})

test('retries use only the mapped canvas and only its owner; timeouts retain the mapping',async t=>{
  const {remove,state,deleted,bind,service}=await fixture(t)
  const uuid=randomUUID(),other=randomUUID()
  const file=await bind({uuid})
  await bind({uuid:other},'personal',randomUUID())
  state.account='wrong'
  await assert.rejects(remove(),{status:403})
  state.account='personal';state.error=new Error('timeout')
  await assert.rejects(remove(),/timeout/)
  assert.deepEqual(JSON.parse(await readFile(file)),{uuid})
  state.error=null
  assert.deepEqual(await remove({uuid:other},service()),{deleted:true})
  assert.deepEqual(await remove({},service()),{deleted:true})
  assert.deepEqual(deleted,[uuid])
})

test('all account mappings must be synchronized before local completion',async t=>{
  const {remove,state,deleted,bind}=await fixture(t)
  const first=randomUUID(),second=randomUUID()
  await bind({uuid:first});await bind({uuid:second},'other')
  await assert.rejects(remove(),{status:409})
  await assert.rejects(remove(),{status:403})
  assert.deepEqual(deleted,[first])
  state.account='other'
  assert.deepEqual(await remove(),{deleted:true})
  assert.deepEqual(deleted,[first,second])
})

test('a missing mapping can be recovered from receipts that identify this local project',async t=>{
  const {root,remove,projectId,deleted}=await fixture(t)
  const folder=join(root,hash('personal')),uuid=randomUUID()
  await mkdir(folder)
  for(const receipt of [{project:randomUUID()},{localProjectId:randomUUID(),project:randomUUID()},{localProjectId:projectId,project:uuid}]){
    await writeFile(join(folder,randomUUID()+'.json'),JSON.stringify(receipt))
  }
  assert.deepEqual(await remove({canvasLinked:true}),{deleted:true})
  assert.deepEqual(deleted,[uuid])
})

test('incomplete creates recover only the unique exact project-specific name',async t=>{
  const {remove,state,deleted,bind,projectId}=await fixture(t)
  const name='TVC · 台灯 · '+projectId.replaceAll('-','').slice(0,12),uuid=randomUUID()
  await bind({name,created:true})
  await assert.rejects(remove(),{status:409})
  state.list=[{name,uuid},{name,uuid:randomUUID()}]
  await assert.rejects(remove(),{status:409})
  assert.deepEqual(deleted,[])
  state.list=[{name:name+'-copy',uuid:randomUUID()},{name,uuid}]
  assert.deepEqual(await remove(),{deleted:true})
  assert.deepEqual(deleted,[uuid])
})

test('official delete and lost acknowledgements check the exact UUID using the same personal session',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'frame-delete-auth-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const config=process.env.LIBTV_CONFIG_DIR,token=process.env.LIBTV_TOKEN
  t.after(()=>{
    if(config===undefined)delete process.env.LIBTV_CONFIG_DIR;else process.env.LIBTV_CONFIG_DIR=config
    if(token===undefined)delete process.env.LIBTV_TOKEN;else process.env.LIBTV_TOKEN=token
  })
  process.env.LIBTV_CONFIG_DIR=dir;delete process.env.LIBTV_TOKEN
  await writeFile(join(dir,'credentials.json'),JSON.stringify({usertoken:'fixture',useruuid:'owner',activeTeamId:0}))
  const uuid=randomUUID(),owner=hash('owner'),paths=[]
  let outcome='success'
  t.mock.method(globalThis,'fetch',async(input,init)=>{
    const url=new URL(input);paths.push(url.pathname)
    assert.equal(url.origin,'https://api.liblib.tv')
    assert.equal(init.headers.token,'fixture')
    assert.equal(init.redirect,'error')
    if(url.pathname.endsWith('/delete')){
      assert.equal(init.method,'POST')
      assert.deepEqual(JSON.parse(init.body),{projectUuid:uuid})
      if(outcome==='success')return Response.json({code:0})
      throw new Error('lost reply')
    }
    if(url.pathname.endsWith('/detail')){
      assert.equal(url.searchParams.get('uuid'),uuid)
      return Response.json({code:outcome==='missing'?10051:0})
    }
    assert.ok(url.pathname.endsWith('/recycle/list'))
    return Response.json({code:0,data:{entries:[{projectUuid:outcome==='recycled'?uuid:randomUUID()}],total:1}})
  })
  await assert.rejects(trashPersonalCanvas(uuid,hash('other')),{status:403})
  assert.deepEqual(paths,[])
  await trashPersonalCanvas(uuid,owner)
  assert.deepEqual(paths,['/api/canvas/project/delete'])
  outcome='missing';await trashPersonalCanvas(uuid,owner)
  outcome='recycled';await trashPersonalCanvas(uuid,owner)
  outcome='active';await assert.rejects(trashPersonalCanvas(uuid,owner),{status:502})
})
