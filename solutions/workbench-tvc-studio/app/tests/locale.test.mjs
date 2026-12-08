import test from 'node:test'
import assert from 'node:assert/strict'
import {currentLanguage, loadLanguage, setLanguage} from '../public/locale.mjs'

test('all five steps switch language without translating draft values or changing generation inputs', async ctx => {
  const settings = new Map()
  const browser = {
    document: {documentElement: {hasAttribute: () => true}},
    indexedDB: {open: () => ({})},
    localStorage: {getItem: key => settings.get(key), setItem: (key, value) => settings.set(key, value)}
  }
  for (const [key, value] of Object.entries(browser)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, {configurable: true, value})
    ctx.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else delete globalThis[key]
    })
  }
  const {workspace} = await import('../public/view.mjs')
  const {fresh} = await import('../public/projects.mjs')
  const project = fresh()
  project.duration = 15
  project.brief = '香水广告 <原稿>'
  project.assets = [{id: 'bottle', type: 'prop', name: '金色香水瓶', shotIds: ['one']}]
  project.shots = [{id: 'one', title: '香气初现', duration: 5, voiceover: '无对白',
    review: {version: 1, assetIds: ['bottle'], prompt: '金色瓶身特写'}}]
  const phrases = {
    'zh-CN': ['创意描述', '本镜导演调度', '一键生成图片', '背景音乐', '分镜视频'],
    en: ['Creative brief', 'Direction for this shot', 'Generate all images', 'Background music', 'Shot videos'],
    tr: ['Yaratıcı fikir', 'Çekim için yönetmen notları', 'Tüm görselleri oluştur', 'Arka plan müziği', 'Çekim videoları']
  }
  for (const [locale, labels] of Object.entries(phrases)) {
    assert.equal(setLanguage(locale), true)
    assert.equal(document.documentElement.lang, locale)
    for (const [stage, label] of labels.entries()) {
      project.stage = stage
      const before = structuredClone(project)
      const html = workspace(project, {media: new Map(), filter: 'all'})
      const badges = [...html.matchAll(/<span\b([^>]*\bhero-corner\b[^>]*)>(.*?)<\/span>/g)]
      assert.equal(badges.length, 1)
      assert.match(badges[0][1], /translate="no"/)
      assert.equal(badges[0][2].replace(/<[^>]+>/g, '').trim(), '9:16 · 15 '+({'zh-CN':'秒',en:'s',tr:'sn'}[locale]))
      assert.ok(html.includes(label), locale + ' step ' + stage)
      assert.ok(html.includes('value="' + locale + '" selected'))
      if (stage === 0) {
        assert.ok(html.includes('香水广告 &lt;原稿&gt;'))
        assert.ok(html.includes('value="抖音" selected>'))
        const treatments=['inUse','productOnly','narrative']
        const stories=treatments.map((premiumTreatment,i)=>({id:'story-'+i,title:'香水 '+i,premiumTreatment}))
        const options=workspace({...project,stories},{media:new Map(),filter:'all'})
        const expected={
          'zh-CN':['产品使用展示','纯产品展示动画','产品剧情广告'],
          en:['Product in use','Product-only animation','Story-led commercial'],
          tr:['Kullanımda ürün','Yalnızca ürün animasyonu','Hikâyeli ürün reklamı'],
        }[locale]
        for(const [index,label] of expected.entries())assert.ok(options.includes('0'+(index+1)+' · '+label))
      }
      if (stage === 2) assert.ok(html.includes('金色香水瓶'))
      assert.deepEqual(project, before)
    }
  }
  setLanguage('zh-CN', false)
  loadLanguage()
  assert.equal(currentLanguage(), 'tr')
  assert.equal(document.title, 'Reklam ve Video Stüdyosu')
  assert.equal(setLanguage('invalid'), false)
  for (const key of settings.keys()) settings.set(key, 'invalid')
  loadLanguage()
  assert.equal(currentLanguage(), 'zh-CN')
})
