/**
 * 发布区 · 准备一个平台（渲染层）：按路线打开发布页、放入能放的东西，然后停下等你。
 *
 *   - publishRun（抖音 / 小红书 / 快手 / 视频号的视频）：宿主发布任务，自动上传并填好标题 / 正文 / 话题，
 *     在页面下方「发布预览」里由你点「确认发布」；同一页同时只能有一条没结束的发布任务。
 *   - meta（Instagram Reels、Facebook 主页视频）/ youtube：与海外广告工作台同一套 runOverseasPublish，
 *     autoPublish 固定为 false —— 只放入视频，停在人工闸门。
 *   - manual（其余全部）：打开对应的上传 / 发帖页，字段照清单逐项复制，最后由你点发布 / 存草稿。
 *
 * 这里没有任何往平台页面里点按钮、提交表单的代码；读页面只在留诊断快照时（先过主进程风控闸门）。
 */
import { reactive } from 'vue';
import { t as i18nT } from '../../../i18n';
import { overseasPublishStepsFor, runOverseasPublish, type OverseasPublishRun } from '../../../composables/overseasPublish';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot, PageCapture } from '../../../../shared/creatorHub/types';
import { effective, manualPage, pageUrl, runInput, xTruncate } from '../../../../main/services/creatorHub/publish/rules';
import type { PubPost, PubTarget } from '../../../../main/services/creatorHub/publish/store';
import { capturePage, copyText, openForUser, YOUTUBE_CONTEXT } from '../pageIo';
import { accountName, errorMessage, hub, platformName, ROUTE_PATH } from '../shared';

export type PrepState = 'handback' | 'failed' | 'busy';
export interface PrepResult {
  /** 行 key：平台 id（默认账号）或账号 id（同平台后加的账号） */
  platform: CreatorPlatformId | string;
  state: PrepState;
  note: string;
  runId?: string;
}

/**
 * 手动路线的发布页标签（每个账号一个，和读作品的标签分开，免得把你填到一半的页面换掉）。
 * key = 账号 id（默认账号 = 平台 id）；同平台后加的账号开在它自己的浏览器档案里（pageIo 按上下文里的账号 id 配档案）。
 */
export const pubContext = (platform: CreatorPlatformId | string): string => `creator-hub-pub-${platform}`;

/** 发布行的 key：账号 id（同平台后加的账号）或平台 id（默认账号） */
export const rowKey = (t: Pick<PubTarget, 'platform' | 'accountId'>): string => t.accountId || t.platform;

/** 这个平台 / 账号的发布页在哪个浏览器 / 标签里（publishRun 的标签归宿主管，返回 ''） */
export function tabOf(def: Pick<CreatorPlatformDef, 'id' | 'browser'>, route: PubTarget['route'], accountId?: string): { browser: 'embedded' | 'external'; contextId: string } {
  if (route === 'youtube' || def.browser === 'external') return { browser: 'external', contextId: YOUTUBE_CONTEXT };
  if (route === 'meta') return { browser: 'embedded', contextId: `ads-publish-${def.id}` };
  if (route === 'publishRun') return { browser: 'embedded', contextId: '' };
  return { browser: 'embedded', contextId: pubContext(accountId || def.id) };
}

/** 宿主的「同一页还有一条没结束的发布」报错（i18n-ignore：匹配宿主报错原文，不是给人看的文案） */
export function isRunBusyError(msg: string): boolean {
  return /未结束的发布|still (has )?an? (open|unfinished)/i.test(msg);
}

const fileName = (p: string) => p.split(/[\\/]/).pop() || p;

export interface PrepOptions {
  boot: CreatorHubBoot;
  /** 手动 = 你在场：顺手把正文复制好；定时 = 你不在场：只打开页面 */
  trigger: 'manual' | 'schedule';
  /** 海外路线的逐步进度（界面显示用） */
  onOverseas?: (platform: CreatorPlatformId, run: OverseasPublishRun) => void;
  stage?: (text: string) => void;
}

/**
 * 准备这条发布里的若干行（已由主进程 pub.claim 领走、处于「准备中」）。platforms = 行 key（平台 id / 后加账号的 id）。
 * 同平台后加的账号只走手动路线（主进程定路线时就这样定）：打开它自己档案里的发布页，照清单填，由你点发布。
 */
