/**
 * 关键词采集 / 监控 / 弹幕 · 纯解析：页面上的日期与时间点、分享文案里的链接、主页地址识别。
 * 不 import electron / i18n，单测直接跑。页面原文里的字样按原样匹配（不翻译）。
 */
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { urlBelongsToPlatform } from '../../../../shared/creatorHub/platforms';
import type { ItemKind } from './types';

const MIN = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11,
};

/** 没写年份的「11-30」「Nov 30」：取今年，落在未来就算去年 */
function dayOf(year: number | null, month: number, day: number, now: number): number | null {
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  const n = new Date(now);
  let y = year ?? n.getFullYear();
  let t = new Date(y, month, day, 12).getTime();
  if (year === null && t > now + DAY) {
    y -= 1;
    t = new Date(y, month, day, 12).getTime();
  }
  return Number.isFinite(t) ? t : null;
}

// i18n-ignore：页面原文里的相对时间字样
const REL_ZH = /(\d+)\s*(秒|分钟|分|小时|天|日|周|星期|个月|月|年)\s*前/;
const REL_EN = /(\d+)\s*(s|sec|secs|seconds?|m|min|mins|minutes?|h|hr|hrs|hours?|d|days?|w|wk|wks|weeks?|mo|mos|months?|y|yr|yrs|years?)(?:\s+ago)?\b/i;

/**
 * 页面上的发布时间原文 → 时间戳（本地时间，精确到天即可）；认不出返回 null。
 * 认：刚刚 / 今天 / 昨天 / 前天、N 分钟前、3天前、2 days ago、5h、2026-11-30、2026/11/30、2026年11月30日、11-30、11月30日、Nov 30、30 Nov 2025。
 */
export function parseLooseDate(raw: unknown, now: number): number | null {
  const s = String(raw ?? '').normalize('NFKC').trim().toLowerCase();
  if (!s) return null;
  if (/刚刚|just now|^now$/.test(s)) return now;
  if (/今天|today/.test(s)) return now;
  if (/前天/.test(s)) return now - 2 * DAY;
  if (/昨天|yesterday/.test(s)) return now - DAY;
  let m = REL_ZH.exec(s);
  if (m) {
    const n = Number(m[1]);
    const u = m[2];
    const ms = u === '秒' ? 1000 : u === '分钟' || u === '分' ? MIN : u === '小时' ? HOUR : u === '天' || u === '日' ? DAY : u === '周' || u === '星期' ? 7 * DAY : u === '个月' || u === '月' ? 30 * DAY : 365 * DAY;
    return now - n * ms;
  }
  m = /(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(s);
  if (m) return dayOf(Number(m[1]), Number(m[2]) - 1, Number(m[3]), now);
  m = /(?<![\d:])(\d{1,2})\s*[-/月]\s*(\d{1,2})\s*日?(?![\d:])/.exec(s);
  if (m) return dayOf(null, Number(m[1]) - 1, Number(m[2]), now);
  m = /\b([a-z]{3,5})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/.exec(s);
  if (m && MONTHS[m[1]] !== undefined) return dayOf(m[3] ? Number(m[3]) : null, MONTHS[m[1]], Number(m[2]), now);
  m = /\b(\d{1,2})\s+([a-z]{3,5})\.?(?:\s+(\d{4}))?\b/.exec(s);
  if (m && MONTHS[m[2]] !== undefined) return dayOf(m[3] ? Number(m[3]) : null, MONTHS[m[2]], Number(m[1]), now);
  m = REL_EN.exec(s);
  if (m) {
    const n = Number(m[1]);
    const u = m[2].toLowerCase();
    const ms = /^s/.test(u) ? 1000 : /^(m|min|mins|minutes?)$/.test(u) ? MIN : /^h/.test(u) ? HOUR : /^d/.test(u) ? DAY : /^w/.test(u) ? 7 * DAY : /^mo/.test(u) ? 30 * DAY : 365 * DAY;
    return now - n * ms;
  }
  return null;
}

/** 视频内时间点「01:23」「1:02:03」→ 秒；不是这种格式返回 null */
export function parseVideoTime(raw: unknown): number | null {
  const s = String(raw ?? '').normalize('NFKC').trim();
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})(?:\.\d+)?$/.exec(s);
  if (!m) return null;
  const h = m[1] ? Number(m[1]) : 0;
  const mi = Number(m[2]);
  const sec = Number(m[3]);
  if (sec >= 60 || (m[1] && mi >= 60)) return null;
  return h * 3600 + mi * 60 + sec;
}

