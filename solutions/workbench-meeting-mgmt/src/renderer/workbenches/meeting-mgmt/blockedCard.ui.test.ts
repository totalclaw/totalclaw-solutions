// @vitest-environment happy-dom
/**
 * 2.12.2：会议还不能用时整页给一张说明卡（用户 2026-12-17「赋予权限了之后首次进入也不能白啊，如果没有权限显示一个请联系企业管理员
 * （如果有企业管理员信息就放上去）」）。原来只有一行浅色提示、下面一片空白，配置引导还会自己弹出来、「完成」报一个照做不了的错。
 *
 * 要证明的（{企业所有者, 普通成员, 工作台里的管理员角色} × {快照比官网旧 unsupported, 企业管理里还没配, 已对应但这台电脑还没有通讯录}）：
 *   - 进来就是说明卡（mm-blocked），没有正文、没有页签，不是一条横幅；
 *   - 企业所有者 / 企业管理员有「去企业管理配置」；其他人没有，给「请联系企业管理员」+ 宿主给了就列出企业管理员；
 *   - 人人有「刷新」：调 org.recheck 再重新 boot，跑的时候转圈；
 *   - 企业管理统一配置、这台电脑还没有通讯录时配置引导不自己弹；
 *   - unsupported 不叫人更新 App。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { routeLocationKey, routerKey } from 'vue-router';
import MeetingMgmtWorkbenchView from '../../views/MeetingMgmtWorkbenchView.vue';
import { mmBoot, mmSetupAutoShown, resetMmSession } from './shared';
import { useNotificationStore } from '../../stores/notification';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

type Who = 'owner' | 'member' | 'wbAdmin';
type Site = 'unsupported' | 'unconfigured' | 'mappedNoDir';

const ADMINS = [{ name: '林晓', title: '运营负责人', role: 'owner' }, { name: '周启明', title: '信息部经理', role: 'admin' }];

function blockedBoot(who: Who, site: Site, o: { admins?: unknown; setupPending?: boolean } = {}) {
  const companyRole = who === 'owner' ? 'owner' : 'member';
  const companyAdmin = who === 'owner';
  const wbAdmin = who !== 'member';
  return {
    me: { person: null, isAdmin: false, canCreateProject: false },
    org: { source: 'none', deptCount: 0, peopleCount: 0 },
    settings: { adminIds: [], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: {},
    setupPending: o.setupPending ?? true,
    account: { name: '白露', companyRole, roleNames: wbAdmin && !companyAdmin ? ['会议管理员'] : [] },
    binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: wbAdmin, mode: 'cloud', wecomName: site === 'mappedNoDir' ? '张晶晶' : '' },
    wecomOrg: {
      managed: true, configured: site === 'mappedNoDir', hasWebhook: false, cardBaseUrl: '', dirSource: null, companyAdmin, following: false, localLeft: false,
      ...(site === 'unsupported' ? { unavailable: 'unsupported' } : {}),
    },
    ...(o.admins !== undefined ? { admins: o.admins } : {}),
  };
}

let wrappers: VueWrapper[] = [];
async function mountWith(bootFn: () => unknown, extra: Record<string, (p?: unknown) => unknown> = {}) {
  const calls: string[] = [];
  (window as any).electronAPI = {
    workbenches: {
      meetingMgmt: {
        invoke: vi.fn(async (action: string, payload?: unknown) => {
          calls.push(action);
          if (action === 'boot') return bootFn();
          if (extra[action]) return extra[action]!(payload);
          throw new Error(`unexpected ${action}`);
        }),
        onEvent: () => () => {},
      },
    },
  };
  const push = vi.fn();
  const w = mount(MeetingMgmtWorkbenchView, {
    attachTo: document.body,
    global: {
      plugins: [createPinia()], mocks: { $t },
      stubs: { HomeTab: true, MeetingsTab: true, TasksTab: true, ProjectsTab: true, SettingsTab: true, BoardTab: true, MeetingAssistant: true, FirstTour: true },
      provide: { [routerKey as symbol]: { push, back: vi.fn(), replace: vi.fn() }, [routeLocationKey as symbol]: { path: '/workbenches/meeting-mgmt', params: {}, query: {} } },
    },
  });
  wrappers.push(w);
  await flushPromises();
  return { w, push, calls };
}

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmSetupAutoShown.value = false;
  resetMmSession();
  vi.restoreAllMocks();
});

describe('2.12.2 会议还不能用：整页说明卡', () => {
  for (const who of ['owner', 'member', 'wbAdmin'] as const) {
    for (const site of ['unsupported', 'unconfigured', 'mappedNoDir'] as const) {
      it(`${who} × ${site}`, async () => {
        const { w } = await mountWith(() => blockedBoot(who, site));
        const card = w.get('[data-test="mm-blocked"]');
        expect(card.attributes('data-kind')).toBe('bind');
        expect(card.text()).toContain('会议还不能用');
        // 不是一条横幅：没有正文、没有页签，说明卡是整块（标题 + 原因 + 接下来 + 按钮）
        expect(w.find('.mm-body').exists()).toBe(false);
        expect(w.find('[data-test="mm-tabs"]').exists()).toBe(false);
        expect(w.find('.ss-note.mm-setup').exists()).toBe(false);
        expect(card.find('[data-test="mm-bind-needed"]').exists()).toBe(true);
        expect(card.find('[data-test="mm-blocked-next"]').exists()).toBe(true);
        // 配置引导不自己弹（企业管理统一配置、这台电脑还没有通讯录）
        expect(w.find('[data-test="mm-setup"]').exists()).toBe(false);
        const managed = card.get('[data-test="mm-bind-managed"]').text();
        if (site === 'unsupported') {
          expect(managed).toContain('企业管理员在「企业管理 → 企业微信」保存一次后会自动收到');
          expect(managed).not.toContain('更新');
        }
        // 去企业管理：只有企业所有者 / 企业管理员
        expect(card.find('[data-test="mm-bind-open-wecom"]').exists()).toBe(who === 'owner');
        expect(card.find('[data-test="mm-bind-setup"]').exists()).toBe(false);
        expect(card.find('[data-test="mm-bind-open-grants"]').exists()).toBe(false);
        // 找谁：企业所有者 / 企业管理员自己就是，不给；其他人「请联系企业管理员」（老 App 没给名单，不列）
        expect(card.find('[data-test="mm-blocked-contact"]').exists()).toBe(who !== 'owner');
        if (who !== 'owner') expect(card.get('[data-test="mm-blocked-contact"]').text()).toContain('请联系企业管理员');
        expect(card.find('[data-test="mm-blocked-admins"]').exists()).toBe(false);
        expect(card.find('[data-test="mm-blocked-refresh"]').exists()).toBe(true);
      });
    }
  }

  it('宿主给了企业管理员（App 2.0.39）：列出名字、角色、职位；坏数据不显示', async () => {
    const { w } = await mountWith(() => blockedBoot('member', 'unconfigured', { admins: ADMINS }));
    expect(w.get('[data-test="mm-blocked-admins"]').text()).toBe('企业管理员：林晓（所有者 · 运营负责人）、周启明（管理员 · 信息部经理）');
    w.unmount();
    wrappers = [];
    mmBoot.value = null;
    const { w: w2 } = await mountWith(() => blockedBoot('member', 'unconfigured', { admins: [{ name: '林晓', role: 'owner' }, null, { role: 'admin' }] }));
    expect(w2.get('[data-test="mm-blocked-admins"]').text()).toBe('企业管理员：林晓（所有者）');
    w2.unmount();
    wrappers = [];
    mmBoot.value = null;
    const { w: w3 } = await mountWith(() => blockedBoot('member', 'unconfigured', { admins: 'oops' }));
    expect(w3.find('[data-test="mm-blocked-admins"]').exists()).toBe(false);
    expect(w3.get('[data-test="mm-blocked-contact"]').text()).toContain('请联系企业管理员');
  });

  it('企业所有者点「去企业管理配置」：到企业管理的企业微信', async () => {
    const { w } = await mountWith(() => blockedBoot('owner', 'unsupported'));
    await w.get('[data-test="mm-bind-open-wecom"]').trigger('click');
    expect(window.location.hash).toBe('#/enterprise?section=wecom');
  });

  it('「刷新」：先 org.recheck 再重新 boot，跑的时候转圈、不能连点；企业管理配好后说明卡消失', async () => {
    let ready = false;
    let release: () => void = () => {};
    const { w, calls } = await mountWith(
      () => (ready
        ? { ...blockedBoot('member', 'unconfigured'), me: { person: { id: 'z', name: '张晶晶', deptId: 'd' }, isAdmin: false, canCreateProject: false }, org: { source: 'wecom', deptCount: 1, peopleCount: 3 }, binding: { personId: 'z', orgReady: true, canConfigure: false, isAdmin: false, mode: 'cloud', wecomName: '张晶晶' }, setupPending: false }
        : blockedBoot('member', 'unconfigured')),
      { 'org.recheck': () => new Promise((r) => { release = () => { ready = true; r({ ok: true }); }; }), 'home.get': () => ({}) },
    );
    const btn = w.get('[data-test="mm-blocked-refresh"]');
    await btn.trigger('click');
    await flushPromises();
    expect(btn.attributes('disabled')).toBeDefined();
    expect(btn.find('.spin').exists()).toBe(true);
    await btn.trigger('click');
    expect(calls.filter((c) => c === 'org.recheck')).toHaveLength(1);
    const bootsBefore = calls.filter((c) => c === 'boot').length;
    release();
    await flushPromises();
    expect(calls.filter((c) => c === 'boot').length).toBe(bootsBefore + 1);
    expect(w.find('[data-test="mm-blocked"]').exists()).toBe(false);
    expect(w.find('.mm-body').exists()).toBe(true);
  });

  it('手动打开配置引导、点「完成」：不报错，引导关掉后说明卡还在，不说「可以开始使用了」', async () => {
    let pending = true;
    const { w, calls } = await mountWith(() => ({ ...blockedBoot('wbAdmin', 'unconfigured'), setupPending: pending }), {
      'setup.status': () => { throw new Error('no status in this test'); },
      'setup.finish': () => { pending = false; return { ok: true }; },
      'people.list': () => ({ depts: [], people: [] }),
    });
    expect(w.find('[data-test="mm-setup"]').exists()).toBe(false);
    await w.get('[data-test="mm-setup-open"]').trigger('click');
    await flushPromises();
    await w.get('[data-test="mm-setup-done"]').trigger('click');
    await flushPromises();
    expect(calls).toContain('setup.finish');
    expect(w.find('[data-test="mm-setup"]').exists()).toBe(false);
    expect(w.get('[data-test="mm-blocked"]').isVisible()).toBe(true);
    const notif = useNotificationStore();
    const msgs = [notif.active?.message, ...notif.queue.map((n) => n.message)].filter(Boolean).join('|');
    expect(msgs).not.toContain('可以开始使用了');
    expect(msgs).toContain('会议还不能用');
  });

  it('不是企业管理统一配置（本机对应、还没有通讯录）：配置引导照旧自己弹，关掉后是说明卡', async () => {
    const legacy = () => ({ ...blockedBoot('wbAdmin', 'unconfigured'), wecomOrg: null, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: true, mode: 'local', wecomName: '' } });
    const { w } = await mountWith(legacy, { 'setup.status': () => null, 'people.list': () => ({ depts: [], people: [] }) });
    expect(w.find('[data-test="mm-setup"]').exists()).toBe(true);
    expect(w.get('[data-test="mm-blocked"]').find('[data-test="mm-bind-setup"]').exists()).toBe(true);
  });

  it('不在组织里、还没有组织人员也没选身份：说明卡（还没有组织人员），管理员能载入演示数据', async () => {
    const personal = () => ({ ...blockedBoot('member', 'unconfigured'), account: undefined, binding: undefined, wecomOrg: null, setupPending: false, canSwitchIdentity: false });
    const { w } = await mountWith(personal);
    const card = w.get('[data-test="mm-blocked"]');
    expect(card.attributes('data-kind')).toBe('no-org');
    expect(card.find('[data-test="mm-no-org"]').exists()).toBe(true);
    expect(card.find('[data-test="mm-demo-load"]').exists()).toBe(true);
    expect(card.find('[data-test="mm-blocked-contact"]').exists()).toBe(false);
  });

  it('有组织人员、还没选身份：说明卡（还没有选择当前身份）', async () => {
    const pick = () => ({ ...blockedBoot('member', 'unconfigured'), account: undefined, binding: undefined, wecomOrg: null, setupPending: false, canSwitchIdentity: false, org: { source: 'wecom', deptCount: 1, peopleCount: 5 } });
    const { w } = await mountWith(pick);
    const card = w.get('[data-test="mm-blocked"]');
    expect(card.attributes('data-kind')).toBe('no-person');
    expect(card.text()).toContain('还没有选择当前身份');
    expect(w.find('.mm-body').exists()).toBe(false);
  });
});
