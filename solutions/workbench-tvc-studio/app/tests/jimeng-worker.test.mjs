import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {Miniflare} from 'miniflare'

test('Workers runtime forwards only server credentials and supports authenticated streaming POST',async t=>{
  const dir=new URL('../services/',import.meta.url)
  const file=new URL('account-proxy.mjs',dir)
  const key='synthetic-worker-token'.repeat(2)
  const calls=[]
  const worker=new Miniflare({modulesRoot:fileURLToPath(dir),compatibilityDate:'2026-05-15',modules:[
    {type:'ESModule',path:fileURLToPath(new URL('worker-test.mjs',dir)),contents:"import {accountProxy} from './account-proxy.mjs'; export default {fetch:(req,env)=>accountProxy(req,env)}"},
    {type:'ESModule',path:fileURLToPath(file),contents:await readFile(file,'utf8')}],
    bindings:{JIMENG_SERVICE_URL:'https://generation.test',JIMENG_SERVICE_TOKEN:key},
    outboundService:async req=>{calls.push({headers:req.headers,body:await req.json(),url:req.url});return Response.json({state:'signedOut'})}})
  t.after(()=>worker.dispose())
  const send=owner=>worker.dispatchFetch('https://studio.test/api/jimeng-account',{method:'POST',headers:{
    'Content-Type':'application/json','X-Frame-Studio':'1','oai-authenticated-user-id':owner,'X-Frame-Actor':'forged'},
    body:JSON.stringify({action:'status'})})
  for(const user of ['first','second','first']){
    const res=await send(user)
    assert.equal(res.status,200);assert.equal((await res.json()).state,'signedOut')
  }
  const actors=calls.map(x=>x.headers.get('X-Frame-Actor'))
  assert.equal(actors[0],actors[2]);assert.notEqual(actors[0],actors[1]);assert.match(actors[0],/^[a-f0-9]{64}$/)
  assert(calls.every(call=>call.url==='https://generation.test/rpc'&&call.headers.get('Authorization')==='Bearer '+key&&call.body.action==='status'))
  assert(calls.every(call=>!call.headers.has('oai-authenticated-user-id')))
})

