/**
 * AI 助手 · 证据包（纯函数）：只用本机已存的数据，按平台视角收窄、脱敏后整理成几段紧凑 JSON 给模型。
 *
 * 原则（docs/creator-hub-gap-review.md Y01/Y02：数据问答只用本机数据）：
 *   - 不访问平台、不读浏览器；读的是本工作台自己的 creator-hub/*.json（只读）；
 *   - 评论只给统计数字，不给评论人昵称和评论原文；监控只给条目标题，不给作者；
 *   - 通知渠道（地址 / 密钥）、读页面频率闸门、本机文件路径一律不进；网址去掉查询串；
 *   - 需要的差值 / 合计 / 排名在这里算好放进去 —— 模型被要求不自己算新数字，答复里的每个数字都要能在证据里找到。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { CREATOR_PLATFORM_IDS, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type {
  AccountMeta, AccountProfile, AuditEntry, CreatorAccount, CreatorComment, CreatorHubSettings, DownloadRecord, FollowerSnapshot,
  HubTask, MonitorTarget, PersonaGroup, PlatformRisk, PlatformWorks, PublishRecord, WorksSnapshot,
} from '../../../../shared/creatorHub/types';
import { NOTIFY_EVENTS } from '../../../../shared/creatorHub/types';
import { DEFAULT_QUIET, SCENARIOS, inQuietHours, normalizeQuiet, scenarioOf } from '../../../../shared/creatorHub/risk';
import { followerDelta, followerSeries, healthIssues, localDay } from '../../../../shared/creatorHub/stats';
import { clip, redactText, scrub, stripUrl } from './privacy';
import type { AssistantMode, AssistantScope, EvidenceItem } from './types';

const DIR = 'creator-hub';
export const HUB_FILES = {
  state: `${DIR}/state.json`,
  works: `${DIR}/works.json`,
  comments: `${DIR}/comments.json`,
  monitors: `${DIR}/monitors.json`,
  activity: `${DIR}/activity.json`,
  tasks: `${DIR}/tasks.json`,
  transcripts: `${DIR}/transcripts.json`,
} as const;

/** 证据总字数上限（模型一次读得完、也不会把整个本机数据都发出去） */
export const PACK_BUDGET = 22_000;
const SECTION_CAP = 3_600;

export interface TranscriptLite {
  id: string;
  title: string;
  platform?: string;
  status: string;
  createdAt: number;
}

/** 本机数据（只读视图；文件坏了 / 不存在就是空的） */
export interface HubData {
  accounts: Record<string, CreatorAccount>;
  meta: Record<string, AccountMeta>;
  groups: PersonaGroup[];
  profiles: Record<string, AccountProfile>;
  followerSnapshots: FollowerSnapshot[];
  risk: Record<string, PlatformRisk>;
  settings: CreatorHubSettings;
  audit: AuditEntry[];
  works: Record<string, PlatformWorks>;
  worksSnapshots: WorksSnapshot[];
  comments: CreatorComment[];
  monitors: MonitorTarget[];
  publishes: PublishRecord[];
  downloads: DownloadRecord[];
  tasks: HubTask[];
  transcripts: TranscriptLite[];
}

const obj = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {});
const arr = (v: unknown): any[] => (Array.isArray(v) ? v : []);

export function loadHubData(read: <T>(rel: string, fallback: T) => T): HubData {
  const safe = (rel: string): Record<string, any> => {
    try { return obj(read<unknown>(rel, {})); } catch { return {}; }
  };
  const s = safe(HUB_FILES.state);
  const w = safe(HUB_FILES.works);
  const a = safe(HUB_FILES.activity);
  const tr = safe(HUB_FILES.transcripts);
  return {
    accounts: obj(s.accounts),
    meta: obj(s.meta),
    groups: arr(s.groups),
    profiles: obj(s.profiles),
    followerSnapshots: arr(s.followerSnapshots),
    risk: obj(s.risk),
    settings: obj(s.settings) as CreatorHubSettings,
    audit: arr(s.audit),
    works: obj(w.byPlatform),
    worksSnapshots: arr(w.snapshots),
    comments: arr(safe(HUB_FILES.comments).items),
    monitors: arr(safe(HUB_FILES.monitors).items),
    publishes: arr(a.publishes),
    downloads: arr(a.downloads),
    tasks: arr(safe(HUB_FILES.tasks).items),
    transcripts: arr(tr.items)
      .filter((x) => x && typeof x === 'object')
      .map((x: any) => ({ id: String(x.id || ''), title: String(x.title || ''), ...(x.platform ? { platform: String(x.platform) } : {}), status: String(x.status || ''), createdAt: Number(x.createdAt) || 0 })),
  };
}

