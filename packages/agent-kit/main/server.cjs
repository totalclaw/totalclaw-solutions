/**
 * Judge web entry: no install, access code, isolated sessions, rate limits. One process can host several agents (/<agentId>/).
 *   GET  /<agent>/                page        POST /<agent>/api/login {code}
 *   GET  /<agent>/api/meta|runs|runs/:id|runs/:id/log|runs/:id/file/:name|events
 *   POST /<agent>/api/runs {scenarioId|text, fields}   POST /<agent>/api/runs/:id/decide|cancel|delete
 */
const http = require('node:http');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { randomBytes, timingSafeEqual, createHash } = require('node:crypto');
const { verifyAudit } = require('./engine.cjs');
const { createDesk } = require('./desk.cjs');
const { docxParagraphs } = require('./docText.cjs');

const H = (s) => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(H(a), H(b));
const TYPES = { html: 'text/html; charset=utf-8', mjs: 'text/javascript; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' };
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";

function describe(agent, extra = {}) {
  return {
    id: agent.id, name: agent.name, award: agent.award, accent: agent.accent, tagline: agent.tagline, who: agent.who, inputLabel: agent.inputLabel, placeholder: agent.placeholder, fields: agent.fields, phases: agent.phases,
    scenarios: agent.scenarios.map(({ simulate, ...s }) => ({ ...s, simulated: !!simulate })), limits: agent.limitsText, ar: agent.ar || null, zh: agent.zh || null,
    hasWorkspace: !!agent.watch, hasDesk: !!agent.desk, groups: agent.groups || null, tools: Object.entries(agent.tools).map(([name, t]) => ({ name, desc: t.desc, phase: t.phase, approval: !!t.approval, critic: !!t.critic })), ...extra,
  };
}

function inputFrom(agent, body) {
  const sc = agent.scenarios.find((s) => s.id === body.scenarioId);
  const text = String(body.text ?? sc?.text ?? '');
  const fields = {};
  for (const f of agent.fields) {
    const v = String(body.fields?.[f.key] ?? sc?.fields?.[f.key] ?? f.default ?? '');
    const ok = f.type === 'time' ? /^([01]\d|2[0-3]):[0-5]\d$/.test(v) : f.type === 'date' ? /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) : true;
    fields[f.key] = ok ? v : f.default;
  }
  // a scenario's simulated incident only applies to the unmodified scenario
  return { parent: typeof body.parent === 'string' ? body.parent : null, input: { text, ...fields, lang: ['ar', 'zh'].includes(body.lang) ? body.lang : 'en' }, scenario: sc && sc.text === text ? sc.id : null, simulate: sc && sc.text === text ? sc.simulate || null : null };
}

const when = (q) => { const d = q.get('today'), t = q.get('time'); return { today: /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d)) ? d : new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '') ? t : '10:00' }; };
/** Word and plain text files become input text. Nothing is kept on disk. */
function extractText(name, base64) {
  const ext = String(name || '').toLowerCase().split('.').pop();
  const buf = Buffer.from(String(base64 || ''), 'base64');
  const bad = (m) => Object.assign(new Error(m), { status: 400 });
  if (!buf.length) throw bad('The file is empty.');
  if (buf.length > 2.5 * 1024 * 1024) throw bad('The file is too large (limit 2.5 MB).');
  let text;
  if (ext === 'docx') { try { text = docxParagraphs(buf).map((x) => x.text ?? x).join('\n'); } catch { throw bad('This Word file could not be read.'); } } else if (['txt', 'md', 'csv', 'eml', 'srt', 'vtt'].includes(ext)) text = buf.toString('utf8'); else throw bad('Please use a Word (.docx) or text file (.txt, .md, .csv, .eml, .srt).');
  text = text.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) throw bad('No text was found in the file.');
  return text.slice(0, 8000);
}

