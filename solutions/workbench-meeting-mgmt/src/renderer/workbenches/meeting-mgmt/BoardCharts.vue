<template>
  <section class="mm-bcharts" data-test="mm-board-charts">
    <!-- 图 1：任务状态分布环形图（整体健康度 + 漏斗卡点） -->
    <article class="mm-bc">
      <header class="mm-bc__head">
        <div>
          <h4>{{ $t('任务状态分布') }}</h4>
          <small>{{ $t('一眼看出执行推进与待接收堆积') }}</small>
        </div>
        <button
          v-if="overdueCount > 0"
          type="button"
          class="mm-bc__alert"
          :title="$t('点击筛选逾期任务')"
          @click="emit('filter-status', 'overdue')"
        >
          <i class="ri-alarm-warning-line" aria-hidden="true"></i>
          {{ $t('逾期 {n} 项 · {p}%', { n: overdueCount, p: overdueShare }) }}
        </button>
        <span v-else-if="totalCount > 0" class="mm-bc__ok">
          <i class="ri-shield-check-line" aria-hidden="true"></i>{{ $t('暂无逾期') }}
        </span>
      </header>

      <div v-if="!totalCount" class="mm-bc__empty">{{ $t('当前范围暂无任务数据') }}</div>
      <div v-else class="mm-donut">
        <div class="mm-donut__ring" @mouseleave="hoverSeg = ''">
          <svg viewBox="0 0 160 160" class="mm-donut__svg" role="img" :aria-label="$t('任务状态分布环形图')">
            <circle cx="80" cy="80" :r="DONUT_R" fill="none" class="mm-donut__track" stroke-width="18" />
            <circle
              v-for="seg in donutArcs"
              :key="seg.key"
              cx="80"
              cy="80"
              :r="DONUT_R"
              fill="none"
              :stroke="seg.color"
              :stroke-width="hoverSeg === seg.key ? 21 : 18"
              :stroke-dasharray="`${seg.dash} ${DONUT_C}`"
              :stroke-dashoffset="seg.offset"
              stroke-linecap="butt"
              class="mm-donut__seg"
              :class="{ dim: hoverSeg && hoverSeg !== seg.key, click: !!seg.filterStatus }"
              @mouseenter="hoverSeg = seg.key"
              @click="seg.filterStatus && emit('filter-status', seg.filterStatus)"
            />
          </svg>
          <div class="mm-donut__center">
            <strong>{{ centerReadout.value }}</strong>
            <span>{{ centerReadout.label }}</span>
            <small>{{ centerReadout.sub }}</small>
          </div>
        </div>

        <ul class="mm-donut__legend">
          <li
            v-for="seg in donutSegments"
            :key="seg.key"
            class="mm-donut__item"
            :class="{ on: hoverSeg === seg.key, click: !!seg.filterStatus }"
            @mouseenter="hoverSeg = seg.key"
            @mouseleave="hoverSeg = ''"
            @click="seg.filterStatus && emit('filter-status', seg.filterStatus)"
          >
            <i :style="{ background: seg.color }"></i>
            <span class="mm-donut__name">{{ seg.label }}</span>
            <strong class="mm-donut__num">{{ seg.count }}</strong>
            <em class="mm-donut__pct">{{ seg.pct }}%</em>
          </li>
        </ul>
      </div>
    </article>

    <!-- 图 2：交付风险与到期节奏柱状图（已逾期深度 + 未来 7 天压力） -->
    <article class="mm-bc">
      <header class="mm-bc__head">
        <div>
          <h4>{{ $t('交付风险与到期节奏') }}</h4>
          <small>{{ $t('提前看清逾期程度与近 7 天到期压力') }}</small>
        </div>
        <span v-if="soonCount > 0" class="mm-bc__chip warn">{{ $t('7 天内到期 {n} 项', { n: soonCount }) }}</span>
      </header>

      <div v-if="!totalCount" class="mm-bc__empty">{{ $t('当前范围暂无任务数据') }}</div>
      <div v-else class="mm-cols">
        <svg viewBox="0 0 360 156" class="mm-cols__svg" role="img" :aria-label="$t('交付风险与到期节奏柱状图')">
          <!-- 背景参考线 -->
          <line v-for="y in [26, 62, 98, 134]" :key="y" x1="8" :y1="y" x2="352" :y2="y" class="mm-cols__grid" />
          <g
            v-for="(b, idx) in dueBuckets"
            :key="b.key"
            class="mm-cols__col"
            :class="{ click: !!b.filterStatus }"
            @click="b.filterStatus && emit('filter-status', b.filterStatus)"
          >
            <title>{{ `${b.label}：${b.count} 项（${b.pct}%）` }}</title>
            <!-- 柱体背景槽 -->
            <rect :x="colX(idx)" y="26" width="38" height="108" rx="6" class="mm-cols__slot" />
            <!-- 实际数据柱 -->
            <rect
              v-if="b.barH > 0"
              :x="colX(idx)"
              :y="134 - b.barH"
              width="38"
              :height="b.barH"
              rx="6"
              :fill="b.color"
              class="mm-cols__bar"
            />
            <!-- 柱顶数字 -->
            <text :x="colX(idx) + 19" :y="Math.max(18, 134 - b.barH - 7)" text-anchor="middle" class="mm-cols__val" :fill="b.count ? b.textColor : undefined">
              {{ b.count }}
            </text>
            <!-- X 轴标签 -->
            <text :x="colX(idx) + 19" y="151" text-anchor="middle" class="mm-cols__lbl">{{ b.label }}</text>
          </g>
        </svg>
      </div>
    </article>

    <!-- 图 3：各部门推进与逾期对比横向堆叠图（点击部门联动筛选） -->
    <article class="mm-bc">
      <header class="mm-bc__head">
        <div>
          <h4>{{ $t('部门推进与逾期对比') }}</h4>
          <small>{{ countMode === 'own' ? $t('仅本部门口径 · 点柱条可联动筛选下方任务') : $t('含下级部门口径 · 点柱条可联动筛选下方任务') }}</small>
        </div>
        <div class="mm-bc__mini-legend">
          <span><i class="c-ok"></i>{{ $t('已完成') }}</span>
          <span><i class="c-brand"></i>{{ $t('进行中') }}</span>
          <span><i class="c-warn"></i>{{ $t('待接收') }}</span>
          <span><i class="c-muted"></i>{{ $t('未开始') }}</span>
        </div>
      </header>

      <div v-if="!deptBars.length" class="mm-bc__empty">{{ $t('当前范围各部门暂无任务') }}</div>
      <div v-else class="mm-dbars">
        <button
          v-for="d in deptBars"
          :key="d.deptId"
          type="button"
          class="mm-dbar"
          :class="{ on: selectedDept === d.deptId }"
          :title="`${d.name}：共 ${d.total} 项，已完成 ${d.done}，进行中 ${d.inProgress}，待接收 ${d.toAccept}，逾期 ${d.overdue}`"
          @click="emit('select-dept', d.deptId)"
        >
          <span class="mm-dbar__name">
            <strong>{{ d.name }}</strong>
            <small>{{ d.total }}</small>
          </span>
          <span class="mm-dbar__track">
            <span class="mm-dbar__fill" :style="{ width: `${d.scalePct}%` }">
              <i v-if="d.done > 0" class="c-ok" :style="{ flex: d.done }"></i>
              <i v-if="d.inProgress > 0" class="c-brand" :style="{ flex: d.inProgress }"></i>
              <i v-if="d.toAccept > 0" class="c-warn" :style="{ flex: d.toAccept }"></i>
              <i v-if="d.notStarted > 0" class="c-muted" :style="{ flex: d.notStarted }"></i>
            </span>
          </span>
          <span class="mm-dbar__stat">
            <em>{{ d.completionRate }}%</em>
            <b v-if="d.overdue > 0" class="mm-dbar__late">{{ $t('逾 {n}', { n: d.overdue }) }}</b>
          </span>
        </button>
      </div>
    </article>

    <!-- 图 4：领导焦点面板（重点逾期预警 / 责任人负载 / 项目进度） -->
    <article class="mm-bc">
      <header class="mm-bc__head">
        <div>
          <h4>{{ focusTitle }}</h4>
          <small>{{ focusSub }}</small>
        </div>
        <div class="mm-bc__tabs" role="tablist" :aria-label="$t('焦点视角')">
          <button type="button" role="tab" :aria-selected="focusTab === 'risk'" :class="{ on: focusTab === 'risk' }" @click="focusTab = 'risk'">{{ $t('风险预警') }}</button>
          <button type="button" role="tab" :aria-selected="focusTab === 'load'" :class="{ on: focusTab === 'load' }" @click="focusTab = 'load'">{{ $t('人员负载') }}</button>
          <button v-if="projectBars.length > 1" type="button" role="tab" :aria-selected="focusTab === 'proj'" :class="{ on: focusTab === 'proj' }" @click="focusTab = 'proj'">{{ $t('项目进度') }}</button>
        </div>
      </header>

      <!-- 视角 A：重点逾期 / 临期任务（点开直达任务详情） -->
      <template v-if="focusTab === 'risk'">
        <div v-if="!riskTasks.length" class="mm-bc__empty">
          <i class="ri-checkbox-circle-line" aria-hidden="true"></i>{{ $t('当前没有逾期或 7 天内到期的未完成任务') }}
        </div>
        <div v-else class="mm-flist">
          <button
            v-for="t in riskTasks"
            :key="t.id"
            type="button"
            class="mm-frow"
            @click="emit('open-task', t.id)"
          >
            <span class="mm-frow__main">
              <strong :title="t.title">{{ t.title }}</strong>
              <small>{{ t.assigneeName || t.deptLeadName || '—' }} · {{ t.deptName || $t('未分配部门') }}<template v-if="t.projectName"> · {{ $t('项目：{name}', { name: t.projectName }) }}</template></small>
            </span>
            <span class="mm-frow__side">
              <span class="mm-frow__pct">{{ Math.round(t.percent || 0) }}%</span>
              <span class="mm-frow__tag" :class="t.overdue ? 'bad' : 'warn'">
                {{ t.overdue ? $t('逾期 {n} 天', { n: Math.max(1, t.overdueDays || 1) }) : (t.daysLeft < 0 ? $t('已过截止日 {n} 天', { n: -t.daysLeft }) : t.daysLeft === 0 ? $t('今日到期') : $t('{n} 天后到期', { n: t.daysLeft })) }}
              </span>
            </span>
          </button>
        </div>
      </template>

      <!-- 视角 B：责任人未完成负载排行（看谁手上压活与逾期最多） -->
      <template v-else-if="focusTab === 'load'">
        <div v-if="!assigneeLoads.length" class="mm-bc__empty">{{ $t('当前没有进行中的责任人任务') }}</div>
        <div v-else class="mm-dbars">
          <div v-for="p in assigneeLoads" :key="p.key" class="mm-dbar static">
            <span class="mm-dbar__name">
              <strong>{{ p.name }}</strong>
              <small>{{ p.dept }}</small>
            </span>
            <span class="mm-dbar__track">
              <span class="mm-dbar__fill" :style="{ width: `${p.scalePct}%` }">
                <i v-if="p.overdue > 0" class="c-bad" :style="{ flex: p.overdue }"></i>
                <i v-if="p.normal > 0" class="c-brand" :style="{ flex: p.normal }"></i>
              </span>
            </span>
            <span class="mm-dbar__stat">
              <em>{{ $t('{n} 项', { n: p.active }) }}</em>
              <b v-if="p.overdue > 0" class="mm-dbar__late">{{ $t('逾 {n}', { n: p.overdue }) }}</b>
            </span>
          </div>
        </div>
      </template>

      <!-- 视角 C：按项目推进进度对比（点击直切项目筛选） -->
      <template v-else>
        <div class="mm-dbars">
          <button
            v-for="pr in projectBars"
            :key="pr.id"
            type="button"
            class="mm-dbar"
            :class="{ on: projectId === pr.id }"
            @click="emit('select-project', projectId === pr.id ? '' : pr.id)"
          >
            <span class="mm-dbar__name">
              <strong :title="pr.name">{{ pr.name }}</strong>
              <small>{{ pr.done }}/{{ pr.total }}</small>
            </span>
            <span class="mm-dbar__track">
              <span class="mm-dbar__fill" :style="{ width: `${pr.rate}%` }">
                <i :class="pr.overdue > 0 ? 'c-bad' : 'c-ok'" style="flex: 1"></i>
              </span>
            </span>
            <span class="mm-dbar__stat">
              <em>{{ pr.rate }}%</em>
              <b v-if="pr.overdue > 0" class="mm-dbar__late">{{ $t('逾 {n}', { n: pr.overdue }) }}</b>
            </span>
          </button>
        </div>
      </template>
    </article>
  </section>
