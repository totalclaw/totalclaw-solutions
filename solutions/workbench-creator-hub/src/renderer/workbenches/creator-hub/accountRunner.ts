/**
 * 账号相关的读页面动作（平台账号页、批量检测、登录态巡检共用）。
 * 只读页面上可见的内容判断，不读 Cookie。
 *
 * 同平台多账号：accountId 给了就用那个账号自己的标签（creator-hub-<账号 id>，开在它的独立浏览器档案里），
 * 不给 = 这个平台的默认账号（creator-hub-<平台>，默认分区，和旧版本一样）。
 */
import type { CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { AccountProfile, CreatorAccount } from '../../../shared/creatorHub/types';
import { hub } from './shared';
import { capturePage, contextFor, hasContextTab, readOptions } from './pageIo';

/** 账号键：后加账号的 id，或平台 id（默认账号） */
const keyOf = (p: CreatorPlatformDef, accountId?: string) => accountId || p.id;
/** 发给主进程的账号参数：默认账号不带 */
export const accArg = (platform: string, accountId?: string): { accountId?: string } => (accountId && accountId !== platform ? { accountId } : {});

/** 检测登录态：已经打开过就读当前页（用户可能正在扫码），没打开过才打开登录页 */
export async function checkLoginOnce(p: CreatorPlatformDef, opts: { forceUrl?: boolean; accountId?: string } = {}): Promise<{ account: CreatorAccount; risk: string }> {
  const ctx = contextFor(keyOf(p, opts.accountId));
  const opened = p.browser === 'external' || (await hasContextTab(ctx));
  const page = await capturePage({ browser: p.browser, contextId: ctx, ...(opened && !opts.forceUrl ? {} : { url: p.urls.login }), timeoutMs: 15_000, read: readOptions(p, 'login') });
  return hub('account.check', { platform: p.id, page, ...accArg(p.id, opts.accountId) });
}

/** 小红书 / 海外小红书主站登录（看笔记、评论通知要登录主站） */
export async function checkMainLoginOnce(p: CreatorPlatformDef, accountId?: string): Promise<CreatorAccount> {
  if (!p.urls.main) throw new Error('no main site');
  const page = await capturePage({ browser: p.browser, contextId: `${contextFor(keyOf(p, accountId))}-main`, url: p.urls.main, timeoutMs: 15_000 });
  return hub('account.main', { platform: p.id, page, ...accArg(p.id, accountId) });
}

/** 刷新账号资料（昵称、粉丝、关注、获赞、作品数），数字回原文核对 */
export async function readProfileOnce(p: CreatorPlatformDef, trigger: 'manual' | 'auto' = 'manual', accountId?: string): Promise<AccountProfile> {
  const permit = await hub<{ url: string; browser: CreatorPlatformDef['browser'] }>('profile.begin', { platform: p.id, trigger, ...accArg(p.id, accountId) });
  const page = await capturePage({ browser: permit.browser, contextId: contextFor(keyOf(p, accountId)), url: permit.url, timeoutMs: 20_000, read: readOptions(p, 'profile') });
  return hub('profile.ingest', { platform: p.id, page, ...accArg(p.id, accountId) });
}
