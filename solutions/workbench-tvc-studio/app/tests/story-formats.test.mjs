import test from 'node:test'
import assert from 'node:assert/strict'
import {generateStories} from '../services/writer.mjs'
import {checkSceneEvidence} from '../services/story-review.mjs'
import {checkStoryBrand,checkStoryNarration,prepareStoryNarration,storyNarrationCues,storyScript} from '../services/story-formats.mjs'
import {checkVisualBrand} from '../public/brand-marks.mjs'
import {api} from '../services/api.mjs'
import {readStoryProgress} from '../public/story-progress.mjs'
import {highEndCategory,isHighEndBrief,isHighEndProject,storyNarrationRule,premiumTreatments} from '../public/creative-category.mjs'

const expectedStoryRole='你现在是世界顶级的短片导演及视觉策划专家。你的任务是根据我提供的信息，构思并策划一支视频广告，高端的创意产品展示广告，需达到国际4A水准。请运用丰富的景别切换与动态构图，通过光影对比营造强烈的视觉冲击力与电影质感。'

const toolStory = {
  title: '最后一张海报', angle: '以设计师交稿的倒计时推动剧情。', summary: '设计师用同一张草图试出三种海报，选定最后一张。',
  category: '剧情广告', subtype: 'XQ-02', hook: '痛点共鸣',
  beats: [
    {step: '创作难题', text: '设计师撕下第三张草图，墙上的时钟又跳过一分钟。设计师说：“再试一次。”'},
    {step: '输入/生成过程', text: '她拍下草图，在工具里输入“让字像海浪一样浮起”。'},
    {step: '多结果证明', text: '三张海报依次铺开，她抽出留白最多的一张。'},
    {step: '工具口号', text: '最后一张海报贴上白墙，字幕浮现：“把想法画出来。”'},
  ],
}

test('shared formats accept both specified categories and reject wrong categories, combined hooks and incomplete or reordered beats', () => {
  assert.equal(storyScript(toolStory), storyScript({...toolStory, category: '品牌大片'}))
  assert.equal(storyScript(toolStory),storyScript({...toolStory,subtype:'AI 工具能力展示（XQ-02）'}))
  assert.throws(()=>storyScript({...toolStory,subtype:'产品英雄广告（XQ-02）'}),/大类和小类/)
  assert.throws(() => storyScript({...toolStory, category: '达人带货'}), /大类和小类/)
  for(const hook of ['亲身经验','保姆级教程'])assert.throws(()=>storyScript({...toolStory,hook}),/四种钩子/)
  assert.throws(() => storyScript({...toolStory, hook: '痛点共鸣、视觉震撼'}), /一个名称/)
  assert.throws(() => storyScript({...toolStory, beats: toolStory.beats.slice(1)}), /依次包含/)
  assert.throws(() => storyScript({...toolStory, beats: [...toolStory.beats].reverse()}), /创作难题/)
  assert.throws(() => storyScript({...toolStory, beats: toolStory.beats.map(b => ({...b, text:' '}))}), /填写脚本正文/)
})

const lipstickInput={brief:'口红tvc广告，强运镜',platform:'TikTok',duration:15,ratio:'9:16',briefReferences:[
  {id:'brief-ref-lip',number:4,kind:'product',name:'口红',description:'黑色底座、金色管身、斜切膏体。'},
  {id:'brief-ref-set',number:5,kind:'scene',name:'花木静物台',description:'黄花、枯木、暖色台面。'}
]}
const storiesRequest=(input=lipstickInput)=>new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/x-ndjson'},body:JSON.stringify({action:'stories',credentials:{apiKey:'test'},input})})
const completion=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
// Test reviewers cite the pictured setting in the submitted script, including after a correction.
function approved(targets){
  return {checks:Object.fromEntries(targets.map(({id,script,premiumTreatment})=>{
    const finding={type:'pass'}
    if(premiumTreatment){
      const shot=script.split(/[。\n]/u).find(part=>/拱窗|窗边石台|黑色玻璃台|岩台|桥墩|屋顶栏杆|窗棂|站台|廊下|花木台/u.test(part))
      if(shot){
        const quote=shot.replace(/^镜头[一二三四五六七八九十\d]+[：:]\s*/u,'')
        finding.scene={kind:'space',spaceQuote:quote,relationQuote:quote}
      }
    }
    return [id,finding]
  }))}
}

for(const premium of [true,false]){
  test('a separately filmed product and case pass review; only a different product is redrafted ('+(premium?'premium':'standard')+')',async t=>{
    const name='真无线耳机及充电盒'
    const product={name,description:'两枚黑色耳机，收纳在带指示灯的充电盒内。'}
    const options={apiKey:'test',platform:'抖音',duration:15,ratio:'9:16',waitForWriterRepair:async()=>{},
      brief:premium?'TVC广告':'拍一支产品短片',briefReferences:[{...product,id:'brief-ref-audio',number:1,kind:'product'}]}
    const draft=(title,opening)=>{
      const fields={title,angle:'以光影勾出轮廓。',summary:opening}
      if(premium)return {...fields,script:'拱窗斜光把桌上商品的边缘勾亮。'+opening+'\n镜头停在黑色表面。旁白：“近一点，细节浮现。”'}
      return {...fields,category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',beats:{
        '产品极近特写':opening+'\n旁白：“从细节开始。”','感官卖点':'光沿着圆弧掠过。\n旁白：“看见每一道弧线。”','正面定格':'镜头停在黑色表面。\n旁白：“从这一刻，靠近。”'
      }}
    }
    const first=draft('开盒','充电盒打开。旁白：“掀开这片光。”\n切到两枚入耳式耳机，细孔在侧光下清晰可见。')
    const corrected=draft('入耳','耳塞从盒中取出，耳柄映在光里。')
    const drafts=[first,draft('入耳','镜头只展示一双跑鞋的鞋底。'),draft('定格',name+'在桌面上亮起绿灯。')]
    const rounds=[]
    let writes=0
    t.mock.method(globalThis,'fetch',async(url,init)=>{
      if(url.endsWith('/tools/search'))return Response.json({results:[]})
      const [system,user,...repair]=JSON.parse(init.body).messages
      const input=JSON.parse(user.content)
      assert.equal(repair.length,0,'alternate wording should never trigger a structural retry')
      if(input.targets){
        assert.match(system.content,/套装或带配件的商品可以分镜拍摄/)
        rounds.push(input.targets.map(s=>s.id))
        const result=approved(input.targets)
        if(rounds.length===1)result.checks['story-2']={type:'productMismatch',quote:'一双跑鞋的鞋底',issue:'画面展示的是跑鞋。',correction:corrected}
        return completion(result)
      }
      if(input.references){
        writes++
        assert.match(system.content,/在故事脚本的画面正文中补全场景/u)
        assert.match(system.content,/商品相对它的位置/u)
        assert.match(system.content,/明确指定纯色、无缝或其他简单背景时，按原要求/u)
        return completion({stories:drafts})
      }
      return completion({zh:'耳机',en:'earbuds',featuredSources:[]})
    })
    const {stories}=await generateStories(options)
    assert.equal(writes,1)
    assert.deepEqual(rounds,[premium?['story-1','story-2','story-3']:['story-1','story-2'],['story-2']])
    assert.match(stories[0].script,/充电盒打开。旁白：“掀开这片光。”\n切到两枚入耳式耳机/)
    assert.match(stories[1].script,/耳塞从盒中取出/)
    assert.doesNotMatch(stories[1].script,/跑鞋/)
    assert.match(stories[2].script,/真无线耳机及充电盒在桌面上/)
  })
}

test('an older product photo with a logo in its identified name does not require a logo shot or branded speech',async t=>{
  const product={name:'带品牌 Logo 的香水瓶',description:'琥珀色方瓶带黑盖。'}
  const scripts=['拱窗的格影落在琥珀色瓶身上，指尖触碰黑盖。','窗边石台托住香水瓶，金色液体在玻璃瓶内晃动。','廊下光束穿过香水瓶，她拿起香水，喷出一缕雾。']
  const productStories=scripts.map((script,i)=>({title:'琥珀'+i,angle:'拍摄玻璃折射。',summary:'转动香水瓶。',script}))
  let audits=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const [system,user,...repair]=JSON.parse(init.body).messages
    assert.equal(repair.length,0)
    const input=JSON.parse(user.content)
    if(input.targets){audits++;return completion(approved(input.targets))}
    if(!input.references)return completion({zh:'香水',en:'perfume'})
    assert.match(system.content,/商品称呼不等于要求添加字幕/)
    return completion({stories:productStories})
  })
  const {stories}=await generateStories({product,apiKey:'test',brief:'TVC广告，全程无旁白',duration:15,platform:'抖音',ratio:'9:16',waitForWriterRepair:async()=>{}})
  assert.deepEqual(stories.map(s=>s.script),scripts)
  assert.equal(audits,1)
})

