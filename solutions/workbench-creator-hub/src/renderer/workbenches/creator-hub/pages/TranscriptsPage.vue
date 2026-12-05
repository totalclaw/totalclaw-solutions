<template>
  <section class="ch-page" data-test="ch-transcripts">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" :disabled="!doneInScope.length || exporting" data-test="tr-export-xlsx" @click="exportXlsx">
        <i class="ri-file-excel-2-line"></i>{{ checkedDone.length ? $t('导出所选到 Excel（{n}）', { n: checkedDone.length }) : $t('导出文案总表') }}
      </button>
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>

    <div class="tr-flow">
      <StickyProgress :title="$t('文案提取')" :metas="metas" :runtime="steps.runtime" :current-key="steps.currentKey.value" />

      <!-- 第 1 步：选素材 -->
      <StepCard step-key="source" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="steps.runtime.source" :is-current="steps.currentKey.value === 'source'">
        <div class="ch-card tr-setup-card">
          <SetupPanel :settings="settings" @saved="onSettingsSaved" />
        </div>
        <SourcePicker v-model="picked" :boot="hub.boot.value" :scope="hub.platform.value" />
        <div class="ch-form tr-opts">
          <label class="ch-field">
            <span>{{ $t('提取方式') }}</span>
            <select v-model="mode" class="ch-in" data-test="tr-mode">
              <option value="">{{ $t('按设置（{p0}）', { p0: modeLabel(settings?.mode || 'auto') }) }}</option>
              <option value="auto">{{ modeLabel('auto') }}</option>
              <option value="subtitle">{{ modeLabel('subtitle') }}</option>
              <option value="asr">{{ modeLabel('asr') }}</option>
              <option value="ocr">{{ modeLabel('ocr') }}</option>
            </select>
          </label>
          <label class="ch-field">
            <span>{{ $t('提完自动套用模板') }}</span>
            <select v-model="autoTemplate" class="ch-in" data-test="tr-auto-template">
              <option value="">{{ $t('不套用（只精校）') }}</option>
              <option value="viral">{{ $t('爆款结构拆解') }}</option>
              <option value="shots">{{ $t('分镜逐字脚本表') }}</option>
              <option value="rewrite">{{ $t('跨平台二创改写') }}</option>
              <option v-for="p in presets" :key="p.id" :value="`preset:${p.id}`">{{ p.name }}</option>
            </select>
          </label>
          <label class="ch-check"><input v-model="force" type="checkbox" />{{ $t('强制重新提取（不复用同一文件之前的结果）') }}</label>
        </div>
        <div class="ch-row">
          <button type="button" class="ch-btn pri" :disabled="!picked.length || starting" data-test="tr-start" @click="start">
            <i :class="starting ? 'ri-loader-4-line spin' : 'ri-play-circle-line'"></i>{{ $t('开始提取（{n} 条）', { n: picked.length }) }}
          </button>
          <small class="ch-muted">{{ $t('在本机排队、一次处理一条；离开本页也会继续，进度在「任务队列」里看。') }}</small>
        </div>
        <ul v-if="enqueueErrors.length" class="ch-list tr-errs" data-test="tr-enqueue-errors">
          <li v-for="(e, i) in enqueueErrors" :key="i" class="ch-msg bad"><b v-if="e.label">{{ e.label }}</b> {{ errorMessage(e.error) }}</li>
        </ul>
      </StepCard>

      <!-- 第 2 步：提取 -->
      <StepCard
        step-key="extract"
        :index="1"
        :title="metas[1].title"
        :hint="metas[1].hint"
        :runtime="steps.runtime.extract"
        :is-current="steps.currentKey.value === 'extract'"
        :retry="failedInBatch.length ? retryBatch : undefined"
        :cancel="cancelBatch"
      >
        <div class="ch-kpis">
          <div class="ch-kpi"><small>{{ $t('排队 / 进行中') }}</small><strong>{{ counts.active }}</strong></div>
          <div class="ch-kpi"><small>{{ $t('已完成') }}</small><strong>{{ counts.done }}</strong></div>
          <div class="ch-kpi"><small>{{ $t('失败 / 取消') }}</small><strong>{{ counts.failed }}</strong></div>
        </div>
        <div class="ch-row tr-hist-head">
          <div class="ch-seg" :aria-label="$t('筛选')">
            <button v-for="f in filters" :key="f.id" type="button" :class="{ on: filter === f.id }" @click="filter = f.id">{{ f.label }}</button>
          </div>
          <input v-model="keyword" class="ch-in grow" :placeholder="$t('搜索标题')" />
          <button v-if="checked.length" type="button" class="ch-btn xs ghost" @click="removeItems(checked)"><i class="ri-delete-bin-line"></i>{{ $t('删除所选（{n}）', { n: checked.length }) }}</button>
        </div>
        <p v-if="!visibleRows.length" class="ch-empty">{{ rows.length ? $t('没有符合条件的记录') : $t('还没有提取记录：在第 1 步选素材后开始提取') }}</p>
        <div v-else class="ch-table-wrap">
          <table class="ch-table compact" data-test="tr-history">
            <thead>
              <tr>
                <th><input type="checkbox" :checked="allChecked" :aria-label="$t('全选')" @change="toggleAll" /></th>
                <th>{{ $t('标题') }}</th>
                <th>{{ $t('来源') }}</th>
                <th>{{ $t('状态') }}</th>
                <th>{{ $t('字数') }}</th>
                <th>{{ $t('时间') }}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in visibleRows" :key="r.id" :data-id="r.id" :data-status="r.status" :class="{ sel: current?.id === r.id }">
                <td><input v-model="checked" type="checkbox" :value="r.id" /></td>
                <td class="tr-title" :title="r.mediaPath || r.title">{{ r.title || '—' }}</td>
                <td>
                  <span v-if="r.platform" class="ch-chip">{{ platformName(r.platform) }}</span>
                  <span v-else class="ch-chip">{{ $t('本机') }}</span>
                  <span v-if="r.method" class="ch-chip">{{ methodLabel(r.method) }}</span>
                </td>
                <td class="tr-status">
                  <template v-if="r.status === 'running' || r.status === 'queued'">
                    <div class="tr-bar"><span :style="{ width: `${Math.round((r.progress || 0) * 100)}%` }"></span></div>
                    <small>{{ r.stage || (r.status === 'queued' ? $t('排队中') : $t('处理中')) }}</small>
                  </template>
                  <span v-else-if="r.status === 'done'" class="ch-chip sent">{{ $t('完成') }}<template v-if="r.reused"> · {{ $t('复用') }}</template></span>
                  <span v-else class="ch-chip warn" :title="r.error ? errorMessage(r.error) : ''">{{ r.cancelled ? $t('已取消') : $t('失败') }}</span>
                  <small v-if="r.status === 'failed' && r.error && !r.cancelled" class="tr-err" :title="errorMessage(r.error)">{{ errorMessage(r.error) }}</small>
                </td>
                <td>{{ r.status === 'done' ? r.chars : '' }}</td>
                <td>{{ fmtTime(r.updatedAt) }}</td>
                <td class="tr-act">
                  <button v-if="r.status === 'done'" type="button" class="ch-btn xs pri" data-test="tr-open" @click="openItem(r.id)">{{ $t('整理') }}</button>
                  <button v-if="r.status === 'failed'" type="button" class="ch-btn xs" @click="retry([r.id])">{{ $t('重试') }}</button>
                  <button v-if="r.status === 'running' || r.status === 'queued'" type="button" class="ch-btn xs ghost" @click="cancel([r.id])">{{ $t('取消') }}</button>
                  <button v-else type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="removeItems([r.id])"><i class="ri-delete-bin-line"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </StepCard>

      <!-- 第 3 步：整理 -->
      <StepCard step-key="organize" :index="2" :title="metas[2].title" :hint="metas[2].hint" :runtime="steps.runtime.organize" :is-current="steps.currentKey.value === 'organize'">
        <div class="ch-row">
          <label class="ch-field tr-pick-one">
            <span>{{ $t('选一条文案') }}</span>
            <select :value="current?.id || ''" class="ch-in" data-test="tr-select" @change="onSelect">
              <option value="" disabled>{{ $t('选择已完成的记录') }}</option>
              <option v-for="r in doneInScope" :key="r.id" :value="r.id">{{ r.title || r.id }} · {{ fmtTime(r.updatedAt) }}</option>
            </select>
          </label>
        </div>
        <p v-if="!current" class="ch-empty">{{ doneInScope.length ? $t('从上面选一条，或在第 2 步的记录里点「整理」') : $t('还没有提取完成的文案') }}</p>
        <template v-else>
          <TranscriptEditor :item="current" :busy="busy" @save="saveEdits" @repolish="repolish" @dirty="onDirty" />
          <AnalysisPanel
            :item="current"
            :presets="presets"
            :platform-list="hub.boot.value?.platforms || []"
            :busy="busy"
            @run="runTemplate"
            @remove="removeAnalysis"
            @save-preset="savePreset"
            @remove-preset="removePreset"
            @publish="toPublish"
            @copied="onCopied"
          />
        </template>
      </StepCard>

      <!-- 第 4 步：导出 -->
      <StepCard step-key="export" :index="3" :title="metas[3].title" :hint="metas[3].hint" :runtime="steps.runtime.export" :is-current="steps.currentKey.value === 'export'">
        <p v-if="!current" class="ch-empty">{{ $t('先在第 3 步选一条文案') }}</p>
        <template v-else>
          <div class="ch-row">
            <strong class="tr-title">{{ current.title }}</strong>
            <small v-if="editorDirty" class="ch-note warn">{{ $t('第 3 步还有没保存的修改，导出的是保存过的内容') }}</small>
          </div>
          <div class="ch-row" data-test="tr-export">
            <button
              v-for="f in formats"
              :key="f.id"
              type="button"
              class="ch-btn sm"
              :disabled="exporting || (f.id === 'srt' && !current.raw?.timed)"
              :title="f.id === 'srt' && !current.raw?.timed ? $t('图片 / 文字素材没有时间轴') : ''"
              :data-format="f.id"
              @click="exportOne(f.id)"
            >
              <i :class="f.icon"></i>{{ f.label }}
            </button>
          </div>
          <div class="ch-row">
            <button v-if="current.mediaPath && current.kind !== 'text'" type="button" class="ch-btn sm" :disabled="exporting" data-test="tr-sidecar" @click="writeSidecar">
              <i class="ri-file-copy-2-line"></i>{{ $t('在媒体旁边写 .transcript.md / .srt') }}
            </button>
            <button type="button" class="ch-btn sm pri" data-test="tr-to-publish" @click="toPublish({ caption: current.polished || plainText(current), title: current.title })">
              <i class="ri-send-plane-line"></i>{{ $t('带入发布') }}
            </button>
          </div>
          <p class="ch-muted">{{ $t('带入发布只把文字和本机文件填进发布页，由你检查后在平台上亲自点发布。') }}</p>
          <ul v-if="current.sidecars?.length" class="ch-list">
            <li v-for="p in current.sidecars" :key="p" class="ch-muted tr-path">{{ p }}</li>
          </ul>
          <p v-if="lastExport" class="ch-note" data-test="tr-export-result">{{ $t('已导出：{p0}', { p0: lastExport }) }}</p>
        </template>
      </StepCard>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * 多平台内容运营工作台 · 文案提取（L01–L14）。
 *
 * 四步：选素材 → 提取 → 整理 → 导出。素材只收你本人的作品与本机文件；字幕直读 → 本机 Whisper → 本机画面识别，
 * 不调云端语音 / 识图。提取在主进程排队（一次一条，重启后接着跑），本页与任务队列都能看进度、取消。
 * 精校与模板分析用宿主模型通道，原话回逐字稿核对；带入发布只填草稿，发布由你本人在平台上点。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import { useSteps } from '../../service-settlement/shared';
