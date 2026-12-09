/**
 * 流水线共用的小工具：模型 JSON 解析、日期、句子切分、数字回核。全是纯函数。
 */
import {
  CN_COUNT_UNITS, CN_DIGIT, CN_DIGITS_ONLY_RE, CN_MAGNITUDE, CN_WAN, cnNumberWithUnitRe,
  NUM_CLOCK_RE, NUM_DATE_FULL_RE, NUM_DATE_MD_RE, NUM_MONTH_RE, NUM_YEAR_RE,
} from './matchWords';

/** 模型回的 JSON：去掉思考块 / 代码围栏，取第一个完整的 {...} 或 [...]；解析不了返回 null */
export function parseLlmJson<T = any>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  let s = String(raw).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(s);
  if (fence) s = fence[1]!.trim();
  try { return JSON.parse(s) as T; } catch { /* 往下找 */ }
  for (const open of ['{', '[']) {
    const close = open === '{' ? '}' : ']';
    let start = s.indexOf(open);
    while (start >= 0) {
      let depth = 0;
      let inStr = false;
      let esc = false;
      for (let i = start; i < s.length; i++) {
        const c = s[i]!;
        if (inStr) {
          if (esc) esc = false;
          else if (c === '\\') esc = true;
          else if (c === '"') inStr = false;
          continue;
        }
        if (c === '"') inStr = true;
        else if (c === open) depth++;
        else if (c === close) {
          depth--;
          if (depth === 0) {
            try { return JSON.parse(s.slice(start, i + 1)) as T; } catch { break; }
          }
        }
      }
      start = s.indexOf(open, start + 1);
    }
  }
  return null;
}

// ─── 日期（'YYYY-MM-DD'，按日历算，不受时区影响）────────────────────────────

export function isDateStr(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string): number {
  const pa = a.split('-').map(Number) as [number, number, number];
  const pb = b.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
}

