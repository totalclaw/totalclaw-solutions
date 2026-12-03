/**
 * 监控增强：多屏 + 首次回填 + 附加筛选、提醒（附加流程替底座发、静音不发）、暂停 / 启用、批量删除、
 * 「只有本人作品能带去发布」、分享文案 / 短链识别。真的 CreatorHubService 当底座，页面与跳转全是假的。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreatorHubService, type HubDeps } from '../service';
import type { MonitorTarget, PageCapture } from '../../../../shared/creatorHub/types';
import { MonitorPlus, legacySeen } from './monx';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/nonexistent-test-data/${rel}`,
  };
}

const PROFILE = 'https://www.douyin.com/user/someone';
function page(from: number, to: number, url = PROFILE): PageCapture {
  const rows = ['作品 120 喜欢'];
  const links: Array<[string, string]> = [];
  for (let i = from; i <= to; i += 1) {
    rows.push(`主页作品标题第${i}条`, '2天前', `点赞 ${i * 100}`);
    links.push([`主页作品标题第${i}条`, `https://www.douyin.com/video/77${i}`]);
  }
  return { url, title: '主页', text: rows.join('\n'), links };
}

let io: ReturnType<typeof memIo>;
let now: number;
let svc: CreatorHubService;
let notes: Array<{ event: string; title: string; key?: string }>;
let monx: MonitorPlus;
let fetched: string[];
let redirect: string;

beforeEach(() => {
  io = memIo();
  now = new Date(2026, 11, 2, 12, 0, 0).getTime();
  notes = [];
  fetched = [];
  redirect = 'https://www.douyin.com/user/xyz?utm_source=share&previous_page=app';
  const deps: HubDeps = {
    io,
    now: () => now,
    llm: vi.fn(async (_m: string, prompt: string) => {
      const ids = [...new Set([...prompt.matchAll(/主页作品标题第(\d+)条/g)].map((m) => m[1]))];
      return JSON.stringify({ items: ids.map((i) => ({ title: `主页作品标题第${i}条`, likes: String(Number(i) * 100), publishedAt: '2天前', url: `https://www.douyin.com/video/77${i}` })) });
    }),
  };
  svc = new CreatorHubService(deps);
  // 记下所有提醒（在附加流程装钩子之前替换，钩子放行的才会进来）
  svc.notify = (event, title, _body, key) => { notes.push({ event, title, key }); };
  monx = new MonitorPlus(svc, async (url) => { fetched.push(url); return { url: redirect, body: null }; });
  monx.installNotifyGuard();
});

const coreMonitors = () => (io.read('creator-hub/monitors.json', { items: [] }) as { items: MonitorTarget[] }).items;

/** 走一轮：底座 begin + 第一屏 ingest（和渲染层一样的顺序），再按计划读完剩下的屏 */
async function runOnce(id: string, screens: PageCapture[]) {
  const plan = monx.prepare(id);
  svc.beginMonitor(id, 'manual');
  await svc.ingestMonitor(id, screens[0]);
  await monx.ingest(id, screens[0], 1);
  for (let s = 2; s <= Math.min(plan.screens, screens.length); s += 1) {
    now += plan.gapMs;
    expect(monx.screen(id, 'manual')).toEqual({ ok: true });
    const r = await monx.ingest(id, screens[s - 1], s);
    if (r.stop) break;
  }
  return { plan, summary: await monx.finish(id) };
}

