// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { routeLocationKey, routerKey } from 'vue-router';
import MeetingMgmtWorkbenchView from '../../views/MeetingMgmtWorkbenchView.vue';
import MobileAccessCard from './MobileAccessCard.vue';
import { mmBoot, mmNav } from './shared';
import { operatorAdminId } from './meetingUi';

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
  try { localStorage.clear(); } catch { /* 忽略 */ }
  vi.restoreAllMocks();
});

describe('会议智能管理外壳', () => {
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

  it('不是管理员：看不到系统设置，身份不能切', async () => {
    setup({ boot: () => boot('u2', '赵磊', false, { wecomConnected: false }), 'home.get': () => home('赵磊') });
    const w = mountShell();
    await flushPromises();
    expect(w.find('[data-test="mm-tab-settings"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-wecom"]').text()).toBe('未连接企微');
    await w.find('[data-test="mm-identity"]').trigger('click');
    expect(w.find('[data-test="mm-identity-panel"]').exists()).toBe(false);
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
