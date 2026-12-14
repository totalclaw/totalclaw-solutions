/**
 * 招标公告检索：出「公告列表」而不是寥寥几条（2026-12-14 用户反馈：「智能体」这种话题豆包能搜出几十家，这里只给几条）。
 *
 * 宿主 noticeSearch 的 rankHits 最多留 12 条、浏览器兜底只读每个检索式的第一页。这里在方案侧：
 *   - 多读几页（Bing 每页约 10 条，按 &first= 翻页）；
 *   - 自己排序过滤（规则与宿主 rankHits 同口径：首页 / 栏目页丢掉，标题不像公告又不在招标平台上的丢掉），上限放到 60 条；
 *   - 清掉搜索结果标题后面粘着的网址 / 站名尾巴（实测「中国政府采购网https://www.ccgp.gov.cn」这种）。
 */
import { BrowserWindow, session } from 'electron';
import { chromeCompatibleUserAgent } from '../embeddedBrowserTabs';
import { browserPartition } from './noticeFetch';
import { TENDER_PLATFORMS, TENDER_TITLE_RE, looksLikeListingUrl } from './matchPatterns';
import { onSite } from './siteFilter';

export interface RawHit { title?: string; url?: string; snippet?: string; publishedAt?: string }
/** 公告状态：open 还没截止；closed 已截止；result 结果类公告（中标 / 成交 / 废标…，不是还能投的标）；unknown 摘要里看不出截止时间 */
export type HitStatus = 'open' | 'closed' | 'result' | 'unknown';
export interface RankedHit {
  title: string; url: string; snippet?: string; source: string; publishedAt?: string; score: number;
  /** 摘要里认出的投标截止日期（YYYY-MM-DD）；认不出就等抽取要点后再补 */
  deadline?: string;
  status: HitStatus;
}

/** 结果类公告：已经定了标的，不是还能投的 */
export const RESULT_TITLE_RE = /(中标|成交|结果|废标|流标|终止|候选人|验收|合同公告|更正公告)/;

export const MAX_LIST = 60;
const NAV_TIMEOUT_MS = 12_000;
/** Bing「过去一个月」：招标公告从发布到截止一般 20 天到一个多月，先只看近一个月的 */
const RECENT_FILTER = `&filters=${encodeURIComponent('ex1:"ez3"')}`;

function hostOf(url: string): string {
  try { return new URL(url).hostname; } catch { return ''; }
}

/** 搜索结果标题清洗：去掉尾巴上粘着的网址、「- 站名」「_站名」 */
export function cleanTitle(raw: string): string {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .replace(/https?:\/\/\S*$/i, '')
    .replace(/\s*[-_|—]\s*[^-_|—]{2,20}(网|平台|中心|门户|官网)\s*$/u, '')
    .trim();
}

