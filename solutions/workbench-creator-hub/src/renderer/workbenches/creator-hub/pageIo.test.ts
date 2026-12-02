import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAPTURE_SCRIPT, capturePage, contextFor, highlightScript, openForUser } from './pageIo';

/**
 * 与宿主 main/services/embeddedBrowserTabs.ts 的 scriptTriggersInteraction 同一条规则（那里命中就弹「敏感操作」审批）。
 * 读页面 / 定位评论的脚本必须一条都不命中：工作台只读页面，不点击、不提交。
 */
const TRIGGERS = /\.(?:click|submit|requestSubmit)\s*\(|dispatchEvent\s*\(|new\s+(?:Mouse|Pointer|Keyboard|Submit|Input)Event\b/i;
const SENSITIVE = /(?:document\.cookie|localStorage|sessionStorage|navigator\.clipboard|getUserMedia\s*\()/i;

describe('读页面脚本只读 DOM', () => {
  it('不含点击 / 提交 / 派发事件，也不碰 Cookie 与存储', () => {
    for (const s of [CAPTURE_SCRIPT, highlightScript('这个帐篷在哪买的')]) {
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
