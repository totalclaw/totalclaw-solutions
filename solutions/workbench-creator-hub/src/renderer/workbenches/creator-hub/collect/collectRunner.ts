/**
 * 关键词采集的渲染层驱动：问主进程「下一步读什么」→ 在内置浏览器里打开 / 往下读一屏 → 交回页面。
 * 领许可、限速、风控、去重、断点都在主进程；这里只负责读页面、等、以及在每一步之间检查「取消」。
 */
import { ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { errorMessage, hub, platformName } from '../shared';
import { capturePage } from '../pageIo';
import { TaskCancelled, type TaskHandle } from '../console/hubContext';
import { sleepCancellable, type CollectJob, type CollectStep } from './labels';
import type { CollectIngestResult } from '../../../../main/services/creatorHub/collect/types';

/** 正在跑的采集任务 id（一次只跑一个） */
export const collectRunning = ref('');

export interface CollectRunResult {
  state: 'done' | 'stopped';
  message: string;
}

export interface CollectRunOpts {
  /** 开始方式：接着采 / 只重试失败的 / 全部重采（已有结果保留去重） */
  mode?: 'resume' | 'retry' | 'restart';
  trigger?: 'manual' | 'auto';
  task?: TaskHandle;
  /** 每交回一屏通知一次（界面刷新进度） */
  onProgress?: (r: { step: CollectStep; result?: CollectIngestResult }) => void;
  capture?: typeof capturePage;
}

export async function runCollectJob(id: string, opts: CollectRunOpts = {}): Promise<CollectRunResult> {
  if (collectRunning.value && collectRunning.value !== id) throw new Error(i18nT('另一个采集任务正在运行，一次只跑一个'));
  const capture = opts.capture || capturePage;
  const trigger = opts.trigger || 'manual';
  const task = opts.task;
  const cancelled = () => !!task?.cancelled();
  const job = await hub<CollectJob>('collect.job.start', { id, mode: opts.mode || 'resume' });
  if (job.state !== 'running') return { state: job.state === 'done' ? 'done' : 'stopped', message: job.message || '' };
  collectRunning.value = id;
  try {
    for (;;) {
      if (cancelled()) throw new TaskCancelled();
      const step = await hub<CollectStep>('collect.job.next', { id, trigger });
      if (step.kind === 'done') return { state: 'done', message: i18nT('采集完成') };
      if (step.kind === 'stop') return { state: 'stopped', message: step.message };
      if (step.kind === 'wait') {
        task?.stage(step.reason);
        await sleepCancellable(step.ms, cancelled);
        continue;
      }
      const label = i18nT('{p0}「{p1}」第 {n} 屏', { p0: platformName(step.platform), p1: step.keyword, n: step.screen });
      task?.stage(label, step.total ? step.done / step.total : undefined);
      let page: PageCapture;
      try {
        page = await capture({ browser: step.browser, contextId: step.contextId, ...(step.url ? { url: step.url } : {}), scrolls: step.scrolls });
      } catch (e) {
        if (cancelled()) throw new TaskCancelled();
        await hub('collect.job.fail', { id, unit: step.unit, error: errorMessage(e) });
        opts.onProgress?.({ step });
        continue;
      }
      if (cancelled()) throw new TaskCancelled();
      const r = await hub<CollectIngestResult>('collect.job.ingest', { id, unit: step.unit, screen: step.screen, page });
      opts.onProgress?.({ step, result: r });
      if (r.stop) return { state: 'stopped', message: r.message || '' };
    }
  } catch (e) {
    if (e instanceof TaskCancelled) {
      await hub('collect.job.stop', { id, reason: 'cancel' }).catch(() => {});
      throw e;
    }
    // 意外出错（不是平台的问题）：停下并写明原因，进度保留
    await hub('collect.job.stop', { id, reason: 'error', message: errorMessage(e) }).catch(() => {});
    throw e;
  } finally {
    collectRunning.value = '';
  }
}
