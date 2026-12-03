/**
 * 评论读取增强（纯函数，可单测）：逐作品读取计划（F02 / F04）、评论整理与原文核对（含主评 / 楼中楼层级 F03、地区）、
 * 评论记录管理（F05：筛选、删除、按状态清理、导出行）。
 *
 * 只读你本人作品的评论：作品页地址只认「本账号作品」列表里核对过的链接；列表页只认创作者后台 / 评论页 / 你填的本人主页。
 * 模型只做「从一大段文字里把评论认出来」，每条评论原文必须逐字出现在页面上；层级、地区、回复对象都要在页面上找得到依据。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { commentsPrefix, samePage, urlBelongsToPlatform, urlHasPrefix, type CreatorPlatformDef, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CommentStatus, CreatorWork, PageCapture } from '../../../../shared/creatorHub/types';
import type { CommentLevel, LayoutLine, RichComment, SyncParams, SyncPlanItem } from '../../../../shared/creatorHub/interact/types';
import { SYNC_INTERVALS } from '../../../../shared/creatorHub/interact/types';
import { appearsIn, compactText, normalizeText, pageForms, stableId, tidyText } from '../extract';
import { pageBlock, parseRelativeTime, textBefore, windowAround } from './text';

export const MAX_COMMENTS = 600;
export const MAX_PER_PAGE = 60;
export const DEFAULT_SYNC: SyncParams = { recentWorks: 5, lastDays: 7, pageDepth: 1, intervalHours: 0, includeList: true };

export function normalizeSyncParams(raw: any, minIntervalHours: number): SyncParams {
  const clamp = (v: unknown, lo: number, hi: number, d: number) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
  };
  let interval = Number(raw?.intervalHours);
  if (!(SYNC_INTERVALS as readonly number[]).includes(interval)) interval = DEFAULT_SYNC.intervalHours;
  // 风控方案限制的最短自动间隔：低于下限的抬到下限那一档
  if (interval > 0 && interval < minIntervalHours) interval = SYNC_INTERVALS.find((x) => x >= minIntervalHours) ?? 24;
  return {
    // 0 = 不逐条打开作品页，只读评论列表页（界面输入框本来就允许 0；以前这里夹到 1，存进去的和你填的不一样）
    recentWorks: clamp(raw?.recentWorks, 0, 20, DEFAULT_SYNC.recentWorks),
    lastDays: clamp(raw?.lastDays, 0, 365, DEFAULT_SYNC.lastDays),
    pageDepth: clamp(raw?.pageDepth, 0, 5, DEFAULT_SYNC.pageDepth),
    intervalHours: interval as SyncParams['intervalHours'],
    includeList: raw?.includeList === undefined ? DEFAULT_SYNC.includeList : !!raw.includeList,
  };
}

/** 作品发布时间（页面原文）→ 时间戳；认不出返回 null */
export function workTime(w: Pick<CreatorWork, 'publishedAt' | 'fetchedAt'>): number | null {
  return w.publishedAt ? parseRelativeTime(w.publishedAt, w.fetchedAt) : null;
}

/**
 * 逐作品读取计划：本账号作品里有作品页链接的，按发布时间新→旧（认不出时间的排后、按列表顺序），
 * 只取近 N 天（认不出时间的不因天数被排除）、最多 N 条。
 */
export function syncPlan(works: CreatorWork[], params: SyncParams, now: number): SyncPlanItem[] {
  const withUrl = works.map((w, i) => ({ w, i, at: workTime(w) })).filter((x) => !!x.w.url);
  const inRange = withUrl.filter((x) => !params.lastDays || x.at === null || now - x.at <= params.lastDays * 86_400_000);
  inRange.sort((a, b) => (a.at === null && b.at === null ? a.i - b.i : a.at === null ? 1 : b.at === null ? -1 : b.at - a.at || a.i - b.i));
  return inRange.slice(0, params.recentWorks).map(({ w }) => ({ workId: w.id, title: w.title, url: w.url!, ...(w.publishedAt ? { publishedAt: w.publishedAt } : {}) }));
}

