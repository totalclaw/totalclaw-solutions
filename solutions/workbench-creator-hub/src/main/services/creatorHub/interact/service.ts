/**
 * 评论增强 / 自动回复规则 / 私信 · 主进程业务（不 import electron，可单测）。
 *
 * 存储：
 *   - creator-hub/comments.json：与核心服务共用（核心的读取 / 起草 / 确认照常可用），本区只在 CreatorComment 上追加可选字段；
 *   - creator-hub/interact-sync.json：逐作品读取参数、读页面节奏、删除过的评论（墓碑）、读取记录；
 *   - creator-hub/interact-rules.json：规则、自定义人设、处理过的目标、每条规则最近一次起草统计；
 *   - creator-hub/interact-dm.json：私信会话、回复草稿、读取记录、自动读取设置。
 *
 * 不变的底线：读任何平台页面之前先 core.gate；页面有验证就 core.trip；模型的输出逐项回页面原文核对；
 * 规则与 AI 只起草，人确认后由人在平台上亲自发出 —— 这里没有任何发送动作。
 */
import * as XLSX from 'xlsx';
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CommentStatus, CreatorAccount, CreatorWork, PageCapture } from '../../../../shared/creatorHub/types';
import {
  COMMENT_RULE_PLATFORMS, DM_PIN_PLATFORMS, DM_PLATFORMS, DM_RULE_PLATFORMS, SYNC_INTERVALS, type DmConversation, type DmRead, type DmReply,
  type DmState, type DraftIssue, type LayoutLine, type PersonaPreset, type PreviewRow, type QueueItem, type ReplyRule,
  type RichComment, type RuleRunStat, type SyncInterval, type SyncParams, type SyncPlanItem, type SyncRun,
} from '../../../../shared/creatorHub/interact/types';
import { SCENARIOS, scenarioOf } from '../../../../shared/creatorHub/risk';
import { CreatorHubError, DATA_DIR, platformLabel, type HubCore } from '../core';
import { compactText, detectLogin, detectRisk, localDate, parseJsonLoose, stableId, tidyText } from '../extract';
import { safeCell } from '../reports';
import {
  DEFAULT_SYNC, commentId, commentsReadPrompt, exportRows, filterComments, isOwnCommentsPage, isWorkPage, mergeComments,
  normalizeSyncParams, recentWorks, removeComments, syncPlan, trimComments, verifyCommentItems,
} from './comments';
import {
  DM_URLS, detectPinPrompt, dmReplyPrompt, inboxPrompt, inboxSummary, incomingOf, isDmPage, mergeInbox, pinGuidance,
  threadPrompt, verifyInbox, verifyThread,
} from './dm';
import { builtinPersonas, checkDraft, defaultPersonaFor, issueLabel, normalizePersona, pickTemplate, renderTemplate } from './drafts';
import {
  MAX_RULES, buildQueue, compileRule, copyRuleTo, decideOutcome, matchRule, missLabel, normalizeRule, queueStats,
  type AiResult, type MatchItem, type Outcome,
} from './rules';
import { cleanPage, sanitizeLayout } from './text';
import { promptOpts } from '../readers';
import { stashStats } from '../readDiag';
import { userFacingError } from '../../../utils/userFacingError';

export const FILES = {
  comments: `${DATA_DIR}/comments.json`,
  works: `${DATA_DIR}/works.json`,
  sync: `${DATA_DIR}/interact-sync.json`,
  rules: `${DATA_DIR}/interact-rules.json`,
  dm: `${DATA_DIR}/interact-dm.json`,
};

/** 一次读取里两页之间的最短间隔（秒）：方案的「同类页面间隔」的六分之一，至少 10 秒 */
export function pageGapSec(readGapSec: number): number {
  return Math.max(10, Math.round(readGapSec / 6));
}
/** 每个平台每小时最多读多少页（评论 + 私信合计） */
export const PAGES_PER_HOUR = 40;
const MAX_TOMBSTONES = 3000;
const MAX_HANDLED = 5000;
const MAX_RUNS = 40;
const MAX_CONVERSATIONS = 400;
const MAX_REPLIES = 400;
const MAX_PERSONAS = 20;
const AI_BATCH = 10;

interface SyncFile {
  params: Record<string, SyncParams>;
  lastSyncAt: Record<string, number>;
  /** 读页面节奏：平台 → 最近几次读页面的时刻（一小时内） */
  pageLog: Record<string, number[]>;
  tombstones: string[];
  runs: SyncRun[];
}
interface RulesFile {
  rules: ReplyRule[];
  personas: PersonaPreset[];
  /** 规则处理过的目标（comment:<id> / dm:<会话>:<消息>）：删掉队列里的草稿后不会被重新起草 */
  handled: string[];
  runs: Record<string, RuleRunStat>;
}
interface DmFile {
  conversations: DmConversation[];
  replies: DmReply[];
  reads: Record<string, DmRead>;
  settings: { intervalHours: SyncInterval; platforms: CreatorPlatformId[] };
}
interface WorksFile { byPlatform?: Record<string, { items?: CreatorWork[] }> }

export interface InteractDeps {
  core: HubCore;
  /** 调模型；model 非空 = 规则指定的模型（宿主支持按模块选模型时才会传） */
  llm(module: string, prompt: string, model?: string): Promise<string>;
  /** E2E：本机假页面的地址前缀（生产为空） */
  localBase?: string;
}

export type UpdateResult<T> = { ok: true; item: T } | { ok: false; issues: DraftIssue[]; labels: string[] };

export class InteractService {
  constructor(private readonly d: InteractDeps) {}

  private get core(): HubCore { return this.d.core; }
  private now(): number { return this.core.now(); }

  // ── 存储 ──────────────────────────────────────────────

  private comments(): RichComment[] {
    const c = this.core.io.read<{ items?: RichComment[] }>(FILES.comments, {});
    return Array.isArray(c.items) ? c.items : [];
  }
  private saveComments(items: RichComment[]): void {
    this.core.io.write(FILES.comments, { items: trimComments(items) });
  }
  /** 一个账号的本账号作品（key = 账号 id；默认账号 = 平台 id） */
  private works(key: string): CreatorWork[] {
    const w = this.core.io.read<WorksFile>(FILES.works, {});
    const items = w.byPlatform?.[key]?.items;
    return Array.isArray(items) ? items : [];
  }
  /** 一个平台全部账号的作品（规则匹配「近期作品」用） */
  private worksOfPlatform(platform: CreatorPlatformId): CreatorWork[] {
    const w = this.core.io.read<WorksFile & { byPlatform?: Record<string, { platform?: string; items?: CreatorWork[] }> }>(FILES.works, {});
    return Object.entries(w.byPlatform || {})
      .filter(([k, v]) => k === platform || v?.platform === platform)
      .flatMap(([, v]) => (Array.isArray(v?.items) ? v!.items! : []));
  }

  /** 平台 + 可选账号 id → 账号键（同平台多账号；默认账号 = 平台 id）；给了不存在的账号就报错，不回落 */
  private keyOf(platform: CreatorPlatformId, account?: unknown): string {
    return this.core.accountKeyFor ? this.core.accountKeyFor(platform, account) : platform;
  }
  private label(key: string): string {
    return this.core.accountLabel ? this.core.accountLabel(key) : platformLabel(key);
  }
  /** 后加的账号才写 accountId（默认账号的数据与旧版本一样） */
  private extra(platform: CreatorPlatformId, key: string): { accountId?: string } {
    return key && key !== platform ? { accountId: key } : {};
  }
  private sync(): SyncFile {
    const s = this.core.io.read<Partial<SyncFile>>(FILES.sync, {});
    return {
      params: s.params && typeof s.params === 'object' ? s.params : {},
      lastSyncAt: s.lastSyncAt && typeof s.lastSyncAt === 'object' ? s.lastSyncAt : {},
      pageLog: s.pageLog && typeof s.pageLog === 'object' ? s.pageLog : {},
      tombstones: Array.isArray(s.tombstones) ? s.tombstones : [],
      runs: Array.isArray(s.runs) ? s.runs : [],
    };
  }
  private saveSync(s: SyncFile): void {
    s.tombstones = s.tombstones.slice(-MAX_TOMBSTONES);
    s.runs = s.runs.slice(-MAX_RUNS);
    this.core.io.write(FILES.sync, s);
  }
  private rulesFile(): RulesFile {
    const r = this.core.io.read<Partial<RulesFile>>(FILES.rules, {});
    return {
      rules: Array.isArray(r.rules) ? r.rules : [],
      personas: Array.isArray(r.personas) ? r.personas : [],
      handled: Array.isArray(r.handled) ? r.handled : [],
      runs: r.runs && typeof r.runs === 'object' ? r.runs : {},
    };
  }
  private saveRules(r: RulesFile): void {
    r.handled = r.handled.slice(-MAX_HANDLED);
    this.core.io.write(FILES.rules, r);
  }
  private dm(): DmFile {
    const d = this.core.io.read<Partial<DmFile>>(FILES.dm, {});
    const st = d.settings && typeof d.settings === 'object' ? d.settings : { intervalHours: 0 as SyncInterval, platforms: [] };
    return {
      conversations: Array.isArray(d.conversations) ? d.conversations : [],
      replies: Array.isArray(d.replies) ? d.replies : [],
      reads: d.reads && typeof d.reads === 'object' ? d.reads : {},
      settings: {
        intervalHours: (SYNC_INTERVALS as readonly number[]).includes(Number(st.intervalHours)) ? (Number(st.intervalHours) as SyncInterval) : 0,
        platforms: (Array.isArray(st.platforms) ? st.platforms : []).filter((p): p is CreatorPlatformId => DM_PLATFORMS.includes(p as CreatorPlatformId)),
      },
    };
  }
  private saveDm(d: DmFile): void {
    d.conversations = d.conversations.sort((a, b) => b.seenAt - a.seenAt).slice(0, MAX_CONVERSATIONS);
    const live = d.replies.filter((r) => r.state === 'drafted' || r.state === 'approved');
    const done = d.replies.filter((r) => !live.includes(r)).sort((a, b) => a.createdAt - b.createdAt);
    d.replies = [...done.slice(-Math.max(0, MAX_REPLIES - live.length)), ...live];
    this.core.io.write(FILES.dm, d);
  }

