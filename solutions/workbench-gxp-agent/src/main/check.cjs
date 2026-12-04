/**
 * 审核校对（URS-F-10、F-22、F-23）。
 * - 包材校稿：批准稿与印刷样稿逐字比对（Myers 差分，忽略空白与全半角），差异回到两边段落位置并分类
 * - 关键参数联动校对：模型抽参数（原文程序核对）→ 程序按参数名对齐 → 值不一致的给出；选基准后生成修订稿
 * - 异常审核：程序规则（空项、超限、日期、签名）+ 模型提示（引用须为原文），每条须审核人确认
 */
const { locate, appearsIn, norm } = require('./docText.cjs');

// ───────── 包材校稿 ─────────

const FW = (c) => (/[！-～]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 0xfee0) : c);

/** 文字 → 比对用字符序列，带回原文位置（段号、段内偏移） */
function charSeq(paras) {
  const chars = [];
  const pos = [];
  for (const p of paras) {
    const t = p.text;
    for (let k = 0; k < t.length; k++) {
      const c = t[k];
      if (/\s/.test(c)) continue;
      chars.push(FW(c).replace(/[“”「」]/g, '"').replace(/[‘’]/g, "'"));
      pos.push([p.i, k]);
    }
  }
  return { chars, pos };
}

/** Myers O(ND) 差分，返回编辑脚本 [{ op: '=', '-', '+', a, b }]（a/b 为下标） */
function myers(a, b, maxD = 3000) {
  const n = a.length;
  const m = b.length;
  const max = n + m;
  const off = max + 1;
  const v = new Int32Array(2 * max + 2);
  const trace = [];
  let found = false;
  for (let d = 0; d <= Math.min(max, maxD); d++) {
    trace.push(v.slice(Math.max(0, off - d - 1), off + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[off + k] = x;
      if (x >= n && y >= m) {
        found = true;
        break;
      }
    }
    if (found) break;
  }
  if (!found) throw new Error('两份文字差异太大，请确认上传的是同一份包材的批准稿与样稿');
  // 回溯
  const ops = [];
  let x = n;
  let y = m;
  for (let d = trace.length - 1; d >= 0; d--) {
    const vv = trace[d];
    const base = Math.max(0, off - d - 1);
    const at = (k) => vv[off + k - base];
    const k = x - y;
    const prevK = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1;
    const prevX = d === 0 ? 0 : at(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      ops.push({ op: '=', a: x - 1, b: y - 1 });
      x--;
      y--;
    }
    if (d > 0) {
      if (x === prevX) ops.push({ op: '+', b: y - 1 });
      else ops.push({ op: '-', a: x - 1 });
    }
    x = prevX;
    y = prevY;
  }
  return ops.reverse();
}

function classify(del, ins) {
  const s = `${del}${ins}`;
  if (/\d/.test(s)) return { type: '数字 / 规格', level: '高' };
  if (/^[\p{P}\p{S}]+$/u.test(s)) return { type: '标点符号', level: '低' };
  if (/[A-Za-z]/.test(s) && !/[一-鿿]/.test(s)) return { type: '字母 / 单位', level: '中' };
  return { type: '文字', level: '中' };
}

/**
 * @param {{i:number,text:string}[]} approved 批准稿段落
 * @param {{i:number,text:string}[]} sample   样稿段落
 */
function proofDiff(approved, sample, { ignorePunct = false } = {}) {
  const A = charSeq(approved);
  const B = charSeq(sample);
  const filt = (s) => (ignorePunct ? s.chars.map((c, i) => [c, i]).filter(([c]) => !/[\p{P}]/u.test(c)) : s.chars.map((c, i) => [c, i]));
  const fa = filt(A);
  const fb = filt(B);
  const ops = myers(fa.map((x) => x[0]), fb.map((x) => x[0]));
  const hunks = [];
  let cur = null;
  const flush = () => {
    if (cur) hunks.push(cur);
    cur = null;
  };
  for (const o of ops) {
    if (o.op === '=') {
      flush();
      continue;
    }
    if (!cur) cur = { del: '', ins: '', aIdx: [], bIdx: [] };
    if (o.op === '-') {
      cur.del += fa[o.a][0];
      cur.aIdx.push(fa[o.a][1]);
    } else {
      cur.ins += fb[o.b][0];
      cur.bIdx.push(fb[o.b][1]);
    }
  }
  flush();
  const paraText = (paras, i) => (paras.find((p) => p.i === i) || {}).text || '';
  const ctx = (seq, paras, idx, fallbackIdx) => {
    const at = idx.length ? seq.pos[idx[0]] : seq.pos[Math.min(seq.pos.length - 1, Math.max(0, fallbackIdx))];
    if (!at) return { para: null, context: '' };
    const t = paraText(paras, at[0]);
    return { para: at[0], context: t.slice(Math.max(0, at[1] - 15), at[1] + 25) };
  };
  return hunks.map((h, k) => {
    // 没有对侧下标时，用相邻字符位置定位上下文
    const nearA = h.aIdx.length ? h.aIdx[0] : 0;
    const nearB = h.bIdx.length ? h.bIdx[0] : 0;
    const a = ctx(A, approved, h.aIdx, nearA);
    const b = ctx(B, sample, h.bIdx, nearB);
    return { id: `d${k + 1}`, approvedText: h.del, sampleText: h.ins, kind: !h.del ? '多出' : !h.ins ? '缺失' : '不一致', ...classify(h.del, h.ins), approvedPara: a.para, approvedContext: a.context, samplePara: b.para, sampleContext: b.context, decision: null, note: '' };
  });
}

/** 包材关键字段（程序抽取两边对比） */
/** 字段写法：「【规格】0.1g」或「规格：0.1g」 */
const field = (label) => new RegExp(`(?:【\\s*${label}\\s*】|${label}\\s*[:：])\\s*([^\\n。；;【]{1,60})`);
const KEY_FIELDS = [
  ['批准文号', /国药准字\s*[A-Z]\s*\d{8}/],
  ['规格', field('规\\s*格')],
  ['有效期', field('有\\s*效\\s*期')],
  ['贮藏', field('贮\\s*藏')],
  ['执行标准', field('执行标准')],
  ['用法用量', field('用法用量')],
  ['生产企业', field('(?:生产企业|上市许可持有人)')],
];
function keyFields(text) {
  const out = {};
  for (const [k, re] of KEY_FIELDS) {
    const m = re.exec(text);
    if (m) out[k] = (m[1] || m[0]).trim();
  }
  return out;
}
function keyFieldCheck(aText, bText) {
  const a = keyFields(aText);
  const b = keyFields(bText);
  return KEY_FIELDS.map(([k]) => k)
    .filter((k) => a[k] || b[k])
    .map((k) => ({ field: k, approved: a[k] || '（未找到）', sample: b[k] || '（未找到）', ok: !!a[k] && !!b[k] && norm(a[k]) === norm(b[k]) }));
}

// ───────── 关键参数联动校对 ─────────

function paramPrompt(doc) {
  return `从下面的制药文件中抽取全部关键工艺 / 质量参数（如温度、时间、转速、压力、pH、投料量、批量、限度、取样量、频次等）。

《${doc.title}》（${doc.docType || ''}）
${doc.paras.map((p) => p.text).join('\n')}

要求：value 写原文中的数值或范围（连同比较符号），unit 写单位；quote 为包含该参数的逐字原文（10–60 字）；name 用通用参数名（如“干燥温度”“混合时间”），同一参数不同文件要用同一叫法。
只输出 JSON：{"params": [{"name": "参数名", "step": "所属工序/项目", "value": "数值或范围", "unit": "单位", "quote": "逐字原文"}]}`;
}

const normName = (s) => norm(String(s || '').replace(/[（(].*?[)）]/g, ''));
const normValue = (v, u) => norm(`${String(v || '').replace(/～|~|至|到|—|–/g, '-').replace(/±/g, '+-')}${u || ''}`).replace(/℃|°c/g, 'c');

function normalizeParams(raw, doc) {
  const out = [];
  let dropped = 0;
  for (const p of Array.isArray(raw?.params) ? raw.params : []) {
    const quote = String(p?.quote || '').trim();
    const value = String(p?.value || '').trim();
    const loc = quote ? locate(doc.paras, quote) : null;
    // 原文要找得到，且数值确实在原文里
    const digits = value.match(/\d+(?:\.\d+)?/g) || [];
    if (!loc || loc.approx || !p?.name || !digits.length || !digits.every((d) => quote.includes(d))) {
      dropped++;
      continue;
    }
    out.push({ docId: doc.id, docTitle: doc.title, docNumber: doc.number || '', name: String(p.name).trim().slice(0, 40), step: String(p.step || '').slice(0, 40), value, unit: String(p.unit || '').trim(), quote: quote.slice(0, 200), para: loc.para, page: loc.page });
  }
  return { params: out, dropped };
}

/** 按参数名（含工序）对齐，值不一致的组标出 */
function alignParams(all) {
  const groups = new Map();
  for (const p of all) {
    const k = normName(p.name);
    if (!groups.has(k)) groups.set(k, { key: k, name: p.name, items: [] });
    groups.get(k).items.push(p);
  }
  return [...groups.values()]
    .filter((g) => new Set(g.items.map((x) => x.docId)).size >= 2)
    .map((g) => {
      const vals = new Set(g.items.map((x) => normValue(x.value, x.unit)));
      return { ...g, consistent: vals.size === 1, baseline: null };
    })
    .sort((a, b) => Number(a.consistent) - Number(b.consistent));
}

// ───────── 异常审核 ─────────

const DATE_RE = /(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日?(?:\s*(\d{1,2})[:：时](\d{1,2})分?)?/g;

/** 程序规则：空项、签名缺失、无效 / 未来日期、「标准 x–y … 结果 z」超限 */
function ruleFindings(paras, { today = new Date() } = {}) {
  const out = [];
  const add = (p, type, desc, quote, severity = '中') => out.push({ source: 'rule', type, desc, quote: String(quote).slice(0, 160), para: p.i, page: p.page, severity });
  for (const p of paras) {
    const t = p.text;
    // 空项：「字段：」后为空或只有下划线 / 斜杠（表格单元格会拼成独立段）
    for (const m of t.matchAll(/([一-鿿A-Za-z]{2,12})\s*[:：]\s*(?:_{2,}|＿{2,}|\s*$|\s{3,}(?=[一-鿿]))/g)) {
      if (/备注|说明|附件/.test(m[1])) continue;
      const sig = /签名|签字|复核人|操作人|检查人|审核人|批准人|QA/.test(m[1]);
      add(p, sig ? '签名缺失' : '空项', sig ? `「${m[1]}」未签名` : `「${m[1]}」未填写`, t.slice(Math.max(0, m.index - 5), m.index + m[0].length + 5), sig ? '高' : '中');
    }
    for (const m of t.matchAll(DATE_RE)) {
      const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
      const dt = new Date(y, mo - 1, d);
      if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) add(p, '日期无效', `日期 ${m[0]} 不存在`, m[0], '高');
      else if (dt.getTime() - today.getTime() > 86400000) add(p, '日期异常', `日期 ${m[0]} 晚于今天`, m[0], '中');
    }
    // 标准 / 规定 / 限度 a–b ... 结果 / 实测 x
    const lim = /(?:标准|规定|范围|限度|要求)[^\d\n]{0,8}(-?\d+(?:\.\d+)?)\s*(?:~|～|-|—|–|至|到)\s*(-?\d+(?:\.\d+)?)/.exec(t);
    const res = /(?:结果|实测|实际|测定值|读数|记录值)[^\d\n-]{0,6}(-?\d+(?:\.\d+)?)/.exec(t);
    if (lim && res) {
      const lo = Math.min(Number(lim[1]), Number(lim[2]));
      const hi = Math.max(Number(lim[1]), Number(lim[2]));
      const v = Number(res[1]);
      if (v < lo || v > hi) add(p, '超出标准', `结果 ${v} 不在 ${lo}–${hi} 范围内`, t.slice(Math.max(0, lim.index - 4), res.index + res[0].length + 2), '高');
    }
  }
  // 同一段重复报的只留一条
  const seen = new Set();
  return out.filter((f) => {
    const k = `${f.para}|${f.type}|${f.desc}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function anomalyPrompt(title, paras, ruleHits) {
  return `你是制药企业 QA 审核员。请审核下面的文件 / 批记录，找出异常信息：数据前后矛盾、计算错误（如物料平衡、收率）、超出工艺规程或标准、记录不规范（涂改未签、漏项）、步骤顺序或时间不合理、与引用标准不符等。
程序已检出的问题不用重复：${ruleHits.map((f) => f.desc).slice(0, 30).join('；') || '无'}

《${title}》（每段前是段号）
${paras.map((p) => `P${p.i + 1}｜${p.text}`).join('\n')}

要求：quote 必须是文件中的逐字原文（8–80 字）；只报有依据的问题，不要猜测。
只输出 JSON：{"findings": [{"type": "问题类型", "desc": "问题说明（含计算过程）", "quote": "逐字原文", "severity": "高|中|低", "suggestion": "建议核实或处理方式"}]}`;
}

function normalizeAnomalies(raw, paras) {
  const out = [];
  let dropped = 0;
  for (const f of Array.isArray(raw?.findings) ? raw.findings : []) {
    const quote = String(f?.quote || '').trim();
    const loc = quote ? locate(paras, quote) : null;
    if (!loc || loc.approx || !String(f?.desc || '').trim()) {
      dropped++;
      continue;
    }
    out.push({ source: 'ai', type: String(f.type || '异常').slice(0, 20), desc: String(f.desc).slice(0, 500), quote: quote.slice(0, 200), para: loc.para, page: loc.page, severity: ['高', '中', '低'].includes(f.severity) ? f.severity : '中', suggestion: String(f.suggestion || '').slice(0, 300) });
  }
  return { findings: out, dropped };
}

module.exports = { proofDiff, myers, keyFieldCheck, keyFields, paramPrompt, normalizeParams, alignParams, normValue, ruleFindings, anomalyPrompt, normalizeAnomalies, appearsIn };
