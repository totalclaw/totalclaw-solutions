<template>
  <section class="ch-page" data-test="overview">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" @click="hub.go('accounts', { action: 'checkAll' })"><i class="ri-shield-user-line"></i>{{ $t('检测全部登录态') }}</button>
      <button type="button" class="ch-btn sm pri" @click="hub.go('publish')"><i class="ri-send-plane-line"></i>{{ $t('新建发布') }}</button>
    </Teleport>

    <!-- B01 告警胶囊：点了直达对应页面 -->
    <div class="ch-alerts" data-test="alerts">
      <button v-for="a in alerts" :key="a.key" type="button" class="ch-alert" :class="{ warn: a.warn }" :data-alert="a.key" @click="hub.go(a.page, a.query)">
        <i :class="a.icon"></i>{{ a.label }}<strong>{{ a.n }}</strong>
      </button>
      <span v-if="!alerts.length" class="ch-alert calm"><i class="ri-checkbox-circle-line"></i>{{ $t('目前没有需要处理的事') }}</span>
    </div>

    <div class="ch-kpis">
      <div class="ch-kpi"><small><i class="ri-user-follow-line"></i>{{ $t('已登录平台') }}</small><strong>{{ logged }} / {{ scopePlatforms.length }}</strong><em>{{ $t('风控中 {n} 个', { n: riskCount }) }}</em></div>
      <div class="ch-kpi">
        <small><i class="ri-group-line"></i>{{ $t('粉丝合计') }}</small>
        <strong>{{ fmtNum(followersTotal) }}</strong>
        <em :class="followers7 === null ? '' : followers7 >= 0 ? 'up' : 'down'">{{ followers7 === null ? $t('近 7 天净增：读两次资料后才有') : $t('近 7 天净增 {n}', { n: signed(followers7) }) }}</em>
      </div>
      <div class="ch-kpi"><small><i class="ri-film-line"></i>{{ $t('本账号作品') }}</small><strong>{{ fmtNum(worksCount) }}</strong><em>{{ $t('播放合计 {n}', { n: fmtNum(playsTotal) }) }}</em></div>
      <div class="ch-kpi"><small><i class="ri-chat-3-line"></i>{{ $t('待回复评论') }}</small><strong>{{ counts.pendingComments }}</strong><em>{{ $t('待你发出 {n}', { n: counts.approvedComments }) }}</em></div>
      <div class="ch-kpi"><small><i class="ri-inbox-archive-line"></i>{{ $t('今日入库') }}</small><strong>{{ today.captured + today.comments }}</strong><em>{{ $t('新内容 {a} · 新评论 {b}', { a: today.captured, b: today.comments }) }}</em></div>
      <div class="ch-kpi"><small><i class="ri-list-check-2"></i>{{ $t('任务') }}</small><strong>{{ liveTasks }}</strong><em>{{ $t('24 小时内失败 {n}', { n: counts.tasksFailed }) }}</em></div>
    </div>

    <div class="ch-cols">
      <!-- B05 近 7 天趋势 -->
      <div class="ch-card" data-test="trend">
        <h3><i class="ri-line-chart-line"></i>{{ $t('近 7 天采集 / 发布趋势') }}<small>{{ hub.platform.value === 'all' ? $t('全部平台') : platformName(hub.platform.value) }}</small></h3>
        <MiniChart :labels="trend.labels" :series="trend.series" :aria-label="$t('近 7 天采集 / 发布趋势')" />
      </div>
      <!-- 快捷操作 -->
      <div class="ch-card">
        <h3><i class="ri-flashlight-line"></i>{{ $t('快捷操作') }}</h3>
        <div class="ch-quick">
          <button v-for="q in quick" :key="q.label" type="button" class="ch-btn" @click="hub.go(q.page, q.query)"><i :class="q.icon"></i>{{ q.label }}</button>
        </div>
        <!-- B04 发布排期 -->
        <h3 class="sub"><i class="ri-calendar-schedule-line"></i>{{ $t('发布排期') }}</h3>
        <ul v-if="schedule.length" class="ch-list">
          <li v-for="s in schedule" :key="s.id">
            <small>{{ fmtTime(s.at) }}</small>
            <strong class="grow ellipsis">{{ s.title }}</strong>
            <span v-for="p in s.platforms" :key="p" class="ch-chip">{{ platformName(p) }}</span>
          </li>
        </ul>
        <p v-else class="ch-empty">{{ $t('今天没有排期的发布') }}</p>
        <p v-if="publishRunning || publishReview" class="ch-muted">{{ $t('发布中 {a} · 待你核对结果 {b}', { a: publishRunning, b: publishReview }) }}</p>
      </div>
    </div>

    <!-- B02 平台态势矩阵 -->
    <div class="ch-card" data-test="platform-matrix">
      <h3>
        <i class="ri-layout-grid-line"></i>{{ $t('平台态势') }}
        <!-- 同一平台有多个账号时才有：按平台 = 各账号合计（原来的样子），按账号 = 每个账号一张卡 -->
        <span v-if="canSplit" class="ch-seg ch-by" role="group" :aria-label="$t('查看方式')" data-test="matrix-by">
          <button type="button" :class="{ on: by === 'platform' }" :aria-pressed="by === 'platform'" data-test="matrix-by-platform" @click="setBy('platform')">{{ $t('按平台') }}</button>
          <button type="button" :class="{ on: by === 'account' }" :aria-pressed="by === 'account'" data-test="matrix-by-account" @click="setBy('account')">{{ $t('按账号') }}</button>
        </span>
        <label class="ch-check small"><input v-model="hideEmpty" type="checkbox" />{{ $t('收起没有数据的平台') }}</label>
      </h3>
      <div class="ch-grid">
        <button v-for="p in cards" :key="p.key" type="button" class="ch-pstat" :data-platform="p.id" :data-account="p.accountId || undefined" @click="hub.setPlatform(p.id)">
          <header>
            <span class="ch-dot" :class="p.dot"></span>
            <strong>{{ p.title }}</strong>
            <small v-if="p.accounts > 1" class="ch-muted">{{ $t('{n} 个账号', { n: p.accounts }) }}</small>
            <span class="ch-chip" :class="p.status">{{ p.statusText }}</span>
          </header>
          <dl>
            <div><dt>{{ $t('粉丝') }}</dt><dd>{{ fmtNum(p.followers) }}<em v-if="p.delta !== null" :class="p.delta >= 0 ? 'up' : 'down'">{{ signed(p.delta) }}</em></dd></div>
            <div><dt>{{ $t('作品') }}</dt><dd>{{ p.works }}</dd></div>
            <div><dt>{{ $t('监控') }}</dt><dd>{{ p.monitors }}</dd></div>
            <div><dt>{{ $t('今日入库') }}</dt><dd>{{ p.today }}</dd></div>
          </dl>
          <p v-if="p.risk" class="ch-pnote ch-perr">{{ p.risk }}</p>
        </button>
      </div>
      <p v-if="!cards.length" class="ch-empty">{{ $t('还没有任何平台的数据：先去「平台账号」登录你的账号') }}</p>
    </div>

    <!-- B03 近期捕获画廊 -->
    <div class="ch-card" data-test="recent-captures">
      <h3><i class="ri-gallery-line"></i>{{ $t('近期捕获') }}<small>{{ $t('主页监控与关键词采集里最近 3 天新出现、点赞较高的内容') }}</small></h3>
      <div v-if="captures.length" class="ch-capgrid">
        <a v-for="c in captures" :key="c.key" class="ch-cap" :href="c.url || undefined" @click.prevent="c.url && openForUser('embedded', c.platform, c.url)">
          <span class="ch-chip">{{ platformName(c.platform) }}</span>
          <strong>{{ c.title }}</strong>
          <small>{{ c.author || '' }}<template v-if="c.metric"> · {{ c.metric }}</template></small>
          <small>{{ fmtTime(c.at) }} · {{ c.source === 'collect' ? $t('关键词采集') : $t('主页监控') }}</small>
        </a>
      </div>
      <p v-else class="ch-empty">{{ $t('最近没有新捕获的内容') }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
/** 工作概览（B01–B06）：先处理这些 → 指标 → 趋势 → 平台态势 → 近期捕获。全部来自本机已存数据，不估算。 */
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { accountStat, alertCounts, dailySeries, followerDelta, localDay } from '../../../../shared/creatorHub/stats';
import { useHub, type PageId } from '../console/hubContext';
import MiniChart from '../console/MiniChart.vue';
import { accountName, fmtNum, fmtTime, platformAccounts, platformName } from '../shared';
import { openForUser } from '../pageIo';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const scope = computed(() => hub.platform.value);
const now = Date.now();
const hideEmpty = ref(true);

const scopePlatforms = computed(() => b.value.platforms.filter((p) => scope.value === 'all' || p.id === scope.value));
const counts = computed(() => alertCounts(b.value, b.value.settings.zeroPlayHours || 24, Date.now(), scope.value));
/** 某平台全部账号的 id（同平台多账号：概览按平台汇总各账号） */
const accIds = (p: CreatorPlatformId): string[] => platformAccounts(b.value, p).map((a) => a.id || p);
/** 视角内全部账号的 id */
const scopeAccIds = computed(() => scopePlatforms.value.flatMap((p) => accIds(p.id)));
const logged = computed(() => scopePlatforms.value.filter((p) => accIds(p.id).some((id) => b.value.accounts[id]?.status === 'logged_in')).length);
const riskCount = computed(() => scopeAccIds.value.filter((id) => (b.value.risk[id]?.level || 0) > 0).length);
const followersTotal = computed(() => {
  let any = false;
  let n = 0;
  for (const id of scopeAccIds.value) {
    const f = b.value.profiles[id]?.metrics.followers;
    if (typeof f === 'number') { any = true; n += f; }
  }
  return any ? n : null;
});
const followers7 = computed(() => {
  let any = false;
  let n = 0;
  for (const id of scopeAccIds.value) {
    const d = followerDelta(b.value.followerSnapshots, id, 7, now);
    if (d !== null) { any = true; n += d; }
  }
  return any ? n : null;
});
const worksCount = computed(() => scopeAccIds.value.reduce((n, id) => n + (b.value.works[id]?.items.length || 0), 0));
const playsTotal = computed(() => {
  let any = false;
  let n = 0;
  for (const id of scopeAccIds.value) for (const w of b.value.works[id]?.items || []) if (typeof w.metrics.plays === 'number') { any = true; n += w.metrics.plays; }
  return any ? n : null;
});
const today = computed(() => dailySeries(b.value, 1, Date.now(), scope.value)[0]);
const liveTasks = computed(() => b.value.tasks.filter((t) => (scope.value === 'all' || t.platform === scope.value) && ['running', 'queued', 'waiting'].includes(t.state)).length);

function signed(n: number): string {
  return n > 0 ? `+${fmtNum(n)}` : n < 0 ? `-${fmtNum(-n)}` : '0';
}

interface AlertChip { key: string; label: string; n: number; icon: string; page: PageId; query?: Record<string, string>; warn: boolean }
const alerts = computed<AlertChip[]>(() => {
  const c = counts.value;
  const ext = b.value.ext || {};
  const list: AlertChip[] = [
    { key: 'login', label: i18nT('登录失效'), n: c.loginInvalid, icon: 'ri-user-unfollow-line', page: 'accounts', query: { filter: 'logged_out' }, warn: true },
    { key: 'risk', label: i18nT('风控冷却'), n: c.riskCooling, icon: 'ri-timer-flash-line', page: 'risk', warn: true },
    { key: 'riskManual', label: i18nT('等你解除风控'), n: c.riskManual, icon: 'ri-shield-flash-line', page: 'risk', warn: true },
    { key: 'dm', label: i18nT('未读私信'), n: ext.dm?.unread || 0, icon: 'ri-mail-unread-line', page: 'dm', warn: true },
    { key: 'comments', label: i18nT('待回复评论'), n: c.pendingComments, icon: 'ri-chat-3-line', page: 'comments', warn: false },
    { key: 'approved', label: i18nT('回复待你发出'), n: c.approvedComments, icon: 'ri-send-plane-2-line', page: 'comments', warn: false },
    { key: 'failed', label: i18nT('失败任务'), n: c.tasksFailed, icon: 'ri-error-warning-line', page: 'queue', query: { state: 'failed' }, warn: true },
    { key: 'review', label: i18nT('待核对发布'), n: c.publishReview + (ext.publish?.review || 0), icon: 'ri-question-answer-line', page: 'publish', warn: true },
    { key: 'zeroPlay', label: i18nT('0 播放作品'), n: c.zeroPlay, icon: 'ri-eye-off-line', page: 'works', query: { tab: 'health' }, warn: true },
    { key: 'badStatus', label: i18nT('异常状态作品'), n: c.badStatus, icon: 'ri-alert-line', page: 'works', query: { tab: 'health' }, warn: true },
    { key: 'monitorPaused', label: i18nT('暂停的监控'), n: c.monitorsPaused, icon: 'ri-pause-circle-line', page: 'monitor', warn: false },
    { key: 'waiting', label: i18nT('等待中的任务'), n: c.tasksWaiting, icon: 'ri-hourglass-line', page: 'queue', query: { state: 'waiting' }, warn: false },
  ];
  return list.filter((a) => a.n > 0);
});

const trend = computed(() => {
  const s = dailySeries(b.value, 7, Date.now(), scope.value);
  return {
    labels: s.map((d) => d.date.slice(5)),
    series: [
      { name: i18nT('监控新内容'), color: '#6366f1', values: s.map((d) => d.captured) },
      { name: i18nT('新评论'), color: '#10b981', values: s.map((d) => d.comments) },
      { name: i18nT('发布（平台次）'), color: '#f59e0b', values: s.map((d) => d.published) },
      { name: i18nT('保存作品'), color: '#ec4899', values: s.map((d) => d.downloads) },
    ],
  };
});

const quick = computed(() => [
  { label: i18nT('读本账号作品'), icon: 'ri-film-line', page: 'works' as PageId, query: { action: 'read' } },
  { label: i18nT('读评论'), icon: 'ri-chat-download-line', page: 'comments' as PageId },
  { label: i18nT('关键词采集'), icon: 'ri-search-eye-line', page: 'collect' as PageId },
  { label: i18nT('提文案'), icon: 'ri-file-text-line', page: 'transcripts' as PageId },
  { label: i18nT('视频二创'), icon: 'ri-scissors-cut-line', page: 'remix' as PageId },
  { label: i18nT('导出报表'), icon: 'ri-file-excel-2-line', page: 'reports' as PageId },
]);

const schedule = computed(() => {
  const day = localDay(Date.now());
  return (b.value.ext?.publish?.scheduled || [])
    .filter((s) => localDay(s.at) === day && (scope.value === 'all' || s.platforms.includes(scope.value)))
    .sort((x, y) => x.at - y.at)
    .slice(0, 8);
});
const publishRunning = computed(() => b.value.ext?.publish?.running || 0);
const publishReview = computed(() => b.value.ext?.publish?.review || 0);

const matrix = computed(() => {
  const t = Date.now();
  const day = localDay(t);
  return scopePlatforms.value.map((p) => {
    // 同一平台多个账号：登录看任一个、风控看任一个、粉丝 / 作品 / 净增按账号加总
    const ids = accIds(p.id);
    const accs = ids.map((id) => b.value.accounts[id]).filter(Boolean);
    const risks = ids.map((id) => b.value.risk[id]).filter((r) => r && r.level > 0);
    const risk = risks.find((r) => r!.needsManual) || risks.sort((x, y) => (y!.cooldownUntil || 0) - (x!.cooldownUntil || 0))[0];
    const sum = (vals: Array<number | null | undefined>): number | null => (vals.some((v) => typeof v === 'number') ? vals.reduce<number>((n, v) => n + (typeof v === 'number' ? v : 0), 0) : null);
    const followers = sum(ids.map((id) => b.value.profiles[id]?.metrics.followers));
    const todayN = b.value.monitors.filter((m) => m.platform === p.id).reduce((n, m) => n + m.runs.filter((r) => localDay(r.at) === day).reduce((k, r) => k + r.newCount, 0), 0)
      + b.value.comments.filter((c) => c.platform === p.id && localDay(c.fetchedAt) === day).length;
    const status = accs.some((a) => a!.status === 'logged_in') ? 'logged_in' : accs.some((a) => a!.status === 'logged_out') ? 'logged_out' : 'unknown';
    const works = ids.reduce((n, id) => n + (b.value.works[id]?.items.length || 0), 0);
    return {
      key: p.id as string,
      id: p.id as CreatorPlatformId,
      accountId: '',
      title: platformName(p.id),
      accounts: ids.length,
      status,
      statusText: status === 'logged_in' ? i18nT('已登录') : status === 'logged_out' ? i18nT('未登录') : i18nT('未检测'),
      dot: risk ? 'risk' : status,
      followers,
      delta: sum(ids.map((id) => followerDelta(b.value.followerSnapshots, id, 7, t))),
      works,
      monitors: b.value.monitors.filter((m) => m.platform === p.id && !m.pausedReason).length,
      today: todayN,
      risk: risk ? (risk.needsManual ? i18nT('风控：等你解除') : i18nT('风控冷却到 {t}', { t: fmtTime(risk.cooldownUntil) })) : '',
      empty: status !== 'logged_in' && !works && followers === null && !b.value.monitors.some((m) => m.platform === p.id),
    };
  }).filter((p) => !hideEmpty.value || scope.value !== 'all' || !p.empty);
});

/**
 * 「平台态势」怎么看：按平台（各账号合计）/ 按账号（每个账号一张卡）。选择记在本机，下次进来还是它。
 * 没有哪个平台有多个账号时两种看法一样，不出切换。
 */
const BY_KEY = 'creator-hub.overview.matrixBy';
function loadBy(): 'platform' | 'account' {
  try { return localStorage.getItem(BY_KEY) === 'account' ? 'account' : 'platform'; } catch { return 'platform'; }
}
const by = ref<'platform' | 'account'>(loadBy());
function setBy(v: 'platform' | 'account'): void {
  by.value = v;
  try { localStorage.setItem(BY_KEY, v); } catch { /* 记不住就只管这一次 */ }
}
const canSplit = computed(() => scopePlatforms.value.some((p) => accIds(p.id).length > 1));

/** 卡片：按平台就是 matrix；按账号把每个平台拆成它的各个账号（平台整体被「收起没有数据的平台」收掉的不拆） */
const cards = computed(() => {
  if (by.value !== 'account' || !canSplit.value) return matrix.value;
  const t = Date.now();
  return matrix.value.flatMap((p) => accIds(p.id).map((id) => {
    const s = accountStat(b.value, p.id, id, t);
    return {
      key: `${p.id}:${id}`,
      id: p.id,
      accountId: id,
      title: accountName(b.value, id),
      accounts: 1,
      status: s.status,
      statusText: s.status === 'logged_in' ? i18nT('已登录') : s.status === 'logged_out' ? i18nT('未登录') : i18nT('未检测'),
      dot: s.risk ? 'risk' : s.status,
      followers: s.followers,
      delta: s.delta,
      works: s.works,
      monitors: s.monitors,
      today: s.today,
      risk: s.risk ? (s.risk.needsManual ? i18nT('风控：等你解除') : i18nT('风控冷却到 {t}', { t: fmtTime(s.risk.cooldownUntil) })) : '',
      empty: false,
    };
  }));
});

/** 页面上的数字原文（1.2万 / 3.4w / 12K / 1,234）→ 数值，用于排序；解析不了按 0 */
function metricValue(raw?: string): number {
  const m = /([\d.,]+)\s*(万|w|千|k|m|亿)?/i.exec(String(raw || ''));
  if (!m) return 0;
  const n = Number(m[1].replace(/,/g, ''));
  const u = (m[2] || '').toLowerCase();
  const mul = u === '万' || u === 'w' ? 1e4 : u === '千' || u === 'k' ? 1e3 : u === 'm' ? 1e6 : u === '亿' ? 1e8 : 1;
  return Number.isFinite(n) ? n * mul : 0;
}

const captures = computed(() => {
  const since = Date.now() - 3 * 24 * 3_600_000;
  const list: Array<{ key: string; platform: CreatorPlatformId; title: string; author?: string; metric?: string; url?: string; at: number; source: 'collect' | 'monitor' }> = [];
  for (const m of b.value.monitors) {
    if (scope.value !== 'all' && m.platform !== scope.value) continue;
    for (const r of m.runs) {
      if (r.at < since) continue;
      for (const it of r.items) if (it.isNew) list.push({ key: `m:${m.id}:${it.key}`, platform: m.platform, title: it.title, author: it.author, metric: it.metric, url: it.url, at: r.at, source: 'monitor' });
    }
  }
  for (const c of b.value.ext?.collect?.recent || []) {
    if (c.at < since || (scope.value !== 'all' && c.platform !== scope.value)) continue;
    list.push({ key: `c:${c.platform}:${c.title}:${c.at}`, ...c });
  }
  const seen = new Set<string>();
  return list
    .sort((x, y) => metricValue(y.metric) - metricValue(x.metric) || y.at - x.at)
    .filter((x) => { const k = `${x.platform}:${x.url || x.title}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 12);
});
</script>

<style scoped>
.ch-quick { display: flex; flex-wrap: wrap; gap: 8px; }
h3.sub { margin: 6px 0 0; font-size: 13.5px; display: flex; align-items: center; gap: 6px; }
.ch-check.small { margin-inline-start: auto; font-size: 12px; font-weight: 400; color: var(--color-text-secondary); }
.ch-by { margin-inline-start: 6px; font-weight: 400; }
.ch-pstat header strong { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-pstat { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 10px 12px; background: var(--color-bg-card); display: grid; gap: 8px; text-align: start; font: inherit; color: inherit; cursor: pointer; }
.ch-pstat:hover { border-color: var(--color-brand); }
.ch-pstat header { display: flex; align-items: center; gap: 8px; }
.ch-pstat header strong { flex: 1; }
.ch-pstat dl { margin: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.ch-pstat dt { font-size: 11px; color: var(--color-text-secondary); }
.ch-pstat dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; font-size: 14px; }
.ch-pstat dd em { font-style: normal; font-size: 11px; margin-inline-start: 4px; font-weight: 500; }
.ch-pstat dd em.up { color: var(--color-success); }
.ch-pstat dd em.down { color: var(--color-danger); }
.ch-capgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 10px; }
.ch-cap { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 10px; display: grid; gap: 4px; color: inherit; text-decoration: none; background: var(--color-bg-card); }
.ch-cap:hover { border-color: var(--color-brand); }
.ch-cap strong { font-size: 13px; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ch-cap small { color: var(--color-text-secondary); font-size: 11.5px; }
.ch-cap .ch-chip { justify-self: start; }
</style>