  private scenario() {
    return SCENARIOS[scenarioOf(this.core.settings().scenario)];
  }

  private requireLogin(key: string): void {
    if (this.core.account(key)?.status !== 'logged_in') {
      throw new CreatorHubError('NOT_LOGGED_IN', i18nT('{p0} 还没有确认登录：请先在「平台账号」里登录你自己的账号并检测登录态', { p0: this.label(key) }));
    }
  }

  /**
   * 读页面节奏：两页之间的最短间隔 + 每小时上限（评论与私信合计）。按账号算：同平台两个账号各一份。不放行抛 TOO_SOON / HOURLY_CAP。
   * 读取自检打开评论页也走这里（interact.takePage），算进同一份上限。
   */
  takePage(key: string): void {
    const s = this.sync();
    const now = this.now();
    const log = (s.pageLog[key] || []).filter((t) => now - t < 3_600_000);
    const gap = pageGapSec(this.scenario().readGapSec);
    const last = log[log.length - 1] || 0;
    const wait = Math.ceil((last + gap * 1000 - now) / 1000);
    if (wait > 0) throw Object.assign(new CreatorHubError('TOO_SOON', i18nT('为避免频繁访问平台，两次读页面至少间隔 {p0} 秒，请 {p1} 秒后再试', { p0: gap, p1: wait })), { waitSec: wait });
    if (log.length >= PAGES_PER_HOUR) {
      const mins = Math.max(1, Math.ceil((log[0] + 3_600_000 - now) / 60_000));
      throw new CreatorHubError('HOURLY_CAP', i18nT('{p0} 这一小时已读了 {p1} 页（上限），{p2} 分钟后再继续', { p0: this.label(key), p1: log.length, p2: mins }));
    }
    s.pageLog[key] = [...log, now];
    this.saveSync(s);
  }

  /** 页面出现验证就停；停在登录页就报未登录 */
  private assertPageOk(key: string, page: PageCapture, def?: CreatorPlatformDef): void {
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError('PLATFORM_CHALLENGE', this.core.trip(key, risk));
    // 平台专属的登录 / 已登录字样（platforms 的 read 提示）一起判
    if (detectLogin(page, def?.read).status === 'logged_out') {
      throw new CreatorHubError('NOT_LOGGED_IN', i18nT('页面停在登录页：请在右侧浏览器里登录你自己的 {p0} 账号后再读', { p0: this.label(key) }));
    }
    if (compactText(page.text).length < 20) throw new CreatorHubError('EMPTY_PAGE', i18nT('页面还没加载出内容，请等页面显示出来后再读'));
  }

  // ── 逐作品读取（F02 / F03 / F04） ─────────────────────

  syncParams(): { params: Record<string, SyncParams>; defaults: SyncParams; minIntervalHours: number; gapSec: number; lastSyncAt: Record<string, number>; runs: SyncRun[] } {
    const s = this.sync();
    const sc = this.scenario();
    const params: Record<string, SyncParams> = {};
    for (const p of this.core.platforms()) params[p.id] = normalizeSyncParams(s.params[p.id] || DEFAULT_SYNC, sc.minIntervalHours);
    return { params, defaults: DEFAULT_SYNC, minIntervalHours: sc.minIntervalHours, gapSec: pageGapSec(sc.readGapSec), lastSyncAt: s.lastSyncAt, runs: s.runs.slice(-20).reverse() };
  }

  saveSyncParams(platform: unknown, raw: unknown): SyncParams {
    const def = this.core.def(platform);
    const next = normalizeSyncParams(raw, this.scenario().minIntervalHours);
    if (!next.includeList && next.recentWorks === 0) {
      throw new CreatorHubError('NOTHING_TO_READ', i18nT('评论列表页和作品页至少要读一种：勾上「读评论列表页」，或把「最近几条作品」设成 1 以上'));
    }
    const s = this.sync();
    s.params[def.id] = next;
    this.saveSync(s);
    this.core.audit('comments.params', JSON.stringify(s.params[def.id]), def.id);
    return s.params[def.id];
  }

  plan(platform: unknown, account?: unknown): { params: SyncParams; items: SyncPlanItem[]; worksTotal: number; withUrl: number; listUrl: string; browser: 'embedded' | 'external'; gapSec: number; read?: CreatorPlatformDef['read'] } {
    const def = this.core.def(platform);
    const key = this.keyOf(def.id, account);
    const params = normalizeSyncParams(this.sync().params[def.id] || DEFAULT_SYNC, this.scenario().minIntervalHours);
    const works = this.works(key);
    return {
      params,
      items: syncPlan(works, params, this.now()),
      worksTotal: works.length,
      withUrl: works.filter((w) => !!w.url).length,
      listUrl: def.urls.comments,
      browser: def.browser,
      gapSec: pageGapSec(this.scenario().readGapSec),
      // 评论列表页的读法（列表字样等），渲染层照做
      ...(def.read ? { read: def.read } : {}),
    };
  }

  /** 读一页评论之前领许可：登录、风控闸门、读页面节奏；返回要打开的地址 */
  beginRead(platform: unknown, target: unknown, trigger?: unknown, account?: unknown): { url: string; browser: 'embedded' | 'external'; scrolls: number; target: string; title?: string } {
    const def = this.core.def(platform);
    const key = this.keyOf(def.id, account);
    this.requireLogin(key);
    const t = String(target || 'list');
    let url = def.urls.comments;
    let title: string | undefined;
    if (t !== 'list') {
      const w = this.works(key).find((x) => x.id === t);
      if (!w?.url) throw new CreatorHubError('NO_WORK', i18nT('本账号作品列表里没有这条作品或它没有作品页链接：先在「本账号作品」里重新读取'));
      url = w.url;
      title = w.title;
    }
    this.core.gate(key, trigger === 'auto' ? 'auto' : 'manual');
    this.takePage(key);
    const params = normalizeSyncParams(this.sync().params[def.id] || DEFAULT_SYNC, this.scenario().minIntervalHours);
    return { url, browser: def.browser, scrolls: params.pageDepth, target: t, ...(title ? { title } : {}) };
  }

  /** 收一页评论（列表页或某条本账号作品的作品页）：原文核对、层级 / 地区核对、并入记录、提醒 */
  async ingest(platform: unknown, target: unknown, rawPage: unknown, rawLayout?: unknown, account?: unknown): Promise<{ added: number; updated: number; dropped: number; total: number; levels: { top: number; reply: number; unknown: number } }> {
    const def = this.core.def(platform);
    const key = this.keyOf(def.id, account);
    const page = cleanPage(rawPage);
    const layout = sanitizeLayout(rawLayout);
    const t = String(target || 'list');
    this.assertPageOk(key, page, def);
    let work: CreatorWork | undefined;
    if (t === 'list') {
      if (!isOwnCommentsPage(def, page.url, this.core.account(key)?.profileUrl)) {
        throw new CreatorHubError('NOT_OWN_PAGE', i18nT('这不是你本账号的评论页（{p0}）：评论只从创作者后台、评论 / 通知页或你填写的本人主页读取，没有读取', { p0: page.url.slice(0, 80) }));
      }
    } else {
      work = this.works(key).find((x) => x.id === t);
      if (!work?.url) throw new CreatorHubError('NO_WORK', i18nT('本账号作品列表里没有这条作品或它没有作品页链接：先在「本账号作品」里重新读取'));
      if (!isWorkPage(def, work.url, page.url)) {
        throw new CreatorHubError('NOT_OWN_PAGE', i18nT('浏览器当前页面不是这条作品的作品页（{p0}），没有读取', { p0: page.url.slice(0, 80) }));
      }
    }
    // 评论列表页带上平台专属的布局说明（作品页的评论区各平台差不多，不加）
    const json = await this.core.llmJson('comments', commentsReadPrompt(platformLabel(def.id), page, work ? { title: work.title } : undefined, work ? undefined : promptOpts(def, 'comments')));
    const verified = verifyCommentItems(json?.items, page, layout, work ? { title: work.title } : undefined);
    stashStats(key, 'comments', {
      via: 'model', found: Array.isArray(json?.items) ? Math.min(json.items.length, verified.items.length + verified.dropped) : 0,
      kept: verified.items.length, textMissing: verified.dropped,
    });
    // 等模型的这段时间里记录可能变过：重新读一遍再并入
    const items = this.comments();
    const tomb = new Set(this.sync().tombstones);
    const now = this.now();
    const r = mergeComments(items, verified.items, { platform: def.id, ...this.extra(def.id, key), now, via: work ? 'work' : 'list', ...(work ? { workId: work.id, workUrl: work.url } : {}) }, tomb);
    this.saveComments(items);
    const levels = { top: 0, reply: 0, unknown: 0 };
    for (const v of verified.items) levels[v.level || 'unknown'] += 1;
    this.core.audit('comments.read', i18nT('{p0}：新增 {p1} 条评论，补全 {p2} 条（丢弃 {p3} 条对不上原文的）', { p0: work ? work.title.slice(0, 30) : i18nT('评论列表'), p1: r.added, p2: r.updated, p3: verified.dropped }), def.id, this.extra(def.id, key).accountId);
    this.core.readOk(key);
    if (r.added > 0) {
      this.core.notify('comment_new', i18nT('{p0} 新增 {p1} 条评论', { p0: this.label(key), p1: r.added }), i18nT('在工作台「评论监控」里起草回复，确认后由你在平台上发出'), `${key}:${work?.id || 'list'}:${localDate(now)}:${r.addedIds[0] || ''}`);
    }
    return { added: r.added, updated: r.updated, dropped: verified.dropped, total: this.comments().filter((x) => (x.accountId || x.platform) === key).length, levels };
  }

