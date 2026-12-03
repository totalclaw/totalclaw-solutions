/**
 * 评论增强 / 自动回复规则 / 私信 · 渲染层：读页面的执行（逐作品读取、私信收件箱 / 会话）、发出前的「复制 + 打开 + 定位」、
 * 以及几个界面共用的文案。
 *
 * 读页面只读 DOM（pageIo 的 capturePage + 这里的「每行横向位置」脚本，都只读，不点击、不提交、不碰 Cookie）；
 * 每一页先经主进程领许可（风控闸门 / 夜间休眠 / 读页面节奏），页面有验证就整次停下。
 * 发出永远由你在平台页面上亲手完成：这里只把回复放进剪贴板、打开那一页、描出那条评论 / 那个会话。
 */
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot, PageCapture } from '../../../../shared/creatorHub/types';
import type {
  DmConversation, DmReply, DmState, DraftIssue, LayoutLine, QueueState, RichComment, SyncParams, SyncPlanItem,
} from '../../../../shared/creatorHub/interact/types';
import { errorMessage, hub, platformName } from '../shared';
import { capturePage, contextFor, copyText, highlightInPage, openForUser, readOptions } from '../pageIo';
import type { TaskHandle } from '../console/hubContext';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 主进程「这一页没读成但不必停下」的回执 */
export interface SoftFail { ok: false; code: string; message: string; waitSec?: number }
export function isSoft(r: unknown): r is SoftFail {
  return !!r && typeof r === 'object' && (r as any).ok === false && typeof (r as any).code === 'string';
}

/** 每行文字的横向位置（只读 DOM 几何）：判断楼中楼缩进、私信里哪边是你发的 */
export const LAYOUT_SCRIPT = `(() => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let n;
  while ((n = w.nextNode()) && out.length < 800) {
    const t = String(n.nodeValue || '').replace(/\\s+/g, ' ').trim();
    if (!t) continue;
    const el = n.parentElement;
    if (!el || el.closest('script,style,noscript')) continue;
    range.selectNodeContents(n);
    const b = range.getBoundingClientRect();
    if (!b || (b.width === 0 && b.height === 0)) continue;
    out.push([Math.round(b.left + window.scrollX), t.slice(0, 200)]);
  }
  return JSON.stringify(out);
})()`;

/** 读当前标签的页面几何；读不到就空（主进程退回只看文字） */
export async function captureLayout(contextId: string): Promise<LayoutLine[]> {
  try {
    const api = (window as any).electronAPI?.browserTabs;
    if (!api?.command) return [];
    const res = await api.command({ contextId, command: 'eval', args: [LAYOUT_SCRIPT] });
    if (res?.success === false) return [];
    const raw = res?.data?.result;
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(v) ? (v as LayoutLine[]) : [];
  } catch {
    return [];
  }
}

/** 私信标签：key = 账号 id（默认账号 = 平台 id），每个账号一个，开在它自己的浏览器档案里 */
export function dmContext(platform: string): string {
  return `${contextFor(platform)}-dm`;
}

/** 发给主进程的账号参数：默认账号不带 */
const accOf = (platform: string, accountId?: string): { accountId?: string } => (accountId && accountId !== platform ? { accountId } : {});

// ── 逐作品读取（F02） ─────────────────────────────────

export interface SyncPlan {
  params: SyncParams;
  items: SyncPlanItem[];
  worksTotal: number;
  withUrl: number;
  listUrl: string;
  browser: 'embedded' | 'external';
  gapSec: number;
  /** 评论列表页的读法（platforms 的 read 提示） */
  read?: CreatorPlatformDef['read'];
}

export interface SyncOutcome {
  pages: number;
  added: number;
  dropped: number;
  skipped: Array<{ target: string; reason: string }>;
  stopped?: string;
}

/**
 * 读一个平台：评论列表页（可选）+ 近期本账号作品逐条打开作品页读评论区。两页之间按主进程给的间隔等；
 * 单页读不成（作品页跳走 / 空白）记下原因读下一页；遇到验证 / 未登录 / 冷却就整次停下。
 */
