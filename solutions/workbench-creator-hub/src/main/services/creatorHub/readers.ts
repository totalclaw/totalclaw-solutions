/**
 * 多平台内容运营工作台 · 读取内核（作品 / 资料 / 评论）。
 *
 * 两条来源，先后固定：
 *   ① 页面自己的数据接口：渲染层在你本人已登录的页面里，用页面自己的会话读它本来就在调的同源 JSON
 *      （只读你本人的数据；不算签名、不改请求头伪装、不读 Cookie）。这里按接口键解析，数字直接取接口原文。
 *      目前有哔哩哔哩创作中心（稿件 / 我的信息 / 关注粉丝数）与小红书创作服务平台首页（账号信息），都只要登录会话、不需要签名。
 *   ② 页面文字：模型整理成结构化数据，每个标题 / 数字回页面原文核对（extract.ts）。平台专属的布局说明、
 *      列表起点字样（platforms 的 read 提示）拼进提示词。
 * 每次都把「找到几条、核对通过几条、哪些数字没通过」记下来（stashStats），ipc 层拼成诊断（readDiag.ts）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import { commentsPrefix, urlBelongsToPlatform, urlHasPrefix } from '../../../shared/creatorHub/platforms';
import type { ApiCapture, ReadKind } from '../../../shared/creatorHub/readDiag';
import {
  PROFILE_METRIC_KEYS, type AccountProfile, type CreatorWork, type PageCapture, type ProfileMetricKey,
} from '../../../shared/creatorHub/types';
import { CreatorHubError, platformLabel, type HubCore } from './core';
import {
  commentsPrompt, compactText, detectLogin, detectRisk, focusText, profilePrompt, stableId, tidyText,
  verifyComments, verifyProfile, verifyWorks, worksPrompt, type PromptOpts, type VerifyStats,
} from './extract';
import { BLANK_CHARS, stashStats, type ReadStats } from './readDiag';

type Kind = Extract<ReadKind, 'works' | 'comments' | 'profile'>;

/** 平台定义里这类页面的提示词附加（布局说明 + 列表起点字样） */
export function promptOpts(def: Pick<CreatorPlatformDef, 'read'>, kind: Kind): PromptOpts {
  const r = def.read;
  return {
    ...(r?.hints?.[kind] ? { hint: r.hints[kind] } : {}),
    ...(r?.listStart?.[kind]?.length ? { starts: r.listStart[kind] } : {}),
  };
}

function cutFacts(page: PageCapture, opts: PromptOpts): Pick<ReadStats, 'cutFrom' | 'totalChars'> {
  const f = focusText(page.text, opts.starts);
  return f.cut ? { cutFrom: f.from, totalChars: f.total } : {};
}

function fromVerify(stats: VerifyStats, kept: number): Pick<ReadStats, 'found' | 'kept' | 'textMissing' | 'numbers' | 'numbersFailed' | 'samples'> {
  return { found: stats.model, kept, textMissing: stats.titleMissing, numbers: stats.numbers, numbersFailed: stats.numbersFailed, samples: stats.samples };
}

// ── 页面自己的数据接口 ─────────────────────────────

function parseBody(body: string): any {
  try { return body ? JSON.parse(body) : null; } catch { return null; }
}

/**
 * 某个接口的回包是不是「成功、带着数据」（按各平台自己的成功标记）：
 *   哔哩哔哩 code === 0（nav 还要 isLogin）；小红书 success 不是 false、code 是 0 或没有、带 data；
 *   认不出的接口：带了 success:false 或非 0 的 code 都不算。
 * 只有成功的回包才算「接口读到了」：错误回包（风控 / 未登录 / 无权限）不能替页面文字作证，空白页保护照旧。
 */
export function apiPayloadOk(key: string, json: any): boolean {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return false;
  const k = String(key || '');
  if (k.startsWith('bili.')) {
    if (Number(json.code) !== 0 || !json.data || typeof json.data !== 'object') return false;
    return k === 'bili.nav' ? json.data.isLogin === true : true;
  }
  if (k.startsWith('xhs.')) {
    return json.success !== false && (json.code === undefined || Number(json.code) === 0) && !!json.data && typeof json.data === 'object';
  }
  if (json.success === false) return false;
  return json.code === undefined || json.code === null || Number(json.code) === 0;
}

