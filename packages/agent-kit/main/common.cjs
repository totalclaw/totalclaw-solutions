/** Modules every workbench has: knowledge base, memory of the agent, agent settings, run monitor, audit. */
const { search, chunkText } = require('./kb.cjs');
const { ToolError } = require('./engine.cjs');
const { newId } = require('./desk.cjs');

const clip = (s, n) => (String(s).length > n ? `${String(s).slice(0, n)}…` : String(s));
/** Built-in entries plus what the user imported. */
const entriesOf = (builtin, ws) => [...builtin.map((e) => ({ ...e, off: (ws.kbOff || []).includes(e.id) })), ...(ws.kbDocs || []).flatMap((d) => d.chunks.map((c, i) => ({ id: `${d.id}-${i + 1}`, title: d.title, text: c, domain: d.domain, source: d.source || 'imported by the user', status: 'imported', doc: d.id, off: d.off })))];

function knowledge({ builtin, domains, title, icon = 'book' }) {
  return {
    key: 'kb', icon, label: (c) => title(c), group: (c) => c.t('资料与管理', 'Knowledge and control'),
    view(c, p) {
      const all = entriesOf(builtin(), c.ws), q = String(p.q || '').trim(), dom = p.domain || '';
      const hits = q ? search(all.map((e) => ({ ...e })), q, { k: 12, domain: dom || null }) : all.filter((e) => !dom || e.domain === dom).map((entry) => ({ entry }));
      const st = { confirmed: [c.t('官方页核对', 'official page read'), 'ok'], single: [c.t('单一来源', 'single source'), 'warn'], conflict: [c.t('来源不一', 'sources differ'), 'bad'], sample: [c.t('样例', 'sample'), 'mut'], imported: [c.t('自行导入', 'imported'), 'ac'] };
      return {
        title: title(c), desc: c.t('智能体只依据这里的资料作答，每句都能点回原文。可以导入自己的文件、停用某条、测试检索。', 'The agent answers from these entries only. Import files, switch entries off, test the search.'),
        blocks: [
          { type: 'kpis', items: [{ label: c.t('条目', 'Entries'), value: all.length }, { label: c.t('官方页核对', 'Official page read'), value: all.filter((e) => e.status === 'confirmed').length, tone: 'ok' }, { label: c.t('来源不一', 'Sources differ'), value: all.filter((e) => e.status === 'conflict').length, tone: 'warn' }, { label: c.t('自行导入', 'Imported'), value: (c.ws.kbDocs || []).length }] },
          { type: 'filter', params: { q, domain: dom }, fields: [{ key: 'q', label: c.t('检索测试', 'Search'), type: 'text', placeholder: c.t('像用户那样问一句', 'Ask like a user') }, { key: 'domain', label: c.t('板块', 'Area'), type: 'select', options: [['', c.t('全部', 'All')], ...domains(c)] }] },
          { type: 'table', title: q ? c.t(`命中 ${hits.length} 条`, `${hits.length} hits`) : c.t('全部条目', 'All entries'), columns: [{ key: 'id', label: '#' }, { key: 'title', label: c.t('标题', 'Title') }, { key: 'text', label: c.t('内容', 'Text') }, { key: 'source', label: c.t('出处', 'Source') }, { key: 'status', label: c.t('核对', 'Check') }, ...(q ? [{ key: 'score', label: c.t('得分', 'Score') }] : [])], rows: hits.slice(0, 80).map(({ entry: e, score }) => ({ id: e.id, off: e.off, cells: { id: e.id, title: e.title, text: clip(c.lang === 'zh' && e.zh ? e.zh : e.text, 150), source: e.url ? { text: clip(e.source, 46), href: e.url } : clip(e.source, 46), status: { tag: (st[e.status] || st.sample)[0], tone: (st[e.status] || st.sample)[1] }, score }, detail: { title: e.title, text: `${e.text}${e.zh ? `\n\n${e.zh}` : ''}`, source: e.source, url: e.url }, actions: [{ action: 'toggle', label: e.off ? c.t('启用', 'Use') : c.t('停用', 'Switch off'), payload: { id: e.doc || e.id } }] })) },
          { type: 'form', title: c.t('导入资料', 'Import'), action: 'add', submit: c.t('导入并切分', 'Import and split'), upload: 'text', fields: [{ key: 'title', label: c.t('标题', 'Title'), type: 'text', required: true }, { key: 'domain', label: c.t('板块', 'Area'), type: 'select', options: domains(c) }, { key: 'source', label: c.t('出处', 'Source'), type: 'text' }, { key: 'text', label: c.t('正文（可上传 Word / 文本）', 'Text (or upload Word / text)'), type: 'textarea', required: true }] },
          ...((c.ws.kbDocs || []).length ? [{ type: 'table', title: c.t('我导入的', 'My imports'), columns: [{ key: 't', label: c.t('标题', 'Title') }, { key: 'n', label: c.t('切片', 'Chunks') }, { key: 'd', label: c.t('日期', 'Date') }], rows: c.ws.kbDocs.map((d) => ({ id: d.id, cells: { t: d.title, n: d.chunks.length, d: d.date }, actions: [{ action: 'remove', label: c.t('删除', 'Delete'), payload: { id: d.id }, confirm: true }] })) }] : []),
        ],
      };
    },
    actions: {
      add: { fields: { title: { type: 'string', max: 120 }, domain: 'string', source: { type: 'string', required: false, max: 200 }, text: { type: 'string', max: 40000 } }, run(c, a) { const chunks = chunkText(a.text); if (!chunks.length) throw new ToolError('No text.'); c.ws.kbDocs = [...(c.ws.kbDocs || []), { id: newId(c.ws, 'U'), title: a.title, domain: a.domain, source: a.source || '', chunks, date: c.today }].slice(-30); return { toast: c.t(`已导入，切成 ${chunks.length} 段`, `Imported, ${chunks.length} chunks`) }; } },
      toggle: { fields: { id: 'string' }, run(c, a) { const d = (c.ws.kbDocs || []).find((x) => x.id === a.id); if (d) d.off = !d.off; else { const s = new Set(c.ws.kbOff || []); s.has(a.id) ? s.delete(a.id) : s.add(a.id); c.ws.kbOff = [...s]; } return { toast: c.t('已更新', 'Updated') }; } },
      remove: { fields: { id: 'string' }, run(c, a) { c.ws.kbDocs = (c.ws.kbDocs || []).filter((x) => x.id !== a.id); return { toast: c.t('已删除', 'Deleted') }; } },
    },
  };
}

