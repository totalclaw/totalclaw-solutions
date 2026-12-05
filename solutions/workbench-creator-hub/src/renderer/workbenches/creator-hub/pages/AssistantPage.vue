<template>
  <section class="ch-page ai-page" data-test="ai-page">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" data-test="ai-new" @click="startNew"><i class="ri-add-line"></i>{{ $t('新对话') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="ai.loading" @click="refresh(true)"><i :class="ai.loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <nav class="ch-tabs" role="tablist">
      <button type="button" role="tab" :class="{ on: tab === 'chat' }" data-tab="chat" @click="tab = 'chat'">{{ $t('助手') }}<small v-if="ai.conversations.length">{{ ai.conversations.length }}</small></button>
      <button type="button" role="tab" :class="{ on: tab === 'mcp' }" data-tab="mcp" @click="tab = 'mcp'">{{ $t('本机 MCP') }}<small v-if="ai.mcp?.enabled">{{ $t('已启用') }}</small></button>
    </nav>

    <p v-if="ai.error" class="ch-msg bad" role="alert">{{ errorMessage(ai.error) }}</p>

    <McpPanel v-if="tab === 'mcp'" />

    <div v-else class="ai-layout">
      <aside class="ch-card ai-history" data-test="ai-history">
        <h3><i class="ri-history-line"></i>{{ $t('历史对话') }}
          <button v-if="ai.conversations.length" type="button" class="ch-btn xs ghost ai-clear" data-test="ai-clear" @click="clearAll">{{ $t('清空') }}</button>
        </h3>
        <input v-model="q" class="ch-in" :placeholder="$t('搜索标题或最后一问')" />
        <ul v-if="filtered.length" class="ai-conv-list">
          <li v-for="c in filtered" :key="c.id" :class="{ on: c.id === ai.currentId }" :data-conv="c.id">
            <button type="button" class="ai-conv" @click="open(c.id)">
              <strong class="ellipsis">{{ c.title }}</strong>
              <small class="ch-muted ellipsis">
                <i v-if="c.running" class="ri-loader-4-line spin"></i>
                {{ c.scope === 'all' ? $t('全部平台') : platformName(c.scope) }} · {{ $t('{p0} 问', { p0: c.turns }) }} · {{ fmtTime(c.updatedAt) }}
              </small>
            </button>
            <button type="button" class="ch-btn xs ghost" :title="$t('删除这条对话')" :disabled="c.running" @click="remove(c.id)"><i class="ri-delete-bin-line"></i></button>
          </li>
        </ul>
        <p v-else class="ch-empty">{{ q ? $t('没有匹配的对话') : $t('还没有对话') }}</p>
        <small class="ch-muted">{{ $t('最多保留 {p0} 条对话、每条 {p1} 问，只存在这台电脑上', { p0: 40, p1: 30 }) }}</small>
      </aside>

      <div class="ch-card ai-main">
        <div ref="scroller" class="ai-scroll">
          <template v-if="ai.current && ai.current.turns.length">
            <ChatThread :turns="ai.current.turns" :conversation-id="ai.current.id" @stop="onStop" @edit="onEdit" @changed="reopen" />
          </template>
          <div v-else class="ai-welcome" data-test="ai-welcome">
            <p class="ch-muted">{{ $t('用本机已读到的数据回答，不联网查平台，也不替你发任何东西。数字逐个回核，找不到出处的会标「未核实」。') }}</p>
            <div class="ai-samples">
              <button v-for="s in samples" :key="s.q" type="button" class="ch-btn sm ghost" @click="useSample(s.mode, s.q)"><i :class="s.icon"></i>{{ s.q }}</button>
            </div>
          </div>
        </div>
        <Composer ref="composer" @stop="onStop" @sent="scrollToEnd" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * AI 助手整页（Y01 / Y02 / Y03 / Y05 / Y06 / Y07）：左侧历史对话（搜索、删除、清空），右侧对话与提问框；
 * 另一个 Tab 是本机只读 MCP。队列页「问 AI」带 task 跳来时，预选诊断模式与该任务并预填问题（不自动发送）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { errorMessage, fmtTime, platformName } from '../shared';
import { useHub } from '../console/hubContext';
import { ai, attachAssistant, clearHistory, newConversation, openConversation, persist, refresh, removeConversation, stop } from '../assistant/assistantState';
import ChatThread from '../assistant/ChatThread.vue';
import Composer from '../assistant/Composer.vue';
import McpPanel from '../assistant/McpPanel.vue';
import type { AssistantMode } from '../../../../main/services/creatorHub/assistant/types';

const hub = useHub();
const tab = ref<'chat' | 'mcp'>('chat');
const q = ref('');
const scroller = ref<HTMLElement | null>(null);
const composer = ref<InstanceType<typeof Composer> | null>(null);

