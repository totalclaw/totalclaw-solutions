// 页面上显示图片用的地址。上传的参考图、资产图在草稿里存成 base64 data URL（一张 2400×1600 的照片约 0.8 MB 文字），
// 以前直接写进 <img src>：工作台每次重画（忙碌提示、识别完一张……）都把整页 HTML 连同所有照片的 base64 重新拼一遍、
// 解析一遍，14 张图一次重画约 9 MB，上传加识别要重画十几次，qiye-app 里页面卡死、内存吃紧。
// 这里把较大的 data URL 换成同内容的 blob: 地址（几十个字符）显示；草稿里存的仍是原来的 data URL，不改数据。
// 同一张图只换一次（按 data URL 文字缓存），重画时 <img> 地址不变，浏览器也不用重新解码。

const MIN_LENGTH = 32 * 1024
const MAX_ENTRIES = 120
const cache = new Map()

/** 大的 base64 data URL → blob: 地址；其它地址（/media/…、http、blob:、小图标）原样返回 */
export function displayUrl(url) {
  if (typeof url !== 'string' || url.length < MIN_LENGTH || !url.startsWith('data:')) return url
  const hit = cache.get(url)
  if (hit) {
    // 最近用过的排到最后，超出上限时先丢最久没用的
    cache.delete(url)
    cache.set(url, hit)
    return hit
  }
  const comma = url.indexOf(',')
  const head = url.slice(5, comma)
  if (comma < 0 || !/;base64$/i.test(head) || typeof URL.createObjectURL !== 'function') return url
  let blobUrl
  try {
    const bin = atob(url.slice(comma + 1))
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    blobUrl = URL.createObjectURL(new Blob([bytes], { type: head.replace(/;base64$/i, '') || 'application/octet-stream' }))
  } catch {
    return url
  }
  cache.set(url, blobUrl)
  // 超出上限时释放最久没用的（已经显示出来的 <img> 不受影响，下次重画会换一个新地址）
  while (cache.size > MAX_ENTRIES) {
    const [oldest, old] = cache.entries().next().value
    cache.delete(oldest)
    URL.revokeObjectURL(old)
  }
  return blobUrl
}
