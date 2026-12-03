/**
 * 多平台内容运营工作台 · 后台计划（渲染层，模块级）。
 *
 * 各功能区在自己的模块里 registerJob(...)（模块加载时登记）；外壳每分钟 tick 一次，到点的任务一次只跑一个。
 * 运行条件：工作台开着；或设置里开了「应用开着就按计划查看」—— 那样离开工作台页面后（本次启动打开过一次工作台），
 * 计划继续在后台按低频跑。读平台页面的任务自己经主进程闸门（风控冷却 / 夜间休眠 / 频率），这里不绕过。
 */
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import type { TaskHandle, TaskSpec } from './hubContext';

export interface JobCtx {
  boot(): CreatorHubBoot | null;
  reload(): Promise<void>;
  runTask<T>(spec: TaskSpec, fn: (t: TaskHandle) => Promise<T>): Promise<T>;
}

export interface Job {
  id: string;
  /** 给人看的名字（任务队列「后台计划」里显示），不填显示 id */
  label?: string;
  /** 两次检查的最小间隔（毫秒）；job 自己再决定这次有没有事做 */
  everyMs: number;
  /** 启动后第一次检查的延迟（毫秒），默认 30 秒 */
  firstDelayMs?: number;
  run(ctx: JobCtx): Promise<void>;
}

const jobs = new Map<string, Job>();
const lastRun = new Map<string, number>();
let ctxRef: JobCtx | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let busy = false;
let mounted = false;
let background = false;
let startedAt = 0;
let current = '';

export function registerJob(job: Job): void {
  jobs.set(job.id, job);
}

export function listJobs(): string[] {
  return [...jobs.keys()];
}

/** 任务队列「后台计划」用：每个计划上次检查时间与下次最早检查时间 */
export function jobStates(): Array<{ id: string; label: string; everyMs: number; lastAt: number | null; nextAt: number | null; running: boolean }> {
  return [...jobs.values()].map((j) => {
    const last = lastRun.get(j.id) ?? null;
    const next = last !== null ? last + j.everyMs : startedAt ? startedAt + (j.firstDelayMs ?? 30_000) : null;
    return { id: j.id, label: j.label || j.id, everyMs: j.everyMs, lastAt: last, nextAt: next, running: busy && current === j.id };
  });
}

export function schedulerActive(): { mounted: boolean; background: boolean } {
  return { mounted, background };
}

async function tick(): Promise<void> {
  if (busy || !ctxRef || (!mounted && !background)) return;
  const now = Date.now();
  const due = [...jobs.values()].find((j) => {
    const last = lastRun.get(j.id);
    if (last === undefined) return now - startedAt >= (j.firstDelayMs ?? 30_000);
    return now - last >= j.everyMs;
  });
  if (!due) return;
  busy = true;
  current = due.id;
  lastRun.set(due.id, now);
  try {
    await due.run(ctxRef);
  } catch {
    /* 计划任务出错不打扰：原因已记在任务队列里 */
  } finally {
    busy = false;
    current = '';
  }
}

/** 外壳挂载时调用 */
export function attachScheduler(ctx: JobCtx): void {
  ctxRef = ctx;
  mounted = true;
  if (!startedAt) startedAt = Date.now();
  if (!timer) timer = setInterval(() => { void tick(); }, 60_000);
}

/** 外壳卸载时调用：没开「应用开着就按计划查看」就停 */
export function detachScheduler(): void {
  mounted = false;
  if (!background && timer) {
    clearInterval(timer);
    timer = null;
  }
}

export function setBackground(on: boolean): void {
  background = on;
  if (!on && !mounted && timer) {
    clearInterval(timer);
    timer = null;
  }
}

/** 单测用 */
export function __resetSchedulerForTests(): void {
  jobs.clear();
  lastRun.clear();
  ctxRef = null;
  if (timer) clearInterval(timer);
  timer = null;
  busy = false;
  mounted = false;
  background = false;
  startedAt = 0;
}

export const __tickForTests = tick;