import { inScope, useHub } from '../console/hubContext';
import { errorMessage, fmtTime, platformName } from '../shared';
import {
  isActive, mirrorJobs, trApi, type EnqueueResult, type ExtractMode, type PickedSource, type TranscriptItem, type TranscriptPreset,
  type TranscriptSettings, type TranscriptSummary,
} from '../transcripts/api';
import SetupPanel from '../transcripts/SetupPanel.vue';
import SourcePicker from '../transcripts/SourcePicker.vue';
import TranscriptEditor from '../transcripts/TranscriptEditor.vue';
import AnalysisPanel from '../transcripts/AnalysisPanel.vue';

const hub = useHub();

const metas = [
  { key: 'source', title: i18nT('选素材'), hint: i18nT('本地文件、下载记录、汇总库里你本人的作品，或粘贴文字') },
  { key: 'extract', title: i18nT('提取'), hint: i18nT('字幕直读 → 本机语音转写 → 本机画面识别，依次兜底') },
  { key: 'organize', title: i18nT('整理'), hint: i18nT('对照视频改逐字稿与精校文案，套用拆解 / 分镜 / 改写模板') },
  { key: 'export', title: i18nT('导出'), hint: i18nT('TXT / SRT / Markdown / JSON、旁路文件、带入发布') },
];
const steps = useSteps(metas);