function createServer({ hosts, code, webDir, limits = {}, log = () => {} }) {
  // hosts: { [agentId]: { engine, evalReport } }
  const L = { runsPerHour: 20, runsPerDayTotal: 400, activePerSession: 2, activeTotal: 8, loginPerMinute: 8, sessionHours: 24 * 30, ...limits };
  const sessions = new Map();
  const logins = new Map();
  const clients = new Set();
  let day = '', dayCount = 0;

  const json = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
  const cookie = (req, n) => (new RegExp(`(?:^|;\\s*)${n}=([\\w-]+)`).exec(req.headers.cookie || '') || [])[1];
  const session = (req) => { const s = sessions.get(cookie(req, 'sid')); return s && Date.now() - s.at < L.sessionHours * 36e5 ? s : null; };
  const readBody = (req, max = 64 * 1024) => new Promise((ok, no) => { let n = 0; const b = []; req.on('data', (c) => { n += c.length; if (n > max) { no(Object.assign(new Error('Request too large'), { status: 413 })); req.destroy(); } else b.push(c); }); req.on('end', () => { try { ok(JSON.parse(Buffer.concat(b).toString() || '{}')); } catch { no(Object.assign(new Error('Bad request'), { status: 400 })); } }); req.on('error', no); });
  const ip = (req) => (process.env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress;

  function notify(agentId, runId, run) {
    for (const c of clients) if (c.agent === agentId && c.owner === run.owner) c.res.write(`data: ${JSON.stringify({ id: runId })}\n\n`);
  }

  async function handle(req, res) {
    res.setHeader('Content-Security-Policy', CSP); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('X-Robots-Tag', 'noindex');
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/healthz') return json(res, 200, { ok: true });
    const ids = Object.keys(hosts);
    const [, agentId, ...rest] = url.pathname.split('/');
    if (!agentId || !Object.hasOwn(hosts, agentId)) {
      if (url.pathname === '/') { res.writeHead(302, { Location: `/${ids[0]}/` }); return res.end(); }
      return json(res, 404, { error: 'Not found' });
    }
    const { engine, evalReport } = hosts[agentId];
    const desk = hosts[agentId].desk;
    const path = rest.join('/');
    if (req.method === 'GET' && !path.startsWith('api/')) {
      if (path === '' && !url.pathname.endsWith('/')) { res.writeHead(302, { Location: `/${agentId}/` }); return res.end(); }
      const name = path || 'index.html';
      if (!/^[\w.-]+$/.test(name) || name.startsWith('.')) return json(res, 404, { error: 'Not found' });
      const f = join(webDir, name);
      if (!existsSync(f)) return json(res, 404, { error: 'Not found' });
      res.writeHead(200, { 'Content-Type': TYPES[name.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      return res.end(readFileSync(f));
    }
    const p = path.replace(/^api\//, '').split('/').map(decodeURIComponent);
    if (req.method === 'POST' && !/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'JSON only' });

    if (p[0] === 'login' && req.method === 'POST') {
      const k = ip(req); const t = Date.now();
      const arr = (logins.get(k) || []).filter((x) => t - x < 60_000);
      if (arr.length >= L.loginPerMinute) return json(res, 429, { error: 'Too many attempts. Wait one minute.' });
      arr.push(t); logins.set(k, arr);
      if (logins.size > 5000) logins.clear();
      const b = await readBody(req);
      if (!same(b.code || '', code)) return json(res, 403, { error: 'That access code is not correct.' });
      const sid = randomBytes(24).toString('hex');
      sessions.set(sid, { owner: `s-${randomBytes(8).toString('hex')}`, at: t, runs: [] });
      const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
      res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${L.sessionHours * 3600}${secure}`);
      return json(res, 200, { ok: true });
    }
    const s = session(req);
    if (!s) return json(res, 401, { error: 'Please enter the access code.' });
    const own = (id) => { const r = engine.get(id); if (!r || r.owner !== s.owner) throw Object.assign(new Error('Run not found.'), { status: 404 }); return r; };

    if (req.method === 'GET') {
      if (p[0] === 'meta') return json(res, 200, describe(engine.agent, { evalReport: evalReport ? evalReport() : null, web: true }));
      if (p[0] === 'runs' && !p[1]) return json(res, 200, engine.list(s.owner));
      if (p[0] === 'runs' && p[2] === 'log') { const r = own(p[1]); const raw = engine.raw(p[1]); res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="${agentId}-run-log.json"` }); const { vault, seen, owner, files, ...safe } = raw; return res.end(JSON.stringify({ ...safe, auditCheck: verifyAudit(raw), cost: r.cost }, null, 2)); }
      if (p[0] === 'runs' && p[2] === 'file') { own(p[1]); const f = engine.file(p[1], p[3]); if (!f) return json(res, 404, { error: 'Not found' }); res.writeHead(200, { 'Content-Type': f.mime, 'Content-Disposition': `attachment; filename="${String(p[3]).replace(/[^\w.-]/g, '_')}"` }); return res.end(Buffer.from(f.base64, 'base64')); }
      if (p[0] === 'runs') return json(res, 200, own(p[1]));
      if (p[0] === 'events') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' }); res.write(': ok\n\n'); const c = { res, agent: agentId, owner: s.owner }; clients.add(c); req.on('close', () => clients.delete(c)); return; }
    }
    if (req.method === 'GET' && p[0] === 'workspace') return json(res, 200, engine.workspace(s.owner, when(url.searchParams)));
    const atOf = (b) => ({ ...when(new Map(Object.entries({ today: b.today, time: b.time }))), lang: ['ar', 'zh'].includes(b.lang) ? b.lang : 'en' });
    if (req.method === 'POST' && desk && ['nav', 'view', 'act'].includes(p[0])) { const b = await readBody(req, 256 * 1024); return json(res, 200, p[0] === 'nav' ? desk.nav(s.owner, atOf(b)) : p[0] === 'view' ? desk.view(s.owner, String(b.key), b.params, atOf(b)) : desk.act(s.owner, String(b.key), String(b.action), b.payload, atOf(b))); }
    if (req.method === 'POST' && p[0] === 'forget') { engine.forget(s.owner); return json(res, 200, { ok: true }); }
    if (req.method === 'POST' && p[0] === 'extract') { const b = await readBody(req, 4 * 1024 * 1024); return json(res, 200, { text: extractText(b.name, b.base64) }); }
    if (req.method === 'POST' && (p[0] === 'runs' || p[0] === 'due')) {
      const b = await readBody(req);
      if (!p[1]) {
        const today = new Date().toISOString().slice(0, 10);
        if (today !== day) { day = today; dayCount = 0; }
        s.runs = s.runs.filter((x) => Date.now() - x < 36e5);
        if (s.runs.length >= L.runsPerHour) return json(res, 429, { error: `Limit of ${L.runsPerHour} runs per hour reached. Please try again later.` });
        if (dayCount >= L.runsPerDayTotal) return json(res, 429, { error: 'The daily budget of this prototype is used up. Please come back tomorrow.' });
        const active = (f) => Object.values(hosts).reduce((n, h) => n + h.engine.activeCount(f), 0);
        if (active((r) => r.owner === s.owner) >= L.activePerSession) return json(res, 429, { error: 'Finish or cancel your running task first.' });
        if (active(() => true) >= L.activeTotal) return json(res, 429, { error: 'All agents are busy. Please try again in a minute.' });
        const run = p[0] === 'due' ? engine.startDue(s.owner, String(b.id || ''), { ...when(new Map(Object.entries({ today: b.today, time: b.time }))), lang: ['ar', 'zh'].includes(b.lang) ? b.lang : 'en' }) : engine.start({ ...inputFrom(engine.agent, b), owner: s.owner });
        s.runs.push(Date.now()); dayCount++;
        return json(res, 200, run);
      }
      own(p[1]);
      if (p[2] === 'decide') return json(res, 200, await engine.decide(p[1], { approvalId: b.approvalId, approve: b.approve === true, comment: b.comment || '', by: b.by || 'Judge' }));
      if (p[2] === 'cancel') return json(res, 200, engine.cancel(p[1]));
      if (p[2] === 'delete') { engine.remove(p[1]); return json(res, 200, { deleted: true }); }
    }
    return json(res, 404, { error: 'Not found' });
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((e) => { if (!res.headersSent) json(res, e.status || (e.constructor.name === 'ToolError' ? 400 : 500), { error: e.status || e.constructor.name === 'ToolError' ? e.message : 'Something went wrong on our side.' }); if (!e.status && e.constructor.name !== 'ToolError') log(e.stack || e.message); });
  });
  const beat = setInterval(() => { for (const c of clients) c.res.write(': ping\n\n'); }, 15_000);
  beat.unref();
  return {
    server, notify,
    listen: (port, host = '127.0.0.1') => new Promise((ok, no) => { server.once('error', no); server.listen(port, host, () => ok(server.address().port)); }),
    close: () => new Promise((ok) => { clearInterval(beat); for (const c of clients) c.res.end(); clients.clear(); server.close(() => ok()); server.closeAllConnections?.(); }),
  };
}
module.exports = { createDesk, createServer, describe, inputFrom, extractText, when };