</template>

<script setup lang="ts">
/**
 * 老板看板 · 核心可视化图表区（零第三方依赖、纯 SVG + CSS 变量，自动适配白天 / 夜间主题与全套皮肤）：
 * 1. 任务状态分布环形图（整体健康度 & 待接收卡点）
 * 2. 交付风险与到期节奏柱状图（严重逾期 / 近期逾期 / 7 天内到期 / 7 天后到期 / 已完成）
 * 3. 部门推进与逾期对比横向堆叠图（点击部门行联动筛下方任务）
 * 4. 领导焦点面板（重点逾期预警直达详情 / 责任人负载排行 / 项目进度对比）
 */
import { computed, ref, watch } from 'vue';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { MM_BOARD_NO_PROJECT, type MmBoard, type MmBoardDeptRow } from '../../../shared/meetingMgmt/board';
import { t as i18nT } from '../../i18n';

type StatusFilter = 'all' | 'overdue' | 'pending' | 'in_progress' | 'done';

const props = defineProps<{
  board: MmBoard;
  countMode: 'rollup' | 'own';
  selectedDept: string;
  projectId: string;
}>();

const emit = defineEmits<{
  (e: 'filter-status', s: StatusFilter): void;
  (e: 'select-dept', deptId: string): void;
  (e: 'select-project', projectId: string): void;
  (e: 'open-task', taskId: string): void;
}>();

