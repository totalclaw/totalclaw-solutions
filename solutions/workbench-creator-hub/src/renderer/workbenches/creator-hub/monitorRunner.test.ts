import { afterEach, describe, expect, it, vi } from 'vitest';
import { __setHubSdkForTests } from './shared';
import { monitorRunning, runMonitor } from './monitorRunner';
import { TaskCancelled, type TaskHandle } from './console/hubContext';
import type { CreatorHubBoot } from '../../../shared/creatorHub/types';

const boot = { monitors: [{ id: 'm1', platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0, createdAt: 0, runs: [] }] } as unknown as CreatorHubBoot;
const ctl = () => ({ start: vi.fn(), done: vi.fn(), fail: vi.fn() });

afterEach(() => { __setHubSdkForTests(null); });

describe('runMonitor', () => {
  it('主进程不放行（频率闸门）就不打开页面；闸门的错误码带回来（队列据此记「已跳过」）', async () => {
    const invoke = vi.fn(async (action: string) => { if (action === 'monitor.begin') throw Object.assign(new Error('同一条监控 30 分钟内只查一次'), { code: 'TOO_SOON' }); return null; });
    __setHubSdkForTests({ invoke } as any);
    const capture = vi.fn();
    const r = await runMonitor(boot, 'm1', 'manual', ctl(), capture as any);
    expect(r).toMatchObject({ ran: false, ok: false, code: 'TOO_SOON' });
    expect(r.message).toMatch(/30 分钟/);
    expect(capture).not.toHaveBeenCalled();
  });

  it('读页面出错 → monitor.fail（这一条暂停），步骤标失败', async () => {
    const invoke = vi.fn(async (action: string) => (action === 'monitor.begin' ? { url: 'https://www.douyin.com/search/x', browser: 'embedded' } : {}));
    __setHubSdkForTests({ invoke } as any);
    const c = ctl();
    const r = await runMonitor(boot, 'm1', 'schedule', c, (async () => { throw new Error('页面打不开'); }) as any);
    expect(r).toMatchObject({ ran: true, ok: false, message: '页面打不开' });
    expect(invoke).toHaveBeenCalledWith('monitor.fail', { id: 'm1', error: '页面打不开' });
    expect(c.fail).toHaveBeenCalled();
    expect(monitorRunning.value).toBe('');
  });

  it('平台要求验证 → 返回暂停原因；正常 → 报认出几条 / 新几条', async () => {
    let paused = true;
    const invoke = vi.fn(async (action: string) => {
      if (action === 'monitor.begin') return { url: 'https://www.douyin.com/search/x', browser: 'embedded' };
      if (action === 'monitor.ingest') return paused ? { target: boot.monitors[0], paused: '已暂停该平台全部监控' } : { target: { ...boot.monitors[0], runs: [{ at: 1, url: '', count: 5, newCount: 2, items: [] }] } };
      return {};
    });
    __setHubSdkForTests({ invoke } as any);
    const capture = vi.fn(async (_opts: unknown) => ({ url: 'https://www.douyin.com/search/x', title: '', text: 'x', links: [] }));
    expect(await runMonitor(boot, 'm1', 'manual', ctl(), capture as any)).toMatchObject({ ran: true, ok: false, message: '已暂停该平台全部监控' });
    paused = false;
    const c = ctl();
    const r = await runMonitor(boot, 'm1', 'manual', c, capture as any);
    expect(r.ok).toBe(true);
    expect(r.message).toContain('5');
    expect(c.done).toHaveBeenCalled();
    expect(capture.mock.calls[0][0]).toMatchObject({ contextId: 'creator-hub-watch', url: 'https://www.douyin.com/search/x' });
  });

  describe('多屏（监控增强）', () => {
    const pageOf = (n: number) => ({ url: 'https://www.douyin.com/user/x', title: '', text: `screen ${n}`, links: [] });
    const base = (extra: Record<string, (p: any) => unknown> = {}) => vi.fn(async (action: string, p: any) => {
      if (extra[action]) return extra[action](p);
      if (action === 'monitor.begin') return { url: 'https://www.douyin.com/user/x', browser: 'embedded' };
      if (action === 'monx.prepare') return { screens: 3, gapMs: 0, first: false };
      if (action === 'monitor.ingest') return { target: { ...boot.monitors[0], runs: [{ at: 1, url: '', count: 4, newCount: 1, items: [] }] } };
      if (action === 'monx.ingest') return { recorded: 1, fresh: 1 };
      if (action === 'monx.screen') return { ok: true };
      if (action === 'monx.finish') return { at: 1, screens: 3, read: 12, recorded: 3, fresh: 2, filtered: 1, first: false };
      return {};
    });

    it('第一屏交底座与增强；之后每屏先领许可、读当前标签往下一屏；最后收尾汇总', async () => {
      const invoke = base();
      __setHubSdkForTests({ invoke } as any);
      let n = 0;
      const capture = vi.fn(async (_o: unknown) => pageOf(++n));
      const r = await runMonitor(boot, 'm1', 'manual', ctl(), capture as any);
      expect(r.ok).toBe(true);
      expect(r.message).toContain('3');
      expect(capture).toHaveBeenCalledTimes(3);
      expect(capture.mock.calls[0][0]).toMatchObject({ url: 'https://www.douyin.com/user/x', scrolls: 1 });
      expect(capture.mock.calls[1][0]).toMatchObject({ contextId: 'creator-hub-watch', scrolls: 1 });
      expect((capture.mock.calls[1][0] as any).url).toBeUndefined();
      const actions = invoke.mock.calls.map((c) => c[0]);
      expect(actions.filter((a) => a === 'monx.screen')).toHaveLength(2);
      expect(actions.filter((a) => a === 'monx.finish')).toHaveLength(1);
      expect(actions.indexOf('monitor.ingest')).toBeLessThan(actions.indexOf('monx.ingest'));
      expect(invoke).toHaveBeenCalledWith('monx.ingest', { id: 'm1', page: pageOf(1), screen: 1 });
    });

    it('往下读之前闸门不放行（冷却 / 夜间）→ 不再往下读，已读的照常收尾', async () => {
      const invoke = base({ 'monx.screen': () => { throw new Error('抖音 风控冷却中（第 1 级），还要 15 分钟'); } });
      __setHubSdkForTests({ invoke } as any);
      const capture = vi.fn(async () => pageOf(1));
      const r = await runMonitor(boot, 'm1', 'schedule', ctl(), capture as any);
      expect(r.ok).toBe(true);
      expect(r.message).toContain('风控冷却中');
      expect(capture).toHaveBeenCalledTimes(1);
      expect(invoke.mock.calls.filter((c) => c[0] === 'monx.finish')).toHaveLength(1);
    });

    it('屏与屏之间取消 → 收尾后抛 TaskCancelled；后面那屏读出错 → 带原因收尾', async () => {
      const invoke = base();
      __setHubSdkForTests({ invoke } as any);
      let cancel = false;
      const task: TaskHandle = { id: 't', stage: vi.fn(), cancelled: () => cancel, throwIfCancelled: () => { if (cancel) throw new TaskCancelled(); } };
      const capture = vi.fn(async () => { cancel = true; return pageOf(1); });
      await expect(runMonitor(boot, 'm1', 'manual', ctl(), capture as any, task)).rejects.toBeInstanceOf(TaskCancelled);
      expect(invoke.mock.calls.filter((c) => c[0] === 'monx.finish')).toHaveLength(1);
      expect(monitorRunning.value).toBe('');

      const invoke2 = base();
      __setHubSdkForTests({ invoke: invoke2 } as any);
      let k = 0;
      const capture2 = vi.fn(async () => { k += 1; if (k === 2) throw new Error('页面打不开'); return pageOf(k); });
      const r = await runMonitor(boot, 'm1', 'manual', ctl(), capture2 as any);
      expect(r.ok).toBe(true);
      expect(invoke2).toHaveBeenCalledWith('monx.finish', { id: 'm1', error: '页面打不开' });
    });
  });
});
