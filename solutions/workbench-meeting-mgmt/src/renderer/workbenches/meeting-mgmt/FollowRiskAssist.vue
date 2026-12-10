<template>
  <AssistCard
    :title="$t('AI 看看哪些要催')"
    :sub="busy || error ? '' : $t('按逾期、多久没更新、进度落后排的；发不发、怎么说由你定')"
    :busy="busy"
    :busy-text="$t('AI 正在看你派出去的任务…')"
    :error="error"
    can-regenerate
    closable
    test-id="mm-assist-risk"
    @regenerate="run"
    @close="emit('close')"
  >
    <p v-if="!items.length" class="mm-risk__none" data-test="mm-assist-risk-empty">
      <i class="ri-check-double-line" aria-hidden="true"></i>{{ $t('没看出要催的事：你派出去的任务都在正常推进。') }}
    </p>
    <ul v-else class="mm-risk__list">
      <li v-for="it in items" :key="it.taskId" class="mm-risk__item" :data-test="`mm-assist-risk-item-${it.taskId}`">
        <div class="mm-risk__top">
          <strong :title="it.title">{{ it.title }}</strong>
          <span v-if="it.assigneeName" class="mm-risk__who">· {{ it.assigneeName }}</span>
        </div>
        <div v-if="it.facts.length" class="mm-risk__facts">
          <span v-for="f in it.facts" :key="f" class="mm-risk__fact">{{ f }}</span>
        </div>
        <p v-if="it.reason" class="mm-risk__reason">{{ it.reason }}</p>
        <template v-if="it.followupId">
          <label class="mm-risk__msg">
            <span>{{ $t('催办时附上的话（可以改）') }}</span>
            <textarea v-model="drafts[it.taskId]" rows="2" maxlength="300" :disabled="!!sent[it.taskId]" :data-test="`mm-assist-risk-msg-${it.taskId}`"></textarea>
          </label>
          <p v-if="errs[it.taskId]" class="mm-risk__err" role="alert" :data-test="`mm-assist-risk-err-${it.taskId}`"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ errs[it.taskId] }}</p>
          <div class="mm-risk__act">
            <button type="button" class="ss-link" :data-test="`mm-assist-risk-open-${it.taskId}`" @click="openLink({ kind: 'task', id: it.taskId })">{{ $t('打开任务') }}</button>
            <span class="mm-risk__grow"></span>
            <span v-if="sent[it.taskId]" class="mm-risk__sent" :data-test="`mm-assist-risk-sent-${it.taskId}`"><i class="ri-check-line" aria-hidden="true"></i>{{ $t('已催办') }}</span>
            <button
              v-else
              type="button"
              class="ss-btn sm primary"
              :disabled="!!nudging[it.taskId]"
              :data-test="`mm-assist-risk-nudge-${it.taskId}`"
              @click="nudge(it)"
            ><i :class="nudging[it.taskId] ? 'ri-loader-4-line spin' : 'ri-alarm-warning-line'" aria-hidden="true"></i>{{ $t('催一下') }}</button>
          </div>
        </template>
        <div v-else class="mm-risk__act">
          <span class="mm-risk__hint">{{ $t('这件事现在不在你的待跟进里，打开任务看看') }}</span>
          <span class="mm-risk__grow"></span>
          <button type="button" class="ss-btn sm" :data-test="`mm-assist-risk-open-${it.taskId}`" @click="openLink({ kind: 'task', id: it.taskId })">{{ $t('打开任务') }}</button>
        </div>
      </li>
    </ul>
  </AssistCard>
</template>

<script setup lang="ts">
/**
 * 首页「待跟进」里的「AI 看看哪些要催」（2.2.0 智能体助手）：assist.followup.risk 只出建议和催办话术草稿，不改数据。
 * 每条的「催一下」= 原来的催办动作 followup.nudge { id, note }（note 是这里改过的话），所以冷却、权限和原来完全一样；
 * 对应不上待跟进的那条（没有 followupId）只给「打开任务」。挂载即生成一次，「重新生成」再问一次。
 */
