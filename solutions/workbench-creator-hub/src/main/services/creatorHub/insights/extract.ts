/**
 * 平台专属数据页的整理与核对（纯函数，可单测）。
 * 模型只负责把页面文字整理成结构；每个数字都要在它的标签词附近（前后 40 个字符）找得到原文，标题要在页面里出现过。
 */
import type { PageCapture } from '../../../../shared/creatorHub/types';
import {
  MAX_INSIGHT_ITEMS, MAX_INSIGHT_METRICS,
  type InsightItem, type InsightMetric, type InsightPageDef,
} from '../../../../shared/creatorHub/insights';
import { appearsIn, numberAppearsIn, numberToken, pageForms, parseCount, PROMPT_LINK_LIMIT, PROMPT_TEXT_LIMIT, tidyText } from '../extract';

// i18n-ignore：以下是给模型的提示词（模型可见内容），界面语言不影响它
export function insightPrompt(platformName: string, def: InsightPageDef, page: PageCapture): string {
  const links = (page.links || []).slice(0, PROMPT_LINK_LIMIT).map(([t, h]) => `- ${t} → ${h}`).join('\n');
  const body = String(page.text || '').slice(0, PROMPT_TEXT_LIMIT);
  const want = def.kind === 'metrics'
    ? `把页面上看得到的数据指标整理成 {"metrics":[{"label":"指标名（照抄页面上的写法）","value":"数值（照抄页面原文，如 1.2万 / 35.4% / 3:21）"}]}。
只收页面上真实写着的指标，例如播放量、播放来源（推荐 / 搜索 / 空间 / 站外 / 其他）各自的占比或数量、观看时长、平均观看进度、点赞、投币、收藏、分享、弹幕、评论、新增粉丝、曝光点击率、观看次数、订阅人数等。最多 ${MAX_INSIGHT_METRICS} 项。`
    : `把页面上的列表整理成 {"items":[{"title":"名称或标题（照抄页面原文）","subtitle":"类别 / 发布时间等次要信息（可空）","status":"页面上写着的状态，如 审核中 / 仅自己可见（可空）","metric":"页面上紧挨着它的主要数字原文，如 1.2万 粉丝 / 356 位成员 / 播放 1.1万（可空）","url":"它的链接（只能从下面的链接清单里选，没有就空）"}]}。最多 ${MAX_INSIGHT_ITEMS} 条。`;
  return `下面是用户本人登录后在 ${platformName}「${def.title}」页面上看到的文字。${want}
不要编造，页面上没有的不要写；不要解释，只输出 JSON。

页面标题：${page.title}
页面地址：${page.url}

页面文字：
${body}

链接清单：
${links}`;
}

/** 指标：数值在标签词附近出现才收；标签本身也要在页面上出现 */
export function verifyInsightMetrics(raw: unknown, page: PageCapture): { metrics: InsightMetric[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray((raw as any)?.metrics) ? (raw as any).metrics : [];
  const out: InsightMetric[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const m of list.slice(0, MAX_INSIGHT_METRICS * 2)) {
    const label = tidyText(String(m?.label ?? '')).slice(0, 40);
    const value = tidyText(String(m?.value ?? '')).slice(0, 30);
    if (!label || !value || seen.has(label)) { if (label || value) dropped += 1; continue; }
    if (!appearsIn(forms.compact, label) || !nearLabel(forms.normalized, label, value)) { dropped += 1; continue; }
    seen.add(label);
    const num = parseValue(value);
    out.push({ label, value, ...(num !== null ? { num } : {}) });
    if (out.length >= MAX_INSIGHT_METRICS) break;
  }
  return { metrics: out, dropped };
}

/** 列表：标题在页面出现才收；链接必须在链接清单里；数字 / 状态要在标题所在的那一段附近出现，否则只去掉那个字段 */
export function verifyInsightItems(raw: unknown, page: PageCapture): { items: InsightItem[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray((raw as any)?.items) ? (raw as any).items : [];
  const out: InsightItem[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const it of list.slice(0, MAX_INSIGHT_ITEMS * 2)) {
    const title = tidyText(String(it?.title ?? '')).slice(0, 200);
    if (!title || title.length < 2 || !appearsIn(forms.compact, title)) { dropped += 1; continue; }
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const win = windowAround(forms.normalized, title, 240);
    const subtitle = tidyText(String(it?.subtitle ?? '')).slice(0, 120);
    const status = tidyText(String(it?.status ?? '')).slice(0, 40);
    const metric = tidyText(String(it?.metric ?? '')).slice(0, 60);
    const urlRaw = String(it?.url ?? '').trim();
    const item: InsightItem = { title };
    if (subtitle && appearsIn(forms.compact, subtitle)) item.subtitle = subtitle;
    if (status && win && appearsIn(compactOf(win), status)) item.status = status;
    if (metric && win && numberToken(metric, forms.dot) && numberAppearsIn(win, metric, forms.dot)) item.metric = metric;
    const urlKey = stripHash(urlRaw);
    if (urlKey && forms.links.has(urlKey)) item.url = urlKey;
    out.push(item);
    if (out.length >= MAX_INSIGHT_ITEMS) break;
  }
  return { items: out, dropped };
}

/** 「1.2万」「35.4%」「3:21」「12,345」→ 数字（百分比按百分数、时长按秒）；读不出返回 null */
export function parseValue(v: string): number | null {
  const s = String(v || '').trim();
  const pct = /^(-?[\d.,]+)\s*%$/.exec(s);
  if (pct) {
    const n = Number(pct[1].replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  const dur = /^(?:(\d{1,3}):)?(\d{1,2}):(\d{2})$/.exec(s);
  if (dur) return (Number(dur[1] || 0) * 3600) + Number(dur[2]) * 60 + Number(dur[3]);
  return parseCount(s);
}

function nearLabel(text: string, label: string, value: string): boolean {
  if (!numberToken(value) && !/%$/.test(value) && !/^\d{1,3}(:\d{2}){1,2}$/.test(value)) return false;
  const lower = text.toLowerCase();
  const needle = label.toLowerCase();
  let from = 0;
  for (let guard = 0; guard < 50; guard += 1) {
    const i = lower.indexOf(needle, from);
    if (i < 0) break;
    const win = text.slice(Math.max(0, i - 40), i + needle.length + 40);
    if (numberAppearsIn(win, value) || win.includes(value)) return true;
    from = i + needle.length;
  }
  return false;
}

function windowAround(text: string, title: string, span: number): string {
  const head = title.slice(0, Math.min(12, title.length)).toLowerCase();
  const i = text.toLowerCase().indexOf(head);
  if (i < 0) return '';
  return text.slice(Math.max(0, i - 40), i + title.length + span);
}

function compactOf(s: string): string {
  return pageForms({ url: '', title: '', text: s, links: [] }).compact;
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
