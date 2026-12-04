/**
 * 知识库：元数据识别、分块、BM25 检索（中文二元组）、溯源问答的提示词与出处核对、文件清单核对（URS-F-20/21/27/28）。
 * 出处一律由程序在原文里核对：模型给 [C编号] 与原话，原话不在该块里就不算出处。
 */
const { norm, appearsIn, locate } = require('./docText.cjs');

const squash = (s) => String(s || '').normalize('NFKC').toLowerCase();
const STOP = new Set('的 了 和 与 及 或 在 是 为 对 由 按 应 等 the a an of to in for and or is are be with on at by from as'.split(' '));

function tokens(s) {
  const out = [];
  for (const w of squash(s).split(/[^\p{L}\p{N}.]+/u)) {
    if (!w || STOP.has(w)) continue;
    if (/[一-鿿]/.test(w)) {
      // 中英混排拆开：中文按二元组，字母数字整体
      for (const part of w.match(/[一-鿿]+|[^一-鿿]+/g)) {
        if (/[一-鿿]/.test(part)) {
          const c = [...part];
          if (c.length === 1) out.push(part);
          for (let i = 0; i + 1 < c.length; i++) out.push(c[i] + c[i + 1]);
        } else if (part.length > 1) out.push(part);
      }
      continue;
    }
    out.push(w.length > 4 ? w.replace(/(?:ing|ies|es|ed|s)$/, '') : w);
  }
  return out;
}

// ───────── 元数据识别 ─────────

const DOC_TYPES = [
  ['SOP', /\bSOP\b|操作规程|标准操作/i],
  ['SMP', /\bSMP\b|管理规程|管理制度/i],
  ['批记录', /批(生产|包装)?记录|\bBPR\b|\bBMR\b/i],
  ['工艺规程', /工艺规程|\bMPI\b|工艺指令/i],
  ['验证方案', /(验证|确认)方案|protocol/i],
  ['验证报告', /(验证|确认)报告/],
  ['注册标准', /注册标准|药品标准|进口药品注册标准/],
  ['质量标准', /质量标准|\bSPEC\b|内控标准/i],
  ['检验记录', /检验记录|检验原始记录/],
  ['质量协议', /质量协议|quality agreement/i],
  ['年度回顾', /年度回顾|质量回顾|\bPQR\b|\bAPR\b/i],
  ['偏差', /偏差/],
  ['变更', /变更/],
  ['包材', /说明书|标签|中盒|包材/],
  ['法规', /法规|规范|指南|guideline|annex|附录/i],
];

const NUMBER_LABEL = /(?:文件编号|文件号|编\s*号|Document\s*No\.?|Doc\.?\s*No\.?)\s*[:：]?\s*([A-Za-z]{1,8}[-_./]?[A-Za-z0-9]{0,8}(?:[-_./][A-Za-z0-9]{1,12}){1,4})/i;
const NUMBER_ANY = /\b([A-Z]{2,6}(?:-[A-Z]{1,6})?-\d{2,6}(?:-\d{1,3})?)\b/;
const VERSION = /(?:版\s*本\s*号?|版\s*次|Version|Rev\.?|Revision)\s*[:：]?\s*([A-Za-z]?\d{1,3}(?:\.\d{1,2})?)/i;
const TITLE = /(?:文件名称|文件标题|标\s*题|Title)\s*[:：]\s*([^\n|｜\t]{2,60})/i;
const EFFECTIVE = /(?:生效日期|执行日期|Effective\s*Date)\s*[:：]?\s*(\d{4}\s*[-./年]\s*\d{1,2}\s*[-./月]\s*\d{1,2}日?)/i;
const PRODUCT = /(?:产品名称|品\s*名|药品名称|Product\s*Name)\s*[:：]\s*([^\s，,；;|｜]{2,30})/i;

