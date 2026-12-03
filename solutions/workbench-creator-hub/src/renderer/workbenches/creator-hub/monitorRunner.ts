/**
 * 监控的一次读取（手动「立即查看」与工作台打开期间的自动检查共用）。
 * 频率闸门在主进程：monitor.begin 不放行就不打开页面；读页面出错 → monitor.fail（这一条暂停，出错就停）。
 *
 * 多屏（监控增强）：第一屏照旧交底座（monitor.ingest：运行记录、风控、锁），同一屏再交 monx.ingest；
 * 之后每往下读一屏先 monx.screen（风控闸门 + 屏间隔），读完 monx.finish（按筛选记作品、发提醒）。
 * 增强功能区没就绪（monx.prepare 报错 / 没给计划）就按底座只读一屏。
 */
import { ref } from 'vue';
import { t as i18nT } from '../../i18n';
import type { CreatorHubBoot, MonitorTarget, PageCapture } from '../../../shared/creatorHub/types';
import { errorMessage, hub, type StepCtl } from './shared';
import { capturePage, contextFor } from './pageIo';
import { TaskCancelled, type TaskHandle } from './console/hubContext';
import type { MonitorIngestResult, MonitorPlan, MonitorRunSummary } from '../../../main/services/creatorHub/collect/types';

/** 正在读的监控 id（同一时刻只跑一条） */
export const monitorRunning = ref('');

export interface MonitorRunResult {
  ran: boolean;
  ok: boolean;
  message: string;
  /** 没跑成时主进程给的错误码（闸门不放行：TOO_SOON / COOLING / QUIET / HOURLY_CAP / RISK_MANUAL / BUSY） */
  code?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runMonitor(
  boot: CreatorHubBoot,
  id: string,
  trigger: 'manual' | 'schedule',
  ctl?: StepCtl,
  capture: typeof capturePage = capturePage,
  task?: TaskHandle,
): Promise<MonitorRunResult> {
  if (monitorRunning.value) return { ran: false, ok: false, message: i18nT('上一条监控还在读取，等它结束再试'), code: 'BUSY' };
  const m = boot.monitors.find((x) => x.id === id);
  if (!m) return { ran: false, ok: false, message: i18nT('找不到这条监控'), code: 'NOT_FOUND' };
  let permit: { url: string; browser: 'embedded' | 'external' };
  try {
    permit = await hub('monitor.begin', { id, trigger });
  } catch (e) {
    return { ran: false, ok: false, message: errorMessage(e), ...((e as any)?.code ? { code: String((e as any).code) } : {}) };
  }
  monitorRunning.value = id;
  ctl?.start();
  let plan: MonitorPlan | null = null;
  let finished = false;
  const finish = async (error?: string): Promise<MonitorRunSummary | null> => {
    if (!plan || finished) return null;
    finished = true;
    return hub<MonitorRunSummary | null>('monx.finish', { id, ...(error ? { error } : {}) }).catch(() => null);
  };
  try {
    try {
      const p = await hub<MonitorPlan | null>('monx.prepare', { id });
      plan = p && typeof p.screens === 'number' && p.screens >= 1 ? p : null;
    } catch {
      plan = null;
    }
    // 指定了账号的监控开在那个账号自己的浏览器档案里（默认账号 / 不指定 = 默认分区共用的监控标签）
    const contextId = contextFor(m.accountId || m.platform, 'watch');
    let page: PageCapture;
    try {
      task?.stage(i18nT('读取页面'), 0);
      page = await capture({ browser: permit.browser, contextId, url: permit.url, scrolls: 1 });
    } catch (e) {
      await hub('monitor.fail', { id, error: errorMessage(e) });
      await finish(errorMessage(e));
      throw e;
    }
    const r = await hub<{ target: MonitorTarget; paused?: string }>('monitor.ingest', { id, page });
    if (r.paused) {
      await finish();
      ctl?.fail(r.paused);
      return { ran: true, ok: false, message: r.paused };
    }
    const last = r.target.runs[r.target.runs.length - 1];
    let message = i18nT('{p0}：认出 {n} 条，新出现 {k} 条', { p0: m.query, n: last?.count || 0, k: last?.newCount || 0 });
    if (plan) {
      const extra = await readMoreScreens(id, plan, trigger, page, permit.browser, contextId, capture, task);
      const sum = await finish(extra.error);
      if (sum && (plan.screens > 1 || sum.recorded)) {
        message = i18nT('{p0}；读了 {s} 屏，记下 {r} 条作品（新 {f} 条，筛掉 {x} 条）', { p0: message, s: sum.screens, r: sum.recorded, f: sum.fresh, x: sum.filtered });
      }
      if (extra.note) message = i18nT('{p0}；{p1}', { p0: message, p1: extra.note });
      if (extra.cancelled) throw new TaskCancelled();
      if (sum?.stop === 'risk') {
        ctl?.fail(sum.message || '');
        return { ran: true, ok: false, message: sum.message || message };
      }
    }
    ctl?.done(i18nT('最近一次监控：{p0}', { p0: m.query }));
    return { ran: true, ok: true, message };
  } catch (e) {
    await finish(e instanceof TaskCancelled ? undefined : errorMessage(e));
    if (e instanceof TaskCancelled) throw e;
    ctl?.fail(e);
    return { ran: true, ok: false, message: errorMessage(e) };
  } finally {
    monitorRunning.value = '';
  }
}

/** 第一屏交给增强流程，再按计划往下读（每屏先领许可）；读页面出错就停下这一轮 */
async function readMoreScreens(
  id: string,
  plan: MonitorPlan,
  trigger: 'manual' | 'schedule',
  first: PageCapture,
  browser: 'embedded' | 'external',
  contextId: string,
  capture: typeof capturePage,
  task?: TaskHandle,
): Promise<{ error?: string; note?: string; cancelled?: boolean }> {
  let r = await hub<MonitorIngestResult>('monx.ingest', { id, page: first, screen: 1 });
  if (r.stop === 'risk') return {};
  if (r.stop === 'error') return { note: r.message };
  for (let s = 2; s <= plan.screens && !r.stop; s += 1) {
    if (task?.cancelled()) return { cancelled: true };
    task?.stage(i18nT('往下读第 {n} 屏', { n: s }), (s - 1) / plan.screens);
    // 领许可：风控冷却 / 夜间休眠 → 不再往下读（已读的照常记）
    for (;;) {
      let g: { ok?: boolean; waitMs?: number };
      try {
        g = await hub<{ ok?: boolean; waitMs?: number }>('monx.screen', { id, trigger });
      } catch (e) {
        return { note: i18nT('后面几屏没读：{p0}', { p0: errorMessage(e) }) };
      }
      if (!g.waitMs) break;
      await sleep(Math.min(g.waitMs, 10_000));
      if (task?.cancelled()) return { cancelled: true };
    }
    let page: PageCapture;
    try {
      page = await capture({ browser, contextId, scrolls: 1 });
    } catch (e) {
      return { error: errorMessage(e), note: i18nT('第 {n} 屏没读到：{p0}', { n: s, p0: errorMessage(e) }) };
    }
    r = await hub<MonitorIngestResult>('monx.ingest', { id, page, screen: s });
    if (r.stop === 'error') return { note: r.message };
  }
  return {};
}
