// @vitest-environment happy-dom
/**
 * 工作概览 ·「平台态势」按平台 / 按账号看：
 *   按平台 = 各账号合计（原来的样子）；按账号 = 每个账号一张卡，各自的登录状态、粉丝、作品、监控、今日入库、风控。
 *   同一平台没有多个账号时不出切换；选择记在本机。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import { t } from '../../../i18n';
import { CREATOR_PLATFORMS } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import { HUB_CTX, type HubContext, type PageId, type PlatformScope } from '../console/hubContext';
import OverviewPage from './OverviewPage.vue';

const NOW = Date.now();
const H = 3_600_000;
const A2 = 'douyin-a1b2c3';
const A3 = 'douyin-d4e5f6';

function boot(over: Partial<CreatorHubBoot> = {}): CreatorHubBoot {
  return {
    platforms: [...CREATOR_PLATFORMS], accounts: {}, accountMeta: {}, groups: [], profiles: {}, followerSnapshots: [], risk: {}, tasks: [],
    notify: { channels: [], log: [] }, works: {}, snapshots: [], comments: [], monitors: [], publishes: [], downloads: [], audit: [],
    settings: {} as any, downloadDir: '', limits: {} as any, quietNow: false, ...over,
  };
}
const work = (id: string, accountId?: string) => ({ id, platform: 'douyin', ...(accountId ? { accountId } : {}), title: id, metrics: {}, raw: {}, unverified: [], fetchedAt: NOW });

/** 抖音三个账号（一个没登录、一个在风控冷却），小红书一个账号 */
function multi(): CreatorHubBoot {
  return boot({
    accounts: {
      douyin: { id: 'douyin', platform: 'douyin', status: 'logged_in' },
      [A2]: { id: A2, platform: 'douyin', status: 'logged_in', browserProfile: 'ch-douyin-a1b2c3', createdAt: 1 },
      [A3]: { id: A3, platform: 'douyin', status: 'logged_out', browserProfile: 'ch-douyin-d4e5f6', createdAt: 2 },
      xiaohongshu: { id: 'xiaohongshu', platform: 'xiaohongshu', status: 'logged_in' },
    } as any,
    accountMeta: { [A2]: { alias: '门店号' } } as any,
    profiles: {
      douyin: { platform: 'douyin', nickname: '主号昵称', metrics: { followers: 100 }, raw: {}, fetchedAt: NOW },
      [A2]: { platform: 'douyin', accountId: A2, nickname: '平台昵称', metrics: { followers: 49 }, raw: {}, fetchedAt: NOW },
      xiaohongshu: { platform: 'xiaohongshu', metrics: { followers: 142 }, raw: {}, fetchedAt: NOW },
    } as any,
    works: {
      douyin: { platform: 'douyin', fetchedAt: NOW, sourceUrl: '', items: [work('a'), work('b')], dropped: 0 },
      [A2]: { platform: 'douyin', accountId: A2, fetchedAt: NOW, sourceUrl: '', items: [work('c', A2)], dropped: 0 },
    } as any,
    monitors: [
      { id: 'm1', platform: 'douyin', kind: 'keyword', target: 'x', runs: [{ at: NOW, newCount: 3, items: [] }] },
      { id: 'm2', platform: 'douyin', accountId: A2, kind: 'keyword', target: 'y', runs: [{ at: NOW, newCount: 5, items: [] }] },
    ] as any,
    comments: [{ id: 'c1', platform: 'douyin', accountId: A2, author: 'u', text: 't', fetchedAt: NOW }] as any,
    risk: { [A2]: { platform: 'douyin', accountId: A2, level: 1, cooldownUntil: NOW + H, events: [] } } as any,
  });
}

let wrappers: VueWrapper[] = [];
function mountWith(b: CreatorHubBoot, scope: PlatformScope = 'all') {
  const setPlatform = vi.fn();
  const c: HubContext = {
    boot: ref(b), platform: ref<PlatformScope>(scope), page: ref<PageId>('overview'), query: ref({} as any),
    reload: vi.fn(async () => {}), go: vi.fn(), setPlatform, runTask: vi.fn() as any, cancelTask: vi.fn(async () => {}),
    toast: () => {}, confirm: vi.fn(async () => true), prompt: vi.fn(async () => null), on: () => () => {},
  };
  const Host = defineComponent({ setup: () => () => h(OverviewPage) });
  const w = mount(Host, { global: { provide: { [HUB_CTX as symbol]: c }, mocks: { $t: t }, stubs: { Teleport: true, MiniChart: true } }, attachTo: document.body });
  wrappers.push(w);
  return { w, setPlatform };
}
/** 卡片 → { 标题, 状态, 粉丝, 作品, 监控, 今日入库, 备注 } */
function cards(w: VueWrapper) {
  return w.findAll('[data-test="platform-matrix"] .ch-pstat').map((c) => {
    const dd = c.findAll('dd').map((d) => d.text());
    return {
      platform: c.attributes('data-platform'), account: c.attributes('data-account') || '',
      title: c.find('header strong').text(), count: c.find('header small').exists() ? c.find('header small').text() : '',
      status: c.find('header .ch-chip').text(), dot: c.find('.ch-dot').classes().filter((x) => x !== 'ch-dot').join(' '),
      followers: dd[0], works: dd[1], monitors: dd[2], today: dd[3], note: c.find('.ch-pnote').exists() ? c.find('.ch-pnote').text() : '',
    };
  });
}

