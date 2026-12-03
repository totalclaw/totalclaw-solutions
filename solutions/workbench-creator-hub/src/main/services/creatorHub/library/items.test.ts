/**
 * 汇总预览库 · 五个来源统一成条目、本机文件核对、并到本账号作品、摘要计数。全是假数据。
 */
import { describe, expect, it } from 'vitest';
import type { CreatorWork, DownloadRecord, MonitorTarget, PlatformWorks } from '../../../../shared/creatorHub/types';
import type { LinkDlRecord } from './dto';
import { buildLibrary, librarySummary, likesFromMetric, ownWorkUrls, pageKey, sanitizeLibraryItem, type LibrarySources } from './items';

const work = (id: string, url: string, over: Partial<CreatorWork> = {}): CreatorWork => ({
  id, platform: 'douyin', title: `作品${id}`, url, metrics: { likes: 10 }, raw: {}, unverified: [], fetchedAt: 1000, ...over,
});
const works = (items: CreatorWork[]): Record<string, PlatformWorks> => ({
  douyin: { platform: 'douyin', fetchedAt: 1000, sourceUrl: 'https://creator.douyin.com/x', items, dropped: 0 },
});
const linkRec = (over: Partial<LinkDlRecord>): LinkDlRecord => ({
  id: 'L1', at: 2000, updatedAt: 2000, platform: 'douyin', url: 'https://www.douyin.com/video/9', workId: '9', title: '链接作品',
  kind: 'video', state: 'done', files: [{ index: 1, kind: 'video', path: '/dl/a.mp4', bytes: 10, done: true }], bytes: 10, attempts: 1, ...over,
});
const empty = (): LibrarySources => ({ works: {}, monitors: [], coreDownloads: [], hiddenCore: [], linkDownloads: [], uploads: [], collect: [], covers: {} });

describe('pageKey / likesFromMetric / sanitizeLibraryItem', () => {
  it('作品页键忽略查询串、结尾斜杠、大小写；非 http 不算', () => {
    expect(pageKey('https://www.douyin.com/Video/1/?a=1#x')).toBe('https://www.douyin.com/video/1');
    expect(pageKey('file:///etc/passwd')).toBe('');
    expect(pageKey('')).toBe('');
  });

  it('只有写着「赞 / like」的数字才当点赞数', () => {
    expect(likesFromMetric('1.2万赞')).toBe(12000);
    expect(likesFromMetric('3.4K likes')).toBe(3400);
    expect(likesFromMetric('1.2万播放')).toBeNull();
    expect(likesFromMetric(undefined)).toBeNull();
  });

  it('别的功能区给的条目：没 id / 标题丢掉，本机路径只认绝对路径，地址只认 http(s)', () => {
    expect(sanitizeLibraryItem({ id: '', title: 'x' })).toBeNull();
    expect(sanitizeLibraryItem(null)).toBeNull();
    const it = sanitizeLibraryItem({
      id: 'c1', title: '  标题  ', platform: 'nope', url: 'javascript:alert(1)', localPath: 'rel/a.mp4', images: ['/abs/1.jpg', 'x.jpg', 3], cover: 'C:\\c.jpg', likes: 'many', at: '5',
    }, 'collect')!;
    expect(it).toMatchObject({ id: 'c1', source: 'collect', title: '标题', kind: 'video', images: ['/abs/1.jpg'], cover: 'C:\\c.jpg', likes: null, at: 5 });
    expect(it.platform).toBeUndefined();
    expect(it.url).toBeUndefined();
    expect(it.localPath).toBeUndefined();
  });
});

