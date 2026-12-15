/**
 * 会议智能管理 · 组织页面权限（2.9.0）的服务层用例：真的服务 + 演示组织 + 真落盘（临时目录）；宿主能力用替身（形状同宿主）。
 *
 * 演示组织：林晓（运营中心负责人）是工作台自己的管理员、本机操作人、默认身份；赵磊是研发部负责人；李娜是运营专员。
 *
 * 要证明的：
 *   - 宿主不按页面给（老版本 App / 平台还没登记页面模块）→ 和原来一模一样；
 *   - 按页面给：页签、管理员（设置）、看板（全公司 / 自己负责的部门 / 没有）都按企业管理的授权，工作台自己的管理员名单不起作用；
 *   - 没授的页签：看板接口也拒（不只是藏页签）；设置相关的接口按「不是管理员」拒；
 *   - 管理员 / 管理层名单在组织里不能改（原样带回来的不算改），别的设置照常能改；
 *   - 代办：组织里的管理员切成别人后，页签不超过自己的，还能切回来；不是管理员的不能切身份、不能载入演示数据；
 *   - 手机端按手机号对人。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-op-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';
import type { MmOrgAccessHost, MmOrgAccessMember, MmOrgAccessMembers, MmOrgAccessMine, MmOrgAccessSide } from './dataScope';
import type { MmOrgPage } from './orgPages';

const NOW = new Date(2026, 11, 16, 10, 0, 0).getTime();
const ISSUED = new Date(NOW - 60_000).toISOString();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-op-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const OWNER = ['view', 'use', 'create', 'edit', 'read_detail', 'export', 'share', 'delete', 'assign', 'dispatch'];
const USER = ['view', 'use'];
const ALL: MmOrgPage[] = ['meetings', 'tasks', 'projects', 'board', 'settings'];
/** pages 里列的页面按 actions 授；null = 宿主不按页面给（老版本 App） */
function side(pages: Partial<Record<MmOrgPage, readonly string[]>> | null): MmOrgAccessSide {
  // 数据范围给「全部」：这里只看页面（数据范围的用例在 service.dataScope.test.ts）
  if (!pages) return { configured: true, access: true, dataScopes: ['all'] };
  const modules = Object.fromEntries(ALL.map((p) => [p, { access: !!pages[p]?.includes('use'), actions: [...(pages[p] || [])] }]));
  return { configured: true, access: Object.keys(pages).length > 0, dataScopes: ['all'], modules };
}
const whole = (acts: readonly string[]) => side(Object.fromEntries(ALL.map((p) => [p, acts])));
const PHONES: Record<string, string> = { linxiao: '13800000001', lina: '13800000002', zhaolei: '13800000003', zhouting: '13800000004' };
const member = (id: string, pc: MmOrgAccessSide, mobile: MmOrgAccessSide = pc): MmOrgAccessMember => ({ userId: `u-${id}`, name: id, phone: PHONES[id], wecomUserId: '', pc, mobile });
const table = (members: MmOrgAccessMember[], o: Partial<MmOrgAccessMembers> = {}): MmOrgAccessMembers => ({ configured: true, expired: false, issuedAt: ISSUED, members, ...o });
const mine = (pc: MmOrgAccessSide, o: Partial<MmOrgAccessMine> = {}): MmOrgAccessMine => ({ userId: 'u-linxiao', configured: true, expired: false, issuedAt: ISSUED, pc, mobile: pc, ...o });