/** 本账号近期作品（规则「近 N 条作品」用）：同一排序，不限天数 */
export function recentWorks(works: CreatorWork[]): Array<{ id: string; title: string }> {
  const list = works.map((w, i) => ({ w, i, at: workTime(w) }));
  list.sort((a, b) => (a.at === null && b.at === null ? a.i - b.i : a.at === null ? 1 : b.at === null ? -1 : b.at - a.at || a.i - b.i));
  return list.map(({ w }) => ({ id: w.id, title: w.title }));
}

/** 作品页的地址核对：同一页，或平台跳转后地址里仍带着作品 id 那一段 */
export function isWorkPage(def: Pick<CreatorPlatformDef, 'domains'>, workUrl: string, pageUrl: string): boolean {
  if (!workUrl || !pageUrl) return false;
  if (samePage(workUrl, pageUrl)) return true;
  if (!urlBelongsToPlatform(def, pageUrl)) return false;
  try {
    const seg = new URL(workUrl).pathname.split('/').filter(Boolean).pop() || '';
    return seg.length >= 6 && new URL(pageUrl).pathname.includes(seg);
  } catch {
    return false;
  }
}

/** 评论列表页（创作者后台 / 评论通知页 / 你填的本人主页） */
export function isOwnCommentsPage(def: CreatorPlatformDef, pageUrl: string, profileUrl?: string): boolean {
  if (def.worksOnProfile && profileUrl && urlHasPrefix(pageUrl, profileUrl)) return true;
  return urlHasPrefix(pageUrl, def.consolePrefix) || urlHasPrefix(pageUrl, commentsPrefix(def));
}

// i18n-ignore：给模型的提示词
export function commentsReadPrompt(platformName: string, page: PageCapture, work?: { title: string }, opts?: { hint?: string }): string {
  return [
    work
      ? `你在帮一位创作者整理「他自己的作品」《${work.title}》在${platformName}作品页评论区里能看到的评论。`
      : `你在帮一位创作者整理「他自己作品」在${platformName}收到的评论。下面是评论管理 / 通知页面上能看到的文字。`,
    '只依据页面文字，评论内容必须逐字照抄原文（不要改写、不要翻译、不要合并），看不出是评论的内容不要收（作品简介、按钮文字、推荐内容都不是评论）。',
    'level：主评（直接评论作品）写 top；楼中楼（回复别人评论的，通常前面有「回复 @某某」或在某条评论下面缩进展示）写 reply；看不出写空。',
    'replyTo：楼中楼回复的对象昵称原文，看不出就空。region：评论旁边显示的地区（如「IP属地：广东」里的「广东」），没有就空。',
    `输出 JSON：{"items":[{"author":"评论人昵称原文","text":"评论原文","time":"时间原文","level":"top|reply|","replyTo":"","region":""${work ? '' : ',"workTitle":"评论所在作品的标题原文，看不出就空"'}}]}`,
    ...(opts?.hint ? [`这个平台页面的布局说明（据此对应字段，仍然只照抄页面原文）：${opts.hint}`] : []),
    `最多 ${MAX_PER_PAGE} 条，按页面顺序。只输出 JSON，不要解释。`,
    '',
    pageBlock(page),
  ].join('\n');
}

// i18n-ignore：页面原文里「这是一条回复」的固定字样，按原样匹配
const REPLY_PREFIX = /(?:回复|回覆|replying to|reply to|in reply to)\s*@?\s*[^\s:：]{1,40}\s*[:：]?\s*$/i;
const REPLY_HEAD = /^(?:回复|回覆|replying to)\s*@?\s*[^\s:：]{1,40}\s*[:：]|^@[^\s@]{1,40}\s/i;
// i18n-ignore：地区标签原文
const REGION_LABEL = /(?:ip\s*属地|ip属地|属地|来自|地区|location)\s*[:：]?\s*$/i;

