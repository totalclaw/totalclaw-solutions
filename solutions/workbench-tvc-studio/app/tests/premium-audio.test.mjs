import test from 'node:test'
import assert from 'node:assert/strict'
import {highEndCategory} from '../public/creative-category.mjs'
import {cleanPremiumAudio,effectsOnly,offscreenNarration} from '../public/premium-audio.mjs'
import {soundTracks,soundSignature} from '../public/soundtrack.mjs'
import {applyReviews,magiVideoPrompt,premiumPromptNarrationMode,reviewInput,saveVideoPrompt,videoPrompt,withReviewedShotAudio} from '../public/video-prompts.mjs'
import {reviewVideoPrompts} from '../services/prompt-review.mjs'
import {generateShotDirections} from '../services/writer.mjs'

test('shortening two narration passages updates a saved timeline around its character dialogue',()=>{
  const before='旁白：手心轻轻握住杯子，杯沿微微发亮。\n林莎：早。\n画外音：窗外的晨光落在釉面上。'
  const after='旁白：暖在手心。\n林莎：早。\n画外音：釉面映光。'
  const edit='画面：林莎转身。\n本镜对白／旁白：'+before+'\n画外旁白：用户另写的收尾。'
  assert.equal(withReviewedShotAudio(edit,{voiceover:before},{voiceover:after}),edit.replace(before,after))
})

test('collapsing a saved card delivers the new narration once and preserves dialogue and visual copy',()=>{
  const before='旁白（轻声）：“贴耳。”\n林莎：出发吧。\n画外音：“走动也稳。”'
  const after='旁白（轻声）：走动时依然贴耳。\n林莎：出发吧。'
  const actor={id:'lin',type:'character',name:'林莎',shotIds:['earbuds']}
  const s={id:'earbuds',duration:5,title:'试戴',visual:'林莎走过窗边。',voiceover:after}
  const project={duration:5,creativeCategory:'剧情广告',assets:[actor],shots:[s]}
  const scene='当前分镜的分段描述：\n画面：林莎走过窗边，侧头望向镜头。'
  for(const prefix of ['', '本镜对白／旁白：']){
    const saved=[prefix+'画外旁白：贴耳。',prefix+'林莎：出发吧。',prefix+'画外旁白：走动也稳。'].join('\n')
    for(const original of ['本镜对白／旁白：'+before,saved]){
      const text=withReviewedShotAudio(scene+'\n'+original,{voiceover:before},s)
      s.promptDraft={assetIds:[],text}
      const delivered=magiVideoPrompt(videoPrompt(project,s,[]),[],true)
      assert.deepEqual(delivered.match(/^画外旁白：.*$/gmu),['画外旁白：走动时依然贴耳。'])
      assert.deepEqual(delivered.match(/^林莎：.*$/gmu),['林莎：出发吧。'])
      assert.ok(delivered.includes('画面：林莎走过窗边，侧头望向镜头。'))
    }
    const custom=scene+'\n'+saved.replace('贴耳。','我自己的旁白。')
    assert.equal(withReviewedShotAudio(custom,{voiceover:before},s),custom)
  }
  const wrapped='旁白：贴耳。\n走动也稳。'
  assert.equal(withReviewedShotAudio(scene+'\n本镜对白／旁白：'+wrapped,{voiceover:wrapped},{voiceover:'旁白：轻轻贴耳。'}),
    scene+'\n本镜对白／旁白：旁白：轻轻贴耳。')
})

test('a single sparse card that covers the opening and ending speaks its line once',()=>{
  const p=showcase(),s=p.shots[0]
  p.brief='高端创意产品展示，仅片头和片尾有旁白。'
  const delivered=videoPrompt(p,s,[])
  assert.deepEqual(delivered.match(/^画外旁白：.*$/gmu),['画外旁白：肩线，勾勒轮廓。'])
  assert.match(delivered,/只在本镜末段朗读/)
  assert.doesNotMatch(delivered,/第一句在开头/)
})

