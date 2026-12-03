import { describe, expect, it } from 'vitest';
import { capNotes, fmtClock, jobChip, parseClock } from './labels';
import type { FilterCaps } from './labels';

describe('弹幕时间段输入', () => {
  it('认 mm:ss、h:mm:ss 和纯秒数', () => {
    expect(parseClock('1:23')).toBe(83);
    expect(parseClock('01:02:03')).toBe(3723);
    expect(parseClock('90')).toBe(90);
    expect(parseClock(' 05:00 ')).toBe(300);
  });
  it('空或认不出返回 undefined（不当成 0 秒）', () => {
    expect(parseClock('')).toBeUndefined();
    expect(parseClock(undefined)).toBeUndefined();
    expect(parseClock('1:75')).toBeUndefined();
    expect(parseClock('一分钟')).toBeUndefined();
  });
  it('格式化与解析互逆', () => {
    for (const s of [0, 59, 83, 3599, 3723]) expect(parseClock(fmtClock(s))).toBe(s);
    expect(fmtClock(null)).toBe('');
    expect(fmtClock(-1)).toBe('');
  });
});

describe('采集筛选提示', () => {
  const caps: FilterCaps = { sort: 'url', likesSortAlt: 'plays', period: 'local', video: 'url', images: 'none', minLikes: 'local' } as FilterCaps;
  it('平台不支持的筛选逐条说明怎么处理', () => {
    const notes = capNotes(caps, { sort: 'likes', period: 'week', kind: 'images', minLikes: 100 });
    expect(notes).toHaveLength(4);
  });
  it('默认筛选不出提示', () => {
    expect(capNotes(caps, { sort: 'default', period: 'any', kind: 'any', minLikes: 0 })).toEqual([]);
  });
  it('任务状态色', () => {
    expect(jobChip({ state: 'stopped', stopReason: 'risk' })).toBe('failed');
    expect(jobChip({ state: 'stopped', stopReason: 'wait' })).toBe('warn');
    expect(jobChip({ state: 'done' })).toBe('logged_in');
  });
});
