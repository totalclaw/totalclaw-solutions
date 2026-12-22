// AI 剪辑助手（参考剪映「剪映助手」的做法：先看素材事实——片段时长、转写文字——再按用户提示词出剪辑决策表）。
// 模型只负责「选哪些片段、什么顺序、为什么」，时长、片段是否存在、各条是否重复都在这里校验，模型编的编号直接丢掉。
//   POST /api/ai/cut-plan    批量分剪：N 条不同版本，每条是若干片段（可跨素材、可打乱顺序）
//   POST /api/ai/edit        AI 助手改当前这一条：模型给操作（删除 / 裁剪 / 分割 / 移动 / 插入 / 替换），页面当草案让用户确认
//   POST /api/ai/highlights  AI 切片：从长视频里挑出若干条可独立成片的高光（每条是同一素材里连续的几段）
//   POST /api/ai/subject-track 智能裁剪「跟随人脸」的在线识别：看联系表，给出每帧主体的水平位置
// 文本模型：方案内运行走 qiye-app 主模型（FRAME_WRITER_BASE 转发口）；单独运行时用页面传来的 DeepSeek 密钥。
import {Readable} from 'node:stream'
import {parseOps} from '../public/edit-ops.mjs'

const MAX_VARIANTS = 30
const fail = (message, status = 400) => Object.assign(new Error(message), {status})
const r1 = x => Math.round(x * 10) / 10

/** 从模型回复里取 JSON：推理型模型有时把思考过程写在前面，挨个从「{」开始试，取第一个能解析的 */
export function extractJson(text) {
  const t = String(text || '').replace(/```(?:json)?/gi, '')
  const end = t.lastIndexOf('}')
  for (let i = t.indexOf('{'); i >= 0 && i < end; i = t.indexOf('{', i + 1)) {
    try { return JSON.parse(t.slice(i, end + 1)) } catch { /* 往后找 */ }
  }
  return null
}

async function chatOnce(messages, {signal, apiKey, maxTokens, parse = extractJson}) {
  const base = process.env.FRAME_WRITER_BASE
  const body = {messages, ...(parse === extractJson ? {response_format: {type: 'json_object'}} : {}), max_tokens: maxTokens, temperature: 0.7}
  let r
  try {
    if (base) r = await fetch(base + '/chat/completions', {method: 'POST', headers: {Authorization: 'Bearer ' + (process.env.FRAME_WRITER_TOKEN || ''), 'Content-Type': 'application/json'}, body: JSON.stringify(body), signal})
    else if (apiKey) r = await fetch('https://api.deepseek.com/chat/completions', {method: 'POST', headers: {Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json'}, body: JSON.stringify({model: 'deepseek-chat', ...body}), signal})
    else throw fail('请先在「模型配置」里配置文本模型。', 400)
  } catch (e) {
    if (e.status || signal?.aborted) throw e
    throw fail('未能连接文本模型，请稍后重试。', 502)
  }
  const data = await r.json().catch(() => null)
  if (!r.ok) throw fail(data?.error?.message || '文本模型暂时不可用，请稍后重试。', [402, 429].includes(r.status) ? r.status : 502)
  const out = parse(data?.choices?.[0]?.message?.content)
  if (!out) throw fail('模型没有返回有效的剪辑方案，请重试或换个说法。', 502)
  return out
}

/** 一次调用：单次最长 timeoutMs，超时或出错再试一次（主模型偶尔卡住，重试通常就好） */
export async function chat(messages, {signal, apiKey, maxTokens = 6000, timeoutMs = 75000, attempts = 2, parse} = {}) {
  let last
  for (let i = 0; i < attempts; i++) {
    const timer = AbortSignal.timeout(timeoutMs)
    try {
      return await chatOnce(messages, {signal: signal ? AbortSignal.any([signal, timer]) : timer, apiKey, maxTokens, ...(parse ? {parse} : {})})
    } catch (e) {
      if (signal?.aborted) throw e
      last = timer.aborted ? fail('文本模型响应超时，请稍后重试。', 504) : e
      if ([400, 402].includes(e.status) || timer.aborted) break
    }
  }
  throw last
}

/**
 * 长素材的句子级片段（常有上百段、半句一段）合成「段落块」再给模型看：行数少、模型想得快，也不容易把一句话剪断。
 * 段落块到 6 秒、或到 3.5 秒且以句号问号结尾、或下一段换镜头且已有 3 秒就收；单块不超过 12 秒。片段不多（≤12）的素材不合并。
 */
export function paragraphs(segments) {
  const list = segments || []
  if (list.length <= 12) return list.map(s => ({start: s.start, end: s.end, cut: s.cut, text: String(s.text || ''), parts: [s.n]}))
  const out = []
  let cur = null
  for (let i = 0; i < list.length; i++) {
    const s = list[i], next = list[i + 1]
    if (cur && s.end - cur.start > 12) { out.push(cur); cur = null }
    if (!cur) cur = {start: s.start, end: s.end, cut: s.cut, text: '', parts: []}
    cur.end = s.end; cur.parts.push(s.n); cur.text += String(s.text || '').trim()
    const dur = cur.end - cur.start
    if (!next || dur >= 6 || (dur >= 3.5 && /[。！？!?…]$/.test(cur.text)) || (next.cut === 'scene' && dur >= 3)) { out.push(cur); cur = null }
  }
  if (cur) out.push(cur)
  return out
}

/** 素材 → 片段表（给模型看的事实）和查找表：编号 M素材#段落块，块里记着原来的句子级片段 */
function segmentTable(materials) {
  const index = new Map()
  const lines = []
  materials.forEach((m, mi) => {
    const tag = 'M' + (mi + 1)
    lines.push(`## ${tag}「${String(m.name || '').slice(0, 40)}」 总长 ${r1(m.seconds)} 秒${m.asr === 'ok' ? '' : '（没有语音文字，只能按时长和顺序判断）'}`)
    const bySeg = new Map((m.segments || []).map(s => [s.n, s]))
    paragraphs(m.segments).forEach((p, i) => {
      const id = `${tag}#${i + 1}`
      const seconds = r1(p.end - p.start)
      const parts = p.parts.map(n => { const g = bySeg.get(n); return {seg: n, start: g.start, seconds: r1(g.end - g.start)} })
      index.set(id, {material: m.id, n: i + 1, start: p.start, end: p.end, seconds, parts})
      lines.push(`${id} [${r1(p.start)}–${r1(p.end)}s，${seconds}s]${p.cut === 'scene' ? ' 换镜头' : ''} ${p.text.replace(/\s+/g, ' ').slice(0, 120)}`)
    })
  })
  return {index, text: lines.join('\n')}
}