test('timing an old premium card honors a silent brief before any narration rewrite',async t=>{
  const old={id:'old',title:'袖口',visual:'袖口随动作展开。',duration:4,narrationOnly:true,voiceover:'旁白：'+'袖口随抬手展开，轻盈贴合手腕。'.repeat(5)}
  const writer=t.mock.method(globalThis,'fetch',async()=>{throw Error('This quiet shot needs no model call')})
  const {directions}=await generateShotDirections({apiKey:'test',brief:'高端创意产品展示，全片无旁白。',brandMarkSource:'',story:{title:'袖口',script:old.visual},shots:[old]})
  assert.deepEqual(directions,[{id:'old',voiceover:'无旁白'}])
  assert.equal(writer.mock.callCount(),0)
})

const shot=()=>({id:'jacket',duration:5,title:'肩线',visual:'模特转身，轻声说：“跟我走。”',voiceover:'模特：跟我走。；画外旁白：肩线，勾勒轮廓。',sound:'布料摩擦，钢琴配乐渐入。'})
const showcase=()=>({duration:5,creativeCategory:highEndCategory,shots:[shot()],assets:[]})

test('the premium voice field requires a separate narrator and keeps the complete authored sentence',()=>{
  assert.equal(offscreenNarration('本镜对白／旁白：人物对白：太暖了！；旁白（平静）：一针一线；织出轮廓。'),'一针一线；织出轮廓。')
  for(const input of ['人物：太暖了。','内心独白：太暖了。','旁白（模特内心）：太暖了。','画外音（主角）：太暖了。','旁白：许琳：太暖了。','无旁白'])assert.equal(offscreenNarration(input),'')
  assert.equal(effectsOnly('音效：金属扣响，背景音乐渐入；模特：太暖了，我喜欢。'),'金属扣响')
  assert.equal(effectsOnly('静音'),'静音')
  assert.equal(offscreenNarration('无对白，旁白：轻一点。'),'轻一点。')
  const clean=cleanPremiumAudio('林莎：‘我来了’\n画面：模特面向镜头介绍产品，指尖掠过衣领。模特张嘴说话。\n包装文字：“晚安”\n品牌字样：ABC\n角色：女主的参考图是 {{Mixed 1}}。')
  assert.doesNotMatch(clean,/我来了|介绍产品|张嘴说话/)
  assert.match(clean,/指尖掠过衣领/)
  assert.match(clean,/包装文字：“晚安”\n品牌字样：ABC\n角色：女主的参考图是 \{\{Mixed 1\}\}/)
})

test('both video channels and legacy cached reviews receive the premium sound mix, while other categories retain dialogue',()=>{
  const p=showcase(),s=p.shots[0]
  for(const legacy of [false,true]){
    if(legacy)s.review={version:1,assetIds:[],prompt:'画面：模特转身，轻声说：“跟我走。”\n音效：布料摩擦，钢琴配乐渐入。\n本镜对白／旁白：'+s.voiceover+'\n配乐：钢琴独奏'}
    for(const prompt of [videoPrompt(p,s),videoPrompt(p,s,[],false),magiVideoPrompt(videoPrompt(p,s),[],true)]){
      assert.equal(premiumPromptNarrationMode(prompt),'shot')
      assert.match(prompt,/画外旁白：肩线，勾勒轮廓。/)
      assert.match(prompt,/音效：布料摩擦/)
      assert.doesNotMatch(prompt,/跟我走|钢琴|轻声说/)
    }
  }
  p.creativeCategory='剧情广告'
  assert.match(videoPrompt(p,s),/钢琴独奏/)
  assert.equal(premiumPromptNarrationMode(videoPrompt(p,s)),'shot')
})

