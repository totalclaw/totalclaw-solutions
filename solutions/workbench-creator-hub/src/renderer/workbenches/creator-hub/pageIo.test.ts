import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAPTURE_SCRIPT, apiFetchScript, apiPage, capturePage, contextFor, highlightScript, openForUser, probeScript, readOptions } from './pageIo';
import { CREATOR_PLATFORMS } from '../../../shared/creatorHub/platforms';

/**
 * 与宿主 main/services/embeddedBrowserTabs.ts 的 scriptTriggersInteraction 同一条规则（那里命中就弹「敏感操作」审批）。
 * 读页面 / 定位评论的脚本必须一条都不命中：工作台只读页面，不点击、不提交。
 */
const TRIGGERS = /\.(?:click|submit|requestSubmit)\s*\(|dispatchEvent\s*\(|new\s+(?:Mouse|Pointer|Keyboard|Submit|Input)Event\b/i;
const SENSITIVE = /(?:document\.cookie|localStorage|sessionStorage|navigator\.clipboard|getUserMedia\s*\()/i;

describe('读页面脚本只读 DOM', () => {
  it('不含点击 / 提交 / 派发事件，也不碰 Cookie 与存储', () => {
    for (const s of [CAPTURE_SCRIPT, highlightScript('这个帐篷在哪买的'), probeScript(['发布于', 'Views']), apiFetchScript([{ key: 'bili.archives', url: 'https://member.bilibili.com/x/web/archives?pn=1' }])]) {
      expect(TRIGGERS.test(s)).toBe(false);
      expect(SENSITIVE.test(s)).toBe(false);
    }
  });

  it('CAPTURE_SCRIPT 读回地址、可见文字、去重链接与视频地址', () => {
    document.body.innerHTML = `
      <h1>作品管理</h1>
      <a href="https://www.douyin.com/video/1">周末露营</a>
      <a href="https://www.douyin.com/video/1">重复链接</a>
      <a href="javascript:void(0)">不算</a>
      <video src="https://v.example.com/a.mp4"></video>`;
    const out = JSON.parse((0, eval)(CAPTURE_SCRIPT));
    expect(out.text).toContain('作品管理');
    expect(out.links).toEqual([['周末露营', 'https://www.douyin.com/video/1']]);
    expect(out.media).toEqual(['https://v.example.com/a.mp4']);
  });

  it('highlightScript 找到评论所在元素、滚到中间并描边', () => {
    document.body.innerHTML = '<ul><li id="a">阿杰 拍得真好</li><li id="b"><span>小林同学</span><p>这个帐篷在哪买的？求链接</p></li></ul>';
    const spy = vi.fn();
    (HTMLElement.prototype as any).scrollIntoView = spy;
    expect((0, eval)(highlightScript('这个帐篷在哪买的？求链接'))).toBe(true);
    expect(spy).toHaveBeenCalled();
    expect((document.querySelector('#b p') as HTMLElement).style.outline).toContain('solid');
    expect((0, eval)(highlightScript('完全不存在的评论内容'))).toBe(false);
  });
});

describe('capturePage / openForUser（内置浏览器）', () => {
  let calls: Array<{ kind: string; payload: any }>;
  beforeEach(() => {
    vi.useFakeTimers();
    calls = [];
    const page = JSON.stringify({ url: 'https://creator.douyin.com/x', title: 't', text: '作品管理 很多内容很多内容很多内容很多内容', links: [], media: [] });
    (window as any).electronAPI = {
      browserTabs: {
        create: vi.fn(async (p: any) => { calls.push({ kind: 'create', payload: p }); return { id: 'tab1' }; }),
        command: vi.fn(async (p: any) => {
          calls.push({ kind: p.command, payload: p });
          if (p.command !== 'eval') return { success: true };
          if (String(p.args[0]).includes('readyState')) return { success: true, data: { result: 'complete|120|0' } };
          return { success: true, data: { result: page } };
        }),
        setVisible: vi.fn(async () => undefined),
        list: vi.fn(async () => ({ tabs: [{ contextId: 'creator-hub-douyin' }] })),
      },
    };
  });
  afterEach(() => {
    vi.useRealTimers();
    delete (window as any).electronAPI;
  });

  it('先 create 绑定本平台专用标签再发命令（不借用户正在看的标签）；等页面稳定后读', async () => {
    const p = capturePage({ browser: 'embedded', contextId: contextFor('douyin'), url: 'https://creator.douyin.com/x', scrolls: 1 });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(page.url).toBe('https://creator.douyin.com/x');
    expect(calls[0]).toMatchObject({ kind: 'create', payload: { contextId: 'creator-hub-douyin', source: 'agent', url: 'https://creator.douyin.com/x' } });
    expect(calls.some((c) => c.kind === 'scroll')).toBe(true);
    expect(calls.every((c) => c.kind === 'create' || c.payload.contextId === 'creator-hub-douyin')).toBe(true);
  });

  it('读当前页但这个平台还没打开过 → 明确报错', async () => {
    (window as any).electronAPI.browserTabs.list = vi.fn(async () => ({ tabs: [] }));
    await expect(capturePage({ browser: 'embedded', contextId: 'creator-hub-kuaishou' })).rejects.toThrow(/还没有打开/);
  });

  it('YouTube 走外部 Chrome，与发布链路同一个标签', async () => {
    const openForeground = vi.fn(async () => ({}));
    (window as any).electronAPI.browserTabs.openForeground = openForeground;
    await openForUser('external', 'youtube', 'https://studio.youtube.com/');
    expect(openForeground).toHaveBeenCalledWith({ contextId: 'ads-publish-youtube', url: 'https://studio.youtube.com/', browserKey: 'ads-publish-google' });
  });
});


describe('读页面脚本：正文以外看得见的文字', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('视频号这类微前端：内容在 open shadowRoot 里（wujie 往里放一个 <html>），补读到正文后面并计数', () => {
    document.body.innerHTML = '<nav>视频号助手 首页 内容管理</nav><wujie-app></wujie-app>';
    const host = document.querySelector('wujie-app')!;
    const root = host.attachShadow({ mode: 'open' });
    const html = document.createElement('html');
    html.innerHTML = '<head><style>.x{color:red}</style></head><body><div class="post-feed-item"><div class="post-title">周末露营装备清单</div><span class="count">3.4万</span><a href="https://channels.weixin.qq.com/platform/post/123">详情</a></div></body>';
    root.appendChild(html);
    const out = JSON.parse((0, eval)(CAPTURE_SCRIPT));
    expect(out.text).toContain('视频号助手');
    expect(out.text).toContain('周末露营装备清单');
    expect(out.text).toContain('3.4万');
    expect(out.text).not.toContain('color:red');
    expect(out.meta.shadowChars).toBeGreaterThan(5);
    expect(out.links).toContainEqual(['详情', 'https://channels.weixin.qq.com/platform/post/123']);
  });

  it('链接文字补上图片 alt（Instagram 宫格的帖子说明只在 alt 里），不重复', () => {
    document.body.innerHTML = `
      <a href="https://www.instagram.com/p/A1/"><img alt="Photo by Xiao Lin on November 30, 2025."><span>1,234</span></a>
      <a href="https://www.douyin.com/video/1"><img alt="周末露营">周末露营</a>`;
    const out = JSON.parse((0, eval)(CAPTURE_SCRIPT));
    expect(out.links).toContainEqual(['1,234 Photo by Xiao Lin on November 30, 2025.', 'https://www.instagram.com/p/A1/']);
    expect(out.links).toContainEqual(['周末露营', 'https://www.douyin.com/video/1']);
  });

  it('X 的完整互动数（[role=group] aria-label）带上所在帖子的开头补在后面', () => {
    document.body.innerHTML = `
      <article><div>Weekend camping gear list: everything for a two-night trip</div>
        <div role="group" aria-label="799 replies, 1457 reposts, 5581 likes, 2583913 views"><span>799</span><span>1.4K</span></div></article>
      <div role="group" aria-label="Toolbar">x</div>`;
    const out = JSON.parse((0, eval)(CAPTURE_SCRIPT));
    expect(out.text).toMatch(/Weekend camping gear list.*｜ 799 replies, 1457 reposts, 5581 likes, 2583913 views/);
    expect(out.text).not.toContain('Toolbar');
  });

  it('探测脚本：shadow DOM 里的列表字样也算出现', () => {
    document.body.innerHTML = '<x-app></x-app>';
    const root = document.querySelector('x-app')!.attachShadow({ mode: 'open' });
    root.innerHTML = '<div>发布于 2026年11月30日</div>';
    const parts = String((0, eval)(probeScript(['Views', '发布于']))).split('|');
    expect(parts[3]).toBe('1');
  });

  it('探测脚本：只有导航 + 「加载中，请稍候...」的页面标成还在加载；列表出来后（哪怕正文里有 loading 字样）不标', () => {
    // 抖音创作者中心刚打开时的真实样子（2026-12-07 实读）
    document.body.innerHTML = '<nav>作品发布 首页 内容管理 数据中心 收入变现 创作服务</nav><div>0</div><div>加载中，请稍候...</div>';
    expect(String((0, eval)(probeScript())).split('|')[4]).toBe('1');
    document.body.innerHTML = `<nav>内容管理</nav>${'<div>这是一条作品的标题 播放 511 点赞 9 评论 0 Loading tips for creators</div>'.repeat(12)}`;
    expect(String((0, eval)(probeScript())).split('|')[4]).toBe('0');
  });
});

describe('平台读法', () => {
  it('readOptions：按页面类型取列表字样 / 接口；E2E 假页面没有接口', () => {
    const bili = CREATOR_PLATFORMS.find((p) => p.id === 'bilibili')!;
    expect(readOptions(bili, 'works').api?.[0].key).toBe('bili.archives');
    expect(readOptions(bili, 'login').api?.map((a) => a.key)).toEqual(['bili.nav']);
    expect(readOptions(CREATOR_PLATFORMS.find((p) => p.id === 'tiktok'), 'works').ready).toContain('Posts (Created on)');
    expect(readOptions(CREATOR_PLATFORMS.find((p) => p.id === 'douyin'), 'works')).toEqual({});
  });
  it('apiPage：有页码的接口按屏翻页，没页码的只在第 1 屏读', () => {
    const list = [{ key: 'a', url: 'https://m/x?status=1&pn=1&ps=10' }, { key: 'b', url: 'https://m/nav' }];
    expect(apiPage(list, 1)).toEqual(list);
    expect(apiPage(list, 3)).toEqual([{ key: 'a', url: 'https://m/x?status=1&pn=3&ps=10' }]);
  });
});

describe('capturePage：等列表、读接口、外部 Chrome 全文', () => {
  let probe = 'complete|120|0|-1';
  let commands: string[];
  beforeEach(() => {
    vi.useFakeTimers();
    commands = [];
    const page = JSON.stringify({ url: 'https://creator.xiaohongshu.com/new/note-manager', title: 't', text: '笔记管理 很多内容很多内容很多内容很多内容', links: [], media: [], meta: { bodyChars: 30, shadowChars: 0, frameChars: 0, blockedFrames: 0 } });
    (window as any).electronAPI = {
      browserTabs: {
        create: vi.fn(async () => ({ id: 'tab1' })),
        command: vi.fn(async (p: any) => {
          const src = String(p.args?.[0] || '');
          commands.push(p.command === 'eval' ? (src.includes('readyState') ? 'probe' : src.includes('credentials') ? 'api' : 'capture') : p.command);
          if (p.command !== 'eval') return { success: true };
          if (src.includes('readyState')) return { success: true, data: { result: probe } };
          if (src.includes('credentials')) return { success: true, data: { result: JSON.stringify([{ key: 'bili.archives', url: 'u', status: 200, body: '{"code":0}' }]) } };
          return { success: true, data: { result: page } };
        }),
        setVisible: vi.fn(async () => undefined),
        list: vi.fn(async () => ({ tabs: [{ contextId: 'creator-hub-xiaohongshu' }] })),
      },
    };
  });
  afterEach(() => {
    vi.useRealTimers();
    delete (window as any).electronAPI;
  });

  it('列表字样出现了：记下 found 与等了多久', async () => {
    probe = 'complete|120|0|0';
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/new/note-manager', read: { ready: ['发布于'] } });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(page.meta).toMatchObject({ ready: 'found', readyMark: '发布于', stable: true, scrolls: 0, source: 'dom', bodyChars: 30 });
    expect(page.meta!.waitedMs).toBeGreaterThan(0);
  });

  it('页面还停在「加载中」占位：文字长度不变也不算读完，等列表出来再读', async () => {
    let n = 0;
    const seq = vi.fn(() => { n += 1; return n <= 6 ? 'complete|40|0|-1|1' : 'complete|1300|0|-1|0'; });
    const cmd = (window as any).electronAPI.browserTabs.command;
    (window as any).electronAPI.browserTabs.command = vi.fn(async (p: any) => (String(p.args?.[0] || '').includes('readyState') ? { success: true, data: { result: seq() } } : cmd(p)));
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-douyin', url: 'https://creator.douyin.com/creator-micro/content/manage', timeoutMs: 20_000 });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(page.meta?.stable).toBe(true);
    // 占位那 6 次探测都不算稳定：至少探测了 6 + 3 次才读
    expect(seq.mock.calls.length).toBeGreaterThanOrEqual(9);
    expect(page.meta!.waitedMs).toBeGreaterThanOrEqual(9000);
  });

  it('宿主等整页加载超时报错，但标签已经停在要读的那一页上：接着读，不当成没打开', async () => {
    probe = 'complete|1300|0|-1|0';
    const tabsApi = (window as any).electronAPI.browserTabs;
    tabsApi.create = vi.fn(async () => { throw new Error('页面加载超过 45 秒仍未完成：https://creator.xiaohongshu.com/new/note-manager'); });
    tabsApi.list = vi.fn(async () => ({ tabs: [{ contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/new/note-manager/' }] }));
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/new/note-manager' });
    await vi.runAllTimersAsync();
    expect((await p).text).toContain('笔记管理');
  });

  it('打开时报错、标签停在别处（被带去登录页）或根本没开出来：照原样报错', async () => {
    const tabsApi = (window as any).electronAPI.browserTabs;
    tabsApi.create = vi.fn(async () => { throw new Error('页面加载超过 45 秒仍未完成'); });
    tabsApi.list = vi.fn(async () => ({ tabs: [{ contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/login?redirectReason=401' }] }));
    await expect(capturePage({ browser: 'embedded', contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/new/note-manager' })).rejects.toThrow(/45 秒/);
    tabsApi.list = vi.fn(async () => ({ tabs: [] }));
    await expect(capturePage({ browser: 'embedded', contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/new/note-manager' })).rejects.toThrow(/45 秒/);
    tabsApi.list = vi.fn(async () => ({ tabs: [{ contextId: 'creator-hub-xiaohongshu', url: 'chrome-error://chromewebdata/' }] }));
    await expect(capturePage({ browser: 'embedded', contextId: 'creator-hub-xiaohongshu', url: 'https://creator.xiaohongshu.com/new/note-manager' })).rejects.toThrow(/45 秒/);
  });

  it('一直是「加载中」：等到超时为止，记成没稳定（主进程据此报页面没加载出来）', async () => {
    probe = 'complete|40|0|-1|1';
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-douyin', url: 'https://creator.douyin.com/creator-micro/content/manage', timeoutMs: 8000 });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(page.meta?.stable).toBe(false);
    expect(page.meta!.waitedMs).toBeGreaterThanOrEqual(8000);
  });

  it('等到超时也没出现列表：记 missing（稳定后最多再等 readyWaitMs）', async () => {
    probe = 'complete|120|0|-1';
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-xiaohongshu', url: 'https://x', read: { ready: ['发布于'], readyWaitMs: 3000 }, timeoutMs: 20_000 });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(page.meta?.ready).toBe('missing');
    expect(page.meta!.waitedMs).toBeLessThan(10_000);
  });

  it('空列表字样：记 empty', async () => {
    probe = 'complete|120|0|1';
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-kuaishou', url: 'https://x', read: { ready: ['发布于'], empty: ['暂无作品'] } });
    await vi.runAllTimersAsync();
    expect((await p).meta).toMatchObject({ ready: 'empty', readyMark: '暂无作品' });
  });

  it('有页面接口的平台：读完页面再在页面里读接口，原文带回', async () => {
    probe = 'complete|120|0|-1';
    const p = capturePage({ browser: 'embedded', contextId: 'creator-hub-bilibili', url: 'https://member.bilibili.com/platform/upload-manager/article', read: { api: [{ key: 'bili.archives', url: 'https://member.bilibili.com/x/web/archives?pn=1' }] } });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(commands.slice(-2)).toEqual(['capture', 'api']);
    expect(page.api).toEqual([{ key: 'bili.archives', url: 'u', status: 200, body: '{"code":0}' }]);
    expect(page.meta?.api).toEqual([{ key: 'bili.archives', status: 200, ok: true, bytes: 10 }]);
  });

  it('外部 Chrome：用 actForeground 跑同一个读页面脚本拿全文与链接', async () => {
    const full = JSON.stringify({ url: 'https://studio.youtube.com/channel/UCx/videos/upload', title: 'Channel content', text: `Channel content Visibility ${'row '.repeat(1000)}`, links: [['Weekend', 'https://youtu.be/a']], meta: { bodyChars: 5000 } });
    const api = (window as any).electronAPI.browserTabs;
    api.openForeground = vi.fn(async () => ({}));
    api.actForeground = vi.fn(async () => ({ value: full }));
    api.readForeground = vi.fn(async () => ({ url: 'x', title: '', text: 'short' }));
    const p = capturePage({ browser: 'external', contextId: 'ads-publish-youtube', url: 'https://studio.youtube.com/channel/UC/videos', read: { ready: ['Visibility'] } });
    await vi.runAllTimersAsync();
    const page = await p;
    expect(page.text.length).toBeGreaterThan(2400);
    expect(page.links).toEqual([['Weekend', 'https://youtu.be/a']]);
    expect(page.meta).toMatchObject({ source: 'foreground', ready: 'found' });
    expect(api.readForeground).not.toHaveBeenCalled();
    expect(api.openForeground).toHaveBeenCalledWith({ contextId: 'ads-publish-youtube', url: 'https://studio.youtube.com/channel/UC/videos', browserKey: 'ads-publish-google' });
  });

  it('外部 Chrome：老宿主没有 actForeground，退回只读开头 2400 字，并记下来', async () => {
    const api = (window as any).electronAPI.browserTabs;
    api.openForeground = vi.fn(async () => ({}));
    api.readForeground = vi.fn(async () => ({ url: 'https://studio.youtube.com/', title: '', text: 'Dashboard Channel analytics Current subscribers 1,234' }));
    const p = capturePage({ browser: 'external', contextId: 'ads-publish-youtube', url: 'https://studio.youtube.com/' });
    await vi.runAllTimersAsync();
    expect((await p).meta?.source).toBe('foreground-short');
  });
});