test('narration cues come from spoken copy and preserve offsets in the original story',()=>{
  const script='画面上的字样是“使用说明。旁白：测试”。\n镜头一：拉链扣合。无旁白。\n旁白：无，仅有布料摩擦声。音效：金属轻响。\n画外音（女声）：“轻一点。再轻一点！”\n产品定格，旁白：听见了。音效：风声。'
  assert.deepEqual(storyNarrationCues(script),[
    {text:'轻一点。',index:script.indexOf('画外音')},
    {text:'再轻一点！',index:script.indexOf('画外音')},
    {text:'听见了。',index:script.lastIndexOf('旁白')},
  ])
})

test('correcting the planning copy preserves picture lettering and offsets of later voiceovers',()=>{
  const source='镜头1：盒面印有“vivo”。旁白：“vivo耳机。”\n镜头2：灯亮。画外音：vivo。音效：叮。\n镜头3：定格。旁白：听见安静。'
  const copy=prepareStoryNarration(source,line=>line==='vivo。'?'':line.replace('vivo',''))
  assert.equal(copy.script,'镜头1：盒面印有“vivo”。旁白：“耳机。”\n镜头2：灯亮。画外音：待补写。音效：叮。\n镜头3：定格。旁白：听见安静。')
  assert.deepEqual(copy.cues,[
    {text:'耳机。',index:copy.script.indexOf('旁白')},
    {text:'',index:copy.script.indexOf('画外音')},
    {text:'听见安静。',index:copy.script.lastIndexOf('旁白')},
  ])
})

test('opening and closing cue requirements and upper limits preserve narration unless the user allows silence',()=>{
  const brief='TVC 广告，片头和片尾各一句旁白'
  const start='【镜头一】衣领入画。',end='【镜头二】黑色外套在岩台上定格。'
  const first='\n旁白：“看见细节。”',last='\n旁白：“这就是答案。”'
  assert.doesNotThrow(()=>checkStoryNarration(start+first+'\n'+end+last,brief))
  for(const incorrect of [start+'\n'+end,start+first+last+'\n'+end]){
    assert.throws(()=>checkStoryNarration(incorrect,brief),/旁白/)
  }
  assert.throws(()=>checkStoryNarration(start+'\n'+end,'少旁白'),/旁白/)
  assert.doesNotThrow(()=>checkStoryNarration(start+'\n'+end+last,'少旁白'))
  for(const ceiling of ['最多一句旁白','片尾最多一句旁白','最多两句旁白']){
    assert.throws(()=>checkStoryNarration(start+'\n'+end,ceiling),/旁白/)
    assert.doesNotThrow(()=>checkStoryNarration(start+'\n'+end+last,ceiling))
    assert.doesNotThrow(()=>checkStoryNarration(start+'\n'+end,ceiling+'，也可省略'))
  }
})

for(const [request,extra,retained,hasEnding] of [
  ['全程无旁白','\n旁白：“留下痕迹。”','',false],
  ['少旁白，只在片尾说一句','\n旁白：“此刻。”','\n旁白：“留下痕迹。”',true],
  ['只在片尾加一句旁白','\n旁白：“留住它。”','\n旁白：“留下痕迹。”',false],
]){
  test('premium narration is checked per story on one submission: '+request,async t=>{
    const brief='口红 TVC 广告，'+request
    const opening='镜头一：拱窗侧光掠过唇膏截面，镜头快推。',ending='\n镜头二：口红定格。音效：搭扣咔哒。'
    const scripts=[opening+ending+retained,'窗边石台上，包装转向灯光。印字“旁白：轻一点”清晰可见。'+retained,'廊下的光照亮口红，她把礼物交到母亲手里。'+retained]
    const drafts=['切面','转光','礼物'].map((title,i)=>({title,summary:'切入商品。',angle:'以细节入画。',script:scripts[i]}))
    let patches=0,audits=0
    t.mock.method(globalThis,'fetch',async(url,init)=>{
      if(url.endsWith('/tools/search'))return Response.json({results:[]})
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      if(!input.targets&&!input.references)return completion({zh:'口红',en:'lipstick'})
      const rule=request.includes('无旁白')?'全片无旁白':'少旁白'
      assert.ok(messages[0].content.includes(rule))
      if(input.targets){audits++;return completion(approved(input.targets))}
      if(messages.length===2)return completion({stories:[{...drafts[0],script:opening+extra+ending+(hasEnding?retained:'')},...drafts.slice(1)]})
      patches++
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['stories',0,'script'])
      return completion({replacement:scripts[0]})
    })
    const result=await generateStories({apiKey:'test',brief,duration:15,platform:'抖音',ratio:'9:16',waitForWriterRepair:async()=>{}})
    assert.equal(patches,1)
    assert.equal(audits,1)
    assert.deepEqual(result.stories.map(s=>s.script),scripts)
  })
}

test('a premium product correction cannot reintroduce narration into a silent brief',async t=>{
  const scripts=['指尖按下香水瓶的喷头，喷雾在拱窗前散开。','镜头沿灯具透镜横移，光束投向廊下的砖墙。','孩子看见廊下的壁灯亮起，向门口招手。']
  const drafts=scripts.map((script,i)=>({title:'灯光'+(i+1),angle:'以光束变化展示亮度。',summary:'墙上映出暖光。',script}))
  const corrected='指尖按下开关，镜头快拉，光束照亮窗边石台。'
  let audits=0,patches=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(!input.targets&&!input.references)return completion({zh:'灯',en:'lamp'})
    if(!input.targets)return completion({stories:drafts})
    if(messages.length>2){
      patches++
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['checks','story-1','correction','script'])
      return completion({replacement:corrected})
    }
    audits++
    const audit=approved(input.targets)
    if(audits===1)audit.checks['story-1']={type:'productMismatch',quote:scripts[0],issue:'简报指定灯具，本案拍成了香水。',correction:{...drafts[0],script:corrected+'旁白：“点亮生活。”'}}
    else assert.deepEqual(input.targets.map(s=>s.script),[corrected])
    return completion(audit)
  })
  const {stories}=await generateStories({apiKey:'test',brief:'灯具 TVC 广告，全程无旁白',duration:15,platform:'抖音',ratio:'9:16',waitForWriterRepair:async()=>{}})
  assert.deepEqual(stories.map(s=>s.script),[corrected,...scripts.slice(1)])
  assert.equal(patches,1)
  assert.equal(audits,2)
})

test('TVC and premium product briefs select the category, while exclusions and incidental references do not',()=>{
  for(const brief of ['TVC广告','拍一支高端产品宣传片','高端创意广告','为香水做高端创意产品展示','不要人物的 TVC 广告','a high-end product showcase','电视商业广告'])assert.equal(isHighEndBrief(brief),true,brief)
  for(const brief of ['不要拍成TVC广告','不需要高端创意广告，要一个生活故事','仅参考TVC的光线','TVC广告仅供参考','高端皮包，拍个通勤故事','耳机'])assert.equal(isHighEndBrief(brief),false,brief)
  const old={brief:'给口红制作 TVC 广告',selected:'a',stories:[{id:'a'}]}
  assert.ok(isHighEndProject(old))
  assert.ok(isHighEndProject({...old,brief:'音箱',stories:[{id:'a',category:highEndCategory,subtype:'HD-03',script:'保留这份原故事。'}]}))
  for(const beats of ['随便一句',[],{}])assert.throws(()=>storyScript({category:highEndCategory,beats}),/脚本正文/)
  assert.equal(isHighEndProject({...old,stories:[{id:'a',category:'品牌大片'}]}),false)
  assert.ok(isHighEndProject({creativeCategory:highEndCategory}))
})