function checkMaterials(materials) {
  if (!Array.isArray(materials) || !materials.length) throw fail('请先在素材库里选好素材，并等 AI 分析完成。')
  const usable = materials.filter(m => Array.isArray(m.segments) && m.segments.length)
  if (!usable.length) throw fail('选中的素材还没有分析完，请稍候。')
  return usable
}

/**
 * 解析素材块标注。主模型多是推理型，JSON 模式下常常只吐出半截或一串零散对象，所以改成逐行文本格式：
 *   理解：……
 *   开场｜协作痛点｜M1#1
 *   卖点｜一句话交办｜M1#10 M1#11
 *   收束｜交付成果｜M1#45
 * 有「【方案】」就只看最后一个之后的内容（前面可能是思考过程）；也兼容模型仍然给 JSON 的情况。返回 {brief, hooks, points, endings}（元素 {label|name, segments}）或 null
 */
export function parseRoles(text) {
  const t = String(text || '')
  const j = extractJson(t)
  if (j && (Array.isArray(j.points) || Array.isArray(j.hooks))) return j
  const at = t.lastIndexOf('【方案】')
  const body = at >= 0 ? t.slice(at) : t
  const out = {brief: '', hooks: [], points: [], endings: []}
  const key = {开场: ['hooks', 'label'], 卖点: ['points', 'name'], 收束: ['endings', 'label']}
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.replace(/^[\s>*\-\d.、）)]+/, '').trim()
    const b = /^理解\s*[:：]\s*(.+)$/.exec(line)
    if (b) { out.brief ||= b[1].trim(); continue }
    const m = /^(开场|卖点|收束)\s*[|｜]\s*([^|｜]*?)\s*[|｜](.*)$/.exec(line)
    if (!m) continue
    const ids = m[3].match(/M\d+#\d+/g) || []
    if (!ids.length) continue
    const [list, name] = key[m[1]]
    out[list].push({[name]: m[2], segments: ids})
  }
  return out.points.length || out.hooks.length ? out : null
}