const DONUT_R = 58;
const DONUT_C = 2 * Math.PI * DONUT_R;
const hoverSeg = ref('');
const focusTab = ref<'risk' | 'load' | 'proj'>('risk');

const ov = computed(() => props.board.overview);
const totalCount = computed(() => ov.value.total || 0);
const overdueCount = computed(() => ov.value.overdue || 0);
const overdueShare = computed(() => (totalCount.value ? Math.round((overdueCount.value / totalCount.value) * 100) : 0));

// ── 1. 状态环形图 ──
const donutSegments = computed(() => {
  const o = ov.value;
  const total = Math.max(1, o.total);
  const raw: Array<{ key: string; label: string; count: number; color: string; filterStatus?: StatusFilter }> = [
    { key: 'done', label: i18nT('已完成'), count: o.done, color: 'var(--color-success)', filterStatus: 'done' },
    { key: 'inProgress', label: i18nT('进行中'), count: o.inProgress, color: 'var(--color-brand)', filterStatus: 'in_progress' },
    { key: 'toAccept', label: i18nT('待接收'), count: o.toAccept, color: 'var(--color-warning)' },
    { key: 'notStarted', label: i18nT('未开始'), count: o.notStarted, color: 'color-mix(in srgb, var(--color-text-muted) 45%, var(--color-border))' },
  ];
  return raw.map((s) => ({ ...s, pct: o.total ? Math.round((s.count / total) * 100) : 0 }));
});

