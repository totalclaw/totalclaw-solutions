/**
 * 多平台内容运营工作台 · 浏览器读页面（渲染层）。
 *
 * 只做「用户本人能在页面上看到的东西」：打开平台自己的页面 → 等它显示出来 → 读可见文字与链接。
 *   - 内置浏览器：每个平台一个标签（contextId = creator-hub-<平台>），先 create 绑定再发命令，
 *     不会借用用户自己正在看的标签；登录态是 TotalClaw 账号的浏览器分区，和发布链路共用；
 *   - 外部 Chrome（YouTube）：与海外广告工作台 / 发布链路同一个 Chrome 实例与标签（ads-publish-youtube）。
 * 读页面的脚本只读 DOM（不点击、不提交、不碰 Cookie / 存储），宿主的敏感操作审批不会被触发；
 * 正文以外还补读 open shadow DOM（视频号等微前端页面）与同源 iframe 里看得见的文字。
 * 少数平台（哔哩哔哩创作中心、小红书创作者首页）另在页面里读它自己本来就在调的同源 JSON：普通 GET、页面自己的登录会话，
 * 不算签名、不改请求头、不读 Cookie；读不到就退回读页面文字。
 * 每次读取把等了多久、滚了几次、列表字样出没出现、补读了多少字记进 PageCapture.meta，主进程据此生成读取诊断。
 * 不做拟人轨迹、不改指纹、不换代理 —— 这里没有任何「绕过检测」的代码。
 */
import { t as i18nT } from '../../i18n';
import { FOREGROUND_SHARED_BROWSER_KEY } from '../../composables/overseasPublish';
import type { BrowserKind, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../shared/creatorHub/types';
import type { CaptureMeta } from '../../../shared/creatorHub/readDiag';
import { MULTI_ACCOUNT_MIN_APP, browserProfileOf, isExtraAccountId } from '../../../shared/creatorHub/accounts';

export const YOUTUBE_CONTEXT = 'ads-publish-youtube';

/**
 * 标签上下文。key = 账号 id（每个平台的默认账号 id 就是平台 id，所以旧的 creator-hub-<平台> 标签照旧）；
 * 同平台后加的账号是 creator-hub-<平台>-<6 位>，用它自己的独立浏览器档案（见下面 registerAccounts / tabs()）。
 * watch（公开页面：关键词 / 主页监控、汇总库看作品）：默认分区共用 creator-hub-watch；指定了后加账号的监控各用一个。
 */
export function contextFor(platform: CreatorPlatformId | string, purpose: 'read' | 'watch' = 'read'): string {
  // 后加的账号一律带上自己的 id（没登记 = 已删除时 profileForContext 会拒绝，不会落到默认分区）
  if (purpose === 'watch') return isExtraAccountId(platform) ? `creator-hub-watch-${platform}` : 'creator-hub-watch';
  return `creator-hub-${platform}`;
}

// ── 同平台多账号：账号 → 独立浏览器档案 ─────────────────────────
/** 后加账号的 id → 它的浏览器档案名（外壳每次载入 boot 后登记；默认账号不在这里 = 默认分区） */
const accountProfiles = new Map<string, string>();

/** 外壳载入 boot 后登记全部账号（后加的账号各有自己的浏览器档案） */
export function registerAccounts(list: ReadonlyArray<{ id?: string; platform: string; browserProfile?: string }> | undefined): void {
  accountProfiles.clear();
  for (const a of list || []) {
    const prof = browserProfileOf({ id: a.id || a.platform, platform: a.platform as CreatorPlatformId, browserProfile: a.browserProfile });
    if (prof) accountProfiles.set(String(a.id), prof);
  }
}

/** 标签上下文名里带着的后加账号 id（<平台>-<6 位>，后面是结尾或 -）；没有返回 '' */
export function accountIdInContext(contextId: string): string {
  const ctx = String(contextId || '');
  const re = /([a-z]+-[a-z0-9]{6})(?=-|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(ctx))) {
    if (isExtraAccountId(m[1])) return m[1];
    re.lastIndex = m.index + 1;
  }
  return '';
}

/**
 * 这个标签上下文该用哪个浏览器档案：上下文属于后加的账号 → 它的档案；否则默认分区（''）。
 * 上下文像后加账号的、但这个账号没登记（已删除）→ 报错，绝不落到默认分区去用别的账号的登录。
 */
