// 阿里云百炼（DashScope）上的 Tripo 3D：多图生成三维模型。
// 文档：https://help.aliyun.com/zh/model-studio/tripo-3d-generation-api-reference
// 与 Tripo 国内站的差别：只收图片 URL（不能直接上传文件）、异步任务没有进度值、结果地址 2 小时内有效。
import {randomUUID} from 'node:crypto'
import {problem, run} from './cli.mjs'

// 先用最新的 Tripo H3.5；百炼还没上架时（提交即返回 InvalidParameter「Model not exist」，不建任务、不计费）退回 H3.1。
// 退回后一小时内直接用 H3.1，不再每次多试一回
export const BAILIAN_MODELS = ['Tripo/Tripo-H3.5', 'Tripo/Tripo-H3.1']
export const BAILIAN_MODEL = BAILIAN_MODELS.at(-1)
const unavailable = new Map()
export const bailianModelMissing = err => err?.code === 'InvalidParameter' && /model\s+not\s+exist/i.test(String(err?.detail || ''))
export function bailianModels(now = Date.now()) {
  const list = BAILIAN_MODELS.filter(m => !(unavailable.get(m) > now))
  return list.length ? list : [BAILIAN_MODEL]
}
export function markBailianModelMissing(model, now = Date.now()) { unavailable.set(model, now + 3600000) }
const CREATE = '/api/v1/services/aigc/video-generation/3d-generation'
const UPLOAD_BASE = 'https://dashscope.aliyuncs.com'
const WORKSPACE = /^[A-Za-z0-9-]{3,64}$/

export function validWorkspace(value) {
  const workspace = typeof value === 'string' ? value.trim() : ''
  if (workspace && !WORKSPACE.test(workspace)) throw problem('业务空间 ID 只能包含字母、数字和连字符。')
  return workspace
}
/** 默认北京地域通用地址；填了业务空间 ID 时用该空间的专属地址 */
export function bailianBase(workspace) {
  return workspace ? 'https://' + workspace + '.cn-beijing.maas.aliyuncs.com' : 'https://dashscope.aliyuncs.com'
}
const known = {
  InvalidApiKey: [401, '阿里云百炼 API Key 无效，请更新密钥。'],
  'Arrearage': [402, '阿里云百炼账户已欠费，请充值后重试。'],
  'AccessDenied': [403, '阿里云百炼账号没有开通此模型，或密钥不属于北京地域。'],
  'AccessDenied.Unpurchased': [403, '阿里云百炼还没有开通 Tripo 3D：请在百炼控制台（华北 2 北京）搜索「Tripo」，点「立即开通」并确认授权后重试。'],
  'Model.AccessDenied': [403, '阿里云百炼账号没有此模型的使用权限。'],
  'Throttling': [429, '阿里云百炼请求较多，请稍后再试。'],
  'Throttling.RateQuota': [429, '阿里云百炼请求较多，请稍后再试。'],
  'DataInspectionFailed': [422, '参考图未通过阿里云百炼内容审核。'],
}
function failure(status, payload) {
  const code = String(payload?.code || '')
  const hit = known[code] || Object.entries(known).find(([k]) => code.startsWith(k + '.'))?.[1]
  const tag = err => Object.assign(err, {code, detail: String(payload?.message || '').slice(0, 300)})
  if (hit) return tag(problem(hit[1], hit[0]))
  if (status === 401) return tag(problem(known.InvalidApiKey[1], 401))
  if (status === 429) return tag(problem(known.Throttling[1], 429))
  return tag(problem('阿里云百炼请求失败' + (code ? '（' + code + '）' : '') + '。', status >= 400 && status < 600 ? status : 502))
}
async function call({key, workspace}, path, {method = 'GET', body, headers = {}} = {}) {
  let res
  try {
    res = await fetch(bailianBase(workspace) + path, {method, redirect: 'error', signal: AbortSignal.timeout(60000),
      headers: {Authorization: 'Bearer ' + key, ...(body ? {'Content-Type': 'application/json'} : {}), ...headers},
      ...(body ? {body: JSON.stringify(body)} : {})})
  } catch { throw problem('暂时无法连接阿里云百炼，请稍后重试。', 503) }
  const payload = await res.json().catch(() => null)
  if (!res.ok || (payload?.code && !payload?.output)) throw failure(res.status, payload)
  return payload
}

/** 验证密钥：查询一个不存在的任务不计费；密钥无效时百炼返回 InvalidApiKey */
export async function verifyBailian(cred) {
  try {
    await call(cred, '/api/v1/tasks/' + randomUUID())
  } catch (err) {
    if ([401, 402, 403, 503].includes(err.status)) throw err
    // 其余（如任务不存在的 400 / 404）说明密钥已通过鉴权
  }
}

const imageType = bytes => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? 'png'
  : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? 'jpeg' : ''

