<template>
  <div class="mm-bask" data-test="mm-board-ask">
    <!-- 收起时：右下角一个圆形按钮（2.3.0 用户定：默认收起，不占看板的版面） -->
    <button
      v-show="!open"
      ref="fabEl"
      type="button"
      class="mm-bask__fab"
      :aria-label="$t('问看板')"
      :title="$t('问看板：用一句话问，AI 按看板上的数回答')"
      aria-haspopup="dialog"
      :aria-expanded="open"
      data-test="mm-board-ask-fab"
      @click="openPanel"
    >
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>
      <span v-if="unseen" class="mm-bask__dot" aria-hidden="true"></span>
    </button>

    <!-- 展开时：从按钮的位置向上拉起一个会话框 -->
    <Transition name="mm-bask-pop">
      <section
        v-if="open"
        class="mm-bask__panel"
        role="dialog"
        :aria-label="$t('问看板')"
        data-test="mm-board-ask-panel"
        @keydown.esc.stop="closePanel"
      >
        <header class="mm-bask__head">
          <span class="mm-bask__ico" aria-hidden="true"><i class="ri-sparkling-2-line"></i></span>
          <div class="mm-bask__title">
            <h3>{{ $t('问看板') }}</h3>
            <small data-test="mm-board-ask-scope">{{ scopeText }}</small>
          </div>
          <span class="mm-bask__tag">{{ $t('AI 生成') }}</span>
          <button v-if="msgs.length" type="button" class="mm-bask__icon" :title="$t('清空对话')" :aria-label="$t('清空对话')" :disabled="busy" data-test="mm-board-ask-clear" @click="clearChat"><i class="ri-delete-bin-6-line" aria-hidden="true"></i></button>
          <button type="button" class="mm-bask__icon" :title="$t('收起')" :aria-label="$t('收起')" data-test="mm-board-ask-close" @click="closePanel"><i class="ri-subtract-line" aria-hidden="true"></i></button>
        </header>

        <div ref="listEl" class="mm-bask__list" aria-live="polite" data-test="mm-board-ask-list">
          <!-- 还没问过：说明 + 可以这样问 -->
          <div v-if="!msgs.length" class="mm-bask__intro">
            <p>{{ $t('用一句话问，AI 按看板上的数回答，只回答、不改数据。') }}</p>
            <span class="mm-bask__label">{{ $t('可以这样问') }}</span>
            <div class="mm-bask__examples" role="group" :aria-label="$t('可以这样问')">
              <button v-for="(ex, i) in EXAMPLES" :key="ex" type="button" class="mm-bask__ex" :disabled="busy" :data-test="`mm-board-ask-ex-${i}`" @click="ask(ex)">
                <i class="ri-question-line" aria-hidden="true"></i>{{ ex }}
              </button>
            </div>
          </div>

          <template v-for="(m, i) in msgs" :key="m.id">
            <div v-if="m.role === 'user'" class="mm-bask__msg me" :data-test="`mm-board-ask-q-${i}`"><p>{{ m.text }}</p></div>
            <div v-else class="mm-bask__msg ai" :class="{ err: !!m.errorText }" :data-test="`mm-board-ask-a-${i}`">
              <p v-if="m.errorText" class="mm-bask__err" role="alert" :data-test="isLast(i) ? 'mm-assist-board-error' : undefined">
                <i class="ri-error-warning-line" aria-hidden="true"></i><span>{{ m.errorText }}</span>
                <button v-if="isLast(i)" type="button" class="ss-link" :disabled="busy" data-test="mm-assist-board-regen" @click="retry">{{ $t('重试') }}</button>
              </p>
              <template v-else>
                <p class="mm-bask__answer" :data-test="isLast(i) ? 'mm-assist-board-answer' : undefined">{{ m.answer?.answer }}</p>
                <div v-if="taskChips(m).length" class="mm-bask__chips">
                  <span class="mm-bask__label">{{ $t('相关任务') }}</span>
                  <button
                    v-for="t in taskChips(m)"
                    :key="t.id"
                    type="button"
                    class="mm-linkchip"
                    :title="t.title"
                    :data-test="isLast(i) ? `mm-assist-board-task-${t.id}` : undefined"
                    @click="openLink({ kind: 'task', id: t.id })"
                  ><i class="ri-checkbox-circle-line" aria-hidden="true"></i><span>{{ t.title }}</span></button>
                </div>
                <div v-if="deptChips(m).length" class="mm-bask__chips">
                  <span class="mm-bask__label">{{ $t('相关部门') }}</span>
                  <template v-for="d in deptChips(m)" :key="d.id">
                    <button
                      v-if="d.inBoard"
                      type="button"
                      class="mm-linkchip"
                      :title="$t('下面的任务只看这个部门')"
                      :data-test="isLast(i) ? `mm-assist-board-dept-${d.id}` : undefined"
                      @click="emit('dept', d.id)"
                    ><i class="ri-building-line" aria-hidden="true"></i><span>{{ d.name }}</span></button>
                    <span v-else class="mm-linkchip plain" :data-test="isLast(i) ? `mm-assist-board-dept-${d.id}` : undefined"><i class="ri-building-line" aria-hidden="true"></i><span>{{ d.name }}</span></span>
                  </template>
                </div>
              </template>
            </div>
          </template>

          <div v-if="busy" class="mm-bask__msg ai busy" role="status" data-test="mm-board-ask-busy">
            <p><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('AI 正在看看板上的数…') }}</p>
          </div>
        </div>

        <form class="mm-bask__bar" @submit.prevent="ask(q)">
          <label class="mm-bask__input">
            <input
              ref="inputEl"
              v-model="q"
              type="text"
              maxlength="200"
              :placeholder="$t('比如：哪个部门逾期最多？')"
              :aria-label="$t('问看板')"
              data-test="mm-board-ask-input"
            />
          </label>
          <button type="submit" class="mm-bask__send" :disabled="busy || !q.trim()" :aria-label="$t('问一下')" :title="$t('问一下')" data-test="mm-board-ask-go">
            <i class="ri-send-plane-2-fill" aria-hidden="true"></i>
          </button>
        </form>
      </section>
    </Transition>
  </div>
