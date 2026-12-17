/**
 * 2.12.0：企业微信由「企业管理 → 企业微信」统一配置（用户 2026-12-16「一个人配置全企业受用；下发 key，每台电脑自己去企业微信取；
 * 同一个通知地址也要同步过去」）。真的服务 + 真落盘（临时目录）；宿主能力和企业微信用替身（形状同宿主 / WecomClient）。
 *
 * 要证明的：
 *   - 企业管理里配了自建应用：会议自动取下发的配置（Secret、群机器人地址、卡片跳转地址）加密存进本机，自己去企业微信同步通讯录，
 *     云端对应的人直接能用（不用每台电脑各配、各同步）；配置版本没变不再取、不再同步；
 *   - 会议里不能改企业微信配置、不能导入通讯录、不能查看 Secret（提示去企业管理）；
 *   - 企业管理里没有自建应用、只导入了通讯录：会议取企业管理里的名单（人员 id 沿用），名单版本没变不再取；
 *   - 企业管理里清掉了配置：本机下发的配置一并清掉，通讯录留着；
 *   - 2.12.1（用户 2026-12-17「这里应该是删除掉啊，里面的东西应该在企业管理统一配置」）：云端组织里（App 2.0.37 起）
 *     收不到企业管理的配置（App 没有统一配置能力 / 快照里还没有）时，会议里也不能配、不能导入，只提示更新 App；
 *     本机以前自己配的企业微信照用（不断通知），企业管理配好后自动换掉；
 *   - 非云端组织（App 2.0.36）、个人版：照旧本机配置。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-wm-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals, type WecomLike } from './service';
import type { MmOrgAccessHost, MmOrgAccessMine, MmOrgAccessSide, MmOrgWecomApp, MmOrgWecomConfig, MmOrgWecomDirectory } from './dataScope';
import type { MmOrgPage } from './orgPages';
import type { MmDept, MmPerson } from '../../../shared/meetingMgmt/types';

const NOW = new Date(2026, 11, 16, 10, 0, 0).getTime();
const ISSUED = new Date(NOW - 60_000).toISOString();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-wm-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const ALL: MmOrgPage[] = ['meetings', 'tasks', 'projects', 'board', 'settings'];
const USER = ['view', 'use'];
const OWNER = ['view', 'use', 'create', 'edit', 'read_detail', 'export', 'share', 'delete', 'assign', 'dispatch'];
const whole = (acts: readonly string[]): MmOrgAccessSide => ({ configured: true, access: true, dataScopes: ['all'], modules: Object.fromEntries(ALL.map((p) => [p, { access: acts.includes('use'), actions: [...acts] }])) });
const mine = (o: Partial<MmOrgAccessMine> = {}): MmOrgAccessMine => ({ userId: 'u-0409', name: '用户0409', companyRole: 'member', configured: true, expired: false, issuedAt: ISSUED, pc: whole(USER), mobile: whole(USER), wecom: { userId: 'lisi', name: '李四' }, ...o });

const WX_ORG: { depts: MmDept[]; people: MmPerson[] } = {
  depts: [{ id: '1', name: '速腾', leaderIds: ['ZhangSan'] }, { id: '2', name: '研发部', parentId: '1', leaderIds: ['ZhangSan'] }],
  people: [
    { id: 'ZhangSan', name: '张三', deptId: '2', title: '研发经理', wecomUserId: 'ZhangSan' },
    { id: 'LiSi', name: '李四', deptId: '2', leaderId: 'ZhangSan', wecomUserId: 'LiSi' },
  ],
};
const APP: MmOrgWecomApp = { supported: true, configured: true, corpId: 'ww1', agentId: '1000002', hasWebhook: true, webhookMasked: '…key=abcd****abcd', cardBaseUrl: 'https://mm.taituai.com/a1b2', ver: '7|9', dir: null };
const CFG: MmOrgWecomConfig = { ver: '7|9', corpId: 'ww1', agentId: '1000002', secret: 'S3cret', webhook: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=abcdef0123456789abcd', cardBaseUrl: 'https://mm.taituai.com/a1b2' };

function make(dir: string, o: { app?: MmOrgWecomApp | null; cfg?: MmOrgWecomConfig; dirData?: MmOrgWecomDirectory; mine?: MmOrgAccessMine; noWecomHost?: boolean; noOrg?: boolean; ext?: Partial<MmExternals> } = {}) {
  const state = { app: o.app === undefined ? APP : o.app, cfg: o.cfg ?? CFG, dirData: o.dirData, mine: o.mine ?? mine() };
  const calls = { config: 0, pull: 0, fetchOrg: 0, secrets: [] as string[] };
  const host: MmOrgAccessHost = {
    mine: () => state.mine,
    members: () => ({ configured: true, expired: false, issuedAt: ISSUED, members: [] }),
    refresh: async () => {},
    ...(o.noWecomHost ? {} : {
      wecomApp: () => state.app,
      wecomConfig: async () => { calls.config += 1; return { ok: true as const, ...state.cfg }; },
      pullWecomDirectory: async () => { calls.pull += 1; return state.dirData ? { ok: true as const, ...state.dirData } : { ok: true as const, meta: null, depts: [], people: [] }; },
    }),
  };
  const wecom: WecomLike = {
    test: async () => ({ ok: true }),
    fetchOrg: async () => { calls.fetchOrg += 1; return JSON.parse(JSON.stringify(WX_ORG)); },
    sendCard: async () => ({ ok: true }),
  };
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    checkRuntime: vi.fn(async () => ({ python: true, ffmpeg: true, asrModel: 'small', speaker: true, modelsDir: tmp })) as any,
    detectHardware: vi.fn(() => ({ cpu: 'Apple M5 Pro', cores: 18, memGb: 24, arch: 'arm64', platform: 'darwin', appleSilicon: true, freeDiskGb: 120 })) as any,
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    createWecom: vi.fn((c: { corpId: string; agentId: string; secret: string }) => { calls.secrets.push(`${c.corpId}/${c.agentId}/${c.secret}`); return wecom; }),
    ...(o.noOrg ? {} : { orgAccess: host }),
    ...(o.ext || {}),
  };
  const svc = new MeetingMgmtService({ store, llm: async () => null, emit: () => {}, now: () => NOW, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const pc = <R = any>(action: string, payload: unknown = {}): Promise<R> => svc.dispatchPc(action, payload) as Promise<R>;
  /** 等后台跟上企业管理配置的那一轮跑完 */
  const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
  return { svc, store, pc, settle, state, calls };
}