export async function preparePlatforms(post: PubPost, platforms: Array<CreatorPlatformId | string>, o: PrepOptions): Promise<PrepResult[]> {
  const out: PrepResult[] = [];
  const targets = platforms.map((id) => post.targets.find((t) => rowKey(t) === id)).filter((t): t is PubTarget => !!t);
  const defOf = (id: CreatorPlatformId) => o.boot.platforms.find((p) => p.id === id);

  // ── 宿主发布任务：正文相同的平台合成一次；一页同时只能开一条，其余等下一轮（只有默认账号的行会走这条路线） ──
  const runTargets = targets.filter((t) => t.route === 'publishRun' && !t.accountId);
  if (runTargets.length) {
    const groups = new Map<string, { caption: string; topics: Record<string, string>; ids: CreatorPlatformId[] }>();
    for (const t of runTargets) {
      const r = runInput(t.platform, post.content, t.opts);
      const g = groups.get(r.caption) || { caption: r.caption, topics: {}, ids: [] };
      g.topics[t.platform] = r.topics;
      g.ids.push(t.platform);
      groups.set(r.caption, g);
    }
    let first = true;
    for (const g of groups.values()) {
      if (!first) {
        for (const id of g.ids) out.push({ platform: id, state: 'busy', note: i18nT('这几个平台的正文和前面的不同，国内平台的发布预览一次只能开一条：等上一条点完「确认发布」再准备') });
        continue;
      }
      first = false;
      o.stage?.(i18nT('交给发布任务：{p0}', { p0: g.ids.map(platformName).join(' / ') }));
      try {
        const api = (window as any).electronAPI?.publishRuns;
        if (!api?.start) throw new Error(i18nT('当前版本未开放国内平台发布'));
        const run = await api.start({
          kind: 'video',
          ownerPath: ROUTE_PATH,
          input: { videoPath: post.content.media[0], projectName: (post.content.title || post.content.body).slice(0, 60), caption: g.caption, topics: g.topics, platforms: g.ids },
        });
        const runId = String(run?.id || '');
        for (const id of g.ids) out.push({ platform: id, state: 'handback', runId, note: i18nT('已交给发布任务：在「发布」页下方的发布预览里核对，由你点「确认发布」') });
      } catch (e) {
        const msg = errorMessage(e);
        const busy = isRunBusyError(msg);
        for (const id of g.ids) out.push({ platform: id, state: busy ? 'busy' : 'failed', note: busy ? i18nT('「发布」页下方还有一条没结束的发布预览：先在那里点完「确认发布」或「放弃」，再准备这一条') : msg });
      }
    }
  }

  // ── 海外路线（Meta / YouTube）：只放入视频，停在人工闸门 ──
  for (const t of targets.filter((x) => (x.route === 'meta' || x.route === 'youtube') && !x.accountId)) {
    const def = defOf(t.platform);
    if (!def) { out.push({ platform: t.platform, state: 'failed', note: i18nT('平台不可用') }); continue; }
    const id = t.platform as 'facebook' | 'instagram' | 'youtube';
    const e = effective(t.platform, post.content, t.opts);
    o.stage?.(i18nT('{p0}：打开发布页并放入视频', { p0: platformName(id) }));
    const run = reactive<OverseasPublishRun>({
      platformId: id, platform: platformName(id), icon: 'ri-send-plane-line', color: def.color,
      file: fileName(post.content.media[0] || ''), filePath: post.content.media[0],
      steps: overseasPublishStepsFor(id), state: 'pending', status: '', detail: '',
    }) as OverseasPublishRun;
    o.onOverseas?.(t.platform, run);
    try {
      await runOverseasPublish(run, {
        platform: id,
        videoPath: post.content.media[0],
        title: e.title || post.content.title,
        caption: e.caption,
        // 固定停在人工闸门：工作台从不替你点最后的「发布」
        autoPublish: false,
        contextBrief: [post.content.title, post.content.body].filter(Boolean).join('\n').slice(0, 1000),
      }, (r) => o.onOverseas?.(t.platform, r));
      const ok = run.state === 'done';
      out.push({ platform: t.platform, state: ok ? 'handback' : 'failed', note: run.detail || (ok ? i18nT('视频已放入，其余照清单填好后由你点发布') : i18nT('没能放入视频')) });
    } catch (e2) {
      out.push({ platform: t.platform, state: 'failed', note: errorMessage(e2) });
    }
  }

  // ── 手动路线：打开发布页，照清单逐项复制（同平台后加的账号一律这样：开在它自己的浏览器档案里） ──
  for (const t of targets.filter((x) => x.route === 'manual' || !!x.accountId)) {
    const def = defOf(t.platform);
    if (!def) { out.push({ platform: rowKey(t), state: 'failed', note: i18nT('平台不可用') }); continue; }
    const e = effective(t.platform, post.content, t.opts);
    const page = manualPage(t.platform, post.content.kind, t.opts);
    // X：正文经官方发帖链接参数带入（不是往页面里填）；超长按保链规则截断
    const intentText = t.platform === 'twitter' ? xTruncate(e.caption, t.opts.premium ? 4000 : 280) : '';
    const url = t.platform === 'facebook' && t.opts.fbTarget === 'group' && t.opts.groupUrl ? t.opts.groupUrl : pageUrl(def, page, { text: intentText });
    o.stage?.(i18nT('{p0}：打开发布页', { p0: accountName(o.boot, rowKey(t)) }));
    try {
      await openForUser(def.browser, t.platform, url, tabOf(def, 'manual', t.accountId).contextId);
      if (o.trigger === 'manual' && t.platform !== 'twitter') await copyText(e.title && t.platform !== 'wxchannels' ? e.title : e.caption);
      out.push({ platform: rowKey(t), state: 'handback', note: o.trigger === 'manual'
        ? i18nT('已打开发布页（第一项已复制）：照清单逐项填好，由你点发布')
        : i18nT('已打开发布页：照清单逐项填好，由你点发布') });
    } catch (e2) {
      out.push({ platform: rowKey(t), state: 'failed', note: errorMessage(e2) });
    }
  }
  return out;
}

