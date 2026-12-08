import test from 'node:test'
import assert from 'node:assert/strict'
import {highEndCategory,premiumNarrationConstraints,premiumNarrationPreference,premiumNarrationRequired} from '../public/creative-category.mjs'
import {premiumPromptNarrationMode,videoPrompt} from '../public/video-prompts.mjs'
import {offscreenNarration} from '../public/premium-audio.mjs'
import {checkStoryNarration,storyHasCharacterSpeech,storyNarrationCues} from '../services/story-formats.mjs'
import {generateStories} from '../services/writer.mjs'

test('read narration preferences from the creative brief without mistaking local silence, quoted packaging or character dialogue for a film-wide opt-out',()=>{
  const cases={
    none:['无旁白','TVC不要加画外音','不用配音','不需要有任何旁白','关闭旁白','纯音效','只保留音乐和现场音效','no voice-over','全片无旁白，片尾显示一句字幕'],
    sparse:['少旁白','旁白少一点','少用点旁白','不要每个镜头都有旁白','不需要太多解说','旁白不要太多','只在片尾加旁白','全片无旁白，除了结尾一句','仅片尾一句旁白，其余只用环境声','minimal narration'],
    auto:['无人物对白','开头无旁白','不要无旁白','没有旁白字幕','不要减少旁白','旁白不能少','每个镜头各一句旁白','只要旁白和音效','包装印着“无旁白”','背景只用自然光']
  }
  for(const [expected,briefs] of Object.entries(cases)){
    for(const brief of briefs)assert.equal(premiumNarrationPreference('羽绒服 TVC，'+brief),expected,brief)
  }
})

test('explicit narration quantity and placement override the default sparse budget',()=>{
  for(const [brief,position,maxLines,required] of [
    ['少旁白',null,1,false],
    ['少旁白，最多两句',null,2,false],
    ['少旁白，开头一句就好','opening',1,true],
    ['只在片尾留一句旁白','ending',1,true],
    ['片头片尾各一句旁白','both',2,true],
    ['片尾最多两句旁白','ending',2,false]
  ]){
    assert.deepEqual(premiumNarrationConstraints(brief),{position,maxLines},brief)
    assert.equal(premiumNarrationRequired(brief),required,brief)
  }
})

test('automatic and sparse premium stories require audible copy; supers, direction and empty fields do not qualify',()=>{
  const shot='窗台的晨光掠过充电盒的转轴。音效：开盖声。'
  const visual=shot+'\n屏幕文字：“旁白：留住此刻。”'
  for(const brief of ['TVC广告','TVC广告，少旁白','TVC广告，不允许零旁白','全片最多一句旁白','旁白最多两句','旁白不可以省略','旁白不允许零句']){
    for(const field of ['','画外旁白：','旁白：“……”','旁白：【待填写】','旁白：（女声，轻柔）','旁白：“无旁白。”','旁白：无，只有音效','旁白：“男主角：听听看。”']){
      const script=visual+'\n'+field
      assert.equal(offscreenNarration(field),'')
      assert.deepEqual(storyNarrationCues(script),[])
      assert.throws(()=>checkStoryNarration(script,brief),/可朗读的画外旁白/)
    }
    assert.doesNotThrow(()=>checkStoryNarration(visual+'\n旁白：“世界就在耳边。”',brief))
  }
  for(const brief of ['明确零旁白','全片0句旁白','独立旁白可有可无','旁白最多一句，也可省略','允许0句旁白']){
    assert.doesNotThrow(()=>checkStoryNarration(visual,brief))
  }
})

test('a silent film places an actual voice-over on every shot, not two lines on a single shot',()=>{
  const intro='镜头1：女孩默默打开耳机盒。\n旁白：“音乐，随时启程。”\n旁白：“现在出发。”'
  const macro='镜头2：光落在充电盒转轴上。\n音效：咔哒声。\n字幕：“旁白：轻轻一开。”'
  for(const highEnd of [false,true]){
    const check=(script,brief='耳机广告')=>checkStoryNarration(script,brief,{highEnd})
    assert.throws(()=>check(intro+'\n'+macro),/第 2 镜.*可朗读的画外旁白/u)
    assert.doesNotThrow(()=>check(intro+'\n'+macro+'\n旁白：“轻轻一开。”'))
    assert.doesNotThrow(()=>check(intro+'\n'+macro,'耳机，结尾无旁白'))
    assert.doesNotThrow(()=>check('镜头1：开盖。','首镜无旁白'))
    assert.doesNotThrow(()=>check(['晨光掠过玻璃。','镜头沿杯沿平移。\n旁白：“触摸晨光。”'],'全片一镜到底'))
    assert.throws(()=>check(['第一件商品转动。\n音效：风声。','第二件商品定格。\n旁白：“触摸晨光。”']),error=>error.storySection===0&&/第 1 镜/u.test(error.message))
    assert.doesNotThrow(()=>check('盒盖开启。\n\n音效：轻响。\n\n旁白：“轻盈开合。”'))
    for(const script of ['第一镜：盒盖开启。\n第二镜：纤细转轴反光。\n旁白：“细节如初。”','盒盖开启。切至纤细转轴的反光。\n旁白：“细节如初。”','0–3秒\n画面：盒盖开启。\n3–6秒\n画面：转轴反光。\n旁白：“细节如初。”']){
      assert.throws(()=>check(script),/第 1 镜/u,script)
    }
    assert.doesNotThrow(()=>check('0–3秒\n画面：盒盖开启。\n旁白：“音乐，切到下一首。”'))
  }
})

