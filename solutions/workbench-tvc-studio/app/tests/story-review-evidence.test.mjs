import assert from 'node:assert/strict'
import test from 'node:test'
import {checkSceneEvidence,sceneEvidenceCandidates,sceneReviewExcerpts,storyReviewOutcome} from '../services/story-review.mjs'

test('review errors without a verdict or finding cannot be released as editorial advice',()=>{
  const story={script:'镜头停在正面。'}
  for(const item of [{type:'error'},{type:'error',issue:'  '},{type:null,issue:''},{type:'productMismatch'}]){
    assert.throws(()=>storyReviewOutcome(item,story,''),/缺少方案复核结论/)
  }
  assert.equal(storyReviewOutcome({issue:''},story,''),'pass')
  assert.equal(storyReviewOutcome({type:'advice'},story,''),'pass')
  assert.equal(storyReviewOutcome({issue:'落在正面不够有冲击力。',quote:'镜头停在正面'},story,''),'unconfirmed')
})

test('a grounded scene review can omit the redundant kind or wrap its citations',()=>{
  const script='【镜头一】玻璃拱廊，窗影扫过盒盖。'
  const evidence=checkSceneEvidence({spaceQuote:'「玻璃拱廊」',relationQuote:'“玻璃拱廊, 窗影扫过盒盖”'},script)
  assert.deepEqual(evidence,{kind:'space',spaceQuote:'玻璃拱廊',relationQuote:'玻璃拱廊，窗影扫过盒盖'})
  assert.deepEqual(checkSceneEvidence(evidence,script),evidence)
  assert.deepEqual(checkSceneEvidence({...evidence,spaceQuote:'【镜头一】玻璃拱廊'},script),evidence)
  assert.throws(()=>checkSceneEvidence({...evidence,spaceQuote:'【镜头二】玻璃拱廊'},script))
  assert.throws(()=>checkSceneEvidence({...evidence,spaceQuote:'「雪山」'},script))
  assert.throws(()=>checkSceneEvidence({relationQuote:evidence.relationQuote},script))
  assert.throws(()=>checkSceneEvidence({kind:'unknown',spaceQuote:'玻璃拱廊',relationQuote:'盒盖'},script))
  assert.throws(()=>checkSceneEvidence({spaceQuote:'「冷蓝色无缝棚景」',relationQuote:'盒盖亮起'},'冷蓝色无缝棚景，盒盖亮起。'))
})

test('an explicit simple setting can be verified through a wrapped brief and background reference',()=>{
  const brief='全片用图2作背景。'
  const refs=[{number:2,id:'scene2',kind:'scene',description:'纯白背景纸'}]
  const scene={briefQuote:'「全片用图2作背景」',referenceId:'scene2',referenceQuote:'“纯白背景纸”'}
  assert.deepEqual(checkSceneEvidence(scene,'盒盖亮起。',brief,refs),{
    kind:'simpleByRequest',briefQuote:'全片用图2作背景',referenceId:'scene2',referenceQuote:'纯白背景纸',
  })
  assert.throws(()=>checkSceneEvidence(scene,'盒盖亮起。',brief,[{...refs[0],kind:'product'}]))
})

test('scene citations belong to one visual shot, including numbered headings and inline audio',()=>{
  const evidence={kind:'space',spaceQuote:'玻璃拱廊',relationQuote:'窗影扫过盒盖'}
  for(const script of [
    '第1镜：玻璃拱廊。\n第2镜：窗影扫过盒盖。',
    '【第一镜】玻璃拱廊。【第二镜】窗影扫过盒盖。',
    'Shot 01: 玻璃拱廊。\nShot 02: 窗影扫过盒盖。',
    '玻璃拱廊。\n\n窗影扫过盒盖。',
    '镜头一：窗影扫过盒盖，画外旁白：「玻璃拱廊」。',
    '第1镜：音效：玻璃拱廊的回声。窗影扫过盒盖。',
  ])assert.throws(()=>checkSceneEvidence(evidence,script),/同|一幅画面/)
  assert.deepEqual(checkSceneEvidence(evidence,'第1镜：玻璃拱廊。画面中，窗影扫过盒盖。'),evidence)
})

