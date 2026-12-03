/**
 * 多平台内容运营工作台 · 平台清单（主进程与渲染层共用的纯数据，不 import electron / i18n）。
 *
 * 显示名不放在这里：渲染层用 workbenches/creator-hub/shared.ts 的 platformName() 按当前界面语言取，
 * 主进程报错文案里用 i18nT 包同一个中文名（写成常量会在模块加载那一刻把语言定死）。
 *
 * 接入方式一律是「用户本人在浏览器里正常登录自己的账号 → 我们打开平台自己的创作者后台页 →
 * 读页面上正常可见的文字」。不碰签名算法、不伪造指纹、不轮换代理；唯一的例外是少数平台在你本人已登录的页面里
 * 读页面自己本来就在调的同源数据（普通请求、你自己的会话、不需要签名，见 readHints.ts 的 api），读不到就退回读页面文字。
 *
 * 登录态：内置浏览器按 TotalClaw 账号共用一个浏览器分区（不是按标签页隔离），所以同一个 TotalClaw 账号下
 * 每个平台同时只有一个登录身份；同一平台多个账号需要宿主提供按标签页的独立分区（见 docs/creator-hub-workbench.md）。
 * YouTube 的登录被 Google 封锁内嵌浏览器，走外部系统 Chrome，与海外广告工作台共用同一个 Chrome 实例。
 */

import { READ_HINTS, type PlatformReadHints } from './readHints';

export type { PlatformReadHints } from './readHints';

export type CreatorPlatformId =
  | 'douyin'
  | 'xiaohongshu'
  | 'rednote'
  | 'kuaishou'
  | 'wxchannels'
  | 'tiktok'
  | 'bilibili'
  | 'instagram'
  | 'twitter'
  | 'facebook'
  | 'youtube';

/**
 * 发布走哪条现成的发布链路：
 *  - publishRun：宿主「方案页内发布任务」（自动上传 + 填文案，停在预览，由人点「确认发布」）——抖音 / 快手 / 小红书 / 视频号；
 *  - meta：Business Suite 编辑器注入成片与文案，最后的「发布」留给人点 ——Facebook / Instagram；
 *  - youtube：外部 Chrome 打开上传页并注入成片，标题 / 可见性 / 发布由人完成；
 *  - manual：打开平台自己的上传页、把文案复制到剪贴板，由人上传并发布（第一期没有接自动上传的平台）。
 */
export type PublishRoute = 'publishRun' | 'meta' | 'youtube' | 'manual';

/** 读页面 / 登录用哪个浏览器：embedded = 应用内置浏览器；external = 外部系统 Chrome（Google 系） */
export type BrowserKind = 'embedded' | 'external';

export interface CreatorPlatformUrls {
  /** 登录入口（创作者后台首页；登录后停在这里就能检测登录态） */
  login: string;
  /** 本账号作品列表页（创作者后台的作品管理） */
  works: string;
  /** 本账号作品收到的评论 / 互动页 */
  comments: string;
  /** 平台自己的上传 / 发布页 */
  upload: string;
  /** 公开搜索页模板，{q} 换成关键词；没有网页搜索的平台为空 */
  search: string;
  /** 主站（小红书 / 海外小红书：看笔记、评论通知要登录主站，与创作者后台是两套登录） */
  main?: string;
  /** 能看到本账号昵称与粉丝数的后台首页（不填 = login 页；作品在本人主页的平台读本人主页） */
  profile?: string;
  /** 本人后台里的数据页 / 管理页入口（作品 · 平台专属页读取用），键见 insights.ts */
  insights?: Record<string, string>;
}

export interface CreatorPlatformDef {
  id: CreatorPlatformId;
  region: 'cn' | 'global';
  /** 卡片角标 */
  mark: string;
  color: string;
  /** 本账号作品 / 评论页用哪个浏览器读（登录同一个） */
  browser: BrowserKind;
  /** 公开搜索 / 主页监控用哪个浏览器读（YouTube 公开页内置浏览器能打开，不需要登录） */
  monitorBrowser: BrowserKind;
  /** 合法主页链接的域名（监控「指定主页」时校验，防止把别的网站当成这个平台） */
  domains: string[];
  urls: CreatorPlatformUrls;
  /**
   * 作品页是不是「自己的主页」而不是创作者后台的作品管理：这类平台要用户在第 1 步填自己的主页链接，
   * 读作品时只认这个主页（防止把首页信息流 / 别人的主页当成本账号作品）。
   */
  worksOnProfile: boolean;
  /**
   * 只有登录者本人能进的后台区域（地址前缀）。读「本账号作品」时页面必须在这里面（或在本人主页），
   * 否则一律不收 —— 公开站点的视频页 / 搜索页 / 别人的主页都不是本账号作品。worksOnProfile 的平台为空。
   */
  consolePrefix: string;
  publish: PublishRoute;
  monitor: { keyword: boolean; profile: boolean };
  /**
   * 本账号作品下载：direct = 作品页播放器是普通视频地址，可以用你自己的登录会话保存；
   * platform = 播放器是分段流 / 加密流，只能用平台后台自带的下载功能。
   */
  download: 'direct' | 'platform';
  /**
   * 怎么读（readHints.ts）：平台专属的登录字样、列表就绪 / 空列表字样、给模型的布局说明、页面自己的数据接口。
   * 不给 = 只用通用规则。
   */
  read?: PlatformReadHints;
}

