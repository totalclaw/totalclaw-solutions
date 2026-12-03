import { describe, expect, it } from 'vitest';
import {
  appearsIn, compactText, detectLogin, detectRisk, numberAppearsIn, parseCount, parseJsonLoose, verifyComments, verifyMonitorItems, verifyWorks,
} from './extract';
import type { PageCapture } from '../../../shared/creatorHub/types';

const page = (text: string, links: Array<[string, string]> = [], url = 'https://creator.douyin.com/creator-micro/content/manage'): PageCapture => ({ url, title: 't', text, links });

describe('parseCount', () => {
  it.each([
    ['1.2万', 12000], ['3.4w', 34000], ['1,234', 1234], ['12k', 12000], ['1.5M', 1500000], ['2亿', 200000000],
    ['播放 1.2万次', 12000], ['986', 986], ['', null], ['暂无', null], [42, 42],
  ])('%s → %s', (raw, want) => {
    expect(parseCount(raw)).toBe(want);
  });
  it('「12 min」里的 m 不当百万', () => {
    expect(parseCount('12 min')).toBe(12);
  });
});

describe('numberAppearsIn（数字回原文核对）', () => {
  const text = '播放 1.2万 点赞 1,234 评论 12万 分享 56';
  it('原文里有的数字通过', () => {
    expect(numberAppearsIn(text.replace(/(\d),(?=\d{3})/g, '$1'), '1.2万')).toBe(true);
    expect(numberAppearsIn(text.replace(/(\d),(?=\d{3})/g, '$1'), '1234')).toBe(true);
    expect(numberAppearsIn(text, '56')).toBe(true);
  });
  it('不许借长数字蒙混：12 不能借 1234 通过', () => {
    expect(numberAppearsIn('点赞 1234', '12')).toBe(false);
  });
  it('不带单位的 12 不能借「12万」通过（防止收成 12）', () => {
    expect(numberAppearsIn('评论 12万', '12')).toBe(false);
    expect(numberAppearsIn('评论 12万', '12万')).toBe(true);
  });
  it('模型编的数字不通过', () => {
    expect(numberAppearsIn(text, '9.9万')).toBe(false);
  });
});

describe('appearsIn / compactText', () => {
  it('忽略空白与标点差异', () => {
    const c = compactText('今天去露营了！  带上新帐篷，\n效果不错');
    expect(appearsIn(c, '今天去露营了，带上新帐篷')).toBe(true);
    expect(appearsIn(c, '明天去爬山')).toBe(false);
  });
  it('一个字的不算（太容易撞上）', () => {
    expect(appearsIn(compactText('好'), '好')).toBe(false);
  });
});

describe('detectRisk（遇到拦截就停）', () => {
  it('验证页地址', () => {
    expect(detectRisk({ url: 'https://www.douyin.com/captcha?x=1', text: '' })).toBe('url');
  });
  it('短页面上的验证 / 限频字样', () => {
    expect(detectRisk({ url: 'https://x.com/home', text: '请完成安全验证后继续访问' })).toBeTruthy();
    expect(detectRisk({ url: 'https://www.youtube.com/', text: 'Our systems have detected unusual traffic from your computer network.' })).toBeTruthy();
  });
  it('长正文里偶然出现的词不算（比如搜索结果标题）', () => {
    expect(detectRisk({ url: 'https://www.douyin.com/search/x', text: `${'普通视频标题 '.repeat(600)} 如何通过滑块验证` })).toBe('');
  });
  it('正常后台页不算', () => {
    expect(detectRisk({ url: 'https://creator.douyin.com/', text: '作品管理 数据中心 发布作品' })).toBe('');
  });
});