  /** 一次读取（含多页）结束：记下时间（自动检查的间隔从这里算）与结果 */
  finishSync(platform: unknown, raw: any, account?: unknown): SyncRun {
    const def = this.core.def(platform);
    const key = this.keyOf(def.id, account ?? raw?.accountId);
    const s = this.sync();
    const run: SyncRun = {
      at: this.now(), platform: def.id, ...this.extra(def.id, key), trigger: raw?.trigger === 'auto' ? 'auto' : 'manual',
      pages: Math.max(0, Math.min(100, Math.round(Number(raw?.pages) || 0))),
      added: Math.max(0, Math.round(Number(raw?.added) || 0)),
      dropped: Math.max(0, Math.round(Number(raw?.dropped) || 0)),
      ...(raw?.error ? { error: tidyText(String(raw.error)).slice(0, 200) } : {}),
    };
    s.runs.push(run);
    if (run.pages > 0) s.lastSyncAt[key] = run.at;
    this.saveSync(s);
    return run;
  }

  /** 已登录的账号（默认账号的键 = 平台 id），按平台顺序 */
  private loggedAccounts(only?: (p: CreatorPlatformId) => boolean): Array<{ key: string; platform: CreatorPlatformId }> {
    const out: Array<{ key: string; platform: CreatorPlatformId }> = [];
    for (const p of this.core.platforms()) {
      if (only && !only(p.id)) continue;
      const list = this.core.accountsOf ? this.core.accountsOf(p.id) : [this.core.account(p.id)].filter(Boolean) as CreatorAccount[];
      for (const a of list) if (a?.status === 'logged_in') out.push({ key: a.id || p.id, platform: p.id });
    }
    return out;
  }

  /**
   * 到点该自动读取的账号（只算已登录、设了间隔的；风控与夜间休眠由 gate 再拦）。
   * 返回账号 id（默认账号的 id 就是平台 id）；读取间隔按平台设，每个账号各自计时。
   */
  dueSync(): string[] {
    const s = this.sync();
    const now = this.now();
    const min = this.scenario().minIntervalHours;
    return this.loggedAccounts()
      .map((x) => ({ key: x.key, params: normalizeSyncParams(s.params[x.platform] || DEFAULT_SYNC, min), last: s.lastSyncAt[x.key] || 0 }))
      .filter((x) => x.params.intervalHours > 0 && now - x.last >= x.params.intervalHours * 3_600_000)
      .sort((a, b) => a.last - b.last)
      .map((x) => x.key);
  }

  // ── 评论起草与确认（含人设预设、草稿检查） ────────────

  private personas(): PersonaPreset[] {
    return [...builtinPersonas(), ...this.rulesFile().personas];
  }

  private resolvePersona(id: unknown, text: unknown, platform: CreatorPlatformId, maxChars?: number): { style: string; maxChars: number; lang: string } {
    const custom = tidyText(String(text || '')).slice(0, 300);
    if (id === 'custom' || (!id && custom)) return { style: custom || i18nT('真诚、简短、礼貌'), maxChars: maxChars || 60, lang: 'auto' };
    const list = this.personas();
    const p = list.find((x) => x.id === id) || list.find((x) => x.id === defaultPersonaFor(platform)) || list[0];
    return { style: p.style, maxChars: maxChars || p.maxChars, lang: p.lang };
  }

  /** 给一批评论起草（≤10 条一次）；返回 id → AI 结果 */
  private async aiReplies(platform: CreatorPlatformId, persona: { style: string; maxChars: number; lang: string }, items: Array<{ id: string; author: string; text: string; workTitle?: string; level?: string }>, model?: string, hint?: string): Promise<Map<string, AiResult>> {
    const out = new Map<string, AiResult>();
    for (let i = 0; i < items.length; i += AI_BATCH) {
      const batch = items.slice(i, i + AI_BATCH);
      let json: any;
      try {
        json = parseJsonLoose(await this.d.llm('reply', ruleReplyPrompt(platformLabel(platform), persona, batch, hint), model));
      } catch (e) {
        const msg = (e as Error)?.message || String(e);
        for (const b of batch) out.set(b.id, { error: msg });
        continue;
      }
      const ok = new Set(batch.map((b) => b.id));
      for (const r of Array.isArray(json?.replies) ? json.replies : []) {
        if (!r || typeof r.id !== 'string' || !ok.has(r.id)) continue;
        out.set(r.id, { text: tidyText(String(r.reply ?? '')).slice(0, 600), skip: r.skip === true });
      }
    }
    return out;
  }

  /** 人工勾选的评论 AI 起草（不经规则）：人设预设 + 草稿检查；只给仍在待处理的填草稿 */
  async draft(ids: unknown, personaId?: unknown, personaText?: unknown, hint?: unknown): Promise<{ drafted: number; flagged: number; items: RichComment[] }> {
    const want = [...new Set((Array.isArray(ids) ? ids : []).map(String))].slice(0, 20);
    if (!want.length) throw new CreatorHubError('NO_SELECTION', i18nT('先勾选要起草回复的评论（一次最多 20 条）'));
    const picked = this.comments().filter((c) => want.includes(c.id) && (c.status === 'new' || c.status === 'drafted'));
    if (!picked.length) throw new CreatorHubError('NO_SELECTION', i18nT('勾选的评论都已处理过'));
    const results = new Map<string, { text: string; issues: DraftIssue[]; note?: string }>();
    const byPlatform = new Map<CreatorPlatformId, RichComment[]>();
    for (const c of picked) byPlatform.set(c.platform, [...(byPlatform.get(c.platform) || []), c]);
    for (const [pid, list] of byPlatform) {
      const persona = this.resolvePersona(personaId, personaText, pid);
      const ai = await this.aiReplies(pid, persona, list.map((c) => ({ id: c.id, author: c.author, text: c.text, workTitle: c.workTitle, level: c.level })), undefined, tidyText(String(hint || '')).slice(0, 200));
      for (const c of list) {
        const r = ai.get(c.id);
        const text = r?.skip ? '' : tidyText(r?.text || '');
        const issues = text ? checkDraft(text, { platform: pid, maxChars: persona.maxChars }).issues : [];
        results.set(c.id, { text, issues, ...(r?.skip ? { note: i18nT('AI 判断这条不宜自动回复（辱骂 / 广告 / 无关），交给你决定') } : r?.error ? { note: i18nT('AI 没写出来：{p0}', { p0: r.error.slice(0, 80) }) } : {}) });
      }
    }
    const fresh = this.comments();
    const now = this.now();
    let drafted = 0;
    let flagged = 0;
    for (const c of fresh) {
      const r = results.get(c.id);
      if (!r || (c.status !== 'new' && c.status !== 'drafted')) continue;
      c.draft = r.text;
      delete c.final;
      c.draftedAt = now;
      c.status = 'drafted';
      c.draftOrigin = 'ai';
      c.draftIssues = r.issues;
      if (r.note) c.draftNote = r.note; else delete c.draftNote;
      drafted += 1;
      if (r.issues.length) flagged += 1;
    }
    this.saveComments(fresh);
    this.core.audit('comments.draft', i18nT('AI 起草 {p0} 条回复（未发送；{p1} 条没过草稿检查）', { p0: drafted, p1: flagged }));
    return { drafted, flagged, items: fresh.filter((c) => want.includes(c.id)) };
  }

