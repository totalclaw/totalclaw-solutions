import assert from 'node:assert/strict'
import test from 'node:test'
import {premiumNarrationRule,storyNarrationRule,storyNarrationSlots} from '../public/creative-category.mjs'

test('the first-step no-speaker default covers each shot with independently readable copy',()=>{
  for(const brief of ['','人物不开口','只做耳机产品展示','不允许零旁白','包装印着“无旁白”']){
    assert.deepEqual(storyNarrationSlots(brief,3),[true,true,true],brief)
    for(const premium of [false,true]){
      assert.match(storyNarrationRule(brief,premium),/全片没有人物说话.*每个镜头都写可直接朗读的独立画外旁白/)
      assert.doesNotMatch(storyNarrationRule(brief,premium),/逐镜不必配满/)
    }
  }
  assert.match(storyNarrationRule('',false),/人物实际说出台词.*原有的对白与旁白安排/)
  assert.match(storyNarrationRule('',true),/人物只用动作.*背景音乐在第四步/)
})

test('explicit narration quantities and named silent shots override the first-step default',()=>{
  for(const brief of ['无旁白','只留现场声','少旁白','片尾只留一句旁白','旁白可以省略']){
    assert.equal(storyNarrationSlots(brief,5),null,brief)
    assert.equal(storyNarrationRule(brief,true),premiumNarrationRule(brief))
  }
  assert.deepEqual(storyNarrationSlots('开场无旁白，第3个镜头只留现场声，最后不要旁白',5),[false,true,false,true,false])
  assert.deepEqual(storyNarrationSlots('镜头2无旁白，开头没有人物对白',3),[true,false,true])
  assert.deepEqual(storyNarrationSlots('首镜无旁白',1),[false])
})
