/**
 * 会议智能管理 · 组织数据范围（2.7.0）的服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织；
 * 宿主的组织权限能力（ctx.host.orgAccess）用替身 —— 和宿主给的形状一样：mine() / members() 同步读缓存、refresh() 核对一次。
 *
 * 演示数据里和这里有关的（没有数据范围限制时）：
 *   数字化工厂一期 pj_dfactory（负责人 林晓；成员有 李娜、刘洋、赵磊、周婷…）：启动会 mt_df_kickoff（李娜参加）、周例会 mt_df_weekly（李娜没参加）；
 *     4 个任务 mt_df_kickoff_k1..k4，执行人 周婷 / 赵磊 / 林晓 / 孙浩，任务负责人 刘洋。李娜（运营中心）因为是项目成员，全都看得到。
 *   A2 量产导入 pj_a2（负责人 陈立峰）：启动会 / 复盘会 / 周会，4 个任务；林晓是管理员、也是成员，全都看得到。
 *   林晓：管理员、本机操作人、演示的默认身份。
 *
 * 用例要证明的：
 *   - 宿主没有这个能力、没有组织权限数据、这个工作台没写规则 → 每个人看到的和原来一模一样；
 *   - 写了规则：每一档各看到什么（列表、详情、凭 id 直接取、项目卡片上的数、会议的任务数、看板）；
 *   - 认人：手机号 / 可信的企微账号对得上按那个人的设置，对不上按「自己的」；电脑端本机操作人按登录账号，代办按被代办的人、且不超过登录账号的档位；
 *   - 只收紧看得到什么：轮到他办的事照常能办，原来不能做的还是不能做；管理员身份只对看得到的记录管用。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-ds-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';
import type { MmOrgAccessHost, MmOrgAccessMember, MmOrgAccessMembers, MmOrgAccessMine, MmOrgAccessSide, MmOrgScope } from './dataScope';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
const ISSUED = new Date(NOW - 60_000).toISOString();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-ds-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const side = (scopes: MmOrgScope[] | null, access = true): MmOrgAccessSide => ({ configured: scopes !== null, access, dataScopes: scopes });
/** 公司成员表里的一个人：手机号对通讯录里的手机号 */
function member(userId: string, phone: string, pc: MmOrgScope[], mobile: MmOrgScope[] = pc, o: Partial<MmOrgAccessMember> = {}): MmOrgAccessMember {
  return { userId, name: userId, phone, wecomUserId: '', pc: side(pc), mobile: side(mobile), ...o };
}
const table = (members: MmOrgAccessMember[], o: Partial<MmOrgAccessMembers> = {}): MmOrgAccessMembers => ({ configured: true, expired: false, issuedAt: ISSUED, members, ...o });
const mine = (pc: MmOrgScope[] | null, o: Partial<MmOrgAccessMine> = {}): MmOrgAccessMine =>
  ({ userId: 'u-linxiao', configured: pc !== null, expired: false, issuedAt: ISSUED, pc: side(pc), mobile: side(pc), ...o });

/** 宿主能力的替身：state 里放什么，mine() / members() 就回什么 */
function fakeOrgAccess(init: { mine?: MmOrgAccessMine | null; table?: MmOrgAccessMembers | null } = {}) {
  const state = { mine: init.mine ?? null, table: init.table ?? null, refreshed: 0, broken: false };
  const host: MmOrgAccessHost = {
    mine: () => { if (state.broken) throw new Error('org access exploded'); return state.mine; },
    members: () => state.table,
    refresh: async () => { state.refreshed += 1; },
  };
  return { state, host };
}

/** 通讯录里的手机号（演示组织里企微账号是编的，不拿它认人；只能靠手机号） */
const PHONES: Record<string, string> = { linxiao: '13800000001', lina: '13800000002', zhaolei: '13800000003', zhouting: '13800000004', qiancheng: '13800000005', zhengkai: '13800000006' };

