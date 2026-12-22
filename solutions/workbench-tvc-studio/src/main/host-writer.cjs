/**
 * 文本模型转发口：把本机服务（app/services/writer.mjs）发来的 OpenAI 兼容 chat/completions
 * 交给 qiye-app 主模型（宿主 qiyeApiBridge.chatCompletionsForText，与对话同一份模型配置）。
 *
 * 只听 127.0.0.1、随机端口、每次启动换一个随机 token；不碰宿主模块（由 index.cjs 注入 complete / modelLabel），便于单测。
 *   POST /chat/completions  { messages, response_format?, max_tokens?, temperature? } → { choices:[{ message:{ content }, finish_reason }] }
 *   GET  /model             → { model }   （只用于页面显示）
 *   POST /asr               { wav: base64 }（16k 单声道 WAV）→ { ok, text, unavailable }   qiye-app 本机语音转写（素材分析用）
 *   GET  /media/state       → { kinds }   qiye-app 媒体模型配置（不含密钥）
 *   POST /settings          { method, payload } → { result }   读写 qiye-app 的模型设置（见 host-settings.cjs）
 *   POST /media/generate    { kind, prompt, ... } → { files, urls, model, audioBase64? }   见 media-gateway.cjs
 *   POST /media/embed       { texts?, images?, model?, probe? } → { model, dim, vectors }   素材语义搜索的在线向量（火山方舟多模态向量）
 *   「AI 文字成片」选了自有模型时（见 app/local/own-media.mjs）：
 *   GET  /media/ark                → { ready, imageModel, videoModel, resolution, maxVideoRefs, … }   不含密钥
 *   POST /media/ark/image          { prompt, ratio, images } → { file, model }   Seedream 同步出图（先回 200，结果 / 错误写在响应体）
 *   POST /media/ark/video/create   { prompt, ratio, duration, images } → { remoteTaskId, model, resolution }   只建任务
 *   POST /media/ark/video/status   { remoteTaskId } → { status:'running'|'done'|'failed', file?, reason? }   成功时已下载到本机
 *   POST /media/ark/audio          { prompt, references?, loudness? } → { file, model, durationMs? }   Seed Audio 1.5 同步出音频（先回 200，结果 / 错误写在响应体）
 */
const http = require('node:http');
const zlib = require('node:zlib');
const { randomBytes, timingSafeEqual } = require('node:crypto');

/** 图片以 base64 内联（单张 ≤10 MB，一次可带几张） */
const MAX_BODY = 64 * 1024 * 1024;
// 写稿走本方案直连（流式），不受 qiye-api 60 秒限制：单次最多等 5 分钟
const DEFAULT_TIMEOUT = 300_000;

