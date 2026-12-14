import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {soundTracks,currentSound,soundSignature,shotVoices,addVoiceAnchors,stripVoiceAnchors,narrationInput,narrationDirection,shotSpeechLines,shotSpeechSignature,speechTakeChanged,shortVoiceSample,setNarrationEnabled} from '../public/soundtrack.mjs'
import {generateNarration} from '../services/writer.mjs'
import {compactNarrationStyle,narrationStyleIssue,narrationAudioPrompt,repeatedNarrationSentence,narrationLineLimit,narrationStyleLimit,narrationPromptLimit} from '../public/narration-delivery.mjs'
import {magiService} from '../local/libtv.mjs'
import {mixedVideoRequest} from '../local/magi-video.mjs'
import {awaitingSound,readSoundResult,soundCheckDelay} from '../public/sound-results.mjs'
import {filmSoundtrack,clipAudioMix,premiumNarrationMode} from '../public/soundtrack.mjs'
import {creativeRoles} from '../public/creative-direction.mjs'
import {applyReviews} from '../public/video-prompts.mjs'

test('a premium product film with silent performers needs only a narrator audition',()=>{
  const role={id:'m',type:'character',name:'模特',shotIds:['s']}
  const shot={id:'s',voiceover:'模特：“我喜欢这件外套。”；旁白：轻盈上身，随风而行。',duration:6}
  const p={duration:6,brief:'羽绒服 TVC 广告',assets:[role],shots:[shot],soundJobs:{}}
  const [music,narration]=soundTracks(p)
  assert.deepEqual(soundTracks(p).map(t=>t.kind),['music','narration'])
  assert.match(music.style,/纯器乐/)
  assert.ok(narration.referenceOnly)
  assert.equal(narration.line,'轻盈上身，随风而行。')
  assert.deepEqual(shotSpeechLines(p,shot),[{kind:'narration',line:'轻盈上身，随风而行。'}])
  assert.throws(()=>shotVoices(p,[role],true,shot),/旁白音色/)
  p.soundJobs.narration={id:'n',state:'done',mediaKey:'wav',signature:soundSignature(narration)}
  const voices=shotVoices(p,[role],true,shot)
  assert.deepEqual(voices,[{kind:'narration',taskId:'n'}])
  const prompt=addVoiceAnchors('本镜对白／旁白：旁白：轻装出发。',[],voices)
  assert.deepEqual(prompt.split('\n\n---\n\n'),['资产图锚定：\n{{Mixed 1}} 是旁白的音色参考','本镜对白／旁白：旁白：轻装出发。'])
  assert.equal(premiumNarrationMode(p),'shot')
  p.exportTracks={narration:false}
  assert.equal(premiumNarrationMode(p),'off')
  assert.deepEqual(shotVoices(p,[role],true,shot),[])
  assert.equal(shortVoiceSample('一个足够长而且完全没有标点符号的试读句子来验证限制').length<=20,true)
  assert.ok(shortVoiceSample('😀'.repeat(15)).length<=20)
})

test('export includes music and original takes, never the audition recording',()=>{
  const shot={id:'s',duration:8,voiceover:'旁白：听见远处。'}
  const p={brief:'耳机 TVC 广告',duration:8,assets:[],shots:[shot],soundJobs:{}}
  const [music,voice]=soundTracks(p)
  p.soundJobs.narration={id:'first',signature:soundSignature(voice),state:'done',mediaKey:'voice'}
  p.soundJobs.music={id:'score',signature:soundSignature(music),state:'done',mediaKey:'music'}
  const media=new Map([['music','blob:music'],['voice','blob:voice']])
  assert.deepEqual(filmSoundtrack(p,media),{musicReady:true,musicUrl:'blob:music'})
  for(const old of [{narrationMode:'external'},{narrationMode:'off'},{narrationMode:'shot'}]){
    shot.video=old
    assert.throws(()=>clipAudioMix(p,shot),/镜头 1.*重新生成/)
  }
  shot.video={narrationMode:'shot',speechReferenceVersion:1,voiceTasks:'first'}
  assert.deepEqual(clipAudioMix(p,shot),{muteOriginal:false,useShotNarration:true})
  p.soundJobs.narration.id='second'
  assert.equal(speechTakeChanged(p,shot),true)
  // 生成时没带音色参考（自有模型、即梦样片，或回执写明 voiceRefs:false）：只要旁白开关和台词没变就不算人声设置已改
  for(const receipt of [{mode:'seedance'},{mode:'sample'},{mode:'magi-2',voiceRefs:false}]){
    shot.video={...receipt,narrationMode:'shot',speechReferenceVersion:1,voiceTasks:'',speechTextSignature:shotSpeechSignature(p,shot)}
    assert.equal(speechTakeChanged(p,shot),false,JSON.stringify(receipt))
  }
  // 带了音色参考（MAGI-2）而当时没录到音色、现在有了：仍算改了
  shot.video={mode:'magi-2',narrationMode:'shot',speechReferenceVersion:1,voiceTasks:'',speechTextSignature:shotSpeechSignature(p,shot)}
  assert.equal(speechTakeChanged(p,shot),true)
  shot.video={mode:'seedance',narrationMode:'shot',speechReferenceVersion:1,voiceTasks:'',speechTextSignature:shotSpeechSignature(p,shot)}
  assert.deepEqual(clipAudioMix(p,shot),{muteOriginal:false,useShotNarration:true})
  shot.video={...shot.video,speechTextSignature:'[["narration","","旧台词"]]'}
  assert.equal(speechTakeChanged(p,shot),true,'台词改了仍要重生成')
  shot.video={narrationMode:'shot',speechReferenceVersion:1,voiceTasks:'first'}
  p.exportTracks={music:false,narration:false}
  assert.throws(()=>clipAudioMix(p,shot),/镜头 1.*重新生成/)
  shot.video={narrationMode:'off',speechReferenceVersion:1}
  assert.deepEqual(clipAudioMix(p,shot),{muteOriginal:false,useShotNarration:false})
  assert.equal(filmSoundtrack(p,media).musicUrl,undefined)
  assert.equal(filmSoundtrack(p,media).musicReady,true)
})