const rows = ref<TranscriptSummary[]>([]);
const settings = ref<TranscriptSettings | null>(null);
const presets = ref<TranscriptPreset[]>([]);
const loading = ref(false);
const error = ref('');
const picked = ref<PickedSource[]>([]);
const mode = ref<'' | ExtractMode>('');
const autoTemplate = ref('');
const force = ref(false);
const starting = ref(false);
const enqueueErrors = ref<EnqueueResult['errors']>([]);
const batch = ref<string[]>([]);
const current = ref<TranscriptItem | null>(null);
const busy = ref(false);
const exporting = ref(false);
const lastExport = ref('');
const editorDirty = ref(false);
const checked = ref<string[]>([]);
const filter = ref<'all' | 'active' | 'done' | 'failed'>('all');
const keyword = ref('');

const filters = computed(() => [
  { id: 'all' as const, label: i18nT('全部') },
  { id: 'active' as const, label: i18nT('进行中') },
  { id: 'done' as const, label: i18nT('已完成') },
  { id: 'failed' as const, label: i18nT('失败') },
]);
const formats = computed(() => [
  { id: 'txt' as const, label: 'TXT', icon: 'ri-file-text-line' },
  { id: 'srt' as const, label: i18nT('SRT 字幕'), icon: 'ri-closed-captioning-line' },
  { id: 'md' as const, label: 'Markdown', icon: 'ri-markdown-line' },
  { id: 'json' as const, label: 'JSON', icon: 'ri-braces-line' },
]);

