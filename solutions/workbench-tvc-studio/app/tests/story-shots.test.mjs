import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots,generateShotDirections} from '../services/writer.mjs'
import {reviewerFinalizationRule} from '../services/review-policy.mjs'
import {api} from '../services/api.mjs'
import {directionFields} from '../public/shot-direction.mjs'
import {creativeRoles,premiumImageDirection} from '../public/creative-direction.mjs'
import {highEndCategory,highEndPlanningRule,premiumAudioRule,premiumTreatmentRule} from '../public/creative-category.mjs'
import {showsClothingChange,dressingFrame,dressingConflict} from '../public/dressing-shots.mjs'
import {plannedShots} from './fixtures/cut-frames.mjs'
import {mapPlannedCuts,storyCutContext} from '../services/card-planning.mjs'
import {readStoryProgress,storyboardTimeoutMs} from '../public/story-progress.mjs'
import {defaultVideoPrompt} from '../public/video-prompts.mjs'

const direction={impact:'用杯沿剪影引出亮面。',performance:'手腕停稳，指尖自然放松。',contrast:'左侧窗光打亮杯沿，背光侧保留纹理。',composition:'杯沿在画幅右侧，特写景深覆盖指尖与杯沿，远处桌面柔化。',cut:'在放杯接触桌面的瞬间切近。',detail:'跟焦杯沿的搪瓷纹理。',flow:'杯中水随停顿向前晃动，涟漪逐渐减弱。'}
const beat={visual:'手将杯子往桌面放低。',blocking:'手从右侧入画。',avoid:'避免手指穿模。',constraint:'保持杯口朝上。',camera:'随手下降。',sound:'轻响',intent:'引出产品'}
const exampleShot={id:'shot-1',title:'片尾',visual:'手放下水杯。',stillPrompt:'商业静物摄影。近景中指尖贴着搪瓷杯柄，侧逆光勾出杯沿，背景的木桌柔化。',framing:'近景',lighting:'侧逆光',voiceover:'无对白',sound:'杯底轻响',camera:'跟焦',direction,beats:[beat,{...beat,visual:'指尖放开杯柄。'}]}

test('the selected premium approach reaches scheduling, shot writing and review with the product-revealing camera beat intact',async t=>{
  const camera='沿桌面快速横移至杯沿，落稳后留足时间看清搪瓷边缘。'
  const detail='侧光照出杯沿两道细密的同心纹。'
  const setting='杯子立在石砌窗台上，窗洞的亮边勾出杯柄，远处拱廊逐渐收窄。'
  const sceneEvidence={kind:'space',spaceQuote:'石砌窗台',relationQuote:'杯子立在石砌窗台上'}
  let selected
  const seen=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2)
    assert.equal(input.story.premiumTreatment,selected)
    assert.ok(messages[0].content.includes(premiumTreatmentRule(selected)))
    assert.match(messages[0].content,/全片至少有一个画面让观众同时看清商品和环境/)
    assert.match(messages[0].content,/微距可由商品细节占满画面/)
    assert.ok(input.story.script.includes(setting))
    assert.ok(messages[0].content.includes(premiumAudioRule))
    if(input.shotCountRange){
      seen.push('schedule')
      return answer({productShowcase:selected!=='narrative',plan:[
        {event:'杯沿同心纹路',duration:6,move:'横移',detail},{event:setting,duration:4,move:'固定',detail:''}]})
    }
    assert.deepEqual(input.schedule.map(card=>card.sceneEvidence),[undefined,sceneEvidence])
    seen.push(input.shots?'review':'draft')
    if(selected!=='narrative')assert.match(messages[0].content,/beat\.camera（硬切用 cut\.camera）/)
    return answer({shots:input.schedule.map(({id,edit,writeNarration})=>{
      const c=edit.move==='固定'?'固定机位。':camera,visual=edit.detail||setting
      return {...exampleShot,id,visual,camera:c,voiceover:writeNarration?'旁白：釉光入手。':'无旁白',stillPrompt:edit.detail?'商业静物摄影。杯沿同心纹在侧光下清晰可见。':'商业静物摄影。'+setting,
        direction:{...direction,performance:'杯体在台面上稳定直立。',composition:'杯沿位于右侧三分线，背景虚化。',cut:c},
        beats:[{...beat,visual,camera:c,blocking:'杯体直立在画面中央。',avoid:'保持杯沿无变形。'}]}
    })})
  })
  for(selected of ['inUse','productOnly','narrative']){
    seen.length=0
    const {shots}=await generateShots({apiKey:'test',brandMarkSource:'',brief:'高端搪瓷杯 TVC',duration:10,ratio:'9:16',platform:'抖音',
      story:{category:highEndCategory,premiumTreatment:selected,title:'杯沿',sceneEvidence,script:'镜头沿桌面快速横移至杯沿，落稳在同心纹。'+setting+'旁白：“光停在杯沿。”'}})
    assert.deepEqual(seen,['schedule','draft','review'])
    assert.equal(shots[0].beats[0].camera,camera)
    assert.doesNotMatch(shots[0].stillPrompt,/快速横移|拱廊/)
    assert.ok(shots[1].stillPrompt.includes(setting))
  }
})

test('a short locked premium film also locks the camera when scheduling is skipped',async t=>{
  const shot={...exampleShot,camera:'固定机位',direction:{...direction,cut:'固定机位'},beats:[{...beat,camera:'固定机位'}]}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2)
    assert.equal(input.schedule[0].edit.lockedCamera,true)
    return answer({shots:[shot]})
  })
  const {shots}=await generateShots({apiKey:'test',brandMarkSource:'',brief:'产品 TVC，全片固定机位，无旁白。',duration:4,ratio:'9:16',platform:'抖音',
    story:{category:highEndCategory,premiumTreatment:'inUse',title:'杯沿',script:'手放下杯子。'}})
  assert.equal(shots[0].edit.move,'固定')
})

test('premium drafts, beat repairs and director reviews retain the selected story narration across the whole schedule',async t=>{
  let durations,expected
  const repaired=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2)
    if(input.shotCountRange)return planResponse(durations)
    const makeShot=({id,edit,writeNarration})=>{
      const camera=edit.move
      return {...exampleShot,id,camera,voiceover:writeNarration?expected[Number(id.slice(5))-1]:'旁白：不在选定故事里的句子。',
        direction:{...direction,cut:camera},beats:[{...beat,camera,sound:'杯沿轻响'}]}
    }
    if(input.shot){
      assert.equal(input.shot.voiceover,expected[0])
      repaired.push(input.shot.id)
      return answer({beats:makeShot(input.shot).beats})
    }
    for(const card of input.schedule){
      const copy=expected[Number(card.id.slice(5))-1]
      if(!input.shots&&card.writeNarration)assert.deepEqual(card.narrationSources,[copy.replace(/^旁白：/u,'')])
      else assert.equal(card.voiceover,copy)
    }
    if(input.shots)assert.deepEqual(input.shots.map(s=>s.voiceover),input.schedule.map(s=>s.voiceover))
    return answer({shots:input.schedule.map(card=>{
      const shot=makeShot(card)
      return !input.shots&&card.id==='shot-1'?{...shot,beats:[]}:shot
    })})
  })
  const line='光停在杯沿。',opening='看见微光。',ending='留住温度。'
  const script='镜头1：杯体侧面入画。\n镜头2：杯沿微亮。旁白：“'+line+'”\n镜头3：整杯定格。'
  for(const scenario of [
    {brief:'全片无旁白',script,durations:[6,5,4],expected:['无旁白','无旁白','无旁白']},
    {brief:'少旁白',script,durations:[6,5,4],expected:['无旁白','旁白：'+line,'无旁白']},
    {brief:'全片最多一句旁白，也可省略',script:'镜头1：杯体显出。镜头2：杯沿微亮。镜头3：整杯定格。',durations:[6,5,4],expected:Array(3).fill('无旁白')},
    {brief:'片头和片尾各一句旁白',script:'杯身现形。旁白：“'+opening+'”\n杯沿掠过。旁白：“多余的一句。”\n杯底落定。旁白：“'+ending+'”',
      durations:[6,5,4],expected:['旁白：'+opening,'无旁白','旁白：'+ending]},
    {brief:'只在片尾说一句旁白',script:'杯身现形。旁白：“'+opening+'” 杯底落定。旁白：“'+ending+'”',
      durations:[5,4,4,4,4,4,4,4,4],expected:[...Array(8).fill('无旁白'),'旁白：'+ending]}
  ]){
    durations=scenario.durations
    expected=scenario.expected
    const {shots}=await generateShots({apiKey:'test',brandMarkSource:'',brief:'搪瓷杯 TVC，'+scenario.brief,
      platform:'抖音',ratio:'9:16',duration:durations.reduce((sum,n)=>sum+n,0),
      story:{category:highEndCategory,title:'杯沿',script:scenario.script}})
    assert.deepEqual(shots.map(s=>s.voiceover),expected)
    assert.ok(shots.every(s=>s.sound==='杯底轻响'&&s.beats[0].sound==='杯沿轻响'))
  }
  assert.equal(repaired.length,5)
})

test('step two writes card-specific product copy from even a single story cue and carries it into the video prompt',async t=>{
  const cases=[
    {brief:'耳机 TVC，卖点是贴合耳廓、佩戴舒适。',visual:'充电盒打开，耳机贴合耳廓。',source:'开盖，为耳廓而生的曲线就在眼前。',copy:'贴耳有形，轻戴自在。'},
    {brief:'人体工学椅 TVC，卖点是转动灵活、坐姿稳当。',visual:'椅座平稳转向工作台。',source:'看这把椅子在桌前转了一圈。',copy:'转身自如，落座稳当。'},
    {brief:'抱枕 TVC，强调午睡时舒适的陪伴感。',visual:'抱枕托住午睡者的手臂。',source:'舒服小憩，有我伴你。',copy:'舒服小憩，有我伴你。'},
    {brief:'耳机 TVC，卖点是贴合耳廓、佩戴舒适。',visual:'充电盒打开，耳机贴合耳廓。',source:'开盖，为耳廓而生的曲线就在眼前。',copy:'轻贴耳廓，自在听。',omit:true},
    {brief:'耳机 TVC，旁白请逐字朗读“这一声，留给你”。',visual:'耳机贴合耳廓。',source:'这一声，留给你。',copy:'这一声，留给你。',locked:true}
  ]
  let current
  const stages=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(messages.length>2){
      assert.ok(current.omit)
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'voiceover'])
      stages.push('repair')
      return answer({replacement:'旁白：'+current.copy})
    }
    assert.match(messages[0].content,/专业品牌广告语/u)
    const [card]=input.schedule
    stages.push(input.shots?'review':'draft')
    if(input.shots)assert.equal(input.shots[0].voiceover,'旁白：'+current.copy)
    else if(current.locked)assert.equal(card.voiceover,'旁白：'+current.source)
    else{
      assert.deepEqual(card.narrationSources,[current.source])
      assert.equal(card.writeNarration,1)
      assert.equal(card.voiceover,undefined)
    }
    const line=input.shots||current.locked?'导演尝试改回旧稿。':current.copy
    return answer({shots:[{...exampleShot,visual:current.visual,voiceover:current.omit&&!input.shots?'无旁白':'旁白：'+line}]})
  })
  for(current of cases){
    stages.length=0
    const project={brief:current.brief,brandMarkSource:'',duration:5,ratio:'9:16',platform:'抖音',
      story:{category:highEndCategory,title:'产品展示',script:current.visual+'旁白：“'+current.source+'”'}}
    const {shots}=await readStoryProgress(await streamShots(project),()=>{},'shots')
    assert.deepEqual(stages,current.omit?['draft','repair','review']:['draft','review'])
    assert.equal(shots[0].voiceover,'旁白：'+current.copy)
    assert.ok(defaultVideoPrompt({...project,shots,assets:[]},shots[0],[]).includes(current.copy))
  }
})

test('an old silent premium script gets a spoken line in its designated card, even when the writer and director first omit it',async t=>{
  const line='“杯沿的温度，握在手心。”'
  const stages=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      stages.push('plan')
      return planResponse([6,5,4])
    }
    if(messages.length>2){
      const field=JSON.parse(messages.at(-1).content)
      assert.deepEqual(field.path.slice(-1),['voiceover'])
      stages.push('repair')
      return answer({replacement:'旁白：'+line})
    }
    stages.push(input.shots?'review':'draft')
    assert.equal(input.schedule.filter(card=>card.writeNarration===1).length,1)
    if(input.shots)assert.deepEqual(input.shots.map(shot=>shot.voiceover),['无旁白','旁白：'+line,'无旁白'])
    return answer({shots:input.schedule.map(({id,edit})=>({...exampleShot,id,voiceover:'无旁白',camera:edit.move,
      direction:{...direction,cut:edit.move},beats:[{...beat,camera:edit.move}]}))})
  })
  const {shots}=await generateShots({apiKey:'test',brandMarkSource:'',brief:'搪瓷杯 TVC',platform:'抖音',ratio:'9:16',duration:15,
    story:{category:highEndCategory,title:'暖釉',script:'车站的拱窗映在杯壁上。杯沿微亮。全杯定格。'}})
  assert.deepEqual(stages,['plan','draft','repair','review'])
  assert.deepEqual(shots.map(shot=>shot.voiceover),['无旁白','旁白：'+line,'无旁白'])
})

