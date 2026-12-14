// @vitest-environment happy-dom
/** 标书进度条已耗时：从正在跑那一步的 startedAt 算（重挂载不归零）；4 分钟没进度标「可能已超时」；进度事件续命。 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick, reactive } from 'vue';

vi.mock('../../i18n', async (importOriginal) => ({ ...(await importOriginal<typeof import('../../i18n')>()),
  t: (s: string, p?: Record<string, unknown>) => (p ? s.replace(/\{(\w+)\}/g, (_m, k) => String(p[k] ?? `{${k}}`)) : s),
}));

import BwProgress from './BwProgress.vue';

const t = (s: string, p?: Record<string, unknown>) => (p ? s.replace(/\{(\w+)\}/g, (_m, k) => String(p[k] ?? `{${k}}`)) : s);
const MIN = 60_000;

describe('BwProgress 已耗时', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2_000_000_000_000)); });
  afterEach(() => { vi.useRealTimers(); });

  it('从 startedAt 算；无进度 4 分钟 → 可能已超时；来一条进度就不再判', async () => {
    const metas = [{ key: 'project', title: 'A' }, { key: 'compose', title: 'B' }] as any;
    const runtime = reactive<Record<string, any>>({ project: { state: 'done' }, compose: { state: 'running', startedAt: Date.now() - 90_000 } });
    const w = mount(BwProgress, { props: { metas, runtime, currentKey: 'compose', live: null }, global: { mocks: { $t: t } } });
    await nextTick();
    expect(w.find('.bw-progress__live').text()).toContain('1 分 30 秒');
    expect(w.find('.bw-progress__live').text()).not.toContain('可能已超时');
    vi.advanceTimersByTime(4 * MIN);
    await nextTick();
    expect(w.find('.bw-progress__live').text()).toContain('可能已超时');
    expect(w.findAll('.bw-tab')[1].text()).toContain('可能已超时');
    await w.setProps({ live: { message: '正在写第 3 章', done: 3, total: 8 } });
    await nextTick();
    expect(w.find('.bw-progress__live').text()).toContain('正在写第 3 章');
    expect(w.find('.bw-progress__live').text()).not.toContain('可能已超时');
    runtime.compose = { state: 'failed', error: 'x' };
    await nextTick();
    expect(w.find('.bw-progress__live.bad').text()).toContain('第 2 步失败');
    w.unmount();
  });

  it('页签：选中那一页带 on，没有进度条 / 第 n 步 / 上一步下一步那一行；点页签切换并通知', async () => {
    const metas = [{ key: 'notice', title: '找招标公告' }, { key: 'project', title: '项目与投标目标' }] as any;
    const runtime = reactive<Record<string, any>>({ notice: { state: 'done' }, project: { state: 'todo' } });
    const w = mount(BwProgress, { props: { metas, runtime, currentKey: 'project', live: null }, global: { mocks: { $t: t } } });
    await nextTick();
    const tabs = w.findAll('.bw-tab');
    expect(tabs).toHaveLength(2);
    expect(tabs[1].classes()).toContain('on');
    expect(tabs[1].attributes('aria-selected')).toBe('true');
    expect(tabs[0].classes()).toContain('done');
    expect(w.find('.wsb-nav').exists()).toBe(false);
    expect(w.text()).not.toContain('上一步');
    expect(w.text()).not.toContain('下一步');
    await tabs[0].trigger('click');
    expect(w.findAll('.bw-tab')[0].classes()).toContain('on');
    expect(w.emitted('jump')?.[0]).toEqual(['notice']);
    w.unmount();
  });
});
