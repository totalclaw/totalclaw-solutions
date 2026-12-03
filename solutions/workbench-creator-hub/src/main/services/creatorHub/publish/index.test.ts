import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ app: { isPackaged: false } }));
vi.mock('../../mediaProtocol', () => ({ buildLocalMediaUrl: (p: string) => `local-media://${p}` }));
vi.mock('node:fs', async (orig) => {
  const real = await orig<typeof import('node:fs')>();
  const files = new Set(['/m/a.mp4', '/m/own.mp4']);
  return {
    ...real,
    existsSync: (p: string) => files.has(p),
    statSync: (p: string) => { if (!files.has(p)) throw new Error('ENOENT'); return { isFile: () => true, size: 10 }; },
    mkdirSync: () => undefined,
  };
});

import { register } from './index';

const NOW = Date.UTC(2026, 11, 2, 2, 0, 0);

function setup(opts: { cooling?: boolean } = {}) {
  const files = new Map<string, unknown>();
  const actions = new Map<string, (p: any) => any>();
  const notes: Array<{ event: string; title: string }> = [];
  const mirror: Array<{ kind: string; args: unknown[] }> = [];
  const provided = new Map<string, (...a: any[]) => any>();
  const core: any = {
    now: () => NOW,
    io: {
      read: (rel: string, fb: unknown) => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fb),
      write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    },
    gate: () => { if (opts.cooling) throw new Error('冷却中'); return { probe: false }; },
    trip: () => 'tripped',
    readOk: () => undefined,
    audit: () => undefined,
    notify: (event: string, title: string) => { notes.push({ event, title }); },
    def: () => ({ id: 'youtube', browser: 'external', urls: { upload: 'https://www.youtube.com/upload' } }),
    llmText: async () => '“谢谢观看 https://evil.example/x”',
    llmJson: async () => ({}),
    recordPublish: (...args: unknown[]) => { mirror.push({ kind: 'record', args }); return { id: 'core-1' }; },
    updatePublish: (...args: unknown[]) => { mirror.push({ kind: 'update', args }); },
  };
  const env: any = {
    bootPart: () => undefined,
    pickFiles: async () => [],
    dataPath: (rel: string) => `/data/${rel}`,
    use: (name: string) => provided.get(name),
  };
  register(core, (name, fn) => { actions.set(name, fn); }, env);
  const call = (name: string, p: any = {}) => actions.get(name)!(p);
  return { call, notes, mirror, provided };
}

const save = (call: (n: string, p?: any) => any, body = '正文') => call('pub.save', {
  content: { kind: 'video', title: '标题', body, media: ['/m/a.mp4'] },
  targets: [{ platform: 'douyin' }],
  schedule: { mode: 'now' },
});

describe('发布区 action', () => {
  let s: ReturnType<typeof setup>;
  beforeEach(() => { s = setup(); });

  it('领取 → 准备好提醒你 → 同步核心发布记录', () => {
    const p = save(s.call);
    expect(s.call('pub.claim', { id: p.id, platform: 'douyin', trigger: 'schedule' }).ok).toBe(true);
    s.call('pub.mark', { id: p.id, platform: 'douyin', state: 'handback', notify: 'ready' });
    expect(s.notes.map((n) => n.event)).toEqual(['publish_ready']);
    expect(s.mirror[0]).toMatchObject({ kind: 'record' });
    expect(s.mirror.filter((m) => m.kind === 'update').map((m) => m.args[2])).toContain('handback');
  });

  it('发布页被占：定时的写明原因留在排期；手动的返回原因不领取', () => {
    const a = save(s.call);
    s.call('pub.claim', { id: a.id, platform: 'douyin' });
    s.call('pub.mark', { id: a.id, platform: 'douyin', state: 'handback' });
    const b = save(s.call, '另一条');
    const r = s.call('pub.claim', { id: b.id, platform: 'douyin' });
    expect(r.ok).toBe(false);
    expect(r.busy.reason).toContain('标题');
    expect(s.call('pub.get', { id: b.id }).targets[0].state).toBe('ready');
    expect(s.call('pub.claim', { id: b.id, platform: 'douyin', ignoreBusy: true }).ok).toBe(true);
  });

  it('定时准备遇到重复：标未完成并提醒，不再准备', () => {
    const a = save(s.call);
    s.call('pub.claim', { id: a.id, platform: 'douyin' });
    const b = save(s.call);
    s.call('pub.mark', { id: a.id, platform: 'douyin', state: 'handback' });
    s.call('pub.mark', { id: a.id, platform: 'douyin', state: 'review' });
    const r = s.call('pub.claim', { id: b.id, platform: 'douyin', trigger: 'schedule' });
    expect(r.ok).toBe(false);
    expect(s.call('pub.get', { id: b.id }).targets[0].state).toBe('failed');
    expect(s.notes.map((n) => n.event)).toContain('task_failed');
  });

  it('风控冷却中不准备', () => {
    const c = setup({ cooling: true });
    const p = save(c.call);
    expect(c.call('pub.claim', { id: p.id, platform: 'douyin' })).toEqual({ ok: false, wait: '冷却中' });
  });

  it('转发只收你本人的作品；文案提取结果来自别人作品时提醒改写', () => {
    s.provided.set('library.get', (id: string) => (id === 'mine'
      ? { id, kind: 'video', source: 'own', localPath: '/m/own.mp4', title: '我的作品' }
      : { id, kind: 'video', source: 'collect', localPath: '/m/own.mp4', title: '别人的' }));
    expect(() => s.call('pub.source', { item: 'theirs' })).toThrow(/别人的作品/);
    expect(s.call('pub.source', { item: 'mine' })).toMatchObject({ kind: 'video', title: '我的作品', media: [{ path: '/m/own.mp4', exists: true }] });
    s.provided.set('transcripts.get', () => ({ id: 't1', title: 'T', itemId: 'theirs', polished: '一段文字' }));
    const r = s.call('pub.source', { transcript: 't1' });
    expect(r.body).toBe('一段文字');
    expect(r.notice).not.toBe('');
  });

  it('首评草稿：去掉正文里没有的链接', async () => {
    const r = await s.call('pub.firstComment', { platform: 'youtube', content: { kind: 'video', title: '标题', body: '正文', media: [] } });
    expect(r.text).toBe('谢谢观看');
    await expect(s.call('pub.firstComment', { platform: 'douyin', content: { title: 't' } })).rejects.toThrow();
  });
});
