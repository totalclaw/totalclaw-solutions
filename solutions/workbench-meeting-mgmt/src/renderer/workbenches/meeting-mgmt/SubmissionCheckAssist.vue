<template>
  <div class="mm-sca" data-assist="check">
    <button v-if="!open" type="button" class="ss-btn sm mm-sca__run" data-test="mm-assist-check-run" @click="run">
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ reviewing ? $t('AI 对照交付标准核对') : $t('AI 验收核对') }}
    </button>
    <AssistCard
      v-else
      :title="reviewing ? $t('对照交付标准核对') : $t('验收核对')"
      :sub="reviewing ? $t('只作参考，批不批由你定') : $t('只作参考，验不验收由你定')"
      :busy="busy"
      :busy-text="$t('AI 正在对照交付标准逐条核对…')"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-check"
      @regenerate="run"
      @close="close"
    >
      <template v-if="result">
        <p v-if="result.summary" class="mm-sca__summary" data-test="mm-assist-check-summary">{{ result.summary }}</p>
        <ul v-if="result.items.length" class="mm-sca__items">
          <li v-for="(it, i) in result.items" :key="i" :data-test="`mm-assist-check-item-${i}`">
            <span class="mm-sca__v" :class="it.verdict" :data-test="`mm-assist-check-verdict-${i}`">{{ VERDICT[it.verdict] }}</span>
            <div>
              <b>{{ it.requirement }}</b>
              <small v-if="it.evidence">{{ it.evidence }}</small>
            </div>
          </li>
        </ul>
        <p v-else class="ss-muted">{{ $t('交付标准里没有能逐条核对的要求') }}</p>
        <p v-if="result.unreadable.length" class="mm-sca__unread" data-test="mm-assist-check-unreadable">
          <i class="ri-eye-line" aria-hidden="true"></i>{{ $t('这几个附件 AI 读不了，请自己看：{names}', { names: result.unreadable.join(i18nT('、')) }) }}
        </p>
        <div v-if="showReject" class="mm-sca__draft" data-test="mm-assist-check-reject-draft">
          <span>{{ $t('驳回理由草稿') }}</span>
          <p>{{ result.rejectDraft }}</p>
        </div>
      </template>
      <template v-if="showReject" #footer>
        <button type="button" class="ss-btn sm" data-test="mm-assist-check-use-reject" @click="useReject">{{ $t('用作驳回理由') }}</button>
        <small class="ss-muted">{{ $t('只填进驳回原因，不会直接驳回') }}</small>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 对照交付标准核对（2.2.0 智能体助手）：
 *  - 审批人看待审批的进展（带 submissionId）：「AI 对照交付标准核对」，逐条给 满足 / 缺少 / 说不清 和依据；
 *    有缺的给驳回理由草稿，「用作驳回理由」只填进原来的驳回原因框，驳不驳由人点「确认驳回」。
 *  - 任务负责人看已完成的任务（不带 submissionId）：「AI 验收核对」，核对最近一次生效的进展。
 * 只读：assist.progress.check 不改数据；换了任务 / 换了那次提交，结果作废。
 */
import { computed, ref, watch } from 'vue';
import type { MmAssistCheckItem, MmAssistSubmissionCheck } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import AssistCard from './AssistCard.vue';
import { errorMessage, mm } from './shared';

const props = withDefaults(defineProps<{
  taskId: string;
  /** 待审批的那次提交；不传 = 验收核对（最近一次生效的进展） */
  submissionId?: string;
  /** 能驳回（审批人）：有缺项时给「用作驳回理由」 */
  canReject?: boolean;
}>(), { submissionId: '', canReject: false });
const emit = defineEmits<{ (e: 'use-reject', text: string): void }>();

const VERDICT: Record<MmAssistCheckItem['verdict'], string> = {
  met: i18nT('满足'),
  missing: i18nT('缺少'),
  unclear: i18nT('说不清'),
};

const reviewing = computed(() => !!props.submissionId);
const open = ref(false);
const busy = ref(false);
const error = ref('');
const result = ref<MmAssistSubmissionCheck | null>(null);
const showReject = computed(() => reviewing.value && props.canReject && !!result.value?.rejectDraft.trim());
let seq = 0;

function normalize(r: Partial<MmAssistSubmissionCheck> | null | undefined): MmAssistSubmissionCheck {
  const items = Array.isArray(r?.items) ? r!.items : [];
  return {
    items: items
      .filter((x) => x && typeof x.requirement === 'string')
      .map((x) => ({
        requirement: x.requirement,
        verdict: x.verdict === 'met' || x.verdict === 'missing' ? x.verdict : 'unclear',
        evidence: String(x.evidence ?? ''),
      })),
    summary: String(r?.summary ?? ''),
    rejectDraft: String(r?.rejectDraft ?? ''),
    unreadable: Array.isArray(r?.unreadable) ? r!.unreadable.map((x) => String(x)).filter(Boolean) : [],
  };
}

async function run(): Promise<void> {
  if (busy.value) return;
  const my = ++seq;
  const id = props.taskId;
  const sub = props.submissionId;
  open.value = true;
  busy.value = true;
  error.value = '';
  result.value = null;
  try {
    const r = await mm<MmAssistSubmissionCheck>('assist.progress.check', { taskId: id, ...(sub ? { submissionId: sub } : {}) });
    if (my !== seq || id !== props.taskId || sub !== props.submissionId) return;
    result.value = normalize(r);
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
  result.value = null;
}

function useReject(): void {
  const text = result.value?.rejectDraft.trim();
  if (text) emit('use-reject', text);
}

watch([() => props.taskId, () => props.submissionId], close);
</script>

<style scoped>
.mm-sca { display: grid; gap: 8px; min-width: 0; }
.mm-sca__run { justify-self: start; }
.mm-sca__summary { margin: 0; font-weight: 600; }
.mm-sca__items { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.mm-sca__items li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px; align-items: start; }
.mm-sca__items li > div { display: grid; gap: 1px; min-width: 0; }
.mm-sca__items small { font-size: 12px; color: var(--color-text-secondary); white-space: pre-wrap; }
.mm-sca__v { display: inline-flex; align-items: center; padding: 0 7px; border-radius: var(--radius-2); font-size: 11.5px; font-weight: 700; line-height: 20px; white-space: nowrap; background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.mm-sca__v.met { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-sca__v.missing { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-sca__unread { margin: 0; display: flex; gap: 6px; align-items: baseline; font-size: 12.5px; color: var(--color-warning); }
.mm-sca__draft { display: grid; gap: 2px; padding: 8px 10px; border-radius: var(--radius-3); background: var(--color-bg-hover); }
.mm-sca__draft span { font-size: 12px; color: var(--color-text-secondary); }
.mm-sca__draft p { margin: 0; white-space: pre-wrap; }
</style>
