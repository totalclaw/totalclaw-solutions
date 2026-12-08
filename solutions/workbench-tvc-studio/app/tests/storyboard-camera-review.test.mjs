import assert from 'node:assert/strict'
import test from 'node:test'
import {generateShots} from '../services/writer.mjs'

const project={apiKey:'test',brief:'拍一条外套广告。',platform:'抖音',ratio:'9:16',duration:5,
  story:{title:'冬衣',script:'微距展示拉链，接着一片羽毛落在衣襟上。'}}

function reviewExample({move,locked=false,planned=true}){
  const cuts=[
    {duration:3,storyShotIds:[1],visual:'拉链头下滑，齿牙逐一分开。',framing:'微距，侧俯视拉链。',camera:move==='移焦'?'移焦从齿牙转到布带。':'固定机位拍摄拉链。'},
    {duration:2,storyShotIds:[2],visual:'一片羽毛落在衣襟旁。',framing:'俯拍中近景。',camera:locked?'固定机位，羽毛在画内下落。':'俯仰微调，随羽毛下落后停住。'}
  ]
  const timing={id:'shot-1',duration:5,storyShotIds:[1,2],edit:{move,detail:'',...(locked?{lockedCamera:true}:{})},...(planned?{cuts}:{})}
  const draft={id:timing.id,title:'拉链与羽毛',duration:5,cuts,visual:cuts.map(c=>c.visual).join(''),framing:'微距硬切中近景。',
    lighting:'侧光照亮衣襟。',voiceover:'无对白',sound:'拉链轻响。',camera:move,
    stillPrompt:'商业产品摄影，外套齿牙和布带在窗边侧光中清晰可见。',
    direction:{impact:'金属齿牙的亮边。',performance:'拉链头下滑。',contrast:'暗布带衬托齿牙。',composition:'衣襟居中。',cut:'齿牙分开后硬切。',detail:'微距看到细密纹路。',flow:'羽毛轻轻下落。'},
    beats:cuts.map(cut=>({...cut,blocking:'外套放在窗边。',avoid:'避免遮住衣襟。',constraint:'衣物保持原位。',sound:'拉链轻响。',intent:'展示衣襟细节。'}))}
  return {timing,draft}
}

for(const example of [
  {name:'the focus pull and subsequent tilt keep independent assignments',move:'移焦',mode:'perCut',cutsFrom:'schedule.cuts',pending:true},
  {name:'a static representative shot permits motion after a cut in a compact schedule',move:'固定',mode:'perCut',planned:false,cutsFrom:'shots.cuts'},
  {name:'a camera lock applies to every cut despite changes of framing',move:'固定',locked:true,mode:'allCutsLocked',cutsFrom:'schedule.cuts'}
])test(example.name,async t=>{
  const {timing,draft}=reviewExample(example)
  const requests=[]
  const clarified='侧俯视取景，先移焦到布带；硬切后俯仰随羽毛下落。'
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body)
    requests.push({system:messages[0].content,input:JSON.parse(messages[1].content)})
    const record=example.pending?{id:draft.id,verdict:'revise',issue:'明确硬切前后的运镜分工。',fields:[{path:['camera'],value:clarified}]}:{id:draft.id,verdict:'pass'}
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({shots:[record]})}}]})
  })
  const {shots}=await generateShots({...project,resumeStoryboard:true,onStoryboardCheckpoint:async()=>{},
    storyboardCheckpoint:{plan:[timing],shots:[],draft,...(example.pending?{reviewIssue:'整卡标注移焦，第二段却使用俯仰，请统一。'}:{})}})
  assert.equal(requests.length,1)
  const {system,input}=requests[0],plan=input.schedule[0]
  assert.deepEqual(plan.cameraReview,{mode:example.mode,cutsFrom:example.cutsFrom})
  assert.match(system,/侧俯视、俯拍、仰拍描述静态取景角度/)
  const source=plan.cameraReview.cutsFrom==='schedule.cuts'?plan:input.shots[0]
  assert.deepEqual(source.cuts.map(c=>[c.framing,c.camera]),draft.cuts.map(c=>[c.framing,c.camera]))
  if(example.pending)assert.equal(shots[0].camera,clarified)
  assert.deepEqual(shots[0].beats.map(b=>b.camera),draft.cuts.map(c=>c.camera))
})