describe('多屏 + 首次回填 + 附加筛选', () => {
  it('第一次只把最近 N 条记为历史（不提醒），之后新出现且符合筛选的才算新作品并提醒', async () => {
    const { monitor, extra } = monx.save({ platform: 'douyin', kind: 'profile', query: PROFILE, intervalHours: 6, screens: 2, backfill: 2, filters: { minLikes: 300 }, note: '竞品 A', group: '竞品', tags: '美妆，日更' });
    expect(extra).toMatchObject({ screens: 2, backfill: 2, filters: { minLikes: 300 }, note: '竞品 A', group: '竞品', tags: ['美妆', '日更'], active: true });
    const first = await runOnce(monitor.id, [page(1, 4), page(1, 6)]);
    expect(first.plan).toMatchObject({ screens: 2, first: true });
    expect(first.summary).toMatchObject({ first: true, screens: 2, recorded: 2, fresh: 0 });
    let recs = monx.records();
    expect(recs.every((r) => !r.isNew)).toBe(true);
    // 回填按页面顺序取最近 2 条符合筛选的（第 1、2 条点赞不够 300）
    expect(recs.map((r) => r.title).sort()).toEqual(['主页作品标题第3条', '主页作品标题第4条']);
    expect(notes.filter((n) => n.event === 'monitor_new')).toEqual([]);

    now += 31 * 60_000;
    const second = await runOnce(monitor.id, [page(0, 6), page(0, 9)]);
    expect(second.summary).toMatchObject({ first: false, fresh: 3 });
    recs = monx.records().filter((r) => r.isNew);
    expect(recs.map((r) => r.title).sort()).toEqual(['主页作品标题第7条', '主页作品标题第8条', '主页作品标题第9条']);
    // 第 0 条点赞 0 → 被筛掉；底座那份「新内容」提醒被压住，只发附加流程这一条
    expect(second.summary!.filtered).toBeGreaterThanOrEqual(1);
    const mon = notes.filter((n) => n.event === 'monitor_new');
    expect(mon).toHaveLength(1);
    expect(mon[0].key!.startsWith('monx:')).toBe(true);
    expect(mon[0].title).toContain('3');

    // 静音：不提醒（底座那份也不发）
    monx.setMuted(monitor.id, true);
    now += 31 * 60_000;
    await runOnce(monitor.id, [page(8, 12)]);
    expect(notes.filter((n) => n.event === 'monitor_new')).toHaveLength(1);
  });

  it('加附加设置之前就有的监控：用底座历史当「见过」，不把旧作品当新的', async () => {
    const t = svc.saveMonitor({ platform: 'douyin', kind: 'profile', query: PROFILE, intervalHours: 0 });
    svc.beginMonitor(t.id, 'manual');
    await svc.ingestMonitor(t.id, page(1, 3));
    const legacy = legacySeen(coreMonitors().find((x) => x.id === t.id)!);
    expect(legacy.length).toBeGreaterThanOrEqual(3);
    now += 31 * 60_000;
    const r = await runOnce(t.id, [page(1, 4)]);
    expect(r.plan.first).toBe(false);
    expect(r.summary).toMatchObject({ fresh: 1, recorded: 1 });
    expect(monx.records()[0].title).toBe('主页作品标题第4条');
  });

  it('翻得深就查得稀；每轮上限', () => {
    expect(() => monx.save({ platform: 'douyin', kind: 'profile', query: PROFILE, intervalHours: 3, screens: 31 })).toThrow(/6/);
    const { extra } = monx.save({ platform: 'douyin', kind: 'profile', query: PROFILE, intervalHours: 12, screens: 500, filters: { perRunCap: 9999 } });
    expect(extra.screens).toBe(100);
    expect(extra.filters.perRunCap).toBe(1000);
  });

  it('页面出现验证：平台进入冷却，这一轮停下', async () => {
    const { monitor } = monx.save({ platform: 'douyin', kind: 'profile', query: PROFILE, screens: 3 });
    monx.prepare(monitor.id);
    const r = await monx.ingest(monitor.id, { ...page(1, 2), text: '请完成安全验证 向右拖动滑块' }, 1);
    expect(r.stop).toBe('risk');
    expect(() => svc.gate('douyin', 'manual')).toThrow();
    const s = await monx.finish(monitor.id);
    expect(s?.stop).toBe('risk');
  });
});

