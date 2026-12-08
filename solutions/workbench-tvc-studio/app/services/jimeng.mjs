import {isSceneSheetPrompt,sceneEnvironmentText,scenePlateRule} from '../public/scene-contents.mjs'
import {highEndCategory} from '../public/creative-category.mjs'
import {creativeRoles,premiumImageDirection,withCreativeRole,stripVideoDirection} from '../public/creative-direction.mjs'

const VISUAL_HOST = 'visual.volcengineapi.com'
const ARK_ROOT = 'https://ark.cn-beijing.volces.com/api/v3'
const IMAGE_MODEL = 'doubao-seedream-5-0-pro-260628'
const VIDEO_MODEL = 'doubao-seedance-2-0-260128'
const RATIOS = new Set(['16:9', '9:16', '1:1', '4:3', '3:4', '21:9'])
const encoder = new TextEncoder()

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}

function nonempty(value, label) {
  if (typeof value !== 'string' || !value.trim()) fail('请填写' + label + '。')
  return value.trim()
}

function isArk(credentials) {
  if (credentials?.apiKey?.trim()) return true
  nonempty(credentials?.accessKey, '即梦云服务 Access Key')
  nonempty(credentials?.secretKey, '即梦云服务 Secret Key')
  return false
}

function reqKey(kind, sp) {
  if (kind === 'image') return sp ? 't2i_v40_jimeng' : 'jimeng_t2i_v40'
  return sp ? 'ti2v_v30_pro_jimeng' : 'jimeng_ti2v_v30_pro'
}

function hex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
}

async function digest(value) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)))
}

async function hmac(bytes, value) {
  const key = await crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return crypto.subtle.sign('HMAC', key, encoder.encode(value))
}

async function signedHeaders(credentials, query, body) {
  const dateTime = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')
  const date = dateTime.slice(0, 8)
  const bodyHash = await digest(body)
  const headers = {
    'content-type': 'application/json',
    host: VISUAL_HOST,
    'x-content-sha256': bodyHash,
    'x-date': dateTime
  }
  if (credentials.sessionToken) headers['x-security-token'] = credentials.sessionToken.trim()
  const names = Object.keys(headers).sort()
  const signedNames = names.join(';')
  const canonicalHeaders = names.map(name => name + ':' + headers[name] + '\n').join('')
  const canonicalRequest = ['POST', '/', query, canonicalHeaders, signedNames, bodyHash].join('\n')
  const scope = date + '/cn-north-1/cv/request'
  const signable = ['HMAC-SHA256', dateTime, scope, await digest(canonicalRequest)].join('\n')
  let signingKey = encoder.encode(credentials.secretKey.trim())
  for (const part of [date, 'cn-north-1', 'cv', 'request']) signingKey = await hmac(signingKey, part)
  const signature = hex(await hmac(signingKey, signable))
  headers.authorization = 'HMAC-SHA256 Credential=' + credentials.accessKey.trim() + '/' + scope +
    ', SignedHeaders=' + signedNames + ', Signature=' + signature
  return headers
}

async function readReply(url, init, credentials) {
  let response
  try {
    response = await fetch(url, { ...init, redirect: 'manual' })
  } catch {
    fail('未收到生成服务响应。若已提交生成，请先查看提供方的任务记录，再决定是否重试。', 502)
  }
  if (response.status >= 300 && response.status < 400) {
    fail('生成服务返回了意外的重定向，已停止本次请求。', 502)
  }
  let payload
  try {
    payload = await response.json()
  } catch {
    fail('生成服务返回了无法读取的响应（HTTP ' + response.status + '）。', 502)
  }
  const error = payload?.ResponseMetadata?.Error || payload?.error
  if (!response.ok || error || (payload?.code != null && Number(payload.code) !== 10000)) {
    const code = String(error?.Code || error?.code || payload?.code || response.status)
    const requestId = payload?.request_id || payload?.ResponseMetadata?.RequestId || response.headers.get('x-request-id')
    const details = String(error?.Message || error?.message || payload?.message || '请求失败')
    // Some signature errors include a canonical request. Do not relay headers or credentials.
    let message = details.split(/[\r\n]/, 1)[0]
    for (const value of [credentials.apiKey, credentials.accessKey, credentials.secretKey, credentials.sessionToken]) {
      if (typeof value === 'string' && value.trim()) message = message.replaceAll(value.trim(), '***')
    }
    if (response.status === 401 || response.status === 403 || /AccessDenied|Signature|Authentication/i.test(code)) {
      message = '请核对访问密钥、账户余额以及该账号已开通的模型权限。'
    }
    if (response.status === 429 || Number(code) === 50429) message = '当前账户已达到并发或调用频率限制，请稍后再试。'
    fail('生成服务返回 ' + code + '。' + message.slice(0, 360) + (requestId ? '（请求 ' + requestId + '）' : ''),
      response.ok ? 422 : response.status)
  }
  if (!payload || typeof payload !== 'object') fail('生成服务返回了空响应。', 502)
  return payload
}