export async function syncPlatform(platform: CreatorPlatformId, trigger: 'manual' | 'auto', t?: TaskHandle, opts: { only?: string[]; accountId?: string } = {}): Promise<SyncOutcome> {
  const acc = accOf(platform, opts.accountId);
  const plan = await hub<SyncPlan>('cm.plan', { platform, ...acc });
  let targets = [...(plan.params.includeList ? ['list'] : []), ...plan.items.map((i) => i.workId)];
  if (opts.only?.length) targets = targets.filter((x) => opts.only!.includes(x));
  const titleOf = (id: string) => (id === 'list' ? i18nT('评论列表页') : plan.items.find((i) => i.workId === id)?.title || id);
  const out: SyncOutcome = { pages: 0, added: 0, dropped: 0, skipped: [] };
  try {
    for (let i = 0; i < targets.length; i += 1) {
      t?.throwIfCancelled();
      const target = targets[i];
      t?.stage(i18nT('第 {p0}/{p1} 页：{p2}', { p0: i + 1, p1: targets.length, p2: titleOf(target).slice(0, 24) }), i / Math.max(1, targets.length));
      if (i > 0) await sleep(plan.gapSec * 1000 + 500);
      let permit = await hub<any>('cm.begin', { platform, target, trigger, ...acc });
      if (isSoft(permit) && permit.code === 'TOO_SOON') {
        await sleep(((permit.waitSec || plan.gapSec) + 1) * 1000);
        t?.throwIfCancelled();
        permit = await hub<any>('cm.begin', { platform, target, trigger, ...acc });
      }
      if (isSoft(permit)) { out.skipped.push({ target: titleOf(target), reason: permit.message }); continue; }
      const ctx = contextFor(opts.accountId || platform);
      const page: PageCapture = await capturePage({ browser: permit.browser, contextId: ctx, url: permit.url, scrolls: permit.scrolls, ...(target === 'list' ? { read: readOptions(plan, 'comments') } : {}) });
      const layout = permit.browser === 'embedded' ? await captureLayout(ctx) : [];
      t?.stage(i18nT('模型整理并核对原文：{p0}', { p0: titleOf(target).slice(0, 24) }), (i + 0.5) / Math.max(1, targets.length));
      const r = await hub<any>('cm.ingest', { platform, target, page, layout, ...(t?.id ? { taskId: t.id } : {}), ...acc });
      if (isSoft(r)) { out.skipped.push({ target: titleOf(target), reason: r.message }); continue; }
      out.pages += 1;
      out.added += r.added;
      out.dropped += r.dropped;
    }
  } catch (e) {
    out.stopped = errorMessage(e);
    await hub('cm.finish', { platform, trigger, pages: out.pages, added: out.added, dropped: out.dropped, error: out.stopped, ...acc }).catch(() => {});
    throw e;
  }
  await hub('cm.finish', { platform, trigger, pages: out.pages, added: out.added, dropped: out.dropped, ...acc, ...(out.skipped.length ? { error: out.skipped.map((s) => s.reason).join(i18nT('；')).slice(0, 200) } : {}) }).catch(() => {});
  return out;
}

/** 只读浏览器里这个平台标签当前停在的页面（用户自己点到某条作品 / 评论页时用） */
export async function readCurrentPage(platform: CreatorPlatformDef, target: string, accountId?: string): Promise<{ added: number; dropped: number } | SoftFail> {
  const acc = accOf(platform.id, accountId);
  const permit = await hub<any>('cm.begin', { platform: platform.id, target, trigger: 'manual', ...acc });
  if (isSoft(permit)) return permit;
  const ctx = contextFor(accountId || platform.id);
  const page = await capturePage({ browser: platform.browser, contextId: ctx });
  const layout = platform.browser === 'embedded' ? await captureLayout(ctx) : [];
  return hub('cm.ingest', { platform: platform.id, target, page, layout, ...acc });
}

// ── 发出前：复制 + 打开 + 定位（人亲手发出） ─────────

/** 评论：复制回复 → 打开那条评论所在的页面（作品页或评论列表页）→ 描出那条评论。返回给人看的一句话 */
export async function prepareCommentSend(boot: CreatorHubBoot, c: RichComment): Promise<{ text: string; bad: boolean }> {
  const def = boot.platforms.find((p) => p.id === c.platform);
  if (!def) return { text: i18nT('不认识的平台'), bad: true };
  const copied = await copyText(c.final || c.draft || '');
  const url = c.workUrl || def.urls.comments;
  try {
    if (def.browser === 'external') {
      await openForUser('external', def.id, url);
      return { text: copied ? i18nT('回复已复制。请在弹出的 Chrome 里找到这条评论，粘贴并由你发出，然后回来点「我已在平台发出」。') : i18nT('复制失败，请手动复制上面的回复文字。'), bad: !copied };
    }
    // 在这条评论所属账号自己的标签里打开（同平台多账号：回复要用收到评论的那个账号发）
    const ctx = contextFor(c.accountId || def.id);
    await openForUser('embedded', def.id, url, ctx);
    await sleep(2500);
    const found = await highlightInPage(ctx, c.text);
    return {
      text: [
        copied ? i18nT('回复已复制。') : i18nT('复制失败，请手动复制上面的回复文字。'),
        found ? i18nT('右侧页面已定位并描出这条评论：点它的「回复」，粘贴后由你发出，再回来点「我已在平台发出」。') : i18nT('没在当前页面找到这条评论（可能需要翻页或展开回复），请你在右侧页面里找到它后粘贴发出。'),
      ].join(''),
      bad: !copied,
    };
  } catch (e) {
    return { text: errorMessage(e), bad: true };
  }
}