function settings({ tools }) {
  return {
    key: 'settings', icon: 'gear', label: (c) => c.t('智能体设置', 'Agent settings'), group: (c) => c.t('资料与管理', 'Knowledge and control'),
    view(c) {
      const cfg = c.ws.config || {};
      return {
        title: c.t('智能体设置', 'Agent settings'), desc: c.t('可以停用工具、开关互审、调整步数上限、写补充要求。每次保存留一个版本，可回退。人工审批不能关。', 'Switch tools, second check, step limit, extra instructions. Every save is a version. Human approval cannot be switched off.'),
        blocks: [
          { type: 'form', title: c.t('运行', 'Running'), action: 'save', submit: c.t('保存为新版本', 'Save as a new version'), fields: [{ key: 'critic', label: c.t('复核智能体', 'Second-check agent'), type: 'checkbox', value: cfg.critic !== false }, { key: 'maxSteps', label: c.t('步数上限', 'Step limit'), type: 'number', value: cfg.maxSteps || 26, min: 8, max: 40 }, { key: 'extra', label: c.t('补充要求（不能放宽安全规则）', 'Extra instructions (cannot relax safety rules)'), type: 'textarea', value: cfg.extra || '' }] },
          { type: 'table', title: c.t('工具', 'Tools'), columns: [{ key: 'n', label: c.t('工具', 'Tool') }, { key: 'd', label: c.t('作用', 'What it does') }, { key: 'a', label: c.t('审批', 'Approval') }, { key: 's', label: c.t('状态', 'State') }], rows: tools().map((t) => { const off = (cfg.off || []).includes(t.name); return { id: t.name, cells: { n: t.name, d: c.lang === 'zh' ? t.zh || t.desc : clip(t.desc, 130), a: t.approval ? { tag: c.t('须审批', 'always'), tone: 'warn' } : '', s: { tag: off ? c.t('停用', 'off') : c.t('启用', 'on'), tone: off ? 'mut' : 'ok' } }, actions: t.core ? [] : [{ action: 'tool', label: off ? c.t('启用', 'Switch on') : c.t('停用', 'Switch off'), payload: { name: t.name } }] }; }) },
          ...((c.ws.versions || []).length ? [{ type: 'table', title: c.t('版本', 'Versions'), columns: [{ key: 'v', label: '#' }, { key: 'd', label: c.t('日期', 'Date') }, { key: 't', label: c.t('内容', 'Content') }], rows: [...c.ws.versions].reverse().map((v) => ({ id: v.id, cells: { v: v.id, d: v.date, t: `critic=${v.config.critic !== false}, steps=${v.config.maxSteps || 26}, off=${(v.config.off || []).length}${v.config.extra ? `, "${clip(v.config.extra, 60)}"` : ''}` }, actions: [{ action: 'restore', label: c.t('回退到此', 'Restore'), payload: { id: v.id } }] })) }] : []),
        ],
      };
    },
    actions: {
      save: { fields: { critic: 'boolean', maxSteps: { type: 'integer', min: 8, max: 40 }, extra: { type: 'string', max: 800, required: false } }, run(c, a) { c.ws.config = { ...(c.ws.config || {}), critic: a.critic, maxSteps: a.maxSteps, extra: a.extra || '' }; c.ws.versions = [...(c.ws.versions || []), { id: newId(c.ws, 'v'), date: `${c.today} ${c.time}`, config: JSON.parse(JSON.stringify(c.ws.config)) }].slice(-20); return { toast: c.t('已保存', 'Saved') }; } },
      tool: { fields: { name: 'string' }, run(c, a) { const t = tools().find((x) => x.name === a.name); if (!t || t.core) throw new ToolError(c.t('这个工具不能停用', 'This tool cannot be switched off')); const s = new Set(c.ws.config?.off || []); s.has(a.name) ? s.delete(a.name) : s.add(a.name); c.ws.config = { ...(c.ws.config || {}), off: [...s] }; return { toast: c.t('已更新', 'Updated') }; } },
      restore: { fields: { id: 'string' }, run(c, a) { const v = (c.ws.versions || []).find((x) => x.id === a.id); if (!v) throw new ToolError('No such version.'); c.ws.config = JSON.parse(JSON.stringify(v.config)); return { toast: c.t('已回退', 'Restored') }; } },
    },
  };
}