/**
 * 由 AI 标注拼出 N 条版本（纯函数，可复现）：每条 = 一个开场 + 若干卖点块 + 一个收束，总长贴近目标时长，两两不同。
 * roles: {hooks:[{label,ids}], points:[{name,ids}], endings:[{label,ids}]}；index: 编号 → {seconds,...}
 */
export function assembleVariants(roles, index, {count, duration, seed = 1}) {
  let a = (Number(seed) >>> 0) || 1
  const random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const len = ids => ids.reduce((x, id) => x + (index.get(id)?.seconds || 0), 0)
  const hooks = roles.hooks.length ? roles.hooks : [{label: '', ids: []}]
  const endings = roles.endings.length ? roles.endings : [{label: '', ids: []}]
  const out = [], seen = new Set()
  for (let tries = 0; tries < count * 60 && out.length < count; tries++) {
    const hook = hooks[(out.length + Math.floor(tries / count)) % hooks.length]
    const end = endings[Math.floor(random() * endings.length)]
    const used = new Set([...hook.ids, ...end.ids])
    const room = duration - len(hook.ids) - len(end.ids)
    // 模型挑的卖点优先，兜底补的段落块排在后面
    const shuffle = list => list.map(x => [random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1])
    const order = [...shuffle(roles.points.filter(p => !p.auto)), ...shuffle(roles.points.filter(p => p.auto))]
    const body = [], names = []
    let total = 0
    for (const p of order) {
      if (p.ids.some(id => used.has(id))) continue
      const l = len(p.ids)
      if (total + l > room * 1.08) continue
      body.push(...p.ids); if (p.name) names.push(p.name); p.ids.forEach(id => used.add(id)); total += l
      if (total >= room * 0.92) break
    }
    const ids = [...hook.ids, ...body, ...end.ids]
    const seconds = r1(len(ids))
    const key = ids.join('>')
    if (!ids.length || seen.has(key) || seconds < duration * 0.7 || seconds > duration * 1.2) continue
    seen.add(key)
    out.push({title: [hook.label, names[0]].filter(Boolean).join(' · ').slice(0, 24), angle: names.join(' → ').slice(0, 40), ids, seconds})
  }
  return out
}

/**
 * 批量分剪（参考剪映营销成片：AI 读懂素材、打标签，再按模板自动组合）：
 * 模型只做一次「内容判断」——哪些片段适合开场、哪些是卖点块、哪些适合收束；不让它算时长（推理型主模型算时长又慢又容易超时）。
 * 时长、去重、条数由 assembleVariants 在本地保证。返回 {brief, variants:[{title, angle, clips:[{material,ref,start,seconds}], seconds}], dropped}
 */