test('a narrator reference is linked in the speaking shot and changing visuals while speech is off preserves the authored line',()=>{
  const p=showcase(),s=p.shots[0]
  const track=soundTracks(p).find(t=>t.kind==='narration')
  p.soundJobs={narration:{id:'narrator',state:'done',signature:soundSignature(track),mediaKey:'narration.mp3'}}
  let text=videoPrompt(p,s)
  assert.equal(premiumPromptNarrationMode(text),'shot')
  assert.match(text,/\{\{Mixed 1\}\} 是旁白的音色参考/)
  assert.match(text,/画外旁白：肩线，勾勒轮廓。/)
  const guide=text.split('\n').find(line=>line.startsWith('旁白表演：'))
  assert.match(guide,/旁白试听.*轻重和气口.*本镜句意.*停顿.*省略试音文案/u)
  assert.ok(magiVideoPrompt(text,[],true).includes(guide))
  assert.ok(!videoPrompt(p,s,[],false).includes(guide))
  saveVideoPrompt(p,s,text.replace('模特转身','模特侧身'))
  assert.ok(!s.promptDraft.text.includes(guide))
  assert.equal(videoPrompt(p,s).split(guide).length,2)
  p.exportTracks={narration:false}
  text=videoPrompt(p,s)
  assert.equal(premiumPromptNarrationMode(text),'off')
  assert.ok(!text.includes(guide))
  assert.doesNotMatch(text,/肩线，勾勒轮廓|跟我走/)
  saveVideoPrompt(p,s,text.replace('画面：模特侧身','画面：模特缓慢转身'))
  p.exportTracks.narration=true
  text=videoPrompt(p,s)
  assert.equal(premiumPromptNarrationMode(text),'shot')
  assert.match(text,/模特缓慢转身/)
  assert.match(text,/画外旁白：肩线，勾勒轮廓/)
  p.narrationDisabled=true
  assert.equal(premiumPromptNarrationMode(videoPrompt(p,s)),'off')
  assert.doesNotMatch(videoPrompt(p,s),/肩线，勾勒轮廓|跟我走/)
  p.narrationDisabled=false
  s.promptDraft.text='画面：无声转身。\n人物对白：仍然保暖。\n配乐：浪漫钢琴曲'
  assert.equal(premiumPromptNarrationMode(videoPrompt(p,s)),'off')
  assert.doesNotMatch(videoPrompt(p,s),/仍然保暖|钢琴曲/)
})

test('a character reference alone supplies no narrator direction in mixed or dialogue-only shots',()=>{
  const lin={id:'lin',name:'林莎',type:'character',shotIds:['s1']}
  const s={id:'s1',duration:4,title:'门口',visual:'林莎拿起外套。',voiceover:'林莎：走吧。\n旁白：暖意相随。'}
  const p={duration:4,assets:[lin],shots:[s]}
  const actor=soundTracks(p).find(t=>t.kind==='voice')
  p.soundJobs={[actor.key]:{id:'audio-lin',state:'done',mediaKey:'actor.wav',signature:soundSignature(actor)}}
  let prompt=videoPrompt(p,s,[lin])
  assert.ok(prompt.includes('的音色参考')&&prompt.includes('画外旁白：暖意相随。'))
  assert.doesNotMatch(prompt,/旁白表演：/)
  s.voiceover='林莎：走吧。'
  prompt=videoPrompt(p,s,[lin])
  assert.match(prompt,/音色参考仅用于还原说话者的声音特征/)
  assert.match(prompt,/林莎：走吧。/)
  assert.doesNotMatch(prompt,/旁白表演：|画外旁白：/)
})

