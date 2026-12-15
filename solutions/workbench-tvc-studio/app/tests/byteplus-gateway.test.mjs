// 自有模型：火山方舟国际版 BytePlus ModelArk。接口同国内方舟，换根地址、型号名和报错里的平台名；假服务，不发真实请求。
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))
const req = createRequire(join(here, '../../src/main/index.cjs'))
const {createMediaGateway, PLATFORMS} = req('./media-gateway.cjs')
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg==', 'base64').toString('base64')

function fakeArk(route) {
  const calls = []
  const fetch = async (url, init = {}) => {
    calls.push({url, init, body: init.body ? JSON.parse(init.body) : null})
    return route(url, init, calls)
  }
  return {calls, fetch}
}
const bp = (extra = {}) => () => ({platform: 'byteplus', apiKey: 'bp-key', ...extra})

test('BytePlus：出图打国际版地址、用 dola-seedream 型号；账号没开通时换下一个版本，报错说 BytePlus 不说火山方舟', async () => {
  const {calls, fetch} = fakeArk((url, init, calls) => {
    if (calls.length === 1) return new Response(JSON.stringify({error: {code: 'ModelNotOpen', message: 'has not activated the model'}}), {status: 404})
    return new Response(JSON.stringify({data: [{b64_json: PNG}]}), {status: 200})
  })
  const g = createMediaGateway({ark: bp(), fetch, outDir: mkdtempSync(join(tmpdir(), 'bp-img-'))})
  const r = await g.arkImage({prompt: '茶壶', ratio: '1:1'})
  assert.equal(calls[0].url, 'https://ark.ap-southeast.bytepluses.com/api/v3/images/generations')
  assert.equal(calls[0].init.headers.Authorization, 'Bearer bp-key')
  assert.deepEqual(calls.map((c) => c.body.model), PLATFORMS.byteplus.seedream.slice(0, 2))
  assert.equal(r.model, PLATFORMS.byteplus.seedream[1])

  const denied = createMediaGateway({ark: bp(), outDir: tmpdir(), fetch: async () => new Response('{"error":{"message":"invalid key"}}', {status: 401})})
  await assert.rejects(denied.arkImage({prompt: 'p'}), (e) => /BytePlus/.test(e.message) && !/火山方舟账号|火山方舟密钥/.test(e.message))
})

test('BytePlus：视频建任务用 dreamina-seedance 型号（fast 只发 720p），主流程信息标明平台', async () => {
  const {calls, fetch} = fakeArk(() => new Response(JSON.stringify({id: 'cgt-1'}), {status: 200}))
  const g = createMediaGateway({ark: bp(), fetch, outDir: tmpdir()})
  const info = g.arkInfo()
  assert.equal(info.platform, 'byteplus')
  assert.equal(info.videoModel, 'dreamina-seedance-2-0-fast-260128')
  assert.equal(info.imageModel, 'dola-seedream-5-5-261028')
  const r = await g.arkVideoCreate({prompt: '日出', ratio: '16:9', duration: 5})
  assert.equal(calls[0].url, 'https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks')
  assert.equal(calls[0].body.model, 'dreamina-seedance-2-0-fast-260128')
  assert.equal(calls[0].body.resolution, '720p')
  assert.deepEqual(r, {remoteTaskId: 'cgt-1', model: 'dreamina-seedance-2-0-fast-260128', resolution: '720p'})
})

test('BytePlus：配音配乐型号没核实到就不猜，直接说清楚；填了型号照用', async () => {
  const {calls, fetch} = fakeArk(() => new Response('{}', {status: 500}))
  const g = createMediaGateway({ark: bp(), fetch, outDir: tmpdir()})
  await assert.rejects(g.arkAudio({prompt: '轻快的背景音乐'}), /BYTEPLUS_AUDIO_MODEL/)
  assert.equal(calls.length, 0, '没有型号不发请求')
  const set = createMediaGateway({ark: bp({audioModel: 'my-seed-audio'}), fetch, outDir: tmpdir()})
  await assert.rejects(set.arkAudio({prompt: '轻快的背景音乐'}))
  assert.equal(calls[0].body.model, 'my-seed-audio')
})

test('BytePlus：在线向量把页面默认的国内型号换成国际版对应型号；国内方舟照旧', async () => {
  const {calls, fetch} = fakeArk(() => new Response(JSON.stringify({data: {embedding: [1, 0]}}), {status: 200}))
  const g = createMediaGateway({ark: bp(), fetch})
  const out = await g.embed({texts: ['猫'], model: PLATFORMS.volcengine.embed})
  assert.equal(out.model, 'skylark-embedding-vision-251215')
  assert.equal(calls[0].url, 'https://ark.ap-southeast.bytepluses.com/api/v3/embeddings/multimodal')
  const cn = createMediaGateway({ark: () => ({apiKey: 'cn'}), fetch})
  assert.equal((await cn.embed({texts: ['猫']})).model, PLATFORMS.volcengine.embed)
  assert.equal(calls[1].url, 'https://ark.cn-beijing.volces.com/api/v3/embeddings/multimodal')
})

test('BytePlus 设成默认：页面生成走方案直连（同国内 Seedream / Seedance）', async () => {
  const {calls, fetch} = fakeArk(() => new Response(JSON.stringify({data: [{b64_json: PNG}]}), {status: 200}))
  const state = () => [{kind: 'image', activeProvider: 'byteplus-seedream', providers: [{id: 'byteplus-seedream', label: 'Seedream（BytePlus 国际版）', configured: true}]}]
  const g = createMediaGateway({ark: bp(), fetch, readState: state, outDir: mkdtempSync(join(tmpdir(), 'bp-gen-'))})
  assert.equal(g.state().find((k) => k.kind === 'image').usable, true)
  const r = await g.generate({kind: 'image', prompt: '茶壶', ratio: '1:1'})
  assert.equal(r.files.length, 1)
  assert.match(calls[0].url, /bytepluses\.com/)
})
