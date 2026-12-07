/**
 * 多平台内容运营工作台 · 主进程业务（账号状态 / 作品与数据 / 评论回复 / 监控 / 发布记录 / 作品下载）。
 *
 * 分工：渲染层负责浏览器里的读页面（用户本人已登录的内置浏览器 / 外部 Chrome），这里负责
 *   ① 频率闸门（读页面之前先来这里领许可）、② 风控迹象一律停、③ 模型整理 + 原文核对、④ 本机存储与操作留痕。
 * 数据全在本机账号目录 creator-hub/（JSON，原子写），不上传。
 *
 * 合规边界（docs/creator-hub-workbench.md 第 2 节）在这里落成代码的部分：
 *   - 只读页面上正常可见的文字；同一平台同类页面 READ_GAP_SEC 秒内只读一次；
 *   - 监控：同一条 30 分钟内最多手动查一次、自动间隔不少于 6 小时、全部监控每小时合计不超过 6 次、同一时刻只跑一条；
 *     出错就暂停这一条，平台出现验证 / 限频提示就暂停这个平台的全部监控，要人点「恢复」；
 *   - 回复：只起草，人确认（approved）之后才能标记「已发出」，发出这个动作由人在平台页面上完成；
 *   - 下载：只认「本账号作品」列表里的作品，且只在平台播放器是普通视频地址时用你自己的登录会话保存。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { join } from 'node:path';
import { CREATOR_PLATFORMS, commentsPrefix, isCreatorPlatformId, samePage, searchUrl, urlBelongsToPlatform, urlHasPrefix, type CreatorPlatformDef, type CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type {
  AccountMeta, AccountProfile, AccountStatus, AuditEntry, CommentStatus, CreatorAccount, CreatorComment, CreatorHubBoot,
  CreatorHubSettings, DownloadRecord, FollowerSnapshot, HubTask, MonitorInterval, MonitorKind, MonitorTarget, NotifyChannel,
  NotifyEventKind, NotifyLogEntry, PageCapture, PersonaGroup, PlatformRisk, PlatformWorks, PublishPlatformState,
  PublishRecord, TaskState, WorksSnapshot,
} from '../../../shared/creatorHub/types';
import { NOTIFY_EVENTS, PROFILE_METRIC_KEYS, normalizeDownloadOptions } from '../../../shared/creatorHub/types';
import {
  DEFAULT_QUIET, SCENARIOS, emptyRisk, inQuietHours, normalizeQuiet, quietEndsAt, riskGate, riskManualClear, riskManualProbe,
  riskProbeOk, scenarioOf, tripRisk,
} from '../../../shared/creatorHub/risk';
import { healthIssues } from '../../../shared/creatorHub/stats';
import {
  MAX_ACCOUNTS_PER_PLATFORM, MULTI_ACCOUNT_MIN_APP, accountKey, accountList, accountNickname, accountsOf, browserProfileOf, isDefaultAccountId,
  newAccountIds, normalizeAccounts, platformOfAccountId,
} from '../../../shared/creatorHub/accounts';
import {
  CreatorHubError, DATA_DIR, platformLabel, type DownloadRequest, type HubCore, type HubEvent, type HubIo, type ReadTrigger,
} from './core';
import { DEDUPE_MS, MAX_LOG, maskChannel, validateChannel, type NotifyMessage } from './notify';
export { CreatorHubError, DATA_DIR, platformLabel };
export type { DownloadRequest, HubIo };
import {
  captionPrompt, compactText, csvCell, detectLogin, detectRisk, localDate, mergeScreenWork, monitorPrompt,
  parseJsonLoose, tidyText, replyPrompt, stableId, verifyMonitorItems,
} from './extract';
import { assertNotLoginPage, extractComments, extractProfile, extractWorks, hasApiData, loginVerdict, readRisk } from './readers';
import { userFacingError } from '../../utils/userFacingError';

const F = {
  state: `${DATA_DIR}/state.json`,
  tasks: `${DATA_DIR}/tasks.json`,
  works: `${DATA_DIR}/works.json`,
  comments: `${DATA_DIR}/comments.json`,
  monitors: `${DATA_DIR}/monitors.json`,
  activity: `${DATA_DIR}/activity.json`,
};

/** 同一平台同类页面（作品 / 评论）两次读取的最小间隔（默认「稳妥」方案；实际以 SCENARIOS 为准） */
export const READ_GAP_SEC = 60;
/** 同一条监控两次手动查看的最小间隔 */
export const MONITOR_MANUAL_GAP_MIN = 30;
/** 全部监控每小时合计最多查几次 */
export const MONITOR_HOURLY_CAP = 6;
export const MAX_MONITORS = 20;
const MONITOR_INTERVALS: readonly MonitorInterval[] = [0, 1, 3, 6, 12, 24];
/** 一次监控读取的锁：渲染层崩了也不会永远占着 */
const MONITOR_LOCK_MS = 3 * 60_000;
const MAX_COMMENTS = 600;
const MAX_AUDIT = 300;
const MAX_RUNS_PER_MONITOR = 20;
const MAX_SNAPSHOT_DAYS = 180;
const MAX_TASKS = 300;
/** 读本账号作品：一批最多收多少条（多屏合并后） */
export const MAX_WORKS = 300;
const MAX_GROUPS = 30;
const MAX_TAGS = 8;

export interface HubDeps {
  io: HubIo;
  /** 一问一答调用模型，返回原文 */
  llm: (module: string, prompt: string, timeoutMs?: number) => Promise<string>;
  now?: () => number;
  /** 平台清单（E2E 时换成本机假页面） */
  platforms?: () => CreatorPlatformDef[];
  /** 用当前账号的内置浏览器会话保存一个媒体地址 */
  download?: (req: DownloadRequest) => Promise<{ path: string; bytes: number }>;
  writeText?: (absPath: string, text: string) => void;
  /** 发通知到所有启用的渠道（ipc 层注入：fetch + 桌面通知） */
  sendNotify?: (channels: NotifyChannel[], msg: NotifyMessage) => Promise<NotifyLogEntry>;
  /** 本机加密（safeStorage）；没有就明文存在本机账号目录 */
  seal?: { seal(plain: string): string; open(sealed: string): string };
  appVersion?: string;
  /** 目录里有没有「base」或「base.扩展名」的文件（下载「同名跳过」用） */
  baseExists?: (dir: string, base: string) => boolean;
  /** E2E：通知渠道允许回环地址 */
  allowLoopbackNotify?: boolean;
}

interface StateFile {
  accounts: Record<string, CreatorAccount>;
  settings: CreatorHubSettings;
  audit: AuditEntry[];
  /** 读页面频率闸门：key → 上次放行时刻 */
  guards: Record<string, number>;
  /** 最近一小时内监控放行的时刻（每小时合计上限）：默认浏览器分区（各平台默认账号与没指定账号的监控） */
  monitorLog: number[];
  /** 同上，按独立浏览器档案（同平台后加的账号）各一份：两个账号不共用一份上限 */
  monitorLogs: Record<string, number[]>;
  meta: Record<string, AccountMeta>;
  groups: PersonaGroup[];
  profiles: Record<string, AccountProfile>;
  followerSnapshots: FollowerSnapshot[];
  risk: Record<string, PlatformRisk>;
  notifyChannels: NotifyChannel[];
  notifyLog: NotifyLogEntry[];
  /** 通知去重：事件键 → 上次发出时刻 */
  notifyLast: Record<string, number>;
}
interface TasksFile { items: HubTask[] }
interface WorksFile { byPlatform: Record<string, PlatformWorks>; snapshots: WorksSnapshot[] }
interface CommentsFile { items: CreatorComment[] }
interface MonitorsFile { items: MonitorTarget[] }
interface ActivityFile { publishes: PublishRecord[]; downloads: DownloadRecord[] }

const DESKTOP_CHANNEL: NotifyChannel = { id: 'desktop', kind: 'desktop', name: '', enabled: true };
const SEALED = /^sealed:/;

function safeFileName(s: string): string {
  return String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'work';
}

export class CreatorHubService implements HubCore {
  /** 一次监控读取的锁，按浏览器身份（'' = 默认分区；后加的账号各一把） */
  private monitorLocks = new Map<string, { id: string; until: number }>();
  readonly io: HubIo;
  readonly writeText?: HubDeps['writeText'];
  readonly download?: HubDeps['download'];

  constructor(private readonly deps: HubDeps) {
    this.io = deps.io;
    this.writeText = deps.writeText;
    this.download = deps.download;
  }

  now(): number {
    return this.deps.now ? this.deps.now() : Date.now();
  }

  platforms(): CreatorPlatformDef[] {
    return this.deps.platforms ? this.deps.platforms() : CREATOR_PLATFORMS.map((p) => ({ ...p }));
  }

