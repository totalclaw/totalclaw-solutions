import assert from 'node:assert/strict'
import test from 'node:test'
import {applyStoryNarrationRepair,storyNarrationRepairPlan} from '../services/story-audio-patch.mjs'

test('adds only the missing lines to their original numbered shots including CRLF and product lettering',()=>{
  const script='【镜头１】 盒盖印着“vivo”。\r\n音效：咔哒。\r\n【镜头２】 女孩侧头。\r\n旁白：“贴合耳廓。”\r\n【镜头３】 盒边映出窗格。'
  const plan=storyNarrationRepairPlan(script,'高端耳机TVC广告，优点是佩戴舒适')
  assert.deepEqual(plan.missing,[1,3])
  assert.equal(applyStoryNarrationRepair(plan,['轻轻打开。','陪你听下去。']),script.replace('咔哒。','咔哒。\r\n旁白：“轻轻打开。”')+'\r\n旁白：“陪你听下去。”')
})

test('removing speech keeps the on-screen quote and adjacent visual and effect fields byte-for-byte',()=>{
  const script='镜头一：包装上印着“旁白：静下来。”，耳机入盒。 画外音（女声）：“只听一刻。”；音效：水声。\n镜头二：窗帘合拢。旁白：听见风。音效：风声。'
  const plan=storyNarrationRepairPlan(script,'全片无旁白')
  assert.deepEqual(plan.missing,[])
  assert.equal(applyStoryNarrationRepair(plan,[]),script.replace('画外音（女声）：“只听一刻。”','').replace('旁白：听见风。',''))
})

test('a locally silent shot drops only its spoken line and appends copy only to a missing shot',()=>{
  const script='镜头1：耳机定格。\n旁白：“早安。”\n镜头2：她戴好耳机。\n旁白：“轻松出发。”\n镜头3：车窗滑过。'
  const plan=storyNarrationRepairPlan(script,'第二镜只留现场声')
  assert.deepEqual(plan.missing,[3])
  assert.equal(applyStoryNarrationRepair(plan,['把风景留在耳边。']),script.replace('旁白：“轻松出发。”','')+'\n旁白：“把风景留在耳边。”')
})

test('two sparse opening and ending cues retain usable copy and count sentences within a quoted field',()=>{
  const script='镜头1：盒盖打开。旁白：“晨光醒来。慢慢靠近。”\n镜头2：女孩上车。\n镜头3：车窗滑过。'
  const plan=storyNarrationRepairPlan(script,'片头和片尾共写两句旁白')
  assert.deepEqual(plan.missing,[3])
  assert.equal(applyStoryNarrationRepair(plan,['把舒适带在身边。']),script.replace('慢慢靠近。','')+'\n旁白：“把舒适带在身边。”')
})

test('a one-take film has one slot and an explicitly optional cue stays optional',()=>{
  const script='耳机定格。\n\n女孩伸手取出。'
  const one=storyNarrationRepairPlan(script,'全片一镜到底')
  assert.deepEqual(one.missing,[1])
  assert.equal(applyStoryNarrationRepair(one,['轻轻取出。']),script+'\n旁白：“轻轻取出。”')
  const optional=storyNarrationRepairPlan(script,'旁白可以省略')
  assert.deepEqual(optional.missing,[])
  assert.equal(applyStoryNarrationRepair(optional,[]),script)
})

test('an inline cut gets a real adjacent narrator line without creating or merging shots',()=>{
  const script='女孩伸手拿起耳机。切至窗边的耳机盒。'
  const plan=storyNarrationRepairPlan(script,'只做耳机展示')
  assert.deepEqual(plan.missing,[1,2])
  assert.equal(applyStoryNarrationRepair(plan,['拿起轻盈。','窗边见。']),'女孩伸手拿起耳机。\n旁白：“拿起轻盈。”\n切至窗边的耳机盒。\n旁白：“窗边见。”')
  assert.throws(()=>applyStoryNarrationRepair(plan,['无旁白','窗边见。']),/可直接朗读/)
})

test('repeated shot text that also occurs in its heading cannot split or overwrite the heading',()=>{
  const source='镜头1：镜头\n镜头2：镜头'
  const plan=storyNarrationRepairPlan(source,'默认旁白')
  assert.deepEqual(plan.shots.map(shot=>source.slice(shot.start,shot.end)),['镜头','镜头'])
  assert.equal(applyStoryNarrationRepair(plan,['看向窗边。','慢慢转动。']),'镜头1：镜头\n旁白：“看向窗边。”\n镜头2：镜头\n旁白：“慢慢转动。”')
})

test('fills only the missing shots’ empty voice fields, preserving pictured quotes, effects and intentional silence',()=>{
  const source='镜头1：充电盒打开。\r\n旁白：无。\r\n镜头2：纸上印着“旁白：无。”。\r\n旁白：无。音效：布料声。\r\n'+
    '镜头3：侧面掠过一束光。\r\n旁白：待补写\r\n镜头4：耳机归位。\r\n旁白：\r\n字幕：“旁白：待补写”。'
  const plan=storyNarrationRepairPlan(source,'第一镜只留现场声')
  assert.deepEqual(plan.missing,[2,3,4])
  assert.equal(applyStoryNarrationRepair(plan,['轻轻相伴。','这一刻贴合。','留住自在。']),
    source.replace('旁白：无。音效','旁白：“轻轻相伴。”音效').replace('旁白：待补写\r\n','旁白：“这一刻贴合。”\r\n').replace('旁白：\r\n字幕','旁白：“留住自在。”\r\n字幕'))
})

test('a real narrator field with its quote on the next line survives adding an extra required ending line',()=>{
  const source='镜头1：窗前的玻璃台。\n镜头2：耳机定格。\n旁白：\n“贴合，每一次呼吸。”'
  const plan=storyNarrationRepairPlan(source,'片尾必须写两句旁白')
  assert.deepEqual(plan.missing,[2])
  assert.equal(applyStoryNarrationRepair(plan,['把安静带在身边。']),source+'\n旁白：“把安静带在身边。”')
})