function make(dir: string, orgAccess?: MmOrgAccessHost) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const warn = vi.fn();
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    ...(orgAccess ? { orgAccess } : {}),
  };
  const svc = new MeetingMgmtService({ store, llm: async () => null, emit: () => {}, now: () => NOW, ext, logger: { warn, info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const ids = async (actor: string, action: string, origin: 'pc' | 'mobile' = 'pc', payload: unknown = {}): Promise<string[]> =>
    (await call<Array<{ id: string }>>(actor, action, payload, origin)).map((x) => x.id).sort();
  /** 载入演示数据，并给通讯录补上手机号 */
  const boot = async (): Promise<void> => {
    await call('linxiao', 'boot');
    store.update((s) => { for (const p of s.org.people) if (PHONES[p.id]) p.mobile = PHONES[p.id]; });
  };
  return { svc, store, call, ids, boot, warn };
}

/** 每个人看到的东西（比「原来」和「没写规则」用）：列表、首页、项目详情、看板 */
async function everything(t: ReturnType<typeof make>): Promise<string> {
  const out: Record<string, unknown> = {};
  for (const pid of ['linxiao', 'lina', 'zhaolei', 'zhouting', 'qiancheng', 'hejing']) {
    for (const origin of ['pc', 'mobile'] as const) {
      out[`${pid}/${origin}`] = {
        me: (await t.call(pid, 'boot', {}, 'mobile')).me,
        meetings: await t.call(pid, 'meeting.list', {}, origin),
        tasks: await t.call(pid, 'task.list', {}, origin),
        projects: await t.call(pid, 'project.list', {}, origin),
        home: await t.call(pid, 'home.get', {}, origin),
      };
    }
  }
  out.project = await t.call('lina', 'project.get', { id: 'pj_dfactory' });
  out.meeting = await t.call('zhaolei', 'meeting.get', { id: 'mt_df_kickoff' });
  out.board = await t.call('linxiao', 'board.get', {});
  out.boardLead = await t.call('zhaolei', 'board.get', {});
  return JSON.stringify(out);
}

const DF_TASKS = ['mt_df_kickoff_k1', 'mt_df_kickoff_k2', 'mt_df_kickoff_k3', 'mt_df_kickoff_k4'];

describe('没有限制时和原来一模一样', () => {
  it('宿主没有这个能力 / 没有组织权限数据 / 这个工作台没写规则：每个人看到的都和原来一样，也不带数据范围标记', async () => {
    const plain = make('same-plain');
    await plain.boot();
    const want = await everything(plain);

    const noData = make('same-nodata', fakeOrgAccess().host);
    await noData.boot();
    expect(await everything(noData)).toBe(want);

    // 服务端说这个工作台没写规则：我的判定 configured=false，成员表 configured=false、没有人
    const unconfigured = make('same-unconfigured', fakeOrgAccess({ mine: mine(null), table: table([], { configured: false }) }).host);
    await unconfigured.boot();
    expect(await everything(unconfigured)).toBe(want);

    // 写了规则但给的都是「全部数据」
    const all = make('same-all', fakeOrgAccess({ mine: mine(['all']), table: table(Object.entries(PHONES).map(([id, phone]) => member(`u-${id}`, phone, ['all']))) }).host);
    await all.boot();
    // 何静没有手机号、对不上公司成员：她原来就什么都看不到，按「自己的」也一样；只是会带上标记 —— 把她拿掉再比
    const strip = (json: string): string => { const o = JSON.parse(json); delete o['hejing/pc']; delete o['hejing/mobile']; return JSON.stringify(o); };
    expect(strip(await everything(all))).toBe(strip(want));
    expect(want).not.toContain('dataScope');
  });

  it('宿主的能力出错：当作没有这个能力（不限制、不报错），记一笔日志', async () => {
    const org = fakeOrgAccess({ mine: mine(['self']), table: table([]) });
    const t = make('broken', org.host);
    await t.boot();
    org.state.broken = true;
    expect(await t.ids('lina', 'meeting.list', 'mobile')).toEqual(['mt_df_kickoff', 'mt_df_weekly']);
    expect(t.warn).toHaveBeenCalledWith('meeting-mgmt', 'org access read failed', expect.anything());
  });

  it('第一次用先等宿主和服务端核对一次，之后不再等', async () => {
    const org = fakeOrgAccess();
    const t = make('first-load', org.host);
    await t.boot();
    await t.call('linxiao', 'meeting.list');
    await t.call('lina', 'task.list', {}, 'mobile');
    expect(org.state.refreshed).toBe(1);
  });
});

describe('手机页：按通讯录里的手机号对上公司成员，用那个人的设置', () => {
  const org = fakeOrgAccess({ mine: mine(['all']) });
  const t = make('mobile', org.host);
  const setLina = (scopes: MmOrgScope[]): void => {
    org.state.table = table([member('u-linxiao', '+86 138-0000-0001', ['all']), member('u-lina', '+8613800000002', ['all'], scopes), member('u-zhaolei', '13800000003', ['self'])]);
  };
  beforeAll(() => t.boot());

  it('自己的：只有自己参加的会议；项目里别人的任务、没参加的会议看不到', async () => {
    setLina(['self']);
    expect(await t.ids('lina', 'meeting.list', 'mobile')).toEqual(['mt_df_kickoff']);
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual([]);
    // 项目本身还在（她是成员）
    expect(await t.ids('lina', 'project.list', 'mobile')).toEqual(['pj_dfactory']);
    const me = (await t.call('lina', 'boot', {}, 'mobile')).me;
    expect(me.dataScope).toEqual({ scopes: ['self'], via: 'member' });
  });

  it('本部门的：再加上本部门的人主持 / 参加的会议、责任部门是本部门或执行人在本部门的任务', async () => {
    setLina(['dept']);
    // 周例会是林晓（同在运营中心）主持的；k3 的责任部门是运营中心
    expect(await t.ids('lina', 'meeting.list', 'mobile')).toEqual(['mt_df_kickoff', 'mt_df_weekly']);
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual(['mt_df_kickoff_k3']);
    expect((await t.call('lina', 'boot', {}, 'mobile')).me.dataScope).toEqual({ scopes: ['dept'], via: 'member' });
  });

  it('自己参与的：所在项目里的全部会议和任务', async () => {
    setLina(['project']);
    expect(await t.ids('lina', 'meeting.list', 'mobile')).toEqual(['mt_df_kickoff', 'mt_df_weekly']);
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual(DF_TASKS);
  });

  it('全部数据：和原来一样，不带标记', async () => {
    setLina(['all']);
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual(DF_TASKS);
    expect((await t.call('lina', 'boot', {}, 'mobile')).me.dataScope).toBeUndefined();
  });

  it('电脑和手机各按各的：李娜电脑端是全部、手机端是自己的', async () => {
    setLina(['self']);
    // 电脑端（管理员代办她的身份；登录账号自己是全部，不压她的档位）
    expect(await t.ids('lina', 'task.list', 'pc')).toEqual(DF_TASKS);
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual([]);
  });

  it('凭 id 直接取也拿不到范围外的会议、任务；范围内的照常', async () => {
    setLina(['self']);
    await expect(t.call('lina', 'meeting.get', { id: 'mt_df_weekly' }, 'mobile')).rejects.toThrow('你没有参与这场会议');
    await expect(t.call('lina', 'task.get', { id: 'mt_df_kickoff_k3' }, 'mobile')).rejects.toThrow('你没有参与这个任务');
    expect((await t.call('lina', 'meeting.get', { id: 'mt_df_kickoff' }, 'mobile')).meeting.id).toBe('mt_df_kickoff');
  });

  it('对不上公司成员（没填手机号 / 号码对不上）：按「自己的」，并标出来', async () => {
    setLina(['all']);
    // 周婷的手机号在通讯录里有，但公司成员表里没有这个号
    expect(await t.ids('zhouting', 'task.list', 'mobile')).toEqual(['mt_a2_kickoff_k2', 'mt_df_kickoff_k1']);
    expect((await t.call('zhouting', 'boot', {}, 'mobile')).me.dataScope).toEqual({ scopes: ['self'], via: 'unmatched' });
    // 成员表还没拿到（服务端没有这个接口）而登录账号的判定说写了规则：一样按「自己的」，不放开
    org.state.table = null;
    org.state.mine = mine(['all']);
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual([]);
    expect((await t.call('lina', 'boot', {}, 'mobile')).me.dataScope).toEqual({ scopes: ['self'], via: 'unmatched' });
  });

  it('企微账号：管理员手动填的可信，按它对；演示组织里编的不算', async () => {
    // 成员表里李娜只有企微账号、没有手机号
    org.state.table = table([member('u-lina', '', ['project'], ['project'], { wecomUserId: 'LiNa' })]);
    expect((await t.call('lina', 'boot', {}, 'mobile')).me.dataScope).toEqual({ scopes: ['self'], via: 'unmatched' });
    t.store.update((s) => { const p = s.org.people.find((x) => x.id === 'lina')!; p.wecomUserId = 'lina'; p.wecomIdManual = true; });
    expect((await t.call('lina', 'boot', {}, 'mobile')).me.dataScope).toEqual({ scopes: ['project'], via: 'member' });
    expect(await t.ids('lina', 'task.list', 'mobile')).toEqual(DF_TASKS);
  });
});

describe('列表以外的地方也只算看得到的', () => {
  const org = fakeOrgAccess({ mine: mine(['all']) });
  const t = make('aggregates', org.host);
  beforeAll(async () => {
    await t.boot();
    t.store.update((s) => {
      const pj = s.projects.find((p) => p.id === 'pj_dfactory')!;
      pj.weeklyReports = [{ id: 'wr1', at: NOW - 1000, title: '第 46 周进度汇总', markdown: '全项目的情况' } as any];
    });
    org.state.table = table([member('u-lina', PHONES.lina, ['self']), member('u-zhaolei', PHONES.zhaolei, ['self'])]);
  });

  it('项目详情：成员只按「自己的」时，会议 / 任务 / 统计只算他看得到的，覆盖整个项目的周报和结项检查不给', async () => {
    const pj = await t.call('lina', 'project.get', { id: 'pj_dfactory' }, 'mobile');
    expect(pj.meetings.map((m: any) => m.id)).toEqual(['mt_df_kickoff']);
    expect(pj.tasks).toEqual([]);
    expect(pj.stats).toMatchObject({ meetings: 1, total: 0, done: 0, overdue: 0 });
    expect(pj.deptProgress).toEqual([]);
    expect(pj.project.weeklyReports).toEqual([]);
    expect(pj.closeBlockers).toEqual([]);
    // 项目本身的信息照常
    expect(pj.project.name).toBe('数字化工厂一期');
    expect(pj.members.length).toBeGreaterThan(3);
  });

  it('项目负责人不受影响：自己负责的项目里全都看得到（要裁决、出报告、结项）', async () => {
    // 林晓是 pj_dfactory 的负责人；把她也限成「自己的」
    org.state.mine = mine(['self']);
    const pj = await t.call('linxiao', 'project.get', { id: 'pj_dfactory' });
    expect(pj.tasks.map((x: any) => x.id).sort()).toEqual(DF_TASKS);
    expect(pj.project.weeklyReports).toHaveLength(1);
    expect(pj.can.generateReport).toBe(true);
    org.state.mine = mine(['all']);
  });

  it('项目卡片、首页上的完成数：只算看得到的任务', async () => {
    const card = (await t.call<any[]>('lina', 'project.list', {}, 'mobile')).find((x) => x.id === 'pj_dfactory');
    expect(card).toMatchObject({ total: 0, done: 0, meetingCount: 1 });
    expect(card.nextDue).toBeUndefined();
    expect(card.lastMeeting).toMatchObject({ id: 'mt_df_kickoff' });
    const home = await t.call('lina', 'home.get', {}, 'mobile');
    expect(home.projects.find((x: any) => x.id === 'pj_dfactory')).toMatchObject({ total: 0, done: 0 });
    expect(home.recentMeetings.map((m: any) => m.id)).toEqual(['mt_df_kickoff']);
    const tree = home.projectTree.find((x: any) => x.id === 'pj_dfactory');
    expect(JSON.stringify(tree)).not.toContain('mt_df_weekly');
    expect(JSON.stringify(tree)).not.toContain('mt_df_kickoff_k1');
  });

  it('参加了会议但任务是别人的：看得到会议，会议下面只有自己的任务', async () => {
    // 赵磊参加了启动会，4 个任务里只有 k2 是他执行
    const detail = await t.call('zhaolei', 'meeting.get', { id: 'mt_df_kickoff' }, 'mobile');
    expect(detail.tasks.map((x: any) => x.id)).toEqual(['mt_df_kickoff_k2']);
    const card = (await t.call<any[]>('zhaolei', 'meeting.list', {}, 'mobile')).find((x) => x.id === 'mt_df_kickoff');
    expect(card.taskCount).toBe(1);
  });
});

describe('会议助手（2.13.0 审查）：删会议卡上的任务数只算看得到的', () => {
  const org = fakeOrgAccess({ mine: mine(['self']) });
  const t = make('assist-count', org.host);
  beforeAll(() => t.boot());

  it('和会议页删除确认框里的条数一样（范围外的任务不报数）', async () => {
    // 林晓是管理员、按「自己的」：A2 试产问题复盘会看得到，会上别人的任务看不到；再挂一个别人的任务上去
    t.store.update((s) => {
      const base = s.tasks.find((x) => x.projectId === 'pj_a2' && x.assigneeId !== 'linxiao')!;
      s.tasks.push({ ...JSON.parse(JSON.stringify(base)), id: 'tk_hidden', title: '别人的任务', meetingId: 'mt_a2_review', assigneeId: 'sunhao' });
    });
    const all = t.store.read().tasks.filter((x) => x.meetingId === 'mt_a2_review').length;
    const card = (await t.call<any[]>('linxiao', 'meeting.list')).find((x) => x.id === 'mt_a2_review');
    expect(card.canDelete).toBe(true);
    const shown = card.taskCount ?? 0;
    expect(shown).toBeLessThan(all);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '删除A2 试产问题复盘会', focus: {} });
    expect(r.action).toMatchObject({ type: 'delete_meeting', meetingId: 'mt_a2_review', taskCount: shown });
  });
});

