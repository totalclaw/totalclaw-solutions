/**
 * 多平台内容运营工作台 · 浏览器读页面（渲染层）。
 *
 * 只做「用户本人能在页面上看到的东西」：打开平台自己的页面 → 等它显示出来 → 读可见文字与链接。
 *   - 内置浏览器：每个平台一个标签（contextId = creator-hub-<平台>），先 create 绑定再发命令，
 *     不会借用用户自己正在看的标签；登录态是 TotalClaw 账号的浏览器分区，和发布链路共用；
 *   - 外部 Chrome（YouTube）：与海外广告工作台 / 发布链路同一个 Chrome 实例与标签（ads-publish-youtube）。
 * 读页面的脚本只读 DOM（不点击、不提交、不碰 Cookie / 存储），宿主的敏感操作审批不会被触发。
 * 不做拟人轨迹、不改指纹、不换代理 —— 这里没有任何「绕过检测」的代码。
 */
import { t as i18nT } from '../../i18n';
import { FOREGROUND_SHARED_BROWSER_KEY } from '../../composables/overseasPublish';
import type { BrowserKind, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../shared/creatorHub/types';

export const YOUTUBE_CONTEXT = 'ads-publish-youtube';

export function contextFor(platform: CreatorPlatformId | string, purpose: 'read' | 'watch' = 'read'): string {
  return purpose === 'watch' ? 'creator-hub-watch' : `creator-hub-${platform}`;
}

function tabs(): any {
  const t = (window as any).electronAPI?.browserTabs;
  if (!t?.create || !t?.command) throw new Error(i18nT('内置浏览器接口不可用'));
  return t;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 读页面脚本：只读 DOM。注意不要在这里写任何点击 / 提交 / 派发事件的代码（会触发宿主的敏感操作审批）。 */
export const CAPTURE_SCRIPT = `(() => {
  const clip = (s, n) => String(s || '').slice(0, n);
  const links = [];
  const seen = new Set();
  for (const a of Array.from(document.querySelectorAll('a[href]'))) {
    const href = a.href;
    if (!/^https?:/i.test(href) || seen.has(href)) continue;
    seen.add(href);
    links.push([clip(String(a.innerText || a.getAttribute('aria-label') || a.getAttribute('title') || '').replace(/\\s+/g, ' ').trim(), 120), href]);
    if (links.length >= 200) break;
  }
  const media = [];
  for (const v of Array.from(document.querySelectorAll('video'))) {
    const s = v.currentSrc || v.src || '';
    if (s) media.push(s);
    for (const so of Array.from(v.querySelectorAll('source'))) if (so.src) media.push(so.src);
  }
  const og = document.querySelector('meta[property="og:video"],meta[property="og:video:url"],meta[property="og:video:secure_url"]');
  if (og && og.content) media.push(og.content);
  return JSON.stringify({ url: location.href, title: document.title, text: clip(document.body ? document.body.innerText : '', 60000), links, media: media.slice(0, 10) });
})()`;

const PROBE_SCRIPT = `(() => (document.readyState || '') + '|' + (document.body ? document.body.innerText.length : 0) + '|' + document.querySelectorAll('video').length)()`;

/** 在页面里找到这段评论并滚到视口中间、描一圈边（只改样式，不点击） */
export function highlightScript(needle: string): string {
  return `((needle) => {
  const c = (s) => String(s || '').toLowerCase().replace(/\\s+/g, '');
  const n = c(needle);
  const head = n.slice(0, 10);
  if (head.length < 2) return false;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = w.nextNode())) {
    if (!c(node.nodeValue).includes(head.slice(0, Math.min(head.length, 6)))) continue;
    let el = node.parentElement;
    while (el && el !== document.body && !c(el.innerText).includes(n.slice(0, 30))) el = el.parentElement;
    if (!el || el === document.body) continue;
    el.scrollIntoView({ block: 'center' });
    el.style.outline = '3px solid #f59e0b';
    el.style.outlineOffset = '2px';
    return true;
  }
  return false;
})(${JSON.stringify(needle)})`;
}

function commandValue(res: any): any {
  if (res?.success === false) throw new Error(String(res?.error || i18nT('浏览器操作失败')));
  const raw = res?.data?.result;
  if (typeof raw !== 'string') return raw ?? null;
  try { return JSON.parse(raw); } catch { return raw; }
}

async function evalIn(contextId: string, expression: string): Promise<any> {
  return commandValue(await tabs().command({ contextId, command: 'eval', args: [expression] }));
}

export async function hasContextTab(contextId: string): Promise<boolean> {
  try {
    const snap = await (window as any).electronAPI?.browserTabs?.list?.();
    return Array.isArray(snap?.tabs) && snap.tabs.some((t: any) => t?.contextId === contextId);
  } catch {
    return false;
  }
}

/** 把内置浏览器面板摆出来（用户要能看到我们打开了哪一页） */
async function showPanel(): Promise<void> {
  try { await (window as any).electronAPI?.browserTabs?.setVisible?.(true); } catch { /* 面板不可用就算了 */ }
}

/** 读页面时由工作台打开 / 导航过的内置浏览器标签：contextId → 最后一次使用时间（空闲回收用） */
const readTabs = new Map<string, number>();

/**
 * 空闲回收（设置里开了「读完自动关闭标签」时由外壳定时调用）：关掉读页面用过、空闲超过 maxIdleMs 的标签；
 * 用户自己打开的（登录 / 看作品）和当前正显示的标签不关。登录状态在浏览器分区里，关标签不影响。
 */
export async function sweepReadTabs(maxIdleMs: number, now = Date.now()): Promise<number> {
  const api = (window as any).electronAPI?.browserTabs;
  if (!api?.list || !api?.close || !readTabs.size) return 0;
  let snap: any;
  try { snap = await api.list(); } catch { return 0; }
  const tabsList: any[] = Array.isArray(snap?.tabs) ? snap.tabs : [];
  let closed = 0;
  for (const [ctx, at] of [...readTabs]) {
    if (now - at < maxIdleMs) continue;
    const tab = tabsList.find((t) => t?.contextId === ctx);
    if (!tab) { readTabs.delete(ctx); continue; }
    if (snap.visible && snap.activeTabId === tab.id) continue;
    try { await api.close(tab.id); closed += 1; } catch { /* 已经关了 */ }
    readTabs.delete(ctx);
  }
  return closed;
}

/** 给用户打开一个页面（登录 / 上传 / 看作品）；不读、不操作 */
export async function openForUser(browser: BrowserKind, platform: CreatorPlatformId | string, url: string, contextId?: string): Promise<void> {
  if (browser === 'external') {
    const open = (window as any).electronAPI?.browserTabs?.openForeground;
    if (typeof open !== 'function') throw new Error(i18nT('当前版本未开放外部浏览器登录'));
    await open({ contextId: YOUTUBE_CONTEXT, url, browserKey: FOREGROUND_SHARED_BROWSER_KEY });
    return;
  }
  const ctx = contextId || contextFor(platform);
  readTabs.delete(ctx); // 用户要在这个标签里操作：不自动关
  await tabs().create({ url, contextId: ctx, source: 'agent', activate: true });
  await showPanel();
}

export interface CaptureOptions {
  browser: BrowserKind;
  contextId: string;
  /** 不给 = 读这个标签当前停在的页面（用户自己点到的页） */
  url?: string;
  /** 读之前向下滚几屏（让列表多加载一些；不滚太多，低频为先） */
  scrolls?: number;
  /** 等到页面里出现 <video>（下载作品用） */
  waitVideo?: boolean;
  timeoutMs?: number;
}

/** 等页面文字稳定：readyState=complete 且连续两次长度不变（最长 timeoutMs） */
async function waitStable(contextId: string, timeoutMs: number, waitVideo: boolean): Promise<void> {
  const until = Date.now() + timeoutMs;
  let last = -1;
  let stable = 0;
  while (Date.now() < until) {
    await sleep(1000);
    let probe = '';
    try { probe = String(await evalIn(contextId, PROBE_SCRIPT)); } catch { continue; }
    const [state, lenRaw, videos] = probe.split('|');
    const len = Number(lenRaw) || 0;
    if (state === 'complete' && len > 30 && len === last && (!waitVideo || Number(videos) > 0)) {
      stable += 1;
      if (stable >= 2) return;
    } else {
      stable = 0;
    }
    last = len;
  }
}

export async function capturePage(opts: CaptureOptions): Promise<PageCapture> {
  const timeoutMs = opts.timeoutMs ?? 20_000;
  if (opts.browser === 'external') return captureExternal(opts, timeoutMs);
  const t = tabs();
  if (opts.url) {
    await t.create({ url: opts.url, contextId: opts.contextId, source: 'agent', activate: true });
  } else if (!(await hasContextTab(opts.contextId))) {
    throw new Error(i18nT('还没有打开这个平台的页面，请先点「打开」'));
  }
  await showPanel();
  await waitStable(opts.contextId, timeoutMs, !!opts.waitVideo);
  for (let i = 0; i < (opts.scrolls ?? 0); i += 1) {
    await t.command({ contextId: opts.contextId, command: 'scroll', args: ['down', '1400'] });
    await sleep(1500);
  }
  const page = await evalIn(opts.contextId, CAPTURE_SCRIPT);
  if (opts.url) readTabs.set(opts.contextId, Date.now());
  else if (readTabs.has(opts.contextId)) readTabs.set(opts.contextId, Date.now());
  if (!page || typeof page !== 'object') throw new Error(i18nT('没能读到页面内容'));
  return page as PageCapture;
}

async function captureExternal(opts: CaptureOptions, timeoutMs: number): Promise<PageCapture> {
  const api = (window as any).electronAPI?.browserTabs;
  if (typeof api?.readForeground !== 'function') throw new Error(i18nT('当前版本未开放外部浏览器登录'));
  if (opts.url) await api.openForeground({ contextId: YOUTUBE_CONTEXT, url: opts.url, browserKey: FOREGROUND_SHARED_BROWSER_KEY });
  const until = Date.now() + timeoutMs;
  let last = -1;
  let page: any = null;
  while (Date.now() < until) {
    await sleep(1500);
    try {
      page = await api.readForeground({ contextId: YOUTUBE_CONTEXT, browserKey: FOREGROUND_SHARED_BROWSER_KEY });
    } catch (e) {
      // 外部 Chrome 还没开过这个页面：说人话，别把 CDP 原始错误甩给用户
      if (!opts.url) throw new Error(i18nT('还没有打开这个平台的页面，请先点「打开」'));
      throw e;
    }
    const len = String(page?.text || '').length;
    if (len > 30 && len === last) break;
    last = len;
  }
  if (!page) throw new Error(i18nT('没能读到页面内容'));
  // 外部 Chrome 只回 url / title / text，没有链接清单（作品链接核对不了时就不留链接）
  return { url: String(page.url || ''), title: String(page.title || ''), text: String(page.text || ''), links: [] };
}

/** 在内置浏览器的评论页里定位这条评论（滚动 + 描边），找不到返回 false */
export async function highlightInPage(contextId: string, text: string): Promise<boolean> {
  try {
    return (await evalIn(contextId, highlightScript(text))) === true;
  } catch {
    return false;
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