function send(res, status, body) {
  if (res.headersSent) return;
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('请求内容过大'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/** 消息里的图片地址（OpenAI image_url 片段） */
function imagesOf(messages) {
  const out = [];
  for (const m of messages) if (Array.isArray(m && m.content)) for (const p of m.content) if (p && p.type === 'image_url' && p.image_url && p.image_url.url) out.push(p.image_url.url);
  return out;
}

/** 单图看图接口只收一段提示：把 system 与用户文字按顺序拼起来 */
function flatPrompt(messages, jsonObject) {
  const parts = [];
  for (const m of messages) {
    const c = m && m.content;
    if (typeof c === 'string') parts.push(c);
    else if (Array.isArray(c)) for (const p of c) if (p && p.type === 'text' && p.text) parts.push(p.text);
  }
  if (jsonObject) parts.push('只输出一个 JSON 对象，不要加任何解释或代码块标记。');
  return parts.join('\n\n');
}

/** JSON 模式：去掉 ```json 包裹和前后多余的话，只留最外层 {...} */
function cleanJson(text) {
  const t = String(text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  return a >= 0 && b > a ? t.slice(a, b + 1) : t;
}

/** 文字里所有完整的顶层 JSON 对象（跳过字符串里的括号）；open = 最后还有没收尾的对象（多半是被截断） */
function jsonObjects(text) {
  // 从每个「{」试着找到配对的「}」（认字符串和转义）；配不上的（思考文字里散落的「{」）跳过，从下一个「{」再找，
  // 不让一个散落的括号吞掉后面真正的答案。open：最后一个对象开了头没写完
  const t = String(text ?? '');
  const out = [];
  let open = false;
  let i = t.indexOf('{');
  while (i >= 0) {
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let j = i; j < t.length; j++) {
      const ch = t[j];
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') { inStr = true; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (!depth) { end = j; break; } }
    }
    if (end < 0) { open = true; i = t.indexOf('{', i + 1); continue; }
    const span = t.slice(i, end + 1);
    let ok = false;
    try { JSON.parse(span); ok = true; } catch { ok = false; }
    if (ok) { out.push(span); open = false; i = t.indexOf('{', end + 1); }
    else i = t.indexOf('{', i + 1);
  }
  return { list: out, open };
}

/** complete() 可能直接给正文，也可能给 {text, finish}（直连流式） */
const textOf = (v) => String((v && typeof v === 'object' ? v.text : v) ?? '');
const squash = (s) => String(s ?? '').replace(/\s+/g, '');

/**
 * 从主模型的回复里取出 JSON 答案。有的主模型关不掉思考，会把思考过程、照抄的格式说明和答案混在一起写：
 * 取出每个能解析的完整对象，去掉和请求里的格式模板一模一样的（照抄的），留最后一个（思考完给的答案）。
 * 一个都没有、而且最后有对象没写完 → truncated，让调用方加大长度重试。
 */
function pickJson(text, promptText = '', cut = false) {
  const { list, open } = jsonObjects(String(text ?? '').replace(/```(?:json)?/gi, ''));
  const prompt = squash(promptText);
  const parsed = list.filter((x) => { try { const v = JSON.parse(x); return v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0; } catch { return false; } });
  const real = parsed.filter((x) => !prompt.includes(squash(x)));
  // 写到长度上限才停的（cut）：最后一个对象之后还在写，答案多半没写完，按截断处理
  if (real.length && !(cut && open)) return { content: real.at(-1), truncated: false };
  // 整段回复就是一个完整的 JSON（没有思考文字）：哪怕和格式模板一样（比如看不出主体、每栏都留空），也是模型的回答，
  // 交给调用方按内容判断（如「未能辨认图片主体」），不要当成截断去报「未完整返回」
  const body = squash(String(text ?? '').replace(/```(?:json)?/gi, ''));
  if (!cut && parsed.length && body === squash(parsed.at(-1))) return { content: parsed.at(-1), truncated: false };
  // 没有答案：只照抄了格式模板、或者整段都是思考文字没写到 JSON、或者写到一半到了长度上限 → 截断（调用方加大长度重试）
  return { content: real.at(-1) || parsed.at(-1) || cleanJson(text), truncated: true };
}

const JSON_ONLY = '只输出一个 JSON 对象作为最终答案：不要写思考过程、分析、解释，也不要重复格式说明。';
function jsonOnlyMessages(messages) {
  const list = messages.slice();
  const i = list.findIndex((m) => m && m.role === 'system' && typeof m.content === 'string');
  if (i >= 0) list[i] = { ...list[i], content: list[i].content + '\n' + JSON_ONLY };
  else list.unshift({ role: 'system', content: JSON_ONLY });
  return list;
}
const promptOf = (messages) => messages.map((m) => typeof m?.content === 'string' ? m.content : Array.isArray(m?.content) ? m.content.map((p) => p?.text || '').join('\n') : '').join('\n');

/** 思考写进正文、到长度上限还没写出 JSON 时追问一次：思考至少这么长才追问，只带上最后这么多字，追问至少要剩这么多时间 */
const FINISH_MIN_CHARS = 2000;
const FINISH_KEEP_CHARS = 12_000;
const FINISH_MIN_MS = 60_000;
const FINISH_ASK = '上面的分析已经完成。现在只输出最终的 JSON 对象，严格按要求的格式：直接以 { 开头，不要再写任何分析、思考或解释。';
/** 追问消息：原消息 + 刚才写的思考（只留结尾）+ 一句「直接给 JSON」 */
function finishMessages(messages, reasoning) {
  const r = String(reasoning ?? '').trim();
  return [...messages, { role: 'assistant', content: r.length > FINISH_KEEP_CHARS ? r.slice(-FINISH_KEEP_CHARS) : r }, { role: 'user', content: FINISH_ASK }];
}

/** 看图能力探测用的 64×64 纯红 PNG（看得到图的模型会答「红」） */
function redPng() {
  const w = 64;
  const raw = Buffer.concat(Array.from({ length: w }, () => Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, Buffer.from([255, 0, 0]))])));
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(w, 4); ihdr[8] = 8; ihdr[9] = 2;
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  return 'data:image/png;base64,' + png.toString('base64');
}
const PROBE_TTL = 10 * 60_000;
/** 「看不到」只记 1 分钟：用户改了模型设置后点「重新识别」很快就会重新探测 */
const PROBE_NO_TTL = 60_000;
/**
 * 探测的回答长度上限。带思考的模型（如 DeepSeek 官方 deepseek-flash）先思考再作答，思考也算在 max_tokens 里：
 * 以前只给 20，思考把它用完、正文是空的，看得到图的模型也被判成看不到。实测思考约 40–160 字。
 */
