/**
 * 会议智能管理 · 组织页面权限（2.9.0）的纯函数用例：页面模块 → 页签 / 管理员 / 看板全公司；认人、代办封顶、过期、老版本 App。
 */
import { describe, expect, it } from 'vitest';
import type { MmOrgAccessMember, MmOrgAccessMembers, MmOrgAccessMine, MmOrgAccessSide } from './dataScope';
import { accountPages, capPages, MM_PAGES_NONE, orgPagesSupported, resolveOrgPages, sidePages, type MmOrgPage } from './orgPages';

const ISSUED = '2026-12-16T02:00:00.000Z';
const OWNER = ['view', 'use', 'create', 'edit', 'read_detail', 'export', 'share', 'delete', 'assign', 'dispatch'];
const USER = ['view', 'use'];
/** 一端的判定：pages 里的页面按 actions 给；没列的页面没授 */
function side(pages: Partial<Record<MmOrgPage, readonly string[]>> | null, o: Partial<MmOrgAccessSide> = {}): MmOrgAccessSide {
  if (!pages) return { configured: true, access: true, dataScopes: ['all'], ...o };
  const all: MmOrgPage[] = ['meetings', 'tasks', 'projects', 'board', 'settings'];
  const modules = Object.fromEntries(all.map((p) => [p, { access: !!pages[p]?.includes('use'), actions: pages[p] ? [...pages[p]!] : [] }]));
  return { configured: true, access: Object.keys(pages).length > 0, dataScopes: ['all'], modules, ...o };
}
const whole = (acts: readonly string[]) => side({ meetings: acts, tasks: acts, projects: acts, board: acts, settings: acts });
const mine = (pc: MmOrgAccessSide, o: Partial<MmOrgAccessMine> = {}): MmOrgAccessMine => ({ userId: 'u-me', configured: true, expired: false, issuedAt: ISSUED, pc, mobile: pc, ...o });
const member = (phone: string, pc: MmOrgAccessSide, mobile: MmOrgAccessSide = pc): MmOrgAccessMember => ({ userId: `u-${phone}`, name: phone, phone, wecomUserId: '', pc, mobile });
const table = (members: MmOrgAccessMember[], o: Partial<MmOrgAccessMembers> = {}): MmOrgAccessMembers => ({ configured: true, expired: false, issuedAt: ISSUED, members, ...o });
const person = (mobile: string) => ({ wecomUserId: '', mobile });

describe('一端的判定 → 页面', () => {
  it('负责人整个工作台：五个页面都能进，是管理员，看板看全公司', () => {
    expect(sidePages(whole(OWNER))).toEqual({ pages: ['meetings', 'tasks', 'projects', 'board', 'settings'], admin: true, wholeBoard: true });
  });
  it('使用者整个工作台：没有「指派」进不了设置，没有「读取明细」看板不看全公司', () => {
    expect(sidePages(whole(USER))).toEqual({ pages: ['meetings', 'tasks', 'projects', 'board'], admin: false, wholeBoard: false });
  });
  it('只授部分页面：没授的不在；看板全公司要看板页上有「读取明细」', () => {
    expect(sidePages(side({ meetings: OWNER, board: USER }))).toEqual({ pages: ['meetings', 'board'], admin: false, wholeBoard: false });
    expect(sidePages(side({ tasks: OWNER, settings: OWNER }))).toEqual({ pages: ['tasks', 'settings'], admin: true, wholeBoard: false });
  });
  it('不让用这个工作台 / 组织没管 / 没有页面模块：只有首页', () => {
    expect(sidePages(side({}))).toEqual(MM_PAGES_NONE);
    expect(sidePages({ ...whole(OWNER), access: false })).toEqual(MM_PAGES_NONE);
    expect(sidePages({ ...whole(OWNER), configured: false })).toEqual(MM_PAGES_NONE);
    expect(sidePages(side(null))).toEqual(MM_PAGES_NONE);
    expect(sidePages(null)).toEqual(MM_PAGES_NONE);
  });
  it('宿主有没有按页面给：看任意一份数据；老的「整个工作台一个模块」不算', () => {
    expect(orgPagesSupported(mine(side(null)), table([member('1', side(null))]))).toBe(false);
    expect(orgPagesSupported(null, table([member('1', side(null)), member('2', whole(USER))]))).toBe(true);
    expect(orgPagesSupported(mine(whole(USER)), null)).toBe(true);
    expect(orgPagesSupported(mine({ ...side(null), modules: { 'meeting-mgmt': { access: true, actions: OWNER } } }), null)).toBe(false);
  });
});