describe('2.12.0：企业管理里配了自建应用 → 下发到本机，会议自己去企业微信同步', () => {
  it('第一次打开：取到配置加密存进本机，自动从企业微信同步通讯录，云端对应的人直接能用；版本没变不再取、不再同步', async () => {
    const t = make('managed-app');
    expect(await t.pc('boot')).toMatchObject({ binding: { personId: null, mode: 'cloud' }, wecomOrg: { managed: true, configured: true } });
    await t.settle();
    expect(t.calls.config).toBe(1);
    expect(t.calls.secrets).toEqual(['ww1/1000002/S3cret']);
    expect(t.calls.fetchOrg).toBe(1);
    const s = t.store.read();
    expect(s.settings.wecom).toMatchObject({ corpId: 'ww1', agentId: '1000002', hasSecret: true, hasWebhook: true, webhookMasked: '…key=abcd****abcd', cardBaseUrl: 'https://mm.taituai.com/a1b2', managed: { ver: '7|9' } });
    // 凭据只加密存在本机（state 里没有原文）
    expect(t.store.readSecret()).toBe('S:S3cret');
    expect(t.store.readWebhook()).toBe(`S:${CFG.webhook}`);
    expect(JSON.stringify(s)).not.toContain('S3cret');
    expect(s.org.source).toBe('wecom');
    const b = await t.pc('boot');
    expect(b).toMatchObject({ me: { person: { id: 'LiSi' } }, binding: { personId: 'LiSi' }, wecomConnected: true, pushChannel: 'app' });
    expect((await t.pc('home.get')).followups).toBeDefined();
    await t.settle();
    expect([t.calls.config, t.calls.fetchOrg]).toEqual([1, 1]);
  });

  it('会议里不能改企业微信配置、不能导入通讯录、不能看 Secret（提示去企业管理）；「立即同步」用下发的配置从企业微信取', async () => {
    const t = make('managed-locked', { mine: mine({ companyRole: 'owner', pc: whole(OWNER), mobile: whole(OWNER) }) });
    await t.pc('boot');
    await t.settle();
    for (const [action, payload] of [['wecom.save', { corpId: 'x', agentId: '1', secret: 'y' }], ['wecom.webhook.save', { url: '' }], ['org.import', { path: '/nope.csv' }], ['wecom.secret.reveal', {}]] as const) {
      await expect(t.pc(action, payload)).rejects.toThrow('企业微信由企业管理统一配置：请企业管理员到「企业管理 → 企业微信」修改');
    }
    expect(t.store.read().settings.wecom.managed).toBeTruthy();
    expect(await t.pc('org.sync')).toMatchObject({ source: 'wecom', needIdentity: false });
    expect(t.calls.fetchOrg).toBe(2);
    expect(t.calls.config).toBe(1);
    // 2.12.1：企微账号以企业管理的通讯录为准（云端对应按它认人），会议里不能改；手机号照常能填（群机器人按它提醒）
    await expect(t.pc('org.person.contact', { personId: 'ZhangSan', wecomUserId: 'LiSi' })).rejects.toThrow('在组织里企微账号以企业管理的通讯录为准');
    expect(await t.pc('org.person.contact', { personId: 'ZhangSan', mobile: '13800008015' })).toMatchObject({ mobile: '13800008015', wecomUserId: 'ZhangSan' });
  });

  it('企业管理里改了配置（版本变了）：重新取、换上新 Secret、再同步一次；企业管理里清掉了：本机下发的一并清掉，通讯录留着', async () => {
    const t = make('managed-change');
    await t.pc('boot');
    await t.settle();
    t.state.app = { ...APP, ver: '8|9' };
    t.state.cfg = { ...CFG, ver: '8|9', secret: 'N3w' };
    await t.pc('boot');
    await t.settle();
    expect(t.calls.config).toBe(2);
    expect(t.calls.secrets.at(-1)).toBe('ww1/1000002/N3w');
    expect(t.calls.fetchOrg).toBe(2);
    expect(t.store.read().settings.wecom.managed?.ver).toBe('8|9');
    t.state.app = { ...APP, configured: false, hasWebhook: false, cardBaseUrl: '', ver: '' };
    await t.pc('boot');
    await t.settle();
    const s = t.store.read();
    expect(s.settings.wecom).toEqual({ corpId: '', agentId: '', hasSecret: false });
    expect(t.store.readSecret()).toBe('');
    expect(t.store.readWebhook()).toBe('');
    expect(s.org.people.map((p) => p.id).sort()).toEqual(['LiSi', 'ZhangSan']);
  });

  it('换了组织（版本号碰巧一样）也重取；被移出组织后没人打开会议，定时器那一轮也清掉下发的 Secret', async () => {
    const t = make('managed-move');
    await t.pc('boot');
    await t.settle();
    expect(t.calls.config).toBe(1);
    // 另一个组织：同样从 1 数起的版本号，登录账号在那边是另一个成员
    t.state.mine = mine({ userId: 'u-other-org' });
    await t.pc('boot');
    await t.settle();
    expect(t.calls.config).toBe(2);
    // 移出组织：只有定时器在跑（不经 dispatch）
    t.state.mine = null as unknown as MmOrgAccessMine;
    await t.svc.tick();
    await t.settle();
    expect(t.store.read().settings.wecom.managed).toBeUndefined();
    expect(t.store.readSecret()).toBe('');
  });
});

