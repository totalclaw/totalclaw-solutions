/**
 * 会议智能管理 · 组织数据范围（2.7.0）的纯函数：认人（企微账号 / 手机号）、这个人按哪几档、每一档落到会议 / 任务 / 项目上看得到什么。
 * 服务层怎么用（列表、详情、看板、手机页）在 service.dataScope.test.ts。
 */
import { describe, expect, it } from 'vitest';
import type { MmMeeting, MmOrg, MmProject, MmTask } from '../../../shared/meetingMgmt/types';
import {
  buildDataScope, capScopes, displayScopes, matchMember, meetingInScope, normalizePhone, normalizeScopes, orgConfigured,
  projectFullyInScope, projectInScope, resolveOrgScopes, taskInScope,
  type MmOrgAccessMember, type MmOrgAccessMembers, type MmOrgAccessMine, type MmOrgAccessSide, type MmOrgScope, type MmRestrictedScope,
} from './dataScope';

// ── 小组织：总部 hq → 研发中心 rd → 前端组 fe / 后端组 be；市场部 mk 是另一条线 ──
const ORG: MmOrg = {
  source: 'import',
  depts: [
    { id: 'hq', name: '总部', leaderIds: ['boss'] },
    { id: 'rd', name: '研发中心', parentId: 'hq', leaderIds: ['rdlead'] },
    { id: 'fe', name: '前端组', parentId: 'rd', leaderIds: ['felead'] },
    { id: 'be', name: '后端组', parentId: 'rd', leaderIds: ['belead'] },
    { id: 'mk', name: '市场部', parentId: 'hq', leaderIds: ['mklead'] },
  ],
  people: [
    { id: 'boss', name: '王总', deptId: 'hq' },
    { id: 'rdlead', name: '研发负责人', deptId: 'rd' },
    { id: 'felead', name: '前端负责人', deptId: 'fe' },
    { id: 'fe1', name: '前端甲', deptId: 'fe' },
    { id: 'fe2', name: '前端乙', deptId: 'fe' },
    { id: 'belead', name: '后端负责人', deptId: 'be' },
    { id: 'be1', name: '后端甲', deptId: 'be' },
    { id: 'mklead', name: '市场负责人', deptId: 'mk' },
    { id: 'mk1', name: '市场甲', deptId: 'mk' },
  ],
};

const side = (scopes: MmOrgScope[] | null, o: Partial<MmOrgAccessSide> = {}): MmOrgAccessSide =>
  ({ configured: scopes !== null, access: true, dataScopes: scopes, ...o });
const member = (userId: string, o: Partial<MmOrgAccessMember> & { scopes?: MmOrgScope[] } = {}): MmOrgAccessMember => {
  const { scopes = ['self'], ...rest } = o;
  return { userId, name: userId, phone: '', wecomUserId: '', pc: side(scopes), mobile: side(scopes), ...rest };
};
const table = (members: MmOrgAccessMember[], o: Partial<MmOrgAccessMembers> = {}): MmOrgAccessMembers =>
  ({ configured: true, expired: false, issuedAt: '2026-12-12T02:00:00.000Z', members, ...o });
const mine = (pc: MmOrgScope[] | null, o: Partial<MmOrgAccessMine> = {}): MmOrgAccessMine =>
  ({ userId: 'u-me', configured: pc !== null, expired: false, issuedAt: '2026-12-12T02:00:00.000Z', pc: side(pc), mobile: side(pc), ...o });

function scope(personId: string, scopes: MmOrgScope[]): MmRestrictedScope {
  const ds = buildDataScope(ORG, ORG.people.find((p) => p.id === personId), { restricted: true, scopes, via: 'member' });
  if (!ds.restricted) throw new Error('应该是受限的');
  return ds;
}

