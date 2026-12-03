/**
 * 链接下载主流程：识别分享文案、展开短链接、挑页面上的媒体、核对本人作品、按顺序保存、风控停下、断点重试、取消。
 * 核心与 fetch 都是假的（内存文件 + 本机构造的响应），页面全是假数据，不访问任何平台。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CREATOR_PLATFORMS } from '../../../../shared/creatorHub/platforms';
import type { DownloadOptions, PageCapture } from '../../../../shared/creatorHub/types';
import { DATA_DIR, type HubCore } from '../core';
import type { LinkDlRecord } from './dto';
import type { SessionFetch } from './fetcher';
import { busy, cancelDownload, checkLinkWork, MAX_IMAGES, parseShare, pickMedia, resolveShortLink, runLinkDownload, sanitizeExtra, type RunDeps, type WorkExtra } from './linkDownload';

let dir = '';
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'ch-linkdl-')); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

const VIDEO_PAGE = 'https://www.douyin.com/video/7300000000000000001';
const NOTE_PAGE = 'https://www.xiaohongshu.com/explore/65aa00bb11cc22dd33ee44ff?xsec_token=TOK';

function fakeCore(opts: { nickname?: Record<string, string>; downloadBase?: HubCore['downloadBase']; downloadOptions?: Partial<DownloadOptions> } = {}) {
  const files = new Map<string, unknown>();
  files.set(`${DATA_DIR}/state.json`, {
    profiles: Object.fromEntries(Object.entries(opts.nickname ?? { douyin: '测试号小明', xiaohongshu: '测试号小红' }).map(([k, v]) => [k, { platform: k, nickname: v }])),
    accounts: {},
  });
  const log = { audit: [] as string[], trips: [] as string[], readOk: [] as string[] };
  const core = {
    io: {
      read: <T>(rel: string, fb: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fb),
      write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
      dataPath: (rel: string) => join(dir, rel),
    },
    def: (p: unknown) => {
      const d = CREATOR_PLATFORMS.find((x) => x.id === p);
      if (!d) throw new Error(`bad platform ${String(p)}`);
      return d;
    },
    platforms: () => CREATOR_PLATFORMS,
    trip: (p: string, risk: string) => { log.trips.push(p); return `平台要求验证（${risk}）`; },
    readOk: (p: string) => { log.readOk.push(p); },
    audit: (action: string) => { log.audit.push(action); },
    downloadDir: () => join(dir, 'dl'),
    settings: () => ({ downloadOptions: { byPlatform: true, naming: 'date-title', saveCover: true, onExists: 'rename', ...opts.downloadOptions } }),
    ...(opts.downloadBase ? { downloadBase: opts.downloadBase } : {}),
  };
  return { core: core as unknown as HubCore, files, log };
}

/** 按地址回放响应；记下每次请求的地址与头 */
function fakeFetch(routes: Record<string, (init: Record<string, unknown>) => Response>) {
  const calls: Array<{ url: string; headers: Record<string, string> }> = [];
  const fn: SessionFetch = async (url, init = {}) => {
    calls.push({ url, headers: { ...((init.headers as Record<string, string>) || {}) } });
    const r = routes[url];
    if (!r) return new Response('not found', { status: 404 });
    return r(init);
  };
  return { fn, calls };
}

const video = (...b: number[]) => () => new Response(new Uint8Array(b), { status: 200, headers: { 'content-type': 'video/mp4' } });
const jpeg = (...b: number[]) => () => new Response(new Uint8Array(b), { status: 200, headers: { 'content-type': 'image/jpeg' } });

function deps(core: HubCore, fetch: SessionFetch, store: { list: LinkDlRecord[] }, emit = vi.fn()): RunDeps & { emit: typeof emit; covers: Record<string, string> } {
  const covers: Record<string, string> = {};
  return {
    core,
    fetch,
    coversDir: join(dir, 'covers'),
    allowLoopback: false,
    readRecords: () => JSON.parse(JSON.stringify(store.list)),
    writeRecords: (l) => { store.list = JSON.parse(JSON.stringify(l)); },
    setCover: (k, f) => { covers[k] = f; },
    emit,
    covers,
    now: () => 1_700_000_000_000,
  };
}

const page = (url: string, text = '作品页'): PageCapture => ({ url, title: '周末露营 - 抖音', text, links: [], media: [] });
const extra = (over: Partial<WorkExtra>): WorkExtra => sanitizeExtra({ items: [], cover: '', title: '', hints: { links: [], texts: [], meta: [] }, ...over });

