import { beforeEach, describe, expect, it } from 'vitest';
import { DUP_WINDOW_MS, PREPARING_STALE_MS, PUB_FILE, PublishStore, normalizeContent, normalizeOpts } from './store';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
  };
}

const T0 = Date.UTC(2026, 11, 2, 2, 0, 0);
let now = T0;
let io: ReturnType<typeof memIo>;
let store: PublishStore;
const existing = new Set(['/m/a.mp4', '/m/b.mp4', '/m/1.jpg', '/m/2.jpg', '/m/cover.jpg']);

const content = (over: Record<string, unknown> = {}) => ({ kind: 'video', title: '山野日记', body: '周末去山里走了走', topics: '#户外', media: ['/m/a.mp4'], ...over });
const save = (over: Record<string, unknown> = {}) => store.upsert({
  content: content(),
  action: 'publish',
  targets: [{ platform: 'douyin', opts: {} }, { platform: 'kuaishou', opts: {} }],
  schedule: { mode: 'draft' },
  ...over,
});

beforeEach(() => {
  now = T0;
  io = memIo();
  store = new PublishStore({ read: io.read, write: io.write, now: () => now, exists: (p) => existing.has(p) });
});

describe('收紧界面传来的数据', () => {
  it('内容：只收绝对路径且存在的媒体，话题去 #，纯文本丢媒体，封面只认图片格式', () => {
    const c = normalizeContent({ kind: 'video', title: ' t ', media: ['/m/a.mp4', 'rel.mp4', '/m/missing.mp4', '/m/a.mp4'], topics: '#a #b', cover: '/m/a.mp4' }, (p) => existing.has(p));
    expect(c.media).toEqual(['/m/a.mp4']);
    expect(c.topics).toEqual(['a', 'b']);
    expect(c.title).toBe('t');
    expect(c.cover).toBeUndefined();
    expect(normalizeContent({ kind: 'text', media: ['/m/a.mp4'] }, () => true).media).toEqual([]);
    expect(normalizeContent({ kind: 'bogus' }).kind).toBe('video');
  });
  it('平台选项：只收认识的键与枚举，类型不对的丢掉', () => {
    const o = normalizeOpts('douyin', { visibility: 'friends', allowSave: 'yes', evil: 1, tid: '21' });
    expect(o).toEqual({ visibility: 'friends', tid: 21 });
    expect(normalizeOpts('tiktok', { visibility: 'friends' }).visibility).toBe('friends');
    expect(normalizeOpts('douyin', { visibility: 'only_me' }).visibility).toBeUndefined();
    expect(normalizeOpts('bilibili', { statement: 99, copyright: 'stolen' })).toEqual({});
    expect(normalizeOpts('youtube', { madeForKids: false }).madeForKids).toBe(false);
  });
});

describe('草稿、排期、错峰（N04 / N07 / N09）', () => {
  it('存为草稿不排期；一键入队后按错峰时间排', () => {
    const p = save();
    expect(p.targets.map((t) => t.state)).toEqual(['draft', 'draft']);
    expect(store.due()).toEqual([]);
    const q = store.enqueue(p.id, { mode: 'stagger', at: T0 + 3_600_000, gapMin: 15 });
    expect(q.targets.map((t) => t.at)).toEqual([T0 + 3_600_000, T0 + 3_600_000 + 15 * 60_000]);
    expect(store.summary().scheduled).toHaveLength(2);
    now = T0 + 3_600_000 + 1000;
    expect(store.due().map((d) => d.platform)).toEqual(['douyin']);
    now += 15 * 60_000;
    expect(store.due().map((d) => d.platform)).toEqual(['douyin', 'kuaishou']);
  });
  it('定时时间在过去 / 太远被拒；核对不过的内容不能排期', () => {
    expect(() => save({ schedule: { mode: 'at', at: T0 - 3_600_000 } })).toThrow(/晚于现在/);
    expect(() => save({ schedule: { mode: 'at', at: T0 + 100 * 86_400_000 } })).toThrow(/90 天/);
    expect(() => save({ targets: [{ platform: 'bilibili', opts: {} }], schedule: { mode: 'now' } })).toThrow(/核对/);
    // 草稿不核对，先存下来以后再改
    expect(save({ targets: [{ platform: 'bilibili', opts: {} }] }).targets[0].state).toBe('draft');
  });
  it('有平台已在准备 / 已发出的发布不能再改内容（只能复制为新内容）', () => {
    const p = save({ schedule: { mode: 'now' } });
    store.claim(p.id, 'douyin');
    expect(() => store.upsert({ id: p.id, content: content({ title: '改' }), targets: [{ platform: 'douyin' }], schedule: { mode: 'draft' } })).toThrow(/复制为新内容/);
    const copy = store.duplicate(p.id);
    expect(copy.id).not.toBe(p.id);
    expect(copy.targets.every((t) => t.state === 'draft')).toBe(true);
  });
});

