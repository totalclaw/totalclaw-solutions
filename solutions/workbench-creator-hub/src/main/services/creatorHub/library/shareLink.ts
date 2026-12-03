/**
 * 链接下载 · 分享文案 / 链接识别（纯逻辑，可单测）。
 *
 * 只做「从用户粘贴的文字里找出作品页地址、认出是哪个平台、是不是能保存的作品页」：
 *   - 分享文案里夹着的地址（全角标点、复制口令、尾巴上的中文都会被剥掉）；
 *   - 短链接（v.douyin.com / xhslink.com / v.kuaishou.com / vm.tiktok.com …）交给调用方跟一次公开跳转；
 *   - 作品页地址的形态按平台认（视频 / 图文 / 帖子 / Reels），认出作品 id 用于去重与命名。
 * 不碰任何平台接口；能不能保存最终还要看打开后的页面（本人作品 + 页面里是普通文件地址）。
 */
import { urlBelongsToPlatform, type CreatorPlatformDef, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';

/** 粘贴框最多看多少字（分享文案一般几百字） */
export const SHARE_TEXT_LIMIT = 4000;

/** 能在本工作台保存本人作品的平台（页面播放器 / 图片是普通文件地址） */
export const LINK_DOWNLOAD_PLATFORMS: readonly CreatorPlatformId[] = ['douyin', 'xiaohongshu', 'rednote', 'kuaishou', 'tiktok', 'instagram'];

/** 短链接 / 跳转域名：要跟一次公开跳转才知道作品页 */
const SHORT_HOSTS = ['v.douyin.com', 'xhslink.com', 'v.kuaishou.com', 'vm.tiktok.com', 'vt.tiktok.com', 'b23.tv', 't.co', 'fb.me', 'fb.watch', 'youtu.be', 'instagr.am'];

/** 没写 http 前缀、但一看就是短链接的写法（部分 App 复制出来没有协议头） */
const BARE_SHORT = /(?:^|[^a-z0-9.])((?:v\.douyin\.com|xhslink\.com|v\.kuaishou\.com|vm\.tiktok\.com|vt\.tiktok\.com)\/[A-Za-z0-9_\-/]+)/i;

/** 地址后面常粘着的结束符（中英文标点、引号、括号） */
const TRAIL = /[，。！？；：、,!?;:'"“”‘’）)】\]》>」』…]+$/u;

function cleanCandidate(raw: string): string {
  let s = String(raw || '').trim();
  // 地址后面紧跟的中文 / 全角字符不是地址的一部分（「…/abc/复制此链接」）
  s = s.replace(/[^\x21-\x7e].*$/su, '');
  for (let i = 0; i < 3; i += 1) s = s.replace(TRAIL, '');
  return s;
}

/** 分享文案里的所有 http(s) 地址（按出现顺序、去重） */
export function extractUrls(text: string): string[] {
  const src = String(text || '').slice(0, SHARE_TEXT_LIMIT).normalize('NFKC');
  const out: string[] = [];
  const push = (u: string) => {
    const c = cleanCandidate(u);
    try {
      const url = new URL(c);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
      if (!url.hostname.includes('.') && url.hostname !== 'localhost') return;
      if (!out.includes(url.href)) out.push(url.href);
    } catch { /* 不是地址 */ }
  };
  const re = /https?:\/\/[^\s<>"'`，。！？；、（）【】《》「」]+/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) push(m[0]);
  if (!out.length) {
    const b = BARE_SHORT.exec(src);
    if (b) push(`https://${b[1]}`);
  }
  return out;
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.toLowerCase(); } catch { return ''; }
}

export function isLoopbackHost(host: string): boolean {
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1';
}

export function isShortLink(url: string): boolean {
  const h = hostOf(url);
  if (!h) return false;
  if (SHORT_HOSTS.some((d) => h === d || h.endsWith(`.${d}`))) return true;
  // TikTok 的另一种分享短链：www.tiktok.com/t/<code>
  try {
    const u = new URL(url);
    return /(^|\.)tiktok\.com$/.test(h) && /^\/t\/[A-Za-z0-9]+\/?$/.test(u.pathname);
  } catch {
    return false;
  }
}

/**
 * 地址属于哪个平台。E2E 时平台地址换成本机假页面（domains 里含回环），回环地址按第一段路径认平台
 * （/<平台>/...），生产环境平台清单里不会有回环域名。
 */
export function detectPlatform(url: string, defs: readonly Pick<CreatorPlatformDef, 'id' | 'domains'>[]): CreatorPlatformId | '' {
  const h = hostOf(url);
  if (!h) return '';
  if (isLoopbackHost(h)) {
    let seg = '';
    try { seg = new URL(url).pathname.split('/')[1] || ''; } catch { return ''; }
    const d = defs.find((x) => x.id === seg && x.domains.some((dm) => isLoopbackHost(dm)));
    return d ? d.id : '';
  }
  // 回环域名只给 E2E 用：按域名认平台时去掉，免得每个平台都「认领」本机地址
  const hit = defs.find((d) => urlBelongsToPlatform({ domains: d.domains.filter((x) => !isLoopbackHost(x)) }, url));
  return hit ? hit.id : '';
}

export type WorkUrlKind = 'video' | 'note' | 'post';

export interface WorkUrlInfo {
  ok: boolean;
  /** 平台上的作品 id（去重、命名用；认不出时为空） */
  workId?: string;
  kind?: WorkUrlKind;
  /** 规整后的作品页地址（去掉跟踪参数；小红书保留 xsec_token） */
  url?: string;
  /** 不是作品页时：为什么（给人看的原因由调用方按 reason 拼文案） */
  reason?: 'not_work_page' | 'bad_url';
}

const ID = '([A-Za-z0-9_-]{4,64})';

/** 各平台作品页的路径形态（只认作品页本身；主页、搜索页、后台页都不是） */
const WORK_PATTERNS: Partial<Record<CreatorPlatformId, Array<{ re: RegExp; kind: WorkUrlKind }>>> = {
  douyin: [
    { re: new RegExp(`^/video/${ID}/?$`), kind: 'video' },
    { re: new RegExp(`^/note/${ID}/?$`), kind: 'note' },
    { re: new RegExp(`^/share/video/${ID}/?$`), kind: 'video' },
    { re: new RegExp(`^/share/note/${ID}/?$`), kind: 'note' },
  ],
  xiaohongshu: [
    { re: new RegExp(`^/explore/${ID}/?$`), kind: 'note' },
    { re: new RegExp(`^/discovery/item/${ID}/?$`), kind: 'note' },
    { re: new RegExp(`^/user/profile/[A-Za-z0-9]+/${ID}/?$`), kind: 'note' },
  ],
  rednote: [
    { re: new RegExp(`^/explore/${ID}/?$`), kind: 'note' },
    { re: new RegExp(`^/discovery/item/${ID}/?$`), kind: 'note' },
    { re: new RegExp(`^/user/profile/[A-Za-z0-9]+/${ID}/?$`), kind: 'note' },
  ],
  kuaishou: [
    { re: new RegExp(`^/short-video/${ID}/?$`), kind: 'video' },
    { re: new RegExp(`^/photo/${ID}/?$`), kind: 'video' },
    { re: new RegExp(`^/fw/photo/${ID}/?$`), kind: 'video' },
  ],
  tiktok: [
    { re: new RegExp(`^/@[A-Za-z0-9._-]+/video/${ID}/?$`), kind: 'video' },
    { re: new RegExp(`^/@[A-Za-z0-9._-]+/photo/${ID}/?$`), kind: 'note' },
  ],
  instagram: [
    { re: new RegExp(`^/(?:[A-Za-z0-9._]+/)?p/${ID}/?$`), kind: 'post' },
    { re: new RegExp(`^/(?:[A-Za-z0-9._]+/)?reels?/${ID}/?$`), kind: 'video' },
    { re: new RegExp(`^/(?:[A-Za-z0-9._]+/)?tv/${ID}/?$`), kind: 'video' },
  ],
};

/** 地址查询串里要保留的参数（其余是分享跟踪参数，丢掉） */
const KEEP_QUERY: Partial<Record<CreatorPlatformId, string[]>> = {
  xiaohongshu: ['xsec_token', 'xsec_source'],
  rednote: ['xsec_token', 'xsec_source'],
};

/** 地址是不是这个平台的作品页；是就规整（去跟踪参数）并取出作品 id */
export function classifyWorkUrl(platform: CreatorPlatformId, raw: string): WorkUrlInfo {
  let u: URL;
  try {
    u = new URL(String(raw || '').trim());
  } catch {
    return { ok: false, reason: 'bad_url' };
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return { ok: false, reason: 'bad_url' };
  const keep = KEEP_QUERY[platform] || [];
  const clean = new URL(`${u.origin}${u.pathname}`);
  for (const k of keep) {
    const v = u.searchParams.get(k);
    if (v) clean.searchParams.set(k, v);
  }
  // 抖音网页版在别的页面上弹出作品时地址是 ?modal_id=<id>：规整成作品页
  if (platform === 'douyin' && !isLoopbackHost(u.hostname)) {
    const modal = u.searchParams.get('modal_id');
    if (modal && /^\d{6,30}$/.test(modal)) {
      return { ok: true, workId: modal, kind: 'video', url: `https://www.douyin.com/video/${modal}` };
    }
  }
  let path = u.pathname;
  // E2E：本机假页面 /<平台>/<作品页路径>
  if (isLoopbackHost(u.hostname)) {
    path = path.replace(new RegExp(`^/${platform}(?=/)`), '');
    const m = /^\/work\/([A-Za-z0-9_-]{2,64})\/?$/.exec(path);
    if (m) return { ok: true, workId: m[1], kind: 'video', url: clean.href };
  }
  for (const p of WORK_PATTERNS[platform] || []) {
    const m = p.re.exec(path);
    if (m) return { ok: true, workId: m[1], kind: p.kind, url: clean.href };
  }
  return { ok: false, reason: 'not_work_page' };
}

/** 去重键：同平台同作品 id（认不出 id 时用规整后的地址） */
export function workKey(platform: string, info: Pick<WorkUrlInfo, 'workId' | 'url'>): string {
  return `${platform}:${info.workId || String(info.url || '').toLowerCase()}`;
}

/** 文件名里不能出现的字符 → 空格；限长 */
export function safeFileName(s: string, max = 60): string {
  return String(s || '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\\/:*?"<>|\u0000-\u001f#%]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .slice(0, max)
    .trim() || 'work';
}

/** 页面标题去掉「 - 抖音」「 | TikTok」这类站名尾巴 */
export function tidyWorkTitle(raw: string): string {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  // i18n-ignore：平台页面标题里的站名原文
  s = s.replace(/\s*[-|_–—]\s*(抖音|小红书|快手|TikTok|Instagram|rednote|RedNote|小红书 - 你的生活兴趣社区|你的生活兴趣社区)[^-|_–—]*$/i, '');
  return s.slice(0, 120).trim();
}