function project(id: string, o: Partial<MmProject> = {}): MmProject {
  return { id, name: id, desc: '', ownerId: 'boss', memberIds: [], status: 'active', createdAt: 0, createdBy: 'boss', weeklyReports: [], ...o } as MmProject;
}
function meeting(id: string, o: Partial<MmMeeting> = {}): MmMeeting {
  return { id, title: id, projectId: '', projectIds: [], time: 0, hostId: 'boss', createdBy: 'boss', attendeeIds: [], confirmations: [], ...o } as unknown as MmMeeting;
}
function task(id: string, o: Partial<MmTask> = {}): MmTask {
  return {
    id, projectId: '', meetingId: '', planItemId: '', deptId: 'mk', assigneeId: 'mk1', ownerId: 'boss', ownerIds: ['boss'], createdBy: 'boss',
    title: id, standard: '', due: '2026-12-31', status: 'in_progress', percent: 0, createdAt: 0,
    objectionHistory: [], progressLog: [], events: [], reminders: {}, ...o,
  } as unknown as MmTask;
}

describe('认人：通讯录里的人 → 公司成员', () => {
  it('手机号只留数字、去掉大陆区号；太短的不算', () => {
    expect(normalizePhone('+86 138-0013-8000')).toBe('13800138000');
    expect(normalizePhone('8613800138000')).toBe('13800138000');
    expect(normalizePhone('008613800138000')).toBe('13800138000');
    expect(normalizePhone('138 0013 8000')).toBe('13800138000');
    expect(normalizePhone('(010) 8888-6666')).toBe('01088886666');
    // 86 开头但不是「区号 + 11 位手机号」的不动
    expect(normalizePhone('86123456')).toBe('86123456');
    expect(normalizePhone('12345')).toBe('');
    expect(normalizePhone(undefined)).toBe('');
  });

  const members = [
    member('u1', { wecomUserId: 'ZhangSan', phone: '+8613800000001' }),
    member('u2', { wecomUserId: 'lisi', phone: '13800000002' }),
    member('u3', { phone: '138-0000-0003' }),
  ];

  it('先按企业微信账号（原样，再不分大小写），再按手机号', () => {
    expect(matchMember({ wecomUserId: 'ZhangSan' }, members, true)?.userId).toBe('u1');
    expect(matchMember({ wecomUserId: 'zhangsan' }, members, true)?.userId).toBe('u1');
    expect(matchMember({ wecomUserId: 'nobody', mobile: '13800000002' }, members, true)?.userId).toBe('u2');
    expect(matchMember({ mobile: '+86 138 0000 0003' }, members, true)?.userId).toBe('u3');
    // 企微账号对上了就不再看手机号（两边指向不同的人时以企微账号为准）
    expect(matchMember({ wecomUserId: 'lisi', mobile: '13800000001' }, members, true)?.userId).toBe('u2');
  });

  it('企微账号不可信（演示组织里编的）时不拿它认人，只看手机号', () => {
    expect(matchMember({ wecomUserId: 'ZhangSan' }, members, false)).toBeNull();
    expect(matchMember({ wecomUserId: 'ZhangSan', mobile: '13800000003' }, members, false)?.userId).toBe('u3');
  });

  it('对上不止一个人就谁都不认；什么都没填、没有这个人也是 null', () => {
    const dup = [...members, member('u9', { phone: '13800000002' }), member('u8', { wecomUserId: 'LISI' })];
    expect(matchMember({ mobile: '13800000002' }, dup, true)).toBeNull();
    // 原样只对上一个：认；不分大小写对上两个：不认
    expect(matchMember({ wecomUserId: 'lisi' }, dup, true)?.userId).toBe('u2');
    expect(matchMember({ wecomUserId: 'Lisi' }, dup, true)).toBeNull();
    expect(matchMember({}, members, true)).toBeNull();
    expect(matchMember(null, members, true)).toBeNull();
    expect(matchMember({ wecomUserId: '', mobile: '' }, [member('u0')], true)).toBeNull();
  });
});

