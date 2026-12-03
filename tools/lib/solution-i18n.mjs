/**
 * 方案包自带词典（<方案>/i18n/{en,ar,vi,ms}.json）的格式与安全校验 —— 零依赖、纯函数。
 *
 * 同一份规则三处在用，改一处必须三处一起改（parity 单测按字节比对）：
 *   - 宿主运行时：packages/i18n/src/solutionDict.mjs（主进程 / 渲染进程装载方案词典前逐条过滤）
 *   - App 工具链：scripts/lib-solution-i18n.mjs 直接 import 本文件
 *   - 方案仓库：totalclaw-solutions/tools/lib/solution-i18n.mjs（逐字副本，validate.mjs 用）
 *
 * 词典是扁平对象：「中文原文 key → 译文」，key 与方案代码传给宿主 t() / i18nT() 的完全一致。
 * 宿主合并规则（见 core.ts setSolutionDictionaries）：方案只能新增 key；App 任一语言词典里已有的 key
 * 一律以 App 为准，方案改不了宿主界面文字。这里只管「一条词条本身能不能用」。
 */

/** 方案包内词典目录 */
export const SOLUTION_I18N_DIR = 'i18n';

/** 文件名（不含 .json）→ 宿主语言代码。只认这四个；zh 无词典（中文即 key） */
export const SOLUTION_I18N_FILES = Object.freeze({ en: 'en-US', ar: 'ar', vi: 'vi', ms: 'ms' });

export const SOLUTION_I18N_LIMITS = Object.freeze({
  /** 单个语言文件上限（与方案仓库单文件上限一致） */
  maxFileBytes: 2 * 1024 * 1024,
  maxEntries: 20000,
  maxKeyLength: 2000,
  maxValueLength: 10000,
});

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const HAN_RE = /[\p{Script=Han}⺀-⻿　-〿︰-﹏＀-￯]/u;
const LITERAL_RE = /\{'[^']*'\}/g;
const PLACEHOLDER_RE = /\{([A-Za-z_][A-Za-z0-9_.]*)\}/g;
/**
 * 能执行脚本 / 加载外部资源的标记。宿主渲染译文的方式与 App 词典完全相同（同一个 t()，模板文本插值转义），
 * 这条只是兜底：万一某处 v-html 用了方案的 key，译文里也带不进可执行内容。
 */
const DANGEROUS_MARKUP_RE = /<\s*\/?\s*(?:script|iframe|frame|frameset|object|embed|applet|img|svg|math|style|link|meta|base|form|input|button|textarea|select|video|audio|source|track|template|portal)\b|\bon[a-z]{3,}\s*=|\b(?:javascript|vbscript)\s*:|data\s*:\s*text\/html|\bsrcdoc\s*=/i;

/** 文件名（如 en.json）→ 语言代码；不是四个已知语言之一返回 null */
export function solutionI18nLocaleOf(fileName) {
  const m = /^([a-z]{2})\.json$/.exec(String(fileName));
  return m && Object.prototype.hasOwnProperty.call(SOLUTION_I18N_FILES, m[1]) ? SOLUTION_I18N_FILES[m[1]] : null;
}

function short(s) {
  const v = String(s);
  return v.length > 40 ? `${v.slice(0, 40)}…` : v;
}

/** 去掉 {'x'} 字面量后的命名占位符集合 */
export function placeholdersOf(text) {
  return new Set([...String(text).replace(LITERAL_RE, '').matchAll(PLACEHOLDER_RE)].map((m) => m[1]));
}

/**
 * vue-i18n 消息语法安全：花括号只能是 {标识符} 占位符或 {'x'} 字面量；
 * `@`（链接消息）与 `|`（复数分隔）必须写成 {'@'} / {'|'}（与 App 词典落盘约定一致）。
 * 不满足的串在渲染进程编译时会报错或被当成链接 / 复数，所以整条拒收。
 */