function monitor() {
  return {
    key: 'monitor', icon: 'pulse', label: (c) => c.t('运行监控', 'Run monitor'), group: (c) => c.t('资料与管理', 'Knowledge and control'),
    view(c, p) {
      const list = c.runs().slice(0, 60), full = list.map((r) => c.run(r.id)).filter(Boolean);
      const steps = full.flatMap((r) => r.steps), by = {};
      for (const s of steps) { const b = (by[s.tool] ||= { n: 0, bad: 0, ms: 0 }); b.n++; if (!s.ok) b.bad++; b.ms += s.ms || 0; }
      const r = p.id && c.run(p.id);
      return {
        title: c.t('运行监控与审计', 'Run monitor and audit'), desc: c.t('每次运行的步骤、拦截、审批和互审都在这里；日志带哈希链，可下载核验。', 'Steps, blocks, approvals and second checks of every run; logs are hash-chained.'),
        blocks: [
          { type: 'kpis', items: [{ label: c.t('运行', 'Runs'), value: full.length }, { label: c.t('人工决定', 'Human decisions'), value: full.reduce((n, x) => n + x.approvals.length, 0) }, { label: c.t('被规则拦下', 'Blocked by rules'), value: steps.filter((s) => !s.ok && !s.rejected && !s.review).length, tone: 'warn' }, { label: c.t('互审退回', 'Sent back by second check'), value: full.reduce((n, x) => n + (x.reviews || []).filter((y) => y.bounced).length, 0) }, { label: c.t('自己发起', 'Started by itself'), value: full.filter((x) => x.trigger).length }] },
          ...(Object.keys(by).length ? [{ type: 'bars', title: c.t('工具使用', 'Tool use'), items: Object.entries(by).sort((a, b) => b[1].n - a[1].n).slice(0, 12).map(([k, v]) => ({ label: k, value: v.n, note: v.bad ? c.t(`拦下 ${v.bad}`, `${v.bad} blocked`) : '' })) }] : []),
          { type: 'table', title: c.t('运行记录', 'Runs'), columns: [{ key: 't', label: c.t('时间', 'Time') }, { key: 'x', label: c.t('内容', 'Input') }, { key: 's', label: c.t('结果', 'Result') }, { key: 'n', label: c.t('步数', 'Steps') }], rows: list.map((x) => ({ id: x.id, cells: { t: x.createdAt.slice(0, 16).replace('T', ' '), x: clip(x.title, 70), s: { tag: x.status, tone: { done: 'ok', escalated: 'bad', needs_info: 'warn' }[x.status] || 'mut' }, n: x.steps }, go: { key: 'monitor', params: { id: x.id } } })), empty: c.t('还没有运行', 'No runs yet') },
          ...(r ? [{ type: 'table', title: c.t('审计链', 'Audit chain'), columns: [{ key: 'n', label: '#' }, { key: 'at', label: c.t('时间', 'Time') }, { key: 'ty', label: c.t('事件', 'Event') }, { key: 'd', label: c.t('内容', 'Data') }, { key: 'h', label: 'hash' }], rows: r.audit.map((e) => ({ id: String(e.n), cells: { n: e.n, at: e.at.slice(11, 19), ty: e.type, d: clip(JSON.stringify(e.data), 140), h: e.hash.slice(0, 10) } })) }] : []),
        ],
      };
    },
    actions: {},
  };
}
module.exports = { knowledge, settings, monitor, entriesOf, clip };