const filtered = computed(() => {
  const k = q.value.trim().toLowerCase();
  if (!k) return ai.conversations;
  return ai.conversations.filter((c) => c.title.toLowerCase().includes(k) || c.lastQuestion.toLowerCase().includes(k));
});

const samples = computed(() => [
  { mode: 'chat' as AssistantMode, icon: 'ri-line-chart-line', q: i18nT('最近 7 天哪个平台涨粉最快？') },
  { mode: 'chat' as AssistantMode, icon: 'ri-play-circle-line', q: i18nT('我播放最高的三条作品是哪些？') },
  { mode: 'chat' as AssistantMode, icon: 'ri-shield-line', q: i18nT('现在有哪些平台在风控冷却？') },
  { mode: 'workflow' as AssistantMode, icon: 'ri-flow-chart', q: i18nT('帮我起草一个盯「露营装备」的采集和监控方案') },
]);

function scrollToEnd(): void {
  void nextTick(() => {
    const el = scroller.value;
    if (el) el.scrollTop = el.scrollHeight;
  });
}

function startNew(): void {
  newConversation();
  tab.value = 'chat';
  void nextTick(() => composer.value?.focus());
}

async function open(id: string): Promise<void> {
  await openConversation(id);
  scrollToEnd();
}

function reopen(): void {
  if (ai.currentId) void openConversation(ai.currentId);
}

async function onStop(turnId: string): Promise<void> {
  try {
    await stop(turnId);
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

function onEdit(question: string): void {
  ai.draft = question;
  persist();
  void nextTick(() => composer.value?.focus());
}

function useSample(mode: AssistantMode, question: string): void {
  ai.mode = mode;
  ai.draft = question;
  persist();
  void nextTick(() => composer.value?.focus());
}

async function remove(id: string): Promise<void> {
  if (!(await hub.confirm(i18nT('删除这条对话？'), { danger: true }))) return;
  try {
    await removeConversation(id);
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function clearAll(): Promise<void> {
  if (!(await hub.confirm(i18nT('清空全部历史对话？正在生成的会保留。'), { danger: true }))) return;
  try {
    const n = await clearHistory();
    hub.toast('success', i18nT('已清空 {p0} 条对话', { p0: n }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

/** 队列页带 task 跳来：诊断模式 + 预选任务 + 预填问题（不自动发送） */
function applyTaskQuery(): void {
  const id = hub.query.value.task;
  if (!id) return;
  tab.value = 'chat';
  const task = hub.boot.value?.tasks.find((t) => t.id === id);
  if (!task) {
    hub.toast('warn', i18nT('没找到这个任务，可能已被清理'));
    return;
  }
  if (ai.currentId) newConversation();
  ai.mode = 'diagnose';
  ai.taskId = id;
  ai.draft = task.state === 'waiting'
    ? i18nT('「{p0}」为什么一直在等？我现在能做什么？', { p0: task.title })
    : i18nT('「{p0}」为什么没成功？我现在能做什么？', { p0: task.title });
  persist();
  void nextTick(() => composer.value?.focus());
}

let detach: (() => void) | null = null;
onMounted(() => {
  detach = attachAssistant(hub.on);
  applyTaskQuery();
});
onBeforeUnmount(() => detach?.());
watch(() => hub.query.value.task, applyTaskQuery);
watch(() => ai.current?.turns.length, scrollToEnd);
</script>

<style scoped>
.ai-layout { display: grid; grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); gap: 14px; align-items: start; }
@media (max-width: 860px) { .ai-layout { grid-template-columns: 1fr; } }
.ai-history { position: sticky; top: 0; max-height: calc(100vh - 220px); overflow: hidden; grid-template-rows: auto auto minmax(0, 1fr) auto; }
.ai-clear { margin-inline-start: auto; }
.ai-conv-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; overflow-y: auto; align-content: start; min-height: 0; }
.ai-conv-list li { display: flex; align-items: center; gap: 4px; border-radius: var(--radius-4); }
.ai-conv-list li.on { background: color-mix(in srgb, var(--color-brand) 10%, transparent); }
.ai-conv-list li:hover:not(.on) { background: var(--color-bg-hover); }
.ai-conv { flex: 1; min-width: 0; display: grid; gap: 2px; text-align: start; border: 0; background: transparent; padding: 6px 8px; font: inherit; font-size: 13px; color: inherit; cursor: pointer; }
.ai-main { min-height: 420px; max-height: calc(100vh - 200px); grid-template-rows: minmax(0, 1fr) auto; }
.ai-scroll { overflow-y: auto; min-height: 0; padding-inline-end: 4px; }
.ai-welcome { display: grid; gap: 10px; padding: 20px 4px; }
.ai-samples { display: flex; flex-wrap: wrap; gap: 6px; }
</style>
