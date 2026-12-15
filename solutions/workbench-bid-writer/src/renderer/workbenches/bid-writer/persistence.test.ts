// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
const error = vi.hoisted(() => vi.fn());
vi.mock('../../stores/notification', () => ({ useNotificationStore: () => ({ error }) }));
import { api, useBidWriter } from './shared';
afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });
describe('标书保存回执', () => {
  it('缺失接口/业务拒绝必须拒绝保存，不能解除后续步骤', async () => {
    (window as any).electronAPI = {};
    const state = useBidWriter(); await expect(state.saveNow()).rejects.toThrow('保存接口不可用');
    (window as any).electronAPI = { workbenches: { bidWriter: { stateSave: async () => ({ ok: false, error: '保存被拒绝' }) } } };
    await expect(state.saveNow()).rejects.toThrow('保存被拒绝');
  });
  it('自动保存失败可见，调用参数可克隆', async () => {
    vi.useFakeTimers();
    const stateSave = vi.fn(async (payload) => { structuredClone(payload); throw new Error('磁盘不可写'); });
    (window as any).electronAPI = { workbenches: { bidWriter: { stateSave } } };
    const state = useBidWriter(); state.save(); await vi.advanceTimersByTimeAsync(600);
    expect(stateSave).toHaveBeenCalledTimes(1); expect(error).toHaveBeenCalledWith('磁盘不可写');
  });
  it('第一次打开建的默认项目要落盘；带 projectId 调主进程前先存掉没落盘的改动（否则检索公告报「找不到这个标书项目」）', async () => {
    vi.useFakeTimers();
    const saved: string[][] = [];
    const calls: string[] = [];
    const stateSave = vi.fn(async ({ state }) => { saved.push(state.projects.map((p: any) => p.id)); calls.push('save'); return { ok: true }; });
    const noticeSearch = vi.fn(async ({ projectId }) => { calls.push('search'); return { ok: saved.some((ids) => ids.includes(projectId)), hits: [] }; });
    (window as any).electronAPI = { workbenches: { bidWriter: { stateGet: async () => ({ state: { version: 1, projects: [], currentId: '' } }), stateSave, noticeSearch } } };
    const bw = useBidWriter(); await bw.load();
    const id = bw.project.value!.id;
    const r = await api().noticeSearch({ projectId: id, keywords: '体育馆' });
    expect(r.ok).toBe(true);
    expect(calls).toEqual(['save', 'search']);
    // 停止检索不用先存
    await api().noticeSearch({ projectId: id, cancel: true });
    expect(calls).toEqual(['save', 'search', 'search']);
  });
});
