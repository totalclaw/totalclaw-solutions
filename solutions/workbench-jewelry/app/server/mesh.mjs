// 戒指模型的几何分析（本机、不联网、不花额度）：读 GLB 的三角网格，判断是不是一整块、戒圈是否闭合、
// 表面是否封闭，量出戒孔内径、戒臂宽厚和体积。Tripo 的模型没有真实单位，所有长度先按模型单位给出，
// 再由调用方按圈号内径换算成毫米（见 scaleToRing）。
import {readFileSync} from 'node:fs'

const problem=(message)=>Object.assign(Error(message),{status:422})

/** 读 GLB：合并所有三角形图元，返回 {positions: Float32Array(xyz…), indices: Uint32Array} */
export function readGlb(input) {
  const file=typeof input==='string'?readFileSync(input):input
  if (file.length<20 || file.toString('latin1',0,4)!=='glTF') throw problem('不是 GLB 模型文件。')
  const jsonLength=file.readUInt32LE(12)
  const gltf=JSON.parse(file.toString('utf8',20,20+jsonLength))
  if (gltf.extensionsRequired?.length) throw problem('模型用了压缩扩展（'+gltf.extensionsRequired.join('、')+'），暂不支持分析。')
  const bin=file.subarray(20+jsonLength+8)
  const view=index=>{
    const accessor=gltf.accessors[index], bufferView=gltf.bufferViews[accessor.bufferView]
    return {accessor,offset:(bufferView.byteOffset||0)+(accessor.byteOffset||0),stride:bufferView.byteStride||0}
  }
  const parts=[]
  let vertexCount=0,indexCount=0
  for (const mesh of gltf.meshes||[]) for (const primitive of mesh.primitives||[]) {
    if ((primitive.mode ?? 4)!==4 || primitive.attributes?.POSITION===undefined) continue
    const position=view(primitive.attributes.POSITION)
    if (position.accessor.componentType!==5126) continue
    const count=position.accessor.count, stride=position.stride||12
    const positions=new Float32Array(count*3)
    for (let i=0;i<count;i++) {
      const at=position.offset+i*stride
      positions[i*3]=bin.readFloatLE(at);positions[i*3+1]=bin.readFloatLE(at+4);positions[i*3+2]=bin.readFloatLE(at+8)
    }
    let indices
    if (primitive.indices===undefined) {indices=new Uint32Array(count);for (let i=0;i<count;i++) indices[i]=i}
    else {
      const index=view(primitive.indices), type=index.accessor.componentType, n=index.accessor.count
      const size=type===5125?4:type===5123?2:1
      indices=new Uint32Array(n)
      for (let i=0;i<n;i++) {
        const at=index.offset+i*(index.stride||size)
        indices[i]=size===4?bin.readUInt32LE(at):size===2?bin.readUInt16LE(at):bin[at]
      }
    }
    parts.push({positions,indices});vertexCount+=count;indexCount+=indices.length
  }
  if (!parts.length) throw problem('模型里没有三角网格。')
  if (parts.length===1) return parts[0]
  const positions=new Float32Array(vertexCount*3), indices=new Uint32Array(indexCount)
  let v=0,k=0
  for (const part of parts) {
    positions.set(part.positions,v*3)
    for (let i=0;i<part.indices.length;i++) indices[k++]=part.indices[i]+v
    v+=part.positions.length/3
  }
  return {positions,indices}
}

/** 位置完全相同的顶点并成一个（贴图接缝处 Tripo 会把顶点拆开），返回每个顶点的新编号和合并后的顶点数 */
function weld(positions) {
  const count=positions.length/3
  const order=new Uint32Array(count)
  for (let i=0;i<count;i++) order[i]=i
  order.sort((a,b)=>positions[a*3]-positions[b*3] || positions[a*3+1]-positions[b*3+1] || positions[a*3+2]-positions[b*3+2])
  const map=new Uint32Array(count)
  let unique=0
  for (let i=0;i<count;i++) {
    const a=order[i], b=i?order[i-1]:a
    if (i && (positions[a*3]!==positions[b*3] || positions[a*3+1]!==positions[b*3+1] || positions[a*3+2]!==positions[b*3+2])) unique++
    map[a]=unique
  }
  return {map,unique:count?unique+1:0}
}

