/**
 * 外壳自带的后台计划：到点的监控（一次一条）、登录态巡检（一次一个平台）。
 * 功能区自己的计划（定时发布、采集续跑、弹幕、规则…）在各自模块里 registerJob。
 */
import { t as i18nT } from '../../../i18n';
import { accountName, hub } from '../shared';
import { runMonitor } from '../monitorRunner';
import { accArg, checkLoginOnce } from '../accountRunner';
import { profilesSupported, sweepReadTabs } from '../pageIo';
import { registerJob } from './scheduler';
import { resultError } from './taskRunner';

registerJob({
  id: 'core.monitor',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '到点的主页 / 关键词监控（一次一条）',
  everyMs: 5 * 60_000,
  firstDelayMs: 20_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b || b.quietNow) return;
    const due = await hub<string[]>('monitor.due');
    const id = due[0];
    const m = id ? b.monitors.find((x) => x.id === id) : undefined;
    if (!m) return;
    await ctx.runTask({ type: 'monitor.run', title: i18nT('定时监控：{p0}', { p0: m.query }), platform: m.platform, ...(m.accountId ? { accountId: m.accountId } : {}), trigger: 'schedule', ref: m.id, estimateSec: 40, page: m.kind === 'keyword' ? 'collect' : 'monitor' }, async (t) => {
      t.stage(i18nT('读取页面'));
      const r = await runMonitor(b, m.id, 'schedule');
      // 没跑成（闸门没放行）也要让队列知道：带着错误码抛出，记成「已跳过」而不是「完成」
      if (!r.ok) throw resultError(r.message, r.code);
    }).catch(() => {});
    await ctx.reload();
  },
});

registerJob({
  id: 'core.patrol',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '登录态巡检（一次一个平台）',
  everyMs: 10 * 60_000,
  firstDelayMs: 60_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b || b.quietNow) return;
    // 返回账号 id（默认账号 = 平台 id）；同平台后加的账号在宿主不支持独立档案时跳过（打不开它的页面）
    const due = await hub<string[]>('patrol.due');
    const multi = await profilesSupported();
    const id = due.find((x) => !(b.risk[x]?.level > 0) && (multi || !!b.platforms.find((p) => p.id === x)));
    const acc = id ? b.accounts[id] : undefined;
    const p = acc ? b.platforms.find((x) => x.id === acc.platform) : undefined;
    if (!p || !id) return;
    await ctx.runTask({ type: 'login.check', title: i18nT('登录态巡检：{p0}', { p0: accountName(b, id) }), platform: p.id, ...accArg(p.id, id), trigger: 'patrol', estimateSec: 20, page: 'accounts' }, async (t) => {
      t.stage(i18nT('读取页面'));
      await checkLoginOnce(p, { accountId: id });
    }).catch(() => {});
    await ctx.reload();
  },
});

registerJob({
  id: 'core.tabs',
  // i18n-ignore：词典键，任务队列里经 $t() 显示
  label: '空闲回收：关掉读完 5 分钟没再用的平台标签',
  everyMs: 2 * 60_000,
  firstDelayMs: 5 * 60_000,
  async run(ctx) {
    const b = ctx.boot();
    if (!b?.settings.closeTabsAfterRead) return;
    await sweepReadTabs(5 * 60_000);
  },
});
