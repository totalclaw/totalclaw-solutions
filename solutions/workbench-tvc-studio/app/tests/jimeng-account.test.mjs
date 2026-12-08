import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,writeFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
import {createService} from '../companion/service.mjs'
import {serviceServer} from '../companion/server.mjs'
import {verifyIsolation} from '../companion/preflight.mjs'
import {accountProxy} from '../services/account-proxy.mjs'

const alice='a'.repeat(64),bob='b'.repeat(64)
const challenge=id=>'verification_uri: https://jimeng.jianying.com/authorize\nuser_code: code-'+id+'\ndevice_code: device-'+id
async function setup(t){
  const root=await mkdtemp(join(tmpdir(),'frame-account-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const profiles=new Map()
  const runner=home=>{
    if(!profiles.has(home))profiles.set(home,{id:randomUUID(),approved:false,logged:false})
    const profile=profiles.get(home)
    return async args=>{
      if(args[0]==='user_credit'){
        if(!profile.logged)throw Object.assign(new Error('未登录'),{status:401})
        return JSON.stringify({user_id:profile.id,total_credit:30})
      }
      if(args[0]==='logout'){profile.logged=false;return '成功'}
      if(args[1]==='--headless')return profile.logged?'已复用当前本地 OAuth 登录态。':challenge(profile.id)
      assert.equal(args[2],'--device_code=device-'+profile.id)
      if(!profile.approved)return 'authorization_pending'
      profile.logged=true;return 'OAuth 登录成功'
    }
  }
  let submissions=0,downloads=0
  const file=join(root,'result.mp4');await writeFile(file,'test-original')
  const media={async submit(){submissions++;return {taskId:randomUUID(),status:'queued'}},
    async query(k,id){return {taskId:id,status:'done'}},
    async download(){downloads++;return {path:file,contentType:'video/mp4',async cleanup(){}}}}
  const options={root,runner,media}
  let service=createService(options)
  const call=(actor,action,input,requestId)=>service(actor,{action,input,requestId})
  return {root,profiles,options,call,restart:()=>{service=createService(options)},counts:()=>[submissions,downloads]}
}
test('each visitor must complete a distinct device approval and can only access their own media',async t=>{
  const f=await setup(t)
  assert.deepEqual(await f.call(alice,'status'),{state:'signedOut'})
  const [a,b]=await Promise.all([f.call(alice,'login'),f.call(bob,'login')])
  assert.notEqual(a.userCode,b.userCode);assert(!JSON.stringify(a).includes('device-'))
  assert.equal((await f.call(alice,'checkLogin')).state,'pending')
  await assert.rejects(()=>f.call(alice,'image',{},randomUUID()),err=>err.status===401)
  for(const p of f.profiles.values())p.approved=true
  assert.equal((await f.call(alice,'checkLogin')).state,'connected')
  assert.equal((await f.call(bob,'checkLogin')).state,'connected')
  const id=randomUUID(),input={prompt:'测试'}
  const [job,duplicate]=await Promise.all([f.call(alice,'video',input,id),f.call(alice,'video',input,id)])
  assert.deepEqual(job,duplicate)
  f.restart()
  assert.deepEqual(await f.call(alice,'video',input,id),job)
  await assert.rejects(()=>f.call(alice,'video',{prompt:'其他'},id),err=>err.status===409)
  for(const action of ['videoStatus','videoFile'])await assert.rejects(()=>f.call(bob,action,{taskId:job.taskId}),err=>err.status===404)
  assert.equal((await f.call(alice,'videoFile',{taskId:job.taskId})).contentType,'video/mp4')
  assert.deepEqual(f.counts(),[1,1])
  const imageRequest=randomUUID()
  const image=await f.call(alice,'image',input,imageRequest)
  f.restart()
  assert.deepEqual(await f.call(alice,'imageRequestStatus',{requestId:imageRequest}),{...image,modelVersion:'5.0Pro'})
  assert.deepEqual(await f.call(bob,'imageRequestStatus',{requestId:imageRequest}),{status:'not_submitted'})
  await assert.rejects(()=>f.call(alice,'imageRequestStatus',{requestId:id}),err=>err.status===404)
  await assert.rejects(()=>f.call(alice,'imageRequestStatus',{requestId:'invalid'}),err=>err.status===400)
  assert.deepEqual(f.counts(),[2,1])
  const p=f.profiles.get(join(f.root,alice,'home'));p.id=randomUUID()
  await assert.rejects(()=>f.call(alice,'image',input,randomUUID()),err=>err.status===403)
  assert.deepEqual(await f.call(alice,'logout'),{state:'signedOut'})
  assert.equal((await f.call(bob,'status')).state,'connected')
})
test('a reused machine account and repeated isolation challenges are rejected',async t=>{
  const f=await setup(t)
  await f.call(alice,'status')
  f.profiles.get(join(f.root,alice,'home')).logged=true
  await assert.rejects(()=>f.call(alice,'login'),err=>err.status===403)
  await assert.rejects(()=>verifyIsolation(f.root,()=>async()=>challenge('one')),/相同/)
  await assert.rejects(()=>verifyIsolation(f.root,()=>async()=>'复用已有会话'),/未返回/)
  await verifyIsolation(f.root,()=>async()=>challenge(randomUUID()))
})
test('the web proxy and authenticated service isolate browser sessions and stream original media',async t=>{
  const token='test-secret-'.repeat(4),calls=[]
  const root=await mkdtemp(join(tmpdir(),'frame-http-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const path=join(root,'original.mp4');await writeFile(path,'video bytes')
  const server=serviceServer({token,dispatch:async(actor,body)=>{calls.push(actor);return body.action==='videoFile'?{path,contentType:'video/mp4',cleanup:async()=>{}}:{state:'signedOut'}}})
  server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)))
  const rpc='http://127.0.0.1:'+server.address().port+'/rpc'
  assert.equal((await fetch(rpc,{method:'POST'})).status,401)
  const env={JIMENG_SERVICE_TOKEN:token,JIMENG_SERVICE_URL:'https://generation.example'}
  const request=(action,headers={})=>new Request('https://studio.example/api/jimeng-account',{method:'POST',headers:{Origin:'https://studio.example','X-Frame-Studio':'1','Content-Type':'application/json',...headers},body:JSON.stringify({action})})
  const proxy=(req,config=env)=>accountProxy(req,config,(url,options)=>{assert.equal(url.href,'https://generation.example/rpc');return fetch(rpc,options)})
  assert.equal((await proxy(request('status'),{})).status,503)
  assert.equal((await proxy(request('status',{Origin:'https://other.example'}))).status,403)
  const first=await proxy(request('status'))
  assert.equal(first.status,200);const cookie=first.headers.get('Set-Cookie')
  assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/)
  await proxy(request('status'))
  assert.notEqual(calls[0],calls[1])
  const original=await proxy(request('videoFile',{Cookie:cookie.split(';')[0],'X-Frame-Actor':bob}))
  assert.equal(calls[0],calls[2]);assert.equal(await original.text(),'video bytes')
  assert.equal(original.headers.get('Content-Type'),'video/mp4')
  const bad=await accountProxy(request('login'),env,async()=>Response.redirect('https://elsewhere.example'))
  assert.equal(bad.status,502)
})

