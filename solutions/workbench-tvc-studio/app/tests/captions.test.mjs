import test from 'node:test'
import assert from 'node:assert/strict'
import {captionChunks, captionLines} from '../public/captions.mjs'

test('字幕上屏：按标点分屏、时间按字数分配、首尾相接', () => {
  const c = captionChunks('一句话交办，AI 把目标变成流程。任务交得出去，成果验得明白！', 6)
  assert.ok(c.length >= 2)
  assert.equal(c[0].from, 0)
  assert.ok(Math.abs(c.at(-1).to - 6) < 0.01)
  for (let i = 1; i < c.length; i++) assert.equal(c[i].from, c[i - 1].to)
  assert.ok(c.every(x => x.text.length <= 32 && !/[，,]$/.test(x.text)))
  assert.deepEqual(captionChunks('', 3), [])
  assert.deepEqual(captionChunks('有字', 0), [])
})

test('字幕上屏：超长无标点的句子硬切，一屏最多两行', () => {
  const long = '这是一段没有任何标点符号的很长很长的口播文字用来测试硬切是不是正常工作而且不会丢字'
  const c = captionChunks(long, 10)
  assert.equal(c.map(x => x.text).join(''), long)
  assert.ok(c.every(x => x.text.length <= 32))
  assert.equal(captionLines('短句').length, 1)
  assert.equal(captionLines('二十个字二十个字二十个字二十个字二十个字', 16).length, 2)
})
