import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../services/api.mjs'
import {polishAttemptMs} from '../services/polish.mjs'

const completion=value=>Response.json({choices:[{finish_reason:'stop',message:{content:typeof value==='string'?value:JSON.stringify(value)}}]})
const run=(action,input,signal)=>api(new Request('https://studio.test/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},signal,
  body:JSON.stringify({action,credentials:{apiKey:'test'},input})}))
const request=init=>{
  const body=JSON.parse(init.body)
  return {body,system:body.messages[0].content,user:JSON.parse(body.messages[1].content)}
}

const story={title:'清晨一杯',angle:'慢生活',summary:'她在窗边泡茶，热气升起。',
  script:'镜头1：（0–3秒）\n画面：晨光照进窗台。\n旁白：“新的一天。”\n镜头2：（3–6秒）\n画面：她端起茶杯。\n音效：杯碟轻碰。'}
const context={brief:'一款白茶的抖音广告，突出清晨的松弛感。',platform:'抖音',duration:15}

test('story polish sends only the story text and minimum context, and returns the checked rewrite',async t=>{
  const polished={...story,title:'窗边的第一杯茶',script:story.script.replace('晨光照进窗台。','清晨的光斜斜铺上窗台。')}
  const fetch=t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,'https://api.deepseek.com/chat/completions')
    const {body,system,user}=request(init)
    assert.ok(body.max_tokens<=1500)
    assert.deepEqual(body.response_format,{type:'json_object'})
    assert.equal(body.messages.length,2)
    // 只有这一张故事卡 + 创意、渠道、时长；项目里其他内容不发
    assert.deepEqual(user,{instruction:'更有悬念',...context,story})
    assert.match(system,/2 个镜头/u)
    assert.match(system,/instruction 是用户这次的修改要求/u)
    return completion(polished)
  })
  const response=await run('polishStory',{...context,instruction:' 更有悬念 ',story:{...story,id:'story-1',premiumTreatment:'inUse'},
    shots:[{id:'s1',visual:'不该发出去'}],assets:[{name:'不该发出去'}],soundEdits:{narration:{line:'不该发出去'}}})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{story:polished})
  assert.equal(fetch.mock.callCount(),1)
})

test('a story rewrite that drops a shot or a time mark is retried once, then rejected without changing anything',async t=>{
  const merged={...story,script:'镜头1：（0–6秒）\n画面：晨光照进窗台，她端起茶杯。\n旁白：“新的一天。”'}
  const systems=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    systems.push(request(init).system)
    return completion(merged)
  })
  const response=await run('polishStory',{...context,story})
  assert.equal(response.status,422)
  const body=await response.json()
  assert.deepEqual(Object.keys(body),['error'])
  assert.match(body.error,/原文没有改动/u)
  assert.equal(systems.length,2)
  assert.doesNotMatch(systems[0],/没有通过检查/u)
  assert.match(systems[1],/上一次的结果没有通过检查：脚本应保持 2 个镜头/u)
})

test('shot polish keeps the duration, sends only the card text and makes the voice-over fit the shot seconds',async t=>{
  const shot={title:'茶汤入杯',visual:'茶汤从壶嘴落入白瓷杯。',framing:'特写',lighting:'清晨侧光',voiceover:'旁白：一杯好茶。',sound:'水声',camera:'缓慢推近'}
  const tooLong={...shot,voiceover:'旁白：'+'这是一杯从高山云雾里采来的白茶，'.repeat(3)}
  const good={...shot,visual:'澄亮的茶汤从壶嘴落进白瓷杯，水面泛起细纹。',voiceover:'旁白：一杯好茶，慢慢来。'}
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {body,system,user}=request(init)
    calls.push(system)
    assert.ok(body.max_tokens<=1500)
    assert.deepEqual(user,{...context,shot:{...shot,duration:5}})
    assert.match(system,/本镜 5 秒内念完/u)
    return completion(calls.length===1?tooLong:{...good,duration:9})
  })
  const response=await run('polishShot',{...context,shot:{...shot,id:'shot-1',duration:5,beats:[{text:'不该发出去'}],review:{prompt:'不该发出去'}}})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{shot:good})
  assert.equal(calls.length,2)
  assert.match(calls[1],/对白旁白念完约需 .* 秒，超过本镜可用的 4\.7 秒/u)
})

