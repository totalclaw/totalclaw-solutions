import test from 'node:test'
import assert from 'node:assert/strict'
import {boardEtaRange,boardStartPrefix,boardTimer,learnedEta,nextEta,readBoardStart,staleBoardStarts,storyEtaRange} from '../public/eta-learning.mjs'

// 本机 localStorage 的最小替身
function memoryStorage(entries={}){
  const map=new Map(Object.entries(entries))
  return {
    map,
    get length(){return map.size},
    key:i=>[...map.keys()][i]??null,
    getItem:key=>map.has(key)?map.get(key):null,
    setItem:(key,value)=>map.set(key,String(value)),
    removeItem:key=>map.delete(key)
  }
}

test('learned story and storyboard durations are clamped before they are stored',()=>{
  assert.equal(nextEta(null,90,storyEtaRange),90)
  assert.equal(nextEta('100',1000,storyEtaRange),300,'a slow story counts as 600 s at most')
  assert.equal(nextEta('100',12,storyEtaRange),68,'a very quick story counts as 20 s at least')
  assert.equal(nextEta('5000',120,storyEtaRange),120,'an out-of-range old value is replaced, not kept forever')
  assert.equal(nextEta('600',600,storyEtaRange),600)
  assert.equal(nextEta('100',5,storyEtaRange),null,'absurd durations are not learned')
  assert.equal(nextEta('100',99999,boardEtaRange),null)
  assert.equal(nextEta('100',NaN,storyEtaRange),null)
  for(const used of [10,20,300,600,1200])for(const old of [null,'0','19','abc','700','300']){
    const stored=nextEta(old,used,storyEtaRange)
    if(stored!=null)assert.ok(stored>=20&&stored<=600,old+'/'+used+' → '+stored)
  }
  assert.equal(learnedEta('3000',boardEtaRange,240),240)
  assert.equal(learnedEta('',storyEtaRange,180),180)
  assert.equal(learnedEta('250',storyEtaRange,180),250)
})

test('a storyboard job that runs cleanly teaches its duration and its start key is removed',()=>{
  let now=1_000_000
  const storage=memoryStorage()
  const timer=boardTimer(storage,{etaKey:'eta',now:()=>now})
  const job={jobId:'j1',status:'running',shots:[],total:4}
  assert.deepEqual(timer.tick({job,projectId:'p1'}),{start:1_000_000})
  assert.deepEqual(readBoardStart(storage.getItem(boardStartPrefix+'j1')),{start:1_000_000,skip:false})
  now+=200_000
  assert.deepEqual(timer.tick({job,projectId:'p1'}),{start:1_000_000})
  assert.equal(timer.tick({job:undefined,projectId:'p1',completed:'j1'}),null)
  assert.equal(storage.getItem('eta'),'200')
  assert.equal(storage.getItem(boardStartPrefix+'j1'),null)
  assert.equal(timer.estimate(240),200)
})

test('a job that failed and was repaired restarts its clock and teaches nothing',()=>{
  let now=1_000_000
  const storage=memoryStorage({eta:'300'})
  const timer=boardTimer(storage,{etaKey:'eta',now:()=>now})
  const job={jobId:'j1',status:'running',shots:[],total:4}
  timer.tick({job,projectId:'p1'})
  now+=60_000
  job.status='failed'
  assert.equal(timer.tick({job,projectId:'p1'}),null)
  now+=30*60_000                       // 失败后放了半小时才点「一键修复」
  job.status='running'                 // 修复沿用同一个任务号
  assert.deepEqual(timer.tick({job,projectId:'p1'}),{start:now},'the clock restarts from the repair')
  now+=100_000
  timer.tick({job:undefined,projectId:'p1',completed:'j1'})
  assert.equal(storage.getItem('eta'),'300','nothing learned from a repaired job')
  assert.equal(storage.getItem(boardStartPrefix+'j1'),null)
})

test('the skip mark survives a page reload, and waiting also stops learning',()=>{
  let now=1_000_000
  const storage=memoryStorage({eta:'300'})
  const job={jobId:'j2',status:'waiting',shots:[],total:4}
  boardTimer(storage,{etaKey:'eta',now:()=>now}).tick({job,projectId:'p1'})
  assert.equal(readBoardStart(storage.getItem(boardStartPrefix+'j2')).skip,true)
  const reloaded=boardTimer(storage,{etaKey:'eta',now:()=>now})
  job.status='running'
  now+=100_000
  assert.deepEqual(reloaded.tick({job,projectId:'p1'}),{start:1_000_000})
  reloaded.tick({job:undefined,projectId:'p1',completed:'j2'})
  assert.equal(storage.getItem('eta'),'300')
})

