/**
 * 关键词采集任务状态机：校验、领许可与限速、逐屏增量 + 原文核对、去重与上限、取消 / 断点续采 / 重启中断、风控停下、模型出错。
 * 用真的 CreatorHubService 当底座（内存文件 + 假模型），页面全是假数据，不访问任何平台。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreatorHubService, type HubDeps } from '../service';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { CollectService, F_JOBS, parseKeywords } from './jobs';
import type { CollectStep } from './types';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/nonexistent-test-data/${rel}`,
  };
}

/** 假搜索页（标题不以 k / m / w 开头：底座会把「300 K…」读成 300K）：Q{k}视频标题第{i}条，点赞 = i×100 */
function page(k: number, from: number, to: number, kw = `词${k}`): PageCapture {
  const rows: string[] = ['搜索结果'];
  const links: Array<[string, string]> = [];
  for (let i = from; i <= to; i += 1) {
    // 点赞数后面紧跟「空格 + 数字」时底座的数字核对不认（可能是被拆开的大数），排版上让它后面跟文字
    rows.push(`Q${k}视频标题第${i}条`, `作者${i}`, `01:${String(10 + i).slice(-2)}`, '3天前', `点赞 ${i * 100}`);
    links.push([`Q${k}视频标题第${i}条`, `https://www.douyin.com/video/${k}00${i}`]);
  }
  return { url: `https://www.douyin.com/search/${encodeURIComponent(kw)}?type=video`, title: '搜索', text: rows.join('\n'), links };
}

let io: ReturnType<typeof memIo>;
let now: number;
let svc: CreatorHubService;
let llmMode: 'ok' | 'error' | 'format';
let svcCollect: CollectService;

beforeEach(() => {
  io = memIo();
  now = new Date(2026, 11, 2, 12, 0, 0).getTime();
  llmMode = 'ok';
  const deps: HubDeps = {
    io,
    now: () => now,
    llm: vi.fn(async (_module: string, prompt: string) => {
      if (llmMode === 'error') throw new Error('network down');
      if (llmMode === 'format') return 'not json at all';
      const titles = [...new Set([...prompt.matchAll(/Q(\d+)视频标题第(\d+)条/g)].map((m) => `${m[1]}:${m[2]}`))];
      const items: Array<Record<string, string>> = titles.map((x) => {
        const [k, i] = x.split(':');
        return { title: `Q${k}视频标题第${i}条`, author: `作者${i}`, likes: String(Number(i) * 100), publishedAt: '3天前', url: `https://www.douyin.com/video/${k}00${i}` };
      });
      // 模型编的一条（原文没有）+ 一条编了点赞数
      items.push({ title: '编造的爆款标题', likes: '88888' });
      if (items[0]) items[0] = { ...items[0], likes: '99999' };
      return JSON.stringify({ items });
    }),
    sendNotify: vi.fn(async () => ({ at: now, event: 'test' as never, title: '', results: [] })),
  };
  svc = new CreatorHubService(deps);
  svcCollect = new CollectService(svc);
});

const tick = (ms = 120_000) => { now += ms; };
const read = (s: CollectStep) => {
  if (s.kind !== 'read') throw new Error(`expected read, got ${JSON.stringify(s)}`);
  return s;
};

describe('建任务校验', () => {
  it('关键词拆分、上限、不支持的平台', () => {
    expect(parseKeywords('露营\n咖啡, 拉花；咖啡')).toEqual(['露营', '咖啡', '拉花']);
    expect(parseKeywords(['a', ' a ', 'from:jack min_faves:10'])).toEqual(['a', 'from:jack min_faves:10']);
    expect(() => svcCollect.saveJob({ platforms: ['wxchannels'], keywords: ['a'] })).toThrow(/视频号/);
    expect(() => svcCollect.saveJob({ platforms: ['douyin'], keywords: [] })).toThrow();
    expect(() => svcCollect.saveJob({ platforms: ['douyin'], keywords: Array.from({ length: 21 }, (_, i) => `k${i}`) })).toThrow(/20/);
    expect(() => svcCollect.saveJob({ platforms: ['douyin'], keywords: ['x'.repeat(81)] })).toThrow();
    const j = svcCollect.saveJob({ platforms: ['douyin', 'bilibili', 'evil'], keywords: '露营\n咖啡', kind: 'images', screens: 99, perKeyword: 500, minLikes: -5 });
    expect(j.platforms).toEqual(['douyin', 'bilibili']);
    expect(j.screens).toBe(10);
    expect(j.perKeyword).toBe(100);
    expect(j.minLikes).toBe(0);
    // 关键词优先排列；B 站没有图集 → 跳过
    expect(j.units.map((u) => `${u.keyword}/${u.platform}/${u.state}`)).toEqual(['露营/douyin/todo', '露营/bilibili/skipped', '咖啡/douyin/todo', '咖啡/bilibili/skipped']);
  });
});