const donutArcs = computed(() => {
  const total = totalCount.value;
  if (!total) return [];
  const nonZero = donutSegments.value.filter((s) => s.count > 0);
  const gap = nonZero.length > 1 ? 2.5 : 0;
  let acc = 0;
  return nonZero.map((s) => {
    const len = (s.count / total) * DONUT_C;
    const dash = Math.max(1, len - gap);
    const offset = -acc;
    acc += len;
    return { ...s, dash, offset };
  });
});

const centerReadout = computed(() => {
  const hit = hoverSeg.value ? donutSegments.value.find((s) => s.key === hoverSeg.value) : null;
  if (hit) {
    return {
      value: `${hit.pct}%`,
      label: hit.label,
      sub: i18nT('{n} / {t} 项', { n: hit.count, t: totalCount.value }),
    };
  }
  return {
    value: `${ov.value.completionRate}%`,
    label: i18nT('总完成率'),
    sub: i18nT('已完成 {n} / {t}', { n: ov.value.done, t: totalCount.value }),
  };
});

// ── 2. 交付风险与到期节奏柱状图 ──
function parseDueDaysLeft(due: string | undefined): number {
  if (!due) return 999;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(due.trim());
  if (!m) return 999;
  const dueMs = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  const now = new Date();
  const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((dueMs - todayMs) / 86_400_000);
}

