<template>
  <div ref="rootEl" class="mm-ob" :class="`part-${part}`" :data-test="part === 'records' ? 'mm-objection-records' : 'mm-objection-panel'">
    <p v-if="error && part !== 'records'" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <template v-if="o && part !== 'records'">
      <h4 class="mm-ob__title">
        {{ $t('当前分歧：{t}', { t: OBJECTION_TARGET_LABEL[o.target] }) }}
        <span class="ss-chip">{{ o.kind === 'change' ? $t('执行中申请变更') : $t('接收时提出异议') }}</span>
        <TermTip v-if="o.stage !== 'resolved'" :term="`objection:${o.stage}`"><span class="ss-chip" data-test="mm-ob-stage">{{ STAGE_LABEL[o.stage] }}</span></TermTip>
      </h4>
      <div class="mm-ob__sides">
        <article class="mm-ob__side raiser" data-test="mm-ob-raiser">
          <header>
            <i class="av" :style="{ background: avatarOf(raiserName).color }" aria-hidden="true">{{ avatarOf(raiserName).text }}</i>
            <b>{{ raiserName }}</b><small>{{ $t('部门负责人') }}</small>
          </header>
          <p>{{ o.reason }}</p>
          <p v-if="o.suggestion || o.suggestedDue" class="strong">
            {{ o.suggestion }}<template v-if="o.suggestedDue">{{ o.suggestion ? $t('，') : '' }}{{ $t('建议截止调整为 {d}', { d: fmtDue(o.suggestedDue) }) }}</template>
          </p>
          <time>{{ fmtMdHm(o.raisedAt) }}</time>
        </article>
        <article class="mm-ob__side owner" data-test="mm-ob-owner">
          <header>
            <i class="av" :style="{ background: avatarOf(task.ownerName).color }" aria-hidden="true">{{ avatarOf(task.ownerName).text }}</i>
            <b>{{ task.ownerName }}</b><small>{{ reviewState }}</small>
          </header>
          <p v-if="o.review" class="strong">{{ o.review.note || '—' }}</p>
          <p v-else class="muted">{{ $t('还没有复核意见') }}</p>
          <time v-if="o.review">{{ fmtMdHm(o.review.at) }}</time>
        </article>
      </div>

      <!-- AI 整理处理材料（2.2.0）：只给现在轮到处理这条异议的人；只填说明框，不替人提交 -->
      <ObjectionBriefAssist
        v-if="can.review || can.reply || can.arbitrate"
        :task-id="task.id"
        :fillable="!!(can.review || can.arbitrate)"
        :arbitrating="!can.review && !!can.arbitrate"
        @use="useDraft"
      />

      <!-- 任务负责人复核 -->
      <section v-if="can.review" class="mm-ob__box" data-test="mm-ob-review">
        <h5>{{ $t('你的复核') }}</h5>
        <p class="sub">{{ $t('采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决') }}</p>
      </section>

      <!-- 部门负责人回应驳回 -->
      <section v-if="can.reply || can.escalate" class="mm-ob__box" data-test="mm-ob-reply">
        <h5>{{ $t('任务负责人驳回了你的异议') }}</h5>
        <p class="sub">{{ $t('接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决') }}</p>
      </section>

      <!-- 项目负责人裁决 -->
      <section v-if="can.arbitrate" class="mm-ob__box" data-test="mm-ob-arbitrate">
        <h5>{{ $t('你的裁决（最终结果）') }}</h5>
        <p class="sub">{{ $t('裁决后通知任务负责人和部门负责人，记入总结报告') }}</p>
      </section>

      <p v-if="!anyAction" class="ss-note info"><i class="ri-time-line"></i>{{ waitingText }}</p>

      <!-- 复核 / 裁决的说明与调整内容 -->
      <section v-if="mode" class="mm-ob__form" data-test="mm-ob-form">
        <h5>{{ MODE_TITLE[mode] }}</h5>
        <template v-if="mode === 'review_adopt' || mode === 'arb_adjust'">
          <p class="ss-muted">{{ $t('按异议改好任务内容；没改的项保持原样。') }}</p>
          <label class="ss-field"><span>{{ $t('任务标题') }}</span><input v-model="changes.title" type="text" data-test="mm-ob-title" /></label>
          <label class="ss-field"><span>{{ $t('交付标准') }}</span><textarea v-model="changes.standard" rows="2"></textarea></label>
          <label class="ss-field"><span>{{ $t('截止日期') }}</span><DateInput v-model="changes.due" required data-test="mm-ob-due" /></label>
        </template>
        <label class="ss-field">
          <span>{{ mode === 'review_reject' ? $t('驳回理由') : $t('说明（可选）') }}</span>
          <textarea v-model="note" rows="3" :placeholder="mode === 'review_reject' ? $t('写明为什么维持原方案，部门负责人会看到') : ''" data-test="mm-ob-note"></textarea>
        </label>
      </section>

      <!--
        操作按钮（2.3.0 底部操作条标准）：在任务详情里传 barTarget，按钮送进详情底部固定的操作条，不夹在信息流里；
        不传就摆在这里（单独用时）。正在写复核 / 裁决说明时只给「确认 / 取消」。
      -->
      <Teleport :to="barTarget || 'body'" :disabled="!barTarget" defer>
        <div v-if="anyAction || mode" class="mm-ob__bar" data-test="mm-ob-actions">
          <template v-if="mode">
            <button type="button" class="ss-btn primary" :disabled="busy || (mode === 'review_reject' && !note.trim())" data-test="mm-ob-submit" @click="submit"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('确认{action}', { action: MODE_TITLE[mode] }) }}</button>
            <button type="button" class="ss-btn ghost" :disabled="busy" data-test="mm-ob-cancel" @click="mode = ''">{{ $t('取消') }}</button>
          </template>
          <template v-else>
            <template v-if="can.review">
              <button type="button" class="ss-btn primary" :disabled="busy" data-test="mm-ob-adopt" @click="startMode('review_adopt')"><i class="ri-check-line"></i>{{ $t('采纳并调整') }}</button>
              <button type="button" class="ss-btn" :disabled="busy" data-test="mm-ob-reject" @click="startMode('review_reject')"><i class="ri-arrow-go-back-line"></i>{{ $t('驳回并说明') }}</button>
            </template>
            <template v-if="can.reply || can.escalate">
              <button v-if="can.escalate" type="button" class="ss-btn primary" :disabled="busy" data-test="mm-ob-escalate" @click="reply('escalate')"><i class="ri-scales-3-line"></i>{{ $t('提交裁决') }}</button>
              <button v-if="can.reply" type="button" class="ss-btn" :disabled="busy" data-test="mm-ob-accept-reject" @click="reply('accept')">{{ $t('接受驳回') }}</button>
            </template>
            <template v-if="can.arbitrate">
              <button type="button" class="ss-btn primary" :disabled="busy" data-test="mm-ob-adjust" @click="startMode('arb_adjust')"><i class="ri-check-line"></i>{{ $t('按异议调整') }}</button>
              <button type="button" class="ss-btn" :disabled="busy" data-test="mm-ob-keep" @click="startMode('arb_keep')">{{ $t('维持原方案') }}</button>
            </template>
            <button v-if="can.review || can.arbitrate" type="button" class="ss-btn ghost danger-text" :disabled="busy" :data-test="can.review ? 'mm-ob-delete-review' : 'mm-ob-delete-arbitrate'" @click="removeTask(can.review ? 'review' : 'arbitrate')"><i class="ri-delete-bin-line"></i>{{ $t('删除该任务') }}</button>
          </template>
        </div>
      </Teleport>
    </template>
    <p v-else-if="part === 'all'" class="ss-empty">{{ $t('当前没有处理中的异议') }}</p>

    <section v-if="part !== 'current' && history.length" class="mm-ob__hist">
      <h4>{{ $t('以往的异议') }}</h4>
      <ul>
        <li v-for="h in history" :key="h.id">
          <span class="ss-chip">{{ h.kind === 'change' ? $t('变更申请') : $t('异议') }} · {{ OBJECTION_TARGET_LABEL[h.target] }}</span>
          <span>{{ h.reason }}</span>
          <span class="ss-chip" :class="h.outcome === 'adopted' || h.outcome === 'adjusted' ? 'ok' : h.outcome === 'cancelled' ? 'bad' : ''">{{ outcomeLabel(h.outcome) }}</span>
          <time>{{ fmtMdHm(h.resolvedAt || h.raisedAt) }}</time>
        </li>
      </ul>
    </section>

    <section v-if="part !== 'current'" class="mm-ob__log">
      <h4>{{ $t('变更记录') }}</h4>
      <p v-if="!log.length" class="ss-muted">{{ $t('没有变更记录') }}</p>
      <ol v-else class="mm-tl" data-test="mm-ob-log">
        <li v-for="(ev, i) in log" :key="i">
          <i class="mm-tl__dot" aria-hidden="true"></i>
          <div>
            <p><b>{{ nameOf(names, ev.by, ev.by) }}</b> {{ eventText(ev) }}<template v-if="ev.note">{{ $t('：') }}{{ ev.note }}</template></p>
            <time>{{ fmtMdHm(ev.at) }}</time>
          </div>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * 异议与变更（原型 03 右侧）：当前分歧（双方意见卡）→ 按身份与阶段给操作：
 * 任务负责人复核（采纳并调整 / 驳回并说明）、部门负责人回应（接受驳回 / 提交裁决）、
 * 项目负责人裁决（维持原方案 / 按异议调整，更多：删除该任务）；下方是以往的异议和变更记录时间线。
 *
 * 2.2.0 任务详情按三层摆：part='current' 只出当前分歧和操作（放第 2 层「现在要处理的」），
 * part='records' 只出以往的异议和变更记录（放第 3 层「记录与历史」）；不传（all）照旧全部显示。
 * 「AI 整理处理材料」只给现在轮到处理的人（can.review / can.reply / can.arbitrate），草稿只填进说明框。
 */
