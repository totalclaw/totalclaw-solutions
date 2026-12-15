// Windows 上改名覆盖会因文件被短暂占用报 EPERM / EACCES / EBUSY（实测：素材分析存进度时状态轮询正在读 meta.json → 分析失败）。
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp, readFile, readdir, rm, rename} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {replaceFile, writeFileAtomic} from '../local/atomic-file.mjs'

test('replaceFile：被占用（EPERM / EACCES / EBUSY）时退避重试，换上后成功', async () => {
  for (const code of ['EPERM', 'EACCES', 'EBUSY']) {
    let calls = 0; const waits = []
    await replaceFile('a', 'b', {wait: async ms => { waits.push(ms) }, move: async () => { if (++calls < 3) throw Object.assign(new Error(code), {code}) }})
    assert.equal(calls, 3, code)
    assert.deepEqual(waits, [16, 32])
  }
})

test('replaceFile：一直占用就在重试用完后抛出；别的错误（EXDEV、ENOENT）不重试', async () => {
  let calls = 0
  await assert.rejects(replaceFile('a', 'b', {wait: async () => {}, move: async () => { calls++; throw Object.assign(new Error('busy'), {code: 'EBUSY'}) }}), {code: 'EBUSY'})
  assert.equal(calls, 7)
  for (const code of ['EXDEV', 'ENOENT']) {
    calls = 0
    await assert.rejects(replaceFile('a', 'b', {wait: async () => {}, move: async () => { calls++; throw Object.assign(new Error(code), {code}) }}), {code})
    assert.equal(calls, 1, code)
  }
})

test('writeFileAtomic：同一文件并发写不会互相拿走临时文件，最后是其中一份完整内容，不留 .part', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'atomic-'))
  try {
    const target = join(dir, 'meta.json')
    const bodies = Array.from({length: 24}, (_, i) => JSON.stringify({i, pad: 'x'.repeat(2000 + i)}))
    await Promise.all(bodies.map(b => writeFileAtomic(target, b)))
    assert.ok(bodies.includes(await readFile(target, 'utf8')))
    assert.deepEqual(await readdir(dir), ['meta.json'])
  } finally { await rm(dir, {recursive: true, force: true}) }
})

test('writeFileAtomic：换不上时删掉临时文件，正式文件保持原样', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'atomic-'))
  try {
    const target = join(dir, 'sub')   // 目标是个非空文件夹：改名覆盖必然失败
    await writeFileAtomic(join(dir, 'keep.json'), '{"old":1}')
    await rename(join(dir, 'keep.json'), join(dir, 'keep2.json'))
    await import('node:fs/promises').then(f => f.mkdir(join(target, 'x'), {recursive: true}))
    await assert.rejects(writeFileAtomic(target, 'new'))
    assert.deepEqual((await readdir(dir)).sort(), ['keep2.json', 'sub'])
  } finally { await rm(dir, {recursive: true, force: true}) }
})