describe('2.12.0：企业管理里没有自建应用、只导入了通讯录 → 会议取企业管理里的名单', () => {
  const DIR: MmOrgWecomDirectory = {
    meta: { ver: 'v1', source: 'import', at: ISSUED, count: 3 },
    depts: [{ id: 'd_a', name: '速腾', leaderIds: [] }, { id: 'd_b', name: '研发部', parentId: 'd_a', leaderIds: ['LiSi'] }],
    people: [
      { id: 'LiSi', name: '李四', dept: '研发部', deptId: 'd_b', title: '工程师' },
      { id: 'p_0123456789', name: '王五', dept: '研发部', deptId: 'd_b', leaderId: 'LiSi' },
      { id: 'ZhaoLiu', name: '赵六', dept: '', deptId: 'd_gone' },
    ],
  };
  it('取下来换上（有企业微信账号的记账号，生成的 id 不当账号；部门不在名单里的归「未分配部门」）；名单版本没变不再取，变了再取', async () => {
    const t = make('managed-dir', { app: { ...APP, configured: false, hasWebhook: false, cardBaseUrl: '', ver: '', dir: DIR.meta }, dirData: DIR });
    await t.pc('boot');
    await t.settle();
    expect(t.calls.pull).toBe(1);
    expect(t.calls.config).toBe(0);
    expect(t.calls.fetchOrg).toBe(0);
    const s = t.store.read();
    expect(s.org.source).toBe('import');
    expect(s.cloudDirVer).toBe('v1');
    expect(s.org.people.find((p) => p.id === 'LiSi')).toMatchObject({ wecomUserId: 'LiSi', deptId: 'd_b', title: '工程师' });
    expect(s.org.people.find((p) => p.id === 'p_0123456789')).toMatchObject({ leaderId: 'LiSi' });
    expect(s.org.people.find((p) => p.id === 'p_0123456789')!.wecomUserId).toBeUndefined();
    expect(s.org.people.find((p) => p.id === 'ZhaoLiu')!.deptId).toBe('d_unassigned');
    expect(s.org.depts.find((d) => d.id === 'd_unassigned')?.name).toBe('未分配部门');
    expect((await t.pc('boot')).binding).toMatchObject({ personId: 'LiSi' });
    await t.settle();
    expect(t.calls.pull).toBe(1);
    // 企业管理里重新导入了（版本变了）：再取一次
    t.state.app = { ...t.state.app!, dir: { ...DIR.meta!, ver: 'v2' } };
    t.state.dirData = { ...DIR, meta: { ...DIR.meta!, ver: 'v2' } };
    await t.pc('boot');
    await t.settle();
    expect(t.calls.pull).toBe(2);
    expect(t.store.read().cloudDirVer).toBe('v2');
  });

  it('企业管理里什么都没配：不取、不清本机原来的；不能在会议里配，提示企业管理员去企业管理配', async () => {
    const t = make('managed-empty', { app: { ...APP, configured: false, hasWebhook: false, cardBaseUrl: '', ver: '', dir: null }, mine: mine({ companyRole: 'admin', wecom: null, pc: whole(OWNER), mobile: whole(OWNER) }) });
    expect(await t.pc('boot')).toMatchObject({ wecomOrg: { managed: true, configured: false, dirSource: null, companyAdmin: true } });
    await t.settle();
    expect([t.calls.config, t.calls.pull, t.calls.fetchOrg]).toEqual([0, 0, 0]);
    await expect(t.pc('org.sync')).rejects.toThrow('企业管理里还没有配置企业微信');
    await expect(t.pc('wecom.save', { corpId: 'x', agentId: '1', secret: 'y' })).rejects.toThrow('企业管理 → 企业微信');
    // 还没有通讯录时被挡住的操作：企业管理员看到去企业管理配，普通成员看到请企业管理员去配（不叫他自己同步 / 导入）
    await expect(t.pc('home.get')).rejects.toThrow('到「企业管理 → 企业微信」配置自建应用');
    const m = make('managed-empty-member', { app: { ...APP, configured: false, hasWebhook: false, cardBaseUrl: '', ver: '', dir: null }, mine: mine({ wecom: null }) });
    await expect(m.pc('home.get')).rejects.toThrow('请企业管理员到「企业管理 → 企业微信」配置');
  });
});

