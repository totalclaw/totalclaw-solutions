<template>
  <div class="mm-board" data-test="mm-board-tab">
    <header class="mm-pagehead">
      <h2>{{ $t('看板') }}</h2>
      <p>{{ $t('按部门和任务看整体进展') }}</p>
    </header>

    <p v-if="error" class="ss-note danger" data-test="mm-board-error"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <section class="mm-board__card">
      <div class="mm-board__bar">
        <span class="mm-board__scope" data-test="mm-board-scope"><i class="ri-eye-line" aria-hidden="true"></i>{{ scopeText }}</span>
        <FilterMenu v-model="projectId" :label="$t('项目')" :options="projectOptions" data-test="mm-board-project" />
        <span class="grow"></span>
        <button type="button" class="mm-icon-btn" :disabled="loading" :aria-label="$t('刷新')" :title="$t('刷新')" data-test="mm-board-refresh" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i></button>
      </div>

      <!-- 总览 -->
      <div class="mm-board__kpis" data-test="mm-board-kpis">
        <div v-for="k in kpis" :key="k.key" class="mm-board__kpi" :class="k.tone" :data-test="`mm-board-kpi-${k.key}`">
          <span class="mm-board__kpi-label">{{ k.label }}</span>
          <strong class="mm-board__kpi-value">{{ k.value }}</strong>
        </div>
      </div>
    </section>

    <!-- 问看板（2.2.0 智能体助手）：只回答，不改数据；范围同看板 -->
    <BoardAsk :project-id="projectId" :tasks="board?.tasks ?? []" :depts="board?.depts ?? []" @dept="pickDept" />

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
 * 2.2.0：总览下面加「问看板」（BoardAsk，AI 只回答）；筛选存在 mmViewState，点进任务再返回时还在。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { MM_BOARD_OTHER_DEPT, type MmBoard, type MmBoardCounts, type MmBoardDeptRow } from '../../../shared/meetingMgmt/board';
import { t as i18nT } from '../../i18n';
import TaskTable, { type TaskRowAct } from './TaskTable.vue';
import FilterMenu from './FilterMenu.vue';
import BoardAsk from './BoardAsk.vue';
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
  return s.all ? i18nT('全公司') : i18nT('你负责的部门：{names}', { names: s.deptNames.join(sep) });
});
const projectOptions = computed(() => board.value?.projects ?? []);

function c(r: MmBoardDeptRow): MmBoardCounts {
  return countMode.value === 'own' ? r.own : r.rollup;
}

