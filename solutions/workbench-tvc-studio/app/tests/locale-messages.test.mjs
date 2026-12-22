import test from 'node:test'
import assert from 'node:assert/strict'
import {fileLabel, matchTemplate, plural, setLanguage, statusText} from '../public/locale.mjs'
import {serviceMessage} from '../public/display-copy.mjs'
import {variantFileName, variantsCsv} from '../public/batch-cuts.mjs'
import en from '../public/i18n/en.mjs'
import tr from '../public/i18n/tr.mjs'
import ar from '../public/i18n/ar.mjs'
import ms from '../public/i18n/ms.mjs'
import vi from '../public/i18n/vi.mjs'

test.afterEach(() => setLanguage('zh-CN', false))

test('server message templates match whole sentences and keep values in order', () => {
  assert.deepEqual(matchTemplate('LUT 数据行数不对：应为 27 行，实际 30 行。'),
    {template: 'LUT 数据行数不对：应为 {0} 行，实际 {1} 行。', values: ['27', '30']})
  assert.deepEqual(matchTemplate('故事方案内容太长（约 2000 字），AI 润色一次写不完（上限约 1600 字），原文没有改动。可以手动编辑。').values,
    ['故事方案', '2000', '1600'])
  assert.equal(matchTemplate('LUT 数据行数不对：应为 27 行。'), undefined)
  assert.equal(matchTemplate('前缀 LUT 数据行数不对：应为 27 行，实际 30 行。'), undefined)
  assert.deepEqual(matchTemplate('B 在 A 后', ['{1} 在 {0} 后']), {template: '{1} 在 {0} 后', values: ['A', 'B']})
})

test('server errors show in the UI language, with numbers, names and nested phrases', () => {
  setLanguage('en', false)
  assert.equal(statusText('润色要求最多 200 字。'), 'The polish instruction can be at most 200 characters.')
  assert.equal(statusText('LUT 数据行数不对：应为 27 行，实际 30 行。'), 'Wrong number of LUT data rows: expected 27, found 30.')
  assert.equal(statusText('故事方案内容太长（约 2000 字），AI 润色一次写不完（上限约 1600 字），原文没有改动。可以手动编辑。'),
    'Story option: too long (about 2000 characters) for AI polish to rewrite in one go (limit about 1600). The original is unchanged; you can edit it manually.')
  assert.equal(statusText('参考图「金色香水瓶」重新上传后仍未能绑定，请稍后再试。'),
    'Reference image “金色香水瓶” still couldn’t be linked after re-uploading. Try again later.')
  // Storyboard blockage detail: location labels and fixed reasons are translated part by part.
  assert.equal(statusText('第 3 镜 · 画面 · 返回的 JSON 未能完整解析'), 'Shot 3 · Visuals · The returned JSON could not be fully parsed')
  assert.equal(statusText('故事撰写等待超时。 已保留已完成的方案。'), 'Writing the stories timed out. Finished options have been kept.')
  // Pages mask provider names before display; the masked sentence has its own translation.
  assert.equal(statusText(serviceMessage('请登录自己的 LibTV 账号。')), 'Sign in to your own generation service account.')
  assert.equal(statusText('请登录自己的 LibTV 账号。'), 'Sign in to your own LibTV account.')
  // Unknown text, including user content, stays verbatim.
  assert.equal(statusText('香水广告 · 第二版'), '香水广告 · 第二版')
  setLanguage('ar', false)
  assert.equal(statusText('不认识的平台：Snapchat'), 'منصة غير معروفة: Snapchat')
  setLanguage('zh-CN', false)
  assert.equal(statusText('润色要求最多 200 字。'), '润色要求最多 200 字。')
})

