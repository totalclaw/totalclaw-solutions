<template>
  <section class="mm-pchat" :class="[`mm-pchat--${layout}`, { expanded }]" :data-layout="layout" data-test="mm-plan-chat">
    <div v-if="panel || msgs.length || busy" class="mm-pchat__log">
      <div class="mm-pchat__loghead">
        <i class="ri-chat-smile-3-line" aria-hidden="true"></i>
        <b>{{ $t('和 AI 对话改任务') }}</b>
        <small>{{ $t('改动先填进任务清单，不会自动保存') }}</small>
        <span class="mm-grow"></span>
        <button v-if="!panel && msgs.length > 2" type="button" class="ss-link" data-test="mm-plan-chat-toggle" @click="toggle">
          {{ expanded ? $t('收起') : $t('看全部 {n} 条', { n: msgs.length }) }}
        </button>
      </div>
      <div ref="listEl" class="mm-pchat__list" data-test="mm-plan-chat-list" aria-live="polite">
        <!-- 面板排版：开头固定一条用法说明（参考「任务目标」对话框） -->
        <div v-if="panel" class="mm-pchat__msg assistant intro" data-test="mm-plan-chat-intro">
          <p>{{ $t('可以直接说：「把第 2 项推迟一周」「第 1 项交给张晶晶」「加一项：质控部本周内出处罚公告」「删掉第 3 项」，拆分、合并、调顺序也行。改好后旁边的任务清单会跟着变并高亮，确认无误再保存或确认下发。') }}</p>
        </div>
        <div v-for="x in shown" :key="x.k" class="mm-pchat__msg" :class="[x.m.role, { undone: x.m.undone }]" :data-test="`mm-plan-chat-msg-${x.k}`">
          <p v-if="x.m.text">{{ x.m.text }}</p>
          <ul v-if="x.m.changes?.length" class="mm-pchat__changes"><li v-for="(c, j) in x.m.changes" :key="j">{{ c }}</li></ul>
          <ul v-if="x.m.skipped?.length" class="mm-pchat__skipped"><li v-for="(c, j) in x.m.skipped" :key="j">{{ c }}</li></ul>
          <p v-if="x.m.ask" class="mm-pchat__ask" data-test="mm-plan-chat-ask">{{ x.m.ask }}</p>
          <div v-if="x.m.applied" class="mm-pchat__ops">
            <span v-if="x.m.undone" class="mm-pchat__undone" data-test="mm-plan-chat-undone"><i class="ri-arrow-go-back-line" aria-hidden="true"></i>{{ $t('已撤销') }}</span>
            <button v-else-if="x.k === lastApplied && canUndo" type="button" class="ss-link" data-test="mm-plan-chat-undo" @click="undo(x.m)">
              <i class="ri-arrow-go-back-line" aria-hidden="true"></i>{{ $t('撤销这次修改') }}
            </button>
          </div>
        </div>
        <div v-if="busy" class="mm-pchat__msg assistant typing" data-test="mm-plan-chat-busy"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('正在改…') }}</div>
        <div v-if="supportBusy" class="mm-pchat__msg assistant typing" data-test="mm-plan-chat-support-busy">
          <i class="ri-loader-4-line spin" aria-hidden="true"></i>
          <span>{{ supportSlow ? $t('比平时慢，仍在生成（{n} 项任务，已用 {s} 秒）…', { n: supportCount, s: supportElapsed }) : $t('正在为 {n} 项任务生成支持建议（已用 {s} 秒）…', { n: supportCount, s: supportElapsed }) }}</span>
        </div>
      </div>
    </div>
    <template v-else>
      <p class="mm-pchat__hint">
        <i class="ri-chat-smile-3-line" aria-hidden="true"></i>
        <span>{{ $t('和 AI 对话改任务：改时间、换人、加一项、删一项、拆分、合并、调顺序，直接说就行。改好后填进任务清单，不会自动保存。') }}</span>
      </p>
      <div class="mm-pchat__chips">
        <button v-for="c in chips" :key="c" type="button" class="mm-pchat__chip" @click="send(c)">{{ c }}</button>
      </div>
    </template>
    <!-- 快捷按钮（2.1.0 需求 1）：给每项任务生成「任务理解与支持」建议；两种排版都一直在，矮窗口也不收 -->
    <div class="mm-pchat__quick">
      <button type="button" class="ss-btn sm mm-pchat__qbtn" :disabled="busy || supportBusy || !items.length" data-test="mm-plan-chat-support" @click="runSupport">
        <i :class="supportBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'" aria-hidden="true"></i>{{ supportLabel }}
      </button>
      <small class="mm-pchat__qhint">{{ $t('每项任务写一段：怎么理解、怎么做、注意什么、交付前自查什么') }}</small>
    </div>
    <form class="mm-pchat__input" @submit.prevent="send(input)">
      <textarea
        v-model="input"
        rows="1"
        :placeholder="$t('说一句话改任务，例如：把第 2 项推迟一周，交给张晶晶')"
        :aria-label="$t('和 AI 对话改任务')"
        :disabled="busy || supportBusy"
        ref="inputEl"
        data-test="mm-plan-chat-input"
        @keydown="onKey"
      ></textarea>
      <button type="submit" class="ss-btn sm primary" :disabled="busy || supportBusy || !input.trim()" data-test="mm-plan-chat-send">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-send-plane-2-line'" aria-hidden="true"></i>{{ $t('发送') }}
      </button>
    </form>
    <!-- 面板排版：快捷说法一直放在输入框下面 -->
    <div v-if="panel" class="mm-pchat__chips">
      <button v-for="c in chips" :key="c" type="button" class="mm-pchat__chip" :disabled="busy || supportBusy" @click="send(c)">{{ c }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * 执行方案 · 和 AI 对话改任务（2026-12-05）。两种排版（PlanPanel 按宽度定）：
 *   panel —— 左右排时的左栏（参考「任务目标 | 任务参数」的结构）：整栏高，消息全部列出、自己滚，输入框在底部，下面是快捷说法；右边任务清单实时跟着变。
 *   dock  —— 宽度不够时停在方案区域底部：默认只露最近一问一答，可以展开。
 * 任务负责人说一句话 → meeting.plan.revise 按当前草稿（还没保存的改动也算）给出操作、主进程核对后应用 → 改后的清单回填给 PlanPanel（emit apply），
 * 不保存：看过再点「保存修改」/「确认方案并下发」。改了哪些由主进程比对新旧清单得出（不用模型的自述）；
 * 编的部门 / 人、不合法的日期不照办，写在回复里；指代不清时 AI 先问。每次修改可以撤销（之后又手动改过的除外）。
 * 对话记录按会议留在内存里（planDraft.ts），切页签再回来还在。
 *
 * 2.1.0 需求 1：快捷按钮「生成任务支持建议」—— 调 meeting.plan.support（带当前草稿），给每项任务生成「任务理解与支持」建议，
 * 结果按条目 id 交给 PlanPanel 填进草稿（emit support，不保存）。还有没生成的项时只生成它们；全都有了就整批重新生成。
 * 进行中显示已用时间，超过预计两倍改说「比平时慢，仍在生成」；没生成出来的项告诉用户可以再点一次。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { planChatOf, planKey, type PlanChatMsg } from './planDraft';
import { errorMessage, mm } from './shared';

interface ReviseResult { ok: boolean; reply: string; ask?: string; items: MmPlanItem[]; summary: string; changes: string[]; changedIds?: string[]; skipped: string[] }

const props = withDefaults(defineProps<{ meetingId: string; items: MmPlanItem[]; summary: string; canUndo: boolean; layout?: 'panel' | 'dock' }>(), { layout: 'dock' });
const panel = computed(() => props.layout === 'panel');
const emit = defineEmits<{
  (e: 'apply', v: { items: MmPlanItem[]; summary: string; changedIds: string[] }): void;
  (e: 'undo'): void;
  (e: 'support', v: { supports: Record<string, string>; missing: string[] }): void;
}>();

// 这场会议的对话记录（同一个数组存在 planDraft 里，面板重建后接着用）。父组件按会议 id 给 key，不会串到别的会议。
const msgs = ref<PlanChatMsg[]>(planChatOf(props.meetingId));
const input = ref('');
const busy = ref(false);
const expanded = ref(false);
const listEl = ref<HTMLElement | null>(null);
let alive = true;
onMounted(() => scrollDown());
onBeforeUnmount(() => { alive = false; stopSupportTimer(); });

// ── 任务支持建议（2.1.0 需求 1）──
const supportBusy = ref(false);
const supportCount = ref(0);
const supportElapsed = ref(0);
let supportTimer: ReturnType<typeof setInterval> | undefined;
function stopSupportTimer(): void { if (supportTimer) { clearInterval(supportTimer); supportTimer = undefined; } }
/** 预计耗时：主进程一批 12 项一次调用，按每批约 45 秒估；超过两倍算「比平时慢」 */
const supportSlow = computed(() => supportElapsed.value > Math.max(1, Math.ceil(supportCount.value / 12)) * 45 * 2);
/** 有执行事项、还没有建议的项 */
const lacking = computed(() => props.items.filter((x) => x.title.trim() && !x.support?.trim()));
const allHave = computed(() => props.items.some((x) => x.title.trim()) && !lacking.value.length);
const supportLabel = computed(() => (allHave.value ? i18nT('重新生成全部任务支持建议') : i18nT('生成任务支持建议')));

/** 面板排版全部列出；停靠排版收起时只露最近一问一答（带着在全部记录里的序号） */
const shown = computed(() => {
  const all = msgs.value.map((m, k) => ({ m, k }));
  return panel.value || expanded.value ? all : all.slice(-2);
});
// 换排版（窗口宽度变了、展开 / 收起会议列表）：整块会被挪到另一栏，DOM 一挪输入框就失焦 —— 正在打字的话把焦点接回来；消息区重新滚到底
const inputEl = ref<HTMLTextAreaElement | null>(null);
watch(panel, () => {
  const typing = !!inputEl.value && document.activeElement === inputEl.value;
  void nextTick(() => { if (typing) inputEl.value?.focus(); });
  scrollDown();
});
/** 最近一次还没撤销的修改（只有它能撤销：后改的先撤） */
const lastApplied = computed(() => {
  for (let k = msgs.value.length - 1; k >= 0; k--) if (msgs.value[k]!.applied && !msgs.value[k]!.undone) return k;
  return -1;
});

/** 快捷说法：按当前清单给几条常用的（开始对话后收起，给清单让地方） */
const chips = computed(() => {
  const out = [i18nT('所有任务的完成时间推迟一周')];
  if (props.items.length) out.push(i18nT('把第 1 项改到下周五完成'));
  if (props.items.length >= 2) out.push(i18nT('第 2 项的交付标准写具体一些'));
  return out;
});

function scrollDown(): void {
  void nextTick(() => { const el = listEl.value; if (el) el.scrollTop = el.scrollHeight; });
}
function toggle(): void {
  expanded.value = !expanded.value;
  scrollDown();
}

/** 回车发送；输入法正在选字时的回车不算，Shift+回车换行 */
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  void send(input.value);
}

