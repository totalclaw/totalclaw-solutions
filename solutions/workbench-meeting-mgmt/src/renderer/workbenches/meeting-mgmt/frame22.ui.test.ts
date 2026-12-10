// @vitest-environment happy-dom
/**
 * 2.2.0 信息组织（只动界面，不动功能和权限）+ 两个 AI 助手入口：
 * 页头状态标记、页签分组、返回、首页「从这里开始」、新手引导、帮助菜单、项目页、「AI 看看哪些要催」、「问看板」。
 * 主进程按契约打桩；没打桩的动作一律抛错（顺带证明界面没有偷偷多发别的会改数据的动作）。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const dialogConfirm = vi.hoisted(() => vi.fn(async (_o?: unknown) => true));
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: dialogConfirm, prompt: vi.fn(async () => '') }) }));
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { routeLocationKey, routerKey } from 'vue-router';
import type { MmFollowup, MmHomeView, MmTaskView } from '../../../shared/meetingMgmt/types';
import type { MmBoard, MmBoardCounts } from '../../../shared/meetingMgmt/board';
import MeetingMgmtWorkbenchView from '../../views/MeetingMgmtWorkbenchView.vue';
import HomeTab from './HomeTab.vue';
import BoardTab from './BoardTab.vue';
import FirstTour from './FirstTour.vue';
import {
  goTab, mmBoot, mmHere, mmHistory, mmNav, mmRestoreScroll, mmSettingsFocus, mmSettingsSection, mmViewState, openLink, resetMmSession,
} from './shared';
import { operatorAdminId } from './meetingUi';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const TOUR_KEY = 'mm.tour.v1';

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
let calls: Array<[string, any]> = [];
function setup(handlers: Handlers) {
  calls = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action] ?? (action === 'mobile.status' ? () => ({ running: false }) : undefined);
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
}
const sent = (a: string) => calls.filter(([x]) => x === a);

interface MeOver { isAdmin?: boolean; isManager?: boolean; canSeeBoard?: boolean }
function boot(personId: string, name: string, me: MeOver = {}, over: Record<string, unknown> = {}) {
  const isAdmin = !!me.isAdmin;
  return {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin, canCreateProject: true, ...me },
    org: { source: 'demo', deptCount: 6, peopleCount: 20 },
    settings: { adminIds: ['u1'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.5 } },
    wecomConnected: true, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 }, ...over,
  };
}
function homeView(over: Partial<MmHomeView> = {}): MmHomeView {
  return {
    me: { person: { id: 'u1', name: '林晓', deptId: 'd1' }, isAdmin: true, canCreateProject: true }, greetingName: '林晓',
    counts: { todos: 0, dueToday: 0, overdue: 0, unread: 0 },
    todos: [], myTasksThisWeek: [], projects: [], recentMeetings: [], followups: [], projectTree: [], notices: [],
    ...over,
  };
}
const follow = (id: string, over: Partial<MmFollowup> = {}): MmFollowup => ({
  id: `accept_task:${id}`, type: 'accept_task', title: `F-${id}`, subtitle: `等 周婷 处理 ${id}`, targets: [{ id: 'zt', name: '周婷' }], urgency: 'week', hint: '已等待 2 天', since: 1,
  link: { kind: 'task', id: `obj-${id}` }, projectId: 'p1', projectName: '一号项目', meetingId: 'm1', meetingTitle: '周例会', ...over,
});
/** 首页 + 起步区判断要用的只读动作 */
const homeHandlers = (view: () => MmHomeView, lists: { meetings?: unknown[]; tasks?: unknown[] } = {}): Handlers => ({
  'home.get': view,
  'meeting.list': () => lists.meetings ?? [],
  'task.list': () => lists.tasks ?? [],
});