test('an explicit tag selects all three premium treatments only for that story request',async t=>{
  const project={brief:'记录设计师的工作，微距特写',duration:15,ratio:'9:16',platform:'抖音'}
  const requests=[]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    if(input.targets)return completion(approved(input.targets))
    if(!input.references)return completion({zh:'设计',en:'design',highEndSource:''})
    const premium=system.content.includes('三个方案均归入「高端创意产品展示」')
    requests.push(premium)
    return completion({stories:['窗光','墨迹','余晖'].map(title=>({...toolStory,title,script:'斜阳透过窗棂，镜头掠过纸张定在纤维纹理上。旁白：“留住纸上的光。”'}))})
  })
  const submit=async input=>(await readStoryProgress(await api(storiesRequest(input)),()=>{})).stories
  const selected=await submit({...project,creativeCategory:highEndCategory})
  assert.deepEqual(selected.map(s=>s.premiumTreatment),premiumTreatments)
  assert.ok(selected.every(s=>s.category===highEndCategory))
  const typed=await submit(project)
  assert.ok(typed.every(s=>s.category===toolStory.category&&!s.premiumTreatment))
  assert.deepEqual(requests,[true,false])
})

test('premium stories choose their own openings and structure and repair only missing prose',async t=>{
  const brief='想给音箱拍一支带有奢侈品橱窗质感的商品短片。'
  const source='奢侈品橱窗质感的商品短片'
  assert.equal(isHighEndBrief(brief),false)
  assert.equal(isHighEndBrief(brief,'高端创意广告'),false)
  let writes=0
  const choices=[
    {title:'涟漪',angle:'用指腹与旋钮的比例交代实际尺寸。',summary:'转动音量旋钮，低音让纸盆振动。',script:'拱窗的斜光照亮窗台上的音箱，指尖轻旋音量旋钮。镜头从刻度急速横移，落到颤动的纸盆定住。旁白：“低音有了形状。”'},
    {title:'余音',angle:'沿纸盆纹理还原一声低音。',summary:'从一个震动的点拉开，最后见到音箱。',script:'暗部先传来鼓点。旁白：“先是一声低响。”\n\n顺着纸盆的纹理快速拉远，窗边石台映出音箱的全貌。旁白：“听见余音。”'},
    {title:'重逢',angle:'一首旧歌让搬家的母女暂时放下箱子。',summary:'母女听见熟悉的旋律，决定再跳一次舞。',script:'窗棂的格影落在纸箱上，箱里的音箱滚出。女儿按下播放键，母亲听见旧歌放下箱子，向她伸出手。旁白：“这一曲，还是那么熟悉。”'},
  ]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.targets)return completion(approved(input.targets))
    if(!input.references){
      assert.match(messages[0].content,/highEndSource/)
      return completion({zh:'音箱',en:'speaker',highEndSource:source})
    }
    writes++
    assert.match(messages[0].content,/三个方案均归入「高端创意产品展示」/)
    for(const rule of ['卖点','景别','运镜','使用状态','原商品',storyNarrationRule(brief,true)])assert.ok(messages[0].content.includes(rule),rule)
    assert.doesNotMatch(messages[0].content,/达人带货|HD-0\d|小类|钩子|视觉震撼|亲身经验|保姆级教程|意象开场|subtype|hook|beats/)
    if(writes===1)return completion({stories:[{...choices[0],script:''},...choices.slice(1)]})
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['stories',0,'script'])
    return completion({replacement:choices[0].script})
  })
  const {stories}=await generateStories({...lipstickInput,brief,briefReferences:[],apiKey:'test',waitForWriterRepair:async()=>{}})
  assert.equal(writes,2)
  assert.deepEqual(stories.map(({sceneEvidence,...story})=>story),choices.map((choice,i)=>({...choice,id:'story-'+(i+1),category:highEndCategory,premiumTreatment:premiumTreatments[i]})))
  assert.ok(isHighEndProject({stories,selected:stories[0].id}))
})

test('story and image review distinguish exclusions from an actual mark, including coordinated lists',()=>{
  for(const check of [s=>checkStoryBrand(s,''),s=>checkVisualBrand(s,{brief:'口红广告',brandMarkSource:''})]){
    for(const text of ['旋出式口红定格，全片不出现任何 ＬＯＧＯ。','全片不出现商标、品牌名称或 Logo。','包装字标与 Logo 均不入镜。','以品牌大片的光影表现膏体。'])assert.doesNotThrow(()=>check(text),text)
    for(const text of ['片尾叠加北岸 Logo。','管身无 Logo，但最后品牌名称浮现。','不要展示商标，随后带出包装上的字标。','北岸 Logo 入画，商标留在画外。'])assert.throws(()=>check(text),/露标/,text)
  }
})

test('premium review checks the actual shots and repairs only the misplaced story before returning the ordered treatments',async t=>{
  const entries=[
    {title:'剪裁',angle:'上身展示外套版型。',summary:'一步侧转，侧缝显出衣长。',script:'廊下的光沿外套衣摆落下，模特安静侧转。镜头快推到侧缝停住，衣摆随抬臂展开。旁白：“剪裁随身而动。”'},
    {title:'暮归',angle:'下班路上的偶遇。',summary:'模特走入雨中又折返。',script:'廊下的雨滴溅上衣摆，模特跑向路口，发现忘了拿伞。她折返回家。旁白：“雨还在下。”'},
    {title:'礼物',angle:'父亲在门口发现外套。',summary:'一件衣服改变了归家的决定。',script:'廊下的灯照亮父亲外套的衣兜，他推门欲走，摸到孩子留下的字条，转身回抱孩子。旁白：“温暖随身。”'},
  ]
  const corrected={title:'折线',angle:'沿绗缝揭示衣身轮廓。',summary:'领口与绗缝在侧光中依次显现。',script:'镜头沿衣领快进，借领沿遮挡切至细密绗缝。镜头急拉后停住，岩台折面反射的光勾出外套衣摆。旁白：“一道缝线，收住温度。”'}
  let audits=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    if(input.targets){
      audits++
      assert.equal(system.content.split('\n')[0],expectedStoryRole)
      assert.match(system.content,/通读.*实际画面/)
      assert.ok(system.content.includes(storyNarrationRule('拍一支外套TVC广告',true)))
      const audit=approved(input.targets)
      if(audits===1){
        assert.deepEqual(input.targets.map(s=>s.premiumTreatment),['inUse','productOnly','narrative'])
        assert.equal(input.targets[1].script,entries[1].script)
        audit.checks['story-1']={...audit.checks['story-1'],type:'advice',issue:'侧转时镜头还可以再快一些。',correction:corrected}
        audit.checks['story-2']={type:'personInProductOnly',quote:'模特跑向路口',issue:'第二案实际拍了模特离家折返，画面没有落实商品独立展示。',correction:corrected}
      }else{
        assert.deepEqual(input.targets.map(s=>s.id),['story-2'])
        assert.equal(input.targets[0].script,corrected.script)
      }
      return completion(audit)
    }
    if(!input.references)return completion({zh:'外套',en:'jacket'})
    return completion({stories:entries.map(e=>({...e,premiumTreatment:'narrative'}))})
  })
  const {stories}=await generateStories({apiKey:'test',brief:'拍一支外套TVC广告',platform:'抖音',ratio:'16:9',duration:15})
  assert.equal(audits,2)
  assert.deepEqual(stories.map(s=>s.script),[entries[0].script,corrected.script,entries[2].script])
  assert.deepEqual(stories.map(s=>s.premiumTreatment),['inUse','productOnly','narrative'])
})

