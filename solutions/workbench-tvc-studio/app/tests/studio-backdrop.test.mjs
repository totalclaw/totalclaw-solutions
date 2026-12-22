import test from 'node:test'
import assert from 'node:assert/strict'
import {withoutPropBackdrop,withoutStudioBackdrop} from '../public/studio-backdrop.mjs'

const cup={type:'prop',name:'瓷杯',description:'正面：纯白背景上居中为白底蓝花瓷杯，杯口圆润。',details:'手绘蓝花',style:'青花手工质感，纯白背景与影棚光'}
const prompt=(style,visual='夜色茶室，瓷杯冒着热气。')=>['出场道具：\n瓷杯，正面：纯白背景上居中为白底蓝花瓷杯，杯口圆润。','当前分镜的分段描述：\n画面：'+visual,'输出约束：\n1. 保持光影连续。\n[视觉风格：'+style+']'].join('\n\n---\n\n')

test('a prop sheet backdrop stays out of the shot, its own white pattern stays in',()=>{
  const out=withoutStudioBackdrop(prompt('暖灯低照；青花手工质感，纯白背景与影棚光'),[cup])
  assert.doesNotMatch(out,/纯白背景|影棚/)
  assert.match(out,/瓷杯，正面：白底蓝花瓷杯，杯口圆润/)
  assert.match(out,/\[视觉风格：暖灯低照；青花手工质感\]/)
  assert.equal(withoutPropBackdrop(cup).style,'青花手工质感')
  assert.equal(withoutPropBackdrop(cup).description,'正面：白底蓝花瓷杯，杯口圆润。')
})
test('a white setting chosen by the shot or its scene is kept',()=>{
  const white={type:'scene',name:'白棚',style:'纯白背景与影棚光'}
  assert.match(withoutStudioBackdrop(prompt('纯白背景与影棚光','纯白背景前，瓷杯旋转。'),[white,cup]),/画面：纯白背景前[\s\S]*\[视觉风格：纯白背景与影棚光\]/)
  assert.equal(withoutPropBackdrop(white),white)
  assert.match(withoutStudioBackdrop(prompt('纯白背景与影棚光'),[cup]),/\[视觉风格：延续本片既定美术风格\]/)
  const plain='当前分镜的分段描述：\n画面：白色背景。'
  assert.equal(withoutStudioBackdrop(plain,[cup]),plain)
})