function syntaxProblem(text) {
  const rest = String(text).replace(LITERAL_RE, '').replace(PLACEHOLDER_RE, '');
  if (/[{}]/.test(rest)) return '花括号只能用于 {占位符} 或 {\'x\'} 字面量';
  if (/[@|]/.test(rest)) return "「@」「|」须写成 {'@'} / {'|'}";
  return null;
}

/**
 * 单条词条的问题（null = 可用）。宿主运行时据此丢弃坏词条（该 key 回落中文原文），工具链据此报错。
 */
export function solutionDictEntryProblem(key, value) {
  const L = SOLUTION_I18N_LIMITS;
  if (typeof key !== 'string' || !key) return 'key 必须是非空字符串';
  if (FORBIDDEN_KEYS.has(key)) return `key 不能是 ${key}`;
  if (key.length > L.maxKeyLength) return `key 超过 ${L.maxKeyLength} 字`;
  if (!HAN_RE.test(key)) return 'key 必须是中文原文（与代码里 t() 的参数一致）';
  if (typeof value !== 'string') return '译文必须是字符串';
  if (!value.trim()) return '译文为空';
  if (value.length > L.maxValueLength) return `译文超过 ${L.maxValueLength} 字`;
  if (DANGEROUS_MARKUP_RE.test(key) || DANGEROUS_MARKUP_RE.test(value)) return '含可执行标记（script / 事件属性 / javascript: 等）';
  const syn = syntaxProblem(value);
  if (syn) return `译文${syn}`;
  const kp = placeholdersOf(key);
  const vp = placeholdersOf(value);
  if (kp.size !== vp.size || [...kp].some((p) => !vp.has(p))) return `占位符不一致（key ${[...kp].map((p) => `{${p}}`).join('') || '无'}，译文 ${[...vp].map((p) => `{${p}}`).join('') || '无'}）`;
  return null;
}

/**
 * 已解析的词典对象 → 可用词条 + 问题清单。结构不对（不是普通对象 / 词条过多）整份拒收，单条坏的只丢那一条。
 */
export function sanitizeSolutionDict(raw) {
  const problems = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Object.getPrototypeOf(raw) !== Object.prototype) {
    return { dict: {}, problems: ['词典必须是 JSON 对象（中文 key → 译文）'] };
  }
  const keys = Object.keys(raw);
  if (keys.length > SOLUTION_I18N_LIMITS.maxEntries) {
    return { dict: {}, problems: [`词条 ${keys.length} 条，超过上限 ${SOLUTION_I18N_LIMITS.maxEntries}`] };
  }
  const dict = Object.create(null);
  for (const key of keys) {
    const value = raw[key];
    const p = solutionDictEntryProblem(key, value);
    if (p) problems.push(`「${short(key)}」${p}`);
    else dict[key] = value;
  }
  return { dict: Object.assign({}, dict), problems };
}

/**
 * 词典文件原文（字节数 + 文本）→ 可用词条 + 问题清单。超过体积上限 / 不是 JSON 整份拒收。
 * byteLength 由调用方给（读文件前先 stat，超限就别读进内存）。
 */
export function parseSolutionDictText(text, byteLength) {
  const size = Number.isFinite(byteLength) ? byteLength : new TextEncoder().encode(String(text)).length;
  if (size > SOLUTION_I18N_LIMITS.maxFileBytes) {
    return { dict: {}, problems: [`文件 ${(size / 1024 / 1024).toFixed(1)}MB，超过上限 ${SOLUTION_I18N_LIMITS.maxFileBytes / 1024 / 1024}MB`] };
  }
  let raw;
  try {
    raw = JSON.parse(String(text).replace(/^﻿/, ''));
  } catch (e) {
    return { dict: {}, problems: [`不是合法 JSON：${(e && e.message) || e}`] };
  }
  return sanitizeSolutionDict(raw);
}

/** 译文里残留中文（Han 字符 / 中文标点）—— 工具链当缺陷报；宿主运行时不拦（显示出来也只是没翻译完） */
export function solutionDictValueHasHan(value) {
  return typeof value === 'string' && HAN_RE.test(value);
}
