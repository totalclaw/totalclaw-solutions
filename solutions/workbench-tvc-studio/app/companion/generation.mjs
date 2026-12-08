import { mkdtemp, open, readdir, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import {stripVideoDirection} from '../public/creative-direction.mjs'

const RATIOS = new Set(['16:9', '9:16', '1:1', '3:4', '4:3', '21:9'])
const MAX_IMAGE_BYTES = 30 * 1024 * 1024
const MAX_BATCH_BYTES = 64 * 1024 * 1024
const TEMP_PREFIX = 'frame-studio-dreamina-'

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}

function checkKind(kind) {
  if (kind !== 'image' && kind !== 'video') fail('请选择图片或视频任务。')
}

function validTaskId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9][\w-]{0,159}$/.test(id)
}

function parseOutput(stdout) {
  let task
  try {
    task = JSON.parse(stdout.trim())
  } catch {
    fail('即梦 CLI 的响应无法解析。请在即梦任务记录中核对已有任务，再决定是否重新提交。', 502)
  }
  if (!task || typeof task !== 'object') fail('即梦 CLI 返回的任务信息为空。', 502)
  if (task.gen_status === 'fail') {
    const reason = [task.fail_reason, task.guidance].filter(value => typeof value === 'string' && value.trim()).join(' ')
    fail(reason ? '即梦生成失败。' + reason.slice(0, 760) : '即梦生成失败，请打开即梦查看任务详情。', 422)
  }
  if (!validTaskId(task.submit_id) || !['querying', 'success'].includes(task.gen_status)) {
    fail('即梦 CLI 未返回可识别的任务记录，请在即梦中核对任务状态。', 502)
  }
  return task
}

export async function tempArea() {
  const root = await realpath(tmpdir())
  const dir = await mkdtemp(join(root, TEMP_PREFIX))
  return {
    dir,
    async cleanup() {
      // Only remove the directory created by mkdtemp for this request.
      const absolute = resolve(dir)
      if (dirname(absolute) !== root || !basename(absolute).startsWith(TEMP_PREFIX)) {
        fail('临时文件目录异常。', 500)
      }
      await rm(absolute, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 })
    }
  }
}

function imageMime(bytes) {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png'
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg'
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  return null
}

export function referenceFile(data) {
  if (typeof data !== 'string') fail('请选择已保存的图片资产。')
  const header = /^data:image\/(png|jpeg|webp);base64,/i.exec(data)
  if (!header) fail('参考图需使用本项目中保存的 PNG、JPEG 或 WebP 图片，请先上传或重新保存图片。')
  const encoded = data.slice(header[0].length)
  if (!encoded || encoded.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4) fail('参考图片超过 30 MB 或文件为空。')
  if (!/^[a-zA-Z0-9+/]+={0,2}$/.test(encoded) || encoded.length % 4 === 1) fail('参考图片的编码无效。')
  const bytes = Buffer.from(encoded, 'base64')
  const format = header[1].toLowerCase()
  if (bytes.length > MAX_IMAGE_BYTES || imageMime(bytes) !== 'image/' + format) fail('参考图片损坏或格式与内容不符。')
  return { bytes, extension: format === 'jpeg' ? 'jpg' : format }
}

export async function submit(kind, input, run) {
  checkKind(kind)
  const prompt = kind==='video'&&typeof input?.prompt==='string'?stripVideoDirection(input.prompt):input?.prompt
  if (typeof prompt !== 'string' || !prompt.trim()) fail('请填写生成提示词。')
  const promptArg = '--prompt=' + prompt.trim()
  let args
  let area
  let refs = []
  try {
    if (kind === 'image') {
      const wardrobe = input.mode === 'wardrobe'
      if (wardrobe) {
        refs = input.references
        if (!Array.isArray(refs) || refs.length < 1 || refs.length > 2) fail('换装需要一张单品照片，可另附一张角色图。')
      }
      args = [wardrobe ? 'image2image' : 'text2image', promptArg, '--resolution_type=2k', '--width=2560', '--height=1440', '--generate_num=1']
      if (input.modelVersion !== undefined && input.modelVersion !== '5.0Pro') fail('此图片模型不可用。')
      args.push('--model_version=5.0Pro')
    } else {
      const seconds = Number(input.duration)
      if (!Number.isInteger(seconds) || seconds < 4 || seconds > 15) fail('即梦单个分镜支持 4–15 秒的整数时长。')
      const ratio = input.ratio || '16:9'
      if (!RATIOS.has(ratio)) fail('即梦不支持此视频宽高比。')
      refs = input.references ?? []
      if (!Array.isArray(refs) || refs.length > 9) fail('每个分镜最多可引用 9 张资产图。')
      args = [refs.length ? 'multimodal2video' : 'text2video', promptArg,
        '--model_version=seedance2.0fast', '--video_resolution=720p', '--duration=' + seconds, '--ratio=' + ratio]
    }
    if (refs.length) {
      area = await tempArea()
      let total = 0
      for (const [index, source] of refs.entries()) {
        const { bytes, extension } = referenceFile(source)
        total += bytes.length
        if (total > MAX_BATCH_BYTES) fail('参考图的总大小超过 64 MB。')
        const path = join(area.dir, 'reference-' + (index + 1) + '.' + extension)
        await writeFile(path, bytes, { mode: 0o600, flag: 'wx' })
        args.push((kind === 'image' ? '--images=' : '--image=') + path)
      }
    }
    args.push('--poll=0')
    const task = parseOutput(await run(args))
    return { taskId: task.submit_id, status: 'queued' }
  } finally {
    if (area) await area.cleanup()
  }
}

