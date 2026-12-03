/**
 * 发布区 · 定时准备（N04 / N09）：每分钟看一次有没有到点的平台，到点就打开发布页、放入能放的东西，然后提醒你来点发布。
 *
 * 风控冷却中的平台不碰（主进程闸门，原因写进排期，下一轮再看）；发布不受夜间休眠限制（你定的时间就是你要的时间）。
 * 内容重复 / 页面被占 不会自动重发：重复的标未完成并提醒你，被占的留在排期等那一页处理完。
 */
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { DueItem } from '../../../../main/services/creatorHub/publish/store';
import { registerJob } from '../console/scheduler';
import { accountName, hub } from '../shared';
import { prepareAndRecord } from './flow';

/** 一次最多处理几条发布（每条可能要开几个平台的页面，别一次开一屏） */
const MAX_POSTS_PER_TICK = 2;

registerJob({
  id: 'publish.due',
  label: i18nT('定时发布'),
  everyMs: 60_000,
  firstDelayMs: 20_000,
  async run(ctx) {
    const boot = ctx.boot();
    if (!boot) return;
    const due = await hub<DueItem[]>('pub.due');
    if (!due.length) return;
    // 行 key：平台 id（默认账号）或同平台后加账号的 id（矩阵多号错峰：每个账号各一行）
    const byPost = new Map<string, { title: string; platforms: string[] }>();
    for (const d of due) {
      const g = byPost.get(d.id) || { title: d.title, platforms: [] };
      g.platforms.push(d.accountId || d.platform);
      byPost.set(d.id, g);
    }
    let n = 0;
    for (const [id, g] of byPost) {
      if (n >= MAX_POSTS_PER_TICK) break;
      n += 1;
      try {
        await ctx.runTask({
          type: 'publish',
          title: i18nT('定时发布：{p0}（{p1}）', { p0: g.title || i18nT('未命名'), p1: g.platforms.map((k) => accountName(boot, k)).join(' / ') }),
          platform: g.platforms.length === 1 ? ((boot.accounts[g.platforms[0]]?.platform || g.platforms[0]) as CreatorPlatformId) : undefined,
          trigger: 'schedule',
          ref: id,
          page: 'publish',
          estimateSec: 45 * g.platforms.length,
        }, async (t) => {
          t.stage(i18nT('检查能不能准备'));
          const out = await prepareAndRecord(id, g.platforms, { boot, trigger: 'schedule', stage: (s) => t.stage(s) });
          const ready = out.results.filter((r) => r.state === 'handback').length;
          t.stage(i18nT('已准备 {n} 个平台，等你点发布', { n: ready }), 1);
          return out;
        });
      } catch { /* 原因已写进任务队列与排期 */ }
    }
    await ctx.reload();
  },
});
