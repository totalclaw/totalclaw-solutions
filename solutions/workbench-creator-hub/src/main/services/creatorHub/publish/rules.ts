/**
 * 多平台内容运营工作台 · 发布：各平台字段、上限与核对规则（纯函数，主进程与渲染层共用）。
 *
 * 不 import electron / i18n / node 模块：渲染层的实时预览与主进程的保存校验用同一份规则，
 * 问题只给「代码 + 参数」，文案由两边各自按界面语言翻译。
 *
 * 上限的来源是各平台自己的发布页（字数框的提示、官方帮助页），平台改版以平台页面为准；
 * 拿不准的上限只给「提醒」（warn），平台明确拦截的才给「错误」（error，拦住不让准备）。
 *
 * 能自动填的字段只有宿主现成发布路线真正会填的那几个（见 fieldsFor 的 auto）：
 *   - publishRun（抖音 / 小红书 / 快手 / 视频号的视频）：上传视频、标题（正文第一行）、正文、话题；
 *   - meta（IG Reels、FB 主页视频）、youtube（YT 视频）：只放入视频；
 *   - X 的正文用 x.com 官方的发帖链接参数预先带入（intent/post?text=）；
 * 其余字段一律进逐项复制清单，由你在平台页面上自己填、自己点最后的「发布」。
 */
import type { CreatorPlatformDef, CreatorPlatformId, PublishRoute } from '../../../../shared/creatorHub/platforms';

export type PubKind = 'video' | 'images' | 'text';
export type PubAction = 'publish' | 'draft';
export type IgPostKind = 'reel' | 'image' | 'carousel' | 'video' | 'story';
export type FbTarget = 'page' | 'profile' | 'group' | 'story';
export type YtKind = 'video' | 'short';
export type ReplyPermission = 'everyone' | 'following' | 'verified' | 'mentioned';

export const PUB_KINDS: readonly PubKind[] = ['video', 'images', 'text'];
export const IG_KINDS: readonly IgPostKind[] = ['reel', 'image', 'carousel', 'video', 'story'];
export const FB_TARGETS: readonly FbTarget[] = ['page', 'profile', 'group', 'story'];
export const REPLY_PERMISSIONS: readonly ReplyPermission[] = ['everyone', 'following', 'verified', 'mentioned'];

/** 一份内容（各平台共用；平台差异写在 PubOpts） */
export interface PubContent {
  kind: PubKind;
  title: string;
  body: string;
  /** 话题（不带 #） */
  topics: string[];
  /** @ 提及（不带 @） */
  mentions: string[];
  /** 本机文件绝对路径：视频 1 个 / 图集多张（IG 轮播可混入视频）/ 纯文本为空 */
  media: string[];
  /** 通用封面（JPG / PNG / WebP） */
  cover?: string;
  /** B 站 4:3 封面 */
  coverStd?: string;
  /** B 站 16:9 封面（也是 YouTube 缩略图的默认值） */
  coverWide?: string;
  /** YouTube 自定义缩略图（不填用 16:9 封面） */
  thumbnail?: string;
}

/** 单个平台的选项与覆盖（都可省；不填按 defaultOpts） */
export interface PubOpts {
  /** 单独覆盖这个平台的标题 / 正文（N10） */
  title?: string;
  body?: string;
  /** 可见范围（各平台枚举见 VISIBILITY） */
  visibility?: string;
  /** 抖音：允许他人保存 */
  allowSave?: boolean;
  /** 视频号：短标题（≤16 字）、位置 */
  shortTitle?: string;
  location?: string;
  /** TikTok / B 站：允许评论；TikTok：Duet / Stitch */
  allowComment?: boolean;
  allowDuet?: boolean;
  allowStitch?: boolean;
  /** B 站：分区、标签、自制 / 转载、转载来源、创作声明、弹幕开关、平台定时发布时刻 */
  tid?: number;
  tags?: string[];
  copyright?: 'original' | 'repost';
  source?: string;
  statement?: number;
  allowDanmaku?: boolean;
  biliScheduleAt?: number;
  /** Instagram：帖子类型、Reels 同步到主页 */
  igKind?: IgPostKind;
  shareToFeed?: boolean;
  /** X：Premium（长文 4000）、回复权限 */
  premium?: boolean;
  replyPermission?: ReplyPermission;
  /** Facebook：发到哪里、群组链接、主页名称（Business Suite 里选哪个主页） */
  fbTarget?: FbTarget;
  groupUrl?: string;
  pageName?: string;
  /** YouTube：常规 / Shorts、频道、播放列表（新建）、儿童向、付费推广、允许嵌入、通知订阅者 */
  ytKind?: YtKind;
  channel?: string;
  playlist?: string;
  newPlaylist?: boolean;
  madeForKids?: boolean;
  paidPromotion?: boolean;
  allowEmbedding?: boolean;
  notifySubscribers?: boolean;
  /** 发布后由你贴出的首条评论（IG / X / FB / YT） */
  firstComment?: string;
}