const normDate = (s) => {
  const m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(String(s || ''));
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
};
const normVersion = (v) => {
  const s = String(v || '').trim().toUpperCase().replace(/^(V|REV|版本)/, '');
  const n = Number(s);
  return Number.isFinite(n) && s !== '' ? String(n) : s;
};
const normNumber = (s) => String(s || '').toUpperCase().replace(/[\s_./]/g, '-').replace(/-+/g, '-');

function detectMeta(paras, fileName = '') {
  const head = paras.slice(0, 40).map((p) => p.text).join('\n');
  const all = paras.map((p) => p.text).join('\n');
  const number = (NUMBER_LABEL.exec(head) || NUMBER_ANY.exec(head) || NUMBER_ANY.exec(fileName) || [])[1] || '';
  const version = (VERSION.exec(head) || /[Vv](\d{1,2}(?:\.\d)?)(?=\D|$)/.exec(fileName) || [])[1] || '';
  let title = (TITLE.exec(head) || [])[1] || '';
  if (!title) {
    const cand = paras.slice(0, 8).find((p) => {
      const t = p.text.trim();
      return t.length >= 3 && t.length <= 40 && !/[:：]/.test(t) && !NUMBER_ANY.test(t);
    });
    title = cand ? cand.text.trim() : String(fileName).replace(/\.[^.]+$/, '');
  }
  const effectiveDate = normDate((EFFECTIVE.exec(head) || [])[1]);
  const product = (PRODUCT.exec(all.slice(0, 6000)) || [])[1] || '';
  const probe = `${number} ${title} ${fileName}`;
  const docType = (DOC_TYPES.find(([, re]) => re.test(probe)) || DOC_TYPES.find(([, re]) => re.test(head.slice(0, 400))) || ['其他'])[0];
  return { number: number.trim(), version: version ? normVersion(version) : '', title: title.trim().slice(0, 80), effectiveDate, product, docType };
}

// ───────── 分块与检索 ─────────

/** 连续段落拼成约 size 字的块，记录起止段落与页码 */
function buildChunks(paras, size = 420) {
  const out = [];
  let cur = null;
  for (const p of paras) {
    if (!cur) cur = { from: p.i, to: p.i, page: p.page, text: '' };
    if (cur.text && cur.text.length + p.text.length > size) {
      out.push(cur);
      cur = { from: p.i, to: p.i, page: p.page, text: '' };
    }
    cur.text += (cur.text ? '\n' : '') + p.text;
    cur.to = p.i;
  }
  if (cur && cur.text) out.push(cur);
  return out;
}

/**
 * BM25。entries: [{ key, text, title?, ... }]；返回按分数排序的 entries（带 score）
 */
function bm25(entries, query, { k = 8, k1 = 1.4, b = 0.75 } = {}) {
  const q = [...new Set(tokens(query))];
  if (!q.length || !entries.length) return [];
  const docs = entries.map((e) => {
    const t = [...tokens(e.title || ''), ...tokens(e.title || ''), ...tokens(e.text)];
    const tf = new Map();
    for (const x of t) tf.set(x, (tf.get(x) || 0) + 1);
    return { e, tf, n: t.length };
  });
  const avg = docs.reduce((s, d) => s + d.n, 0) / docs.length || 1;
  const df = new Map(q.map((w) => [w, docs.filter((d) => d.tf.has(w)).length]));
  return docs
    .map((d) => {
      let s = 0;
      for (const w of q) {
        const f = d.tf.get(w);
        if (!f) continue;
        const idf = Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5));
        s += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.n) / avg));
      }
      return { ...d.e, score: Math.round(s * 1000) / 1000 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, k);
}

// ───────── 溯源问答 ─────────

