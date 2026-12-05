/**
 * 术语移植（2026-12-04）：主转写（FireRedASR2 / SenseVoice）和带热词的 SeACo-Paraformer 转的是同一块音频；
 * SeACo 在某个位置认出了术语表里的词、主转写在对应位置是别的字，就把这个术语换进主转写。其它字一个不动。
 *
 * 用户录音实测（与钉钉逐字比）：FireRedASR2 19.7% → 移植后 18.3%，4 处全对（轻松→签收、漏水率→漏扫率、中斑→中班、个仓→各仓）；
 * 同样的术语表拿去跑一场无关的会议 20 分钟：0 处移植。保护（都来自实测里的误移植）：
 *   - 字数必须相同：对齐错位时「四十七岁」的「七」会被换成「签收」；
 *   - 含数字的不动；主转写那一截已经包含这个术语的不动（「没签收的」不能变成「没签收」）；
 *   - 那一截中间夹着标点 / 空格的不动（跨句了）。
 */

const DROP_RE = /[\s，。？！；：、,.?!;:“”"'‘’（）()《》【】\[\]…—\-~·]/;
const DIGIT_RE = /[0-9０-９零〇一二两三四五六七八九十百千万亿]/;

function contentChars(text: string): { chars: string[]; pos: number[]; ends: number[] } {
  const chars: string[] = [];
  const pos: number[] = [];
  const ends: number[] = [];
  let at = 0;
  for (const ch of Array.from(text)) {
    if (!DROP_RE.test(ch)) { chars.push(ch); pos.push(at); ends.push(at + ch.length); }
    at += ch.length;
  }
  return { chars, pos, ends };
}

/** 术语表 → 移植用的词（原样写法）：去空格；以 率 / 量 结尾的再加去掉尾字的说法；单字不要 */
export function transplantTerms(glossary: readonly string[]): string[] {
  const out: string[] = [];
  const add = (w: string) => { if (w.length >= 2 && !out.some((x) => x.toLowerCase() === w.toLowerCase())) out.push(w); };
  for (const g of glossary) {
    const t = String(g || '').replace(/\s+/g, '');
    add(t);
    if (t.length >= 3 && /[率量]$/.test(t)) add(t.slice(0, -1));
  }
  return out.sort((a, b) => b.length - a.length);
}

export interface TransplantChange { from: string; to: string }

export function transplantGlossaryTerms(main: string, hw: string, glossary: readonly string[]): { text: string; changes: TransplantChange[] } {
  const terms = transplantTerms(glossary);
  if (!main || !hw || !terms.length) return { text: main, changes: [] };
  const a = contentChars(main);
  const b = contentChars(hw);
  const n = a.chars.length;
  const m = b.chars.length;
  if (!n || !m || n * m > 2_000_000) return { text: main, changes: [] };
  const lo = (s: string) => s.toLowerCase();
  // 编辑距离对齐（不分大小写），回溯出「热词转写第 j 个字之前，主转写已经用掉几个字」
  const w = n + 1;
  const dp = new Uint32Array((m + 1) * w);
  for (let j = 0; j <= m; j++) dp[j * w] = j;
  for (let i = 0; i <= n; i++) dp[i] = i;
  for (let j = 1; j <= m; j++) {
    for (let i = 1; i <= n; i++) {
      const sub = dp[(j - 1) * w + i - 1]! + (lo(b.chars[j - 1]!) === lo(a.chars[i - 1]!) ? 0 : 1);
      dp[j * w + i] = Math.min(sub, dp[(j - 1) * w + i]! + 1, dp[j * w + i - 1]! + 1);
    }
  }
  const used = new Int32Array(m + 1);
  let j = m;
  let i = n;
  used[m] = n;
  while (j > 0) {
    if (i > 0 && dp[j * w + i] === dp[(j - 1) * w + i - 1]! + (lo(b.chars[j - 1]!) === lo(a.chars[i - 1]!) ? 0 : 1)) { i--; j--; }
    else if (dp[j * w + i] === dp[(j - 1) * w + i]! + 1) { j--; }
    else { i--; continue; }
    used[j] = i;
  }
  used[0] = 0;
  // 逐字转小写后比（下标与 b.chars 一一对应）
  const hwPoints = b.chars.map(lo);
  const taken = new Uint8Array(m);
  const reps: Array<{ fs: number; fe: number; term: string; span: string }> = [];
  for (const term of terms) {
    const t = Array.from(lo(term));
    for (let s = 0; s + t.length <= m; s++) {
      let hit = true;
      for (let k = 0; k < t.length; k++) if (hwPoints[s + k] !== t[k]) { hit = false; break; }
      if (!hit) continue;
      let busy = false;
      for (let k = s; k < s + t.length; k++) if (taken[k]) { busy = true; break; }
      if (busy) continue;
      for (let k = s; k < s + t.length; k++) taken[k] = 1;
      const fs = used[s]!;
      const fe = used[s + t.length]!;
      if (fe - fs !== t.length) continue;
      const span = a.chars.slice(fs, fe).join('');
      if (lo(span) === lo(term) || lo(span).includes(lo(term))) continue;
      if (DIGIT_RE.test(span)) continue;
      // 这一截在原文里要连续（中间没有标点 / 空格）
      if (a.ends[fe - 1]! - a.pos[fs]! !== Array.from(span).reduce((x, ch) => x + ch.length, 0)) continue;
      reps.push({ fs, fe, term, span });
    }
  }
  if (!reps.length) return { text: main, changes: [] };
  reps.sort((x, y) => x.fs - y.fs);
  let out = '';
  let at = 0;
  let last = -1;
  const changes: TransplantChange[] = [];
  for (const r of reps) {
    if (r.fs < last) continue;
    out += main.slice(at, a.pos[r.fs]!) + r.term;
    at = a.ends[r.fe - 1]!;
    last = r.fe;
    changes.push({ from: r.span, to: r.term });
  }
  return { text: out + main.slice(at), changes };
}
