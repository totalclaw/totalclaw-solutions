import { describe, expect, it } from 'vitest';
import { cleanOpts, emptyDraft, fromPost, parseLocal, savePayload, toContent, toLocalInput, togglePlatform } from './model';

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