async function visual(credentials, action, params) {
  const query = 'Action=' + action + '&Version=2022-08-31'
  const body = JSON.stringify(params)
  const headers = await signedHeaders(credentials, query, body)
  const result = await readReply('https://' + VISUAL_HOST + '/?' + query, { method: 'POST', headers, body }, credentials)
  return result.data
}

function ark(credentials, path, params) {
  const headers = { authorization: 'Bearer ' + credentials.apiKey.trim(), 'content-type': 'application/json' }
  const init = params ? { headers, method: 'POST', body: JSON.stringify(params) } : { headers, method: 'GET' }
  return readReply(ARK_ROOT + path, init, credentials)
}

function queued(id) {
  if (typeof id !== 'string' || !id) fail('生成服务未返回任务编号。请在提供方核对任务记录。', 502)
  return { taskId: id, status: 'queued' }
}

function validId(taskId) {
  if (typeof taskId !== 'string' || !/^[\w-]{1,160}$/.test(taskId)) fail('任务编号无效。')
  return taskId
}

function imageData(base64, format = 'jpeg') {
  if (typeof base64 !== 'string' || !base64) return null
  const mime = base64.startsWith('iVBORw0KGgo') || format === 'png' ? 'png' : 'jpeg'
  return 'data:image/' + mime + ';base64,' + base64
}

function publicUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return null
  try {
    const url = new URL(value)
    return url.hostname && !url.username && !url.password ? value : null
  } catch {
    return null
  }
}

async function visualResult(credentials, taskId, kind) {
  const params = { task_id: validId(taskId), req_key: reqKey(kind, credentials.sp) }
  // Request bytes so saved asset sheets remain usable across sessions.
  if (kind === 'image') params.req_json = JSON.stringify({ return_url: false })
  const data = await visual(credentials, 'CVSync2AsyncGetResult', params)
  switch (data?.status) {
    case 'in_queue': return { taskId, status: 'queued' }
    case 'generating': return { taskId, status: 'running' }
    case 'done': {
      const url = kind === 'image' ? imageData(data.binary_data_base64?.[0]) || publicUrl(data.image_urls?.[0]) : publicUrl(data.video_url)
      if (!url) fail('即梦任务已结束，未返回可用的生成文件。', 502)
      return { taskId, status: 'done', url }
    }
    case 'not_found':
    case 'expired': fail('即梦任务已过期或不存在，请核对使用的账户和服务版本。', 410)
    default: fail('即梦返回了未知的任务状态，请稍后再查询。', 502)
  }
}

function referencesOf(references, limit, arkMode) {
  if (!Array.isArray(references)) fail('参考图列表格式无效。')
  if (references.length > limit) fail('此模型最多支持 ' + limit + ' 张参考图。')
  return references.map(source => {
    if (publicUrl(source)) return source
    if (typeof source === 'string') {
      const data = /^data:image\/(jpeg|png|webp|gif|bmp|tiff|heic|heif);base64,/i.exec(source)
      if (data && source.length > data[0].length) {
        if (!arkMode && !['jpeg', 'png'].includes(data[1].toLowerCase())) fail('即梦首帧支持 JPEG 或 PNG 图片。')
        const bytes = Math.ceil((source.length - data[0].length) * 3 / 4)
        if (bytes > (arkMode ? 30 * 1024 ** 2 : 4.7 * 1024 ** 2)) fail('参考图大小超过了模型限制，请缩小后再用。')
        return source
      }
      if (arkMode && /^asset:\/\/[\w-]+$/.test(source)) return source
    }
    fail('参考图需使用图片文件或可访问的图片链接。')
  })
}

