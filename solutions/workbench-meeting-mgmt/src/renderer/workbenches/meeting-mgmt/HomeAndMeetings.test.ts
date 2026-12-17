// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
const dialogConfirm = vi.hoisted(() => vi.fn(async (_o?: unknown) => true));
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: dialogConfirm, prompt: vi.fn(async () => '') }) }));
import { DOMWrapper, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmFollowup, MmHomeView, MmMeeting, MmTodo } from '../../../shared/meetingMgmt/types';
import HomeTab from './HomeTab.vue';
import MeetingDetail from './MeetingDetail.vue';
import PlanPanel from './PlanPanel.vue';
import SpeakerAssignDialog from './SpeakerAssignDialog.vue';
import MeetingsTab from './MeetingsTab.vue';
import MobileAccessCard from './MobileAccessCard.vue';
import PushFailedList from './PushFailedList.vue';
import { mmBoot, mmNav, mmViewState, resetMmSession } from './shared';
import { assistBus, resetAssistBus } from './assistBus';
import { clearPeopleCache, type MmMeetingDetail } from './meetingUi';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
function setup(handlers: Handlers) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action] ?? (action === 'mobile.status' ? () => ({ running: false }) : undefined);
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  return { calls, names: () => calls.map((c) => c[0]) };
}
/** 统一选人框（PersonSearchSelect）：聚焦打开下拉（Teleport 在 body 里），列出选项名 / 点选一项 */
async function openPicker(w: VueWrapper, dt: string): Promise<string[]> {
  await w.find(`[data-test="${dt}"]`).trigger('focus');
  await flushPromises();
  return [...document.body.querySelectorAll(`[data-test^="${dt}-opt-"] .mm-pss-pop__name`)].map((e) => e.textContent || '');
}
async function pickIn(w: VueWrapper, dt: string, value: string): Promise<void> {
  if (!document.body.querySelector(`[data-test="${dt}-list"]`)) await openPicker(w, dt);
  (document.body.querySelector(`[data-test="${dt}-opt-${value}"]`) as HTMLElement).click();
  await flushPromises();
}
function mountIt(component: any, props: Record<string, unknown> = {}) {
  const w = mount(component, { props, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
function bootAs(personId: string, name: string, isAdmin = false) {
  mmBoot.value = {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin, canCreateProject: isAdmin },
    org: { source: 'demo', deptCount: 6, peopleCount: 20 },
    settings: { adminIds: isAdmin ? [personId] : ['admin'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.5 } },
    wecomConnected: true, mobile: { running: false }, badges: { home: 7, meetings: 2, tasks: 3 },
  };
}
afterEach(() => {
  resetAssistBus();
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  // 2.2.0：首页的筛选 / 展开状态放在 mmViewState，用例之间清掉
  resetMmSession();
  vi.restoreAllMocks();
});

const todo = (id: string, type: MmTodo['type'], urgency: MmTodo['urgency'], group: MmTodo['group'] = 'meeting', scope: Partial<MmTodo> = {}): MmTodo => ({
  id, type, title: `T-${id}`, subtitle: `sub-${id}`, urgency, hint: urgency === 'urgent' ? '已等待 1 天' : undefined, link: { kind: group === 'task' ? 'task' : 'meeting', id: `obj-${id}` }, at: 1, group,
  projectId: 'p1', projectName: '数字化工厂一期', meetingId: 'm1', meetingTitle: '周例会', ...scope,
});
const follow = (id: string, type: MmFollowup['type'], urgency: MmFollowup['urgency'], over: Partial<MmFollowup> = {}): MmFollowup => ({
  id: `${type}:${id}`, type, title: `F-${id}`, subtitle: `等 周婷 处理 ${id}`, targets: [{ id: 'zt', name: '周婷' }], urgency, hint: '已等待 2 天', since: 1,
  link: { kind: type === 'speech_confirm' ? 'meeting' : type === 'plan_confirm' ? 'meeting_plan' : 'task', id: `obj-${id}` },
  projectId: 'p1', projectName: '数字化工厂一期', meetingId: 'm1', meetingTitle: '周例会', ...over,
});
function homeView(over: Partial<MmHomeView> = {}): MmHomeView {
  return {
    me: { person: { id: 'u1', name: '林晓', deptId: 'd1' }, isAdmin: true, canCreateProject: true }, greetingName: '林晓',
    counts: { todos: 4, dueToday: 1, overdue: 1, unread: 1 },
    todos: [todo('a', 'arbitrate', 'urgent', 'task'), todo('b', 'confirm_speech', 'today'), todo('c', 'review_minutes', 'today'), todo('d', 'accept_task', 'week', 'task')],
    myTasksThisWeek: [], projects: [], recentMeetings: [], followups: [], projectTree: [],
    notices: [{ id: 'n1', at: Date.now() - 600_000, to: 'u1', type: 'arbitration_result', title: '裁决结果', summary: '按异议调整', link: { kind: 'task', id: 'tk1' }, read: false }],
    ...over,
  };
}

describe('手机端卡片（右上角「手机端」弹出）', () => {
  it('管理员：开启服务 → 显示局域网地址和本人专属链接二维码；停止后二维码消失', async () => {
    bootAs('u1', '林晓', true);
    let running = false;
    const env = setup({
      'mobile.status': () => (running ? { running, url: 'http://192.168.1.10:8280' } : { running }),
      'mobile.start': () => { running = true; return { running, url: 'http://192.168.1.10:8280' }; },
      'mobile.stop': () => { running = false; return { running }; },
      'mobile.link': (p) => { expect(p).toEqual({}); return { url: 'http://192.168.1.10:8280/m?t=tok#/home' }; },
    });
    const w = mountIt(MobileAccessCard);
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-state"]').text()).toBe('未开启');
    expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(false);
    await w.find('[data-test="mm-mobile-start"]').trigger('click');
    await flushPromises();
    await vi.waitFor(() => expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(true));
    expect(w.find('[data-test="mm-mobile-url"]').text()).toBe('http://192.168.1.10:8280');
    expect(w.find('[data-test="mm-mobile-qr"]').attributes('src')).toMatch(/^data:image\/png;base64,/);
    expect(w.text()).toContain('这是 林晓 的专属链接');
    await w.find('[data-test="mm-mobile-stop"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(false);
    expect(env.names()).toEqual(['mobile.status', 'mobile.start', 'mobile.link', 'mobile.stop']);
  });

  it('普通成员：没有开关按钮；服务开着时照样能扫自己的二维码', async () => {
    bootAs('u2', '周婷');
    setup({ 'mobile.status': () => ({ running: false }) });
    const w = mountIt(MobileAccessCard);
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-start"]').exists()).toBe(false);
    expect(w.text()).toContain('请管理员点右上角「手机端」开启');
    bootAs('u2', '周婷');
    mmBoot.value!.mobile = { running: true, url: 'http://10.0.0.2:8280' };
    setup({ 'mobile.status': () => ({ running: true, url: 'http://10.0.0.2:8280' }), 'mobile.link': () => ({ url: 'http://10.0.0.2:8280/m?t=x' }) });
    const w2 = mountIt(MobileAccessCard);
    await flushPromises();
    await vi.waitFor(() => expect(w2.find('[data-test="mm-mobile-qr"]').exists()).toBe(true));
    expect(w2.find('[data-test="mm-mobile-stop"]').exists()).toBe(false);
  });

  it('首页横条模式（compact）：紧凑展示地址/操作按钮，点二维码可放大预览并支持关闭', async () => {
    bootAs('u1', '林晓', true);
    mmBoot.value!.mobile = { running: true, url: 'http://192.168.1.10:8280' };
    setup({
      'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280', publicBase: 'https://example.com/mm' }),
      'mobile.link': () => ({ url: 'http://192.168.1.10:8280/m?t=tok#/home' }),
    });
    const w = mountIt(MobileAccessCard, { compact: true });
    await flushPromises();
    await vi.waitFor(() => expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(true));
    expect(w.find('[data-test="mm-mobile"]').classes()).toContain('mm-mob--compact');
    expect(w.find('[data-test="mm-mobile-url"]').text()).toBe('http://192.168.1.10:8280');
    expect(w.find('[data-test="mm-mobile-public"]').text()).toContain('https://example.com/mm');
    await w.find('.mm-mob__qr-btn').trigger('click');
    expect(document.body.querySelector('.mm-mob-modal')).not.toBeNull();
    (document.body.querySelector('.mm-mob-modal__close') as HTMLElement).click();
    await flushPromises();
    expect(document.body.querySelector('.mm-mob-modal')).toBeNull();
  });

  it('2.12.2 自动外网地址：连上了 → 标明「自动获得」、二维码用外网链接、说明改成外网的；还在连 → 内网提示里说正在连，不再叫管理员去填地址；没有这项能力 → 照旧', async () => {
    const AUTO = 'https://mm.taituai.com/k3m9x2q7w1z8p4r6';
    bootAs('u1', '林晓', true);
    mmBoot.value!.mobile = { running: true, url: 'http://192.168.1.10:8280' };
    setup({
      'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280', lanOnly: false, publicBase: AUTO, auto: { state: 'online', url: AUTO, manual: false } }),
      'mobile.link': () => ({ url: `${AUTO}/m?t=tok#/home` }),
    });
    const w = mountIt(MobileAccessCard, { compact: true });
    await flushPromises();
    await vi.waitFor(() => expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(true));
    expect(w.find('[data-test="mm-mobile-public"]').text()).toContain('（自动获得）');
    expect(w.find('[data-test="mm-mobile-public"]').text()).toContain(AUTO);
    expect(w.find('.mm-mob__note').text()).toContain('自动连上泰途转发服务器');
    expect(w.find('[data-test="mm-mobile-lan"]').exists()).toBe(false);

    for (const compact of [true, false]) {
      setup({
        'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280', lanOnly: true, auto: { state: 'connecting', manual: false } }),
        'mobile.link': () => ({ url: 'http://192.168.1.10:8280/m?t=tok#/home' }),
      });
      const w2 = mountIt(MobileAccessCard, { compact });
      await flushPromises();
      const lan = w2.find('[data-test="mm-mobile-lan"]').text();
      expect(lan).toContain('正在自动连接外网地址');
      expect(lan).not.toContain('卡片跳转地址前缀');
      expect(w2.find('.mm-mob__note').text()).toContain('要在同一个网络');
    }

    setup({
      'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280', lanOnly: true }),
      'mobile.link': () => ({ url: 'http://192.168.1.10:8280/m?t=tok#/home' }),
    });
    const w3 = mountIt(MobileAccessCard, { compact: true });
    await flushPromises();
    expect(w3.find('[data-test="mm-mobile-lan"]').text()).toContain('卡片跳转地址前缀');
  });
});

