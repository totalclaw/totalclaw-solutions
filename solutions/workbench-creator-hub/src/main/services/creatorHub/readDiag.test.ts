/**
 * 读取诊断：每一步停下来时给人看的话、ipc 包装层的记录（诊断文件 / 操作记录 / 任务记录）、读取自检（只看不存）。
 */
import { describe, expect, it, vi } from 'vitest';
import { CREATOR_PLATFORMS, type CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { ReadDiag } from '../../../shared/creatorHub/readDiag';
import type { PageCapture } from '../../../shared/creatorHub/types';
import { CreatorHubError, type HubCore, type HubIo } from './core';
import { normalizeText, numberAppearsIn, pageForms } from './extract';
import { diagFromError, diagFromLogin, diagFromStats, F_READ_DIAG, loadDiags, sanitizeCaptureExtras, stashStats, takeStats } from './readDiag';
import { loginVerdict } from './readers';
import { traceRead, type TraceHost } from './readTrace';
import { register as registerSelftest, selftestPlan } from './readSelftest';
import * as F from './__fixtures__/platformPages';
import { CreatorHubService } from './service';
import { InteractService } from './interact/service';

const def = (id: string): CreatorPlatformDef => CREATOR_PLATFORMS.find((p) => p.id === id)!;
const NOW = Date.UTC(2026, 11, 3, 8);

function memIo(): HubIo & { files: Map<string, unknown> } {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T) => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback) as T,
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/tmp/${rel}`,
  };
}

const blank = (url: string, text = '', meta?: PageCapture['meta']): PageCapture => ({ url, title: '', text, links: [], ...(meta ? { meta } : {}) });

describe('回归：只有图标的数字列表（小红书 / 快手 / 视频号）与表格', () => {
  it('以前：换行收成空格后「37 856 120」每个数都像被空格分组的大数，全部核对不过；现在按行 / 格子分开核对', () => {
    const text = F.XHS_WORKS.page.text;
    expect(numberAppearsIn(normalizeText(text), '856')).toBe(false); // 旧写法：页面文字只收空白
    expect(numberAppearsIn(pageForms(F.XHS_WORKS.page).lines, '856')).toBe(true);
    expect(numberAppearsIn(pageForms(F.TIKTOK_WORKS.page).lines, '856')).toBe(true);
    // 「1 234」这种同一行里空格分组的数仍然不放过
    expect(numberAppearsIn(pageForms(blank('https://x', '播放 1 234')).lines, '234')).toBe(false);
  });
});

describe('诊断话术', () => {
  const page = (meta: PageCapture['meta'], text = '笔记管理 全部笔记 已发布 审核中 '.repeat(5)) => blank('https://creator.xiaohongshu.com/new/note-manager?tab=1', text, meta);

  it('列表没加载出来：说等了几秒、滚了几次', () => {
    const d = diagFromStats('xiaohongshu', 'works', page({ waitedMs: 18_400, scrolls: 2, ready: 'missing' }), { via: 'model', found: 0, kept: 0 }, NOW);
    expect(d).toMatchObject({ ok: false, stage: 'list', code: 'LIST_NOT_READY', url: 'https://creator.xiaohongshu.com/new/note-manager' });
    expect(d.message).toContain('作品列表没加载出来（等了 18 秒、滚了 2 次');
    expect(d.facts).toMatchObject({ waitedSec: 18, scrolls: 2, ready: 'missing' });
  });

  it('列表是空的：引用页面上的字样，算正常', () => {
    const d = diagFromStats('kuaishou', 'works', page({ ready: 'empty', readyMark: '暂无作品' }), { via: 'model', found: 0, kept: 0 }, NOW);
    expect(d).toMatchObject({ ok: true, code: 'LIST_EMPTY' });
    expect(d.message).toBe('作品列表是空的：页面上写着「暂无作品」');
  });

  it('模型读出 12 条、核对通过 0 条：说原因，并给数字写法样本', () => {
    const d = diagFromStats('douyin', 'works', page({}), {
      via: 'model', found: 12, kept: 0, textMissing: 12, numbers: 3, numbersFailed: 3,
      samples: [{ key: 'plays', model: '12000', page: ['1.2万', '856'] }],
    }, NOW);
    expect(d).toMatchObject({ ok: false, stage: 'verify', code: 'VERIFY_DROPPED_ALL' });
    expect(d.message).toContain('模型读出 12 条，核对通过 0 条：标题 / 正文在页面上找不到');
    expect(d.message).toContain('3 个数字在页面上找不到，没有采用（例：模型给「12000」，页面附近的写法是「1.2万 / 856」）');
  });

  it('页面文字只有 N 字：像空白页', () => {
    const d = diagFromStats('wxchannels', 'works', blank('https://channels.weixin.qq.com/platform/post/list', '视频号助手', { waitedMs: 20_000 }), { via: 'model', found: 0, kept: 0 }, NOW);
    expect(d).toMatchObject({ ok: false, stage: 'page', code: 'BLANK_PAGE' });
    expect(d.message).toMatch(/^页面文字只有 5 字，像空白页（等了 20 秒/);
  });

  it('读到了：说模型认出几条、核对通过几条；接口读到的单独说明', () => {
    expect(diagFromStats('tiktok', 'works', page({}), { via: 'model', found: 3, kept: 2, numbers: 6, numbersFailed: 0 }, NOW).message).toBe('读到 2 条（模型认出 3 条，核对通过 2 条）');
    const api = diagFromStats('bilibili', 'works', page({}), { via: 'api', apiKey: 'bili.archives', found: 2, kept: 2 }, NOW);
    expect(api).toMatchObject({ ok: true, code: 'OK' });
    expect(api.message).toBe('通过页面自己的数据接口读到 2 条（数字直接取自接口原文）');
  });

  it('shadow DOM 补读、外部 Chrome 只读到开头 2400 字：写进过程事实', () => {
    const d = diagFromStats('youtube', 'works', page({ waitedMs: 3000, source: 'foreground-short' }, '短'), { via: 'model', found: 0, kept: 0 }, NOW);
    expect(d.message).toContain('外部 Chrome 只读到了页面开头 2400 字');
    const w = diagFromStats('wxchannels', 'works', page({ shadowChars: 180 }), { via: 'model', found: 2, kept: 2 }, NOW);
    expect(w.facts?.shadowChars).toBe(180);
  });

  it('资料：哪几项没核对上', () => {
    const d = diagFromStats('instagram', 'profile', page({}), { via: 'model', found: 3, kept: 2, nickname: true, unverifiedKeys: ['likesTotal'] }, NOW);
    expect(d.message).toBe('读到账号资料：2 项数字核对通过；获赞数 在页面上没核对上，没有采用');
    expect(d.code).toBe('OK_PARTIAL');
  });

  it('按错误码归到某一步', () => {
    const p = blank('https://cp.kuaishou.com/article/manage/video', '扫码登录', { waitedMs: 4000 });
    expect(diagFromError('kuaishou', 'works', p, 'NOT_LOGGED_IN', 'x', NOW)).toMatchObject({ stage: 'login', message: expect.stringContaining('停在登录页（请在浏览器里登录你自己的账号）') });
    expect(diagFromError('kuaishou', 'works', p, 'PLATFORM_CHALLENGE', '快手要求验证，已冷却 30 分钟', NOW)).toMatchObject({ stage: 'risk', message: '页面被平台拦截（滑块 / 验证 / 限频）：快手要求验证，已冷却 30 分钟' });
    expect(diagFromError('kuaishou', 'works', p, 'NOT_OWN_PAGE', 'x', NOW).message).toBe('页面不是本账号的后台页，没有读取：浏览器停在 https://cp.kuaishou.com/article/manage/video');
    expect(diagFromError('kuaishou', 'works', p, 'EMPTY_PAGE', 'x', NOW).stage).toBe('page');
    expect(diagFromError('kuaishou', 'works', p, 'LLM_FORMAT', '模型没有按要求返回结构化结果，请重试', NOW).stage).toBe('model');
    expect(diagFromError('kuaishou', 'works', null, 'CAPTURE', '内置浏览器接口不可用', NOW)).toMatchObject({ stage: 'capture', message: '打开 / 读取页面这一步失败：内置浏览器接口不可用' });
  });

  it('登录：依据写清楚', () => {
    const x = F.LOGGED_IN_HOMES.twitter;
    expect(diagFromLogin(def('twitter'), x, loginVerdict(def('twitter'), x), '', false, NOW).message).toBe('已登录：页面上有「Bookmarks」');
    const out = F.LOGIN_PAGES.xiaohongshu;
    expect(diagFromLogin(def('xiaohongshu'), out, loginVerdict(def('xiaohongshu'), out), '', false, NOW).message).toBe('停在登录页（地址是登录页，请在浏览器里登录）');
    const bili = F.BILI_LOGGED_OUT.page;
    expect(diagFromLogin(def('bilibili'), bili, loginVerdict(def('bilibili'), bili), '', false, NOW).message).toContain('页面自己的账号信息接口说未登录');
  });

  it('话里不带作品标题、评论原文', () => {
    const d = diagFromStats('xiaohongshu', 'works', F.XHS_WORKS.page, { via: 'model', found: 2, kept: 0, textMissing: 2 }, NOW);
    expect(d.message).not.toContain('周末露营');
  });
});

describe('渲染层传来的过程事实：只留认识的字段', () => {
  it('限长、丢掉不认识的字段', () => {
    const r = sanitizeCaptureExtras({
      meta: { waitedMs: 1200.7, scrolls: 2, ready: 'found', readyMark: 'x'.repeat(200), source: 'dom', evil: 'x', shadowChars: -3 },
      api: [{ key: 'bili.archives', url: 'https://member.bilibili.com/x', status: 200, body: 'y'.repeat(500_000), extra: 1 }],
    });
    expect(r.meta).toEqual({ waitedMs: 1201, scrolls: 2, ready: 'found', readyMark: 'x'.repeat(60), source: 'dom' });
    expect(r.api?.[0].body.length).toBe(400_000);
    expect(Object.keys(r.api![0]).sort()).toEqual(['body', 'key', 'status', 'url']);
  });
});

describe('ipc 包装层：记诊断、挂任务、写操作记录', () => {
  function host() {
    const io = memIo();
    const tasks: any[] = [];
    const audits: any[] = [];
    const h: TraceHost = {
      io,
      now: () => NOW,
      def: (p) => def(String(p)),
      audit: (kind, detail, platform) => { audits.push({ kind, detail, platform }); },
      upsertTask: (t) => { tasks.push(t); return t; },
    };
    return { h, io, tasks, audits };
  }

  it('读到 0 条：诊断进文件、进操作记录、挂到任务上，结果里带回诊断', async () => {
    const { h, io, tasks, audits } = host();
    const wrapped = traceRead('works.ingest', h, async () => {
      stashStats('xiaohongshu', 'works', { via: 'model', found: 0, kept: 0 });
      return { works: { items: [] }, added: 0 };
    });
    const page = { ...F.XHS_WORKS.page, meta: { waitedMs: 20_000, scrolls: 0, ready: 'missing' as const } };
    const r: any = await wrapped({ platform: 'xiaohongshu', page, taskId: 'task-1' });
    expect(r.readDiag).toMatchObject({ code: 'LIST_NOT_READY', kind: 'works' });
    expect(loadDiags(io).last['xiaohongshu:works']).toMatchObject({ code: 'LIST_NOT_READY' });
    expect(audits).toEqual([expect.objectContaining({ kind: 'read.diag', platform: 'xiaohongshu' })]);
    expect(tasks).toEqual([{ id: 'task-1', diag: r.readDiag.message }]);
  });

  it('出错：按错误码记下、原错误照样抛出', async () => {
    const { h, io } = host();
    const wrapped = traceRead('works.ingest', h, async () => { throw new CreatorHubError('NOT_LOGGED_IN', '页面停在登录页'); });
    await expect(wrapped({ platform: 'kuaishou', page: F.LOGIN_PAGES.kuaishou })).rejects.toThrow('页面停在登录页');
    expect(loadDiags(io).last['kuaishou:works']).toMatchObject({ stage: 'login', ok: false });
  });

  it('多屏读作品：第 2 屏起成功了不覆盖第 1 屏的诊断', async () => {
    const { h, io } = host();
    const wrapped = traceRead('works.ingest', h, async () => {
      stashStats('tiktok', 'works', { via: 'model', found: 0, kept: 0 });
      return { works: { items: [] } };
    });
    await wrapped({ platform: 'tiktok', page: F.TIKTOK_WORKS.page, screen: 1 });
    expect(io.files.has(F_READ_DIAG)).toBe(false);
  });

  it('检测登录：按页面重新判一次，诊断里写依据；OK 的不写操作记录', async () => {
    const { h, io, audits } = host();
    const wrapped = traceRead('account.check', h, async () => ({ account: { status: 'logged_in' }, risk: '' }));
    await wrapped({ platform: 'twitter', page: F.LOGGED_IN_HOMES.twitter });
    expect(loadDiags(io).last['twitter:login'].message).toContain('Bookmarks');
    expect(audits).toEqual([]);
  });

  it('不读页面的 action 原样放行', async () => {
    const { h } = host();
    const fn = vi.fn(async () => 42);
    expect(traceRead('settings.save', h, fn)).toBe(fn);
  });

  it('记诊断出错不影响读取结果', async () => {
    const { h } = host();
    h.io.write = () => { throw new Error('disk full'); };
    const wrapped = traceRead('works.ingest', h, async () => ({ ok: 1 }));
    await expect(wrapped({ platform: 'douyin', page: F.XHS_WORKS.page })).resolves.toMatchObject({ ok: 1 });
  });
});

describe('读取自检（只看不存）', () => {
  function fakeCore(over: Partial<HubCore> = {}) {
    const io = memIo();
    const audits: any[] = [];
    const trips: string[] = [];
    const core = {
      io,
      now: () => NOW,
      platforms: () => CREATOR_PLATFORMS.map((p) => ({ ...p })),
      def: (p: unknown) => def(String(p)),
      audit: (kind: string, detail: string, platform?: string) => { audits.push({ kind, detail, platform }); },
      llmText: async () => '',
      llmJson: vi.fn(async () => F.XHS_WORKS.model),
      notify: () => {},
      gate: vi.fn(() => ({ probe: false })),
      trip: (key: string) => { trips.push(key); return '平台要求验证，已冷却'; },
      readOk: vi.fn(),
      account: () => ({ platform: 'xiaohongshu', status: 'logged_in' }),
      settings: () => ({}),
      downloadDir: () => '/tmp',
      ...over,
    } as unknown as HubCore;
    const actions = new Map<string, (p: any) => any>();
    registerSelftest(core, (a, fn) => { actions.set(a, fn); }, {} as any);
    return { core, io, audits, trips, act: (a: string, p: any) => actions.get(a)!(p) };
  }

  it('计划：三页；作品在本人主页的平台没填主页就跳过并说明', () => {
    expect(selftestPlan(def('xiaohongshu'), '', 'xiaohongshu').steps.map((s) => s.kind)).toEqual(['works', 'profile', 'comments']);
    const ig = selftestPlan(def('instagram'), '', 'instagram');
    expect(ig.steps[0].skip).toContain('先在「平台账号」填写你自己的主页链接');
  });

  it('先过风控 / 休眠闸门；同一账号两分钟内只自检一次', () => {
    const t = fakeCore();
    t.act('readcheck.begin', { platform: 'xiaohongshu' });
    expect((t.core.gate as any)).toHaveBeenCalledWith('xiaohongshu', 'manual');
    expect(() => t.act('readcheck.begin', { platform: 'xiaohongshu' })).toThrow(/读取自检会打开三个页面/);
  });

  it('自检一页：整理并核对，只给诊断，不写作品数据', async () => {
    const t = fakeCore();
    const d: ReadDiag = await t.act('readcheck.page', { platform: 'xiaohongshu', kind: 'works', page: F.XHS_WORKS.page });
    expect(d).toMatchObject({ ok: true, code: 'OK', selftest: true, message: '读到 2 条（模型认出 2 条，核对通过 2 条）' });
    expect([...t.io.files.keys()]).toEqual([F_READ_DIAG]);
    expect(t.audits).toEqual([expect.objectContaining({ kind: 'read.selftest' })]);
    expect(loadDiags(t.io).last['xiaohongshu:works:selftest']).toBeTruthy();
  });

  it('停在登录页 / 平台拦截：给出那一步的诊断；拦截照样进冷却', async () => {
    const t = fakeCore();
    const d1: ReadDiag = await t.act('readcheck.page', { platform: 'kuaishou', kind: 'works', page: F.LOGIN_PAGES.kuaishou });
    expect(d1).toMatchObject({ stage: 'login', code: 'NOT_LOGGED_IN' });
    const challenge = blank('https://cp.kuaishou.com/article/manage/video', '请完成安全验证 拖动下方滑块完成拼图');
    const d2: ReadDiag = await t.act('readcheck.page', { platform: 'kuaishou', kind: 'works', page: challenge });
    expect(d2.stage).toBe('risk');
    expect(t.trips).toEqual(['kuaishou']);
    expect((t.core.llmJson as any)).not.toHaveBeenCalled();
  });

  it('渲染层打开页面就失败：记成「打开 / 读取页面这一步失败」', async () => {
    const t = fakeCore();
    const d: ReadDiag = await t.act('readcheck.page', { platform: 'youtube', kind: 'works', error: '当前版本未开放外部浏览器登录' });
    expect(d).toMatchObject({ stage: 'capture', message: '打开 / 读取页面这一步失败：当前版本未开放外部浏览器登录' });
  });
});

describe('1.2.2 审查回归：读取自检走正式读取的频率闸门与评论页每小时上限', () => {
  function setup() {
    const io = memIo();
    let now = NOW;
    const svc = new CreatorHubService({ io, now: () => now, llm: async () => '{}' });
    svc.setSettings({ scenario: 'strict' } as any);
    svc.confirmLogin('xiaohongshu', 'logged_in');
    const ia = new InteractService({ core: svc, llm: async () => '{}' });
    const actions = new Map<string, (p: any) => any>();
    const env = { use: (name: string) => (name === 'interact.takePage' ? (k: string) => ia.takePage(k) : undefined) } as any;
    registerSelftest(svc, (a, fn) => { actions.set(a, fn); }, env);
    return { svc, ia, act: (a: string, p: any) => actions.get(a)!(p), tick: (ms: number) => { now += ms; } };
  }
  const codeOf = (fn: () => unknown): string => {
    try { fn(); return ''; } catch (e) { return String((e as any)?.code || (e as Error).message); }
  };

  it('刚正式读过作品页（严格方案 180 秒一页）：自检不放行', () => {
    const t = setup();
    t.svc.beginRead('xiaohongshu', 'works');
    t.tick(130_000);
    expect(codeOf(() => t.act('readcheck.begin', { platform: 'xiaohongshu' }))).toBe('TOO_SOON');
    t.tick(60_000);
    expect(codeOf(() => t.act('readcheck.begin', { platform: 'xiaohongshu' }))).toBe('');
  });

  it('自检打开的页面算数：自检之后马上正式读作品 / 资料 / 评论，同样要等间隔', () => {
    const t = setup();
    t.act('readcheck.begin', { platform: 'xiaohongshu' });
    expect(codeOf(() => t.svc.beginRead('xiaohongshu', 'works'))).toBe('TOO_SOON');
    expect(codeOf(() => t.svc.beginProfileRead('xiaohongshu'))).toBe('TOO_SOON');
    expect(codeOf(() => t.svc.beginRead('xiaohongshu', 'comments'))).toBe('TOO_SOON');
    expect(codeOf(() => t.ia.beginRead('xiaohongshu', 'list'))).toBe('TOO_SOON');
  });

  it('评论页这一小时已读满上限：自检不放行（不再多开一页评论）', () => {
    const t = setup();
    for (let i = 0; i < 40; i += 1) { t.ia.beginRead('xiaohongshu', 'list'); t.tick(31_000); }
    expect(codeOf(() => t.act('readcheck.begin', { platform: 'xiaohongshu' }))).toBe('HOURLY_CAP');
    // 被拦下时什么都不记：作品页的间隔没被占
    expect(codeOf(() => t.svc.beginRead('xiaohongshu', 'works'))).toBe('');
  });
});

describe('1.2.2 审查回归：读取诊断的核对计数按账号分开', () => {
  it('同一平台两个账号同时在读：各自的诊断拿各自的计数，不被另一个账号清掉或拿走', async () => {
    const io = memIo();
    const h: TraceHost = {
      io, now: () => NOW, def: (p) => def(String(p)), audit: () => {},
      accountKeyFor: (p: unknown, a?: unknown) => (a ? String(a) : String(p)),
    };
    let releaseA!: () => void;
    const gateA = new Promise<void>((r) => { releaseA = r; });
    const wrapped = traceRead('works.ingest', h, async (p: any) => {
      const acc = p.accountId || 'xiaohongshu';
      if (acc === 'xiaohongshu') {
        stashStats(acc, 'works', { via: 'model', found: 5, kept: 5 });
        await gateA;
      } else {
        stashStats(acc, 'works', { via: 'model', found: 2, kept: 2 });
      }
      return { works: { items: [] } };
    });
    const a = wrapped({ platform: 'xiaohongshu', page: F.XHS_WORKS.page });
    const b = await wrapped({ platform: 'xiaohongshu', accountId: 'xiaohongshu-a1b2c3', page: F.XHS_WORKS.page }) as any;
    releaseA();
    const ra = await a as any;
    expect(ra.readDiag.message).toContain('读到 5 条');
    expect(b.readDiag.message).toContain('读到 2 条');
    expect(loadDiags(io).last['xiaohongshu:works'].message).toContain('读到 5 条');
    expect(loadDiags(io).last['xiaohongshu-a1b2c3:works'].message).toContain('读到 2 条');
  });

  it('ingestWorks 按账号记计数（后加的账号）', async () => {
    const io = memIo();
    const svc = new CreatorHubService({ io, now: () => NOW, llm: async () => JSON.stringify(F.XHS_WORKS.model) });
    const extra = svc.addAccount('xiaohongshu', { profiles: true }).id!;
    svc.confirmLogin('xiaohongshu', 'logged_in', extra);
    takeStats('xiaohongshu', 'works');
    takeStats(extra, 'works');
    await svc.ingestWorks('xiaohongshu', F.XHS_WORKS.page, 'b1', extra);
    expect(takeStats('xiaohongshu', 'works')).toBeUndefined();
    expect(takeStats(extra, 'works')).toMatchObject({ found: 2, kept: 2 });
  });
});
