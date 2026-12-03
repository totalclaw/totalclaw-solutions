<template>
  <section class="ch-page" data-test="ch-reports">
    <!-- X02 统计序列 -->
    <div class="ch-card" data-test="ch-series">
      <h3>
        <i class="ri-line-chart-line"></i>{{ $t('统计序列') }}<small>{{ scopeName }}</small>
        <span class="grow"></span>
        <div class="ch-seg">
          <button v-for="d in [7, 30, 90, 180]" :key="d" type="button" :class="{ on: days === d }" :data-days="d" @click="days = d">{{ $t('{n} 天', { n: d }) }}</button>
        </div>
      </h3>
      <MiniChart :labels="series.labels" :series="series.lines" :height="200" />
      <template v-if="series.followers.some((v) => v !== null)">
        <h4 class="sub">{{ $t('粉丝合计（有读数的日子）') }}</h4>
        <MiniChart :labels="series.labels" :series="[{ name: $t('粉丝'), color: '#0ea5e9', values: series.followers }]" :height="140" />
      </template>
      <div class="ch-table-wrap">
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('合计') }}</th><th v-for="l in series.lines" :key="l.name">{{ l.name }}</th></tr></thead>
          <tbody><tr><td>{{ $t('近 {n} 天', { n: days }) }}</td><td v-for="l in series.lines" :key="l.name">{{ l.values.reduce((a: number, v) => a + (v || 0), 0) }}</td></tr></tbody>
        </table>
      </div>
    </div>

    <!-- X01 Excel 报表 -->
    <div class="ch-card" data-test="ch-report-export">
      <h3><i class="ri-file-excel-2-line"></i>{{ $t('导出 Excel') }}</h3>
      <div class="ch-row">
        <button type="button" class="ch-btn xs ghost" @click="picked = sheets.map((s) => s.id)">{{ $t('全选') }}</button>
        <button type="button" class="ch-btn xs ghost" @click="picked = []">{{ $t('全不选') }}</button>
        <span class="ch-muted">{{ $t('范围：{p0}；每日类表取近 {n} 天', { p0: scopeName, n: days }) }}</span>
      </div>
      <div class="ch-grid">
        <label v-for="s in sheets" :key="s.id" class="ch-sheet" :class="{ on: picked.includes(s.id) }" :data-sheet="s.id">
          <input v-model="picked" type="checkbox" :value="s.id" />
          <strong>{{ s.label }}</strong>
          <small>{{ s.hint }}</small>
          <em>{{ $t('{n} 行', { n: s.rows }) }}</em>
        </label>
      </div>
      <div class="ch-row">
        <button type="button" class="ch-btn pri" :disabled="!picked.length || busy" data-test="ch-report-save" @click="exportReport(true)"><i class="ri-save-3-line"></i>{{ $t('选位置保存') }}</button>
        <button type="button" class="ch-btn" :disabled="!picked.length || busy" @click="exportReport(false)"><i class="ri-folder-download-line"></i>{{ $t('存到下载目录') }}</button>
      </div>
      <p v-if="lastFile" class="ch-msg" role="status">
        {{ $t('已导出 {n} 行：{p0}', { n: lastRows, p0: lastFile }) }}
        <button type="button" class="ch-btn xs" @click="reveal(lastFile)">{{ $t('在文件夹中显示') }}</button>
      </p>
      <p class="ch-muted">{{ $t('以 =、+、-、@ 开头的文字会在前面加单引号，打开时不会被当成公式；不可见的控制字符会被清掉。') }}</p>
    </div>

    <!-- 其他功能区的导出 -->
    <div class="ch-card">
      <h3><i class="ri-folders-line"></i>{{ $t('功能区里的专门导出') }}</h3>
      <div class="ch-quick">
        <button v-for="x in areaExports" :key="x.page" type="button" class="ch-btn" @click="hub.go(x.page, x.query)"><i :class="x.icon"></i>{{ x.label }}</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/** 报表（X01 X02）：按表勾选导出 Excel（防公式注入），按当前平台视角与天数筛选；统计序列直接画出来。 */
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { dailySeries, lastDays } from '../../../../shared/creatorHub/stats';
import { inScope, useHub, type PageId } from '../console/hubContext';
import MiniChart from '../console/MiniChart.vue';
import { errorMessage, hub as call, platformName } from '../shared';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const days = ref(30);
const busy = ref(false);
const lastFile = ref('');
const lastRows = ref(0);
const scope = computed(() => hub.platform.value);
const scopeName = computed(() => (scope.value === 'all' ? i18nT('全部平台') : platformName(scope.value)));
const keep = (id?: string) => inScope(scope.value, id);

const series = computed(() => {
  const s = dailySeries(b.value, days.value, Date.now(), scope.value);
  const fol = new Map<string, number>();
  for (const f of b.value.followerSnapshots) {
    if (!keep(f.platform) || typeof f.followers !== 'number') continue;
    fol.set(f.date, (fol.get(f.date) || 0) + f.followers);
  }
  const dates = lastDays(days.value, Date.now());
  const step = days.value > 60 ? 7 : days.value > 14 ? 3 : 1;
  return {
    labels: s.map((d, i) => (i % step === 0 || i === s.length - 1 ? d.date.slice(5) : '')),
    lines: [
      { name: i18nT('监控新内容'), color: '#6366f1', values: s.map((d) => d.captured) },
      { name: i18nT('新评论'), color: '#10b981', values: s.map((d) => d.comments) },
      { name: i18nT('发布（平台次）'), color: '#f59e0b', values: s.map((d) => d.published) },
      { name: i18nT('保存作品'), color: '#ec4899', values: s.map((d) => d.downloads) },
    ],
    followers: dates.map((d) => fol.get(d) ?? null),
  };
});