import { computed, nextTick, reactive, ref, watch } from 'vue';
import type { MmObjectionStage, MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useDialog } from '../../composables/useDialog';
import { useNotificationStore } from '../../stores/notification';
import DateInput from './DateInput.vue';
import TermTip from './TermTip.vue';
import ObjectionBriefAssist from './ObjectionBriefAssist.vue';
import { OBJECTION_TARGET_LABEL, avatarOf, errorMessage, fmtDue, mm } from './shared';
import { gateDelete, gateSignOff, mmObject } from './orgGate';
import {
  buildChanges, changeLog, eventText, fmtMdHm, hasOpenObjection, initialChanges, nameOf, outcomeLabel,
  type NameMap, type TaskCan,
} from './pagesLogic';

const props = withDefaults(defineProps<{
  task: MmTaskView;
  can: TaskCan;
  names: NameMap;
  /** 只显示哪一部分（2.2.0 三层详情）：current = 当前分歧与操作；records = 以往的异议与变更记录；all = 全部（默认） */
  part?: 'all' | 'current' | 'records';
  /** 操作按钮送去哪个元素（任务详情底部的固定操作条；选择器）。不给就摆在面板里 */
  barTarget?: string;
}>(), { part: 'all', barTarget: '' });
const emit = defineEmits<{ (e: 'changed'): void }>();

