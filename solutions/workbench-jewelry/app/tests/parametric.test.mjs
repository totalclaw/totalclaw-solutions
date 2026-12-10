// 参数化戒指：参数整理、每个部件是封闭且朝外的实体、体积精确、STEP 结构、导出文件
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {ringParams, buildRing, solidVolume, unionVolume, seatVolume, tessellate, stepFile} from '../server/parametric.mjs'
import {analyzeMesh} from '../server/mesh.mjs'
import {parametricRing, exportParametric, parametricDefaults} from '../server/tripo.mjs'

const meshVolume=({positions:p,indices:f})=>{let v=0;for(let t=0;t<f.length;t+=3){const a=f[t]*3,b=f[t+1]*3,c=f[t+2]*3
  v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}return v/6}
const cases=[{type:'band',size:16,bandWidth:4,profile:'flat'},{type:'band',profile:'dome'},{type:'band',profile:'comfort'},
  {type:'solitaire',prongs:6},{type:'solitaire',prongs:4,stoneDiameter:6.47,size:10},{type:'bezel'},{type:'bezel',stoneDiameter:8,size:20},{type:'row',stoneCount:9},{type:'row',stoneDiameter:2.5,size:20}]

test('参数整理：缺的给默认值，超范围的收回范围内',()=>{
  assert.deepEqual(ringParams({}),{type:'band',size:13,innerDiameter:16.6,bandWidth:3,bandThickness:1.6,profile:'comfort'})
  const wild=ringParams({type:'solitaire',size:99,bandWidth:100,bandThickness:0.1,stoneDiameter:50,prongs:5,seatClearance:9})
  assert.deepEqual([wild.size,wild.bandWidth,wild.bandThickness,wild.stoneDiameter,wild.prongs,wild.seatClearance],[13,12,0.8,12,6,0.3])
  const row=ringParams({type:'row',stoneCount:999,stoneDiameter:2})
  assert.ok(row.stoneCount>=3 && row.stoneCount<40,'排钻最多铺到 200° 的弧，实得 '+row.stoneCount);assert.ok(row.bandWidth>=2.6);assert.equal(row.profile,'flat')
  assert.equal(ringParams({type:'row',stoneDiameter:3,bandThickness:1}).bandThickness,1.75,'排钻戒的戒臂要厚到底尖下面留 0.4 mm')
})
test('每个部件都是封闭、朝外的实体，网格体积与精确公式一致',()=>{
  for (const input of cases) for (const solid of buildRing(input).solids) {
    const mesh=tessellate([solid],512), report=analyzeMesh(mesh)
    assert.ok(report.watertight && report.pieces===1,input.type+' '+solid.name+' 不封闭')
    const volume=meshVolume(mesh), exact=solidVolume(solid)
    assert.ok(volume>0,solid.name+' 朝向翻了');assert.ok(Math.abs(volume-exact)/exact<0.001,solid.name+' 体积 '+volume+' vs '+exact)
  }
})
test('尺寸就是参数值：内径、戒臂宽厚精确；平面戒圈体积可手算',()=>{
  const ring=buildRing({type:'band',size:13,bandWidth:3,bandThickness:1.5,profile:'flat'})
  const mesh=tessellate(ring.solids,512)
  const rs=[];for(let i=0;i<mesh.positions.length;i+=3)rs.push(Math.hypot(mesh.positions[i+1],mesh.positions[i+2]))
  assert.ok(Math.abs(Math.min(...rs)*2-16.6)<1e-5);assert.ok(Math.abs(Math.max(...rs)-(8.3+1.5))<1e-5)
  assert.ok(Math.abs(mesh.max[0]-mesh.min[0]-3)<1e-5)
  const plain=Math.PI*(9.8**2-8.3**2)*3 // 不算倒角的圆环柱
  assert.ok(solidVolume(ring.solids[0])<plain && solidVolume(ring.solids[0])>plain*0.98)
})
test('金属和宝石分开；合并体积扣掉重叠；石头清单有确切颗数、直径、克拉和镶口内径',()=>{
  const ring=buildRing({type:'solitaire',prongs:6,stoneDiameter:5.13},{stoneSpare:10})
  assert.deepEqual(ring.solids.map(s=>s.name),['戒圈','上托圈','下托圈','镶爪 1','镶爪 2','镶爪 3','镶爪 4','镶爪 5','镶爪 6','主石'])
  const metal=ring.solids.filter(s=>s.kind==='metal'), sum=metal.reduce((t,s)=>t+solidVolume(s),0), union=unionVolume(metal)
  assert.ok(union<sum && union>sum*0.9,'合并 '+union+' 应略小于相加 '+sum)
  // 镶爪等长、等粗，绕主石均匀分布，向外张开
  const prongs=ring.solids.filter(s=>s.name.startsWith('镶爪'))
  assert.equal(new Set(prongs.map(s=>solidVolume(s).toFixed(9))).size,1);assert.ok(prongs.every(s=>s.frame.axis[2]>0.5 && Math.hypot(s.frame.axis[0],s.frame.axis[1])>0.2))
  assert.deepEqual(ring.stones,[{role:'主石',cut:'圆形明亮式',diameter:5.13,carat:0.5,count:1,seat:5.18,prongs:6,prongDiameter:1.2,girdleHeight:4.083,totalCarat:0.5,order:1}])
  const row=buildRing({type:'row',stoneCount:9,stoneDiameter:1.8},{stoneSpare:10})
  assert.equal(row.solids.filter(s=>s.kind==='stone').length,9);assert.equal(row.solids.filter(s=>s.kind==='metal').length,1)
  const seats=seatVolume(row.solids.slice(0,1),row.solids.slice(1)), stoneSum=row.solids.slice(1).reduce((t,s)=>t+solidVolume(s),0)
  assert.ok(seats>stoneSum*0.5 && seats<stoneSum,'槽镶：石头大半沉在戒圈里，石位 '+seats+' / 宝石 '+stoneSum)
  assert.deepEqual([row.stones[0].count,row.stones[0].order,row.stones[0].seat],[9,10,1.85])
  // 排钻左右对称，且都在戒圈上半部
  const ys=row.solids.filter(s=>s.kind==='stone').map(s=>s.frame.origin[1])
  assert.ok(Math.abs(ys.reduce((a,b)=>a+b,0))<1e-9);assert.ok(row.solids.filter(s=>s.kind==='stone').every(s=>s.frame.origin[2]>0))
})
test('STEP：毫米单位，每个部件一个实体，面只有平面、圆柱面、圆锥面，引用都能对上',()=>{
  for (const input of cases) {
    const ring=buildRing(input), step=stepFile(ring.solids,'戒指 test')
    assert.match(step,/^ISO-10303-21;\nHEADER;/);assert.match(step,/END-ISO-10303-21;\n$/);assert.match(step,/SI_UNIT\(\.MILLI\.,\.METRE\.\)/)
    assert.equal((step.match(/MANIFOLD_SOLID_BREP/g)||[]).length,ring.solids.length)
    assert.equal((step.match(/MANIFOLD_SOLID_BREP\('STONE /g)||[]).length,ring.solids.filter(s=>s.kind==='stone').length)
    const ids=new Set([...step.matchAll(/^#(\d+)=/gm)].map(m=>m[1]))
    for (const ref of step.slice(step.indexOf('DATA;')).matchAll(/#(\d+)/g)) assert.ok(ids.has(ref[1]),'悬空引用 #'+ref[1])
    const faces=(step.match(/ADVANCED_FACE/g)||[]).length, surfaces=(step.match(/=(PLANE|CYLINDRICAL_SURFACE|CONICAL_SURFACE)\(/g)||[]).length
    assert.equal(faces,surfaces);assert.ok(faces>=ring.solids.length*4)
    assert.ok(!/[^\x00-\x7f]/.test(step),'STEP 只用 ASCII（中文名按 \\X2\\ 转义）')
    // 每个面一到两个边界环，每个环一条整圆边
    assert.equal((step.match(/EDGE_LOOP/g)||[]).length,(step.match(/ORIENTED_EDGE/g)||[]).length)
  }
})
test('导出参数化模型：STEP、金属 STL、宝石 STL、三视图、数据清单；记住参数',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'forma-parametric-'));t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const spec={idea:'',choices:{type:['单头女戒'],metal:['Pt950铂金'],size:['16号'],stone:['钻石'],stoneSize:['1克拉']}}
  const design={id:'d',title:'第 1 组 · 方案 A',node:'n',kind:'design',status:'done',file:'one.png',mime:'image/png',spec}
  mkdirSync(join(dir,'d'));writeFileSync(join(dir,'d','one.png'),'x')
  const lib={dir},project={canvas:'c',items:[design]}
  assert.deepEqual(parametricDefaults(lib,project,'d'),{params:{type:'solitaire',size:16,stoneDiameter:6.47},from:'choices',measured:null})
  const preview=await parametricRing(lib,project,'d',{})
  assert.equal(preview.params.innerDiameter,17.7);assert.equal(preview.weight.name,'Pt950铂金');assert.ok(preview.weight.gross>preview.weight.net)
  assert.ok(preview.svg.includes('内径 Ø17.70'));assert.ok(preview.rows.some(([k,v])=>k==='主石' && v.includes('Ø6.47') && v.includes('石位内径 6.52')))
  const target=join(dir,'out'), done=await exportParametric(lib,project,'d',{prongs:4,bandWidth:2.2},target)
  assert.deepEqual(readdirSync(target).sort(),[...done.files].sort());assert.equal(done.files.length,6)
  assert.ok(done.files.some(f=>f.endsWith('.step')) && done.files.some(f=>f.endsWith('宝石.stl')))
  const stl=readFileSync(join(target,done.files.find(f=>f.endsWith('金属.stl'))));assert.equal(stl.length,84+50*stl.readUInt32LE(80))
  assert.equal(parametricDefaults(lib,project,'d').params.prongs,4,'下次打开沿用上次的参数')
})

test('合并实体：金属合成一个封闭整体并切出石位，体积比各部件相加小、比估算更准',async()=>{
  const {castingSolid}=await import('../server/solid.mjs')
  const flat=buildRing({type:'band',profile:'flat',bandThickness:1.5}), one=await castingSolid(flat,512)
  assert.equal(one.pieces,1);assert.ok(Math.abs(one.volume-solidVolume(flat.solids[0]))/one.volume<1e-4,'单个部件的体积应与精确公式一致')
  for (const input of [{type:'solitaire'},{type:'solitaire',prongs:4,stoneDiameter:8},{type:'bezel'},{type:'row',stoneCount:9}]) {
    const ring=buildRing(input), cast=await castingSolid(ring), metal=ring.solids.filter(s=>s.kind==='metal')
    assert.equal(cast.pieces,1,input.type+' 应合并成一整块');assert.equal(analyzeMesh(cast).boundaryEdges,0,input.type+' 应封闭')
    assert.ok(cast.volume<cast.raw && cast.raw<=metal.reduce((t,s)=>t+solidVolume(s),0)+1e-6,input.type+' 切石位后体积变小')
    assert.equal(ring.cutters.length,ring.stones[0].count)
  }
})
