/**
 * 翻译与专用英文库（URS-F-04、F-05）。
 * - 已完成双语文件 → 中英对齐（同段「中文 英文」或「中文段 + 英文段」），得到翻译记忆与术语候选
 * - 翻译：翻译记忆完全匹配直接复用；其余交模型，并强制套用已批准术语；程序核对术语是否按库翻译
 * - 一致性检查：同一中文多种译法、未按术语库翻译；模型复核「不精准译文」，人确认后固化进英文库
 */
const CJK = /[一-鿿]/;
const NUMBERING = /^\s*(?:第[一二三四五六七八九十\d]+[章节条]|\d+(?:\.\d+)*[.、]?|[（(][一二三四五六七八九十\d]+[)）]|[一二三四五六七八九十]+、)\s*/;

const isEn = (t) => {
  const s = String(t || '');
  if (CJK.test(s)) return false;
  const letters = (s.match(/[A-Za-z]/g) || []).length;
  return letters >= 2 && letters / Math.max(1, s.replace(/[\s\d\p{P}]/gu, '').length) > 0.7;
};
const normEn = (s) => String(s || '').toLowerCase().replace(/[\s ]+/g, ' ').replace(/[’‘]/g, "'").trim();
const stripNo = (s) => String(s || '').replace(NUMBERING, '').trim();

/** 同段中英：中文部分在前、英文在后 */
function splitMixed(text) {
  const m = /^(.*[一-鿿][^A-Za-z]*?)\s+([A-Za-z][^一-鿿]*)$/.exec(String(text || '').trim());
  if (!m) return null;
  if (!isEn(m[2])) return null;
  return { zh: m[1].trim(), en: m[2].trim() };
}

/** 双语文件段落 → 对齐对 [{ i, zh, en }] */
function alignBilingual(paras) {
  const out = [];
  for (let k = 0; k < paras.length; k++) {
    const t = paras[k].text.trim();
    if (!t) continue;
    if (CJK.test(t)) {
      const next = paras[k + 1] ? paras[k + 1].text.trim() : '';
      if (next && isEn(next)) {
        out.push({ i: paras[k].i, zh: t, en: next });
        k++;
        continue;
      }
      const mix = splitMixed(t);
      if (mix) out.push({ i: paras[k].i, ...mix });
    }
  }
  return out;
}

/** 术语候选：短对（去掉编号后中文 ≤ 20 字） */
function termCandidates(pairs, source) {
  const seen = new Map();
  for (const p of pairs) {
    const zh = stripNo(p.zh).replace(/[：:。.；;]+$/, '');
    const en = stripNo(p.en).replace(/[：:.;]+$/, '');
    if (!zh || !en || [...zh].length > 20 || en.length > 80 || !CJK.test(zh)) continue;
    const k = zh;
    if (!seen.has(k)) seen.set(k, { zh, en, source, count: 0 });
    seen.get(k).count++;
  }
  return [...seen.values()];
}

/** 适用于这段中文的已批准术语（长词优先，去掉被长词包含的短词命中） */
function applicableTerms(zh, terms) {
  const hits = terms.filter((t) => t.status === 'approved' && t.zh && zh.includes(t.zh)).sort((a, b) => b.zh.length - a.zh.length);
  const used = [];
  for (const t of hits) if (!used.some((u) => u.zh.includes(t.zh))) used.push(t);
  return used;
}

/** 术语核对：已批准术语的英文必须出现在译文里 */
function termIssues(zh, en, terms) {
  const e = normEn(en);
  return applicableTerms(zh, terms)
    .filter((t) => !normEn(t.en).split(/\s*[;；/]\s*/).some((alt) => alt && e.includes(alt)))
    .map((t) => ({ type: 'term', zh: t.zh, expected: t.en, msg: `「${t.zh}」应译为「${t.en}」` }));
}

/** 文件内一致性：同一（去编号）中文短句多种英文 */
function inconsistencies(pairs) {
  const by = new Map();
  for (const p of pairs) {
    const zh = stripNo(p.zh);
    if ([...zh].length > 30) continue;
    const en = normEn(stripNo(p.en));
    if (!by.has(zh)) by.set(zh, new Map());
    const m = by.get(zh);
    m.set(en, [...(m.get(en) || []), p.i]);
  }
  const out = [];
  for (const [zh, m] of by) if (m.size > 1) out.push({ zh, variants: [...m.entries()].map(([en, at]) => ({ en, paras: at })) });
  return out;
}

