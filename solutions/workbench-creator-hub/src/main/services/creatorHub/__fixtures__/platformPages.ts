/**
 * 各平台页面读回来的样子（测试用夹具）。账号、标题、数字都是编的；页面结构按 2026-12 核对过的平台现状写，出处：
 *   - 小红书创作服务平台 /new/note-manager：笔记卡片 = 标题、「发布于 2026年01月01日 10:30」、5 个只有图标的整数（观看 / 评论 / 点赞 / 收藏 / 分享）
 *     （jackwener/opencli clis/xiaohongshu/creator-notes.js 及其测试夹具）；首页数字来自 /api/galaxy/creator/home/personal_info
 *     （opencli creator-profile.js：data.name / fans_count / follow_count / faved_count）。
 *   - 快手 cp.kuaishou.com/article/manage/video：.video-item 里 3 个只有图标的数字（播放 / 评论 / 点赞），0 显示「-」，1 万以上「N.N万」
 *     （ks-cp articleManage 包）；未登录跳 passport.kuaishou.com/pc/account/login。
 *   - 视频号助手 /platform/post/list：左侧导航在正文里，作品列表整块在 <wujie-app> 的 shadowRoot 里（Tencent/wujie、social-auto-upload、opencli），
 *     读页面脚本把 shadow 里的文字补在正文后面；每行 5 个只有图标的数（浏览 / 喜欢 / 评论 / 转发 / 点赞），1 万以上「N.N万」（finder-helper-content countToText）。
 *   - 哔哩哔哩：member.bilibili.com/x/web/archives 的 data.arc_audits[].{Archive,stat}；nav 的 isLogin / uname；nav/stat 的 following / follower；
 *     未登录 code -101（pskdje/bilibili-API-collect 文档、2026-12 实测未登录返回）。
 *   - TikTok Studio /tiktokstudio/content：表头文字 Posts (Created on) / Privacy / Views / Likes / Comments / Actions，1 万起 12K / 1.2M（creator-center-web 包）。
 *   - YouTube 工作室内容表：Video / Visibility / Notices / Date / Views / Comments / Likes (vs. dislikes)（Google 帮助中心 + 2026-06 改版报道）。
 *   - X：帖子下方显示截断数（799 / 1.4K / 5.5K / 2.5M），[role=group] aria-label 是完整数（x.com 服务端渲染 HTML）。
 *   - Instagram：头部「12 posts 47.3K followers 180 following」，宫格每格是 /p/<id>/ 链接、说明在图片 alt 里（社区报告 + Instagram 前端字符串）。
 *   - Meta Business Suite 已发布帖子表：Reach / Likes and reactions / Comments / Shares（第三方说明）；未登录 /business/loginpage。
 */
import type { PageCapture } from '../../../../shared/creatorHub/types';

export interface PlatformFixture {
  page: PageCapture;
  /** 一个照着平台布局说明老实整理的模型会给出的结果（测试里当模型回复） */
  model?: any;
}

export const XHS_WORKS: PlatformFixture = {
  page: {
    url: 'https://creator.xiaohongshu.com/new/note-manager',
    title: '小红书创作服务平台',
    text: [
      '小红书创作服务平台', '发布笔记', '首页', '笔记管理', '数据看板', '活动中心', '笔记灵感',
      '笔记管理', '全部笔记(2)', '已发布', '审核中', '未通过',
      '周末露营装备清单｜新手也能一次买对', '发布于 2026年11月30日 20:15', '148208', '37', '856', '120', '12',
      '新手做咖啡的三个误区', '发布于 2026年11月28日 09:03', '3456', '8', '120', '15', '0', '仅自己可见',
    ].join('\n'),
    links: [],
    meta: { waitedMs: 4200, stable: true, ready: 'found', readyMark: '发布于', scrolls: 0, source: 'dom', bodyChars: 220 },
  },
  model: {
    items: [
      { title: '周末露营装备清单｜新手也能一次买对', publishedAt: '发布于 2026年11月30日 20:15', plays: '148208', comments: '37', likes: '856', collects: '120', shares: '12' },
      { title: '新手做咖啡的三个误区', publishedAt: '发布于 2026年11月28日 09:03', plays: '3456', comments: '8', likes: '120', collects: '15', shares: '0', status: '仅自己可见' },
    ],
  },
};