/** 本地时间「YYYY-MM-DD HH:mm」（证据与答复里都用这一种写法，方便回核） */
export function fmtAt(ts: number | undefined | null): string | null {
  if (!ts || !Number.isFinite(ts)) return null;
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${localDay(ts)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function inScope(scope: AssistantScope, p: unknown): boolean {
  return scope === 'all' || p === scope;
}

function scopePlatforms(scope: AssistantScope): CreatorPlatformId[] {
  return scope === 'all' ? [...CREATOR_PLATFORM_IDS] : [scope];
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function sum(items: Array<{ metrics: Record<string, unknown> }>, key: string): number | null {
  let any = false;
  let t = 0;
  for (const it of items) {
    const v = it?.metrics?.[key];
    if (typeof v === 'number' && Number.isFinite(v)) { any = true; t += v; }
  }
  return any ? t : null;
}

/** 一段证据：列表长度从 n 往下减半，直到 JSON 不超过上限 */
function section(id: string, label: string, build: (n: number) => unknown, n0: number, cap = SECTION_CAP): EvidenceItem {
  let n = n0;
  let text = JSON.stringify(scrub(build(n)));
  let truncated = false;
  while (text.length > cap && n > 1) {
    n = Math.max(1, Math.floor(n / 2));
    text = JSON.stringify(scrub(build(n)));
    truncated = true;
  }
  if (text.length > cap) {
    text = `${text.slice(0, cap)}…`;
    truncated = true;
  }
  return { id, label, text, ...(truncated ? { truncated: true } : {}) };
}

const scenarioInfo = (settings: CreatorHubSettings) => {
  const id = scenarioOf(settings.scenario);
  const sc = SCENARIOS[id];
  return { id, sc };
};

function quietNow(settings: CreatorHubSettings, now: number): boolean {
  const { sc } = scenarioInfo(settings);
  const q = normalizeQuiet(settings.quietHours ?? DEFAULT_QUIET);
  return inQuietHours(sc.forceQuiet ? { ...q, enabled: true } : q, new Date(now));
}

function taskRow(t: HubTask) {
  return {
    id: t.id, type: t.type, platform: t.platform ?? null, title: clip(t.title, 60), state: t.state, trigger: t.trigger,
    ...(t.waitReason ? { waitReason: clip(t.waitReason, 120) } : {}),
    ...(t.waitUntil ? { waitUntil: fmtAt(t.waitUntil) } : {}),
    ...(t.stage ? { stage: clip(t.stage, 60) } : {}),
    ...(t.error ? { error: clip(t.error, 200) } : {}),
    ...(t.note ? { note: clip(t.note, 120) } : {}),
    created: fmtAt(t.createdAt), ...(t.startedAt ? { started: fmtAt(t.startedAt) } : {}), ...(t.finishedAt ? { finished: fmtAt(t.finishedAt) } : {}),
    ...(t.resumed ? { resumed: true } : {}),
  };
}

function riskRow(r: PlatformRisk, n: number) {
  return {
    platform: r.platform, level: r.level, ...(r.reason ? { reason: clip(r.reason, 80) } : {}),
    ...(r.since ? { since: fmtAt(r.since) } : {}), ...(r.cooldownUntil ? { cooldownUntil: fmtAt(r.cooldownUntil) } : {}),
    needsManual: !!r.needsManual,
    events: arr(r.events).slice(-n).reverse().map((e) => ({ at: fmtAt(e.at), kind: e.kind, detail: clip(e.detail, 80) })),
  };
}

function settingsBlock(settings: CreatorHubSettings, now: number) {
  const { id, sc } = scenarioInfo(settings);
  const q = normalizeQuiet(settings.quietHours ?? DEFAULT_QUIET);
  return {
    scenario: id,
    limits: { readGapSec: sc.readGapSec, monitorHourlyCap: sc.monitorHourlyCap, minIntervalHours: sc.minIntervalHours, cooldownLadderMin: sc.ladderMin, forceQuiet: sc.forceQuiet },
    quietHours: { enabled: q.enabled || sc.forceQuiet, start: q.start, end: q.end },
    quietNow: quietNow(settings, now),
    patrolHours: [0, 6, 12, 24].includes(Number(settings.patrolHours)) ? Number(settings.patrolHours) : 12,
    zeroPlayHours: Math.min(168, Math.max(1, Number(settings.zeroPlayHours) || 24)),
    worksScreens: Math.min(8, Math.max(1, Number(settings.worksScreens) || 3)),
    background: !!settings.background,
    notifyEvents: NOTIFY_EVENTS.filter((e) => settings.notifyEvents?.[e] !== false),
  };
}

export interface PackOptions {
  scope: AssistantScope;
  now: number;
  mode: AssistantMode;
  taskId?: string;
}

export interface EvidencePack {
  items: EvidenceItem[];
  chars: number;
}

/** 数据问答 / 工作流草稿用的证据包 */
export function buildDataPack(d: HubData, opts: PackOptions): EvidencePack {
  const { scope, now } = opts;
  const plats = scopePlatforms(scope);
  const groupName = new Map(d.groups.map((g) => [g.id, g.name]));
  const items: EvidenceItem[] = [];
  let n = 0;
  const nextId = () => `E${++n}`;

  // 概况
  const accountsIn = plats.map((p) => d.accounts[p]);
  const risks = Object.values(d.risk).filter((r) => r && inScope(scope, r.platform) && r.level > 0);
  items.push(section(nextId(), i18nT('概况'), () => ({
    scope, now: fmtAt(now), windowDays: [7, 30], platformsInScope: plats.length,
    loggedIn: accountsIn.filter((a) => a?.status === 'logged_in').length,
    loggedOut: accountsIn.filter((a) => a?.status === 'logged_out').length,
    notChecked: accountsIn.filter((a) => !a || a.status === 'unknown').length,
    riskCooling: risks.filter((r) => !r.needsManual && (r.cooldownUntil || 0) > now).length,
    riskManual: risks.filter((r) => r.needsManual).length,
    scenario: scenarioOf(d.settings.scenario),
    quietNow: quietNow(d.settings, now),
  }), 1));

  // 账号与资料（你本人的账号；昵称是你自己的）
  items.push(section(nextId(), i18nT('账号与资料'), () => plats.map((p) => {
    const a = d.accounts[p];
    const m = d.meta[p] || {};
    const pr = d.profiles[p];
    return {
      platform: p, login: a?.status || 'unknown',
      ...(a?.checkedAt ? { checked: fmtAt(a.checkedAt) } : {}),
      ...(a?.mainStatus ? { mainSiteLogin: a.mainStatus } : {}),
      ...(m.alias ? { alias: clip(m.alias, 30) } : {}),
      ...(m.tags?.length ? { tags: m.tags.slice(0, 8) } : {}),
      ...(m.groupId && groupName.has(m.groupId) ? { group: groupName.get(m.groupId) } : {}),
      ...(m.pinned ? { pinned: true } : {}),
      ...(pr ? {
        nickname: clip(pr.nickname || '', 40) || null,
        followers: pr.metrics?.followers ?? null, following: pr.metrics?.following ?? null,
        likesTotal: pr.metrics?.likesTotal ?? null, worksCount: pr.metrics?.worksCount ?? null,
        profileRead: fmtAt(pr.fetchedAt), ...(pr.unverified?.length ? { unverified: pr.unverified } : {}),
      } : {}),
    };
  }), 1));

  // 粉丝趋势（每天一条读数；差值 = 区间内最早与最晚一次读数之差）
  const fans = plats.map((p) => {
    const series = followerSeries(d.followerSnapshots, p, 30, now).filter((x) => typeof x.followers === 'number') as Array<{ date: string; followers: number }>;
    const latest = series.length ? series[series.length - 1] : null;
    const d7 = followerDelta(d.followerSnapshots, p, 7, now);
    const d30 = followerDelta(d.followerSnapshots, p, 30, now);
    const first7 = followerSeries(d.followerSnapshots, p, 7, now).find((x) => typeof x.followers === 'number')?.followers;
    return {
      platform: p, latestFollowers: latest?.followers ?? null, latestDate: latest?.date ?? null,
      delta7d: d7, delta30d: d30,
      delta7dPct: d7 !== null && typeof first7 === 'number' && first7 > 0 ? round1((d7 / first7) * 100) : null,
      readings: series,
    };
  }).filter((f) => f.readings.length);
  if (fans.length) {
    const rank = [...fans].filter((f) => f.delta7d !== null).sort((a, b) => (b.delta7d as number) - (a.delta7d as number)).map((f) => f.platform);
    const total = fans.reduce((t, f) => t + (f.latestFollowers || 0), 0);
    items.push(section(nextId(), i18nT('粉丝趋势'), (k) => ({
      note: 'delta = last reading minus first reading in the window; null = fewer than 2 readings',
      totalLatestFollowers: total, rankByDelta7d: rank,
      platforms: fans.map((f) => ({ ...f, readings: f.readings.slice(-k).map((r) => [r.date, r.followers]) })),
    }), 14));
  }

  // 本账号作品（已读到的列表；合计是这份列表里的合计，不是平台全部作品）
  const zeroH = Math.min(168, Math.max(1, Number(d.settings.zeroPlayHours) || 24));
  const issues = healthIssues(d.works, zeroH, now).filter((i) => inScope(scope, i.platform));
  const worksRows = plats.filter((p) => d.works[p]).map((p) => {
    const w = d.works[p];
    const list = arr(w.items);
    const plays = sum(list, 'plays');
    return {
      platform: p, read: fmtAt(w.fetchedAt), count: list.length,
      plays, likes: sum(list, 'likes'), comments: sum(list, 'comments'), shares: sum(list, 'shares'),
      avgPlays: plays !== null && list.length ? Math.round(plays / list.length) : null,
      zeroPlayIssues: issues.filter((i) => i.platform === p && i.kind === 'zero_play').length,
      statusIssues: issues.filter((i) => i.platform === p && i.kind === 'status').length,
      list,
    };
  });
  if (worksRows.length) {
    items.push(section(nextId(), i18nT('本账号作品'), (k) => ({
      note: 'sums are over the works list last read from your own creator console, not all-time platform totals',
      rankByPlays: [...worksRows].filter((r) => r.plays !== null).sort((a, b) => (b.plays as number) - (a.plays as number)).map((r) => r.platform),
      platforms: worksRows.map(({ list, ...r }) => ({
        ...r,
        top: [...list].sort((a, b) => (Number(b?.metrics?.plays) || 0) - (Number(a?.metrics?.plays) || 0)).slice(0, k).map((it) => ({
          title: clip(it.title, 40), ...(it.publishedAt ? { published: clip(it.publishedAt, 30) } : {}),
          plays: it.metrics?.plays ?? null, likes: it.metrics?.likes ?? null, comments: it.metrics?.comments ?? null,
          ...(it.status ? { status: clip(it.status, 20) } : {}),
        })),
      })),
    }), 5));
  }

  // 作品每日快照
  const snaps = d.worksSnapshots.filter((s) => s && inScope(scope, s.platform));
  if (snaps.length) {
    items.push(section(nextId(), i18nT('作品每日快照'), (k) => {
      const byP: Record<string, unknown[]> = {};
      for (const p of plats) {
        const rows = snaps.filter((s) => s.platform === p).sort((a, b) => a.date.localeCompare(b.date)).slice(-k);
        if (rows.length) byP[p] = rows.map((s) => [s.date, s.count, s.plays, s.likes, s.comments, s.shares]);
      }
      return { columns: ['date', 'works', 'plays', 'likes', 'comments', 'shares'], platforms: byP };
    }, 14));
  }

  // 评论：只给数字，不给评论人和评论原文
  const COMMENT_STATUSES: string[] = ['new', 'drafted', 'approved', 'sent', 'skipped'];
  const cms = d.comments.filter((c) => c && inScope(scope, c.platform));
  if (cms.length) {
    const since7 = now - 7 * 86_400_000;
    items.push(section(nextId(), i18nT('评论统计'), (k) => {
      const byPlatform: Record<string, Record<string, number>> = {};
      for (const c of cms) {
        const b = (byPlatform[c.platform] ||= { total: 0, new: 0, drafted: 0, approved: 0, sent: 0, skipped: 0, last7d: 0 });
        b.total += 1;
        if (COMMENT_STATUSES.includes(c.status)) b[c.status] += 1;
        if ((c.fetchedAt || 0) >= since7) b.last7d += 1;
      }
      const byWork = new Map<string, number>();
      for (const c of cms) if (c.workTitle) byWork.set(clip(c.workTitle, 30), (byWork.get(clip(c.workTitle, 30)) || 0) + 1);
      return {
        note: 'counts only; commenter names and comment texts are not included',
        total: cms.length, byPlatform,
        topWorksByComments: [...byWork.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([title, count]) => ({ title, count })),
      };
    }, 5));
  }

  // 监控：条目只给标题，不给作者
  const mons = d.monitors.filter((m) => m && inScope(scope, m.platform));
  if (mons.length) {
    const since7 = now - 7 * 86_400_000;
    items.push(section(nextId(), i18nT('关键词与主页监控'), (k) => ({
      count: mons.length,
      monitors: mons.slice(0, 20).map((m) => {
        const runs = arr(m.runs);
        const last = runs[runs.length - 1];
        return {
          id: m.id, platform: m.platform, kind: m.kind, query: m.kind === 'profile' ? stripUrl(m.query) : clip(m.query, 60),
          intervalHours: m.intervalHours, ...(m.lastRunAt ? { lastRun: fmtAt(m.lastRunAt) } : {}),
          ...(m.pausedReason ? { paused: clip(m.pausedReason, 100) } : {}),
          runs: runs.length, newItems7d: runs.filter((r) => r.at >= since7).reduce((t, r) => t + (Number(r.newCount) || 0), 0),
          ...(last ? { lastRunItems: last.count, lastRunNew: last.newCount, lastTitles: arr(last.items).slice(0, k).map((x) => clip(x.title, 40)) } : {}),
        };
      }),
    }), 5));
  }

  // 发布与下载（不含本机文件路径、不含正文）
  const pubs = d.publishes.filter((p) => p && arr(p.platforms).some((x) => inScope(scope, x.id)));
  const dls = d.downloads.filter((x) => x && inScope(scope, x.platform));
  if (pubs.length || dls.length) {
    items.push(section(nextId(), i18nT('发布与下载'), (k) => {
      const pubStates: Record<string, number> = {};
      for (const p of pubs) for (const x of p.platforms) if (inScope(scope, x.id)) pubStates[x.state] = (pubStates[x.state] || 0) + 1;
      const dl: Record<string, { done: number; failed: number }> = {};
      for (const x of dls) { const b = (dl[x.platform] ||= { done: 0, failed: 0 }); b[x.state === 'done' ? 'done' : 'failed'] += 1; }
      return {
        publishes: pubs.length, publishStates: pubStates,
        recentPublishes: pubs.slice(-k).reverse().map((p) => ({ at: fmtAt(p.at), title: clip(p.title, 40), platforms: p.platforms.filter((x) => inScope(scope, x.id)).map((x) => [x.id, x.state]) })),
        downloads: dl,
        recentDownloads: dls.slice(-k).reverse().map((x) => ({ at: fmtAt(x.at), platform: x.platform, title: clip(x.title, 40), state: x.state, ...(x.error ? { error: clip(x.error, 80) } : {}) })),
      };
    }, 10));
  }

  // 任务队列
  const tasks = d.tasks.filter((t) => t && (scope === 'all' || t.platform === scope));
  if (tasks.length) {
    items.push(section(nextId(), i18nT('任务队列'), (k) => {
      const byState: Record<string, number> = {};
      const byType: Record<string, number> = {};
      for (const t of tasks) { byState[t.state] = (byState[t.state] || 0) + 1; byType[t.type] = (byType[t.type] || 0) + 1; }
      return { total: tasks.length, byState, byType, recent: [...tasks].sort((a, b) => b.createdAt - a.createdAt).slice(0, k).map(taskRow) };
    }, 20));
  }

  // 风控
  const riskRows = plats.map((p) => d.risk[p]).filter((r): r is PlatformRisk => !!r && (r.level > 0 || arr(r.events).length > 0));
  if (riskRows.length) {
    items.push(section(nextId(), i18nT('风控状态'), (k) => riskRows.map((r) => riskRow(r, k)), 8));
  }

  // 设置（不含通知渠道）
  items.push(section(nextId(), i18nT('设置与频率限制'), () => settingsBlock(d.settings, now), 1));

  // 操作记录
  const audit = d.audit.filter((e) => e && (scope === 'all' || e.platform === scope));
  if (audit.length) {
    items.push(section(nextId(), i18nT('最近操作记录'), (k) => audit.slice(-k).reverse().map((e) => ({ at: fmtAt(e.at), kind: e.kind, ...(e.platform ? { platform: e.platform } : {}), detail: clip(redactText(e.detail), 100) })), 25));
  }

  // 文案提取（另一个功能区写的索引，只读统计）
  const trs = d.transcripts.filter((t) => scope === 'all' || t.platform === scope);
  if (trs.length) {
    items.push(section(nextId(), i18nT('文案提取'), (k) => {
      const byStatus: Record<string, number> = {};
      for (const t of trs) byStatus[t.status || 'unknown'] = (byStatus[t.status || 'unknown'] || 0) + 1;
      return { total: trs.length, byStatus, recent: [...trs].sort((a, b) => b.createdAt - a.createdAt).slice(0, k).map((t) => ({ title: clip(t.title, 40), platform: t.platform ?? null, status: t.status, created: fmtAt(t.createdAt) })) };
    }, 8));
  }

  return fitBudget(items);
}

// i18n-ignore：任务错误原文（宿主 / 平台的报错文字）的分类规则，按原样匹配
const TRIAGE: Array<[string, RegExp]> = [
  ['risk', /(验证|频繁|限频|冷却|风控|captcha|too many|rate limit|challenge|COOLING|RISK_MANUAL|PLATFORM_CHALLENGE)/i],
  ['quiet', /(休眠|QUIET|quiet hours)/i],
  ['login', /(未登录|登录|NOT_LOGGED_IN|NO_PROFILE|log ?in|sign ?in)/i],
  ['gap', /(TOO_SOON|秒内只读一次|每小时|上限|hourly)/i],
  ['network', /(ERR_[A-Z_]+|网络|超时|timeout|代理|proxy|VPN|没加载出来|EMPTY_PAGE)/i],
  ['model', /(模型|LLM_ERROR|LLM_FORMAT|model)/i],
  ['page', /(NOT_OWN_PAGE|不是你本账号的页面|BAD_URL|主页地址)/i],
];

export interface Triage {
  classification: string;
  basis: string;
  checks: string[];
}

/** 规则初判（只看任务里记下的错误 / 等待原因文字；不等于确认了根因） */
export function triageTask(t: HubTask): Triage {
  const text = `${t.error || ''} ${t.waitReason || ''} ${t.note || ''}`;
  const basis = i18nT('按任务里记下的错误 / 等待原因文字做的规则初判，不等于确认了根因');
  if (!text.trim()) {
    if (t.state === 'queued' || t.state === 'running' || t.state === 'waiting') {
      return { classification: 'in_progress', basis, checks: [i18nT('任务还没结束：先看它在等什么、预计什么时候开始'), i18nT('不要重复提交同一个任务，以免排出重复的读取')] };
    }
    return { classification: 'no_error_recorded', basis, checks: [i18nT('任务没有记下错误：到对应页面核对结果是否已经出来')] };
  }
  const hit = TRIAGE.find(([, re]) => re.test(text));
  const cls = hit ? hit[0] : 'other';
  const checks: Record<string, string[]> = {
    risk: [i18nT('平台出现了验证 / 限频：在风控中心看冷却到什么时候'), i18nT('在浏览器里由你本人完成平台的验证，等冷却结束后再读；不要换网络或换设备去绕开')],
    quiet: [i18nT('现在是夜间休眠时段：自动读取会等到休眠结束；急用可以手动触发')],
    login: [i18nT('到「平台账号」检测登录态，必要时在浏览器里重新登录你自己的账号')],
    gap: [i18nT('同一页面读得太勤被频率闸门挡下：按提示的时间后再试，或在设置里换更稳妥的方案')],
    network: [i18nT('检查本机网络；开着系统代理 / VPN 的，把这个平台的网址设为直连后再试')],
    model: [i18nT('模型通道出错，不是平台问题：检查模型设置后重试')],
    page: [i18nT('浏览器当前页面不是你本账号的页面：先打开创作者后台或你填写的本人主页再读')],
    other: [i18nT('看任务的错误原文与同一时间的操作记录，再决定是否重试')],
  };
  return { classification: cls, basis, checks: checks[cls] || checks.other };
}

/** 任务诊断用的证据包：任务本身 + 相关操作记录 + 风控 + 账号 + 设置 + 规则初判 */
export function buildTaskPack(d: HubData, opts: PackOptions): EvidencePack | null {
  const t = d.tasks.find((x) => x && x.id === opts.taskId);
  if (!t) return null;
  const { now } = opts;
  const items: EvidenceItem[] = [];
  let n = 0;
  const nextId = () => `E${++n}`;
  items.push(section(nextId(), i18nT('任务'), () => ({ ...taskRow(t), ...(t.ref ? { ref: t.ref } : {}), ...(t.estimateSec ? { estimateSec: t.estimateSec } : {}), ...(typeof t.progress === 'number' ? { progressPct: Math.round(t.progress * 100) } : {}) }), 1));

  const from = t.createdAt - 10 * 60_000;
  const to = (t.finishedAt || now) + 10 * 60_000;
  const related = d.audit.filter((e) => e && e.at >= from && e.at <= to && (!t.platform || !e.platform || e.platform === t.platform));
  items.push(section(nextId(), i18nT('任务前后的操作记录'), (k) => ({
    window: [fmtAt(from), fmtAt(to)], count: related.length,
    entries: related.slice(-k).map((e) => ({ at: fmtAt(e.at), kind: e.kind, ...(e.platform ? { platform: e.platform } : {}), detail: clip(redactText(e.detail), 120) })),
  }), 30));

  if (t.platform) {
    const r = d.risk[t.platform];
    items.push(section(nextId(), i18nT('这个平台的风控状态'), (k) => (r ? riskRow(r, k) : { platform: t.platform, level: 0, needsManual: false, events: [] }), 10));
    const a = d.accounts[t.platform];
    items.push(section(nextId(), i18nT('这个平台的账号'), () => ({
      platform: t.platform, login: a?.status || 'unknown', ...(a?.checkedAt ? { checked: fmtAt(a.checkedAt) } : {}),
      ...(a?.confirmedBy ? { confirmedBy: a.confirmedBy } : {}), ...(a?.note ? { note: clip(a.note, 160) } : {}),
      ...(a?.mainStatus ? { mainSiteLogin: a.mainStatus } : {}), ...(a?.profileUrl ? { ownProfile: stripUrl(a.profileUrl) } : {}),
    }), 1));
  }
  items.push(section(nextId(), i18nT('设置与频率限制'), () => settingsBlock(d.settings, now), 1));
  items.push(section(nextId(), i18nT('规则初判'), () => triageTask(t), 1));
  const peers = d.tasks.filter((x) => x && x.id !== t.id && x.platform === t.platform).sort((a, b) => b.createdAt - a.createdAt);
  if (peers.length) {
    items.push(section(nextId(), i18nT('同平台最近的其它任务'), (k) => peers.slice(0, k).map(taskRow), 10));
  }
  return fitBudget(items);
}

function fitBudget(items: EvidenceItem[]): EvidencePack {
  let chars = 0;
  const out: EvidenceItem[] = [];
  for (const it of items) {
    if (chars + it.text.length > PACK_BUDGET) {
      const room = PACK_BUDGET - chars;
      if (room > 400) {
        out.push({ ...it, text: `${it.text.slice(0, room)}…`, truncated: true });
        chars += room;
      }
      break;
    }
    out.push(it);
    chars += it.text.length;
  }
  return { items: out, chars };
}

/** 证据拼成给模型读的一块文字 */
export function packText(items: EvidenceItem[]): string {
  return items.map((it) => `[${it.id}] ${it.label}${it.truncated ? ' (truncated)' : ''}\n${it.text}`).join('\n\n');
}