const PATH = '/workbenches/meeting-mgmt';
function mountShell(opts: { stubs?: Record<string, boolean>; route?: { path: string; params: Record<string, unknown>; query: Record<string, unknown> }; attach?: boolean } = {}) {
  const w = mount(MeetingMgmtWorkbenchView, {
    attachTo: opts.attach ? document.body : undefined,
    global: {
      plugins: [createPinia()], mocks: { $t }, stubs: opts.stubs,
      provide: { [routerKey as symbol]: { push: vi.fn(), back: vi.fn(), replace: vi.fn() }, [routeLocationKey as symbol]: opts.route ?? { path: PATH, params: {}, query: {} } },
    },
  });
  wrappers.push(w);
  return w;
}
function mountTab(component: any, opts: { props?: Record<string, unknown>; attach?: boolean } = {}) {
  const w = mount(component, { props: opts.props, attachTo: opts.attach ? document.body : undefined, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
const TAB_STUBS = { HomeTab: true, MeetingsTab: true, TasksTab: true, ProjectsTab: true, BoardTab: true, SettingsTab: true };

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  mmSettingsFocus.value = '';
  mmSettingsSection.value = '';
  operatorAdminId.value = '';
  resetMmSession();
  try { localStorage.clear(); } catch { /* 忽略 */ }
  document.body.querySelectorAll('[data-fake-target]').forEach((e) => e.remove());
  vi.restoreAllMocks();
});

// ─────────────────────────────────────────────────────────────
describe('页头：左边「我在哪」，右边一组；企微状态和没发出去的通知合成一个标记', () => {
  it('左边只有返回、标识和产品名（口号挪到首页）；右边依次是 状态 · 手机端 · 配置引导 · 帮助 · 身份', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }) });
    const w = mountShell({ stubs: TAB_STUBS });
    await flushPromises();
    expect(w.find('.mm-head__where').text()).toBe('泰途会议智能管理');
    expect(w.find('.mm-head').text()).not.toContain('全流程闭环');
    const tools = w.find('.mm-head__tools');
    const order = ['mm-wecom', 'mm-mobile-toggle', 'mm-setup-open', 'mm-help', 'mm-identity'];
    const found = tools.findAll('[data-test]').map((e) => e.attributes('data-test')).filter((t) => order.includes(t!));
    expect(found).toEqual(order);
  });

  it('管理员、有失败：标记标红写条数；点开是连接详情 + 「查看原因并重发」（mm-push-failed-entry）', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }, { pushFailed: 2, wecomConnected: false, pushChannel: 'webhook' }) });
    const w = mountShell({ stubs: TAB_STUBS });
    await flushPromises();
    const marker = w.find('[data-test="mm-wecom"]');
    expect(marker.text()).toBe('2 条通知没发出去');
    expect(marker.classes()).toContain('bad');
    expect(marker.attributes('aria-expanded')).toBe('false');
    await marker.trigger('click');
    expect(marker.attributes('aria-expanded')).toBe('true');
    const panel = w.find('[data-test="mm-wecom-panel"]');
    expect(panel.text()).toContain('群机器人已连接');
    expect(panel.text()).toContain('2 条通知的企微卡片没发出去');
    expect(panel.find('[data-test="mm-push-failed-entry"]').exists()).toBe(true);
    expect(panel.find('[data-test="mm-wecom-settings"]').exists()).toBe(false);
    // 点外面收起
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-wecom-panel"]').exists()).toBe(false);
  });

  it('管理员、没失败：标记写连接状态；面板里给「消息推送设置」直达系统设置 → 消息推送', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }) });
    const w = mountShell({ stubs: TAB_STUBS });
    await flushPromises();
    expect(w.find('[data-test="mm-wecom"]').text()).toBe('企微已连接');
    expect(w.find('[data-test="mm-wecom"]').classes()).toContain('on');
    await w.find('[data-test="mm-wecom"]').trigger('click');
    expect(w.find('[data-test="mm-push-failed-entry"]').exists()).toBe(false);
    await w.find('[data-test="mm-wecom-settings"]').trigger('click');
    expect(mmNav.value.tab).toBe('settings');
    expect(mmSettingsSection.value).toBe('wecom');
    expect(mmSettingsFocus.value).toBe('');
  });

  it('不是管理员：给了失败数也不显示（主进程本来只给管理员数）；没连企微标橙；面板里没有任何去设置的入口', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u2', '赵磊', {}, { pushFailed: 4, wecomConnected: false }) });
    const w = mountShell({ stubs: TAB_STUBS });
    await flushPromises();
    const marker = w.find('[data-test="mm-wecom"]');
    expect(marker.text()).toBe('未连接企微');
    expect(marker.classes()).toContain('warn');
    await marker.trigger('click');
    const panel = w.find('[data-test="mm-wecom-panel"]');
    expect(panel.text()).toContain('通知只进系统内消息中心');
    expect(panel.find('[data-test="mm-push-failed-entry"]').exists()).toBe(false);
    expect(panel.find('[data-test="mm-wecom-settings"]').exists()).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────
describe('页签分组：顺序不变，系统设置在最右；谁看得到哪个页签和原来一样', () => {
  const tabs = (w: VueWrapper) => w.findAll('[data-test="mm-tabs"] [role="tab"]').map((t) => t.attributes('data-test'));
  const groups = (w: VueWrapper) => w.findAll('[data-test^="mm-tabgroup-"]').map((g) => [g.attributes('data-test'), g.findAll('[role="tab"]').map((t) => t.attributes('data-test'))]);
  const cases: Array<[string, MeOver, string[]]> = [
    ['管理员', { isAdmin: true, canSeeBoard: true }, ['home', 'meetings', 'tasks', 'projects', 'board', 'settings']],
    ['管理层', { isManager: true, canSeeBoard: true }, ['home', 'meetings', 'tasks', 'projects', 'board']],
    ['部门负责人', { canSeeBoard: true }, ['home', 'meetings', 'tasks', 'projects', 'board']],
    ['普通员工', {}, ['home', 'meetings', 'tasks', 'projects']],
  ];
  for (const [who, me, expected] of cases) {
    it(`${who}`, async () => {
      localStorage.setItem(TOUR_KEY, 'done');
      setup({ boot: () => boot(me.isAdmin ? 'u1' : 'u2', '某人', me) });
      const w = mountShell({ stubs: TAB_STUBS });
      await flushPromises();
      expect(tabs(w)).toEqual(expected.map((k) => `mm-tab-${k}`));
      const g = groups(w);
      expect(g[0]).toEqual(['mm-tabgroup-work', ['mm-tab-home']]);
      expect(g[1]).toEqual(['mm-tabgroup-main', ['mm-tab-meetings', 'mm-tab-tasks']]);
      expect(g[2]).toEqual(['mm-tabgroup-org', expected.includes('board') ? ['mm-tab-projects', 'mm-tab-board'] : ['mm-tab-projects']]);
      if (expected.includes('settings')) {
        expect(g.at(-1)).toEqual(['mm-tabgroup-admin', ['mm-tab-settings']]);
        expect(w.find('[data-test="mm-tabgroup-admin"]').classes()).toContain('g-admin');
      } else {
        expect(w.find('[data-test="mm-tabgroup-admin"]').exists()).toBe(false);
      }
      // 配置引导只给管理员（当前身份已选好时）
      expect(w.find('[data-test="mm-setup-open"]').exists()).toBe(!!me.isAdmin);
    });
  }
});

// ─────────────────────────────────────────────────────────────
describe('返回：跨页签打开对象后，回到原来的页签、对象和滚动位置', () => {
  it('openLink 后出「返回首页」；再跳一层出「返回会议」，点了回到那场会（back:true），再点回首页；点顶部页签清空来路', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }) });
    const w = mountShell({ stubs: TAB_STUBS });
    await flushPromises();
    const back = () => w.find('[data-test="mm-back"]');
    expect(back().exists()).toBe(false);

    openLink({ kind: 'meeting', id: 'm1' });
    await flushPromises();
    expect(back().text()).toBe('返回首页');
    openLink({ kind: 'task', id: 't1' });
    await flushPromises();
    expect(back().text()).toBe('返回会议');

    await back().trigger('click');
    await flushPromises();
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm1' }, back: true });
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm1' });
    expect(back().text()).toBe('返回首页');
    // 滚动位置：外壳等内容出来后滚过去，读走后清空（最多等 2 秒）
    await vi.waitFor(() => expect(mmRestoreScroll.value).toBeNull(), { timeout: 3000 });

    await back().trigger('click');
    await flushPromises();
    expect(mmNav.value.tab).toBe('home');
    expect(mmNav.value.link).toBeUndefined();
    expect(back().exists()).toBe(false);

    openLink({ kind: 'task', id: 't2' });
    await flushPromises();
    expect(back().exists()).toBe(true);
    await w.find('[data-test="mm-tab-projects"]').trigger('click');
    await flushPromises();
    expect(back().exists()).toBe(false);
  });

  it('离开工作台：来路、当前对象、各页签筛选一起清掉；只是地址参数变了（同一路径重挂）不清', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }) });
    const route = { path: PATH, params: {}, query: {} };
    const w = mountShell({ stubs: TAB_STUBS, route });
    await flushPromises();
    const filter = mmViewState('projects.q', () => '');
    filter.value = '量产';
    openLink({ kind: 'task', id: 't1' });
    await flushPromises();
    // 同一路径重挂：不算离开
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    expect(mmHistory.value).toHaveLength(1);
    const w2 = mountShell({ stubs: TAB_STUBS, route });
    await flushPromises();
    expect(w2.find('[data-test="mm-back"]').exists()).toBe(true);
    // 真离开
    route.path = '/solutions';
    w2.unmount();
    wrappers = wrappers.filter((x) => x !== w2);
    expect(mmHistory.value).toEqual([]);
    expect(mmHere.value).toBeNull();
    expect(mmViewState('projects.q', () => '').value).toBe('');
  });
});

