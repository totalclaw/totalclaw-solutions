import assert from 'node:assert/strict'
import test from 'node:test'
import {applyReviewProposal,reviewedTextEdit} from '../services/review-text-edit.mjs'

const draft={shots:[{id:'shot-2',visual:'耳机入盒。'},{id:'shot-3',visual:'盒盖打开，耳机入画。'}]}
const path=['shots',1,'visual']

test('the current shot receives the reviewer’s literal edit even if another draft was supplied',()=>{
  const edit={from:'盒盖打开',to:'盖面字标随盒盖抬起'}
  const result=applyReviewProposal(draft,path,{path,edit,replacement:'改用全景。'})
  assert.equal(result.shots[1].visual,'盖面字标随盒盖抬起，耳机入画。')
  assert.deepEqual(result.shots[0],draft.shots[0])
  assert.equal(draft.shots[1].visual,'盒盖打开，耳机入画。')
  assert.throws(()=>applyReviewProposal(draft,path,{edit:{...edit,from:'耳机入盒'},replacement:'改用全景。'}),/唯一定位/)
  assert.throws(()=>applyReviewProposal(draft,path,{path:['shots',0,'visual'],replacement:edit.to}),/位置/)
  const reordered={shots:[{id:'shot-3',visual:'焦点在耳机上。'},draft.shots[0]]}
  assert.equal(applyReviewProposal(draft,path,reordered).shots[1].visual,'焦点在耳机上。')
  assert.throws(()=>applyReviewProposal(draft,path,{shotId:'shot-2',replacement:edit.to}),/shot-3/)
})

test('advice in scalar or whole-record corrections is rejected before use, while final copy stays literal',()=>{
  const advice='请把本镜画面改写成产品特写，并补充清晰的字标。'
  assert.equal(reviewedTextEdit(draft.shots[1].visual,{from:'盒盖打开',to:advice}),undefined)
  assert.throws(()=>applyReviewProposal(draft,path,{replacement:advice}),/成稿/)
  assert.throws(()=>applyReviewProposal(draft,['shots',1],{replacement:{id:'shot-3',visual:advice}}),/成稿/)
  const finished='盒盖打开，焦点落在正面的字标上。'
  assert.equal(applyReviewProposal(draft,path,{replacement:finished}).shots[1].visual,finished)
  const checks=applyReviewProposal({check:{}},['check'],{replacement:{evidence:advice,to:finished}})
  assert.equal(checks.check.evidence,advice)
  assert.equal(checks.check.to,finished)
  assert.equal(applyReviewProposal(draft,path,{replacement:'旁白：请把声音留给自己。'}).shots[1].visual,'旁白：请把声音留给自己。')
})