/** 当前分歧走到哪一步（旁边一句话说明谁在做什么） */
const STAGE_LABEL: Record<MmObjectionStage, string> = {
  review: i18nT('待复核'),
  dept_reply: i18nT('待部门回应'),
  arbitration: i18nT('待裁决'),
  resolved: '',
};

type Mode = '' | 'review_adopt' | 'review_reject' | 'arb_keep' | 'arb_adjust';
const MODE_TITLE: Record<Exclude<Mode, ''>, string> = {
  review_adopt: i18nT('采纳并调整'),
  review_reject: i18nT('驳回并说明'),
  arb_keep: i18nT('维持原方案'),
  arb_adjust: i18nT('按异议调整'),
};

const dialog = useDialog();
const notif = useNotificationStore();
const busy = ref(false);
const error = ref('');
const mode = ref<Mode>('');
const note = ref('');
const changes = reactive({ title: '', standard: '', due: '' });

const o = computed(() => (hasOpenObjection(props.task) ? props.task.objection! : null));
const raiserName = computed(() => nameOf(props.names, o.value?.raisedBy, props.task.assigneeName));
const reviewState = computed(() => {
  const r = o.value?.review;
  if (!r) return i18nT('待复核');
  return r.decision === 'adopt' ? i18nT('已采纳') : i18nT('已驳回');
});
const anyAction = computed(() => !!(props.can.review || props.can.reply || props.can.escalate || props.can.arbitrate));
const waitingText = computed(() => {
  const st = o.value?.stage;
  if (st === 'review') return i18nT('等待任务负责人 {name} 复核', { name: props.task.ownerName });
  if (st === 'dept_reply') return i18nT('任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决', { name: raiserName.value });
  if (st === 'arbitration') return i18nT('已提交裁决，等待项目负责人裁决');
  return '';
});
const history = computed(() => [...(props.task.objectionHistory ?? [])].sort((a, b) => (b.resolvedAt || b.raisedAt) - (a.resolvedAt || a.raisedAt)));
const log = computed(() => changeLog(props.task.events));

