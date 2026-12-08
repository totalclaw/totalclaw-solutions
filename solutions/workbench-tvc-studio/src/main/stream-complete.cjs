/**
 * 主模型直连（流式）：qiye-api 调上游模型是非流式、读超时写死 60 秒（totalclaw-agent http_pool），
 * 主模型写一段长 JSON（分镜时间表、整组镜头）超过 60 秒就 ReadTimeout、重试 5 次后失败。
 * 默认模型是自定义 OpenAI 兼容通道（config.yaml model.provider = custom、api_mode = chat_completions）时，
 * 方案主进程按宿主同一份配置（base_url / api_key / default / extra_headers，与对话同源）直接用流式请求：
 * 只要模型还在吐字就不算超时。密钥只在主进程里用，不进页面、不写日志。
 * 用不了（不是 custom、缺地址或密钥、协议不同、鉴权被拒、地址不通）返回 null，调用方走宿主通道。
 */

/** 地址拼法同 agent / OpenAI SDK：base_url 后直接接 /chat/completions（已经写全的原样用） */
function completionsUrl(baseUrl) {
  const b = String(baseUrl || '').trim().replace(/\/+$/, '');
  return /\/chat\/completions$/.test(b) ? b : `${b}/chat/completions`;
}

/** 报错文字里去掉地址里的账号密码、Bearer 令牌和像密钥的长串 */
function scrub(text) {
  return String(text || '')
    .replace(/\/\/[^/\s:@]+:[^/\s@]+@/g, '//***@')
    .replace(/Bearer\s+\S+/gi, 'Bearer ***')
    .replace(/\b(sk|ak|key)[-_][A-Za-z0-9_-]{8,}/gi, '***');
}

function httpError(status, text) {
  let detail = '';
  try { const j = JSON.parse(text); detail = (j && j.error && (j.error.message || j.error)) || j.message || ''; } catch { detail = String(text || '').slice(0, 200); }
  return Object.assign(new Error(scrub(`[${status}] ${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 200)}`)), { status });
}

/** 从 SSE 文本里取出完整的 data 行；返回 [事件数组, 剩下没完整的部分] */
function sseEvents(buffer) {
  const events = [];
  let rest = buffer;
  let cut;
  while ((cut = rest.search(/\r?\n/)) >= 0) {
    const line = rest.slice(0, cut);
    rest = rest.slice(cut + (rest[cut] === '\r' ? 2 : 1));
    const m = /^data:\s?(.*)$/.exec(line);
    if (m) events.push(m[1]);
  }
  return [events, rest];
}

const timeoutError = (msg) => Object.assign(new Error(msg), { name: 'TimeoutError', status: 504 });

/**
 * @param {object} o
 * @param {() => ({provider?:string,baseUrl?:string,apiKey?:string,default?:string,apiMode?:string,extraHeaders?:Record<string,string>}|null)} o.config 宿主 config.yaml 的 model 段
 * @param {(provider:string)=>Record<string,string>|undefined} [o.headers] 自定义通道请求头（宿主 customChannelHeaders 口径）
 * @param {(model:string)=>boolean} [o.needsMaxCompletionTokens]
 * @param {typeof fetch} [o.fetch]
 * @param {{info:Function,warn:Function}} [o.log]
 * @param {number} [o.idleMs] 收到响应头以后，两段输出之间最多等多久（思考片段也算在吐字）
 * @param {() => number} [o.now]
 * @returns {(req:object) => Promise<{text:string,finish:string}|null>}
 */
