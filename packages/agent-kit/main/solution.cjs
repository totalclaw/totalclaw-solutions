/** Binds one agent to the TotalClaw host (hostApi 2) and, on request, opens the judge web page from the same process. */
const { join } = require('node:path');
const { readFileSync, existsSync, writeFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
const os = require('node:os');
const { createEngine, verifyAudit } = require('./engine.cjs');
const { fileStore } = require('./store.cjs');
const { fromTextFn } = require('./llm.cjs');
const { createDesk, createServer, describe, inputFrom, extractText, when } = require('./server.cjs');

function bind({ agent, dataDir, hostLlm, saveDialog }) {
  let web = null, llmOverride = null;
  return {
    hostApi: 2,
    __setLlmForTests(fn) { llmOverride = fn; },
    activate(ctx) {
      const host = hostLlm(ctx);
      const llm = fromTextFn(async (prompt) => {
        const fn = llmOverride || host;
        if (!fn) throw new Error('no model channel');
        return fn(prompt);
      });
      const store = fileStore(ctx.dataPath(`${dataDir}/runs`));
      store.sweep();
      const engine = createEngine({ agent, llm, store, emit: (id, run) => { ctx.emit('run', { id }); if (web) web.notify(agent.id, id, run); } });
      engine.resumeAll();
      const desk = agent.desk ? createDesk({ agent, engine, store }) : null;
      const evalReport = () => { const f = ctx.packagePath('resources/eval-report.json'); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };
      const ME = 'desktop';
      const own = (id) => { const r = engine.get(id); if (!r) throw new Error('Run not found.'); return r; };
      ctx.handle('meta', () => describe(agent, { evalReport: evalReport(), web: false }));
      ctx.handle('runs', () => engine.list(ME));
      ctx.handle('run', (p) => own(p.id));
      ctx.handle('start', (p) => engine.start({ ...inputFrom(agent, p || {}), owner: ME }));
      ctx.handle('decide', (p) => engine.decide(p.id, { approvalId: p.approvalId, approve: p.approve === true, comment: p.comment || '', by: p.by || 'Desktop user' }));
      const at = (p) => when(new Map(Object.entries(p || {})));
      ctx.handle('workspace', (p) => engine.workspace(ME, at(p)));
      ctx.handle('due', (p) => engine.startDue(ME, String(p.id || ''), { ...at(p), lang: ['ar', 'zh'].includes(p.lang) ? p.lang : 'en' }));
      const full = (p) => ({ ...at(p), lang: ['ar', 'zh'].includes(p?.lang) ? p.lang : 'en' });
      ctx.handle('nav', (p) => desk.nav(ME, full(p)));
      ctx.handle('view', (p) => desk.view(ME, String(p.key), p.params, full(p)));
      ctx.handle('act', (p) => desk.act(ME, String(p.key), String(p.action), p.payload, full(p)));
      ctx.handle('saveFile', async (p) => { const path = await saveDialog(String(p.name)); if (!path) return { saved: false }; writeFileSync(path, Buffer.from(String(p.base64), 'base64')); return { saved: true, path }; });
      ctx.handle('forget', () => { engine.forget(ME); return true; });
      ctx.handle('extract', (p) => ({ text: extractText(p.name, p.base64) }));
      ctx.handle('cancel', (p) => engine.cancel(p.id));
      ctx.handle('delete', (p) => { engine.remove(p.id); return true; });
      ctx.handle('export', async (p) => {
        const raw = engine.raw(p.id);
        if (!raw) throw new Error('Run not found.');
        let name, buf;
        if (p.file) { const f = engine.file(p.id, p.file); if (!f) throw new Error('Not found'); name = p.file; buf = Buffer.from(f.base64, 'base64'); }
        else { const { vault, seen, owner, files, ...safe } = raw; name = `${agent.id}-run-log.json`; buf = Buffer.from(JSON.stringify({ ...safe, auditCheck: verifyAudit(raw) }, null, 2)); }
        const path = await saveDialog(name);
        if (!path) return { saved: false };
        writeFileSync(path, buf);
        return { saved: true, path };
      });
      ctx.handle('web.status', () => (web ? web.info : { running: false }));
      ctx.handle('web.start', async () => {
        if (web) return web.info;
        const code = randomBytes(4).toString('hex');
        const srv = createServer({ hosts: { [agent.id]: { engine, desk, evalReport } }, code, webDir: join(__dirname, '../../renderer/kit'), log: (m) => ctx.log.warn(m) });
        let port = null;
        for (let p = 8310; p < 8330 && port === null; p++) try { port = await srv.listen(p, '0.0.0.0'); } catch (e) { if (e.code !== 'EADDRINUSE') throw e; }
        if (port === null) throw new Error('No free port');
        const addrs = Object.values(os.networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal && !/^(169\.254|198\.1[89])\./.test(a.address)).map((a) => a.address);
        web = { ...srv, info: { running: true, code, urls: ['127.0.0.1', ...addrs].map((h) => `http://${h}:${port}/${agent.id}/`) } };
        return web.info;
      });
      ctx.handle('web.stop', async () => { if (web) { await web.close(); web = null; } return { running: false }; });
    },
    async deactivate() { if (web) { await web.close(); web = null; } },
  };
}
module.exports = { bind };
