/**
 * 主页 / 关键词监控增强（E01–E03、E05、E06、E09–E11、E13）· 主进程。
 *
 * 监控本身（频率闸门、每小时上限、风控、第一屏的运行记录）仍是公共底座的 monitor.*；这里在它上面加：
 *   - 多屏读取：第一屏之后每读一屏先过风控闸门，只把新加载的部分交模型、逐条回原文核对；
 *   - 首次回填：第一次运行把最近 N 条记为「历史」（不算新、不提醒），其余只记为见过；
 *   - 附加筛选：点赞 / 评论门槛、近 N 天、包含 / 排除词、类型、每轮上限 —— 只按核实过的内容判断；
 *   - 备注 / 分组 / 标签、暂停 / 启用（暂停 = 公共监控改为只手动，原间隔记下来，启用时还原）、静音；
 *   - 作品记录（E10）：多词筛选、删除、导出；只有你本人的作品可以带去发布（别人的不能转发、不能下载）；
 *   - 分享文案 / 短链识别目标（E11）：短链只跟一次跳转看落到哪（普通网页请求，不调平台接口），域名必须是该平台。
 * 通知：公共底座第一屏会发「新内容」提醒；附加流程开着时由这里按筛选后的结果发（静音的不发），避免重复提醒。
 */
import { t as i18nT } from '@totalclaw/i18n';
import {
  isCreatorPlatformId, samePage, urlBelongsToPlatform, urlHasPrefix, type CreatorPlatformDef, type CreatorPlatformId,
} from '../../../../shared/creatorHub/platforms';
import type { CreatorWork, LibraryItem, MonitorInterval, MonitorTarget, NotifyEventKind, PageCapture } from '../../../../shared/creatorHub/types';
import { SCENARIOS, scenarioOf } from '../../../../shared/creatorHub/risk';
import { CreatorHubError, DATA_DIR, platformLabel, type HubCore } from '../core';
import { compactText, detectRisk, stableId, tidyText } from '../extract';
import { ScreenDelta, chunkText, mergePages } from './delta';
import { BATCH_TEXT_LIMIT, feedPrompt, verifyFeedItems, type VerifiedItem } from './extractItems';
import { monitorPasses, normalizeMonitorFilters, splitWords } from './filters';
import { classifyTarget, cleanShareUrl, extractUrls, handleToProfile, isShortLink, platformOfUrl } from './parse';
import { libraryKind } from './jobs';
import type { DetectedTarget, MonitorExtra, MonitorIngestResult, MonitorPlan, MonitorRecord, MonitorRunSummary } from './types';

export const F_MONX = `${DATA_DIR}/monx.json`;
export const F_RECORDS = `${DATA_DIR}/monx-records.json`;
const F_CORE_MONITORS = `${DATA_DIR}/monitors.json`;
const F_CORE_WORKS = `${DATA_DIR}/works.json`;

export const MAX_SCREENS = 100;
export const MAX_BACKFILL = 200;
/** 读这么多屏以上的监控，自动检查间隔至少 DEEP_MIN_HOURS 小时（翻得深就查得稀） */
export const DEEP_SCREENS = 30;
export const DEEP_MIN_HOURS = 6;
export const SCREEN_GAP_MS = 4000;
const FLUSH_AT = 8000;
const MAX_SEEN = 3000;
const MAX_RECORDS = 8000;
const MAX_RECORDS_PER_MONITOR = 2000;
const INTERVALS: readonly MonitorInterval[] = [0, 1, 3, 6, 12, 24];

/** 公共底座里本区用到的监控方法（CreatorHubService 上都有） */
export interface MonitorCoreApi {
  saveMonitor(input: { id?: unknown; platform?: unknown; kind?: unknown; query?: unknown; intervalHours?: unknown; accountId?: unknown }): MonitorTarget;
  removeMonitor(id: unknown): void;
}

interface MonxFile {
  extras: Record<string, MonitorExtra>;
  /** 每条监控见过的条目 id（判断「新」用） */
  seen: Record<string, string[]>;
}
interface RecordsFile { items: MonitorRecord[] }

interface RunState {
  id: string;
  delta: ScreenDelta;
  pending: PageCapture[];
  links: Map<string, string>;
  stagnant: number;
  screens: number;
  read: number;
  recorded: number;
  fresh: number;
  filtered: number;
  backfilled: number;
  first: boolean;
  /** 这一轮计划读几屏（首次回填条数多时会多读几屏） */
  plan: number;
  lastScreenAt: number;
  stop?: string;
  message?: string;
  /** 第一屏我们这边的整理失败了：公共底座那份提醒要补发 */
  failed?: boolean;
}

