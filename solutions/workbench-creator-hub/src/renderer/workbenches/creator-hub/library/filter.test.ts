/**
 * 汇总预览库 · 合并同一作品、组合筛选、排序、来源计数、J / K 移动。全是假条目。
 */
import { describe, expect, it } from 'vitest';
import type { LibraryItem } from '../../../../shared/creatorHub/types';
import { DEFAULT_FILTER, filterItems, isLocalReady, isTypingTarget, localMedia, mergeDuplicates, sourceCounts, step, type LibraryFilter } from './filter';

const item = (o: Partial<LibraryItem> & Pick<LibraryItem, 'id' | 'source'>): LibraryItem => ({ title: o.id, kind: 'video', likes: null, at: 0, ...o });
const f = (o: Partial<LibraryFilter> = {}): LibraryFilter => ({ ...DEFAULT_FILTER, ...o });

const ALL: LibraryItem[] = [
  item({ id: 'own:douyin:1', source: 'own', platform: 'douyin', url: 'https://www.douyin.com/video/1', title: '露营 vlog', likes: 1200, at: 10 }),
  item({ id: 'download:L1', source: 'download', platform: 'douyin', url: 'https://www.douyin.com/video/1/?x=1', title: '露营 vlog', localPath: '/dl/1.mp4', cover: '/c/1.jpg', at: 30 }),
  item({ id: 'monitor:m:k', source: 'monitor', platform: 'xiaohongshu', url: 'https://www.xiaohongshu.com/explore/abcd', title: '咖啡拉花', author: '别人', likes: 15000, metric: '1.5万赞', kind: 'images', at: 20 }),
  item({ id: 'upload:u1', source: 'upload', title: '我的素材', localPath: '/me/a.mov', at: 5 }),
  item({ id: 'collect:c1', source: 'collect', platform: 'douyin', title: '露营装备清单', author: '装备党', likes: 300, kind: 'text', at: 40 }),
];

describe('mergeDuplicates', () => {
  it('同一作品页的多个来源合成一条：按来源优先级取主条，缺的本机文件 / 封面从别的来源补，时间取最新', () => {
    const m = mergeDuplicates(ALL);
    expect(m.items).toHaveLength(4);
    const own = m.items.find((x) => x.id === 'own:douyin:1')!;
    expect(own).toMatchObject({ source: 'own', localPath: '/dl/1.mp4', cover: '/c/1.jpg', likes: 1200, at: 30 });
    expect(m.aliases.get('own:douyin:1')).toEqual(['own:douyin:1', 'download:L1']);
  });

  it('没有地址 / 平台的条目各自成一条', () => {
    const m = mergeDuplicates([item({ id: 'a', source: 'upload' }), item({ id: 'b', source: 'upload' })]);
    expect(m.items.map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('filterItems', () => {
  it('默认：合并后按时间倒序', () => {
    expect(filterItems(ALL, f(), new Set()).map((x) => x.id)).toEqual(['collect:c1', 'own:douyin:1', 'monitor:m:k', 'upload:u1']);
  });

  it('按来源筛不合并（每个来源看到自己的那条）', () => {
    expect(filterItems(ALL, f({ source: 'download' }), new Set()).map((x) => x.id)).toEqual(['download:L1']);
    expect(filterItems(ALL, f({ source: 'own' }), new Set())[0].localPath).toBeUndefined();
  });

  it('平台视角、类型、点赞门槛（没有点赞数的不显示）', () => {
    expect(filterItems(ALL, f({ scope: 'xiaohongshu' }), new Set()).map((x) => x.id)).toEqual(['monitor:m:k']);
    expect(filterItems(ALL, f({ kind: 'text' }), new Set()).map((x) => x.id)).toEqual(['collect:c1']);
    expect(filterItems(ALL, f({ minLikes: 1000 }), new Set()).map((x) => x.id)).toEqual(['own:douyin:1', 'monitor:m:k']);
    expect(filterItems(ALL, f({ minLikes: Number.NaN }), new Set())).toHaveLength(4);
  });

  it('仅本地已就绪；仅已提文案（合并后的条目看整组）', () => {
    expect(filterItems(ALL, f({ localOnly: true }), new Set()).map((x) => x.id)).toEqual(['own:douyin:1', 'upload:u1']);
    expect(filterItems(ALL, f({ transcribedOnly: true }), new Set(['download:L1'])).map((x) => x.id)).toEqual(['own:douyin:1']);
    expect(filterItems(ALL, f({ transcribedOnly: true, source: 'own' }), new Set(['download:L1']))).toEqual([]);
  });

  it('关键词：多个词都要命中；能搜作者、数字原文、平台显示名', () => {
    const name = (id: string) => ({ douyin: '抖音', xiaohongshu: '小红书' } as Record<string, string>)[id] || id;
    expect(filterItems(ALL, f({ keyword: '露营 装备' }), new Set(), name).map((x) => x.id)).toEqual(['collect:c1']);
    expect(filterItems(ALL, f({ keyword: '别人' }), new Set(), name).map((x) => x.id)).toEqual(['monitor:m:k']);
    expect(filterItems(ALL, f({ keyword: '小红书' }), new Set(), name).map((x) => x.id)).toEqual(['monitor:m:k']);
    expect(filterItems(ALL, f({ keyword: '１．５万' }), new Set(), name).map((x) => x.id)).toEqual(['monitor:m:k']);
  });

  it('按点赞排序：没有点赞数的排最后，同分按时间', () => {
    expect(filterItems(ALL, f({ sort: 'likes' }), new Set()).map((x) => x.id)).toEqual(['monitor:m:k', 'own:douyin:1', 'collect:c1', 'upload:u1']);
  });
});

describe('sourceCounts / 小工具', () => {
  it('各来源条数随平台视角变；「全部」是合并后的数', () => {
    expect(sourceCounts(ALL, 'all')).toEqual({ all: 4, own: 1, download: 1, upload: 1, collect: 1, monitor: 1 });
    expect(sourceCounts(ALL, 'douyin')).toEqual({ all: 2, own: 1, download: 1, upload: 0, collect: 1, monitor: 0 });
  });

  it('本机媒体：图集给全部图片，视频给一个', () => {
    expect(isLocalReady({ images: ['/a.jpg'] })).toBe(true);
    expect(isLocalReady({})).toBe(false);
    expect(localMedia({ kind: 'images', images: ['/1.jpg', '/2.jpg'], localPath: '/1.jpg' })).toEqual(['/1.jpg', '/2.jpg']);
    expect(localMedia({ kind: 'video', localPath: '/v.mp4' })).toEqual(['/v.mp4']);
    expect(localMedia({ kind: 'video' })).toEqual([]);
  });

  it('J / K 到头停住；没有焦点时 J 从第一条、K 从最后一条开始', () => {
    expect(step(-1, 1, 5)).toBe(0);
    expect(step(-1, -1, 5)).toBe(4);
    expect(step(4, 1, 5)).toBe(4);
    expect(step(0, -1, 5)).toBe(0);
    expect(step(2, 1, 5)).toBe(3);
    expect(step(0, 1, 0)).toBe(-1);
  });

  it('在输入框里打字时 J / K 不当快捷键', () => {
    expect(isTypingTarget({ tagName: 'input' } as unknown as EventTarget)).toBe(true);
    expect(isTypingTarget({ tagName: 'DIV', isContentEditable: true } as unknown as EventTarget)).toBe(true);
    expect(isTypingTarget({ tagName: 'BUTTON' } as unknown as EventTarget)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});
