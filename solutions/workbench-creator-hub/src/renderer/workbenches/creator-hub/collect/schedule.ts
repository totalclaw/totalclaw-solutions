/**
 * 关键词采集 / 弹幕的后台计划（页面模块 import 时登记）。
 *   - collect.resume：因限速 / 冷却 / 夜间 / 重启停下、且允许自动继续的采集任务，到点接着采（一次一个）；
 *   - danmaku.check：到点的弹幕监控（一次一个）。
 * 夜间休眠时段不跑；风控闸门在主进程，不放行就等下一次。
 */
import { t as i18nT } from '../../../i18n';
import { hub, platformName } from '../shared';
import { registerJob } from '../console/scheduler';
import { resultError } from '../console/taskRunner';
import { collectRunning, runCollectJob } from './collectRunner';
import { danmakuRunning, runDanmaku } from './danmakuRunner';
import type { CollectJob, DanmakuTarget } from './labels';

registerJob({
  id: 'collect.resume',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '关键词采集：限速 / 冷却后自动接着采',
  everyMs: 10 * 60_000,
  firstDelayMs: 90_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b || b.quietNow || collectRunning.value) return;
    const { id } = await hub<{ id: string }>('collect.job.autoDue');
    if (!id) return;
    const { job } = await hub<{ job: CollectJob }>('collect.job.get', { id });
    await ctx.runTask({ type: 'collect', title: i18nT('关键词采集（接着采）：{p0}', { p0: job.name }), trigger: 'schedule', ref: id, estimateSec: 60 * job.units.filter((u) => u.state === 'todo').length, page: 'collect' }, async (t) => {
      const r = await runCollectJob(id, { trigger: 'auto', task: t, mode: 'resume' });
      if (r.state === 'stopped' && r.message) t.stage(r.message, 1);
    }).catch(() => {});
    await ctx.reload();
  },
});

registerJob({
  id: 'danmaku.check',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '到点的作品弹幕监控（一次一个）',
  everyMs: 10 * 60_000,
  firstDelayMs: 120_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b || b.quietNow || danmakuRunning.value) return;
    const { ids } = await hub<{ ids: string[] }>('danmaku.due');
    const id = ids[0];
    if (!id) return;
    const { targets } = await hub<{ targets: DanmakuTarget[] }>('danmaku.list');
    const t0 = targets.find((x) => x.id === id);
    if (!t0 || (b.risk[t0.platform]?.level || 0) > 0) return;
    await ctx.runTask({ type: 'danmaku.read', title: i18nT('定时读弹幕：{p0}', { p0: t0.videoTitle || platformName(t0.platform) }), platform: t0.platform, trigger: 'schedule', ref: id, estimateSec: 30, page: 'danmaku' }, async (t) => {
      const r = await runDanmaku(id, 'schedule', t);
      if (!r.ok) throw resultError(r.message, r.code);
    }).catch(() => {});
    await ctx.reload();
  },
});
