/**
 * 任务队列镜像 / 后台续跑：假 SDK + 假任务执行器，不碰主进程。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { __setHubSdkForTests, type HubSdk } from '../shared';
import { TaskCancelled, type TaskHandle, type TaskSpec } from '../console/hubContext';
import { listJobs } from '../console/scheduler';
import { __setTrPollMsForTests, mirrorJobs, resumeInBackground } from './api';

type Row = { id: string; status: string; stage?: string; progress?: number; error?: string };

function fakeSdk(script: Row[][], calls: Array<{ action: string; payload: any }>): HubSdk {
  let i = 0;
  return {
    async invoke(action: string, payload?: any): Promise<any> {
      calls.push({ action, payload });
      if (action === 'tr.status') return script[Math.min(i++, script.length - 1)];
      if (action === 'tr.cancel') return { count: payload.ids.length };
      if (action === 'tr.resume') return { ids: [] };
      return null;
    },
  };
}

function fakeRunner(opts: { cancelAfter?: number } = {}) {
  const stages: string[] = [];
  const specs: TaskSpec[] = [];
  let polls = 0;
  const run = async <T>(spec: TaskSpec, fn: (t: TaskHandle) => Promise<T>): Promise<T> => {
    specs.push(spec);
    const handle: TaskHandle = {
      id: 'task-1',
      stage: (s) => { stages.push(s); polls += 1; },
      cancelled: () => opts.cancelAfter !== undefined && polls >= opts.cancelAfter,
      throwIfCancelled: () => { if (opts.cancelAfter !== undefined && polls >= opts.cancelAfter) throw new TaskCancelled(); },
    };
    return fn(handle);
  };
  return { run, stages, specs };
}

beforeEach(() => __setTrPollMsForTests(5));
afterEach(() => __setHubSdkForTests(null));

describe('任务队列镜像', () => {
  it('轮询到全部结束，统计成功 / 失败', async () => {
    const calls: Array<{ action: string; payload: any }> = [];
    __setHubSdkForTests(fakeSdk([
      [{ id: 'tr-a001', status: 'running', stage: '本机语音转写 1/3', progress: 0.3 }, { id: 'tr-b001', status: 'queued' }],
      [{ id: 'tr-a001', status: 'done' }, { id: 'tr-b001', status: 'failed', error: 'x' }],
    ], calls));
    const r = fakeRunner();
    const out = await mirrorJobs(r.run, ['tr-a001', 'tr-b001']);
    expect(out).toEqual({ done: 1, failed: 1 });
    expect(r.specs[0]).toMatchObject({ type: 'transcript', page: 'transcripts' });
    expect(r.stages[0]).toContain('本机语音转写 1/3');
  });

  it('全部失败 = 任务失败（原因写进队列）', async () => {
    __setHubSdkForTests(fakeSdk([[{ id: 'tr-c001', status: 'failed', error: '文件里没有音轨' }]], []));
    await expect(mirrorJobs(fakeRunner().run, ['tr-c001'])).rejects.toThrow('文件里没有音轨');
  });

  it('队列里点取消 → 停掉主进程那边', async () => {
    const calls: Array<{ action: string; payload: any }> = [];
    __setHubSdkForTests(fakeSdk([[{ id: 'tr-d001', status: 'running' }]], calls));
    await expect(mirrorJobs(fakeRunner({ cancelAfter: 1 }).run, ['tr-d001'])).rejects.toBeInstanceOf(TaskCancelled);
    expect(calls.some((c) => c.action === 'tr.cancel' && c.payload.ids[0] === 'tr-d001')).toBe(true);
  });

  it('同一条不重复进队列', async () => {
    __setHubSdkForTests(fakeSdk([[{ id: 'tr-e001', status: 'running' }], [{ id: 'tr-e001', status: 'done' }]], []));
    const r = fakeRunner();
    const [a, b] = await Promise.all([mirrorJobs(r.run, ['tr-e001']), mirrorJobs(r.run, ['tr-e001'])]);
    expect(r.specs).toHaveLength(1);
    expect([a, b]).toContainEqual({ done: 0, failed: 0 });
  });
});

describe('后台续跑', () => {
  it('已登记计划；夜间休眠不跑；有没跑完的就续跑', async () => {
    expect(listJobs()).toContain('transcripts.resume');
    const calls: Array<{ action: string; payload: any }> = [];
    __setHubSdkForTests(fakeSdk([[{ id: 'tr-f001', status: 'queued' }], [{ id: 'tr-f001', status: 'done' }]], calls));
    const r = fakeRunner();
    expect(await resumeInBackground({ boot: () => ({ quietNow: true }) as any, runTask: r.run })).toBe(0);
    expect(calls).toHaveLength(0);
    expect(await resumeInBackground({ boot: () => ({ quietNow: false }) as any, runTask: r.run })).toBe(1);
    expect(calls.some((c) => c.action === 'tr.resume')).toBe(true);
  });
});