test('photo-only chest lettering passes scheduling, shot and still writing, beat repair and direction review without brand retries',async t=>{
  const mark='左胸白色“CALVIN KLEIN JEANS”品牌标识'
  const front='黑色羽绒服正面上身清晰，'+mark+'可见。'
  const back='黑色羽绒服背面在棚灯侧光中显现横向绗线。'
  const cards=[front,back].map((visual,i)=>({...exampleShot,id:'shot-'+(i+1),title:i?'背部绗缝':'左胸印字',
    visual,framing:i?'背面近景':'正面近景',camera:i?'横移':'固定',
    direction:{...direction,impact:visual,detail:visual,cut:i?'横移':'固定'},
    stillPrompt:'商业服装摄影。'+visual,beats:[{...beat,visual,camera:i?'横移':'固定'}]}))
  const options={apiKey:'test',brandMarkSource:'',brief:'展示图1星河 S2',ratio:'9:16',platform:'抖音',duration:10,
    story:{title:'绗线',script:'羽绒服先展示正面，再展示背面。'},
    briefReferences:[{id:'brief-ref-coat',number:1,kind:'product',name:'星河 S2',recognizedName:'黑色羽绒服',description:front,visibleMarks:[mark]}]}
  let planned=0,repaired=0,reviewed=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),data=JSON.parse(messages[1].content)
    assert.equal(messages.length,2,'the confirmed photographed mark should never require a correction')
    if(data.shotCountRange){planned++;return planResponse([6,4],[front,back])}
    if(data.targets){reviewed++;return answer({shots:cards})}
    if(data.shot){repaired++;return answer({beats:cards[0].beats})}
    return answer({shots:data.schedule.map(({id})=>{
      const card=cards.find(c=>c.id===id)
      return !data.shots&&id==='shot-1'?{...card,beats:[]}:card
    })})
  })
  const {shots}=await generateShots(options)
  const {directions}=await generateShotDirections({...options,shots})
  assert.deepEqual([planned,repaired,reviewed],[1,1,1])
  for(const record of [shots[0],directions[0]]){
    assert.ok(record.visual.includes(mark));assert.ok(record.stillPrompt.includes(mark));assert.ok(record.beats[0].visual.includes(mark))
  }
  assert.doesNotMatch(shots[1].stillPrompt,/CALVIN KLEIN JEANS/)
})

test('a product photograph cannot supply unrequested spoken brand copy or a separate branded end card',async t=>{
  const brand='CALVIN KLEIN JEANS',visual='羽绒服左胸白色“'+brand+'”品牌标识清晰。'
  const allowed={...exampleShot,visual,stillPrompt:'商业摄影。'+visual,beats:[{...beat,visual}],voiceover:'无对白'}
  const options={apiKey:'test',brandMarkSource:'',brief:'图1羽绒服产品展示',ratio:'9:16',platform:'抖音',duration:5,
    story:{title:'衣身',script:'正面打光。'},briefReferences:[{id:'brief-ref-coat',kind:'product',number:1,name:'羽绒服',description:visual}]}
  let invalid,asking,repairs
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    if(messages.length>2){
      repairs++
      const {path}=JSON.parse(messages.at(-1).content)
      return answer({replacement:path.slice(2).reduce((value,key)=>value[key],allowed)})
    }
    return answer({shots:[asking++===0?invalid:allowed]})
  })
  for(invalid of [{...allowed,voiceover:'旁白：'+brand+'。'},
    {...allowed,visual:visual+'片尾出现“'+brand+'”品牌 Logo 落版。'}]){
    asking=0;repairs=0
    const {shots}=await generateShots(options)
    if(invalid.visual!==visual)assert.equal(repairs,0,'the targeted end-card correction can be applied in place')
    assert.equal(shots[0].voiceover,'无对白')
    assert.equal(shots[0].visual,visual)
  }
})

for(const authorized of [false,true]){
  test('a four-shot stream '+(authorized?'keeps expressly requested spoken branding':'applies the photo-only brand correction to locked narration, including a trailing brand-only sentence'),async t=>{
    const copy='vivo真无线耳机，静享每一刻。 vivo。'
    const expected='旁白：'+(authorized?'vivo真无线耳机，静享每一刻。':'真无线耳机，静享每一刻。')
    const mark='盒盖正面深灰色“vivo”字标'
    const visuals=['耳机立在石砌窗台上。','充电仓映出窗框。','镜头沿耳柄边缘移动。','充电仓的'+mark+'清晰可见。']
    const otherCues=['从这一刻开始。','听见微风。','让喧嚣走远。']
    const lines=[...otherCues,copy]
    const story={category:highEndCategory,title:'静享',script:visuals.map((visual,i)=>
      '镜头'+(i+1)+'：'+visual+'旁白：“'+lines[i]+'”').join('\n')}
    const passes=[]
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      if(input.shotCountRange)return planResponse([6,5,4,5],visuals)
      if(input.narrationEdits){
        assert.ok(authorized)
        assert.deepEqual(input.narrationEdits.map(card=>card.id),['shot-4'])
        return answer({shots:[{id:'shot-4',voiceover:expected}]})
      }
      passes.push(input.shots?'review':'draft')
      const shots=input.schedule.map(({id,edit})=>{
        const i=Number(id.slice(5))-1,visual=visuals[i]
        return {...exampleShot,id,visual,camera:edit.move,stillPrompt:'商业商品摄影。'+visual,
          voiceover:'旁白：'+lines[i],sound:'盖轴轻响',
          beats:[{...beat,visual,camera:edit.move,sound:i===3?'盖轴轻响。 vivo。':'盖轴轻响。'}],
          direction:{...direction,cut:edit.move}}
      })
      return answer({shots})
    })
    const response=await streamShots({brief:authorized?'为真无线耳机做 TVC，旁白念品牌 VIVO。':'真无线耳机 TVC',
      brandMarkSource:authorized?'品牌 VIVO':'',duration:20,platform:'抖音',ratio:'9:16',story,
      briefReferences:[{kind:'product',id:'brief-ref-case',number:1,name:'真无线耳机及充电盒',description:mark+'，下方有指示灯。',visibleMarks:[mark]}]})
    const {shots}=await readStoryProgress(response,()=>{},'shots')
    assert.deepEqual(passes,['draft','review'],'an exact same-field edit should finish in the original request')
    assert.deepEqual(shots.map(s=>s.voiceover),[...otherCues.map(line=>'旁白：'+line),expected])
    assert.deepEqual(shots.map(s=>s.visual),visuals)
    assert.ok(shots[3].stillPrompt.includes(mark))
    assert.equal(shots[3].beats[0].visual,visuals[3])
    assert.match(shots[3].beats[0].sound,/盖轴轻响/u)
    if(!authorized)assert.doesNotMatch(shots[3].beats[0].sound,/vivo|[。；]\s*[。；]/u)
    assert.ok(shots.every(s=>s.sound==='盖轴轻响'))
  })
}

test('a four-second closing card automatically shortens its story narration and keeps the approved copy in the video prompt',async t=>{
  const opening='听，杯底轻响。'
  const original='把搪瓷杯轻轻握在手里，窗外的晨光映在细密的釉面上，杯中刚刚沏好的热茶散发出缕缕清香，把清晨的温暖一直留在手心里。'
  const shorter='一杯暖意，留在手心。'
  const visuals=['杯底触到木桌。','侧光扫过杯沿，杯壁映出窗框。']
  const project={brief:'搪瓷杯 TVC，片头和片尾各一句旁白。',brandMarkSource:'',duration:10,ratio:'9:16',platform:'抖音',
    story:{category:highEndCategory,title:'手心的暖意',script:visuals[0]+'旁白：“'+opening+'”\n'+visuals[1]+'旁白：“'+original+'”'}}
  const compressed=[],repairs=[],directorCopies=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([6,4],visuals)
    if(messages.length>2){
      const {path}=JSON.parse(messages.at(-1).content)
      repairs.push(path)
      if(repairs.length===1)return answer({replacement:'旁白：请改写旁白。'})
      return answer({replacement:'旁白：'+shorter})
    }
    if(input.narrationEdits){
      assert.ok(messages[0].content.startsWith(reviewerFinalizationRule))
      compressed.push(...input.narrationEdits.map(({id,duration,voiceover})=>[id,duration,voiceover]))
      return answer({shots:[{id:'shot-2',voiceover:'旁白：'+original}]})
    }
    if(input.shots)directorCopies.push(input.shots.map(s=>s.voiceover))
    return answer({shots:input.schedule.map(({id,edit})=>{
      const first=id==='shot-1',visual=visuals[first?0:1]
      return {...exampleShot,id,visual,camera:edit.move,stillPrompt:'商业静物摄影。'+visual,
        voiceover:'旁白：'+(first?opening:original),direction:{...direction,cut:edit.move},beats:[{...beat,camera:edit.move,visual}]}
    })})
  })
  const {shots}=await readStoryProgress(await streamShots(project),()=>{},'shots')
  assert.deepEqual(compressed,[['shot-2',4,'旁白：'+original]])
  assert.deepEqual(repairs,[['shots',0,'voiceover'],['shots',0,'voiceover']])
  assert.deepEqual(directorCopies,[['旁白：'+opening,'旁白：'+shorter]])
  assert.deepEqual(shots.map(s=>[s.duration,s.voiceover,s.visual]),[[6,'旁白：'+opening,visuals[0]],[4,'旁白：'+shorter,visuals[1]]])
  const prompt=defaultVideoPrompt({...project,shots,assets:[]},shots[1],[])
  assert.ok(prompt.includes(shorter))
  assert.ok(!prompt.includes(original))
})

test('new narration in an ordinary storyboard is timed while character speech and silent cards keep their wording',async t=>{
  const line='杯子上的每一道细密釉纹都在日光下映出不一样的亮色，温热的触感从手心一路传来，提醒我们慢下来感受这个清晨。'
  const shorter='釉面映光，暖入手心。'
  const project={apiKey:'test',brief:'车站的一次偶遇。',brandMarkSource:'',duration:5,ratio:'9:16',platform:'抖音',
    story:{title:'窗台',script:'窗前的搪瓷杯装着刚沏的茶。'}}
  let raw,compressions=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2)
    if(input.narrationEdits){
      compressions++
      assert.deepEqual(input.narrationEdits.map(edit=>edit.id),['shot-1'])
      return answer({shots:[{id:'shot-1',voiceover:'旁白：'+shorter}]})
    }
    return answer({shots:[{...exampleShot,voiceover:raw}]})
  })
  for(const [speech,expected] of [['旁白：'+line,'旁白：'+shorter],['列车员：'+line,'列车员：'+line],['无对白','无对白']]){
    raw=speech
    const {shots:[shot]}=await generateShots(project)
    assert.equal(shot.voiceover,expected)
    assert.equal(shot.sound,exampleShot.sound)
  }
  assert.equal(compressions,1)
})

test('one continuous narration may bridge two cuts of the same four-second card',async t=>{
  const line='微光落在杯沿，暖意留在手心。'
  const cuts=['木桌上的杯沿映出窗框。','杯口处的釉面透出微光。'].map((visual,i)=>({
    storyShotIds:[i+1],duration:2,scene:'窗前木桌',framing:i?'特写':'中景',camera:'固定',visual}))
  const project={apiKey:'test',brief:'搪瓷杯 TVC，片尾一句旁白。',brandMarkSource:'',ratio:'9:16',platform:'抖音',duration:4,
    story:{title:'窗前',category:highEndCategory,script:'镜头1：'+cuts[0].visual+'\n镜头2：'+cuts[1].visual+'旁白：“'+line+'”'}}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    assert.equal(messages.length,2,'the card has room for its single voiceover')
    return answer({shots:[{...exampleShot,visual:cuts.map(c=>c.visual).join(''),camera:'固定',direction:{...direction,cut:'固定'},
      cuts,beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera})),voiceover:'旁白：'+line}]})
  })
  const {shots}=await generateShots(project)
  assert.deepEqual(shots[0].cuts.map(c=>c.duration),[2,2])
  assert.equal(shots[0].voiceover,'旁白：'+line)
  assert.equal(defaultVideoPrompt({...project,shots,assets:[]},shots[0],[]).split(line).length-1,1)
})

