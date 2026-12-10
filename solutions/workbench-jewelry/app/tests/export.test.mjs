// 生产文件导出：摆正并换算成毫米、STL / OBJ 内容、三视图 SVG
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {analyzeMesh} from '../server/mesh.mjs'
import {orientToMillimetres, writeStl, writeObj, threeViewSvg} from '../server/export.mjs'

/** 圆环加一个「戒头」凸块；axis 为戒孔方向，head 为戒头方向（带符号） */
function ring({axis=0,up=1,sign=1}={}) {
  const side=3-axis-up, P=[],I=[], major=96, minor=16, R=1, r=0.12
  const put=(a,u,s)=>{const v=[0,0,0];v[axis]=a;v[up]=u*sign;v[side]=s;P.push(...v)}
  for (let i=0;i<major;i++) {const t=i/major*2*Math.PI;for (let j=0;j<minor;j++) {const b=j/minor*2*Math.PI,d=R+r*Math.cos(b);put(r*Math.sin(b),d*Math.cos(t),d*Math.sin(t))}}
  const at=(i,j)=>(i%major)*minor+(j%minor)
  for (let i=0;i<major;i++) for (let j=0;j<minor;j++) I.push(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1))
  // 戒头：顶上一个四面体
  const base=P.length/3
  put(-0.1,1.05,-0.15);put(0.1,1.05,-0.15);put(0,1.05,0.15);put(0,1.5,0)
  I.push(base,base+2,base+1, base,base+1,base+3, base+1,base+2,base+3, base+2,base,base+3)
  return {positions:new Float32Array(P),indices:new Uint32Array(I)}
}
const signedVolume=({positions:p,indices:f})=>{let v=0;for(let t=0;t<f.length;t+=3){const a=f[t]*3,b=f[t+1]*3,c=f[t+2]*3
  v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}return v/6}

test('不管模型怎么摆，导出后都是 X 沿戒孔、Z 朝戒头、原点在戒孔中心，朝向不翻面',()=>{
  for (const pose of [{axis:0,up:1,sign:1},{axis:0,up:2,sign:-1},{axis:2,up:0,sign:1},{axis:1,up:2,sign:-1},{axis:1,up:0,sign:-1}]) {
    const mesh=ring(pose), report=analyzeMesh(mesh)
    const scale=17.7/report.hole.diameter
    const out=orientToMillimetres(mesh,report,scale)
    const size=out.max.map((v,a)=>v-out.min[a])
    assert.ok(size[0]<size[1] && size[1]<size[2],JSON.stringify(pose)+' 尺寸 '+size)
    assert.ok(out.max[2]>-out.min[2]*1.2,'戒头朝 +Z')
    assert.ok(Math.abs(out.max[1]+out.min[1])<0.2,'左右以戒孔中心对称')
    assert.equal(Math.sign(signedVolume(out)),Math.sign(signedVolume(mesh)),'三角形朝向没有翻面 '+JSON.stringify(pose))
    const again=analyzeMesh(out)
    assert.ok(Math.abs(again.hole.diameter-17.7)<0.05,'内径换算到 17.7 mm，实得 '+again.hole.diameter)
  }
})
test('STL、OBJ 写出的三角形数和坐标正确；三视图带标注',t=>{
  const dir=mkdtempSync(join(tmpdir(),'forma-export-'));t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const mesh=ring(), report=analyzeMesh(mesh), out=orientToMillimetres(mesh,report,10)
  const bytes=writeStl(join(dir,'ring.stl'),out,'测试 ring')
  const stl=readFileSync(join(dir,'ring.stl'))
  assert.equal(stl.length,bytes);assert.equal(stl.readUInt32LE(80),mesh.indices.length/3);assert.equal(stl.length,84+50*mesh.indices.length/3)
  const a=out.indices[0]*3
  assert.ok(Math.abs(stl.readFloatLE(84+12)-out.positions[a])<1e-6)
  const normal=[stl.readFloatLE(84),stl.readFloatLE(88),stl.readFloatLE(92)]
  assert.ok(Math.abs(Math.hypot(...normal)-1)<1e-4)
  writeObj(join(dir,'ring.obj'),out)
  const obj=readFileSync(join(dir,'ring.obj'),'utf8').split('\n')
  assert.equal(obj.filter(l=>l.startsWith('v ')).length,mesh.positions.length/3)
  assert.equal(obj.filter(l=>l.startsWith('f ')).length,mesh.indices.length/3)
  assert.ok(obj.includes('# unit: mm'))
  const svg=threeViewSvg(out,{title:'测试 <款>',rows:[['圈号','16 号']],hole:17.6,band:{width:2.4,thickness:2.4}})
  for (const text of ['正视图','侧视图','俯视图','内径 Ø17.60','戒臂宽 2.40','总高','圈号：16 号','测试 &lt;款&gt;']) assert.ok(svg.includes(text),text)
  assert.equal((svg.match(/data:image\/png;base64,/g)||[]).length,3)
})