const earbudsBrief={apiKey:'test',brief:'为真无线耳机拍 TVC，强运镜，全程无旁白。',platform:'抖音',ratio:'9:16',duration:15,waitForWriterRepair:async()=>{}}
const earbudsStories=[
  {title:'合耳',angle:'贴近耳机读出尺寸。',summary:'人物戴上耳机。',script:'站台顶棚的灯映在耳柄上。耳机轻贴耳廓，镜头横移停在耳柄。'},
  {title:'一束绿光',angle:'从灯光揭示盒身轮廓。',summary:'耳机与充电仓同框。',script:'窗边石台上，两枚耳机悬在充电仓旁。镜头从亮起的绿色指示灯快拉，落在充电仓正面特写，盒盖与灯的位置关系清晰可见。'},
  {title:'候车',angle:'以失而复得的耳机推动离站。',summary:'旅人拿回耳机赶上列车。',script:'列车的车灯掠过站台座椅，照亮落下的耳机。旅人折返取回，赶在关门前上车。'},
]
function mockEarbudReview(t,stories,review){
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body)
    const input=JSON.parse(messages[1].content)
    assert.equal(messages.length,2,'a review verdict must not need structural retries')
    if(input.targets){
      const audit=review(input.targets)
      for(const target of input.targets){
        const finding=audit.checks[target.id]
        const scene=approved([target]).checks[target.id].scene
        if(!finding.scene&&scene)finding.scene=scene
      }
      return completion(audit)
    }
    if(input.references)return completion({stories})
    return completion({zh:'耳机',en:'earbuds',featuredSources:['真无线耳机']})
  })
}

test('the streaming story request accepts an informative pull-back onto the charging case in one review',async t=>{
  let reviews=0
  mockEarbudReview(t,earbudsStories,targets=>{
    reviews++
    assert.deepEqual(targets.map(s=>s.id),['story-1','story-2','story-3'])
    const result=approved(targets)
    result.checks['story-1']={issue:'',quote:'耳机轻贴耳廓',correction:null}
    result.checks['story-2']={type:'advice',issue:'画面无人物出镜，符合纯产品展示要求；但该镜头快拉落幅在充电仓正面特写，景别变化不构成完整产品到关键部件的强力运镜落点，需强化最能揭示产品信息的运动。',correction:{script:'旁白：“感受声音。”'}}
    return result
  })
  const result=await readStoryProgress(await api(storiesRequest({brief:earbudsBrief.brief,platform:'抖音',ratio:'9:16',duration:15})),()=>{})
  assert.equal(reviews,1)
  assert.deepEqual(result.stories.map(s=>s.script),earbudsStories.map(s=>'镜头1：'+s.script))
})

for(const feedback of [
  {issue:'快拉落幅应该停在关键部件，充电仓正面特写的力度不够。'},
  {type:'briefConflict',briefQuote:'强运镜',issue:'用户要求强运镜，必须让镜头从完整商品推到关键部件。'},
]){
  test('an unsupported shot preference cannot impose a specific camera path via '+(feedback.type||'unclassified feedback'),async t=>{
    const reviews=[]
    mockEarbudReview(t,earbudsStories,targets=>{
      reviews.push(targets.map(s=>s.id))
      const result=approved(targets)
      if(reviews.length===1)result.checks['story-2']={...feedback,quote:'落在充电仓正面特写',correction:{...earbudsStories[1],script:'充电仓全貌快推到指示灯。'}}
      else assert.equal(targets[0].script,earbudsStories[1].script,'a new creative demand must be checked against the unchanged script')
      return result
    })
    const result=await generateStories(earbudsBrief)
    assert.deepEqual(result.stories.map(s=>s.script),earbudsStories.map(s=>s.script))
    assert.ok(reviews.length<=2)
    assert.ok(reviews.slice(1).every(ids=>ids.length===1&&ids[0]==='story-2'))
  })
}

test('repeating an unclassified editorial preference on the unchanged script ends after a single recheck',async t=>{
  const rounds=[]
  mockEarbudReview(t,earbudsStories,targets=>{
    rounds.push(targets.map(s=>s.id))
    const result=approved(targets)
    result.checks['story-2']={quote:'充电仓正面特写',issue:'快拉到正面特写的力度仍不够。',correction:null}
    return result
  })
  const result=await generateStories(earbudsBrief)
  assert.deepEqual(result.stories.map(s=>s.script),earbudsStories.map(s=>s.script))
  assert.deepEqual(rounds,[['story-1','story-2','story-3'],['story-2']])
})

test('a no-op correction to a proven human action receives a product-only fallback and an independent recheck',async t=>{
  const setting='窗边石台的侧光勾出充电仓边缘。'
  const second={...earbudsStories[1],script:setting+'手指把耳机放入充电仓，盒盖上的绿灯亮起。'}
  const rounds=[]
  mockEarbudReview(t,[earbudsStories[0],second,earbudsStories[2]],targets=>{
    rounds.push(targets.map(s=>s.id))
    const script=targets.find(s=>s.id==='story-2').script
    if(rounds.length===1)assert.equal(script,second.script)
    else assert.equal(script,setting+'真无线耳机单独入画，轮廓清晰，盒盖上的绿灯亮起。')
    const result=approved(targets)
    result.checks['story-2']=rounds.length===1
      ?{type:'personInProductOnly',quote:'手指把耳机放入充电仓',issue:'纯产品方案拍到了手指。',correction:second}
      :{type:'personInProductOnly',quote:'模特在操作收音机',issue:'这里出现了模特。'}
    return result
  })
  const {stories}=await generateStories(earbudsBrief)
  assert.doesNotMatch(stories[1].script,/手指/)
  assert.match(stories[1].script,/盒盖上的绿灯亮起/)
  assert.deepEqual(rounds,[['story-1','story-2','story-3'],['story-2'],['story-2']])
})

test('a specific user location is still corrected when the product-only story puts the product elsewhere',async t=>{
  const briefQuote='充电仓只能出现在全黑影棚里'
  const corrected={...earbudsStories[1],script:'全黑影棚里，充电仓打开露出耳机，快拉后停在盒盖和绿色指示灯。切到窗边石台上单独摆放的耳机，窗棂在耳柄上投下弧形光斑。'}
  const targetsByRound=[]
  mockEarbudReview(t,earbudsStories,targets=>{
    targetsByRound.push(targets.map(s=>s.id))
    const result=approved(targets)
    if(targetsByRound.length===1)result.checks['story-2']={type:'briefConflict',briefQuote,quote:'窗边石台上，两枚耳机悬在充电仓旁。',issue:'充电仓拍在窗边石台，违反用户指定的全黑影棚。',correction:corrected}
    return result
  })
  const {stories}=await generateStories({...earbudsBrief,brief:earbudsBrief.brief+briefQuote+'。'})
  assert.equal(stories[1].script,corrected.script)
  assert.deepEqual(targetsByRound,[['story-1','story-2','story-3'],['story-2']])
})

for(const finallyClean of [true,false]){
  test('a final factual check '+(finallyClean?'releases the verified second correction':'applies its precise edit and checks the affected story again'),async t=>{
    const conflict='模特把耳机戴上'
    const second={...earbudsStories[1],script:'窗边石台映出充电仓的圆弧。'+conflict+'。镜头快拉至充电仓。'}
    const stories=[earbudsStories[0],second,earbudsStories[2]]
    const reviews=[]
    const expected=second.script.replace(conflict,'耳机单独悬在充电仓上方')+'绿色指示灯轻闪。'.repeat(2)
    mockEarbudReview(t,stories,targets=>{
      reviews.push(targets.map(s=>s.id))
      const result=approved(targets)
      const target=targets.find(story=>story.id==='story-2')
      if(reviews.length===3&&finallyClean){
        assert.equal(target.script,earbudsStories[1].script)
        return result
      }
      if(reviews.length===4){
        assert.equal(target.script,expected)
        assert.deepEqual(targets.map(s=>s.id),['story-2'])
        return result
      }
      assert.ok(target.script.includes(conflict))
      const finding={type:'personInProductOnly',quote:conflict,issue:'纯产品方案里模特出镜佩戴耳机。'}
      if(reviews.length<3){
        const script=finallyClean&&reviews.length===2?earbudsStories[1].script:target.script+'绿色指示灯轻闪。'
        finding.correction={...second,script}
      }else finding.edit={from:conflict,to:'耳机单独悬在充电仓上方'}
      result.checks['story-2']=finding
      return result
    })
    const {stories:accepted}=await generateStories(earbudsBrief)
    assert.deepEqual(accepted.map(s=>s.script),[earbudsStories[0].script,finallyClean?earbudsStories[1].script:expected,earbudsStories[2].script])
    const expectedReviews=[['story-1','story-2','story-3'],['story-2'],['story-2']]
    if(!finallyClean)expectedReviews.push(['story-2'])
    assert.deepEqual(reviews,expectedReviews)
  })
}

