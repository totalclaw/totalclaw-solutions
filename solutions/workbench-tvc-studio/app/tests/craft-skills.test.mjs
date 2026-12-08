import test from 'node:test'
import assert from 'node:assert/strict'
import {SKILLS, ALL_SKILLS, SKILL_CATEGORIES} from '../public/skills.mjs'
import {scanSkill} from '../local/skill-scan.mjs'

test('内置创作技能：每项都归在已有分类里，id 不重复，没有单独的第三方分类', () => {
  const cats = new Set(SKILL_CATEGORIES.map((c) => c.id))
  assert.ok(!cats.has('community'))
  for (const s of SKILLS) {
    assert.equal(s.kind, 'craft', s.id)
    assert.ok(s.cats.length && s.cats.every((c) => cats.has(c)), s.id)
    assert.ok(!('source' in s), s.id + ' 不带外部来源字段')
    assert.ok(s.directive.length >= 40 && s.directive.length <= 600, `${s.id} ${s.directive.length}`)
    assert.doesNotMatch(s.directive, /https?:|github|MIT|来源：/i, s.id)
  }
  assert.equal(new Set(ALL_SKILLS.map((s) => s.id)).size, ALL_SKILLS.length)
  for (const c of SKILL_CATEGORIES.filter((c) => c.id !== 'libtv')) assert.ok(SKILLS.some((s) => s.cats.includes(c.id)), c.id + ' 不为空')
})

test('内置创作技能：要求文本按导入方式过一遍安全检测', async () => {
  for (const s of SKILLS) {
    const r = await scanSkill({name: s.id + '.md', bytes: Buffer.from(s.directive)})
    assert.ok(r.ok, `${s.id}: ${JSON.stringify(r.checks.filter((c) => !c.ok))}`)
  }
})