  /**
   * 确认流（与核心服务同一状态机）：new/drafted →（人确认文字，过草稿检查或人坚持）approved →（人在平台上发出后点「我已发出」）sent；
   * 任何时候可 skipped。没经过 approved 不许标 sent；发出的必须是确认过的那段文字。
   */
  updateComment(id: unknown, patch: { status?: unknown; final?: unknown; force?: unknown }): UpdateResult<RichComment> {
    const items = this.comments();
    const it = items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条评论'));
    const r = applyUpdate(it, patch, this.now(), (text) => checkDraft(text, { platform: it.platform }).issues);
    if (!r.ok) return r;
    this.saveComments(items);
    const next = String(patch.status || '');
    if (next === 'approved' || next === 'sent' || next === 'skipped') {
      this.core.audit(`comment.${next}`, `${it.author}: ${it.text.slice(0, 40)}${it.final && next !== 'skipped' ? ` → ${it.final.slice(0, 60)}` : ''}`, it.platform);
    }
    return { ok: true, item: it };
  }

  /** 批量确认：只确认有文字、过了草稿检查的；其余原样留着并说明原因 */
  batchApprove(ids: unknown): { approved: number; held: Array<{ id: string; issues: DraftIssue[] }> } {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String).slice(0, 200));
    const items = this.comments();
    let approved = 0;
    const held: Array<{ id: string; issues: DraftIssue[] }> = [];
    for (const it of items) {
      if (!want.has(it.id) || (it.status !== 'new' && it.status !== 'drafted')) continue;
      const r = applyUpdate(it, { status: 'approved' }, this.now(), (text) => checkDraft(text, { platform: it.platform }).issues);
      if (r.ok) approved += 1; else held.push({ id: it.id, issues: r.issues });
    }
    this.saveComments(items);
    if (approved) this.core.audit('comment.approved', i18nT('批量确认 {p0} 条回复（未发送）', { p0: approved }));
    return { approved, held };
  }

  /** 单条 AI 重写（Q09）：规则起草的用规则的人设与模型 */
  async rewrite(id: unknown, opts: { personaId?: unknown; personaText?: unknown; hint?: unknown }): Promise<RichComment> {
    const c = this.comments().find((x) => x.id === String(id));
    if (!c) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条评论'));
    if (c.status !== 'new' && c.status !== 'drafted') throw new CreatorHubError('NOT_EDITABLE', i18nT('确认过的回复要先点「改回复」再重写'));
    const rule = c.ruleId ? this.rulesFile().rules.find((r) => r.id === c.ruleId) : undefined;
    const persona = rule && opts.personaId === undefined ? this.rulePersona(rule) : this.resolvePersona(opts.personaId, opts.personaText, c.platform);
    const ai = await this.aiReplies(c.platform, persona, [{ id: c.id, author: c.author, text: c.text, workTitle: c.workTitle, level: c.level }], rule?.model, tidyText(String(opts.hint || '')).slice(0, 200));
    const r = ai.get(c.id);
    if (r?.error) throw new CreatorHubError('LLM_ERROR', i18nT('调用模型失败：{p0}', { p0: r.error }));
    const text = r?.skip ? '' : tidyText(r?.text || '');
    const fresh = this.comments();
    const it = fresh.find((x) => x.id === c.id);
    if (!it || (it.status !== 'new' && it.status !== 'drafted')) throw new CreatorHubError('NOT_EDITABLE', i18nT('这条评论刚被处理过，没有改动'));
    it.draft = text;
    delete it.final;
    it.status = 'drafted';
    it.draftOrigin = 'ai';
    it.draftedAt = this.now();
    it.draftIssues = text ? checkDraft(text, { platform: it.platform, maxChars: persona.maxChars }).issues : [];
    if (r?.skip) it.draftNote = i18nT('AI 判断这条不宜自动回复（辱骂 / 广告 / 无关），交给你决定'); else delete it.draftNote;
    this.saveComments(fresh);
    this.core.audit('comments.rewrite', `${it.author}: ${it.text.slice(0, 40)}`, it.platform);
    return it;
  }

  // ── 评论记录管理（F05） ──────────────────────────────

  deleteComments(pick: { ids?: unknown; status?: unknown; platform?: unknown; includeApproved?: unknown }): { removed: number } {
    const ids = Array.isArray(pick.ids) ? pick.ids.map(String).slice(0, 1000) : undefined;
    const status = pick.status === undefined ? undefined : String(pick.status);
    if (!ids?.length && !status) throw new CreatorHubError('NO_SELECTION', i18nT('先勾选要删除的评论，或选一个状态'));
    const platform = pick.platform ? String(pick.platform) : undefined;
    const r = removeComments(this.comments(), { ids, status, platform, includeApproved: !!pick.includeApproved });
    if (!r.removed.length) return { removed: 0 };
    this.saveComments(r.kept);
    // 墓碑：重新读到同一条也不再加回来
    const s = this.sync();
    s.tombstones = [...new Set([...s.tombstones, ...r.removed])];
    this.saveSync(s);
    this.core.audit('comments.delete', i18nT('删除 {p0} 条评论记录（只删本机记录，不影响平台）', { p0: r.removed.length }));
    return { removed: r.removed.length };
  }

  /** 清空墓碑：删过的评论下次读到会重新出现 */
  clearTombstones(): { cleared: number } {
    const s = this.sync();
    const n = s.tombstones.length;
    s.tombstones = [];
    this.saveSync(s);
    return { cleared: n };
  }

  exportComments(file: string, filter: unknown): { file: string; rows: number } {
    const f = (filter && typeof filter === 'object' ? filter : {}) as Record<string, unknown>;
    const ids = Array.isArray(f.ids) ? new Set(f.ids.map(String)) : null;
    const list = filterComments(this.comments(), {
      platform: f.platform ? String(f.platform) : undefined,
      status: f.status ? String(f.status) : undefined,
      level: f.level ? String(f.level) : undefined,
      region: f.region ? String(f.region) : undefined,
      work: f.work ? String(f.work) : undefined,
      q: f.q ? String(f.q) : undefined,
    }).filter((c) => !ids || ids.has(c.id));
    if (!list.length) throw new CreatorHubError('NO_DATA', i18nT('没有可导出的评论'));
    const rows = exportRows(list, (p) => platformLabel(p), fmtTs).map((r) => r.map(safeCell));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = rows[0].map((_, i) => ({ wch: Math.min(60, Math.max(8, ...rows.slice(0, 200).map((r) => String(r[i] ?? '').length + 2))) }));
    XLSX.utils.book_append_sheet(wb, ws, i18nT('评论').slice(0, 31));
    XLSX.writeFile(wb, file);
    this.core.audit('comments.export', `${list.length} → ${file}`);
    return { file, rows: list.length };
  }

  // ── 规则（Q01 / Q03 / Q04 / Q05 / Q06 / Q12） ────────

  private workTitleOf = (platform: CreatorPlatformId, id: string): string | undefined => this.works(platform).find((w) => w.id === id)?.title;

  private ruleCtx() {
    return { now: this.now(), workTitleOf: this.workTitleOf, personaIds: this.personas().map((p) => p.id) };
  }

  private rulePersona(rule: ReplyRule): { style: string; maxChars: number; lang: string } {
    return this.resolvePersona(rule.personaId, rule.personaText, rule.platform, rule.maxChars || undefined);
  }

  listRules(): { rules: ReplyRule[]; personas: PersonaPreset[]; runs: Record<string, RuleRunStat>; supported: { comments: readonly CreatorPlatformId[]; dm: readonly CreatorPlatformId[] }; stats: ReturnType<typeof queueStats> } {
    const r = this.rulesFile();
    return { rules: r.rules, personas: this.personas(), runs: r.runs, supported: { comments: COMMENT_RULE_PLATFORMS, dm: DM_RULE_PLATFORMS }, stats: queueStats(this.queue().items) };
  }

  saveRule(raw: unknown): ReplyRule {
    const rule = normalizeRule(raw, this.ruleCtx());
    const f = this.rulesFile();
    const at = f.rules.findIndex((x) => x.id === rule.id);
    if (at >= 0) f.rules[at] = { ...rule, createdAt: f.rules[at].createdAt };
    else {
      if (f.rules.length >= MAX_RULES) throw new CreatorHubError('TOO_MANY', i18nT('规则最多 {p0} 条', { p0: MAX_RULES }));
      f.rules.push(rule);
    }
    this.saveRules(f);
    this.core.audit('rules.save', `${rule.name} · ${rule.source} · ${rule.match} · ${rule.textMode}`, rule.platform);
    return rule;
  }

  removeRule(id: unknown): { ok: true } {
    const f = this.rulesFile();
    const r = f.rules.find((x) => x.id === String(id));
    if (!r) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条规则'));
    f.rules = f.rules.filter((x) => x.id !== r.id);
    delete f.runs[r.id];
    this.saveRules(f);
    this.core.audit('rules.remove', r.name, r.platform);
    return { ok: true };
  }

  toggleRule(id: unknown, enabled: unknown): ReplyRule {
    const f = this.rulesFile();
    const r = f.rules.find((x) => x.id === String(id));
    if (!r) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条规则'));
    r.enabled = !!enabled;
    r.updatedAt = this.now();
    this.saveRules(f);
    this.core.audit('rules.toggle', `${r.name} → ${r.enabled ? 'on' : 'off'}`, r.platform);
    return r;
  }

  /** 复制到别的平台（每个平台一个账号）：逐个平台校验，不支持的平台说明原因 */
  copyRule(id: unknown, platforms: unknown): Array<{ platform: string; ok: boolean; id?: string; error?: string }> {
    const src = this.rulesFile().rules.find((x) => x.id === String(id));
    if (!src) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条规则'));
    const out: Array<{ platform: string; ok: boolean; id?: string; error?: string }> = [];
    for (const p of [...new Set((Array.isArray(platforms) ? platforms : []).map(String))].slice(0, 11)) {
      if (p === src.platform) continue;
      try {
        const r = this.saveRule(copyRuleTo(src, p as CreatorPlatformId, this.now()));
        out.push({ platform: p, ok: true, id: r.id });
      } catch (e) {
        out.push({ platform: p, ok: false, error: userFacingError(e, i18nT('操作失败，请稍后重试')) });
      }
    }
    return out;
  }

  savePersona(raw: unknown): PersonaPreset {
    const p = normalizePersona(raw, this.now());
    const f = this.rulesFile();
    const at = f.personas.findIndex((x) => x.id === p.id);
    if (at >= 0) f.personas[at] = p;
    else {
      if (f.personas.length >= MAX_PERSONAS) throw new CreatorHubError('TOO_MANY', i18nT('自定义人设最多 {p0} 个', { p0: MAX_PERSONAS }));
      f.personas.push(p);
    }
    this.saveRules(f);
    return p;
  }

  removePersona(id: unknown): { ok: true; rulesReset: number } {
    const f = this.rulesFile();
    const pid = String(id);
    f.personas = f.personas.filter((x) => x.id !== pid);
    let n = 0;
    for (const r of f.rules) if (r.personaId === pid) { r.personaId = defaultPersonaFor(r.platform); n += 1; }
    this.saveRules(f);
    return { ok: true, rulesReset: n };
  }

  /** 规则的候选：评论 = 待处理、没起草过、没被规则处理过；私信 = 最近一次看到的、有未读、没有待处理回复的会话 */
  private candidates(rule: ReplyRule, handled: Set<string>): Array<MatchItem & { key: string }> {
    if (rule.source === 'comments') {
      return this.comments()
        .filter((c) => c.platform === rule.platform && c.status === 'new' && !c.ruleId && c.draft === undefined && !handled.has(`comment:${c.id}`))
        .map((c) => ({ key: `comment:${c.id}`, id: c.id, platform: c.platform, kind: 'comment' as const, author: c.author, text: c.text, ...(c.time ? { time: c.time } : {}), fetchedAt: c.fetchedAt, ...(c.level ? { level: c.level } : {}), ...(c.workId ? { workId: c.workId } : {}), ...(c.workTitle ? { workTitle: c.workTitle } : {}) }));
    }
    const d = this.dm();
    // 每个账号只看它最近一次读到的会话（同平台多个账号的收件箱各算各的）
    return d.conversations
      .filter((c) => c.platform === rule.platform && c.unread > 0 && c.seenAt === d.reads[c.accountId || c.platform]?.at)
      .filter((c) => !d.replies.some((r) => r.convId === c.id && (r.state === 'drafted' || r.state === 'approved')))
      .map((c) => {
        const incoming = incomingOf(c);
        const last = d.replies.filter((r) => r.convId === c.id).reduce((m, r) => Math.max(m, r.createdAt), 0);
        return { key: `dm:${c.id}:${stableId(incoming)}`, id: c.id, platform: c.platform, kind: 'dm' as const, author: c.name, text: incoming, ...(c.lastTime ? { time: c.lastTime } : {}), fetchedAt: c.changedAt, ...(last ? { lastDraftAt: last } : {}) };
      })
      .filter((x) => x.text && !handled.has(x.key));
  }

  /** 按规则给匹配上的条目生成结果（不落库）；withAi=false 时 AI 模式只给匹配结果不起草 */
  private async compose(rule: ReplyRule, items: Array<MatchItem & { key: string }>, withAi: boolean): Promise<Map<string, Outcome>> {
    const persona = this.rulePersona(rule);
    const check = (text: string) => checkDraft(text, { platform: rule.platform, maxChars: persona.maxChars, dm: rule.source === 'dm' }).issues;
    const tplFor = (it: MatchItem) => renderTemplate(pickTemplate(rule.templates, it.id), { author: it.author, work: it.workTitle });
    let ai = new Map<string, AiResult>();
    if (rule.textMode !== 'template' && withAi && items.length) {
      ai = await this.aiReplies(rule.platform, persona, items.map((x) => ({ id: x.id, author: x.author, text: x.text, workTitle: x.workTitle, level: x.level })), rule.model);
    }
    const out = new Map<string, Outcome>();
    for (const it of items) {
      if (rule.textMode !== 'template' && !withAi) continue;
      out.set(it.id, decideOutcome(rule.textMode, ai.get(it.id) || (rule.textMode === 'template' ? undefined : { error: i18nT('模型没有返回这一条') }), tplFor(it), check));
    }
    return out;
  }

  /** 试跑预览（Q05）：不落库、不发送；规则可以是还没保存的 */
  async preview(raw: unknown, withAi: unknown, limit?: unknown): Promise<{ rule: ReplyRule; rows: PreviewRow[]; matched: number; scanned: number }> {
    const src = raw && typeof raw === 'object' && (raw as any).id && !(raw as any).platform
      ? this.rulesFile().rules.find((x) => x.id === String((raw as any).id))
      : raw;
    if (!src) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条规则'));
    const rule = normalizeRule(src, this.ruleCtx());
    const compiled = compileRule(rule);
    const handled = new Set(this.rulesFile().handled);
    const recent = recentWorks(this.worksOfPlatform(rule.platform));
    // 预览不看「处理过」：把所有待处理的都拿来对一遍，处理过的标出来
    const all = this.candidates(rule, new Set());
    const max = Math.min(8, Math.max(1, Math.round(Number(limit) || 5)));
    const rows: PreviewRow[] = [];
    const hits: Array<MatchItem & { key: string }> = [];
    for (const it of all.slice(0, 60)) {
      const m = matchRule(compiled, it, { now: this.now(), recentWorks: recent });
      const row: PreviewRow = { id: it.id, author: it.author, text: it.text, ...(it.workTitle ? { workTitle: it.workTitle } : {}), matched: m.ok };
      if (!m.ok) row.reason = missLabel(m.reason);
      else if (handled.has(it.key)) { row.matched = false; row.reason = missLabel('handled'); }
      else if (hits.length < max) hits.push(it);
      rows.push(row);
    }
    const out = await this.compose(rule, hits, !!withAi);
    for (const row of rows) {
      const o = out.get(row.id);
      if (!o) continue;
      row.outcome = o.kind;
      if (o.text) row.draft = o.text;
      if (o.origin) row.origin = o.origin;
      if (o.issues.length) row.issues = o.issues;
      if (o.note) row.note = o.note;
    }
    rows.sort((a, b) => Number(b.matched) - Number(a.matched));
    return { rule, rows, matched: rows.filter((r) => r.matched).length, scanned: rows.length };
  }

  /** 跑规则（Q01）：只起草，进审核队列；返回汇总 */
  async runRules(opts: { id?: unknown; platform?: unknown; source?: unknown; trigger?: unknown }): Promise<{ rules: number; matched: number; drafted: number; manual: number; skipped: number; failed: number }> {
    const f = this.rulesFile();
    const id = opts.id ? String(opts.id) : '';
    const list = f.rules.filter((r) => (id ? r.id === id : r.enabled)
      && (!opts.platform || r.platform === opts.platform)
      && (!opts.source || r.source === opts.source));
    if (id && !list.length) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条规则'));
    const total = { rules: list.length, matched: 0, drafted: 0, manual: 0, skipped: 0, failed: 0 };
    const trigger = opts.trigger === 'auto' ? 'auto' : 'manual';
    for (const rule of list) {
      const compiled = compileRule(rule);
      const handled = new Set(this.rulesFile().handled);
      const recent = recentWorks(this.worksOfPlatform(rule.platform));
      const hits = this.candidates(rule, handled).filter((it) => matchRule(compiled, it, { now: this.now(), recentWorks: recent }).ok).slice(0, 30);
      const outcomes = await this.compose(rule, hits, true);
      const stat: RuleRunStat = { at: this.now(), matched: hits.length, drafted: 0, manual: 0, skipped: 0, failed: 0, trigger };
      if (rule.source === 'comments') this.applyCommentOutcomes(rule, hits, outcomes, stat);
      else this.applyDmOutcomes(rule, hits, outcomes, stat);
      const fresh = this.rulesFile();
      fresh.runs[rule.id] = stat;
      fresh.handled = [...new Set([...fresh.handled, ...hits.filter((h) => outcomes.has(h.id)).map((h) => h.key)])];
      this.saveRules(fresh);
      total.matched += stat.matched;
      total.drafted += stat.drafted;
      total.manual += stat.manual;
      total.skipped += stat.skipped;
      total.failed += stat.failed;
      if (hits.length) this.core.audit('rules.run', i18nT('规则「{p0}」：匹配 {p1} 条，起草 {p2} 条，交给你写 {p3} 条，跳过 {p4} 条（都未发送）', { p0: rule.name, p1: stat.matched, p2: stat.drafted, p3: stat.manual, p4: stat.skipped }), rule.platform);
    }
    return total;
  }

  private applyCommentOutcomes(rule: ReplyRule, hits: Array<MatchItem & { key: string }>, outcomes: Map<string, Outcome>, stat: RuleRunStat): void {
    const items = this.comments();
    const now = this.now();
    for (const h of hits) {
      const o = outcomes.get(h.id);
      const c = items.find((x) => x.id === h.id);
      // 等模型这段时间里人可能已经处理了：只动仍待处理、没起草过的
      if (!o || !c || c.status !== 'new' || c.ruleId || c.draft !== undefined) { stat.failed += o ? 1 : 0; continue; }
      if (o.kind === 'skip') { stat.skipped += 1; continue; }
      c.ruleId = rule.id;
      c.ruleName = rule.name;
      if (o.note) c.draftNote = o.note;
      if (o.kind === 'draft') {
        c.draft = o.text;
        c.status = 'drafted';
        c.draftedAt = now;
        c.draftOrigin = o.origin;
        c.draftIssues = o.issues;
        stat.drafted += 1;
      } else {
        c.draftIssues = [];
        stat.manual += 1;
      }
    }
    this.saveComments(items);
  }

  private applyDmOutcomes(rule: ReplyRule, hits: Array<MatchItem & { key: string }>, outcomes: Map<string, Outcome>, stat: RuleRunStat): void {
    const d = this.dm();
    const now = this.now();
    for (const h of hits) {
      const o = outcomes.get(h.id);
      const c = d.conversations.find((x) => x.id === h.id);
      if (!o || !c || d.replies.some((r) => r.convId === c.id && (r.state === 'drafted' || r.state === 'approved'))) { stat.failed += o ? 1 : 0; continue; }
      if (o.kind === 'skip') { stat.skipped += 1; continue; }
      d.replies.push({
        id: `dr-${stableId('dmr', c.id, String(now), h.key)}`, convId: c.id, platform: c.platform, ...(c.accountId ? { accountId: c.accountId } : {}), name: c.name, source: h.text,
        draft: o.kind === 'draft' ? o.text : '', state: 'drafted', ruleId: rule.id, ruleName: rule.name,
        origin: o.origin || 'manual', issues: o.kind === 'draft' ? o.issues : [], ...(o.note ? { note: o.note } : {}), createdAt: now,
      });
      if (o.kind === 'draft') stat.drafted += 1; else stat.manual += 1;
    }
    this.saveDm(d);
  }

  // ── 审核队列（Q09） ─────────────────────────────────

  queue(platform?: unknown): { items: QueueItem[]; stats: ReturnType<typeof queueStats> } {
    const items = buildQueue(this.comments(), this.dm().replies).filter((x) => !platform || platform === 'all' || x.platform === platform);
    return { items, stats: queueStats(items) };
  }

  /**
   * 队列操作：approve（单条可 force；批量只确认过了检查的）/ cancel / restore / edit / delete。
   * delete = 把这条移出队列（草稿丢掉，评论回到待处理），规则不会再给它起草。
   */
  queueAct(op: unknown, targets: unknown, extra: { text?: unknown; force?: unknown }): { done: number; held: Array<{ id: string; issues: DraftIssue[] }> } {
    const list = (Array.isArray(targets) ? targets : []).slice(0, 200)
      .map((t: any) => ({ kind: t?.kind === 'dm' ? 'dm' : 'comment', id: String(t?.id || '') }))
      .filter((t) => t.id);
    if (!list.length) throw new CreatorHubError('NO_SELECTION', i18nT('先选要处理的条目'));
    const action = String(op);
    const single = list.length === 1;
    const held: Array<{ id: string; issues: DraftIssue[] }> = [];
    let done = 0;
    const commentIds = list.filter((t) => t.kind === 'comment').map((t) => t.id);
    const dmIds = list.filter((t) => t.kind === 'dm').map((t) => t.id);
    if (commentIds.length) {
      const items = this.comments();
      for (const it of items) {
        if (!commentIds.includes(it.id) || !it.ruleId) continue;
        let r: UpdateResult<RichComment> | null = null;
        const check = (text: string) => checkDraft(text, { platform: it.platform }).issues;
        if (action === 'approve') r = applyUpdate(it, { status: 'approved', ...(single && extra.text !== undefined ? { final: extra.text } : {}), force: single && !!extra.force }, this.now(), check);
        else if (action === 'cancel') r = applyUpdate(it, { status: 'skipped' }, this.now(), check);
        else if (action === 'restore') r = applyUpdate(it, { status: 'new' }, this.now(), check);
        else if (action === 'edit' && single) r = applyUpdate(it, { final: extra.text }, this.now(), check);
        else if (action === 'delete') {
          if (it.status === 'new' || it.status === 'drafted') { delete it.draft; delete it.final; delete it.draftedAt; it.status = 'new'; }
          for (const k of ['ruleId', 'ruleName', 'draftOrigin', 'draftIssues', 'draftNote'] as const) delete it[k];
          r = { ok: true, item: it };
        }
        if (!r) continue;
        if (r.ok) done += 1; else held.push({ id: it.id, issues: r.issues });
      }
      this.saveComments(items);
    }
    if (dmIds.length) {
      const d = this.dm();
      for (const rep of [...d.replies]) {
        if (!dmIds.includes(rep.id) || !rep.ruleId) continue;
        if (action === 'delete') { d.replies = d.replies.filter((x) => x.id !== rep.id); done += 1; continue; }
        const status = action === 'approve' ? 'approved' : action === 'cancel' ? 'skipped' : action === 'restore' ? 'drafted' : '';
        const r = applyDmUpdate(rep, { ...(status ? { status } : {}), ...((action === 'edit' || (action === 'approve' && single)) && extra.text !== undefined ? { final: extra.text } : {}), force: single && !!extra.force }, this.now());
        if (r.ok) done += 1; else held.push({ id: rep.id, issues: r.issues });
      }
      this.saveDm(d);
    }
    if (done) this.core.audit(`rules.queue.${action}`, i18nT('审核队列：{p0} 条', { p0: done }));
    return { done, held };
  }

  /** 按状态清理队列：已发出 / 已取消 = 只移出队列（记录保留）；待审 / 待你写 = 丢掉草稿 */
  queueClean(state: unknown, platform?: unknown): { cleaned: number } {
    const st = String(state);
    if (!['manual', 'pending', 'approved', 'sent', 'cancelled'].includes(st)) throw new CreatorHubError('BAD_STATE', i18nT('选一个要清理的状态'));
    const targets = this.queue(platform).items.filter((x) => x.state === st).map((x) => ({ kind: x.kind, id: x.id }));
    if (!targets.length) return { cleaned: 0 };
    return { cleaned: this.queueAct('delete', targets, {}).done };
  }

  // ── 私信（H01 / H02 / H04 / H05 / H06 / H08） ────────

  private dmUrl(platform: CreatorPlatformId): string {
    if (this.d.localBase) return `${this.d.localBase}/${platform}/dm`;
    return DM_URLS[platform] || '';
  }

  private isDm = (platform: CreatorPlatformId) => (url: string) => isDmPage(platform, url, this.d.localBase);

  dmState(): DmState {
    const d = this.dm();
    const dmUrls: Record<string, string> = {};
    for (const p of DM_PLATFORMS) dmUrls[p] = this.dmUrl(p);
    const pinHelp: Record<string, string> = {};
    for (const p of DM_PIN_PLATFORMS) pinHelp[p] = pinGuidance(p);
    return {
      pinHelp,
      conversations: [...d.conversations].sort((a, b) => b.unread - a.unread || b.seenAt - a.seenAt),
      replies: [...d.replies].sort((a, b) => b.createdAt - a.createdAt),
      reads: d.reads,
      settings: d.settings,
      dmUrls,
    };
  }

  dmSummary(): { unread: number; conversations: number } {
    const d = this.dm();
    const s = inboxSummary(d.conversations, d.reads);
    return { unread: s.unread, conversations: s.conversations };
  }

  saveDmSettings(raw: any): DmFile['settings'] {
    const d = this.dm();
    let iv = Number(raw?.intervalHours);
    if (!(SYNC_INTERVALS as readonly number[]).includes(iv)) iv = 0;
    const min = this.scenario().minIntervalHours;
    if (iv > 0 && iv < min) iv = SYNC_INTERVALS.find((x) => x >= min) ?? 24;
    d.settings = {
      intervalHours: iv as SyncInterval,
      platforms: [...new Set((Array.isArray(raw?.platforms) ? raw.platforms : []).map(String))].filter((p): p is CreatorPlatformId => DM_PLATFORMS.includes(p as CreatorPlatformId)),
    };
    this.saveDm(d);
    return d.settings;
  }

  /** 到点该读私信的账号（返回账号 id；默认账号 = 平台 id）。勾选按平台，每个已登录账号各自计时 */
  dueDm(): string[] {
    const d = this.dm();
    if (!d.settings.intervalHours) return [];
    const now = this.now();
    return this.loggedAccounts((p) => d.settings.platforms.includes(p))
      .map((x) => x.key)
      .filter((k) => now - (d.reads[k]?.at || 0) >= d.settings.intervalHours * 3_600_000)
      .sort((a, b) => (d.reads[a]?.at || 0) - (d.reads[b]?.at || 0));
  }

  /** 读私信页之前领许可；convId 给了就打开那个会话（只认核对过的会话链接，没有就打开收件箱） */
  beginDm(platform: unknown, convId?: unknown, trigger?: unknown, account?: unknown): { url: string; browser: 'embedded' | 'external'; conv?: string; name?: string } {
    const def = this.core.def(platform);
    if (!DM_PLATFORMS.includes(def.id)) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 的私信不能在网页版查看', { p0: platformLabel(def.id) }));
    let conv: DmConversation | undefined;
    if (convId) {
      conv = this.dm().conversations.find((c) => c.id === String(convId) && c.platform === def.id);
      if (!conv) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个会话，请先读取收件箱'));
    }
    // 会话属于哪个账号就用哪个账号（不看传来的账号，免得用别的账号的登录去打开）
    const key = conv ? this.keyOf(def.id, conv.accountId) : this.keyOf(def.id, account);
    this.requireLogin(key);
    let url = this.dmUrl(def.id);
    if (conv?.url && this.isDm(def.id)(conv.url)) url = conv.url;
    this.core.gate(key, trigger === 'auto' ? 'auto' : 'manual');
    this.takePage(key);
    return { url, browser: def.browser, ...(conv ? { conv: conv.id, name: conv.name } : {}) };
  }

  /** 收件箱（H01 / H02）：会话名、最后一条、未读逐项核对；停在 PIN 输入处就停下并说明（H08） */
  async ingestInbox(platform: unknown, rawPage: unknown, account?: unknown): Promise<{ conversations: number; added: number; changed: number; unread: number; dropped: number }> {
    const def = this.core.def(platform);
    const key = this.keyOf(def.id, account);
    const page = cleanPage(rawPage);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError('PLATFORM_CHALLENGE', this.core.trip(key, risk));
    if (!this.isDm(def.id)(page.url)) {
      throw new CreatorHubError('NOT_DM_PAGE', i18nT('浏览器当前页面不是你本人的私信页（{p0}），没有读取', { p0: page.url.slice(0, 80) }));
    }
    if (detectLogin(page).status === 'logged_out') {
      throw new CreatorHubError('NOT_LOGGED_IN', i18nT('页面停在登录页：请在右侧浏览器里登录你自己的 {p0} 账号后再读', { p0: this.label(key) }));
    }
    const now = this.now();
    const pinCheck = () => {
      if (!detectPinPrompt(page, 0)) return;
      const d = this.dm();
      const prev = d.reads[key];
      // 只记「停在 PIN 处」，不动上次读取的时刻（收件箱汇总仍按上次看到的算）
      const mark: DmRead = { at: prev?.at || 0, url: page.url, count: prev?.count || 0, unread: prev?.unread || 0, pin: true, error: 'pin' };
      d.reads[key] = mark;
      this.saveDm(d);
      this.core.audit('dm.pin', i18nT('私信页停在加密 PIN 输入处，已停下等你本人处理'), def.id, this.extra(def.id, key).accountId);
      throw new CreatorHubError('DM_PIN', pinGuidance(def.id));
    };
    if (compactText(page.text).length < 10) { pinCheck(); throw new CreatorHubError('EMPTY_PAGE', i18nT('页面还没加载出内容，请等页面显示出来后再读')); }
    const json = await this.core.llmJson('dm', inboxPrompt(platformLabel(def.id), page));
    const v = verifyInbox(def.id, json?.conversations, page, this.isDm(def.id));
    if (!v.items.length) pinCheck();
    // 后加的账号：会话 id 按账号算（同平台两个账号和同一个人的会话各是各的）
    const items = key === def.id ? v.items : v.items.map((it) => ({ ...it, id: stableId('dm', key, it.id) }));
    const d = this.dm();
    const m = mergeInbox(d.conversations, def.id, items, now, this.extra(def.id, key).accountId);
    d.conversations = m.list;
    const unread = items.reduce((s, c) => s + c.unread, 0);
    const prevUnread = d.reads[key]?.unread ?? 0;
    d.reads[key] = { at: now, url: page.url, count: items.length, unread };
    this.saveDm(d);
    // 未读比上次读到的多：提醒（按「设置 → 提醒」的开关；同一条数 30 分钟内只提醒一次）
    if (unread > prevUnread) {
      this.core.notify('dm_new', i18nT('{p0} 有 {p1} 条未读私信', { p0: this.label(key), p1: unread }),
        i18nT('到工作台「私信」查看；回复先起草，由你确认后在平台上亲自发出'), `${key}:${unread}`);
    }
    this.core.audit('dm.read', i18nT('读取私信：{p0} 个会话，{p1} 条未读（丢弃 {p2} 个对不上原文的）', { p0: items.length, p1: unread, p2: v.dropped }), def.id, this.extra(def.id, key).accountId);
    this.core.readOk(key);
    return { conversations: items.length, added: m.added, changed: m.changed, unread, dropped: v.dropped };
  }

  /** 读一个会话里看得到的消息（H01 历史，只读可见部分） */
  async ingestThread(platform: unknown, convId: unknown, rawPage: unknown, rawLayout?: unknown): Promise<DmConversation> {
    const def = this.core.def(platform);
    const page = cleanPage(rawPage);
    const conv = this.dm().conversations.find((c) => c.id === String(convId) && c.platform === def.id);
    // 会话属于哪个账号，风控就记在哪个账号上
    const key = conv?.accountId && this.core.account(conv.accountId) ? conv.accountId : def.id;
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError('PLATFORM_CHALLENGE', this.core.trip(key, risk));
    if (!this.isDm(def.id)(page.url)) throw new CreatorHubError('NOT_DM_PAGE', i18nT('浏览器当前页面不是你本人的私信页（{p0}），没有读取', { p0: page.url.slice(0, 80) }));
    if (!conv) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个会话，请先读取收件箱'));
    if (detectPinPrompt(page, 1) && compactText(page.text).length < 400) throw new CreatorHubError('DM_PIN', pinGuidance(def.id));
    const json = await this.core.llmJson('dm', threadPrompt(platformLabel(def.id), conv.name, page));
    const v = verifyThread(json?.messages, page, sanitizeLayout(rawLayout), this.now());
    if (!v.messages.length) throw new CreatorHubError('EMPTY_THREAD', i18nT('没在页面上认出这个会话的消息：请确认右侧页面打开的是和「{p0}」的对话', { p0: conv.name }));
    const d = this.dm();
    const c = d.conversations.find((x) => x.id === conv.id)!;
    c.messages = v.messages.slice(-40);
    c.threadAt = this.now();
    this.saveDm(d);
    this.core.audit('dm.thread', i18nT('读取会话「{p0}」：{p1} 条消息', { p0: conv.name.slice(0, 30), p1: v.messages.length }), def.id, this.extra(def.id, key).accountId);
    this.core.readOk(key);
    return c;
  }

  /** 回复已有会话（H04）：AI 起草（只起草，人确认后亲自发出） */
  async draftDm(convId: unknown, opts: { personaId?: unknown; personaText?: unknown; hint?: unknown; text?: unknown }): Promise<DmReply> {
    const d0 = this.dm();
    const conv = d0.conversations.find((c) => c.id === String(convId));
    if (!conv) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个会话，请先读取收件箱'));
    const incoming = incomingOf(conv);
    const persona = this.resolvePersona(opts.personaId, opts.personaText, conv.platform);
    let text = '';
    let origin: DmReply['origin'] = 'manual';
    let note: string | undefined;
    if (opts.text !== undefined) {
      text = tidyText(String(opts.text)).slice(0, 1000);
    } else {
      if (!incoming) throw new CreatorHubError('NO_MESSAGE', i18nT('还没看到对方发来的消息：先读一下这个会话'));
      const raw = await this.d.llm('dm', dmReplyPrompt({ platformName: platformLabel(conv.platform), name: conv.name, style: persona.style, maxChars: persona.maxChars, lang: persona.lang, history: conv.messages || [], incoming, hint: tidyText(String(opts.hint || '')).slice(0, 200) }));
      let json: any;
      try { json = parseJsonLoose(raw); } catch { throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有按要求返回结构化结果，请重试')); }
      origin = 'ai';
      if (json?.skip === true) note = i18nT('AI 判断这条不宜自动回复（辱骂 / 广告 / 无关），交给你决定');
      else text = tidyText(String(json?.reply || '')).slice(0, 1000);
    }
    const d = this.dm();
    const now = this.now();
    let rep = d.replies.find((r) => r.convId === conv.id && r.state === 'drafted');
    if (!rep) {
      rep = { id: `dr-${stableId('dmr', conv.id, String(now))}`, convId: conv.id, platform: conv.platform, ...(conv.accountId ? { accountId: conv.accountId } : {}), name: conv.name, source: incoming, draft: '', state: 'drafted', origin, issues: [], createdAt: now };
      d.replies.push(rep);
    }
    rep.draft = text;
    delete rep.final;
    rep.origin = origin;
    rep.source = incoming || rep.source;
    rep.issues = text ? checkDraft(text, { platform: conv.platform, maxChars: persona.maxChars, dm: true }).issues : [];
    if (note) rep.note = note; else delete rep.note;
    this.saveDm(d);
    this.core.audit('dm.draft', i18nT('起草私信回复（未发送）：{p0}', { p0: conv.name.slice(0, 30) }), conv.platform);
    return rep;
  }

  /** 审核队列里单条 AI 重写（Q09）：评论走 rewrite；私信用规则的人设与模型重写这条回复 */
  async rewriteQueueItem(kind: unknown, id: unknown, hint?: unknown): Promise<{ text: string; issues: DraftIssue[] }> {
    if (kind !== 'dm') {
      const c = await this.rewrite(id, { hint });
      return { text: c.draft || '', issues: c.draftIssues || [] };
    }
    const d0 = this.dm();
    const rep = d0.replies.find((r) => r.id === String(id));
    if (!rep) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条回复'));
    if (rep.state !== 'drafted') throw new CreatorHubError('NOT_EDITABLE', i18nT('确认过的回复要先点「改回复」再重写'));
    const conv = d0.conversations.find((c) => c.id === rep.convId);
    const rule = rep.ruleId ? this.rulesFile().rules.find((r) => r.id === rep.ruleId) : undefined;
    const persona = rule ? this.rulePersona(rule) : this.resolvePersona('', '', rep.platform);
    const raw = await this.d.llm('dm', dmReplyPrompt({ platformName: platformLabel(rep.platform), name: rep.name, style: persona.style, maxChars: persona.maxChars, lang: persona.lang, history: conv?.messages || [], incoming: rep.source, hint: tidyText(String(hint || '')).slice(0, 200) }), rule?.model);
    let json: any;
    try { json = parseJsonLoose(raw); } catch { throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有按要求返回结构化结果，请重试')); }
    const text = json?.skip === true ? '' : tidyText(String(json?.reply || '')).slice(0, 1000);
    const d = this.dm();
    const it = d.replies.find((r) => r.id === rep.id);
    if (!it || it.state !== 'drafted') throw new CreatorHubError('NOT_EDITABLE', i18nT('这条回复刚被处理过，没有改动'));
    it.draft = text;
    delete it.final;
    it.origin = 'ai';
    it.issues = text ? checkDraft(text, { platform: it.platform, maxChars: persona.maxChars, dm: true }).issues : [];
    if (json?.skip === true) it.note = i18nT('AI 判断这条不宜自动回复（辱骂 / 广告 / 无关），交给你决定'); else delete it.note;
    this.saveDm(d);
    return { text, issues: it.issues };
  }

  updateDm(id: unknown, patch: { status?: unknown; final?: unknown; force?: unknown }): UpdateResult<DmReply> {
    const d = this.dm();
    const rep = d.replies.find((r) => r.id === String(id));
    if (!rep) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条回复'));
    const r = applyDmUpdate(rep, patch, this.now());
    if (!r.ok) return r;
    if (rep.state === 'sent') {
      const c = d.conversations.find((x) => x.id === rep.convId);
      if (c) c.unread = 0;
    }
    this.saveDm(d);
    const st = String(patch.status || '');
    if (st === 'approved' || st === 'sent' || st === 'skipped') this.core.audit(`dm.${st}`, `${rep.name}: ${(rep.final || rep.draft).slice(0, 60)}`, rep.platform);
    return { ok: true, item: rep };
  }

  removeConversations(ids: unknown): { removed: number } {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String));
    const d = this.dm();
    const before = d.conversations.length;
    d.conversations = d.conversations.filter((c) => !want.has(c.id));
    d.replies = d.replies.filter((r) => !want.has(r.convId) || r.state === 'sent');
    this.saveDm(d);
    return { removed: before - d.conversations.length };
  }
}

