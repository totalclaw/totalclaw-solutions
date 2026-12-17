<template>
  <div class="mm-board" data-test="mm-board-tab">
    <!-- 顶部标题 + 范围与项目筛选固定吸顶，滚动图表与表格时随时可切视角 -->
    <div class="mm-board__sticky">
      <header class="mm-pagehead">
        <h2>{{ $t('看板') }}</h2>
        <p>{{ $t('按部门和任务看整体进展') }}</p>
      </header>
      <div class="mm-board__bar">
        <span class="mm-board__scope" data-test="mm-board-scope"><i class="ri-eye-line" aria-hidden="true"></i>{{ scopeText }}</span>
        <FilterMenu v-model="projectId" :label="$t('项目')" :options="projectOptions" searchable data-test="mm-board-project" />
        <span class="grow"></span>
        <button type="button" class="mm-icon-btn" :disabled="loading" :aria-label="$t('刷新')" :title="$t('刷新')" data-test="mm-board-refresh" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i></button>
      </div>
    </div>

    <p v-if="error" class="ss-note danger" data-test="mm-board-error"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <!-- 总览：上层 4 个核心经营指标 + 下层 5 个执行流转计数，合在一个干净发丝容器内 -->
    <section class="mm-board__card">
      <div class="mm-board__kpis" data-test="mm-board-kpis">
        <div class="mm-board__hero">
          <div
            v-for="k in heroKpis"
            :key="k.key"
            class="mm-board__kpi hero"
            :class="[k.tone, { click: !!k.status }]"
            :data-test="`mm-board-kpi-${k.key}`"
            @click="k.status && jumpStatus(k.status)"
          >
            <span class="mm-board__kpi-top">
              <span class="mm-board__kpi-label">{{ k.label }}</span>
              <i :class="k.icon" aria-hidden="true"></i>
            </span>
            <strong class="mm-board__kpi-value">{{ k.value }}</strong>
            <span v-if="k.pct !== undefined" class="mm-board__kpi-bar"><b :style="{ width: `${k.pct}%` }"></b></span>
            <small v-else class="mm-board__kpi-sub">{{ k.sub }}</small>
          </div>
        </div>
        <div class="mm-board__pipe">
          <div
            v-for="k in pipeKpis"
            :key="k.key"
            class="mm-board__kpi sub"
            :class="[k.tone, { click: !!k.status }]"
            :data-test="`mm-board-kpi-${k.key}`"
            @click="k.status && jumpStatus(k.status)"
          >
            <span class="mm-board__kpi-label"><i class="mm-board__dot" :class="k.dot" aria-hidden="true"></i>{{ k.label }}</span>
            <strong class="mm-board__kpi-value">{{ k.value }}</strong>
          </div>
        </div>
      </div>
    </section>

    <!-- 核心可视化图表区（任务状态环形图 · 到期与逾期柱状图 · 部门对比堆叠图 · 风险/负载/项目焦点） -->
    <BoardCharts
      v-if="board"
      :board="board"
      :count-mode="countMode"
      :selected-dept="selectedDept"
      :project-id="projectId"
      @filter-status="jumpStatus"
      @select-dept="toggleDept"
      @select-project="projectId = $event"
      @open-task="emit('open-task', $event)"
    />

    <!-- 部门维度 -->
    <section class="mm-board__card" data-test="mm-board-depts">
      <div class="mm-board__secthead">
        <h3>{{ $t('部门进展') }}</h3>
        <small>{{ $t('点某个部门，下面的任务只看这个部门') }}</small>
        <span class="grow"></span>
        <div class="mm-seg" role="tablist" :aria-label="$t('部门统计口径')">
          <button type="button" role="tab" :aria-selected="countMode === 'rollup'" :class="{ on: countMode === 'rollup' }" data-test="mm-board-mode-rollup" @click="countMode = 'rollup'">{{ $t('含下级部门') }}</button>
          <button type="button" role="tab" :aria-selected="countMode === 'own'" :class="{ on: countMode === 'own' }" data-test="mm-board-mode-own" @click="countMode = 'own'">{{ $t('仅本部门') }}</button>
        </div>
      </div>
      <div class="mm-board__scroll">
        <table class="mm-board__table">
          <thead>
            <tr>
              <th>{{ $t('部门') }}</th>
              <th>{{ $t('部门负责人') }}</th>
              <th class="num">{{ $t('任务') }}</th>
              <th class="num">{{ $t('进行中') }}</th>
              <th class="num">{{ $t('待审批') }}</th>
              <th class="num">{{ $t('已完成') }}</th>
              <th class="num">{{ $t('逾期') }}</th>
              <th>{{ $t('完成率') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!board?.depts.length"><td colspan="8" class="mm-board__empty">{{ loading && !board ? $t('加载中…') : $t('没有部门数据') }}</td></tr>
            <tr
              v-for="r in board?.depts ?? []"
              :key="r.deptId"
              class="mm-board__row"
              :class="{ on: selectedDept === r.deptId }"
              tabindex="0"
              :aria-selected="selectedDept === r.deptId"
              :data-test="`mm-board-dept-${r.deptId}`"
              @click="toggleDept(r.deptId)"
              @keydown.enter.prevent="toggleDept(r.deptId)"
              @keydown.space.prevent="toggleDept(r.deptId)"
            >
              <td>
                <span class="mm-board__dname" :style="{ paddingInlineStart: `${r.level * 18}px` }" :data-level="r.level">
                  <i :class="r.level ? 'ri-corner-down-right-line' : 'ri-building-line'" aria-hidden="true"></i>{{ r.name }}
                </span>
              </td>
              <td class="mm-board__leaders">{{ r.leaderNames.length ? r.leaderNames.join(sep) : '—' }}</td>
              <td class="num" data-col="total">{{ c(r).total }}</td>
              <td class="num" data-col="inProgress">{{ c(r).inProgress }}</td>
              <td class="num" :class="{ warn: c(r).pendingApproval }" data-col="pendingApproval">{{ c(r).pendingApproval }}</td>
              <td class="num" data-col="done">{{ c(r).done }}</td>
              <td class="num" :class="{ bad: c(r).overdue }" data-col="overdue">{{ c(r).overdue }}</td>
              <td>
                <span class="mm-board__rate">
                  <i class="mm-bar"><b :style="{ width: `${c(r).completionRate}%` }"></b></i>
                  <em data-col="completionRate">{{ c(r).completionRate }}%</em>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 任务维度 -->
    <section ref="tasksEl" class="mm-board__card" data-test="mm-board-tasks">
      <div class="mm-board__secthead">
        <h3>{{ $t('任务进展') }}</h3>
        <button v-if="selectedRow" type="button" class="mm-board__deptchip" data-test="mm-board-dept-clear" :title="$t('取消部门筛选')" @click="selectedDept = ''">
          {{ selectedRow.name }}<i class="ri-close-line" aria-hidden="true"></i>
        </button>
        <span class="grow"></span>
        <div class="mm-seg" role="tablist" :aria-label="$t('任务状态')">
          <button
            v-for="s in STATUS_TABS"
            :key="s.key"
            type="button"
            role="tab"
            :aria-selected="status === s.key"
            :class="{ on: status === s.key }"
            :data-test="`mm-board-status-${s.key}`"
            @click="status = s.key"
          >{{ s.label }} <small>{{ statusCount(s.key) }}</small></button>
        </div>
      </div>
      <TaskTable
        :tasks="shownTasks"
        show-project
        actions
        :empty-text="loading && !board ? $t('加载中…') : $t('没有符合条件的任务')"
        @select="(t) => emit('open-task', t.id)"
        @view="(t) => emit('open-task', t.id)"
        @act="onRowAct"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * 看板页签（需求 3「老板看板」，2026-12-08）：总览、部门维度、任务维度。
 * 管理员和「管理层」看全公司；部门负责人只看自己负责的部门及其所有下级部门（范围由主进程 board.get 定，这里只显示）。
 * 部门表默认显示「含下级部门」的合计，可切「仅本部门」；点某个部门，任务维度只看这个部门（含下级时连下级一起）。
 * 任务行点开：发 open-task 事件交给外层打开任务详情。
 * 2.2.0：总览下面加「问看板」（AI 只回答；2.5.0 收进右侧会议助手，看板报项目筛选、登记「点部门」）；筛选存在 mmViewState，点进任务再返回时还在。
 * 2.3.0：「问看板」默认收起成右下角的圆形按钮，点了向上拉起会话框（不再占看板版面）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { MM_BOARD_OTHER_DEPT, type MmBoard, type MmBoardCounts, type MmBoardDeptRow } from '../../../shared/meetingMgmt/board';
import { t as i18nT } from '../../i18n';
import TaskTable, { type TaskRowAct } from './TaskTable.vue';
import FilterMenu from './FilterMenu.vue';
import { assistBus, useAssistFocus } from './assistBus';
import BoardCharts from './BoardCharts.vue';
import { orgScopeLabels } from './meetingUi';
import { errorMessage, mm, mmViewState, onMmEvent, openLink } from './shared';
import { useNotificationStore } from '../../stores/notification';
import '../service-settlement/styles.css';

type StatusKey = 'all' | 'overdue' | 'pending' | 'in_progress' | 'done';
const STATUS_TABS: Array<{ key: StatusKey; label: string }> = [
  { key: 'all', label: i18nT('全部') },
  { key: 'overdue', label: i18nT('逾期') },
  { key: 'pending', label: i18nT('待审批') },
  { key: 'in_progress', label: i18nT('进行中') },
  { key: 'done', label: i18nT('已完成') },
];

const emit = defineEmits<{ (e: 'open-task', id: string): void }>();

const board = ref<MmBoard | null>(null);
const loading = ref(false);
const error = ref('');
// 筛选放在 mmViewState（2.2.0）：从看板点进任务再「返回」，项目 / 口径 / 部门 / 状态都还在
const projectId = mmViewState<string>('board.projectId', () => '');
const countMode = mmViewState<'rollup' | 'own'>('board.countMode', () => 'rollup');
const selectedDept = mmViewState<string>('board.dept', () => '');
const status = mmViewState<StatusKey>('board.status', () => 'all');
const tasksEl = ref<HTMLElement | null>(null);
const sep = i18nT('、');

const scopeText = computed(() => {
  const s = board.value?.scope;
  if (!s) return '';
  // 组织数据范围收紧过（2.7.0）：照实写「只统计你能看的」，不写成全公司 / 你负责的部门
  if (s.orgScope?.length) {
    const limited = i18nT('只统计你能看的数据（{scopes}）', { scopes: orgScopeLabels(s.orgScope) });
    return s.all ? limited : i18nT('部门：{names} · {limited}', { names: s.deptNames.join(sep), limited });
  }
  return s.all ? i18nT('全公司') : i18nT('你负责的部门：{names}', { names: s.deptNames.join(sep) });
});
const projectOptions = computed(() => board.value?.projects ?? []);

function c(r: MmBoardDeptRow): MmBoardCounts {
  return countMode.value === 'own' ? r.own : r.rollup;
}

const heroKpis = computed(() => {
  const o = board.value?.overview;
  const v = (n: number | undefined) => (o ? String(n ?? 0) : '—');
  const activeCount = o ? Math.max(0, o.total - o.done) : 0;
  const overduePct = o && o.total ? Math.round((o.overdue / o.total) * 100) : 0;
  return [
    { key: 'total', label: i18nT('任务总数'), value: v(o?.total), tone: '', icon: 'ri-stack-line', sub: o ? i18nT('进行中与待办共 {n} 项', { n: activeCount }) : '—', status: 'all' as StatusKey },
    { key: 'completionRate', label: i18nT('完成率'), value: o ? `${o.completionRate}%` : '—', tone: 'ok', icon: 'ri-checkbox-circle-line', pct: o ? o.completionRate : 0, status: 'done' as StatusKey },
    { key: 'avgPercent', label: i18nT('平均完成度'), value: o ? `${o.avgPercent}%` : '—', tone: 'brand', icon: 'ri-speed-up-line', pct: o ? o.avgPercent : 0 },
    { key: 'overdue', label: i18nT('逾期'), value: v(o?.overdue), tone: o?.overdue ? 'bad' : '', icon: 'ri-alarm-warning-line', sub: o?.overdue ? i18nT('占全部任务 {p}%，点击查看', { p: overduePct }) : i18nT('全部按期推进'), status: o?.overdue ? ('overdue' as StatusKey) : undefined },
  ];
});

const pipeKpis = computed(() => {
  const o = board.value?.overview;
  const v = (n: number | undefined) => (o ? String(n ?? 0) : '—');
  return [
    { key: 'toAccept', label: i18nT('待接收'), value: v(o?.toAccept), tone: o?.toAccept ? 'warn' : '', dot: 'warn' },
    { key: 'notStarted', label: i18nT('未开始'), value: v(o?.notStarted), tone: '', dot: 'muted' },
    { key: 'inProgress', label: i18nT('进行中'), value: v(o?.inProgress), tone: 'brand', dot: 'brand', status: 'in_progress' as StatusKey },
    { key: 'pendingApproval', label: i18nT('待审批'), value: v(o?.pendingApproval), tone: o?.pendingApproval ? 'warn' : '', dot: 'warn', status: 'pending' as StatusKey },
    { key: 'done', label: i18nT('已完成'), value: v(o?.done), tone: 'ok', dot: 'ok', status: 'done' as StatusKey },
  ];
});

const selectedRow = computed(() => board.value?.depts.find((r) => r.deptId === selectedDept.value) ?? null);
/** 部门筛选后的任务（含下级时按这一行合计包含的部门；仅本部门时只看这一个） */
const deptTasks = computed<MmTaskView[]>(() => {
  const all = board.value?.tasks ?? [];
  const row = selectedRow.value;
  if (!row) return all;
  // 「其他部门」那一行没有上下级，两种口径都按它收的那些部门 id
  const ids = new Set(countMode.value === 'own' && row.deptId !== MM_BOARD_OTHER_DEPT ? [row.deptId] : row.deptIds);
  return all.filter((t) => ids.has(t.deptId));
});
const pendingIds = computed(() => new Set(board.value?.pendingApprovalIds ?? []));
function matchStatus(t: MmTaskView, key: StatusKey): boolean {
  if (key === 'all') return true;
  if (key === 'overdue') return t.overdue;
  if (key === 'pending') return pendingIds.value.has(t.id);
  // 验收中（2.16.0）算在「进行中」里，和上面的计数一致
  if (key === 'in_progress') return t.status === 'in_progress' || t.status === 'accepting';
  return t.status === key;
}
function statusCount(key: StatusKey): number {
  return deptTasks.value.filter((t) => matchStatus(t, key)).length;
}
const shownTasks = computed(() => deptTasks.value.filter((t) => matchStatus(t, status.value)));

function toggleDept(id: string): void {
  selectedDept.value = selectedDept.value === id ? '' : id;
}
function jumpStatus(key: StatusKey): void {
  status.value = key;
  void nextTick(() => tasksEl.value?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
}
/** 「问看板」答案里点了某个部门：和点部门表那一行一样筛任务（不是来回切换），并把任务表露出来 */
function pickDept(id: string): void {
  if (!board.value?.depts.some((r) => r.deptId === id)) return;
  selectedDept.value = id;
  void nextTick(() => tasksEl.value?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
}

let reqSeq = 0;
async function load(): Promise<void> {
  const my = ++reqSeq;
  loading.value = true;
  try {
    const b = await mm<MmBoard>('board.get', { projectId: projectId.value });
    if (my !== reqSeq) return;
    board.value = b;
    error.value = '';
    // 选中的部门这次不在范围里了：清掉，不留看不见的筛选
    if (selectedDept.value && !b.depts.some((r) => r.deptId === selectedDept.value)) selectedDept.value = '';
  } catch (e) {
    if (my === reqSeq) error.value = errorMessage(e);
  } finally {
    if (my === reqSeq) loading.value = false;
  }
}

watch(projectId, () => { void load(); });
// 会议助手（2.5.0）：问全部时按看板的项目筛选算；答案里点部门 → 看板筛到这个部门
useAssistFocus(() => {
  const name = projectId.value ? projectOptions.value.find((o) => o.id === projectId.value)?.label : '';
  return { boardProjectId: projectId.value || undefined, label: name ? i18nT('看板 · {p}', { p: name }) : i18nT('看板 · 全部项目') };
});
assistBus.pickDept = pickDept;
onBeforeUnmount(() => { if (assistBus.pickDept === pickDept) assistBus.pickDept = null; });

let off: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
onMounted(() => {
  void load();
  // 数据变了（任务 / 项目 / 组织）：稍等一下再刷新，连着来的几次只刷一次
  off = onMmEvent((ev) => {
    if (ev.type !== 'changed' || !['all', 'org', 'project', 'task', 'meeting'].includes(ev.scope)) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; void load(); }, 400);
  });
});
onBeforeUnmount(() => {
  off?.();
  if (timer) clearTimeout(timer);
});

/** 「⋯」菜单里的动作（2.1.1）：接收任务就地办；其余跳到任务页打开详情并展开对应表单 */
const notif = useNotificationStore();
async function onRowAct(t: MmTaskView, kind: TaskRowAct): Promise<void> {
  if (kind !== 'accept') {
    openLink({ kind: 'task', id: t.id }, kind);
    return;
  }
  try {
    await mm('task.accept', { id: t.id });
    notif.success(i18nT('已接收任务'));
  } catch (e) {
    notif.error(errorMessage(e));
  }
  await load();
}

defineExpose({ load });
</script>

<style scoped>
.mm-board { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; min-width: 0; }
.mm-board__sticky {
  position: sticky;
  top: var(--mm-head-h, 0px);
  z-index: 12;
  display: grid;
  gap: 10px;
  margin: -20px -28px 0;
  padding: 20px 28px 10px;
  background: color-mix(in srgb, var(--color-bg-primary, var(--color-bg, #f6f7f8)) 94%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.mm-pagehead { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.mm-pagehead h2 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
.mm-pagehead p { margin: 0; color: var(--color-text-muted); font-size: 13px; }
/* 去掉大框套表格/套指标：标题落在画布上，仅表格/指标带本身为唯一一层容器 */
.mm-board__card { display: grid; gap: 10px; min-width: 0; }
.mm-board__bar, .mm-board__secthead { display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap; min-width: 0; }
.grow { flex: 1; }
.mm-board__scope { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: var(--radius-3); background: color-mix(in srgb, var(--color-bg-hover) 72%, transparent); color: var(--color-text-secondary); font-size: 12.5px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__secthead h3 { margin: 0; font-size: 15.5px; font-weight: 700; letter-spacing: -.015em; }
.mm-board__secthead small { color: var(--color-text-muted); font-size: 12.5px; }

/* 总览指标带：上层 4 个核心经营 KPI（带进度条与风险强调）+ 下层 5 个流转状态计数 */
.mm-board__kpis {
  display: grid;
  border: 1px solid var(--mm-line, var(--color-border));
  border-radius: var(--radius-5);
  background: var(--color-bg-card);
  box-shadow: var(--mm-shadow-card);
  overflow: hidden;
}
.mm-board__hero {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.mm-board__pipe {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  background: color-mix(in srgb, var(--color-bg-hover) 32%, var(--color-bg-card));
}
@media (max-width: 860px) {
  .mm-board__hero { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mm-board__pipe { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
.mm-board__kpi {
  display: grid;
  gap: 5px;
  padding: 15px 18px;
  min-width: 0;
  border-inline-end: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  margin-bottom: -1px;
  margin-inline-end: -1px;
  transition: background-color var(--mm-t-fast) ease;
}
.mm-board__kpi.sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 18px;
}
.mm-board__kpi.click { cursor: pointer; }
.mm-board__kpi:hover { background: color-mix(in srgb, var(--color-text-primary) 2.5%, transparent); }
.mm-board__kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; color: var(--color-text-muted); }
.mm-board__kpi-top i { font-size: 15px; opacity: .65; }
.mm-board__kpi-label { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: var(--color-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__kpi.hero .mm-board__kpi-value { font-size: 26px; font-weight: 750; letter-spacing: -.025em; line-height: 1.15; font-variant-numeric: tabular-nums; color: var(--color-text-primary); }
.mm-board__kpi.sub .mm-board__kpi-value { font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--color-text-primary); }
.mm-board__kpi-sub { font-size: 11.5px; color: var(--color-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__kpi-bar { display: block; height: 4px; border-radius: 2px; background: color-mix(in srgb, var(--color-bg-hover) 95%, transparent); overflow: hidden; margin-top: 2px; }
.mm-board__kpi-bar b { display: block; height: 100%; border-radius: 2px; background: var(--color-brand); transition: width 320ms var(--mm-ease-out); }
.mm-board__kpi.ok .mm-board__kpi-bar b { background: var(--color-success); }
.mm-board__kpi.ok .mm-board__kpi-value, .mm-board__kpi.ok .mm-board__kpi-top i { color: var(--color-success); }
.mm-board__kpi.brand .mm-board__kpi-value, .mm-board__kpi.brand .mm-board__kpi-top i { color: var(--color-brand); }
.mm-board__kpi.warn .mm-board__kpi-value { color: var(--color-warning); }
.mm-board__kpi.hero.bad { background: color-mix(in srgb, var(--color-danger) 5.5%, var(--color-bg-card)); }
.mm-board__kpi.hero.bad .mm-board__kpi-value, .mm-board__kpi.hero.bad .mm-board__kpi-top i { color: var(--color-danger); }
.mm-board__kpi.hero.bad .mm-board__kpi-sub { color: color-mix(in srgb, var(--color-danger) 85%, var(--color-text-muted)); }
.mm-board__dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--color-text-muted); }
.mm-board__dot.ok { background: var(--color-success); }
.mm-board__dot.brand { background: var(--color-brand); }
.mm-board__dot.warn { background: var(--color-warning); }
.mm-board__dot.muted { background: color-mix(in srgb, var(--color-text-muted) 55%, var(--color-border)); }

.mm-board__scroll { overflow-x: auto; min-width: 0; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); }
.mm-board__card :deep(.mm-ttable) { border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); overflow: hidden; }
.mm-board__table { width: 100%; min-width: 720px; border-collapse: collapse; font-size: 13px; }
.mm-board__table th { height: 38px; padding: 0 12px; text-align: start; font-weight: 500; font-size: 12px; color: var(--color-text-muted); background: color-mix(in srgb, var(--color-bg-hover) 55%, var(--color-bg-card)); border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); white-space: nowrap; }
.mm-board__table th:first-child { border-start-start-radius: var(--radius-3); }
.mm-board__table th:last-child { border-start-end-radius: var(--radius-3); }
.mm-board__table td { padding: 10px 12px; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); white-space: nowrap; }
.mm-board__table tbody tr:last-child td { border-bottom: none; }
.mm-board__table .num { text-align: end; font-variant-numeric: tabular-nums; }
.mm-board__table td.warn { color: var(--color-warning); font-weight: 600; }
.mm-board__table td.bad { color: var(--color-danger); font-weight: 600; }
.mm-board__row { cursor: pointer; transition: background-color var(--mm-t-fast) ease; }
.mm-board__row:hover { background: color-mix(in srgb, var(--color-bg-hover) 68%, transparent); }
.mm-board__row.on { background: color-mix(in srgb, var(--color-brand) 9%, transparent); }
.mm-board__row:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-board__dname { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }
.mm-board__dname i { color: var(--color-text-muted); font-weight: 400; }
.mm-board__leaders { color: var(--color-text-secondary); max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
.mm-board__rate { display: flex; align-items: center; gap: 10px; min-width: 140px; }
.mm-board__rate em { font-style: normal; color: var(--color-text-muted); font-size: 12px; font-variant-numeric: tabular-nums; min-width: 38px; }
.mm-bar { flex: 1; max-width: 120px; height: 5px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-board__empty { text-align: center; color: var(--color-text-muted); padding: 28px 12px; }

.mm-board__deptchip {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 7px 3px 10px;
  border: 1px solid color-mix(in srgb, var(--color-brand) 42%, transparent); border-radius: var(--radius-pill);
  background: var(--color-brand-subtle); color: var(--color-brand); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease;
}
.mm-board__deptchip:hover { background: color-mix(in srgb, var(--color-brand) 16%, transparent); }
.mm-board__deptchip:active { transform: scale(0.97); }
.mm-seg { display: inline-flex; padding: 3px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); flex-wrap: wrap; }
.mm-seg button {
  height: 28px; padding: 0 11px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary);
  font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-seg button:hover:not(.on) { color: var(--color-text-primary); }
.mm-seg button small { font-size: 11px; opacity: .78; font-variant-numeric: tabular-nums; margin-inline-start: 2px; }
.mm-seg button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }
.mm-seg button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-icon-btn {
  width: 34px; height: 34px; border-radius: var(--radius-3); border: 1px solid var(--mm-line, var(--color-border));
  background: var(--color-bg-card); color: var(--color-text-secondary); cursor: pointer; display: grid; place-items: center;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease;
}
.mm-icon-btn:hover:not(:disabled) { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); }
.spin { animation: mm-board-spin .85s linear infinite; }
@keyframes mm-board-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-board__deptchip:active { transform: none; }
  .spin { animation: none; }
}
</style>
