/**
 * 会议智能管理 · 组织页面权限（2.9.0）。纯函数，不碰存储。
 *
 * 在组织里，「能不能进哪个页签、谁是这个工作台的管理员」由「企业管理 → 工作台权限」决定（用户 2026-12-15 定：
 * 企业管理管「能不能」，工作台自己只管「和本人相关的数据」这类关系规则）：
 *   - 授权的「范围」可以是整个工作台，或其中几个页面模块：会议 / 任务 / 项目 / 看板 / 设置（首页不算模块，能用这个工作台就有）。
 *     没授的页签不显示；从首页待办、通知点进去的那一条照常能打开办理（关系规则允许的）。
 *   - 设置：这个页面上的角色有「指派」（内置角色里是负责人）才能进；能进的就是这个工作台的管理员。
 *   - 看板：这个页面上的角色有「读取明细」的看全公司；其余只有部门负责人能看，看自己负责的部门。
 *   - 工作台自己「系统设置 → 角色」里的管理员 / 管理层在组织里只读，不再起作用。
 *
 * 什么时候按原来的规则（工作台自己的管理员 / 管理层）：个人账号、老版本 App（宿主不按页面给）、
 * 组织没管这个工作台、平台还没给这个工作台登记页面模块。
 *
 * 谁是谁和数据范围（dataScope.ts）同一套：坐在电脑前的人（本机操作人，没有操作人时是当前身份）按登录账号的判定；
 * 其他人按企业微信账号 / 手机号对公司成员；对不上、超过 7 天没核对 → 只有首页；管理员切成别人代办时不超过自己的。
 */
import { matchMember, orgConfigured, type MmOrgAccessMembers, type MmOrgAccessMine, type MmOrgAccessSide, type MmScopeVia } from './dataScope';
import type { MmPerson } from '../../../shared/meetingMgmt/types';

/** 页面模块（和企业管理目录里「泰途会议智能管理」的模块 id 一致） */
export const MM_ORG_PAGES = ['meetings', 'tasks', 'projects', 'board', 'settings'] as const;
export type MmOrgPage = (typeof MM_ORG_PAGES)[number];

export interface MmOrgPagesRole {
  /** 能进的页面（首页不在里面，恒能进） */
  pages: MmOrgPage[];
  /** 能进设置 = 这个工作台的管理员 */
  admin: boolean;
  /** 看板看全公司 */
  wholeBoard: boolean;
}
export type MmResolvedPages = { governed: false } | ({ governed: true; via: MmScopeVia } & MmOrgPagesRole);

/** 对不上人、超过 7 天没核对：只有首页 */
export const MM_PAGES_NONE: MmOrgPagesRole = Object.freeze({ pages: [], admin: false, wholeBoard: false }) as MmOrgPagesRole;

const hasPageModules = (side: MmOrgAccessSide | null | undefined): boolean => {
  const mods = side?.modules;
  return !!mods && typeof mods === 'object' && MM_ORG_PAGES.some((p) => Object.prototype.hasOwnProperty.call(mods, p));
};

/** 宿主有没有按页面给（新版 App 且平台登记了页面模块）：任意一份数据里有页面模块就算 */
export function orgPagesSupported(mine: MmOrgAccessMine | null | undefined, table: MmOrgAccessMembers | null | undefined): boolean {
  if (mine && (hasPageModules(mine.pc) || hasPageModules(mine.mobile))) return true;
  return !!table?.members?.some((m) => hasPageModules(m.pc) || hasPageModules(m.mobile));
}

/** 一端的判定 → 页面。不让用这个工作台 = 只有首页 */
export function sidePages(side: MmOrgAccessSide | null | undefined): MmOrgPagesRole {
  if (!side || !side.configured || !side.access || !hasPageModules(side)) return MM_PAGES_NONE;
  const mods = side.modules!;
  const acts = (p: MmOrgPage): readonly string[] => (Array.isArray(mods[p]?.actions) ? mods[p]!.actions : []);
  const pages = MM_ORG_PAGES.filter((p) => !!mods[p]?.access && (p !== 'settings' || acts(p).includes('assign')));
  return { pages, admin: pages.includes('settings'), wholeBoard: pages.includes('board') && acts('board').includes('read_detail') };
}

/** 代办：切成别人的身份后，不超过坐在电脑前的人自己的 */
export function capPages(target: MmOrgPagesRole, cap: MmOrgPagesRole): MmOrgPagesRole {
  const pages = target.pages.filter((p) => cap.pages.includes(p));
  return { pages, admin: target.admin && cap.admin && pages.includes('settings'), wholeBoard: target.wholeBoard && cap.wholeBoard && pages.includes('board') };
}

/** 坐在电脑前的人（登录账号）自己的页面 */
export function accountPages(mine: MmOrgAccessMine | null | undefined): MmOrgPagesRole {
  if (!mine || mine.expired) return MM_PAGES_NONE;
  return sidePages(mine.pc);
}

export function resolveOrgPages(i: {
  mine: MmOrgAccessMine | null | undefined;
  table: MmOrgAccessMembers | null | undefined;
  person: Pick<MmPerson, 'wecomUserId' | 'mobile'> | null | undefined;
  origin: 'pc' | 'mobile';
  /** 电脑端、而且就是坐在电脑前的人自己的身份 */
  ownPersona: boolean;
  trustWecomId: boolean;
}): MmResolvedPages {
  const { mine, table, origin } = i;
  if (!orgConfigured(mine, table) || !orgPagesSupported(mine, table)) return { governed: false };
  if (i.ownPersona && mine && mine[origin]?.configured) {
    if (mine.expired) return { governed: true, via: 'expired', ...MM_PAGES_NONE };
    return { governed: true, via: 'account', ...sidePages(mine[origin]) };
  }
  if (table?.expired) return { governed: true, via: 'expired', ...MM_PAGES_NONE };
  const member = table ? matchMember(i.person, table.members, i.trustWecomId) : null;
  if (!member) return { governed: true, via: 'unmatched', ...MM_PAGES_NONE };
  let role = sidePages(member[origin]);
  if (origin === 'pc' && !i.ownPersona && mine?.pc?.configured) role = capPages(role, accountPages(mine));
  return { governed: true, via: 'member', ...role };
}
