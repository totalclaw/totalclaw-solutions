<template>
  <section class="ch-page" data-test="ch-collect">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="loadJobs"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
      <button v-if="tab === 'jobs'" type="button" class="ch-btn sm pri" data-test="collect-new" @click="newJob"><i class="ri-add-line"></i>{{ $t('新建采集任务') }}</button>
    </Teleport>

    <p class="ch-note">
      <i class="ri-shield-check-line"></i>
      <span>{{ $t('只读你本人登录的内置浏览器里、平台公开搜索页上能看到的内容；每打开一页先过风控闸门，按运行方案限速，页面一出现验证就整体停下。只记标题、作者、数字和链接，不下载别人的作品。') }}</span>
    </p>

    <nav class="ch-tabs" role="tablist">
      <button type="button" :class="{ on: tab === 'jobs' }" data-tab="jobs" @click="tab = 'jobs'"><i class="ri-search-eye-line"></i> {{ $t('采集任务') }}<small v-if="jobs.length">{{ jobs.length }}</small></button>
      <button type="button" :class="{ on: tab === 'monitors' }" data-tab="monitors" @click="tab = 'monitors'"><i class="ri-radar-line"></i> {{ $t('定时关键词监控') }}<small v-if="keywordMonitors">{{ keywordMonitors }}</small></button>
      <button type="button" :class="{ on: tab === 'records' }" data-tab="records" @click="tab = 'records'"><i class="ri-file-list-3-line"></i> {{ $t('监控记录') }}</button>
    </nav>

    <!-- 采集任务 -->
    <div v-if="tab === 'jobs'" class="clp">
      <aside class="clp-list" data-test="collect-jobs">
        <div v-if="!visibleJobs.length" class="ch-empty">{{ $t('还没有采集任务') }}</div>
        <button
          v-for="j in visibleJobs"
          :key="j.id"
          type="button"
          class="clp-job"
          :class="{ on: j.id === currentId }"
          :data-job="j.id"
          @click="select(j.id)"
        >
          <strong class="ellipsis">{{ j.name }}</strong>
          <span class="ch-row clp-job-meta">
            <span class="ch-chip" :class="jobChip(j)">{{ jobStateLabel(j) }}</span>
            <small class="ch-muted">{{ $t('{k} 个词 × {p} 个平台', { k: j.keywords.length, p: j.platforms.length }) }}</small>
          </span>
          <small class="ch-muted">{{ $t('已收 {n} 条 · {p0}', { n: j.items, p0: fmtTime(j.updatedAt) }) }}</small>
        </button>
      </aside>

      <div class="clp-main">
        <StickyProgress :title="current ? current.name : $t('新的采集任务')" :metas="metas" :runtime="runtime" :current-key="currentKey" @jump="jump" />

        <StepCard step-key="cl-setup" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="runtime['cl-setup']" :is-current="currentKey === 'cl-setup'">
          <CollectJobForm :job="current" :caps="caps" :limits="limits" :disabled="isRunning" @saved="onSaved" />
        </StepCard>

        <StepCard
          step-key="cl-run"
          :index="1"
          :title="metas[1].title"
          :hint="metas[1].hint"
          :runtime="runtime['cl-run']"
          :is-current="currentKey === 'cl-run'"
          :retry="current && !isRunning ? () => run('resume') : undefined"
          :cancel="stop"
          :retry-label="$t('接着采')"
        >
          <template v-if="current">
            <div class="ch-row">
              <button v-if="!isRunning" type="button" class="ch-btn pri" :disabled="!!collectRunning" data-test="collect-start" @click="run('resume')">
                <i class="ri-play-line"></i>{{ current.runs ? $t('接着采') : $t('开始采集') }}
              </button>
              <button v-if="!isRunning && failedUnits" type="button" class="ch-btn" :disabled="!!collectRunning" data-test="collect-retry" @click="run('retry')"><i class="ri-restart-line"></i>{{ $t('只重试失败的（{n}）', { n: failedUnits }) }}</button>
              <button v-if="!isRunning && current.runs" type="button" class="ch-btn ghost" :disabled="!!collectRunning" @click="restart"><i class="ri-refresh-line"></i>{{ $t('全部重采') }}</button>
              <button v-if="isRunning" type="button" class="ch-btn danger" data-test="collect-stop" @click="stop"><i class="ri-stop-circle-line"></i>{{ $t('停止') }}</button>
              <span class="grow"></span>
              <span class="ch-muted">{{ $t('已完成 {a} / {b} 个（词 × 平台），已收 {n} 条', { a: doneUnits, b: current.units.length, n: current.items }) }}</span>
            </div>
            <div class="clp-bar" :aria-label="$t('进度')"><i :style="{ width: `${Math.round(progress * 100)}%` }"></i></div>
            <p v-if="stage" class="ch-msg" :class="{ warn: stageLevel === 'warn', bad: stageLevel === 'bad' }" role="status" data-test="collect-stage"><i v-if="isRunning" class="ri-loader-4-line spin"></i> {{ stage }}</p>
            <p v-if="current.state === 'stopped' && current.message" class="ch-note" :class="{ warn: current.stopReason === 'risk' || current.stopReason === 'error' }" data-test="collect-stopped">{{ serverNotice(current.message, $t('已停下')) }}</p>
            <div class="ch-table-wrap">
              <table class="ch-table compact" data-test="collect-units">
                <thead>
                  <tr><th>{{ $t('关键词') }}</th><th>{{ $t('平台') }}</th><th>{{ $t('状态') }}</th><th>{{ $t('已读屏数') }}</th><th>{{ $t('收下') }}</th><th></th></tr>
                </thead>
                <tbody>
                  <tr v-for="(u, i) in current.units" :key="i" :class="`u-${u.state}`" :data-unit="`${u.keyword}|${u.platform}`">
                    <td>{{ u.keyword }}</td>
                    <td>{{ platformName(u.platform) }}</td>
                    <td><span class="ch-chip" :class="unitChip(u.state)">{{ unitStateLabel(u) }}</span></td>
                    <td>{{ u.screensDone }} / {{ current.screens }}</td>
                    <td>{{ u.found }}</td>
                    <td class="ch-muted clp-err">{{ u.error ? errorMessage(u.error) : '' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
          <p v-else class="ch-muted">{{ $t('先在上一步保存任务') }}</p>
        </StepCard>

        <StepCard step-key="cl-review" :index="2" :title="metas[2].title" :hint="metas[2].hint" :runtime="runtime['cl-review']" :is-current="currentKey === 'cl-review'">
          <template v-if="current">
            <CollectResults ref="resultsRef" :job="current" @changed="refreshCurrent" />
            <div class="ch-row">
              <button type="button" class="ch-btn pri" :disabled="!current.items" data-test="collect-reviewed" @click="reviewed"><i class="ri-check-double-line"></i>{{ $t('核对好了') }}</button>
            </div>
          </template>
          <p v-else class="ch-muted">{{ $t('先保存任务并采集') }}</p>
        </StepCard>

        <StepCard step-key="cl-export" :index="3" :title="metas[3].title" :hint="metas[3].hint" :runtime="runtime['cl-export']" :is-current="currentKey === 'cl-export'">
          <template v-if="current">
            <p class="ch-muted">{{ $t('结果已经自动进了「汇总预览库」（来源：关键词采集），可以在那里筛选、预览、带去别的功能。') }}</p>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" :disabled="!current.items || exporting" data-test="collect-export" @click="exportXlsx"><i :class="exporting ? 'ri-loader-4-line spin' : 'ri-file-excel-2-line'"></i>{{ $t('导出 Excel（含作者 ID 列）') }}</button>
              <button type="button" class="ch-btn" @click="hub.go('library')"><i class="ri-gallery-line"></i>{{ $t('去汇总预览库') }}</button>
              <button type="button" class="ch-btn ghost danger" :disabled="isRunning" @click="removeJob"><i class="ri-delete-bin-line"></i>{{ $t('删除这个任务') }}</button>
            </div>
          </template>
          <p v-else class="ch-muted">{{ $t('先保存任务并采集') }}</p>
        </StepCard>
      </div>
    </div>

    <MonitorList v-else-if="tab === 'monitors'" kind="keyword" @records="showRecords" />
    <MonitorRecords v-else kind="keyword" :focus="recFocus" />
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { inScope, TaskCancelled, useHub } from '../console/hubContext';
import { outcomeOf } from '../console/taskRunner';
import { errorMessage, fmtTime, hub as call, serverNotice, platformName } from '../shared';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import { scrollToStep, useSteps, type StepMeta } from '../../service-settlement/shared';
import CollectJobForm from '../collect/CollectJobForm.vue';
import CollectResults from '../collect/CollectResults.vue';
import MonitorList from '../collect/MonitorList.vue';
import MonitorRecords from '../collect/MonitorRecords.vue';
import { collectRunning, runCollectJob } from '../collect/collectRunner';
import { jobChip, jobStateLabel, unitStateLabel, type CollectJob, type CollectUnit, type FilterCaps } from '../collect/labels';
import '../collect/schedule';

const hub = useHub();
const tab = ref<'jobs' | 'monitors' | 'records'>('jobs');
const recFocus = ref('');
const keywordMonitors = computed(() => (hub.boot.value?.monitors || []).filter((m) => m.kind === 'keyword' && inScope(hub.platform.value, m.platform)).length);
function showRecords(id: string): void {
  recFocus.value = id;
  tab.value = 'records';
}

// ── 任务列表 ──
const jobs = ref<CollectJob[]>([]);
const loading = ref(false);
const currentId = ref('');
const caps = ref<Partial<Record<string, FilterCaps>>>({});
const limits = ref({ keywords: 20, perKeyword: 100, screens: 10 });
const visibleJobs = computed(() => jobs.value.filter((j) => hub.platform.value === 'all' || j.platforms.includes(hub.platform.value)));
const current = computed(() => jobs.value.find((j) => j.id === currentId.value) || null);
const activeTask = ref('');
const isRunning = computed(() => !!current.value && current.value.state === 'running' && (collectRunning.value === current.value.id || !!activeTask.value));

async function loadJobs(): Promise<void> {
  loading.value = true;
  try {
    const r = await call<{ jobs: CollectJob[] }>('collect.job.list');
    jobs.value = r.jobs;
    if (currentId.value && !r.jobs.some((j) => j.id === currentId.value)) currentId.value = '';
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}
async function loadCaps(): Promise<void> {
  try {
    const r = await call<{ caps: Partial<Record<string, FilterCaps>>; limits: { keywords: number; perKeyword: number; screens: number } }>('collect.caps');
    caps.value = r.caps;
    limits.value = r.limits;
  } catch {
    /* 功能区未就绪 */
  }
}
async function refreshCurrent(): Promise<void> {
  if (!currentId.value) return;
  try {
    const r = await call<{ job: CollectJob }>('collect.job.get', { id: currentId.value });
    jobs.value = jobs.value.map((j) => (j.id === r.job.id ? r.job : j));
  } catch {
    await loadJobs();
  }
}

// ── 步骤 ──
const metas: StepMeta[] = [
  { key: 'cl-setup', title: i18nT('设置关键词与筛选'), hint: i18nT('选平台、填关键词（一次最多 20 个），排序 / 时间 / 类型 / 点赞门槛尽量用平台搜索页自带的') },
  { key: 'cl-run', title: i18nT('逐词采集'), hint: i18nT('一个词一个平台地读：打开搜索页、往下读几屏；限速、可停、可接着采，应用重启也不丢进度') },
  { key: 'cl-review', title: i18nT('核对结果'), hint: i18nT('每条都回页面原文核对过；数字对不上的标「未核实」。看详情、打开原页面、删掉不要的') },
  { key: 'cl-export', title: i18nT('导出 / 入库'), hint: i18nT('导出 Excel（带作者 ID 列），结果同时在汇总预览库里') },
];
const steps = useSteps(metas);
const { runtime, currentKey } = steps;
function jump(key: string): void {
  void scrollToStep(key);
}
const reviewedIds = ref<Record<string, boolean>>({});
const exportedIds = ref<Record<string, boolean>>({});

function unitChip(s: CollectUnit['state']): string {
  return s === 'failed' ? 'failed' : s === 'done' ? 'logged_in' : s === 'running' ? 'new' : s === 'skipped' ? 'muted' : '';
}

function syncSteps(): void {
  const j = current.value;
  if (!j) {
    for (const m of metas) steps.reset(m.key);
    return;
  }
  steps.set('cl-setup', { state: 'done', summary: i18nT('{k} 个关键词 × {p} 个平台', { k: j.keywords.length, p: j.platforms.length }), error: undefined });
  if (j.state === 'running') {
    steps.set('cl-run', { state: 'running', error: undefined, startedAt: runtime['cl-run'].startedAt || Date.now(), estimateSec: 60 * j.units.filter((u) => u.state === 'todo').length, progressAt: Date.now() });
  } else if (j.state === 'done') {
    steps.set('cl-run', { state: 'done', summary: j.message || i18nT('已收 {n} 条', { n: j.items }), error: undefined });
  } else if (j.state === 'stopped') {
    steps.set('cl-run', { state: 'failed', error: j.message || i18nT('已停止') });
  } else {
    steps.set('cl-run', { state: 'todo', error: undefined, summary: undefined, startedAt: undefined });
  }
  if (reviewedIds.value[j.id]) steps.set('cl-review', { state: 'done', summary: i18nT('{n} 条', { n: j.items }), error: undefined });
  else steps.reset('cl-review');
  if (!exportedIds.value[j.id]) steps.reset('cl-export');
}
watch(current, syncSteps, { deep: true });

function select(id: string): void {
  if (currentId.value === id) return;
  currentId.value = id;
  stage.value = '';
  const j = jobs.value.find((x) => x.id === id);
  syncSteps();
  currentKey.value = !j ? 'cl-setup' : j.state === 'done' && j.items ? 'cl-review' : 'cl-run';
}
function newJob(): void {
  tab.value = 'jobs';
  currentId.value = '';
  stage.value = '';
  syncSteps();
  currentKey.value = 'cl-setup';
  void scrollToStep('cl-setup');
}
async function onSaved(job: CollectJob): Promise<void> {
  const exists = jobs.value.some((j) => j.id === job.id);
  jobs.value = exists ? jobs.value.map((j) => (j.id === job.id ? job : j)) : [job, ...jobs.value];
  currentId.value = job.id;
  hub.toast('success', i18nT('任务已保存'));
  syncSteps();
  currentKey.value = 'cl-run';
  void scrollToStep('cl-run');
}

// ── 运行 ──
const stage = ref('');
/** 结果配色按这次采集的结果来：采完 = ok；停下（风控 / 出错）= bad；被闸门拦下 / 你停止 = warn */
const stageLevel = ref<'ok' | 'warn' | 'bad'>('ok');
const failedUnits = computed(() => current.value?.units.filter((u) => u.state === 'failed').length || 0);
const doneUnits = computed(() => current.value?.units.filter((u) => u.state === 'done' || u.state === 'failed' || u.state === 'skipped').length || 0);
const progress = computed(() => (current.value?.units.length ? doneUnits.value / current.value.units.length : 0));

async function run(mode: 'resume' | 'retry' | 'restart'): Promise<void> {
  const j = current.value;
  if (!j) return;
  const id = j.id;
  stage.value = '';
  stageLevel.value = 'ok';
  try {
    const r = await hub.runTask({ type: 'collect', title: i18nT('关键词采集：{p0}', { p0: j.name }), ref: id, estimateSec: 60 * j.units.length, page: 'collect' }, async (t) => {
      activeTask.value = t.id;
      return runCollectJob(id, {
        mode,
        task: {
          id: t.id,
          cancelled: () => t.cancelled(),
          throwIfCancelled: () => t.throwIfCancelled(),
          stage: (text: string, p?: number) => { stage.value = text; t.stage(text, p); },
        },
        onProgress: () => { void refreshCurrent(); },
      });
    });
    stage.value = serverNotice(r.message, r.state === 'done' ? i18nT('采集完成') : i18nT('已停下'));
    if (r.state !== 'done') await refreshCurrent();
    const stopped = jobs.value.find((x) => x.id === id)?.stopReason;
    stageLevel.value = r.state === 'done' ? 'ok' : stopped === 'risk' || stopped === 'error' ? 'bad' : 'warn';
    hub.toast(r.state === 'done' ? 'success' : 'warn', serverNotice(r.message, r.state === 'done' ? i18nT('采集完成') : i18nT('已停下')));
    if (r.state === 'done' && currentId.value === id) {
      currentKey.value = 'cl-review';
      void scrollToStep('cl-review');
    }
  } catch (e) {
    stage.value = e instanceof TaskCancelled ? i18nT('已停止，已采到的结果都保留着') : errorMessage(e);
    stageLevel.value = outcomeOf(e) === 'error' ? 'bad' : 'warn';
    if (!(e instanceof TaskCancelled)) hub.toast('error', errorMessage(e));
  } finally {
    activeTask.value = '';
    await refreshCurrent();
    await hub.reload();
  }
}
async function restart(): Promise<void> {
  if (!(await hub.confirm(i18nT('全部重采？每个词都从第一屏重新读，已有结果保留并去重。')))) return;
  await run('restart');
}
async function stop(): Promise<void> {
  const j = current.value;
  if (!j) return;
  if (activeTask.value) {
    await hub.cancelTask(activeTask.value);
    return;
  }
  // 后台计划在跑（不是这个页面发起的）：直接停任务，那边下一步就会停下
  try {
    await call('collect.job.stop', { id: j.id, reason: 'cancel' });
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
  await refreshCurrent();
}

// ── 核对 / 导出 ──
const resultsRef = ref<{ selected: string[] } | null>(null);
const exporting = ref(false);
function reviewed(): void {
  if (!current.value) return;
  reviewedIds.value = { ...reviewedIds.value, [current.value.id]: true };
  syncSteps();
  currentKey.value = 'cl-export';
  void scrollToStep('cl-export');
}
async function exportXlsx(): Promise<void> {
  const j = current.value;
  if (!j) return;
  exporting.value = true;
  try {
    const ids = resultsRef.value?.selected || [];
    const r = await call<{ file: string; rows: number }>('collect.export', { id: j.id, ...(ids.length ? { ids } : {}) });
    if (r.file) {
      exportedIds.value = { ...exportedIds.value, [j.id]: true };
      steps.set('cl-export', { state: 'done', error: undefined, summary: i18nT('已导出 {n} 行：{p0}', { n: r.rows, p0: r.file }) });
      hub.toast('success', i18nT('已导出 {n} 行：{p0}', { n: r.rows, p0: r.file }));
    }
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    exporting.value = false;
  }
}
async function removeJob(): Promise<void> {
  const j = current.value;
  if (!j) return;
  if (!(await hub.confirm(i18nT('删除「{p0}」和它采到的 {n} 条结果？', { p0: j.name, n: j.items }), { danger: true }))) return;
  try {
    await call('collect.job.remove', { ids: [j.id] });
    currentId.value = '';
    await loadJobs();
    syncSteps();
    currentKey.value = 'cl-setup';
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

// ── 进页面 / 后台在跑时刷新 ──
let poll: ReturnType<typeof setInterval> | null = null;
onMounted(async () => {
  await Promise.all([loadJobs(), loadCaps()]);
  const want = hub.query.value.job;
  if (want && jobs.value.some((j) => j.id === want)) select(want);
  else if (jobs.value[0]) select(jobs.value[0].id);
  else syncSteps();
  poll = setInterval(() => {
    if (jobs.value.some((j) => j.state === 'running')) void loadJobs();
  }, 4000);
});
onBeforeUnmount(() => {
  if (poll) clearInterval(poll);
});
watch(() => hub.query.value.job, (v) => {
  if (!v) return;
  tab.value = 'jobs';
  void loadJobs().then(() => select(v));
});
</script>

<style scoped>
.clp { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 12px; align-items: start; }
.clp-list { display: flex; flex-direction: column; gap: 6px; position: sticky; top: 0; max-height: calc(100vh - 160px); overflow: auto; }
.clp-job { display: flex; flex-direction: column; gap: 4px; text-align: start; padding: 8px 10px; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); cursor: pointer; min-width: 0; color: inherit; }
.clp-job:hover { background: var(--color-bg-hover); }
.clp-job.on { border-color: var(--color-brand); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-brand) 30%, transparent); }
.clp-job-meta { gap: 6px; }
.clp-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.clp-bar { height: 6px; border-radius: var(--radius-pill); background: var(--color-bg-hover); overflow: hidden; margin: 8px 0; }
.clp-bar i { display: block; height: 100%; background: var(--color-brand); transition: width 0.3s; }
.clp-err { max-width: 260px; font-size: 12px; }
.ch-btn.danger { color: var(--color-danger); }
tr.u-skipped td { opacity: 0.6; }
@media (max-width: 900px) {
  .clp { grid-template-columns: 1fr; }
  .clp-list { position: static; max-height: none; }
}
</style>
