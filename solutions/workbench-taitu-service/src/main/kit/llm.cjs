/** Model adapters. call({system, user}) -> { text, ms, usage: {in, out, estimated}, model } */
const est = (s) => Math.ceil(String(s || '').length / 3.6);

function openAiCompatible({ baseUrl, apiKey, model, timeoutMs = 60_000, fetchImpl = fetch, extraBody }) {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  return {
    model,
    async call({ system, user }) {
      const t0 = Date.now();
      let lastErr;
      for (let attempt = 0; attempt < 3; attempt++) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
          const res = await fetchImpl(`${base}/chat/completions`, {
            method: 'POST',
            signal: ctrl.signal,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ model, temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], ...(extraBody || {}) }),
          });
          if (!res.ok) {
            const body = (await res.text()).slice(0, 200);
            const e = new Error(`model channel HTTP ${res.status}: ${body}`);
            e.retryable = res.status === 429 || res.status >= 500;
            throw e;
          }
          const d = await res.json();
          const u = d.usage || {};
          return {
            text: String(d.choices?.[0]?.message?.content || ''),
            ms: Date.now() - t0,
            model: d.model || model,
            usage: { in: u.prompt_tokens ?? est(system + user), out: u.completion_tokens ?? est(d.choices?.[0]?.message?.content), cachedIn: u.prompt_cache_hit_tokens || u.prompt_tokens_details?.cached_tokens || 0, estimated: u.prompt_tokens === undefined },
          };
        } catch (e) {
          lastErr = e;
          const network = e.name === 'AbortError' || e.name === 'TypeError';
          if (!(e.retryable || network) || attempt === 2) break;
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr;
    },
  };
}

/** Wraps a plain text-in / text-out function (TotalClaw host channel). Token counts are estimates there. */
function fromTextFn(fn, model = 'host default model') {
  return {
    model,
    async call({ system, user }) {
      const t0 = Date.now();
      const r = await fn(`${system}\n\n${user}`);
      const text = typeof r === 'string' ? r : String(r?.text || '');
      return { text, ms: Date.now() - t0, model: (r && r.model) || model, usage: { in: est(system + user), out: est(text), cachedIn: 0, estimated: true } };
    },
  };
}

function parseJson(text) {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{');
  if (a < 0) throw new Error('no JSON object in the reply');
  // only the first complete object counts: one action per reply
  let depth = 0, inStr = false;
  for (let i = a; i < s.length; i++) {
    const c = s[i];
    if (inStr) { if (c === '\\') i++; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return JSON.parse(s.slice(a, i + 1));
  }
  throw new Error('the JSON object is not complete');
}

module.exports = { openAiCompatible, fromTextFn, parseJson };
