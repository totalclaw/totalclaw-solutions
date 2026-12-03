/**
 * 关键词批量采集（D01–D05、D08、D09、D12）· 主进程任务状态机。
 *
 * 分工：渲染层在你本人登录的内置浏览器里打开平台公开搜索页、往下读几屏；这里负责
 *   ① 领许可：每打开一页 / 每读一屏之前先过风控闸门（core.gate），再按方案限速（同平台两次打开搜索页的间隔、每小时上限、屏间隔）；
 *   ② 页面出现验证 / 限频就 core.trip 并停下整个任务，不重试、不绕；
 *   ③ 只把新加载的部分交模型，逐条回原文核对，再按筛选收下（去重、每词上限 ≤100）；
 *   ④ 每词每平台的进度落盘（读到第几屏、收了几条），停了、取消了、应用重启了都能接着采。
 * 不下载别人的作品；结果只存本机。
 */
import { unlinkSync } from 'node:fs';
import { t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, urlBelongsToPlatform, type CreatorPlatformDef, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { LibraryItem, PageCapture, RiskScenario } from '../../../../shared/creatorHub/types';
import { scenarioOf } from '../../../../shared/creatorHub/risk';
import { CreatorHubError, DATA_DIR, platformLabel, type HubCore } from '../core';
import { detectLogin, detectRisk, stableId, tidyText } from '../extract';
import { ScreenDelta, chunkText, mergePages } from './delta';
import { BATCH_TEXT_LIMIT, feedPrompt, verifyFeedItems, type VerifiedItem } from './extractItems';
import { collectPasses } from './filters';
import { buildSearchUrl, filterCaps, kindSupported } from './searchUrls';
import type {
  CollectIngestResult, CollectItem, CollectJob, CollectKind, CollectPeriod, CollectSort, CollectStep, CollectStopReason, CollectUnit, YtDuration,
} from './types';

export const F_JOBS = `${DATA_DIR}/collect.json`;
export const itemsFile = (id: string) => `${DATA_DIR}/collect/${id.replace(/[^a-z0-9_-]/gi, '')}.json`;

export const MAX_JOBS = 50;
export const MAX_KEYWORDS = 20;
export const MAX_KEYWORD_LEN = 80;
export const MAX_PER_KEYWORD = 100;
export const MAX_SCREENS = 10;
export const MAX_ITEMS_PER_JOB = 5000;
/** 攒够这么多新文字就交一次模型 */
export const FLUSH_AT = 8000;
/** 渲染层用的标签（别人的公开内容只在这个标签里打开，不进你本人的读作品标签） */
export const COLLECT_CONTEXT = 'creator-hub-collect';
const HOUR = 3_600_000;
/** 停太久（超过这个就先停下，交给后台计划到点自动接着采） */
const MAX_INLINE_WAIT = 10 * 60_000;
/** 没有心跳这么久就认为那个运行已经没了（渲染层崩了 / 窗口关了） */
const STALE_MS = 5 * 60_000;

/** 采集节奏（按风控方案，固定间隔；不做随机错峰伪装） */
export const PACE: Record<RiskScenario, { openGapSec: number; screenGapSec: number; opensPerHour: number }> = {
  manual: { openGapSec: 30, screenGapSec: 4, opensPerHour: 30 },
  light: { openGapSec: 20, screenGapSec: 3, opensPerHour: 40 },
  steady: { openGapSec: 30, screenGapSec: 4, opensPerHour: 30 },
  strict: { openGapSec: 90, screenGapSec: 8, opensPerHour: 12 },
};

const SORTS: readonly CollectSort[] = ['default', 'latest', 'likes'];
const PERIODS: readonly CollectPeriod[] = ['any', 'day', 'week', 'halfyear'];
const KINDS: readonly CollectKind[] = ['any', 'video', 'images'];
const DURATIONS: readonly YtDuration[] = ['any', 'short', 'medium', 'long'];

interface JobsFile { jobs: CollectJob[] }
interface ItemsFile { items: CollectItem[] }

interface UnitMem {
  delta: ScreenDelta;
  pending: PageCapture[];
  links: Map<string, string>;
  stagnant: number;
}

const pick = <T extends string>(v: unknown, list: readonly T[], dflt: T): T => (list.includes(v as T) ? (v as T) : dflt);
const clampInt = (v: unknown, lo: number, hi: number, dflt: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};

/** 关键词：数组，或一段文字（换行 / 逗号 / 分号分隔；X 的算子里有空格，所以空格不当分隔符） */
export function parseKeywords(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw.map((x) => String(x ?? '')) : String(raw ?? '').split(/[\n,，;；]+/);
  const out: string[] = [];
  for (const k of list) {
    const t = tidyText(k);
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

export class CollectService {
  private readonly mem = new Map<string, UnitMem>();
  /** 采集标签当前停在哪个「任务:词」上（同一个才能接着往下读） */
  private tabUnit = '';
  private active: { id: string; beat: number } | null = null;
  private readonly opens = new Map<string, number[]>();
  private readonly lastScreen = new Map<string, number>();
  private sortCache: { v: number; items: CollectItem[] } | null = null;
  private version = 0;

  constructor(private readonly core: HubCore) {
    this.recoverInterrupted();
  }

  // ── 存储 ──

  private load(): JobsFile {
    const f = this.core.io.read<Partial<JobsFile>>(F_JOBS, {});
    return { jobs: Array.isArray(f.jobs) ? f.jobs : [] };
  }
  private save(f: JobsFile): void {
    this.core.io.write(F_JOBS, f);
    this.version += 1;
  }
  private patch(id: string, fn: (j: CollectJob) => void): CollectJob {
    const f = this.load();
    const j = f.jobs.find((x) => x.id === id);
    if (!j) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个采集任务'));
    fn(j);
    j.updatedAt = this.core.now();
    this.save(f);
    return j;
  }
  job(id: unknown): CollectJob {
    const j = this.load().jobs.find((x) => x.id === String(id));
    if (!j) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个采集任务'));
    return j;
  }
  list(): CollectJob[] {
    return this.load().jobs;
  }
  items(id: unknown): CollectItem[] {
    const f = this.core.io.read<Partial<ItemsFile>>(itemsFile(String(id)), {});
    return Array.isArray(f.items) ? f.items : [];
  }
  private writeItems(id: string, items: CollectItem[]): void {
    this.core.io.write(itemsFile(id), { items });
    this.version += 1;
  }

  private pace() {
    return PACE[scenarioOf(this.core.settings().scenario)];
  }

  /** 应用重启时还在「运行中」的任务：标成中断，保留进度 */
  private recoverInterrupted(): void {
    const f = this.load();
    let changed = false;
    for (const j of f.jobs) {
      if (j.state !== 'running') continue;
      j.state = 'stopped';
      j.stopReason = 'interrupted';
      j.message = i18nT('应用上次退出时任务还没跑完，进度已保存，可以接着采');
      for (const u of j.units) if (u.state === 'running') u.state = 'todo';
      changed = true;
    }
    if (changed) this.save(f);
  }

  // ── 配置 ──

  /** 新建 / 编辑任务（编辑时保留已有结果；筛选变了的词重新采、结果去重） */
  saveJob(input: Record<string, unknown>): CollectJob {
    const raw = Array.isArray(input.platforms) ? input.platforms : [];
    const platforms: CreatorPlatformId[] = [];
    const unsupported: string[] = [];
    for (const p of raw) {
      if (!isCreatorPlatformId(p) || platforms.includes(p)) continue;
      const d = this.core.def(p);
      if (d.urls.search && d.monitor.keyword && filterCaps(p)) platforms.push(p);
      else unsupported.push(platformLabel(p));
    }
    if (!platforms.length) {
      throw new CreatorHubError('EMPTY', unsupported.length
        ? i18nT('{p0} 没有网页版公开搜索，不能采集；请选别的平台', { p0: unsupported.join('、') })
        : i18nT('请至少选一个平台'));
    }
    const keywords = parseKeywords(input.keywords);
    if (!keywords.length) throw new CreatorHubError('EMPTY', i18nT('请至少填写一个关键词'));
    if (keywords.length > MAX_KEYWORDS) throw new CreatorHubError('TOO_MANY', i18nT('一个任务最多 {n} 个关键词', { n: MAX_KEYWORDS }));
    const long = keywords.find((k) => [...k].length > MAX_KEYWORD_LEN);
    if (long) throw new CreatorHubError('TOO_LONG', i18nT('关键词不能超过 {n} 个字：{p0}', { n: MAX_KEYWORD_LEN, p0: long.slice(0, 20) }));
    const sort = pick(input.sort, SORTS, 'default');
    const period = pick(input.period, PERIODS, 'any');
    const kind = pick(input.kind, KINDS, 'any');
    const ytDuration = pick(input.ytDuration, DURATIONS, 'any');
    const minLikes = clampInt(input.minLikes, 0, 1_000_000_000, 0);
    const screens = clampInt(input.screens, 1, MAX_SCREENS, 3);
    const perKeyword = clampInt(input.perKeyword, 1, MAX_PER_KEYWORD, 30);
    const now = this.core.now();
    const f = this.load();
    const id = input.id ? String(input.id) : '';
    const existing = id ? f.jobs.find((x) => x.id === id) : undefined;
    if (id && !existing) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个采集任务'));
    if (existing?.state === 'running') throw new CreatorHubError('BUSY', i18nT('任务正在采集，先停止再修改'));
    if (!existing && f.jobs.length >= MAX_JOBS) throw new CreatorHubError('TOO_MANY', i18nT('最多保留 {n} 个采集任务，先删掉不用的', { n: MAX_JOBS }));
    const filtersChanged = !!existing && (existing.sort !== sort || existing.period !== period || existing.kind !== kind || existing.minLikes !== minLikes
      || existing.screens !== screens || existing.perKeyword !== perKeyword || existing.ytDuration !== ytDuration);
    const jobId = existing?.id || stableId('collect', keywords.join('|'), platforms.join('|'), String(now));
    const items = existing ? this.items(jobId) : [];
    const countOf = (p: CreatorPlatformId, k: string) => items.filter((x) => x.platform === p && x.keyword === k).length;
    const units: CollectUnit[] = [];
    for (const k of keywords) {
      for (const p of platforms) {
        const prev = existing?.units.find((u) => u.platform === p && u.keyword === k);
        if (!kindSupported(p, kind)) {
          units.push({ platform: p, keyword: k, state: 'skipped', screensDone: 0, found: countOf(p, k), note: 'kind' });
        } else if (prev && prev.state !== 'skipped' && !filtersChanged) {
          units.push({ ...prev, state: prev.state === 'running' ? 'todo' : prev.state, found: countOf(p, k) });
        } else {
          units.push({ platform: p, keyword: k, state: 'todo', screensDone: 0, found: countOf(p, k) });
        }
      }
    }
    const name = tidyText(String(input.name || '')).slice(0, 60) || keywords.slice(0, 3).join(' / ').slice(0, 60);
    const job: CollectJob = {
      id: jobId,
      name,
      platforms,
      keywords,
      sort,
      period,
      kind,
      minLikes,
      screens,
      perKeyword,
      ytDuration,
      autoResume: input.autoResume === undefined ? existing?.autoResume ?? true : !!input.autoResume,
      state: existing && units.some((u) => u.state === 'todo') ? (existing.state === 'done' ? 'idle' : existing.state) : existing?.state || 'idle',
      ...(existing?.stopReason ? { stopReason: existing.stopReason } : {}),
      ...(existing?.message ? { message: existing.message } : {}),
      units,
      items: items.length,
      skipped: filtersChanged ? {} : existing?.skipped || {},
      runs: existing?.runs || 0,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      ...(existing?.startedAt ? { startedAt: existing.startedAt } : {}),
      ...(existing?.finishedAt ? { finishedAt: existing.finishedAt } : {}),
    };
    f.jobs = existing ? f.jobs.map((x) => (x.id === jobId ? job : x)) : [job, ...f.jobs];
    this.save(f);
    this.core.audit('collect.save', `${name} · ${keywords.length} × ${platforms.length}`);
    return job;
  }

  removeJobs(ids: unknown): number {
    const want = new Set((Array.isArray(ids) ? ids : [ids]).map(String));
    const f = this.load();
    const running = f.jobs.find((j) => want.has(j.id) && j.state === 'running' && this.isActive(j.id));
    if (running) throw new CreatorHubError('BUSY', i18nT('「{p0}」正在采集，先停止再删除', { p0: running.name }));
    const keep = f.jobs.filter((j) => !want.has(j.id));
    const n = f.jobs.length - keep.length;
    for (const id of want) {
      try { unlinkSync(this.core.io.dataPath(itemsFile(id))); } catch { /* 没有结果文件 */ }
      for (const k of [...this.mem.keys()]) if (k.startsWith(`${id}:`)) this.mem.delete(k);
    }
    f.jobs = keep;
    this.save(f);
    if (n) this.core.audit('collect.remove', String(n));
    return n;
  }

  removeItems(id: unknown, ids: unknown): number {
    const job = this.job(id);
    const want = new Set((Array.isArray(ids) ? ids : []).map(String));
    const items = this.items(job.id);
    const keep = items.filter((x) => !want.has(x.id));
    this.writeItems(job.id, keep);
    this.patch(job.id, (j) => {
      j.items = keep.length;
      for (const u of j.units) u.found = keep.filter((x) => x.platform === u.platform && x.keyword === u.keyword).length;
    });
    return items.length - keep.length;
  }

  // ── 运行 ──

  private isActive(id: string): boolean {
    return !!this.active && this.active.id === id && this.core.now() - this.active.beat < STALE_MS;
  }
  private beat(id: string): void {
    this.active = { id, beat: this.core.now() };
  }

  /** 开始 / 接着采：resume = 从断点继续；retry = 失败的词重采；restart = 全部重采（保留已有结果去重） */
  start(id: unknown, mode: unknown): CollectJob {
    const job = this.job(id);
    if (this.active && this.active.id !== job.id && this.core.now() - this.active.beat < STALE_MS) {
      const other = this.load().jobs.find((j) => j.id === this.active!.id);
      throw new CreatorHubError('BUSY', i18nT('另一个采集任务正在运行（{p0}），一次只跑一个，等它结束或先停止它', { p0: other?.name || '' }));
    }
    const m = mode === 'retry' || mode === 'restart' ? mode : 'resume';
    const now = this.core.now();
    const j = this.patch(job.id, (x) => {
      for (const u of x.units) {
        if (u.state === 'running') u.state = 'todo';
        if (m === 'retry' && u.state === 'failed') Object.assign(u, { state: 'todo', screensDone: 0, error: undefined, note: undefined });
        if (m === 'restart' && u.state !== 'skipped') Object.assign(u, { state: 'todo', screensDone: 0, error: undefined, note: undefined });
      }
      if (m === 'restart') x.skipped = {};
      if (!x.units.some((u) => u.state === 'todo')) {
        x.state = 'done';
        x.message = x.units.some((u) => u.state === 'failed') ? i18nT('没有待采的词了；有失败的词可以点「重试失败的」') : i18nT('全部采完了');
        return;
      }
      x.state = 'running';
      delete x.stopReason;
      delete x.message;
      x.startedAt = now;
      x.runs += 1;
    });
    for (const k of [...this.mem.keys()]) if (k.startsWith(`${j.id}:`)) this.mem.delete(k);
    this.tabUnit = '';
    if (j.state === 'running') {
      this.beat(j.id);
      this.core.audit('collect.start', `${j.name} · ${m}`);
    }
    return j;
  }

  stop(id: unknown, reason: unknown, message?: unknown): CollectJob {
    const r: CollectStopReason = (['cancel', 'risk', 'error', 'interrupted', 'wait'] as const).includes(reason as CollectStopReason) ? (reason as CollectStopReason) : 'cancel';
    const job = this.patch(String(id), (j) => {
      if (j.state !== 'running') return;
      j.state = 'stopped';
      j.stopReason = r;
      j.message = tidyText(String(message || '')).slice(0, 300) || (r === 'cancel' ? i18nT('已取消，已采到的结果都保留着，可以接着采') : '');
      for (const u of j.units) if (u.state === 'running') u.state = 'todo';
    });
    for (const k of [...this.mem.keys()]) if (k.startsWith(`${job.id}:`)) this.mem.delete(k);
    this.tabUnit = '';
    if (this.active?.id === job.id) this.active = null;
    this.core.audit('collect.stop', `${job.name} · ${r}`);
    return job;
  }

  private openWait(p: string, now: number): number {
    const pace = this.pace();
    const log = (this.opens.get(p) || []).filter((t) => now - t < HOUR);
    this.opens.set(p, log);
    let w = log.length ? Math.max(0, log[log.length - 1] + pace.openGapSec * 1000 - now) : 0;
    if (log.length >= pace.opensPerHour) w = Math.max(w, log[0] + HOUR - now);
    return w;
  }
  private screenWait(p: string, now: number): number {
    const last = this.lastScreen.get(p) || 0;
    return Math.max(0, last + this.pace().screenGapSec * 1000 - now);
  }

  private waitOrStop(id: string, ms: number, platform: string): CollectStep {
    if (ms <= MAX_INLINE_WAIT) return { kind: 'wait', ms, reason: i18nT('{p0} 限速：{n} 秒后读下一页', { p0: platformLabel(platform), n: Math.ceil(ms / 1000) }) };
    const msg = i18nT('{p0} 这个小时的搜索页次数用完了，约 {n} 分钟后接着采（开着应用会自动继续）', { p0: platformLabel(platform), n: Math.ceil(ms / 60_000) });
    this.stop(id, 'wait', msg);
    return { kind: 'stop', reason: 'wait', message: msg };
  }

  /** 下一步读什么（先过风控闸门，再按限速；不放行就告诉渲染层等多久或停下） */
  next(id: unknown, trigger: unknown): CollectStep {
    const job = this.job(id);
    if (job.state !== 'running') return { kind: 'stop', reason: job.stopReason || 'cancel', message: job.message || i18nT('任务没有在运行') };
    this.beat(job.id);
    const now = this.core.now();
    let idx = job.units.findIndex((u) => u.state === 'running');
    if (idx < 0) {
      const todo = job.units.map((u, i) => (u.state === 'todo' ? i : -1)).filter((i) => i >= 0);
      if (!todo.length) {
        const j = this.patch(job.id, (x) => {
          x.state = 'done';
          x.finishedAt = now;
          const failed = x.units.filter((u) => u.state === 'failed').length;
          x.message = failed ? i18nT('采完了：收下 {n} 条，{k} 个词失败（可以重试）', { n: x.items, k: failed }) : i18nT('采完了：收下 {n} 条', { n: x.items });
        });
        if (this.active?.id === j.id) this.active = null;
        this.core.audit('collect.done', `${j.name} · ${j.items}`);
        return { kind: 'done' };
      }
      let best = -1;
      let bestWait = Infinity;
      let bestPlatform = '';
      for (const i of todo) {
        const w = this.openWait(job.units[i].platform, now);
        if (w === 0) { best = i; break; }
        if (w < bestWait) { bestWait = w; bestPlatform = job.units[i].platform; }
      }
      if (best < 0) return this.waitOrStop(job.id, bestWait, bestPlatform);
      idx = best;
    }
    const unit = job.units[idx];
    const def = this.core.def(unit.platform);
    try {
      this.core.gate(def.id, trigger === 'auto' ? 'auto' : 'manual');
    } catch (e) {
      const msg = (e as Error)?.message || String(e);
      this.stop(job.id, (e as CreatorHubError)?.code === 'RISK_MANUAL' ? 'risk' : 'wait', msg);
      return { kind: 'stop', reason: (e as CreatorHubError)?.code === 'RISK_MANUAL' ? 'risk' : 'wait', message: msg };
    }
    const key = `${job.id}:${idx}`;
    const opening = this.tabUnit !== key || !this.mem.has(key);
    const screen = unit.screensDone + 1;
    const w = opening ? this.openWait(def.id, now) : this.screenWait(def.id, now);
    if (w > 0) return opening ? this.waitOrStop(job.id, w, def.id) : { kind: 'wait', ms: w, reason: i18nT('读下一屏前稍等 {n} 秒', { n: Math.ceil(w / 1000) }) };
    let url: string | undefined;
    if (opening) {
      url = buildSearchUrl(def, unit.keyword, job, now);
      if (!url) {
        this.patch(job.id, (x) => { Object.assign(x.units[idx], { state: 'skipped', note: 'kind', at: now }); });
        return this.next(job.id, trigger);
      }
      this.opens.set(def.id, [...(this.opens.get(def.id) || []), now]);
      this.mem.set(key, { delta: new ScreenDelta(), pending: [], links: new Map(), stagnant: 0 });
      this.tabUnit = key;
    }
    this.lastScreen.set(def.id, now);
    if (unit.state !== 'running') this.patch(job.id, (x) => { Object.assign(x.units[idx], { state: 'running', at: now }); });
    const done = job.units.filter((u) => u.state === 'done' || u.state === 'failed' || u.state === 'skipped').length;
    return {
      kind: 'read',
      unit: idx,
      platform: def.id,
      keyword: unit.keyword,
      screen,
      ...(url ? { url } : {}),
      scrolls: opening ? Math.min(MAX_SCREENS, screen) : 1,
      browser: def.monitorBrowser,
      contextId: COLLECT_CONTEXT,
      done,
      total: job.units.length,
    };
  }

  /** 读页面失败（浏览器打不开、超时）：这个词标失败，任务接着跑别的词 */
  fail(id: unknown, unit: unknown, error: unknown): CollectJob {
    const idx = Math.floor(Number(unit));
    const msg = tidyText(String(error || '')).slice(0, 200) || i18nT('未知错误');
    const job = this.patch(String(id), (j) => {
      const u = j.units[idx];
      if (!u || u.state !== 'running') return;
      Object.assign(u, { state: 'failed', error: msg, at: this.core.now() });
    });
    this.mem.delete(`${job.id}:${idx}`);
    this.tabUnit = '';
    this.core.audit('collect.fail', `${job.units[idx]?.keyword || ''} · ${msg}`, job.units[idx]?.platform);
    return job;
  }

  private async extract(def: CreatorPlatformDef, keyword: string, delta: PageCapture, full: PageCapture): Promise<{ items: VerifiedItem[]; dropped: number }> {
    const out: VerifiedItem[] = [];
    let dropped = 0;
    for (const text of chunkText(delta.text, BATCH_TEXT_LIMIT)) {
      const part = { ...delta, text };
      const json = await this.core.llmJson('collect', feedPrompt(platformLabel(def.id), searchWhat(keyword), part));
      const r = verifyFeedItems(def.id, json?.items, part, full);
      out.push(...r.items);
      dropped += r.dropped;
    }
    return { items: out, dropped };
  }

  /** 交回一屏页面：核对、筛选、去重、记进度；返回这一词是否结束 */
  async ingest(id: unknown, unit: unknown, screen: unknown, page: PageCapture): Promise<CollectIngestResult> {
    const job = this.job(id);
    const idx = Math.floor(Number(unit));
    const u = job.units[idx];
    const s = Math.floor(Number(screen));
    if (!u || job.state !== 'running' || u.state !== 'running' || s !== u.screensDone + 1) {
      throw new CreatorHubError('BAD_STATE', i18nT('这一步已经结束或任务已停止'));
    }
    this.beat(job.id);
    const def = this.core.def(u.platform);
    const key = `${job.id}:${idx}`;
    const risk = detectRisk(page);
    if (risk) {
      const why = this.core.trip(def.id, risk);
      this.stop(job.id, 'risk', why);
      return { added: 0, found: u.found, unitDone: false, stop: 'risk', message: why };
    }
    if (!urlBelongsToPlatform(def, page.url)) {
      const msg = detectLogin(page).status === 'logged_out'
        ? i18nT('{p0} 的搜索页要求登录：请先在「平台账号」里登录你本人的账号', { p0: platformLabel(def.id) })
        : i18nT('浏览器当前页面不是 {p0} 的页面（{p1}），没有读取', { p0: platformLabel(def.id), p1: String(page.url || '').slice(0, 80) });
      this.fail(job.id, idx, msg);
      return { added: 0, found: u.found, unitDone: true, why: 'failed', message: msg };
    }
    let m = this.mem.get(key);
    if (!m) {
      m = { delta: new ScreenDelta(), pending: [], links: new Map(), stagnant: 0 };
      this.mem.set(key, m);
    }
    const d = m.delta.feed(page);
    for (const [t, h] of page.links || []) if (h && !m.links.has(h)) m.links.set(h, t);
    if (d.blocks === 0) m.stagnant += 1;
    else {
      m.stagnant = 0;
      m.pending.push(d.page);
    }
    const endScreens = s >= job.screens;
    const endStagnant = m.stagnant >= 2;
    const pendingLen = m.pending.reduce((n, p) => n + p.text.length, 0);
    let added = 0;
    const skipped: Record<string, number> = {};
    let failedMsg = '';
    if ((endScreens || endStagnant || pendingLen >= FLUSH_AT) && m.pending.length) {
      const merged = mergePages(m.pending);
      m.pending = [];
      const full: PageCapture = { url: page.url, title: page.title, text: '', links: [...m.links].map(([h, t]) => [t, h] as [string, string]) };
      try {
        const r = await this.extract(def, u.keyword, merged, full);
        const res = this.addItems(job.id, idx, s, r.items);
        added = res.added;
        Object.assign(skipped, res.skipped);
      } catch (e) {
        const code = (e as CreatorHubError)?.code;
        const msg = (e as Error)?.message || String(e);
        if (code === 'LLM_ERROR') {
          // 模型通道挂了：停下整个任务（这一词回到待采，接着采时从头读这个词，结果去重）
          this.patch(job.id, (j) => { Object.assign(j.units[idx], { state: 'todo', screensDone: 0 }); });
          this.stop(job.id, 'error', i18nT('模型调用失败，已停下：{p0}', { p0: msg.slice(0, 160) }));
          return { added: 0, found: u.found, unitDone: false, stop: 'error', message: msg };
        }
        failedMsg = msg;
      }
    }
    this.core.readOk(def.id);
    let result: CollectIngestResult = { added, found: 0, unitDone: false };
    const after = this.patch(job.id, (j) => {
      const x = j.units[idx];
      const items = this.items(j.id);
      x.screensDone = s;
      x.found = items.filter((it) => it.platform === x.platform && it.keyword === x.keyword).length;
      j.items = items.length;
      for (const [k, n] of Object.entries(skipped)) j.skipped[k] = (j.skipped[k] || 0) + n;
      const capped = x.found >= j.perKeyword || items.length >= MAX_ITEMS_PER_JOB;
      const done = endScreens || endStagnant || capped;
      if (done && failedMsg && x.found === 0) {
        // 模型没按格式返回、这个词一条也没收到：标失败（可以「重试失败的」）
        Object.assign(x, { state: 'failed', error: failedMsg.slice(0, 200), note: 'format', at: this.core.now() });
      } else if (done) {
        x.state = 'done';
        x.note = capped ? 'cap' : endStagnant ? 'stagnant' : failedMsg ? 'format' : 'screens';
        x.at = this.core.now();
      } else if (j.state !== 'running') {
        x.state = 'todo';
      }
      result = { added, found: x.found, unitDone: done, ...(done ? { why: x.note } : {}) };
    });
    if (result.unitDone || after.state !== 'running') this.mem.delete(key);
    return result;
  }

  private addItems(id: string, idx: number, screen: number, list: VerifiedItem[]): { added: number; skipped: Record<string, number> } {
    const job = this.job(id);
    const u = job.units[idx];
    const caps = filterCaps(u.platform);
    const items = this.items(id);
    const ids = new Set(items.map((x) => x.id));
    let count = items.filter((x) => x.platform === u.platform && x.keyword === u.keyword).length;
    const skipped: Record<string, number> = {};
    const now = this.core.now();
    let added = 0;
    for (const v of list) {
      if (ids.has(v.id)) continue;
      if (caps) {
        const why = collectPasses(v, job, caps, now);
        if (why) { skipped[why] = (skipped[why] || 0) + 1; continue; }
      }
      if (count >= job.perKeyword || items.length >= MAX_ITEMS_PER_JOB) break;
      const { key: _key, ...rest } = v;
      items.push({ ...rest, keyword: u.keyword, screen, at: now });
      ids.add(v.id);
      count += 1;
      added += 1;
    }
    if (added) this.writeItems(id, items);
    return { added, skipped };
  }

  /** 后台计划：因限速 / 夜间 / 冷却 / 重启停下、且允许自动继续、现在又放行了的任务 */
  autoDue(): string {
    for (const j of this.load().jobs) {
      if (j.state !== 'stopped' || !j.autoResume || (j.stopReason !== 'wait' && j.stopReason !== 'interrupted')) continue;
      const plats = [...new Set(j.units.filter((u) => u.state === 'todo').map((u) => u.platform))];
      const now = this.core.now();
      const ok = plats.some((p) => {
        try { this.core.gate(p, 'auto'); } catch { return false; }
        return this.openWait(p, now) <= MAX_INLINE_WAIT;
      });
      if (ok) return j.id;
    }
    return '';
  }

  // ── 给别的功能区 / 概览的摘要 ──

  /** 全部任务的结果按时间倒序（按写入版本缓存，概览 / 汇总库反复取不重读文件） */
  private sorted(): CollectItem[] {
    if (this.sortCache && this.sortCache.v === this.version) return this.sortCache.items;
    const out: CollectItem[] = [];
    for (const j of this.load().jobs) out.push(...this.items(j.id));
    out.sort((a, b) => b.at - a.at);
    this.sortCache = { v: this.version, items: out };
    return out;
  }

  libraryItems(): LibraryItem[] {
    return this.sorted().slice(0, 3000).map((it) => toLibrary(it));
  }

  recent(n: number): CollectItem[] {
    return this.sorted().slice(0, n);
  }
}

// i18n-ignore：拼进提示词的说明（模型可见）
export function searchWhat(keyword: string): string {
  return `关键词「${keyword}」的公开搜索结果页`;
}

export function libraryKind(it: { platform: CreatorPlatformId; kind: 'video' | 'images' | 'unknown' }): LibraryItem['kind'] {
  if (it.kind === 'video' || it.kind === 'images') return it.kind;
  if (it.platform === 'twitter' || it.platform === 'facebook') return 'text';
  if (it.platform === 'xiaohongshu' || it.platform === 'rednote' || it.platform === 'instagram') return 'images';
  return 'video';
}

export function toLibrary(it: CollectItem): LibraryItem {
  return {
    id: `collect:${it.id}`,
    source: 'collect',
    platform: it.platform,
    title: it.title,
    ...(it.author ? { author: it.author } : {}),
    ...(it.url ? { url: it.url } : {}),
    kind: libraryKind(it),
    ...(it.raw.likes ? { metric: it.raw.likes } : {}),
    likes: typeof it.likes === 'number' ? it.likes : null,
    ...(it.publishedAt ? { publishedAt: it.publishedAt } : {}),
    at: it.at,
  };
}