/** 平台接口的风控 / 限频 HTTP 状态：412 请求被拦截、429 太频繁、461 / 471 小红书要求验证 */
const RISK_HTTP = new Set([412, 429, 461, 471]);
/** 哔哩哔哩风控码：-352 风控校验失败、-412 请求被拦截、-509 / -799 请求过于频繁 */
const BILI_RISK_CODES = new Set([-352, -412, -509, -799]);
/** 小红书「登录已过期 / 没有登录」的错误码：这是登录问题，不是风控 */
const XHS_LOGIN_CODES = new Set([-100, -101]);
// i18n-ignore：平台接口回包里的原文，按原样匹配
const API_RISK_MSG = /(风控|频繁|验证码|安全验证|人机验证|captcha|too many requests|rate limit|risk control|verify)/i;
// i18n-ignore：同上
const API_LOGIN_MSG = /(登录|login|log in|sign in)/i;

/**
 * 页面自己的数据接口说「被风控 / 限频 / 要验证」（哔哩哔哩 -352 / -412、HTTP 412 / 429、小红书 success:false…）：
 * 和页面出现验证码一样处理 —— 停下、进冷却，不退回读页面文字。返回命中的依据（空 = 没有）。
 * 「没登录」（哔哩哔哩 -101、小红书登录已过期）不算风控，由登录判定处理。
 */
export function apiRisk(page: Pick<PageCapture, 'api'>): string {
  for (const a of page.api || []) {
    const key = String(a?.key || '');
    if (RISK_HTTP.has(Number(a?.status))) return `api ${key} HTTP ${a.status}`;
    const json = parseBody(String(a?.body || ''));
    if (!json || typeof json !== 'object') continue;
    const code = Number(json.code);
    const msg = String(json.message ?? json.msg ?? '');
    if (key.startsWith('bili.') && BILI_RISK_CODES.has(code)) return `api ${key} code ${code}`;
    if (key.startsWith('xhs.') && json.success === false && !XHS_LOGIN_CODES.has(code) && !API_LOGIN_MSG.test(msg)) {
      return `api ${key} ${Number.isFinite(code) ? `code ${code}` : 'success:false'}`;
    }
    const failed = json.success === false || (json.code !== undefined && json.code !== null && Number.isFinite(code) && code !== 0);
    if (failed && API_RISK_MSG.test(msg)) return `api ${key} ${msg.slice(0, 40)}`;
  }
  return '';
}

/** 读页面要停下的风控迹象：页面上的验证 / 限频提示，或页面自己的数据接口说被风控（见 apiRisk） */
export function readRisk(page: Pick<PageCapture, 'url' | 'text' | 'api'>): string {
  return detectRisk(page) || apiRisk(page);
}

/** 找到这次读取带回来的某个接口原文并解析成 JSON；状态不对 / 解析不了返回 null 并说明原因 */
export function apiJson(page: Pick<PageCapture, 'api'>, key: string): { json: any; note?: string } | null {
  const hit = (page.api || []).find((a) => a.key === key);
  if (!hit) return null;
  if (!(hit.status >= 200 && hit.status < 300) || !hit.body) {
    return { json: null, note: i18nT('页面数据接口没读到（{p0}），改为读页面文字', { p0: hit.error ? hit.error.slice(0, 60) : `HTTP ${hit.status}` }) };
  }
  try {
    return { json: JSON.parse(hit.body) };
  } catch {
    return { json: null, note: i18nT('页面数据接口返回的不是 JSON，改为读页面文字') };
  }
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);
const str = (v: unknown, n = 200): string => tidyText(typeof v === 'string' || typeof v === 'number' ? String(v) : '').slice(0, n);