test('a grounded inline story correction is applied even when the full rewrite ignores it',async t=>{
  const before='模特把耳机戴上',after='两枚耳机悬在充电仓上方'
  const ending='。拱窗的斜光照亮充电仓，随后镜头推向盒盖。'
  const stories=[earbudsStories[0],{...earbudsStories[1],script:before+ending},earbudsStories[2]]
  let calls=0
  mockEarbudReview(t,stories,targets=>{
    const result=approved(targets)
    if(++calls===1)result.checks['story-2']={type:'personInProductOnly',issue:'模特入镜。',quote:before,edit:{from:before,to:after},correction:{...stories[1],script:stories[1].script+'镜头快推。'}}
    else assert.deepEqual(targets.map(s=>s.script),[after+ending])
    return result
  })
  assert.equal((await generateStories(earbudsBrief)).stories[1].script,after+ending)
  assert.equal(calls,2)
})

test('a confirmed story finding stays open until its reviewer supplies an applicable edit, then verifies that exact copy',async t=>{
  const quote='窗边石台上',briefQuote='充电仓只放在黑色玻璃台上',to='黑色玻璃台上'
  const original=earbudsStories[1].script
  const drafts=[]
  mockEarbudReview(t,earbudsStories,targets=>{
    const target=targets.find(s=>s.id==='story-2')
    drafts.push(target.script)
    const result=approved(targets)
    if(drafts.length===1){
      result.checks[target.id]={type:'briefConflict',briefQuote,quote,issue:'充电仓所在台面与简报不符。',
        edit:{from:'另一份稿件里的台面',to},correction:{...earbudsStories[1],script:original+'盒盖轻轻合拢。'}}
    }else if(drafts.length===3){
      // The dedicated follow-up already identifies the confirmed finding.
      result.checks[target.id]={edit:{from:quote,to}}
    }
    return result
  })
  const {stories}=await generateStories({...earbudsBrief,brief:earbudsBrief.brief+briefQuote})
  assert.deepEqual(drafts,[original,original,original,original.replace(quote,to)])
  assert.equal(stories[1].script,original.replace(quote,to))
})

test('a stage-one reviewer completes its editorial instruction as usable copy before the story is updated',async t=>{
  const quote='窗边石台上',to='黑色玻璃台上',original=earbudsStories[1].script
  const feedback={type:'briefConflict',briefQuote:'必须使用黑色玻璃台',quote,issue:'当前的石台与指定的玻璃台冲突。'}
  const directive='请根据产品简报改写该镜头的台面描述。'
  const observed=[]
  mockEarbudReview(t,earbudsStories,targets=>{
    const target=targets.find(s=>s.id==='story-2')
    observed.push(target.script)
    const result=approved(targets)
    if(observed.length===1)result.checks[target.id]={...feedback,correction:{...earbudsStories[1],script:'镜头1：'+directive}}
    if(observed.length===2)result.checks[target.id]={...feedback,edit:{from:quote,to:directive}}
    if(observed.length===3)result.checks[target.id]={...feedback,edit:{from:quote,to}}
    return result
  })
  const {stories}=await generateStories({...earbudsBrief,brief:earbudsBrief.brief+feedback.briefQuote})
  assert.deepEqual(observed,[original,original,original,original.replace(quote,to)])
  assert.equal(stories[1].script,original.replace(quote,to))
})

test('a review proposing a return to an earlier rejected script keeps the latest draft pending',async t=>{
  const before='镜头只拍铜币',after='镜头只拍硬币'
  const second={...earbudsStories[1],script:before+'。窗边石台的影子落在背景里。'}
  let calls=0
  mockEarbudReview(t,[earbudsStories[0],second,earbudsStories[2]],targets=>{
    const result=approved(targets)
    const target=targets.find(s=>s.id==='story-2')
    const [from,to]=++calls===1?[before,after]:[after,before]
    assert.ok(target.script.includes(from))
    result.checks[target.id]={type:'productMismatch',quote:from,issue:'画面仍只拍硬币。',edit:{from,to}}
    return result
  })
  await assert.rejects(generateStories(earbudsBrief),error=>error.status===502&&
    error.storyDraft?.stories[1].script===second.script.replace(before,after))
  assert.equal(calls,3)
})

test('a succession of new hard findings checkpoints the last applied edit for review',async t=>{
  const colors=['红','黄','蓝','绿','紫','灰']
  const issueWord=i=>colors[i]+'色硬币'
  const second={...earbudsStories[1],script:'镜头对准'+issueWord(0)+'。窗边石台的影子落在背景里。'}
  let edits=0
  mockEarbudReview(t,[earbudsStories[0],second,earbudsStories[2]],targets=>{
    const target=targets.find(s=>s.id==='story-2')
    if(edits)assert.equal(targets.length,1)
    const from=issueWord(edits),to=issueWord(++edits)
    assert.ok(target.script.includes(from))
    const result=approved(targets)
    result.checks[target.id]={type:'productMismatch',quote:from,issue:'镜头还是只拍硬币。',edit:{from,to}}
    return result
  })
  await assert.rejects(generateStories(earbudsBrief),error=>error.status===502&&
    error.storyDraft?.stories[1].script===second.script.replace(issueWord(0),issueWord(5)))
  assert.equal(edits,5)
})

test('an unsupported call to optimize is advisory even if labelled a hard product mismatch',async t=>{
  let reviews=0
  mockEarbudReview(t,earbudsStories,targets=>{
    reviews++
    const result=approved(targets)
    result.checks['story-2']={type:'productMismatch',quote:'充电仓正面特写',issue:'建议进一步优化。'}
    return result
  })
  assert.deepEqual((await generateStories(earbudsBrief)).stories.map(s=>s.script),earbudsStories.map(s=>s.script))
  assert.equal(reviews,2)
})

test('the user’s exact replacement repairs a hard conflict when the reviewer supplies no edit',async t=>{
  const quote='窗边石台上',briefQuote='将「窗边石台上」改为「黑色玻璃台上」'
  let calls=0
  mockEarbudReview(t,earbudsStories,targets=>{
    const result=approved(targets)
    if(++calls===1)result.checks['story-2']={type:'briefConflict',quote,briefQuote,issue:'脚本仍用了指定要改的旧地点。'}
    else assert.match(targets[0].script,/黑色玻璃台上，两枚耳机/)
    return result
  })
  const {stories}=await generateStories({...earbudsBrief,brief:earbudsBrief.brief+briefQuote})
  assert.equal(stories[1].script,earbudsStories[1].script.replace(quote,'黑色玻璃台上'))
  assert.equal(calls,2)
})

test('unusable edits for an evidenced hard conflict report a reviewer failure and keep the draft intact',async t=>{
  const quote='窗边石台上',briefQuote='只能在全黑影棚拍摄',corrected='全黑影棚的黑色玻璃台上'
  const edits=[undefined,{from:'不存在的词',to:'全黑影棚'}, {from:quote,to:quote}]
  let reviews=0,saved
  mockEarbudReview(t,earbudsStories,targets=>{
    const second=targets.find(s=>s.id==='story-2')
    const result=approved(targets)
    if(saved){
      assert.deepEqual(targets.map(s=>s.id),['story-2'])
      if(second.script.includes(quote)){
        assert.equal(second.previousFinding.quote,quote)
        result.checks[second.id]={edit:{from:quote,to:corrected}}
      }
      return result
    }
    assert.equal(second.script,earbudsStories[1].script)
    if(reviews)assert.equal(second.previousFinding.quote,quote)
    result.checks['story-2']={type:'briefConflict',quote,briefQuote,issue:'该段在窗边拍摄，违反指定地点。',edit:edits[reviews++]}
    return result
  })
  const project={...earbudsBrief,brief:earbudsBrief.brief+briefQuote}
  await assert.rejects(generateStories(project),error=>{
    saved=JSON.parse(JSON.stringify(error.storyDraft))
    return error.status===502&&error.message.includes('审核服务')&&error.message.includes(quote)&&!/from|JSON|仍有具体内容不符/u.test(error.message)
  })
  assert.equal(reviews,3)
  const {stories}=await generateStories({...project,storyDraft:saved})
  assert.equal(stories[1].script,earbudsStories[1].script.replace(quote,corrected))
})

