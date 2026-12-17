/**
 * 会议智能管理 · 组织数据范围（2.7.0）。纯函数，不碰存储。
 *
 * 公司管理员在 App 的「组织工作台管理 → 工作台权限」里给部门 / 角色 / 成员定「能看哪些数据」：
 *   self 自己的 ｜ dept 本部门的 ｜ dept_tree 本部门及下级部门的 ｜ project 自己参与的 ｜ all 全部数据（命中多条规则取并集）。
 * 判定在泰途云，宿主（App 主进程）取回来缓存，经 ctx.host.orgAccess 给方案包；这里把它落到会议 / 任务 / 项目上。
 *
 * 口径（service.ts 里 canSee* 都走这里）：
 *   - 只收紧「看得到什么」，不放宽也不改「谁能做什么」：先过工作台原来的规则，再过数据范围；
 *   - 这个工作台没写规则、宿主没有这个能力（老版本 App）、没有组织权限数据 → 和原来完全一样；
 *   - 写了规则：范围里有 all → 和原来一样；否则每个人至少看得到「自己的」（任何一档都含它）；
 *   - 对管理员（本工作台的管理员）一样生效：管理员要看全部，就在工作台权限里给他「全部数据」。
 *
 * 每一档看得到什么：
 *   自己的        会议：我主持 / 创建 / 参加 / 要确认发言 / 是方案的任务负责人；
 *                 任务：我执行 / 是任务负责人 / 创建 / 是部门负责人 / 要审批它的进展 / 来自我主持或创建的会议；
 *                 我负责的项目（项目负责人）里的全部会议和任务 —— 项目负责人要裁决异议、出报告、结项，看不到就做不了；
 *   自己参与的    再加：我是成员 / 创建人的项目里的全部会议和任务；
 *   本部门的      再加：主持人 / 创建人 / 参会人里有本部门的人的会议；责任部门是本部门、或执行人在本部门的任务；
 *   本部门及下级  同上，部门范围扩到全部下级部门（按本工作台自己的通讯录算）。
 *   「本部门」= 这个人的主部门 + 他当负责人的部门。
 *
 * 谁是谁（会议智能管理有自己的通讯录，人没有 TotalClaw 账号 id）：
 *   - 电脑端、本机操作人自己的身份 → 登录账号的判定；
 *   - 其他人（手机页、企业微信机器人、管理员切过去代办的身份）→ 按企业微信账号、再按手机号对上公司成员，用那个人的判定；
 *     对不上（或成员表拿不到 / 超过 7 天没核对）→ 按「自己的」；
 *   - 代办时档位不超过登录账号自己的档位（自己只能看本部门的，切成别人也看不到全部）。
 */
import type { MmMeeting, MmOrg, MmPerson, MmProject, MmTask } from '../../../shared/meetingMgmt/types';
import { deptWithDescendants } from './board';
import { pendingReviewers, planOwners, taskDeptLead, taskOwners } from './rules';

export const MM_ORG_SCOPES = ['self', 'dept', 'dept_tree', 'project', 'all'] as const;
export type MmOrgScope = (typeof MM_ORG_SCOPES)[number];

// ─── 宿主给的组织权限能力（ctx.host.orgAccess）─────────────────────────
// 形状照宿主的 SolutionOrgAccess；这里只按结构认，不引宿主的类型（不多一个宿主模块依赖，老版本 App 照常能装）。

/** 页面模块上的判定（2.9.0，新版 App 才有）：能不能进、这个页面上的角色有哪些动作 */
export interface MmOrgAccessModule { access: boolean; actions: readonly string[] }

export interface MmOrgAccessSide {
  configured: boolean; access: boolean; dataScopes: readonly string[] | null;
  /** 按页面模块的判定（老版本 App 没有，见 orgPages.ts） */
  modules?: Readonly<Record<string, MmOrgAccessModule>> | null;
}

export interface MmOrgAccessMine {
  userId: string;
  /** 2.10.0（App 2.0.37 起）：登录账号的名字、企业角色（owner / admin / member…）、在这个工作台上的角色名；老版本 App 没有 */
  name?: string;
  companyRole?: string;
  roleNames?: string[];
  /**
   * 2.11.0（App 2.0.37 起）：登录账号对应的企业微信成员 —— 企业管理员在「工作台权限」授权时选的，存在组织成员资料里，换电脑照样认。
   * null = 还没对应；没有这个字段 = 老版本 App（按本机对应 accountLink）。
   */
  wecom?: { userId: string; name: string } | null;
  /**
   * 2.12.2（App 2.0.39 起，可选）：组织里在职的企业所有者 + 企业管理员（名字、职位；成员快照里没有电话）。
   * 会议还不能用时告诉成员该找谁；没有这个字段 = 老 App，只说「请联系企业管理员」。
   */
  admins?: Array<{ name: string; title?: string; role: 'owner' | 'admin' }>;
  configured: boolean;
  /** 超过 7 天没和服务端核对上 */
  expired: boolean;
  issuedAt: string;
  pc: MmOrgAccessSide;
  mobile: MmOrgAccessSide;
}