</template>

<script setup lang="ts">
/**
 * 看板「问看板」（2.2.0 智能体助手）：assist.board.ask { question, projectId? } 只回答，不改数据；范围和看板本身一样（主进程按 board.get 的权限算）。
 * 答案里提到的任务做成可点的名称标签（openLink 去任务页，能「返回」看板）；部门标签点了把看板下面的任务筛成这个部门（和点部门表那一行一样）。
 * 看板现在按项目筛着就把这个项目带上。
 *
 * 2.3.0（用户 2026-12-09）：默认收起成右下角的圆形按钮，点了向上拉起一个会话框，在里面一问一答（保留这次的问答记录，
 * 点进任务再「返回」时还在）；Esc / 收起按钮收回去。每次提问仍是单独一问（不带上文），数据范围跟着看板当前的项目走。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmAssistBoardAnswer, MmTaskView } from '../../../shared/meetingMgmt/types';
import type { MmBoardDeptRow } from '../../../shared/meetingMgmt/board';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm, mmViewState, openLink } from './shared';

const props = defineProps<{ projectId?: string; projectName?: string; tasks?: MmTaskView[]; depts?: MmBoardDeptRow[] }>();
const emit = defineEmits<{ (e: 'dept', deptId: string): void }>();

const EXAMPLES = [
  i18nT('哪个部门逾期最多？'),
  i18nT('这周有哪些任务快到期还没进展？'),
  i18nT('哪些任务在等审批？'),
];

interface AskMsg { id: number; role: 'user' | 'ai'; text?: string; answer?: MmAssistBoardAnswer; errorText?: string; question?: string }

/** 会话框开着没有；问答记录放 mmViewState：点进任务再返回看板时还在 */
const open = mmViewState<boolean>('board.askOpen', () => false);
const msgs = mmViewState<AskMsg[]>('board.askMsgs', () => []);
const q = ref('');
const busy = ref(false);
/** 收起时来了新回答：按钮上亮个点 */
const unseen = ref(false);
const listEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);
const fabEl = ref<HTMLButtonElement | null>(null);

const scopeText = computed(() => (props.projectId
  ? i18nT('范围：项目「{name}」', { name: props.projectName || props.projectId })
  : i18nT('范围：看板上我能看到的全部任务')));

const taskById = computed(() => new Map((props.tasks ?? []).map((t) => [t.id, t])));
const deptRows = computed(() => new Map((props.depts ?? []).map((r) => [r.deptId, r])));
function taskChips(m: AskMsg): Array<{ id: string; title: string }> {
  return [...new Set(m.answer?.taskIds ?? [])].map((id) => ({ id, title: taskById.value.get(id)?.title || i18nT('打开任务') }));
}
function deptChips(m: AskMsg): Array<{ id: string; name: string; inBoard: boolean }> {
  return [...new Set(m.answer?.deptIds ?? [])]
    .map((id) => ({ id, name: deptRows.value.get(id)?.name || '', inBoard: deptRows.value.has(id) }))
    .filter((d) => !!d.name);
}
function isLast(i: number): boolean {
  return i === msgs.value.length - 1;
}

