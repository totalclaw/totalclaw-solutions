// 生产尺寸与用料估算：圈号换内径、模型换算成毫米、金重和损耗
import test from 'node:test'
import assert from 'node:assert/strict'
import {RING_SIZES_HK, ringSize, metalOf, lossSettings, productionEstimate, DEFAULT_LOSS} from '../dist/production.mjs'
import {catalog, validateSpec, defaults} from '../dist/catalog.mjs'

test('港度圈号：5–30 号内径递增，目录里的圈号都查得到；没选按 13 号',()=>{
  const sizes=Object.keys(RING_SIZES_HK).map(Number)
  assert.deepEqual(sizes,Array.from({length:26},(_,i)=>i+5))
  assert.ok(sizes.every((s,i)=>!i || RING_SIZES_HK[s]>RING_SIZES_HK[sizes[i-1]]))
  assert.equal(RING_SIZES_HK[13],16.6);assert.equal(RING_SIZES_HK[10],15.5);assert.equal(RING_SIZES_HK[16],17.7)
  for (const label of catalog.尺寸[0].values) assert.equal(ringSize({size:[label]}).assumed,false)
  assert.deepEqual(ringSize({}),{size:13,diameter:16.6,assumed:true})
  assert.deepEqual(validateSpec({idea:'',choices:{...defaults,size:['16号']}}).choices.size,['16号'])
})
test('材质：先看所选，没选看构想；认不出就不估重',()=>{
  assert.equal(metalOf({choices:{metal:['Pt950铂金']}}).density,20.1)
  assert.deepEqual([metalOf({idea:'以黄金打造的女戒'}).name,metalOf({idea:'以黄金打造的女戒'}).assumed],['18K黄金',true])
  assert.equal(metalOf({idea:'一枚戒指'}),null)
  for (const name of catalog.材质.flatMap(g=>g.values)) assert.ok(metalOf({choices:{metal:[name]}}),name+' 有密度')
})
test('损耗设置：非法值退回默认，合法值生效',()=>{
  assert.deepEqual(lossSettings().loss,DEFAULT_LOSS.loss);assert.equal(lossSettings().custom,false)
  const custom=lossSettings({shrink:2,loss:{K金:12,铂金:-1},stoneSpare:'x'})
  assert.equal(custom.shrink,2);assert.equal(custom.loss.K金,12);assert.equal(custom.loss.铂金,DEFAULT_LOSS.loss.铂金);assert.equal(custom.stoneSpare,DEFAULT_LOSS.stoneSpare)
})
test('换算成毫米并估金重：内径对到圈号，体积按比例三次方，含损耗用金量',()=>{
  // 模型单位里内径 0.8、体积 0.03；16 号内径 17.7 mm → 比例 22.125
  const report={axis:0,size:[0.2,1,0.95],hole:{diameter:0.8},band:{width:0.15,thickness:0.08,minThickness:0.07},volume:0.03,watertight:true,pieces:1}
  const out=productionEstimate(report,{choices:{size:['16号'],metal:['18K黄金']}},{loss:{K金:10},shrink:2})
  assert.equal(out.scale,22.125)
  assert.deepEqual(out.size,{width:4.425,height:22.125,across:21.019})
  assert.deepEqual(out.band,{width:3.319,thickness:1.77,minThickness:1.549})
  assert.equal(out.volume,324.916) // 0.03 × 22.125³
  assert.equal(out.metal.net,5.036) // 0.324915 cm³ × 15.5
  assert.equal(out.metal.gross,5.54);assert.equal(out.metal.pure,4.155)
  assert.equal(out.castScale,22.5675);assert.equal(out.reliable,true)
  assert.equal(productionEstimate({...report,hole:null},{}),null)
  assert.equal(productionEstimate({...report,watertight:false},{}).reliable,false)
})