/** New sheets use 5.0 Pro. Legacy Visual receipts can still be read by getImage. */
export async function submitImage(credentials, { prompt,modelVersion,assetType,creativeCategory }) {
  let text = nonempty(prompt, '资产提示词')
  const role=creativeCategory===highEndCategory?premiumImageDirection:creativeRoles.art
  if(text.startsWith(role))text=text.slice(role.length).trimStart()
  if(assetType==='scene'||(!assetType&&isSceneSheetPrompt(text))){
    text=sceneEnvironmentText(text)
    if(!text.includes(scenePlateRule))text=[text,scenePlateRule].filter(Boolean).join('\n')
  }
  if(modelVersion!==undefined&&modelVersion!=='5.0Pro')fail('资产图片统一使用 5.0 Pro。')
  if (!isArk(credentials))fail('生成 5.0 Pro 图片请在 API 配置中选择即梦账号或火山方舟。',422)
  const result = await ark(credentials, '/images/generations', {
    model: IMAGE_MODEL, prompt: withCreativeRole(text,role), size: '2560x1440',
    response_format: 'b64_json', output_format: 'jpeg', watermark: false
  })
  const item = result.data?.[0]
  const url = imageData(item?.b64_json, item?.output_format) || publicUrl(item?.url)
  if (!url) fail('图片生成失败，' + (item?.error?.code || '服务未返回图片') + '。', 502)
  return { status: 'done', url }
}

export async function getImage(credentials, taskId) {
  if (isArk(credentials)) fail('方舟图片随生成请求直接返回。此任务请使用原即梦云服务账户查询。')
  return visualResult(credentials, taskId, 'image')
}

/** Seedance uses references as visual assets; Visual 3.0 Pro treats a single image as the first frame. */
export async function submitVideo(credentials, { prompt, duration, ratio = '16:9', references = [] }) {
  const text = nonempty(stripVideoDirection(nonempty(prompt, '分镜提示词')), '分镜提示词')
  const useArk = isArk(credentials)
  if (!RATIOS.has(ratio)) fail('请选择模型支持的视频宽高比。')
  const frames = referencesOf(references, useArk ? 9 : 1, useArk)
  const seconds = Number(duration)
  if (useArk) {
    if (!Number.isInteger(seconds) || seconds < 4 || seconds > 15) fail('Seedance 2.0 的单镜头时长应为 4–15 秒的整数。')
    const content = [{ type: 'text', text }, ...frames.map(url => ({
      type: 'image_url', role: 'reference_image', image_url: { url }
    }))]
    const result = await ark(credentials, '/contents/generations/tasks', {
      model: VIDEO_MODEL, content, resolution: '1080p', duration: seconds, ratio, generate_audio: true
    })
    return queued(result.id)
  }
  if (seconds !== 5 && seconds !== 10) fail('即梦视频 3.0 Pro 的单镜头时长支持 5 秒或 10 秒。')
  const params = { req_key: reqKey('video', credentials.sp), prompt: text, frames: 24 * seconds + 1 }
  const first = frames[0]
  if (first?.startsWith('data:')) params.binary_data_base64 = [first.slice(first.indexOf(',') + 1)]
  else if (first) params.image_urls = [first]
  else params.aspect_ratio = ratio
  const result = await visual(credentials, 'CVSync2AsyncSubmitTask', params)
  return queued(result?.task_id)
}

export async function getVideo(credentials, taskId) {
  validId(taskId)
  if (!isArk(credentials)) return visualResult(credentials, taskId, 'video')
  const result = await ark(credentials, '/contents/generations/tasks/' + encodeURIComponent(taskId))
  switch (result.status) {
    case 'queued': return { taskId, status: 'queued' }
    case 'running': return { taskId, status: 'running' }
    case 'succeeded': {
      const url = publicUrl(result.content?.video_url)
      if (!url) fail('方舟任务已完成，未返回视频链接。', 502)
      return { taskId, status: 'done', url }
    }
    case 'cancelled': fail('此分镜的视频生成已取消。', 409)
    case 'expired': fail('此分镜的视频任务已过期。', 410)
    case 'failed': fail('方舟返回视频生成失败，请检查分镜和参考图。', 422)
    default: fail('方舟返回了未知的任务状态，请稍后再查询。', 502)
  }
}
