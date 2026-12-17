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
 *   - 手机端按手机号对人。
 *
 * 2.10.0（用户 2026-12-16）：在组织里会议里的人只用企业微信组织架构，登录账号要先对应到其中一位；电脑端一直按对应的人办理，
 * 不能切身份（原来的代办去掉）、不载入演示数据。这里的「组织」用演示组织的人当成导入的企业微信通讯录（来源记为导入），登录账号对应林晓。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-op-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';
import type { MmOrgAccessHost, MmOrgAccessMember, MmOrgAccessMembers, MmOrgAccessMine, MmOrgAccessSide, MmOrgWecomDirectory } from './dataScope';
import type { MmOrgPage } from './orgPages';
import type { MmDept } from '../../../shared/meetingMgmt/types';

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

function make(dir: string, init: { mine?: MmOrgAccessMine | null; table?: MmOrgAccessMembers | null; upload?: MmOrgAccessHost['uploadWecomDirectory']; company?: boolean; llm?: (prompt: string) => Promise<string | null> } | null) {
  const state: { mine: MmOrgAccessMine | null; table: MmOrgAccessMembers | null; dir: MmOrgWecomDirectory | null } = { mine: init?.mine ?? null, table: init?.table ?? null, dir: null };
  // 2.12.1：company = 宿主有企业微信统一配置（App 2.0.38 起），通讯录由企业管理导入后下发（state.dir），会议里不能自己导入
  const company: Partial<MmOrgAccessHost> = init?.company ? {
    wecomApp: () => ({ supported: true, configured: false, corpId: '', agentId: '', hasWebhook: false, webhookMasked: '', cardBaseUrl: '', ver: '', dir: state.dir?.meta ?? null }),
    wecomConfig: async () => ({ ok: true as const, ver: '', corpId: '', agentId: '', secret: '', webhook: '', cardBaseUrl: '' }),
    pullWecomDirectory: async () => (state.dir ? { ok: true as const, ...state.dir } : { ok: true as const, meta: null, depts: [], people: [] }),
  } : {};
  const host: MmOrgAccessHost = { mine: () => state.mine, members: () => state.table, refresh: async () => {}, ...(init?.upload ? { uploadWecomDirectory: init.upload } : {}), ...company };
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    checkRuntime: vi.fn(async () => ({ python: true, ffmpeg: true, asrModel: 'small', speaker: true, modelsDir: tmp })) as any,
    detectHardware: vi.fn(() => ({ cpu: 'Apple M5 Pro', cores: 18, memGb: 24, arch: 'arm64', platform: 'darwin', appleSilicon: true, freeDiskGb: 120 })) as any,
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    ...(init ? { orgAccess: host } : {}),
  };
  const svc = new MeetingMgmtService({ store, llm: init?.llm ?? (async () => null), emit: () => {}, now: () => NOW, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  /** 电脑端（界面走的就是这条：身份由服务自己定 —— 在组织里是登录账号对应的人） */
  const pc = <R = any>(action: string, payload: unknown = {}): Promise<R> => svc.dispatchPc(action, payload) as Promise<R>;
  /**
   * 先按没有组织载入演示组织（填上手机号）；在组织里（宿主按页面给）再把它当成导入的企业微信通讯录，登录账号对应到 bindTo。
   * 不按页面给的（老版本 App 等）原样不动，好和「原来」比。
   */
  const boot = async (bindTo: string | null = 'linxiao'): Promise<void> => {
    const keep = { mine: state.mine, table: state.table };
    state.mine = null;
    state.table = null;
    await call('linxiao', 'boot');
    store.update((s) => { for (const p of s.org.people) if (PHONES[p.id]) p.mobile = PHONES[p.id]; });
    Object.assign(state, keep);
    if ((svc as unknown as { orgGoverned(): boolean }).orgGoverned()) {
      store.update((s) => {
        s.org.source = 'import';
        if (bindTo) { s.accountLink = { userId: state.mine!.userId, personId: bindTo, at: NOW }; s.meId = bindTo; }
      });
    }
  };
  return { svc, store, call, pc, boot, state };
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
    // 2.10.0：在组织里不能切身份（管理员也不能）
    expect(b.canSwitchIdentity).toBe(false);
    expect(await t.pc('boot')).toMatchObject({ me: { person: { id: 'linxiao' } }, binding: { personId: 'linxiao', orgReady: true, isAdmin: true } });
    expect((await t.call('linxiao', 'board.get')).scope).toMatchObject({ all: true });
    await t.call('linxiao', 'settings.save', { patch: { dueRemindDays: 3 } });
    expect(t.store.read().settings.dueRemindDays).toBe(3);
  });

  it('工作台自己的管理员只授了「会议、任务」：只有这两个页签；不是管理员（设置拒；切身份、载入演示在组织里都不行）；看板接口也拒', async () => {
    const t = make('two-pages', { mine: mine(side({ meetings: OWNER, tasks: OWNER })), table: table([]) });
    await t.boot();
    expect(t.store.read().settings.adminIds).toContain('linxiao'); // 工作台自己的名单里还是他
    const b = await t.call('linxiao', 'boot');
    expect(b.me).toMatchObject({ isAdmin: false, canSeeBoard: false, orgPages: ['home', 'meetings', 'tasks'] });
    expect(b.canSwitchIdentity).toBe(false);
    expect(b.setupPending).toBe(false);
    await expect(t.call('linxiao', 'board.get')).rejects.toThrow('你没有看板的查看权限');
    await expect(t.call('linxiao', 'settings.save', { patch: { dueRemindDays: 5 } })).rejects.toThrow('只有管理员可以');
    await expect(t.pc('identity.set', { personId: 'lina' })).rejects.toThrow('在组织里身份按登录账号，不能切换');
    await expect(t.pc('demo.load')).rejects.toThrow('在组织里只能用企业微信组织架构');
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

describe('会议助手办事（2.13.0 审查）：只给授了的页面上的按钮能办的事', () => {
  /** 记下发给模型的路由提示词：里面列的就是这一句能用的本事 */
  const routeLlm = () => {
    const prompts: string[] = [];
    const llm = async (prompt: string): Promise<string | null> => {
      prompts.push(prompt);
      if (prompt.startsWith('【会议助手:route】')) return JSON.stringify({ tool: 'ask_overall', args: {} });
      if (prompt.startsWith('【会议助手:overall-ask】')) return JSON.stringify({ answer: '好的', refs: [], noAnswer: false });
      return null;
    };
    const tools = (): string[] => {
      const p = [...prompts].reverse().find((x) => x.startsWith('【会议助手:route】')) ?? '';
      return [...p.matchAll(/^- ([a-z_]+): /gm)].map((m) => m[1]!);
    };
    return { llm, tools };
  };
  it('只授「会议」：能建会议、删会议，不能建任务 / 项目、办任务、改项目', async () => {
    const r = routeLlm();
    const t = make('assist-meetings-only', { mine: mine(side({ meetings: OWNER, board: OWNER })), table: table([]), llm: r.llm });
    await t.boot();
    await t.call('linxiao', 'assist.chat', { message: '帮我处理一下', focus: { tab: 'board' } });
    expect(r.tools()).toEqual(expect.arrayContaining(['create_meeting']));
    for (const x of ['create_task', 'create_project', 'assign_task', 'update_progress', 'request_change', 'edit_project_members', 'close_project', 'generate_report']) expect(r.tools()).not.toContain(x);
  });
  it('只授「任务」：能建任务，不能建会议 / 项目、删会议', async () => {
    const r = routeLlm();
    const t = make('assist-tasks-only', { mine: mine(side({ tasks: OWNER, board: OWNER })), table: table([]), llm: r.llm });
    await t.boot();
    await t.call('linxiao', 'assist.chat', { message: '帮我处理一下', focus: { tab: 'board' } });
    expect(r.tools()).toContain('create_task');
    for (const x of ['create_meeting', 'create_project', 'delete_meeting', 'retry_meeting', 'edit_project_members', 'close_project']) expect(r.tools()).not.toContain(x);
  });
  it('整个工作台：三样都能建（和原来一样）', async () => {
    const r = routeLlm();
    const t = make('assist-whole', { mine: mine(whole(OWNER)), table: table([]), llm: r.llm });
    await t.boot();
    await t.call('linxiao', 'assist.chat', { message: '帮我处理一下', focus: { tab: 'board' } });
    expect(r.tools()).toEqual(expect.arrayContaining(['create_task', 'create_meeting', 'create_project']));
  });
});

describe('在组织里不能切身份（2.10.0 去掉代办）与手机端', () => {
  it('管理员（整个工作台都是负责人）也不能切成别人；电脑端一直是登录账号对应的人；工作台自己的管理员名单是空的也一样', async () => {
    const t = make('no-switch', {
      mine: mine(whole(OWNER)),
      table: table([member('lina', side({ tasks: OWNER, board: OWNER })), member('linxiao', whole(OWNER))]),
    });
    await t.boot();
    t.store.update((s) => { s.settings.adminIds = []; });
    const b = await t.pc('boot');
    expect(b).toMatchObject({ canSwitchIdentity: false, me: { person: { id: 'linxiao' }, isAdmin: true } });
    await expect(t.pc('identity.set', { personId: 'lina' })).rejects.toThrow('不能切换');
    expect(t.svc.pcActorId()).toBe('linxiao');
    expect(t.store.read().meId).toBe('linxiao');
    expect(t.store.read().settings.adminIds).toEqual([]);
  });

  it('手机端按手机号对人、按手机端的判定', async () => {
    const t = make('mobile', { mine: mine(whole(OWNER)), table: table([member('zhaolei', whole(OWNER), side({ tasks: USER }))]) });
    await t.boot();
    expect((await t.call('zhaolei', 'boot', {}, 'mobile')).me).toMatchObject({ isAdmin: false, orgPages: ['home', 'tasks'] });
    expect((await t.call('lina', 'boot', {}, 'mobile')).me).toMatchObject({ isAdmin: false, orgPages: ['home'] });
  });

  it('手机页的签核（审查）：电脑上由统一权限判「审批」，手机页没有那一层 —— 服务端按手机端的角色判；异议里删任务还要「删除」；电脑端不变', async () => {
    const t = make('mobile-signoff', { mine: mine(whole(OWNER)), table: table([member('zhaolei', whole(OWNER)), member('lina', whole([...USER, 'approve']))]) });
    await t.boot();
    const err = (p: Promise<unknown>): Promise<string> => p.then(() => 'ok', (e) => String(e?.message));
    for (const [a, pl] of [
      ['meeting.review.approve', { id: 'mt_df_weekly' }], ['meeting.review.return', { id: 'mt_df_weekly' }], ['task.progress.review', { id: 'x' }],
      ['task.objection.review', { id: 'x' }], ['task.objection.arbitrate', { id: 'x' }], ['project.summary.approve', { id: 'x' }],
    ] as const) expect(await err(t.call('zhaolei', a, pl, 'mobile')), a).toContain('会议签核');
    // 对不上公司成员（周婷不在成员表里）：没有角色
    expect(await err(t.call('zhouting', 'meeting.review.approve', { id: 'mt_df_weekly' }, 'mobile'))).toContain('会议签核');
    // 有「审批」：过了这一关，由会议自己的规则判
    expect(await err(t.call('lina', 'meeting.review.approve', { id: 'mt_df_weekly' }, 'mobile'))).not.toContain('会议签核');
    expect(await err(t.call('lina', 'task.objection.review', { id: 'x', decision: 'adopt', changes: { cancel: true } }, 'mobile'))).toContain('删除任务');
    // 电脑端不变（统一权限在界面上判）
    expect(await err(t.call('zhaolei', 'meeting.review.approve', { id: 'mt_df_weekly' }))).not.toContain('会议签核');
  });

  it('登录账号超过 7 天没核对：只有首页、不是管理员', async () => {
    const t = make('expired', { mine: mine(whole(OWNER), { expired: true }), table: table([], { expired: true }) });
    await t.boot();
    expect((await t.call('linxiao', 'boot')).me).toMatchObject({ isAdmin: false, canSeeBoard: false, orgPages: ['home'] });
  });
});

describe('2.10.0：登录账号对应企业微信组织架构里的人（没对应之前什么都不能做）', () => {
  const csv = (name: string, rows: string[]): string => {
    const p = join(tmp, name);
    writeFileSync(p, `\ufeff姓名,帐号,部门,职务,手机,是否部门负责人\n${rows.join('\n')}\n`);
    return p;
  };
  const ZS = '张三,ZhangSan,速腾/研发部,研发经理,13900000001,是';
  const LS = '李四,LiSi,速腾/研发部,工程师,,否';

  it('普通成员第一次打开：不载入演示组织；这台电脑上还没有企业微信组织架构 → 他自己也能配；配好后弹窗对应；对应好才能用、不能自己改对应', async () => {
    const t = make('bind-member', { mine: mine(whole(USER), { name: '用户0409', companyRole: 'member', roleNames: ['使用者'] }), table: table([]) });
    const b0 = await t.pc('boot');
    expect(t.store.read().org).toMatchObject({ source: 'none', people: [] });
    expect(b0.me).toMatchObject({ person: null, isAdmin: false, orgPages: ['home', 'meetings', 'tasks', 'projects', 'board'] });
    expect(b0).toMatchObject({
      canSwitchIdentity: false, setupPending: true,
      account: { name: '用户0409', companyRole: 'member', roleNames: ['使用者'] },
      binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: false },
    });
    // 没对应之前：别的都不能做；演示组织不给
    await expect(t.pc('home.get')).rejects.toThrow('企业微信组织架构还没配置');
    await expect(t.pc('meeting.list')).rejects.toThrow('企业微信组织架构还没配置');
    await expect(t.pc('demo.load')).rejects.toThrow('企业微信组织架构还没配置');
    await expect(t.pc('org.sync', { source: 'demo' })).rejects.toThrow('在组织里只能用企业微信组织架构');
    await expect(t.pc('org.sync')).rejects.toThrow('在组织里只能用企业微信组织架构');
    await expect(t.pc('identity.bind', { personId: 'ZhangSan' })).rejects.toThrow('企业微信组织架构还没配置');
    expect(t.store.read().org.people).toEqual([]);
    // 配置引导能看、企业微信能存（本机没配过，谁都能配）；以前存过的 Secret 不给看
    expect((await t.pc('setup.status')).org).toMatchObject({ source: 'none', people: 0 });
    await t.pc('wecom.save', { corpId: 'ww1', agentId: '1000004', secret: 'sec' });
    await expect(t.pc('wecom.secret.reveal')).rejects.toThrow('请重新填写');
    // 导入企业微信导出的通讯录
    const r = await t.pc('org.import', { path: csv('m1.csv', [ZS, LS]) });
    expect(r).toMatchObject({ source: 'import', people: 2, needIdentity: true });
    const b1 = await t.pc('boot');
    expect(b1).toMatchObject({ setupPending: false, binding: { personId: null, orgReady: true, canConfigure: false } });
    // 配过之后：没有「设置」的人不能再改；还是什么都不能做，要先对应
    await expect(t.pc('org.import', { path: csv('m1.csv', [ZS, LS]) })).rejects.toThrow('先对应你在企业微信组织架构里是哪一位');
    await expect(t.pc('home.get')).rejects.toThrow('先对应你在企业微信组织架构里是哪一位');
    await expect(t.pc('identity.bind', { personId: 'nobody' })).rejects.toThrow();
    // 对应：之后电脑端按李四办理
    expect(await t.pc('identity.bind', { personId: 'LiSi' })).toMatchObject({ person: { id: 'LiSi' } });
    expect(t.store.read().accountLink).toMatchObject({ userId: 'u-linxiao', personId: 'LiSi', at: NOW });
    expect(t.svc.pcActorId()).toBe('LiSi');
    const b2 = await t.pc('boot');
    expect(b2).toMatchObject({ me: { person: { id: 'LiSi' }, isAdmin: false, orgPages: ['home', 'meetings', 'tasks', 'projects', 'board'] }, binding: { personId: 'LiSi' }, canSwitchIdentity: false });
    expect((await t.pc('home.get')).followups).toBeDefined();
    // 不是管理员：不能改对应（再选自己可以）、不能改组织架构、不能切身份
    await expect(t.pc('identity.bind', { personId: 'ZhangSan' })).rejects.toThrow('已经对应过了');
    await t.pc('identity.bind', { personId: 'LiSi' });
    await expect(t.pc('org.import', { path: csv('m1.csv', [ZS, LS]) })).rejects.toThrow('只有管理员可以');
    await expect(t.pc('identity.set', { personId: 'ZhangSan' })).rejects.toThrow('不能切换');
    expect(t.svc.pcActorId()).toBe('LiSi');
    // 手机端不能对应
    await expect(t.call('LiSi', 'identity.bind', { personId: 'LiSi' }, 'mobile')).rejects.toThrow();
  });

  it('能进「设置」的人：没对应时也能配置（企业微信、通讯录、Secret）；能改对应；对应的人离职了要重新对应；换了登录账号也要重新对应', async () => {
    const t = make('bind-admin', { mine: mine(whole(OWNER), { name: '小刘', companyRole: 'owner' }), table: table([]) });
    expect(await t.pc('boot')).toMatchObject({ setupPending: true, me: { person: null, isAdmin: true }, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: true } });
    await t.pc('org.import', { path: csv('a1.csv', [ZS, LS]) });
    await t.pc('wecom.save', { corpId: 'ww1', agentId: '1000004', secret: 'sec' });
    expect((await t.pc('wecom.secret.reveal')).secret).toBe('sec');
    expect(await t.pc('boot')).toMatchObject({ setupPending: true, binding: { personId: null, orgReady: true, canConfigure: true } });
    await expect(t.pc('settings.save', { patch: { dueRemindDays: 3 } })).rejects.toThrow('先对应');
    await t.pc('identity.bind', { personId: 'ZhangSan' });
    await t.pc('identity.bind', { personId: 'LiSi' });
    expect(t.svc.pcActorId()).toBe('LiSi');
    expect((await t.pc('boot')).me).toMatchObject({ person: { id: 'LiSi' }, isAdmin: true });
    await t.pc('settings.save', { patch: { dueRemindDays: 3 } });
    // 李四离职（重新导入没有他）：要重新对应
    expect(await t.pc('org.import', { path: csv('a2.csv', [ZS]) })).toMatchObject({ needIdentity: true });
    expect((await t.pc('boot')).binding).toMatchObject({ personId: null, orgReady: true });
    await expect(t.pc('home.get')).rejects.toThrow('先对应');
    await expect(t.pc('identity.bind', { personId: 'LiSi' })).rejects.toThrow();
    await t.pc('identity.bind', { personId: 'ZhangSan' });
    expect(t.svc.pcActorId()).toBe('ZhangSan');
    // 换了登录账号（对应记录不是这个账号的）
    t.state.mine = mine(whole(OWNER), { userId: 'u-other', name: '别人', companyRole: 'admin' });
    const b = await t.pc('boot');
    expect(b).toMatchObject({ account: { name: '别人', companyRole: 'admin' }, binding: { personId: null } });
    expect(t.svc.pcActorId()).toBeNull();
  });

  it('加入组织前用的演示组织：不算企业微信组织架构，不能对应、什么都不能做（演示组织的人谁都能对应成）', async () => {
    const t2 = make('bind-demo', { mine: null, table: null });
    await t2.call('linxiao', 'boot');
    expect(t2.store.read().org.source).toBe('demo');
    t2.state.mine = mine(whole(OWNER), { name: '小刘', companyRole: 'owner' });
    t2.state.table = table([]);
    expect(t2.svc.pcActorId()).toBeNull();
    expect(await t2.pc('boot')).toMatchObject({ me: { person: null }, binding: { personId: null, orgReady: false, canConfigure: true } });
    await expect(t2.pc('home.get')).rejects.toThrow('企业微信组织架构还没配置');
    await expect(t2.pc('identity.bind', { personId: 'linxiao' })).rejects.toThrow('企业微信组织架构还没配置');
    await expect(t2.pc('demo.load', { replace: true })).rejects.toThrow('企业微信组织架构还没配置');
  });

  it('右上角：老 App 没带名字时按成员表找；角色名原样给；不在组织里没有这些、照旧能切身份、不能对应', async () => {
    const t = make('bind-name', { mine: mine(whole(OWNER)), table: table([member('linxiao', whole(OWNER))]) });
    await t.boot();
    expect((await t.pc('boot')).account).toMatchObject({ name: 'linxiao', roleNames: [] });
    const plain = make('bind-plain', null);
    await plain.boot();
    const b = await plain.pc('boot');
    expect(b.account).toBeUndefined();
    expect(b.binding).toBeUndefined();
    expect(b.canSwitchIdentity).toBe(true);
    await expect(plain.pc('identity.bind', { personId: 'linxiao' })).rejects.toThrow('不在组织里');
  });
});

