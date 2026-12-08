// 项目卡片的封面：项目里已经生成过画面就用第一张；还没有就按项目 id 固定挑一张内置背景图（同一个项目每次都一样）。
export const DEFAULT_COVERS = Array.from({length: 8}, (_, i) => `/media/proj-${i + 1}.webp`)

const usable = u => typeof u === 'string' && /^(https?:|data:image\/|blob:|\/)/.test(u) && u.length < 4_000_000

export function projectCover(p) {
  if (usable(p?.cover)) return p.cover
  for (const a of p?.assets || []) {
    const u = a?.url || a?.image || a?.imageUrl
    if (usable(u)) return u
  }
  let h = 0
  for (const c of String(p?.id || p?.name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return DEFAULT_COVERS[h % DEFAULT_COVERS.length]
}

/** 封面样式：图在下、半透明暗层在上，标题字始终看得清 */
export const coverStyle = p => `background-image:linear-gradient(180deg,#0006,#0009),url('${String(projectCover(p)).replace(/'/g, '%27')}')`
