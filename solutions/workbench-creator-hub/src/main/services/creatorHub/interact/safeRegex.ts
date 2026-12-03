/**
 * 规则里的正则：只收「安全」的写法，防止灾难性回溯把主进程卡死（纯函数，可单测）。
 *
 * 三道闸：
 *   ① 写法：长度 ≤ 120、量词 ≤ 16 个；不许反向引用；不许「量词套量词」（(a+)+、(a*){2,}、(.*a)*）；
 *   ② 实测：编译后拿几种最坏情况的长串各试一次，任何一次超过 25ms 就判「太慢」不收；
 *   ③ 使用：匹配时原文截到 1000 字。
 */

export const REGEX_MAX_LEN = 120;
export const REGEX_MAX_QUANTIFIERS = 16;
export const REGEX_INPUT_LIMIT = 1000;
const PROBE_BUDGET_MS = 25;

export type RegexError = 'empty' | 'too_long' | 'syntax' | 'backref' | 'nested' | 'too_many' | 'slow';

/** 去掉转义与字符类，只留结构（量词判断不被 \+、[+*] 干扰） */
function structure(p: string): string {
  let out = '';
  let inClass = false;
  for (let i = 0; i < p.length; i += 1) {
    const c = p[i];
    if (c === '\\') { out += inClass ? '' : 'e'; i += 1; continue; }
    if (inClass) { if (c === ']') { inClass = false; out += 'c'; } continue; }
    if (c === '[') { inClass = true; continue; }
    out += c;
  }
  return out;
}

/** 有没有「被量词修饰的分组里还有量词」 */
function hasNestedQuantifier(s: string): boolean {
  const stack: Array<{ quant: boolean }> = [];
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c === '(') { stack.push({ quant: false }); continue; }
    if (c === ')') {
      const g = stack.pop();
      const next = s[i + 1] || '';
      const quantified = next === '*' || next === '+' || next === '{' || (next === '?' && s[i + 2] !== ':');
      if (g?.quant && quantified && next !== '?') return true;
      // 分组本身被量词修饰：外层分组算「含量词」
      if (stack.length && (g?.quant || quantified)) stack[stack.length - 1].quant = true;
      continue;
    }
    if ((c === '*' || c === '+' || c === '{') && stack.length) stack[stack.length - 1].quant = true;
  }
  return false;
}

function countQuantifiers(s: string): number {
  return (s.match(/[*+?]|\{\d+(?:,\d*)?\}/g) || []).length;
}

/** 逐级加长的探测长度：每一级比上一级只长一点，指数级回溯会在「还没卡死」的那一级就超时被拦下 */
const PROBE_SIZES = [8, 12, 16, 20, 24, 28, 32, 40, 48, 64, 96, 128, 256, 512, 1000];

/** 探测用的字符：正则里出现的字面字符（最可能让它回溯）+ 几个常见字符 */
function probeUnits(pattern: string): string[] {
  const literal = [...new Set((pattern.replace(/\\./g, ' ').match(/[\p{L}\p{N}]/gu) || []))].slice(0, 6);
  const units = [...literal, 'a', '1', ' '];
  if (literal.length >= 2) units.push(literal[0] + literal[1]);
  return [...new Set(units)];
}

export function compileSafeRegex(raw: unknown, now: () => number = defaultNow): { re: RegExp } | { error: RegexError } {
  const pattern = String(raw ?? '').trim();
  if (!pattern) return { error: 'empty' };
  if (pattern.length > REGEX_MAX_LEN) return { error: 'too_long' };
  if (/\\[1-9]|\\k</.test(pattern)) return { error: 'backref' };
  let re: RegExp;
  try {
    re = new RegExp(pattern, 'i');
  } catch {
    return { error: 'syntax' };
  }
  const s = structure(pattern);
  if (countQuantifiers(s) > REGEX_MAX_QUANTIFIERS) return { error: 'too_many' };
  if (hasNestedQuantifier(s)) return { error: 'nested' };
  for (const unit of probeUnits(pattern)) {
    for (const size of PROBE_SIZES) {
      const probe = unit.repeat(Math.max(1, Math.ceil(size / unit.length))) + '\u0001';
      const t0 = now();
      re.test(probe);
      if (now() - t0 > PROBE_BUDGET_MS) return { error: 'slow' };
    }
  }
  return { re };
}

function defaultNow(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
}

/** 安全地匹配：原文截断后再测 */
export function safeTest(re: RegExp, text: string): boolean {
  re.lastIndex = 0;
  return re.test(String(text || '').slice(0, REGEX_INPUT_LIMIT));
}
