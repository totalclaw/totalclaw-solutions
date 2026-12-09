// 我的项目 → 每个项目的本机文件夹（local/project-folders.mjs）
import assert from 'node:assert/strict'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {test} from 'node:test'
import {DEFAULT_ID, fileFor, projectFolders, safeName} from '../local/project-folders.mjs'

const ID = '3f2a9c1e-7b44-4d0e-9a51-0c6d2e8f1a77'
const body = text => Readable.from([Buffer.from(text)])
function setup() {
  const root = mkdtempSync(join(tmpdir(), 'tvc-folders-'))
  const work = join(root, 'work')
  return {root, work, folders: projectFolders({work, data: join(work, 'personal-studio'), appDir: join(root, 'pkgs')})}
}

test('media keys map to readable sub-folders; unknown or unsafe keys are skipped', () => {
  assert.equal(fileFor(`${ID}/shot-1/job9`, 'video/mp4'), join('分镜视频', 'shot-1-job9.mp4'))
  assert.equal(fileFor(`${ID}/audio/m1`, 'audio/mpeg'), join('音频', 'm1.mp3'))
  assert.equal(fileFor(`${ID}/storyboard/f1`, 'image/png'), join('分镜图', 'f1.png'))
  assert.equal(fileFor(`${ID}/film/1700`, 'video/mp4', '春日/广告'), join('成片', '春日 广告-1700.mp4'))
  assert.equal(fileFor(`${ID}/storyboard-job`, 'application/json'), '')
  assert.equal(fileFor(`${ID}/../x`, 'video/mp4'), '')
  assert.equal(fileFor(`${ID}/shot/job`, 'application/octet-stream'), '')
  assert.equal(safeName('  a:b*c  ', 'x'), 'a b c')
})

test('files go to <work>/项目/<name>-<id>, the folder name stays after a rename, same-size files are skipped', async () => {
  const {work, folders} = setup()
  const first = await folders.write(body('abc'), {id: ID, name: '春日饮品', key: `${ID}/shot-1/j1`, type: 'video/mp4', size: 3})
  const dir = join(work, '项目', '春日饮品-3f2a9c1e')
  assert.equal(first.path, join(dir, '分镜视频', 'shot-1-j1.mp4'))
  assert.equal(readFileSync(first.path, 'utf8'), 'abc')
  const again = await folders.write(body('abc'), {id: ID, name: '改了名字', key: `${ID}/shot-1/j1`, type: 'video/mp4', size: 3})
  assert.equal(again.existed, true)
  assert.equal((await folders.info(ID, '改了名字')).path, dir)
  assert.deepEqual(await folders.missing(ID, '改了名字', [
    {key: `${ID}/shot-1/j1`, type: 'video/mp4', size: 3},
    {key: `${ID}/audio/a1`, type: 'audio/mpeg', size: 5},
    {key: 'other/audio/a1', type: 'audio/mpeg', size: 5},
  ]), [`${ID}/audio/a1`])
  await assert.rejects(folders.write(body('x'), {id: ID, name: '', key: `other/shot/j`, type: 'video/mp4', size: 1}), /不属于/)
})

test('changing the location moves the whole folder; a busy folder gets a sub-folder; conflicts and bad targets are refused', async () => {
  const {root, work, folders} = setup()
  await folders.write(body('abc'), {id: ID, name: '春日饮品', key: `${ID}/audio/a1`, type: 'audio/mpeg', size: 3})
  const old = join(work, '项目', '春日饮品-3f2a9c1e')
  const busy = join(root, 'Movies'); mkdirSync(busy); writeFileSync(join(busy, 'note.txt'), 'x')
  const moved = await folders.move(ID, '春日饮品', {chosen: busy})
  assert.equal(moved.path, join(busy, '春日饮品-3f2a9c1e'))
  assert.equal(moved.custom, true)
  assert.ok(!existsSync(old))
  assert.equal(readFileSync(join(moved.path, '音频', 'a1.mp3'), 'utf8'), 'abc')
  // 之后生成的文件写到新位置
  await folders.write(body('zz'), {id: ID, name: '春日饮品', key: `${ID}/audio/a2`, type: 'audio/mpeg', size: 2})
  assert.ok(existsSync(join(moved.path, '音频', 'a2.mp3')))
  // 空文件夹直接用
  const empty = join(root, 'Empty'); mkdirSync(empty)
  assert.equal((await folders.move(ID, '春日饮品', {chosen: empty})).path, empty)
  // 目标已有同名且不空的文件夹：不覆盖
  const other = join(root, 'Other'); mkdirSync(join(other, 'Empty'), {recursive: true}); writeFileSync(join(other, 'Empty', 'keep.txt'), 'k'); writeFileSync(join(other, 'x.txt'), 'x')
  await assert.rejects(folders.move(ID, '春日饮品', {chosen: other}), /同名/)
  await assert.rejects(folders.move(ID, '春日饮品', {chosen: join(empty, 'inner')}), /原来的文件夹里面/)
  await assert.rejects(folders.move(ID, '春日饮品', {chosen: join(root, 'pkgs', '1.3.1')}), /安装目录/)
  await assert.rejects(folders.move(ID, '春日饮品', {chosen: 'relative'}), /选择/)
  // 恢复默认
  const back = await folders.move(ID, '春日饮品', {reset: true})
  assert.equal(back.path, old)
  assert.equal(back.custom, false)
  assert.ok(existsSync(join(old, '音频', 'a2.mp3')))
})

test('a moved folder that is gone is reported, not silently recreated; the default project folder is <work>/默认项目', async () => {
  const {root, work, folders} = setup()
  assert.equal(await folders.folder(DEFAULT_ID), join(work, '默认项目'))
  const drive = join(root, 'Drive'); mkdirSync(drive)
  await folders.move(ID, 'p', {chosen: drive})
  const {rmSync} = await import('node:fs')
  rmSync(drive, {recursive: true})
  const info = await folders.info(ID, 'p')
  assert.equal(info.exists, false)
  await assert.rejects(folders.write(body('a'), {id: ID, name: 'p', key: `${ID}/audio/a`, type: 'audio/mpeg', size: 1}), /找不到/)
  assert.ok(!existsSync(drive))
})
