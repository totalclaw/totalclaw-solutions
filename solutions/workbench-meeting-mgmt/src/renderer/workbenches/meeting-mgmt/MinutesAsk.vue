<template>
  <section class="mm-mchat" data-test="mm-minutes-chat">
    <header class="mm-mchat__head">
      <span class="mm-mchat__ico" aria-hidden="true"><i class="ri-sparkling-2-line"></i></span>
      <div class="mm-mchat__title">
        <h4>{{ $t('纪要助手') }}</h4>
        <small>{{ canRevise ? $t('问会上说了什么，也可以用一句话改摘要和议题') : $t('问会上说了什么，答案带会上原话') }}</small>
      </div>
      <span class="mm-mchat__tag">{{ $t('AI 生成') }}</span>
      <button v-if="msgs.length" type="button" class="mm-mchat__icon" :disabled="busy || applying" :title="$t('清空对话')" :aria-label="$t('清空对话')" data-test="mm-minutes-chat-clear" @click="clearChat">
        <i class="ri-delete-bin-6-line" aria-hidden="true"></i>
      </button>
    </header>

    <div ref="listEl" class="mm-mchat__list" aria-live="polite" data-test="mm-minutes-chat-list">
      <!-- 还没聊过：能做什么 + 可以这样说 -->
      <div v-if="!msgs.length" class="mm-mchat__intro">
        <p>{{ canRevise ? $t('提问：AI 按会上的原话回答，点引用跳到那一段。改纪要：说一句怎么改，AI 改好后先在左边预览，点「应用」才保存。') : $t('AI 按会上的原话回答，点引用跳到纪要里那一段。') }}</p>
        <span class="mm-mchat__label">{{ $t('可以这样说') }}</span>
        <div class="mm-mchat__examples">
          <button v-for="(ex, i) in examples" :key="ex.text" type="button" class="mm-mchat__ex" :disabled="busy" :data-test="`mm-minutes-chat-ex-${i}`" @click="useExample(ex)">
            <i :class="ex.mode === 'revise' ? 'ri-edit-2-line' : 'ri-question-line'" aria-hidden="true"></i>{{ ex.text }}
          </button>
        </div>
      </div>

      <template v-for="(msg, i) in msgs" :key="msg.id">
        <div v-if="msg.role === 'user'" class="mm-mchat__msg me" :data-test="`mm-minutes-chat-q-${i}`">
          <span v-if="msg.kind === 'revise'" class="mm-mchat__kind">{{ $t('改纪要') }}</span>
          <p>{{ msg.text }}</p>
        </div>
        <!-- 提问的回答：带原话引用 -->
        <div v-else-if="msg.kind === 'ask'" class="mm-mchat__msg ai" :class="{ err: !!msg.errorText }" :data-test="isLastAsk(i) ? 'mm-assist-ask' : undefined">
          <p v-if="msg.errorText" class="mm-mchat__err" role="alert"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ msg.errorText }}</p>
          <p v-else-if="msg.answer?.noAnswer" class="mm-mchat__plain" :data-test="isLastAsk(i) ? 'mm-assist-ask-noanswer' : undefined">{{ msg.answer.answer }}</p>
          <template v-else-if="msg.answer">
            <p :data-test="isLastAsk(i) ? 'mm-assist-ask-answer' : undefined">{{ msg.answer.answer }}</p>
            <span v-if="msg.answer.citations.length" class="mm-cites">
              <button v-for="(c, j) in msg.answer.citations" :key="j" type="button" class="mm-cite" :title="c.quote" :data-test="`mm-cite-${c.segmentId}`" @click="emit('jump', c.segmentId)">
                <i class="ri-chat-quote-line" aria-hidden="true"></i><span>{{ citeHead(c) }}</span><q>{{ short(c.quote) }}</q>
              </button>
            </span>
          </template>
        </div>
        <!-- 改纪要的结果：说改了什么 + 这次改动的要点；状态（待应用 / 已应用 / 已放弃） -->
        <div v-else class="mm-mchat__msg ai" :class="{ err: !!msg.errorText }" :data-test="`mm-minutes-revise-${i}`">
          <p v-if="msg.errorText" class="mm-mchat__err" role="alert"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ msg.errorText }}</p>
          <template v-else-if="msg.revision">
            <p :data-test="isLast(i) ? 'mm-minutes-revise-reply' : undefined">{{ msg.revision.reply }}</p>
            <ul v-if="changeNotes(msg.revision).length" class="mm-mchat__changes">
              <li v-for="n in changeNotes(msg.revision)" :key="n"><i class="ri-checkbox-blank-circle-fill" aria-hidden="true"></i>{{ n }}</li>
            </ul>
            <span v-if="msg.status && hasChange(msg.revision)" class="mm-mchat__state" :class="msg.status" :data-test="isLast(i) ? 'mm-minutes-revise-state' : undefined">
              {{ msg.status === 'pending' ? $t('左边是预览，还没保存') : msg.status === 'applied' ? $t('已应用到纪要') : msg.status === 'replaced' ? $t('已被下一次修改替代') : $t('已放弃') }}
            </span>
          </template>
        </div>
      </template>

      <div v-if="busy" class="mm-mchat__msg ai busy" role="status" data-test="mm-minutes-chat-busy">
        <p><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ busyKind === 'revise' ? $t('AI 正在改纪要…') : $t('AI 正在翻纪要…') }}</p>
      </div>
    </div>

    <!-- 有一份没应用的修改：操作固定在会话框底部（应用 / 放弃），不夹在消息里 -->
    <div v-if="pending" class="mm-mchat__pending" data-test="mm-minutes-revise-pending">
      <i class="ri-eye-line" aria-hidden="true"></i>
      <span>{{ $t('AI 改好的{what}已在左边预览', { what: pendingWhat }) }}</span>
      <span class="mm-grow"></span>
      <button type="button" class="ss-btn sm" :disabled="applying" data-test="mm-minutes-revise-discard" @click="discard">{{ $t('放弃') }}</button>
      <button type="button" class="ss-btn sm primary" :disabled="applying" data-test="mm-minutes-revise-apply" @click="apply">
        <i :class="applying ? 'ri-loader-4-line spin' : 'ri-check-line'" aria-hidden="true"></i>{{ $t('应用到纪要') }}
      </button>
    </div>
    <p v-if="applyError" class="mm-mchat__applyerr" role="alert" data-test="mm-minutes-revise-error"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ applyError }}</p>

    <form class="mm-mchat__bar" @submit.prevent="send()">
      <div v-if="canRevise" class="mm-mchat__modes" role="radiogroup" :aria-label="$t('这句话是')">
        <button type="button" role="radio" :aria-checked="mode === 'ask'" :class="{ on: mode === 'ask' }" data-test="mm-minutes-chat-mode-ask" @click="pickMode('ask')">
          <i class="ri-question-answer-line" aria-hidden="true"></i>{{ $t('提问') }}
        </button>
        <button type="button" role="radio" :aria-checked="mode === 'revise'" :class="{ on: mode === 'revise' }" data-test="mm-minutes-chat-mode-revise" @click="pickMode('revise')">
          <i class="ri-edit-2-line" aria-hidden="true"></i>{{ $t('改纪要') }}
        </button>
        <small v-if="autoSwitched" class="mm-mchat__auto">{{ $t('看起来是要改纪要，已切到「改纪要」') }}</small>
      </div>
      <div class="mm-mchat__input">
        <textarea
          ref="inputEl"
          v-model="text"
          rows="1"
          maxlength="500"
          :placeholder="mode === 'revise' ? $t('说一句怎么改，比如「把议题二和议题三合并」') : $t('问纪要：比如「接口文档谁负责、什么时候给」')"
          :aria-label="mode === 'revise' ? $t('改纪要') : $t('问纪要')"
          data-test="mm-assist-ask-input"
          @keydown.enter="onEnter"
          @input="onType"
        ></textarea>
        <button type="submit" class="mm-mchat__send" :disabled="busy || applying || !text.trim()" :title="mode === 'revise' ? $t('改纪要') : $t('问纪要')" :aria-label="mode === 'revise' ? $t('改纪要') : $t('问纪要')" data-test="mm-assist-ask-send">
          <i class="ri-send-plane-2-fill" aria-hidden="true"></i>
        </button>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
