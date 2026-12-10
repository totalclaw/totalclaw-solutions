// 参数化戒指：按参数用程序生成精确几何，不靠 AI 网格的精度。支持素圈戒、单钻戒（爪镶）、排钻戒（包镶筒位）。
// 每个部件都是一个「旋转体」：一条闭合的截面折线（r, z）绕某条轴转一整圈。这样每个面都是精确的平面、圆柱面或圆锥面，
// 可以直接写成 STEP（B-rep 实体，CAD 里能继续编辑、做布尔），也能精确算体积；网格（STL）由同一份截面细分得到。
// 坐标与导出一致：原点在戒孔中心，X 沿戒孔方向，Z 朝戒头，单位毫米。金属和宝石是分开的实体。
import {RING_SIZES_HK, roundCarat, roundDiameter, withSpare} from '../dist/production.mjs'

const problem = message => Object.assign(Error(message), {status: 400})
const clamp = (value, min, max, fallback) => { const n = Number(value); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback }
const round3 = value => Math.round(value * 1000) / 1000

export const PARAMETRIC_TYPES = {band: '素圈戒', solitaire: '单钻戒（爪镶）', bezel: '单石戒（包镶）', row: '排钻戒（槽镶）'}
export const BAND_PROFILES = {flat: '平面', dome: '弧面', comfort: '内弧舒适'}

/** 整理参数：缺的给默认值，超范围的收回范围内。长度单位毫米 */
export function ringParams(input = {}) {
  const type = PARAMETRIC_TYPES[input.type] ? input.type : 'band'
  const size = RING_SIZES_HK[Number.parseInt(input.size, 10)] ? Number.parseInt(input.size, 10) : 13
  const stone = clamp(input.stoneDiameter, 1, 12, type === 'row' ? 1.8 : 5.13)
  const out = {
    type, size, innerDiameter: RING_SIZES_HK[size],
    bandWidth: clamp(input.bandWidth, 1.2, 12, type === 'band' ? 3 : type === 'row' ? Math.max(2.4, stone + 0.8) : 2),
    bandThickness: clamp(input.bandThickness, 0.8, 4, 1.6),
    profile: BAND_PROFILES[input.profile] ? input.profile : type === 'band' ? 'comfort' : type === 'row' ? 'flat' : 'dome',
  }
  if (type !== 'band') {
    out.stoneDiameter = stone
    // 镶口内径比石头直径大出的余量（石位公差）。默认 0.05 mm 是占位值，按工厂镶石工艺调整
    out.seatClearance = clamp(input.seatClearance, 0, 0.3, 0.05)
  }
  if (type === 'solitaire') out.prongs = [4, 6].includes(Number(input.prongs)) ? Number(input.prongs) : 6
  if (type === 'row') {
    // 排钻只铺在戒圈上半部分：最多铺到 200° 的弧
    const pitch = (stone + 0.15) / (out.innerDiameter / 2 + out.bandThickness)
    out.stoneCount = Math.round(clamp(input.stoneCount, 3, Math.max(3, Math.floor((200 * Math.PI / 180) / pitch)), 7))
    if (out.bandWidth < stone + 0.6) out.bandWidth = round3(stone + 0.6) // 石头两侧各留至少 0.3 mm 的槽壁
    const floor = round3(0.45 * stone + 0.4) // 底尖下面至少留 0.4 mm 的金属
    if (out.bandThickness < floor) out.bandThickness = Math.min(4, floor)
    out.profile = 'flat' // 槽镶要求戒面是平的
  }
  return out
}