let nextId = msgs.value.reduce((n, m) => Math.max(n, m.id), 0) + 1;
function scrollToEnd(): void {
  void nextTick(() => {
    const el = listEl.value;
    if (el) el.scrollTop = el.scrollHeight;
  });
}

function openPanel(): void {
  open.value = true;
  unseen.value = false;
  scrollToEnd();
  void nextTick(() => inputEl.value?.focus());
}
function closePanel(): void {
  open.value = false;
  void nextTick(() => fabEl.value?.focus());
}

let seq = 0;
async function ask(question: string): Promise<void> {
  const text = question.trim();
  if (!text || busy.value) return;
  const my = ++seq;
  if (!open.value) open.value = true;
  msgs.value = [...msgs.value, { id: nextId++, role: 'user', text }];
  q.value = '';
  busy.value = true;
  scrollToEnd();
  try {
    const r = await mm<MmAssistBoardAnswer>('assist.board.ask', { question: text, ...(props.projectId ? { projectId: props.projectId } : {}) });
    if (my !== seq) return;
    msgs.value = [...msgs.value, { id: nextId++, role: 'ai', question: text, answer: r ?? { answer: '', taskIds: [], deptIds: [] } }];
  } catch (e) {
    if (my !== seq) return;
    msgs.value = [...msgs.value, { id: nextId++, role: 'ai', question: text, errorText: errorMessage(e) }];
  } finally {
    if (my === seq) {
      busy.value = false;
      if (!open.value) unseen.value = true;
      scrollToEnd();
    }
  }
}
/** 重试：去掉出错的那一问一答，再问一次 */
function retry(): void {
  const last = msgs.value.at(-1);
  if (!last?.errorText || !last.question) return;
  msgs.value = msgs.value.slice(0, -2);
  void ask(last.question);
}
function clearChat(): void {
  seq += 1;
  busy.value = false;
  msgs.value = [];
  void nextTick(() => inputEl.value?.focus());
}

// 回到看板时会话框是开着的：滚到最新
onMounted(() => { if (open.value) scrollToEnd(); });
watch(() => props.projectId, () => { if (open.value) scrollToEnd(); });
onBeforeUnmount(() => { seq += 1; });
</script>

<style scoped>
.mm-bask { position: fixed; inset-inline-end: 28px; bottom: 28px; z-index: 40; display: flex; flex-direction: column; align-items: flex-end; pointer-events: none; }
.mm-bask > * { pointer-events: auto; }

.mm-bask__fab {
  position: relative; width: 52px; height: 52px; border-radius: 50%; border: none; cursor: pointer;
  display: grid; place-items: center; font-size: 22px; color: var(--color-on-accent, #fff);
  background: var(--gradient-brand, var(--color-brand));
  box-shadow: 0 8px 22px color-mix(in srgb, var(--color-brand) 38%, transparent), 0 2px 6px color-mix(in srgb, var(--color-text-primary) 12%, transparent);
  transition: transform .15s, box-shadow .15s;
}
.mm-bask__fab:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 12px 26px color-mix(in srgb, var(--color-brand) 45%, transparent), 0 2px 6px color-mix(in srgb, var(--color-text-primary) 12%, transparent); }
.mm-bask__fab:focus-visible { outline: 3px solid color-mix(in srgb, var(--color-brand) 45%, transparent); outline-offset: 3px; }
.mm-bask__dot { position: absolute; top: 6px; inset-inline-end: 6px; width: 10px; height: 10px; border-radius: 50%; background: var(--color-danger); border: 2px solid var(--color-bg-card); }

.mm-bask__panel {
  width: min(400px, calc(100vw - 56px)); height: min(560px, calc(100vh - 140px));
  display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
  border: 1px solid var(--color-border); border-radius: var(--radius-6, 14px); background: var(--color-bg-card); overflow: hidden;
  box-shadow: 0 18px 48px color-mix(in srgb, var(--color-text-primary) 18%, transparent), 0 2px 8px color-mix(in srgb, var(--color-text-primary) 8%, transparent);
  transform-origin: bottom right;
}
[dir='rtl'] .mm-bask__panel { transform-origin: bottom left; }
.mm-bask-pop-enter-active, .mm-bask-pop-leave-active { transition: opacity .16s ease, transform .18s ease; }
.mm-bask-pop-enter-from, .mm-bask-pop-leave-to { opacity: 0; transform: translateY(12px) scale(.96); }

