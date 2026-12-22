import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShotDirections,generateShots} from '../services/writer.mjs'
import {lockedStoryCues} from '../services/story-formats.mjs'
import {highEndCategory} from '../public/creative-category.mjs'
import {lockNarration} from '../public/premium-audio.mjs'
import {storyNarrationLines,storyNarrationSeconds} from '../public/narration-delivery.mjs'
import {needsNarrationReview,updateStoryboardShot,shotDirection} from '../public/shot-direction.mjs'
import {captionVoiceover} from '../public/shot-caption.mjs'

const lines=['泰途AI，能上班的企业级AI智能办公平台。','像组建团队一样，组建一支企业级AI员工团队。','仅需一句话下达任务指令，即可拿到最终结果。',
  '日常办公、企业级工作流、企业业务智能体。','请看经典案例：广告视频创作工作台，从设定到创意，一套流程直接搞定','珠宝设计工作台，灵感随手就能落地']
const script=lines.map((line,i)=>'镜头'+(i+1)+'：界面'+(i+1)+'的面板亮起。\n旁白：“'+line+'”\n音效：轻响').join('\n\n')
const cut=(id,duration)=>({duration,storyShotIds:[id],scene:'办公室',framing:'近景',visual:'界面'+id+'的面板亮起。',camera:'固定'})
const plan=[[cut(1,5)],[cut(2,6)],[cut(3,3),cut(4,4)],[cut(5,4),cut(6,3)]]
  .map((cuts,i)=>({event:'界面依次亮起',duration:cuts.reduce((n,c)=>n+c.duration,0),move:['固定','推近','横移','拉远'][i],detail:'',cuts}))
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
const invented='旁白：一句话交办，一份结果交付。'
function card(timing,extra){
  const camera=timing.edit?.move||'固定'
  return {id:timing.id,title:'界面',visual:timing.cuts[0].visual,framing:'近景',lighting:'冷白侧光。',camera,voiceover:invented,sound:'轻响',
    stillPrompt:'商业静物摄影。近景中界面面板轮廓清楚，背景虚化。',
    direction:{impact:'面板亮边先入画。',performance:'面板稳定。',contrast:'侧面保留暗部。',composition:'面板位于左侧三分线。',cut:camera,detail:'边缘清楚。',flow:'空气静止。'},
    beats:timing.cuts.map(({visual})=>({visual,camera:timing.cuts.length>1?'固定':camera,blocking:'面板位于画面中央。',avoid:'避免变形。',constraint:'保持位置。',sound:'轻响',intent:'展示界面。'})),...extra}
}
async function generate(t,story,{draft={},reviewed='旁白：交给团队。',checkpoint,brief='企业办公平台 TVC'}={}){
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    calls.push({rules:messages[0].content,input})
    if(input.shotCountRange)return reply({productShowcase:false,plan})
    if(input.narrationEdits)return reply({shots:input.narrationEdits.map(({id})=>({id,voiceover:'旁白：灵感落地。'}))})
    if(!input.shots)return reply({shots:input.schedule.map(slot=>card(slot,draft))})
    // 复核员也想改旁白
    return reply({shots:input.shots.map(s=>({id:s.id,verdict:'revise',issue:'旁白偏长。',fields:[{path:['voiceover'],value:reviewed},{path:['lighting'],value:'冷白顶光均匀铺底。'}]}))})
  })
  let saved
  const {shots}=await generateShots({brief,platform:'抖音',ratio:'9:16',duration:25,brandMarkSource:'',apiKey:'test',story,
    resumeStoryboard:true,storyboardCheckpoint:checkpoint,async onStoryboardCheckpoint(value){saved=structuredClone(value)}})
  return {shots,calls,saved}
}
const spoken=[lines[0],lines[1],lines[2]+lines[3],lines[4].replace('：','，')+'。'+lines[5]]

test('step-one narration reaches every card word for word, whatever the writer and director return',async t=>{
  const story={category:highEndCategory,premiumTreatment:'narrative',title:'点亮团队',script}
  const {shots,calls}=await generate(t,story)
  assert.deepEqual(shots.map(s=>s.voiceover),spoken.map(line=>'旁白：'+line))
  assert.ok(shots.every(s=>s.keepNarration&&s.lighting==='冷白顶光均匀铺底。'))
  assert.ok(shots.every(s=>!needsNarrationReview(s)))
  assert.ok(!calls.some(c=>c.input.narrationEdits),'no rewrite for time')
  assert.deepEqual(calls[0].input.narrationSeconds.map(n=>n.id),[1,2,3,4,5,6])
  assert.ok(calls[0].input.narrationSeconds.every(n=>n.seconds>0))
  assert.ok(calls.slice(1).every(c=>/原样照抄 lockedNarration/.test(c.rules)))
})