export async function cutPlan(body, signal) {
  const materials = checkMaterials(body.materials)
  const count = Math.max(1, Math.min(MAX_VARIANTS, Math.floor(Number(body.count) || 10)))
  const duration = Math.max(3, Math.min(600, Number(body.duration) || 15))
  const prompt = String(body.prompt || '').trim().slice(0, 2000)
  const {index, text} = segmentTable(materials)
  const system = `你是资深短视频投放剪辑师。阅读素材片段表（编号、时长、语音文字），为用户需求挑选可用的素材块。不要计算时长，不要写推理过程。
严格按下面的格式输出（每行一项，「｜」分隔）。下面是另一个行业（咖啡店）的示例，只示意格式，内容必须换成你根据本片段表挑的：
【方案】
理解：面向上班族，先讲早高峰排队痛点，再讲手机下单到店自取
开场｜排队痛点｜M1#4
卖点｜到店自取｜M1#9 M1#10
收束｜门店地址｜M1#30
【完】
要求：
- 开场 6–10 行，每行 1–2 个片段，3 秒内能抓住注意力（痛点、提问、结果、反差），各不相同。
- 卖点 6–12 行，每行 1–3 个按原顺序相连的片段，话要说完整。
- 收束 2–4 行（品牌、成果、行动号召），每行 1–2 个片段。
- 编号必须来自片段表；用户需求里点名的内容优先选；标签不超过 8 个字。`
  const user = `用户需求：${prompt || '剪成适合投放的短视频，突出核心卖点。'}\n每条时长约 ${duration} 秒，共要 ${count} 条（由程序组合，你只负责挑素材块）。\n\n素材片段表：\n${text}`
  const out = await chat([{role: 'system', content: system}, {role: 'user', content: user}], {signal, apiKey: body.apiKey, maxTokens: 6000, timeoutMs: 150000, attempts: 1, parse: parseRoles})
  let dropped = 0
  const clean = (list, key) => (Array.isArray(list) ? list : []).map(x => {
    const ids = [...new Set((Array.isArray(x?.segments) ? x.segments : []).map(v => String(v).trim()))]
    const ok = ids.filter(id => index.has(id))
    if (ok.length < ids.length) dropped++
    const label = String(x?.[key] || '').trim()
    return {[key]: /^(排队痛点|到店自取|门店地址)$/.test(label) ? '' : label.slice(0, 12), ids: ok}
  }).filter(x => x.ids.length).map(x => ({...x, label: x.label, name: x.name}))
  const roles = {hooks: clean(out.hooks, 'label'), points: clean(out.points, 'name'), endings: clean(out.endings, 'label')}
  if (!roles.points.length && !roles.hooks.length) throw fail('模型没有挑出可用的素材块，请换个说法再试。', 502)
  // 兜底：模型挑得太少（推理型模型偶尔只给一两行）时，用没被挑中的段落块补成卖点，保证条数和长度够用
  if (roles.points.length < 6) {
    const used = new Set([...roles.hooks, ...roles.points, ...roles.endings].flatMap(x => x.ids))
    for (const [id, c] of index) if (!used.has(id) && c.seconds >= 2) roles.points.push({name: '', ids: [id], auto: true})
  }
  const built = assembleVariants(roles, index, {count, duration, seed: Number(body.seed) || Date.now() % 2147483647})
  if (!built.length) throw fail('挑出的素材块凑不出接近 ' + duration + ' 秒的成片，请调整每条时长或换个说法。', 502)
  const variants = built.map(v => ({title: v.title, angle: v.angle, seconds: v.seconds,
    // 每个段落块展开回句子级片段，页面上仍能逐段精修
    clips: v.ids.flatMap(id => { const c = index.get(id); return c.parts.map(p => ({material: c.material, ref: id, seg: p.seg, start: p.start, seconds: p.seconds})) })}))
  return {brief: /咖啡|上班族/.test(out.brief || '') ? '' : String(out.brief || '').slice(0, 200), variants, dropped, roles: {hooks: roles.hooks.length, points: roles.points.length, endings: roles.endings.length}}
}

/** 解析切片的逐行回复（「切片｜标题｜M1#4｜M1#7｜理由」）；模型仍给 JSON 时也认。返回 {brief, clips:[{title,from,to,reason}]} 或 null */
export function parseClips(text) {
  const t = String(text || '')
  const j = extractJson(t)
  if (j && Array.isArray(j.clips) && j.clips.length) return j
  const at = t.lastIndexOf('【切片】')
  const out = {brief: '', clips: []}
  for (const raw of (at >= 0 ? t.slice(at) : t).split(/\r?\n/)) {
    const line = raw.replace(/^[\s>*\-\d.、）)]+(?=[理切])/, '').trim()
    const b = /^理解\s*[:：]\s*(.+)$/.exec(line)
    if (b) { out.brief ||= b[1].trim(); continue }
    const parts = line.split(/\s*[|｜]\s*/)
    if (parts[0] !== '切片') continue
    const ids = parts.slice(2).join(' ').match(/M\d+#\d+/g) || []
    if (!ids.length) continue
    out.clips.push({title: parts[1] || '', from: ids[0], to: ids[1] || ids[0], reason: (parts[4] || '').slice(0, 60)})
  }
  return out.clips.length ? out : null
}