test('actual shot speech controls the voice roster even for saved projects with recordings for the entire cast',()=>{
  const role={id:'wearer',name:'耳机佩戴者',type:'character',shotIds:['ear','case']}
  const shot={id:'ear',visual:'耳机佩戴者微笑着戴上耳机。',voiceover:'耳机佩戴者全程没有对白，旁白：让世界安静。'}
  const other={id:'case',visual:'包装印着“听见世界”。',voiceover:'耳机佩戴者（近景）：（点头微笑）；耳机佩戴者（全程无台词）：看着文字“听见世界”。；音效：盒盖轻响。'}
  const p={assets:[role],shots:[shot,other],duration:8,brief:'耳机生活片',
    soundEdits:{'voice:wearer':{line:'旧试音。'}},soundJobs:{'voice:wearer':{state:'done',id:'old',mediaKey:'old'}}}
  assert.deepEqual(soundTracks(p).map(t=>t.key),['music','narration'])
  assert.deepEqual(shotSpeechLines(p,shot),[{kind:'narration',line:'让世界安静。'}])
  assert.deepEqual(shotSpeechLines(p,other),[])
  assert.deepEqual(shotVoices(p,[role],true,other),[])
  assert.equal(p.soundJobs['voice:wearer'].id,'old')
  shot.promptDraft={text:'当前分镜的分段描述：\n画面：耳机佩戴者望向窗外。\n本镜对白／旁白：无旁白，仅环境音。'}
  assert.deepEqual(soundTracks(p,{includeDisabledNarration:true}).map(t=>t.key),['music'])
  assert.deepEqual(shotSpeechLines(p,shot),[])
})

test('a named inner or offscreen line belongs to the actor; quoted signage and unlabelled actions cannot make an actor speak',()=>{
  const roles=['阿青','小林'].map((name,i)=>({id:'r'+i,name,type:'character',shotIds:['s']}))
  const shot={id:'s',visual:'小林看到路牌上的“回家”。',voiceover:'阿青的内心独白：再等等。；画外音（小林）：快到了。'}
  const p={assets:roles,shots:[shot],duration:4}
  assert.deepEqual(soundTracks(p).map(s=>s.key),['music','voice:r0','voice:r1'])
  assert.deepEqual(shotSpeechLines(p,shot).map(({characterId,line})=>[characterId,line]),[['r0','再等等。'],['r1','快到了。']])
  p.assets=[roles[0]]
  shot.voiceover='阿青望向窗外。'
  assert.deepEqual(shotSpeechLines(p,shot),[])
  shot.voiceover='对白：我们走。'
  assert.deepEqual(shotSpeechLines(p,shot),[{kind:'voice',characterId:'r0',name:'阿青',line:'我们走。'}])
})

test('a silent acting direction does not become a line, and words about silence keep their speaker and audition',()=>{
  const role={id:'wearer',name:'耳机佩戴者',type:'character',shotIds:['s']}
  const shot={id:'s',voiceover:'耳机佩戴者：点头示意，全程不说话。；旁白：贴合，每一刻。'}
  const project={assets:[role],shots:[shot],duration:4,brief:'佩戴耳机的生活片'}
  assert.deepEqual(soundTracks(project).map(t=>t.key),['music','narration'])
  assert.deepEqual(shotSpeechLines(project,shot),[{kind:'narration',line:'贴合，每一刻。'}])
  const slogan='不说话，也能听见彼此。'
  for(const voiceover of ['旁白：“'+slogan+'”','旁白：'+slogan]){
    shot.voiceover=voiceover
    assert.deepEqual(shotSpeechLines(project,shot),[{kind:'narration',line:slogan}])
    assert.equal(soundTracks(project)[1].line,slogan)
  }
  shot.voiceover='耳机佩戴者：“点头示意，全程不说话。”'
  assert.equal(soundTracks(project)[1].line,'点头示意，全程不说话。')
  shot.voiceover='耳机佩戴者：记住，全程不说话。'
  assert.equal(soundTracks(project)[1].line,'记住，全程不说话。')
})

test('sparse and disabled narration use the same narrator reference only on eligible shots',()=>{
  const p={duration:15,brief:'高端创意产品展示，少旁白，只在片尾说一句旁白',assets:[],
    shots:[{id:'a',voiceover:'旁白：这是旧的开场。'},{id:'b',voiceover:'旁白：轻装出发。'}]}
  const voice=soundTracks(p).find(t=>t.kind==='narration')
  assert.equal(voice.referenceOnly,true)
  assert.equal(voice.line,'轻装出发。')
  p.soundJobs={narration:{id:'voice',state:'done',mediaKey:'voice',signature:soundSignature(voice)}}
  assert.deepEqual(shotVoices(p,[],true,p.shots[0]),[])
  assert.deepEqual(shotVoices(p,[],true,p.shots[1]),[{kind:'narration',taskId:'voice'}])
  setNarrationEnabled(p,false)
  assert.deepEqual(shotVoices(p,[],true,p.shots[1]),[])
  setNarrationEnabled(p,true)
  assert.deepEqual(currentSound(p,soundTracks(p)[1]),p.soundJobs.narration)
})

test('the full rewritten speech is independent of the short audition retained across edits',()=>{
  const line='光影之间，舒适自有轮廓。轻盈入耳，贴合每一寸耳廓。'
  const project={duration:8,brief:'耳机 TVC 广告',assets:[],shots:[{id:'a',voiceover:'旁白：'+line}]}
  const spec=soundTracks(project)[1]
  assert.equal(spec.line,'光影之间，舒适自有轮廓。')
  assert.equal(shotSpeechLines(project,project.shots[0])[0].line,line)
  project.soundJobs={narration:{id:'voice',state:'done',mediaKey:'wav',signature:soundSignature(spec)}}
  project.shots[0].voiceover='旁白：现在，听我说。'
  assert.equal(soundTracks(project)[1].line,spec.line)
  assert.equal(shotSpeechLines(project,project.shots[0])[0].line,'现在，听我说。')
  project.soundEdits={narration:{referenceOnly:true,line:'声音试读。',style:'轻松',userEdited:true}}
  assert.equal(soundTracks(project)[1].line,'声音试读。')
  assert.equal(currentSound(project,soundTracks(project)[1]),null)
  project.soundEdits.narration.line=''
  assert.equal(soundTracks(project)[1].line,'')
})

test('approved shortened speech wins over its source while a newer edit or intentional silence survives a cached review',()=>{
  for(const premium of [true,false]){
    const long='旁白：清晨的脚步渐渐靠近，我们总能从风里听见新的声音。'
    const shot={id:'s',voiceover:long}
    if(!premium)shot.promptDraft={text:'当前分镜的分段描述：\n'+long,assetIds:[]}
    const p={duration:5,brief:premium?'耳机 TVC 广告':'耳机生活剧情',assets:[],shots:[shot]}
    applyReviews(p,[{id:'s',assetIds:[],prompt:'当前分镜的分段描述：\n画外旁白：听见新声。'}])
    assert.deepEqual(shotSpeechLines(p,shot),[{kind:'narration',line:'听见新声。'}])
    if(premium)shot.voiceover='旁白：另一个版本。'
    else shot.promptDraft.text='画外旁白：另一个版本。'
    assert.deepEqual(shotSpeechLines(p,shot),[{kind:'narration',line:'另一个版本。'}])
    shot.promptDraft={text:'当前分镜的分段描述：\n旁白：无旁白',assetIds:[]}
    applyReviews(p,[{id:'s',assetIds:[],prompt:'当前分镜的分段描述：\n画外旁白：不应读出。'}])
    assert.deepEqual(shotSpeechLines(p,shot),[])
  }
})

