<template>
  <div class="ai-thread" :class="{ compact }" data-test="ai-thread">
    <article v-for="t in turns" :key="t.id" class="ai-turn" :data-turn="t.id" :data-status="t.status">
      <div class="ai-q">
        <p class="bubble">{{ t.question }}</p>
        <small class="ch-muted">{{ modeLabel(t.mode) }} · {{ scopeLabel(t.scope) }}<template v-if="t.taskId"> · {{ $t('任务 {p0}', { p0: shortId(t.taskId) }) }}</template> · {{ fmtTime(t.at) }}</small>
      </div>

      <div class="ai-a">
        <details v-if="reasoningOf(t)" class="ai-fold" :open="t.status === 'running'">
          <summary><i class="ri-brain-line"></i>{{ $t('推理内容') }}<small class="ch-muted">{{ $t('模型公开返回的思考，不是执行记录') }}</small></summary>
          <pre class="ai-pre">{{ reasoningOf(t) }}</pre>
        </details>

        <template v-if="t.status === 'running'">
          <p class="ai-stage"><i class="ri-loader-4-line spin"></i>{{ live(t)?.stage || $t('模型正在思考') }}
            <button type="button" class="ch-btn xs" data-test="ai-stop" @click="emit('stop', t.id)"><i class="ri-stop-circle-line"></i>{{ $t('停止') }}</button>
          </p>
          <div v-if="liveAnswer(t)" class="ai-md partial" v-html="md(liveAnswer(t))"></div>
        </template>
        <div v-else-if="t.answer" class="ai-md" data-test="ai-answer" v-html="md(t.answer)"></div>
        <div v-else-if="t.partial" class="ai-md partial" v-html="md(t.partial)"></div>

        <p v-if="t.status === 'stopped'" class="ch-note warn"><i class="ri-stop-circle-line"></i><span>{{ t.error ? errorMessage(t.error) : $t('已停止') }}</span></p>
        <p v-else-if="t.status === 'interrupted'" class="ch-note warn"><i class="ri-error-warning-line"></i><span>{{ $t('应用关闭时这条回答还没完成，已中断；不会自动重新调用模型，需要的话再问一次') }}</span></p>
        <p v-else-if="t.status === 'failed'" class="ch-msg bad">{{ t.error ? errorMessage(t.error) : $t('回答失败') }}</p>

        <p v-if="t.check?.unverified.length" class="ch-note warn" data-test="ai-unverified">
          <i class="ri-error-warning-line"></i>
          <span>{{ $t('有 {p0} 处数字没在本机数据里找到，已标「未核实」，请勿直接引用：{p1}', { p0: t.check.unverified.length, p1: t.check.unverified.slice(0, 8).join($t('、')) }) }}</span>
        </p>
        <p v-if="t.check?.removed" class="ch-note warn"><i class="ri-shield-check-line"></i><span>{{ $t('已删去 {p0} 句建议绕开平台风控的内容', { p0: t.check.removed }) }}</span></p>

        <WorkflowCards v-if="t.workflow && t.status === 'done'" :conversation-id="conversationId" :turn="t" @changed="emit('changed')" />

        <footer v-if="t.status !== 'running'" class="ai-meta">
          <span v-if="t.usage" data-test="ai-usage">{{ usageLine(t) }}</span>
          <span v-if="t.model">{{ $t('模型：{p0}', { p0: t.model }) }}</span>
          <span v-if="t.finishedAt && t.startedAt">{{ $t('用时 {p0} 秒', { p0: Math.max(1, Math.round((t.finishedAt - t.startedAt) / 1000)) }) }}</span>
          <span class="grow"></span>
          <button v-if="t.answer" type="button" class="ch-btn xs ghost" @click="copy(t)"><i class="ri-file-copy-line"></i>{{ $t('复制') }}</button>
          <button type="button" class="ch-btn xs ghost" @click="emit('edit', t.question)"><i class="ri-edit-line"></i>{{ $t('编辑后重问') }}</button>
        </footer>

        <details v-if="t.evidence.length" class="ai-fold" data-test="ai-evidence">
          <summary><i class="ri-database-2-line"></i>{{ $t('依据的本机数据（{p0} 段，已脱敏）', { p0: t.evidence.length }) }}</summary>
          <details v-for="e in t.evidence" :key="e.id" class="ai-ev">
            <summary><span class="cite">{{ e.id }}</span>{{ e.label }}<small v-if="e.truncated" class="ch-muted">{{ $t('（篇幅所限已截短）') }}</small></summary>
            <pre class="ai-pre">{{ pretty(e.text) }}</pre>
          </details>
        </details>
        <p v-else-if="t.evidenceTrimmed" class="ch-muted">{{ $t('这条较早回答的证据已按保存上限清理') }}</p>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
/**
 * AI 助手消息列表（整页与浮窗共用）：问题气泡、推理内容、生成中的正文与停止、答复（极简 Markdown，未核实数字标出）、
 * 用量（拿不到写「未提供」，不估算）、依据的本机数据（可展开）、工作流草稿卡片。
 */
import { t as i18nT } from '../../../i18n';
import { errorMessage, fmtTime, platformName } from '../shared';
import { useHub } from '../console/hubContext';
import { copyText } from '../pageIo';
import { ai } from './assistantState';
import { plainText, renderMarkdown, splitThink } from './markdown';
import WorkflowCards from './WorkflowCards.vue';
import type { AssistantMode, AssistantScope, AssistantTurn } from '../../../../main/services/creatorHub/assistant/types';

