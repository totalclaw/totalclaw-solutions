<template>
  <div class="mm-pda" data-assist="progress" data-test="mm-assist-progress-entry">
    <div class="mm-pda__line">
      <label class="mm-pda__label" :for="inputId"><i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('一句话说进展') }}</label>
      <input
        :id="inputId"
        v-model="text"
        type="text"
        maxlength="500"
        :placeholder="kind === 'complete' ? $t('例如：两批都核完了，记录放在共享盘') : $t('例如：第一批核完了，第二批周五前弄完')"
        data-test="mm-assist-progress-text"
        @keydown.enter.prevent="run"
      />
      <button type="button" class="ss-btn sm" :disabled="busy || !text.trim()" data-test="mm-assist-progress-run" @click="run">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-magic-line'" aria-hidden="true"></i>{{ $t('AI 帮我整理') }}
      </button>
    </div>
    <AssistCard
      v-if="open"
      :title="kind === 'complete' ? $t('AI 整理的完成说明') : $t('AI 整理的进展')"
      :busy="busy"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-progress"
      @regenerate="run"
      @close="close"
    >
      <template v-if="draft">
        <p v-if="kind === 'progress'" class="mm-pda__pct">{{ $t('完成百分比') }} <b data-test="mm-assist-progress-percent">{{ draft.percent }}%</b></p>
        <p class="mm-pda__note" data-test="mm-assist-progress-note">{{ draft.note || '—' }}</p>
        <p v-if="kind === 'progress' && draft.complete" class="mm-pda__done" data-test="mm-assist-progress-done">
          <i class="ri-check-double-line" aria-hidden="true"></i>{{ $t('听起来这件事已经做完了') }}
        </p>
        <div v-if="draft.hints.length" class="mm-pda__hints" data-test="mm-assist-progress-hints">
          <span>{{ $t('建议你再补充') }}</span>
          <ul><li v-for="(h, i) in draft.hints" :key="i">{{ h }}</li></ul>
        </div>
      </template>
      <template v-if="draft" #footer>
        <button type="button" class="ss-btn sm primary" data-test="mm-assist-progress-fill" @click="fill">{{ $t('填进表单') }}</button>
        <button
          v-if="kind === 'progress' && draft.complete && canComplete"
          type="button"
          class="ss-btn sm"
          data-test="mm-assist-progress-to-complete"
          @click="toComplete"
        >{{ $t('改为标记完成') }}</button>
        <small class="ss-muted">{{ $t('填进去以后还能改，点提交才会交上去') }}</small>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 「一句话说进展」（2.2.0 智能体助手）：在更新进度 / 标记完成的表单里，执行人随口说一句，AI 整理成完成百分比和进展说明。
 * 只出草稿：「填进表单」把百分比和说明填进原来的表单，交不交、改不改由人定，点原来的「提交进度 / 确认完成」才走 task.progress / task.complete。
 * 和表单同一个权限（表单显示它才显示）；换了任务结果作废。
 */
import { ref, watch } from 'vue';
import type { MmAssistProgressDraft } from '../../../shared/meetingMgmt/types';
import AssistCard from './AssistCard.vue';
import { errorMessage, mm } from './shared';
import { pct } from './pagesLogic';

const props = withDefaults(defineProps<{
  taskId: string;
  /** 在哪个表单里：更新进度 / 标记完成 */
  kind?: 'progress' | 'complete';
  /** 当前身份能标记完成（task.get 的 can.complete）：AI 判断已经做完时才给「改为标记完成」 */
  canComplete?: boolean;
}>(), { kind: 'progress', canComplete: false });
const emit = defineEmits<{
  (e: 'fill', v: { percent: number; note: string }): void;
  (e: 'to-complete', v: { note: string }): void;
}>();

const inputId = `mm-pda-${Math.random().toString(36).slice(2, 9)}`;
const text = ref('');
const open = ref(false);
const busy = ref(false);
const error = ref('');
const draft = ref<MmAssistProgressDraft | null>(null);
let seq = 0;

function normalize(r: Partial<MmAssistProgressDraft> | null | undefined): MmAssistProgressDraft {
  return {
    percent: pct(r?.percent),
    note: String(r?.note ?? ''),
    complete: !!r?.complete,
    hints: Array.isArray(r?.hints) ? r!.hints.map((h) => String(h)).filter(Boolean) : [],
  };
}

async function run(): Promise<void> {
  const said = text.value.trim();
  if (!said || busy.value) return;
  const my = ++seq;
  const id = props.taskId;
  open.value = true;
  busy.value = true;
  error.value = '';
  draft.value = null;
  try {
    const r = await mm<MmAssistProgressDraft>('assist.progress.draft', { taskId: id, text: said, kind: props.kind });
    if (my !== seq || id !== props.taskId) return;
    draft.value = normalize(r);
  } catch (e) {
    if (my === seq) error.value = errorMessage(e);
  } finally {
    if (my === seq) busy.value = false;
  }
}

function close(): void {
  seq += 1;
  open.value = false;
  busy.value = false;
  error.value = '';
  draft.value = null;
}

function fill(): void {
  if (!draft.value) return;
  emit('fill', { percent: draft.value.percent, note: draft.value.note });
}
function toComplete(): void {
  if (!draft.value) return;
  emit('to-complete', { note: draft.value.note });
}

// 换了任务：草稿作废（不能把上一个任务的进展填进这个任务）
watch(() => props.taskId, () => { close(); text.value = ''; });
</script>

<style scoped>
.mm-pda { display: grid; gap: 8px; }
.mm-pda__line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-pda__label { display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; color: var(--color-text-secondary); white-space: nowrap; }
.mm-pda__label i { color: var(--color-brand); }
.mm-pda__line input { flex: 1; min-width: 180px; height: var(--mm-ctl-h, 34px); padding: 0 11px; border-radius: var(--mm-ctl-r, 8px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13px; }
.mm-pda__line input:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-pda__pct, .mm-pda__note, .mm-pda__done { margin: 0; }
.mm-pda__pct b { font-variant-numeric: tabular-nums; }
.mm-pda__note { white-space: pre-wrap; }
.mm-pda__done { display: inline-flex; align-items: center; gap: 4px; color: var(--color-success); font-size: 12.5px; }
.mm-pda__hints { display: grid; gap: 2px; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-pda__hints ul { margin: 0; padding-inline-start: 18px; }
.spin { animation: mm-pda-spin 1s linear infinite; }
@keyframes mm-pda-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