test('mixed narration and dialogue require only the speakers in this shot; ambiguous names never bind by slot',()=>{
  const assets=['阿凯','店员'].map((name,i)=>({id:'r'+i,type:'character',name,shotIds:['s1','s2']}))
  const project={duration:20,brief:'骑行剧情',assets,shots:[
    {id:'s1',voiceover:'无对白',review:{prompt:'当前分镜的分段描述：\n旁白：让风停在身后。'}},
    {id:'s2',voiceover:'店员：“欢迎回来。”；旁白：从这里重新出发。'}]}
  const [,b,n]=soundTracks(project)
  assert.deepEqual(soundTracks(project).map(t=>t.key),['music','voice:r1','narration'])
  assert.ok(b.line&&n.line)
  assert.deepEqual(shotSpeechLines(project,project.shots[1]),[
    {kind:'voice',characterId:b.characterId,name:'店员',line:'欢迎回来。'}, {kind:'narration',line:'从这里重新出发。'}])
  project.soundJobs=Object.fromEntries([b,n].map(spec=>[spec.key,{id:spec.key,state:'done',mediaKey:'wav',signature:soundSignature(spec)}]))
  assert.deepEqual(shotVoices(project,assets,true,project.shots[1]),[{characterId:'r1',imageIndex:2,taskId:'voice:r1'},{kind:'narration',taskId:'narration'}])
  const shot=project.shots[1]
  shot.video={speechReferenceVersion:1,narrationMode:'shot',voiceTasks:'narration,voice:r1',speechTextSignature:shotSpeechSignature(project,shot)}
  assert.equal(speechTakeChanged(project,shot),false)
  const original=shot.voiceover
  shot.voiceover=original.replace('欢迎回来。','请稍等片刻。')
  assert.equal(speechTakeChanged(project,shot),true)
  shot.voiceover=original.replace('从这里重新出发。','下一站，到了。')
  assert.equal(speechTakeChanged(project,shot),true)
  shot.voiceover=original
  setNarrationEnabled(project,false)
  assert.deepEqual(shotVoices(project,assets,true,project.shots[1]),[{characterId:'r1',imageIndex:2,taskId:'voice:r1'}])
  project.shots[1].voiceover='对白：明天见。'
  assert.throws(()=>shotVoices(project,assets,true,project.shots[1]),/明确对应的人物/)
  project.shots[1].voiceover='店员：明天见。'
  assert.throws(()=>shotVoices(project,[assets[0]],true,project.shots[1]),/店员.*缺少人物参考图/)
  project.shots[1].promptDraft={text:'画面：货架上的商品。'}
  assert.deepEqual(shotVoices(project,assets,true,project.shots[1]),[])
})

test('silent film narration uses the selected story, shots and exact brand, retains edits and invalidates stale recordings',async t=>{
  const project={brief:'品牌名称：夜途，展现夜骑者回家的故事。',duration:20,selected:'night',stories:[
    {id:'old',title:'海边日出'},{id:'night',title:'归途',script:'骑士穿过雨夜，终于看见家里的灯。'}],assets:[],
    shots:[{id:'s1',title:'出发',duration:10,visual:'骑士驶过积水。',voiceover:'无对白'},{id:'s2',title:'归家',duration:10,visual:'门灯亮起。',voiceover:'旁白：向着那盏灯。'}]}
  const input=narrationInput(project),source=JSON.stringify(input)
  let attempts=0
  const written='雨夜再长，也有一盏灯等你。夜途，陪你回家。'
  const delivery='开头像招呼老朋友，转折稍停，收尾轻柔。'
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const content=JSON.parse(JSON.parse(init.body).messages[1].content)
    attempts++
    assert.equal(content.brandName,'夜途')
    let result
    if(content.line!==undefined){
      assert.equal(content.story,undefined)
      result={brand:'夜途',evidence:'品牌名称：夜途',mentions:content.line.includes('夜途')?['夜途']:[],visualLines:[],copyVerdict:'pass',revision:''}
      if(!result.mentions.length)result.edit={field:'line',from:content.line,to:written}
    }else{
      assert.equal(content.story.script,project.stories[1].script)
      assert.deepEqual(content.shots.map(s=>s.title),['出发','归家'])
      result={line:'雨夜归家。',style:delivery}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  const {line,style}=await generateNarration({...input,apiKey:'test'})
  assert.equal(line,written);assert.equal(style,delivery);assert.equal(attempts,3)
  project.soundEdits={narration:{source,line,style}}
  const spec=soundTracks(project)[1]
  project.soundJobs={narration:{signature:soundSignature(spec),state:'done',mediaKey:'voiceover.wav'}}
  assert.equal(currentSound(project,spec).mediaKey,'voiceover.wav')
  project.soundEdits.narration.line='夜途，照亮归程。'
  assert.equal(currentSound(project,soundTracks(project)[1]),null)
  assert.deepEqual(shotVoices(project,[],true,project.shots[0]),[])
  project.selected='old';assert.equal(soundTracks(project)[1].line,spec.line)
  project.shots[1].voiceover='店主：你回来啦！';assert.deepEqual(soundTracks(project).map(s=>s.key),['music'])
})

for(const scenario of [
  {brief:'拍一支跑鞋广告，画面参考北岸。',bad:'夜途，陪你向前。',mentions:['夜途'],expected:'迈过这道弯，脚步更轻。'},
  {brief:'为 mOve Lab 拍摄跑鞋广告，画面不露标。',brandMarkSource:'',brand:'mOve Lab',evidence:'为 mOve Lab 拍摄跑鞋广告',bad:'MOVE LAB，轻步向前。',mentions:['MOVE LAB'],expected:'mOve Lab，轻步向前。'},
  {brief:'片尾显示北岸 Logo，旁白不要提品牌。',brandMarkSource:'片尾显示北岸 Logo',bad:'北岸，陪你向前。',mentions:['北岸'],expected:'顺着风，向前。'},
  {brief:'片尾展示 Logo，沿山路向前跑。',brandMarkSource:'片尾展示 Logo',bad:'北岸，陪你向前。',mentions:['北岸'],expected:'顺着风，向前。'},
  {brief:'这次推广 Aster One，配色参考北岸。',brand:'Aster One',evidence:'这次推广 Aster One',bad:'Aster One 与北岸，共同出发。',mentions:['Aster One','北岸'],expected:'Aster One，轻步向前。'},
]){
  test('narration checks the spoken names against the brief: '+scenario.brief,async t=>{
    const {brief,brand='',evidence='',brandMarkSource,bad,mentions,expected}=scenario
    const calls=[]
    t.mock.method(globalThis,'fetch',async(_url,init)=>{
      const input=JSON.parse(JSON.parse(init.body).messages[1].content)
      let result
      if(input.line!==undefined){
        calls.push('review')
        assert.equal(input.story,undefined);assert.equal(input.shots,undefined)
        result={brand,evidence,mentions:input.line===bad?mentions:(brand?[brand]:[]),visualLines:[],copyVerdict:'pass',revision:''}
        if(input.line===bad)result.edit={field:'line',from:bad,to:expected}
      }else{
        calls.push('write')
        result={brand:'',line:bad,style:'跟随脚步起声，末句在转弯后落稳。'}
      }
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
    })
    const result=await generateNarration({apiKey:'test',brief,brandMarkSource,duration:15,story:{title:'夜途',script:bad},shots:[{title:'片尾',speech:[bad]}]})
    assert.equal(result.line,expected)
    assert.deepEqual(calls,['write','review','review'])
  })
}

test('narration asks a brand reviewer for a concrete and usable edit before changing the draft',async t=>{
  const line='北岸，陪你出发。'
  let drafts=0,reviews=0,repairs=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    let value
    if(messages.length>2){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['edit'])
      repairs++
      value={replacement:{field:'line',from:line,to:repairs===1?'北岸，向前。':'沿海岸，向前跑。'}}
    }else if(input.line===undefined){
      drafts++
      value={line,style:'跟着脚步加速，迎风时放开声线。'}
    }else{
      reviews++
      value={brand:'',evidence:'',mentions:input.line===line?['北岸']:[],visualLines:[],copyVerdict:'pass',revision:''}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  })
  const result=await generateNarration({apiKey:'test',brief:'拍一段海边跑步的广告',duration:15,shots:[{visual:'沿岸奔跑'}]})
  assert.equal(result.line,'沿海岸，向前跑。')
  assert.equal(drafts,1);assert.equal(reviews,2);assert.equal(repairs,2)
})

