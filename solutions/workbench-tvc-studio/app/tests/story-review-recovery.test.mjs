import test from 'node:test'
import assert from 'node:assert/strict'
import {generateStories} from '../services/writer.mjs'
import {api} from '../services/api.mjs'
import {readStoryProgress} from '../public/story-progress.mjs'

const drafts=[
  {title:'掌心',angle:'用手的比例呈现杯壁厚度。',summary:'手托起杯底。',script:'石砌窗台上，手托起杯底，晨光透过杯壁。'},
  {title:'光沿',angle:'近看杯沿，再拉远。',summary:'沿口的反光勾出轮廓。',script:'石砌窗台上，斜光沿杯口滑过，镜头快速拉远。'},
  {title:'一滴',angle:'一滴雨带起杯中的涟漪。',summary:'雨落进杯中，水面轻轻起伏。',script:'石砌窗台上，一滴雨从窗棂落进杯中，水面泛起一圈涟漪。'}
]

function input(premium=true){
  return {brief:(premium?'TVC广告':'拍一支产品短片')+'。全片无旁白。',platform:'抖音',ratio:'9:16',duration:15,
    product:{name:'透明玻璃水杯',description:'圆柱形杯身，透明杯壁。'}}
}

function approved(story){
  if(!story.premiumTreatment)return {type:'pass'}
  return {type:'pass',scene:{kind:'space',spaceQuote:'石砌窗台',relationQuote:story.script.split('，')[1]}}
}

function model(t,write,review){
  const calls={writes:0,reviews:[]}
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body)
    const body=JSON.parse(messages[1].content)
    let result
    if(body.targets){
      calls.reviews.push(body.targets.map(s=>s.id))
      result=review(body.targets,calls.reviews.length,messages[0].content)
    }else if(body.references){
      calls.writes++
      result={stories:typeof write==='function'?write(body):write}
    }else result={zh:'玻璃杯',en:'glass tumbler',featuredSources:[]}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  return calls
}

test('read each batch finding by ID and separately check only the missing story using the original draft',async t=>{
  const calls=model(t,drafts,(targets,round)=>{
    if(round===1)return {checks:[targets[2],targets[0]].map(s=>({id:s.id,...approved(s)}))}
    const [story]=targets
    return approved(story)
  })
  const result=await generateStories({...input(),apiKey:'test',waitForWriterRepair:async()=>{}})
  assert.deepEqual(calls.reviews,[['story-1','story-2','story-3'],['story-2']])
  assert.equal(calls.writes,1)
  assert.deepEqual(result.stories.map(s=>s.script),drafts.map(s=>s.script))
  assert.ok(result.stories.every(s=>s.sceneEvidence?.kind==='space'))
})

test('an omitted pure-product check still requires repairing a real human appearance before release',async t=>{
  const wrong='模特伸手托住杯底'
  const changed='杯底的投影沿台面移动'
  const stories=drafts.map((s,i)=>i===1?{...s,script:s.script+wrong+'。'}:s)
  const calls=model(t,stories,(targets,round)=>{
    if(round===1)return {checks:Object.fromEntries(targets.filter(s=>s.id!=='story-2').map(s=>[s.id,approved(s)]))}
    const [s]=targets
    if(s.script.includes(wrong))return {type:'personInProductOnly',issue:'纯产品展示里有模特的手。',quote:wrong,edit:{from:wrong,to:changed}}
    return approved(s)
  })
  const result=await generateStories({...input(),apiKey:'test',waitForWriterRepair:async()=>{}})
  assert.equal(calls.writes,1)
  assert.deepEqual(result.stories.map(s=>s.script),stories.map(s=>s.script.replace(wrong,changed)))
  assert.ok(calls.reviews.slice(1).every(ids=>ids.join(',')==='story-2'))
  assert.ok(calls.reviews.length>=3)
})

