import { describe, expect, it } from 'vitest';
import {
  appearsIn, compactText, detectLogin, detectRisk, isBlankMetric, labeledMetrics, mergeScreenWork, normalizeLines, numberAppearsIn, parseCount, parseJsonLoose,
  rowSlices, verifyComments, verifyMonitorItems, verifyProfile, verifyWorks,
} from './extract';
import type { CreatorWork, PageCapture } from '../../../shared/creatorHub/types';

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

describe('1.2.2 审查回归：一行的数字不借上一行的', () => {
  // 小红书笔记管理：标题、发布时间，然后 5 个只有图标的数字；模型把第 1 条的数字挪到第 2 条
  const xhs = page([
    '露营装备清单第一篇', '发布于 2026年11月01日 10:30', '8812', '45', '673', '120', '9',
    '周末徒步路线推荐', '发布于 2026年11月03日 09:00', '17', '2', '5', '1', '0',
  ].join('\n'), [], 'https://creator.xiaohongshu.com/new/note-manager');

  it('布局写明数字在标题后面（小红书）：上一行的数字挪过来一个都不认，这一行自己的照收', () => {
    const r = verifyWorks({ id: 'xiaohongshu' }, [
      { title: '露营装备清单第一篇', plays: '8812', comments: '45', likes: '673' },
      { title: '周末徒步路线推荐', plays: '8812', comments: '45', likes: '673', collects: '120' },
    ], xhs, 0);
    expect(r.items[0].metrics).toEqual({ plays: 8812, comments: 45, likes: 673 });
    expect(r.items[1].metrics).toEqual({ plays: null, comments: null, likes: null, collects: null });
    expect(r.items[1].unverified).toEqual(['plays', 'likes', 'comments', 'collects']);
    const own = verifyWorks({ id: 'xiaohongshu' }, [{ title: '露营装备清单第一篇' }, { title: '周末徒步路线推荐', plays: '17', comments: '2', likes: '5', collects: '1', shares: '0' }], xhs, 0);
    expect(own.items[1].metrics).toEqual({ plays: 17, comments: 2, likes: 5, collects: 1, shares: 0 });
  });

  it('布局没写明的平台（抖音）：往前看也不越过上一条标题（封面上的数在标题前面那种也不串行）', () => {
    const text = '播放 100\n甲作品\n播放 300\n乙作品\n播放 500\n丙作品';
    const r = verifyWorks({ id: 'douyin' }, [{ title: '甲作品' }, { title: '乙作品', plays: '100' }, { title: '丙作品', plays: '500' }], page(text), 0);
    expect(r.items[1].unverified).toEqual(['plays']);
    expect(r.items[2].metrics.plays).toBe(500);
  });

  it('抖音原来的写法照旧：一行里「播放 / 点赞 / 评论」跟在标题后面', () => {
    const text = '作品管理\n周末露营装备清单 | 2026-11-30 发布 | 播放 1.2万 点赞 856 评论 37\n新手做咖啡的三个误区 | 2026-11-28 发布 | 播放 3,456 点赞 120 评论 8';
    const r = verifyWorks({ id: 'douyin' }, [
      { title: '周末露营装备清单', plays: '1.2万', likes: '856', comments: '37' },
      { title: '新手做咖啡的三个误区', plays: '3456', likes: '120', comments: '8' },
    ], page(text), 0);
    expect(r.items.map((w) => w.unverified)).toEqual([[], []]);
    expect(r.items[1].metrics).toEqual({ plays: 3456, likes: 120, comments: 8 });
  });

  it('监控：数字不借下一条 / 上一条的（以前没有行边界）', () => {
    const next = verifyMonitorItems([{ title: '露营装备推荐', metric: '532 赞' }, { title: '轻量化徒步', metric: '532 赞' }], page('露营装备推荐 作者 山野君 1.1万 赞\n轻量化徒步 作者 阿木 532 赞'));
    expect(next.items[0].metric).toBeUndefined();
    expect(next.items[1].metric).toBe('532 赞');
    const prev = verifyMonitorItems([{ title: '露营装备推荐' }, { title: '轻量化徒步', metric: '1.1万赞' }], page('1.1万赞\n露营装备推荐\n532赞\n轻量化徒步'));
    expect(prev.items[1].metric).toBeUndefined();
  });
});

