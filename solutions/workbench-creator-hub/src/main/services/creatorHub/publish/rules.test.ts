import { describe, expect, it } from 'vitest';
import {
  charCount, domesticCaption, runInput, effective, fieldsFor, normalizeMentions, normalizeTopics, pageUrl, rednoteWeight, routeFor, splitUrls,
  staggerTimes, truncateRednote, truncateUtf16, utf16Count, validate, validGroupUrl, xTruncate, xWeight, type PubContent,
} from './rules';

const NOW = Date.UTC(2026, 11, 2, 4, 0, 0);
const video = (over: Partial<PubContent> = {}): PubContent => ({ kind: 'video', title: '山野日记', body: '周末去山里走了走', topics: ['户外'], mentions: [], media: ['/m/a.mp4'], ...over });
const codes = (list: Array<{ code: string }>) => list.map((i) => i.code);

describe('计数', () => {
  it('X 加权：中日韩计 2、拉丁计 1、链接一律 23、表情计 2', () => {
    expect(xWeight('hello')).toBe(5);
    expect(xWeight('你好')).toBe(4);
    expect(xWeight('看 https://example.com/a/very/long/path?x=1')).toBe(2 + 1 + 23);
    expect(xWeight('👍🏽')).toBe(2);
    expect(xWeight('👨‍👩‍👧')).toBe(2);
  });
  it('海外小红书标题权重：英文半个、汉字一个', () => {
    expect(rednoteWeight('abcd')).toBe(2);
    expect(rednoteWeight('你好ab')).toBe(3);
    expect(truncateRednote('一二三四五六七八九十一二三四五六七八九十多', 20)).toHaveLength(20);
    expect(rednoteWeight(truncateRednote('a'.repeat(50), 20))).toBe(20);
  });
  it('UTF-16：表情算 2，截断不切开代理对', () => {
    expect(utf16Count('😀')).toBe(2);
    expect(charCount('😀')).toBe(1);
    expect(truncateUtf16('ab😀', 3)).toBe('ab');
  });
  it('链接切分', () => {
    expect(splitUrls('a https://x.com/b c').map((p) => p.url)).toEqual([false, true, false]);
  });
});

describe('X 智能保链截断', () => {
  it('超长时只截文字，链接整条保留，结果不超上限', () => {
    const url = 'https://example.com/some/really/long/link/that/should/survive';
    const text = `${'很长的中文内容'.repeat(30)} ${url}`;
    const out = xTruncate(text, 280);
    expect(xWeight(out)).toBeLessThanOrEqual(280);
    expect(out).toContain(url);
    expect(out).toContain('…');
  });
  it('链接在中间：放进正文的链接不重复', () => {
    const url = 'https://a.example/x';
    const out = xTruncate(`开头 ${url} ${'后面很长'.repeat(80)}`, 100);
    expect(out.split(url).length - 1).toBe(1);
    expect(xWeight(out)).toBeLessThanOrEqual(100);
  });
  it('不超上限原样返回', () => {
    expect(xTruncate('short', 280)).toBe('short');
  });
});

describe('话题与提及', () => {
  it('拆分、去 #、去重', () => {
    expect(normalizeTopics('#旅行 #旅行 户外,#徒步')).toEqual(['旅行', '户外', '徒步']);
    expect(normalizeTopics(['#a#b', 'c'])).toEqual(['a', 'b', 'c']);
    expect(normalizeMentions('@alice @bob alice')).toEqual(['alice', 'bob']);
  });
});