// —— 截面 ——
const area2 = profile => profile.reduce((sum, [r, z], i) => { const [r2, z2] = profile[(i + 1) % profile.length]; return sum + r * z2 - r2 * z }, 0)
/** 截面统一成逆时针（r 向右、z 向上看），去掉重复点 */
function ccw(profile) {
  const clean = profile.filter(([r, z], i) => { const [pr, pz] = profile[(i + profile.length - 1) % profile.length]; return Math.hypot(r - pr, z - pz) > 1e-7 })
  if (clean.some(([r]) => r < -1e-9)) throw problem('截面越过了旋转轴。')
  return area2(clean) < 0 ? clean.reverse() : clean
}
function bandProfile({innerDiameter, bandWidth: w, bandThickness: t, profile}) {
  const r0 = innerDiameter / 2, r1 = r0 + t, half = w / 2, c = Math.min(0.15, t / 6, w / 8)
  if (profile === 'flat') return ccw([[r0 + c, -half], [r1 - c, -half], [r1, -half + c], [r1, half - c], [r1 - c, half], [r0 + c, half], [r0, half - c], [r0, -half + c]])
  // 弧面：外侧是过 (边厚, ±半宽) 和 (r1, 0) 的圆弧；内弧舒适：内侧再向手指方向微微鼓起（边缘比中间高 0.12 mm）
  const edge = r0 + Math.max(0.5, t * 0.45), sag = r1 - edge
  const radius = (half * half + sag * sag) / (2 * sag), centre = r1 - radius
  const points = [], N = 48
  const a0 = Math.asin(half / radius)
  for (let i = 0; i <= N; i++) { const a = -a0 + 2 * a0 * i / N; points.push([centre + radius * Math.cos(a), radius * Math.sin(a)]) }
  if (profile === 'comfort') {
    const lift = Math.min(0.12, t / 8), ir = (half * half + lift * lift) / (2 * lift), ic = r0 + ir, b0 = Math.asin(half / ir), M = 24
    for (let i = 0; i <= M; i++) { const b = b0 - 2 * b0 * i / M; points.push([ic - ir * Math.cos(b), ir * Math.sin(b)]) }
  } else points.push([r0 + c, half], [r0, half - c], [r0, -half + c], [r0 + c, -half])
  return ccw(points)
}
// 圆形明亮式的标准比例：台面 57%，冠高 15%，腰厚 3%，亭深 43%，底尖留 2% 的小平面
function stoneProfile(d) {
  const g = 0.03 * d / 2
  return ccw([[0, -0.43 * d - g], [0.01 * d, -0.43 * d - g], [d / 2, -g], [d / 2, g], [0.285 * d, 0.15 * d + g], [0, 0.15 * d + g]])
}
// 石位刀具：比石头大出石位余量。open 为 true 时腰棱以上是直筒（槽镶：石头从上面放进去）；否则就是放大的石头外形（爪镶：在爪上切出卡位）
function cutterProfile(d, clearance, open) {
  const D = d + clearance, g = 0.03 * D / 2
  return open ? ccw([[0, -0.43 * D - g], [0.01 * D, -0.43 * D - g], [D / 2, -g], [D / 2, 0.4 * D], [0, 0.4 * D]]) : stoneProfile(D)
}
const frame = (origin, axis, ref) => ({origin, axis, ref})

/**
 * 按参数生成戒指的全部实体。返回 {params, solids:[{name, kind:'metal'|'stone', frame, profile}], stones:[…清单]}
 */
