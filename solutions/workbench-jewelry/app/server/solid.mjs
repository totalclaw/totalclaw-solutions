// 实体布尔运算：把参数化戒指的金属部件合并成一个整体，再用石位刀具切出石位，得到可以直接打印蜡模的单个封闭网格。
// 用开源的 Manifold（elalish/manifold，Apache-2.0，见 vendor/manifold）——它保证布尔结果仍是封闭流形。
import {tessellate} from './parametric.mjs'

let loading
async function load() {
  loading ??= import('./vendor/manifold/manifold.js').then(async ({default: Module}) => { const wasm = await Module(); wasm.setup(); return wasm })
  return loading
}

/**
 * 合并金属、切石位。返回 {positions, indices, min, max, volume（mm³，精确到网格）, raw（未切石位的体积）, pieces, genus}
 * segments 为每圈的细分数，越大越接近精确曲面（256 时圆的弦高误差小于 1 微米量级）
 */
export async function castingSolid(ring, segments = 256) {
  const {Manifold, Mesh} = await load()
  const made = []
  const keep = item => { made.push(item); return item }
  try {
    const solidOf = solid => {
      const mesh = tessellate([solid], segments)
      const input = new Mesh({numProp: 3, vertProperties: mesh.positions, triVerts: mesh.indices})
      input.merge()
      const out = keep(new Manifold(input))
      if (out.status() !== 'NoError' && out.status()?.value !== 0 && String(out.status()) !== 'NoError') throw Error('部件「' + solid.name + '」不是封闭实体（' + JSON.stringify(out.status()) + '）')
      return out
    }
    const metal = keep(Manifold.union(ring.solids.filter(solid => solid.kind === 'metal').map(solidOf)))
    const raw = metal.volume()
    let result = metal
    if (ring.cutters?.length) result = keep(metal.subtract(keep(Manifold.union(ring.cutters.map(solidOf)))))
    const mesh = result.getMesh()
    const positions = new Float32Array(mesh.vertProperties.length / mesh.numProp * 3)
    for (let i = 0, j = 0; i < mesh.vertProperties.length; i += mesh.numProp, j += 3) { positions[j] = mesh.vertProperties[i]; positions[j + 1] = mesh.vertProperties[i + 1]; positions[j + 2] = mesh.vertProperties[i + 2] }
    const out = {positions, indices: Uint32Array.from(mesh.triVerts), volume: result.volume(), raw, pieces: result.decompose().length, genus: result.genus()}
    out.min = [Infinity, Infinity, Infinity]; out.max = [-Infinity, -Infinity, -Infinity]
    for (let i = 0; i < positions.length; i += 3) for (let a = 0; a < 3; a++) { out.min[a] = Math.min(out.min[a], positions[i + a]); out.max[a] = Math.max(out.max[a], positions[i + a]) }
    return out
  } finally { for (const item of made) try { item.delete() } catch {} }
}