const UNAVAILABLE = '企业微信在「企业管理 → 企业微信」统一配置，会议里不再单独配置。这台电脑的泰途 App 版本太旧，收不到企业管理里的配置：请更新到最新版';
/** 本机以前自己在会议里配的企业微信（不是企业管理下发的） */
function seedLocalWecom(t: ReturnType<typeof make>): void {
  t.store.writeSecret('S:L0cal');
  t.store.update((st) => { st.settings.wecom = { corpId: 'ww9', agentId: '1000009', hasSecret: true }; });
}

describe('2.12.1：云端组织里收不到企业管理的配置 → 会议里也不能配，提示更新 App；本机以前配的照用', () => {
  it('App 2.0.37（云端对应、宿主没有统一配置能力）：不能保存 / 导入 / 看 Secret / 配群机器人，同步提示更新 App，boot 说明原因', async () => {
    const t = make('old-app', { noWecomHost: true, mine: mine({ companyRole: 'owner', pc: whole(OWNER), mobile: whole(OWNER) }) });
    expect((await t.pc('boot')).wecomOrg).toMatchObject({ managed: true, unavailable: 'old-app', configured: false, companyAdmin: true, localLeft: false });
    for (const [action, payload] of [['wecom.save', { corpId: 'x', agentId: '1', secret: 'y' }], ['wecom.webhook.save', { url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=abcdef0123456789abcd' }], ['org.import', { path: '/nope.csv' }], ['wecom.secret.reveal', {}], ['org.sync', {}]] as const) {
      await expect(t.pc(action, payload)).rejects.toThrow(UNAVAILABLE);
    }
    // 还没有通讯录时被挡住的操作也说同一个原因（不叫他去会议里填）
    await expect(t.pc('home.get')).rejects.toThrow(UNAVAILABLE);
    const s = t.store.read();
    expect(s.settings.wecom).toEqual({ corpId: '', agentId: '', hasSecret: false });
    expect(t.store.readWebhook()).toBe('');
  });

  it('本机以前在会议里配过自建应用：照用（同步通讯录、通知照发），界面标出「以前配的先照用」', async () => {
    const t = make('old-app-local', { noWecomHost: true, mine: mine({ companyRole: 'owner', pc: whole(OWNER), mobile: whole(OWNER) }) });
    seedLocalWecom(t);
    expect((await t.pc('boot')).wecomOrg).toMatchObject({ unavailable: 'old-app', localLeft: true });
    expect(await t.pc('org.sync')).toMatchObject({ source: 'wecom' });
    expect(t.calls.secrets).toEqual(['ww9/1000009/L0cal']);
    expect(await t.pc('boot')).toMatchObject({ binding: { personId: 'LiSi' }, wecomConnected: true, pushChannel: 'app' });
    await expect(t.pc('wecom.save', { corpId: 'ww8', agentId: '1', secret: 'z' })).rejects.toThrow(UNAVAILABLE);
    expect(t.store.read().settings.wecom.corpId).toBe('ww9');
  });

  it('组织服务 / 快照还不支持（supported=false）：同上，原因是 unsupported；不去取配置', async () => {
    const t = make('unsupported', { app: { ...APP, supported: false }, mine: mine({ companyRole: 'member' }) });
    expect((await t.pc('boot')).wecomOrg).toMatchObject({ managed: true, unavailable: 'unsupported', companyAdmin: false });
    await t.settle();
    expect([t.calls.config, t.calls.pull]).toEqual([0, 0]);
    // 说清楚：不是要他在会议里配；2.12.2：也不叫已经是最新版的人更新 App —— 企业管理员保存一次企业微信配置就会收到
    const err = await t.pc('home.get').then(() => '', (e: Error) => e.message);
    expect(err).toContain('这台电脑还没收到企业管理里的企业微信配置：企业管理员在「企业管理 → 企业微信」保存一次后会自动收到');
    expect(err).not.toContain('更新');
  });

  it('企业管理里配好之后（快照支持了）：换成企业管理下发的，不再标「以前配的」', async () => {
    const t = make('unsupported-then-managed', { app: { ...APP, supported: false }, mine: mine({ companyRole: 'owner', pc: whole(OWNER), mobile: whole(OWNER) }) });
    seedLocalWecom(t);
    expect((await t.pc('boot')).wecomOrg).toMatchObject({ unavailable: 'unsupported', localLeft: true });
    t.state.app = APP;
    await t.pc('boot');
    await t.settle();
    expect(t.calls.secrets.at(-1)).toBe('ww1/1000002/S3cret');
    const b = await t.pc('boot');
    expect(b.wecomOrg).toMatchObject({ managed: true, configured: true, localLeft: false });
    expect(b.wecomOrg.unavailable).toBeUndefined();
  });
});

describe('非云端组织（App 2.0.36）/ 个人版 → 照旧本机配置', () => {
  it('App 2.0.36（宿主不给 wecom 字段 = 本机对应，也没有统一配置能力）：boot 不带 wecomOrg，会议里照常能配企业微信', async () => {
    const t = make('legacy-host', { noWecomHost: true, mine: mine({ companyRole: 'owner', pc: whole(OWNER), mobile: whole(OWNER), wecom: undefined }) });
    expect((await t.pc('boot')).wecomOrg).toBeNull();
    await t.pc('wecom.save', { corpId: 'ww9', agentId: '1000009', secret: 'L0cal' });
    expect(t.store.read().settings.wecom).toMatchObject({ corpId: 'ww9', hasSecret: true });
    expect(t.store.read().settings.wecom.managed).toBeUndefined();
  });
  it('个人版（不在组织里）：boot 不带 wecomOrg，会议里照常能配企业微信、配群机器人', async () => {
    const t = make('personal', { noOrg: true });
    expect((await t.pc('boot')).wecomOrg).toBeNull();
    await t.pc('wecom.save', { corpId: 'ww9', agentId: '1000009', secret: 'L0cal' });
    await t.pc('wecom.webhook.save', { url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=abcdef0123456789abcd' });
    expect(t.store.read().settings.wecom).toMatchObject({ corpId: 'ww9', hasSecret: true, hasWebhook: true });
  });
});

describe('2.12.2：手机页自动外网地址 × 企业管理下发的卡片地址', () => {
  it('下发的卡片地址是全公司一个（只对一台电脑对）：这台电脑连上了自动地址就用自己的，连不上（没登录 / 服务器不让连）才用下发的', async () => {
    let st: { state: 'connecting' | 'online' | 'signed-out'; url: string | null; active: number } = { state: 'connecting', url: null, active: 0 };
    let notify: (s: typeof st) => void = () => {};
    const t = make('managed-serve', {
      mine: mine({ pc: whole(OWNER), mobile: whole(OWNER) }),
      ext: {
        startMobileServer: vi.fn(async () => ({ url: 'http://192.168.1.5:8280', port: 8280, stop: vi.fn(async () => {}) })),
        serveTunnel: {
          create: (o) => { notify = o.onChange as typeof notify; return { status: () => st, kick: () => {}, stop: () => {} }; },
          account: () => 'acct-0409',
        },
      },
    });
    await t.pc('boot');
    await t.settle();
    expect(t.store.read().settings.wecom).toMatchObject({ cardBaseUrl: 'https://mm.taituai.com/a1b2', managed: { ver: '7|9' } });
    await t.pc('mobile.start');
    expect((await t.pc('mobile.status')).publicBase).toBe('https://mm.taituai.com/a1b2');
    st = { state: 'online', url: 'https://mm.taituai.com/k3m9x2q7w1z8p4r6', active: 0 };
    notify(st);
    expect(await t.pc('mobile.status')).toMatchObject({ publicBase: 'https://mm.taituai.com/k3m9x2q7w1z8p4r6', lanOnly: false, auto: { state: 'online', manual: false } });
    expect((await t.pc('mobile.link')).url.startsWith('https://mm.taituai.com/k3m9x2q7w1z8p4r6/')).toBe(true);
    st = { state: 'signed-out', url: null, active: 0 };
    notify(st);
    expect(await t.pc('mobile.status')).toMatchObject({ publicBase: 'https://mm.taituai.com/a1b2', auto: { state: 'signed-out', manual: true } });
    await t.svc.stop();
  });

  it('声纹页「用 https 打开」只给这台电脑自己的地址（会带上本人令牌）：企业下发的卡片地址可能是别的电脑的，不给', async () => {
    let st: { state: 'connecting' | 'online' | 'signed-out'; url: string | null; active: number } = { state: 'connecting', url: null, active: 0 };
    let notify: (s: typeof st) => void = () => {};
    let opts: { publicBase?: () => string | undefined } = {};
    const t = make('managed-own-base', {
      mine: mine({ pc: whole(OWNER), mobile: whole(OWNER) }),
      ext: {
        startMobileServer: vi.fn(async (o: any) => { opts = o; return { url: 'http://192.168.1.5:8280', port: 8280, stop: vi.fn(async () => {}) }; }),
        serveTunnel: {
          create: (o) => { notify = o.onChange as typeof notify; return { status: () => st, kick: () => {}, stop: () => {} }; },
          account: () => 'acct-0409',
        },
      },
    });
    await t.pc('boot');
    await t.settle();
    await t.pc('mobile.start');
    // 卡片 / 专属链接照旧用下发的地址；声纹页的 https 跳转不用
    expect((await t.pc('mobile.status')).publicBase).toBe('https://mm.taituai.com/a1b2');
    expect(opts.publicBase?.()).toBeUndefined();
    st = { state: 'online', url: 'https://mm.taituai.com/k3m9x2q7w1z8p4r6', active: 0 };
    notify(st);
    expect(opts.publicBase?.()).toBe('https://mm.taituai.com/k3m9x2q7w1z8p4r6');
    await t.svc.stop();
  });
});

describe('2.12.2：会议还不能用时（用户 2026-12-17「赋予权限了之后首次进入也不能白啊」）', () => {
  it('企业管理统一配置、这台电脑还没有通讯录：配置引导的「完成」不再报错（只记下走过引导）；还是什么都不能做', async () => {
    for (const [dir, o] of [
      ['blk-unsupported', { app: { ...APP, supported: false } }],
      ['blk-unconfigured', { app: { ...APP, configured: false, hasWebhook: false, cardBaseUrl: '', ver: '', dir: null } }],
      ['blk-old-app', { noWecomHost: true }],
    ] as const) {
      const t = make(dir, { ...o, mine: mine({ companyRole: 'member' }) });
      const b = await t.pc('boot');
      expect(b).toMatchObject({ binding: { personId: null, orgReady: false }, setupPending: true });
      expect(b.wecomOrg).toBeTruthy();
      expect(await t.pc('setup.finish')).toMatchObject({ ok: true });
      expect((await t.pc('boot')).setupPending).toBe(false);
      await expect(t.pc('home.get')).rejects.toThrow('企业管理 → 企业微信');
    }
  });

  it('不是企业管理统一配置（App 2.0.36 本机对应）/ 已经有通讯录还没对应：「完成」照旧要先对应身份', async () => {
    const legacy = make('blk-legacy', { noWecomHost: true, mine: mine({ wecom: undefined }) });
    expect((await legacy.pc('boot')).wecomOrg ?? null).toBeNull();
    await expect(legacy.pc('setup.finish')).rejects.toThrow('企业微信组织架构还没配置');
    // 企业管理下发的通讯录已经同步到这台电脑、登录账号还没对应：照旧挡住，说清找谁
    const t = make('blk-ready', { mine: mine({ wecom: null }) });
    await t.pc('boot');
    await t.settle();
    expect((await t.pc('boot')).binding).toMatchObject({ personId: null, orgReady: true });
    await expect(t.pc('setup.finish')).rejects.toThrow('请联系企业管理员');
  });

  it('boot 带上企业管理员（宿主给了才带；所有者在前、最多 5 位、只要名字 / 职位 / 角色，坏数据丢掉）；老 App 不带', async () => {
    const admins = [
      { name: '周启明', title: '信息部经理', role: 'admin' },
      { name: '林晓', title: '运营负责人', role: 'owner', phone: '13800000000' },
      { name: '', role: 'admin' }, { name: '坏角色', role: 'member' }, null, 'x',
      { name: 'A3', role: 'admin' }, { name: 'A4', role: 'admin' }, { name: 'A5', role: 'admin' }, { name: 'A6', role: 'admin' },
    ];
    const t = make('blk-admins', { app: { ...APP, supported: false }, mine: mine({ admins } as unknown as Partial<MmOrgAccessMine>) });
    const b = await t.pc('boot');
    expect(b.admins).toEqual([
      { name: '林晓', title: '运营负责人', role: 'owner' },
      { name: '周启明', title: '信息部经理', role: 'admin' },
      { name: 'A3', role: 'admin' }, { name: 'A4', role: 'admin' }, { name: 'A5', role: 'admin' },
    ]);
    expect(JSON.stringify(b)).not.toContain('13800000000');
    const old = make('blk-no-admins', { app: { ...APP, supported: false } });
    expect('admins' in (await old.pc('boot'))).toBe(false);
    const bad = make('blk-bad-admins', { app: { ...APP, supported: false }, mine: mine({ admins: 'oops' } as unknown as Partial<MmOrgAccessMine>) });
    expect('admins' in (await bad.pc('boot'))).toBe(false);
  });

  it('「刷新」（org.recheck）：向组织强制核对一次、跟上企业管理里的企业微信；没对应身份也能点；手机页不能点', async () => {
    const t = make('blk-recheck', { app: { ...APP, supported: false } });
    const refresh = vi.fn(async () => {});
    const host = (t.svc as unknown as { ext: { orgAccess: MmOrgAccessHost } }).ext.orgAccess;
    host.refresh = refresh;
    expect((await t.pc('boot')).wecomOrg).toMatchObject({ unavailable: 'unsupported' });
    await t.settle();
    // 企业管理员保存了一次企业微信配置：快照整份重取后支持了
    t.state.app = APP;
    refresh.mockClear();
    expect(await t.pc('org.recheck')).toEqual({ ok: true });
    expect(refresh).toHaveBeenCalledWith({ force: true });
    expect(t.calls.config).toBe(1);
    expect(t.calls.fetchOrg).toBe(1);
    expect((await t.pc('boot')).binding).toMatchObject({ personId: 'LiSi' });
    await expect(t.svc.dispatch('LiSi', 'org.recheck', {}, 'mobile')).rejects.toThrow('手机页不能执行这个操作');
  });
});
