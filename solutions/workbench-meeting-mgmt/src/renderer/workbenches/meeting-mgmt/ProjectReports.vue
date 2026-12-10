<template>
  <div class="mm-prp" data-test="mm-project-reports">
    <div class="mm-prp__bar">
      <p class="ss-muted">{{ canGenerate ? $t('每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。', { n: cycleDays }) : $t('每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。', { n: cycleDays }) }}</p>
      <span class="grow"></span>
      <button v-if="props.canGenerate" type="button" class="ss-btn primary sm" :disabled="busy" data-test="mm-report-generate" @click="generate">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-file-chart-line'"></i>{{ busy ? $t('生成中… {s} 秒', { s: elapsed }) : $t('生成一份进度报告') }}
      </button>
    </div>
    <p v-if="busy && elapsed > 60" class="ss-note warn"><i class="ri-time-line"></i>{{ $t('比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。') }}</p>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <p v-if="!reports.length" class="ss-empty">{{ $t('还没有进度报告') }}</p>
    <!-- 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 -->
    <div v-else class="mm-prp__stack">
      <div class="mm-prp__strip" :class="{ overflow: canScroll.left || canScroll.right }">
        <button v-if="canScroll.left || canScroll.right" type="button" class="mm-prp__nav" :disabled="!canScroll.left" :aria-label="$t('向左滚动')" data-test="mm-report-prev" @click="scrollBy(-1)"><i class="ri-arrow-left-s-line"></i></button>
        <ul ref="listEl" class="mm-prp__list" role="listbox" aria-orientation="horizontal" :aria-label="$t('进度报告列表')" @scroll.passive="measure" @wheel="onWheel" @keydown="onKey">
          <li v-for="r in reports" :key="r.id">
            <button type="button" role="option" :tabindex="r.id === current?.id ? 0 : -1" :aria-selected="r.id === current?.id" :class="{ on: r.id === current?.id }" :data-id="r.id" :data-test="`mm-report-${r.id}`" @click="pick(r.id)">
              <strong>{{ r.periodFrom && r.periodTo ? `${fmtMd(r.periodFrom)} ~ ${fmtMd(r.periodTo)}` : fmtMs(r.generatedAt) }}</strong>
              <small>{{ $t('完成率 {p}% · 逾期 {n}', { p: pct(r.stats?.completionRate), n: r.stats?.overdue ?? 0 }) }}</small>
            </button>
          </li>
        </ul>
        <button v-if="canScroll.left || canScroll.right" type="button" class="mm-prp__nav" :disabled="!canScroll.right" :aria-label="$t('向右滚动')" data-test="mm-report-next" @click="scrollBy(1)"><i class="ri-arrow-right-s-line"></i></button>
      </div>
      <ReportView v-if="current" :report="current" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 项目详情「进度报告」页签：每周汇总报告 + Markdown 正文，可手动生成一份（project.report.generate）。
 * 2026-12-02 改上下结构：上面一行日期卡片（新的在左），放不下就左右滚动（两端箭头 / 触控板 / 鼠标滚轮 / ← →），下面是选中的报告。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmProject, MmReport } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import ReportView from './ReportView.vue';
import { errorMessage, mm, mmBoot } from './shared';
import { fmtMd, fmtMs, pct } from './pagesLogic';

const props = withDefaults(defineProps<{ project: MmProject; focusReportId?: string; canGenerate?: boolean }>(), { focusReportId: '', canGenerate: false });
const emit = defineEmits<{ (e: 'changed'): void }>();

const notif = useNotificationStore();
const busy = ref(false);
const error = ref('');
const elapsed = ref(0);
const currentId = ref('');
const extra = ref<MmReport | null>(null);
let tick: ReturnType<typeof setInterval> | null = null;

const reports = computed(() => {
  const list = [...(props.project.weeklyReports ?? [])];
  if (extra.value && !list.some((r) => r.id === extra.value!.id)) list.push(extra.value);
  return list.sort((a, b) => b.generatedAt - a.generatedAt);
});
const current = computed(() => reports.value.find((r) => r.id === currentId.value) ?? reports.value[0] ?? null);
const cycleDays = computed(() => mmBoot.value?.settings.reportCycleDays ?? 7);

// 换了项目 / 通知指定了另一份报告才重选。两个来源分开写：写成返回数组的 getter 每次都是新数组，
// 项目数据一刷新（同一项目）也会触发，正在看的旧报告就被拉回最新一份
watch([() => props.project.id, () => props.focusReportId], () => {
  currentId.value = props.focusReportId && reports.value.some((r) => r.id === props.focusReportId) ? props.focusReportId : '';
}, { immediate: true });
watch(() => props.project.id, () => { extra.value = null; error.value = ''; });