async function reviewCameraFinding(t,{submit,previousFinding,lighting}){
  const {timing,draft}=reviewExample({move:'横移'})
  timing.cuts=structuredClone(timing.cuts)
  timing.cuts[0].camera='手持跟随横移，从模模特左肩滑向胸前，随后短促推移。'
  const camera='机位贴近模特的左肩，平移到左胸徽记再推向领口。'
  draft.cuts[0].camera=camera
  draft.beats[0].camera=camera
  if(lighting)draft.lighting=lighting
  const calls=[]
  let mockError,saved
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    try{
      const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
      assert.deepEqual(input.shots.map(s=>s.id),[draft.id])
      assert.ok(Object.keys(input).indexOf('schedule')<Object.keys(input).indexOf('shots'))
      assert.match(messages[0].content,/当前待审正文仅在输入的 shots 数组/)
      assert.equal(input.schedule[0].cuts[0].camera,timing.cuts[0].camera)
      assert.equal(input.shots[0].cuts[0].camera,camera)
      assert.equal(input.shots[0].beats[1].framing,draft.cuts[1].framing)
      calls.push(messages)
      const record=submit({call:calls.length,messages,input,plan:timing,draft,camera})
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(record)}}]})
    }catch(error){mockError=error;throw error}
  })
  let result
  try{
    result=await generateShots({...project,resumeStoryboard:true,
      storyboardCheckpoint:{plan:[timing],shots:[],draft,...(previousFinding&&{reviewIssue:previousFinding})},
      onStoryboardCheckpoint:async checkpoint=>{saved=structuredClone(checkpoint)}})
  }catch(error){throw mockError??error}
  assert.deepEqual(result.shots,saved.shots)
  return {calls,card:result.shots[0],camera}
}

for(const separate of ['none','same record','earlier review']){
  test('withdrawn plan-only typo and already populated framing; independent hard finding: '+separate,async t=>{
    const hard='本镜产品明确由左侧窗口照亮，lighting 写成了从右方入光。'
    const finalLight='左侧窗口的光描出衣襟边缘。'
    const run=await reviewCameraFinding(t,{lighting:separate==='none'?undefined:'右侧窗口的光描出衣襟边缘。',
      previousFinding:separate==='earlier review'?hard:undefined,
      submit({call,messages,plan,draft,camera}){
        if(call===1){
          return {shots:[{id:draft.id,verdict:'revise',issue:'第一段运镜含重复字“模模特”，第二动作段缺景别。',
            ...(separate==='same record'&&{hardIssues:[hard]}),
            edits:[{path:['cuts',0,'camera'],from:plan.cuts[0].camera,to:plan.cuts[0].camera.replace('模模特','模特')},
              {path:['beats',1,'framing'],from:'',to:draft.beats[1].framing}]}]}
        }
        if(call===2){
          const correction=messages.at(-1).content
          assert.ok(correction.includes(camera),'the retry must quote the exact current draft field')
          return {shots:[{id:draft.id,verdict:'pass'}]}
        }
        assert.notEqual(separate,'none','a verified stale-only edit must not trigger a further call')
        assert.equal(call,3)
        return {shots:[{id:draft.id,verdict:'revise',issue:hard,fields:[{path:['lighting'],value:finalLight}]}]}
      }})
    assert.equal(run.calls.length,separate==='none'?2:3)
    assert.equal(run.card.cuts[0].camera,run.camera)
    assert.equal(run.card.beats[0].camera,run.camera)
    if(separate!=='none')assert.equal(run.card.lighting,finalLight)
  })
}

for(const oldValue of ['empty','already correct']){
  test('an already-correct beat framing does not block two director sound edits: '+oldValue,async t=>{
    const sounds=['拉链滑动时齿牙连续轻响。','羽毛拂过衣襟，留下一声轻擦。']
    const {calls,card}=await reviewCameraFinding(t,{submit({call,draft}){
      assert.equal(call,1,'the complete director corrections should be saved on this call')
      const framing=draft.beats[0].framing
      return {shots:[{id:draft.id,verdict:'revise',issue:'明确两个动作段分别对应的音效。',
        edits:[
          {path:['beats',0,'framing'],from:oldValue==='empty'?'':framing,to:framing},
          ...sounds.map((sound,i)=>({path:['beats',i,'sound'],from:draft.beats[i].sound,to:sound}))
        ]}]}
    }})
    assert.equal(calls.length,1)
    assert.equal(card.beats[0].framing,'微距，侧俯视拉链。')
    assert.deepEqual(card.beats.map(beat=>beat.sound),sounds)
  })
}

test('an already-correct framing alone cannot resolve a pending sound correction',async t=>{
  const issue='第一段只有齿牙下滑，需将拉链轻响写成连续齿牙声。'
  const sound='齿牙下滑时发出连续轻响。'
  const {card,calls}=await reviewCameraFinding(t,{previousFinding:issue,submit({call,draft}){
    if(call===1)return {shots:[{id:draft.id,verdict:'revise',issue,
      edits:[{path:['beats',0,'framing'],from:'',to:draft.beats[0].framing}]}]}
    assert.equal(call,2)
    return {shots:[{id:draft.id,verdict:'revise',issue,fields:[{path:['beats',0,'sound'],value:sound}]}]}
  }})
  assert.equal(calls.length,2)
  assert.equal(card.beats[0].sound,sound)
})
