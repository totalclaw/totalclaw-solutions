// 快捷键提示按系统显示：mac 用 ⌘ ⇧ ⌥；Windows / Linux 没有这些键，写成 Ctrl+ Shift+ Alt+（「⇧⌘Z」→「Ctrl+Shift+Z」）。
// 按键处理本来就同时认 metaKey / ctrlKey，这里只管显示。（Windows 实测：批量分剪工具条写着「分割 ⌘B」。）
const platform = typeof navigator === 'undefined' ? '' : (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '')
export const isMac = /Mac|iPhone|iPad/i.test(platform)

/** 把一段文字里的 ⌘ ⇧ ⌥ 组合换成当前系统的写法；mac 原样返回 */
export function keyLabel(text, mac = isMac) {
  if (mac) return String(text ?? '')
  return String(text ?? '').replace(/[⌘⇧⌥]+/gu, m => [m.includes('⌘') && 'Ctrl', m.includes('⇧') && 'Shift', m.includes('⌥') && 'Alt'].filter(Boolean).join('+') + '+')
}
