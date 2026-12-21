/**
 * 翻译与英文库 · 审核校对 · 数据分析 · 会议纪要 · 审计 的动作（URS-F-04/05、F-10、F-22～26、F-30、F-34）。
 */
const { writeFileSync, mkdirSync } = require('node:fs');
const { join, extname } = require('node:path');
const T = require('./terms.cjs');
const C = require('./check.cjs');
const S = require('./stats.cjs');
const { ingest, parseStored } = require('./ingest.cjs');
const { toCsv } = require('./table.cjs');
const { buildRevisedDocx } = require('./docx.cjs');
const { buildControlledDocx } = require('./gxpDocx.cjs');
const { readJson, writeJsonAtomic, newId, sha256, aiUsed } = require('./core.cjs');
const { locate } = require('./docText.cjs');
const G = require('./gen.cjs');

/** 包材校稿每条记录最多保存 / 展示的差异处数 */
const PROOF_MAX = 2000;
const AUDIO = new Set(['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.webm', '.amr']);

module.exports = function registerQuality(env) {
  const { h, P, log, records, llmJson, kbDoc, kbParas, hostApi, settings } = env;
  const ex = env.exporters;
  const controlled = (r, blocks, header = {}) => buildControlledDocx({ header: { company: settings().company || '', title: r.title, number: r.docNo || '', version: String(r.version).padStart(2, '0'), ...header }, draft: r.status !== 'approved', ai: aiUsed(r), blocks: [{ text: r.title, style: 'title' }, ...blocks], signatures: env.sigRows(r), rules: settings().bilingual });
  const fileName = (r, suffix = '') => `${r.title}-V${r.version}${suffix}.docx`;

  /** 取文档：知识库 id 或上传文件 */
  async function docFrom(p, label) {
    if (p?.docId) {
      const d = kbDoc(p.docId);
      if (!d) throw new Error(`知识库里没有${label}`);
      return { id: d.id, title: d.title, number: d.number, docType: d.docType, paras: kbParas(d.id) || [], input: { name: d.fileName, sha256: d.sha256, kbDocId: d.id } };
    }
    if (p?.file) {
      const f = await ingest(env, p.file);
      return { id: f.sha256.slice(0, 12), title: f.name.replace(/\.[^.]+$/, ''), number: '', docType: '', paras: f.paras, input: { name: f.name, sha256: f.sha256, rel: f.rel }, ocr: f.ocr };
    }
    if (typeof p?.text === 'string' && p.text.trim()) {
      const paras = p.text.split(/\r?\n/).map((t) => t.trim()).filter(Boolean).map((text, i) => ({ i, page: null, text }));
      return { id: sha256(p.text).slice(0, 12), title: label, number: '', docType: '', paras, input: { name: `${label}（粘贴文字）`, sha256: sha256(p.text) } };
    }
    throw new Error(`请提供${label}`);
  }

  // ───────── 专用英文库（F-05） ─────────

  const termsAll = () => {
    const s = readJson(P('terms/terms.json'), null);
    if (s) return s.items;
    // 首次使用：载入内置初始术语（标注来源，待贵司确认）
    const seed = (env.pkg('resources/terms-seed.json')?.items || []).map((t) => ({ id: newId('tm'), zh: t.zh, en: t.en, cat: t.cat || '', status: 'approved', source: '内置初始术语（待贵司确认）', createdAt: Date.now(), createdBy: '系统' }));
    writeJsonAtomic(P('terms/terms.json'), { items: seed });
    return seed;
  };
  const termsSave = (items) => writeJsonAtomic(P('terms/terms.json'), { items });
  const tmAll = () => readJson(P('terms/tm.json'), { items: [] }).items;

  h('terms.list', (p) => {
    const q = String(p?.q || '').toLowerCase();
    return termsAll().filter((t) => (!p?.status || t.status === p.status) && (!q || `${t.zh} ${t.en} ${t.cat}`.toLowerCase().includes(q)));
  });
  h('terms.save', (p) => {
    const t = p?.term || {};
    const zh = String(t.zh || '').trim();
    const en = String(t.en || '').trim();
    if (!zh || !en) throw new Error('中文和英文都要填');
    const items = termsAll();
    const old = t.id ? items.find((x) => x.id === t.id) : items.find((x) => x.zh === zh);
    const next = { id: old ? old.id : newId('tm'), zh: zh.slice(0, 60), en: en.slice(0, 160), cat: String(t.cat || old?.cat || '').slice(0, 20), status: t.status === 'candidate' ? 'candidate' : 'approved', source: String(t.source || old?.source || '人工维护').slice(0, 120), note: String(t.note || '').slice(0, 200), createdAt: old ? old.createdAt : Date.now(), createdBy: old ? old.createdBy : env.who(), updatedAt: Date.now(), updatedBy: env.who() };
    termsSave(old ? items.map((x) => (x.id === old.id ? next : x)) : [...items, next]);
    log(old ? 'terms.update' : 'terms.add', { type: 'term', id: next.id, title: next.zh }, { before: old ? { en: old.en, status: old.status } : null, after: { en: next.en, status: next.status } });
    return next;
  });
  h('terms.approve', (p) => {
    const ids = new Set(Array.isArray(p?.ids) ? p.ids : []);
    const items = termsAll().map((t) => (ids.has(t.id) ? { ...t, status: 'approved', updatedAt: Date.now(), updatedBy: env.who() } : t));
    termsSave(items);
    log('terms.approve', { type: 'term', id: 'batch', title: `批准 ${ids.size} 条术语` }, { detail: { ids: [...ids].slice(0, 200) } });
    return { approved: ids.size };
  });
  h('terms.remove', (p) => {
    const items = termsAll();
    const t = items.find((x) => x.id === p?.id);
    if (!t) throw new Error('没有这条术语');
    termsSave(items.filter((x) => x.id !== t.id));
    log('terms.remove', { type: 'term', id: t.id, title: t.zh }, { before: { en: t.en }, reason: p.reason || null });
    return { ok: true };
  });
  /** 导入已完成的双语文件：对齐 → 翻译记忆 + 术语候选 */
  h('terms.importBilingual', async (p) => {
    const f = await ingest(env, p?.file);
    const pairs = T.alignBilingual(f.paras);
    if (!pairs.length) throw new Error('没有识别出中英对照（需要「中文段 + 英文段」或同段「中文 英文」）');
    const tm = tmAll();
    const have = new Set(tm.map((x) => x.zh));
    let tmAdded = 0;
    for (const x of pairs) {
      if (have.has(x.zh)) continue;
      tm.push({ zh: x.zh, en: x.en, source: f.name });
      have.add(x.zh);
      tmAdded++;
    }
    writeJsonAtomic(P('terms/tm.json'), { items: tm.slice(-20000) });
    const items = termsAll();
    const known = new Set(items.map((t) => t.zh));
    let candidates = 0;
    for (const c of T.termCandidates(pairs, f.name)) {
      if (known.has(c.zh)) continue;
      items.push({ id: newId('tm'), zh: c.zh, en: c.en, cat: '', status: 'candidate', source: `双语文件：${f.name}`, createdAt: Date.now(), createdBy: env.who() });
      candidates++;
    }
    termsSave(items);
    log('terms.importBilingual', { type: 'term', id: f.sha256.slice(0, 12), title: f.name }, { detail: { pairs: pairs.length, tmAdded, candidates } });
    return { pairs: pairs.length, tmAdded, candidates };
  });

  // ───────── 翻译（F-04/05） ─────────

  /**
   * 翻译。段内换行（Word 软回车）拆成独立的行逐行翻译：整段塞进「#编号｜原文」一行时，模型常只译换行前的第一行。
   * 按字数分批（长段多的文件一批 40 段会让输出超长被截断，后面的段就没有译文）；没返回的段单独补译一次；
   * 译文明显短于原文的标出「可能不完整」交人工确认。
   */
  async function translatePairs(zhParas) {
    const terms = termsAll();
    const tm = new Map(tmAll().map((x) => [x.zh, x.en]));
    const pairs = T.splitLines(zhParas).map((text, i) => ({ i, zh: text, en: tm.get(text) || '', from: tm.has(text) ? 'tm' : null }));
    const todo = pairs.filter((x) => !x.en && /[一-鿿]/.test(x.zh));
    let model = '';
    let masked = false;
    const sums = [];
    const ask = async (batch) => {
      const r = await llmJson(T.translatePrompt(batch, terms));
      model = r.model;
      masked = masked || r.masked;
      sums.push(r.promptSha256);
      const got = new Map((Array.isArray(r.data?.items) ? r.data.items : []).map((x) => [Number(x.i), String(x.en || '').trim()]));
      for (const x of batch) {
        const en = got.get(x.i) || '';
        if (en) {
          x.en = en;
          x.from = 'model';
        } else if (!x.en) x.from = 'missing';
      }
    };
    for (const batch of T.translateBatches(todo)) await ask(batch);
    // 模型漏掉的段：每段单独再译一次（不重试整批，避免重复花费）
    for (const x of todo.filter((y) => !y.en).slice(0, 60)) {
      try {
        await ask([x]);
      } catch {
        /* 仍然缺失，标为缺失交人工 */
      }
    }
    for (const x of pairs) {
      if (!x.en && !/[一-鿿]/.test(x.zh)) {
        x.en = x.zh;
        x.from = 'copy';
      }
      x.issues = [...T.termIssues(x.zh, x.en, terms), ...T.completenessIssues(x.zh, x.en)];
    }
    return { pairs, model, masked, promptSha256: sums };
  }

  h('translate.run', async (p) => {
    let paras;
    let title;
    let input;
    let sourceRecordId = null;
    if (p?.recordId) {
      const src = records.get(p.recordId);
      if (src.kind !== 'doc') throw new Error('只能翻译智能体生成的文件');
      const lines = src.content.mode === 'upgrade' ? src.content.newParas : [src.content.header?.title || src.title, ...(src.content.sections || []).flatMap((s) => [s.title, ...(s.kind === 'table' ? s.rows.map((r) => r.cells.join(' | ')) : s.paragraphs.map((x) => x.text))])];
      paras = lines.filter(Boolean).map((text, i) => ({ i, page: null, text }));
      title = src.title;
      input = { name: `${src.title} V${src.version}`, sha256: src.contentHash, recordId: src.id };
      sourceRecordId = src.id;
    } else {
      const d = await docFrom(p, '待翻译文件');
      paras = d.paras;
      title = d.title;
      input = d.input;
    }
    if (paras.length > 1500) throw new Error('文件太长（超过 1500 段），请分段翻译');
    const t = await translatePairs(paras);
    const review = T.mergeTermReview([], t.pairs); // 术语问题直接进待采纳清单
    const rec = records.create({ kind: 'translate', title: `翻译：${title}`.slice(0, 120), content: { mode: 'translate', sourceRecordId, pairs: t.pairs, inconsistencies: [], review }, inputs: [input], pending: review.length, trace: { model: t.model, promptSha256: t.promptSha256, masked: t.masked, tmHits: t.pairs.filter((x) => x.from === 'tm').length, termIssues: t.pairs.reduce((n, x) => n + x.issues.length, 0) } });
    return rec;
  });

  /** 已有双语文件的一致性检查：术语、同句异译 + 模型复核不精准译文 */
  h('translate.check', async (p) => {
    const d = await docFrom(p, '双语文件');
    const pairs = T.alignBilingual(d.paras).map((x) => ({ ...x, from: 'source', issues: T.termIssues(x.zh, x.en, termsAll()) }));
    if (!pairs.length) throw new Error('没有识别出中英对照');
    const inconsistencies = T.inconsistencies(pairs);
    let review = [];
    let trace = {};
    if (p?.review !== false) {
      const r = await llmJson(T.reviewPrompt(pairs.slice(0, 300), termsAll()));
      review = T.normalizeReview(r.data, pairs);
      trace = { model: r.model, promptSha256: r.promptSha256, masked: r.masked };
    }
    review = T.mergeTermReview(review, pairs);
    return records.create({ kind: 'translate', title: `译文核查：${d.title}`.slice(0, 120), content: { mode: 'check', pairs, inconsistencies, review }, inputs: [d.input], trace, pending: review.length });
  });

  h('translate.review', async (p) => {
    const rec = records.get(p?.id);
    const r = await llmJson(T.reviewPrompt(rec.content.pairs.slice(0, 300), termsAll()));
    // 重新复核：已处理的条目保留，新的模型建议 + 仍存在的术语问题进待采纳
    const kept = (rec.content.review || []).filter((x) => x.decision);
    const review = T.mergeTermReview([...kept, ...T.normalizeReview(r.data, rec.content.pairs).map((x) => ({ ...x, id: `m${Date.now().toString(36)}${x.id}` }))], rec.content.pairs);
    return records.update(rec.id, (x) => {
      x.content.review = review;
      x.pending = review.filter((y) => !y.decision).length;
      x.trace.review = { model: r.model, promptSha256: r.promptSha256 };
    }, { action: 'translate.review', detail: { issues: review.length } });
  });

  /** 采纳复核建议；toTerm=true 时把建议术语固化进英文库（已批准） */
  h('translate.decide', (p) => {
    let termAdded = null;
    const rec = records.update(p?.id, (x) => {
      const it = x.content.review.find((r) => r.id === p.rid);
      if (!it) throw new Error('没有这条建议');
      if (it.decision) throw new Error('这条建议已经处理过了');
      const pair = x.content.pairs.find((q) => q.i === it.i);
      // 采纳的整句：人改过的（text）优先，否则用建议；术语条目没有建议时必须人工改好
      const text = String(p.text ?? '').trim() || it.suggestion;
      if (p.accept) {
        if (!text) throw new Error('这条没有建议译文，请先在框里按术语改好整句再采纳');
        if (it.term && it.source === 'term' && !T.hasTerm(text, it.term.en)) throw new Error(`修改后的译文仍没有用「${it.term.en}」`);
      }
      it.decision = p.accept ? 'accepted' : 'rejected';
      it.decidedBy = env.who();
      if (p.accept) {
        if (text !== it.suggestion) it.edited = text;
        if (pair) {
          pair.en = text;
          pair.from = 'review';
          pair.issues = [...T.termIssues(pair.zh, pair.en, termsAll()), ...(pair.issues || []).filter((y) => y.type !== 'term')];
        }
        if (p.toTerm && it.term) termAdded = it.term;
      }
      x.content.review = T.mergeTermReview(x.content.review, x.content.pairs);
      x.pending = x.content.review.filter((r) => !r.decision).length;
    }, { action: 'translate.decide', detail: { rid: p?.rid, accept: !!p?.accept, toTerm: !!p?.toTerm } });
    if (termAdded) module.exports.__addTerm(env, termAdded, `译文复核：${rec.title}`);
    return rec;
  });
  h('translate.editPair', (p) =>
    records.update(p?.id, (x) => {
      const pair = x.content.pairs.find((q) => q.i === p.i);
      if (!pair) throw new Error('没有这一段');
      pair.en = String(p.en || '').trim();
      pair.from = 'manual';
      pair.issues = [...T.termIssues(pair.zh, pair.en, termsAll()), ...(pair.issues || []).filter((y) => y.type !== 'term')];
      // 改对了术语的段：待处理的术语建议自动标为已修正；改出新的术语问题：补进待采纳
      x.content.review = T.mergeTermReview(x.content.review || [], x.content.pairs);
      x.pending = x.content.review.filter((r) => !r.decision).length;
    }, { action: 'translate.edit', detail: { i: p?.i } }),
  );
  /** 译文写回翻译记忆（人确认过的译文才写） */
  h('translate.toMemory', (p) => {
    const rec = records.get(p?.id);
    if (rec.status !== 'approved') throw new Error('译文批准后才能写入翻译记忆');
    const tm = tmAll();
    const idx = new Map(tm.map((x, i) => [x.zh, i]));
    let n = 0;
    for (const x of rec.content.pairs) {
      if (!x.en || x.zh === x.en) continue;
      if (idx.has(x.zh)) tm[idx.get(x.zh)] = { zh: x.zh, en: x.en, source: rec.title };
      else tm.push({ zh: x.zh, en: x.en, source: rec.title });
      n++;
    }
    writeJsonAtomic(P('terms/tm.json'), { items: tm.slice(-20000) });
    records.log(rec, 'translate.toMemory', { detail: { pairs: n } });
    return { added: n };
  });

  ex.translate = (r, format) => {
    const pairs = r.content.pairs.filter((x) => x.zh);
    if (format === 'report') {
      const blocks = [
        { text: '一、术语问题', style: 'h1' },
        { table: [['段', '中文', '英文', '问题'], ...pairs.filter((x) => x.issues.length).map((x) => [String(x.i + 1), x.zh.slice(0, 80), x.en.slice(0, 120), x.issues.map((i) => i.msg).join('；')])] },
        { text: '二、同句异译', style: 'h1' },
        { table: [['中文', '译法（段号）'], ...r.content.inconsistencies.map((x) => [x.zh, x.variants.map((v) => `${v.en}（${v.paras.map((i) => i + 1).join('、')}）`).join('\n')])] },
        { text: '三、复核建议', style: 'h1' },
        { table: [['段', '问题', '建议', '处理'], ...r.content.review.map((x) => [String(x.i + 1), x.problem, x.edited || x.suggestion || '（待人工按术语修改）', { accepted: '采纳', rejected: '不采纳', fixed: '已修正' }[x.decision] || '待定'])] },
      ];
      return { name: fileName(r, '-核查报告'), buffer: controlled(r, blocks) };
    }
    const docTitle = String(r.title || '').replace(/^(翻译|译文核查)：/, '');
    const blocks = T.bilingualBlocks(pairs, docTitle);
    return { name: fileName(r, '-双语'), buffer: buildControlledDocx({ header: { company: settings().company || '', title: docTitle.slice(0, 60), version: String(r.version).padStart(2, '0') }, draft: r.status !== 'approved', ai: aiUsed(r), blocks, signatures: env.sigRows(r), rules: settings().bilingual }) };
  };

  // ───────── 包材校稿（F-10） ─────────

  /** 未保存 / 未展示的差异数（旧记录只有 truncated 标记、没记总数时至少算 1 处，照样拦提交） */
  const proofHidden = (c) => (c.hiddenDiffs != null ? c.hiddenDiffs : c.truncated ? 1 : 0);
  const proofPending = (c) => c.diffs.filter((d) => !d.decision).length + c.keyFields.filter((k) => !k.decision).length + proofHidden(c);

  h('proof.run', async (p) => {
    const a = await docFrom(p?.approved, '批准稿');
    const b = await docFrom(p?.sample, '印刷样稿');
    const diffs = C.proofDiff(a.paras, b.paras, { ignorePunct: !!p?.ignorePunct });
    const keys = C.keyFieldCheck(a.paras.map((x) => x.text).join('\n'), b.paras.map((x) => x.text).join('\n'));
    // 差异超过上限只保存 / 展示前 PROOF_MAX 处；没展示的那些没人看过，始终计入待确认（记录不能提交审核）
    const hiddenDiffs = Math.max(0, diffs.length - PROOF_MAX);
    const pending = diffs.length + keys.filter((k) => !k.ok).length;
    return records.create({ kind: 'proof', title: `包材校稿：${p?.title || b.title}`.slice(0, 120), content: { approvedTitle: a.title, sampleTitle: b.title, diffs: diffs.slice(0, PROOF_MAX), truncated: hiddenDiffs > 0, totalDiffs: diffs.length, hiddenDiffs, keyFields: keys.map((k, i) => ({ ...k, id: `k${i + 1}`, decision: k.ok ? 'ok' : null })), ignorePunct: !!p?.ignorePunct, sampleOcr: !!b.ocr, approvedParas: a.paras, sampleParas: b.paras }, inputs: [a.input, b.input], trace: { method: '逐字比对（Myers 差分，忽略空白与全半角）+ 关键字段核对' }, pending });
  });
  h('proof.decide', (p) =>
    records.update(p?.id, (x) => {
      const list = String(p.did).startsWith('k') ? x.content.keyFields : x.content.diffs;
      const it = list.find((d) => d.id === p.did);
      if (!it) throw new Error('没有这一处');
      if (!['error', 'acceptable'].includes(p.decision)) throw new Error('请选择 确认差错 / 可接受');
      if (p.decision === 'acceptable' && !String(p.note || '').trim()) throw new Error('判为可接受须写明理由');
      it.decision = p.decision;
      it.note = String(p.note || '').slice(0, 300);
      it.decidedBy = env.who();
      it.decidedAt = Date.now();
      x.pending = proofPending(x.content);
    }, { action: 'proof.decide', reason: p?.note || null, detail: { did: p?.did, decision: p?.decision } }),
  );
  ex.proof = (r) => {
    const c = r.content;
    const dec = { error: '确认差错', acceptable: '可接受', ok: '一致' };
    const hidden = proofHidden(c);
    const total = c.totalDiffs ?? c.diffs.length;
    const blocks = [
      { text: `批准稿：${c.approvedTitle}　样稿：${c.sampleTitle}${c.sampleOcr ? '（样稿为扫描件，文字经 OCR 识别）' : ''}`, style: 'note' },
      ...(hidden ? [{ text: c.totalDiffs != null ? `差异共 ${total} 处，超过 ${PROOF_MAX} 处：本报告只列出前 ${c.diffs.length} 处，其余 ${hidden} 处未逐处确认，本校稿结论不完整、不能作为放行依据。` : `差异超过 ${PROOF_MAX} 处：本报告只列出前 ${c.diffs.length} 处，其余差异未逐处确认，本校稿结论不完整、不能作为放行依据。`, style: 'warn' }] : []),
      { text: '一、关键字段核对', style: 'h1' },
      { table: [['字段', '批准稿', '样稿', '结论'], ...c.keyFields.map((k) => [k.field, k.approved, k.sample, k.ok ? '一致' : dec[k.decision] || '待确认'])] },
      { text: `二、逐字比对差异（共 ${hidden && c.totalDiffs == null ? `${c.diffs.length}+` : total} 处${hidden ? `，列出前 ${c.diffs.length} 处` : ''}，确认差错 ${c.diffs.filter((d) => d.decision === 'error').length} 处）`, style: 'h1' },
      { table: [['序号', '类型', '级别', '批准稿', '样稿', '样稿位置上下文', '校对结论', '说明'], ...c.diffs.map((d, i) => [String(i + 1), `${d.kind}·${d.type}`, d.level, d.approvedText || '（无）', d.sampleText || '（无）', d.sampleContext, dec[d.decision] || '待确认', d.note || ''])] },
      { text: '比对方法：程序逐字比对（忽略空白与全半角差异），差异逐处由校对人确认；漏检 / 误报的可接受标准待用户方定义。', style: 'note' },
    ];
    return { name: fileName(r, '-校稿报告'), buffer: controlled(r, blocks) };
  };

  // ───────── 关键参数联动校对（F-22） ─────────

  h('param.run', async (p) => {
    const ids = Array.isArray(p?.docIds) ? p.docIds : [];
    if (ids.length < 2) throw new Error('请至少选择 2 份同一产品的文件');
    const docs = ids.map((id) => kbDoc(id)).filter(Boolean).map((d) => ({ id: d.id, title: d.title, number: d.number, docType: d.docType, paras: kbParas(d.id) || [], sha256: d.sha256, fileName: d.fileName }));
    const all = [];
    let dropped = 0;
    const traces = [];
    for (const d of docs) {
      const r = await llmJson(C.paramPrompt({ ...d, paras: d.paras.slice(0, 600) }));
      const n = C.normalizeParams(r.data, d);
      all.push(...n.params);
      dropped += n.dropped;
      traces.push({ docId: d.id, model: r.model, promptSha256: r.promptSha256, params: n.params.length, dropped: n.dropped });
    }
    const groups = C.alignParams(all).map((g, i) => ({ ...g, id: `p${i + 1}` }));
    return records.create({ kind: 'param', title: `关键参数联动校对：${p?.product || docs.map((d) => d.title).join(' / ')}`.slice(0, 120), content: { product: p?.product || '', docs: docs.map(({ paras, ...d }) => d), params: all, groups, dropped }, inputs: docs.map((d) => ({ name: d.fileName, sha256: d.sha256, kbDocId: d.id })), trace: { perDoc: traces }, pending: groups.filter((g) => !g.consistent).length });
  });
  /** 选定基准值（以某份文件为准，或手填），写理由 */
  h('param.setBaseline', (p) =>
    records.update(p?.id, (x) => {
      const g = x.content.groups.find((q) => q.id === p.gid);
      if (!g) throw new Error('没有这个参数组');
      const v = String(p.value || '').trim();
      if (!v) throw new Error('请填写基准值');
      if (!String(p.note || '').trim()) throw new Error('请写明以此为准的依据');
      g.baseline = { value: v, note: String(p.note).slice(0, 300), by: env.who(), at: Date.now() };
      x.pending = x.content.groups.filter((q) => !q.consistent && !q.baseline).length;
    }, { action: 'param.baseline', reason: p?.note || null, detail: { gid: p?.gid, value: p?.value } }),
  );
  /** 某份文件的修订稿（Word 修订痕迹）：把不一致的参数值改成基准值；原文件不动 */
  const revisedFor = (r, docId) => {
    const c = r.content;
    const d = c.docs.find((x) => x.id === docId);
    if (!d) throw new Error('没有这份文件');
    const paras = kbParas(docId) || [];
    const changes = [];
    for (const g of c.groups.filter((q) => q.baseline)) {
      for (const it of g.items.filter((x) => x.docId === docId)) {
        if (C.normValue(it.value, it.unit) === C.normValue(g.baseline.value, '') || C.normValue(it.value, it.unit) === C.normValue(g.baseline.value, it.unit)) continue;
        const para = paras.find((q) => q.i === it.para);
        if (!para || !para.text.includes(it.value)) continue;
        changes.push({ para: it.para, quote: it.value, action: 'replace', suggestion: g.baseline.value.replace(it.unit, '').trim() || g.baseline.value, note: `【参数联动】${g.name}：统一为 ${g.baseline.value}。依据：${g.baseline.note}` });
      }
    }
    if (!changes.length) throw new Error('这份文件没有需要修改的参数');
    return { name: `${d.title}-参数联动修订稿.docx`, buffer: buildRevisedDocx(paras, changes, { author: 'GxP AI 智能体', title: d.title }).buffer };
  };
  ex.param = (r, format) => {
    if (String(format).startsWith('revised:')) return revisedFor(r, String(format).slice(8));
    const c = r.content;
    const blocks = [
      { text: `参与校对文件：${c.docs.map((d) => `${d.title}${d.number ? `（${d.number}）` : ''}`).join('；')}`, style: 'note' },
      { text: '一、不一致参数', style: 'h1' },
      { table: [['参数', '文件', '数值', '原文', '基准值', '依据'], ...c.groups.filter((g) => !g.consistent).flatMap((g) => g.items.map((it, k) => [k ? '' : g.name, it.docTitle, `${it.value}${it.unit ? ` ${it.unit}` : ''}`, it.quote, k ? '' : g.baseline?.value || '待确定', k ? '' : g.baseline?.note || '']))] },
      { text: '二、一致参数', style: 'h1' },
      { table: [['参数', '数值', '文件数'], ...c.groups.filter((g) => g.consistent).map((g) => [g.name, `${g.items[0].value}${g.items[0].unit ? ` ${g.items[0].unit}` : ''}`, String(new Set(g.items.map((x) => x.docId)).size)])] },
      { text: '说明：参数由模型抽取、原文经程序核对；修改只以修订稿形式输出，已生效文件须按变更控制流程修订。', style: 'note' },
    ];
    return { name: fileName(r, '-联动校对报告'), buffer: controlled(r, blocks) };
  };

  // ───────── 异常审核（F-23） ─────────

  async function runAnomaly(p) {
    const d = await docFrom(p, '待审核文件 / 批记录');
    const rules = C.ruleFindings(d.paras);
    let ai = { findings: [], dropped: 0 };
    let trace = { rules: rules.length };
    if (p?.useAi !== false) {
      const r = await llmJson(C.anomalyPrompt(d.title, d.paras.slice(0, 800), rules));
      ai = C.normalizeAnomalies(r.data, d.paras);
      trace = { ...trace, model: r.model, promptSha256: r.promptSha256, masked: r.masked, aiDropped: ai.dropped };
    }
    const findings = [...rules, ...ai.findings].map((f, i) => ({ ...f, id: `f${i + 1}`, decision: null, note: '' }));
    return records.create({ kind: 'anomaly', title: `异常审核：${d.title}`.slice(0, 120), content: { docTitle: d.title, findings, ocr: !!d.ocr, paras: d.paras.slice(0, 3000) }, inputs: [d.input], trace, pending: findings.length });
  }
  h('anomaly.run', (p) => runAnomaly(p));

  /**
   * 封装好的文件审核工作流（一键）：① 编号 / 版本 / 引用核对 → ② 按公司内部现行标准（及所选法规）逐条审核 → ③ 异常审核。
   * 每一步各出一条受控记录，步骤与结果写进审计；某步失败按出错策略中断，已完成的步骤保留。
   */
  h('flow.reviewDoc', async (p) => {
    const d = kbDoc(p?.docId);
    if (!d) throw new Error('请从知识库选择待审核文件');
    const flowId = newId('flow');
    const steps = [];
    const runStep = async (name, fn) => {
      const t0 = Date.now();
      try {
        const r = await fn();
        steps.push({ name, ok: true, recordId: r.id, title: r.title, pending: r.pending || 0, ms: Date.now() - t0 });
        return true;
      } catch (e) {
        // 模型调用已按出错策略重试过；仍失败则中断工作流，转人工处理（已完成的步骤保留）
        steps.push({ name, ok: false, error: e.message, ms: Date.now() - t0 });
        return false;
      }
    };
    let go = await runStep('编号 / 版本 / 引用核对', async () => env.refsRecord(d.id));
    if (go && ((p.stdDocIds || []).length || (p.regIds || []).length)) go = await runStep('按内部现行标准与法规逐条审核', () => env.runGap({ docId: d.id, stdDocIds: p.stdDocIds, regIds: p.regIds, focus: p.focus }));
    if (go) await runStep('异常审核', () => runAnomaly({ docId: d.id, useAi: p.useAi !== false }));
    log('flow.reviewDoc', { type: 'flow', id: flowId, title: `文件审核工作流：${d.title}` }, { detail: { steps } });
    return { flowId, doc: { id: d.id, title: d.title, number: d.number }, steps, stopped: steps.some((x) => !x.ok) };
  });
  h('anomaly.decide', (p) =>
    records.update(p?.id, (x) => {
      const f = x.content.findings.find((q) => q.id === p.fid);
      if (!f) throw new Error('没有这条异常');
      if (!['confirmed', 'dismissed'].includes(p.decision)) throw new Error('请选择 属实 / 不属实');
      if (!String(p.note || '').trim()) throw new Error('请写明确认意见（属实写处理方式，不属实写理由）');
      f.decision = p.decision;
      f.note = String(p.note).slice(0, 300);
      f.decidedBy = env.who();
      f.decidedAt = Date.now();
      x.pending = x.content.findings.filter((q) => !q.decision).length;
    }, { action: 'anomaly.decide', reason: p?.note || null, detail: { fid: p?.fid, decision: p?.decision } }),
  );
  ex.anomaly = (r) => {
    const c = r.content;
    const dec = { confirmed: '属实', dismissed: '不属实' };
    const blocks = [
      { text: `审核对象：${c.docTitle}${c.ocr ? '（扫描件，文字经 OCR 识别）' : ''}；程序规则检出 ${c.findings.filter((f) => f.source === 'rule').length} 条，AI 提示 ${c.findings.filter((f) => f.source === 'ai').length} 条；属实 ${c.findings.filter((f) => f.decision === 'confirmed').length} 条。`, style: 'note' },
      { table: [['序号', '来源', '类型', '级别', '说明', '原文位置', '审核人确认', '确认意见'], ...c.findings.map((f, i) => [String(i + 1), f.source === 'rule' ? '程序规则' : 'AI 提示', f.type, f.severity, f.desc, `第 ${f.para + 1} 段${f.page ? ` / 第 ${f.page} 页` : ''}：${f.quote}`, `${dec[f.decision] || '待确认'}${f.decidedBy ? `（${f.decidedBy}）` : ''}`, f.note || ''])] },
      { text: '每条异常均由审核人逐条确认后方可出具本报告；漏检允许范围待用户方定义。', style: 'note' },
    ];
    return { name: fileName(r, '-异常审核报告'), buffer: controlled(r, blocks) };
  };

  // ───────── 数据分析（F-25/26） ─────────

  /** 预览：表头、前几行、建议的时间列与测点列 */
  h('stats.preview', async (p) => {
    const f = await ingest(env, p?.file);
    if (!f.isTable) throw new Error('请上传 xlsx / csv 数据表');
    return { ref: { name: f.name, sha256: f.sha256, rel: f.rel }, sheets: f.sheets.map((s) => ({ name: s.name, rows: s.rows.length - 1, head: s.rows[0] || [], sample: s.rows.slice(1, 6) })) };
  });
  h('stats.mapping', async (p) => {
    if (!p?.ref?.rel) throw new Error('请先上传数据表');
    const f = await parseStored(env, p.ref);
    const sh = f.sheets.find((s) => s.name === p.sheet) || f.sheets[0];
    const t0 = Date.now();
    const m = S.mapping(sh.rows, { ...p.options, decimals: Number.isInteger(p.options?.decimals) ? p.options.decimals : settings().mapping.decimals });
    const ms = Date.now() - t0;
    return records.create({ kind: 'stats', title: String(p.title || `库房验证统计：${f.name}`).slice(0, 120), content: { fileName: f.name, sheet: sh.name, result: m, facts: S.mappingFactsText(m), ms }, inputs: [{ name: f.name, sha256: f.sha256 }], trace: { method: '程序计算（口径见报告）', ms } });
  });
  ex.stats = (r, format) => {
    const m = r.content.result;
    if (format === 'csv') {
      const rows = [['测点', '数据个数', '最大值', '最大值时刻', '最小值', '最小值时刻', '平均值', '标准差', '波动度(±)', '偏差值', '低于下限', '高于上限', 'MKT'], ...m.probes.map((p) => [p.name, p.n, p.max, p.maxAt, p.min, p.minAt, p.mean, p.sd, p.fluctuation, p.deviation ?? '', p.low, p.high, p.mkt ?? ''])];
      return { name: `${r.title}-测点统计.csv`, buffer: Buffer.from(toCsv(rows)), filters: [{ name: 'CSV', extensions: ['csv'] }] };
    }
    const o = m.overall;
    const blocks = [
      { text: `数据文件：${r.content.fileName}（${r.content.sheet}），${o.probes} 个测点、${o.rows} 行、${o.points} 个有效数据点；计算用时 ${r.content.ms} ms。`, style: 'note' },
      { text: '一、总体结果', style: 'h1' },
      { table: [['统计量', '结果', '位置 / 说明'], ['最大值', String(o.max.value), `${o.max.probe}，${o.max.at}`], ['最小值', String(o.min.value), `${o.min.probe}，${o.min.at}`], ['平均最大', String(o.meanMax.value), o.meanMax.probe], ['平均最小', String(o.meanMin.value), o.meanMin.probe], ['总体平均', String(o.mean), ''], ['波动度', `±${o.fluctuation.value}`, `${o.fluctuation.probe}（${o.fluctuation.basis}）`], ['均匀度', String(o.uniformity ?? '—'), o.maxSpread ? `单一时刻最大温差 ${o.maxSpread.value}（${o.maxSpread.at}）` : ''], ['偏差值', o.deviation ? String(o.deviation.value) : '未给设定值', o.deviation ? `${o.deviation.probe}，设定值 ${o.deviation.setpoint}` : ''], ['超限点数', `低 ${o.out.low} / 高 ${o.out.high}`, `限度 ${o.out.lower ?? '—'} ~ ${o.out.upper ?? '—'}`], ['MKT', String(o.mkt ?? '—'), ''], ['结论', o.pass == null ? '未给限度' : o.pass ? '全部测点在限度内' : '存在超限', '']] },
      { text: '二、各测点统计', style: 'h1' },
      { table: [['测点', 'n', '最大', '最小', '平均', '波动度', '偏差', '超限'], ...m.probes.map((p) => [p.name, String(p.n), String(p.max), String(p.min), String(p.mean), `±${p.fluctuation}`, p.deviation == null ? '—' : String(p.deviation), String(p.low + p.high)])] },
      { text: '三、统计口径（默认口径，待用户方确认 · 附录 B）', style: 'h1' },
      { table: [['统计量', '定义'], ...m.definitions] },
    ];
    return { name: fileName(r, '-统计报告'), buffer: controlled(r, blocks) };
  };

  h('factor.run', async (p) => {
    const tables = [];
    const inputs = [];
    for (const f0 of Array.isArray(p?.files) ? p.files : []) {
      const f = f0.datasetId ? env.datasetRef(f0.datasetId) : f0;
      const x = f.rel ? await parseStored(env, f) : await ingest(env, f);
      if (!x.isTable) throw new Error(`「${x.name}」不是表格`);
      for (const sh of x.sheets) tables.push({ name: `${x.name}${x.sheets.length > 1 ? `/${sh.name}` : ''}`, rows: sh.rows });
      inputs.push({ name: x.name, sha256: x.sha256 });
    }
    if (!tables.length) throw new Error('请上传物料检测、中控、生产参数、成品检验等数据表（需有批号列）');
    const res = S.factors(tables, p.target || {});
    let narrative = '';
    let trace = { method: res.basis };
    if (p?.explain !== false) {
      const top = res.ranking.slice(0, 8);
      const prompt = `你是制药企业工艺 / 质量分析人员。下面是程序对异常批与正常批逐因素比较后的排序结果（关联强度 0–1）。请用中文写一段辅助分析：最可能的因素及理由、建议进一步核实的调查方向。只依据下列数据，不要编造数据；明确说明关联不等于因果。
异常判定：${JSON.stringify(p.target)}；共 ${res.batches} 批，异常 ${res.nAbnormal} 批：${res.abnormal.join('、')}
${top.map((x, i) => `${i + 1}. ${x.factor}（${x.type === 'number' ? '数值' : '分类'}）强度 ${x.strength}；${x.direction}${x.type === 'number' ? `；异常批均值 ${x.meanAbnormal}，正常批均值 ${x.meanNormal}` : ''}`).join('\n')}
只输出 JSON：{"text": "辅助分析"}`;
      const r = await llmJson(prompt);
      narrative = String(r.data?.text || '').slice(0, 4000);
      const allowed = new Set();
      for (const x of top) [x.strength, x.meanAbnormal, x.meanNormal, x.nAbnormal, x.nNormal].forEach((v) => S.addNumber(allowed, v));
      [res.batches, res.nAbnormal, res.nNormal, Number(p.target?.value)].forEach((v) => S.addNumber(allowed, v));
      for (const x of top) for (const m of String(x.direction).matchAll(/\d+(?:\.\d+)?/g)) S.addNumber(allowed, Number(m[0]));
      const bad = G.numbersIn(narrative).filter((n) => !G.numberAllowed(n, allowed));
      trace = { ...trace, model: r.model, promptSha256: r.promptSha256, masked: r.masked, numberIssues: [...new Set(bad)] };
    }
    return records.create({ kind: 'factor', title: String(p.title || '异常因素分析').slice(0, 120), content: { target: p.target, result: res, narrative }, inputs, trace });
  });
  ex.factor = (r) => {
    const c = r.content;
    const blocks = [
      { text: '本报告为辅助分析，不替代偏差调查结论。', style: 'warn' },
      { text: `共 ${c.result.batches} 批，异常 ${c.result.nAbnormal} 批（${c.result.abnormal.join('、')}）。`, style: 'p' },
      { text: '一、因素排序', style: 'h1' },
      { table: [['排名', '因素', '类型', '关联强度', '表现'], ...c.result.ranking.slice(0, 30).map((x, i) => [String(i + 1), x.factor, x.type === 'number' ? '数值' : '分类', String(x.strength), x.direction])] },
      { text: c.result.basis, style: 'note' },
      c.narrative ? { text: '二、辅助分析', style: 'h1' } : null,
      c.narrative ? { text: c.narrative, style: 'p' } : null,
      r.trace.numberIssues?.length ? { text: `注意：辅助分析中以下数字未在计算结果中找到，请核实：${r.trace.numberIssues.join('、')}`, style: 'warn' } : null,
    ].filter(Boolean);
    return { name: fileName(r, '-异常因素分析'), buffer: controlled(r, blocks) };
  };

  // ───────── 差距分析 / 文件核对 导出（动作在 api-kb） ─────────

  ex.gap = (r) => {
    const c = r.content;
    const dec = { accepted: '采纳', rejected: '不采纳' };
    const blocks = [
      { text: `分析对象：${c.docTitle}；法规：${c.regsUsed.map((x) => `${x.name}${x.version ? `（${x.version}）` : ''}`).join('、')}`, style: 'note' },
      c.summary ? { text: c.summary, style: 'p' } : null,
      { text: `一、差距与整改方案（${c.gaps.length} 项）`, style: 'h1' },
      { table: [['序号', '级别', '法规条款', '条款原文', '文件现状', '差距', '整改方案', '处理'], ...c.gaps.map((g, i) => [String(i + 1), g.severity, `${g.regName} ${g.no}`, g.clauseQuote, g.sopQuote ? `第 ${g.sopPara + 1} 段：${g.sopQuote}` : '文件未覆盖', g.gap, g.remediation, `${dec[g.decision] || '待定'}${g.note ? `：${g.note}` : ''}`])] },
      c.covered?.length ? { text: `已满足的条款：${c.covered.join('、')}`, style: 'note' } : null,
      { text: `条款原文均由程序在法规库中核对；找不到原文的差距项已丢弃（${r.trace.droppedGaps || 0} 项）。法规库版本与更新时效以导入记录为准。`, style: 'note' },
    ].filter(Boolean);
    return { name: fileName(r, '-差距分析'), buffer: controlled(r, blocks) };
  };
  ex.doccheck = (r) => {
    const c = r.content;
    const blocks = [
      c.list ? { text: `一、对照文件清单《${c.listName}》：${c.list.total} 条，不一致 ${c.list.bad} 条`, style: 'h1' } : { text: '一、未提供文件清单', style: 'h1' },
      c.list ? { table: [['编号', '清单名称', '清单版本', '知识库名称', '知识库版本', '结论'], ...c.list.items.map((x) => [x.number, x.title, x.version, x.docTitle || '—', x.docVersion || '—', x.ok ? '一致' : x.issues.map((i) => i.msg).join('；')])] } : null,
      c.list && c.list.extra.length ? { text: `清单外的文件：${c.list.extra.map((x) => `${x.number || '无编号'} ${x.title}`).join('；')}`, style: 'note' } : null,
      { text: '二、文件内引用核对', style: 'h1' },
      { table: [['文件', '位置', '引用', '问题'], ...c.refs.flatMap((d) => d.issues.map((x) => [`${d.number} ${d.title}`, `第 ${x.para + 1} 段`, x.ref, x.msg]))] },
      { text: '三、未识别编号或版本的文件', style: 'h1' },
      { table: [['文件', '编号', '版本'], ...c.missingMeta.map((x) => [x.title || x.fileName, x.number || '未识别', x.version || '未识别'])] },
    ].filter(Boolean);
    return { name: fileName(r, '-文件核对'), buffer: controlled(r, blocks) };
  };

  // ───────── 会议纪要（F-34） ─────────

  /** 录音：先走 App 语音识别服务（qiye_api），wav 可走本机 Whisper；或直接给文字稿 */
  h('minutes.transcribe', async (p) => {
    const name = String(p?.file?.name || 'audio').replace(/[\\/:*?"<>|]/g, '_');
    const ext = extname(name).toLowerCase();
    if (!AUDIO.has(ext)) throw new Error('支持 mp3 / wav / m4a / aac / ogg / flac / webm / amr');
    const buf = Buffer.from(String(p.file.base64 || ''), 'base64');
    if (!buf.length) throw new Error('录音是空的');
    if (buf.length > 200 * 1024 * 1024) throw new Error('录音超过 200MB');
    const hash = sha256(buf);
    const abs = env.dataPath(`gxp-agent/inputs/${hash.slice(0, 16)}/${name}`);
    mkdirSync(join(abs, '..'), { recursive: true });
    writeFileSync(abs, buf);
    let text = '';
    let engine = '';
    const asr = env.asr();
    if (ext === '.wav' && asr) {
      const r = await asr(buf.toString('base64'), { language: 'zh', segmented: true, timeoutMs: 1_800_000 });
      if (r?.ok && r.text) {
        text = r.text;
        engine = `本机语音模型${r.model ? `（${r.model}）` : ''}`;
      }
    }
    if (!text) {
      text = await hostApi.transcribe(abs);
      engine = 'App 语音识别服务';
    }
    log('minutes.transcribe', { type: 'audio', id: hash.slice(0, 12), title: name }, { detail: { engine, chars: text.length } });
    return { text, engine, sha256: hash, name };
  });

  h('minutes.generate', async (p) => {
    const transcript = String(p?.transcript || '').trim();
    if (transcript.length < 10) throw new Error('请先转写录音或粘贴会议文字稿');
    const paras = transcript.split(/\r?\n+/).map((t) => t.trim()).filter(Boolean).map((text, i) => ({ i, page: null, text }));
    const prompt = `把下面的会议记录整理成会议纪要。只依据记录内容，不要补充记录里没有的结论、人名和日期；没有明确负责人或期限的写“待定”。
会议主题：${p.title || '（未填）'}　参会人：${p.attendees || '（未填）'}

【记录】
${paras.map((x) => x.text).join('\n').slice(0, 40000)}

只输出 JSON：{"summary": "会议概要", "items": [{"topic": "议题", "discussion": "讨论要点", "conclusion": "结论", "quote": "支持该结论的记录原文（逐字 8–60 字）"}], "actions": [{"task": "行动项", "owner": "负责人", "due": "期限", "quote": "记录原文"}]}`;
    const r = await llmJson(prompt);
    const chk = (q) => {
      const loc = q ? locate(paras, q) : null;
      return loc && !loc.approx ? { para: loc.para } : null;
    };
    const items = (Array.isArray(r.data?.items) ? r.data.items : []).map((x) => ({ topic: String(x.topic || ''), discussion: String(x.discussion || ''), conclusion: String(x.conclusion || ''), quote: String(x.quote || ''), verified: !!chk(x.quote) }));
    const actions = (Array.isArray(r.data?.actions) ? r.data.actions : []).map((x) => ({ task: String(x.task || ''), owner: String(x.owner || '待定'), due: String(x.due || '待定'), quote: String(x.quote || ''), verified: !!chk(x.quote) }));
    return records.create({ kind: 'minutes', title: `会议纪要：${p.title || new Date().toLocaleDateString('zh-CN')}`.slice(0, 120), content: { meetingTitle: p.title || '', attendees: p.attendees || '', date: p.date || '', summary: String(r.data?.summary || ''), items, actions, transcript: transcript.slice(0, 200000), engine: p.engine || '文字稿' }, inputs: p.sha256 ? [{ name: p.audioName || '录音', sha256: p.sha256 }] : [{ name: '文字稿', sha256: sha256(transcript) }], trace: { model: r.model, promptSha256: r.promptSha256, masked: r.masked, unverified: items.filter((x) => !x.verified).length + actions.filter((x) => !x.verified).length } });
  });
  ex.minutes = (r) => {
    const c = r.content;
    const blocks = [
      { table: [['会议主题', c.meetingTitle || '—'], ['日期', c.date || '—'], ['参会人', c.attendees || '—'], ['记录来源', c.engine]], headRow: false },
      { text: '一、会议概要', style: 'h1' },
      { text: c.summary || '—', style: 'p' },
      ...(c.speakers?.length ? [{ text: '二、各发言人发言要点', style: 'h1' }, { table: [['发言人', '发言要点', '依据（发言段）'], ...c.speakers.map((x) => [`${x.name}${x.dept ? `（${x.dept}）` : ''}`, x.points.length ? x.points.map((y, n) => `${n + 1}. ${y}`).join('\n') : '—', (x.segIds || []).join('、')])] }] : []),
      { text: `${c.speakers?.length ? '三' : '二'}、议题与结论`, style: 'h1' },
      { table: [['议题', '讨论要点', '结论', '原文核对'], ...c.items.map((x) => [x.topic, x.discussion, x.conclusion, x.verified ? '已核对' : '未找到原文'])] },
      { text: `${c.speakers?.length ? '四' : '三'}、行动项`, style: 'h1' },
      { table: [['行动项', '负责人', '期限'], ...c.actions.map((x) => [x.task, x.owner, x.due])] },
      ...(c.transcript ? [{ text: '附：会议记录', style: 'h1' }, { text: c.transcript.slice(0, 100000), style: 'p' }] : []),
    ];
    return { name: fileName(r), buffer: controlled(r, blocks) };
  };

  // ───────── 审计追踪（F-30） ─────────

  h('audit.list', (p) => env.audit.list(p || {}));
  h('audit.verify', () => {
    const v = env.audit.verify();
    log('audit.verify', { type: 'audit', id: 'chain', title: '审计完整性校验' }, { detail: v });
    return v;
  });
  h('audit.export', async () => {
    const all = env.audit.readAll();
    const rows = [['序号', '时间', '操作人', '系统账户', '动作', '对象类型', '对象', '变更前', '变更后', '原因', '详情', '上一条哈希', '本条哈希'], ...all.map((e) => [e.seq, e.at, e.user, e.sysUser, e.action, e.object?.type || '', e.object?.title || '', e.before ? JSON.stringify(e.before) : '', e.after ? JSON.stringify(e.after) : '', e.reason || '', e.detail ? JSON.stringify(e.detail) : '', e.prev, e.hash])];
    const res = await env.saveFile(`GxP审计追踪-${new Date().toISOString().slice(0, 10)}.csv`, Buffer.from(toCsv(rows)), [{ name: 'CSV', extensions: ['csv'] }]);
    if (!res.canceled) log('audit.export', { type: 'audit', id: 'export', title: '导出审计追踪' }, { detail: { entries: all.length } });
    return res;
  });
  h('audit.hostExport', async () => {
    try {
      return { available: true, ...(await hostApi.complianceAuditExport()) };
    } catch (e) {
      return { available: false, reason: e.message };
    }
  });
};

/** 复核建议固化为术语（已批准） */
module.exports.__addTerm = (env, term, source) => {
  const P = env.P;
  const items = readJson(P('terms/terms.json'), { items: [] }).items;
  const old = items.find((x) => x.zh === term.zh);
  const next = { id: old ? old.id : newId('tm'), zh: term.zh, en: term.en, cat: old?.cat || '', status: 'approved', source, createdAt: old ? old.createdAt : Date.now(), createdBy: old ? old.createdBy : env.who(), updatedAt: Date.now(), updatedBy: env.who() };
  writeJsonAtomic(P('terms/terms.json'), { items: old ? items.map((x) => (x.id === old.id ? next : x)) : [...items, next] });
  env.log(old ? 'terms.update' : 'terms.add', { type: 'term', id: next.id, title: next.zh }, { before: old ? { en: old.en } : null, after: { en: next.en, status: 'approved' }, reason: source });
};
