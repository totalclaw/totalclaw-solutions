import assert from 'node:assert/strict'
import test from 'node:test'
import {checkStoryNarration,narrationFields,prepareStoryNarration,storyNarrationCues} from '../services/story-formats.mjs'

test('a voiced field can follow a quoted effect or put the actual line below the label',()=>{
  const spoken='留住清晨。'
  for(const row of ['音效：“叮。”旁白：“留住清晨。”','旁白：\n“留住清晨。”','**旁白**：“留住清晨。”','【画外音】「留住清晨。」']){
    const script='画面：手掌托起瓷杯。\n'+row
    assert.deepEqual(storyNarrationCues(script).map(c=>c.text),[spoken],row)
    assert.doesNotThrow(()=>checkStoryNarration(script,'产品广告'),row)
    assert.throws(()=>checkStoryNarration(script,'全片无旁白'),/全片无旁白/,row)
    assert.equal(prepareStoryNarration(script,()=> '清晨来了。').script,script.replace(spoken,'清晨来了。'))
  }
  for(const row of ['字幕：“旁白：留住清晨。”','包装印着「【画外音】留住清晨。」','旁白：\n画面：手掌托起瓷杯。','【旁白】“……”','**旁白（模特内心）**：“留住清晨。”']){
    assert.deepEqual(storyNarrationCues(row),[],row)
  }
})

test('standalone shot headings stay with their pictures and keep narration on the correct shot',()=>{
  for(const [a,b] of [
    ['【镜头1（0–3秒）】','【镜头2（3–6秒）】'],['（0-3秒）','（3-6秒）'],['镜头01｜0–3秒','镜头02｜3–6秒'],['1.','2.']
  ]){
    const first=a+'\n画面：手掌托起瓷杯。\n音效：杯底轻响。'
    const second=b+'\n画面：热气升起。\n旁白：“留住清晨。”'
    assert.throws(()=>checkStoryNarration(first+'\n\n'+second,'产品广告'),e=>e.message.includes('第 1 镜的画面')&&!e.message.includes('第 2 镜'),a)
    assert.doesNotThrow(()=>checkStoryNarration(first+'\n旁白：“暖在掌心。”\n\n'+second,'产品广告'),a)
    assert.doesNotThrow(()=>checkStoryNarration(first+'\n\n'+second,'只在片尾留一句旁白'),a)
    assert.throws(()=>checkStoryNarration(first+'\n\n'+second,'只在开头留一句旁白'),/指定的段落/u,a)
  }
})

test('production sound rows after a narrator stay on that picture and never supply the next voiceover',()=>{
  for(const sound of ['环境音：茶水轻响。','现场声：风铃声。','【音效】杯盖合上。','**音效**：落下一片叶子。']){
    const script='暖光落在杯口。凉风掠过杯沿。\n旁白：“留住清晨。”\n'+sound
    assert.doesNotThrow(()=>checkStoryNarration(script,'产品广告'),sound)
    assert.throws(()=>checkStoryNarration(script+'\n切至杯柄。','产品广告'),/第 2 镜的画面/u,sound)
  }
})

test('narration field offsets in the original script exclude printed lettering, effects and visual directions',()=>{
  const text='🫖包装印有「【画外音】冒牌」。音效：“叮。”**旁白**：\r\n  “留住清晨。”；音效：杯碟轻响。\n【画外音】靠近些。画面：热气升起。'
  const fields=narrationFields(text)
  assert.deepEqual(fields.map(f=>text.slice(f.start,f.end)),['**旁白**：\r\n  “留住清晨。”','【画外音】靠近些。'])
  assert.deepEqual(fields.map(f=>text.slice(f.copyStart,f.copyEnd)),['留住清晨。','靠近些。'])
})

test('an unnumbered opening picture before shot 2 keeps its own voiceover while titles do not create shots',()=>{
  const prefix='片名：杯中雨\n简介：雨落在窗台。\n'
  const first='石砌窗台上，雨滴落入杯中。\n旁白：“原有旁白。”'
  const second='镜头2：窗外雨滴沿玻璃滑落。'
  assert.throws(()=>checkStoryNarration(prefix+first+'\n\n'+second,'短片'),/第 2 镜的画面/u)
  assert.doesNotThrow(()=>checkStoryNarration(prefix+first+'\n\n'+second+'\n旁白：“雨过了。”','短片'))
  assert.doesNotThrow(()=>checkStoryNarration(prefix+second+'\n旁白：“雨过了。”','短片'))
})
