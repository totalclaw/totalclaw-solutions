<template>
  <div class="mm-tasks" data-test="mm-tasks-tab">
    <header class="mm-pagehead mm-tasks__head">
      <div>
        <h2>{{ $t('任务') }}</h2>
        <p>{{ $t('会议决议拆出的任务和直接新建的任务，在这里接收、跟进、处理异议') }}</p>
      </div>
      <button type="button" class="ss-btn primary" data-test="mm-task-create" @click="createOpen = true"><i class="ri-add-line" aria-hidden="true"></i>{{ $t('新建任务') }}</button>
    </header>

    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <section class="mm-tasks__card">
      <div class="mm-tasks__main">
        <!--
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 执行人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        -->
        <div class="mm-tasks__bar" data-test="mm-tasks-filters">
          <div class="mm-seg" role="tablist" :aria-label="$t('任务视图')">
            <button v-for="v in VIEWS" :key="v.key" type="button" role="tab" :aria-selected="view === v.key" :class="{ on: view === v.key }" :title="v.hint" :data-test="`mm-tasks-view-${v.key}`" @click="view = v.key">{{ v.title }}</button>
          </div>
          <FilterMenu v-model="filter.projectId" :label="$t('项目')" :options="options.projects" data-test="mm-tasks-project" />
          <FilterMenu v-model="filter.meetingId" :label="$t('会议')" :options="options.meetings" :disabled="!options.meetings.length" data-test="mm-tasks-meeting" />
          <FilterMenu v-model="filter.ownerId" :label="$t('派发人')" :options="options.owners" :disabled="!options.owners.length" :hint="$t('任务负责人（确认方案、把任务派发出去的人）')" data-test="mm-tasks-owner" />
          <button v-if="filterTouched" type="button" class="ss-link mm-tasks__reset" data-test="mm-tasks-reset" @click="resetFilter"><i class="ri-refresh-line" aria-hidden="true"></i>{{ $t('重置') }}</button>
          <span class="grow"></span>
          <button type="button" class="mm-icon-btn" :disabled="loading" :aria-label="$t('刷新')" :title="$t('刷新')" @click="reload"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i></button>
        </div>
        <p v-if="hiddenByDue" class="mm-tasks__hint" data-test="mm-tasks-due-hidden">
          <i class="ri-information-line" aria-hidden="true"></i>
          <span>{{ $t('另有 {n} 项任务的截止日期不在所选范围', { n: hiddenByDue }) }}</span>
          <button type="button" class="ss-link" data-test="mm-tasks-due-clear" @click="duePreset = 'any'">{{ $t('不限日期') }}</button>
        </p>

        <TaskTable
          :tasks="shown"
          :selected-id="selectedId"
          actions
          :empty-text="emptyText"
          @select="(t) => (selectedId = t.id)"
          @view="(t) => (selectedId = t.id)"
        >
          <template #head-title>
            <FilterMenu variant="head" :label="$t('任务')" :active="!!filter.name.trim()" :value="filter.name.trim()" data-test="mm-tasks-name-filter">
              <label class="mm-fm-pop__field">
                <i class="ri-search-line" aria-hidden="true"></i>
                <input v-model="filter.name" type="search" :placeholder="$t('任务名称（支持模糊匹配）')" :aria-label="$t('任务名称')" data-test="mm-tasks-name" />
              </label>
              <p class="mm-fm-pop__foot">
                <span>{{ $t('连续片段、空格分开的几个词、按顺序出现的字都能找到') }}</span>
                <button v-if="filter.name" type="button" class="ss-link" data-test="mm-tasks-name-clear" @click="filter.name = ''">{{ $t('清除') }}</button>
              </p>
            </FilterMenu>
          </template>
          <template #head-lead>
            <FilterMenu v-model="filter.deptLeadId" variant="head" :label="$t('部门负责人')" :options="options.leads" :hint="$t('部门负责人（接下任务、可以转给员工、审批员工交的进展）')" data-test="mm-tasks-lead" />
          </template>
          <template #head-assignee>
            <FilterMenu v-model="filter.assigneeId" variant="head" :label="$t('执行人')" :options="options.assignees" :hint="$t('执行人（实际干活、交进展的人；部门负责人没转给员工时就是他自己）')" data-test="mm-tasks-assignee" />
          </template>
          <template #head-due>
            <FilterMenu variant="head" :label="$t('截止')" :active="!!(filter.dueFrom || filter.dueTo)" :value="dueText" data-test="mm-tasks-due">
              <template #default="{ close }">
                <ul class="mm-fm-pop__list" role="listbox" :aria-label="$t('截止日期范围')">
                  <li v-for="o in DUE_PRESETS" :key="o.key">
                    <button type="button" role="option" class="mm-fm-pop__opt" :class="{ on: duePreset === o.key }" :aria-selected="duePreset === o.key" :data-test="`mm-tasks-due-preset-${o.key}`" @click="duePreset = o.key; close()">
                      <span>{{ o.label }}</span><i v-if="duePreset === o.key" class="ri-check-line" aria-hidden="true"></i>
                    </button>
                  </li>
                </ul>
                <div class="mm-fm-pop__sep" aria-hidden="true"></div>
                <span class="mm-fm-pop__cap">{{ duePreset === 'custom' ? $t('自定义（已选）') : $t('自定义') }}</span>
                <div class="mm-fm-pop__range" role="group" :aria-label="$t('截止日期范围')">
                  <input v-model="filter.dueFrom" type="date" :max="filter.dueTo || undefined" :aria-label="$t('开始日期')" data-test="mm-tasks-due-from" />
                  <span>{{ $t('至') }}</span>
                  <input v-model="filter.dueTo" type="date" :min="filter.dueFrom || undefined" :aria-label="$t('结束日期')" data-test="mm-tasks-due-to" />
                </div>
              </template>
            </FilterMenu>
          </template>
          <template #head-status>
            <FilterMenu v-model="filter.status" variant="head" :label="$t('状态')" :options="options.statuses" data-test="mm-tasks-status" />
          </template>
        </TaskTable>
      </div>
    </section>

    <TaskDetailDialog v-if="selectedId" :key="selectedId" :task-id="selectedId" :refresh-seq="detailSeq" @close="selectedId = ''" @changed="reload" @role="setRole" />
    <TaskCreateDialog v-if="createOpen" @close="createOpen = false" @created="onCreated" />
  </div>