export const XHS_HOME: PlatformFixture = {
  page: {
    url: 'https://creator.xiaohongshu.com/new/home',
    title: '小红书创作服务平台',
    text: '小红书创作服务平台\n发布笔记\n首页\n笔记管理\n小林露营\n小红书号：12345678\n关注 180\n粉丝 1.2万\n获赞与收藏 3.4万',
    links: [],
    api: [{
      key: 'xhs.personal', url: 'https://creator.xiaohongshu.com/api/galaxy/creator/home/personal_info', status: 200,
      body: JSON.stringify({ code: 0, success: true, data: { name: '小林露营', fans_count: 12034, follow_count: 180, faved_count: 34012 } }),
    }],
    meta: { waitedMs: 3000, stable: true, source: 'dom', api: [{ key: 'xhs.personal', status: 200, ok: true, bytes: 120 }] },
  },
};

export const KS_WORKS: PlatformFixture = {
  page: {
    url: 'https://cp.kuaishou.com/article/manage/video?status=2',
    title: '快手创作者服务平台',
    text: [
      '快手创作者服务平台', '发布作品', '我的首页', '内容管理', '作品管理', '评论管理', '数据中心',
      '作品管理', '视频', '图集', '共 2 个作品',
      '周末露营装备清单 #露营', '2026-11-30 20:15:31', '已发布', '1.2万', '37', '856',
      '新手做咖啡的三个误区', '2026-11-28 09:03:10', '已发布', '3456', '-', '120',
    ].join('\n'),
    links: [],
    meta: { waitedMs: 5100, stable: true, ready: '', scrolls: 0, source: 'dom' },
  },
  model: {
    items: [
      { title: '周末露营装备清单 #露营', publishedAt: '2026-11-30 20:15:31', plays: '1.2万', comments: '37', likes: '856', status: '已发布' },
      { title: '新手做咖啡的三个误区', publishedAt: '2026-11-28 09:03:10', plays: '3456', comments: '', likes: '120', status: '已发布' },
    ],
  },
};

export const KS_COMMENTS: PlatformFixture = {
  page: {
    url: 'https://cp.kuaishou.com/article/comment',
    title: '快手创作者服务平台',
    text: '评论管理\n周末露营装备清单 #露营\n小林同学\n这个帐篷在哪买的？求推荐\n3小时前\n回复\n阿杰\n拍得真好，下次出攻略吗\n2天前\n回复',
    links: [],
    meta: { waitedMs: 3000, stable: true, source: 'dom' },
  },
  model: {
    items: [
      { author: '小林同学', text: '这个帐篷在哪买的？求推荐', time: '3小时前', workTitle: '周末露营装备清单 #露营' },
      { author: '阿杰', text: '拍得真好，下次出攻略吗', time: '2天前', workTitle: '周末露营装备清单 #露营' },
    ],
  },
};

/** 视频号助手：正文只有左侧导航；作品列表是读页面脚本从 <wujie-app> 的 shadowRoot 里补读的（接在正文后面） */
export const WX_WORKS: PlatformFixture = {
  page: {
    url: 'https://channels.weixin.qq.com/platform/post/list',
    title: '视频号助手',
    text: [
      '视频号助手', '首页', '内容管理', '视频', '图文', '直播', '互动管理', '评论', '私信', '数据中心', '发表视频',
      '',
      '视频', '全部', '已发表',
      '周末露营装备清单 带上它们一次出发', '2026年11月30日 20:15', '已声明原创', '3.4万', '1256', '37', '12', '88',
      '新手做咖啡的三个误区', '2026年11月28日 09:03', '仅自己可见', '9876', '120', '8', '3', '15',
    ].join('\n'),
    links: [],
    meta: { waitedMs: 6000, stable: true, ready: '', scrolls: 0, source: 'dom', bodyChars: 46, shadowChars: 180 },
  },
  model: {
    items: [
      { title: '周末露营装备清单 带上它们一次出发', publishedAt: '2026年11月30日 20:15', plays: '3.4万', likes: '1256', comments: '37', shares: '12', collects: '' },
      { title: '新手做咖啡的三个误区', publishedAt: '2026年11月28日 09:03', plays: '9876', likes: '120', comments: '8', shares: '3', collects: '', status: '仅自己可见' },
    ],
  },
};

