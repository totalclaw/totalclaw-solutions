<template>
  <div class="mm-gantt" data-test="mm-gantt">
    <div class="mm-gantt__bar">
      <span class="ss-muted" data-test="mm-gantt-summary">{{ $t('{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）', { m: meetings.length, t: taskTotal, d: doneTotal, o: overdueTotal }) }}</span>
      <span class="grow"></span>
      <ul class="mm-gantt__legend" :aria-label="$t('图例')">
        <li><i class="dia" aria-hidden="true"></i>{{ $t('会议') }}</li>
        <li><i class="sw brand" aria-hidden="true"></i>{{ $t('进行中') }}</li>
        <li><i class="sw muted" aria-hidden="true"></i>{{ $t('待接收') }}</li>
        <li><i class="sw ok" aria-hidden="true"></i>{{ $t('已完成') }}</li>
        <li><i class="sw warn" aria-hidden="true"></i>{{ $t('异议处理中') }}</li>
        <li><i class="sw bad" aria-hidden="true"></i>{{ $t('逾期') }}</li>
        <li><i class="now" aria-hidden="true"></i>{{ $t('今天') }}</li>
      </ul>
      <div class="mm-gantt__scale" role="tablist" :aria-label="$t('时间刻度')">
        <button v-for="s in SCALES" :key="s.key" type="button" role="tab" :aria-selected="scale === s.key" :class="{ on: scale === s.key }" :data-test="`mm-gantt-scale-${s.key}`" @click="setScale(s.key)">{{ s.label }}</button>
      </div>
      <button type="button" class="ss-btn sm" data-test="mm-gantt-today" @click="scrollToToday(true)"><i class="ri-focus-3-line"></i>{{ $t('回到今天') }}</button>
    </div>

    <p v-if="!model.groups.length" class="ss-empty" data-test="mm-gantt-empty">{{ $t('这个项目还没有会议和任务') }}</p>
    <div v-else ref="frame" class="mm-gantt__frame" :class="`scale-${scale}`" :style="{ '--lw': `${LABEL_W}px`, '--cw': `${chartW}px`, '--px': `${px}px` }">
      <div class="mm-gantt__inner" :style="{ width: `${LABEL_W + chartW}px` }">
        <!-- 表头：月份 + 刻度（滚动时贴顶） -->
        <div class="mm-gantt__row head">
          <div class="mm-gantt__label head">{{ $t('会议 / 任务') }}</div>
          <div class="mm-gantt__track head">
            <div class="mm-gantt__months">
              <span v-for="b in months" :key="b.start" :style="{ insetInlineStart: `${x(b.start)}px`, width: `${x(b.end) - x(b.start)}px` }">{{ b.label }}</span>
            </div>
            <div v-if="ticks.length" class="mm-gantt__ticks">
              <span v-for="tk in ticks" :key="tk.at" :class="{ we: tk.weekend, today: tk.at === model.today }" :style="{ insetInlineStart: `${x(tk.at)}px`, width: `${scale === 'day' ? px : px * 7}px` }">{{ tk.label }}</span>
            </div>
          </div>
        </div>

        <div class="mm-gantt__body">
          <div class="mm-gantt__today" :style="{ insetInlineStart: `${LABEL_W + x(model.today) + px / 2}px` }" :title="$t('今天')" aria-hidden="true"></div>
          <template v-for="g in model.groups" :key="g.meeting?.id || '__other'">
            <!-- 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 -->
            <div class="mm-gantt__row meeting" :data-test="`mm-gantt-m-${g.meeting?.id || 'other'}`">
              <div class="mm-gantt__label">
                <button type="button" class="mm-gantt__fold" :aria-expanded="isOpen(g)" :aria-label="isOpen(g) ? $t('收起') : $t('展开')" :disabled="!g.tasks.length" @click="toggle(g)">
                  <i :class="isOpen(g) ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'"></i>
                </button>
                <button v-if="g.meeting" type="button" class="mm-gantt__name" :title="$t('打开会议：{t}', { t: g.meeting.title })" @click="openLink({ kind: 'meeting', id: g.meeting.id })">
                  <strong>{{ g.meeting.title }}</strong>
                  <small>{{ fmtMd(g.meeting.time) }} · {{ MEETING_STATUS_LABEL[g.meeting.status] || g.meeting.status }}<template v-if="g.tasks.length"> · {{ $t('{d}/{n} 项完成', { d: g.done, n: g.tasks.length }) }}</template></small>
                </button>
                <span v-else class="mm-gantt__name static">
                  <strong>{{ $t('其他任务') }}</strong>
                  <small>{{ $t('不属于上面任何一场会议') }} · {{ $t('{d}/{n} 项完成', { d: g.done, n: g.tasks.length }) }}</small>
                </span>
              </div>
              <div class="mm-gantt__track">
                <i v-if="g.span" class="mm-gantt__span" :style="{ insetInlineStart: `${x(g.span.start)}px`, width: `${x(g.span.end) - x(g.span.start)}px` }" aria-hidden="true"></i>
                <i
                  v-if="g.meeting"
                  class="mm-gantt__dia"
                  :class="meetingTone(g.meeting.status)"
                  :style="{ insetInlineStart: `${x(g.meeting.day) + px / 2}px` }"
                  :title="`${g.meeting.title} · ${fmtMdHm(g.meeting.time)}`"
                  role="img"
                  :aria-label="$t('{t}，{d} 开会', { t: g.meeting.title, d: fmtMd(g.meeting.time) })"
                ></i>
              </div>
            </div>
            <!-- 任务行 -->
            <template v-if="isOpen(g)">
              <div v-for="b in g.tasks" :key="b.id" class="mm-gantt__row task" :data-test="`mm-gantt-t-${b.id}`">
                <div class="mm-gantt__label">
                  <button type="button" class="mm-gantt__name task" :title="$t('打开任务：{t}', { t: b.title })" @click="openLink({ kind: 'task', id: b.id })">
                    <strong>{{ b.title }}</strong>
                    <small>{{ b.task.assigneeName }}<template v-if="b.task.deptName"> · {{ b.task.deptName }}</template></small>
                  </button>
                </div>
                <div class="mm-gantt__track">
                  <button
                    type="button"
                    class="mm-gantt__task"
                    :class="[b.tone, { nodue: b.noDue }]"
                    :style="{ insetInlineStart: `${x(b.start)}px`, width: `${Math.max(px, x(b.end) - x(b.start))}px` }"
                    :title="barTitle(b)"
                    :aria-label="barTitle(b)"
                    :data-test="`mm-gantt-bar-${b.id}`"
                    @click="openLink({ kind: 'task', id: b.id })"
                  >
                    <i class="fill" :style="{ width: `${b.percent}%` }" aria-hidden="true"></i>
                  </button>
                  <i v-if="b.lateUntil" class="mm-gantt__late" :style="{ insetInlineStart: `${x(b.end)}px`, width: `${x(b.lateUntil) - x(b.end)}px` }" :title="$t('逾期 {n} 天', { n: b.task.overdueDays })" :data-test="`mm-gantt-late-${b.id}`"></i>
                  <i v-if="b.doneDay !== undefined" class="mm-gantt__done" :style="{ insetInlineStart: `${x(b.doneDay) + px / 2}px` }" :title="$t('完成于 {d}', { d: fmtMd(b.task.doneAt) })" aria-hidden="true"></i>
                  <span class="mm-gantt__pct" :class="b.tone" :style="{ insetInlineStart: `${Math.max(x(b.end), b.lateUntil ? x(b.lateUntil) : 0) + 6}px` }">{{ statusText(b) }}</span>
                </div>
              </div>
            </template>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 项目详情「甘特图」页签（2026-12-02）：项目里的会议和任务放在一条时间轴上。
 * 会议 = 开会那天的菱形，下面跟着这场会派出去的任务（下发 → 截止的条，里面按进度填色；完成打勾的那天有标记；
 * 截止过了还没完成的从截止画一段红色虚线到今天）。点会议 / 任务跳到对应详情。
 * 刻度 日 / 周 / 月（默认按跨度自动挑），左列贴边、表头贴顶，打开时滚到今天附近。纯逻辑在 projectGantt.ts。
 */
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import type { MmMeetingStatus, MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { MEETING_STATUS_LABEL, openLink } from './shared';
import { fmtMd, fmtMdHm, taskShortStatus } from './pagesLogic';
import { GANTT_PX, autoScale, buildGantt, dayDiff, ganttTicks, monthBands, parseDay, type GanttGroup, type GanttMeetingInput, type GanttScale, type GanttTask } from './projectGantt';

const props = defineProps<{ meetings: GanttMeetingInput[]; tasks: MmTaskView[]; now?: number }>();

const LABEL_W = 260;
const SCALES: Array<{ key: GanttScale; label: string }> = [
  { key: 'day', label: i18nT('日') },
  { key: 'week', label: i18nT('周') },
  { key: 'month', label: i18nT('月') },
];
const nowMs = () => props.now ?? Date.now();
const scale = ref<GanttScale>(autoScale(props.meetings, props.tasks, nowMs()));
const model = computed(() => buildGantt(props.meetings, props.tasks, nowMs(), scale.value));
const px = computed(() => GANTT_PX[scale.value]);
const chartW = computed(() => model.value.days * px.value);
const months = computed(() => monthBands(model.value.from, model.value.to));
const ticks = computed(() => ganttTicks(model.value.from, model.value.to, scale.value));
const x = (ms: number): number => dayDiff(model.value.from, ms) * px.value;

const live = computed(() => props.tasks.filter((t) => t.status !== 'cancelled'));
const taskTotal = computed(() => live.value.length);
const doneTotal = computed(() => live.value.filter((t) => t.status === 'done').length);
const overdueTotal = computed(() => live.value.filter((t) => t.overdue && t.status !== 'done').length);

/** 默认全部展开；用户收起过的记住（按会议 id） */
const closed = reactive(new Set<string>());
const keyOf = (g: GanttGroup) => g.meeting?.id || '__other';
const isOpen = (g: GanttGroup) => g.tasks.length > 0 && !closed.has(keyOf(g));
function toggle(g: GanttGroup): void {
  const k = keyOf(g);
  if (closed.has(k)) closed.delete(k); else closed.add(k);
}

function meetingTone(s: MmMeetingStatus): string {
  if (s === 'failed') return 'bad';
  if (s === 'dispatched' || s === 'ended') return 'ok';
  return 'brand';
}
function statusText(b: GanttTask): string {
  return b.task.status === 'done' ? taskShortStatus(b.task) : `${b.percent}% · ${taskShortStatus(b.task)}`;
}
function barTitle(b: GanttTask): string {
  const lines = [
    b.title,
    i18nT('负责人 {name}', { name: [b.task.assigneeName, b.task.deptName].filter(Boolean).join(' · ') }),
    // 条从起始日期画起（2.5.2）：选了起始日期的写「起始」，没选的照旧是「下发」那天
    (parseDay(b.task.start) !== null ? i18nT('起始 {d}', { d: fmtMd(parseDay(b.task.start)!) }) : i18nT('下发 {d}', { d: fmtMd(b.task.createdAt) })) + ' · ' + (b.noDue ? i18nT('没有截止日') : i18nT('截止 {d}', { d: b.task.due })),
    `${statusText(b)}${b.task.overdue && b.task.status !== 'done' ? ` · ${i18nT('逾期 {n} 天', { n: b.task.overdueDays })}` : ''}`,
  ];
  if (b.doneDay !== undefined) lines.push(i18nT('完成于 {d}', { d: fmtMd(b.task.doneAt) }));
  return lines.join('\n');
}

// ── 滚到今天：今天放在可视区左边三分之一处 ──
const frame = ref<HTMLElement | null>(null);
function scrollToToday(smooth = false): void {
  const el = frame.value;
  if (!el) return;
  // 从右往左排（阿拉伯语）时时间轴镜像，横向滚动量是负数
  const rtl = typeof getComputedStyle === 'function' && getComputedStyle(el).direction === 'rtl';
  const target = Math.max(0, x(model.value.today) - (el.clientWidth - LABEL_W) / 3) * (rtl ? -1 : 1);
  if (smooth && typeof el.scrollTo === 'function') el.scrollTo({ left: target, behavior: 'smooth' }); else el.scrollLeft = target;
}
function setScale(s: GanttScale): void {
  scale.value = s;
  void nextTick(() => scrollToToday());
}
onMounted(() => { void nextTick(() => scrollToToday()); });
watch(frame, (el) => { if (el) void nextTick(() => scrollToToday()); });
</script>

<style scoped>
.mm-gantt { display: grid; gap: 12px; min-width: 0; }
.mm-gantt__bar { display: flex; align-items: center; gap: 10px 14px; flex-wrap: wrap; }
.mm-gantt__bar .grow { flex: 1; }
.mm-gantt__bar .ss-muted { margin: 0; font-size: 12.5px; }
.mm-gantt__legend { list-style: none; margin: 0; padding: 0; display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; color: var(--color-text-secondary); }
.mm-gantt__legend li { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.mm-gantt__legend .sw { width: 16px; height: 8px; border-radius: 4px; }
.mm-gantt__legend .dia { width: 9px; height: 9px; transform: rotate(45deg); background: var(--color-brand); border-radius: 2px; }
.mm-gantt__legend .now { width: 2px; height: 12px; background: var(--color-danger); }
.mm-gantt__scale { display: inline-flex; padding: 3px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); }
.mm-gantt__scale button { height: 28px; min-width: 36px; padding: 0 11px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-gantt__scale button:hover:not(.on) { color: var(--color-text-primary); }
.mm-gantt__scale button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }

/* 外框：两个方向都能滚；左列贴左、表头贴顶 */
.mm-gantt__frame { position: relative; overflow: auto; max-height: min(68vh, 720px); border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-card); overscroll-behavior: contain; }
.mm-gantt__inner { position: relative; min-width: 100%; }
.mm-gantt__row { display: grid; grid-template-columns: var(--lw) var(--cw); min-height: 40px; border-bottom: 1px solid var(--color-border-subtle, var(--color-border)); }
.mm-gantt__row.head { position: sticky; top: 0; z-index: 4; min-height: 50px; background: var(--color-bg-card); border-bottom-color: var(--color-border); }
.mm-gantt__row.meeting { background: color-mix(in srgb, var(--color-brand) 3%, var(--color-bg-card)); min-height: 48px; }
.mm-gantt__label { position: sticky; inset-inline-start: 0; z-index: 3; display: flex; align-items: center; gap: 4px; min-width: 0; padding: 0 10px 0 8px; background: inherit; background-color: var(--color-bg-card); border-inline-end: 1px solid var(--color-border); }
.mm-gantt__row.meeting .mm-gantt__label { background-color: color-mix(in srgb, var(--color-brand) 3%, var(--color-bg-card)); }
.mm-gantt__label.head { z-index: 5; padding-inline-start: 14px; font-size: 12.5px; font-weight: 700; color: var(--color-text-secondary); }
.mm-gantt__row.task .mm-gantt__label { padding-inline-start: 34px; }
.mm-gantt__fold { width: 22px; height: 22px; flex: none; border: none; border-radius: var(--radius-2); background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 16px; display: grid; place-items: center; }
.mm-gantt__fold:disabled { visibility: hidden; }
.mm-gantt__fold:hover:not(:disabled) { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-gantt__name { flex: 1; min-width: 0; display: grid; gap: 1px; padding: 4px 4px; border: none; border-radius: var(--radius-2); background: transparent; text-align: start; font: inherit; color: var(--color-text-primary); cursor: pointer; }
.mm-gantt__name.static { cursor: default; }
.mm-gantt__name:not(.static):hover strong { color: var(--color-brand); }
.mm-gantt__name strong { font-size: 13px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-gantt__name.task strong { font-weight: 500; }
.mm-gantt__name small { font-size: 11.5px; color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* 时间轴：按天 / 按周画竖线（起点对齐到周一） */
.mm-gantt__track { position: relative; min-width: 0; }
.mm-gantt__body .mm-gantt__track { background-image: repeating-linear-gradient(to right, transparent 0, transparent calc(var(--px) * 7 - 1px), color-mix(in srgb, var(--color-border) 70%, transparent) calc(var(--px) * 7 - 1px), color-mix(in srgb, var(--color-border) 70%, transparent) calc(var(--px) * 7)); }
[dir='rtl'] .mm-gantt__body .mm-gantt__track { background-image: repeating-linear-gradient(to left, transparent 0, transparent calc(var(--px) * 7 - 1px), color-mix(in srgb, var(--color-border) 70%, transparent) calc(var(--px) * 7 - 1px), color-mix(in srgb, var(--color-border) 70%, transparent) calc(var(--px) * 7)); }
/* 按月看时一周只有 28px，周线太密，不画 */
.mm-gantt__frame.scale-month .mm-gantt__body .mm-gantt__track { background-image: none; }
.mm-gantt__track.head { display: grid; grid-template-rows: 24px 24px; }
.mm-gantt__months, .mm-gantt__ticks { position: relative; }
.mm-gantt__months span, .mm-gantt__ticks span { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; overflow: hidden; white-space: nowrap; font-size: 11.5px; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-gantt__months span { padding-inline-start: 8px; font-weight: 700; color: var(--color-text-primary); border-inline-start: 1px solid var(--color-border); }
.mm-gantt__ticks span { justify-content: center; border-inline-start: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }
.mm-gantt__ticks span.we { color: var(--color-text-muted); background: color-mix(in srgb, var(--color-bg-hover) 70%, transparent); }
.mm-gantt__ticks span.today { color: var(--color-on-accent, #fff); background: var(--color-danger); font-weight: 700; border-radius: var(--radius-2); }

.mm-gantt__body { position: relative; }
.mm-gantt__today { position: absolute; top: 0; bottom: 0; width: 2px; margin-inline-start: -1px; background: color-mix(in srgb, var(--color-danger) 70%, transparent); z-index: 2; pointer-events: none; }

.mm-gantt__span { position: absolute; top: 50%; height: 6px; margin-top: -3px; border-radius: 3px; background: color-mix(in srgb, var(--color-brand) 16%, transparent); }
.mm-gantt__dia { position: absolute; top: 50%; width: 13px; height: 13px; margin-top: -6.5px; margin-inline-start: -6.5px; transform: rotate(45deg); border-radius: 2px; background: var(--color-brand); box-shadow: 0 0 0 2px var(--color-bg-card); z-index: 1; }
.mm-gantt__dia.ok { background: var(--color-success); }
.mm-gantt__dia.bad { background: var(--color-danger); }

.mm-gantt__task { position: absolute; top: 50%; height: 16px; margin-top: -8px; padding: 0; border: 1px solid transparent; border-radius: 5px; overflow: hidden; cursor: pointer; z-index: 1; background: color-mix(in srgb, var(--tone) 22%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--tone) 55%, transparent); --tone: var(--color-brand); }
.mm-gantt__task .fill { position: absolute; inset-block: 0; inset-inline-start: 0; background: var(--tone); }
.mm-gantt__task.ok { --tone: var(--color-success); }
.mm-gantt__task.bad { --tone: var(--color-danger); }
.mm-gantt__task.warn { --tone: var(--color-warning); }
.mm-gantt__task.muted { --tone: var(--color-text-secondary); }
.mm-gantt__task.nodue { border-style: dashed; }
.mm-gantt__task:hover, .mm-gantt__task:focus-visible { outline: 2px solid color-mix(in srgb, var(--tone) 60%, transparent); outline-offset: 1px; }
.mm-gantt__late { position: absolute; top: 50%; height: 0; border-top: 2px dashed var(--color-danger); z-index: 1; }
.mm-gantt__done { position: absolute; top: 50%; width: 8px; height: 8px; margin-top: -4px; margin-inline-start: -4px; border-radius: 50%; background: var(--color-success); box-shadow: 0 0 0 2px var(--color-bg-card); z-index: 2; }
.mm-gantt__pct { position: absolute; top: 50%; transform: translateY(-50%); font-size: 11.5px; white-space: nowrap; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; pointer-events: none; }
.mm-gantt__pct.bad { color: var(--color-danger); }
.mm-gantt__pct.warn { color: var(--color-warning); }
.mm-gantt__pct.ok { color: var(--color-success); }
.mm-gantt__legend .sw.brand { background: var(--color-brand); }
.mm-gantt__legend .sw.muted { background: var(--color-text-secondary); opacity: .6; }
.mm-gantt__legend .sw.ok { background: var(--color-success); }
.mm-gantt__legend .sw.warn { background: var(--color-warning); }
.mm-gantt__legend .sw.bad { background: var(--color-danger); }
@media (prefers-reduced-motion: reduce) { .mm-gantt__frame { scroll-behavior: auto; } }
</style>