for(const specifiedStudio of [false,true]){
  test('premium environment review '+(specifiedStudio?'honors the designated studio reference':'repairs only the studio-only story and verifies the CG environment'),async t=>{
    const brief=specifiedStudio?'羽绒服 TVC，不要旁白。全片用图1作背景。':'羽绒服 TVC，不要旁白。'
    const entries=[
      {title:'轮廓',angle:'借侧光读清上身版型。',summary:'模特侧转露出衣摆。',script:(specifiedStudio?'灰棚内':'桥洞的斜阳勾出衣肩，桥墩与模特同框。')+'模特侧转，镜头快推至衣摆定住。'},
      {title:'针脚',angle:'从领口发现绗缝的节奏。',summary:'从整件羽绒服看到针脚。',script:'灰色无缝棚内，镜头从羽绒服全貌快推至领口，针脚充满画面。'},
      {title:'传递',angle:'从一件外套看到互助。',summary:'女孩将外套交给同伴。',script:(specifiedStudio?'灰棚内，':'廊下的雨滴溅上衣摆，')+'女孩发现同伴瑟缩，把自己的羽绒服递过去，同伴的手舒展开。'},
    ]
    const opener='灰色无缝棚内，镜头从羽绒服全貌快推至领口，针脚充满画面。'
    const cg='虚拟晶格拱廊沿纵深逐层亮起，羽绒服穿过相邻两圈拱门，投影沿衣领滑过。'
    const updated=cg+'切至局部纯色底的领口特写，针脚充满画面。'
    const briefReferences=specifiedStudio?[{id:'brief-ref-1',number:1,kind:'scene',name:'灰棚',description:'灰色无缝墙，侧面条形灯。'}]:[]
    const audited=[]
    t.mock.method(globalThis,'fetch',async(url,init)=>{
      if(url.endsWith('/tools/search'))return Response.json({results:[]})
      const [system,user]=JSON.parse(init.body).messages
      const input=JSON.parse(user.content)
      if(!input.targets){
        if(!input.references)return completion({zh:'羽绒服',en:'jacket'})
        assert.match(system.content,/场景设计：/)
        assert.match(system.content,/有力度的.*?运镜/)
        return completion({stories:entries})
      }
      assert.equal(input.brief,brief)
      if(specifiedStudio)assert.equal(input.briefReferences[0].kind,'scene')
      assert.match(system.content,/advice/)
      assert.match(system.content,/briefConflict/)
      assert.match(system.content,/missingScene/)
      audited.push(input.targets.map(s=>s.id))
      const audit=approved(input.targets)
      if(specifiedStudio){
        for(const check of Object.values(audit.checks))check.scene={kind:'simpleByRequest',briefQuote:'全片用图1作背景',referenceId:'brief-ref-1',referenceQuote:'灰色无缝墙'}
      }else if(audited.length===1){
        audit.checks['story-2']={type:'missingScene',quote:opener,issue:'整片只有灰棚，未交代羽绒服与可辨空间的关系。',edit:{from:opener,to:updated}}
      }else{
        assert.equal(input.targets[0].script,updated)
        audit.checks['story-2']={type:'pass',scene:{kind:'space',spaceQuote:'虚拟晶格拱廊沿纵深逐层亮起',relationQuote:'羽绒服穿过相邻两圈拱门'}}
      }
      return completion(audit)
    })
    const {stories}=await generateStories({brief,briefReferences,apiKey:'test',platform:'抖音',duration:15,ratio:'9:16'})
    const all=['story-1','story-2','story-3']
    assert.deepEqual(audited,specifiedStudio?[all]:[all,['story-2']])
    assert.deepEqual(stories.map(s=>s.script),[entries[0].script,specifiedStudio?opener:updated,entries[2].script])
    assert.equal(stories[1].sceneEvidence.kind,specifiedStudio?'simpleByRequest':'space')
  })
}

test('scene evidence comes from the current shot or an explicitly requested whole-film setting',()=>{
  const cold='冷蓝色无缝棚景中，充电盒的绿色指示灯亮起，暖橙侧光扫过盒盖。'
  const generic={kind:'space',spaceQuote:'冷蓝色无缝棚景',relationQuote:'暖橙侧光扫过盒盖'}
  const allowed={kind:'simpleByRequest',briefQuote:'冷蓝色无缝棚景'}
  assert.throws(()=>checkSceneEvidence(generic,cold,'耳机 TVC'),/修改/)
  assert.throws(()=>checkSceneEvidence({...generic,spaceQuote:cold},cold,'耳机 TVC'),/修改/)
  assert.throws(()=>checkSceneEvidence({...generic,spaceQuote:'石砌的隧道'},cold,'耳机 TVC'),/修改/)
  const soundOnly=cold+'\n旁白：“你仿佛走进石砌的隧道。”'
  assert.throws(()=>checkSceneEvidence({...generic,spaceQuote:'石砌的隧道'},soundOnly,'耳机 TVC'),/修改/)
  assert.deepEqual(checkSceneEvidence(allowed,cold,'全片用冷蓝色无缝棚景。'),allowed)
  for(const brief of ['耳机 TVC，只要冷暖对比。','不要冷蓝色无缝棚景。','仅在首镜使用冷蓝色无缝棚景。']){
    assert.throws(()=>checkSceneEvidence(allowed,cold,brief),/修改/)
  }
  const reference={kind:'simpleByRequest',briefQuote:'图2参考背景',referenceId:'ref-2',referenceQuote:'纯白背景'}
  assert.throws(()=>checkSceneEvidence({kind:'simpleByRequest',briefQuote:'极简构图'},cold,'耳机 TVC，极简构图。'),/修改/)
  const dark={kind:'simpleByRequest',briefQuote:'全片只能在全黑影棚拍摄'}
  assert.deepEqual(checkSceneEvidence(dark,cold,dark.briefQuote),dark)
  for(const kind of ['product','style']){
    const photo={id:'ref-2',number:2,kind,name:'耳机照片',description:'纯白背景上的耳机。'}
    assert.throws(()=>checkSceneEvidence(reference,cold,'图2参考背景',[photo]),/修改/)
  }
})

test('simple backgrounds follow the scope of the user’s setting instruction',()=>{
  const script='耳机在白色棚景中。'
  for(const [brief,briefQuote] of [
    ['全片用纯白背景，片尾展示产品细节','全片用纯白背景，片尾展示产品细节'],
    ['不要旁白，开场可用特写，全片用纯白背景','纯白背景'],
    ['不要片尾字幕并全片用白棚拍摄，片尾可加音效','全片用白棚拍摄'],
    ['全片用白棚拍摄','全片用白棚拍摄'],
  ]){
    const scene={kind:'simpleByRequest',briefQuote}
    assert.deepEqual(checkSceneEvidence(scene,script,brief),scene)
  }
  for(const [brief,briefQuote] of [
    ['开场，使用白底','使用白底'],
    ['开场，使用白底，片尾展示产品细节','开场，使用白底'],
    ['不要使用纯白背景，片尾展示产品细节','纯白背景'],
    ['产品图是白底，片尾展示产品细节','白底'],
  ]){
    assert.throws(()=>checkSceneEvidence({kind:'simpleByRequest',briefQuote},script,brief),/修改/)
  }
})