describe('电脑端：本机操作人按登录账号；代办按被代办的人', () => {
  const org = fakeOrgAccess({ mine: mine(['self']), table: table([member('u-lina', PHONES.lina, ['project'])]) });
  const t = make('pc', org.host);
  beforeAll(() => t.boot());

  it('管理员也受数据范围限制：登录账号是「自己的」时，管理员只看得到自己的和自己负责的项目', async () => {
    org.state.mine = mine(['self']);
    // 主持 / 参加的会议 + 自己负责的 pj_dfactory 里的；A2 启动会 / 周会、华东的三场没参加 → 看不到
    expect(await t.ids('linxiao', 'meeting.list')).toEqual(['mt_a2_review', 'mt_df_kickoff', 'mt_df_weekly', 'mt_east_plan', 'mt_east_site']);
    expect(await t.ids('linxiao', 'task.list')).toEqual(DF_TASKS);
    await expect(t.call('linxiao', 'meeting.get', { id: 'mt_a2_kickoff' })).rejects.toThrow('你没有参与这场会议');
    await expect(t.call('linxiao', 'task.get', { id: 'mt_a2_kickoff_k1' })).rejects.toThrow('你没有参与这个任务');
    const boot = await t.call('linxiao', 'boot');
    expect(boot.me).toMatchObject({ isAdmin: true, dataScope: { scopes: ['self'], via: 'account' } });
    // 管理员该管的事不受影响：系统设置、切换身份
    expect(boot.canSwitchIdentity).toBe(true);
  });

  it('本部门的：同部门的人主持的会议也看得到', async () => {
    org.state.mine = mine(['dept']);
    // 陈立峰（运营中心）主持的 A2 启动会 / 周会进来了；吴刚（生产部）主持、自己没参加的还是看不到
    expect(await t.ids('linxiao', 'meeting.list')).toEqual(['mt_a2_kickoff', 'mt_a2_review', 'mt_a2_weekly', 'mt_df_kickoff', 'mt_df_weekly', 'mt_east_plan', 'mt_east_site']);
  });

  it('管理员身份只对看得到的记录管用：范围外的会议不能凭 id 去改关联、去删', async () => {
    org.state.mine = mine(['self']);
    await expect(t.call('linxiao', 'meeting.projects.set', { id: 'mt_a2_weekly', projectIds: [] })).rejects.toThrow('只有主持人、创建人或管理员可以修改会议关联的项目');
    await expect(t.call('linxiao', 'task.link', { id: 'mt_a2_kickoff_k1', projectId: '' })).rejects.toThrow('只有任务负责人可以修改任务关联的项目和会议');
    await expect(t.call('linxiao', 'project.report.generate', { id: 'pj_a2' })).rejects.toThrow('只有项目负责人可以生成进度汇总报告');
    await expect(t.call('linxiao', 'meeting.delete', { id: 'mt_a2_weekly' })).rejects.toThrow();
    expect(t.store.read().meetings.some((m) => m.id === 'mt_a2_weekly')).toBe(true);
  });

  it('代办：切成别人后按那个人的设置（按手机号对上公司成员），而且不超过登录账号自己的档位', async () => {
    // 登录账号是全部：李娜是什么就是什么（自己参与的）
    org.state.mine = mine(['all']);
    const me = await t.call('linxiao', 'identity.set', { personId: 'lina' });
    expect(me.dataScope).toEqual({ scopes: ['project'], via: 'member' });
    expect((await t.svc.dispatchPc('task.list', {}) as any[]).map((x) => x.id).sort()).toEqual(DF_TASKS);
    // 登录账号只有「自己的」：切过去也只按「自己的」
    org.state.mine = mine(['self']);
    expect(await t.svc.dispatchPc('task.list', {})).toEqual([]);
    expect((await t.svc.dispatchPc('boot', {}) as any).me.dataScope).toEqual({ scopes: ['self'], via: 'member' });
    // 对不上公司成员的人：按「自己的」
    org.state.mine = mine(['all']);
    await t.svc.dispatchPc('identity.set', { personId: 'zhouting' });
    expect((await t.svc.dispatchPc('boot', {}) as any).me.dataScope).toEqual({ scopes: ['self'], via: 'unmatched' });
    // 切回管理员自己：又按登录账号（全部）
    await t.svc.dispatchPc('identity.set', { personId: 'linxiao' });
    expect((await t.svc.dispatchPc('boot', {}) as any).me.dataScope).toBeUndefined();
    expect(await t.ids('linxiao', 'meeting.list')).toHaveLength(10);
  });

  it('超过 7 天没和服务端核对上：写了规则的按「自己的」', async () => {
    org.state.mine = mine(['all'], { expired: true });
    expect((await t.call('linxiao', 'boot')).me.dataScope).toEqual({ scopes: ['self'], via: 'expired' });
    expect(await t.ids('linxiao', 'task.list')).toEqual(DF_TASKS);
    org.state.mine = mine(['all']);
  });
});

