<template>
  <div class="mm-mda">
    <label class="mm-mda__label" :for="inputId">{{ $t('一句话说清楚要开什么会') }}</label>
    <div class="mm-mda__bar">
      <input
        :id="inputId"
        v-model="text"
        type="text"
        maxlength="300"
        :placeholder="$t('比如：周四下午三点和研发部对一下接口联调，李娜主持')"
        data-test="mm-assist-meeting-draft-input"
        @keydown.enter="onEnter"
      />
      <button type="button" class="ss-btn sm" :disabled="busy || !text.trim()" data-test="mm-assist-meeting-draft-run" @click="run">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-sparkling-2-line'" aria-hidden="true"></i>{{ $t('AI 帮我填') }}
      </button>
    </div>
    <AssistCard
      v-if="open"
      :title="$t('已按这句话填进下面的表单')"
      :busy="busy"
      :busy-text="$t('AI 正在填表…')"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-meeting-draft"
      @regenerate="run"
      @close="close"
    >
      <template v-if="r">
        <p class="mm-mda__tip">{{ $t('核对一下下面的表单，没问题再点「创建会议」') }}</p>
        <ul v-if="r.hints.length" class="mm-mda__hints" data-test="mm-assist-meeting-draft-hints">
          <li v-for="(h, i) in r.hints" :key="i"><i class="ri-information-line" aria-hidden="true"></i>{{ h }}</li>
        </ul>
        <div v-if="r.carryOver.length" class="mm-mda__carry" data-test="mm-assist-meeting-draft-carry">
          <h5>{{ $t('这些项目上次会议还没办完的任务（开会时可以过一遍）') }}</h5>
          <ul>
            <li v-for="t in r.carryOver" :key="t.taskId" :data-test="`mm-assist-meeting-draft-carry-${t.taskId}`">
              <span class="mm-mda__title">{{ t.title }}</span>
              <small>{{ t.assigneeName }}<template v-if="TASK_STATUS_LABEL[t.status]"> · {{ TASK_STATUS_LABEL[t.status] }}</template></small>
            </li>
          </ul>
        </div>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 新建会议 · 一句话建会议（2.2.0 智能体助手，只出草稿）：说一句话，点「AI 帮我填」调 assist.meeting.draft，
 * 把主题、时间（说不清就不动）、主持人、参会人、所属项目填进弹窗原来的表单（emit fill，由弹窗自己填）；
 * 没对上的名字等提示和「这些项目上次会议还没办完的任务」只展示不保存。建会议还是点弹窗原来的「创建会议」。
 */
import { ref } from 'vue';
import type { MmAssistMeetingDraft } from '../../../shared/meetingMgmt/types';
import { TASK_STATUS_LABEL, errorMessage, mm } from './shared';
import AssistCard from './AssistCard.vue';

const emit = defineEmits<{ (e: 'fill', draft: MmAssistMeetingDraft): void }>();

const inputId = `mm-mda-${Math.random().toString(36).slice(2, 9)}`;
const text = ref('');
const open = ref(false);
const busy = ref(false);
const error = ref('');
const r = ref<MmAssistMeetingDraft | null>(null);
let seq = 0;

function onEnter(ev: KeyboardEvent): void {
  // 输入法正在拼字时的回车是选字
  if (ev.isComposing || ev.keyCode === 229) return;
  ev.preventDefault();
  void run();
}

async function run(): Promise<void> {
  const said = text.value.trim();
  if (!said || busy.value) return;
  const my = ++seq;
  open.value = true;
  busy.value = true;
  error.value = '';
  try {
    const res = await mm<MmAssistMeetingDraft>('assist.meeting.draft', { text: said });
    if (my !== seq) return;
    const draft: MmAssistMeetingDraft = {
      title: String(res?.title || ''),
      time: typeof res?.time === 'number' && Number.isFinite(res.time) ? res.time : null,
      hostId: String(res?.hostId || ''),
      attendeeIds: Array.isArray(res?.attendeeIds) ? res.attendeeIds.filter((x) => typeof x === 'string' && x) : [],
      projectIds: Array.isArray(res?.projectIds) ? res.projectIds.filter((x) => typeof x === 'string' && x) : [],
      carryOver: Array.isArray(res?.carryOver) ? res.carryOver.filter((x) => x && x.taskId) : [],
      hints: Array.isArray(res?.hints) ? res.hints.filter((x) => typeof x === 'string' && x) : [],
    };
    r.value = draft;
    emit('fill', draft);
  } catch (e) {
    if (my === seq) error.value = errorMessage(e);
  } finally {
    if (my === seq) busy.value = false;
  }
}
function close(): void {
  seq++;
  open.value = false;
  busy.value = false;
  error.value = '';
  r.value = null;
}
</script>

<style scoped>
.mm-mda { display: grid; gap: 6px; padding: 12px 14px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 3.5%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 20%, var(--color-border-subtle)); }
.mm-mda__label { font-size: 13px; font-weight: 600; color: var(--color-text-primary); }
.mm-mda__bar { display: flex; gap: 8px; align-items: center; }
.mm-mda__bar input { flex: 1; min-width: 0; height: var(--mm-ctl-h, 34px); padding: 0 11px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--mm-ctl-r, 8px); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13px; }
.mm-mda__bar input:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-mda__bar .ss-btn { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.mm-mda__tip { margin: 0; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-mda__hints { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; font-size: 12.5px; color: var(--color-warning); }
.mm-mda__hints li { display: flex; gap: 4px; align-items: baseline; }
.mm-mda__carry { display: grid; gap: 4px; }
.mm-mda__carry h5 { margin: 4px 0 0; font-size: 12.5px; font-weight: 700; color: var(--color-text-secondary); }
.mm-mda__carry ul { margin: 0; padding-inline-start: 18px; display: grid; gap: 2px; font-size: 12.5px; }
.mm-mda__carry small { margin-inline-start: 6px; color: var(--color-text-secondary); }
.spin { animation: mm-mda-spin 1s linear infinite; }
@keyframes mm-mda-spin { to { transform: rotate(360deg); } }
</style>