for(const reply of ['exclusions','invented logo','malformed patch']){
  test('one 20-second TikTok lipstick submission with two photos: '+reply,async t=>{
    const input={...lipstickInput,brief:'tvc口红广告，强运镜',duration:20,briefReferences:[
      {...lipstickInput.briefReferences[0],number:1,name:'旋出式口红'},
      {...lipstickInput.briefReferences[1],number:2,name:'暖黄花卉静物底景'},
    ]}
    const option={angle:'用强运镜贴近膏体。',summary:'旋出式口红停在花影中。',script:'花木台的斑驳花影落在旋出式口红上，焦点沿斜切面掠过。旁白：“花影留住这一抹红。”\n\n膏体转入花影，管身无任何 Logo。旁白：“轻轻一转，暖色入画。”'}
    const choices=[
      {...option,title:'一抹红',script:'花木台的暖光照亮旋出式口红，指尖轻转，镜头贴着斜切面快推。旁白：“轻轻旋开。”\n切到纸上留下的色带。旁白：“一抹成色。”'},
      {...option,title:'花影'},
      {...option,title:'旋出',script:'拱窗把晨光投向镜前的旋出式口红。女儿把母亲以为丢失的口红放回去，母亲微笑，涂上一抹红推开房门。旁白：“把熟悉的红带上。”'},
    ]
    const problem=choices[1]
    if(reply!=='exclusions'){
      problem.angle+='片尾叠加北岸 Logo。'
      problem.script=reply==='invented logo'?option.script+'北岸 Logo 浮现。':'北岸 Logo 浮现。'
    }
    let writing=0,patches=0
    t.mock.method(globalThis,'fetch',async(url,init)=>{
      if(url.endsWith('/tools/search'))return Response.json({results:[]})
      const {messages}=JSON.parse(init.body),body=JSON.parse(messages[1].content)
      if(body.targets)return completion(approved(body.targets))
      if(!body.references)return completion({zh:'口红',en:'lipstick',brandMarkSource:''})
      if(messages.length===2){writing++;return completion({stories:choices})}
      patches++
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['stories',1,'script'])
      return completion(patches===1?{unrelated:true}:{replacement:option.script})
    })
    const {stories}=await readStoryProgress(await api(storiesRequest(input)),()=>{})
    assert.equal(writing,1);assert.equal(patches,reply==='malformed patch'?2:0)
    assert.deepEqual(stories.map(s=>s.title),choices.map(s=>s.title))
    assert.equal(stories[0].script,'镜头1：'+choices[0].script.replace('\n切到','\n\n镜头2：切到'))
    assert.equal(stories[2].script,'镜头1：'+choices[2].script)
    assert.equal(stories[1].angle,option.angle)
    assert.match(stories[1].script,/旋出式口红/)
    assert.equal(stories[1].script,'镜头1：'+option.script.replace('\n\n','\n\n镜头2：'))
    assert.doesNotMatch(JSON.stringify(stories),/北岸/)
  })
}

test('the lipstick brief streams real stages and can read an older draft with named beats when reference search stalls',async t=>{
  const option={category:highEndCategory,subtype:'功能与使用（HD-02）',hook:'视觉震撼',angle:'掠过花影',summary:'口红旋出。',beats:[
    {step:'提出视觉悬念',text:'花木台上的花影掠过口红，斜切面从金管中旋出。旁白：“花影里，一抹暖光。”'},{step:'触发功能',text:'一笔留下一道正红色。旁白：“一笔，正红。”'},{step:'结果显现',text:'管身停在暖色台面上。旁白：“留下这抹红。”'}
  ]}
  const timeout=AbortSignal.timeout.bind(AbortSignal)
  t.mock.method(AbortSignal,'timeout',ms=>timeout(ms===12000?1:ms))
  let searches=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search')){
      searches++
      if(searches===1)return new Promise((_resolve,reject)=>init.signal.addEventListener('abort',()=>reject(init.signal.reason),{once:true}))
      return Response.json({results:[]})
    }
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    if(input.targets)return completion(approved(input.targets))
    if(!input.references)return completion({zh:'口红',en:'lipstick',brandMarkSource:''})
    assert.deepEqual(input.references,[])
    return completion({stories:['转出第一抹红','花影','一笔'].map(title=>({...option,title}))})
  })
  const response=await api(storiesRequest()),progress=[]
  assert.match(response.headers.get('Content-Type'),/ndjson/)
  // Keep the event loop alive for the simulated provider that only settles on abort.
  const timer=setTimeout(()=>{},1000)
  try{
    const result=await readStoryProgress(response,m=>progress.push(m))
    assert.deepEqual(progress,['正在分析创意与参考图…','正在查找同类广告参考…','正在撰写 3 个故事方案…','正在复核并修正故事方案…'])
    assert.equal(searches,2)
    assert.equal(result.stories.length,3)
    assert.match(result.stories[1].script,/口红/)
  }finally{clearTimeout(timer)}
})

test('repeatedly invalid replies end the story stream instead of leaving the form waiting',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return completion({unexpected:true})})
  const states=[]
  await assert.rejects(readStoryProgress(await api(storiesRequest()),m=>states.push(m)),error=>
    error.status===502&&/同类广告检索词生成未完成.*未返回可用的商品识别信息或检索词/u.test(error.message))
  assert.equal(calls,4)
  assert.ok(states.includes('正在复核并修正故事方案…'))
  assert.doesNotMatch(states.join('\n'),/请填写|改为|替换为/u)
})

test('cancelling story progress aborts the active provider call without starting a replacement',async t=>{
  let upstream
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    upstream=init.signal
    return new Promise((_resolve,reject)=>upstream.addEventListener('abort',()=>reject(upstream.reason),{once:true}))
  })
  const reader=(await api(storiesRequest())).body.getReader()
  await reader.read()
  assert.equal(upstream.aborted,false)
  await reader.cancel()
  assert.equal(upstream.aborted,true)
})

test('the overall story deadline releases a stalled writing request and returns a readable timeout',async t=>{
  const timeout=AbortSignal.timeout.bind(AbortSignal)
  t.mock.method(AbortSignal,'timeout',ms=>timeout(ms===600000?10:ms))
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[{title:'口红广告',url:'https://www.bilibili.com/video/BV123'}]})
    if(!JSON.parse(JSON.parse(init.body).messages[1].content).references)return completion({zh:'口红',en:'lipstick'})
    return new Promise((_resolve,reject)=>init.signal.addEventListener('abort',()=>reject(init.signal.reason),{once:true}))
  })
  const timer=setTimeout(()=>{},1000)
  try{await assert.rejects(readStoryProgress(await api(storiesRequest()),()=>{}),err=>err.status===504&&/等待超时/.test(err.message))}
  finally{clearTimeout(timer)}
})

test('LV-08 keeps consecutive product details and restores the template order for keyed sections',()=>{
  const format={...toolStory,category:'品牌大片',subtype:'LV-08'}
  const sections={'商品细节':'拉链映着窗光。\n指尖扫过皮面。','生活方式定格':'她停在晨光里。','真人跟拍':'跟随她穿过街口。'}
  const expected=storyScript({...format,beats:sections})
  assert.ok(expected.startsWith('开场：跟随她穿过街口。'))
  assert.equal(storyScript({...format,beats:[
    {step:'真人跟拍',text:sections['真人跟拍']},{step:'商品细节',text:'拉链映着窗光。'},
    {step:'商品细节 ',text:'指尖扫过皮面。'},{step:'生活方式定格',text:sections['生活方式定格']}
  ]}),expected)
})

test('ordinary silent stories repair only the missing beat while spoken alternatives keep their original audio',async t=>{
  const item={category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',angle:'用侧光呈现杯身釉面。',summary:'瓷杯转进光里。'}
  const beats={'产品极近特写':'瓷杯搁在窗边。\n旁白：“晨光，落在杯沿。”',
    '感官卖点':'侧光照亮釉面。','正面定格':'杯口腾起蒸汽。\n旁白：“留一口暖意。”'}
  const amended=beats['感官卖点']+'\n旁白：“一层细釉，映出微光。”'
  const drafts=[{...item,title:'晨光',beats},{...item,title:'釉色',beats:{...beats,'感官卖点':amended}},
    {...item,title:'递杯',beats:{'产品极近特写':'父亲递出杯子。','感官卖点':'女儿说：“还是你泡的好喝。”','正面定格':'两只杯子轻轻相碰。'}}]
  let repairs=0
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.references)return completion({stories:drafts})
    if(!input.story)return completion({zh:'瓷杯',en:'cup'})
    repairs++
    assert.equal(input.story.title,'晨光')
    assert.deepEqual(JSON.parse(messages.at(-1).content).path,['sections','感官卖点'])
    assert.match(input.issue,/旁白/)
    if(repairs===1)return completion({replacement:beats['感官卖点']+'店员说：“釉面光亮。”'})
    assert.match(messages.at(-1).content,/撤销本次新增的人物对白/)
    return completion({replacement:amended})
  })
  const {stories}=await generateStories({apiKey:'test',brief:'为瓷杯拍一支产品短片',duration:15,ratio:'9:16',platform:'抖音',waitForWriterRepair:async()=>{}})
  assert.equal(repairs,2)
  assert.deepEqual(stories.map(story=>story.script),[storyScript(drafts[1]),storyScript(drafts[1]),storyScript(drafts[2])])
})