/**
 * 层级核对（F03）。依据按可信度：
 *   ① 页面几何（只读 DOM 的每行横向位置）：这条评论所在行比最靠左的评论行缩进 ≥ 16px → 楼中楼；
 *   ② 文字：评论正文以「回复 @某某：」开头，或紧挨在它前面的文字是「回复 某某：」→ 楼中楼；
 *   ③ 都没有：模型说 top 才收 top；模型说 reply 但页面上找不到依据 → 不标（未识别）。
 */
export function verifyLevel(input: { text: string; modelLevel: unknown; normalized: string; layoutX?: number | null; topX?: number | null }): CommentLevel | undefined {
  if (typeof input.layoutX === 'number' && typeof input.topX === 'number') {
    if (input.layoutX - input.topX >= 16) return 'reply';
  }
  const t = normalizeText(input.text);
  if (REPLY_HEAD.test(t)) return 'reply';
  const before = textBefore(input.normalized, t, 60);
  if (before && REPLY_PREFIX.test(before)) return 'reply';
  if (typeof input.layoutX === 'number' && typeof input.topX === 'number') return 'top';
  return input.modelLevel === 'top' ? 'top' : undefined;
}

/** 在页面几何里找这条评论所在行的横向位置（找不到 null） */
export function layoutXOf(layout: LayoutLine[], text: string): number | null {
  const head = compactText(text).slice(0, 12);
  if (head.length < 2) return null;
  for (const [x, line] of layout) if (compactText(line).includes(head)) return x;
  return null;
}

export interface VerifiedComment {
  author: string;
  text: string;
  time?: string;
  workTitle?: string;
  level?: CommentLevel;
  replyTo?: string;
  region?: string;
}

/** 模型整理出的评论 → 原文核对；正文对不上整条丢弃，作者 / 时间 / 地区 / 回复对象对不上就不留 */
export function verifyCommentItems(rawItems: unknown, page: PageCapture, layout: LayoutLine[], work?: { title: string }): { items: VerifiedComment[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, MAX_PER_PAGE) : [];
  const accepted: Array<{ row: Record<string, unknown>; text: string }> = [];
  let dropped = 0;
  const seen = new Set<string>();
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const text = tidyText(String(row.text || '')).slice(0, 1000);
    if (!text || !appearsIn(forms.compact, text)) { dropped += 1; continue; }
    const key = compactText(text);
    if (seen.has(key)) continue;
    seen.add(key);
    accepted.push({ row, text });
  }
  // 最靠左的评论行 = 主评的位置
  const xs = accepted.map((a) => layoutXOf(layout, a.text)).filter((x): x is number => typeof x === 'number');
  const topX = xs.length >= 2 ? Math.min(...xs) : null;
  const items: VerifiedComment[] = accepted.map(({ row, text }) => {
    const author = tidyText(String(row.author || '')).slice(0, 80);
    const time = tidyText(String(row.time || '')).slice(0, 40);
    const workTitle = tidyText(String(row.workTitle || '')).slice(0, 120);
    const level = verifyLevel({ text, modelLevel: row.level, normalized: forms.normalized, layoutX: topX === null ? null : layoutXOf(layout, text), topX });
    const around = windowAround(forms.normalized, text, 160, 160);
    const replyToRaw = tidyText(String(row.replyTo || '')).slice(0, 60);
    const replyTo = level === 'reply' && replyToRaw && around && appearsIn(compactText(around), replyToRaw) ? replyToRaw : '';
    const regionRaw = tidyText(String(row.region || '')).slice(0, 20);
    const region = regionRaw && around && regionNear(around, regionRaw) ? regionRaw : '';
    return {
      author: author && appearsIn(forms.compact, author) ? author : '',
      text,
      ...(time && appearsIn(forms.compact, time) ? { time } : {}),
      ...(work ? { workTitle: work.title } : workTitle && appearsIn(forms.compact, workTitle) ? { workTitle } : {}),
      ...(level ? { level } : {}),
      ...(replyTo ? { replyTo } : {}),
      ...(region ? { region } : {}),
    };
  });
  return { items, dropped };
}