export function defaultExtra(id: string): MonitorExtra {
  return { id, screens: 1, backfill: 0, filters: {}, active: true, muted: false, runs: 0 };
}

export type SessionFetch = (url: string, init?: { method?: string; signal?: AbortSignal }) => Promise<{ url: string; body?: { cancel?: () => unknown } | null }>;

export class MonitorPlus {
  private readonly runs = new Map<string, RunState>();
  private readonly suppressed = new Map<string, { title: string; body: string; key: string }>();

  constructor(private readonly core: HubCore & Partial<MonitorCoreApi>, private readonly fetchUrl?: SessionFetch) {}

  // ── 存储 ──

  private load(): MonxFile {
    const f = this.core.io.read<Partial<MonxFile>>(F_MONX, {});
    return { extras: f.extras && typeof f.extras === 'object' ? f.extras : {}, seen: f.seen && typeof f.seen === 'object' ? f.seen : {} };
  }
  private store(f: MonxFile): void {
    this.core.io.write(F_MONX, f);
  }
  records(): MonitorRecord[] {
    const f = this.core.io.read<Partial<RecordsFile>>(F_RECORDS, {});
    return Array.isArray(f.items) ? f.items : [];
  }
  private writeRecords(items: MonitorRecord[]): void {
    this.core.io.write(F_RECORDS, { items });
  }
  monitors(): MonitorTarget[] {
    const f = this.core.io.read<{ items?: MonitorTarget[] }>(F_CORE_MONITORS, {});
    return Array.isArray(f.items) ? f.items : [];
  }
  private monitor(id: unknown): MonitorTarget {
    const m = this.monitors().find((x) => x.id === String(id));
    if (!m) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条监控'));
    return m;
  }
  extra(id: string): MonitorExtra {
    return { ...defaultExtra(id), ...(this.load().extras[id] || {}) };
  }
  extras(): Record<string, MonitorExtra> {
    const f = this.load();
    const out: Record<string, MonitorExtra> = {};
    for (const m of this.monitors()) out[m.id] = { ...defaultExtra(m.id), ...(f.extras[m.id] || {}) };
    return out;
  }
  private api(): MonitorCoreApi {
    if (typeof this.core.saveMonitor !== 'function' || typeof this.core.removeMonitor !== 'function') {
      throw new CreatorHubError('UNAVAILABLE', i18nT('监控底座不可用，请升级工作台'));
    }
    return this.core as MonitorCoreApi;
  }

  /**
   * 公共底座的「新内容」提醒：附加流程正在跑这条监控时先压住（结束时按筛选后的结果由这里发）；静音的监控不发。
   * 底座的去重键是「监控 id:时刻」，按它认是哪条监控；认不出就照常发（宁可多一条提醒）。
   */
  installNotifyGuard(): void {
    const core = this.core;
    const original = core.notify.bind(core);
    core.notify = (event: NotifyEventKind, title: string, body: string, key?: string) => {
      if (event === 'monitor_new' && key) {
        const mid = String(key).split(':')[0];
        if (this.runs.has(mid)) {
          this.suppressed.set(mid, { title, body, key });
          return;
        }
        if (this.load().extras[mid]?.muted) return;
      }
      original(event, title, body, key);
    };
  }

  // ── 配置 ──