export const CREATOR_PLATFORMS: readonly CreatorPlatformDef[] = [
  {
    read: READ_HINTS.douyin,
    id: 'douyin', region: 'cn', mark: 'D', color: '#111827', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['douyin.com', 'iesdouyin.com'],
    urls: {
      login: 'https://creator.douyin.com/',
      works: 'https://creator.douyin.com/creator-micro/content/manage',
      comments: 'https://creator.douyin.com/creator-micro/interactive/comment',
      upload: 'https://creator.douyin.com/creator-micro/content/upload',
      search: 'https://www.douyin.com/search/{q}?type=video',
    },
    consolePrefix: 'https://creator.douyin.com/', worksOnProfile: false, publish: 'publishRun', monitor: { keyword: true, profile: true }, download: 'direct',
  },
  {
    read: READ_HINTS.xiaohongshu,
    id: 'xiaohongshu', region: 'cn', mark: 'R', color: '#ff2442', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['xiaohongshu.com', 'xhslink.com'],
    urls: {
      login: 'https://creator.xiaohongshu.com/',
      works: 'https://creator.xiaohongshu.com/new/note-manager',
      comments: 'https://www.xiaohongshu.com/notification',
      upload: 'https://creator.xiaohongshu.com/publish/publish',
      search: 'https://www.xiaohongshu.com/search_result?keyword={q}',
      main: 'https://www.xiaohongshu.com/explore',
      insights: { notes: 'https://creator.xiaohongshu.com/new/note-manager' },
      profile: 'https://creator.xiaohongshu.com/new/home',
    },
    consolePrefix: 'https://creator.xiaohongshu.com/', worksOnProfile: false, publish: 'publishRun', monitor: { keyword: true, profile: true }, download: 'direct',
  },
  {
    read: READ_HINTS.rednote,
    id: 'rednote', region: 'global', mark: 'RN', color: '#e11d48', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['rednote.com'],
    urls: {
      login: 'https://www.rednote.com/',
      works: 'https://www.rednote.com/',
      comments: 'https://www.rednote.com/notification',
      upload: 'https://www.rednote.com/',
      search: 'https://www.rednote.com/search_result?keyword={q}',
      main: 'https://www.rednote.com/explore',
    },
    consolePrefix: '', worksOnProfile: true, publish: 'manual', monitor: { keyword: true, profile: true }, download: 'direct',
  },
  {
    read: READ_HINTS.kuaishou,
    id: 'kuaishou', region: 'cn', mark: 'K', color: '#ff5000', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['kuaishou.com', 'chenzhongtech.com'],
    urls: {
      login: 'https://cp.kuaishou.com/',
      works: 'https://cp.kuaishou.com/article/manage/video',
      comments: 'https://cp.kuaishou.com/article/comment',
      upload: 'https://cp.kuaishou.com/article/publish/video',
      search: 'https://www.kuaishou.com/search/video?searchKey={q}',
      profile: 'https://cp.kuaishou.com/profile',
    },
    consolePrefix: 'https://cp.kuaishou.com/', worksOnProfile: false, publish: 'publishRun', monitor: { keyword: true, profile: true }, download: 'direct',
  },
  {
    read: READ_HINTS.wxchannels,
    id: 'wxchannels', region: 'cn', mark: 'W', color: '#07c160', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['channels.weixin.qq.com'],
    urls: {
      login: 'https://channels.weixin.qq.com/platform',
      works: 'https://channels.weixin.qq.com/platform/post/list',
      comments: 'https://channels.weixin.qq.com/platform/comment',
      upload: 'https://channels.weixin.qq.com/platform/post/create',
      // 视频号没有网页版公开搜索 / 主页（只在微信里能看），第一期不做监控
      search: '',
    },
    consolePrefix: 'https://channels.weixin.qq.com/platform', worksOnProfile: false, publish: 'publishRun', monitor: { keyword: false, profile: false }, download: 'platform',
  },
  {
    read: READ_HINTS.tiktok,
    id: 'tiktok', region: 'global', mark: 'T', color: '#000000', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['tiktok.com'],
    urls: {
      login: 'https://www.tiktok.com/tiktokstudio',
      works: 'https://www.tiktok.com/tiktokstudio/content',
      comments: 'https://www.tiktok.com/tiktokstudio/comment',
      upload: 'https://www.tiktok.com/tiktokstudio/upload',
      search: 'https://www.tiktok.com/search?q={q}',
    },
    consolePrefix: 'https://www.tiktok.com/tiktokstudio', worksOnProfile: false, publish: 'manual', monitor: { keyword: true, profile: true }, download: 'direct',
  },
  {
    read: READ_HINTS.bilibili,
    id: 'bilibili', region: 'cn', mark: 'B', color: '#00a1d6', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['bilibili.com', 'b23.tv'],
    urls: {
      login: 'https://member.bilibili.com/platform/home',
      works: 'https://member.bilibili.com/platform/upload-manager/article',
      comments: 'https://member.bilibili.com/platform/comment/article',
      upload: 'https://member.bilibili.com/platform/upload/video/frame',
      search: 'https://search.bilibili.com/all?keyword={q}',
      insights: { video: 'https://member.bilibili.com/platform/upload-manager/article' },
    },
    consolePrefix: 'https://member.bilibili.com/', worksOnProfile: false, publish: 'manual', monitor: { keyword: true, profile: true }, download: 'platform',
  },
  {
    read: READ_HINTS.instagram,
    id: 'instagram', region: 'global', mark: 'IG', color: '#d62976', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['instagram.com'],
    urls: {
      login: 'https://www.instagram.com/',
      works: 'https://www.instagram.com/',
      comments: 'https://business.facebook.com/latest/inbox/all',
      upload: 'https://business.facebook.com/latest/reels_composer',
      search: 'https://www.instagram.com/explore/tags/{q}/',
    },
    consolePrefix: '', worksOnProfile: true, publish: 'meta', monitor: { keyword: true, profile: true }, download: 'direct',
  },
  {
    read: READ_HINTS.twitter,
    id: 'twitter', region: 'global', mark: 'X', color: '#0f1419', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['x.com', 'twitter.com'],
    urls: {
      login: 'https://x.com/home',
      works: 'https://x.com/home',
      comments: 'https://x.com/notifications/mentions',
      upload: 'https://x.com/compose/post',
      search: 'https://x.com/search?q={q}&f=live',
    },
    consolePrefix: '', worksOnProfile: true, publish: 'manual', monitor: { keyword: true, profile: true }, download: 'platform',
  },
  {
    read: READ_HINTS.facebook,
    id: 'facebook', region: 'global', mark: 'F', color: '#1877f2', browser: 'embedded', monitorBrowser: 'embedded',
    domains: ['facebook.com', 'fb.com'],
    urls: {
      login: 'https://business.facebook.com/latest/home',
      works: 'https://business.facebook.com/latest/posts/published_posts',
      comments: 'https://business.facebook.com/latest/inbox/all',
      upload: 'https://business.facebook.com/latest/composer',
      search: 'https://www.facebook.com/search/posts?q={q}',
      insights: { pages: 'https://www.facebook.com/pages/?category=your_pages', groups: 'https://www.facebook.com/groups/joins/?nav_source=tab&ordering=viewer_added' },
    },
    consolePrefix: 'https://business.facebook.com/', worksOnProfile: false, publish: 'meta', monitor: { keyword: true, profile: true }, download: 'platform',
  },
  {
    read: READ_HINTS.youtube,
    id: 'youtube', region: 'global', mark: 'Y', color: '#ff0000', browser: 'external', monitorBrowser: 'embedded',
    domains: ['youtube.com', 'youtu.be'],
    urls: {
      login: 'https://studio.youtube.com/',
      // YouTube 自己用的「当前频道」占位地址（youtube.com/my_videos 就跳到这里），工作室会换成你的频道 id
      works: 'https://studio.youtube.com/channel/UC/videos',
      comments: 'https://studio.youtube.com/channel/UC/comments',
      upload: 'https://www.youtube.com/upload',
      search: 'https://www.youtube.com/results?search_query={q}',
      insights: { analytics: 'https://studio.youtube.com/' },
    },
    consolePrefix: 'https://studio.youtube.com/', worksOnProfile: false, publish: 'youtube', monitor: { keyword: true, profile: true }, download: 'platform',
  },
];