describe('parseShare / resolveShortLink', () => {
  const defs = CREATOR_PLATFORMS;

  it('作品页地址：认平台、取作品 id；已保存过的带上记录 id', async () => {
    const r = await parseShare(`看看 ${VIDEO_PAGE}?share=1 复制打开`, { defs, findExisting: (_p, key) => (key === 'douyin:7300000000000000001' ? 'rec-1' : undefined) });
    expect(r).toMatchObject({ url: VIDEO_PAGE, platform: 'douyin', supported: true, kind: 'video', workId: '7300000000000000001', existing: 'rec-1', others: 0 });
  });

  it('短链接先展开；展开不了也让打开页面后再核对', async () => {
    const ok = await parseShare('https://v.douyin.com/abc/', { defs, resolve: async () => VIDEO_PAGE });
    expect(ok).toMatchObject({ url: VIDEO_PAGE, supported: true, original: 'https://v.douyin.com/abc/' });
    const no = await parseShare('https://v.douyin.com/abc/', { defs, resolve: async () => '' });
    expect(no).toMatchObject({ platform: 'douyin', supported: true, unresolved: true, url: 'https://v.douyin.com/abc/' });
  });

  it('不支持的平台、不是作品页、没有链接、认不出平台：都写明原因', async () => {
    expect(await parseShare('https://www.bilibili.com/video/BV1xx', { defs })).toMatchObject({ platform: 'bilibili', supported: false, reason: expect.stringMatching(/平台后台自带的下载/) });
    expect(await parseShare('https://channels.weixin.qq.com/web/x', { defs })).toMatchObject({ supported: false, reason: expect.stringMatching(/加密/) });
    expect(await parseShare('https://www.douyin.com/user/self', { defs })).toMatchObject({ supported: false, reason: expect.stringMatching(/不是作品页/) });
    expect(await parseShare('没有链接', { defs })).toMatchObject({ supported: false, url: '' });
    expect(await parseShare('https://example.com/a', { defs })).toMatchObject({ supported: false, platform: '' });
    expect(await parseShare('a https://example.com/x b https://www.douyin.com/video/12345678', { defs })).toMatchObject({ platform: 'douyin', others: 1 });
  });

  it('展开短链接：只跟平台 / 短链接域名的跳转，跳到别处就不认；不跟太多跳', async () => {
    const hop = (to: string) => async () => new Response(null, { status: 302, headers: { location: to } });
    expect(await resolveShortLink(hop(VIDEO_PAGE), 'https://v.douyin.com/abc/', defs)).toBe(VIDEO_PAGE);
    expect(await resolveShortLink(hop('https://evil.example/phish'), 'https://v.douyin.com/abc/', defs)).toBe('');
    expect(await resolveShortLink(hop('javascript:alert(1)'), 'https://v.douyin.com/abc/', defs)).toBe('');
    expect(await resolveShortLink(hop('https://v.douyin.com/again/'), 'https://v.douyin.com/abc/', defs)).toBe('');
    expect(await resolveShortLink(async () => { throw new Error('offline'); }, 'https://v.douyin.com/abc/', defs)).toBe('');
    let manual = '';
    await resolveShortLink(async (_u, init) => { manual = String(init?.redirect); return new Response(null, { status: 302, headers: { location: VIDEO_PAGE } }); }, 'https://v.douyin.com/abc/', defs);
    expect(manual).toBe('manual');
  });
});

