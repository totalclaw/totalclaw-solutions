// 生产文件导出（本机、不联网）：把模型按圈号换算成毫米，写成 STL / OBJ，另出一张带尺寸标注的三视图（SVG）和一份数据清单。
// 坐标约定（导出文件里）：原点在戒孔中心；X 沿戒孔方向（手指穿入的方向），Z 朝上（戒头方向），Y 为左右。单位毫米。
import {openSync, writeSync, closeSync, writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'

/**
 * 把网格摆正并换算成毫米。report 为 analyzeMesh 的结果，scale 为「模型单位 → 毫米」的比例（可含铸造放大）。
 * 返回新的 positions（Float32Array，毫米）和各方向尺寸。
 */
export function orientToMillimetres({positions, indices}, report, scale) {
  const axis = report.axis, U = (axis + 1) % 3, V = (axis + 2) % 3
  const count = positions.length / 3
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < count; i++) for (let a = 0; a < 3; a++) {
    const v = positions[i * 3 + a]
    if (v < min[a]) min[a] = v
    if (v > max[a]) max[a] = v
  }
  const [cu, cv] = report.hole?.center || [(min[U] + max[U]) / 2, (min[V] + max[V]) / 2]
  // 戒头方向：离戒孔中心最远的那一侧
  const reach = [[U, 1, max[U] - cu], [U, -1, cu - min[U]], [V, 1, max[V] - cv], [V, -1, cv - min[V]]].sort((a, b) => b[2] - a[2])[0]
  const up = reach[0], side = up === U ? V : U, sign = reach[1]
  const centre = {[axis]: (min[axis] + max[axis]) / 2, [U]: cu, [V]: cv}
  // 新坐标：X=戒孔方向，Z=戒头方向，Y=左右。轴的排列若是镜像（行列式为负）就把 Y 反过来，保持右手系、三角形朝向不变
  const even = (side - axis + 3) % 3 === 1 // (axis, side, up) 是 (0,1,2) 的偶排列
  const ySign = (even ? 1 : -1) * sign
  const out = new Float32Array(positions.length)
  for (let i = 0; i < count; i++) {
    out[i * 3] = (positions[i * 3 + axis] - centre[axis]) * scale
    out[i * 3 + 1] = (positions[i * 3 + side] - centre[side]) * scale * ySign
    out[i * 3 + 2] = (positions[i * 3 + up] - centre[up]) * scale * sign
  }
  const faces = indices
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < count; i++) for (let a = 0; a < 3; a++) {
    const v = out[i * 3 + a]
    if (v < lo[a]) lo[a] = v
    if (v > hi[a]) hi[a] = v
  }
  return {positions: out, indices: faces, min: lo, max: hi}
}

/** 二进制 STL（单位毫米） */
export function writeStl(path, {positions, indices}, title = 'ring') {
  const triangles = indices.length / 3
  const fd = openSync(path, 'w')
  try {
    const header = Buffer.alloc(84)
    header.write(('FORMA ' + title + ' unit=mm').replace(/[^\x20-\x7e]/g, '').slice(0, 79), 0, 'ascii')
    header.writeUInt32LE(triangles, 80)
    writeSync(fd, header)
    const CHUNK = 20000, buffer = Buffer.alloc(CHUNK * 50)
    for (let start = 0; start < triangles; start += CHUNK) {
      const n = Math.min(CHUNK, triangles - start)
      for (let k = 0; k < n; k++) {
        const t = (start + k) * 3, a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3, at = k * 50
        const ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1], uz = positions[b + 2] - positions[a + 2]
        const vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1], vz = positions[c + 2] - positions[a + 2]
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
        const length = Math.hypot(nx, ny, nz) || 1
        buffer.writeFloatLE(nx / length, at); buffer.writeFloatLE(ny / length, at + 4); buffer.writeFloatLE(nz / length, at + 8)
        for (const [j, v] of [[0, a], [1, b], [2, c]]) {
          buffer.writeFloatLE(positions[v], at + 12 + j * 12); buffer.writeFloatLE(positions[v + 1], at + 16 + j * 12); buffer.writeFloatLE(positions[v + 2], at + 20 + j * 12)
        }
        buffer.writeUInt16LE(0, at + 48)
      }
      writeSync(fd, buffer, 0, n * 50)
    }
  } finally { closeSync(fd) }
  return 84 + triangles * 50
}

