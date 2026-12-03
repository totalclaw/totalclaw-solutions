/**
 * 多平台内容运营工作台 · 同一平台多个账号（A10 / A20 / U08）与浏览器运行墙（主进程功能区入口）。
 *
 * action 前缀 acct.：
 *   - acct.add     添加同平台的另一个账号：新账号用自己的独立浏览器档案（宿主内置浏览器的分区，Cookie / 存储隔离），
 *                  登录由你本人在那个档案的页面里完成。宿主不支持独立档案（旧版 App）时拒绝，绝不让两个账号共用一个登录；
 *   - acct.remove  删除账号记录（历史数据保留），回传浏览器档案名，渲染层接着清掉它 = 这个账号在本机退出登录；
 *   - acct.orphans 孤儿档案（A20）：本机还留着、但已经没有账号在用的本工作台档案（ch- 开头），给渲染层清理。
 * 账号模型与旧数据迁移见 shared/creatorHub/accounts.ts；读页面、风控、频率闸门按账号分开在 service.ts / 各功能区里。
 */
import { PROFILE_PREFIX, browserProfileOf, isExtraAccountId, profileKey } from '../../../../shared/creatorHub/accounts';
import { CreatorHubError, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const need = <T>(fn: T | undefined): T => {
    if (!fn) throw new CreatorHubError('UNSUPPORTED', 'accounts unavailable');
    return fn;
  };

  h('acct.add', (p) => need(core.addAccount).call(core, p.platform, { profiles: p.profiles === true, alias: p.alias }));
  h('acct.remove', (p) => {
    const r = need(core.removeAccount).call(core, p.accountId);
    // 这个账号还没准备的定时发布：改成已取消（写明原因），不再每分钟被派一次、挤掉别的排期
    try { env?.use?.<(id: string) => number>('publish.accountRemoved')?.(r.id); } catch { /* 发布记录改不了不影响删除账号 */ }
    return r;
  });
  // 宿主 listProfiles 给的档案名 → 其中属于本工作台（ch- 开头）、却没有账号在用的
  h('acct.orphans', (p) => {
    const used = new Set<string>();
    for (const plat of core.platforms()) {
      for (const a of core.accountsOf ? core.accountsOf(plat.id) : []) {
        const prof = browserProfileOf(a);
        if (prof) used.add(prof);
      }
    }
    const names: string[] = (Array.isArray(p.profiles) ? p.profiles : []).map((x: unknown) => profileKey(x)).filter(Boolean);
    // 只认本工作台建的档案名（ch-<平台>-<6 位>），别的方案 / 功能的档案一概不碰
    const ours = (n: string) => n.startsWith(PROFILE_PREFIX) && isExtraAccountId(n.slice(PROFILE_PREFIX.length));
    return { orphans: [...new Set(names)].filter((n) => ours(n) && !used.has(n)) };
  });
}
