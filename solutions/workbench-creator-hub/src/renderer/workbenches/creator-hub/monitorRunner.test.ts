import { afterEach, describe, expect, it, vi } from 'vitest';
import { __setHubSdkForTests } from './shared';
import { monitorRunning, runMonitor } from './monitorRunner';
import type { CreatorHubBoot } from '../../../shared/creatorHub/types';

const boot = { monitors: [{ id: 'm1', platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0, createdAt: 0, runs: [] }] } as unknown as CreatorHubBoot;
const ctl = () => ({ start: vi.fn(), done: vi.fn(), fail: vi.fn() });

afterEach(() => { __setHubSdkForTests(null); });

describe('runMonitor', () => {
  it('主进程不放行（频率闸门）就不打开页面', async () => {
    const invoke = vi.fn(async (action: string) => { if (action === 'monitor.begin') throw new Error('同一条监控 30 分钟内只查一次'); return null; });
    __setHubSdkForTests({ invoke } as any);
    const capture = vi.fn();
    const r = await runMonitor(boot, 'm1', 'manual', ctl(), capture as any);
    expect(r).toMatchObject({ ran: false, ok: false });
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
});