// 换了任务 / 阶段变了就收起表单。两个来源分开写：写成返回数组的 getter 每次都是新数组，
// 任务数据一刷新（同一任务、同一阶段）也会触发，正在写的驳回理由 / 调整内容就被收起清掉了
watch([() => props.task.id, () => o.value?.stage], () => { mode.value = ''; error.value = ''; });

function startMode(m: Exclude<Mode, ''>): void {
  Object.assign(changes, initialChanges(props.task));
  note.value = '';
  mode.value = m;
}

const rootEl = ref<HTMLElement | null>(null);
/**
 * 「用采纳回复 / 用驳回回复」（AI 处理材料）：打开对应的处理表单（复核：采纳并调整 / 驳回并说明；
 * 裁决：按异议调整 / 维持原方案），把草稿填进说明框。不提交：还是要人点「确认」。
 */
function useDraft(kind: 'adopt' | 'reject', text: string): void {
  const target: Exclude<Mode, ''> | '' = props.can.review
    ? (kind === 'adopt' ? 'review_adopt' : 'review_reject')
    : props.can.arbitrate ? (kind === 'adopt' ? 'arb_adjust' : 'arb_keep') : '';
  if (!target) return;
  if (mode.value !== target) startMode(target);
  note.value = text;
  void nextTick(() => {
    const ta = rootEl.value?.querySelector<HTMLTextAreaElement>('[data-test="mm-ob-note"]');
    ta?.scrollIntoView?.({ block: 'nearest' });
    ta?.focus({ preventScroll: true });
  });
}

async function run(action: string, payload: Record<string, unknown>, okText: string): Promise<boolean> {
  busy.value = true;
  error.value = '';
  try {
    await mm(action, payload);
    notif.success(okText);
    mode.value = '';
    emit('changed');
    return true;
  } catch (e) {
    error.value = errorMessage(e);
    return false;
  } finally {
    busy.value = false;
  }
}

async function submit(): Promise<void> {
  const id = props.task.id;
  const n = note.value.trim();
  const ch = buildChanges(changes, props.task);
  const title = mode.value.startsWith('arb_') ? i18nT('任务异议裁决') : i18nT('任务异议复核');
  if (mode.value && !(await gateSignOff(title, undefined, mmObject('task', id)))) return;
  switch (mode.value) {
    case 'review_adopt':
      await run('task.objection.review', { id, decision: 'adopt', note: n, changes: ch }, i18nT('已采纳，任务回到待接收，等待部门负责人重新确认'));
      break;
    case 'review_reject':
      await run('task.objection.review', { id, decision: 'reject', note: n }, i18nT('已驳回，等待部门负责人回应'));
      break;
    case 'arb_keep':
      await run('task.objection.arbitrate', { id, decision: 'keep', note: n }, i18nT('已裁决：维持原方案'));
      break;
    case 'arb_adjust':
      await run('task.objection.arbitrate', { id, decision: 'adjust', note: n, changes: ch }, i18nT('已裁决：按异议调整'));
      break;
    default:
  }
}

async function reply(decision: 'accept' | 'escalate'): Promise<void> {
  const ok = await dialog.confirm(decision === 'accept'
    ? { title: i18nT('接受驳回'), message: i18nT('接受后异议结束，任务回到发起前的状态，按原方案执行。') }
    : { title: i18nT('提交裁决'), message: i18nT('提交后由项目负责人裁决，裁决结果为最终结果。') });
  if (!ok) return;
  await run('task.objection.reply', { id: props.task.id, decision }, decision === 'accept' ? i18nT('已接受驳回') : i18nT('已提交项目负责人裁决'));
}