beforeEach(() => { localStorage.clear(); });
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  document.body.innerHTML = '';
});

describe('工作概览 · 平台态势按账号看', () => {
  it('默认按平台：一个平台一张卡，是各账号的合计，标出有几个账号', () => {
    const { w } = mountWith(multi());
    expect(w.find('[data-test="matrix-by-platform"]').classes()).toContain('on');
    const list = cards(w);
    expect(list.map((c) => c.title)).toEqual(['抖音', '小红书']);
    expect(list[0]).toMatchObject({ platform: 'douyin', account: '', count: '3 个账号', status: '已登录', followers: '149', works: '3', monitors: '2', today: '9', dot: 'risk' });
    expect(list[1]).toMatchObject({ platform: 'xiaohongshu', count: '', followers: '142', works: '0' });
  });

  it('切到按账号：抖音拆成三张卡（备注 > 昵称 > 账号 N），各是各的数字；没登录的账号也列出来；只有一个账号的平台还是一张卡', async () => {
    const { w, setPlatform } = mountWith(multi());
    await w.find('[data-test="matrix-by-account"]').trigger('click');
    expect(w.find('[data-test="matrix-by-account"]').classes()).toContain('on');
    expect(w.find('[data-test="matrix-by-account"]').attributes('aria-pressed')).toBe('true');
    const list = cards(w);
    expect(list.map((c) => [c.platform, c.account, c.title])).toEqual([
      ['douyin', 'douyin', '抖音（主号昵称）'],
      ['douyin', A2, '抖音（门店号）'],
      ['douyin', A3, '抖音（账号 3）'],
      ['xiaohongshu', 'xiaohongshu', '小红书'],
    ]);
    expect(list[0]).toMatchObject({ status: '已登录', dot: 'logged_in', followers: '100', works: '2', monitors: '1', today: '3', count: '', note: '' });
    expect(list[1]).toMatchObject({ status: '已登录', dot: 'risk', followers: '49', works: '1', monitors: '1', today: '6' });
    expect(list[1].note).toContain('风控冷却到');
    // 没读到粉丝的账号显示「—」，不是 0
    expect(list[2]).toMatchObject({ status: '未登录', dot: 'logged_out', followers: '—', works: '0', monitors: '0', today: '0', note: '' });
    // 各账号加起来 = 按平台时的合计
    const sum = (k: 'works' | 'monitors' | 'today') => list.slice(0, 3).reduce((n, c) => n + Number(c[k]), 0);
    expect([sum('works'), sum('monitors'), sum('today')]).toEqual([3, 2, 9]);
    // 点卡片还是进这个平台
    await w.findAll('[data-test="platform-matrix"] .ch-pstat')[1].trigger('click');
    expect(setPlatform).toHaveBeenCalledWith('douyin');
    // 再切回按平台
    await w.find('[data-test="matrix-by-platform"]').trigger('click');
    expect(cards(w).map((c) => c.title)).toEqual(['抖音', '小红书']);
  });

  it('选择记在本机：下次进来还是按账号', async () => {
    const first = mountWith(multi());
    await first.w.find('[data-test="matrix-by-account"]').trigger('click');
    first.w.unmount();
    wrappers = [];
    const { w } = mountWith(multi());
    expect(w.find('[data-test="matrix-by-account"]').classes()).toContain('on');
    expect(cards(w)).toHaveLength(4);
  });

  it('没有哪个平台有多个账号：不出切换；即使上次选了按账号，也照常一个平台一张卡', () => {
    localStorage.setItem('creator-hub.overview.matrixBy', 'account');
    const b = multi();
    delete (b.accounts as any)[A2];
    delete (b.accounts as any)[A3];
    const { w } = mountWith(b);
    expect(w.find('[data-test="matrix-by"]').exists()).toBe(false);
    expect(cards(w).map((c) => [c.title, c.account])).toEqual([['抖音', ''], ['小红书', '']]);
  });

  it('只看一个平台时：按账号只列这个平台的账号；「收起没有数据的平台」收掉的平台不拆出来', async () => {
    const one = mountWith(multi(), 'douyin');
    await one.w.find('[data-test="matrix-by-account"]').trigger('click');
    expect(cards(one.w).map((c) => c.account)).toEqual(['douyin', A2, A3]);
    one.w.unmount();
    wrappers = [];
    // 快手加了第二个账号但都没登录、没数据：默认被收起，按账号也不出现；取消收起才出现
    const b = multi();
    (b.accounts as any)['kuaishou-aaaaaa'] = { id: 'kuaishou-aaaaaa', platform: 'kuaishou', status: 'unknown', browserProfile: 'ch-kuaishou-aaaaaa', createdAt: 3 };
    const { w } = mountWith(b);
    await w.find('[data-test="matrix-by-account"]').trigger('click');
    expect(cards(w).some((c) => c.platform === 'kuaishou')).toBe(false);
    await w.find('[data-test="platform-matrix"] input[type="checkbox"]').setValue(false);
    expect(cards(w).filter((c) => c.platform === 'kuaishou').map((c) => c.account)).toEqual(['kuaishou', 'kuaishou-aaaaaa']);
  });
});