/** AI 切片：每条是同一素材里连续的若干片段 */
export async function highlights(body, signal) {
  const materials = checkMaterials(body.materials)
  const count = Math.max(1, Math.min(MAX_VARIANTS, Math.floor(Number(body.count) || 5)))
  const minLen = Math.max(3, Number(body.minLen) || 8), maxLen = Math.max(minLen + 2, Number(body.maxLen) || 60)
  const prompt = String(body.prompt || '').trim().slice(0, 2000)
  const {index, text} = segmentTable(materials)
  const system = `你是短视频切条编辑。从长视频里挑出 ${count} 条可以单独发布的高光片段。
规则：
- 每条是同一个素材里「连续」的几个片段（如 M1#12 到 M1#18），用起止编号表示。
- 每条 ${minLen}–${maxLen} 秒；开头一句就要有信息量或吸引力，结尾是完整的一句话。
- 各条内容不要重叠，优先选观点鲜明、有结论、有数据、有反转的段落。
- 不要写推理过程。严格按下面的格式输出（每行一条，「｜」分隔：标题｜起始编号｜结束编号｜理由）。下面是另一个行业（咖啡店）的示例，只示意格式：
【切片】
理解：挑观点鲜明、能独立成立的段落
切片｜三分钟做好手冲｜M1#4｜M1#7｜步骤完整
切片｜为什么要现磨｜M1#12｜M1#14｜有结论
【完】`
  const user = `用户需求：${prompt || '挑出最有传播力的片段。'}\n\n素材片段表：\n${text}`
  const out = await chat([{role: 'system', content: system}, {role: 'user', content: user}], {signal, apiKey: body.apiKey, maxTokens: 6000, timeoutMs: 150000, attempts: 1, parse: parseClips})
  const clips = []
  const used = []
  let dropped = 0
  for (const c of Array.isArray(out?.clips) ? out.clips : []) {
    if (/^(三分钟做好手冲|为什么要现磨)$/.test(String(c?.title || '').trim())) { dropped++; continue }
    const a = index.get(String(c?.from || '').trim()), b = index.get(String(c?.to || '').trim())
    if (!a || !b || a.material !== b.material || b.n < a.n) { dropped++; continue }
    const start = a.start, end = b.end, seconds = r1(end - start)
    if (seconds < minLen * 0.6 || seconds > maxLen * 1.5 || used.some(u => u.material === a.material && start < u.end && end > u.start)) { dropped++; continue }
    used.push({material: a.material, start, end})
    clips.push({title: String(c.title || '').slice(0, 30), reason: String(c.reason || '').slice(0, 60), material: a.material, from: c.from, to: c.to, start, seconds})
    if (clips.length >= count) break
  }
  if (!clips.length) throw fail('模型没有挑出可用的片段，请换个说法再试。', 502)
  return {brief: /咖啡|手冲/.test(out?.brief || '') ? '' : String(out?.brief || '').slice(0, 200), clips, dropped}
}

/**
 * AI 助手改当前这一条：模型看「这一条现在的片段」和「素材库片段表」，按用户的话给出操作；这里只保留编号存在的操作。
 * body: {prompt, clips:[{seconds,text,label}]（按时间线顺序，即 C1…）, materials, duration?}
 * 返回 {brief, ops:[{op, clip?, segment?, parts?:[{material,seg,start,seconds}], ...}]}
 */