const PROBE_MAX_TOKENS = 1024;
/** 探测请求被通道拒收（不收图片）的状态码；其它错误（超时、断网、限流）不代表看不到图 */
const rejectsImage = (e) => [400, 413, 415, 422].includes(Number(e && (e.status ?? e.statusCode)))
  || /\[QIYE_API_4(00|13|15|22)\]|HTTP 4(00|13|15|22)\b/.test(String(e && e.message || ''));
const NO_VISION = '当前模型看不到图片，无法识别。请手动填写资产信息；如需自动识别，请在 qiye-app 设置里配置支持看图的「视觉理解」服务，或把主模型换成多模态模型后点「重新识别」。';

/**
 * 模型服务的账户没钱了：HTTP 402，或正文写明余额 / 配额用完（有的通道用 429 / 400 回 insufficient_quota）。
 * 先于限流、超时等判断：上游正文里的 request_id 可能碰巧含 429 之类的数字。
 */
const NO_BALANCE = 'AI 模型账户余额不足。请到当前所用模型服务的平台充值，或在 qiye-app 设置里换一个可用的模型，然后重试。';
const outOfBalance = (err) => Number(err && (err.status ?? err.statusCode)) === 402
  || /\[QIYE_API_402\]|\bHTTP 402\b|insufficient[_ ](?:account[_ ])?(?:balance|quota|credits?)|余额不足|欠费/i.test(String(err && err.message || ''));

/** 宿主的英文报错（带 [QIYE_API_x] 前缀）换成用户看得懂的中文；认不出的原样留着 */
function friendlyError(err) {
  const raw = String(err && err.message || '').trim();
  const msg = raw.replace(/^\[QIYE_API_\w+\]\s*/, '');
  if (outOfBalance(err)) return NO_BALANCE;
  if (/operation was aborted|aborted|timed? ?out|timeout|ETIMEDOUT|没有答完/i.test(msg)) return '主模型这一步在时限内没有答完，被中断了（主模型较慢或网络不稳）。已完成的部分会保留，可以直接点按钮继续。';
  if (/ECONNREFUSED|ECONNRESET|socket hang up|fetch failed|network/i.test(msg)) return '连不上系统主模型服务，请确认 qiye-app 正常运行后重试。';
  if (/not ready|未就绪/i.test(msg)) return '系统主模型服务还没准备好，请稍等几秒再试。';
  if (/rate limit|too many requests|429/i.test(msg)) return '主模型请求太频繁，被限流了，请稍后再试。';
  return (msg || '主模型调用失败').slice(0, 500);
}

/** 宿主报错 → 给 writer 的状态码：内容 / 图片不被接受 = 400，余额不足 = 402，限流 = 429，其它 = 502 */
function statusOf(err) {
  if (outOfBalance(err)) return 402;
  const s = Number(err && (err.status ?? err.statusCode));
  if (s === 400 || s === 413 || s === 422) return 400;
  if (s === 429) return 429;
  return 502;
}

