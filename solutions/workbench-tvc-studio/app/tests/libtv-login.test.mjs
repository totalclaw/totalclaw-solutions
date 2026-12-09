import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {libtvLogin,magiService,LOGIN_WAIT_MS} from '../local/libtv.mjs'

// 假的 libtv login web：起来就打印带本机回调的 LibTV 登录链接；exit(code) 模拟登录完成 / 过期退出
function fakeCli(){
  const runs=[]
  const spawnFn=(bin,args)=>{
    const child=new EventEmitter()
    child.stdout=new EventEmitter();child.stderr=new EventEmitter()
    child.killed=false;child.kill=()=>{child.killed=true;child.emit('close',null)}
    const port=50000+runs.length
    child.exit=code=>child.emit('close',code)
    runs.push({bin,args,child,url:'https://www.liblib.tv/zh?callback_url=http%3A%2F%2F127.0.0.1%3A'+port+'%2Fcallback'})
    setImmediate(()=>child.stderr.emit('data','在浏览器中打开以下链接完成登录：\n\n'+runs.at(-1).url+'\n\n等待本机回调…\n'))
    return child
  }
  return {runs,spawnFn}
}

test('LibTV 登录：用系统浏览器打开授权页；CLI 还在等就复用同一个链接，退出后重新起，不打开没人听的旧回调地址', async () => {
  const {runs,spawnFn}=fakeCli()
  const opened=[]
  const login=libtvLogin('/bin/libtv',{spawnFn,openUrl:async url=>{opened.push(url)}})
  const first=await login.openBrowser()
  assert.equal(first.state,'pending')
  assert.equal(first.opened,true)
  assert.deepEqual(runs.map(r=>r.args),[['login','web']])
  assert.deepEqual(opened,[runs[0].url])
  assert.ok(first.expires>Date.now()+LOGIN_WAIT_MS-5000,'页面按 10 分钟倒计时')

  const again=await login.openBrowser()
  assert.equal(again.url,runs[0].url,'还在等回调：开同一个链接')
  assert.equal(runs.length,1,'不重复起 CLI')

  runs[0].child.exit(1) // CLI 过期 / 被关
  const fresh=await login.openBrowser()
  assert.equal(runs.length,2,'旧 CLI 退出后重新起一个')
  assert.equal(fresh.url,runs[1].url)
  assert.notEqual(fresh.url,runs[0].url)
  assert.deepEqual(opened,[runs[0].url,runs[0].url,runs[1].url])
  runs[1].child.exit(0)
})

test('LibTV 登录：打不开系统浏览器时回 opened:false（页面提示复制链接），不抛错', async () => {
  const {runs,spawnFn}=fakeCli()
  const login=libtvLogin('/bin/libtv',{spawnFn,openUrl:async()=>{throw new Error('no display')}})
  const reply=await login.openBrowser()
  assert.equal(reply.state,'pending')
  assert.equal(reply.opened,false)
  assert.equal(reply.url,runs[0].url)
  runs[0].child.exit(0)
})

test('LibTV 登录：等回调超时就结束 CLI 并报已过期', async () => {
  const {runs,spawnFn}=fakeCli()
  const login=libtvLogin('/bin/libtv',{spawnFn,waitMs:20,openUrl:async()=>{}})
  await login.openBrowser()
  await new Promise(r=>setTimeout(r,40))
  assert.equal(runs[0].child.killed,true)
  await login.openBrowser()
  assert.equal(runs.length,2,'过期后再点会重新起')
  runs[1].child.exit(0)
})

test('LibTV 登录：页面发的 libtvOpenLogin 经服务分发能走到系统浏览器（不报「未知的 LibTV 操作」）', async t => {
  const root=await mkdtemp(join(tmpdir(),'frame-open-login-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const {runs,spawnFn}=fakeCli()
  const opened=[]
  const login=libtvLogin('/bin/libtv',{spawnFn,openUrl:async url=>{opened.push(url)}})
  let signedIn=false
  const run=async args=>{
    if(args[0]==='account'){if(signedIn)return {user:{uuid:'owner'}};throw Object.assign(new Error('未登录'),{status:401})}
    assert.fail(args.join(' '))
  }
  const rpc=magiService(root,run,login)
  const reply=await rpc({action:'libtvOpenLogin',input:{}})
  assert.equal(reply.state,'pending')
  assert.equal(reply.opened,true)
  assert.deepEqual(opened,[runs[0].url])
  runs[0].child.exit(0)
  signedIn=true
  assert.deepEqual(await rpc({action:'libtvOpenLogin',input:{}}),{state:'connected'},'已登录直接回 connected，不再开浏览器')
  assert.equal(runs.length,1)
})

test('LibTV 登录：网站登录已过期（CLI 拿旧 token 查不到用户）时，面板说清原因，不一直显示等待授权', async t => {
  const root=await mkdtemp(join(tmpdir(),'frame-login-fail-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const {runs,spawnFn}=fakeCli()
  const login=libtvLogin(async()=>'/bin/libtv',{spawnFn,openUrl:async()=>{}})
  const run=async args=>{if(args[0]==='account')throw Object.assign(new Error('未登录'),{status:401});assert.fail(args.join(' '))}
  const rpc=magiService(root,run,login)
  assert.equal((await rpc({action:'libtvOpenLogin',input:{}})).state,'pending')
  assert.deepEqual(runs[0].args,['login','web'],'binary 可以是异步函数（找不到 CLI 时先自动装）')
  assert.deepEqual(await rpc({action:'libtvAuth',input:{}}),{state:'signedOut'},'还在等回调')
  runs[0].child.stderr.emit('data','登录失败：token 无效或无法拉取用户信息（getUserInfo）\n')
  runs[0].child.exit(1)
  const reply=await rpc({action:'libtvAuth',input:{}})
  assert.equal(reply.state,'error')
  assert.match(reply.message,/LibTV 网站上的登录已过期.*liblib\.tv 重新登录/)
  assert.equal((await rpc({action:'libtvOpenLogin',input:{}})).state,'pending','再点登录：重新起 CLI')
  assert.deepEqual(await rpc({action:'libtvAuth',input:{}}),{state:'signedOut'},'新的登录在等：不再报上次的失败')
  runs[1].child.exit(0)
})