export function profileForContext(contextId: string): string {
  const id = accountIdInContext(contextId);
  if (!id) return '';
  const prof = accountProfiles.get(id);
  if (!prof) throw new Error(i18nT('这个账号已经删除（或还没载入），没有打开它的页面'));
  return prof;
}

let profilesSupport: Promise<boolean> | null = null;
/**
 * 宿主内置浏览器支持同平台多账号：独立档案（profiles）+ 浏览器命令沿用上下文的档案（profileContexts）。
 * 只有前者的版本对独立档案的标签发命令会把它换回默认分区 —— 那样两个账号会串号，所以两个都要有。
 */
export function profilesSupported(): Promise<boolean> {
  if (!profilesSupport) {
    profilesSupport = (async () => {
      try {
        const st = await (window as any).electronAPI?.browserTabs?.backendStatus?.();
        return st?.profiles === true && st?.profileContexts === true;
      } catch {
        return false;
      }
    })();
    void profilesSupport.then((ok) => { if (!ok) profilesSupport = null; });
  }
  return profilesSupport;
}

/** 旧版 App（不支持独立档案）时的说明 */
export function multiAccountNote(): string {
  return i18nT('同一平台登录多个账号需要 App {p0} 及以上版本（内置浏览器的独立档案）。当前版本每个平台只能用一个账号；已添加的其它账号暂时不能打开，免得和默认账号共用一个登录。', { p0: MULTI_ACCOUNT_MIN_APP });
}

/** 测试用：清掉缓存的宿主能力 */
export function __resetProfilesSupportForTests(): void {
  profilesSupport = null;
}

