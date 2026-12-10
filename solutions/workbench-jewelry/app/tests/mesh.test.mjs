// 模型几何分析：用程序生成的圆环验证「一整块、戒圈闭合、封闭、内径、体积」这些判断
import test from 'node:test'
import assert from 'node:assert/strict'
import {analyzeMesh, meshIssues, readGlb} from '../server/mesh.mjs'

/** 圆环（戒孔沿 x 轴）：R 为圈半径，r 为截面半径；arc<1 时只做一段弧并封住两端（开口） */
function torus({R=1,r=0.15,major=180,minor=24,arc=1,offset=[0,0,0]}={}) {
  const positions=[],indices=[]
  const closed=arc===1, rings=closed?major:major+1
  for (let i=0;i<rings;i++) {
    const a=i/major*arc*2*Math.PI
    for (let j=0;j<minor;j++) {
      const b=j/minor*2*Math.PI, d=R+r*Math.cos(b)
      positions.push(offset[0]+r*Math.sin(b),offset[1]+d*Math.cos(a),offset[2]+d*Math.sin(a))
    }
  }
  const at=(i,j)=>(i%rings)*minor+(j%minor)
  for (let i=0;i<(closed?major:major);i++) for (let j=0;j<minor;j++) {
    indices.push(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1))
  }
  if (!closed) for (const [ring,flip] of [[0,false],[major,true]]) { // 两端加盖
    const center=positions.length/3, a=ring/major*arc*2*Math.PI
    positions.push(offset[0],offset[1]+R*Math.cos(a),offset[2]+R*Math.sin(a))
    for (let j=0;j<minor;j++) indices.push(...(flip?[center,at(ring,j),at(ring,j+1)]:[center,at(ring,j+1),at(ring,j)]))
  }
  return {positions:new Float32Array(positions),indices:new Uint32Array(indices)}
}
const merge=(...meshes)=>{
  const positions=[],indices=[]
  for (const mesh of meshes) {const base=positions.length/3;positions.push(...mesh.positions);for (const i of mesh.indices) indices.push(i+base)}
  return {positions:new Float32Array(positions),indices:new Uint32Array(indices)}
}

test('完整圆环：一整块、闭合、封闭，内径和体积算得准',()=>{
  const report=analyzeMesh(torus())
  assert.equal(report.pieces,1);assert.equal(report.watertight,true);assert.equal(report.band.closed,true)
  assert.equal(report.axis,0)
  assert.ok(Math.abs(report.hole.diameter-1.7)<0.01,'内径 2×(R−r)=1.7，实得 '+report.hole.diameter)
  assert.ok(Math.abs(report.volume-2*Math.PI**2*1*0.15**2)/0.444<0.02,'体积 2π²Rr²，实得 '+report.volume)
  assert.ok(Math.abs(report.band.thickness-0.3)<0.01);assert.ok(Math.abs(report.band.width-0.3)<0.01)
  assert.deepEqual(meshIssues(report),[])
})
test('有缺口的圆环：报戒圈没有闭合；开口戒不算问题',()=>{
  const report=analyzeMesh(torus({arc:0.94}))
  assert.equal(report.band.closed,false)
  assert.ok(Math.abs(report.band.gapDegrees-21.6)<3,'缺口约 21.6°，实得 '+report.band.gapDegrees)
  assert.equal(report.watertight,true,'两端加了盖，表面仍封闭')
  assert.deepEqual(meshIssues(report).map(issue=>issue.code),['gap'])
  assert.deepEqual(meshIssues(report,{openRing:true}),[])
})
test('裂成两块、表面有破洞都能查出来',()=>{
  const split=analyzeMesh(merge(torus(),torus({offset:[1,0,0]})))
  assert.equal(split.pieces,2);assert.ok(meshIssues(split).some(issue=>issue.code==='pieces'))
  const holed=torus();holed.indices=holed.indices.slice(0,-30)
  const open=analyzeMesh(holed)
  assert.equal(open.watertight,false);assert.ok(open.boundaryEdges>0)
  assert.ok(meshIssues(open).some(issue=>issue.code==='open'))
})
test('顶点在贴图接缝处被拆开也按同一个点算；能读 GLB',()=>{
  const mesh=torus({major:60,minor:12})
  // 把每个三角形的顶点都拆成独立顶点
  const positions=new Float32Array(mesh.indices.length*3)
  mesh.indices.forEach((v,i)=>positions.set(mesh.positions.subarray(v*3,v*3+3),i*3))
  const soup={positions,indices:Uint32Array.from(mesh.indices.keys())}
  assert.equal(analyzeMesh(soup).watertight,true)
  const bin=Buffer.concat([Buffer.from(mesh.indices.buffer),Buffer.from(mesh.positions.buffer)])
  const json=Buffer.from(JSON.stringify({asset:{version:'2.0'},buffers:[{byteLength:bin.length}],
    bufferViews:[{buffer:0,byteOffset:0,byteLength:mesh.indices.byteLength},{buffer:0,byteOffset:mesh.indices.byteLength,byteLength:mesh.positions.byteLength}],
    accessors:[{bufferView:0,componentType:5125,count:mesh.indices.length,type:'SCALAR'},{bufferView:1,componentType:5126,count:mesh.positions.length/3,type:'VEC3'}],
    meshes:[{primitives:[{attributes:{POSITION:1},indices:0}]}]}).padEnd(4*Math.ceil(600/4)))
  const header=Buffer.alloc(12);header.write('glTF');header.writeUInt32LE(2,4)
  const chunk=(type,data)=>{const head=Buffer.alloc(8);head.writeUInt32LE(data.length,0);head.write(type,4);return Buffer.concat([head,data])}
  const glb=Buffer.concat([header,chunk('JSON',json),chunk('BIN\0',bin)]);glb.writeUInt32LE(glb.length,8)
  assert.equal(analyzeMesh(readGlb(glb)).band.closed,true)
  assert.throws(()=>readGlb(Buffer.from('not a model file at all')),/不是 GLB/)
})
