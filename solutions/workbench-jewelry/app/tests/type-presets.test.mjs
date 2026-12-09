// 选戒指类型时带出推荐参数：每个类型都有、值都在目录里；只填空着的和仍是上个类型推荐值的项
import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,typePresets,applyTypePreset,validateSpec} from '../dist/catalog.mjs'

const empty=()=>validateSpec({idea:'',choices:{}}).choices

test('十种类型都有推荐参数，且都通过目录校验',()=>{
  assert.deepEqual(Object.keys(typePresets).sort(),[...catalog.类型[0].values].sort())
  for (const [type,choices] of Object.entries(typePresets)) validateSpec({idea:'',choices:{...choices,type:[type]}})
})

test('空白草稿选「装饰戒」：带出材质、风格、工艺、版型、镶嵌',()=>{
  const c=applyTypePreset(empty(),'装饰戒')
  assert.deepEqual(c.type,['装饰戒'])
  assert.deepEqual(c.metal,['Pt950铂金']);assert.deepEqual(c.style,['节日礼物']);assert.deepEqual(c.finish,['哑光磨砂'])
  assert.deepEqual([c.outline,c.structure,c.layers],[['圆形'],['默认'],['高浮雕']])
  assert.deepEqual([c.stone,c.accent],[['无主石'],['无辅石']])
})

test('换类型：用户自己选的保留，仍是上个类型推荐值的换成新类型的；新类型没有的推荐项清空',()=>{
  let c=applyTypePreset(empty(),'装饰戒')
  c={...c,metal:['18K黄金']}
  c=applyTypePreset(c,'围镶戒','装饰戒')
  assert.deepEqual(c.metal,['18K黄金'],'用户改过的材质不动')
  assert.deepEqual([c.stone,c.setting,c.style],[['蓝宝石'],['围镶布局'],['彩宝设计']])
  assert.deepEqual(c.layers,[],'围镶戒没有层次推荐，装饰戒的「高浮雕」清掉')
  validateSpec({idea:'',choices:c})
})