test('a missing LV-08 stage is repaired for just that story without losing the other two choices',async t=>{
  const broken={...toolStory,title:'街巷晨光',summary:'女子走过街口。',category:'品牌大片',subtype:'LV-08',beats:[{step:'开场',text:'女子穿上皮衣。'}]}
  const sections={'真人跟拍':'跟随她穿过街口。她说：“就从这里开始。”','商品细节':'拉链映着窗光。','生活方式定格':'她停在晨光里。'}
  let calls=0
  const completion=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    calls++
    if(calls===1)return completion({zh:'时尚 皮衣',en:'leather jacket'})
    if(calls===2)return Response.json({results:[{url:'https://www.bilibili.com/video/BV123',title:'街头皮衣'}]})
    if(calls===3)return completion({stories:[toolStory,broken,{...toolStory,title:'另一张海报'}]})
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    assert.deepEqual(input.story,broken)
    assert.deepEqual(input.steps,Object.keys(sections))
    return completion({sections})
  })
  const {stories}=await generateStories({apiKey:'test',brief:'皮衣广告',platform:'抖音',ratio:'9:16',duration:20})
  assert.equal(calls,4)
  assert.deepEqual(stories.map(s=>s.script),[storyScript(toolStory),storyScript({...broken,beats:sections}),storyScript(toolStory)])
})

test('story generation researches once, sends the catalogue, and repairs invalid selections before returning three editable scripts', async t => {
  const project = {brief:'为一款海报设计工具创作广告', platform:'抖音', ratio:'9:16', duration:15, apiKey:'test-only'}
  const calls = []
  const completion = value => Response.json({choices:[{finish_reason:'stop', message:{content:JSON.stringify(value)}}]})
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const body = JSON.parse(init.body)
    calls.push(new URL(url).pathname)
    if (body.messages) assert.equal(body.messages[0].content.split('\n')[0],expectedStoryRole)
    if (calls.length === 1) return completion({zh:'设计工具 海报', en:'poster design software'})
    if (calls.length === 2) return Response.json({results:[{url:'https://www.bilibili.com/video/BV123',title:'海报工具广告'}]})
    const [system, user] = body.messages
    const input = JSON.parse(user.content)
    assert.equal(input.references[0].title, '海报工具广告')
    assert.deepEqual([input.brief,input.platform,input.ratio,input.duration], [project.brief,project.platform,project.ratio,project.duration])
    for (const name of ['剧情广告','品牌大片','信息差','机遇焦虑','视觉震撼','痛点共鸣']) assert.ok(system.content.includes(name), name)
    assert.doesNotMatch(system.content,/达人带货|亲身经验|保姆级教程|HD-01/)
    const codes = system.content.match(/(?:LD|LV|XQ)-\d{2}/g)
    assert.equal(new Set(codes).size, 8)
    assert.equal(codes.filter(code => code === 'XQ-02').length, 2)
    const stories = [toolStory, {...toolStory,title:'墙上的留白',category:'品牌大片'}, {...toolStory,title:'工位旁的演示',hook:'视觉震撼'}]
    if (calls.length === 3) return completion({stories:[{...toolStory,hook:'信息差+视觉震撼'},...stories.slice(1)]})
    assert.match(system.content, /上次输出未通过结构校验.*hook/)
    return completion({stories})
  })
  const {stories} = await generateStories(project)
  assert.deepEqual(calls, ['/chat/completions','/v1/tools/search','/chat/completions','/chat/completions'])
  assert.deepEqual(stories.map(s=>s.id), ['story-1','story-2','story-3'])
  assert.deepEqual(Object.keys(stories[0]).sort(), ['angle','category','id','script','subtype','summary','title'])
  assert.deepEqual(stories[0].script.split('\n\n').map(line=>line.slice(line.indexOf('：')+1)), toolStory.beats.map(b=>b.text))
  assert.equal(stories[2].script.split('\n\n').length, 4)
})

test('a text-only brief checks the promoted product against each script and repairs only an omission',async t=>{
  const brief='给她穿上一条红裙，拍一条展示它的广告，手表仅作搭配。'
  const dress=(title,opening)=>({title,angle:'展示裙摆材质。',summary:'红裙在窗前轻晃。',category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',
    beats:{'产品极近特写':opening+'\n旁白：“让光靠近一点。”','感官卖点':'侧光勾出垂坠的弧度。旁白：“每一道弧线，自然垂落。”','正面定格':'窗上倒影与裙摆同框。旁白：“留住这一刻。”'}})
  const wrong={...dress('红裙',''),beats:{'产品极近特写':'镜头贴近腕表的表冠。旁白：“靠近时间。”','感官卖点':'秒针滑过刻度。旁白：“一秒又一秒。”','正面定格':'表盘在暗部定格。旁白：“此刻停留。”'}}
  const drafts=[dress('窗光','红裙的褶皱照亮。'),wrong,dress('落点','红裙滑入窗棂的阴影。')]
  const corrected=dress('红裙','模特转身，绯色裙摆展开。')
  const reviewed=[]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(new URL(url).pathname==='/v1/tools/search')return Response.json({results:[{url:'https://www.bilibili.com/video/BV123',title:'服装广告'}]})
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    if(input.targets){
      reviewed.push(input.targets.map(s=>s.id))
      assert.deepEqual(input.featuredSources,['红裙'])
      const result=approved(input.targets)
      if(reviewed.length===1){
        result.checks['story-2']={type:'productMismatch',quote:'镜头贴近腕表的表冠',issue:'只拍了腕表，标题里的红裙没有出镜。',correction:corrected}
      }
      return completion(result)
    }
    if(!input.references){
      assert.match(system.content,/featuredSources/)
      return completion({zh:'连衣裙',en:'dress',featuredSources:['红裙','红裙','银项链']})
    }
    assert.deepEqual(input.featuredThemes,['红裙'])
    return completion({stories:drafts})
  })
  const result=await generateStories({apiKey:'test',brief,platform:'抖音',ratio:'9:16',duration:15})
  assert.deepEqual(result.featuredSources,['红裙'])
  assert.deepEqual(reviewed,[['story-2'],['story-2']])
  assert.match(result.stories[1].script,/绯色裙摆/)
  assert.doesNotMatch(result.stories[1].script,/腕表/)
})

for (const scenario of [
  {brief:'为海报工具拍一支品牌大片', extracted:'参考品牌', allowed:false},
  {brief:'参考北岸的色调，片尾不要出现 Logo', extracted:'', allowed:false},
  {brief:'海报工具广告，片尾出现北岸 Logo', extracted:'片尾出现北岸 Logo', allowed:true},
]) {
  test('story branding follows the creative brief: '+scenario.brief, async t=>{
    const completion=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
    const logoBeat={...toolStory.beats.at(-1),text:'片尾定格，北岸 ＬＯＧＯ 浮现。'}
    const stories=[toolStory,{...toolStory,title:'第二张海报',beats:[...toolStory.beats.slice(0,-1),logoBeat]},{...toolStory,title:'第三张海报'}]
    let completions=0
    t.mock.method(globalThis,'fetch',async(url,init)=>{
      if(new URL(url).pathname==='/v1/tools/search')return Response.json({results:[{url:'https://www.bilibili.com/video/BV123',title:'参考品牌的 Logo 广告'}]})
      completions++
      const [system,user]=JSON.parse(init.body).messages
      const input=JSON.parse(user.content)
      if(completions===1){
        assert.match(system.content,/要求不露标/)
        return completion({zh:'海报工具',en:'poster tool',brandMarkSource:scenario.extracted})
      }
      assert.match(system.content,/品牌标识的唯一依据是用户创意描述/)
      assert.equal(input.brandMarkSource,scenario.allowed?scenario.extracted:'')
      if(completions===2)return completion({stories})
      assert.equal(input.story.title,'第二张海报')
      assert.match(input.issue,/移除露标内容/)
      return completion({sections:Object.fromEntries(toolStory.beats.map(b=>[b.step,b.text]))})
    })
    const result=await generateStories({apiKey:'test',brief:scenario.brief,platform:'抖音',ratio:'9:16',duration:15})
    assert.equal(result.brandMarkSource,scenario.allowed?scenario.extracted:'')
    assert.equal(completions,scenario.allowed?2:3)
    assert.equal(result.stories[1].script.includes(logoBeat.text),scenario.allowed)
    assert.equal(result.stories[0].script,storyScript(toolStory))
  })
}
