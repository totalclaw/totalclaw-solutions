import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import * as zlib from 'node:zlib'
import {extractLibtv,libtvCli,libtvZipName} from '../local/libtv-cli.mjs'

/** 造一个最小 zip：目录项 + 一个 deflate 压缩的文件 */
function makeZip(entries){
  const locals=[],centrals=[];let offset=0
  for(const [name,data] of entries){
    const nameBuf=Buffer.from(name),body=data?zlib.deflateRawSync(data):Buffer.alloc(0),crc=data?zlib.crc32(data):0,size=data?data.length:0,method=data?8:0
    const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(method,8);local.writeUInt32LE(crc,14);local.writeUInt32LE(body.length,18);local.writeUInt32LE(size,22);local.writeUInt16LE(nameBuf.length,26)
    const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50,0);central.writeUInt16LE(method,10);central.writeUInt32LE(crc,16);central.writeUInt32LE(body.length,20);central.writeUInt32LE(size,24);central.writeUInt16LE(nameBuf.length,28);central.writeUInt32LE(offset,42)
    locals.push(local,nameBuf,body);centrals.push(central,nameBuf);offset+=30+nameBuf.length+body.length
  }
  const cd=Buffer.concat(centrals),end=Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16)
  return Buffer.concat([...locals,cd,end])
}

test('官方 zip 名按平台取，和一键安装脚本一致',()=>{
  assert.equal(libtvZipName('win32','x64'),'libtv-windows-amd64.zip')
  assert.equal(libtvZipName('win32','arm64'),'libtv-windows-arm64.zip')
  assert.equal(libtvZipName('darwin','arm64'),'libtv-macos-arm64.zip')
  assert.equal(libtvZipName('darwin','x64'),'libtv-macos-x64.zip')
  assert.equal(libtvZipName('linux','x64'),'libtv-linux-x64.zip')
  assert.equal(libtvZipName('aix','ppc64'),'')
})

test('从 zip 子目录里解出 libtv.exe，内容被改过就拒收',()=>{
  const exe=Buffer.from('MZ fake libtv '.repeat(100))
  const zip=makeZip([['libtv-win-x64/',null],['libtv-win-x64/libtv.exe',exe]])
  assert.deepEqual(extractLibtv(zip,'libtv.exe'),exe)
  assert.throws(()=>extractLibtv(zip,'libtv'),/没有找到可执行文件/)
  const broken=makeZip([['libtv-win-x64/libtv.exe',exe]]);const cd=broken.indexOf(Buffer.from([0x50,0x4b,0x01,0x02]));broken.writeUInt32LE(0x12345678,cd+16)
  assert.throws(()=>extractLibtv(broken,'libtv.exe'),/校验失败|不完整|格式/)
})

test('找不到 CLI 时自动装到安装目录：并发只下载一次，装好后直接复用',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'libtv-cli-'))
  try{
    const exe=Buffer.from('MZ fake libtv')
    const calls=[]
    const fetchFn=async url=>{
      calls.push(url)
      if(url.includes('landing-activities'))return {ok:true,json:async()=>({data:{linkUrl:JSON.stringify({version:'1.2.0'})}})}
      return {ok:true,arrayBuffer:async()=>makeZip([['libtv-win-x64/libtv.exe',exe]])}
    }
    const tool=libtvCli({work:join(dir,'work'),preferred:join(dir,'work','libtv.exe'),installDir:join(dir,'.libtv'),fetchFn,platform:'win32',arch:'x64'})
    assert.equal(tool.find(),'')
    const [a,b]=await Promise.all([tool.ensure(),tool.ensure()])
    assert.equal(a,join(dir,'.libtv','libtv.exe'));assert.equal(b,a)
    assert.deepEqual(await readFile(a),exe)
    assert.ok((await stat(a)).isFile())
    assert.deepEqual(calls,['https://api2.liblib.art/api/www/landing-activities/getById?id=240','https://liblibai-web-static.liblib.cloud/cli/1.2.0/libtv-windows-amd64.zip'])
    assert.equal(await tool.ensure(),a)
    assert.equal(calls.length,2)
  }finally{await rm(dir,{recursive:true,force:true})}
})

test('已有 CLI 不下载；取不到版本号时报可读的错误，下次还能重试',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'libtv-cli-'))
  try{
    let calls=0
    const offline=libtvCli({work:dir,preferred:'',installDir:join(dir,'.libtv'),fetchFn:async()=>{calls++;throw new Error('offline')},platform:'darwin',arch:'arm64'})
    await assert.rejects(offline.ensure(),err=>err.status===503&&/取不到 LibTV CLI 的最新版本/.test(err.message))
    await assert.rejects(offline.ensure(),/取不到/)
    assert.equal(calls,2)
    const present=libtvCli({work:dir,preferred:'/opt/libtv',installDir:join(dir,'.libtv'),fetchFn:async()=>{throw new Error('should not fetch')},exists:p=>p==='/opt/libtv'})
    assert.equal(await present.ensure(),'/opt/libtv')
  }finally{await rm(dir,{recursive:true,force:true})}
})
