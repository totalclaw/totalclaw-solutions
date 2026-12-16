// @vitest-environment happy-dom
/**
 * 2.11.1：对应在云端、本人还没对应企业微信时，会议顶部的提示按身份分：
 * - 企业所有者 / 企业管理员：自己就是管理员 → 提示到「企业管理 → 工作台权限」给自己授权时选，并给「去工作台权限」按钮（打开 App 的企业管理、选中本工作台）
 * - 其他成员：照旧只提示联系企业管理员，没有按钮
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { routeLocationKey, routerKey } from 'vue-router';
import MeetingMgmtWorkbenchView from '../../views/MeetingMgmtWorkbenchView.vue';
import { mmBoot, resetMmSession } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

const cloudBoot = (companyRole: string) => ({
  me: { person: { id: '', name: '', deptId: '' }, isAdmin: companyRole !== 'member', canCreateProject: false },
  org: { source: 'wecom', deptCount: 3, peopleCount: 7 },
  settings: { adminIds: [], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: 'c', agentId: '1', hasSecret: true }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
  wecomConnected: true, mobile: { running: false }, badges: {},
  account: { name: '小刘', companyRole, roleNames: [] },
  binding: { personId: null, orgReady: true, canConfigure: companyRole !== 'member', isAdmin: companyRole !== 'member', mode: 'cloud', wecomName: '' },
});

let wrappers: VueWrapper[] = [];
async function mountAs(companyRole: string) {
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke: vi.fn(async (action: string) => (action === 'boot' ? cloudBoot(companyRole) : Promise.reject(new Error(`unexpected ${action}`)))), onEvent: () => () => {} } } };
  const push = vi.fn();
  const w = mount(MeetingMgmtWorkbenchView, {
    global: {
      plugins: [createPinia()], mocks: { $t },
      stubs: { HomeTab: true, MeetingsTab: true, TasksTab: true, ProjectsTab: true, SettingsTab: true, BoardTab: true },
      provide: { [routerKey as symbol]: { push, back: vi.fn(), replace: vi.fn() }, [routeLocationKey as symbol]: { path: '/workbenches/meeting-mgmt', params: {}, query: {} } },
    },
  });
  wrappers.push(w);
  await flushPromises();
  return { w, push };
}

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  resetMmSession();
  vi.restoreAllMocks();
});

describe('2.11.1 云端对应：所有者 / 企业管理员自己没对应', () => {
  for (const role of ['owner', 'admin']) {
    it(`${role}：提示给自己授权 + 「去工作台权限」打开企业管理的工作台权限并选中会议`, async () => {
      const { w, push } = await mountAs(role);
      const note = w.get('[data-test="mm-bind-self-grant"]').text();
      expect(note).toContain('你登录的是 小刘（企业管理员）');
      expect(note).toContain('给自己授权会议（已经有授权的点「编辑」）');
      expect(w.find('[data-test="mm-bind-contact-admin"]').exists()).toBe(false);
      await w.get('[data-test="mm-bind-open-grants"]').trigger('click');
      expect(push).toHaveBeenCalledWith({ path: '/enterprise', query: { section: 'workbenches', wb: 'wb-meeting' } });
    });
  }

  it('成员：照旧只提示联系企业管理员，没有按钮', async () => {
    const { w } = await mountAs('member');
    expect(w.get('[data-test="mm-bind-contact-admin"]').text()).toContain('请联系企业管理员');
    expect(w.find('[data-test="mm-bind-self-grant"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-bind-open-grants"]').exists()).toBe(false);
  });
});