describe('看板：原来的范围再叠上数据范围', () => {
  const org = fakeOrgAccess({ mine: mine(['all']), table: table([member('u-zhaolei', PHONES.zhaolei, ['self']), member('u-zhouting', PHONES.zhouting, ['dept'])]) });
  const t = make('board', org.host);
  beforeAll(() => t.boot());
  const taskIds = (b: any): string[] => b.tasks.map((x: any) => x.id).sort();

  it('管理员 · 自己的：还是有看板，但只统计他看得到的任务', async () => {
    org.state.mine = mine(['self']);
    const b = await t.call('linxiao', 'board.get', {});
    expect(taskIds(b)).toEqual(DF_TASKS);
    expect(b.scope).toMatchObject({ all: true, orgScope: ['self'] });
  });

  it('管理员 · 本部门的：看板收到本部门', async () => {
    org.state.mine = mine(['dept']);
    const b = await t.call('linxiao', 'board.get', {});
    expect(b.scope).toMatchObject({ all: false, deptIds: ['d_ops'], deptNames: ['运营中心'], orgScope: ['dept'] });
    expect(taskIds(b)).toEqual(['mt_df_kickoff_k3']);
    expect(b.depts.map((d: any) => d.deptId)).toEqual(['d_ops']);
  });

  it('部门负责人 · 自己的：范围还是自己负责的部门，但只有他看得到的任务', async () => {
    org.state.mine = mine(['all']);
    // 赵磊是研发部负责人；研发部的任务只有 k2，正好是他执行的（看板只在电脑端：管理员代办他的身份）
    const b = await t.call('zhaolei', 'board.get', {});
    expect(b.scope).toMatchObject({ all: false, deptIds: ['d_rd'], orgScope: ['self'] });
    expect(taskIds(b)).toEqual(['mt_df_kickoff_k2']);
  });

  it('没有看板的人不会因为数据范围多出看板', async () => {
    org.state.table = table([member('u-lina', PHONES.lina, ['dept_tree'])]);
    expect((await t.call('lina', 'boot', {}, 'mobile')).me.canSeeBoard).toBe(false);
    await expect(t.call('lina', 'board.get', {})).rejects.toThrow('你没有看板的查看权限');
  });
});

