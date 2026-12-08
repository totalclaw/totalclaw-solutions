// 营销成片：填产品名称和卖点 → 主模型写几条不同角度的口播文案 → 每句话配一段素材画面 → 页面合成（字幕 + 配音 + 背景音乐）。
//   POST /api/marketing/scripts  写文案：{product, points, audience, offer, duration, count, brand?, angles?, avoid?} → {scripts:[{title, angle, text, sentences}], dropped}
//   POST /api/marketing/plan     配画面：{script:{sentences}, materials:[{id, name, still?, segments:[{n,start,end,text}]}], seconds?, duration?, seed?} → {shots:[{sentence, id, n, start, seconds}], dropped, note}
// 模型只负责写和挑；字数、事实、编号、时长都在这里校验：编出来的数字 / 奖项整句丢掉，不存在的片段编号丢掉，没挑到的句子按顺序补没用过的片段。
import {Readable} from 'node:stream'
import {chat, extractJson} from './ai-edit.mjs'
import {CHARS_PER_SECOND, estimateSeconds, speakUnits, splitSentences} from '../public/marketing-script.mjs'

const fail = (message, status = 400) => Object.assign(new Error(message), {status})
const r2 = x => Math.round(x * 100) / 100
const MAX_SCRIPTS = 5
/** 图片素材一个镜头最长停几秒 */
const STILL_MAX = 5
const MIN_SHOT = 0.5

/** 文案角度：每条一个，各不相同 */
export const ANGLES = [
  {id: '痛点', hint: '开头点出目标人群的一个具体烦恼，再讲产品怎么解决'},
  {id: '场景', hint: '描绘一个具体的使用场景，让人看到自己在用'},
  {id: '对比', hint: '用「以前 / 现在」或常见做法做对比，不点名其他品牌'},
  {id: '优惠', hint: '围绕优惠活动，给出马上行动的理由'},
  {id: '口碑', hint: '用用户口吻讲使用感受，不编人名、评价数量和评分'},
  {id: '直给', hint: '开门见山，一句一个卖点讲清楚'},
]
/** 夸大说法：用户给的资料里没有就不许出现 */
const CLAIMS = /(第一|冠军|销量领先|遥遥领先|行业领先|全网最|全国最|史上最|获奖|大奖|金奖|权威认证|国家级|No\.?\s*1|TOP\s*\d+)/gi

/** 按条数挑角度：没有优惠活动时不写「优惠」角度 */
export function pickAngles(count, {offer = '', angles} = {}) {
  const pool = ANGLES.filter(a => offer || a.id !== '优惠')
  const asked = (Array.isArray(angles) ? angles : []).map(id => pool.find(a => a.id === id)).filter(Boolean)
  const out = [...asked]
  for (const a of pool) if (out.length < count && !out.includes(a)) out.push(a)
  return out.slice(0, count)
}