/** 把这个平台 / 账号的发布页调到前面（内置浏览器标签）；外部 Chrome / 宿主发布任务返回 false，由界面说明去哪找 */
export async function bringForward(def: Pick<CreatorPlatformDef, 'id' | 'browser'>, route: PubTarget['route'], accountId?: string): Promise<boolean> {
  const tab = tabOf(def, route, accountId);
  if (tab.browser === 'external' || !tab.contextId) return false;
  try {
    const api = (window as any).electronAPI?.browserTabs;
    const snap = await api?.list?.();
    const hit = Array.isArray(snap?.tabs) ? snap.tabs.find((x: any) => x?.contextId === tab.contextId) : null;
    if (!hit) return false;
    await api.activate(String(hit.id));
    await api.setVisible?.(true);
    return true;
  } catch {
    return false;
  }
}

/**
 * 诊断快照（N14）：准备失败时留下发布页的可见文字，内置浏览器再截一张图。先经主进程风控闸门（冷却中不读）。
 * 宿主发布任务的标签归宿主管，只记原因。
 */
export async function captureDiag(post: PubPost, target: PubTarget, boot: CreatorHubBoot, reason: string): Promise<void> {
  const def = boot.platforms.find((p) => p.id === target.platform);
  let page: PageCapture | null = null;
  let shot = '';
  if (def && target.route !== 'publishRun') {
    const tab = tabOf(def, target.route, target.accountId);
    try {
      const { path } = await hub<{ path: string }>('pub.diagPath', { id: post.id, platform: rowKey(target) });
      page = await capturePage({ browser: tab.browser, contextId: tab.contextId, timeoutMs: 6000 });
      if (tab.browser === 'embedded') {
        try {
          const r = await (window as any).electronAPI?.browserTabs?.command?.({ contextId: tab.contextId, command: 'screenshot', args: [path] });
          if (r?.success !== false) shot = path;
        } catch { /* 截图不了就只留文字 */ }
      }
    } catch { /* 冷却中 / 页面已关：只记原因 */ }
  }
  try {
    await hub('pub.diag', { id: post.id, platform: rowKey(target), reason, page, shot });
  } catch { /* 诊断写不进去不影响主流程 */ }
}