function createStreamComplete(o) {
  const http = o.fetch || globalThis.fetch;
  const log = o.log || { info() {}, warn() {} };
  // 有的中转通道不真流式（先回响应头、写完才一次给正文）：空闲时限放到接近总时限，只防真正卡死的连接
  const idleMs = o.idleMs || 290_000;
  const now = o.now || Date.now;
  let thinkingFields = true; // 确认通道不认关思考的参数后，本次运行不再带
  let failures = 0, pausedUntil = 0;

  function ready() {
    let cfg = null;
    try { cfg = o.config(); } catch { cfg = null; }
    if (!cfg || !(cfg.provider === 'custom' || /^custom:/.test(String(cfg.provider || ''))) || !cfg.baseUrl || !cfg.apiKey) return null;
    if (cfg.apiMode && cfg.apiMode !== 'chat_completions') return null;
    return cfg;
  }

  async function once(cfg, req, { noThinking, maxTokens }) {
    if (req.signal && req.signal.aborted) throw req.signal.reason || new Error('aborted');
    const model = cfg.default || '';
    const body = { model, messages: req.messages, stream: true };
    if (typeof req.temperature === 'number') body.temperature = req.temperature;
    if (req.jsonObject) body.response_format = { type: 'json_object' };
    if (maxTokens > 0) body[o.needsMaxCompletionTokens && o.needsMaxCompletionTokens(model) ? 'max_completion_tokens' : 'max_tokens'] = maxTokens;
    // 实测（deepseek-v4-flash 中转）：只带 thinking=disabled 时长提示仍先暗中想 70–100 秒才出第一个字；
    // 同时带 reasoning_effort=low 降到 10–40 秒。通道不认这些字段时 400 会触发下面的「去掉关思考参数再试」。
    if (noThinking) { body.thinking = { type: 'disabled' }; body.enable_thinking = false; body.reasoning_effort = 'low'; }
    const ctrl = new AbortController();
    let idle = null;
    const total = setTimeout(() => ctrl.abort(timeoutError('total')), req.timeoutMs || 300_000);
    // 空闲计时从收到响应头开始；之前只按总时限等（不流式的服务端要等整段写完才回头）
    const bump = () => { clearTimeout(idle); idle = setTimeout(() => ctrl.abort(timeoutError('idle')), idleMs); };
    const onAbort = () => ctrl.abort(req.signal.reason);
    if (req.signal) req.signal.addEventListener('abort', onAbort, { once: true });
    try {
      const res = await http(completionsUrl(cfg.baseUrl), {
        method: 'POST',
        headers: { ...(cfg.extraHeaders || {}), ...((o.headers && o.headers(cfg.provider)) || {}), Authorization: `Bearer ${cfg.apiKey}`, 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      if (!res.ok) throw httpError(res.status, await res.text().catch(() => ''));
      bump();
      const decoder = new TextDecoder();
      let buf = '', text = '', finish = '', sse = null;
      const take = (data) => {
        if (data.trim() === '[DONE]') return;
        let j;
        try { j = JSON.parse(data); } catch { return; }
        if (j && j.error) throw httpError(502, JSON.stringify(j));
        const c = j && j.choices && j.choices[0];
        if (!c) return;
        // 只要正文；reasoning_content（思考）不要
        if (c.delta && typeof c.delta.content === 'string') text += c.delta.content;
        else if (c.message && typeof c.message.content === 'string') text += c.message.content;
        if (c.finish_reason) finish = c.finish_reason;
      };
      for await (const chunk of res.body) {
        bump();
        buf += decoder.decode(chunk, { stream: true });
        // 按内容判断是不是 SSE（有的服务端 content-type 写得不对）
        if (sse === null && buf.trimStart().length) sse = /^(data:|:|event:|id:)/.test(buf.trimStart());
        if (!sse) continue;
        const [events, rest] = sseEvents(buf);
        buf = rest;
        for (const data of events) take(data);
      }
      buf += decoder.decode();
      if (sse) { for (const data of sseEvents(buf + '\n')[0]) take(data); }
      else {
        // 服务端没按流式回：整段 JSON
        let j = null;
        try { j = JSON.parse(buf); } catch { throw httpError(502, buf.slice(0, 200)); }
        if (j && j.error) throw httpError(502, JSON.stringify(j));
        const c = j && j.choices && j.choices[0];
        text = String((c && ((c.message && c.message.content) || c.text)) || '');
        finish = (c && c.finish_reason) || '';
      }
      if (!text.trim()) throw Object.assign(new Error('模型没有返回正文' + (finish ? `（${finish}）` : '')), { status: 502 });
      return { text, finish };
    } catch (e) {
      const reason = ctrl.signal.aborted ? ctrl.signal.reason : null;
      if (reason && reason.name === 'TimeoutError' && !(req.signal && req.signal.aborted)) throw timeoutError('主模型在时限内没有答完');
      throw e;
    } finally {
      clearTimeout(total); clearTimeout(idle);
      if (req.signal) req.signal.removeEventListener('abort', onAbort);
    }
  }

  /** 返回 {text, finish}；用不了直连时返回 null（调用方走宿主通道）。超时、限流照常抛出 */
  return async function streamComplete(req) {
    if (failures >= 3 && now() < pausedUntil) return null;
    if (failures >= 3) failures = 0; // 暂停期过了再试（配置可能已改好）
    const cfg = ready();
    if (!cfg) return null;
    const started = now();
    const want = { noThinking: req.thinking === false && thinkingFields, maxTokens: req.maxTokens };
    try {
      let out;
      try {
        out = await once(cfg, req, want);
      } catch (e) {
        if (e.status !== 400) throw e;
        const detail = String(e.message || '');
        // 输出长度超过模型上限：降到 8192 再试
        if (want.maxTokens > 8192 && /max_tokens|max_completion_tokens|maximum|too large|exceed/i.test(detail)) out = await once(cfg, req, { ...want, maxTokens: 8192 });
        else if (want.noThinking) {
          // 不带关思考参数再试；只有报错点名这些参数、而且去掉后成功，才认定通道不认它们
          out = await once(cfg, req, { ...want, noThinking: false });
          if (/thinking|enable_thinking|unknown|unrecognized|extra|not permitted|unexpected/i.test(detail)) {
            thinkingFields = false;
            log.warn('主模型通道不认关思考参数，之后不再带', { error: detail.slice(0, 160) });
          }
        } else throw e;
      }
      failures = 0;
      log.info('主模型直连（流式）完成', { ms: now() - started, chars: out.text.length, finish: out.finish, json: !!req.jsonObject, noThinking: want.noThinking });
      return out;
    } catch (e) {
      if (req.signal && req.signal.aborted) throw e;
      if (e.name === 'TimeoutError' || e.status === 429) throw e;
      failures++;
      if (failures >= 3) pausedUntil = now() + 10 * 60_000;
      // 鉴权被拒、地址不对、通道出错：交给宿主通道（它可能带着直连拿不到的配置）
      log.warn('主模型直连没成功，改走宿主通道', { status: e.status, error: scrub(e.message || e).slice(0, 200), failures });
      return null;
    }
  };
}

/**
 * 读 <agent 目录>/config.yaml 的 model 段（default / provider / base_url / api_key / api_mode / extra_headers），
 * 口径同宿主 util/totalclawConfigYaml.readTotalclawModelConfig（那个模块不在方案可用的宿主模块里）。
 */
function readModelConfig(home, readFile = require('node:fs').readFileSync) {
  let text;
  try { text = readFile(require('node:path').join(home, 'config.yaml'), 'utf8'); } catch { return null; }
  const lines = String(text).split(/\r?\n/);
  const start = lines.findIndex((l) => /^model\s*:/.test(l));
  if (start < 0) return null;
  const map = { default: 'default', provider: 'provider', base_url: 'baseUrl', api_key: 'apiKey', api_mode: 'apiMode' };
  const out = { default: null, provider: null, baseUrl: null, apiKey: null, apiMode: null, extraHeaders: {} };
  const unquote = (raw) => {
    const v = raw.trim();
    if (v.length >= 2 && ((v[0] === '"' && v.endsWith('"')) || (v[0] === "'" && v.endsWith("'")))) {
      const inner = v.slice(1, -1);
      return v[0] === '"' ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\') : inner;
    }
    return v;
  };
  let headerIndent = -1;
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i];
    if (!/^\s/.test(l) && l.trim() !== '' && !/^#/.test(l)) break;
    const indent = l.length - l.trimStart().length;
    if (headerIndent >= 0) {
      // model.extra_headers 下面一层的「名字: 值」
      const h = /^\s+([^:#]+?)\s*:\s*(.*?)\s*$/.exec(l);
      if (l.trim() && indent > headerIndent && h) { const k = unquote(h[1]); if (/^[A-Za-z0-9-]{1,64}$/.test(k)) out.extraHeaders[k] = unquote(h[2]).replace(/[\r\n\0]/g, ''); continue; }
      if (l.trim()) headerIndent = -1;
    }
    const m = /^\s+([a-z_]+)\s*:\s*(.*?)\s*$/.exec(l);
    if (!m) continue;
    if (m[1] === 'extra_headers' && !m[2]) { headerIndent = indent; continue; }
    if (map[m[1]]) out[map[m[1]]] = unquote(m[2]) || null;
  }
  // 鉴权头只用 api_key 那一个
  for (const k of Object.keys(out.extraHeaders)) if (/^(authorization|content-type|accept|host|content-length)$/i.test(k)) delete out.extraHeaders[k];
  return out;
}

/** 自定义通道带浏览器式 UA（中转站前置防护会拦 Node 默认 UA），口径同宿主 customChannelHeaders */
const customHeaders = (provider) => (provider === 'custom' || /^custom:/.test(String(provider || '')) ? { 'User-Agent': 'Mozilla/5.0 (compatible; MediaClient/1.0)' } : undefined);

module.exports = { createStreamComplete, completionsUrl, sseEvents, readModelConfig, customHeaders, scrub };
