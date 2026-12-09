// 建模用的戒臂侧视图提示词按款式参数写：素圈不画镶爪；有主石时按参考图的镶嵌方式；始终只画一个侧对镜头的戒圈
import test from 'node:test'
import assert from 'node:assert/strict'
import {sideViewPrompt} from '../server/prompts.mjs'

test('侧视图：任何款式都要求只有一个侧对镜头的戒圈、与参考图一致',()=>{
  for (const spec of [{},{choices:{type:['排钻戒']}},{choices:{type:['素圈戒']}}]) {
    const p=sideViewPrompt(spec)
    assert.match(p,/左侧视图/);assert.match(p,/不要出现第二个戒圈或十字交叉的戒圈/);assert.match(p,/与参考图完全一致/)
    assert.doesNotMatch(p,/镶爪向上张开/)
  }
})
test('侧视图：素圈（未选主石）和「无主石」都不画宝石和镶爪',()=>{
  assert.match(sideViewPrompt({choices:{type:['素圈戒']}}),/没有主石：不要画宝石、镶爪或镶座/)
  assert.match(sideViewPrompt({choices:{type:['装饰戒'],stone:['无主石']}}),/没有主石/)
})
test('侧视图：有主石时按参考图的镶嵌方式，写出类型和金属',()=>{
  const p=sideViewPrompt({choices:{type:['排钻戒'],stone:['钻石'],metal:['18K白金']}})
  assert.match(p,/镶嵌方式（爪镶、包镶等）与参考图相同/);assert.match(p,/一排大小相近的钻石/);assert.match(p,/金属为18K白金/)
  assert.doesNotMatch(p,/没有主石/)
})