function make(dir: string, init: { mine?: MmOrgAccessMine | null; table?: MmOrgAccessMembers | null } | null) {
  const state = { mine: init?.mine ?? null, table: init?.table ?? null };
  const host: MmOrgAccessHost = { mine: () => state.mine, members: () => state.table, refresh: async () => {} };
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    ...(init ? { orgAccess: host } : {}),
  };
  const svc = new MeetingMgmtService({ store, llm: async () => null, emit: () => {}, now: () => NOW, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const boot = async (): Promise<void> => {
    await call('linxiao', 'boot');
    store.update((s) => { for (const p of s.org.people) if (PHONES[p.id]) p.mobile = PHONES[p.id]; });
  };
  return { svc, store, call, boot, state };
}

/** 每个人在电脑端 / 手机端的 me、能不能看看板、看板范围（比「原来」用） */
async function snapshot(t: ReturnType<typeof make>): Promise<string> {
  const out: Record<string, unknown> = {};
  for (const pid of ['linxiao', 'lina', 'zhaolei']) {
    out[pid] = (await t.call(pid, 'boot', {}, 'mobile')).me;
    out[`${pid}/board`] = await t.call(pid, 'board.get', {}).then((b) => b.scope, (e) => String(e?.message));
  }
  out.boot = await t.call('linxiao', 'boot');
  return JSON.stringify(out);
}

describe('宿主不按页面给：和原来一模一样', () => {
  it('没有这个能力 / 只给数据范围（老版本 App）/ 平台还没登记页面模块（只有「整个工作台」一个模块）', async () => {
    const plain = make('plain', null);
    await plain.boot();
    const want = await snapshot(plain);
    expect(want).not.toContain('orgPages');

    const old = make('old-app', { mine: mine(side(null)), table: table(['linxiao', 'lina', 'zhaolei'].map((id) => member(id, side(null)))) });
    await old.boot();
    expect(await snapshot(old)).toBe(want);

    const oneModule: MmOrgAccessSide = { configured: true, access: true, dataScopes: ['all'], modules: { 'meeting-mgmt': { access: true, actions: OWNER } } };
    const notYet = make('not-yet', { mine: mine(oneModule), table: table(['linxiao', 'lina', 'zhaolei'].map((id) => member(id, oneModule))) });
    await notYet.boot();
    expect(await snapshot(notYet)).toBe(want);
  });
});

describe('按页面给：页签、管理员、看板都按企业管理的授权', () => {
  it('登录账号是负责人（整个工作台）：五个页签，管理员，看板全公司', async () => {
    const t = make('owner', { mine: mine(whole(OWNER)), table: table([member('linxiao', whole(OWNER))]) });
    await t.boot();
    const b = await t.call('linxiao', 'boot');
    expect(b.me).toMatchObject({ isAdmin: true, isManager: true, canSeeBoard: true, orgPages: ['home', ...ALL] });
    expect(b.canSwitchIdentity).toBe(true);
    expect((await t.call('linxiao', 'board.get')).scope).toMatchObject({ all: true });
    await t.call('linxiao', 'settings.save', { patch: { dueRemindDays: 3 } });
    expect(t.store.read().settings.dueRemindDays).toBe(3);
  });

  it('工作台自己的管理员只授了「会议、任务」：只有这两个页签；不是管理员（设置、切身份、载入演示都拒）；看板接口也拒', async () => {
    const t = make('two-pages', { mine: mine(side({ meetings: OWNER, tasks: OWNER })), table: table([]) });
    await t.boot();
    expect(t.store.read().settings.adminIds).toContain('linxiao'); // 工作台自己的名单里还是他
    const b = await t.call('linxiao', 'boot');
    expect(b.me).toMatchObject({ isAdmin: false, canSeeBoard: false, orgPages: ['home', 'meetings', 'tasks'] });
    expect(b.canSwitchIdentity).toBe(false);
    expect(b.setupPending).toBe(false);
    await expect(t.call('linxiao', 'board.get')).rejects.toThrow('你没有看板的查看权限');
    await expect(t.call('linxiao', 'settings.save', { patch: { dueRemindDays: 5 } })).rejects.toThrow('只有管理员可以');
    await expect(t.call('linxiao', 'identity.set', { personId: 'lina' })).rejects.toThrow('只有管理员可以切换身份');
    await expect(t.call('linxiao', 'demo.load')).rejects.toThrow('只有管理员可以');
    // 列表照常（页签藏了，从首页待办点进去的照常能办；数据按原来的关系规则）
    expect(Array.isArray(await t.call('linxiao', 'project.list'))).toBe(true);
  });

  it('使用者（整个工作台）：没有设置；看板只有部门负责人能看、看自己负责的部门', async () => {
    const t = make('user-whole', { mine: mine(whole(USER)), table: table([member('linxiao', whole(USER))]) });
    await t.boot();
    const b = await t.call('linxiao', 'boot');
    // 林晓是运营中心负责人：看板只看运营中心
    expect(b.me).toMatchObject({ isAdmin: false, isManager: false, canSeeBoard: true, orgPages: ['home', 'meetings', 'tasks', 'projects', 'board'] });
    expect((await t.call('linxiao', 'board.get')).scope).toMatchObject({ all: false, deptNames: ['运营中心'] });
  });

  it('只授「看板」+「读取明细」：看板全公司，但不是管理员（设置要「授权」）', async () => {
    const t = make('board-detail', { mine: mine(side({ board: ['view', 'use', 'read_detail'] })), table: table([]) });
    await t.boot();
    const b = await t.call('linxiao', 'boot');
    expect(b.me).toMatchObject({ isAdmin: false, isManager: true, orgPages: ['home', 'board'] });
    expect((await t.call('linxiao', 'board.get')).scope).toMatchObject({ all: true });
  });

  it('能进设置（管理员）但看板页上没有「读取明细」：看板不自动看全公司（林晓是运营中心负责人，只看运营中心）', async () => {
    const t = make('admin-no-detail', { mine: mine(side({ board: USER, settings: OWNER })), table: table([]) });
    await t.boot();
    expect((await t.call('linxiao', 'boot')).me).toMatchObject({ isAdmin: true, isManager: false, canSeeBoard: true, orgPages: ['home', 'board', 'settings'] });
    expect((await t.call('linxiao', 'board.get')).scope).toMatchObject({ all: false, deptNames: ['运营中心'] });
  });

  it('管理员 / 管理层名单在组织里不能改；原样带回来不算改；别的设置照常', async () => {
    const t = make('roles-readonly', { mine: mine(whole(OWNER)), table: table([]) });
    await t.boot();
    const cur = t.store.read().settings;
    await expect(t.call('linxiao', 'settings.save', { patch: { adminIds: [...cur.adminIds, 'lina'] } })).rejects.toThrow('由「企业管理 → 工作台权限」决定');
    await expect(t.call('linxiao', 'settings.save', { patch: { managerIds: ['zhaolei'] } })).rejects.toThrow('由「企业管理 → 工作台权限」决定');
    await t.call('linxiao', 'settings.save', { patch: { adminIds: [...cur.adminIds].reverse(), managerIds: cur.managerIds ?? [], trackCycleDays: 9 } });
    expect(t.store.read().settings).toMatchObject({ adminIds: cur.adminIds, trackCycleDays: 9 });
  });
});

describe('代办与手机端', () => {
  it('组织管理员切成别人代办：按那个人自己的授权、且不超过坐在电脑前的人的；还能切回来', async () => {
    const t = make('switch', {
      mine: mine(side({ meetings: OWNER, tasks: OWNER, projects: OWNER, settings: OWNER })),
      table: table([member('lina', side({ tasks: OWNER, board: OWNER })), member('zhaolei', whole(OWNER)), member('linxiao', whole(OWNER))]),
    });
    await t.boot();
    await t.call('linxiao', 'identity.set', { personId: 'lina' });
    expect(t.store.read()).toMatchObject({ meId: 'lina', operatorId: 'linxiao' });
    let b = await t.call('lina', 'boot');
    // 李娜自己只有任务、看板；坐在电脑前的人没授看板 → 只剩任务；她不是管理员
    expect(b.me).toMatchObject({ isAdmin: false, canSeeBoard: false, orgPages: ['home', 'tasks'] });
    expect(b.operator).toMatchObject({ id: 'linxiao' });
    expect(b.canSwitchIdentity).toBe(true);
    // 赵磊是负责人（整个工作台）：管理员和页签都封顶到坐在电脑前的人（没有看板）
    await t.call('lina', 'identity.set', { personId: 'zhaolei' });
    b = await t.call('zhaolei', 'boot');
    expect(b.me).toMatchObject({ isAdmin: true, canSeeBoard: false, orgPages: ['home', 'meetings', 'tasks', 'projects', 'settings'] });
    await t.call('zhaolei', 'identity.set', { personId: 'linxiao' });
    // 本机操作人一直是林晓（代办的人是不是管理员都不换操作人）
    expect(t.store.read()).toMatchObject({ meId: 'linxiao', operatorId: 'linxiao' });
    expect((await t.call('linxiao', 'boot')).me).toMatchObject({ isAdmin: true, orgPages: ['home', 'meetings', 'tasks', 'projects', 'settings'] });
  });

  it('工作台自己的管理员名单是空的：在组织里不是「谁都能切身份、第一个选的人当管理员」', async () => {
    const t = make('no-local-admin', { mine: mine(side({ meetings: USER })), table: table([]) });
    await t.boot();
    t.store.update((s) => { s.settings.adminIds = []; });
    expect((await t.call('linxiao', 'boot')).canSwitchIdentity).toBe(false);
    await expect(t.call('linxiao', 'identity.set', { personId: 'lina' })).rejects.toThrow('只有管理员可以切换身份');
    await expect(t.call('linxiao', 'demo.load')).rejects.toThrow('只有管理员可以');
    expect(t.store.read().settings.adminIds).toEqual([]);
  });

  it('切成对不上公司成员的人：只有首页、不是管理员；还能切回来', async () => {
    const t = make('switch-unmatched', { mine: mine(whole(OWNER)), table: table([member('linxiao', whole(OWNER))]) });
    await t.boot();
    await t.call('linxiao', 'identity.set', { personId: 'zhouting' });
    const b = await t.call('zhouting', 'boot');
    expect(b.me).toMatchObject({ isAdmin: false, canSeeBoard: false, orgPages: ['home'] });
    await t.call('zhouting', 'identity.set', { personId: 'linxiao' });
    expect(t.store.read().meId).toBe('linxiao');
  });

  it('手机端按手机号对人、按手机端的判定', async () => {
    const t = make('mobile', { mine: mine(whole(OWNER)), table: table([member('zhaolei', whole(OWNER), side({ tasks: USER }))]) });
    await t.boot();
    expect((await t.call('zhaolei', 'boot', {}, 'mobile')).me).toMatchObject({ isAdmin: false, orgPages: ['home', 'tasks'] });
    expect((await t.call('lina', 'boot', {}, 'mobile')).me).toMatchObject({ isAdmin: false, orgPages: ['home'] });
  });

  it('登录账号超过 7 天没核对：只有首页、不是管理员', async () => {
    const t = make('expired', { mine: mine(whole(OWNER), { expired: true }), table: table([], { expired: true }) });
    await t.boot();
    expect((await t.call('linxiao', 'boot')).me).toMatchObject({ isAdmin: false, canSeeBoard: false, orgPages: ['home'] });
  });
});
