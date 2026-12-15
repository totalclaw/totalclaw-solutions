// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { routeLocationKey, routerKey } from 'vue-router';
import MeetingMgmtWorkbenchView from '../../views/MeetingMgmtWorkbenchView.vue';
import MobileAccessCard from './MobileAccessCard.vue';
import { mmBoot, mmNav, mmSettingsFocus, mmSettingsSection, openLink, resetMmSession, setMmHere } from './shared';
import { operatorAdminId } from './meetingUi';
import { assistBus, resetAssistBus } from './assistBus';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function boot(personId: string, name: string, isAdmin: boolean, over: Record<string, unknown> = {}) {
  return {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin, canCreateProject: isAdmin },
    org: { source: 'demo', deptCount: 6, peopleCount: 20 },
    settings: { adminIds: ['u1'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.5 } },
    wecomConnected: true, mobile: { running: false }, badges: { home: 7, meetings: 2, tasks: 3 }, ...over,
  };
}
const home = (name: string, ownerName = '') => ({
  me: { person: { id: 'x', name, deptId: 'd1' }, isAdmin: false, canCreateProject: false }, greetingName: name,
  counts: { todos: 0, dueToday: 0, overdue: 0, unread: 0 }, todos: [], myTasksThisWeek: [], recentMeetings: [], notices: [],
  projects: ownerName ? [{ id: 'p1', name: 'A2', status: 'active', done: 0, total: 0, overdue: 0, ownerName }] : [],
});

let wrappers: VueWrapper[] = [];
function setup(handlers: Record<string, (p: any) => unknown>) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action];
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  return calls;
}
function mountShell() {
  const w = mount(MeetingMgmtWorkbenchView, { global: { plugins: [createPinia()], mocks: { $t }, provide: { [routerKey as symbol]: { push: vi.fn(), back: vi.fn() }, [routeLocationKey as symbol]: { path: '/workbenches/meeting-mgmt', params: {}, query: {} } } } });
  wrappers.push(w);
  return w;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  operatorAdminId.value = '';
  resetMmSession();
  resetAssistBus();
  try { localStorage.clear(); } catch { /* 忽略 */ }
  vi.restoreAllMocks();
});