function translatePrompt(items, terms) {
  const glossary = new Map();
  for (const it of items) for (const t of applicableTerms(it.zh, terms)) glossary.set(t.zh, t.en);
  return `你是制药行业（GMP / 药品注册）专业译员。把下面的中文逐条译成英文，用词符合 FDA / EMA / ICH 文件的行业表达。
${glossary.size ? `\n【必须使用的术语】（中文 → 英文，必须原样使用）\n${[...glossary].map(([z, e]) => `${z} → ${e}`).join('\n')}\n` : ''}
【待翻译】（每行前是编号）
${items.map((it) => `#${it.i}｜${it.zh}`).join('\n')}

要求：每一条都要完整译出全部内容，不得省略、概括或只译开头；每个编号都要返回；编号、数字、单位、文件编号原样保留；标题译成标题式大写；不要增删内容。
只输出 JSON：{"items": [{"i": 编号, "en": "译文"}]}`;
}

function reviewPrompt(pairs, terms) {
  return `你是制药行业资深英文审校。下面是中英对照，请找出英文不精准、不符合制药行业习惯表达（参照 FDA / EMA / ICH / 中国药典英文版用语）或与中文含义不符的地方。
${terms.length ? `已批准术语：${terms.filter((t) => t.status === 'approved').slice(0, 200).map((t) => `${t.zh}=${t.en}`).join('；')}\n` : ''}
${pairs.map((p) => `#${p.i}｜${p.zh}\n   ${p.en}`).join('\n')}
${termFlags(pairs)}
只报告确有问题的条目。只输出 JSON：{"issues": [{"i": 编号, "problem": "问题", "suggestion": "建议的整句英文", "term": {"zh": "涉及的中文术语（没有就留空）", "en": "建议的英文术语"}}]}`;
}

/** 程序已查出的术语问题，写进复核提示词，要求模型逐条给出改正后的整句 */
function termFlags(pairs) {
  const rows = pairs.flatMap((p) => (p.issues || []).filter((x) => x.type === 'term').map((x) => `#${p.i} ${x.msg}`));
  return rows.length ? `\n【程序已查出的术语问题】下列段落没有按已批准术语翻译，必须逐条报告，并在 suggestion 里给出使用该术语、其余意思不变的整句英文：\n${rows.join('\n')}\n` : '';
}

const hasTerm = (en, expected) => String(expected || '').split(/\s*[;；/]\s*/).some((alt) => alt && normEn(en).includes(normEn(alt)));

/**
 * 把程序查出的术语问题并入待采纳清单（原来只在「问题」列里显示，模型没报就不会出现在建议里）。
 * 模型的建议整句已用上正确术语 → 并到那条；否则单独一条「术语」建议，建议译文留空，由人在框里改好再采纳。
 * 已处理的条目保留；问题已不存在的待处理术语条目标为「已修正」；已被「不采纳」的同一问题不再重复生成。
 */
function mergeTermReview(review, pairs) {
  const out = (review || []).map((x) => ({ ...x, source: x.source || 'model' }));
  const byI = new Map(pairs.map((p) => [p.i, p]));
  // 问题已经不在了的待处理术语条目：标为已修正
  for (const r of out) {
    if (r.source !== 'term' || r.decision) continue;
    const p = byI.get(r.i);
    if (p && !(p.issues || []).some((x) => x.type === 'term' && x.zh === r.term?.zh)) {
      r.decision = 'fixed';
      r.decidedBy = r.decidedBy || '程序核对';
    }
  }
  let n = out.reduce((m, r) => Math.max(m, Number(String(r.id).replace(/\D/g, '')) || 0), 0);
  for (const p of pairs) {
    for (const iss of (p.issues || []).filter((x) => x.type === 'term')) {
      const term = { zh: iss.zh, en: iss.expected };
      const fit = out.find((r) => r.i === p.i && !r.decision && r.suggestion && hasTerm(r.suggestion, iss.expected));
      if (fit) {
        if (!fit.term) fit.term = term;
        if (!String(fit.problem).includes(iss.msg)) fit.problem = `${fit.problem}；${iss.msg}`.slice(0, 300);
        continue;
      }
      // 同一段同一术语问题已有条目就不再生成：待处理的术语条目，以及人已决定「不采纳」的同一问题
      // （术语条目，或并入过这条术语问题的模型建议）——术语仍没用上正是那次决定的结果，不能每次重算都冒出一条新的 t{n}
      // 让待处理数降不下来。采纳 / 已修正之后又改回去的，是新出现的问题，照常生成。
      const sameIssue = (r) => r.i === p.i && ((r.term?.zh === iss.zh && r.term?.en === iss.expected) || String(r.problem || '').includes(iss.msg));
      if (out.some((r) => (r.source === 'term' && r.i === p.i && r.term?.zh === iss.zh && !r.decision) || (r.decision === 'rejected' && sameIssue(r)))) continue;
      out.push({ id: `t${++n}`, i: p.i, problem: `未按专用英文库翻译：${iss.msg}`, suggestion: '', term, source: 'term', decision: null });
    }
  }
  return out;
}

