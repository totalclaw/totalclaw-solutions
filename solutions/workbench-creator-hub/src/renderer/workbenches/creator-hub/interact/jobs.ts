/**
 * 评论 / 私信的后台计划（模块加载时登记；评论、规则、私信三个页面都 import 它）。
 *
 * - 评论：到了你在「读取设置」里定的间隔，读一个平台（评论列表页 + 近期作品页），读完按启用的规则起草；
 * - 私信：到了你定的间隔，读一个平台的私信收件箱，读完按启用的私信规则起草。
 * 一次只读一个平台；夜间休眠、风控冷却由主进程闸门拦，这里另外跳过正在冷却的平台。规则只起草，不发送。
 */
import { t as i18nT } from '../../../i18n';
import { DM_RULE_PLATFORMS } from '../../../../shared/creatorHub/interact/types';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import { registerJob } from '../console/scheduler';
import { resultError } from '../console/taskRunner';
import { accountName, hub, platformName } from '../shared';
import { profilesSupported } from '../pageIo';
import { isSoft, readDmInbox, syncPlatform } from './api';

/** 到点的账号里挑一个：风控中的跳过；同平台后加的账号在宿主不支持独立档案时跳过（打不开它的页面） */
async function pickDue(b: CreatorHubBoot, due: string[]): Promise<{ key: string; platform: CreatorPlatformId } | null> {
  const multi = await profilesSupported();
  for (const key of due) {
    if (b.risk[key]?.level > 0) continue;
    const platform = (b.accounts[key]?.platform || key) as CreatorPlatformId;
    if (!b.platforms.some((p) => p.id === platform)) continue;
    if (key !== platform && !multi) continue;
    return { key, platform };
  }
  return null;
}

registerJob({
  id: 'interact.comments',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '到点读取本账号作品的评论，并按规则起草回复（一次一个平台，不发送）',
  everyMs: 10 * 60_000,
  firstDelayMs: 3 * 60_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b || b.quietNow) return;
    // 返回账号 id（默认账号 = 平台 id）：同平台多个账号各读各的
    const pick = await pickDue(b, await hub<string[]>('cm.due'));
    if (!pick) return;
    const p = pick.platform;
    const acc = pick.key !== p ? { accountId: pick.key } : {};
    const ok = await ctx.runTask({ type: 'comments.read', title: i18nT('定时读取评论：{p0}', { p0: accountName(b, pick.key) }), platform: p, ...acc, trigger: 'schedule', estimateSec: 120, page: 'comments' }, async (t) => {
      await syncPlatform(p, 'auto', t, acc);
      return true;
    }).catch(() => false);
    if (ok && (b.ext?.rules?.rules || 0) > 0) {
      await ctx.runTask({ type: 'rules.run', title: i18nT('按规则起草评论回复：{p0}', { p0: platformName(p) }), platform: p, trigger: 'schedule', estimateSec: 60, page: 'rules' }, async (t) => {
        t.stage(i18nT('匹配规则并起草（不发送）'));
        await hub('rules.run', { platform: p, source: 'comments', trigger: 'auto' });
      }).catch(() => {});
    }
    await ctx.reload();
  },
});

registerJob({
  id: 'interact.dm',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '到点读取你本人的私信收件箱，并按私信规则起草回复（一次一个平台，不发送）',
  everyMs: 15 * 60_000,
  firstDelayMs: 4 * 60_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b || b.quietNow) return;
    const pick = await pickDue(b, await hub<string[]>('dm.due'));
    if (!pick) return;
    const p = pick.platform;
    const acc = pick.key !== p ? { accountId: pick.key } : {};
    const ok = await ctx.runTask({ type: 'dm.read', title: i18nT('定时读取私信：{p0}', { p0: accountName(b, pick.key) }), platform: p, ...acc, trigger: 'schedule', estimateSec: 40, page: 'dm' }, async (t) => {
      t.stage(i18nT('读取私信收件箱'));
      const r = await readDmInbox(b, p, 'auto', false, acc.accountId);
      if (isSoft(r)) throw resultError(r.message, r.code);
      return true;
    }).catch(() => false);
    if (ok && DM_RULE_PLATFORMS.includes(p) && (b.ext?.rules?.rules || 0) > 0) {
      await ctx.runTask({ type: 'rules.run', title: i18nT('按私信规则起草：{p0}', { p0: platformName(p) }), platform: p, trigger: 'schedule', estimateSec: 40, page: 'rules' }, async (t) => {
        t.stage(i18nT('匹配规则并起草（不发送）'));
        await hub('rules.run', { platform: p, source: 'dm', trigger: 'auto' });
      }).catch(() => {});
    }
    await ctx.reload();
  },
});

export const INTERACT_JOBS = ['interact.comments', 'interact.dm'];
