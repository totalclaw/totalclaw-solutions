import test from 'node:test'
import assert from 'node:assert/strict'
import {dressingFrame,showsClothingChange,showsWardrobeTransition} from '../public/dressing-shots.mjs'

const stale=[{identity:'模特',before:'衬衫',after:'羽绒服'}]

test('wearing clothing, demonstrating it and holding products do not establish wardrobe changes',()=>{
  for(const visual of [
    '模特身穿黑色羽绒服，手从袖口伸出，拉上胸前拉链。',
    '他抬起手整理袖口，双手插袋，转身展示绗线。',
    '模特把双臂伸向前，羽绒服面料回弹，袖口贴合手腕。',
    '一只手臂伸入羽绒服的袖管，面料被撑开又迅速回弹，蓬松度清晰可见。',
    '手臂伸入袖口，松紧带收回贴住手腕，展示袖口弹力。',
    '模特戴着腕表，转动手腕。',
    '穿上皮衣的模特转身。',
    '上一镜他换上了黑色羽绒服，本镜他正面站立。',
    '镜头换成羽绒服袖口的微距特写。',
    '她没有换装，只调整了衣领。',
    '本镜无换装，仅由手指提起袖口。',
    '台面上平铺着黑色羽绒服，手指按压面料。',
    '她取下衣架上的裙子。',
    '她将挂架上的长裙换成羽绒服。',
    '羽绒服从平铺换成悬挂。',
    '穿在模特身上的商品切为特写。',
    '镜头从中景换成她戴着腕表的特写。'
  ]){
    const shot={title:'换装',visual,wardrobeChanges:stale}
    assert.equal(showsClothingChange(shot),false,visual)
    assert.equal(showsWardrobeTransition(shot),false,visual)
    assert.equal(dressingFrame(shot),'',visual)
  }
  assert.equal(showsWardrobeTransition({wardrobeChanges:stale}),false)
})

test('a sleeve contact can justify a crop without requiring a before and after look',()=>{
  const shot={visual:'一只手臂伸进黑色袖筒，袖口贴合手腕。',wardrobeChanges:stale}
  assert.equal(showsWardrobeTransition(shot),false)
  assert.equal(showsClothingChange(shot),true)
  assert.match(dressingFrame(shot),/袖口/)
})

test('visible dressing and undressing retain state and the relevant contact crop',()=>{
  for(const [visual,crop] of [
    ['她换上黑色羽绒服。',/指尖与一个袖口/],
    ['模特脱下羽绒服。',/指尖与一个袖口/],
    ['她换上运动服。',/指尖与一个袖口/],
    ['她把外套脱下。',/指尖与一个袖口/],
    ['她戴上耳坠。',/一个佩戴点/],
    ['他从手腕取下腕表。',/一个佩戴点/],
    ['她把跑鞋穿上。',/一只脚与一只鞋口/],
    ['一只脚跟滑入鞋口。',/一只脚与一只鞋口/]
  ]){
    assert.equal(showsWardrobeTransition({visual}),true,visual)
    assert.match(dressingFrame({visual}),crop,visual)
  }
})

test('current cuts decide whether a card contains a wardrobe change',()=>{
  const card={visual:'她换装。',wardrobeChanges:stale,cuts:[
    {visual:'身穿羽绒服的模特拉上拉链。'}, {visual:'定格黑色羽绒服袖口。'}
  ]}
  assert.equal(showsWardrobeTransition(card),false)
  assert.equal(showsClothingChange(card),false)
  card.cuts[0].visual='模特换上羽绒服。'
  assert.equal(showsWardrobeTransition(card),true)
  assert.match(dressingFrame(card),/指尖与一个袖口/)
})
