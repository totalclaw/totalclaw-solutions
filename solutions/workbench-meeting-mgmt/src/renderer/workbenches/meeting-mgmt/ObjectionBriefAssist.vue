<template>
  <div class="mm-oba" data-assist="objection">
    <button v-if="!open" type="button" class="ss-btn sm mm-oba__run" data-test="mm-assist-objection-run" @click="run">
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('AI 整理处理材料') }}
    </button>
    <AssistCard
      v-else
      :title="$t('处理材料')"
      :sub="$t('帮你理清来龙去脉，怎么处理由你定')"
      :busy="busy"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-objection"
      @regenerate="run"
      @close="close"
    >
      <template v-if="brief">
        <section class="mm-oba__sec" data-test="mm-assist-objection-background">
          <h5>{{ $t('会上怎么定的') }}</h5>
          <p v-if="brief.background">{{ brief.background }}</p>
          <p v-else class="ss-muted">{{ $t('这个任务不是从会议来的，没有会上的记录可查') }}</p>
          <ul v-if="brief.backgroundCitations.length" class="mm-oba__cites">
            <li v-for="(c, i) in brief.backgroundCitations" :key="i" :title="c.quote" :data-test="`mm-assist-objection-cite-${i}`">
              <i class="ri-double-quotes-l" aria-hidden="true"></i>
              <b v-if="c.speakerName">{{ c.speakerName }}</b><span v-if="c.speakerName" aria-hidden="true">·</span>
              <span class="q">{{ c.quote }}</span>
            </li>
          </ul>
        </section>
        <section class="mm-oba__sec" data-test="mm-assist-objection-points">
          <h5>{{ $t('异议要点') }}</h5>
          <p>{{ brief.objection || '—' }}</p>
        </section>
        <section v-if="brief.impact.length" class="mm-oba__sec" data-test="mm-assist-objection-impact">
          <h5>{{ $t('影响') }}</h5>
          <ul class="mm-oba__facts"><li v-for="(x, i) in brief.impact" :key="i">{{ x }}</li></ul>
        </section>
        <section v-if="hasDrafts" class="mm-oba__sec" data-test="mm-assist-objection-drafts">
          <h5>{{ $t('回复草稿') }}</h5>
          <p v-if="brief.adoptDraft" class="mm-oba__draft"><b>{{ adoptLabel }}</b>{{ brief.adoptDraft }}</p>
          <p v-if="brief.rejectDraft" class="mm-oba__draft"><b>{{ rejectLabel }}</b>{{ brief.rejectDraft }}</p>
        </section>
      </template>
      <template v-if="hasDrafts" #footer>
        <button v-if="brief!.adoptDraft" type="button" class="ss-btn sm" data-test="mm-assist-objection-use-adopt" @click="use('adopt')">{{ $t('用采纳回复') }}</button>
        <button v-if="brief!.rejectDraft" type="button" class="ss-btn sm" data-test="mm-assist-objection-use-reject" @click="use('reject')">{{ $t('用驳回回复') }}</button>
        <small class="ss-muted">{{ $t('只填进说明框，点「确认」才会提交') }}</small>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 异议复核 / 回应 / 裁决的处理材料（2.2.0 智能体助手）：会上怎么定的（带会上原话）、异议要点、影响（代码算的事实），
 * 外加两种处理的回复草稿。只读（assist.objection.brief 不改数据）；「用采纳回复 / 用驳回回复」只把草稿填进原来的说明框，
 * 处理结果仍由人点原来的「确认」提交。引用在这里只展示，不跳转。
 * 部门负责人回应驳回那一步没有说明框：只看材料，不给两个填写按钮（fillable=false）。
 */
import { computed, ref, watch } from 'vue';
import type { MmAssistObjectionBrief } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import AssistCard from './AssistCard.vue';
import { errorMessage, mm } from './shared';

const props = withDefaults(defineProps<{
  taskId: string;
  /** 这一步有说明框可以填（复核 / 裁决）；回应驳回那一步没有 */
  fillable?: boolean;
  /** 裁决时「采纳 / 驳回」对应「按异议调整 / 维持原方案」 */
  arbitrating?: boolean;
}>(), { fillable: false, arbitrating: false });
const emit = defineEmits<{ (e: 'use', kind: 'adopt' | 'reject', text: string): void }>();

const open = ref(false);
const busy = ref(false);
const error = ref('');
const brief = ref<MmAssistObjectionBrief | null>(null);
const hasDrafts = computed(() => props.fillable && !!brief.value && !!(brief.value.adoptDraft || brief.value.rejectDraft));
const adoptLabel = computed(() => (props.arbitrating ? i18nT('按异议调整：') : i18nT('采纳：')));
const rejectLabel = computed(() => (props.arbitrating ? i18nT('维持原方案：') : i18nT('驳回：')));
let seq = 0;

function normalize(r: Partial<MmAssistObjectionBrief> | null | undefined): MmAssistObjectionBrief {
  const strs = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean) : []);
  return {
    background: String(r?.background ?? ''),
    backgroundCitations: (Array.isArray(r?.backgroundCitations) ? r!.backgroundCitations : [])
      .filter((c) => c && typeof c.quote === 'string' && c.quote.trim()),
    objection: String(r?.objection ?? ''),
    impact: strs(r?.impact),
    adoptDraft: String(r?.adoptDraft ?? '').trim(),
    rejectDraft: String(r?.rejectDraft ?? '').trim(),
  };
}

async function run(): Promise<void> {
  if (busy.value) return;
  const my = ++seq;
  const id = props.taskId;
  open.value = true;
  busy.value = true;
  error.value = '';
  brief.value = null;
  try {
    const r = await mm<MmAssistObjectionBrief>('assist.objection.brief', { taskId: id });
    if (my !== seq || id !== props.taskId) return;
    brief.value = normalize(r);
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
  brief.value = null;
}

function use(kind: 'adopt' | 'reject'): void {
  const text = kind === 'adopt' ? brief.value?.adoptDraft : brief.value?.rejectDraft;
  if (text) emit('use', kind, text);
}

watch(() => props.taskId, close);
</script>

<style scoped>
.mm-oba { display: grid; gap: 8px; min-width: 0; }
.mm-oba__run { justify-self: start; }
.mm-oba__sec { display: grid; gap: 4px; min-width: 0; }
.mm-oba__sec h5 { margin: 0; font-size: 12.5px; font-weight: 700; color: var(--color-text-secondary); }
.mm-oba__sec p { margin: 0; white-space: pre-wrap; }
.mm-oba__cites { list-style: none; margin: 2px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.mm-oba__cites li { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 2px 8px; border-radius: var(--radius-pill); border: 1px solid var(--color-border-subtle); background: var(--color-bg-card); font-size: 12px; color: var(--color-text-secondary); }
.mm-oba__cites li i { flex: none; color: var(--color-brand); }
.mm-oba__cites li b { flex: none; color: var(--color-text-primary); font-weight: 600; }
.mm-oba__cites .q { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-oba__facts { margin: 0; padding-inline-start: 18px; display: grid; gap: 2px; }
.mm-oba__draft b { font-weight: 600; margin-inline-end: 4px; }
</style>
