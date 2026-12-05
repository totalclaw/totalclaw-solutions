<template>
  <section class="ch-page" data-test="ch-works">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm pri" :disabled="!!reading || !readable.length" data-test="ch-works-read" @click="readAll()">
        <i :class="reading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ hub.platform.value === 'all' ? $t('读全部已登录平台') : $t('读本账号作品') }}
      </button>
      <button type="button" class="ch-btn sm" @click="exportCsv"><i class="ri-file-download-line"></i>{{ $t('导出 CSV') }}</button>
      <button type="button" class="ch-btn sm ghost" @click="hub.go('reports')"><i class="ri-file-excel-2-line"></i>{{ $t('Excel 报表') }}</button>
    </Teleport>

    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n">{{ t.n }}</small></button>
    </nav>

    <p v-if="reading" class="ch-msg" role="status"><i class="ri-loader-4-line spin"></i> {{ reading }}</p>
    <p v-if="message" class="ch-msg" :class="{ bad: messageLevel === 'bad', warn: messageLevel === 'warn' }" role="status" data-test="ch-works-msg">{{ message }}</p>

    <!-- J01 J06 作品墙 -->
    <template v-if="tab === 'list'">
      <div class="ch-row ch-toolbar">
        <input v-model="q" class="ch-in search" :placeholder="$t('搜索标题')" data-test="ch-works-search" />
        <div class="ch-seg">
          <button v-for="f in healthFilters" :key="f.id" type="button" :class="{ on: health === f.id }" :data-filter="f.id" @click="health = f.id">{{ f.label }}<small>{{ f.n }}</small></button>
        </div>
        <select v-model="sortKey" class="ch-in narrow" :aria-label="$t('排序')">
          <option value="order">{{ $t('页面顺序') }}</option>
          <option v-for="k in metricKeys" :key="k" :value="k">{{ $t('按{p0}', { p0: metricLabel(k) }) }}</option>
        </select>
        <span class="ch-muted">{{ $t('共 {n} 条', { n: rows.length }) }}</span>
      </div>
      <div v-for="s in sources" :key="s.id" class="ch-srcline">
        <span class="ch-chip">{{ accountName(b, s.id) }}</span>
        <span>{{ $t('{n} 条，读了 {k} 屏 · {t}', { n: s.count, k: s.screens, t: fmtTime(s.at) }) }}</span>
        <span v-if="s.dropped" class="warn">{{ $t('丢弃 {n} 条对不上原文的', { n: s.dropped }) }}</span>
        <span v-if="s.unverified" class="warn">{{ $t('{n} 个数字未核实（不计入合计）', { n: s.unverified }) }}</span>
      </div>
      <div class="ch-table-wrap">
        <table class="ch-table compact" data-test="ch-works-table">
          <thead>
            <tr>
              <th>{{ $t('平台') }}</th><th>{{ $t('标题') }}</th><th>{{ $t('发布时间') }}</th>
              <th v-for="k in metricKeys" :key="k">{{ metricLabel(k) }}</th>
              <th>{{ $t('状态') }}</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="w in paged" :key="`${w.accountId || w.platform}:${w.id}`" :class="{ bad: issueOf(w) }" :data-work="w.id" :data-account="w.accountId || w.platform">
              <td><span class="ch-chip">{{ accountName(b, w.accountId || w.platform) }}</span></td>
              <td class="title">{{ w.title }}</td>
              <td>{{ w.publishedAt || '—' }}</td>
              <td v-for="k in metricKeys" :key="k" :class="{ unv: w.unverified.includes(k) }" :title="w.unverified.includes(k) ? $t('页面上找不到这个数字，没有采用') : w.raw[k] || ''">
                {{ w.unverified.includes(k) ? $t('未核实') : fmtNum(w.metrics[k]) }}
              </td>
              <td><span v-if="w.status" class="ch-chip" :class="issueOf(w) ? 'failed' : ''">{{ w.status }}</span><span v-else-if="issueOf(w) === 'zero_play'" class="ch-chip failed">{{ $t('0 播放') }}</span></td>
              <td class="ops">
                <button v-if="w.url" type="button" class="ch-btn xs" @click="openWork(w.platform, w.url, w.accountId)">{{ $t('打开') }}</button>
                <button v-if="w.url && w.platform === 'rednote'" type="button" class="ch-btn xs" :title="$t('在笔记页右上角「…」里由你切换公开 / 仅自己可见或删除')" @click="manageNote(w.url)">{{ $t('管理') }}</button>
                <button v-if="w.url && def(w.platform)?.download === 'direct'" type="button" class="ch-btn xs" :disabled="!!downloading" @click="download(w.platform, w.id, w.url, w.accountId)">
                  <i :class="downloading === w.id ? 'ri-loader-4-line spin' : 'ri-download-2-line'"></i>{{ $t('保存') }}
                </button>
                <button type="button" class="ch-btn xs ghost" @click="hub.go('comments', { platform: w.platform, title: w.title })">{{ $t('评论') }}</button>
                <button type="button" class="ch-btn xs ghost" @click="hub.go('publish', { title: w.title, url: w.url, platform: w.platform })">{{ $t('转发') }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="rows.length > PAGE" class="ch-row">
        <button type="button" class="ch-btn xs" :disabled="pageNo === 0" @click="pageNo -= 1">{{ $t('上一页') }}</button>
        <span class="ch-muted">{{ pageNo + 1 }} / {{ pages }}</span>
        <button type="button" class="ch-btn xs" :disabled="pageNo + 1 >= pages" @click="pageNo += 1">{{ $t('下一页') }}</button>
      </div>
      <p v-if="!rows.length" class="ch-empty">{{ allWorks.length ? $t('没有符合筛选条件的作品') : $t('还没读过本账号作品：点右上角「读本账号作品」') }}</p>
      <p class="ch-muted">
        {{ $t('每次读 {n} 屏（在「设置」里改），每个平台最多保存 300 条；数字逐个回页面原文核对。保存视频只对作品页能直接播放的平台开放，保存的是页面本身播放的文件。', { n: b.settings.worksScreens || 3 }) }}
      </p>
    </template>

    <!-- J07 作品健康 -->
    <template v-else-if="tab === 'health'">
      <div class="ch-card">
        <h3><i class="ri-heart-pulse-line"></i>{{ $t('需要关注的作品') }}<small>{{ issues.length }}</small></h3>
        <div class="ch-row">
          <label class="ch-field inline"><span>{{ $t('发布满几小时仍 0 播放算异常') }}</span>
            <input v-model.number="zeroHours" type="number" min="1" max="168" class="ch-in tiny" @change="saveZeroHours" />
          </label>
          <span class="ch-muted">{{ $t('新出现的异常会按「通知」里的设置提醒你（事件：作品健康）') }}</span>
        </div>
        <ul class="ch-list">
          <li v-for="i in issues" :key="`${i.platform}:${i.workId}:${i.kind}`" data-test="ch-health-item">
            <span class="ch-chip">{{ platformName(i.platform) }}</span>
            <span class="ch-chip failed">{{ i.kind === 'zero_play' ? $t('0 播放') : i.detail }}</span>
            <strong class="grow ellipsis">{{ i.title }}</strong>
            <small v-if="i.kind === 'zero_play' && i.detail">{{ i.detail }}</small>
            <button v-if="i.url" type="button" class="ch-btn xs" @click="openWork(i.platform, i.url)">{{ $t('打开') }}</button>
          </li>
        </ul>
        <p v-if="!issues.length" class="ch-empty">{{ $t('没有发现 0 播放或状态异常的作品') }}</p>
      </div>
    </template>

    <!-- J03 J04 趋势 -->
    <template v-else-if="tab === 'trend'">
      <div class="ch-row ch-toolbar">
        <select v-model="trendPlatform" class="ch-in narrow" :aria-label="$t('账号')">
          <option v-for="p in trendPlatforms" :key="p" :value="p">{{ accountName(b, p) }}</option>
        </select>
        <div class="ch-seg">
          <button v-for="d in [30, 90, 180]" :key="d" type="button" :class="{ on: trendDays === d }" @click="trendDays = d">{{ $t('近 {n} 天', { n: d }) }}</button>
        </div>
      </div>
      <p v-if="!trendPlatform" class="ch-empty">{{ $t('还没有数据：读一次作品或刷新一次资料后就有') }}</p>
      <div v-else class="ch-cols">
        <div class="ch-card">
          <h3><i class="ri-user-follow-line"></i>{{ $t('粉丝') }}<small>{{ followerDeltaText }}</small></h3>
          <MiniChart :labels="trendLabels" :series="[{ name: $t('粉丝'), color: '#6366f1', values: followerValues }]" :aria-label="$t('粉丝')" />
          <p class="ch-muted">{{ $t('每天第一次刷新资料时记一条；没读的日子不画点，不补数。') }}</p>
        </div>
        <div class="ch-card">
          <h3><i class="ri-bar-chart-2-line"></i>{{ $t('作品合计') }}</h3>
          <MiniChart :labels="trendLabels" :series="worksSeries" :aria-label="$t('作品合计')" />
          <p class="ch-muted">{{ $t('每读一次作品按当天记一条合计（只算核实过的数字）。') }}</p>
        </div>
      </div>
    </template>

    <!-- J05 账号对比 -->
    <template v-else-if="tab === 'rank'">
      <div class="ch-row ch-toolbar">
        <div class="ch-seg">
          <button v-for="k in rankKeys" :key="k.id" type="button" :class="{ on: rankKey === k.id }" @click="rankKey = k.id">{{ k.label }}</button>
        </div>
      </div>
      <div class="ch-card">
        <MiniChart kind="bar" :labels="rankRows.map((r) => accountName(b, r.accountId))" :series="[{ name: rankKeys.find((k) => k.id === rankKey)!.label, color: '#6366f1', values: rankRows.map((r) => rankKey === 'works' ? r.works : r[rankKey]) }]" />
      </div>
      <div class="ch-table-wrap">
        <table class="ch-table compact" data-test="ch-rank">
          <thead><tr><th>#</th><th>{{ $t('平台') }}</th><th>{{ $t('备注') }}</th><th>{{ $t('粉丝') }}</th><th>{{ $t('作品') }}</th><th>{{ $t('播放') }}</th><th>{{ $t('点赞') }}</th><th>{{ $t('评论') }}</th><th>{{ $t('读取时间') }}</th></tr></thead>
          <tbody>
            <tr v-for="(r, i) in rankRows" :key="r.accountId" :data-account="r.accountId">
              <td>{{ i + 1 }}</td>
              <td>{{ accountName(b, r.accountId) }}</td>
              <td>{{ b.accountMeta[r.accountId]?.alias || '—' }}</td>
              <td>{{ fmtNum(r.followers) }}</td><td>{{ r.works }}</td><td>{{ fmtNum(r.plays) }}</td><td>{{ fmtNum(r.likes) }}</td><td>{{ fmtNum(r.comments) }}</td>
              <td>{{ fmtTime(r.fetchedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="ch-muted">{{ $t('每个账号一行（同一平台多个账号分开比）。没读到的数字显示「—」，排在最后，不按 0 算。') }}</p>
    </template>

    <!-- J08–J12 平台专属页 -->
    <template v-else>
      <div class="ch-grid wide">
        <article v-for="d in insightPages" :key="d.id" class="ch-card" :data-insight="d.id">
          <h3>
            <span class="ch-chip">{{ platformName(d.platform) }}</span>{{ $t(d.title) }}
            <small v-if="lastRead(d.id)">{{ fmtTime(lastRead(d.id)!.at) }}</small>
          </h3>
          <p class="ch-muted">{{ $t(d.hint) }}</p>
          <div class="ch-row">
            <button type="button" class="ch-btn sm" :disabled="insightBusy === d.id" @click="openInsight(d)"><i class="ri-external-link-line"></i>{{ $t('打开页面') }}</button>
            <button type="button" class="ch-btn sm pri" :disabled="insightBusy === d.id || statusOf(d.platform) !== 'logged_in'" :data-test="`ch-insight-read-${d.id}`" @click="readInsight(d)">
              <i :class="insightBusy === d.id ? 'ri-loader-4-line spin' : 'ri-file-search-line'"></i>{{ $t('读当前页面') }}
            </button>
            <button v-if="reads[d.id]?.length" type="button" class="ch-btn sm ghost" @click="clearInsight(d)">{{ $t('清空记录') }}</button>
          </div>
          <p v-if="statusOf(d.platform) !== 'logged_in'" class="ch-pnote">{{ $t('先在「平台账号」登录 {p0}', { p0: platformName(d.platform) }) }}</p>
          <template v-if="lastRead(d.id)">
            <p class="ch-pnote"><strong>{{ lastRead(d.id)!.pageTitle }}</strong><span v-if="lastRead(d.id)!.dropped" class="warn"> · {{ $t('丢弃 {n} 项对不上原文的', { n: lastRead(d.id)!.dropped }) }}</span></p>
            <dl v-if="d.kind === 'metrics'" class="ch-metrics">
              <div v-for="m in lastRead(d.id)!.metrics" :key="m.label"><dt>{{ m.label }}</dt><dd>{{ m.value }}</dd></div>
            </dl>
            <ul v-else class="ch-list">
              <li v-for="it in lastRead(d.id)!.items.slice(0, 30)" :key="it.title">
                <div class="grow">
                  <strong class="ellipsis">{{ it.title }}</strong>
                  <small v-if="it.subtitle || it.metric"> {{ [it.subtitle, it.metric].filter(Boolean).join(' · ') }}</small>
                  <small v-for="c in commentPreview(d.platform, it.title)" :key="c.id" class="cmt"><i class="ri-chat-1-line"></i> {{ $t('{p0}：{p1}', { p0: c.author, p1: c.text }) }}</small>
                </div>
                <span v-if="it.status" class="ch-chip">{{ it.status }}</span>
                <button v-if="it.url" type="button" class="ch-btn xs" @click="openWork(d.platform, it.url)">{{ $t('打开') }}</button>
              </li>
            </ul>
            <!-- J12 每次读取连起来的趋势 -->
            <div v-if="d.kind === 'metrics' && numericLabels(d.id).length && (reads[d.id]?.length || 0) > 1" class="ch-sub">
              <select v-model="trendLabel[d.id]" class="ch-in narrow">
                <option v-for="l in numericLabels(d.id)" :key="l" :value="l">{{ l }}</option>
              </select>
              <MiniChart :labels="reads[d.id].map((r) => fmtShort(r.at))" :series="[{ name: trendLabel[d.id] || numericLabels(d.id)[0], color: '#f59e0b', values: insightSeries(d.id) }]" :height="140" />
            </div>
          </template>
        </article>
      </div>
      <p v-if="!insightPages.length" class="ch-empty">{{ $t('当前平台没有专属数据页') }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 本账号作品（J01 J03–J12）：多屏读取作品列表 → 作品墙与健康 → 粉丝 / 合计趋势 → 账号对比 → 平台专属数据页。
 * 只读本人登录后能看到的后台 / 本人主页；数字回原文核对，对不上的不采用。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { METRIC_KEYS, type CreatorWork, type DownloadRecord, type MetricKey, type PlatformWorks } from '../../../../shared/creatorHub/types';
import { followerDelta, followerSeries, healthIssues, lastDays, ranking } from '../../../../shared/creatorHub/stats';
import { INSIGHT_PAGES, type InsightPageDef, type InsightRead } from '../../../../shared/creatorHub/insights';
import { inScope, TaskCancelled, useHub } from '../console/hubContext';
import { outcomeOf, worstOutcome, type ActionOutcome } from '../console/taskRunner';
import MiniChart from '../console/MiniChart.vue';
import { accountName, errorMessage, fmtNum, fmtTime, hub as call, loggedInAccounts, platformName } from '../shared';
import { accArg } from '../accountRunner';
import { apiPage, capturePage, contextFor, openForUser, readOptions, YOUTUBE_CONTEXT } from '../pageIo';
import type { ReadDiag } from '../../../../shared/creatorHub/readDiag';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const scope = computed(() => hub.platform.value);
const metricKeys = METRIC_KEYS;
const PAGE = 50;

type Tab = 'list' | 'health' | 'trend' | 'rank' | 'insights';
const tab = ref<Tab>('list');
const q = ref('');
const health = ref<'all' | 'issue' | 'zero_play' | 'status' | 'unverified'>('all');
const sortKey = ref<'order' | MetricKey>('order');
const pageNo = ref(0);
const reading = ref('');
const downloading = ref('');
const message = ref('');
/** ok = 做成了；warn = 被频率 / 风控 / 夜间休眠闸门拦下（这次没做，不是坏了）；bad = 出错 */
const messageLevel = ref<'ok' | 'warn' | 'bad'>('ok');
function say(text: string, level: boolean | 'warn' = false): void { message.value = text; messageLevel.value = level === 'warn' ? 'warn' : level ? 'bad' : 'ok'; }

const def = (id: string): CreatorPlatformDef | undefined => b.value.platforms.find((p) => p.id === id);
/** 平台登录状态：同平台多个账号时任一个登录了就算已登录 */
const statusOf = (id: string) => (loggedInAccounts(b.value, id as CreatorPlatformId).length ? 'logged_in' : b.value.accounts[id]?.status || 'unknown');
function metricLabel(k: MetricKey): string {
  return ({ plays: i18nT('播放'), likes: i18nT('点赞'), comments: i18nT('评论'), shares: i18nT('分享'), collects: i18nT('收藏') } as Record<MetricKey, string>)[k];
}

const allWorks = computed<CreatorWork[]>(() => Object.values(b.value.works as Record<string, PlatformWorks>)
  .filter((w) => inScope(scope.value, w.platform))
  .flatMap((w) => w.items));
const sources = computed(() => Object.values(b.value.works as Record<string, PlatformWorks>)
  .filter((w) => inScope(scope.value, w.platform))
  .map((w) => ({ id: w.accountId || w.platform, count: w.items.length, screens: (w as any).screens || 1, at: w.fetchedAt, dropped: w.dropped || 0, unverified: w.items.reduce((n, it) => n + it.unverified.length, 0) })));

const issues = computed(() => healthIssues(b.value.works, b.value.settings.zeroPlayHours || 24, Date.now()).filter((i) => inScope(scope.value, i.platform)));
const issueMap = computed(() => new Map(issues.value.map((i) => [`${i.platform}:${i.workId}`, i.kind])));
// 同一作品 id 只在同一账号内唯一；健康提醒按平台 + 作品 id 对上（跨账号同 id 的作品极少，按同一条显示）
const issueOf = (w: CreatorWork) => issueMap.value.get(`${w.platform}:${w.id}`) || '';

const healthFilters = computed(() => [
  { id: 'all' as const, label: i18nT('全部'), n: allWorks.value.length },
  { id: 'issue' as const, label: i18nT('需关注'), n: issues.value.length },
  { id: 'zero_play' as const, label: i18nT('0 播放'), n: issues.value.filter((i) => i.kind === 'zero_play').length },
  { id: 'status' as const, label: i18nT('状态异常'), n: issues.value.filter((i) => i.kind === 'status').length },
  { id: 'unverified' as const, label: i18nT('有未核实数字'), n: allWorks.value.filter((w) => w.unverified.length).length },
]);

const rows = computed(() => {
  const needle = q.value.trim().toLowerCase();
  let list = allWorks.value.filter((w) => {
    if (needle && !w.title.toLowerCase().includes(needle)) return false;
    const k = issueOf(w);
    switch (health.value) {
      case 'issue': return !!k;
      case 'zero_play': return k === 'zero_play';
      case 'status': return k === 'status';
      case 'unverified': return w.unverified.length > 0;
      default: return true;
    }
  });
  if (sortKey.value !== 'order') {
    const k = sortKey.value;
    list = [...list].sort((x, y) => (typeof y.metrics[k] === 'number' ? (y.metrics[k] as number) : -1) - (typeof x.metrics[k] === 'number' ? (x.metrics[k] as number) : -1));
  }
  return list;
});
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE)));
const paged = computed(() => rows.value.slice(pageNo.value * PAGE, (pageNo.value + 1) * PAGE));
watch([q, health, sortKey, scope], () => { pageNo.value = 0; });

const tabs = computed(() => [
  { id: 'list' as Tab, label: i18nT('作品墙'), n: allWorks.value.length },
  { id: 'health' as Tab, label: i18nT('作品健康'), n: issues.value.length },
  { id: 'trend' as Tab, label: i18nT('粉丝与数据趋势') },
  { id: 'rank' as Tab, label: i18nT('账号对比') },
  { id: 'insights' as Tab, label: i18nT('平台专属数据'), n: insightPages.value.length },
]);

// ── J01 多屏读取 ──
/** 视角内已登录的账号（同平台多个账号逐个读，各用各的标签与浏览器档案） */
const readable = computed(() => loggedInAccounts(b.value, scope.value).map((a) => ({ def: def(a.platform)!, accountId: a.id || a.platform })).filter((x) => !!x.def));

async function readOne(p: CreatorPlatformDef, accountId: string = p.id): Promise<string> {
  const acc = accArg(p.id, accountId);
  return hub.runTask({ type: 'works.read', title: i18nT('读本账号作品：{p0}', { p0: accountName(b.value, accountId) }), platform: p.id, ...acc, estimateSec: 40, page: 'works' }, async (t) => {
    const permit = await call<{ url: string; browser: 'embedded' | 'external' }>('read.begin', { platform: p.id, kind: 'works', ...acc });
    const screens = permit.browser === 'external' ? 1 : Math.max(1, Math.min(8, b.value.settings.worksScreens || 3));
    const batch = `b${Date.now().toString(36)}`;
    // 平台读法：列表字样 / 页面自己的数据接口（有接口的平台按页码翻，不滚屏）
    const ro = readOptions(p, 'works');
    let total = 0;
    let added = 0;
    let diag = '';
    for (let i = 0; i < screens; i += 1) {
      t.throwIfCancelled();
      t.stage(i18nT('读第 {a} / {b} 屏', { a: i + 1, b: screens }), i / screens);
      const page = await capturePage({
        browser: permit.browser,
        contextId: permit.browser === 'external' ? YOUTUBE_CONTEXT : contextFor(accountId),
        ...(i === 0 ? { url: permit.url } : {}),
        scrolls: i === 0 || ro.api ? 0 : 1,
        // 第 2 屏起列表早就出来了，不再等列表字样；有接口的按页码翻
        read: { ...ro, ...(i > 0 ? { ready: undefined, empty: undefined } : {}), ...(ro.api ? { api: apiPage(ro.api, i + 1) } : {}) },
      });
      const r = await call<{ works: PlatformWorks; added: number; newInBatch: number; readDiag?: ReadDiag }>('works.ingest', { platform: p.id, page, batch, screen: i, taskId: t.id, ...acc });
      total = r.works.items.length;
      added += r.added;
      if (i === 0 && r.readDiag) diag = r.readDiag.message;
      if (i > 0 && r.newInBatch === 0) break; // 到底了 / 没加载出新内容
      if (total >= 300) break;
    }
    // 一条都没读到：直接把读取诊断（停在哪一步、为什么）告诉人
    if (!total && diag) return `${i18nT('{p0}：{n} 条作品（新增 {k} 条）', { p0: accountName(b.value, accountId), n: total, k: added })}${i18nT('；')}${diag}`;
    return i18nT('{p0}：{n} 条作品（新增 {k} 条）', { p0: accountName(b.value, accountId), n: total, k: added });
  });
}

async function readAll(): Promise<void> {
  const list = readable.value;
  const done: string[] = [];
  // 每个平台的结果按动作本身判定（做成 / 被闸门拦下 / 出错），配色跟着它走，不看文案里有没有数字
  const outcomes: ActionOutcome[] = [];
  for (let i = 0; i < list.length; i += 1) {
    const who = accountName(b.value, list[i].accountId);
    reading.value = i18nT('正在读 {p0}（{a} / {b}）', { p0: who, a: i + 1, b: list.length });
    try {
      done.push(await readOne(list[i].def, list[i].accountId));
      outcomes.push('ok');
    } catch (e) {
      done.push(`${who}${i18nT('：')}${e instanceof TaskCancelled ? i18nT('已取消') : errorMessage(e)}`);
      outcomes.push(outcomeOf(e));
    }
    await hub.reload();
  }
  reading.value = '';
  const worst = worstOutcome(outcomes);
  say(done.join(i18nT('；')), worst === 'error' ? true : worst === 'blocked' ? 'warn' : false);
}

async function openWork(platform: CreatorPlatformId, url: string, accountId?: string): Promise<void> {
  const p = def(platform);
  if (!p) return;
  // 作品属于哪个账号就在哪个账号的标签里打开（它自己的登录）
  try { await openForUser(p.browser, p.id, url, p.browser === 'external' ? undefined : contextFor(accountId || p.id)); } catch (e) { say(errorMessage(e), true); }
}

async function manageNote(url: string): Promise<void> {
  await openWork('rednote', url);
  say(i18nT('已打开这篇笔记：在笔记页右上角「…」里由你切换公开 / 仅自己可见或删除'));
}

async function download(platform: CreatorPlatformId, workId: string, url: string, accountId?: string): Promise<void> {
  if (downloading.value) return;
  downloading.value = workId;
  const acc = accArg(platform, accountId);
  try {
    const rec = await hub.runTask({ type: 'download', title: i18nT('保存本账号作品'), platform, ...acc, estimateSec: 30, page: 'works' }, async (t) => {
      t.stage(i18nT('打开作品页'));
      // 用这个作品所属账号的标签与登录会话
      const page = await capturePage({ browser: 'embedded', contextId: contextFor(accountId || platform), url, waitVideo: true, timeoutMs: 20_000 });
      t.stage(i18nT('保存视频'), 0.5);
      return call<DownloadRecord>('download.work', { platform, workId, page, ...acc });
    });
    if (rec.state === 'done') say(i18nT('已保存到：{p0}', { p0: rec.path || '' }));
    else say(rec.error ? errorMessage(rec.error) : i18nT('没有保存'), true);
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    downloading.value = '';
    await hub.reload();
  }
}

async function exportCsv(): Promise<void> {
  try {
    const r = await call<{ path: string }>('works.export', { platform: scope.value === 'all' ? undefined : scope.value });
    say(i18nT('已导出：{p0}', { p0: r.path }));
    await call('file.reveal', { path: r.path });
  } catch (e) {
    say(errorMessage(e), true);
  }
}

// ── J07 ──
const zeroHours = ref(b.value.settings.zeroPlayHours || 24);
async function saveZeroHours(): Promise<void> {
  try {
    await call('settings.save', { zeroPlayHours: zeroHours.value });
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

// ── J03 J04 ──
const trendDays = ref(30);
/** 有趋势数据的账号（账号 id；默认账号 = 平台 id），按平台顺序 */
const trendPlatforms = computed(() => {
  const keys = new Set<string>([...b.value.snapshots.map((s) => s.accountId || s.platform), ...b.value.followerSnapshots.map((s) => s.accountId || s.platform)]);
  const order = (k: string) => b.value.platforms.findIndex((p) => p.id === (b.value.accounts[k]?.platform || k.split('-')[0]));
  return [...keys].filter((k) => inScope(scope.value, b.value.accounts[k]?.platform || k.split('-')[0])).sort((x, y) => order(x) - order(y) || x.localeCompare(y));
});
const trendPlatform = ref<string>('');
watch(trendPlatforms, (list) => { if (!list.includes(trendPlatform.value)) trendPlatform.value = list[0] || ''; }, { immediate: true });
const trendDates = computed(() => lastDays(trendDays.value, Date.now()));
const trendLabels = computed(() => trendDates.value.map((d) => d.slice(5)));
const followerValues = computed(() => (trendPlatform.value ? followerSeries(b.value.followerSnapshots, trendPlatform.value, trendDays.value, Date.now()).map((x) => x.followers) : []));
const followerDeltaText = computed(() => {
  if (!trendPlatform.value) return '';
  const d = followerDelta(b.value.followerSnapshots, trendPlatform.value, trendDays.value, Date.now());
  return d === null ? i18nT('净增：至少要两天的读数') : i18nT('{n} 天净增 {d}', { n: trendDays.value, d: d > 0 ? `+${fmtNum(d)}` : fmtNum(d) });
});
const worksSeries = computed(() => {
  const by = new Map(b.value.snapshots.filter((s) => (s.accountId || s.platform) === trendPlatform.value).map((s) => [s.date, s]));
  const pick = (k: 'plays' | 'likes' | 'comments' | 'count') => trendDates.value.map((d) => (by.has(d) ? by.get(d)![k] : null));
  return [
    { name: i18nT('播放'), color: '#6366f1', values: pick('plays') },
    { name: i18nT('点赞'), color: '#ec4899', values: pick('likes') },
    { name: i18nT('评论'), color: '#10b981', values: pick('comments') },
    { name: i18nT('作品数'), color: '#f59e0b', values: pick('count') },
  ];
});

// ── J05 ──
const rankKey = ref<'followers' | 'plays' | 'likes' | 'works'>('plays');
const rankKeys = computed(() => [
  { id: 'followers' as const, label: i18nT('粉丝') },
  { id: 'plays' as const, label: i18nT('播放') },
  { id: 'likes' as const, label: i18nT('点赞') },
  { id: 'works' as const, label: i18nT('作品数') },
]);
const rankRows = computed(() => ranking(b.value, rankKey.value).filter((r) => inScope(scope.value, r.platform)));

// ── J08–J12 ──
const insightPages = computed(() => INSIGHT_PAGES.filter((d) => inScope(scope.value, d.platform)));
const reads = ref<Record<string, InsightRead[]>>({});
const insightBusy = ref('');
const trendLabel = reactive<Record<string, string>>({});
const lastRead = (id: string): InsightRead | undefined => reads.value[id]?.[reads.value[id].length - 1];
function numericLabels(id: string): string[] {
  const set = new Set<string>();
  for (const r of reads.value[id] || []) for (const m of r.metrics) if (typeof m.num === 'number') set.add(m.label);
  return [...set];
}
function insightSeries(id: string): Array<number | null> {
  const label = trendLabel[id] || numericLabels(id)[0];
  return (reads.value[id] || []).map((r) => r.metrics.find((m) => m.label === label)?.num ?? null);
}
function fmtShort(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function commentPreview(platform: CreatorPlatformId, title: string) {
  const head = title.slice(0, 10);
  if (head.length < 2) return [];
  return b.value.comments.filter((c) => c.platform === platform && c.workTitle && (c.workTitle.includes(head) || title.includes(c.workTitle.slice(0, 10)))).slice(0, 2);
}

async function loadInsights(): Promise<void> {
  try {
    const r = await call<{ reads: Record<string, InsightRead[]> }>('insight.list');
    reads.value = r.reads || {};
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function openInsight(d: InsightPageDef): Promise<void> {
  try {
    const permit = await call<{ url: string; browser: 'embedded' | 'external' }>('insight.begin', { id: d.id });
    await openForUser(permit.browser, d.platform, permit.url);
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function readInsight(d: InsightPageDef): Promise<void> {
  const p = def(d.platform);
  if (!p) return;
  insightBusy.value = d.id;
  try {
    const r = await hub.runTask({ type: 'insight.read', title: i18nT('读取：{p0}', { p0: i18nT(d.title) }), platform: d.platform, estimateSec: 30, page: 'works' }, async (t) => {
      t.stage(i18nT('读取页面'));
      const page = await capturePage({ browser: p.browser, contextId: p.browser === 'external' ? YOUTUBE_CONTEXT : contextFor(p.id) });
      t.stage(i18nT('整理并核对'), 0.5);
      return call<InsightRead>('insight.ingest', { id: d.id, page });
    });
    say(i18nT('读到 {n} 项', { n: r.metrics.length + r.items.length }));
    await loadInsights();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    insightBusy.value = '';
    await hub.reload();
  }
}

async function clearInsight(d: InsightPageDef): Promise<void> {
  if (!(await hub.confirm(i18nT('清空「{p0}」的全部读取记录？', { p0: i18nT(d.title) }), { danger: true }))) return;
  await call('insight.remove', { id: d.id });
  await loadInsights();
}

onMounted(() => {
  const qy = hub.query.value;
  if (qy.tab && ['list', 'health', 'trend', 'rank', 'insights'].includes(qy.tab)) tab.value = qy.tab as Tab;
  if (qy.action === 'read' && readable.value.length) void readAll();
  void loadInsights();
});
</script>

<style scoped>
.ch-toolbar .search { width: 220px; }
.ch-in.narrow { width: auto; min-width: 120px; }
.ch-in.tiny { width: 80px; }
.ch-field.inline { display: inline-flex; align-items: center; gap: 8px; }
.ch-srcline { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; color: var(--color-text-secondary); }
.ch-srcline .warn, .warn { color: var(--color-warning); }
.ch-table tr.bad td.title { color: var(--color-danger); }
.ch-table td.unv { color: var(--color-warning); font-size: 11.5px; }
.ch-grid.wide { grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); }
.ch-metrics { margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; }
.ch-metrics dt { font-size: 11.5px; color: var(--color-text-secondary); }
.ch-metrics dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
.cmt { display: block; color: var(--color-text-secondary); font-size: 11.5px; }
</style>
