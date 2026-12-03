/**
 * 链接下载 · 分享文案取地址、短链接识别、平台识别、作品页判定（全是假地址，不访问任何平台）。
 */
import { describe, expect, it } from 'vitest';
import { CREATOR_PLATFORMS } from '../../../../shared/creatorHub/platforms';
import { classifyWorkUrl, detectPlatform, extractUrls, isShortLink, safeFileName, tidyWorkTitle, workKey } from './shareLink';

describe('extractUrls', () => {
  it('从整段分享文案里取出地址，去掉粘在后面的中文与标点', () => {
    const text = '7.99 复制打开抖音，看看【小明的作品】周末露营 https://v.douyin.com/iAbC123/ 复制此链接，打开Dou音搜索，直接观看视频！';
    expect(extractUrls(text)).toEqual(['https://v.douyin.com/iAbC123/']);
    expect(extractUrls('看这个：https://www.xiaohongshu.com/explore/65aa00bb11cc22dd33ee44ff?xsec_token=AB1，好看！')).toEqual([
      'https://www.xiaohongshu.com/explore/65aa00bb11cc22dd33ee44ff?xsec_token=AB1',
    ]);
  });

  it('多个地址按出现顺序去重；全角字符先规整', () => {
    expect(extractUrls('a https://x.com/a b https://x.com/a c https://www.tiktok.com/@me/video/7300000000000000001')).toEqual([
      'https://x.com/a',
      'https://www.tiktok.com/@me/video/7300000000000000001',
    ]);
    expect(extractUrls('ｈｔｔｐｓ：／／v.douyin.com／abcd／')).toEqual(['https://v.douyin.com/abcd/']);
    expect(extractUrls('https://v.douyin.com/abcd/）')).toEqual(['https://v.douyin.com/abcd/']);
  });

  it('没有协议头的短链接也能认出来；不是地址的不算', () => {
    expect(extractUrls('复制 v.douyin.com/xyz123/ 打开')).toEqual(['https://v.douyin.com/xyz123/']);
    expect(extractUrls('没有链接的一段话')).toEqual([]);
    expect(extractUrls('javascript:alert(1) ftp://a.b/c')).toEqual([]);
  });

  it('只看前 4000 字', () => {
    expect(extractUrls(`${'字'.repeat(4100)} https://v.douyin.com/late/`)).toEqual([]);
  });
});

describe('isShortLink / detectPlatform', () => {
  it('各平台分享短链接', () => {
    for (const u of ['https://v.douyin.com/abc/', 'http://xhslink.com/a/b', 'https://v.kuaishou.com/x', 'https://vm.tiktok.com/ZM1/', 'https://www.tiktok.com/t/ZT8abc/']) {
      expect(isShortLink(u)).toBe(true);
    }
    expect(isShortLink('https://www.douyin.com/video/123456789')).toBe(false);
    expect(isShortLink('https://evil.example/v.douyin.com/abc')).toBe(false);
  });

  it('按域名认平台；冒充的域名不认', () => {
    expect(detectPlatform('https://www.douyin.com/video/1', CREATOR_PLATFORMS)).toBe('douyin');
    expect(detectPlatform('https://www.instagram.com/p/AbC/', CREATOR_PLATFORMS)).toBe('instagram');
    expect(detectPlatform('https://www.rednote.com/explore/abcd', CREATOR_PLATFORMS)).toBe('rednote');
    expect(detectPlatform('https://douyin.com.evil.example/video/1', CREATOR_PLATFORMS)).toBe('');
    expect(detectPlatform('https://notdouyin.com/video/1', CREATOR_PLATFORMS)).toBe('');
    expect(detectPlatform('not a url', CREATOR_PLATFORMS)).toBe('');
  });

  it('本机地址只在 E2E 平台清单里含回环域名时按第一段路径认', () => {
    expect(detectPlatform('http://127.0.0.1:9/douyin/work/abc', CREATOR_PLATFORMS)).toBe('');
    const e2e = CREATOR_PLATFORMS.map((d) => ({ id: d.id, domains: [...d.domains, '127.0.0.1'] }));
    expect(detectPlatform('http://127.0.0.1:9/douyin/work/abc', e2e)).toBe('douyin');
    expect(detectPlatform('http://127.0.0.1:9/nope/work/abc', e2e)).toBe('');
    // 回环域名不让每个平台都「认领」：真实域名照旧
    expect(detectPlatform('https://www.tiktok.com/@a/video/1234', e2e)).toBe('tiktok');
  });
});

