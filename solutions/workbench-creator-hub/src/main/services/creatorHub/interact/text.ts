/**
 * 评论 / 私信共用的小工具（纯函数，可单测）：页面上的相对时间、原文附近窗口、给模型看的页面块。
 */
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { PROMPT_LINK_LIMIT, PROMPT_TEXT_LIMIT, compactText, normalizeText } from '../extract';
import { sanitizeCaptureExtras } from '../readDiag';

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// i18n-ignore：页面上的时间原文，按原样匹配
const REL_UNITS: Array<[RegExp, number]> = [
  [/^(\d+)\s*(?:秒|s|sec|secs|seconds?)(?:钟)?\s*(?:前|ago)?$/i, 1000],
  [/^(\d+)\s*(?:分钟|分|m|min|mins|minutes?)\s*(?:前|ago)?$/i, MIN],
  [/^(\d+)\s*(?:小时|個小時|个小时|h|hr|hrs|hours?)\s*(?:前|ago)?$/i, HOUR],
  [/^(\d+)\s*(?:天|日|d|days?)\s*(?:前|ago)$/i, DAY],
  [/^(\d+)\s*(?:d)$/i, DAY],
  [/^(\d+)\s*(?:周|週|星期|w|wk|weeks?)\s*(?:前|ago)?$/i, 7 * DAY],
  [/^(\d+)\s*(?:个月|個月|月|mo|months?)\s*(?:前|ago)$/i, 30 * DAY],
  [/^(\d+)\s*(?:年|y|yr|years?)\s*(?:前|ago)$/i, 365 * DAY],
];

function atClock(base: number, dayOffset: number, hh?: string, mm?: string): number {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hh !== undefined ? Number(hh) : 12, mm !== undefined ? Number(mm) : 0, 0, 0);
  return d.getTime();
}

/**
 * 页面上的时间原文 → 时间戳（相对 base = 读取那一刻）。认不出返回 null（调用方用读取时刻兜底）。
 * 认：刚刚 / N 分钟前 / N 小时前 / N 天前 / 昨天 12:30 / 前天 / 12:30 / 11-30 / 11月30日 / 2026-11-30 / 5m / 2h / 3d / just now / 2 hours ago。
 */
// i18n-ignore：页面上的时间原文（刚刚 / 昨天 / 年月日），按原样匹配
export function parseRelativeTime(raw: unknown, base: number): number | null {
  const s = normalizeText(String(raw ?? '')).replace(/^(?:发布于|编辑于|posted|edited)\s*/i, '').replace(/\s*·.*$/, '').trim();
  if (!s) return null;
  if (/^(?:刚刚|刚才|just now|now|a moment ago)$/i.test(s)) return base;
  for (const [re, unit] of REL_UNITS) {
    const m = re.exec(s);
    if (m) return base - Number(m[1]) * unit;
  }
  let m = /^(昨天|yesterday|前天)\s*(?:(\d{1,2}):(\d{2}))?$/i.exec(s);
  if (m) return atClock(base, m[1] === '前天' ? -2 : -1, m[2], m[3]);
  m = /^(?:今天|today)?\s*(\d{1,2}):(\d{2})$/i.exec(s);
  if (m) {
    const t = atClock(base, 0, m[1], m[2]);
    return t > base + 5 * MIN ? t - DAY : t;
  }
  m = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?$/.exec(s);
  if (m) {
    const t = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), m[4] ? Number(m[4]) : 12, m[5] ? Number(m[5]) : 0).getTime();
    return Number.isFinite(t) ? t : null;
  }
  m = /^(\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?$/.exec(s);
  if (m) {
    const y = new Date(base).getFullYear();
    let t = new Date(y, Number(m[1]) - 1, Number(m[2]), m[3] ? Number(m[3]) : 12, m[4] ? Number(m[4]) : 0).getTime();
    if (t > base + DAY) t = new Date(y - 1, Number(m[1]) - 1, Number(m[2]), m[3] ? Number(m[3]) : 12, m[4] ? Number(m[4]) : 0).getTime();
    return Number.isFinite(t) ? t : null;
  }
  return null;
}