export const CREATOR_PLATFORM_IDS: readonly CreatorPlatformId[] = CREATOR_PLATFORMS.map((p) => p.id);

export function isCreatorPlatformId(v: unknown): v is CreatorPlatformId {
  return typeof v === 'string' && (CREATOR_PLATFORM_IDS as readonly string[]).includes(v);
}

/** 主页链接是不是这个平台的（host 等于域名或是它的子域名） */
export function urlBelongsToPlatform(def: Pick<CreatorPlatformDef, 'domains'>, raw: string): boolean {
  let host = '';
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    host = u.hostname.toLowerCase();
  } catch {
    return false;
  }
  return def.domains.some((d) => host === d || host.endsWith(`.${d}`));
}

/**
 * 地址在某个前缀之下：同源，且路径以前缀路径开头（忽略查询串 / 锚点；路径不区分大小写，X 的用户名大小写随意）。
 * 前缀为空一律不匹配。
 */
export function urlHasPrefix(raw: string, prefix: string): boolean {
  if (!prefix) return false;
  try {
    const u = new URL(String(raw || '').trim());
    const p = new URL(prefix);
    if (u.origin.toLowerCase() !== p.origin.toLowerCase()) return false;
    const path = u.pathname.toLowerCase().replace(/\/+$/, '');
    const want = p.pathname.toLowerCase().replace(/\/+$/, '');
    return !want || path === want || path.startsWith(`${want}/`) || (!p.pathname.endsWith('/') && path.startsWith(want));
  } catch {
    return false;
  }
}