/** 摘要里认一个日期（2026-12-01 / 2026年12月1日），没有就空 */
export function pickDate(text: string): string | undefined {
  const m = /(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(String(text || ''));
  if (!m) return undefined;
  return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
}

/** 摘要里认投标截止日期：「截止时间：2026年12月30日」「开标时间 2026-12-30」「响应文件提交截止…」 */
export function pickDeadline(text: string): string | undefined {
  const t = String(text || '');
  const m = /(截止|截至|开标|递交|提交)[^0-9]{0,16}(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(t);
  if (m) return `${m[2]}-${m[3].padStart(2, '0')}-${m[4].padStart(2, '0')}`;
  // 「并于2026年11月30日 10:00(北京时间)前递交投标文件」：日期在前
  const r = /(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})日?[^。；;]{0,20}?(前递交|前提交|截止|开标)/.exec(t);
  return r ? `${r[1]}-${r[2].padStart(2, '0')}-${r[3].padStart(2, '0')}` : undefined;
}

/** 判断公告状态（today 形如 2026-12-14） */
export function hitStatus(title: string, deadline: string | undefined, today: string): HitStatus {
  if (RESULT_TITLE_RE.test(title)) return 'result';
  if (!deadline) return 'unknown';
  return deadline < today ? 'closed' : 'open';
}

export function todayStr(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** 过滤 + 打分 + 去重，最多 limit 条；选了目标网站时站内结果加分排前 */
export function rankAll(raw: RawHit[], keywords: string, site = '', limit = MAX_LIST, today = todayStr()): RankedHit[] {
  const terms = keywords.split(/\s+/).filter((t) => t.length >= 2);
  const seen = new Set<string>();
  const out: RankedHit[] = [];
  for (const item of raw) {
    const url = String(item?.url || '').trim().replace(/#.*$/, '');
    const title = cleanTitle(String(item?.title || ''));
    if (!/^https?:\/\//i.test(url) || title.length < 6) continue;
    const host = hostOf(url);
    if (!host || seen.has(url) || looksLikeListingUrl(url)) continue;
    const isTenderTitle = TENDER_TITLE_RE.test(title);
    const platform = TENDER_PLATFORMS.find((p) => host.includes(p.host));
    if (!isTenderTitle && !platform) continue;
    seen.add(url);
    // 百度摘要开头带着「5天前」「2026年11月7日」（日期已单独显示），去掉
    const snippet = String(item?.snippet || '').replace(/\s+/g, ' ')
      .replace(/^(\d+\s*(天|小时|分钟)之?前|昨天|前天|20\d{2}年\d{1,2}月\d{1,2}日)\s*[·・\-—]?\s*/, '').slice(0, 200) || undefined;
    const hits = terms.filter((t) => title.includes(t) || (snippet || '').includes(t)).length;
    const deadline = pickDeadline(snippet || '');
    // 标题只写了平台名、摘要开头才是「中标（成交）结果公告」的也算结果公告
    const status = hitStatus(RESULT_TITLE_RE.test((snippet || '').slice(0, 14)) ? `${title} 结果` : title, deadline, today);
    out.push({
      deadline, status,
      title, url, snippet,
      source: platform ? platform.name : host,
      publishedAt: item?.publishedAt ? String(item.publishedAt).slice(0, 10) : pickDate(snippet || ''),
      score: hits * 2 + (isTenderTitle ? 2 : 0) + (platform ? 3 : 0) + (site && onSite(url, site) ? 6 : 0)
        + (status === 'open' ? 4 : status === 'unknown' ? 1 : 0) - (status === 'result' || status === 'closed' ? 4 : 0),
    });
  }
  return out.sort((a, b) => b.score - a.score || String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))).slice(0, limit);
}

/** 结果页上的日期文字（「7天前」「昨天」「3小时前」「2026年11月20日」）换成 YYYY-MM-DD */
export function parseResultDate(text: string, now = new Date()): string | undefined {
  const t = String(text || '');
  const ago = /(\d+)\s*(天|小时|分钟)前/.exec(t);
  if (ago) {
    const d = new Date(now);
    if (ago[2] === '天') d.setDate(d.getDate() - Number(ago[1]));
    return todayStr(d);
  }
  if (/昨天/.test(t)) { const d = new Date(now); d.setDate(d.getDate() - 1); return todayStr(d); }
  if (/前天/.test(t)) { const d = new Date(now); d.setDate(d.getDate() - 2); return todayStr(d); }
  return pickDate(t);
}

/** 百度：每条结果的 mu 属性就是真实网址（标题链接是百度跳转链）；只要普通网页结果，不要问答 / 推荐卡片 */
const READ_BAIDU = String.raw`(() => {
  const out = [];
  document.querySelectorAll('#content_left > .c-container, #content_left > .result').forEach((d) => {
    const tpl = d.getAttribute('tpl') || '';
    const mu = d.getAttribute('mu') || '';
    const host = (/^https?:\/\/([^/:]+)/.exec(mu) || [])[1] || '';
    // 百度自家的页面（问答、寻标宝入口…）不要；百家号转发的标讯保留（很多公告只在这类转载里搜得到）
    if (!host || (/(^|\.)baidu\.com$/.test(host) && host !== 'baijiahao.baidu.com')) return;
    if (tpl && !/^(www_index|se_com_default|www_normal)$/.test(tpl)) return;
    const h3 = d.querySelector('h3');
    const ab = d.querySelector('[data-module=abstract], .c-abstract, .c-span-last, [class*=content-right]');
    const tm = d.querySelector('.c-color-gray2, [class*=newTimeFactor], [class*=time]');
    out.push({ title: (h3 ? h3.textContent : '').trim(), url: mu, snippet: (ab ? ab.textContent : '').trim(), date: (tm ? tm.textContent : '').trim() });
  });
  return JSON.stringify(out);
})()`;

/** Bing：li.b_algo */
const READ_BING = `(() => {
  const out = [];
  document.querySelectorAll('li.b_algo').forEach((li) => {
    const a = li.querySelector('h2 a');
    if (!a || !a.href) return;
    const p = li.querySelector('.b_caption p, p');
    out.push({ title: (a.textContent || '').trim(), url: a.href, snippet: (p ? p.textContent : '').trim(), date: '' });
  });
  return JSON.stringify(out);
})()`;

const COUNT_JS = `document.querySelectorAll('#content_left > .c-container, li.b_algo').length + ':' + document.readyState`;

/** 每读完一页回调一次，给界面「检索过程」刷屏用 */
export interface PageInfo { done: number; total: number; engine: string; query: string; page: number; got: number; titles: string[]; all: RawHit[] }

interface Engine { id: 'baidu' | 'bing'; name: string; url: (q: string, page: number, recent: boolean) => string; read: string; perPage: number }
const DAY = 86400;
export const BAIDU = 0;
export const BING = 1;
export const ENGINES: Engine[] = [
  {
    id: 'baidu', name: '百度', perPage: 20, read: READ_BAIDU,
    // gpc：只要近 60 天的（还能投的标基本都在这个窗口里）
    url: (q, page, recent) => `https://www.baidu.com/s?wd=${encodeURIComponent(q)}&rn=20${page ? `&pn=${page * 20}` : ''}${recent
      ? `&gpc=${encodeURIComponent(`stf=${Math.floor(Date.now() / 1000) - 60 * DAY},${Math.floor(Date.now() / 1000)}|stftype=1`)}` : ''}`,
  },
  {
    id: 'bing', name: '必应', perPage: 10, read: READ_BING,
    url: (q, page, recent) => `https://cn.bing.com/search?q=${encodeURIComponent(q)}&setlang=zh-CN${page ? `&first=${page * 10 + 1}` : ''}${recent ? RECENT_FILTER : ''}`,
  },
];

/**
 * 隐藏窗口翻页读搜索结果（qiye-api 搜索服务没起来时的兜底）。
 * 不等 loadURL 的结果——Bing 会把 cn.bing.com 跳到 www.bing.com，loadURL 报 ERR_ABORTED 但页面照样出来；
 * 改成每 0.4 秒数一下结果条数，出来了就读，最多等 12 秒。
 * 提速（2026-12-14 用户反馈检索变慢）：开 concurrency 个隐藏窗口同时读不同检索式，每个窗口里按页往下翻。
 * onPage 带上到目前为止读到的全部结果（all），界面据此边搜边出列表。
 */
export async function searchBrowserPaged(
  queries: string[], pages = 2, onPage?: (info: PageInfo) => void, recentOnly = false,
  engines: Engine[] = ENGINES, concurrency = 3, signal?: AbortSignal,
): Promise<RawHit[]> {
  if (signal?.aborted) return [];
  const partition = browserPartition();
  try { session.fromPartition(partition).setUserAgent(chromeCompatibleUserAgent()); } catch { /* 忽略 */ }
  const out: RawHit[] = [];
  const jobs = engines.flatMap((engine) => queries.map((query) => ({ engine, query })));
  const total = jobs.length * pages;
  let done = 0;
  const now = new Date();
  const worker = async () => {
    const win = new BrowserWindow({
      show: false,
      webPreferences: { partition, sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: true },
    });
    try {
      win.webContents.setUserAgent(chromeCompatibleUserAgent());
      win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
      for (let job = jobs.shift(); job && !signal?.aborted; job = jobs.shift()) {
        const { engine, query } = job;
        for (let page = 0; page < pages && !signal?.aborted; page += 1) {
          let got = 0;
          let titles: string[] = [];
          try {
            win.webContents.loadURL(engine.url(query, page, recentOnly)).catch(() => { /* 跳转打断也照样往下读 */ });
            const t0 = Date.now();
            let completeAt = 0;
            while (Date.now() - t0 < NAV_TIMEOUT_MS && !signal?.aborted) {
              await new Promise((r) => setTimeout(r, 400));
              const [n, rs] = String(await win.webContents.executeJavaScript(COUNT_JS, true).catch(() => '0:loading')).split(':');
              if (Number(n) > 0) { await new Promise((r) => setTimeout(r, 300)); break; }
              if (rs === 'complete') { completeAt ||= Date.now(); if (Date.now() - completeAt > 2000) break; }
            }
            const list = JSON.parse(String(await win.webContents.executeJavaScript(engine.read, true) || '[]')) as Array<RawHit & { date?: string }>;
            got = list.length;
            titles = list.map((x) => String(x.title || '').trim()).filter(Boolean);
            for (const item of list) {
              out.push({ title: item.title, url: item.url, snippet: item.snippet, publishedAt: parseResultDate(item.date || '', now) || pickDate(item.snippet || '') });
            }
          } catch { /* 这一页读不到就跳过 */ }
          if (signal?.aborted) break; // 用户点了「停止检索」：这一页不再上报
          done += 1;
          onPage?.({ done, total, engine: engine.name, query, page: page + 1, got, titles, all: out });
          if (got < engine.perPage / 2) { done += pages - page - 1; break; } // 没有下一页了
        }
      }
    } finally {
      try { if (!win.isDestroyed()) win.destroy(); } catch { /* 忽略 */ }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, jobs.length)) }, worker));
  return out;
}
