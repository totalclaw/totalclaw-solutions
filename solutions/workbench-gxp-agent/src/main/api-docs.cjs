/**
 * 文档智能体 · 模板 · 受控记录（生命周期、导出）的动作（URS-F-01～16、F-24、F-28/29、F-30、F-32）。
 */
const G = require('./gen.cjs');
const K = require('./kb.cjs');
const RG = require('./regs.cjs');
const { ingest, parseStored } = require('./ingest.cjs');
const { tableFacts, addNumber, trend, trendFactsText } = require('./stats.cjs');
const { docxParagraphs } = require('./docText.cjs');
const { buildRevisedDocx } = require('./docx.cjs');
const { buildControlledDocx, aiNotice } = require('./gxpDocx.cjs');
const TD = require('./tplDocx.cjs');
const { readFileSync } = require('node:fs');
const { readJson, writeJsonAtomic, newId, STATUS_LABEL, aiUsed } = require('./core.cjs');
const { agentToSkill } = require('./hostapi.cjs');

const INPUT_TYPES = new Set(['text', 'textarea', 'files', 'tables', 'kbdoc']);

module.exports = function registerDocs(env) {
  const { h, P, pkg, log, records, llmJson, kbIndex, kbParas, kbDoc, hostApi, settings } = env;
  env.exporters = env.exporters || {};

  // ───────── 智能体与模板 ─────────

  const builtin = () => pkg('resources/agents.json')?.items || [];
  const store = () => readJson(P('agents.json'), { templates: {}, custom: [] });
  const saveStore = (s) => writeJsonAtomic(P('agents.json'), s);

  /** 智能体 = 定义 + 选定模板版本（内置为第 1 版，另存依次 +1） */
  function resolveAgent(id, version = null) {
    const s = store();
    const base = builtin().find((a) => a.id === id) || s.custom.find((a) => a.id === id);
    if (!base) throw new Error('没有这个智能体');
    const vs = s.templates[id] || [];
    const pick = version && version > 1 ? vs[version - 2] : version === 1 ? null : vs[vs.length - 1];
    const tv = pick ? vs.indexOf(pick) + 2 : 1;
    return { ...base, ...(pick ? { sections: pick.sections, rules: pick.rules, header: pick.header || base.header, templateDocx: pick.docx || null } : { templateDocx: null }), templateVersion: tv, templateVersions: vs.length + 1, custom: !builtin().some((a) => a.id === id) };
  }
  env.resolveAgent = resolveAgent;

  h('agents.list', () => env.agentsList());
  env.agentsList = () => {
    const s = store();
    return [...builtin(), ...s.custom].map((a) => {
      const r = resolveAgent(a.id);
      return { id: a.id, name: a.name, group: a.group || '自建智能体', urs: a.urs || [], description: a.description || '', docType: a.docType || '', templateVersion: r.templateVersion, custom: r.custom };
    });
  };
  h('agents.get', (p) => {
    const a = resolveAgent(p?.id, p?.version || null);
    const vs = store().templates[a.id] || [];
    return { ...a, history: [{ version: 1, note: a.custom ? '创建' : '内置模板', savedAt: null, savedBy: '' }, ...vs.map((v, i) => ({ version: i + 2, note: v.note || '', savedAt: v.savedAt, savedBy: v.savedBy }))] };
  });

  const cleanSections = (list) =>
    (Array.isArray(list) ? list : [])
      .map((s, i) => ({
        key: String(s.key || `s${i + 1}`).replace(/[^\w-]/g, '').slice(0, 30) || `s${i + 1}`,
        title: String(s.title || '').trim().slice(0, 60),
        kind: s.kind === 'table' ? 'table' : 'text',
        columns: s.kind === 'table' ? (Array.isArray(s.columns) ? s.columns : String(s.columns || '').split(/[,，|｜]/)).map((c) => String(c).trim()).filter(Boolean).slice(0, 8) : undefined,
        guide: String(s.guide || '').slice(0, 400),
      }))
      .filter((s) => s.title && (s.kind !== 'table' || s.columns.length));

  /** 模板另存为新版本（受控：旧版本保留，记录里写所用版本号） */
  h('template.save', (p) => {
    const a = resolveAgent(p?.agentId);
    const sections = cleanSections(p.sections);
    if (!sections.length && !a.upgrade) throw new Error('模板至少要有一个章节');
    if (new Set(sections.map((s) => s.key)).size !== sections.length) throw new Error('章节 key 不能重复');
    const rules = (Array.isArray(p.rules) ? p.rules : String(p.rules || '').split('\n')).map((x) => String(x).trim()).filter(Boolean).slice(0, 20);
    const s = store();
    const vs = s.templates[a.id] || [];
    if (!String(p.note || '').trim()) throw new Error('请填写本次模板修订说明');
    // 公司模板文件（docx）：本次上传的为准，否则沿用上一版的模板文件
    const docx = p.docx && p.docx.rel ? { name: String(p.docx.name), sha256: String(p.docx.sha256), rel: String(p.docx.rel) } : p.dropDocx ? null : vs.length ? vs[vs.length - 1].docx || null : null;
    vs.push({ sections, rules, docx, note: String(p.note).slice(0, 200), savedAt: Date.now(), savedBy: env.who() });
    s.templates[a.id] = vs;
    saveStore(s);
    log('template.save', { type: 'template', id: a.id, title: `${a.name} 模板 V${vs.length + 1}` }, { before: { version: a.templateVersion }, after: { version: vs.length + 1, sections: sections.map((x) => x.title), docx: docx ? `${docx.name} ${docx.sha256.slice(0, 12)}` : null }, reason: p.note });
    return resolveAgent(a.id);
  });

  /** 从公司现行模板（docx）识别章节结构，供确认后另存 */
  h('template.fromDocx', async (p) => {
    const f = await ingest(env, p?.file);
    if (f.ext !== '.docx') throw new Error('请上传 docx 模板');
    const heads = f.paras.filter((x) => /^\s*(\d{1,2}|[一二三四五六七八九十]{1,3})[\s.、．]\s*[一-鿿]/.test(x.text) && !/^\s*\d+\.\d/.test(x.text) && x.text.length <= 30);
    const meta = K.detectMeta(f.paras, f.name);
    const placeholders = TD.scanPlaceholders(readFileSync(env.dataPath(f.rel)));
    return { fileName: f.name, ref: { name: f.name, sha256: f.sha256, rel: f.rel }, placeholders, meta, sections: heads.filter((x) => !/\{\{/.test(x.text)).map((x, i) => ({ key: `s${i + 1}`, title: x.text.trim(), kind: 'text', guide: '' })) };
  });

  h('agents.saveCustom', (p) => {
    const a = p?.agent || {};
    const name = String(a.name || '').trim();
    if (!name) throw new Error('请填写智能体名称');
    const inputs = (Array.isArray(a.inputs) ? a.inputs : [])
      .map((x, i) => ({ key: String(x.key || `in${i + 1}`).replace(/[^\w-]/g, '') || `in${i + 1}`, label: String(x.label || '').trim().slice(0, 40), type: INPUT_TYPES.has(x.type) ? x.type : 'textarea', required: !!x.required, hint: String(x.hint || '').slice(0, 100) }))
      .filter((x) => x.label);
    if (!inputs.length) throw new Error('至少要有一个输入项');
    const sections = cleanSections(a.sections);
    if (!sections.length) throw new Error('至少要有一个章节');
    const s = store();
    const old = a.id ? s.custom.find((x) => x.id === a.id) : null;
    const def = { id: old ? old.id : `c-${newId('ag').slice(3)}`, name: name.slice(0, 40), group: '自建智能体', urs: ['URS-F-32'], docType: String(a.docType || '其他').slice(0, 20), numberHint: String(a.numberHint || '').slice(0, 40), description: String(a.description || '').slice(0, 300), inputs, sections, rules: (Array.isArray(a.rules) ? a.rules : String(a.rules || '').split('\n')).map((x) => String(x).trim()).filter(Boolean).slice(0, 20), useRegs: !!a.useRegs, useCriteria: !!a.useCriteria, createdBy: old ? old.createdBy : env.who(), createdAt: old ? old.createdAt : Date.now() };
    if (old) {
      // 已有的自建智能体：结构改动走模板新版本
      s.custom = s.custom.map((x) => (x.id === old.id ? { ...def, sections: old.sections, rules: old.rules } : x));
      const vs = s.templates[def.id] || [];
      vs.push({ sections: def.sections, rules: def.rules, note: '编辑自建智能体', savedAt: Date.now(), savedBy: env.who() });
      s.templates[def.id] = vs;
    } else s.custom.push(def);
    saveStore(s);
    log(old ? 'agent.update' : 'agent.create', { type: 'agent', id: def.id, title: def.name }, { after: { inputs: inputs.length, sections: sections.length } });
    return resolveAgent(def.id);
  });
  h('agents.removeCustom', (p) => {
    const s = store();
    const a = s.custom.find((x) => x.id === p?.id);
    if (!a) throw new Error('只能删除自建智能体');
    s.custom = s.custom.filter((x) => x.id !== a.id);
    saveStore(s);
    log('agent.remove', { type: 'agent', id: a.id, title: a.name }, { reason: p.reason || null });
    return { ok: true };
  });

  // ── 智能体 → App 技能（F-32） ──
  h('agents.appSkills', async () => {
    try {
      return { available: true, ...(await hostApi.listSkills()) };
    } catch (e) {
      return { available: false, reason: e.message, skills: [] };
    }
  });
  h('agents.publishSkill', async (p) => {
    const a = resolveAgent(p?.id);
    const content = agentToSkill(a);
    const r = await hostApi.publishSkill({ name: `gxp-${a.id}`, content });
    log('agent.publishSkill', { type: 'agent', id: a.id, title: a.name }, { detail: { skill: `gxp-${a.id}`, templateVersion: a.templateVersion } });
    return { ok: true, skill: `gxp-${a.id}`, result: r };
  });
  h('agents.skillPreview', (p) => agentToSkill(resolveAgent(p?.id)));

  // ───────── 生成 ─────────

  const textInputs = (agent, form) => agent.inputs.filter((i) => (i.type === 'text' || i.type === 'textarea') && String(form[i.key] || '').trim());

  /** 组装资料（重新生成时从已存文件重新解析） */
  async function buildContext(agent, gi) {
    const sources = [];
    const inputs = [];
    const add = (name, paras, extra = {}) => sources.push({ sid: `S${sources.length + 1}`, name, paras, ...extra });
    const fileRefs = [];
    for (const f of gi.files || []) {
      const parsed = f.rel ? await parseStored(env, f) : await ingest(env, f);
      fileRefs.push({ name: parsed.name, sha256: parsed.sha256, rel: parsed.rel });
      inputs.push({ name: parsed.name, sha256: parsed.sha256 });
      add(parsed.name, parsed.paras);
    }
    const tableRefs = [];
    let facts = '';
    const numbers = new Set();
    for (const f0 of gi.tables || []) {
      const f = f0.datasetId ? env.datasetRef(f0.datasetId) : f0;
      const parsed = f.rel ? await parseStored(env, f) : await ingest(env, f);
      if (!parsed.isTable) throw new Error(`「${parsed.name}」不是表格（xlsx / csv）`);
      tableRefs.push({ name: parsed.name, sha256: parsed.sha256, rel: parsed.rel });
      inputs.push({ name: parsed.name, sha256: parsed.sha256 });
      const tf = tableFacts(parsed.sheets, parsed.name);
      facts += `${tf.text}\n`;
      for (const n of tf.numbers) numbers.add(n);
      // 回顾类报告：数值指标自动做趋势分析（控制限、连续同侧 / 升降、超标），结果并入数据汇总
      if (['pqr', 'utility-review', 'supplier-review'].includes(agent.id)) {
        for (const sh of parsed.sheets) {
          try {
            const tr = trend(sh.rows, {});
            facts += `${trendFactsText(tr, `${parsed.name}/${sh.name}`)}\n`;
            for (const m of tr.metrics) [m.n, m.mean, m.sd, m.min, m.max, m.ucl, m.lcl, m.cpk, m.outControl.length, m.oos.length].forEach((v) => addNumber(numbers, v));
          } catch {
            /* 没有数值列的表不做趋势 */
          }
        }
      }
      add(parsed.name, parsed.paras);
    }
    const kbIds = [...new Set([...(gi.kbDocIds || []), ...(gi.form?.baseDoc ? [gi.form.baseDoc] : [])])];
    for (const id of gi.kbDocIds || []) {
      const d = kbDoc(id);
      if (!d) continue;
      inputs.push({ name: d.fileName, sha256: d.sha256, kbDocId: d.id });
      add(`${d.title}${d.number ? `（${d.number} 第${d.version || '?'}版）` : ''}`, kbParas(d.id) || [], { docId: d.id });
    }
    const ti = textInputs(agent, gi.form || {});
    if (ti.length) add('填写内容', ti.map((i, k) => ({ i: k, page: null, text: `${i.label}：${String(gi.form[i.key]).trim()}` })));
    // 允许出现的数字：数据汇总 + 资料原文 + 填写内容
    if (gi.tables?.length || agent.special === 'summary') {
      for (const s of sources) for (const p of s.paras) for (const n of G.numbersIn(p.text)) addNumber(numbers, Number(n));
    }
    const query = `${agent.name} ${ti.map((i) => gi.form[i.key]).join(' ')}`;
    // 法规
    let regs = [];
    if (agent.useRegs || (gi.regIds && gi.regIds.length)) {
      regs = RG.pickClauses(env.regsAll(gi.regIds), query, 20).map((c, i) => ({ ...c, rid: `R${i + 1}` }));
    }
    // 可接受标准
    let criteria = [];
    if (agent.useCriteria) {
      const all = env.critAll().filter((c) => c.status === 'active');
      criteria = K.bm25(all.map((c) => ({ ...c, key: c.id, title: `${c.project} ${c.test}`, text: c.criterion })), query, { k: 15 }).map((c, i) => ({ ...c, kid: `K${i + 1}`, basisText: (c.basis || []).map((b) => (b.kind === 'reg' ? `${b.regName || ''}${b.no || ''}` : b.kind === 'kb' ? b.docTitle || '知识库文件' : b.text || '')).join('；') }));
    }
    // 历史生效文件范例（F-06：清单写进 trace）
    const exemplars = [];
    if (gi.useExemplars !== false && agent.docType) {
      for (const d of kbIndex().docs.filter((x) => x.docType === agent.docType && x.status === '生效' && !kbIds.includes(x.id)).slice(0, 2)) {
        exemplars.push({ docId: d.id, title: d.title, number: d.number, version: d.version, sha256: d.sha256, text: (kbParas(d.id) || []).map((x) => x.text).join('\n').slice(0, 1800) });
      }
    }
    return { sources, inputs, fileRefs, tableRefs, facts: facts.trim(), numbers, regs, criteria, exemplars, query };
  }

  const checkerFor = (c) =>
    G.makeCiteChecker({
      srcMap: new Map(c.sources.map((s) => [s.sid, s])),
      regMap: new Map(c.regs.map((r) => [r.rid, { regId: r.regId, regName: r.regName, version: r.version, no: r.no, text: r.text }])),
      critMap: new Map(c.criteria.map((k) => [k.kid, k])),
    });

  const headerOf = (agent, gi, version) => ({ company: settings().company || '', title: String(gi.header?.title || gi.form?.subject || gi.form?.title || agent.name).slice(0, 80), number: String(gi.header?.number || '').slice(0, 40), version: String(gi.header?.version || String(version).padStart(2, '0')), effectiveDate: String(gi.header?.effectiveDate || '') });

  function genInputOf(p, ctxRefs, prev = {}) {
    return { form: p.form || prev.form || {}, files: ctxRefs.fileRefs, tables: ctxRefs.tableRefs, kbDocIds: p.kbDocIds || prev.kbDocIds || [], regIds: p.regIds || prev.regIds || [], useExemplars: p.useExemplars !== undefined ? p.useExemplars !== false : prev.useExemplars !== false, header: p.header || prev.header || {} };
  }

  async function runDraft(agent, gi, { baselineRec = null, onlyKeys = null, instruction = '' } = {}) {
    for (const i of agent.inputs) {
      if (!i.required) continue;
      const v = gi.form?.[i.key];
      if (i.type === 'files' && !(gi.files || []).length && !(gi.kbDocIds || []).length) throw new Error(`请提供：${i.label}`);
      if (i.type === 'tables' && !(gi.tables || []).length) throw new Error(`请提供：${i.label}`);
      if ((i.type === 'text' || i.type === 'textarea' || i.type === 'kbdoc') && !String(v || '').trim()) throw new Error(`请填写：${i.label}`);
    }
    // 分步执行并留痕：每一步的耗时与结果写进 trace.steps；出错时中断并记审计（转人工），不自动补写内容
    const steps = [];
    const step = async (name, fn, info) => {
      const t0 = Date.now();
      try {
        const out = await fn();
        steps.push({ step: name, ok: true, ms: Date.now() - t0, ...(info ? info(out) : {}) });
        return out;
      } catch (e) {
        steps.push({ step: name, ok: false, ms: Date.now() - t0, error: e.message });
        log('doc.generate.fail', { type: 'agent', id: agent.id, title: agent.name }, { detail: { steps } , reason: `第 ${steps.length} 步「${name}」失败：${e.message}` });
        throw new Error(`第 ${steps.length} 步「${name}」失败，已中断转人工：${e.message}`);
      }
    };
    const c = await step('组装资料（输入文件 / 知识库 / 数据汇总 / 法规 / 范例）', () => buildContext(agent, gi), (x) => ({ info: `资料 ${x.sources.length} 份，法规条款 ${x.regs.length}，范例 ${x.exemplars.length}` }));
    const sources = G.fitSources(c.sources, c.query);
    const baseline = baselineRec ? { version: baselineRec.version, sections: (baselineRec.content.sections || []).map((s) => ({ key: s.key, title: s.title, text: G.sectionText(s) })) } : null;
    const prompt = G.draftPrompt({ agent, form: gi.form || {}, sources, regs: c.regs, criteria: c.criteria, facts: c.facts, exemplars: c.exemplars, baseline, onlyKeys, instruction });
    const r = await step('起草（模型）', () => llmJson(prompt), (x) => ({ info: `${x.model || ''}${x.retried ? '，格式出错已自动重试一次' : ''}${x.masked ? '，已脱敏' : ''}` }));
    const allowedNumbers = settings().numberCheck !== false && (c.facts || agent.special === 'summary') ? c.numbers : null;
    const res = await step('出处核对与数字核对（程序）', () => G.normalizeDraft(r.data, { agent, check: checkerFor(c), allowedNumbers, settings: settings(), prevSections: baselineRec ? baselineRec.content.sections : null, onlyKeys }), (x) => ({ info: `已核实出处 ${x.stats.cites}，未核实 ${x.stats.unverified}，数字未找到 ${x.stats.numberIssues}，待确认 ${x.stats.placeholders}` }));
    const trace = { model: r.model, promptSha256: r.promptSha256, masked: r.masked, maskStats: r.maskStats, retried: r.retried, steps, templateVersion: agent.templateVersion, exemplars: c.exemplars.map(({ text, ...x }) => x), regsUsed: [...new Map(c.regs.map((x) => [x.regId, { id: x.regId, name: x.regName, version: x.version }])).values()], criteriaUsed: c.criteria.length, sources: sources.map((s) => ({ sid: s.sid, name: s.name, partial: s.partial })), stats: res.stats };
    return { c, res, trace };
  }

  /** 文件优化升版：以知识库现行文件为基线逐段修改 */
  async function runUpgrade(agent, gi) {
    const base = kbDoc(gi.form?.baseDoc);
    if (!base) throw new Error('请从知识库选择现行文件');
    if (!String(gi.form?.points || '').trim()) throw new Error('请填写升版原因与要求');
    const baseParas = kbParas(base.id) || [];
    const c = await buildContext(agent, { ...gi, kbDocIds: (gi.kbDocIds || []).filter((x) => x !== base.id) });
    const sources = G.fitSources(c.sources, `${gi.form.points} ${base.title}`);
    const regs = RG.pickClauses(env.regsAll(gi.regIds), `${gi.form.points} ${base.title}`, gi.regIds?.length ? 15 : 0).map((x, i) => ({ ...x, rid: `R${i + 1}` }));
    const prompt = G.upgradePrompt({ baseParas: baseParas.slice(0, 600), form: gi.form, sources, regs });
    const r = await llmJson(prompt);
    const check = G.makeCiteChecker({ srcMap: new Map(c.sources.map((s) => [s.sid, s])), regMap: new Map(regs.map((x) => [x.rid, { regId: x.regId, regName: x.regName, version: x.version, no: x.no, text: x.text }])) });
    const up = G.normalizeUpgrade(r.data, baseParas, check);
    const newParas = G.applyUpgrade(baseParas, up.edits);
    const content = { mode: 'upgrade', baseDoc: { id: base.id, title: base.title, number: base.number, version: base.version, sha256: base.sha256 }, baseParas, edits: up.edits, summary: up.summary, newParas, metrics: G.upgradeMetrics(baseParas, up.edits, newParas) };
    const inputs = [{ name: base.fileName, sha256: base.sha256, kbDocId: base.id }, ...c.inputs];
    const trace = { model: r.model, promptSha256: r.promptSha256, masked: r.masked, templateVersion: agent.templateVersion, droppedEdits: up.dropped, regsUsed: regs.map((x) => ({ id: x.regId, name: x.regName, no: x.no })) };
    return { content, inputs, trace, c };
  }

  h('doc.generate', async (p) => {
    // 周期性升版（F-29）：把新数据生成进已升版的草稿，以上一版为基线
    if (p?.intoId) {
      const rec = records.get(p.intoId);
      if (rec.status !== 'draft') throw new Error('只有草稿可以重新生成');
      const agent = env.resolveAgent(rec.agentId);
      const prev = rec.prevId ? records.get(rec.prevId) : null;
      const old = rec.content.genInput || {};
      const gi0 = { ...old, form: { ...(old.form || {}), ...(p.form || {}) }, files: [...(old.files || []), ...(p.files || [])], tables: p.tables && p.tables.length ? p.tables : old.tables || [], kbDocIds: [...new Set([...(old.kbDocIds || []), ...(p.kbDocIds || [])])] }; // 重新生成时补充的知识库资料并入上一版的
      const { c, res, trace } = await runDraft(agent, gi0, { baselineRec: prev });
      return records.update(rec.id, (r) => {
        r.content = { ...r.content, agentId: agent.id, agentName: agent.name, templateVersion: agent.templateVersion, genInput: genInputOf(gi0, c, old), sections: res.sections, openQuestions: res.openQuestions, stats: res.stats, extra: res.extra, changes: res.changes };
        r.inputs = c.inputs;
        r.trace = { ...r.trace, ...trace, regeneratedAt: new Date().toISOString() };
        r.pending = docPending(r.content);
      }, { action: 'doc.generate', detail: { baselineVersion: prev ? prev.version : null, model: trace.model, promptSha256: trace.promptSha256, changes: (res.changes || []).length } });
    }
    const agent = env.resolveAgent(p?.agentId);
    if (agent.upgrade) {
      const gi = { form: p.form || {}, files: p.files || [], tables: [], kbDocIds: p.kbDocIds || [], regIds: p.regIds || [], useExemplars: false, header: p.header || {} };
      const { content, inputs, trace, c } = await runUpgrade(agent, gi);
      const base = content.baseDoc;
      return records.create({ kind: 'doc', agentId: agent.id, title: `${base.title}（升版）`, docNo: base.number, content: { ...content, agentId: agent.id, agentName: agent.name, templateVersion: agent.templateVersion, genInput: genInputOf(gi, c), header: { company: settings().company || '', title: base.title, number: base.number, version: base.version ? String(Number(base.version) + 1).padStart(2, '0') : '', effectiveDate: '' } }, inputs, trace, pending: docPending(content) });
    }
    const gi = { form: p?.form || {}, files: p?.files || [], tables: p?.tables || [], kbDocIds: p?.kbDocIds || [], regIds: p?.regIds || [], useExemplars: p?.useExemplars !== false, header: p?.header || {} };
    const { c, res, trace } = await runDraft(agent, gi);
    const header = headerOf(agent, gi, 1);
    return records.create({
      kind: 'doc',
      agentId: agent.id,
      title: header.title,
      docNo: header.number,
      content: { agentId: agent.id, agentName: agent.name, templateVersion: agent.templateVersion, special: agent.special || null, header, genInput: genInputOf(gi, c), sections: res.sections, openQuestions: res.openQuestions, stats: res.stats, extra: res.extra, changes: null },
      inputs: c.inputs,
      trace,
      pending: docPending({ special: agent.special || null, sections: res.sections }),
    });
  });

  /** 逐节重写（草稿态），可带要求 */
  h('doc.regenerate', async (p) => {
    const rec = records.get(p?.id);
    if (rec.status !== 'draft') throw new Error('只有草稿可以重写');
    if (rec.content.mode === 'upgrade') throw new Error('升版稿请逐条采纳 / 修改');
    const agent = env.resolveAgent(rec.agentId, rec.content.templateVersion);
    const keys = Array.isArray(p.keys) && p.keys.length ? p.keys : null;
    const prev = rec.prevId ? records.get(rec.prevId) : null;
    const { res, trace } = await runDraft(agent, rec.content.genInput || {}, { onlyKeys: keys, instruction: String(p.instruction || '').slice(0, 500), baselineRec: prev });
    return records.update(rec.id, (r) => {
      for (const s of res.sections) {
        const i = r.content.sections.findIndex((x) => x.key === s.key);
        if (i >= 0) r.content.sections[i] = s;
      }
      if (prev) r.content.changes = G.diffSections(prev.content.sections || [], r.content.sections, []);
      r.content.stats = recount(r.content.sections);
      r.pending = docPending(r.content);
      r.trace.lastRegenerate = { at: new Date().toISOString(), keys, model: trace.model, promptSha256: trace.promptSha256 };
    }, { action: 'doc.regenerate', reason: p.instruction || null, detail: { keys, model: trace.model } });
  });

  function recount(sections) {
    const st = { cites: 0, unverified: 0, placeholders: 0, numberIssues: 0 };
    for (const s of sections) {
      for (const x of [...(s.paragraphs || []), ...(s.rows || [])]) {
        st.cites += (x.cites || []).length;
        st.unverified += (x.unverified || []).length;
        st.numberIssues += (x.numberIssues || []).length;
        const t = x.text || (x.cells || []).join(' ');
        st.placeholders += t.split(G.PLACEHOLDER).length - 1;
      }
    }
    return st;
  }

  /**
   * 幻觉管控（严格模式）：未核实出处、数字未在数据中找到、【待确认】未处理的段落 / 表格行，都要人修改或逐条确认后才能提交审核。
   * 人工修改过的视为已由人负责；警示模式只提示不拦。
   */
  function docPending(c) {
    const st = settings();
    if (st.citeMode === 'warn') return 0;
    if (c.mode === 'upgrade') return (c.edits || []).filter((e) => e.accepted && e.unverified?.length && !e.confirmed && !e.edited).length;
    let n = 0;
    for (const s of c.sections || []) {
      for (const x of [...(s.paragraphs || []), ...(s.rows || [])]) {
        // 风险评估缺 S/O/D 的行：等级定不下来，人改过 / 确认过也照样算待处理，补齐数字才算完
        if (c.special === 'risk' && x.cells && G.riskRowOpen(s, x)) {
          n++;
          continue;
        }
        if (x.confirmed || x.edited) continue;
        const text = x.text || (x.cells || []).join(' ');
        if ((x.unverified || []).length || (st.numberCheck !== false && (x.numberIssues || []).length) || text.includes(G.PLACEHOLDER)) n++;
      }
    }
    return n;
  }
  env.docPending = docPending;

  /** 逐条确认（已核对无误）：严格模式下处理未核实项的另一种方式，写明意见 */
  h('doc.confirmItem', (p) =>
    records.update(p?.id, (r) => {
      const by = { by: env.who(), at: Date.now(), note: String(p.note || '').slice(0, 300) };
      if (!by.note) throw new Error('请写明核对意见（如：已与原件核对一致）');
      if (p.key === '__edits') {
        const e = (r.content.edits || []).find((x) => x.id === p.index);
        if (!e) throw new Error('没有这条修改');
        e.confirmed = by;
      } else {
        const s = sec(r, p.key);
        const item = (s.kind === 'table' ? s.rows : s.paragraphs)[p.index];
        if (!item) throw new Error('没有这一项');
        if (r.content.special === 'risk' && s.kind === 'table' && G.riskRowOpen(s, item)) throw new Error('这一行的严重性 / 可能性 / 可检测性还没填全（须为 1–5 的数字），风险等级定不下来：请先「改」这一行补齐，程序算出 RPN 与等级后再提交');
        item.confirmed = by;
      }
      r.pending = docPending(r.content);
    }, { action: 'doc.confirm', reason: p?.note || null, detail: { key: p?.key, index: p?.index } }),
  );

  /** 验收检查：按统一口径自动出清单（章节完整、出处核实率、数字核对、待确认、人工修改、复核） */
  function acceptance(r) {
    const c = r.content;
    const items = [];
    const add = (name, ok, value, rule) => items.push({ name, ok, value, rule });
    if (c.mode === 'upgrade') {
      const m = c.metrics || {};
      add('未修改段落与原文逐字一致', m.untouchedIdentical !== false, `${m.untouchedParas ?? '—'} 段`, '程序逐段比对');
      add('每条修改有依据或已人工确认', !(c.edits || []).some((e) => e.accepted && !e.cites.length && !e.confirmed && !e.edited), `${(c.edits || []).filter((e) => e.accepted).length} 条采纳`, '依据经原文核对');
      add('改动占比', true, `${m.ratio ?? '—'}%`, '供评估，不设阈值');
    } else {
      const agent = env.resolveAgent(r.agentId, c.templateVersion);
      const empty = (c.sections || []).filter((s) => !(s.paragraphs || []).length && !(s.rows || []).length).map((s) => s.title);
      add('模板章节齐全', !empty.length && (c.sections || []).length === agent.sections.length, empty.length ? `空章节：${empty.join('、')}` : `${(c.sections || []).length} 章`, '与所用模板版本一致');
      const st = c.stats || {};
      const total = (st.cites || 0) + (st.unverified || 0);
      add('出处核实率', !st.unverified, total ? `${Math.round(((st.cites || 0) / total) * 100)}%（${st.cites}/${total}）` : '无引用', '未核实出处须为 0');
      add('数字核对', !st.numberIssues, String(st.numberIssues || 0), '数字须在数据 / 资料中找到');
      add('【待确认】已处理', !st.placeholders, String(st.placeholders || 0), '须由人补充');
      const paras = (c.sections || []).flatMap((s) => [...(s.paragraphs || []), ...(s.rows || [])]);
      add('人工修改占比', true, paras.length ? `${Math.round((paras.filter((x) => x.edited).length / paras.length) * 100)}%` : '—', '供评估');
      if (c.consistency) add('重复生成一致性', c.consistency.score >= 0.8, `${Math.round(c.consistency.score * 100)}%（${c.consistency.runs} 次）`, '各章节内容相似度均值 ≥ 80%（默认口径）');
    }
    add('待人工确认项', !r.pending, String(r.pending || 0), '严格模式须为 0 才能提交');
    return { items, pass: items.every((x) => x.ok), policy: { citeMode: settings().citeMode, numberCheck: settings().numberCheck !== false } };
  }
  h('doc.acceptance', (p) => acceptance(records.get(p?.id)));

  const bigrams = (t) => {
    const s = String(t).replace(/\s+/g, '');
    const out = new Set();
    for (let i = 0; i + 1 < s.length; i++) out.add(s.slice(i, i + 2));
    return out;
  };
  const sim = (a, b) => {
    const A = bigrams(a);
    const B = bigrams(b);
    if (!A.size && !B.size) return 1;
    let n = 0;
    for (const x of A) if (B.has(x)) n++;
    return n / (A.size + B.size - n);
  };
  /** 重复生成一致性测试：同一输入再生成 n 次（不入库），逐章节与本稿比对，并比较数字与出处来源是否稳定 */
  h('doc.consistency', async (p) => {
    const rec = records.get(p?.id);
    if (rec.content.mode === 'upgrade') throw new Error('升版稿请看改动占比与逐字核对');
    const n = Math.min(5, Math.max(2, Number(p?.n) || 3));
    const agent = env.resolveAgent(rec.agentId, rec.content.templateVersion);
    const base = rec.content.sections || [];
    const per = new Map(base.map((s) => [s.key, []]));
    const nums = (secs) => new Set(secs.flatMap((s) => G.numbersIn(G.sectionText(s))));
    const srcs = (secs) => new Set(secs.flatMap((s) => [...(s.paragraphs || []), ...(s.rows || [])]).flatMap((x) => (x.cites || []).map((c) => c.sid || c.rid || c.kid)));
    const baseNums = nums(base);
    const baseSrc = srcs(base);
    let numStable = 0;
    let srcStable = 0;
    for (let k = 0; k < n; k++) {
      const { res } = await runDraft(agent, rec.content.genInput || {});
      for (const s of res.sections) {
        const b = base.find((x) => x.key === s.key);
        if (b) per.get(s.key).push(sim(G.sectionText(b), G.sectionText(s)));
      }
      const nn = nums(res.sections);
      numStable += [...baseNums].filter((x) => nn.has(x)).length / Math.max(1, baseNums.size);
      const ss = srcs(res.sections);
      srcStable += [...baseSrc].filter((x) => ss.has(x)).length / Math.max(1, baseSrc.size);
    }
    const sections = base.map((s) => ({ key: s.key, title: s.title, similarity: per.get(s.key).length ? Math.round((per.get(s.key).reduce((a, b) => a + b, 0) / per.get(s.key).length) * 100) / 100 : 0 }));
    const score = sections.length ? Math.round((sections.reduce((a, b) => a + b.similarity, 0) / sections.length) * 100) / 100 : 0;
    const consistency = { runs: n, at: new Date().toISOString(), score, sections, numbersKept: Math.round((numStable / n) * 100) / 100, sourcesKept: Math.round((srcStable / n) * 100) / 100, note: '表述可以不同；验收看事实要素（数字、出处、章节）是否稳定，而不是逐字相同。' };
    return records.update(rec.id, (r) => { r.content.consistency = consistency; }, { action: 'doc.consistency', detail: { runs: n, score, numbersKept: consistency.numbersKept } });
  });

  const sec = (r, key) => {
    const s = (r.content.sections || []).find((x) => x.key === key);
    if (!s) throw new Error('没有这个章节');
    return s;
  };
  h('doc.editParagraph', (p) =>
    records.update(p?.id, (r) => {
      const s = sec(r, p.key);
      const text = String(p.text || '').trim();
      if (p.index >= s.paragraphs.length) s.paragraphs.push({ text, cites: [], unverified: [], edited: true });
      else if (!text) s.paragraphs.splice(p.index, 1);
      else s.paragraphs[p.index] = { ...s.paragraphs[p.index], text, edited: true, numberIssues: undefined };
      r.content.stats = recount(r.content.sections);
      r.pending = docPending(r.content);
    }, { action: 'doc.edit', detail: { key: p?.key, index: p?.index } }),
  );
  h('doc.editRow', (p) =>
    records.update(p?.id, (r) => {
      const s = sec(r, p.key);
      const cells = (Array.isArray(p.cells) ? p.cells : []).map((c) => String(c ?? '').trim());
      if (p.remove) s.rows.splice(p.index, 1);
      else if (p.index >= s.rows.length) s.rows.push({ cells, cites: [], unverified: [], edited: true });
      else s.rows[p.index] = { ...s.rows[p.index], cells, edited: true, numberIssues: undefined };
      // 风险评估：改了 S/O/D 重新算 RPN；S/O/D 缺项（空 / 【待确认】 / 非数字）的行 RPN 写「—」、等级写【待确认】，不当成 1 算
      const idx = G.riskCols(s.columns);
      if (r.content.special === 'risk' && idx && idx.iR >= 0) {
        const th = settings().risk;
        for (const row of s.rows) G.scoreRiskRow(row, idx, th);
      }
      if (r.content.special === 'spec' && p.key === 'items') r.content.extra.recordTable = [r.content.extra.recordTable[0], ...s.rows.map((x) => [x.cells[0], x.cells[2] || x.cells[1], '', '', ''])];
      r.content.stats = recount(r.content.sections);
      r.pending = docPending(r.content);
    }, { action: 'doc.edit', detail: { key: p?.key, index: p?.index, remove: !!p?.remove } }),
  );
  h('doc.setHeader', (p) =>
    records.update(p?.id, (r) => {
      const hd = p.header || {};
      r.content.header = { ...r.content.header, ...Object.fromEntries(['company', 'title', 'number', 'version', 'effectiveDate'].filter((k) => typeof hd[k] === 'string').map((k) => [k, hd[k].trim().slice(0, 80)])) };
      r.title = r.content.header.title || r.title;
      r.docNo = r.content.header.number || r.docNo;
    }, { action: 'doc.header' }),
  );
  h('doc.acceptEdit', (p) =>
    records.update(p?.id, (r) => {
      if (r.content.mode !== 'upgrade') throw new Error('不是升版稿');
      const e = r.content.edits.find((x) => x.id === p.editId);
      if (!e) throw new Error('没有这条修改');
      e.accepted = !!p.accepted;
      if (typeof p.newText === 'string' && p.newText.trim() && e.action !== 'delete') {
        e.newText = p.newText.trim();
        e.edited = true;
      }
      r.content.newParas = G.applyUpgrade(r.content.baseParas, r.content.edits);
      r.content.metrics = G.upgradeMetrics(r.content.baseParas, r.content.edits, r.content.newParas);
      r.pending = docPending(r.content);
    }, { action: 'doc.acceptEdit', detail: { editId: p?.editId, accepted: !!p?.accepted } }),
  );

  /** 多智能体并行复核（App 动态工作流）：意见附在草稿上，作辅助审核意见 */
  h('doc.multiReview', async (p) => {
    const rec = records.get(p?.id);
    if (rec.status !== 'draft') throw new Error('只有草稿可以发起多智能体复核');
    const text = rec.content.mode === 'upgrade' ? rec.content.newParas.join('\n') : (rec.content.sections || []).map((s) => `${s.title}\n${G.sectionText(s)}`).join('\n\n');
    const regsText = [...new Set((rec.content.sections || []).flatMap((s) => [...(s.paragraphs || []), ...(s.rows || [])]).flatMap((x) => x.cites || []).filter((c) => c.kind === 'reg').map((c) => `${c.regName} ${c.no}：${c.quote}`))].join('\n');
    const result = await hostApi.multiAgentReview({ title: rec.title, text, regsText });
    const final = result?.vars?.final?.output || result?.vars?.final || result?.finalOutput || result?.output || '';
    const md = typeof final === 'string' ? final : JSON.stringify(final, null, 1);
    return records.update(rec.id, (r) => {
      r.content.aiReview = { at: new Date().toISOString(), runId: result?.runId || null, text: md.slice(0, 20000), receipts: result?.agentReceipts || null };
    }, { action: 'doc.multiReview', detail: { runId: result?.runId || null } });
  });

  // ───────── 受控记录：生命周期 ─────────

  h('records.list', (p) => records.list(p || {}));
  h('record.get', (p) => {
    const r = records.get(p?.id);
    if (!env.visible(r.dept ? [r.dept] : [])) throw new Error('无权查看其他部门的记录');
    return r;
  });
  h('record.history', (p) => env.audit.list({ objectId: p?.id, limit: 300 }));

  const syncOn = () => settings().syncCompliance !== false;
  h('record.submit', async (p) => {
    // 按当前策略重算待确认项（策略可能在生成后调整过）
    const cur = records.get(p?.id);
    if (cur.kind === 'doc' && cur.status === 'draft') {
      const pd = docPending(cur.content);
      if (pd !== cur.pending) {
        cur.pending = pd;
        records.put(cur);
      }
    }
    const r = records.submit(p?.id);
    if (syncOn()) {
      try {
        const item = await hostApi.reviewSubmit({ recordId: r.id, title: r.title, kind: r.kind, version: r.version, maker: env.who(), summary: p?.summary || '', contentHash: r.contentHash });
        if (item) {
          r.hostReview = { itemId: item.id || item.item_id || null, status: item.status || 'pending', at: Date.now() };
          records.put(r);
        }
      } catch (e) {
        env.ctx.log.warn(`同步 App 合规复核失败：${e.message}`);
      }
    }
    return r;
  });
  const decideHost = async (r, approve, reason) => {
    if (!syncOn() || !r.hostReview?.itemId) return;
    try {
      const item = await hostApi.reviewDecide({ itemId: r.hostReview.itemId, checker: env.who(), approve, reason });
      if (item) {
        r.hostReview = { ...r.hostReview, status: item.status || (approve ? 'approved' : 'rejected'), decidedAt: Date.now() };
        records.put(r);
      }
    } catch (e) {
      env.ctx.log.warn(`同步 App 合规复核失败：${e.message}`);
    }
  };
  h('record.approve', async (p) => {
    const r = records.approve(p?.id, p?.sig);
    await decideHost(r, true, p?.sig?.reason || '');
    // 批准后按连接器配置推送：文件回 DMS、培训任务给 TMS（失败不影响批准，记在记录与审计上）
    if (env.onApproved) {
      try {
        await env.onApproved(r);
      } catch (e) {
        env.ctx.log.warn(`批准后推送失败：${e.message}`);
      }
    }
    return records.get(r.id);
  });
  h('record.reject', async (p) => {
    const r = records.reject(p?.id, p?.reason);
    await decideHost(r, false, p?.reason || '');
    return r;
  });
  h('record.void', (p) => records.void(p?.id, p?.reason));
  h('record.revise', (p) => records.revise(p?.id, p?.reason));
  h('compliance.status', () => hostApi.complianceStatus());
  h('compliance.reviews', async (p) => {
    try {
      return { available: true, ...(await hostApi.reviewList(p?.status)) };
    } catch (e) {
      return { available: false, reason: e.message };
    }
  });

  // ───────── 导出 ─────────

  const statusLabel = (r) => STATUS_LABEL[r.status] || r.status;
  const sigRows = (r) => {
    const rows = [{ role: '起草', name: r.createdBy, meaning: aiUsed(r) ? '起草（AI 仅用于起草初稿）' : '起草', date: new Date(r.createdAt).toISOString().slice(0, 10) }];
    if (r.submittedBy) rows.push({ role: '提交审核', name: r.submittedBy, meaning: '提交', date: '' });
    for (const a of r.approvals || []) rows.push({ role: '批准', name: a.name, meaning: a.meaning, date: a.at.slice(0, 10) });
    if (!(r.approvals || []).length) rows.push({ role: '审核', name: '', meaning: '', date: '' }, { role: '批准', name: '', meaning: '', date: '' });
    return rows;
  };
  env.sigRows = sigRows;

  function docBlocks(r) {
    const c = r.content;
    const { blocks, refs } = G.contentBlocks(c);
    const out = [{ text: c.header?.title || r.title, style: 'title' }, ...blocks];
    if (c.extra?.riskBasis) out.push({ text: c.extra.riskBasis, style: 'note' });
    if (c.extra?.recordTable) out.push({ text: '附：检验记录（由质量标准生成）', style: 'h1' }, { table: c.extra.recordTable });
    if (c.special === 'deviation') out.splice(1, 0, { text: '本文件为偏差原因分析的辅助建议，不作为偏差调查结论，须由调查人审核批准。', style: 'warn' });
    if (refs.length) {
      out.push({ text: '引用与出处', style: 'h1' });
      out.push({ table: [['序号', '来源', '原文'], ...refs.map((x, i) => [`〔${i + 1}〕`, G.citeLabel(x), x.quote])] });
    }
    if (c.changes && c.changes.length) {
      out.push({ text: `变更对照（相对第 ${r.version - 1} 版）`, style: 'h1' });
      out.push({ table: [['章节', '变更前', '变更后', '说明'], ...c.changes.map((x) => [x.title, x.before.slice(0, 300), x.after.slice(0, 300), [x.what, x.why].filter(Boolean).join('；')])] });
    }
    if (c.mode === 'upgrade') {
      out.push({ text: '变更对照', style: 'h1' });
      out.push({ table: [['原段号', '操作', '原文', '修改后', '理由'], ...c.edits.filter((e) => e.accepted).map((e) => [String(e.para + 1), { replace: '修改', delete: '删除', insert_after: '其后新增' }[e.action], e.oldText.slice(0, 200), e.newText.slice(0, 200), e.reason])] });
    }
    return out;
  }

  env.exporters.doc = (r, format) => {
    const c = r.content;
    if (format === 'revised') {
      if (c.mode !== 'upgrade') throw new Error('只有升版稿有修订痕迹版');
      const changes = c.edits.filter((e) => e.accepted).map((e) => (e.action === 'insert_after' ? { para: e.para, action: 'insert', suggestion: e.newText, note: e.reason } : { para: e.para, quote: e.oldText, action: e.action === 'delete' ? 'delete' : 'replace', suggestion: e.newText, note: e.reason }));
      return { name: `${r.title}-V${r.version}-修订痕迹.docx`, buffer: buildRevisedDocx(c.baseParas, changes, { author: 'GxP AI 智能体', title: c.baseDoc.title }).buffer };
    }
    if (format === 'bilingual') {
      if (!c.translation) throw new Error('还没有译文，请在「翻译与英文库」对这份记录发起翻译');
    }
    const name = `${r.title}-V${r.version}-${statusLabel(r)}.docx`;
    // 有公司模板文件时以模板为底（页眉 LOGO、样式、编号、页边距原样保留），否则用平台的受控格式
    let tpl = null;
    try {
      tpl = r.agentId ? env.resolveAgent(r.agentId, c.templateVersion).templateDocx : null;
    } catch {
      tpl = null;
    }
    if (tpl && format !== 'platform') {
      const buf = readFileSync(env.dataPath(tpl.rel));
      const a = (r.approvals || [])[r.approvals.length - 1];
      const fields = { 文件名称: c.header?.title || r.title, 文件编号: c.header?.number || '', 版本号: c.header?.version || String(r.version).padStart(2, '0'), 生效日期: c.header?.effectiveDate || '', 公司: c.header?.company || settings().company || '', 起草人: r.createdBy || '', 审核人: r.submittedBy || '', 批准人: a ? a.name : '', 批准日期: a ? a.at.slice(0, 10) : '', 状态: statusLabel(r) };
      const blocks = docBlocks(r).slice(1);
      const notice = aiNotice({ draft: r.status !== 'approved', ai: aiUsed(r) });
      if (notice) blocks.unshift({ text: notice, style: r.status !== 'approved' ? 'warn' : 'note' });
      return { name, buffer: TD.buildFromTemplate(buf, { blocks, fields, format: c.format || {}, rules: settings().bilingual }) };
    }
    return { name, buffer: buildControlledDocx({ header: c.header || { title: r.title }, draft: r.status !== 'approved', ai: aiUsed(r), blocks: docBlocks(r), signatures: sigRows(r), rules: settings().bilingual, format: c.format || {} }) };
  };

  /** 口述格式微调：一句话（如「正文小四、1.5 倍行距、首行缩进 2 字符」）→ 白名单格式参数，导出时生效 */
  h('doc.format', async (p) => {
    const rec = records.get(p?.id);
    const ins = String(p?.instruction || '').trim();
    if (!ins) throw new Error('请说明要怎么调整格式');
    const r = await llmJson(TD.formatPrompt(ins, rec.content.format || {}));
    const f = TD.normalizeFormat(r.data);
    if (!Object.keys(f).length) throw new Error('没有识别出可调整的格式项（支持：字号、标题字号、行距、首行缩进、中英文字体、标题对齐）');
    return records.update(rec.id, (x) => { x.content.format = { ...(x.content.format || {}), ...f }; }, { action: 'doc.format', reason: ins, detail: f });
  });
  h('doc.formatReset', (p) => records.update(p?.id, (x) => { x.content.format = {}; }, { action: 'doc.format', reason: '恢复模板格式', detail: {} }));

  h('record.export', async (p) => {
    const r = records.get(p?.id);
    // 追溯与留痕报告（15.4-2）：任何类型的记录都可导出
    if (p?.format === 'trace') {
      const name = `${r.title}-V${r.version}-追溯与留痕报告.docx`;
      const res = await env.saveFile(name.replace(/[\\/:*?"<>|]/g, '_'), env.traceReport(r), [{ name: 'Word', extensions: ['docx'] }]);
      if (!res.canceled) records.log(r, 'record.export', { detail: { format: 'trace', file: name, status: r.status } });
      return res;
    }
    const ex = env.exporters[r.kind];
    if (!ex) throw new Error('这类记录暂不支持导出');
    const out = await ex(r, p?.format || 'docx');
    const res = await env.saveFile(out.name.replace(/[\\/:*?"<>|]/g, '_'), out.buffer, out.filters);
    if (!res.canceled) records.log(r, 'record.export', { detail: { format: p?.format || 'docx', file: out.name, status: r.status } });
    return res;
  });

  // 供单测与模板导入：docx 段落
  env.docxParagraphs = docxParagraphs;
};
