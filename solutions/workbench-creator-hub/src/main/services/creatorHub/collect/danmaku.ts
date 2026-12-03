/**
 * 本账号作品弹幕（G02–G06）· 主进程。
 *
 * 只做你本人作品的弹幕：读抖音 / B 站创作中心「弹幕管理」页面上可见的内容（你本人登录的后台，地址必须在后台区域内），
 * 不调弹幕 XML 接口、不读公开视频的播放器弹幕。模型整理后逐条回原文核对；不收发送者昵称 / ID。
 * 筛选（视频内时间段、包含 / 排除词、长度、点赞、每轮 / 总量上限）只按核实过的内容判断；记录按视频时间点排列。
 * 第一次读到的记为已有（不提醒），之后新出现的才算新弹幕，按开关发提醒。
 */
import { unlinkSync } from 'node:fs';
import { t as i18nT } from '@totalclaw/i18n';
import { urlHasPrefix, type CreatorPlatformDef } from '../../../../shared/creatorHub/platforms';
import type { MonitorInterval, PageCapture } from '../../../../shared/creatorHub/types';
import { SCENARIOS, scenarioOf } from '../../../../shared/creatorHub/risk';
import { CreatorHubError, DATA_DIR, platformLabel, type HubCore } from '../core';
import { compactText, detectRisk, normalizeText, stableId, tidyText } from '../extract';
import { ScreenDelta, chunkText, mergePages } from './delta';
import { BATCH_TEXT_LIMIT, danmakuPrompt, verifyDanmaku, type VerifiedDanmaku } from './extractItems';
import { DANMAKU_DEFAULTS, danmakuPasses, normalizeDanmakuFilters, sortDanmaku } from './filters';
import type { DanmakuPlatform, DanmakuRecord, DanmakuTarget } from './types';

export const F_DANMAKU = `${DATA_DIR}/danmaku.json`;
export const danmakuFile = (id: string) => `${DATA_DIR}/danmaku/${id.replace(/[^a-z0-9_-]/gi, '')}.json`;
export const DANMAKU_PLATFORMS: readonly DanmakuPlatform[] = ['douyin', 'bilibili'];
export const MAX_TARGETS = 30;
export const MAX_DANMAKU_SCREENS = 5;
/** 同一个目标两次手动读取的最小间隔（分钟） */
export const DANMAKU_MANUAL_GAP_MIN = 10;
const FLUSH_AT = 8000;
const INTERVALS: readonly MonitorInterval[] = [0, 1, 3, 6, 12, 24];

// i18n-ignore：弹幕管理页上的原文字样，按原样匹配
const DANMAKU_PAGE = /弹幕|danmaku|danmu|bullet comment/i;

interface TargetsFile { targets: DanmakuTarget[] }
interface RecordsFile { items: DanmakuRecord[] }

interface RunState {
  delta: ScreenDelta;
  pending: PageCapture[];
  stagnant: number;
  screens: number;
  plan: number;
  read: number;
  recorded: number;
  fresh: number;
  filtered: number;
  first: boolean;
  stop?: string;
  message?: string;
}

export function isDanmakuPlatform(v: unknown): v is DanmakuPlatform {
  return (DANMAKU_PLATFORMS as readonly unknown[]).includes(v);
}

/** 这个地址在不在你本人的创作中心里 */
export function inCreatorConsole(def: Pick<CreatorPlatformDef, 'consolePrefix'>, url: string): boolean {
  return !!def.consolePrefix && urlHasPrefix(url, def.consolePrefix);
}

export class DanmakuService {
  private readonly runs = new Map<string, RunState>();

  constructor(private readonly core: HubCore) {}

