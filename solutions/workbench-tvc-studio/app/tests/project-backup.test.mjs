// 「我的项目」备份到工作目录：换了浏览器存储（开发版 / 安装版、换端口）也能找回项目
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp, rm, mkdir, writeFile, readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {planSync, encodeRecord, decodeRecord, PART_MIN} from '../public/project-backup.mjs'
import {projectStore, partRefs} from '../local/project-store.mjs'
import {Readable} from 'node:stream'
import {projectFolders} from '../local/project-folders.mjs'

async function tempDir(t) { const d = await mkdtemp(join(tmpdir(), 'tvc-store-')); t.after(() => rm(d, {recursive: true, force: true})); return d }

test('对账：备份里有本地没有的取回，本地新的推上去，备份删了的本地也删，本地删过的不取回', () => {
  const local = [{id: 'a', updated: 5}, {id: 'b', updated: 9}, {id: 'c', updated: 1}, {id: 'gone', updated: 3}]
  const remote = [{id: 'a', updated: 7}, {id: 'b', updated: 4}, {id: 'd', updated: 2}, {id: 'gone', deleted: true}, {id: 'mine-deleted', updated: 8}]
  const plan = planSync(local, remote, new Set(['mine-deleted']))
  assert.deepEqual(plan.restore.sort(), ['a', 'd'])
  assert.deepEqual(plan.push.sort(), ['b', 'c'])
  assert.deepEqual(plan.drop, ['gone'])
})

test('记录编码：Blob / File 存成 data URL，取回后还原成同样内容和类型', async () => {
  const rec = {id: 'p1', work: {marketing: {files: [new File(['abc'], 'a.mp4', {type: 'video/mp4'})], cover: new Blob([new Uint8Array([1, 2, 3])], {type: 'image/png'})}}, n: 3, empty: undefined}
  const enc = JSON.parse(JSON.stringify(await encodeRecord(rec)))
  assert.equal(enc.work.marketing.files[0].$tvcBlob.startsWith('data:video/mp4;base64,'), true)
  assert.equal('empty' in enc, false)
  const back = await decodeRecord(enc)
  const f = back.work.marketing.files[0]
  assert.equal(f.name, 'a.mp4'); assert.equal(f.type, 'video/mp4'); assert.equal(await f.text(), 'abc')
  assert.deepEqual([...new Uint8Array(await back.work.marketing.cover.arrayBuffer())], [1, 2, 3])
  assert.equal(back.work.marketing.cover.type, 'image/png')
  assert.equal(back.n, 3)
})

test('工作目录备份：旧记录不覆盖新记录，删除后不再写回，媒体按键登记并只能取项目文件夹里的文件', async t => {
  const root = await tempDir(t)
  const data = join(root, 'personal-studio'), work = root
  let store
  const folders = projectFolders({work, data, onMedia: (...a) => store.noteMedia(...a)})
  store = projectStore({data, folders})
  const id = 'proj-1'
  assert.deepEqual(await store.put({id, name: '弯道破晓', updated: 10, stories: []}), {saved: true})
  assert.deepEqual(await store.put({id, name: '旧窗口', updated: 5}), {stale: true})
  assert.equal((await store.get(id)).project.name, '弯道破晓')

  // 项目文件夹写一个分镜视频（走 project-folders.write），备份里就登记上这个键
  const {Readable} = await import('node:stream')
  const req = Readable.from([Buffer.from('mp4-bytes')])
  await folders.write(req, {id, name: '弯道破晓', key: `${id}/shot1/job1`, type: 'video/mp4', size: 9})
  const rec = await store.get(id)
  assert.deepEqual(rec.media, [{key: `${id}/shot1/job1`, type: 'video/mp4', size: 9}])
  const m = await store.mediaPath(id, `${id}/shot1/job1`)
  assert.equal(await readFile(m.path, 'utf8'), 'mp4-bytes')
  await assert.rejects(store.mediaPath(id, `${id}/shot1/other`), /没有这个文件/)
  await assert.rejects(store.mediaPath(id, `other/shot1/job1`), /没有这个文件/)

  // 以前就写进文件夹、还没登记的文件：页面对账（missing）时补登记
  const dir = await folders.folder(id, '弯道破晓')
  await mkdir(join(dir, '音频'), {recursive: true})
  await writeFile(join(dir, '音频', 'job2.mp3'), 'mp3')
  assert.deepEqual(await folders.missing(id, '弯道破晓', [{key: `${id}/audio/job2`, type: 'audio/mpeg', size: 3}]), [])
  assert.equal((await store.get(id)).media.length, 2)

  assert.deepEqual((await store.list()).map(x => [x.id, x.updated, x.media]), [[id, 10, 2]])
  await store.remove(id)
  assert.deepEqual(await store.put({id, updated: 99}), {deleted: true})
  assert.equal(await store.get(id), null)
  assert.deepEqual(await store.list(), [{id, deleted: true}])
  assert.throws(() => store.put({id: '../x', updated: 1}), /编号无效/)
})

test('大图片另存成文件：记录里只留引用，同样的内容只传一次，取回后和原来一样', async t => {
  const root = await tempDir(t)
  const data = join(root, 'personal-studio')
  const folders = projectFolders({work: root, data})
  const store = projectStore({data, folders})
  const big = new Uint8Array(PART_MIN + 10).map((_, i) => i % 251)
  const dataUrl = 'data:image/png;base64,' + Buffer.from(big).toString('base64')
  const project = {id: 'big-1', updated: 1, assets: [{id: 'a', url: dataUrl}, {id: 'b', url: dataUrl}], photo: new File([big.map(x => 255 - x)], 'p.jpg', {type: 'image/jpeg'}), small: 'data:image/png;base64,AAAA'}
  const parts = new Map()
  const enc = JSON.parse(JSON.stringify(await encodeRecord(project, parts)))
  assert.equal(parts.size, 2, '同样内容的两张资产图只算一个文件，照片一个')
  assert.ok(JSON.stringify(enc).length < 2000, '记录本身很小')
  assert.equal(enc.small, project.small)
  assert.equal(partRefs(enc).size, 2)

  // 图片没传完就存记录：拒绝，免得备份里引用找不到的文件
  await assert.rejects(store.put(enc), /还没传完/)
  assert.deepEqual((await store.missingParts('big-1', [...parts.keys()])).sort(), [...parts.keys()].sort())
  for (const [h, blob] of parts) await store.putPart(Readable.from([Buffer.from(await blob.arrayBuffer())]), 'big-1', h)
  assert.deepEqual(await store.missingParts('big-1', [...parts.keys()]), [])
  await assert.rejects(store.putPart(Readable.from([Buffer.from('x')]), 'big-1', 'a'.repeat(64)), /对不上/)
  assert.deepEqual(await store.put(enc), {saved: true})

  const got = await store.get('big-1')
  const back = await decodeRecord(got.project, async h => new Blob([await readFile((await store.partPath('big-1', h)).path)]))
  assert.equal(back.assets[0].url, dataUrl)
  assert.equal(back.assets[1].url, dataUrl)
  assert.equal(back.photo.name, 'p.jpg'); assert.equal(back.photo.type, 'image/jpeg')
  assert.deepEqual(new Uint8Array(await back.photo.arrayBuffer()), big.map(x => 255 - x))

  await store.remove('big-1')
  await assert.rejects(store.partPath('big-1', [...parts.keys()][0]), /找不到/)
})
