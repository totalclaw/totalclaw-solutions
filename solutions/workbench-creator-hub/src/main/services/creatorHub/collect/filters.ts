/**
 * 读回之后的筛选（纯函数）：只按核实过的内容筛；核实不了的按「严格」处理 —— 你要求「点赞 ≥ 1000」，
 * 页面上点赞数对不上原文的那条就不收（计入「略过」并说明原因），不拿模型的数字凑数。
 * 平台搜索页已经替你筛过的（写进网址的筛选），核实不了的就不再二次拦，只拦核实过且明确不符合的。
 */
import { PERIOD_DAYS } from './searchUrls';
import { parseLooseDate } from './parse';
import type { CollectKind, CollectPeriod, DanmakuFilters, FilterCaps, ItemKind, MonitorFilters } from './types';

const DAY = 86_400_000;

export type SkipReason = 'likes' | 'comments' | 'date' | 'kind' | 'include' | 'exclude' | 'time' | 'length';

export interface FilterableItem {
  title: string;
  author?: string;
  likes?: number | null;
  comments?: number | null;
  publishedAt?: string;
  kind: ItemKind;
}

/** 多个词：逗号 / 顿号 / 换行 / 空格分隔，去空、去重、限长 */
export function splitWords(raw: unknown, max = 20): string[] {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw ?? '').split(/[,，、;；\n]+/);
  const out: string[] = [];
  for (const w of list) {
    const t = w.trim().slice(0, 40);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}

function haystack(it: FilterableItem): string {
  return `${it.title} ${it.author || ''}`.toLowerCase();
}

/** 关键词采集：按任务筛选与平台能力判断这一条收不收 */
export function collectPasses(
  it: FilterableItem,
  o: { period: CollectPeriod; kind: CollectKind; minLikes: number },
  caps: FilterCaps,
  now: number,
): SkipReason | null {
  if (o.minLikes > 0) {
    if (typeof it.likes === 'number') {
      if (it.likes < o.minLikes) return 'likes';
    } else if (caps.minLikes !== 'url') {
      return 'likes';
    }
  }
  if (o.kind !== 'any') {
    const how = o.kind === 'video' ? caps.video : caps.images;
    if (it.kind !== 'unknown') {
      if (it.kind !== o.kind) return 'kind';
    } else if (how !== 'url') {
      return 'kind';
    }
  }
  if (o.period !== 'any') {
    const ts = it.publishedAt ? parseLooseDate(it.publishedAt, now) : null;
    const since = now - PERIOD_DAYS[o.period] * DAY;
    if (ts !== null) {
      if (ts < since - DAY / 2) return 'date';
    } else if (caps.period !== 'url') {
      return 'date';
    }
  }
  return null;
}

/** 主页 / 关键词监控的附加筛选（E05）；什么都没设返回 null */
export function monitorPasses(it: FilterableItem, f: MonitorFilters, now: number): SkipReason | null {
  if (f.minLikes && f.minLikes > 0 && !(typeof it.likes === 'number' && it.likes >= f.minLikes)) return 'likes';
  if (f.minComments && f.minComments > 0 && !(typeof it.comments === 'number' && it.comments >= f.minComments)) return 'comments';
  if (f.days && f.days > 0) {
    const ts = it.publishedAt ? parseLooseDate(it.publishedAt, now) : null;
    if (ts === null || ts < now - f.days * DAY - DAY / 2) return 'date';
  }
  if (f.media && f.media !== 'any' && it.kind !== f.media) return 'kind';
  const hay = haystack(it);
  if (f.include?.length && !f.include.some((w) => hay.includes(w.toLowerCase()))) return 'include';
  if (f.exclude?.length && f.exclude.some((w) => hay.includes(w.toLowerCase()))) return 'exclude';
  return null;
}