  private load(): TargetsFile {
    const f = this.core.io.read<Partial<TargetsFile>>(F_DANMAKU, {});
    return { targets: Array.isArray(f.targets) ? f.targets : [] };
  }
  private store(f: TargetsFile): void {
    this.core.io.write(F_DANMAKU, f);
  }
  list(): DanmakuTarget[] {
    return this.load().targets;
  }
  target(id: unknown): DanmakuTarget {
    const t = this.load().targets.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个弹幕监控'));
    return t;
  }
  private patch(id: string, fn: (t: DanmakuTarget) => void): DanmakuTarget {
    const f = this.load();
    const t = f.targets.find((x) => x.id === id);
    if (!t) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个弹幕监控'));
    fn(t);
    this.store(f);
    return t;
  }
  records(targetId?: unknown): DanmakuRecord[] {
    const ids = targetId ? [String(targetId)] : this.load().targets.map((t) => t.id);
    const out: DanmakuRecord[] = [];
    for (const id of ids) {
      const f = this.core.io.read<Partial<RecordsFile>>(danmakuFile(id), {});
      if (Array.isArray(f.items)) out.push(...f.items);
    }
    return sortDanmaku(out);
  }
  private writeRecords(id: string, items: DanmakuRecord[]): void {
    this.core.io.write(danmakuFile(id), { items });
  }

  /** 新弹幕（还没看过的）条数：菜单角标 */
  fresh(): number {
    return this.records().filter((r) => r.isNew && !r.acked).length;
  }

  ack(): number {
    let n = 0;
    for (const t of this.load().targets) {
      const f = this.core.io.read<Partial<RecordsFile>>(danmakuFile(t.id), {});
      const items = Array.isArray(f.items) ? f.items : [];
      let changed = false;
      for (const r of items) if (r.isNew && !r.acked) { r.acked = true; changed = true; n += 1; }
      if (changed) this.writeRecords(t.id, items);
    }
    return n;
  }

  /** 打开哪一页让你自己点进「弹幕管理」：创作中心的互动 / 评论管理（弹幕管理就在旁边的菜单里） */
  entry(platform: unknown): { url: string; browser: CreatorPlatformDef['browser']; contextId: string } {
    if (!isDanmakuPlatform(platform)) throw new CreatorHubError('UNSUPPORTED', i18nT('弹幕只支持抖音、B 站'));
    const def = this.core.def(platform);
    return { url: def.urls.comments, browser: def.browser, contextId: danmakuContext(def.id) };
  }

  /** 读「当前停着的页面」之前领许可（风控闸门）；返回要读的标签 */
  peek(platform: unknown): { browser: CreatorPlatformDef['browser']; contextId: string } {
    if (!isDanmakuPlatform(platform)) throw new CreatorHubError('UNSUPPORTED', i18nT('弹幕只支持抖音、B 站'));
    const def = this.core.def(platform);
    this.core.gate(def.id, 'manual');
    return { browser: def.browser, contextId: danmakuContext(def.id) };
  }

  /** 「用当前页」：页面要在你本人的创作中心里、看起来是弹幕管理页 */
  checkPage(platform: unknown, page: PageCapture): { ok: boolean; url: string; reason?: string } {
    if (!isDanmakuPlatform(platform)) throw new CreatorHubError('UNSUPPORTED', i18nT('弹幕只支持抖音、B 站'));
    const def = this.core.def(platform);
    const risk = detectRisk(page);
    if (risk) return { ok: false, url: page.url, reason: this.core.trip(def.id, risk) };
    if (!inCreatorConsole(def, page.url)) return { ok: false, url: page.url, reason: i18nT('这不是你本人 {p0} 创作中心里的页面', { p0: platformLabel(def.id) }) };
    if (!DANMAKU_PAGE.test(normalizeText(page.text))) return { ok: false, url: page.url, reason: i18nT('当前页面不像弹幕管理页：请在创作中心左侧菜单点进「弹幕管理」，选到你的视频后再试') };
    this.core.readOk(def.id);
    return { ok: true, url: page.url };
  }