/** 给模型看的对话记录：带上代码算出的改动 / 没照办的 / 追问，撤销过的标明 */
function historyOf(list: PlanChatMsg[]): Array<{ role: 'user' | 'assistant'; text: string }> {
  return list.slice(-6).map((x) => ({
    role: x.role,
    text: [x.text, ...(x.changes || []), ...(x.skipped || []), x.ask || '', x.undone ? i18nT('（这次修改后来被撤销了）') : ''].filter(Boolean).join('\n'),
  }));
}

async function send(text: string): Promise<void> {
  const instruction = String(text || '').trim();
  if (!instruction || busy.value) return;
  const list = msgs.value;
  const history = historyOf(list);
  const sentKey = planKey(props.items, props.summary);
  list.push({ role: 'user', text: instruction });
  input.value = '';
  busy.value = true;
  scrollDown();
  let reply: PlanChatMsg;
  try {
    const r = await mm<ReviseResult>('meeting.plan.revise', { id: props.meetingId, instruction, items: props.items, summary: props.summary, history });
    if (r.ok && r.changes.length && !alive) {
      // 回复到的时候已经离开执行方案这一页了（清单不在眼前）：不悄悄改，回来再说一遍
      reply = { role: 'assistant', text: i18nT('回复到达时你已经离开了这一页，这次的结果没有套用，请再说一遍。') };
    } else if (r.ok && r.changes.length && planKey(props.items, props.summary) !== sentKey) {
      // 等回复的这一会儿清单又被手动改过：结果是按旧清单算的，套上去会盖掉刚改的
      reply = { role: 'assistant', text: i18nT('等回复的时候任务清单又改过了，这次的结果没有套用，请再说一遍。') };
    } else if (r.ok && r.changes.length) {
      emit('apply', { items: r.items, summary: r.summary, changedIds: r.changedIds || [] });
      reply = { role: 'assistant', text: i18nT('已改好，填进了任务清单（还没保存）：'), changes: r.changes, skipped: r.skipped, ...(r.ask ? { ask: r.ask } : {}), applied: true };
    } else if (r.ok && r.skipped.length) {
      // 模型给了操作，但全是编的部门 / 人或不合法的日期：以程序核对为准
      reply = { role: 'assistant', text: i18nT('没有改动，这些没照办：'), skipped: r.skipped, ...(r.ask ? { ask: r.ask } : {}) };
    } else if (r.ok && r.ask) {
      reply = { role: 'assistant', text: '', ask: r.ask };
    } else {
      reply = { role: 'assistant', text: r.reply || i18nT('这句话没改到任何内容') };
    }
  } catch (e) {
    reply = { role: 'assistant', text: errorMessage(e) };
  }
  list.push(reply);
  busy.value = false;
  scrollDown();
}