/** 规范化监控筛选（界面传来的不信任） */
export function normalizeMonitorFilters(raw: unknown): MonitorFilters {
  const f = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const int = (v: unknown, max: number) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? Math.min(max, n) : undefined;
  };
  const media = ['video', 'images'].includes(String(f.media)) ? (f.media as CollectKind) : undefined;
  const out: MonitorFilters = {};
  const minLikes = int(f.minLikes, 1e9);
  const minComments = int(f.minComments, 1e9);
  const days = int(f.days, 3650);
  const include = splitWords(f.include);
  const exclude = splitWords(f.exclude);
  const perRunCap = int(f.perRunCap, 1000);
  if (minLikes) out.minLikes = minLikes;
  if (minComments) out.minComments = minComments;
  if (days) out.days = days;
  if (include.length) out.include = include;
  if (exclude.length) out.exclude = exclude;
  if (media) out.media = media;
  if (perRunCap) out.perRunCap = perRunCap;
  return out;
}

// ── 弹幕 ────────────────────────────────────────────────

export const DANMAKU_DEFAULTS: DanmakuFilters = { perRunCap: 300, totalCap: 3000 };

export function normalizeDanmakuFilters(raw: unknown): DanmakuFilters {
  const f = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const int = (v: unknown, max: number) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? Math.min(max, n) : undefined;
  };
  const out: DanmakuFilters = {
    perRunCap: int(f.perRunCap, 1000) || DANMAKU_DEFAULTS.perRunCap,
    totalCap: int(f.totalCap, 20000) || DANMAKU_DEFAULTS.totalCap,
  };
  const fromSec = int(f.fromSec, 86_400);
  const toSec = int(f.toSec, 86_400);
  if (fromSec) out.fromSec = fromSec;
  if (toSec && (!fromSec || toSec > fromSec)) out.toSec = toSec;
  const include = splitWords(f.include);
  const exclude = splitWords(f.exclude);
  if (include.length) out.include = include;
  if (exclude.length) out.exclude = exclude;
  const minLen = int(f.minLen, 300);
  const maxLen = int(f.maxLen, 300);
  if (minLen) out.minLen = minLen;
  if (maxLen && (!minLen || maxLen >= minLen)) out.maxLen = maxLen;
  const minLikes = int(f.minLikes, 1e9);
  if (minLikes) out.minLikes = minLikes;
  return out;
}

export function danmakuPasses(d: { text: string; videoSec: number | null; likes?: number | null }, f: DanmakuFilters): SkipReason | null {
  if (f.fromSec || f.toSec) {
    if (d.videoSec === null) return 'time';
    if (f.fromSec && d.videoSec < f.fromSec) return 'time';
    if (f.toSec && d.videoSec > f.toSec) return 'time';
  }
  const len = [...d.text].length;
  if ((f.minLen && len < f.minLen) || (f.maxLen && len > f.maxLen)) return 'length';
  if (f.minLikes && !(typeof d.likes === 'number' && d.likes >= f.minLikes)) return 'likes';
  const hay = d.text.toLowerCase();
  if (f.include?.length && !f.include.some((w) => hay.includes(w.toLowerCase()))) return 'include';
  if (f.exclude?.length && f.exclude.some((w) => hay.includes(w.toLowerCase()))) return 'exclude';
  return null;
}

/** 弹幕按视频时间点排：有时间点的在前、从早到晚；同一时间点按收到先后 */
export function sortDanmaku<T extends { videoSec: number | null; at: number; videoTitle?: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const ta = a.videoTitle || '';
    const tb = b.videoTitle || '';
    if (ta !== tb) return ta < tb ? -1 : 1;
    if (a.videoSec === null && b.videoSec !== null) return 1;
    if (b.videoSec === null && a.videoSec !== null) return -1;
    if (a.videoSec !== null && b.videoSec !== null && a.videoSec !== b.videoSec) return a.videoSec - b.videoSec;
    return a.at - b.at;
  });
}

/** 多词筛选（E10）：空格分隔的每个词都要命中（标题 / 作者 / 关键词） */
export function matchesAllWords(hay: string, q: string): boolean {
  const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const h = hay.toLowerCase();
  return words.every((w) => (w.startsWith('-') && w.length > 1 ? !h.includes(w.slice(1)) : h.includes(w)));
}