  save(input: Record<string, unknown>): DanmakuTarget {
    if (!isDanmakuPlatform(input.platform)) throw new CreatorHubError('UNSUPPORTED', i18nT('弹幕只支持抖音、B 站'));
    const def = this.core.def(input.platform);
    const pageUrl = tidyText(String(input.pageUrl || '')).slice(0, 1000);
    if (!inCreatorConsole(def, pageUrl)) {
      throw new CreatorHubError('BAD_URL', i18nT('弹幕页地址要是你本人 {p0} 创作中心里的页面（不读公开视频的弹幕）', { p0: platformLabel(def.id) }));
    }
    let intervalHours = (INTERVALS as readonly number[]).includes(Number(input.intervalHours)) ? (Number(input.intervalHours) as MonitorInterval) : 0;
    const min = SCENARIOS[scenarioOf(this.core.settings().scenario)].minIntervalHours;
    if (intervalHours > 0 && intervalHours < min) intervalHours = (INTERVALS.find((x) => x >= min) ?? 24) as MonitorInterval;
    const f = this.load();
    const id = input.id ? String(input.id) : '';
    const existing = id ? f.targets.find((x) => x.id === id) : undefined;
    if (id && !existing) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个弹幕监控'));
    if (!existing && f.targets.length >= MAX_TARGETS) throw new CreatorHubError('TOO_MANY', i18nT('最多 {n} 个弹幕监控，先删掉不用的', { n: MAX_TARGETS }));
    const now = this.core.now();
    const videoTitle = tidyText(String(input.videoTitle || '')).slice(0, 200);
    const note = tidyText(String(input.note || '')).slice(0, 60);
    const t: DanmakuTarget = {
      ...(existing || { id: stableId('danmaku', def.id, pageUrl, String(now)), createdAt: now, runs: 0, total: 0 }),
      platform: def.id as DanmakuPlatform,
      pageUrl,
      filters: normalizeDanmakuFilters(input.filters),
      intervalHours,
      screens: Math.min(MAX_DANMAKU_SCREENS, Math.max(1, Math.floor(Number(input.screens)) || 2)),
      enabled: input.enabled === undefined ? existing?.enabled ?? true : !!input.enabled,
      muted: input.muted === undefined ? existing?.muted ?? false : !!input.muted,
    } as DanmakuTarget;
    if (videoTitle) t.videoTitle = videoTitle; else delete t.videoTitle;
    if (note) t.note = note; else delete t.note;
    f.targets = existing ? f.targets.map((x) => (x.id === t.id ? t : x)) : [t, ...f.targets];
    this.store(f);
    this.core.audit('danmaku.save', `${videoTitle || pageUrl.slice(0, 60)}`, def.id);
    return t;
  }

  remove(ids: unknown, withRecords: boolean): number {
    const want = new Set((Array.isArray(ids) ? ids : [ids]).map(String));
    for (const id of want) if (this.runs.has(id)) throw new CreatorHubError('BUSY', i18nT('这个弹幕监控正在读取，等它结束再删'));
    const f = this.load();
    const before = f.targets.length;
    f.targets = f.targets.filter((t) => !want.has(t.id));
    this.store(f);
    if (withRecords) for (const id of want) { try { unlinkSync(this.core.io.dataPath(danmakuFile(id))); } catch { /* 没有记录 */ } }
    const n = before - f.targets.length;
    if (n) this.core.audit('danmaku.remove', `${n}${withRecords ? ' +records' : ''}`);
    return n;
  }

  setEnabled(ids: unknown, enabled: boolean): number {
    const want = new Set((Array.isArray(ids) ? ids : [ids]).map(String));
    const f = this.load();
    let n = 0;
    for (const t of f.targets) if (want.has(t.id) && t.enabled !== enabled) { t.enabled = enabled; n += 1; }
    this.store(f);
    return n;
  }