describe('企微推送失败', () => {
  it('首页不再显示推送失败横幅（管理员也不显示）；失败记录在设置 · 企微里看', async () => {
    bootAs('u1', '林晓', true);
    mmBoot.value!.pushFailed = 3;
    setup({ 'home.get': () => homeView() });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-home-push-failed"]').exists()).toBe(false);
    expect(w.text()).not.toContain('企微通知没发出去');
  });

  it('失败记录列表：单条重发、全部重发，显示结果并刷新', async () => {
    bootAs('u1', '林晓', true);
    let left = [{ id: 'n1', at: 0, to: 'u2', toName: '周婷', type: 'task_done', title: '任务完成：A', error: '没有可用的卡片跳转地址', retryable: true }, { id: 'n2', at: 0, to: 'u3', toName: '赵磊', type: 'task_done', title: '任务完成：B', error: '接收人不在企微应用可见范围内', retryable: true }];
    const h = setup({
      'notice.push.failed': () => ({ total: left.length, items: left }),
      'notice.push.retry': (p) => { if (p.ids) { left = left.filter((x) => !p.ids.includes(x.id)); return { sent: 1, failed: 0 }; } return { sent: 0, failed: left.length }; },
      'boot': () => mmBoot.value,
    });
    const w = mountIt(PushFailedList);
    await flushPromises();
    expect(w.findAll('tbody tr')).toHaveLength(2);
    await w.find('[data-test="mm-push-retry-n1"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'notice.push.retry')?.[1]).toEqual({ ids: ['n1'] });
    expect(w.find('[data-test="mm-push-result"]').text()).toContain('重发成功 1 条，仍失败 0 条');
    expect(w.findAll('tbody tr')).toHaveLength(1);
    await w.find('[data-test="mm-push-retry-all"]').trigger('click');
    await flushPromises();
    expect(h.calls.filter((c) => c[0] === 'notice.push.retry').at(-1)?.[1]).toEqual({ all: true });
    expect(w.find('[data-test="mm-push-result"]').classes()).toContain('danger');
  });

  it('已读 / 过期的不能单条重发；清除失败记录先确认；可信 IP 提示带转发服务器的 IP', async () => {
    bootAs('u1', '林晓', true);
    let left = [{ id: 'n1', at: 0, to: 'u2', toName: '周婷', type: 'task_done', title: '任务完成：A', error: '发送失败', retryable: false }];
    const h = setup({
      'notice.push.failed': () => ({ total: left.length, items: left }),
      'notice.push.dismiss': () => { const cleared = left.length; left = []; return { cleared }; },
      'wecom.relay': () => ({ enabled: true, signedIn: true, ips: ['39.103.124.158'] }),
      'boot': () => mmBoot.value,
    });
    const w = mountIt(PushFailedList);
    await flushPromises();
    expect(w.find('[data-test="mm-push-retry-n1"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-push-retry-all"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-push-relay-ip"]').text()).toContain('39.103.124.158');
    dialogConfirm.mockClear();
    await w.find('[data-test="mm-push-dismiss"]').trigger('click');
    await flushPromises();
    expect(dialogConfirm).toHaveBeenCalledTimes(1);
    expect(h.names()).toContain('notice.push.dismiss');
    expect(w.findAll('tbody tr')).toHaveLength(0);
  });
});

describe('首页', () => {
  /** 选下拉（ScopeSelect 是原生 select） */
  // 2.3.0：项目 / 会议筛选是 FilterMenu 胶囊（点开按名称模糊搜索），选项浮层在 body 上
  async function choose(w: VueWrapper, dt: string, value: string): Promise<void> {
    await w.find(`[data-test="${dt}"]`).trigger('click');
    await flushPromises();
    (document.body.querySelector(`[data-test="${dt}-opt-${value || 'all'}"]`) as HTMLElement).click();
    await flushPromises();
  }
  /** 点开看选项（「全部」+「名称（件数）」），看完关上 */
  async function optionTexts(w: VueWrapper, dt: string): Promise<string[]> {
    await w.find(`[data-test="${dt}"]`).trigger('click');
    await flushPromises();
    const texts = [...document.body.querySelectorAll(`[data-test="${dt}-pop"] [role="option"]`)].map((o) => {
      const name = o.querySelector('span')?.textContent?.trim() ?? '';
      const n = o.querySelector('small')?.textContent?.trim();
      return n ? `${name}（${n}）` : name;
    });
    await w.find(`[data-test="${dt}"]`).trigger('click');
    await flushPromises();
    return texts;
  }
  /** 筛选没选（= 全部） */
  const isAll = (w: VueWrapper, dt: string) => !w.find(`[data-test="${dt}"]`).element.closest('.mm-fm')!.classList.contains('on');

  it('三个模块：待处理 / 待跟进 / 我的项目；没有通知栏、通知按钮、全部 / 会议 / 任务 / 项目胶囊；待处理按紧急程度分组，每条标出来自哪个模块', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView() });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(w.findAll('section.mm-card').map((x) => x.attributes('data-test'))).toEqual(['mm-home-todos', 'mm-home-followups', 'mm-home-projects']);
    expect(w.find('.mm-hello').exists()).toBe(false);
    expect(w.find('[data-test="mm-home-notices"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-notice-toggle"]').exists()).toBe(false);
    expect(w.find('.mm-chip').exists()).toBe(false);
    expect(w.find('[data-test^="mm-todo-filter-"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-todo-count"]').text()).toBe('4');
    const cats = () => w.findAll('[data-test="mm-home-todos"] .mm-cat').map((c) => c.attributes('data-test'));
    // 按紧急程度分（2026-12-05 用户定，和手机页一致）：紧急 → 今天 → 本周
    expect(cats()).toEqual(['mm-todo-cat-urgent', 'mm-todo-cat-today', 'mm-todo-cat-week']);
    expect(w.find('[data-test="mm-todo-cat-urgent"] .mm-cat__head').text()).toBe('紧急1');
    expect(w.find('[data-test="mm-todo-cat-today"] .mm-cat__head').text()).toBe('今天2');
    expect(w.find('[data-test="mm-todo-cat-week"] .mm-cat__head').text()).toBe('本周1');
    expect(w.find('[data-test="mm-todo-cat-urgent"]').classes()).toContain('urgent');
    expect(w.find('[data-test="mm-todo-cat-today"]').classes()).not.toContain('urgent');
    // 每条标出来自哪个模块
    expect(w.find('[data-test="mm-todo-module-a"]').text()).toBe('任务');
    expect(w.find('[data-test="mm-todo-module-b"]').text()).toBe('会议');
    expect(w.find('[data-test="mm-todo-module-d"]').text()).toBe('任务');
    expect(w.find('[data-test="mm-todo-a"]').classes()).toContain('urgent');
    expect(w.find('[data-test="mm-todo-d"]').exists()).toBe(true);
  });

  it('待处理按具体项目、会议筛选：只列有事项的、带件数；会议跟着项目走；换项目清掉不属于它的会议；清除回到全部', async () => {
    bootAs('u1', '林晓', true);
    const todos = [
      todo('a', 'arbitrate', 'urgent', 'task', { projectId: 'p1', projectName: '数字化工厂一期', meetingId: 'm1', meetingTitle: '周例会' }),
      todo('b', 'confirm_speech', 'today', 'meeting', { projectId: 'p1', projectName: '数字化工厂一期', meetingId: 'm2', meetingTitle: '启动会' }),
      todo('c', 'review_minutes', 'today', 'meeting', { projectId: 'p2', projectName: 'A2 量产导入', meetingId: 'm3', meetingTitle: '周例会' }),
      todo('d', 'review_report', 'week', 'project', { projectId: 'p2', projectName: 'A2 量产导入', meetingId: undefined, meetingTitle: undefined }),
    ];
    setup({ 'home.get': () => homeView({ todos }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(await optionTexts(w, 'mm-todo-scope-project')).toEqual(['全部', '数字化工厂一期（2）', 'A2 量产导入（2）']);
    // 没选项目时会议名带项目名（两个「周例会」分得清）
    expect(await optionTexts(w, 'mm-todo-scope-meeting')).toEqual(['全部', '周例会 · 数字化工厂一期（1）', '启动会 · 数字化工厂一期（1）', '周例会 · A2 量产导入（1）']);
    const shown = () => w.findAll('[data-test="mm-home-todos"] .mm-todo').map((x) => x.attributes('data-test')).sort();
    await choose(w, 'mm-todo-scope-project', 'p1');
    expect(shown()).toEqual(['mm-todo-a', 'mm-todo-b']);
    expect(w.find('[data-test="mm-todo-count"]').text()).toBe('2');
    expect(await optionTexts(w, 'mm-todo-scope-meeting')).toEqual(['全部', '周例会（1）', '启动会（1）']);
    await choose(w, 'mm-todo-scope-meeting', 'm2');
    expect(shown()).toEqual(['mm-todo-b']);
    // 换到 A2：启动会不在 A2 里 → 会议筛选清掉
    await choose(w, 'mm-todo-scope-project', 'p2');
    expect(isAll(w, 'mm-todo-scope-meeting')).toBe(true);
    expect(shown()).toEqual(['mm-todo-c', 'mm-todo-d']);
    // 选了会议时项目类待办（没有会议）不显示
    await choose(w, 'mm-todo-scope-meeting', 'm3');
    expect(shown()).toEqual(['mm-todo-c']);
    await w.find('[data-test="mm-todo-scope-clear"]').trigger('click');
    await flushPromises();
    expect(shown()).toHaveLength(4);
    expect(w.find('[data-test="mm-todo-scope-clear"]').exists()).toBe(false);
  });

  it('数据刷新后选中的项目没事项了：筛选自动回到全部，不会卡在空列表', async () => {
    bootAs('u1', '林晓', true);
    let todos = [todo('a', 'arbitrate', 'urgent', 'task', { projectId: 'p1', meetingId: 'm1' }), todo('b', 'accept_task', 'week', 'task', { projectId: 'p2', projectName: 'A2', meetingId: 'm2', meetingTitle: '复盘会' })];
    setup({ 'home.get': () => homeView({ todos }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    await choose(w, 'mm-todo-scope-project', 'p1');
    expect(w.findAll('[data-test="mm-home-todos"] .mm-todo').map((x) => x.attributes('data-test'))).toEqual(['mm-todo-a']);
    todos = [todos[1]!];
    await (w.vm as any).refresh();
    await flushPromises();
    expect(isAll(w, 'mm-todo-scope-project')).toBe(true);
    expect(w.findAll('[data-test="mm-home-todos"] .mm-todo').map((x) => x.attributes('data-test'))).toEqual(['mm-todo-b']);
    expect(w.find('[data-test="mm-todo-empty"]').exists()).toBe(false);
  });

  it('2.3.0 不折叠：一类再多也全列出；24 小时内新到的排在本类最前（新的在前）、标「新」，其余按等得久的在前', async () => {
    bootAs('u1', '林晓', true);
    const NOW = Date.now();
    const H = 3600_000;
    const at = { p: NOW - 120 * H, q: NOW - 72 * H, r: NOW - 2 * H, s: NOW - 0.5 * H, t: NOW - 48 * H } as Record<string, number>;
    const many = Object.keys(at).map((id) => ({ ...todo(id, 'confirm_speech', 'week'), at: at[id]! }));
    setup({ 'home.get': () => homeView({ todos: many }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    const items = () => w.findAll('[data-test="mm-todo-cat-week"] .mm-todo').map((x) => x.attributes('data-test'));
    expect(items()).toEqual(['mm-todo-s', 'mm-todo-r', 'mm-todo-p', 'mm-todo-q', 'mm-todo-t']);
    expect(w.find('[data-test="mm-todo-cat-more-week"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-todo-new-s"]').text()).toBe('新');
    expect(w.find('[data-test="mm-todo-new-r"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-todo-new-p"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-todo-s"]').classes()).toContain('fresh');
  });

  it('2.3.0 指标卡：待处理 / 今天到期 / 已逾期 / 待跟进 / 进行中的项目；点了去对应的地方；待处理和待跟进左右并排', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView({ followups: [follow('x', 'accept_task', 'week')] }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    const n = (k: string) => w.find(`[data-test="mm-kpi-${k}-n"]`).text();
    expect(['todos', 'due', 'overdue', 'follow', 'projects'].map(n)).toEqual(['4', '1', '1', '1', '0']);
    expect(w.find('[data-test="mm-kpi-todos"]').text()).toContain('紧急 1 项');
    expect(w.find('[data-test="mm-kpi-overdue"]').classes()).toContain('bad');
    // 待处理 | 待跟进 在同一个并排容器里（宽屏两列）
    expect(w.find('.mm-home__duo [data-test="mm-home-todos"]').exists()).toBe(true);
    expect(w.find('.mm-home__duo [data-test="mm-home-followups"]').exists()).toBe(true);
    // 今天到期 / 已逾期 → 任务页「我接收的」
    mmViewState<string>('tasks.view', () => 'received').value = 'all';
    await w.find('[data-test="mm-kpi-overdue"]').trigger('click');
    expect(mmNav.value.tab).toBe('tasks');
    expect(mmViewState<string>('tasks.view', () => 'received').value).toBe('received');
    await w.find('[data-test="mm-kpi-projects"]').trigger('click');
    expect(mmNav.value.tab).toBe('projects');
  });

  it('点待办直接去处理：页签跳到对象所在页', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView() });
    const w = mountIt(HomeTab);
    await flushPromises();
    await w.find('[data-test="mm-todo-b"] button').trigger('click');
    expect(mmNav.value.tab).toBe('meetings');
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'obj-b' });
  });

  it('待跟进：按类型分组（有紧急的在前）、写清等谁；催过的显示次数和谁催的；点事项去对象页', async () => {
    bootAs('u1', '林晓', true);
    const followups = [
      follow('x', 'accept_task', 'week'),
      follow('y', 'task_overdue', 'urgent', { hint: '逾期 3 天' }),
      follow('z', 'speech_confirm', 'today', { nudge: { at: Date.now() - 2 * 3_600_000, byName: '林晓', count: 2 } }),
    ];
    setup({ 'home.get': () => homeView({ followups }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-follow-count"]').text()).toBe('3');
    expect(w.findAll('[data-test="mm-home-followups"] .mm-cat').map((c) => c.attributes('data-test'))).toEqual(['mm-follow-cat-task_overdue', 'mm-follow-cat-speech_confirm', 'mm-follow-cat-accept_task']);
    expect(w.find('[data-test="mm-follow-cat-task_overdue"] .mm-cat__head').text()).toBe('任务逾期1');
    expect(w.find('[data-test="mm-follow-cat-speech_confirm"] .mm-cat__head').text()).toBe('等确认发言1');
    const y = w.find('[data-test="mm-follow-task_overdue:y"]');
    expect(y.text()).toContain('等 周婷 处理 y');
    expect(y.text()).toContain('逾期 3 天');
    expect(y.find('[data-test="mm-follow-nudge-task_overdue:y"]').classes()).toContain('primary');
    expect(w.find('[data-test="mm-follow-nudged-speech_confirm:z"]').text()).toContain('已催办 2 次');
    expect(w.find('[data-test="mm-follow-nudged-speech_confirm:z"]').text()).toContain('林晓');
    expect(w.find('[data-test="mm-follow-nudged-accept_task:x"]').exists()).toBe(false);
    await w.find('[data-test="mm-follow-accept_task:x"]').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 'obj-x' });
  });

  /** 催办确认弹窗（Teleport 到 body） */
  const nudgeDlg = (): DOMWrapper<HTMLElement> | null => {
    const el = document.body.querySelector('[data-test="mm-nudge-dialog"]') as HTMLElement | null;
    return el ? new DOMWrapper(el) : null;
  };
  const DRAFT = (id: string) => ({ followupId: id, facts: ['已过截止日 12 天还没接收'], reason: '已过截止日 12 天仍未接收，存在逾期风险。', message: '周婷你好，这条任务麻烦抽空接收一下。' });

  it('催办（2.4.2）：先弹确认窗，AI 按这件事起草的话放在输入框里、可以改；点「催一下」才发 followup.nudge（带改过的话、不顺带打开对象页）→ 提示已催谁 → 重新拉首页；冷却中按钮置灰写「已催办」并说多久后能再催', async () => {
    bootAs('u1', '林晓', true);
    let nudged = false;
    const later = Date.now() + 45 * 60_000;
    const { calls } = setup({
      'home.get': () => homeView({ followups: [follow('x', 'accept_task', 'week', nudged ? { nudge: { at: Date.now(), byName: '林晓', count: 1 }, nextNudgeAt: later } : {})] }),
      'assist.followup.draft': (p) => DRAFT(p.id),
      'followup.nudge': () => { nudged = true; return { ok: true, sent: 1, nextNudgeAt: later }; },
    });
    const w = mountIt(HomeTab);
    await flushPromises();
    const btn = () => w.find('[data-test="mm-follow-nudge-accept_task:x"]');
    expect(btn().text()).toBe('催办');
    expect(btn().attributes('title')).toContain('周婷');
    await btn().trigger('click');
    await flushPromises();
    // 还没发：先弹窗、AI 先起草
    expect(calls.filter(([a]) => a === 'followup.nudge')).toEqual([]);
    expect(calls.filter(([a]) => a === 'assist.followup.draft')).toEqual([['assist.followup.draft', { id: 'accept_task:x' }]]);
    const d = nudgeDlg()!;
    expect(d).not.toBeNull();
    expect(d.attributes('aria-modal')).toBe('true');
    expect(d.text()).toContain('F-x');
    expect(d.text()).toContain('周婷');
    expect(d.find('[data-test="mm-nudge-facts"]').text()).toContain('已过截止日 12 天还没接收');
    expect(d.find('[data-test="mm-nudge-reason"]').text()).toBe('已过截止日 12 天仍未接收，存在逾期风险。');
    const msg = d.find('[data-test="mm-nudge-msg"]');
    expect((msg.element as HTMLTextAreaElement).value).toBe('周婷你好，这条任务麻烦抽空接收一下。');
    await msg.setValue('周婷你好，今天下班前接收一下，谢谢。');
    await d.find('[data-test="mm-nudge-send"]').trigger('click');
    await flushPromises();
    expect(calls.filter(([a]) => a === 'followup.nudge')).toEqual([['followup.nudge', { id: 'accept_task:x', note: '周婷你好，今天下班前接收一下，谢谢。' }]]);
    expect(nudgeDlg()).toBeNull();
    expect(mmNav.value.link).toBeUndefined();
    expect(calls.filter(([a]) => a === 'home.get')).toHaveLength(2);
    expect(w.find('[data-test="mm-follow-done"]').text()).toContain('已催办 周婷');
    expect(btn().text()).toBe('已催办');
    expect(btn().attributes('disabled')).toBeDefined();
    expect(btn().attributes('title')).toMatch(/45 分钟后可以再催|44 分钟后可以再催/);
    // 置灰时点了也不弹、不发
    await btn().trigger('click');
    await flushPromises();
    expect(nudgeDlg()).toBeNull();
    expect(calls.filter(([a]) => a === 'followup.nudge')).toHaveLength(1);
    expect(calls.filter(([a]) => a === 'assist.followup.draft')).toHaveLength(1);
    expect(w.find('[data-test="mm-follow-nudged-accept_task:x"]').text()).toContain('已催办 1 次');
    // 首页不再有「AI 看看哪些要催」
    expect(w.text()).not.toContain('AI 看看哪些要催');
    expect(w.find('[data-test="mm-assist-risk-run"]').exists()).toBe(false);
  });

  it('催办弹窗：起草时输入框和「催一下」先不让点；取消 / Esc / 点遮罩都不发；AI 起草失败就说明原因、留空让人自己写，照样能发', async () => {
    bootAs('u1', '林晓', true);
    let release: (v: unknown) => void = () => {};
    let draftFails = false;
    const { calls } = setup({
      'home.get': () => homeView({ followups: [follow('x', 'speech_confirm', 'week')] }),
      'assist.followup.draft': (p) => (draftFails ? Promise.reject(new Error('这件事已经处理完或不归你跟进了，刷新看看')) : new Promise((r) => { release = () => r(DRAFT(p.id)); })),
      'followup.nudge': () => ({ ok: true, sent: 1 }),
    });
    const w = mountIt(HomeTab);
    await flushPromises();
    const open = async () => { await w.find('[data-test="mm-follow-nudge-speech_confirm:x"]').trigger('click'); await flushPromises(); };
    await open();
    let d = nudgeDlg()!;
    expect(d.find('[data-test="mm-nudge-busy"]').exists()).toBe(true);
    expect(d.find('[data-test="mm-nudge-msg"]').attributes('disabled')).toBeDefined();
    expect(d.find('[data-test="mm-nudge-send"]').attributes('disabled')).toBeDefined();
    release(null);
    await flushPromises();
    expect(d.find('[data-test="mm-nudge-busy"]').exists()).toBe(false);
    expect(d.find('[data-test="mm-nudge-send"]').attributes('disabled')).toBeUndefined();
    await d.find('[data-test="mm-nudge-cancel"]').trigger('click');
    await flushPromises();
    expect(nudgeDlg()).toBeNull();
    // Esc
    await open();
    release(null);
    await flushPromises();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(nudgeDlg()).toBeNull();
    // 在输入框里按下、拖到遮罩上松手（拖选文字）：不关，改过的话还在
    await open();
    release(null);
    await flushPromises();
    await nudgeDlg()!.find('[data-test="mm-nudge-msg"]').setValue('我自己改的话');
    await nudgeDlg()!.find('[data-test="mm-nudge-msg"]').trigger('mousedown');
    await nudgeDlg()!.trigger('mouseup');
    await nudgeDlg()!.trigger('click');
    await flushPromises();
    expect(nudgeDlg()).not.toBeNull();
    expect((nudgeDlg()!.find('[data-test="mm-nudge-msg"]').element as HTMLTextAreaElement).value).toBe('我自己改的话');
    // 在遮罩上按下、松开 = 点遮罩：关
    await nudgeDlg()!.trigger('mousedown');
    await nudgeDlg()!.trigger('mouseup');
    await flushPromises();
    expect(nudgeDlg()).toBeNull();
    expect(calls.filter(([a]) => a === 'followup.nudge')).toEqual([]);
    // 起草失败：说明原因，输入框留空、能写，写了照样发
    draftFails = true;
    await open();
    d = nudgeDlg()!;
    expect(d.find('[data-test="mm-nudge-draft-error"]').text()).toContain('已经处理完');
    const msg = d.find('[data-test="mm-nudge-msg"]');
    expect((msg.element as HTMLTextAreaElement).value).toBe('');
    expect(msg.attributes('disabled')).toBeUndefined();
    await msg.setValue('  请确认一下发言  ');
    await d.find('[data-test="mm-nudge-send"]').trigger('click');
    await flushPromises();
    expect(calls.filter(([a]) => a === 'followup.nudge')).toEqual([['followup.nudge', { id: 'speech_confirm:x', note: '请确认一下发言' }]]);
  });

  it('催办失败（比如对方刚处理完）：原因写在弹窗里，弹窗不关、改过的话不丢，不显示成功提示', async () => {
    bootAs('u1', '林晓', true);
    setup({
      'home.get': () => homeView({ followups: [follow('x', 'plan_confirm', 'week')] }),
      'assist.followup.draft': (p) => DRAFT(p.id),
      'followup.nudge': () => { throw new Error('这件事已经处理完或不归你跟进了，刷新看看'); },
    });
    const w = mountIt(HomeTab);
    await flushPromises();
    await w.find('[data-test="mm-follow-nudge-plan_confirm:x"]').trigger('click');
    await flushPromises();
    const d = nudgeDlg()!;
    await d.find('[data-test="mm-nudge-msg"]').setValue('改过的话');
    await d.find('[data-test="mm-nudge-send"]').trigger('click');
    await flushPromises();
    expect(nudgeDlg()).not.toBeNull();
    expect(d.find('[data-test="mm-nudge-error"]').text()).toContain('已经处理完');
    expect((d.find('[data-test="mm-nudge-msg"]').element as HTMLTextAreaElement).value).toBe('改过的话');
    expect(w.find('[data-test="mm-follow-done"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-follow-nudge-plan_confirm:x"]').attributes('disabled')).toBeUndefined();
  });

  it('2.4.2：待处理、待跟进的筛选都在标题行最右边（和标题同一行），不再单独占一行', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView({ followups: [follow('x', 'accept_task', 'week')] }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    for (const [card, scope] of [['mm-home-todos', 'mm-todo-scope'], ['mm-home-followups', 'mm-follow-scope']] as const) {
      const head = w.find(`[data-test="${card}"] > header.mm-card__head`);
      expect(head.classes()).not.toContain('mm-card__head--col');
      const kids = [...head.element.children] as HTMLElement[];
      expect(kids.map((k) => k.className)).toEqual(['mm-card__title', 'mm-card__bar']);
      expect(kids[1]!.querySelector(`[data-test="${scope}"]`)).not.toBeNull();
    }
  });

  it('待跟进也能按项目筛选，和待处理的筛选互不影响', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView({ followups: [follow('x', 'accept_task', 'week'), follow('y', 'accept_task', 'week', { projectId: 'p2', projectName: 'A2', meetingId: 'm9', meetingTitle: '复盘会' })] }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    await choose(w, 'mm-follow-scope-project', 'p2');
    expect(w.findAll('[data-test="mm-home-followups"] .mm-todo').map((x) => x.attributes('data-test'))).toEqual(['mm-follow-accept_task:y']);
    expect(w.findAll('[data-test="mm-home-todos"] .mm-todo')).toHaveLength(4);
    await choose(w, 'mm-follow-scope-project', 'p1');
    await choose(w, 'mm-follow-scope-meeting', 'm1');
    expect(w.findAll('[data-test="mm-home-followups"] .mm-todo').map((x) => x.attributes('data-test'))).toEqual(['mm-follow-accept_task:x']);
  });

  it('没内容：三个模块各一行提示', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView({ todos: [], notices: [], followups: [], projectTree: [], counts: { todos: 0, dueToday: 0, overdue: 0, unread: 0 } }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-todo-empty"]').text()).toContain('暂无待办');
    expect(w.find('[data-test="mm-follow-empty"]').text()).toContain('没有要跟进的事');
    expect(w.find('[data-test="mm-home-projects"]').text()).toContain('还没有参与的项目');
  });

  it('服务端还没给新字段（旧数据）：不报错，三块都按空显示', async () => {
    bootAs('u1', '林晓', true);
    const old = homeView() as any;
    delete old.followups;
    delete old.projectTree;
    setup({ 'home.get': () => old });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-follow-empty"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-home-projects"]').text()).toContain('还没有参与的项目');
  });

  it('我的项目（2.2.0）：每个项目一行，默认不嵌会议 / 进展；点「展开」才出颜色说明 + 会议 / 进展两栏（没有会议：会议栏说明、进展栏是项目概况）', async () => {
    bootAs('u1', '林晓', true);
    const projectTree = [{ id: 'p1', name: '数字化工厂一期', status: 'active', ownerName: '林晓', isOwner: true, done: 1, total: 2, overdue: 0, note: '1 场会议', meetings: [], otherTasks: [] }] as any;
    setup({ 'home.get': () => homeView({ projectTree }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    const row = w.find('[data-test="mm-home-project-p1"]');
    expect(row.text()).toContain('数字化工厂一期');
    expect(row.text()).toContain('1/2');
    // 默认：没有第三层
    expect(w.find('[data-test="mm-pcols"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-pcol-meetings-empty"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-tree-legend"]').exists()).toBe(false);
    // 展开：单项目两栏（不再重复一栏项目列表）
    await w.find('[data-test="mm-home-project-expand-p1"]').trigger('click');
    expect(w.find('[data-test="mm-tree-legend"]').text()).toBe('已完成进行中等人处理逾期 / 失败');
    expect(w.find('[data-test="mm-pcol-p-p1"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-pcol-meetings-empty"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-pcol-progress"]').text()).toContain('项目负责人');
    expect(w.find('[data-test="mm-home-project-expand-p1"]').text()).toContain('收起');
    // 打开项目 = 去项目页签打开这个项目
    await w.find('[data-test="mm-home-project-open-p1"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'projects', link: { kind: 'project', id: 'p1' } });
  });

  it('上报身份胶囊角色', async () => {
    bootAs('u1', '林晓', true);
    setup({ 'home.get': () => homeView({ projects: [{ id: 'p1', name: 'A2', status: 'active', done: 1, total: 3, overdue: 0, ownerName: '林晓' }] }) });
    const w = mountIt(HomeTab);
    await flushPromises();
    expect(w.emitted('role')?.at(-1)).toEqual(['项目负责人']);
  });
});

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '数字化工厂周例会', time: new Date(2026, 10, 9, 14).getTime(), source: 'zoom', hostId: 'u1', attendeeIds: ['u1', 'u2'],
    createdBy: 'u1', createdAt: 0, status: 'pending_review', files: [{ id: 'f', name: 'a.m4a', kind: 'audio', size: 1, path: '/x', uploadedAt: 0 }],
    speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }],
    segments: [{ id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '先上质量追溯' }, { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '接口文档本周五前给到' }],
    topics: [{ id: 't1', title: 'MES 二期上线范围', segmentIds: ['a', 'b'] }],
    decisions: [{ id: 'x1', text: '质量追溯二期上线', segmentIds: ['a'] }], summaryLines: [],
    confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }], taskIds: [], durationSec: 52 * 60, ...over,
  };
}
function detailOf(m: MmMeeting, my: Partial<MmMeetingDetail['my']> = {}): MmMeetingDetail {
  return {
    meeting: m, projectName: '数字化工厂一期', projectStatus: 'active',
    names: { u1: { name: '李娜', deptName: '运营中心' }, u2: { name: '赵磊', deptName: '研发部' } },
    my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [], ...my },
    confirm: { done: m.confirmations.filter((c) => c.status === 'confirmed').length, total: m.confirmations.length }, tasks: [],
  };
}