/** 进工作台默认在首页（用户 2026-12-06）：页签用桩，只看外壳选中了谁 */
describe('进工作台默认在首页', () => {
  const PATH = '/workbenches/meeting-mgmt';
  const TAB_STUBS = { HomeTab: true, MeetingsTab: true, TasksTab: true, ProjectsTab: true, SettingsTab: true };
  /** route 是活的：宿主的 useRoute() 跟着当前地址变，离开工作台时组件卸载前它已经是新地址 */
  function mountAt(route: { path: string; params: Record<string, unknown>; query: Record<string, unknown> }, router: Record<string, unknown> = { push: vi.fn(), back: vi.fn() }) {
    const w = mount(MeetingMgmtWorkbenchView, { global: { plugins: [createPinia()], mocks: { $t }, stubs: TAB_STUBS, provide: { [routerKey as symbol]: router, [routeLocationKey as symbol]: route } } });
    wrappers.push(w);
    return w;
  }
  const selected = (w: VueWrapper) => w.findAll('[role="tab"]').filter((t) => t.attributes('aria-selected') === 'true').map((t) => t.attributes('data-test'));
  const handlers = () => ({ boot: () => boot('u1', '林晓', true) });
  function leave(w: VueWrapper, route: { path: string }, to: string): void {
    route.path = to;
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
  }

  it('以前的版本记过「上次停在任务」：不再恢复，进来就是首页', async () => {
    localStorage.setItem('totalclaw:meeting-mgmt-tab:v1', 'tasks');
    setup(handlers());
    const w = mountAt({ path: PATH, params: {}, query: {} });
    await flushPromises();
    expect(selected(w)).toEqual(['mm-tab-home']);
    expect(mmNav.value.tab).toBe('home');
  });

  it('切到别的页签（或打开过某个对象）后离开工作台：再进来回到首页，不带着上次的对象', async () => {
    setup(handlers());
    const route = { path: PATH, params: {}, query: {} };
    const w = mountAt(route);
    await flushPromises();
    await w.find('[data-test="mm-tab-tasks"]').trigger('click');
    expect(selected(w)).toEqual(['mm-tab-tasks']);
    leave(w, route, '/solutions');
    expect(mmNav.value.tab).toBe('home');

    const w2 = mountAt({ path: PATH, params: {}, query: {} });
    await flushPromises();
    expect(selected(w2)).toEqual(['mm-tab-home']);

    // 首页待办点进了某个任务，然后离开
    const route2 = { path: PATH, params: {}, query: {} };
    const w3 = mountAt(route2);
    await flushPromises();
    openLink({ kind: 'task', id: 't1' });
    await flushPromises();
    expect(selected(w3)).toEqual(['mm-tab-tasks']);
    leave(w3, route2, '/browse');
    expect(mmNav.value).toMatchObject({ tab: 'home' });
    expect(mmNav.value.link).toBeUndefined();
  });

  it('通知入口（?mmOpen）：去掉地址栏参数后宿主整页重挂一次，不算离开 —— 要打开的会议还在，页签不回首页', async () => {
    setup(handlers());
    const replace = vi.fn();
    const route = { path: PATH, params: {}, query: { mmOpen: 'meeting:m1', mmN: '3' } as Record<string, unknown> };
    const w = mountAt(route, { push: vi.fn(), back: vi.fn(), replace });
    await flushPromises();
    expect(replace).toHaveBeenCalledWith({ path: PATH, query: {} });
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm1' } });
    // 宿主按完整地址给页面定 key：参数去掉 = 换了 key，旧的卸载、新的挂上；路径没变
    route.query = {};
    leave(w, route, PATH);
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm1' } });
    const w2 = mountAt({ path: PATH, params: {}, query: {} }, { push: vi.fn(), back: vi.fn(), replace });
    await flushPromises();
    expect(selected(w2)).toEqual(['mm-tab-meetings']);
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm1' });
  });
});