  /** 新建 / 编辑监控（公共底座存监控本身，这里存附加设置） */
  save(input: Record<string, unknown>): { monitor: MonitorTarget; extra: MonitorExtra } {
    const api = this.api();
    const id = input.id ? String(input.id) : '';
    const f = this.load();
    const prev = id ? { ...defaultExtra(id), ...(f.extras[id] || {}) } : null;
    const requested = (INTERVALS as readonly number[]).includes(Number(input.intervalHours)) ? (Number(input.intervalHours) as MonitorInterval) : 0;
    const active = input.active === undefined ? prev?.active ?? true : !!input.active;
    const screens = Math.min(MAX_SCREENS, Math.max(1, Math.floor(Number(input.screens)) || prev?.screens || 1));
    if (screens > DEEP_SCREENS && requested > 0 && requested < DEEP_MIN_HOURS) {
      throw new CreatorHubError('TOO_DEEP', i18nT('每轮读 {n} 屏以上的监控，自动检查间隔至少 {h} 小时（翻得深就查得稀）', { n: DEEP_SCREENS, h: DEEP_MIN_HOURS }));
    }
    // accountId：用哪个账号的浏览器去看（同平台后加的账号）；没传 = 不改原来的
    const t = api.saveMonitor({ id: id || undefined, platform: input.platform, kind: input.kind, query: input.query, intervalHours: active ? requested : 0, ...(input.accountId !== undefined ? { accountId: input.accountId } : {}) });
    const tags = splitWords(input.tags, 8).map((x) => x.slice(0, 20));
    const extra: MonitorExtra = {
      ...(prev || defaultExtra(t.id)),
      id: t.id,
      screens,
      backfill: Math.min(MAX_BACKFILL, Math.max(0, Math.floor(Number(input.backfill)) || 0)),
      filters: normalizeMonitorFilters(input.filters),
      active,
      muted: input.muted === undefined ? prev?.muted ?? false : !!input.muted,
    };
    const note = tidyText(String(input.note ?? '')).slice(0, 120);
    const group = tidyText(String(input.group ?? '')).slice(0, 30);
    if (note) extra.note = note; else delete extra.note;
    if (group) extra.group = group; else delete extra.group;
    if (tags.length) extra.tags = tags; else delete extra.tags;
    if (active) delete extra.pausedInterval; else extra.pausedInterval = requested;
    f.extras[t.id] = extra;
    this.store(f);
    this.core.audit('monx.save', `${t.query.slice(0, 60)} · ${screens}`, t.platform);
    return { monitor: t, extra };
  }

  /** 暂停 / 启用（E09）：暂停 = 公共监控改只手动，原间隔记下来；启用 = 还原 */
  setActive(ids: unknown, active: boolean): number {
    const api = this.api();
    const list = (Array.isArray(ids) ? ids : [ids]).map(String);
    const f = this.load();
    let n = 0;
    for (const id of list) {
      const m = this.monitors().find((x) => x.id === id);
      if (!m) continue;
      const ex = { ...defaultExtra(id), ...(f.extras[id] || {}) };
      if (ex.active === active) continue;
      if (!active) {
        ex.pausedInterval = m.intervalHours;
        api.saveMonitor({ id, platform: m.platform, kind: m.kind, query: m.query, intervalHours: 0 });
      } else {
        api.saveMonitor({ id, platform: m.platform, kind: m.kind, query: m.query, intervalHours: ex.pausedInterval ?? m.intervalHours });
        delete ex.pausedInterval;
      }
      ex.active = active;
      f.extras[id] = ex;
      n += 1;
    }
    this.store(f);
    if (n) this.core.audit(active ? 'monx.enable' : 'monx.pause', String(n));
    return n;
  }

  setMuted(id: unknown, muted: boolean): MonitorExtra {
    const m = this.monitor(id);
    const f = this.load();
    const ex = { ...defaultExtra(m.id), ...(f.extras[m.id] || {}), muted };
    f.extras[m.id] = ex;
    this.store(f);
    this.core.audit('monx.mute', `${m.query.slice(0, 60)} · ${muted ? 'on' : 'off'}`, m.platform);
    return ex;
  }

  /** 批量删除（E09）；withRecords = 连同作品记录一起删 */
  remove(ids: unknown, withRecords: boolean): number {
    const api = this.api();
    const list = new Set((Array.isArray(ids) ? ids : [ids]).map(String));
    let n = 0;
    for (const id of list) {
      if (this.runs.has(id)) throw new CreatorHubError('BUSY', i18nT('这条监控正在读取，等它结束再删'));
      api.removeMonitor(id);
      n += 1;
    }
    const f = this.load();
    for (const id of list) {
      delete f.extras[id];
      delete f.seen[id];
    }
    this.store(f);
    if (withRecords) this.writeRecords(this.records().filter((r) => !list.has(r.monitorId)));
    this.core.audit('monx.remove', `${n}${withRecords ? ' +records' : ''}`);
    return n;
  }

  // ── 一轮运行（渲染层驱动：monitor.begin → 读第一屏 → monitor.ingest → 这里 prepare/ingest/screen/finish） ──