/** 评论的确认状态机（纯函数）：与核心服务 updateComment 同一规则，另加草稿检查 */
export function applyUpdate(it: RichComment, patch: { status?: unknown; final?: unknown; force?: unknown }, now: number, check: (text: string) => DraftIssue[]): UpdateResult<RichComment> {
  const next = String(patch.status || '') as CommentStatus | '';
  const editable = it.status === 'new' || it.status === 'drafted';
  if (it.status === 'sent') throw new CreatorHubError('ALREADY_SENT', i18nT('这条回复已经发出，不能再修改'));
  if (next === 'sent') {
    const incoming = patch.final === undefined ? it.final : tidyText(String(patch.final)).slice(0, 500);
    if (it.status !== 'approved' || !it.final || incoming !== it.final) throw new CreatorHubError('NOT_APPROVED', i18nT('先确认回复文字，再到平台页面发出'));
    it.status = 'sent';
    it.sentAt = now;
  } else if (next === 'approved') {
    if (!editable && it.status !== 'approved') throw new CreatorHubError('NOT_EDITABLE', i18nT('这条评论已跳过，先改回待处理再确认'));
    const text = patch.final === undefined ? it.final || it.draft || '' : tidyText(String(patch.final)).slice(0, 500);
    if (!text) throw new CreatorHubError('EMPTY_REPLY', i18nT('回复内容是空的，写好再确认'));
    const issues = check(text).filter((x) => x !== 'empty');
    if (issues.length && !patch.force) return { ok: false, issues, labels: issues.map(issueLabel) };
    it.final = text;
    it.draftIssues = issues;
    it.status = 'approved';
  } else if (next === 'skipped') {
    it.status = 'skipped';
  } else if (next === 'new') {
    it.status = it.draft !== undefined ? 'drafted' : 'new';
  } else if (patch.final !== undefined) {
    if (!editable) throw new CreatorHubError('NOT_EDITABLE', i18nT('确认过的回复要先点「改回复」再修改'));
    it.final = tidyText(String(patch.final)).slice(0, 500);
    it.draftIssues = it.final ? check(it.final) : [];
  }
  return { ok: true, item: it };
}