const dueBuckets = computed(() => {
  let severe = 0;
  let mild = 0;
  let soon = 0;
  let later = 0;
  let done = 0;
  for (const t of props.board.tasks ?? []) {
    if (t.status === 'cancelled') continue;
    if (t.status === 'done') { done += 1; continue; }
    if (t.overdue) {
      if ((t.overdueDays || 0) > 7) severe += 1;
      else mild += 1;
      continue;
    }
    const left = parseDueDaysLeft(t.due);
    if (left <= 7) soon += 1;
    else later += 1;
  }
  const items: Array<{ key: string; label: string; count: number; color: string; textColor: string; filterStatus?: StatusFilter }> = [
    { key: 'severe', label: i18nT('逾期>7天'), count: severe, color: 'var(--color-danger)', textColor: 'var(--color-danger)', filterStatus: 'overdue' },
    { key: 'mild', label: i18nT('逾期1-7天'), count: mild, color: 'color-mix(in srgb, var(--color-danger) 68%, var(--color-warning))', textColor: 'var(--color-danger)', filterStatus: 'overdue' },
    { key: 'soon', label: i18nT('7天内到期'), count: soon, color: 'var(--color-warning)', textColor: 'var(--color-warning)' },
    { key: 'later', label: i18nT('7天后到期'), count: later, color: 'var(--color-brand)', textColor: 'var(--color-brand)' },
    { key: 'done', label: i18nT('已完成'), count: done, color: 'var(--color-success)', textColor: 'var(--color-success)', filterStatus: 'done' },
  ];
  const maxVal = Math.max(1, ...items.map((x) => x.count));
  const total = Math.max(1, totalCount.value);
  return items.map((x) => ({
    ...x,
    pct: totalCount.value ? Math.round((x.count / total) * 100) : 0,
    barH: x.count ? Math.max(10, Math.round((x.count / maxVal) * 96)) : 0,
  }));
});
const soonCount = computed(() => dueBuckets.value.find((b) => b.key === 'soon')?.count ?? 0);
const colX = (idx: number) => 22 + idx * 69;

// ── 3. 各部门推进与逾期对比 ──
const deptBars = computed(() => {
  const rows = (props.board.depts ?? [])
    .map((r: MmBoardDeptRow) => {
      const m = props.countMode === 'own' ? r.own : r.rollup;
      return {
        deptId: r.deptId,
        name: r.name,
        total: m.total,
        done: m.done,
        inProgress: m.inProgress,
        toAccept: m.toAccept,
        notStarted: m.notStarted,
        overdue: m.overdue,
        completionRate: m.completionRate,
      };
    })
    .filter((r) => r.total > 0)
    .sort((a, b) => (b.overdue - a.overdue) || (b.total - a.total))
    .slice(0, 7);
  const maxTotal = Math.max(1, ...rows.map((r) => r.total));
  return rows.map((r) => ({ ...r, scalePct: Math.max(14, Math.round((r.total / maxTotal) * 100)) }));
});