/**
 * 纪要助手（2.3.0，用户 2026-12-09：把「问纪要」做成和摘要、议题左右并排的会话窗口，也能用自然语言改摘要和议题）。
 *
 * 两种话：
 *   - 提问（能看这场会议的人都能问）：assist.meeting.ask，答案带原话引用，点引用在左边纪要里定位那一段；最近几轮问答一起带上。
 *   - 改纪要（只有能改纪要摘要的主持人看得到）：assist.minutes.revise 只出摘要 / 议题的草稿 →
 *     左边按草稿预览（emit preview），会话框底部固定「应用到纪要 / 放弃」；应用走 meeting.minutes.save（summaryLines / topics），
 *     接着再说一句就在没应用的草稿上继续改（base 带上草稿）。
 *   输入框上方是「提问 / 改纪要」切换；没手动选过时，话里像是在改（「改成」「合并」「删掉」…）自动切到改纪要，并提示一下。
 * 换会议清空。
 */
import { computed, nextTick, ref, watch } from 'vue';
import type { MmAssistAnswer, MmAssistCitation, MmAssistMinutesRevision, MmSegment } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { errorMessage, fmtClock, mm } from './shared';
import { speakerName, type MmMeetingDetail } from './meetingUi';
import { looksLikeMinutesRevise, revisionChangeNotes, type MinutesPreview } from './pagesLogic';

