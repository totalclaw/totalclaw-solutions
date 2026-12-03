// @vitest-environment happy-dom
/**
 * 右上角「通知」按钮（2026-12-02 首页通知栏删掉后收到这里）：红点 = boot.unread；点开拉全部通知；
 * 点一条先标已读、刷新红点、关面板再跳；全部标为已读；Esc / 点外面关；拉取失败显示原因。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import NoticeBell from './NoticeBell.vue';
import { mmBoot, mmNav } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

let wrappers: VueWrapper[] = [];
let calls: Array<[string, any]> = [];
function setup(handlers: Record<string, (p: any) => unknown>) {
  calls = [];
  (window as any).electronAPI = {
    workbenches: {
      meetingMgmt: {
        invoke: vi.fn(async (a: string, p: any) => {
          calls.push([a, p]);
          const fn = handlers[a];
          if (!fn) throw new Error(`unexpected ${a}`);
          return fn(p);
        }),
        onEvent: () => () => {},
      },
    },
  };
}
function bootWith(unread: number) {
  mmBoot.value = { me: { person: { id: 'u1', name: '林晓', deptId: 'd1' }, isAdmin: true, canCreateProject: true }, badges: { home: 0, meetings: 0, tasks: 0 }, unread } as any;
}
function mountIt() {
  const w = mount(NoticeBell, { global: { mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  delete (window as any).electronAPI;
});

const NOTICES = [
  { id: 'n1', at: Date.now() - 60_000, to: 'u1', type: 'arbitration_result', title: '裁决结果：上线培训', summary: '按异议调整', link: { kind: 'task', id: 'tk1' }, read: false },
  { id: 'n2', at: Date.now() - 3_600_000, to: 'u1', type: 'minutes_final', title: '正式纪要：周例会', summary: '', link: { kind: 'meeting', id: 'm1' }, read: true },
];

describe('右上角「通知」按钮', () => {
  it('红点 = 未读数（超过 99 显示 99+，没有未读不显示）', async () => {
    setup({});
    bootWith(3);
    const w = mountIt();
    expect(w.find('[data-test="mm-notice-unread"]').text()).toBe('3');
    bootWith(120);
    await flushPromises();
    expect(w.find('[data-test="mm-notice-unread"]').text()).toBe('99+');
    bootWith(0);
    await flushPromises();
    expect(w.find('[data-test="mm-notice-unread"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-notice-panel"]').exists()).toBe(false);
  });

  it('点开拉全部通知；点一条未读：先标已读、刷新红点、关面板，再跳到对象', async () => {
    setup({ 'notice.list': () => NOTICES, 'notice.read': () => ({ ok: true }), boot: () => ({ ...mmBoot.value, unread: 0 }) });
    bootWith(1);
    const w = mountIt();
    await w.find('[data-test="mm-notice-toggle"]').trigger('click');
    await flushPromises();
    expect(calls.find(([a]) => a === 'notice.list')?.[1]).toEqual({});
    expect(w.findAll('.mm-bell__list li')).toHaveLength(2);
    expect(w.find('[data-test="mm-notice-n1"]').classes()).toContain('unread');
    await w.find('[data-test="mm-notice-n1"]').trigger('click');
    await flushPromises();
    expect(calls.find(([a]) => a === 'notice.read')?.[1]).toEqual({ ids: ['n1'] });
    expect(calls.some(([a]) => a === 'boot')).toBe(true);
    expect(mmBoot.value?.unread).toBe(0);
    expect(w.find('[data-test="mm-notice-panel"]').exists()).toBe(false);
    expect(mmNav.value.tab).toBe('tasks');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 'tk1' });
  });

  it('点已读的那条：不再标已读，直接跳', async () => {
    setup({ 'notice.list': () => NOTICES });
    bootWith(1);
    const w = mountIt();
    await w.find('[data-test="mm-notice-toggle"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-notice-n2"]').trigger('click');
    await flushPromises();
    expect(calls.some(([a]) => a === 'notice.read')).toBe(false);
    expect(mmNav.value.link).toEqual({ kind: 'meeting', id: 'm1' });
  });

  it('全部标为已读：列表全变已读，红点刷新', async () => {
    setup({ 'notice.list': () => NOTICES, 'notice.read': () => ({ ok: true, unread: 0 }), boot: () => ({ ...mmBoot.value, unread: 0 }) });
    bootWith(1);
    const w = mountIt();
    await w.find('[data-test="mm-notice-toggle"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-notice-readall"]').trigger('click');
    await flushPromises();
    expect(calls.find(([a]) => a === 'notice.read')?.[1]).toEqual({ all: true });
    expect(w.findAll('.mm-bell__list li.unread')).toHaveLength(0);
    expect(w.find('[data-test="mm-notice-unread"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-notice-readall"]').exists()).toBe(false);
  });

  it('Esc 关；点面板里面不关、点外面关；没有通知显示「暂无通知」', async () => {
    setup({ 'notice.list': () => [] });
    bootWith(0);
    const w = mountIt();
    await w.find('[data-test="mm-notice-toggle"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-notice-panel"]').text()).toContain('暂无通知');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(w.find('[data-test="mm-notice-panel"]').exists()).toBe(false);
    await w.find('[data-test="mm-notice-toggle"]').trigger('click');
    await flushPromises();
    w.find('[data-test="mm-notice-panel"]').element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-notice-panel"]').exists()).toBe(true);
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-notice-panel"]').exists()).toBe(false);
  });

  it('拉取失败：面板里显示原因', async () => {
    setup({ 'notice.list': () => { throw new Error('当前身份无效'); } });
    bootWith(0);
    const w = mountIt();
    await w.find('[data-test="mm-notice-toggle"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-notice-panel"] .ss-note.danger').text()).toContain('当前身份无效');
  });
});