  def(platform: unknown): CreatorPlatformDef {
    if (!isCreatorPlatformId(platform)) throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(platform) }));
    const d = this.platforms().find((p) => p.id === platform);
    if (!d) throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(platform) }));
    return d;
  }

  // ── 存储 ──────────────────────────────────────────────

  private state(): StateFile {
    const s = this.deps.io.read<Partial<StateFile>>(F.state, {});
    return {
      // 旧版本 { 平台: 账号 } 原样成为各平台的默认账号（见 shared/creatorHub/accounts.ts normalizeAccounts）
      accounts: normalizeAccounts(s.accounts),
      settings: s.settings && typeof s.settings === 'object' ? s.settings : {},
      audit: Array.isArray(s.audit) ? s.audit : [],
      guards: s.guards && typeof s.guards === 'object' ? s.guards : {},
      monitorLog: Array.isArray(s.monitorLog) ? s.monitorLog : [],
      monitorLogs: s.monitorLogs && typeof s.monitorLogs === 'object' ? s.monitorLogs : {},
      meta: s.meta && typeof s.meta === 'object' ? s.meta : {},
      groups: Array.isArray(s.groups) ? s.groups : [],
      profiles: s.profiles && typeof s.profiles === 'object' ? s.profiles : {},
      followerSnapshots: Array.isArray(s.followerSnapshots) ? s.followerSnapshots : [],
      risk: s.risk && typeof s.risk === 'object' ? s.risk : {},
      notifyChannels: Array.isArray(s.notifyChannels) && s.notifyChannels.length ? s.notifyChannels : [{ ...DESKTOP_CHANNEL }],
      notifyLog: Array.isArray(s.notifyLog) ? s.notifyLog : [],
      notifyLast: s.notifyLast && typeof s.notifyLast === 'object' ? s.notifyLast : {},
    };
  }
  private saveState(s: StateFile): void {
    s.audit = s.audit.slice(-MAX_AUDIT);
    this.deps.io.write(F.state, s);
  }
  private works(): WorksFile {
    const w = this.deps.io.read<Partial<WorksFile>>(F.works, {});
    return { byPlatform: w.byPlatform && typeof w.byPlatform === 'object' ? w.byPlatform : {}, snapshots: Array.isArray(w.snapshots) ? w.snapshots : [] };
  }
  private comments(): CommentsFile {
    const c = this.deps.io.read<Partial<CommentsFile>>(F.comments, {});
    return { items: Array.isArray(c.items) ? c.items : [] };
  }
  private monitors(): MonitorsFile {
    const m = this.deps.io.read<Partial<MonitorsFile>>(F.monitors, {});
    return { items: Array.isArray(m.items) ? m.items : [] };
  }
  private activity(): ActivityFile {
    const a = this.deps.io.read<Partial<ActivityFile>>(F.activity, {});
    return { publishes: Array.isArray(a.publishes) ? a.publishes : [], downloads: Array.isArray(a.downloads) ? a.downloads : [] };
  }

  audit(kind: string, detail: string, platform?: CreatorPlatformId, accountId?: string): void {
    const s = this.state();
    s.audit.push({ at: this.now(), kind, detail, ...(platform ? { platform } : {}), ...extraAccount(accountId) });
    this.saveState(s);
  }

  /** 操作审计全量（最多 300 条，新的在前） */
  auditList(): AuditEntry[] {
    return [...this.state().audit].reverse();
  }

  /** 诊断面板「清理」：删掉 N 天前的操作记录与已结束的任务（进行中 / 等待 / 待核对的不动） */
  pruneHistory(days: unknown): { audit: number; tasks: number } {
    const d = Math.min(365, Math.max(0, Math.round(Number(days) || 0)));
    const cut = this.now() - d * 24 * 3_600_000;
    const s = this.state();
    const a0 = s.audit.length;
    s.audit = s.audit.filter((x) => x.at >= cut);
    const removedAudit = a0 - s.audit.length;
    s.audit.push({ at: this.now(), kind: 'diag.clear', detail: i18nT('清理 {n} 天前的记录：操作 {a} 条', { n: d, a: removedAudit }) });
    this.saveState(s);
    const t = this.tasks();
    const t0 = t.items.length;
    t.items = t.items.filter((x) => !['done', 'failed', 'cancelled', 'skipped'].includes(x.state) || (x.finishedAt || x.createdAt) >= cut);
    this.deps.io.write(F.tasks, t);
    return { audit: removedAudit, tasks: t0 - t.items.length };
  }

  defaultDownloadDir(): string {
    return this.deps.io.dataPath(`${DATA_DIR}/downloads`);
  }
  downloadDir(): string {
    return this.state().settings.downloadDir || this.defaultDownloadDir();
  }

  boot(): CreatorHubBoot {
    const s = this.state();
    const w = this.works();
    const a = this.activity();
    const sc = SCENARIOS[scenarioOf(s.settings.scenario)];
    return {
      platforms: this.platforms(),
      accounts: s.accounts,
      accountList: accountList(s.accounts, this.platforms().map((p) => p.id)),
      accountMeta: s.meta,
      groups: s.groups,
      profiles: s.profiles,
      followerSnapshots: s.followerSnapshots,
      risk: s.risk,
      tasks: this.tasks().items.slice(-200),
      notify: { channels: s.notifyChannels.map((c) => maskChannel(this.openChannel(c))), log: s.notifyLog.slice(-30).reverse() },
      works: w.byPlatform,
      snapshots: w.snapshots,
      comments: this.comments().items,
      monitors: this.monitors().items,
      publishes: a.publishes,
      downloads: a.downloads,
      audit: s.audit.slice(-120).reverse(),
      settings: this.settings(),
      downloadDir: this.downloadDir(),
      limits: {
        readGapSec: sc.readGapSec, monitorManualGapMin: MONITOR_MANUAL_GAP_MIN, monitorHourlyCap: sc.monitorHourlyCap, maxMonitors: MAX_MONITORS,
        minIntervalHours: sc.minIntervalHours, cooldownLadderMin: sc.ladderMin,
      },
      quietNow: inQuietHours(this.quiet(), new Date(this.now())),
      ...(this.deps.appVersion ? { appVersion: this.deps.appVersion } : {}),
    };
  }

  /** 设置（补齐默认值后返回） */
  settings(): CreatorHubSettings {
    const st = this.state().settings;
    return {
      ...st,
      scenario: scenarioOf(st.scenario),
      quietHours: normalizeQuiet(st.quietHours ?? DEFAULT_QUIET),
      patrolHours: ([0, 6, 12, 24] as number[]).includes(Number(st.patrolHours)) ? st.patrolHours : 12,
      zeroPlayHours: Math.min(168, Math.max(1, Number(st.zeroPlayHours) || 24)),
      worksScreens: Math.min(8, Math.max(1, Number(st.worksScreens) || 3)),
      notifyEvents: Object.fromEntries(NOTIFY_EVENTS.map((e) => [e, st.notifyEvents?.[e] !== false])) as Record<NotifyEventKind, boolean>,
      downloadOptions: normalizeDownloadOptions(st.downloadOptions),
      closeTabsAfterRead: !!st.closeTabsAfterRead,
    };
  }

  private quiet() {
    const st = this.state().settings;
    const q = normalizeQuiet(st.quietHours ?? DEFAULT_QUIET);
    return SCENARIOS[scenarioOf(st.scenario)].forceQuiet ? { ...q, enabled: true } : q;
  }

  /** 按账号 id 取账号（传平台 id = 这个平台的默认账号） */
  account(key: CreatorPlatformId | string): CreatorAccount | undefined {
    return this.state().accounts[String(key)];
  }

  accountsOf(platform: CreatorPlatformId): CreatorAccount[] {
    return accountsOf(this.state().accounts, platform);
  }

  /**
   * 「平台 + 可选账号 id」→ 账号键。没给账号 id = 这个平台的默认账号（键就是平台 id，可以还没有记录）；
   * 给了就必须是这个平台现有的账号 —— 已删除 / 不是这个平台的一律报错，绝不回落到默认账号（免得用错登录身份）。
   */
  accountKeyFor(platform: unknown, accountId?: unknown): string {
    const def = this.def(platform);
    const id = accountId === undefined || accountId === null || accountId === '' ? def.id : String(accountId);
    if (id === def.id) return id;
    const acc = this.state().accounts[id];
    if (!acc || acc.platform !== def.id) throw new CreatorHubError('NO_ACCOUNT', i18nT('找不到这个 {p0} 账号（可能已经删除），请在「平台账号」里重新选择', { p0: platformLabel(def.id) }));
    return id;
  }

  /** 给人看的账号称呼：平台名；同一平台有多个账号时带上备注 / 昵称（没有就「账号 N」） */
  accountLabel(key: string): string {
    const s = this.state();
    const platform = s.accounts[key]?.platform || platformOfAccountId(key) || key;
    const base = platformLabel(platform);
    if (!isCreatorPlatformId(platform)) return base;
    const list = accountsOf(s.accounts, platform, true);
    if (list.length <= 1 && isDefaultAccountId(key)) return base;
    const idx = list.findIndex((a) => a.id === key);
    const nick = accountNickname(s.meta[key], s.profiles[key]) || i18nT('账号 {n}', { n: idx >= 0 ? idx + 1 : '?' });
    return i18nT('{p0}（{p1}）', { p0: base, p1: nick });
  }

  setSettings(patch: Partial<CreatorHubSettings>): CreatorHubSettings {
    const s = this.state();
    if (patch.replyPersona !== undefined) s.settings.replyPersona = tidyText(String(patch.replyPersona)).slice(0, 200);
    if (patch.downloadDir !== undefined) s.settings.downloadDir = String(patch.downloadDir || '').trim() || undefined;
    if (patch.scenario !== undefined) {
      const next = scenarioOf(patch.scenario);
      if (next !== scenarioOf(s.settings.scenario)) s.audit.push({ at: this.now(), kind: 'risk.scenario', detail: next });
      s.settings.scenario = next;
    }
    if (patch.quietHours !== undefined) s.settings.quietHours = normalizeQuiet(patch.quietHours);
    if (patch.patrolHours !== undefined) s.settings.patrolHours = ([0, 6, 12, 24] as number[]).includes(Number(patch.patrolHours)) ? (Number(patch.patrolHours) as 0 | 6 | 12 | 24) : 12;
    if (patch.zeroPlayHours !== undefined) s.settings.zeroPlayHours = Math.min(168, Math.max(1, Math.round(Number(patch.zeroPlayHours) || 24)));
    if (patch.worksScreens !== undefined) s.settings.worksScreens = Math.min(8, Math.max(1, Math.round(Number(patch.worksScreens) || 3)));
    if (patch.background !== undefined) s.settings.background = !!patch.background;
    if (patch.downloadOptions !== undefined) s.settings.downloadOptions = normalizeDownloadOptions({ ...normalizeDownloadOptions(s.settings.downloadOptions), ...(patch.downloadOptions as object) });
    if (patch.closeTabsAfterRead !== undefined) s.settings.closeTabsAfterRead = !!patch.closeTabsAfterRead;
    if (patch.notifyEvents && typeof patch.notifyEvents === 'object') {
      s.settings.notifyEvents = Object.fromEntries(NOTIFY_EVENTS.map((e) => [e, (patch.notifyEvents as any)[e] !== false]));
    }
    this.saveState(s);
    // 方案变了：已有的自动监控间隔低于新方案下限的，抬到下限
    const min = SCENARIOS[scenarioOf(s.settings.scenario)].minIntervalHours;
    const m = this.monitors();
    let changed = false;
    for (const t of m.items) {
      if (t.intervalHours > 0 && t.intervalHours < min) { t.intervalHours = nextInterval(min); changed = true; }
    }
    if (changed) this.deps.io.write(F.monitors, m);
    return this.settings();
  }

  // ── 账号矩阵 ──────────────────────────────────────────

  /** 按页面判定登录态（页面来自用户本人登录的浏览器标签） */
  checkLogin(platform: unknown, page: PageCapture, accountId?: unknown): { account: CreatorAccount; risk: string } {
    const def = this.def(platform);
    const key = this.accountKeyFor(def.id, accountId);
    // 页面上的验证 / 限频提示，或页面自己的数据接口说被风控（哔哩哔哩 -352 等）
    const risk = readRisk(page);
    // 外部 Chrome 的标签与别的工作台共用：页面不是这个平台的就不判（别的网站有「退出登录」也不算这里登录了）
    const foreign = !urlBelongsToPlatform(def, page.url);
    const verdict = risk || foreign ? { status: 'unknown' as AccountStatus, reason: risk ? 'risk' : 'foreign' } : loginVerdict(def, page);
    const note = foreign
      ? i18nT('浏览器当前页面不是 {p0} 的页面（{p1}），没有读取', { p0: platformLabel(def.id), p1: String(page.url || '').slice(0, 80) })
      : risk
      ? i18nT('页面出现平台验证 / 限频提示，请在浏览器里由你本人处理后再检测')
      : verdict.reason === 'empty'
      ? i18nT('页面是空白的，还没加载出来：请检查网络；开着系统代理 / VPN 的，把 {p0} 的网址设为直连，再点「检测登录态」', { p0: platformLabel(def.id) })
      : verdict.status === 'logged_in'
        ? i18nT('已在创作者后台页面看到登录后的内容')
        : verdict.status === 'logged_out'
          ? i18nT('页面停在登录页，请在浏览器里登录你自己的账号')
          : i18nT('无法从页面判断是否已登录：请看一眼浏览器里的页面，已登录就点「我已登录」');
    if (risk) this.trip(key, risk);
    const s = this.state();
    const prev = s.accounts[key];
    const account: CreatorAccount = { ...(prev || {}), id: key, platform: def.id, status: verdict.status, confirmedBy: 'page', checkedAt: this.now(), note };
    // 用户亲自确认过的「已登录」不被一次「判断不了」覆盖
    if (!(verdict.status === 'unknown' && prev?.status === 'logged_in' && prev.confirmedBy === 'user')) s.accounts[key] = account;
    s.audit.push({ at: this.now(), kind: 'login.check', platform: def.id, ...extraAccount(key), detail: `${verdict.status}${risk ? ` · risk:${risk}` : ''}` });
    this.saveState(s);
    if (!risk && !foreign) this.readOk(key);
    if (prev?.status === 'logged_in' && s.accounts[key].status === 'logged_out') {
      this.notify('login_invalid', i18nT('{p0} 登录已失效', { p0: this.accountLabel(key) }), i18nT('请在工作台「平台账号」里重新登录你的账号'), key);
    }
    return { account: s.accounts[key], risk };
  }

  /** 用户看过页面后自己确认（页面判断不了时的兜底） */
  confirmLogin(platform: unknown, status: unknown, accountId?: unknown): CreatorAccount {
    const def = this.def(platform);
    const key = this.accountKeyFor(def.id, accountId);
    const st: AccountStatus = status === 'logged_out' ? 'logged_out' : 'logged_in';
    const s = this.state();
    s.accounts[key] = {
      ...(s.accounts[key] || {}),
      id: key, platform: def.id, status: st, confirmedBy: 'user', checkedAt: this.now(),
      note: st === 'logged_in' ? i18nT('你已确认在浏览器里登录') : i18nT('你已标记为未登录'),
    };
    s.audit.push({ at: this.now(), kind: 'login.confirm', platform: def.id, ...extraAccount(key), detail: st });
    this.saveState(s);
    return s.accounts[key];
  }

  /** 作品在本人主页上的平台：记下用户自己的主页链接（读本账号作品只认它） */
  setProfile(platform: unknown, url: unknown, accountId?: unknown): CreatorAccount {
    const def = this.def(platform);
    const key = this.accountKeyFor(def.id, accountId);
    if (!def.worksOnProfile) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 的作品在创作者后台读取，不需要填主页', { p0: platformLabel(def.id) }));
    const u = tidyText(String(url || '')).slice(0, 500);
    if (!urlBelongsToPlatform(def, u)) throw new CreatorHubError('BAD_URL', i18nT('这不是 {p0} 的主页地址', { p0: platformLabel(def.id) }));
    const s = this.state();
    s.accounts[key] = { ...(s.accounts[key] || { platform: def.id, status: 'unknown' as AccountStatus }), id: key, profileUrl: u };
    s.audit.push({ at: this.now(), kind: 'login.profile', platform: def.id, ...extraAccount(key), detail: u });
    this.saveState(s);
    return s.accounts[key];
  }

  /**
   * 「本账号」的页面：创作者后台（只有登录者本人进得去）或用户自己填的本人主页；评论另认平台的评论 / 通知页。
   * 公开站点的视频页、搜索页、首页信息流、别人的主页都不算 —— 读到了也不收成「本账号作品」。
   */
  private isOwnPage(def: CreatorPlatformDef, url: string, kind: 'works' | 'comments', profileUrl?: string): boolean {
    if (def.worksOnProfile ? urlHasPrefix(url, profileUrl || '') : urlHasPrefix(url, def.consolePrefix)) return true;
    return kind === 'comments' && (urlHasPrefix(url, def.consolePrefix) || urlHasPrefix(url, commentsPrefix(def)));
  }

  // ── 读页面许可（频率闸门） ────────────────────────────

  beginRead(platform: unknown, kind: unknown, trigger?: unknown, accountId?: unknown): { url: string; browser: CreatorPlatformDef['browser']; worksOnProfile: boolean; accountId: string } {
    const def = this.def(platform);
    const acc = this.accountKeyFor(def.id, accountId);
    const k = kind === 'comments' ? 'comments' : 'works';
    const s = this.state();
    if (s.accounts[acc]?.status !== 'logged_in') {
      throw new CreatorHubError('NOT_LOGGED_IN', i18nT('{p0} 还没有确认登录：请先在第 1 步登录你自己的账号并检测登录态', { p0: this.accountLabel(acc) }));
    }
    const profileUrl = s.accounts[acc]?.profileUrl || '';
    if (k === 'works' && def.worksOnProfile && !profileUrl) {
      throw new CreatorHubError('NO_PROFILE', i18nT('{p0} 的作品在你本人主页上：请先在第 1 步填写你自己的主页链接', { p0: this.accountLabel(acc) }));
    }
    this.gate(acc, trigger === 'auto' ? 'auto' : 'manual');
    const gap = SCENARIOS[scenarioOf(s.settings.scenario)].readGapSec;
    // 频率闸门按账号：同一平台两个账号各读各的，不共用一份间隔
    const key = `${k}:${acc}`;
    const last = s.guards[key] || 0;
    const wait = Math.ceil((last + gap * 1000 - this.now()) / 1000);
    if (wait > 0) throw new CreatorHubError('TOO_SOON', i18nT('为避免频繁访问平台，同一页面 {p0} 秒内只读一次，请 {p1} 秒后再试', { p0: gap, p1: wait }));
    const fresh = this.state();
    fresh.guards[key] = this.now();
    this.saveState(fresh);
    return { url: k === 'comments' ? def.urls.comments : def.worksOnProfile ? profileUrl : def.urls.works, browser: def.browser, worksOnProfile: def.worksOnProfile, accountId: acc };
  }

  /**
   * 正式读取的频率闸门（读取自检也走这里，自检打开的页面同样算数）：同一账号同类页面（作品 / 评论 / 资料）
   * 方案的 readGapSec 秒内只读一次。stamp=false 只检查；stamp=true 全部放行才一起记下（不会只记一半）。
   */
  readGuard(accountKey: string, kinds: ReadonlyArray<string>, stamp = true): void {
    const s = this.state();
    const gap = SCENARIOS[scenarioOf(s.settings.scenario)].readGapSec;
    const now = this.now();
    const list = [...new Set(kinds.filter((k) => k === 'works' || k === 'comments' || k === 'profile'))];
    let wait = 0;
    for (const k of list) wait = Math.max(wait, Math.ceil(((s.guards[`${k}:${accountKey}`] || 0) + gap * 1000 - now) / 1000));
    if (wait > 0) throw new CreatorHubError('TOO_SOON', i18nT('为避免频繁访问平台，同一页面 {p0} 秒内只读一次，请 {p1} 秒后再试', { p0: gap, p1: wait }));
    if (!stamp || !list.length) return;
    for (const k of list) s.guards[`${k}:${accountKey}`] = now;
    this.saveState(s);
  }

  /** 页面出现验证 / 限频，或页面自己的数据接口回了风控码（-352 / -412 / HTTP 412 / 429 / 小红书 success:false…）：停、进冷却 */
  private assertNoRisk(def: CreatorPlatformDef, page: PageCapture, key: string = def.id): void {
    const risk = readRisk(page);
    if (!risk) return;
    const why = this.trip(key, risk);
    throw new CreatorHubError('PLATFORM_CHALLENGE', why);
  }

  private assertOwnPage(def: CreatorPlatformDef, page: PageCapture, kind: 'works' | 'comments', key: string = def.id): void {
    const profileUrl = this.state().accounts[key]?.profileUrl;
    // 没登录时后台会跳到登录页：先说「停在登录页」，别报成「不是你本账号的页面」
    assertNotLoginPage(def, page);
    if (!this.isOwnPage(def, page.url, kind, profileUrl)) {
      throw new CreatorHubError('NOT_OWN_PAGE', i18nT('这不是你本账号的页面（{p0}）：本账号作品与评论只从创作者后台、评论页或你在第 1 步填写的本人主页读取，没有读取', { p0: String(page.url || '').slice(0, 80) }));
    }
    if (compactText(page.text).length < 20 && !hasApiData(page)) throw new CreatorHubError('EMPTY_PAGE', i18nT('页面还没加载出内容，请等页面显示出列表后再读'));
  }

  async llmText(module: string, prompt: string, timeoutMs = 180_000): Promise<string> {
    try {
      return await this.deps.llm(module, prompt, timeoutMs);
    } catch (e) {
      throw new CreatorHubError('LLM_ERROR', i18nT('调用模型失败：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')) }));
    }
  }

  async llmJson(module: string, prompt: string, timeoutMs = 180_000): Promise<any> {
    let text = '';
    try {
      text = await this.deps.llm(module, prompt, timeoutMs);
    } catch (e) {
      // 模型通道的问题不是平台的问题：不暂停监控、不记成平台出错
      throw new CreatorHubError('LLM_ERROR', i18nT('调用模型失败：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')) }));
    }
    try {
      return parseJsonLoose(text);
    } catch {
      throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有按要求返回结构化结果，请重试'));
    }
  }

  // ── 作品与数据 ────────────────────────────────────────

  /**
   * 收一屏作品。batch 相同的几屏合并成一份（多屏读取：第 1 屏替换旧列表，后面几屏按 id 追加）；
   * 返回 newInBatch = 这一屏新认出几条（0 说明列表到底了或没加载出新内容，渲染层就停）。
   */
  async ingestWorks(platform: unknown, page: PageCapture, batch?: unknown, accountId?: unknown): Promise<{ works: PlatformWorks; added: number; unverified: number; snapshot: WorksSnapshot; newInBatch: number }> {
    const def = this.def(platform);
    const acc = this.accountKeyFor(def.id, accountId);
    this.assertNoRisk(def, page, acc);
    this.assertOwnPage(def, page, 'works', acc);
    const now = this.now();
    // 页面自己的数据接口优先，其次模型整理 + 原文核对（readers.ts）；核对计数记下来给读取诊断
    const verified = await extractWorks(this, def, page, now, acc);
    // 后加的账号：每条作品带上账号 id（汇总库、下载、健康提醒按账号区分）
    if (acc !== def.id) verified.items = verified.items.map((it) => ({ ...it, accountId: acc }));
    const w = this.works();
    const prev = w.byPlatform[acc];
    const prevIds = new Set((prev?.items || []).map((x) => x.id));
    const batchId = batch ? String(batch).slice(0, 60) : '';
    const sameBatch = !!batchId && prev?.batch === batchId;
    let items = verified.items;
    let newInBatch = items.length;
    if (sameBatch) {
      const have = new Set(prev!.items.map((x) => x.id));
      const fresh = items.filter((x) => !have.has(x.id));
      newInBatch = fresh.length;
      // 同一条作品这一屏又读到：这一屏没核对上的数字不覆盖前面几屏已经核对上的
      const again = new Map(items.map((y) => [y.id, y] as const));
      items = [...prev!.items.map((x) => (again.has(x.id) ? mergeScreenWork(x, again.get(x.id)!) : x)), ...fresh].slice(0, MAX_WORKS);
    }
    // 丢弃条数按条目去重：同一批次的几屏里模型反复给出同一条对不上原文的作品，只算一条；后面几屏认出来的不再算丢弃
    const keptIds = new Set(items.map((x) => x.id));
    const prevKeys = sameBatch ? prev!.droppedKeys : [];
    const droppedKeys = [...new Set([...(prevKeys || []), ...verified.droppedKeys])].filter((k) => !keptIds.has(k)).slice(-MAX_WORKS);
    // 旧数据（同一批次但还没记丢弃键）：沿用记下的条数再加这一屏的
    const dropped = sameBatch && !prevKeys ? prev!.dropped + verified.dropped : droppedKeys.length;
    const works: PlatformWorks = { platform: def.id, ...extraAccount(acc), fetchedAt: now, sourceUrl: String(page.url || ''), items, dropped, droppedKeys, ...(batchId ? { batch: batchId, screens: (sameBatch ? prev!.screens || 1 : 0) + 1 } : {}) };
    const beforeIssues = new Set(healthIssues(w.byPlatform, this.settings().zeroPlayHours || 24, now).map((i) => `${i.workId}:${i.kind}`));
    w.byPlatform[acc] = works;
    const sum = (k: 'plays' | 'likes' | 'comments' | 'shares') => items.reduce((n, it) => n + (typeof it.metrics[k] === 'number' ? (it.metrics[k] as number) : 0), 0);
    const snapshot: WorksSnapshot = { platform: def.id, ...extraAccount(acc), date: localDate(now), count: items.length, plays: sum('plays'), likes: sum('likes'), comments: sum('comments'), shares: sum('shares') };
    w.snapshots = [...w.snapshots.filter((x) => !(accountKey(x) === acc && x.date === snapshot.date)), snapshot]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-MAX_SNAPSHOT_DAYS * this.snapshotSlots());
    this.deps.io.write(F.works, w);
    const unverified = items.reduce((n, it) => n + it.unverified.length, 0);
    this.audit('works.read', i18nT('读取 {p0} 条作品（丢弃 {p1} 条对不上原文的，{p2} 个数字未核实）', { p0: items.length, p1: dropped, p2: unverified }), def.id, acc);
    this.readOk(acc);
    const issues = healthIssues({ [acc]: works }, this.settings().zeroPlayHours || 24, now).filter((i) => !beforeIssues.has(`${i.workId}:${i.kind}`));
    if (issues.length) {
      this.notify('work_health', i18nT('{p0} 有 {p1} 条作品需要关注', { p0: this.accountLabel(acc), p1: issues.length }),
        issues.slice(0, 3).map((i) => `· ${i.title.slice(0, 30)}（${i.kind === 'zero_play' ? i18nT('发布后仍 0 播放') : i.detail}）`).join('\n'), `${acc}:${issues.map((i) => i.workId).join(',').slice(0, 80)}`);
    }
    return { works, added: items.filter((x) => !prevIds.has(x.id)).length, unverified, snapshot, newInBatch };
  }

  exportWorks(platform?: unknown): string {
    const w = this.works();
    // 按账号存：指定平台时导出这个平台的全部账号
    const only = platform ? this.def(platform).id : '';
    const ids = Object.keys(w.byPlatform).filter((k) => !only || w.byPlatform[k]?.platform === only);
    const rows: string[] = [[i18nT('平台'), i18nT('标题'), i18nT('发布时间'), i18nT('播放'), i18nT('点赞'), i18nT('评论'), i18nT('分享'), i18nT('收藏'), i18nT('链接'), i18nT('未核实'), i18nT('读取时间'), i18nT('账号')].map(csvCell).join(',')];
    for (const id of ids) {
      for (const it of w.byPlatform[id]?.items || []) {
        rows.push([
          platformLabel(it.platform), it.title, it.publishedAt || '',
          it.metrics.plays ?? '', it.metrics.likes ?? '', it.metrics.comments ?? '', it.metrics.shares ?? '', it.metrics.collects ?? '',
          it.url || '', it.unverified.join(' '), new Date(it.fetchedAt).toISOString(), this.accountLabel(id),
        ].map(csvCell).join(','));
      }
    }
    if (rows.length === 1) throw new CreatorHubError('NO_DATA', i18nT('还没有读取过作品数据'));
    const file = join(this.downloadDir(), `${i18nT('作品数据')}-${localDate(this.now())}-${this.now() % 100000}.csv`);
    if (!this.deps.writeText) throw new CreatorHubError('NO_WRITER', 'writer unavailable');
    this.deps.writeText(file, `﻿${rows.join('\r\n')}\r\n`);
    this.audit('works.export', file);
    return file;
  }

  // ── 评论查看与回复 ────────────────────────────────────

  async ingestComments(platform: unknown, page: PageCapture, accountId?: unknown): Promise<{ added: number; dropped: number; total: number }> {
    const def = this.def(platform);
    const acc = this.accountKeyFor(def.id, accountId);
    this.assertNoRisk(def, page, acc);
    this.assertOwnPage(def, page, 'comments', acc);
    const { items, dropped } = await extractComments(this, def, page, acc);
    const c = this.comments();
    const known = new Set(c.items.map((x) => x.id));
    const now = this.now();
    let added = 0;
    for (const it of items) {
      // 默认账号的 id 与旧版本一致（按平台算）；后加的账号按账号算，两个账号下同样的评论各记各的
      const id = stableId(acc, compactText(it.author), compactText(it.text));
      if (known.has(id)) continue;
      known.add(id);
      added += 1;
      c.items.push({ id, platform: def.id, ...extraAccount(acc), author: it.author, text: it.text, ...(it.time ? { time: it.time } : {}), ...(it.workTitle ? { workTitle: it.workTitle } : {}), fetchedAt: now, status: 'new' });
    }
    c.items = trimComments(c.items);
    this.deps.io.write(F.comments, c);
    this.audit('comments.read', i18nT('新增 {p0} 条评论（丢弃 {p1} 条对不上原文的）', { p0: added, p1: dropped }), def.id, acc);
    this.readOk(acc);
    if (added > 0) this.notify('comment_new', i18nT('{p0} 新增 {p1} 条评论', { p0: this.accountLabel(acc), p1: added }), i18nT('在工作台「评论监控」里起草回复，确认后由你在平台上发出'), `${acc}:${now}`);
    return { added, dropped, total: c.items.filter((x) => accountKey(x) === acc).length };
  }

  async draftReplies(ids: unknown, persona?: unknown): Promise<CreatorComment[]> {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String).slice(0, 20));
    if (!want.size) throw new CreatorHubError('NO_SELECTION', i18nT('先勾选要起草回复的评论（一次最多 20 条）'));
    const c = this.comments();
    const picked = c.items.filter((x) => want.has(x.id) && x.status !== 'sent');
    if (!picked.length) throw new CreatorHubError('NO_SELECTION', i18nT('勾选的评论都已处理过'));
    const s = this.state();
    const p = persona !== undefined ? tidyText(String(persona)).slice(0, 200) : s.settings.replyPersona || '';
    if (persona !== undefined) { s.settings.replyPersona = p; this.saveState(s); }
    const byPlatform = new Map<CreatorPlatformId, CreatorComment[]>();
    for (const it of picked) byPlatform.set(it.platform, [...(byPlatform.get(it.platform) || []), it]);
    const replies = new Map<string, string>();
    for (const [pid, list] of byPlatform) {
      const json = await this.llmJson('reply', replyPrompt(platformLabel(pid), p, list.map((x) => ({ id: x.id, author: x.author, text: x.text, workTitle: x.workTitle }))));
      const ok = new Set(list.map((x) => x.id));
      for (const r of Array.isArray(json?.replies) ? json.replies : []) {
        if (r && typeof r.id === 'string' && ok.has(r.id)) replies.set(r.id, tidyText(String(r.reply ?? '')).slice(0, 300));
      }
    }
    // 等模型的这段时间里用户可能已经确认 / 标了已发出 / 跳过：重新读一遍，只给仍在待处理的评论填草稿，
    // 绝不拿起草前的旧副本整体写回（否则会把「已发出」打回「已确认」，人可能在平台上重复回复）
    const fresh = this.comments();
    const now = this.now();
    let applied = 0;
    for (const it of fresh.items) {
      if (!replies.has(it.id) || (it.status !== 'new' && it.status !== 'drafted')) continue;
      it.draft = replies.get(it.id) || '';
      it.draftedAt = now;
      it.status = 'drafted';
      applied += 1;
    }
    this.deps.io.write(F.comments, fresh);
    this.audit('comments.draft', i18nT('AI 起草 {p0} 条回复（未发送）', { p0: applied }));
    return fresh.items.filter((x) => want.has(x.id));
  }

  /**
   * 人工确认流：new/drafted →（人确认文字）approved →（人在平台页面上发出后点「我已发出」）sent；任何时候可 skipped。
   * 没经过 approved 不许直接标 sent —— 「发出」必须是人看过定稿的那段文字。
   */
  updateComment(id: unknown, patch: { status?: unknown; final?: unknown }): CreatorComment {
    const c = this.comments();
    const it = c.items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条评论'));
    const next = String(patch.status || '') as CommentStatus;
    const editable = it.status === 'new' || it.status === 'drafted';
    // 已发出是终态：不能再改文字、不能改回别的状态
    if (it.status === 'sent') throw new CreatorHubError('ALREADY_SENT', i18nT('这条回复已经发出，不能再修改'));
    if (next === 'sent') {
      // 「发出」的只能是人确认过的那段文字：带了不同的文字一律拒绝
      const incoming = patch.final === undefined ? it.final : tidyText(String(patch.final)).slice(0, 500);
      if (it.status !== 'approved' || !it.final || incoming !== it.final) throw new CreatorHubError('NOT_APPROVED', i18nT('先确认回复文字，再到平台页面发出'));
      it.status = 'sent';
      it.sentAt = this.now();
    } else if (next === 'approved') {
      if (!editable && it.status !== 'approved') throw new CreatorHubError('NOT_EDITABLE', i18nT('这条评论已跳过，先改回待处理再确认'));
      const text = patch.final === undefined ? it.final || '' : tidyText(String(patch.final)).slice(0, 500);
      if (!text) throw new CreatorHubError('EMPTY_REPLY', i18nT('回复内容是空的，写好再确认'));
      it.final = text;
      it.status = 'approved';
    } else if (next === 'skipped') {
      it.status = 'skipped';
    } else if (next === 'new') {
      // 改回待处理（确认过的想改文字 / 跳过的想再回）：之后要重新确认
      it.status = it.draft !== undefined ? 'drafted' : 'new';
    } else if (patch.final !== undefined) {
      // 只改文字：只在待处理时允许；确认过的要先「改回复」退回待处理
      if (!editable) throw new CreatorHubError('NOT_EDITABLE', i18nT('确认过的回复要先点「改回复」再修改'));
      it.final = tidyText(String(patch.final)).slice(0, 500);
    }
    this.deps.io.write(F.comments, c);
    if (next === 'approved' || next === 'sent' || next === 'skipped') this.audit(`comment.${next}`, `${it.author}: ${it.text.slice(0, 40)}${it.final && next !== 'skipped' ? ` → ${it.final.slice(0, 60)}` : ''}`, it.platform);
    return it;
  }

  // ── 关键词 / 指定主页监控 ────────────────────────────

  saveMonitor(input: { id?: unknown; platform?: unknown; kind?: unknown; query?: unknown; intervalHours?: unknown; accountId?: unknown }): MonitorTarget {
    const def = this.def(input.platform);
    // 用哪个账号的浏览器去看：只记后加的账号（默认账号就是默认分区，和不指定一样）。
    // 没传 accountId（暂停 / 启用这类只改间隔的保存）= 不动原来指定的账号
    const keepAccount = input.accountId === undefined;
    const acc = keepAccount ? def.id : this.accountKeyFor(def.id, input.accountId);
    const accountId = acc !== def.id ? acc : undefined;
    const kind: MonitorKind = input.kind === 'profile' ? 'profile' : 'keyword';
    const query = tidyText(String(input.query || '')).slice(0, kind === 'profile' ? 500 : 60);
    if (!query) throw new CreatorHubError('EMPTY', kind === 'profile' ? i18nT('请填写公开主页地址') : i18nT('请填写关键词'));
    if (kind === 'keyword' && (!def.monitor.keyword || !def.urls.search)) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 没有网页版公开搜索，暂不支持关键词监控', { p0: platformLabel(def.id) }));
    if (kind === 'profile') {
      if (!def.monitor.profile) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 暂不支持主页监控', { p0: platformLabel(def.id) }));
      if (!urlBelongsToPlatform(def, query)) throw new CreatorHubError('BAD_URL', i18nT('这不是 {p0} 的主页地址', { p0: platformLabel(def.id) }));
    }
    let intervalHours = (MONITOR_INTERVALS as readonly number[]).includes(Number(input.intervalHours)) ? Number(input.intervalHours) as MonitorInterval : 0;
    const minH = SCENARIOS[scenarioOf(this.state().settings.scenario)].minIntervalHours;
    if (intervalHours > 0 && intervalHours < minH) intervalHours = nextInterval(minH);
    const m = this.monitors();
    const id = input.id ? String(input.id) : '';
    const existing = id ? m.items.find((x) => x.id === id) : undefined;
    if (existing) {
      if (!keepAccount || existing.platform !== def.id) {
        if (accountId) existing.accountId = accountId;
        else delete existing.accountId;
      }
      Object.assign(existing, { platform: def.id, kind, query, intervalHours });
    } else {
      if (m.items.length >= MAX_MONITORS) throw new CreatorHubError('TOO_MANY', i18nT('最多 {p0} 条监控，先删掉不用的', { p0: MAX_MONITORS }));
      if (m.items.some((x) => x.platform === def.id && x.kind === kind && x.query === query && (x.accountId || '') === (accountId || ''))) throw new CreatorHubError('DUPLICATE', i18nT('已经有一样的监控了'));
      // 同一时刻给两个账号建同样的监控：id 带上账号，免得撞成一条
      m.items.push({ id: stableId(def.id, kind, query, String(this.now()), ...(accountId ? [accountId] : [])), platform: def.id, ...(accountId ? { accountId } : {}), kind, query, intervalHours, createdAt: this.now(), runs: [] });
    }
    this.deps.io.write(F.monitors, m);
    const saved = existing || m.items[m.items.length - 1];
    this.audit('monitor.save', `${kind}: ${query} · ${intervalHours}h`, def.id);
    return saved;
  }

  removeMonitor(id: unknown): void {
    const m = this.monitors();
    const before = m.items.length;
    m.items = m.items.filter((x) => x.id !== String(id));
    this.releaseMonitorLock(String(id));
    if (m.items.length !== before) {
      this.deps.io.write(F.monitors, m);
      this.audit('monitor.remove', String(id));
    }
  }

  private monitorUrl(def: CreatorPlatformDef, t: MonitorTarget): string {
    return t.kind === 'keyword' ? searchUrl(def, t.query) : t.query;
  }

  /** 到点该自动查的监控（只在工作台打开时由界面按顺序一条条跑） */
  dueMonitors(): string[] {
    const now = this.now();
    return this.monitors().items
      .filter((t) => !t.pausedReason && t.intervalHours > 0 && (!t.lastRunAt || now - t.lastRunAt >= t.intervalHours * 3_600_000))
      .sort((a, b) => (a.lastRunAt || 0) - (b.lastRunAt || 0))
      .map((t) => t.id);
  }

  /** 监控用哪个浏览器身份：指定了后加的账号 = 它的档案；否则默认分区（''）。账号已删除 → 报错，不回落 */
  private monitorIdentity(t: MonitorTarget): { key: string; identity: string } {
    if (!t.accountId) return { key: t.platform, identity: '' };
    const acc = this.state().accounts[t.accountId];
    if (!acc || acc.platform !== t.platform) throw new CreatorHubError('NO_ACCOUNT', i18nT('这条监控指定的账号已经删除：编辑监控换一个账号，或改成不指定账号'));
    return { key: t.accountId, identity: browserProfileOf(acc) };
  }

  beginMonitor(id: unknown, trigger: unknown): { url: string; browser: CreatorPlatformDef['browser']; accountId?: string } {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条监控'));
    const def = this.def(t.platform);
    const now = this.now();
    if (t.pausedReason) throw new CreatorHubError('PAUSED', i18nT('这条监控已暂停：{p0}。确认问题已处理后点「恢复」', { p0: t.pausedReason }));
    const who = this.monitorIdentity(t);
    this.gate(who.key, trigger === 'schedule' ? 'auto' : 'manual');
    // 同一个浏览器身份同一时刻只跑一条（共用一个读页面标签）；不同账号各用各的标签
    const lock = this.monitorLocks.get(who.identity);
    if (lock && lock.until > now && lock.id !== t.id) throw new CreatorHubError('BUSY', i18nT('上一条监控还在读取，等它结束再试'));
    if (trigger === 'schedule') {
      if (!(t.intervalHours > 0) || (t.lastRunAt && now - t.lastRunAt < t.intervalHours * 3_600_000)) throw new CreatorHubError('NOT_DUE', i18nT('还没到这条监控的检查时间'));
    } else if (t.lastRunAt && now - t.lastRunAt < MONITOR_MANUAL_GAP_MIN * 60_000) {
      const wait = Math.ceil((t.lastRunAt + MONITOR_MANUAL_GAP_MIN * 60_000 - now) / 60_000);
      throw new CreatorHubError('TOO_SOON', i18nT('同一条监控 {p0} 分钟内只查一次，还要等 {p1} 分钟', { p0: MONITOR_MANUAL_GAP_MIN, p1: wait }));
    }
    const s = this.state();
    const cap = SCENARIOS[scenarioOf(s.settings.scenario)].monitorHourlyCap;
    // 每小时上限按浏览器身份：默认分区一份（与旧版本一样是全部监控合计），后加的账号各一份
    const log = (who.identity ? s.monitorLogs[who.identity] || [] : s.monitorLog).filter((x) => now - x < 3_600_000);
    if (log.length >= cap) {
      throw new CreatorHubError('HOURLY_CAP', who.identity
        ? i18nT('{p0} 的监控每小时最多查 {p1} 次，这个小时已经用完，稍后再试', { p0: this.accountLabel(who.key), p1: cap })
        : i18nT('全部监控每小时最多查 {p0} 次，这个小时已经用完，稍后再试', { p0: cap }));
    }
    if (who.identity) s.monitorLogs[who.identity] = [...log, now];
    else s.monitorLog = [...log, now];
    this.saveState(s);
    const url = this.monitorUrl(def, t);
    if (!url) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 暂不支持这种监控', { p0: platformLabel(def.id) }));
    // 先记 lastRunAt：失败也算查过一次（出错就停，不会因为失败被立刻重试）
    t.lastRunAt = now;
    this.deps.io.write(F.monitors, m);
    this.monitorLocks.set(who.identity, { id: t.id, until: now + MONITOR_LOCK_MS });
    return { url, browser: def.monitorBrowser, ...(t.accountId ? { accountId: t.accountId } : {}) };
  }

  private releaseMonitorLock(id: string): void {
    for (const [k, v] of this.monitorLocks) if (v.id === id) this.monitorLocks.delete(k);
  }

  async ingestMonitor(id: unknown, page: PageCapture): Promise<{ target: MonitorTarget; paused?: string }> {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) {
      // 读的过程中被删了：放掉锁，别让别的监控白等 3 分钟
      this.releaseMonitorLock(String(id));
      throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条监控'));
    }
    const def = this.def(t.platform);
    const key = t.accountId || def.id;
    try {
      const risk = detectRisk(page);
      if (risk) {
        // 不再一条条暂停：这个账号（浏览器身份）进入风控冷却（按方案阶梯，到点探测；「只人工恢复」方案要人解除）
        const reason = this.trip(key, risk);
        return { target: t, paused: reason };
      }
      if (!urlBelongsToPlatform(def, page.url)) throw new CreatorHubError('WRONG_PAGE', i18nT('浏览器当前页面不是 {p0} 的页面（{p1}），没有读取', { p0: platformLabel(def.id), p1: String(page.url || '').slice(0, 80) }));
      const json = await this.llmJson('monitor', monitorPrompt(platformLabel(def.id), t.kind, t.query, page));
      const { items } = verifyMonitorItems(json?.items, page);
      // 之前见过 = 同链接或同标题出现过（这次没认出链接也不会被误判成新内容）
      const titleKey = (title: string) => `t:${compactText(title).slice(0, 60)}`;
      const seen = new Set(t.runs.flatMap((r) => r.items.flatMap((x) => [x.key, titleKey(x.title)])));
      const first = t.runs.length === 0;
      for (const it of items) it.isNew = !first && !seen.has(it.key) && !seen.has(titleKey(it.title));
      const fresh = this.monitors();
      const target = fresh.items.find((x) => x.id === t.id);
      // 等模型期间被删掉了：不再写回（不把删掉的监控又加回来）
      if (!target) return { target: t };
      target.runs = [...target.runs, { at: this.now(), url: String(page.url || ''), count: items.length, newCount: items.filter((x) => x.isNew).length, items }].slice(-MAX_RUNS_PER_MONITOR);
      this.deps.io.write(F.monitors, fresh);
      this.audit('monitor.run', `${t.query} · ${items.length} / ${items.filter((x) => x.isNew).length}`, def.id, t.accountId);
      this.readOk(key);
      const fresh2 = items.filter((x) => x.isNew);
      if (fresh2.length) {
        this.notify('monitor_new', i18nT('{p0}「{p1}」出现 {p2} 条新内容', { p0: platformLabel(def.id), p1: t.query.slice(0, 30), p2: fresh2.length }),
          fresh2.slice(0, 3).map((x) => `· ${x.title.slice(0, 40)}`).join('\n'), `${t.id}:${this.now()}`);
      }
      return { target };
    } catch (e) {
      if (e instanceof CreatorHubError && (e.code === 'LLM_FORMAT' || e.code === 'LLM_ERROR')) throw e;
      return { target: this.failMonitor(t.id, (e as Error)?.message || String(e)), paused: this.monitors().items.find((x) => x.id === t.id)?.pausedReason };
    } finally {
      this.releaseMonitorLock(t.id);
    }
  }

  /** 读页面出错：这一条暂停（出错就停，不自动重试） */
  failMonitor(id: unknown, error: unknown): MonitorTarget {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) {
      this.releaseMonitorLock(String(id));
      throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条监控'));
    }
    t.pausedReason = i18nT('读取出错：{p0}', { p0: tidyText(String(error || '')).slice(0, 160) || i18nT('未知错误') });
    this.deps.io.write(F.monitors, m);
    this.releaseMonitorLock(t.id);
    this.audit('monitor.pause', t.pausedReason, t.platform);
    return t;
  }

  resumeMonitor(id: unknown): MonitorTarget {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条监控'));
    delete t.pausedReason;
    this.deps.io.write(F.monitors, m);
    this.audit('monitor.resume', t.query, t.platform);
    return t;
  }

  // ── 多平台发布（只留记录；真正的上传 / 提交走宿主现成发布链路，最后一步由人点） ──

  async suggestCaptions(title: unknown, brief: unknown, platforms: unknown): Promise<Record<string, string>> {
    const t = tidyText(String(title || '')).slice(0, 120);
    if (!t) throw new CreatorHubError('EMPTY', i18nT('先填标题'));
    const ids = (Array.isArray(platforms) ? platforms : []).filter(isCreatorPlatformId);
    if (!ids.length) throw new CreatorHubError('EMPTY', i18nT('先勾选要发布的平台'));
    const json = await this.llmJson('captions', captionPrompt(t, tidyText(String(brief || '')).slice(0, 1000), ids.map((id) => ({ id, name: platformLabel(id) }))));
    const out: Record<string, string> = {};
    for (const id of ids) {
      const v = json?.captions?.[id];
      if (typeof v === 'string' && v.trim()) out[id] = v.trim().slice(0, 2000);
    }
    return out;
  }

  recordPublish(input: { title?: unknown; caption?: unknown; mediaPath?: unknown; platforms?: unknown }): PublishRecord {
    const list = (Array.isArray(input.platforms) ? input.platforms : [])
      .filter((p: any) => p && isCreatorPlatformId(p.id))
      .map((p: any) => {
        const acc = this.accountKeyFor(p.id, p.accountId);
        return { id: p.id as CreatorPlatformId, ...extraAccount(acc), route: this.def(p.id).publish, state: 'prepared' as PublishPlatformState, ...(p.note ? { note: String(p.note).slice(0, 300) } : {}) };
      });
    if (!list.length) throw new CreatorHubError('EMPTY', i18nT('先勾选要发布的平台'));
    const rec: PublishRecord = {
      id: stableId('publish', String(this.now()), String(input.mediaPath || '')),
      at: this.now(),
      title: tidyText(String(input.title || '')).slice(0, 120),
      caption: String(input.caption || '').slice(0, 2000),
      mediaPath: String(input.mediaPath || ''),
      platforms: list,
    };
    const a = this.activity();
    a.publishes = [rec, ...a.publishes].slice(0, 100);
    this.deps.io.write(F.activity, a);
    this.audit('publish.start', `${rec.title} → ${list.map((x) => x.id).join(',')}`);
    return rec;
  }

  updatePublish(id: unknown, platform: unknown, state: unknown, note?: unknown, accountId?: unknown): PublishRecord {
    const a = this.activity();
    const rec = a.publishes.find((x) => x.id === String(id));
    if (!rec) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条发布记录'));
    const want = String(accountId || platform || '');
    const row = rec.platforms.find((x) => x.id === platform && (x.accountId || x.id) === want);
    if (!row) throw new CreatorHubError('NOT_FOUND', i18nT('这条发布记录里没有该平台'));
    const allowed: PublishPlatformState[] = ['prepared', 'handback', 'submitted', 'failed', 'manual'];
    if (allowed.includes(state as PublishPlatformState)) row.state = state as PublishPlatformState;
    if (note !== undefined) row.note = String(note || '').slice(0, 300);
    this.deps.io.write(F.activity, a);
    this.audit('publish.update', `${row.id}: ${row.state}${row.note ? ` · ${row.note.slice(0, 80)}` : ''}`, row.id);
    return rec;
  }

  // ── 本账号作品下载 ────────────────────────────────────

  /**
   * 按「设置 → 下载」算保存位置（不含扩展名）：按平台建子文件夹、文件名前加日期；
   * 同名已存在且选了「跳过」时返回 ''。各功能区下载也用这个。
   */
  downloadBase(platform: CreatorPlatformId, name: string): string {
    const o = this.settings().downloadOptions!;
    const dir = o.byPlatform ? join(this.downloadDir(), platformLabel(platform)) : this.downloadDir();
    const base = `${o.naming === 'date-title' ? `${localDate(this.now())}-` : ''}${name}`;
    if (o.onExists === 'skip' && this.deps.baseExists?.(dir, base)) return '';
    return join(dir, base);
  }

  async downloadWork(platform: unknown, workId: unknown, page: PageCapture, accountId?: unknown): Promise<DownloadRecord> {
    const def = this.def(platform);
    const acc = this.accountKeyFor(def.id, accountId);
    const work = this.works().byPlatform[acc]?.items.find((x) => x.id === String(workId));
    if (!work) throw new CreatorHubError('NOT_OWN_WORK', i18nT('只能下载「本账号作品」列表里的作品，请先在第 2 步读取作品列表'));
    if (def.download !== 'direct') throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 的播放器是分段 / 加密视频流，工作台不保存；请用平台后台自带的下载功能', { p0: platformLabel(def.id) }));
    // 作品页必须还是这条作品本身：页面被重定向 / 自动连播到下一条时不保存（那可能是别人的作品）
    if (!work.url || !samePage(page.url, work.url)) {
      throw new CreatorHubError('WRONG_PAGE', i18nT('作品页已经跳到别的页面（{p0}），没有保存', { p0: String(page.url || '').slice(0, 80) }));
    }
    const media = (page.media || []).map(String).find((u) => /^https?:\/\//i.test(u));
    const record: DownloadRecord = { id: stableId('dl', work.id, String(this.now())), at: this.now(), platform: def.id, ...extraAccount(acc), workId: work.id, title: work.title, state: 'failed' };
    try {
      if (!media) {
        throw new CreatorHubError('NO_MEDIA', (page.media || []).some((u) => /^blob:/i.test(String(u)))
          ? i18nT('这个作品页用的是分段视频流（blob），没有可直接保存的文件；请用平台后台自带的下载功能')
          : i18nT('作品页里没有找到视频地址（可能是图文作品或还没加载出播放器）'));
      }
      if (!this.deps.download) throw new CreatorHubError('NO_DOWNLOADER', 'downloader unavailable');
      const destBase = this.downloadBase(def.id, `${safeFileName(work.title)}-${work.id}`);
      if (!destBase) throw new CreatorHubError('EXISTS', i18nT('同名文件已经存在，按「设置 → 下载」跳过了'));
      // 用这个账号自己的浏览器档案（登录会话）去取；默认账号 = 默认分区
      const profile = browserProfileOf(this.state().accounts[acc]);
      const r = await this.deps.download({ url: media, destBase, referer: String(page.url || ''), ...(profile ? { profile } : {}) });
      record.state = 'done';
      record.path = r.path;
      record.bytes = r.bytes;
    } catch (e) {
      record.error = (e as Error)?.message || String(e);
    }
    const a = this.activity();
    a.downloads = [record, ...a.downloads].slice(0, 200);
    this.deps.io.write(F.activity, a);
    this.audit('download', record.state === 'done' ? `${work.title} → ${record.path}` : `${work.title} · ${record.error}`, def.id, acc);
    return record;
  }
  // ── 风控：冷却 / 探测 / 夜间休眠 ─────────────────────

  /** key：账号 id（默认账号 = 平台 id）。风控按账号分开，夜间休眠全局 */
  gate(key: CreatorPlatformId | string, trigger: ReadTrigger): { probe: boolean } {
    const platform = String(key);
    const now = this.now();
    if (trigger === 'auto') {
      const q = this.quiet();
      const at = new Date(now);
      if (inQuietHours(q, at)) {
        const ends = quietEndsAt(q, at);
        throw new CreatorHubError('QUIET', i18nT('夜间休眠时段（{p0}–{p1}）不做自动读取，{p2} 后继续', { p0: q.start, p1: q.end, p2: fmtClock(ends) }));
      }
    }
    const r = this.state().risk[platform];
    const g = riskGate(r, now);
    if (g.ok) return { probe: g.probe };
    if (g.reason === 'manual') {
      throw new CreatorHubError('RISK_MANUAL', i18nT('{p0} 之前出现过平台验证，当前方案要你确认处理好后在「风控中心」点「我已处理好，解除」才继续读取', { p0: this.accountLabel(platform) }));
    }
    const mins = Math.max(1, Math.ceil(g.waitMs / 60_000));
    throw new CreatorHubError('COOLING', i18nT('{p0} 风控冷却中（第 {p1} 级），还要 {p2} 分钟；到点后下一次读取会先探测一次', { p0: this.accountLabel(platform), p1: r?.level || 1, p2: mins }));
  }

  /** 新建一个账号的风控记录（后加的账号带 accountId） */
  private riskOf(s: StateFile, key: string): PlatformRisk {
    if (s.risk[key]) return s.risk[key];
    const platform = (s.accounts[key]?.platform || platformOfAccountId(key) || key) as CreatorPlatformId;
    return { ...emptyRisk(platform), ...(key !== platform ? { accountId: key } : {}) };
  }

  trip(key: CreatorPlatformId | string, risk: string): string {
    const s = this.state();
    const scenario = scenarioOf(s.settings.scenario);
    const prev = this.riskOf(s, key);
    const next = tripRisk(prev, scenario, risk, this.now());
    s.risk[key] = next;
    const who = this.accountLabel(key);
    const why = next.needsManual
      ? i18nT('{p0} 页面出现了验证 / 访问频繁提示，已停止该平台的全部读取。请在浏览器里由你本人处理（如完成验证），再到「风控中心」点「我已处理好，解除」；工作台不会自动重试或绕过。', { p0: who })
      : i18nT('{p0} 页面出现了验证 / 访问频繁提示，已停止该平台的全部读取，冷却 {p1} 分钟（第 {p2} 级）。请在浏览器里由你本人处理；冷却结束后先探测一次，正常才恢复，工作台不会绕过。', { p0: who, p1: SCENARIOS[scenario].ladderMin[next.level - 1], p2: next.level });
    s.audit.push({ at: this.now(), kind: 'risk.stop', platform: prev.platform, ...extraAccount(key), detail: `${risk} · L${next.level}` });
    this.saveState(s);
    this.notify('risk', i18nT('{p0} 触发平台验证，已暂停读取', { p0: who }), why, `${key}:${next.level}`);
    return why;
  }

  readOk(key: CreatorPlatformId | string): void {
    const s = this.state();
    const r = s.risk[key];
    if (!r || r.level <= 0 || r.needsManual || (r.cooldownUntil || 0) > this.now()) return;
    s.risk[key] = riskProbeOk(r, this.now());
    s.audit.push({ at: this.now(), kind: 'risk.recover', platform: r.platform, ...extraAccount(key), detail: i18nT('冷却后探测正常，已恢复') });
    this.saveState(s);
  }

  /** 风控中心：现在就探测一次（下一次读取就是探测） */
  riskProbeNow(platform: unknown, accountId?: unknown): PlatformRisk {
    const def = this.def(platform);
    const key = this.accountKeyFor(def.id, accountId);
    const s = this.state();
    s.risk[key] = riskManualProbe(this.riskOf(s, key), this.now(), 'user');
    s.audit.push({ at: this.now(), kind: 'risk.probe', platform: def.id, ...extraAccount(key), detail: i18nT('人工发起探测') });
    this.saveState(s);
    return s.risk[key];
  }

  /** 风控中心：人工解除（留记录） */
  riskClear(platform: unknown, accountId?: unknown): PlatformRisk {
    const def = this.def(platform);
    const key = this.accountKeyFor(def.id, accountId);
    const s = this.state();
    s.risk[key] = riskManualClear(this.riskOf(s, key), this.now(), 'user');
    s.audit.push({ at: this.now(), kind: 'risk.clear', platform: def.id, ...extraAccount(key), detail: i18nT('人工解除风控') });
    this.saveState(s);
    return s.risk[key];
  }

  // ── 通知 ──────────────────────────────────────────────

  private sealChannel(ch: NotifyChannel): NotifyChannel {
    const seal = this.deps.seal;
    if (!seal) return ch;
    const enc = (v?: string) => (v && !SEALED.test(v) ? `sealed:${seal.seal(v)}` : v);
    return { ...ch, ...(ch.url ? { url: enc(ch.url) } : {}), ...(ch.secret ? { secret: enc(ch.secret) } : {}), ...(ch.token ? { token: enc(ch.token) } : {}) };
  }

  private openChannel(ch: NotifyChannel): NotifyChannel {
    const seal = this.deps.seal;
    const dec = (v?: string) => {
      if (!v || !SEALED.test(v)) return v;
      try { return seal ? seal.open(v.replace(SEALED, '')) : ''; } catch { return ''; }
    };
    return { ...ch, ...(ch.url ? { url: dec(ch.url) } : {}), ...(ch.secret ? { secret: dec(ch.secret) } : {}), ...(ch.token ? { token: dec(ch.token) } : {}) };
  }

  /** 新增 / 修改渠道。界面上打码显示的字段原样传回来 = 不改 */
  saveChannel(input: Partial<NotifyChannel>): NotifyChannel {
    const kinds = ['desktop', 'dingtalk', 'wecom', 'feishu', 'bark', 'telegram'];
    const s = this.state();
    const id = input.id ? String(input.id) : '';
    const existing = id ? s.notifyChannels.find((c) => c.id === id) : undefined;
    const old = existing ? this.openChannel(existing) : undefined;
    const kind = (existing?.kind || (kinds.includes(String(input.kind)) ? input.kind : '')) as NotifyChannel['kind'];
    if (!kind) throw new CreatorHubError('BAD_CHANNEL', i18nT('不认识的通知渠道'));
    if (kind === 'desktop' && !existing) throw new CreatorHubError('BAD_CHANNEL', i18nT('桌面通知已经有了'));
    const masked = old ? maskChannel(old) : undefined;
    const keep = (field: 'url' | 'secret' | 'token', v: unknown) => {
      const str = v === undefined ? undefined : String(v).trim();
      if (str === undefined || (masked && str === masked[field])) return old?.[field];
      return str || undefined;
    };
    const ch: NotifyChannel = {
      id: existing?.id || stableId('ch', kind, String(this.now())),
      kind,
      name: tidyText(String(input.name ?? existing?.name ?? '')).slice(0, 40),
      enabled: input.enabled === undefined ? existing?.enabled ?? true : !!input.enabled,
      ...(kind !== 'desktop' && kind !== 'telegram' ? { url: keep('url', input.url) } : {}),
      ...(kind === 'dingtalk' || kind === 'feishu' ? { secret: keep('secret', input.secret) } : {}),
      ...(kind === 'telegram' ? { token: keep('token', input.token), chatId: String(input.chatId ?? old?.chatId ?? '').trim() } : {}),
    };
    const bad = validateChannel(ch, !!this.deps.allowLoopbackNotify);
    if (bad) throw new CreatorHubError('BAD_CHANNEL', channelError(bad));
    const sealed = this.sealChannel(ch);
    s.notifyChannels = existing ? s.notifyChannels.map((c) => (c.id === ch.id ? sealed : c)) : [...s.notifyChannels, sealed];
    s.audit.push({ at: this.now(), kind: 'notify.channel', detail: `${kind} · ${ch.name || ch.id}` });
    this.saveState(s);
    return maskChannel(ch);
  }

  removeChannel(id: unknown): void {
    const s = this.state();
    if (String(id) === 'desktop') throw new CreatorHubError('BAD_CHANNEL', i18nT('桌面通知不能删除，可以关闭'));
    s.notifyChannels = s.notifyChannels.filter((c) => c.id !== String(id));
    this.saveState(s);
  }

  /** 发一条测试通知（只发给这个渠道；不给 id 发给全部启用的） */
  async testNotify(id?: unknown): Promise<NotifyLogEntry> {
    const s = this.state();
    const list = s.notifyChannels.filter((c) => (id ? c.id === String(id) : c.enabled)).map((c) => ({ ...this.openChannel(c), enabled: true }));
    if (!list.length) throw new CreatorHubError('NO_CHANNEL', i18nT('没有可用的通知渠道'));
    if (!this.deps.sendNotify) throw new CreatorHubError('NO_SENDER', 'sender unavailable');
    const entry = await this.deps.sendNotify(list, { event: 'test', title: i18nT('TotalClaw 测试通知'), body: i18nT('多平台内容运营工作台的通知渠道已连通') });
    this.pushNotifyLog(entry);
    return entry;
  }

  private pushNotifyLog(entry: NotifyLogEntry): void {
    const s = this.state();
    s.notifyLog = [...s.notifyLog, entry].slice(-MAX_LOG);
    this.saveState(s);
  }

  private eventListeners: Array<(e: HubEvent) => void> = [];

  onEvent(fn: (e: HubEvent) => void): () => void {
    this.eventListeners.push(fn);
    return () => { this.eventListeners = this.eventListeners.filter((x) => x !== fn); };
  }

  sealText(plain: string): string {
    const seal = this.deps.seal;
    if (!plain || !seal || SEALED.test(plain)) return plain;
    try { return `sealed:${seal.seal(plain)}`; } catch { return plain; }
  }

  openText(stored: string): string {
    if (!stored || !SEALED.test(stored)) return stored;
    try { return this.deps.seal ? this.deps.seal.open(stored.replace(SEALED, '')) : ''; } catch { return ''; }
  }

  notify(event: NotifyEventKind, title: string, body: string, dedupeKey?: string): void {
    try {
      const s = this.state();
      const key = `${event}:${dedupeKey || ''}`;
      const now = this.now();
      if (s.notifyLast[key] && now - s.notifyLast[key] < DEDUPE_MS) return;
      s.notifyLast = Object.fromEntries(Object.entries({ ...s.notifyLast, [key]: now }).filter(([, at]) => now - at < DEDUPE_MS * 4));
      this.saveState(s);
      // Webhook 订阅按自己的事件勾选派发，不受下面「提醒开关」影响
      for (const fn of this.eventListeners) {
        try { fn({ event, title, body, at: now }); } catch { /* 订阅方出错不影响提醒 */ }
      }
      if (this.settings().notifyEvents?.[event] === false) return;
      const channels = s.notifyChannels.filter((c) => c.enabled).map((c) => this.openChannel(c));
      if (!channels.length || !this.deps.sendNotify) return;
      void this.deps.sendNotify(channels, { event, title, body }).then((entry) => this.pushNotifyLog(entry)).catch(() => { /* 通知失败不影响主流程 */ });
    } catch { /* 同上 */ }
  }

  // ── 统一任务队列（读页面 / 监控 / 下载 / 发布 / 导出都记在这里） ──

  tasks(): TasksFile {
    const t = this.deps.io.read<Partial<TasksFile>>(F.tasks, {});
    return { items: Array.isArray(t.items) ? t.items : [] };
  }

  private saveTasks(t: TasksFile): void {
    const live = t.items.filter((x) => x.state === 'queued' || x.state === 'running' || x.state === 'waiting' || x.state === 'review');
    const done = t.items.filter((x) => !live.includes(x)).sort((a, b) => (a.finishedAt || a.createdAt) - (b.finishedAt || b.createdAt));
    t.items = [...done.slice(-Math.max(0, MAX_TASKS - live.length)), ...live].sort((a, b) => a.createdAt - b.createdAt);
    this.deps.io.write(F.tasks, t);
  }

  /** 新建或更新一条任务（渲染层驱动执行；这里只做校验与存储） */
  upsertTask(input: Partial<HubTask>): HubTask {
    const t = this.tasks();
    const id = input.id ? String(input.id).slice(0, 80) : '';
    const now = this.now();
    const states: TaskState[] = ['queued', 'running', 'waiting', 'done', 'failed', 'cancelled', 'review', 'skipped'];
    const existing = id ? t.items.find((x) => x.id === id) : undefined;
    // 已取消的任务不会因为跑完的那一刻写回而「复活」
    if (existing?.state === 'cancelled' && input.state && input.state !== 'cancelled') return existing;
    const state = states.includes(input.state as TaskState) ? (input.state as TaskState) : existing?.state || 'queued';
    const base: HubTask = existing || {
      id: id || stableId('task', String(input.type || ''), String(input.platform || ''), String(now), String(Math.random())),
      type: (input.type || 'works.read') as HubTask['type'],
      title: '',
      state: 'queued',
      trigger: 'manual',
      createdAt: now,
    };
    const next: HubTask = {
      ...base,
      ...(input.type && !existing ? { type: input.type } : {}),
      ...(input.platform !== undefined ? (isCreatorPlatformId(input.platform) ? { platform: input.platform } : {}) : {}),
      ...(input.accountId !== undefined && platformOfAccountId(input.accountId) && !isDefaultAccountId(input.accountId) ? { accountId: String(input.accountId) } : {}),
      ...(input.title !== undefined ? { title: tidyText(String(input.title)).slice(0, 120) } : {}),
      ...(input.trigger ? { trigger: (['manual', 'schedule', 'patrol', 'batch'].includes(input.trigger) ? input.trigger : 'manual') as HubTask['trigger'] } : {}),
      ...(input.ref !== undefined ? { ref: String(input.ref).slice(0, 120) } : {}),
      ...(input.estimateSec !== undefined ? { estimateSec: Math.max(1, Math.min(3600, Number(input.estimateSec) || 60)) } : {}),
      state,
    };
    if (input.stage !== undefined) next.stage = tidyText(String(input.stage)).slice(0, 120);
    if (input.progress !== undefined) next.progress = Math.max(0, Math.min(1, Number(input.progress) || 0));
    if (input.note !== undefined) next.note = tidyText(String(input.note)).slice(0, 300);
    if (input.diag !== undefined) next.diag = tidyText(String(input.diag)).slice(0, 400);
    if (state === 'running' && !next.startedAt) next.startedAt = now;
    if (state === 'waiting' || state === 'skipped') {
      next.waitReason = tidyText(String(input.waitReason || next.waitReason || '')).slice(0, 200);
      next.waitUntil = Number(input.waitUntil) || next.waitUntil;
    } else {
      delete next.waitReason;
      delete next.waitUntil;
    }
    if (state === 'failed') next.error = tidyText(String(input.error || next.error || '')).slice(0, 300);
    if (state === 'done' || state === 'failed' || state === 'cancelled' || state === 'skipped') next.finishedAt = now;
    t.items = existing ? t.items.map((x) => (x.id === next.id ? next : x)) : [...t.items, next];
    this.saveTasks(t);
    if (state === 'failed' && existing?.state !== 'failed' && next.trigger !== 'manual') {
      this.notify('task_failed', i18nT('后台任务失败：{p0}', { p0: next.title }), next.error || '', next.id);
    }
    return next;
  }

  cancelTask(id: unknown): HubTask | undefined {
    const t = this.tasks();
    const it = t.items.find((x) => x.id === String(id));
    if (!it || ['done', 'failed', 'cancelled', 'skipped'].includes(it.state)) return it;
    it.state = 'cancelled';
    it.finishedAt = this.now();
    this.saveTasks(t);
    this.audit('task.cancel', it.title, it.platform);
    return it;
  }

  /** 批量停止：排队 / 等待中的全部取消（正在跑的那条在当前阶段结束后停） */
  cancelAllTasks(): number {
    const t = this.tasks();
    let n = 0;
    for (const it of t.items) {
      if (it.state === 'queued' || it.state === 'waiting' || it.state === 'running') {
        it.state = 'cancelled';
        it.finishedAt = this.now();
        n += 1;
      }
    }
    this.saveTasks(t);
    if (n) this.audit('task.cancel', i18nT('批量停止 {p0} 条任务', { p0: n }));
    return n;
  }

  /** 结果不确定的任务由人核对：done = 确认完成，failed = 没完成 */
  resolveTask(id: unknown, outcome: unknown, note?: unknown): HubTask {
    const t = this.tasks();
    const it = t.items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条任务'));
    it.state = outcome === 'done' ? 'done' : 'failed';
    it.finishedAt = this.now();
    if (note !== undefined) it.note = tidyText(String(note)).slice(0, 300);
    if (it.state === 'failed' && !it.error) it.error = i18nT('人工核对：未完成');
    this.saveTasks(t);
    this.audit('task.resolve', `${it.title} · ${it.state}`, it.platform);
    return it;
  }

  clearFinishedTasks(): number {
    const t = this.tasks();
    const before = t.items.length;
    t.items = t.items.filter((x) => !['done', 'failed', 'cancelled', 'skipped'].includes(x.state));
    this.deps.io.write(F.tasks, t);
    return before - t.items.length;
  }

  /**
   * 应用启动时：上次没跑完 / 没结束的任务一律收尾，不留在队列里挂着。
   *   - 手动任务跑到一半被关：标失败（是你点的、没做完，照实说；你可以再点一次）；
   *   - 后台任务（定时 / 巡检 / 批量）跑到一半被关：记「已跳过」并写明原因 —— 任务只是一条记录，真正干活的是
   *     渲染层的一次性动作，重启后没有谁能接着跑同一条；而后台计划每次 tick 自己判断哪条到点了，会按计划重新发起，
   *     不需要、也不该另外替你补跑（补跑等于在你不在场时多打开一次平台页面）；
   *   - 旧版本留下的「排队中 / 重启后恢复」「等待中」同理：从来没有执行者，收成「已跳过」，原因照留。
   */
  recoverTasks(): { skipped: number; failed: number } {
    const t = this.tasks();
    let skipped = 0;
    let failed = 0;
    const now = this.now();
    const restartReason = i18nT('应用重启时这次没跑完：不会自动补跑，到点会由后台计划重新发起');
    for (const it of t.items) {
      if (it.state === 'waiting' || it.state === 'queued') {
        it.state = 'skipped';
        if (!it.waitReason) it.waitReason = restartReason;
        it.finishedAt = it.finishedAt || now;
        delete it.stage;
        delete it.progress;
        skipped += 1;
        continue;
      }
      if (it.state !== 'running') continue;
      if (it.trigger !== 'manual') {
        it.state = 'skipped';
        it.waitReason = restartReason;
        it.finishedAt = now;
        delete it.stage;
        delete it.progress;
        skipped += 1;
      } else {
        it.state = 'failed';
        it.error = i18nT('应用关闭时任务还没跑完，已中断');
        it.finishedAt = now;
        failed += 1;
      }
    }
    if (skipped || failed) this.saveTasks(t);
    return { skipped, failed };
  }

  // ── 账号矩阵：备注 / 标签 / 置顶 / 人设组 / 退役 ─────

  /** 备注 / 标签 / 置顶 / 人设组都按账号（传平台 id = 这个平台的默认账号） */
  private metaKey(raw: unknown, s: StateFile = this.state()): string {
    const id = String(raw ?? '');
    if (isCreatorPlatformId(id)) return id;
    if (s.accounts[id]) return id;
    throw new CreatorHubError('NO_ACCOUNT', i18nT('找不到这个账号（可能已经删除）'));
  }

  setAccountMeta(platform: unknown, patch: Partial<AccountMeta>): AccountMeta {
    const s = this.state();
    const key = this.metaKey(platform, s);
    const cur: AccountMeta = { ...(s.meta[key] || {}) };
    if (patch.alias !== undefined) cur.alias = tidyText(String(patch.alias)).slice(0, 40) || undefined;
    if (patch.remark !== undefined) cur.remark = tidyText(String(patch.remark)).slice(0, 200) || undefined;
    if (patch.tags !== undefined) cur.tags = normalizeTags(patch.tags);
    if (patch.pinned !== undefined) cur.pinned = !!patch.pinned;
    if (patch.groupId !== undefined) {
      const gid = String(patch.groupId || '');
      if (gid && !s.groups.some((g) => g.id === gid)) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个人设组'));
      cur.groupId = gid || undefined;
    }
    s.meta[key] = cur;
    this.saveState(s);
    return cur;
  }

  /** 批量：划组 / 加标签 / 去标签 / 置顶（ids 是账号 id；默认账号的 id 就是平台 id） */
  batchAccountMeta(platforms: unknown, op: { groupId?: unknown; addTags?: unknown; removeTags?: unknown; pinned?: unknown }): number {
    const s = this.state();
    const ids = [...new Set((Array.isArray(platforms) ? platforms : []).map(String))].filter((id) => isCreatorPlatformId(id) || !!s.accounts[id]);
    if (!ids.length) throw new CreatorHubError('NO_SELECTION', i18nT('先勾选账号'));
    const add = op.addTags !== undefined ? normalizeTags(op.addTags) : [];
    const remove = new Set(op.removeTags !== undefined ? normalizeTags(op.removeTags) : []);
    if (op.groupId !== undefined && op.groupId && !s.groups.some((g) => g.id === String(op.groupId))) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个人设组'));
    for (const id of ids) {
      const cur: AccountMeta = { ...(s.meta[id] || {}) };
      if (op.groupId !== undefined) cur.groupId = String(op.groupId || '') || undefined;
      if (add.length || remove.size) cur.tags = normalizeTags([...(cur.tags || []).filter((x) => !remove.has(x)), ...add]);
      if (op.pinned !== undefined) cur.pinned = !!op.pinned;
      s.meta[id] = cur;
    }
    s.audit.push({ at: this.now(), kind: 'account.batch', detail: `${ids.join(',')}` });
    this.saveState(s);
    return ids.length;
  }

  saveGroup(input: Partial<PersonaGroup>): PersonaGroup {
    const s = this.state();
    const name = tidyText(String(input.name || '')).slice(0, 30);
    if (!name) throw new CreatorHubError('EMPTY', i18nT('请填写组名'));
    const color = /^#[0-9a-f]{6}$/i.test(String(input.color || '')) ? String(input.color) : '#6366f1';
    const existing = input.id ? s.groups.find((g) => g.id === String(input.id)) : undefined;
    if (!existing && s.groups.length >= MAX_GROUPS) throw new CreatorHubError('TOO_MANY', i18nT('最多 {p0} 个人设组', { p0: MAX_GROUPS }));
    if (s.groups.some((g) => g.name === name && g.id !== existing?.id)) throw new CreatorHubError('DUPLICATE', i18nT('已经有同名的组了'));
    const g: PersonaGroup = { id: existing?.id || stableId('group', name, String(this.now())), name, color, purpose: tidyText(String(input.purpose || '')).slice(0, 120) || undefined, createdAt: existing?.createdAt || this.now() };
    s.groups = existing ? s.groups.map((x) => (x.id === g.id ? g : x)) : [...s.groups, g];
    this.saveState(s);
    return g;
  }

  removeGroup(id: unknown): void {
    const s = this.state();
    s.groups = s.groups.filter((g) => g.id !== String(id));
    for (const m of Object.values(s.meta)) if (m.groupId === String(id)) delete m.groupId;
    this.saveState(s);
  }

  /** 退役：删掉账号登录记录与资料（作品 / 评论 / 发布等历史保留）。旧 action，等同 removeAccount */
  retireAccount(platform: unknown): void {
    this.removeAccount(platform);
  }

  /**
   * 添加同一平台的另一个账号（A10）：给它一个新的独立浏览器档案，登录由你本人在那个档案的页面里完成。
   * profiles = 宿主内置浏览器支持独立档案（渲染层按 backendStatus 判断后传来）；不支持就不加 ——
   * 绝不让两个「账号」共用同一个登录会话。外部 Chrome 的平台（YouTube）只支持一个账号。
   */
  addAccount(platform: unknown, opts: { profiles?: unknown; alias?: unknown } = {}): CreatorAccount {
    const def = this.def(platform);
    if (opts.profiles !== true) {
      throw new CreatorHubError('PROFILES_UNSUPPORTED', i18nT('当前 App 的内置浏览器还不支持独立浏览器档案，同一平台只能登录一个账号；升级到 App {p0} 及以上后再添加', { p0: MULTI_ACCOUNT_MIN_APP }));
    }
    if (def.browser === 'external') {
      throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 在外部 Chrome 里登录，暂时只支持一个账号', { p0: platformLabel(def.id) }));
    }
    const s = this.state();
    const list = accountsOf(s.accounts, def.id, true);
    if (list.length >= MAX_ACCOUNTS_PER_PLATFORM) throw new CreatorHubError('TOO_MANY', i18nT('一个平台最多 {p0} 个账号', { p0: MAX_ACCOUNTS_PER_PLATFORM }));
    const usedProfiles = new Set(Object.values(s.accounts).map((a) => a.browserProfile).filter(Boolean));
    let ids = newAccountIds(def.id, randomShort());
    for (let i = 0; i < 20 && (s.accounts[ids.id] || usedProfiles.has(ids.browserProfile)); i += 1) ids = newAccountIds(def.id, randomShort());
    if (s.accounts[ids.id]) throw new CreatorHubError('BUSY', i18nT('没能生成新账号，请再试一次'));
    const now = this.now();
    // 添加时间严格递增：同一平台「账号 N」的编号按添加先后，不会因为同一毫秒加了两个而前后颠倒
    const createdAt = Math.max(now, ...list.map((a) => (a.createdAt || 0) + 1));
    const acc: CreatorAccount = {
      id: ids.id, platform: def.id, browserProfile: ids.browserProfile, createdAt, status: 'unknown',
      note: i18nT('新账号：点「打开登录页」，在它自己的浏览器页面里登录'),
    };
    s.accounts[acc.id!] = acc;
    const alias = tidyText(String(opts.alias || '')).slice(0, 40);
    if (alias) s.meta[acc.id!] = { ...(s.meta[acc.id!] || {}), alias };
    s.audit.push({ at: now, kind: 'account.add', platform: def.id, accountId: acc.id, detail: i18nT('添加账号（独立浏览器档案 {p0}）', { p0: ids.browserProfile }) });
    this.saveState(s);
    return acc;
  }

  /**
   * 删除账号（A19）：登录记录、资料、备注、风控与频率记录删掉；作品 / 评论 / 发布等历史保留。
   * 返回它的浏览器档案名（后加的账号才有）：渲染层接着清掉这个档案 = 这个账号在本机退出登录。
   * 默认账号用的是默认分区（和其它平台共用），这里不清，说明里写清楚。
   */
  removeAccount(raw: unknown): { id: string; platform: CreatorPlatformId; browserProfile?: string } {
    const s = this.state();
    const id = String(raw ?? '');
    const platform = (s.accounts[id]?.platform || platformOfAccountId(id)) as CreatorPlatformId | null;
    if (!platform || (!isCreatorPlatformId(id) && !s.accounts[id])) throw new CreatorHubError('NO_ACCOUNT', i18nT('找不到这个账号（可能已经删除）'));
    const profile = browserProfileOf(s.accounts[id]);
    delete s.accounts[id];
    delete s.profiles[id];
    if (!isDefaultAccountId(id)) {
      delete s.meta[id];
      delete s.risk[id];
      for (const k of Object.keys(s.guards)) if (k.endsWith(`:${id}`)) delete s.guards[k];
      if (profile) delete s.monitorLogs[profile];
    }
    s.audit.push({ at: this.now(), kind: isDefaultAccountId(id) ? 'account.retire' : 'account.remove', platform, ...extraAccount(id), detail: i18nT('删除账号记录（历史数据保留）') });
    this.saveState(s);
    return { id, platform, ...(profile ? { browserProfile: profile } : {}) };
  }

  // ── 小红书 / 海外小红书：主站登录单独检测 ──────────────

  checkMainLogin(platform: unknown, page: PageCapture, accountId?: unknown): CreatorAccount {
    const def = this.def(platform);
    if (!def.urls.main) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 没有单独的主站登录', { p0: platformLabel(def.id) }));
    const key = this.accountKeyFor(def.id, accountId);
    const risk = detectRisk(page);
    if (risk) this.trip(key, risk);
    const foreign = !urlBelongsToPlatform(def, page.url);
    const verdict = risk || foreign ? { status: 'unknown' as AccountStatus, reason: 'risk' } : detectLogin(page);
    const s = this.state();
    const prev = s.accounts[key] || { platform: def.id, status: 'unknown' as AccountStatus };
    s.accounts[key] = {
      ...prev,
      id: key,
      mainStatus: verdict.status,
      mainCheckedAt: this.now(),
      mainNote: verdict.status === 'logged_in'
        ? i18nT('主站已登录（可以看笔记与评论通知）')
        : verdict.status === 'logged_out'
          ? i18nT('主站未登录：评论通知页要登录主站才看得到')
          : i18nT('无法从主站页面判断是否已登录'),
    };
    s.audit.push({ at: this.now(), kind: 'login.main', platform: def.id, ...extraAccount(key), detail: verdict.status });
    this.saveState(s);
    if (!risk && !foreign) this.readOk(key);
    return s.accounts[key];
  }

  // ── 账号资料与粉丝数（A09 / J03 / J04） ────────────────

  beginProfileRead(platform: unknown, trigger?: unknown, accountId?: unknown): { url: string; browser: CreatorPlatformDef['browser']; accountId: string } {
    const def = this.def(platform);
    const acc = this.accountKeyFor(def.id, accountId);
    const s = this.state();
    if (s.accounts[acc]?.status !== 'logged_in') {
      throw new CreatorHubError('NOT_LOGGED_IN', i18nT('{p0} 还没有确认登录：请先在「平台账号」登录你自己的账号并检测登录态', { p0: this.accountLabel(acc) }));
    }
    const url = def.worksOnProfile ? s.accounts[acc]?.profileUrl || '' : def.urls.profile || def.urls.login;
    if (!url) throw new CreatorHubError('NO_PROFILE', i18nT('{p0} 的资料在你本人主页上：请先在「平台账号」填写你自己的主页链接', { p0: this.accountLabel(acc) }));
    this.gate(acc, trigger === 'auto' ? 'auto' : 'manual');
    const gap = SCENARIOS[scenarioOf(s.settings.scenario)].readGapSec;
    const key = `profile:${acc}`;
    const wait = Math.ceil(((s.guards[key] || 0) + gap * 1000 - this.now()) / 1000);
    if (wait > 0) throw new CreatorHubError('TOO_SOON', i18nT('为避免频繁访问平台，同一页面 {p0} 秒内只读一次，请 {p1} 秒后再试', { p0: gap, p1: wait }));
    s.guards[key] = this.now();
    this.saveState(s);
    return { url, browser: def.browser, accountId: acc };
  }

  async ingestProfile(platform: unknown, page: PageCapture, accountId?: unknown): Promise<AccountProfile> {
    const def = this.def(platform);
    const acc = this.accountKeyFor(def.id, accountId);
    this.assertNoRisk(def, page, acc);
    const profileUrl = this.state().accounts[acc]?.profileUrl || '';
    assertNotLoginPage(def, page);
    const own = def.worksOnProfile ? urlHasPrefix(page.url, profileUrl) : urlHasPrefix(page.url, def.consolePrefix) || urlHasPrefix(page.url, def.urls.profile || '');
    if (!own) throw new CreatorHubError('NOT_OWN_PAGE', i18nT('这不是你本账号的页面（{p0}），没有读取', { p0: String(page.url || '').slice(0, 80) }));
    if (compactText(page.text).length < 20 && !hasApiData(page)) throw new CreatorHubError('EMPTY_PAGE', i18nT('页面还没加载出内容，请等页面显示出来后再读'));
    const now = this.now();
    const profile: AccountProfile = { ...(await extractProfile(this, def, page, now, acc)), ...extraAccount(acc) };
    const s = this.state();
    s.profiles[acc] = profile;
    const date = localDate(now);
    s.followerSnapshots = [...s.followerSnapshots.filter((x) => !(accountKey(x) === acc && x.date === date)), { platform: def.id, ...extraAccount(acc), date, followers: profile.metrics.followers ?? null }]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-MAX_SNAPSHOT_DAYS * this.snapshotSlots());
    s.audit.push({ at: now, kind: 'profile.read', platform: def.id, ...extraAccount(acc), detail: PROFILE_METRIC_KEYS.map((k) => `${k}=${profile.raw[k] ?? '-'}`).join(' ') });
    this.saveState(s);
    this.readOk(acc);
    return profile;
  }

  /** 每日快照保留条数：每个账号 180 天（至少按 11 个平台算） */
  private snapshotSlots(): number {
    return Math.max(11, Object.keys(this.state().accounts).length);
  }

  /**
   * 登录态巡检：该查的账号（之前确认过登录、超过巡检间隔没查过的），一次一个由渲染层跑。
   * 返回账号 id（默认账号的 id 就是平台 id）。
   */
  patrolDue(): string[] {
    const st = this.settings();
    const hours = Number(st.patrolHours) || 0;
    if (!hours) return [];
    const now = this.now();
    const s = this.state();
    return accountList(s.accounts, this.platforms().map((p) => p.id))
      .filter((a) => a.status === 'logged_in' && now - (a.checkedAt || 0) >= hours * 3_600_000)
      .sort((a, b) => (a.checkedAt || 0) - (b.checkedAt || 0))
      .map((a) => a.id!);
  }

  // ── 配置导出 / 导入（Z05）：不含登录状态、不含密钥 ─────

  exportConfig(): Record<string, unknown> {
    const s = this.state();
    return {
      kind: 'totalclaw-creator-hub-config',
      version: 1,
      exportedAt: new Date(this.now()).toISOString(),
      settings: { ...this.settings(), downloadDir: undefined },
      groups: s.groups,
      accountMeta: s.meta,
      profileUrls: Object.fromEntries(Object.entries(s.accounts).filter(([, a]) => a.profileUrl).map(([k, a]) => [k, a.profileUrl])),
      monitors: this.monitors().items.map((m) => ({ platform: m.platform, kind: m.kind, query: m.query, intervalHours: m.intervalHours })),
      notifyChannels: s.notifyChannels.map((c) => ({ kind: c.kind, name: c.name, enabled: c.enabled })),
    };
  }

  importConfig(raw: unknown): { settings: boolean; groups: number; monitors: number; skipped: number } {
    const cfg = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
    if (cfg.kind !== 'totalclaw-creator-hub-config') throw new CreatorHubError('BAD_CONFIG', i18nT('这不是多平台内容运营工作台导出的配置文件'));
    let settings = false;
    if (cfg.settings && typeof cfg.settings === 'object') {
      const { downloadDir: _ignore, ...rest } = cfg.settings;
      this.setSettings(rest);
      settings = true;
    }
    let groups = 0;
    const idMap = new Map<string, string>();
    for (const g of Array.isArray(cfg.groups) ? cfg.groups : []) {
      try {
        const exist = this.state().groups.find((x) => x.name === tidyText(String(g?.name || '')));
        const saved = exist || this.saveGroup({ name: g?.name, color: g?.color, purpose: g?.purpose });
        idMap.set(String(g?.id || ''), saved.id);
        if (!exist) groups += 1;
      } catch { /* 坏的跳过 */ }
    }
    // 按账号 id：默认账号（= 平台 id）一定能对上；后加的账号只有这台电脑上也有同一个账号时才对得上，对不上就跳过
    for (const [pid, m] of Object.entries(cfg.accountMeta && typeof cfg.accountMeta === 'object' ? cfg.accountMeta : {})) {
      if (!isCreatorPlatformId(pid) && !this.state().accounts[pid]) continue;
      const meta = (m || {}) as AccountMeta;
      try { this.setAccountMeta(pid, { alias: meta.alias, tags: meta.tags, pinned: meta.pinned, groupId: meta.groupId ? idMap.get(meta.groupId) || '' : '' }); } catch { /* 跳过 */ }
    }
    for (const [pid, url] of Object.entries(cfg.profileUrls && typeof cfg.profileUrls === 'object' ? cfg.profileUrls : {})) {
      try { this.setProfile(platformOfAccountId(pid) || pid, url, pid); } catch { /* 跳过 */ }
    }
    let monitors = 0;
    let skipped = 0;
    for (const m of Array.isArray(cfg.monitors) ? cfg.monitors : []) {
      try { this.saveMonitor(m); monitors += 1; } catch { skipped += 1; }
    }
    this.audit('config.import', `groups=${groups} monitors=${monitors} skipped=${skipped}`);
    return { settings, groups, monitors, skipped };
  }
}