  prepare(id: unknown): MonitorPlan {
    const m = this.monitor(id);
    const ex = this.extra(m.id);
    const f = this.load();
    let seen = f.seen[m.id] || [];
    // 底座以前查过（加附加设置之前的旧监控）：用它的历史当「见过」，别把旧作品当新的提醒
    if (!seen.length && Array.isArray(m.runs) && m.runs.length) {
      seen = legacySeen(m);
      f.seen[m.id] = seen;
      this.store(f);
    }
    const first = seen.length === 0 && ex.runs === 0;
    // 首次回填要的条数多：一屏大约 8–10 条，多读几屏（最多 20 屏）
    const plan = first && ex.backfill > 0 ? Math.max(ex.screens, Math.min(20, Math.ceil(ex.backfill / 8))) : ex.screens;
    this.runs.set(m.id, {
      id: m.id, delta: new ScreenDelta(), pending: [], links: new Map(), stagnant: 0, screens: 0, read: 0, recorded: 0, fresh: 0,
      filtered: 0, backfilled: 0, first, plan, lastScreenAt: 0,
    });
    this.suppressed.delete(m.id);
    return { screens: plan, gapMs: SCREEN_GAP_MS, first };
  }

  /** 往下读下一屏之前：过风控闸门 + 屏间隔 */
  screen(id: unknown, trigger: unknown): { ok: true } | { waitMs: number } {
    const run = this.runs.get(String(id));
    if (!run) throw new CreatorHubError('BAD_STATE', i18nT('这轮监控已经结束'));
    const m = this.monitor(id);
    // 指定了账号的监控：风控按那个账号算（同平台两个账号互不影响）
    this.core.gate(m.accountId || m.platform, trigger === 'schedule' ? 'auto' : 'manual');
    const wait = run.lastScreenAt + SCREEN_GAP_MS - this.core.now();
    return wait > 0 ? { waitMs: wait } : { ok: true };
  }

  async ingest(id: unknown, page: PageCapture, screen: unknown): Promise<MonitorIngestResult> {
    const run = this.runs.get(String(id));
    if (!run) throw new CreatorHubError('BAD_STATE', i18nT('这轮监控已经结束'));
    const m = this.monitor(id);
    const def = this.core.def(m.platform);
    const ex = this.extra(m.id);
    const risk = detectRisk(page);
    if (risk) {
      const why = this.core.trip(m.accountId || def.id, risk);
      run.stop = 'risk';
      run.message = why;
      return { recorded: run.recorded, fresh: run.fresh, stop: 'risk', message: why };
    }
    if (!urlBelongsToPlatform(def, page.url)) {
      run.stop = 'error';
      run.message = i18nT('浏览器当前页面不是 {p0} 的页面（{p1}），没有读取', { p0: platformLabel(def.id), p1: String(page.url || '').slice(0, 80) });
      return { recorded: run.recorded, fresh: run.fresh, stop: 'error', message: run.message };
    }
    const s = Math.max(1, Math.floor(Number(screen)) || 1);
    run.screens = Math.max(run.screens, s);
    run.lastScreenAt = this.core.now();
    const d = run.delta.feed(page);
    for (const [t, h] of page.links || []) if (h && !run.links.has(h)) run.links.set(h, t);
    if (d.blocks === 0) run.stagnant += 1;
    else {
      run.stagnant = 0;
      run.pending.push(d.page);
    }
    const last = s >= run.plan || run.stagnant >= 2;
    const pendingLen = run.pending.reduce((n, p) => n + p.text.length, 0);
    if (last || pendingLen >= FLUSH_AT) {
      try {
        await this.flush(run, m, def, page);
      } catch (e) {
        if (s === 1) run.failed = true;
        run.stop = 'error';
        run.message = (e as Error)?.message || String(e);
        return { recorded: run.recorded, fresh: run.fresh, stop: 'error', message: run.message };
      }
    }
    this.core.readOk(def.id);
    const cap = ex.filters.perRunCap || 1000;
    if (run.recorded >= cap) run.stop = 'cap';
    else if (run.stagnant >= 2) run.stop = 'stagnant';
    return { recorded: run.recorded, fresh: run.fresh, ...(run.stop ? { stop: run.stop as MonitorIngestResult['stop'] } : {}) };
  }

