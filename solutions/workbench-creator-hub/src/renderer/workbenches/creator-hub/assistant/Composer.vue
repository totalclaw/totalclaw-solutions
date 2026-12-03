<template>
  <div class="ai-composer" :class="{ compact }" data-test="ai-composer">
    <div class="ai-comp-row">
      <div class="ch-seg" role="tablist">
        <button v-for="m in modes" :key="m.id" type="button" :class="{ on: ai.mode === m.id }" :title="m.tip" :data-test="`ai-mode-${m.id}`" @click="setMode(m.id)">
          <i :class="m.icon"></i>{{ m.label }}
        </button>
      </div>
      <small class="ch-muted ai-scope" :title="$t('范围跟随顶栏的平台切换')"><i class="ri-filter-3-line"></i>{{ scopeText }}</small>
    </div>

    <label v-if="ai.mode === 'diagnose'" class="ch-field ai-task">
      <span>{{ $t('要诊断的任务') }}</span>
      <select v-model="ai.taskId" class="ch-in" data-test="ai-task" @change="persist()">
        <option value="">{{ $t('选一个任务…') }}</option>
        <option v-for="t in taskOptions" :key="t.id" :value="t.id">{{ taskLabel(t) }}</option>
      </select>
    </label>

    <div class="ai-input">
      <textarea
        ref="box"
        v-model="ai.draft"
        class="ch-in"
        :rows="compact ? 2 : 3"
        :maxlength="2000"
        :placeholder="placeholder"
        data-test="ai-input"
        @input="persist()"
        @keydown="onKey"
        @compositionstart="composing = true"
        @compositionend="composing = false"
      ></textarea>
      <div class="ai-send">
        <button v-if="runningId" type="button" class="ch-btn sm" data-test="ai-stop-composer" @click="emit('stop', runningId)">
          <i class="ri-stop-circle-line"></i>{{ $t('停止') }}
        </button>
        <button v-else type="button" class="ch-btn sm pri" :disabled="!canSend" data-test="ai-send" @click="send">
          <i :class="ai.sending ? 'ri-loader-4-line spin' : 'ri-send-plane-2-line'"></i>{{ $t('发送') }}
        </button>
      </div>
    </div>
    <small v-if="!compact" class="ch-muted ai-hint">{{ $t('Enter 发送，Shift+Enter 换行。只用本机已读到的数据回答；数字逐个回核，找不到的标「未核实」。') }}</small>
  </div>
</template>

<script setup lang="ts">
/**
 * 提问框（整页与浮窗共用）：三种模式（问数据 / 任务诊断 / 工作流草稿），诊断时选任务；
 * Enter 发送、Shift+Enter 换行、输入法拼写中不发送；当前对话有回答在生成时换成「停止」。
 */
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { errorMessage, fmtTime, platformName } from '../shared';
import { useHub } from '../console/hubContext';
import { ai, ask, persist, runningTurnId } from './assistantState';
import type { AssistantMode } from '../../../../main/services/creatorHub/assistant/types';
import type { HubTask, TaskState } from '../../../../shared/creatorHub/types';

defineProps<{ compact?: boolean }>();
const emit = defineEmits<{ (e: 'stop', turnId: string): void; (e: 'sent'): void }>();
const hub = useHub();
const box = ref<HTMLTextAreaElement | null>(null);
const composing = ref(false);

const modes = computed(() => [
  { id: 'chat' as const, icon: 'ri-bar-chart-box-line', label: i18nT('问数据'), tip: i18nT('用本机已读到的账号、作品、评论统计、监控与操作记录回答') },
  { id: 'diagnose' as const, icon: 'ri-stethoscope-line', label: i18nT('任务诊断'), tip: i18nT('看某个任务为什么失败 / 在等，你能做什么') },
  { id: 'workflow' as const, icon: 'ri-flow-chart', label: i18nT('工作流草稿'), tip: i18nT('起草关键词采集与监控（最多 5 步），每步由你确认后才创建') },
]);

const scopeText = computed(() => (hub.platform.value === 'all' ? i18nT('范围：全部平台') : i18nT('范围：{p0}', { p0: platformName(hub.platform.value) })));
const runningId = computed(() => runningTurnId());

const STATE_ORDER: Record<TaskState, number> = { failed: 0, waiting: 1, skipped: 1, review: 2, running: 3, queued: 4, cancelled: 5, done: 6 };
const taskOptions = computed<HubTask[]>(() => {
  const all = hub.boot.value?.tasks || [];
  const scope = hub.platform.value;
  const list = all.filter((t) => scope === 'all' || t.platform === scope || t.id === ai.taskId);
  return [...list].sort((a, b) => (STATE_ORDER[a.state] ?? 9) - (STATE_ORDER[b.state] ?? 9) || b.createdAt - a.createdAt).slice(0, 80);
});

function stateText(s: TaskState): string {
  const map: Record<TaskState, string> = {
    queued: i18nT('排队'), running: i18nT('进行中'), waiting: i18nT('等待'), done: i18nT('完成'),
    failed: i18nT('失败'), cancelled: i18nT('已取消'), review: i18nT('待确认'), skipped: i18nT('已跳过'),
  };
  return map[s] || s;
}
function taskLabel(t: HubTask): string {
  return `[${stateText(t.state)}] ${t.platform ? `${platformName(t.platform)} · ` : ''}${t.title} · ${fmtTime(t.createdAt)}`;
}

const placeholder = computed(() => (ai.mode === 'diagnose'
  ? i18nT('例如：这个任务为什么一直在等？我现在能做什么？')
  : ai.mode === 'workflow'
    ? i18nT('例如：帮我每天盯一下「露营装备」在抖音和小红书的新内容')
    : i18nT('例如：最近 7 天哪个平台涨粉最快？播放最高的是哪条？')));

const canSend = computed(() => !ai.sending && !!ai.draft.trim() && (ai.mode !== 'diagnose' || !!ai.taskId));

function setMode(m: AssistantMode): void {
  ai.mode = m;
  persist();
}

function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.shiftKey) return;
  if (composing.value || e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  if (!runningId.value) void send();
}

async function send(): Promise<void> {
  if (!canSend.value) {
    if (ai.mode === 'diagnose' && !ai.taskId) hub.toast('warn', i18nT('先选要诊断的任务'));
    return;
  }
  try {
    const r = await ask(ai.draft.trim(), hub.platform.value);
    if (r.note) hub.toast('info', r.note);
    emit('sent');
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

function focus(): void {
  box.value?.focus();
}
defineExpose({ focus });
</script>

<style scoped>
.ai-composer { display: grid; gap: 8px; }
.ai-comp-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ai-scope { margin-inline-start: auto; display: inline-flex; align-items: center; gap: 4px; }
.ai-task select { width: 100%; }
.ai-input { display: flex; gap: 8px; align-items: flex-end; }
.ai-input textarea { flex: 1; min-width: 0; resize: vertical; min-height: 56px; max-height: 240px; font-size: 13px; line-height: 1.6; }
.ai-send { display: flex; flex-direction: column; gap: 4px; }
.ai-hint { font-size: 11.5px; }
.compact .ch-seg button { padding-inline: 8px; font-size: 12px; }
.compact .ai-input textarea { min-height: 44px; }
</style>