import { onMounted, reactive, ref } from 'vue';
import type { MmAssistRisk, MmAssistRiskItem } from '../../../shared/meetingMgmt/types';
import AssistCard from './AssistCard.vue';
import { errorMessage, mm, openLink } from './shared';

const emit = defineEmits<{ (e: 'close'): void; (e: 'nudged', followupId: string): void }>();

const busy = ref(false);
const error = ref('');
const items = ref<MmAssistRiskItem[]>([]);
const drafts = reactive<Record<string, string>>({});
const nudging = reactive<Record<string, boolean>>({});
const sent = reactive<Record<string, boolean>>({});
const errs = reactive<Record<string, string>>({});

let seq = 0;
async function run(): Promise<void> {
  const my = ++seq;
  busy.value = true;
  error.value = '';
  try {
    const r = await mm<MmAssistRisk>('assist.followup.risk', {});
    if (my !== seq) return;
    const list = Array.isArray(r?.items) ? r.items : [];
    items.value = list;
    for (const k of Object.keys(drafts)) delete drafts[k];
    for (const k of Object.keys(errs)) delete errs[k];
    for (const k of Object.keys(sent)) delete sent[k];
    for (const it of list) drafts[it.taskId] = it.message || '';
  } catch (e) {
    if (my === seq) error.value = errorMessage(e);
  } finally {
    if (my === seq) busy.value = false;
  }
}

async function nudge(it: MmAssistRiskItem): Promise<void> {
  const id = it.followupId;
  if (!id || nudging[it.taskId] || sent[it.taskId]) return;
  nudging[it.taskId] = true;
  errs[it.taskId] = '';
  try {
    const note = (drafts[it.taskId] || '').trim();
    await mm('followup.nudge', { id, ...(note ? { note } : {}) });
    sent[it.taskId] = true;
    emit('nudged', id);
  } catch (e) {
    // 刚催过（冷却中）、对方刚处理完等：照原样显示原来的说法
    errs[it.taskId] = errorMessage(e);
  } finally {
    nudging[it.taskId] = false;
  }
}

onMounted(() => { void run(); });
defineExpose({ run });
</script>

<style scoped>
.mm-risk__none { margin: 0; display: flex; align-items: center; gap: 6px; color: var(--color-text-secondary); }
.mm-risk__list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.mm-risk__item { display: grid; gap: 6px; padding: 10px 12px; border-radius: var(--radius-4); border: 1px solid var(--color-border); background: var(--color-bg-card); min-width: 0; }
.mm-risk__top { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mm-risk__top strong { font-size: 13.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.mm-risk__who { color: var(--color-text-secondary); font-size: 12.5px; white-space: nowrap; }
.mm-risk__facts { display: flex; flex-wrap: wrap; gap: 4px; }
.mm-risk__fact { padding: 1px 7px; border-radius: var(--radius-2, 4px); font-size: 11.5px; font-weight: 600; color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); white-space: nowrap; }
.mm-risk__reason { margin: 0; font-size: 12.5px; color: var(--color-text-primary); }
.mm-risk__msg { display: grid; gap: 4px; font-size: 12px; color: var(--color-text-secondary); }
.mm-risk__msg textarea {
  width: 100%; box-sizing: border-box; resize: vertical; min-height: 52px; padding: 7px 10px; border-radius: var(--mm-ctl-r-sm, 6px);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 12.5px; line-height: 1.5;
}
.mm-risk__msg textarea:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-risk__err { margin: 0; display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--color-danger); }
.mm-risk__act { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-risk__act .ss-link { font-size: 12.5px; }
.mm-risk__hint { font-size: 12px; color: var(--color-text-secondary); }
.mm-risk__grow { flex: 1; }
.mm-risk__sent { display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; font-weight: 700; color: var(--color-success); }
.spin { animation: mm-risk-spin 1s linear infinite; }
@keyframes mm-risk-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