test('a multi-cut card leaves picture, framing and camera to the per-cut editor',async t=>{
  const shot={title:'两次硬切',lighting:'暖光',voiceover:'无对白',sound:'风声'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {user}=request(init)
    assert.deepEqual(user,{...context,shot:{...shot,duration:8}})
    return completion({...shot,sound:'轻柔的风声掠过'})
  })
  const response=await run('polishShot',{...context,multiCut:true,shot:{...shot,visual:'镜头一；镜头二',framing:'近景；特写',camera:'固定；横移',duration:8}})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{shot:{...shot,sound:'轻柔的风声掠过'}})
})

test('narration polish keeps the 20-character sample and a reading style that does not quote the line',async t=>{
  const track={kind:'narration',name:'旁白音色',line:'一杯好茶，慢慢来。',style:'温和、放松，语速偏慢'}
  const replies=[{line:'一杯好茶，慢慢来。',style:'读“一杯好茶”时放慢'},{line:'一杯好茶，慢慢品。',style:'温润低沉，语速舒缓，尾音轻收'}]
  const seen=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {body,user}=request(init)
    assert.ok(body.max_tokens<=1500)
    assert.deepEqual(user,{...context,track})
    seen.push(replies[seen.length])
    return completion(seen.at(-1))
  })
  const response=await run('polishSound',{...context,track:{...track,key:'narration',referenceOnly:true}})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{track:replies[1]})
  assert.equal(seen.length,2)
})

test('a failed or stalled writer returns a clear Chinese error and no replacement text',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json({error:{message:'busy'}},{status:503}))
  let response=await run('polishStory',{...context,story})
  assert.equal(response.status,503)
  let body=await response.json()
  assert.deepEqual(Object.keys(body),['error'])
  assert.match(body.error,/DeepSeek 服务暂时不可用/u)
  assert.equal(fetch.mock.callCount(),1)

  fetch.mock.mockImplementation(async()=>Response.json({choices:[{finish_reason:'length',message:{content:'{"title":"'}}]}))
  response=await run('polishStory',{...context,story})
  assert.equal(response.status,502)
  assert.match((await response.json()).error,/太长.*原文没有改动/u)

  const nativeTimeout=AbortSignal.timeout.bind(AbortSignal)
  t.mock.method(AbortSignal,'timeout',ms=>nativeTimeout(ms===polishAttemptMs?5:ms))
  fetch.mock.mockImplementation((_url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true})))
  const before=fetch.mock.callCount()
  const timer=setTimeout(()=>{},1000)
  try{
    response=await run('polishShot',{...context,shot:{title:'茶',visual:'茶汤',framing:'特写',lighting:'侧光',voiceover:'无对白',sound:'水声',camera:'推近',duration:5}})
    assert.equal(response.status,504)
    body=await response.json()
    assert.deepEqual(Object.keys(body),['error'])
    assert.match(body.error,/超过 1 分钟没有完成.*原文没有改动/u)
    assert.equal(fetch.mock.callCount()-before,1)
  }finally{clearTimeout(timer)}
})

test('oversized text, long instructions or missing modules are rejected before contacting the writer',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',()=>assert.fail('unexpected provider request'))
  const cases=[
    ['polishStory',{...context,story:{...story,script:'镜头1：'+'画面'.repeat(1000)}}],
    ['polishStory',{...context,instruction:'改'.repeat(201),story}],
    ['polishStory',{...context,story:{...story,script:''}}],
    ['polishShot',{...context,shot:{title:'茶',duration:0}}],
    ['polishSound',{...context,track:{kind:'other',style:'x'}}],
    ['polishSound',{...context,track:{kind:'music',style:42}}],
  ]
  for(const [action,input] of cases){
    const response=await run(action,input)
    assert.equal(response.status,400,action+' '+JSON.stringify(input).slice(0,60))
    assert.match((await response.json()).error,/\p{Script=Han}/u)
  }
  assert.equal(fetch.mock.callCount(),0)
})

test('创意描述润色：带上参考图的图号、名称和描述（不带图片），不重复发创意原文；引用没上传的图号会重试后拒绝',async t=>{
  const brief='商业物业火热招商！区位优越，客流稳定，不要杂乱元素。'
  const references=[{number:1,name:'曲线塔楼商业广场',description:'弧形双塔与底层商业裙房围合出步行广场。'},{number:2,name:'临窗开放式办公区',description:'大面玻璃窗，白色长桌成排。'}]
  const polished='商业物业火热招商！以图1的弧形双塔和步行广场作为开场外景，图2的临窗办公区展示配套，区位优越、客流稳定，画面干净不杂乱。'
  let calls=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {system,user}=request(init)
    calls++
    assert.deepEqual(user,{platform:'抖音',duration:15,creative:{brief},references})
    assert.match(system,/用「图N」点名/u)
    assert.match(system,/保留用户原文的全部要求/u)
    assert.doesNotMatch(JSON.stringify(user),/data:image/)
    return completion({brief:calls===1?polished.replace('图2','图5'):polished})
  })
  const response=await run('polishBrief',{brief,platform:'抖音',duration:15,creative:{brief},references:[...references,{number:3}]})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{creative:{brief:polished}})
  assert.equal(calls,2,'第一次引用了没上传的图5，重试一次')
})

