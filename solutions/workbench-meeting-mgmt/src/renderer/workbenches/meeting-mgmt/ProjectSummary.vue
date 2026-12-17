<template>
  <div class="mm-psm" data-test="mm-project-summary">
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <template v-if="project.status === 'active'">
      <p class="ss-empty">{{ $t('项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。') }}</p>
    </template>

    <template v-else-if="!summary">
      <div v-if="generating || (busy && acting === 'regen')" class="mm-psm__wait" data-test="mm-summary-waiting">
        <i class="ri-loader-4-line spin" aria-hidden="true"></i>
        <div>
          <strong>{{ $t('AI 正在生成项目总结报告…') }}</strong>
          <small>{{ waitText }}</small>
        </div>
      </div>
      <div v-else class="mm-psm__wait failed" data-test="mm-summary-missing">
        <i class="ri-file-warning-line" aria-hidden="true"></i>
        <div>
          <strong>{{ $t('总结报告还没有生成') }}</strong>
          <small>{{ isOwner ? $t('上次生成可能没成功，点「重新生成」再试一次') : $t('等项目负责人重新生成') }}</small>
        </div>
        <button v-if="isOwner" type="button" class="ss-btn sm primary" :disabled="busy" data-test="mm-summary-regen-empty" @click="regenerate(false)"><i class="ri-refresh-line"></i>{{ $t('重新生成') }}</button>
      </div>
    </template>

    <template v-else>
      <p v-if="generating" class="ss-note info"><i class="ri-loader-4-line spin"></i>{{ $t('AI 正在重新生成总结报告，生成完会自动刷新') }}</p>
      <!-- 这一步要做什么写在上面；能点的按钮都在底部操作条（2.4.0，和任务详情、会议各环节一样） -->
      <p v-if="canReview" class="mm-psm__lead" data-test="mm-summary-lead">
        {{ editing ? $t('直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。') : $t('看一遍总结，需要的话在右侧会议助手里用一句话改，或在线修改；审核通过后项目归档，全部只读，并通知项目成员。') }}
      </p>
      <p v-else-if="project.status === 'closing'" class="ss-note info"><i class="ri-time-line"></i>{{ $t('总结报告待项目负责人审核，审核通过后项目归档。') }}</p>
      <p v-else-if="project.status === 'archived'" class="ss-note ok"><i class="ri-archive-line"></i>{{ $t('项目已归档，全部内容只读。') }}</p>

      <!-- 报告正文（右侧会议助手改好的先在这里预览）；在线修改时正文换成编辑框、助手不再接这份报告 -->
      <div class="mm-psm__wrap" data-test="mm-summary-layout">
        <section class="mm-psm__doc" :class="{ previewing: previewMd !== null }" data-test="mm-summary-doc">
          <p v-if="previewMd !== null" class="mm-psm__preview" data-test="mm-summary-previewing"><i class="ri-eye-line" aria-hidden="true"></i>{{ $t('预览：AI 改过的样子，还没保存') }}</p>
          <textarea v-if="editing" v-model="draft" class="mm-psm__editor" rows="24" :aria-label="$t('总结报告正文')" data-test="mm-summary-editor"></textarea>
          <ReportView v-else :report="shownReport!" :approver-name="approverName" />
        </section>
      </div>

      <!-- 底部固定操作条：平时是「在线修改 / 重新生成 / 审核通过并归档」，在线修改时换成「取消 / 保存修改」 -->
      <footer v-if="canReview" ref="dockEl" class="mm-psm__dock" data-test="mm-summary-dock">
        <template v-if="!editing">
          <span v-if="chatBusy" class="mm-psm__hint" data-test="mm-summary-dock-hint"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('会议助手正在改，改完再操作') }}</span>
          <span v-else-if="previewMd !== null" class="mm-psm__hint" data-test="mm-summary-dock-hint"><i class="ri-eye-line" aria-hidden="true"></i>{{ $t('AI 改的内容还没应用：先在右侧会议助手里应用或放弃') }}</span>
          <span class="grow"></span>
          <button type="button" class="ss-btn" :disabled="dockLocked" data-test="mm-summary-edit" @click="startEdit"><i class="ri-edit-line"></i>{{ $t('在线修改') }}</button>
          <button type="button" class="ss-btn" :disabled="dockLocked" data-test="mm-summary-regen" @click="regenerate(true)"><i :class="busy && acting === 'regen' ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('重新生成') }}</button>
          <button type="button" class="ss-btn primary" :disabled="dockLocked" data-test="mm-summary-approve" @click="approve"><i :class="busy && acting === 'approve' ? 'ri-loader-4-line spin' : 'ri-checkbox-circle-line'"></i>{{ $t('审核通过并归档') }}</button>
        </template>
        <template v-else>
          <span class="grow"></span>
          <button type="button" class="ss-btn ghost" :disabled="busy" data-test="mm-summary-cancel" @click="editing = false">{{ $t('取消') }}</button>
          <button type="button" class="ss-btn primary" :disabled="busy || !draft.trim()" data-test="mm-summary-save" @click="save"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-save-line'"></i>{{ $t('保存修改') }}</button>
        </template>
      </footer>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 项目详情「总结报告」页签：结项中可查看 / 在线修改 / 重新生成 / 审核通过→归档（project.summary.*）；
 * 已归档只读。总结是结项检查通过后主进程异步生成的，生成完会推 changed 事件。
 * 2.4.0（P1）：项目负责人审核时一句话改报告，先预览后应用（2.5.0 起在工作台右侧的会议助手里，这里登记为「总结报告」宿主）；
 * 「在线修改 / 重新生成 / 审核通过并归档」挪到底部固定操作条。助手的修改没应用时这三个先不让点（免得改的东西悄悄没了），
 * 操作条上说明要先应用或放弃。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmPerson, MmProject } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useDialog } from '../../composables/useDialog';