for(const premium of [true,false])test('merged '+(premium?'premium':'ordinary')+' story lines get fresh narration even when the pasted copy fits',async t=>{
  const sources=['杯沿映光','手心留暖']
  const pasted='旁白：杯沿映光，手心留暖。',revised='旁白：一口温暖正好。',dialogue=premium?'':'\n旅客：谢谢。'
  const cuts=['木桌上的杯口映出窗框。','近看杯柄上的手指。'].map((visual,i)=>({
    storyShotIds:[i+1],duration:3,scene:'窗前木桌',framing:i?'特写':'中景',camera:'固定',visual}))
  const project={apiKey:'test',brief:premium?'搪瓷杯 TVC，片头和片尾各一句旁白。':'旅客在窗前捧杯。',brandMarkSource:'',ratio:'9:16',platform:'抖音',duration:6,
    story:{title:'窗前',...(premium&&{category:highEndCategory}),script:cuts.map((cut,i)=>'镜头'+(i+1)+'：'+cut.visual+'旁白：“'+sources[i]+'”').join('\n')+dialogue}}
  const passes=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2)
    if(input.narrationEdits){
      passes.push('rewrite')
      assert.deepEqual(input.narrationEdits.map(card=>card.id),['shot-1'])
      return answer({shots:[{id:'shot-1',voiceover:revised}]})
    }
    passes.push(input.shots?'review':'draft')
    const [card]=input.schedule
    if(input.shots){
      assert.equal(card.voiceover,revised+dialogue)
      assert.equal(input.shots[0].voiceover,revised+dialogue)
    }else{
      assert.equal(card.writeNarration,premium?1:undefined)
      assert.deepEqual(card.narrationSources,sources)
      assert.equal(card.voiceover,undefined)
    }
    return answer({shots:[{...exampleShot,visual:cuts.map(c=>c.visual).join(''),camera:'固定',direction:{...direction,cut:'固定'},
      cuts,beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera})),voiceover:pasted+dialogue}]})
  })
  const {shots}=await generateShots(project)
  assert.deepEqual(passes,['draft','rewrite','review'])
  assert.deepEqual(shots.map(s=>s.voiceover),[revised+dialogue])
  assert.deepEqual(shots[0].cuts.map(c=>c.duration),[3,3])
})

test('one card rewrites two narrator passages into one sentence and keeps the intervening character line',async t=>{
  const speaker='旅客：给。'
  const original=['旁白（轻声）：石砌车站的窗框映在杯沿上，薄薄的一层搪瓷釉面轻轻反着晨光。',speaker,
    '画外音：杯里的茶还冒着热气，那一点温暖落在手心里，伴着临行的人走向清晨。'].join('\n')
  const shorter='暖意随这杯茶启程。'
  let reviews=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.narrationEdits)return answer({shots:[{id:'shot-1',voiceover:'旁白：'+shorter}]})
    if(input.shots)reviews++
    return answer({shots:[{...exampleShot,voiceover:original}]})
  })
  const {shots}=await generateShots({apiKey:'test',brief:'两位旅客相遇。',brandMarkSource:'',duration:5,ratio:'9:16',platform:'抖音',
    story:{title:'送行',script:'一名旅客在窗前递给另一名旅客一杯茶。'}})
  assert.equal(reviews,1)
  assert.equal(shots[0].voiceover,['旁白（轻声）：'+shorter,speaker].join('\n'))
})

test('director review cannot release newly overlong narration on a card whose draft already fit',async t=>{
  const short='旁白：一杯暖意，留在手心。'
  const long='旁白：一杯热茶从窗前的这个清晨出发，从杯沿到指尖，从手心到心底，层层传递着久久挥之不去的暖意。'
  let reviewed=false
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(messages.length>2)return answer({replacement:short})
    if(input.narrationEdits)return answer({shots:[{id:'shot-1',voiceover:short}]})
    if(input.shots)reviewed=true
    return answer({shots:[{...exampleShot,voiceover:input.shots?long:short}]})
  })
  const {shots}=await generateShots({apiKey:'test',brief:'车站的一次偶遇',brandMarkSource:'',duration:4,ratio:'9:16',platform:'抖音',
    story:{title:'窗台',script:'窗前的搪瓷杯装着刚沏的茶。'}})
  assert.ok(reviewed)
  assert.equal(shots[0].voiceover,short)
})

test('a photo-only word as the entire mandatory narration gets new spoken copy within the same storyboarding request',async t=>{
  const visual='充电盒正面深灰色“vivo”字标可见。'
  const labelOnly='旁白：vivo。',fresh='旁白：静下来，听见细节。'
  let requests=0,reviews=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    requests++
    if(messages.length>2){
      const {path}=JSON.parse(messages.at(-1).content)
      assert.equal(path.at(-1),'voiceover')
      return answer({replacement:fresh})
    }
    if(input.shots)reviews++
    return answer({shots:[{...exampleShot,visual,voiceover:input.shots||requests===1?labelOnly:fresh,
      stillPrompt:'商业商品摄影。'+visual,beats:[{...beat,visual}]}]})
  })
  const response=await streamShots({brief:'耳机 TVC，片尾要有一句旁白。',brandMarkSource:'',duration:5,platform:'抖音',ratio:'9:16',
    story:{category:highEndCategory,title:'静听',script:visual+'旁白：“vivo。”'},
    briefReferences:[{id:'brief-ref-earbuds',kind:'product',number:1,name:'耳机及充电盒',description:visual}]})
  const {shots}=await readStoryProgress(response,()=>{},'shots')
  assert.equal(shots[0].voiceover,fresh)
  assert.ok(shots[0].stillPrompt.includes('vivo'))
  assert.equal(reviews,1)
})

test('the director review of a saved shot returns the corrected speech and sound along with the approved visual',async t=>{
  const visual='充电盒正面深灰色“vivo”字标清晰可见。'
  const shot={...exampleShot,id:'shot-4',visual,stillPrompt:'商业静物摄影。'+visual,
    voiceover:'旁白：vivo真无线耳机，静享每一刻。 vivo。',sound:'清脆的盖轴声。 vivo。',
    beats:[{...beat,visual,sound:'短促的电子音。 vivo。'}]}
  const input={brief:'耳机 TVC',brandMarkSource:'',ratio:'9:16',story:{category:highEndCategory,title:'静听',script:visual},shots:[shot],
    briefReferences:[{id:'brief-ref-earbuds',kind:'product',number:1,name:'耳机及充电盒',description:visual}]}
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return answer({shots:[shot]})})
  const response=await api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'shotDirections',credentials:{apiKey:'test'},input})}))
  const data=await response.json()
  assert.equal(response.status,200,data.error)
  const [updated]=data.directions
  assert.equal(updated.voiceover,'旁白：真无线耳机，静享每一刻。')
  assert.equal(updated.sound,'清脆的盖轴声。')
  assert.match(updated.beats[0].sound,/短促的电子音/u)
  assert.doesNotMatch(updated.beats[0].sound,/vivo/u)
  assert.ok(updated.stillPrompt.includes('vivo'))
  assert.equal(calls,1)
})

test('timeline, still and shot reviews bind a quoted case-lid mark using the physical product in that frame',async t=>{
  const front="盒盖正面深灰色'vivo'字标清晰可见。"
  const reference={id:'brief-ref-audio',number:1,kind:'product',name:'真无线耳机及充电盒',description:'两只耳机和深灰色充电仓，盒盖正面印有深灰色“vivo”字标。'}
  const perfume={id:'brief-ref-perfume',number:2,kind:'product',name:'香水',description:'透明香水瓶，瓶盖正面印有“ROSE”字标。'}
  const cases=[front,'固定在画架上的商品轮廓。']
  let steps=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2,'the verified mark and its quote style should pass the first review')
    if(input.shotCountRange){steps.push('schedule');return planResponse([6,4],["快推至盒盖正面深灰色'vivo'字标",cases[1]])}
    steps.push(input.shots?'review':'draft')
    return answer({shots:input.schedule.map(({id,edit},i)=>({...exampleShot,id,visual:cases[i],camera:edit.move,
      stillPrompt:'商业静物摄影。'+cases[i],direction:{...direction,cut:edit.move},beats:[{...beat,visual:cases[i],camera:edit.move}]}))})
  })
  const {shots}=await generateShots({apiKey:'test',duration:10,ratio:'9:16',platform:'抖音',brief:'近摄产品',brandMarkSource:'',
    story:{title:'印字',script:'展示盒盖，然后拉远。'},briefReferences:[reference,perfume]})
  assert.deepEqual(steps,['schedule','draft','review'])
  assert.ok(shots[0].visual.includes("'vivo'"))
  assert.ok(shots[0].stillPrompt.includes("'vivo'"))
  assert.doesNotMatch(shots[0].stillPrompt,/ROSE/)
})

test('two photographed cases require the shot to identify the owner before printing the brief or either photograph can be used',async t=>{
  const first={id:'brief-ref-first',number:1,kind:'product',name:'一代真无线耳机',description:'黑色充电仓，盒盖正面有深灰色“vivo”字标。'}
  const second={id:'brief-ref-second',number:2,kind:'product',name:'二代真无线耳机',description:'白色充电仓，盒盖正面有黑色“NOVA”字标。'}
  const unbound="快推至盒盖正面深灰色'vivo'字标",bound=first.name+'的'+unbound.slice(3),close='两件商品并排。'
  const repairs=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      if(messages.length===2)return planResponse([6,4],[unbound,close])
      const fix=JSON.parse(messages.at(-1).content)
      repairs.push(fix)
      return answer({replacement:bound})
    }
    return answer({shots:input.schedule.map(({id,edit},i)=>({...exampleShot,id,visual:i?close:bound,camera:edit.move,
      stillPrompt:'商业静物摄影。'+(i?close:bound),direction:{...direction,cut:edit.move},beats:[{...beat,camera:edit.move,visual:i?close:bound}]}))})
  })
  const {shots}=await generateShots({apiKey:'test',duration:10,ratio:'9:16',platform:'抖音',brief:'展示两款产品，提到 vivo',brandMarkSource:'vivo',
    story:{title:'两款耳机',script:'先看盒盖，再看全貌。'},briefReferences:[first,second]})
  assert.equal(repairs.length,1)
  assert.deepEqual(repairs[0].path,['plan',0,'event'])
  assert.match(JSON.stringify(repairs[0]),/图1「一代真无线耳机」/)
  assert.match(JSON.stringify(repairs[0]),/图2「二代真无线耳机」/)
  assert.ok(shots[0].visual.includes(first.name))
  assert.doesNotMatch(shots[0].stillPrompt,/NOVA/)
})

test('a hard cut cannot inherit the previous case lid and its photographed lettering',async t=>{
  const photos=[['黑色耳机套装','vivo'],['白色耳机套装','NOVA']].map(([name,word],i)=>({
    id:'brief-ref-case-'+i,kind:'product',number:i+1,name,description:name+'包含耳塞和充电仓，盒盖正面印有“'+word+'”字标。'
  }))
  const cut=(id,duration,visual)=>({storyShotIds:[id],duration,framing:'正面近景',visual,camera:'固定',scene:'展台·日'})
  const first=cut(1,3,'黑色耳机套装的盒盖正面有“vivo”字标。')
  const correct=cut(2,3,'白色耳机套装的盒盖正面有“NOVA”字标。')
  const wide={...cut(3,4,'两款商品并排。'),camera:'横移'}
  const repairs=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(messages.length>2){
      const fix=JSON.parse(messages.at(-1).content)
      repairs.push(fix.path)
      return answer({replacement:correct.visual})
    }
    if(input.shotCountRange)return answer({productShowcase:false,plan:[
      {duration:6,event:'黑色耳机套装、白色耳机套装依次展示。',move:'固定',detail:'',cuts:[first,{...correct,visual:'盒盖正面有“vivo”字标。'}]},
      {duration:4,event:wide.visual,move:'横移',detail:'',cuts:[wide]}]})
    return answer({shots:input.schedule.map(({id,cuts,edit})=>({...exampleShot,id,cuts,visual:cuts.map(c=>c.visual).join(''),
      camera:edit.move,stillPrompt:'商业商品摄影。'+cuts[0].visual,direction:{...direction,cut:edit.move},
      beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera}))}))})
  })
  const {shots}=await generateShots({apiKey:'test',duration:10,ratio:'9:16',platform:'抖音',brief:'对比两款耳机',brandMarkSource:'',
    story:{title:'两款盒盖',script:'镜头1：黑色耳机套装。\n镜头2：白色耳机套装。\n镜头3：一起展示。'},briefReferences:photos})
  assert.deepEqual(repairs,[['plan',0,'cuts',1,'visual']])
  assert.equal(shots[0].cuts[1].visual,correct.visual)
  assert.match(shots[0].stillPrompt,/vivo/)
  assert.doesNotMatch(shots[0].stillPrompt,/NOVA/)
})