test('start keys are removed when the job goes away in the open project, kept while another project is open',()=>{
  let now=1_000_000
  const storage=memoryStorage({eta:'300'})
  const timer=boardTimer(storage,{etaKey:'eta',now:()=>now})
  const job={jobId:'j3',status:'running',shots:[],total:4}
  timer.tick({job,projectId:'p1'})
  // 换到另一个项目：任务可能还在后台跑，开始时间留着
  timer.tick({job:undefined,projectId:'p2'})
  assert.ok(storage.getItem(boardStartPrefix+'j3'))
  now+=50_000
  assert.deepEqual(timer.tick({job,projectId:'p1'}),{start:1_000_000},'coming back keeps the original start')
  // 任务在打开着的项目里消失但不是这个项目完成的（被放弃、换了来源）：不学习，也清掉
  timer.tick({job:undefined,projectId:'p1',completed:'other'})
  assert.equal(storage.getItem(boardStartPrefix+'j3'),null)
  assert.equal(storage.getItem('eta'),'300')
  // 直接换成新任务：旧任务的开始时间也清掉
  timer.tick({job:{jobId:'a',status:'running',shots:[]},projectId:'p1'})
  timer.tick({job:{jobId:'b',status:'running',shots:[]},projectId:'p1'})
  assert.equal(storage.getItem(boardStartPrefix+'a'),null)
  assert.ok(storage.getItem(boardStartPrefix+'b'))
})

test('start keys older than a day or unreadable are listed for cleanup on startup',()=>{
  const now=10*86_400_000
  const storage=memoryStorage({
    [boardStartPrefix+'old']:String(now-2*86_400_000),
    [boardStartPrefix+'fresh']:String(now-3_600_000),
    [boardStartPrefix+'json']:JSON.stringify({start:now-60_000,skip:true}),
    [boardStartPrefix+'broken']:'nope',
    'frame-studio-storyboard-seconds':'300'
  })
  assert.deepEqual(staleBoardStarts(storage,now).sort(),[boardStartPrefix+'broken',boardStartPrefix+'old'])
})

test('「确认故事，生成分镜」 is locked only while the storyboard job runs or waits, not after it failed',async ctx=>{
  const browser={
    document:{documentElement:{hasAttribute:()=>true}},
    indexedDB:{open:()=>({})},
    localStorage:memoryStorage()
  }
  for(const [key,value] of Object.entries(browser)){
    const previous=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    ctx.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key]})
  }
  const {setLanguage}=await import('../public/locale.mjs')
  setLanguage('zh-CN',false)
  const {workspace}=await import('../public/view.mjs')
  const {fresh,signature}=await import('../public/projects.mjs')
  const p=fresh()
  p.brief='白茶广告'
  p.stories=[1,2,3].map(i=>({id:'story-'+i,title:'方案'+i,summary:'梗概',script:'镜头1：画面：茶。'}))
  p.selected='story-1'
  p.storySignature=signature(p)
  const shotsButton=job=>/<button[^>]*data-action="shots"[^>]*>/.exec(workspace(p,{media:new Map(),filter:'all',storyboardJob:job}))?.[0]
  const job=(status,extra={})=>({jobId:'j1',status,message:'正在写分镜…',shots:[],total:4,...extra})
  assert.doesNotMatch(shotsButton(undefined),/disabled/)
  assert.match(shotsButton(job('running')),/disabled/)
  assert.match(shotsButton(job('waiting')),/disabled/)
  const blockage={phase:'shot',shotId:'s1',failureToken:'f',detail:'第 1 镜没写好',canRepair:true}
  assert.doesNotMatch(shotsButton(job('failed',{blockage})),/disabled|分镜正在生成/,'a repairable failed job can still be restarted')
  assert.match(shotsButton(job('failed',{blockage,repairing:true})),/disabled/)
  assert.doesNotMatch(shotsButton(job('failed',{blockage:{...blockage,canRepair:false}})),/disabled/)
})

