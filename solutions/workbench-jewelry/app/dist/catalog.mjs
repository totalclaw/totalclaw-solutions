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
  ]
}
export const defaults = {
  metal: ['18K黄金'], type: ['默认戒指'], style: ['高级珠宝'], craft: [], detail: [], finish: ['镜面抛光','高亮边缘'],
  outline: ['圆润饱满'], structure: [], layers: [], stone: ['坦桑石'], accent: ['小钻点缀'], setting: ['主辅石'], cut: ['椭圆形']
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
  const join = (...fields) => fields.flatMap(f => c[f] || []).join('、') || '未指定'
  return [['类型',join('type')],['材质',join('metal')],['风格',join('style')],['工艺',join('craft','detail','finish')],
    ['版型',join('outline','structure','layers')],['镶嵌','主石：'+join('stone')+'、辅石：'+join('accent')],
    ['排石',join('setting')],['主石切工',join('cut')]]
}
