<template>
  <section class="mm-mchat" data-test="mm-summary-chat">
    <header class="mm-mchat__head">
      <span class="mm-mchat__ico" aria-hidden="true"><i class="ri-sparkling-2-line"></i></span>
      <div class="mm-mchat__title">
        <h4>{{ $t('总结助手') }}</h4>
        <small>{{ $t('用一句话改总结报告，改好先在左边预览') }}</small>
      </div>
      <span class="mm-mchat__tag">{{ $t('AI 生成') }}</span>
      <button v-if="msgs.length" type="button" class="mm-mchat__icon" :disabled="busy || applying" :title="$t('清空对话')" :aria-label="$t('清空对话')" data-test="mm-summary-chat-clear" @click="clearChat">
        <i class="ri-delete-bin-6-line" aria-hidden="true"></i>
      </button>
    </header>

    <div ref="listEl" class="mm-mchat__list" aria-live="polite" data-test="mm-summary-chat-list">
      <div v-if="!msgs.length" class="mm-mchat__intro">
        <p>{{ $t('说一句怎么改，AI 只改你点到的章节，其余章节和统计表原样保留；改好后先在左边预览，点「应用」才保存。材料里没有的数字不会写进去。') }}</p>
        <span class="mm-mchat__label">{{ $t('可以这样说') }}</span>
        <div class="mm-mchat__examples">
          <button v-for="(ex, i) in examples" :key="ex" type="button" class="mm-mchat__ex" :disabled="busy || !!disabledText" :data-test="`mm-summary-chat-ex-${i}`" @click="useExample(ex)">
            <i class="ri-edit-2-line" aria-hidden="true"></i>{{ ex }}
          </button>
        </div>
      </div>

      <template v-for="(msg, i) in msgs" :key="msg.id">
        <div v-if="msg.role === 'user'" class="mm-mchat__msg me" :data-test="`mm-summary-chat-q-${i}`"><p>{{ msg.text }}</p></div>
        <div v-else class="mm-mchat__msg ai" :class="{ err: !!msg.errorText }" :data-test="`mm-summary-revise-${i}`">
          <p v-if="msg.errorText" class="mm-mchat__err" role="alert"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ msg.errorText }}</p>
          <template v-else-if="msg.revision">
            <p :data-test="isLast(i) ? 'mm-summary-revise-reply' : undefined">{{ msg.revision.reply }}</p>
            <ul v-if="changeNotes(msg.revision).length" class="mm-mchat__changes" :data-test="isLast(i) ? 'mm-summary-revise-changes' : undefined">
              <li v-for="n in changeNotes(msg.revision)" :key="n"><i class="ri-checkbox-blank-circle-fill" aria-hidden="true"></i>{{ n }}</li>
            </ul>
            <span v-if="msg.status && msg.revision.markdown" class="mm-mchat__state" :class="msg.status" :data-test="isLast(i) ? 'mm-summary-revise-state' : undefined">
              {{ msg.status === 'pending' ? $t('左边是预览，还没保存') : msg.status === 'applied' ? $t('已应用到总结报告') : msg.status === 'replaced' ? $t('已被下一次修改替代') : $t('已放弃') }}
            </span>
          </template>
        </div>
      </template>

      <div v-if="busy" class="mm-mchat__msg ai busy" role="status" data-test="mm-summary-chat-busy">
        <p><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('AI 正在改总结…') }}</p>
      </div>
    </div>

    <!-- 有一份没应用的修改：应用 / 放弃固定在会话框底部 -->
    <div v-if="pendingMarkdown !== null" class="mm-mchat__pending" data-test="mm-summary-revise-pending">
      <i class="ri-eye-line" aria-hidden="true"></i>
      <span>{{ $t('AI 改好的总结已在左边预览') }}</span>
      <span class="mm-grow"></span>
      <button type="button" class="ss-btn sm" :disabled="applying" data-test="mm-summary-revise-discard" @click="discard">{{ $t('放弃') }}</button>
      <button type="button" class="ss-btn sm primary" :disabled="applying || busy" :title="busy ? $t('AI 还在接着改，改完再应用') : undefined" data-test="mm-summary-revise-apply" @click="apply">
        <i :class="applying ? 'ri-loader-4-line spin' : 'ri-check-line'" aria-hidden="true"></i>{{ $t('应用到总结') }}
      </button>
    </div>
    <p v-if="applyError" class="mm-mchat__applyerr" role="alert" data-test="mm-summary-revise-error"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ applyError }}</p>

    <form class="mm-mchat__bar" @submit.prevent="send()">
      <small v-if="disabledText" class="mm-mchat__auto" data-test="mm-summary-chat-disabled">{{ disabledText }}</small>
      <div class="mm-mchat__input">
        <textarea
          ref="inputEl"
          v-model="text"
          rows="1"
          maxlength="500"
          :disabled="!!disabledText"
          :placeholder="$t('说一句怎么改，比如「总结与建议写具体一点」')"
          :aria-label="$t('改总结')"
          data-test="mm-summary-chat-input"
          @keydown.enter="onEnter"
          @input="autosize"
        ></textarea>
        <button type="submit" class="mm-mchat__send" :disabled="busy || applying || !!disabledText || !text.trim()" :title="$t('改总结')" :aria-label="$t('改总结')" data-test="mm-summary-chat-send">
          <i class="ri-send-plane-2-fill" aria-hidden="true"></i>
        </button>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
