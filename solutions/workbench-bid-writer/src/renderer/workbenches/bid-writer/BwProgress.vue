<template>
  <nav class="bw-progress" :class="{ busy: running }" :aria-label="$t('流程进度')" :data-step-tabs="tabGroup">
    <div class="bw-progress__meta">
      <strong>{{ $t('标书制作进度') }}</strong>
      <em v-if="running" class="bw-progress__live" :class="{ suspect: watchdog.suspect.value }">
        <i :class="watchdog.suspect.value ? 'ri-timer-flash-line' : 'ri-loader-4-line bw-spin'"></i>{{ live?.message || $t('进行中') }}{{ elapsedLabel }}
      </em>
      <em v-else-if="doneCount === metas.length" class="bw-progress__live ok"><i class="ri-check-double-line"></i>{{ $t('全部完成') }}</em>
      <em v-else-if="failedIndex >= 0" class="bw-progress__live bad"><i class="ri-error-warning-line"></i>{{ $t('第 {n} 步失败', { n: failedIndex + 1 }) }}</em>
    </div>
    <!-- 步骤页签（2026-12-14 用户要求）：选中那一页左、右、顶三边高亮，不要底部下划线；
         原来共享步骤条下面那行「进度条 · 第 n/6 步 · 上一步 / 下一步」去掉 —— 点页签就能切，那行是重复的 -->
    <div class="bw-tabs" role="tablist">
      <button
        v-for="s in barSteps" :key="s.id" type="button" role="tab"
        class="bw-tab" :class="{ on: viewId === s.id, done: s.done, running: s.running, failed: s.failed }"
        :aria-selected="viewId === s.id"
        @click="pick(s.id)"
      >
        <span class="n"><i v-if="s.done" class="ri-check-line"></i><template v-else>{{ s.id }}</template></span>
        <span class="tx">{{ s.label }}<small v-if="s.sub">{{ s.sub }}</small></span>
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
/**
 * 粘性进度条：始终留在视口顶部（UX 硬规则二）。步骤是一排页签（本工作台自己画：共享的
 * WorkbenchStepBar 自带「进度条 · 第 n 步 · 上一步下一步」那一行，用户要求去掉）；状态行是标书特有的：
 * 进行中显示主进程推来的真实阶段文字 + 已耗时，用户能分清「慢」和「死」。
 *
 * 已耗时由看门狗（useStepWatchdog）从**正在跑那一步的 startedAt** 算：原来是 watch(running)
 * 时现记 Date.now() + setInterval，换 tab / 重挂载回来就归零。主进程的进度事件（live）= 心跳；
 * 跑过预计或 4 分钟没有进度就在这一行标「可能已超时」（主进程自带超时，这里不放动作按钮）。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { registerStepTabs, setActiveStep, unregisterStepTabs } from './bwStepTabs';
import { formatStepDuration, useStepWatchdog } from '../../composables/useStepWatchdog';
import { t as i18nT } from '../../i18n';
import type { StepKey, StepMeta, StepRuntime } from './shared';

const props = defineProps<{
  metas: StepMeta[];
  runtime: Record<StepKey, StepRuntime>;
  currentKey: StepKey;
  live: { message: string; done: number; total: number } | null;
}>();
const emit = defineEmits<{ (e: 'jump', key: StepKey): void }>();

/** 最长的一步是正文撰写：主进程 compose 超时 240 秒，预计按它给 */
const ESTIMATE_SEC = 240;

const currentIndex = computed(() => Math.max(0, props.metas.findIndex((m) => m.key === props.currentKey)));
const doneCount = computed(() => props.metas.filter((m) => props.runtime[m.key]?.state === 'done').length);
const runningRuntime = computed(() => {
  const m = props.metas.find((x) => props.runtime[x.key]?.state === 'running');
  return m ? props.runtime[m.key] : null;
});
const running = computed(() => !!runningRuntime.value);
const failedIndex = computed(() => props.metas.findIndex((m) => props.runtime[m.key]?.state === 'failed'));

const watchdog = useStepWatchdog({
  running: () => running.value,
  startedAt: () => runningRuntime.value?.startedAt,
  estimateMs: () => ESTIMATE_SEC * 1000,
  kind: 'llm',
});
// 主进程推来一条进度 = 一次心跳
watch(() => props.live, (v) => { if (v && running.value) watchdog.heartbeat(); }, { deep: true });

/** 页签用数字 id：第 i 步 = i + 1；done / 进行中 / 失败 来自各步真实运行态 */
const barSteps = computed(() => props.metas.map((m, i) => {
  const state = props.runtime[m.key]?.state;
  return {
    id: i + 1,
    label: m.title,
    done: state === 'done',
    running: state === 'running',
    failed: state === 'failed',
    sub: state === 'running' ? (watchdog.suspect.value ? i18nT('可能已超时') : i18nT('进行中')) : state === 'failed' ? i18nT('失败') : undefined,
  };
}));

/** 用户点选的页签；运行态推进 currentKey 时跟着走 */
const viewId = ref(currentIndex.value + 1);
/** 页签模式：步骤卡只显示当前选中的这一步（见 bwStepTabs.ts） */
const tabGroup = registerStepTabs(props.metas[currentIndex.value]?.key || '');
onBeforeUnmount(() => unregisterStepTabs(tabGroup));
watch(currentIndex, (i) => { viewId.value = i + 1; setActiveStep(tabGroup, props.metas[i]?.key || ''); });
function pick(id: number): void {
  viewId.value = id;
  setActiveStep(tabGroup, props.metas[id - 1]?.key || '');
  const key = props.metas[id - 1]?.key;
  if (key) emit('jump', key);
}

const elapsedLabel = computed(() => {
  const sec = watchdog.elapsedSec.value;
  const base = sec >= 3 ? ` · ${formatStepDuration(sec)}` : '';
  return watchdog.suspect.value ? `${base} · ${i18nT('可能已超时')}` : base;
});
</script>
