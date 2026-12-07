/**
 * 多平台内容运营工作台 · 各平台「怎么读」的提示（主进程与渲染层共用的纯数据，不 import electron / i18n）。
 *
 * 平台页面上的固定字样、给模型的布局说明都是页面原文 / 模型可见内容，不随界面语言翻译。
 * 每条结构事实的出处（2026-12 核对；页面会改版，改版后先看「日志与诊断 → 读取自检」的结果再改这里）：
 *   - 视频号助手：wujie 微前端，作品列表 / 评论整块在 <wujie-app> 的 open shadowRoot 里，document.body.innerText 读不到
 *     （Tencent/wujie shadow.ts；dreammis/social-auto-upload tencent_uploader；jackwener/opencli wechat-channels；R1ngooo/weixin-auto）；
 *     作品行 .post-feed-item：描述、时间、5 个只有图标的数字（浏览 / 喜欢 / 评论 / 转发 / 点赞），1 万以上「N.N万」（finder-helper-content 包 countToText）。
 *   - 小红书创作服务平台：/new/home、/new/note-manager；笔记卡片 5 个只有图标的数字（观看 / 评论 / 点赞 / 收藏 / 分享），「发布于 2026年01月01日 10:30」；
 *     列表在内层滚动容器里；首页数字来自同源 /api/galaxy/creator/home/personal_info（不签名，opencli creator-profile）；笔记列表接口要 x-s 签名，不用。
 *   - 快手创作者服务平台：作品 /article/manage/video，每行 3 个只有图标的数字（播放 / 评论 / 点赞），0 显示「-」；评论 /article/comment（ks-cp 路由表）。
 *     作品列表接口要 api_ph + 签名，不用。
 *   - 哔哩哔哩创作中心：稿件列表 member.bilibili.com/x/web/archives（只要登录 Cookie、不要 wbi 签名，未登录 code -101），
 *     api.bilibili.com/x/web-interface/nav（isLogin / uname）、/nav/stat（following / follower），允许 member.bilibili.com 带凭据跨域。
 *   - TikTok Studio：/tiktokstudio/content 表头有文字（Posts (Created on) / Privacy / Views / Likes / Comments），数字 1 万起是 12K / 1.2M 缩写；
 *     列表是内层容器里的虚拟列表，一屏只有可见的几行（creator-center-web 包）。
 *   - YouTube 工作室：/channel/UC/videos、/channel/UC/comments 是 YouTube 自己用的「当前频道」占位地址（youtube.com/my_videos 跳转、Google 帮助中心链接）。
 *   - X：完整互动数在每条帖子的 [role=group] aria-label 里（「799 replies, 1457 reposts, 5581 likes, … views」），页面上显示的是截断的 1.4K。
 *   - Instagram：帖子宫格每格是链接，说明在图片 alt 里；登录页 /accounts/login/。
 *   - Meta Business Suite：未登录跳 /business/loginpage；收件箱里 Facebook / Instagram 评论与私信混在一起。
 */
export type ReadPageKind = 'login' | 'profile' | 'works' | 'comments';

/** 页面自己的数据接口（同源 / 本站子域 JSON），readers.ts 按 key 解析 */
export interface PlatformApiDef {
  key: string;
  url: string;
}

export interface PlatformReadHints {
  /** 已登录后台页面上才有的字样（通用字样认不出的界面靠它） */
  loggedIn?: string[];
  /** 登录页 / 未登录页面上的字样 */
  loggedOut?: string[];
  /** 列表已出现的字样（任一）：页面稳定后若还没出现再多等几秒 */
  ready?: Partial<Record<ReadPageKind, string[]>>;
  /** 列表是空的字样 */
  empty?: Partial<Record<ReadPageKind, string[]>>;
  /** 页面文字太长时从这里开始给模型看 */
  listStart?: Partial<Record<'works' | 'comments' | 'profile', string[]>>;
  /** 给模型的布局说明（数字顺序、图标含义） */
  hints?: Partial<Record<'works' | 'comments' | 'profile', string>>;
  /**
   * 列表每一行「标题在前、数字跟在后面」（布局说明里写明的）：核对某一行的数字时从这一行的标题开始看，
   * 不往前看 —— 标题前面紧挨着的是上一行的数字，模型把上一行的数挪到这一行时不能被当成核对通过。
   */
  numbersAfterTitle?: Partial<Record<'works', boolean>>;
  /** 页面自己的数据接口 */
  api?: Partial<Record<ReadPageKind, PlatformApiDef[]>>;
}

const BILI_ARCHIVES: PlatformApiDef = {
  key: 'bili.archives',
  url: 'https://member.bilibili.com/x/web/archives?status=is_pubing%2Cpubed%2Cnot_pubed&pn=1&ps=10&coop=1&interactive=1',
};
const BILI_NAV: PlatformApiDef = { key: 'bili.nav', url: 'https://api.bilibili.com/x/web-interface/nav' };
const BILI_NAVSTAT: PlatformApiDef = { key: 'bili.navstat', url: 'https://api.bilibili.com/x/web-interface/nav/stat' };

