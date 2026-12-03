import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { t } from '../../i18n';
import { CREATOR_PLATFORMS } from '../../../shared/creatorHub/platforms';
import type { ReadDiag } from '../../../shared/creatorHub/readDiag';
import { runReadSelftest } from './readSelftest';
import { __setHubSdkForTests } from './shared';
import { HUB_CTX, type HubContext, type PageId, type PlatformScope } from './console/hubContext';
import DiagnosticsPage from './pages/DiagnosticsPage.vue';

const def = (id: string) => CREATOR_PLATFORMS.find((p) => p.id === id)!;
const diag = (kind: string, over: Partial<ReadDiag> = {}): ReadDiag => ({ platform: 'xiaohongshu', kind: kind as any, at: 1, ok: true, stage: 'done', code: 'OK', message: `${kind} ok`, selftest: true, ...over });

describe('读取自检（渲染层）', () => {
  it('作品 → 资料 → 评论依次打开（带平台读法），先报登录，再逐页给诊断', async () => {
    const opened: any[] = [];
    const capture = vi.fn(async (o: any) => { opened.push(o); return { url: o.url, title: '', text: 'x', links: [] }; });
    const call = vi.fn(async (action: string, p: any) => {
      if (action === 'readcheck.begin') return { browser: 'embedded', accountId: 'xiaohongshu', steps: [{ kind: 'works', url: 'https://w' }, { kind: 'profile', url: 'https://p' }, { kind: 'comments', url: 'https://c' }] };
      if (action === 'readcheck.login') return diag('login');
      return diag(p.kind);
    }) as any;
    const out = await runReadSelftest(def('xiaohongshu'), undefined, undefined, { capture, call, gapMs: 0 });
    expect(out.map((d) => d.kind)).toEqual(['login', 'works', 'profile', 'comments']);
    expect(opened.map((o) => o.url)).toEqual(['https://w', 'https://p', 'https://c']);
    expect(opened[0].read.ready).toEqual(['发布于']);
    expect(opened[1].read.api?.[0].key).toBe('xhs.personal');
    expect(opened.every((o) => o.contextId === 'creator-hub-xiaohongshu')).toBe(true);
  });

  it('平台拦截就停，后面的页不再打开', async () => {
    const capture = vi.fn(async (o: any) => ({ url: o.url, title: '', text: 'x', links: [] }));
    const call = vi.fn(async (action: string, p: any) => {
      if (action === 'readcheck.begin') return { browser: 'embedded', accountId: 'kuaishou', steps: [{ kind: 'works', url: 'https://w' }, { kind: 'profile', url: 'https://p' }] };
      if (action === 'readcheck.login') return diag('login');
      return diag(p.kind, { ok: false, stage: 'risk', code: 'PLATFORM_CHALLENGE' });
    }) as any;
    const out = await runReadSelftest(def('kuaishou'), undefined, undefined, { capture, call, gapMs: 0 });
    expect(capture).toHaveBeenCalledTimes(1);
    expect(out.at(-1)?.stage).toBe('risk');
  });

  it('跳过的步骤直接说原因；同一地址不重复打开；打开失败交主进程记成那一步的诊断', async () => {
    const capture = vi.fn(async (o: any) => {
      if (o.url === 'https://c') throw new Error('页面加载超时');
      return { url: o.url, title: '', text: 'x', links: [] };
    });
    const calls: any[] = [];
    const call = vi.fn(async (action: string, p: any) => {
      calls.push([action, p]);
      if (action === 'readcheck.begin') return { browser: 'embedded', accountId: 'instagram-abc123', steps: [{ kind: 'works', url: '', skip: '先在「平台账号」填写你自己的主页链接' }, { kind: 'profile', url: 'https://p' }, { kind: 'comments', url: 'https://c' }] };
      if (action === 'readcheck.login') return diag('login');
      if (p.error) return diag(p.kind, { ok: false, stage: 'capture', message: p.error });
      return diag(p.kind);
    }) as any;
    const out = await runReadSelftest(def('instagram'), 'instagram-abc123', undefined, { capture, call, gapMs: 0 });
    expect(out[0]).toMatchObject({ kind: 'works', code: 'SKIPPED', message: '先在「平台账号」填写你自己的主页链接' });
    expect(out.find((d) => d.kind === 'comments')).toMatchObject({ stage: 'capture', message: '页面加载超时' });
    expect(calls.every(([, p]) => p.accountId === 'instagram-abc123')).toBe(true);
    expect(capture.mock.calls[0][0].contextId).toBe('creator-hub-instagram-abc123');
  });
});

describe('1.2.2 回归：日志与诊断页的读取自检带上所选账号', () => {
  afterEach(() => { __setHubSdkForTests(null); document.body.innerHTML = ''; });

  it('选了同平台后加的账号：任务带它的账号 id（和它自己的读取排队、记在它名下），不落到默认账号', async () => {
    __setHubSdkForTests({ invoke: vi.fn(async (action: string) => {
      if (action === 'task.list') return { items: [] };
      if (action === 'audit.list') return { items: [] };
      if (action === 'diag.stats') return { files: [], total: 0, count: 0 };
      if (action === 'read.diag') return { last: {} };
      return {};
    }) } as any);
    const specs: any[] = [];
    const boot = {
      platforms: [def('douyin')],
      accounts: {
        douyin: { id: 'douyin', platform: 'douyin', status: 'logged_in' },
        'douyin-a1b2c3': { id: 'douyin-a1b2c3', platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-a1b2c3', createdAt: 1 },
      },
      accountMeta: { 'douyin-a1b2c3': { alias: '小号' } },
      profiles: {}, tasks: [], audit: [], risk: {}, notify: { log: [] },
    };
    const ctx: HubContext = {
      boot: ref(boot as any),
      platform: ref<PlatformScope>('all'),
      page: ref<PageId>('diagnostics' as PageId),
      query: ref({} as any),
      reload: vi.fn(async () => {}),
      go: vi.fn(),
      setPlatform: vi.fn(),
      runTask: vi.fn(async (spec: any) => { specs.push(spec); }) as any,
      cancelTask: vi.fn(async () => {}),
      toast: () => {},
      confirm: vi.fn(async () => true),
      prompt: vi.fn(async () => null),
      on: () => () => {},
    };
    const Host = defineComponent({ setup: () => () => h(DiagnosticsPage) });
    const w = mount(Host, { global: { provide: { [HUB_CTX as symbol]: ctx }, mocks: { $t: t }, stubs: { Teleport: true } }, attachTo: document.body });
    await flushPromises();
    await w.find('[data-test="ch-readcheck-target"]').setValue('douyin|douyin-a1b2c3');
    await w.find('[data-test="ch-readcheck-run"]').trigger('click');
    await flushPromises();
    expect(specs[0]).toMatchObject({ platform: 'douyin', accountId: 'douyin-a1b2c3' });
    await w.find('[data-test="ch-readcheck-target"]').setValue('douyin|douyin');
    await w.find('[data-test="ch-readcheck-run"]').trigger('click');
    await flushPromises();
    expect(specs[1].platform).toBe('douyin');
    expect(specs[1].accountId).toBeUndefined();
    w.unmount();
  });
});