test('an ordinary story keeps character dialogue next to the locked narration and adds none to quiet cards',async t=>{
  const quiet=script.replace('旁白：“'+lines[0]+'”\n','')
  const {shots}=await generate(t,{title:'点亮团队',script:quiet},{draft:{voiceover:'林莎：开始吧。\n'+invented},reviewed:'林莎：开始吧。\n旁白：交给团队。',brief:'办公平台短片'})
  assert.equal(shots[0].voiceover,'林莎：开始吧。')
  assert.equal(shots[1].voiceover,'林莎：开始吧。\n旁白：'+lines[1])
})

test('a script without narration, or a brief that forbids it, still follows the brief',async t=>{
  const bare=script.replace(/旁白：.*\n/gu,''),story={category:highEndCategory,premiumTreatment:'narrative',title:'点亮团队'}
  const written=await generate(t,{...story,script:bare})
  assert.ok(written.shots.some(s=>s.voiceover.startsWith('旁白：')))
  assert.ok(written.shots.every(s=>!s.keepNarration))
  assert.equal(written.calls[0].input.narrationSeconds,undefined)
  const silent=await generate(t,{...story,script},{brief:'企业办公平台 TVC，全片无旁白',reviewed:'无旁白'})
  assert.ok(silent.shots.every(s=>s.voiceover==='无旁白'))
})

test('an unfinished job planned by an older version resumes with the step-one narration',async t=>{
  const story={category:highEndCategory,premiumTreatment:'narrative',title:'点亮团队',script}
  const {saved}=await generate(t,story)
  const old={plan:saved.plan.map(({lockedNarration,...slot})=>({...slot,writeNarration:1,voiceover:invented})),
    shots:saved.shots.slice(0,2).map(({keepNarration,...shot})=>({...shot,voiceover:invented}))}
  const {shots}=await generate(t,story,{checkpoint:old})
  assert.deepEqual(shots.map(s=>s.voiceover),spoken.map(line=>'旁白：'+line))
})

test('English sentences sharing a card keep their spacing',async t=>{
  const english=script.replace(lines[2],'Give one order. Get the result.').replace(lines[3],'Every day')
  const {shots}=await generate(t,{category:highEndCategory,premiumTreatment:'narrative',title:'点亮团队',script:english})
  assert.equal(shots[2].voiceover,'旁白：Give one order. Get the result. Every day')
})

test('later direction reviews leave locked narration alone, including lines longer than the card',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>{throw Error('no request expected')})
  const shot={id:'shot-1',duration:4,visual:'面板亮起。',voiceover:'旁白：'+spoken[3],keepNarration:true,narrationOnly:true}
  const {directions}=await generateShotDirections({apiKey:'test',brief:'企业办公平台 TVC',story:{category:highEndCategory,title:'点亮',script},shots:[shot]})
  assert.equal(directions[0].voiceover??shot.voiceover,shot.voiceover)
  assert.equal(fetch.mock.callCount(),0)
})

test('narration typed into a shot is kept, and its long caption can be saved',()=>{
  const shot={id:'shot-1',duration:4,title:'界面',visual:'面板亮起。',framing:'近景',lighting:'冷光',voiceover:'旁白：开始。',sound:'轻响',camera:'固定'}
  const {title,duration,visual,framing,lighting,sound,camera}=shot
  assert.equal(updateStoryboardShot(shot,{title,duration,visual,framing,lighting,sound,camera,voiceover:'旁白：'+spoken[2]},shotDirection(shot)),true)
  assert.equal(shot.keepNarration,true)
  assert.equal(needsNarrationReview(shot),false)
  assert.equal(needsNarrationReview({...shot,keepNarration:undefined}),true)
  assert.equal(captionVoiceover({brief:'',shots:[shot]},shot,spoken[2]).voiceover,'旁白：'+spoken[2])
})

test('narration lines are read, timed and locked consistently',()=>{
  assert.deepEqual(storyNarrationLines(script),lines)
  assert.ok(storyNarrationSeconds(script)>25)
  assert.deepEqual(lockedStoryCues(script).map(c=>c.text),[...lines.slice(0,4),lines[4].replace('：','，'),lines[5]])
  assert.equal(lockNarration('无对白','甲。'),'旁白：甲。')
  assert.equal(lockNarration('旁白（女声）：乙。\n旁白：丙。','甲。'),'旁白（女声）：甲。')
  assert.equal(lockNarration('旁白：乙。',''),'无旁白')
  const both=lockNarration('旁白：乙。\n旅客：谢谢。','甲一。甲二')
  assert.equal(both,'旁白：甲一。甲二\n旅客：谢谢。')
  assert.equal(lockNarration(both,'甲一。甲二'),both,'locking twice changes nothing')
})