describe('1.2.2 审查回归：单位 / 时间单位被拆到下一格', () => {
  const cells = page('我的视频标题一\n播放\n12\n万\n点赞\n3\n万');
  it('「播放 ⏎ 12 ⏎ 万」：12 不收（那是 12 万），12万 收下存成 120000', () => {
    const bare = verifyWorks({ id: 'douyin' }, [{ title: '我的视频标题一', plays: '12', likes: '3' }], cells, 0);
    expect(bare.items[0].metrics).toEqual({ plays: null, likes: null });
    const unit = verifyWorks({ id: 'douyin' }, [{ title: '我的视频标题一', plays: '12万', likes: '3万' }], cells, 0);
    expect(unit.items[0].metrics).toEqual({ plays: 120000, likes: 30000 });
    expect(unit.items[0].unverified).toEqual([]);
  });
  it.each([
    ['5\n天前', '5'], ['3\n小时前', '3'], ['2\nhours ago', '2'], ['12\nK', '12'], ['12\nk views', '12'], ['1.2\n万', '1.2'],
    ['3.4\nw', '3.4'], ['12\n万次播放', '12'], ['12\t万', '12'], ['12\n\n万', '12'],
  ])('%j：%s 不当成独立的数', (text, v) => {
    expect(numberAppearsIn(normalizeLines(text), v)).toBe(false);
  });
  it('单位在下一格时带单位的写法认得出；下一格只是以「万 / 天」开头的标题不算单位', () => {
    expect(numberAppearsIn(normalizeLines('12\nK'), '12K')).toBe(true);
    expect(numberAppearsIn(normalizeLines('1.2\n万'), '1.2w')).toBe(true);
    expect(numberAppearsIn(normalizeLines('37\n万圣节露营'), '37')).toBe(true);
    expect(numberAppearsIn(normalizeLines('37\n天气真好'), '37')).toBe(true);
    expect(numberAppearsIn(normalizeLines('37\nNgày đăng'), '37')).toBe(true);
  });
});

describe('1.2.2 审查回归：点号千分位只在用点号作千分位的界面里认', () => {
  it('百分比 / 金额 / 版本号 / 中文页面上的评分不当千分位', () => {
    expect(numberAppearsIn('完播率 1.234%', '1234')).toBe(false);
    expect(numberAppearsIn('价格 ¥1.299', '1299')).toBe(false);
    expect(numberAppearsIn('v1.234', '1234')).toBe(false);
    expect(numberAppearsIn('评分 4.567', '4567')).toBe(false);
    expect(numberAppearsIn('Số lượt xem 1.234 ₫', '1234')).toBe(false);
    expect(numberAppearsIn('Tỷ lệ 1.234%', '1234')).toBe(false);
    expect(parseCount('1.234%')).not.toBe(1234);
    expect(parseCount('¥1.299')).not.toBe(1299);
    expect(parseCount('v1.234')).not.toBe(1234);
  });
  it('越南语 / 印尼语界面照旧认（1.234 = 一千二百三十四）；国内平台的页面一律不认', () => {
    expect(numberAppearsIn('Số lượt xem 1.234 Bình luận 37', '1.234')).toBe(true);
    expect(numberAppearsIn('Số lượt xem 1.234', '1234')).toBe(true);
    expect(parseCount('1.234 lượt xem')).toBe(1234);
    expect(parseCount('12.345.678')).toBe(12345678);
    const vi = verifyWorks({ id: 'youtube' }, [{ title: 'Cắm trại cuối tuần', plays: '1.234' }], page('Cắm trại cuối tuần\nCông khai\t1.234\t37', [], 'https://studio.youtube.com/channel/UC/videos'), 0);
    expect(vi.items[0].metrics.plays).toBe(1234);
    const cn = verifyWorks({ id: 'douyin' }, [{ title: '我的视频标题一', plays: '4567' }], page('我的视频标题一 评分 4.567'), 0);
    expect(cn.items[0].unverified).toEqual(['plays']);
  });
});

