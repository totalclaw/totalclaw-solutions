// 生成三维预览用的珠宝影棚环境图 app/dist/assets/jewelry-studio.hdr（等距柱状投影，Radiance RGBE，不压缩）。
// 中等亮度的影棚：上半球亮、地平线偏暗、台面很暗；顶光长条、左右竖条柔光箱、背后轮廓光，
// 再加几条暗带，让抛光金属上有明暗分界、显出弧度。和 model-preview.mjs 里 exposure 1.1、金属颜色校正一起调过：
// 白金不发黑也不过曝，黄金保持金色。
// 用法：node tools/make-studio-hdr.mjs
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const W = 512, H = 256
const sky = {base: 1.4, horizon: 0.8, floor: 0.15}
const boxes = [ // lon：经度（度，0 为正前方），lat：纬度（度，90 为正上方），w / h：半宽 / 半高，i：亮度
  {lon: 0, lat: 78, w: 80, h: 10, i: 6},     // 顶部长条
  {lon: -75, lat: 25, w: 14, h: 35, i: 4},   // 左侧竖条
  {lon: 75, lat: 25, w: 14, h: 35, i: 4},    // 右侧竖条
  {lon: 180, lat: 35, w: 35, h: 20, i: 3},   // 背后轮廓光
]
const darks = [ // 暗带：亮度乘以 0.05
  {lon: -30, lat: 15, w: 6, h: 50}, {lon: 30, lat: 15, w: 6, h: 50},
  {lon: 120, lat: 10, w: 8, h: 40}, {lon: -120, lat: 10, w: 8, h: 40}, {lon: 0, lat: 20, w: 10, h: 30},
]
const soft = (d, half) => Math.max(0, Math.min(1, (half - Math.abs(d)) / (half * 0.25)))
const wrap = d => ((d + 540) % 360) - 180
function radiance(lon, lat) {
  let v = lat > 0 ? sky.horizon + (sky.base - sky.horizon) * (lat / 90) : sky.floor + (sky.horizon - sky.floor) * (1 + lat / 90)
  for (const d of darks) v *= 1 - 0.95 * soft(wrap(lon - d.lon), d.w) * soft(lat - d.lat, d.h)
  for (const b of boxes) v += b.i * soft(wrap(lon - b.lon), b.w) * soft(lat - b.lat, b.h)
  return [v, v * 0.985, v * 0.97] // 略暖的白
}
function rgbe([r, g, b]) {
  const m = Math.max(r, g, b)
  if (m < 1e-32) return [0, 0, 0, 0]
  const e = Math.ceil(Math.log2(m) + 1e-9), f = 256 / 2 ** e
  return [Math.min(255, Math.floor(r * f)), Math.min(255, Math.floor(g * f)), Math.min(255, Math.floor(b * f)), e + 128]
}
const header = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`, 'ascii')
const data = Buffer.alloc(W * H * 4)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  data.set(rgbe(radiance((x / W) * 360 - 180, 90 - ((y + 0.5) / H) * 180)), (y * W + x) * 4)
}
const out = fileURLToPath(new URL('../app/dist/assets/jewelry-studio.hdr', import.meta.url))
writeFileSync(out, Buffer.concat([header, data]))
console.log('wrote', out, header.length + data.length, 'bytes')