test('an open language menu and its focused option survive a full re-render',async()=>{
  const {languageMenuState,restoreLanguageMenu}=await import('../public/language-menu.mjs')
  // 最小的页头替身：每次「重画」都新建一组元素，像 root.innerHTML 那样
  const doc={activeElement:null}
  function header(){
    const toggle={attrs:{},setAttribute(k,v){this.attrs[k]=v},focus(){doc.activeElement=this}}
    toggle.closest=selector=>selector==='[data-lang-toggle]'?toggle:null
    const options=['zh-CN','en','ar'].map(code=>{
      const option={dataset:{langOption:code},focus(){doc.activeElement=option}}
      option.closest=selector=>selector==='[data-lang-option]'?option:null
      return option
    })
    const menu={hidden:true}
    const parts=[toggle,menu,...options]
    const picker={
      querySelector:selector=>selector==='[role=listbox]'?menu:selector==='[data-lang-toggle]'?toggle:null,
      querySelectorAll:selector=>selector==='[data-lang-option]'?options:[],
      contains:node=>parts.includes(node)
    }
    return {ownerDocument:doc,querySelector:selector=>selector==='[data-lang-picker]'?picker:null,toggle,menu,options}
  }
  let root=header()
  assert.equal(languageMenuState(root),null,'nothing to keep while the menu is closed and not focused')
  root.menu.hidden=false
  root.options[1].focus()
  const state=languageMenuState(root)
  assert.deepEqual(state,{open:true,focus:'en'})
  root=header()                      // 重画：新的页头，列表默认关着
  doc.activeElement=null
  restoreLanguageMenu(state,root)
  assert.equal(root.menu.hidden,false)
  assert.equal(root.toggle.attrs['aria-expanded'],'true')
  assert.equal(doc.activeElement,root.options[1])
  // 只是焦点在按钮上（列表关着）：重画后焦点回到按钮
  root.menu.hidden=true
  root.toggle.focus()
  const onToggle=languageMenuState(root)
  assert.deepEqual(onToggle,{open:false,focus:'toggle'})
  root=header()
  restoreLanguageMenu(onToggle,root)
  assert.equal(root.menu.hidden,true)
  assert.equal(doc.activeElement,root.toggle)
})

test('撰写镜头阶段按每镜用时倒计时，并学习每镜耗时', async () => {
  const {shotPace} = await import('../public/eta-learning.mjs')
  const store = new Map(), storage = {getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v)}
  let clockNow = 0
  const pace = shotPace(storage, {now: () => clockNow, fallback: 100})
  assert.equal(pace.tick({jobId: 'a', status: 'running', total: 0, shots: []}), null, '时间表没排好时不算')
  let r = pace.tick({jobId: 'a', status: 'running', total: 3, shots: []})
  assert.equal(r.remaining, 3); assert.equal(r.left, 300)
  clockNow = 40_000
  r = pace.tick({jobId: 'a', status: 'running', total: 3, shots: []})
  assert.equal(r.left, 260, '当前这镜已用的时间要扣掉')
  clockNow = 60_000
  r = pace.tick({jobId: 'a', status: 'running', total: 3, shots: [{}]})
  assert.equal(store.get('frame-studio-shot-seconds'), '60', '写完一镜后记下实际每镜用时')
  assert.equal(r.remaining, 2); assert.equal(r.left, 2 * 60)
  assert.ok(r.share > 0.3 && r.share < 0.4)
  clockNow = 300_000
  r = pace.tick({jobId: 'a', status: 'running', total: 3, shots: [{}], attempts: 1})
  clockNow = 310_000
  pace.tick({jobId: 'a', status: 'running', total: 3, shots: [{}, {}], attempts: 1})
  assert.equal(store.get('frame-studio-shot-seconds'), '60', '重试过的那一镜不学')
  assert.equal(pace.tick({jobId: 'a', status: 'done', total: 3, shots: [{}, {}, {}]}), null)
})

test('其它忙碌提示：逐镜复核按每步倒计时，单件事按学到的用时', async () => {
  const {stepPace,busyKind} = await import('../public/eta-learning.mjs')
  const store = new Map(), storage = {getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v)}
  let now = 0
  const pace = stepPace(storage, {now: () => now, fallback: 60})
  assert.equal(busyKind('正在复核第 1 / 3 镜的出镜资产与提示词…（已等待 30 秒）'), '正在复核第 # / # 镜的出镜资产与提示词…')
  let r = pace.tick('正在复核第 1 / 3 镜的出镜资产与提示词…')
  assert.equal(r.remaining, 3); assert.equal(r.left, 180)
  now = 30_000
  r = pace.tick('正在复核第 1 / 3 镜的出镜资产与提示词…（已等待 30 秒）')
  assert.equal(r.left, 150, '「已等待」后缀不算新的提示')
  now = 40_000
  r = pace.tick('正在复核第 2 / 3 镜的出镜资产与提示词…')
  assert.equal(r.remaining, 2); assert.equal(r.left, 2 * 40, '第一步用了 40 秒，学到每步 40 秒')
  now = 100_000
  assert.equal(pace.tick(''), null)
  r = pace.tick('正在整理资产清单…')
  assert.equal(r.left, 60); assert.equal(r.remaining, undefined)
  now = 120_000; pace.tick('')
  now = 200_000
  assert.equal(pace.tick('正在整理资产清单…').left, 20, '单件事学到 20 秒')
})
