import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {worksStore,finishedMedia,workbenchBoard} from '../local/works.mjs'

const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const LIB='abcdef0123456789'
async function scratch(t){
  const work=await mkdtemp(join(tmpdir(),'frame-works-'))
  t.after(()=>rm(work,{recursive:true,force:true}))
  return work
}
// 素材库替身：只有 load / adopt
function fakeLibrary(work){
  const items=new Map([[LIB,{id:LIB,ext:'.mp4',name:'AI 生成.mp4'}]])
  return {items,async load(id){const it=items.get(id);if(!it)throw Object.assign(new Error('gone'),{status:404});return it},
    adopts:0,async adopt(file,name){this.adopts++;const id='fedcba9876543210';items.set(id,{id,ext:'.mp4',name,from:file});return items.get(id)}}
}

test('默认项目：登记、列出、去重、删除（素材库视频只记 id，删除不动素材库）',async t=>{
  const work=await scratch(t),library=fakeLibrary(work)
  await mkdir(join(work,'素材库',LIB),{recursive:true});await writeFile(join(work,'素材库',LIB,'source.mp4'),'video')
  const s=worksStore({work,library,ffmpeg:''})
  const video=(await s.add({kind:'video',source:'own',libraryId:LIB,prompt:'清晨办公室，镜头缓缓推近'})).work
  assert.equal(video.libraryId,LIB);assert.equal(video.file,undefined)
  const image=(await s.add({kind:'image',source:'own',image:PNG,prompt:'科技蓝海报'})).work
  assert.match(image.file,/\.png$/)
  const saved=await readFile(join(s.filesDir,image.file))
  assert.equal(saved.subarray(1,4).toString(),'PNG')
  const audio=(await s.add({kind:'audio',audio:{mimeType:'audio/wav',base64:Buffer.from('RIFF....WAVE').toString('base64')},prompt:'配音文案'})).work
  assert.match(audio.file,/\.wav$/)
  // 同一条素材库视频只记一次
  assert.equal((await s.add({kind:'video',libraryId:LIB})).duplicate,true)
  await assert.rejects(s.add({kind:'image',image:'data:text/html;base64,PGI+'}),/图片数据无效/)
  await assert.rejects(s.add({kind:'video',libraryId:'0000000000000000'}),/找不到/)
  await assert.rejects(s.add({kind:'image',url:'http://example.com/a.png'}),/https/)
  let listed=await s.list()
  assert.equal(listed.count,3);assert.equal(listed.cover,'/media/proj-4.webp')
  assert.deepEqual(listed.works.map(w=>w.kind).sort(),['audio','image','video'])
  assert.equal((await s.list(true)).works.length,0)
  // 文件读取：自己的文件 / 素材库原片
  assert.equal((await s.file(image.id)).type,'image/png')
  assert.equal((await s.file(video.id)).path,join(work,'素材库',LIB,'source.mp4'))
  // 删除要确认；只删自己的文件
  await assert.rejects(s.remove({id:image.id}),/确认/)
  await s.remove({id:image.id,confirmed:true})
  assert.deepEqual((await readdir(s.filesDir)).filter(f=>f.endsWith('.png')),[])
  await s.remove({id:video.id,confirmed:true})
  assert.equal(await readFile(join(work,'素材库',LIB,'source.mp4'),'utf8'),'video')
  assert.ok(library.items.has(LIB))
  listed=await s.list()
  assert.deepEqual(listed.works.map(w=>w.id),[audio.id])
  const stored=JSON.parse(await readFile(join(work,'默认项目','works.json'),'utf8'))
  assert.equal(stored.works.length,1)
})

test('素材库里被删了的视频标 missing，不能去剪辑',async t=>{
  const work=await scratch(t),library=fakeLibrary(work)
  const s=worksStore({work,library,ffmpeg:''})
  const w=(await s.add({kind:'video',libraryId:LIB})).work
  library.items.delete(LIB)
  assert.equal((await s.list()).works[0].missing,true)
  await assert.rejects(s.toLibrary(w.id),/不在素材库/)
})

