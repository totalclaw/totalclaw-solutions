import test from 'node:test'
import assert from 'node:assert/strict'
import {generateStories} from '../services/writer.mjs'
import {premiumTreatments} from '../public/creative-category.mjs'
import {generationFailure} from '../public/story-progress.mjs'

const choices=[
  {title:'托起晨光',angle:'让指尖托起玻璃杯。',summary:'晨光透过杯壁。',script:'石砌窗台上，晨光透过玻璃杯壁。手掌从杯底托起水杯。'},
  {title:'光走杯沿',angle:'以掠过杯沿的微光展示轮廓。',summary:'一弯光沿杯口转动。',script:'石砌窗台上，斜光在玻璃杯口留下一道细长倒影。镜头沿杯沿转动。'},
  {title:'雨中涟漪',angle:'一滴雨落入杯中。',summary:'杯中涟漪从里向外扩开。',script:'石砌窗台上，雨滴从窗棂落进玻璃杯。水面泛起一圈涟漪。'}
]
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
const project={brief:'玻璃杯 TVC 广告，全片无旁白。',apiKey:'test',duration:15,platform:'抖音',ratio:'9:16',
  waitForWriterRepair:async()=>{}}

function setup(t,initial,isolated,terms={zh:'玻璃杯',en:'glass cup'},narrate){
  const calls={batch:0,isolated:[],reviews:[],narration:[]}
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body)
    const input=JSON.parse(messages[1].content)
    if(input.missingShots){
      calls.narration.push(input.missingShots)
      return reply(narrate(input,messages))
    }
    if(input.targets){
      calls.reviews.push(input.targets.map(story=>story.id))
      return reply({checks:Object.fromEntries(input.targets.map(s=>[s.id,{type:'pass',scene:{
        kind:'space',spaceQuote:'石砌窗台',relationQuote:s.script.split('，')[1].split('。')[0]}}]))})
    }
    if(input.storyNumber){
      calls.isolated.push(input.storyNumber)
      return reply(isolated(input,messages))
    }
    if(input.references){
      calls.batch++
      return reply({stories:initial})
    }
    return reply(terms)
  })
  return calls
}