describe('detectLogin（只看页面，不读 Cookie）', () => {
  it('登录地址 → 未登录', () => {
    expect(detectLogin({ url: 'https://passport.douyin.com/login', text: '扫码登录' }).status).toBe('logged_out');
    expect(detectLogin({ url: 'https://x.com/i/flow/login', text: 'Sign in to X' }).status).toBe('logged_out');
  });
  it('后台字样 → 已登录', () => {
    expect(detectLogin({ url: 'https://creator.douyin.com/creator-micro/home', text: '首页 发布作品 作品管理 数据中心 退出登录' }).status).toBe('logged_in');
  });
  it('只有登录提示 → 未登录', () => {
    expect(detectLogin({ url: 'https://creator.xiaohongshu.com/', text: '手机号登录 获取验证码 扫码登录' }).status).toBe('logged_out');
  });
  it('看不出来 → 交给用户确认', () => {
    expect(detectLogin({ url: 'https://www.tiktok.com/tiktokstudio', text: '加载中 请稍候 欢迎来到这里看看' }).status).toBe('unknown');
    expect(detectLogin({ url: 'about:blank', text: '' }).status).toBe('unknown');
  });
});

describe('parseJsonLoose', () => {
  it('剥掉代码块与解释', () => {
    expect(parseJsonLoose('好的：\n```json\n{"items":[1]}\n```')).toEqual({ items: [1] });
    expect(() => parseJsonLoose('没有')).toThrow();
  });
});

describe('verifyWorks（模型输出逐项回原文核对）', () => {
  const text = [
    '作品管理',
    '周末露营装备清单 | 2026-11-30 发布 | 播放 1.2万 点赞 856 评论 37 分享 12',
    '新手做咖啡的三个误区 | 2026-11-28 发布 | 播放 3,456 点赞 120 评论 8',
  ].join('\n');
  const links: Array<[string, string]> = [['周末露营装备清单', 'https://www.douyin.com/video/111#c'], ['新手做咖啡', 'https://www.douyin.com/video/222']];

  it('标题对得上才收；数字对不上标未核实；链接只认清单', () => {
    const r = verifyWorks({ id: 'douyin' }, [
      { title: '周末露营装备清单', publishedAt: '2026-11-30', plays: '1.2万', likes: '856', comments: '37', shares: '12', url: 'https://www.douyin.com/video/111' },
      { title: '新手做咖啡的三个误区', plays: '3456', likes: '999', url: 'https://evil.example/x' },
      { title: '模型编出来的作品', plays: '10万' },
    ], page(text, links), 1000);
    expect(r.dropped).toBe(1);
    expect(r.items).toHaveLength(2);
    const [a, b] = r.items;
    expect(a.metrics).toEqual({ plays: 12000, likes: 856, comments: 37, shares: 12 });
    expect(a.url).toBe('https://www.douyin.com/video/111');
    expect(a.publishedAt).toBe('2026-11-30');
    expect(a.unverified).toEqual([]);
    expect(b.metrics.plays).toBe(3456);
    expect(b.metrics.likes).toBeNull();
    expect(b.unverified).toEqual(['likes']);
    expect(b.url).toBeUndefined();
  });

  it('同一作品重复给两次只留一条；非数组输入不炸', () => {
    const dup = { title: '周末露营装备清单', url: 'https://www.douyin.com/video/111' };
    expect(verifyWorks({ id: 'douyin' }, [dup, dup], page(text, links), 1).items).toHaveLength(1);
    expect(verifyWorks({ id: 'douyin' }, null, page(text), 1)).toEqual({ items: [], dropped: 0, droppedKeys: [], stats: { model: 0, titleMissing: 0, numbers: 0, numbersFailed: 0, samples: [] } });
  });

  it('同一条对不上原文的作品给两次只算丢弃一条；丢弃键与收下时的 id 同一算法', () => {
    const fake = { title: '模型编出来的作品', publishedAt: '2026-11-20', plays: '10万' };
    const r = verifyWorks({ id: 'douyin' }, [fake, { ...fake }, { title: '另一条编的' }], page(text, links), 1);
    expect(r.dropped).toBe(2);
    expect(r.droppedKeys).toHaveLength(2);
    expect(new Set(r.droppedKeys).size).toBe(2);
  });
});

