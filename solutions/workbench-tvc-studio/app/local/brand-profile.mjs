// 品牌资料 + AI 润色提示词（POST JSON）：
//   /api/brand/get        → {profile, host, logo}：品牌资料（没存过就用宿主当前品牌的名称做默认）
//   /api/brand/host       页面从宿主拿到的品牌名称（中英文各种叫法）记下来，名称留空时用它
//   /api/brand/save       保存用户填写的品牌资料
//   /api/brand/from-site  用户给官网地址：读网页正文，让主模型整理成介绍 / 卖点 / 受众 / 调性（只整理网页上有的）
//   /api/brand/polish     AI 润色提示词：按生成类型（视频 / 图片 / 配音 / 配乐）改写；提到自家品牌时带上品牌资料
// 宿主品牌来源：主进程 ctx.brand（FRAME_BRAND：名称、logo 路径）+ 宿主渲染层 brandIdentity.names（页面转发）。
import {readFile, writeFile, mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {chat} from './ai-edit.mjs'
import {brandBrief, hasBrandFacts, hostNames, mentionsBrand, normalizeProfile, pageText} from '../public/brand-core.mjs'

const fail = (message, status = 400) => Object.assign(new Error(message), {status})

function envHost() {
  try { const b = JSON.parse(process.env.FRAME_BRAND || 'null'); return b && b.name ? {id: String(b.id || ''), name: String(b.name), logoPath: String(b.logoPath || '')} : {} } catch { return {} }
}

async function readStore(file) {
  try { return JSON.parse(await readFile(file, 'utf8')) || {} } catch { return {} }
}

async function logoData(path) {
  if (!path) return ''
  try { const b = await readFile(path); return b.length < 600000 ? 'data:image/png;base64,' + b.toString('base64') : '' } catch { return '' }
}

const KIND_RULES = {
  video: '视频生成提示词：一段连贯的中文描述，写清主体、动作、场景、镜头运动（推拉摇移跟、景别）、光线、色调与风格；时长 {duration} 秒内能拍完，不超过 3 个镜头变化；不要写画面里出现大段文字。',
  image: '图片生成提示词：写清主体、构图、景别、光线、材质、色调、风格和画面用途；需要画面里出现文字时，把要出现的字用引号写明且尽量短。',
  speech: '配音文案：保持原意和语言，改成适合朗读的口语短句，标点断句清楚，不加舞台提示和括号说明。',
  music: '配乐描述：写清风格、情绪、节奏（BPM 大概范围）、主奏乐器、结构起伏和适用场景；纯音乐，不写歌词。',
}

/** 润色：返回 {prompt, notes, usedBrand} */
export async function polishPrompt(body, profile, host, signal) {
  const text = String(body.text || '').trim().slice(0, 5000)
  if (!text) throw fail('请先写提示词。')
  const kind = KIND_RULES[body.kind] ? body.kind : 'video'
  const useBrand = profile.useInPrompts !== false && body.useBrand !== false && mentionsBrand(text, profile, host)
  const facts = useBrand ? brandBrief(profile) : ''
  const rule = KIND_RULES[kind].replace('{duration}', String(Number(body.duration) || 5))
  const system = [
    '你是广告视频的提示词编辑。把用户写的需求改写成可以直接交给生成模型的提示词。',
    rule,
    body.ratio ? `画面比例 ${body.ratio}，构图按这个比例安排。` : '',
    useBrand
      ? (hasBrandFacts(profile)
        ? '用户提到的品牌就是下面「品牌资料」里的品牌。品牌相关的说法只能用资料里有的内容，不要编造数据、奖项、客户名或功能；品牌名照写，不要翻译或改写。'
        : '用户提到的品牌只有名称、没有介绍资料：品牌名照写，不要编造它的功能、数据或卖点，可以写成通用的科技 / 企业形象表达。')
      : '不要编造具体的品牌数据、奖项或客户名。',
    '保持用户原来的语言（中文写中文）。只输出 JSON：{"prompt":"改写后的提示词","notes":"一句话说明改了什么（不超过 40 字）"}。',
  ].filter(Boolean).join('\n')
  const user = (facts ? '【品牌资料】\n' + facts + '\n\n' : '') + '【用户原文】\n' + text
  const out = await chat([{role: 'system', content: system}, {role: 'user', content: user}], {signal, maxTokens: 2000, timeoutMs: 60000})
  const prompt = String(out?.prompt || '').trim().slice(0, 5000)
  if (!prompt) throw fail('模型没有给出润色结果，请重试。', 502)
  return {prompt, notes: String(out?.notes || '').trim().slice(0, 80), usedBrand: useBrand, brandName: useBrand ? profile.name : ''}
}

/** 读官网：只接受 http(s)，15 秒、1.5MB 以内的网页 */
export async function fetchSite(raw, signal) {
  let u
  try { u = new URL(String(raw || '').trim()) } catch { throw fail('请填写完整的官网地址，比如 https://www.example.com') }
  if (!/^https?:$/.test(u.protocol)) throw fail('只支持 http / https 网址。')
  let r
  try { r = await fetch(u, {redirect: 'follow', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000), headers: {'User-Agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome Safari', Accept: 'text/html,*/*;q=0.5'}}) } catch { throw fail('打不开这个网址，请检查后重试。', 502) }
  if (!r.ok) throw fail(`网站返回 ${r.status}，读不到内容。`, 502)
  if (!/html|text/i.test(r.headers.get('content-type') || 'text/html')) throw fail('这个地址不是网页。')
  const reader = r.body.getReader(); const chunks = []; let size = 0
  for (;;) { const {done, value} = await reader.read(); if (done) break; size += value.length; if (size > 1.5e6) { reader.cancel().catch(() => {}); break } chunks.push(value) }
  const text = pageText(Buffer.concat(chunks).toString('utf8'))
  if (text.length < 40) throw fail('网页上几乎没有文字（可能需要登录或是纯图片页面）。', 422)
  return text
}