describe('buildLibrary', () => {
  it('本账号作品：带上「本账号作品」下载与链接下载的本机文件，下载不再单列', () => {
    const src = empty();
    src.works = works([work('w1', 'https://www.douyin.com/video/1'), work('w2', 'https://www.douyin.com/video/2'), work('w3', 'https://www.douyin.com/note/7300000000000000003')]);
    src.coreDownloads = [{ id: 'd1', at: 1500, platform: 'douyin', workId: 'w1', title: '作品w1', path: '/dl/w1.mp4', state: 'done' }];
    src.linkDownloads = [linkRec({ id: 'L2', url: 'https://www.douyin.com/video/2', workId: '2', files: [{ index: 1, kind: 'video', path: '/dl/w2.mp4', bytes: 1, done: true }], cover: '/dl/w2.cover.jpg' })];
    const exists = (p: string) => ['/dl/w1.mp4', '/dl/w2.mp4', '/dl/w2.cover.jpg'].includes(p);
    const list = buildLibrary(src, exists);
    const byId = Object.fromEntries(list.map((x) => [x.id, x]));
    expect(byId['own:douyin:w1'].localPath).toBe('/dl/w1.mp4');
    expect(byId['own:douyin:w2']).toMatchObject({ localPath: '/dl/w2.mp4', cover: '/dl/w2.cover.jpg' });
    expect(byId['own:douyin:w3']).toMatchObject({ kind: 'images', likes: 10 });
    expect(byId['own:douyin:w3'].localPath).toBeUndefined();
    expect(list.some((x) => x.source === 'download')).toBe(false);
  });

  it('本机文件已经不在：不当本地已就绪；链接下载一个文件都不在就不列', () => {
    const src = empty();
    src.coreDownloads = [{ id: 'd1', at: 1, platform: 'douyin', workId: 'x', title: 't', path: '/gone.mp4', state: 'done' }];
    src.linkDownloads = [linkRec({ files: [{ index: 1, kind: 'video', path: '/gone2.mp4', bytes: 1, done: true }] })];
    expect(buildLibrary(src, () => false)).toEqual([]);
  });

  it('图集链接下载按顺序带全部图片；被隐藏的「本账号作品」下载不列', () => {
    const src = empty();
    src.linkDownloads = [linkRec({
      kind: 'images',
      files: [
        { index: 2, kind: 'image', path: '/dl/set/02.jpg', bytes: 1, done: true },
        { index: 1, kind: 'image', path: '/dl/set/01.jpg', bytes: 1, done: true },
        { index: 3, kind: 'image', path: '/dl/set/03.jpg', bytes: 0, done: false },
      ],
    })];
    src.coreDownloads = [{ id: 'd9', at: 1, platform: 'douyin', workId: 'z', title: 't', path: '/dl/z.mp4', state: 'done' }];
    src.hiddenCore = ['d9'];
    const list = buildLibrary(src, () => true);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: 'download:L1', kind: 'images', images: ['/dl/set/01.jpg', '/dl/set/02.jpg'], localPath: '/dl/set/01.jpg' });
  });

  it('主页监控：同一条只留最近一次，点赞数从原文换算；封面缓存按作品页找', () => {
    const src = empty();
    const m: MonitorTarget = {
      id: 'm1', platform: 'douyin', kind: 'profile', query: 'https://www.douyin.com/user/X', intervalHours: 24, createdAt: 0,
      runs: [
        { at: 100, url: '', count: 1, newCount: 1, items: [{ key: 'k1', title: '旧标题', metric: '10赞', url: 'https://www.douyin.com/video/5' }] },
        { at: 200, url: '', count: 1, newCount: 0, items: [{ key: 'k1', title: '新标题', metric: '1.5万赞', url: 'https://www.douyin.com/video/5', author: '别人' }] },
      ],
    } as MonitorTarget;
    src.monitors = [m];
    src.covers = { 'https://www.douyin.com/video/5': '/covers/a.jpg' };
    const list = buildLibrary(src, (p) => p === '/covers/a.jpg');
    expect(list).toEqual([expect.objectContaining({ id: 'monitor:m1:k1', source: 'monitor', title: '新标题', likes: 15000, cover: '/covers/a.jpg', author: '别人', at: 200 })]);
  });

  it('本地上传与采集条目；按时间倒序、id 去重', () => {
    const src = empty();
    src.uploads = [{ id: 'u1', at: 50, title: '我的视频', kind: 'video', paths: ['/me/a.mov'] }, { id: 'u2', at: 60, title: '图', kind: 'images', paths: ['/me/1.jpg', '/me/missing.jpg'] }];
    src.collect = [
      { id: 'collect:1', source: 'collect', title: '采集A', kind: 'video', likes: 5, at: 70, localPath: '/gone.mp4' },
      { id: 'collect:1', source: 'collect', title: '重复', kind: 'video', likes: 5, at: 10 },
    ];
    const list = buildLibrary(src, (p) => p !== '/me/missing.jpg' && p !== '/gone.mp4');
    expect(list.map((x) => x.id)).toEqual(['collect:1', 'upload:u2', 'upload:u1']);
    expect(list[0].localPath).toBeUndefined();
    expect(list[1]).toMatchObject({ kind: 'images', images: ['/me/1.jpg'] });
  });
});

describe('librarySummary / ownWorkUrls', () => {
  it('摘要只数数', () => {
    const src = empty();
    src.works = works([work('w1', 'https://www.douyin.com/video/1')]);
    src.coreDownloads = [
      { id: 'd1', at: 1, platform: 'douyin', workId: 'w1', title: '', path: '/a', state: 'done' },
      { id: 'd2', at: 1, platform: 'douyin', workId: 'w1', title: '', state: 'failed' },
    ] as DownloadRecord[];
    src.linkDownloads = [linkRec({}), linkRec({ id: 'L2', files: [{ index: 1, kind: 'video', path: '', bytes: 0, done: false }] })];
    src.uploads = [{ id: 'u', at: 1, title: 't', kind: 'video', paths: ['/x'] }];
    expect(librarySummary(src)).toEqual({ items: 4, local: 3 });
  });

  it('本账号作品地址只取 http(s)', () => {
    expect(ownWorkUrls(works([work('a', 'https://www.douyin.com/video/1'), work('b', ''), work('c', 'javascript:x')]), 'douyin')).toEqual(['https://www.douyin.com/video/1']);
    expect(ownWorkUrls({}, 'douyin')).toEqual([]);
  });
});