describe('verifyComments', () => {
  const text = '小林同学 2小时前 这个帐篷在哪买的？求链接\n阿杰 昨天 拍得真好，下次出攻略吗';
  it('评论原文对不上就丢弃；作者对不上留空', () => {
    const r = verifyComments([
      { author: '小林同学', text: '这个帐篷在哪买的？求链接', time: '2小时前' },
      { author: '编的人', text: '拍得真好，下次出攻略吗' },
      { author: '阿杰', text: '模型改写过的评论内容' },
    ], page(text));
    expect(r.dropped).toBe(1);
    expect(r.items).toEqual([
      { author: '小林同学', text: '这个帐篷在哪买的？求链接', time: '2小时前' },
      { author: '', text: '拍得真好，下次出攻略吗' },
    ]);
  });
});

describe('verifyMonitorItems', () => {
  it('标题核对 + 指标数字核对 + 去重', () => {
    const text = '露营装备推荐 作者 山野君 1.1万 赞\n轻量化徒步 作者 阿木 532 赞';
    const r = verifyMonitorItems([
      { title: '露营装备推荐', author: '山野君', metric: '1.1万赞', url: 'https://www.douyin.com/video/9' },
      { title: '露营装备推荐', author: '山野君' },
      { title: '轻量化徒步', author: '阿木', metric: '999 赞' },
      { title: '不存在的标题' },
    ], page(text, [['露营装备推荐', 'https://www.douyin.com/video/9']]));
    expect(r.dropped).toBe(1);
    expect(r.items.map((x) => x.title)).toEqual(['露营装备推荐', '轻量化徒步']);
    expect(r.items[0]).toMatchObject({ metric: '1.1万赞', url: 'https://www.douyin.com/video/9', author: '山野君' });
    expect(r.items[1].metric).toBeUndefined();
  });
});

describe('审查回归：数字与原文核对不许误收', () => {
  it('数字不会被回溯截成前一位', () => {
    expect(parseCount('12views')).toBeNull();
    expect(parseCount('1.2Mviews')).toBeNull();
    expect(numberAppearsIn('观看 12views 共 1 条', '12views')).toBe(false);
  });
  it('千分位 / 空格分隔 / 日期 / 时间里的数字不算；带时间单位的不算', () => {
    expect(numberAppearsIn('收入 1,2 K', '1')).toBe(false);
    expect(numberAppearsIn('播放 1 234', '1')).toBe(false);
    expect(numberAppearsIn('发布于 2026-11-30', '11')).toBe(false);
    expect(numberAppearsIn('12:30 发布', '30')).toBe(false);
    expect(numberAppearsIn('5天前 发布', '5')).toBe(false);
    expect(numberAppearsIn('2 hours ago', '2')).toBe(false);
    expect(numberAppearsIn('点赞 5 评论 2', '5')).toBe(true);
  });
  it('只在这条作品自己那一段原文里核对数字（别的行的数字借不过来）', () => {
    const filler = '其他内容 '.repeat(150);
    const text = `甲作品 播放 100 点赞 20\n${filler}\n乙作品 播放 300 点赞 40`;
    const r = verifyWorks({ id: 'douyin' }, [{ title: '甲作品', plays: '300', likes: '20' }], page(text), 1);
    expect(r.items[0].metrics).toEqual({ plays: null, likes: 20 });
    expect(r.items[0].unverified).toEqual(['plays']);
  });
  it('长评论：两条拼起来 / 中间改写的都过不了', () => {
    const long1 = '这个帐篷我上周在山里用了两个晚上，防风效果很好，就是收纳的时候有点费劲，'.repeat(8);
    const long2 = '想问一下这个睡袋在零下的环境下保暖够不够，我打算元旦去雪山露营，'.repeat(8);
    const c = compactText(`${long1}\n路人甲 1小时前\n${long2}`);
    expect(appearsIn(c, long1)).toBe(true);
    expect(appearsIn(c, long1.slice(0, 200) + long2.slice(-200))).toBe(false);
    const rewritten = long1.slice(0, 150) + '被模型改写过的中间部分'.repeat(10) + long1.slice(-150);
    expect(appearsIn(c, rewritten)).toBe(false);
  });
  it('验证弹层盖在长页面上也要停', () => {
    expect(detectRisk({ url: 'https://www.douyin.com/search/x', text: `${'普通视频标题 '.repeat(600)} 请完成安全验证 拖动下方滑块完成拼图` })).toBeTruthy();
  });
});