/**
 * 总结助手（2.4.0，P1：项目总结照纪要的做法改成「左正文、右助手」）。项目负责人在结项中、报告生成好之后用。
 * 说一句怎么改 → assist.project.summary.revise 只出草稿（按章节改，其余章节原样，材料没有的数字整句删掉）→
 * 左边按草稿预览（emit preview），会话框底部「应用到总结 / 放弃」；应用走原来的 project.summary.save；
 * 接着再说一句就在没应用的草稿上继续改（base 带上草稿）。
 * 和纪要助手一样（2.3.0 审查后补的）：AI 正在接着改时「放弃」，那一句也作废；草稿出来以后已保存的报告变了
 * （在线修改、重新生成），草稿作废并说一句，不拿旧草稿盖新内容。
 */
import { computed, nextTick, ref, watch } from 'vue';
import type { MmAssistSummaryRevision } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm } from './shared';

const props = defineProps<{
  projectId: string;
  /** 已保存的报告正文 */
  saved: string;
  /** 现在不能用（正在生成 / 正在手动改）时的说明；有值就禁用输入 */
  disabledText?: string;
}>();
const emit = defineEmits<{
  /** 没应用的草稿（null = 没有）：父组件按它在左边预览 */
  (e: 'preview', markdown: string | null): void;
  (e: 'changed'): void;
  /** AI 正在改（父组件这时先不让在线修改 / 重新生成 / 审核通过） */
  (e: 'busy', v: boolean): void;
}>();

const HISTORY_MAX = 4;

interface ChatMsg {
  id: number;
  role: 'user' | 'ai';
  text?: string;
  question?: string;
  revision?: MmAssistSummaryRevision;
  errorText?: string;
  status?: 'pending' | 'applied' | 'discarded' | 'replaced';
}

const msgs = ref<ChatMsg[]>([]);
const text = ref('');
const busy = ref(false);
const applying = ref(false);
const applyError = ref('');
const listEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLTextAreaElement | null>(null);
let nextId = 1;
let seq = 0;
/** 自己刚应用的正文：父组件刷新后已保存的报告变成它，不算「别处改过」 */
let appliedMd: string | null = null;

const examples = computed(() => [
  i18nT('把「总结与建议」写得更具体'),
  i18nT('项目概况压成两三句话'),
  i18nT('加一节「遗留问题」，只写材料里有的'),
]);

const pendingMsg = computed(() => [...msgs.value].reverse().find((x) => x.role === 'ai' && x.status === 'pending' && !!x.revision?.markdown) ?? null);
const pendingMarkdown = computed<string | null>(() => pendingMsg.value?.revision?.markdown ?? null);
watch(pendingMarkdown, (v) => emit('preview', v), { immediate: true });
watch(busy, (v) => emit('busy', v), { immediate: true });

