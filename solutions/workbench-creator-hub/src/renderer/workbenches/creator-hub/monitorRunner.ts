/**
 * 监控的一次读取（手动「立即查看」与工作台打开期间的自动检查共用）。
 * 频率闸门在主进程：monitor.begin 不放行就不打开页面；读页面出错 → monitor.fail（这一条暂停，出错就停）。
 */
import { ref } from 'vue';
import { t as i18nT } from '../../i18n';
import type { CreatorHubBoot, MonitorTarget, PageCapture } from '../../../shared/creatorHub/types';
import { errorMessage, hub, type StepCtl } from './shared';
import { capturePage, contextFor } from './pageIo';

/** 正在读的监控 id（同一时刻只跑一条） */
export const monitorRunning = ref('');

export interface MonitorRunResult {
  ran: boolean;
  ok: boolean;
  message: string;
}

export async function runMonitor(
  boot: CreatorHubBoot,
  id: string,
  trigger: 'manual' | 'schedule',
  ctl?: StepCtl,
  capture: typeof capturePage = capturePage,
): Promise<MonitorRunResult> {
  if (monitorRunning.value) return { ran: false, ok: false, message: i18nT('上一条监控还在读取，等它结束再试') };
  const m = boot.monitors.find((x) => x.id === id);
  if (!m) return { ran: false, ok: false, message: i18nT('找不到这条监控') };
  let permit: { url: string; browser: 'embedded' | 'external' };
  try {
    permit = await hub('monitor.begin', { id, trigger });
  } catch (e) {
    return { ran: false, ok: false, message: errorMessage(e) };
  }
  monitorRunning.value = id;
  ctl?.start();
  try {
    let page: PageCapture;
    try {
      page = await capture({ browser: permit.browser, contextId: contextFor(m.platform, 'watch'), url: permit.url, scrolls: 1 });
    } catch (e) {
      await hub('monitor.fail', { id, error: errorMessage(e) });
      throw e;
    }
    const r = await hub<{ target: MonitorTarget; paused?: string }>('monitor.ingest', { id, page });
    if (r.paused) {
      ctl?.fail(r.paused);
      return { ran: true, ok: false, message: r.paused };
    }
    const last = r.target.runs[r.target.runs.length - 1];
    ctl?.done(i18nT('最近一次监控：{p0}', { p0: m.query }));
    return { ran: true, ok: true, message: i18nT('{p0}：认出 {n} 条，新出现 {k} 条', { p0: m.query, n: last?.count || 0, k: last?.newCount || 0 }) };
  } catch (e) {
    ctl?.fail(e);
    return { ran: true, ok: false, message: errorMessage(e) };
  } finally {
    monitorRunning.value = '';
  }
}
