import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {deleteProject,hash,library,publicProjects} from '../server/studio.mjs'
import {trashLibTvProject} from '../server/canvas-project.mjs'
import {checkModelDeletion} from '../server/tripo.mjs'

function setup(t,team='0') {
  const root=mkdtempSync(join(tmpdir(),'forma-project-delete-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const account={owner:hash('test-user/'+team),team}
  const env={LIBTV_CONFIG_DIR:root}
  writeFileSync(join(root,'credentials.json'),JSON.stringify({useruuid:'test-user',usertoken:'fixture-token',activeTeamId:Number(team)}))
  const lib=library(root,account.owner)
  const project={id:randomUUID(),name:'同名项目',canvas:randomUUID().replaceAll('-',''),items:[{id:randomUUID(),kind:'design'},{id:randomUUID(),kind:'board'}]}
  const other={...project,id:randomUUID(),canvas:randomUUID(),items:[{id:randomUUID(),kind:'design'}]}
  for (const p of [project,other]) {
    lib.data.push(p)
    for (const i of p.items) mkdirSync(join(lib.dir,i.id))
  }
  lib.save()
  const input={confirmed:true,owner:account.owner,projectId:project.id}
  const remove=(overrides={})=>deleteProject(lib,{...input,...overrides},account,uuid=>trashLibTvProject(uuid,account,env),checkModelDeletion)
  return {root,lib,project,other,remove}
}
const ok=data=>Response.json({code:0,data})

test('one remote delete removes only the mapped project and its files, including after duplicate confirmation',async t=>{
  const {lib,project,other,remove}=setup(t)
  const file=join(lib.dir,project.items[0].id,'model.glb')
  writeFileSync(file,'fixture')
  let acknowledge
  const remote=t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://api.liblib.tv/api/canvas/project/delete')
    assert.equal(options.method,'POST')
    assert.deepEqual(JSON.parse(options.body),{projectUuid:project.canvas})
    assert.equal(options.headers.token,'fixture-token')
    await new Promise(done=>{acknowledge=done})
    return ok({})
  })
  const deletes=[remove(),remove()]
  assert.equal(remote.mock.callCount(),1)
  assert.ok(existsSync(file))
  acknowledge();await Promise.all(deletes)
  await remove()
  assert.equal(remote.mock.callCount(),1)
  assert.deepEqual(JSON.parse(readFileSync(join(lib.dir,'projects.json'))).map(p=>p.id),[other.id])
  assert.ok(project.items.every(i=>!existsSync(join(lib.dir,i.id))))
  assert.ok(existsSync(join(lib.dir,other.items[0].id)))
})

test('an unconfirmed result retains files; retry can confirm the exact team canvas in the recycle bin',async t=>{
  const {lib,project,other,remove}=setup(t,'37')
  let recycled=false
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(JSON.parse(options.body).teamId,37)
    if (url.endsWith('/delete')) throw new TypeError('lost reply')
    assert.ok(url.endsWith('/recycle/list'))
    return ok({entries:[{projectUuid:recycled?project.canvas:other.canvas}],total:1})
  })
  await assert.rejects(remove(),{status:502})
  assert.ok(publicProjects(lib).find(p=>p.id===project.id).deletePending)
  assert.ok(existsSync(join(lib.dir,project.items[0].id)))
  recycled=true
  await remove()
  assert.deepEqual(lib.data,[other])
})

test('confirmation, account, model activity and file ownership are checked before deleting a canvas',async t=>{
  const {root,lib,project,other,remove}=setup(t)
  const remote=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:403}))
  await assert.rejects(remove({confirmed:false}),{status:400})
  await assert.rejects(remove({owner:'other'}),{status:409})
  await assert.rejects(remove({projectId:'demo'}),{status:400})
  const model=join(lib.dir,project.items[0].id,'tripo.json')
  writeFileSync(model,JSON.stringify({status:'running'}))
  await assert.rejects(remove(),{status:409})
  writeFileSync(model,JSON.stringify({status:'done'}))
  project.items.push(other.items[0])
  await assert.rejects(remove(),{status:409})
  project.items.pop()
  assert.equal(remote.mock.callCount(),0)
  await assert.rejects(remove(),{status:403})
  assert.equal(project.deletion,undefined)
  assert.ok(existsSync(model))
  writeFileSync(join(root,'credentials.json'),JSON.stringify({useruuid:'different-user',usertoken:'other'}))
  await assert.rejects(remove(),{status:403})
  assert.equal(remote.mock.callCount(),1)
})

test('retry finishes local cleanup after a confirmed deletion and a failed index write',async t=>{
  const {lib,project,other,remove}=setup(t)
  const remote=t.mock.method(globalThis,'fetch',async()=>ok({}))
  const save=lib.save
  lib.save=()=>{if(!lib.data.includes(project))throw Error('disk full');save()}
  await assert.rejects(remove(),/disk full/)
  assert.equal(project.deletion,'remote-deleted')
  lib.save=save
  await remove()
  assert.equal(remote.mock.callCount(),1)
  assert.deepEqual(lib.data,[other])
})
