/**
 * 各平台读取：数字写法、登录判定、作品 / 资料 / 评论的整理与原文核对（夹具见 __fixtures__/platformPages.ts，结构出处写在那里）。
 * 模型用替身：照夹具里「老实整理」的结果回；页面接口（哔哩哔哩 / 小红书资料）走接口时模型一次都不该被调用。
 */
import { describe, expect, it, vi } from 'vitest';
import { CREATOR_PLATFORMS, withLocalBase, type CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../shared/creatorHub/types';
import { detectLogin, numberAppearsIn, parseCount, worksPrompt, profilePrompt } from './extract';
import {
  apiLogin, assertNotLoginPage, extractComments, extractProfile, extractWorks, hasApiData, loginVerdict, pageProblem, parseBiliArchives, promptOpts,
} from './readers';
import { takeStats } from './readDiag';
import * as F from './__fixtures__/platformPages';

const def = (id: string): CreatorPlatformDef => CREATOR_PLATFORMS.find((p) => p.id === id)!;
const core = (reply: unknown) => ({ llmJson: vi.fn(async (_module: string, _prompt: string) => reply) });
const NOW = Date.UTC(2026, 11, 3);

describe('数字写法（各平台、各界面语言）', () => {
  it.each([
    ['1.2万', 12000], ['1.2w', 12000], ['1.2萬', 12000], ['3.4亿', 340000000], ['2億', 200000000],
    ['3.4K', 3400], ['12K', 12000], ['1.1M', 1100000], ['1.2B', 1200000000],
    ['148208', 148208], ['1,234', 1234], ['1,234,567', 1234567],
    // 越南语 / 印尼语：点号千分位、逗号小数（单独一个「1.234」看不出是不是点号千分位的界面，见下面带页面的核对）
    ['1.234 lượt xem', 1234], ['12.345.678', 12345678], ['1,2 N', 1200], ['1,2 Tr', 1200000], ['3 triệu', 3000000],
    // 阿语界面：阿拉伯数字 + 阿语单位
    ['١٢٣', 123], ['١٫٢ ألف', 1200], ['٣ مليون', 3000000],
    // 马来语
    ['12 rb', 12000], ['1.5 juta', 1500000],
    ['-', null], ['—', null], ['', null],
    ['5581 likes', 5581], ['2583913 views', 2583913],
  ])('%s → %s', (raw, want) => {
    expect(parseCount(raw)).toBe(want);
  });

  it('同倍数的单位写法互认（1.2万 / 1.2w），不同倍数不认（1.2万 ≠ 12k）', () => {
    expect(numberAppearsIn('播放 1.2w', '1.2万')).toBe(true);
    expect(numberAppearsIn('播放 1.2万', '12k')).toBe(false);
  });
  it('点号千分位的页面也能核对（越南语界面的 1.234）', () => {
    expect(parseCount('1.234', true)).toBe(1234);
    expect(numberAppearsIn('Số lượt xem 1.234 Bình luận 37', '1.234')).toBe(true);
    expect(numberAppearsIn('Số lượt xem 1.234', '1234')).toBe(true);
    expect(numberAppearsIn('Số lượt xem 1.234', '234')).toBe(false);
  });
  it('阿语数字的页面也能核对', () => {
    expect(numberAppearsIn('المتابعين ١٢٫٣ ألف', '12.3 ألف')).toBe(true);
  });
  it('时间、日期里的数字仍然不算（不因为放宽写法而放过）', () => {
    expect(numberAppearsIn('3小时前 2026-11-30 20:15', '3')).toBe(false);
    expect(numberAppearsIn('发布于 2026年11月30日 20:15', '20')).toBe(false);
  });
});

describe('登录判定（平台专属字样）', () => {
  it.each(Object.entries(F.LOGIN_PAGES))('%s 登录页 → 未登录', (id, page) => {
    expect(loginVerdict(def(id), page).status).toBe('logged_out');
  });
  it.each(Object.entries(F.LOGGED_IN_HOMES))('%s 登录后的首页 → 已登录（以前通用字样认不出）', (id, page) => {
    expect(loginVerdict(def(id), page).status).toBe('logged_in');
  });
  it('不带平台字样时，X / Instagram 首页判断不了（回归对照：以前就是卡在这里）', () => {
    expect(detectLogin(F.LOGGED_IN_HOMES.twitter).status).toBe('unknown');
    expect(detectLogin(F.LOGGED_IN_HOMES.instagram).status).toBe('unknown');
  });
  it('哔哩哔哩以页面自己的账号接口为准', () => {
    expect(apiLogin(def('bilibili'), F.BILI_LOGGED_OUT.page)).toEqual({ status: 'logged_out' });
    expect(loginVerdict(def('bilibili'), F.BILI_LOGGED_OUT.page)).toMatchObject({ status: 'logged_out', reason: 'api' });
    expect(loginVerdict(def('bilibili'), F.BILI_HOME.page)).toMatchObject({ status: 'logged_in', reason: 'api' });
  });
  it('读作品时停在登录页：直接说「停在登录页」，不再报成「不是你本账号的页面」', () => {
    expect(() => assertNotLoginPage(def('kuaishou'), F.LOGIN_PAGES.kuaishou)).toThrow(/停在登录页/);
    expect(pageProblem(def('kuaishou'), F.LOGIN_PAGES.kuaishou, 'works')?.code).toBe('NOT_LOGGED_IN');
    expect(pageProblem(def('tiktok'), F.LOGIN_PAGES.tiktok, 'works')?.code).toBe('NOT_LOGGED_IN');
  });
});

describe('作品：各平台整理 + 原文核对', () => {
  it('小红书：5 个只有图标的数字按布局说明对上', async () => {
    const c = core(F.XHS_WORKS.model);
    const r = await extractWorks(c, def('xiaohongshu'), F.XHS_WORKS.page, NOW);
    expect(r.items).toHaveLength(2);
    expect(r.items[0].metrics).toEqual({ plays: 148208, comments: 37, likes: 856, collects: 120, shares: 12 });
    expect(r.items[1].status).toBe('仅自己可见');
    expect(r.items.every((w) => w.unverified.length === 0)).toBe(true);
    // 布局说明进了提示词
    expect(String(c.llmJson.mock.calls[0][1])).toContain('观看、评论、点赞、收藏、分享');
    expect(takeStats('xiaohongshu', 'works')).toMatchObject({ via: 'model', found: 2, kept: 2, numbersFailed: 0 });
  });

  it('快手：3 个图标数字，0 显示成「-」时留空', async () => {
    const r = await extractWorks(core(F.KS_WORKS.model), def('kuaishou'), F.KS_WORKS.page, NOW);
    expect(r.items.map((w) => w.metrics)).toEqual([{ plays: 12000, comments: 37, likes: 856 }, { plays: 3456, likes: 120 }]);
  });

  it('快手：模型把「-」当成 0 写回来，页面上没有这个 0，不采用', async () => {
    const model = { items: [{ ...F.KS_WORKS.model.items[1], comments: '0' }] };
    const r = await extractWorks(core(model), def('kuaishou'), F.KS_WORKS.page, NOW);
    expect(r.items[0].unverified).toEqual(['comments']);
    const stats = takeStats('kuaishou', 'works');
    expect(stats?.numbersFailed).toBe(1);
    expect(stats?.samples?.[0]).toMatchObject({ key: 'comments', model: '0' });
  });

  it('视频号：列表文字来自 shadow DOM 补读（接在正文后面），照样能核对', async () => {
    const r = await extractWorks(core(F.WX_WORKS.model), def('wxchannels'), F.WX_WORKS.page, NOW);
    expect(r.items).toHaveLength(2);
    expect(r.items[0].metrics).toEqual({ plays: 34000, likes: 1256, comments: 37, shares: 12 });
    expect(r.items[1].metrics.plays).toBe(9876);
  });

  it('哔哩哔哩：读页面自己的稿件接口，不调模型，数字直接取自接口', async () => {
    const c = core({ items: [] });
    const r = await extractWorks(c, def('bilibili'), F.BILI_WORKS.page, NOW);
    expect(c.llmJson).not.toHaveBeenCalled();
    expect(r.items).toHaveLength(2);
    expect(r.items[0]).toMatchObject({ title: '周末露营装备清单', url: 'https://www.bilibili.com/video/BV1xx411c7mD', metrics: { plays: 12034, likes: 856, comments: 37, shares: 12, collects: 120 } });
    expect(r.items[1].status).toBe('已退回');
    expect(takeStats('bilibili', 'works')).toMatchObject({ via: 'api', apiKey: 'bili.archives', kept: 2 });
  });

  it('哔哩哔哩：接口说没登录（-101）就退回读页面文字，并记下原因', async () => {
    const page: PageCapture = { ...F.BILI_WORKS.page, api: [{ key: 'bili.archives', url: 'x', status: 200, body: JSON.stringify({ code: -101, message: '账号未登录' }) }] };
    const c = core({ items: [] });
    await extractWorks(c, def('bilibili'), page, NOW);
    expect(c.llmJson).toHaveBeenCalledTimes(1);
    expect(takeStats('bilibili', 'works')?.apiNote).toMatch(/-101/);
  });

  it('parseBiliArchives：坏数据不炸，bvid 不合法就不拼链接', () => {
    expect(parseBiliArchives('bilibili', null, NOW)).toMatchObject({ items: [], code: -1 });
    const bad = { code: 0, data: { arc_audits: [{ Archive: { title: 'x 标题', bvid: '../../evil' }, stat: { view: -3 } }] } };
    const r = parseBiliArchives('bilibili', bad, NOW);
    expect(r.items[0].url).toBeUndefined();
    expect(r.items[0].metrics.plays).toBeUndefined();
  });

  it('TikTok：表头有文字，12K / 9,876 这样的写法照抄能核对', async () => {
    const r = await extractWorks(core(F.TIKTOK_WORKS.model), def('tiktok'), F.TIKTOK_WORKS.page, NOW);
    expect(r.items.map((w) => w.metrics)).toEqual([{ plays: 12000, likes: 856, comments: 37 }, { plays: 9876, likes: 120, comments: 8 }]);
    expect(r.items[0].url).toBe('https://www.tiktok.com/@xiaolin.camping/video/7440000000000000001');
  });

  it('YouTube 工作室：内容表格（外部 Chrome 全文）', async () => {
    const r = await extractWorks(core(F.YT_WORKS.model), def('youtube'), F.YT_WORKS.page, NOW);
    expect(r.items.map((w) => w.metrics)).toEqual([{ plays: 1234, comments: 37, likes: 56 }, { plays: 87, comments: 2, likes: 9 }]);
  });

  it('YouTube 越南语界面：点号千分位、逗号小数的数字', async () => {
    const r = await extractWorks(core(F.YT_WORKS_VI.model), def('youtube'), F.YT_WORKS_VI.page, NOW);
    expect(r.items.map((w) => w.metrics.plays)).toEqual([1234, 1200]);
  });

  it('Instagram：帖子说明只在宫格链接的图片 alt 里，按链接文字核对标题和播放数', async () => {
    const r = await extractWorks(core(F.IG_PROFILE_WORKS.model), def('instagram'), F.IG_PROFILE_WORKS.page, NOW);
    expect(r.items).toHaveLength(2);
    expect(r.items[0]).toMatchObject({ url: 'https://www.instagram.com/p/DAbCdEf1234/', metrics: { plays: 1234 } });
    expect(r.items[1].metrics.plays).toBe(987);
  });

  it('Instagram：链接里也没有的标题照样丢', async () => {
    const r = await extractWorks(core({ items: [{ title: 'A post that does not exist anywhere', plays: '1,234' }] }), def('instagram'), F.IG_PROFILE_WORKS.page, NOW);
    expect(r.items).toHaveLength(0);
    expect(takeStats('instagram', 'works')).toMatchObject({ found: 1, kept: 0, textMissing: 1 });
  });

  it('X：完整互动数在 aria 分组行里，和正文里截断的 1.4K 都认', async () => {
    const r = await extractWorks(core(F.X_PROFILE_WORKS.model), def('twitter'), F.X_PROFILE_WORKS.page, NOW);
    expect(r.items[0].metrics).toEqual({ plays: 2583913, likes: 5581, comments: 799, shares: 1457, collects: 2787 });
    const trunc = { items: [{ title: F.X_PROFILE_WORKS.model.items[0].title, likes: '5.5K', shares: '1.4K', plays: '2.5M' }] };
    const r2 = await extractWorks(core(trunc), def('twitter'), F.X_PROFILE_WORKS.page, NOW);
    expect(r2.items[0].metrics).toEqual({ likes: 5500, shares: 1400, plays: 2500000 });
  });

  it('Facebook：Business Suite 已发布帖子表', async () => {
    const r = await extractWorks(core(F.FB_WORKS.model), def('facebook'), F.FB_WORKS.page, NOW);
    expect(r.items[0].metrics).toEqual({ likes: 120, comments: 14, shares: 6 });
  });

  it('每个非抖音平台都有作品布局说明，提示词里带上', () => {
    for (const p of CREATOR_PLATFORMS.filter((x) => x.id !== 'douyin')) {
      expect(promptOpts(p, 'works').hint, p.id).toBeTruthy();
      expect(worksPrompt('X', { url: 'https://x', title: '', text: 'a', links: [] }, promptOpts(p, 'works'))).toContain('布局说明');
    }
  });
});

describe('资料：接口优先，其次页面文字', () => {
  it('哔哩哔哩：顶栏自己调的「我的信息」+「关注 / 粉丝」接口', async () => {
    const c = core({});
    const p = await extractProfile(c, def('bilibili'), F.BILI_HOME.page, NOW);
    expect(c.llmJson).not.toHaveBeenCalled();
    expect(p).toMatchObject({ nickname: '小林露营', metrics: { followers: 12034, following: 180, worksCount: 2 }, unverified: [] });
  });
  it('小红书：创作者首页自己调的账号信息接口', async () => {
    const c = core({});
    const p = await extractProfile(c, def('xiaohongshu'), F.XHS_HOME.page, NOW);
    expect(c.llmJson).not.toHaveBeenCalled();
    expect(p).toMatchObject({ nickname: '小林露营', metrics: { followers: 12034, following: 180, likesTotal: 34012 } });
  });
  it('小红书：接口没读到（406）就读页面文字，数字回原文核对', async () => {
    const page: PageCapture = { ...F.XHS_HOME.page, api: [{ key: 'xhs.personal', url: 'x', status: 406, body: '' }] };
    const c = core({ nickname: '小林露营', followers: '1.2万', following: '180', likesTotal: '3.4万', worksCount: '' });
    const p = await extractProfile(c, def('xiaohongshu'), page, NOW);
    expect(c.llmJson).toHaveBeenCalledTimes(1);
    expect(p.metrics).toEqual({ followers: 12000, following: 180, likesTotal: 34000 });
    expect(takeStats('xiaohongshu', 'profile')?.apiNote).toMatch(/406/);
  });
  it('视频号：首页「关注者」「视频」两个数', async () => {
    const p = await extractProfile(core(F.WX_HOME.model), def('wxchannels'), F.WX_HOME.page, NOW);
    expect(p.metrics).toEqual({ followers: 12000, worksCount: 26 });
    expect(String(profilePrompt('视频号', F.WX_HOME.page, promptOpts(def('wxchannels'), 'profile')))).toContain('关注者');
  });
  it('Instagram / X：英文头部「47.3K followers」「770 Following」', async () => {
    const ig = await extractProfile(core({ nickname: 'xiaolin.camping', followers: '47.3K', following: '180', worksCount: '12' }), def('instagram'), F.IG_PROFILE_WORKS.page, NOW);
    expect(ig.metrics).toEqual({ followers: 47300, following: 180, worksCount: 12 });
    const x = await extractProfile(core({ nickname: 'Xiao Lin', followers: '695.4K', following: '770', worksCount: '4,394' }), def('twitter'), F.X_PROFILE_WORKS.page, NOW);
    expect(x.metrics).toEqual({ followers: 695400, following: 770, worksCount: 4394 });
  });
});

describe('评论', () => {
  it('快手评论管理：相对时间照抄，评论原文核对', async () => {
    const r = await extractComments(core(F.KS_COMMENTS.model), def('kuaishou'), F.KS_COMMENTS.page);
    expect(r.items).toHaveLength(2);
    expect(r.items[0]).toMatchObject({ author: '小林同学', time: '3小时前', workTitle: '周末露营装备清单 #露营' });
    expect(takeStats('kuaishou', 'comments')).toMatchObject({ found: 2, kept: 2 });
  });
});

describe('平台地址与本机测试替身', () => {
  it('快手评论页是 /article/comment；YouTube 用「当前频道」占位地址', () => {
    expect(def('kuaishou').urls.comments).toBe('https://cp.kuaishou.com/article/comment');
    expect(def('youtube').urls.works).toBe('https://studio.youtube.com/channel/UC/videos');
    expect(def('youtube').urls.comments).toBe('https://studio.youtube.com/channel/UC/comments');
  });
  it('本机假页面（E2E）不读平台接口、不多等列表字样', () => {
    const local = withLocalBase(CREATOR_PLATFORMS, 'http://127.0.0.1:9');
    const bili = local.find((p) => p.id === 'bilibili')!;
    expect(bili.read?.api).toBeUndefined();
    expect(local.find((p) => p.id === 'tiktok')!.read?.ready).toBeUndefined();
    expect(local.find((p) => p.id === 'xiaohongshu')!.read?.hints?.works).toBeTruthy();
  });
});

describe('一行的数字不借下一行的', () => {
  const page: PageCapture = {
    url: 'https://creator.xiaohongshu.com/new/note-manager', title: '', links: [],
    text: '笔记管理\n周末露营装备清单 第1集\n发布于 2026年11月30日 20:15\n100\n1\n2\n3\n4\n周末露营装备清单 第2集\n发布于 2026年12月01日 20:15\n999\n9\n8\n7\n6',
  };
  it('第 1 条说播放 999（那是第 2 条的数）：不采用；按整个标题定位第 2 条', async () => {
    const model = { items: [{ title: '周末露营装备清单 第1集', plays: '999', comments: '1' }, { title: '周末露营装备清单 第2集', plays: '999' }] };
    const r = await extractWorks(core(model), def('xiaohongshu'), page, NOW);
    expect(r.items[0].unverified).toEqual(['plays']);
    expect(r.items[0].metrics.comments).toBe(1);
    expect(r.items[1].metrics.plays).toBe(999);
  });
});

describe('1.2.2 审查回归：页面数据接口回的错误码', () => {
  const blankBili = (status: number, body: unknown, key = 'bili.archives'): PageCapture => ({
    url: 'https://member.bilibili.com/platform/upload-manager/article', title: '', text: '加载中', links: [],
    api: [{ key, url: 'x', status, body: typeof body === 'string' ? body : JSON.stringify(body) }],
  });
  const blankXhs = (status: number, body: unknown): PageCapture => ({
    url: 'https://creator.xiaohongshu.com/new/home', title: '', text: '加载中', links: [],
    api: [{ key: 'xhs.personal', url: 'x', status, body: typeof body === 'string' ? body : JSON.stringify(body) }],
  });

  it.each([
    ['哔哩哔哩 -352 风控校验失败', blankBili(200, { code: -352, message: '-352', data: null })],
    ['哔哩哔哩 -412 请求被拦截', blankBili(200, { code: -412, message: '请求被拦截' })],
    ['HTTP 412', blankBili(412, '')],
    ['HTTP 429', blankBili(429, '')],
    ['小红书 success:false', blankXhs(200, { code: 300013, success: false, msg: '访问频次异常' })],
    ['小红书 HTTP 461 要验证', blankXhs(461, '')],
  ])('%s：和验证页一样当成平台拦截（停、进冷却），不退回读页面文字', (_name, page) => {
    const def = page.url.includes('bilibili') ? CREATOR_PLATFORMS.find((p) => p.id === 'bilibili')! : CREATOR_PLATFORMS.find((p) => p.id === 'xiaohongshu')!;
    expect(pageProblem(def, page, def.id === 'bilibili' ? 'works' : 'profile')?.code).toBe('PLATFORM_CHALLENGE');
  });

  it('只有成功的回包才算「接口读到了」：错误码回包不能顶替页面文字，空白页保护照旧', () => {
    expect(hasApiData(blankBili(200, { code: -352, data: null }))).toBe(false);
    expect(hasApiData(blankBili(200, { code: -101, message: '账号未登录' }))).toBe(false);
    expect(hasApiData(blankXhs(200, { code: -100, success: false, msg: '登录已过期' }))).toBe(false);
    expect(hasApiData(blankBili(200, 'not json'))).toBe(false);
    expect(hasApiData(F.BILI_WORKS.page)).toBe(true);
    expect(hasApiData(F.XHS_HOME.page)).toBe(true);
    // 没登录（-101 / 登录已过期）不是风控：空白页照样报「没加载出来」
    expect(pageProblem(def('bilibili'), blankBili(200, { code: -101, message: '账号未登录' }), 'works')?.code).toBe('EMPTY_PAGE');
    expect(pageProblem(def('xiaohongshu'), blankXhs(200, { code: -100, success: false, msg: '登录已过期' }), 'profile')?.code).toBe('EMPTY_PAGE');
    // 正常回包的空白页照旧能读
    expect(pageProblem(def('bilibili'), { ...F.BILI_WORKS.page, text: '加载中' }, 'works')).toBeNull();
  });
});
