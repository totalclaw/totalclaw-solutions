import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {currentLanguage, followHostLanguage, hostLanguageOf, languages, setLanguage} from '../public/locale.mjs'
import {languageFlag} from '../public/flags.mjs'
import {createPages, keepTyped} from '../public/pages.mjs'

function fakeBrowser(ctx) {
  const settings = new Map()
  const browser = {
    document: {documentElement: {hasAttribute: () => true}},
    indexedDB: {open: () => ({})},
    localStorage: {getItem: key => settings.get(key) ?? null, setItem: (key, value) => settings.set(key, String(value))},
    window: {scrollTo() {}},
  }
  for (const [key, value] of Object.entries(browser)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, {configurable: true, value})
    ctx.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else delete globalThis[key]
    })
  }
  return settings
}

test('qiye-app locales map to workbench languages', () => {
  const cases = {
    'zh-CN': 'zh-CN', zh: 'zh-CN', 'zh-TW': 'zh-CN', 'zh_Hant': 'zh-CN',
    'en-US': 'en', 'en-GB': 'en', EN: 'en',
    ar: 'ar', 'ar-AE': 'ar', vi: 'vi', ms: 'ms', 'ms-MY': 'ms', tr: 'tr', 'tr-TR': 'tr',
    fr: 'en', ja: 'en', 'pt-BR': 'en',
  }
  for (const [host, expected] of Object.entries(cases)) assert.equal(hostLanguageOf(host), expected, host)
  for (const empty of ['', '  ', null, undefined]) assert.equal(hostLanguageOf(empty), null)
})

test('the workbench follows a new system language but keeps a manual choice while the system language is unchanged', ctx => {
  fakeBrowser(ctx)
  setLanguage('zh-CN', false)
  // 第一次打开：跟随系统语言
  assert.equal(followHostLanguage('en-US'), true)
  assert.equal(currentLanguage(), 'en')
  assert.equal(document.documentElement.dir, 'ltr')
  // 用户在工作台里手动改成土耳其语；重新进入工作台（系统语言没变）时保留
  setLanguage('tr')
  assert.equal(followHostLanguage('en-US'), false)
  assert.equal(currentLanguage(), 'tr')
  // qiye-app 换成阿拉伯语：覆盖手动选择，并从右到左
  assert.equal(followHostLanguage('ar'), true)
  assert.equal(currentLanguage(), 'ar')
  assert.equal(document.documentElement.dir, 'rtl')
  // 不认识的语言用英文；不知道宿主语言时什么都不改
  assert.equal(followHostLanguage('fr'), true)
  assert.equal(currentLanguage(), 'en')
  assert.equal(followHostLanguage(''), false)
  assert.equal(followHostLanguage(null), false)
  assert.equal(currentLanguage(), 'en')
  // 系统语言换回已经在用的语言：记下来但不用重画
  setLanguage('vi')
  assert.equal(followHostLanguage('vi'), false)
  assert.equal(currentLanguage(), 'vi')
})

test('every workbench language has its own flag image', () => {
  const flags = languages.map(([code]) => languageFlag(code))
  for (const flag of flags) assert.match(flag, /^data:image\/svg\+xml;charset=utf-8,%3Csvg/)
  assert.equal(new Set(flags).size, languages.length)
  assert.equal(languageFlag('xx'), '')
  // 与 qiye-app 顶栏一致：English 用美国国旗、阿拉伯语用阿联酋国旗
  assert.ok(decodeURIComponent(languageFlag('en')).includes('#3C3B6E'))
  assert.ok(decodeURIComponent(languageFlag('ar')).includes('#00732F'))
})

test('the header language picker shows flags and keeps the hidden studioLanguage select in sync', async ctx => {
  fakeBrowser(ctx)
  const {workspace} = await import('../public/view.mjs')
  const {fresh} = await import('../public/projects.mjs')
  for (const [code] of languages) {
    setLanguage(code, false)
    const html = workspace(fresh(), {media: new Map(), filter: 'all'})
    const picker = /<div class="lang-picker" data-lang-picker>[\s\S]*?<\/select><\/div>/.exec(html)?.[0]
    assert.ok(picker, code)
    assert.equal((picker.match(/role="option"/g) || []).length, languages.length)
    assert.equal((picker.match(/aria-selected="true"/g) || []).length, 1)
    assert.ok(picker.includes(`data-lang-option="${code}" aria-selected="true"`))
    assert.ok(picker.includes(`<img class="lang-flag" src="${languageFlag(code)}"`))
    assert.ok(picker.includes('<select id="studioLanguage"'))
    assert.ok(picker.includes(`value="${code}" selected`))
    assert.ok(picker.includes('aria-haspopup="listbox"'))
  }
  setLanguage('zh-CN', false)
})

