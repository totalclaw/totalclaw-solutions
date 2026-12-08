import assert from 'node:assert/strict'
import test from 'node:test'
import {currentSound,isLegacyNarrationStyle,narrationAuditionStyle,narrationDirection,shotVoices,soundSignature,soundTracks} from '../public/soundtrack.mjs'
import {narrationStyleIssue} from '../public/narration-delivery.mjs'

const oldStyle='吐字清晰，节奏自然，尾句放慢'
const previousEarbudStyle='声音放近，像只说给一个人听，前半句轻带，后半句稍稍落稳'
const previousStudioStyle='中低声区，音色温润，重音轻落，句尾干净收住'
const line='自在入耳，从容随行。'

function project(brief){
  return {brief,duration:15,assets:[],shots:[{id:'first',voiceover:'旁白：'+line}]}
}
const narrator=p=>soundTracks(p).find(spec=>spec.kind==='narration')

test('instant narrator directions follow the actual creative and leave short lines in one phrase',()=>{
  const hearing=project('无线耳机 TVC，卖点是佩戴舒适。'),race=project('跑鞋 TVC，最后十米冲刺。')
  const near=narrator(hearing).style,energetic=narrator(race).style
  assert.match(near,/中性声线.*音色温润.*句尾干净收住/u)
  assert.match(energetic,/起音结实.*核心词加重/u)
  assert.equal(narrationStyleIssue(near,line),'')
  assert.equal(narrationStyleIssue(energetic,line),'')
  hearing.shots[0].voiceover='旁白：听见了。'
  assert.doesNotMatch(narrator(hearing).style,/前半句|后半句/u)
  assert.equal(narrationStyleIssue(narrator(hearing).style,'听见了。'),'')
  assert.equal(narrationAuditionStyle({brief:'跑鞋片。旁白读法：低声说，稍停后干脆收住，画面切至鞋底。'},line),'低声说，稍停后干脆收住')
  hearing.stories=[{id:'chosen',angle:'用最后十米冲刺的脚步逐渐加速。'}]
  hearing.selected='chosen'
  hearing.shots[0].voiceover='旁白：'+line
  assert.equal(narrator(hearing).style,energetic)
})

test('each creative has an actionable studio read within the audition field limit',()=>{
  for(const brief of ['冲刺','活泼','亲情','耳机','香水','未来科技','陈酿白酒','产品展示']){
    for(const sample of [line,'听见了。']){
      const style=narrationAuditionStyle(project(brief),sample)
      assert.ok(style.length<=100)
      assert.equal(narrationStyleIssue(style,sample),'')
      assert.match(style,/声区|音色/u)
      assert.match(style,/重音|加重|字头|短停|收|落稳|重点词/u)
      assert.doesNotMatch(style,/像|打气|分享|卖个关子/u)
      assert.equal(isLegacyNarrationStyle(style),false)
    }
  }
})

test('professional casting follows the creative, uploaded product and explicit voice request',()=>{
  const style=brief=>narrationAuditionStyle(project(brief),line)
  assert.match(style('硬核科技产品纪录片，女性在画面里操作设备'),/男声.*纪录片旁白.*探索感/u)
  assert.match(style('母婴产品，父亲为孩子整理衣服'),/女声.*语速平稳从容.*信任感/u)
  assert.match(style('母婴产品，旁白采用男声'),/^男声.*信任感/u)
  assert.match(style('芯片纪录片，女性纪录片旁白'),/^女声.*纪录片旁白/u)
  assert.match(style('芯片纪录片，配音风格：女声'),/^女声.*纪录片旁白/u)
  assert.match(style('耳机广告，活泼俏皮'),/音色明亮.*语速稍快/u)
  assert.match(narrationAuditionStyle({...project('为图1拍一支广告'),briefPhotos:[{kind:'product',name:'婴儿奶瓶'}]},line),/女声.*信任感/u)
  const requested='温和的女声，音色柔美温暖，语速平稳从容，音量适中，带有亲和力和信任感，重点词落得轻而清楚'
  assert.ok(requested.length>32)
  assert.equal(style('旁白风格：'+requested+'。人物侧身入画。'),requested)
})

test('voice direction follows current narrator lines and excludes silent shots and on-camera dialogue',()=>{
  const p=project('运动耳机 TVC')
  p.shots.push({id:'second',voiceover:'旁白：旧文案。',promptDraft:{text:'本镜对白／旁白：无旁白，仅环境音。'}},
    {id:'third',voiceover:'人物：“你好。”；旁白：听见现在。'})
  assert.deepEqual(narrationDirection(p).narratorLines,[line,'听见现在。'])
})

test('only unrecorded automatic defaults upgrade; manual drafts and their deliberate empty fields survive',()=>{
  const p=project('耳机 TVC')
  for(const retired of [oldStyle,previousEarbudStyle,previousStudioStyle]){
    p.soundEdits={narration:{referenceOnly:true,line,style:retired}}
    assert.equal(narrator(p).style,narrationAuditionStyle(p,line))
    assert.equal(narrator(p).line,line)
    p.soundEdits.narration.userEdited=true
    assert.equal(narrator(p).style,retired)
  }
  p.soundEdits.narration.style=''
  assert.equal(narrator(p).style,'')
})

test('an existing or in-flight audition retains its original performance and binding on reload',()=>{
  for(const state of ['submitted','done']){
    const p=project('耳机 TVC')
    const oldSpec={...narrator(p),style:previousEarbudStyle}
    const job={id:'narrator-take',state,signature:soundSignature(oldSpec),...(state==='done'&&{mediaKey:'take.wav'})}
    p.soundJobs={narration:job}
    for(const saved of [undefined,{narration:{referenceOnly:true,line,style:previousEarbudStyle}}]){
      p.soundEdits=saved
      assert.deepEqual(narrator(p),oldSpec)
      assert.equal(currentSound(p,narrator(p)),job)
      if(state==='done')assert.deepEqual(shotVoices(p,[],true,p.shots[0]),[{kind:'narration',taskId:'narrator-take'}])
    }
  }
})