const scoped = computed(() => rows.value.filter((r) => inScope(hub.platform.value, r.platform)));
const doneInScope = computed(() => scoped.value.filter((r) => r.status === 'done'));
const checkedDone = computed(() => checked.value.filter((id) => doneInScope.value.some((r) => r.id === id)));
const counts = computed(() => ({
  active: scoped.value.filter(isActive).length,
  done: doneInScope.value.length,
  failed: scoped.value.filter((r) => r.status === 'failed').length,
}));
const visibleRows = computed(() => {
  const k = keyword.value.trim().toLowerCase();
  return scoped.value.filter((r) => {
    if (filter.value === 'active' && !isActive(r)) return false;
    if (filter.value === 'done' && r.status !== 'done') return false;
    if (filter.value === 'failed' && r.status !== 'failed') return false;
    return !k || (r.title || '').toLowerCase().includes(k);
  });
});
const allChecked = computed(() => visibleRows.value.length > 0 && visibleRows.value.every((r) => checked.value.includes(r.id)));
const batchRows = computed(() => rows.value.filter((r) => batch.value.includes(r.id)));
const failedInBatch = computed(() => batchRows.value.filter((r) => r.status === 'failed').map((r) => r.id));

function modeLabel(m: string): string {
  switch (m) {
    case 'subtitle': return i18nT('只读字幕');
    case 'asr': return i18nT('只用语音转写');
    case 'ocr': return i18nT('只用画面识别');
    default: return i18nT('自动：字幕 → 语音 → 画面');
  }
}

function methodLabel(m?: string): string {
  switch (m) {
    case 'subtitle': return i18nT('字幕');
    case 'asr': return i18nT('语音');
    case 'ocr': return i18nT('画面');
    case 'text': return i18nT('文字');
    default: return '';
  }
}

