// 语言下拉用的国旗：和 qiye-app 顶栏语言下拉同一套画法（3:2，30×20 画布的简化 SVG，转成 data: 地址给 <img>）。
// 不用国旗 emoji：Windows 自带字体不画国旗，只显示「CN」「US」两个字母。
// 语言 → 国家与宿主一致：中文=中国、English=美国、العربية=阿联酋、Tiếng Việt=越南、Bahasa Melayu=马来西亚；宿主没有的 Türkçe=土耳其。

function star(cx, cy, r, points = 5, innerRatio = 0.382, rotateDeg = 0) {
  const coords = []
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? r : r * innerRatio
    const angle = ((-90 + rotateDeg) * Math.PI) / 180 + (i * Math.PI) / points
    coords.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return coords.join(' ')
}

/** 小星朝向大星中心（中国国旗的四颗小星各有一个角指向大星） */
function starToward(cx, cy, r, tx, ty) {
  const deg = (Math.atan2(ty - cy, tx - cx) * 180) / Math.PI + 90
  return star(cx, cy, r, 5, 0.382, deg)
}

const CN = [
  '<rect width="30" height="20" fill="#EE1C25"/>',
  `<polygon fill="#FFFF00" points="${star(5, 5, 3)}"/>`,
  ...[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => `<polygon fill="#FFFF00" points="${starToward(x, y, 1, 5, 5)}"/>`),
].join('')

const US = (() => {
  const h = 20 / 13
  const stripes = Array.from({length: 7}, (_, i) => `<rect y="${(i * 2 * h).toFixed(3)}" width="30" height="${h.toFixed(3)}" fill="#B22234"/>`).join('')
  const dots = []
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) dots.push(`<circle cx="${1.4 + col * 2.5}" cy="${1.4 + row * 2.4}" r="0.55" fill="#fff"/>`)
  }
  return `<rect width="30" height="20" fill="#fff"/>${stripes}<rect width="12" height="${(7 * h).toFixed(3)}" fill="#3C3B6E"/>${dots.join('')}`
})()

// 土耳其：红底，白色新月（大圆里挖掉一个偏右的小圆）+ 一颗尖角朝左的白星
const TR = [
  '<rect width="30" height="20" fill="#E30A17"/>',
  '<circle cx="10" cy="10" r="5" fill="#fff"/>',
  '<circle cx="11.25" cy="10" r="4" fill="#E30A17"/>',
  `<polygon fill="#fff" points="${star(15.9, 10, 2.5, 5, 0.382, -90)}"/>`,
].join('')

const AE = [
  '<rect width="30" height="20" fill="#fff"/>',
  '<rect width="30" height="6.667" fill="#00732F"/>',
  '<rect y="13.333" width="30" height="6.667" fill="#000"/>',
  '<rect width="7.5" height="20" fill="#FF0000"/>',
].join('')

const VN = `<rect width="30" height="20" fill="#DA251D"/><polygon fill="#FFFF00" points="${star(15, 10.6, 6)}"/>`

const MY = (() => {
  const h = 20 / 14
  const stripes = Array.from({length: 7}, (_, i) => `<rect y="${(i * 2 * h).toFixed(3)}" width="30" height="${h.toFixed(3)}" fill="#CC0001"/>`).join('')
  const cantonH = 8 * h
  return [
    '<rect width="30" height="20" fill="#fff"/>',
    stripes,
    `<rect width="15" height="${cantonH.toFixed(3)}" fill="#010066"/>`,
    `<circle cx="5.6" cy="${(cantonH / 2).toFixed(3)}" r="3.6" fill="#FFCC00"/>`,
    `<circle cx="6.6" cy="${(cantonH / 2).toFixed(3)}" r="3" fill="#010066"/>`,
    `<polygon fill="#FFCC00" points="${star(10.6, cantonH / 2, 3, 14, 0.45)}"/>`,
  ].join('')
})()

const BODY = {'zh-CN': CN, en: US, tr: TR, ar: AE, ms: MY, vi: VN}

const toDataUri = body => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20">${body}</svg>`)}`

const FLAGS = Object.freeze(Object.fromEntries(Object.entries(BODY).map(([code, body]) => [code, toDataUri(body)])))

/** 工作台语言代码（locale.mjs 的 languages）→ 国旗图片地址；没有的返回空串 */
export const languageFlag = code => FLAGS[code] || ''