const sheets = computed(() => {
  const works = Object.values(b.value.works).filter((w) => keep(w.platform)).reduce((n, w) => n + w.items.length, 0);
  const dates = new Set(lastDays(days.value, Date.now()));
  return [
    { id: 'works', label: i18nT('作品'), hint: i18nT('本账号作品与核实过的数据'), rows: works },
    { id: 'profiles', label: i18nT('账号资料'), hint: i18nT('昵称、粉丝、获赞'), rows: Object.values(b.value.profiles).filter((p) => keep(p.platform)).length },
    { id: 'followers', label: i18nT('粉丝每日'), hint: i18nT('每天一条粉丝读数'), rows: b.value.followerSnapshots.filter((f) => keep(f.platform) && dates.has(f.date)).length },
    { id: 'snapshots', label: i18nT('作品每日合计'), hint: i18nT('每天一条作品数 / 播放 / 点赞合计'), rows: b.value.snapshots.filter((x) => keep(x.platform) && dates.has(x.date)).length },
    { id: 'comments', label: i18nT('评论'), hint: i18nT('读到的评论与回复状态'), rows: b.value.comments.filter((c) => keep(c.platform)).length },
    { id: 'monitors', label: i18nT('监控结果'), hint: i18nT('每次监控读到的内容'), rows: b.value.monitors.filter((m) => keep(m.platform)).reduce((n, m) => n + m.runs.reduce((k, r) => k + r.items.length, 0), 0) },
    { id: 'publishes', label: i18nT('发布记录'), hint: i18nT('每个平台一行'), rows: b.value.publishes.reduce((n, p) => n + p.platforms.filter((x) => keep(x.id)).length, 0) },
    { id: 'downloads', label: i18nT('下载记录'), hint: i18nT('保存的本账号作品'), rows: b.value.downloads.filter((d) => keep(d.platform)).length },
    { id: 'tasks', label: i18nT('任务'), hint: i18nT('最近 200 条任务'), rows: b.value.tasks.filter((t) => scope.value === 'all' || t.platform === scope.value).length },
    { id: 'audit', label: i18nT('操作记录'), hint: i18nT('最近的操作留痕'), rows: b.value.audit.filter((a) => scope.value === 'all' || a.platform === scope.value).length },
    { id: 'daily', label: i18nT('每日趋势'), hint: i18nT('近 {n} 天的采集 / 评论 / 发布 / 保存', { n: days.value }), rows: days.value },
  ];
});
const picked = ref<string[]>(['works', 'profiles', 'followers', 'comments', 'daily']);

const areaExports = computed(() => [
  { page: 'collect' as PageId, label: i18nT('关键词采集结果'), icon: 'ri-search-eye-line', query: { tab: 'results' } },
  { page: 'monitor' as PageId, label: i18nT('主页监控记录'), icon: 'ri-radar-line', query: { tab: 'records' } },
  { page: 'danmaku' as PageId, label: i18nT('弹幕记录'), icon: 'ri-bubble-chart-line', query: {} },
  { page: 'downloads' as PageId, label: i18nT('链接下载历史'), icon: 'ri-download-cloud-2-line', query: {} },
  { page: 'transcripts' as PageId, label: i18nT('文案汇总'), icon: 'ri-file-text-line', query: {} },
  { page: 'comments' as PageId, label: i18nT('评论记录'), icon: 'ri-chat-3-line', query: {} },
]);

async function exportReport(pick: boolean): Promise<void> {
  busy.value = true;
  try {
    const r = await hub.runTask({ type: 'export', title: i18nT('导出 Excel 报表'), platform: scope.value === 'all' ? undefined : (scope.value as CreatorPlatformId), estimateSec: 5, page: 'reports' }, async () =>
      call<{ file: string; rows: number }>('report.export', { sheets: picked.value, pick, platform: scope.value, days: days.value }));
    if (r.file) {
      lastFile.value = r.file;
      lastRows.value = r.rows;
    }
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

async function reveal(path: string): Promise<void> {
  try { await call('file.reveal', { path }); } catch (e) { hub.toast('error', errorMessage(e)); }
}
</script>

<style scoped>
.ch-quick { display: flex; flex-wrap: wrap; gap: 8px; }
h4.sub { margin: 4px 0 0; font-size: 12.5px; color: var(--color-text-secondary); }
.ch-sheet { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; display: grid; grid-template-columns: auto 1fr auto; gap: 2px 8px; align-items: center; cursor: pointer; background: var(--color-bg-card); }
.ch-sheet.on { border-color: var(--color-brand); }
.ch-sheet small { grid-column: 2 / 4; color: var(--color-text-secondary); font-size: 11.5px; }
.ch-sheet em { font-style: normal; font-size: 11.5px; color: var(--color-text-secondary); }
</style>
