<template>
  <div class="ai-wf" data-test="ai-workflow">
    <header class="ai-wf-head">
      <i class="ri-flow-chart"></i>
      <strong class="grow ellipsis">{{ wf.title }}</strong>
      <small class="ch-muted">{{ $t('{p0} 步 · 已创建 {p1}', { p0: wf.steps.length, p1: doneCount }) }}</small>
    </header>
    <p class="ch-note"><i class="ri-information-line"></i><span>{{ $t('这是 AI 起草的方案：逐步核对参数，点「确认创建」才会建；创建后由原来的采集 / 监控按计划执行，同样受风控与频率限制。') }}</span></p>
    <ol class="ai-wf-steps">
      <li v-for="(s, i) in wf.steps" :key="i" :class="stateOf(i)" :data-step="i">
        <div class="ai-wf-body">
          <p class="ai-wf-title">
            <span class="ch-chip" :class="chipClass(i)">{{ stateLabel(i) }}</span>
            <strong>{{ s.action === 'collect' ? $t('关键词采集') : s.kind === 'profile' ? $t('主页监控') : $t('关键词监控') }}</strong>
          </p>
          <dl>
            <template v-if="s.action === 'collect'">
              <dt>{{ $t('平台') }}</dt><dd>{{ (s.platforms || []).map(platformName).join($t('、')) }}</dd>
              <dt>{{ $t('关键词') }}</dt><dd>{{ (s.keywords || []).join($t('、')) }}</dd>
              <template v-if="s.minLikes"><dt>{{ $t('最低点赞') }}</dt><dd>{{ s.minLikes }}</dd></template>
              <template v-if="s.screens"><dt>{{ $t('向下读几屏') }}</dt><dd>{{ s.screens }}</dd></template>
            </template>
            <template v-else>
              <dt>{{ $t('平台') }}</dt><dd>{{ platformName(s.platform || '') }}</dd>
              <dt>{{ s.kind === 'profile' ? $t('主页') : $t('关键词') }}</dt><dd class="ellipsis">{{ s.query }}</dd>
              <dt>{{ $t('自动检查') }}</dt><dd>{{ s.intervalHours ? $t('每 {p0} 小时', { p0: s.intervalHours }) : $t('只手动查看') }}</dd>
            </template>
          </dl>
          <p v-if="s.why" class="ch-muted">{{ s.why }}</p>
          <p v-if="wf.stepStates[i]?.error" class="ch-msg bad">{{ errorMessage(wf.stepStates[i]?.error) }}</p>
        </div>
        <div class="ai-wf-ops">
          <template v-if="stateOf(i) !== 'done'">
            <button type="button" class="ch-btn sm pri" :disabled="busy !== -1" :data-test="`ai-wf-apply-${i}`" @click="apply(i)">
              <i :class="busy === i ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('确认创建') }}
            </button>
            <button v-if="stateOf(i) !== 'skipped'" type="button" class="ch-btn sm ghost" :disabled="busy !== -1" @click="mark(i, 'skipped')">{{ $t('跳过') }}</button>
          </template>
          <button v-else type="button" class="ch-btn sm ghost" @click="hub.go(s.action === 'collect' ? 'collect' : 'monitor')">
            <i class="ri-arrow-right-up-line"></i>{{ s.action === 'collect' ? $t('去关键词采集') : $t('去主页监控') }}
          </button>
        </div>
      </li>
    </ol>
    <div v-if="wf.notes.length" class="ai-wf-extra">
      <strong>{{ $t('注意') }}</strong>
      <ul><li v-for="(n, i) in wf.notes" :key="i">{{ n }}</li></ul>
    </div>
    <div v-if="wf.unsupported.length" class="ai-wf-extra warn">
      <strong>{{ $t('没有收进草稿的部分') }}</strong>
      <ul><li v-for="(n, i) in wf.unsupported" :key="i">{{ n }}</li></ul>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 工作流草稿（Y03）：每一步由用户单独确认。确认时先向主进程取这一步的参数（核对草稿没被改过），
 * 再调现成的 monitor.save / collect.job.save；关键词采集功能区还没装上时写明「未就绪」，不算出错。
 */
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { errorMessage, hub as call, platformName } from '../shared';
import { useHub } from '../console/hubContext';
import type { AssistantTurn, WorkflowStepState } from '../../../../main/services/creatorHub/assistant/types';

