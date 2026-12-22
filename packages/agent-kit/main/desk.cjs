/**
 * The workbench around the agent: modules with their own data, forms, boards and calendars.
 * Views are plain data (blocks); the page only draws them. Every change goes through an action that is validated here.
 * agent.desk = { seed(), modules: [{ key, label, icon, group?, badge?, view(c), actions: { name: { fields, run(c, payload) } } }] }
 */
const { validate } = require('./schema.cjs');
const { ToolError } = require('./engine.cjs');

function createDesk({ agent, engine, store }) {
  const mods = agent.desk ? agent.desk.modules : [];
  const read = (owner) => store.wsRead(owner) || (agent.desk?.seed ? agent.desk.seed() : {});
  const ctx = (owner, at) => {
    const ws = read(owner);
    agent.bind?.(ws);
    const zh = at.lang === 'zh';
    return { ws, today: at.today, time: at.time, lang: at.lang, t: (z, e) => (zh ? z : e), runs: () => engine.list(owner), run: (id) => { const r = engine.get(id); return r && r.owner === owner ? r : null; }, due: engine.workspace(owner, at).due };
  };
  const mod = (key) => { const m = mods.find((x) => x.key === key); if (!m) throw new ToolError('Unknown module.'); return m; };
  return {
    nav(owner, at) { const c = ctx(owner, at); return mods.map((m) => ({ key: m.key, label: m.label(c), icon: m.icon, group: m.group ? m.group(c) : null, badge: m.badge ? m.badge(c) || 0 : 0 })); },
    view(owner, key, params, at) { const c = ctx(owner, at); return { key, params: params || {}, ...mod(key).view(c, params || {}) }; },
    act(owner, key, name, payload, at) {
      const a = mod(key).actions?.[name];
      if (!a) throw new ToolError('Unknown action.');
      const c = ctx(owner, at);
      const { value, errors } = validate(payload || {}, a.fields || {});
      if (errors.length) throw new ToolError(errors.slice(0, 4).join('; '));
      const out = a.run(c, value) || {};
      store.wsWrite(owner, c.ws);
      return out; // { toast, go: {key, params}, start: {text, scenario}, file: {name, mime, base64} }
    },
  };
}
const id = (ws, p) => { ws.seq = (ws.seq || 0) + 1; return `${p}${ws.seq}`; };
const file = (name, mime, content) => ({ name, mime, base64: Buffer.from(content).toString('base64') });
module.exports = { createDesk, newId: id, file };