test('every server message translation keeps its placeholders in all five languages', () => {
  const tables = {en, tr, ar, ms, vi}
  const slots = text => [...String(text).matchAll(/\{\d+\}/g)].map(match => match[0]).sort().join()
  for (const key of ['{0}内容太长（约 {1} 字），AI 润色一次写不完（上限约 {2} 字），原文没有改动。可以手动编辑。', 'LUT 数据行数不对：应为 {0} 行，实际 {1} 行。',
    '参考图「{0}」重新上传后仍未能绑定，请稍后再试。', '第 {0} 镜', '分镜-{0}', '本机没有可用的 ffmpeg。', '文本模型响应超时，请稍后重试。']) {
    for (const [code, table] of Object.entries(tables)) {
      assert.ok(table[key], code + ' ' + key)
      assert.equal(slots(table[key]), slots(key), code + ' ' + key)
    }
  }
})

test('plural picks Arabic forms for 1, 2, 3–10, 11–99 and 100+', () => {
  setLanguage('ar', false)
  assert.equal(plural(1, '{0} 个作品', 1), 'عمل واحد')
  assert.equal(plural(2, '{0} 个作品', 2), 'عملان')
  assert.equal(plural(5, '{0} 个作品', 5), '5 أعمال')
  assert.equal(plural(11, '{0} 个作品', 11), '11 عملًا')
  assert.equal(plural(100, '{0} 个作品', 100), '100 عمل')
  assert.equal(plural(1, '已完成 {0} / {1} 镜', 0, 1), 'اكتملت 0 من لقطة واحدة')
  assert.equal(plural(2, '已完成 {0} / {1} 镜', 1, 2), 'اكتملت 1 من لقطتين')
  assert.equal(plural(8, '已完成 {0} / {1} 镜', 3, 8), 'اكتملت 3 من 8 لقطات')
  setLanguage('en', false)
  assert.equal(plural(1, '{0} 个作品', 1), '1 item')
  assert.equal(plural(4, '{0} 个作品', 4), '4 items')
  // Languages without plural inflection fall back to the ordinary translation.
  setLanguage('vi', false)
  assert.equal(plural(1, '{0} 个作品', 1), '1 tác phẩm')
  setLanguage('zh-CN', false)
  assert.equal(plural(1, '{0} 个作品', 1), '1 个作品')
})

test('download names follow the UI language and stay filesystem-safe', () => {
  assert.equal(fileLabel('分镜-{0}', '03'), '分镜-03')
  assert.equal(variantFileName(7), '分剪-07.mp4')
  setLanguage('en', false)
  assert.equal(fileLabel('分镜-{0}', '03'), 'Shot-03')
  assert.equal(fileLabel('原视频-{0}', '03'), 'Original-03')
  assert.equal(variantFileName(7, fileLabel('分剪')), 'Cut-07.mp4')
  assert.equal(fileLabel('未知 a/b:c*?'), '未知 a-b-c--')
  setLanguage('ar', false)
  assert.equal(fileLabel('分镜-{0}', '01'), 'لقطة-01')
  const csv = variantsCsv({variants: [{index: 1, seconds: 4, segments: [{id: 's1', start: 0, seconds: 4}]}]}, {}, {prefix: 'Cut', headers: ['Video', 'Seconds', 'Clips', 'Parts']})
  assert.match(csv, /^﻿"Video","Seconds","Clips","Parts"\r\n"Cut-01\.mp4","4\.0","1","s1 0\.0-4\.0"\r\n$/)
})

test('a raw empty-account error saved by an older version is shown as an insufficient balance notice',()=>{
  const one='读图失败 HTTP 402: {"error":{"message":"Insufficient Balance (request_id: 583fb6f9)","type":"insufficient_balance_error","param":null,"code":"insuffici'
  const shown=serviceMessage('图1（a.png）：'+one+'；图2（b.png）：'+one)
  assert.match(shown,/^AI 模型账户余额不足。/)
  assert.doesNotMatch(shown,/HTTP|request_id|\{/)
  for(const [language,messages] of Object.entries({en,tr,ar,ms,vi})){
    setLanguage(language,false)
    assert.equal(statusText(shown),messages[shown])
  }
})
