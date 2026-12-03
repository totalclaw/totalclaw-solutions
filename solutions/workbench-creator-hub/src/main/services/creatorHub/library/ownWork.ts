/**
 * 链接下载 · 「这是不是你本人的作品」核对（纯逻辑，可单测）。
 *
 * 只保存你本人的作品。打开作品页后按下面任一条认定是本人作品，都不满足就拒绝：
 *   ① works：作品页就是「本账号作品」列表里的某一条（那份列表读自只有本人能进的创作者后台）；
 *   ② profile：作品页作者栏的链接指向你自己填的本人主页（Instagram / X / 海外小红书等）；
 *   ③ nickname：作品页作者栏写的就是你的昵称（读自你本人的后台首页 / 主页）。
 * 作者栏 = 页面上紧挨主图 / 播放器、位置最靠上的那一排主页链接（读页面脚本按位置挑出来）——
 * 评论区里出现你的昵称（你在别人作品下留过言）不算，整页全文里出现也不算。
 */
import { samePage } from '../../../../shared/creatorHub/platforms';
import { compactText } from '../extract';

export type OwnProof = 'works' | 'profile' | 'nickname';

export interface AuthorHints {
  /** 作者栏里的链接 [文字, 地址] */
  links: Array<[string, string]>;
  /** 作者栏里的短文字（昵称、@账号） */
  texts: string[];
  /** <meta name="author"> 之类，页面自己声明的作者 */
  meta: string[];
}

export interface OwnIdentity {
  nickname?: string;
  profileUrl?: string;
  /** 「本账号作品」列表里的作品页地址 */
  ownWorkUrls: string[];
  /** 「本账号作品」列表里认得出的作品 id */
  ownWorkIds?: string[];
}

export type OwnCheck = { ok: true; proof: OwnProof; matched: string } | { ok: false; reason: 'no_identity' | 'not_own' };

/**
 * 主页地址里的账号名（instagram.com/<handle>/、x.com/<handle>、tiktok.com/@<handle>）。
 * 只认「路径只有一段」或「@开头」的主页地址；/user/profile/<id> 这类按 id 的主页没有账号名，只能整址比对。
 */
export function handleOf(profileUrl: string): string {
  try {
    const u = new URL(String(profileUrl || '').trim());
    const segs = u.pathname.split('/').filter(Boolean);
    const seg = segs[0] || '';
    if (!seg || (segs.length > 1 && !seg.startsWith('@'))) return '';
    const h = seg.replace(/^@/, '').toLowerCase();
    return /^[a-z0-9._-]{2,40}$/.test(h) ? h : '';
  } catch {
    return '';
  }
}

function nickMatches(nick: string, text: string): boolean {
  const n = compactText(nick).replace(/^@/, '');
  const t = compactText(text).replace(/^@/, '');
  if (n.length < 2 || !t) return false;
  if (t === n) return true;
  // 作者栏一行常是「昵称 @账号」或「昵称 · 认证」：昵称够长才接受包含
  return n.length >= 3 && t.length <= n.length + 24 && t.startsWith(n);
}

export function hasIdentity(id: OwnIdentity): boolean {
  // 本人主页：按 id 的主页（/user/<id>）没有账号名，但整址比对照样能用，也算身份
  return compactText(id.nickname || '').length >= 2 || /^https?:\/\/[^/]+\/./i.test(String(id.profileUrl || '').trim()) || id.ownWorkUrls.length > 0 || !!id.ownWorkIds?.length;
}

export function verifyOwnWork(input: { pageUrl: string; workId?: string; hints: AuthorHints; identity: OwnIdentity }): OwnCheck {
  const { pageUrl, workId, hints, identity } = input;
  if (!hasIdentity(identity)) return { ok: false, reason: 'no_identity' };
  const own = identity.ownWorkUrls.find((u) => samePage(u, pageUrl));
  if (own) return { ok: true, proof: 'works', matched: own };
  if (workId && identity.ownWorkIds?.includes(workId)) return { ok: true, proof: 'works', matched: workId };
  // 作者栏里指向不止一个账号（合拍 / 读到了别处的链接）：认不清作者是谁，只认 ① 本账号作品列表
  if (distinctAccounts(hints.links) > 1) return { ok: false, reason: 'not_own' };
  // 只认带路径的主页地址（只填了网站首页时不能拿来比，否则作者栏里任何指向首页的链接都会被当成本人）
  const rawProfile = String(identity.profileUrl || '').trim();
  const profile = /^https?:\/\/[^/]+\/./i.test(rawProfile) ? rawProfile : '';
  const handle = handleOf(profile);
  if (profile) {
    for (const [text, href] of hints.links) {
      if (samePage(href, profile)) return { ok: true, proof: 'profile', matched: href };
      if (handle && handle.length >= 2 && handleOf(href) === handle && sameSite(href, profile)) return { ok: true, proof: 'profile', matched: href };
      if (handle && compactText(text).replace(/^@/, '') === compactText(handle)) return { ok: true, proof: 'profile', matched: text };
    }
  }
  const nick = String(identity.nickname || '').trim();
  if (nick) {
    for (const t of [...hints.links.map(([text]) => text), ...hints.texts, ...hints.meta]) {
      if (nickMatches(nick, t)) return { ok: true, proof: 'nickname', matched: t };
    }
  }
  return { ok: false, reason: 'not_own' };
}

/** 作者栏链接指向几个不同的主页（同源同路径算一个；头像和名字两个链接指同一人算一个） */
export function distinctAccounts(links: Array<[string, string]>): number {
  const keys = new Set<string>();
  for (const [, href] of links) {
    try {
      const u = new URL(href);
      keys.add(`${u.hostname.toLowerCase().replace(/^www\./, '')}${u.pathname.replace(/\/+$/, '').toLowerCase()}`);
    } catch { /* 坏地址不算 */ }
  }
  return keys.size;
}

function sameSite(a: string, b: string): boolean {
  try {
    const x = new URL(a).hostname.toLowerCase().replace(/^www\./, '');
    const y = new URL(b).hostname.toLowerCase().replace(/^www\./, '');
    return x === y;
  } catch {
    return false;
  }
}

/** 渲染层传来的作者栏提示：只留字符串并限量 */
export function sanitizeHints(raw: unknown): AuthorHints {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  const links = (Array.isArray(o.links) ? o.links : [])
    .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
    .slice(0, 12)
    .map(([t, h]) => [str(t, 120), str(h, 1000)] as [string, string])
    .filter(([, h]) => /^https?:\/\//i.test(h));
  const texts = (Array.isArray(o.texts) ? o.texts : []).slice(0, 12).map((t) => str(t, 120)).filter(Boolean);
  const meta = (Array.isArray(o.meta) ? o.meta : []).slice(0, 4).map((t) => str(t, 120)).filter(Boolean);
  return { links, texts, meta };
}
