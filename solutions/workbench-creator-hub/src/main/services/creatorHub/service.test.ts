import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreatorHubService, MONITOR_HOURLY_CAP, MONITOR_MANUAL_GAP_MIN, READ_GAP_SEC, type HubDeps } from './service';
import type { PageCapture } from '../../../shared/creatorHub/types';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/data/${rel}`,
  };
}

const WORKS_PAGE: PageCapture = {
  url: 'https://creator.douyin.com/creator-micro/content/manage',
  title: '作品管理',
  text: '作品管理\n周末露营装备清单 2026-11-30 播放 1.2万 点赞 856 评论 37\n新手做咖啡的三个误区 2026-11-28 播放 3456 点赞 120 评论 8',
  links: [['周末露营装备清单', 'https://www.douyin.com/video/111']],
};
const COMMENTS_PAGE: PageCapture = {
  url: 'https://creator.douyin.com/creator-micro/interactive/comment',
  title: '评论管理',
  text: '评论管理\n小林同学 2小时前 这个帐篷在哪买的？求链接\n阿杰 昨天 拍得真好，下次出攻略吗',
  links: [],
};
const SEARCH_PAGE: PageCapture = {
  url: 'https://www.douyin.com/search/%E9%9C%B2%E8%90%A5?type=video',
  title: '搜索',
  text: '露营装备推荐 山野君 1.1万\n轻量化徒步 阿木 532',
  links: [['露营装备推荐', 'https://www.douyin.com/video/9']],
};

function llmFor(overrides: Record<string, unknown> = {}) {
  return vi.fn(async (module: string, prompt: string) => {
    if (module in overrides) return JSON.stringify(overrides[module]);
    if (module === 'works') return JSON.stringify({ items: [
      { title: '周末露营装备清单', publishedAt: '2026-11-30', plays: '1.2万', likes: '856', comments: '37', url: 'https://www.douyin.com/video/111' },
      { title: '新手做咖啡的三个误区', plays: '3456', likes: '120', comments: '9' },
    ] });
    if (module === 'comments') return JSON.stringify({ items: [
      { author: '小林同学', text: '这个帐篷在哪买的？求链接', time: '2小时前' },
      { author: '阿杰', text: '拍得真好，下次出攻略吗', time: '昨天' },
    ] });
    if (module === 'reply') {
      const ids = [...prompt.matchAll(/id=([0-9a-f]+)/g)].map((m) => m[1]);
      return JSON.stringify({ replies: ids.map((id) => ({ id, reply: `谢谢关注～${id.slice(0, 2)}` })) });
    }
    if (module === 'monitor') return JSON.stringify({ items: [{ title: '露营装备推荐', author: '山野君', metric: '1.1万', url: 'https://www.douyin.com/video/9' }] });
    if (module === 'captions') return JSON.stringify({ captions: { douyin: '露营一夜 #露营', bilibili: '露营 vlog' } });
    return '{}';
  });
}

let io: ReturnType<typeof memIo>;
let now: number;
let svc: CreatorHubService;
let deps: HubDeps;

beforeEach(() => {
  io = memIo();
  now = Date.UTC(2026, 11, 2, 4, 0, 0);
  deps = { io, llm: llmFor(), now: () => now };
  svc = new CreatorHubService(deps);
});

const login = (p = 'douyin') => svc.checkLogin(p, { url: 'https://creator.douyin.com/creator-micro/home', title: '', text: '发布作品 作品管理 数据中心', links: [] });

describe('账号矩阵', () => {
  it('按页面判定，判断不了不覆盖用户亲自确认的已登录', () => {
    expect(login().account.status).toBe('logged_in');
    svc.confirmLogin('xiaohongshu', 'logged_in');
    svc.checkLogin('xiaohongshu', { url: 'https://creator.xiaohongshu.com/', title: '', text: '加载中 请稍候 欢迎来到这里看看', links: [] });
    expect(svc.boot().accounts.xiaohongshu).toMatchObject({ status: 'logged_in', confirmedBy: 'user' });
    const r = svc.checkLogin('kuaishou', { url: 'https://cp.kuaishou.com/', title: '', text: '请完成安全验证', links: [] });
    expect(r.risk).toBeTruthy();
    expect(r.account.status).toBe('unknown');
  });
  it('不认识的平台直接拒', () => {
    expect(() => svc.confirmLogin('weibo', 'logged_in')).toThrow();
  });
  it('页面空白（脚本被代理拦住没加载出来）：提示查网络 / 代理，不让人去点「我已登录」', () => {
    const r = svc.checkLogin('xiaohongshu', { url: 'https://creator.xiaohongshu.com/', title: '小红书创作服务平台', text: '', links: [] });
    expect(r.account.status).toBe('unknown');
    expect(r.account.note).toContain('页面是空白的');
    expect(r.account.note).toContain('直连');
    expect(r.account.note).not.toContain('我已登录');
  });
});

describe('读页面频率闸门', () => {
  it('没登录不给读；同一页面 READ_GAP_SEC 秒内只读一次', () => {
    expect(() => svc.beginRead('douyin', 'works')).toThrow(/还没有确认登录/);
    login();
    expect(svc.beginRead('douyin', 'works').url).toContain('content/manage');
    expect(() => svc.beginRead('douyin', 'works')).toThrow(/秒内只读一次/);
    expect(svc.beginRead('douyin', 'comments').url).toContain('comment');
    now += READ_GAP_SEC * 1000;
    expect(() => svc.beginRead('douyin', 'works')).not.toThrow();
  });
});

describe('作品与数据', () => {
  it('核对后入库、每天一条快照、未核实的数字不进合计', async () => {
    const r = await svc.ingestWorks('douyin', WORKS_PAGE);
    expect(r.works.items).toHaveLength(2);
    expect(r.unverified).toBe(1); // 评论 9 在原文里不存在
    expect(r.snapshot).toMatchObject({ count: 2, plays: 15456, likes: 976, comments: 37 });
    await svc.ingestWorks('douyin', WORKS_PAGE);
    expect(svc.boot().snapshots.filter((s) => s.platform === 'douyin')).toHaveLength(1);
  });
  it('多屏读取：同一条编出来的作品每屏都被丢弃，也只算丢弃一条（按条目去重，不跨屏累加）', async () => {
    const fake = { title: '凭空编出来的爆款作品', publishedAt: '2026-11-20', plays: '99万' };
    deps.llm = llmFor({ works: { items: [
      { title: '周末露营装备清单', publishedAt: '2026-11-30', plays: '1.2万', url: 'https://www.douyin.com/video/111' },
      fake, { ...fake },
    ] } });
    const s = new CreatorHubService(deps);
    const first = await s.ingestWorks('douyin', WORKS_PAGE, 'b1');
    expect(first.works.dropped).toBe(1);
    const second = await s.ingestWorks('douyin', WORKS_PAGE, 'b1');
    expect(second.works.screens).toBe(2);
    expect(second.works.dropped).toBe(1);
    // 换一批（重新读）从零算；同批里新出现的另一条编造作品才加一
    deps.llm = llmFor({ works: { items: [fake, { title: '另一条编出来的' }] } });
    const s2 = new CreatorHubService(deps);
    expect((await s2.ingestWorks('douyin', WORKS_PAGE, 'b1')).works.dropped).toBe(2);
    expect((await s2.ingestWorks('douyin', WORKS_PAGE, 'b2')).works.dropped).toBe(2);
  });
  it('多屏读取：后一屏把同一条作品的数字读错（未核实）时，前一屏已经核对上的数不被冲掉', async () => {
    const good = { title: '周末露营装备清单', publishedAt: '2026-11-30', plays: '1.2万', url: 'https://www.douyin.com/video/111' };
    deps.llm = llmFor({ works: { items: [good] } });
    const s = new CreatorHubService(deps);
    const first = await s.ingestWorks('douyin', WORKS_PAGE, 'b1');
    expect(first.works.items[0].metrics.plays).toBe(12000);
    // 第 2 屏：模型把播放写成了页面上没有的数
    deps.llm = llmFor({ works: { items: [{ ...good, plays: '88万' }] } });
    const second = await new CreatorHubService(deps).ingestWorks('douyin', WORKS_PAGE, 'b1');
    expect(second.works.screens).toBe(2);
    expect(second.works.items[0].metrics.plays).toBe(12000);
    expect(second.works.items[0].unverified).toEqual([]);
    expect(second.unverified).toBe(0);
    // 换一批（重新读）不沿用旧数：读错了就是未核实
    const third = await new CreatorHubService(deps).ingestWorks('douyin', WORKS_PAGE, 'b2');
    expect(third.works.items[0].unverified).toEqual(['plays']);
  });
  it('验证页 / 别的网站 / 空页面不读、不调模型', async () => {
    await expect(svc.ingestWorks('douyin', { ...WORKS_PAGE, url: 'https://www.douyin.com/captcha' })).rejects.toThrow(/验证/);
    await expect(svc.ingestWorks('douyin', { ...WORKS_PAGE, url: 'https://evil.example/x' })).rejects.toThrow(/不是/);
    await expect(svc.ingestWorks('douyin', { ...WORKS_PAGE, text: '  ' })).rejects.toThrow(/还没加载/);
    expect(deps.llm).not.toHaveBeenCalled();
  });
  it('模型没给 JSON → 明确报错；模型通道挂了 → 报调用失败', async () => {
    deps.llm = vi.fn(async () => '抱歉我做不到');
    await expect(new CreatorHubService(deps).ingestWorks('douyin', WORKS_PAGE)).rejects.toMatchObject({ code: 'LLM_FORMAT' });
    deps.llm = vi.fn(async () => { throw new Error('502'); });
    await expect(new CreatorHubService(deps).ingestWorks('douyin', WORKS_PAGE)).rejects.toMatchObject({ code: 'LLM_ERROR' });
  });
  it('导出 CSV 带 BOM，没有数据时拒绝', async () => {
    const written: Array<[string, string]> = [];
    deps.writeText = (p, t) => written.push([p, t]);
    const s = new CreatorHubService(deps);
    expect(() => s.exportWorks()).toThrow(/还没有读取/);
    await s.ingestWorks('douyin', WORKS_PAGE);
    const path = s.exportWorks();
    expect(path.startsWith('/data/creator-hub/downloads/')).toBe(true);
    expect(written[0][1].startsWith('﻿')).toBe(true);
    expect(written[0][1]).toContain('周末露营装备清单');
  });
});

describe('评论回复：起草 → 人确认 → 人发出', () => {
  it('去重入库；起草只改草稿；没确认不能标已发出', async () => {
    const r1 = await svc.ingestComments('douyin', COMMENTS_PAGE);
    expect(r1).toMatchObject({ added: 2, dropped: 0 });
    expect((await svc.ingestComments('douyin', COMMENTS_PAGE)).added).toBe(0);
    const [a, b] = svc.boot().comments;
    const drafted = await svc.draftReplies([a.id, b.id], '品牌官方号');
    expect(drafted.every((c) => c.status === 'drafted' && c.draft)).toBe(true);
    expect(svc.boot().settings.replyPersona).toBe('品牌官方号');
    expect(() => svc.updateComment(a.id, { status: 'sent' })).toThrow(/先确认/);
    expect(() => svc.updateComment(a.id, { status: 'approved', final: '  ' })).toThrow(/空/);
    expect(svc.updateComment(a.id, { status: 'approved', final: '在主页橱窗哦' }).status).toBe('approved');
    const sent = svc.updateComment(a.id, { status: 'sent' });
    expect(sent).toMatchObject({ status: 'sent', final: '在主页橱窗哦' });
    expect(sent.sentAt).toBe(now);
    expect(svc.updateComment(b.id, { status: 'skipped' }).status).toBe('skipped');
    const kinds = svc.boot().audit.map((x) => x.kind);
    expect(kinds).toEqual(expect.arrayContaining(['comment.approved', 'comment.sent', 'comment.skipped', 'comments.draft']));
  });
  it('一次最多 20 条，空选择拒绝', async () => {
    await expect(svc.draftReplies([], '')).rejects.toThrow(/勾选/);
  });
});

describe('监控：低频、出错就停、遇验证暂停整个平台', () => {
  it('校验平台能力与主页域名', () => {
    expect(() => svc.saveMonitor({ platform: 'wxchannels', kind: 'keyword', query: '露营' })).toThrow(/没有网页版公开搜索/);
    expect(() => svc.saveMonitor({ platform: 'douyin', kind: 'profile', query: 'https://evil.example/u/1' })).toThrow(/不是/);
    // 只认 0/1/3/6/12/24；低于当前风控方案下限（稳妥 = 3 小时）的抬到下限
    expect(svc.saveMonitor({ platform: 'douyin', kind: 'profile', query: 'https://www.douyin.com/user/abc', intervalHours: 5 }).intervalHours).toBe(0);
    expect(svc.saveMonitor({ platform: 'douyin', kind: 'profile', query: 'https://www.douyin.com/user/abc1', intervalHours: 1 }).intervalHours).toBe(3);
    expect(() => svc.saveMonitor({ platform: 'douyin', kind: 'profile', query: 'https://www.douyin.com/user/abc' })).toThrow(/一样/);
  });

  it('手动 30 分钟一次；首次全算旧的，之后新出现的标新', async () => {
    const t = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 6 });
    const permit = svc.beginMonitor(t.id, 'manual');
    expect(permit.url).toContain('/search/');
    const r1 = await svc.ingestMonitor(t.id, SEARCH_PAGE);
    expect(r1.target.runs[0]).toMatchObject({ count: 1, newCount: 0 });
    expect(() => svc.beginMonitor(t.id, 'manual')).toThrow(new RegExp(`${MONITOR_MANUAL_GAP_MIN} 分钟内只查一次`));
    expect(svc.dueMonitors()).toEqual([]);
    now += 6 * 3_600_000;
    expect(svc.dueMonitors()).toEqual([t.id]);
    deps.llm = llmFor({ monitor: { items: [{ title: '露营装备推荐' }, { title: '轻量化徒步', author: '阿木' }] } });
    svc = new CreatorHubService(deps);
    svc.beginMonitor(t.id, 'schedule');
    const r2 = await svc.ingestMonitor(t.id, SEARCH_PAGE);
    const last = r2.target.runs[r2.target.runs.length - 1];
    expect(last.items.find((x) => x.title === '轻量化徒步')?.isNew).toBe(true);
    expect(last.items.find((x) => x.title === '露营装备推荐')?.isNew).toBe(false);
  });

  it('每小时合计上限、同一时刻只跑一条', () => {
    const ids = Array.from({ length: MONITOR_HOURLY_CAP + 1 }, (_, i) => svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: `kw${i}` }).id);
    svc.beginMonitor(ids[0], 'manual');
    expect(() => svc.beginMonitor(ids[1], 'manual')).toThrow(/还在读取/);
    svc.failMonitor(ids[0], 'x');
    for (let i = 1; i < MONITOR_HOURLY_CAP; i += 1) { svc.beginMonitor(ids[i], 'manual'); svc.failMonitor(ids[i], 'x'); }
    expect(() => svc.beginMonitor(ids[MONITOR_HOURLY_CAP], 'manual')).toThrow(/每小时最多/);
    now += 3_600_001;
    expect(() => svc.beginMonitor(ids[MONITOR_HOURLY_CAP], 'manual')).not.toThrow();
  });

  it('平台出现验证：整个平台进入风控冷却（监控 / 作品 / 评论都停），其它平台不受影响；冷却到点探测正常才恢复', async () => {
    const a = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营' });
    const b = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '徒步' });
    const c = svc.saveMonitor({ platform: 'bilibili', kind: 'keyword', query: '露营' });
    login();
    svc.beginMonitor(a.id, 'manual');
    const r = await svc.ingestMonitor(a.id, { ...SEARCH_PAGE, text: '访问过于频繁，请稍后再试' });
    expect(r.paused).toMatch(/冷却 30 分钟/);
    expect(svc.boot().risk.douyin).toMatchObject({ level: 1 });
    expect(() => svc.beginMonitor(b.id, 'manual')).toThrow(/风控冷却中/);
    expect(() => svc.beginRead('douyin', 'works')).toThrow(/风控冷却中/);
    expect(() => svc.beginMonitor(c.id, 'manual')).not.toThrow();
    expect(deps.llm).not.toHaveBeenCalled();
    // 冷却到点：下一次读取算探测，正常就恢复
    now += 31 * 60_000;
    svc.failMonitor(c.id, 'x');
    svc.beginMonitor(b.id, 'manual');
    await svc.ingestMonitor(b.id, SEARCH_PAGE);
    expect(svc.boot().risk.douyin.level).toBe(0);
  });

  it('风控方案「只人工恢复」：停了就一直停，人点解除才继续；解除留记录', async () => {
    svc.setSettings({ scenario: 'manual' });
    const a = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营' });
    svc.beginMonitor(a.id, 'manual');
    await svc.ingestMonitor(a.id, { ...SEARCH_PAGE, text: '请完成安全验证' });
    now += 7 * 24 * 3_600_000;
    expect(() => svc.beginMonitor(a.id, 'manual')).toThrow(/解除/);
    svc.riskClear('douyin');
    expect(() => svc.beginMonitor(a.id, 'manual')).not.toThrow();
    expect(svc.boot().audit.map((x) => x.kind)).toEqual(expect.arrayContaining(['risk.stop', 'risk.clear', 'risk.scenario']));
  });

  it('夜间休眠只拦自动读取，手动照常', () => {
    svc.setSettings({ quietHours: { enabled: true, start: '00:00', end: '23:59' } });
    const a = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 6 });
    expect(() => svc.beginMonitor(a.id, 'schedule')).toThrow(/夜间休眠/);
    expect(() => svc.beginMonitor(a.id, 'manual')).not.toThrow();
  });

  it('读到别的网站 → 这一条暂停；模型挂了不算平台出错、不暂停', async () => {
    const t = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营' });
    svc.beginMonitor(t.id, 'manual');
    const r = await svc.ingestMonitor(t.id, { ...SEARCH_PAGE, url: 'https://evil.example/' });
    expect(r.paused).toMatch(/读取出错/);
    const t2 = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '徒步' });
    deps.llm = vi.fn(async () => { throw new Error('model down'); });
    svc = new CreatorHubService(deps);
    svc.beginMonitor(t2.id, 'manual');
    await expect(svc.ingestMonitor(t2.id, SEARCH_PAGE)).rejects.toMatchObject({ code: 'LLM_ERROR' });
    expect(svc.boot().monitors.find((x) => x.id === t2.id)?.pausedReason).toBeUndefined();
    // 锁已释放
    const t3 = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '咖啡' });
    expect(() => svc.beginMonitor(t3.id, 'manual')).not.toThrow();
  });
});

describe('发布记录与文案', () => {
  it('按平台改写只留勾选的平台；记录带上各自发布路线', async () => {
    const caps = await svc.suggestCaptions('露营一夜', '周末去了山里', ['douyin', 'bilibili', 'nope']);
    expect(caps).toEqual({ douyin: '露营一夜 #露营', bilibili: '露营 vlog' });
    const rec = svc.recordPublish({ title: '露营一夜', caption: 'x', mediaPath: '/v.mp4', platforms: [{ id: 'douyin' }, { id: 'youtube' }, { id: 'bilibili' }, { id: 'bad' }] });
    expect(rec.platforms.map((p) => [p.id, p.route])).toEqual([['douyin', 'publishRun'], ['youtube', 'youtube'], ['bilibili', 'manual']]);
    const up = svc.updatePublish(rec.id, 'youtube', 'handback', '等你点发布');
    expect(up.platforms.find((p) => p.id === 'youtube')).toMatchObject({ state: 'handback', note: '等你点发布' });
    expect(() => svc.updatePublish(rec.id, 'tiktok', 'submitted')).toThrow();
  });
});

describe('本账号作品下载', () => {
  const workPage = (media: string[]): PageCapture => ({ url: 'https://www.douyin.com/video/111', title: '', text: '作品', links: [], media });

  it('只能下载本账号作品列表里的；平台不支持直存的拒绝', async () => {
    await expect(svc.downloadWork('douyin', 'nope', workPage([]))).rejects.toMatchObject({ code: 'NOT_OWN_WORK' });
    await expect(svc.downloadWork('bilibili', 'x', workPage([]))).rejects.toMatchObject({ code: 'NOT_OWN_WORK' });
  });

  it('普通视频地址 → 用下载器保存；blob 流 → 记录失败原因', async () => {
    const download = vi.fn(async (req: { url: string; destBase: string }) => ({ path: `${req.destBase}.mp4`, bytes: 10 }));
    deps.download = download;
    svc = new CreatorHubService(deps);
    const r = await svc.ingestWorks('douyin', WORKS_PAGE);
    const own = r.works.items.find((x) => x.url)!;
    const ok = await svc.downloadWork('douyin', own.id, workPage(['blob:https://www.douyin.com/1', 'https://v.douyin.com/play/abc.mp4']));
    expect(ok).toMatchObject({ state: 'done', bytes: 10 });
    expect(download.mock.calls[0][0].url).toBe('https://v.douyin.com/play/abc.mp4');
    expect(download.mock.calls[0][0].destBase).toContain('/data/creator-hub/downloads/');
    const bad = await svc.downloadWork('douyin', own.id, workPage(['blob:https://www.douyin.com/1']));
    expect(bad.state).toBe('failed');
    expect(bad.error).toMatch(/blob/);
    await expect(svc.downloadWork('douyin', own.id, { ...workPage(['https://x/y.mp4']), url: 'https://evil.example/' })).rejects.toThrow(/跳到别的页面/);
    // 自动连播到下一条（同站另一条作品）也不保存
    await expect(svc.downloadWork('douyin', own.id, { ...workPage(['https://v.douyin.com/play/zzz.mp4']), url: 'https://www.douyin.com/video/999' })).rejects.toMatchObject({ code: 'WRONG_PAGE' });
    expect(svc.boot().downloads).toHaveLength(2);
  });
});

describe('审查回归：本账号边界、并发写、状态机、锁', () => {
  it('公开站点的视频页 / 首页信息流不算本账号作品（只认创作者后台）', async () => {
    await expect(svc.ingestWorks('douyin', { ...WORKS_PAGE, url: 'https://www.douyin.com/video/7' })).rejects.toMatchObject({ code: 'NOT_OWN_PAGE' });
    await expect(svc.ingestWorks('tiktok', { ...WORKS_PAGE, url: 'https://www.tiktok.com/@someone' })).rejects.toMatchObject({ code: 'NOT_OWN_PAGE' });
    expect(deps.llm).not.toHaveBeenCalled();
  });

  it('作品在本人主页的平台：要先填自己的主页，只认这个主页', async () => {
    svc.confirmLogin('instagram', 'logged_in');
    expect(() => svc.beginRead('instagram', 'works')).toThrow(/主页链接/);
    expect(() => svc.setProfile('instagram', 'https://evil.example/me')).toThrow(/不是/);
    expect(() => svc.setProfile('douyin', 'https://www.douyin.com/user/1')).toThrow(/不需要填主页/);
    svc.setProfile('instagram', 'https://www.instagram.com/my.brand/');
    expect(svc.boot().accounts.instagram).toMatchObject({ status: 'logged_in', profileUrl: 'https://www.instagram.com/my.brand/' });
    expect(svc.beginRead('instagram', 'works').url).toBe('https://www.instagram.com/my.brand/');
    const ig = (url: string): PageCapture => ({ url, title: '', text: '周末露营装备清单 播放 1.2万 点赞 856 评论 37', links: [] });
    await expect(svc.ingestWorks('instagram', ig('https://www.instagram.com/'))).rejects.toMatchObject({ code: 'NOT_OWN_PAGE' });
    await expect(svc.ingestWorks('instagram', ig('https://www.instagram.com/competitor/'))).rejects.toMatchObject({ code: 'NOT_OWN_PAGE' });
    await expect(svc.ingestWorks('instagram', ig('https://www.instagram.com/My.Brand/'))).resolves.toBeTruthy();
    // 检测登录态后主页链接还在
    svc.checkLogin('instagram', { url: 'https://www.instagram.com/', title: '', text: 'Log out Your posts', links: [] });
    expect(svc.boot().accounts.instagram.profileUrl).toBe('https://www.instagram.com/my.brand/');
  });

  it('评论认平台的评论 / 通知页（Instagram 的在 Business Suite 收件箱）', async () => {
    const r = await svc.ingestComments('instagram', { ...COMMENTS_PAGE, url: 'https://business.facebook.com/latest/inbox/all?asset_id=1' });
    expect(r.added).toBe(2);
    await expect(svc.ingestComments('douyin', { ...COMMENTS_PAGE, url: 'https://www.douyin.com/video/7' })).rejects.toMatchObject({ code: 'NOT_OWN_PAGE' });
  });

  it('起草期间人已标「已发出」：起草结束不把它打回去', async () => {
    await svc.ingestComments('douyin', COMMENTS_PAGE);
    const [a, b] = svc.boot().comments;
    svc.updateComment(a.id, { status: 'approved', final: '在主页橱窗' });
    deps.llm = vi.fn(async (module: string, prompt: string) => {
      // 模型还没回来时，人在平台上发出了 a
      svc.updateComment(a.id, { status: 'sent' });
      const ids = [...prompt.matchAll(/id=([0-9a-f]+)/g)].map((m) => m[1]);
      return JSON.stringify({ replies: ids.map((id) => ({ id, reply: '谢谢' })) });
    });
    const s2 = new CreatorHubService(deps);
    await s2.draftReplies([b.id], '');
    const after = s2.boot().comments;
    expect(after.find((x) => x.id === a.id)).toMatchObject({ status: 'sent', final: '在主页橱窗' });
    expect(after.find((x) => x.id === b.id)).toMatchObject({ status: 'drafted', draft: '谢谢' });
  });

  it('状态机：发出的只能是确认过的那段文字；确认后改文字要先退回；已发出是终态', async () => {
    await svc.ingestComments('douyin', COMMENTS_PAGE);
    const [a] = svc.boot().comments;
    svc.updateComment(a.id, { status: 'approved', final: '甲' });
    expect(() => svc.updateComment(a.id, { status: 'sent', final: '乙' })).toThrow(/先确认/);
    expect(() => svc.updateComment(a.id, { final: '乙' })).toThrow(/改回复/);
    expect(svc.updateComment(a.id, { status: 'new' }).status).toBe('new');
    expect(svc.updateComment(a.id, { final: '乙' }).final).toBe('乙');
    svc.updateComment(a.id, { status: 'approved' });
    expect(svc.updateComment(a.id, { status: 'sent' })).toMatchObject({ status: 'sent', final: '乙' });
    expect(() => svc.updateComment(a.id, { status: 'approved', final: '丙' })).toThrow(/已经发出/);
    expect(() => svc.updateComment(a.id, { status: 'skipped' })).toThrow(/已经发出/);
  });

  it('监控读到一半被删：锁放掉、不会被加回来', async () => {
    const a = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营' });
    const b = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '徒步' });
    svc.beginMonitor(a.id, 'manual');
    svc.removeMonitor(a.id);
    await expect(svc.ingestMonitor(a.id, SEARCH_PAGE)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(() => svc.beginMonitor(b.id, 'manual')).not.toThrow();
    // 模型调用期间被删
    const c = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '咖啡' });
    now += MONITOR_MANUAL_GAP_MIN * 60_000;
    deps.llm = vi.fn(async () => { s3.removeMonitor(c.id); return JSON.stringify({ items: [{ title: '露营装备推荐' }] }); });
    const s3 = new CreatorHubService(deps);
    s3.beginMonitor(c.id, 'manual');
    await s3.ingestMonitor(c.id, SEARCH_PAGE);
    expect(s3.boot().monitors.some((x) => x.id === c.id)).toBe(false);
  });

  it('检测登录态：页面不是这个平台的（共用的外部 Chrome 停在别的网站）不判已登录', () => {
    const r = svc.checkLogin('youtube', { url: 'https://ads.google.com/aw/overview', title: '', text: 'Dashboard Sign out', links: [] });
    expect(r.account.status).toBe('unknown');
  });
});

describe('1.2.2 审查回归：页面数据接口回错误码时不清空数据', () => {
  const ARCHIVES = 'https://member.bilibili.com/platform/upload-manager/article';
  const good: PageCapture = { url: ARCHIVES, title: '', text: '稿件管理 全部稿件 进行中 已通过\n我的第一个稿件标题\n播放 100', links: [] };
  const blank = (status: number, body: unknown, key = 'bili.archives'): PageCapture => ({
    url: ARCHIVES, title: '', text: '加载中', links: [], api: [{ key, url: 'x', status, body: typeof body === 'string' ? body : JSON.stringify(body) }],
  });
  const codeOfAsync = async (p: Promise<unknown>): Promise<string> => { try { await p; return ''; } catch (e) { return String((e as any)?.code || (e as Error).message); } };

  beforeEach(() => {
    deps.llm = vi.fn(async (module: string) => (module === 'works'
      ? JSON.stringify({ items: [{ title: '我的第一个稿件标题', plays: '100' }] })
      : module === 'profile' ? JSON.stringify({ nickname: '', followers: '' }) : '{}'));
    svc = new CreatorHubService(deps);
    svc.confirmLogin('bilibili', 'logged_in');
  });

  it('空白页 + 稿件接口回 -352（风控）：停下、进冷却，作品列表与当天快照不被清成 0；多屏读取在这一屏就停', async () => {
    const r = await svc.ingestWorks('bilibili', good, 'b1');
    expect(r.works.items).toHaveLength(1);
    now += 3_600_000;
    expect(await codeOfAsync(svc.ingestWorks('bilibili', blank(200, { code: -352, message: '-352', data: null }), 'b2'))).toBe('PLATFORM_CHALLENGE');
    const boot = svc.boot();
    expect(boot.works.bilibili.items).toHaveLength(1);
    expect(boot.snapshots.filter((x) => x.platform === 'bilibili').map((x) => x.count)).toEqual([1]);
    expect(boot.risk.bilibili.level).toBeGreaterThan(0);
    // 冷却中：下一屏 / 下一次读取的许可不放行
    expect(() => svc.beginRead('bilibili', 'works')).toThrow(/冷却/);
  });

  it('HTTP 412 / 429 同样当成平台拦截', async () => {
    expect(await codeOfAsync(svc.ingestWorks('bilibili', blank(429, ''), 'b3'))).toBe('PLATFORM_CHALLENGE');
  });

  it('空白页 + 接口回 -101（没登录）等错误码：不算「接口读到了」，照旧报页面没加载出来，不清空', async () => {
    await svc.ingestWorks('bilibili', good, 'b1');
    now += 3_600_000;
    expect(await codeOfAsync(svc.ingestWorks('bilibili', blank(200, { code: -101, message: '账号未登录' }), 'b4'))).toBe('EMPTY_PAGE');
    expect(svc.boot().works.bilibili.items).toHaveLength(1);
  });

  it('读资料也一样：错误码回包不顶替空白页，-352 进冷却', async () => {
    const home = (api: PageCapture['api']): PageCapture => ({ url: 'https://member.bilibili.com/platform/home', title: '', text: '加载中', links: [], api });
    expect(await codeOfAsync(svc.ingestProfile('bilibili', home([{ key: 'bili.nav', url: 'x', status: 200, body: JSON.stringify({ code: -101, data: { isLogin: false } }) }])))).not.toBe('');
    expect(svc.boot().profiles.bilibili).toBeUndefined();
    expect(await codeOfAsync(svc.ingestProfile('bilibili', home([{ key: 'bili.navstat', url: 'x', status: 200, body: JSON.stringify({ code: -412, message: '请求被拦截' }) }])))).toBe('PLATFORM_CHALLENGE');
    expect(svc.boot().profiles.bilibili).toBeUndefined();
  });
});