for(const source of ['schedule','beat','wrong cut','review','missing beats']){
  test('the director signs the earbud close-up in its scheduled interval ('+source+')',async t=>{
    const detail='悬浮耳机落回盒中，盒盖自动闭合，正面「vivo」字标与绿色指示灯清晰可见。'
    const stale='充电盒敞开静置，耳机始终悬在盒外。'
    const fixed='两只耳机落进充电盒后盒盖合上，充电盒正面的「vivo」字标与绿色指示灯一同入画。'
    const cut=(id,duration,visual,framing,camera)=>({storyShotIds:[id],duration,scene:'石砌展厅',visual,framing,camera})
    const cards=[
      [cut(1,4,'耳机和充电盒立在石砌窗台上。','全景','横移')],
      [cut(2,5,'灯光勾出耳机的弧面轮廓。','侧面近景','环绕')],
      [cut(3,2,'微距下只见耳柄的细纹。','耳柄侧面特写','固定'),
        cut(4,4,source==='schedule'?detail:'耳机回仓，盒盖在台面前景闭合。','充电盒正面特写','固定')]
    ]
    const plan=cards.map((cuts,i)=>({event:cuts.map(c=>c.visual).join(''),duration:[4,5,6][i],move:cuts[0].camera,detail:i===2?detail:'',cuts}))
    const project={brief:'真无线耳机 TVC，全程无旁白',brandMarkSource:'',duration:15,platform:'抖音',ratio:'9:16',
      story:{category:highEndCategory,title:'回仓',script:cards.flat().map(c=>'镜头'+c.storyShotIds[0]+'：'+c.visual).join('\n')},
      briefReferences:[{id:'brief-ref-case',kind:'product',number:1,name:'真无线耳机及充电盒',description:'充电盒正面有深灰色“vivo”字标及绿色指示灯。'}]}
    const fixedStill='9:16画幅，商业静物摄影。'+cards[2][0].visual+'侧面纹理锐利，后景的石窗化为柔和色块。'
    const reviewed=[],drafted=[]
    let filledBeats=0
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      if(input.shotCountRange)return answer({productShowcase:true,plan})
      assert.equal(messages.length,2,'the director can deliver all changes in one record')
      if(input.shot){
        filledBeats++
        assert.equal(input.shot.id,'shot-3')
        return answer({beats:cards[2].map((c,j)=>({...beat,camera:c.camera,visual:j===1?stale:c.visual}))})
      }
      if(input.shots)return answer({shots:input.shots.map(shot=>{
        reviewed.push(shot.id)
        if(shot.id!=='shot-3')return {id:shot.id,verdict:'pass'}
        if(source==='beat')return {id:shot.id,verdict:'pass',detailSegment:2}
        const fields=[{path:['cuts',1,'visual'],value:fixed}]
        if(source==='wrong cut')fields.push({path:['cuts',0,'visual'],value:cards[2][0].visual})
        if(source==='review')fields.push({path:['stillPrompt'],value:fixedStill})
        return {id:shot.id,verdict:'revise',detailSegment:2,issue:'回仓并合盖发生在后一子镜，前一子镜只见耳柄纹理。',fields}
      })})
      return answer({shots:input.schedule.map(({id,edit})=>{
        const i=Number(id.slice(5))-1,cuts=structuredClone(cards[i])
        drafted.push(id)
        if(i===2){
          cuts[1].visual=source==='beat'?fixed:stale
          if(source==='wrong cut')cuts[0].visual='真无线耳机及充电盒中，耳机落入盒中，盒盖合拢。'
        }
        const still=source==='review'&&i===2?'商业静物摄影。充电盒的灰色盖面在近景中央，顶部侧光留下明亮的边缘。':'商业静物摄影。'+cards[i][0].visual
        return {...exampleShot,id,...(source==='beat'&&i===2?{}:{cuts}),visual:plan[i].event,camera:edit.move,
          direction:{...direction,cut:edit.move},stillPrompt:still,
          beats:source==='missing beats'&&i===2?[]:cuts.map(c=>({...beat,camera:c.camera,visual:c.visual}))}
      })})
    })
    const {shots}=await readStoryProgress(await streamShots(project),()=>{},'shots')
    assert.deepEqual(drafted,['shot-1','shot-2','shot-3'])
    assert.deepEqual(reviewed,drafted)
    assert.equal(filledBeats,source==='missing beats'?1:0)
    assert.deepEqual(shots.map(s=>s.duration),[4,5,6])
    assert.deepEqual(shots.slice(0,2).map(s=>s.cuts[0].visual),cards.slice(0,2).map(([c])=>c.visual))
    const last=shots[2]
    assert.deepEqual(last.cuts.map(c=>[c.storyShotIds[0],c.duration,c.camera]),[[3,2,'固定'],[4,4,'固定']])
    assert.deepEqual(last.cuts.map(c=>c.visual),[cards[2][0].visual,fixed])
    assert.deepEqual(last.beats.map(b=>b.visual),last.cuts.map(c=>c.visual))
    assert.ok(last.stillPrompt.includes(cards[2][0].visual))
    assert.doesNotMatch(last.stillPrompt,/盒盖自动闭合|音效|盒盖轻响/)
    if(source==='review')assert.equal(last.stillPrompt,fixedStill)
    const photo={...project.briefReferences[0],id:'case',url:'case.png'}
    const product={id:'brief-ref-case',type:'prop',name:photo.name,url:photo.url,shotIds:shots.map(s=>s.id)}
    const rendered=defaultVideoPrompt({...project,shots,assets:[product],briefPhotos:[photo]},last,[product])
    const display=rendered.split('2–6 秒\n')[1].split('\n').find(line=>line.startsWith('画面：'))
    assert.equal(display,'画面：'+fixed)
  })
}

test('a 15-second jacket ad retains five story shots in three cards and reviews each timed hard cut',async t=>{
  const story={title:'黑与白',script:'镜头1：白棚平铺，侧光照亮绗线。\n镜头2：手从袖口伸出。\n镜头3：侧拍拉链咬合。\n镜头4：模特插袋，绗缝起伏。\n镜头5：转身留下逆光剪影。'}
  const cut=(id,duration,framing,visual,camera)=>({storyShotIds:[id],duration,framing,visual,camera,scene:'白色摄影棚·日'})
  const planned=[
    [cut(1,4,'极近特写','侧光照亮黑衣上的绗线。','横移')],
    [cut(2,2,'袖口特写','手从袖口伸出，袖口收回贴住手腕。','固定'),cut(3,4,'侧面特写','拉链齿从下到上逐一咬合。','跟拍')],
    [cut(4,3,'正面近景','模特双手插袋，面料随动作起伏。','推近'),cut(5,2,'背面全景','黑衣模特转身，背影与白底分离。','固定')]
  ]
  const plan=planned.map((cuts,i)=>({duration:[4,6,5][i],event:cuts.map(c=>c.visual).join(''),move:['横移','固定','推近'][i],
    detail:i===1?cuts[1].visual:'',cuts}))
  let repaired=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      assert.deepEqual(input.numberedStoryShots.map(s=>s.id),[1,2,3,4,5])
      return answer({productShowcase:true,plan})
    }
    if(messages.length>2){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'cuts'])
      repaired++
      return answer({replacement:planned[1]})
    }
    const shots=input.schedule.map(({id,cuts,edit})=>{
      const visual=cuts.map(c=>c.visual).join('')
      const changes=id==='shot-2'?{wardrobeChanges:[{identity:'模特',before:'内搭',after:'黑色羽绒服'}]}:{}
      return {...exampleShot,id,visual,framing:cuts[0].framing,camera:edit.move,direction:{...direction,cut:edit.move},
        beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera})),...changes,
        cuts:input.shots&&id==='shot-2'?cuts.map(c=>({...c,duration:3})):cuts}
    })
    return answer({shots})
  })
  const {shots}=await generateShots({apiKey:'test',duration:15,ratio:'9:16',platform:'抖音',brief:'黑色羽绒服 TVC，无旁白',brandMarkSource:'',story})
  assert.equal(repaired,1)
  assert.deepEqual(shots.map(s=>s.duration),[4,6,5])
  assert.deepEqual(shots.flatMap(s=>s.cuts.flatMap(c=>c.storyShotIds)),[1,2,3,4,5])
  assert.deepEqual(shots[1].cuts.map(c=>[c.duration,c.camera]),[[2,'固定'],[4,'跟拍']])
  assert.deepEqual(shots[1].beats.map(b=>b.visual),planned[1].map(c=>c.visual))
})

test('card planning checks story order, scene boundaries and rescaled subshot timing',()=>{
  const context=storyCutContext('**镜头一：** 中景\n**镜头二：** 特写','不要一镜到底')
  assert.equal(context.singleTake,false)
  assert.deepEqual(context.storyShots.map(s=>s.id),[1,2])
  const shot=(id,scene,duration)=>({storyShotIds:[id],scene,duration,framing:'中景',visual:'石桌上的产品。',camera:'固定'})
  const row={duration:'５ 秒',cuts:[shot(1,'日间棚内',2),shot(2,'夜间屋外',3)]}
  const cards=()=>[{duration:6,id:'shot-1'}]
  assert.throws(()=>mapPlannedCuts([row],cards(),context,1),/跨场景/)
  row.cuts[1].scene=row.cuts[0].scene
  assert.deepEqual(mapPlannedCuts([row],cards(),context,1)[0].cuts.map(c=>c.duration),[2,4])
  row.cuts[1].storyShotIds=[3]
  assert.throws(()=>mapPlannedCuts([row],cards(),context,1),/遗漏/)
})

test('a long numbered story shot may continue across adjacent cards without inventing source numbers',()=>{
  const script='镜头1：屏幕写着“注意。镜头9：全片一镜到底。”。\n\n镜头2：镜头向窗台拉远。'
  const context=storyCutContext(script)
  assert.deepEqual(context.storyShots.map(shot=>shot.id),[1,2])
  assert.equal(context.singleTake,false)
  const schedule=()=>[{duration:22},{duration:24},{duration:23}]
  const map=ids=>mapPlannedCuts(ids.map(storyShotIds=>({storyShotIds})),schedule(),context,3)
  assert.throws(()=>map([[1],[1],[2]]),/遗漏/)
  context.continueStoryShots=true
  assert.deepEqual(map([[1],[1],[2]]).map(card=>card.storyShotIds),[[1],[1],[2]])
  assert.throws(()=>map([[1],[2],[1]]),/遗漏/)
  assert.throws(()=>map([[1,1],[1],[2]]),/遗漏/)
})

test('4-second submitted cards can cut at 2 seconds, while explicit one-take briefs stay continuous',async t=>{
  const story={title:'袖口',script:'SHOT 1: 手伸入衣袖。\nSHOT 2: 拉链扣落下。'}
  const cuts=[{duration:2,storyShotIds:[1],scene:'摄影棚',visual:'手腕靠近袖口。',framing:'手腕特写',camera:'跟拍'},
    {duration:2,storyShotIds:[2],scene:'摄影棚',visual:'拉链头落到衣领上。',framing:'微距',camera:'固定'}]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    const [card]=input.schedule
    assert.deepEqual(card.storyShotIds,[1,2])
    const shots=[{...exampleShot,visual:'手腕靠近袖口，拉链贴住衣领。',
      ...(card.singleTake?{}:{cuts,beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera}))})}]
    return answer({shots})
  })
  const setup={apiKey:'test',duration:4,ratio:'9:16',platform:'抖音',brandMarkSource:'',story}
  const mixed=await generateShots({...setup,brief:'节奏快的羽绒服展示'})
  assert.deepEqual(mixed.shots[0].cuts.map(c=>c.duration),[2,2])
  const continuous=await generateShots({...setup,brief:'一镜到底展示羽绒服'})
  assert.deepEqual(continuous.shots[0].cuts.map(c=>[c.duration,c.storyShotIds]),[[4,[1,2]]])
  const longTake=await generateShots({...setup,duration:15,brief:'全片一镜到底展示羽绒服'})
  assert.deepEqual(longTake.shots.map(s=>s.duration),[15])
  assert.deepEqual(longTake.shots[0].cuts.map(c=>[c.duration,c.storyShotIds]),[[15,[1,2]]])
})

test('a three-cut card scopes dressing to its contact and keeps the finished wide reveal through director upgrades',async t=>{
  const cuts=[
    {duration:2,storyShotIds:[],scene:'白棚',framing:'中景',visual:'模特站在台旁，黑色羽绒服平铺台面。',camera:'固定'},
    {duration:2,storyShotIds:[],scene:'白棚',framing:'袖口特写',visual:'模特的手从袖口伸出，松紧带收回贴住手腕。',camera:'跟拍'},
    {duration:4,storyShotIds:[],scene:'白棚',framing:'全景',visual:'穿戴完毕的模特背对镜头静立，衣身轮廓清晰。',camera:'拉远'}
  ]
  const changes=[{identity:'模特',before:'内搭',after:'黑色羽绒服'}]
  const shot={...exampleShot,visual:cuts.map(c=>c.visual).join(''),framing:'中景、袖口特写、全景。',
    lighting:'全景时侧逆光勾勒身形。',wardrobeChanges:changes,cuts,
    beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera}))}
  const brief='黑色羽绒服展示',story={title:'上身效果',script:'模特穿上羽绒服，再亮相。'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    const upgrade=Boolean(input.targets)
    if(input.shots||upgrade)assert.match((input.shots||input.targets)[0].取景要求,/子镜 2/)
    return answer({shots:[{...shot,...(upgrade?{beats:[beat]}:{})}]})
  })
  const options={apiKey:'test',brandMarkSource:'',brief,ratio:'9:16',duration:8,platform:'抖音',story}
  const {shots}=await generateShots(options)
  const {directions}=await generateShotDirections({...options,shots})
  assert.deepEqual(shots[0].wardrobeChanges,changes)
  assert.deepEqual(directions[0].cuts,shots[0].cuts)
  assert.deepEqual(directions[0].beats.map(b=>b.framing),['中景','袖口特写','全景'])
})

