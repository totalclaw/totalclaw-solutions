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
      <button type="button" class="ss-btn sm primary" :disabled="applying || revising" :title="revising ? $t('AI 还在接着改，改完再应用') : undefined" data-test="mm-minutes-revise-apply" @click="apply">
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
  if (!msg || !d || applying.value || revising.value) return;
  applying.value = true;
  applyError.value = '';
  // 应用后已保存的纪要应该变成这样：父组件刷新到这一份时不算「别处改过」
  const expectKey = minutesKey(d.summaryLines ?? props.detail.meeting.summaryLines, d.topics ?? props.detail.meeting.topics);
  try {
    await mm('meeting.minutes.save', {
      id: props.detail.meeting.id,
      ...(d.summaryLines ? { summaryLines: d.summaryLines } : {}),
      ...(d.topics ? { topics: d.topics.map((t) => ({ title: t.title, segmentIds: [...t.segmentIds] })) } : {}),
    });
    appliedKey = expectKey;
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
function minutesKey(lines: readonly string[], topics: ReadonlyArray<{ title: string; segmentIds: readonly string[] }>): string {
  return JSON.stringify([lines, topics.map((t) => [t.title, t.segmentIds])]);
}
const savedKey = computed(() => minutesKey(props.detail.meeting.summaryLines, props.detail.meeting.topics));
/** AI 正在改纪要（不是在回答提问） */
const revising = computed(() => busy.value && busyKind.value === 'revise');
/** 自己刚应用的纪要：父组件刷新后已保存的变成它，不算「别处改过」 */
let appliedKey: string | null = null;
watch(savedKey, (v) => {
  if (applying.value || v === appliedKey) return;
  if (!pending.value && !(busy.value && busyKind.value === 'revise')) return;
  dropDraft(i18nT('纪要刚被改过（重新整理、改发言人或在别处保存），没应用的修改是按改之前的内容写的，已作废。需要的话请再说一次。'));
});
</script>

<style scoped src="./mmChat.css"></style>
