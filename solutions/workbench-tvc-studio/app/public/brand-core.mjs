// 品牌资料的纯函数（页面和本机服务共用）：宿主当前品牌（泰途AI 等白标）+ 用户补充的介绍、卖点、受众、调性。
// 品牌名称、别名从宿主来，介绍类文字只认用户填写或从官网整理的内容，不让模型凭空编。

const clip = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

/** 宿主给的名称：渲染层 brandIdentity.names（zhName / enName / shortName / productName…）+ 主进程 ctx.brand.name */
export function hostNames(host = {}) {
  const n = host.names || {}
  return [...new Set([n.zhName, n.zhShort, n.enName, n.shortName, n.productName, n.enShort, host.name].map(x => clip(x, 60)).filter(Boolean))]
}

/** 整理一份品牌资料：缺省名称取宿主中文名 */
export function normalizeProfile(raw = {}, host = {}) {
  const names = hostNames(host)
  const points = (Array.isArray(raw.points) ? raw.points : String(raw.points || '').split(/\n|；|;/)).map(x => clip(x, 80)).filter(Boolean).slice(0, 8)
  return {
    name: clip(raw.name, 40) || names[0] || '',
    company: clip(raw.company, 60),
    slogan: clip(raw.slogan, 60),
    intro: String(raw.intro ?? '').trim().slice(0, 800),
    points,
    audience: clip(raw.audience, 120),
    tone: clip(raw.tone, 80),
    site: clip(raw.site, 300),
    useInPrompts: raw.useInPrompts !== false,
  }
}

/** 品牌的各种叫法（长的在前，匹配时先认全称） */
export function brandAliases(profile = {}, host = {}) {
  const set = new Set([profile.name, ...hostNames(host)].map(x => clip(x, 60)).filter(x => x.length >= 2))
  // 「泰途AI」也认「泰途 AI」「泰途ai」
  for (const x of [...set]) { const y = x.replace(/\s*(AI|Ai|ai)$/u, ' AI'); if (y !== x) set.add(y) }
  return [...set].sort((a, b) => b.length - a.length)
}

/** 文字里提到了自家品牌（任何叫法，不分大小写、忽略空格），或说「我们公司 / 我司 / 本品牌」 */
export function mentionsBrand(text, profile = {}, host = {}) {
  return mentionsAny(text, brandAliases(profile, host))
}

/** 同上，直接给一组叫法 */
export function mentionsAny(text, names = []) {
  const s = String(text || '').toLowerCase().replace(/\s+/g, '')
  if (!s) return false
  if (/我们公司|我司|本公司|本品牌|我们的品牌|我们的产品|公司介绍|品牌介绍/u.test(s)) return true
  return names.some(a => String(a || '').length >= 2 && s.includes(String(a).toLowerCase().replace(/\s+/g, '')))
}

/** 资料里有没有可用的介绍类内容（只有名字不算） */
export function hasBrandFacts(profile = {}) {
  return !!(profile.intro || profile.points?.length || profile.slogan || profile.audience)
}

/** 给模型看的品牌资料（纯文字，没有的项不写） */
export function brandBrief(profile = {}) {
  const lines = []
  if (profile.name) lines.push('品牌：' + profile.name)
  if (profile.company) lines.push('公司：' + profile.company)
  if (profile.slogan) lines.push('口号：' + profile.slogan)
  if (profile.intro) lines.push('介绍：' + profile.intro)
  if (profile.points?.length) lines.push('卖点：' + profile.points.join('；'))
  if (profile.audience) lines.push('受众：' + profile.audience)
  if (profile.tone) lines.push('调性：' + profile.tone)
  return lines.join('\n')
}

/** 插进创意描述的一段（用户看得见、可再改）；控制在 maxChars 以内 */
export function briefInsert(profile = {}, maxChars = 600) {
  const parts = []
  if (profile.intro) parts.push(profile.intro)
  if (profile.points?.length) parts.push('卖点：' + profile.points.join('、'))
  if (profile.audience) parts.push('受众：' + profile.audience)
  if (profile.slogan) parts.push('口号：' + profile.slogan)
  if (profile.tone) parts.push('调性：' + profile.tone)
  const body = parts.join('。').replace(/。。/g, '。')
  return body ? `【${profile.name || '品牌'}介绍】${body}`.slice(0, maxChars) : ''
}

/** 网页正文：去掉脚本、样式、标签和多余空白 */
export function pageText(html, max = 12000) {
  return String(html || '')
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(br|p|div|li|h[1-6]|section|article|tr)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t\r\f\v]+/g, ' ').replace(/ *\n\s*/g, '\n').replace(/\n{2,}/g, '\n')
    .trim().slice(0, max)
}
