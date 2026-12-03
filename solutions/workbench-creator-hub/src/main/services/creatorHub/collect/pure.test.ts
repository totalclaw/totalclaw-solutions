/**
 * 关键词采集 / 监控 / 弹幕 · 纯函数：搜索地址（平台自带筛选参数）、日期与时间点、分享文案、多屏增量、筛选、弹幕排序。
 * 全部假数据，不访问任何平台。
 */
import { describe, expect, it } from 'vitest';
import { CREATOR_PLATFORMS, withLocalBase, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { ScreenDelta, chunkText, mergePages } from './delta';
import { collectPasses, danmakuPasses, matchesAllWords, monitorPasses, normalizeDanmakuFilters, normalizeMonitorFilters, sortDanmaku, splitWords } from './filters';
import {
  classifyTarget, cleanShareUrl, detectKind, extractUrls, fmtVideoTime, handleToProfile, isShortLink, parseLooseDate, parseShareText, parseVideoTime, platformOfUrl,
} from './parse';
import { buildSearchUrl, filterCaps, hashtagOf, kindSupported, xQuery, youtubeSp } from './searchUrls';
import type { SearchOptions } from './types';

const def = (id: CreatorPlatformId) => CREATOR_PLATFORMS.find((p) => p.id === id)!;
const NOW = new Date(2026, 11, 2, 12, 0, 0).getTime();
const O = (o: Partial<SearchOptions> = {}): SearchOptions => ({ sort: 'default', period: 'any', kind: 'any', minLikes: 0, ...o });
const q = (url: string) => new URL(url).searchParams;

describe('搜索地址：只用平台搜索页自己认的参数', () => {
  it('抖音：最多点赞 / 最新 + 发布时间', () => {
    const u = buildSearchUrl(def('douyin'), '露营 装备', O({ sort: 'likes', period: 'week' }), NOW);
    expect(u.startsWith('https://www.douyin.com/search/')).toBe(true);
    expect(decodeURIComponent(new URL(u).pathname)).toContain('露营 装备');
    expect(q(u).get('sort_type')).toBe('1');
    expect(q(u).get('publish_time')).toBe('7');
    expect(q(buildSearchUrl(def('douyin'), 'a', O({ sort: 'latest' }), NOW)).get('sort_type')).toBe('2');
    expect(q(buildSearchUrl(def('douyin'), 'a', O(), NOW)).get('sort_type')).toBeNull();
  });

  it('B 站：只看视频走 /video，排序与时间戳区间', () => {
    const u = buildSearchUrl(def('bilibili'), '剪辑', O({ kind: 'video', sort: 'latest', period: 'day' }), NOW);
    const x = new URL(u);
    expect(x.pathname).toBe('/video');
    expect(x.searchParams.get('order')).toBe('pubdate');
    const end = Number(x.searchParams.get('pubtime_end_s'));
    expect(end - Number(x.searchParams.get('pubtime_begin_s'))).toBe(86_400);
    expect(end).toBe(Math.floor(NOW / 1000));
    // 图集在 B 站没有：不硬凑
    expect(buildSearchUrl(def('bilibili'), '剪辑', O({ kind: 'images' }), NOW)).toBe('');
  });

  it('X：f=live/top + 算子；你自己写过的同类算子不重复加；#话题原样带过去', () => {
    const u = buildSearchUrl(def('twitter'), '#AI', O({ sort: 'likes', period: 'week', kind: 'video', minLikes: 500 }), NOW);
    expect(q(u).get('f')).toBe('top');
    expect(q(u).get('q')).toBe('#AI since:2026-11-25 filter:videos min_faves:500');
    expect(xQuery('cats min_faves:10 since:2026-01-01', O({ period: 'day', minLikes: 99 }), NOW)).toBe('cats min_faves:10 since:2026-01-01');
    expect(q(buildSearchUrl(def('twitter'), 'x', O(), NOW)).get('f')).toBeNull();
  });

  it('YouTube：sp 编码（排序、上传时间、类型、时长）', () => {
    expect(youtubeSp(O())).toBe('');
    // 只按上传日期排序：08 02
    expect(youtubeSp(O({ sort: 'latest' }))).toBe('CAI=');
    // 本周 + 视频：12 04 08 03 10 01
    expect(youtubeSp(O({ period: 'week', kind: 'video' }))).toBe('EgQIAxAB');
    // 短视频：12 02 18 01
    expect(youtubeSp(O({ ytDuration: 'short' }))).toBe('EgIYAQ==');
    const u = buildSearchUrl(def('youtube'), 'vlog', O({ sort: 'likes' }), NOW);
    expect(q(u).get('search_query')).toBe('vlog');
    expect(q(u).get('sp')).toBe('CAM=');
  });

  it('Instagram 走话题页；Facebook / TikTok 按类型换路径', () => {
    expect(buildSearchUrl(def('instagram'), '#Travel Photo!', O(), NOW)).toBe('https://www.instagram.com/explore/tags/TravelPhoto/');
    expect(hashtagOf('＃咖啡 拉花')).toBe('咖啡拉花');
    expect(new URL(buildSearchUrl(def('facebook'), 'x', O({ kind: 'video' }), NOW)).pathname).toBe('/search/videos');
    expect(new URL(buildSearchUrl(def('facebook'), 'x', O({ kind: 'images' }), NOW)).pathname).toBe('/search/photos');
    expect(new URL(buildSearchUrl(def('tiktok'), 'x', O({ kind: 'video' }), NOW)).pathname).toBe('/search/video');
  });

  it('视频号没有网页版公开搜索；快手不支持图集', () => {
    expect(filterCaps('wxchannels')).toBeNull();
    expect(buildSearchUrl(def('wxchannels'), 'x', O(), NOW)).toBe('');
    expect(kindSupported('kuaishou', 'images')).toBe(false);
    expect(kindSupported('xiaohongshu', 'images')).toBe(true);
  });

  it('E2E 假页面：地址仍从平台定义派生', () => {
    const local = withLocalBase(CREATOR_PLATFORMS, 'http://127.0.0.1:9999').find((p) => p.id === 'douyin')!;
    const u = buildSearchUrl(local, '咖啡', O({ sort: 'latest' }), NOW);
    expect(u.startsWith('http://127.0.0.1:9999/douyin/search?')).toBe(true);
    expect(q(u).get('q')).toBe('咖啡');
    expect(q(u).get('sort_type')).toBe('2');
  });
});

describe('日期 / 时间点解析', () => {
  const day = (ts: number | null) => (ts === null ? null : new Date(ts).toISOString().slice(0, 10));
  it('相对时间、中文与英文日期、没写年份落在未来算去年', () => {
    expect(parseLooseDate('3天前', NOW)).toBe(NOW - 3 * 86_400_000);
    expect(parseLooseDate('2 days ago', NOW)).toBe(NOW - 2 * 86_400_000);
    expect(parseLooseDate('5h', NOW)).toBe(NOW - 5 * 3_600_000);
    expect(parseLooseDate('昨天 18:20', NOW)).toBe(NOW - 86_400_000);
    expect(new Date(parseLooseDate('2026年11月30日', NOW)!).getDate()).toBe(30);
    expect(new Date(parseLooseDate('12-25', NOW)!).getFullYear()).toBe(2025);
    expect(new Date(parseLooseDate('11-30', NOW)!).getFullYear()).toBe(2026);
    expect(new Date(parseLooseDate('Nov 30, 2025', NOW)!).getFullYear()).toBe(2025);
    expect(new Date(parseLooseDate('30 Nov', NOW)!).getMonth()).toBe(10);
    expect(parseLooseDate('播放 1.2万', NOW)).toBeNull();
    expect(day(parseLooseDate('', NOW))).toBeNull();
  });
  it('视频内时间点', () => {
    expect(parseVideoTime('01:23')).toBe(83);
    expect(parseVideoTime('1:02:03')).toBe(3723);
    expect(parseVideoTime('1:75')).toBeNull();
    expect(parseVideoTime('昨天')).toBeNull();
    expect(fmtVideoTime(83)).toBe('01:23');
    expect(fmtVideoTime(3723)).toBe('1:02:03');
    expect(fmtVideoTime(null)).toBe('');
  });
});

describe('分享文案 / 短链 / 主页识别', () => {
  it('从分享文案里抠链接、去跟踪参数（小红书 xsec_token 保留）', () => {
    const text = '7.99 复制打开抖音，看看【某某的作品】好物分享 https://v.douyin.com/iAbCdEf/ 0@5.com :8pm';
    expect(extractUrls(text)).toEqual(['https://v.douyin.com/iAbCdEf/']);
    expect(isShortLink('https://v.douyin.com/iAbCdEf/')).toBe(true);
    expect(isShortLink('https://www.douyin.com/user/abc')).toBe(false);
    expect(cleanShareUrl('https://www.xiaohongshu.com/user/profile/u1?xsec_token=T&xsec_source=pc&utm_source=x#c')).toBe('https://www.xiaohongshu.com/user/profile/u1?xsec_token=T');
    expect(parseShareText(def('douyin'), text)).toEqual({ url: 'https://v.douyin.com/iAbCdEf/', short: true });
    expect(parseShareText(def('bilibili'), '看这个 https://space.bilibili.com/123?spm_id_from=333')).toEqual({ url: 'https://space.bilibili.com/123', short: false });
  });
  it('按域名认平台；本机地址不认', () => {
    expect(platformOfUrl(CREATOR_PLATFORMS, 'https://www.tiktok.com/@abc')).toBe('tiktok');
    expect(platformOfUrl(CREATOR_PLATFORMS, 'https://m.youtube.com/@abc')).toBe('youtube');
    expect(platformOfUrl(CREATOR_PLATFORMS, 'http://127.0.0.1:1234/douyin/user')).toBe('');
    expect(platformOfUrl(CREATOR_PLATFORMS, 'https://evil-douyin.com/')).toBe('');
  });
  it('单条作品 → 能推出主页的推出来', () => {
    expect(classifyTarget('tiktok', 'https://www.tiktok.com/@cook/video/123')).toEqual({ kind: 'work', profile: 'https://www.tiktok.com/@cook' });
    expect(classifyTarget('twitter', 'https://x.com/jack/status/20')).toEqual({ kind: 'work', profile: 'https://x.com/jack' });
    expect(classifyTarget('douyin', 'https://www.douyin.com/video/7300')).toEqual({ kind: 'work' });
    expect(classifyTarget('douyin', 'https://www.douyin.com/user/MS4w')).toEqual({ kind: 'profile' });
    expect(classifyTarget('facebook', 'https://www.facebook.com/somepage/videos/')).toEqual({ kind: 'profile' });
    expect(classifyTarget('facebook', 'https://www.facebook.com/somepage/videos/123')).toEqual({ kind: 'work' });
    expect(classifyTarget('youtube', 'https://www.youtube.com/@chan/videos')).toEqual({ kind: 'profile' });
  });
  it('@用户名直达主页（只在支持的平台）', () => {
    expect(handleToProfile(def('instagram'), '@nat.geo')).toBe('https://www.instagram.com/nat.geo/');
    expect(handleToProfile(def('twitter'), '@jack')).toBe('https://x.com/jack');
    expect(handleToProfile(def('twitter'), '@this.is.too.long.name')).toBe('');
    expect(handleToProfile(def('douyin'), '@abc')).toBe('');
  });
  it('类型：先看链接路径，再看附近字样，看不出就 unknown', () => {
    expect(detectKind('douyin', 'https://www.douyin.com/note/1', '')).toBe('images');
    expect(detectKind('douyin', 'https://www.douyin.com/video/1', '')).toBe('video');
    expect(detectKind('xiaohongshu', 'https://www.xiaohongshu.com/explore/1', '图文 收藏 3')).toBe('images');
    expect(detectKind('kuaishou', undefined, '标题 03:21 点赞 9')).toBe('video');
    expect(detectKind('kuaishou', undefined, '标题 点赞 9')).toBe('unknown');
  });
});

describe('多屏增量', () => {
  it('只交新出现的块；短行跟着新标题保留；没有新内容 blocks=0', () => {
    const d = new ScreenDelta();
    const s1 = d.feed({ url: 'u', title: 't', text: '搜索结果\n第一条视频标题很长\n1.2万\n第二条视频标题很长\n88', links: [['a', 'https://x/1']] });
    expect(s1.blocks).toBe(2);
    expect(s1.page.text).toContain('搜索结果');
    const s2 = d.feed({ url: 'u', title: 't', text: '搜索结果\n第一条视频标题很长\n1.2万\n第二条视频标题很长\n88\n第三条视频标题很长\n1.2万', links: [['a', 'https://x/1'], ['b', 'https://x/3']] });
    expect(s2.blocks).toBe(1);
    // 新块前面紧挨着的短行（这里是上一条的「88」）一起带上，时长 / 时间点常排在标题前面
    expect(s2.page.text).toBe('88\n第三条视频标题很长\n1.2万');
    expect(s2.page.links).toEqual([['b', 'https://x/3']]);
    const s3 = d.feed({ url: 'u', title: 't', text: '第三条视频标题很长\n1.2万', links: [] });
    expect(s3.blocks).toBe(0);
  });
  it('超长按行切；合并几屏', () => {
    expect(chunkText('aaaa\nbbbb\ncccc', 9)).toEqual(['aaaa\nbbbb', 'cccc']);
    const m = mergePages([{ url: 'u', title: 't', text: 'a', links: [['1', 'h1']] }, { url: 'u2', title: 't', text: 'b', links: [['1', 'h1'], ['2', 'h2']] }]);
    expect(m.text).toBe('a\nb');
    expect(m.links.length).toBe(2);
  });
});

describe('筛选', () => {
  const caps = filterCaps('xiaohongshu')!;
  const tw = filterCaps('twitter')!;
  it('本地筛：核实不了的数字按严格处理（不拿模型的数凑）', () => {
    const it = { title: 't', likes: null, kind: 'unknown' as const };
    expect(collectPasses(it, { period: 'any', kind: 'any', minLikes: 100 }, caps, NOW)).toBe('likes');
    expect(collectPasses({ ...it, likes: 99 }, { period: 'any', kind: 'any', minLikes: 100 }, caps, NOW)).toBe('likes');
    expect(collectPasses({ ...it, likes: 100 }, { period: 'any', kind: 'any', minLikes: 100 }, caps, NOW)).toBeNull();
    expect(collectPasses({ ...it, likes: 100 }, { period: 'week', kind: 'any', minLikes: 0 }, caps, NOW)).toBe('date');
    expect(collectPasses({ ...it, publishedAt: '3天前' }, { period: 'week', kind: 'any', minLikes: 0 }, caps, NOW)).toBeNull();
    expect(collectPasses({ ...it, publishedAt: '2026-10-01' }, { period: 'week', kind: 'any', minLikes: 0 }, caps, NOW)).toBe('date');
    expect(collectPasses(it, { period: 'any', kind: 'images', minLikes: 0 }, caps, NOW)).toBe('kind');
  });
  it('网址已筛过的：核实不了不二次拦，核实过且不符合才拦', () => {
    const it = { title: 't', likes: null, kind: 'unknown' as const };
    expect(collectPasses(it, { period: 'week', kind: 'video', minLikes: 100 }, tw, NOW)).toBeNull();
    expect(collectPasses({ ...it, likes: 3 }, { period: 'any', kind: 'any', minLikes: 100 }, tw, NOW)).toBe('likes');
    expect(collectPasses({ ...it, kind: 'images' }, { period: 'any', kind: 'video', minLikes: 0 }, tw, NOW)).toBe('kind');
  });
  it('监控附加筛选', () => {
    const f = normalizeMonitorFilters({ minLikes: '1000', days: 7, include: '咖啡，拉花', exclude: ['广告'], media: 'video', perRunCap: 5000, junk: 1 });
    expect(f).toEqual({ minLikes: 1000, days: 7, include: ['咖啡', '拉花'], exclude: ['广告'], media: 'video', perRunCap: 1000 });
    const base = { title: '咖啡拉花教程', likes: 2000, kind: 'video' as const, publishedAt: '2天前' };
    expect(monitorPasses(base, f, NOW)).toBeNull();
    expect(monitorPasses({ ...base, title: '咖啡拉花 广告' }, f, NOW)).toBe('exclude');
    expect(monitorPasses({ ...base, title: '奶茶' }, f, NOW)).toBe('include');
    expect(monitorPasses({ ...base, likes: null }, f, NOW)).toBe('likes');
    expect(monitorPasses({ ...base, publishedAt: '' }, f, NOW)).toBe('date');
    expect(monitorPasses({ ...base, kind: 'images' }, f, NOW)).toBe('kind');
    expect(monitorPasses(base, {}, NOW)).toBeNull();
    expect(splitWords('a, a、b\nc')).toEqual(['a', 'b', 'c']);
  });
  it('弹幕筛选与排序', () => {
    const f = normalizeDanmakuFilters({ fromSec: 10, toSec: 5, minLen: 2, maxLen: 1, include: '好', perRunCap: 0 });
    expect(f).toEqual({ perRunCap: 300, totalCap: 3000, fromSec: 10, minLen: 2, include: ['好'] });
    expect(danmakuPasses({ text: '好看', videoSec: 12 }, f)).toBeNull();
    expect(danmakuPasses({ text: '好看', videoSec: 3 }, f)).toBe('time');
    expect(danmakuPasses({ text: '好看', videoSec: null }, f)).toBe('time');
    expect(danmakuPasses({ text: '好', videoSec: 12 }, f)).toBe('length');
    expect(danmakuPasses({ text: '不错', videoSec: 12 }, f)).toBe('include');
    const sorted = sortDanmaku([
      { videoSec: null, at: 1, videoTitle: 'A' }, { videoSec: 30, at: 2, videoTitle: 'A' }, { videoSec: 5, at: 3, videoTitle: 'A' }, { videoSec: 5, at: 0, videoTitle: 'A' },
    ]);
    expect(sorted.map((x) => `${x.videoSec}:${x.at}`)).toEqual(['5:0', '5:3', '30:2', 'null:1']);
  });
  it('记录多词筛选（-词 排除）', () => {
    expect(matchesAllWords('咖啡 拉花 教程 by Tom', '咖啡 tom')).toBe(true);
    expect(matchesAllWords('咖啡 拉花 教程', '咖啡 -教程')).toBe(false);
    expect(matchesAllWords('x', '')).toBe(true);
  });
});