describe('classifyWorkUrl', () => {
  it('作品页取 id、去跟踪参数', () => {
    expect(classifyWorkUrl('douyin', 'https://www.douyin.com/video/7300000000000000001?previous_page=app_code_link&share=1')).toEqual({
      ok: true, workId: '7300000000000000001', kind: 'video', url: 'https://www.douyin.com/video/7300000000000000001',
    });
    expect(classifyWorkUrl('douyin', 'https://www.douyin.com/user/self?modal_id=7300000000000000002')).toMatchObject({ ok: true, workId: '7300000000000000002', url: 'https://www.douyin.com/video/7300000000000000002' });
    expect(classifyWorkUrl('kuaishou', 'https://www.kuaishou.com/short-video/3xabcdefg?authorId=x')).toMatchObject({ ok: true, workId: '3xabcdefg', kind: 'video' });
    expect(classifyWorkUrl('tiktok', 'https://www.tiktok.com/@my.name/photo/7300000000000000003')).toMatchObject({ ok: true, kind: 'note' });
    expect(classifyWorkUrl('instagram', 'https://www.instagram.com/reel/CzAbCd123/?igsh=xyz')).toMatchObject({ ok: true, workId: 'CzAbCd123', kind: 'video', url: 'https://www.instagram.com/reel/CzAbCd123/' });
    expect(classifyWorkUrl('instagram', 'https://www.instagram.com/me_here/p/CzAbCd123/')).toMatchObject({ ok: true, kind: 'post' });
  });

  it('小红书保留 xsec_token（没有它网页版打不开），其余参数去掉', () => {
    const r = classifyWorkUrl('xiaohongshu', 'https://www.xiaohongshu.com/explore/65aa00bb11cc22dd33ee44ff?xsec_token=TOK&xsec_source=pc_share&utm=1');
    expect(r.ok).toBe(true);
    expect(r.url).toBe('https://www.xiaohongshu.com/explore/65aa00bb11cc22dd33ee44ff?xsec_token=TOK&xsec_source=pc_share');
  });

  it('主页、搜索页、后台页、坏地址都不是作品页', () => {
    expect(classifyWorkUrl('douyin', 'https://www.douyin.com/user/MS4wLjABAAAA')).toEqual({ ok: false, reason: 'not_work_page' });
    expect(classifyWorkUrl('douyin', 'https://www.douyin.com/search/露营')).toMatchObject({ ok: false });
    expect(classifyWorkUrl('douyin', 'https://www.douyin.com/user/self?modal_id=abc')).toMatchObject({ ok: false });
    expect(classifyWorkUrl('instagram', 'https://www.instagram.com/my.name/')).toMatchObject({ ok: false });
    expect(classifyWorkUrl('tiktok', 'javascript:alert(1)')).toEqual({ ok: false, reason: 'bad_url' });
    expect(classifyWorkUrl('tiktok', '')).toEqual({ ok: false, reason: 'bad_url' });
  });

  it('E2E 本机假作品页 /<平台>/work/<id>', () => {
    expect(classifyWorkUrl('douyin', 'http://127.0.0.1:4100/douyin/work/w1')).toMatchObject({ ok: true, workId: 'w1' });
    expect(classifyWorkUrl('douyin', 'http://127.0.0.1:4100/douyin/home')).toMatchObject({ ok: false });
  });
});

describe('workKey / safeFileName / tidyWorkTitle', () => {
  it('去重键、文件名、标题', () => {
    expect(workKey('douyin', { workId: '1', url: 'x' })).toBe('douyin:1');
    expect(workKey('douyin', { url: 'HTTPS://A/B' })).toBe('douyin:https://a/b');
    expect(safeFileName('a/b:c*d?"e<f>|g#h%')).toBe('a b c d e f g h');
    expect(safeFileName('...hidden')).toBe('hidden');
    expect(safeFileName('')).toBe('work');
    expect(safeFileName('长'.repeat(100), 10)).toHaveLength(10);
    expect(tidyWorkTitle('周末露营 - 抖音')).toBe('周末露营');
    expect(tidyWorkTitle('Camping day | TikTok')).toBe('Camping day');
    expect(tidyWorkTitle('  only  title ')).toBe('only title');
  });
});