// ── 4. 领导焦点面板（风险任务 / 人员负载 / 项目进度） ──
const riskTasks = computed<Array<MmTaskView & { daysLeft: number }>>(() => {
  return (props.board.tasks ?? [])
    .filter((t) => t.status !== 'done' && t.status !== 'cancelled')
    .map((t) => ({ ...t, daysLeft: parseDueDaysLeft(t.due) }))
    .filter((t) => t.overdue || t.daysLeft <= 7)
    .sort((a, b) => {
      if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
      if (a.overdue) return (b.overdueDays || 0) - (a.overdueDays || 0);
      return a.daysLeft - b.daysLeft;
    })
    .slice(0, 5);
});

const assigneeLoads = computed(() => {
  const map = new Map<string, { key: string; name: string; dept: string; active: number; overdue: number }>();
  for (const t of props.board.tasks ?? []) {
    if (t.status === 'done' || t.status === 'cancelled') continue;
    const name = t.assigneeName || t.deptLeadName || i18nT('未指派');
    const key = t.assigneeId || t.deptLeadId || name;
    const prev = map.get(key) ?? { key, name, dept: t.deptName || '', active: 0, overdue: 0 };
    prev.active += 1;
    if (t.overdue) prev.overdue += 1;
    map.set(key, prev);
  }
  const list = [...map.values()].sort((a, b) => (b.overdue - a.overdue) || (b.active - a.active)).slice(0, 6);
  const max = Math.max(1, ...list.map((x) => x.active));
  return list.map((x) => ({
    ...x,
    normal: Math.max(0, x.active - x.overdue),
    scalePct: Math.max(18, Math.round((x.active / max) * 100)),
  }));
});

const projectBars = computed(() => {
  const map = new Map<string, { id: string; name: string; total: number; done: number; overdue: number }>();
  for (const t of props.board.tasks ?? []) {
    if (t.status === 'cancelled') continue;
    const id = t.projectId || MM_BOARD_NO_PROJECT;
    const name = t.projectName || i18nT('未挂项目');
    const prev = map.get(id) ?? { id, name, total: 0, done: 0, overdue: 0 };
    prev.total += 1;
    if (t.status === 'done') prev.done += 1;
    if (t.overdue) prev.overdue += 1;
    map.set(id, prev);
  }
  return [...map.values()]
    .map((p) => ({ ...p, rate: p.total ? Math.round((p.done / p.total) * 100) : 0 }))
    .sort((a, b) => (b.overdue - a.overdue) || (b.total - a.total))
    .slice(0, 6);
});

watch(projectBars, (list) => {
  if (focusTab.value === 'proj' && list.length <= 1) focusTab.value = 'risk';
});

const focusTitle = computed(() => (focusTab.value === 'risk' ? i18nT('重点风险与逾期预警') : focusTab.value === 'load' ? i18nT('责任人未完成负载') : i18nT('各项目推进进度')));
const focusSub = computed(() => (focusTab.value === 'risk'
  ? i18nT('按逾期天数与临期紧迫度排序，点击直达详情')
  : focusTab.value === 'load'
    ? i18nT('展示当前手里待办与逾期最集中的成员')
    : i18nT('点击项目行可快速切换整个看板的项目视角')));
</script>

<style scoped>
.mm-bcharts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 980px) {
  .mm-bcharts { grid-template-columns: minmax(0, 1fr); }
}

.mm-bc {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 14px;
  padding: 16px 18px;
  border: 1px solid var(--mm-line, var(--color-border));
  border-radius: var(--radius-5);
  background: var(--color-bg-card);
  box-shadow: var(--mm-shadow-card);
  min-width: 0;
}
.mm-bc__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mm-bc__head h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -.01em;
  color: var(--color-text-primary);
}
.mm-bc__head small {
  display: block;
  margin-top: 2px;
  font-size: 11.5px;
  color: var(--color-text-muted);
}
.mm-bc__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 148px;
  color: var(--color-text-muted);
  font-size: 12.5px;
}

