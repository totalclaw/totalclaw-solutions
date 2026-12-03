import { describe, expect, it } from 'vitest';
import {
  accountKey, accountList, accountsOf, browserProfileOf, isDefaultAccountId, isExtraAccountId, newAccountIds, normalizeAccounts,
  platformOfAccountId, profileKey,
} from './accounts';

describe('账号 id 与浏览器档案名', () => {
  it('默认账号 id = 平台 id；后加账号 = <平台>-<6 位>', () => {
    expect(isDefaultAccountId('douyin')).toBe(true);
    expect(isDefaultAccountId('douyin-a1b2c3')).toBe(false);
    expect(isExtraAccountId('douyin-a1b2c3')).toBe(true);
    expect(isExtraAccountId('douyin-a1b2c3', 'kuaishou')).toBe(false);
    expect(isExtraAccountId('weibo-a1b2c3')).toBe(false);
    expect(isExtraAccountId('douyin-main')).toBe(false);
    expect(isExtraAccountId('douyin-A1B2C3')).toBe(false);
    expect(platformOfAccountId('xiaohongshu-zz9900')).toBe('xiaohongshu');
    expect(platformOfAccountId('douyin')).toBe('douyin');
    expect(platformOfAccountId('nope')).toBeNull();
  });

  it('新账号的档案名符合宿主规则（小写字母数字 / - / _，≤40），同平台两个账号不会同名', () => {
    const a = newAccountIds('xiaohongshu', 'k3X9a2');
    const b = newAccountIds('xiaohongshu', 'p0q1r2');
    expect(a).toEqual({ id: 'xiaohongshu-k3x9a2', browserProfile: 'ch-xiaohongshu-k3x9a2' });
    expect(profileKey(a.browserProfile)).toBe(a.browserProfile);
    expect(a.browserProfile.length).toBeLessThanOrEqual(40);
    expect(a.browserProfile).not.toBe(b.browserProfile);
    expect(isExtraAccountId(a.id, 'xiaohongshu')).toBe(true);
  });

  it('一条数据归哪个账号：带 accountId 的归它，没带的归平台默认账号', () => {
    expect(accountKey({ platform: 'douyin' })).toBe('douyin');
    expect(accountKey({ platform: 'douyin', accountId: 'douyin-a1b2c3' })).toBe('douyin-a1b2c3');
  });
});

describe('旧数据迁移（normalizeAccounts）', () => {
  // 1.1.0 的 state.json：{ 平台: 账号 }，每个平台只有一个账号，用默认浏览器分区
  const OLD = {
    douyin: { platform: 'douyin', status: 'logged_in', confirmedBy: 'page', checkedAt: 100, note: '已在创作者后台页面看到登录后的内容' },
    instagram: { platform: 'instagram', status: 'logged_out', profileUrl: 'https://www.instagram.com/demo/' },
    xiaohongshu: { platform: 'xiaohongshu', status: 'logged_in', mainStatus: 'logged_in' },
  };

  it('每个平台原来的账号原样成为它的默认账号：id = 平台 id、不带浏览器档案（默认分区，登录照旧可用）', () => {
    const acc = normalizeAccounts(OLD);
    expect(Object.keys(acc).sort()).toEqual(['douyin', 'instagram', 'xiaohongshu']);
    expect(acc.douyin).toMatchObject({ id: 'douyin', platform: 'douyin', status: 'logged_in', confirmedBy: 'page', checkedAt: 100 });
    expect(acc.douyin.browserProfile).toBeUndefined();
    expect(browserProfileOf(acc.douyin)).toBe('');
    expect(acc.instagram.profileUrl).toBe('https://www.instagram.com/demo/');
    expect(acc.xiaohongshu.mainStatus).toBe('logged_in');
  });

  it('幂等：迁移过的再整理一遍结果不变', () => {
    const once = normalizeAccounts(OLD);
    expect(normalizeAccounts(JSON.parse(JSON.stringify(once)))).toEqual(once);
  });

  it('默认账号永远用默认分区：存了档案名也去掉', () => {
    const acc = normalizeAccounts({ douyin: { platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-a1b2c3' } });
    expect(acc.douyin.browserProfile).toBeUndefined();
  });

  it('后加的账号没有自己的档案 / id 不合法 / 两个账号同一个档案 —— 不收（不让它落到默认分区和别的账号共用登录）', () => {
    const acc = normalizeAccounts({
      douyin: { platform: 'douyin', status: 'logged_in' },
      'douyin-a1b2c3': { platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-a1b2c3', createdAt: 5 },
      'douyin-noprof': { platform: 'douyin', status: 'logged_in' },
      'douyin-x1y2z3': { platform: 'douyin', status: 'logged_in' },
      'douyin-d4e5f6': { platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-a1b2c3' },
      'weibo-a1b2c3': { platform: 'weibo', status: 'logged_in', browserProfile: 'ch-weibo-a1b2c3' },
      junk: 'x',
    });
    expect(Object.keys(acc).sort()).toEqual(['douyin', 'douyin-a1b2c3']);
    expect(acc['douyin-a1b2c3']).toMatchObject({ id: 'douyin-a1b2c3', platform: 'douyin', browserProfile: 'ch-douyin-a1b2c3' });
  });

  it('状态不认识的按「未检测」', () => {
    expect(normalizeAccounts({ douyin: { platform: 'douyin', status: 'weird' } }).douyin.status).toBe('unknown');
  });
});

describe('按平台列账号', () => {
  const acc = normalizeAccounts({
    'douyin-zzzzzz': { platform: 'douyin', status: 'unknown', browserProfile: 'ch-douyin-zzzzzz', createdAt: 20 },
    'douyin-aaaaaa': { platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-aaaaaa', createdAt: 10 },
    douyin: { platform: 'douyin', status: 'logged_in' },
    kuaishou: { platform: 'kuaishou', status: 'logged_out' },
  });
  it('默认账号在前，其余按添加时间', () => {
    expect(accountsOf(acc, 'douyin').map((a) => a.id)).toEqual(['douyin', 'douyin-aaaaaa', 'douyin-zzzzzz']);
    expect(accountList(acc, ['kuaishou', 'douyin']).map((a) => a.id)).toEqual(['kuaishou', 'douyin', 'douyin-aaaaaa', 'douyin-zzzzzz']);
  });
  it('withDefault：默认账号没有记录也给一个占位（旧版本每个平台一张卡）', () => {
    expect(accountsOf(acc, 'bilibili')).toEqual([]);
    expect(accountsOf(acc, 'bilibili', true)).toEqual([{ id: 'bilibili', platform: 'bilibili', status: 'unknown' }]);
  });
  it('同平台两个账号的浏览器档案不同，默认账号用默认分区', () => {
    const profs = accountsOf(acc, 'douyin').map(browserProfileOf);
    expect(profs).toEqual(['', 'ch-douyin-aaaaaa', 'ch-douyin-zzzzzz']);
    expect(new Set(profs).size).toBe(profs.length);
  });
});