function mediaItems(task, kind) {
  let result = task.result_json
  if (typeof result === 'string') {
    try { result = JSON.parse(result) } catch { return [] }
  }
  const items = result?.[kind === 'image' ? 'images' : 'videos']
  return Array.isArray(items) ? items : []
}

function previewUrl(items, kind) {
  for (const item of items) {
    const value = item?.[kind + '_url']
    if (typeof value !== 'string') continue
    try {
      const url = new URL(value)
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href
    } catch { /* CLI can omit previews even when the original is downloadable. */ }
  }
}

async function queryCli(kind, taskId, run, dir) {
  checkKind(kind)
  if (!validTaskId(taskId)) fail('即梦任务编号无效。')
  const args = ['query_result', '--submit_id=' + taskId]
  if (dir) args.push('--download_dir=' + dir)
  const task = parseOutput(await run(args))
  if (task.submit_id !== taskId) fail('即梦返回的任务编号与请求不一致。', 502)
  if (task.gen_status === 'querying' && task.queue_info?.queue_status?.toLowerCase() === 'finish') {
    // The queue and the generation result are separate provider records.
    let history
    try { history = JSON.parse(await run(['list_task', '--submit_id=' + taskId, '--limit=1'])) } catch { return task }
    const record = Array.isArray(history) && history.find(item => item?.submit_id === taskId)
    if (record?.gen_status === 'success' || record?.gen_status === 'fail') return parseOutput(JSON.stringify(record))
    if (Number.isFinite(record?.commerce_info?.credit_count)) task.reportedCredits = record.commerce_info.credit_count
  }
  return task
}

export async function query(kind, taskId, run) {
  const task = await queryCli(kind, taskId, run)
  if (task.gen_status === 'success') {
    const url = previewUrl(mediaItems(task, kind), kind)
    return url ? { taskId, status: 'done', url } : { taskId, status: 'done' }
  }
  if (task.queue_info?.queue_status?.toLowerCase() === 'finish') {
    return { taskId, status:'awaiting_result', reportedCredits:task.reportedCredits }
  }
  const queue=task.queue_info
  const status = /queu|waiting/i.test(queue?.queue_status||'') || Number(queue?.queue_idx)>0 ? 'queued' :
    /running|process|generat/i.test(queue?.queue_status||'') ? 'running' : 'submitted'
  const result={taskId,status}
  if(kind==='video'){
    if(status==='queued'&&Number.isSafeInteger(queue?.queue_idx)&&queue.queue_idx>=0)result.queuePosition=queue.queue_idx
    if(Number.isFinite(task.estimated_remaining_seconds)&&task.estimated_remaining_seconds>0)result.etaSeconds=task.estimated_remaining_seconds
  }
  return result
}

function inside(dir, path) {
  const local = relative(dir, path)
  return Boolean(local) && local !== '..' && !local.startsWith('..' + sep) && !isAbsolute(local)
}

export async function inspectMedia(dir, candidate, kind) {
  if (typeof candidate !== 'string' || !candidate) return null
  const target = resolve(dir, candidate)
  if (!inside(dir, target)) return null
  let path
  try { path = await realpath(target) } catch { return null }
  if (!inside(dir, path)) return null
  const file = await stat(path)
  if (!file.isFile() || !file.size) return null
  const head = Buffer.alloc(16)
  const handle = await open(path, 'r')
  try { await handle.read(head, 0, head.length, 0) } finally { await handle.close() }
  let contentType
  if(kind==='audio'){
    if(head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WAVE')contentType='audio/wav'
    else if(head.toString('ascii',0,3)==='ID3'||(head[0]===255&&(head[1]&224)===224))contentType='audio/mpeg'
    else if(head.toString('ascii',0,4)==='OggS')contentType='audio/ogg'
    else if(head.toString('ascii',4,8)==='ftyp'&&/^(M4A |M4B )$/.test(head.toString('ascii',8,12)))contentType='audio/mp4'
  }else contentType=kind==='image'?imageMime(head):head.toString('ascii',4,8)==='ftyp'?'video/mp4':null
  return contentType ? { path, contentType } : null
}

/** The caller must await cleanup() after finishing or aborting the response stream. */
export async function download(kind, taskId, run) {
  const area = await tempArea()
  try {
    const task = await queryCli(kind, taskId, run, area.dir)
    if (task.gen_status !== 'success') fail('该即梦任务仍在处理中。', 409)
    const reportedPaths = mediaItems(task, kind).map(item => item?.path)
    const entries = await readdir(area.dir, { withFileTypes: true })
    const candidates = [...reportedPaths, ...entries.filter(entry => entry.isFile()).map(entry => entry.name)]
    for (const candidate of candidates) {
      const file = await inspectMedia(area.dir, candidate, kind)
      if (file) return { ...file, cleanup: area.cleanup }
    }
    fail('即梦任务已完成，但 CLI 尚未成功保存原件。请重试下载此任务。', 502)
  } catch (error) {
    await area.cleanup()
    throw error
  }
}