  private async flush(run: RunState, m: MonitorTarget, def: CreatorPlatformDef, page: PageCapture): Promise<void> {
    if (!run.pending.length) return;
    const merged = mergePages(run.pending);
    run.pending = [];
    const full: PageCapture = { url: page.url, title: page.title, text: '', links: [...run.links].map(([h, t]) => [t, h] as [string, string]) };
    const found: VerifiedItem[] = [];
    for (const text of chunkText(merged.text, BATCH_TEXT_LIMIT)) {
      const part = { ...merged, text };
      const json = await this.core.llmJson('monitor', feedPrompt(platformLabel(def.id), monitorWhat(m), part));
      found.push(...verifyFeedItems(def.id, json?.items, part, full).items);
    }
    this.consider(run, m, found);
  }

  /** 新旧判断 + 回填 + 筛选 + 每轮上限，落盘 */
  private consider(run: RunState, m: MonitorTarget, items: VerifiedItem[]): void {
    if (!items.length) return;
    const f = this.load();
    const ex = { ...defaultExtra(m.id), ...(f.extras[m.id] || {}) };
    const seen = new Set(f.seen[m.id] || []);
    const cap = ex.filters.perRunCap || 1000;
    const now = this.core.now();
    const add: MonitorRecord[] = [];
    for (const it of items) {
      run.read += 1;
      const tid = titleSeenId(m.platform, it.title);
      if (seen.has(it.id) || seen.has(tid)) continue;
      seen.add(it.id);
      seen.add(tid);
      const why = monitorPasses(it, ex.filters, now);
      if (run.first) {
        if (run.backfilled >= ex.backfill) continue;
        if (why) { run.filtered += 1; continue; }
        run.backfilled += 1;
      } else if (why) {
        run.filtered += 1;
        continue;
      }
      if (run.recorded >= cap) continue;
      add.push(toRecord(m, it, !run.first, now));
      run.recorded += 1;
      if (!run.first) run.fresh += 1;
    }
    f.seen[m.id] = [...seen].slice(-MAX_SEEN);
    this.store(f);
    if (add.length) {
      const all = [...add, ...this.records()];
      const per = new Map<string, number>();
      const keep: MonitorRecord[] = [];
      for (const r of all) {
        const n = (per.get(r.monitorId) || 0) + 1;
        per.set(r.monitorId, n);
        if (n <= MAX_RECORDS_PER_MONITOR && keep.length < MAX_RECORDS) keep.push(r);
      }
      this.writeRecords(keep);
    }
  }

  /** 一轮结束：把攒着的交模型、记小结、按筛选后的结果提醒（静音不发） */
  async finish(id: unknown, error?: unknown): Promise<MonitorRunSummary | null> {
    const mid = String(id);
    const run = this.runs.get(mid);
    if (!run) return null;
    const m = this.monitors().find((x) => x.id === mid);
    try {
      if (m && run.pending.length && run.stop !== 'risk') {
        try { await this.flush(run, m, this.core.def(m.platform), { url: '', title: '', text: '', links: [] }); } catch (e) {
          run.message = run.message || (e as Error)?.message || String(e);
        }
      }
    } finally {
      this.runs.delete(mid);
    }
    const err = error ? tidyText(String(error)).slice(0, 200) : '';
    const summary: MonitorRunSummary = {
      at: this.core.now(), screens: run.screens, read: run.read, recorded: run.recorded, fresh: run.fresh, filtered: run.filtered, first: run.first,
      ...(run.stop ? { stop: run.stop } : err ? { stop: 'error' } : {}),
      ...(run.message || err ? { message: (run.message || err).slice(0, 300) } : {}),
    };
    if (!m) return summary;
    const f = this.load();
    const ex = { ...defaultExtra(mid), ...(f.extras[mid] || {}) };
    ex.runs += 1;
    ex.lastSummary = summary;
    f.extras[mid] = ex;
    this.store(f);
    const held = this.suppressed.get(mid);
    this.suppressed.delete(mid);
    if (!ex.muted) {
      if (run.fresh > 0) {
        const fresh = this.records().filter((r) => r.monitorId === mid && r.isNew).slice(0, 3);
        this.core.notify('monitor_new', i18nT('{p0}「{p1}」出现 {n} 条新作品', { p0: platformLabel(m.platform), p1: m.query.slice(0, 30), n: run.fresh }),
          fresh.map((x) => `· ${x.title.slice(0, 40)}`).join('\n'), `monx:${mid}:${summary.at}`);
      } else if (held && (run.failed || run.read === 0) && run.stop !== 'risk') {
        // 我们这边没整理出来：补发底座那一份，别把提醒吞了
        this.core.notify('monitor_new', held.title, held.body, `monx:${held.key}`);
      }
    }
    this.core.audit('monx.run', `${m.query.slice(0, 60)} · ${summary.screens} / ${summary.recorded} / ${summary.fresh}`, m.platform);
    return summary;
  }

