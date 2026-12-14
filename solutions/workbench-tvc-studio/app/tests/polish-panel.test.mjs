import test from 'node:test'
import assert from 'node:assert/strict'

// 页面侧 AI 润色框：不开浏览器，用最小的 document 替身走一遍「打开 → 润色 → 对照 → 采用 / 放弃」
const handlers={},slots=new Map()
const stubs={
  document:{
    documentElement:{hasAttribute:()=>false},
    addEventListener:(type,fn)=>{handlers[type]=fn},
    querySelectorAll(selector){
      const key=/data-polish-slot="([^"]+)"/.exec(selector)?.[1]
      if(!key)return []
      if(!slots.has(key))slots.set(key,{innerHTML:''})
      return [slots.get(key)]
    },
    querySelector:()=>null
  },
  CSS:{escape:value=>value},
  localStorage:{getItem:()=>null,setItem(){}},
  indexedDB:{open:()=>({})}
}
for(const [key,value] of Object.entries(stubs))Object.defineProperty(globalThis,key,{configurable:true,value})

const {initPolish,polishButton,polishPanel}=await import('../public/polish-module.mjs')

const story={id:'story-1',title:'清晨一杯',angle:'慢生活',summary:'她在窗边泡茶。',script:'镜头1：画面：晨光照进窗台。'}
const project={id:'p1',brief:'白茶广告',platform:'抖音',duration:15,stories:[structuredClone(story)],shots:[],assets:[]}
let busy='',applied=[]
initPolish({project:()=>project,busy:()=>busy,writerKey:()=>'key',writerReady:()=>true,
  context:()=>({brief:project.brief,platform:project.platform,duration:project.duration}),
  apply:{async story(id,fields){applied.push([id,fields])}}})

const dataset=(polish,extra={})=>({polish,polishKind:'story',polishId:'story-1',...extra})
const click=polish=>handlers.click({target:{closest:()=>({disabled:false,dataset:dataset(polish)})}})
const type=value=>handlers.input({target:{dataset:dataset('instruction'),value}})
const slot=()=>slots.get('story|story-1')?.innerHTML??''
const settle=async()=>{for(let i=0;i<5;i++)await new Promise(resolve=>setTimeout(resolve,0))}

test('the toggle opens an inline box with an optional instruction and a polish button',()=>{
  assert.match(polishButton('story','story-1'),/data-polish="toggle"[^>]*aria-expanded="false"/u)
  assert.equal(polishPanel('story','story-1'),'<div class="polish-slot" data-polish-slot="story|story-1"></div>')
  click('toggle')
  assert.match(slot(),/data-polish="instruction"/u)
  assert.match(slot(),/想怎么改？例如：更有悬念、口语一点、突出续航/u)
  assert.match(slot(),/data-polish="run"/u)
  assert.match(polishButton('story','story-1'),/aria-expanded="true"/u)
  assert.match(polishButton('story','story-1',{disabled:true}),/ disabled /u)
  polishButton('story','story-1')
})

test('a polished story is previewed before and after, and applied only through the edit hook',async t=>{
  const polished={...story,title:'窗边的第一杯茶'}
  const fetch=t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,'/api/studio')
    const {action,input,credentials}=JSON.parse(init.body)
    assert.equal(action,'polishStory')
    assert.deepEqual(credentials,{apiKey:'key'})
    assert.deepEqual(input,{brief:'白茶广告',platform:'抖音',duration:15,instruction:'更有悬念',
      story:{title:story.title,angle:story.angle,summary:story.summary,script:story.script}})
    return Response.json({story:{title:polished.title,angle:story.angle,summary:story.summary,script:story.script}})
  })
  type('更有悬念')
  click('run')
  await settle()
  assert.equal(fetch.mock.callCount(),1)
  assert.match(slot(),/润色结果（还没保存）/u)
  assert.match(slot(),/清晨一杯[\s\S]*窗边的第一杯茶/u)
  assert.match(slot(),/未改动：创意方向、故事梗概、脚本正文/u)
  assert.deepEqual(project.stories[0],story,'nothing is applied before 采用')
  assert.deepEqual(applied,[])
  click('apply')
  await settle()
  assert.deepEqual(applied,[['story-1',{title:polished.title,angle:story.angle,summary:story.summary,script:story.script}]])
  assert.equal(slot(),'','the box closes after applying')
})

test('a failed polish shows a Chinese error and keeps the original text',async t=>{
  applied=[]
  t.mock.method(globalThis,'fetch',async()=>Response.json({error:'AI 润色超过 1 分钟没有完成（主模型较慢），原文没有改动。请稍后再试，或把要求写得更具体些。'},{status:504}))
  click('toggle')
  click('run')
  await settle()
  assert.match(slot(),/class="error"[^>]*>润色没有完成：AI 润色超过 1 分钟没有完成/u)
  assert.doesNotMatch(slot(),/data-polish="apply"/u)
  assert.deepEqual(applied,[])
  assert.deepEqual(project.stories[0],story)
})