describe('1.2.9：平台没给数的作品不再标「未核实」，行里写着的数直接按原文读', () => {
  // 抖音作品管理页的真实排版（2026-12-07 实读）：名称一格、数值一格；没有数的作品每一项写「-」
  const row = (title: string, date: string, v: string[], status = '') => [
    '00:07', title, '编辑作品', '设置权限', '分享', '删除作品', date, ...(status ? [status] : []),
    '播放', v[0], '点赞', v[1], '评论', v[2], '分享', v[3], '收藏', v[4], '完播率', '21.85%', '2秒跳出率', '42.31%', '吸粉量', '0',
  ].join('\n');
  const text = [
    '内容管理', '作品 (3)',
    row('没有数据的那条视频', '2026年05月15日 19:36', ['-', '-', '-', '-', '-']),
    row('有数据的这条视频标题', '2025年05月16日 04:11', ['511', '9', '0', '0', '25'], '已发布'),
    row('第三条视频的标题在这', '2023年09月08日 21:11', ['3909', '115', '7', '0', '1.2万'], '已发布'),
  ].join('\n');

  it('页面写「-」、模型照抄「-」：留空，不算未核实，也不计入核对个数', () => {
    const r = verifyWorks({ id: 'douyin' }, [{ title: '没有数据的那条视频', publishedAt: '2026年05月15日 19:36', plays: '-', likes: '-', comments: '-', shares: '--', collects: '暂无' }], page(text), 0);
    expect(r.items[0].unverified).toEqual([]);
    expect(r.items[0].metrics).toEqual({});
    expect(r.stats.numbers).toBe(0);
    expect(r.stats.numbersFailed).toBe(0);
  });

  it('页面写「-」、模型自己写成 0（或把下一条的数挪过来）：同样留空，不收模型的数', () => {
    const r = verifyWorks({ id: 'douyin' }, [
      { title: '没有数据的那条视频', plays: '0', likes: '0', comments: '0', shares: '0', collects: '0' },
      { title: '有数据的这条视频标题', plays: '511', likes: '9', comments: '0', shares: '0', collects: '25' },
    ], page(text), 0);
    expect(r.items[0].metrics).toEqual({});
    expect(r.items[0].unverified).toEqual([]);
    expect(r.items[1].metrics).toEqual({ plays: 511, likes: 9, comments: 0, shares: 0, collects: 25 });
  });

  it('模型把两项写反 / 借了上一条的数：以这一行原文写着的为准', () => {
    const r = verifyWorks({ id: 'douyin' }, [
      { title: '有数据的这条视频标题', plays: '9', likes: '511', comments: '25', shares: '', collects: '0' },
      { title: '第三条视频的标题在这', plays: '511', likes: '9', comments: '7', shares: '0', collects: '1.2万' },
    ], page(text), 0);
    expect(r.items[0].metrics).toEqual({ plays: 511, likes: 9, comments: 0, shares: 0, collects: 25 });
    expect(r.items[1].metrics).toEqual({ plays: 3909, likes: 115, comments: 7, shares: 0, collects: 12000 });
    expect(r.items.flatMap((x) => x.unverified)).toEqual([]);
  });

  it('「分享」按钮后面是「删除作品」不当数据项；同一项第二次出现 = 下一行，不借', () => {
    const lines = normalizeLines(text);
    const [s] = rowSlices(lines, '有数据的这条视频标题');
    expect(labeledMetrics(s)).toEqual({ plays: { value: '511' }, likes: { value: '9' }, comments: { value: '0' }, shares: { value: '0' }, collects: { value: '25' } });
    // 这一行没有「收藏」：400 字窗口里下一行的「收藏」不能借过来
    const short = ['短的这一条标题', '播放', '12', '点赞', '3', '下一条的标题在这里', '播放', '99', '点赞', '8', '收藏', '77'].join('\n');
    const [one] = rowSlices(normalizeLines(short), '短的这一条标题');
    expect(labeledMetrics(one)).toEqual({ plays: { value: '12' }, likes: { value: '3' } });
  });

  it('同名标题（无作品描述）的几行：按发布时间认各自那一行，不互相借数', () => {
    const same = [
      row('无作品描述', '2025年05月30日 03:36', ['-', '-', '-', '-', '-']),
      row('无作品描述', '2025年05月16日 04:11', ['511', '9', '0', '0', '0'], '已发布'),
    ].join('\n');
    const r = verifyWorks({ id: 'douyin' }, [
      { title: '无作品描述', publishedAt: '2025年05月30日 03:36', plays: '511', likes: '9', comments: '0', shares: '0', collects: '0' },
      { title: '无作品描述', publishedAt: '2025年05月16日 04:11', plays: '511', likes: '9', comments: '0', shares: '0', collects: '0' },
    ], page(same), 0);
    expect(r.items).toHaveLength(2);
    expect(r.items[0].metrics).toEqual({});
    expect(r.items[0].unverified).toEqual([]);
    expect(r.items[1].metrics).toEqual({ plays: 511, likes: 9, comments: 0, shares: 0, collects: 0 });
  });

  it('同名标题超过 5 行：第 6、7 行也按发布时间认自己那一行，不借前面同名行的数', () => {
    const dates = ['2025年05月30日 03:36', '2025年05月16日 04:11', '2025年05月14日 05:45', '2025年05月13日 08:22', '2022年07月19日 07:22', '2021年09月03日 22:52', '2021年01月15日 02:41'];
    const many = dates.map((d, i) => row('无作品描述', d, i === 1 ? ['511', '9', '0', '0', '0'] : i === 6 ? ['8', '1', '0', '0', '0'] : ['-', '-', '-', '-', '-'], i === 1 ? '已发布' : '')).join('\n');
    const r = verifyWorks({ id: 'douyin' }, dates.map((d) => ({ title: '无作品描述', publishedAt: d, plays: '0', likes: '0', comments: '0', shares: '0', collects: '0' })), page(many), 0);
    expect(r.items).toHaveLength(7);
    expect(r.items.map((x) => x.metrics.plays)).toEqual([undefined, 511, undefined, undefined, undefined, undefined, 8]);
    expect(r.items.flatMap((x) => x.unverified)).toEqual([]);
  });

  it('标题全是标点（「？？？？」）：以前整条丢弃，现在按原样找到就收，数字照读；页面上没有的照旧丢弃', () => {
    const t2 = [row('？？？？', '2025年05月13日 02:02', ['270', '4', '1', '1', '1'], '已发布'), row('正常的一条视频标题', '2025年05月12日 10:00', ['5', '0', '0', '0', '0'])].join('\n');
    const r = verifyWorks({ id: 'douyin' }, [
      { title: '？？？？', publishedAt: '2025年05月13日 02:02', plays: '270', likes: '4', comments: '1', shares: '1', collects: '1' },
      { title: '！！！', publishedAt: '', plays: '5' },
    ], page(t2), 0);
    expect(r.items).toHaveLength(1);
    expect(r.items[0].metrics).toEqual({ plays: 270, likes: 4, comments: 1, shares: 1, collects: 1 });
    expect(r.dropped).toBe(1);
  });

  it('isBlankMetric：没有数字的都算占位；有数字的不算', () => {
    for (const v of ['-', '--', '—', '/', '暂无', '', ' ']) expect(isBlankMetric(v)).toBe(true);
    for (const v of ['0', '1.2万', '٣', '-1']) expect(isBlankMetric(v)).toBe(false);
  });

  it('账号资料同理：模型照抄的「-」不算未核实', () => {
    const p = verifyProfile('douyin', { nickname: '某某', followers: '376', following: '-', likesTotal: '129', worksCount: '--' }, page('某某 关注 - 粉丝 376 获赞 129'), 0);
    expect(p.unverified).toEqual([]);
    expect(p.metrics.followers).toBe(376);
  });
});