describe('准备与人工核对（N12：防重、结果待核对、不自动重发）', () => {
  it('同一平台同一份内容 24 小时内再准备会被拦下，要你确认才放行；过了窗口不拦', () => {
    const a = save({ schedule: { mode: 'now' } });
    expect(store.claim(a.id, 'douyin').ok).toBe(true);
    store.mark(a.id, 'douyin', 'handback');
    const b = save({ schedule: { mode: 'now' } });
    const r = store.claim(b.id, 'douyin');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.duplicate).toMatchObject({ id: a.id, platform: 'douyin', state: 'handback' });
    expect(store.get(b.id).targets[0].state).toBe('ready');
    expect(store.claim(b.id, 'douyin', true).ok).toBe(true);
    // 另一平台不算重复
    expect(store.claim(b.id, 'kuaishou').ok).toBe(true);
    // 窗口外不拦
    const c = save({ schedule: { mode: 'now' } });
    now += DUP_WINDOW_MS + 1000;
    expect(store.claim(c.id, 'douyin').ok).toBe(true);
  });
  it('改了正文就不算重复', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    const b = save({ content: content({ body: '换了一段话' }), schedule: { mode: 'now' } });
    expect(store.claim(b.id, 'douyin').ok).toBe(true);
  });
  it('状态推进：准备好 → 你点了发布（待核对）→ 你核对已发布；待核对的不能被再次领取', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    store.mark(a.id, 'douyin', 'handback', { note: '已打开' });
    store.mark(a.id, 'douyin', 'review');
    expect(() => store.claim(a.id, 'douyin')).toThrow();
    expect(() => store.mark(a.id, 'douyin', 'scheduled')).toThrow();
    const p = store.mark(a.id, 'douyin', 'published');
    expect(p.targets[0].state).toBe('published');
    expect(p.targets[0].history.map((h) => h.state)).toEqual(['ready', 'preparing', 'handback', 'review', 'published']);
    expect(() => store.mark(a.id, 'douyin', 'ready')).toThrow();
  });
  it('核对没发出去：回到等你点发布，可以再准备（同一条自己不算重复）', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    store.mark(a.id, 'douyin', 'handback');
    store.mark(a.id, 'douyin', 'review');
    store.mark(a.id, 'douyin', 'handback', { note: '平台上没看到' });
    expect(store.claim(a.id, 'douyin').ok).toBe(true);
  });
  it('准备了太久没回音：标未完成，不自动重来', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    now += PREPARING_STALE_MS + 1;
    expect(store.due()).toEqual([]);
    expect(store.get(a.id).targets[0].state).toBe('failed');
  });
  it('排期到点但发布页被占（N15）：回到排期并写明原因，下次再试', () => {
    const a = save({ schedule: { mode: 'at', at: T0 + 60_000 } });
    now = T0 + 120_000;
    expect(store.claim(a.id, 'douyin').ok).toBe(true);
    const p = store.mark(a.id, 'douyin', 'scheduled', { waitReason: '发布页被占' });
    expect(p.targets[0]).toMatchObject({ state: 'scheduled', waitReason: '发布页被占' });
    expect(store.due().map((d) => d.platform)).toContain('douyin');
  });
  it('发布页被占：同平台另一条在准备 / 等你点发布时算占用，你点完发布（待核对）后不算', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    store.mark(a.id, 'douyin', 'handback');
    const b = save({ content: content({ body: '另一条' }), schedule: { mode: 'now' } });
    expect(store.busyFor(b.id, 'douyin')).toMatchObject({ id: a.id, state: 'handback' });
    expect(store.busyFor(b.id, 'kuaishou')).toBeNull();
    expect(store.busyFor(a.id, 'douyin')).toBeNull();
    store.mark(a.id, 'douyin', 'review');
    expect(store.busyFor(b.id, 'douyin')).toBeNull();
  });
  it('宿主发布任务结果同步：已发布 / 待核对', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    store.claim(a.id, 'kuaishou');
    store.mark(a.id, 'douyin', 'handback', { runId: 'vpub-1' });
    store.mark(a.id, 'kuaishou', 'handback', { runId: 'vpub-1' });
    expect(store.syncRun('vpub-1', [{ id: 'douyin', state: 'published' }, { id: 'kuaishou', state: 'unconfirmed' }])).toBe(2);
    expect(store.get(a.id).targets.map((t) => t.state)).toEqual(['published', 'review']);
    expect(store.syncRun('vpub-1', [{ id: 'kuaishou', state: 'failed' }])).toBe(0);
    expect(store.summary().review).toBe(1);
  });
});

describe('记录管理（N11）', () => {
  it('批量删除跳过还在等你处理的；按状态软归档、恢复、清空', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    store.mark(a.id, 'douyin', 'handback');
    const b = save();
    expect(store.remove([a.id, b.id])).toEqual({ removed: 1, kept: 1 });
    const c = save({ targets: [{ platform: 'douyin' }], schedule: { mode: 'now' } });
    store.cancel(c.id);
    expect(store.archiveByState(['cancelled'])).toBe(1);
    expect(store.list(false).map((p) => p.id)).toEqual([a.id]);
    expect(store.list(true).map((p) => p.id)).toEqual([c.id]);
    expect(store.setArchived([c.id], false)).toBe(1);
    store.setArchived([c.id], true);
    expect(store.purgeArchived()).toBe(1);
    expect(() => store.archiveByState([])).toThrow();
  });
  it('重新入队只动草稿 / 失败 / 已取消的平台', () => {
    const a = save({ schedule: { mode: 'now' } });
    store.claim(a.id, 'douyin');
    store.mark(a.id, 'douyin', 'handback');
    store.cancel(a.id, ['kuaishou']);
    const p = store.enqueue(a.id, { mode: 'at', at: T0 + 3_600_000 });
    expect(p.targets.map((t) => t.state)).toEqual(['handback', 'scheduled']);
  });
  it('数据文件损坏也能打开', () => {
    io.files.set(PUB_FILE, { posts: [null, { id: 1 }, { id: 'ok', targets: [], content: {}, updatedAt: 1 }] });
    expect(store.list().map((p) => p.id)).toEqual(['ok']);
  });
});

describe('YouTube 频道', () => {
  it('当前频道只能选读到的', () => {
    store.setYtChannels([{ name: '主频道', handle: '@main' }, { name: '品牌号' }]);
    expect(store.setYtCurrent('品牌号').current).toBe('品牌号');
    expect(() => store.setYtCurrent('别人的')).toThrow();
  });
});
