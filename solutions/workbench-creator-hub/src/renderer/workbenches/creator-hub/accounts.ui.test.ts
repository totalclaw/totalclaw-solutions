/**
 * 同一平台多个账号 · 渲染层：标签上下文 ↔ 浏览器档案（不共用分区）、旧版 App 的退路、同一账号的读页面任务排队、
 * 发布编辑器按账号出行。只用假的内置浏览器接口，不开真实页面。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  __resetProfilesSupportForTests, accountIdInContext, contextFor, openForUser, profileForContext, profilesSupported, registerAccounts,
} from './pageIo';
import { pubContext } from './publish/routes';
import { runTask } from './console/taskRunner';
import { __setHubSdkForTests, accountName, loggedInAccounts, loggedInPlatforms, platformAccounts } from './shared';
import { accountsFor, emptyDraft, fromPost, rowsOf, savePayload, toggleAccount, togglePlatform } from './publish/model';
import type { CreatorHubBoot } from '../../../shared/creatorHub/types';

const EXTRA = 'douyin-a1b2c3';
const EXTRA2 = 'douyin-d4e5f6';
const ACCOUNTS = [
  { id: 'douyin', platform: 'douyin' },
  { id: EXTRA, platform: 'douyin', browserProfile: 'ch-douyin-a1b2c3' },
  { id: EXTRA2, platform: 'douyin', browserProfile: 'ch-douyin-d4e5f6' },
];

describe('标签上下文 ↔ 浏览器档案', () => {
  beforeEach(() => registerAccounts(ACCOUNTS));

  it('默认账号沿用旧的上下文名（creator-hub-<平台>，默认分区）；后加的账号带自己的 id', () => {
    expect(contextFor('douyin')).toBe('creator-hub-douyin');
    expect(contextFor(EXTRA)).toBe(`creator-hub-${EXTRA}`);
    expect(contextFor('douyin', 'watch')).toBe('creator-hub-watch');
    expect(contextFor(EXTRA, 'watch')).toBe(`creator-hub-watch-${EXTRA}`);
  });

  it('上下文名里带着后加账号的 id 才用它的档案；派生的标签（主站 / 私信 / 发布页 / 监控）也一样', () => {
    expect(profileForContext('creator-hub-douyin')).toBe('');
    expect(profileForContext('creator-hub-douyin-main')).toBe('');
    expect(profileForContext('creator-hub-bilibili-danmaku')).toBe('');
    expect(profileForContext('creator-hub-watch')).toBe('');
    expect(profileForContext('ads-publish-youtube')).toBe('');
    for (const ctx of [contextFor(EXTRA), `${contextFor(EXTRA)}-main`, `${contextFor(EXTRA)}-dm`, pubContext(EXTRA), contextFor(EXTRA, 'watch')]) {
      expect(accountIdInContext(ctx)).toBe(EXTRA);
      expect(profileForContext(ctx)).toBe('ch-douyin-a1b2c3');
    }
    expect(profileForContext(pubContext(EXTRA2))).toBe('ch-douyin-d4e5f6');
  });

  it('像后加账号、但没登记的（已删除）→ 报错，不落到默认分区', () => {
    expect(() => profileForContext('creator-hub-douyin-zzzzzz')).toThrow(/已经删除/);
    registerAccounts([{ id: 'douyin', platform: 'douyin' }]);
    expect(() => profileForContext(contextFor(EXTRA))).toThrow(/已经删除/);
  });
});

describe('打开页面：后加账号开在自己的档案里；旧版 App 不开', () => {
  let create: ReturnType<typeof vi.fn>;
  const install = (status: unknown) => {
    create = vi.fn(async (p: any) => ({ id: `tab-${p.contextId}` }));
    (window as any).electronAPI = {
      browserTabs: {
        create,
        command: vi.fn(async () => ({ success: true })),
        setVisible: vi.fn(async () => undefined),
        list: vi.fn(async () => ({ tabs: [] })),
        ...(status === undefined ? {} : { backendStatus: vi.fn(async () => status) }),
      },
    };
  };
  beforeEach(() => {
    __resetProfilesSupportForTests();
    registerAccounts(ACCOUNTS);
  });
  afterEach(() => { delete (window as any).electronAPI; });

  it('新版 App：同平台两个账号的标签各带各的档案，默认账号不带（默认分区）', async () => {
    install({ profiles: true, profileContexts: true });
    expect(await profilesSupported()).toBe(true);
    await openForUser('embedded', 'douyin', 'https://creator.douyin.com/', contextFor('douyin'));
    await openForUser('embedded', 'douyin', 'https://creator.douyin.com/', contextFor(EXTRA));
    await openForUser('embedded', 'douyin', 'https://creator.douyin.com/', contextFor(EXTRA2));
    const reqs = create.mock.calls.map((c) => c[0]);
    expect(reqs[0]).toMatchObject({ contextId: 'creator-hub-douyin' });
    expect('profile' in reqs[0]).toBe(false);
    expect(reqs[1]).toMatchObject({ contextId: `creator-hub-${EXTRA}`, profile: 'ch-douyin-a1b2c3' });
    expect(reqs[2]).toMatchObject({ contextId: `creator-hub-${EXTRA2}`, profile: 'ch-douyin-d4e5f6' });
    expect(new Set(reqs.map((r) => r.profile || '')).size).toBe(3);
  });

  it.each([
    ['没有 backendStatus 的老版本', undefined],
    ['有独立档案、但浏览器命令会把档案标签换回默认分区的版本', { profiles: true }],
    ['不支持独立档案', { profiles: false, profileContexts: false }],
  ])('%s：后加账号的页面不打开（说明要升级），默认账号照常', async (_name, status) => {
    install(status);
    expect(await profilesSupported()).toBe(false);
    await expect(openForUser('embedded', 'douyin', 'https://creator.douyin.com/', contextFor(EXTRA))).rejects.toThrow(/2\.0\.27/);
    expect(create).not.toHaveBeenCalled();
    await openForUser('embedded', 'douyin', 'https://creator.douyin.com/', contextFor('douyin'));
    expect(create).toHaveBeenCalledTimes(1);
    expect('profile' in create.mock.calls[0][0]).toBe(false);
  });
});

describe('同一个账号读页面的任务排队，不同账号互不等', () => {
  let order: string[];
  beforeEach(() => {
    order = [];
    let n = 0;
    __setHubSdkForTests({ invoke: async (action: string) => (action === 'task.upsert' ? { id: `t${(n += 1)}`, state: 'running' } : {}) as any });
  });
  afterEach(() => __setHubSdkForTests(null));

  const deferred = () => {
    let resolve!: () => void;
    const p = new Promise<void>((r) => { resolve = r; });
    return { p, resolve };
  };

  it('同一账号：第二个等第一个结束才开始；另一个账号的立刻开始', async () => {
    const a1 = deferred();
    const t1 = runTask({ type: 'works.read', title: 'a1', platform: 'douyin', accountId: EXTRA }, async () => { order.push('a1:start'); await a1.p; order.push('a1:end'); });
    const t2 = runTask({ type: 'comments.read', title: 'a2', platform: 'douyin', accountId: EXTRA }, async () => { order.push('a2:start'); });
    const t3 = runTask({ type: 'works.read', title: 'b', platform: 'douyin' }, async () => { order.push('b:start'); });
    await t3;
    await new Promise((r) => setTimeout(r, 0));
    expect(order).toEqual(['a1:start', 'b:start']);
    a1.resolve();
    await Promise.all([t1, t2]);
    expect(order).toEqual(['a1:start', 'b:start', 'a1:end', 'a2:start']);
  });

  it('1.2.2 回归：等了 5 分钟超时的任务跳过，但排队链不断 —— 后来的任务不会和还在跑的那个同时读同一个标签', async () => {
    vi.useFakeTimers();
    try {
      const holder = deferred();
      const t1 = runTask({ type: 'works.read', title: 'holder', platform: 'douyin', accountId: EXTRA }, async () => { order.push('1:start'); await holder.p; order.push('1:end'); });
      const t2 = runTask({ type: 'comments.read', title: 'waiter', platform: 'douyin', accountId: EXTRA }, async () => { order.push('2:start'); });
      const t2r = t2.then(() => 'done', (e) => String((e as any)?.code || e));
      await vi.advanceTimersByTimeAsync(5 * 60_000 + 10);
      expect(await t2r).toBe('BUSY');
      // 超时之后才来的第三个：第一个还在读，它必须接着等
      const t3 = runTask({ type: 'profile.read', title: 'late', platform: 'douyin', accountId: EXTRA }, async () => { order.push('3:start'); });
      await vi.advanceTimersByTimeAsync(1000);
      expect(order).toEqual(['1:start']);
      holder.resolve();
      await t1;
      await t3;
      expect(order).toEqual(['1:start', '1:end', '3:start']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('前一个出错也放行后面的', async () => {
    const t1 = runTask({ type: 'login.check', title: 'x', platform: 'douyin', accountId: EXTRA }, async () => { throw new Error('boom'); });
    const t2 = runTask({ type: 'login.check', title: 'y', platform: 'douyin', accountId: EXTRA }, async () => 'ok');
    await expect(t1).rejects.toThrow('boom');
    await expect(t2).resolves.toBe('ok');
  });
});

describe('界面上的账号列表与称呼', () => {
  const boot = {
    platforms: [{ id: 'douyin' }, { id: 'kuaishou' }],
    accounts: {
      douyin: { id: 'douyin', platform: 'douyin', status: 'logged_out' },
      [EXTRA]: { id: EXTRA, platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-a1b2c3', createdAt: 1 },
      kuaishou: { id: 'kuaishou', platform: 'kuaishou', status: 'logged_in' },
    },
    accountMeta: { [EXTRA]: { alias: '小号' } },
    profiles: {},
  } as unknown as CreatorHubBoot;

  it('平台任一个账号登录了就算这个平台已登录；已登录账号按平台顺序列出', () => {
    expect(loggedInPlatforms(boot).map((p) => p.id)).toEqual(['douyin', 'kuaishou']);
    expect(loggedInAccounts(boot).map((a) => a.id)).toEqual([EXTRA, 'kuaishou']);
    expect(loggedInAccounts(boot, 'douyin').map((a) => a.id)).toEqual([EXTRA]);
    expect(platformAccounts(boot, 'douyin').map((a) => a.id)).toEqual(['douyin', EXTRA]);
  });

  it('只有一个账号的平台只显示平台名；同平台多个账号带上备注或「账号 N」', () => {
    expect(accountName(boot, 'kuaishou')).toBe('快手');
    expect(accountName(boot, EXTRA)).toBe('抖音（小号）');
    expect(accountName(boot, 'douyin')).toBe('抖音（账号 1）');
    expect(accountName(boot, EXTRA, { withPlatform: false })).toBe('小号');
  });
});

describe('发布编辑器：同一平台勾多个账号', () => {
  it('每个账号一行；默认账号那一行不带 accountId（和旧版本一样）；至少留一个', () => {
    const d = emptyDraft();
    togglePlatform(d, 'douyin');
    expect(accountsFor(d, 'douyin')).toEqual(['douyin']);
    toggleAccount(d, 'douyin', EXTRA);
    expect(rowsOf(d)).toEqual([{ platform: 'douyin', key: 'douyin' }, { platform: 'douyin', key: EXTRA }]);
    const payload = savePayload(d, { mode: 'draft', at: '', gapMin: 0 }) as any;
    expect(payload.targets.map((t: any) => [t.platform, t.accountId])).toEqual([['douyin', undefined], ['douyin', EXTRA]]);
    toggleAccount(d, 'douyin', 'douyin');
    toggleAccount(d, 'douyin', EXTRA);
    expect(accountsFor(d, 'douyin')).toEqual(['douyin']);
  });

  it('从记录载回：同一平台的几行合成一个平台 + 账号列表', () => {
    const post = {
      id: 'p1', action: 'publish', createdAt: 0, updatedAt: 0,
      content: { kind: 'video', title: 't', body: 'b', topics: [], mentions: [], media: ['/v.mp4'] },
      targets: [
        { platform: 'douyin', opts: {}, state: 'draft', route: 'publishRun', updatedAt: 0, history: [] },
        { platform: 'douyin', accountId: EXTRA, opts: {}, state: 'draft', route: 'manual', updatedAt: 0, history: [] },
      ],
    } as any;
    const d = fromPost(post, []);
    expect(d.platforms).toEqual(['douyin']);
    expect(accountsFor(d, 'douyin')).toEqual(['douyin', EXTRA]);
  });
});
