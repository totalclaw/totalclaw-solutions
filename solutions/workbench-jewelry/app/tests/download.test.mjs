// 原图下载：LibTV CLI 1.2 起 download 必须带 --watermark 且与会员态一致；取图期间是 downloading，完成记下时间点
import test from 'node:test'
import assert from 'node:assert/strict'
import childProcess from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
// 原图下载失败会自动重试；测试里不等待、不重试，失败直接交给断言
process.env.FORMA_DOWNLOAD_RETRY_MS=''
const {recover,publicProjects}=await import('../server/studio.mjs')

const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),Buffer.from('png fixture')])
/** 假 LibTV CLI：节点有图；download 按 member 判断 --watermark 是否一致，与真 CLI 1.2.0 的报错文字相同 */
function mockLibtv(t,{member=true,legacy=false}={}) {
  const downloads=[]
  const mock=t.mock.method(childProcess,'execFile',(_bin,args,_options,callback)=>{
    const fail=text=>queueMicrotask(()=>callback(Object.assign(Error('exit 1'),{code:1}),'',text))
    if (args[0]==='download') {
      downloads.push(args)
      const i=args.indexOf('--watermark')
      if (legacy && i>=0) {fail("error: unknown option '--watermark'");return {stdin:{end(){}}}}
      if (!legacy && i<0) {fail("error: required option '--watermark <true|false>' not specified");return {stdin:{end(){}}}}
      if (!legacy && args[i+1]!==String(!member)) {
        fail(member?'当前账号是会员，下载物不带社区水印，与 --watermark true 不一致：请改传 --watermark false。'
          :'当前账号不是会员，下载物带社区水印，与 --watermark false 不一致：请改传 --watermark true。')
        return {stdin:{end(){}}}
      }
      writeFileSync(join(args[args.indexOf('-o')+1],'one.png'),png)
      queueMicrotask(()=>callback(null,'saved',''))
    } else if (args[0]==='node') {
      queueMicrotask(()=>callback(null,JSON.stringify({nodeKey:args[1],data:{url:['https://cdn.example/'+args[1]+'.png'],taskInfo:{status:2}}}),''))
    } else throw Error('Unexpected LibTV command '+args.join(' '))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports()})
  return downloads
}
function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'forma-download-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const item={id:randomUUID(),kind:'board',title:'提案',node:'n-1',status:'recoverable',submittedAt:Date.now()-60000}
  const project={id:'p',canvas:'c',items:[item]}
  return {lib:{dir,owner:'o',data:[project],save(){}},project,item,env:{LIBTV_CONFIG_DIR:join(dir,'cli-'+randomUUID())}}
}
const watermarkOf=args=>args.includes('--watermark')?args[args.indexOf('--watermark')+1]:null

test('会员账号：download 带 --watermark false，输出目录仍是最后一个参数；记下生成和完成时间',async t=>{
  const downloads=mockLibtv(t,{member:true})
  const {lib,project,item,env}=fixture(t)
  await recover(lib,project,item,env)
  assert.equal(item.status,'done')
  assert.equal(item.mime,'image/png')
  assert.deepEqual(downloads.map(watermarkOf),['false'])
  assert.equal(downloads[0].at(-2),'-o')
  assert.ok(item.doneAt && item.downloadMs>=0 && !item.downloadStartedAt)
  assert.equal(item.generatedAt,undefined,'事后补取的图不记出图时间')
  const [pub]=publicProjects(lib)[0].items
  assert.equal(pub.startedAt,item.submittedAt,'页面倒计时拿得到开始时间')
  assert.equal(pub.node,undefined)
})

test('非会员账号：按 CLI 报错改传 --watermark true，之后同一账号直接用 true',async t=>{
  const downloads=mockLibtv(t,{member:false})
  const first=fixture(t)
  await recover(first.lib,first.project,first.item,first.env)
  assert.equal(first.item.status,'done')
  assert.deepEqual(downloads.map(watermarkOf),['false','true'])
  first.item.status='recoverable';delete first.item.file
  await recover(first.lib,first.project,first.item,first.env)
  assert.deepEqual(downloads.map(watermarkOf),['false','true','true'])
})

test('旧版 CLI 不认 --watermark：去掉这个选项再下；其它下载错误照常交给用户',async t=>{
  const downloads=mockLibtv(t,{legacy:true})
  const {lib,project,item,env}=fixture(t)
  await recover(lib,project,item,env)
  assert.equal(item.status,'done')
  assert.deepEqual(downloads.map(watermarkOf),['false',null])
})

test('下载一直失败：状态回到 recoverable，不停在 downloading；服务重启后残留的 downloading 显示为待取图',async t=>{
  const mock=t.mock.method(childProcess,'execFile',(_bin,args,_options,callback)=>{
    if (args[0]==='download') queueMicrotask(()=>callback(Object.assign(Error('net'),{code:1}),'','ECONNRESET'))
    else queueMicrotask(()=>callback(null,JSON.stringify({nodeKey:args[1],data:{url:['https://cdn.example/x.png'],taskInfo:{status:2}}}),''))
    return {stdin:{end(){}}}
  })
  syncBuiltinESMExports()
  t.after(()=>{mock.mock.restore();syncBuiltinESMExports()})
  const {lib,project,item,env}=fixture(t)
  await assert.rejects(recover(lib,project,item,env))
  assert.equal(item.status,'recoverable')
  item.status='downloading'
  assert.equal(publicProjects(lib)[0].items[0].status,'recoverable')
})