</template>

<script setup lang="ts">
/**
 * 任务页签（原型 03-任务.png）：三种视图（我接收的 / 我分派的 / 全部任务，与手机端同名）；
 * 筛选（2026-12-02）：项目、会议、派发人（任务负责人）在顶部一行；任务名称（模糊匹配）、部门负责人、截止日期区间（默认不限）、状态在表头；
 * 两处是同一个筛选控件（FilterMenu）。表格不分组，按截止日期倒序平铺（2026-12-05）。
 * 表格末尾「操作 → 查看详情」和点整行都打开任务详情弹窗。
 * 首页待办 / 通知点进来：mmNav.link = { kind:'task', id } → 直接打开对应任务的详情弹窗（不受筛选影响）。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import TaskTable from './TaskTable.vue';
import FilterMenu from './FilterMenu.vue';
import TaskDetailDialog from './TaskDetailDialog.vue';
import TaskCreateDialog from './TaskCreateDialog.vue';
import { errorMessage, mm, mmNav, mmRole, onMmEvent } from './shared';
import { applyTaskFilter, dueRangeOf, MM_NO_PROJECT, taskFilterOptions, type TaskFilter } from './pagesLogic';
import '../service-settlement/styles.css';

type ViewKey = 'received' | 'all' | 'assigned';
// 叫法和顺序按需求文档（与手机端一致）：我接收的 = 部门负责人视角，我分派的 = 任务负责人视角
const VIEWS: Array<{ key: ViewKey; title: string; hint: string }> = [
  { key: 'received', title: i18nT('我接收的'), hint: i18nT('下发给我的部门、由我接收和执行的任务') },
  { key: 'assigned', title: i18nT('我分派的'), hint: i18nT('我作为任务负责人确认下发的任务') },
  { key: 'all', title: i18nT('全部任务'), hint: i18nT('我参与的项目里的全部任务') },
];
const EMPTY: Record<ViewKey, string> = {
  received: i18nT('没有下发给你的任务'),
  all: i18nT('你参与的项目里还没有任务'),
  assigned: i18nT('你还没有下发过任务'),
};

/**
 * 截止日期快捷范围：近 N 天 = 今天往前 N 天（含今天）；未来 N 天 = 今天往后。
 * 默认「不限」（2026-12-05 按用户要求）：原来默认「近 7 天」/「近 7 天起」，用户点进来常常一个任务都看不到、也看不懂这条件；
 * 现在默认全部显示、按截止日期倒序，要缩小范围再自己选。
 */
