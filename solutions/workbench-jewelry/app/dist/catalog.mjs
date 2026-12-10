import {ringSizeLabels, stoneSizeLabels} from './production.mjs'
const words = value => value.split('、')
const group = (name, field, values, limit = 1) => ({name, field, values: words(values), limit})
export const catalog = {
  类型: [group('类型', 'type', '默认戒指、单头女戒、常规女戒、常规男戒、素圈戒、开口戒、宽版戒、装饰戒、排钻戒、围镶戒')],
  风格: [group('风格', 'style', '高级珠宝、彩宝设计、多材质风格、轻奢日常、年轻时尚、婚嫁礼赠、节日礼物')],
  版型: [
    group('整体轮廓', 'outline', '圆形、盾牌形、椭圆型、方圆结合、外圆内方、圆润饱满、纤细轻巧、宽厚版型、异形轮廓'),
    group('结构类型', 'structure', '默认、可开合'),
    group('层次空间', 'layers', '扁平化、双层叠加、多层立体、镂空透空、浅浮雕、高浮雕', 2)
  ],
  材质: [
    group('足金/K金', 'metal', '足金、18K黄金、18K白金、18K玫瑰金、18K双色黄白、18K双色玫白、14K金、金银拼色'),
    group('铂金', 'metal', 'Pt950铂金'),
    group('银饰', 'metal', '925银、泰银')
  ],
  工艺: [
    group('常见工艺', 'craft', '古法金、5G黄金、国潮珐琅、黄金錾刻、花丝镶嵌'),
    group('细节工艺', 'detail', '花丝、錾刻、浮雕、点翠效果、珠边、车花、喷砂、织纹、花丝卷草', 2),
    group('表面工艺', 'finish', '镜面抛光、哑光磨砂、拉丝纹理、砂金质感、锤纹肌理、双色分色、做旧氧化、高亮边缘、哑光古银、扭绳边、磨砂亮面对比、掐丝珐琅', 2)
  ],
  镶嵌: [
    group('主石', 'stone', '无主石、钻石、红宝石、蓝宝石、祖母绿、珍珠、碧玺、海蓝宝、坦桑石、摩根石、紫水晶、托帕石、石榴石、欧泊、月光石'),
    group('辅石', 'accent', '无辅石、小钻点缀、彩宝点缀、珍珠点缀、碎钻满镶、渐变辅石'),
    group('排石', 'setting', '单主石、主辅石、排石布局、围镶布局、散点镶嵌、满镶铺石、渐变宝石、中心单钻、环形辅石'),
    group('切工', 'cut', '圆环符号、椭圆形、梨形水滴、马眼形、祖母绿形、公主方形、枕形、心形')
  ],
  // 生产尺寸：圈号按港度，内径见 production.mjs（周生生香港圈度表）。模型按它换算成毫米，用来估金重和导出
  尺寸: [group('圈号（港度）', 'size', ringSizeLabels.join('、')), group('主石大小', 'stoneSize', stoneSizeLabels.join('、'))]
}
export const defaults = {
  metal: ['18K黄金'], type: ['默认戒指'], style: ['高级珠宝'], craft: [], detail: [], finish: ['镜面抛光','高亮边缘'],
  outline: ['圆润饱满'], structure: [], layers: [], stone: ['坦桑石'], accent: ['小钻点缀'], setting: ['主辅石'], cut: ['椭圆形'], size: ['13号'], stoneSize: []
}
// 选戒指类型时带出的推荐参数（每项都必须是上面目录里的值）。只填用户还没选的项，
// 以及仍是上一个类型推荐值、用户没动过的项；用户自己选过的不动。「默认戒指」沿用 defaults
const p = (metal, style, finish, outline, structure, layers, stone, accent, setting, cut, craft = []) =>
  ({metal: [metal], style: [style], craft, detail: [], finish, outline: [outline], structure: structure ? [structure] : [], layers: layers ? [layers] : [],
    stone: [stone], accent: accent ? [accent] : [], setting: setting ? [setting] : [], cut: cut ? [cut] : []})