// 极简的「页面容器 / 输入框」替身：只实现 pages.mjs 用到的接口
function fakeContainer(make) {
  let fields = make()
  const el = {
    hidden: false,
    classList: {add() {}},
    after() {},
    ownerDocument: {activeElement: null},
    querySelectorAll: () => fields,
    contains: x => fields.includes(x),
    redraw() { fields = make() },
  }
  return el
}
const field = (id, value, extra = {}) => ({id, type: 'text', tagName: 'INPUT', value, defaultValue: value, ...extra})

test('repainting keeps what the user typed but takes new values the page renders itself', () => {
  let label = '旧文案'
  const container = fakeContainer(() => [field('mdMainName', ''), field('tpTitle', label), field('studioLanguage', 'zh-CN', {tagName: 'SELECT', options: []})])
  const [name, title] = container.querySelectorAll()
  name.value = 'deepseek-v4'
  container.ownerDocument.activeElement = name
  name.selectionStart = name.selectionEnd = 4
  let focused = null
  keepTyped(container, () => {
    label = 'New copy'
    container.redraw()
    const next = container.querySelectorAll()[0]
    next.focus = () => { focused = next }
    next.setSelectionRange = (s, e) => { next.selection = [s, e] }
  })
  const [nextName, nextTitle] = container.querySelectorAll()
  assert.equal(nextName.value, 'deepseek-v4')
  assert.equal(nextTitle.value, 'New copy')
  assert.equal(focused, nextName)
  assert.deepEqual(nextName.selection, [4, 4])
  assert.equal(title.value, '旧文案')
})

test('a language change repaints whichever page is open', ctx => {
  fakeBrowser(ctx)
  const studio = fakeContainer(() => [])
  const pages = createPages(studio)
  const painted = []
  pages.painter('studio', () => painted.push('studio'))
  for (const name of ['projects', 'batch', 'canvas', 'marketing', 'models', 'start', 'skills']) {
    pages.add(name, fakeContainer(() => []), {repaint: () => painted.push(name)})
  }
  pages.add('plain', fakeContainer(() => []))
  for (const name of ['studio', 'projects', 'batch', 'canvas', 'marketing', 'models', 'start', 'skills']) {
    pages.show(name)
    painted.length = 0
    pages.repaint()
    assert.deepEqual(painted, [name])
  }
  pages.show('plain')
  painted.length = 0
  pages.repaint()
  assert.deepEqual(painted, [])
})

test('every standalone page registers how to repaint itself', () => {
  const source = file => readFileSync(new URL('../public/' + file, import.meta.url), 'utf8')
  assert.match(source('projects-page.mjs'), /o\.pages\.add\('projects',[^\n]*repaint:\(\)=>render\(\)/)
  assert.match(source('canvas-page.mjs'), /o\.pages\.add\('canvas',page,\{repaint:\(\)=>render\(\)\}\)/)
  assert.match(source('marketing-page.mjs'), /o\.pages\.add\('marketing',page,\{canLeave\(\)\{[\s\S]*?\},repaint:\(\)=>render\(\)\}\)/)
  assert.match(source('batch-cut.mjs'), /o\.pages\.add\('batch',page,\{canLeave\(\)\{[\s\S]*?\},repaint:\(\)=>\{readForm\(\);render\(\)\}\}\)/)
  assert.match(source('tool-pages.mjs'), /o\.pages\.add\(name,el,\{\.\.\.\(canLeave\?\{canLeave\}:\{\}\),repaint:\(\)=>renders\[name\]\?\.\(\)\}\)/)
  const studio = source('studio.mjs')
  assert.match(studio, /pages\.painter\('studio',\(\)=>render\(\)\)/)
  assert.match(studio, /if\(setLanguage\(event\.target\.value\)\)languageChanged\(true\)/)
})
