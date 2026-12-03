/**
 * 发布区 · 领取 → 准备 → 记结果（立即准备与定时准备共用）。
 *
 *   - 领取（pub.claim）在主进程：风控冷却中的平台不碰（写明原因留在排期）；24 小时内准备过 / 发过同样内容的要你确认；
 *     同平台另一条发布的页面还没处理完（N15）要你先处理 —— 定时的就等下一轮，绝不自动重发。
 *   - 准备（routes.ts）只打开页面、放入能放的东西；失败留诊断快照（N14）。
 *   - 最后的「发布」一律由你在平台上点；点完回来标「我已点发布」，再核对结果。
 */
import { t as i18nT } from '../../../i18n';
import type { OverseasPublishRun } from '../../../composables/overseasPublish';
import type { CreatorPlatformId, PublishRoute } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import type { DupInfo, PubPost } from '../../../../main/services/creatorHub/publish/store';
import { accountName, hub } from '../shared';
import { dupText } from './labels';
import { bringForward, captureDiag, preparePlatforms, rowKey, type PrepResult } from './routes';

export interface BusyInfo { id: string; title: string; state: string; route: PublishRoute; reason: string }
type ClaimReply =
  | { ok: true; post: PubPost }
  | { ok: false; wait: string }
  | { ok: false; duplicate: DupInfo }
  | { ok: false; busy: BusyInfo };

export interface FlowHooks {
  boot: CreatorHubBoot;
  trigger: 'manual' | 'schedule';
  /** 你在场时的确认框（定时准备不传） */
  confirm?: (text: string, danger?: boolean) => Promise<boolean>;
  stage?: (text: string) => void;
  onOverseas?: (platform: CreatorPlatformId, run: OverseasPublishRun) => void;
  /** 你说过「那一页已处理完」：不再按页面被占拦下 */
  ignoreBusy?: boolean;
  /** 宿主发布任务开出来了（界面把发布预览定位到它） */
  onRun?: (runId: string) => void;
}

export interface FlowOutcome {
  results: PrepResult[];
  /** 没开始准备的行与原因（冷却 / 重复 / 页面被占 / 你取消）；platform = 行 key（平台 id / 后加账号的 id） */
  skipped: Array<{ platform: CreatorPlatformId | string; reason: string }>;
}

/** 行 key → 平台（后加账号的 id 查账号表；默认账号的 key 就是平台 id） */
const platformOfRow = (boot: CreatorHubBoot, key: string): CreatorPlatformId => (boot.accounts[key]?.platform || key) as CreatorPlatformId;

/** key：行 key（平台 id = 默认账号那一行；账号 id = 同平台后加的账号那一行） */
async function claimOne(postId: string, key: string, h: FlowHooks): Promise<{ ok: boolean; reason?: string }> {
  const platform = platformOfRow(h.boot, key);
  let r = await hub<ClaimReply>('pub.claim', { id: postId, platform: key, trigger: h.trigger, ignoreBusy: h.ignoreBusy === true });
  if (!r.ok && 'busy' in r) {
    // 页面被占（N15）：不覆盖你填到一半的那一页；说明原因，你同意就把那一页调到前面
    const def = h.boot.platforms.find((p) => p.id === platform);
    if (h.confirm && def && (await h.confirm(`${r.busy.reason}\n\n${i18nT('要把那一页调到前面吗？处理完后在这条记录上点「已处理，继续准备」。')}`))) {
      if (!(await bringForward(def, r.busy.route, key !== platform ? key : undefined))) {
        return { ok: false, reason: r.busy.route === 'youtube' || def.browser === 'external'
          ? i18nT('那一页在外部 Chrome 窗口里，请切到那个窗口处理')
          : r.busy.route === 'publishRun' ? i18nT('那一条在「发布」页下方的发布预览里') : r.busy.reason };
      }
    }
    return { ok: false, reason: r.busy.reason };
  }
  if (!r.ok && 'duplicate' in r) {
    if (!h.confirm) return { ok: false, reason: dupText(r.duplicate) };
    const again = await h.confirm(i18nT('{p0}：{p1}。确定还要再准备一次吗？平台上可能会出现两条一样的内容。', { p0: accountName(h.boot, key), p1: dupText(r.duplicate) }), true);
    if (!again) return { ok: false, reason: i18nT('你取消了：内容重复') };
    r = await hub<ClaimReply>('pub.claim', { id: postId, platform: key, trigger: h.trigger, force: true, ignoreBusy: h.ignoreBusy === true });
  }
  if (!r.ok) return { ok: false, reason: 'wait' in r ? r.wait : 'busy' in r ? r.busy.reason : 'duplicate' in r ? dupText(r.duplicate) : '' };
  return { ok: true };
}

/** 领取并准备这条发布的若干行（platforms = 行 key：平台 id / 同平台后加账号的 id），结果写回记录 */
export async function prepareAndRecord(postId: string, platforms: Array<CreatorPlatformId | string>, h: FlowHooks): Promise<FlowOutcome> {
  const skipped: FlowOutcome['skipped'] = [];
  const claimed: string[] = [];
  for (const id of platforms) {
    try {
      const c = await claimOne(postId, id, h);
      if (c.ok) claimed.push(id);
      else skipped.push({ platform: id, reason: c.reason || '' });
    } catch (e) {
      skipped.push({ platform: id, reason: (e as Error)?.message || String(e) });
    }
  }
  if (!claimed.length) return { results: [], skipped };
  const post = await hub<PubPost>('pub.get', { id: postId });
  const results = await preparePlatforms(post, claimed, { boot: h.boot, trigger: h.trigger, onOverseas: h.onOverseas, stage: h.stage });
  for (const r of results) {
    const target = post.targets.find((t) => rowKey(t) === r.platform)!;
    try {
      if (r.state === 'handback') {
        await hub('pub.mark', { id: postId, platform: r.platform, state: 'handback', note: r.note, runId: r.runId, notify: h.trigger === 'schedule' ? 'ready' : undefined });
        if (r.runId) h.onRun?.(r.runId);
      } else if (r.state === 'busy') {
        // 回到排期 / 待准备，写明原因；定时的下一轮再试，不会自动重发
        const back = target.at && h.trigger === 'schedule' ? 'scheduled' : 'ready';
        await hub('pub.mark', { id: postId, platform: r.platform, state: back, note: r.note, waitReason: r.note });
        skipped.push({ platform: r.platform, reason: r.note });
      } else {
        h.stage?.(i18nT('{p0}：留诊断快照', { p0: accountName(h.boot, String(r.platform)) }));
        await captureDiag(post, target, h.boot, r.note);
        await hub('pub.mark', { id: postId, platform: r.platform, state: 'failed', note: r.note, notify: h.trigger === 'schedule' ? 'failed' : undefined });
      }
    } catch { /* 单个平台记不上不影响其它平台 */ }
  }
  return { results, skipped };
}
