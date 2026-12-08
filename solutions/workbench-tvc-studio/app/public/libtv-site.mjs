// LibTV 站点表：LibTV 的网页、接口、MCP 地址只在这里写一次，页面和本机服务都从这里取。
//
// 2026-12-08 核实（只读访问，未登录、未下载）：LibTV 目前只有中国站。
// - https://www.liblib.tv/ 页面固定 lang="zh"，带 Accept-Language: en 访问、/en、?lang=en 都还是中文页；
// - https://libtv.com 与 https://www.libtv.ai 只是 308 跳到同一个中文站（www.libtv.com → 同一套页面，接口仍是 api2.liblib.art）；
// - 官方 Remote MCP（https://mcp.liblib.tv/docs、/.well-known/oauth-authorization-server）只有一个 prod 环境，没有地区参数；
// - 官方 CLI 1.2.0 skill 只认 LIBTV_TOKEN / LIBTV_CONFIG_DIR / LIBTV_DEBUG，没有改服务地址或地区的选项；
// - 官方 libtv-labs/libtv-skills 只有 OPENAPI_IM_BASE（默认 https://im.liblib.tv）；liblib-ai/marketplace 只有 https://mcp.liblib.tv/mcp。
// 所以表里只有 cn 一条，不要凭猜测加国际版地址。官方推出国际版后，在这里加一条 id 为 intl 的站点，
// 外语界面就会自动改用它（preferredRegion），中文界面仍走 cn。
export const LIBTV_SITES = Object.freeze({
  cn: Object.freeze({
    id: 'cn',
    web: 'https://www.liblib.tv',
    api: 'https://api.liblib.tv',
    mcp: 'https://mcp.liblib.tv/mcp',
    // 接口请求头 x-language
    language: 'zh',
    // 内置浏览器放行、识别登录链接用的域名（含子域名）
    domains: Object.freeze(['liblib.tv', 'liblib.art', 'liblib.cloud'])
  })
})
export const DEFAULT_LIBTV_REGION = 'cn'

const chinese = language => /^zh(?:$|[-_])/i.test(String(language || 'zh-CN').trim())

/** 界面语言想用的站点：中文 → cn，其它语言 → intl（表里没有 intl 时由 libtvSite 退回 cn） */
export const preferredRegion = language => chinese(language) ? 'cn' : 'intl'

/** 只认表里有的站点 id（不区分大小写），其它值一律当作没设 */
function knownRegion(value, sites) {
  const id = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return id && Object.hasOwn(sites, id) ? id : ''
}

/**
 * 实际使用的 LibTV 站点。
 * - language：工作台界面语言（zh-CN / en / tr / ar / ms / vi）；
 * - override：手动指定的站点 id（本机服务读环境变量 LIBTV_REGION），只认表里有的，填错就照自动选择走；
 * - chinaOnly：外语界面却只能用中国站时为 true，页面据此提示用户。
 */
export function libtvSite({language = 'zh-CN', override = '', sites = LIBTV_SITES} = {}) {
  const wanted = preferredRegion(language)
  const forced = knownRegion(override, sites)
  const id = forced || knownRegion(wanted, sites) || knownRegion(DEFAULT_LIBTV_REGION, sites)
  const site = id ? sites[id] : LIBTV_SITES[DEFAULT_LIBTV_REGION]
  return {...site, wanted, forced: Boolean(forced), chinaOnly: !chinese(language) && site.id === 'cn'}
}

/** 画布网页地址；没有画布编号时给站点首页 */
export function canvasUrl(site, projectId) {
  return projectId ? site.web + '/canvas?projectId=' + encodeURIComponent(projectId) : site.web + '/'
}

/** 是不是表里某个 LibTV 站点的 https 网址（内置浏览器只放行这些） */
export function isLibtvSiteUrl(raw, sites = LIBTV_SITES) {
  let url
  try { url = new URL(String(raw || '')) } catch { return false }
  if (url.protocol !== 'https:') return false
  const host = url.hostname.toLowerCase()
  return Object.values(sites).some(site => site.domains.some(domain => host === domain || host.endsWith('.' + domain)))
}