export const typePresets = {
  默认戒指: (({type, size, stoneSize, ...rest}) => ({...rest, detail: [], structure: [], layers: []}))(defaults),
  单头女戒: p('Pt950铂金', '婚嫁礼赠', ['镜面抛光', '高亮边缘'], '纤细轻巧', '默认', '', '钻石', '无辅石', '单主石', '圆环符号'),
  常规女戒: p('18K玫瑰金', '轻奢日常', ['镜面抛光'], '纤细轻巧', '默认', '', '钻石', '小钻点缀', '主辅石', '圆环符号'),
  常规男戒: p('18K白金', '高级珠宝', ['拉丝纹理', '高亮边缘'], '方圆结合', '默认', '扁平化', '无主石', '无辅石', '', ''),
  素圈戒: p('足金', '轻奢日常', ['镜面抛光'], '圆润饱满', '默认', '扁平化', '无主石', '无辅石', '', '', ['古法金']),
  开口戒: p('18K黄金', '年轻时尚', ['镜面抛光'], '异形轮廓', '可开合', '', '珍珠', '无辅石', '单主石', ''),
  宽版戒: p('18K白金', '年轻时尚', ['拉丝纹理', '高亮边缘'], '宽厚版型', '默认', '浅浮雕', '无主石', '无辅石', '', ''),
  装饰戒: p('Pt950铂金', '节日礼物', ['哑光磨砂'], '圆形', '默认', '高浮雕', '无主石', '无辅石', '', ''),
  // 排钻戒：主石是戒面一排大小相近的圆钻（排石布局），辅石为排钻之间和戒肩的小钻点缀
  排钻戒: p('18K白金', '婚嫁礼赠', ['镜面抛光', '高亮边缘'], '纤细轻巧', '默认', '', '钻石', '小钻点缀', '排石布局', '圆环符号'),
  围镶戒: p('Pt950铂金', '彩宝设计', ['镜面抛光', '高亮边缘'], '圆润饱满', '默认', '', '蓝宝石', '小钻点缀', '围镶布局', '圆环符号'),
}
/** 换类型：返回新的 choices。空着的项、仍等于上一个类型推荐值的项换成新类型的推荐值；其余（用户自己选的）不动 */
export function applyTypePreset(choices, type, previousType) {
  const next = typePresets[type], prev = previousType ? typePresets[previousType] : null
  const out = {...choices, type: [type]}
  if (!next) return out
  const same = (a = [], b = []) => a.length === b.length && a.every((v, i) => v === b[i])
  for (const [field, values] of Object.entries(next)) {
    const current = choices[field] || []
    if (!current.length || (prev && same(current, prev[field]))) out[field] = [...values]
  }
  return out
}
export function validateSpec(spec) {
  if (!spec || typeof spec.idea !== 'string' || spec.idea.length > 1500 || !spec.choices) throw new Error('请检查设计构想和参数。')
  const choices = {}
  const groups = Object.values(catalog).flat()
  for (const field of Object.keys(defaults)) {
    const list = spec.choices[field] ?? []
    const allowed = groups.filter(g => g.field === field)
    if (!Array.isArray(list) || list.length > allowed[0].limit || new Set(list).size !== list.length ||
        list.some(v => !allowed.some(g => g.values.includes(v)))) throw new Error('设计参数超出可选范围。')
    choices[field] = [...list]
  }
  return {idea: spec.idea.trim(), choices}
}
export function infoRows({choices: c}) {
  const join = (fallback, ...fields) => fields.flatMap(f => c[f] || []).join('、') || fallback
  const all = (...fields) => join('未指定', ...fields)
  // 排石、切工空着时生图按「无」处理（无主石、珍珠、素圈等），界面也写「无」，不写「未指定」
  return [['类型',all('type')],['材质',all('metal')],['风格',all('style')],['工艺',all('craft','detail','finish')],
    ['版型',all('outline','structure','layers')],['镶嵌','主石：'+all('stone')+'、辅石：'+all('accent')],
    ['排石',join('无','setting')],['主石切工',join('无','cut')],['圈号',join('13号（默认）','size')],...(c.stoneSize?.length?[['主石大小',c.stoneSize.join('、')]]:[])]
}