/** 最小二乘拟合圆（Kåsa）：points 为 [u,v,…] */
function fitCircle(points) {
  const n=points.length/2
  let su=0,sv=0,suu=0,svv=0,suv=0,suuu=0,svvv=0,suvv=0,svuu=0
  for (let i=0;i<n;i++) {
    const u=points[i*2],v=points[i*2+1]
    su+=u;sv+=v;suu+=u*u;svv+=v*v;suv+=u*v;suuu+=u*u*u;svvv+=v*v*v;suvv+=u*v*v;svuu+=v*u*u
  }
  // 解 [suu suv su; suv svv sv; su sv n] · [A B C] = -[suuu+suvv; svvv+svuu; suu+svv]
  const m=[[suu,suv,su,-(suuu+suvv)],[suv,svv,sv,-(svvv+svuu)],[su,sv,n,-(suu+svv)]]
  for (let i=0;i<3;i++) {
    let pivot=i
    for (let r=i+1;r<3;r++) if (Math.abs(m[r][i])>Math.abs(m[pivot][i])) pivot=r
    ;[m[i],m[pivot]]=[m[pivot],m[i]]
    if (Math.abs(m[i][i])<1e-12) return null
    for (let r=0;r<3;r++) if (r!==i) {
      const f=m[r][i]/m[i][i]
      for (let c=i;c<4;c++) m[r][c]-=f*m[i][c]
    }
  }
  const A=m[0][3]/m[0][0],B=m[1][3]/m[1][1],C=m[2][3]/m[2][2]
  const cu=-A/2,cv=-B/2,r2=cu*cu+cv*cv-C
  return r2>0?{cu,cv,r:Math.sqrt(r2)}:null
}
const median=list=>{const sorted=[...list].sort((a,b)=>a-b);return sorted.length?sorted[sorted.length>>1]:0}

/**
 * 分析戒指网格。长度都是模型单位。
 * - pieces：明显分开的块数（三角形数不到最大块 2% 的碎屑另计在 debris）
 * - watertight：每条边恰好被两个三角形共用（封闭、无破洞、无多余面）
 * - hole：戒孔拟合圆（内径 diameter）
 * - band：戒圈一圈是否闭合（gapDegrees 为最大缺口的角度）、戒臂厚度（径向）和宽度（沿戒孔方向），取戒圈下半圈
 */