export const WX_HOME: PlatformFixture = {
  page: {
    url: 'https://channels.weixin.qq.com/platform',
    title: '视频号助手',
    text: '视频号助手\n首页\n内容管理\n发表视频\n小林露营\n视频 26\n关注者 1.2万\n视频号ID: sphAbCdEfG',
    links: [],
    meta: { waitedMs: 3000, stable: true, source: 'dom' },
  },
  model: { nickname: '小林露营', followers: '1.2万', following: '', likesTotal: '', worksCount: '26' },
};

export const BILI_ARCHIVES_JSON = {
  code: 0,
  message: '0',
  ttl: 1,
  data: {
    arc_audits: [
      {
        Archive: { aid: 113000000000001, bvid: 'BV1xx411c7mD', title: '周末露营装备清单', ptime: 1764504900, state: 0, state_desc: '', duration: 312 },
        stat: { aid: 113000000000001, view: 12034, danmaku: 15, reply: 37, favorite: 120, coin: 30, share: 12, like: 856 },
      },
      {
        Archive: { aid: 113000000000002, bvid: 'BV1yy411c7mE', title: '新手做咖啡的三个误区', ptime: 1764291780, state: -2, state_desc: '已退回', duration: 205 },
        stat: { aid: 113000000000002, view: 0, danmaku: 0, reply: 0, favorite: 0, coin: 0, share: 0, like: 0 },
      },
    ],
    page: { pn: 1, ps: 10, count: 2 },
  },
};

export const BILI_WORKS: PlatformFixture = {
  page: {
    url: 'https://member.bilibili.com/platform/upload-manager/article',
    title: '创作中心 - 哔哩哔哩弹幕视频网',
    text: '创作中心\n投稿\n首页\n内容管理\n稿件管理\n数据中心\n粉丝管理\n互动管理\n稿件管理\n视频\n周末露营装备清单\n新手做咖啡的三个误区',
    links: [],
    api: [{ key: 'bili.archives', url: 'https://member.bilibili.com/x/web/archives?pn=1', status: 200, body: JSON.stringify(BILI_ARCHIVES_JSON) }],
    meta: { waitedMs: 3000, stable: true, source: 'dom', api: [{ key: 'bili.archives', status: 200, ok: true, bytes: 800 }] },
  },
};

export const BILI_HOME: PlatformFixture = {
  page: {
    url: 'https://member.bilibili.com/platform/home',
    title: '创作中心 - 哔哩哔哩弹幕视频网',
    text: '创作中心\n投稿\n首页\n内容管理\n数据中心\n小林露营\n粉丝数 1.2万',
    links: [],
    api: [
      { key: 'bili.nav', url: 'https://api.bilibili.com/x/web-interface/nav', status: 200, body: JSON.stringify({ code: 0, data: { isLogin: true, uname: '小林露营', mid: 12345 } }) },
      { key: 'bili.navstat', url: 'https://api.bilibili.com/x/web-interface/nav/stat', status: 200, body: JSON.stringify({ code: 0, data: { following: 180, follower: 12034, dynamic_count: 9 } }) },
      { key: 'bili.archives', url: 'https://member.bilibili.com/x/web/archives?pn=1', status: 200, body: JSON.stringify(BILI_ARCHIVES_JSON) },
    ],
  },
};