describe('各平台核对', () => {
  it('小红书标题超 20 字是错误；抖音超 30 只是提醒', () => {
    const long = video({ title: '这是一个超过二十个字的标题啊啊啊啊啊啊啊啊啊啊啊啊' });
    expect(validate('xiaohongshu', long, {}, { now: NOW }).find((i) => i.code === 'title_too_long')?.level).toBe('error');
    const longer = video({ title: '字'.repeat(31) });
    expect(validate('douyin', longer, {}, { now: NOW }).find((i) => i.code === 'title_too_long')?.level).toBe('warn');
  });
  it('海外小红书：标题 20 权重、正文 900 UTF-16、≤10 话题', () => {
    const c = video({ title: 'a'.repeat(40), body: 'x'.repeat(880), topics: Array.from({ length: 11 }, (_, i) => `t${i}`) });
    const got = codes(validate('rednote', c, {}, { now: NOW }));
    expect(got).toContain('body_too_long');
    expect(got).toContain('topics_too_many');
    expect(got).not.toContain('title_too_long');
    expect(codes(validate('rednote', video({ title: 'a'.repeat(41) }), {}, { now: NOW }))).toContain('title_too_long');
  });
  it('X：标准 280 / Premium 4000；最多 4 张图；GIF 只能单独发', () => {
    const text: PubContent = { kind: 'text', title: '', body: '字'.repeat(141), topics: [], mentions: [], media: [] };
    expect(codes(validate('twitter', text, {}, { now: NOW }))).toContain('body_too_long');
    expect(codes(validate('twitter', text, { premium: true }, { now: NOW }))).not.toContain('body_too_long');
    const imgs: PubContent = { ...text, kind: 'images', body: 'hi', media: ['/a.jpg', '/b.jpg', '/c.jpg', '/d.jpg', '/e.jpg'] };
    expect(codes(validate('twitter', imgs, {}, { now: NOW }))).toContain('media_too_many');
    expect(codes(validate('twitter', { ...imgs, media: ['/a.gif', '/b.jpg'] }, {}, { now: NOW }))).toContain('x_gif_alone');
    expect(codes(validate('twitter', { ...text, kind: 'video', body: 'gif', media: ['/a.gif'] }, {}, { now: NOW }))).toEqual([]);
  });
  it('Instagram 帖子类型与媒体：轮播 2–10、单图 1 张、Reels 要视频', () => {
    const imgs = (n: number): PubContent => ({ kind: 'images', title: '', body: 'b', topics: [], mentions: [], media: Array.from({ length: n }, (_, i) => `/p${i}.jpg`) });
    expect(codes(validate('instagram', imgs(1), { igKind: 'carousel' }, { now: NOW }))).toContain('ig_kind_media');
    expect(codes(validate('instagram', imgs(3), { igKind: 'carousel' }, { now: NOW }))).toEqual([]);
    expect(codes(validate('instagram', imgs(11), { igKind: 'carousel' }, { now: NOW }))).toContain('media_too_many');
    expect(codes(validate('instagram', imgs(2), { igKind: 'image' }, { now: NOW }))).toContain('ig_kind_media');
    expect(codes(validate('instagram', { ...imgs(2), media: ['/a.jpg', '/b.mp4'] }, { igKind: 'carousel' }, { now: NOW }))).toEqual([]);
    expect(codes(validate('instagram', { ...imgs(2), media: ['/a.jpg', '/b.mp4'] }, { igKind: 'image' }, { now: NOW }))).toContain('media_images_only');
  });
  it('B 站视频：分区、标签必填；转载要来源；平台定时只能 2 小时后到 15 天内', () => {
    const c = video({ topics: [] });
    const got = codes(validate('bilibili', c, {}, { now: NOW }));
    expect(got).toEqual(expect.arrayContaining(['bili_tid_required', 'bili_tags_required']));
    const ok = video({ topics: ['日常'] });
    expect(codes(validate('bilibili', ok, { tid: 21 }, { now: NOW }))).toEqual([]);
    expect(codes(validate('bilibili', ok, { tid: 21, copyright: 'repost' }, { now: NOW }))).toContain('bili_source_required');
    expect(codes(validate('bilibili', ok, { tid: 21, biliScheduleAt: NOW + 3_600_000 }, { now: NOW }))).toContain('bili_schedule_range');
    expect(codes(validate('bilibili', ok, { tid: 21, biliScheduleAt: NOW + 3 * 3_600_000 }, { now: NOW }))).toEqual([]);
    expect(codes(validate('bilibili', ok, { tid: 21, tags: ['一二三四五六七八九十一二三四五六七八九十一'] }, { now: NOW }))).toContain('bili_tag_long');
    // 图文动态不要分区 / 标题
    expect(codes(validate('bilibili', { kind: 'text', title: '', body: '今天', topics: [], mentions: [], media: [] }, {}, { now: NOW }))).toEqual([]);
  });
  it('YouTube：标题 ≤100、儿童向必须选、标签总长 ≤500、Shorts 不能首映', () => {
    const c = video({ title: 'x'.repeat(101) });
    const got = codes(validate('youtube', c, {}, { now: NOW }));
    expect(got).toEqual(expect.arrayContaining(['title_too_long', 'yt_kids_required']));
    expect(codes(validate('youtube', video(), { madeForKids: false }, { now: NOW }))).toEqual([]);
    expect(codes(validate('youtube', video({ topics: Array.from({ length: 30 }, (_, i) => `tag-number-${i}-long-enough`) }), { madeForKids: false }, { now: NOW }))).toContain('yt_tags_long');
    expect(codes(validate('youtube', video(), { madeForKids: false, ytKind: 'short', visibility: 'premiere' }, { now: NOW }))).toContain('yt_premiere_short');
  });
  it('不支持的内容类型直接拦下（TikTok 只有视频、视频号没有图集）', () => {
    expect(codes(validate('tiktok', { ...video(), kind: 'images', media: ['/a.jpg'] }, {}, { now: NOW }))).toEqual(['kind_unsupported']);
    expect(codes(validate('wxchannels', { ...video(), kind: 'text', media: [] }, {}, { now: NOW }))).toEqual(['kind_unsupported']);
  });
  it('Facebook：群组要合法链接；快拍一个媒体；非个人动态设可见范围只提醒', () => {
    const text: PubContent = { kind: 'text', title: '', body: 'hi', topics: [], mentions: [], media: [] };
    expect(codes(validate('facebook', text, { fbTarget: 'group', groupUrl: 'https://evil.com/groups/x' }, { now: NOW }))).toContain('fb_group_url');
    expect(codes(validate('facebook', text, { fbTarget: 'group', groupUrl: 'https://www.facebook.com/groups/12345' }, { now: NOW }))).toEqual([]);
    expect(codes(validate('facebook', text, { fbTarget: 'story' }, { now: NOW }))).toContain('fb_story_media');
    expect(validate('facebook', text, { fbTarget: 'page', visibility: 'friends' }, { now: NOW })[0]?.level).toBe('warn');
    expect(validGroupUrl('https://facebook.com/groups/a/')).toBe(true);
  });
  it('视频号短标题超 16 字提醒（会截断）；排期时间在过去是错误', () => {
    expect(codes(validate('wxchannels', video({ title: '一二三四五六七八九十一二三四五六七' }), {}, { now: NOW }))).toContain('short_title_cut');
    expect(effective('wxchannels', video({ title: '一二三四五六七八九十一二三四五六七' })).shortTitle).toHaveLength(16);
    expect(codes(validate('douyin', video(), {}, { now: NOW, at: NOW - 3_600_000 }))).toContain('schedule_past');
  });
});