function tabs(): any {
  const t = (window as any).electronAPI?.browserTabs;
  if (!t?.create || !t?.command) throw new Error(i18nT('内置浏览器接口不可用'));
  // 建标签一律按上下文配上浏览器档案：后加账号的上下文只会开在它自己的档案里，宿主不支持就不开
  return {
    ...t,
    create: async (req: Record<string, unknown> = {}) => {
      const prof = req.profile !== undefined ? String(req.profile || '') : profileForContext(String(req.contextId || ''));
      if (!prof) return t.create(req);
      if (!(await profilesSupported())) throw new Error(multiAccountNote());
      return t.create({ ...req, profile: prof });
    },
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 页面里正文以外、innerText 读不到的可见文字：开放的 shadow DOM（视频号助手等微前端页面整块内容都在里面）
 * 与同源 iframe。只读：取元素的 innerText（按渲染结果，隐藏的不算），不碰 <style> / <script>。
 * 跨域 iframe 读不到（浏览器不允许），只数一下有几个看得见的，诊断里告诉人。
 */
const EXTRAS_JS = `
  const extras = { shadow: [], frames: [], roots: [], blocked: 0 };
  const SKIP = { STYLE: 1, SCRIPT: 1, LINK: 1, TEMPLATE: 1, NOSCRIPT: 1, META: 1 };
  const visit = (root, depth) => {
    if (depth > 4) return;
    const els = root.querySelectorAll('*');
    for (let i = 0; i < els.length && i < 30000; i++) {
      const el = els[i];
      const sr = el.shadowRoot;
      if (sr) {
        let t = '';
        for (const c of Array.from(sr.children)) if (!SKIP[c.tagName] && typeof c.innerText === 'string') t += c.innerText + '\\n';
        t = t.trim();
        if (t.length > 1) extras.shadow.push(t);
        extras.roots.push(sr);
        visit(sr, depth + 1);
      }
      if (el.tagName === 'IFRAME' || el.tagName === 'FRAME') {
        let d = null;
        try { d = el.contentDocument; } catch (e) { d = null; }
        if (!d) { if ((el.offsetWidth || 0) * (el.offsetHeight || 0) > 40000) extras.blocked++; continue; }
        const t = d.body ? String(d.body.innerText || '').trim() : '';
        if (t.length > 1) extras.frames.push(t);
        extras.roots.push(d);
        visit(d, depth + 1);
      }
    }
  };
  visit(document, 0);
`;

/** 读页面脚本：只读 DOM。注意不要在这里写任何点击 / 提交 / 派发事件的代码（会触发宿主的敏感操作审批）。 */
export const CAPTURE_SCRIPT = `(() => {
  const clip = (s, n) => String(s || '').slice(0, n);
  ${EXTRAS_JS}
  const links = [];
  const seen = new Set();
  // 链接文字：可见文字，再补上 aria-label / title / 图片 alt 里有而可见文字里没有的（Instagram 宫格的帖子说明只在 alt 里）
  const sq = (v) => String(v || '').replace(/\\s+/g, ' ').trim();
  const label = (a) => {
    const parts = [];
    const img = a.querySelector('img[alt]');
    for (const v of [a.innerText, a.getAttribute('aria-label'), a.getAttribute('title'), img ? img.getAttribute('alt') : '']) {
      const t = sq(v);
      if (t && !parts.some((x) => x.includes(t))) parts.push(t);
    }
    return clip(parts.join(' '), 200);
  };
  for (const root of [document, ...extras.roots]) {
    for (const a of Array.from(root.querySelectorAll('a[href]'))) {
      if (links.length >= 200) break;
      const href = a.href;
      if (!/^https?:/i.test(href) || seen.has(href)) continue;
      seen.add(href);
      links.push([label(a), href]);
    }
  }
  const media = [];
  for (const v of Array.from(document.querySelectorAll('video'))) {
    const s = v.currentSrc || v.src || '';
    if (s) media.push(s);
    for (const so of Array.from(v.querySelectorAll('source'))) if (so.src) media.push(so.src);
  }
  const og = document.querySelector('meta[property="og:video"],meta[property="og:video:url"],meta[property="og:video:secure_url"]');
  if (og && og.content) media.push(og.content);
  const body = document.body ? String(document.body.innerText || '') : '';
  const shadow = extras.shadow.join('\\n\\n');
  const frames = extras.frames.join('\\n\\n');
  // 数字分组的无障碍说明（X：「799 replies, 1457 reposts, 5581 likes, 2583913 views」，页面上只显示截断的 1.4K）：
  // 一行一条，前面带上它所在那一条的开头文字，核对数字时能对上是哪一条
  const groups = [];
  for (const root of [document, ...extras.roots]) {
    for (const g of Array.from(root.querySelectorAll('[role="group"][aria-label]'))) {
      if (groups.length >= 120) break;
      const al = sq(g.getAttribute('aria-label'));
      if (!/\\d.*\\d|\\d{2,}/.test(al)) continue;
      let host = g.parentElement;
      for (let i = 0; i < 8 && host && sq(host.innerText).length < 30; i++) host = host.parentElement;
      const head = host ? sq(host.innerText).slice(0, 160) : '';
      groups.push((head ? head + ' ｜ ' : '') + al);
    }
  }
  const aria = groups.join('\\n');
  const extra = clip([shadow, frames, aria].filter(Boolean).join('\\n\\n'), 40000);
  const text = clip(body, 60000 - extra.length) + (extra ? '\\n\\n' + extra : '');
  return JSON.stringify({
    url: location.href, title: document.title, text, links, media: media.slice(0, 10),
    meta: { bodyChars: body.length, shadowChars: shadow.length, frameChars: frames.length, blockedFrames: extras.blocked, ariaChars: aria.length },
  });
})()`;

// i18n-ignore：页面原文里「内容还在加载」的字样，按原样匹配
const LOADING_WORDS = ['加载中', '请稍候', '正在加载', 'loading'];
/** 页面文字不到这么多字、又写着「加载中」：只是加载占位（抖音创作者中心先画导航 + 「加载中，请稍候...」，列表十来秒后才到） */
const LOADING_MAX_CHARS = 400;

/**
 * 等页面时的探测：readyState | 可见文字总长（含 shadow DOM / 同源框架）| <video> 个数 | 命中的字样序号（-1 = 没命中）| 是不是还在加载占位（1 / 0）。
 * marks 是平台「列表已出现」与「列表是空的」两组字样拼在一起（小写比对）。
 */
export function probeScript(marks: readonly string[] = []): string {
  return `((marks, loadingWords) => {
  ${EXTRAS_JS}
  const all = (document.body ? String(document.body.innerText || '') : '') + '\\n' + extras.shadow.join('\\n') + '\\n' + extras.frames.join('\\n');
  const low = all.toLowerCase().replace(/\\s+/g, ' ');
  let hit = -1;
  for (let i = 0; i < marks.length; i++) if (marks[i] && low.includes(marks[i])) { hit = i; break; }
  const loading = low.trim().length < ${LOADING_MAX_CHARS} && loadingWords.some((w) => low.includes(w)) ? 1 : 0;
  return (document.readyState || '') + '|' + all.trim().length + '|' + document.querySelectorAll('video').length + '|' + hit + '|' + loading;
})(${JSON.stringify(marks.map((m) => String(m || '').toLowerCase().replace(/\s+/g, ' ').trim()))}, ${JSON.stringify(LOADING_WORDS)})`;
}

const PROBE_SCRIPT = probeScript();

/**
 * 在你本人已登录的页面里读页面自己的数据接口（同源 / 本站子域的 JSON，页面自己也在调）：普通 GET，带页面自己的会话，
 * 不算签名、不改请求头伪装。只读回原文，交给主进程 readers 解析；读不到就退回读页面文字。
 */
export function apiFetchScript(list: ReadonlyArray<{ key: string; url: string }>): string {
  return `(async (list) => {
  const out = [];
  for (const it of list) {
    try {
      const r = await fetch(it.url, { credentials: 'include', headers: { accept: 'application/json, text/plain, */*' } });
      const t = await r.text();
      out.push({ key: it.key, url: it.url, status: r.status, body: t.slice(0, 400000) });
    } catch (e) {
      out.push({ key: it.key, url: it.url, status: 0, body: '', error: String((e && e.message) || e).slice(0, 200) });
    }
  }
  return JSON.stringify(out);
})(${JSON.stringify(list.map((x) => ({ key: x.key, url: x.url })))})`;
}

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

/** 这个上下文的标签是不是已经停在要读的那一页上（同一个站点、同一个路径） */
export async function contextTabAt(contextId: string, url: string): Promise<boolean> {
  try {
    const snap = await (window as any).electronAPI?.browserTabs?.list?.();
    const tab = Array.isArray(snap?.tabs) ? snap.tabs.find((x: any) => x?.contextId === contextId) : undefined;
    if (!tab?.url) return false;
    const now = new URL(String(tab.url));
    const want = new URL(url);
    const path = (u: URL) => u.pathname.replace(/\/+$/, '');
    return /^https?:$/.test(now.protocol) && now.hostname === want.hostname && path(now) === path(want);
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
  /** 平台读法（readOptions(def, kind) 给出）：列表字样、页面自己的数据接口、外部 Chrome 的跳转规则 */
  read?: ReadOptions;
}

/** 一类页面的读法（来自 platforms 的 read 提示）：渲染层只照做，不判断结果 */
export interface ReadOptions {
  /** 列表已出现的字样（任一）：页面稳定后再最多多等 readyWaitMs 等它出现 */
  ready?: readonly string[];
  /** 列表是空的字样（「暂无作品」）：出现了就不用再等 */
  empty?: readonly string[];
  /** 页面自己的数据接口 */
  api?: ReadonlyArray<{ key: string; url: string }>;
  readyWaitMs?: number;
}

type ReadHintSource = {
  read?: {
    ready?: Partial<Record<string, readonly string[]>>;
    empty?: Partial<Record<string, readonly string[]>>;
    api?: Partial<Record<string, ReadonlyArray<{ key: string; url: string }>>>;
  };
};

/** 平台定义 + 读取类型 → 渲染层读法 */
export function readOptions(def: ReadHintSource | undefined, kind: 'login' | 'profile' | 'works' | 'comments'): ReadOptions {
  const r = def?.read;
  if (!r) return {};
  return {
    ...(r.ready?.[kind]?.length ? { ready: r.ready[kind] } : {}),
    ...(r.empty?.[kind]?.length ? { empty: r.empty[kind] } : {}),
    ...(r.api?.[kind]?.length ? { api: r.api[kind] } : {}),
  };
}

/** 有页码的接口翻到第 n 页（地址里的 pn=1 换成 pn=n）；没有页码参数的原样（只在第 1 页读） */
export function apiPage(list: ReadonlyArray<{ key: string; url: string }>, n: number): Array<{ key: string; url: string }> {
  return list
    .filter((a) => n <= 1 || /[?&]pn=1(?=&|$)/.test(a.url))
    .map((a) => (n <= 1 ? { ...a } : { ...a, url: a.url.replace(/([?&]pn=)1(?=&|$)/, `$1${Math.max(1, Math.round(n))}`) }));
}

interface WaitResult { waitedMs: number; stable: boolean; ready: 'found' | 'empty' | 'missing' | ''; readyMark?: string }

/**
 * 等页面文字稳定：readyState=complete 且连续两次长度不变（最长 timeoutMs）。
 * 给了列表字样的：稳定之后若还没出现，再多等 readyWaitMs（默认 8 秒）——单页应用常常先画框架、列表后到。
 */
async function waitStable(contextId: string, timeoutMs: number, waitVideo: boolean, read?: ReadOptions): Promise<WaitResult> {
  const t0 = Date.now();
  const until = t0 + timeoutMs;
  const ready = read?.ready || [];
  const empty = read?.empty || [];
  const marks = [...ready, ...empty];
  const script = marks.length ? probeScript(marks) : PROBE_SCRIPT;
  let last = -1;
  let stable = 0;
  let stableAt = 0;
  let hit = -1;
  while (Date.now() < until) {
    await sleep(1000);
    let probe = '';
    try { probe = String(await evalIn(contextId, script)); } catch { continue; }
    const [state, lenRaw, videos, hitRaw, loadingRaw] = probe.split('|');
    const len = Number(lenRaw) || 0;
    hit = Number.isFinite(Number(hitRaw)) ? Number(hitRaw) : -1;
    // 还停在「加载中」占位：文字长度不变也不算稳定，接着等（等到超时仍是它，主进程会报「页面没加载出来」）
    if (state === 'complete' && len > 30 && len === last && loadingRaw !== '1' && (!waitVideo || Number(videos) > 0)) {
      stable += 1;
      if (stable >= 2) {
        if (!marks.length || hit >= 0) break;
        if (!stableAt) stableAt = Date.now();
        if (Date.now() - stableAt >= (read?.readyWaitMs ?? 8000)) break;
      }
    } else {
      stable = 0;
    }
    last = len;
  }
  const out: WaitResult = { waitedMs: Date.now() - t0, stable: stable >= 2, ready: '' };
  if (marks.length) {
    if (hit >= 0 && hit < ready.length) Object.assign(out, { ready: 'found', readyMark: ready[hit] });
    else if (hit >= ready.length) Object.assign(out, { ready: 'empty', readyMark: empty[hit - ready.length] });
    else out.ready = 'missing';
  }
  return out;
}

/** 在页面里读它自己的数据接口；任何失败都只记下来（主进程退回读页面文字） */
async function fetchApis(contextId: string, list: ReadonlyArray<{ key: string; url: string }>): Promise<{ api: NonNullable<PageCapture['api']>; meta: NonNullable<CaptureMeta['api']> }> {
  let api: NonNullable<PageCapture['api']> = [];
  try {
    const v = await evalIn(contextId, apiFetchScript(list));
    api = Array.isArray(v) ? v.map((x: any) => ({
      key: String(x?.key || ''), url: String(x?.url || ''), status: Number(x?.status) || 0, body: String(x?.body || ''), ...(x?.error ? { error: String(x.error) } : {}),
    })) : [];
  } catch (e) {
    api = list.map((x) => ({ key: x.key, url: x.url, status: 0, body: '', error: String((e as Error)?.message || e).slice(0, 200) }));
  }
  return { api, meta: api.map((a) => ({ key: a.key, status: a.status, ok: a.status >= 200 && a.status < 300 && !!a.body, bytes: a.body.length, ...(a.error ? { error: a.error } : {}) })) };
}

export async function capturePage(opts: CaptureOptions): Promise<PageCapture> {
  const timeoutMs = opts.timeoutMs ?? 20_000;
  if (opts.browser === 'external') return captureExternal(opts, timeoutMs);
  const t = tabs();
  if (opts.url) {
    try {
      await t.create({ url: opts.url, contextId: opts.contextId, source: 'agent', activate: true });
    } catch (e) {
      // 宿主等「整页加载完成」有 45 秒上限：慢网络下个别资源一直挂着就会超时报错，可列表这时往往已经显示出来了。
      // 这个标签已经停在要读的那一页上就接着读（有没有内容、是不是验证页，后面照常检查）；没开出来、停在别处（登录页等）的照原样报错
      if (!(await contextTabAt(opts.contextId, opts.url))) throw e;
    }
  } else if (!(await hasContextTab(opts.contextId))) {
    throw new Error(i18nT('还没有打开这个平台的页面，请先点「打开」'));
  }
  await showPanel();
  const waited = await waitStable(opts.contextId, timeoutMs, !!opts.waitVideo, opts.read);
  let scrolls = 0;
  for (let i = 0; i < (opts.scrolls ?? 0); i += 1) {
    await t.command({ contextId: opts.contextId, command: 'scroll', args: ['down', '1400'] });
    scrolls += 1;
    await sleep(1500);
  }
  const page = await evalIn(opts.contextId, CAPTURE_SCRIPT);
  if (opts.url) readTabs.set(opts.contextId, Date.now());
  else if (readTabs.has(opts.contextId)) readTabs.set(opts.contextId, Date.now());
  if (!page || typeof page !== 'object') throw new Error(i18nT('没能读到页面内容'));
  const out = page as PageCapture;
  out.meta = { ...(out.meta || {}), ...waited, scrolls, source: 'dom' };
  if (opts.read?.api?.length) {
    const r = await fetchApis(opts.contextId, opts.read.api);
    out.api = r.api;
    out.meta.api = r.meta;
  }
  return out;
}

function foregroundApi(): any {
  const api = (window as any).electronAPI?.browserTabs;
  if (typeof api?.readForeground !== 'function' && typeof api?.actForeground !== 'function') throw new Error(i18nT('当前版本未开放外部浏览器登录'));
  return api;
}

/**
 * 外部 Chrome 读一次：优先用 actForeground 跑同一个只读脚本（全文 + 链接，最多 6 万字）；
 * 老版本宿主没有它时退回 readForeground（宿主只回开头 2400 字，没有链接 —— 诊断里会说明）。
 */
async function readForegroundOnce(api: any): Promise<PageCapture> {
  if (typeof api.actForeground === 'function') {
    try {
      const r = await api.actForeground({ contextId: YOUTUBE_CONTEXT, browserKey: FOREGROUND_SHARED_BROWSER_KEY, expression: CAPTURE_SCRIPT });
      const v = typeof r?.value === 'string' ? JSON.parse(r.value) : r?.value;
      if (v && typeof v === 'object' && typeof v.text === 'string') {
        return { url: String(v.url || ''), title: String(v.title || ''), text: v.text, links: Array.isArray(v.links) ? v.links : [], meta: { ...(v.meta || {}), source: 'foreground' } };
      }
    } catch (e) {
      if (typeof api.readForeground !== 'function') throw e;
    }
  }
  const p = await api.readForeground({ contextId: YOUTUBE_CONTEXT, browserKey: FOREGROUND_SHARED_BROWSER_KEY });
  return { url: String(p?.url || ''), title: String(p?.title || ''), text: String(p?.text || ''), links: [], meta: { source: 'foreground-short' } };
}

/** 外部 Chrome：等文字稳定（与内置浏览器同一规则，含列表字样） */
async function waitForeground(api: any, timeoutMs: number, read: ReadOptions | undefined, hadUrl: boolean): Promise<{ page: PageCapture | null; waited: WaitResult }> {
  const t0 = Date.now();
  const until = t0 + timeoutMs;
  const ready = (read?.ready || []).map((m) => m.toLowerCase());
  const empty = (read?.empty || []).map((m) => m.toLowerCase());
  let last = -1;
  let stableAt = 0;
  let stableSeen = false;
  let page: PageCapture | null = null;
  let mark = '';
  let kind: WaitResult['ready'] = ready.length || empty.length ? 'missing' : '';
  while (Date.now() < until) {
    await sleep(1500);
    try {
      page = await readForegroundOnce(api);
    } catch (e) {
      // 外部 Chrome 还没开过这个页面：说人话，别把 CDP 原始错误甩给用户
      if (!hadUrl) throw new Error(i18nT('还没有打开这个平台的页面，请先点「打开」'));
      throw e;
    }
    const low = page.text.toLowerCase().replace(/\s+/g, ' ');
    const r = ready.findIndex((m) => m && low.includes(m));
    const e = empty.findIndex((m) => m && low.includes(m));
    if (r >= 0) { kind = 'found'; mark = read!.ready![r]; } else if (e >= 0) { kind = 'empty'; mark = read!.empty![e]; }
    const len = page.text.length;
    if (len > 30 && len === last) {
      stableSeen = true;
      if (kind !== 'missing') break;
      if (!stableAt) stableAt = Date.now();
      if (Date.now() - stableAt >= (read?.readyWaitMs ?? 8000)) break;
    } else {
      stableAt = 0;
    }
    last = len;
  }
  return { page, waited: { waitedMs: Date.now() - t0, stable: stableSeen, ready: kind, ...(mark ? { readyMark: mark } : {}) } };
}

async function captureExternal(opts: CaptureOptions, timeoutMs: number): Promise<PageCapture> {
  const api = foregroundApi();
  if (opts.url) await api.openForeground({ contextId: YOUTUBE_CONTEXT, url: opts.url, browserKey: FOREGROUND_SHARED_BROWSER_KEY });
  const { page, waited } = await waitForeground(api, timeoutMs, opts.read, !!opts.url);
  if (!page) throw new Error(i18nT('没能读到页面内容'));
  page.meta = { ...(page.meta || {}), ...waited, scrolls: 0 };
  return page;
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
