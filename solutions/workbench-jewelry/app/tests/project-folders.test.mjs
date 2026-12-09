// 项目关联的本机文件夹：副本按名字放好、删图跟着删、更改位置带着文件走、不许放进内部数据目录
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {projectFolders,safeName} from '../server/project-folders.mjs'

function fixture(t) {
  const base=mkdtempSync(join(tmpdir(),'forma-folders-'))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  const data=join(base,'data'), root=join(base,'项目'), libDir=join(data,'accounts','o')
  const put=(id,file,body)=>{mkdirSync(join(libDir,id),{recursive:true});writeFileSync(join(libDir,id,file),body)}
  put('d1','one.png','design-1');put('d2','two.jpg','design-2');put('b1','board.png','board-1')
  put('d1','model.glb','glb-1')
  const project={id:'1234567890abcdef',name:'婚戒/系列',canvas:'c',items:[
    {id:'d1',kind:'design',title:'第 1 组 · 方案 A',status:'done',file:'one.png'},
    {id:'d2',kind:'design',title:'第 1 组 · 方案 A',status:'done',file:'two.jpg'},
    {id:'b1',kind:'board',title:'第 1 组 · 方案 A · 参数提案',status:'done',file:'board.png'},
    {id:'g1',kind:'design',title:'第 2 组 · 方案 A',status:'generating'}]}
  let saves=0
  const lib={dir:libDir,data:[project],save(){saves++}}
  const folders=projectFolders({root,data,modelFile:(l,item)=>join(l.dir,item.id,'model.glb'),noReveal:true})
  return {base,data,root,project,lib,folders,saves:()=>saves}
}

test('默认文件夹：<项目>/<项目名>-<编号前 8 位>，款式图、参数提案、三维模型分开放，同名加编号；只复制一次',async t=>{
  const {root,project,lib,folders}=fixture(t)
  const dir=join(root,'婚戒 系列-12345678')
  assert.deepEqual(await folders.info(project),{path:dir,display:dir,custom:false,exists:false})
  assert.deepEqual(await folders.sync(lib,project),{copied:4})
  assert.deepEqual(readdirSync(join(dir,'款式图')).sort(),['第 1 组 · 方案 A-d2.jpg','第 1 组 · 方案 A.png'])
  assert.deepEqual(readdirSync(join(dir,'参数提案')),['第 1 组 · 方案 A · 参数提案.png'])
  assert.equal(readFileSync(join(dir,'三维模型','第 1 组 · 方案 A.glb'),'utf8'),'glb-1')
  assert.deepEqual(await folders.sync(lib,project),{copied:0},'已有同样大小的文件不再复制')
  project.name='改名以后'
  assert.equal((await folders.info(project)).path,dir,'项目改名不换文件夹')
})

test('删掉图片：文件夹里那份也删（只删登记过的）；用户自己放的文件不动',async t=>{
  const {root,project,lib,folders}=fixture(t)
  await folders.sync(lib,project)
  const dir=join(root,'婚戒 系列-12345678')
  writeFileSync(join(dir,'款式图','我的备注.txt'),'mine')
  await folders.forget(lib,project,'d1')
  assert.ok(!existsSync(join(dir,'款式图','第 1 组 · 方案 A.png')))
  assert.ok(!existsSync(join(dir,'三维模型','第 1 组 · 方案 A.glb')))
  assert.ok(existsSync(join(dir,'款式图','我的备注.txt')))
})

test('更改位置：空文件夹直接用，非空文件夹里建同名项目文件夹，文件跟着搬；恢复默认；内部数据目录和同名冲突被拒',async t=>{
  const {base,data,root,project,lib,folders}=fixture(t)
  await folders.sync(lib,project)
  const empty=join(base,'客户A');mkdirSync(empty)
  const moved=await folders.move(lib,project,{chosen:empty})
  assert.equal(moved.path,empty);assert.equal(moved.custom,true)
  assert.ok(existsSync(join(empty,'款式图','第 1 组 · 方案 A.png')))
  assert.ok(!existsSync(join(root,'婚戒 系列-12345678')),'原文件夹搬走了')
  const busy=join(base,'桌面');mkdirSync(busy);writeFileSync(join(busy,'别的.txt'),'x')
  const nested=await folders.move(lib,project,{chosen:busy})
  assert.equal(nested.path,join(busy,'客户A'))
  assert.ok(existsSync(join(busy,'别的.txt')))
  await assert.rejects(folders.move(lib,project,{chosen:join(data,'x')}),/内部数据目录/)
  await assert.rejects(folders.move(lib,project,{chosen:'relative/path'}),/完整的文件夹路径/)
  const clash=join(base,'另一处');mkdirSync(join(clash,'客户A'),{recursive:true});writeFileSync(join(clash,'客户A','a'),'a');writeFileSync(join(clash,'b'),'b')
  await assert.rejects(folders.move(lib,project,{chosen:clash}),/同名的文件夹/)
  const back=await folders.move(lib,project,{reset:true})
  assert.equal(back.path,join(root,'婚戒 系列-12345678'));assert.equal(back.custom,false)
  assert.ok(existsSync(join(back.path,'参数提案','第 1 组 · 方案 A · 参数提案.png')))
})

test('自选位置不在了（移动硬盘没接上）：不复制、不替用户建空文件夹，打开时提示找不到',async t=>{
  const {base,project,lib,folders}=fixture(t)
  const drive=join(base,'移动硬盘');mkdirSync(drive)
  await folders.move(lib,project,{chosen:drive})
  rmSync(drive,{recursive:true})
  assert.deepEqual(await folders.sync(lib,project),{skipped:true})
  assert.ok(!existsSync(drive))
  const r=await folders.reveal(lib,project)
  assert.equal(r.missing,true);assert.equal(r.opened,false)
})

test('文件名去掉不能用的字符',()=>{
  assert.equal(safeName('a/b:c*?"<>|d',''),'a b c d')
  assert.equal(safeName('...',"兜底"),'兜底')
})