export async function editOps(body, signal) {
  const clips = (Array.isArray(body.clips) ? body.clips : []).slice(0, 200)
  if (!clips.length) throw fail('这一条还没有片段，先加几段素材或让 AI 生成。')
  const prompt = String(body.prompt || '').trim().slice(0, 2000)
  if (!prompt) throw fail('请先写下想怎么改。')
  const materials = Array.isArray(body.materials) && body.materials.length ? checkMaterials(body.materials) : []
  const {index, text} = materials.length ? segmentTable(materials) : {index: new Map(), text: '（没有可用的素材库片段，只能删除、裁剪、分割、移动）'}
  const total = r1(clips.reduce((a, c) => a + (Number(c.seconds) || 0), 0))
  const now = clips.map((c, i) => `C${i + 1} [${r1(Number(c.seconds) || 0)}s] ${String(c.text || c.label || '').replace(/\s+/g, ' ').slice(0, 100)}`).join('\n')
  const system = `你是短视频剪辑师的助手。用户正在剪一条短视频，按他的要求给出修改操作。不要写推理过程。
严格按下面的格式输出（每行一个操作，「｜」分隔，最后一格写不超过 15 个字的原因）：
【操作】
理解：一句话说明你打算怎么改
删除｜C3｜和 C1 重复
裁剪｜C4｜头 0.5｜尾 1｜去掉停顿
分割｜C2｜1.5｜后半句单独用
移动｜C5｜C2 前｜先讲结果
插入｜M1#12｜C3 后｜补一个卖点
替换｜C2｜M1#7｜换更抓人的开场
【完】
规则：
- C 编号是「这一条现在的片段」里的编号，一批操作里编号不变；M 编号必须来自素材库片段表。
- 位置只能写：开头、结尾、C编号 前、C编号 后。
- 只做用户要求的修改，操作越少越好（一般不超过 8 个）；用户要求控制时长时，算好删改后的总时长。
- 上面的示例只示意格式，不要照抄。`
  const user = `用户要求：${prompt}\n\n这一条现在的片段（共 ${total} 秒）：\n${now}\n\n素材库片段表：\n${text}`
  const out = await chat([{role: 'system', content: system}, {role: 'user', content: user}], {signal, apiKey: body.apiKey, maxTokens: 4000, timeoutMs: 150000, attempts: 1, parse: t => { const r = parseOps(t); return r.ops.length ? r : null }})
  const ops = []
  let dropped = 0
  for (const o of out.ops) {
    if (o.clip && !(Number(o.clip.slice(1)) >= 1 && Number(o.clip.slice(1)) <= clips.length)) { dropped++; continue }
    if (o.where?.clip && !(Number(o.where.clip.slice(1)) >= 1 && Number(o.where.clip.slice(1)) <= clips.length)) { dropped++; continue }
    if (o.segment) {
      const c = index.get(o.segment)
      if (!c) { dropped++; continue }
      ops.push({...o, parts: c.parts.map(p => ({material: c.material, seg: p.seg, start: p.start, seconds: p.seconds}))})
    } else ops.push(o)
    if (ops.length >= 20) break
  }
  if (!ops.length) throw fail('AI 给出的修改都用不上（编号不存在），请换个说法再试。', 502)
  return {brief: out.brief, ops, dropped}
}

/** AI 切片封面：看 3×2 候选拼图（从左到右、从上到下 1–6），按这一条的标题和内容挑最适合当封面的一帧 */
export async function coverPick(body, signal) {
  const sheet = String(body.sheet || '')
  if (!/^data:image\/(jpeg|png);base64,/.test(sheet) || sheet.length > 4_000_000) throw fail('缺少候选画面。')
  const count = Math.max(1, Math.min(6, Math.floor(Number(body.count) || 6)))
  const title = String(body.title || '').slice(0, 80), text = String(body.text || '').slice(0, 600)
  const ask = `这是一条短视频「${title || '未命名'}」里取出的 ${count} 个画面，拼成 3 列 2 行，从左到右、从上到下编号 1–${count}。${text ? `这一条说的是：${text}\n` : ''}请挑一帧最适合做封面的：画面清晰、主体（人脸或产品）完整且居中、表情或动作有张力、和这一条的内容最相关；避开模糊、闭眼、转场、黑屏和满屏字幕的帧。只输出 JSON：{"pick": 编号, "reason": "不超过 20 字的理由"}`
  const out = await chat([{role: 'user', content: [{type: 'text', text: ask}, {type: 'image_url', image_url: {url: sheet}}]}], {signal, apiKey: body.apiKey, maxTokens: 300, timeoutMs: 60000, attempts: 1})
  const pick = Math.floor(Number(out?.pick))
  if (!(pick >= 1 && pick <= count)) throw fail('模型没有给出有效的封面编号。', 502)
  return {pick, reason: String(out.reason || '').slice(0, 40)}
}

