<template>
  <section class="mm-pchat" data-test="mm-plan-chat">
    <header class="mm-pchat__head">
      <i class="ri-chat-smile-3-line" aria-hidden="true"></i>
      <b>{{ $t('用一句话改方案') }}</b>
      <span class="mm-grow"></span>
      <small>{{ $t('改完填进任务清单，看过再保存') }}</small>
    </header>
    <div ref="listEl" class="mm-pchat__list" data-test="mm-plan-chat-list" aria-live="polite">
      <div v-for="(x, k) in msgs" :key="k" class="mm-pchat__msg" :class="x.role" :data-test="`mm-plan-chat-msg-${k}`">
        <p v-if="x.text">{{ x.text }}</p>
        <ul v-if="x.changes?.length" class="mm-pchat__changes"><li v-for="(c, j) in x.changes" :key="j">{{ c }}</li></ul>
        <ul v-if="x.skipped?.length" class="mm-pchat__skipped"><li v-for="(c, j) in x.skipped" :key="j">{{ c }}</li></ul>
      </div>
      <div v-if="busy" class="mm-pchat__msg assistant typing" data-test="mm-plan-chat-busy"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('正在按你的话改方案…') }}</div>
    </div>
    <div v-if="chips.length" class="mm-pchat__chips">
      <button v-for="c in chips" :key="c" type="button" class="mm-pchat__chip" :disabled="busy" @click="send(c)">{{ c }}</button>
    </div>
    <form class="mm-pchat__input" @submit.prevent="send(input)">
      <textarea
        v-model="input"
        rows="2"
        :placeholder="$t('例如：把第 2 项推迟一周，交给张晶晶')"
        :aria-label="$t('用一句话改方案')"
        :disabled="busy"
        data-test="mm-plan-chat-input"
        @keydown="onKey"
      ></textarea>
      <button type="submit" class="ss-btn sm primary" :disabled="busy || !input.trim()" data-test="mm-plan-chat-send">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-magic-line'" aria-hidden="true"></i>{{ $t('改方案') }}
      </button>
    </form>
  </section>
</template>

<script setup lang="ts">
/**
 * 执行方案 · 用一句话改方案（2026-12-05，参考「任务目标」对话框的样式）。
 * 任务负责人说一句话 → meeting.plan.revise 按当前草稿（还没保存的改动也算）改 → 改后的清单回填给 PlanPanel（emit apply），
 * 不保存：任务负责人看过再点「保存修改」/「确认方案并下发」。改了哪些由主进程比对新旧清单得出（不用模型的自述）；
 * 编的部门 / 人、不合法的日期不照办，写在回复里。对话只留在这一页（不落盘），切走再回来重新开始。
 */
import { computed, nextTick, ref } from 'vue';
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm } from './shared';

interface ReviseResult { ok: boolean; reply: string; items: MmPlanItem[]; summary: string; changes: string[]; skipped: string[] }
interface Msg { role: 'user' | 'assistant'; text: string; changes?: string[]; skipped?: string[] }

const props = defineProps<{ meetingId: string; items: MmPlanItem[]; summary: string }>();
const emit = defineEmits<{ (e: 'apply', v: { items: MmPlanItem[]; summary: string }): void }>();

const msgs = ref<Msg[]>([{
  role: 'assistant',
  text: i18nT('可以直接说要怎么改，比如「把第 2 项推迟一周」「第 1 项交给张晶晶」「加一项：质控部本周内出处罚公告」「删掉第 3 项」。改完会填进下面的任务清单，确认无误后再保存或确认下发。'),
}]);
const input = ref('');
const busy = ref(false);
const listEl = ref<HTMLElement | null>(null);

/** 快捷说法：按当前清单给几条常用的 */
const chips = computed(() => {
  const out = [i18nT('所有任务的完成时间推迟一周')];
  if (props.items.length) out.push(i18nT('把第 1 项改到下周五完成'));
  if (props.items.length >= 2) out.push(i18nT('第 2 项的交付标准写具体一些'));
  return out;
});

function scrollDown(): void {
  void nextTick(() => { const el = listEl.value; if (el) el.scrollTop = el.scrollHeight; });
}

