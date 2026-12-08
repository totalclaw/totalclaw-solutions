import test from 'node:test'
import assert from 'node:assert/strict'
import {cardNarrationNeedsRewrite,shotNarrationTiming,spokenSentenceCount} from '../public/narration-delivery.mjs'
import {offscreenNarration,replaceOffscreenNarration} from '../public/premium-audio.mjs'

test('shot timing uses the actual duration and allows a naturally short or silent line',()=>{
  const line='戴上耳机，听清音乐里的每一个细节。'
  const shortCard=shotNarrationTiming(line,4)
  const longerCard=shotNarrationTiming(line,7)
  assert.equal(shortCard.fits,false)
  assert.equal(longerCard.fits,true)
  assert.equal(shortCard.estimatedSeconds,longerCard.estimatedSeconds)
  assert.ok(shortCard.targetChars<longerCard.targetChars)
  assert.ok(shortCard.availableSeconds<4)
  assert.equal(shotNarrationTiming('真无线耳机，静享每一刻。',4).fits,true)
  assert.equal(shotNarrationTiming('',4).estimatedSeconds,0)
})

test('shot timing estimates mixed-language product copy by its pronunciation and pauses',()=>{
  const duration=text=>shotNarrationTiming(text,5).estimatedSeconds
  assert.equal(shotNarrationTiming('CALVIN KLEIN JEANS，轻盈随行。',4).fits,true)
  assert.ok(duration('USB')>duration('go'))
  assert.equal(duration('降噪达九十九点五分贝'),duration('降噪达99.5分贝'))
  assert.equal(duration('百分之九十九'),duration('９９％'))
  assert.ok(duration('现在听见。每个细节。')>duration('现在听见每个细节。'))
  assert.equal(duration('“轻盈。”'),duration('轻盈'))
})

test('two short cues still need a rewrite even when they fit and only their punctuation was changed',()=>{
  const cues=['轻盈入耳。','自在随行。']
  for(const field of ['旁白：轻盈入耳。自在随行。','旁白：轻盈入耳\n画外音：自在随行','旁白：轻盈入耳，旁白：自在随行。',
    '旁白：轻盈入耳。\n自在随行。',
    '旁白：轻盈入耳，自在随行。','旁白：“轻盈入耳”“自在随行”']){
    assert.ok(shotNarrationTiming(offscreenNarration(field),5).fits)
    assert.ok(cardNarrationNeedsRewrite(field,5,cues),field)
  }
  assert.equal(cardNarrationNeedsRewrite('旁白：贴着耳朵也轻盈。',5,cues),false)
  assert.equal(cardNarrationNeedsRewrite('顾客：听！真的？\n旁白：轻盈入耳。',5,cues),false)
  assert.equal(cardNarrationNeedsRewrite('无旁白',5,cues),false)
  assert.equal(offscreenNarration('旁白：无；无对白'),'')
  assert.equal(cardNarrationNeedsRewrite('旁白：无；无对白',5,cues),false)
  assert.equal(spokenSentenceCount('3.5 克的 U.S. Audio，轻盈入耳。'),1)
  assert.equal(spokenSentenceCount('Listen. Feel it.'),2)
})

test('a new single narrator line replaces narrator cues while preserving character speech and the original delivery note',()=>{
  const original='本镜对白／旁白：旁白（轻声）：听见风声。\n旅客：等我；画外音：风里有歌。店员：慢慢走。'
  const revised=replaceOffscreenNarration(original,'风里藏着一首歌。')
  assert.equal(revised,'本镜对白／旁白：旁白（轻声）：风里藏着一首歌。\n旅客：等我\n店员：慢慢走。')
  assert.equal(offscreenNarration(revised),'风里藏着一首歌。')
  assert.equal(replaceOffscreenNarration('旅客：给。','新词。'),'旅客：给。')
  const wrapped='旁白：听见风声。\r\n  风里有歌。\n画面：一片芦苇。\n车上的人向窗外望。'
  assert.equal(replaceOffscreenNarration(wrapped,'风里藏着一首歌。'),'旁白：风里藏着一首歌。\n画面：一片芦苇。\n车上的人向窗外望。')
})