describe('这个人按哪几档', () => {
  it('整理范围：只留认识的、有「全部」就只说全部、空的 = 自己的', () => {
    expect(normalizeScopes(['project', 'self', 'bogus'])).toEqual(['self', 'project']);
    expect(normalizeScopes(['dept', 'all'])).toEqual(['all']);
    expect(normalizeScopes([])).toEqual(['self']);
    expect(normalizeScopes(null)).toEqual(['self']);
  });

  it('没写规则 / 没有组织权限数据 → 不限制', () => {
    const person = { wecomUserId: 'x', mobile: '13800000001' };
    expect(resolveOrgScopes({ mine: null, table: null, person, origin: 'pc', ownPersona: true, trustWecomId: true })).toEqual({ restricted: false });
    expect(resolveOrgScopes({ mine: mine(null), table: null, person, origin: 'pc', ownPersona: true, trustWecomId: true })).toEqual({ restricted: false });
    expect(resolveOrgScopes({ mine: mine(null), table: table([], { configured: false }), person, origin: 'mobile', ownPersona: false, trustWecomId: true })).toEqual({ restricted: false });
  });

  it('两份数据说法不一：以签发得晚的那份为准', () => {
    const older = '2026-12-12T01:00:00.000Z';
    const newer = '2026-12-12T03:00:00.000Z';
    // 刚写了规则：成员表更新，我的判定还是旧的
    expect(orgConfigured(mine(null, { issuedAt: older }), table([], { issuedAt: newer }))).toBe(true);
    // 刚清掉规则：成员表更新说没有了
    expect(orgConfigured(mine(['self'], { issuedAt: older }), table([], { configured: false, issuedAt: newer }))).toBe(false);
    // 成员表是旧的（服务端后来没了这个接口也一样）：以我的判定为准
    expect(orgConfigured(mine(null, { issuedAt: newer }), table([], { issuedAt: older }))).toBe(false);
    expect(orgConfigured(mine(['self']), null)).toBe(true);
    expect(orgConfigured(null, table([]))).toBe(true);
  });

  it('电脑端本机操作人自己：用登录账号的判定，不看通讯录对不对得上', () => {
    const r = resolveOrgScopes({ mine: mine(['dept', 'project']), table: null, person: {}, origin: 'pc', ownPersona: true, trustWecomId: true });
    expect(r).toEqual({ restricted: true, scopes: ['dept', 'project'], via: 'account' });
    // 登录账号是「全部」→ 不限制
    expect(resolveOrgScopes({ mine: mine(['all']), table: table([]), person: {}, origin: 'pc', ownPersona: true, trustWecomId: true })).toEqual({ restricted: false });
    // 写了规则但不让用这个工作台：至少还看得到自己的（流程里轮到他的事要能办）
    const denied = mine(['self'], { pc: side([], { access: false }) });
    expect(resolveOrgScopes({ mine: denied, table: null, person: {}, origin: 'pc', ownPersona: true, trustWecomId: true })).toEqual({ restricted: true, scopes: ['self'], via: 'account' });
  });

  it('其他人（手机页 / 机器人 / 代办）：按企微账号、手机号对公司成员；对不上 → 自己的', () => {
    const t = table([member('u1', { wecomUserId: 'zs', scopes: ['dept'] }), member('u2', { phone: '13800000002', scopes: ['all'] })]);
    const base = { mine: mine(['all']), table: t, origin: 'mobile' as const, ownPersona: false, trustWecomId: true };
    expect(resolveOrgScopes({ ...base, person: { wecomUserId: 'zs' } })).toEqual({ restricted: true, scopes: ['dept'], via: 'member' });
    expect(resolveOrgScopes({ ...base, person: { mobile: '138 0000 0002' } })).toEqual({ restricted: false });
    expect(resolveOrgScopes({ ...base, person: { wecomUserId: 'ghost', mobile: '13900000000' } })).toEqual({ restricted: true, scopes: ['self'], via: 'unmatched' });
    // 成员表还没拿到（服务端没有这个接口）：写了规则就按「自己的」，不放开
    expect(resolveOrgScopes({ ...base, table: null, mine: mine(['all']), person: { wecomUserId: 'zs' } })).toEqual({ restricted: true, scopes: ['self'], via: 'unmatched' });
  });

  it('电脑和手机各按各的那一端', () => {
    const m = member('u1', { wecomUserId: 'zs', pc: side(['all']), mobile: side(['self']) });
    const base = { mine: mine(['all']), table: table([m]), person: { wecomUserId: 'zs' }, ownPersona: false, trustWecomId: true };
    expect(resolveOrgScopes({ ...base, origin: 'pc' })).toEqual({ restricted: false });
    expect(resolveOrgScopes({ ...base, origin: 'mobile' })).toEqual({ restricted: true, scopes: ['self'], via: 'member' });
  });

  it('超过 7 天没核对上：写了规则的按「自己的」', () => {
    expect(resolveOrgScopes({ mine: mine(['all'], { expired: true }), table: null, person: {}, origin: 'pc', ownPersona: true, trustWecomId: true }))
      .toEqual({ restricted: true, scopes: ['self'], via: 'expired' });
    const stale = table([], { expired: true });
    expect(resolveOrgScopes({ mine: mine(['all']), table: stale, person: { wecomUserId: 'zs' }, origin: 'mobile', ownPersona: false, trustWecomId: true }))
      .toEqual({ restricted: true, scopes: ['self'], via: 'expired' });
  });

  it('代办（电脑端切成别人）：档位不超过登录账号自己的档位', () => {
    expect(capScopes(['all'], ['dept'])).toEqual(['dept']);
    expect(capScopes(['dept_tree', 'project'], ['dept'])).toEqual(['self', 'dept']);
    expect(capScopes(['dept'], ['dept_tree', 'project'])).toEqual(['self', 'dept']);
    expect(capScopes(['project'], ['self'])).toEqual(['self']);
    expect(capScopes(['dept', 'project'], ['all'])).toEqual(['dept', 'project']);
    expect(capScopes(['self'], ['self', 'project'])).toEqual(['self']);

    const t = table([member('u1', { wecomUserId: 'zs', scopes: ['all'] })]);
    const person = { wecomUserId: 'zs' };
    expect(resolveOrgScopes({ mine: mine(['dept']), table: t, person, origin: 'pc', ownPersona: false, trustWecomId: true }))
      .toEqual({ restricted: true, scopes: ['dept'], via: 'member' });
    // 登录账号自己是全部：切过去的人是什么就是什么
    expect(resolveOrgScopes({ mine: mine(['all']), table: t, person, origin: 'pc', ownPersona: false, trustWecomId: true })).toEqual({ restricted: false });
    // 手机页不受本机登录账号影响
    expect(resolveOrgScopes({ mine: mine(['self']), table: t, person, origin: 'mobile', ownPersona: false, trustWecomId: true })).toEqual({ restricted: false });
  });

  it('给人看的说法：有更大的一档就不再说小的', () => {
    expect(displayScopes(['self'])).toEqual(['self']);
    expect(displayScopes(['self', 'dept', 'dept_tree'])).toEqual(['dept_tree']);
    expect(displayScopes(['self', 'dept', 'project'])).toEqual(['dept', 'project']);
    expect(displayScopes(['all', 'self'])).toEqual(['all']);
  });
});

