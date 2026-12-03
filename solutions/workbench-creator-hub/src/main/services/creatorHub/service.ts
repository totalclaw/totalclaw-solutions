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
  AccountStatus, AuditEntry, CommentStatus, CreatorAccount, CreatorComment, CreatorHubBoot, CreatorHubSettings,
  DownloadRecord, MonitorInterval, MonitorKind, MonitorTarget, PageCapture, PlatformWorks, PublishPlatformState,
  PublishRecord, WorksSnapshot,
} from '../../../shared/creatorHub/types';
import {
  captionPrompt, commentsPrompt, compactText, csvCell, detectLogin, detectRisk, localDate, monitorPrompt,
  parseJsonLoose, tidyText, replyPrompt, stableId, verifyComments, verifyMonitorItems, verifyWorks, worksPrompt,
} from './extract';

export const DATA_DIR = 'creator-hub';
const F = {
  state: `${DATA_DIR}/state.json`,
  works: `${DATA_DIR}/works.json`,
  comments: `${DATA_DIR}/comments.json`,
  monitors: `${DATA_DIR}/monitors.json`,
  activity: `${DATA_DIR}/activity.json`,
};

/** 同一平台同类页面（作品 / 评论）两次读取的最小间隔 */
export const READ_GAP_SEC = 60;
/** 同一条监控两次手动查看的最小间隔 */
export const MONITOR_MANUAL_GAP_MIN = 30;
/** 全部监控每小时合计最多查几次 */
export const MONITOR_HOURLY_CAP = 6;
export const MAX_MONITORS = 20;
const MONITOR_INTERVALS: readonly MonitorInterval[] = [0, 6, 12, 24];
/** 一次监控读取的锁：渲染层崩了也不会永远占着 */
const MONITOR_LOCK_MS = 3 * 60_000;
const MAX_COMMENTS = 600;
const MAX_AUDIT = 300;
const MAX_RUNS_PER_MONITOR = 20;
const MAX_SNAPSHOT_DAYS = 120;

export interface HubIo {
  read<T>(rel: string, fallback: T): T;
  write(rel: string, value: unknown): void;
  dataPath(rel: string): string;
}

export interface DownloadRequest {
  url: string;
  /** 目标文件（不含扩展名，下载器按内容类型补） */
  destBase: string;
  referer: string;
}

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
}

interface StateFile {
  accounts: Record<string, CreatorAccount>;
  settings: CreatorHubSettings;
  audit: AuditEntry[];
  /** 读页面频率闸门：key → 上次放行时刻 */
  guards: Record<string, number>;
  /** 最近一小时内监控放行的时刻（每小时合计上限） */
  monitorLog: number[];
}
interface WorksFile { byPlatform: Record<string, PlatformWorks>; snapshots: WorksSnapshot[] }
interface CommentsFile { items: CreatorComment[] }
interface MonitorsFile { items: MonitorTarget[] }
interface ActivityFile { publishes: PublishRecord[]; downloads: DownloadRecord[] }

export class CreatorHubError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

/** 平台显示名（报错 / 留痕文案用；渲染层有同一份映射） */
export function platformLabel(id: CreatorPlatformId): string {
  switch (id) {
    case 'douyin': return i18nT('抖音');
    case 'xiaohongshu': return i18nT('小红书');
    case 'rednote': return i18nT('海外小红书');
    case 'kuaishou': return i18nT('快手');
    case 'wxchannels': return i18nT('视频号');
    case 'tiktok': return 'TikTok';
    case 'bilibili': return i18nT('哔哩哔哩');
    case 'instagram': return 'Instagram';
    case 'twitter': return 'X';
    case 'facebook': return 'Facebook';
    case 'youtube': return 'YouTube';
    default: return String(id);
  }
}

function safeFileName(s: string): string {
  return String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'work';
}

export class CreatorHubService {
  private monitorLock: { id: string; until: number } | null = null;

  constructor(private readonly deps: HubDeps) {}

  private now(): number {
    return this.deps.now ? this.deps.now() : Date.now();
  }

  platforms(): CreatorPlatformDef[] {
    return this.deps.platforms ? this.deps.platforms() : CREATOR_PLATFORMS.map((p) => ({ ...p }));
  }

