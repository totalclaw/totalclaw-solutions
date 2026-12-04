/**
 * 知识库 · 法规库 · 可接受标准合集 的动作（URS-F-17/18/19/20/21/27/28）。
 */
const { readdirSync, statSync, existsSync, readFileSync } = require('node:fs');
const { join, extname, relative } = require('node:path');
const K = require('./kb.cjs');
const RG = require('./regs.cjs');
const { ingest, ALLOWED } = require('./ingest.cjs');
const { readTable, parseCsv, decodeText } = require('./table.cjs');
const { readJson, writeJsonAtomic, newId, sha256 } = require('./core.cjs');

const STATUSES = ['生效', '草稿', '参考', '废止'];

module.exports = function registerKb(env) {
  const { h, P, log, records, llmJson, kbIndex, kbSaveIndex, kbParas, kbDoc, kbPut, kbChunks, hostApi } = env;

  // ───────── 知识库 ─────────

  const docObj = (d) => ({ type: 'kb', id: d.id, title: `${d.title}${d.number ? ` ${d.number}` : ''}${d.version ? ` V${d.version}` : ''}` });

  /** 收一份文件进知识库；同哈希已存在则跳过；source 记来源（上传 / 目录同步 / App 知识库） */
  async function addDoc(f, { source = '上传', status = '生效', sourcePath = '' } = {}) {
    const parsed = await ingest(env, f);
    const ix = kbIndex();
    const dup = ix.docs.find((d) => d.sha256 === parsed.sha256);
    if (dup) return { doc: dup, duplicate: true };
    if (!parsed.paras.length) throw new Error(`「${parsed.name}」没有读到文字${parsed.warning ? `：${parsed.warning}` : ''}`);
    const meta = K.detectMeta(parsed.paras, parsed.name);
    const d = { id: newId('kb'), fileName: parsed.name, rel: parsed.rel, sha256: parsed.sha256, ext: parsed.ext, ...meta, status, source, sourcePath, paraCount: parsed.paras.length, ocr: !!parsed.ocr, warning: parsed.warning || null, addedAt: Date.now(), addedBy: env.who(), updatedAt: Date.now() };
    kbPut(d, parsed.paras);
    ix.docs.push(d);
    kbSaveIndex(ix);
    log('kb.add', docObj(d), { after: { sha256: d.sha256, status: d.status, number: d.number, version: d.version }, detail: { source, sourcePath: sourcePath || null } });
    return { doc: d, duplicate: false };
  }

  h('kb.list', (p) => {
    const q = K.squash(p?.q || '');
    return kbIndex()
      .docs.filter((d) => env.visible(d.depts))
      .filter((d) => (!p?.docType || d.docType === p.docType) && (!p?.status || d.status === p.status))
      .filter((d) => !q || K.squash(`${d.title} ${d.number} ${d.fileName} ${d.product}`).includes(q))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  });

  h('kb.upload', async (p) => {
    const out = [];
    for (const f of Array.isArray(p?.files) ? p.files : []) {
      try {
        const r = await addDoc(f, { status: STATUSES.includes(p?.status) ? p.status : '生效' });
        out.push({ name: f.name, ok: true, duplicate: r.duplicate, doc: r.doc });
      } catch (e) {
        out.push({ name: f.name, ok: false, error: e.message });
      }
    }
    return out;
  });

  h('kb.get', (p) => {
    const d = kbDoc(p?.id);
    if (!d || !env.visible(d.depts)) throw new Error('知识库里没有这份文件或无权查看');
    return { ...d, paras: kbParas(d.id) || [] };
  });

  h('kb.update', (p) => {
    const ix = kbIndex();
    const d = ix.docs.find((x) => x.id === p?.id);
    if (!d) throw new Error('知识库里没有这份文件');
    const before = { title: d.title, number: d.number, version: d.version, docType: d.docType, status: d.status, product: d.product, effectiveDate: d.effectiveDate, depts: d.depts || [] };
    const m = p.meta || {};
    // 可见范围（部门）只有管理员能改
    if (Array.isArray(m.depts) && JSON.stringify(m.depts) !== JSON.stringify(d.depts || [])) {
      if (env.operator().role !== 'admin') throw new Error('只有管理员可以设置文件的可见部门');
      d.depts = m.depts.map(String).filter(Boolean).slice(0, 30);
    }
    for (const k of ['title', 'number', 'version', 'docType', 'product', 'effectiveDate']) if (typeof m[k] === 'string') d[k] = m[k].trim().slice(0, 100);
    if (STATUSES.includes(m.status)) d.status = m.status;
    d.updatedAt = Date.now();
    kbSaveIndex(ix);
    log('kb.update', docObj(d), { before, after: { title: d.title, number: d.number, version: d.version, docType: d.docType, status: d.status, product: d.product, effectiveDate: d.effectiveDate, depts: d.depts || [] }, reason: p.reason || null });
    return d;
  });

  h('kb.remove', (p) => {
    if (!String(p?.reason || '').trim()) throw new Error('移出知识库必须写明理由');
    const ix = kbIndex();
    const d = ix.docs.find((x) => x.id === p?.id);
    if (!d) throw new Error('知识库里没有这份文件');
    ix.docs = ix.docs.filter((x) => x.id !== d.id);
    kbSaveIndex(ix);
    env.parasCache.delete(d.id);
    log('kb.remove', docObj(d), { before: { sha256: d.sha256, status: d.status }, reason: p.reason });
    return { ok: true };
  });

  h('kb.search', (p) => {
    const q = String(p?.q || '').trim();
    if (!q) return [];
    return K.bm25(kbChunks(p?.docIds), q, { k: Math.min(30, p?.k || 12) }).map((x) => ({ docId: x.docId, docTitle: x.docTitle, docNumber: x.docNumber, docVersion: x.docVersion, from: x.from, to: x.to, page: x.page, text: x.text.slice(0, 600), score: x.score }));
  });

  /** 溯源问答（F-21）：检索 → 模型只据资料作答 → 出处程序核对 */
  h('kb.ask', async (p) => {
    const q = String(p?.q || '').trim();
    if (!q) throw new Error('请输入问题');
    const chunks = kbChunks(p?.docIds);
    if (!chunks.length) throw new Error('知识库还是空的，请先上传文件');
    const hits = K.bm25(chunks, q, { k: 8 }).map((x, i) => ({ ...x, key: `C${i + 1}` }));
    if (!hits.length) return { q, found: false, answer: [], conflicts: [], hits: [], at: Date.now() };
    const allRulings = readJson(P('kb/rulings.json'), []);
    const rulings = allRulings.length ? K.bm25(allRulings.map((x) => ({ ...x, key: x.id, text: `${x.topic} ${x.chosen.quote}` })), q, { k: 5 }) : [];
    const r = await llmJson(K.askPrompt(q, hits, rulings));
    const ans = K.normalizeAnswer(r.data, hits, kbParas);
    // 已裁定过的冲突直接带上裁定
    for (const cf of ans.conflicts) {
      const ids = new Set(cf.sides.map((x) => x.docId));
      const done = allRulings.find((x) => ids.has(x.chosen.docId) && x.sides.every((d) => ids.has(d)) && K.bm25([{ key: 'x', text: x.topic }], cf.topic, { k: 1 }).length);
      if (done) cf.ruling = done;
    }
    const item = { id: newId('qa'), q, ...ans, rulingsUsed: rulings.map((x) => x.id), hits: hits.map((x) => ({ key: x.key, docId: x.docId, docTitle: x.docTitle, from: x.from, page: x.page })), model: r.model, masked: r.masked, by: env.who(), at: Date.now() };
    const hist = readJson(P('kb/qa.json'), []);
    hist.unshift(item);
    writeJsonAtomic(P('kb/qa.json'), hist.slice(0, 200));
    log('kb.ask', { type: 'qa', id: item.id, title: q.slice(0, 60) }, { detail: { found: ans.found, cites: ans.answer.flatMap((a) => a.cites.map((c) => `${c.docNumber || c.docTitle}#${c.para + 1}`)), droppedCites: ans.droppedCites, model: r.model, promptSha256: r.promptSha256, masked: r.masked } });
    return item;
  });
  h('kb.qaHistory', () => readJson(P('kb/qa.json'), []).slice(0, 50));

  /** 条款冲突由人裁定（系统不替人选），裁定记审计，后续问答以裁定为准；冲突文件应走变更控制修订 */
  h('kb.rule', (p) => {
    const hist = readJson(P('kb/qa.json'), []);
    const qa = hist.find((x) => x.id === p?.qaId);
    if (!qa) throw new Error('找不到这次问答');
    const cf = (qa.conflicts || [])[p.index];
    if (!cf) throw new Error('找不到这条冲突');
    const chosen = cf.sides[p.side];
    if (!chosen) throw new Error('请选择以哪份文件为准');
    if (!String(p.reason || '').trim()) throw new Error('请写明裁定理由（如：以最新生效版本为准，另一份待修订）');
    const ruling = { id: newId('rl'), topic: cf.topic, chosen, sides: cf.sides.map((x) => x.docId), others: cf.sides.filter((_, i) => i !== p.side), reason: String(p.reason).slice(0, 300), by: env.who(), at: Date.now() };
    const all = readJson(P('kb/rulings.json'), []);
    all.unshift(ruling);
    writeJsonAtomic(P('kb/rulings.json'), all.slice(0, 1000));
    cf.ruling = ruling;
    writeJsonAtomic(P('kb/qa.json'), hist);
    log('kb.rule', { type: 'ruling', id: ruling.id, title: cf.topic }, { after: { chosen: `${chosen.docNumber || chosen.docTitle}#${chosen.para + 1}` }, reason: ruling.reason, detail: { others: ruling.others.map((x) => `${x.docNumber || x.docTitle}#${x.para + 1}`) } });
    return qa;
  });
  h('kb.rulings', () => readJson(P('kb/rulings.json'), []));

  // ── 文件管理系统对接：目录同步（F-27） ──
  const walk = (dir, out = [], depth = 0) => {
    if (depth > 6 || out.length > 3000) return out;
    for (const n of readdirSync(dir)) {
      if (n.startsWith('.') || n.startsWith('~$')) continue;
      const f = join(dir, n);
      let st;
      try {
        st = statSync(f);
      } catch {
        continue;
      }
      if (st.isDirectory()) walk(f, out, depth + 1);
      else if (ALLOWED.has(extname(n).toLowerCase()) && !/^(清单|manifest)\.(csv|xlsx)$/i.test(n)) out.push(f);
    }
    return out;
  };

  h('kb.pickDir', () => env.pickDir());
  h('kb.syncConfig', () => readJson(P('kb/sync.json'), { dir: '', lastAt: 0, last: null }));

  /**
   * 目录同步：DMS 导出目录 / 共享盘。按文件哈希增量；目录下可放「清单.csv / manifest.csv」（编号、名称、版本、生效日期、状态）覆盖识别结果。
   * 已导入但目录里不见了的文件只提示，不自动删除。
   */
  async function syncDir(dir, source = '目录同步') {
    if (!dir || !existsSync(dir)) throw new Error('同步目录不存在');
    const files = walk(dir);
    let manifest = null;
    for (const n of ['清单.csv', 'manifest.csv', '清单.xlsx', 'manifest.xlsx']) {
      if (existsSync(join(dir, n))) {
        const rows = n.endsWith('.csv') ? parseCsv(decodeText(readFileSync(join(dir, n)))) : readTable(join(dir, n)).sheets[0].rows;
        const cols = K.listColumns(rows[0] || []);
        const file = (rows[0] || []).findIndex((x) => /文件名|file/i.test(x));
        manifest = { rows, cols, file };
        break;
      }
    }
    const res = { dir, scanned: files.length, added: [], unchanged: 0, failed: [], missing: [] };
    const seenPaths = new Set();
    for (const f of files) {
      const rel = relative(dir, f);
      seenPaths.add(rel);
      try {
        const r = await addDoc({ name: f.split(/[\\/]/).pop(), path: f }, { source, sourcePath: rel });
        if (r.duplicate) {
          res.unchanged++;
          continue;
        }
        // 清单覆盖识别结果
        if (manifest && manifest.file >= 0) {
          const row = manifest.rows.find((x) => String(x[manifest.file] || '').trim() === r.doc.fileName);
          if (row) {
            const ix = kbIndex();
            const d = ix.docs.find((x) => x.id === r.doc.id);
            const c = manifest.cols;
            if (c.number >= 0 && row[c.number]) d.number = String(row[c.number]).trim();
            if (c.title >= 0 && row[c.title]) d.title = String(row[c.title]).trim();
            if (c.version >= 0 && row[c.version]) d.version = K.normVersion(row[c.version]);
            if (c.effectiveDate >= 0 && row[c.effectiveDate]) d.effectiveDate = K.normDate(row[c.effectiveDate]) || String(row[c.effectiveDate]);
            if (c.status >= 0 && STATUSES.includes(String(row[c.status]).trim())) d.status = String(row[c.status]).trim();
            d.metaFrom = '清单';
            kbSaveIndex(ix);
          }
        }
        res.added.push({ id: r.doc.id, fileName: r.doc.fileName, number: r.doc.number });
      } catch (e) {
        res.failed.push({ file: rel, error: e.message });
      }
    }
    res.missing = kbIndex().docs.filter((d) => d.source === source && d.sourcePath && !seenPaths.has(d.sourcePath)).map((d) => ({ id: d.id, fileName: d.fileName, sourcePath: d.sourcePath }));
    if (source === '目录同步') writeJsonAtomic(P('kb/sync.json'), { dir, lastAt: Date.now(), last: { scanned: res.scanned, added: res.added.length, unchanged: res.unchanged, failed: res.failed.length, missing: res.missing.length } });
    log('kb.sync', { type: 'kb-sync', id: sha256(dir).slice(0, 12), title: `${source}：${dir}` }, { detail: { scanned: res.scanned, added: res.added.length, unchanged: res.unchanged, failed: res.failed.length, missing: res.missing.length } });
    return res;
  }
  env.syncDir = syncDir;
  env.addDoc = addDoc;
  h('kb.syncDir', (p) => syncDir(String(p?.dir || readJson(P('kb/sync.json'), {}).dir || '').trim()));

  // ── App 知识库（宿主）导入 ──
  h('kb.appDocs', () => hostApi.appKnowledgeDocs());
  h('kb.importFromApp', async (p) => {
    const docs = hostApi.appKnowledgeDocs().documents;
    const out = [];
    for (const id of Array.isArray(p?.ids) ? p.ids : []) {
      const d = docs.find((x) => x.id === id);
      if (!d) continue;
      try {
        const r = await addDoc({ name: d.name, path: d.path }, { source: 'App 知识库', sourcePath: d.path });
        out.push({ name: d.name, ok: true, duplicate: r.duplicate });
      } catch (e) {
        out.push({ name: d.name, ok: false, error: e.message });
      }
    }
    return out;
  });

  // ── 文件信息核对（F-20）：对照文件清单 + 文件内引用核对 ──
  env.refsRecord = (docId) => {
    const docs = kbIndex().docs;
    const d = docs.find((x) => x.id === docId);
    const issues = K.checkReferences(d, kbParas(d.id) || [], docs);
    return records.create({ kind: 'doccheck', title: `文件信息核对：${d.title}`.slice(0, 120), content: { listName: '', list: null, refs: issues.length ? [{ docId: d.id, title: d.title, number: d.number, issues }] : [], missingMeta: !d.number || !d.version ? [{ docId: d.id, title: d.title, fileName: d.fileName, number: d.number, version: d.version }] : [], scope: 1 }, inputs: [{ name: d.fileName, sha256: d.sha256, kbDocId: d.id }], trace: { method: '程序核对（编号 / 版本 / 引用）' } });
  };
  h('kb.checkList', async (p) => {
    const docs = kbIndex().docs;
    let listResult = null;
    let listName = '';
    if (p?.list) {
      const parsed = await ingest(env, p.list);
      if (!parsed.isTable) throw new Error('文件清单请用 xlsx / csv');
      listResult = K.checkAgainstList(parsed.sheets[0].rows, docs);
      listName = parsed.name;
    }
    const scope = (Array.isArray(p?.docIds) && p.docIds.length ? docs.filter((d) => p.docIds.includes(d.id)) : docs).filter((d) => d.status !== '废止');
    const refs = scope.map((d) => ({ docId: d.id, title: d.title, number: d.number, issues: K.checkReferences(d, kbParas(d.id) || [], docs) })).filter((x) => x.issues.length);
    const missingMeta = scope.filter((d) => !d.number || !d.version).map((d) => ({ docId: d.id, title: d.title, fileName: d.fileName, number: d.number, version: d.version }));
    const pending = (listResult ? listResult.bad : 0) + refs.reduce((n, x) => n + x.issues.length, 0);
    const rec = records.create({
      kind: 'doccheck',
      title: `文件信息核对 ${new Date().toLocaleDateString('zh-CN')}`,
      content: { listName, list: listResult, refs, missingMeta, scope: scope.length },
      inputs: p?.list ? [{ name: listName }] : [],
      trace: { method: '程序核对（编号 / 名称 / 版本 / 引用）' },
    });
    return { ...rec, pendingCount: pending };
  });

  // ── 示例数据（虚构，仅供测试）：一键导入知识库与演示法规 ──
  h('demo.list', () => readdirSync(env.ctx.packagePath('resources/demo')).sort());
  h('demo.load', async () => {
    const dir = env.ctx.packagePath('resources/demo');
    const out = { kb: [], regs: [] };
    for (const n of readdirSync(dir)) {
      const f = join(dir, n);
      if (/法规条款/.test(n)) {
        if (regIndex().items.some((x) => x.fileName === n)) continue;
        await env.importReg({ name: n, path: f }, { name: '演示法规条款（虚构）', short: '演示条款', authority: '演示', version: '演示版', demo: true });
        out.regs.push(n);
      } else if (/\.txt$/.test(n) && !/会议记录/.test(n)) {
        const r = await addDoc({ name: n, path: f }, { source: '示例数据' });
        out.kb.push({ name: n, duplicate: r.duplicate });
      }
    }
    return out;
  });
  h('demo.file', (p) => {
    const n = String(p?.name || '');
    const f = join(env.ctx.packagePath('resources/demo'), n.replace(/[\\/]/g, ''));
    if (!existsSync(f)) throw new Error('没有这个示例文件');
    return { name: n, base64: readFileSync(f).toString('base64') };
  });

  // ───────── 法规库（F-18/19） ─────────

  const regIndex = () => readJson(P('regs/index.json'), { items: [] });
  const regGet = (id) => readJson(P(`regs/${String(id).replace(/[^\w-]/g, '')}.json`), null);
  const regsAll = (ids) => regIndex().items.filter((r) => !ids || !ids.length || ids.includes(r.id)).map((r) => regGet(r.id)).filter(Boolean);
  env.regsAll = regsAll;

  h('regs.list', () => regIndex().items);
  h('regs.get', (p) => {
    const r = regGet(p?.id);
    if (!r) throw new Error('法规库里没有这部法规');
    return r;
  });
  async function importReg(file, m = {}) {
    const parsed = await ingest(env, file);
    if (parsed.isTable) throw new Error('法规原文请用 docx / pdf / txt');
    const { style, clauses } = RG.splitClauses(parsed.paras);
    if (!clauses.length) throw new Error('没有拆出条款');
    const ix = regIndex();
    const dup = ix.items.find((x) => x.sha256 === parsed.sha256);
    if (dup) throw new Error(`这份法规已导入：${dup.name}`);
    const reg = { id: newId('reg'), name: String(m.name || parsed.name.replace(/\.[^.]+$/, '')).trim().slice(0, 100), short: String(m.short || '').trim().slice(0, 30), authority: String(m.authority || '其他').slice(0, 20), version: String(m.version || '').trim().slice(0, 40), effectiveDate: String(m.effectiveDate || '').slice(0, 20), source: String(m.source || '').slice(0, 300), fileName: parsed.name, sha256: parsed.sha256, style, clauseCount: clauses.length, importedAt: Date.now(), importedBy: env.who(), demo: !!m.demo };
    writeJsonAtomic(P(`regs/${reg.id}.json`), { ...reg, clauses });
    ix.items.push(reg);
    writeJsonAtomic(P('regs/index.json'), ix);
    log('regs.import', { type: 'reg', id: reg.id, title: `${reg.name} ${reg.version}` }, { after: { sha256: reg.sha256, clauses: clauses.length, style } });
    return reg;
  }
  env.importReg = importReg;
  h('regs.import', (p) => importReg(p?.file, p?.meta || {}));
  h('regs.remove', (p) => {
    if (!String(p?.reason || '').trim()) throw new Error('删除法规必须写明理由');
    const ix = regIndex();
    const reg = ix.items.find((x) => x.id === p?.id);
    if (!reg) throw new Error('法规库里没有这部法规');
    ix.items = ix.items.filter((x) => x.id !== reg.id);
    writeJsonAtomic(P('regs/index.json'), ix);
    log('regs.remove', { type: 'reg', id: reg.id, title: reg.name }, { before: { sha256: reg.sha256 }, reason: p.reason });
    return { ok: true };
  });
  h('regs.search', (p) => RG.pickClauses(regsAll(p?.regIds), String(p?.q || ''), Math.min(40, p?.k || 15)).map((c) => ({ regId: c.regId, regName: c.regName, version: c.version, no: c.no, text: c.text.slice(0, 800), score: c.score })));
  h('regs.verify', (p) => RG.verifyCitation(regsAll(), p || {}));

  // ── 差距分析（F-18） ──
  /** 内部现行标准（知识库里的 SOP / SMP 等）按条拆分，作为审核依据，与法规同样核对原文 */
  const stdDocs = (ids) =>
    (Array.isArray(ids) ? ids : [])
      .map((id) => kbDoc(id))
      .filter(Boolean)
      .map((d) => ({ id: `kb:${d.id}`, name: `${d.title}${d.number ? `（${d.number}）` : ''}`, version: d.version ? `第${d.version}版` : '', internal: true, clauses: RG.splitClauses(kbParas(d.id) || []).clauses }));

  async function runGap(p) {
    let title;
    let paras;
    let input;
    if (p?.docId) {
      const d = kbDoc(p.docId);
      if (!d) throw new Error('知识库里没有这份文件');
      title = `${d.title}${d.number ? `（${d.number} V${d.version || '?'}）` : ''}`;
      paras = kbParas(d.id);
      input = { name: d.fileName, sha256: d.sha256, kbDocId: d.id };
    } else if (p?.file) {
      const f = await ingest(env, p.file);
      title = f.name.replace(/\.[^.]+$/, '');
      paras = f.paras;
      input = { name: f.name, sha256: f.sha256, rel: f.rel };
    } else throw new Error('请选择或上传要分析的 SOP / 验证方案');
    const regs = [...(p?.regIds && p.regIds.length ? regsAll(p.regIds) : p?.stdDocIds && p.stdDocIds.length ? [] : regsAll()), ...stdDocs(p?.stdDocIds)];
    if (!regs.length) throw new Error('请选择对照的法规或公司内部现行标准');
    const query = `${title} ${paras.map((x) => x.text).join(' ').slice(0, 3000)} ${p?.focus || ''}`;
    const clauses = RG.pickClauses(regs, query, 30).map((c, i) => ({ ...c, rid: `R${i + 1}` }));
    if (!clauses.length) throw new Error('所选法规里没有与本文件相关的条款');
    const r = await llmJson(RG.gapPrompt({ docTitle: title, paras: paras.slice(0, 400), clauses, focus: p?.focus }));
    const res = RG.normalizeGaps(r.data, { paras, clauses });
    return records.create({
      kind: 'gap',
      title: `${regs.every((x) => x.internal) ? '内部标准条款审核' : '差距分析'}：${title}`.slice(0, 120),
      content: { docTitle: title, docId: p?.docId || null, ...res, regsUsed: regs.map((x) => ({ id: x.id, name: x.name, version: x.version, internal: !!x.internal })), clauseCount: clauses.length, focus: p?.focus || '' },
      inputs: [input],
      trace: { model: r.model, promptSha256: r.promptSha256, masked: r.masked, droppedGaps: res.dropped },
      pending: res.gaps.length,
    });
  }
  env.runGap = runGap;
  h('gap.run', (p) => runGap(p));
  h('gap.decide', (p) =>
    records.update(p?.id, (rec) => {
      const g = rec.content.gaps.find((x) => x.id === p.gid);
      if (!g) throw new Error('找不到这条差距');
      if (!['accepted', 'rejected'].includes(p.decision)) throw new Error('请选择 采纳 / 不采纳');
      if (p.decision === 'rejected' && !String(p.note || '').trim()) throw new Error('不采纳须写明理由');
      g.decision = p.decision;
      g.note = String(p.note || '').slice(0, 300);
      g.decidedBy = env.who();
      g.decidedAt = Date.now();
      rec.pending = rec.content.gaps.filter((x) => !x.decision).length;
    }, { action: 'gap.decide', reason: p?.note || null, detail: { gid: p?.gid, decision: p?.decision } }),
  );

  // ───────── 可接受标准合集（F-17） ─────────

  const critAll = () => readJson(P('criteria.json'), { items: [] }).items;
  const critSave = (items) => writeJsonAtomic(P('criteria.json'), { items });
  env.critAll = critAll;
  const verify = (basis) => RG.verifyBasis(basis, { regs: regsAll(), kbParas });

  h('criteria.list', (p) => {
    const q = K.squash(p?.q || '');
    return critAll()
      .filter((c) => !q || K.squash(`${c.project} ${c.test} ${c.criterion} ${c.stage}`).includes(q))
      .filter((c) => !p?.project || c.project === p.project);
  });
  h('criteria.save', (p) => {
    const it = p?.item || {};
    const project = String(it.project || '').trim();
    const test = String(it.test || '').trim();
    const criterion = String(it.criterion || '').trim();
    if (!project || !test || !criterion) throw new Error('确认项目、测试项、可接受标准都要填');
    const items = critAll();
    const basis = verify(it.basis);
    const old = it.id ? items.find((x) => x.id === it.id) : null;
    const next = { id: old ? old.id : newId('ac'), project: project.slice(0, 60), stage: String(it.stage || '').slice(0, 20), test: test.slice(0, 80), criterion: criterion.slice(0, 500), basis, basisOk: basis.length > 0 && basis.every((b) => b.status === 'verified'), note: String(it.note || '').slice(0, 300), status: it.status === 'candidate' ? 'candidate' : 'active', updatedAt: Date.now(), updatedBy: env.who(), createdAt: old ? old.createdAt : Date.now() };
    const list = old ? items.map((x) => (x.id === old.id ? next : x)) : [...items, next];
    critSave(list);
    log(old ? 'criteria.update' : 'criteria.add', { type: 'criteria', id: next.id, title: `${next.project} / ${next.test}` }, { before: old ? { criterion: old.criterion, basis: old.basis.length } : null, after: { criterion: next.criterion, basisOk: next.basisOk } });
    return next;
  });
  h('criteria.remove', (p) => {
    if (!String(p?.reason || '').trim()) throw new Error('删除须写明理由');
    const items = critAll();
    const it = items.find((x) => x.id === p?.id);
    if (!it) throw new Error('没有这条标准');
    critSave(items.filter((x) => x.id !== it.id));
    log('criteria.remove', { type: 'criteria', id: it.id, title: `${it.project} / ${it.test}` }, { before: { criterion: it.criterion }, reason: p.reason });
    return { ok: true };
  });
  h('criteria.reverify', () => {
    const items = critAll().map((c) => {
      const basis = verify(c.basis);
      return { ...c, basis, basisOk: basis.length > 0 && basis.every((b) => b.status === 'verified') };
    });
    critSave(items);
    return { total: items.length, ok: items.filter((x) => x.basisOk).length };
  });
  /** 从知识库中的验证方案 / 报告抽取可接受标准（候选，依据 = 该文件原文，程序核对） */
  h('criteria.extract', async (p) => {
    const d = kbDoc(p?.docId);
    if (!d) throw new Error('知识库里没有这份文件');
    const paras = kbParas(d.id);
    const r = await llmJson(RG.criteriaExtractPrompt(d.title, paras.slice(0, 500)));
    const items = critAll();
    let added = 0;
    let dropped = 0;
    for (const x of Array.isArray(r.data?.items) ? r.data.items : []) {
      const basis = verify([{ kind: 'kb', docId: d.id, docTitle: `${d.title} ${d.number}`, quote: String(x.quote || '') }]);
      if (basis[0].status !== 'verified' || !x.project || !x.test || !x.criterion) {
        dropped++;
        continue;
      }
      items.push({ id: newId('ac'), project: String(x.project).slice(0, 60), stage: String(x.stage || '').slice(0, 20), test: String(x.test).slice(0, 80), criterion: String(x.criterion).slice(0, 500), basis, basisOk: true, note: `从《${d.title}》抽取`, status: 'candidate', createdAt: Date.now(), updatedAt: Date.now(), updatedBy: env.who() });
      added++;
    }
    critSave(items);
    log('criteria.extract', { type: 'kb', id: d.id, title: d.title }, { detail: { added, dropped, model: r.model } });
    return { added, dropped };
  });
  h('criteria.import', async (p) => {
    const f = await ingest(env, p?.file);
    if (!f.isTable) throw new Error('请用 xlsx / csv');
    const rows = f.sheets[0].rows;
    const head = rows[0] || [];
    const col = (re) => head.findIndex((x) => re.test(x));
    const c = { project: col(/确认项目|项目|对象/), stage: col(/阶段/), test: col(/测试|检查项/), criterion: col(/可接受标准|标准/), basis: col(/依据/) };
    if (c.project < 0 || c.criterion < 0) throw new Error('表头至少要有「确认项目」「可接受标准」');
    const items = critAll();
    let n = 0;
    for (const r of rows.slice(1)) {
      if (!r[c.project] || !r[c.criterion]) continue;
      const basis = verify(c.basis >= 0 && r[c.basis] ? [{ kind: 'text', text: r[c.basis] }] : []);
      items.push({ id: newId('ac'), project: r[c.project], stage: c.stage >= 0 ? r[c.stage] : '', test: c.test >= 0 ? r[c.test] || r[c.project] : r[c.project], criterion: r[c.criterion], basis, basisOk: false, note: `导入自 ${f.name}`, status: 'active', createdAt: Date.now(), updatedAt: Date.now(), updatedBy: env.who() });
      n++;
    }
    critSave(items);
    log('criteria.import', { type: 'criteria', id: f.sha256.slice(0, 12), title: f.name }, { detail: { count: n } });
    return { imported: n };
  });
};
