/**
 * 多平台内容运营工作台 · 同一平台多个账号（A10 / A20 / U08 / E07 / N09）：账号模型的纯函数（主进程与渲染层共用，不 import electron / i18n）。
 *
 * 账号 id（稳定，改名、换昵称都不变）：
 *   - 每个平台的「默认账号」id 就是平台 id（如 douyin），用 TotalClaw 账号的默认浏览器分区（建标签时不带 profile）。
 *     旧版本每个平台只有一个账号，登录记录、作品、评论、粉丝、风控、读页面频率闸门全按平台 id 存 ——
 *     升级后这些数据原样就是默认账号的，不改写任何文件、不用重新登录；
 *   - 后加的账号 id = <平台>-<6 位小写字母数字>（如 douyin-a1b2c3），各用自己的独立浏览器档案
 *     ch-<平台>-<同一串>（Cookie / 存储 / 缓存隔离，只是普通的会话隔离，不改指纹、不换代理）。
 * 每条按账号存的数据（作品、评论、私信、粉丝快照、风控、任务、操作记录…）带 accountId；没带的就是默认账号的。
 */
import { isCreatorPlatformId, type CreatorPlatformId } from './platforms';
import type { AccountMeta, AccountProfile, CreatorAccount } from './types';

/** 独立浏览器档案名的前缀（宿主档案名：小写字母数字 / - / _，最长 40） */
export const PROFILE_PREFIX = 'ch-';
/** 一个平台最多几个账号（含默认账号） */
export const MAX_ACCOUNTS_PER_PLATFORM = 10;
/** 宿主从哪个版本起支持同平台多账号（界面提示用） */
export const MULTI_ACCOUNT_MIN_APP = '2.0.27';

const SHORT_RE = /^[a-z0-9]{6}$/;

/** 与宿主 browserProfileKey 同一规则：小写字母数字 / - / _，最长 40；空 = 默认分区 */
export function profileKey(raw: unknown): string {
  return String(raw ?? '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

/** 默认账号：id 就是平台 id */
export function isDefaultAccountId(id: unknown): boolean {
  return isCreatorPlatformId(id);
}

/** 后加账号的 id 是否合法（<平台>-<6 位>） */
export function isExtraAccountId(id: unknown, platform?: CreatorPlatformId): boolean {
  const s = String(id ?? '');
  const at = s.lastIndexOf('-');
  if (at <= 0) return false;
  const p = s.slice(0, at);
  if (!isCreatorPlatformId(p) || (platform && p !== platform)) return false;
  return SHORT_RE.test(s.slice(at + 1));
}

/** 账号 id 属于哪个平台（不认识返回 null） */
export function platformOfAccountId(id: unknown): CreatorPlatformId | null {
  const s = String(id ?? '');
  if (isCreatorPlatformId(s)) return s;
  return isExtraAccountId(s) ? (s.slice(0, s.lastIndexOf('-')) as CreatorPlatformId) : null;
}

/** 一条数据归哪个账号：带了 accountId 就是它，没带的是这个平台的默认账号 */
export function accountKey(x: { platform?: string; accountId?: string } | null | undefined): string {
  return String(x?.accountId || x?.platform || '');
}

/** 新账号的 id 与浏览器档案名；short 由调用方给（随机 6 位，冲突了换一个） */
export function newAccountIds(platform: CreatorPlatformId, short: string): { id: string; browserProfile: string } {
  const s = String(short || '').toLowerCase().replace(/[^a-z0-9]/g, '').padEnd(6, '0').slice(0, 6);
  return { id: `${platform}-${s}`, browserProfile: profileKey(`${PROFILE_PREFIX}${platform}-${s}`) };
}

/**
 * 读存储时整理账号表（也是旧数据迁移）：
 *   - 旧版本的 { 平台 id: 账号 }：原样成为该平台的默认账号（id = 平台 id，不带浏览器档案 = 默认分区，登录照旧可用）；
 *   - 后加的账号必须有合法 id 与自己的浏览器档案，缺了就不收（宁可不认，也不让它落到默认分区和别的账号共用登录）；
 *   - 默认账号即使存了档案名也去掉（默认账号永远用默认分区）。
 * 幂等：整理过的再整理一遍结果不变。
 */
export function normalizeAccounts(raw: unknown): Record<string, CreatorAccount> {
  const out: Record<string, CreatorAccount> = {};
  if (!raw || typeof raw !== 'object') return out;
  const usedProfiles = new Set<string>();
  for (const [key, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const a = v as CreatorAccount;
    if (isCreatorPlatformId(key)) {
      const { browserProfile: _drop, ...rest } = a;
      out[key] = { ...rest, id: key, platform: key, status: normStatus(a.status) };
      continue;
    }
    const platform = platformOfAccountId(key);
    if (!platform || !isExtraAccountId(key, platform)) continue;
    const prof = profileKey(a.browserProfile);
    if (!prof || usedProfiles.has(prof)) continue;
    usedProfiles.add(prof);
    out[key] = { ...a, id: key, platform, browserProfile: prof, status: normStatus(a.status) };
  }
  return out;
}

function normStatus(s: unknown): CreatorAccount['status'] {
  return s === 'logged_in' || s === 'logged_out' ? s : 'unknown';
}

/**
 * 某平台的账号（默认账号在前，其余按添加时间）。withDefault = true 时默认账号没有记录也给一个占位
 * （旧版本里每个平台都有一张卡片，没检测过也在）。
 */
export function accountsOf(accounts: Record<string, CreatorAccount>, platform: CreatorPlatformId, withDefault = false): CreatorAccount[] {
  const list = Object.values(accounts).filter((a) => a.platform === platform && a.id !== platform)
    .sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0) || String(x.id).localeCompare(String(y.id)));
  const def = accounts[platform] || (withDefault ? { id: platform, platform, status: 'unknown' as const } : undefined);
  return def ? [def, ...list] : list;
}

/** 全部账号，按平台顺序排（每个平台默认账号在前） */
export function accountList(accounts: Record<string, CreatorAccount>, platforms: readonly CreatorPlatformId[], withDefault = false): CreatorAccount[] {
  return platforms.flatMap((p) => accountsOf(accounts, p, withDefault));
}

/** 这个账号用的浏览器档案（'' = 默认分区） */
export function browserProfileOf(acc: Pick<CreatorAccount, 'id' | 'platform' | 'browserProfile'> | undefined): string {
  if (!acc || isDefaultAccountId(acc.id)) return '';
  return profileKey(acc.browserProfile);
}

/** 账号的简短称呼（同一平台多个账号时区分用）：备注 > 平台上的昵称；都没有返回 ''，由界面补「账号 N」 */
export function accountNickname(meta?: AccountMeta, profile?: AccountProfile): string {
  return String(meta?.alias || profile?.nickname || '').trim();
}

/** 平台里有几个账号（含没有记录的默认账号就按 1 算） */
export function countOf(accounts: Record<string, CreatorAccount>, platform: CreatorPlatformId): number {
  return Math.max(1, accountsOf(accounts, platform).length);
}

/** 同一浏览器身份（档案）的键：默认分区里的全部账号（各平台的默认账号）共用 ''，独立档案各自一个 */
export function identityOf(acc: Pick<CreatorAccount, 'id' | 'platform' | 'browserProfile'> | undefined): string {
  return browserProfileOf(acc);
}