test('a brand-safe shot recap is rewritten as story-specific ad copy and reviewed again before release',async t=>{
  const story={title:'她的夜行',script:'她穿过湿街，登上天台迎风而立。'}
  const shots=[{title:'夜行',duration:9,visual:'手插进口袋，立领竖起。'},{title:'天台',duration:11,visual:'推开门，灯火与皮衣一同定格。'}]
  const recap='夜色里，她走过湿街，皮衣随身轻摆。手插进口袋，立领竖起。推开门，风起。灯火与皮衣，一同定格。'
  const visual='手插进口袋，立领竖起。'
  const ad='黑色皮衣，一定要够酷才配穿吗？我喜欢它的利落，也喜欢自己偶尔的笨拙。衣服有它的版型，我有我的脾气。皮衣有型，我不定型。'
  const style='贴耳低声起，中段声线抬起，收尾舒展。'
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    let value
    if(input.line===undefined){
      calls.push('write')
      assert.match(system.content,/^你是一位国际 4A 广告公司的资深文案创意总监。\n你是一位 TVC 配音导演。/)
      assert.match(system.content,/逐镜播报/)
      assert.deepEqual(input.shots,shots)
      value={line:recap,style}
    }else{
      calls.push('review')
      assert.deepEqual(input.timeline,{duration:20,story,shots})
      assert.match(system.content,/闭眼试听/)
      const rewrite=input.line===recap
      value={brand:'',evidence:'',mentions:[],visualLines:rewrite?[visual]:[],copyVerdict:'pass',revision:''}
      if(rewrite)value.edit={field:'line',from:recap,to:ad}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})
  })
  assert.deepEqual(await generateNarration({apiKey:'test',brief:'女士皮衣，人物不说话',duration:20,story,shots}),{line:ad,style})
  assert.deepEqual(calls,['write','review','review'])
})

