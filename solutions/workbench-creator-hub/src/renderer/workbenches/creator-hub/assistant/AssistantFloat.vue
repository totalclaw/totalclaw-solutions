<template>
  <div v-if="hub.page.value !== 'assistant'" class="ai-float" data-test="ai-float">
    <div v-if="open" class="ai-drawer ai-drawer-overlay" role="dialog" :aria-label="$t('AI 助手')" data-test="ai-drawer" @keydown.esc="open = false">
      <header class="ai-drawer-head">
        <i class="ri-sparkling-2-line"></i>
        <strong class="grow ellipsis">{{ ai.current?.title || $t('AI 助手') }}</strong>
        <button type="button" class="ch-btn xs ghost" :title="$t('新对话')" @click="newConversation()"><i class="ri-add-line"></i></button>
        <button type="button" class="ch-btn xs ghost" data-test="ai-open-full" @click="openFull"><i class="ri-external-link-line"></i>{{ $t('打开完整页面') }}</button>
        <button type="button" class="ch-btn xs ghost" :title="$t('收起')" data-test="ai-drawer-close" @click="open = false"><i class="ri-close-line"></i></button>
      </header>
      <div ref="scroller" class="ai-drawer-body">
        <ChatThread v-if="ai.current && ai.current.turns.length" compact :turns="recentTurns" :conversation-id="ai.current.id" @stop="onStop" @edit="onEdit" @changed="reopen" />
        <p v-else class="ch-muted ai-drawer-empty">{{ $t('问问本机数据，比如「最近 7 天哪个平台涨粉最快？」。只用这台电脑上已读到的数据回答，数字会逐个回核。') }}</p>
        <p v-if="hidden > 0" class="ch-muted ai-more">{{ $t('更早的 {p0} 问在完整页面里看', { p0: hidden }) }}</p>
      </div>
      <p v-if="ai.error" class="ch-msg bad">{{ errorMessage(ai.error) }}</p>
      <Composer ref="composer" compact class="ai-drawer-foot" @stop="onStop" @sent="scrollToEnd" />
    </div>
    <button type="button" class="ai-fab" :class="{ on: open, busy: runningCount > 0 }" :title="$t('AI 助手')" :aria-expanded="open" data-test="ai-fab" @click="toggle">
      <i :class="open ? 'ri-close-line' : runningCount > 0 ? 'ri-loader-4-line spin' : 'ri-sparkling-2-line'"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * 全局 AI 助手浮窗：右下角小按钮，点开是紧凑的对话抽屉（与整页共用同一份对话状态与提问框）。
 * 当前已在「AI 助手」页时不显示。抽屉只显示最近几问，完整历史去整页看。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { errorMessage } from '../shared';
import { useHub } from '../console/hubContext';
import { ai, attachAssistant, newConversation, openConversation, persist, stop } from './assistantState';
import ChatThread from './ChatThread.vue';
import Composer from './Composer.vue';

const RECENT = 6;
const hub = useHub();
const open = ref(false);
const scroller = ref<HTMLElement | null>(null);
const composer = ref<InstanceType<typeof Composer> | null>(null);

const recentTurns = computed(() => (ai.current ? ai.current.turns.slice(-RECENT) : []));
const hidden = computed(() => Math.max(0, (ai.current?.turns.length || 0) - RECENT));
const runningCount = computed(() => Object.keys(ai.running).length);

function scrollToEnd(): void {
  void nextTick(() => {
    const el = scroller.value;
    if (el) el.scrollTop = el.scrollHeight;
  });
}

function toggle(): void {
  open.value = !open.value;
  if (open.value) {
    scrollToEnd();
    void nextTick(() => composer.value?.focus());
  }
}

function openFull(): void {
  open.value = false;
  hub.go('assistant');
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

let detach: (() => void) | null = null;
onMounted(() => {
  detach = attachAssistant(hub.on);
});
onBeforeUnmount(() => detach?.());
watch(() => ai.current?.turns.length, () => { if (open.value) scrollToEnd(); });
watch(() => hub.page.value, (p) => { if (p === 'assistant') open.value = false; });
</script>

<style scoped>
.ai-float { position: fixed; inset-inline-end: 22px; bottom: 22px; z-index: 40; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; pointer-events: none; }
.ai-float > * { pointer-events: auto; }
.ai-fab { width: 46px; height: 46px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; font-size: 21px; background: var(--color-brand); color: var(--color-text-on-primary, #fff); box-shadow: var(--shadow-card), 0 6px 18px color-mix(in srgb, var(--color-brand) 35%, transparent); transition: transform .15s ease; }
.ai-fab:hover { transform: translateY(-1px); }
.ai-fab.on { background: var(--color-bg-card); color: var(--color-text-primary); border: 1px solid var(--color-border); }
.ai-drawer { width: min(420px, calc(100vw - 44px)); height: min(600px, calc(100vh - 120px)); display: grid; grid-template-rows: auto minmax(0, 1fr) auto auto; gap: 8px; padding: 10px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-page, var(--color-bg-card)); box-shadow: var(--shadow-card), 0 12px 36px rgba(15, 23, 42, .18); box-sizing: border-box; }
.ai-drawer-head { display: flex; align-items: center; gap: 6px; font-size: 13.5px; }
.ai-drawer-head > i { color: var(--color-brand); font-size: 17px; }
.ai-drawer-body { overflow-y: auto; min-height: 0; padding-inline-end: 2px; }
.ai-drawer-empty { padding: 8px 2px; }
.ai-more { text-align: center; }
</style>