const kpis = computed(() => {
  const o = board.value?.overview;
  const v = (n: number | undefined) => (o ? String(n ?? 0) : '—');
  return [
    { key: 'total', label: i18nT('任务总数'), value: v(o?.total), tone: '' },
    { key: 'completionRate', label: i18nT('完成率'), value: o ? `${o.completionRate}%` : '—', tone: 'ok' },
    { key: 'avgPercent', label: i18nT('平均完成度'), value: o ? `${o.avgPercent}%` : '—', tone: '' },
    { key: 'toAccept', label: i18nT('待接收'), value: v(o?.toAccept), tone: '' },
    { key: 'notStarted', label: i18nT('未开始'), value: v(o?.notStarted), tone: '' },
    { key: 'inProgress', label: i18nT('进行中'), value: v(o?.inProgress), tone: 'brand' },
    { key: 'pendingApproval', label: i18nT('待审批'), value: v(o?.pendingApproval), tone: o?.pendingApproval ? 'warn' : '' },
    { key: 'done', label: i18nT('已完成'), value: v(o?.done), tone: '' },
    { key: 'overdue', label: i18nT('逾期'), value: v(o?.overdue), tone: o?.overdue ? 'bad' : '' },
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
  return t.status === key;
}
function statusCount(key: StatusKey): number {
  return deptTasks.value.filter((t) => matchStatus(t, key)).length;
}
const shownTasks = computed(() => deptTasks.value.filter((t) => matchStatus(t, status.value)));

function toggleDept(id: string): void {
  selectedDept.value = selectedDept.value === id ? '' : id;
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
.mm-board { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; min-width: 0; }
.mm-pagehead { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.mm-pagehead h2 { margin: 0; font-size: 22px; font-weight: 700; }
.mm-pagehead p { margin: 0; color: var(--color-text-secondary); font-size: 13px; }
.mm-board__card { display: grid; gap: 14px; min-width: 0; padding: 18px; border: 1px solid var(--color-border); border-radius: var(--radius-6); background: var(--color-bg-card); }
.mm-board__bar, .mm-board__secthead { display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap; min-width: 0; }
.grow { flex: 1; }
.mm-board__scope { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: var(--radius-pill); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__secthead h3 { margin: 0; font-size: 15px; font-weight: 700; }
.mm-board__secthead small { color: var(--color-text-secondary); font-size: 12.5px; }

/* 9 个指标：常见宽度下一行放下（不把「逾期」单独挤到第二行），窄了再均匀换行 */
.mm-board__kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(104px, 1fr)); gap: 10px; }
.mm-board__kpi { display: grid; gap: 6px; padding: 12px 14px; border-radius: var(--radius-4); background: var(--color-bg-hover); min-width: 0; }
.mm-board__kpi-label { font-size: 12.5px; color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__kpi-value { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--color-text-primary); }
.mm-board__kpi.brand .mm-board__kpi-value { color: var(--color-brand); }
.mm-board__kpi.ok .mm-board__kpi-value { color: var(--color-success); }
.mm-board__kpi.warn { background: color-mix(in srgb, var(--color-warning) 12%, transparent); }
.mm-board__kpi.warn .mm-board__kpi-value { color: var(--color-warning); }
.mm-board__kpi.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); }
.mm-board__kpi.bad .mm-board__kpi-value { color: var(--color-danger); }

.mm-board__scroll { overflow-x: auto; min-width: 0; }
.mm-board__table { width: 100%; min-width: 720px; border-collapse: collapse; font-size: 13px; }
.mm-board__table th { height: 40px; padding: 0 12px; text-align: start; font-weight: 500; font-size: 12.5px; color: var(--color-text-secondary); background: var(--color-bg-hover); white-space: nowrap; }
.mm-board__table th:first-child { border-start-start-radius: var(--radius-3); }
.mm-board__table th:last-child { border-start-end-radius: var(--radius-3); }
.mm-board__table td { padding: 10px 12px; border-bottom: 1px solid var(--color-border-subtle); white-space: nowrap; }
.mm-board__table .num { text-align: end; font-variant-numeric: tabular-nums; }
.mm-board__table td.warn { color: var(--color-warning); font-weight: 700; }
.mm-board__table td.bad { color: var(--color-danger); font-weight: 700; }
.mm-board__row { cursor: pointer; transition: background-color .12s; }
.mm-board__row:hover { background: var(--color-bg-hover); }
.mm-board__row.on { background: var(--color-brand-subtle); }
.mm-board__row:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-board__dname { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }
.mm-board__dname i { color: var(--color-text-secondary); font-weight: 400; }
.mm-board__leaders { color: var(--color-text-secondary); max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
.mm-board__rate { display: flex; align-items: center; gap: 10px; min-width: 140px; }
.mm-board__rate em { font-style: normal; color: var(--color-text-secondary); font-size: 12.5px; font-variant-numeric: tabular-nums; min-width: 38px; }
.mm-bar { flex: 1; max-width: 120px; height: 6px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-board__empty { text-align: center; color: var(--color-text-secondary); padding: 24px 12px; }

.mm-board__deptchip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 6px 3px 10px; border: 1px solid var(--color-brand); border-radius: var(--radius-pill); background: var(--color-brand-subtle); color: var(--color-brand); font: inherit; font-size: 12.5px; cursor: pointer; }
.mm-seg { display: inline-flex; padding: 3px; border-radius: var(--radius-4); background: var(--color-bg-hover); flex-wrap: wrap; }
.mm-seg button { height: 30px; padding: 0 12px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; }
.mm-seg button small { font-size: 11.5px; opacity: .8; font-variant-numeric: tabular-nums; }
.mm-seg button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 700; box-shadow: var(--shadow-sm); }
.mm-seg button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-icon-btn { width: 34px; height: 34px; border-radius: var(--radius-3); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-secondary); cursor: pointer; display: grid; place-items: center; }
.mm-icon-btn:hover:not(:disabled) { color: var(--color-brand); border-color: var(--color-brand); }
.spin { animation: mm-board-spin 1s linear infinite; }
@keyframes mm-board-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