test('the commercial read is reviewed against the actual cut and score even when the ad line already works',async t=>{
  const project={brief:'运动跑鞋，冲刺片',duration:8,assets:[],selected:'race',stories:[{id:'race',angle:'用发令后的寂静反衬爆发'}],
    shots:[{title:'发令',duration:4,voiceover:'旁白：枪声只响一次。',sound:'发令枪响',direction:{cut:'枪响后切鞋底'}},{title:'冲线',duration:4,camera:'终点急停',sound:'脚步声'}],
    soundEdits:{music:{style:'鼓点加速，冲线时骤停。'}}}
  const direction=narrationDirection(project)
  assert.equal(direction.angle,project.stories[0].angle);assert.equal(direction.music,project.soundEdits.music.style)
  assert.equal(direction.shots[0].sound,'发令枪响');assert.equal(direction.shots[1].cut,'终点急停')
  const line='枪声只响一次。鞋底替你，把它跑成回声。'
  const style='抢拍起声，咬字干脆，尾音延半拍。'
  const revision='保留 line。style 用短语交代抢拍起声和收尾留拍。'
  const oldStyle='自然、克制的广告旁白，吐字清晰，随故事转折调整轻重，句间留出呼吸。'
  let writes=0,reviews=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    let result
    if(input.line===undefined){
      assert.deepEqual(input.direction,direction)
      assert.equal(input.previousDraft.line,'旧口号')
      writes++
      result={line,style:'自然克制，吐字清晰。'}
    }else{
      reviews++
      assert.deepEqual(input.timeline.direction,direction)
      result={brand:'',evidence:'',mentions:[],visualLines:[],copyVerdict:input.style===style?'pass':'revise',revision:input.style===style?'':revision,
        ...(input.style!==style&&{edit:{field:'style',from:input.style,to:style}})}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  assert.deepEqual(await generateNarration({...narrationInput(project),direction,previousDraft:{line:'旧口号'},apiKey:'test'}),{line,style})
  assert.equal(writes,1);assert.equal(reviews,2)
  project.soundEdits.narration={source:JSON.stringify(narrationInput(project)),line}
  const spec=soundTracks(project)[1]
  assert.equal(narrationStyleIssue(spec.style,line),'')
  project.soundJobs={narration:{id:'old',signature:soundSignature({key:'narration',kind:'narration',name:'全片旁白',duration:8,line,style:oldStyle}),state:'done'}}
  assert.equal(currentSound(project,soundTracks(project)[1]),null)
  project.soundEdits.narration.style=style
  assert.equal(currentSound(project,soundTracks(project)[1]),null)
})

test('quoted and overlong delivery notes get a field-only repair before editorial review',async t=>{
  const line='入夜，整座城都穿黑。偏偏这件皮衣，藏不住光。'
  const style='贴耳低声，中段轻快，尾句放慢。'
  const styles=['把“整座城都穿黑”重复朗读。','先慢后快'.repeat(26),style]
  let writes=0,reviews=0
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const messages=JSON.parse(init.body).messages,input=JSON.parse(messages[1].content)
    let result
    if(input.line!==undefined){
      reviews++
      assert.equal(input.line,line);assert.equal(input.style,style)
      result={brand:'',evidence:'',mentions:[],visualLines:[],copyVerdict:'pass',revision:''}
    }else if(writes===0){result={line,style:styles[writes++]}}
    else{
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['style'])
      result={replacement:styles[writes++]}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  assert.deepEqual(await generateNarration({apiKey:'test',brief:'女士皮衣',duration:20,shots:[{visual:'皮衣夜行'}]}),{line,style})
  assert.equal(writes,3);assert.equal(reviews,1)
})

test('a narration review applies the grounded replacement and independently checks the corrected line',async t=>{
  const line='耳机入盒，绿灯亮起。',style='缓缓起声，尾句放轻。',after='收好耳机，给耳朵留一点安静。'
  const options={apiKey:'test',brief:'耳机广告',duration:20,shots:[{visual:'充电仓'}],waitForWriterRepair:async()=>{}}
  let drafts=0,reviewRepairs=0
  const audited=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const {messages}=JSON.parse(init.body),input=JSON.parse(messages[1].content)
    let result
    if(messages.length>2){
      assert.deepEqual(JSON.parse(messages.at(-1).content).path,['edit'])
      reviewRepairs++
      result={replacement:{field:'line',from:line,to:after}}
    }else if(input.line===undefined){
      drafts++
      result={line,style}
    }else{
      audited.push(input.line)
      result=input.line===after?{brand:'',mentions:[],evidence:'',visualLines:[],copyVerdict:'pass'}:
        {brand:'',mentions:[],evidence:'',visualLines:[],copyVerdict:'revise',revision:'优化',edit:{field:'line',from:'草稿没有这句',to:'新稿'}}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  assert.deepEqual(await generateNarration(options),{line:after,style})
  assert.equal(drafts,1)
  assert.equal(reviewRepairs,1)
  assert.deepEqual(audited,[line,after])
})

test('one precise edit removes repeated forbidden marks and receives an independent review',async t=>{
  const line='vivo真无线耳机，静享每一刻。vivo。',after='真无线耳机，静享每一刻。',style='贴耳轻声，末句稍停。'
  const options={apiKey:'test',brief:'耳机广告。旁白不读品牌。',duration:15,shots:[{visual:'盒身印有 vivo'}],waitForWriterRepair:async()=>{}}
  let writes=0
  const audited=[]
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    const input=JSON.parse(JSON.parse(init.body).messages[1].content)
    let result
    if(input.line===undefined){writes++;result={line,style}}
    else{
      audited.push(input.line)
      result={brand:'',mentions:input.line===line?['vivo']:[],evidence:'',visualLines:[],copyVerdict:'pass'}
      if(input.line===line)result.edit={field:'line',from:line,to:after}
    }
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]})
  })
  assert.deepEqual(await generateNarration(options),{line:after,style})
  assert.deepEqual(audited,[line,after])
  assert.equal(writes,1)
})

test('legacy delivery notes remain editable and a full-film take never becomes a voice reference',()=>{
  const project={brief:'黑色皮衣',duration:20,assets:[],shots:[{visual:'她望向夜色。',voiceover:'旁白：入夜，整座城都穿黑。'}]}
  const line='入夜，整座城都穿黑。偏偏这件皮衣，藏不住光。'
  const old='开场贴耳低声，把“整座城都穿黑”连着说完。中段加快，句尾放慢，重音落在“藏不住光”。'
  project.soundEdits={narration:{source:JSON.stringify(narrationInput(project)),line,style:old}}
  const spec=soundTracks(project)[1]
  assert.equal(spec.style,'开场贴耳低声，中段加快，句尾放慢')
  const job={state:'done',signature:soundSignature({key:'narration',kind:'narration',name:'全片旁白',duration:20,line,style:old}),mediaKey:'saved'}
  project.soundJobs={narration:job}
  assert.equal(currentSound(project,spec),null)
  assert.equal(project.soundJobs.narration.mediaKey,'saved')
  project.soundEdits.narration={...project.soundEdits.narration,compactStyle:true,style:'低声起句'}
  assert.equal(currentSound(project,soundTracks(project)[1]),null)
  assert.equal(compactNarrationStyle('强调「藏不住光」。',line),'')
  assert.ok(narrationStyleIssue('慢读整座城都穿黑然后停顿',line))
  assert.equal(repeatedNarrationSentence('入夜。再出发。入夜！'),'入夜')
  assert.equal(narrationAudioPrompt('字'.repeat(narrationLineLimit),'轻'.repeat(narrationStyleLimit),600).length,narrationPromptLimit)
})

test('music and voice verify their own receipts every 30 seconds, download success and keep failures local to one track',async t=>{
  let now=100000
  t.mock.method(Date,'now',()=>now)
  const music={id:'music',state:'submitted',submittedAt:now},voice={id:'voice',state:'submitted',submittedAt:now+5000}
  const queries=[],downloads=[]
  const call=async(action,input)=>{
    if(action==='libtvAudioFile'){downloads.push(input.taskId);return new Blob(['wave'],{type:'audio/wav'})}
    assert.equal(action,'libtvAudioStatus')
    queries.push([input.taskId,!!input.verify])
    const status=input.verify?(input.taskId==='voice'?'failed':now===160000?'done':'submitted'):'submitted'
    return {taskId:input.taskId,status}
  }
  now=120000;await readSoundResult(music,false,call)
  now=125000;await readSoundResult(voice,false,call)
  now=130000;assert.equal(soundCheckDelay(music),0);assert.equal(soundCheckDelay(voice),5000)
  assert.equal((await readSoundResult(music,false,call)).status,'submitted')
  now=135000;voice.state=(await readSoundResult(voice,false,call)).status;assert.equal(awaitingSound(voice),false)
  now=160000;const result=await readSoundResult(music,false,call)
  assert.equal(result.status,'done');assert.equal(result.file.type,'audio/wav')
  assert.deepEqual(queries,[['music',false],['voice',false],['music',true],['voice',true],['music',true]])
  assert.deepEqual(downloads,['music'])
  const legacy={id:'old',state:'unknown'}
  assert.equal(soundCheckDelay(legacy),0)
  await assert.rejects(readSoundResult(legacy,false,async()=>({taskId:'other',status:'done'})),/不匹配/)
  assert.ok(awaitingSound(legacy))
})