/**
 * 某段文字在页面原文里出现处前后的窗口（normalized 文本）。找不到返回 ''。
 * 用来核对「这条评论旁边的地区 / 层级 / 未读标记」，别的行的东西借不过来。
 */
export function windowAround(normalized: string, anchor: string, before: number, after: number): string {
  const a = normalizeText(anchor);
  const probe = a.slice(0, Math.min(a.length, 24));
  if (probe.length < 1) return '';
  const at = normalized.indexOf(probe);
  if (at < 0) return '';
  return normalized.slice(Math.max(0, at - before), at + a.length + after);
}

/** 窗口前半段（anchor 之前的 before 个字符），判断「回复 @某某：」这类前缀用 */
export function textBefore(normalized: string, anchor: string, before: number): string | null {
  const a = normalizeText(anchor);
  const probe = a.slice(0, Math.min(a.length, 24));
  if (!probe) return null;
  const at = normalized.indexOf(probe);
  if (at < 0) return null;
  return normalized.slice(Math.max(0, at - before), at);
}

/** 给模型看的页面块（文字 + 链接清单），与核心的读页面提示词同一形状 */
// i18n-ignore：给模型的提示词片段
export function pageBlock(page: PageCapture): string {
  const text = normalizeText(page.text).slice(0, PROMPT_TEXT_LIMIT);
  const links = (page.links || [])
    .filter(([t, h]) => /^https?:/i.test(h) && String(t || '').trim())
    .slice(0, PROMPT_LINK_LIMIT)
    .map(([t, h], i) => `${i + 1}. ${normalizeText(t).slice(0, 80)} | ${h}`)
    .join('\n');
  return `页面地址：${page.url}\n页面标题：${normalizeText(page.title)}\n\n页面文字（原样）：\n<<<\n${text}\n>>>\n\n页面链接清单（文字 | 地址）：\n${links || '（无）'}`;
}

/** 链接核对：只认页面链接清单里真实存在的（去掉锚点比） */
export function linkOnPage(page: PageCapture, raw: unknown): string {
  const want = stripHash(String(raw || '').trim());
  if (!want) return '';
  for (const [, href] of page.links || []) if (stripHash(href) === want) return want;
  return '';
}

export function stripHash(href: string): string {
  try {
    const u = new URL(String(href || ''));
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    u.hash = '';
    return u.toString();
  } catch {
    return '';
  }
}

/** 去空白标点后的长度（「原文最少字数」用） */
export function compactLength(s: string): number {
  return [...compactText(s)].length;
}

/** 字符数（按 Unicode 字符，不按 UTF-16 单元） */
export function charLength(s: string): number {
  return [...String(s || '')].length;
}

/** 页面带回的 layout（只读 DOM 几何）：只留数字 + 字符串，限量 */
export function sanitizeLayout(raw: unknown): Array<[number, string]> {
  if (!Array.isArray(raw)) return [];
  const out: Array<[number, string]> = [];
  for (const row of raw.slice(0, 800)) {
    if (!Array.isArray(row) || row.length < 2) continue;
    const x = Number(row[0]);
    const t = String(row[1] ?? '').slice(0, 300);
    if (!Number.isFinite(x) || x < -10_000 || x > 100_000 || !t.trim()) continue;
    out.push([Math.round(x), t]);
  }
  return out;
}

const TEXT_LIMIT = 60_000;
/** 渲染层传来的页面：只留字符串字段并限长（与 ipc 层同一规则；功能区不反向 import ipc 文件） */
export function cleanPage(raw: unknown): PageCapture {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || '').slice(0, 2000),
    title: String(p.title || '').slice(0, 300),
    text: String(p.text || '').slice(0, TEXT_LIMIT),
    links: links
      .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
      .slice(0, 200)
      .map(([t, h]) => [String(t || '').slice(0, 200), String(h || '').slice(0, 2000)] as [string, string]),
    // 读页面的过程事实（读取诊断用）
    ...sanitizeCaptureExtras(p),
  };
}