  // ── 作品记录（E10） ──

  removeRecords(ids: unknown): number {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String));
    const all = this.records();
    const keep = all.filter((r) => !want.has(r.id));
    this.writeRecords(keep);
    if (all.length !== keep.length) this.core.audit('monx.records.remove', String(all.length - keep.length));
    return all.length - keep.length;
  }

  /**
   * 带去发布：只认你本人的作品 —— 这条在「本账号作品」列表里（链接相同；没有链接才比标题），
   * 或这条监控的就是你在「平台账号」里填的本人主页。别人的作品一律不能转发。
   */
  forward(id: unknown): { platform: CreatorPlatformId; url?: string; title: string } {
    const r = this.records().find((x) => x.id === String(id));
    if (!r) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条记录'));
    if (!this.isOwn(r)) {
      throw new CreatorHubError('NOT_OWN', i18nT('只能带去发布你本人账号的作品：这条不在你的「本账号作品」里，也不是你本人主页上的。别人的作品不能转发、不能下载。'));
    }
    this.core.audit('monx.forward', r.title.slice(0, 60), r.platform);
    return { platform: r.platform, ...(r.url ? { url: r.url } : {}), title: r.title };
  }

  isOwn(r: Pick<MonitorRecord, 'platform' | 'monitorId' | 'url' | 'title'>): boolean {
    const m = this.monitors().find((x) => x.id === r.monitorId);
    // 本人作品：这个平台任一个账号（同平台多账号）的本人主页 / 本账号作品
    const accounts = this.core.accountsOf ? this.core.accountsOf(r.platform) : [this.core.account(r.platform)].filter(Boolean);
    for (const a of accounts) {
      const profileUrl = a?.profileUrl;
      if (m?.kind === 'profile' && profileUrl && (samePage(m.query, profileUrl) || urlHasPrefix(m.query, profileUrl))) return true;
    }
    const by = this.core.io.read<{ byPlatform?: Record<string, { platform?: string; items?: CreatorWork[] }> }>(F_CORE_WORKS, {}).byPlatform || {};
    const works = Object.entries(by).filter(([k, v]) => k === r.platform || v?.platform === r.platform).flatMap(([, v]) => v?.items || []);
    return works.some((w) => (r.url ? !!w.url && samePage(w.url, r.url) : compactText(w.title) === compactText(r.title)));
  }

  // ── 识别目标（E11） ──

  async detect(text: unknown, platformHint: unknown): Promise<DetectedTarget> {
    const raw = String(text || '').trim().slice(0, 2000);
    if (!raw) throw new CreatorHubError('EMPTY', i18nT('请粘贴主页链接、分享文案或 @用户名'));
    const defs = this.core.platforms();
    const hint = isCreatorPlatformId(platformHint) ? this.core.def(platformHint) : null;
    if (/^@[A-Za-z0-9_.-]{1,60}$/.test(raw)) {
      if (!hint) throw new CreatorHubError('NEED_PLATFORM', i18nT('@用户名要先选平台'));
      const url = handleToProfile(hint, raw);
      if (!url) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 不能按 @用户名直达主页，请粘贴主页链接', { p0: platformLabel(hint.id) }));
      return { platform: hint.id, url, kind: 'profile', via: 'handle' };
    }
    const urls = extractUrls(raw);
    if (!urls.length) throw new CreatorHubError('NO_URL', i18nT('没认出链接：请粘贴主页链接、分享文案，或 @用户名（TikTok / Instagram / X / YouTube）'));
    let target = urls.find((u) => !isShortLink(u) && platformOfUrl(defs, u)) || urls[0];
    let via: DetectedTarget['via'] = 'link';
    if (isShortLink(target)) {
      target = await this.follow(target);
      via = 'short';
    }
    const clean = cleanShareUrl(target);
    if (!clean) throw new CreatorHubError('BAD_URL', i18nT('链接无效'));
    const platform = (platformOfUrl(defs, clean) || hint?.id || '') as CreatorPlatformId | '';
    if (!platform) throw new CreatorHubError('BAD_URL', i18nT('认不出是哪个平台的链接'));
    const def = this.core.def(platform);
    if (!urlBelongsToPlatform(def, clean)) throw new CreatorHubError('BAD_URL', i18nT('这不是 {p0} 的链接', { p0: platformLabel(def.id) }));
    if (!def.monitor.profile) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 暂不支持主页监控', { p0: platformLabel(def.id) }));
    const c = classifyTarget(def.id, clean);
    if (c.kind === 'work' && c.profile && urlBelongsToPlatform(def, c.profile)) return { platform: def.id, url: c.profile, kind: 'profile', via, derived: true };
    return { platform: def.id, url: clean, kind: c.kind, via };
  }

  /** 短链：只跟跳转、看落到哪（不读内容） */
  private async follow(url: string): Promise<string> {
    if (!this.fetchUrl) throw new CreatorHubError('UNAVAILABLE', i18nT('当前版本不能解析短链，请在浏览器里打开后复制完整地址'));
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await this.fetchUrl(url, { method: 'GET', signal: ctl.signal });
      try { void res.body?.cancel?.(); } catch { /* 不读内容 */ }
      const final = String(res.url || '');
      if (!/^https?:\/\//i.test(final)) throw new Error('no url');
      return final;
    } catch {
      throw new CreatorHubError('SHORT_LINK', i18nT('短链没解析出来：请在浏览器里打开它，再复制地址栏里的完整地址'));
    } finally {
      clearTimeout(timer);
    }
  }

  // ── 给别的功能区的摘要 ──

  libraryItems(): LibraryItem[] {
    return this.records().slice(0, 3000).map((r) => ({
      id: `monitor:${r.id}`,
      source: 'monitor' as const,
      platform: r.platform,
      title: r.title,
      ...(r.author ? { author: r.author } : {}),
      ...(r.url ? { url: r.url } : {}),
      kind: libraryKind({ platform: r.platform, kind: r.media }),
      ...(r.raw.likes ? { metric: r.raw.likes } : {}),
      likes: typeof r.likes === 'number' ? r.likes : null,
      ...(r.publishedAt ? { publishedAt: r.publishedAt } : {}),
      at: r.at,
    }));
  }

  /** 当前方案允许的最短自动间隔（界面置灰低于它的档位） */
  minInterval(): number {
    return SCENARIOS[scenarioOf(this.core.settings().scenario)].minIntervalHours;
  }
}