/** OBJ（单位毫米，保留到 0.0001 mm） */
export function writeObj(path, {positions, indices}, title = 'ring') {
  const fd = openSync(path, 'w')
  try {
    writeSync(fd, '# FORMA ' + title + '\n# unit: mm\no ring\n')
    let lines = []
    const flush = () => { if (lines.length) { writeSync(fd, lines.join('\n') + '\n'); lines = [] } }
    for (let i = 0; i < positions.length; i += 3) {
      lines.push('v ' + positions[i].toFixed(4) + ' ' + positions[i + 1].toFixed(4) + ' ' + positions[i + 2].toFixed(4))
      if (lines.length >= 50000) flush()
    }
    flush()
    for (let t = 0; t < indices.length; t += 3) {
      lines.push('f ' + (indices[t] + 1) + ' ' + (indices[t + 1] + 1) + ' ' + (indices[t + 2] + 1))
      if (lines.length >= 50000) flush()
    }
    flush()
  } finally { closeSync(fd) }
}

// —— 三视图 ——
const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
const crc32 = buffer => { let c = 0xffffffff; for (const byte of buffer) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
/** 灰度 + 透明度 PNG */
function png(width, height, grey, alpha) {
  const raw = Buffer.alloc((width * 2 + 1) * height)
  for (let y = 0; y < height; y++) {
    const row = y * (width * 2 + 1)
    for (let x = 0; x < width; x++) { raw[row + 1 + x * 2] = grey[y * width + x]; raw[row + 2 + x * 2] = alpha[y * width + x] }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]), out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 4
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, {level: 6})), chunk('IEND', Buffer.alloc(0))])
}
/**
 * 正交渲染一个视图：h、v 为画面的横、纵方向对应的坐标轴，d 为朝向镜头的轴（flip 为 -1 时从反面看）。
 * 返回 {width,height,png,pxPerMm,minH,maxV}
 */
function renderView(mesh, h, v, d, pxPerMm) {
  const {positions, indices, min, max, kinds, parts} = mesh
  // 先按 4 倍分辨率画，再缩成 2 倍输出：边缘平滑，放大看也清楚。轮廓线按「深度突变 / 换了部件 / 到了外沿」描出来
  const OUT = 2, S = 4, k = pxPerMm * S
  const width = Math.max(2, Math.ceil((max[h] - min[h]) * pxPerMm) + 2), height = Math.max(2, Math.ceil((max[v] - min[v]) * pxPerMm) + 2)
  const W = width * S, H = height * S
  const depth = new Float32Array(W * H).fill(-Infinity), tone = new Uint8Array(W * H), owner = new Int32Array(W * H).fill(-1)
  const X = i => (positions[i * 3 + h] - min[h] + 1 / pxPerMm) * k, Y = i => (max[v] - positions[i * 3 + v] + 1 / pxPerMm) * k
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t], b = indices[t + 1], c = indices[t + 2]
    const ax = X(a), ay = Y(a), bx = X(b), by = Y(b), cx = X(c), cy = Y(c)
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    if (Math.abs(area) < 1e-9) continue // 正好侧对镜头的三角形不占面积
    // 法线与视线夹角决定明暗；宝石画得比金属浅
    const p = positions, A = a * 3, B = b * 3, C = c * 3
    const ux = p[B] - p[A], uy = p[B + 1] - p[A + 1], uz = p[B + 2] - p[A + 2], vx = p[C] - p[A], vy = p[C + 1] - p[A + 1], vz = p[C + 2] - p[A + 2]
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], length = Math.hypot(n[0], n[1], n[2]) || 1
    const facing = Math.abs(n[d]) / length, stone = kinds?.[t / 3] === 1
    const shade = Math.round(stone ? 222 + 30 * facing : 120 + 125 * facing), id = parts ? parts[t / 3] : 0
    const da = p[A + d], db = p[B + d], dc = p[C + d]
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)))
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w2 = 1 - w0 - w1
      if (w0 < -1e-3 || w1 < -1e-3 || w2 < -1e-3) continue
      const z = w0 * da + w1 * db + w2 * dc, at = y * W + x
      if (z > depth[at]) { depth[at] = z; tone[at] = shade; owner[at] = id }
    }
  }
  // 轮廓线：与右、下邻点比较
  const line = new Uint8Array(W * H), jump = 0.3
  const differs = (i, j) => (owner[i] < 0) !== (owner[j] < 0) || (owner[i] >= 0 && (owner[i] !== owner[j] || Math.abs(depth[i] - depth[j]) > jump))
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const at = y * W + x
    if ((x + 1 < W && differs(at, at + 1)) || (y + 1 < H && differs(at, at + W))) { line[at] = 1; if (x + 1 < W) line[at + 1] = 1; if (y + 1 < H) line[at + W] = 1 }
  }
  const step = S / OUT, w = width * OUT, hh = height * OUT, grey = new Uint8Array(w * hh), alpha = new Uint8Array(w * hh)
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    let sum = 0, covered = 0
    for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
      const at = (y * step + j) * W + x * step + i
      if (line[at]) { covered++; sum += 45 } else if (owner[at] >= 0) { covered++; sum += tone[at] }
    }
    if (covered) { grey[y * w + x] = Math.round(sum / covered); alpha[y * w + x] = Math.round(255 * covered / (step * step)) }
  }
  return {width, height, png: png(w, hh, grey, alpha)}
}

