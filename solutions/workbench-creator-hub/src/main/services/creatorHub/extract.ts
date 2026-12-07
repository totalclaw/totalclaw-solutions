/**
 * 多平台内容运营工作台 · 页面文字 → 结构化数据（纯函数，可单测）。
 *
 * 做法：渲染层从用户本人已登录的浏览器标签里读回「页面上正常可见的文字 + 链接」，这里拼提示词交给模型整理，
 * 模型的每一个输出都回页面原文核对 —— 标题 / 评论原文找不到就丢弃；数字找不到就不采用、标「未核实」；
 * 链接只认页面链接清单里真实存在的。模型只做「从一大段文字里把表格认出来」，不让它算数、不让它补全。
 *
 * 不做的事：不算签名、不读 Cookie / localStorage。（少数平台页面自己在调的同源数据由 readers.ts 解析，见那里的说明。）
 */
import { createHash } from 'node:crypto';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import { READ_HINTS } from '../../../shared/creatorHub/readHints';
import {
  METRIC_KEYS, PROFILE_METRIC_KEYS, type AccountProfile, type AccountStatus, type CreatorWork, type MetricKey, type MonitorItem,
  type PageCapture, type ProfileMetricKey,
} from '../../../shared/creatorHub/types';

/** 给模型看的页面文字上限（字符）：创作者后台一屏作品列表远小于这个数 */
export const PROMPT_TEXT_LIMIT = 14_000;
export const PROMPT_LINK_LIMIT = 120;

export function stableId(...parts: string[]): string {
  return createHash('sha1').update(parts.join('\u0001')).digest('hex').slice(0, 12);
}

/** 阿拉伯 / 波斯数字（阿语界面的平台页面）→ 0-9，阿语小数点 / 千分位 → . / , */
function asciiDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',');
}