// i18n-ignore：拼进提示词的说明（模型可见）
export function monitorWhat(m: Pick<MonitorTarget, 'kind' | 'query'>): string {
  return m.kind === 'keyword' ? `关键词「${m.query}」的公开搜索结果页` : `公开主页 ${m.query}`;
}

/** 见过的条目按「链接 / 标题」两把钥匙记（这次没认出链接也不会被当成新的） */
export function titleSeenId(platform: string, title: string): string {
  return stableId(platform, `t:${compactText(title).slice(0, 60)}`);
}

export function legacySeen(m: Pick<MonitorTarget, 'platform' | 'runs'>): string[] {
  const out = new Set<string>();
  for (const r of m.runs || []) {
    for (const x of r.items || []) {
      const key = String(x.key || '');
      if (key) out.add(stableId(m.platform, key.startsWith('t:') ? key : `u:${key}`));
      if (x.title) out.add(titleSeenId(m.platform, x.title));
    }
  }
  return [...out].slice(-MAX_SEEN);
}

function toRecord(m: MonitorTarget, it: VerifiedItem, isNew: boolean, now: number): MonitorRecord {
  return {
    id: `${m.id}:${it.id}`,
    monitorId: m.id,
    platform: m.platform,
    kind: m.kind,
    query: m.query,
    title: it.title,
    ...(it.author ? { author: it.author } : {}),
    ...(it.authorId ? { authorId: it.authorId } : {}),
    ...(it.url ? { url: it.url } : {}),
    ...(it.likes !== undefined ? { likes: it.likes } : {}),
    ...(it.comments !== undefined ? { comments: it.comments } : {}),
    ...(it.plays !== undefined ? { plays: it.plays } : {}),
    raw: it.raw,
    ...(it.publishedAt ? { publishedAt: it.publishedAt } : {}),
    media: it.kind,
    isNew,
    at: now,
  };
}
