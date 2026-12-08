import assert from 'node:assert/strict'
import test from 'node:test'
import {narrationStyleLimit} from '../public/narration-delivery.mjs'
import {narrationDirection,narrationInput,shotSpeechLines} from '../public/soundtrack.mjs'
import {generateNarration} from '../services/writer.mjs'

const sample={line:'听，风轻轻经过，我们一起听见清晨的声音。',style:'音色温润，轻起音，末字收稳。'}

function mockWriter(t,responses){
  const requests=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const reply=responses[requests.length]
    requests.push(JSON.parse(init.body).messages)
    assert.ok(reply,'unexpected extra writing or review request')
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(reply)}}]})
  })
  return requests
}

test('voice audition accepts a 20-character sample and delivery notes in one call while preserving shot copy',async t=>{
  const project={duration:10,brief:'真无线耳机广告',assets:[],selected:'story',stories:[{id:'story',title:'归途'}],
    shots:[{id:'s1',title:'入耳',duration:5,voiceover:'旁白：忙碌一天，让心静下来。'},
      {id:'s2',title:'回家',duration:5,voiceover:'旁白：这一刻，只听自己的。'}]}
  const requests=mockWriter(t,[sample])
  const draft=await generateNarration({...narrationInput(project),referenceOnly:true,apiKey:'test'})
  assert.equal(draft.line.length,20)
  assert.deepEqual(draft,sample)
  assert.equal(requests.length,1)
  project.soundEdits={narration:{...draft,referenceOnly:true}}
  assert.deepEqual(project.shots.flatMap(shot=>shotSpeechLines(project,shot)),[
    {kind:'narration',line:'忙碌一天，让心静下来。'},{kind:'narration',line:'这一刻，只听自己的。'}])
})

test('a TVC audition rewrite uses the selected concept, score and narrator cues and recovers a stock delivery in one call',async t=>{
  const project={duration:12,brief:'运动跑鞋广告，突出冲刺瞬间。',assets:[],selected:'race',
    stories:[{id:'race',title:'出发',summary:'赛前静候，发令后一脚蹬地。',angle:'用短暂的安静托住爆发。'}],
    shots:[{duration:4,voiceover:'教练：就位。'},{duration:4,voiceover:'旁白：只等这一瞬。',
      review:{prompt:'旁白：这是已被替换的旧词。'},promptDraft:{text:'旁白：只等这一瞬。'}},{duration:4,voiceover:'旁白：向前，再一步。'}],
    soundEdits:{music:{style:'鼓点骤停，留半拍后进入冲刺。'}}}
  const oldStyle='声音放近，像只说给一个人听，前半句轻带，后半句稍稍落稳'
  const previousDraft={line:'准备好了吗？',style:oldStyle}
  const requests=mockWriter(t,[{line:'就是现在，向前。',style:oldStyle}])
  const draft=await generateNarration({...narrationInput(project),direction:narrationDirection(project),
    referenceOnly:true,apiKey:'test',previousDraft})
  const [system,user]=requests[0]
  const context=JSON.parse(user.content)
  assert.equal(context.angle,project.stories[0].angle)
  assert.equal(context.summary,project.stories[0].summary)
  assert.equal(context.music,project.soundEdits.music.style)
  assert.deepEqual(context.narratorLines,['只等这一瞬。','向前，再一步。'])
  assert.deepEqual(context.previousDraft,previousDraft)
  assert.match(system.content,/TVC 配音演员/u)
  assert.match(system.content,/棚录指令/u)
  assert.match(system.content,/语义重音、停连和收音/u)
  assert.match(system.content,/一句试音只给一个表演重点/u)
  assert.equal(draft.line,'就是现在，向前。')
  assert.notEqual(draft.style,oldStyle)
  assert.ok(draft.style.trim()&&draft.style.length<=narrationStyleLimit)
  assert.equal(requests.length,1)
})