describe('暂停 / 启用 / 批量删除', () => {
  it('暂停 = 底座改成只手动，原间隔记着；启用还原', () => {
    const a = monx.save({ platform: 'douyin', kind: 'profile', query: PROFILE, intervalHours: 6 }).monitor;
    const b = monx.save({ platform: 'douyin', kind: 'keyword', query: '咖啡', intervalHours: 12 }).monitor;
    expect(monx.setActive([a.id, b.id], false)).toBe(2);
    expect(coreMonitors().every((x) => x.intervalHours === 0)).toBe(true);
    expect(monx.extra(a.id)).toMatchObject({ active: false, pausedInterval: 6 });
    expect(monx.setActive([a.id], true)).toBe(1);
    expect(coreMonitors().find((x) => x.id === a.id)!.intervalHours).toBe(6);
    expect(monx.extra(a.id).pausedInterval).toBeUndefined();
    expect(monx.remove([a.id, b.id], true)).toBe(2);
    expect(coreMonitors()).toHaveLength(0);
    expect(monx.extras()).toEqual({});
  });
});

describe('带去发布只认本人作品', () => {
  it('别人的作品不能转发；在「本账号作品」里的、或你本人主页上的可以', async () => {
    const { monitor } = monx.save({ platform: 'douyin', kind: 'profile', query: PROFILE, backfill: 5 });
    await runOnce(monitor.id, [page(1, 2)]);
    const rec = monx.records()[0];
    expect(() => monx.forward(rec.id)).toThrow(/本人/);
    io.write('creator-hub/works.json', { byPlatform: { douyin: { items: [{ id: 'w', title: rec.title, url: rec.url }] } }, snapshots: [] });
    expect(monx.forward(rec.id)).toMatchObject({ platform: 'douyin', url: rec.url, title: rec.title });

    svc.setProfile('twitter', 'https://x.com/me');
    const mine = monx.save({ platform: 'twitter', kind: 'profile', query: 'https://x.com/me' }).monitor;
    expect(monx.isOwn({ platform: 'twitter', monitorId: mine.id, title: 'x', url: 'https://x.com/me/status/1' })).toBe(true);
    const other = monx.save({ platform: 'twitter', kind: 'profile', query: 'https://x.com/other' }).monitor;
    expect(monx.isOwn({ platform: 'twitter', monitorId: other.id, title: 'x', url: 'https://x.com/other/status/1' })).toBe(false);
  });
});

describe('识别目标（分享文案 / 短链 / @用户名）', () => {
  it('短链只跟一次跳转，落地域名必须是该平台；作品链接推出主页', async () => {
    const r = await monx.detect('长按复制此条消息，打开抖音搜索，查看TA的更多作品。 https://v.douyin.com/AbC12/', '');
    expect(fetched).toEqual(['https://v.douyin.com/AbC12/']);
    expect(r).toEqual({ platform: 'douyin', url: 'https://www.douyin.com/user/xyz?previous_page=app', kind: 'profile', via: 'short' });

    redirect = 'https://evil.example.com/user/1';
    await expect(monx.detect('https://v.douyin.com/zz/', '')).rejects.toThrow();

    expect(await monx.detect('https://www.tiktok.com/@cook/video/123?is_from_webapp=1', '')).toEqual({ platform: 'tiktok', url: 'https://www.tiktok.com/@cook', kind: 'profile', via: 'link', derived: true });
    expect(await monx.detect('https://www.douyin.com/video/7300', '')).toMatchObject({ kind: 'work' });
    await expect(monx.detect('@jack', '')).rejects.toThrow();
    expect(await monx.detect('@jack', 'twitter')).toEqual({ platform: 'twitter', url: 'https://x.com/jack', kind: 'profile', via: 'handle' });
    await expect(monx.detect('随便一段话', '')).rejects.toThrow();
    await expect(monx.detect('https://example.com/a', '')).rejects.toThrow();
  });
});