test('audio status recovers original platform receipts, attaches audio to its node, and never runs a generation',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-check-audio-'));t.after(()=>rm(root,{recursive:true,force:true}))
  const owner=createHash('sha256').update('personal').digest('hex'),folder=join(root,owner)
  await mkdir(folder)
  const id=randomUUID(),path=join(folder,id+'.json')
  const seed={state:'submitted',audioKind:'voice',project:randomUUID(),node:'voice-node'}
  let progress,nodeState,urls=[]
  const run=async args=>{
    if(args[0]==='account')return {user:{id:'personal'}}
    assert.equal(args[0],'node');assert.equal(args[1],seed.node);assert.ok(!args.includes('--run'))
    if(args.includes('-u'))urls=JSON.parse(args.at(-1).slice(4))
    return {nodeKey:seed.node,data:{taskInfo:nodeState,url:urls}}
  }
  const rpc=magiService(root,run,undefined,async(action,body)=>{
    assert.equal(action,'progress');assert.deepEqual(body.taskIds,['original'])
    return {progresses:[progress]}
  })
  const check=verify=>rpc({action:'libtvAudioStatus',input:{taskId:id,verify}})
  nodeState={loading:true,taskId:'original'}
  await writeFile(path,JSON.stringify(seed))
  progress={taskId:'unrelated',status:3};assert.equal((await check(true)).status,'submitted')
  progress={taskId:'original',status:3,failedReason:'语音任务未通过审核'}
  const failed=await check(true);assert.equal(failed.status,'failed');assert.equal(failed.reason,progress.failedReason)
  await writeFile(path,JSON.stringify(seed));nodeState={status:3,loading:true}
  assert.equal((await check(false)).status,'failed')
  await writeFile(path,JSON.stringify({...seed,audioKind:'music',remoteTaskId:'original'}));nodeState={}
  progress={taskId:'original',status:2,taskResult:{images:[{previewPath:'https://media.test/cover.jpg'}]}}
  assert.notEqual((await check(true)).status,'done')
  progress.taskResult=JSON.stringify({audios:[{previewPath:'https://media.test/music.wav',resourceId:42}]})
  assert.equal((await check(true)).status,'done');assert.deepEqual(urls,['https://media.test/music.wav'])
})

test('one performer keeps one speaking voice across two wardrobe references',()=>{
  const states=['西装','风衣'].map((state,i)=>({id:'look-'+i,name:'阿文 · '+state,type:'character',shotIds:['s'+i],look:{identity:'阿文',state,order:i+1,wearableIds:[]}}))
  const project={duration:10,assets:states,shots:[{id:'s0',voiceover:'无对白'},{id:'s1',voiceover:'阿文：走吧。'}]}
  const tracks=soundTracks(project)
  assert.equal(tracks.length,2);assert.equal(tracks[1].line,'走吧。')
  project.soundJobs={[tracks[1].key]:{id:'audio',state:'done',mediaKey:'wav',signature:soundSignature(tracks[1])}}
  assert.deepEqual(shotVoices(project,[states[1]],true,project.shots[1]),[{characterId:'look-1',voiceOwnerId:'look-0',imageIndex:1,taskId:'audio'}])
})

test('first spoken lines and mixed audio bindings follow character identity, shot order and edited scripts',()=>{
  const actors=['妈妈','小明'].map((name,i)=>({id:'actor-'+i,type:'character',name,shotIds:['s1','s2']}))
  const project={duration:30,assets:[...actors,{id:'room',type:'scene',style:'温暖明快'}],shots:[
    {id:'s1',voiceover:'无对白，仅环境音。'}, {id:'s2',voiceover:'小明：原台词。',
      review:{prompt:'当前分镜的分段描述：\n本镜对白／旁白：妈妈：“睡得好吗？”小明：“早上好。我要出门了。”\n\n---\n输出约束：旧台词不使用。'}}]}
  const [music,mother,boy]=soundTracks(project)
  assert.equal(mother.line,'睡得好吗？');assert.equal(boy.line,'早上好。我要出门了。')
  assert.equal(music.duration,30);assert.match(music.style,/贝斯/);assert.match(music.style,/全长 30 秒/)
  const refs=[actors[1],actors[0],project.assets[2]]
  assert.throws(()=>shotVoices(project,refs,true,project.shots[1]),/小明/)
  project.soundJobs=Object.fromEntries([mother,boy].map(t=>[t.key,{signature:soundSignature(t),state:'done',mediaKey:t.key,id:t.characterId+'-sound'}]))
  const voices=shotVoices(project,refs,true,project.shots[1])
  const draft='资产图锚定：\n三张参考图\n\n---\n画面'
  const prompt=addVoiceAnchors(draft,refs,voices)
  assert.ok(prompt.includes('{{Mixed 4}} 是 {{Mixed 1}} 的音色参考\n{{Mixed 5}} 是 {{Mixed 2}} 的音色参考\n\n---'))
  assert.equal(stripVoiceAnchors(prompt),draft)
  assert.deepEqual(voices.map(v=>v.taskId),['actor-1-sound','actor-0-sound'])
  project.soundEdits={[boy.key]:{line:'换台词。'}}
  assert.equal(currentSound(project,soundTracks(project)[2]),null)
  assert.throws(()=>shotVoices(project,[actors[0]],true,project.shots[1]),/小明.*缺少人物参考图/)
})

test('the music prompt describes a score and preserves prior playable music and user edits',()=>{
  const angle='利用夜间骑行场景展现风衣的防风与时尚感',visual='美术基调：蓝夜色。光影风格：暖光。饱和度：中低。远近关系：三层景深'
  const p={duration:20,brief:'夜骑风衣',selected:'story',stories:[{id:'story',title:'夜骑',angle}],assets:[{type:'scene',style:visual}],shots:[]}
  const oldStyle=angle+'。'+visual
  const music=soundTracks(p)[0]
  for(const term of ['100 BPM','低音合成器','切分电子鼓','全长 20 秒','无歌词'])assert.ok(music.style.includes(term))
  assert.doesNotMatch(music.style,/美术基调|饱和度|景深|暖光/)
  const job={state:'done',mediaKey:'original.wav',signature:soundSignature({...music,style:oldStyle})}
  p.soundJobs={music:job}
  assert.equal(currentSound(p,music),job)
  p.soundEdits={music:{style:oldStyle}};assert.equal(soundTracks(p)[0].style,music.style)
  p.soundEdits.music.style='小编制爵士，刷奏军鼓。'
  const edited=soundTracks(p)[0];assert.equal(edited.style,p.soundEdits.music.style);assert.equal(currentSound(p,edited),null)
  delete p.soundEdits
  p.brief='背景音乐：爵士钢琴与低音提琴，三拍子。夜骑广告。'
  assert.match(soundTracks(p)[0].style,/爵士钢琴与低音提琴，三拍子/)
})