function askPrompt(question, hits, rulings = []) {
  const src = hits.map((h) => `[${h.key}]《${h.docTitle}》${h.docNumber ? `（${h.docNumber}${h.docVersion ? ` 第${h.docVersion}版` : ''}）` : ''} 段落 ${h.from + 1}${h.to !== h.from ? `–${h.to + 1}` : ''}${h.page ? ` · 第${h.page}页` : ''}\n${h.text}`).join('\n\n');
  return `你是制药企业的文件查询助手。只能依据下面【资料】回答【问题】，不得使用资料以外的知识，不得编造。

【问题】
${question}

【资料】（每块前方括号是编号）
${src}
${rulings.length ? `\n【已由人工裁定的冲突】（以裁定为准，并在回答中说明依据裁定）\n${rulings.map((r) => `- ${r.topic}：以《${r.chosen.docTitle}》为准（${r.reason}）`).join('\n')}\n` : ''}
要求：
1. 回答拆成若干句，每句必须给出处：出处编号 + 从该块中逐字摘抄的原文（10–80 字，必须原样照抄，不要改写）。
2. 资料里没有答案就把 found 设为 false，answer 留空数组，不要猜，不要用常识补。
3. 如果不同文件对同一事项的规定不一致（数值、频次、职责、步骤不同），不要替用户选择，在 conflicts 里列出每一方的出处与原文。
4. 只输出 JSON：{"found": true, "answer": [{"text": "回答句", "cites": [{"c": "C1", "quote": "逐字原文"}]}], "conflicts": [{"topic": "冲突事项", "sides": [{"c": "C1", "quote": "逐字原文", "claim": "该文件的规定"}]}]}`;
}

/**
 * 出处核对：原话必须出现在所引块里；再在该文件段落里定位到具体段落 / 页码。
 * 没有任何核实出处的句子标 unsupported。
 */
function normalizeAnswer(raw, hits, parasOf) {
  const byKey = new Map(hits.map((h) => [h.key, h]));
  const answer = [];
  let dropped = 0;
  for (const s of Array.isArray(raw?.answer) ? raw.answer : []) {
    const text = String(s?.text || '').trim();
    if (!text) continue;
    const cites = [];
    for (const c of Array.isArray(s.cites) ? s.cites : []) {
      const h = byKey.get(String(c?.c || '').replace(/[[\]]/g, ''));
      const quote = String(c?.quote || '').trim();
      if (!h || !appearsIn(h.text, quote)) {
        dropped++;
        continue;
      }
      const loc = locate(parasOf(h.docId) || [], quote);
      cites.push({ docId: h.docId, docTitle: h.docTitle, docNumber: h.docNumber, docVersion: h.docVersion, para: loc ? loc.para : h.from, page: loc ? loc.page : h.page, quote: quote.slice(0, 200) });
    }
    answer.push({ text, cites, unsupported: cites.length === 0 });
  }
  const found = raw?.found !== false && answer.some((a) => !a.unsupported);
  // 冲突：每一方的原文都要核对得到，且至少来自两份不同文件，才算冲突
  const conflicts = [];
  for (const cf of Array.isArray(raw?.conflicts) ? raw.conflicts : []) {
    const sides = [];
    for (const sd of Array.isArray(cf?.sides) ? cf.sides : []) {
      const h = byKey.get(String(sd?.c || '').replace(/[[\]]/g, ''));
      const quote = String(sd?.quote || '').trim();
      if (!h || !appearsIn(h.text, quote)) continue;
      const loc = locate(parasOf(h.docId) || [], quote);
      sides.push({ docId: h.docId, docTitle: h.docTitle, docNumber: h.docNumber, docVersion: h.docVersion, para: loc ? loc.para : h.from, quote: quote.slice(0, 200), claim: String(sd.claim || '').slice(0, 200) });
    }
    if (new Set(sides.map((x) => x.docId)).size >= 2) conflicts.push({ topic: String(cf.topic || '').slice(0, 100), sides, ruling: null });
  }
  return { found, answer: found ? answer : [], droppedCites: dropped, conflicts };
}

// ───────── 文件清单核对（F-20） ─────────

/** 表头识别：编号 / 名称 / 版本 / 生效日期 / 状态 */
function listColumns(head) {
  const find = (re) => head.findIndex((h) => re.test(String(h)));
  return { number: find(/编号|文件号|No/i), title: find(/名称|标题|title|name/i), version: find(/版本|版次|ver|rev/i), effectiveDate: find(/生效|日期|date/i), status: find(/状态|status/i) };
}