.mm-bask__head { display: flex; align-items: center; gap: 8px; padding: 12px 12px 12px 14px; border-bottom: 1px solid var(--color-border-subtle); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card)); }
.mm-bask__ico { width: 30px; height: 30px; flex: none; border-radius: var(--radius-4); display: grid; place-items: center; background: color-mix(in srgb, var(--color-brand) 14%, transparent); color: var(--color-brand); font-size: 16px; }
.mm-bask__title { flex: 1; min-width: 0; display: grid; gap: 1px; }
.mm-bask__title h3 { margin: 0; font-size: 14px; font-weight: 700; }
.mm-bask__title small { font-size: 11.5px; color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-bask__tag { padding: 0 6px; border-radius: var(--radius-2); font-size: 11px; line-height: 18px; font-weight: 600; color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 12%, transparent); white-space: nowrap; }
.mm-bask__icon { width: 28px; height: 28px; flex: none; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); cursor: pointer; display: grid; place-items: center; font-size: 16px; }
.mm-bask__icon:hover:not(:disabled) { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-bask__icon:disabled { opacity: .45; cursor: default; }

.mm-bask__list { overflow-y: auto; overscroll-behavior: contain; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.mm-bask__intro { display: grid; gap: 8px; }
.mm-bask__intro p { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-bask__examples { display: grid; gap: 6px; }
.mm-bask__ex {
  display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 6px 10px; border-radius: var(--radius-4); text-align: start;
  border: 1px solid color-mix(in srgb, var(--color-brand) 25%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card));
  color: var(--color-text-primary); font: inherit; font-size: 12.5px; cursor: pointer;
}
.mm-bask__ex i { color: var(--color-brand); }
.mm-bask__ex:hover:not(:disabled) { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 9%, var(--color-bg-card)); }
.mm-bask__ex:disabled { opacity: .55; cursor: default; }

.mm-bask__msg { max-width: 88%; display: grid; gap: 8px; }
.mm-bask__msg p { margin: 0; font-size: 13px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; }
.mm-bask__msg.me { align-self: flex-end; padding: 8px 12px; border-radius: 14px 14px 4px 14px; background: var(--color-brand); color: var(--color-on-accent, #fff); }
[dir='rtl'] .mm-bask__msg.me { border-radius: 14px 14px 14px 4px; }
.mm-bask__msg.ai { align-self: flex-start; padding: 10px 12px; border-radius: 14px 14px 14px 4px; background: var(--color-bg-hover); color: var(--color-text-primary); }
[dir='rtl'] .mm-bask__msg.ai { border-radius: 14px 14px 4px 14px; }
.mm-bask__msg.ai.err { background: color-mix(in srgb, var(--color-danger) 8%, var(--color-bg-card)); }
.mm-bask__msg.busy p { display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-bask__err { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; color: var(--color-danger); }
.mm-bask__chips { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mm-bask__label { font-size: 12px; color: var(--color-text-secondary); margin-inline-end: 2px; }

.mm-bask__bar { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-top: 1px solid var(--color-border-subtle); }
.mm-bask__input { flex: 1; min-width: 0; display: flex; align-items: center; height: 38px; padding: 0 12px; border: 1px solid var(--color-border); border-radius: 19px; background: var(--color-bg-input, var(--color-bg-card)); }
.mm-bask__input:focus-within { border-color: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 14%, transparent); }
.mm-bask__input input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font: inherit; font-size: 13px; color: var(--color-text-primary); }
.mm-bask__send { width: 38px; height: 38px; flex: none; border-radius: 50%; border: none; cursor: pointer; display: grid; place-items: center; font-size: 16px; background: var(--color-brand); color: var(--color-on-accent, #fff); transition: filter .15s, opacity .15s; }
.mm-bask__send:hover:not(:disabled) { filter: brightness(1.08); }
.mm-bask__send:disabled { opacity: .4; cursor: default; }
[dir='rtl'] .mm-bask__send i { transform: scaleX(-1); }

/* 关联对象的名称标签：全工作台同一个样子（图标 + 名称，点了跳过去） */
.mm-linkchip {
  display: inline-flex; align-items: center; gap: 4px; max-width: 260px; min-width: 0; height: 26px; padding: 0 9px; border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--color-brand) 28%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card));
  color: var(--color-brand); font: inherit; font-size: 12.5px; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease;
}
.mm-linkchip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.mm-linkchip:hover { background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 44%, var(--color-border)); }
.mm-linkchip:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-linkchip.plain { cursor: default; color: var(--color-text-secondary); border-color: var(--color-border); background: var(--color-bg-card); }

.spin { animation: mm-bask-spin 1s linear infinite; }
@keyframes mm-bask-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-bask-pop-enter-active, .mm-bask-pop-leave-active, .mm-bask__fab { transition: none; }
}
</style>
