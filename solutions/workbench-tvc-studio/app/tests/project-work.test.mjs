// 每个功能都落在项目里：从「开始创作」点功能先建项目，工作状态存进项目，导出写进项目文件夹，「我的项目」里能继续
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {WORK_TOOLS,isWorkTool,workTool,workKey,pickState,restoreState,workSig,withProject,settleRunning} from '../public/work-state.mjs'

const src=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8')

test('功能清单和「开始创作」的工具条、常用流程一一对应', ()=>{
  const tp=src('tool-pages.mjs')
  const ids=[...tp.matchAll(/\{id:'([^']+)',title:'([^']+)'/g)].map(m=>[m[1],m[2]])
  assert.ok(ids.length>=17)
  for(const [id,title] of ids)assert.equal(WORK_TOOLS[id],title,id)
  assert.equal(isWorkTool('gen:tts'),true)
  assert.equal(isWorkTool('nope'),false)
})

test('项目是从哪个功能建的：tool 优先，老的画布项目按画布，其它按 AI 文字成片', ()=>{
  assert.equal(workTool({tool:'marketing'}),'marketing')
  assert.equal(workTool({canvas:true}),'canvas')
  assert.equal(workTool({}),'story')
  assert.equal(workTool({tool:'bogus'}),'story')
  assert.equal(workKey('edit'),'batch')
  assert.equal(workKey('color'),'color')
})

test('存档：只取列出的字段、深拷贝、文件原样；恢复时只写页面认得的键，其它回到默认', ()=>{
  const file=new Blob(['x'],{type:'image/png'})
  const st={a:1,list:[{x:1}],file,fn:()=>1,skip:2}
  const snap=pickState(st,['a','list','file','fn','missing'])
  assert.deepEqual(Object.keys(snap),['a','list','file'])
  assert.equal(snap.file,file)
  snap.list[0].x=9
  assert.equal(st.list[0].x,1,'深拷贝，改存档不影响页面')
  const target={a:5,list:[],extra:'keep?'}
  restoreState(target,{a:0,list:[],extra:'默认'},{a:3,unknown:1})
  assert.deepEqual(target,{a:3,list:[],extra:'默认'})
  restoreState(target,{a:0,list:[],extra:'默认'},null)
  assert.equal(target.a,0,'没有存档就是空白的新内容')
  assert.equal(workSig({f:file}),workSig({f:new Blob(['y'],{type:'image/png'})}),'同名同大小的文件按同一份算')
  assert.notEqual(workSig({a:1}),workSig({a:2}))
})

test('接口带上项目；上次没做完的条目改成已停止', ()=>{
  assert.equal(withProject('/api/x',{id:'p1',name:'泰途 物业'}),'/api/x?project=p1&name=%E6%B3%B0%E9%80%94%20%E7%89%A9%E4%B8%9A')
  assert.equal(withProject('/api/x?folder=a',{id:'p1',name:''}),'/api/x?folder=a&project=p1&name=')
  assert.equal(withProject('/api/x',null),'/api/x')
  assert.deepEqual(settleRunning([{state:'working'},{state:'done'},{state:'waiting'}]).map(r=>r.state),['stopped','done','stopped'])
})

test('点功能先弹「新建项目」，同一功能做过的可以接着做；建好后打开这个项目里的功能页', ()=>{
  const tp=src('tool-pages.mjs'),studio=src('studio.mjs')
  assert.match(tp,/if\(act==='open'\)\{if\(o\.newWork\)o\.newWork\(val\);else open\(val\);return\}/)
  assert.match(studio,/newWork:tool=>void newWorkDialog\(tool\)/)
  assert.match(studio,/filter\(x=>workTool\(x\)===tool\)/)
  assert.match(studio,/data-action="continueWork"/)
  assert.match(studio,/if\(tool!=='story'\)project\.tool=tool/)
  // 换成这个项目再打开页面：剪辑、导出、作品都按它存
  assert.match(studio,/if\(p\.id!==project\.id\)await useProject\(project\)/)
  assert.match(studio,/marketingPage\.show\(\{fresh:true\}\)/)
  assert.match(studio,/batchPage\.show\(\{fresh:true,blank:tool==='edit'\}\)/)
  assert.match(studio,/await toolPages\.openWork\(tool\)/)
  // 「我的项目」/ 最近项目点开：回到建它的那个功能
  assert.match(studio,/const tool=workTool\(project\)\n\s*if\(tool==='story'\)/)
  const pp=src('projects-page.mjs')
  assert.match(pp,/const cont=t\('继续\{0\}',/)
  assert.match(pp,/data-action="openProjectStudio"/)
})

test('各功能页：打开时换成项目里存的，重画后存回项目', ()=>{
  const tp=src('tool-pages.mjs')
  for(const n of ['slice','tool','slides','gen'])assert.match(tp,new RegExp(`remember\\('${n}'\\)\\n  \\}`),n)
  assert.match(tp,/if\(!o\.work\|\|!o\.pages\.is\(name\)\)return/,'看不见的页面不存（换项目时不会把上一个项目的内容存进新项目）')
  assert.match(tp,/const saved=o\.work\?\.load\(workKey\(id\)\)\|\|null/)
  const mk=src('marketing-page.mjs')
  assert.match(mk,/if\(opts\.fresh&&!st\.running&&!st\.genBusy&&!st\.busy\)restore\(\)/)
  assert.match(mk,/o\.work\.save\('marketing'/)
  const bc=src('batch-cut.mjs')
  assert.match(bc,/if\(opts\.fresh&&!state\.running\)restoreWork\(\)/)
  // 不能和撤销 / 重做用的 restore(from,to) 重名（同名函数后一个会盖掉前一个）
  assert.equal((bc.match(/^  function restore\(/gm)||[]).length,1)
  assert.match(bc,/o\.work\.save\('batch'/)
  // 导入时的临时编号换成素材库 id，重新打开时时间线还对得上素材
  assert.match(bc,/const keepId=src=>src\?\.lib\?'lib-'\+src\.lib:src\?\.id/)
})

test('导出、生成的作品写进项目文件夹；重新打开能读回已导出的成片', ()=>{
  const server=readFileSync(new URL('../local/server.mjs',import.meta.url),'utf8')
  assert.match(server,/if\(!pid\|\|pid===DEFAULT_ID\)return cutRoot\n\s*return join\(create\?await folders\.ensure\(pid,pname\):await folders\.folder\(pid,pname\),'成片'\)/)
  for(const fn of ['saveCutFile','writeCutProject','embedCutCover','readCutFile','revealCutFolder'])assert.match(server,new RegExp(`async function ${fn}\\(req,res(,url)?\\)\\{[\\s\\S]{0,700}cutBase\\(url`),fn)
  assert.match(server,/exportRootFor:url=>cutBase\(url,true\)/)
  assert.match(server,/const root=!pid\|\|pid===DEFAULT_ID\?await folders\.folder\(DEFAULT_ID\):await folders\.ensure\(pid/)
  const mk=src('marketing-page.mjs'),bc=src('batch-cut.mjs'),tp=src('tool-pages.mjs')
  assert.equal((mk.match(/here\('\/api\/batch-cut\/save/g)||[]).length,2)
  assert.equal((bc.match(/here\('\/api\/batch-cut\/save/g)||[]).length,3)
  assert.match(mk,/here\('\/api\/batch-cut\/file'\)/)
  assert.match(tp,/withProject\('\/api\/media\/export-clips',o\.work\?\.project\(\)\)/)
  assert.match(tp,/withProject\('\/api\/works\/add',o\.work\?\.project\(\)\)/)
})
