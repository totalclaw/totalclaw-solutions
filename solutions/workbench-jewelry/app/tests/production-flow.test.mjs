// 生产流程：损耗设置按账号保存、审核状态和记录、导出生产文件（含工艺单和石头清单）
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {modelStatus, exportProduction, setReview, saveProductionSettings, productionSettings, calibrateProduction} from '../server/tripo.mjs'
import {stoneList, roundDiameter, roundCarat, withSpare} from '../dist/production.mjs'

/** 圆环 GLB（戒孔沿 x）；gap 为 true 时缺一段 */
function ringGlb({gap=false}={}) {
  const P=[],I=[],major=120,minor=16,R=1,r=0.12,rings=gap?major-8:major
  for (let i=0;i<=rings-(gap?0:1);i++) {const t=i/major*2*Math.PI;for (let j=0;j<minor;j++) {const b=j/minor*2*Math.PI,d=R+r*Math.cos(b);P.push(r*Math.sin(b),d*Math.cos(t),d*Math.sin(t))}}
  const count=P.length/3/minor, at=(i,j)=>(gap?i:i%count)*minor+(j%minor)
  for (let i=0;i<(gap?count-1:count);i++) for (let j=0;j<minor;j++) I.push(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1))
  const positions=new Float32Array(P),indices=new Uint32Array(I)
  const bin=Buffer.concat([Buffer.from(indices.buffer),Buffer.from(positions.buffer)])
  let json=JSON.stringify({asset:{version:'2.0'},buffers:[{byteLength:bin.length}],
    bufferViews:[{buffer:0,byteOffset:0,byteLength:indices.byteLength},{buffer:0,byteOffset:indices.byteLength,byteLength:positions.byteLength}],
    accessors:[{bufferView:0,componentType:5125,count:indices.length,type:'SCALAR'},{bufferView:1,componentType:5126,count:positions.length/3,type:'VEC3'}],
    meshes:[{primitives:[{attributes:{POSITION:1},indices:0}]}]})
  json=Buffer.from(json.padEnd(4*Math.ceil(json.length/4)))
  const header=Buffer.alloc(12);header.write('glTF');header.writeUInt32LE(2,4)
  const chunk=(type,data)=>{const head=Buffer.alloc(8);head.writeUInt32LE(data.length,0);head.write(type,4);return Buffer.concat([head,data])}
  const glb=Buffer.concat([header,chunk('JSON',json),chunk('BIN\0',bin)]);glb.writeUInt32LE(glb.length,8)
  return glb
}
function fixture(t,options) {
  const dir=mkdtempSync(join(tmpdir(),'forma-production-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const spec={idea:'一枚简洁的戒指',choices:{type:['单头女戒'],metal:['18K白金'],size:['16号'],stone:['钻石'],accent:['小钻点缀'],cut:['圆环符号'],stoneSize:['50分'],setting:['单主石']}}
  const design={id:'d',title:'第 1 组 · 方案 A',node:'n',kind:'design',status:'done',file:'one.png',mime:'image/png',spec}
  mkdirSync(join(dir,'d'));writeFileSync(join(dir,'d','one.png'),'x')
  writeFileSync(join(dir,'d','model.glb'),ringGlb(options));writeFileSync(join(dir,'d','tripo.json'),JSON.stringify({status:'done',taskId:'t1',progress:100}))
  return {lib:{dir},project:{canvas:'c',items:[design]},dir}
}

test('损耗设置：按账号保存后金重跟着变；非法值不保存',t=>{
  const {lib,project}=fixture(t)
  const before=modelStatus(lib,project,'d')
  assert.equal(before.settings.custom,false);assert.equal(before.check.production.metal.lossRate,8)
  assert.equal(before.check.production.ring.diameter,17.7)
  assert.throws(()=>saveProductionSettings(lib,{shrink:99,stoneSpare:5,loss:{足金:3,K金:8,铂金:10,银:6}}),{status:400})
  assert.equal(productionSettings(lib).custom,false)
  saveProductionSettings(lib,{shrink:2,stoneSpare:10,loss:{足金:2,K金:12,铂金:9,银:5}})
  const after=modelStatus(lib,project,'d')
  assert.equal(after.settings.custom,true);assert.equal(after.check.production.metal.lossRate,12);assert.equal(after.check.production.shrink,2)
  assert.ok(after.check.production.metal.gross>before.check.production.metal.gross)
})
test('石头清单：主石大小换算直径，辅石按备用率；排钻颗数待定',()=>{
  assert.equal(roundDiameter(1),6.47);assert.equal(roundDiameter(0.5),5.13);assert.equal(roundCarat(6.47),1.002);assert.equal(withSpare(21,5),23)
  const list=stoneList({choices:{stone:['钻石'],cut:['圆环符号'],stoneSize:['50分'],accent:['小钻点缀']}},{stoneSpare:10})
  assert.deepEqual([list[0].carat,list[0].diameter,list[0].count],[0.5,5.13,1]);assert.match(list[1].note,/备用率 10%/)
  assert.equal(stoneList({choices:{type:['排钻戒'],stone:['钻石'],setting:['排石布局']}})[0].count,null)
  assert.equal(stoneList({choices:{stone:['红宝石'],cut:['椭圆形'],stoneSize:['1克拉']}})[0].diameter,null)
  assert.deepEqual(stoneList({choices:{stone:['无主石'],accent:['无辅石']}}),[])
})
test('审核：草稿 → 设计师已审核 → 工厂已确认，记录经手人；模型有问题不能审核',t=>{
  const {lib,project}=fixture(t)
  assert.equal(modelStatus(lib,project,'d').review.status,'draft')
  assert.throws(()=>setReview(lib,project,'d',{status:'unknown'}),{status:400})
  const reviewed=setReview(lib,project,'d',{status:'reviewed',by:'王工',note:'戒臂加厚 0.2'})
  assert.equal(reviewed.review.label,'设计师已审核')
  const approved=setReview(lib,project,'d',{status:'approved',by:'工厂李师傅'})
  assert.equal(approved.review.status,'approved');assert.deepEqual(approved.review.log.map(e=>e.by),['王工','工厂李师傅'])
  const broken=fixture(t,{gap:true})
  assert.ok(modelStatus(broken.lib,broken.project,'d').check.issues.length)
  assert.throws(()=>setReview(broken.lib,broken.project,'d',{status:'reviewed'}),/模型检查还有问题/)
})
test('导出：六个文件，工艺单含参数、用料、石头清单、审核记录和三视图；导出记入记录',t=>{
  const {lib,project,dir}=fixture(t)
  setReview(lib,project,'d',{status:'reviewed',by:'王工'})
  const target=join(dir,'out')
  const done=exportProduction(lib,project,'d',target)
  assert.equal(done.files.length,6);assert.deepEqual(readdirSync(target).sort(),[...done.files].sort())
  const sheet=readFileSync(join(target,done.files.find(f=>f.endsWith('工艺单.html'))),'utf8')
  for (const text of ['工艺单','设计师已审核','王工','港度 16 号','18K白金','主石','0.5 克拉','约 5.13 mm','辅石','<svg','正视图','签字']) assert.ok(sheet.includes(text),text)
  const data=readFileSync(join(target,done.files.find(f=>f.endsWith('生产数据.txt'))),'utf8')
  assert.match(data,/石头清单\n- 主石：钻石，圆形明亮式，0\.5 克拉（直径约 5\.13 mm），1 颗/);assert.match(data,/审核状态：设计师已审核/)
  assert.equal(modelStatus(lib,project,'d').review.log.at(-1).action,'导出生产文件')
})

test('工厂校准：用实测数据算收缩和损耗并记下依据；手改数值后该项不再算已校准',t=>{
  const {lib}=fixture(t)
  assert.equal(productionSettings(lib).calibrated.shrink,null)
  // 模型外径 20.30 mm，铸件实测 20.00 mm → 放大 1.5%
  assert.equal(calibrateProduction(lib,{kind:'shrink',model:20.3,cast:20}).shrink,1.5)
  // 发料 10 g，回收 6.2 g，成品 3.5 g → 损耗 (10-6.2-3.5)/3.5 = 8.57%
  const done=calibrateProduction(lib,{kind:'loss',metal:'K金',issued:10,finished:3.5,recovered:6.2})
  assert.equal(done.loss.K金,8.57);assert.equal(done.loss.足金,3);assert.deepEqual([done.calibrated.shrink.model,done.calibrated.loss.K金.issued,done.calibrated.loss.足金],[20.3,10,null])
  assert.throws(()=>calibrateProduction(lib,{kind:'shrink',model:20,cast:25}),/不在 0–10% 之间/)
  assert.throws(()=>calibrateProduction(lib,{kind:'loss',metal:'铜',issued:10,finished:3}),{status:400})
  const edited=saveProductionSettings(lib,{shrink:1.5,stoneSpare:5,loss:{足金:3,K金:9,铂金:10,银:6}})
  assert.ok(edited.calibrated.shrink,'没改的收缩仍算已校准');assert.equal(edited.calibrated.loss.K金,null,'手改过的 K 金损耗不再算已校准')
})