/** 可见范围枚举（第一个是默认） */
export const VISIBILITY: Partial<Record<CreatorPlatformId, readonly string[]>> = {
  douyin: ['public', 'friends', 'private'],
  xiaohongshu: ['public', 'private'],
  rednote: ['public', 'private'],
  kuaishou: ['public', 'friends', 'private'],
  tiktok: ['everyone', 'friends', 'only_me'],
  bilibili: ['public', 'self'],
  facebook: ['public', 'friends', 'only_me'],
  youtube: ['public', 'unlisted', 'private', 'premiere'],
};

/** 可以贴首评的平台（发布后由你贴出） */
export const FIRST_COMMENT_PLATFORMS: readonly CreatorPlatformId[] = ['instagram', 'twitter', 'facebook', 'youtube'];

/** 计数方式：char = 按字（码点）；utf16 = UTF-16 编码单元；rednote = 海外小红书标题权重；xweight = X 加权 */
export type CountUnit = 'char' | 'utf16' | 'rednote' | 'xweight';

export interface FieldLimit {
  max: number;
  min?: number;
  unit: CountUnit;
  /** true = 平台会拦下（错误）；false = 只提醒 */
  hard: boolean;
  required?: boolean;
}

export interface PlatformLimits {
  kinds: readonly PubKind[];
  /** null = 没有独立标题框（标题并入正文） */
  title: FieldLimit | null;
  body: FieldLimit;
  topics?: { max: number; hard: boolean };
  images?: { min: number; max: number; hard: boolean };
  /** 话题怎么放：caption = 以 #话题 写进正文末尾；tags = 平台有单独的标签栏（B 站、YouTube） */
  topicsAs: 'caption' | 'tags';
}

/**
 * 各平台上限。kinds 是这个平台在本工作台能准备的内容类型（视频号、TikTok、YouTube 只有视频）。
 * B 站的图集 / 纯文本走动态页（t.bilibili.com），上限按动态算。
 */
export const LIMITS: Record<CreatorPlatformId, PlatformLimits> = {
  douyin: { kinds: ['video', 'images'], title: { max: 30, unit: 'char', hard: false }, body: { max: 1000, unit: 'char', hard: false }, topics: { max: 5, hard: false }, images: { min: 1, max: 35, hard: false }, topicsAs: 'caption' },
  xiaohongshu: { kinds: ['video', 'images'], title: { max: 20, unit: 'char', hard: true }, body: { max: 1000, unit: 'char', hard: true }, topics: { max: 10, hard: false }, images: { min: 1, max: 18, hard: true }, topicsAs: 'caption' },
  rednote: { kinds: ['video', 'images'], title: { max: 20, unit: 'rednote', hard: true }, body: { max: 900, unit: 'utf16', hard: true }, topics: { max: 10, hard: true }, images: { min: 1, max: 18, hard: true }, topicsAs: 'caption' },
  kuaishou: { kinds: ['video', 'images'], title: null, body: { max: 500, unit: 'char', hard: true }, topics: { max: 5, hard: false }, images: { min: 1, max: 31, hard: false }, topicsAs: 'caption' },
  wxchannels: { kinds: ['video'], title: { max: 16, min: 6, unit: 'char', hard: false }, body: { max: 1000, unit: 'char', hard: false }, topicsAs: 'caption' },
  tiktok: { kinds: ['video'], title: null, body: { max: 2200, unit: 'char', hard: true }, topicsAs: 'caption' },
  bilibili: { kinds: ['video', 'images', 'text'], title: { max: 80, unit: 'char', hard: true, required: true }, body: { max: 2000, unit: 'char', hard: true }, topics: { max: 10, hard: true }, images: { min: 1, max: 9, hard: false }, topicsAs: 'tags' },
  instagram: { kinds: ['video', 'images'], title: null, body: { max: 2200, unit: 'char', hard: true }, topics: { max: 30, hard: true }, images: { min: 1, max: 10, hard: true }, topicsAs: 'caption' },
  twitter: { kinds: ['text', 'images', 'video'], title: null, body: { max: 280, unit: 'xweight', hard: true }, images: { min: 1, max: 4, hard: true }, topicsAs: 'caption' },
  facebook: { kinds: ['text', 'images', 'video'], title: null, body: { max: 63206, unit: 'char', hard: true }, images: { min: 1, max: 20, hard: true }, topicsAs: 'caption' },
  youtube: { kinds: ['video'], title: { max: 100, unit: 'char', hard: true, required: true }, body: { max: 5000, unit: 'char', hard: true }, topicsAs: 'tags' },
};

export const X_PREMIUM_MAX = 4000;
export const X_URL_WEIGHT = 23;
export const YT_TAGS_MAX_CHARS = 500;
export const BILI_TAG_MAX = 20;
export const FIRST_COMMENT_MAX = 1000;
/** B 站平台自带定时发布：2 小时后 ~ 15 天内 */
export const BILI_SCHEDULE_MIN_MS = 2 * 3_600_000;
export const BILI_SCHEDULE_MAX_MS = 15 * 86_400_000;

// ── 计数 ──────────────────────────────────────────────

export const IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'bmp'];
export const VIDEO_EXTS = ['mp4', 'mov', 'm4v', 'webm'];
export const COVER_EXTS = ['jpg', 'jpeg', 'png', 'webp'];