describe('认人', () => {
  const T = table([member('13800000002', side({ meetings: USER, tasks: USER }), side({ tasks: USER })), member('13800000009', whole(OWNER))]);
  it('组织没管 / 宿主不按页面给：按原来的规则', () => {
    expect(resolveOrgPages({ mine: mine(side(null)), table: table([member('1', side(null))]), person: null, origin: 'pc', ownPersona: true, trustWecomId: false })).toEqual({ governed: false });
    expect(resolveOrgPages({ mine: { ...mine(whole(OWNER)), configured: false, pc: { ...whole(OWNER), configured: false } }, table: { ...T, configured: false }, person: null, origin: 'pc', ownPersona: true, trustWecomId: false })).toEqual({ governed: false });
  });
  it('坐在电脑前的人自己：按登录账号的判定（不靠手机号猜）；过期只有首页', () => {
    expect(resolveOrgPages({ mine: mine(whole(OWNER)), table: T, person: person('13800000002'), origin: 'pc', ownPersona: true, trustWecomId: false }))
      .toMatchObject({ governed: true, via: 'account', admin: true, wholeBoard: true });
    expect(resolveOrgPages({ mine: mine(whole(OWNER), { expired: true }), table: T, person: null, origin: 'pc', ownPersona: true, trustWecomId: false }))
      .toEqual({ governed: true, via: 'expired', ...MM_PAGES_NONE });
  });
  it('其他人按手机号对成员、按这一端的判定；对不上 / 成员表过期只有首页', () => {
    expect(resolveOrgPages({ mine: mine(whole(OWNER)), table: T, person: person('+86 138-0000-0002'), origin: 'mobile', ownPersona: false, trustWecomId: false }))
      .toEqual({ governed: true, via: 'member', pages: ['tasks'], admin: false, wholeBoard: false });
    expect(resolveOrgPages({ mine: mine(whole(OWNER)), table: T, person: person('13900000000'), origin: 'mobile', ownPersona: false, trustWecomId: false }))
      .toEqual({ governed: true, via: 'unmatched', ...MM_PAGES_NONE });
    expect(resolveOrgPages({ mine: mine(whole(OWNER)), table: { ...T, expired: true }, person: person('13800000002'), origin: 'mobile', ownPersona: false, trustWecomId: false }))
      .toEqual({ governed: true, via: 'expired', ...MM_PAGES_NONE });
  });
  it('电脑端代办：不超过坐在电脑前的人自己的（页面取交集，管理员 / 看板全公司两边都要有）', () => {
    const me = mine(side({ meetings: OWNER, settings: OWNER }));
    expect(resolveOrgPages({ mine: me, table: T, person: person('13800000009'), origin: 'pc', ownPersona: false, trustWecomId: false }))
      .toEqual({ governed: true, via: 'member', pages: ['meetings', 'settings'], admin: true, wholeBoard: false });
    expect(resolveOrgPages({ mine: mine(whole(USER)), table: T, person: person('13800000009'), origin: 'pc', ownPersona: false, trustWecomId: false }))
      .toEqual({ governed: true, via: 'member', pages: ['meetings', 'tasks', 'projects', 'board'], admin: false, wholeBoard: false });
    // 登录账号过期：代办的人也只有首页
    expect(resolveOrgPages({ mine: mine(whole(OWNER), { expired: true }), table: T, person: person('13800000009'), origin: 'pc', ownPersona: false, trustWecomId: false }))
      .toEqual({ governed: true, via: 'member', ...MM_PAGES_NONE });
    // 手机端不封顶（手机上是本人自己）
    expect(resolveOrgPages({ mine: mine(side({ tasks: USER })), table: T, person: person('13800000009'), origin: 'mobile', ownPersona: false, trustWecomId: false }))
      .toMatchObject({ admin: true, wholeBoard: true });
  });
  it('capPages / accountPages', () => {
    expect(capPages(sidePages(whole(OWNER)), sidePages(whole(USER)))).toEqual({ pages: ['meetings', 'tasks', 'projects', 'board'], admin: false, wholeBoard: false });
    expect(accountPages(null)).toEqual(MM_PAGES_NONE);
    expect(accountPages(mine(whole(OWNER)))).toMatchObject({ admin: true });
  });
});
