/**
 * 下载历史（K12）：重启后整理「下到一半」、合表、重试判定、删除 id 拆分、导出行。全是假记录。
 */
import { describe, expect, it } from 'vitest';
import { safeCell } from '../reports';
import type { DownloadRecord } from '../../../../shared/creatorHub/types';
import type { LinkDlRecord } from './dto';
import { buildRows, historySheet, historySummary, MAX_LINK_RECORDS, recordState, settleRecords, splitRowIds, upsertRecord } from './history';

const rec = (over: Partial<LinkDlRecord>): LinkDlRecord => ({
  id: 'r1', at: 1000, updatedAt: 1000, platform: 'douyin', url: 'https://www.douyin.com/video/1', workId: '1', title: '作品一',
  kind: 'video', state: 'done', files: [{ index: 1, kind: 'video', path: '/dl/a.mp4', bytes: 100, done: true }], bytes: 100, attempts: 1, ...over,
});

describe('settleRecords / upsertRecord / recordState', () => {
  it('上次关掉时还在下的：有进度 → 没下完，没进度 → 失败；正在下的不动；坏数据丢掉', () => {
    const list = [
      rec({ id: 'a', state: 'running', files: [{ index: 1, kind: 'video', path: '/p', bytes: 50, done: false }] }),
      rec({ id: 'b', state: 'running', files: [{ index: 1, kind: 'video', path: '', bytes: 0, done: false }] }),
      rec({ id: 'c', state: 'running' }),
      { id: 3 },
      null,
    ];
    const out = settleRecords(list, new Set(['c']));
    expect(out.map((r) => [r.id, r.state])).toEqual([['a', 'partial'], ['b', 'failed'], ['c', 'running']]);
    expect(out[0].error).toMatch(/重试/);
    expect(settleRecords('nope', new Set())).toEqual([]);
  });

  it('新记录放最前、同 id 替换、有上限', () => {
    let list: LinkDlRecord[] = [];
    for (let i = 0; i < MAX_LINK_RECORDS + 5; i += 1) list = upsertRecord(list, rec({ id: `r${i}` }));
    expect(list).toHaveLength(MAX_LINK_RECORDS);
    expect(list[0].id).toBe(`r${MAX_LINK_RECORDS + 4}`);
    list = upsertRecord(list, rec({ id: 'r10', title: '改过' }));
    expect(list[0]).toMatchObject({ id: 'r10', title: '改过' });
    expect(list.filter((r) => r.id === 'r10')).toHaveLength(1);
  });

  it('整体状态', () => {
    expect(recordState([])).toBe('failed');
    expect(recordState([{ done: true }, { done: true }])).toBe('done');
    expect(recordState([{ done: true }, { done: false }])).toBe('partial');
    expect(recordState([{ done: false }])).toBe('failed');
  });
});

describe('buildRows', () => {
  const core: DownloadRecord[] = [
    { id: 'd1', at: 3000, platform: 'kuaishou', workId: 'w1', title: '后台作品', path: '/dl/k.mp4', bytes: 9, state: 'done' },
    { id: 'd2', at: 500, platform: 'kuaishou', workId: 'w2', title: '失败的', state: 'failed', error: '没有视频地址' },
    { id: 'd3', at: 400, platform: 'kuaishou', workId: 'w3', title: '藏起来的', state: 'failed' },
  ];

  it('两种来源合成一张表，按时间倒序；只列本机还在的文件，记缺了几个', () => {
    const rows = buildRows({
      link: [rec({
        kind: 'images',
        state: 'partial',
        files: [
          { index: 2, kind: 'image', path: '/dl/s/02.jpg', bytes: 1, done: true },
          { index: 1, kind: 'image', path: '/dl/s/01.jpg', bytes: 1, done: true },
          { index: 3, kind: 'image', path: '/dl/s/03.jpg', bytes: 0, done: false, error: 'HTTP 403' },
        ],
        updatedAt: 2000,
      })],
      core,
      hiddenCore: ['d3'],
      workUrl: (id) => (id === 'w2' ? 'https://www.kuaishou.com/short-video/w2' : undefined),
      exists: (p) => p !== '/dl/s/02.jpg',
    });
    expect(rows.map((r) => r.id)).toEqual(['works:d1', 'link:r1', 'works:d2']);
    expect(rows[1]).toMatchObject({ source: 'link', files: ['/dl/s/01.jpg'], missing: 1, retryable: true });
    expect(rows[0]).toMatchObject({ source: 'works', files: ['/dl/k.mp4'], retryable: false });
    expect(rows[2]).toMatchObject({ state: 'failed', url: 'https://www.kuaishou.com/short-video/w2', retryable: true, error: '没有视频地址' });
  });

  it('重试：完成了但文件被删掉也能重试；不知道作品页的「本账号作品」下载不能重试；正在下的不能', () => {
    const rows = buildRows({
      link: [rec({ id: 'done-gone' }), rec({ id: 'run', state: 'running' })],
      core: [{ id: 'dx', at: 1, platform: 'douyin', workId: 'nope', title: 't', state: 'failed' }, { id: 'dy', at: 1, platform: 'douyin', workId: 'w', title: 't', path: '/gone.mp4', state: 'done' }],
      hiddenCore: [],
      workUrl: (id) => (id === 'w' ? 'https://www.douyin.com/video/7' : undefined),
      exists: () => false,
    });
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    expect(by['link:done-gone']).toMatchObject({ retryable: true, missing: 1, files: [] });
    expect(by['link:run'].retryable).toBe(false);
    expect(by['works:dx'].retryable).toBe(false);
    expect(by['works:dy']).toMatchObject({ retryable: true, missing: 1 });
  });

  it('摘要：没完成的（失败 + 没下完）算失败', () => {
    expect(historySummary([{ state: 'done' }, { state: 'failed' }, { state: 'partial' }, { state: 'running' }])).toEqual({ total: 4, failed: 2 });
  });
});

describe('splitRowIds / historySheet', () => {
  it('按前缀拆，别的丢掉', () => {
    expect(splitRowIds(['link:a', 'works:b', 'own:c', '', 5, null])).toEqual({ link: ['a'], core: ['b'] });
    expect(splitRowIds('x')).toEqual({ link: [], core: [] });
  });

  it('导出行：表头 + 每行；以 = + - @ 开头的标题写表时会被转义', () => {
    const rows = buildRows({ link: [rec({ title: '=HYPERLINK("http://evil")', bytes: 3 * 1024 * 1024 })], core: [], hiddenCore: [], workUrl: () => undefined, exists: () => true });
    const sheet = historySheet(rows);
    expect(sheet).toHaveLength(2);
    expect(sheet[0]).toHaveLength(11);
    expect(sheet[1][7]).toBe(3);
    expect(sheet[1][8]).toBe('/dl/a.mp4');
    const safe = sheet[1].map(safeCell);
    expect(String(safe[2]).startsWith('=')).toBe(false);
  });
});