/** 私信：复制回复 → 打开那个会话（核对过的会话链接，没有就打开收件箱）→ 描出会话名 */
export async function prepareDmSend(boot: CreatorHubBoot, st: DmState, r: DmReply): Promise<{ text: string; bad: boolean }> {
  const def = boot.platforms.find((p) => p.id === r.platform);
  if (!def) return { text: i18nT('不认识的平台'), bad: true };
  const conv = st.conversations.find((c) => c.id === r.convId);
  const copied = await copyText(r.final || r.draft);
  const url = conv?.url || st.dmUrls[r.platform];
  if (!url) return { text: i18nT('这个平台没有可打开的私信页'), bad: true };
  try {
    const ctx = dmContext(r.accountId || def.id);
    await openForUser(def.browser, def.id, url, ctx);
    await sleep(2500);
    const found = def.browser === 'embedded' && !conv?.url ? await highlightInPage(ctx, r.name) : !!conv?.url;
    return {
      text: [
        copied ? i18nT('回复已复制。') : i18nT('复制失败，请手动复制上面的回复文字。'),
        found ? i18nT('右侧已打开这个会话：在输入框里粘贴，由你点发送，再回来点「我已在平台发出」。') : i18nT('请在右侧私信页里点开「{p0}」的会话，粘贴后由你发送，再回来点「我已在平台发出」。', { p0: r.name }),
      ].join(''),
      bad: !copied,
    };
  } catch (e) {
    return { text: errorMessage(e), bad: true };
  }
}

// ── 私信读取（H01 / H02） ─────────────────────────────

export async function readDmInbox(boot: CreatorHubBoot, platform: CreatorPlatformId, trigger: 'manual' | 'auto', current = false, accountId?: string): Promise<{ conversations: number; unread: number; dropped: number } | SoftFail> {
  const def = boot.platforms.find((p) => p.id === platform);
  if (!def) throw new Error(i18nT('不认识的平台'));
  const acc = accOf(platform, accountId);
  const permit = await hub<any>('dm.begin', { platform, trigger, ...acc });
  if (isSoft(permit)) return permit;
  const page = await capturePage({ browser: permit.browser, contextId: dmContext(accountId || platform), ...(current ? {} : { url: permit.url }), timeoutMs: 20_000 });
  return hub('dm.ingest', { platform, page, ...acc });
}

export async function readDmThread(boot: CreatorHubBoot, conv: DmConversation): Promise<DmConversation | SoftFail> {
  const def = boot.platforms.find((p) => p.id === conv.platform);
  if (!def) throw new Error(i18nT('不认识的平台'));
  const permit = await hub<any>('dm.begin', { platform: conv.platform, convId: conv.id, trigger: 'manual' });
  if (isSoft(permit)) return permit;
  // 会话属于哪个账号就在哪个账号的私信标签里读
  const ctx = dmContext(conv.accountId || conv.platform);
  // 有会话链接就打开它；没有就读当前停着的页（你在右侧点开这个会话后再读）
  const opened = !!conv.url && permit.url === conv.url;
  const page = await capturePage({ browser: permit.browser, contextId: ctx, ...(opened ? { url: permit.url } : {}), timeoutMs: 20_000 });
  const layout = permit.browser === 'embedded' ? await captureLayout(ctx) : [];
  return hub('dm.thread', { platform: conv.platform, convId: conv.id, page, layout });
}

// ── 界面文案 ─────────────────────────────────────────

export function issueText(i: DraftIssue): string {
  switch (i) {
    case 'empty': return i18nT('内容是空的');
    case 'too_long': return i18nT('超过建议字数');
    case 'price': return i18nT('像在承诺价格 / 优惠 / 效果');
    case 'contact': return i18nT('像在引导站外联系');
    default: return i18nT('像在诱导互动');
  }
}

export function queueStateText(s: QueueState): string {
  switch (s) {
    case 'manual': return i18nT('待你写');
    case 'pending': return i18nT('待审核');
    case 'approved': return i18nT('已确认，待你发出');
    case 'sent': return i18nT('已发出');
    default: return i18nT('已取消');
  }
}

export function levelText(l?: string): string {
  return l === 'top' ? i18nT('主评') : l === 'reply' ? i18nT('楼中楼') : i18nT('未识别');
}

export function intervalText(h: number): string {
  return h ? i18nT('每 {n} 小时', { n: h }) : i18nT('只手动');
}

export function platformLabelOf(id: string): string {
  return platformName(id);
}
