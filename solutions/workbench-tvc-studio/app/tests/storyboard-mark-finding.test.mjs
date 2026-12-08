import test from 'node:test'
import assert from 'node:assert/strict'
import {storyboardGlobalMarkFinding,storyboardMarkFinding,storyboardMarkIssue} from '../services/storyboard-mark-finding.mjs'

const expected='CALVIN KLEIN JEANS',wrong='CALVIN KELVIN JEANS'
const finding='beats[0].visual 与 cuts[0].visual 中字标错拼为「'+wrong+'」，与商品参考图可见标识「'+expected+'」不符'
const closing='；推近轨迹、4秒时长、侧光与落点可读时间保持不变。'
const frame=word=>({visual:'黑色面料表面，白色「'+word+'」字标在侧光下清晰可见。'})
const draft=()=>({id:'shot-1',beats:[frame(expected)],cuts:[frame(expected)]})
const evidence=()=>[expected]

test('the recorded spelling finding closes only when both named texts depict the reference inscription',()=>{
  const card=draft()
  assert.deepEqual(storyboardMarkFinding(finding+closing,card,evidence),{
    paths:[['beats',0,'visual'],['cuts',0,'visual']],wrong,expected,resolved:true})
  card.beats[0]=frame(wrong)
  assert.equal(storyboardMarkFinding(finding,card,evidence).resolved,false)
  card.beats[0]=frame(expected)
  card.cuts[0].visual+='袖上还出现「'+wrong+'」字标。'
  assert.equal(storyboardMarkFinding(finding,card,evidence).resolved,false)
})

test('spelling evidence is exact, belongs to every cited field, and depicts the physical mark',()=>{
  const card=draft()
  for(const evidenceFor of [()=>[],path=>path[0]==='beats'?['ANOTHER ITEM']:[expected],()=>[expected,wrong],()=>[expected.toLowerCase()]]){
    assert.equal(storyboardMarkFinding(finding,card,evidenceFor),undefined)
  }
  for(const text of [expected,'左胸字标不可见。','左胸没有“'+expected+'”字标。','商品字标为“'+expected+' EXTRA”。',
    '远处招牌上写有「'+expected+'」。','左胸字标「'+expected+'」。画面不显示字标。']){
    card.beats[0].visual=text
    assert.equal(storyboardMarkFinding(finding,card,evidence).resolved,false,text)
  }
  card.beats[0]=frame(expected.toLowerCase())
  assert.equal(storyboardMarkFinding(finding,card,evidence).resolved,false)
})

test('a mixed, unlocated, or different shot finding remains with the reviewer',()=>{
  const card=draft()
  for(const issue of [finding+'；还须交代胸标位置。',finding+'，标识位置也与原图不符。',finding+'；4秒时长应缩成3秒。',
    '推近时间不足。'+finding,'另一个商品的'+finding,'第 2 镜：'+finding,'故事中'+finding,
    finding.replace('beats[0].visual','beats[0].visual 和缺失的前景'),finding.replace('cuts[0].visual','cuts[8].visual')]){
    assert.equal(storyboardMarkFinding(issue,card,evidence),undefined,issue)
  }
  assert.equal(storyboardMarkFinding('第 1 镜：'+finding,card,evidence).resolved,true)
})

test('the source inscription may contain punctuation and the wrong spelling may be a prefix',()=>{
  const expected='N.0;1',wrong='N.0',field='胸前字标“N.0;1”清晰可见。'
  const issue='cuts[12].visual 的字标误写为 "N.0"，应改为 "N.0;1"。'
  const shot={cuts:Array.from({length:13},()=>({visual:field}))}
  assert.deepEqual(storyboardMarkFinding(issue,shot,()=>[expected]),{
    paths:[['cuts',12,'visual']],wrong,expected,resolved:true})
  shot.cuts[12].visual+='，标识“N.0”也可见。'
  assert.equal(storyboardMarkFinding(issue,shot,()=>[expected]).resolved,false)
})

