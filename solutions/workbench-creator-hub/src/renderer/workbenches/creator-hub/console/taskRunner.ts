/**
 * 渲染层任务执行：把一次耗时动作记进主进程任务队列（task.upsert），阶段 / 进度节流写入，
 * 用户在队列里点取消时本地立即知道（同一窗口），长任务在阶段之间检查。
 *
 * 主进程闸门不放行（风控冷却 / 夜间休眠 / 频率间隔 / 每小时上限 / 等你解除）不算失败：任务记成「已跳过」并写明原因
 * （原因里带着何时能再试）。这是终态 —— 渲染层的动作是一次性的闭包，没有谁会在闸门打开时接着跑同一条任务：
 * 手动的由你稍后再点，定时 / 巡检的由后台计划到点重新发起。以前记成「等待」会一直挂在队列里、角标永远不消。
 */
import { t as i18nT } from '../../../i18n';
import { errorMessage, hub } from '../shared';
import { TaskCancelled, type TaskHandle, type TaskSpec } from './hubContext';
import type { HubTask } from '../../../../shared/creatorHub/types';

const cancelledIds = new Set<string>();
/** 主进程闸门的错误码（CreatorHubError.code，经 SDK invoke 原样带回渲染层） */
const WAIT_CODES = new Set(['COOLING', 'QUIET', 'TOO_SOON', 'HOURLY_CAP', 'RISK_MANUAL', 'BUSY']);

/** 主进程闸门类错误：不算失败，记「已跳过」。只认错误码，不按文字猜（文字随界面语言变） */
export function isWaitError(e: unknown): boolean {
  return WAIT_CODES.has(String((e as any)?.code || ''));
}

/** 一次动作的结果分三种：做成了 / 被闸门拦下（提醒色）/ 出错（错误色）。界面配色按它来，不看文案里有没有数字 */
export type ActionOutcome = 'ok' | 'blocked' | 'error';
export function outcomeOf(e: unknown): ActionOutcome {
  return e instanceof TaskCancelled || isWaitError(e) ? 'blocked' : 'error';
}
/** 把「没做成」的结果（带主进程错误码）还原成错误抛出：闸门码不丢，任务队列才能记成「已跳过」而不是「失败」 */
export function resultError(message: string, code?: string): Error {
  return Object.assign(new Error(message), code ? { code } : {});
}

/** 多个结果合成一条提示时的颜色：有出错就错误色，否则有被拦下的就提醒色 */
export function worstOutcome(list: ActionOutcome[]): ActionOutcome {
  return list.includes('error') ? 'error' : list.includes('blocked') ? 'blocked' : 'ok';
}

export function markCancelled(id: string): void {
  cancelledIds.add(id);
}

export interface RunnerHooks {
  /** 任务状态变了（外壳据此刷新队列角标） */
  changed?: () => void;
}

export async function runTask<T>(spec: TaskSpec, fn: (t: TaskHandle) => Promise<T>, hooks: RunnerHooks = {}): Promise<T> {
  let task: HubTask;
  try {
    task = await hub<HubTask>('task.upsert', {
      type: spec.type, title: spec.title, platform: spec.platform, trigger: spec.trigger || 'manual',
      ref: spec.ref, estimateSec: spec.estimateSec, state: 'running', note: spec.page ? `page:${spec.page}` : undefined,
    });
  } catch {
    // 队列写不进去不影响动作本身
    task = { id: `local-${Date.now()}`, type: spec.type, title: spec.title, state: 'running', trigger: 'manual', createdAt: Date.now() };
  }
  hooks.changed?.();
  let lastWrite = 0;
  let pending: { stage: string; progress?: number } | null = null;
  let flushTimer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    flushTimer = null;
    if (!pending) return;
    const p = pending;
    pending = null;
    lastWrite = Date.now();
    void hub('task.upsert', { id: task.id, stage: p.stage, ...(p.progress !== undefined ? { progress: p.progress } : {}) }).catch(() => {});
  };
  const handle: TaskHandle = {
    id: task.id,
    stage(text, progress) {
      pending = { stage: text, progress };
      if (Date.now() - lastWrite > 1500) flush();
      else if (!flushTimer) flushTimer = setTimeout(flush, 1500);
    },
    cancelled: () => cancelledIds.has(task.id),
    throwIfCancelled() {
      if (cancelledIds.has(task.id)) throw new TaskCancelled();
    },
  };
  try {
    const r = await fn(handle);
    if (flushTimer) clearTimeout(flushTimer);
    await hub('task.upsert', { id: task.id, state: cancelledIds.has(task.id) ? 'cancelled' : 'done', progress: 1 }).catch(() => {});
    return r;
  } catch (e) {
    if (flushTimer) clearTimeout(flushTimer);
    if (e instanceof TaskCancelled || cancelledIds.has(task.id)) {
      await hub('task.upsert', { id: task.id, state: 'cancelled' }).catch(() => {});
    } else if (isWaitError(e)) {
      await hub('task.upsert', { id: task.id, state: 'skipped', waitReason: errorMessage(e) }).catch(() => {});
    } else {
      await hub('task.upsert', { id: task.id, state: 'failed', error: errorMessage(e) }).catch(() => {});
    }
    throw e;
  } finally {
    cancelledIds.delete(task.id);
    hooks.changed?.();
  }
}

/** 给人看的「还要多久」：按预计耗时和已用时间算，不准就不显示 */
export function etaText(t: HubTask, now: number): string {
  if (t.state !== 'running' || !t.startedAt) return '';
  const used = (now - t.startedAt) / 1000;
  let left: number | null = null;
  if (t.progress && t.progress > 0.05 && t.progress < 1) left = used / t.progress - used;
  else if (t.estimateSec) left = t.estimateSec - used;
  if (left === null || left <= 0) return '';
  if (left < 60) return i18nT('约 {n} 秒', { n: Math.ceil(left) });
  return i18nT('约 {n} 分钟', { n: Math.ceil(left / 60) });
}
