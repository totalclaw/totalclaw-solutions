/**
 * Small local knowledge base: documents -> chunks -> BM25 (words, plus bigrams for Chinese and Arabic stems) with literal citations.
 * No vector service is needed; everything stays in the workspace of the user.
 */
const { squash } = require('./text.cjs');
const STOP = new Set('the a an of to in for and or is are be with on at by from as it this that you your we can do does i my me what how which when where'.split(' '));
const AR = /[\u0621-\u064a]/;
const arStem = (w) => w.replace(/^(?:وال|بال|كال|فال|لل|ال|و|ب|ل)(?=.{3})/, '').replace(/(?:ات|ون|ين|ها|هم|ية|ة|ه|ي)$/, '');
function tokens(s) {
  const out = [];
  for (const w of squash(s).split(/[^\p{L}\p{N}]+/u)) {
    if (!w || STOP.has(w)) continue;
    if (/[\u4e00-\u9fff]/.test(w)) { const c = [...w]; if (c.length === 1) out.push(w); for (let i = 0; i + 1 < c.length; i++) out.push(c[i] + c[i + 1]); continue; }
    if (AR.test(w)) { out.push(arStem(w)); continue; }
    out.push(w.length > 4 ? w.replace(/(?:ing|ies|es|ed|s)$/, '') : w);
  }
  return out;
}
function chunkText(text, size = 520) {
  const paras = String(text).replace(/\r/g, '').split(/\n{2,}|\n(?=[-•\d#])/).map((x) => x.trim()).filter(Boolean);
  const out = [];
  let cur = '';
  for (const p of paras) { if (cur && (cur.length + p.length) > size) { out.push(cur); cur = ''; } cur = cur ? `${cur}\n${p}` : p; while (cur.length > size * 1.6) { const cut = cur.lastIndexOf('. ', size) > 200 ? cur.lastIndexOf('. ', size) + 1 : size; out.push(cur.slice(0, cut).trim()); cur = cur.slice(cut).trim(); } }
  if (cur) out.push(cur);
  return out;
}
/** entries: [{id, title, text, keys?, domain?, off?}] */
function search(entries, query, { k = 5, domain = null } = {}) {
  const pool = entries.filter((e) => !e.off && (!domain || e.domain === domain));
  const docs = pool.map((e) => { const t = [...tokens(`${e.title} ${e.keys || ''}`), ...tokens(`${e.title} ${e.keys || ''}`), ...tokens(e.text)]; const tf = new Map(); for (const x of t) tf.set(x, (tf.get(x) || 0) + 1); return { e, tf, n: t.length }; });
  const avg = docs.reduce((n, d) => n + d.n, 0) / (docs.length || 1);
  const df = new Map();
  for (const d of docs) for (const x of d.tf.keys()) df.set(x, (df.get(x) || 0) + 1);
  const q = [...new Set(tokens(query))];
  const scored = docs.map((d) => { let s = 0, hit = 0; for (const x of q) { const f = d.tf.get(x); if (!f) continue; hit++; s += Math.log(1 + (docs.length - df.get(x) + 0.5) / (df.get(x) + 0.5)) * ((f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.n) / avg))); } return { entry: d.e, score: s, hit }; });
  return scored.filter((x) => x.score > 0.9 && x.hit).sort((a, b) => b.score - a.score).slice(0, k).map((x) => ({ ...x, score: Math.round(x.score * 100) / 100 }));
}
module.exports = { tokens, chunkText, search };