/** 本地时区的日期串 */
export function localDateStr(ms: number): string {
  const d = new Date(ms);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 截止日当天结束（本地时区）的毫秒时间戳 */
export function endOfDayMs(date: string): number {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const p = (x: number) => String(x).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

// ─── 句子 ──────────────────────────────────────────────────────────────────

/** 按中英文句末标点切句，保留句末标点 */
export function splitSentences(text: string): string[] {
  const out: string[] = [];
  const re = /[^。！？!?；;\n]+[。！？!?；;]*|[。！？!?；;]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const s = m[0].trim();
    if (s && !/^[。！？!?；;]+$/.test(s)) out.push(s);
  }
  return out;
}

export function truncate(s: string, n: number): string {
  const t = s.trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

// ─── 数字回核：叙述里的数字必须在给模型的材料里出现过 ─────────────────────────

/** 「三十五」「一百零二」「两千」→ 数字；认不了返回 null */
export function cnToInt(s: string): number | null {
  if (!s) return null;
  if (CN_DIGITS_ONLY_RE.test(s) && s.length > 1) {
    return Number(Array.from(s, c => CN_DIGIT[c]).join(''));
  }
  let total = 0;
  let section = 0;
  let num = 0;
  for (const c of s) {
    if (c in CN_DIGIT) num = CN_DIGIT[c]!;
    else if (c in CN_MAGNITUDE) { section += (num || 1) * CN_MAGNITUDE[c]!; num = 0; }
    else if (c === CN_WAN) { total += (section + num) * 10000; section = 0; num = 0; }
    else return null;
  }
  return total + section + num;
}

function normNum(s: string): string {
  const n = Number(s);
  if (!Number.isFinite(n)) return s;
  return String(Math.round(n * 100) / 100);
}

/** 把日期 / 时刻整体换成记号（d:月-日、y:年、m:月、t:时:分）并从文本里抠掉，剩下的再按单个数字认 */
function takeDateTokens(text: string, out: string[]): string {
  const ok = (mo: number, d?: number) => mo >= 1 && mo <= 12 && (d === undefined || (d >= 1 && d <= 31));
  let rest = text.replace(NUM_DATE_FULL_RE, (all, y: string, mo: string, d: string) => {
    if (!ok(Number(mo), Number(d))) return all;
    out.push(`d:${Number(mo)}-${Number(d)}`, `y:${y}`, `m:${Number(mo)}`);
    return ' ';
  });
  rest = rest.replace(NUM_DATE_MD_RE, (all, mo: string, d: string) => {
    if (!ok(Number(mo), Number(d))) return all;
    out.push(`d:${Number(mo)}-${Number(d)}`, `m:${Number(mo)}`);
    return ' ';
  });
  rest = rest.replace(NUM_CLOCK_RE, (all, h: string, mi: string) => {
    if (Number(h) > 23 || Number(mi) > 59) return all;
    out.push(`t:${Number(h)}:${mi}`);
    return ' ';
  });
  rest = rest.replace(NUM_YEAR_RE, (_all, y: string) => { out.push(`y:${y}`); return ' '; });
  rest = rest.replace(NUM_MONTH_RE, (all, mo: string) => {
    if (!ok(Number(mo))) return all;
    out.push(`m:${Number(mo)}`);
    return ' ';
  });
  return rest;
}

/**
 * 文本里出现的数字（阿拉伯数字；中文数字只认「数 + 量词」，不认序数「第一」）。
 * 日期、时刻整体算一个记号（2.2.0）：材料里的「2026-12-09」只为同一个日期作证，不再让叙述里的「9 项」「12 项」过关。
 */
export function numberTokens(text: string): string[] {
  const out: string[] = [];
  const rest = takeDateTokens(text, out);
  for (const m of rest.matchAll(/\d+(?:\.\d+)?/g)) out.push(normNum(m[0]));
  for (const m of rest.matchAll(cnNumberWithUnitRe(CN_COUNT_UNITS))) {
    const v = cnToInt(m[2]!);
    if (v !== null) out.push(String(v));
  }
  return out;
}

/**
 * 叙述回核：含有材料里没有的数字的句子整句删掉（「对不上的句子删掉」）。返回保留下来的文字和删了几句。
 */
/**
 * 叙述里的一个数字记号在材料里有没有依据。日期 / 时刻记号：材料里有同一个日期，或者材料把月、日（时、分）
 * 当普通数字写过（原文是「十二月十五号」这种中文数字时，材料那边认出来的是 12 和 15）都算有。
 */
/**
 * 材料里的数字集合。默认（会议原话、任务内容、进展说明）：日期 / 时刻拆开的月、日、时、分也算有出处 ——
 * 原话「12月15号前交」，叙述写「15 号前」「12-15 前」也认（和 2.2.0 前一样宽）。
 * strict（报告、看板问答这类按统计数字说话的）：日期只给同一个日期作证，材料里有「2026-12-09」不放过「9 项」。
 */
export function allowedNumbers(texts: string | string[], opts: { strict?: boolean } = {}): Set<string> {
  const out = new Set<string>();
  for (const t of Array.isArray(texts) ? texts : [texts]) for (const n of numberTokens(String(t ?? ''))) out.add(n);
  if (!opts.strict) {
    for (const tok of [...out]) {
      const m = /^(?:d:(\d+)-(\d+)|t:(\d+):(\d+)|[ym]:(\d+))$/.exec(tok);
      if (m) for (const v of m.slice(1)) if (v !== undefined) out.add(String(Number(v)));
    }
  }
  return out;
}

export function numberAllowed(n: string, set: Set<string>): boolean {
  if (set.has(n)) return true;
  const d = /^d:(\d+)-(\d+)$/.exec(n);
  if (d) return set.has(d[1]!) && set.has(d[2]!);
  const t = /^t:(\d+):(\d+)$/.exec(n);
  if (t) return set.has(t[1]!) && set.has(String(Number(t[2])));
  const ym = /^[ym]:(\d+)$/.exec(n);
  if (ym) return set.has(ym[1]!);
  return false;
}

export function guardNumbers(narrative: string, allowed: Set<string> | string): { text: string; dropped: number } {
  const set = typeof allowed === 'string' ? allowedNumbers(allowed) : allowed;
  let dropped = 0;
  const kept: string[] = [];
  for (const line of narrative.split('\n')) {
    // 列表符号不算数字（「1. 」「- 」）
    const lead = /^\s*(?:[-*+]|\d{1,2}[.)、]|#{1,6})\s+/.exec(line)?.[0] || '';
    const sents = splitSentences(line.slice(lead.length));
    if (!sents.length) { kept.push(line); continue; }
    const ok = sents.filter(s => {
      const bad = numberTokens(s).some(n => !numberAllowed(n, set));
      if (bad) dropped++;
      return !bad;
    });
    if (ok.length) kept.push(lead + joinSentences(ok));
  }
  return { text: kept.join('\n').replace(/\n{3,}/g, '\n\n').trim(), dropped };
}

export function joinSentences(sents: string[]): string {
  let out = '';
  for (const s of sents) {
    if (out && /[.!?;,]$/.test(out) && /^[A-Za-z0-9]/.test(s)) out += ' ';
    out += s;
  }
  return out;
}

export function shortId(prefix: string, n: number): string {
  return `${prefix}_${n}`;
}

export function randomId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
