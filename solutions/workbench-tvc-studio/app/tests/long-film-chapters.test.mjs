import test from 'node:test'
import assert from 'node:assert/strict'
import {generateShots,scheduleChapters} from '../services/writer.mjs'
import {storyChapters,chapterScript,chapterSeconds} from '../services/card-planning.mjs'
import {durationText,durationPresets,maxFilmSeconds} from '../public/film-duration.mjs'

const scene=i=>'镜头'+i+'：白瓷杯在窗边木桌上，第 '+i+' 个角度，手指轻触杯柄后离开，光线落在杯沿。'
const script=n=>Array.from({length:n},(_,i)=>scene(i+1)).join('\n\n')

test('duration presets reach ten minutes and long durations read in minutes',()=>{
  assert.equal(maxFilmSeconds,600)
  assert.ok(durationPresets.includes(600))
  assert.equal(durationText(15),'15 秒')
  assert.equal(durationText(60),'60 秒')
  assert.equal(durationText(180),'3 分钟')
  assert.equal(durationText(150),'2 分 30 秒')
})

test('short films keep one schedule; long films split into chapters that cover every story shot once',()=>{
  const shots=Array.from({length:70},(_,i)=>({id:i+1,text:'画面'.repeat(10+(i*7)%40)}))
  assert.deepEqual(storyChapters(shots,chapterSeconds),[])
  const chapters=storyChapters(shots,600)
  assert.equal(chapters.length,8)
  assert.equal(chapters.reduce((sum,c)=>sum+c.duration,0),600)
  assert.deepEqual(chapters.flatMap(c=>c.shots.map(s=>s.id)),shots.map(s=>s.id))
  for(const c of chapters)assert.ok(c.duration>=8&&c.duration>=4*Math.ceil(c.shots.length/3))
  // 原镜头比章节少时，每章至少一个原镜头
  const few=storyChapters(shots.slice(0,3),300)
  assert.equal(few.length,3)
  assert.equal(few.reduce((sum,c)=>sum+c.duration,0),300)
  // 时长容不下每张卡至少 4 秒时不分章
  assert.deepEqual(storyChapters(Array.from({length:60},(_,i)=>({id:i+1,text:'x'})),79),[])
  assert.equal(chapterScript({shots:[{id:4,text:'甲'},{id:5,text:'乙'}]}),'镜头4：甲\n\n镜头5：乙')
})

const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
function card(timing){
  const visual='白瓷杯放在木桌上。',camera=timing.edit?.move||'固定'
  return {id:timing.id,title:'白瓷杯',visual,framing:'杯沿近景',lighting:'侧窗柔光照亮釉面。',camera,
    voiceover:'无对白',sound:'杯底轻响。',stillPrompt:'商业静物摄影。木桌上的白瓷杯轮廓清楚，杯柄锐利，窗外背景虚化。',
    direction:{impact:'杯沿的亮边先入画。',performance:'手腕静止。',contrast:'侧面保留暗部。',composition:'杯子位于左侧三分线。',cut:camera,detail:'釉面颗粒清楚。',flow:'水面逐渐平静。'},
    beats:[{visual,camera,blocking:'手从右侧入画。',avoid:'杯柄保持完整。',constraint:'杯口保持朝上。',sound:'杯底轻响。',intent:'揭示杯沿的弧度。'}]}
}

function model(t){
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    if(input.shotCountRange){
      const ids=input.chapter.storyShotIds
      calls.push('plan '+input.chapter.index+'/'+input.chapter.count)
      assert.match(messages[0].content+messages[1].content,/第 \d\/\d 章/)
      assert.equal(input.duration,input.chapter.seconds)
      // 每个原镜头一张卡，秒数有长有短
      const base=Math.floor(input.duration/ids.length)
      const plan=ids.map((id,i)=>({event:'窗边白瓷杯，原镜头 '+id+'。',duration:base+(i===0?input.duration-base*ids.length:0)+(i===0?1:i===1?-1:0),
        move:['固定','横移','推近'][i%3],detail:'',storyShotIds:[id]}))
      return reply({productShowcase:false,plan})
    }
    const [slot]=input.schedule
    calls.push((input.shots?'review ':'draft ')+slot.id)
    if(!input.shots)return reply({shots:[card(slot)]})
    return reply({shots:[{id:slot.id,verdict:'pass'}]})
  })
  return calls
}

test('a long film plans chapter by chapter and resumes after the last saved chapter',async t=>{
  const calls=model(t)
  const project={brief:'窗边的白瓷杯',platform:'抖音',ratio:'9:16',duration:180,brandMarkSource:'',
    story:{title:'杯影',script:script(9)},apiKey:'test'}
  assert.equal(scheduleChapters(project.story,project).chapters.length,3)
  let saved
  const stopAfterFirstChapter=async checkpoint=>{
    saved=structuredClone(checkpoint)
    if(checkpoint.chapterPlans?.length===1)throw Error('simulated process stop')
  }
  await assert.rejects(generateShots({...project,resumeStoryboard:true,onStoryboardCheckpoint:stopAfterFirstChapter}),/simulated process stop/)
  assert.deepEqual(calls,['plan 1/3'])
  assert.equal(saved.plan,undefined)
  assert.deepEqual(saved.shots,[])
  assert.deepEqual(saved.chapterPlans[0].map(c=>c.storyShotIds),[[1],[2],[3]])

  const updates=[]
  const result=await generateShots({...project,resumeStoryboard:true,storyboardCheckpoint:saved,
    async onStoryboardCheckpoint(value){updates.push(structuredClone(value))}})
  assert.deepEqual(calls.filter(c=>c.startsWith('plan')),['plan 1/3','plan 2/3','plan 3/3'])
  assert.deepEqual(result.shots.map(s=>s.id),Array.from({length:9},(_,i)=>'shot-'+(i+1)))
  assert.deepEqual(result.shots.map(s=>s.chapter),[1,1,1,2,2,2,3,3,3])
  assert.equal(result.shots.reduce((sum,s)=>sum+s.duration,0),180)
  const plan=updates.find(u=>u.plan)?.plan
  assert.deepEqual(plan.flatMap(c=>c.storyShotIds),[1,2,3,4,5,6,7,8,9])
})

test('a saved chapter checkpoint that no longer fits the film is rejected',async t=>{
  model(t)
  const project={brief:'窗边的白瓷杯',platform:'抖音',ratio:'9:16',duration:180,brandMarkSource:'',
    story:{title:'杯影',script:script(9)},apiKey:'test',resumeStoryboard:true,async onStoryboardCheckpoint(){}}
  const full=[[{id:'shot-1',duration:180,event:'x'}]]
  await assert.rejects(generateShots({...project,storyboardCheckpoint:{chapterPlans:full,shots:[]}}),/章节或时长不符/)
})
