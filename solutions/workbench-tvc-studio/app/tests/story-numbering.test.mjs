import assert from 'node:assert/strict'
import test from 'node:test'
import {numberStoryScript, storyScriptParts} from '../public/story-numbering.mjs'

function check(script, bodies, {brief = '', leadIn = ''} = {}) {
  const numbered = [leadIn, ...bodies.map((body, i) => '镜头' + (i + 1) + '：' + body)].filter(Boolean).join('\n\n')
  assert.deepEqual(storyScriptParts(script, brief), {leadIn, shots: bodies})
  assert.equal(numberStoryScript(script, brief), numbered)
  assert.equal(numberStoryScript(numbered, brief), numbered, 'numbering a saved draft twice')
}

test('renumbers mixed explicit headings in source order, retaining their timing, picture and sound', () => {
  const script = '## **镜头十：** 玻璃杯入画。\r\n音效：杯碟轻碰。\r\n' +
    '【第２镜（3–6秒）】\n画面：窗光照亮把手。\n\n**音效**：轻响。\n' +
    '3. **SHOT 07**: 她转动杯子。\n一、热气升起。\n### 镜头七：窗台\n画面：水雾散开。'
  check(script, ['玻璃杯入画。\n音效：杯碟轻碰。', '（3–6秒）\n画面：窗光照亮把手。\n**音效**：轻响。',
    '她转动杯子。', '热气升起。', '窗台\n画面：水雾散开。'])
  check('**镜头三：远景**\n镜头２）**近景**。\n【分镜五：手部】 光落下。', ['远景', '**近景**。', '手部 光落下。'])
  check('镜头1：镜头三：指尖入画。\n镜头2：【分镜四】侧面对光。', ['指尖入画。', '侧面对光。'])
})

test('each of six prose pictures keeps its own inline, separate or multiline audio', () => {
  const bodies = ['晨雾落在窗上。\n旁白：“天亮了。”', '指尖划过玻璃。音效：细微的摩擦声。',
    '热气在光中上升。\n景别：近景。\n【环境音】水声。', '杯沿清晰起来。\n旁白：\n“看得更清楚。”',
    '她轻轻一吹。\n小乔：“好了。”', '水面归于平静。\n字幕：“清晨”。']
  const source = bodies.join('\n\n').replace('\n景别', '\n\n景别').replace('\n【环境音】', '\n\n【环境音】')
  check(source, bodies)
  check(['晨光入窗。旁白：“天亮了。”', '杯盖落下。旁白：“醒了。”'].join('\n'), ['晨光入窗。旁白：“天亮了。”', '杯盖落下。旁白：“醒了。”'])
  check('杯口入画。\n旁白：\n一杯茶，开启清晨。\n切至窗外。', ['杯口入画。\n旁白：\n一杯茶，开启清晨。', '切至窗外。'])
})

test('explicit headings own all subsequent production fields, time beats and prose until the next heading', () => {
  const first = '产品特写\n画面：盒盖反光。\n旁白：‘轻盈。’\n0–2秒 手指入画。切到盒角的细节。\n2–4秒 盖面反光。'
  const second = '佩戴中景\n画面：人转身。'
  check('镜头1：' + first.replace('0–2秒', '\n0–2秒') + '\n镜头2：' + second, [first, second])
})

test('explicit cuts and inline shot labels start new pictures only outside quotations', () => {
  const first = '她举起印着“版本１。镜头8：切到下一页”的杯子，轻声说：「等一等。\n\n镜头9：转切另一台。」。'
  check(first + '切至杯底的倒影。镜头六：影子消失。', [first, '切至杯底的倒影。', '影子消失。'])
})

test('keeps the title and summary before shot one and preserves a genuine unlabelled opening', () => {
  const leadIn = '## 杯中雨\n**故事简介**：雨落在窗台。'
  check(leadIn + '\n\n第一镜：杯口入画。\n第二镜：窗外雨滴滑落。', ['杯口入画。', '窗外雨滴滑落。'], {leadIn})
  check(leadIn + '\n\n杯口入画。\n旁白：“听。”\n第二镜：窗外雨滴滑落。', ['杯口入画。\n旁白：“听。”', '窗外雨滴滑落。'], {leadIn})
  check('', [])
})

test('legacy beat names stay with their pictures as numbering continues across beat boundaries', () => {
  const script = '开场：镜头一：门开了。\n镜头二：小乔回头。\n\n发展：她走到窗前。\n\n收束与产品落点：\n\n**分镜一**：杯口映出朝阳。'
  check(script, ['开场：门开了。', '小乔回头。', '发展：她走到窗前。', '收束与产品落点：\n杯口映出朝阳。'])
})

test('a film-wide single take keeps all picture and sound cues under one heading', () => {
  const a = '手指推开门。\n现场声：门轴轻响。', b = '她走进花园。'
  const script = '镜头三：' + a + '\n\n【镜头四】' + b
  check(script, [a + '\n' + b], {brief: '全片一镜到底'})
  check(script, [a, b], {brief: '不要一镜到底'})
  check(script, [a, b], {brief: '片头一镜到底，后面切到花园'})
  check(script, [a, b], {brief: '包装文字写着“一镜到底”'})
})