describe('会议详情', () => {
  it('正在改执行方案（任务负责人、方案待确认）：通知会议页腾宽度；登记为会议助手的「方案」宿主；切走都恢复', async () => {
    bootAs('u1', '李娜');
    const plan = { items: [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' }], summary: '概述', generatedAt: 1, ownerIds: ['u1'] };
    setup({
      'meeting.get': () => detailOf(meeting({ status: 'plan_confirm', plan } as any), { isPlanOwner: true }),
      'people.list': () => ({ depts: [{ id: 'd1', name: '研发部', leaderIds: ['u1'] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }] }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-dtab-plan"]').trigger('click');
    await flushPromises();
    expect(w.emitted('wide')!.at(-1)).toEqual([true]);
    // 2.5.0：方案面板不再左右排（对话在右侧会议助手），没有吸顶页签这一说
    expect(w.classes()).not.toContain('mm-dt--tabs-stuck');
    expect(w.find('[data-test="mm-plan-side"]').exists()).toBe(false);
    expect(assistBus.plan?.meetingId).toBe('m1');
    expect(assistBus.plan?.draft().items.map((x) => x.title)).toEqual(['设备清单']);
    await w.find('[data-test="mm-dtab-minutes"]').trigger('click');
    await flushPromises();
    expect(w.emitted('wide')!.at(-1)).toEqual([false]);
    expect(assistBus.plan).toBe(null);
    expect(assistBus.meeting?.meetingId).toBe('m1');
  });

  it('方案待确认 · 任务负责人：没有「请确认执行方案」横幅（纪要、方案两个阶段都没有）；打开会议落在当前阶段「方案」（2.2.0 阶段条是唯一的二级导航），会议列表不被收起', async () => {
    bootAs('u1', '李娜');
    const plan = { items: [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' }], summary: '概述', generatedAt: 1, ownerIds: ['u1'] };
    setup({
      'meeting.get': () => detailOf(meeting({ status: 'plan_confirm', plan } as any), { isPlanOwner: true, isHost: true }),
      'people.list': () => ({ depts: [{ id: 'd1', name: '研发部', leaderIds: ['u1'] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }] }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-dtab-plan"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-dtab-minutes"]').classes()).not.toContain('on');
    expect((w.emitted('wide') ?? []).every((x) => x[0] === false)).toBe(true);
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-action-goPlan"]').exists()).toBe(false);
    expect(w.text()).not.toContain('请确认执行方案');
    await w.find('[data-test="mm-dtab-plan"]').trigger('click');
    await flushPromises();
    expect(w.findComponent(PlanPanel).exists()).toBe(true);
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(w.text()).not.toContain('请确认执行方案');
  });

  it('方案待确认 · 其他人：照旧看到「等待任务负责人确认方案」；待指定 · 主持人：没有提示条（2.6.0「删除篮框」），说明在指定栏', async () => {
    bootAs('u2', '赵磊');
    const plan = { items: [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' }], summary: '概述', generatedAt: 1, ownerIds: ['u1'] };
    const people = () => ({ depts: [{ id: 'd1', name: '研发部', leaderIds: ['u1'] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }] });
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'plan_confirm', plan } as any), { isPlanOwner: false }), 'people.list': people });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('等待任务负责人 李娜 确认方案');
    expect(w.find('[data-test="mm-dtab-plan"]').classes()).toContain('on');

    setup({ 'meeting.get': () => detailOf(meeting({ status: 'pending_owner', plan: { ...plan, ownerIds: [] } } as any), { isHost: true }), 'people.list': people });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    // 2.5.1 说明挪进「指定任务负责人」那一栏；2.6.0 提示条整个去掉
    expect(w2.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(w2.text()).not.toContain('执行方案已生成，请指定任务负责人');
    expect(w2.find('[data-test="mm-plan-owner"] [data-test="mm-plan-owner-desc"]').text()).toContain('确认后自动按部门下发给各部门负责人');
    // 2.6.0（「这个拆解的任务应该也能修改」）：主持人这时就能改任务清单；没有「确认方案并下发」（要等任务负责人）
    expect(w2.find('[data-test="mm-plan-edit-toggle"]').exists()).toBe(true);
    expect(w2.find('[data-test="mm-plan-confirm"]').exists()).toBe(false);
    await w2.find('[data-test="mm-plan-edit-toggle"]').trigger('click');
    await flushPromises();
    expect(w2.find('[data-test="mm-plan-dock"]').exists()).toBe(true);
    expect(w2.find('[data-test="mm-plan-add"]').exists()).toBe(true);
    await w2.find('[data-test="mm-plan-edit-toggle"]').trigger('click');
    await flushPromises();
    // 默认就在「方案」阶段；先去看纪要：2.5.1 起回看别的环节没有底部操作条（不再常驻「去指定」），点回「方案」
    expect(w2.find('[data-test="mm-dtab-plan"]').classes()).toContain('on');
    await w2.find('[data-test="mm-dtab-minutes"]').trigger('click');
    await flushPromises();
    expect(w2.find('[data-test="mm-meeting-dock"]').exists()).toBe(false);
    await w2.find('[data-test="mm-dtab-plan"]').trigger('click');
    await flushPromises();
    expect(w2.find('[data-test="mm-dtab-plan"]').classes()).toContain('on');
  });

  it('不能改方案的人（不是任务负责人 / 方案已下发）看执行方案：不要求腾宽度', async () => {
    bootAs('u2', '赵磊');
    const plan = { items: [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' }], summary: '概述', generatedAt: 1, ownerIds: ['u1'] };
    setup({
      'meeting.get': () => detailOf(meeting({ status: 'plan_confirm', plan } as any), { isPlanOwner: false }),
      'people.list': () => ({ depts: [{ id: 'd1', name: '研发部', leaderIds: ['u1'] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }] }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-dtab-plan"]').trigger('click');
    await flushPromises();
    expect((w.emitted('wide') ?? []).every((x) => x[0] === false)).toBe(true);
  });

  it('主持人终审：不放横幅（2.4.1），底部「审核通过」；进度条停在终审；悬停段落可退回', async () => {
    bootAs('u1', '李娜');
    let current = detailOf(meeting(), { isHost: true, isSpeaker: true, myLabels: ['S1'] });
    const h = setup({ 'meeting.get': () => current, 'meeting.review.approve': () => { current = detailOf(meeting({ status: 'finalized' }), { isHost: true }); return { ok: true }; } });
    dialogConfirm.mockResolvedValue(true);
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-dock"] [data-test="mm-action-approve"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-step-review"]').classes()).toContain('cur');
    expect(w.find('[data-test="mm-step-confirm"]').classes()).toContain('done');
    // 2.4.1：纪要里的议题默认全部收起，点开才看到段落
    expect(w.find('[data-test="mm-topic-t1"]').classes()).not.toContain('open');
    expect(w.find('[data-test="mm-seg-return-b"]').exists()).toBe(false);
    await w.find('[data-test="mm-topic-t1"] .mm-topic__head').trigger('click');
    expect(w.find('[data-test="mm-seg-return-b"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-modify-a"]').exists()).toBe(true);
    expect(w.emitted('role')?.at(-1)).toEqual(['主持人']);
    await w.find('[data-test="mm-action-approve"]').trigger('click');
    await flushPromises();
    expect(h.names()).toContain('meeting.review.approve');
    expect(w.find('[data-test="mm-action-generate"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-action-none"]').exists()).toBe(true);
  });

  it('别处改了这场会议（手机上确认发言）：详情自动刷新，确认进度跟着变；别的会议的变更不刷', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      bootAs('u1', '李娜');
      const base = meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }] });
      let current = detailOf(base, { isHost: true, isSpeaker: true, myLabels: ['S1'] });
      const h = setup({ 'meeting.get': () => current });
      let emitEv: (ev: any) => void = () => {};
      (window as any).electronAPI.workbenches.meetingMgmt.onEvent = (cb: (ev: any) => void) => { emitEv = cb; return () => {}; };
      const w = mountIt(MeetingDetail, { meetingId: 'm1' });
      await flushPromises();
      // 2.6.0：已确认本人发言不放提示条（用户截图「删除」）；进度在环节条「发言确认 1/2」
      expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
      expect(w.find('[data-test="mm-dtab-confirm"]').text()).toContain('1/2');
      const gets = () => h.names().filter((x) => x === 'meeting.get').length;
      const before = gets();
      emitEv({ type: 'changed', scope: 'meeting', id: 'other' });
      await vi.advanceTimersByTimeAsync(400);
      expect(gets()).toBe(before);
      current = detailOf(meeting({ status: 'pending_review', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed', confirmedAt: 1 }] }), { isHost: true, isSpeaker: true, myLabels: ['S1'] });
      emitEv({ type: 'changed', scope: 'meeting', id: 'm1' });
      emitEv({ type: 'changed', scope: 'meeting', id: 'm1' });
      await vi.advanceTimersByTimeAsync(400);
      await flushPromises();
      expect(gets()).toBe(before + 1); // 连着两个事件合成一次
      expect(w.find('[data-test="mm-step-review"]').classes()).toContain('cur');
      expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false); // 终审这一步不放横幅（2.4.1）
    } finally { vi.useRealTimers(); }
  });

  it('主持人逐段改发言人：改给另一位发言人 / 改给本场没出现的员工；更正发言人在提示条按钮的弹窗里', async () => {
    bootAs('u1', '李娜');
    clearPeopleCache();
    const m = meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }] });
    const h = setup({
      'meeting.get': () => detailOf(m, { isHost: true, isSpeaker: true, myLabels: ['S1'] }),
      'people.list': () => ({ depts: [{ id: 'd1', name: '运营中心', leaderIds: [] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }, { id: 'u3', name: '孙浩', deptId: 'd1' }] }),
      'meeting.segment.speaker': () => ({ ok: true }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    // 更正发言人不再内嵌在纪要里，收在提示条右侧按钮的弹窗里
    expect(w.find('[data-test="mm-speaker-assign"]').exists()).toBe(false);
    await w.find('[data-test="mm-action-openSpeakers"]').trigger('click');
    await flushPromises();
    expect(w.findComponent(SpeakerAssignDialog).exists()).toBe(true);
    const dlg = new DOMWrapper(document.body.querySelector('[data-test="mm-speaker-dialog"]') as HTMLElement);
    expect(dlg.find('h3').text()).toBe('更正发言人');
    expect(dlg.find('[data-test="mm-speaker-S1"]').exists()).toBe(true);
    await dlg.find('[data-test="mm-speaker-dialog-close"]').trigger('click');
    await flushPromises();
    // 段 a 改给 S2
    await w.find('[data-test="mm-seg-move-a"]').trigger('click');
    await flushPromises();
    // 本场发言人之后多了两个非员工选项（外部人员 / 无效杂音），再是其他员工
    expect(await openPicker(w, 'mm-seg-speaker-pick-a')).toEqual(['李娜（S1）', '赵磊（S2）', '新的外部人员（客户 / 嘉宾）…', '无效 / 杂音', '孙浩']);
    expect(w.find('[data-test="mm-seg-speaker-save-a"]').attributes('disabled')).toBeDefined(); // 没改不让存
    await pickIn(w, 'mm-seg-speaker-pick-a', 'label:S2');
    await w.find('[data-test="mm-seg-speaker-save-a"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.segment.speaker')?.[1]).toEqual({ id: 'm1', segmentId: 'a', label: 'S2' });
    // 段 b 改给孙浩（本场没有他的标签）
    await w.find('[data-test="mm-seg-move-b"]').trigger('click');
    await flushPromises();
    await pickIn(w, 'mm-seg-speaker-pick-b', 'u3');
    await w.find('[data-test="mm-seg-speaker-save-b"]').trigger('click');
    await flushPromises();
    expect(h.calls.filter((c) => c[0] === 'meeting.segment.speaker').at(-1)?.[1]).toEqual({ id: 'm1', segmentId: 'b', personId: 'u3' });
  });

  it('待确认：主持人能补全任意段的文字；发言人确认过也能补全本人的段、不能改别人的', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }] });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true, isSpeaker: true, myLabels: ['S1'] }), 'meeting.segment.edit': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-seg-modify-a"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-modify-b"]').exists()).toBe(true); // 别人的段（主持人）
    await w.find('[data-test="mm-seg-modify-b"]').trigger('click');
    await flushPromises();
    await w.find('textarea').setValue('主持人补全的一句话');
    const save = w.findAll('button').find((x) => x.text() === '保存')!;
    await save.trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.segment.edit')?.[1]).toEqual({ id: 'm1', segmentId: 'b', text: '主持人补全的一句话' });
    w.unmount();
    // 非主持人、已确认：本人段还能改，别人的不行
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(m, { isHost: false, isSpeaker: true, myLabels: ['S1'] }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w2.find('[data-test="mm-seg-modify-a"]').exists()).toBe(true);
    expect(w2.find('[data-test="mm-seg-modify-b"]').exists()).toBe(false);
  });

  it('纪要卡片只显示摘要（不列决议）；主持人定稿前改摘要（不动决议）；AI 重新整理点了就跑；非主持人和定稿后没有入口', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ summaryLines: ['S2 本周五前给接口文档'] });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }), 'meeting.minutes.save': () => ({ ok: true }), 'meeting.minutes.reorganize': () => ({ note: '' }) });
    const confirmSpy = dialogConfirm.mockResolvedValue(false);
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const card = w.find('[data-test="mm-decisions"]');
    // 2.3.0：摘要在「会议纪要」框里（和议题一个整体），小标题就叫「摘要」
    expect(w.find('[data-test="mm-minutes-box"] [data-test="mm-decisions"]').exists()).toBe(true);
    expect(card.text()).toContain('摘要（草稿）');
    expect(card.text()).not.toContain('AI 识别的决议事项');
    expect(card.find('.mm-decisions').exists()).toBe(false);
    await w.find('[data-test="mm-minutes-edit"]').trigger('click');
    expect(w.find('[data-test^="mm-decision-input-"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-decision-add"]').exists()).toBe(false);
    await w.find('[data-test="mm-summary-input-0"]').setValue('赵磊本周五前给接口文档');
    await w.find('[data-test="mm-minutes-save"]').trigger('click');
    await flushPromises();
    // 只带摘要：主进程就不动决议
    expect(h.calls.find((c) => c[0] === 'meeting.minutes.save')?.[1]).toEqual({ id: 'm1', summaryLines: ['赵磊本周五前给接口文档'] });
    // AI 重新整理：点了就按现在的内容重新生成，不再先弹确认（2026-12-05 规则 3）
    confirmSpy.mockClear();
    await w.find('[data-test="mm-minutes-reorganize"]').trigger('click');
    await flushPromises();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(h.names()).toContain('meeting.minutes.reorganize');

    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'] }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w2.find('[data-test="mm-minutes-edit"]').exists()).toBe(false);
    // 非主持人定稿前看不到摘要草稿（只有占位说明）
    expect(w2.find('[data-test="mm-summary"]').exists()).toBe(false);
  });

  it('定稿后：主持人仍能修正段落文字和决议（不能 AI 重新整理、不能改发言人）；每段能播放原声；非主持人只能听', async () => {
    bootAs('u1', '李娜');
    const fin = meeting({ status: 'finalized' });
    const h = setup({
      'meeting.get': () => detailOf(fin, { isHost: true, isSpeaker: true, myLabels: ['S1'] }),
      'meeting.segment.audio': () => ({ dataUrl: 'data:audio/wav;base64,UklGRg==' }),
      'meeting.segment.edit': () => fin,
    });
    const play = vi.fn(async () => {});
    vi.spyOn(window, 'Audio').mockImplementation(() => ({ play, pause: vi.fn(), src: '', onended: null }) as any);
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-minutes"]').text()).toContain('纪要已定稿；发现错字可悬停段落修改');
    await w.find('[data-test="mm-topic-t1"] .mm-topic__head').trigger('click');
    expect(w.find('[data-test="mm-seg-play-b"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-move-b"]').exists()).toBe(false);
    await w.find('[data-test="mm-seg-play-b"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.segment.audio')?.[1]).toEqual({ id: 'm1', segmentId: 'b' });
    expect(play).toHaveBeenCalled();
    expect(w.find('[data-test="mm-seg-play-b"]').classes()).toContain('on');
    await w.find('[data-test="mm-seg-modify-b"]').trigger('click');
    await w.find('[data-test="mm-seg-edit-b"]').setValue('接口文档本周四前给到');
    await w.find('[data-test="mm-seg-save-b"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.segment.edit')?.[1]).toEqual({ id: 'm1', segmentId: 'b', text: '接口文档本周四前给到' });
    expect(w.find('[data-test="mm-minutes-edit"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-minutes-reorganize"]').exists()).toBe(false);

    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(fin, { isSpeaker: true, myLabels: ['S2'] }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w2.find('[data-test="mm-topic-t1"] .mm-topic__head').trigger('click');
    expect(w2.find('[data-test="mm-seg-play-b"]').exists()).toBe(true);
    expect(w2.find('[data-test="mm-seg-modify-b"]').exists()).toBe(false);
    expect(w2.find('[data-test="mm-minutes-edit"]').exists()).toBe(false);
  });

  it('不是主持人：终审阶段只看不改', async () => {
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-action-approve"]').exists()).toBe(false);
    await w.find('[data-test="mm-topic-t1"] .mm-topic__head').trigger('click'); // 议题默认收起（2.4.1），点开再看
    expect(w.find('[data-test="mm-seg-a"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-return-a"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-seg-modify-b"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false); // 2.4.1 终审这一步不放横幅
    expect(w.find('[data-test="mm-meeting-status"]').text()).toContain('待终审');
  });

  it('发言人待确认：只能改本人段，确认调 meeting.confirm', async () => {
    bootAs('u2', '赵磊');
    const m = meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }] });
    const h = setup({ 'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'] }), 'meeting.confirm': () => ({ ok: true }), 'meeting.segment.edit': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-status"]').text()).toBe('待确认 1/2');
    expect(w.find('[data-test="mm-seg-modify-b"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-modify-a"]').exists()).toBe(false);
    await w.find('[data-test="mm-seg-modify-b"]').trigger('click');
    await w.find('[data-test="mm-seg-edit-b"]').setValue('接口文档下周一前给到');
    await w.find('[data-test="mm-seg-save-b"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.segment.edit')?.[1]).toEqual({ id: 'm1', segmentId: 'b', text: '接口文档下周一前给到' });
    await w.find('[data-test="mm-action-confirm"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.confirm')?.[1]).toEqual({ id: 'm1' });
  });

  it('待确认的发言人：打开就落在「发言确认」，默认只显示本人发言（按时间顺序）+ 默认折叠的 1~2 条紧邻上文；纪要内容按议题看全部', async () => {
    bootAs('u2', '赵磊');
    const m = meeting({
      status: 'pending_confirm',
      segments: [
        { id: 's1', start: 1, end: 2, speakerLabel: 'S1', text: '开场寒暄' },
        { id: 's2', start: 3, end: 4, speakerLabel: 'S1', text: '硬件下周三到齐' },
        { id: 's3', start: 5, end: 6, speakerLabel: 'S1', text: '联调需要几天？' },
        { id: 's4', start: 7, end: 8, speakerLabel: 'S2', text: '我们三天完成联调' },
        { id: 's5', start: 9, end: 10, speakerLabel: 'S2', text: '接口文档周五先发' },
        { id: 's6', start: 11, end: 12, speakerLabel: 'S1', text: '还有什么风险？' },
        { id: 's7', start: 13, end: 14, speakerLabel: 'S2', text: '网关限流需提前加白' },
      ],
      topics: [
        { id: 't1', title: '开场与进度', segmentIds: ['s1', 's2', 's3'] },
        { id: 't2', title: '联调排期', segmentIds: ['s4', 's5'] },
        { id: 't3', title: '风险评估', segmentIds: ['s6', 's7'] },
      ],
      confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }],
    });
    setup({ 'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-minutes"]').attributes('data-view')).toBe('speeches');
    // 默认选中「我的发言 3」：仅本人段，按时间顺序
    expect(w.find('[data-test="mm-minutes-mine"]').classes()).toContain('on');
    expect(w.findAll('[data-test^="mm-seg-s"]').map((x) => x.attributes('data-test')).filter((x) => /^mm-seg-s\d$/.test(x!))).toEqual(['mm-seg-s4', 'mm-seg-s5', 'mm-seg-s7']);
    // s4 保留最近 2 条上文（s2, s3），默认折叠
    const t4 = w.find('[data-test="mm-ctx-toggle-s4"]');
    expect(t4.text()).toContain('展开前情（2 条上文）');
    expect(t4.attributes('aria-expanded')).toBe('false');
    expect(w.find('[data-test="mm-ctx-list-s4"]').exists()).toBe(false);
    await t4.trigger('click');
    expect(t4.attributes('aria-expanded')).toBe('true');
    expect(t4.text()).toContain('收起前情（2 条上文）');
    expect(w.find('[data-test="mm-ctx-seg-s2"]').text()).toContain('硬件下周三到齐');
    expect(w.find('[data-test="mm-ctx-seg-s3"]').text()).toContain('联调需要几天？');
    expect(w.find('[data-test="mm-ctx-seg-s1"]').exists()).toBe(false);
    // 上文只读，没有修改按钮
    expect(w.find('[data-test="mm-seg-modify-s2"]').exists()).toBe(false);
    await t4.trigger('click');
    expect(w.find('[data-test="mm-ctx-list-s4"]').exists()).toBe(false);
    // s5 紧跟本人 s4，不重复显示前情按钮；s7 前只有 1 条他人发言 s6
    expect(w.find('[data-test="mm-ctx-toggle-s5"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-ctx-toggle-s7"]').text()).toContain('展开前情（1 条上文）');
    // 手动切回「全部发言」可看全部段落，不显示前情折叠条
    await w.find('[data-test="mm-minutes-all"]').trigger('click');
    expect(w.find('[data-test="mm-seg-s1"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-s6"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-ctx-toggle-s4"]').exists()).toBe(false);
    // 纪要内容：按议题、全部发言，没有「我的发言」切换
    await w.find('[data-test="mm-dtab-minutes"]').trigger('click');
    expect(w.find('[data-test="mm-minutes"]').attributes('data-view')).toBe('topics');
    expect(w.find('[data-test="mm-minutes-mine"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-topic-t1"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-dtab-transcript"]').exists()).toBe(false);
  });

  it('2.3.0 会议信息在头部（时间 / 来源 / 时长 | 主持人、参会人排第一带圈、2.4.1 起最多 3 个头像，多了中间收成「…」）；纪要 =「会议纪要」（摘要 + 议题）占整栏，2.5.0 起没有内嵌纪要助手（在右侧会议助手）', async () => {
    bootAs('u3', '王芳');
    const ids = Array.from({ length: 14 }, (_, i) => `p${i + 1}`);
    const m = meeting({ hostId: 'p5', attendeeIds: ids, status: 'pending_review' });
    const d = detailOf(m);
    d.names = Object.fromEntries(ids.map((id, i) => [id, { name: `成员${i + 1}`, deptName: '研发部' }]));
    setup({ 'meeting.get': () => d });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const meta = w.find('[data-test="mm-meeting-steps"] [data-test="mm-meeting-meta"]'); // 在吸顶的头部里
    expect(meta.exists()).toBe(true);
    const people = meta.find('[data-test="mm-meeting-attendees"]');
    expect(people.exists()).toBe(true);
    // 左边「什么时候、怎么开」，右边「谁参加」：主持人和参会人放一起
    expect(meta.find('.mm-dt__info').text()).not.toContain('主持人');
    expect(people.text()).toContain('主持人 成员5');
    expect(people.text()).toContain('参会人 14');
    const avs = people.findAll('[role="listitem"]');
    // 主持人、第二位、「…」、最后一位：一共 3 个头像 + 中间一个「…」
    expect(avs.map((a) => a.text())).toEqual(['成', '成', '…', '成'].map((x, i) => (i === 2 ? x : avs[i].text())));
    expect(avs).toHaveLength(4);
    expect(avs[0].classes()).toContain('host');
    expect(avs[0].attributes('title')).toBe('成员5（主持人）');
    expect(avs[1].attributes('title')).toBe('成员1');
    expect(avs[3].attributes('title')).toBe('成员14');
    expect(avs.filter((a) => a.classes().includes('host'))).toHaveLength(1);
    const more = w.find('[data-test="mm-meeting-attendees-more"]');
    expect(avs[2].attributes('data-test')).toBe('mm-meeting-attendees-more');
    expect(more.text()).toBe('…');
    // 悬停「…」看被收起来的 11 位（不含主持人、第二位和最后一位）
    expect(more.attributes('title')).toBe(['成员2', '成员3', '成员4', ...Array.from({ length: 8 }, (_, i) => `成员${i + 6}`)].join('、'));
    // 纪要：「会议纪要」框（摘要在上、议题在下，一个整体）；问 / 改在右侧会议助手（这里登记着会议宿主）
    expect(w.find('[data-test="mm-dtab-minutes"]').classes()).toContain('on');
    const box = w.find('[data-test="mm-minutes-layout"] [data-test="mm-minutes-box"]');
    expect(box.find('[data-test="mm-decisions"]').classes()).toContain('flat');
    expect(box.find('[data-test="mm-minutes"]').attributes('data-view')).toBe('topics');
    expect(box.find('[data-test="mm-topic-t1"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-minutes-layout"] aside').exists()).toBe(false);
    expect(assistBus.meeting?.meetingId).toBe((w.props() as { meetingId: string }).meetingId);
    expect(w.findAll('[role="tab"]').map((t) => t.attributes('data-test'))).not.toContain('mm-dtab-transcript');

    // 3 人以内全摆出来，不出「…」；4 人时 2 + … + 1
    for (const [n, shown] of [[3, 3], [4, 4]] as const) {
      const ids3 = Array.from({ length: n }, (_, i) => `q${i + 1}`);
      const d3 = detailOf(meeting({ hostId: 'q1', attendeeIds: ids3 }));
      d3.names = Object.fromEntries(ids3.map((id, i) => [id, { name: `同事${i + 1}`, deptName: '研发部' }]));
      setup({ 'meeting.get': () => d3 });
      const w3 = mountIt(MeetingDetail, { meetingId: 'm1' });
      await flushPromises();
      const items = w3.findAll('[data-test="mm-meeting-attendees"] [role="listitem"]');
      expect(items).toHaveLength(shown);
      expect(w3.find('[data-test="mm-meeting-attendees-more"]').exists()).toBe(n > 3);
      if (n > 3) expect(w3.find('[data-test="mm-meeting-attendees-more"]').attributes('title')).toBe('同事3');
    }
    const d2 = detailOf(meeting({ hostId: 'u2', attendeeIds: ['u1', 'u2'] }));
    setup({ 'meeting.get': () => d2 });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const avs2 = w2.findAll('[data-test="mm-meeting-attendees"] [role="listitem"]');
    expect(avs2.map((a) => a.text())).toHaveLength(2);
    expect(avs2[0].attributes('title')).toBe('赵磊（主持人）');
    expect(w2.find('[data-test="mm-meeting-attendees-more"]').exists()).toBe(false);
  });

  it('老链接 / 通知带着 focus 打开：「转写原文」落到「发言确认」；段落锚点进「发言确认」并高亮（不是本人段就切到全部）；指定的页签不被自动页签改掉', async () => {
    const pending = () => meeting({
      status: 'pending_confirm',
      segments: [
        { id: 's1', start: 1, end: 2, speakerLabel: 'S1', text: '开场' },
        { id: 's2', start: 3, end: 4, speakerLabel: 'S2', text: '三天完成联调' },
      ],
      topics: [{ id: 't1', title: '联调', segmentIds: ['s1', 's2'] }],
      confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }],
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});

    // 主持人（已确认，本来会落在「纪要内容」）：老的 tab=transcript → 发言确认
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(pending(), { isHost: true, myLabels: ['S1'] }) });
    const w1 = mountIt(MeetingDetail, { meetingId: 'm1', focus: { tab: 'transcript', seq: 1 } });
    await flushPromises();
    expect(w1.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    expect(w1.find('[data-test="mm-minutes"]').attributes('data-view')).toBe('speeches');

    // 待确认的发言人：锚点是别人的段 s1 → 发言确认、切到全部发言、s1 高亮
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(pending(), { isSpeaker: true, myLabels: ['S2'] }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1', focus: { anchor: 's1', seq: 2 } });
    await flushPromises();
    expect(w2.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    expect(w2.find('[data-test="mm-minutes-all"]').classes()).toContain('on');
    expect(w2.find('[data-test="mm-seg-s1"]').classes()).toContain('hl');
    expect(w2.find('[data-test="mm-seg-s2"]').classes()).not.toContain('hl');

    // 待确认的发言人本来落在「发言确认」：通知指定了「文件与处理记录」就停在那
    setup({ 'meeting.get': () => detailOf(pending(), { isSpeaker: true, myLabels: ['S2'] }) });
    const w3 = mountIt(MeetingDetail, { meetingId: 'm1', focus: { tab: 'files', seq: 3 } });
    await flushPromises();
    // 2.6.0：上传和处理一格，这时纪要也在这一格（沿用 mm-dtab-minutes），按 data-stage 找
    expect(w3.find('[data-stage="upload"][role="tab"]').classes()).toContain('on');
    expect(w3.find('[data-test="mm-dtab-confirm"]').classes()).not.toContain('on');

    // 整个过程没有 Vue 报错（带 focus 打开曾在 setup 里抛错）
    const vueErrs = [...warn.mock.calls, ...err.mock.calls].map((c) => String(c[0])).filter((x) => /Unhandled error|before initialization|ReferenceError/.test(x));
    expect(vueErrs).toEqual([]);
  });

  it('待上传：主持人看到上传区，点选择文件走 meeting.pickFiles', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ status: 'pending_upload', files: [], segments: [], topics: [], decisions: [], confirmations: [] });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }), 'meeting.pickFiles': () => null });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-upload-panel"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-step-upload"]').classes()).toContain('cur');
    await w.find('[data-test="mm-pick-files"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.pickFiles')?.[1]).toEqual({ id: 'm1' });
  });

  it('处理失败：进度条标红，主持人可重试', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ status: 'failed', segments: [], topics: [], process: { stage: 'transcribe', progress: 30, error: '录音里没有检测到人声', log: [] } });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }), 'meeting.retry': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-step-upload"]').classes()).toContain('bad');
    expect(w.find('[data-test="mm-process-failed"]').text()).toContain('录音里没有检测到人声');
    await w.find('[data-test="mm-retry"]').trigger('click');
    await flushPromises();
    expect(h.names()).toContain('meeting.retry');
  });

  it('调用失败显示中文原因', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting(), { isHost: true }), 'meeting.review.approve': () => { throw new Error("Error invoking remote method 'x': Error: 还有发言人没确认"); } });
    dialogConfirm.mockResolvedValue(true);
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-action-approve"]').trigger('click');
    await flushPromises();
    expect(w.text()).toContain('还有发言人没确认');
  });

  it('导出录音：发言确认 / 文件与处理记录有入口（纪要内容里没有），文字记录会议隐藏录音导出按钮', async () => {
    bootAs('u2', '赵磊');
    const m = meeting();
    const h = setup({
      'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'] }),
      'meeting.exportAudio': () => ({ path: '/tmp/a.m4a', name: 'a.m4a' }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();

    // 纪要内容页签没有导出；发言确认页签有
    await w.find('[data-test="mm-dtab-minutes"]').trigger('click');
    expect(w.find('[data-test="mm-minutes-more"]').exists()).toBe(false);
    await w.find('[data-test="mm-dtab-confirm"]').trigger('click');
    // 2.1.1：发言确认页不再放「超过 24 小时未确认，系统自动催办…」那行说明
    expect(w.find('[data-test="mm-confirm-table"]').exists()).toBe(true);
    expect(w.text()).not.toContain('小时未确认');
    // 2.1.1：发言确认页的导出收进工具条右边的「⋯」（菜单挂在 body 上）
    await w.find('[data-test="mm-minutes-more"]').trigger('click');
    await flushPromises();
    document.body.querySelector<HTMLElement>('[data-test="mm-minutes-menu"] [data-test="mm-minutes-export-audio"]')!.click();
    await flushPromises();
    expect(h.calls.filter((c) => c[0] === 'meeting.exportAudio').at(-1)?.[1]).toEqual({ id: 'm1' });

    // 文件与处理记录页签：顶部汇总导出 + 单文件导出
    await w.find('[data-test="mm-dtab-files"]').trigger('click');
    await w.find('[data-test="mm-files-export-audio"]').trigger('click');
    await flushPromises();
    expect(h.calls.filter((c) => c[0] === 'meeting.exportAudio').at(-1)?.[1]).toEqual({ id: 'm1' });

    await w.find('[data-test="mm-file-export-f"]').trigger('click');
    await flushPromises();
    expect(h.calls.filter((c) => c[0] === 'meeting.exportAudio').at(-1)?.[1]).toEqual({ id: 'm1', fileId: 'f' });

    // 仅文字记录导入的会议隐藏「导出录音」按钮，文件表格仍可导出原文字文件
    w.unmount();
    const txtOnly = meeting({ files: [{ id: 'ft', name: '记录.txt', kind: 'transcript', size: 10, path: '/x.txt', uploadedAt: 0 }] });
    setup({ 'meeting.get': () => detailOf(txtOnly, { isSpeaker: true, myLabels: ['S2'] }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w2.find('[data-test="mm-dtab-confirm"]').trigger('click');
    expect(w2.find('[data-test="mm-minutes-more"]').exists()).toBe(false);
    await w2.find('[data-test="mm-dtab-files"]').trigger('click');
    expect(w2.find('[data-test="mm-files-export-audio"]').exists()).toBe(false);
    expect(w2.find('[data-test="mm-file-export-ft"]').exists()).toBe(true);

    // 演示会议（file.path 为空）不显示死导出按钮
    w2.unmount();
    const demoOnly = meeting({ files: [{ id: 'fd', name: '演示录音.m4a', kind: 'audio', size: 100, path: '', uploadedAt: 0 }] });
    setup({ 'meeting.get': () => detailOf(demoOnly, { isSpeaker: true, myLabels: ['S2'] }) });
    const w3 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w3.find('[data-test="mm-dtab-confirm"]').trigger('click');
    expect(w3.find('[data-test="mm-minutes-more"]').exists()).toBe(false);
    await w3.find('[data-test="mm-dtab-files"]').trigger('click');
    expect(w3.find('[data-test="mm-file-export-fd"]').exists()).toBe(false);
  });

  it('发言确认：手动切换「全部发言」后详情刷新不弹回「我的发言」；结项中项目隐藏编辑与退回按钮', async () => {
    bootAs('u2', '赵磊');
    let current = detailOf(
      meeting({
        status: 'pending_confirm',
        confirmations: [{ personId: 'u1', status: 'pending' }, { personId: 'u2', status: 'pending' }],
      }),
      { isSpeaker: true, myLabels: ['S2'] },
    );
    setup({ 'meeting.get': () => ({ ...current, meeting: { ...current.meeting } }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    // 默认仅展示我的发言
    expect(w.find('[data-test="mm-minutes-mine"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-seg-a"]').exists()).toBe(false);
    // 手动切到全部发言，随后触发详情刷新（模拟后台推送），视图不应被强行弹回「我的发言」
    await w.find('[data-test="mm-minutes-all"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-minutes-all"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-seg-a"]').exists()).toBe(true);
    await (w.vm as any).refresh();
    await flushPromises();
    expect(w.find('[data-test="mm-minutes-all"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-seg-a"]').exists()).toBe(true);

    // 结项中项目：主持人也只读，不显示定稿后的修改按钮
    w.unmount();
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => ({ ...detailOf(meeting({ status: 'dispatched' }), { isHost: true }), projectStatus: 'closing' }) });
    const wClosing = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(wClosing.find('[data-test="mm-seg-modify-a"]').exists()).toBe(false);
    expect(wClosing.find('[data-test="mm-minutes-edit"]').exists()).toBe(false);
  });
});

describe('会议列表', () => {
  it('四个筛选各拉一次算计数；「需要我处理」分组；默认选中列表里排第一的（2.4.2「默认选择第一个」：正在处理的那组在最上面）', async () => {
    bootAs('u1', '李娜');
    const cards = [
      { id: 'm2', title: '华东扩产专题会', projectName: '华东', time: 0, status: 'processing', needsMe: false },
      { id: 'm1', title: '数字化工厂周例会', projectName: '数字化工厂一期', time: 0, status: 'pending_review', needsMe: true },
    ];
    const h = setup({
      'meeting.list': (p: any) => (p.filter === 'todo' ? cards.filter((c) => c.needsMe) : p.filter === 'processing' ? [cards[0]] : p.filter === 'final' ? [] : cards),
      'meeting.get': () => detailOf(meeting(), { isHost: true }),
    });
    const w = mountIt(MeetingsTab);
    await flushPromises();
    expect(h.calls.filter((c) => c[0] === 'meeting.list').map((c) => c[1].filter).sort()).toEqual(['all', 'final', 'processing', 'todo']);
    expect(w.find('[data-test="mm-meeting-filter-todo"]').text()).toContain('1');
    expect(w.find('[data-test="mm-meeting-filter-final"]').text()).toContain('0');
    // 2.1.1：状态筛选挪到页头，和搜索一行（列表上方不再有）；在搜索框前面
    const head = w.find('.mm-meetings__head');
    expect(head.find('.mm-chips').exists()).toBe(true);
    expect(head.find('.mm-chips').attributes('role')).toBe('group');
    expect(w.find('.mm-meetings__grid .mm-chips').exists()).toBe(false);
    const kids = [...head.element.children];
    expect(kids.indexOf(head.find('.mm-chips').element)).toBeLessThan(kids.indexOf(head.find('.mm-search').element));
    expect(w.find('[data-test="mm-meeting-filter-all"]').attributes('aria-pressed')).toBe('true');
    expect(w.findAll('.mm-mcard')[0]!.attributes('data-test')).toBe('mm-meeting-m2');
    expect(w.find('[data-test="mm-meeting-m2"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-meeting-m1"]').classes()).not.toContain('on');
    expect(w.find('[data-test="mm-meeting-detail"]').exists()).toBe(true);
    // 列表和详情各自滚：网格拿到两栏高度（usePaneFit，和系统设置页共用）
    expect(parseInt((w.find('.mm-meetings__grid').element as HTMLElement).style.getPropertyValue('--mm-pane-h'), 10)).toBeGreaterThanOrEqual(480);
    await w.find('[data-test="mm-meeting-filter-processing"]').trigger('click');
    expect(w.find('[data-test="mm-meeting-m1"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-m2"]').exists()).toBe(true);
  });

  it('正在改执行方案（详情要宽度）：会议列表收成窄栏；点窄栏展开并留着，可以再收起；换会议恢复自动', async () => {
    bootAs('u1', '李娜');
    const cards = [
      { id: 'm1', title: '数字化工厂周例会', projectName: '数字化工厂一期', time: 0, status: 'plan_confirm', needsMe: true },
      { id: 'm2', title: '华东扩产专题会', projectName: '华东', time: 0, status: 'processing', needsMe: false },
    ];
    setup({
      'meeting.list': () => cards,
      'meeting.get': (p: any) => detailOf(meeting({ id: p.id }), { isHost: true }),
    });
    const w = mountIt(MeetingsTab);
    await flushPromises();
    const listShown = () => (w.find('[data-test="mm-meeting-list-pane"]').element as HTMLElement).style.display !== 'none';
    expect(listShown()).toBe(true);
    expect(w.find('[data-test="mm-meeting-list-expand"]').exists()).toBe(false);
    w.findComponent(MeetingDetail).vm.$emit('wide', true);
    await flushPromises();
    expect(listShown()).toBe(false);
    expect(w.find('.mm-meetings__grid').classes()).toContain('mm-meetings__grid--wide');
    // 点窄栏：列表展开并留着（带「收起」），详情再说一次要宽度也不自动收
    await w.find('[data-test="mm-meeting-list-expand"]').trigger('click');
    expect(listShown()).toBe(true);
    expect(w.find('[data-test="mm-meeting-list-fold"]').exists()).toBe(true);
    await w.find('[data-test="mm-meeting-list-fold"]').trigger('click');
    expect(listShown()).toBe(false);
    // 换会议：上一场的状态不带过来（默认选中的是排第一的 m2，换到 m1）
    await w.find('[data-test="mm-meeting-list-expand"]').trigger('click');
    await w.find('[data-test="mm-meeting-m1"]').trigger('click');
    await flushPromises();
    expect(listShown()).toBe(true);
    expect(w.find('[data-test="mm-meeting-list-fold"]').exists()).toBe(false);
    w.findComponent(MeetingDetail).vm.$emit('wide', true);
    await flushPromises();
    expect(listShown()).toBe(false);
    // 详情不再要宽度（切到别的页签）：列表回来
    w.findComponent(MeetingDetail).vm.$emit('wide', false);
    await flushPromises();
    expect(listShown()).toBe(true);
  });

  it('列表删除按钮：无权限隐藏；取消不删；确认后调 meeting.delete 并切换到剩余会议', async () => {
    bootAs('u1', '李娜', true);
    let cards = [
      { id: 'm1', title: '数字化工厂周例会', projectName: '数字化工厂一期', time: 0, status: 'dispatched', needsMe: true, canDelete: true, taskCount: 2 },
      { id: 'm2', title: '华东扩产专题会', projectName: '华东', time: 0, status: 'processing', needsMe: false, canDelete: false },
    ];
    const h = setup({
      'meeting.list': (p: any) => (p.filter === 'todo' ? cards.filter((c) => c.needsMe) : p.filter === 'processing' ? cards.filter((c) => c.status === 'processing') : p.filter === 'final' ? cards.filter((c) => c.status === 'dispatched') : cards),
      'meeting.get': (p: any) => detailOf(meeting({ id: p.id, title: p.id === 'm2' ? '华东扩产专题会' : '数字化工厂周例会' }), { isHost: true }),
      'meeting.delete': (p: any) => { cards = cards.filter((c) => c.id !== p.id); return { ok: true, id: p.id, deletedTasks: 2 }; },
      'boot': () => mmBoot.value,
    });
    const confirmSpy = dialogConfirm.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const w = mountIt(MeetingsTab);
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-delete-m1"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-meeting-delete-m2"]').exists()).toBe(false);
    // 取消确认：不发请求
    await w.find('[data-test="mm-meeting-delete-m1"]').trigger('click');
    await flushPromises();
    expect(confirmSpy).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('2 项任务'), danger: true }));
    expect(h.names()).not.toContain('meeting.delete');
    // 确认删除：调 meeting.delete，列表刷新且选中切到 m2
    await w.find('[data-test="mm-meeting-delete-m1"]').trigger('click');
    await flushPromises();
    expect(h.calls.find((c) => c[0] === 'meeting.delete')?.[1]).toEqual({ id: 'm1' });
    expect(w.find('[data-test="mm-meeting-m1"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-m2"]').classes()).toContain('on');
  });
});