test('创意描述润色：没写创意时按参考图写一段；两样都没有时直接提示，不调用模型',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {system,user}=request(init)
    assert.match(system,/根据参考图写一段可直接使用的创意描述/u)
    assert.deepEqual(user.creative,{brief:''})
    return completion({brief:'以图1的弧形塔楼为主角，拍一支写字楼招商广告。'})
  })
  const ok=await run('polishBrief',{creative:{brief:''},references:[{number:1,name:'弧形塔楼',description:'三栋流线型塔楼。'}]})
  assert.equal(ok.status,200)
  const empty=await run('polishBrief',{creative:{brief:'  '},references:[]})
  assert.equal(empty.status,400)
  assert.match((await empty.json()).error,/先写几句创意描述/)
  assert.equal(fetch.mock.callCount(),1)
})

test('音色文案润色要求押韵（两个短分句、句尾同韵），仍限 20 字',async t=>{
  const rhymed={line:'旺铺亮新颜，好运到门前',style:'中性声线，语速适中，句尾收稳'}
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {system}=request(init)
    assert.match(system,/line 尽量押韵/u)
    assert.match(system,/line 不超过 20 字/u)
    return completion(rhymed)
  })
  for(const kind of ['narration','voice']){
    const response=await run('polishSound',{...context,track:{kind,line:'旺铺，已经亮在这里。',style:kind==='narration'?'中性声线，语速适中':'沉稳的中年男声'}})
    assert.equal(response.status,200,kind)
  }
})

const longScript=Array.from({length:12},(_,i)=>'镜头'+(i+1)+'：（'+(i*5)+'–'+(i*5+5)+'秒）\n画面：弧形塔楼商业广场的第'+(i+1)+'个场景，'+'玻璃幕墙映着城市的光，人流在廊下穿行，'.repeat(6)+'\n旁白：“好铺位，就在这里。”').join('\n')
const longStory={title:'弧形塔楼招商',angle:'地标感',summary:'从清晨到夜晚，展示商业广场的人气与空间。',script:longScript}

test('a story over the single-call limit is polished in shot-aligned parts and joined back in order',async t=>{
  assert.ok([...Object.values(longStory).join('')].length>1600)
  const seen=[]
  const fetch=t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {user,system}=request(init)
    if(user.part){
      seen.push(user.part.script)
      assert.match(system,/第 \d+ \/ \d+ 段/u)
      assert.deepEqual(Object.keys(user.story),['title','angle'])
      return completion({script:user.part.script.replaceAll('人流在廊下穿行','人潮在廊下流动')})
    }
    assert.deepEqual(Object.keys(user.story),['title','angle','summary'])
    return completion({...user.story,title:'弧形塔楼 · 旺铺招商'})
  })
  const response=await run('polishStory',{...context,story:longStory})
  assert.equal(response.status,200)
  const {story:out}=await response.json()
  assert.equal(out.title,'弧形塔楼 · 旺铺招商')
  assert.equal(out.summary,longStory.summary)
  assert.equal(out.script,longScript.replaceAll('人流在廊下穿行','人潮在廊下流动'),'各段按原顺序拼回，换行不变')
  assert.ok(seen.length>=2,'脚本分成了几段')
  assert.ok(seen.every(part=>/^镜头\d+：/u.test(part)),'只在镜头开头处断开')
  assert.ok(seen.every(part=>[...part].length<=1100))
  assert.equal(fetch.mock.callCount(),seen.length+1)
})

test('if any part of a long story fails its check, nothing is changed',async t=>{
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {user}=request(init)
    if(user.part){
      // 每次都把这一段的第一个镜头弄丢：两次都没通过检查
      return completion({script:user.part.script.replace(/^镜头\d+：[^]*?(?=镜头\d+：)/u,'')})
    }
    return completion(user.story)
  })
  const response=await run('polishStory',{...context,story:longStory})
  assert.equal(response.status,422)
  const body=await response.json()
  assert.match(body.error,/脚本第 \d+ 段.*没有通过检查|没有通过检查.*脚本第 \d+ 段/u)
  assert.match(body.error,/原文没有改动/u)
})