type DuePreset = 'last7' | 'last30' | 'next7' | 'next30' | 'any' | 'custom';
const DUE_PRESETS: Array<{ key: Exclude<DuePreset, 'custom'>; label: string; days: number }> = [
  { key: 'any', label: i18nT('不限'), days: 0 },
  { key: 'last7', label: i18nT('近 7 天'), days: 7 },
  { key: 'last30', label: i18nT('近 30 天'), days: 30 },
  { key: 'next7', label: i18nT('未来 7 天'), days: -7 },
  { key: 'next30', label: i18nT('未来 30 天'), days: -30 },
];
function presetRange(key: DuePreset): { dueFrom: string; dueTo: string } | null {
  const p = DUE_PRESETS.find((x) => x.key === key);
  if (!p) return null;
  if (p.key === 'any') return { dueFrom: '', dueTo: '' };
  return dueRangeOf(p.days);
}
function initialFilter(): TaskFilter {
  return { projectId: '', meetingId: '', name: '', assigneeId: '', deptLeadId: '', ownerId: '', status: '', ...presetRange('any')! };
}

const view = ref<ViewKey>('all');
const filter = reactive<TaskFilter>(initialFilter());
const tasks = ref<MmTaskView[]>([]);
const selectedId = ref('');
const detailSeq = ref(0);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');

const emit = defineEmits<{ (e: 'role', label: string): void }>();

const options = computed(() => ({ projects: projectOptions.value, ...taskFilterOptions(tasks.value, filter) }));
const projectOptions = computed(() => {
  const map = new Map<string, { id: string; label: string; count: number }>();
  for (const t of tasks.value) {
    // 没挂项目的任务归到「未挂项目」这一项（2.1.0）
    const id = t.projectId || MM_NO_PROJECT;
    const o = map.get(id) ?? { id, label: t.projectId ? (t.projectName || t.projectId) : i18nT('未挂项目'), count: 0 };
    o.count += 1;
    map.set(id, o);
  }
  return [...map.values()];
});
const createOpen = ref(false);
/** 新建好的任务：刷新列表并打开它 */
async function onCreated(t: MmTaskView): Promise<void> {
  createOpen.value = false;
  await reload();
  if (t?.id) selectedId.value = t.id;
}
const shown = computed(() => applyTaskFilter(tasks.value, filter));
/** 其它条件都满足、只被截止日期挡住的件数（别让人以为任务没了） */
const hiddenByDue = computed(() => {
  if (!filter.dueFrom && !filter.dueTo) return 0;
  return applyTaskFilter(tasks.value, filter, ['due']).length - shown.value.length;
});
const duePreset = computed<DuePreset>({
  get() {
    const hit = DUE_PRESETS.find((p) => { const r = presetRange(p.key)!; return r.dueFrom === filter.dueFrom && r.dueTo === filter.dueTo; });
    return hit ? hit.key : 'custom';
  },
  set(key) {
    const r = presetRange(key);
    if (r) Object.assign(filter, r);
  },
});
/** 表头「截止」旁显示的当前范围：快捷范围用它的名字，自定义写成起止日期（今年的省掉年份） */
const dueText = computed(() => {
  const p = DUE_PRESETS.find((x) => x.key === duePreset.value);
  if (p) return p.label;
  const year = `${new Date().getFullYear()}-`;
  const short = (d: string) => (d.startsWith(year) ? d.slice(year.length) : d);
  return `${filter.dueFrom ? short(filter.dueFrom) : '…'} ~ ${filter.dueTo ? short(filter.dueTo) : '…'}`;
});
const filterTouched = computed(() => JSON.stringify(filter) !== JSON.stringify(initialFilter()));
const emptyText = computed(() => {
  if (loading.value && !loaded.value) return i18nT('加载中…');
  if (!tasks.value.length) return EMPTY[view.value];
  return i18nT('没有符合筛选条件的任务');
});
function resetFilter(): void {
  Object.assign(filter, initialFilter());
}
// 换了项目 / 会议 / 视图后，原来选的会议、负责人、派发人不在新范围里了就清掉（不留看不见的条件）
watch(options, (o) => {
  if (filter.projectId && !o.projects.some((x) => x.id === filter.projectId)) filter.projectId = '';
  if (filter.meetingId && !o.meetings.some((x) => x.id === filter.meetingId)) filter.meetingId = '';
  if (filter.assigneeId && !o.assignees.some((x) => x.id === filter.assigneeId)) filter.assigneeId = '';
  if (filter.deptLeadId && !o.leads.some((x) => x.id === filter.deptLeadId)) filter.deptLeadId = '';
  if (filter.ownerId && !o.owners.some((x) => x.id === filter.ownerId)) filter.ownerId = '';
  if (filter.status && !o.statuses.some((x) => x.id === filter.status)) filter.status = '';
});