function fmtTime(sec: unknown): string {
  const n = num(sec);
  if (!n) return '';
  const d = new Date(n * 1000);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * 哔哩哔哩创作中心「稿件管理」页自己调的稿件列表接口（member.bilibili.com/x/web/archives）。
 * 结构：data.arc_audits[].Archive.{bvid,title,ptime,state_desc} + .stat.{view,like,reply,share,favorite}；
 * code ≠ 0（没登录是 -101）就当没读到。
 */
export function parseBiliArchives(platform: CreatorPlatformId, json: any, now: number): { items: CreatorWork[]; total: number | null; code: number } {
  const code = Number(json?.code);
  if (code !== 0) return { items: [], total: null, code: Number.isFinite(code) ? code : -1 };
  const list: any[] = Array.isArray(json?.data?.arc_audits) ? json.data.arc_audits : [];
  const items: CreatorWork[] = [];
  const seen = new Set<string>();
  for (const row of list.slice(0, 50)) {
    const a = row?.Archive || row?.archive || {};
    const s = row?.stat || {};
    const title = str(a.title);
    const bvid = /^BV[0-9A-Za-z]{10}$/.test(String(a.bvid || '')) ? String(a.bvid) : '';
    if (!title) continue;
    const id = stableId(platform, bvid ? `https://www.bilibili.com/video/${bvid}` : compactText(title).slice(0, 40), fmtTime(a.ptime));
    if (seen.has(id)) continue;
    seen.add(id);
    const metrics: CreatorWork['metrics'] = {};
    const raw: CreatorWork['raw'] = {};
    const put = (k: keyof CreatorWork['metrics'], v: unknown) => {
      const n = num(v);
      if (n === null) return;
      metrics[k] = n;
      raw[k] = String(n);
    };
    put('plays', s.view);
    put('likes', s.like);
    put('comments', s.reply);
    put('shares', s.share);
    put('collects', s.favorite);
    const status = str(a.state_desc, 30);
    const published = fmtTime(a.ptime);
    items.push({
      id, platform, title,
      ...(published ? { publishedAt: published } : {}),
      ...(status ? { status } : {}),
      ...(bvid ? { url: `https://www.bilibili.com/video/${bvid}` } : {}),
      metrics, raw, unverified: [], fetchedAt: now,
    });
  }
  const total = num(json?.data?.page?.count);
  return { items, total, code };
}

/** 页面接口给出的作品（认得的接口键才解析）；没带接口 / 接口没读到返回 null（附原因） */
export function apiWorks(def: Pick<CreatorPlatformDef, 'id'>, page: PageCapture, now: number): { items: CreatorWork[]; key: string; note?: string } | { items: null; note?: string } {
  if (def.id === 'bilibili') {
    const r = apiJson(page, 'bili.archives');
    if (!r) return { items: null };
    if (!r.json) return { items: null, note: r.note };
    const parsed = parseBiliArchives(def.id, r.json, now);
    if (parsed.code !== 0) return { items: null, note: i18nT('页面数据接口说没有登录或无权限（code {p0}），改为读页面文字', { p0: parsed.code }) };
    return { items: parsed.items, key: 'bili.archives' };
  }
  return { items: null };
}

/** 哔哩哔哩：顶栏自己调的「我的信息」与「关注 / 粉丝数」接口 → 账号资料 */
export function apiProfile(def: Pick<CreatorPlatformDef, 'id'>, page: PageCapture, now: number): { profile: AccountProfile; key: string } | { profile: null; note?: string } {
  if (def.id === 'xiaohongshu') return xhsProfile(def.id, page, now);
  if (def.id !== 'bilibili') return { profile: null };
  const nav = apiJson(page, 'bili.nav');
  const stat = apiJson(page, 'bili.navstat');
  if (!nav && !stat) return { profile: null };
  if (!nav?.json || Number(nav.json?.code) !== 0 || nav.json?.data?.isLogin !== true) {
    return { profile: null, note: nav?.note || i18nT('页面数据接口说没有登录（code {p0}），改为读页面文字', { p0: String(nav?.json?.code ?? '-') }) };
  }
  const metrics: AccountProfile['metrics'] = {};
  const raw: AccountProfile['raw'] = {};
  const put = (k: ProfileMetricKey, v: unknown) => {
    const n = num(v);
    if (n === null) return;
    metrics[k] = n;
    raw[k] = String(n);
  };
  if (stat?.json && Number(stat.json?.code) === 0) {
    put('followers', stat.json?.data?.follower);
    put('following', stat.json?.data?.following);
  }
  const arch = apiJson(page, 'bili.archives');
  if (arch?.json && Number(arch.json?.code) === 0) put('worksCount', arch.json?.data?.page?.count);
  const nickname = str(nav.json?.data?.uname, 60);
  return {
    profile: {
      platform: def.id,
      ...(nickname ? { nickname } : {}),
      metrics, raw,
      unverified: [],
      fetchedAt: now,
      sourceUrl: String(page.url || ''),
    },
    key: 'bili.nav',
  };
}

/**
 * 小红书创作服务平台首页自己调的账号信息接口（creator.xiaohongshu.com/api/galaxy/creator/home/personal_info，同源、不签名）：
 * data.{name, fans_count, follow_count, faved_count}；faved_count 是「获赞与收藏」。
 */
function xhsProfile(platform: CreatorPlatformId, page: PageCapture, now: number): { profile: AccountProfile; key: string } | { profile: null; note?: string } {
  const r = apiJson(page, 'xhs.personal');
  if (!r) return { profile: null };
  if (!r.json) return { profile: null, note: r.note };
  const d = r.json?.data;
  const okCode = r.json?.success !== false && (r.json?.code === undefined || Number(r.json.code) === 0);
  if (!okCode || !d || typeof d !== 'object' || num(d.fans_count) === null) {
    return { profile: null, note: i18nT('页面数据接口说没有登录或无权限（code {p0}），改为读页面文字', { p0: String(r.json?.code ?? '-') }) };
  }
  const metrics: AccountProfile['metrics'] = {};
  const raw: AccountProfile['raw'] = {};
  const put = (k: ProfileMetricKey, v: unknown) => {
    const n = num(v);
    if (n === null) return;
    metrics[k] = n;
    raw[k] = String(n);
  };
  put('followers', d.fans_count);
  put('following', d.follow_count);
  put('likesTotal', d.faved_count);
  const nickname = str(d.name, 60);
  return { profile: { platform, ...(nickname ? { nickname } : {}), metrics, raw, unverified: [], fetchedAt: now, sourceUrl: String(page.url || '') }, key: 'xhs.personal' };
}

/** 哔哩哔哩：顶栏「我的信息」接口直接说登没登录（比看页面字样可靠） */
export function apiLogin(def: Pick<CreatorPlatformDef, 'id'>, page: PageCapture): { status: 'logged_in' | 'logged_out'; name?: string } | null {
  if (def.id !== 'bilibili') return null;
  const nav = apiJson(page, 'bili.nav');
  if (!nav?.json) return null;
  const code = Number(nav.json?.code);
  if (code === -101 || nav.json?.data?.isLogin === false) return { status: 'logged_out' };
  if (code === 0 && nav.json?.data?.isLogin === true) return { status: 'logged_in', ...(nav.json?.data?.uname ? { name: str(nav.json.data.uname, 60) } : {}) };
  return null;
}

/**
 * 登录判定：页面自己的账号信息接口说了算（哔哩哔哩），其次看页面字样（通用字样 + 平台专属字样）。
 * reason = api 表示由接口确认。
 */
export function loginVerdict(def: Pick<CreatorPlatformDef, 'id' | 'read'>, page: PageCapture): { status: 'unknown' | 'logged_in' | 'logged_out'; reason: string; hit?: string } {
  const api = apiLogin(def, page);
  if (api) return { status: api.status, reason: 'api' };
  return detectLogin(page, def.read);
}

// ── 读取内核：接口优先，其次模型 + 原文核对 ─────────

type LlmCore = Pick<HubCore, 'llmJson'>;

/**
 * account：这次读的是哪个账号（默认账号 = 平台 id）。核对计数按账号记（同一平台两个账号同时在读，诊断不串号）。
 */
export async function extractWorks(core: LlmCore, def: CreatorPlatformDef, page: PageCapture, now: number, account: string = def.id): Promise<ReturnType<typeof verifyWorks>> {
  const api = apiWorks(def, page, now);
  // 接口读到了就以它为准（0 条 = 账号下确实没有稿件，不再让模型从页面文字里猜）
  if (api.items) {
    stashStats(account, 'works', { via: 'api', apiKey: api.key, found: api.items.length, kept: api.items.length });
    return { items: api.items, dropped: 0, droppedKeys: [], stats: { model: api.items.length, titleMissing: 0, numbers: 0, numbersFailed: 0, samples: [] } };
  }
  const opts = promptOpts(def, 'works');
  const json = await core.llmJson('works', worksPrompt(platformLabel(def.id), page, opts));
  const verified = verifyWorks(def, json?.items, page, now);
  stashStats(account, 'works', { via: 'model', ...fromVerify(verified.stats, verified.items.length), ...cutFacts(page, opts), ...(api.note ? { apiNote: api.note } : {}) });
  return verified;
}

export async function extractProfile(core: LlmCore, def: CreatorPlatformDef, page: PageCapture, now: number, account: string = def.id): Promise<AccountProfile> {
  const api = apiProfile(def, page, now);
  if (api.profile) {
    const n = PROFILE_METRIC_KEYS.filter((k) => typeof api.profile!.metrics[k] === 'number').length;
    stashStats(account, 'profile', { via: 'api', apiKey: api.key, found: n, kept: n, nickname: !!api.profile.nickname });
    return api.profile;
  }
  const opts = promptOpts(def, 'profile');
  const json = await core.llmJson('profile', profilePrompt(platformLabel(def.id), page, opts));
  const profile = verifyProfile(def.id, json, page, now);
  const kept = PROFILE_METRIC_KEYS.filter((k) => typeof profile.metrics[k] === 'number').length;
  stashStats(account, 'profile', {
    via: 'model', found: kept + profile.unverified.length, kept, nickname: !!profile.nickname, unverifiedKeys: profile.unverified,
    numbers: kept + profile.unverified.length, numbersFailed: profile.unverified.length, ...cutFacts(page, opts), ...(api.note ? { apiNote: api.note } : {}),
  });
  return profile;
}

export async function extractComments(core: LlmCore, def: CreatorPlatformDef, page: PageCapture, account: string = def.id): Promise<ReturnType<typeof verifyComments>> {
  const opts = promptOpts(def, 'comments');
  const json = await core.llmJson('comments', commentsPrompt(platformLabel(def.id), page, opts));
  const v = verifyComments(json?.items, page);
  const found = Array.isArray(json?.items) ? Math.min(60, json.items.length) : 0;
  stashStats(account, 'comments', { via: 'model', found, kept: v.items.length, textMissing: v.dropped, ...cutFacts(page, opts) });
  return v;
}

// ── 读之前的页面检查（不改任何状态；读取自检与正式读取同一套判断） ──

export interface PageProblem {
  code: 'PLATFORM_CHALLENGE' | 'NOT_LOGGED_IN' | 'EMPTY_PAGE' | 'NOT_OWN_PAGE' | 'WRONG_PAGE';
  message: string;
  /** 风控命中的原文（PLATFORM_CHALLENGE 时） */
  risk?: string;
}

/**
 * 页面能不能当成「本账号的这类页面」来读：风控 → 登录页 → 空白 → 本账号页面。
 * 登录页要先于「不是本账号页面」判断：没登录时后台会跳到登录页，以前一律报「不是你本账号的页面」，让人摸不着头脑。
 */
export function pageProblem(def: CreatorPlatformDef, page: PageCapture, kind: Kind, profileUrl?: string): PageProblem | null {
  const risk = readRisk(page);
  if (risk) return { code: 'PLATFORM_CHALLENGE', message: i18nT('页面出现平台验证 / 限频提示'), risk };
  const api = apiLogin(def, page);
  const login = detectLogin(page, def.read);
  if (api?.status === 'logged_out' || (login.status === 'logged_out' && api?.status !== 'logged_in')) {
    return { code: 'NOT_LOGGED_IN', message: i18nT('页面停在登录页：请在浏览器里登录你自己的 {p0} 账号后再读', { p0: platformLabel(def.id) }) };
  }
  if (!urlBelongsToPlatform(def, page.url)) {
    return { code: 'WRONG_PAGE', message: i18nT('浏览器当前页面不是 {p0} 的页面（{p1}），没有读取', { p0: platformLabel(def.id), p1: String(page.url || '').slice(0, 80) }) };
  }
  const own = kind === 'profile'
    ? (def.worksOnProfile ? urlHasPrefix(page.url, profileUrl || '') : urlHasPrefix(page.url, def.consolePrefix) || urlHasPrefix(page.url, def.urls.profile || ''))
    : (def.worksOnProfile ? urlHasPrefix(page.url, profileUrl || '') : urlHasPrefix(page.url, def.consolePrefix))
      || (kind === 'comments' && (urlHasPrefix(page.url, def.consolePrefix) || urlHasPrefix(page.url, commentsPrefix(def))));
  if (!own) {
    return { code: 'NOT_OWN_PAGE', message: i18nT('这不是你本账号的页面（{p0}），没有读取', { p0: String(page.url || '').slice(0, 80) }) };
  }
  if (compactText(page.text).length < 20 && !hasApiData(page)) {
    return { code: 'EMPTY_PAGE', message: i18nT('页面还没加载出内容（页面文字少于 {n} 字）', { n: BLANK_CHARS }) };
  }
  return null;
}

/**
 * 这次读取带回了页面数据接口「成功」的回包（页面文字少也能读）。
 * 只看 HTTP 2xx 不够：错误码回包（-352 风控、-101 没登录…）也是 200，算进来就会让空白页把作品列表和当天快照清成 0。
 */
export function hasApiData(page: Pick<PageCapture, 'api'>): boolean {
  return (page.api || []).some((a: ApiCapture) => a.status >= 200 && a.status < 300 && !!a.body && apiPayloadOk(a.key, parseBody(a.body)));
}

/** 读本账号作品 / 评论 / 资料之前：停在登录页就直接说（NOT_LOGGED_IN），不往下读 */
export function assertNotLoginPage(def: Pick<CreatorPlatformDef, 'id' | 'read'>, page: PageCapture): void {
  const v = loginVerdict(def, page);
  if (v.status === 'logged_out') {
    throw new CreatorHubError('NOT_LOGGED_IN', i18nT('页面停在登录页：请在浏览器里登录你自己的 {p0} 账号后再读', { p0: platformLabel(def.id) }));
  }
}