/** 全角转半角、统一空白（阿拉伯 / 波斯数字转成 0-9） */
export function normalizeText(s: string): string {
  return asciiDigits(String(s || '').normalize('NFKC')).replace(/[​-‏⁠﻿]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * 核对数字用的页面文字：同一行里的空白收成一个空格，换行 / 制表符（不同的格子、不同的行）收成「 ⏎ 」。
 * 只有图标没有文字标签的列表（小红书 / 快手 / 视频号）和表格（TikTok / YouTube / Business Suite）里，数字一格一行，
 * 以前全收成空格后「37 856 120」看着像「1 234」这种空格分组的大数，每个数都被当成别的数的一部分，核对全部不通过。
 */
export const CELL_BREAK = ' \u23ce ';
export function normalizeLines(s: string): string {
  return asciiDigits(String(s || '').normalize('NFKC'))
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, '')
    .replace(/[^\S\n\r\t\v\f\u2028\u2029]*[\n\r\t\v\f\u2028\u2029]\s*/g, CELL_BREAK)
    .replace(/[^\S\n]+/g, ' ')
    .trim();
}

/** 存储用：只收拢空白、去零宽字符，保留原文的全角标点（展示给用户的是页面原文） */
export function tidyText(s: string): string {
  return String(s || '').replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim();
}

/** 用于「原文里有没有这句」的宽松比对：去掉空白与常见标点，小写 */
export function compactText(s: string): string {
  return normalizeText(s)
    .toLowerCase()
    .replace(/[\s·•|,，.。:：;；!！?？"'“”‘’()（）[\]【】<>《》\-—_/\\#@~`^*+=…]/g, '');
}

/**
 * 一段文字在页面原文里出现过。400 字以内整段比；更长的（页面可能把中间折叠成「展开」）比头、中、尾三段，
 * 且三段在原文里的先后顺序要对 —— 两条评论拼起来、或中间被改写过的都过不了。
 */
export function appearsIn(pageCompact: string, snippet: string): boolean {
  const c = compactText(snippet);
  if (c.length < 2) return false;
  if (c.length <= 400) return pageCompact.includes(c);
  const head = pageCompact.indexOf(c.slice(0, 80));
  if (head < 0) return false;
  const mid = c.slice(Math.floor(c.length / 2) - 40, Math.floor(c.length / 2) + 40);
  const midAt = pageCompact.indexOf(mid, head);
  if (midAt < 0) return false;
  const tailAt = pageCompact.indexOf(c.slice(-80), midAt);
  return tailAt >= 0 && tailAt - head <= c.length + 200;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 数量单位（页面原文写法）→ 倍数。同一倍数的写法互认（「1.2万」与「1.2w」「1.2萬」是同一个写法），
 * 不同倍数不互认（模型把「1.2万」写成「12k」算改写，不收）。
 * 覆盖中文（万 / w / 亿 / 千，繁体萬 / 億）、英文（K / M / B）、阿语、马来语、越南语界面的平台页面。
 */
// i18n-ignore：页面原文里的数量单位，按原样匹配
const COUNT_UNITS: ReadonlyArray<readonly [string, number]> = [
  ['万', 1e4], ['萬', 1e4], ['w', 1e4], ['亿', 1e8], ['億', 1e8], ['千', 1e3],
  ['k', 1e3], ['m', 1e6], ['b', 1e9],
  ['ألف', 1e3], ['آلاف', 1e3], ['مليون', 1e6], ['ملايين', 1e6], ['مليار', 1e9],
  ['ribu', 1e3], ['rb', 1e3], ['juta', 1e6], ['jt', 1e6],
  ['nghìn', 1e3], ['ngàn', 1e3], ['n', 1e3], ['triệu', 1e6], ['tr', 1e6], ['tỷ', 1e9],
];
const UNIT_MUL = new Map(COUNT_UNITS.map(([u, m]) => [u.toLowerCase(), m] as const));
/** 单位的正则写法：汉字单位直接接后文（「1.2万次」）；字母单位后面不能再接字母（「12min」不是 12 百万，「12 trạng」不是 12 triệu） */
function unitPattern(units: readonly string[]): string {
  return [...units]
    .sort((a, b) => b.length - a.length)
    .map((u) => (/^[一-鿿]+$/.test(u) ? escapeRe(u) : `${escapeRe(u)}(?!\\p{L})`))
    .join('|');
}
const ALL_UNITS = unitPattern(COUNT_UNITS.map(([u]) => u));

/** 格子 / 行边界（normalizeLines 的「 ⏎ 」）连同两边的空白 */
const CELL_SEP = '\\s*\\u23ce\\s*';
// i18n-ignore：页面原文里跟在数量单位后面的量词（「12 ⏎ 万次播放」）
const COUNT_SUFFIX = '[次人个条赞播观阅粉浏]';
/**
 * 单位单独排在下一格（「12 ⏎ 万」「3.4 ⏎ w」「12 ⏎ K views」）：数和单位被页面拆成两格，仍是同一个数。
 * 汉字单位要整格就是它（后面是格子边界 / 非文字 / 量词），「37 ⏎ 万圣节露营」里的「万」是下一行标题的字，不算单位。
 */
function unitCellPattern(units: readonly string[]): string {
  return [...units]
    .sort((a, b) => b.length - a.length)
    .map((u) => (/^[一-鿿]+$/.test(u) ? `${escapeRe(u)}(?=${CELL_SEP}|$|[^\\p{L}]|${COUNT_SUFFIX})` : `${escapeRe(u)}(?!\\p{L})`))
    .join('|');
}
const ALL_UNITS_CELL = unitCellPattern(COUNT_UNITS.map(([u]) => u));

// 数字整段取（前后不许再接数字 / 小数点，防止「12views」被回溯成「1」）
const NUM_TOKEN = new RegExp(`(?<![\\d.])(\\d+(?:\\.\\d+)?)(?![\\d.])\\s*(${ALL_UNITS})?(?![a-z])`, 'iu');
const COMMA_DECIMAL = new RegExp(`(\\d),(\\d{1,2})(?=\\s?(?:${ALL_UNITS}))`, 'giu');
// i18n-ignore：页面原文里的货币 / 版本号写法，按原样匹配
const CURRENCY_MARK = '(?:[¥￥$€£₫₩₹฿]|\\b(?:rp|rm|usd|vnd|idr|myr|cny|rmb)\\b)';
// i18n-ignore：同上
const VERSION_MARK = '(?:\\b(?:ver|version|versi)\\b|版本|phiên bản)';
/**
 * 点号千分位「1.234」「12.345.678」：只在点号作千分位的界面（越南语 / 印尼语等，见 usesDotThousands）里认，
 * 而且百分比（1.234%）、金额（¥1.299 / 1.234 ₫）、版本号（v1.234 / 版本 1.234）一律不当千分位。
 */
const DOT_THOUSANDS = new RegExp(
  `(?<![\\d.,\\p{L}])(?<!${CURRENCY_MARK}\\s?)(?<!${VERSION_MARK}\\.?\\s?)\\d{1,3}(?:\\.\\d{3})+(?![\\d.,])`
  + `(?!\\s?(?:[%‰₫]|đ(?!\\p{L})|(?:vnd|idr|rp)(?!\\p{L})|${ALL_UNITS}))`,
  'giu',
);

/** 国内平台的页面从不用点号作千分位 */
const DOT_NEVER_PLATFORMS: ReadonlySet<string> = new Set(['douyin', 'xiaohongshu', 'kuaishou', 'wxchannels', 'bilibili']);
const DOT_NEVER_HOSTS = /(?:^|\.)(?:douyin|xiaohongshu|kuaishou|bilibili)\.com$|^channels\.weixin\.qq\.com$/i;
/**
 * 点号作千分位的界面语言的迹象：越南语特有字母、印尼语 / 德语 / 西语 / 葡语 / 意语 / 土语界面上的计数字样；
 * 或者页面上本身就有「1,2 N」「12,5K」这样的逗号小数、「12.345.678」这样的多段点号数。
 */
// i18n-ignore：页面原文里的语言特征，按原样匹配
const DOT_LOCALE_TEXT = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]|\b(?:ditonton|tayangan|penayangan|aufrufe|abonnenten|visualizaciones|suscriptores|visualizações|inscritos|visualizzazioni|iscritti|görüntüleme|takipçi)/iu;
const COMMA_DECIMAL_SEEN = new RegExp(`(?<![\\d.,])\\d{1,3},\\d{1,2}\\s?(?:${ALL_UNITS})`, 'iu');
const MULTI_DOT_GROUPS = /(?<![\d.,])\d{1,3}(?:\.\d{3}){2,}(?![\d.,])/;

/**
 * 这段文字（一整页、或者一个数字原文本身）是不是点号作千分位的界面：国内平台一律不是；
 * 其它平台看页面语言的迹象（见 DOT_LOCALE_TEXT）。认不出就按点号是小数点处理（宁可核对不上，也不把 4.567 当成 4567）。
 */
export function usesDotThousands(text: string, platform?: string, url?: string): boolean {
  if (platform && DOT_NEVER_PLATFORMS.has(platform)) return false;
  if (url) {
    try { if (DOT_NEVER_HOSTS.test(new URL(url).hostname)) return false; } catch { /* 不是地址就不看 */ }
  }
  const s = String(text || '').normalize('NFKC');
  return DOT_LOCALE_TEXT.test(s) || COMMA_DECIMAL_SEEN.test(s) || MULTI_DOT_GROUPS.test(s);
}

/**
 * 数字写法统一（页面原文与模型给的值两边都过一遍再比，两边要用同一个 dotThousands）：
 *   千分位逗号「1,234,567」→ 1234567；逗号小数带单位「1,2 N」「1,2K」→ 1.2；
 *   点号千分位「1.234」「12.345.678」→ 1234：只在 dotThousands 时（越南语 / 印尼语等界面；不给就看这段文字自己像不像）。
 */
export function canonNumbers(s: string, dotThousands?: boolean): string {
  const str = String(s || '');
  const out = str
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(COMMA_DECIMAL, '$1.$2');
  return (dotThousands ?? usesDotThousands(str)) ? out.replace(DOT_THOUSANDS, (m) => m.replace(/\./g, '')) : out;
}

/** 文字里第一个数字（带单位）：「播放 1.2万次」→ { num: '1.2', unit: '万', mul: 10000 } */
export function numberToken(raw: unknown, dotThousands?: boolean): { num: string; unit: string; mul: number } | null {
  const s = canonNumbers(normalizeText(String(raw ?? '')), dotThousands);
  const m = NUM_TOKEN.exec(s);
  if (!m) return null;
  const unit = m[2] || '';
  return { num: m[1], unit, mul: unit ? UNIT_MUL.get(unit.toLowerCase()) || 1 : 1 };
}

/**
 * 「1.2万」「3.4w」「1,234」「12k」「1.5M」「2亿」「1.2B」「١٫٢ ألف」「1,2 N」→ 数字；认不出返回 null。
 * dotThousands：这个数所在页面是不是点号千分位的界面（核对时与页面用同一个判断）；不给就看这段文字自己。
 */
export function parseCount(raw: unknown, dotThousands?: boolean): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : null;
  const t = numberToken(raw, dotThousands);
  if (!t) return null;
  const n = Number(t.num);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * t.mul);
}

/**
 * 数字原文核对：模型给的「1.2万」必须在页面原文里以独立数字出现 —— 前后不能紧挨别的数字
 * （防止「12」借「1234」蒙混过关）；模型没带单位时，页面上那个数后面也不能跟单位
 * （防止把「12万」当成 12 收下）。千分位逗号 / 点号两边都统一后再比；同倍数的单位写法互认。
 * 单位 / 时间单位被页面拆到下一格（「12 ⏎ 万」「5 ⏎ 天前」）也算紧跟着。
 * dotThousands：页面是不是点号千分位的界面（不给就看这段页面文字自己像不像），模型给的值按同一个判断统一。
 */
export function numberAppearsIn(pageNormalized: string, raw: string, dotThousands?: boolean): boolean {
  const page = asciiDigits(pageNormalized);
  const dot = dotThousands ?? usesDotThousands(page);
  const t = numberToken(raw, dot);
  if (!t) return false;
  const same = COUNT_UNITS.filter(([, m]) => m === t.mul).map(([u]) => u);
  const unit = t.unit
    ? `(?:\\s?(?:${unitPattern(same)})|${CELL_SEP}(?:${unitCellPattern(same)}))`
    : `(?!\\s?(?:${ALL_UNITS}))(?!${CELL_SEP}(?:${ALL_UNITS_CELL}))`;
  // 前后不能紧挨数字、小数点、逗号、日期 / 时间分隔符（- / :）或「空格 + 数字」（「1 234」「1,2」「2026-11-30」「12:30」里的数都不算）；
  // 后面不能是时间单位（「5天前」里的 5 不是 5 个赞），时间单位在下一格也一样
  const re = new RegExp(
    `(?<![\\d.,\\-/:])(?<!\\d\\s)${escapeRe(t.num)}(?![\\d.,\\-/:])(?!\\s\\d)${unit}(?!\\s?${TIME_UNIT})(?!${CELL_SEP}${TIME_UNIT_CELL})`,
    'iu',
  );
  return re.test(canonNumbers(page, dot));
}

/** 一段文字里出现的数字写法（诊断用：模型给的数核对不上时，告诉人页面上附近是怎么写的） */
export function numberSamples(text: string, max = 4, dotThousands?: boolean): string[] {
  const out: string[] = [];
  const re = new RegExp(NUM_TOKEN.source, 'giu');
  let m: RegExpExecArray | null;
  const s = canonNumbers(normalizeText(text), dotThousands);
  while (out.length < max && (m = re.exec(s))) {
    const v = `${m[1]}${m[2] || ''}`;
    if (!out.includes(v)) out.push(v);
    if (m[0].length === 0) re.lastIndex += 1;
  }
  return out;
}

// i18n-ignore：页面原文里的时间单位，按原样匹配
const TIME_UNIT = '(?:秒|分钟|小时|天|周|个月|月|年|日|h\\b|d\\b|mins?\\b|hours?\\b|days?\\b|weeks?\\b|months?\\b|years?\\b)';
/** 时间单位单独排在下一格（「5 ⏎ 天前」）：汉字的要整格是它或接「前 / 后 / 内」（「37 ⏎ 天气真好」里的「天」不算） */
// i18n-ignore：同上
const TIME_UNIT_CELL = '(?:(?:秒|分钟|小时|天|周|个月|月|年|日)(?:[前后内]|(?!\\p{L}))|h\\b|d\\b|mins?\\b|hours?\\b|days?\\b|weeks?\\b|months?\\b|years?\\b)';

/**
 * 某条作品自己的那一段原文：从标题出现处往前 120 字、往后 400 字（列表里一行的数字都在标题附近）。
 * 用它核对这条作品的数字，别的行的数字借不过来；标题在原文里定位不到时返回 ''（数字一律不采用）。
 */
export function rowWindow(pageNormalized: string, title: string): string {
  const t = normalizeText(title);
  const probe = t.slice(0, Math.min(t.length, 16));
  if (probe.length < 2) return '';
  const at = pageNormalized.indexOf(probe);
  if (at < 0) return '';
  return pageNormalized.slice(Math.max(0, at - 120), at + t.length + 400);
}

/** 一条标题在页面文字里的位置：[at, end) */
export interface TitleSpan { at: number; end: number }

export interface RowWindowOpts {
  /** 平台布局说明写明「每一行标题在前、数字跟在后面」：这一行的原文从标题开始，不往前看（前面是上一行的数字） */
  numbersAfterTitle?: boolean;
}

/**
 * 标题在页面文字里出现的每一处各自的那一段原文（同一条作品在概览卡片和列表里各出现一次时，两处都算它的）。
 * 行边界 = 模型给的各条标题在页面里的位置（stops，见 titleStops）：
 *   往后到下一条标题为止（不借下一行的数字），最多 400 字；
 *   往前最多 120 字，且不越过上一条标题（不借上一行的数字）；布局写明数字在标题后面的平台从标题开始。
 */
export function rowWindows(pageNormalized: string, title: string, max = 5, stops: ReadonlyArray<number | TitleSpan> = [], opts: RowWindowOpts = {}): string[] {
  return rowSlices(pageNormalized, title, max, stops, opts).map((r) => r.text);
}

/** 一条作品自己的那一段原文，以及标题在这一段里从哪开始（titleAt 之前是往前多看的部分，可能是上一行的尾巴） */
export interface RowSlice { text: string; titleAt: number }

export function rowSlices(pageNormalized: string, title: string, max = 5, stops: ReadonlyArray<number | TitleSpan> = [], opts: RowWindowOpts = {}): RowSlice[] {
  const t = normalizeText(title);
  const spans = stops.map((s) => (typeof s === 'number' ? { at: s, end: s } : s));
  const out: RowSlice[] = [];
  for (const { at, end: titleEnd } of titleSpans(pageNormalized, t, max)) {
    let next = Infinity;
    let prevEnd = 0;
    for (const s of spans) {
      if (s.at > at && s.at < next) next = s.at;
      if (s.end <= at && s.end > prevEnd) prevEnd = s.end;
    }
    const start = opts.numbersAfterTitle ? at : Math.max(0, at - 120, prevEnd);
    const end = Math.min(Math.max(titleEnd, at + t.length) + 400, next);
    out.push({ text: pageNormalized.slice(start, end), titleAt: at - start });
  }
  return out;
}

/** 先按整个标题找（同一系列「…第1集」「…第2集」开头一样，只看开头会定位错行），找不到再按开头 16 字找 */
function titleProbe(page: string, t: string): string {
  return t.length >= 2 && page.includes(t) ? t : t.slice(0, Math.min(t.length, 16));
}

/** 宽松定位时不看的字符：空白、常见标点（与 compactText 同一批）和格子分隔 */
const LOOSE_DROP = /[\s·•|,，.。:：;；!！?？"'“”‘’()（）[\]【】<>《》\-—_/\\#@~`^*+=…⏎]/;
/** 一段文字去掉 LOOSE_DROP 后的样子，以及留下的每个字符在原文里的位置 */
function looseIndex(s: string): { text: string; pos: number[] } {
  const out: string[] = [];
  const pos: number[] = [];
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (LOOSE_DROP.test(ch)) continue;
    const low = ch.toLowerCase();
    out.push(low.length === 1 ? low : ch);
    pos.push(i);
  }
  return { text: out.join(''), pos };
}
let looseMemo: { page: string; idx: { text: string; pos: number[] } } | null = null;
function looseOf(page: string): { text: string; pos: number[] } {
  if (looseMemo?.page !== page) looseMemo = { page, idx: looseIndex(page) };
  return looseMemo.idx;
}
/** 同一个标题在一页里最多认多少处（一屏作品列表最多 50 条；「无作品描述」这种同名标题每一行都要有边界） */
const SAME_TITLE_MAX = 60;
/** 宽松定位至少要这么多个有效字符（太短的容易撞上别处的文字） */
const LOOSE_MIN = 4;

/**
 * 标题在页面文字里的每一处 [at, end)。先原样找（整条 → 开头 16 字）；原样一处都找不到时宽松找：不看空白、标点和换行 ——
 * 标题收不收是按宽松比对判的（appearsIn），定位也得认同一批写法，否则「标题中间有换行」「模型少抄一个空格 / 顿号」的作品
 * 标题收下了、那一行却定位不到，五个数字全部判成未核实。
 */
function titleSpans(page: string, t: string, max = 5): TitleSpan[] {
  const out: TitleSpan[] = [];
  const probe = titleProbe(page, t);
  if (probe.length >= 2) {
    let at = page.indexOf(probe);
    while (at >= 0 && out.length < max) {
      out.push({ at, end: at + probe.length });
      at = page.indexOf(probe, at + probe.length);
    }
  }
  if (out.length) return out;
  const full = looseIndex(t).text;
  if (full.length < LOOSE_MIN) return out;
  const idx = looseOf(page);
  const key = idx.text.includes(full) ? full : full.slice(0, 16);
  let k = idx.text.indexOf(key);
  while (k >= 0 && out.length < max) {
    out.push({ at: idx.pos[k], end: idx.pos[k + key.length - 1] + 1 });
    k = idx.text.indexOf(key, k + key.length);
  }
  return out;
}

/** 模型给的各条标题在页面里出现的位置（每条最多 5 处，按位置排好序），用来给每一行的数字划边界 */
export function titleStops(pageNormalized: string, titles: readonly string[]): TitleSpan[] {
  const at = new Map<number, number>();
  for (const raw of titles) {
    for (const s of titleSpans(pageNormalized, normalizeText(raw), SAME_TITLE_MAX)) at.set(s.at, Math.max(at.get(s.at) || 0, s.end));
  }
  return [...at].map(([a, end]) => ({ at: a, end })).sort((a, b) => a.at - b.at);
}

// ── 一行里「名称一格、数值紧跟在下一格」的数据项 ─────────────────────────
// i18n-ignore：页面原文里的数据项名称，按原样匹配
const METRIC_LABEL_TEXT = 'plays=播放,播放量,播放数,观看,观看量,浏览,浏览量,阅读,阅读量,views,plays;likes=点赞,点赞量,点赞数,赞,likes;comments=评论,评论量,评论数,comments;shares=分享,分享量,分享数,转发,转发量,shares;collects=收藏,收藏量,收藏数,saves,favorites';
const LABEL_TO_METRIC = new Map<string, MetricKey>(
  METRIC_LABEL_TEXT.split(';').flatMap((part) => {
    const [key, names] = part.split('=');
    return names.split(',').map((n) => [n, key as MetricKey] as const);
  }),
);
/** 整格就是一个数（可带单位 / 加号）：511、1.2万、3,456、10w+ */
const NUM_CELL = new RegExp(`^\\d+(?:[.,]\\d+)*\\s?(?:${ALL_UNITS})?\\+?$`, 'iu');
// i18n-ignore：页面原文里「这一项没有数」的占位写法
const BLANK_CELL = /^(?:-{1,3}|—{1,2}|–|\/|暂无|无|n\/a)$/i;

/** 模型给的值里一个数字都没有（「-」「--」「暂无」…）：页面在这一项没给数，不是数字、也谈不上核对 */
export function isBlankMetric(raw: unknown): boolean {
  return !/\d/.test(asciiDigits(String(raw ?? '').normalize('NFKC')));
}

export type LabeledMetrics = Partial<Record<MetricKey, { value?: string; blank?: boolean }>>;

/**
 * 这一行原文自己写着的数据项（抖音作品管理：「播放 ⏎ 511 ⏎ 点赞 ⏎ 9 …」，没有数的写「播放 ⏎ -」）。
 * 只看标题之后的格子；名称后面那一格不是数也不是占位的不算（「分享」按钮后面是「删除作品」）；
 * 同一项第二次出现 = 已经到下一行了，停。value 是页面原文的写法，blank = 页面写的是占位（平台没给数）。
 */
export function labeledMetrics(row: RowSlice): LabeledMetrics {
  const cells = row.text.slice(Math.max(0, row.titleAt)).split('⏎').map((c) => c.trim());
  const out: LabeledMetrics = {};
  for (let i = 0; i + 1 < cells.length; i += 1) {
    const key = LABEL_TO_METRIC.get(cells[i].toLowerCase());
    if (!key) continue;
    const next = cells[i + 1];
    const isNum = NUM_CELL.test(next);
    if (!isNum && !BLANK_CELL.test(next)) continue;
    if (out[key]) break;
    out[key] = isNum ? { value: next } : { blank: true };
  }
  return out;
}

/** 几处原文各自读到的数据项：只留各处说法一致的（同名标题的几行分不清是哪一行时，不一致的那一项不用） */
function agreedLabels(rows: readonly RowSlice[]): LabeledMetrics {
  const all = rows.map(labeledMetrics);
  const out: LabeledMetrics = {};
  for (const key of METRIC_KEYS) {
    const seen = all.map((m) => m[key]).filter((x): x is { value?: string; blank?: boolean } => !!x);
    if (!seen.length) continue;
    const first = seen[0];
    if (seen.every((x) => x.value === first.value && !!x.blank === !!first.blank)) out[key] = first;
  }
  return out;
}

/**
 * 同一次多屏读取里同一条作品又读到一次：后一屏没核对上（或没给）的数字不覆盖前一屏已经核对上的，
 * 发布时间 / 状态 / 链接同理。后一屏核对上的照常以后一屏为准。
 */
export function mergeScreenWork(prev: CreatorWork, next: CreatorWork): CreatorWork {
  const metrics: CreatorWork['metrics'] = { ...next.metrics };
  const raw: CreatorWork['raw'] = { ...next.raw };
  const had = (k: MetricKey) => typeof prev.metrics[k] === 'number' && !prev.unverified.includes(k);
  for (const k of METRIC_KEYS) {
    if (typeof metrics[k] === 'number' || !had(k)) continue;
    metrics[k] = prev.metrics[k];
    if (prev.raw?.[k]) raw[k] = prev.raw[k];
  }
  return {
    ...next,
    ...(!next.publishedAt && prev.publishedAt ? { publishedAt: prev.publishedAt } : {}),
    ...(!next.status && prev.status ? { status: prev.status } : {}),
    ...(!next.url && prev.url ? { url: prev.url } : {}),
    metrics,
    raw,
    unverified: next.unverified.filter((k) => typeof metrics[k] !== 'number'),
  };
}

/** 这个平台的作品列表是不是「每行标题在前、数字在后」（platforms 的 read.numbersAfterTitle） */
function numbersAfterTitle(platform: string, kind: 'works'): boolean {
  return READ_HINTS[platform]?.numbersAfterTitle?.[kind] === true;
}

/**
 * 页面文字里没有、但某条链接的文字（含 aria-label / title / 图片 alt）里有这段：返回那条链接的文字。
 * Instagram 宫格的帖子说明只在图片 alt 里、播放数在格子上，这种就用整条链接文字当这一条的原文。
 */
export function linkLabelWith(links: PageCapture['links'] | undefined, snippet: string): string {
  const c = compactText(snippet);
  if (c.length < 2) return '';
  for (const [label] of links || []) {
    if (compactText(label).includes(c)) return String(label);
  }
  return '';
}

/**
 * 页面原文做核对用的几种形态。dot = 这一页是不是点号千分位的界面（按平台与页面语言判断，见 usesDotThousands），
 * 核对模型给的数字时两边都按它统一。platform 不给就只看地址与页面文字；dotThousands 给了就用它（页面片段按整页的判断）。
 */
export function pageForms(page: PageCapture, platform?: string, dotThousands?: boolean): { normalized: string; lines: string; compact: string; links: Map<string, string>; dot: boolean } {
  const dot = dotThousands ?? usesDotThousands(`${page.title || ''}\n${page.text || ''}`, platform, page.url);
  const normalized = canonNumbers(normalizeText(page.text), dot);
  // 核对数字专用：保留行 / 格子边界（见 normalizeLines）
  const lines = canonNumbers(normalizeLines(page.text), dot);
  const links = new Map<string, string>();
  for (const [text, href] of page.links || []) {
    const key = stripHash(href);
    if (key && !links.has(key)) links.set(key, text);
  }
  return { normalized, lines, compact: compactText(page.text), links, dot };
}

function stripHash(href: string): string {
  try {
    const u = new URL(String(href || ''));
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    u.hash = '';
    return u.toString();
  } catch {
    return '';
  }
}

/** 模型回复里挖出第一个 JSON 对象（可能裹 ```json、前后有解释） */
export function parseJsonLoose(text: string): any {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('NO_JSON');
  return JSON.parse(s.slice(a, b + 1));
}

/**
 * 平台在拦人（验证码墙 / 限频 / 风控提示）的迹象。命中就停：不重试、不换法子绕，
 * 交给用户本人在页面上处理，隔一段时间再来。
 * 正文里偶然出现这些词（比如搜索结果的视频标题）不算 —— 只在页面很短（拦截页）或地址本身是验证页时才判定。
 */
// i18n-ignore：平台页面上的原文，按原样匹配，不能翻译
const RISK_TEXT = /(安全验证|拖动滑块|滑块验证|完成验证后|人机验证|访问过于频繁|操作过于频繁|请求过于频繁|访问频繁|环境异常|账号存在风险|captcha|unusual traffic|verify (?:that )?you(?:'| a)re (?:a )?human|are you a robot|too many requests|rate limit exceeded|suspicious activity|security check)/i;
const RISK_URL = /(captcha|\/challenge|checkpoint|sec_?verify|verifycenter|\/sorry\/|antispam)/i;

// i18n-ignore：验证弹层的固定话术（不像会出现在作品标题里），长页面上出现也算 —— 验证码常以弹层盖在正常页面上
const RISK_STRONG = /(请完成安全验证|拖动下方滑块|向右拖动滑块|完成拼图|unusual traffic from your|verify you are human|confirm you(?:'| a)re not a robot|we need to confirm that you)/i;

export function detectRisk(page: Pick<PageCapture, 'url' | 'text'>): string {
  const url = String(page.url || '');
  if (RISK_URL.test(url)) return 'url';
  const text = normalizeText(page.text);
  const strong = RISK_STRONG.exec(text);
  if (strong) return strong[1];
  if (text.length < 3000) {
    const m = RISK_TEXT.exec(text);
    if (m) return m[1];
  }
  return '';
}

// i18n-ignore：平台页面上的原文（登录页 / 后台页的固定字样），按原样匹配
const LOGIN_URL = /(passport\.|\/passport\/|\/login|signin|sign_in|sign-in|accounts\.google\.com|\/i\/flow\/login|\/sso\b|\/oauth)/i;
// i18n-ignore：同上
const LOGIN_STRONG = /(扫码登录|密码登录|验证码登录|手机号登录|短信登录|登录\/注册|立即登录|请先登录|log in to|sign in to|create new account|forgot password|نسيت كلمة|تسجيل الدخول إلى|lupa kata laluan|log masuk ke|quên mật khẩu|đăng nhập vào)/i;
// i18n-ignore：同上
const LOGGED_IN_HINT = /(退出登录|发布作品|作品管理|内容管理|数据中心|创作者服务|数据概览|我的作品|评论管理|上传视频|发布视频|发布笔记|创作中心|稿件管理|内容创作|log out|sign out|dashboard|channel content|analytics|your posts|insights|upload|تسجيل الخروج|لوحة التحكم|log keluar|papan pemuka|đăng xuất|trang tổng quan)/i;

/**
 * 登录态判定（只看页面，不读 Cookie）：
 *   地址是登录页 → 未登录；页面有后台字样且没有强登录提示 → 已登录；只有登录字样 → 未登录；其余 → 判断不了，
 *   界面请用户看一眼页面后自己确认。
 */
export function detectLogin(
  page: Pick<PageCapture, 'url' | 'text'>,
  hints?: { loggedIn?: readonly string[]; loggedOut?: readonly string[] },
): { status: AccountStatus; reason: string; hit?: string } {
  const url = String(page.url || '');
  const text = normalizeText(page.text);
  if (!url || url === 'about:blank') return { status: 'unknown', reason: 'blank' };
  if (LOGIN_URL.test(url)) return { status: 'logged_out', reason: 'login_url' };
  if (compactText(text).length < 6) return { status: 'unknown', reason: 'empty' };
  // 平台专属字样（platforms 的 read.loggedIn / loggedOut）：通用字样认不出的界面（X 首页、Instagram 首页…）靠它
  const lower = text.toLowerCase();
  const own = (list?: readonly string[]) => (list || []).find((w) => w && lower.includes(normalizeText(w).toLowerCase()));
  const strongM = LOGIN_STRONG.exec(text);
  const inM = LOGGED_IN_HINT.exec(text);
  const strong = strongM?.[1] || own(hints?.loggedOut);
  const inHint = inM?.[1] || own(hints?.loggedIn);
  if (inHint && !strong) return { status: 'logged_in', reason: 'console', hit: inHint };
  if (strong && !inHint) return { status: 'logged_out', reason: 'login_prompt', hit: strong };
  // 两种字样都有：平台专属的「已登录」字样比通用登录字样可靠（后台页脚里常有「登录」链接），反过来同理
  if (strong && inHint) {
    const ownIn = own(hints?.loggedIn);
    const ownOut = own(hints?.loggedOut);
    if (ownIn && !ownOut) return { status: 'logged_in', reason: 'console', hit: ownIn };
    if (ownOut && !ownIn) return { status: 'logged_out', reason: 'login_prompt', hit: ownOut };
  }
  return { status: 'unknown', reason: strong ? 'mixed' : 'no_hint', ...(strong ? { hit: strong } : {}) };
}

/**
 * 给模型看的那一段：页面文字不超过上限就整段给；超了就从列表开始的字样处往前留 200 字截（跳过前面的导航 / 公告），
 * 找不到字样就从头截。返回截取起点与有没有被截掉（诊断里告诉人「模型只看到了前 N 字」）。
 */
export function focusText(raw: string, starts?: readonly string[], limit = PROMPT_TEXT_LIMIT): { text: string; from: number; total: number; cut: boolean } {
  const text = normalizeText(raw);
  if (text.length <= limit) return { text, from: 0, total: text.length, cut: false };
  let at = -1;
  for (const s of starts || []) {
    const i = s ? text.indexOf(normalizeText(s)) : -1;
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  const from = at > 200 ? at - 200 : 0;
  return { text: text.slice(from, from + limit), from, total: text.length, cut: true };
}

/** 平台专属的读法说明（platforms 的 read.hints）拼进提示词 */
export interface PromptOpts {
  /** 这个平台这类页面的布局说明（每行数字的顺序、图标代表什么…） */
  hint?: string;
  /** 列表开始处的字样：页面太长时从这里截给模型 */
  starts?: readonly string[];
}

function hintLines(opts?: PromptOpts): string[] {
  // i18n-ignore：给模型的提示词（模型可见内容）
  return opts?.hint ? [`这个平台页面的布局说明（据此对应字段，仍然只照抄页面原文）：${opts.hint}`] : [];
}

function pagePromptBlock(page: PageCapture, opts?: PromptOpts): string {
  const text = focusText(page.text, opts?.starts).text;
  const links = (page.links || [])
    .filter(([t, h]) => /^https?:/i.test(h) && String(t || '').trim())
    .slice(0, PROMPT_LINK_LIMIT)
    .map(([t, h], i) => `${i + 1}. ${normalizeText(t).slice(0, 80)} | ${h}`)
    .join('\n');
  // i18n-ignore：给模型的提示词（模型可见内容），界面语言不影响它
  return `页面地址：${page.url}\n页面标题：${normalizeText(page.title)}\n\n页面文字（原样）：\n<<<\n${text}\n>>>\n\n页面链接清单（文字 | 地址）：\n${links || '（无）'}`;
}

// i18n-ignore：以下是给模型的提示词（模型可见内容），界面语言不影响它
export function worksPrompt(platformName: string, page: PageCapture, opts?: PromptOpts): string {
  return [
    `你在帮一位创作者整理「他自己账号」在${platformName}后台页面上能看到的作品数据。`,
    '只依据下面的页面文字，不要编造、不要估算、不要换算单位。页面上没有的字段留空字符串。',
    '输出 JSON：{"items":[{"title":"作品标题或描述开头（页面原文）","publishedAt":"发布时间原文","plays":"播放 / 观看量原文，如 1.2万","likes":"点赞原文","comments":"评论数原文","shares":"分享 / 转发原文","collects":"收藏原文","status":"页面上写着的作品状态原文（如 审核中 / 已发布 / 已下架 / 违规 / 仅自己可见），没有就空","url":"作品链接，只能从链接清单里原样选，没有就空"}]}',
    '数字照抄页面上的写法（1.2万 / 1.2w / 3.4K / 1,234 原样写），页面上没有文字标签、又说不清是哪一项的数字宁可留空。',
    ...hintLines(opts),
    '最多 50 条，按页面顺序。只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page, opts),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function commentsPrompt(platformName: string, page: PageCapture, opts?: PromptOpts): string {
  return [
    `你在帮一位创作者整理「他自己作品」在${platformName}收到的评论。下面是评论管理 / 通知页面上能看到的文字。`,
    '只依据页面文字，评论内容必须逐字照抄原文（不要改写、不要翻译、不要合并），看不出是评论的内容不要收。',
    '输出 JSON：{"items":[{"author":"评论人昵称原文","text":"评论原文","time":"时间原文","workTitle":"评论所在作品的标题原文，看不出就空"}]}',
    ...hintLines(opts),
    '最多 60 条。只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page, opts),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function monitorPrompt(platformName: string, kind: 'keyword' | 'profile', query: string, page: PageCapture): string {
  const what = kind === 'keyword' ? `关键词「${query}」的公开搜索结果页` : `公开主页 ${query}`;
  return [
    `下面是${platformName}${what}上正常可见的文字。请把页面上的内容条目（视频 / 笔记 / 帖子）列出来。`,
    '只依据页面文字，标题照抄原文，不要编造。',
    '输出 JSON：{"items":[{"title":"标题或描述开头（原文）","author":"作者昵称原文","metric":"页面上显示的点赞 / 播放等数字原文，没有就空","url":"条目链接，只能从链接清单里原样选，没有就空"}]}',
    '最多 30 条，按页面顺序。只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function replyPrompt(platformName: string, persona: string, items: Array<{ id: string; author: string; text: string; workTitle?: string }>): string {
  return [
    `你是${platformName}账号的运营，替账号本人起草对评论的回复。回复人设与语气：${persona || '真诚、简短、礼貌'}。`,
    '规则：每条回复不超过 60 字；只回应评论本身；不承诺价格 / 优惠 / 效果；不引导加微信或到站外交易；不使用「求关注」「点赞抽奖」之类诱导互动话术；',
    '遇到投诉要先致歉并请对方私信说明具体情况；遇到辱骂或无关广告，reply 写空字符串（交给人决定是否回复）。回复语言与评论语言一致。',
    '输出 JSON：{"replies":[{"id":"原样带回","reply":"回复内容"}]}。只输出 JSON。',
    '',
    '评论：',
    ...items.map((c) => `- id=${c.id} | 作者：${c.author || '（未知）'} | 作品：${c.workTitle || '（未知）'} | 评论：${c.text}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function captionPrompt(title: string, brief: string, platforms: Array<{ id: string; name: string }>): string {
  return [
    '你在帮创作者把同一条内容的发布文案按平台习惯改写。只依据下面给的标题与说明，不要编造事实、数据、价格或活动。',
    '各平台要求：抖音 / 快手 / 视频号 —— 一句强钩子 + 2~4 个话题标签，80 字内；小红书 / 海外小红书 —— 标题感开头 + 分段种草正文 + 3~5 个话题，300 字内；',
    'B 站 —— 简介式说明，150 字内；TikTok / Instagram —— 简短英文或原语言 + 3~5 个 hashtag；X —— 260 字符内；Facebook —— 2~3 句完整说明；YouTube —— 第一行概括 + 两三句补充。',
    '语言跟随原文；没有给的信息不要补。',
    `输出 JSON：{"captions":{${platforms.map((p) => `"${p.id}":"…"`).join(',')}}}。只输出 JSON。`,
    '',
    `标题：${title}`,
    `说明：${brief || '（无）'}`,
    `平台：${platforms.map((p) => `${p.id}=${p.name}`).join('，')}`,
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function profilePrompt(platformName: string, page: PageCapture, opts?: PromptOpts): string {
  return [
    `下面是一位创作者在${platformName}「他自己账号」的后台首页 / 本人主页上能看到的文字。请找出账号资料。`,
    '只依据页面文字，数字照抄原文（如 1.2万、3,456），不要换算、不要估算；页面上没有的留空字符串。',
    '输出 JSON：{"nickname":"账号昵称原文","followers":"粉丝 / 关注者 / 订阅者数原文","following":"关注数原文","likesTotal":"获赞 / 总点赞原文","worksCount":"作品 / 帖子数原文"}',
    ...hintLines(opts),
    '只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page, opts),
  ].join('\n');
}

/** 资料数字：要在页面上「标签附近」出现过才收（防止把别的数字当粉丝数） */
const PROFILE_LABELS: Record<ProfileMetricKey, RegExp> = {
  // 阿语 / 马来语 / 越南语界面的平台页面也认（Instagram、TikTok、YouTube 跟着浏览器语言显示）
  followers: /粉丝|关注者|订阅者|订阅|followers?|subscribers?|fans|متابِع|متابع|المتابعين|مشترك|pengikut|pelanggan|người theo dõi|người đăng ký/i,
  following: /关注|following|يتابع|mengikuti|đang theo dõi/i,
  likesTotal: /获赞|赞|点赞|likes?|إعجاب|suka|lượt thích|thích/i,
  worksCount: /作品|帖子|笔记|视频|posts?|videos?|notes?|منشور|hantaran|siaran|bài viết/i,
};

export function verifyProfile(platform: CreatorPlatformId, raw: any, page: PageCapture, now: number): AccountProfile {
  const forms = pageForms(page, platform);
  const metrics: AccountProfile['metrics'] = {};
  const rawOut: AccountProfile['raw'] = {};
  const unverified: ProfileMetricKey[] = [];
  for (const key of PROFILE_METRIC_KEYS) {
    const v = tidyText(String(raw?.[key] ?? '')).slice(0, 30);
    // 空的、或照抄了占位（「-」「暂无」）：页面没给这个数，不算未核实
    if (!v || isBlankMetric(v)) continue;
    // 在每个标签词前后 30 个字符里找这个数字（「粉丝 1.2万」「1.2万 粉丝」「Followers 3,456」都认）
    let ok = false;
    if (numberToken(v, forms.dot)) {
      const text = forms.lines;
      const re = new RegExp(PROFILE_LABELS[key].source, 'gi');
      let m: RegExpExecArray | null;
      while (!ok && (m = re.exec(text))) {
        const win = text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30);
        if (numberAppearsIn(win, v, forms.dot)) ok = true;
        if (m[0].length === 0) re.lastIndex += 1;
      }
    }
    if (ok) {
      metrics[key] = parseCount(v, forms.dot);
      rawOut[key] = v;
    } else {
      metrics[key] = null;
      unverified.push(key);
    }
  }
  const nick = tidyText(String(raw?.nickname || '')).slice(0, 60);
  return {
    platform,
    ...(nick && appearsIn(forms.compact, nick) ? { nickname: nick } : {}),
    metrics,
    raw: rawOut,
    unverified,
    fetchedAt: now,
    sourceUrl: String(page.url || ''),
  };
}

/**
 * 核对过程的计数（诊断用）：模型给了几条、标题对不上几条、数字核对了几个 / 没通过几个，
 * 没通过的数字留几个「模型给的写法 → 页面附近的写法」样本（只有数字，没有标题）。
 */
export interface VerifyStats {
  model: number;
  titleMissing: number;
  numbers: number;
  numbersFailed: number;
  samples: Array<{ key: string; model: string; page: string[] }>;
}

/** 整条标题原样出现在页面文字里（只给宽松比对后不足 2 个字的标题用：全是标点 / 符号的） */
function verbatimIn(pageNormalized: string, title: string): boolean {
  const t = normalizeText(title);
  return t.length >= 2 && compactText(t).length < 2 && pageNormalized.includes(t);
}

/** 模型整理出的作品 → 核对后的作品；标题对不上原文的整条丢弃 */
export function verifyWorks(
  def: Pick<CreatorPlatformDef, 'id'>,
  rawItems: unknown,
  page: PageCapture,
  now: number,
): { items: CreatorWork[]; dropped: number; droppedKeys: string[]; stats: VerifyStats } {
  const forms = pageForms(page, def.id);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 50) : [];
  const items: CreatorWork[] = [];
  const seen = new Set<string>();
  const stats: VerifyStats = { model: list.length, titleMissing: 0, numbers: 0, numbersFailed: 0, samples: [] };
  // 标题在不在原文里：宽松比对（不看空白 / 标点）；全是标点 / 符号的标题（「？？？？」）宽松比对滤空了，改成整条原样找
  const titleInText = (t: string) => appearsIn(forms.compact, t) || verbatimIn(forms.normalized, t);
  const stops = titleStops(forms.lines, list.map((r) => tidyText(String((r as any)?.title || '')).slice(0, 200)).filter((t) => t && titleInText(t)));
  const rowOpts: RowWindowOpts = { numbersAfterTitle: numbersAfterTitle(def.id, 'works') };
  // 模型给的清单里每个标题用了几次（>1 = 几条作品同名）
  const titleUses = new Map<string, number>();
  for (const r of list) {
    const k = normalizeText(tidyText(String((r as any)?.title || '')).slice(0, 200));
    if (k) titleUses.set(k, (titleUses.get(k) || 0) + 1);
  }
  // 丢弃的条目也按收下时同一个键去重：模型把同一条编出来的作品给两次只算一条（多屏合并时跨屏也按它去重）
  const droppedKeys = new Set<string>();
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const title = tidyText(String(row.title || '')).slice(0, 200);
    const url = verifiedLink(forms.links, row.url);
    const id = stableId(def.id, url || compactText(title).slice(0, 40), normalizeText(String(row.publishedAt || '')));
    const inText = !!title && titleInText(title);
    const label = title && !inText ? linkLabelWith(page.links, title) : '';
    if (!title || (!inText && !label)) { droppedKeys.add(id); stats.titleMissing += 1; continue; }
    if (seen.has(id)) continue;
    seen.add(id);
    const metrics: CreatorWork['metrics'] = {};
    const raw: CreatorWork['raw'] = {};
    const unverified: MetricKey[] = [];
    const publishedAt = tidyText(String(row.publishedAt || '')).slice(0, 40);
    // 几条作品同一个标题（「无作品描述」）：只认写着这条作品发布时间的那一行，别的同名行的数字借不过来。
    // 这时把同名的每一处都看一遍（可能不止 5 行），找不到写着它的那一行才退回前 5 处。
    // 标题只属于一条作品时照旧：它在页面上出现的几处（概览卡片、列表、读屏说明行）都算它的
    const shared = !!publishedAt && (titleUses.get(normalizeText(title)) || 0) > 1;
    let slices = inText ? rowSlices(forms.lines, title, shared ? SAME_TITLE_MAX : 5, stops, rowOpts) : [];
    if (slices.length > 1 && shared) {
      // 只在标题之后找（往前多看的那段是上一行的尾巴，上一行的发布时间可能就在里面）
      const dated = slices.filter((s) => appearsIn(compactText(s.text.slice(Math.max(0, s.titleAt))), publishedAt));
      slices = dated.length ? dated : slices.slice(0, 5);
    }
    const windows = inText ? slices.map((s) => s.text) : [canonNumbers(normalizeText(label), forms.dot)];
    const around = windows[0] || '';
    // 这一行自己写着「名称 + 数值」的：以页面原文为准（模型把别的行的数挪过来、把「-」写成 0 都不影响结果）
    const labeled = agreedLabels(slices);
    for (const key of METRIC_KEYS) {
      const own = labeled[key];
      // 页面在这一项写的是「-」：平台没给数，留空，不算未核实
      if (own?.blank) continue;
      if (own?.value && windows.some((w) => numberAppearsIn(w, own.value!, forms.dot))) {
        stats.numbers += 1;
        metrics[key] = parseCount(own.value, forms.dot);
        raw[key] = own.value;
        continue;
      }
      const v = tidyText(String(row[key] ?? ''));
      // 模型照抄了占位（「-」「--」「暂无」）：同样是没给数
      if (!v || isBlankMetric(v)) continue;
      stats.numbers += 1;
      if (windows.some((w) => numberAppearsIn(w, v, forms.dot))) {
        metrics[key] = parseCount(v, forms.dot);
        raw[key] = v;
      } else {
        metrics[key] = null;
        unverified.push(key);
        stats.numbersFailed += 1;
        if (stats.samples.length < 3) stats.samples.push({ key, model: v.slice(0, 20), page: around ? numberSamples(inText ? afterTitle(around, title) : around, 4, forms.dot) : [] });
      }
    }
    const status = tidyText(String(row.status || '')).slice(0, 30);
    items.push({
      id,
      platform: def.id,
      title,
      ...(publishedAt && appearsIn(forms.compact, publishedAt) ? { publishedAt } : {}),
      ...(status && around && appearsIn(compactText(around), status) ? { status } : {}),
      ...(url ? { url } : {}),
      metrics,
      raw,
      unverified,
      fetchedAt: now,
    });
  }
  return { items, dropped: droppedKeys.size, droppedKeys: [...droppedKeys], stats };
}

/** 一行原文里标题之后的部分（诊断样本只取这一行自己的数字） */
function afterTitle(window: string, title: string): string {
  const t = normalizeText(title);
  const i = window.indexOf(titleProbe(window, t));
  return i >= 0 ? window.slice(i) : window;
}

function verifiedLink(links: Map<string, string>, raw: unknown): string {
  const key = stripHash(String(raw || '').trim());
  return key && links.has(key) ? key : '';
}

/** 模型整理出的评论 → 原文核对；评论正文对不上就丢弃，作者对不上留空 */
export function verifyComments(
  rawItems: unknown,
  page: PageCapture,
): { items: Array<{ author: string; text: string; time?: string; workTitle?: string }>; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 60) : [];
  const out: Array<{ author: string; text: string; time?: string; workTitle?: string }> = [];
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const text = tidyText(String(row.text || '')).slice(0, 1000);
    if (!text || !appearsIn(forms.compact, text)) { dropped += 1; continue; }
    const author = tidyText(String(row.author || '')).slice(0, 80);
    const time = tidyText(String(row.time || '')).slice(0, 40);
    const workTitle = tidyText(String(row.workTitle || '')).slice(0, 120);
    out.push({
      author: author && appearsIn(forms.compact, author) ? author : '',
      text,
      ...(time && appearsIn(forms.compact, time) ? { time } : {}),
      ...(workTitle && appearsIn(forms.compact, workTitle) ? { workTitle } : {}),
    });
  }
  return { items: out, dropped };
}

/** 监控条目核对：标题对不上原文丢弃；数字原文对不上不留；链接只认链接清单 */
export function verifyMonitorItems(rawItems: unknown, page: PageCapture): { items: MonitorItem[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 30) : [];
  const items: MonitorItem[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  // 行边界：各条标题的位置（数字不跨到上一条 / 下一条去借）
  const stops = titleStops(forms.lines, list.map((r) => tidyText(String((r as any)?.title || '')).slice(0, 200)).filter((t) => t && appearsIn(forms.compact, t)));
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const title = tidyText(String(row.title || '')).slice(0, 200);
    const inText = !!title && appearsIn(forms.compact, title);
    const label = title && !inText ? linkLabelWith(page.links, title) : '';
    if (!title || (!inText && !label)) { dropped += 1; continue; }
    const url = verifiedLink(forms.links, row.url);
    const titleKey = `t:${compactText(title).slice(0, 60)}`;
    const key = url || titleKey;
    // 同一条（同链接或同标题）只留第一次出现的
    if (seen.has(key) || seen.has(titleKey)) continue;
    seen.add(key);
    seen.add(titleKey);
    const author = tidyText(String(row.author || '')).slice(0, 80);
    const metric = tidyText(String(row.metric || '')).slice(0, 30);
    items.push({
      key,
      title,
      ...(author && appearsIn(forms.compact, author) ? { author } : {}),
      ...(metric && (inText ? rowWindows(forms.lines, title, 5, stops) : [canonNumbers(normalizeText(label), forms.dot)]).some((w) => numberAppearsIn(w, metric, forms.dot)) ? { metric } : {}),
      ...(url ? { url } : {}),
    });
  }
  return { items, dropped };
}

/** 本地日期 YYYY-MM-DD */
export function localDate(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** CSV 单元格（UTF-8 带 BOM 由调用方加） */
export function csvCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
