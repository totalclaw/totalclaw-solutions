// @vitest-environment happy-dom
/**
 * 2026-12-04 AI 能力配置 · 转写术语表下面的「热词增强模型」：没下载给下载按钮（点了走 model.download.start），
 * 下载中显示进度、下完自动刷新成「已就绪」；已就绪直接显示就绪；查不到状态（权限 / 旧环境）整块不显示。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import SettingsAi from './SettingsAi.vue';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const settings = { ai: { asr: 'local', voiceprintThreshold: 0.55, glossary: '漏扫率\n签收率' } } as any;

let calls: Array<[string, any]> = [];
let emitEv: ((ev: any) => void) | null = null;
let wrappers: VueWrapper[] = [];
function setup(status: () => any) {
  calls = [];
  emitEv = null;
  (window as any).electronAPI = {
    workbenches: {
      meetingMgmt: {
        invoke: vi.fn(async (a: string, p: any) => {
          calls.push([a, p]);
          if (a === 'setup.status') { const s = status(); if (s instanceof Error) throw s; return s; }
          if (a === 'model.download.start') return { activeId: p.ids[0], queue: [], percent: 0, line: '开始下载…', error: '', updatedAt: 1 };
          return {};
        }),
        onEvent: (cb: (ev: any) => void) => { emitEv = cb; return () => {}; },
      },
    },
  };
}
function mountIt() {
  const w = mount(SettingsAi, { props: { settings }, global: { plugins: [createPinia()], mocks: { $t }, stubs: { AsrModelPicker: true } } });
  wrappers.push(w);
  return w;
}
afterEach(() => { wrappers.forEach((w) => w.unmount()); wrappers = []; });

const base = (hotword: boolean) => ({ models: { hotword }, recommend: { hotwordInstallId: 'asr-meeting-seaco-hotword', hotwordSizeMb: 337 }, modelDownload: { activeId: null, queue: [], percent: null, line: '', error: '', updatedAt: 0 } });

describe('AI 能力配置 · 热词增强模型', () => {
  it('没下载：给下载按钮和大小；点下载走 model.download.start，进度跟着事件走，下完刷新成已就绪', async () => {
    let ready = false;
    setup(() => base(ready));
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-ai-hotword"]').text()).toContain('337');
    await w.find('[data-test="mm-ai-hotword-install"]').trigger('click');
    await flushPromises();
    expect(calls.find(([a]) => a === 'model.download.start')![1]).toEqual({ ids: ['asr-meeting-seaco-hotword'] });
    emitEv!({ type: 'model_download', status: { activeId: 'asr-meeting-seaco-hotword', queue: [], percent: 42, line: '正在下载 热词增强模型：140 MB / 337 MB（42%）', error: '', updatedAt: 2 } });
    await flushPromises();
    expect(w.find('[data-test="mm-ai-hotword-log"]').text()).toContain('42%');
    ready = true;
    emitEv!({ type: 'model_download', status: { activeId: null, queue: [], percent: null, line: '下载完成', error: '', updatedAt: 3 } });
    await flushPromises();
    expect(w.find('[data-test="mm-ai-hotword-ready"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-ai-hotword-install"]').exists()).toBe(false);
  });

  it('已就绪：只显示就绪；查不到状态：整块不显示', async () => {
    setup(() => base(true));
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-ai-hotword-ready"]').exists()).toBe(true);
    setup(() => new Error('只有管理员'));
    const w2 = mountIt();
    await flushPromises();
    expect(w2.find('[data-test="mm-ai-hotword"]').exists()).toBe(false);
  });
});