describe('只收紧看得到什么，不改谁能做什么', () => {
  const org = fakeOrgAccess({ mine: mine(['all']) });
  const t = make('actions', org.host);
  const plain = make('actions-plain');
  beforeAll(async () => {
    await t.boot();
    await plain.boot();
    org.state.table = table([member('u-zhengkai', PHONES.zhengkai, ['self']), member('u-lina', PHONES.lina, ['self'])]);
  });

  it('轮到他办的事照常能办：能做的动作和原来一样', async () => {
    // 郑凯要接收的任务
    const a = await t.call('zhengkai', 'task.get', { id: 'mt_a2_kickoff_k1' }, 'mobile');
    const b = await plain.call('zhengkai', 'task.get', { id: 'mt_a2_kickoff_k1' }, 'mobile');
    expect(a.can).toEqual(b.can);
    expect(a.can.accept).toBe(true);
    // 真的接收一次
    await t.call('zhengkai', 'task.accept', { id: 'mt_a2_kickoff_k1' }, 'mobile');
    expect(t.store.read().tasks.find((x) => x.id === 'mt_a2_kickoff_k1')!.status).not.toBe('to_accept');
    // 待办也一样（待办只列轮到自己的事，本来就在「自己的」里）
    expect(await t.call('zhengkai', 'home.get', {}, 'mobile').then((h: any) => h.todos)).toEqual(await plain.call('zhengkai', 'home.get', {}, 'mobile').then(async (h: any) => {
      await plain.call('zhengkai', 'task.accept', { id: 'mt_a2_kickoff_k1' }, 'mobile');
      return (await plain.call('zhengkai', 'home.get', {}, 'mobile')).todos;
    }));
  });

  it('原来能建的照常能建（项目成员在项目里建会议、建任务），建完自己看得到', async () => {
    const m = await t.call('lina', 'meeting.create', { projectIds: ['pj_dfactory'], title: '李娜建的会', attendeeIds: ['liuyang'] }, 'mobile');
    expect(await t.ids('lina', 'meeting.list', 'mobile')).toContain(m.id);
    // 直接建任务只在电脑端（管理员代办她的身份）
    const task = await t.call('lina', 'task.create', { title: '李娜建的任务', assigneeId: 'liuyang', deptId: 'd_ops', due: '2026-12-31', projectId: 'pj_dfactory' });
    expect(await t.ids('lina', 'task.list', 'mobile')).toContain(task.id);
  });

  it('原来不能做的还是不能做：不在的项目挂不进去', async () => {
    await expect(t.call('lina', 'meeting.create', { projectIds: ['pj_east'], title: 'x', attendeeIds: ['liuyang'] }, 'mobile')).rejects.toThrow('不能关联到这个项目');
  });
});