function normalizeReview(raw, pairs) {
  const ids = new Set(pairs.map((p) => p.i));
  return (Array.isArray(raw?.issues) ? raw.issues : [])
    .filter((x) => ids.has(Number(x?.i)) && String(x?.suggestion || '').trim())
    .map((x, k) => ({ id: `r${k + 1}`, i: Number(x.i), problem: String(x.problem || '').slice(0, 300), suggestion: String(x.suggestion).trim().slice(0, 1500), term: x.term && x.term.zh && x.term.en && CJK.test(x.term.zh) ? { zh: String(x.term.zh).slice(0, 40), en: String(x.term.en).slice(0, 120) } : null, decision: null }));
}

const MISSING_EN = '【译文缺失，待人工补充】';

/**
 * 双语 Word 块：首段是短标题（≤ 40 字）才当标题，否则用文件名作标题、首段照常当正文；编号短句为小标题，其余正文。
 * 每一段都输出（没有译文的标「译文缺失」，不让整段从文件里消失）。
 */
function bilingualBlocks(pairs, docTitle = '') {
  const firstIsTitle = pairs.length > 0 && [...pairs[0].zh.trim()].length <= 40 && !pairs[0].zh.includes('\n');
  const head = !firstIsTitle && docTitle ? [{ text: docTitle, style: 'title' }] : [];
  return [
    ...head,
    ...pairs.map((p, k) => {
      const zh = p.zh.trim();
      const style = k === 0 && firstIsTitle ? 'title' : /^(第[一二三四五六七八九十\d]+章|\d+(\.\d+)?[.、\s])/.test(zh) && [...zh].length <= 30 ? (/^\d+\.\d+/.test(zh) ? 'h2' : 'h1') : 'p';
      const en = String(p.en || '').trim() || (CJK.test(zh) ? MISSING_EN : '');
      return { bi: { zh, en }, style };
    }),
  ];
}

/** 段内换行拆成独立的行（翻译单位），去掉空行 */
function splitLines(paras) {
  return paras.flatMap((p) => String(p.text ?? p).split(/\r?\n|\u2028|\u2029/)).map((x) => x.trim()).filter(Boolean);
}

/** 按字数分批：每批 ≤ 1800 字、≤ 30 段，让模型输出不至于超长被截断 */
function translateBatches(items, { maxChars = 1800, maxItems = 30 } = {}) {
  const out = [];
  let cur = [];
  let n = 0;
  for (const it of items) {
    const len = [...it.zh].length;
    if (cur.length && (n + len > maxChars || cur.length >= maxItems)) {
      out.push(cur);
      cur = [];
      n = 0;
    }
    cur.push(it);
    n += len;
  }
  if (cur.length) out.push(cur);
  return out;
}

/** 译文完整性：中文 ≥ 15 字而英文不到中文字数的 0.9 倍（正常译文约 1.5~3 倍字符），多半只译了一部分 */
function completenessIssues(zh, en) {
  const cjk = (String(zh).match(/[一-鿿]/g) || []).length;
  const e = String(en || '').trim();
  if (!e) return CJK.test(zh) ? [{ type: 'missing', msg: '没有译文，请人工补充' }] : [];
  if (cjk >= 15 && e.length < cjk * 0.9) return [{ type: 'incomplete', msg: '译文明显短于原文，可能没译完整，请核对' }];
  return [];
}

module.exports = { alignBilingual, termCandidates, applicableTerms, termIssues, inconsistencies, translatePrompt, reviewPrompt, normalizeReview, mergeTermReview, hasTerm, bilingualBlocks, splitLines, translateBatches, completenessIssues, isEn, splitMixed, stripNo, normEn };
