/**
 * 文档生成引擎：提示词组装 → 模型 JSON → 程序核对。
 *
 * - 资料按编号给模型：S#（输入文件 / 知识库文件 / 填写内容）、R#（法规条款）、K#（可接受标准）、D（数据汇总）。
 * - 模型给每段的出处只是「编号 + 逐字原文」；原文在该资料里找得到才算出处，并由程序定位到段落 / 页码。
 * - 找不到的出处记为未核实；数字类报告再核对数字是否出现在数据汇总 / 资料里。
 * - 风险评估的 RPN 与等级、检验记录表由程序生成，不让模型算。
 * - 升版：以上一版为基线，只改需要改的地方，变更对照由程序比对得出。
 */
const { appearsIn, locate, norm } = require('./docText.cjs');
const { bm25, buildChunks } = require('./kb.cjs');

const PLACEHOLDER = '【待确认】';
const MAX_CONTEXT = 48000;

function parseJsonLoose(text) {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('模型没有按要求返回结构化结果，请重试');
  try {
    return JSON.parse(s.slice(a, b + 1));
  } catch {
    // 常见问题：结尾多逗号
    return JSON.parse(s.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1'));
  }
}

/**
 * 资料压缩：总长超预算时，每份资料按查询挑最相关的块（保留原段落序号，便于定位）。
 * sources: [{ sid, name, paras }]
 */
function fitSources(sources, query, budget = MAX_CONTEXT) {
  const total = sources.reduce((n, s) => n + s.paras.reduce((m, p) => m + p.text.length, 0), 0);
  if (total <= budget) return sources.map((s) => ({ ...s, text: s.paras.map((p) => p.text).join('\n'), partial: false }));
  const per = Math.max(2000, Math.floor(budget / Math.max(1, sources.length)));
  return sources.map((s) => {
    const full = s.paras.map((p) => p.text).join('\n');
    if (full.length <= per) return { ...s, text: full, partial: false };
    const chunks = buildChunks(s.paras, 500).map((c, i) => ({ ...c, key: String(i) }));
    const ranked = bm25(chunks, query, { k: chunks.length });
    const keep = new Set();
    let n = 0;
    for (const c of [chunks[0], ...ranked]) {
      if (!c || keep.has(c.key)) continue;
      if (n + c.text.length > per) break;
      keep.add(c.key);
      n += c.text.length;
    }
    const text = chunks.filter((c) => keep.has(c.key)).map((c) => c.text).join('\n……\n');
    return { ...s, text, partial: true };
  });
}

function sectionSpec(sec) {
  if (sec.kind === 'table') return `- ${sec.key}「${sec.title}」：表格，列 = ${JSON.stringify(sec.columns)}。${sec.guide || ''}`;
  return `- ${sec.key}「${sec.title}」：正文。${sec.guide || ''}`;
}

/**
 * @param {object} p
 * @param {object} p.agent      智能体（已合并模板版本）
 * @param {object} p.form       填写内容 { key: value }
 * @param {Array}  p.sources    [{ sid, name, text, partial }]
 * @param {Array}  [p.regs]     [{ rid, regName, version, no, text }]
 * @param {Array}  [p.criteria] [{ kid, project, test, criterion, basisText }]
 * @param {string} [p.facts]    数据汇总文字
 * @param {Array}  [p.exemplars] [{ title, number, text }] 历史生效文件（只学格式与表述）
 * @param {object} [p.baseline] { version, sections: [{ key, title, text }] } 上一版
 * @param {string[]} [p.onlyKeys] 只生成这些章节
 * @param {string} [p.instruction] 重写要求
 */
function draftPrompt({ agent, form, sources, regs = [], criteria = [], facts = '', exemplars = [], baseline = null, onlyKeys = null, instruction = '' }) {
  const secs = agent.sections.filter((s) => !onlyKeys || onlyKeys.includes(s.key));
  const inputs = agent.inputs
    .filter((i) => i.type === 'text' || i.type === 'textarea')
    .map((i) => `${i.label}：${String(form[i.key] || '').trim() || '（未填）'}`)
    .join('\n');
  const parts = [
    `你是制药企业 GMP 文件起草助手，为「${agent.name}」起草草稿。草稿须经授权人员审核批准后才能生效。`,
    `\n【填写内容】\n${inputs}`,
  ];
  if (sources.length) parts.push(`\n【资料】（方括号内为资料编号；“……”表示中间省略）\n${sources.map((s) => `[${s.sid}] ${s.name}${s.partial ? '（节选）' : ''}\n${s.text}`).join('\n\n')}`);
  if (regs.length) parts.push(`\n【法规】（只能引用这里出现的条款）\n${regs.map((r) => `[${r.rid}] ${r.regName}${r.version ? `（${r.version}）` : ''} ${r.no}\n${r.text}`).join('\n\n')}`);
  if (criteria.length) parts.push(`\n【可接受标准合集】\n${criteria.map((c) => `[${c.kid}] ${c.project} / ${c.test}：${c.criterion}（依据：${c.basisText || '未登记'}）`).join('\n')}`);
  if (facts) parts.push(`\n【数据汇总】（程序计算，所有数字只能来自这里或资料原文）\n${facts}`);
  if (exemplars.length) parts.push(`\n【公司历史生效文件范例】（只学习格式、用语和详略，不得照搬其中的数据和参数）\n${exemplars.map((e) => `《${e.title}》${e.number || ''}\n${e.text}`).join('\n\n')}`);
  if (baseline) parts.push(`\n【上一版（第 ${baseline.version} 版，已批准）】这是周期性升版：保留上一版的结构与仍然有效的表述，只更新数据和发生变化的内容，不要重写成一份全新文件。\n${baseline.sections.map((s) => `〈${s.key}〉${s.title}\n${s.text}`).join('\n\n')}`);
  parts.push(`\n【章节】\n${secs.map(sectionSpec).join('\n')}`);
  parts.push(`\n【写作规则】
1. 只写资料、法规、填写内容与数据汇总能支持的内容；缺少的信息写“${PLACEHOLDER}”，不要编造参数、限度、日期、编号、人名。
2. 每个段落 / 表格行尽量给出处：{"s": "资料或法规编号", "quote": "从该资料中逐字摘抄的原文 8–80 字"}。原文必须原样照抄，程序会核对。
3. 用简体中文，符合 GMP 文件书面语。${agent.rules && agent.rules.length ? `\n4. ${agent.rules.join('；')}` : ''}${instruction ? `\n5. 本次要求：${instruction}` : ''}`);
  parts.push(`\n只输出 JSON：
{"sections": [
  {"key": "正文章节key", "paragraphs": [{"text": "段落", "cites": [{"s": "S1", "quote": "逐字原文"}]}]},
  {"key": "表格章节key", "rows": [{"cells": ["列1", "列2"], "cites": [{"s": "S1", "quote": "逐字原文"}]}]}
], "openQuestions": ["需要人补充确认的事项"]${baseline ? ', "changes": [{"section": "章节key", "what": "改了什么", "why": "原因"}]' : ''}}`);
  return parts.join('\n');
}

/**
 * 出处核对器。srcMap: sid → { name, paras, docId? }；regMap: rid → { regId, regName, version, no, text }；critMap: kid → item
 */
function makeCiteChecker({ srcMap, regMap = new Map(), critMap = new Map() }) {
  return function check(cites) {
    const ok = [];
    const bad = [];
    for (const c of Array.isArray(cites) ? cites : []) {
      const key = String(c?.s || c?.c || '').replace(/[[\]\s]/g, '').toUpperCase();
      const quote = String(c?.quote || '').trim();
      if (!key || !quote) continue;
      if (srcMap.has(key)) {
        const s = srcMap.get(key);
        const loc = locate(s.paras, quote);
        if (loc && !loc.approx) ok.push({ kind: 'src', sid: key, name: s.name, docId: s.docId || null, para: loc.para, page: loc.page, quote: quote.slice(0, 240) });
        else bad.push({ s: key, quote: quote.slice(0, 120) });
      } else if (regMap.has(key)) {
        const r = regMap.get(key);
        if (appearsIn(r.text, quote)) ok.push({ kind: 'reg', rid: key, regId: r.regId, regName: r.regName, version: r.version, no: r.no, quote: quote.slice(0, 240) });
        else bad.push({ s: key, quote: quote.slice(0, 120) });
      } else if (critMap.has(key)) {
        const k = critMap.get(key);
        ok.push({ kind: 'criteria', kid: key, criteriaId: k.id, quote: `${k.project} / ${k.test}：${k.criterion}`.slice(0, 240) });
      } else bad.push({ s: key, quote: quote.slice(0, 120) });
    }
    return { ok, bad };
  };
}

/** 文字里的数（含小数、百分数），用于数字核对 */
function numbersIn(text) {
  return [...String(text || '').matchAll(/(?<![\w.])[-+]?\d+(?:\.\d+)?(?=%|％|\b|[^\d.])/g)].map((m) => m[0].replace(/^\+/, '')).filter((x) => !/^(19|20)\d{2}$/.test(x)); // 年份不算
}
function numberAllowed(n, allowed) {
  if (allowed.has(n)) return true;
  const v = Number(n);
  if (!Number.isFinite(v)) return true;
  if (Math.abs(v) <= 10 && Number.isInteger(v)) return true; // 章节号、序号、小整数不核对
  for (const a of allowed) {
    const x = Number(a);
    if (Number.isFinite(x) && Math.abs(x - v) <= Math.max(0.005, Math.abs(x) * 0.0005)) return true;
  }
  return false;
}

function riskLevel(rpn, s, th) {
  if (rpn >= th.high || s >= 5) return '高';
  if (rpn >= th.medium) return '中';
  return '低';
}

/**
 * S / O / D 单元格 → 1–5 的整数；空、【待确认】、不含数字的一律 null（保留待确认，不当成 1 算）。
 * 先判空 / 非数字，再取第一个数取整夹到 1–5（「4（较高）」→ 4，「4-5」→ 4）。
 */
function riskScore(cell) {
  const s = String(cell ?? '').trim();
  if (!s || s.includes(PLACEHOLDER)) return null;
  const m = /\d+(?:\.\d+)?/.exec(s);
  if (!m) return null;
  const n = Math.round(Number(m[0]));
  if (!Number.isFinite(n)) return null;
  return Math.min(5, Math.max(1, n));
}

/** 风险评估表的列位置（没有严重性列返回 null） */
function riskCols(columns) {
  const cols = columns || [];
  const iS = cols.findIndex((c) => /严重性/.test(c));
  if (iS < 0) return null;
  return { iS, iO: cols.findIndex((c) => /可能性/.test(c)), iD: cols.findIndex((c) => /可检测性/.test(c)), iR: cols.indexOf('RPN') };
}

/**
 * 按 S/O/D 算一行的 RPN 与等级（写进 RPN 列与其后的等级列）。三项缺任一项：RPN 写「—」、等级写【待确认】，返回 false。
 * 已算出的 S/O/D 单元格规整为所用的整数，算法一目了然。
 */
function scoreRiskRow(row, idx, th) {
  const S = riskScore(row.cells[idx.iS]);
  const O = idx.iO >= 0 ? riskScore(row.cells[idx.iO]) : null;
  const D = idx.iD >= 0 ? riskScore(row.cells[idx.iD]) : null;
  if (S && O && D) {
    row.cells[idx.iS] = String(S);
    row.cells[idx.iO] = String(O);
    row.cells[idx.iD] = String(D);
    row.cells[idx.iR] = String(S * O * D);
    row.cells[idx.iR + 1] = riskLevel(S * O * D, S, th);
    return true;
  }
  row.cells[idx.iR] = '—';
  row.cells[idx.iR + 1] = PLACEHOLDER;
  return false;
}

/** 风险评估表里 RPN 没算出来的行（S/O/D 缺项）：等级未定，须人补齐，逐条确认不能代替 */
function riskRowOpen(section, row) {
  const idx = riskCols(section?.columns);
  if (!idx || idx.iR < 0) return false;
  return !/^\d+$/.test(String(row?.cells?.[idx.iR] ?? ''));
}

/**
 * 模型输出 → 受控内容（按模板章节顺序）。
 * @returns {{ sections, openQuestions, stats:{cites,unverified,placeholders,numberIssues}, changes? , extra }}
 */
function normalizeDraft(raw, { agent, check, allowedNumbers = null, settings = {}, prevSections = null, onlyKeys = null }) {
  const byKey = new Map((Array.isArray(raw?.sections) ? raw.sections : []).map((s) => [String(s?.key || ''), s]));
  const stats = { cites: 0, unverified: 0, placeholders: 0, numberIssues: 0 };
  const sections = [];
  for (const sec of agent.sections) {
    if (onlyKeys && !onlyKeys.includes(sec.key)) continue;
    const r = byKey.get(sec.key) || {};
    const out = { key: sec.key, title: sec.title, kind: sec.kind || 'text', columns: sec.columns || null, paragraphs: [], rows: [] };
    if (out.kind === 'table') {
      const cols = sec.columns.length;
      for (const row of Array.isArray(r.rows) ? r.rows : []) {
        const cells = (Array.isArray(row?.cells) ? row.cells : Array.isArray(row) ? row : []).map((x) => String(x ?? '').trim());
        if (!cells.some(Boolean)) continue;
        while (cells.length < cols) cells.push('');
        const { ok, bad } = check(row?.cites);
        const item = { cells: cells.slice(0, cols), cites: ok, unverified: bad };
        stats.cites += ok.length;
        stats.unverified += bad.length;
        stats.placeholders += cells.filter((c) => c.includes(PLACEHOLDER)).length;
        if (allowedNumbers) {
          const issues = cells.flatMap(numbersIn).filter((n) => !numberAllowed(n, allowedNumbers));
          if (issues.length) {
            item.numberIssues = [...new Set(issues)];
            stats.numberIssues += item.numberIssues.length;
          }
        }
        out.rows.push(item);
      }
    } else {
      for (const p of Array.isArray(r.paragraphs) ? r.paragraphs : []) {
        const text = String(typeof p === 'string' ? p : p?.text || '').trim();
        if (!text) continue;
        const { ok, bad } = check(p?.cites);
        const item = { text, cites: ok, unverified: bad };
        stats.cites += ok.length;
        stats.unverified += bad.length;
        if (text.includes(PLACEHOLDER)) stats.placeholders += text.split(PLACEHOLDER).length - 1;
        if (allowedNumbers) {
          const issues = numbersIn(text).filter((n) => !numberAllowed(n, allowedNumbers));
          if (issues.length) {
            item.numberIssues = [...new Set(issues)];
            stats.numberIssues += item.numberIssues.length;
          }
        }
        out.paragraphs.push(item);
      }
    }
    sections.push(out);
  }

  const extra = {};
  // 风险评估：S/O/D 取整到 1–5，RPN 与等级由程序算
  if (agent.special === 'risk') {
    const th = { high: 40, medium: 16, ...(settings.risk || {}) };
    for (const s of sections.filter((x) => x.kind === 'table' && riskCols(x.columns))) {
      s.columns = [...s.columns, 'RPN', '风险等级'];
      const idx = riskCols(s.columns);
      // 缺项的行：等级写【待确认】并计入待确认数（不再把空 / 【待确认】当成 1 算出「低」）
      for (const row of s.rows) if (!scoreRiskRow(row, idx, th)) stats.placeholders += 1;
    }
    extra.riskBasis = `RPN = 严重性 × 可能性 × 可检测性（各 1–5）；高：RPN ≥ ${th.high} 或严重性 = 5；中：RPN ≥ ${th.medium}；其余为低。阈值为默认口径，待用户方确认。`;
  }
  // 质量标准：检验记录表由程序据质量标准表生成
  if (agent.special === 'spec') {
    const items = sections.find((s) => s.key === 'items');
    if (items) extra.recordTable = [['检验项目', '标准规定', '检验结果', '结论（符合 / 不符合）', '检验人 / 日期'], ...items.rows.map((r) => [r.cells[0], r.cells[2] || r.cells[1], '', '', ''])];
    extra.specUnverifiedRows = items ? items.rows.filter((r) => !r.cites.length).length : 0;
  }

  let changes = null;
  if (prevSections) changes = diffSections(prevSections, sections, raw?.changes);
  const openQuestions = (Array.isArray(raw?.openQuestions) ? raw.openQuestions : []).map((x) => String(x).trim()).filter(Boolean).slice(0, 30);
  return { sections, openQuestions, stats, extra, changes };
}

const sectionText = (s) => (s.kind === 'table' ? s.rows.map((r) => r.cells.join(' | ')).join('\n') : s.paragraphs.map((p) => p.text).join('\n'));

/** 升版变更对照：程序逐章节比对；模型给的「改了什么 / 为什么」只作说明 */
function diffSections(prev, next, claimed = []) {
  const why = new Map((Array.isArray(claimed) ? claimed : []).map((c) => [String(c?.section || ''), c]));
  const out = [];
  const keys = [...new Set([...prev.map((s) => s.key), ...next.map((s) => s.key)])];
  for (const k of keys) {
    const a = prev.find((s) => s.key === k);
    const b = next.find((s) => s.key === k);
    const ta = a ? sectionText(a) : '';
    const tb = b ? sectionText(b) : '';
    if (norm(ta) === norm(tb)) continue;
    const c = why.get(k);
    out.push({ section: k, title: (b || a).title, before: ta.slice(0, 1500), after: tb.slice(0, 1500), what: c ? String(c.what || '').slice(0, 300) : '', why: c ? String(c.why || '').slice(0, 300) : '' });
  }
  return out;
}

// ───────── 文件优化升版（以现行文件逐段为基线） ─────────

function upgradePrompt({ baseParas, form, sources, regs = [] }) {
  return `你是制药企业 GMP 文件管理助手。下面是一份【现行文件】（每段前是段号），请按【升版要求】结合【资料】与【法规】做优化升版。
原则：保留原结构与仍然有效的内容，只修改有依据需要修改的段落；没有依据不改。不要编造参数。

【升版要求】
${String(form.points || '').trim()}

【现行文件】
${baseParas.map((p) => `P${p.i + 1}｜${p.text}`).join('\n')}
${sources.length ? `\n【资料】\n${sources.map((s) => `[${s.sid}] ${s.name}\n${s.text}`).join('\n\n')}` : ''}
${regs.length ? `\n【法规】\n${regs.map((r) => `[${r.rid}] ${r.regName} ${r.no}\n${r.text}`).join('\n\n')}` : ''}

只输出 JSON：{"edits": [{"para": "P5", "action": "replace|insert_after|delete", "newText": "修改后的整段文字（delete 留空）", "reason": "修改理由", "cites": [{"s": "S1或R1", "quote": "逐字原文"}]}], "summary": "本次升版概述"}`;
}

/** 升版修改：段号必须存在；replace/delete 必须针对现有段；没有核实依据的修改保留但标未核实 */
function normalizeUpgrade(raw, baseParas, check) {
  const byNo = new Map(baseParas.map((p) => [p.i + 1, p]));
  const edits = [];
  let dropped = 0;
  for (const e of Array.isArray(raw?.edits) ? raw.edits : []) {
    const no = Number(String(e?.para || '').replace(/\D/g, ''));
    const p = byNo.get(no);
    const action = ['replace', 'insert_after', 'delete'].includes(e?.action) ? e.action : null;
    const newText = String(e?.newText || '').trim();
    if (!p || !action || (action !== 'delete' && !newText) || (action === 'replace' && norm(newText) === norm(p.text))) {
      dropped++;
      continue;
    }
    const { ok, bad } = check(e.cites);
    edits.push({ id: `e${edits.length + 1}`, para: p.i, action, oldText: p.text, newText, reason: String(e.reason || '').slice(0, 400), cites: ok, unverified: bad, accepted: true });
  }
  return { edits, summary: String(raw?.summary || '').slice(0, 800), dropped };
}

/** 应用已采纳的修改 → 新段落列表（不改原文件） */
function applyUpgrade(baseParas, edits) {
  const out = [];
  const by = new Map();
  for (const e of edits.filter((x) => x.accepted)) (by.get(e.para) || by.set(e.para, []).get(e.para)).push(e);
  for (const p of baseParas) {
    const es = by.get(p.i) || [];
    const rep = es.find((e) => e.action === 'replace');
    const del = es.find((e) => e.action === 'delete');
    if (!del) out.push(rep ? rep.newText : p.text);
    for (const e of es.filter((x) => x.action === 'insert_after')) out.push(e.newText);
  }
  return out;
}

/**
 * 升版改动统计：改动占原文字数的比例；未改动的段落逐字核对与原文一致（防止「顺手改了别处」）。
 */
function upgradeMetrics(baseParas, edits, newParas) {
  const acc = edits.filter((e) => e.accepted);
  const by = new Map();
  for (const e of acc) (by.get(e.para) || by.set(e.para, []).get(e.para)).push(e);
  const total = baseParas.reduce((n, p) => n + p.text.length, 0) || 1;
  const changedChars = acc.reduce((n, e) => n + (e.action === 'insert_after' ? e.newText.length : e.action === 'delete' ? e.oldText.length : Math.max(e.oldText.length, e.newText.length)), 0);
  let idx = 0;
  let identical = true;
  let untouched = 0;
  for (const p of baseParas) {
    const es = by.get(p.i) || [];
    const touched = es.some((e) => e.action !== 'insert_after');
    const del = es.some((e) => e.action === 'delete');
    if (!touched) {
      untouched++;
      if (newParas[idx] !== p.text) identical = false;
    }
    if (!del) idx++;
    idx += es.filter((e) => e.action === 'insert_after').length;
  }
  if (idx !== newParas.length) identical = false;
  return { totalParas: baseParas.length, changedParas: baseParas.length - untouched, insertedParas: acc.filter((e) => e.action === 'insert_after').length, untouchedParas: untouched, ratio: Math.round((changedChars / total) * 1000) / 10, untouchedIdentical: identical };
}

/** 内容 → Word 段落块（受控文件） */
function contentBlocks(content, { withCites = true } = {}) {
  const blocks = [];
  const refs = [];
  const mark = (cites) => {
    if (!withCites || !cites || !cites.length) return '';
    return cites
      .map((c) => {
        refs.push(c);
        return `〔${refs.length}〕`;
      })
      .join('');
  };
  if (content.mode === 'upgrade') {
    for (const t of content.newParas || []) blocks.push({ text: t, style: 'p' });
    return { blocks, refs };
  }
  for (const s of content.sections || []) {
    blocks.push({ text: s.title, style: 'h1' });
    if (s.kind === 'table') {
      if (s.rows.length) blocks.push({ table: [s.columns, ...s.rows.map((r) => r.cells.map((c, i) => (i === r.cells.length - 1 ? `${c}${mark(r.cites)}` : c)))] });
      else blocks.push({ text: '无', style: 'p' });
    } else {
      if (!s.paragraphs.length) blocks.push({ text: '无', style: 'p' });
      for (const p of s.paragraphs) blocks.push({ text: `${p.text}${mark(p.cites)}`, style: 'p' });
    }
  }
  return { blocks, refs };
}

function citeLabel(c) {
  if (c.kind === 'reg') return `${c.regName}${c.version ? `（${c.version}）` : ''} ${c.no}`;
  if (c.kind === 'criteria') return '可接受标准合集';
  return `${c.name}${c.para != null ? ` · 第 ${c.para + 1} 段` : ''}${c.page ? ` · 第 ${c.page} 页` : ''}`;
}

module.exports = { upgradeMetrics, draftPrompt, normalizeDraft, makeCiteChecker, fitSources, parseJsonLoose, numbersIn, numberAllowed, diffSections, sectionText, upgradePrompt, normalizeUpgrade, applyUpgrade, contentBlocks, citeLabel, riskLevel, riskScore, riskCols, scoreRiskRow, riskRowOpen, PLACEHOLDER };