import { useNotificationStore } from '../../stores/notification';
import ReportView from './ReportView.vue';
import { assistBus, useAssistHost, type AssistSummaryHost } from './assistBus';
import { errorMessage, mm } from './shared';
import { gateSignOff, mmObject } from './orgGate';

const props = withDefaults(defineProps<{
  project: MmProject;
  can: { reviewSummary?: boolean };
  members?: MmPerson[];
  /** project.get 的 summaryGenerating：总结正在后台生成 */
  generating?: boolean;
  /** 当前身份是项目负责人（总结还没生成出来时 can.reviewSummary 为 false，用它决定能不能重新生成） */
  isOwner?: boolean;
}>(), { members: () => [], generating: false, isOwner: false });
const emit = defineEmits<{ (e: 'changed'): void }>();

const dialog = useDialog();
const notif = useNotificationStore();
const busy = ref(false);
const acting = ref<'' | 'regen' | 'approve' | 'save'>('');
const error = ref('');
const editing = ref(false);
const draft = ref('');
const now = ref(Date.now());
let tick: ReturnType<typeof setInterval> | null = null;

const summary = computed(() => props.project.summary ?? null);
/** 项目负责人在结项中审核总结：能改、能用总结助手、有底部操作条 */
const canReview = computed(() => props.project.status === 'closing' && !!props.can.reviewSummary);
/** 会议助手改好、还没应用的正文：这里按它预览 */
const previewMd = computed<string | null>(() => {
  const pv = assistBus.summaryPreview;
  return pv && canReview.value && pv.projectId === props.project.id ? pv.markdown : null;
});
/** 会议助手正在改这份报告（请求还没回来） */
const chatBusy = computed(() => canReview.value && assistBus.summaryBusy);
/** 底部三个按钮：自己在忙、正在生成、助手在改或有没应用的草稿时先不让点（免得改的东西悄悄没了） */
const dockLocked = computed(() => busy.value || props.generating || chatBusy.value || previewMd.value !== null);
const shownReport = computed(() => (summary.value && previewMd.value !== null ? { ...summary.value, markdown: previewMd.value } : summary.value));
/** 在线修改时助手不接这份报告（正文换成编辑框，两边都在改容易乱） */
const chatShown = computed(() => canReview.value && !editing.value && !!summary.value);
const dockEl = ref<HTMLElement | null>(null);
const chatDisabledText = computed(() => (props.generating || (busy.value && acting.value === 'regen') ? i18nT('总结报告正在重新生成，生成完再改') : ''));
let assistHost: AssistSummaryHost | null = null;
useAssistHost('summary', () => {
  if (!chatShown.value) return null;
  const id = props.project.id;
  if (assistHost?.projectId === id) return assistHost;
  assistHost = { projectId: id, saved: () => (props.project.id === id ? props.project.summary?.markdown ?? '' : ''), disabledText: () => chatDisabledText.value };
  return assistHost;
});
const approverName = computed(() => props.members?.find((m) => m.id === summary.value?.approvedBy)?.name || '');
const waitText = computed(() => {
  const from = props.project.closeCheck?.at;
  const s = from ? Math.max(0, Math.floor((now.value - from) / 1000)) : 0;
  if (!from) return i18nT('生成完会自动显示在这里');
  if (s > 300) return i18nT('已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次', { m: Math.floor(s / 60) });
  return i18nT('已用时 {s} 秒；生成完会自动显示在这里', { s });
});