export function extOf(p: string): string {
  const base = String(p || '').split(/[\\/]/).pop() || '';
  const dot = base.lastIndexOf('.');
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : '';
}
export function mediaTypeOf(p: string): 'video' | 'image' | 'gif' | 'other' {
  const e = extOf(p);
  if (e === 'gif') return 'gif';
  if (VIDEO_EXTS.includes(e)) return 'video';
  if (IMAGE_EXTS.includes(e)) return 'image';
  return 'other';
}

/** 按字（码点）计数：一个汉字、一个字母、一个表情都算 1 */
export function charCount(s: string): number {
  return Array.from(String(s || '')).length;
}

/** UTF-16 编码单元（JS 字符串长度；表情等补充平面字符算 2） */
export function utf16Count(s: string): number {
  return String(s || '').length;
}

/** 海外小红书标题权重：ASCII 半个，其余（汉字、全角、表情）一个 —— 「约 20 个汉字或 40 个英文字符」 */
export function rednoteWeight(s: string): number {
  let w = 0;
  for (const ch of Array.from(String(s || ''))) w += (ch.codePointAt(0) || 0) < 0x80 ? 0.5 : 1;
  return w;
}

const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"'，。！？、]+/gi;
/** X 计 1 的码点区间（拉丁、常用标点）；其余（中日韩、表情…）计 2 */
const X_LIGHT: Array<[number, number]> = [[0, 4351], [8192, 8205], [8208, 8223], [8242, 8247]];
const PICTO = /\p{Extended_Pictographic}/u;

function graphemes(s: string): string[] {
  const Seg = (Intl as any).Segmenter;
  if (typeof Seg === 'function') {
    return Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(s), (x: any) => String(x.segment));
  }
  return Array.from(s);
}

function graphemeXWeight(g: string): number {
  if (PICTO.test(g)) return 2;
  let w = 0;
  for (const ch of Array.from(g)) {
    const cp = ch.codePointAt(0) || 0;
    // 组合用的零宽连接 / 变体选择符不单独计
    if (cp === 0x200d || (cp >= 0xfe00 && cp <= 0xfe0f)) continue;
    w += X_LIGHT.some(([a, b]) => cp >= a && cp <= b) ? 1 : 2;
  }
  return w;
}

/** 把文本切成「链接」与「普通文字」两种片段 */
export function splitUrls(s: string): Array<{ url: boolean; text: string }> {
  const text = String(s || '');
  const out: Array<{ url: boolean; text: string }> = [];
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    const at = m.index || 0;
    if (at > last) out.push({ url: false, text: text.slice(last, at) });
    out.push({ url: true, text: m[0] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ url: false, text: text.slice(last) });
  return out;
}

/** X 加权字数：中日韩字符与表情计 2、链接一律计 23、其余计 1 */
export function xWeight(s: string): number {
  let w = 0;
  for (const part of splitUrls(s)) {
    if (part.url) w += X_URL_WEIGHT;
    else for (const g of graphemes(part.text)) w += graphemeXWeight(g);
  }
  return w;
}

export function countBy(unit: CountUnit, s: string): number {
  switch (unit) {
    case 'utf16': return utf16Count(s);
    case 'rednote': return rednoteWeight(s);
    case 'xweight': return xWeight(s);
    default: return charCount(s);
  }
}

/** 按字截断（码点，不切开代理对） */
export function truncateChars(s: string, max: number): string {
  const arr = Array.from(String(s || ''));
  return arr.length <= max ? arr.join('') : arr.slice(0, Math.max(0, max)).join('');
}

/** 按海外小红书权重截断 */
export function truncateRednote(s: string, max: number): string {
  let w = 0;
  let out = '';
  for (const ch of Array.from(String(s || ''))) {
    const cw = (ch.codePointAt(0) || 0) < 0x80 ? 0.5 : 1;
    if (w + cw > max) break;
    w += cw;
    out += ch;
  }
  return out;
}

/** 按 UTF-16 单元截断（不把代理对切成半个） */
export function truncateUtf16(s: string, max: number): string {
  let out = '';
  for (const ch of Array.from(String(s || ''))) {
    if (out.length + ch.length > max) break;
    out += ch;
  }
  return out;
}

/**
 * X 智能保链截断：超出上限时只截普通文字，链接整条保留（不会截成半个打不开的地址）。
 * 截掉的位置补「…」；链接本身就放不下时，从后往前整条丢链接。
 */