for(const defect of ['missing script','missing story','duplicate title']){
  test('recovers only the rejected draft after repeated batch replies with '+defect,async t=>{
    const index=defect==='missing story'?2:1
    const initial=structuredClone(choices)
    if(defect==='missing script')initial[index].script=''
    if(defect==='missing story')initial.pop()
    if(defect==='duplicate title')initial[index].title=initial[0].title
    const calls=setup(t,initial,(input,messages)=>{
      assert.equal(input.storyNumber,index+1)
      assert.ok(messages[0].content.includes('方案 '+(index+1)))
      assert.match(messages[0].content,/“影棚拍摄效果”时，也要为本案设计具体布景/u)
      assert.match(messages[0].content,/输出 \{"story":/u)
      assert.doesNotMatch(messages[0].content,/stories 共三个方案/u)
      return {story:choices[index]}
    })
    const {stories}=await generateStories(project)
    assert.deepEqual(calls.isolated,[index+1])
    assert.deepEqual(stories.map(s=>s.script),choices.map(s=>s.script))
    assert.deepEqual(stories.map(s=>s.title),choices.map(s=>s.title))
    assert.deepEqual(stories.map(s=>s.premiumTreatment),premiumTreatments)
    assert.deepEqual(calls.reviews,[['story-1','story-2','story-3']])
  })
}

test('checks the independently rewritten title against valid siblings, including later slots',async t=>{
  const initial=structuredClone(choices)
  initial[0].angle=''
  const calls=setup(t,initial,(_input,messages)=>{
    if(messages.length===2)return {story:{...choices[0],title:choices[2].title}}
    const fix=JSON.parse(messages.at(-1).content)
    assert.match(fix.issue,/标题重复/)
    assert.equal(fix.path.at(-1),'title')
    return {replacement:choices[0].title}
  })
  const {stories}=await generateStories(project)
  assert.deepEqual(calls.isolated,[1,1])
  assert.deepEqual(stories.map(s=>s.title),choices.map(s=>s.title))
})

test('uses the first three valid slots when the model adds an unrelated fourth draft',async t=>{
  const calls=setup(t,[...choices,{title:'多余方案'}],()=>assert.fail('all required drafts already passed'))
  const {stories}=await generateStories(project)
  assert.equal(calls.batch,1)
  assert.deepEqual(calls.isolated,[])
  assert.deepEqual(stories.map(s=>s.title),choices.map(s=>s.title))
})

test('a rewrite returned in the batch envelope contributes only the requested slot',async t=>{
  const initial=structuredClone(choices)
  initial[1].summary=''
  const calls=setup(t,initial,()=>({stories:[{...choices[2],title:'模型擅自替换的片名'},choices[0],choices[1]]}))
  const {stories}=await generateStories(project)
  assert.deepEqual(calls.isolated,[2])
  assert.deepEqual(stories.map(s=>s.title),choices.map(s=>s.title))
})

for(const invalid of ['wrong ID','unidentifiable shuffled batch']){
  test('rejects an isolated rewrite with '+invalid+' before accepting the requested draft',async t=>{
    const initial=structuredClone(choices)
    initial[1].script=''
    let requests=0
    const calls=setup(t,initial,()=>{
      if(++requests===1){
        if(invalid==='wrong ID')return {story:{...choices[2],title:'误交的方案',id:'story-3'}}
        return {stories:[2,0,1].map(i=>({title:'新标题'+i,summary:'新简介'+i,angle:'新角度'+i,script:'全新脚本'+i}))}
      }
      return {stories:[{...choices[2],id:'story-3'},{...choices[0],id:'story-1'},{...choices[1],id:'story-2'}]}
    })
    const {stories}=await generateStories(project)
    assert.deepEqual(calls.isolated,[2,2])
    assert.deepEqual(stories.map(s=>s.script),choices.map(s=>s.script))
  })
}

test('a batch missing a numbered middle draft preserves the supplied first and third drafts',async t=>{
  const calls=setup(t,[{...choices[2],id:'story-3'},{...choices[0],id:'story-1'}],input=>{
    assert.deepEqual(input.otherStories.map(s=>s.title),[choices[0].title,choices[2].title])
    return {story:{...choices[1],id:'story-2'}}
  })
  const {stories}=await generateStories(project)
  assert.deepEqual(calls.isolated,[2])
  assert.deepEqual(stories.map(s=>s.title),choices.map(s=>s.title))
})

test('a rewrite that still violates the script rules cannot reach final review',async t=>{
  const initial=structuredClone(choices)
  initial[1].script=''
  const calls=setup(t,initial,()=>({story:initial[1]}))
  await assert.rejects(generateStories(project),error=>{
    assert.match(error.publicMessage,/方案 2/u)
    assert.match(error.publicMessage,/脚本正文/u)
    return true
  })
  assert.ok(calls.isolated.length>1)
  assert.ok(calls.isolated.every(slot=>slot===2))
  assert.deepEqual(calls.reviews,[])
})

test('a stalled isolated draft survives the HTTP checkpoint and resumes only the unfinished slot',async t=>{
  const initial=structuredClone(choices)
  initial[2].script=''
  let resumed=false
  const calls=setup(t,initial,()=>({story:resumed?choices[2]:initial[2]}))
  let checkpoint
  await assert.rejects(generateStories(project),error=>{
    const received=generationFailure('stories',{error:error.publicMessage,storyDraft:error.storyDraft,
      retryStoryReview:error.retryStoryReview},error.status)
    assert.equal(received.retryStoryReview,true)
    checkpoint=received.storyDraft
    assert.equal(checkpoint.phase,'drafting')
    assert.deepEqual(checkpoint.stories.map(story=>story?.title??null),[choices[0].title,choices[1].title,null])
    return true
  })
  resumed=true
  const batches=calls.batch,isolated=calls.isolated.length
  const result=await generateStories({...project,storyDraft:checkpoint})
  assert.equal(calls.batch,batches)
  assert.deepEqual(calls.isolated.slice(isolated),[3])
  assert.deepEqual(result.stories.map(story=>story.script),choices.map(story=>story.script))
  assert.deepEqual(calls.reviews,[['story-1','story-2','story-3']])
})

test('an ordinary rewrite validates the chosen category and hook and keeps the original sibling scripts',async t=>{
  const source=choices.map(({title,angle,summary,script})=>({title,angle,summary,category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',
    beats:{'产品极近特写':script,'感官卖点':'杯壁投下透明的光斑。','正面定格':'镜头停在杯沿。'}}))
  const initial=structuredClone(source)
  initial[1].subtype='缺少小类'
  const calls=setup(t,initial,(_input,messages)=>{
    assert.match(messages[0].content,/LV-05/u)
    assert.match(messages[0].content,/"hook"/u)
    assert.match(messages[0].content,/输出 \{"story":/u)
    return {story:source[1]}
  })
  const {stories}=await generateStories({...project,brief:'拍一支玻璃杯短片，全片没有旁白。'})
  assert.deepEqual(calls.isolated,[2])
  assert.deepEqual(stories.map(s=>s.subtype),['LV-05','LV-05','LV-05'])
  assert.deepEqual(stories.map(s=>s.title),source.map(s=>s.title))
  for(const [index,s] of stories.entries())assert.ok(s.script.includes(choices[index].script))
})

test('the 15-second earbud TVC keeps all pictures and writes only a missing product-only narration',async t=>{
  const brief='高端耳机TVC广告，优点是佩戴舒适'
  const photo={id:'brief-ref-1',number:1,kind:'product',name:'vivo 真无线耳机及充电盒',
    description:'充电盒正面有 vivo 印字和绿色指示灯。'}
  const shots=[
    {title:'轻轻戴上',angle:'从取出到佩戴展现耳机轮廓。',summary:'窗边的人把耳机轻轻戴入耳中。',
      script:'石砌窗台上，窗格的光影映在打开的充电盒上。手取出耳机，轻轻戴入耳中。\n旁白：“轻轻戴上，找到舒服的位置。”'},
    {title:'一弯贴合',angle:'绕过耳机曲面看清可接触的轮廓。',summary:'一束光擦过耳机曲面。',
      script:'石砌窗台上，斜光把耳机弧面的影子投在台面上。镜头绕过耳机，停在圆润的边缘。\n旁白：“这一弯，为贴合而来。”'},
    {title:'出门之前',angle:'以回身取耳机的小事串起清晨。',summary:'女孩戴好耳机，跟上等在门边的同伴。',
      script:'石砌窗台上，窗格的影子扫过充电盒。女孩临出门回身拿起耳机，戴好后赶上等她的同伴。\n旁白：“带上这份舒适，一起出发。”'}
  ]
  const initial=structuredClone(shots)
  initial[1].script=initial[1].script.split('\n')[0]
  const calls=setup(t,initial,()=>assert.fail('the product-only picture already exists'),
    {zh:'真无线耳机 佩戴舒适',en:'wireless earbuds comfort'},input=>{
    assert.equal(input.brief,brief)
    assert.deepEqual([input.duration,input.ratio,input.platform],[15,'9:16','抖音'])
    assert.equal(input.briefReferences[0].name,photo.name)
    assert.match(input.briefReferences[0].description,/绿色指示灯/u)
    assert.match(input.issue,/旁白/u)
    assert.equal(input.storyId,'story-2')
    assert.deepEqual(input.missingShots,[1])
    return {lines:[{shot:1,text:'这一弯，为贴合而来。'}]}
  })
  const {stories}=await generateStories({...project,brief,briefReferences:[photo]})
  assert.deepEqual(calls.isolated,[])
  assert.deepEqual(calls.narration,[[1]])
  assert.deepEqual(stories.map(s=>s.script),shots.map(s=>s.script))
  assert.deepEqual(calls.reviews,[['story-1','story-2','story-3']])
})

test('a third draft independently rewritten without narration receives only missing lines for its original shots',async t=>{
  const initial=structuredClone(choices)
  initial[2].script=''
  const good=choices.map((s,i)=>({...s,script:s.script+'\n旁白：“原有旁白'+i+'。”'}))
  const frames=['镜头1：石砌窗台上，窗棂把斜光投在杯底。','镜头2：窗上的雨水流过玻璃。','镜头3：杯中涟漪荡向杯沿。']
  const incomplete=[frames[0]+'\n旁白：“保留原句。”',...frames.slice(1)].join('\n\n')
  initial[0]=good[0]
  initial[1]=good[1]
  const calls=setup(t,initial,()=>({story:{...choices[2],script:incomplete}}),undefined,input=>{
    assert.deepEqual(input.missingShots,[2,3])
    assert.equal(input.storyId,'story-3')
    return {lines:[{shot:'３',text:'旁白：“一圈圈，慢慢散开。”'},{shot:2,text:'听见窗上的雨声。'}]}
  })
  const {stories}=await generateStories({...project,brief:'高端水杯TVC广告。'})
  assert.deepEqual(calls.narration,[[2,3]])
  assert.deepEqual(stories.map(s=>s.script),[good[0].script,good[1].script,
    [frames[0]+'\n旁白：“保留原句。”',frames[1]+'\n旁白：“听见窗上的雨声。”',frames[2]+'\n旁白：“一圈圈，慢慢散开。”'].join('\n\n')])
})

test('a repeatedly rejected silent TVC removes the spoken field without a new writing request',async t=>{
  const initial=structuredClone(choices)
  const picture='石砌窗台上，斜光在玻璃杯下投出一道影子。'
  initial[1].script=picture+'\n旁白：“擅自添加的声音。”\n音效：水滴落下。'
  const calls=setup(t,initial,()=>assert.fail('the picture is already valid'),undefined,
    ()=>assert.fail('silence needs no model copy'))
  const {stories}=await generateStories(project)
  assert.deepEqual(calls.isolated,[])
  assert.deepEqual(calls.narration,[])
  assert.equal(stories[1].script,picture+'\n\n音效：水滴落下。')
})

test('unusable narration replies report the actual missing shot and keep validated siblings',async t=>{
  const source=choices.map(s=>({...s,script:s.script+'\n旁白：“原有旁白。”'}))
  source[2].script+='\n\n镜头2：窗外雨滴沿玻璃滑落。'
  const calls=setup(t,source,()=>assert.fail('whole-draft rewrite should be unnecessary'),undefined,
    ()=>({lines:[{shot:5,text:'发错镜头的声音。'}]}))
  await assert.rejects(generateStories({...project,brief:'高端玻璃杯 TVC 广告。'}),error=>{
    assert.match(error.publicMessage,/方案 3/u)
    assert.match(error.publicMessage,/第 2 镜/u)
    assert.match(error.publicMessage,/旁白/u)
    assert.deepEqual(error.storyDraft.stories.map(s=>s?.title??null),[choices[0].title,choices[1].title,null])
    return true
  })
  assert.ok(calls.narration.length>0)
  assert.deepEqual(calls.reviews,[])
})

test('an empty model account keeps the finished drafts so the story can resume after a top-up',()=>{
  const draft={version:1,stories:choices.map((choice,i)=>({id:'story-'+(i+1),...choice}))}
  assert.equal(generationFailure('stories',{error:'x',storyDraft:draft},402).storyDraft,draft)
  assert.equal(generationFailure('stories',{error:'x',storyDraft:draft},403).storyDraft,undefined)
})
