// 三维预览的黄金类金属校正：Tripo 常把钻石标成金属，很亮且几乎无彩色的像素当宝石，不涂成金色
import test from 'node:test'
import assert from 'node:assert/strict'
import {stoneTexel} from '../dist/model-preview.mjs'

test('宝石像素：很亮、几乎无彩色',()=>{
  assert.equal(stoneTexel(240,238,235),true)
  assert.equal(stoneTexel(205,210,215),true)
})
test('金色、暗灰、高光偏暖都不算宝石',()=>{
  assert.equal(stoneTexel(200,150,80),false) // 黄金
  assert.equal(stoneTexel(90,88,85),false)   // 发黑的旧模型金属
  assert.equal(stoneTexel(250,215,150),false) // 黄金高光
})