  private def(platform: unknown): CreatorPlatformDef {
    if (!isCreatorPlatformId(platform)) throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(platform) }));
    const d = this.platforms().find((p) => p.id === platform);
    if (!d) throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(platform) }));
    return d;
  }

  // ── 存储 ──────────────────────────────────────────────

  private state(): StateFile {
    const s = this.deps.io.read<Partial<StateFile>>(F.state, {});
    return {
      accounts: s.accounts && typeof s.accounts === 'object' ? s.accounts : {},
      settings: s.settings && typeof s.settings === 'object' ? s.settings : {},
      audit: Array.isArray(s.audit) ? s.audit : [],
      guards: s.guards && typeof s.guards === 'object' ? s.guards : {},
      monitorLog: Array.isArray(s.monitorLog) ? s.monitorLog : [],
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

  private audit(kind: string, detail: string, platform?: CreatorPlatformId): void {
    const s = this.state();
    s.audit.push({ at: this.now(), kind, detail, ...(platform ? { platform } : {}) });
    this.saveState(s);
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
    return {
      platforms: this.platforms(),
      accounts: s.accounts,
      works: w.byPlatform,
      snapshots: w.snapshots,
      comments: this.comments().items,
      monitors: this.monitors().items,
      publishes: a.publishes,
      downloads: a.downloads,
      audit: s.audit.slice(-120).reverse(),
      settings: s.settings,
      downloadDir: this.downloadDir(),
      limits: { readGapSec: READ_GAP_SEC, monitorManualGapMin: MONITOR_MANUAL_GAP_MIN, monitorHourlyCap: MONITOR_HOURLY_CAP, maxMonitors: MAX_MONITORS },
    };
  }

  setSettings(patch: Partial<CreatorHubSettings>): CreatorHubSettings {
    const s = this.state();
    if (patch.replyPersona !== undefined) s.settings.replyPersona = tidyText(String(patch.replyPersona)).slice(0, 200);
    if (patch.downloadDir !== undefined) s.settings.downloadDir = String(patch.downloadDir || '').trim() || undefined;
    this.saveState(s);
    return s.settings;
  }

  // ── 账号矩阵 ──────────────────────────────────────────

  /** 按页面判定登录态（页面来自用户本人登录的浏览器标签） */
  checkLogin(platform: unknown, page: PageCapture): { account: CreatorAccount; risk: string } {
    const def = this.def(platform);
    const risk = detectRisk(page);
    // 外部 Chrome 的标签与别的工作台共用：页面不是这个平台的就不判（别的网站有「退出登录」也不算这里登录了）
    const foreign = !urlBelongsToPlatform(def, page.url);
    const verdict = risk || foreign ? { status: 'unknown' as AccountStatus, reason: risk ? 'risk' : 'foreign' } : detectLogin(page);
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
    const s = this.state();
    const account: CreatorAccount = { platform: def.id, status: verdict.status, confirmedBy: 'page', checkedAt: this.now(), note, ...(s.accounts[def.id]?.profileUrl ? { profileUrl: s.accounts[def.id].profileUrl } : {}) };
    // 用户亲自确认过的「已登录」不被一次「判断不了」覆盖
    const prev = s.accounts[def.id];
    if (!(verdict.status === 'unknown' && prev?.status === 'logged_in' && prev.confirmedBy === 'user')) s.accounts[def.id] = account;
    s.audit.push({ at: this.now(), kind: 'login.check', platform: def.id, detail: `${verdict.status}${risk ? ` · risk:${risk}` : ''}` });
    this.saveState(s);
    return { account: s.accounts[def.id], risk };
  }

  /** 用户看过页面后自己确认（页面判断不了时的兜底） */
  confirmLogin(platform: unknown, status: unknown): CreatorAccount {
    const def = this.def(platform);
    const st: AccountStatus = status === 'logged_out' ? 'logged_out' : 'logged_in';
    const s = this.state();
    s.accounts[def.id] = {
      platform: def.id, status: st, confirmedBy: 'user', checkedAt: this.now(),
      note: st === 'logged_in' ? i18nT('你已确认在浏览器里登录') : i18nT('你已标记为未登录'),
      ...(s.accounts[def.id]?.profileUrl ? { profileUrl: s.accounts[def.id].profileUrl } : {}),
    };
    s.audit.push({ at: this.now(), kind: 'login.confirm', platform: def.id, detail: st });
    this.saveState(s);
    return s.accounts[def.id];
  }

  /** 作品在本人主页上的平台：记下用户自己的主页链接（读本账号作品只认它） */
  setProfile(platform: unknown, url: unknown): CreatorAccount {
    const def = this.def(platform);
    if (!def.worksOnProfile) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 的作品在创作者后台读取，不需要填主页', { p0: platformLabel(def.id) }));
    const u = tidyText(String(url || '')).slice(0, 500);
    if (!urlBelongsToPlatform(def, u)) throw new CreatorHubError('BAD_URL', i18nT('这不是 {p0} 的主页地址', { p0: platformLabel(def.id) }));
    const s = this.state();
    s.accounts[def.id] = { ...(s.accounts[def.id] || { platform: def.id, status: 'unknown' as AccountStatus }), profileUrl: u };
    s.audit.push({ at: this.now(), kind: 'login.profile', platform: def.id, detail: u });
    this.saveState(s);
    return s.accounts[def.id];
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

  beginRead(platform: unknown, kind: unknown): { url: string; browser: CreatorPlatformDef['browser']; worksOnProfile: boolean } {
    const def = this.def(platform);
    const k = kind === 'comments' ? 'comments' : 'works';
    const s = this.state();
    if (s.accounts[def.id]?.status !== 'logged_in') {
      throw new CreatorHubError('NOT_LOGGED_IN', i18nT('{p0} 还没有确认登录：请先在第 1 步登录你自己的账号并检测登录态', { p0: platformLabel(def.id) }));
    }
    const profileUrl = s.accounts[def.id]?.profileUrl || '';
    if (k === 'works' && def.worksOnProfile && !profileUrl) {
      throw new CreatorHubError('NO_PROFILE', i18nT('{p0} 的作品在你本人主页上：请先在第 1 步填写你自己的主页链接', { p0: platformLabel(def.id) }));
    }
    const key = `${k}:${def.id}`;
    const last = s.guards[key] || 0;
    const wait = Math.ceil((last + READ_GAP_SEC * 1000 - this.now()) / 1000);
    if (wait > 0) throw new CreatorHubError('TOO_SOON', i18nT('为避免频繁访问平台，同一页面 {p0} 秒内只读一次，请 {p1} 秒后再试', { p0: READ_GAP_SEC, p1: wait }));
    s.guards[key] = this.now();
    this.saveState(s);
    return { url: k === 'comments' ? def.urls.comments : def.worksOnProfile ? profileUrl : def.urls.works, browser: def.browser, worksOnProfile: def.worksOnProfile };
  }

  private assertNoRisk(def: CreatorPlatformDef, page: PageCapture): void {
    const risk = detectRisk(page);
    if (!risk) return;
    this.audit('risk.stop', `${def.id} · ${risk}`, def.id);
    throw new CreatorHubError('PLATFORM_CHALLENGE', i18nT('{p0} 页面出现了验证 / 访问频繁提示，已停止读取。请在浏览器里由你本人处理（如完成验证），隔一段时间再试；工作台不会自动重试或绕过。', { p0: platformLabel(def.id) }));
  }

  private assertOwnPage(def: CreatorPlatformDef, page: PageCapture, kind: 'works' | 'comments'): void {
    const profileUrl = this.state().accounts[def.id]?.profileUrl;
    if (!this.isOwnPage(def, page.url, kind, profileUrl)) {
      throw new CreatorHubError('NOT_OWN_PAGE', i18nT('这不是你本账号的页面（{p0}）：本账号作品与评论只从创作者后台、评论页或你在第 1 步填写的本人主页读取，没有读取', { p0: String(page.url || '').slice(0, 80) }));
    }
    if (compactText(page.text).length < 20) throw new CreatorHubError('EMPTY_PAGE', i18nT('页面还没加载出内容，请等页面显示出列表后再读'));
  }

  private async llmJson(module: string, prompt: string): Promise<any> {
    let text = '';
    try {
      text = await this.deps.llm(module, prompt, 180_000);
    } catch (e) {
      // 模型通道的问题不是平台的问题：不暂停监控、不记成平台出错
      throw new CreatorHubError('LLM_ERROR', i18nT('调用模型失败：{p0}', { p0: (e as Error)?.message || String(e) }));
    }
    try {
      return parseJsonLoose(text);
    } catch {
      throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有按要求返回结构化结果，请重试'));
    }
  }

  // ── 作品与数据 ────────────────────────────────────────

  async ingestWorks(platform: unknown, page: PageCapture): Promise<{ works: PlatformWorks; added: number; unverified: number; snapshot: WorksSnapshot }> {
    const def = this.def(platform);
    this.assertNoRisk(def, page);
    this.assertOwnPage(def, page, 'works');
    const json = await this.llmJson('works', worksPrompt(platformLabel(def.id), page));
    const now = this.now();
    const { items, dropped } = verifyWorks(def, json?.items, page, now);
    const w = this.works();
    const prevIds = new Set((w.byPlatform[def.id]?.items || []).map((x) => x.id));
    const works: PlatformWorks = { platform: def.id, fetchedAt: now, sourceUrl: String(page.url || ''), items, dropped };
    w.byPlatform[def.id] = works;
    const sum = (k: 'plays' | 'likes' | 'comments' | 'shares') => items.reduce((acc, it) => acc + (typeof it.metrics[k] === 'number' ? (it.metrics[k] as number) : 0), 0);
    const snapshot: WorksSnapshot = { platform: def.id, date: localDate(now), count: items.length, plays: sum('plays'), likes: sum('likes'), comments: sum('comments'), shares: sum('shares') };
    w.snapshots = [...w.snapshots.filter((x) => !(x.platform === def.id && x.date === snapshot.date)), snapshot]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-MAX_SNAPSHOT_DAYS * 11);
    this.deps.io.write(F.works, w);
    const unverified = items.reduce((acc, it) => acc + it.unverified.length, 0);
    this.audit('works.read', i18nT('读取 {p0} 条作品（丢弃 {p1} 条对不上原文的，{p2} 个数字未核实）', { p0: items.length, p1: dropped, p2: unverified }), def.id);
    return { works, added: items.filter((x) => !prevIds.has(x.id)).length, unverified, snapshot };
  }

  exportWorks(platform?: unknown): string {
    const w = this.works();
    const ids = platform ? [this.def(platform).id] : Object.keys(w.byPlatform);
    const rows: string[] = [[i18nT('平台'), i18nT('标题'), i18nT('发布时间'), i18nT('播放'), i18nT('点赞'), i18nT('评论'), i18nT('分享'), i18nT('收藏'), i18nT('链接'), i18nT('未核实'), i18nT('读取时间')].map(csvCell).join(',')];
    for (const id of ids) {
      for (const it of w.byPlatform[id]?.items || []) {
        rows.push([
          platformLabel(it.platform), it.title, it.publishedAt || '',
          it.metrics.plays ?? '', it.metrics.likes ?? '', it.metrics.comments ?? '', it.metrics.shares ?? '', it.metrics.collects ?? '',
          it.url || '', it.unverified.join(' '), new Date(it.fetchedAt).toISOString(),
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

  async ingestComments(platform: unknown, page: PageCapture): Promise<{ added: number; dropped: number; total: number }> {
    const def = this.def(platform);
    this.assertNoRisk(def, page);
    this.assertOwnPage(def, page, 'comments');
    const json = await this.llmJson('comments', commentsPrompt(platformLabel(def.id), page));
    const { items, dropped } = verifyComments(json?.items, page);
    const c = this.comments();
    const known = new Set(c.items.map((x) => x.id));
    const now = this.now();
    let added = 0;
    for (const it of items) {
      const id = stableId(def.id, compactText(it.author), compactText(it.text));
      if (known.has(id)) continue;
      known.add(id);
      added += 1;
      c.items.push({ id, platform: def.id, author: it.author, text: it.text, ...(it.time ? { time: it.time } : {}), ...(it.workTitle ? { workTitle: it.workTitle } : {}), fetchedAt: now, status: 'new' });
    }
    c.items = trimComments(c.items);
    this.deps.io.write(F.comments, c);
    this.audit('comments.read', i18nT('新增 {p0} 条评论（丢弃 {p1} 条对不上原文的）', { p0: added, p1: dropped }), def.id);
    return { added, dropped, total: c.items.filter((x) => x.platform === def.id).length };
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

  saveMonitor(input: { id?: unknown; platform?: unknown; kind?: unknown; query?: unknown; intervalHours?: unknown }): MonitorTarget {
    const def = this.def(input.platform);
    const kind: MonitorKind = input.kind === 'profile' ? 'profile' : 'keyword';
    const query = tidyText(String(input.query || '')).slice(0, kind === 'profile' ? 500 : 60);
    if (!query) throw new CreatorHubError('EMPTY', kind === 'profile' ? i18nT('请填写公开主页地址') : i18nT('请填写关键词'));
    if (kind === 'keyword' && (!def.monitor.keyword || !def.urls.search)) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 没有网页版公开搜索，暂不支持关键词监控', { p0: platformLabel(def.id) }));
    if (kind === 'profile') {
      if (!def.monitor.profile) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 暂不支持主页监控', { p0: platformLabel(def.id) }));
      if (!urlBelongsToPlatform(def, query)) throw new CreatorHubError('BAD_URL', i18nT('这不是 {p0} 的主页地址', { p0: platformLabel(def.id) }));
    }
    const intervalHours = (MONITOR_INTERVALS as readonly number[]).includes(Number(input.intervalHours)) ? Number(input.intervalHours) as MonitorInterval : 0;
    const m = this.monitors();
    const id = input.id ? String(input.id) : '';
    const existing = id ? m.items.find((x) => x.id === id) : undefined;
    if (existing) {
      Object.assign(existing, { platform: def.id, kind, query, intervalHours });
    } else {
      if (m.items.length >= MAX_MONITORS) throw new CreatorHubError('TOO_MANY', i18nT('最多 {p0} 条监控，先删掉不用的', { p0: MAX_MONITORS }));
      if (m.items.some((x) => x.platform === def.id && x.kind === kind && x.query === query)) throw new CreatorHubError('DUPLICATE', i18nT('已经有一样的监控了'));
      m.items.push({ id: stableId(def.id, kind, query, String(this.now())), platform: def.id, kind, query, intervalHours, createdAt: this.now(), runs: [] });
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

  beginMonitor(id: unknown, trigger: unknown): { url: string; browser: CreatorPlatformDef['browser'] } {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条监控'));
    const def = this.def(t.platform);
    const now = this.now();
    if (t.pausedReason) throw new CreatorHubError('PAUSED', i18nT('这条监控已暂停：{p0}。确认问题已处理后点「恢复」', { p0: t.pausedReason }));
    if (this.monitorLock && this.monitorLock.until > now && this.monitorLock.id !== t.id) throw new CreatorHubError('BUSY', i18nT('上一条监控还在读取，等它结束再试'));
    if (trigger === 'schedule') {
      if (!(t.intervalHours > 0) || (t.lastRunAt && now - t.lastRunAt < t.intervalHours * 3_600_000)) throw new CreatorHubError('NOT_DUE', i18nT('还没到这条监控的检查时间'));
    } else if (t.lastRunAt && now - t.lastRunAt < MONITOR_MANUAL_GAP_MIN * 60_000) {
      const wait = Math.ceil((t.lastRunAt + MONITOR_MANUAL_GAP_MIN * 60_000 - now) / 60_000);
      throw new CreatorHubError('TOO_SOON', i18nT('同一条监控 {p0} 分钟内只查一次，还要等 {p1} 分钟', { p0: MONITOR_MANUAL_GAP_MIN, p1: wait }));
    }
    const s = this.state();
    s.monitorLog = s.monitorLog.filter((x) => now - x < 3_600_000);
    if (s.monitorLog.length >= MONITOR_HOURLY_CAP) throw new CreatorHubError('HOURLY_CAP', i18nT('全部监控每小时最多查 {p0} 次，这个小时已经用完，稍后再试', { p0: MONITOR_HOURLY_CAP }));
    s.monitorLog.push(now);
    this.saveState(s);
    const url = this.monitorUrl(def, t);
    if (!url) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 暂不支持这种监控', { p0: platformLabel(def.id) }));
    // 先记 lastRunAt：失败也算查过一次（出错就停，不会因为失败被立刻重试）
    t.lastRunAt = now;
    this.deps.io.write(F.monitors, m);
    this.monitorLock = { id: t.id, until: now + MONITOR_LOCK_MS };
    return { url, browser: def.monitorBrowser };
  }

  private releaseMonitorLock(id: string): void {
    if (this.monitorLock?.id === id) this.monitorLock = null;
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
    try {
      const risk = detectRisk(page);
      if (risk) {
        const reason = i18nT('{p0} 页面出现验证 / 访问频繁提示（{p1}），已暂停该平台全部监控', { p0: platformLabel(def.id), p1: risk });
        for (const x of m.items) if (x.platform === def.id && !x.pausedReason) x.pausedReason = reason;
        this.deps.io.write(F.monitors, m);
        this.audit('monitor.pause', reason, def.id);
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
      this.audit('monitor.run', `${t.query} · ${items.length} / ${items.filter((x) => x.isNew).length}`, def.id);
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
      .map((p: any) => ({ id: p.id as CreatorPlatformId, route: this.def(p.id).publish, state: 'prepared' as PublishPlatformState, ...(p.note ? { note: String(p.note).slice(0, 300) } : {}) }));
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

  updatePublish(id: unknown, platform: unknown, state: unknown, note?: unknown): PublishRecord {
    const a = this.activity();
    const rec = a.publishes.find((x) => x.id === String(id));
    if (!rec) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条发布记录'));
    const row = rec.platforms.find((x) => x.id === platform);
    if (!row) throw new CreatorHubError('NOT_FOUND', i18nT('这条发布记录里没有该平台'));
    const allowed: PublishPlatformState[] = ['prepared', 'handback', 'submitted', 'failed', 'manual'];
    if (allowed.includes(state as PublishPlatformState)) row.state = state as PublishPlatformState;
    if (note !== undefined) row.note = String(note || '').slice(0, 300);
    this.deps.io.write(F.activity, a);
    this.audit('publish.update', `${row.id}: ${row.state}${row.note ? ` · ${row.note.slice(0, 80)}` : ''}`, row.id);
    return rec;
  }

  // ── 本账号作品下载 ────────────────────────────────────

  async downloadWork(platform: unknown, workId: unknown, page: PageCapture): Promise<DownloadRecord> {
    const def = this.def(platform);
    const work = this.works().byPlatform[def.id]?.items.find((x) => x.id === String(workId));
    if (!work) throw new CreatorHubError('NOT_OWN_WORK', i18nT('只能下载「本账号作品」列表里的作品，请先在第 2 步读取作品列表'));
    if (def.download !== 'direct') throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 的播放器是分段 / 加密视频流，工作台不保存；请用平台后台自带的下载功能', { p0: platformLabel(def.id) }));
    // 作品页必须还是这条作品本身：页面被重定向 / 自动连播到下一条时不保存（那可能是别人的作品）
    if (!work.url || !samePage(page.url, work.url)) {
      throw new CreatorHubError('WRONG_PAGE', i18nT('作品页已经跳到别的页面（{p0}），没有保存', { p0: String(page.url || '').slice(0, 80) }));
    }
    const media = (page.media || []).map(String).find((u) => /^https?:\/\//i.test(u));
    const record: DownloadRecord = { id: stableId('dl', work.id, String(this.now())), at: this.now(), platform: def.id, workId: work.id, title: work.title, state: 'failed' };
    try {
      if (!media) {
        throw new CreatorHubError('NO_MEDIA', (page.media || []).some((u) => /^blob:/i.test(String(u)))
          ? i18nT('这个作品页用的是分段视频流（blob），没有可直接保存的文件；请用平台后台自带的下载功能')
          : i18nT('作品页里没有找到视频地址（可能是图文作品或还没加载出播放器）'));
      }
      if (!this.deps.download) throw new CreatorHubError('NO_DOWNLOADER', 'downloader unavailable');
      const destBase = join(this.downloadDir(), platformLabel(def.id), `${safeFileName(work.title)}-${work.id}`);
      const r = await this.deps.download({ url: media, destBase, referer: String(page.url || '') });
      record.state = 'done';
      record.path = r.path;
      record.bytes = r.bytes;
    } catch (e) {
      record.error = (e as Error)?.message || String(e);
    }
    const a = this.activity();
    a.downloads = [record, ...a.downloads].slice(0, 200);
    this.deps.io.write(F.activity, a);
    this.audit('download', record.state === 'done' ? `${work.title} → ${record.path}` : `${work.title} · ${record.error}`, def.id);
    return record;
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
