// 生产尺寸与用料估算（页面和本机服务共用，纯计算）：圈号换内径、按内径把模型换算成毫米、金重、损耗。
// 长度一律毫米，保留到 0.001 mm；重量克，保留到 0.001 g。

/** 港度圈号 → 戒指内圈直径（毫米）。数据来源：周生生（香港地区）圈度表，5–30 号 */
export const RING_SIZES_HK = {
  5: 13.8, 6: 14.1, 7: 14.5, 8: 14.8, 9: 15.2, 10: 15.5, 11: 15.9, 12: 16.2, 13: 16.6, 14: 16.9, 15: 17.3, 16: 17.7,
  17: 18, 18: 18.3, 19: 18.7, 20: 19, 21: 19.4, 22: 19.7, 23: 20.1, 24: 20.4, 25: 20.8, 26: 21.1, 27: 21.5, 28: 21.8, 29: 22.2, 30: 22.5,
}
export const DEFAULT_RING_SIZE = 13
export const ringSizeLabels = Object.keys(RING_SIZES_HK).map(size => size + '号')

// 主石大小（克拉）。圆形明亮式钻石的直径按标准比例估算：克拉 ≈ 直径³ × 0.0037（1 克拉约 6.47 mm）
export const STONE_SIZES = {'10分': 0.1, '20分': 0.2, '30分': 0.3, '50分': 0.5, '70分': 0.7, '1克拉': 1, '1.5克拉': 1.5, '2克拉': 2, '3克拉': 3}
export const stoneSizeLabels = Object.keys(STONE_SIZES)
export const roundDiameter = carat => Math.round(Math.cbrt(carat / 0.0037) * 100) / 100
export const roundCarat = diameter => Math.round(diameter ** 3 * 0.0037 * 1000) / 1000

/** 所选圈号的内径；没选时按 13 号并标记 assumed */
export function ringSize(choices = {}) {
  const picked = Number.parseInt((choices.size || [])[0], 10)
  const size = RING_SIZES_HK[picked] ? picked : DEFAULT_RING_SIZE
  return {size, diameter: RING_SIZES_HK[size], assumed: !RING_SIZES_HK[picked]}
}

// 金属密度（g/cm³，参考值：合金配比不同会有 ±3% 左右的出入）和成色。拼色、双色按主体金属估
export const METALS = {
  足金: {density: 19.3, fineness: 0.999, kind: '足金'},
  '18K黄金': {density: 15.5, fineness: 0.75, kind: 'K金'},
  '18K白金': {density: 15.6, fineness: 0.75, kind: 'K金'},
  '18K玫瑰金': {density: 15.1, fineness: 0.75, kind: 'K金'},
  '18K双色黄白': {density: 15.5, fineness: 0.75, kind: 'K金'},
  '18K双色玫白': {density: 15.3, fineness: 0.75, kind: 'K金'},
  '14K金': {density: 13.1, fineness: 0.585, kind: 'K金'},
  金银拼色: {density: 15.5, fineness: 0.75, kind: 'K金', mixed: true},
  Pt950铂金: {density: 20.1, fineness: 0.95, kind: '铂金'},
  '925银': {density: 10.36, fineness: 0.925, kind: '银'},
  泰银: {density: 10.36, fineness: 0.925, kind: '银'},
}
/** 没选材质时看构想里写的金属 */
export function metalOf({choices = {}, idea = ''} = {}) {
  const picked = (choices.metal || [])[0]
  if (METALS[picked]) return {name: picked, ...METALS[picked]}
  const said = String(idea).match(/足金|18K黄金|18K白金|18K玫瑰金|14K金|Pt950|铂金|925银|泰银|白金|玫瑰金|黄金|银/)?.[0]
  const name = {Pt950: 'Pt950铂金', 铂金: 'Pt950铂金', 白金: '18K白金', 玫瑰金: '18K玫瑰金', 黄金: '18K黄金', 银: '925银'}[said] || said
  return METALS[name] ? {name, ...METALS[name], assumed: true} : null
}

/**
 * 损耗设置的默认值。各工厂、各工艺差别很大，这里只是起步用的占位值，必须按合作工厂的实际数字改：
 * - shrink：铸造收缩补偿（线性，%）。导出给工厂的模型按这个比例放大，铸出来缩回设计尺寸。
 * - loss：加工损耗率（%），按金属大类：铸造水口回收后的净损耗 + 执模、打磨、抛光损耗。用金量 = 净重 ×（1 + 损耗率）。
 * - stoneSpare：配石备用率（%）。小钻按颗数多备，向上取整。
 */
export const DEFAULT_LOSS = {shrink: 1.5, loss: {足金: 3, K金: 8, 铂金: 10, 银: 6}, stoneSpare: 5}
export function lossSettings(saved = {}) {
  const number = (value, fallback, max) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= max ? Number(value) : fallback
  const loss = {}
  for (const kind of Object.keys(DEFAULT_LOSS.loss)) loss[kind] = number(saved.loss?.[kind], DEFAULT_LOSS.loss[kind], 50)
  return {shrink: number(saved.shrink, DEFAULT_LOSS.shrink, 10), loss, stoneSpare: number(saved.stoneSpare, DEFAULT_LOSS.stoneSpare, 100),
    custom: !!saved && Object.keys(saved).length > 0,
    // 哪些数是用工厂实测数据校准出来的（其余是默认值或手填）
    calibrated: {shrink: saved.calibration?.shrink || null, loss: Object.fromEntries(Object.keys(DEFAULT_LOSS.loss).map(kind => [kind, saved.calibration?.loss?.[kind] || null]))}}
}
/**
 * 用一次打样的实测数据算铸造收缩：model 为送去铸造的模型（蜡模）上某个尺寸，cast 为铸件上同一处的实测尺寸（毫米）。
 * 返回需要的放大比例（%）：模型要比成品大这么多，铸出来才是设计尺寸。量大尺寸（如外径）更准。
 */
