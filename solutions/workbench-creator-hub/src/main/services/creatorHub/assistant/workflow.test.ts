import { describe, expect, it } from 'vitest';
import { CREATOR_PLATFORMS } from '../../../../shared/creatorHub/platforms';
import { MAX_STEPS, draftHash, stepAction, validateDraft, type DraftContext } from './workflow';

const ctx = (over: Partial<DraftContext> = {}): DraftContext => ({
  scope: 'all',
  platforms: CREATOR_PLATFORMS.map((p) => ({ ...p })),
  minIntervalHours: 3,
  existingMonitors: [{ platform: 'douyin', kind: 'keyword', query: '露营装备' }],
  label: (id) => id,
  ...over,
});

describe('工作流草稿校验', () => {
  it('收下合格的三种步骤，参数整理成现成 action 的格式', () => {
    const d = validateDraft({
      title: '露营赛道观察',
      steps: [
        { action: 'collect', platforms: ['douyin', 'xiaohongshu', 'douyin'], keywords: ['露营', ' 露营 ', '帐篷'], minLikes: 100, screens: 3, why: '看热门' },
        { action: 'monitor', platform: 'bilibili', kind: 'keyword', query: '露营vlog', intervalHours: 6 },
        { action: 'monitor', platform: 'youtube', kind: 'profile', query: 'https://www.youtube.com/@fakecamp#about', intervalHours: 12 },
      ],
      notes: ['先跑一次看看'],
    }, ctx());
    expect(d.steps).toHaveLength(3);
    expect(d.unsupported).toEqual([]);
    expect(stepAction(d.steps[0])).toEqual({ action: 'collect.job.save', payload: { platforms: ['douyin', 'xiaohongshu'], keywords: ['露营', '帐篷'], minLikes: 100, screens: 3 } });
    expect(stepAction(d.steps[1])).toEqual({ action: 'monitor.save', payload: { platform: 'bilibili', kind: 'keyword', query: '露营vlog', intervalHours: 6 } });
    expect(stepAction(d.steps[2]).payload.query).toBe('https://www.youtube.com/@fakecamp');
    expect(d.stepStates).toEqual([{ state: 'pending' }, { state: 'pending' }, { state: 'pending' }]);
    expect(d.hash).toBe(draftHash(d));
  });

  it('最多 5 步，多的不收并说明', () => {
    const steps = Array.from({ length: 8 }, (_, i) => ({ action: 'monitor', platform: 'douyin', kind: 'keyword', query: `词${i}` }));
    const d = validateDraft({ title: 't', steps }, ctx());
    expect(d.steps).toHaveLength(MAX_STEPS);
    expect(d.unsupported.join('')).toContain(String(MAX_STEPS));
  });

  it('视频号不做关键词采集 / 监控；主页链接不是这个平台的拿掉；编的链接拿掉', () => {
    const d = validateDraft({
      title: 't',
      steps: [
        { action: 'collect', platforms: ['wxchannels'], keywords: ['露营'] },
        { action: 'monitor', platform: 'wxchannels', kind: 'keyword', query: '露营' },
        { action: 'monitor', platform: 'douyin', kind: 'profile', query: 'https://evil.example.com/user/1' },
        { action: 'monitor', platform: 'douyin', kind: 'profile', query: '某某的主页' },
        { action: 'publish', platform: 'douyin' },
      ],
    }, ctx());
    expect(d.steps).toEqual([]);
    expect(d.unsupported.length).toBe(5);
  });

  it('自动间隔不低于风控方案下限；和已有监控重复的跳过；超出平台视角的不收', () => {
    const d = validateDraft({
      title: 't',
      steps: [
        { action: 'monitor', platform: 'douyin', kind: 'keyword', query: '露营装备', intervalHours: 6 },
        { action: 'monitor', platform: 'douyin', kind: 'keyword', query: '徒步', intervalHours: 1 },
        { action: 'monitor', platform: 'kuaishou', kind: 'keyword', query: '徒步', intervalHours: 0 },
      ],
    }, ctx({ scope: 'douyin', minIntervalHours: 6 }));
    expect(d.steps).toEqual([{ action: 'monitor', platform: 'douyin', kind: 'keyword', query: '徒步', intervalHours: 6 }]);
    expect(d.unsupported).toHaveLength(2);
  });

  it('说明文字脱敏、限长；标题缺省有默认值；乱给的东西不崩', () => {
    const d = validateDraft({ steps: 'x', notes: ['看 https://a.com/x?token=SECRET'], unsupported: [123] }, ctx());
    expect(d.steps).toEqual([]);
    expect(d.title).toBeTruthy();
    expect(d.notes[0]).not.toContain('SECRET');
    expect(validateDraft(null, ctx()).steps).toEqual([]);
  });
});