export async function profileFromSite(url, name, signal) {
  const text = await fetchSite(url, signal)
  const system = '你在帮企业整理品牌资料。只根据给出的官网正文整理，正文里没有的项留空字符串或空数组，不要编造。只输出 JSON：{"company":"公司全称","slogan":"口号","intro":"品牌 / 产品介绍，120 字以内","points":["卖点，每条 20 字以内，最多 6 条"],"audience":"目标客户","tone":"品牌调性，几个词"}'
  const out = await chat([{role: 'system', content: system}, {role: 'user', content: `品牌：${name || '（未知）'}\n官网：${url}\n\n【官网正文】\n${text}`}], {signal, maxTokens: 1500, timeoutMs: 60000})
  if (!out || typeof out !== 'object') throw fail('模型没有整理出内容，请重试。', 502)
  return {company: out.company, slogan: out.slogan, intro: out.intro, points: out.points, audience: out.audience, tone: out.tone}
}

export async function handleBrand(req, res, url, {work}) {
  const file = join(work, '品牌资料.json')
  let body = {}
  try { body = JSON.parse(await new Response(Readable.toWeb(req)).text() || '{}') } catch {}
  const ctrl = new AbortController()
  res.once('close', () => { if (!res.writableFinished) ctrl.abort() })
  const send = (code, data) => { if (res.headersSent) return; res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}); res.end(JSON.stringify(data)) }
  try {
    const path = url.pathname.slice('/api/brand/'.length)
    const store = await readStore(file)
    const env = envHost()
    const host = {...env, ...(store.host || {}), name: env.name || store.host?.name || ''}
    const save = async next => { await mkdir(work, {recursive: true}); await writeFile(file, JSON.stringify(next, null, 2)) }
    if (path === 'get') return send(200, {profile: normalizeProfile(store.profile || {}, host), saved: !!store.profile, host: {id: host.id || '', names: hostNames(host)}, logo: await logoData(env.logoPath)})
    if (path === 'host') {
      const n = body.names && typeof body.names === 'object' ? body.names : {}
      const names = Object.fromEntries(['zhName', 'zhShort', 'enName', 'enShort', 'shortName', 'productName'].map(k => [k, String(n[k] || '').slice(0, 60)]).filter(([, v]) => v))
      if (JSON.stringify(names) !== JSON.stringify(store.host?.names || {})) await save({...store, host: {id: String(body.id || '').slice(0, 40), names}})
      return send(200, {ok: true})
    }
    if (path === 'save') {
      const profile = normalizeProfile(body.profile || {}, host)
      await save({...store, profile})
      return send(200, {profile})
    }
    if (path === 'from-site') {
      const draft = await profileFromSite(body.url, normalizeProfile(store.profile || {}, host).name, ctrl.signal)
      return send(200, {draft: normalizeProfile({...draft, site: body.url}, host)})
    }
    if (path === 'polish') return send(200, await polishPrompt(body, normalizeProfile(store.profile || {}, host), host, ctrl.signal))
    throw fail('未知接口。', 404)
  } catch (e) {
    if (ctrl.signal.aborted) return
    send(e.status || 500, {error: e.status ? e.message : '品牌资料处理失败，请重试。'})
  }
}

