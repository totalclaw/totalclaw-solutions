// 页头语言下拉（带国旗）：原生 <select> 的选项里放不了图片，所以按钮 + 列表自己画，样式对齐 qiye-app 顶栏的语言下拉。
// 真正的值仍在隐藏的 <select id="studioLanguage"> 里：选中后改它的值并发 change 事件，原来的切换逻辑（studio.mjs）不用变。
// 键盘：按钮上 ↓ / ↑ / Enter / 空格 打开；列表里 ↑↓ / Home / End 移动，Enter / 空格 选中，Esc 关闭并回到按钮，Tab 关闭，
// 按字母跳到对应语言。页面从右到左（阿拉伯语）时列表靠按钮的起始边对齐（CSS 用 inset-inline）。

const PICKER = '[data-lang-picker]'
const optionsOf = picker => [...picker.querySelectorAll('[data-lang-option]')]
const menuOf = picker => picker.querySelector('[role=listbox]')
const toggleOf = picker => picker.querySelector('[data-lang-toggle]')
const isOpen = picker => !!menuOf(picker) && !menuOf(picker).hidden

function open(picker) {
  const doc = picker.ownerDocument
  for (const other of doc.querySelectorAll(PICKER)) if (other !== picker && isOpen(other)) close(other)
  menuOf(picker).hidden = false
  toggleOf(picker).setAttribute('aria-expanded', 'true')
  const options = optionsOf(picker)
  ;(options.find(o => o.getAttribute('aria-selected') === 'true') || options[0])?.focus()
}

function close(picker, refocus = false) {
  const menu = menuOf(picker)
  if (!menu) return
  menu.hidden = true
  toggleOf(picker)?.setAttribute('aria-expanded', 'false')
  if (refocus) toggleOf(picker)?.focus()
}

function choose(picker, code) {
  const select = picker.querySelector('select')
  close(picker, true)
  if (!select || select.value === code) return
  select.value = code
  select.dispatchEvent(new Event('change', {bubbles: true}))
}

function move(picker, from, step) {
  const options = optionsOf(picker)
  if (!options.length) return
  const index = options.indexOf(from)
  const next = step === 'first' ? 0 : step === 'last' ? options.length - 1 : (index + step + options.length) % options.length
  options[next].focus()
}

/**
 * 重画前记下下拉的状态：开着没有、焦点在按钮还是哪个选项上。下拉关着且焦点不在里面时返回 null。
 * 页面忙时进度一更新就整页重画（root.innerHTML），不记下来的话开着的列表会被关掉、键盘焦点丢到 body 上。
 */
export function languageMenuState(root = document) {
  const picker = root.querySelector(PICKER)
  if (!picker || !menuOf(picker)) return null
  const active = (root.ownerDocument || root).activeElement
  const focused = active && picker.contains(active) ? active : null
  const open = isOpen(picker)
  if (!open && !focused) return null
  const option = focused?.closest('[data-lang-option]')
  return {open, focus: option ? option.dataset.langOption : focused?.closest('[data-lang-toggle]') ? 'toggle' : ''}
}

/** 重画后按 languageMenuState 记下的状态把下拉恢复回去 */
export function restoreLanguageMenu(state, root = document) {
  if (!state) return
  const picker = root.querySelector(PICKER)
  if (!picker || !menuOf(picker)) return
  if (state.open) {
    menuOf(picker).hidden = false
    toggleOf(picker)?.setAttribute('aria-expanded', 'true')
  }
  const target = state.focus === 'toggle' ? toggleOf(picker) : optionsOf(picker).find(o => o.dataset.langOption === state.focus)
  target?.focus({preventScroll: true})
}

/** 在文档上装一次事件委托；页头每次重画都会换掉按钮和列表，不用重新绑定 */
export function installLanguageMenu(doc = document) {
  if (doc.languageMenuInstalled) return
  doc.languageMenuInstalled = true

  doc.addEventListener('click', ev => {
    const target = ev.target
    const picker = target.closest?.(PICKER)
    const option = target.closest?.('[data-lang-option]')
    if (picker && option) { choose(picker, option.dataset.langOption); return }
    if (picker && target.closest('[data-lang-toggle]')) { isOpen(picker) ? close(picker, true) : open(picker); return }
    for (const other of doc.querySelectorAll(PICKER)) if (other !== picker && isOpen(other)) close(other)
  })

  // 捕获阶段处理：列表里的方向键 / 空格不能再传给页面自己的快捷键（如批量分剪的空格播放、↑↓ 跳剪切点）
  doc.addEventListener('keydown', ev => {
    const picker = ev.target.closest?.(PICKER)
    if (!picker || ev.isComposing) return
    const key = ev.key
    const handled = () => { ev.preventDefault(); ev.stopPropagation() }
    if (ev.target.closest('[data-lang-toggle]')) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
        handled()
        isOpen(picker) && key !== 'ArrowDown' && key !== 'ArrowUp' ? close(picker, true) : open(picker)
      } else if (key === 'Escape' && isOpen(picker)) { handled(); close(picker, true) }
      return
    }
    const option = ev.target.closest('[data-lang-option]')
    if (!option) return
    if (key === 'ArrowDown') { handled(); move(picker, option, 1) }
    else if (key === 'ArrowUp') { handled(); move(picker, option, -1) }
    else if (key === 'Home') { handled(); move(picker, option, 'first') }
    else if (key === 'End') { handled(); move(picker, option, 'last') }
    else if (key === 'Enter' || key === ' ') { handled(); choose(picker, option.dataset.langOption) }
    else if (key === 'Escape') { handled(); close(picker, true) }
    else if (key === 'Tab') close(picker)
    else if (key.length === 1 && /\p{L}/u.test(key) && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      const options = optionsOf(picker)
      const start = options.indexOf(option)
      const lower = key.toLocaleLowerCase()
      for (let i = 1; i <= options.length; i += 1) {
        const candidate = options[(start + i) % options.length]
        if (candidate.textContent.trim().toLocaleLowerCase().startsWith(lower)) { handled(); candidate.focus(); break }
      }
    }
  }, true)

  // 焦点离开下拉（点到别处、Tab 走了）就收起
  doc.addEventListener('focusin', ev => {
    for (const picker of doc.querySelectorAll(PICKER)) if (isOpen(picker) && !picker.contains(ev.target)) close(picker)
  })
}