export function buildRing(input, settings = {}) {
  const p = ringParams(input)
  const R = p.innerDiameter / 2, top = R + p.bandThickness
  const solids = [{name: '戒圈', kind: 'metal', frame: frame([0, 0, 0], [1, 0, 0], [0, 0, 1]), profile: bandProfile(p)}]
  const stones = [], cutters = []
  if (p.type === 'solitaire') {
    // 爪镶戒头：上下两圈托架（上圈托住亭部，下圈坐在戒圈上）+ 向外张开、上细下粗、圆头的镶爪。比实心漏斗省金，也是常见的做法
    const d = p.stoneDiameter, zg = top + 0.2 + 0.445 * d // 腰棱高度：底尖悬在戒圈上方 0.2 mm，不钻进戒圈
    const z = frame([0, 0, 0], [0, 0, 1], [1, 0, 0])
    const tube = Math.min(0.55, Math.max(0.32, 0.07 * d)) // 托架圆丝的半径
    const pavilion = rho => zg - 0.43 * d * (1 - 2 * rho / d) // 亭部表面在半径 rho 处的高度
    const ringOf = (rho, zc) => { const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI; pts.push([rho + tube * Math.cos(a), zc + tube * Math.sin(a)]) } return ccw(pts) }
    const upperRho = 0.74 * d / 2 + p.seatClearance / 2, upperZ = pavilion(upperRho) - tube * 0.92
    const lowerRho = Math.max(tube + 0.25, 0.42 * d / 2), lowerZ = top + tube - 0.3 // 下圈压进戒圈 0.3 mm
    solids.push({name: '上托圈', kind: 'metal', frame: z, profile: ringOf(upperRho, upperZ)})
    if (upperZ - lowerZ > tube * 1.2) solids.push({name: '下托圈', kind: 'metal', frame: z, profile: ringOf(lowerRho, lowerZ)})
    const pr = Math.min(0.6, Math.max(0.38, 0.08 * d + 0.2)) // 爪在腰棱处的半径
    const base = [lowerRho + tube * 0.3, lowerZ - tube * 0.6], tip = [d / 2 + pr * 0.6, zg + 0.11 * d] // 爪的中心线：从下托圈外沿到腰棱外侧上方
    const length = Math.hypot(tip[0] - base[0], tip[1] - base[1]), lean = [(tip[0] - base[0]) / length, (tip[1] - base[1]) / length]
    const rb = pr * 1.2, rt = pr * 0.85, dome = []
    for (let i = 0; i <= 5; i++) { const a = i / 6 * Math.PI / 2; dome.push([Math.max(0.06, rt * Math.cos(a)), length - rt + rt * Math.sin(a)]) }
    const prongProfile = ccw([[0, 0], [rb, 0], ...dome, [0.06, length], [0, length]])
    for (let k = 0; k < p.prongs; k++) {
      const a = (k + 0.5) / p.prongs * 2 * Math.PI, out = [Math.cos(a), Math.sin(a), 0]
      const axis = [out[0] * lean[0], out[1] * lean[0], lean[1]]
      solids.push({name: '镶爪 ' + (k + 1), kind: 'metal', frame: frame([out[0] * base[0], out[1] * base[0], base[1]], axis, [-Math.sin(a), Math.cos(a), 0]), profile: prongProfile})
    }
    solids.push({name: '主石', kind: 'stone', frame: frame([0, 0, zg], [0, 0, 1], [1, 0, 0]), profile: stoneProfile(d)})
    cutters.push({name: '主石石位', kind: 'cutter', frame: frame([0, 0, zg], [0, 0, 1], [1, 0, 0]), profile: cutterProfile(d, p.seatClearance, false)})
    stones.push({role: '主石', cut: '圆形明亮式', diameter: round3(d), carat: roundCarat(d), count: 1, seat: round3(d + p.seatClearance), prongs: p.prongs,
      prongDiameter: round3(pr * 2), girdleHeight: round3(zg - R)})
  }
  if (p.type === 'bezel') {
    // 包镶：一圈金属筒包住石头。筒内有一级台阶托住腰棱，筒口高出腰棱，镶石时把筒口压向石头
    const d = p.stoneDiameter, zg = top + 0.2 + 0.445 * d, seat = d / 2 + p.seatClearance / 2
    const wall = Math.min(0.8, Math.max(0.45, 0.08 * d + 0.2)), outer = seat + wall, bore = Math.max(0.3, d / 2 - 0.35)
    const h = zg - top + 0.3 + outer * outer / (2 * top) // 筒底埋进戒圈：补上戒圈顶面的弧度
    const lip = 0.1 * d, ledge = -0.03 * d
    const f = frame([0, 0, zg], [0, 0, 1], [1, 0, 0])
    solids.push({name: '包镶筒', kind: 'metal', frame: f, profile: ccw([[bore, -h], [Math.max(bore + 0.45, outer * 0.68), -h], [outer, -0.2 * d], [outer, lip - 0.12], [outer - 0.12, lip], [seat, lip], [seat, ledge], [bore, ledge - (seat - bore)]])}) // 筒身上大下小，筒口倒角
    solids.push({name: '主石', kind: 'stone', frame: f, profile: stoneProfile(d)})
    cutters.push({name: '主石石位', kind: 'cutter', frame: f, profile: cutterProfile(d, p.seatClearance, false)})
    stones.push({role: '主石', cut: '圆形明亮式', diameter: round3(d), carat: roundCarat(d), count: 1, seat: round3(d + p.seatClearance), wall: round3(wall), girdleHeight: round3(zg - R)})
  }
  if (p.type === 'row') {
    // 槽镶：石头沉在戒圈里，腰棱略低于戒面，台面略高出戒面；石位由宝石实体对戒圈做差集得到（金重里已扣掉）
    const d = p.stoneDiameter, zg = top - 0.05 * d, pitch = (d + 0.15) / top
    for (let k = 0; k < p.stoneCount; k++) {
      const a = (k - (p.stoneCount - 1) / 2) * pitch, axis = [0, Math.sin(a), Math.cos(a)]
      const f = frame(axis.map(v => v * zg), axis, [1, 0, 0])
      solids.push({name: '排钻 ' + (k + 1), kind: 'stone', frame: f, profile: stoneProfile(d)})
      cutters.push({name: '石位 ' + (k + 1), kind: 'cutter', frame: f, profile: cutterProfile(d, p.seatClearance, true)})
    }
    stones.push({role: '排钻', cut: '圆形明亮式', diameter: round3(d), carat: roundCarat(d), count: p.stoneCount, seat: round3(d + p.seatClearance), pitch: round3(d + 0.15)})
  }
  const spare = Number.isFinite(Number(settings.stoneSpare)) ? Number(settings.stoneSpare) : 5
  for (const stone of stones) { stone.totalCarat = round3(stone.carat * stone.count); stone.order = stone.count > 1 ? withSpare(stone.count, spare) : stone.count }
  return {params: p, solids, stones, cutters}
}