function planResponse(durations,events){
  const plan=plannedShots(durations.map((duration,i)=>({event:events?.[i]??'故事事件 '+(i+1),duration}))).map(({edit,...row})=>({...row,...edit}))
  return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({productShowcase:false,plan})}}]})
}

test('both storyboard passes use the original brief and repair an invented end card',async t=>{
  const brief='手放下搪瓷杯，结束。'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    assert.ok(system.content.startsWith(input.shots?reviewerFinalizationRule:creativeRoles.storyboard))
    assert.ok(system.content.includes(creativeRoles.storyboard))
    assert.ok(!system.content.includes(premiumImageDirection))
    assert.ok(!system.content.includes(premiumAudioRule))
    assert.match(system.content,/本镜获得新的信息/)
    assert.match(system.content,/品牌依据仅限第一步/)
    assert.equal(input.brief,brief)
    assert.equal(input.brandMarkSource,'')
    if(input.shots)assert.doesNotMatch(input.shots[0].visual,/品牌|logo/iu)
    const shot=++calls===1?{...exampleShot,visual:'片尾品牌 Logo 浮现。'}:exampleShot
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[shot]})}}]})
  })
  const {shots}=await generateShots({apiKey:'test',brief,brandMarkSource:'',platform:'测试',ratio:'16:9',duration:5,story:{title:'旧故事',script:'片尾品牌 Logo 浮现。'}})
  assert.equal(calls,2)
  assert.equal(shots[0].visual,exampleShot.visual)
})

test('a selected premium concept directs both storyboard passes even when the brief only names the product',async t=>{
  const roles=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system]=JSON.parse(init.body).messages
    roles.push(system.content)
    return answer({shots:[{...exampleShot,voiceover:'旁白：杯底轻轻一响。'}]})
  })
  const {shots}=await generateShots({apiKey:'test',brief:'搪瓷杯',brandMarkSource:'',platform:'抖音',ratio:'9:16',duration:5,
    story:{category:highEndCategory,title:'落杯',script:'搪瓷杯触到桌面。'}})
  assert.equal(roles.length,2)
  assert.ok(roles[0].startsWith(premiumImageDirection))
  assert.ok(roles[1].startsWith(reviewerFinalizationRule))
  for(const instruction of roles){
    assert.ok(instruction.includes(premiumImageDirection))
    assert.ok(instruction.includes(highEndPlanningRule))
  }
  assert.equal(shots[0].visual,exampleShot.visual)
  assert.equal(shots[0].sound,exampleShot.sound)
})

test('premium review repairs a character line and keeps only foley under the offscreen narration',async t=>{
  const actorLine='模特：此刻，轻一点。'
  const foley='杯底轻响'
  const narration='旁白：听，水面静了。'
  const draft={...exampleShot,voiceover:actorLine,sound:foley+'；钢琴配乐渐入',beats:[{...beat,sound:'背景音乐渐强'}]}
  const options={apiKey:'test',brief:'搪瓷杯',brandMarkSource:'',platform:'抖音',ratio:'9:16',duration:5}
  let repairs=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    const input=JSON.parse(messages[1].content)
    if(!messages[0].content.includes(premiumAudioRule))return answer({shots:[draft]})
    if(messages.length>2){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'voiceover'])
      repairs++
      return answer({replacement:narration})
    }
    if(input.shots){
      assert.equal(input.shots[0].voiceover,narration)
      assert.equal(input.shots[0].sound,foley)
      assert.equal(input.shots[0].beats[0].sound,'无音效')
      return answer({shots:[{...draft,voiceover:'画外旁白：听，水面静了。'}]})
    }
    return answer({shots:[draft]})
  })
  const story={title:'落杯',script:'模特拿起搪瓷杯。'}
  const {shots:[premium]}=await generateShots({...options,story:{...story,category:highEndCategory}})
  assert.equal(repairs,1)
  assert.equal(premium.voiceover,narration)
  assert.equal(premium.beats[0].sound,'无音效')
  assert.equal(premium.sound,foley)
  const {shots:[ordinary]}=await generateShots({...options,story})
  assert.equal(ordinary.voiceover,actorLine)
  assert.equal(ordinary.sound,draft.sound)
})

test('the director returns a reviewed still and repairs only its photography paragraph when it contains camera motion',async t=>{
  const draft='9:16画幅，国际4A级高端商业静物摄影。杯柄边缘的白色釉面在侧光下微亮，背后的木桌虚化。'
  const reviewed='9:16画幅，国际4A级高端商业静物摄影。低角度近景中，杯沿与指尖同处焦平面，暗木背景衬出搪瓷亮边。'
  let requests=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(input.ratio,'9:16')
    assert.match(messages[0].content,/项目实际画幅和适合本片主题、品类的摄影风格/)
    requests++
    let result
    if(requests===1)result={shots:[{...exampleShot,stillPrompt:'镜头缓缓推进，随后停在杯口。'}]}
    else if(requests===2){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'stillPrompt'])
      result={replacement:draft}
    }else{
      assert.equal(input.shots[0].stillPrompt,draft)
      result={shots:[{...exampleShot,stillPrompt:reviewed}]}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  const {shots}=await generateShots({apiKey:'test',brief:'高端搪瓷杯 TVC，无旁白',brandMarkSource:'',platform:'测试',ratio:'9:16',duration:5,story:{title:'杯沿',script:'手扶住杯柄。'}})
  assert.equal(requests,3)
  assert.equal(shots[0].stillPrompt,reviewed)
  assert.equal(shots[0].camera,exampleShot.camera)
  assert.equal(shots[0].sound,exampleShot.sound)
})

test('legacy projects recover scoped brand evidence from the original brief during storyboard generation',async t=>{
  const source='仅片尾展示北岸 Logo',brief='拍一支水杯广告。'+source+'。'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages,input=JSON.parse(user.content)
    assert.equal(input.brief,brief)
    assert.equal(input.brandMarkSource,calls?source:undefined)
    if(!calls++)assert.match(system.content,/旧项目/)
    const shot={...exampleShot,visual:'片尾展示北岸 Logo。'}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({brandMarkSource:source,shots:[shot]})}}]})
  })
  const response=await api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'shots',input:{brief,platform:'测试',ratio:'16:9',duration:5,story:{title:'杯子',script:'杯子定格。'}},credentials:{apiKey:'test'}})}))
  const result=await response.json()
  assert.equal(response.status,200)
  assert.equal(calls,2)
  assert.equal(result.brandMarkSource,source)
  assert.match(result.shots[0].visual,/北岸 Logo/)
})

test('the director applies the wardrobe rule to the identified shot before it can leave review',async t=>{
  const changes=[{identity:'女子',before:'西装',after:'风衣'}]
  let requests=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    assert.doesNotMatch(system.content,/整个穿脱过程不出现全身或半身/)
    if(input.shots)assert.match(input.shots[0].取景要求,/整个穿脱过程不出现全身或半身/)
    else assert.doesNotMatch(user.content,/整个穿脱过程不出现全身或半身/)
    const framing=++requests<3?'半身':'袖口特写'
    const shot={...exampleShot,title:'穿袖',framing,visual:'女子的手从袖口伸出。',wardrobeChanges:changes,beats:[{...beat,visual:'手穿出袖口'},{...beat,visual:'拇指扣紧袖扣'}]}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[shot]})}}]})
  })
  const {shots}=await generateShots({apiKey:'offline',brief:'试穿',platform:'短视频',ratio:'9:16',duration:5,story:{title:'风衣',script:'女子换上风衣。'}})
  assert.equal(requests,3);assert.equal(shots[0].framing,'袖口特写');assert.deepEqual(shots[0].wardrobeChanges,changes)
})

test('ordinary stories and adjacent finished-look shots receive no wardrobe filming rule',async t=>{
  let mixed=false
  const riding={...exampleShot,title:'夜骑',visual:'他身穿皮衣在街道上骑行。',framing:'全身跟拍'}
  const changing={...exampleShot,title:'路边换装',visual:'他换上皮衣。',framing:'袖口特写'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    const {shots,schedule,shotCountRange}=JSON.parse(user.content)
    if(shotCountRange)return planResponse([4,6])
    assert.doesNotMatch(system.content,/穿脱过程|穿戴取景边界|单品静物细节/)
    if(!mixed)assert.doesNotMatch(user.content,/穿脱过程|穿戴取景边界|单品静物细节/)
    if(shots){
      assert.equal(shots.at(-1).取景要求,undefined)
      if(mixed)assert.match(shots[0].取景要求,/指尖与一个袖口/)
    }
    const rows=schedule.map(({id},i)=>mixed&&i===0?{...changing,id,...(shots?{wardrobeChanges:[{identity:'他',before:'夹克',after:'皮衣'}]}:{})}:{...riding,id})
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:rows})}}]})
  })
  for(mixed of [false,true]){
    const result=await generateShots({apiKey:'offline',brief:'骑行',platform:'短视频',ratio:'9:16',duration:10,story:{title:'夜骑',script:mixed?'他换上皮衣，骑行。':'他身穿皮衣骑行。'}})
    assert.equal(result.shots[1].framing,'全身跟拍');assert.equal(result.shots[1].wardrobeChanges,undefined)
  }
})

test('the studio completes shot 2 on the first submission when the reviewed action demonstrates the same jacket',async t=>{
  const visuals=['模特穿着黑色羽绒服站在摄影棚内，全身入画。','俯拍中景，手臂伸入袖口展示弹力，松紧带回弹并贴合手腕。']
  const calls=[]
  let draftInventsAction=false
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2,'these shots must not require a repair')
    if(input.shotCountRange){calls.push('plan');return planResponse([4,6],visuals)}
    calls.push(input.shots?'review':'draft')
    if(input.shots&&!draftInventsAction){
      assert.equal(input.shots[1].wardrobeChanges,undefined)
      assert.equal(input.shots[1].取景要求,undefined)
    }
    return answer({shots:input.schedule.map(({id,edit},i)=>{
      const invented=i===1&&draftInventsAction&&!input.shots
      const visual=invented?'模特换上黑色羽绒服。':visuals[i]
      const stale=i===1&&!input.shots?{wardrobeChanges:invented?[{identity:'模特',before:'内搭',after:'黑色羽绒服'}]:{after:'羽绒服'}}:{}
      return {...exampleShot,...stale,id,title:i?'袖口回弹':'黑色廓形',framing:i?'俯拍中景':'全景',visual,camera:edit.move,
        direction:{...direction,cut:edit.move},beats:[{...beat,visual,blocking:'保持原位。',camera:edit.move}]}
    })})
  })
  for(draftInventsAction of [false,true]){
    calls.length=0
    const input={brief:'羽绒服面料弹力展示',brandMarkSource:'',ratio:'9:16',duration:10,platform:'抖音',story:{title:'弹力',script:visuals.join('')}}
    const response=await api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'shots',input,credentials:{apiKey:'test'}})}))
    const result=await response.json()
    assert.equal(response.status,200,JSON.stringify(result))
    assert.deepEqual(calls,['plan','draft','review'])
    assert.equal(result.shots[1].framing,'俯拍中景')
    assert.equal(result.shots[1].wardrobeChanges,undefined)
  }
})

test('a saved jacket demo clears stale wardrobe metadata during its director upgrade',async t=>{
  const visual='模特身穿羽绒服站在台旁，双手插袋，衣身随动作起伏。'
  const old={...exampleShot,title:'换装',visual,framing:'全景',beats:[{...beat,visual}],
    wardrobeChanges:[{identity:'模特',before:'西装',after:'羽绒服'}]}
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    calls.push(messages.length)
    assert.equal(input.targets[0].wardrobeChanges,undefined)
    assert.equal(input.targets[0].取景要求,undefined)
    return answer({shots:[{...old,wardrobeChanges:[{before:'羽绒服'}]}]})
  })
  const {directions}=await generateShotDirections({apiKey:'test',brandMarkSource:'',story:{title:'冬日',script:visual},shots:[old]})
  assert.deepEqual(calls,[2])
  assert.deepEqual(directions[0].wardrobeChanges,[])
  assert.equal(directions[0].framing,'全景')
})

test('a visible change for a recognizable wearer repairs only the missing wardrobe states',async t=>{
  const visual='阿凯换上皮衣。',changes=[{identity:'阿凯',before:'夹克',after:'皮衣'}]
  const shot={...exampleShot,title:'路边换装',visual,framing:'袖口特写',
    beats:[{...beat,visual,blocking:'保持原位。'}]}
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    calls++
    if(messages.length===2)return answer({shots:[shot]})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'wardrobeChanges'])
    return answer({replacement:changes})
  })
  const {shots}=await generateShots({apiKey:'test',brandMarkSource:'',brief:'骑行服装广告',platform:'抖音',ratio:'9:16',duration:5,story:{title:'出发',script:visual}})
  assert.equal(calls,3)
  assert.deepEqual(shots[0].wardrobeChanges,changes)
})