// 按本机 LibTV CLI 实测的输出形状做的替身（project list / node list / node <id> / download）
function fakeLibtv(o={}){
  const calls=[],downloads=[]
  const boards=[
    {id:1,uuid:'e8aa4b194a32480c946f22f7b7ab7823',name:'TVC · AI 生成 · 000000000000',visibility:0,ownerId:1,createdAtMs:1796701536000,updatedAtMs:1796701536000,projectType:0,bizScene:0,source:0},
    {id:2,uuid:'3cb03ac8cecb4a1a8ef9bfd5b0c05058',name:'画布 1',visibility:0,ownerId:1,createdAtMs:1796600000000,updatedAtMs:1796600000000,projectType:0,bizScene:0,source:0},
  ]
  const nodes={
    e8aa4b194a32480c946f22f7b7ab7823:[{id:'v-RZEU2WlfsC',type:'video',name:'AI 视频生成 · f550538c'},{id:'i-new',type:'image',name:'AI 图片设计 · 1a2b3c4d'},{id:'v-loading',type:'video',name:'生成中'},{id:'i-upload',type:'image',name:'参考图'},{id:'t-text',type:'text',name:'文本'}],
    '3cb03ac8cecb4a1a8ef9bfd5b0c05058':[{id:'a-music',type:'audio',name:'配乐'}],
  }
  const url=['https://libtv-res.liblib.art/sd-gen-save-img/x.mp4']
  const detail={
    'v-RZEU2WlfsC':{type:'video',name:'AI 视频生成 · f550538c',url,params:{prompt:'根据泰途AI的介绍，你生成一个宣传视频',model:'Seedance 2.5（样片模式）'},taskInfo:{taskId:'20261208114503654957164',loading:false,status:2,progressPercent:100}},
    'i-new':{type:'image',name:'AI 图片设计 · 1a2b3c4d',url:['https://libtv-res.liblib.art/x.png'],params:{prompt:'海报'},taskInfo:{taskId:'20261209080000000000001',loading:false,status:2},_updatedAtMs:1796800000000},
    'v-loading':{type:'video',name:'生成中',url:[],taskInfo:{loading:true,status:1}},
    'i-upload':{type:'image',name:'参考图',url:['https://libtv-res.liblib.art/ref.png']},
    'a-music':{type:'audio',name:'配乐',url:['https://libtv-res.liblib.art/m.mp3'],params:{prompt:'轻快配乐'},taskInfo:{loading:false,status:2}},
  }
  const run=async(args)=>{
    calls.push(args)
    if(o.signedOut)throw Object.assign(new Error('请登录自己的 LibTV 账号。'),{status:401})
    if(args[0]==='project'&&args[1]==='list')return {projectMetaList:Number(args[args.indexOf('--page')+1])===1?boards:[],total:boards.length}
    if(args[0]==='node'&&args[1]==='list'){const p=args[3];return {projectUuid:p,scope:'all',count:nodes[p].length,nodes:nodes[p]}}
    if(args[0]==='node'){const d=detail[args[1]];return {nodeKey:args[1],data:d,nodeType:d.type,name:d.name}}
    if(args[0]==='download'){
      const node=args[args.indexOf('-n')+1],dir=args.at(-1),d=detail[node]
      downloads.push(node)
      await writeFile(join(dir,d.name+(d.type==='video'?'.mp4':d.type==='image'?'.png':'.mp3')),'media:'+node)
      return {}
    }
    assert.fail('不该调用：'+args.join(' '))
  }
  return {run,calls,downloads}
}
const settle=async s=>{await s.sync.done;return s.status()}