test('cached video reviews cannot silence, reword or add storyboard narration against the selected source',()=>{
  const p=showcase(),s=p.shots[0]
  for(const stale of ['','\n画外旁白：旧方案的广告语。']){
    s.review={version:1,assetIds:[],prompt:'画面：侧光落在肩线。\n音效：布料轻响。'+stale}
    const delivered=magiVideoPrompt(videoPrompt(p,s),[],true)
    assert.equal(premiumPromptNarrationMode(delivered),'shot')
    assert.equal(delivered.match(/^画外旁白：.+$/gmu)?.join(''),'画外旁白：肩线，勾勒轮廓。')
  }
  s.promptDraft={assetIds:[],text:'画面：镜头移到衣领。\n画外旁白：让光停留。'}
  assert.match(videoPrompt(p,s),/^画外旁白：让光停留。$/mu)
  s.promptDraft.text='画面：只见衣领。'
  assert.equal(premiumPromptNarrationMode(videoPrompt(p,s)),'off')
  delete s.promptDraft
  s.voiceover='无旁白'
  assert.equal(premiumPromptNarrationMode(videoPrompt(p,s)),'off')
})

test('reviewed sound and narration reach the video prompt without replacing custom words or photographed lettering',()=>{
  const p=showcase(),s=p.shots[0]
  Object.assign(s,{voiceover:'旁白：vivo真无线耳机，静享每一刻。 vivo。',sound:'盖轴轻响。 vivo。',
    beats:[{visual:'充电仓入画。',sound:'电子音。 vivo。'}]})
  const checked={voiceover:'旁白：真无线耳机，静享每一刻。',sound:'盖轴轻响。',beats:[{...s.beats[0],sound:'电子音。'}]}
  const custom='画面：镜头停在盒盖正面的小字 vivo。'
  for(const raw of [true,false]){
    const old=raw?'本镜对白／旁白：'+s.voiceover:'画外旁白：vivo真无线耳机，静享每一刻。 vivo。'
    const noise=raw?'音效：电子音。 vivo。':'音效：电子音，vivo'
    const text=[custom,noise,old,'音效：我改写的开盖音。'].join('\n')
    const updated=withReviewedShotAudio(text,s,checked)
    const shot={...s,...checked,promptDraft:{assetIds:[],text:updated}}
    for(const deliver of [videoPrompt(p,shot,[],false),magiVideoPrompt(videoPrompt(p,shot,[],false),[],false)]){
      assert.ok(deliver.includes(custom))
      assert.match(deliver,/^画外旁白：真无线耳机，静享每一刻。$/mu)
      assert.match(deliver,/^音效：电子音$/mu)
      assert.match(deliver,/^音效：我改写的开盖音$/mu)
    }
    const manual=text.replace(old,'画外旁白：留给自己的片刻。')
    const edited={...s,...checked,promptDraft:{assetIds:[],text:withReviewedShotAudio(manual,s,checked)}}
    assert.match(videoPrompt(p,edited,[],false),/^画外旁白：留给自己的片刻。$/mu)
  }
})

test('review of an edited legacy premium prompt retains the product instead of reinstating character dialogue or score',async()=>{
  const p=showcase(),s=p.shots[0]
  s.promptDraft={assetIds:[],text:'画面：音乐盒的盖子打开，音乐盒侧面印着“对话”。\n音效：盖子咔嗒声，弦乐渐强\n画外旁白：看见细节。\n对白：我喜欢。\n配乐：圆舞曲'}
  const {reviews}=await reviewVideoPrompts(reviewInput(p),async(_options,rules,input,_budget,validate)=>{
    assert.match(rules,/全程不说话/)
    const [target]=input.targets
    assert.doesNotMatch(target.draft,/圆舞曲|弦乐渐强|我喜欢/)
    assert.ok(!target.editableLines.some(line=>line.label==='画外旁白'))
    return validate({shots:[{id:s.id,subjects:[],emptyReason:'只取虚焦纹理',patches:[]}]})
  })
  applyReviews(p,reviews)
  const result=videoPrompt(p,s)
  assert.match(result,/音乐盒的盖子打开/)
  assert.match(result,/音效：盖子咔嗒声/)
  assert.match(result,/画外旁白：看见细节。/)
  assert.doesNotMatch(result,/圆舞曲|弦乐渐强|我喜欢/)
})
