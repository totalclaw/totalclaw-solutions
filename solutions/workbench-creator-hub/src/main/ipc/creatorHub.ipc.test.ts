import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({
  BrowserWindow: class {},
  Notification: class { static isSupported() { return false; } show() { /* 测试里不弹 */ } },
  app: { getVersion: () => '9.9.9' },
  dialog: { showOpenDialog: vi.fn(async () => ({ canceled: true, filePaths: [] })), showSaveDialog: vi.fn(async () => ({ canceled: true })) },
  safeStorage: { isEncryptionAvailable: () => false },
  session: { fromPartition: vi.fn(() => ({ fetch: vi.fn() })) },
  shell: { showItemInFolder: vi.fn(), openPath: vi.fn(async () => '') },
}));
vi.mock('../services/workbenchLlm', () => ({
  createWorkbenchLlm: () => ({ llm: vi.fn(async () => ({ text: '{}', model: 'stub' })) }),
}));
vi.mock('../services/accountScope', () => ({ getActiveAccountKey: () => 'User@Example.com' }));

import { embeddedBrowserPartition, registerCreatorHubHandlers, sanitizePage } from './creatorHub.ipc';

function fakeCtx() {
  const handlers = new Map<string, (p: any) => unknown>();
  const files = new Map<string, unknown>();
  return {
    handlers,
    handle: (a: string, fn: (p: any) => unknown) => { handlers.set(a, fn); },
    readJson: <T>(rel: string, fb?: T) => (files.has(rel) ? files.get(rel) as T : fb as T),
    writeJson: (rel: string, v: unknown) => { files.set(rel, v); },
    dataPath: (rel: string) => `/data/${rel}`,
  };
}

afterEach(() => {
  delete process.env.TOTALCLAW_E2E;
  delete process.env.TOTALCLAW_E2E_CREATOR_HUB_BASE;
});

describe('registerCreatorHubHandlers', () => {
  it('没有 ctx（旧构建脚本只传 deps）→ 激活时明确报错，而不是静默没有接口', () => {
    expect(() => registerCreatorHubHandlers({} as any)).toThrow(/ctx/);
  });

  it('注册全部 action；boot 返回 11 个真实平台', async () => {
    const ctx = fakeCtx();
    registerCreatorHubHandlers({ logger: { info: vi.fn() } } as any, ctx);
    // 1.0 就有的 action 一个都不能少（渲染层老代码还在用）；新加的另有清单
    expect([...ctx.handlers.keys()]).toEqual(expect.arrayContaining([
      'account.check', 'account.confirm', 'account.profile', 'boot', 'comments.draft', 'comments.ingest', 'comments.update',
      'download.ensureDir', 'download.pickDir', 'download.work', 'media.pick',
      'monitor.begin', 'monitor.due', 'monitor.fail', 'monitor.ingest', 'monitor.remove', 'monitor.resume', 'monitor.save',
      'publish.captions', 'publish.record', 'publish.update', 'read.begin', 'settings.save', 'works.export', 'works.ingest',
      'account.main', 'account.meta', 'account.batch', 'account.retire', 'group.save', 'group.remove', 'profile.begin', 'profile.ingest',
      'patrol.due', 'risk.probe', 'risk.clear', 'notify.save', 'notify.remove', 'notify.test',
      'task.upsert', 'task.cancel', 'task.cancelAll', 'task.resolve', 'task.clear',
      'report.export', 'config.export', 'config.import', 'diag.export', 'diag.summary', 'file.reveal', 'file.open',
    ]));
    const boot: any = await ctx.handlers.get('boot')!({});
    expect(boot.platforms).toHaveLength(11);
    expect(boot.platforms.find((p: any) => p.id === 'douyin').urls.works).toBe('https://creator.douyin.com/creator-micro/content/manage');
    expect(boot.downloadDir).toBe('/data/creator-hub/downloads');
    expect(boot.appVersion).toBe('9.9.9');
    expect(boot.notify.channels.map((c: any) => c.kind)).toEqual(['desktop']);
    expect(boot.settings.scenario).toBe('steady');
  });

  it('file.open / file.reveal 只认本工作台自己的目录', async () => {
    const ctx = fakeCtx();
    registerCreatorHubHandlers({} as any, ctx);
    const call = (a: string, p: unknown) => Promise.resolve().then(() => ctx.handlers.get(a)!(p));
    await expect(call('file.reveal', { path: '/etc/passwd' })).rejects.toThrow(/只能打开/);
    await expect(call('file.open', { path: '/data/creator-hub/downloads/../../../etc/hosts' })).rejects.toThrow(/只能打开/);
  });

  it('E2E 本机假页面只在 TOTALCLAW_E2E=1 且是回环地址时生效', async () => {
    process.env.TOTALCLAW_E2E_CREATOR_HUB_BASE = 'http://127.0.0.1:4555';
    let ctx = fakeCtx();
    registerCreatorHubHandlers({} as any, ctx);
    expect(((await ctx.handlers.get('boot')!({})) as any).platforms[0].urls.login).toMatch(/^https:/);
    process.env.TOTALCLAW_E2E = '1';
    ctx = fakeCtx();
    registerCreatorHubHandlers({} as any, ctx);
    expect(((await ctx.handlers.get('boot')!({})) as any).platforms[0].urls.login).toBe('http://127.0.0.1:4555/douyin/home');
    process.env.TOTALCLAW_E2E_CREATOR_HUB_BASE = 'http://evil.example:80';
    ctx = fakeCtx();
    registerCreatorHubHandlers({} as any, ctx);
    expect(((await ctx.handlers.get('boot')!({})) as any).platforms[0].urls.login).toMatch(/^https:\/\/creator\.douyin\.com/);
  });
});

describe('sanitizePage / embeddedBrowserPartition', () => {
  it('只留字符串字段并限长', () => {
    const p = sanitizePage({ url: 1, text: 'x'.repeat(100_000), links: [['a', 'https://a'], 'bad', [1]], media: ['https://m'], extra: { evil: true } });
    expect(p.url).toBe('1');
    expect(p.text.length).toBe(60_000);
    expect(p.links).toEqual([['a', 'https://a']]);
    expect(p.media).toEqual(['https://m']);
    expect((p as any).extra).toBeUndefined();
    expect(sanitizePage(null)).toEqual({ url: '', title: '', text: '', links: [], media: [] });
  });
  it('与内置浏览器同一个分区名规则', () => {
    expect(embeddedBrowserPartition('User@Example.com')).toBe('persist:totalclaw-browser-user-example-com');
    expect(embeddedBrowserPartition(null)).toBe('persist:totalclaw-browser-guest');
  });
});