// —— 体积 ——
/** 旋转体体积（精确）：V = 2π ∬ r dA */
export function solidVolume({profile}) {
  let sum = 0
  for (let i = 0; i < profile.length; i++) { const [r1, z1] = profile[i], [r2, z2] = profile[(i + 1) % profile.length]; sum += (r1 * r1 + r1 * r2 + r2 * r2) * (z2 - z1) }
  return Math.abs(sum) * Math.PI / 3
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
/** 点是否在旋转体内 */
function inside(solid, point) {
  const {origin, axis} = solid.frame, d = [point[0] - origin[0], point[1] - origin[1], point[2] - origin[2]]
  const z = dot(d, axis), r = Math.hypot(d[0] - axis[0] * z, d[1] - axis[1] * z, d[2] - axis[2] * z)
  let hit = false
  const profile = solid.profile
  for (let i = 0, j = profile.length - 1; i < profile.length; j = i++) {
    const [ri, zi] = profile[i], [rj, zj] = profile[j]
    if ((zi > z) !== (zj > z) && r < (rj - ri) * (z - zi) / (zj - zi) + ri) hit = !hit
  }
  return hit
}
function bounds(solid) {
  const {origin, axis} = solid.frame
  const rMax = Math.max(...solid.profile.map(([r]) => r)), zs = solid.profile.map(([, z]) => z), z0 = Math.min(...zs), z1 = Math.max(...zs)
  const min = [], max = []
  for (let a = 0; a < 3; a++) {
    const reach = rMax * Math.sqrt(Math.max(0, 1 - axis[a] * axis[a])), lo = origin[a] + axis[a] * z0, hi = origin[a] + axis[a] * z1
    min[a] = Math.min(lo, hi) - reach; max[a] = Math.max(lo, hi) + reach
  }
  return {min, max}
}
/**
 * 几个实体合在一起的体积（部件之间有少量重叠：镶口插进戒圈、镶爪贴着镶口）。
 * 各部件体积精确可算，重叠部分在后一个部件的范围内按格点估算后扣掉。
 */
export function unionVolume(solids, samples = 60) {
  let total = 0
  solids.forEach((solid, index) => {
    const volume = solidVolume(solid)
    const earlier = solids.slice(0, index)
    if (!earlier.length) { total += volume; return }
    const {min, max} = bounds(solid), step = [0, 1, 2].map(a => (max[a] - min[a]) / samples)
    let own = 0, shared = 0
    for (let i = 0; i < samples; i++) for (let j = 0; j < samples; j++) for (let k = 0; k < samples; k++) {
      const point = [min[0] + (i + 0.5) * step[0], min[1] + (j + 0.5) * step[1], min[2] + (k + 0.5) * step[2]]
      if (!inside(solid, point)) continue
      own++
      if (earlier.some(other => inside(other, point))) shared++
    }
    total += volume * (own ? 1 - shared / own : 1)
  })
  return total
}

/** 宝石占掉的金属体积（石位）：在每颗宝石的范围内按格点估算它与金属重合的部分 */
export function seatVolume(metal, stones, samples = 40) {
  let total = 0
  for (const stone of stones) {
    const {min, max} = bounds(stone), step = [0, 1, 2].map(a => (max[a] - min[a]) / samples)
    let own = 0, shared = 0
    for (let i = 0; i < samples; i++) for (let j = 0; j < samples; j++) for (let k = 0; k < samples; k++) {
      const point = [min[0] + (i + 0.5) * step[0], min[1] + (j + 0.5) * step[1], min[2] + (k + 0.5) * step[2]]
      if (!inside(stone, point)) continue
      own++
      if (metal.some(other => inside(other, point))) shared++
    }
    if (own) total += solidVolume(stone) * shared / own
  }
  return total
}

// —— 网格 ——
const toWorld = ({origin, axis, ref}, r, z, angle) => {
  const side = cross(axis, ref), c = Math.cos(angle) * r, s = Math.sin(angle) * r
  return [origin[0] + axis[0] * z + ref[0] * c + side[0] * s, origin[1] + axis[1] * z + ref[1] * c + side[1] * s, origin[2] + axis[2] * z + ref[2] * c + side[2] * s]
}
/** 把若干旋转体细分成一个三角网格（各部件各自封闭，朝外） */
export function tessellate(solids, segments = 128) {
  const positions = [], indices = [], kinds = [], parts = []
  let part = 0
  for (const solid of solids) {
    const start = indices.length
    const n = solid.profile.length, base = positions.length / 3
    const turns = Math.max(24, Math.round(segments * Math.min(1, Math.max(...solid.profile.map(([r]) => r)) / 6 + 0.3)))
    for (let k = 0; k < turns; k++) for (const [r, z] of solid.profile) positions.push(...toWorld(solid.frame, r, z, k / turns * 2 * Math.PI))
    for (let k = 0; k < turns; k++) for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, k2 = (k + 1) % turns
      const a = base + k * n + i, a2 = base + k2 * n + i, b = base + k * n + j, b2 = base + k2 * n + j
      if (solid.profile[i][0] > 1e-9) indices.push(a, a2, b)
      if (solid.profile[j][0] > 1e-9) indices.push(a2, b2, b)
    }
    for (let t = start; t < indices.length; t += 3) { kinds.push(solid.kind === 'stone' ? 1 : 0); parts.push(part) }
    part++
  }
  const out = {positions: new Float32Array(positions), indices: new Uint32Array(indices), kinds: Uint8Array.from(kinds), parts: Int32Array.from(parts)}
  out.min = [Infinity, Infinity, Infinity]; out.max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < positions.length; i += 3) for (let a = 0; a < 3; a++) { out.min[a] = Math.min(out.min[a], positions[i + a]); out.max[a] = Math.max(out.max[a], positions[i + a]) }
  return out
}

