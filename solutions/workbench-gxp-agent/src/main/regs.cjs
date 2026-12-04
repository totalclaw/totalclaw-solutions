/**
 * 法规库：法规原文按条拆分、条号归一、条款原文核对、差距分析提示词与结果核对、可接受标准依据核对（URS-F-17/18/19）。
 * 法规原文由用户方导入（本方案不内置法规条文，避免条文与版本不可核验）；内置的只有目录元数据。
 */
const { appearsIn, locate, norm } = require('./docText.cjs');
const { bm25 } = require('./kb.cjs');

const CN = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const UNIT = { 十: 10, 百: 100, 千: 1000 };
function cnToInt(s) {
  if (/^\d+$/.test(s)) return Number(s);
  let total = 0;
  let cur = 0;
  for (const ch of s) {
    if (ch in CN) cur = CN[ch];
    else if (ch in UNIT) {
      total += (cur || 1) * UNIT[ch];
      cur = 0;
    } else return NaN;
  }
  return total + cur;
}

/** 条号归一：「第十二条」「第12条」→ 第12条；「§ 211.68」→ §211.68；「Article 5」→ Art5；「3.2」→ 3.2 */
function clauseKey(no) {
  const s = String(no || '').replace(/\s+/g, '');
  let m = /^第([一二三四五六七八九十百千零〇两\d]+)条/.exec(s);
  if (m) return `第${cnToInt(m[1])}条`;
  m = /^§+(\d+(?:\.\d+)*)/.exec(s);
  if (m) return `§${m[1]}`;
  m = /^(?:Article|Art\.?)(\d+)/i.exec(s);
  if (m) return `Art${m[1]}`;
  m = /^(\d+(?:\.\d+)*)/.exec(s);
  if (m) return m[1];
  return s;
}

const START_CN = /^第[一二三四五六七八九十百千零〇两\d]+条/;
const START_CFR = /^§\s*\d+\.\d+/;
const START_ART = /^Article\s+\d+/i;
const START_NUM = /^(\d+(?:\.\d+){0,3})[.\s、]\s*\S/;
const CHAPTER = /^第[一二三四五六七八九十百\d]+章\s*\S*/;

/** 段落 → 条款 [{ no, key, text, chapter, paras:[i...] }] */
function splitClauses(paras) {
  const texts = paras.map((p) => p.text.trim());
  const style = texts.some((t) => START_CN.test(t)) ? 'cn' : texts.some((t) => START_CFR.test(t)) ? 'cfr' : texts.some((t) => START_ART.test(t)) ? 'art' : texts.filter((t) => START_NUM.test(t)).length >= 3 ? 'num' : 'para';
  const isStart = { cn: (t) => START_CN.test(t), cfr: (t) => START_CFR.test(t), art: (t) => START_ART.test(t), num: (t) => START_NUM.test(t), para: () => true }[style];
  const out = [];
  let chapter = '';
  let cur = null;
  for (const p of paras) {
    const t = p.text.trim();
    if (!t) continue;
    if (style !== 'para' && CHAPTER.test(t) && t.length < 40) {
      chapter = t;
      continue;
    }
    if (isStart(t)) {
      if (cur) out.push(cur);
      let no;
      if (style === 'cn') no = START_CN.exec(t)[0];
      else if (style === 'cfr') no = START_CFR.exec(t)[0].replace(/\s+/g, '');
      else if (style === 'art') no = START_ART.exec(t)[0];
      else if (style === 'num') no = START_NUM.exec(t)[1];
      else no = `段落${p.i + 1}`;
      cur = { no, key: clauseKey(no), text: t, chapter, paras: [p.i], page: p.page };
    } else if (cur) {
      cur.text += `\n${t}`;
      cur.paras.push(p.i);
    }
  }
  if (cur) out.push(cur);
  return { style, clauses: out };
}

function findClause(reg, no) {
  const k = clauseKey(no);
  return (reg.clauses || []).find((c) => c.key === k) || null;
}

/** 引用核对：法规存在、条号存在、原文出现在该条中 */
function verifyCitation(regs, { regId, regName, no, quote }) {
  const reg = regs.find((r) => r.id === regId) || regs.find((r) => regName && (norm(r.name) === norm(regName) || norm(r.short || '') === norm(regName)));
  if (!reg) return { ok: false, reason: '法规库里没有这部法规' };
  const c = findClause(reg, no);
  if (!c) return { ok: false, reason: `《${reg.name}》里没有 ${no}` };
  if (quote && !appearsIn(c.text, quote)) return { ok: false, reason: '引用文字与条款原文不符' };
  return { ok: true, regId: reg.id, regName: reg.name, version: reg.version, no: c.no, text: c.text };
}

/** 为一段文字从所选法规里挑最相关的条款 */
function pickClauses(regs, query, k = 30) {
  const entries = regs.flatMap((r) => (r.clauses || []).map((c) => ({ key: `${r.id}|${c.key}`, title: `${c.chapter || ''}`, text: c.text, regId: r.id, regName: r.name, version: r.version, no: c.no })));
  return bm25(entries, query, { k });
}

// ───────── 差距分析（F-18） ─────────