/** 评论上限：超了先丢最早的「已发出 / 已跳过」，还超再丢最早的 */
function trimComments(items: CreatorComment[]): CreatorComment[] {
  if (items.length <= MAX_COMMENTS) return items;
  const done = items.filter((x) => x.status === 'sent' || x.status === 'skipped').sort((a, b) => a.fetchedAt - b.fetchedAt);
  const drop = new Set(done.slice(0, items.length - MAX_COMMENTS).map((x) => x.id));
  const kept = items.filter((x) => !drop.has(x.id));
  return kept.length <= MAX_COMMENTS ? kept : kept.slice(kept.length - MAX_COMMENTS);
}

/** 监控间隔：不小于 min 的最近一档 */
function nextInterval(min: number): MonitorInterval {
  return (MONITOR_INTERVALS.filter((x) => x >= min)[0] ?? 24) as MonitorInterval;
}

function normalizeTags(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw : String(raw || '').split(/[,，、\s]+/);
  return [...new Set(list.map((x) => tidyText(String(x || '')).slice(0, 16)).filter(Boolean))].slice(0, MAX_TAGS);
}

/** 后加的账号才写 accountId（默认账号的数据与旧版本一模一样，不多一个字段） */
function extraAccount(key: string | undefined): { accountId?: string } {
  return key && !isDefaultAccountId(key) && platformOfAccountId(key) ? { accountId: key } : {};
}

function randomShort(): string {
  let out = '';
  while (out.length < 6) out += Math.random().toString(36).slice(2);
  return out.replace(/[^a-z0-9]/g, '').slice(0, 6).padEnd(6, '0');
}

function fmtClock(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function channelError(code: string): string {
  switch (code) {
    case 'not_https': return i18nT('地址必须是 https');
    case 'not_official': return i18nT('地址不是这家机器人的官方域名，请粘贴机器人设置里给的 Webhook 地址');
    case 'bad_token': return i18nT('Telegram 机器人 token 格式不对');
    case 'bad_chat': return i18nT('Telegram chat id 格式不对');
    default: return i18nT('地址格式不对');
  }
}