test('an isolated review uses the original plan number and can cite exact excerpts without transcribing them',async t=>{
  const calls=model(t,drafts,(targets,round,instructions)=>{
    if(round===1){
      for(const {id} of targets)assert.ok(instructions.includes('"'+id+'":{'))
      return {checks:{'方案一':approved(targets[0]),'story_02':approved(targets[1])}}
    }
    const [story]=targets
    assert.deepEqual(targets.map(s=>s.id),['story-3'])
    assert.ok(instructions.includes('"id":"story-3"'))
    assert.ok(!instructions.includes('"story-1"'))
    if(round===2)return {id:'story-1',...approved(story)}
    const [space,relation]=story.visualExcerpts
    return {storyId:'方案 ０３',type:'pass',scene:{spaceId:space.id,relationId:relation.id}}
  })
  const result=await requestStories(input())
  assert.equal(calls.writes,1)
  assert.equal(calls.reviews.length,3)
  assert.deepEqual(result.stories[2].sceneEvidence,{kind:'space',spaceQuote:'石砌窗台上',relationQuote:'一滴雨从窗棂落进杯中'})
  assert.deepEqual(result.stories.map(s=>s.script),drafts.map(s=>'镜头1：'+s.script))
})

test('duplicate IDs and a verdict labelled for another story cannot release the pending story',async t=>{
  const calls=model(t,drafts,(targets,round)=>{
    if(round===1){
      const [first,second,third]=targets
      return {checks:[{id:first.id,...approved(first)},{id:second.id,...approved(second)},
        {id:second.id,...approved(third)},{id:'story-8',...approved(third)}]}
    }
    const [s]=targets
    if(round===2)return {id:'story-1',...approved(s)}
    return {id:s.id,...approved(s)}
  })
  const result=await generateStories({...input(),apiKey:'test',waitForWriterRepair:async()=>{}})
  assert.deepEqual(calls.reviews,[['story-1','story-2','story-3'],['story-2'],['story-2'],['story-3']])
  assert.equal(calls.writes,1)
  assert.deepEqual(result.stories.map(s=>s.script),drafts.map(s=>s.script))
})

const studioBrief='高端创意耳机广告，卖点是佩戴舒适，高端商业广告，冷暖对比，影棚拍摄效果'
const earbudScript=[
  '镜头1：全景，深蓝灰色极简影棚空间内，黑色反光台面向前延伸至后方磨砂墙面，打开的充电盒置于台面前景，耳机静置盒内，绿色指示灯微亮，台面倒影与墙面形成前后纵深。镜头从左至右横移，展示盒盖上的浅灰色“vivo”字标和银色分模缝线。\n旁白：“精致开盒，一触即连。”',
  '镜头2：微距，镜头从耳机出声孔快速推至硅胶耳塞，暖光照射下耳塞的柔韧纹理与半透明质感清晰可见，随后切换至耳机整体轮廓，黑色亮面与哑光充电盒形成质感对比。\n旁白：“柔软耳塞，亲肤贴合。”',
  '镜头3：特写，耳机从充电盒中取出，悬空旋转，冷光勾勒边缘轮廓，暖光从底部补光，展示人体工学曲线与轻量化设计。\n旁白：“轻盈机身，佩戴无感。”',
  '镜头4：中景，耳机与充电盒并置于台面，背景冷蓝渐变，一束暖光从上方打下，形成光晕，产品与环境层次分明。\n旁白：“真无线耳机，舒适随行。”'
].join('\n\n')

function studioProject(){
  return {brief:studioBrief,platform:'抖音',ratio:'9:16',duration:15,briefReferences:[
    {id:'brief-ref-1',number:1,kind:'product',name:'真无线耳机及充电盒',description:'打开的充电盒，盒盖有浅灰色 vivo 字标。'}
  ]}
}

function earbudStories(script){
  return [
    {title:'初戴',angle:'从手的动作看佩戴。',summary:'女孩戴上耳机。',script:'镜头1：石砌窗台上，窗格的斜光落在耳机盒上。女孩取出耳机戴好。\n旁白：“轻轻贴合。”'},
    {title:'纯粹构造，舒适可见',angle:'展示耳机与盒盖的细节。',summary:'充电盒与耳机从冷光进入暖光。',script},
    {title:'出发之前',angle:'赶车前遇见等在门口的朋友。',summary:'女孩戴好耳机出发。',script:'镜头1：石砌窗台上，窗格的斜光落在耳机盒上。女孩回身取出耳机，追上了门口的朋友。\n旁白：“带上舒适，一起出发。”'}
  ]
}

const windowReview={type:'pass',scene:{kind:'space',spaceQuote:'石砌窗台上',relationQuote:'窗格的斜光落在耳机盒上'}}
const studioReview={id:'story-2',type:'pass',scene:{kind:'space',spaceId:'1-2',relationId:'1-7'}}