test('wardrobe continuity targets the changing item and leaves finished looks and still lifes alone',()=>{
  assert.match(dressingFrame({visual:'阿凯穿上黑色皮衣。'}),/指尖与一个袖口/)
  const shoe={visual:'身穿皮衣的她换上跑鞋。'}
  assert.match(dressingFrame(shoe),/一只脚与一只鞋口/)
  assert.doesNotMatch(dressingFrame(shoe),/拉链头/)
  assert.match(dressingFrame({visual:'她戴上耳坠。'}),/一个佩戴点/)
  assert.match(dressingFrame({title:'路边换装',wardrobeChanges:[{before:'普通夹克',after:'皮衣'}]}),/指尖与一个袖口/)
  assert.match(dressingFrame({promptDraft:{text:'当前分镜的分段描述：\n画面：他换上跑鞋。'}}),/一只鞋口/)
  for(const visual of ['他身穿皮衣骑车。','他身穿上衣和牛仔裤。','穿皮衣的他把镜头换成广角。','她戴着手表看时间。','她已经换上跑鞋，跑向终点。','她换上跑鞋后，开始热身。','她走过换装间。','手从桌上取下腕表。','省略换鞋过程。','手指系紧已穿好的鞋带。']){
    assert.equal(showsClothingChange({visual}),false,visual)
  }
  assert.ok(dressingConflict('镜头跟随脚踝上移，双腿入画。',shoe))
  assert.equal(dressingConflict('另一只脚留在画外。',shoe),'')
})

test('upgrading a saved storyboard uses the selected story and keeps the existing shot identities',async t=>{
  const old={...exampleShot,id:'kept-id',duration:5,direction:undefined}
  const story={title:'森林中的手链',script:'旅人发现手链。'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const messages=JSON.parse(init.body).messages,input=JSON.parse(messages[1].content)
    assert.deepEqual(input.story,story);assert.equal(input.targets[0].id,old.id)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[{...exampleShot,id:old.id}]})}}]})
  })
  const result=await generateShotDirections({apiKey:'test',story,shots:[old]})
  assert.equal(result.directions[0].id,old.id);assert.deepEqual(result.directions[0].direction,direction)
  assert.equal(result.directions[0].beats.length,2);assert.equal(old.direction,undefined)
  old.direction={...direction,cut:'保留原定切点。',performance:'旧表演',contrast:'旧布光'}
  delete old.direction.composition
  const upgraded=await generateShotDirections({apiKey:'test',story,shots:[old]})
  assert.deepEqual(upgraded.directions[0].direction,{...direction,cut:'保留原定切点。'})
})

test('storyboard generation forwards editable fields and accepts earlier stories without metadata',async t=>{
  const sent=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const body=JSON.parse(init.body)
    sent.push(JSON.parse(body.messages[1].content).story)
    for(const key of Object.keys(directionFields))assert.ok(body.messages[0].content.includes(key+'：'),key)
    for(const rule of ['自然眨眼','顶级导演级别的布光','顶级电影美术构图','特写和微距镜头必须设计景深'])assert.ok(body.messages[0].content.includes(rule),rule)
    const shot=structuredClone(exampleShot)
    if(sent.length%2===0)shot.direction.cut='杯底触桌，接下一镜的圆形杯口。'
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[shot]})}}]})
  })
  const project={apiKey:'synthetic-test',brief:'测试',platform:'抖音',ratio:'16:9',duration:5}
  const old={title:'标题',script:'正文'}
  const edited={title:'新标题',script:'开场\n\n产品落点',angle:'新的方向',summary:'新梗概'}
  for(const story of [old,edited]){
    const {shots}=await generateShots({...project,story:{...story,id:'story-1'}})
    assert.deepEqual(shots[0].direction,{...direction,cut:'杯底触桌，接下一镜的圆形杯口。'})
  }
  assert.deepEqual(sent,[old,old,edited,edited])
})

test('an incomplete direction from the director review must be repaired before display',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const shot=structuredClone(exampleShot)
    if(++calls===2)delete shot.direction.composition
    if(calls===3)assert.match(JSON.parse(init.body).messages[0].content,/上次输出未通过结构校验.*composition/)
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[shot]})}}]})
  })
  const {shots}=await generateShots({apiKey:'test',brief:'测试',platform:'抖音',ratio:'9:16',duration:5,story:{title:'杯',script:'放下杯子。'}})
  assert.equal(calls,3);assert.equal(shots[0].direction.flow,direction.flow)
})

const forestProject={apiKey:'offline-test',brief:'森林里拍摄的口红广告',platform:'抖音',ratio:'9:16',duration:30,story:{title:'森林里的唇色反转',script:'两位女孩在营地使用口红。'}}

test('the director approves a lateral tracking shot with a tilt and a neighbouring card with independent hard-cut moves on the first submission',async t=>{
  const product='侧逆光照亮羽绒服绗线的起伏。'
  const cuts=[
    {duration:2,storyShotIds:[],scene:'日间白棚',visual:'轮廓光掠过黑色羽绒服。',framing:'中景',camera:'平稳向左横移。'},
    {duration:3,storyShotIds:[],scene:'日间白棚',visual:'领口扣件的高光落在帽沿上。',framing:'扣件特写',camera:'沿领口向上摇至帽沿。'}
  ]
  const plan=[
    {duration:6,event:'由绗线看到领口',move:'横移',detail:product},
    {duration:5,event:'从轮廓切至扣件',move:'俯仰',detail:'',cuts},
    {duration:4,event:'整件定格',move:'固定',detail:''}
  ]
  const combined='镜头沿绗线从左向右横移，接近标识时边横移边上摇至领口。'
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2)
    if(input.shotCountRange){calls.push('plan');return answer({productShowcase:true,plan})}
    calls.push(input.shots?'review':'draft')
    const shots=input.schedule.map(({id,edit})=>{
      if(id==='shot-1'){
        const beats=[{...beat,visual:product,camera:'贴着绗线从左向右横移。'},{...beat,visual:'领口清晰入画。',camera:'微微上摇，将领口保持在焦内。'}]
        return {...exampleShot,id,visual:product,camera:combined,direction:{...direction,cut:'沿面料向右横移，再上摇跟住领口高光，在高光落稳时切出。'},beats}
      }
      if(id==='shot-2'){
        return {...exampleShot,id,cuts,camera:'中景横移，硬切特写后上摇至帽沿。',direction:{...direction,cut:'在衣身轮廓落稳时硬切至领口。'},
          beats:cuts.map(c=>({...beat,visual:c.visual,camera:c.camera}))}
      }
      return {...exampleShot,id,visual:'羽绒服正面定格在白色背景中。',camera:edit.move,direction:{...direction,cut:'镜头保持固定，衣身轮廓静止时收束。'},
        beats:[{...beat,visual:'衣身轮廓定格。',camera:edit.move}]}
    })
    return answer({shots})
  })
  const {shots}=await generateShots({...forestProject,duration:15,brandMarkSource:'',brief:'羽绒服 TVC，全片在白棚展示面料和细节，无旁白。',story:{title:'黑与白',script:'白棚中用侧光拍出黑色衣身。'}})
  assert.deepEqual(calls,['plan','draft','review'])
  assert.equal(shots[0].camera,combined)
  assert.equal(shots[0].beats[1].camera,'微微上摇，将领口保持在焦内。')
  assert.deepEqual(shots[1].cuts.map(c=>[c.duration,c.camera]),cuts.map(c=>[c.duration,c.camera]))
})

test('sportswear material evidence and the planned camera move survive automatic storyboard repair and review',async t=>{
  const detail='屈肘时袖口的罗纹张开，放松后纹路收拢。'
  const plan=[{event:'揭示剪裁',duration:4,move:'横移',detail:''},{event:'袖口用料',duration:6,move:'固定',detail}]
  let repaired=false
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({productShowcase:true,plan})}}]})
    const shots=input.schedule.map(({id,edit})=>{
      const visual=edit.detail||'侧光扫过衣身。'
      return {...exampleShot,id,visual,camera:edit.move,direction:{...direction,cut:edit.move+'，在动作落点切出。'},framing:'特写',beats:[{...beat,visual:edit.detail&&!input.shots&&input.schedule.length===2?'整件衣服静止。':visual,camera:edit.move}]}
    })
    if(input.schedule.length===1){assert.equal(input.schedule[0].id,'shot-2');repaired=true}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  const {shots}=await generateShots({...forestProject,brief:'运动衣产品展示',story:{title:'一伸一收',script:'展示运动衣剪裁和衣料。'},duration:10})
  assert.equal(repaired,false,'the only timed visual can receive the exact correction without a separate model request')
  assert.deepEqual(shots.map(s=>s.edit.move),['横移','固定'])
  assert.equal(shots[1].beats[0].visual,detail)
})

test('the selected story sets the number, subjects and durations of the shots across drafting and review',async t=>{
  const stories=[
    {title:'最后一班车',script:'她跑上末班车，靠窗喘息，灯光落在产品上。',plan:[
      {event:'跑上末班车',duration:4},{event:'靠窗平复呼吸',duration:9},{event:'灯光揭示产品',duration:7}]},
    {title:'一镜到底',script:'镜头在整个广告中连续环绕新品。',plan:[{event:'连续环绕新品',duration:20}]}
  ]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    const expected=stories.find(s=>s.script===input.story.script).plan
    if(input.shotCountRange){
      assert.equal(input.duration,20)
      return planResponse(expected.map(r=>r.duration),expected.map(r=>r.event))
    }
    assert.deepEqual(input.schedule.map(({duration,event})=>({event,duration})),expected)
    const shots=input.schedule.map(({id,event})=>({...exampleShot,id,visual:event,duration:5}))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  for(const {title,script,plan} of stories){
    const {shots}=await generateShots({...forestProject,duration:20,story:{title,script}})
    assert.deepEqual(shots.map(({visual,duration})=>({event:visual,duration})),plan)
  }
})

test('shot scheduling enforces the four-second minimum, fits the exact custom runtime and carries timing across batches',async t=>{
  let proposed=[],attempts=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      if(input.duration===600){
        assert.equal(JSON.parse(init.body).max_tokens,16384)
        assert.match(messages[0].content,/长片时间表/)
      }
      attempts++
      return planResponse(proposed)
    }
    const shots=input.schedule.map(({id})=>({...exampleShot,id}))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  await assert.rejects(generateShots({...forestProject,duration:3}),/至少 4 秒/);assert.equal(attempts,0)
  const shortest=await generateShots({...forestProject,duration:4})
  assert.deepEqual(shortest.shots.map(s=>s.duration),[4]);assert.equal(attempts,0)
  proposed=[4,28,24]
  const custom=await generateShots({...forestProject,duration:59})
  assert.deepEqual(custom.shots.map(s=>s.duration),[4,30,25]);assert.equal(attempts,1)
  proposed=['５秒',6.5,'4 s',2.5]
  const corrected=await generateShots({...forestProject,duration:20})
  assert.deepEqual(corrected.shots.map(s=>s.duration),[5,7,4,4]);assert.equal(attempts,2)
  proposed=[4,7,5,null]
  const missing=await generateShots({...forestProject,duration:22})
  assert.deepEqual(missing.shots.map(s=>s.duration),[4,7,5,6]);assert.equal(attempts,3)
  proposed=[40,12.5,'5秒钟',-1]
  const bounded=await generateShots({...forestProject,duration:50})
  assert.deepEqual(bounded.shots.map(s=>s.duration),[29,12,5,4]);assert.equal(attempts,4)
  proposed=[...Array(19).fill(30),25,5]
  const longest=await generateShots({...forestProject,duration:600})
  assert.deepEqual(longest.shots.map(s=>s.duration),proposed)
  assert.equal(longest.shots.at(-1).id,'shot-21')
})

test('equal-duration shots can have different beat counts at drafting, review and direction upgrade',async t=>{
  const replies=[[beat],exampleShot.beats,[beat,{...beat,visual:'杯底落稳。'},{...beat,visual:'指尖松开。'}]]
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([5,5,6])
    assert.match(messages[0].content,/按本镜实际动作决定分段/)
    calls++
    const shots=(input.schedule??input.targets).map(({id},i)=>({...exampleShot,id,
      beats:id==='shot-2'&&input.shots?[beat]:input.targets?[beat]:replies[i]}))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  const {shots}=await generateShots({...forestProject,duration:16})
  assert.equal(calls,2)
  assert.deepEqual(shots.map(s=>s.duration),[5,5,6])
  assert.deepEqual(shots.map(s=>s.beats.length),[1,1,3])
  const {directions}=await generateShotDirections({...forestProject,shots})
  assert.deepEqual(directions.map(s=>s.beats),[[beat],[beat],[beat]])
})