/**
 * @param {object} o
 * @param {(req:{messages:any[],jsonObject?:boolean,maxTokens?:number,temperature?:number,timeoutMs:number,signal:AbortSignal})=>Promise<string>} o.complete
 * @param {(req:{imageDataUrl:string,prompt:string,maxTokens?:number,timeoutMs:number,signal:AbortSignal})=>Promise<{text:string,model?:string}>} [o.vision]
 *   宿主看图接口（qiyeApiBridge.chatCompletionsForVision：用户配置的「视觉理解」服务优先，否则主模型）；只收一张图
 * @param {(wav:Buffer, signal:AbortSignal)=>Promise<{ok:boolean,text?:string,unavailable?:boolean,error?:string}>} [o.asr]  qiye-app 本机语音转写
 * @param {{state:()=>any[], generate:(req:object, signal:AbortSignal)=>Promise<object>}} [o.media]  见 media-gateway.cjs
 * @param {() => string} [o.modelLabel]
 * @param {{info:Function,warn:Function}} [o.log]
 */
function createHostWriter(o) {
  const log = o.log || { info() {}, warn() {} };
  let server = null;
  let base = '';
  let token = '';
  /** 看图能力探测结果：{ ok, at }，按通道（vision / main）分别记；pending = 正在探测的（同时传几张图只探测一次） */
  const probes = new Map();
  const pending = new Map();

  /** 用一张纯红小图问颜色：答不出「红」就当这条通道看不到图（主模型不支持看图时会瞎答，不能让它编识别结果） */
  async function canSee(kind, signal) {
    const hit = probes.get(kind);
    if (hit && Date.now() - hit.at < (hit.ok ? PROBE_TTL : PROBE_NO_TTL)) return hit.ok;
    if (!pending.has(kind)) {
      // 共用的探测不挂在某一个请求上：先发起的请求被取消，不连累同时等着的其它图片
      const p = probe(kind).finally(() => pending.delete(kind));
      pending.set(kind, p);
    }
    const p = pending.get(kind);
    if (!signal) return p;
    return new Promise((resolve, reject) => {
      if (signal.aborted) return reject(signal.reason || new Error('aborted'));
      const onAbort = () => reject(signal.reason || new Error('aborted'));
      signal.addEventListener('abort', onAbort, { once: true });
      p.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
    });
  }

  async function probe(kind) {
    const ask = '这张图片整体是什么颜色？只回答颜色名称。';
    const signal = AbortSignal.timeout(90_000);
    let text = '';
    try {
      text = kind === 'vision'
        ? String((await o.vision({ imageDataUrl: redPng(), prompt: ask, maxTokens: PROBE_MAX_TOKENS, timeoutMs: 60_000, signal })).text || '')
        : textOf(await o.complete({ messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: redPng() } }] }], maxTokens: PROBE_MAX_TOKENS, timeoutMs: 60_000, signal }));
    } catch (e) {
      // 通道拒收图片 = 看不到；超时、断网、限流等照实报错，不说成「看不到图片」，也不记结果
      if (outOfBalance(e) || !rejectsImage(e)) throw e;
      text = '';
    }
    const ok = /红|red/i.test(text);
    probes.set(kind, { ok, at: Date.now() });
    if (!ok) log.warn('看图通道答不出测试图颜色，按不支持看图处理', { kind, answer: text.slice(0, 40) });
    return ok;
  }

  function authorized(req) {
    const given = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const a = Buffer.from(given);
    const b = Buffer.from(token);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async function handle(req, res) {
    if (!authorized(req)) return send(res, 401, { error: { message: '未授权' } });
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    if (req.method === 'GET' && path === '/model') {
      let model = '';
      try { model = String((o.modelLabel && o.modelLabel()) || ''); } catch { /* 只影响显示 */ }
      return send(res, 200, { model });
    }
    if (req.method === 'GET' && path === '/media/state') {
      if (!o.media) return send(res, 404, { error: { message: '当前 qiye-app 版本不提供媒体模型' } });
      return send(res, 200, { kinds: o.media.state() });
    }
    if (path === '/media/ark' || path.startsWith('/media/ark/')) return ark(req, res, path);
    if (req.method === 'POST' && (path === '/asr' || path === '/media/generate' || path === '/media/embed' || path === '/settings')) return extra(req, res, path);
    if (req.method !== 'POST' || path !== '/chat/completions') return send(res, 404, { error: { message: '未知接口' } });
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (e) {
      return send(res, e.status === 413 ? 413 : 400, { error: { message: e.status === 413 ? '请求内容过大' : '请求不是有效的 JSON' } });
    }
    if (!Array.isArray(body.messages) || !body.messages.length) return send(res, 400, { error: { message: '缺少 messages' } });
    const startedAt = Date.now();
    const ctrl = new AbortController();
    res.once('close', () => { if (!res.writableFinished) ctrl.abort(); });
    const jsonObject = body.response_format?.type === 'json_object';
    const asked = Number(body.max_tokens) > 0 ? Math.floor(Number(body.max_tokens)) : undefined;
    // 主模型（如部分 deepseek 通道）关了思考仍会把推理写进正文、写完才给 JSON：JSON 请求多留 6144 的余量
    const maxTokens = asked && jsonObject ? Math.min(16384, asked + 6144) : asked;
    if (jsonObject) body.messages = jsonOnlyMessages(body.messages);
    const images = imagesOf(body.messages);
    try {
      let text;
      if (images.length) {
        // 带图：单图优先走宿主看图接口；多图（如标记复核要同时看原图和裁切）只能交给主模型。先确认这条通道看得到图
        const kind = images.length === 1 && o.vision ? 'vision' : 'main';
        if (!(await canSee(kind, ctrl.signal))) return send(res, 400, { error: { message: NO_VISION, code: 'NO_VISION' } });
        text = kind === 'vision'
          ? (await o.vision({ imageDataUrl: images[0], prompt: flatPrompt(body.messages, jsonObject), ...(maxTokens ? { maxTokens } : {}), timeoutMs: DEFAULT_TIMEOUT, signal: ctrl.signal })).text
          : await o.complete({ messages: body.messages, jsonObject, ...(maxTokens ? { maxTokens } : {}), timeoutMs: DEFAULT_TIMEOUT, signal: ctrl.signal });
      } else {
        text = await o.complete({
          messages: body.messages,
          jsonObject,
          // 写稿方要求关思考（DeepSeek 风格的 thinking.type=disabled）：交给宿主侧尽量关掉
          ...(body.thinking && body.thinking.type === 'disabled' ? { thinking: false } : {}),
          ...(maxTokens ? { maxTokens } : {}),
          ...(typeof body.temperature === 'number' ? { temperature: body.temperature } : {}),
          timeoutMs: DEFAULT_TIMEOUT,
          signal: ctrl.signal,
        });
      }
      const finish = text && typeof text === 'object' ? text.finish : '';
      if (text && typeof text === 'object') text = text.text;
      const prompt = jsonObject ? promptOf(body.messages) : '';
      let got = jsonObject ? pickJson(text, prompt, finish === 'length') : { content: String(text ?? ''), truncated: finish === 'length' };
      let finished = false;
      if (jsonObject && got.truncated && !images.length) {
        // 主模型关不掉思考、把推理写进正文，写到长度上限还没写出 JSON（或整段都没有 JSON）：加大长度重试只会再想一遍，
        // 改为把这段思考当作已完成的回答带上，追问一次「直接给 JSON」。整次转发仍在 DEFAULT_TIMEOUT 之内
        const raw = String(text ?? '');
        const left = DEFAULT_TIMEOUT - (Date.now() - startedAt);
        if (raw.trim().length >= FINISH_MIN_CHARS && (finish === 'length' || !jsonObjects(raw).list.length) && left >= FINISH_MIN_MS && !ctrl.signal.aborted) {
          const t0 = Date.now();
          let again;
          try {
            again = await o.complete({
              messages: finishMessages(body.messages, raw),
              jsonObject,
              ...(body.thinking && body.thinking.type === 'disabled' ? { thinking: false } : {}),
              maxTokens: asked || 8192,
              ...(typeof body.temperature === 'number' ? { temperature: body.temperature } : {}),
              timeoutMs: left,
              signal: ctrl.signal,
            });
          } catch (err) {
            if (ctrl.signal.aborted) throw err;
            log.warn('主模型思考超长，追问 JSON 失败', { error: String(err && err.message || err).slice(0, 300) });
          }
          if (again != null && !ctrl.signal.aborted) {
            const text2 = textOf(again);
            const finish2 = again && typeof again === 'object' ? again.finish : '';
            const got2 = pickJson(text2, prompt, finish2 === 'length');
            let ok2 = !got2.truncated;
            if (ok2) { try { JSON.parse(got2.content); } catch { ok2 = false; } }
            if (ok2) {
              got = got2;
              finished = true;
              log.info('主模型思考超长，已追问拿到 JSON', { chars: raw.length, answerChars: text2.length, ms: Date.now() - t0, totalMs: Date.now() - startedAt });
            } else {
              log.warn('主模型思考超长，追问后仍没有 JSON', { chars: text2.length, finish: finish2 || '', ms: Date.now() - t0 });
            }
          }
        }
      }
      if (jsonObject && !finished) {
        // 诊断：取出的内容解析不了或判为截断时，记下长度和首尾（创作文字，不含密钥），便于查主模型的回复格式
        let ok = true;
        try { JSON.parse(got.content); } catch { ok = false; }
        if (!ok || got.truncated) {
          const raw = String(text ?? '');
          log.warn('主模型 JSON 回复异常', { ok, truncated: got.truncated, chars: raw.length, maxTokens, head: raw.slice(0, 300), tail: raw.slice(-300) });
        }
      }
      send(res, 200, { object: 'chat.completion', choices: [{ index: 0, message: { role: 'assistant', content: got.content }, finish_reason: got.truncated ? 'length' : 'stop' }] });
    } catch (err) {
      if (ctrl.signal.aborted) return;
      const status = statusOf(err);
      log.warn('主模型调用失败', { status, error: String(err && err.message || err).slice(0, 300) });
      send(res, status, { error: { message: friendlyError(err) } });
    }
  }

  async function extra(req, res, path) {
    const fn = path === '/asr' ? o.asr : path === '/settings' ? o.settings && o.settings.call : path === '/media/embed' ? o.media && o.media.embed : o.media && o.media.generate;
    if (!fn) return send(res, 404, { error: { message: path === '/asr' ? '当前 qiye-app 版本不提供本机语音转写' : path === '/settings' ? '当前 qiye-app 版本不支持在方案里改系统模型设置' : path === '/media/embed' ? '当前 qiye-app 版本不提供在线向量模型' : '当前 qiye-app 版本不提供媒体模型' } });
    let body;
    try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, e.status === 413 ? 413 : 400, { error: { message: '请求不是有效的 JSON' } }); }
    const ctrl = new AbortController();
    res.once('close', () => { if (!res.writableFinished) ctrl.abort(); });
    try {
      if (path === '/asr') {
        const wav = Buffer.from(String(body.wav || ''), 'base64');
        if (wav.length < 100) return send(res, 400, { error: { message: '缺少音频' } });
        const r = (await o.asr(wav, ctrl.signal)) || {};
        return send(res, 200, { ok: !!r.ok, text: String(r.text || ''), unavailable: !!r.unavailable, ...(r.error ? { error: String(r.error).slice(0, 300) } : {}) });
      }
      if (path === '/settings') return send(res, 200, { result: await o.settings.call(String(body.method || ''), body.payload) });
      if (path === '/media/embed') return send(res, 200, await o.media.embed(body, ctrl.signal));
      // 视频生成常要几分钟：先把响应头发出去（Node fetch 默认 5 分钟收不到响应头就断开），结果和错误都写在响应体里
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Late-Status': '1' });
      res.flushHeaders();
      const out = await o.media.generate(body, ctrl.signal);
      return res.end(JSON.stringify(out));
    } catch (err) {
      if (ctrl.signal.aborted) return;
      const status = Number(err && err.status) || statusOf(err);
      if (res.headersSent) {
        log.warn('媒体生成失败', { error: String(err && err.message || err).slice(0, 300) });
        return res.end(JSON.stringify({ error: { message: String(err && err.message || '调用失败').slice(0, 500), status: status >= 400 && status < 600 ? status : 502, ...(err && err.code === 'CONTENT_BLOCKED' ? { code: err.code } : {}) } }));
      }
      log.warn(path === '/asr' ? '语音转写失败' : path === '/settings' ? '系统模型设置失败' : path === '/media/embed' ? '在线向量失败' : '媒体生成失败', { error: String(err && err.message || err).slice(0, 300) });
      send(res, status >= 400 && status < 600 ? status : 502, { error: { message: String(err && err.message || '调用失败').slice(0, 500), ...(err && err.code === 'CONTENT_BLOCKED' ? { code: err.code } : {}) } });
    }
  }

  /** 自有模型跑主流程（见 media-gateway.cjs arkInfo / arkImage / arkVideoCreate / arkVideoStatus） */
  async function ark(req, res, path) {
    const m = o.media;
    if (!m || typeof m.arkInfo !== 'function') return send(res, 404, { error: { message: '当前 qiye-app 版本不提供自有模型生成' } });
    if (path === '/media/ark') return req.method === 'GET' ? send(res, 200, m.arkInfo()) : send(res, 405, { error: { message: '请使用 GET' } });
    const fn = { '/media/ark/image': m.arkImage, '/media/ark/audio': m.arkAudio, '/media/ark/video/create': m.arkVideoCreate, '/media/ark/video/status': m.arkVideoStatus }[path];
    if (!fn || req.method !== 'POST') return send(res, 404, { error: { message: '未知接口' } });
    let body;
    try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, e.status === 413 ? 413 : 400, { error: { message: e.status === 413 ? '请求内容过大' : '请求不是有效的 JSON' } }); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return send(res, 400, { error: { message: '请求参数无效' } });
    const ctrl = new AbortController();
    res.once('close', () => { if (!res.writableFinished) ctrl.abort(); });
    // 出图、出音频要一两分钟（长旁白更久）：和 /media/generate 一样先发响应头，结果和错误写在响应体里
    const late = path === '/media/ark/image' || path === '/media/ark/audio';
    if (late) { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Late-Status': '1' }); res.flushHeaders(); }
    try {
      const out = await fn(body, ctrl.signal);
      return late ? res.end(JSON.stringify(out)) : send(res, 200, out);
    } catch (err) {
      if (ctrl.signal.aborted) return;
      const s = Number(err && err.status);
      const status = s >= 400 && s < 600 ? s : 502;
      const message = String(err && err.message || '调用失败').slice(0, 500);
      log.warn('自有模型生成失败', { path, status, error: message.slice(0, 300) });
      // 网关给的结构化原因（如 code:'REAL_FACE'、image:第几张参考图）原样转给本机服务
      const extra = { ...(typeof err.code === 'string' ? { code: err.code } : {}), ...(Number.isInteger(err.image) ? { image: err.image } : {}) };
      if (res.headersSent) return res.end(JSON.stringify({ error: { message, status, ...extra } }));
      send(res, status, { error: { message, ...extra } });
    }
  }

  async function start() {
    if (server) return { base, token };
    token = randomBytes(32).toString('hex');
    const s = http.createServer({ requestTimeout: DEFAULT_TIMEOUT + 30_000 }, (req, res) => {
      handle(req, res).catch(() => send(res, 500, { error: { message: '转发失败' } }));
    });
    await new Promise((resolve, reject) => {
      s.once('error', reject);
      s.listen(0, '127.0.0.1', () => { s.off('error', reject); resolve(); });
    });
    server = s;
    base = `http://127.0.0.1:${s.address().port}`;
    return { base, token };
  }

  async function stop() {
    const s = server;
    server = null;
    base = '';
    token = '';
    if (!s) return;
    s.closeAllConnections?.();
    await new Promise((resolve) => s.close(() => resolve()));
  }

  return { start, stop, env: () => (server ? { FRAME_WRITER_BASE: base, FRAME_WRITER_TOKEN: token } : {}) };
}

module.exports = { createHostWriter, cleanJson, pickJson, jsonObjects, flatPrompt, NO_VISION, NO_BALANCE };