/** 秒 → 「01:23」/「1:02:03」 */
export function fmtVideoTime(sec: number | null | undefined): string {
  if (sec === null || sec === undefined || !Number.isFinite(sec) || sec < 0) return '';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

/** 一段文字里的全部 http(s) 链接（分享文案里常见的中文标点、引号、括号截断） */
export function extractUrls(text: string): string[] {
  const out: string[] = [];
  const re = /https?:\/\/[^\s"'<>，。！？、；：（）【】《》“”‘’　]+/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(text || '')))) {
    const u = m[0].replace(/[),.;:!?\]}>]+$/, '');
    if (!out.includes(u)) out.push(u);
  }
  return out;
}

/** 平台短链（要跟一次跳转才知道指向哪） */
const SHORT_HOSTS = ['v.douyin.com', 'xhslink.com', 'b23.tv', 'vm.tiktok.com', 'vt.tiktok.com', 't.co', 'youtu.be', 'fb.watch', 'v.kuaishou.com', 'instagr.am'];
export function isShortLink(raw: string): boolean {
  try {
    const h = new URL(raw).hostname.toLowerCase();
    return SHORT_HOSTS.some((d) => h === d || h.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

const TRACKING = /^(utm_[a-z]+|spm_id_from|share_[a-z_]+|from_spmid|vd_source|is_from_webapp|sender_device|timestamp|unique_k|bbid|ts|mid_?from|igsh|igshid|si|feature|ref_src|ref_url|s|t|_r|xsec_source)$/i;

/** 去掉分享带的跟踪参数与锚点（小红书的 xsec_token 留着，没有它主页打不开） */
export function cleanShareUrl(raw: string): string {
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    u.hash = '';
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k) && k !== 'xsec_token') u.searchParams.delete(k);
    return u.toString();
  } catch {
    return '';
  }
}

/** 按域名认平台（E2E 的本机地址不按域名认，交给调用方给的平台） */
export function platformOfUrl(defs: ReadonlyArray<Pick<CreatorPlatformDef, 'id' | 'domains'>>, raw: string): CreatorPlatformId | '' {
  let host = '';
  try { host = new URL(raw).hostname.toLowerCase(); } catch { return ''; }
  if (host === '127.0.0.1' || host === 'localhost') return '';
  const hit = defs.find((d) => d.domains.some((x) => host === x || host.endsWith(`.${x}`)));
  return hit ? hit.id : '';
}

/**
 * 地址是主页还是单条作品；能从作品地址推出作者主页的（TikTok /@user/video/…、X /user/status/…）给出主页。
 * 认不出的一律当主页交给用户核对（宁可让人看一眼，不乱拒）。
 */