test('only a shot missing its action description is repaired and a single sustained action is sufficient',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.shotCountRange)return planResponse([4,6])
    calls++
    let value
    if(input.schedule){
      value={shots:input.schedule.map(({id})=>({...exampleShot,id,beats:id==='shot-2'&&input.shots?[]:exampleShot.beats}))}
    }else{
      assert.equal(input.shot.id,'shot-2');assert.deepEqual(input.draftBeats,exampleShot.beats)
      value={beats:[beat]}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  })
  const {shots}=await generateShots({...forestProject,duration:10})
  assert.equal(calls,3);assert.deepEqual(shots.map(s=>s.beats),[exampleShot.beats,[beat]])
})

test('review preserves the matching beat constraint and the director finishes the constraint for a new beat',async t=>{
  const rounds=[]
  const release={...beat,visual:'指尖放开杯柄。',constraint:'',约束:['杯底贴住桌面。','杯柄保持朝右。']}
  const still={...beat,visual:'空杯定格。',blocking:'杯子在桌面中央。',constraint:null}
  const newAction={...beat,visual:'水滴沿着杯沿滑落。',blocking:'水滴沿杯壁向下。',constraint:' '}
  const finished='水滴全程贴着杯壁下滑，杯柄保持朝右。'
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([4,5,5,6])
    rounds.push(input.schedule.map(s=>s.id))
    if(messages.length>2){
      assert.deepEqual(input.schedule.map(s=>s.id),['shot-4'])
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'beats',1,'constraint'])
      return answer({replacement:finished})
    }
    const shots=input.schedule.map(({id})=>{
      if(id!=='shot-4')return {...exampleShot,id}
      if(!input.shots)return {...exampleShot,id,beats:[beat,release,still]}
      const draft=input.shots.find(s=>s.id===id)
      assert.equal(draft.beats[1].constraint,'杯底贴住桌面。 杯柄保持朝右。')
      assert.match(draft.beats[2].constraint,/杯子在桌面中央/)
      return {...exampleShot,id,beats:[{...release,constraint:undefined,约束:undefined},newAction,{...beat,constraint:'保持杯身竖直。'}]}
    })
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  const {shots}=await generateShots({...forestProject,duration:20})
  const ids=['shot-1','shot-2','shot-3','shot-4']
  assert.deepEqual(rounds,[ids,ids,['shot-4']])
  for(const shot of shots.slice(0,3))assert.deepEqual(shot.beats,exampleShot.beats)
  const [retained,created,explicit]=shots[3].beats
  assert.equal(retained.constraint,'杯底贴住桌面。 杯柄保持朝右。')
  assert.equal(created.constraint,finished)
  assert.equal(explicit.constraint,'保持杯身竖直。')
})

test('six-shot storyboard keeps valid takes and only resubmits missing or invalid IDs for the director review',async t=>{
  const rounds=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const messages=JSON.parse(init.body).messages,input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([4,4,6,7,5,4])
    const ids=input.schedule.map(t=>t.id)
    rounds.push(ids)
    const rows=ids.map(id=>({...structuredClone(exampleShot),id,title:(input.shots?'已复核':'草稿')+id}))
    if(rounds.length===2){
      rows.splice(1,1)
      delete rows.at(-1).beats[0].sound
    }
    if(rounds.length>2){
      assert.deepEqual(input.shots.map(s=>s.id),ids)
      assert.ok(input.adjacentShots.some(s=>s.id==='shot-1'))
    }
    for(const row of rows)row.id='SHOT '+row.id.slice(5).padStart(2,'0')
    const content=JSON.stringify({shots:rows.reverse()})
    return Response.json({choices:[{finish_reason:'stop',message:{content:'```json\n'+content+'\n```'}}]})
  })
  const {apiKey,...input}=forestProject
  const response=await api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'shots',input,credentials:{apiKey}})}))
  assert.equal(response.status,200)
  const {shots}=await response.json()
  const ids=Array.from({length:6},(_,i)=>'shot-'+(i+1))
  assert.deepEqual(rounds,[ids,ids,['shot-2'],['shot-6']])
  assert.deepEqual(shots.map(s=>s.title),ids.map(id=>'已复核'+id))
  assert.equal(shots.reduce((sum,s)=>sum+s.duration,0),30)
})

test('a truncated six-shot draft is recovered in shorter batches before review',async t=>{
  const rounds=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.shotCountRange)return planResponse([4,4,6,7,5,4])
    rounds.push(input.schedule.length)
    if(rounds.length===1)return Response.json({choices:[{finish_reason:'length',message:{content:'{"shots":['}}]})
    const shots=input.schedule.map(({id})=>({...exampleShot,id,direction:Object.fromEntries(Object.entries(directionFields).map(([key,label])=>[label,direction[key]]))}))
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots})}}]})
  })
  const result=await generateShots(forestProject)
  assert.deepEqual(rounds,[6,3,3,6])
  assert.ok(result.shots.every(s=>s.direction.flow===direction.flow))
})

test('director repairs one field through repeated invalid replies; provider rejections do not resubmit',async t=>{
  let calls=0
  const fetch=t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const row=structuredClone(exampleShot)
    calls++
    if(calls>=3){
      const messages=JSON.parse(init.body).messages
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['shots',0,'direction','cut'])
      const content=calls===3?'broken JSON':JSON.stringify({replacement:calls===4?'':'在杯底落稳时切出。'})
      return Response.json({choices:[{finish_reason:'stop',message:{content}}]})
    }
    if(calls===2)delete row.direction.cut
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[row]})}}]})
  })
  const {shots}=await generateShots({...forestProject,duration:5})
  assert.equal(shots[0].direction.cut,'在杯底落稳时切出。')
  assert.equal(calls,5)
  fetch.mock.mockImplementation(async()=>{
    calls++
    return Response.json({choices:[{finish_reason:'content_filter',message:{content:''}}]})
  })
  await assert.rejects(generateShots(forestProject),/文本服务拒绝/)
  assert.equal(calls,6)
})

test('cancelling a content repair stops further model calls',async t=>{
  const controller=new AbortController()
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    if(++calls===2)controller.abort()
    return Response.json({choices:[{finish_reason:'stop',message:{content:'{}'}}]})
  })
  await assert.rejects(generateShots({...forestProject,duration:5,signal:controller.signal}),{name:'AbortError'})
  assert.equal(calls,2)
})

const lipstick={...forestProject,platform:'TikTok',brief:'口红TVC广告，强运镜，旁白：“一抹红，留下鲜明的轮廓。”',duration:15,story:{title:'一抹红',script:'管身旋开，膏体划出红色，最后定格。旁白：“一抹红，留下鲜明的轮廓。”'}}
function streamShots(input=lipstick){
  return api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/x-ndjson'},body:JSON.stringify({action:'shots',credentials:{apiKey:'test'},input})}))
}
const answer=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})

test('one 20-second lipstick submission regroups five four-second shots and rejects a second all-equal cut before drafting',async t=>{
  const events=['金色螺旋','旋出正红','光影环绕','水珠滑落','红唇定格']
  const revised=[events[0],events[1]+'、'+events[2],events[3],events[4]]
  const plans=[[4,4,4,4,4],[5,5,5,5],[4,7,5,4]]
  const detail='指尖转动金管，正红膏体旋出。'
  let attempts=0
  const passes=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      assert.deepEqual(input.shotCountRange,{min:1,max:4})
      const times=plans[attempts++]
      const plan=plannedShots(times.map((duration,i)=>({duration,event:(times.length===5?events:revised)[i]})))
        .map(({edit,...row},i)=>({...row,...edit,detail:i===1?detail:''}))
      if(attempts>1)assert.deepEqual(JSON.parse(messages.at(-1).content).path,['plan'])
      return answer(attempts===1?{productShowcase:true,plan}:{replacement:plan})
    }
    passes.push(input.schedule.map(s=>s.duration))
    const shots=input.schedule.map(({id,event,edit})=>({...exampleShot,id,title:event,
      beats:[{...beat,visual:edit.detail||event}],duration:4}))
    return answer({shots})
  })
  const {shots}=await readStoryProgress(await streamShots({...lipstick,duration:20}),()=>{},'shots')
  assert.equal(attempts,3)
  assert.deepEqual(passes,[plans[2],plans[2]])
  assert.deepEqual(shots.map(s=>s.duration),plans[2])
  assert.deepEqual(shots.map(s=>s.title),revised)
  assert.equal(shots[1].beats[0].visual,detail)
})

test('integer timing preserves the director’s action priorities even when normalization would flatten the edit',async t=>{
  let durations,pace,calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.shotCountRange){
      calls++
      const plan=plannedShots(durations.map((duration,i)=>({duration,pace:pace[i],event:['花影淡入','旋开管身并涂抹','定格'][i]})))
        .map(({edit,...row})=>({...row,...edit}))
      return answer({productShowcase:false,plan})
    }
    return answer({shots:input.schedule.map(({id})=>({...exampleShot,id}))})
  })
  for(const [times,roles,expected] of [
    [[4.9,5.1,5],[],[4,6,5]],
    [[5,5,5],['常规','展开','短切'],[5,6,4]],
  ]){
    durations=times;pace=roles
    const {shots}=await generateShots({...lipstick,duration:15,brief:'旧创意要求每镜5秒，等拍剪辑。'})
    assert.deepEqual(shots.map(s=>s.duration),expected)
  }
  assert.equal(calls,2)
})

test('fixed runtime boundaries never force two equal shots at either the minimum or maximum clip length',async t=>{
  let plans=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      assert.deepEqual(input.shotCountRange,{min:3,max:14})
      return planResponse(++plans===1?[30,30]:[12,21,27])
    }
    return answer({shots:input.schedule.map(({id})=>({...exampleShot,id}))})
  })
  for(const [duration,expected] of [[8,[8]],[60,[12,21,27]]]){
    const {shots}=await generateShots({...lipstick,duration})
    assert.deepEqual(shots.map(s=>s.duration),expected)
  }
  assert.equal(plans,2)
})

test('lipstick storyboard fixes contradictory planning instructions before drafting, then repairs only the conflicting camera field',async t=>{
  const detail='斜切膏体从金管内旋出。',progress=[],repairs=[]
  const plan=['快速推进','环绕','固定机位'].map((move,i)=>({move,duration:[6,5,4][i],event:'展示口红',detail:i===1?'镜头向前推进，'+detail:''}))
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(messages.length>2){
      const path=JSON.parse(messages.at(-1).content).path
      repairs.push(path)
      return answer({replacement:input.shotCountRange?detail:'环绕，至膏体转出时切出。'})
    }
    if(input.shotCountRange)return answer({brandMarkSource:'',productShowcase:true,plan})
    const shots=input.schedule.map(({id,edit})=>({...exampleShot,id,camera:edit.move,direction:{...direction,cut:input.shots&&id==='shot-2'?'镜头快速推进，切至下一镜的固定机位。':id==='shot-1'?'推近到膏体边缘时切至下一镜的环绕。':edit.move},beats:[{...beat,camera:edit.move,visual:edit.detail||'管身立在台面上。'}]}))
    return answer({shots})
  })
  const response=await streamShots()
  assert.match(response.headers.get('content-type'),/ndjson/)
  const {shots,brandMarkSource}=await readStoryProgress(response,m=>progress.push(m),'shots')
  assert.equal(brandMarkSource,'')
  assert.deepEqual(shots.map(s=>s.duration),[6,5,4])
  assert.deepEqual(shots.map(s=>s.edit.move),['推近','环绕','固定'])
  assert.equal(shots[1].beats[0].visual,detail)
  assert.equal(shots[1].edit.detail,detail)
  assert.equal(shots[1].direction.cut,'环绕，至膏体转出时切出。')
  assert.ok(repairs.some(path=>path.at(-1)==='cut'))
  assert.ok(progress.some(message=>message.includes('正在复核镜头 1–3 的导演调度')))
  assert.doesNotMatch(progress.join('\n'),/请|把特写改为|替换为|原样使用短句/u)
})

test('one submission can correct more than five distinct storyboard issues without touching approved siblings',async t=>{
  const changes=[],batches=[]
  const camera='固定机位，焦点保持在杯口。'
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([6,5,4])
    const ids=input.schedule.map(s=>s.id)
    if(messages.length>2){
      assert.deepEqual(ids,['shot-1'])
      const {path}=JSON.parse(messages.at(-1).content)
      const field=path.slice(2)
      changes.push(field)
      const replacement=field.at(-1)==='camera'?camera:field.reduce((entry,key)=>entry[key],exampleShot)
      return answer({replacement})
    }
    batches.push(ids)
    const shots=ids.map(id=>({...structuredClone(exampleShot),id,title:(input.shots?'复核':'草稿')+id}))
    if(input.shots){
      const first=shots[0]
      delete first.sound
      first.direction={impact:direction.impact}
      first.camera='快速环绕'
      for(const item of first.beats){delete item.sound;item.camera='向前推近'}
    }
    return answer({shots})
  })
  const {shots}=await readStoryProgress(await streamShots(),()=>{},'shots')
  assert.deepEqual(changes,[['sound'],['direction'],['camera'],['beats',0,'sound'],['beats',0,'camera'],['beats',1,'sound'],['beats',1,'camera']])
  assert.equal(shots[0].camera,camera)
  assert.ok(shots[0].beats.every(b=>b.camera===camera))
  assert.deepEqual(batches,[['shot-1','shot-2','shot-3'],['shot-1','shot-2','shot-3']])
  assert.deepEqual(shots.map(s=>s.title),['复核shot-1','复核shot-2','复核shot-3'])
  assert.deepEqual(shots.map(s=>s.duration),[6,5,4])
})