export interface MmOrgAccessMember {
  userId: string;
  name: string;
  phone: string;
  wecomUserId: string;
  pc: MmOrgAccessSide;
  mobile: MmOrgAccessSide;
}

export interface MmOrgAccessMembers {
  configured: boolean;
  expired: boolean;
  issuedAt: string;
  members: MmOrgAccessMember[];
}

export interface MmOrgAccessHost {
  /** 登录账号在这个工作台上的判定；null = 没有组织权限数据 */
  mine(): MmOrgAccessMine | null;
  /** 全公司成员在这个工作台上的判定；null = 还没拿到过 */
  members(): MmOrgAccessMembers | null;
  /** 向服务端核对一次；不抛错 */
  refresh(opts?: { force?: boolean }): Promise<void>;
  /** 2.11.0（App 2.0.37 起）：把企业微信组织架构传到组织；不抛错 */
  uploadWecomDirectory?(dir: { source?: 'wecom' | 'import'; people: { userId: string; name: string; dept?: string }[] }): Promise<{ ok: true; count: number; changed: boolean } | { ok: false; code: string; message: string }>;
  /** 2.12.0（App 2.0.38 起）：企业管理里统一配置的企业微信（读快照，不联网）；null = 不在组织里 / 这个工作台不用 */
  wecomApp?(): MmOrgWecomApp | null;
  /** 2.12.0：取下发到本机的企业微信配置（含 Secret、群机器人地址；宿主按版本加密缓存）；不抛错 */
  wecomConfig?(): Promise<({ ok: true } & MmOrgWecomConfig) | { ok: false; code: string; message: string }>;
  /** 2.12.0：取企业管理里导入 / 同步的通讯录（没有自建应用时用）；不抛错 */
  pullWecomDirectory?(): Promise<({ ok: true } & MmOrgWecomDirectory) | { ok: false; code: string; message: string }>;
}

/** 2.12.0：企业管理里的企业微信统一配置（supported = 组织服务支持；ver = 下发配置的版本，'' = 企业管理里什么都没配） */
export interface MmOrgWecomApp {
  supported: boolean; configured: boolean; corpId: string; agentId: string;
  hasWebhook: boolean; webhookMasked: string; cardBaseUrl: string; ver: string;
  dir: { ver: string; source: 'wecom' | 'import'; at: string; count: number } | null;
}
export interface MmOrgWecomConfig { ver: string; corpId: string; agentId: string; secret: string; webhook: string; cardBaseUrl: string }
export interface MmOrgWecomDirectory {
  meta: { ver: string; source: 'wecom' | 'import'; at: string; count: number } | null;
  depts: { id: string; name: string; parentId?: string; leaderIds: string[] }[];
  people: { id: string; name: string; dept: string; deptId?: string; title?: string; leaderId?: string }[];
}

// ─── 认人 ─────────────────────────────────────────────────────────────

/** 手机号只留数字，去掉大陆区号（+86 / 86 / 0086）；太短的不算 */
export function normalizePhone(v: unknown): string {
  let d = String(v ?? '').replace(/\D/g, '');
  if (d.startsWith('0086')) d = d.slice(4);
  if (d.length === 13 && d.startsWith('861')) d = d.slice(2);
  return d.length >= 6 ? d : '';
}

/**
 * 通讯录里的人 → 公司成员：先按企业微信账号（原样比，再不分大小写比），再按手机号。
 * 任一步对上不止一个人就谁都不认（不猜）。trustWecomId = 这个人的企微账号可信
 * （从企微同步 / 导入的通讯录，或管理员手动填的；演示组织里编的账号不算，和 @ 提醒、智能机器人认人同一条规则）。
 */
export function matchMember<M extends { phone: string; wecomUserId: string }>(
  person: Pick<MmPerson, 'wecomUserId' | 'mobile'> | null | undefined,
  members: readonly M[],
  trustWecomId: boolean,
): M | null {
  if (!person) return null;
  const uid = trustWecomId ? String(person.wecomUserId ?? '').trim() : '';
  if (uid && !uid.startsWith('@')) {
    const exact = members.filter((m) => m.wecomUserId === uid);
    if (exact.length) return exact.length === 1 ? exact[0]! : null;
    const loose = members.filter((m) => !!m.wecomUserId && m.wecomUserId.toLowerCase() === uid.toLowerCase());
    if (loose.length) return loose.length === 1 ? loose[0]! : null;
  }
  const phone = normalizePhone(person.mobile);
  if (!phone) return null;
  const hit = members.filter((m) => normalizePhone(m.phone) === phone);
  return hit.length === 1 ? hit[0]! : null;
}