/**
 * 对照文件清单（主数据）核对知识库：编号存在、名称一致、版本一致；以及清单外的文件。
 * docs: [{ id, number, title, version, status }]
 */
function checkAgainstList(rows, docs) {
  if (!rows.length) throw new Error('文件清单是空的');
  const cols = listColumns(rows[0]);
  if (cols.number < 0) throw new Error('文件清单里找不到「编号」列');
  const byNo = new Map();
  for (const d of docs) if (d.number) byNo.set(normNumber(d.number), d);
  const items = [];
  const seen = new Set();
  for (const r of rows.slice(1)) {
    const no = String(r[cols.number] || '').trim();
    if (!no) continue;
    const want = { number: no, title: cols.title >= 0 ? String(r[cols.title] || '').trim() : '', version: cols.version >= 0 ? normVersion(r[cols.version]) : '' };
    const d = byNo.get(normNumber(no));
    const issues = [];
    if (!d) issues.push({ field: 'number', msg: '知识库里没有这个编号的文件' });
    else {
      seen.add(d.id);
      if (want.title && norm(want.title) !== norm(d.title)) issues.push({ field: 'title', msg: `名称不一致：清单「${want.title}」，文件「${d.title}」` });
      if (want.version && want.version !== normVersion(d.version)) issues.push({ field: 'version', msg: `版本不一致：清单 ${want.version}，文件 ${d.version || '未识别'}` });
    }
    items.push({ ...want, docId: d ? d.id : null, docTitle: d ? d.title : '', docVersion: d ? d.version : '', ok: !issues.length, issues });
  }
  const extra = docs.filter((d) => !seen.has(d.id) && d.status !== '废止').map((d) => ({ docId: d.id, number: d.number, title: d.title, version: d.version }));
  return { items, extra, total: items.length, bad: items.filter((x) => !x.ok).length };
}

/** 文件内引用的其他文件编号：知识库里没有 / 引用的版本不是现行版本 */
function checkReferences(doc, paras, docs) {
  const byNo = new Map(docs.filter((d) => d.number).map((d) => [normNumber(d.number), d]));
  const out = [];
  const re = /\b([A-Z]{2,6}(?:-[A-Z]{1,6})?-\d{2,6}(?:-\d{1,3})?)\b/g;
  // 版本写在编号后、同一行 60 字以内（中间可以夹文件名称），遇到下一个编号为止
  const VER = /(?:第\s*(\d{1,3}(?:\.\d)?)\s*版|版本号?\s*[:：]?\s*[Vv]?(\d{1,3}(?:\.\d)?)|(?<![A-Za-z])[Vv](\d{1,3}(?:\.\d)?)(?!\d))/;
  for (const p of paras) {
    const ms = [...p.text.matchAll(re)];
    ms.forEach((m, k) => {
      const no = normNumber(m[1]);
      if (doc.number && no === normNumber(doc.number)) return;
      const end = Math.min(p.text.length, m.index + m[0].length + 60, k + 1 < ms.length ? ms[k + 1].index : Infinity);
      const tail = p.text.slice(m.index + m[0].length, end);
      const vm = VER.exec(tail);
      const ver = vm ? vm[1] || vm[2] || vm[3] : '';
      const quote = p.text.slice(Math.max(0, m.index - 10), m.index + m[0].length + (vm ? vm.index + vm[0].length : 10));
      const d = byNo.get(no);
      if (!d) out.push({ para: p.i, page: p.page, ref: m[1], msg: '引用的文件编号在知识库里找不到', quote });
      else if (ver && d.version && normVersion(ver) !== normVersion(d.version)) out.push({ para: p.i, page: p.page, ref: m[1], msg: `引用版本 ${ver} 与现行版本 ${d.version} 不一致`, quote });
    });
  }
  return out;
}

module.exports = { tokens, detectMeta, buildChunks, bm25, askPrompt, normalizeAnswer, checkAgainstList, checkReferences, listColumns, normNumber, normVersion, normDate, DOC_TYPES, squash };