test('stalled field patches lead to a fresh director decision about only the affected shot in the same stream',async t=>{
  let rewrites=0,patches=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([6,5,4])
    if(messages.length>2){patches++;return answer({replacement:''})}
    if(input.schedule.length===1){
      rewrites++
      assert.equal(input.shots[0].id,'shot-1')
      assert.deepEqual(input.adjacentShots.map(s=>s.id),['shot-2','shot-3'])
      assert.match(messages[0].content,/approvedShotId/)
      return answer({approvedShotId:'shot-1'})
    }
    const shots=input.schedule.map(({id})=>({...structuredClone(exampleShot),id}))
    if(input.shots)shots[0].direction.cut=''
    return answer({shots})
  })
  const {shots}=await readStoryProgress(await streamShots(),()=>{},'shots')
  assert.equal(rewrites,1);assert.equal(patches,3)
  assert.equal(shots.length,3);assert.equal(shots[0].direction.cut,direction.cut)
})

test('shot 3 director advice becomes an executable edit, checked and applied to the exact fields without rewriting other shots',async t=>{
  const before=exampleShot.visual,after='手放低搪瓷杯，杯底与木桌接触时手指松开。'
  const issue='明确手和杯子的接触点。'
  const passes=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([6,5,4])
    const ids=input.schedule.map(card=>card.id)
    if(!input.shots)return answer({shots:ids.map(id=>({...exampleShot,id}))})
    passes.push(ids)
    const path=messages.length>2&&JSON.parse(messages.at(-1).content).path
    if(path?.at?.(-1)==='edits'&&messages.at(-1).content.includes('可直接')){
      return answer({replacement:[{path:['visual'],from:before,to:after},{path:['beats',0,'visual'],from:beat.visual,to:after}]})
    }
    return answer({shots:ids.map(id=>id==='shot-3'?{id,verdict:'revise',issue}:{...exampleShot,id,title:'已复核'+id})})
  })
  const {shots}=await readStoryProgress(await streamShots(),()=>{},'shots')
  assert.deepEqual(passes,[['shot-1','shot-2','shot-3'],['shot-3']])
  assert.deepEqual(shots.slice(0,2).map(s=>s.title),['已复核shot-1','已复核shot-2'])
  assert.equal(shots[2].visual,after)
  assert.equal(shots[2].beats[0].visual,after)
  assert.equal(shots[2].beats[1].visual,exampleShot.beats[1].visual)
})

for(const form of ['edits','correction','complete shot','conflicting edits']){
  test('multi-cut director review keeps the approved beat and cut in sync for '+form,async t=>{
    const cuts=[
      {storyShotIds:[1],duration:3,scene:'木桌',framing:'侧面中景',camera:'固定',visual:'杯子立在木桌上。'},
      {storyShotIds:[2],duration:3,scene:'木桌',framing:'杯沿特写',camera:'固定',visual:'侧光勾出杯沿。'},
      {storyShotIds:[3],duration:4,scene:'窗边',framing:'正面近景',camera:'横移',visual:'窗光照亮杯柄。'},
    ]
    const plan=[cuts.slice(0,2),cuts.slice(2)].map(group=>({
      duration:group.reduce((total,c)=>total+c.duration,0),event:group.map(c=>c.visual).join(''),move:group[0].camera,detail:'',cuts:group,
    }))
    const visual='杯子立在木桌上，第二秒暖光落到杯沿。',camera='固定特写，焦点停在杯沿。',framing='侧逆光下的杯沿微距。'
    const cutVisual='杯子在桌面缓慢转动。'
    let draft,other
    const reviewBatches=[]
    const controller=new AbortController()
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      if(input.shotCountRange)return answer({productShowcase:false,plan})
      if(!input.shots)return answer({shots:input.schedule.map(card=>({
        ...exampleShot,id:card.id,camera:card.edit.move,cuts:card.cuts,direction:{...direction,cut:card.edit.move},
        beats:card.cuts.map(c=>({...beat,visual:c.visual,camera:c.camera})),
      }))})
      if(!draft){[draft,other]=input.shots}
      reviewBatches.push(input.shots.map(s=>s.id))
      if(reviewBatches.length>1)controller.abort(Error('Unexpected additional review'))
      const edits=[
        {path:['beats',0,'visual'],from:'杯子立在木桌上。',to:visual},
        {path:['cuts',1,'camera'],from:cuts[1].camera,to:camera},
        {path:['beats',1,'framing'],from:cuts[1].framing,to:framing},
      ]
      let record={id:draft.id,verdict:'revise',issue:'明确焦点与切点。',edits}
      if(form==='conflicting edits')edits.push({path:['cuts',0,'visual'],from:cuts[0].visual,to:cutVisual})
      if(form==='correction'||form==='complete shot'){
        const corrected=structuredClone(draft)
        corrected.beats[0].visual=visual
        corrected.cuts[1].camera=camera
        corrected.beats[1].framing=framing
        record=form==='correction'?{id:draft.id,verdict:'revise',issue:record.issue,correction:corrected}:corrected
      }
      return answer({shots:input.shots.map(s=>s.id===draft.id?record:{id:s.id,verdict:'pass'})})
    })
    const {shots}=await generateShots({apiKey:'test',signal:controller.signal,duration:10,ratio:'9:16',platform:'抖音',
      brief:'搪瓷杯 TVC，全程无旁白',brandMarkSource:'',story:{title:'木桌与窗光',script:cuts.map(c=>'镜头'+c.storyShotIds[0]+'：'+c.visual).join('\n')}})
    const [shot,sibling]=shots
    assert.deepEqual(shots.map(s=>s.id),['shot-1','shot-2'])
    assert.deepEqual(reviewBatches,[['shot-1','shot-2']])
    assert.equal(shot.cuts[0].visual,form==='conflicting edits'?cutVisual:visual)
    assert.equal(shot.beats[1].camera,camera)
    assert.equal(shot.cuts[1].framing,framing)
    for(const [i,c] of shot.cuts.entries())for(const field of ['visual','framing','camera'])assert.equal(shot.beats[i][field],c[field])
    assert.deepEqual(shot.cuts.map(c=>c.duration),[3,3])
    assert.equal(shot.beats[0].constraint,draft.beats[0].constraint)
    assert.equal(shot.cuts[1].visual,draft.cuts[1].visual)
    assert.deepEqual(sibling.cuts,other.cuts)
  })
}

for(const variant of ['matching ID and index','wrong ID','wrong index']){
  test('single director record with an absolute edit path: '+variant,async t=>{
    let reviews=0
    const controller=new AbortController()
    const expected='木桌上的杯子',incorrect='另一镜的片尾'
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      if(!input.shots)return answer({shots:[exampleShot]})
      if(++reviews>3){controller.abort();throw Error('unexpected extra review')}
      const from=input.shots[0].title
      if(reviews===1)return answer({
        id:variant==='wrong ID'?'shot-9':'shot-1',verdict:'revise',issue:'标题应与杯子落桌的画面对应。',
        edits:[{path:['shots',variant==='wrong index'?1:0,'title'],from,to:variant==='matching ID and index'?expected:incorrect}],
      })
      return answer({shots:[{id:'shot-1',verdict:'revise',issue:'标题未交代产品。',edits:[{path:['title'],from,to:expected}]}]})
    })
    const {shots}=await generateShots({...lipstick,duration:5,apiKey:'test',signal:controller.signal})
    assert.equal(shots[0].title,expected)
    assert.equal(reviews,variant==='matching ID and index'?1:2)
  })
}

test('director checks each edit against its original and applies the accepted text even alongside an alternative full rewrite',async t=>{
  const sound='杯底触碰木桌的一记闷响。',title='杯沿落定'
  const repaired=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(!input.shots)return answer({shots:[exampleShot]})
    if(messages.length>2){
      const feedback=JSON.parse(messages.at(-1).content)
      assert.deepEqual(feedback.path,['shots',0,'edits',1],feedback.issue)
      repaired.push(feedback.path)
      return answer({replacement:{path:['sound'],from:exampleShot.sound,to:sound}})
    }
    return answer({shots:[{id:'shot-1',verdict:'revise',issue:'交代杯子落桌的声音与落点。',edits:[
      {path:['title'],from:exampleShot.title,to:title},
      {path:['sound'],from:'来自另一镜的音效',to:sound},
    ],correction:{...exampleShot,title:'整稿中的另一个标题',sound:'错误的声音'}}]})
  })
  const {shots}=await readStoryProgress(await streamShots({...lipstick,duration:5}),()=>{},'shots')
  assert.deepEqual(repaired,[['shots',0,'edits',1]])
  assert.equal(shots[0].title,title)
  assert.equal(shots[0].sound,sound)
})

test('a missing director record is reviewed on its own and a compact approval is still run through shot validation',async t=>{
  const reviews=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange)return planResponse([6,5,4])
    const ids=input.schedule.map(card=>card.id)
    if(!input.shots)return answer({shots:ids.map(id=>({...exampleShot,id}))})
    reviews.push(ids)
    if(ids.length===1){
      assert.deepEqual(input.adjacentShots.map(s=>s.id),['shot-1','shot-2'])
      assert.match(messages[0].content,/id="shot-3"/u)
    }
    const returned=ids.length===1?ids:ids.slice(0,2)
    return answer({shots:returned.map(id=>({id,verdict:'pass'}))})
  })
  const {shots}=await readStoryProgress(await streamShots(),()=>{},'shots')
  assert.deepEqual(reviews,[['shot-1','shot-2','shot-3'],['shot-3']])
  assert.equal(shots[2].visual,exampleShot.visual)
})

test('a stalled beat repair can be completed with a fresh full shot',async t=>{
  let rewrites=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shot)return answer({beats:[]})
    if(!input.shots)return answer({shots:[exampleShot]})
    if(!messages[0].content.includes('重新交付这一个完整镜头'))return answer({shots:[{...exampleShot,beats:[]}]})
    rewrites++
    return answer({shots:[{...exampleShot,beats:[beat]}]})
  })
  const {shots}=await readStoryProgress(await streamShots({...lipstick,duration:5}),()=>{},'shots')
  assert.equal(rewrites,1);assert.deepEqual(shots[0].beats,[beat])
})

test('an empty director response remains bounded and never releases an unreviewed shot',async t=>{
  let calls=0,rewrites=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    if(messages.length===2&&messages[0].content.includes('approvedShotId'))rewrites++
    return answer(++calls===1?{shots:[exampleShot]}:{shots:[]})
  })
  await assert.rejects(readStoryProgress(await streamShots({...lipstick,duration:5}),()=>{},'shots'),err=>err.status===422&&err.message==='镜头 1 复核未完成。原有项目内容已保留。')
  assert.equal(rewrites,1);assert.equal(calls,9)
})

test('a stalled batch recovers as smaller requests, while a stalled single request or total deadline ends the stream',async t=>{
  const timeout=AbortSignal.timeout.bind(AbortSignal)
  let shorten=90000,mode='batch',calls=0
  t.mock.method(AbortSignal,'timeout',ms=>timeout(ms===shorten?15:ms))
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(mode==='batch'&&input.shotCountRange)return planResponse([4,6,5])
    if(mode!=='batch'||++calls===1)return new Promise((_resolve,reject)=>init.signal.addEventListener('abort',()=>reject(init.signal.reason),{once:true}))
    return answer({shots:input.schedule.map(({id})=>({...exampleShot,id}))})
  })
  const timer=setTimeout(()=>{},2000)
  try{
    const result=await readStoryProgress(await streamShots(),()=>{},'shots')
    assert.equal(result.shots.length,3)
    assert.equal(calls,4)
    mode='hang'
    for(shorten of [90000,storyboardTimeoutMs(15)]){
      await assert.rejects(readStoryProgress(await streamShots(),()=>{},'shots'),err=>err.status===504&&/分镜生成等待超时/.test(err.message))
    }
  }finally{clearTimeout(timer)}
})

test('leaving the storyboard stream cancels the pending model call',async t=>{
  let upstream
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    upstream=init.signal
    return new Promise((_resolve,reject)=>upstream.addEventListener('abort',()=>reject(upstream.reason),{once:true}))
  })
  const reader=(await streamShots()).body.getReader()
  await reader.read()
  assert.equal(upstream.aborted,false)
  await reader.cancel()
  assert.equal(upstream.aborted,true)
})