function changeNotes(r: MmAssistSummaryRevision): string[] {
  const out = (r.changes ?? []).map((c) => (c.kind === 'add'
    ? i18nT('新增「{heading}」', { heading: c.heading })
    : c.kind === 'remove' ? i18nT('删除「{heading}」', { heading: c.heading }) : i18nT('改写「{heading}」', { heading: c.heading })));
  if (r.dropped) out.push(i18nT('有 {n} 句带了材料里没有的数字，已删掉', { n: r.dropped }));
  for (const x of r.skipped ?? []) out.push(x);
  return out;
}
function isLast(i: number): boolean {
  return i === msgs.value.length - 1;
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
function onEnter(ev: KeyboardEvent): void {
  // 输入法拼字时的回车是选字；Shift+回车换行
  if (ev.isComposing || ev.keyCode === 229 || ev.shiftKey) return;
  ev.preventDefault();
  void send();
}
function useExample(ex: string): void {
  text.value = ex;
  void send();
}
function historyOf(): Array<{ q: string; a: string }> {
  const out: Array<{ q: string; a: string }> = [];
  for (const x of msgs.value) if (x.role === 'ai' && !x.errorText && x.question && x.revision?.reply) out.push({ q: x.question, a: x.revision.reply });
  return out.slice(-HISTORY_MAX);
}

async function send(): Promise<void> {
  const q = text.value.trim();
  if (!q || busy.value || applying.value || props.disabledText) return;
  const my = ++seq;
  const history = historyOf();
  const base = pendingMarkdown.value;
  msgs.value = [...msgs.value, { id: nextId++, role: 'user', text: q }];
  text.value = '';
  void nextTick(autosize);
  busy.value = true;
  applyError.value = '';
  scrollToEnd();
  try {
    const res = await mm<MmAssistSummaryRevision>('assist.project.summary.revise', {
      id: props.projectId, instruction: q, ...(base !== null ? { base } : {}), ...(history.length ? { history } : {}),
    });
    if (my !== seq) return;
    const markdown = typeof res?.markdown === 'string' && res.markdown.trim() && !res.unsupported ? res.markdown : undefined;
    const revision: MmAssistSummaryRevision = {
      reply: String(res?.reply || ''),
      ...(markdown ? { markdown } : {}),
      ...(markdown && Array.isArray(res?.changes) ? { changes: res.changes } : {}),
      ...(typeof res?.dropped === 'number' && res.dropped > 0 ? { dropped: res.dropped } : {}),
      ...(Array.isArray(res?.skipped) && res.skipped.length ? { skipped: res.skipped.map(String) } : {}),
      ...(res?.unsupported ? { unsupported: true } : {}),
    };
    // 这一份包含了上一份没应用的改动（是在它上面改的）：上一份标「已被替代」。这次没改（只回了一句）就留着上一份
    msgs.value = [
      ...msgs.value.map((x) => (x.status === 'pending' && markdown ? { ...x, status: 'replaced' as const } : x)),
      { id: nextId++, role: 'ai', question: q, revision, ...(markdown ? { status: 'pending' as const } : {}) },
    ];
  } catch (e) {
    if (my !== seq) return;
    msgs.value = [...msgs.value, { id: nextId++, role: 'ai', question: q, errorText: errorMessage(e) }];
  } finally {
    if (my === seq) {
      busy.value = false;
      scrollToEnd();
    }
  }
}

async function apply(): Promise<void> {
  const msg = pendingMsg.value;
  const markdown = pendingMarkdown.value;
  if (!msg || markdown === null || applying.value || busy.value) return;
  applying.value = true;
  applyError.value = '';
  try {
    // basedOn：草稿是按这一版改的；服务端发现已保存的已经变了就不存（旧草稿不盖新内容）
    await mm('project.summary.save', { id: props.projectId, markdown, basedOn: props.saved });
    appliedMd = markdown;
    msgs.value = msgs.value.map((x) => (x.id === msg.id ? { ...x, status: 'applied' as const } : x));
    emit('changed');
  } catch (e) {
    applyError.value = errorMessage(e);
  } finally {
    applying.value = false;
    scrollToEnd();
  }
}
/** 作废没应用的草稿；正在接着改的那一句（在这份草稿上改的）也作废，不然它回来又把草稿带回来。note：会话里补一句为什么 */
function dropDraft(note = ''): void {
  if (busy.value) {
    seq++;
    busy.value = false;
  }
  msgs.value = msgs.value.map((x) => (x.status === 'pending' ? { ...x, status: 'discarded' as const } : x));
  if (note) msgs.value = [...msgs.value, { id: nextId++, role: 'ai', revision: { reply: note } }];
  applyError.value = '';
  scrollToEnd();
}
function discard(): void {
  dropDraft(busy.value ? i18nT('已放弃。AI 正在改的那一句也不用了。') : '');
}
function clearChat(): void {
  seq++;
  appliedMd = null;
  busy.value = false;
  msgs.value = [];
  applyError.value = '';
  inputEl.value?.focus();
}
watch(() => props.projectId, () => { clearChat(); text.value = ''; });
// 已保存的报告在草稿出来之后变了（在线修改、重新生成）：草稿按旧内容写的，作废并说一句。自己点「应用」后的刷新不算
watch(() => props.saved, (v) => {
  if (applying.value || v === appliedMd) return;
  if (pendingMarkdown.value === null && !busy.value) return;
  dropDraft(i18nT('总结报告刚被改过（在线修改或重新生成），没应用的修改是按改之前的内容写的，已作废。需要的话请再说一次。'));
});
// 不能用了（开始重新生成）：没应用的草稿作废，并说明为什么
watch(() => !!props.disabledText, (v) => {
  if (v && (pendingMarkdown.value !== null || busy.value)) dropDraft(i18nT('总结报告开始重新生成，没应用的修改已作废。生成好后可以再说一次。'));
});
</script>

<style scoped src="./mmChat.css"></style>