// ── 日期卡片一行放不下：左右滚动 ──
const listEl = ref<HTMLElement | null>(null);
const canScroll = reactive({ left: false, right: false });
/** RTL 下 scrollLeft 从 0 往负数走，按绝对值算 */
function measure(): void {
  const el = listEl.value;
  if (!el) { canScroll.left = false; canScroll.right = false; return; }
  const max = el.scrollWidth - el.clientWidth;
  const x = Math.abs(el.scrollLeft);
  const rtl = getComputedStyle(el).direction === 'rtl';
  const atStart = x <= 1;
  const atEnd = x >= max - 1;
  canScroll.left = max > 1 && (rtl ? !atEnd : !atStart);
  canScroll.right = max > 1 && (rtl ? !atStart : !atEnd);
}
function scrollBy(dir: -1 | 1): void {
  const el = listEl.value;
  if (!el) return;
  el.scrollBy({ left: dir * Math.max(160, el.clientWidth * 0.8), behavior: 'smooth' });
}
/** 竖着滚滚轮也能横着翻（触控板本来就能横滑，不拦） */
function onWheel(ev: WheelEvent): void {
  const el = listEl.value;
  if (!el || el.scrollWidth <= el.clientWidth || Math.abs(ev.deltaY) <= Math.abs(ev.deltaX)) return;
  el.scrollLeft += ev.deltaY;
  ev.preventDefault();
}
function reveal(id: string): void {
  void nextTick(() => {
    const btn = listEl.value?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
    btn?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  });
}
function pick(id: string): void {
  currentId.value = id;
  reveal(id);
}
/** ← → Home End 在卡片间换选中（RTL 左右对调） */
function onKey(ev: KeyboardEvent): void {
  const list = reports.value;
  if (!list.length) return;
  const rtl = listEl.value ? getComputedStyle(listEl.value).direction === 'rtl' : false;
  const i = Math.max(0, list.findIndex((r) => r.id === current.value?.id));
  let j = i;
  if (ev.key === 'ArrowRight') j = rtl ? i - 1 : i + 1;
  else if (ev.key === 'ArrowLeft') j = rtl ? i + 1 : i - 1;
  else if (ev.key === 'Home') j = 0;
  else if (ev.key === 'End') j = list.length - 1;
  else return;
  ev.preventDefault();
  j = Math.max(0, Math.min(list.length - 1, j));
  pick(list[j]!.id);
  void nextTick(() => listEl.value?.querySelector<HTMLElement>(`[data-id="${CSS.escape(list[j]!.id)}"]`)?.focus());
}
// 宽度变了（窗口缩放、侧栏开合）重新判断要不要箭头；列表元素随有没有报告出现 / 消失
const ro: ResizeObserver | null = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measure()) : null;
watch(listEl, (el, old) => { if (old) ro?.unobserve(old); if (el) ro?.observe(el); measure(); });
onMounted(measure);
watch(() => reports.value.length, () => { void nextTick(measure); });
// 从通知点进来定位到某份报告：滚到它
watch(() => current.value?.id, (id) => { if (id) reveal(id); });

async function generate(): Promise<void> {
  busy.value = true;
  error.value = '';
  elapsed.value = 0;
  const started = Date.now();
  tick = setInterval(() => { elapsed.value = Math.floor((Date.now() - started) / 1000); }, 1000);
  try {
    const r = await mm<MmReport>('project.report.generate', { id: props.project.id });
    if (r?.id) {
      extra.value = r;
      currentId.value = r.id;
    }
    notif.success(i18nT('进度报告已生成'));
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
    if (tick) clearInterval(tick);
    tick = null;
  }
}
onBeforeUnmount(() => { if (tick) clearInterval(tick); ro?.disconnect(); });
</script>

<style scoped>
.mm-prp { display: grid; gap: 12px; }
.mm-prp__bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mm-prp__bar .grow { flex: 1; }
.mm-prp__bar .ss-muted { margin: 0; }
.mm-prp__stack { display: grid; gap: 16px; min-width: 0; }
.mm-prp__strip { display: flex; align-items: stretch; gap: 6px; min-width: 0; }
.mm-prp__list { list-style: none; margin: 0; padding: 2px; display: flex; gap: 8px; flex: 1; min-width: 0; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: thin; }
.mm-prp__list li { flex: 0 0 auto; scroll-snap-align: start; }
.mm-prp__list button { width: 186px; height: 100%; display: grid; gap: 2px; padding: 9px 12px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-card); text-align: start; cursor: pointer; font: inherit; color: var(--color-text-primary); transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease; }
.mm-prp__list button:hover { border-color: color-mix(in srgb, var(--color-brand) 44%, var(--color-border)); }
.mm-prp__list button.on { border-color: var(--color-brand); background: var(--color-brand-subtle); }
.mm-prp__list button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-prp__list strong { font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mm-prp__list small { font-size: 12px; color: var(--color-text-secondary); white-space: nowrap; }
.mm-prp__nav { flex: 0 0 32px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-card); color: var(--color-text-secondary); font-size: 18px; cursor: pointer; display: grid; place-items: center; transition: transform var(--mm-t-fast) var(--mm-ease-out), color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease; }
.mm-prp__nav:hover:not(:disabled) { color: var(--color-brand); border-color: var(--color-brand); }
.mm-prp__nav:disabled { opacity: .35; cursor: default; }
[dir='rtl'] .mm-prp__nav i { transform: scaleX(-1); }
.spin { animation: mm-prp-spin 1s linear infinite; }
@keyframes mm-prp-spin { to { transform: rotate(360deg); } }
</style>