  removeRecords(ids: unknown): number {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String));
    let n = 0;
    for (const t of this.load().targets) {
      const f = this.core.io.read<Partial<RecordsFile>>(danmakuFile(t.id), {});
      const items = Array.isArray(f.items) ? f.items : [];
      const keep = items.filter((r) => !want.has(`${t.id}:${r.id}`) && !want.has(r.id));
      if (keep.length !== items.length) {
        n += items.length - keep.length;
        this.writeRecords(t.id, keep);
        this.patch(t.id, (x) => { x.total = keep.length; });
      }
    }
    if (n) this.core.audit('danmaku.records.remove', String(n));
    return n;
  }

  due(): string[] {
    const now = this.core.now();
    return this.load().targets
      .filter((t) => t.enabled && !t.pausedReason && t.intervalHours > 0 && (!t.lastRunAt || now - t.lastRunAt >= t.intervalHours * 3_600_000))
      .sort((a, b) => (a.lastRunAt || 0) - (b.lastRunAt || 0))
      .map((t) => t.id);
  }

  /** 读之前领许可：风控闸门 + 频率；返回要打开的页面 */
  begin(id: unknown, trigger: unknown): { url: string; browser: CreatorPlatformDef['browser']; contextId: string; screens: number; gapMs: number } {
    const t = this.target(id);
    if (this.runs.has(t.id)) throw new CreatorHubError('BUSY', i18nT('这个弹幕监控正在读取'));
    if (t.pausedReason) throw new CreatorHubError('PAUSED', i18nT('这个弹幕监控已暂停：{p0}。处理好后点「恢复」', { p0: t.pausedReason }));
    const def = this.core.def(t.platform);
    const now = this.core.now();
    const auto = trigger === 'schedule';
    this.core.gate(def.id, auto ? 'auto' : 'manual');
    if (auto) {
      if (!t.enabled || !(t.intervalHours > 0) || (t.lastRunAt && now - t.lastRunAt < t.intervalHours * 3_600_000)) {
        throw new CreatorHubError('NOT_DUE', i18nT('还没到这个弹幕监控的检查时间'));
      }
    } else if (t.lastRunAt && now - t.lastRunAt < DANMAKU_MANUAL_GAP_MIN * 60_000) {
      const wait = Math.ceil((t.lastRunAt + DANMAKU_MANUAL_GAP_MIN * 60_000 - now) / 60_000);
      throw new CreatorHubError('TOO_SOON', i18nT('同一个弹幕监控 {p0} 分钟内只读一次，还要等 {p1} 分钟', { p0: DANMAKU_MANUAL_GAP_MIN, p1: wait }));
    }
    const first = t.runs === 0 && !t.total;
    this.patch(t.id, (x) => { x.lastRunAt = now; });
    this.runs.set(t.id, { delta: new ScreenDelta(), pending: [], stagnant: 0, screens: 0, plan: t.screens, read: 0, recorded: 0, fresh: 0, filtered: 0, first });
    return { url: t.pageUrl, browser: def.browser, contextId: danmakuContext(def.id), screens: t.screens, gapMs: 3000 };
  }

  async ingest(id: unknown, screen: unknown, page: PageCapture): Promise<{ recorded: number; fresh: number; stop?: string; message?: string }> {
    const t = this.target(id);
    const run = this.runs.get(t.id);
    if (!run) throw new CreatorHubError('BAD_STATE', i18nT('这一轮已经结束'));
    const def = this.core.def(t.platform);
    const risk = detectRisk(page);
    if (risk) {
      run.stop = 'risk';
      run.message = this.core.trip(def.id, risk);
      return { recorded: run.recorded, fresh: run.fresh, stop: 'risk', message: run.message };
    }
    if (!inCreatorConsole(def, page.url)) {
      run.stop = 'error';
      run.message = i18nT('浏览器当前页面不在你本人的创作中心里（可能登录失效了），没有读取');
      return { recorded: run.recorded, fresh: run.fresh, stop: 'error', message: run.message };
    }
    const s = Math.max(1, Math.floor(Number(screen)) || 1);
    run.screens = Math.max(run.screens, s);
    const d = run.delta.feed(page);
    if (d.blocks === 0) run.stagnant += 1;
    else {
      run.stagnant = 0;
      run.pending.push(d.page);
    }
    const last = s >= run.plan || run.stagnant >= 2;
    if (last || run.pending.reduce((n, p) => n + p.text.length, 0) >= FLUSH_AT) {
      try {
        await this.flush(t, run, def);
      } catch (e) {
        run.stop = 'error';
        run.message = (e as Error)?.message || String(e);
        return { recorded: run.recorded, fresh: run.fresh, stop: 'error', message: run.message };
      }
    }
    this.core.readOk(def.id);
    if (run.recorded >= t.filters.perRunCap) run.stop = 'cap';
    else if (run.stagnant >= 2) run.stop = 'stagnant';
    return { recorded: run.recorded, fresh: run.fresh, ...(run.stop ? { stop: run.stop } : {}) };
  }

  private async flush(t: DanmakuTarget, run: RunState, def: CreatorPlatformDef): Promise<void> {
    if (!run.pending.length) return;
    const merged = mergePages(run.pending);
    run.pending = [];
    const found: VerifiedDanmaku[] = [];
    for (const text of chunkText(merged.text, BATCH_TEXT_LIMIT)) {
      const part = { ...merged, text };
      const json = await this.core.llmJson('danmaku', danmakuPrompt(platformLabel(def.id), part));
      found.push(...verifyDanmaku(t.platform, json?.items, part).items);
    }
    this.consider(t, run, found);
  }

  private consider(t: DanmakuTarget, run: RunState, items: VerifiedDanmaku[]): void {
    if (!items.length) return;
    const f = this.core.io.read<Partial<RecordsFile>>(danmakuFile(t.id), {});
    const all = Array.isArray(f.items) ? f.items : [];
    const ids = new Set(all.map((r) => r.id));
    const want = t.videoTitle ? compactText(t.videoTitle) : '';
    const now = this.core.now();
    const filters = { ...DANMAKU_DEFAULTS, ...t.filters };
    for (const it of items) {
      run.read += 1;
      if (ids.has(it.id)) continue;
      // 指定了视频：页面上看得到所属视频标题、又对不上的不收（看不到标题的按页面已经选到这个视频处理）
      if (want && it.videoTitle) {
        const got = compactText(it.videoTitle);
        if (!got.includes(want) && !want.includes(got)) { run.filtered += 1; continue; }
      }
      if (danmakuPasses(it, filters)) { run.filtered += 1; continue; }
      if (run.recorded >= filters.perRunCap) break;
      all.push({ ...it, targetId: t.id, isNew: !run.first, at: now });
      ids.add(it.id);
      run.recorded += 1;
      if (!run.first) run.fresh += 1;
    }
    // 总量上限：超了丢最早的
    const keep = all.length > filters.totalCap ? [...all].sort((a, b) => b.at - a.at).slice(0, filters.totalCap) : all;
    this.writeRecords(t.id, keep);
  }

  async finish(id: unknown, error?: unknown): Promise<{ read: number; recorded: number; fresh: number; filtered: number; stop?: string; message?: string } | null> {
    const tid = String(id);
    const run = this.runs.get(tid);
    if (!run) return null;
    let t: DanmakuTarget;
    try {
      t = this.target(tid);
      if (run.pending.length && run.stop !== 'risk') {
        try { await this.flush(t, run, this.core.def(t.platform)); } catch (e) { run.message = run.message || (e as Error)?.message || String(e); }
      }
    } catch {
      this.runs.delete(tid);
      return null;
    } finally {
      this.runs.delete(tid);
    }
    const err = error ? tidyText(String(error)).slice(0, 200) : '';
    const now = this.core.now();
    const total = this.records(tid).length;
    const updated = this.patch(tid, (x) => {
      x.runs += 1;
      x.total = total;
      x.lastSummary = { at: now, read: run.read, recorded: run.recorded, fresh: run.fresh, filtered: run.filtered };
      if (err && run.stop !== 'risk') x.pausedReason = i18nT('读取出错：{p0}', { p0: err });
      else if (run.stop === 'error' && run.message) x.pausedReason = i18nT('读取出错：{p0}', { p0: run.message.slice(0, 160) });
    });
    if (run.fresh > 0 && !updated.muted) {
      const latest = this.records(tid).filter((r) => r.isNew).sort((a, b) => b.at - a.at).slice(0, 3);
      this.core.notify('comment_new', i18nT('{p0} 作品「{p1}」有 {n} 条新弹幕', { p0: platformLabel(t.platform), p1: (t.videoTitle || t.note || '').slice(0, 30), n: run.fresh }),
        latest.map((x) => `· ${x.text.slice(0, 40)}`).join('\n'), `danmaku:${tid}:${now}`);
    }
    this.core.audit('danmaku.run', `${(t.videoTitle || '').slice(0, 40)} · ${run.recorded} / ${run.fresh}`, t.platform);
    return { read: run.read, recorded: run.recorded, fresh: run.fresh, filtered: run.filtered, ...(run.stop ? { stop: run.stop } : {}), ...(run.message || err ? { message: run.message || err } : {}) };
  }

  resume(id: unknown): DanmakuTarget {
    const t = this.patch(String(id), (x) => { delete x.pausedReason; });
    this.core.audit('danmaku.resume', (t.videoTitle || '').slice(0, 40), t.platform);
    return t;
  }
}

export function danmakuContext(platform: string): string {
  return `creator-hub-${platform}-danmaku`;
}