/** 回车发送；输入法正在选字时的回车不算，Shift+回车换行 */
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  void send(input.value);
}

async function send(text: string): Promise<void> {
  const instruction = String(text || '').trim();
  if (!instruction || busy.value) return;
  const history = msgs.value.slice(1).slice(-6).map((x) => ({ role: x.role, text: [x.text, ...(x.changes || []), ...(x.skipped || [])].join('\n') }));
  msgs.value.push({ role: 'user', text: instruction });
  input.value = '';
  busy.value = true;
  scrollDown();
  try {
    const r = await mm<ReviseResult>('meeting.plan.revise', { id: props.meetingId, instruction, items: props.items, summary: props.summary, history });
    if (r.ok && r.changes.length) {
      emit('apply', { items: r.items, summary: r.summary });
      msgs.value.push({ role: 'assistant', text: i18nT('已按你的话改好，填进了任务清单（还没保存）：'), changes: r.changes, skipped: r.skipped });
    } else if (r.ok && r.skipped.length) {
      // 模型改了，但改的全是编的部门 / 人或不合法的日期：以程序核对为准，不用模型自述的「已改好」
      msgs.value.push({ role: 'assistant', text: i18nT('没有改动，这些没照办：'), skipped: r.skipped });
    } else if (r.ok) {
      // 一处没改：多半是没说清楚，模型的追问原样给出
      msgs.value.push({ role: 'assistant', text: r.reply || i18nT('这句话没改到任何内容') });
    } else {
      msgs.value.push({ role: 'assistant', text: r.reply });
    }
  } catch (e) {
    msgs.value.push({ role: 'assistant', text: errorMessage(e) });
  } finally {
    busy.value = false;
    scrollDown();
  }
}
</script>

<style scoped>
.mm-pchat {
  display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 14px; border-radius: var(--radius-4);
  border: 1px solid color-mix(in srgb, var(--color-brand) 28%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 3%, var(--color-bg-card));
}
.mm-pchat__head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mm-pchat__head i { color: var(--color-brand); font-size: 17px; }
.mm-pchat__head b { font-size: 14px; }
.mm-pchat__head small { color: var(--color-text-secondary); font-size: 12px; }
.mm-grow { flex: 1; }
/* 消息区限高、自己滚，免得把下面的任务清单推得太远 */
.mm-pchat__list { display: flex; flex-direction: column; gap: 8px; min-height: 0; max-height: 220px; overflow-y: auto; overscroll-behavior: contain; padding-inline-end: 2px; }
.mm-pchat__msg { max-width: 92%; padding: 8px 12px; border-radius: var(--radius-4); font-size: 13px; line-height: 1.6; word-break: break-word; }
.mm-pchat__msg p { margin: 0; white-space: pre-wrap; }
.mm-pchat__msg.assistant { align-self: flex-start; background: var(--color-bg-card); border: 1px solid var(--color-border); }
.mm-pchat__msg.user { align-self: flex-end; background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 30%, transparent); }
.mm-pchat__msg.typing { display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); }
.mm-pchat__changes, .mm-pchat__skipped { margin: 6px 0 0; padding-inline-start: 18px; display: grid; gap: 2px; }
.mm-pchat__skipped { color: var(--color-warning); }
.mm-pchat__chips { display: flex; flex-wrap: wrap; gap: 6px; }
.mm-pchat__chip {
  padding: 3px 10px; border-radius: 999px; border: 1px dashed color-mix(in srgb, var(--color-brand) 40%, var(--color-border));
  background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer;
}
.mm-pchat__chip:hover:not(:disabled) { color: var(--color-brand); border-style: solid; }
.mm-pchat__input { display: flex; gap: 8px; align-items: flex-end; }
.mm-pchat__input textarea {
  flex: 1; min-width: 0; resize: none; padding: 8px 10px; border-radius: var(--radius-3); border: 1px solid var(--color-border);
  background: var(--color-bg-input); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.5;
}
.mm-pchat__input textarea:focus { outline: none; border-color: var(--color-brand); }
.spin { animation: mm-pchat-spin 1s linear infinite; }
@keyframes mm-pchat-spin { to { transform: rotate(360deg); } }
</style>
