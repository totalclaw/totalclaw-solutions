import { describe, expect, it } from 'vitest';
import { accountsFor, cleanOpts, emptyDraft, fromPost, missingAccounts, parseLocal, rowsOf, savePayload, toContent, toggleAccount, toLocalInput, togglePlatform } from './model';

const media = (path: string, type = 'video') => ({ path, exists: true, type, bytes: 1, url: `local://${path}` });

describe('发布编辑器的内容', () => {
  it('话题 / 提及按输入框原样规整；纯文本不带媒体', () => {
    const d = emptyDraft();
    Object.assign(d, { title: ' 标题 ', body: '正文', topics: '#a b,#a', mentions: '@x @y', media: [media('/v.mp4')], cover: '/c.jpg' });
    expect(toContent(d)).toEqual({ kind: 'video', title: '标题', body: '正文', topics: ['a', 'b'], mentions: ['x', 'y'], media: ['/v.mp4'], cover: '/c.jpg' });
    d.kind = 'text';
    expect(toContent(d)).toMatchObject({ media: [] });
    expect(toContent(d).cover).toBeUndefined();
  });
  it('勾选平台给默认选项；类型不支持的勾不上；空覆盖不算覆盖', () => {
    const d = emptyDraft();
    togglePlatform(d, 'douyin');
    expect(d.platforms).toEqual(['douyin']);
    expect(d.opts.douyin).toMatchObject({ visibility: 'public', allowSave: true });
    d.kind = 'text';
    togglePlatform(d, 'tiktok');
    expect(d.platforms).toEqual(['douyin']);
    togglePlatform(d, 'douyin');
    expect(d.platforms).toEqual([]);
    expect(cleanOpts({ title: '  ', body: '', firstComment: ' ', visibility: 'public' })).toEqual({ visibility: 'public' });
  });
  it('保存入参：定时带时间，错峰带间隔', () => {
    const d = emptyDraft();
    Object.assign(d, { title: 't', media: [media('/v.mp4')] });
    togglePlatform(d, 'douyin');
    const at = toLocalInput(Date.UTC(2026, 11, 3, 1, 30));
    const p = savePayload(d, { mode: 'stagger', at, gapMin: 20 }) as any;
    expect(p.schedule).toEqual({ mode: 'stagger', at: parseLocal(at), gapMin: 20 });
    expect(p.targets).toEqual([{ platform: 'douyin', opts: { visibility: 'public', allowSave: true } }]);
    expect((savePayload(d, { mode: 'now', at, gapMin: 0 }) as any).schedule.at).toBeUndefined();
  });
  it('从记录载回编辑器', () => {
    const d = fromPost({
      id: 'p1', createdAt: 1, updatedAt: 1, action: 'draft',
      content: { kind: 'images', title: 't', body: 'b', topics: ['a'], mentions: ['m'], media: ['/1.jpg'] },
      targets: [{ platform: 'instagram', opts: { igKind: 'image' }, state: 'draft', route: 'manual', updatedAt: 1, history: [] }],
    }, [media('/1.jpg', 'image')]);
    expect(d).toMatchObject({ id: 'p1', kind: 'images', topics: '#a', mentions: '@m', platforms: ['instagram'], action: 'draft' });
    expect(d.opts.instagram).toEqual({ igKind: 'image' });
  });
});

describe('1.2.2 回归：编辑勾过已删除账号的旧发布', () => {
  const post = {
    id: 'p1', action: 'publish', createdAt: 0, updatedAt: 0,
    content: { kind: 'video', title: 't', body: 'b', topics: [], mentions: [], media: ['/v.mp4'] },
    targets: [
      { platform: 'douyin', opts: {}, state: 'draft', route: 'publishRun', updatedAt: 0, history: [] },
      { platform: 'douyin', accountId: 'douyin-gone01', opts: {}, state: 'scheduled', route: 'manual', updatedAt: 0, history: [] },
      { platform: 'kuaishou', accountId: 'kuaishou-gone02', opts: {}, state: 'scheduled', route: 'manual', updatedAt: 0, history: [] },
      { platform: 'xiaohongshu', accountId: 'xiaohongshu-live01', opts: {}, state: 'draft', route: 'manual', updatedAt: 0, history: [] },
    ],
  } as any;
  const live = new Set(['xiaohongshu-live01']);
  const exists = (_platform: string, id: string) => live.has(id);

  it('载回时去掉已删除的账号：保存的行里不再有它（以前看不到、取消不掉，保存永远被拦）', () => {
    const d = fromPost(post, [], exists);
    const keys = rowsOf(d).map((r) => r.key);
    expect(keys).toEqual(['douyin', 'xiaohongshu-live01']);
    expect((savePayload(d, { mode: 'draft', at: '', gapMin: 0 }) as any).targets.map((t: any) => t.accountId || t.platform)).toEqual(['douyin', 'xiaohongshu-live01']);
    // 去掉了哪些（界面据此提示）
    expect(missingAccounts(post, exists)).toEqual([{ platform: 'douyin', accountId: 'douyin-gone01' }, { platform: 'kuaishou', accountId: 'kuaishou-gone02' }]);
  });

  it('一个平台勾的账号全删了：这个平台也不勾，绝不悄悄改成发到默认账号', () => {
    const d = fromPost(post, [], exists);
    expect(d.platforms).toEqual(['douyin', 'xiaohongshu']);
    expect(accountsFor(d, 'xiaohongshu')).toEqual(['xiaohongshu-live01']);
  });

  it('取消勾选平台时把这个平台勾过的账号一起清掉，再勾回来从默认账号开始', () => {
    const d = emptyDraft();
    togglePlatform(d, 'douyin');
    toggleAccount(d, 'douyin', 'douyin-gone01');
    toggleAccount(d, 'douyin', 'douyin');
    expect(accountsFor(d, 'douyin')).toEqual(['douyin-gone01']);
    togglePlatform(d, 'douyin');
    togglePlatform(d, 'douyin');
    expect(accountsFor(d, 'douyin')).toEqual(['douyin']);
  });
});