describe('1.2.9：标题收下了，那一行也要定位得到', () => {
  // 小红书笔记管理的排版（布局说明）：标题、发布于…、5 个只有图标的数字
  const note = (title: string, n: string[]) => [title, '发布于 2026年11月30日 20:15', ...n, '权限设置', '置顶', '编辑', '删除'].join('\n');

  it('标题在页面上分成两行、模型抄成一行：以前五个数字全判未核实，现在照收', () => {
    const text = ['笔记管理', note('可交互、可复用、高包容。\nAI动态工作流制作年度汇报网页', ['1234', '5', '67', '8', '9']), note('第二篇笔记的标题', ['10', '0', '1', '2', '3'])].join('\n');
    const r = verifyWorks({ id: 'xiaohongshu' }, [
      { title: '可交互、可复用、高包容。AI动态工作流制作年度汇报网页', plays: '1234', comments: '5', likes: '67', collects: '8', shares: '9' },
      { title: '第二篇笔记的标题', plays: '10', comments: '0', likes: '1', collects: '2', shares: '3' },
    ], page(text, [], 'https://creator.xiaohongshu.com/new/note-manager'), 0);
    expect(r.items.map((x) => x.unverified)).toEqual([[], []]);
    expect(r.items[0].metrics).toEqual({ plays: 1234, comments: 5, likes: 67, collects: 8, shares: 9 });
    expect(r.items[1].metrics).toEqual({ plays: 10, comments: 0, likes: 1, collects: 2, shares: 3 });
  });

  it('模型少抄了空格 / 竖线（标题仍按宽松比对收下）：数字照收', () => {
    const text = ['笔记管理', note('AI 工具 | 效率翻倍、亲测好用', ['88', '1', '2', '3', '4']), note('另一篇的标题在这里', ['7', '7', '7', '7', '7'])].join('\n');
    const r = verifyWorks({ id: 'xiaohongshu' }, [
      { title: 'AI工具效率翻倍、亲测好用', plays: '88', comments: '1', likes: '2', collects: '3', shares: '4' },
    ], page(text, [], 'https://creator.xiaohongshu.com/new/note-manager'), 0);
    expect(r.items[0].unverified).toEqual([]);
    expect(r.items[0].metrics.plays).toBe(88);
  });

  it('宽松定位不放松核对：别的行的数字照旧借不过来', () => {
    const text = ['笔记管理', note('上一篇笔记的标题哦', ['900', '90', '9', '99', '999']), note('这一篇 的标题\n分了行', ['1', '2', '3', '4', '5'])].join('\n');
    const r = verifyWorks({ id: 'xiaohongshu' }, [
      { title: '上一篇笔记的标题哦', plays: '900', comments: '90', likes: '9', collects: '99', shares: '999' },
      { title: '这一篇的标题分了行', plays: '900', comments: '2', likes: '3', collects: '4', shares: '999' },
    ], page(text, [], 'https://creator.xiaohongshu.com/new/note-manager'), 0);
    expect(r.items[1].unverified).toEqual(['plays', 'shares']);
    expect(r.items[1].metrics).toMatchObject({ comments: 2, likes: 3, collects: 4 });
  });

  it('太短的标题不做宽松定位（容易撞上别处的字）', () => {
    expect(rowSlices(normalizeLines('导航 a·b·c\n别的内容'), 'abc')).toEqual([]);
  });
});