/** 哔哩哔哩没登录：页面本身停在登录跳转前的空壳，接口说 -101 */
export const BILI_LOGGED_OUT: PlatformFixture = {
  page: {
    url: 'https://member.bilibili.com/platform/home',
    title: '创作中心',
    text: '创作中心\n投稿\n首页\n内容管理\n数据中心',
    links: [],
    api: [{ key: 'bili.nav', url: 'https://api.bilibili.com/x/web-interface/nav', status: 200, body: JSON.stringify({ code: -101, message: '账号未登录', ttl: 1, data: { isLogin: false } }) }],
  },
};

export const TIKTOK_WORKS: PlatformFixture = {
  page: {
    url: 'https://www.tiktok.com/tiktokstudio/content',
    title: 'TikTok Studio',
    text: [
      'TikTok Studio', 'Upload', 'Home', 'Posts', 'Analytics', 'Comments', 'Feedback',
      'Manage posts', 'Posts', 'Drafts',
      'Posts (Created on)\tPrivacy\tViews\tLikes\tComments\tActions',
      'Weekend camping gear list #camping', 'Nov 30, 2025', 'Everyone\t12K\t856\t37',
      'Three mistakes when making coffee', 'Nov 28, 2025', 'Everyone\t9,876\t120\t8',
    ].join('\n'),
    links: [['Weekend camping gear list #camping', 'https://www.tiktok.com/@xiaolin.camping/video/7440000000000000001']],
    meta: { waitedMs: 7000, stable: true, ready: 'found', readyMark: 'Posts (Created on)', scrolls: 0, source: 'dom' },
  },
  model: {
    items: [
      { title: 'Weekend camping gear list #camping', publishedAt: 'Nov 30, 2025', plays: '12K', likes: '856', comments: '37', status: 'Everyone', url: 'https://www.tiktok.com/@xiaolin.camping/video/7440000000000000001' },
      { title: 'Three mistakes when making coffee', publishedAt: 'Nov 28, 2025', plays: '9,876', likes: '120', comments: '8', status: 'Everyone' },
    ],
  },
};

export const YT_WORKS: PlatformFixture = {
  page: {
    url: 'https://studio.youtube.com/channel/UCabcdefghijklmnopqrstuv/videos/upload',
    title: 'Channel content - YouTube Studio',
    text: [
      'Studio', 'Dashboard', 'Content', 'Analytics', 'Community', 'Subtitles', 'Copyright', 'Earn', 'Customization', 'Audio library',
      'Channel content', 'Videos', 'Shorts', 'Live', 'Posts', 'Playlists', 'Podcasts',
      'Video\tVisibility\tNotices\tDate\tViews\tComments\tLikes (vs. dislikes)',
      'Weekend camping gear list', 'Everything I pack for a two-night trip in the hills', 'Public\t—\tNov 30, 2025\nPublished\t1,234\t37\t98.1%\n56 likes',
      'Three mistakes when making coffee', 'Add description', 'Unlisted\t—\tNov 28, 2025\nPublished\t87\t2\t100.0%\n9 likes',
    ].join('\n'),
    links: [],
    meta: { waitedMs: 9000, stable: true, ready: 'found', readyMark: 'Visibility', scrolls: 0, source: 'foreground' },
  },
  model: {
    items: [
      { title: 'Weekend camping gear list', publishedAt: 'Nov 30, 2025', plays: '1,234', comments: '37', likes: '56', status: 'Public' },
      { title: 'Three mistakes when making coffee', publishedAt: 'Nov 28, 2025', plays: '87', comments: '2', likes: '9', status: 'Unlisted' },
    ],
  },
};

