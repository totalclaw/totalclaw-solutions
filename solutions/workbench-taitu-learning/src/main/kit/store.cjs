const { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, readdirSync, rmSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const ID = /^[0-9a-f-]{36}$/;
const wsName = (owner) => `ws-${createHash('sha256').update(String(owner)).digest('hex').slice(0, 24)}.mem`;

/** One JSON file per run. Runs older than ttlDays are removed. */
function fileStore(dir, { ttlDays = 30 } = {}) {
  mkdirSync(dir, { recursive: true });
  const p = (id) => { if (!ID.test(id)) throw new Error('bad id'); return join(dir, `${id}.json`); };
  const read = (id) => { try { return JSON.parse(readFileSync(p(id), 'utf8')); } catch { return null; } };
  return {
    read,
    write(id, v) { const f = p(id); writeFileSync(`${f}.tmp`, JSON.stringify(v)); renameSync(`${f}.tmp`, f); },
    remove(id) { if (existsSync(p(id))) rmSync(p(id)); },
    list() { return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => read(f.slice(0, -5))).filter(Boolean); },
    wsRead(owner) { try { return JSON.parse(readFileSync(join(dir, wsName(owner)), 'utf8')); } catch { return null; } },
    wsWrite(owner, v) { const f = join(dir, wsName(owner)); writeFileSync(`${f}.tmp`, JSON.stringify(v)); renameSync(`${f}.tmp`, f); },
    wsRemove(owner) { const f = join(dir, wsName(owner)); if (existsSync(f)) rmSync(f); },
    sweep() { for (const f of readdirSync(dir)) if (/\.(json|mem)$/.test(f) && Date.now() - statSync(join(dir, f)).mtimeMs > ttlDays * 864e5) rmSync(join(dir, f)); },
  };
}
function memoryStore() {
  const m = new Map();
  const w = new Map();
  return { wsRead: (o) => (w.has(o) ? JSON.parse(w.get(o)) : null), wsWrite: (o, v) => w.set(o, JSON.stringify(v)), wsRemove: (o) => w.delete(o), read: (id) => m.get(id) || null, write: (id, v) => m.set(id, v), remove: (id) => m.delete(id), list: () => [...m.values()], sweep() {} };
}
module.exports = { fileStore, memoryStore };