test('audition casting uses the promoted product, audience and brief, with room for a professional delivery note',async t=>{
  const brief='为新手父母制作一支广告。希望用温和的男声。'
  const product={kind:'product',name:'安抚抱枕',description:'柔软触感与弧形承托。'}
  const sample={line:'小憩时分，柔软相伴。',style:'温和男声，音色柔润，像给初为父母的听者一份安心。语速从容、音量适中，在停顿间留一口气，末词轻落。'}
  const requests=mockWriter(t,[sample])
  const result=await generateNarration({apiKey:'test',referenceOnly:true,brief,duration:5,
    briefReferences:[{...product,url:'unused-product-photo'},{kind:'scene',name:'电子屏',description:'只供背景参考'}],
    story:{title:'安稳一刻',summary:'午后片刻的小憩。'},shots:[{duration:5,voiceover:'旁白：柔软相伴。'}]})
  assert.deepEqual(result,sample)
  const [system,user]=requests[0]
  const context=JSON.parse(user.content)
  assert.equal(context.brief,brief)
  assert.deepEqual(context.productNames,[product.name])
  assert.deepEqual(context.productDetails,[{name:product.name,description:product.description}])
  assert.doesNotMatch(user.content,/unused-product-photo|电子屏/u)
  assert.match(system.content,/先遵循 brief 明确指定的声音/u)
  assert.match(system.content,/主推商品及卖点、目标受众/u)
  assert.match(system.content,/100 字/u)
  assert.equal(requests.length,1)
})

test('full-film review can directly apply a product-specific casting note longer than 32 characters',async t=>{
  const line='稳稳承托，轻松转身。'
  const oldStyle='偏高的声区，尾句短收。'
  const style='中低声区的女声，音色澄净结实，音量适中。前半句舒展，后半句加快半拍，重音落得干净，让听者感到平稳而有力。'
  const pass={brand:'',evidence:'',mentions:[],visualLines:[],copyVerdict:'pass',revision:''}
  const requests=mockWriter(t,[{line,style:oldStyle},{...pass,copyVerdict:'revise',revision:'按简报的中低声区修正读法。',
    edit:{field:'style',from:oldStyle,to:style}},pass])
  const product={name:'办公转椅',description:'稳固承托与平稳转动。'}
  const result=await generateNarration({apiKey:'test',brief:'为久坐的用户制作广告，指定中低声区。',product,duration:8,
    shots:[{title:'旋转',duration:8,voiceover:'旁白：'+line}],waitForWriterRepair:async()=>{}})
  assert.deepEqual(result,{line,style})
  for(const [system,user] of requests){
    assert.match(system.content,/专业 TVC 配音演员/u)
    assert.match(system.content,/100 字/u)
    assert.deepEqual(JSON.parse(user.content).productDetails,[product])
  }
  assert.equal(requests.length,3)
})

test('full-film copy uses recording direction and keeps a specifically requested delivery through review',async t=>{
  const line='戴上耳机，听见细节。',style='低声耳语，气息连贯'
  const requests=mockWriter(t,[
    {line,style:'吐字清晰，节奏自然，尾句放慢'},
    {brand:'',evidence:'',mentions:[],visualLines:[],copyVerdict:'pass',revision:''},
  ])
  const result=await generateNarration({apiKey:'test',brief:'耳机广告。旁白读法：'+style+'。',duration:8,
    shots:[{title:'佩戴',duration:8,voiceover:'旁白：'+line}]})
  assert.deepEqual(result,{line,style})
  assert.match(requests[0][0].content,/棚录指令/u)
  assert.equal(JSON.parse(requests[1][1].content).style,style)
  assert.equal(requests.length,2)
})

for(const [name,invalid,issue] of [
  ['overlong audition text',{...sample,line:'听，风自远处吹来，我们一起感受清晨的声音。'},/20 字以内/u],
  ['delivery notes that repeat the spoken line',{...sample,style:'轻声念「风轻轻经过」。'},/朗读风格只写读法/u],
]){
  test('voice audition automatically corrects '+name,async t=>{
    const requests=mockWriter(t,[invalid,sample])
    const result=await generateNarration({apiKey:'test',referenceOnly:true,brief:'耳机广告',duration:5,
      shots:[{title:'开场',speech:['旁白：听见世界。']}]})
    assert.deepEqual(result,sample)
    assert.equal(requests.length,2)
    assert.deepEqual(JSON.parse(requests[1].find(message=>message.role==='assistant').content),invalid)
    assert.match(JSON.parse(requests[1].at(-1).content).issue,issue)
  })
}