async function removeTask(by: 'review' | 'arbitrate'): Promise<void> {
  const reason = await dialog.prompt({
    title: i18nT('删除该任务'),
    message: i18nT('删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因：'),
    placeholder: i18nT('例如：该事项已并入其它任务'),
    confirmLabel: i18nT('删除任务'),
  });
  if (reason === null) return;
  if (!(await gateSignOff(by === 'review' ? i18nT('任务异议复核') : i18nT('任务异议裁决'), undefined, mmObject('task', props.task.id)))) return;
  if (!(await gateDelete(i18nT('删除任务'), undefined, mmObject('task', props.task.id)))) return;
  const n = reason.trim() || i18nT('删除该任务');
  if (by === 'review') await run('task.objection.review', { id: props.task.id, decision: 'adopt', note: n, changes: { cancel: true } }, i18nT('任务已删除'));
  else await run('task.objection.arbitrate', { id: props.task.id, decision: 'adjust', note: n, changes: { cancel: true } }, i18nT('任务已删除'));
}
</script>

<style scoped>
.mm-ob { display: grid; gap: 16px; }
.mm-ob h4 { margin: 0; font-size: 14px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-ob__sides { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 12px; }
.mm-ob__side { display: grid; gap: 6px; align-content: start; padding: 14px 16px; border-radius: var(--radius-5); border: 1px solid var(--color-border); font-size: 13px; line-height: 1.6; }
.mm-ob__side.raiser { border-color: color-mix(in srgb, var(--color-warning) 45%, var(--color-border)); background: color-mix(in srgb, var(--color-warning) 6%, var(--color-bg-card)); }
.mm-ob__side.owner { border-color: color-mix(in srgb, var(--color-brand) 30%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card)); }
.mm-ob__side header { display: flex; align-items: center; gap: 8px; }
.mm-ob__side header b { font-size: 14px; }
.mm-ob__side header small { color: var(--color-text-secondary); font-size: 12px; }
.mm-ob__side p { margin: 0; white-space: pre-wrap; }
.mm-ob__side p.strong { font-weight: 700; }
.mm-ob__side p.muted { color: var(--color-text-secondary); }
.mm-ob__side time { font-size: 12px; color: var(--color-text-muted); }
.av { width: 22px; height: 22px; border-radius: 50%; display: inline-grid; place-items: center; color: #fff; font-style: normal; font-size: 11px; font-weight: 700; flex: 0 0 22px; }
.mm-ob__box { display: grid; gap: 10px; padding: 14px 16px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 58%, transparent); }
.mm-ob__box h5, .mm-ob__form h5 { margin: 0; font-size: 14px; font-weight: 650; }
.mm-ob__box .sub { margin: 0; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-ob__bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-ob__bar .danger-text { color: var(--color-danger); }
.mm-ob__box .more { justify-self: start; display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; }
.mm-ob__form { display: grid; gap: 10px; padding: 14px 16px; border-radius: var(--radius-4); border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); animation: mm-reveal-enter 180ms var(--mm-ease-out) both; }
.mm-ob__form .ss-muted { margin: 0; }
.mm-ob__hist ul { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 6px; font-size: 12.5px; }
.mm-ob__hist li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--color-text-secondary); }
.mm-ob__hist time { font-size: 12px; color: var(--color-text-muted); }
.mm-ob__log { display: grid; gap: 10px; }
.mm-tl { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
.mm-tl li { display: grid; grid-template-columns: 10px minmax(0, 1fr); gap: 10px; position: relative; }
.mm-tl li:not(:last-child)::before { content: ''; position: absolute; inset-inline-start: 4px; top: 14px; bottom: -14px; width: 1px; background: var(--color-border); }
.mm-tl__dot { width: 9px; height: 9px; border-radius: 50%; background: var(--color-brand); margin-top: 5px; display: block; }
.mm-tl p { margin: 0; font-size: 13px; line-height: 1.55; }
.mm-tl time { font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.spin { animation: mm-ob-spin 1s linear infinite; }
@keyframes mm-ob-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