export function classifyTarget(platform: CreatorPlatformId, raw: string): { kind: 'profile' | 'work'; profile?: string } {
  let u: URL;
  try { u = new URL(raw); } catch { return { kind: 'work' }; }
  const path = u.pathname;
  const origin = u.origin;
  switch (platform) {
    case 'douyin':
      return /^\/(video|note)\//.test(path) ? { kind: 'work' } : { kind: 'profile' };
    case 'xiaohongshu':
    case 'rednote':
      return /^\/(explore|discovery\/item)\//.test(path) ? { kind: 'work' } : { kind: 'profile' };
    case 'kuaishou':
      return /^\/(short-video|photo)\//.test(path) ? { kind: 'work' } : { kind: 'profile' };
    case 'tiktok': {
      const m = /^\/(@[^/]+)\/(video|photo)\//.exec(path);
      return m ? { kind: 'work', profile: `${origin}/${m[1]}` } : { kind: 'profile' };
    }
    case 'bilibili':
      return /^\/(video|bangumi|read)\//.test(path) ? { kind: 'work' } : { kind: 'profile' };
    case 'instagram':
      return /^\/(p|reel|reels|tv|stories)\//.test(path) ? { kind: 'work' } : { kind: 'profile' };
    case 'twitter': {
      const m = /^\/([A-Za-z0-9_]{1,15})\/status\//.exec(path);
      return m ? { kind: 'work', profile: `${origin}/${m[1]}` } : { kind: 'profile' };
    }
    case 'facebook':
      // 主页的子标签页（/page/videos/、/page/reels/）仍是主页；带作品 id 的才是单条
      return /\/(posts|videos|photos|reel|reels)\/[^/]+/.test(path) || /^\/(watch|story\.php|permalink\.php|photo)\b/.test(path) ? { kind: 'work' } : { kind: 'profile' };
    case 'youtube':
      return /^\/(watch|shorts|live)\b/.test(path) || u.hostname === 'youtu.be' ? { kind: 'work' } : { kind: 'profile' };
    default:
      return { kind: 'profile' };
  }
}

/** 「@用户名」在能按用户名直达主页的平台上 → 主页地址（基于该平台搜索页的站点） */
export function handleToProfile(def: Pick<CreatorPlatformDef, 'id' | 'urls'>, raw: string): string {
  const m = /^@([A-Za-z0-9_.-]{1,60})$/.exec(String(raw || '').trim());
  if (!m) return '';
  let origin = '';
  try { origin = new URL(def.urls.search).origin; } catch { return ''; }
  const h = m[1];
  switch (def.id) {
    case 'tiktok': return `${origin}/@${h}`;
    case 'youtube': return `${origin}/@${h}`;
    case 'instagram': return `${origin}/${h}/`;
    case 'twitter': return /^[A-Za-z0-9_]{1,15}$/.test(h) ? `${origin}/${h}` : '';
    default: return '';
  }
}

export interface ParsedShare {
  /** 文案里第一个该平台的链接（清理后）；或短链原样 */
  url: string;
  short: boolean;
  handle?: string;
}

/** 分享文案 / 链接 / @用户名 → 候选（短链要调用方去跟跳转） */
export function parseShareText(def: Pick<CreatorPlatformDef, 'id' | 'urls' | 'domains'>, text: string): ParsedShare | null {
  const t = String(text || '').trim();
  if (!t) return null;
  const urls = extractUrls(t);
  for (const u of urls) {
    if (isShortLink(u)) return { url: u, short: true };
    const clean = cleanShareUrl(u);
    if (clean && urlBelongsToPlatform(def, clean)) return { url: clean, short: false };
  }
  if (urls.length) {
    const clean = cleanShareUrl(urls[0]);
    return clean ? { url: clean, short: false } : null;
  }
  const handle = /^@[A-Za-z0-9_.-]{1,60}$/.test(t) ? t : '';
  if (handle) {
    const url = handleToProfile(def, handle);
    return url ? { url, short: false, handle } : null;
  }
  return null;
}

/**
 * 条目的类型：先看作品链接的路径（最可靠），再看这条附近的原文字样（图文 / 时长）；都看不出就 unknown。
 * 不采用模型对类型的判断（它看不出来时会猜）。
 */
export function detectKind(platform: CreatorPlatformId, url: string | undefined, around: string): ItemKind {
  let path = '';
  try { path = url ? new URL(url).pathname : ''; } catch { path = ''; }
  if (path) {
    if (/\/(note|photo|photos)\b/.test(path)) return 'images';
    if (/\/(video|videos|reel|reels|shorts|watch|short-video|tv)\b/.test(path)) return platform === 'xiaohongshu' || platform === 'rednote' ? 'unknown' : 'video';
  }
  const a = String(around || '');
  // i18n-ignore：页面原文里的字样
  if (/图文|图集|多图|carousel|photo mode|album/i.test(a)) return 'images';
  if (/(?<![\d:])\d{1,2}:\d{2}(?::\d{2})?(?![\d:])/.test(a)) return 'video';
  return 'unknown';
}
