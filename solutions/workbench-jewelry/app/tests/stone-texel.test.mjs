// 三维预览的黄金类金属校正：Tripo 常把钻石标成金属，很亮且几乎无彩色的像素当宝石，不涂成金色
import test from 'node:test'
import assert from 'node:assert/strict'
import {stoneTexel, nearStoneTexel, STONE_ROUGHNESS} from '../dist/model-preview.mjs'

test('宝石像素：很亮、几乎无彩色',()=>{
  assert.equal(stoneTexel(240,238,235),true)
  assert.equal(stoneTexel(205,210,215),true)
})
test('金色、暗灰、高光偏暖都不算宝石',()=>{
  assert.equal(stoneTexel(200,150,80),false) // 黄金
  assert.equal(stoneTexel(90,88,85),false)   // 发黑的旧模型金属
  assert.equal(stoneTexel(250,215,150),false) // 黄金高光
})
test('宝石像素按高光亮面显示（粗糙度上限很低），不再是死白的哑光面',()=>{
  assert.ok(STONE_ROUGHNESS>0 && STONE_ROUGHNESS<=40)
})
test('宝石旁的黑色碎斑和灰色像素算宝石的一部分，旁边的金色不算',()=>{
  assert.equal(nearStoneTexel(12,10,8),true);assert.equal(nearStoneTexel(120,118,122),true)
  assert.equal(nearStoneTexel(200,150,80),false);assert.equal(nearStoneTexel(110,80,40),false)
})