test('step one exempts ordinary films with an audible character, including natural dialogue and direct address',()=>{
  for(const speech of ['【镜头二】镜头拉近，女孩看着屏幕，轻声说：“开了。”','镜头2：顾客摊开包装，向店员问：“还有吗？”','画面：女孩轻声说：“好了。”','店员对顾客说：有的。','对白：小乔：“来试试。”','采访对象：“很好用。”','主持人：轮到你试试了。','内心独白：“这一次，我来试试。”']){
    assert.equal(storyHasCharacterSpeech(speech),true,speech)
    assert.doesNotThrow(()=>checkStoryNarration(['白瓷瓶在风里轻晃。',speech],'香水广告',{highEnd:false}),speech)
  }
  for(const silent of ['对白：无对白，仅有环境音。','人物对白：无人物对白。','对白：无台词。','人物对白：“……”','无人说话。','字幕：“女孩说：回家吧。”','屏幕文字：男孩说：“你好。”','旁白：“男孩说：回家吧。”','包装上印着“女孩说：好看！”','女孩没有开口说：“你好。”','女孩戴好耳机，闭嘴微笑。']){
    assert.equal(storyHasCharacterSpeech(silent),false,silent)
    assert.throws(()=>checkStoryNarration(['白瓷瓶在风里轻晃。',silent],'香水广告',{highEnd:false}),/旁白/u,silent)
  }
})

test('on one submission a silent premium draft gets its own narration repair without replacing the other stories',async t=>{
  const place='晨光穿过拱窗，落在窗边石台上的耳机盒上。'
  const clean=[place+'指尖打开盒盖。',place+'侧面的转轴反出一线光。',place+'孩子听见旋律，把耳机递给父亲。']
  const lines=['听见身边的风景。','每一次开启，都有新的回响。','和你分享这一刻。']
  const scripts=clean.map((visual,i)=>visual+'\n旁白：“'+lines[i]+'”')
  const drafts=scripts.map((script,i)=>({title:['晨光','一线','分享'][i],angle:'借窗光展现产品轮廓。',summary:clean[i],script:i===1?clean[i]:script}))
  const response=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  const repairs=[]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.targets)return response({checks:Object.fromEntries(input.targets.map(s=>[s.id,{type:'pass',scene:{kind:'space',spaceQuote:'拱窗',relationQuote:place}}]))})
    if(!input.references)return response({zh:'耳机',en:'earphones'})
    if(messages.length===2)return response({stories:drafts})
    repairs.push(JSON.parse(messages.at(-1).content).path)
    return response({replacement:scripts[1]})
  })
  const {stories}=await generateStories({apiKey:'test',brief:'耳机 TVC 广告',duration:15,platform:'抖音',ratio:'9:16',waitForWriterRepair:async()=>{}})
  assert.deepEqual(repairs,[['stories',1,'script']])
  assert.deepEqual(stories.map(s=>s.script),scripts)
})

test('old reviewed video copy cannot restore unwanted narration before the closing shot or over printed text',()=>{
  const shots=Array.from({length:3},(_,i)=>({id:'shot-'+i,duration:5,title:'表带纹理',visual:'侧光扫过金属。',sound:'表扣轻响',voiceover:'旁白：旧句'+i+'。',
    review:{version:3,assetIds:[],prompt:'包装文字：“保留字样”\n音效：表扣轻响。\n画外旁白：旧句'+i+'。'}}))
  const brandMarkSource='包装文字显示“保留字样”'
  const project={brief:'高端创意产品展示，只在片尾说一句旁白，'+brandMarkSource,brandMarkSource,creativeCategory:highEndCategory,assets:[],shots}
  assert.deepEqual(shots.map(s=>premiumPromptNarrationMode(videoPrompt(project,s))),['off','off','shot'])
  assert.match(videoPrompt(project,shots[2]),/只在本镜末段朗读/)
  assert.doesNotMatch(videoPrompt(project,shots[0]),/画外旁白：旧句|本镜朗读时机/)
  project.brief='高端创意产品展示，无旁白，'+brandMarkSource
  for(const shot of shots){
    const text=videoPrompt(project,shot)
    assert.equal(premiumPromptNarrationMode(text),'off')
    assert.doesNotMatch(text,/画外旁白：旧句/)
    assert.match(text,/包装文字：“保留字样”/)
    assert.match(text,/表扣轻响/)
  }
})