/** 同一个页面（同源同路径，忽略查询串 / 锚点 / 结尾斜杠）：下载时核对作品页没被跳走 */
export function samePage(a: string, b: string): boolean {
  try {
    const x = new URL(String(a || '').trim());
    const y = new URL(String(b || '').trim());
    return x.origin.toLowerCase() === y.origin.toLowerCase()
      && x.pathname.replace(/\/+$/, '').toLowerCase() === y.pathname.replace(/\/+$/, '').toLowerCase();
  } catch {
    return false;
  }
}

/** 评论页地址前缀（去掉查询串）：评论 / 通知页也只认登录者本人的区域 */
export function commentsPrefix(def: Pick<CreatorPlatformDef, 'urls'>): string {
  try {
    const u = new URL(def.urls.comments);
    return `${u.origin}${u.pathname}`;
  } catch {
    return '';
  }
}

/** 关键词 → 平台搜索页地址（没有网页搜索的平台返回 ''） */
export function searchUrl(def: Pick<CreatorPlatformDef, 'urls'>, keyword: string): string {
  const q = String(keyword || '').trim();
  if (!def.urls.search || !q) return '';
  return def.urls.search.replace('{q}', encodeURIComponent(q));
}

/**
 * E2E 用：把所有平台地址换到本机假页面（`<base>/<平台>/<页面>`）。只有主进程在 TOTALCLAW_E2E=1 且
 * 给了回环地址时才调用，生产路径永远走上面的真实地址。
 */
export function withLocalBase(defs: readonly CreatorPlatformDef[], base: string): CreatorPlatformDef[] {
  const b = String(base || '').replace(/\/+$/, '');
  return defs.map((d) => ({
    ...d,
    // 本机假页面没有平台的数据接口，也不会出现平台的列表字样：不读接口、不多等
    ...(d.read ? { read: { ...d.read, api: undefined, ready: undefined } } : {}),
    browser: 'embedded',
    monitorBrowser: 'embedded',
    domains: [...d.domains, '127.0.0.1', 'localhost'],
    consolePrefix: d.worksOnProfile ? '' : `${b}/${d.id}/works`,
    urls: {
      login: `${b}/${d.id}/home`,
      works: `${b}/${d.id}/works`,
      comments: `${b}/${d.id}/comments`,
      upload: `${b}/${d.id}/upload`,
      search: d.urls.search ? `${b}/${d.id}/search?q={q}` : '',
      ...(d.urls.main ? { main: `${b}/${d.id}/main` } : {}),
      profile: `${b}/${d.id}/home`,
      ...(d.urls.insights ? { insights: Object.fromEntries(Object.keys(d.urls.insights).map((k) => [k, `${b}/${d.id}/insights/${k}`])) } : {}),
    },
  }));
}