describe('逐词逐屏采集', () => {
  it('打开搜索页 → 往下读 → 只收核对过的、按筛选、去重、记进度', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0'], sort: 'likes', screens: 2, perKeyword: 100, minLikes: 300 });
    svcCollect.start(j.id, 'resume');
    const s1 = read(svcCollect.next(j.id, 'manual'));
    expect(s1.url).toContain('sort_type=1');
    expect(s1).toMatchObject({ screen: 1, scrolls: 1, contextId: 'creator-hub-collect', unit: 0, total: 1 });
    const r1 = await svcCollect.ingest(j.id, 0, 1, page(0, 1, 4));
    expect(r1.unitDone).toBe(false);
    // 屏间隔没到：等
    expect(svcCollect.next(j.id, 'manual').kind).toBe('wait');
    tick(10_000);
    const s2 = read(svcCollect.next(j.id, 'manual'));
    expect(s2.url).toBeUndefined();
    expect(s2.screen).toBe(2);
    const r2 = await svcCollect.ingest(j.id, 0, 2, page(0, 1, 6));
    expect(r2.unitDone).toBe(true);
    const items = svcCollect.items(j.id);
    // 编造的那条丢掉；第 1 条点赞被编成 99999 → 未核实 → 点赞门槛下不收；第 2 条 200 < 300 不收
    expect(items.map((x) => x.title).sort()).toEqual(['Q0视频标题第3条', 'Q0视频标题第4条', 'Q0视频标题第5条', 'Q0视频标题第6条']);
    expect(items.every((x) => typeof x.likes === 'number' && x.likes >= 300)).toBe(true);
    expect(items[0].url).toMatch(/^https:\/\/www\.douyin\.com\/video\/00/);
    expect(items[0].kind).toBe('video');
    expect(svcCollect.job(j.id).skipped.likes).toBe(2);
    // 下一步：没有待采的了 → 完成
    tick();
    expect(svcCollect.next(j.id, 'manual').kind).toBe('done');
    expect(svcCollect.job(j.id).state).toBe('done');
    expect(svcCollect.libraryItems()[0].id.startsWith('collect:')).toBe(true);
  });

  it('同平台两次打开搜索页之间按方案限速；每词上限', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0', '词1'], screens: 1, perKeyword: 2 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    const r = await svcCollect.ingest(j.id, 0, 1, page(0, 1, 5));
    expect(r).toMatchObject({ unitDone: true, found: 2, why: 'cap' });
    const w = svcCollect.next(j.id, 'manual');
    expect(w.kind).toBe('wait');
    tick(60_000);
    const s = read(svcCollect.next(j.id, 'manual'));
    expect(s.keyword).toBe('词1');
    expect(s.url).toBeTruthy();
  });

  it('取消后从断点接着采：重开同一页并往下滚到下一屏；已有结果去重', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0'], screens: 3 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    await svcCollect.ingest(j.id, 0, 1, page(0, 1, 3));
    tick(10_000);
    read(svcCollect.next(j.id, 'manual'));
    await svcCollect.ingest(j.id, 0, 2, page(0, 1, 5));
    const stopped = svcCollect.stop(j.id, 'cancel');
    expect(stopped.state).toBe('stopped');
    expect(stopped.units[0]).toMatchObject({ state: 'todo', screensDone: 2 });
    // 停着的任务不能再交页面
    await expect(svcCollect.ingest(j.id, 0, 3, page(0, 1, 7))).rejects.toThrow();
    tick();
    svcCollect.start(j.id, 'resume');
    const s = read(svcCollect.next(j.id, 'manual'));
    expect(s).toMatchObject({ screen: 3, scrolls: 3 });
    expect(s.url).toBeTruthy();
    const r = await svcCollect.ingest(j.id, 0, 3, page(0, 1, 7));
    expect(r.unitDone).toBe(true);
    const titles = svcCollect.items(j.id).map((x) => x.title);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles.length).toBe(7);
    expect(svcCollect.job(j.id).runs).toBe(2);
  });

  it('应用重启：运行中的任务标成中断、保留进度；允许自动继续的到点会被挑出来', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0'], screens: 3 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    await svcCollect.ingest(j.id, 0, 1, page(0, 1, 3));
    const after = new CollectService(svc);
    const job = after.job(j.id);
    expect(job).toMatchObject({ state: 'stopped', stopReason: 'interrupted' });
    expect(job.units[0]).toMatchObject({ state: 'todo', screensDone: 1 });
    expect(after.autoDue()).toBe(j.id);
  });

  it('页面出现验证：平台进入冷却、整个任务停下，不重试', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0', '词1'], screens: 2 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    const r = await svcCollect.ingest(j.id, 0, 1, { ...page(0, 1, 2), text: '请完成安全验证 拖动下方滑块' });
    expect(r.stop).toBe('risk');
    expect(svcCollect.job(j.id)).toMatchObject({ state: 'stopped', stopReason: 'risk' });
    expect(svcCollect.job(j.id).units[0].state).toBe('todo');
    tick(60_000);
    svcCollect.start(j.id, 'resume');
    const s = svcCollect.next(j.id, 'manual');
    expect(s.kind).toBe('stop');
    expect(svcCollect.job(j.id).state).toBe('stopped');
  });

  it('不是该平台的页面 → 这个词失败，接着跑别的；重试失败的', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0', '词1'], screens: 1 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    const r = await svcCollect.ingest(j.id, 0, 1, { ...page(0, 1, 2), url: 'https://example.com/' });
    expect(r).toMatchObject({ unitDone: true, why: 'failed' });
    expect(svcCollect.job(j.id).units[0].state).toBe('failed');
    tick();
    expect(read(svcCollect.next(j.id, 'manual')).keyword).toBe('词1');
    await svcCollect.ingest(j.id, 1, 1, page(1, 1, 2, '词1'));
    tick();
    expect(svcCollect.next(j.id, 'manual').kind).toBe('done');
    const again = svcCollect.start(j.id, 'retry');
    expect(again.state).toBe('running');
    expect(again.units[0]).toMatchObject({ state: 'todo', screensDone: 0 });
    expect(again.units[1].state).toBe('done');
  });

  it('模型通道出错 → 整个任务停下（这词回到待采）；格式不对 → 只这一词失败', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0', '词1'], screens: 1 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    llmMode = 'error';
    const r = await svcCollect.ingest(j.id, 0, 1, page(0, 1, 2));
    expect(r.stop).toBe('error');
    expect(svcCollect.job(j.id)).toMatchObject({ state: 'stopped', stopReason: 'error' });
    expect(svcCollect.job(j.id).units[0]).toMatchObject({ state: 'todo', screensDone: 0 });
    llmMode = 'format';
    tick();
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    const r2 = await svcCollect.ingest(j.id, 0, 1, page(0, 1, 2));
    expect(r2.unitDone).toBe(true);
    expect(svcCollect.job(j.id).units[0]).toMatchObject({ state: 'failed', note: 'format' });
  });

  it('改配置保留已有结果；筛选变了的词重新采', async () => {
    const j = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['词0'], screens: 1 });
    svcCollect.start(j.id, 'resume');
    read(svcCollect.next(j.id, 'manual'));
    await svcCollect.ingest(j.id, 0, 1, page(0, 1, 3));
    tick();
    svcCollect.next(j.id, 'manual');
    expect(svcCollect.job(j.id).state).toBe('done');
    const n = svcCollect.items(j.id).length;
    expect(n).toBe(3);
    // 运行中不能改
    const edited = svcCollect.saveJob({ id: j.id, platforms: ['douyin'], keywords: ['词0', '词1'], screens: 1, minLikes: 100 });
    expect(edited.items).toBe(n);
    expect(edited.units.map((u) => u.state)).toEqual(['todo', 'todo']);
    expect(edited.units[0].found).toBe(n);
    expect(svcCollect.items(j.id).length).toBe(n);
    // 没改筛选：保留每个词的进度
    const same = svcCollect.saveJob({ id: j.id, platforms: ['douyin'], keywords: ['词0', '词1'], screens: 1, minLikes: 100, name: '改个名' });
    expect(same.name).toBe('改个名');
    svcCollect.start(j.id, 'resume');
    expect(() => svcCollect.saveJob({ id: j.id, platforms: ['douyin'], keywords: ['词0'] })).toThrow();
    expect(() => svcCollect.removeJobs([j.id])).toThrow();
    svcCollect.stop(j.id, 'cancel');
    expect(svcCollect.removeJobs([j.id])).toBe(1);
    expect((io.read(F_JOBS, { jobs: [] }) as { jobs: unknown[] }).jobs.length).toBe(0);
  });

  it('一次只跑一个任务', () => {
    const a = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['a'] });
    const b = svcCollect.saveJob({ platforms: ['douyin'], keywords: ['b'] });
    svcCollect.start(a.id, 'resume');
    expect(() => svcCollect.start(b.id, 'resume')).toThrow();
    svcCollect.stop(a.id, 'cancel');
    expect(svcCollect.start(b.id, 'resume').state).toBe('running');
  });
});