defineProps<{ turns: AssistantTurn[]; conversationId: string; compact?: boolean }>();
const emit = defineEmits<{ (e: 'stop', turnId: string): void; (e: 'edit', question: string): void; (e: 'changed'): void }>();
const hub = useHub();

function md(s: string): string {
  return renderMarkdown(s, i18nT('未核实'));
}
function live(t: AssistantTurn) {
  return ai.running[t.id];
}
function liveText(t: AssistantTurn): string {
  return live(t)?.partial ?? t.partial ?? '';
}
function liveAnswer(t: AssistantTurn): string {
  return splitThink(liveText(t)).answer;
}
function reasoningOf(t: AssistantTurn): string {
  return t.status === 'running' ? splitThink(liveText(t)).reasoning : t.reasoning || '';
}
function modeLabel(m: AssistantMode): string {
  return m === 'diagnose' ? i18nT('任务诊断') : m === 'workflow' ? i18nT('工作流草稿') : i18nT('问数据');
}
function scopeLabel(s: AssistantScope): string {
  return s === 'all' ? i18nT('全部平台') : platformName(s);
}
function shortId(id: string): string {
  return id.length > 10 ? `${id.slice(0, 8)}…` : id;
}
function num(n: number | null | undefined): string {
  return typeof n === 'number' ? n.toLocaleString() : i18nT('未提供');
}
function usageLine(t: AssistantTurn): string {
  const u = t.usage!;
  const tokens = u.source === 'none'
    ? i18nT('token 用量：未提供（模型通道没有回传）')
    : i18nT('token：输入 {p0} · 输出 {p1} · 合计 {p2}', { p0: num(u.inputTokens), p1: num(u.outputTokens), p2: num(u.totalTokens) });
  const cost = u.cost ? i18nT('费用：{p0} {p1}（上游回报，以账单为准）', { p0: u.cost.amount, p1: u.cost.currency }) : i18nT('费用：未提供');
  return `${tokens} · ${cost} · ${i18nT('提示词 {p0} 字 · 回复 {p1} 字', { p0: u.promptChars, p1: u.answerChars })}`;
}
function pretty(text: string): string {
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
}
async function copy(t: AssistantTurn): Promise<void> {
  const ok = await copyText(plainText(t.answer, i18nT('未核实')));
  hub.toast(ok ? 'success' : 'error', ok ? i18nT('已复制') : i18nT('复制失败'));
}
</script>

<style scoped>
.ai-thread { display: grid; gap: 16px; min-width: 0; }
.ai-turn { display: grid; gap: 8px; min-width: 0; }
.ai-q { display: grid; justify-items: end; gap: 2px; }
.ai-q .bubble { margin: 0; max-width: 86%; padding: 8px 12px; border-radius: 12px 12px 2px 12px; background: color-mix(in srgb, var(--color-brand) 12%, transparent); white-space: pre-wrap; word-break: break-word; font-size: 13px; line-height: 1.6; }
.ai-a { display: grid; gap: 8px; min-width: 0; padding: 10px 12px; border: 1px solid var(--color-border); border-radius: 2px 12px 12px 12px; background: var(--color-bg-card); }
.ai-stage { margin: 0; display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--color-text-secondary); }
.ai-stage .ch-btn { margin-inline-start: auto; }
.ai-md { font-size: 13px; line-height: 1.7; word-break: break-word; min-width: 0; }
.ai-md.partial { opacity: .85; }
.ai-md :deep(p) { margin: 0 0 6px; }
.ai-md :deep(h4), .ai-md :deep(h5) { margin: 8px 0 4px; font-size: 13.5px; }
.ai-md :deep(ul), .ai-md :deep(ol) { margin: 0 0 6px; padding-inline-start: 20px; }
.ai-md :deep(code) { font-size: 12px; padding: 0 4px; border-radius: 4px; background: var(--color-bg-hover); }
.ai-md :deep(pre) { overflow-x: auto; padding: 8px; border-radius: var(--radius-4); background: var(--color-bg-hover); }
.ai-md :deep(.cite), .ai-ev .cite { display: inline-block; font-size: 11px; padding: 0 5px; margin: 0 2px; border-radius: 4px; background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); font-weight: 700; }
.ai-md :deep(mark.unv) { background: color-mix(in srgb, var(--color-warning) 22%, transparent); color: var(--color-warning); font-size: 11px; padding: 0 4px; margin-inline-start: 2px; border-radius: 4px; }
.ai-fold > summary { cursor: pointer; font-size: 12.5px; color: var(--color-text-secondary); display: flex; align-items: center; gap: 6px; }
.ai-fold > summary small { margin-inline-start: 6px; }
.ai-ev { margin: 6px 0 0 14px; }
.ai-ev > summary { cursor: pointer; font-size: 12px; display: flex; gap: 6px; align-items: center; }
.ai-pre { margin: 6px 0 0; padding: 8px; max-height: 260px; overflow: auto; border-radius: var(--radius-4); background: var(--color-bg-hover); font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
.ai-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 11.5px; color: var(--color-text-secondary); }
.compact .ai-q .bubble { max-width: 94%; }
.compact .ai-a { padding: 8px 10px; }
</style>