describe('pickMedia', () => {
  it('视频作品只存一个；分段流（blob）写明跳过；私网地址不取；没给就退回页面 <video>', () => {
    const p = { ...page(VIDEO_PAGE), media: ['blob:https://www.douyin.com/x', 'https://v.example/fallback.mp4'] };
    expect(pickMedia(p, extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }, { type: 'video', src: 'https://v.example/b.mp4' }] }), false).files)
      .toEqual([{ kind: 'video', src: 'https://v.example/a.mp4' }]);
    expect(pickMedia(p, extra({ items: [{ type: 'video', src: 'http://192.168.1.2/a.mp4' }] }), false).files).toEqual([{ kind: 'video', src: 'https://v.example/fallback.mp4' }]);
    const blobOnly = pickMedia({ ...p, media: ['blob:x'] }, extra({ items: [{ type: 'video', src: 'blob:https://www.douyin.com/y' }] }), false);
    expect(blobOnly).toMatchObject({ files: [], blobOnly: true });
    expect(pickMedia({ ...p, media: [] }, extra({ items: [{ type: 'video', src: 'http://127.0.0.1:9/a.mp4' }] }), true).files).toHaveLength(1);
  });

  it('图集按页面顺序、去重；轮播里的分段视频写进说明；超过上限只取前面', () => {
    const r = pickMedia(page(NOTE_PAGE), extra({
      items: [
        { type: 'image', src: 'https://i.example/1.jpg' },
        { type: 'video', src: 'blob:https://www.xiaohongshu.com/v' },
        { type: 'image', src: 'https://i.example/2.jpg' },
        { type: 'image', src: 'https://i.example/1.jpg' },
      ],
    }), false);
    expect(r.kind).toBe('images');
    expect(r.files.map((f) => f.src)).toEqual(['https://i.example/1.jpg', 'https://i.example/2.jpg']);
    expect(r.notes.join()).toMatch(/第 2 项/);
    const many = pickMedia(page(NOTE_PAGE), extra({ items: Array.from({ length: 50 }, (_, i) => ({ type: 'image' as const, src: `https://i.example/${i}.jpg` })) }), false);
    expect(many.files).toHaveLength(MAX_IMAGES);
    expect(many.notes.join()).toMatch(new RegExp(String(MAX_IMAGES)));
  });
});

describe('checkLinkWork（核对，不下载）', () => {
  it('不支持的平台 / 风控 / 不是作品页 / 没有身份 / 不是本人 / 没有媒体：各自明确拒绝', () => {
    const { core, log } = fakeCore();
    const ok = extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], hints: { links: [], texts: ['测试号小明'], meta: [] } });
    const code = (fn: () => unknown) => { try { fn(); return ''; } catch (e) { return (e as { code?: string }).code; } };
    expect(code(() => checkLinkWork(core, { platform: 'youtube', page: page('https://www.youtube.com/watch?v=x'), extra: ok }, false))).toBe('UNSUPPORTED');
    expect(code(() => checkLinkWork(core, { platform: 'douyin', page: page(VIDEO_PAGE, '请完成安全验证'), extra: ok }, false))).toBe('RISK');
    expect(log.trips).toEqual(['douyin']);
    expect(code(() => checkLinkWork(core, { platform: 'douyin', page: page('https://www.douyin.com/user/self'), extra: ok }, false))).toBe('WRONG_PAGE');
    expect(code(() => checkLinkWork(core, { platform: 'douyin', page: page('https://www.tiktok.com/@a/video/123456789'), extra: ok }, false))).toBe('WRONG_PAGE');
    expect(code(() => checkLinkWork(fakeCore({ nickname: {} }).core, { platform: 'douyin', page: page(VIDEO_PAGE), extra: ok }, false))).toBe('NO_IDENTITY');
    expect(code(() => checkLinkWork(core, { platform: 'douyin', page: page(VIDEO_PAGE), extra: { ...ok, hints: { links: [], texts: ['别的作者'], meta: [] } } }, false))).toBe('NOT_OWN');
    expect(log.audit).toContain('library.dl.refuse');
    expect(code(() => checkLinkWork(core, { platform: 'douyin', page: page(VIDEO_PAGE), extra: { ...ok, items: [{ type: 'video', src: 'blob:https://www.douyin.com/x' }] } }, false))).toBe('NO_MEDIA');
    const c = checkLinkWork(core, { platform: 'douyin', page: page(VIDEO_PAGE), extra: ok }, false);
    expect(c).toMatchObject({ platform: 'douyin', proof: 'nickname', kind: 'video', title: '周末露营', workId: '7300000000000000001' });
    expect(log.readOk).toContain('douyin');
  });

  it('拒绝时的文案就是「只限你本人的作品」', () => {
    const { core } = fakeCore();
    expect(() => checkLinkWork(core, { platform: 'douyin', page: page(VIDEO_PAGE), extra: extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], hints: { links: [], texts: ['别人'], meta: [] } }) }, false))
      .toThrow(/只限你本人的作品/);
  });
});