export const IG_PROFILE_WORKS: PlatformFixture = {
  page: {
    url: 'https://www.instagram.com/xiaolin.camping/',
    title: 'Xiao Lin (@xiaolin.camping) • Instagram photos and videos',
    text: 'Instagram\nHome\nSearch\nExplore\nReels\nMessages\nNotifications\nCreate\nProfile\nxiaolin.camping\nEdit profile\nView archive\n12 posts\n47.3K followers\n180 following\nXiao Lin\nPOSTS\nREELS\nTAGGED',
    links: [
      ['1,234 Photo by Xiao Lin on November 30, 2025. May be an image of tent and forest.', 'https://www.instagram.com/p/DAbCdEf1234/'],
      ['987 Photo by Xiao Lin on November 28, 2025. May be an image of coffee.', 'https://www.instagram.com/p/DAbCdEf5678/'],
    ],
    meta: { waitedMs: 4000, stable: true, source: 'dom' },
  },
  model: {
    items: [
      { title: 'Photo by Xiao Lin on November 30, 2025. May be an image of tent and forest.', plays: '1,234', url: 'https://www.instagram.com/p/DAbCdEf1234/' },
      { title: 'Photo by Xiao Lin on November 28, 2025. May be an image of coffee.', plays: '987', likes: '', url: 'https://www.instagram.com/p/DAbCdEf5678/' },
    ],
  },
};

/** X 本人主页：正文里是截断数；读页面脚本把每条帖子的 [role=group] aria-label 接在正文后面 */
export const X_PROFILE_WORKS: PlatformFixture = {
  page: {
    url: 'https://x.com/xiaolin_camping',
    title: 'Xiao Lin (@xiaolin_camping) / X',
    text: [
      'Home', 'Explore', 'Notifications', 'Messages', 'Grok', 'Bookmarks', 'Communities', 'Premium', 'Profile', 'More', 'Post',
      'Xiao Lin', '4,394 posts', 'Edit profile', 'Xiao Lin', '@xiaolin_camping', 'Joined December 2013', '770 Following', '695.4K Followers',
      'Posts', 'Replies', 'Highlights', 'Articles', 'Media', 'Likes',
      'Xiao Lin', '@xiaolin_camping', '·', 'Oct 27', 'Weekend camping gear list: everything for a two-night trip', '799', '1.4K', '5.5K', '2.5M',
      '',
      'Xiao Lin @xiaolin_camping · Oct 27 Weekend camping gear list: everything for a two-night trip ｜ 799 replies, 1457 reposts, 5581 likes, 2787 bookmarks, 2583913 views',
    ].join('\n'),
    links: [],
    meta: { waitedMs: 5000, stable: true, source: 'dom', ariaChars: 160 },
  },
  model: {
    items: [
      { title: 'Weekend camping gear list: everything for a two-night trip', publishedAt: 'Oct 27', comments: '799 replies', shares: '1457 reposts', likes: '5581 likes', collects: '2787 bookmarks', plays: '2583913 views' },
    ],
  },
};

export const FB_WORKS: PlatformFixture = {
  page: {
    url: 'https://business.facebook.com/latest/posts/published_posts?asset_id=1234567890&business_id=987654321',
    title: 'Meta Business Suite',
    text: [
      'Meta Business Suite', 'Home', 'Notifications', 'Inbox', 'Content', 'Planner', 'Insights', 'Ads',
      'Posts & reels', 'Published', 'Scheduled', 'Drafts',
      'Title\tDate published\tStatus\tReach\tLikes and reactions\tComments\tShares',
      'Weekend camping gear list for beginners', 'Nov 30, 2025\tPublished\t2,345\t120\t14\t6',
    ].join('\n'),
    links: [],
    meta: { waitedMs: 6000, stable: true, source: 'dom' },
  },
  model: { items: [{ title: 'Weekend camping gear list for beginners', publishedAt: 'Nov 30, 2025', likes: '120', comments: '14', shares: '6', plays: '' }] },
};