test('LibTV audio preparation, confirmed durable runs, audio download and downstream MAGI-2 voice nodes',async t=>{
  const root=await mkdtemp(join(tmpdir(),'frame-audio-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const projectId=randomUUID(),board=randomUUID(),nodes=new Map(),runs=[]
  let volume=1.3,audioOrder=true
  const submissions=[]
  let canvasUrl
  const read=(args,flag)=>args[args.indexOf(flag)+1]
  const run=async args=>{
    if(args[0]==='account')return {user:{uuid:'personal'}}
    if(args[0]==='project')return {uuid:board}
    if(args[0]==='model')return args[1]==='MAGI-2'?{modality:'video',schema:{modelKey:'magi-2',modelVendor:'SandAI',properties:{modeType:{items:{mixed2video:[]},mixed2videoConfig:{audioMax:5}},resolution:{enum:['1080p']}}}}:
      {modality:'audio',schema:{modelKey:'seed-audio-1.0',config:{audioToolScenes:{music:'Music'}},properties:{vol:{min:.5,max:2}}}}
    if(args[0]==='upload')return {nodeKey:args[1].startsWith('分镜构图参考')?'frame':'image1'}
    if(args[0]==='download'){
      await writeFile(join(read(args,'-o'),'sample.wav'),Buffer.from('524946460400000057415645666d7420','hex'));return {}
    }
    if(args[1]==='create'){
      const nodeKey='node'+nodes.size
      assert.ok(!args.includes('--run'))
      nodes.set(nodeKey,args);return {nodeKey}
    }
    const nodeKey=args[1],made=nodes.get(nodeKey)
    if(nodeKey==='image1')return {nodeKey,data:{url:['https://example.test/person.jpg'],resourceMeta:{items:[{kind:'image',width:2816,height:1584}]}}}
    if(nodeKey==='frame')return {nodeKey,data:{url:['https://example.test/shot.png'],resourceMeta:{items:[{kind:'image',width:1080,height:1920}]}}}
    assert.ok(made)
    if(args.includes('-u')){
      assert.ok(!args.some(value=>value.startsWith('taskInfo=')))
      const url=args.find(value=>value.startsWith('url='))
      if(url)canvasUrl=JSON.parse(url.slice(4))
      return {nodeKey}
    }
    if(args.includes('--run')){runs.push(nodeKey);return {}}
    if(args.includes('--prompt'))made[made.indexOf('--prompt')+1]=read(args,'--prompt')
    const params=made.includes('model=MAGI-2')?{model:'magi-2',modeType:'mixed2video',imageList:[{nodeId:'image1',url:'https://example.test/person.jpg'},{nodeId:'frame',url:'https://example.test/shot.png'}],audioList:[{nodeId:'node1',url:'https://example.test/media'}],
      imageListOrder:['image1','frame'],
      mixedListOrder:audioOrder?['image1','frame','node1']:['node1','frame','image1'],settings:{resolution:'1080p',duration:5,ratio:'9:16'}}:
      {model:'seed-audio-1.0',scene:made.includes('scene=Music')?'Music':'',advancedSettings:{voice_setting_vol:volume,force_instrumental:1}}
    return {nodeKey,data:{params:{...params,prompt:read(made,'--prompt')},url:runs.includes(nodeKey)?['https://example.test/media']:[],resourceMeta:{items:[{kind:'audio',durationSec:3.28}]}}}
  }
  const requestVideo=async(action,body)=>{
    if(action==='progress'){
      assert.deepEqual(body.taskIds,['remote-5'])
      return {progresses:[{taskId:'remote-5',status:2,taskResult:JSON.stringify({videos:[{videoUrl:'https://example.test/done.mp4'}]})}]}
    }
    assert.equal(action,'create')
    submissions.push(body)
    return {taskId:'remote-5'}
  }
  let rpc=magiService(root,run,undefined,requestVideo)
  const prepare=(action,id,input)=>rpc({action,requestId:id,input:{projectId,projectName:'测试',...input}})
  const call=(action,taskId,extra={})=>rpc({action,input:{taskId,...extra}})
  const music=randomUUID(),voice=randomUUID(),video=randomUUID()
  await prepare('libtvAudioPrepare',music,{kind:'music',style:'轻快的钢琴',context:'饱和度：中低；高光在路面',duration:30,name:'背景音乐'})
  const speech={kind:'voice',referenceOnly:true,style:'温柔轻声',line:'早安。',characterId:'child',name:'小孩'}
  await prepare('libtvAudioPrepare',voice,speech);await prepare('libtvAudioPrepare',voice,speech)
  assert.equal(nodes.size,2);assert.equal(runs.length,0)
  assert.ok(nodes.get('node0').includes('vol=1.3')&&nodes.get('node0').includes('scene=Music'))
  assert.match(read(nodes.get('node0'),'--prompt'),/30 秒/)
  assert.equal(read(nodes.get('node0'),'--prompt').split('\n')[0],creativeRoles.music)
  assert.equal(read(nodes.get('node1'),'--prompt').split('\n')[0],creativeRoles.voice)
  assert.match(read(nodes.get('node0'),'--prompt'),/轻快的钢琴/);assert.doesNotMatch(read(nodes.get('node0'),'--prompt'),/饱和度|高光在路面/)
  assert.match(read(nodes.get('node1'),'--prompt'),/温柔轻声.*\n台词：“早安。”/)
  await assert.rejects(call('libtvAudioRun',voice),{status:409})
  volume=1;await assert.rejects(call('libtvAudioRun',voice,{confirmed:true}),/音量/);volume=1.3
  await call('libtvAudioRun',voice,{confirmed:true});await call('libtvAudioRun',voice,{confirmed:true})
  assert.equal(runs.length,1);assert.equal((await call('libtvAudioStatus',voice)).status,'done')
  const file=await call('libtvAudioFile',voice);assert.equal(file.contentType,'audio/wav');await file.cleanup()
  const input={references:[{id:'child',type:'character',name:'小孩',image:'data:image/jpeg;base64,/9j/2Q=='}],reviewedAssetIds:['child'],
    storyboardReference:{id:'storyboard-shot1',name:'分镜构图参考',image:'data:image/jpeg;base64,/9j/AA=='},
    prompt:'资产图锚定：\n{{Mixed 2}} 是 {{Mixed 1}} 的音色参考\n\n---\n\n本镜对白：小孩：“该出发了！”',duration:5,ratio:'9:16',voices:[{characterId:'child',imageIndex:1,taskId:music}]}
  await assert.rejects(prepare('libtvPrepare',video,input),/该角色/)
  input.voices[0].taskId=voice
  await prepare('libtvPrepare',video,input)
  assert.deepEqual(nodes.get('node2').slice(-6),['--left','image1','--left','frame','--left','node1'])
  audioOrder=false;await assert.rejects(call('libtvRun',video,{confirmed:true}),/资产顺序/)
  audioOrder=true
  assert.equal((await call('libtvRun',video,{confirmed:true})).status,'submitted')
  rpc=magiService(root,run,undefined,requestVideo)
  await call('libtvRun',video,{confirmed:true})
  assert.deepEqual(runs,['node1'])
  assert.equal(submissions.length,1)
  const [sent]=submissions
  assert.equal(sent.provider,'SandAI')
  assert.equal(sent.requestId,video)
  assert.deepEqual(sent.metadata,{node_id:'node2',project_id:board})
  const [first]=sent.params.prompt.split(/\n\s*---\s*\n/)
  assert.match(first,/^资产图锚定：/)
  assert.match(first,/角色 小孩 的参考图是 \{\{Mixed 1\}\}/)
  assert.match(first,/分镜构图参考 \{\{Mixed 2\}\}/)
  assert.match(first,/\{\{Mixed 3\}\} 是 \{\{Mixed 1\}\} 的音色参考/)
  assert.match(sent.params.prompt,/该出发了/)
  assert.doesNotMatch(sent.params.prompt,/早安/)
  assert.doesNotMatch(sent.params.prompt,/国际4A水准|为本镜确定一个值得停留的画面/)
  assert.match(sent.params.prompt,/分镜构图参考 \{\{Mixed 2\}\}.*产品和角色外观以各自的原资产图为准/)
  assert.deepEqual(sent.params.imageListV2,[{url:'https://example.test/person.jpg',width:2816,height:1584},{url:'https://example.test/shot.png',width:1080,height:1920}])
  assert.deepEqual(sent.params.audioListV2,[{url:'https://example.test/media',duration:3.28}])
  assert.deepEqual(sent.params.mixedList,[{type:'image',url:'https://example.test/person.jpg'},{type:'image',url:'https://example.test/shot.png'},{type:'audio',url:'https://example.test/media',duration:3.28}])
  assert.equal((await call('libtvStatus',video)).status,'done')
  assert.deepEqual(canvasUrl,['https://example.test/done.mp4'])
  const narration=randomUUID(),line='夜风起。夜途，陪你回家。'
  await prepare('libtvAudioPrepare',narration,{kind:'narration',name:'全片旁白',duration:20,line,style:'温暖平静'})
  const narrationNode=nodes.get('node3')
  assert.ok(read(narrationNode,'--prompt').endsWith(line));assert.match(read(narrationNode,'--prompt'),/一次|一遍/)
  assert.equal(read(narrationNode,'--prompt').split('\n')[0],creativeRoles.voice)
  assert.equal(read(narrationNode,'--prompt').split(line).length,2);assert.match(read(narrationNode,'--prompt'),/读法：温暖平静/)
  const invalid={kind:'narration',name:'全片旁白',duration:20,line}
  await assert.rejects(prepare('libtvAudioPrepare',randomUUID(),{...invalid,style:'前半加快，重读“陪你回家”。'}),/原词原句/)
  await assert.rejects(prepare('libtvAudioPrepare',randomUUID(),{...invalid,style:'平静',line:line+line}),/重复/)
  await assert.rejects(prepare('libtvAudioPrepare',randomUUID(),{...invalid,style:'平静',line:'好'.repeat(1999)}),/输入上限/)
  assert.ok(narrationNode.includes('vol=1.3')&&narrationNode.includes('force_instrumental=0'))
  await call('libtvAudioRun',narration,{confirmed:true})
  assert.equal((await call('libtvAudioStatus',narration)).status,'done')
  input.voices[0].taskId=narration
  await assert.rejects(prepare('libtvPrepare',randomUUID(),input),/角色/)
  const sample={kind:'narration',referenceOnly:true,name:'旁白音色参考',line:'抬头，感受清晨的第一束光。',style:'采用沉稳的纪录片男声，中低声区饱满，前段语速舒缓、音量适中，让每个重音自然落在节拍上，末尾稍留余韵。'}
  assert.ok(sample.style.length>32)
  const atLimit=sample.style.padEnd(100,'轻')
  assert.equal(narrationStyleIssue(atLimit,sample.line),'')
  await assert.rejects(prepare('libtvAudioPrepare',randomUUID(),{...sample,style:atLimit+'声'}),/100 字/)
  for(const kind of ['voice','narration']){
    await assert.rejects(prepare('libtvAudioPrepare',randomUUID(),{...sample,kind,characterId:'child',line:'长'.repeat(21)}),/20 字/)
  }
  await prepare('libtvAudioPrepare',randomUUID(),sample)
  const audition=read(nodes.get('node4'),'--prompt')
  assert.match(audition,/专业广告配音员.*TVC 画外旁白的单人干声试音/)
  assert.ok(audition.includes('声音与表演：'+sample.style))
  assert.equal(audition.split(sample.line).length,2)
  assert.ok(audition.endsWith('台词：“'+sample.line+'”'))
  assert.doesNotMatch(audition,/全片\d+秒|末句靠近片尾|按自然语速|首尾留自然气口/)
})

test('MAGI voice payload keeps the canvas chip order when audio precedes or separates images',async()=>{
  const ref=nodeId=>({nodeId,url:'https://media.example/'+nodeId})
  const params={imageList:['scene','actor'].map(ref),audioList:[ref('voice')],mixedListOrder:['scene','voice','actor'],
    prompt:'场景 {{Mixed 1}}；{{Mixed 2}} 是 {{Mixed 3}} 的音色参考'}
  const job={project:'board',node:'shot',modelVendor:'SandAI',duration:5,ratio:'9:16'}
  const read=async([,id])=>({nodeKey:id,data:{url:[ref(id).url],resourceMeta:{items:[id==='voice'?{kind:'audio',durationSec:3}:{kind:'image'}]}}})
  const packet=await mixedVideoRequest(job,params,read,'request')
  assert.equal(packet.params.prompt,params.prompt)
  assert.deepEqual(packet.params.mixedList.map(entry=>entry.url),params.mixedListOrder.map(id=>ref(id).url))
  assert.deepEqual(packet.params.imageListV2.map(entry=>entry.url),params.imageList.map(entry=>entry.url))
  params.mixedListOrder=['scene','actor','actor']
  await assert.rejects(mixedVideoRequest(job,params,read,'request'),/混合资产顺序/)
})