.mm-bc__alert {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 9px;
  border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--color-danger) 30%, transparent);
  background: color-mix(in srgb, var(--color-danger) 9%, transparent);
  color: var(--color-danger);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--mm-t-fast) ease, transform var(--mm-t-fast) var(--mm-ease-out);
}
.mm-bc__alert:hover { background: color-mix(in srgb, var(--color-danger) 15%, transparent); }
.mm-bc__alert:active { transform: scale(0.97); }
.mm-bc__ok {
  display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px; border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--color-success) 10%, transparent); color: var(--color-success);
  font-size: 11.5px; font-weight: 600; white-space: nowrap;
}
.mm-bc__chip.warn {
  display: inline-flex; align-items: center; height: 24px; padding: 0 9px; border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--color-warning) 12%, transparent); color: var(--color-warning);
  font-size: 11.5px; font-weight: 600; white-space: nowrap;
}

/* 图 1：环形图 */
.mm-donut {
  display: flex;
  align-items: center;
  gap: 22px;
  min-width: 0;
}
@media (max-width: 560px) {
  .mm-donut { flex-direction: column; align-items: stretch; }
}
.mm-donut__ring {
  position: relative;
  width: 152px;
  height: 152px;
  flex: none;
  margin-inline: auto;
}
.mm-donut__svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
  overflow: visible;
}
.mm-donut__track { stroke: color-mix(in srgb, var(--color-bg-hover) 90%, var(--color-border)); }
.mm-donut__seg {
  transition: stroke-width 180ms var(--mm-ease-out), opacity 180ms ease;
}
.mm-donut__seg.click { cursor: pointer; }
.mm-donut__seg.dim { opacity: .35; }
.mm-donut__center {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
  pointer-events: none;
  gap: 1px;
}
.mm-donut__center strong {
  font-size: 24px;
  font-weight: 750;
  letter-spacing: -.03em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-primary);
}
.mm-donut__center span { font-size: 11.5px; font-weight: 600; color: var(--color-text-secondary); }
.mm-donut__center small { font-size: 10.5px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }

.mm-donut__legend {
  list-style: none;
  margin: 0;
  padding: 0;
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 6px;
}
.mm-donut__item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto 40px;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--radius-3);
  font-size: 12.5px;
  transition: background-color var(--mm-t-fast) ease;
}
.mm-donut__item.click { cursor: pointer; }
.mm-donut__item:hover, .mm-donut__item.on { background: color-mix(in srgb, var(--color-bg-hover) 72%, transparent); }
.mm-donut__item i { width: 8px; height: 8px; border-radius: 2.5px; }
.mm-donut__name { color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-donut__num { font-weight: 700; color: var(--color-text-primary); font-variant-numeric: tabular-nums; }
.mm-donut__pct { font-style: normal; text-align: end; color: var(--color-text-muted); font-size: 11.5px; font-variant-numeric: tabular-nums; }

/* 图 2：到期柱状图 */
.mm-cols { display: flex; align-items: center; min-width: 0; }
.mm-cols__svg { width: 100%; height: 158px; display: block; overflow: visible; }
.mm-cols__grid { stroke: var(--mm-line-soft, var(--color-border-subtle)); stroke-width: 1; stroke-dasharray: 3 3; }
.mm-cols__slot { fill: color-mix(in srgb, var(--color-bg-hover) 58%, transparent); }
.mm-cols__bar { transition: height 280ms var(--mm-ease-out), y 280ms var(--mm-ease-out), opacity 160ms ease; }
.mm-cols__col.click { cursor: pointer; }
.mm-cols__col.click:hover .mm-cols__bar { opacity: .85; }
.mm-cols__val { font-size: 12px; font-weight: 700; fill: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-cols__lbl { font-size: 11px; fill: var(--color-text-secondary); }

/* 图 3 & 4：横向堆叠柱条 */
.mm-bc__mini-legend {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 11px;
  color: var(--color-text-muted);
}
.mm-bc__mini-legend span { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.mm-bc__mini-legend i { width: 7px; height: 7px; border-radius: 2px; display: inline-block; }

.c-ok { background: var(--color-success); }
.c-brand { background: var(--color-brand); }
.c-warn { background: var(--color-warning); }
.c-bad { background: var(--color-danger); }
.c-muted { background: color-mix(in srgb, var(--color-text-muted) 42%, var(--color-border)); }

.mm-dbars { display: grid; gap: 6px; align-content: start; min-width: 0; }
.mm-dbar {
  display: grid;
  grid-template-columns: minmax(96px, 128px) minmax(0, 1fr) 86px;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: var(--radius-3);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition: background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease;
}
.mm-dbar.static { cursor: default; }
.mm-dbar:not(.static):hover { background: color-mix(in srgb, var(--color-bg-hover) 68%, transparent); }
.mm-dbar.on { background: color-mix(in srgb, var(--color-brand) 8%, transparent); border-color: color-mix(in srgb, var(--color-brand) 36%, transparent); }
.mm-dbar__name { display: flex; align-items: baseline; gap: 5px; min-width: 0; }
.mm-dbar__name strong { font-size: 12.5px; font-weight: 600; color: var(--color-text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.mm-dbar__name small { font-size: 11px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; white-space: nowrap; flex: none; }
.mm-dbar__track {
  height: 10px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--color-bg-hover) 72%, transparent);
  overflow: hidden;
  display: flex;
}
.mm-dbar__fill {
  display: flex;
  gap: 1.5px;
  height: 100%;
  border-radius: 5px;
  overflow: hidden;
  transition: width 320ms var(--mm-ease-out);
}
.mm-dbar__fill i { display: block; height: 100%; min-width: 3px; }
.mm-dbar__stat { display: inline-flex; align-items: center; justify-content: flex-end; gap: 5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mm-dbar__stat em { font-style: normal; font-size: 12px; font-weight: 600; color: var(--color-text-secondary); }
.mm-dbar__late {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: var(--radius-2, 4px);
  background: color-mix(in srgb, var(--color-danger) 11%, transparent);
  color: var(--color-danger);
}

/* 图 4：焦点切换与风险列表 */
.mm-bc__tabs {
  display: inline-flex;
  padding: 2px;
  border-radius: var(--radius-3);
  background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent);
}
.mm-bc__tabs button {
  height: 24px;
  padding: 0 9px;
  border: none;
  border-radius: var(--radius-2, 4px);
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-bc__tabs button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }

.mm-flist { display: grid; gap: 2px; align-content: start; min-width: 0; }
.mm-frow {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
  border: none;
  border-radius: var(--radius-3);
  background: transparent;
  text-align: start;
  font: inherit;
  cursor: pointer;
  transition: background-color var(--mm-t-fast) ease;
}
.mm-frow:hover { background: color-mix(in srgb, var(--color-bg-hover) 72%, transparent); }
.mm-frow__main { display: grid; gap: 1px; min-width: 0; }
.mm-frow__main strong { font-size: 12.5px; font-weight: 600; color: var(--color-text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-frow__main small { font-size: 11px; color: var(--color-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-frow__side { display: inline-flex; align-items: center; gap: 7px; flex: none; }
.mm-frow__pct { font-size: 11.5px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-frow__tag {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: var(--radius-2, 4px);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.mm-frow__tag.bad { background: color-mix(in srgb, var(--color-danger) 11%, transparent); color: var(--color-danger); }
.mm-frow__tag.warn { background: color-mix(in srgb, var(--color-warning) 13%, transparent); color: var(--color-warning); }

@media (prefers-reduced-motion: reduce) {
  .mm-donut__seg, .mm-cols__bar, .mm-dbar__fill { transition: none; }
}
</style>