// ─── 这个人按哪几档 ───────────────────────────────────────────────────

/** 整理服务端给的范围：只留认识的、按固定顺序；有「全部」就只说全部；空的（不能用 / 没给）= 自己的 */
export function normalizeScopes(raw: readonly string[] | null | undefined): MmOrgScope[] {
  const list = MM_ORG_SCOPES.filter((s) => (raw ?? []).includes(s));
  if (list.includes('all')) return ['all'];
  return list.length ? list : ['self'];
}

function sideScopes(side: MmOrgAccessSide | null | undefined): MmOrgScope[] {
  // 这一端没写规则（服务端说这个人不受限）= 全部；写了但不让用 = 自己的（流程里轮到他的事还得能办）
  if (!side || !side.configured) return ['all'];
  return side.access ? normalizeScopes(side.dataScopes) : ['self'];
}

/** 代办：切成别人的身份后，档位不超过登录账号自己的档位 */
export function capScopes(target: readonly MmOrgScope[], cap: readonly MmOrgScope[]): MmOrgScope[] {
  if (cap.includes('all')) return [...target];
  if (target.includes('all')) return normalizeScopes(cap);
  const out = new Set<MmOrgScope>(['self']);
  if (target.includes('project') && cap.includes('project')) out.add('project');
  const targetDept = target.includes('dept_tree') ? 2 : target.includes('dept') ? 1 : 0;
  const capDept = cap.includes('dept_tree') ? 2 : cap.includes('dept') ? 1 : 0;
  const dept = Math.min(targetDept, capDept);
  if (dept === 2) out.add('dept_tree'); else if (dept === 1) out.add('dept');
  return MM_ORG_SCOPES.filter((s) => out.has(s));
}

/** 这个工作台有没有写规则：两份数据都有时以签发得晚的那份为准 */
export function orgConfigured(mine: MmOrgAccessMine | null | undefined, table: MmOrgAccessMembers | null | undefined): boolean {
  if (mine && table) return (Date.parse(table.issuedAt) || 0) >= (Date.parse(mine.issuedAt) || 0) ? !!table.configured : !!mine.configured;
  return !!(table ? table.configured : mine?.configured);
}

export type MmScopeVia =
  /** 登录账号自己的判定 */
  | 'account'
  /** 对上了公司成员 */
  | 'member'
  /** 对不上公司成员（或成员表还没拿到） */
  | 'unmatched'
  /** 超过 7 天没和服务端核对上 */
  | 'expired';

export type MmResolvedScopes = { restricted: false } | { restricted: true; scopes: MmOrgScope[]; via: MmScopeVia };

export function resolveOrgScopes(i: {
  mine: MmOrgAccessMine | null | undefined;
  table: MmOrgAccessMembers | null | undefined;
  person: Pick<MmPerson, 'wecomUserId' | 'mobile'> | null | undefined;
  origin: 'pc' | 'mobile';
  /** 电脑端、而且就是本机操作人自己的身份（没有切成别人） */
  ownPersona: boolean;
  trustWecomId: boolean;
}): MmResolvedScopes {
  const { mine, table, origin } = i;
  if (!orgConfigured(mine, table)) return { restricted: false };
  const done = (scopes: MmOrgScope[], via: MmScopeVia): MmResolvedScopes => (scopes.includes('all') ? { restricted: false } : { restricted: true, scopes, via });
  // 本机操作人自己：登录账号的判定（登录的是谁，服务端最清楚；不靠通讯录里的手机号去猜）
  if (i.ownPersona && mine && mine[origin]?.configured) {
    if (mine.expired) return { restricted: true, scopes: ['self'], via: 'expired' };
    return done(sideScopes(mine[origin]), 'account');
  }
  // 其他人：按企业微信账号 / 手机号对公司成员
  if (table?.expired) return { restricted: true, scopes: ['self'], via: 'expired' };
  const member = table ? matchMember(i.person, table.members, i.trustWecomId) : null;
  if (!member) return { restricted: true, scopes: ['self'], via: 'unmatched' };
  let scopes = sideScopes(member[origin]);
  if (origin === 'pc' && !i.ownPersona && mine?.pc?.configured) scopes = capScopes(scopes, mine.expired ? ['self'] : sideScopes(mine.pc));
  return done(scopes, 'member');
}

// ─── 落到数据上 ───────────────────────────────────────────────────────