let reqSeq = 0;
async function loadTasks(): Promise<void> {
  const my = ++reqSeq;
  loading.value = true;
  try {
    const list = await mm<MmTaskView[]>('task.list', { view: view.value });
    if (my !== reqSeq) return;
    tasks.value = Array.isArray(list) ? list : [];
    loaded.value = true;
    error.value = '';
  } catch (e) {
    if (my === reqSeq) error.value = errorMessage(e);
  } finally {
    if (my === reqSeq) loading.value = false;
  }
}

async function reload(): Promise<void> {
  detailSeq.value += 1;
  await loadTasks();
}

watch(view, () => { void loadTasks(); });

/** 顶部身份胶囊：打开任务时显示我在这个任务上的角色，关掉恢复默认 */
function setRole(label: string): void {
  mmRole.value = label;
  emit('role', label);
}
watch(selectedId, (id) => { if (!id) setRole(''); });

/** 首页 / 通知 → 直接打开某个任务的详情弹窗（弹窗按 id 取数，不受当前视图和筛选影响） */
function handleNav(): void {
  const nav = mmNav.value;
  if (nav.tab !== 'tasks' || nav.link?.kind !== 'task') return;
  selectedId.value = nav.link.id;
}
watch(() => mmNav.value.seq, handleNav);

let timer: ReturnType<typeof setTimeout> | null = null;
let off: (() => void) | null = null;
let lastReloadAt = 0;
/** 数据变了：合并短时间内的多次触发（自己订阅的事件 + 外壳调 refresh）只拉一次 */
function scheduleReload(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = null; lastReloadAt = Date.now(); void reload(); }, 250);
}
/** 外壳在数据变化 / 切换身份后调用 */
function refresh(): void {
  if (timer || Date.now() - lastReloadAt < 800) return;
  scheduleReload();
}
defineExpose({ refresh });

let disposed = false;
onMounted(async () => {
  handleNav();
  lastReloadAt = Date.now();
  await reload();
  if (disposed) return;
  off = onMmEvent((ev) => {
    if (ev.type !== 'changed' || !['all', 'task', 'meeting', 'project', 'org'].includes(ev.scope)) return;
    scheduleReload();
  });
});
onBeforeUnmount(() => {
  disposed = true;
  off?.();
  off = null;
  if (timer) clearTimeout(timer);
  mmRole.value = '';
});
</script>

<style scoped>
.mm-tasks { display: grid; gap: 16px; }
.mm-pagehead { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.mm-pagehead h2 { margin: 0; font-size: 22px; font-weight: 700; }
.mm-tasks__head { justify-content: space-between; align-items: flex-end; }
.mm-tasks__head > div { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; min-width: 0; }
.mm-pagehead p { margin: 0; color: var(--color-text-secondary); font-size: 13px; }
.mm-tasks__card { display: grid; grid-template-columns: minmax(0, 1fr); border: 1px solid var(--color-border); border-radius: var(--radius-6); background: var(--color-bg-card); overflow: clip; min-height: 480px; }
.mm-tasks__main { min-width: 0; padding: 18px 18px 22px; display: grid; gap: 14px; align-content: start; }
.mm-tasks__bar { display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap; }
.mm-tasks__reset { display: inline-flex; align-items: center; gap: 3px; font-size: 13px; }
.mm-tasks__bar .grow { flex: 1; }
.mm-tasks__hint { margin: -4px 0 0; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-tasks__hint .ss-link { font-size: 12.5px; }
.mm-seg { display: inline-flex; padding: 3px; border-radius: var(--radius-4); background: var(--color-bg-hover); }
.mm-seg button { height: 32px; padding: 0 14px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; cursor: pointer; }
.mm-seg button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 700; box-shadow: var(--shadow-sm); }
.mm-seg button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-icon-btn { width: 34px; height: 34px; border-radius: var(--radius-3); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-secondary); cursor: pointer; display: grid; place-items: center; }
.mm-icon-btn:hover:not(:disabled) { color: var(--color-brand); border-color: var(--color-brand); }
.spin { animation: mm-tasks-spin 1s linear infinite; }
@keyframes mm-tasks-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