const props = defineProps<{ detail: MmMeetingDetail; /** 能用一句话改摘要和议题（主持人、纪要能改的时候） */ canRevise?: boolean }>();
const emit = defineEmits<{
  (e: 'jump', segmentId: string): void;
  /** 左边按这份草稿预览；null = 不预览 */
  (e: 'preview', draft: MinutesPreview | null): void;
  (e: 'changed'): void;
}>();

/** 带给 AI 的历史最多几轮 */
const HISTORY_MAX = 4;

type Mode = 'ask' | 'revise';
interface ChatMsg {
  id: number;
  role: 'user' | 'ai';
  kind: Mode;
  text?: string;
  question?: string;
  answer?: MmAssistAnswer;
  revision?: MmAssistMinutesRevision;
  errorText?: string;
  status?: 'pending' | 'applied' | 'discarded' | 'replaced';
}

const msgs = ref<ChatMsg[]>([]);
const text = ref('');
const mode = ref<Mode>('ask');
/** 这句话的模式是用户自己点的（不再自动切） */
const modeManual = ref(false);
const autoSwitched = ref(false);
const busy = ref(false);
const busyKind = ref<Mode>('ask');
const applying = ref(false);
const applyError = ref('');
const listEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLTextAreaElement | null>(null);
let nextId = 1;
let seq = 0;

const segById = computed(() => new Map<string, MmSegment>(props.detail.meeting.segments.map((s) => [s.id, s])));
const examples = computed(() => [
  { mode: 'ask' as Mode, text: i18nT('会上定了哪些事？') },
  { mode: 'ask' as Mode, text: i18nT('谁负责什么、什么时候完成？') },
  ...(props.canRevise ? [
    { mode: 'revise' as Mode, text: i18nT('把摘要改得更简短') },
    { mode: 'revise' as Mode, text: i18nT('把议题二和议题三合并成一个') },
  ] : []),
]);

/** 还没应用的那份修改（最近一条待应用的） */
const pendingMsg = computed(() => [...msgs.value].reverse().find((x) => x.role === 'ai' && x.kind === 'revise' && x.status === 'pending' && !!x.revision) ?? null);
/** 当前的草稿：会议现在的纪要叠上待应用的修改 */
const pendingDraft = computed<MinutesPreview | null>(() => {
  const r = pendingMsg.value?.revision;
  if (!r) return null;
  return { ...(r.summaryLines ? { summaryLines: r.summaryLines } : {}), ...(r.topics ? { topics: r.topics } : {}) };
});
const pending = computed(() => !!pendingDraft.value);
const pendingWhat = computed(() => {
  const d = pendingDraft.value;
  if (!d) return '';
  return d.summaryLines && d.topics ? i18nT('摘要和议题') : d.summaryLines ? i18nT('摘要') : i18nT('议题');
});
watch(pendingDraft, (d) => emit('preview', d), { immediate: true });

