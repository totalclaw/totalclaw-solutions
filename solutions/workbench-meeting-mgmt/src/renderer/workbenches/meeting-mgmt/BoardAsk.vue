<template>
  <section class="mm-bask" data-test="mm-board-ask">
    <div class="mm-bask__head">
      <span class="mm-bask__ico" aria-hidden="true"><i class="ri-sparkling-2-line"></i></span>
      <h3>{{ $t('问看板') }}</h3>
      <small>{{ $t('用一句话问，AI 按看板上的数回答') }}</small>
    </div>
    <form class="mm-bask__bar" @submit.prevent="ask(q)">
      <label class="mm-bask__input">
        <i class="ri-question-answer-line" aria-hidden="true"></i>
        <input v-model="q" type="text" maxlength="200" :placeholder="$t('比如：哪个部门逾期最多？')" :aria-label="$t('问看板')" data-test="mm-board-ask-input" />
      </label>
      <button type="submit" class="ss-btn primary sm" :disabled="busy || !q.trim()" data-test="mm-board-ask-go">{{ $t('问一下') }}</button>
    </form>
    <div class="mm-bask__examples" role="group" :aria-label="$t('可以这样问')">
      <button v-for="(ex, i) in EXAMPLES" :key="ex" type="button" class="mm-bask__ex" :disabled="busy" :data-test="`mm-board-ask-ex-${i}`" @click="q = ex; ask(ex)">{{ ex }}</button>
    </div>

    <AssistCard
      v-if="asked"
      :title="$t('看板问答')"
      :sub="lastQ"
      :busy="busy"
      :busy-text="$t('AI 正在看看板上的数…')"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-board"
      @regenerate="ask(lastQ)"
      @close="close"
    >
      <p class="mm-bask__answer" data-test="mm-assist-board-answer">{{ answer?.answer }}</p>
      <div v-if="taskChips.length" class="mm-bask__chips">
        <span class="mm-bask__label">{{ $t('相关任务') }}</span>
        <button
          v-for="t in taskChips"
          :key="t.id"
          type="button"
          class="mm-linkchip"
          :title="t.title"
          :data-test="`mm-assist-board-task-${t.id}`"
          @click="openLink({ kind: 'task', id: t.id })"
        ><i class="ri-checkbox-circle-line" aria-hidden="true"></i><span>{{ t.title }}</span></button>
      </div>
      <div v-if="deptChips.length" class="mm-bask__chips">
        <span class="mm-bask__label">{{ $t('相关部门') }}</span>
        <template v-for="d in deptChips" :key="d.id">
          <button
            v-if="d.inBoard"
            type="button"
            class="mm-linkchip"
            :title="$t('下面的任务只看这个部门')"
            :data-test="`mm-assist-board-dept-${d.id}`"
            @click="emit('dept', d.id)"
          ><i class="ri-building-line" aria-hidden="true"></i><span>{{ d.name }}</span></button>
          <span v-else class="mm-linkchip plain" :data-test="`mm-assist-board-dept-${d.id}`"><i class="ri-building-line" aria-hidden="true"></i><span>{{ d.name }}</span></span>
        </template>
      </div>
    </AssistCard>
  </section>
</template>

<script setup lang="ts">
/**
 * 看板「问看板」（2.2.0 智能体助手）：assist.board.ask { question, projectId? } 只回答，不改数据；范围和看板本身一样（主进程按 board.get 的权限算）。
 * 答案里提到的任务做成可点的名称标签（openLink 去任务页，能「返回」看板）；部门标签点了把看板下面的任务筛成这个部门（和点部门表那一行一样）。
 * 看板现在按项目筛着就把这个项目带上。
 */
import { computed, ref } from 'vue';
import type { MmAssistBoardAnswer, MmTaskView } from '../../../shared/meetingMgmt/types';
import type { MmBoardDeptRow } from '../../../shared/meetingMgmt/board';
import { t as i18nT } from '../../i18n';
import AssistCard from './AssistCard.vue';
import { errorMessage, mm, openLink } from './shared';