describe('每一档落到数据上', () => {
  it('「本部门」= 主部门 + 自己负责的部门；「及下级」把下级部门都带上；只有「自己的 / 自己参与的」时没有部门范围', () => {
    expect(scope('fe1', ['self']).deptIds).toBeNull();
    expect(scope('fe1', ['project']).deptIds).toBeNull();
    expect([...scope('fe1', ['dept']).deptIds!]).toEqual(['fe']);
    expect([...scope('rdlead', ['dept']).deptIds!]).toEqual(['rd']);
    expect([...scope('rdlead', ['dept_tree']).deptIds!].sort()).toEqual(['be', 'fe', 'rd']);
    expect([...scope('boss', ['dept_tree']).deptIds!].sort()).toEqual(['be', 'fe', 'hq', 'mk', 'rd']);
    // 有「全部」→ 不限制
    expect(buildDataScope(ORG, ORG.people[0], { restricted: false })).toEqual({ restricted: false });
  });

  it('会议 · 自己的：我主持 / 创建 / 参加 / 要确认发言 / 是方案的任务负责人', () => {
    const ds = scope('fe1', ['self']);
    expect(meetingInScope(ds, 'fe1', meeting('m', { hostId: 'fe1' }), [])).toBe(true);
    expect(meetingInScope(ds, 'fe1', meeting('m', { createdBy: 'fe1' }), [])).toBe(true);
    expect(meetingInScope(ds, 'fe1', meeting('m', { attendeeIds: ['mk1', 'fe1'] }), [])).toBe(true);
    expect(meetingInScope(ds, 'fe1', meeting('m', { confirmations: [{ personId: 'fe1', status: 'pending' }] as any }), [])).toBe(true);
    expect(meetingInScope(ds, 'fe1', meeting('m', { plan: { ownerIds: ['fe1'], items: [] } as any }), [])).toBe(true);
    // 同部门的人开的会、我所在项目里的会：「自己的」看不到
    expect(meetingInScope(ds, 'fe1', meeting('m', { hostId: 'fe2', attendeeIds: ['felead'] }), [])).toBe(false);
    expect(meetingInScope(ds, 'fe1', meeting('m'), [project('p', { memberIds: ['fe1'] })])).toBe(false);
  });

  it('会议 · 项目负责人看得到自己项目里的全部会议（任何一档）；成员要有「自己参与的」才行', () => {
    const p = project('p', { ownerId: 'felead', memberIds: ['fe1'], createdBy: 'fe2' });
    const m = meeting('m');
    expect(meetingInScope(scope('felead', ['self']), 'felead', m, [p])).toBe(true);
    expect(meetingInScope(scope('fe1', ['self']), 'fe1', m, [p])).toBe(false);
    expect(meetingInScope(scope('fe1', ['project']), 'fe1', m, [p])).toBe(true);
    // 创建人也算「参与」
    expect(meetingInScope(scope('fe2', ['project']), 'fe2', m, [p])).toBe(true);
    expect(meetingInScope(scope('be1', ['project']), 'be1', m, [p])).toBe(false);
  });

  it('会议 · 本部门的：主持人 / 创建人 / 参会人里有本部门的人；及下级 → 下级部门的人也算', () => {
    const feMeeting = meeting('m', { hostId: 'fe2', attendeeIds: ['mk1'] });
    const beMeeting = meeting('m', { hostId: 'mklead', attendeeIds: ['be1'] });
    const mkMeeting = meeting('m', { hostId: 'mklead', attendeeIds: ['mk1'] });
    expect(meetingInScope(scope('fe1', ['dept']), 'fe1', feMeeting, [])).toBe(true);
    expect(meetingInScope(scope('fe1', ['dept']), 'fe1', beMeeting, [])).toBe(false);
    // 研发负责人：本部门的只到 rd；及下级才到 fe / be
    expect(meetingInScope(scope('rdlead', ['dept']), 'rdlead', feMeeting, [])).toBe(false);
    expect(meetingInScope(scope('rdlead', ['dept_tree']), 'rdlead', feMeeting, [])).toBe(true);
    expect(meetingInScope(scope('rdlead', ['dept_tree']), 'rdlead', beMeeting, [])).toBe(true);
    expect(meetingInScope(scope('rdlead', ['dept_tree']), 'rdlead', mkMeeting, [])).toBe(false);
    // 创建人在本部门也算
    expect(meetingInScope(scope('fe1', ['dept']), 'fe1', meeting('m', { hostId: 'mklead', createdBy: 'felead' }), [])).toBe(true);
  });

  it('任务 · 自己的：我执行 / 是任务负责人 / 创建 / 是部门负责人 / 要审批它的进展 / 来自我主持或创建的会议', () => {
    const ds = scope('felead', ['self']);
    const x = { org: ORG };
    expect(taskInScope(ds, 'felead', task('t', { assigneeId: 'felead' }), x)).toBe(true);
    expect(taskInScope(ds, 'felead', task('t', { ownerIds: ['boss', 'felead'] }), x)).toBe(true);
    expect(taskInScope(ds, 'felead', task('t', { createdBy: 'felead' }), x)).toBe(true);
    expect(taskInScope(ds, 'felead', task('t', { deptLeadId: 'felead' }), x)).toBe(true);
    // 旧任务没记部门负责人：责任部门的第一位负责人
    expect(taskInScope(ds, 'felead', task('t', { deptId: 'fe', assigneeId: 'fe1' }), x)).toBe(true);
    // 别的部门、和我没关系
    expect(taskInScope(ds, 'felead', task('t'), x)).toBe(false);
    // 我主持的会议拆出来的任务
    expect(taskInScope(ds, 'felead', task('t', { meetingId: 'm' }), { org: ORG, meeting: meeting('m', { hostId: 'felead' }) })).toBe(true);
    expect(taskInScope(ds, 'felead', task('t', { meetingId: 'm' }), { org: ORG, meeting: meeting('m', { attendeeIds: ['felead'] }) })).toBe(false);
    // 要我审批的进展：接活的部门负责人离职了，由这个部门在职的负责人审 —— 只在有待审批的进展时才算他的
    const org: MmOrg = { ...ORG, people: [...ORG.people, { id: 'gone', name: '已离职', deptId: 'be', left: true }] };
    const handed = task('t', { deptId: 'be', assigneeId: 'be1', deptLeadId: 'gone' });
    expect(taskInScope(scope('belead', ['self']), 'belead', handed, { org })).toBe(false);
    expect(taskInScope(scope('belead', ['self']), 'belead', { ...handed, pendingProgress: { at: 1 } as any }, { org })).toBe(true);
  });

  it('任务 · 项目：负责人全看得到；成员要有「自己参与的」；没挂项目的任务跟着它那场会议所在的项目算', () => {
    const p = project('p', { ownerId: 'felead', memberIds: ['fe1'] });
    const t = task('t', { projectId: 'p' });
    expect(taskInScope(scope('felead', ['self']), 'felead', t, { org: ORG, project: p })).toBe(true);
    expect(taskInScope(scope('fe1', ['self']), 'fe1', t, { org: ORG, project: p })).toBe(false);
    expect(taskInScope(scope('fe1', ['project']), 'fe1', t, { org: ORG, project: p })).toBe(true);
    const loose = task('t', { meetingId: 'm' });
    const m = meeting('m', { projectIds: ['p'] });
    expect(taskInScope(scope('fe1', ['project']), 'fe1', loose, { org: ORG, meeting: m, meetingProjects: [p] })).toBe(true);
    expect(taskInScope(scope('fe1', ['self']), 'fe1', loose, { org: ORG, meeting: m, meetingProjects: [p] })).toBe(false);
    // 任务自己挂了别的项目：不跟着会议的项目算
    const other = task('t', { projectId: 'q', meetingId: 'm' });
    expect(taskInScope(scope('fe1', ['project']), 'fe1', other, { org: ORG, project: project('q'), meeting: m, meetingProjects: [p] })).toBe(false);
  });

  it('任务 · 本部门的：责任部门是本部门，或执行人在本部门；及下级同理', () => {
    const x = { org: ORG };
    expect(taskInScope(scope('fe1', ['dept']), 'fe1', task('t', { deptId: 'fe', assigneeId: 'mk1' }), x)).toBe(true);
    expect(taskInScope(scope('fe1', ['dept']), 'fe1', task('t', { deptId: 'mk', assigneeId: 'fe2' }), x)).toBe(true);
    expect(taskInScope(scope('fe1', ['dept']), 'fe1', task('t', { deptId: 'be', assigneeId: 'be1' }), x)).toBe(false);
    expect(taskInScope(scope('rdlead', ['dept']), 'rdlead', task('t', { deptId: 'be', assigneeId: 'be1' }), x)).toBe(false);
    expect(taskInScope(scope('rdlead', ['dept_tree']), 'rdlead', task('t', { deptId: 'be', assigneeId: 'be1' }), x)).toBe(true);
    expect(taskInScope(scope('rdlead', ['dept_tree']), 'rdlead', task('t'), x)).toBe(false);
  });

  it('项目本身（名字、成员）：我在里面，或负责人 / 创建人是本部门范围里的人；里面的东西全不全看得到另算', () => {
    const p = project('p', { ownerId: 'felead', memberIds: ['mk1'], createdBy: 'boss' });
    expect(projectInScope(scope('mk1', ['self']), 'mk1', p)).toBe(true);
    expect(projectFullyInScope(scope('mk1', ['self']), 'mk1', p)).toBe(false);
    expect(projectFullyInScope(scope('mk1', ['project']), 'mk1', p)).toBe(true);
    expect(projectFullyInScope(scope('felead', ['self']), 'felead', p)).toBe(true);
    // 不在项目里：本部门范围盖得到负责人才看得到项目本身，里面的东西按各自的规则
    expect(projectInScope(scope('fe1', ['dept']), 'fe1', p)).toBe(true);
    expect(projectFullyInScope(scope('fe1', ['dept']), 'fe1', p)).toBe(false);
    expect(projectInScope(scope('be1', ['dept']), 'be1', p)).toBe(false);
    expect(projectInScope(scope('rdlead', ['dept_tree']), 'rdlead', p)).toBe(true);
  });
});