/** LibTV 画布节点的原图地址：不带凭据就能取到、且是 PNG / JPEG 时，百炼可以直接读取 */
export async function libtvPublicImage(canvas, node, env) {
  let urls = []
  try {
    const info = await run(['node', node, '-p', canvas], {env})
    urls = [info?.data?.url, info?.data?.originalUrl].flat().filter(u => typeof u === 'string' && /^https:\/\//i.test(u))
  } catch { return null }
  for (const url of urls) {
    try {
      const res = await fetch(url, {headers: {Range: 'bytes=0-31'}, signal: AbortSignal.timeout(20000)})
      if (!res.ok || !res.body) continue
      const reader = res.body.getReader()
      const {value} = await reader.read()
      await reader.cancel().catch(() => {})
      const type = value && imageType(value)
      if (type) return {url, type}
    } catch { /* 换下一个地址 */ }
  }
  return null
}

/** 百炼临时存储（48 小时有效）：取上传凭证 → 传到 OSS → oss:// 地址；调用模型时要带 X-DashScope-OssResourceResolve */
export async function bailianTempUpload({key}, {bytes, mime}, name, model = BAILIAN_MODEL) {
  let res
  try {
    res = await fetch(UPLOAD_BASE + '/api/v1/uploads?action=getPolicy&model=' + encodeURIComponent(model),
      {headers: {Authorization: 'Bearer ' + key}, redirect: 'error', signal: AbortSignal.timeout(30000)})
  } catch { throw problem('暂时无法连接阿里云百炼，请稍后重试。', 503) }
  const payload = await res.json().catch(() => null)
  if (!res.ok || !payload?.data?.upload_host) throw failure(res.status, payload)
  const d = payload.data, type = mime === 'image/png' ? 'png' : 'jpeg'
  const object = d.upload_dir + '/' + name + '-' + randomUUID() + '.' + (type === 'png' ? 'png' : 'jpg')
  const form = new FormData()
  form.append('OSSAccessKeyId', d.oss_access_key_id)
  form.append('Signature', d.signature)
  form.append('policy', d.policy)
  form.append('x-oss-object-acl', d.x_oss_object_acl)
  form.append('x-oss-forbid-overwrite', d.x_oss_forbid_overwrite)
  form.append('key', object)
  form.append('success_action_status', '200')
  form.append('file', new Blob([bytes], {type: mime}), object.split('/').pop())
  try {
    const up = await fetch(d.upload_host, {method: 'POST', body: form, redirect: 'error', signal: AbortSignal.timeout(120000)})
    if (!up.ok) throw Error()
  } catch { throw problem('参考图上传到阿里云百炼临时存储失败，请稍后重试。', 502) }
  return {url: 'oss://' + object, type, oss: true}
}

/** 提交多图建模：正视图 + 左视图，另两格留空 */
export async function submitBailian(cred, front, left, model = BAILIAN_MODEL) {
  const headers = {'X-DashScope-Async': 'enable', ...(front.oss || left.oss ? {'X-DashScope-OssResourceResolve': 'enable'} : {})}
  const payload = await call(cred, CREATE, {method: 'POST', headers, body: {
    model,
    input: {images: [{type: front.type, file_token: front.url}, {type: left.type, file_token: left.url}, {}, {}]},
    parameters: {texture: true, pbr: true, texture_quality: 'standard', orientation: 'align_image'},
  }})
  const id = payload?.output?.task_id
  if (typeof id !== 'string' || !id) throw problem('阿里云百炼未返回任务编号。', 502)
  return id
}

/** 查询任务：返回 {status: queued|running|success|failed, url?, error?} */
export async function pollBailian(cred, taskId) {
  const payload = await call(cred, '/api/v1/tasks/' + encodeURIComponent(taskId))
  const out = payload?.output || {}
  const status = String(out.task_status || '')
  if (status === 'SUCCEEDED') {
    const result = [out.results].flat().find(Boolean) || out.result || {}
    return {status: 'success', url: result.pbr_model_url || result.model_url || result.base_model_url}
  }
  if (status === 'PENDING') return {status: 'queued'}
  if (status === 'RUNNING') return {status: 'running'}
  if (status === 'UNKNOWN') return {status: 'failed', error: '阿里云百炼已找不到这项任务（任务编号 24 小时内有效）。'}
  if (status === 'CANCELED') return {status: 'failed', error: '阿里云百炼任务已取消。'}
  return {status: 'failed', error: taskFailure(out)}
}
// 异步任务的失败原因：常见的换成能照着做的中文说明，其余照原文附上
const NOT_ACTIVATED = '阿里云百炼还没有开通 Tripo 3D：请用阿里云主账号登录百炼控制台（华北 2 北京），搜索「Tripo」，在模型卡片上点「立即开通」并确认授权。' +
  '如果用的是子业务空间的 API Key（sk-ws- 开头），还要在该业务空间的「模型授权」里加上 Tripo。开通后回到这里重新生成模型。'
function taskFailure(out) {
  const message = String(out.message || ''), code = String(out.code || '')
  if (/not\s+activated|not\s+open|未开通|Unpurchased/i.test(message + ' ' + code)) return NOT_ACTIVATED
  if (/Arrearage|overdue|欠费/i.test(message + ' ' + code)) return known.Arrearage[1]
  if (/DataInspection|inappropriate|审核/i.test(message + ' ' + code)) return known.DataInspectionFailed[1]
  return '阿里云百炼建模失败' + (message ? '：' + message.slice(0, 120) : '。')
}