// i18n-ignore：平台页面上的原文字样与给模型的布局说明（模型可见内容），按原样匹配 / 原样给模型，不翻译
export const READ_HINTS: Readonly<Record<string, PlatformReadHints>> = {
  douyin: {
    hints: {
      works: '作品管理里每条作品依次是：封面上的视频时长（如 00:07）或图片张数（如 1张图）—— 这两样不是标题；然后才是标题 / 描述（没写描述的显示「无作品描述」，这时标题就照抄「无作品描述」）；「编辑作品 / 设置权限 / 作品置顶 / 分享 / 删除作品」是按钮；接着是发布时间（如 2026年01月01日 10:30）和状态（已发布 等）；最后是「播放 / 点赞 / 评论 / 分享 / 收藏」各自跟着一个数，没有数据的写「-」，这时留空。几条作品标题相同时每条都要列出，发布时间照抄各自那一行的。',
    },
  },
  xiaohongshu: {
    loggedIn: ['笔记管理', '发布笔记', '数据看板'],
    ready: { works: ['发布于'] },
    listStart: { works: ['笔记管理'] },
    hints: {
      works: '笔记管理里每篇笔记：标题，「发布于 2026年01月01日 10:30」这样的发布时间，状态（审核中 / 仅自己可见 等）写在标题附近；然后是 5 个只有图标、没有文字的数字，依次是 观看、评论、点赞、收藏、分享 —— plays=第 1 个，comments=第 2 个，likes=第 3 个，collects=第 4 个，shares=第 5 个。',
      profile: '创作者首页的账号卡片：昵称，粉丝数（粉丝）、关注数（关注）、获赞与收藏（likesTotal）。',
      comments: '小红书主站「通知 → 评论和@」：每条是 评论人昵称、「评论了你的笔记」之类的说明、评论内容、时间，右侧是笔记封面 / 标题；只收评论内容本身。',
    },
    api: { profile: [{ key: 'xhs.personal', url: 'https://creator.xiaohongshu.com/api/galaxy/creator/home/personal_info' }] },
    numbersAfterTitle: { works: true },
  },
  rednote: {
    hints: {
      works: '本人主页的笔记宫格：每格是笔记标题、作者昵称、爱心图标后面的点赞数（likes）；没有播放 / 评论数就留空。',
      profile: '本人主页头部：昵称、关注（following）、粉丝（followers）、获赞与收藏（likesTotal），英文界面是 Following / Followers / Likes & Collects。',
    },
    numbersAfterTitle: { works: true },
  },
  kuaishou: {
    loggedIn: ['作品管理', '发布作品', '我的首页'],
    hints: {
      works: '作品管理里每条视频：标题 / 描述、发布时间、状态；然后是 3 个只有图标、没有文字的数字，依次是 播放、评论、点赞 —— plays=第 1 个，comments=第 2 个，likes=第 3 个；数字为 0 时页面显示「-」，这时留空。1 万以上写作 1.2万。',
      comments: '评论管理页：左边是作品列表，右边是选中作品下的评论，每条是 评论人昵称、评论内容、时间（刚刚 / N分钟前 / N天前 这样的相对时间，照抄）；作品标题取左边选中的那条。',
      profile: '「我的首页 / 总览」：昵称、粉丝、关注、获赞、作品数。',
    },
    numbersAfterTitle: { works: true },
  },
  wxchannels: {
    loggedIn: ['发表视频', '视频号ID'],
    loggedOut: ['微信扫码登录'],
    hints: {
      works: '视频号助手内容列表每条：视频描述（当标题）、发表时间，可能带「仅自己可见」「已声明原创」等标记（status）；然后是 5 个只有图标、没有文字的数字，依次是 浏览、喜欢（爱心）、评论、转发、点赞（大拇指）—— plays=第 1 个，likes=第 2 个，comments=第 3 个，shares=第 4 个，collects 留空（第 5 个大拇指不是收藏）。1 万以上写作 1.2万。',
      profile: '首页账号卡片：昵称，「视频」后面的数字是作品数（worksCount），「关注者」后面的数字是粉丝数（followers），following 留空。',
      comments: '评论管理：左边是作品列表，右边是评论，每条是 评论人昵称、评论内容、时间。',
    },
    numbersAfterTitle: { works: true },
  },
  tiktok: {
    loggedIn: ['Key metrics', 'Recent posts', 'Latest comments'],
    ready: { works: ['Posts (Created on)', 'Privacy', 'Views'], comments: ['Manage and interact with comments'] },
    listStart: { works: ['Posts (Created on)'] },
    hints: {
      works: 'TikTok Studio「Posts」表格的列依次是：Posts (Created on)（标题 + 创建日期）、Privacy（可见范围）、Views（观看）、Likes（点赞）、Comments（评论）、Actions —— plays=Views，likes=Likes，comments=Comments；数字是 9,876 / 12K / 1.2M 这样的写法，照抄。',
      comments: 'TikTok Studio 评论页（Manage and interact with comments）：每条是 用户名、评论内容、时间，旁边是所在视频；Reply / Delete / Show more replies 是按钮不是评论。',
      profile: 'TikTok Studio 首页：昵称，Followers（粉丝）、Following（关注）、Likes（获赞）。',
    },
    numbersAfterTitle: { works: true },
  },
  bilibili: {
    hints: {
      works: '稿件管理每条稿件：标题、发布时间、状态；下面的数字多半只有图标没有文字，看不出是哪一项的就留空。',
      comments: '评论管理：每条是 评论人昵称、评论内容、时间，以及所在稿件标题。',
      profile: '创作中心首页：昵称、粉丝数、获赞数等。',
    },
    api: { login: [BILI_NAV], works: [BILI_ARCHIVES], profile: [BILI_NAV, BILI_NAVSTAT, BILI_ARCHIVES] },
    numbersAfterTitle: { works: true },
  },
  instagram: {
    loggedIn: ['Notifications', 'Messages', 'Professional dashboard', 'Edit profile', '通知', '编辑主页', 'الإشعارات', 'Pemberitahuan', 'Thông báo'],
    loggedOut: ["Don't have an account?", 'Don’t have an account?', 'Sign up for Instagram'],
    hints: {
      works: 'Instagram 本人主页：上方是 posts / followers / following；下面是帖子宫格，每格是一个链接，链接文字里有帖子说明（图片描述）和格子上显示的播放数（plays）；宫格上通常没有点赞 / 评论数（鼠标悬停才显示），没有就留空。title 照抄链接文字里帖子说明的开头。',
      profile: '本人主页头部：「N posts」（worksCount）「N followers」（followers）「N following」（following），数字可能是 47.3K 这样的缩写。',
      comments: 'Meta Business Suite 收件箱里 Facebook 评论、Instagram 评论和私信混在一起：只收评论（「commented on」/「评论了」或评论图标的），不收私信对话。',
    },
  },
  twitter: {
    loggedIn: ['Bookmarks', 'Communities', 'Edit profile', '书签', '编辑个人资料'],
    loggedOut: ['Log in or sign up', 'Don’t miss what’s happening', "Don't miss what's happening", 'New to X?'],
    hints: {
      works: 'X 本人主页的帖子列表：每条是 作者、时间（如 Oct 27 / 5h）、正文，然后一排图标数字依次是 回复、转帖、喜欢、浏览（页面显示的是 1.4K 这样截断的数）。页面文字最后附了每条帖子的完整计数行「帖子开头 ｜ N replies, N reposts, N likes, N bookmarks, N views」：优先照抄完整计数行里的数字。comments=replies，shares=reposts，likes=likes，collects=bookmarks，plays=views。title 照抄正文开头。',
      profile: '本人主页头部：「N posts」（worksCount）「N Following」（following）「N Followers」（followers）。',
    },
    numbersAfterTitle: { works: true },
  },
  facebook: {
    hints: {
      works: 'Meta Business Suite 已发布帖子表格：每行是帖子标题或开头文字、发布日期、状态，以及 Reach（覆盖人数）、Likes and reactions（心情 / 点赞）、Comments（评论）、Shares（分享）等列 —— likes=心情和点赞，comments=评论，shares=分享；plays 留空（覆盖人数不是播放量）。',
      comments: 'Meta Business Suite 收件箱里 Facebook 评论、Instagram 评论和私信混在一起：只收评论（「commented on」/「评论了」或评论图标的），不收私信对话。',
    },
    numbersAfterTitle: { works: true },
  },
  youtube: {
    ready: { works: ['Visibility', '公开范围', 'Views', '观看次数'] },
    hints: {
      works: 'YouTube 工作室「内容」表格每行：视频标题（下面是说明）、Visibility（公开范围）、Notices（提示）、Date（日期）、Views（观看次数）、Comments（评论）、Likes (vs. dislikes)（百分比下面是点赞数），可能还有预计收入 —— plays=Views，comments=Comments，likes=点赞数（不是百分比）。',
      comments: 'YouTube 工作室评论页：每条是 作者 @名称、时间（如 2 days ago）、评论内容，旁边是所在视频标题。',
      profile: '工作室首页「频道分析」卡片：当前订阅人数（Current subscribers / 当前订阅人数）= followers。',
    },
    numbersAfterTitle: { works: true },
  },
};
