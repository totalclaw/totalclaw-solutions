import { describe, expect, it } from 'vitest';
import { alertCounts, dailySeries, followerDelta, followerSeries, healthIssues, lastDays, parsePublishedAt, ranking } from './stats';
import { CREATOR_PLATFORMS } from './platforms';
import type { CreatorHubBoot, CreatorWork } from './types';

const NOW = new Date(2026, 11, 2, 12, 0, 0).getTime();
const H = 3_600_000;
const DAY = 24 * H;

function work(p: Partial<CreatorWork> & { id: string }): CreatorWork {
  return { platform: 'douyin', title: p.id, metrics: {}, raw: {}, unverified: [], fetchedAt: NOW, ...p } as CreatorWork;
}

function boot(over: Partial<CreatorHubBoot> = {}): CreatorHubBoot {
  return {
    platforms: [...CREATOR_PLATFORMS], accounts: {}, accountMeta: {}, groups: [], profiles: {}, followerSnapshots: [], risk: {}, tasks: [],
    notify: { channels: [], log: [] }, works: {}, snapshots: [], comments: [], monitors: [], publishes: [], downloads: [], audit: [],
    settings: {} as any, downloadDir: '', limits: {} as any, quietNow: false, ...over,
  };
}

describe('发布时间解析：解析不了返回 null，不猜', () => {
  it.each([
    ['3小时前', NOW - 3 * H],
    ['2天前', NOW - 2 * DAY],
    ['2 days ago', NOW - 2 * DAY],
    ['刚刚', NOW],
    ['昨天 18:20', NOW - DAY],
    ['2026-11-30 12:00', new Date(2026, 10, 30, 12, 0).getTime()],
    ['2026年11月30日', new Date(2026, 10, 30).getTime()],
    ['11-30', new Date(2026, 10, 30).getTime()],
    ['12月25日', new Date(2025, 11, 25).getTime()], // 比今天晚一天以上 → 去年
    ['', null],
    ['很久以前', null],
  ])('%s', (raw, want) => {
    expect(parsePublishedAt(raw, NOW)).toBe(want);
  });
});

describe('作品健康', () => {
  it('发布满 N 小时仍 0 播放；页面状态写着违规 / 仅自己可见；没有播放数（null）不算 0', () => {
    const works = {
      douyin: { platform: 'douyin', fetchedAt: NOW, sourceUrl: '', dropped: 0, items: [
        work({ id: 'a', metrics: { plays: 0 }, publishedAt: '2天前' }),
        work({ id: 'b', metrics: { plays: 0 }, publishedAt: '3小时前' }),
        work({ id: 'c', metrics: { plays: null as any }, publishedAt: '5天前' }),
        work({ id: 'd', metrics: { plays: 99 }, status: '仅自己可见' }),
        work({ id: 'e', metrics: { plays: 0 } }),
      ] },
    } as any;
    const issues = healthIssues(works, 24, NOW);
    expect(issues.map((i) => `${i.workId}:${i.kind}`)).toEqual(['a:zero_play', 'd:status']);
  });
});

describe('趋势与对比', () => {
  it('近 7 天按本地日期汇总；平台筛选', () => {
    const b = boot({
      monitors: [{ id: 'm', platform: 'douyin', kind: 'keyword', query: 'x', intervalHours: 0, createdAt: 0, runs: [{ at: NOW - DAY, url: '', count: 3, newCount: 2, items: [] }] } as any],
      comments: [{ platform: 'bilibili', fetchedAt: NOW } as any, { platform: 'douyin', fetchedAt: NOW - 10 * DAY } as any],
      publishes: [{ at: NOW, platforms: [{ id: 'douyin' }, { id: 'bilibili' }] } as any],
      downloads: [{ at: NOW, platform: 'douyin', state: 'done' } as any, { at: NOW, platform: 'douyin', state: 'failed' } as any],
    });
    const s = dailySeries(b, 7, NOW);
    expect(s.map((d) => d.date)).toEqual(lastDays(7, NOW));
    expect(s[5]).toMatchObject({ captured: 2 });
    expect(s[6]).toMatchObject({ comments: 1, published: 2, downloads: 1 });
    expect(dailySeries(b, 7, NOW, 'douyin')[6]).toMatchObject({ comments: 0, published: 1 });
  });

  it('粉丝净增要两次读数；排行 null 排最后', () => {
    const snaps = [
      { platform: 'douyin' as const, date: lastDays(7, NOW)[0], followers: 1000 },
      { platform: 'douyin' as const, date: lastDays(7, NOW)[6], followers: 1200 },
      { platform: 'bilibili' as const, date: lastDays(7, NOW)[6], followers: 50 },
    ];
    expect(followerDelta(snaps, 'douyin', 7, NOW)).toBe(200);
    expect(followerDelta(snaps, 'bilibili', 7, NOW)).toBeNull();
    expect(followerSeries(snaps, 'douyin', 7, NOW).filter((x) => x.followers === null)).toHaveLength(5);
    const rows = ranking(boot({
      works: {
        douyin: { items: [work({ id: 'a', metrics: { plays: 10 } }), work({ id: 'b', metrics: { plays: 5 } })] } as any,
        bilibili: { items: [work({ id: 'c', platform: 'bilibili', metrics: {} })] } as any,
        kuaishou: { items: [work({ id: 'd', platform: 'kuaishou', metrics: { plays: 100 } })] } as any,
      },
    }), 'plays');
    expect(rows.map((r) => [r.platform, r.plays])).toEqual([['kuaishou', 100], ['douyin', 15], ['bilibili', null]]);
  });

  it('提醒计数', () => {
    const c = alertCounts(boot({
      accounts: { douyin: { platform: 'douyin', status: 'logged_out' } as any },
      risk: { douyin: { platform: 'douyin', level: 1, cooldownUntil: NOW + H, events: [] }, kuaishou: { platform: 'kuaishou', level: 1, needsManual: true, events: [] } },
      comments: [{ platform: 'douyin', status: 'new' } as any, { platform: 'douyin', status: 'approved' } as any],
      tasks: [{ platform: 'douyin', state: 'failed', finishedAt: NOW - H, createdAt: 0 } as any, { state: 'failed', finishedAt: NOW - 2 * DAY, createdAt: 0 } as any],
    }), 24, NOW);
    expect(c).toMatchObject({ loginInvalid: 1, riskCooling: 1, riskManual: 1, pendingComments: 1, approvedComments: 1, tasksFailed: 1 });
  });
});
