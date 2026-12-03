// @vitest-environment happy-dom
/**
 * AI 助手界面：整页 / 浮窗 / 提问框 / 草稿卡片接到假的宿主通道上（全部假数据，不碰模型和平台）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { t } from '../../../i18n';
import { __setHubSdkForTests } from '../shared';
import { HUB_CTX, type HubContext, type PageId, type PlatformScope } from '../console/hubContext';
import AssistantPage from '../pages/AssistantPage.vue';
import AssistantFloat from './AssistantFloat.vue';
import { ai } from './assistantState';
import { UNVERIFIED_MARK } from './markdown';
import type { AssistantConversation, AssistantTurn } from '../../../../main/services/creatorHub/assistant/types';

const NOW = Date.now();

function turn(over: Partial<AssistantTurn> = {}): AssistantTurn {
  return {
    id: 'turn-1', at: NOW, question: '哪个平台涨粉最快？', mode: 'chat', scope: 'all', status: 'done',
    answer: `抖音近 7 天涨了 345 [E1]，播放 99999${UNVERIFIED_MARK}。`, reasoning: '先看粉丝趋势', model: 'fake/model',
    usage: { inputTokens: null, outputTokens: null, totalTokens: null, cost: null, source: 'none', promptChars: 1200, answerChars: 30 },
    evidence: [{ id: 'E1', label: '粉丝趋势', text: '{"douyin":{"delta7d":345}}' }],
    check: { numbers: 2, unverified: ['99999'], removed: 0 },
    startedAt: NOW - 3000, finishedAt: NOW,
    ...over,
  };
}

const WF_TURN = turn({
  id: 'turn-wf', mode: 'workflow', answer: '起草了两步', check: { numbers: 0, unverified: [], removed: 0 },
  workflow: {
    title: '露营观察', hash: 'h1', notes: [], unsupported: ['视频号不做关键词采集'],
    steps: [
      { action: 'collect', platforms: ['douyin'], keywords: ['露营'] },
      { action: 'monitor', platform: 'bilibili', kind: 'keyword', query: '露营vlog', intervalHours: 6 },
    ],
    stepStates: [{ state: 'pending' }, { state: 'pending' }],
  },
});

let conv: AssistantConversation;
let calls: Array<[string, any]>;
let toasts: Array<[string, string]>;
let ctx: HubContext;

function fakeInvoke(action: string, payload: any): Promise<any> {
  calls.push([action, payload]);
  switch (action) {
    case 'ai.state':
      return Promise.resolve({ conversations: [{ id: conv.id, title: conv.title, scope: 'all', createdAt: NOW, updatedAt: NOW, turns: conv.turns.length, lastQuestion: 'q', running: false }], running: [], mcp: { enabled: false, outdated: false, scriptPath: '/fake/mcp.mjs', dataDir: '/fake', execPath: '/fake/node', config: '{}', tools: [] } });
    case 'ai.conversation':
      return Promise.resolve(JSON.parse(JSON.stringify(conv)));
    case 'ai.workflow.step': {
      const s = conv.turns.find((x) => x.id === payload.turnId)!.workflow!.steps[payload.index];
      return Promise.resolve(s.action === 'collect'
        ? { action: 'collect.job.save', payload: { platforms: s.platforms, keywords: s.keywords } }
        : { action: 'monitor.save', payload: { platform: s.platform, kind: s.kind, query: s.query, intervalHours: s.intervalHours } });
    }
    case 'collect.job.save':
      return Promise.reject(Object.assign(new Error('方案 workbench-creator-hub 没有 action「collect.job.save」'), { code: 'NO_SUCH_ACTION' }));
    case 'monitor.save':
      return Promise.resolve({ id: 'mon-1' });
    case 'ai.workflow.mark': {
      const wf = conv.turns.find((x) => x.id === payload.turnId)!.workflow!;
      wf.stepStates[payload.index] = { state: payload.state, ...(payload.error ? { error: payload.error } : {}), ...(payload.resultId ? { resultId: payload.resultId } : {}) };
      return Promise.resolve(wf);
    }
    case 'ai.ask':
      return Promise.resolve({ conversationId: conv.id, turnId: 'turn-new', newConversation: false });
    default:
      return Promise.reject(new Error(`unexpected ${action}`));
  }
}

function makeCtx(page: PageId, query: Record<string, string> = {}): HubContext {
  return {
    boot: ref({ tasks: [{ id: 't-fail', type: 'works.read', platform: 'douyin', title: '读取抖音作品', state: 'failed', trigger: 'manual', createdAt: NOW, error: 'COOLING' }] } as any),
    platform: ref<PlatformScope>('all'),
    page: ref<PageId>(page),
    query: ref(query as any),
    reload: vi.fn(async () => {}),
    go: vi.fn(),
    setPlatform: vi.fn(),
    runTask: vi.fn() as any,
    cancelTask: vi.fn(async () => {}),
    toast: (kind, text) => { toasts.push([kind, text]); },
    confirm: vi.fn(async () => true),
    prompt: vi.fn(async () => null),
    on: () => () => {},
  };
}

function mountWith(comp: any, c: HubContext) {
  const Host = defineComponent({ setup: () => () => h(comp) });
  return mount(Host, { global: { provide: { [HUB_CTX as symbol]: c }, mocks: { $t: t }, stubs: { Teleport: true } }, attachTo: document.body });
}

beforeEach(() => {
  localStorage.clear();
  conv = { id: 'c1', title: '涨粉', scope: 'all', createdAt: NOW, updatedAt: NOW, turns: [turn(), JSON.parse(JSON.stringify(WF_TURN))] };
  calls = [];
  toasts = [];
  Object.assign(ai, { loaded: false, conversations: [], running: {}, current: null, currentId: 'c1', draft: '', mode: 'chat', taskId: '', mcp: null, sending: false, error: '' });
  __setHubSdkForTests({ invoke: fakeInvoke } as any);
});
afterEach(() => {
  __setHubSdkForTests(null);
  document.body.innerHTML = '';
});

describe('整页', () => {
  it('重新挂载时按 ai.state 恢复当前对话；答复里的未核实数字、用量「未提供」、推理与证据都展示', async () => {
    ctx = makeCtx('assistant');
    const w = mountWith(AssistantPage, ctx);
    await flushPromises();
    expect(calls.map((c) => c[0])).toContain('ai.state');
    const ans = w.find('[data-test="ai-answer"]');
    expect(ans.html()).toContain('<span class="cite">E1</span>');
    expect(ans.find('mark.unv').text()).toBe('未核实');
    expect(w.find('[data-test="ai-unverified"]').text()).toContain('99999');
    expect(w.find('[data-test="ai-usage"]').text()).toContain('未提供');
    expect(w.find('[data-test="ai-evidence"]').attributes('open')).toBeUndefined();
    expect(w.text()).toContain('先看粉丝趋势');
    w.unmount();
  });

  it('队列页带 task 跳来：预选诊断模式与任务、预填问题，但不自动发送', async () => {
    ctx = makeCtx('assistant', { task: 't-fail' });
    const w = mountWith(AssistantPage, ctx);
    await flushPromises();
    expect(ai.mode).toBe('diagnose');
    expect(ai.taskId).toBe('t-fail');
    expect(ai.draft).toContain('读取抖音作品');
    expect(calls.some((c) => c[0] === 'ai.ask')).toBe(false);
    expect((w.find('[data-test="ai-task"]').element as HTMLSelectElement).value).toBe('t-fail');
    w.unmount();
  });

  it('提问框：输入法拼写中按 Enter 不发；正常 Enter 带上模式与范围发出', async () => {
    ctx = makeCtx('assistant');
    const w = mountWith(AssistantPage, ctx);
    await flushPromises();
    const box = w.find('[data-test="ai-input"]');
    await box.setValue('播放最高的是哪条？');
    await box.trigger('compositionstart');
    await box.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(calls.some((c) => c[0] === 'ai.ask')).toBe(false);
    await box.trigger('compositionend');
    await box.trigger('keydown', { key: 'Enter', shiftKey: true });
    expect(calls.some((c) => c[0] === 'ai.ask')).toBe(false);
    await box.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    const askCall = calls.find((c) => c[0] === 'ai.ask')!;
    expect(askCall[1]).toMatchObject({ conversationId: 'c1', question: '播放最高的是哪条？', mode: 'chat', scope: 'all' });
    expect(ai.draft).toBe('');
    w.unmount();
  });
});

describe('工作流草稿卡片', () => {
  it('逐步确认：关键词采集功能区未就绪时写明原因、不算建成；监控步骤调 monitor.save 并标已创建', async () => {
    ctx = makeCtx('assistant');
    const w = mountWith(AssistantPage, ctx);
    await flushPromises();
    await w.find('[data-test="ai-wf-apply-0"]').trigger('click');
    await flushPromises();
    expect(calls.some((c) => c[0] === 'collect.job.save')).toBe(true);
    expect(conv.turns[1].workflow!.stepStates[0]).toMatchObject({ state: 'failed' });
    expect(conv.turns[1].workflow!.stepStates[0].error).toContain('还没就绪');
    expect(toasts.some(([k, txt]) => k === 'warn' && txt.includes('还没就绪'))).toBe(true);

    await w.find('[data-test="ai-wf-apply-1"]').trigger('click');
    await flushPromises();
    expect(calls.find((c) => c[0] === 'monitor.save')![1]).toEqual({ platform: 'bilibili', kind: 'keyword', query: '露营vlog', intervalHours: 6 });
    expect(conv.turns[1].workflow!.stepStates[1]).toMatchObject({ state: 'done', resultId: 'mon-1' });
    expect(ctx.reload).toHaveBeenCalled();
    // 没有任何一步是不经确认自动创建的
    expect(calls.filter((c) => c[0] === 'monitor.save' || c[0] === 'collect.job.save')).toHaveLength(2);
    w.unmount();
  });
});

describe('浮窗', () => {
  it('右下角按钮点开紧凑抽屉（遮罩类名以 -overlay 结尾，内置浏览器会让位）；在助手页时不显示', async () => {
    ctx = makeCtx('overview');
    const w = mountWith(AssistantFloat, ctx);
    await flushPromises();
    expect(w.find('[data-test="ai-drawer"]').exists()).toBe(false);
    await w.find('[data-test="ai-fab"]').trigger('click');
    await flushPromises();
    const drawer = w.find('[data-test="ai-drawer"]');
    expect(drawer.exists()).toBe(true);
    expect(drawer.classes().some((c) => c.endsWith('-overlay'))).toBe(true);
    expect(w.find('[data-test="ai-thread"]').exists()).toBe(true);
    await w.find('[data-test="ai-open-full"]').trigger('click');
    expect(ctx.go).toHaveBeenCalledWith('assistant');
    ctx.page.value = 'assistant';
    await flushPromises();
    expect(w.find('[data-test="ai-fab"]').exists()).toBe(false);
    w.unmount();
  });
});
