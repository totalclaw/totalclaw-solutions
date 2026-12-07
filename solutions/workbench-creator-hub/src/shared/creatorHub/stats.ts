/**
 * 多平台内容运营工作台 · 统计（纯函数，主进程报表与渲染层看板共用，不 import electron / i18n）。
 * 输入都是本机已存的数据；没有的数字一律 null，不估算、不补零冒充。
 */
import { accountKey } from './accounts';
import type { CreatorPlatformId } from './platforms';
import type { AccountStatus, CreatorHubBoot, CreatorWork, FollowerSnapshot, PlatformWorks } from './types';

const DAY = 24 * 3_600_000;

export function localDay(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 最近 n 天（含今天）的本地日期，旧 → 新 */
export function lastDays(n: number, now: number): string[] {
  const out: string[] = [];
  const base = new Date(now);
  base.setHours(12, 0, 0, 0);
  for (let i = n - 1; i >= 0; i -= 1) out.push(localDay(base.getTime() - i * DAY));
  return out;
}

export interface DailyPoint {
  date: string;
  /** 监控新出现的内容条数 */
  captured: number;
  /** 新读到的评论条数 */
  comments: number;
  /** 准备发布的平台次数 */
  published: number;
  /** 保存的本账号作品 */
  downloads: number;
}

type ActivityLike = Pick<CreatorHubBoot, 'monitors' | 'comments' | 'publishes' | 'downloads'>;

/** 近 n 天每日：采集（监控新内容 + 新评论）与发布趋势 */
export function dailySeries(b: ActivityLike, days: number, now: number, platform?: CreatorPlatformId | 'all'): DailyPoint[] {
  const keys = lastDays(days, now);
  const map = new Map(keys.map((d) => [d, { date: d, captured: 0, comments: 0, published: 0, downloads: 0 } as DailyPoint]));
  const pick = (p?: string) => !platform || platform === 'all' || p === platform;
  for (const m of b.monitors) {
    if (!pick(m.platform)) continue;
    for (const r of m.runs) {
      const pt = map.get(localDay(r.at));
      if (pt) pt.captured += r.newCount;
    }
  }
  for (const c of b.comments) {
    if (!pick(c.platform)) continue;
    const pt = map.get(localDay(c.fetchedAt));
    if (pt) pt.comments += 1;
  }
  for (const p of b.publishes) {
    const n = p.platforms.filter((x) => pick(x.id)).length;
    const pt = map.get(localDay(p.at));
    if (pt) pt.published += n;
  }
  for (const d of b.downloads) {
    if (!pick(d.platform) || d.state !== 'done') continue;
    const pt = map.get(localDay(d.at));
    if (pt) pt.downloads += 1;
  }
  return keys.map((k) => map.get(k)!);
}

/**
 * 某个账号的粉丝趋势（近 n 天，没读过的日子是 null）。key = 账号 id；默认账号的 id 就是平台 id，
 * 所以传平台 id = 这个平台默认账号的趋势（同平台后加的账号各有各的，不混在一起）。
 */
export function followerSeries(snaps: FollowerSnapshot[], platform: CreatorPlatformId | string, days: number, now: number): Array<{ date: string; followers: number | null }> {
  const by = new Map(snaps.filter((s) => (s.accountId || s.platform) === platform).map((s) => [s.date, s.followers]));
  return lastDays(days, now).map((date) => ({ date, followers: by.has(date) ? (by.get(date) ?? null) : null }));
}

/** 粉丝净增：区间内最早与最晚一次读数之差；不足两次读数返回 null */
export function followerDelta(snaps: FollowerSnapshot[], platform: CreatorPlatformId | string, days: number, now: number): number | null {
  const pts = followerSeries(snaps, platform, days, now).filter((p) => typeof p.followers === 'number') as Array<{ date: string; followers: number }>;
  if (pts.length < 2) return null;
  return pts[pts.length - 1].followers - pts[0].followers;
}

/** 工作概览「平台态势」按账号看时，一个账号的一行。数字只来自本机已存的数据，没读到的是 null（不按 0 算）。 */
export interface AccountStat {
  /** 账号 id（默认账号的 id 就是平台 id） */
  accountId: string;
  platform: CreatorPlatformId;
  status: AccountStatus;
  followers: number | null;
  /** 近 7 天粉丝净增；快照不足两天 → null */
  delta: number | null;
  works: number;
  /** 用这个账号在看的监控（不含已暂停的） */
  monitors: number;
  /** 今日入库：这个账号的监控今天新抓到的 + 今天读到的这个账号的评论 */
  today: number;
  /** 风控（没有 → null） */
  risk: { needsManual: boolean; cooldownUntil?: number } | null;
}

/**
 * 一个账号的态势。监控 / 评论按「归哪个账号」分（没写 accountId 的是这个平台的默认账号），
 * 所以同一平台各账号的监控数、今日入库加起来 = 平台合计（指向已删除账号的记录除外）。
 */
export function accountStat(b: CreatorHubBoot, platform: CreatorPlatformId, accountId: string, now: number): AccountStat {
  const day = localDay(now);
  const mine = (x: { platform?: string; accountId?: string }): boolean => x.platform === platform && accountKey(x) === accountId;
  const followers = b.profiles[accountId]?.metrics.followers;
  const risk = b.risk[accountId];
  const status = b.accounts[accountId]?.status;
  const monitors = b.monitors.filter(mine);
  return {
    accountId,
    platform,
    status: status === 'logged_in' || status === 'logged_out' ? status : 'unknown',
    followers: typeof followers === 'number' ? followers : null,
    delta: followerDelta(b.followerSnapshots, accountId, 7, now),
    works: b.works[accountId]?.items.length || 0,
    monitors: monitors.filter((m) => !m.pausedReason).length,
    today: monitors.reduce((n, m) => n + m.runs.filter((r) => localDay(r.at) === day).reduce((k, r) => k + r.newCount, 0), 0)
      + b.comments.filter((c) => mine(c) && localDay(c.fetchedAt) === day).length,
    risk: risk && risk.level > 0 ? { needsManual: !!risk.needsManual, cooldownUntil: risk.cooldownUntil } : null,
  };
}

function sumMetric(items: CreatorWork[], key: 'plays' | 'likes' | 'comments' | 'shares'): number | null {
  let any = false;
  let total = 0;
  for (const it of items) {
    const v = it.metrics[key];
    if (typeof v === 'number') { any = true; total += v; }
  }
  return any ? total : null;
}

export interface RankRow {
  platform: CreatorPlatformId;
  /** 账号 id（默认账号 = 平台 id） */
  accountId: string;
  followers: number | null;
  works: number;
  plays: number | null;
  likes: number | null;
  comments: number | null;
  fetchedAt?: number;
}

/** 全矩阵账号对比（每个账号一行；works / profiles 按账号 id 存，默认账号 = 平台 id），按 key 降序，null 排最后 */
export function ranking(
  b: Pick<CreatorHubBoot, 'platforms' | 'works' | 'profiles'>,
  key: 'followers' | 'plays' | 'likes' | 'works' = 'plays',
): RankRow[] {
  const known = new Set(b.platforms.map((p) => p.id as string));
  const platformOf = (k: string): string => b.works[k]?.platform || b.profiles[k]?.platform || k;
  const keys = [...new Set([...Object.keys(b.works), ...Object.keys(b.profiles)])].filter((k) => known.has(platformOf(k)));
  const order = (k: string) => b.platforms.findIndex((p) => p.id === platformOf(k));
  keys.sort((x, y) => order(x) - order(y) || Number(x !== platformOf(x)) - Number(y !== platformOf(y)) || x.localeCompare(y));
  const rows: RankRow[] = keys
    .map((k) => {
      const w: PlatformWorks | undefined = b.works[k];
      const items = w?.items || [];
      return {
        platform: platformOf(k) as CreatorPlatformId,
        accountId: k,
        followers: b.profiles[k]?.metrics.followers ?? null,
        works: items.length,
        plays: sumMetric(items, 'plays'),
        likes: sumMetric(items, 'likes'),
        comments: sumMetric(items, 'comments'),
        ...(w ? { fetchedAt: w.fetchedAt } : {}),
      };
    });
  const val = (r: RankRow) => (key === 'works' ? r.works : r[key]);
  return rows.sort((a, b2) => {
    const x = val(a);
    const y = val(b2);
    if (x === null && y === null) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    return y - x;
  });
}

/**
 * 页面上的发布时间 → 时间戳（尽力解析，解析不了返回 null，不猜）。
 * 认：2026-11-30 12:00 / 2026/11/30 / 11-30 / 11月30日 / 3小时前 / 2天前 / 昨天 / 刚刚 / 3h ago / 2 days ago。
 */
export function parsePublishedAt(raw: string | undefined, fetchedAt: number): number | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  const rel = /(\d+)\s*(分钟|分|小时|时|天|周|minutes?|mins?|hours?|hrs?|h|days?|d|weeks?|w)\s*(前|ago)/i.exec(s);
  if (rel) {
    const n = Number(rel[1]);
    const u = rel[2].toLowerCase();
    const ms = /^(分钟|分|minutes?|mins?)$/.test(u) ? 60_000 : /^(小时|时|hours?|hrs?|h)$/.test(u) ? 3_600_000 : /^(周|weeks?|w)$/.test(u) ? 7 * DAY : DAY;
    return fetchedAt - n * ms;
  }
  if (/刚刚|just now/i.test(s)) return fetchedAt;
  if (/昨天|yesterday/i.test(s)) return fetchedAt - DAY;
  const full = /(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?/.exec(s);
  if (full) {
    const d = new Date(Number(full[1]), Number(full[2]) - 1, Number(full[3]), Number(full[4] || 0), Number(full[5] || 0));
    return Number.isNaN(d.getTime()) ? null : d.getTime();
  }
  const md = /(?:^|\D)(\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?(?!\d)/.exec(s);
  if (md) {
    const ref = new Date(fetchedAt);
    const d = new Date(ref.getFullYear(), Number(md[1]) - 1, Number(md[2]), Number(md[3] || 0), Number(md[4] || 0));
    if (d.getTime() > fetchedAt + DAY) d.setFullYear(d.getFullYear() - 1);
    return Number.isNaN(d.getTime()) ? null : d.getTime();
  }
  return null;
}

/** 作品状态里表示「出问题了」的词（页面原文） */
export const BAD_STATUS = /违规|下架|不通过|未通过|审核失败|已删除|被删除|屏蔽|限流|仅自己可见|私密|removed|rejected|violat|restricted|taken down|blocked|private|only me/i;

export interface HealthIssue {
  platform: CreatorPlatformId;
  workId: string;
  title: string;
  kind: 'zero_play' | 'status';
  detail: string;
  url?: string;
}

/** 作品健康：发布满 N 小时仍 0 播放；页面状态写着违规 / 下架 / 仅自己可见等 */
export function healthIssues(works: Record<string, PlatformWorks>, zeroPlayHours: number, now: number): HealthIssue[] {
  const out: HealthIssue[] = [];
  for (const w of Object.values(works)) {
    for (const it of w.items) {
      if (it.status && BAD_STATUS.test(it.status)) {
        out.push({ platform: it.platform, workId: it.id, title: it.title, kind: 'status', detail: it.status, ...(it.url ? { url: it.url } : {}) });
        continue;
      }
      if (it.metrics.plays !== 0) continue;
      const at = parsePublishedAt(it.publishedAt, it.fetchedAt);
      if (at !== null && now - at >= zeroPlayHours * 3_600_000) {
        out.push({ platform: it.platform, workId: it.id, title: it.title, kind: 'zero_play', detail: it.publishedAt || '', ...(it.url ? { url: it.url } : {}) });
      }
    }
  }
  return out;
}

export interface AlertCounts {
  loginInvalid: number;
  riskCooling: number;
  riskManual: number;
  pendingComments: number;
  approvedComments: number;
  tasksFailed: number;
  tasksWaiting: number;
  publishReview: number;
  zeroPlay: number;
  badStatus: number;
  monitorsPaused: number;
}

export function alertCounts(b: CreatorHubBoot, zeroPlayHours: number, now: number, platform?: CreatorPlatformId | 'all'): AlertCounts {
  const pick = (p?: string) => !platform || platform === 'all' || p === platform;
  const risks = Object.values(b.risk).filter((r) => pick(r.platform) && r.level > 0);
  const issues = healthIssues(b.works, zeroPlayHours, now).filter((i) => pick(i.platform));
  return {
    // 按账号数（同平台多个账号各算各的）
    loginInvalid: Object.values(b.accounts).filter((a) => pick(a.platform) && a.status === 'logged_out').length,
    riskCooling: risks.filter((r) => !r.needsManual && (r.cooldownUntil || 0) > now).length,
    riskManual: risks.filter((r) => r.needsManual).length,
    pendingComments: b.comments.filter((c) => pick(c.platform) && (c.status === 'new' || c.status === 'drafted')).length,
    approvedComments: b.comments.filter((c) => pick(c.platform) && c.status === 'approved').length,
    tasksFailed: b.tasks.filter((t) => pick(t.platform) && t.state === 'failed' && now - (t.finishedAt || t.createdAt) < DAY).length,
    tasksWaiting: b.tasks.filter((t) => pick(t.platform) && (t.state === 'waiting' || t.state === 'queued')).length,
    publishReview: b.publishes.reduce((n, p) => n + p.platforms.filter((x) => pick(x.id) && x.state === 'handback').length, 0),
    zeroPlay: issues.filter((i) => i.kind === 'zero_play').length,
    badStatus: issues.filter((i) => i.kind === 'status').length,
    monitorsPaused: b.monitors.filter((m) => pick(m.platform) && !!m.pausedReason).length,
  };
}