test('the recorded earbud review resolves a studio label to the specific set in the same shot in one focused call',async t=>{
  const calls=model(t,earbudStories(earbudScript),(targets,round)=>{
    const story=targets.find(story=>story.id==='story-2')
    const excerpts=Object.fromEntries(story.visualExcerpts.map(({id,text})=>[id,text]))
    assert.equal(excerpts['1-2'],'深蓝灰色极简影棚空间内')
    assert.equal(excerpts['1-3'],'黑色反光台面向前延伸至后方磨砂墙面')
    assert.equal(excerpts['1-7'],'台面倒影与墙面形成前后纵深')
    const spaces=story.sceneCandidates.flatMap(group=>group.spaceIds)
    assert.ok(spaces.includes('1-3'))
    assert.ok(!spaces.includes('1-2'))
    assert.ok(story.sceneCandidates.some(group=>group.spaceIds.includes('1-3')&&group.relationIds.includes('1-7')))
    if(round===1)return {checks:{'story-1':windowReview,'story-3':windowReview}}
    assert.deepEqual(targets.map(story=>story.id),['story-2'])
    return studioReview
  })
  const result=await requestStories(studioProject())
  assert.deepEqual(calls.reviews,[['story-1','story-2','story-3'],['story-2']])
  assert.equal(calls.writes,1)
  assert.deepEqual(result.stories[1].sceneEvidence,{
    kind:'space',spaceQuote:'黑色反光台面向前延伸至后方磨砂墙面',relationQuote:'台面倒影与墙面形成前后纵深'
  })
  assert.equal(result.stories[1].script,earbudScript)
})

test('a studio request with only product and backdrop details still needs a concrete edit and a fresh review',async t=>{
  const generic='深蓝灰色极简影棚空间内'
  const space='黑色反光台面向前延伸至后方磨砂墙面'
  const relation='盒底的倒影从前景延伸到墙脚'
  const script='镜头1：全景，'+generic+'，打开的充电盒置于中央，耳机静置盒内，绿色指示灯微亮，耳塞缓缓旋转，背景保持冷暖渐变。\n旁白：“贴耳又轻盈。”'
  const calls=model(t,earbudStories(script),(targets,round)=>{
    if(round===1)return {checks:{'story-1':windowReview,'story-2':studioReview,'story-3':windowReview}}
    assert.deepEqual(targets.map(story=>story.id),['story-2'])
    if(targets[0].script===script)return {id:'story-2',type:'missingScene',issue:'全片只有影棚色调与产品外观，缺少可辨的布景。',quote:generic,edit:{from:generic,to:space+'，'+relation}}
    return {id:'story-2',type:'pass',scene:{kind:'space',spaceQuote:space,relationQuote:relation}}
  })
  const result=await requestStories(studioProject())
  assert.deepEqual(calls.reviews,[['story-1','story-2','story-3'],['story-2'],['story-2']])
  assert.equal(calls.writes,1)
  assert.equal(result.stories[1].script,script.replace(generic,space+'，'+relation))
  assert.deepEqual(result.stories[1].sceneEvidence,{kind:'space',spaceQuote:space,relationQuote:relation})
})

function conventionalDrafts(){
  return drafts.map(({title,angle,summary,script})=>({title,angle,summary,category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',
    beats:{'产品极近特写':script,'感官卖点':'折射的光穿过圆弧。','正面定格':'柔光映出杯沿的弧线。'}}))
}

async function requestStories(project,stream=true){
  const response=await api(new Request('https://studio.test/api/studio',{method:'POST',
    headers:{'Content-Type':'application/json','Accept':stream?'application/x-ndjson':'application/json'},
    body:JSON.stringify({action:'stories',credentials:{apiKey:'test'},input:project})}))
  return stream?readStoryProgress(response,()=>{}):response.json()
}

test('plain JSON and streaming deliver the same numbered script when the writer omits headings',async t=>{
  const choices=drafts.map(row=>({...row,script:row.script+'\n音效：风声。\n\n杯沿投下清晰的弧形倒影。'}))
  model(t,choices,targets=>({checks:Object.fromEntries(targets.map(s=>[s.id,approved(s)]))}))
  for(const stream of [false,true]){
    const result=await requestStories(input(),stream)
    assert.deepEqual(result.stories.map(s=>s.script),
      drafts.map(row=>'镜头1：'+row.script+'\n音效：风声。\n\n镜头2：杯沿投下清晰的弧形倒影。'))
  }
})