export function xTruncate(s: string, max: number): string {
  const text = String(s || '');
  if (xWeight(text) <= max) return text;
  const parts = splitUrls(text);
  let urls = parts.filter((p) => p.url).map((p) => p.text);
  // 链接（每条 23 + 一个空格）都放不下：从后往前丢，留出至少一个字 + 省略号的位置
  while (urls.length && urls.length * (X_URL_WEIGHT + 1) + 2 > max) urls = urls.slice(0, -1);
  const keepUrls = new Set(urls);
  const urlBudget = urls.reduce((n) => n + X_URL_WEIGHT + 1, 0);
  let budget = max - urlBudget - 2; // 2 = 「…」（U+2026 在 X 计 2）
  let head = '';
  const tailUrls: string[] = [];
  let cut = false;
  for (const p of parts) {
    if (p.url) {
      if (!keepUrls.has(p.text)) continue;
      if (!cut) {
        head += p.text;
        keepUrls.delete(p.text);
      } else {
        tailUrls.push(p.text);
      }
      continue;
    }
    if (cut) continue;
    for (const g of graphemes(p.text)) {
      const gw = graphemeXWeight(g);
      if (gw > budget) { cut = true; break; }
      budget -= gw;
      head += g;
    }
  }
  // 已经放进正文里的链接不再算进尾部预算：多出来的空间不回填（保持简单、结果确定）
  const tail = [...tailUrls, ...[...keepUrls].filter((u) => !tailUrls.includes(u))];
  let out = `${head.replace(/\s+$/, '')}…`;
  if (tail.length) out += ` ${tail.join(' ')}`;
  return out;
}