test('text changed while polishing is never overwritten, and discard keeps everything',async t=>{
  applied=[]
  t.mock.method(globalThis,'fetch',async()=>Response.json({story:{...story,title:'新标题'}}))
  click('run')
  await settle()
  assert.match(slot(),/data-polish="apply"/u)
  click('discard')
  assert.doesNotMatch(slot(),/data-polish="apply"/u)
  click('run')
  await settle()
  project.stories[0].title='用户刚手改的标题'
  click('apply')
  await settle()
  assert.deepEqual(applied,[])
  assert.match(slot(),/这段内容在润色期间被改过了，请重新润色。/u)
  assert.equal(project.stories[0].title,'用户刚手改的标题')
  project.stories[0].title=story.title
})

test('nothing runs or applies while the page is busy',async t=>{
  applied=[]
  const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json({story:{...story,summary:'热气慢慢升起。'}}))
  click('run')
  await settle()
  assert.equal(fetch.mock.callCount(),1)
  busy='正在生成分镜…'
  click('apply')
  click('run')
  await settle()
  assert.equal(fetch.mock.callCount(),1)
  assert.deepEqual(applied,[])
  // 页面忙时整页重画，框里的输入和按钮都是灰的
  assert.match(polishPanel('story','story-1'),/data-polish="run"[^>]* disabled/u)
  assert.match(polishPanel('story','story-1'),/data-polish="apply"[^>]* disabled/u)
  busy=''
  click('apply')
  await settle()
  assert.equal(applied.length,1)
})

test('boxes on the same story id in two projects are kept apart, and neither request is dropped',async t=>{
  const other={id:'p2',brief:'绿茶广告',platform:'抖音',duration:15,stories:[{...structuredClone(story),title:'午后一杯'}],shots:[],assets:[]}
  let open=project
  initPolish({project:()=>open,busy:()=>'',writerKey:()=>'key',writerReady:()=>true,
    context:()=>({brief:open.brief,platform:open.platform,duration:open.duration}),apply:{async story(){}}})
  const pending=[],signals=[]
  t.mock.method(globalThis,'fetch',(_url,init)=>{
    signals.push(init.signal)
    return new Promise(resolve=>pending.push(resolve))
  })
  click('toggle')
  click('run')
  await settle()
  assert.match(slot(),/正在润色…/u)
  // 切到另一个项目，在同 id 的故事卡上开框：新开一个框，不顶掉上一个项目的框
  open=other
  assert.doesNotMatch(polishPanel('story','story-1'),/polish-box/u)
  click('toggle')
  click('run')
  await settle()
  assert.equal(signals.length,2)
  assert.equal(signals[0].aborted,false,'the first project keeps waiting for its own result')
  pending[0](Response.json({story:{...story,title:'窗边的第一杯茶'}}))
  pending[1](Response.json({story:{...other.stories[0],title:'午后的第二杯茶'}}))
  await settle()
  assert.match(polishPanel('story','story-1'),/午后的第二杯茶/u)
  assert.doesNotMatch(polishPanel('story','story-1'),/窗边的第一杯茶/u)
  open=project
  assert.match(polishPanel('story','story-1'),/窗边的第一杯茶/u)
  // 收尾：两个项目的框都关掉
  click('toggle')
  open=other
  click('toggle')
  assert.equal(polishPanel('story','story-1'),'<div class="polish-slot" data-polish-slot="story|story-1"></div>')
})

test('the box says what it polishes; a field button polishes only that field and other edits are dropped',async t=>{
  const proj={id:'p9',brief:'白茶广告',platform:'抖音',duration:15,stories:[structuredClone(story)],shots:[],assets:[]}
  const saved=[]
  initPolish({project:()=>proj,busy:()=>'',writerKey:()=>'key',writerReady:()=>true,
    context:()=>({brief:proj.brief,platform:proj.platform,duration:proj.duration}),apply:{async story(id,fields){saved.push(fields)}}})
  const only=(polish,extra)=>handlers.click({target:{closest:()=>({disabled:false,checked:extra?.checked,dataset:dataset(polish,extra)})}})
  only('toggle',{polishOnly:'summary'})
  assert.match(slot(),/润色这个故事方案的：/u)
  assert.match(slot(),/data-polish-field="summary" checked/u)
  assert.doesNotMatch(slot(),/data-polish-field="title" checked/u)
  let sent
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    sent=JSON.parse(init.body).input
    return Response.json({story:{...story,title:'模型顺手改的标题',summary:'她在窗边慢慢泡一壶白茶。'}})
  })
  click('run')
  await settle()
  assert.match(sent.instruction,/^只改「故事梗概」，其他内容一字不改。/u)
  assert.doesNotMatch(slot(),/模型顺手改的标题/u,'unchecked fields are never taken')
  click('apply')
  await settle()
  assert.deepEqual(saved,[{title:story.title,angle:story.angle,summary:'她在窗边慢慢泡一壶白茶。',script:story.script}])
  // 勾选框：全部取消就不能润色
  only('toggle',{polishOnly:'title'})
  only('scope',{polishField:'title',checked:false})
  assert.match(slot(),/data-polish="run"[^>]* disabled/u)
  click('toggle')
})