/** 一个人在这次调用里的数据范围：restricted=false 就是原来的规则，什么都不动 */
export type MmDataScope =
  | { restricted: false }
  | {
    restricted: true;
    scopes: MmOrgScope[];
    via: MmScopeVia;
    /** 范围里有「自己参与的」 */
    project: boolean;
    /** 范围里有「本部门的 / 本部门及下级部门的」时的部门 id；没有就是 null */
    deptIds: ReadonlySet<string> | null;
    /** 人 → 主部门（判断「本部门的人参与的」用） */
    deptOf: ReadonlyMap<string, string>;
  };

export type MmRestrictedScope = Extract<MmDataScope, { restricted: true }>;

export const MM_SCOPE_OPEN: MmDataScope = { restricted: false };

export function buildDataScope(org: MmOrg, person: Pick<MmPerson, 'id' | 'deptId'> | null | undefined, r: MmResolvedScopes): MmDataScope {
  if (!r.restricted) return MM_SCOPE_OPEN;
  let deptIds: Set<string> | null = null;
  const tree = r.scopes.includes('dept_tree');
  if (person && (tree || r.scopes.includes('dept'))) {
    const mine = [...new Set([person.deptId, ...org.depts.filter((d) => d.leaderIds.includes(person.id)).map((d) => d.id)].filter(Boolean))];
    deptIds = new Set(tree ? mine.flatMap((id) => deptWithDescendants(org, id)) : mine);
  }
  return {
    restricted: true,
    scopes: r.scopes,
    via: r.via,
    project: r.scopes.includes('project'),
    deptIds,
    deptOf: new Map(org.people.map((p) => [p.id, p.deptId])),
  };
}

const inDept = (ds: MmRestrictedScope, personId: string | undefined | null): boolean => {
  if (!ds.deptIds || !personId) return false;
  const d = ds.deptOf.get(personId);
  return !!d && ds.deptIds.has(d);
};

/** 这个项目里的东西是不是全都在范围里：我是项目负责人；或范围里有「自己参与的」而我是成员 / 创建人 */
export function projectFullyInScope(ds: MmRestrictedScope, pid: string, p: MmProject): boolean {
  return p.ownerId === pid || (ds.project && (p.memberIds.includes(pid) || p.createdBy === pid));
}

/** 项目本身（名字、成员这些）看不看得到：我在里面；或负责人 / 创建人是本部门范围里的人 */
export function projectInScope(ds: MmRestrictedScope, pid: string, p: MmProject): boolean {
  return p.ownerId === pid || p.memberIds.includes(pid) || p.createdBy === pid || inDept(ds, p.ownerId) || inDept(ds, p.createdBy);
}

/** ps = 会议关联的、还存在的项目 */
export function meetingInScope(ds: MmRestrictedScope, pid: string, m: MmMeeting, ps: readonly MmProject[]): boolean {
  if (m.createdBy === pid || m.hostId === pid || m.attendeeIds.includes(pid) || planOwners(m.plan).includes(pid)
    || m.confirmations.some((c) => c.personId === pid)) return true;
  if (ps.some((p) => projectFullyInScope(ds, pid, p))) return true;
  return !!ds.deptIds && (inDept(ds, m.hostId) || inDept(ds, m.createdBy) || m.attendeeIds.some((id) => inDept(ds, id)));
}

/**
 * x.project = 任务挂的项目；x.meeting = 任务来自的会议，x.meetingProjects = 那场会议关联的项目（都可以没有）。
 */
export function taskInScope(
  ds: MmRestrictedScope, pid: string, t: MmTask,
  x: { org: MmOrg; project?: MmProject; meeting?: MmMeeting; meetingProjects?: readonly MmProject[] },
): boolean {
  if (t.assigneeId === pid || taskOwners(t).includes(pid) || t.createdBy === pid) return true;
  if (taskDeptLead(t, x.org) === pid || pendingReviewers(t, x.org).includes(pid)) return true;
  if (x.project && projectFullyInScope(ds, pid, x.project)) return true;
  if (ds.deptIds && (ds.deptIds.has(t.deptId) || inDept(ds, t.assigneeId))) return true;
  const m = x.meeting;
  if (!m) return false;
  // 我主持 / 创建的会议拆出来的任务；没挂项目的任务，跟着它那场会议所在的项目算
  if (m.hostId === pid || m.createdBy === pid) return true;
  return !t.projectId && (x.meetingProjects ?? []).some((p) => projectFullyInScope(ds, pid, p));
}

/** 给人看的那几档（有「本部门及下级」就不再说「本部门」；有了更大的任何一档就不再说「自己的」） */
export function displayScopes(scopes: readonly MmOrgScope[]): MmOrgScope[] {
  const has = new Set(scopes);
  if (!has.size || has.has('all')) return ['all'];
  if (has.has('dept_tree')) has.delete('dept');
  if (has.size > 1) has.delete('self');
  return MM_ORG_SCOPES.filter((s) => has.has(s));
}