/** 私信回复的确认状态机：drafted →（确认）approved →（人在平台上发出）sent；skipped 可改回 drafted */
export function applyDmUpdate(rep: DmReply, patch: { status?: unknown; final?: unknown; force?: unknown }, now: number): UpdateResult<DmReply> {
  const next = String(patch.status || '');
  if (rep.state === 'sent') throw new CreatorHubError('ALREADY_SENT', i18nT('这条回复已经发出，不能再修改'));
  const check = (text: string) => checkDraft(text, { platform: rep.platform, dm: true }).issues.filter((x) => x !== 'empty');
  if (next === 'sent') {
    const incoming = patch.final === undefined ? rep.final : tidyText(String(patch.final)).slice(0, 1000);
    if (rep.state !== 'approved' || !rep.final || incoming !== rep.final) throw new CreatorHubError('NOT_APPROVED', i18nT('先确认回复文字，再到平台页面发出'));
    rep.state = 'sent';
    rep.sentAt = now;
  } else if (next === 'approved') {
    if (rep.state === 'skipped') throw new CreatorHubError('NOT_EDITABLE', i18nT('这条已跳过，先改回待处理再确认'));
    const text = patch.final === undefined ? rep.final || rep.draft : tidyText(String(patch.final)).slice(0, 1000);
    if (!text) throw new CreatorHubError('EMPTY_REPLY', i18nT('回复内容是空的，写好再确认'));
    const issues = check(text);
    if (issues.length && !patch.force) return { ok: false, issues, labels: issues.map(issueLabel) };
    rep.final = text;
    rep.issues = issues;
    rep.state = 'approved';
  } else if (next === 'skipped') {
    rep.state = 'skipped';
  } else if (next === 'drafted' || next === 'new') {
    rep.state = 'drafted';
  } else if (patch.final !== undefined) {
    if (rep.state !== 'drafted') throw new CreatorHubError('NOT_EDITABLE', i18nT('确认过的回复要先点「改回复」再修改'));
    rep.draft = tidyText(String(patch.final)).slice(0, 1000);
    delete rep.final;
    rep.issues = rep.draft ? check(rep.draft) : [];
  }
  return { ok: true, item: rep };
}