test('LibTV 拉取：只读、只拉生成完的、按画布范围、拉过的不再下载',async t=>{
  const work=await scratch(t)
  const lib=fakeLibrary(work),s=worksStore({work,library:lib,ffmpeg:''})
  const lt=fakeLibtv()
  s.startSync(lt.run,{scope:'workbench'})
  let st=await settle(s)
  assert.equal(st.state,'done',st.error)
  assert.equal(st.boards,1)
  // 新的在前：图片节点（12-09）先于视频（12-08）
  assert.deepEqual(lt.downloads,['i-new','v-RZEU2WlfsC'])
  let works=(await s.list()).works
  assert.equal(works.length,2)
  const v=works.find(w=>w.kind==='video')
  assert.equal(v.source,'libtv');assert.equal(v.prompt,'根据泰途AI的介绍，你生成一个宣传视频');assert.equal(v.model,'Seedance 2.5（样片模式）')
  assert.deepEqual(v.remote,{project:'e8aa4b194a32480c946f22f7b7ab7823',node:'v-RZEU2WlfsC'})
  assert.equal(new Date(v.createdAt).toISOString(),'2026-12-08T03:45:03.000Z')
  assert.equal(await readFile(join(s.filesDir,v.file),'utf8'),'media:v-RZEU2WlfsC')
  // 再拉一次（全部画布）：之前的不重复下载，只多出另一张画布上的配乐
  s.startSync(lt.run,{scope:'all'})
  st=await settle(s)
  assert.equal(st.state,'done');assert.equal(st.boards,2);assert.equal(st.pulled,1)
  assert.deepEqual(lt.downloads,['i-new','v-RZEU2WlfsC','a-music'])
  s.startSync(lt.run,{scope:'all'})
  st=await settle(s)
  assert.equal(st.pulled,0);assert.match(st.message,/没有新的作品/)
  assert.equal((await s.list()).count,3)
  // 只读：不生成、不建不删不改、不退登；下载声明会员无水印
  for(const a of lt.calls){
    assert.ok(!a.includes('--run'),a.join(' '))
    assert.ok(!['create','delete','update','use','logout','upload','login'].some(w=>a.includes(w)),a.join(' '))
    assert.ok(['project','node','download'].includes(a[0]),a.join(' '))
  }
  assert.ok(lt.calls.filter(a=>a[0]==='download').every(a=>a.includes('--watermark')))
  // 临时下载目录清掉了
  await assert.rejects(readdir(join(work,'默认项目','.pulling')),{code:'ENOENT'})
  // 去剪辑：拉下来的视频收进素材库一次，之后直接用
  const first=await s.toLibrary(v.id),again=await s.toLibrary(v.id)
  assert.equal(first.libraryId,'fedcba9876543210');assert.deepEqual(again,first)
  assert.equal(lib.adopts,1)
  await assert.rejects(s.toLibrary(works.find(w=>w.kind==='image').id),/只有视频/)
})

test('LibTV 拉取：每次上限、页面生成的作品按任务号去重、没登录给出去处',async t=>{
  const work=await scratch(t)
  const s=worksStore({work,library:fakeLibrary(work),ffmpeg:''})
  // 生成页已登记的 LibTV 样片（素材库 id + 任务号 → 回执里的画布节点）
  const task=randomUUID(),owner='a'.repeat(64)
  await mkdir(join(work,'personal-studio','libtv-jobs',owner),{recursive:true})
  await writeFile(join(work,'personal-studio','libtv-jobs',owner,task+'.json'),JSON.stringify({free:'video',project:'e8aa4b194a32480c946f22f7b7ab7823',node:'v-RZEU2WlfsC',state:'done'}))
  const mine=(await s.add({kind:'video',source:'libtv',libraryId:LIB,libtvTask:task,prompt:'宣传视频'})).work
  assert.deepEqual(mine.remote,{project:'e8aa4b194a32480c946f22f7b7ab7823',node:'v-RZEU2WlfsC'})
  const lt=fakeLibtv()
  s.startSync(lt.run,{scope:'workbench',limit:1})
  let st=await settle(s)
  assert.deepEqual(lt.downloads,['i-new'])
  assert.equal(st.pulled,1)
  s.startSync(lt.run,{scope:'workbench'})
  st=await settle(s)
  assert.deepEqual(lt.downloads,['i-new'],'已登记的样片不再下载')
  assert.equal((await s.list()).count,2)
  // 没登录
  const out=fakeLibtv({signedOut:true})
  s.startSync(out.run,{scope:'all'})
  st=await settle(s)
  assert.equal(st.state,'failed');assert.match(st.error,/模型配置 → LibTV 账号/)
  assert.throws(()=>s.startSync(null,{}),/LibTV CLI/)
})

test('节点判定与画布范围',()=>{
  assert.equal(workbenchBoard('TVC · AI 生成 · 000000000000'),true)
  assert.equal(workbenchBoard('TVC · 夏日新品 · 0a1b2c3d4e5f'),true)
  assert.equal(workbenchBoard('画布 1'),false)
  assert.equal(finishedMedia({data:{type:'video',url:['https://x/y.mp4'],taskInfo:{status:2,loading:false}}}),'video')
  assert.equal(finishedMedia({data:{type:'video',url:[],taskInfo:{status:2}}}),null)
  assert.equal(finishedMedia({data:{type:'video',url:['https://x/y.mp4'],taskInfo:{status:3,failReason:'x'}}}),null)
  assert.equal(finishedMedia({data:{type:'image',url:['https://x/y.png']}}),null,'上传的参考素材不算作品')
  assert.equal(finishedMedia({data:{type:'text',url:['https://x'],taskInfo:{status:2}}}),null)
})