test('a structured finding round-trips paths and inscription punctuation without adding any other obligation',()=>{
  const expected='ST.「北」;1',wrong='ST.「北」;2'
  const paths=[['direction','detail'],['visual']]
  const issue=storyboardMarkIssue({paths,wrong,expected})
  const text='字标『'+expected+'』清晰可见。'
  assert.deepEqual(storyboardMarkFinding(issue,{visual:text,direction:{detail:text}},()=>[expected]),{paths,wrong,expected,resolved:true})
  for(const value of [
    {paths:[['beats[0].visual 与 cuts[8].visual']],wrong,expected},
    {paths:[['cuts',-1,'visual']],wrong,expected},
    {paths:[['beats','0','visual']],wrong,expected},
    {paths:[['__proto__','visual']],wrong,expected},
    {paths:[['visual']],wrong:wrong+'\n另有时长问题',expected},
    {paths:[['visual']],wrong,expected:wrong},
    {paths:[['visual']],wrong,expected,also:'时长不足'}
  ])assert.equal(storyboardMarkIssue(value),undefined)
})

test('string and single-path reports resolve only to exact supported fields',()=>{
  const canonical=paths=>storyboardMarkIssue({paths,wrong,expected})
  assert.equal(canonical(['cuts[0].visual','beats[0].visual']),canonical([['cuts',0,'visual'],['beats',0,'visual']]))
  for(const path of ['cuts[0].visual',['cuts',0,'visual']]){
    assert.equal(storyboardMarkIssue({path,wrong,expected}),canonical([['cuts',0,'visual']]))
    assert.equal(canonical(path),canonical([['cuts',0,'visual']]))
  }
  for(const path of [' 与 visual','shots[0].visual','cuts[0].visual 与 cuts[1].visual','toString']){
    assert.equal(storyboardMarkIssue({path,wrong,expected}),undefined)
  }
})

const wholeCardIssue='商品字标拼写错误：分镜原文写为「'+wrong+'」，与商品参考图左胸实际印字「'+expected+'」不一致；需逐字改为原图准确拼写。其余硬性条件（景别、侧光、推近落点、旁白、时长4秒）均保留。'
const listedIssue='初稿正文与分镜画面中商品字标存在拼写硬伤：原文写为「'+wrong+'」，而商品参考图左胸实际印字为「'+expected+'」。现按原图拼写逐字修正 visual、beats[0].visual、cuts[0].visual、stillPrompt 及分段描述中的字标文字；景别、侧光掠射、慢速推近落点、4秒时长与旁白均保留。'
const wholeCardWithRetainedFields='商品字标拼写硬伤：初稿多处写为「'+wrong+'」，品牌参考图左胸实际印字为「'+expected+'」。现按原图逐字修正，景别、侧光、慢速推近落点、4秒时长与旁白均保留。'
test('whole-card and field-list prose reports close only on photographed evidence and absence of the alleged spelling everywhere',()=>{
  const shot={...draft(),...frame(expected),stillPrompt:frame(expected).visual}
  for(const issue of [wholeCardIssue,listedIssue,wholeCardWithRetainedFields]){
    const result=storyboardGlobalMarkFinding(issue,shot,evidence)
    assert.equal(result.resolved,true)
    assert.equal(result.paths.length,4)
    assert.equal(storyboardGlobalMarkFinding(issue,{...shot,voiceover:wrong},evidence),undefined)
    assert.equal(storyboardGlobalMarkFinding(issue,shot,path=>path[0]==='beats'?[]:[expected]),undefined)
    assert.equal(storyboardGlobalMarkFinding(issue,shot,()=>[]),undefined)
    for(const extra of ['必须修正侧光。','字标颜色错误。','需将左胸字标移至右胸。','产品正文也要修改。','4秒时长需缩短。']){
      assert.equal(storyboardGlobalMarkFinding(issue+extra,shot,evidence),undefined,extra)
    }
  }
  assert.equal(storyboardGlobalMarkFinding(wholeCardWithRetainedFields.replace('景别、','还须补光，景别、'),shot,evidence),undefined)
  assert.equal(storyboardGlobalMarkFinding(listedIssue,{...shot,stillPrompt:'黑色绗缝面料。'},evidence),undefined)
  assert.equal(storyboardGlobalMarkFinding(listedIssue.replace('cuts[0].visual','cuts[1].visual'),shot,evidence),undefined)
})