function fmtTs(n?: number): string {
  if (!n) return '';
  const d = new Date(n);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// i18n-ignore：给模型的提示词
export function ruleReplyPrompt(platformName: string, persona: { style: string; maxChars: number; lang: string }, items: Array<{ id: string; author: string; text: string; workTitle?: string; level?: string }>, hint?: string): string {
  return [
    `你是${platformName}账号的本人，替自己起草对评论 / 私信的回复。只起草，不会自动发送：账号本人会逐条看过、改过，再亲自发出。`,
    `语气要求：${persona.style}`,
    `规则：每条不超过 ${persona.maxChars} 字；只回应原文本身；不承诺价格 / 优惠 / 效果；不留微信、电话、链接或任何站外联系方式；不使用「求关注」「点赞抽奖」「互粉」之类诱导互动的话；`,
    '遇到投诉先致歉并请对方私信说明具体情况；遇到辱骂、广告或与账号无关的内容，skip 写 true、reply 写空。',
    persona.lang === 'zh' ? '用中文回复。' : persona.lang === 'en' ? 'Reply in English.' : '回复语言与原文语言一致。',
    hint ? `本人补充要求：${hint}` : '',
    '输出 JSON：{"replies":[{"id":"原样带回","reply":"回复内容","skip":false}]}。只输出 JSON。',
    '',
    '原文：',
    ...items.map((c) => `- id=${c.id} | 作者：${c.author || '（未知）'} | 作品：${c.workTitle || '（未知）'}${c.level === 'reply' ? ' | 楼中楼回复' : ''} | 内容：${c.text}`),
  ].filter((x) => x !== '').join('\n');
}

export { commentId };