/** 去掉模型常加的编号、「旁白：」、引号、括号里的画面说明、话题标签和表情 */
export function cleanLine(text) {
  return String(text || '')
    .replace(/[（(【\[][^）)】\]]{0,40}[）)】\]]/g, '')
    .replace(/#[^\s#，。！？]+/g, '')
    .replace(/\p{Extended_Pictographic}|️/gu, '')
    .replace(/^\s*(?:\d+[.、)）]\s*|[-*•]\s*)/, '')
    .replace(/^\s*(?:旁白|口播|文案|正文|配音|画外音)\s*[:：]\s*/, '')
    .replace(/["“”「」『』]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 解析写文案的回复：逐行格式（【文案1】标题：/角度：/正文：）或 JSON {scripts:[{title, angle, text|sentences}]} */
export function parseScripts(text) {
  const t = String(text || '')
  const j = extractJson(t)
  if (j && Array.isArray(j.scripts) && j.scripts.length) {
    return j.scripts.map(s => ({title: String(s?.title || ''), angle: String(s?.angle || ''), text: Array.isArray(s?.sentences) ? s.sentences.map(String).join('') : String(s?.text || '')}))
  }
  const out = []
  let cur = null, inBody = false
  for (const raw of t.split(/\r?\n/)) {
    const line = raw.trim()
    if (/^【?\s*文案\s*\d+\s*】?\s*$/.test(line) || /^【文案\s*\d+】/.test(line)) {
      cur = {title: '', angle: '', text: ''}; out.push(cur); inBody = false
      const rest = line.replace(/^【文案\s*\d+】/, '').trim()
      const m = /^标题\s*[:：]\s*(.+)$/.exec(rest)
      if (m) cur.title = m[1]
      continue
    }
    if (!cur || /^【完】/.test(line)) { inBody = false; continue }
    const m = /^(标题|角度|正文)\s*[:：]\s*(.*)$/.exec(line)
    if (m) {
      inBody = m[1] === '正文'
      if (m[1] === '标题') cur.title = m[2]
      else if (m[1] === '角度') cur.angle = m[2]
      else cur.text += m[2]
      continue
    }
    if (inBody && line) cur.text += (/[。！？!?]$/.test(cur.text) || !cur.text ? '' : '，') + line
  }
  const ok = out.filter(s => s.text.trim())
  return ok.length ? ok : null
}

/**
 * 校验一条文案：清理每句；数字和夸大说法必须在用户资料里出现过，否则整句丢掉；
 * 太长从倒数第二句往前删（保留开头和收尾），太短或不足两句就不要这条。
 * 返回 {title, angle, text, sentences} 或 null，dropped 记被删掉的句子数。
 */
export function checkScript(raw, {facts = '', duration = 30, angle = ''} = {}) {
  const target = duration * CHARS_PER_SECOND
  const factText = String(facts).replace(/\s+/g, '')
  let dropped = 0
  const sentences = splitSentences(String(raw?.text || '').split(/\r?\n/).map(cleanLine).join('\n')).map(cleanLine).filter(s => speakUnits(s) > 0)
  const kept = sentences.filter(s => {
    const nums = s.match(/\d+(?:\.\d+)?/g) || []
    const claims = s.match(CLAIMS) || []
    const ok = nums.every(n => factText.includes(n)) && claims.every(c => factText.toLowerCase().includes(c.replace(/\s+/g, '').toLowerCase()))
    if (!ok) dropped++
    return ok
  })
  // 去掉重复句
  const seen = new Set()
  const list = kept.filter(s => { const k = s.replace(/[^\p{L}\p{N}]/gu, ''); if (seen.has(k)) { dropped++; return false } seen.add(k); return true })
  const units = () => list.reduce((a, s) => a + speakUnits(s), 0)
  while (list.length > 2 && units() > target * 1.2) { list.splice(list.length - 2, 1); dropped++ }
  if (list.length < 2 || units() < target * 0.4) return {script: null, dropped}
  const title = cleanLine(raw?.title).replace(/[。！？!?，,]$/, '').slice(0, 16)
  // 角度以指定的为准，模型写错了也不跟
  const ang = angle || cleanLine(raw?.angle).slice(0, 6)
  return {script: {title: title || (ang ? ang + '版' : '营销文案'), angle: ang, text: list.join(''), sentences: list}, dropped}
}

export async function writeScripts(body, signal) {
  const product = String(body.product || '').trim().slice(0, 60)
  const points = String(body.points || '').trim().slice(0, 800)
  if (!product || !points) throw fail('请先填写产品名称和产品卖点。')
  const audience = String(body.audience || '').trim().slice(0, 200)
  const offer = String(body.offer || '').trim().slice(0, 200)
  const duration = [15, 30, 60].includes(Number(body.duration)) ? Number(body.duration) : 30
  const count = Math.max(1, Math.min(MAX_SCRIPTS, Math.floor(Number(body.count) || 3)))
  const brand = body.brand && typeof body.brand === 'object' ? {name: String(body.brand.name || '').slice(0, 40), slogan: String(body.brand.slogan || '').slice(0, 80), tone: String(body.brand.tone || '').slice(0, 80)} : {}
  const angles = pickAngles(count, {offer, angles: body.angles})
  const avoid = (Array.isArray(body.avoid) ? body.avoid : []).map(x => String(x || '').slice(0, 400)).filter(Boolean).slice(0, 5)
  const chars = Math.round(duration * CHARS_PER_SECOND)
  const facts = [product, points, audience, offer, brand.name, brand.slogan].join('\n')
  const system = `你是短视频带货口播文案写手。按用户给的产品资料，写 ${angles.length} 条可以直接配音的营销口播文案。
要求：
- 每条约 ${chars} 字（不含标点，±15%），用于 ${duration} 秒口播；6–${Math.max(6, Math.round(duration / 2.5))} 句，每句不超过 25 字，口语化，一句一个意思。
- 第一句 3 秒内抓住注意力；最后一句是行动号召。
- 每条用指定的角度，各条开头和说法都不一样。
- 只用用户给的事实。不要编数字、价格、销量、排名、奖项、认证、用户评价数量；资料里没有的优惠不要写。
- 只写要读出来的话，不写画面说明、括号、表情、话题标签。
严格按下面的格式输出，不要写推理过程：
【文案1】
标题：不超过 12 个字
角度：（指定的角度）
正文：整条口播文案，一段写完
【文案2】
……
【完】`
  const user = [
    `产品名称：${product}`,
    `产品卖点：${points}`,
    ...(audience ? [`适用人群：${audience}`] : []),
    offer ? `优惠活动：${offer}` : '优惠活动：无（不要写优惠）',
    ...(brand.name ? [`品牌：${brand.name}${brand.slogan ? '，口号：' + brand.slogan : ''}`] : []),
    ...(brand.tone ? [`语气：${brand.tone}`] : []),
    '',
    '各条的角度：',
    ...angles.map((a, i) => `文案${i + 1}：${a.id}——${a.hint}`),
    ...(avoid.length ? ['', '不要和下面这些已有文案雷同：', ...avoid.map(x => '- ' + x)] : []),
  ].join('\n')
  const out = await chat([{role: 'system', content: system}, {role: 'user', content: user}], {signal, apiKey: body.apiKey, maxTokens: 4000, timeoutMs: 120000, attempts: 2, parse: parseScripts})
  let dropped = 0
  const scripts = []
  for (const [i, raw] of out.entries()) {
    if (scripts.length >= count) break
    const r = checkScript(raw, {facts, duration, angle: angles[i]?.id || ''})
    dropped += r.dropped
    if (r.script) scripts.push(r.script)
  }
  if (!scripts.length) throw fail('模型写的文案都没通过检查（太短，或带了资料里没有的数字 / 奖项），请补充卖点后重试。', 502)
  return {scripts, dropped}
}

/** 解析配画面的回复：逐行「句3｜M1#4 M2#1」；也认 JSON {shots:[{sentence, segments}]}。返回 [{sentence(从 0 起), ids}] */
export function parsePicks(text) {
  const t = String(text || '')
  const j = extractJson(t)
  if (j && Array.isArray(j.shots)) return j.shots.map(s => ({sentence: Number(s?.sentence) - 1, ids: (Array.isArray(s?.segments) ? s.segments : [s?.segment]).map(x => String(x || '').trim()).filter(Boolean)}))
  const at = t.lastIndexOf('【镜头】')
  const out = []
  for (const raw of (at >= 0 ? t.slice(at) : t).split(/\r?\n/)) {
    const m = /^[\s>*\-]*句\s*(\d+)\s*[|｜:：]\s*(.+)$/.exec(raw)
    if (!m) continue
    const ids = m[2].match(/M\d+#\d+/g) || []
    if (ids.length) out.push({sentence: Number(m[1]) - 1, ids})
  }
  return out.length ? out : null
}

/** 素材 → 片段表：编号 M素材#片段号。图片算一个可长可短的静止片段 */
export function segmentIndex(materials) {
  const index = new Map()
  const lines = []
  materials.forEach((m, mi) => {
    const tag = 'M' + (mi + 1)
    const segs = (Array.isArray(m.segments) ? m.segments : []).slice(0, 300)
    lines.push(m.still ? `## ${tag} 图片「${String(m.name || '').slice(0, 40)}」（静止画面，可停 1–${STILL_MAX} 秒）` : `## ${tag} 视频「${String(m.name || '').slice(0, 40)}」`)
    for (const s of segs) {
      const n = Math.floor(Number(s?.n))
      const start = m.still ? 0 : Number(s?.start), end = m.still ? STILL_MAX : Number(s?.end)
      if (!(n >= 1) || !Number.isFinite(start) || !(end - start >= 0.3)) continue
      const key = `${tag}#${n}`
      if (index.has(key)) continue
      index.set(key, {key, id: String(m.id), n, start: r2(start), len: r2(end - start), still: !!m.still, mi})
      if (!m.still) lines.push(`${key} [${r2(end - start)}s] ${String(s.text || '').replace(/\s+/g, ' ').slice(0, 40) || '（无语音）'}`)
      else lines.push(`${key}`)
    }
  })
  return {index, text: lines.join('\n')}
}

/**
 * 每句话配镜头（纯函数）：先用模型挑的（编号要存在；够用时不重复用同一片段），不够长就接同一素材的下一段，
 * 再不够按轮换顺序补没用过的片段，全用过了就挑用得最少的。每句的镜头时长加起来正好等于这句的秒数。
 * @param {Map} index segmentIndex 的结果
 * @param {number[]} seconds 每句的秒数
 * @param {{sentence:number, ids:string[]}[]} picks 模型挑的
 */
export function buildShots(index, seconds, picks = [], {seed = 0} = {}) {
  const segs = [...index.values()]
  if (!segs.length) throw fail('素材里没有可用的画面，请先添加视频或图片。')
  const used = new Map(segs.map(s => [s.key, 0]))
  // 轮换顺序：各素材交替（M1#1, M2#1, M1#2, M2#2 …），兜底补片时画面不一直停在一个素材上
  const groups = new Map()
  for (const s of segs) { if (!groups.has(s.mi)) groups.set(s.mi, []); groups.get(s.mi).push(s) }
  const order = []
  for (let k = 0; order.length < segs.length; k++) for (const g of groups.values()) if (g[k]) order.push(g[k])
  let cursor = order.length ? Math.abs(Math.floor(Number(seed) || 0) * 3) % order.length : 0
  const unused = () => order.some(s => !used.get(s.key))
  const nextFree = () => {
    for (let k = 0; k < order.length; k++) { const s = order[(cursor + k) % order.length]; if (!used.get(s.key)) { cursor = (cursor + k + 1) % order.length; return s } }
    // 全用过了：挑用得最少的（同样少时按轮换顺序）
    let best = null
    for (let k = 0; k < order.length; k++) { const s = order[(cursor + k) % order.length]; if (!best || used.get(s.key) < used.get(best.key)) best = s }
    cursor = (order.indexOf(best) + 1) % order.length
    return best
  }
  const byKey = key => index.get(key)
  const picked = new Map()
  let dropped = 0
  for (const p of picks || []) {
    const i = Math.floor(Number(p?.sentence))
    if (!(i >= 0 && i < seconds.length)) { dropped++; continue }
    const ids = []
    for (const id of p.ids || []) { if (byKey(id)) ids.push(id); else dropped++ }
    if (!picked.has(i)) picked.set(i, ids)
  }
  const shots = []
  seconds.forEach((raw, i) => {
    const need = r2(Math.max(MIN_SHOT, Number(raw) || 0))
    let left = need
    const mine = []
    const take = seg => {
      const avail = seg.still ? STILL_MAX : seg.len
      let len = Math.min(left, avail)
      // 别留下不到 0.5 秒的尾巴：这一段让出一点，下一段至少 0.5 秒
      const tail = left - len
      if (tail > 0.001 && tail < MIN_SHOT && len - (MIN_SHOT - tail) >= 0.8) len -= MIN_SHOT - tail
      len = r2(len)
      if (len <= 0) return
      mine.push({sentence: i, id: seg.id, n: seg.n, start: seg.start, seconds: len, key: seg.key})
      used.set(seg.key, used.get(seg.key) + 1)
      left = r2(left - len)
    }
    for (const id of picked.get(i) || []) {
      if (left <= 0.01) break
      const seg = byKey(id)
      if (used.get(seg.key) && unused()) continue
      take(seg)
    }
    for (let guard = 0; left > 0.01 && guard < 40; guard++) {
      const last = mine.at(-1) && byKey(mine.at(-1).key)
      // 接着用同一素材的下一段（画面连贯）
      const follow = last && !last.still ? byKey(`M${last.mi + 1}#${last.n + 1}`) : null
      take(follow && !used.get(follow.key) ? follow : nextFree())
    }
    // 四舍五入的误差记在这句最后一个镜头上，各镜头加起来正好等于这句的秒数
    const sum = mine.slice(0, -1).reduce((a, s) => a + s.seconds, 0)
    if (mine.length) mine[mine.length - 1].seconds = r2(need - sum)
    shots.push(...mine)
  })
  return {shots: shots.map(({key, ...s}) => s), dropped}
}

export async function planShots(body, signal) {
  const sentences = (Array.isArray(body.script?.sentences) ? body.script.sentences : []).map(s => String(s || '').trim()).filter(Boolean).slice(0, 60)
  if (!sentences.length) throw fail('这条文案是空的。')
  const materials = (Array.isArray(body.materials) ? body.materials : []).slice(0, 30)
  const {index, text} = segmentIndex(materials)
  if (!index.size) throw fail('素材里没有可用的画面，请先添加视频或图片。')
  // 每句秒数：页面按配音实际时长分好的优先；没有就按语速估，再按目标总时长等比缩放
  let seconds = Array.isArray(body.seconds) && body.seconds.length === sentences.length && body.seconds.every(x => Number(x) > 0) ? body.seconds.map(Number) : sentences.map(estimateSeconds)
  if (!Array.isArray(body.seconds) && Number(body.duration) > 0) {
    const sum = seconds.reduce((a, b) => a + b, 0)
    const k = Number(body.duration) / sum
    if (k > 0.7 && k < 1.4) seconds = seconds.map(x => x * k)
  }
  seconds = seconds.map(x => r2(Math.min(30, Math.max(MIN_SHOT, x))))
  const system = `你是短视频剪辑师。给一条口播文案的每一句配素材画面。不要写推理过程。
规则：
- 每句选 1–3 个片段，选的片段总时长尽量不少于这句的秒数。
- 优先选语音文字或素材名和这句内容对得上的片段；对不上时按素材原来的顺序往下选。
- 同一条视频里尽量不重复用同一个片段；开头一句选最抓眼球的画面。
- 编号必须来自片段表。
严格按下面的格式输出（每句一行）：
【镜头】
句1｜M1#2
句2｜M2#1 M2#2
【完】`
  const user = `文案（共 ${sentences.length} 句）：\n${sentences.map((s, i) => `句${i + 1}（约 ${seconds[i]} 秒）：${s}`).join('\n')}\n\n素材片段表：\n${text}`
  let picks = [], note = ''
  try {
    picks = await chat([{role: 'system', content: system}, {role: 'user', content: user}], {signal, apiKey: body.apiKey, maxTokens: 3000, timeoutMs: 75000, attempts: 2, parse: parsePicks})
  } catch (e) {
    if (signal?.aborted) throw e
    note = 'AI 没有给出镜头安排，已按素材顺序自动配画面。'
  }
  const {shots, dropped} = buildShots(index, seconds, picks, {seed: body.seed})
  return {shots, seconds, dropped, note}
}

export async function handleMarketing(req, res, url) {
  let body = {}
  try { body = JSON.parse(await new Response(Readable.toWeb(req)).text() || '{}') } catch {}
  const ctrl = new AbortController()
  res.once('close', () => { if (!res.writableFinished) ctrl.abort() })
  try {
    const path = url.pathname.slice('/api/marketing/'.length)
    const result = path === 'scripts' ? await writeScripts(body, ctrl.signal) : path === 'plan' ? await planShots(body, ctrl.signal) : null
    if (!result) throw fail('未知接口。', 404)
    res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'})
    res.end(JSON.stringify(result))
  } catch (e) {
    if (ctrl.signal.aborted) return
    res.writeHead(e.status || 500, {'Content-Type': 'application/json; charset=utf-8'})
    res.end(JSON.stringify({error: e.status ? e.message : '营销成片操作失败，请重试。'}))
  }
}