const esc = text => String(text).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
const fmt = value => (Math.round(value * 100) / 100).toFixed(2)
/**
 * 三视图 SVG：正视（沿戒孔看）、侧视（从左侧戒肩看）、俯视（从戒头上方看），按同一比例排版，带尺寸标注。
 * mesh 为 orientToMillimetres 的结果；info = {title, rows:[[标签,值]…], hole: 内径 mm, band:{width,thickness}}
 */
export function threeViewSvg(mesh, info) {
  const {min, max} = mesh
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]] // X 厚（沿戒孔）、Y 宽、Z 高
  const pxPerMm = Math.min(40, 900 / Math.max(size[1], size[2]))
  const front = renderView(mesh, 1, 2, 0, pxPerMm), side = renderView(mesh, 0, 2, 1, pxPerMm), top = renderView(mesh, 1, 0, 2, pxPerMm)
  const pad = 90, gap = 120
  const longest = Math.max(0, ...(info.rows || []).map(([k, v]) => [...(k + '：' + v)].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 14 : 7.6), 0)))
  const W = pad * 2 + front.width + gap + Math.max(side.width + 160, longest + 20), H = pad * 2 + front.height + gap + top.height + 40 + Math.max(0, (info.rows?.length || 0) * 22 - top.height)
  const out = []
  const image = (view, x, y) => out.push(`<image x="${x}" y="${y}" width="${view.width}" height="${view.height}" href="data:image/png;base64,${view.png.toString('base64')}"/>`)
  const label = (x, y, text, anchor = 'middle', extra = '') => out.push(`<text x="${x}" y="${y}" text-anchor="${anchor}" ${extra}>${esc(text)}</text>`)
  // 水平、垂直尺寸线
  const dimH = (x0, x1, y, text) => {
    out.push(`<path class="dim" d="M${x0} ${y - 6}V${y + 6}M${x1} ${y - 6}V${y + 6}M${x0} ${y}H${x1}"/>`); label((x0 + x1) / 2, y - 8, text)
  }
  const dimV = (y0, y1, x, text) => {
    out.push(`<path class="dim" d="M${x - 6} ${y0}H${x + 6}M${x - 6} ${y1}H${x + 6}M${x} ${y0}V${y1}"/>`)
    out.push(`<text transform="translate(${x + 16} ${(y0 + y1) / 2}) rotate(90)" text-anchor="middle">${esc(text)}</text>`)
  }
  const fx = pad, fy = pad, sx = pad + front.width + gap, sy = pad, tx = pad, ty = pad + front.height + gap
  image(front, fx, fy); image(side, sx, sy); image(top, tx, ty)
  label(fx + front.width / 2, fy - 50, '正视图', 'middle', 'class="name"'); label(sx + side.width / 2, sy - 50, '侧视图', 'middle', 'class="name"')
  label(tx + top.width / 2, ty - 50, '俯视图', 'middle', 'class="name"')
  dimH(fx + 1, fx + front.width - 1, fy - 18, '总宽 ' + fmt(size[1]))
  dimV(fy + 1, fy + front.height - 1, fx + front.width + 22, '总高 ' + fmt(size[2]))
  dimH(sx + 1, sx + side.width - 1, sy - 18, '总厚 ' + fmt(size[0]))
  dimV(ty + 1, ty + top.height - 1, tx + top.width + 22, '总厚 ' + fmt(size[0]))
  { // 中心线（点划线）：三个视图都过戒孔中心
    const cy = fy + 1 + max[2] * pxPerMm, fcx = fx + 1 - min[1] * pxPerMm, scx = sx + 1 - min[0] * pxPerMm, tcy = ty + 1 + max[0] * pxPerMm
    out.push(`<path class="axis" d="M${fx - 14} ${cy}H${fx + front.width + 14}M${fcx} ${fy - 8}V${fy + front.height + 14}M${scx} ${sy - 8}V${sy + side.height + 14}M${sx - 14} ${cy}H${sx + side.width + 14}M${tx - 14} ${tcy}H${tx + top.width + 14}M${fcx} ${ty - 8}V${ty + top.height + 14}"/>`)
  }
  if (info.stone) { // 主石直径（俯视图）和腰棱到指面的高度（侧视图）
    const cx = tx + 1 - min[1] * pxPerMm, half = info.stone.diameter / 2 * pxPerMm
    dimH(cx - half, cx + half, ty + top.height + 26, '主石 Ø' + fmt(info.stone.diameter))
    if (info.stone.girdleHeight && info.hole) {
      const y0 = sy + 1 + (max[2] - info.hole / 2 - info.stone.girdleHeight) * pxPerMm, y1 = sy + 1 + (max[2] - info.hole / 2) * pxPerMm
      dimV(y0, y1, sx + side.width + 22, '腰棱高 ' + fmt(info.stone.girdleHeight))
    }
  }
  if (info.hole) { // 内径：戒孔中心在原点
    const cx = fx + 1 + (0 - min[1]) * pxPerMm, cy = fy + 1 + (max[2] - 0) * pxPerMm, r = info.hole / 2 * pxPerMm
    out.push(`<circle class="hole" cx="${cx}" cy="${cy}" r="${r}"/><path class="dim" d="M${cx - r} ${cy}H${cx + r}"/>`)
    label(cx, cy - 8, '内径 Ø' + fmt(info.hole))
    if (info.band?.thickness) label(cx, cy + r - 10, '戒臂厚 ' + fmt(info.band.thickness))
  }
  if (info.band?.width) { // 戒臂宽标在侧视图底部
    const cx = sx + 1 + (0 - min[0]) * pxPerMm, half = info.band.width / 2 * pxPerMm
    dimH(cx - half, cx + half, sy + side.height + 28, '戒臂宽 ' + fmt(info.band.width))
  }
  // 数据清单
  const lx = sx, ly = ty + 4
  label(lx, ly, info.title || '戒指', 'start', 'class="name"')
  ;(info.rows || []).forEach(([k, v], i) => label(lx, ly + 28 + i * 22, k + '：' + v, 'start'))
  label(pad, H - 24, '单位：毫米 · ' + (info.note || '比例示意，尺寸以标注为准 · AI 模型换算所得，供打样和 CAD 建模参考'), 'start', 'class="note"')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-size="14" fill="#222">
<style>.dim{stroke:#c0392b;stroke-width:1.2;fill:none}.axis{stroke:#3a6ea5;stroke-width:.8;stroke-dasharray:14 4 2 4;fill:none}.hole{stroke:#c0392b;stroke-width:1;stroke-dasharray:5 4;fill:none}.name{font-size:17px;font-weight:600}.note{font-size:12px;fill:#777}text{paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}</style>
<rect width="100%" height="100%" fill="#fff"/>
${out.join('\n')}
</svg>`
}
export function writeText(path, text) { writeFileSync(path, text) }