// ─────────────────────────────────────────────────────────────
describe('首页「从这里开始」', () => {
  function bootAs(personId: string, isAdmin: boolean, adminIds: string[]) {
    mmBoot.value = boot(personId, '某人', { isAdmin }, { settings: { ...boot('x', 'x').settings, adminIds } }) as any;
  }

  it('还没有会议和任务：展开（标题是主线、四步、建会议 / 建任务 / 看一遍演示）；管理员能看演示', async () => {
    bootAs('u1', true, ['u1']);
    setup(homeHandlers(() => homeView()));
    const w = mountTab(HomeTab);
    await flushPromises();
    const start = w.find('[data-test="mm-start"]');
    expect(start.attributes('data-open')).toBe('1');
    expect(w.find('[data-test="mm-start-title"]').text()).toBe('会议 → 纪要 → 任务 → 跟进 → 归档');
    expect(w.findAll('[data-test^="mm-start-step-"]').map((x) => x.attributes('data-test'))).toEqual(['mm-start-step-meet', 'mm-start-step-split', 'mm-start-step-follow', 'mm-start-step-archive']);
    expect(w.find('[data-test="mm-start-meeting"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-start-task"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-start-demo"]').exists()).toBe(true);
    // 起步区不算三个模块之一
    expect(w.findAll('section.mm-card').map((s) => s.attributes('data-test'))).toEqual(['mm-home-todos', 'mm-home-followups', 'mm-home-projects']);
    // 只读：首页 + 两个列表，没有别的动作
    expect([...new Set(calls.map((c) => c[0]))].sort()).toEqual(['home.get', 'meeting.list', 'task.list']);
    // 点演示 / 新手引导 / 名词解释：交给外壳
    await w.find('[data-test="mm-start-demo"]').trigger('click');
    await w.find('[data-test="mm-start-tour"]').trigger('click');
    await w.find('[data-test="mm-start-glossary"]').trigger('click');
    expect(w.emitted('demo')).toHaveLength(1);
    expect(w.emitted('tour')).toHaveLength(1);
    expect(w.emitted('glossary')).toHaveLength(1);
  });

  it('首页看得出有数据：收成一行，不再问列表；点开 / 收起由人定，回到首页还是那样', async () => {
    bootAs('u1', true, ['u1']);
    setup(homeHandlers(() => homeView({ followups: [follow('x')] })));
    const w = mountTab(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-start"]').attributes('data-open')).toBe('0');
    expect(w.find('[data-test="mm-start-meeting"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-start-title"]').text()).toBe('会议 → 纪要 → 任务 → 跟进 → 归档');
    expect(sent('meeting.list')).toHaveLength(0);
    await w.find('[data-test="mm-start-toggle"]').trigger('click');
    expect(w.find('[data-test="mm-start"]').attributes('data-open')).toBe('1');
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    const w2 = mountTab(HomeTab);
    await flushPromises();
    expect(w2.find('[data-test="mm-start"]').attributes('data-open')).toBe('1');
  });

  it('首页看不出、但任务列表里有（比如只建过一个已接收、不挂项目的任务）：也算有数据，收起', async () => {
    bootAs('u1', true, ['u1']);
    setup(homeHandlers(() => homeView(), { tasks: [{ id: 't1' }] }));
    const w = mountTab(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-start"]').attributes('data-open')).toBe('0');
  });

  it('「看一遍演示」只给现在就能载入演示的人：有管理员时只给管理员；还没有管理员时谁都可以', async () => {
    bootAs('u2', false, ['u1']);
    setup(homeHandlers(() => homeView({ me: { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, isAdmin: false, canCreateProject: true } })));
    const w = mountTab(HomeTab);
    await flushPromises();
    expect(w.find('[data-test="mm-start-meeting"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-start-demo"]').exists()).toBe(false);
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    bootAs('u2', false, []);
    const w2 = mountTab(HomeTab);
    await flushPromises();
    expect(w2.find('[data-test="mm-start-demo"]').exists()).toBe(true);
  });

  it('「直接建任务」打开原来的新建任务弹窗（不发别的动作）；空的「待跟进」也给同一个入口', async () => {
    bootAs('u1', true, ['u1']);
    setup({ ...homeHandlers(() => homeView()), 'people.list': () => ({ depts: [], people: [] }), 'project.list': () => [] });
    const w = mountTab(HomeTab, { attach: true });
    await flushPromises();
    await w.find('[data-test="mm-start-task"]').trigger('click');
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-task-create-dialog"]')).not.toBeNull();
    expect(sent('task.create')).toHaveLength(0);
    expect(w.find('[data-test="mm-follow-empty-action"]').text()).toBe('直接建任务');
    expect(w.find('[data-test="mm-todo-empty-action"]').text()).toBe('看全部任务');
    await w.find('[data-test="mm-todo-empty-action"]').trigger('click');
    expect(mmNav.value.tab).toBe('tasks');
  });

  it('外壳：管理员点「看一遍演示」，已有正式数据（needConfirm）→ 不直接替换，带到系统设置「演示数据」里原来那个确认', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({
      boot: () => boot('u1', '林晓', { isAdmin: true }),
      ...homeHandlers(() => homeView()),
      'demo.load': () => ({ ok: false, needConfirm: { meetings: 3, tasks: 8 } }),
    });
    const w = mountShell({ stubs: { SettingsTab: true } });
    await flushPromises();
    await w.find('[data-test="mm-start-demo"]').trigger('click');
    await flushPromises();
    expect(sent('demo.load')).toEqual([['demo.load', {}]]);
    expect(mmNav.value.tab).toBe('settings');
    expect(mmSettingsSection.value).toBe('demo');
  });

  it('外壳：点「看一遍演示」先弹确认，说清会替换哪些数据；取消就什么都不发', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({
      boot: () => boot('u1', '林晓', { isAdmin: true }),
      ...homeHandlers(() => homeView()),
      'demo.load': () => ({ ok: true }),
    });
    dialogConfirm.mockClear();
    dialogConfirm.mockResolvedValueOnce(false);
    const w = mountShell({ stubs: { SettingsTab: true } });
    await flushPromises();
    await w.find('[data-test="mm-start-demo"]').trigger('click');
    await flushPromises();
    expect(dialogConfirm).toHaveBeenCalledTimes(1);
    expect(String((dialogConfirm.mock.calls[0]![0] as { message: string }).message)).toContain('会被演示数据替换');
    expect(sent('demo.load')).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────
describe('新手引导', () => {
  function targets(keys: string[]): Record<string, HTMLElement> {
    const out: Record<string, HTMLElement> = {};
    for (const k of keys) {
      const el = document.createElement('div');
      el.setAttribute('data-test', k);
      el.setAttribute('data-fake-target', '1');
      document.body.appendChild(el);
      out[k] = el;
    }
    return out;
  }
  const card = () => document.body.querySelector<HTMLElement>('[data-test="mm-tour"]');
  const click = async (dt: string) => { document.body.querySelector<HTMLElement>(`[data-test="${dt}"]`)!.click(); await flushPromises(); };

  it('第一次自动出（不挡操作）；目标不在页面上的步骤跳过；走完记下来，之后不再自己出；「重看」随时能再看', async () => {
    mmBoot.value = boot('u1', '林晓', { isAdmin: true, canSeeBoard: true }) as any;
    const els = targets(['mm-start', 'mm-tabs', 'mm-home-todos', 'mm-identity']); // 没有 mm-help
    const w = mountTab(FirstTour, { props: { auto: true }, attach: true });
    await flushPromises();
    expect(card()?.getAttribute('data-step')).toBe('start');
    expect(card()?.getAttribute('aria-modal')).toBe('false');
    expect(document.body.querySelector('[data-test="mm-tour-count"]')!.textContent!.trim()).toBe('1 / 4');
    await click('mm-tour-next');
    expect(card()?.getAttribute('data-step')).toBe('tabs');
    // 页签这一步按身份写：管理员提系统设置、能看板的提看板
    expect(card()!.textContent).toContain('看板汇总');
    expect(card()!.textContent).toContain('系统设置');
    els['mm-home-todos']!.remove(); // 引导途中目标没了 → 跳过
    await click('mm-tour-next');
    expect(card()?.getAttribute('data-step')).toBe('identity');
    await click('mm-tour-done');
    expect(card()).toBeNull();
    expect(localStorage.getItem(TOUR_KEY)).toBe('done');
    expect(w.emitted('end')).toEqual([['done']]);

    // 再进来：不自己出
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    const w2 = mountTab(FirstTour, { props: { auto: true }, attach: true });
    await flushPromises();
    expect(card()).toBeNull();
    // 帮助里「重看新手引导」= start()
    (w2.vm as any).start();
    await flushPromises();
    expect(card()?.getAttribute('data-step')).toBe('start');
  });

  it('跳过：记下来，不再自己出；普通员工的页签说明不提看板和系统设置', async () => {
    mmBoot.value = boot('u2', '赵磊', {}) as any;
    targets(['mm-start', 'mm-tabs', 'mm-home-todos', 'mm-identity', 'mm-help']);
    const w = mountTab(FirstTour, { props: { auto: true }, attach: true });
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-tour-count"]')!.textContent!.trim()).toBe('1 / 5');
    await click('mm-tour-next');
    expect(card()!.textContent).not.toContain('看板');
    expect(card()!.textContent).not.toContain('系统设置');
    await click('mm-tour-skip');
    expect(card()).toBeNull();
    expect(localStorage.getItem(TOUR_KEY)).toBe('done');
    expect(w.emitted('end')).toEqual([['skip']]);
  });

  it('条件不满足（auto=false：没选身份 / 开着配置引导 / 不在首页）不自己出', async () => {
    mmBoot.value = boot('u1', '林晓', { isAdmin: true }) as any;
    targets(['mm-start', 'mm-tabs']);
    mountTab(FirstTour, { props: { auto: false }, attach: true });
    await flushPromises();
    expect(card()).toBeNull();
    expect(localStorage.getItem(TOUR_KEY)).toBeNull();
  });

  it('外壳：第一次进首页自动出；帮助菜单「重看新手引导」从别的页签也能回首页重看', async () => {
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }), ...homeHandlers(() => homeView()) });
    const w = mountShell({ stubs: { TasksTab: true }, attach: true });
    await vi.waitFor(() => expect(card()?.getAttribute('data-step')).toBe('start'), { timeout: 3000 });
    await click('mm-tour-skip');
    expect(localStorage.getItem(TOUR_KEY)).toBe('done');
    goTab('tasks');
    await flushPromises();
    expect(card()).toBeNull();
    await w.find('[data-test="mm-help"]').trigger('click');
    await w.find('[data-test="mm-help-tour"]').trigger('click');
    expect(mmNav.value.tab).toBe('home');
    await vi.waitFor(() => expect(card()?.getAttribute('data-step')).toBe('start'), { timeout: 3000 });
  });
});