async function runSupport(): Promise<void> {
  if (busy.value || supportBusy.value) return;
  const targets = (allHave.value ? props.items.filter((x) => x.title.trim()) : lacking.value).map((x) => x.id);
  const list = msgs.value;
  list.push({ role: 'user', text: supportLabel.value });
  if (!targets.length) {
    list.push({ role: 'assistant', text: i18nT('先给任务填上执行事项，再生成支持建议。') });
    scrollDown();
    return;
  }
  supportBusy.value = true;
  supportCount.value = targets.length;
  supportElapsed.value = 0;
  const started = Date.now();
  stopSupportTimer();
  supportTimer = setInterval(() => { supportElapsed.value = Math.floor((Date.now() - started) / 1000); }, 1000);
  scrollDown();
  let reply: PlanChatMsg;
  try {
    const r = await mm<{ supports: Record<string, string>; missing: string[] }>('meeting.plan.support', { id: props.meetingId, items: props.items, ids: targets });
    const supports = r?.supports || {};
    const missing = Array.isArray(r?.missing) ? r.missing : [];
    const n = Object.keys(supports).length;
    if (n && !alive) {
      reply = { role: 'assistant', text: i18nT('回复到达时你已经离开了这一页，这次的结果没有套用，请再说一遍。') };
    } else if (n) {
      emit('support', { supports, missing });
      reply = {
        role: 'assistant',
        text: i18nT('已为 {n} 项任务生成支持建议，填进了任务清单（还没保存）。点每项下面的「AI 建议」查看和修改。', { n }),
        ...(missing.length ? { skipped: [i18nT('有 {n} 项没生成出来，可以再点一次「生成任务支持建议」。', { n: missing.length })] } : {}),
      };
    } else {
      reply = { role: 'assistant', text: i18nT('AI 没有生成出建议，请稍后再点一次。') };
    }
  } catch (e) {
    reply = { role: 'assistant', text: errorMessage(e) };
  }
  stopSupportTimer();
  list.push(reply);
  supportBusy.value = false;
  scrollDown();
}