const props = defineProps<{ projectId?: string; tasks?: MmTaskView[]; depts?: MmBoardDeptRow[] }>();
const emit = defineEmits<{ (e: 'dept', deptId: string): void }>();

const EXAMPLES = [
  i18nT('哪个部门逾期最多？'),
  i18nT('这周有哪些任务快到期还没进展？'),
  i18nT('哪些任务在等审批？'),
];

const q = ref('');
const lastQ = ref('');
const asked = ref(false);
const busy = ref(false);
const error = ref('');
const answer = ref<MmAssistBoardAnswer | null>(null);

const taskChips = computed(() => {
  const byId = new Map((props.tasks ?? []).map((t) => [t.id, t]));
  return [...new Set(answer.value?.taskIds ?? [])].map((id) => ({ id, title: byId.get(id)?.title || i18nT('打开任务') }));
});
const deptChips = computed(() => {
  const rows = new Map((props.depts ?? []).map((r) => [r.deptId, r]));
  return [...new Set(answer.value?.deptIds ?? [])]
    .map((id) => ({ id, name: rows.get(id)?.name || '', inBoard: rows.has(id) }))
    .filter((d) => !!d.name);
});

let seq = 0;
async function ask(question: string): Promise<void> {
  const text = question.trim();
  if (!text) return;
  const my = ++seq;
  asked.value = true;
  lastQ.value = text;
  busy.value = true;
  error.value = '';
  try {
    const r = await mm<MmAssistBoardAnswer>('assist.board.ask', { question: text, ...(props.projectId ? { projectId: props.projectId } : {}) });
    if (my !== seq) return;
    answer.value = r ?? null;
  } catch (e) {
    if (my === seq) error.value = errorMessage(e);
  } finally {
    if (my === seq) busy.value = false;
  }
}
function close(): void {
  seq += 1;
  asked.value = false;
  busy.value = false;
  error.value = '';
  answer.value = null;
}
</script>

<style scoped>
.mm-bask { display: grid; gap: 10px; min-width: 0; padding: 16px 18px; border: 1px solid var(--color-border); border-radius: var(--radius-6); background: var(--color-bg-card); }
.mm-bask__head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-bask__head h3 { margin: 0; font-size: 15px; font-weight: 700; }
.mm-bask__head small { color: var(--color-text-secondary); font-size: 12.5px; }
.mm-bask__ico { width: 24px; height: 24px; border-radius: var(--radius-3); display: inline-grid; place-items: center; background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-bask__bar { display: flex; align-items: center; gap: 8px; min-width: 0; }
.mm-bask__input { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px; border: 1px solid var(--color-border); border-radius: var(--radius-4); background: var(--color-bg-input, var(--color-bg-card)); color: var(--color-text-muted); }
.mm-bask__input:focus-within { border-color: var(--color-brand); }
.mm-bask__input input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font: inherit; font-size: 13px; color: var(--color-text-primary); }
.mm-bask__examples { display: flex; flex-wrap: wrap; gap: 6px; }
.mm-bask__ex { height: 28px; padding: 0 10px; border-radius: var(--radius-pill); border: 1px dashed color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); background: transparent; color: var(--color-brand); font: inherit; font-size: 12.5px; cursor: pointer; }
.mm-bask__ex:hover:not(:disabled) { background: color-mix(in srgb, var(--color-brand) 8%, transparent); }
.mm-bask__ex:disabled { opacity: .55; cursor: default; }
.mm-bask__answer { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.mm-bask__chips { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mm-bask__label { font-size: 12px; color: var(--color-text-secondary); margin-inline-end: 2px; }
/* 关联对象的名称标签：全工作台同一个样子（图标 + 名称，点了跳过去） */
.mm-linkchip {
  display: inline-flex; align-items: center; gap: 4px; max-width: 280px; min-width: 0; height: 26px; padding: 0 9px; border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--color-brand) 28%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card));
  color: var(--color-brand); font: inherit; font-size: 12.5px; cursor: pointer;
}
.mm-linkchip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.mm-linkchip:hover { background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); }
.mm-linkchip:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-linkchip.plain { cursor: default; color: var(--color-text-secondary); border-color: var(--color-border); background: var(--color-bg-hover); }
</style>