/** 解析主体位置回复：{"x":[0.42, null, …]}，每个值是 0–1 或 null；个数不对、全是 null 都算无效 */
export function parseSubjectX(out, count) {
  const list = Array.isArray(out?.x) ? out.x : Array.isArray(out) ? out : null
  if (!list || list.length < count) return null
  const xs = list.slice(0, count).map(v => {
    if (v == null || v === '') return null
    const n = Number(v)
    // 模型偶尔按百分比回（如 42），换算回 0–1
    const x = n > 1 && n <= 100 ? n / 100 : n
    return Number.isFinite(x) && x >= 0 && x <= 1 ? Math.round(x * 1000) / 1000 : null
  })
  return xs.some(x => x != null) ? xs : null
}

/** 跟随人脸的在线识别：看联系表（cols 列，从左到右、从上到下 1–count），给出每帧主体（优先人脸）的水平中心 0–1 */
export async function subjectTrack(body, signal) {
  const sheet = String(body.sheet || '')
  if (!/^data:image\/(jpeg|png);base64,/.test(sheet) || sheet.length > 6_000_000) throw fail('缺少画面。')
  const count = Math.max(1, Math.min(12, Math.floor(Number(body.count) || 1)))
  const cols = Math.max(1, Math.min(6, Math.floor(Number(body.cols) || 4)))
  const ask = `这是从一条视频里按时间顺序取出的 ${count} 个画面，拼成每行 ${cols} 格，每格左上角标了编号，从左到右、从上到下是 1–${count}。要把视频裁成竖屏，裁剪框要跟着画面主体走。
请对每一格给出主体的水平中心位置：0 是这一格的最左边，1 是最右边，0.5 是正中。主体优先是人脸（有几个人时取最主要、最大的那个人），没有人时取最主要的商品或物体；看不出主体就写 null。
只输出 JSON：{"x": [第1格, 第2格, …]}，一共 ${count} 个数，保留两位小数。`
  let out
  try {
    out = await chat([{role: 'user', content: [{type: 'text', text: ask}, {type: 'image_url', image_url: {url: sheet}}]}], {signal, apiKey: body.apiKey, maxTokens: 600, timeoutMs: 90000, attempts: 2, parse: text => { const j = extractJson(text); return parseSubjectX(j, count) ? j : null }})
  } catch (e) {
    if (e.status === 502 && /剪辑方案/.test(e.message)) throw fail('模型没有看出画面主体的位置，请重试，或改用本地人脸检测模型。', 502)
    throw e
  }
  return {x: parseSubjectX(out, count)}
}

export async function handleAi(req, res, url) {
  let body = {}
  try { body = JSON.parse(await new Response(Readable.toWeb(req)).text() || '{}') } catch {}
  const ctrl = new AbortController()
  res.once('close', () => { if (!res.writableFinished) ctrl.abort() })
  try {
    const path = url.pathname.slice('/api/ai/'.length)
    const result = path === 'cut-plan' ? await cutPlan(body, ctrl.signal) : path === 'highlights' ? await highlights(body, ctrl.signal) : path === 'edit' ? await editOps(body, ctrl.signal) : path === 'cover-pick' ? await coverPick(body, ctrl.signal) : path === 'subject-track' ? await subjectTrack(body, ctrl.signal) : null
    if (!result) throw fail('未知接口。', 404)
    res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'})
    res.end(JSON.stringify(result))
  } catch (e) {
    if (ctrl.signal.aborted) return
    res.writeHead(e.status || 500, {'Content-Type': 'application/json; charset=utf-8'})
    res.end(JSON.stringify({error: e.status ? e.message : 'AI 剪辑失败，请重试。'}))
  }
}
