/**
 * 链接下载 · 「只保存你本人的作品」核对。全是假昵称 / 假地址。
 */
import { describe, expect, it } from 'vitest';
import { distinctAccounts, handleOf, hasIdentity, sanitizeHints, verifyOwnWork, type AuthorHints, type OwnIdentity } from './ownWork';

const none: AuthorHints = { links: [], texts: [], meta: [] };
const id = (o: Partial<OwnIdentity>): OwnIdentity => ({ ownWorkUrls: [], ...o });

describe('handleOf / hasIdentity', () => {
  it('只认单段或 @ 开头的主页地址', () => {
    expect(handleOf('https://www.instagram.com/test.maker/')).toBe('test.maker');
    expect(handleOf('https://www.tiktok.com/@test_maker')).toBe('test_maker');
    expect(handleOf('https://www.tiktok.com/@test_maker/video/1')).toBe('test_maker');
    expect(handleOf('https://www.douyin.com/user/MS4wLjABAAAA')).toBe('');
    expect(handleOf('https://www.xiaohongshu.com/user/profile/5f00')).toBe('');
    expect(handleOf('not a url')).toBe('');
  });

  it('没有昵称、主页、作品列表时没有身份', () => {
    expect(hasIdentity(id({}))).toBe(false);
    expect(hasIdentity(id({ nickname: 'a' }))).toBe(false);
    expect(hasIdentity(id({ nickname: '测试号' }))).toBe(true);
    expect(hasIdentity(id({ profileUrl: 'https://www.instagram.com/test.maker/' }))).toBe(true);
    expect(hasIdentity(id({ profileUrl: 'https://www.douyin.com/user/MS4wLjABAAAA' }))).toBe(true);
    expect(hasIdentity(id({ profileUrl: 'https://www.douyin.com/' }))).toBe(false);
    expect(hasIdentity(id({ profileUrl: 'javascript:alert(1)' }))).toBe(false);
    expect(hasIdentity(id({ ownWorkUrls: ['https://www.douyin.com/video/1'] }))).toBe(true);
  });
});