describe('会议智能管理外壳', () => {
  it('有企微通知没发出去：管理员在右上角状态标记上看到条数（2.2.0 和企微状态合成一个），点开再点「查看原因并重发」直达「系统设置 → 消息推送」并要求滚到失败记录；没有失败、不是管理员都不显示', async () => {
    setup({ boot: () => boot('u1', '林晓', true, { pushFailed: 3 }), 'home.get': () => home('林晓', '林晓'), 'settings.get': () => { throw new Error('这条用例不关心设置页内容'); }, 'people.list': () => ({ depts: [], people: [] }) });
    const w = mountShell();
    await flushPromises();
    const marker = w.find('[data-test="mm-wecom"]');
    expect(marker.text()).toBe('3 条通知没发出去');
    expect(marker.classes()).toContain('bad');
    expect(w.find('[data-test="mm-push-failed-entry"]').exists()).toBe(false);
    await marker.trigger('click');
    expect(w.find('[data-test="mm-wecom-panel"]').text()).toContain('企微已连接');
    const entry = w.find('[data-test="mm-push-failed-entry"]');
    expect(entry.exists()).toBe(true);
    expect(entry.text()).toBe('查看原因并重发');
    await entry.trigger('click');
    expect(w.find('[data-test="mm-wecom-panel"]').exists()).toBe(false);
    expect(mmNav.value.tab).toBe('settings');
    expect(mmSettingsFocus.value).toBe('push-failed');
    await flushPromises();
    w.unmount();
    wrappers = [];
    mmNav.value = { tab: 'home', seq: 0 };
    mmSettingsFocus.value = '';
    mmSettingsSection.value = '';

    // 没有失败
    setup({ boot: () => boot('u1', '林晓', true, { pushFailed: 0 }), 'home.get': () => home('林晓', '林晓') });
    const w2 = mountShell();
    await flushPromises();
    expect(w2.find('[data-test="mm-wecom"]').text()).toBe('企微已连接');
    await w2.find('[data-test="mm-wecom"]').trigger('click');
    expect(w2.find('[data-test="mm-push-failed-entry"]').exists()).toBe(false);
    w2.unmount();
    wrappers = [];
    // 不是管理员（主进程本来只给管理员数；这里故意给了数也不显示）
    setup({ boot: () => boot('u2', '赵磊', false, { pushFailed: 5 }), 'home.get': () => home('赵磊') });
    const w3 = mountShell();
    await flushPromises();
    expect(w3.find('[data-test="mm-wecom"]').text()).toBe('企微已连接');
    await w3.find('[data-test="mm-wecom"]').trigger('click');
    expect(w3.find('[data-test="mm-push-failed-entry"]').exists()).toBe(false);
  });

  it('标题、企微状态、页签与红色角标；身份胶囊按首页上下文显示角色', async () => {
    setup({ boot: () => boot('u1', '林晓', true), 'home.get': () => home('林晓', '林晓') });
    const w = mountShell();
    await flushPromises();
    expect(w.text()).toContain('泰途会议智能管理');
    expect(w.find('[data-test="mm-wecom"]').text()).toBe('企微已连接');
    expect(w.find('[data-test="mm-tab-home"]').text()).toContain('7');
    expect(w.find('[data-test="mm-tab-meetings"]').text()).toContain('2');
    expect(w.find('[data-test="mm-tab-tasks"]').text()).toContain('3');
    expect(w.find('[data-test="mm-tab-settings"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-identity"]').text()).toContain('项目负责人 · 林晓');
  });

  it('会议助手收起后右边缘留把手（用户 2026-12-11：「收起来就无法再找到了」）：点把手打开；有没应用的修改时把手上亮点', async () => {
    setup({ boot: () => boot('u1', '林晓', true), 'home.get': () => home('林晓', '林晓') });
    const w = mountShell();
    await flushPromises();
    const panel = () => w.find('[data-test="mm-assistant"]');
    const rail = () => w.find('[data-test="mm-assist-rail"]');
    // 收起是 v-show（对话和草稿留着）：看 display
    const shown = () => panel().exists() && !/display: none/.test(panel().attributes('style') || '');
    expect(shown()).toBe(true);
    expect(rail().exists()).toBe(false);
    // 面板自己的收起按钮
    await w.find('[data-test="mm-assistant-close"]').trigger('click');
    expect(shown()).toBe(false);
    expect(rail().exists()).toBe(true);
    expect(rail().text()).toContain('会议助手');
    expect(w.find('[data-test="mm-assist-rail-dot"]').exists()).toBe(false);
    // 收着的时候页面上正预览着 AI 改的内容：把手上亮点提醒
    assistBus.summaryPreview = { projectId: 'p1', markdown: '# x' } as any;
    await flushPromises();
    expect(w.find('[data-test="mm-assist-rail-dot"]').exists()).toBe(true);
    expect(rail().attributes('title')).toContain('还没应用');
    // 点把手：打开、把手消失，记到本机
    await rail().trigger('click');
    expect(shown()).toBe(true);
    expect(rail().exists()).toBe(false);
    expect(localStorage.getItem('mm.assistant.open')).toBe('1');
  });

  it('不是管理员：看不到系统设置，身份不能切', async () => {
    setup({ boot: () => boot('u2', '赵磊', false, { wecomConnected: false }), 'home.get': () => home('赵磊') });
    const w = mountShell();
    await flushPromises();
    expect(w.find('[data-test="mm-tab-settings"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-wecom"]').text()).toBe('未连接企微');
    await w.find('[data-test="mm-identity"]').trigger('click');
    expect(w.find('[data-test="mm-identity-panel"]').exists()).toBe(false);
  });

  it('看板页签（2.1.0）：canSeeBoard 的人才有；没有的人连地址里带着看板也回首页', async () => {
    setup({ boot: () => boot('u2', '赵磊', false, { me: { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, isAdmin: false, canSeeBoard: true } }), 'home.get': () => home('赵磊') });
    const w = mountShell();
    await flushPromises();
    expect(w.find('[data-test="mm-tab-board"]').exists()).toBe(true);
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    setup({ boot: () => boot('u3', '何静', false), 'home.get': () => home('何静') });
    mmNav.value = { tab: 'board', seq: mmNav.value.seq + 1 };
    const w2 = mountShell();
    await flushPromises();
    expect(w2.find('[data-test="mm-tab-board"]').exists()).toBe(false);
    expect(mmNav.value.tab).toBe('home');
  });

  it('组织里（2.9.0）：页签按 orgPages；没授的页签回首页，从首页点进去的那一条照常打开、关掉后回首页', async () => {
    setup({ boot: () => boot('u2', '赵磊', false, { me: { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, isAdmin: false, canSeeBoard: false, orgPages: ['home', 'meetings'] } }) });
    const w = mount(MeetingMgmtWorkbenchView, { global: { plugins: [createPinia()], mocks: { $t }, stubs: { HomeTab: true, MeetingsTab: true, TasksTab: true, ProjectsTab: true, SettingsTab: true, BoardTab: true }, provide: { [routerKey as symbol]: { push: vi.fn(), back: vi.fn() }, [routeLocationKey as symbol]: { path: '/workbenches/meeting-mgmt', params: {}, query: {} } } } });
    wrappers.push(w);
    await flushPromises();
    expect(w.findAll('[role="tab"]').map((t) => t.attributes('data-test'))).toEqual(['mm-tab-home', 'mm-tab-meetings']);
    mmNav.value = { tab: 'tasks', seq: mmNav.value.seq + 1 };
    await flushPromises();
    expect(mmNav.value.tab).toBe('home');
    openLink({ kind: 'task', id: 't1' });
    await flushPromises();
    expect(mmNav.value.tab).toBe('tasks');
    setMmHere(null);
    await flushPromises();
    expect(mmNav.value.tab).toBe('home');
  });

  it('组织里（2.9.0）：工作台自己的管理员名单为空也不给「载入演示数据」（管理员由企业管理定）；不在组织里照旧', async () => {
    const empty = { org: { source: 'none', deptCount: 0, peopleCount: 0 } };
    const settingsNoAdmin = (b: ReturnType<typeof boot>) => ({ ...b, settings: { ...b.settings, adminIds: [] } });
    setup({ boot: () => settingsNoAdmin(boot('u2', '赵磊', false, { ...empty, me: { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, isAdmin: false, orgPages: ['home'] } })), 'home.get': () => home('赵磊') });
    const w = mountShell();
    await flushPromises();
    expect(w.find('[data-test="mm-no-org"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-demo-load"]').exists()).toBe(false);
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    setup({ boot: () => settingsNoAdmin(boot('u2', '赵磊', false, empty)), 'home.get': () => home('赵磊') });
    const w2 = mountShell();
    await flushPromises();
    expect(w2.find('[data-test="mm-demo-load"]').exists()).toBe(true);
  });

  it('管理员切换身份：调 identity.set 后刷新 boot', async () => {
    let current = boot('u1', '林晓', true);
    const calls = setup({
      boot: () => current,
      'home.get': () => home(current.me.person.name),
      'people.list': () => ({ depts: [{ id: 'd1', name: '研发部', leaderIds: [] }], people: [{ id: 'u1', name: '林晓', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }] }),
      'identity.set': (p: any) => { current = boot(p.personId, '赵磊', false); return current.me; },
    });
    const w = mountShell();
    await flushPromises();
    await w.find('[data-test="mm-identity"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-identity-u2"]').trigger('click');
    await flushPromises();
    expect(calls.find((c) => c[0] === 'identity.set')?.[1]).toEqual({ personId: 'u2' });
    expect(w.find('[data-test="mm-identity"]').text()).toContain('赵磊');
    expect(w.find('[data-test="mm-tab-settings"]').exists()).toBe(false);
  });

  it('还没有组织人员：管理员可以载入演示数据', async () => {
    let current = boot('u1', '林晓', true, { org: { source: 'none', deptCount: 0, peopleCount: 0 } });
    const calls = setup({ boot: () => current, 'home.get': () => home('林晓'), 'demo.load': () => { current = boot('u1', '林晓', true); return { ok: true }; } });
    const w = mountShell();
    await flushPromises();
    await w.find('[data-test="mm-demo-load"]').trigger('click');
    await flushPromises();
    expect(calls.map((c) => c[0])).toContain('demo.load');
    expect(w.find('[data-test="mm-no-org"]').exists()).toBe(false);
  });

  it('手机端收进右上角按钮：首页不再有横条；圆点按服务状态；点开是同一张卡，Esc / 点外面关掉', async () => {
    setup({
      boot: () => boot('u1', '林晓', true, { mobile: { running: true, url: 'http://192.168.1.10:8280' } }),
      'home.get': () => home('林晓', '林晓'),
      'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280' }),
      'mobile.link': () => ({ url: 'http://192.168.1.10:8280/m?t=abc' }),
    });
    const w = mountShell();
    await flushPromises();
    // 首页（默认页签）里不再放手机端横条
    expect(w.find('[data-test="mm-home"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-home"] [data-test="mm-mobile"]').exists()).toBe(false);
    const btn = w.find('[data-test="mm-mobile-toggle"]');
    expect(btn.exists()).toBe(true);
    expect(btn.find('.mm-mobbtn__dot').classes()).toContain('on');
    expect(w.find('[data-test="mm-mobile-panel"]').exists()).toBe(false);
    await btn.trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-panel"] [data-test="mm-mobile"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-mobile-url"]').text()).toBe('http://192.168.1.10:8280');
    expect(w.find('[data-test="mm-mobile-stop"]').exists()).toBe(true); // 管理员能在这里停服务
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-panel"]').exists()).toBe(false);
    // 再打开，点面板里面不关、点外面关
    await btn.trigger('click');
    await flushPromises();
    w.find('[data-test="mm-mobile-panel"]').element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-panel"]').exists()).toBe(true);
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-panel"]').exists()).toBe(false);
  });

  it('手机端卡片开着时后台来了数据变化（外壳重拉 boot，身份和服务状态都没变）：不重新取专属链接，二维码不闪（审查 R9）', async () => {
    const listeners: Array<(ev: any) => void> = [];
    const calls = setup({
      boot: () => boot('u1', '林晓', true, { mobile: { running: true, url: 'http://192.168.1.10:8280' } }),
      'home.get': () => home('林晓', '林晓'),
      'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280' }),
      'mobile.link': () => ({ url: 'http://192.168.1.10:8280/m?t=abc' }),
    });
    (window as any).electronAPI.workbenches.meetingMgmt.onEvent = (cb: (ev: any) => void) => { listeners.push(cb); return () => {}; };
    const count = (a: string) => calls.filter((c) => c[0] === a).length;
    const w = mountShell();
    await flushPromises();
    await w.find('[data-test="mm-mobile-toggle"]').trigger('click');
    await flushPromises();
    await vi.waitFor(() => expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(true));
    await flushPromises();
    const [links, boots, img] = [count('mobile.link'), count('boot'), w.find('[data-test="mm-mobile-qr"]').element];
    // 有人更新了任务进度：主进程发 changed，外壳 300ms 后重拉 boot（拿到的是新对象）
    listeners.forEach((cb) => cb({ type: 'changed', scope: 'task' }));
    await new Promise((r) => setTimeout(r, 360));
    await flushPromises();
    expect(count('boot')).toBe(boots + 1);
    expect(count('mobile.link')).toBe(links);
    expect(w.find('[data-test="mm-mobile-qr"]').element).toBe(img); // 还是原来那张图，没有先清空再重画
  });

  it('手机端卡片（横条样式）：二维码放大着的时候 boot 刷新了，放大层不自己关；换了身份才重新生成（审查 R9）', async () => {
    const calls = setup({
      'mobile.status': () => ({ running: true, url: 'http://192.168.1.10:8280' }),
      'mobile.link': () => ({ url: 'http://192.168.1.10:8280/m?t=abc' }),
    });
    const links = () => calls.filter((c) => c[0] === 'mobile.link').length;
    const running = { mobile: { running: true, url: 'http://192.168.1.10:8280' } };
    mmBoot.value = boot('u1', '林晓', true, running) as any;
    const w = mount(MobileAccessCard, { props: { compact: true }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
    wrappers.push(w);
    await vi.waitFor(() => expect(w.find('[data-test="mm-mobile-qr"]').exists()).toBe(true));
    await flushPromises();
    await w.find('.mm-mob__qr-btn').trigger('click');
    expect(w.find('.mm-mob-modal').exists()).toBe(true);
    const n = links();
    mmBoot.value = boot('u1', '林晓', true, running) as any; // 同一个人、同样的服务状态，只是新对象
    await flushPromises();
    expect(w.find('.mm-mob-modal').exists()).toBe(true);
    expect(links()).toBe(n);
    // 切了身份代办：二维码跟着换人
    mmBoot.value = boot('u2', '赵磊', true, running) as any;
    await vi.waitFor(() => expect(links()).toBe(n + 1));
  });

  it('手机端服务没开：圆点灰', async () => {
    setup({ boot: () => boot('u1', '林晓', true), 'home.get': () => home('林晓', '林晓') });
    const w = mountShell();
    await flushPromises();
    expect(w.find('[data-test="mm-mobile-toggle"] .mm-mobbtn__dot').classes()).not.toContain('on');
  });

  it('通讯录换了、当前身份不在里面：一进来就弹配置引导，第一屏是「你是哪一位」，选完就能用', async () => {
    let picked = '';
    const calls = setup({
      boot: () => (picked
        ? boot('ZhangSan', '张三', true, { org: { source: 'wecom', deptCount: 1, peopleCount: 7 }, canSwitchIdentity: true })
        : { ...boot('x', 'x', false, { org: { source: 'wecom', deptCount: 1, peopleCount: 7 }, canSwitchIdentity: true }), me: { person: null, isAdmin: false, canCreateProject: false } }),
      'setup.status': () => { if (!picked) throw new Error('当前身份无效，请先选择身份'); return null; },
      'people.list': () => ({ depts: [{ id: '1', name: '总部' }], people: [{ id: 'ZhangSan', name: '张三', deptId: '1' }] }),
      'identity.set': (p: any) => { picked = p.personId; return {}; },
      'home.get': () => home('张三'),
      'mobile.status': () => ({ running: false }),
    });
    const w = mountShell();
    await flushPromises();
    expect(w.find('[data-test="mm-setup"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-setup-identity"]').text()).toContain('你是哪一位');
    // 未选身份前不挂载 HomeTab，不触发 home.get 报错
    expect(calls.some(([a]) => a === 'home.get')).toBe(false);
    await w.find('[data-test="mm-setup-me-ZhangSan"]').trigger('click');
    await flushPromises();
    expect(calls.some(([a, p]) => a === 'identity.set' && p.personId === 'ZhangSan')).toBe(true);
    expect(calls.some(([a]) => a === 'home.get')).toBe(true);
    expect(w.find('[data-test="mm-setup-identity"]').exists()).toBe(false);
  });

  it('点系统通知进来（?mmOpen=meeting:<id>）：落到会议页签并打开这场会议，参数随即去掉', async () => {
    setup({ boot: () => boot('u1', '林晓', true) });
    const replace = vi.fn(async () => {});
    const w = mount(MeetingMgmtWorkbenchView, {
      global: {
        plugins: [createPinia()], mocks: { $t }, stubs: { MeetingsTab: true, HomeTab: true },
        provide: {
          [routerKey as symbol]: { push: vi.fn(), back: vi.fn(), replace },
          [routeLocationKey as symbol]: { path: '/workbenches/meeting-mgmt', params: {}, query: { mmOpen: 'meeting:mt_a2_weekly', mmN: '7', keep: '1' } },
        },
      },
    });
    wrappers.push(w);
    await flushPromises();
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'mt_a2_weekly' } });
    expect(replace).toHaveBeenCalledWith({ path: '/workbenches/meeting-mgmt', query: { keep: '1' } });
  });

  it('boot 失败显示中文原因和重试', async () => {
    setup({ boot: () => { throw new Error("Error invoking remote method 'x': 数据目录不可写"); } });
    const w = mountShell();
    await flushPromises();
    expect(w.text()).toContain('数据目录不可写');
  });
});
