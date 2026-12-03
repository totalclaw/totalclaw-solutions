/**
 * 同一平台多个账号（1.2.0）：旧数据迁移、按账号隔离（浏览器档案 / 风控 / 频率闸门 / 数据）、旧版 App 的退路。
 * 只用内存存储与模型桩，不碰真实账号与平台。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreatorHubService, type HubDeps } from './service';
import { InteractService } from './interact/service';
import { PublishStore } from './publish/store';
import { register as registerAccounts2 } from './accounts2';
import type { PageCapture } from '../../../shared/creatorHub/types';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/data/${rel}`,
  };
}

const HOME: PageCapture = { url: 'https://creator.douyin.com/creator-micro/home', title: '', text: '发布作品 作品管理 数据中心', links: [] };
const LOGIN_PAGE: PageCapture = { url: 'https://creator.douyin.com/', title: '', text: '扫码登录 手机号登录 验证码登录 登录', links: [] };
const CHALLENGE: PageCapture = { url: 'https://creator.douyin.com/creator-micro/home', title: '', text: '请完成安全验证', links: [] };
const WORKS_PAGE: PageCapture = {
  url: 'https://creator.douyin.com/creator-micro/content/manage',
  title: '作品管理',
  text: '作品管理\n周末露营装备清单 2026-11-30 播放 1.2万 点赞 856 评论 37\n新手做咖啡的三个误区 2026-11-28 播放 3456 点赞 120 评论 8',
  links: [['周末露营装备清单', 'https://www.douyin.com/video/111']],
};
const COMMENTS_PAGE: PageCapture = {
  url: 'https://creator.douyin.com/creator-micro/interactive/comment',
  title: '评论管理',
  text: '评论管理\n小林同学 2小时前 这个帐篷在哪买的？求链接',
  links: [],
};
const PROFILE_PAGE: PageCapture = { url: 'https://creator.douyin.com/creator-micro/home', title: '', text: '山野日记 粉丝 1234 关注 56 获赞 7890 作品 12', links: [] };

function llm() {
  return vi.fn(async (module: string) => {
    if (module === 'works') return JSON.stringify({ items: [{ title: '周末露营装备清单', publishedAt: '2026-11-30', plays: '1.2万', likes: '856', comments: '37', url: 'https://www.douyin.com/video/111' }] });
    if (module === 'comments') return JSON.stringify({ items: [{ author: '小林同学', text: '这个帐篷在哪买的？求链接', time: '2小时前' }] });
    if (module === 'profile') return JSON.stringify({ nickname: '山野日记', followers: '1234', following: '56', likesTotal: '7890', worksCount: '12' });
    if (module === 'monitor') return JSON.stringify({ items: [] });
    return '{}';
  });
}

let io: ReturnType<typeof memIo>;
let now: number;
let deps: HubDeps;
let svc: CreatorHubService;
const STATE = 'creator-hub/state.json';

beforeEach(() => {
  io = memIo();
  now = Date.UTC(2026, 11, 2, 4, 0, 0);
  deps = { io, llm: llm(), now: () => now };
  svc = new CreatorHubService(deps);
});

const codeOf = (fn: () => unknown): string => {
  try { fn(); return ''; } catch (e) { return String((e as any)?.code || (e as Error).message); }
};

describe('旧数据迁移：每个平台原来的账号就是它的默认账号，登录照旧可用', () => {
  beforeEach(() => {
    // 1.1.0 留下的数据：全部按平台 id 存
    io.files.set(STATE, {
      accounts: {
        douyin: { platform: 'douyin', status: 'logged_in', confirmedBy: 'page', checkedAt: now - 1000, note: '已在创作者后台页面看到登录后的内容' },
        instagram: { platform: 'instagram', status: 'logged_in', profileUrl: 'https://www.instagram.com/demo/' },
      },
      meta: { douyin: { alias: '主号', tags: ['露营'] } },
      profiles: { douyin: { platform: 'douyin', nickname: '山野日记', metrics: { followers: 1000 }, raw: {}, unverified: [], fetchedAt: now - 5000, sourceUrl: '' } },
      guards: { 'works:douyin': now - 10_000 },
      risk: { kuaishou: { platform: 'kuaishou', level: 1, cooldownUntil: now + 30 * 60_000, events: [] } },
      followerSnapshots: [{ platform: 'douyin', date: '2026-12-01', followers: 990 }],
    });
    io.files.set('creator-hub/works.json', { byPlatform: { douyin: { platform: 'douyin', fetchedAt: now - 5000, sourceUrl: '', items: [], dropped: 0 } }, snapshots: [] });
  });

  it('boot：账号带上 id（= 平台 id）、不带浏览器档案；备注 / 资料 / 风控都还挂在原账号上', () => {
    const b = svc.boot();
    expect(b.accountList!.map((a) => a.id)).toEqual(['douyin', 'instagram']);
    expect(b.accounts.douyin).toMatchObject({ id: 'douyin', platform: 'douyin', status: 'logged_in', confirmedBy: 'page' });
    expect(b.accounts.douyin.browserProfile).toBeUndefined();
    expect(b.accounts.instagram.profileUrl).toBe('https://www.instagram.com/demo/');
    expect(b.accountMeta.douyin.alias).toBe('主号');
    expect(b.profiles.douyin.nickname).toBe('山野日记');
    expect(b.works.douyin).toBeTruthy();
    // 读的时候整理，不改写文件
    expect((io.files.get(STATE) as any).accounts.douyin.id).toBeUndefined();
  });

  it('不带账号 id 的旧调用照旧落在默认账号上：频率闸门、风控、读作品都接得上原来的记录', async () => {
    // 原来记下的 works:douyin 闸门还在
    expect(codeOf(() => svc.beginRead('douyin', 'works'))).toBe('TOO_SOON');
    now += 60_000;
    const permit = svc.beginRead('douyin', 'works');
    expect(permit.accountId).toBe('douyin');
    // 原来的快手冷却还在
    expect(codeOf(() => svc.gate('kuaishou', 'manual'))).toBe('COOLING');
    const r = await svc.ingestWorks('douyin', WORKS_PAGE);
    expect(r.works.accountId).toBeUndefined();
    expect(svc.boot().works.douyin.items).toHaveLength(1);
    // 检测登录态（默认账号，不传账号 id）：仍是同一条记录
    expect(svc.checkLogin('douyin', HOME).account).toMatchObject({ id: 'douyin', note: expect.any(String) });
    expect(Object.keys(svc.boot().accounts)).toEqual(['douyin', 'instagram']);
  });

  it('整理是幂等的：保存过（带上 id）的再读一遍不变', () => {
    svc.confirmLogin('douyin', 'logged_in');
    const once = svc.boot().accounts;
    expect((io.files.get(STATE) as any).accounts.douyin.id).toBe('douyin');
    expect(new CreatorHubService(deps).boot().accounts).toEqual(once);
  });
});

describe('添加账号：只在宿主支持独立浏览器档案时', () => {
  it('旧版 App（不支持独立档案）：拒绝添加，说明要升级；不会悄悄建一个和默认账号共用登录的账号', () => {
    expect(codeOf(() => svc.addAccount('douyin', { profiles: false }))).toBe('PROFILES_UNSUPPORTED');
    expect(codeOf(() => svc.addAccount('douyin', {}))).toBe('PROFILES_UNSUPPORTED');
    expect(() => svc.addAccount('douyin', {})).toThrow(/2\.0\.27/);
    expect(svc.boot().accountList).toEqual([]);
  });

  it('外部 Chrome 的平台（YouTube）只支持一个账号', () => {
    expect(codeOf(() => svc.addAccount('youtube', { profiles: true }))).toBe('UNSUPPORTED');
  });

  it('新账号：稳定 id、各自一个独立浏览器档案，两个账号的档案不同，也不是默认分区', () => {
    const a = svc.addAccount('douyin', { profiles: true, alias: '小号' });
    const b = svc.addAccount('douyin', { profiles: true });
    expect(a.id).toMatch(/^douyin-[a-z0-9]{6}$/);
    expect(a.browserProfile).toBe(`ch-${a.id}`);
    expect(b.browserProfile).not.toBe(a.browserProfile);
    expect(a.status).toBe('unknown');
    const boot = svc.boot();
    expect(boot.accountMeta[a.id!].alias).toBe('小号');
    expect(boot.audit[0]).toMatchObject({ kind: 'account.add', platform: 'douyin', accountId: b.id });
    expect(svc.accountLabel(a.id!)).toBe('抖音（小号）');
    expect(svc.accountLabel(b.id!)).toBe('抖音（账号 3）');
  });

  it('一个平台最多 10 个账号（含默认账号）', () => {
    for (let i = 0; i < 9; i += 1) svc.addAccount('kuaishou', { profiles: true });
    expect(codeOf(() => svc.addAccount('kuaishou', { profiles: true }))).toBe('TOO_MANY');
  });

  it('accounts2：acct.add / acct.remove / acct.orphans（只认本工作台建的、没人用的档案）', async () => {
    const actions = new Map<string, (p: any) => unknown>();
    registerAccounts2(svc, (name, fn) => actions.set(name, fn), {} as any);
    const a = (await actions.get('acct.add')!({ platform: 'xiaohongshu', profiles: true })) as any;
    const gone = (await actions.get('acct.add')!({ platform: 'xiaohongshu', profiles: true })) as any;
    const removed = (await actions.get('acct.remove')!({ accountId: gone.id })) as any;
    expect(removed.browserProfile).toBe(gone.browserProfile);
    const r = (await actions.get('acct.orphans')!({ profiles: [a.browserProfile, gone.browserProfile, 'douyin-acc2', 'other-solution', 'ch-weibo-a1b2c3'] })) as any;
    expect(r.orphans).toEqual([gone.browserProfile]);
    await expect(Promise.resolve().then(() => actions.get('acct.add')!({ platform: 'xiaohongshu' }))).rejects.toMatchObject({ code: 'PROFILES_UNSUPPORTED' });
  });
});

describe('按账号隔离', () => {
  let extra: string;
  beforeEach(() => {
    extra = svc.addAccount('douyin', { profiles: true }).id!;
    svc.checkLogin('douyin', HOME);
    svc.checkLogin('douyin', HOME, extra);
  });

  it('登录态各记各的：后加的账号登出不影响默认账号', () => {
    svc.checkLogin('douyin', LOGIN_PAGE, extra);
    const b = svc.boot();
    expect(b.accounts.douyin.status).toBe('logged_in');
    expect(b.accounts[extra].status).toBe('logged_out');
    expect(svc.patrolDue()).toEqual([]);
  });

  it('给了不存在 / 别的平台的账号 id 就报错，绝不回落到默认账号', () => {
    const other = svc.addAccount('kuaishou', { profiles: true }).id!;
    expect(codeOf(() => svc.beginRead('douyin', 'works', 'manual', 'douyin-zzzzzz'))).toBe('NO_ACCOUNT');
    expect(codeOf(() => svc.beginRead('douyin', 'works', 'manual', other))).toBe('NO_ACCOUNT');
    expect(codeOf(() => svc.checkLogin('douyin', HOME, other))).toBe('NO_ACCOUNT');
  });

  it('读页面频率闸门按账号：同平台两个账号不共用一份间隔', () => {
    expect(svc.beginRead('douyin', 'works').accountId).toBe('douyin');
    expect(svc.beginRead('douyin', 'works', 'manual', extra).accountId).toBe(extra);
    expect(codeOf(() => svc.beginRead('douyin', 'works', 'manual', extra))).toBe('TOO_SOON');
    expect(codeOf(() => svc.beginRead('douyin', 'works'))).toBe('TOO_SOON');
  });

  it('风控按账号：一个账号遇到验证进冷却，另一个照常；冷却记录带账号 id', async () => {
    await expect(svc.ingestWorks('douyin', { ...WORKS_PAGE, text: `${WORKS_PAGE.text}\n请完成安全验证` }, undefined, extra)).rejects.toMatchObject({ code: 'PLATFORM_CHALLENGE' });
    expect(codeOf(() => svc.gate(extra, 'manual'))).toBe('COOLING');
    expect(codeOf(() => svc.gate('douyin', 'manual'))).toBe('');
    const r = svc.boot().risk[extra];
    expect(r).toMatchObject({ platform: 'douyin', accountId: extra, level: 1 });
    expect(svc.boot().risk.douyin).toBeUndefined();
    // 风控中心：解除只解这个账号
    svc.riskClear('douyin', extra);
    expect(codeOf(() => svc.gate(extra, 'manual'))).toBe('');
    // 登录检测遇到验证也只记在这个账号上
    svc.checkLogin('douyin', CHALLENGE, extra);
    expect(svc.boot().risk[extra].level).toBeGreaterThan(0);
    expect(svc.boot().risk.douyin).toBeUndefined();
  });

  it('作品 / 快照 / 资料 / 粉丝快照按账号存，互不覆盖', async () => {
    await svc.ingestWorks('douyin', WORKS_PAGE);
    await svc.ingestWorks('douyin', WORKS_PAGE, undefined, extra);
    const b = svc.boot();
    expect(Object.keys(b.works).sort()).toEqual(['douyin', extra].sort());
    expect(b.works[extra]).toMatchObject({ platform: 'douyin', accountId: extra });
    expect(b.works[extra].items[0].accountId).toBe(extra);
    expect(b.works.douyin.items[0].accountId).toBeUndefined();
    expect(b.snapshots.filter((s) => s.platform === 'douyin')).toHaveLength(2);
    svc.beginProfileRead('douyin', 'manual', extra);
    const prof = await svc.ingestProfile('douyin', PROFILE_PAGE, extra);
    expect(prof.accountId).toBe(extra);
    expect(svc.boot().profiles[extra].metrics.followers).toBe(1234);
    expect(svc.boot().profiles.douyin).toBeUndefined();
    expect(svc.boot().followerSnapshots).toEqual([{ platform: 'douyin', accountId: extra, date: expect.any(String), followers: 1234 }]);
  });

  it('同样一条评论出现在两个账号下：各记各的（id 不同），默认账号的 id 与旧版本一致', async () => {
    await svc.ingestComments('douyin', COMMENTS_PAGE);
    await svc.ingestComments('douyin', COMMENTS_PAGE, extra);
    const list = svc.boot().comments;
    expect(list).toHaveLength(2);
    expect(new Set(list.map((c) => c.id)).size).toBe(2);
    expect(list.find((c) => !c.accountId)).toBeTruthy();
    expect(list.find((c) => c.accountId === extra)).toBeTruthy();
  });

  it('保存作品：用作品所属账号自己的浏览器档案去取；默认账号用默认分区', async () => {
    const reqs: any[] = [];
    deps.download = vi.fn(async (req) => { reqs.push(req); return { path: `/dl/${reqs.length}.mp4`, bytes: 10 }; });
    svc = new CreatorHubService(deps);
    await svc.ingestWorks('douyin', WORKS_PAGE);
    await svc.ingestWorks('douyin', WORKS_PAGE, undefined, extra);
    const work = svc.boot().works[extra].items[0];
    const page: PageCapture = { url: work.url!, title: '', text: '视频', links: [], media: ['https://v.example.com/a.mp4'] };
    expect((await svc.downloadWork('douyin', work.id, page, extra)).state).toBe('done');
    expect((await svc.downloadWork('douyin', work.id, page)).state).toBe('done');
    expect(reqs[0].profile).toBe(svc.boot().accounts[extra].browserProfile);
    expect(reqs[1].profile).toBeUndefined();
    expect(svc.boot().downloads[1].accountId).toBe(extra);
  });

  it('监控「用哪个账号看」：每小时上限与同时只跑一条都按浏览器身份分开；暂停 / 启用不丢指定的账号', () => {
    const cap = svc.boot().limits.monitorHourlyCap;
    const mDefault = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0 });
    const mExtra = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0, accountId: extra });
    expect(mExtra.accountId).toBe(extra);
    expect(mDefault.accountId).toBeUndefined();
    // 默认分区这一小时用完了上限：默认分区的监控被拦，后加账号的照常
    const s = io.read<any>(STATE, {});
    s.monitorLog = Array.from({ length: cap }, () => now - 60_000);
    io.write(STATE, s);
    expect(codeOf(() => svc.beginMonitor(mDefault.id, 'manual'))).toBe('HOURLY_CAP');
    const permit = svc.beginMonitor(mExtra.id, 'manual');
    expect(permit.accountId).toBe(extra);
    // 只改间隔的保存（暂停 / 启用）不带账号：原来指定的账号保留
    expect(svc.saveMonitor({ id: mExtra.id, platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0 }).accountId).toBe(extra);
    // 明确改成不指定
    expect(svc.saveMonitor({ id: mExtra.id, platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0, accountId: '' }).accountId).toBeUndefined();
  });

  it('监控指定的账号删掉了：报错让人换账号，不会退回默认分区去看', () => {
    const m = svc.saveMonitor({ platform: 'douyin', kind: 'keyword', query: '露营', intervalHours: 0, accountId: extra });
    svc.removeAccount(extra);
    expect(codeOf(() => svc.beginMonitor(m.id, 'manual'))).toBe('NO_ACCOUNT');
  });

  it('删除后加的账号：记录 / 资料 / 备注 / 风控 / 闸门都删掉，回传它的档案名给渲染层去清；历史作品保留', async () => {
    await svc.ingestWorks('douyin', WORKS_PAGE, undefined, extra);
    svc.setAccountMeta(extra, { alias: '小号' });
    svc.trip(extra, 'challenge');
    const prof = svc.boot().accounts[extra].browserProfile;
    const r = svc.removeAccount(extra);
    expect(r).toEqual({ id: extra, platform: 'douyin', browserProfile: prof });
    const b = svc.boot();
    expect(b.accounts[extra]).toBeUndefined();
    expect(b.accountMeta[extra]).toBeUndefined();
    expect(b.risk[extra]).toBeUndefined();
    expect(Object.keys((io.files.get(STATE) as any).guards).some((k) => k.endsWith(extra))).toBe(false);
    expect(b.works[extra]).toBeTruthy();
    expect(codeOf(() => svc.beginRead('douyin', 'works', 'manual', extra))).toBe('NO_ACCOUNT');
    // 默认账号用默认分区：删记录时不回传档案（默认分区不能清）
    expect(svc.removeAccount('douyin')).toEqual({ id: 'douyin', platform: 'douyin' });
  });

  it('登录态巡检返回账号 id（同平台两个账号各巡各的）；任务记下账号 id', () => {
    deps.now = () => now;
    svc.setSettings({ patrolHours: 6 });
    now += 7 * 3_600_000;
    expect(svc.patrolDue().sort()).toEqual(['douyin', extra].sort());
    const t = svc.upsertTask({ type: 'login.check', platform: 'douyin', accountId: extra, title: 'x', state: 'running' } as any);
    expect(t.accountId).toBe(extra);
    expect(svc.upsertTask({ type: 'login.check', platform: 'douyin', accountId: 'douyin', title: 'y' } as any).accountId).toBeUndefined();
  });

  it('批量备注 / 划组按账号 id；人设组里同一平台的两个账号可以分开', () => {
    const g1 = svc.saveGroup({ name: '露营' });
    svc.batchAccountMeta(['douyin', extra, 'nope-zzzzzz'], { groupId: g1.id, addTags: '主力' });
    svc.setAccountMeta(extra, { groupId: '' });
    const meta = svc.boot().accountMeta;
    expect(meta.douyin).toMatchObject({ groupId: g1.id, tags: ['主力'] });
    expect(meta[extra].groupId).toBeUndefined();
    expect(meta[extra].tags).toEqual(['主力']);
    expect(codeOf(() => svc.setAccountMeta('douyin-zzzzzz', { alias: 'x' }))).toBe('NO_ACCOUNT');
  });
});

describe('评论 / 私信读取按账号', () => {
  it('同平台两个账号：各自登录检查、各自的读页面节奏；到点读取按账号各算', () => {
    const extra = svc.addAccount('douyin', { profiles: true }).id!;
    svc.checkLogin('douyin', HOME);
    const ia = new InteractService({ core: svc, llm: async () => '{}' });
    // 后加的账号还没登录：不放行，也不拿默认账号的登录顶替
    expect(codeOf(() => ia.beginRead('douyin', 'list', 'manual', extra))).toBe('NOT_LOGGED_IN');
    svc.checkLogin('douyin', HOME, extra);
    expect(ia.beginRead('douyin', 'list', 'manual', extra).url).toContain('comment');
    // 默认账号紧接着读不受后加账号的节奏影响
    expect(ia.beginRead('douyin', 'list', 'manual').url).toContain('comment');
    expect(codeOf(() => ia.beginRead('douyin', 'list', 'manual', extra))).toBe('TOO_SOON');
    ia.saveSyncParams('douyin', { includeList: true, recentWorks: 0, intervalHours: 6 });
    expect(ia.dueSync().sort()).toEqual(['douyin', extra].sort());
    ia.finishSync('douyin', { pages: 1 }, extra);
    expect(ia.dueSync()).toEqual(['douyin']);
  });
});

describe('发布：同一平台勾多个账号', () => {
  const T0 = Date.UTC(2026, 11, 2, 2, 0, 0);
  let t = T0;
  let store: PublishStore;
  const accounts = new Set(['douyin-a1b2c3', 'douyin-d4e5f6']);
  beforeEach(() => {
    t = T0;
    const mem = memIo();
    store = new PublishStore({ read: mem.read, write: mem.write, now: () => t, exists: () => true, accountOk: (p, id) => p === 'douyin' && accounts.has(id) });
  });
  const content = { kind: 'video', title: '山野日记', body: '周末去山里走了走', topics: '#户外', media: ['/m/a.mp4'] };

  it('每个账号一行；后加的账号只走「打开发布页 + 照清单填」，默认账号照平台规则', () => {
    const post = store.upsert({ content, action: 'publish', schedule: { mode: 'draft' }, targets: [
      { platform: 'douyin', opts: {} }, { platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} }, { platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} },
    ] });
    expect(post.targets.map((x) => x.accountId || x.platform)).toEqual(['douyin', 'douyin-a1b2c3']);
    expect(post.targets[0].route).toBe('publishRun');
    expect(post.targets[1].route).toBe('manual');
  });

  it('勾了已删除的账号：拒绝保存，不悄悄改成默认账号去发', () => {
    expect(() => store.upsert({ content, action: 'publish', schedule: { mode: 'draft' }, targets: [{ platform: 'douyin', accountId: 'douyin-zzzzzz', opts: {} }] })).toThrow(/已经删除/);
  });

  it('错峰按行排；防重按账号（同一个账号发过才算重复，矩阵里别的账号发同一条不算）', () => {
    const post = store.upsert({ content, action: 'publish', schedule: { mode: 'stagger', at: T0 + 3_600_000, gapMin: 10 }, targets: [
      { platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} }, { platform: 'douyin', accountId: 'douyin-d4e5f6', opts: {} },
    ] });
    expect(post.targets.map((x) => x.at)).toEqual([T0 + 3_600_000, T0 + 3_600_000 + 10 * 60_000]);
    t = T0 + 4 * 3_600_000;
    const a = store.claim(post.id, 'douyin-a1b2c3');
    expect(a.ok).toBe(true);
    store.mark(post.id, 'douyin-a1b2c3', 'handback');
    // 同一内容、另一个账号：不算重复
    expect(store.claim(post.id, 'douyin-d4e5f6').ok).toBe(true);
    // 另一条发布、同一个账号、同样内容：算重复
    const again = store.upsert({ content, action: 'publish', schedule: { mode: 'now' }, targets: [{ platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} }] });
    const dup = store.claim(again.id, 'douyin-a1b2c3');
    expect(dup.ok).toBe(false);
    // 发布页占用也按账号
    expect(store.busyFor(again.id, 'douyin-a1b2c3')).toBeTruthy();
    expect(store.busyFor(again.id, 'douyin')).toBeNull();
  });

  it('1.2.2 回归：账号删掉后，它的定时行到点不再每分钟派一次（改成已取消、写明原因），也不再挤掉别的排期', () => {
    const at = T0 + 120_000;
    const stuck1 = store.upsert({ content, action: 'publish', schedule: { mode: 'at', at }, targets: [{ platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} }] });
    const stuck2 = store.upsert({ content: { ...content, title: '第二条' }, action: 'publish', schedule: { mode: 'at', at: at + 1000 }, targets: [{ platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} }] });
    const ok = store.upsert({ content: { ...content, title: '别的账号' }, action: 'publish', schedule: { mode: 'at', at: at + 2000 }, targets: [{ platform: 'douyin', accountId: 'douyin-d4e5f6', opts: {} }] });
    accounts.delete('douyin-a1b2c3');
    try {
      t = T0 + 10 * 60_000;
      for (let i = 0; i < 3; i += 1) {
        // 每轮最多派 2 条：删掉的账号那两行不能占着这两个名额
        expect(store.due().map((d) => d.id)).toEqual([ok.id]);
        t += 60_000;
      }
      for (const id of [stuck1.id, stuck2.id]) {
        const row = store.get(id).targets[0];
        expect(row.state).toBe('cancelled');
        expect(row.note).toMatch(/已经删除/);
      }
      // 已删除账号的行不能再重新排期（排上了到点也派不出去）
      expect(codeOf(() => store.enqueue(stuck1.id, { mode: 'at', at: t + 3_600_000 }))).toBe('NO_ACCOUNT');
    } finally {
      accounts.add('douyin-a1b2c3');
    }
  });

  it('1.2.2 回归：准备时发现账号已删除 —— 这一行记成未完成（写明原因），不再留在排期 / 待准备里', () => {
    const post = store.upsert({ content, action: 'publish', schedule: { mode: 'now' }, targets: [{ platform: 'douyin', accountId: 'douyin-a1b2c3', opts: {} }] });
    accounts.delete('douyin-a1b2c3');
    try {
      expect(codeOf(() => store.claim(post.id, 'douyin-a1b2c3'))).toBe('NO_ACCOUNT');
      const row = store.get(post.id).targets[0];
      expect(row.state).toBe('failed');
      expect(row.note).toMatch(/已经删除/);
    } finally {
      accounts.add('douyin-a1b2c3');
    }
  });

  it('1.2.2 回归：删除账号（acct.remove）时通知发布区取消它的排期', async () => {
    const extra = svc.addAccount('douyin', { profiles: true }).id!;
    const used: Array<[string, unknown]> = [];
    const actions = new Map<string, (p: any) => unknown>();
    const env = { use: (name: string) => (name === 'publish.accountRemoved' ? (id: unknown) => { used.push([name, id]); return 1; } : undefined) } as any;
    registerAccounts2(svc, (name, fn) => actions.set(name, fn), env);
    await actions.get('acct.remove')!({ accountId: extra });
    expect(used).toEqual([['publish.accountRemoved', extra]]);
  });
});