describe('runLinkDownload', () => {
  it('本人视频作品：存到下载目录、记实际路径与字节、封面进缓存并在视频旁放 .cover.jpg', async () => {
    const { core, log } = fakeCore();
    const f = fakeFetch({ 'https://v.example/a.mp4': video(1, 2, 3, 4), 'https://p.example/c.jpg': jpeg(0xff, 0xd8) });
    const store = { list: [] as LinkDlRecord[] };
    const d = deps(core, f.fn, store);
    const rec = await runLinkDownload(d, {
      platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE),
      extra: extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], cover: 'https://p.example/c.jpg', hints: { links: [], texts: ['测试号小明'], meta: [] } }),
    });
    expect(rec).toMatchObject({ state: 'done', kind: 'video', bytes: 4, proof: 'nickname', title: '周末露营', attempts: 1 });
    const file = rec.files[0].path;
    expect(file.startsWith(join(dir, 'dl'))).toBe(true);
    expect(file.endsWith('-7300000000000000001.mp4')).toBe(true);
    expect([...readFileSync(file)]).toEqual([1, 2, 3, 4]);
    expect(rec.cover).toBe(file.replace(/\.mp4$/, '.cover.jpg'));
    expect(existsSync(rec.cover!)).toBe(true);
    expect(d.covers['https://www.douyin.com/video/7300000000000000001']).toMatch(/covers/);
    expect(store.list).toHaveLength(1);
    expect(d.emit).toHaveBeenCalledWith('library.dl.progress', expect.objectContaining({ id: rec.id, count: 1, index: 1 }));
    expect(log.audit).toContain('library.dl');
    expect(busy()).toBe(false);
    // 再存一次：已经保存过，不重复下载
    const again = await runLinkDownload(d, { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], hints: { links: [], texts: ['测试号小明'], meta: [] } }) });
    expect(again.id).toBe(rec.id);
    expect(again.notes?.join()).toMatch(/已经保存过/);
    expect(f.calls.filter((c) => c.url.endsWith('a.mp4'))).toHaveLength(1);
  });

  it('图集：按页面顺序编号存进同一个文件夹；没有封面就用第一张', async () => {
    const { core } = fakeCore();
    const f = fakeFetch({ 'https://i.example/1.jpg': jpeg(1), 'https://i.example/2.jpg': jpeg(2), 'https://i.example/3.jpg': jpeg(3) });
    const store = { list: [] as LinkDlRecord[] };
    const rec = await runLinkDownload(deps(core, f.fn, store), {
      platform: 'xiaohongshu', url: NOTE_PAGE, page: { ...page(NOTE_PAGE), title: '海边日落 - 小红书' },
      extra: extra({ items: [1, 2, 3].map((i) => ({ type: 'image' as const, src: `https://i.example/${i}.jpg` })), hints: { links: [['测试号小红', 'https://www.xiaohongshu.com/user/profile/abc']], texts: [], meta: [] } }),
    });
    expect(rec).toMatchObject({ state: 'done', kind: 'images', title: '海边日落' });
    expect(readdirSync(rec.dir!).sort()).toEqual(['01.jpg', '02.jpg', '03.jpg']);
    expect(rec.files.map((x) => [...readFileSync(x.path)][0])).toEqual([1, 2, 3]);
    expect(rec.cover).toBe(join(rec.dir!, '01.jpg'));
    expect(rec.url).toBe(NOTE_PAGE);
  });

  it('别人的作品 / 风控页：拒绝，一个字节都不下、不写记录', async () => {
    const { core, log } = fakeCore();
    const f = fakeFetch({ 'https://v.example/a.mp4': video(1) });
    const store = { list: [] as LinkDlRecord[] };
    const x = extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], hints: { links: [], texts: ['别人家的号'], meta: [] } });
    await expect(runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x })).rejects.toMatchObject({ code: 'NOT_OWN' });
    await expect(runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE, 'Please verify you are human'), extra: x })).rejects.toMatchObject({ code: 'RISK' });
    expect(log.trips).toEqual(['douyin']);
    expect(f.calls).toHaveLength(0);
    expect(store.list).toEqual([]);
  });

  it('断点重试：上次下到一半，重试带 Range 接着下，沿用同一条记录与同一个文件', async () => {
    const { core } = fakeCore();
    let round = 0;
    const f = fakeFetch({
      'https://v.example/big.mp4': () => {
        round += 1;
        return round === 1
          ? new Response(new Uint8Array([1, 2, 3, 4]), { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '10' } })
          : new Response(new Uint8Array([5, 6, 7, 8, 9, 10]), { status: 206, headers: { 'content-type': 'video/mp4', 'content-range': 'bytes 4-9/10' } });
      },
    });
    const store = { list: [] as LinkDlRecord[] };
    const x = extra({ items: [{ type: 'video', src: 'https://v.example/big.mp4' }], hints: { links: [], texts: ['测试号小明'], meta: [] } });
    const first = await runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x });
    expect(first.state).toBe('failed');
    expect(first.error).toMatch(/没下完/);
    expect(readFileSync(`${first.files[0].path}.part`).length).toBe(4);
    const second = await runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x, retryOf: first.id });
    expect(f.calls[1].headers.Range).toBe('bytes=4-');
    expect(second).toMatchObject({ id: first.id, state: 'done', attempts: 2, bytes: 10 });
    expect(second.files[0].path).toBe(first.files[0].path);
    expect([...readFileSync(second.files[0].path)]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(store.list).toHaveLength(1);
  });

  it('重试时页面已经是别的作品：不接着写旧记录', async () => {
    const { core } = fakeCore();
    const f = fakeFetch({ 'https://v.example/a.mp4': video(1), 'https://v.example/b.mp4': video(2) });
    const store = { list: [] as LinkDlRecord[] };
    const hints = { links: [] as Array<[string, string]>, texts: ['测试号小明'], meta: [] as string[] };
    const a = await runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], hints }) });
    const other = 'https://www.douyin.com/video/7300000000000000099';
    const b = await runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: other, page: page(other), extra: extra({ items: [{ type: 'video', src: 'https://v.example/b.mp4' }], hints }), retryOf: a.id });
    expect(b.id).not.toBe(a.id);
    expect(b.attempts).toBe(1);
    expect(store.list).toHaveLength(2);
  });

  it('按「设置 → 下载」：用核心给的保存位置；同名跳过时明确拒绝；关了存封面就不写 .cover.jpg', async () => {
    const custom = vi.fn((_p: string, name: string) => join(dir, 'custom', `2026-12-02-${name}`));
    const { core } = fakeCore({ downloadBase: custom, downloadOptions: { saveCover: false } });
    const f = fakeFetch({ 'https://v.example/a.mp4': video(1, 2), 'https://p.example/c.jpg': jpeg(0xff) });
    const store = { list: [] as LinkDlRecord[] };
    const x = extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], cover: 'https://p.example/c.jpg', hints: { links: [], texts: ['测试号小明'], meta: [] } });
    const rec = await runLinkDownload(deps(core, f.fn, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x });
    expect(custom).toHaveBeenCalledWith('douyin', expect.stringMatching(/^周末露营-7300000000000000001$/));
    expect(rec.files[0].path).toBe(join(dir, 'custom', '2026-12-02-周末露营-7300000000000000001.mp4'));
    expect(existsSync(rec.files[0].path.replace(/\.mp4$/, '.cover.jpg'))).toBe(false);
    expect(rec.cover).toMatch(/covers/);

    const skip = fakeCore({ downloadBase: () => '' });
    await expect(runLinkDownload(deps(skip.core, f.fn, { list: [] }), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x })).rejects.toMatchObject({ code: 'EXISTS' });
  });

  it('取消：停下、记成没下完、可以再重试；一次只下一条', async () => {
    const { core } = fakeCore();
    const f: SessionFetch = async (_u, init) => {
      const signal = init?.signal as AbortSignal;
      const body = new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(new Uint8Array([1, 2, 3]));
          signal.addEventListener('abort', () => c.error(new Error('aborted')));
        },
      });
      return new Response(body, { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '100' } });
    };
    const store = { list: [] as LinkDlRecord[] };
    const emit = vi.fn((_e: string, p: any) => { setTimeout(() => cancelDownload(String(p.id)), 30); });
    const x = extra({ items: [{ type: 'video', src: 'https://v.example/a.mp4' }], hints: { links: [], texts: ['测试号小明'], meta: [] } });
    const run = runLinkDownload(deps(core, f, store, emit), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x });
    await new Promise((r) => setTimeout(r, 5));
    expect(busy()).toBe(true);
    await expect(runLinkDownload(deps(core, f, store), { platform: 'douyin', url: VIDEO_PAGE, page: page(VIDEO_PAGE), extra: x })).rejects.toMatchObject({ code: 'BUSY' });
    await expect(run).rejects.toMatchObject({ code: 'CANCELLED' });
    expect(busy()).toBe(false);
    expect(store.list[0]).toMatchObject({ state: 'failed', error: expect.stringMatching(/已取消/) });
    expect(store.list[0].files[0].bytes).toBe(3);
  });
});