watch(() => props.project.id, () => { editing.value = false; error.value = ''; });
onMounted(() => { tick = setInterval(() => { now.value = Date.now(); }, 1000); });
onBeforeUnmount(() => { if (tick) clearInterval(tick); });

async function run(kind: 'regen' | 'approve' | 'save', action: string, payload: Record<string, unknown>, okText: string): Promise<boolean> {
  busy.value = true;
  acting.value = kind;
  error.value = '';
  try {
    await mm(action, payload);
    notif.success(okText);
    emit('changed');
    return true;
  } catch (e) {
    error.value = errorMessage(e);
    return false;
  } finally {
    busy.value = false;
    acting.value = '';
  }
}

function startEdit(): void {
  draft.value = summary.value?.markdown ?? '';
  editing.value = true;
}

async function save(): Promise<void> {
  if (await run('save', 'project.summary.save', { id: props.project.id, markdown: draft.value }, i18nT('总结报告已保存'))) editing.value = false;
}

async function regenerate(confirmFirst: boolean): Promise<void> {
  if (confirmFirst && !(await dialog.confirm({
    title: i18nT('重新生成总结报告'),
    message: summary.value?.editedAt ? i18nT('重新生成会覆盖你在线修改过的内容，确定吗？') : i18nT('按当前项目数据重新生成一份总结报告？'),
    danger: !!summary.value?.editedAt,
  }))) return;
  // 主进程等生成完才返回：按钮一直转到生成结束
  await run('regen', 'project.summary.regenerate', { id: props.project.id }, i18nT('总结报告已重新生成'));
}

async function approve(): Promise<void> {
  const ok = await gateSignOff(i18nT('项目结项审核通过并归档'), () => dialog.confirm({
    title: i18nT('审核通过并归档'),
    message: i18nT('归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？'),
    confirmLabel: i18nT('通过并归档'),
  }), mmObject('project', props.project.id));
  if (!ok) return;
  await run('approve', 'project.summary.approve', { id: props.project.id }, i18nT('项目已归档'));
}
</script>

<style scoped>
.mm-psm { display: grid; gap: 12px; container-type: inline-size; }
.mm-psm__lead { margin: 0; font-size: 13px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-psm__wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.mm-psm__doc { display: grid; gap: 12px; min-width: 0; padding: 16px 18px 18px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); transition: border-color .2s, box-shadow .2s; }
.mm-psm__doc.previewing { border-color: color-mix(in srgb, var(--color-warning) 55%, var(--color-border)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-warning) 12%, transparent); }
.mm-psm__preview { justify-self: start; margin: 0; display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); font-size: 12px; font-weight: 600; }
/*
  底部固定操作条：粘在可视区域底边，左右撑到卡片边（项目详情正文左右 / 下边距 26px），和会议「方案」的停靠栏一个样子。
  bottom 是 -48px：sticky 的参照范围不含滚动容器（工作台 .mm-wb，下内边距 48px）的内边距，写 0 会停在离底边 48px 的地方，下面漏出一截正文。
*/
.mm-psm__dock {
  position: sticky; bottom: -48px; z-index: 3; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  margin: 0 -26px -26px; padding: 12px 26px;
  background: color-mix(in srgb, var(--color-bg-card) 94%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: 0 0 var(--radius-6) var(--radius-6);
  box-shadow: 0 -10px 20px -16px color-mix(in srgb, var(--color-text-primary) 28%, transparent);
}
.mm-psm__dock .grow { flex: 1; }
.mm-psm__hint { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--color-warning); }
.mm-psm__wait { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: var(--radius-5); border: 1px dashed var(--color-border); }
.mm-psm__wait > i { font-size: 22px; color: var(--color-brand); }
.mm-psm__wait.failed > i { color: var(--color-warning); }
.mm-psm__wait div { flex: 1; display: grid; gap: 2px; }
.mm-psm__wait small { color: var(--color-text-secondary); font-size: 12.5px; }
.mm-psm__editor { width: 100%; min-height: 420px; padding: 12px 14px; border-radius: var(--mm-ctl-r, 8px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font-family: var(--font-mono); font-size: 13px; line-height: 1.65; resize: vertical; box-sizing: border-box; transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-psm__editor:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.spin { animation: mm-psm-spin 1s linear infinite; }
@keyframes mm-psm-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