/** 地区要挨着「IP 属地 / 来自」之类的标签出现，或以「· 广东」的形式跟在时间后面 */
function regionNear(around: string, region: string): boolean {
  const r = normalizeText(region);
  let from = 0;
  for (;;) {
    const at = around.indexOf(r, from);
    if (at < 0) return false;
    const before = around.slice(Math.max(0, at - 12), at);
    if (REGION_LABEL.test(before) || /[·・|]\s*$/.test(before)) return true;
    from = at + 1;
  }
}

export interface IngestResult {
  added: number;
  updated: number;
  dropped: number;
  tombstoned: number;
  addedIds: string[];
}

/** 评论 id：与核心服务同一算法（平台 + 作者 + 正文），两条读取路径读到同一条评论会去重 */
export function commentId(platform: CreatorPlatformId, author: string, text: string): string {
  return stableId(platform, compactText(author), compactText(text));
}

/**
 * 把核对过的评论并进记录：新评论 status=new；已有的只补层级 / 地区 / 作品信息（不改状态、不改草稿）；
 * 你删掉过的（墓碑）不再加回来。
 */
export function mergeComments(
  items: RichComment[],
  incoming: VerifiedComment[],
  meta: { platform: CreatorPlatformId; accountId?: string; now: number; via: 'list' | 'work'; workId?: string; workUrl?: string },
  tombstones: Set<string>,
): IngestResult {
  const byId = new Map(items.map((x) => [x.id, x]));
  const res: IngestResult = { added: 0, updated: 0, dropped: 0, tombstoned: 0, addedIds: [] };
  for (const it of incoming) {
    // 默认账号按平台算（与旧版本同一个 id）；同平台后加的账号按账号算，两个账号下同样的评论各记各的
    const id = commentId((meta.accountId || meta.platform) as CreatorPlatformId, it.author, it.text);
    if (tombstones.has(id)) { res.tombstoned += 1; continue; }
    const prev = byId.get(id);
    const extra = {
      ...(it.level ? { level: it.level } : {}),
      ...(it.replyTo ? { replyTo: it.replyTo } : {}),
      ...(it.region ? { region: it.region } : {}),
      ...(meta.workId ? { workId: meta.workId } : {}),
      ...(meta.workUrl ? { workUrl: meta.workUrl } : {}),
    };
    if (prev) {
      let changed = false;
      for (const [k, v] of Object.entries(extra)) {
        if ((prev as any)[k] === undefined) { (prev as any)[k] = v; changed = true; }
      }
      if (!prev.workTitle && it.workTitle) { prev.workTitle = it.workTitle; changed = true; }
      if (!prev.time && it.time) { prev.time = it.time; changed = true; }
      if (changed) res.updated += 1;
      continue;
    }
    const c: RichComment = {
      id, platform: meta.platform, ...(meta.accountId ? { accountId: meta.accountId } : {}), author: it.author, text: it.text,
      ...(it.time ? { time: it.time } : {}), ...(it.workTitle ? { workTitle: it.workTitle } : {}),
      fetchedAt: meta.now, status: 'new', via: meta.via, ...extra,
    };
    items.push(c);
    byId.set(id, c);
    res.added += 1;
    res.addedIds.push(id);
  }
  return res;
}

/** 评论上限：超了先丢最早的「已发出 / 已跳过」，还超再丢最早的（与核心服务同一策略） */
export function trimComments<T extends { id: string; status: CommentStatus; fetchedAt: number }>(items: T[]): T[] {
  if (items.length <= MAX_COMMENTS) return items;
  const done = items.filter((x) => x.status === 'sent' || x.status === 'skipped').sort((a, b) => a.fetchedAt - b.fetchedAt);
  const drop = new Set(done.slice(0, items.length - MAX_COMMENTS).map((x) => x.id));
  const kept = items.filter((x) => !drop.has(x.id));
  return kept.length <= MAX_COMMENTS ? kept : kept.slice(kept.length - MAX_COMMENTS);
}