describe('1.2.9：多屏合并时后一屏没核对上的不覆盖前一屏核对上的', () => {
  const w = (over: Partial<CreatorWork>): CreatorWork => ({ id: 'w1', platform: 'xiaohongshu', title: '标题', metrics: {}, raw: {}, unverified: [], fetchedAt: 1, ...over });
  it('前一屏核对上、后一屏未核实或没给：保留前一屏的数；后一屏核对上的以后一屏为准', () => {
    const prev = w({ metrics: { plays: 100, likes: 5, comments: null }, raw: { plays: '100', likes: '5' }, unverified: ['comments'], publishedAt: '发布于 2026年11月30日 20:15' });
    const next = w({ metrics: { plays: null, likes: 6, comments: 2 }, raw: { likes: '6', comments: '2' }, unverified: ['plays'], fetchedAt: 2 });
    const m = mergeScreenWork(prev, next);
    expect(m.metrics).toEqual({ plays: 100, likes: 6, comments: 2 });
    expect(m.raw).toEqual({ plays: '100', likes: '6', comments: '2' });
    expect(m.unverified).toEqual([]);
    expect(m.publishedAt).toBe('发布于 2026年11月30日 20:15');
    expect(m.fetchedAt).toBe(2);
  });
  it('两屏都没核对上的仍是未核实', () => {
    const m = mergeScreenWork(w({ metrics: { plays: null }, unverified: ['plays'] }), w({ metrics: { plays: null }, unverified: ['plays'] }));
    expect(m.unverified).toEqual(['plays']);
  });
});
