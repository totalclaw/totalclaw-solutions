<template>
  <div class="mm-ask">
    <div class="mm-ask__bar">
      <i class="ri-question-answer-line" aria-hidden="true"></i>
      <input
        v-model="question"
        type="text"
        maxlength="200"
        :placeholder="$t('问纪要：比如「接口文档谁负责、什么时候给」')"
        :aria-label="$t('问纪要')"
        data-test="mm-assist-ask-input"
        @keydown.enter="onEnter"
      />
      <button type="button" class="ss-btn sm" :disabled="busy || !question.trim()" data-test="mm-assist-ask-send" @click="ask()">
        <i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('问纪要') }}
      </button>
    </div>
    <AssistCard
      v-if="current"
      :title="$t('问纪要')"
      :sub="current.question"
      :busy="busy"
      :busy-text="$t('AI 正在翻纪要…')"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-ask"
      @regenerate="regen"
      @close="close"
    >
      <div v-for="(h, i) in history" :key="i" class="mm-ask__prev">
        <b>{{ h.question }}</b>
        <span>{{ h.answer }}</span>
      </div>
      <template v-if="current.result">
        <p v-if="current.result.noAnswer" class="mm-ask__plain" data-test="mm-assist-ask-noanswer">{{ current.result.answer }}</p>
        <template v-else>
          <p class="mm-ask__answer" data-test="mm-assist-ask-answer">{{ current.result.answer }}</p>
          <span v-if="current.result.citations.length" class="mm-cites">
            <button v-for="(c, j) in current.result.citations" :key="j" type="button" class="mm-cite" :title="c.quote" :data-test="`mm-cite-${c.segmentId}`" @click="emit('jump', c.segmentId)">
              <i class="ri-chat-quote-line" aria-hidden="true"></i><span>{{ citeHead(c) }}</span><q>{{ short(c.quote) }}</q>
            </button>
          </span>
        </template>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 问纪要（2.2.0 智能体助手，只读）：能看这场会议的人都能问，答案带原话引用，点引用在纪要里定位并高亮那一段。
 * 点了才问（assist.meeting.ask）；最近几轮问答留在组件里当 history 一起带上，换会议清空。纪要里找不到依据时照答案原样显示。
 */
import { computed, ref, watch } from 'vue';
import type { MmAssistAnswer, MmAssistCitation, MmSegment } from '../../../shared/meetingMgmt/types';
import { errorMessage, fmtClock, mm } from './shared';
import { speakerName, type MmMeetingDetail } from './meetingUi';
import AssistCard from './AssistCard.vue';

const props = defineProps<{ detail: MmMeetingDetail }>();
const emit = defineEmits<{ (e: 'jump', segmentId: string): void }>();

/** 带给 AI 的历史问答最多几轮 */
const HISTORY_MAX = 4;

const question = ref('');
const busy = ref(false);
const error = ref('');
/** 已答完的几轮（只留最近几轮） */
const history = ref<Array<{ question: string; answer: string }>>([]);
/** 正在问 / 刚答完的这一轮 */
const current = ref<{ question: string; result: MmAssistAnswer | null } | null>(null);
let seq = 0;

const segById = computed(() => new Map<string, MmSegment>(props.detail.meeting.segments.map((s) => [s.id, s])));

function short(text: string | undefined, max = 36): string {
  const t = String(text || '').trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}
function citeHead(c: MmAssistCitation): string {
  const s = segById.value.get(c.segmentId);
  const who = c.speakerName || (s ? speakerName(props.detail, s.speakerLabel) : '');
  const at = typeof c.start === 'number' ? c.start : s?.start;
  return [who, typeof at === 'number' ? fmtClock(at) : ''].filter(Boolean).join(' · ');
}

function onEnter(ev: KeyboardEvent): void {
  // 输入法正在拼字时的回车是选字，不是提问
  if (ev.isComposing || ev.keyCode === 229) return;
  ev.preventDefault();
  void ask();
}

/** 把上一轮答完的挪进历史，再问这一句 */
async function ask(): Promise<void> {
  const q = question.value.trim();
  if (!q || busy.value) return;
  const done = current.value;
  if (done?.result) history.value = [...history.value, { question: done.question, answer: done.result.answer }].slice(-HISTORY_MAX);
  current.value = { question: q, result: null };
  question.value = '';
  await send();
}
async function send(): Promise<void> {
  const cur = current.value;
  if (!cur) return;
  const my = ++seq;
  busy.value = true;
  error.value = '';
  try {
    const res = await mm<MmAssistAnswer>('assist.meeting.ask', {
      id: props.detail.meeting.id,
      question: cur.question,
      ...(history.value.length ? { history: history.value.map((h) => ({ ...h })) } : {}),
    });
    if (my !== seq) return;
    cur.result = {
      answer: String(res?.answer || ''),
      citations: Array.isArray(res?.citations) ? res.citations.filter((c) => c && c.segmentId) : [],
      noAnswer: !!res?.noAnswer,
    };
  } catch (e) {
    if (my === seq) error.value = errorMessage(e);
  } finally {
    if (my === seq) busy.value = false;
  }
}
/** 重新生成：这一问再答一次（不进历史） */
function regen(): void {
  if (!current.value || busy.value) return;
  current.value = { question: current.value.question, result: null };
  void send();
}
function close(): void {
  seq++;
  busy.value = false;
  error.value = '';
  current.value = null;
  history.value = [];
}
watch(() => props.detail.meeting.id, () => { close(); question.value = ''; });
</script>

<style scoped>
.mm-ask { display: grid; gap: 8px; min-width: 0; }
.mm-ask__bar { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-4); background: var(--color-bg-card); }
.mm-ask__bar:focus-within { border-color: var(--color-brand); }
.mm-ask__bar > i { color: var(--color-brand); }
.mm-ask__bar input { flex: 1; min-width: 0; height: 30px; border: none; background: transparent; color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); outline: none; }
.mm-ask__bar .ss-btn { display: inline-flex; align-items: center; gap: 4px; }
.mm-ask__prev { display: grid; gap: 2px; padding-bottom: 6px; border-bottom: 1px dashed var(--color-border-subtle, var(--color-border)); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-ask__prev b { color: var(--color-text-primary); font-weight: 600; }
.mm-ask__answer, .mm-ask__plain { margin: 0; white-space: pre-wrap; word-break: break-word; }
.mm-ask__plain { color: var(--color-text-secondary); }
.mm-cites { display: flex; flex-wrap: wrap; gap: 4px; }
.mm-cite { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 1px 8px; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; line-height: 20px; cursor: pointer; }
.mm-cite:hover, .mm-cite:focus-visible { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); outline: none; }
.mm-cite q { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 260px; color: var(--color-text-primary); }
</style>