const props = defineProps<{ conversationId: string; turn: AssistantTurn }>();
const emit = defineEmits<{ (e: 'changed'): void }>();
const hub = useHub();
const busy = ref(-1);

const wf = computed(() => props.turn.workflow!);
const doneCount = computed(() => wf.value.stepStates.filter((s) => s?.state === 'done').length);

function stateOf(i: number): WorkflowStepState {
  return wf.value.stepStates[i]?.state || 'pending';
}
function stateLabel(i: number): string {
  const s = stateOf(i);
  return s === 'done' ? i18nT('已创建') : s === 'failed' ? i18nT('没建成') : s === 'skipped' ? i18nT('已跳过') : i18nT('待确认');
}
function chipClass(i: number): string {
  const s = stateOf(i);
  return s === 'done' ? 'sent' : s === 'failed' ? 'failed' : s === 'skipped' ? '' : 'drafted';
}

async function mark(i: number, state: WorkflowStepState, extra: { resultId?: string; error?: string } = {}): Promise<void> {
  try {
    await call('ai.workflow.mark', { conversationId: props.conversationId, turnId: props.turn.id, index: i, state, ...extra });
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
  emit('changed');
}

async function apply(i: number): Promise<void> {
  busy.value = i;
  try {
    const spec = await call<{ action: string; payload: Record<string, unknown> }>('ai.workflow.step', {
      conversationId: props.conversationId, turnId: props.turn.id, index: i, hash: wf.value.hash,
    });
    let res: any;
    try {
      res = await call(spec.action, spec.payload);
    } catch (e) {
      const raw = `${(e as Error)?.message || ''}\n${errorMessage(e)}`;
      // 宿主对未注册 action 抛 NO_SUCH_ACTION（「方案 … 没有 action「…」」），错误码在元信息尾巴里
      const notReady = (e as { code?: string })?.code === 'NO_SUCH_ACTION' || (raw.includes(spec.action) && /NO_SUCH_ACTION|action/i.test(raw));
      const msg = notReady
        ? i18nT('关键词采集功能区还没就绪，这一步先留着，稍后再点「确认创建」')
        : errorMessage(e);
      await mark(i, 'failed', { error: msg });
      hub.toast(notReady ? 'warn' : 'error', msg);
      return;
    }
    const id = res && typeof res === 'object' && typeof res.id === 'string' ? res.id : undefined;
    await mark(i, 'done', id ? { resultId: id } : {});
    hub.toast('success', i18nT('已创建第 {p0} 步', { p0: i + 1 }));
    void hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    busy.value = -1;
  }
}
</script>

<style scoped>
.ai-wf { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 10px 12px; display: grid; gap: 8px; background: var(--color-bg-card); }
.ai-wf-head { display: flex; align-items: center; gap: 8px; }
.ai-wf-head i { color: var(--color-brand); }
.ai-wf-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; counter-reset: wf; }
.ai-wf-steps > li { display: flex; gap: 10px; align-items: flex-start; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; counter-increment: wf; }
.ai-wf-steps > li::before { content: counter(wf); font-weight: 800; color: var(--color-text-secondary); min-width: 16px; }
.ai-wf-steps > li.done { border-color: color-mix(in srgb, var(--color-success) 45%, var(--color-border)); }
.ai-wf-steps > li.failed { border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); }
.ai-wf-steps > li.skipped { opacity: .65; }
.ai-wf-body { flex: 1; min-width: 0; display: grid; gap: 4px; }
.ai-wf-title { margin: 0; display: flex; gap: 8px; align-items: center; font-size: 13px; }
.ai-wf-body dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; font-size: 12.5px; }
.ai-wf-body dt { color: var(--color-text-secondary); }
.ai-wf-body dd { margin: 0; min-width: 0; }
.ai-wf-ops { display: flex; flex-direction: column; gap: 4px; align-items: stretch; }
.ai-wf-extra { font-size: 12.5px; }
.ai-wf-extra ul { margin: 4px 0 0; padding-inline-start: 18px; color: var(--color-text-secondary); }
.ai-wf-extra.warn strong { color: var(--color-warning); }
</style>
