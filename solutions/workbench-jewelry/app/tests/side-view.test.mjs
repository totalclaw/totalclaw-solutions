// 建模用的戒臂侧视图提示词：主体是给定的侧视图提示词；素圈/无主石不画镶爪；始终只画一个侧对镜头的戒圈
import test from 'node:test'
import assert from 'node:assert/strict'
import {sideViewPrompt, frontViewPrompt} from '../server/prompts.mjs'

test('侧视图：任何款式都用给定的侧视图提示词，只有一个侧对镜头的戒圈',()=>{
  for (const spec of [{},{choices:{type:['排钻戒']}},{choices:{type:['素圈戒']}}]) {
    const p=sideViewPrompt(spec)
    assert.match(p,/^纯黑背景，戒臂侧视图（侧缘朝向镜头）：镜头从一侧戒肩水平看向另一侧。戒圈侧对镜头，投影为一条竖直窄带，戒孔不可见；/)
    assert.match(p,/取左侧视角，从左侧戒肩看向右侧戒肩。/);assert.match(p,/不要出现第二个或交叉的戒圈/)
    assert.match(p,/保持戒指造型一致性，整体和细节的结构必须清晰合理，真实可制作的珠宝结构，锁定整体轮廓、结构数量、线条走向、宝石数量与位置、颜色、材质、尺寸和连接方式。/)
  }
})
test('侧视图：素圈（未选主石）和「无主石」都不画宝石和镶爪',()=>{
  for (const spec of [{choices:{type:['素圈戒']}},{choices:{type:['装饰戒'],stone:['无主石']}}]) {
    const p=sideViewPrompt(spec)
    assert.match(p,/没有主石，顶部不画宝石、镶座或镶爪/);assert.doesNotMatch(p,/镶爪向上张开/)
  }
})
test('侧视图：有主石时展示镶座高度和镶爪轮廓，写出类型和金属',()=>{
  for (const spec of [{},{choices:{type:['排钻戒'],stone:['钻石'],metal:['18K白金']}}]) {
    const p=sideViewPrompt(spec)
    assert.match(p,/顶部清楚展示镶座高度和镶爪向上张开的轮廓，每根镶爪等长、等粗。/);assert.doesNotMatch(p,/没有主石/)
  }
  const p=sideViewPrompt({choices:{type:['排钻戒'],stone:['钻石'],metal:['18K白金']}})
  assert.match(p,/一排大小相近的钻石/);assert.match(p,/金属为18K白金/)
})

test('正视图：整圈完整可见、底部不被遮挡，只有一枚戒指；有无主石分开写',()=>{
  for (const spec of [{},{choices:{type:['素圈戒']}},{choices:{type:['常规女戒'],stone:['钻石'],metal:['18K黄金']}}]) {
    const p=frontViewPrompt(spec)
    assert.match(p,/^纯黑背景，戒指正视图（戒孔朝向镜头）/);assert.match(p,/戒孔呈完整的圆形/);assert.match(p,/底部闭合、不被任何物体遮挡/)
    assert.match(p,/不要石头、布料、底座、手或其他物体/);assert.match(p,/锁定整体轮廓/)
  }
  assert.match(frontViewPrompt({choices:{type:['素圈戒']}}),/没有宝石、镶座或镶爪/)
  const p=frontViewPrompt({choices:{type:['常规女戒'],stone:['钻石'],metal:['18K黄金']}})
  assert.match(p,/主石和镶座位于戒圈正上方/);assert.match(p,/金属为18K黄金/)
})
