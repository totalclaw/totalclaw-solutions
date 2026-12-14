import test from 'node:test'
import assert from 'node:assert/strict'
import {displayUrl} from '../public/display-url.mjs'

test('大图 data URL 换成 blob: 地址显示：同一张图只换一次，内容不变；小图和其它地址原样', async () => {
  const bytes = Buffer.alloc(60 * 1024, 7)
  const big = 'data:image/jpeg;base64,' + bytes.toString('base64')
  const shown = displayUrl(big)
  assert.match(shown, /^blob:/)
  assert.ok(shown.length < 100, '写进页面的地址很短，不再是几 MB 的 base64')
  assert.equal(displayUrl(big), shown, '重画时地址不变，浏览器不用重新解码')
  assert.equal(displayUrl(String(big.slice(0, 30)) + big.slice(30)), shown, '内容相同的另一份文字（草稿读回来的）也认得')
  const blob = await (await fetch(shown)).blob()
  assert.equal(blob.type, 'image/jpeg')
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), bytes)
  const small = 'data:image/png;base64,iVBORw0KGgo='
  assert.equal(displayUrl(small), small)
  assert.equal(displayUrl('/media/a.webp'), '/media/a.webp')
  assert.equal(displayUrl(''), '')
  assert.equal(displayUrl(undefined), undefined)
  const plain = 'data:text/plain,' + 'x'.repeat(40 * 1024)
  assert.equal(displayUrl(plain), plain, '不是 base64 的不转')
})