// ── 评论记录管理（F05） ──────────────────────────────

export interface CommentFilter {
  platform?: string;
  status?: string;
  level?: string;
  region?: string;
  work?: string;
  q?: string;
  ruleOnly?: boolean;
}

export function filterComments(items: RichComment[], f: CommentFilter): RichComment[] {
  const q = compactText(String(f.q || ''));
  return items.filter((c) => {
    if (f.platform && f.platform !== 'all' && c.platform !== f.platform) return false;
    if (f.status && f.status !== 'all') {
      if (f.status === 'todo' ? !(c.status === 'new' || c.status === 'drafted') : c.status !== f.status) return false;
    }
    if (f.level && f.level !== 'all' && (f.level === 'unknown' ? !!c.level : c.level !== f.level)) return false;
    if (f.region && f.region !== 'all' && c.region !== f.region) return false;
    if (f.work && f.work !== 'all' && (c.workTitle || '') !== f.work) return false;
    if (f.ruleOnly && !c.ruleId) return false;
    if (q && !compactText(`${c.author} ${c.text} ${c.workTitle || ''}`).includes(q)) return false;
    return true;
  });
}

const CLEARABLE: readonly CommentStatus[] = ['new', 'drafted', 'approved', 'sent', 'skipped'];

/** 删除（含按状态清理）：返回留下的与删掉的 id。已确认待你发出的要显式带 includeApproved 才删 */
export function removeComments(items: RichComment[], pick: { ids?: string[]; status?: string; platform?: string; includeApproved?: boolean }): { kept: RichComment[]; removed: string[] } {
  const ids = new Set((pick.ids || []).map(String));
  const status = CLEARABLE.includes(pick.status as CommentStatus) ? (pick.status as CommentStatus) : null;
  if (!ids.size && !status) return { kept: items, removed: [] };
  const removed: string[] = [];
  const kept = items.filter((c) => {
    const hit = ids.size ? ids.has(c.id) : c.status === status && (!pick.platform || pick.platform === 'all' || c.platform === pick.platform);
    if (!hit) return true;
    if (c.status === 'approved' && !pick.includeApproved) return true;
    removed.push(c.id);
    return false;
  });
  return { kept, removed };
}

export function levelLabel(l?: CommentLevel): string {
  return l === 'top' ? i18nT('主评') : l === 'reply' ? i18nT('楼中楼') : '';
}

export function statusText(s: CommentStatus): string {
  switch (s) {
    case 'new': return i18nT('待处理');
    case 'drafted': return i18nT('AI 已起草');
    case 'approved': return i18nT('已确认，待你发出');
    case 'sent': return i18nT('已发出');
    default: return i18nT('已跳过');
  }
}

/** 导出表的行（第一行表头）；单元格防注入由写表的地方做 */
export function exportRows(items: RichComment[], label: (p: string) => string, fmt: (ts?: number) => string): Array<Array<string | number>> {
  const rows: Array<Array<string | number>> = [[
    i18nT('平台'), i18nT('作品'), i18nT('评论人'), i18nT('层级'), i18nT('回复对象'), i18nT('地区'), i18nT('评论'), i18nT('时间'),
    i18nT('状态'), i18nT('回复'), i18nT('规则'), i18nT('读取时间'), i18nT('发出时间'),
  ]];
  for (const c of items) {
    rows.push([
      label(c.platform), c.workTitle || '', c.author, levelLabel(c.level), c.replyTo || '', c.region || '', c.text, c.time || '',
      statusText(c.status), c.final || c.draft || '', c.ruleName || '', fmt(c.fetchedAt), fmt(c.sentAt),
    ]);
  }
  return rows;
}
