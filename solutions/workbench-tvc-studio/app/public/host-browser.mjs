// 在 qiye-app 里打开时，LibTV 网页交给外壳用系统浏览器打开；单独在浏览器里打开时照常新开标签页。
// 为什么不用 qiye-app 内置浏览器：「LibTV 账号已连接」是官方 CLI 的凭据，授权时用户是在系统浏览器里登录 liblib.tv 的；
// 内置浏览器的 Cookie 和系统浏览器分开，打开后右上角是「注册/登录」，看起来像没连上。宿主也没有给内置浏览器写入登录状态的接口，
// CLI 的令牌也不该交给网页。所以统一用系统浏览器，和授权时同一个浏览器、同一个登录状态。
import {currentLanguage} from './locale.mjs'
import {canvasUrl, isLibtvSiteUrl, libtvSite} from './libtv-site.mjs'
import {accountRequest} from './jimeng-account.mjs'

/** 按当前界面语言选的 LibTV 站点（中文 → 中国站；外语 → 国际版，官方没有国际版时仍是中国站并带 chinaOnly） */
export const currentLibtvSite = () => libtvSite({language: currentLanguage()})
/** LibTV 网页地址：有画布编号时是画布页，否则是站点首页 */
export const libtvWebUrl = projectId => canvasUrl(currentLibtvSite(), projectId)
const embedded = () => { try { return window.parent !== window } catch { return true } }

export function isLibtvUrl(raw) {
  try { return isLibtvSiteUrl(new URL(String(raw || ''), location.href).href) } catch { return false }
}

/** 打开 LibTV 网页：在 qiye-app 里走系统浏览器（与授权 LibTV 账号时同一个浏览器），否则新标签页 */
export function openLibtv(url = libtvWebUrl()) {
  if (!isLibtvUrl(url)) return false
  if (embedded()) window.parent.postMessage({type: 'tvc:open-external', url: String(url), purpose: 'site'}, '*')
  else window.open(url, '_blank', 'noopener')
  return true
}

/**
 * 打开 LibTV 授权页：交给本机服务用系统浏览器打开（mac open / Windows rundll32 / Linux xdg-open）。
 * - 授权完成后 LibTV 要跳回本机 127.0.0.1 的 CLI 回调，qiye-app 内置浏览器走不通这一步，所以一律用系统浏览器；
 * - 由本机服务打开，不依赖宿主页面（方案 hotSwap:false，自动升级后宿主那边可能还是旧代码）；
 * - 本机服务会先确认 CLI 还在等回调，过期了就重新起一个再开，不会打开已经没人听的旧回调地址。
 * 本机服务打不开（旧服务、没有图形界面）时才退回：qiye-app 里交给外壳，单独运行时新开标签页。
 * 返回本机服务的结果（{state, url, opened}），页面据此刷新连接状态。
 */
export async function openLibtvLogin(url) {
  try {
    const reply = await accountRequest('libtvOpenLogin')
    if (reply?.state !== 'pending' || reply.opened !== false) return reply
    url = reply.url || url
  } catch { /* 退回下面 */ }
  if (!isLibtvUrl(url)) return null
  if (embedded()) window.parent.postMessage({type: 'tvc:open-external', url: String(url)}, '*')
  else window.open(url, '_blank', 'noopener')
  return null
}

// 页面里所有指向 LibTV 的链接都走这里（画布链接、生成结果里的「打开 LibTV 画布」等）
document.addEventListener('click', (ev) => {
  const a = ev.target instanceof Element ? ev.target.closest('a[href]') : null
  if (!a || ev.defaultPrevented || ev.button !== 0 || !isLibtvUrl(a.href) || (!embedded() && !a.hasAttribute('data-external'))) return
  ev.preventDefault()
  // 带 data-external 的（LibTV 授权页）走本机服务确认回调地址后再开；其它（画布等）直接用系统浏览器
  // 授权链接在非 qiye-app 里也走本机服务：确保打开的是 CLI 还在等的那个回调地址
  if (a.hasAttribute('data-external')) {
    // 处理完把结果交给页面（刷新连接状态面板，可能已经换了新的授权链接）
    void openLibtvLogin(a.href).then(reply => { if (reply) document.dispatchEvent(new CustomEvent('tvc:libtv-login', {detail: reply})) })
  }
  else openLibtv(a.href)
}, true)
