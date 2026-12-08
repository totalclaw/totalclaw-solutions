// 在 qiye-app 里打开时，LibTV 网页交给外壳用内置浏览器打开（登录状态保留）；单独在浏览器里打开时照常新开标签页。
import {currentLanguage} from './locale.mjs'
import {canvasUrl, isLibtvSiteUrl, libtvSite} from './libtv-site.mjs'

/** 按当前界面语言选的 LibTV 站点（中文 → 中国站；外语 → 国际版，官方没有国际版时仍是中国站并带 chinaOnly） */
export const currentLibtvSite = () => libtvSite({language: currentLanguage()})
/** LibTV 网页地址：有画布编号时是画布页，否则是站点首页 */
export const libtvWebUrl = projectId => canvasUrl(currentLibtvSite(), projectId)
const embedded = () => { try { return window.parent !== window } catch { return true } }

export function isLibtvUrl(raw) {
  try { return isLibtvSiteUrl(new URL(String(raw || ''), location.href).href) } catch { return false }
}

/** 打开 LibTV 网页：在 qiye-app 里走内置浏览器，否则新标签页 */
export function openLibtv(url = libtvWebUrl()) {
  if (!isLibtvUrl(url)) return false
  if (embedded()) window.parent.postMessage({type: 'tvc:open-browser', url: String(url)}, '*')
  else window.open(url, '_blank', 'noopener')
  return true
}

// 页面里所有指向 LibTV 的链接都走这里（画布链接、生成结果里的「打开 LibTV 画布」等）
document.addEventListener('click', (ev) => {
  const a = ev.target instanceof Element ? ev.target.closest('a[href]') : null
  if (!a || ev.defaultPrevented || ev.button !== 0 || !isLibtvUrl(a.href) || !embedded()) return
  ev.preventDefault()
  openLibtv(a.href)
}, true)