/** 话题：拆分、去 #、去重、限长 */
export function normalizeTopics(raw: unknown, max = 30): string[] {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw || '').split(/[\s,，、;；]+/);
  const out: string[] = [];
  for (const it of list.flatMap((x) => x.split(/[#＃]+/))) {
    const t = it.replace(/[\s#＃@]+/g, '').trim().slice(0, 50);
    if (t && !out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}

/** @ 提及：拆分、去 @、去重 */
export function normalizeMentions(raw: unknown, max = 20): string[] {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw || '').split(/[\s,，、;；]+/);
  const out: string[] = [];
  for (const it of list) {
    const t = it.replace(/^[@＠]+/, '').replace(/\s+/g, '').slice(0, 60);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}

export function hashtags(topics: string[]): string {
  return topics.map((t) => `#${t}`).join(' ');
}

// ── 平台选项默认值与生效值 ────────────────────────────────

export function defaultOpts(platform: CreatorPlatformId, kind: PubKind): PubOpts {
  const vis = VISIBILITY[platform]?.[0];
  const base: PubOpts = vis ? { visibility: vis } : {};
  switch (platform) {
    case 'douyin': return { ...base, allowSave: true };
    case 'tiktok': return { ...base, allowComment: true, allowDuet: true, allowStitch: true };
    case 'bilibili': return { ...base, copyright: 'original', statement: -1, allowDanmaku: true, allowComment: true };
    case 'instagram': return { igKind: kind === 'images' ? 'image' : 'reel', shareToFeed: true };
    case 'twitter': return { premium: false, replyPermission: 'everyone' };
    case 'facebook': return { ...base, fbTarget: 'page' };
    case 'youtube': return { ...base, ytKind: 'video', allowEmbedding: true, notifySubscribers: true, paidPromotion: false };
    default: return base;
  }
}

export interface Effective {
  /** 这个平台实际用的标题（没有标题框的平台为 ''） */
  title: string;
  /** 不含话题的正文 */
  body: string;
  topics: string[];
  /** 要粘进平台正文 / 描述框的完整文字（正文 + 提及 + 以 # 写进正文的话题） */
  caption: string;
  /** 平台单独的标签栏（B 站 tags / YouTube tags） */
  tags: string[];
  titleCount: number;
  captionCount: number;
  /** 视频号短标题（截断后） */
  shortTitle?: string;
}

/** 一个平台最终要填的内容（覆盖优先，没有就用共用内容） */
export function effective(platform: CreatorPlatformId, c: PubContent, opts: PubOpts = {}): Effective {
  const lim = LIMITS[platform];
  let title = (opts.title ?? c.title ?? '').trim();
  const body = (opts.body ?? c.body ?? '').trim();
  const topics = c.topics || [];
  const mentions = c.mentions || [];
  let tags: string[] = [];
  const parts = [body];
  if (mentions.length && platform !== 'youtube' && platform !== 'bilibili') parts.push(mentions.map((m) => `@${m}`).join(' '));
  if (lim.topicsAs === 'caption' && topics.length) parts.push(hashtags(topics));
  if (lim.topicsAs === 'tags') tags = (opts.tags && opts.tags.length ? opts.tags : topics).slice();
  let caption = parts.filter(Boolean).join(platform === 'twitter' ? ' ' : '\n');
  if (platform === 'youtube' && opts.ytKind === 'short' && !/#shorts\b/i.test(`${title} ${caption}`)) {
    // Shorts 自动补 #Shorts：标题放得下放标题，放不下放描述末尾
    if (charCount(`${title} #Shorts`) <= LIMITS.youtube.title!.max) title = `${title} #Shorts`.trim();
    else caption = `${caption}\n#Shorts`.trim();
  }
  if (!lim.title) title = '';
  const out: Effective = {
    title,
    body,
    topics,
    caption,
    tags,
    titleCount: lim.title ? countBy(lim.title.unit, title) : 0,
    captionCount: countBy(lim.body.unit, caption),
  };
  if (platform === 'wxchannels') out.shortTitle = truncateChars((opts.shortTitle ?? title).trim(), 16);
  return out;
}

/** X 的上限（Premium 4000） */
export function bodyMax(platform: CreatorPlatformId, opts: PubOpts = {}): number {
  return platform === 'twitter' && opts.premium ? X_PREMIUM_MAX : LIMITS[platform].body.max;
}

// ── 路线 ──────────────────────────────────────────────

/** 这个平台、这种内容走哪条发布路线（最后的「发布」一律由你点） */
export function routeFor(platform: CreatorPlatformId, kind: PubKind, opts: PubOpts = {}, action: PubAction = 'publish'): PublishRoute {
  switch (platform) {
    case 'douyin': case 'xiaohongshu': case 'kuaishou': case 'wxchannels':
      // 宿主发布任务只发视频；「存到平台草稿箱」不走它（它的确认按钮是直接发布），改成打开上传页由你存草稿
      return kind === 'video' && action === 'publish' ? 'publishRun' : 'manual';
    case 'instagram':
      return kind === 'video' && (opts.igKind || 'reel') === 'reel' ? 'meta' : 'manual';
    case 'facebook':
      return kind === 'video' && (opts.fbTarget || 'page') === 'page' ? 'meta' : 'manual';
    case 'youtube':
      return kind === 'video' ? 'youtube' : 'manual';
    default:
      return 'manual';
  }
}

/** 平台能不能准备这种内容；不能时给原因代码 */
export function kindSupported(platform: CreatorPlatformId, kind: PubKind): boolean {
  return LIMITS[platform].kinds.includes(kind);
}

const LOOPBACK = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;

/** 平台发布页之外还要打开的页面（E2E 下换成本机假页面） */
export type PubPage = 'upload' | 'upload_images' | 'dynamic' | 'composer' | 'feed' | 'story' | 'channels' | 'intent';

function originOf(url: string): string {
  try { return new URL(url).origin; } catch { return ''; }
}

/** 这条内容要打开的平台页面 */
export function pageUrl(def: Pick<CreatorPlatformDef, 'id' | 'urls'>, page: PubPage, extra: { text?: string; groupUrl?: string } = {}): string {
  const origin = originOf(def.urls.upload);
  if (LOOPBACK.test(origin)) {
    const q = page === 'intent' && extra.text ? `?text=${encodeURIComponent(extra.text)}` : '';
    return `${origin}/${def.id}/publish-${page}${q}`;
  }
  const up = def.urls.upload;
  switch (page) {
    case 'upload_images':
      if (def.id === 'douyin') return 'https://creator.douyin.com/creator-micro/content/upload?default-tab=3';
      if (def.id === 'xiaohongshu') return 'https://creator.xiaohongshu.com/publish/publish?from=menu&target=image';
      if (def.id === 'rednote') return 'https://creator.rednote.com/publish/publish?source=official';
      return up;
    case 'upload':
      if (def.id === 'xiaohongshu') return 'https://creator.xiaohongshu.com/publish/publish?from=menu&target=video';
      if (def.id === 'rednote') return 'https://creator.rednote.com/publish/publish?source=official';
      return up;
    case 'dynamic': return 'https://t.bilibili.com/';
    case 'composer': return 'https://business.facebook.com/latest/composer';
    case 'feed': return 'https://www.facebook.com/';
    case 'story': return def.id === 'instagram' ? 'https://business.facebook.com/latest/composer' : 'https://www.facebook.com/stories/create';
    case 'channels': return 'https://www.youtube.com/channel_switcher';
    case 'intent': return `https://x.com/intent/post${extra.text ? `?text=${encodeURIComponent(extra.text)}` : ''}`;
    default: return up;
  }
}

/** Facebook 群组链接：只认 facebook.com/groups/<名或 id> */
export function validGroupUrl(raw: string): boolean {
  try {
    const u = new URL(String(raw || '').trim());
    const host = u.hostname.toLowerCase();
    if (u.protocol !== 'https:' || !(host === 'facebook.com' || host.endsWith('.facebook.com'))) return false;
    return /^\/groups\/[^/]+\/?$/.test(u.pathname);
  } catch {
    return false;
  }
}

/** 准备时打开哪一页（manual 路线；其余路线由宿主自己打开） */
export function manualPage(platform: CreatorPlatformId, kind: PubKind, opts: PubOpts = {}): PubPage {
  switch (platform) {
    case 'bilibili': return kind === 'video' ? 'upload' : 'dynamic';
    case 'instagram': return (opts.igKind === 'story') ? 'story' : 'composer';
    case 'facebook': {
      const t = opts.fbTarget || 'page';
      if (t === 'profile') return 'feed';
      if (t === 'story') return 'story';
      if (t === 'group') return 'feed';
      return 'composer';
    }
    case 'twitter': return 'intent';
    default: return kind === 'images' ? 'upload_images' : 'upload';
  }
}

// ── 核对 ──────────────────────────────────────────────

export type IssueLevel = 'error' | 'warn';
export interface PubIssue {
  level: IssueLevel;
  code: string;
  /** 出问题的字段（预览卡片据此标红） */
  field: 'kind' | 'media' | 'title' | 'body' | 'topics' | 'tags' | 'cover' | 'opts' | 'schedule' | 'firstComment';
  params?: Record<string, string | number>;
}

export interface ValidateCtx {
  now: number;
  /** 计划时刻（定时 / 错峰；空 = 立即） */
  at?: number;
  action?: PubAction;
}

/** 一个平台的问题清单：error 拦住不让准备，warn 只提醒 */
export function validate(platform: CreatorPlatformId, c: PubContent, opts: PubOpts = {}, ctx: ValidateCtx = { now: Date.now() }): PubIssue[] {
  const issues: PubIssue[] = [];
  const err = (field: PubIssue['field'], code: string, params?: PubIssue['params']) => issues.push({ level: 'error', field, code, ...(params ? { params } : {}) });
  const warn = (field: PubIssue['field'], code: string, params?: PubIssue['params']) => issues.push({ level: 'warn', field, code, ...(params ? { params } : {}) });
  const lim = LIMITS[platform];
  if (!kindSupported(platform, c.kind)) {
    err('kind', 'kind_unsupported', { kind: c.kind });
    return issues;
  }
  const media = c.media || [];
  const types = media.map(mediaTypeOf);
  // 媒体
  if (c.kind === 'video') {
    const vids = types.filter((t) => t === 'video' || (platform === 'twitter' && t === 'gif')).length;
    if (!media.length || !vids) err('media', 'media_missing_video');
    else if (media.length > 1) err('media', 'media_one_video');
  } else if (c.kind === 'images') {
    const imgs = types.filter((t) => t === 'image' || t === 'gif').length;
    const vids = types.filter((t) => t === 'video').length;
    if (!media.length) err('media', 'media_missing_images');
    if (vids && !(platform === 'instagram' && opts.igKind === 'carousel')) err('media', 'media_images_only');
    if (types.includes('other')) err('media', 'media_bad_type');
    const n = media.length;
    if (lim.images && n > lim.images.max) (lim.images.hard ? err : warn)('media', 'media_too_many', { max: lim.images.max, n });
    if (platform === 'twitter' && types.includes('gif') && n > 1) err('media', 'x_gif_alone');
    if (n && !imgs && !vids) err('media', 'media_missing_images');
  } else if (media.length) {
    err('media', 'media_text_only');
  }
  // Instagram 帖子类型与媒体对不上
  if (platform === 'instagram') {
    const k = opts.igKind || (c.kind === 'images' ? 'image' : 'reel');
    const n = media.length;
    const ok = k === 'reel' || k === 'video' ? c.kind === 'video'
      : k === 'image' ? c.kind === 'images' && n === 1
        : k === 'carousel' ? c.kind === 'images' && n >= 2 && n <= 10
          : n === 1; // story：一张图或一段视频
    if (!ok) err('opts', 'ig_kind_media', { kind: k });
  }
  // Facebook 快拍只收一张图或一段视频；群组要链接
  if (platform === 'facebook') {
    const t = opts.fbTarget || 'page';
    if (t === 'story' && media.length !== 1) err('opts', 'fb_story_media');
    if (t === 'group' && !validGroupUrl(opts.groupUrl || '')) err('opts', 'fb_group_url');
    if (t !== 'profile' && opts.visibility && opts.visibility !== 'public') warn('opts', 'fb_visibility_profile_only');
  }
  // 标题
  const eff = effective(platform, c, opts);
  if (lim.title) {
    if (!eff.title && lim.title.required && !(platform === 'bilibili' && c.kind !== 'video')) err('title', 'title_required');
    if (eff.titleCount > lim.title.max) (lim.title.hard ? err : warn)('title', 'title_too_long', { max: lim.title.max, n: round1(eff.titleCount), unit: lim.title.unit });
  }
  if (platform === 'wxchannels') {
    const raw = (opts.shortTitle ?? eff.title).trim();
    if (charCount(raw) > 16) warn('title', 'short_title_cut', { max: 16 });
    if (raw && charCount(raw) < 6) warn('title', 'short_title_short', { min: 6 });
  }
  // 正文
  const max = bodyMax(platform, opts);
  if (eff.captionCount > max) (lim.body.hard ? err : warn)('body', 'body_too_long', { max, n: eff.captionCount, unit: lim.body.unit });
  if (c.kind === 'text' && !eff.caption.trim()) err('body', 'body_required');
  // 话题 / 标签
  if (lim.topicsAs === 'caption' && lim.topics && eff.topics.length > lim.topics.max) (lim.topics.hard ? err : warn)('topics', 'topics_too_many', { max: lim.topics.max, n: eff.topics.length });
  if (platform === 'bilibili' && c.kind === 'video') {
    if (!eff.tags.length) err('tags', 'bili_tags_required');
    if (eff.tags.length > 10) err('tags', 'topics_too_many', { max: 10, n: eff.tags.length });
    if (eff.tags.some((t) => charCount(t) > BILI_TAG_MAX)) err('tags', 'bili_tag_long', { max: BILI_TAG_MAX });
    if (!(Number(opts.tid) > 0)) err('opts', 'bili_tid_required');
    if (opts.copyright === 'repost' && !String(opts.source || '').trim()) err('opts', 'bili_source_required');
    if (opts.biliScheduleAt) {
      const base = ctx.at || ctx.now;
      const d = opts.biliScheduleAt - base;
      if (d < BILI_SCHEDULE_MIN_MS || d > BILI_SCHEDULE_MAX_MS) err('schedule', 'bili_schedule_range');
    }
  }
  if (platform === 'youtube') {
    const total = eff.tags.join(',').length;
    if (total > YT_TAGS_MAX_CHARS) err('tags', 'yt_tags_long', { max: YT_TAGS_MAX_CHARS, n: total });
    if (opts.madeForKids === undefined) err('opts', 'yt_kids_required');
    if (opts.visibility === 'premiere' && opts.ytKind === 'short') err('opts', 'yt_premiere_short');
  }
  if (platform === 'rednote' && (c.mentions || []).length > 10) warn('body', 'mentions_many', { max: 10 });
  // 封面
  for (const f of [c.cover, c.coverStd, c.coverWide, c.thumbnail]) {
    if (f && !COVER_EXTS.includes(extOf(f))) { err('cover', 'cover_format'); break; }
  }
  // 首评
  if (opts.firstComment && charCount(opts.firstComment) > FIRST_COMMENT_MAX) err('firstComment', 'first_comment_long', { max: FIRST_COMMENT_MAX });
  if (platform === 'twitter' && opts.firstComment && xWeight(opts.firstComment) > max) err('firstComment', 'first_comment_long', { max });
  // 时间
  if (ctx.at && ctx.at < ctx.now - 60_000) err('schedule', 'schedule_past');
  return issues;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function hasErrors(issues: PubIssue[]): boolean {
  return issues.some((i) => i.level === 'error');
}

// ── 逐项清单（哪些字段宿主会自动填，哪些要你自己填） ─────────────

export type FieldKey =
  | 'media' | 'title' | 'body' | 'topics' | 'mentions' | 'tags' | 'cover' | 'coverStd' | 'coverWide' | 'thumbnail'
  | 'visibility' | 'allowSave' | 'shortTitle' | 'location' | 'allowComment' | 'allowDuet' | 'allowStitch'
  | 'tid' | 'copyright' | 'source' | 'statement' | 'allowDanmaku' | 'biliScheduleAt'
  | 'igKind' | 'shareToFeed' | 'replyPermission' | 'fbTarget' | 'groupUrl' | 'pageName'
  | 'ytKind' | 'channel' | 'playlist' | 'madeForKids' | 'paidPromotion' | 'allowEmbedding' | 'notifySubscribers' | 'firstComment';

export interface ChecklistField {
  key: FieldKey;
  /** 文字值（复制用）；文件为路径；开关为 'true' / 'false'；选项为枚举值 */
  value: string;
  type: 'text' | 'file' | 'files' | 'switch' | 'choice';
  /** 宿主路线 / 平台链接参数会自动填 */
  auto: boolean;
  /** 发布之后才做（首评） */
  after?: boolean;
}

const bool = (b: boolean | undefined, dflt = true): string => String(b ?? dflt);

/** 某平台要填的全部字段（逐项复制清单的数据；文案在渲染层） */
export function fieldsFor(platform: CreatorPlatformId, c: PubContent, opts: PubOpts = {}, route: PublishRoute = routeFor(platform, c.kind, opts)): ChecklistField[] {
  const eff = effective(platform, c, opts);
  const out: ChecklistField[] = [];
  const add = (f: ChecklistField) => { if (f.value !== '' && f.value !== undefined) out.push(f); };
  const hostFillsText = route === 'publishRun';
  if (c.media.length) add({ key: 'media', value: c.media.join('\n'), type: c.media.length > 1 ? 'files' : 'file', auto: route === 'publishRun' || route === 'meta' || route === 'youtube' });
  if (platform === 'wxchannels') add({ key: 'shortTitle', value: eff.shortTitle || '', type: 'text', auto: hostFillsText });
  else if (eff.title) add({ key: 'title', value: eff.title, type: 'text', auto: hostFillsText });
  add({ key: 'body', value: eff.caption, type: 'text', auto: hostFillsText || platform === 'twitter' });
  if (eff.tags.length) add({ key: 'tags', value: eff.tags.join(platform === 'youtube' ? ', ' : ' '), type: 'text', auto: false });
  if (platform === 'rednote' && c.mentions.length) add({ key: 'mentions', value: c.mentions.map((m) => `@${m}`).join(' '), type: 'text', auto: false });
  if (platform === 'bilibili' && c.kind === 'video') {
    add({ key: 'coverStd', value: c.coverStd || '', type: 'file', auto: false });
    add({ key: 'coverWide', value: c.coverWide || c.cover || '', type: 'file', auto: false });
  } else if (platform === 'youtube') {
    add({ key: 'thumbnail', value: c.thumbnail || c.coverWide || c.cover || '', type: 'file', auto: false });
  } else if (c.cover && c.kind !== 'text') {
    add({ key: 'cover', value: c.cover, type: 'file', auto: false });
  }
  if (opts.visibility) add({ key: 'visibility', value: opts.visibility, type: 'choice', auto: false });
  switch (platform) {
    case 'douyin':
      add({ key: 'allowSave', value: bool(opts.allowSave), type: 'switch', auto: false });
      break;
    case 'wxchannels':
      add({ key: 'location', value: (opts.location || '').trim(), type: 'text', auto: false });
      break;
    case 'tiktok':
      add({ key: 'allowComment', value: bool(opts.allowComment), type: 'switch', auto: false });
      add({ key: 'allowDuet', value: bool(opts.allowDuet), type: 'switch', auto: false });
      add({ key: 'allowStitch', value: bool(opts.allowStitch), type: 'switch', auto: false });
      break;
    case 'bilibili':
      if (c.kind === 'video') {
        add({ key: 'tid', value: opts.tid ? String(opts.tid) : '', type: 'choice', auto: false });
        add({ key: 'copyright', value: opts.copyright || 'original', type: 'choice', auto: false });
        if (opts.copyright === 'repost') add({ key: 'source', value: (opts.source || '').trim(), type: 'text', auto: false });
        add({ key: 'statement', value: String(opts.copyright === 'repost' ? -2 : (opts.statement ?? -1)), type: 'choice', auto: false });
        add({ key: 'allowDanmaku', value: bool(opts.allowDanmaku), type: 'switch', auto: false });
        add({ key: 'allowComment', value: bool(opts.allowComment), type: 'switch', auto: false });
        if (opts.biliScheduleAt) add({ key: 'biliScheduleAt', value: String(opts.biliScheduleAt), type: 'text', auto: false });
      }
      break;
    case 'instagram':
      add({ key: 'igKind', value: opts.igKind || (c.kind === 'images' ? 'image' : 'reel'), type: 'choice', auto: route === 'meta' });
      if ((opts.igKind || 'reel') === 'reel' && c.kind === 'video') add({ key: 'shareToFeed', value: bool(opts.shareToFeed), type: 'switch', auto: false });
      break;
    case 'twitter':
      add({ key: 'replyPermission', value: opts.replyPermission || 'everyone', type: 'choice', auto: false });
      break;
    case 'facebook':
      add({ key: 'fbTarget', value: opts.fbTarget || 'page', type: 'choice', auto: route === 'meta' });
      if (opts.fbTarget === 'group') add({ key: 'groupUrl', value: (opts.groupUrl || '').trim(), type: 'text', auto: false });
      if ((opts.fbTarget || 'page') === 'page') add({ key: 'pageName', value: (opts.pageName || '').trim(), type: 'text', auto: false });
      break;
    case 'youtube':
      add({ key: 'ytKind', value: opts.ytKind || 'video', type: 'choice', auto: false });
      add({ key: 'channel', value: (opts.channel || '').trim(), type: 'text', auto: false });
      add({ key: 'playlist', value: (opts.playlist || '').trim(), type: 'text', auto: false });
      add({ key: 'madeForKids', value: opts.madeForKids === undefined ? '' : String(opts.madeForKids), type: 'switch', auto: false });
      add({ key: 'paidPromotion', value: bool(opts.paidPromotion, false), type: 'switch', auto: false });
      add({ key: 'allowEmbedding', value: bool(opts.allowEmbedding), type: 'switch', auto: false });
      add({ key: 'notifySubscribers', value: bool(opts.notifySubscribers), type: 'switch', auto: false });
      break;
    default:
      break;
  }
  if (opts.firstComment && FIRST_COMMENT_PLATFORMS.includes(platform)) add({ key: 'firstComment', value: opts.firstComment.trim(), type: 'text', auto: false, after: true });
  return out;
}

/** 宿主发布任务（国内四平台视频）用的正文：第一行是标题（宿主取首行填标题框），话题另传 */
export function domesticCaption(c: PubContent): string {
  const title = (c.title || '').trim();
  const body = (c.body || '').trim();
  if (!title) return body;
  if (!body || body.split('\n')[0].trim() === title) return body || title;
  return `${title}\n${body}`;
}

/**
 * 宿主发布任务的入参（国内视频四平台）：正文第一行是标题（各平台的覆盖优先），@ 跟在正文后，话题按平台另给。
 * 同一条发布里 caption 相同的平台合成一次发布任务；不同的分开（宿主一页同时只开一条）。
 */
export function runInput(_platform: CreatorPlatformId, c: PubContent, opts: PubOpts = {}): { caption: string; topics: string } {
  const title = (opts.title ?? c.title ?? '').trim();
  const body = [(opts.body ?? c.body ?? '').trim(), (c.mentions || []).map((m) => `@${m}`).join(' ')].filter(Boolean).join('\n');
  return { caption: domesticCaption({ ...c, title, body }), topics: hashtags(c.topics || []) };
}

// ── 错峰 ──────────────────────────────────────────────

/** 多平台错峰：第一个平台在 start，其后每个平台顺延 gapMin 分钟（每平台一个号） */
export function staggerTimes(start: number, platforms: readonly CreatorPlatformId[], gapMin: number): Record<string, number> {
  const gap = Math.max(0, Math.min(24 * 60, Math.round(Number(gapMin) || 0))) * 60_000;
  const out: Record<string, number> = {};
  platforms.forEach((p, i) => { out[p] = start + i * gap; });
  return out;
}