function undo(m: PlanChatMsg): void {
  emit('undo');
  m.undone = true;
}
</script>

<style scoped>
.mm-pchat {
  display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 10px 12px; border-radius: var(--radius-4);
  border: 1px solid color-mix(in srgb, var(--color-brand) 32%, var(--color-border));
  /* 停在底部时下面压着任务清单：底色必须不透明 */
  background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card));
}
.mm-grow { flex: 1; }
.mm-pchat__loghead { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mm-pchat__loghead i, .mm-pchat__hint i { color: var(--color-brand); font-size: 16px; flex: none; }
.mm-pchat__loghead b { font-size: 13px; }
.mm-pchat__loghead small { color: var(--color-text-secondary); font-size: 12px; }
.mm-pchat__log { display: grid; gap: 6px; min-width: 0; }
/* 消息区限高、自己滚：收起时只占几行，展开看全部 */
.mm-pchat__list { display: flex; flex-direction: column; gap: 6px; min-height: 0; max-height: 132px; overflow-y: auto; overscroll-behavior: contain; padding-inline-end: 2px; }
.mm-pchat.expanded .mm-pchat__list { max-height: min(46vh, 360px); }
.mm-pchat__msg { max-width: 92%; padding: 6px 10px; border-radius: var(--radius-4); font-size: 13px; line-height: 1.55; word-break: break-word; }
.mm-pchat__msg p { margin: 0; white-space: pre-wrap; }
.mm-pchat__msg.assistant { align-self: flex-start; background: var(--color-bg-card); border: 1px solid var(--color-border); }
.mm-pchat__msg.user { align-self: flex-end; background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 30%, transparent); }
.mm-pchat__msg.typing { display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); }
.mm-pchat__msg.undone .mm-pchat__changes { text-decoration: line-through; color: var(--color-text-secondary); }
.mm-pchat__changes, .mm-pchat__skipped { margin: 4px 0 0; padding-inline-start: 18px; display: grid; gap: 2px; }
.mm-pchat__skipped { color: var(--color-warning); }
.mm-pchat__ask { font-weight: 500; }
.mm-pchat__msg p + .mm-pchat__ask, .mm-pchat__msg ul + .mm-pchat__ask { margin-top: 4px; }
.mm-pchat__ops { margin-top: 4px; display: flex; gap: 10px; font-size: 12px; }
.mm-pchat__ops .ss-link, .mm-pchat__undone { display: inline-flex; align-items: center; gap: 3px; }
.mm-pchat__undone { color: var(--color-text-secondary); }
.mm-pchat__hint { margin: 0; display: flex; align-items: flex-start; gap: 6px; color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.55; }
.mm-pchat__chips { display: flex; flex-wrap: wrap; gap: 6px; }
.mm-pchat__chip {
  padding: 2px 10px; border-radius: 999px; border: 1px dashed color-mix(in srgb, var(--color-brand) 40%, var(--color-border));
  background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer;
}
.mm-pchat__chip:hover { color: var(--color-brand); border-style: solid; }
.mm-pchat__input { display: flex; gap: 8px; align-items: flex-end; }
/* 快捷按钮一行：按钮 + 一句说明（窄时说明换到下一行） */
.mm-pchat__quick { display: flex; align-items: center; gap: 6px 10px; flex-wrap: wrap; }
.mm-pchat__qbtn { flex: none; }
.mm-pchat__qbtn i { color: var(--color-brand); }
.mm-pchat__qhint { flex: 1 1 160px; min-width: 0; color: var(--color-text-secondary); font-size: 11.5px; line-height: 1.4; }
.mm-pchat__msg.typing span { white-space: normal; }
.mm-pchat__input textarea {
  flex: 1; min-width: 0; resize: none; min-height: 36px; max-height: 84px; padding: 7px 10px; border-radius: var(--radius-3); border: 1px solid var(--color-border);
  background: var(--color-bg-input); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.5; box-sizing: border-box;
  field-sizing: content; /* 按内容长高，到三行为止 */
}
.mm-pchat__input textarea:focus { outline: none; border-color: var(--color-brand); }
/* 面板排版（左右排的左栏）：占满整栏高，消息区吃掉剩下的高度自己滚，输入框和快捷说法贴底 */
.mm-pchat--panel { height: 100%; box-sizing: border-box; padding: 14px; gap: 10px; }
.mm-pchat--panel .mm-pchat__log { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
.mm-pchat--panel .mm-pchat__loghead b { font-size: 14px; }
.mm-pchat--panel .mm-pchat__list { flex: 1; min-height: 0; max-height: none; gap: 8px; }
.mm-pchat--panel .mm-pchat__msg { padding: 8px 12px; line-height: 1.6; }
.mm-pchat__msg.intro { color: var(--color-text-secondary); }
/* 面板排版、窗口矮：快捷说法收成一行（横向滚），把高度留给对话 */
@media (max-height: 800px) {
  .mm-pchat--panel .mm-pchat__chips { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .mm-pchat--panel .mm-pchat__chip { flex: none; }
}
/* 停靠排版、窗口矮的时候（笔记本）再省一点高度，把地方留给任务清单 */
@media (max-height: 780px) {
  .mm-pchat--dock .mm-pchat__list { max-height: 92px; }
  .mm-pchat--dock .mm-pchat__chips, .mm-pchat--dock .mm-pchat__hint, .mm-pchat--dock .mm-pchat__qhint { display: none; }
}
.spin { animation: mm-pchat-spin 1s linear infinite; }
@keyframes mm-pchat-spin { to { transform: rotate(360deg); } }
</style>