/** 越南语界面的 YouTube 工作室（数字用点号做千分位、逗号做小数） */
export const YT_WORKS_VI: PlatformFixture = {
  page: {
    url: 'https://studio.youtube.com/channel/UCabcdefghijklmnopqrstuv/videos/upload',
    title: 'Nội dung của kênh - YouTube Studio',
    text: 'Nội dung của kênh\nVideo\tChế độ hiển thị\tNgày\tSố lượt xem\tBình luận\nCắm trại cuối tuần\nCông khai\t30 thg 11, 2025\t1.234\t37\nPha cà phê\nCông khai\t28 thg 11, 2025\t1,2 N\t8',
    links: [],
  },
  model: { items: [{ title: 'Cắm trại cuối tuần', plays: '1.234', comments: '37' }, { title: 'Pha cà phê', plays: '1,2 N', comments: '8' }] },
};

// ── 登录页 / 拦截页 ──

export const LOGIN_PAGES: Record<string, PageCapture> = {
  xiaohongshu: { url: 'https://creator.xiaohongshu.com/login?redirectReason=401', title: '小红书创作服务平台', text: '短信登录\n扫码登录\n手机号\n验证码', links: [] },
  kuaishou: { url: 'https://passport.kuaishou.com/pc/account/login?sid=kuaishou.web.cp.api', title: '快手', text: '扫码登录\n密码登录', links: [] },
  wxchannels: { url: 'https://channels.weixin.qq.com/login.html?from=assistant', title: '视频号助手', text: '微信扫码登录 视频号助手', links: [] },
  tiktok: { url: 'https://www.tiktok.com/login?redirect_url=https%3A%2F%2Fwww.tiktok.com%2Ftiktokstudio%2Fcontent&enter_from=tiktokstudio', title: 'Log in | TikTok', text: 'Log in to TikTok', links: [] },
  youtube: { url: 'https://accounts.google.com/ServiceLogin?service=youtube&continue=https%3A%2F%2Fstudio.youtube.com%2F', title: 'Sign in', text: 'Sign in to continue to YouTube Studio', links: [] },
  instagram: { url: 'https://www.instagram.com/accounts/login/?next=%2Fxiaolin.camping%2F', title: 'Login • Instagram', text: 'Phone number, username, or email\nPassword\nLog in\nForgot password?', links: [] },
  facebook: { url: 'https://business.facebook.com/business/loginpage/?next=%2Flatest%2Fhome', title: 'Meta Business Suite', text: 'Log in with Facebook', links: [] },
  /** X：x.com/home 未登录 307 到首页，地址不是登录页，只能看字样 */
  twitter: { url: 'https://x.com/', title: 'X. It’s what’s happening / X', text: 'Happening now\nJoin today.\nSign up with Google\nCreate account\nAlready have an account?\nSign in\nLog in or sign up for X', links: [] },
  rednote: { url: 'https://www.rednote.com/login?redirectPath=https%3A%2F%2Fwww.rednote.com%2Fexplore', title: 'Log in - rednote', text: 'Log in\nScan QR code', links: [] },
};

/** 以前认不出「已登录」的页面（通用后台字样一个都没有） */
export const LOGGED_IN_HOMES: Record<string, PageCapture> = {
  twitter: { url: 'https://x.com/home', title: 'Home / X', text: 'Home\nExplore\nNotifications\nMessages\nGrok\nBookmarks\nCommunities\nPremium\nProfile\nMore\nPost\nFor you\nFollowing\nWhat’s happening', links: [] },
  instagram: { url: 'https://www.instagram.com/', title: 'Instagram', text: 'Instagram\nHome\nSearch\nExplore\nReels\nMessages\nNotifications\nCreate\nProfile\nMore\nSuggested for you', links: [] },
  wxchannels: { url: 'https://channels.weixin.qq.com/platform', title: '视频号助手', text: '视频号助手\n首页\n发表视频\n小林露营\n视频 26\n关注者 1.2万\n视频号ID: sphAbCdEfG', links: [] },
  tiktok: { url: 'https://www.tiktok.com/tiktokstudio', title: 'TikTok Studio', text: 'TikTok Studio\nKey metrics\nRecent posts\nLatest comments\nFollowers 1,234', links: [] },
};