// —— STEP（AP214，B-rep 实体） ——
const num = value => { const text = (Math.abs(value) < 5e-10 ? 0 : value).toFixed(9).replace(/0+$/, ''); return text.endsWith('.') ? text : text }
const quote = text => "'" + String(text).replace(/[^\x20-\x7e]/g, ch => '\\X2\\' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0') + '\\X0\\').replace(/'/g, "''") + "'"
/**
 * 写 STEP 文件：每个部件一个 MANIFOLD_SOLID_BREP。截面的每条边转一圈得到一个面——竖直边是圆柱面，水平边是平面，斜边是圆锥面；
 * 截面的每个顶点转一圈是一条整圆的边。
 */
export function stepFile(solids, title = 'ring') {
  const lines = []
  const add = text => { lines.push(text); return '#' + lines.length }
  const point = v => add('CARTESIAN_POINT(\'\',(' + v.map(num).join(',') + '))')
  const direction = v => add('DIRECTION(\'\',(' + v.map(num).join(',') + '))')
  const placement = (o, axis, ref) => add('AXIS2_PLACEMENT_3D(\'\',' + point(o) + ',' + direction(axis) + ',' + direction(ref) + ')')
  const context = add("APPLICATION_CONTEXT('core data for automotive mechanical design processes')")
  add("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000," + context + ')')
  const productContext = add("PRODUCT_CONTEXT(''," + context + ",'mechanical')")
  const product = add('PRODUCT(' + quote(title) + ',' + quote(title) + ",'',(" + productContext + '))')
  const formation = add("PRODUCT_DEFINITION_FORMATION('',''," + product + ')')
  const definitionContext = add("PRODUCT_DEFINITION_CONTEXT('part definition'," + context + ",'design')")
  const definition = add("PRODUCT_DEFINITION('design',''," + formation + ',' + definitionContext + ')')
  const shape = add("PRODUCT_DEFINITION_SHAPE('',''," + definition + ')')
  const mm = add('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))')
  const radian = add('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))')
  const steradian = add('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())')
  const accuracy = add('UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-6),' + mm + ",'distance_accuracy_value','')")
  const geometry = add('(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((' + accuracy + '))GLOBAL_UNIT_ASSIGNED_CONTEXT((' + mm + ',' + radian + ',' + steradian + "))REPRESENTATION_CONTEXT('',''))")
  const world = placement([0, 0, 0], [0, 0, 1], [1, 0, 0])
  const breps = []
  for (const solid of solids) {
    const {origin, axis, ref} = solid.frame, profile = solid.profile, n = profile.length
    const along = z => [origin[0] + axis[0] * z, origin[1] + axis[1] * z, origin[2] + axis[2] * z]
    const flipped = axis.map(v => -v)
    // 每个不在轴上的顶点：一条整圆的边
    const circles = profile.map(([r, z]) => {
      if (r < 1e-9) return null
      const vertex = add("VERTEX_POINT(''," + point(toWorld(solid.frame, r, z, 0)) + ')')
      const circle = add("CIRCLE(''," + placement(along(z), axis, ref) + ',' + num(r) + ')')
      return add("EDGE_CURVE(''," + vertex + ',' + vertex + ',' + circle + ',.T.)')
    })
    const faces = []
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [r1, z1] = profile[i], [r2, z2] = profile[j], dr = r2 - r1, dz = z2 - z1
      if (r1 < 1e-9 && r2 < 1e-9) continue // 落在轴上的边不成面
      let surface, sense
      if (Math.abs(dz) < 1e-9) { surface = add("PLANE(''," + placement(along(z1), axis, ref) + ')'); sense = dr < 0 }
      else if (Math.abs(dr) < 1e-9) { surface = add("CYLINDRICAL_SURFACE(''," + placement(along(Math.min(z1, z2)), axis, ref) + ',' + num(r1) + ')'); sense = dz > 0 }
      else {
        // 圆锥面：放在半径较小的一端，轴朝半径变大的方向
        const small = r1 < r2 ? [r1, z1] : [r2, z2], rising = (dr > 0) === (dz > 0)
        if (small[0] < 1e-9) throw problem('截面的斜边不能直接连到旋转轴上（请留一个小平面）。')
        surface = add("CONICAL_SURFACE(''," + placement(along(small[1]), rising ? axis : flipped, ref) + ',' + num(small[0]) + ',' + num(Math.atan(Math.abs(dr / dz))) + ')')
        sense = dz > 0
      }
      // 面的边界：起点那圈正向、终点那圈反向（截面逆时针、面朝外时成立）
      const loops = []
      for (const [edge, forward] of [[circles[i], true], [circles[j], false]]) {
        if (!edge) continue
        const oriented = add("ORIENTED_EDGE('',*,*," + edge + ',' + (forward ? '.T.' : '.F.') + ')')
        const loop = add("EDGE_LOOP('',(" + oriented + '))')
        loops.push(add((loops.length ? 'FACE_BOUND' : 'FACE_OUTER_BOUND') + "(''," + loop + ',.T.)'))
      }
      faces.push(add("ADVANCED_FACE('',(" + loops.join(',') + '),' + surface + ',' + (sense ? '.T.' : '.F.') + ')'))
    }
    const shell = add("CLOSED_SHELL('',(" + faces.join(',') + '))')
    breps.push(add('MANIFOLD_SOLID_BREP(' + quote((solid.kind === 'stone' ? 'STONE ' : 'METAL ') + solid.name) + ',' + shell + ')'))
  }
  const representation = add("ADVANCED_BREP_SHAPE_REPRESENTATION(''," + '(' + [world, ...breps].join(',') + '),' + geometry + ')')
  add('SHAPE_DEFINITION_REPRESENTATION(' + shape + ',' + representation + ')')
  const stamp = new Date().toISOString().slice(0, 19)
  return 'ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION((\'FORMA parametric ring, unit mm\'),\'2;1\');\nFILE_NAME(' + quote(title + '.step') + ",'" + stamp + "',(''),(''),'FORMA','FORMA','');\n" +
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));\nENDSEC;\nDATA;\n" + lines.map((text, i) => '#' + (i + 1) + '=' + text + ';').join('\n') + '\nENDSEC;\nEND-ISO-10303-21;\n'
}
export {roundDiameter}