export function analyzeMesh({positions,indices}) {
  const vertexCount=positions.length/3, triangles=Math.floor(indices.length/3)
  if (!vertexCount || !triangles) throw problem('模型里没有三角网格。')
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
  for (let i=0;i<vertexCount;i++) for (let a=0;a<3;a++) {
    const value=positions[i*3+a]
    if (value<min[a]) min[a]=value
    if (value>max[a]) max[a]=value
  }
  const size=max.map((value,a)=>value-min[a])

  // 连通块
  const {map,unique}=weld(positions)
  const parent=new Uint32Array(unique)
  for (let i=0;i<unique;i++) parent[i]=i
  const find=x=>{while (parent[x]!==x) {parent[x]=parent[parent[x]];x=parent[x]} return x}
  for (let t=0;t<triangles;t++) {
    const a=find(map[indices[t*3]]),b=find(map[indices[t*3+1]]),c=find(map[indices[t*3+2]])
    if (a!==b) parent[b]=a
    const root=find(a)
    if (root!==find(c)) parent[find(c)]=root
  }
  const perRoot=new Map()
  for (let t=0;t<triangles;t++) {
    const root=find(map[indices[t*3]])
    perRoot.set(root,(perRoot.get(root)||0)+1)
  }
  const blocks=[...perRoot.values()].sort((a,b)=>b-a)
  const pieces=blocks.filter(n=>n>=blocks[0]*0.02).length

  // 边：只属于一个三角形 = 破洞边界；属于三个以上 = 多余的面
  const edges=new Float64Array(triangles*3)
  let degenerate=0
  for (let t=0,e=0;t<triangles;t++) {
    const v=[map[indices[t*3]],map[indices[t*3+1]],map[indices[t*3+2]]]
    if (v[0]===v[1] || v[1]===v[2] || v[0]===v[2]) degenerate++
    for (let k=0;k<3;k++) {
      const a=v[k],b=v[(k+1)%3]
      edges[e++]=a<b?a*unique+b:b*unique+a
    }
  }
  edges.sort()
  let boundaryEdges=0,nonManifoldEdges=0
  for (let i=0;i<edges.length;) {
    let j=i+1
    while (j<edges.length && edges[j]===edges[i]) j++
    const a=Math.floor(edges[i]/unique), b=edges[i]-a*unique
    if (a!==b) { if (j-i===1) boundaryEdges++; else if (j-i>2) nonManifoldEdges++ }
    i=j
  }
  const watertight=boundaryEdges===0 && nonManifoldEdges===0

  // 体积（封闭时才可靠）
  let volume=0
  for (let t=0;t<triangles;t++) {
    const a=indices[t*3]*3,b=indices[t*3+1]*3,c=indices[t*3+2]*3
    volume+=positions[a]*(positions[b+1]*positions[c+2]-positions[b+2]*positions[c+1])
          -positions[a+1]*(positions[b]*positions[c+2]-positions[b+2]*positions[c])
          +positions[a+2]*(positions[b]*positions[c+1]-positions[b+1]*positions[c])
  }
  volume=Math.abs(volume)/6

  // 戒孔方向：包围盒最短的一边（戒臂宽度总小于戒圈直径）
  const axis=size.indexOf(Math.min(...size)), U=(axis+1)%3, V=(axis+2)%3
  const BINS=360
  let cu=(min[U]+max[U])/2, cv=(min[V]+max[V])/2, radius=0
  let inner,outer,low,high
  const scan=()=>{
    inner=new Float64Array(BINS).fill(Infinity);outer=new Float64Array(BINS)
    low=new Float64Array(BINS).fill(Infinity);high=new Float64Array(BINS).fill(-Infinity)
    for (let i=0;i<vertexCount;i++) {
      const u=positions[i*3+U]-cu, v=positions[i*3+V]-cv, w=positions[i*3+axis]
      const r=Math.hypot(u,v)
      const bin=Math.min(BINS-1,Math.floor((Math.atan2(v,u)+Math.PI)/(2*Math.PI)*BINS))
      if (r<inner[bin]) inner[bin]=r
      if (r>outer[bin]) outer[bin]=r
      if (w<low[bin]) low[bin]=w
      if (w>high[bin]) high[bin]=w
    }
  }
  for (let round=0;round<5;round++) {
    scan()
    const known=[...inner].filter(Number.isFinite), typical=median(known)
    const points=[]
    for (let bin=0;bin<BINS;bin++) {
      if (!Number.isFinite(inner[bin]) || inner[bin]>typical*1.4) continue
      const angle=(bin+0.5)/BINS*2*Math.PI-Math.PI
      points.push(cu+inner[bin]*Math.cos(angle),cv+inner[bin]*Math.sin(angle))
    }
    let circle=points.length>=12?fitCircle(points):null
    // 再拟合一次：只留贴近圆的点（稀疏网格上有的角度只落到戒臂外侧的顶点，会把半径拉大）
    if (circle) {
      const near=[]
      for (let i=0;i<points.length;i+=2) if (Math.abs(Math.hypot(points[i]-circle.cu,points[i+1]-circle.cv)-circle.r)<circle.r*0.03) near.push(points[i],points[i+1])
      if (near.length>=12) circle=fitCircle(near)||circle
    }
    if (!circle) break
    cu=circle.cu;cv=circle.cv;radius=circle.r
  }
  scan()
  // 缺口：这个角度上没有任何贴近戒孔的三角形。按三角形跨过的角度范围算，不受顶点疏密影响
  const covers=new Uint8Array(BINS)
  if (radius>0) {
    const angle=new Float32Array(vertexCount), reach=new Float32Array(vertexCount)
    for (let i=0;i<vertexCount;i++) {
      const u=positions[i*3+U]-cu, v=positions[i*3+V]-cv
      angle[i]=(Math.atan2(v,u)+Math.PI)/(2*Math.PI)*BINS;reach[i]=Math.hypot(u,v)
    }
    for (let t=0;t<triangles;t++) {
      const a=indices[t*3],b=indices[t*3+1],c=indices[t*3+2]
      if (Math.min(reach[a],reach[b],reach[c])>radius*1.35) continue
      let from=Math.min(angle[a],angle[b],angle[c]), to=Math.max(angle[a],angle[b],angle[c])
      if (to-from>BINS/2) { // 跨过 ±180° 的三角形：从最大的「小角」绕到最小的「大角」
        const list=[angle[a],angle[b],angle[c]]
        from=Math.min(...list.filter(x=>x>BINS/2));to=Math.max(...list.filter(x=>x<=BINS/2))+BINS
      }
      for (let bin=Math.floor(from);bin<=Math.floor(to);bin++) covers[((bin%BINS)+BINS)%BINS]=1
    }
  }
  const covered=bin=>covers[bin]===1
  let longest=0,gapAt=-1
  if (radius>0) {
    const start=[...Array(BINS).keys()].find(covered)
    if (start===undefined) longest=BINS
    else for (let k=0,run=0;k<BINS;k++) {
      const bin=(start+1+k)%BINS
      if (covered(bin)) run=0
      else if (++run>longest) {longest=run;gapAt=bin}
    }
  }
  const gapDegrees=longest*360/BINS
  // 戒头在外径最大的方向；戒臂的宽厚取对面的半圈
  let headBin=0
  for (let bin=0;bin<BINS;bin++) if (outer[bin]>outer[headBin]) headBin=bin
  const thickness=[],width=[]
  for (let k=-BINS/4;k<=BINS/4;k++) {
    const bin=(headBin+BINS/2+k+BINS)%BINS
    if (!covered(bin) || !Number.isFinite(inner[bin])) continue
    thickness.push(outer[bin]-inner[bin]);width.push(high[bin]-low[bin])
  }
  const round6=value=>Math.round(value*1e6)/1e6
  return {
    vertices:unique, triangles, size:size.map(round6), axis,
    pieces, debris:blocks.length-pieces, largestShare:round6(blocks[0]/triangles),
    boundaryEdges, nonManifoldEdges, degenerate, watertight, volume:round6(volume),
    hole:radius>0?{diameter:round6(radius*2),center:[round6(cu),round6(cv)]}:null,
    band:{closed:radius>0 && gapDegrees<3, gapDegrees:round6(gapDegrees), gapAngle:gapAt<0?null:((Math.round((gapAt+0.5-longest/2)/BINS*360-180)+540)%360)-180,
      thickness:round6(median(thickness)), minThickness:round6(thickness.length?Math.min(...thickness):0), width:round6(median(width))},
  }
}

/** 检查结论：给人看的问题清单。openRing 为开口戒时戒圈不闭合不算问题 */
export function meshIssues(report,{openRing=false}={}) {
  const issues=[]
  if (report.pieces>1) issues.push({code:'pieces',text:'模型裂成了 '+report.pieces+' 块，不是一个整体。'})
  if (!report.hole) issues.push({code:'hole',text:'找不到戒孔，模型可能不是戒指的形状。'})
  else if (!report.band.closed && !openRing) issues.push({code:'gap',text:'戒圈没有闭合，有一处约 '+Math.round(report.band.gapDegrees)+'° 的缺口。'})
  if (!report.watertight) issues.push({code:'open',text:'模型表面不封闭（'+(report.boundaryEdges?report.boundaryEdges+' 条破洞边':'')
    +(report.boundaryEdges && report.nonManifoldEdges?'，':'')+(report.nonManifoldEdges?report.nonManifoldEdges+' 条多余面的边':'')+'），打印或铸造前需要修补。'})
  return issues
}