function plainText(it: TranscriptItem): string {
  return (it.raw?.segments || []).map((s) => s.text).join('\n');
}

function toggleAll(): void {
  const ids = visibleRows.value.map((r) => r.id);
  checked.value = allChecked.value ? checked.value.filter((id) => !ids.includes(id)) : [...new Set([...checked.value, ...ids])];
}

function onSettingsSaved(s: TranscriptSettings): void {
  settings.value = s;
}

function onDirty(v: boolean): void {
  editorDirty.value = v;
}

function onCopied(): void {
  hub.toast('success', i18nT('已复制'));
}

function onSelect(ev: Event): void {
  void openItem((ev.target as HTMLSelectElement).value);
}

/** 进度条跳到某一步（已经是这一步也要能跳回去：先离开再回来，让进度条的页签跟上） */
async function goStep(key: string): Promise<void> {
  if (steps.currentKey.value === key) {
    steps.currentKey.value = key === 'source' ? 'extract' : 'source';
    await nextTick();
  }
  steps.currentKey.value = key;
}

// ── 列表与进度 ──

async function load(): Promise<void> {
  loading.value = true;
  try {
    const r = await trApi.list();
    rows.value = r.items;
    settings.value = r.settings;
    presets.value = r.presets;
    checked.value = checked.value.filter((id) => r.items.some((x) => x.id === id));
    error.value = '';
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
}

function patchRow(ev: Partial<TranscriptSummary> & { id: string }): void {
  const i = rows.value.findIndex((r) => r.id === ev.id);
  if (i < 0) return;
  const next: TranscriptSummary = { ...rows.value[i], ...ev };
  if (ev.status && !isActive({ status: ev.status })) delete next.stage;
  rows.value.splice(i, 1, next);
}

let pollTimer: ReturnType<typeof setInterval> | null = null;
let off: (() => void) | null = null;
let polling = false;

/** 进度兜底轮询（宿主不支持事件推送时也能看到进度）：只查还在排队 / 进行中的 */
async function poll(): Promise<void> {
  const ids = rows.value.filter(isActive).map((r) => r.id);
  if (!ids.length || polling) return;
  polling = true;
  try {
    const list = await trApi.status(ids);
    let finished = false;
    for (const s of list) {
      const before = rows.value.find((r) => r.id === s.id);
      if (before && isActive(before) && !isActive(s)) finished = true;
      const i = rows.value.findIndex((r) => r.id === s.id);
      if (i >= 0) rows.value.splice(i, 1, s);
    }
    const gone = ids.filter((id) => !list.some((s) => s.id === id));
    if (gone.length) rows.value = rows.value.filter((r) => !gone.includes(r.id));
    if (finished) await load();
  } catch { /* 下次再试 */ } finally {
    polling = false;
  }
}

/** 第 2 步的状态跟着这一批任务走 */
watch(batchRows, (list) => {
  if (!batch.value.length) return;
  const active = list.filter(isActive);
  if (active.length) {
    if (steps.runtime.extract.state !== 'running') steps.start('extract');
    const running = active.find((r) => r.status === 'running');
    steps.set('extract', { progressAt: Date.now(), estimateSec: 60 * list.length, ...(running?.stage ? { summary: running.stage } : {}) });
    return;
  }
  if (steps.runtime.extract.state !== 'running') return;
  const done = list.filter((r) => r.status === 'done');
  const failed = list.filter((r) => r.status === 'failed');
  if (done.length) {
    steps.done('extract', failed.length ? i18nT('完成 {a} 条，失败 {b} 条', { a: done.length, b: failed.length }) : i18nT('完成 {n} 条', { n: done.length }));
    if (!current.value || !batch.value.includes(current.value.id)) void openItem(done[0].id, { quiet: true });
  } else {
    steps.fail('extract', failed.find((r) => r.error)?.error || i18nT('提取失败'));
  }
}, { deep: true });

/** 盯住一批：本页第 2 步 + 任务队列镜像（同一条不重复进队列） */
function track(ids: string[], replace = false): void {
  if (!ids.length) return;
  const keep = replace ? [] : batch.value.filter((id) => rows.value.some((r) => r.id === id && isActive(r)));
  batch.value = [...new Set([...keep, ...ids])];
  void mirrorJobs(hub.runTask.bind(hub), ids).catch(() => undefined);
}

// ── 第 1 步 ──

async function start(): Promise<void> {
  if (!picked.value.length) return;
  starting.value = true;
  enqueueErrors.value = [];
  steps.start('source');
  try {
    const list = picked.value;
    const r = await trApi.enqueue(list.map((p) => p.src), { ...(mode.value ? { mode: mode.value } : {}), ...(autoTemplate.value ? { template: autoTemplate.value } : {}), force: force.value });
    enqueueErrors.value = r.errors;
    // 加不进来的留在「待提取」里，方便看原因后移除
    const bad = new Set(r.errors.map((e) => e.index));
    picked.value = list.filter((_, i) => bad.has(i));
    await load();
    if (!r.ids.length && !r.existing.length) {
      steps.fail('source', r.errors[0]?.error || i18nT('没有可提取的素材'));
      return;
    }
    const summary = [
      r.ids.length ? i18nT('加入 {n} 条', { n: r.ids.length }) : '',
      r.existing.length ? i18nT('{n} 条之前提过（勾「强制重新提取」可重提）', { n: r.existing.length }) : '',
      r.errors.length ? i18nT('{n} 条加不进来', { n: r.errors.length }) : '',
    ].filter(Boolean).join(' · ');
    steps.done('source', summary);
    if (r.ids.length) {
      steps.resetAfter('source');
      track(r.ids, true);
      steps.start('extract');
      steps.set('extract', { estimateSec: 60 * r.ids.length, progressAt: Date.now() });
    } else {
      await openItem(r.existing[0]);
    }
  } catch (e) {
    steps.fail('source', e);
  } finally {
    starting.value = false;
  }
}

// ── 第 2 步 ──

async function retry(ids: string[]): Promise<void> {
  try {
    const r = await trApi.retry(ids);
    await load();
    if (r.ids.length) {
      track(r.ids);
      steps.start('extract');
    }
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function retryBatch(): Promise<void> {
  await retry(failedInBatch.value);
}

async function cancel(ids: string[]): Promise<void> {
  try {
    await trApi.cancel(ids);
    await load();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function cancelBatch(): Promise<void> {
  const ids = batchRows.value.filter(isActive).map((r) => r.id);
  if (ids.length) await cancel(ids);
}

async function removeItems(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const ok = await hub.confirm(i18nT('删除 {n} 条文案记录？只删本工作台里的记录，不动你的媒体文件和已写出的旁路文件。', { n: ids.length }), { danger: true });
  if (!ok) return;
  try {
    await trApi.remove(ids);
    if (current.value && ids.includes(current.value.id)) current.value = null;
    checked.value = checked.value.filter((id) => !ids.includes(id));
    batch.value = batch.value.filter((id) => !ids.includes(id));
    await load();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

// ── 第 3 步 ──

async function openItem(id: string, opts: { quiet?: boolean } = {}): Promise<void> {
  if (!id) return;
  if (current.value?.id !== id && editorDirty.value) {
    if (opts.quiet) return;
    if (!(await hub.confirm(i18nT('当前这条有没保存的修改，切换会丢掉。继续？')))) return;
  }
  try {
    const it = await trApi.get(id);
    if (it.status !== 'done') {
      if (!opts.quiet) hub.toast('info', i18nT('这条还没提取完成'));
      return;
    }
    current.value = it;
    lastExport.value = '';
    steps.done('organize', it.title);
    steps.reset('export');
    await goStep('organize');
  } catch (e) {
    if (!opts.quiet) hub.toast('error', errorMessage(e));
  }
}

function applyItem(it: TranscriptItem): void {
  current.value = it;
  patchRow({ id: it.id, title: it.title, updatedAt: it.updatedAt, analyses: it.analyses?.length || 0 });
}

async function saveEdits(patch: { title: string; polished: string; segments: Array<{ start: number; end: number; text: string }> }): Promise<void> {
  if (!current.value) return;
  busy.value = true;
  try {
    const r = await trApi.save(current.value.id, patch);
    applyItem(r.item);
    hub.toast('success', r.sidecars.length ? i18nT('已保存，旁路文件已同步更新') : i18nT('已保存'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

async function repolish(extra: string): Promise<void> {
  const it = current.value;
  if (!it) return;
  if (editorDirty.value && !(await hub.confirm(i18nT('重新精校会覆盖精校文案框里没保存的修改。继续？')))) return;
  busy.value = true;
  steps.start('organize');
  steps.set('organize', { estimateSec: 60 });
  try {
    const r = await hub.runTask({ type: 'transcript', title: i18nT('重新精校：{p0}', { p0: it.title }), platform: it.platform, estimateSec: 60, page: 'transcripts', ref: it.id }, async (t) => {
      t.stage(i18nT('模型精校中（原话逐段核对）'));
      return trApi.polish(it.id, extra || undefined);
    });
    applyItem(r.item);
    steps.done('organize', r.notes.length ? r.notes.join(' · ') : i18nT('精校完成'));
  } catch (e) {
    steps.fail('organize', e);
  } finally {
    busy.value = false;
  }
}

async function runTemplate(v: { template: string; extra: string; platforms: string[] }): Promise<void> {
  const it = current.value;
  if (!it) return;
  busy.value = true;
  steps.start('organize');
  steps.set('organize', { estimateSec: 90 });
  try {
    const r = await hub.runTask({ type: 'transcript', title: i18nT('文案分析：{p0}', { p0: it.title }), platform: it.platform, estimateSec: 90, page: 'transcripts', ref: it.id }, async (t) => {
      t.stage(i18nT('模型分析中（结果会回逐字稿核对）'));
      return trApi.analyze(it.id, v.template, { ...(v.extra ? { extra: v.extra } : {}), ...(v.platforms.length ? { platforms: v.platforms } : {}) });
    });
    applyItem(r.item);
    const w = r.analysis.warnings || [];
    steps.done('organize', w.length ? [r.analysis.name, ...w].join(' · ') : r.analysis.name);
  } catch (e) {
    steps.fail('organize', e);
  } finally {
    busy.value = false;
  }
}

async function removeAnalysis(analysisId: string): Promise<void> {
  if (!current.value) return;
  try {
    applyItem((await trApi.removeAnalysis(current.value.id, analysisId)).item);
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function savePreset(p: { id?: string; name: string; instruction: string }): Promise<void> {
  try {
    presets.value = (await trApi.savePreset(p)).presets;
    hub.toast('success', i18nT('预设已保存'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function removePreset(id: string): Promise<void> {
  if (!(await hub.confirm(i18nT('删除这个自定义预设？已生成的结果不受影响。'), { danger: true }))) return;
  try {
    presets.value = (await trApi.removePreset(id)).presets;
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

/** L14：带入发布页（只填草稿；发布由你本人在平台上点） */
function toPublish(v: { caption: string; title: string }): void {
  const it = current.value;
  if (!it) return;
  const media = it.kind === 'image' ? (it.images?.length ? it.images : [it.mediaPath || '']) : it.kind === 'video' ? [it.mediaPath || ''] : [];
  hub.go('publish', { caption: v.caption.slice(0, 20_000), title: (v.title || it.title).slice(0, 200), media: media.filter(Boolean).join('\n') });
}

// ── 第 4 步 ──

async function exportOne(format: 'txt' | 'srt' | 'md' | 'json'): Promise<void> {
  const it = current.value;
  if (!it) return;
  exporting.value = true;
  steps.start('export');
  try {
    const r = await trApi.exportOne(it.id, format);
    if (!r.file) {
      steps.reset('export');
      return;
    }
    lastExport.value = r.file;
    steps.done('export', r.file);
  } catch (e) {
    steps.fail('export', e);
  } finally {
    exporting.value = false;
  }
}

async function writeSidecar(): Promise<void> {
  const it = current.value;
  if (!it) return;
  exporting.value = true;
  steps.start('export');
  try {
    const r = await trApi.sidecar(it.id);
    if (!r.files.length) {
      steps.fail('export', i18nT('同名文件都是你自己的，没有覆盖，也没写新文件'));
      return;
    }
    current.value = { ...it, sidecars: [...new Set([...(it.sidecars || []), ...r.files])] };
    lastExport.value = r.files.join(' · ');
    steps.done('export', lastExport.value);
  } catch (e) {
    steps.fail('export', e);
  } finally {
    exporting.value = false;
  }
}

async function exportXlsx(): Promise<void> {
  exporting.value = true;
  try {
    const ids = checkedDone.value.length ? checkedDone.value : doneInScope.value.map((r) => r.id);
    const r = await hub.runTask({ type: 'export', title: i18nT('导出文案总表'), estimateSec: 5, page: 'transcripts' }, async () => trApi.exportXlsx(ids));
    if (r.file) hub.toast('success', i18nT('已导出 {n} 条：{p0}', { n: r.rows, p0: r.file }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    exporting.value = false;
  }
}

// ── 跨页带入（汇总库「提文案」、发布页等） ──

async function applyQuery(q: Record<string, string | undefined>): Promise<void> {
  if (q.transcript) {
    await openItem(q.transcript);
    return;
  }
  const add: PickedSource[] = [];
  if (q.item) {
    add.push({ key: `li:${q.item}`, label: q.title || q.item, kind: 'video', ...(q.platform ? { platform: q.platform } : {}), src: { itemId: q.item, ...(q.title ? { title: q.title } : {}) } });
  } else if (q.media) {
    for (const p of q.media.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 50)) {
      const kind = /\.(jpe?g|png|webp)$/i.test(p) ? 'image' : /\.(mp3|m4a|wav|aac|flac|ogg|opus)$/i.test(p) ? 'audio' : 'video';
      add.push({ key: `f:${p}`, label: p.split(/[\\/]/).pop() || p, kind, src: { mediaPath: p, ...(q.platform ? { platform: q.platform } : {}) } });
    }
  }
  if (!add.length) return;
  const keys = new Set(picked.value.map((x) => x.key));
  picked.value = [...picked.value, ...add.filter((x) => !keys.has(x.key))].slice(0, 50);
  steps.reset('source');
  await goStep('source');
}

// 同一页面再次带入不会重新挂载：盯着 query
watch(() => hub.query.value, (q) => { void applyQuery(q || {}); }, { deep: true });

onMounted(async () => {
  await load();
  // 上次没跑完的（或后台续跑的）接着看进度
  const active = rows.value.filter(isActive).map((r) => r.id);
  if (active.length) {
    track(active, true);
    steps.start('extract');
  }
  off = hub.on('tr.progress', (ev: Partial<TranscriptSummary> & { id: string }) => {
    if (!ev || typeof ev.id !== 'string') return;
    const was = rows.value.find((r) => r.id === ev.id);
    if (!was) { void load(); return; }
    patchRow(ev);
    if (isActive(was) && ev.status && !isActive({ status: ev.status })) void load();
  });
  pollTimer = setInterval(() => { void poll(); }, 2000);
  await applyQuery(hub.query.value || {});
});

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
  off?.();
});
</script>

<style scoped>
.tr-flow { display: grid; gap: 14px; }
.tr-setup-card { margin-bottom: 10px; }
.tr-opts { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); align-items: end; margin: 10px 0; }
.tr-opts .ch-check { grid-column: 1 / -1; }
.tr-errs { margin: 8px 0 0; padding: 0; list-style: none; display: grid; gap: 4px; }
.tr-hist-head { margin: 10px 0 6px; align-items: center; }
.tr-title { max-width: 360px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tr-status { min-width: 160px; }
.tr-status small { display: block; color: var(--color-text-secondary); font-size: 12px; }
.tr-status small.tr-err { color: var(--color-danger); max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tr-bar { height: 4px; border-radius: var(--radius-pill); background: var(--color-bg-hover); overflow: hidden; margin-bottom: 2px; }
.tr-bar span { display: block; height: 100%; background: var(--color-brand); transition: width 0.3s; }
.tr-act { text-align: end; white-space: nowrap; }
tr.sel td { background: var(--color-bg-hover); }
.tr-pick-one { min-width: 320px; flex: 1; }
.tr-path { font-size: 12px; word-break: break-all; }
.grow { flex: 1; }
</style>