for(const premium of [true,false]){
  test('an interrupted '+(premium?'premium':'conventional')+' review returns a reusable draft through the NDJSON API',async t=>{
    const project=input(premium)
    const choices=premium?drafts:conventionalDrafts()
    let available=false
    const calls=model(t,choices,targets=>available
      ?{checks:Object.fromEntries(targets.map(s=>[s.id,approved(s)]))}
      :{checks:{}})
    let saved
    await assert.rejects(requestStories(project),err=>{
      assert.equal(err.status,502)
      assert.equal(err.storyDraft?.version,1)
      saved=err.storyDraft
      return true
    })
    available=true
    const result=await requestStories({...project,storyDraft:JSON.parse(JSON.stringify(saved))})
    assert.equal(calls.writes,1)
    assert.deepEqual(result.stories.map(s=>s.title),choices.map(s=>s.title))
    for(const [i,s] of result.stories.entries())assert.ok(s.script.includes(drafts[i].script))
  })
}

test('saved passes only resume for the exact reviewed stories, and older checkpoints recheck in place',async t=>{
  const project=input()
  let interrupted=true
  const calls=model(t,drafts,targets=>({checks:Object.fromEntries(targets.filter(s=>!interrupted||s.id!=='story-3').map(s=>[s.id,approved(s)]))}))
  let saved
  await assert.rejects(requestStories(project),err=>{
    assert.equal(err.retryStoryReview,true)
    assert.equal(err.status,502)
    saved=err.storyDraft
    assert.deepEqual(Object.keys(saved.approvals),['story-1','story-2'])
    return true
  })
  interrupted=false
  const resume=draft=>requestStories({...project,storyDraft:structuredClone(draft)})
  const result=await resume(saved)
  assert.deepEqual(calls.reviews.at(-1),['story-3'])
  assert.deepEqual(result.stories.map(s=>s.script),drafts.map(s=>'镜头1：'+s.script))
  assert.deepEqual(result.stories[0].sceneEvidence,saved.stories[0].sceneEvidence)
  const changed=structuredClone(saved)
  changed.stories[0].summary+='杯底留有投影。'
  changed.approvals['story-3']=saved.approvals['story-2']
  await resume(changed)
  assert.deepEqual(calls.reviews.at(-1),['story-1','story-3'])
  delete changed.approvals
  await resume(changed)
  assert.deepEqual(calls.reviews.at(-1),['story-1','story-2','story-3'])
  assert.equal(calls.writes,1)
})

test('a real edit is applied before a sibling outage and the edited story gets reviewed on resume',async t=>{
  const wrong='模特伸手拿起杯子',fixed='杯壁的折射投向窗台'
  const project=input()
  const choices=drafts.map((story,i)=>i===1?{...story,script:story.script+wrong+'。'}:story)
  let interrupted=true
  const calls=model(t,choices,targets=>({checks:Object.fromEntries(targets.filter(s=>!interrupted||s.id!=='story-3').map(s=>[
    s.id,s.script.includes(wrong)?{type:'personInProductOnly',issue:'纯产品画面出现模特。',quote:wrong,edit:{from:wrong,to:fixed}}:approved(s)
  ]))}))
  let saved
  await assert.rejects(requestStories(project),err=>{
    saved=err.storyDraft
    assert.deepEqual(Object.keys(saved.approvals),['story-1'])
    assert.ok(saved.stories[1].script.includes(fixed))
    return true
  })
  interrupted=false
  const result=await requestStories({...project,storyDraft:saved})
  assert.deepEqual(calls.reviews.at(-1),['story-2','story-3'])
  assert.ok(result.stories[1].script.includes(fixed))
  assert.equal(calls.writes,1)
})

test('changing the product or duration discards a saved review checkpoint and requests a fresh draft',async t=>{
  let available=false
  const project=input()
  const calls=model(t,draft=>drafts.map(s=>({...s,title:s.title+draft.product.name+draft.duration})),targets=>available
    ?{checks:Object.fromEntries(targets.map(s=>[s.id,approved(s)]))}
    :{checks:{}})
  let saved
  await assert.rejects(requestStories(project),err=>{
    saved=err.storyDraft
    return saved?.version===1
  })
  available=true
  for(const changed of [{...project,duration:30},{...project,product:{name:'蓝色陶瓷杯',description:'蓝釉和弧形的杯沿。'}}]){
    const result=await requestStories({...changed,storyDraft:saved})
    assert.equal(result.stories[0].title,drafts[0].title+changed.product.name+changed.duration)
  }
  assert.equal(calls.writes,3)
})