export function shrinkFromSample(model, cast) {
  model = Number(model); cast = Number(cast)
  if (!(model > 0) || !(cast > 0)) throw Error('请填模型尺寸和铸件实测尺寸（毫米）。')
  const rate = (model / cast - 1) * 100
  if (rate < 0 || rate > 10) throw Error('算出的收缩是 ' + rate.toFixed(2) + '%，不在 0–10% 之间，请检查两个尺寸是不是同一处。')
  return Math.round(rate * 100) / 100
}
/**
 * 用一单的称重数据算加工损耗率：issued 发料重，finished 成品净重（不含石），recovered 回收的水口、金粉（克，可不填）。
 * 损耗率 =（发料 − 回收 − 成品）÷ 成品，与「用金量 = 净重 ×（1 + 损耗率）」的口径一致。
 */
export function lossFromSample(issued, finished, recovered = 0) {
  issued = Number(issued); finished = Number(finished); recovered = Number(recovered) || 0
  if (!(issued > 0) || !(finished > 0) || recovered < 0) throw Error('请填发料重和成品净重（克）。')
  const rate = (issued - recovered - finished) / finished * 100
  if (rate < 0 || rate > 50) throw Error('算出的损耗率是 ' + rate.toFixed(2) + '%，不在 0–50% 之间，请检查重量。')
  return Math.round(rate * 100) / 100
}

const mm = value => Math.round(value * 1000) / 1000
/**
 * 把模型检查结果（模型单位）换算成生产数据。
 * report 来自 server/mesh.mjs 的 analyzeMesh；spec 为款式参数；settings 为损耗设置。
 * 返回 null 表示模型里找不到戒孔，没法定尺寸。
 */
export function productionEstimate(report, spec = {}, settings) {
  if (!report?.hole?.diameter) return null
  const loss = lossSettings(settings)
  const ring = ringSize(spec.choices)
  const scale = ring.diameter / report.hole.diameter // 模型单位 → 毫米
  const axis = report.axis, rest = [0, 1, 2].filter(a => a !== axis)
  const out = {
    ring, scale: Math.round(scale * 1e6) / 1e6,
    // 戒臂宽 = 沿戒孔方向的宽度；总高、总宽 = 正对戒孔看的外形
    size: {width: mm(report.size[axis] * scale), height: mm(Math.max(report.size[rest[0]], report.size[rest[1]]) * scale),
      across: mm(Math.min(report.size[rest[0]], report.size[rest[1]]) * scale)},
    band: {width: mm(report.band.width * scale), thickness: mm(report.band.thickness * scale), minThickness: mm(report.band.minThickness * scale)},
    volume: mm(report.volume * scale ** 3), // mm³
    reliable: report.watertight && report.pieces === 1, // 不封闭或裂开时体积不可靠
    shrink: loss.shrink, castScale: Math.round(scale * (1 + loss.shrink / 100) * 1e6) / 1e6,
    lossCustom: loss.custom,
  }
  const metal = metalOf(spec)
  if (metal) {
    const net = out.volume / 1000 * metal.density
    const rate = loss.loss[metal.kind]
    out.metal = {name: metal.name, density: metal.density, fineness: metal.fineness, assumed: !!metal.assumed, mixed: !!metal.mixed,
      net: mm(net), lossRate: rate, gross: mm(net * (1 + rate / 100)), pure: mm(net * (1 + rate / 100) * metal.fineness)}
  }
  return out
}

/**
 * 石头清单（按款式参数能确定的部分）。AI 模型数不出小钻的颗数和尺寸，这些标「待设计师确认」；
 * 参数化模型（parametric.mjs）有确切的颗数和直径，由它另出清单。
 * 返回 [{role, name, cut, carat, diameter, count, spare, note}]
 */
export function stoneList(spec = {}, settings) {
  const c = spec.choices || {}, loss = lossSettings(settings), list = []
  const stone = (c.stone || [])[0], accent = (c.accent || [])[0]
  if (stone && stone !== '无主石') {
    const cut = (c.cut || [])[0], round = !cut || cut === '圆环符号'
    const carat = STONE_SIZES[(c.stoneSize || [])[0]]
    const row = (c.setting || []).includes('排石布局') || (c.type || []).includes('排钻戒')
    list.push({role: '主石', name: stone, cut: round ? '圆形明亮式' : cut, carat: row ? null : carat || null,
      diameter: !row && carat && round && stone === '钻石' ? roundDiameter(carat) : null, count: row ? null : 1, spare: 0,
      note: row ? '一排等大的石头，颗数和单颗尺寸待设计师确认' : !carat ? '未选主石大小' : !round || stone !== '钻石' ? '尺寸按切工和宝石品种由设计师确定' : '直径按标准圆钻比例估算'})
  }
  if (accent && accent !== '无辅石')
    list.push({role: '辅石', name: accent, cut: null, carat: null, diameter: null, count: null, spare: loss.stoneSpare, note: '颗数和尺寸待设计师确认；配石按备用率 ' + loss.stoneSpare + '% 多备（向上取整）'})
  return list
}
/** 配石数量：颗数按备用率多备，向上取整 */
export const withSpare = (count, sparePercent) => Math.ceil(count * (1 + sparePercent / 100))
