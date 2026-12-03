/**
 * 账号相关的读页面动作（平台账号页、批量检测、登录态巡检共用）。
 * 只读页面上可见的内容判断，不读 Cookie。
 */
import type { CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { AccountProfile, CreatorAccount } from '../../../shared/creatorHub/types';
import { hub } from './shared';
import { capturePage, contextFor, hasContextTab } from './pageIo';

/** 检测登录态：已经打开过就读当前页（用户可能正在扫码），没打开过才打开登录页 */
export async function checkLoginOnce(p: CreatorPlatformDef, opts: { forceUrl?: boolean } = {}): Promise<{ account: CreatorAccount; risk: string }> {
  const ctx = contextFor(p.id);
  const opened = p.browser === 'external' || (await hasContextTab(ctx));
  const page = await capturePage({ browser: p.browser, contextId: ctx, ...(opened && !opts.forceUrl ? {} : { url: p.urls.login }), timeoutMs: 15_000 });
  return hub('account.check', { platform: p.id, page });
}

/** 小红书 / 海外小红书主站登录（看笔记、评论通知要登录主站） */
export async function checkMainLoginOnce(p: CreatorPlatformDef): Promise<CreatorAccount> {
  if (!p.urls.main) throw new Error('no main site');
  const page = await capturePage({ browser: p.browser, contextId: `${contextFor(p.id)}-main`, url: p.urls.main, timeoutMs: 15_000 });
  return hub('account.main', { platform: p.id, page });
}

/** 刷新账号资料（昵称、粉丝、关注、获赞、作品数），数字回原文核对 */
export async function readProfileOnce(p: CreatorPlatformDef, trigger: 'manual' | 'auto' = 'manual'): Promise<AccountProfile> {
  const permit = await hub<{ url: string; browser: CreatorPlatformDef['browser'] }>('profile.begin', { platform: p.id, trigger });
  const page = await capturePage({ browser: permit.browser, contextId: contextFor(p.id), url: permit.url, timeoutMs: 20_000 });
  return hub('profile.ingest', { platform: p.id, page });
}