// ─────────────────────────────────────────────────────────────
describe('帮助菜单', () => {
  it('重看新手引导 / 名词解释（按 任务状态 · 会议阶段 · 角色 · 其它 分组）；「看一遍演示」只给能载入的人', async () => {
    localStorage.setItem(TOUR_KEY, 'done');
    setup({ boot: () => boot('u2', '赵磊', {}) });
    const w = mountShell({ stubs: TAB_STUBS, attach: true });
    await flushPromises();
    await w.find('[data-test="mm-help"]').trigger('click');
    expect(w.find('[data-test="mm-help-tour"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-help-demo"]').exists()).toBe(false);
    await w.find('[data-test="mm-help-glossary"]').trigger('click');
    await flushPromises();
    const gl = document.body.querySelector('[data-test="mm-glossary"]')!;
    expect(gl).not.toBeNull();
    const groups = [...gl.querySelectorAll('[data-test^="mm-glossary-"]')].map((e) => e.getAttribute('data-test')).filter((t) => !t!.startsWith('mm-glossary-term-'));
    expect(groups).toEqual(['mm-glossary-task', 'mm-glossary-meeting', 'mm-glossary-role', 'mm-glossary-other']);
    expect(gl.querySelector('[data-test="mm-glossary-term-role:projectOwner"]')?.textContent).toBe('项目负责人');
    w.unmount();
    wrappers = [];
    setup({ boot: () => boot('u1', '林晓', { isAdmin: true }) });
    const w2 = mountShell({ stubs: TAB_STUBS, attach: true });
    await flushPromises();
    await w2.find('[data-test="mm-help"]').trigger('click');
    expect(w2.find('[data-test="mm-help-demo"]').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────
describe('首页「AI 看看哪些要催」', () => {
  const RISK = {
    items: [
      { taskId: 'tk1', title: '主控芯片到货跟踪', assigneeName: '周婷', score: 9, facts: ['已逾期 3 天', '12 天没更新进度'], reason: '逾期又久没动静', message: '周婷，芯片到货的事这周能给个准信吗？', followupId: 'task_overdue:tk1' },
      { taskId: 'tk2', title: '接口文档', assigneeName: '赵磊', score: 3, facts: ['进度 20%，时间已过 80%'], reason: '时间快到了', message: '文档进度怎么样了？' },
    ],
  };
  const mountHome = async (handlers: Handlers, view: MmHomeView) => {
    mmBoot.value = boot('u1', '林晓', { isAdmin: true }) as any;
    setup({ ...homeHandlers(() => view), ...handlers });
    const w = mountTab(HomeTab);
    await flushPromises();
    return w;
  };

  it('有待跟进才有入口；催一下 = 原来的 followup.nudge，带上改过的话；不发别的会改数据的动作', async () => {
    const w = await mountHome({ 'assist.followup.risk': () => RISK, 'followup.nudge': () => ({ ok: true, sent: 1 }) }, homeView({ followups: [follow('x')] }));
    await w.find('[data-test="mm-assist-risk-run"]').trigger('click');
    await flushPromises();
    expect(sent('assist.followup.risk')).toEqual([['assist.followup.risk', {}]]);
    const it1 = w.find('[data-test="mm-assist-risk-item-tk1"]');
    expect(it1.text()).toContain('主控芯片到货跟踪');
    expect(it1.text()).toContain('· 周婷');
    expect(it1.text()).toContain('已逾期 3 天');
    expect(it1.text()).toContain('逾期又久没动静');
    const msg = w.find('[data-test="mm-assist-risk-msg-tk1"]');
    expect((msg.element as HTMLTextAreaElement).value).toBe('周婷，芯片到货的事这周能给个准信吗？');
    await msg.setValue('周婷，芯片周五前要到，麻烦确认一下');
    await w.find('[data-test="mm-assist-risk-nudge-tk1"]').trigger('click');
    await flushPromises();
    expect(sent('followup.nudge')).toEqual([['followup.nudge', { id: 'task_overdue:tk1', note: '周婷，芯片周五前要到，麻烦确认一下' }]]);
    expect(w.find('[data-test="mm-assist-risk-sent-tk1"]').exists()).toBe(true);
    // 只读动作 + 这一条催办，没有别的
    const readOnly = new Set(['home.get', 'meeting.list', 'task.list', 'assist.followup.risk']);
    expect(calls.map((c) => c[0]).filter((a) => !readOnly.has(a))).toEqual(['followup.nudge']);
    // 催完刷新首页
    expect(sent('home.get').length).toBeGreaterThanOrEqual(2);
  });

  it('对应不上待跟进的那条（没有 followupId）：不能催，只能打开任务', async () => {
    const w = await mountHome({ 'assist.followup.risk': () => RISK }, homeView({ followups: [follow('x')] }));
    await w.find('[data-test="mm-assist-risk-run"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-risk-nudge-tk2"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-assist-risk-msg-tk2"]').exists()).toBe(false);
    await w.find('[data-test="mm-assist-risk-open-tk2"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 'tk2' } });
    expect(sent('followup.nudge')).toHaveLength(0);
  });

  it('刚催过（冷却中）：照原样显示原因，可以再试', async () => {
    const w = await mountHome({
      'assist.followup.risk': () => RISK,
      'followup.nudge': () => { throw new Error('刚催过，42 分钟后才能再催'); },
    }, homeView({ followups: [follow('x')] }));
    await w.find('[data-test="mm-assist-risk-run"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-assist-risk-nudge-tk1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-risk-err-tk1"]').text()).toContain('刚催过，42 分钟后才能再催');
    expect(w.find('[data-test="mm-assist-risk-nudge-tk1"]').attributes('disabled')).toBeUndefined();
    expect(w.find('[data-test="mm-assist-risk-sent-tk1"]').exists()).toBe(false);
  });

  it('没有待跟进：只有我派出去、没办完的任务时才给入口；都办完了不给', async () => {
    const tree = (status: MmTaskView['status'], byMe: boolean) => [{
      id: 'p1', name: '一号项目', status: 'active', ownerName: '林晓', isOwner: true, done: 0, total: 1, overdue: 0, note: '',
      meetings: [], otherTasks: [{ id: 'tk9', title: '某任务', status, byMe } as any],
    }] as any;
    const w = await mountHome({}, homeView({ projectTree: tree('in_progress', true) }));
    expect(w.find('[data-test="mm-assist-risk-run"]').exists()).toBe(true);
    w.unmount();
    wrappers = [];
    const w2 = await mountHome({}, homeView({ projectTree: tree('done', true) }));
    expect(w2.find('[data-test="mm-assist-risk-run"]').exists()).toBe(false);
    w2.unmount();
    wrappers = [];
    const w3 = await mountHome({}, homeView({ projectTree: tree('in_progress', false) }));
    expect(w3.find('[data-test="mm-assist-risk-run"]').exists()).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────
describe('看板「问看板」', () => {
  function counts(p: Partial<MmBoardCounts> = {}): MmBoardCounts {
    return { total: 0, toAccept: 0, notStarted: 0, inProgress: 0, pendingApproval: 0, done: 0, overdue: 0, completionRate: 0, avgPercent: 0, ...p };
  }
  const t = (id: string, deptId: string, title: string) => ({
    id, deptId, title, projectId: 'p1', meetingId: 'm1', planItemId: 'i1', assigneeId: 'u1', ownerId: 'u2', standard: '', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
    objectionHistory: [], progressLog: [], events: [], reminders: {}, overdue: false, overdueDays: 0, projectName: '一号项目', meetingTitle: '启动会', deptName: '', assigneeName: '周婷', ownerName: '王总',
  }) as unknown as MmTaskView;
  const BOARD: MmBoard = {
    generatedAt: 1, scope: { all: true, deptIds: [], deptNames: [] }, projectId: '', overview: counts({ total: 3 }),
    depts: [
      { deptId: 'rd', name: '研发中心', level: 0, leaderNames: [], own: counts({ total: 1 }), rollup: counts({ total: 3 }), deptIds: ['rd', 'fe'] },
      { deptId: 'fe', name: '前端组', level: 1, parentId: 'rd', leaderNames: [], own: counts({ total: 2 }), rollup: counts({ total: 2 }), deptIds: ['fe'] },
    ],
    tasks: [t('ta', 'rd', '服务器采购'), t('tb', 'fe', '首页改版'), t('tc', 'fe', '登录页')],
    pendingApprovalIds: [],
    projects: [{ id: 'p1', label: '一号项目', count: 3 }],
  };
  const rowIds = (w: VueWrapper) => w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test')!.replace('mm-task-row-', '')).sort();

  it('带上看板当前的项目；任务标签 openLink 去任务页（能返回）；部门标签把下面的任务筛成这个部门；只发只读动作', async () => {
    mmViewState<string>('board.projectId', () => 'p1');
    setup({
      'board.get': (p) => ({ ...BOARD, projectId: p?.projectId ?? '' }),
      'assist.board.ask': () => ({ answer: '前端组逾期最多，登录页和首页改版要盯一下。', taskIds: ['tc', 'tb', 'gone'], deptIds: ['fe', 'nope'] }),
    });
    const w = mount(BoardTab, { attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
    wrappers.push(w);
    await flushPromises();
    expect(sent('board.get')[0]![1]).toEqual({ projectId: 'p1' });
    // 2.3.0：默认收成右下角的圆形按钮，点开才拉起会话框
    expect(w.find('[data-test="mm-board-ask-panel"]').exists()).toBe(false);
    await w.find('[data-test="mm-board-ask-fab"]').trigger('click');
    expect(w.find('[data-test="mm-board-ask-panel"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-board-ask-scope"]').text()).toContain('一号项目');
    await w.find('[data-test="mm-board-ask-input"]').setValue('哪个部门逾期最多？');
    await w.find('[data-test="mm-board-ask-input"]').element.closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flushPromises();
    expect(sent('assist.board.ask')).toEqual([['assist.board.ask', { question: '哪个部门逾期最多？', projectId: 'p1' }]]);
    expect(w.find('[data-test="mm-assist-board-answer"]').text()).toBe('前端组逾期最多，登录页和首页改版要盯一下。');
    expect(w.find('[data-test="mm-assist-board-task-tc"]').text()).toBe('登录页');
    expect(w.find('[data-test="mm-assist-board-task-gone"]').text()).toBe('打开任务');
    expect(w.find('[data-test="mm-assist-board-dept-nope"]').exists()).toBe(false);

    await w.find('[data-test="mm-assist-board-dept-fe"]').trigger('click');
    await flushPromises();
    expect(rowIds(w)).toEqual(['tb', 'tc']);
    expect(w.find('[data-test="mm-board-dept-clear"]').exists()).toBe(true);

    await w.find('[data-test="mm-assist-board-task-tc"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 'tc' } });
    expect(mmHistory.value.at(-1)).toMatchObject({ tab: 'home' });
    expect([...new Set(calls.map((c) => c[0]))].sort()).toEqual(['assist.board.ask', 'board.get']);
  });

  it('点示例问题直接问；看板没筛项目时不带 projectId', async () => {
    setup({ 'board.get': () => BOARD, 'assist.board.ask': () => ({ answer: '有 1 条在等审批。', taskIds: [], deptIds: [] }) });
    const w = mount(BoardTab, { global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
    wrappers.push(w);
    await flushPromises();
    await w.find('[data-test="mm-board-ask-fab"]').trigger('click');
    await w.find('[data-test="mm-board-ask-ex-2"]').trigger('click');
    await flushPromises();
    expect(sent('assist.board.ask')).toEqual([['assist.board.ask', { question: '哪些任务在等审批？' }]]);
    expect(w.find('[data-test="mm-assist-board-answer"]').text()).toBe('有 1 条在等审批。');
  });
});

// ─────────────────────────────────────────────────────────────
describe('项目页：列表模板 + 详情模板 + 当前对象', () => {
  const CARDS = [
    { id: 'p1', name: 'A2 量产导入', status: 'active', ownerName: '林晓', done: 1, total: 4, overdue: 1, rate: 25 },
    { id: 'p2', name: '老项目', status: 'archived', ownerName: '吴刚', done: 3, total: 3, overdue: 0, rate: 100 },
  ];
  const projectGet = () => ({
    project: { id: 'p1', name: 'A2 量产导入', status: 'active', ownerId: 'u1', memberIds: ['u1'], createdAt: 1, createdBy: 'u1', weeklyReports: [] },
    ownerName: '林晓', members: [{ id: 'u1', name: '林晓', deptId: 'd1' }], meetings: [], tasks: [],
    stats: { meetings: 0, done: 1, total: 4, overdue: 1, objections: 0, weekRate: 0 }, deptProgress: [],
    decisions: [{ text: '全尺寸检验作为放行条件', at: 1, meetingTitle: '第 3 次周例会', meetingId: 'm3' }, { text: '先做试产', at: 2, meetingTitle: '旧会' }],
    closeBlockers: [], can: { close: true },
  });
  async function mountProjects() {
    mmBoot.value = boot('u1', '林晓', { isAdmin: true }) as any;
    setup({ 'project.list': () => CARDS, 'project.get': projectGet });
    const { default: ProjectsTab } = await import('./ProjectsTab.vue');
    const w = mount(ProjectsTab, { global: { plugins: [createPinia()], mocks: { $t }, stubs: { ProjectGantt: true, ProjectReports: true, ProjectSummary: true } } });
    wrappers.push(w);
    await flushPromises();
    return w;
  }

  it('列表：标题 + 新建一行，搜索与状态筛选一行；搜不到时给「清除搜索」；某个状态下没有时给「看…的项目」', async () => {
    const w = await mountProjects();
    const head = w.find('.mm-pagehead');
    expect(head.find('.mm-pagehead__title h2').text()).toBe('项目');
    expect(head.find('.mm-pagehead__title [data-test="mm-project-new"]').exists()).toBe(true);
    expect(head.find('[data-test="mm-projects-filters"] [data-test="mm-projects-search"]').exists()).toBe(true);
    expect(head.find('[data-test="mm-projects-filters"] [data-test="mm-projects-filter-active"]').exists()).toBe(true);
    await w.find('[data-test="mm-projects-search"]').setValue('不存在');
    expect(w.find('[data-test="mm-projects-empty"]').text()).toContain('没有匹配的项目');
    await w.find('[data-test="mm-projects-empty-action"]').trigger('click');
    expect((w.find('[data-test="mm-projects-search"]').element as HTMLInputElement).value).toBe('');
    await w.find('[data-test="mm-projects-filter-closing"]').trigger('click');
    expect(w.find('[data-test="mm-projects-empty-action"]').text()).toBe('看进行中的项目');
    await w.find('[data-test="mm-projects-empty-action"]').trigger('click');
    expect(w.find('[data-test="mm-project-card-p1"]').exists()).toBe(true);
  });

  it('详情：路径「全部项目 › 项目名」，状态和负责人带说明，决议记录是一个页签（会议名可点）；打开 / 关闭 / 换页签时记当前对象', async () => {
    const w = await mountProjects();
    await w.find('[data-test="mm-project-card-p1"]').trigger('click');
    await flushPromises();
    expect(mmHere.value).toEqual({ kind: 'project', id: 'p1' });
    expect(w.find('[data-test="mm-crumb-project"]').text()).toBe('A2 量产导入');
    expect(w.find('[data-test="mm-term-project:active"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-term-role:projectOwner"]').text()).toBe('负责人 林晓');
    expect(w.find('.mm-pd__meta').text()).toContain('1 位成员');
    // 2.3.0：决议记录不再折在总结报告下面，是第四个页签（带条数）；默认在甘特图，不显示
    expect(w.find('[data-test="mm-pd-tab-decisions"]').text()).toContain('决议记录');
    expect(w.find('[data-test="mm-pd-tab-decisions"]').text()).toContain('2');
    expect(w.find('[data-test="mm-project-records"]').exists()).toBe(false);
    // 换内页签：当前对象跟着换（从这里去别处再返回，回到这个内页签）
    await w.find('[data-test="mm-pd-tab-summary"]').trigger('click');
    expect(mmHere.value).toEqual({ kind: 'project_summary', id: 'p1' });
    await w.find('[data-test="mm-pd-tab-decisions"]').trigger('click');
    expect(mmHere.value).toEqual({ kind: 'project', id: 'p1', anchor: 'decisions' });
    const rec = w.find('[data-test="mm-project-records"]');
    expect(rec.text()).toContain('全尺寸检验作为放行条件');
    expect(w.find('[data-test="mm-project-decision-meeting-1"]').exists()).toBe(false); // 没有会议 id 的只显示名字、不能点
    await w.find('[data-test="mm-project-decision-meeting-0"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm3' } });
    expect(mmHistory.value.at(-1)).toMatchObject({ tab: 'home', link: { kind: 'project', id: 'p1', anchor: 'decisions' } });
    // 回到列表：当前对象清掉
    await w.find('[data-test="mm-projects-back"]').trigger('click');
    expect(mmHere.value).toBeNull();
  });

  it('搜索词在「返回」带回来时还在；别处点进项目时清掉（免得打开的项目被搜索词藏起来）', async () => {
    const w = await mountProjects();
    await w.find('[data-test="mm-projects-search"]').setValue('A2');
    mmNav.value = { tab: 'projects', link: { kind: 'project', id: 'p1' }, seq: mmNav.value.seq + 1, back: true };
    await flushPromises();
    await w.find('[data-test="mm-projects-back"]').trigger('click');
    expect((w.find('[data-test="mm-projects-search"]').element as HTMLInputElement).value).toBe('A2');
    mmNav.value = { tab: 'projects', link: { kind: 'project', id: 'p1' }, seq: mmNav.value.seq + 1 };
    await flushPromises();
    await w.find('[data-test="mm-projects-back"]').trigger('click');
    expect((w.find('[data-test="mm-projects-search"]').element as HTMLInputElement).value).toBe('');
  });
});