describe('2.11.0：对应在云端（企业管理员在「工作台权限」授权时选，会议里谁都不选人）', () => {
  const csv = (name: string, rows: string[]): string => {
    const p = join(tmp, name);
    writeFileSync(p, `\ufeff姓名,帐号,部门,职务,手机,是否部门负责人\n${rows.join('\n')}\n`);
    return p;
  };
  const ZS = '张三,ZhangSan,速腾/研发部,研发经理,13900000001,是';
  const LS = '李四,LiSi,速腾/研发部,工程师,,否';
  const uploader = (reply: () => { ok: true; count: number; changed: boolean } | { ok: false; code: string; message: string } = () => ({ ok: true, count: 2, changed: true })) => {
    const calls: unknown[] = [];
    const fn = vi.fn(async (d: unknown) => { calls.push(d); return reply(); });
    return { calls, fn };
  };
  const flush = () => new Promise((r) => setTimeout(r, 0));
  /**
   * 2.12.1：在组织里通讯录只在企业管理里导入 / 同步（会议里不能导入）。企业管理导入了这份名单（ver 每次导入都换），
   * 下发到这台电脑：会议每次有动作时自动取下来换上（取到之后再等几拍，让后台的上传跑完）
   */
  const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
  const companyImport = async (t: ReturnType<typeof make>, ver: string, rows: string[]): Promise<void> => {
    const depts: { id: string; name: string; parentId?: string; leaderIds: string[] }[] = [{ id: 'd_st', name: '速腾', leaderIds: [] }];
    const people = rows.map((r) => {
      const [name, id, path, title, , leader] = r.split(',');
      const dept = path.split('/').pop()!;
      let d = depts.find((x) => x.name === dept);
      if (!d) { d = { id: `d_${depts.length}`, name: dept, parentId: 'd_st', leaderIds: [] }; depts.push(d); }
      if (leader === '是') d.leaderIds.push(id);
      return { id, name, dept, deptId: d.id, ...(title ? { title } : {}) };
    });
    t.state.dir = { meta: { ver, source: 'import', at: ISSUED, count: people.length }, depts, people };
    await t.pc('boot');
    await settle();
  };

  it('没对应的人：没有企业微信组织架构时先配置；同步后传到组织、不弹选人（needIdentity=false）、什么都不能做、只提示找企业管理员；会议里不能自己对应', async () => {
    const up = uploader();
    const t = make('cloud-member', { mine: mine(whole(USER), { name: '用户0409', companyRole: 'member', wecom: null }), table: table([]), upload: up.fn, company: true });
    expect(await t.pc('boot')).toMatchObject({ setupPending: true, binding: { personId: null, orgReady: false, canConfigure: true, mode: 'cloud', wecomName: '' } });
    await expect(t.pc('home.get')).rejects.toThrow('企业微信组织架构还没配置');
    // 2.12.1：会议里不能自己导入（企业管理统一导入）
    await expect(t.pc('org.import', { path: csv('c1.csv', [ZS, LS]) })).rejects.toThrow('企业微信由企业管理统一配置');
    await companyImport(t, 'c1', [ZS, LS]);
    await flush();
    expect(up.calls).toEqual([{ source: 'import', people: [{ userId: 'ZhangSan', name: '张三', dept: '研发部' }, { userId: 'LiSi', name: '李四', dept: '研发部' }] }]);
    expect(await t.pc('boot')).toMatchObject({ setupPending: false, binding: { personId: null, orgReady: true, canConfigure: false, mode: 'cloud', wecomName: '' } });
    await expect(t.pc('home.get')).rejects.toThrow('请联系企业管理员在「企业管理 → 工作台权限」给你授权会议时选出你在企业微信里是谁');
    await expect(t.pc('identity.bind', { personId: 'LiSi' })).rejects.toThrow('会议里不能选');
    expect(t.store.read().accountLink).toBeUndefined();
    // 企业管理员授权时选好了（宿主快照里带上）：不分大小写对上本机通讯录里的人，直接能用
    t.state.mine = mine(whole(USER), { name: '用户0409', companyRole: 'member', wecom: { userId: 'lisi', name: '李四' } });
    expect(await t.pc('boot')).toMatchObject({ me: { person: { id: 'LiSi' } }, binding: { personId: 'LiSi', mode: 'cloud' } });
    expect(t.svc.pcActorId()).toBe('LiSi');
    expect((await t.pc('home.get')).followups).toBeDefined();
    // 还是不能在会议里改对应
    await expect(t.pc('identity.bind', { personId: 'ZhangSan' })).rejects.toThrow('会议里不能选');
    // 企业管理里同一份通讯录再导入一次：名单没变，不重传
    await t.pc('identity.bind', { personId: 'LiSi' }).catch(() => null);
    up.calls.length = 0;
    t.state.mine = mine(whole(OWNER), { name: '用户0409', companyRole: 'admin', wecom: { userId: 'LiSi', name: '李四' } });
    await companyImport(t, 'c1b', [ZS, LS]);
    await flush();
    expect(up.calls).toEqual([]);
  });

  it('2.11.1 所有者 / 企业管理员自己没对应：提示到「工作台权限」给自己授权（不叫他找企业管理员）；成员照旧找企业管理员', async () => {
    for (const [i, role] of (['owner', 'admin'] as const).entries()) {
      const t = make(`cloud-self-${role}`, { mine: mine(whole(OWNER), { name: '小刘', companyRole: role, wecom: null }), table: table([]), upload: uploader().fn, company: true });
      await companyImport(t, `s${i}`, [ZS, LS]);
      expect(await t.pc('boot')).toMatchObject({ account: { companyRole: role }, binding: { personId: null, orgReady: true, mode: 'cloud', wecomName: '' } });
      const err = await t.pc('home.get').then(() => '', (e: Error) => e.message);
      expect(err).toContain('你是企业管理员，还没有对应企业微信里的人：到「企业管理 → 工作台权限」给自己授权会议（已经有授权的点「编辑」）');
      expect(err).not.toContain('请联系企业管理员');
      await expect(t.pc('identity.bind', { personId: 'LiSi' })).rejects.toThrow('会议里不能选');
    }
    const m = make('cloud-self-member', { mine: mine(whole(USER), { name: '用户0409', companyRole: 'member', wecom: null }), table: table([]), upload: uploader().fn, company: true });
    await companyImport(m, 's9', [ZS, LS]);
    const err = await m.pc('home.get').then(() => '', (e: Error) => e.message);
    expect(err).toContain('请联系企业管理员');
    expect(err).not.toContain('给自己授权');
  });

  it('云端对应的人不在这台电脑的通讯录里：提示先同步（带名字）；离职了也一样', async () => {
    const t = make('cloud-missing', { mine: mine(whole(OWNER), { name: '小刘', companyRole: 'owner', wecom: { userId: 'WangWu', name: '王五' } }), table: table([]), upload: uploader().fn, company: true });
    await companyImport(t, 'c2', [ZS, LS]);
    expect(await t.pc('boot')).toMatchObject({ binding: { personId: null, orgReady: true, canConfigure: true, mode: 'cloud', wecomName: '王五' } });
    await expect(t.pc('home.get')).rejects.toThrow('你对应的是企业微信里的「王五」，这台电脑上的企业微信组织架构里没有这个人');
    // 企业管理里重新导入了带他的名单：这台电脑自动跟上，对上了；名单里又没有他（离职）：又对不上
    await companyImport(t, 'c3', [ZS, LS, '王五,WangWu,速腾/市场部,,,否']);
    expect((await t.pc('boot')).binding).toMatchObject({ personId: 'WangWu' });
    await companyImport(t, 'c4', [ZS, LS]);
    expect((await t.pc('boot')).binding).toMatchObject({ personId: null, wecomName: '王五' });
  });

  it('上传：服务端明确不收（没权限换名单）记下来不再问；断网 / 组织服务还不支持下次再传；升级前就同步过的，知道在组织里后补传一次', async () => {
    // 2.12.1：云端组织里会议不能自己同步 / 导入；还会上传的只有升级前在会议里同步 / 导入过、留在这台电脑上的名单
    //（App 还收不到企业管理的配置时照用）。每次打开（换账号 / 重启）核对完组织权限后补传一次，名单没变不重传
    let reply: any = { ok: false, code: 'FORBIDDEN', message: '只有企业管理员…' };
    const up = uploader(() => reply);
    const reopen = async (rows: string[] | null): Promise<ReturnType<typeof make>> => {
      const t = make('cloud-upload', { mine: mine(whole(OWNER), { name: '小刘', companyRole: 'owner', wecom: null }), table: table([]), upload: up.fn });
      if (rows) {
        t.store.update((st) => {
          const depts: MmDept[] = [{ id: 'd_st', name: '速腾', leaderIds: [] }];
          st.org.people = rows.map((r) => {
            const [name, id, path, title] = r.split(',');
            const dept = path.split('/').pop()!;
            let d = depts.find((x) => x.name === dept);
            if (!d) { d = { id: `d_${depts.length}`, name: dept, parentId: 'd_st', leaderIds: [] }; depts.push(d); }
            return { id, name, deptId: d.id, wecomUserId: id, ...(title ? { title } : {}) };
          });
          st.org.depts = depts;
          st.org.source = 'import';
        });
      }
      await t.pc('boot');
      await flush();
      return t;
    };
    let t = await reopen([ZS, LS]);
    expect(up.calls).toEqual([{ source: 'import', people: [{ userId: 'ZhangSan', name: '张三', dept: '研发部' }, { userId: 'LiSi', name: '李四', dept: '研发部' }] }]);
    expect(t.store.read().wecomDirSent?.hash).toBeTruthy();
    t = await reopen(null);
    expect(up.calls).toHaveLength(1);
    // 断网：不记，下次再传
    reply = { ok: false, code: 'OFFLINE', message: '连不上服务器' };
    t = await reopen([ZS]);
    expect(up.calls).toHaveLength(2);
    const sent = t.store.read().wecomDirSent?.hash;
    // 组织服务还不支持（官网没更新）/ 不认识这条命令：同样不记，官网更新后再传
    for (const code of ['UNSUPPORTED', 'UNKNOWN_COMMAND']) {
      reply = { ok: false, code, message: '…' };
      t = await reopen(null);
      expect(t.store.read().wecomDirSent?.hash).toBe(sent);
    }
    expect(up.calls).toHaveLength(4);
    reply = { ok: true, count: 1, changed: true };
    t = await reopen(null);
    expect(up.calls).toHaveLength(5);
    expect(t.store.read().wecomDirSent?.hash).not.toBe(sent);
    // 升级前就同步过（没传过）：再打开一次就补传
    t.store.update((st) => { delete st.wecomDirSent; });
    await reopen(null);
    expect(up.calls).toHaveLength(6);
  });

  it('老 App（宿主没有 wecom 字段 / 没有上传能力）：照旧本机弹窗对应，不传名单', async () => {
    const up = uploader();
    const t = make('cloud-old', { mine: mine(whole(USER), { name: '用户0409', companyRole: 'member' }), table: table([]) });
    expect(await t.pc('org.import', { path: csv('o1.csv', [ZS, LS]) })).toMatchObject({ needIdentity: true });
    expect((await t.pc('boot')).binding).toMatchObject({ mode: 'local' });
    expect(await t.pc('identity.bind', { personId: 'LiSi' })).toMatchObject({ person: { id: 'LiSi' } });
    expect(up.calls).toEqual([]);
  });
});