describe('verifyOwnWork', () => {
  const page = 'https://www.douyin.com/video/7300000000000000001';

  it('没有身份 → 拒绝（no_identity）', () => {
    expect(verifyOwnWork({ pageUrl: page, hints: { ...none, texts: ['测试号'] }, identity: id({}) })).toEqual({ ok: false, reason: 'no_identity' });
  });

  it('作品在「本账号作品」列表里（地址或作品 id）→ works', () => {
    expect(verifyOwnWork({ pageUrl: `${page}?x=1`, hints: none, identity: id({ ownWorkUrls: [page] }) })).toMatchObject({ ok: true, proof: 'works' });
    expect(verifyOwnWork({ pageUrl: page, workId: '7300000000000000001', hints: none, identity: id({ ownWorkUrls: ['https://www.douyin.com/video/9'], ownWorkIds: ['7300000000000000001'] }) })).toMatchObject({ ok: true, proof: 'works' });
  });

  it('作者栏昵称就是你 → nickname；「昵称 @账号」这种也认', () => {
    const me = id({ nickname: '测试号小明' });
    expect(verifyOwnWork({ pageUrl: page, hints: { links: [['测试号小明', 'https://www.douyin.com/user/AAA']], texts: [], meta: [] }, identity: me })).toMatchObject({ ok: true, proof: 'nickname' });
    expect(verifyOwnWork({ pageUrl: page, hints: { ...none, texts: ['测试号小明 @xiaoming'] }, identity: me })).toMatchObject({ ok: true, proof: 'nickname' });
    expect(verifyOwnWork({ pageUrl: page, hints: { ...none, meta: ['测试号小明'] }, identity: me })).toMatchObject({ ok: true, proof: 'nickname' });
  });

  it('别人的作品：作者栏是别人 → 拒绝；昵称只是包含在更长的名字里也不算', () => {
    const me = id({ nickname: '测试号小明' });
    expect(verifyOwnWork({ pageUrl: page, hints: { links: [['别的作者', 'https://www.douyin.com/user/BBB']], texts: ['别的作者'], meta: [] }, identity: me })).toEqual({ ok: false, reason: 'not_own' });
    expect(verifyOwnWork({ pageUrl: page, hints: { ...none, texts: ['我是测试号小明的粉丝'] }, identity: me })).toEqual({ ok: false, reason: 'not_own' });
    // 两个字的昵称只认完全相同
    expect(verifyOwnWork({ pageUrl: page, hints: { ...none, texts: ['小明同学'] }, identity: id({ nickname: '小明' }) })).toEqual({ ok: false, reason: 'not_own' });
    expect(verifyOwnWork({ pageUrl: page, hints: { ...none, texts: ['小明'] }, identity: id({ nickname: '小明' }) })).toMatchObject({ ok: true });
  });

  it('作者栏指向不止一个账号（合拍 / 读串了）→ 只认作品列表，昵称再像也拒绝', () => {
    const hints: AuthorHints = {
      links: [['测试号小明', 'https://www.douyin.com/user/AAA'], ['别的作者', 'https://www.douyin.com/user/BBB']],
      texts: ['测试号小明'],
      meta: [],
    };
    expect(verifyOwnWork({ pageUrl: page, hints, identity: id({ nickname: '测试号小明' }) })).toEqual({ ok: false, reason: 'not_own' });
    expect(verifyOwnWork({ pageUrl: page, hints, identity: id({ nickname: '测试号小明', ownWorkUrls: [page] }) })).toMatchObject({ ok: true, proof: 'works' });
  });

  it('作者栏链接指向你的本人主页 → profile；同名账号在别的网站不算', () => {
    const me = id({ profileUrl: 'https://www.instagram.com/test.maker/' });
    const ig = 'https://www.instagram.com/p/CzAbCd123/';
    expect(verifyOwnWork({ pageUrl: ig, hints: { links: [['test.maker', 'https://www.instagram.com/test.maker/']], texts: [], meta: [] }, identity: me })).toMatchObject({ ok: true, proof: 'profile' });
    expect(verifyOwnWork({ pageUrl: ig, hints: { links: [['Test Maker', 'https://instagram.com/test.maker']], texts: [], meta: [] }, identity: me })).toMatchObject({ ok: true, proof: 'profile' });
    expect(verifyOwnWork({ pageUrl: ig, hints: { links: [['x', 'https://www.tiktok.com/@test.maker']], texts: [], meta: [] }, identity: me })).toEqual({ ok: false, reason: 'not_own' });
    expect(verifyOwnWork({ pageUrl: ig, hints: { links: [['other.maker', 'https://www.instagram.com/other.maker/']], texts: [], meta: [] }, identity: me })).toEqual({ ok: false, reason: 'not_own' });
  });

  it('只填了网站首页当主页：不拿来比', () => {
    const me = id({ nickname: '测试号小明', profileUrl: 'https://www.douyin.com/' });
    expect(verifyOwnWork({ pageUrl: page, hints: { links: [['首页', 'https://www.douyin.com']], texts: [], meta: [] }, identity: me })).toEqual({ ok: false, reason: 'not_own' });
  });

  it('按 id 的主页（/user/<id>）不会因为路径段相同就误认', () => {
    const me = id({ profileUrl: 'https://www.douyin.com/user/AAA' });
    expect(verifyOwnWork({ pageUrl: page, hints: { links: [['x', 'https://www.douyin.com/user/BBB']], texts: [], meta: [] }, identity: me })).toEqual({ ok: false, reason: 'not_own' });
    expect(verifyOwnWork({ pageUrl: page, hints: { links: [['x', 'https://www.douyin.com/user/AAA?from=1']], texts: [], meta: [] }, identity: me })).toMatchObject({ ok: true, proof: 'profile' });
  });
});

describe('distinctAccounts / sanitizeHints', () => {
  it('头像和名字两个链接指同一人算一个', () => {
    expect(distinctAccounts([['', 'https://www.douyin.com/user/AAA'], ['名字', 'https://douyin.com/user/AAA/']])).toBe(1);
    expect(distinctAccounts([['', 'https://www.douyin.com/user/AAA'], ['', 'https://www.douyin.com/user/BBB'], ['', 'bad']])).toBe(2);
  });

  it('只留 http(s) 链接与短文字，并限量', () => {
    const h = sanitizeHints({
      links: [['a', 'javascript:alert(1)'], ['b', 'https://x.com/b'], 'bad', ['c']],
      texts: Array.from({ length: 30 }, (_, i) => `t${i}`),
      meta: ['m'.repeat(500)],
    });
    expect(h.links).toEqual([['b', 'https://x.com/b']]);
    expect(h.texts).toHaveLength(12);
    expect(h.meta[0]).toHaveLength(120);
    expect(sanitizeHints(null)).toEqual({ links: [], texts: [], meta: [] });
  });
});
