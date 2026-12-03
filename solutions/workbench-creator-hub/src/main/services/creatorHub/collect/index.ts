/**
 * 多平台内容运营工作台 · 关键词采集、主页监控增强、弹幕（主进程功能区入口）。
 *
 * action 前缀：collect.（关键词批量采集）/ monx.（监控增强）/ danmaku.（本账号作品弹幕）。
 * 给别的功能区：collect.libraryItems（汇总库来源 collect）、monx.libraryItems（汇总库来源 monitor）。
 * 给概览：boot.ext.collect / boot.ext.danmaku。
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { CreatorHubError, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { localDate } from '../extract';
import { DanmakuService, DANMAKU_PLATFORMS } from './danmaku';
import { collectRows, danmakuRows, monitorRows, writeSheet, type Cell } from './excel';
import { matchesAllWords } from './filters';
import { CollectService, MAX_KEYWORDS, MAX_PER_KEYWORD, MAX_SCREENS as COLLECT_MAX_SCREENS } from './jobs';
import { DEEP_MIN_HOURS, DEEP_SCREENS, MAX_BACKFILL, MAX_SCREENS as MONITOR_MAX_SCREENS, MonitorPlus, type MonitorCoreApi, type SessionFetch } from './monx';
import { cleanPage } from './page';
import { FILTER_CAPS, buildSearchUrl } from './searchUrls';
import type { CollectItem, MonitorRecord, SearchOptions } from './types';

const ids = (v: unknown): string[] => (Array.isArray(v) ? v : v === undefined || v === null || v === '' ? [] : [v]).map(String).slice(0, 2000);

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const collect = new CollectService(core);
  const fetchUrl: SessionFetch | undefined = typeof env.sessionFetch === 'function'
    ? (url, init) => env.sessionFetch(url, init) as unknown as ReturnType<SessionFetch>
    : undefined;
  const monx = new MonitorPlus(core as HubCore & Partial<MonitorCoreApi>, fetchUrl);
  const danmaku = new DanmakuService(core);
  monx.installNotifyGuard();

  /** 导出：默认弹保存框；pick=false（自动化 / 测试）直接写进下载目录 */
  const exportRows = async (p: Record<string, unknown>, title: string, base: string, sheet: string, rows: Cell[][]): Promise<{ file: string; rows: number }> => {
    const name = `${base}-${localDate(core.now())}-${core.now() % 100000}.xlsx`;
    const file = p.pick === false ? join(core.downloadDir(), name) : await env.savePath(title, name, 'xlsx', 'Excel');
    if (!file) return { file: '', rows: 0 };
    mkdirSync(dirname(file), { recursive: true });
    return { file, rows: writeSheet(file, sheet, rows) };
  };

  // ── 关键词采集（D01–D05、D08、D09、D12） ──

  /** 各平台能把哪些筛选写进搜索网址（界面据此提示「读回后本地筛」/「不支持」） */
  h('collect.caps', () => ({
    caps: FILTER_CAPS,
    platforms: core.platforms().filter((d) => d.urls.search && d.monitor.keyword && FILTER_CAPS[d.id]).map((d) => d.id),
    limits: { keywords: MAX_KEYWORDS, perKeyword: MAX_PER_KEYWORD, screens: COLLECT_MAX_SCREENS },
  }));
  /** 预览某个平台最终会打开的搜索地址（X 算子 / YouTube 筛选的辅助界面用） */
  h('collect.preview', (p) => {
    const def = core.def(p.platform);
    const o = { sort: p.sort, period: p.period, kind: p.kind, minLikes: Math.max(0, Number(p.minLikes) || 0), ytDuration: p.ytDuration } as SearchOptions;
    return { url: buildSearchUrl(def, String(p.keyword || '').slice(0, 200), o, core.now()) };
  });
  h('collect.job.save', (p) => collect.saveJob(p || {}));
  h('collect.job.list', () => ({ jobs: collect.list() }));
  h('collect.job.get', (p) => ({ job: collect.job(p.id) }));
  h('collect.job.remove', (p) => ({ removed: collect.removeJobs(ids(p.ids ?? p.id)) }));
  h('collect.job.start', (p) => collect.start(p.id, p.mode));
  h('collect.job.next', (p) => collect.next(p.id, p.trigger));
  h('collect.job.ingest', (p) => collect.ingest(p.id, p.unit, p.screen, cleanPage(p.page)));
  h('collect.job.fail', (p) => collect.fail(p.id, p.unit, p.error));
  h('collect.job.stop', (p) => collect.stop(p.id, p.reason, p.message));
  h('collect.job.autoDue', () => ({ id: collect.autoDue() }));
  h('collect.items', (p) => {
    const job = collect.job(p.id);
    let items = collect.items(job.id);
    if (p.platform) items = items.filter((x) => x.platform === p.platform);
    if (p.keyword) items = items.filter((x) => x.keyword === p.keyword);
    if (p.q) items = items.filter((x) => matchesAllWords(`${x.title} ${x.author || ''} ${x.authorId || ''} ${x.keyword}`, String(p.q)));
    return { items, total: job.items };
  });
  h('collect.items.remove', (p) => ({ removed: collect.removeItems(p.id, ids(p.ids)) }));
  h('collect.export', async (p) => {
    const job = collect.job(p.id);
    const want = new Set(ids(p.ids));
    const list: CollectItem[] = collect.items(job.id).filter((x) => !want.size || want.has(x.id));
    if (!list.length) throw new CreatorHubError('EMPTY', i18nT('还没有可导出的结果'));
    const base = `${i18nT('关键词采集')}-${job.name.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 30)}`;
    const r = await exportRows(p, i18nT('导出采集结果'), base, i18nT('采集结果'), collectRows(list));
    if (r.file) core.audit('collect.export', `${job.name} · ${r.rows}`);
    return r;
  });

  // ── 监控增强（E01–E03、E05、E06、E09–E11、E13） ──

  h('monx.list', () => ({
    extras: monx.extras(),
    minIntervalHours: monx.minInterval(),
    limits: { screens: MONITOR_MAX_SCREENS, backfill: MAX_BACKFILL, deepScreens: DEEP_SCREENS, deepMinHours: DEEP_MIN_HOURS },
    counts: monx.records().reduce<Record<string, { total: number; fresh: number }>>((acc, r) => {
      const c = acc[r.monitorId] || (acc[r.monitorId] = { total: 0, fresh: 0 });
      c.total += 1;
      if (r.isNew) c.fresh += 1;
      return acc;
    }, {}),
  }));
  h('monx.save', (p) => monx.save(p || {}));
  h('monx.active', (p) => ({ changed: monx.setActive(ids(p.ids ?? p.id), !!p.active) }));
  h('monx.mute', (p) => monx.setMuted(p.id, !!p.muted));
  h('monx.remove', (p) => ({ removed: monx.remove(ids(p.ids ?? p.id), !!p.withRecords) }));
  h('monx.prepare', (p) => monx.prepare(p.id));
  h('monx.screen', (p) => monx.screen(p.id, p.trigger));
  h('monx.ingest', (p) => monx.ingest(p.id, cleanPage(p.page), p.screen));
  h('monx.finish', (p) => monx.finish(p.id, p.error));
  const filterRecords = (p: Record<string, unknown>): MonitorRecord[] => {
    let list = monx.records();
    const mids = new Set(ids(p.monitorIds ?? p.monitorId));
    if (mids.size) list = list.filter((r) => mids.has(r.monitorId));
    if (p.platform) list = list.filter((r) => r.platform === p.platform);
    if (p.onlyNew) list = list.filter((r) => r.isNew);
    if (p.q) list = list.filter((r) => matchesAllWords(`${r.title} ${r.author || ''} ${r.authorId || ''} ${r.query}`, String(p.q)));
    const want = new Set(ids(p.ids));
    if (want.size) list = list.filter((r) => want.has(r.id));
    return list;
  };
  h('monx.records', (p) => {
    const list = filterRecords(p || {});
    const limit = Math.min(2000, Math.max(1, Math.floor(Number(p?.limit)) || 500));
    const own = new Set(list.slice(0, limit).filter((r) => monx.isOwn(r)).map((r) => r.id));
    return { items: list.slice(0, limit).map((r) => ({ ...r, own: own.has(r.id) })), total: list.length };
  });
  h('monx.records.remove', (p) => ({ removed: monx.removeRecords(ids(p.ids)) }));
  h('monx.export', async (p) => {
    const list = filterRecords(p || {});
    if (!list.length) throw new CreatorHubError('EMPTY', i18nT('没有可导出的作品记录'));
    const r = await exportRows(p, i18nT('导出作品记录'), i18nT('监控作品记录'), i18nT('作品记录'), monitorRows(list));
    if (r.file) core.audit('monx.export', String(r.rows));
    return r;
  });
  h('monx.forward', (p) => monx.forward(p.id));
  h('monx.detect', (p) => monx.detect(p.text, p.platform));

  // ── 本账号作品弹幕（G02–G06） ──

  h('danmaku.list', () => ({ targets: danmaku.list(), fresh: danmaku.fresh(), platforms: DANMAKU_PLATFORMS }));
  h('danmaku.entry', (p) => danmaku.entry(p.platform));
  h('danmaku.peek', (p) => danmaku.peek(p.platform));
  h('danmaku.check', (p) => danmaku.checkPage(p.platform, cleanPage(p.page)));
  h('danmaku.target.save', (p) => danmaku.save(p || {}));
  h('danmaku.target.remove', (p) => ({ removed: danmaku.remove(ids(p.ids ?? p.id), !!p.withRecords) }));
  h('danmaku.target.enable', (p) => ({ changed: danmaku.setEnabled(ids(p.ids ?? p.id), !!p.enabled) }));
  h('danmaku.due', () => ({ ids: danmaku.due() }));
  h('danmaku.begin', (p) => danmaku.begin(p.id, p.trigger));
  h('danmaku.screen', (p) => danmaku.ingest(p.id, p.screen, cleanPage(p.page)));
  h('danmaku.finish', (p) => danmaku.finish(p.id, p.error));
  h('danmaku.resume', (p) => danmaku.resume(p.id));
  h('danmaku.records', (p) => {
    let list = danmaku.records(p?.targetId || undefined);
    if (p?.q) list = list.filter((r) => matchesAllWords(`${r.text} ${r.videoTitle || ''}`, String(p.q)));
    if (p?.onlyNew) list = list.filter((r) => r.isNew && !r.acked);
    const limit = Math.min(5000, Math.max(1, Math.floor(Number(p?.limit)) || 1000));
    return { items: list.slice(0, limit), total: list.length };
  });
  h('danmaku.records.remove', (p) => ({ removed: danmaku.removeRecords(ids(p.ids)) }));
  h('danmaku.ack', () => ({ acked: danmaku.ack() }));
  h('danmaku.export', async (p) => {
    let list = danmaku.records(p?.targetId || undefined);
    const want = new Set(ids(p?.ids));
    if (want.size) list = list.filter((r) => want.has(`${r.targetId}:${r.id}`) || want.has(r.id));
    if (!list.length) throw new CreatorHubError('EMPTY', i18nT('没有可导出的弹幕'));
    const r = await exportRows(p || {}, i18nT('导出弹幕'), i18nT('作品弹幕'), i18nT('弹幕'), danmakuRows(list));
    if (r.file) core.audit('danmaku.export', String(r.rows));
    return r;
  });

  // ── 给别的功能区 / 概览 ──

  env.provide('collect.libraryItems', () => collect.libraryItems());
  env.provide('monx.libraryItems', () => monx.libraryItems());
  env.bootPart('collect', () => {
    const fromCollect = collect.recent(12).map((it) => ({
      platform: it.platform, title: it.title, ...(it.author ? { author: it.author } : {}), ...(it.raw.likes ? { metric: it.raw.likes } : {}),
      ...(it.url ? { url: it.url } : {}), at: it.at, source: 'collect' as const,
    }));
    const fromMonitor = monx.records().filter((r) => r.isNew).slice(0, 12).map((r) => ({
      platform: r.platform, title: r.title, ...(r.author ? { author: r.author } : {}), ...(r.raw.likes ? { metric: r.raw.likes } : {}),
      ...(r.url ? { url: r.url } : {}), at: r.at, source: 'monitor' as const,
    }));
    return { jobs: collect.list().length, recent: [...fromCollect, ...fromMonitor].sort((a, b) => b.at - a.at).slice(0, 12) };
  });
  env.bootPart('danmaku', () => ({ targets: danmaku.list().length, fresh: danmaku.fresh() }));
}
