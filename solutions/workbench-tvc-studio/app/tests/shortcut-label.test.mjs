// Windows / Linux 键盘没有 ⌘ ⇧ ⌥：快捷键提示要写成 Ctrl+ Shift+ Alt+（Windows 实测：批量分剪工具条写着「分割 ⌘B」）
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {keyLabel} from '../public/shortcut-label.mjs'

test('非 mac 换成 Ctrl / Shift / Alt，顺序按 Windows 习惯；mac 原样', () => {
  assert.equal(keyLabel('⌘B', false), 'Ctrl+B')
  assert.equal(keyLabel('⇧⌘Z', false), 'Ctrl+Shift+Z')
  assert.equal(keyLabel('⌥⌘K', false), 'Ctrl+Alt+K')
  assert.equal(keyLabel('Click Split (⌘B) to cut', false), 'Click Split (Ctrl+B) to cut')
  assert.equal(keyLabel('Del', false), 'Del')
  assert.equal(keyLabel('⇧⌘Z', true), '⇧⌘Z')
})

test('界面上显示快捷键的地方都经过 keyLabel（不直接把 ⌘ 写进按钮 / 提示）', () => {
  for (const f of ['batch-cut.mjs', 'canvas-page.mjs']) {
    const src = readFileSync(new URL('../public/' + f, import.meta.url), 'utf8')
    for (const line of src.split('\n')) {
      if (/^\s*\/\//.test(line) || !/[⌘⇧⌥]/.test(line)) continue
      // 带 ⌘ 的字面量只能作为 keyLabel(...) / tool(...,'⌘Z') / ltool(...,'⌘B') 的参数出现
      const bare = line.replace(/keyLabel\((?:t\()?'[^']*'\)?\)/g, '').replace(/\b(?:l?tool)\([^)]*\)/g, '')
      assert.ok(!/[⌘⇧⌥]/.test(bare), `${f}: ${line.trim().slice(0, 120)}`)
    }
  }
})