function short(t: string | undefined, max = 36): string {
  const x = String(t || '').trim();
  return x.length > max ? `${x.slice(0, max)}…` : x;
}
function citeHead(c: MmAssistCitation): string {
  const s = segById.value.get(c.segmentId);
  const who = c.speakerName || (s ? speakerName(props.detail, s.speakerLabel) : '');
  const at = typeof c.start === 'number' ? c.start : s?.start;
  return [who, typeof at === 'number' ? fmtClock(at) : ''].filter(Boolean).join(' · ');
}
function isLast(i: number): boolean {
  return i === msgs.value.length - 1;
}
function isLastAsk(i: number): boolean {
  for (let k = msgs.value.length - 1; k >= 0; k--) {
    const x = msgs.value[k]!;
    if (x.role === 'ai' && x.kind === 'ask') return k === i;
  }
  return false;
}
function hasChange(r: MmAssistMinutesRevision): boolean {
  return !!(r.summaryLines || r.topics);
}
function changeNotes(r: MmAssistMinutesRevision): string[] {
  const m = props.detail.meeting;
  return revisionChangeNotes({ summaryLines: m.summaryLines, topics: m.topics }, r);
}
function scrollToEnd(): void {
  void nextTick(() => { const el = listEl.value; if (el) el.scrollTop = el.scrollHeight; });
}
function autosize(): void {
  const el = inputEl.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(Math.max(el.scrollHeight, 38), 120)}px`;
}

function pickMode(m: Mode): void {
  mode.value = m;
  modeManual.value = true;
  autoSwitched.value = false;
  inputEl.value?.focus();
}
function onType(): void {
  autosize();
  if (!props.canRevise || modeManual.value) return;
  const want: Mode = looksLikeMinutesRevise(text.value) ? 'revise' : 'ask';
  autoSwitched.value = want === 'revise';
  mode.value = want;
}
function onEnter(ev: KeyboardEvent): void {
  // 输入法拼字时的回车是选字；Shift+回车换行
  if (ev.isComposing || ev.keyCode === 229 || ev.shiftKey) return;
  ev.preventDefault();
  void send();
}
function useExample(ex: { mode: Mode; text: string }): void {
  if (ex.mode === 'revise' && !props.canRevise) return;
  mode.value = ex.mode;
  modeManual.value = true;
  text.value = ex.text;
  void send();
}

function historyOf(kind: Mode): Array<{ q: string; a: string }> {
  const out: Array<{ q: string; a: string }> = [];
  for (const x of msgs.value) {
    if (x.role !== 'ai' || x.kind !== kind || x.errorText || !x.question) continue;
    const a = kind === 'ask' ? x.answer?.answer : x.revision?.reply;
    if (a) out.push({ q: x.question, a });
  }
  return out.slice(-HISTORY_MAX);
}

async function send(): Promise<void> {
  const q = text.value.trim();
  if (!q || busy.value || applying.value) return;
  const kind: Mode = props.canRevise ? mode.value : 'ask';
  const my = ++seq;
  const history = historyOf(kind);
  msgs.value = [...msgs.value, { id: nextId++, role: 'user', kind, text: q }];
  text.value = '';
  modeManual.value = false;
  autoSwitched.value = false;
  void nextTick(autosize);
  busy.value = true;
  busyKind.value = kind;
  applyError.value = '';
  scrollToEnd();
  try {
    if (kind === 'ask') {
      const res = await mm<MmAssistAnswer>('assist.meeting.ask', {
        id: props.detail.meeting.id, question: q, ...(history.length ? { history } : {}),
      });
      if (my !== seq) return;
      const answer: MmAssistAnswer = {
        answer: String(res?.answer || ''),
        citations: Array.isArray(res?.citations) ? res.citations.filter((c) => c && c.segmentId) : [],
        noAnswer: !!res?.noAnswer,
      };
      msgs.value = [...msgs.value, { id: nextId++, role: 'ai', kind, question: q, answer }];
    } else {
      // 接着改：在还没应用的草稿上改
      const m = props.detail.meeting;
      const d = pendingDraft.value;
      const base = {
        summaryLines: d?.summaryLines ?? [...m.summaryLines],
        topics: (d?.topics ?? m.topics).map((t) => ({ title: t.title, segmentIds: [...t.segmentIds] })),
      };
      const res = await mm<MmAssistMinutesRevision>('assist.minutes.revise', {
        id: m.id, instruction: q, base, ...(history.length ? { history } : {}),
      });
      if (my !== seq) return;
      // 这次没动的部分沿用还没应用的草稿（服务端是在草稿上改的）；不是在改纪要的话原样只回一句说明
      const keep = !res?.unsupported;
      const revision: MmAssistMinutesRevision = {
        reply: String(res?.reply || ''),
        ...(Array.isArray(res?.summaryLines) ? { summaryLines: res.summaryLines.map(String) } : (keep && d?.summaryLines ? { summaryLines: d.summaryLines } : {})),
        ...(Array.isArray(res?.topics) ? { topics: res.topics } : (keep && d?.topics ? { topics: d.topics } : {})),
        ...(res?.unsupported ? { unsupported: true } : {}),
      };
      // 上一份没应用的草稿被这一份接着改了（这一份已经包含它的改动）
      const changed = hasChange(revision) && !res?.unsupported;
      msgs.value = [
        ...msgs.value.map((x) => (x.status === 'pending' && changed ? { ...x, status: 'replaced' as const } : x)),
        { id: nextId++, role: 'ai', kind, question: q, revision, ...(changed ? { status: 'pending' as const } : {}) },
      ];
    }
  } catch (e) {
    if (my !== seq) return;
    msgs.value = [...msgs.value, { id: nextId++, role: 'ai', kind, question: q, errorText: errorMessage(e) }];
  } finally {
    if (my === seq) {
      busy.value = false;
      scrollToEnd();
    }
  }
}

async function apply(): Promise<void> {
  const msg = pendingMsg.value;
  const d = pendingDraft.value;
  if (!msg || !d || applying.value) return;
  applying.value = true;
  applyError.value = '';
  try {
    await mm('meeting.minutes.save', {
      id: props.detail.meeting.id,
      ...(d.summaryLines ? { summaryLines: d.summaryLines } : {}),
      ...(d.topics ? { topics: d.topics.map((t) => ({ title: t.title, segmentIds: [...t.segmentIds] })) } : {}),
    });
    msgs.value = msgs.value.map((x) => (x.id === msg.id ? { ...x, status: 'applied' as const } : x));
    emit('changed');
  } catch (e) {
    applyError.value = errorMessage(e);
  } finally {
    applying.value = false;
    scrollToEnd();
  }
}
/**
 * 作废还没应用的草稿。正在改的那一句（在这份草稿上接着改的）也一起作废：不然它回来又把草稿带回来。
 * note：给会话里补一句说明（为什么没了）。
 */
function dropDraft(note = ''): void {
  if (busy.value && busyKind.value === 'revise') {
    seq++;
    busy.value = false;
  }
  msgs.value = msgs.value.map((x) => (x.status === 'pending' ? { ...x, status: 'discarded' as const } : x));
  if (note) msgs.value = [...msgs.value, { id: nextId++, role: 'ai', kind: 'revise', revision: { reply: note } }];
  applyError.value = '';
  scrollToEnd();
}
function discard(): void {
  dropDraft(busy.value && busyKind.value === 'revise' ? i18nT('已放弃。AI 正在改的那一句也不用了。') : '');
}
function clearChat(): void {
  seq++;
  busy.value = false;
  msgs.value = [];
  applyError.value = '';
  inputEl.value?.focus();
}
watch(() => props.detail.meeting.id, () => { clearChat(); text.value = ''; mode.value = 'ask'; modeManual.value = false; });
// 不能改了（定稿流程往前走了 / 换了身份）：没应用的草稿作废，回到提问
watch(() => props.canRevise, (v) => { if (!v) { dropDraft(); mode.value = 'ask'; } });
// 已保存的摘要 / 议题在草稿出来之后变了（「AI 重新整理」、改发言人带着改了人名、在别处保存）：
// 草稿是按旧内容写的，应用会把新改的盖掉 —— 作废并说一句。自己点「应用」之后的刷新不算（那时已经没有待应用的了）
const savedKey = computed(() => JSON.stringify([props.detail.meeting.summaryLines, props.detail.meeting.topics.map((t) => [t.title, t.segmentIds])]));
watch(savedKey, () => {
  if (applying.value) return;
  if (!pending.value && !(busy.value && busyKind.value === 'revise')) return;
  dropDraft(i18nT('纪要刚被改过（重新整理、改发言人或在别处保存），没应用的修改是按改之前的内容写的，已作废。需要的话请再说一次。'));
});
</script>

<style scoped>
.mm-mchat { display: grid; grid-template-rows: auto minmax(0, 1fr) auto auto auto; min-width: 0; min-height: 0; height: 100%; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); overflow: hidden; }
.mm-mchat__head { display: flex; align-items: center; gap: 8px; padding: 12px 12px 12px 14px; border-bottom: 1px solid var(--color-border-subtle, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card)); }
.mm-mchat__ico { width: 30px; height: 30px; flex: none; border-radius: var(--radius-4); display: grid; place-items: center; background: color-mix(in srgb, var(--color-brand) 14%, transparent); color: var(--color-brand); font-size: 16px; }
.mm-mchat__title { flex: 1; min-width: 0; display: grid; gap: 1px; }
.mm-mchat__title h4 { margin: 0; font-size: 14px; font-weight: 700; }
.mm-mchat__title small { font-size: 11.5px; color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-mchat__tag { padding: 0 6px; border-radius: var(--radius-2); font-size: 11px; line-height: 18px; font-weight: 600; color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 12%, transparent); white-space: nowrap; }
.mm-mchat__icon { width: 28px; height: 28px; flex: none; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); cursor: pointer; display: grid; place-items: center; font-size: 15px; }
.mm-mchat__icon:hover:not(:disabled) { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-mchat__icon:disabled { opacity: .45; cursor: default; }

.mm-mchat__list { overflow-y: auto; overscroll-behavior: contain; padding: 14px; display: flex; flex-direction: column; gap: 10px; min-height: 160px; }
.mm-mchat__intro { display: grid; gap: 8px; }
.mm-mchat__intro p { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-mchat__label { font-size: 12px; color: var(--color-text-secondary); }
.mm-mchat__examples { display: grid; gap: 6px; }
.mm-mchat__ex {
  display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 6px 10px; border-radius: var(--radius-4); text-align: start;
  border: 1px solid color-mix(in srgb, var(--color-brand) 25%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card));
  color: var(--color-text-primary); font: inherit; font-size: 12.5px; cursor: pointer;
}
.mm-mchat__ex i { color: var(--color-brand); }
.mm-mchat__ex:hover:not(:disabled) { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 9%, var(--color-bg-card)); }
.mm-mchat__ex:disabled { opacity: .55; cursor: default; }

.mm-mchat__msg { max-width: 92%; display: grid; gap: 6px; }
.mm-mchat__msg p { margin: 0; font-size: 13px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; }
.mm-mchat__msg.me { align-self: flex-end; padding: 8px 12px; border-radius: 14px 14px 4px 14px; background: var(--color-brand); color: var(--color-on-accent, #fff); }
[dir='rtl'] .mm-mchat__msg.me { border-radius: 14px 14px 14px 4px; }
.mm-mchat__kind { justify-self: start; padding: 0 6px; border-radius: var(--radius-2); font-size: 10.5px; line-height: 16px; font-weight: 700; background: color-mix(in srgb, #fff 22%, transparent); }
.mm-mchat__msg.ai { align-self: flex-start; padding: 10px 12px; border-radius: 14px 14px 14px 4px; background: var(--color-bg-hover); color: var(--color-text-primary); }
[dir='rtl'] .mm-mchat__msg.ai { border-radius: 14px 14px 4px 14px; }
.mm-mchat__msg.ai.err { background: color-mix(in srgb, var(--color-danger) 8%, var(--color-bg-card)); }
.mm-mchat__msg.busy p { display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-mchat__err { display: flex; align-items: center; gap: 6px; color: var(--color-danger); }
.mm-mchat__plain { color: var(--color-text-secondary); }
.mm-mchat__changes { list-style: none; margin: 0; padding: 0; display: grid; gap: 3px; font-size: 12px; color: var(--color-text-secondary); }
.mm-mchat__changes li { display: flex; align-items: baseline; gap: 6px; }
.mm-mchat__changes i { font-size: 6px; color: var(--color-brand); transform: translateY(-2px); }
.mm-mchat__state { justify-self: start; padding: 0 8px; border-radius: var(--radius-pill); font-size: 11.5px; line-height: 20px; font-weight: 600; }
.mm-mchat__state.pending { background: color-mix(in srgb, var(--color-warning) 15%, transparent); color: var(--color-warning); }
.mm-mchat__state.applied { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-mchat__state.discarded, .mm-mchat__state.replaced { background: var(--color-bg-card); color: var(--color-text-muted); }

.mm-mchat__pending { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-top: 1px solid color-mix(in srgb, var(--color-warning) 35%, var(--color-border)); background: color-mix(in srgb, var(--color-warning) 8%, var(--color-bg-card)); font-size: 12.5px; }
.mm-mchat__pending > i { color: var(--color-warning); }
.mm-mchat__pending .ss-btn { display: inline-flex; align-items: center; gap: 4px; }
.mm-mchat__applyerr { margin: 0; padding: 6px 12px; display: flex; align-items: center; gap: 6px; color: var(--color-danger); font-size: 12.5px; }

.mm-mchat__bar { display: grid; gap: 8px; padding: 10px 12px 12px; border-top: 1px solid var(--color-border-subtle, var(--color-border)); }
.mm-mchat__modes { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.mm-mchat__modes button { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer; }
.mm-mchat__modes button.on { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 10%, var(--color-bg-card)); color: var(--color-brand); font-weight: 700; }
.mm-mchat__auto { font-size: 11.5px; color: var(--color-text-muted); margin-inline-start: 4px; }
.mm-mchat__input { display: flex; align-items: flex-end; gap: 8px; }
.mm-mchat__input textarea {
  flex: 1; min-width: 0; min-height: 38px; max-height: 120px; resize: none; box-sizing: border-box; padding: 9px 12px; border-radius: 19px;
  border: 1px solid var(--color-border); background: var(--color-bg-input, var(--color-bg-card)); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.5; outline: none;
}
.mm-mchat__input textarea:focus { border-color: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 14%, transparent); }
.mm-mchat__send { width: 38px; height: 38px; flex: none; border-radius: 50%; border: none; cursor: pointer; display: grid; place-items: center; font-size: 16px; background: var(--color-brand); color: var(--color-on-accent, #fff); transition: filter .15s, opacity .15s; }
.mm-mchat__send:hover:not(:disabled) { filter: brightness(1.08); }
.mm-mchat__send:disabled { opacity: .4; cursor: default; }
[dir='rtl'] .mm-mchat__send i { transform: scaleX(-1); }

.mm-grow { flex: 1; }
.mm-cites { display: flex; flex-wrap: wrap; gap: 4px; }
.mm-cite { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 1px 8px; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; line-height: 20px; cursor: pointer; }
.mm-cite:hover, .mm-cite:focus-visible { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); outline: none; }
.mm-cite q { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px; color: var(--color-text-primary); }
.spin { animation: mm-mchat-spin 1s linear infinite; }
@keyframes mm-mchat-spin { to { transform: rotate(360deg); } }
</style>