test('numbered evidence must belong to the same visible shot and cannot use audio or an empty set',()=>{
  const script='【镜头一】冷蓝色无缝棚景。旁白：「玻璃长廊」。\n【镜头二】画面：石砌窗台，窗影落在杯口。音效：街道远处的雨。'
  const excerpts=sceneReviewExcerpts(script)
  assert.deepEqual(excerpts.map(s=>s.text),['冷蓝色无缝棚景','石砌窗台','窗影落在杯口'])
  const [flat,space,relation]=excerpts.map(s=>s.id)
  const check=(spaceId,relationId)=>checkSceneEvidence({kind:'space',spaceId,relationId},script)
  assert.deepEqual(check(space,relation),{kind:'space',spaceQuote:'石砌窗台',relationQuote:'窗影落在杯口'})
  for(const ids of [[flat,flat],[space,flat],['missing',relation],[space,'missing']])assert.throws(()=>check(...ids))
})

test('a reviewed studio introduction resolves to its actual set in the same product shot',()=>{
  const label='深蓝灰色极简影棚空间内'
  const setting='黑色反光台面向前延伸至后方磨砂墙面'
  const depth='台面倒影与墙面形成前后纵深'
  const script='镜头1：全景，'+[label,setting,'打开的充电盒置于台面前景','耳机静置盒内','绿色指示灯微亮',depth].join('，')+'。'
  const expected={kind:'space',spaceQuote:setting,relationQuote:depth}
  for(const scene of [{spaceId:'1-2',relationId:'1-7'},{spaceId:' １－２ ',relationId:'１–７'},
    {spaceQuote:label,relationQuote:depth},{spaceQuote:label+'，'+setting,relationQuote:depth},expected]){
    assert.deepEqual(checkSceneEvidence(scene,script,'影棚拍摄效果'),expected)
  }
  const [group]=sceneEvidenceCandidates(sceneReviewExcerpts(script))
  assert.ok(group.spaceIds.includes('1-3'))
  assert.ok(!group.spaceIds.includes('1-2'))
  assert.ok(group.relationIds.includes('1-7'))
  // The set description alone cannot prove that the product is in this set.
  assert.throws(()=>checkSceneEvidence({spaceQuote:label,relationQuote:depth},
    script.replace('打开的充电盒置于台面前景，','')))
  const separated=script.replace(label+'，',label+'，产品全景，')
  assert.deepEqual(checkSceneEvidence({spaceId:'1-2',relationId:'1-8'},separated),expected)
  assert.throws(()=>checkSceneEvidence({spaceId:'1-2',relationId:'1-8'},
    separated+'背后另一道玻璃拱廊向左延伸。'),/spaceId 1-2/)
})

test('studio style and camera directions cannot replace a missing set or spatial relation',()=>{
  const script='镜头1：影棚拍摄效果，全景，耳机缓慢旋转。\n镜头2：玻璃拱廊内，窗影落在盒盖上。'
  const check=(spaceId,relationId)=>checkSceneEvidence({spaceId,relationId},script)
  assert.throws(()=>check('1-1','1-3'),/spaceId 1-1.*missingScene/)
  assert.throws(()=>check('1-1','1-2'),/relationId 1-2.*景别/)
  assert.throws(()=>check('1-1','2-2'),/不同镜头/)
  assert.throws(()=>check('2-1','2-9'),/relationId.*未匹配/)
  assert.throws(()=>checkSceneEvidence({kind:'simpleByRequest',briefQuote:'影棚拍摄效果'},script,'影棚拍摄效果'))
  for(const label of ['纯色背景下','产品整体特写']){
    assert.throws(()=>checkSceneEvidence({spaceId:'1-1',relationId:'1-2'},label+'，绿色指示灯微亮。'),/missingScene/)
  }
  assert.deepEqual(sceneEvidenceCandidates(sceneReviewExcerpts(script)),[{spaceIds:['2-1'],relationIds:['2-2']}])
})

test('a visual field after inline sound provides evidence while text spoken in the same format cannot',()=>{
  const script='镜头1：音效：玻璃门的回声，画面：玻璃拱廊内，窗影扫过耳机盒。旁白：“静下来，画面：竹林深处。”'
  assert.deepEqual(sceneReviewExcerpts(script),[{id:'1-1',text:'玻璃拱廊内'},{id:'1-2',text:'窗影扫过耳机盒'}])
  assert.deepEqual(checkSceneEvidence({spaceId:'1-1',relationId:'1-2'},script),
    {kind:'space',spaceQuote:'玻璃拱廊内',relationQuote:'窗影扫过耳机盒'})
})