describe('生效内容与路线', () => {
  it('话题写进正文末尾；B 站 / YouTube 进单独的标签栏', () => {
    expect(effective('douyin', video()).caption).toBe('周末去山里走了走\n#户外');
    const b = effective('bilibili', video());
    expect(b.caption).toBe('周末去山里走了走');
    expect(b.tags).toEqual(['户外']);
  });
  it('YouTube Shorts 自动补 #Shorts：标题放得下放标题，放不下放描述', () => {
    expect(effective('youtube', video(), { ytKind: 'short' }).title).toBe('山野日记 #Shorts');
    const long = effective('youtube', video({ title: 'x'.repeat(95) }), { ytKind: 'short' });
    expect(long.title).toBe('x'.repeat(95));
    expect(long.caption.endsWith('#Shorts')).toBe(true);
    expect(effective('youtube', video({ title: 'a #shorts' }), { ytKind: 'short' }).title).toBe('a #shorts');
  });
  it('平台覆盖优先于共用内容', () => {
    expect(effective('twitter', video(), { body: '只发 X 的版本' }).caption).toBe('只发 X 的版本 #户外');
  });
  it('路线：国内视频走宿主发布任务；存草稿 / 图集改为打开上传页；IG 只有 Reels 走 Meta；FB 主页视频走 Meta', () => {
    expect(routeFor('douyin', 'video')).toBe('publishRun');
    expect(routeFor('douyin', 'video', {}, 'draft')).toBe('manual');
    expect(routeFor('douyin', 'images')).toBe('manual');
    expect(routeFor('instagram', 'video', { igKind: 'reel' })).toBe('meta');
    expect(routeFor('instagram', 'video', { igKind: 'story' })).toBe('manual');
    expect(routeFor('facebook', 'video', { fbTarget: 'group' })).toBe('manual');
    expect(routeFor('youtube', 'video')).toBe('youtube');
    expect(routeFor('bilibili', 'video')).toBe('manual');
  });
  it('逐项清单：宿主发布任务自动填视频 / 标题 / 正文；其余字段要你自己填；首评标在发布之后', () => {
    const f = fieldsFor('douyin', video(), { visibility: 'friends', allowSave: false });
    expect(f.find((x) => x.key === 'media')?.auto).toBe(true);
    expect(f.find((x) => x.key === 'body')?.auto).toBe(true);
    expect(f.find((x) => x.key === 'visibility')).toMatchObject({ value: 'friends', auto: false });
    expect(f.find((x) => x.key === 'allowSave')?.value).toBe('false');
    const y = fieldsFor('youtube', video({ coverWide: '/c/w.jpg' }), { firstComment: '谢谢观看', madeForKids: false });
    expect(y.find((x) => x.key === 'media')?.auto).toBe(true);
    expect(y.find((x) => x.key === 'title')?.auto).toBe(false);
    expect(y.find((x) => x.key === 'thumbnail')?.value).toBe('/c/w.jpg');
    expect(y.find((x) => x.key === 'firstComment')).toMatchObject({ after: true });
    // X 正文由官方发帖链接带入
    expect(fieldsFor('twitter', { kind: 'text', title: '', body: 'hi', topics: [], mentions: [], media: [] }).find((x) => x.key === 'body')?.auto).toBe(true);
  });
  it('国内平台发布任务的正文：第一行是标题，不重复', () => {
    expect(domesticCaption(video())).toBe('山野日记\n周末去山里走了走');
    expect(domesticCaption(video({ body: '山野日记\n正文' }))).toBe('山野日记\n正文');
    expect(domesticCaption(video({ body: '' }))).toBe('山野日记');
  });
  it('页面地址：E2E 本机地址下全部换成假页面；X 带官方发帖参数', () => {
    const def = { id: 'twitter' as const, urls: { upload: 'https://x.com/compose/post' } as any };
    expect(pageUrl(def, 'intent', { text: 'a b' })).toBe('https://x.com/intent/post?text=a%20b');
    const local = { id: 'twitter' as const, urls: { upload: 'http://127.0.0.1:9000/twitter/upload' } as any };
    expect(pageUrl(local, 'intent', { text: 'x' })).toBe('http://127.0.0.1:9000/twitter/publish-intent?text=x');
    expect(pageUrl({ id: 'bilibili', urls: { upload: 'http://localhost:1/bilibili/upload' } as any }, 'dynamic')).toBe('http://localhost:1/bilibili/publish-dynamic');
  });
});

describe('宿主发布任务入参', () => {
  it('第一行标题、@ 跟正文、话题另给；平台覆盖优先', () => {
    expect(runInput('douyin', video({ mentions: ['小明'] }))).toEqual({ caption: '山野日记\n周末去山里走了走\n@小明', topics: '#户外' });
    expect(runInput('kuaishou', video(), { body: '快手版' }).caption).toBe('山野日记\n快手版');
  });
});

describe('错峰', () => {
  it('每个平台顺延 N 分钟', () => {
    expect(staggerTimes(NOW, ['douyin', 'kuaishou', 'bilibili'], 10)).toEqual({ douyin: NOW, kuaishou: NOW + 600_000, bilibili: NOW + 1_200_000 });
    expect(staggerTimes(NOW, ['douyin', 'kuaishou'], -5)).toEqual({ douyin: NOW, kuaishou: NOW });
  });
});