function gapPrompt({ docTitle, paras, clauses, focus }) {
  return `你是制药企业 GMP 合规专家。请把【待分析文件】与【法规条款】逐条对照，找出文件不满足或未覆盖法规要求的差距，并给出整改方案。

【待分析文件】《${docTitle}》（每段前是段号）
${paras.map((p) => `P${p.i + 1}｜${p.text}`).join('\n')}

【法规条款】（只能依据这里的条款）
${clauses.map((c) => `[${c.rid}] ${c.regName}${c.version ? `（${c.version}）` : ''} ${c.no}\n${c.text}`).join('\n\n')}
${focus ? `\n【关注重点】${focus}` : ''}

要求：
1. 每个差距必须对应一个法规条款，并从该条款中逐字摘抄要求原文（clauseQuote）。
2. 如果文件中有相关但不充分的内容，sopQuote 给出文件中的逐字原文；文件完全没有覆盖时 sopQuote 留空。
3. severity：高（直接违反强制性要求）/ 中（要求覆盖不完整）/ 低（表述或可操作性改进）。
4. 只报告真实存在的差距，不要凑数；文件已满足的条款不要列出。
只输出 JSON：{"gaps": [{"clause": "R1", "clauseQuote": "条款原文", "sopQuote": "文件原文或空", "gap": "差距说明", "severity": "高|中|低", "remediation": "整改方案（可直接写进文件的修订表述）"}], "covered": ["已满足的条款编号"], "summary": "总体结论"}`;
}

function normalizeGaps(raw, { paras, clauses }) {
  const byRid = new Map(clauses.map((c) => [c.rid, c]));
  const gaps = [];
  let dropped = 0;
  for (const g of Array.isArray(raw?.gaps) ? raw.gaps : []) {
    const c = byRid.get(String(g?.clause || '').replace(/[[\]\s]/g, '').toUpperCase());
    const cq = String(g?.clauseQuote || '').trim();
    if (!c || !cq || !appearsIn(c.text, cq)) {
      dropped++;
      continue;
    }
    const sq = String(g?.sopQuote || '').trim();
    const loc = sq ? locate(paras, sq) : null;
    gaps.push({
      id: `g${gaps.length + 1}`,
      regId: c.regId,
      regName: c.regName,
      version: c.version,
      no: c.no,
      clauseQuote: cq.slice(0, 400),
      clauseText: c.text.slice(0, 2000),
      sopQuote: loc ? sq.slice(0, 300) : '',
      sopPara: loc ? loc.para : null,
      sopUnlocated: !!sq && !loc,
      gap: String(g.gap || '').slice(0, 800),
      severity: ['高', '中', '低'].includes(g.severity) ? g.severity : '中',
      remediation: String(g.remediation || '').slice(0, 1500),
      decision: null, // 人工确认：accepted / rejected
    });
  }
  const order = { 高: 0, 中: 1, 低: 2 };
  gaps.sort((a, b) => order[a.severity] - order[b.severity]);
  return { gaps, dropped, summary: String(raw?.summary || '').slice(0, 1000), covered: (Array.isArray(raw?.covered) ? raw.covered : []).map(String).filter((x) => byRid.has(x)).map((x) => byRid.get(x).no) };
}

// ───────── 可接受标准合集（F-17） ─────────

/**
 * 依据核对：reg（法规条款，可带原文）/ kb（知识库文件原文）/ text（手写，标未核实）
 * @returns 带 status 的依据：verified / unverified，以及 reason
 */
function verifyBasis(basis, { regs, kbParas }) {
  return (Array.isArray(basis) ? basis : []).map((b) => {
    if (b.kind === 'reg') {
      const v = verifyCitation(regs, b);
      return { ...b, status: v.ok ? 'verified' : 'unverified', reason: v.ok ? '' : v.reason, regName: v.regName || b.regName || '', version: v.version || '', no: v.no || b.no };
    }
    if (b.kind === 'kb') {
      const paras = kbParas(b.docId);
      if (!paras) return { ...b, status: 'unverified', reason: '知识库里没有这份文件' };
      const loc = locate(paras, b.quote || '');
      return { ...b, status: loc && !loc.approx ? 'verified' : 'unverified', para: loc ? loc.para : null, reason: loc ? '' : '原文在文件里找不到' };
    }
    return { ...b, kind: 'text', status: 'unverified', reason: '手工填写，未关联原文' };
  });
}

function criteriaExtractPrompt(title, paras) {
  return `从下面的确认 / 验证文件中抽取「确认项目 — 测试项 — 可接受标准」。只抽取文件中明确写出的可接受标准，逐字摘抄原文。

《${title}》
${paras.map((p) => p.text).join('\n')}

只输出 JSON：{"items": [{"project": "确认项目（如 阴凉库温湿度分布）", "stage": "IQ|OQ|PQ|再确认|其他", "test": "测试项", "criterion": "可接受标准", "quote": "文件中写明该标准的逐字原文"}]}`;
}

module.exports = { splitClauses, clauseKey, cnToInt, findClause, verifyCitation, pickClauses, gapPrompt, normalizeGaps, verifyBasis, criteriaExtractPrompt };
