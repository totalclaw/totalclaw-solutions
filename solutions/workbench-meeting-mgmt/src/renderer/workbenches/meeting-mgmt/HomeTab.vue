<template>
  <div class="mm-home" data-test="mm-home">
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span><button type="button" class="ss-link" @click="refresh">{{ $t('重试') }}</button></p>
    <p v-if="!home && !error" class="ss-note"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载首页…') }}</p>

    <template v-if="home">
      <!-- 0. 从这里开始：还没有会议和任务时展开（主线图 + 起步入口），有数据后收成一行 -->
      <StartGuide
        v-if="startKnown"
        :expanded="startOpen"
        :can-demo="canDemo"
        :demo-busy="demoBusy"
        @toggle="startPref = !startOpen"
        @meeting="meetingOpen = true"
        @task="taskOpen = true"
        @demo="emit('demo')"
        @tour="emit('tour')"
        @glossary="emit('glossary')"
      />

      <!-- 第 1 层 · 待处理：轮到我做的事，按紧急程度拆开；可按具体项目 / 会议筛选 -->
      <section class="mm-card l1" data-test="mm-home-todos">
        <header class="mm-card__head">
          <span class="mm-card__ico brand" aria-hidden="true"><i class="ri-checkbox-circle-line"></i></span>
          <h3>{{ $t('待处理') }}</h3>
          <span class="mm-card__n" data-test="mm-todo-count">{{ todoList.length }}</span>
          <span class="mm-card__sub">{{ $t('轮到我做的事') }}</span>
          <span class="mm-grow"></span>
          <ScopeSelect v-model="todoScope" :items="allTodos" test-id="mm-todo-scope" />
        </header>
        <div v-if="!todoGroups.length" class="mm-empty" data-test="mm-todo-empty">
          <i class="ri-check-double-line" aria-hidden="true"></i>
          <div class="mm-empty__body">
            <strong>{{ allTodos.length ? $t('这个项目 / 会议下没有待处理的事') : $t('暂无待办') }}</strong>
            <small v-if="!allTodos.length">{{ $t('轮到你处理的事会出现在这里：确认发言、接收任务、审批进展、终审纪要…') }}</small>
          </div>
          <button v-if="allTodos.length" type="button" class="mm-btn sm soft" data-test="mm-todo-empty-action" @click="todoScope = { projectId: '', meetingId: '' }">{{ $t('清除筛选') }}</button>
          <button v-else type="button" class="mm-btn sm soft" data-test="mm-todo-empty-action" @click="goTab('tasks')">{{ $t('看全部任务') }}</button>
        </div>
        <div v-else class="mm-cats">
          <section v-for="g in todoGroups" :key="g.key" class="mm-cat" :class="{ urgent: g.urgent }" :data-test="`mm-todo-cat-${g.key}`">
            <header class="mm-cat__head">
              <strong>{{ g.title }}</strong>
              <span class="mm-cat__n">{{ g.items.length }}</span>
            </header>
            <article
              v-for="t in shown(`t:${g.key}`, g.items)"
              :key="t.id"
              class="mm-todo"
              :class="{ urgent: t.urgency === 'urgent' }"
              :data-test="`mm-todo-${t.id}`"
              @click="openLink(t.link)"
            >
              <div class="mm-todo__main">
                <span class="mm-todo__top">
                  <span class="mm-todo__type" :data-test="`mm-todo-module-${t.id}`">{{ TODO_MODULE_LABEL[t.group] || TODO_MODULE_LABEL.task }}</span>
                  <strong :title="t.title">{{ t.title }}</strong>
                </span>
                <small v-if="t.subtitle" :title="t.subtitle">{{ t.subtitle }}</small>
              </div>
              <div class="mm-todo__side">
                <span v-if="t.hint" class="mm-todo__hint" :class="t.urgency">{{ t.hint }}</span>
                <button type="button" class="mm-btn sm" :class="t.urgency === 'urgent' ? 'primary' : 'soft'" @click.stop="openLink(t.link)">{{ TODO_ACTION_LABEL[t.type] }}</button>
              </div>
            </article>
            <button v-if="g.items.length > CAT_LIMIT" type="button" class="ss-link mm-cat__more" :data-test="`mm-todo-cat-more-${g.key}`" @click="toggleCat(`t:${g.key}`)">
              {{ catOpen[`t:${g.key}`] ? $t('收起') : $t('展开其余 {n} 项', { n: g.items.length - CAT_LIMIT }) }}<i :class="catOpen[`t:${g.key}`] ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"></i>
            </button>
          </section>
        </div>
      </section>

      <!-- 第 2 层 · 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 -->
      <section class="mm-card l2" data-test="mm-home-followups">
        <header class="mm-card__head">
          <span class="mm-card__ico warn" aria-hidden="true"><i class="ri-send-plane-line"></i></span>
          <h3>{{ $t('待跟进') }}</h3>
          <span class="mm-card__n" data-test="mm-follow-count">{{ followList.length }}</span>
          <span class="mm-card__sub">{{ $t('我派发出去、等别人处理的事') }}</span>
          <span class="mm-grow"></span>
          <button
            v-if="showRisk && !riskOpen"
            type="button"
            class="mm-btn sm soft"
            data-test="mm-assist-risk-run"
            @click="openRisk"
          ><i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('AI 看看哪些要催') }}</button>
          <ScopeSelect v-model="followScope" :items="allFollowups" test-id="mm-follow-scope" />
        </header>
        <FollowRiskAssist v-if="riskOpen" :key="riskKey" @close="riskOpen = false" @nudged="onRiskNudged" />
        <p v-if="nudgeError" class="ss-note danger" data-test="mm-follow-error"><i class="ri-error-warning-line"></i><span>{{ nudgeError }}</span></p>
        <p v-else-if="nudgeDone" class="ss-note" data-test="mm-follow-done"><i class="ri-check-line"></i><span>{{ nudgeDone }}</span></p>
        <div v-if="!followGroups.length" class="mm-empty" data-test="mm-follow-empty">
          <i class="ri-check-double-line" aria-hidden="true"></i>
          <div class="mm-empty__body">
            <strong>{{ allFollowups.length ? $t('这个项目 / 会议下没有要跟进的事') : $t('没有要跟进的事') }}</strong>
            <small v-if="!allFollowups.length">{{ $t('你派出去的任务、等别人确认的发言和方案会出现在这里，到了该催的时候可以一键催办。') }}</small>
          </div>
          <button v-if="allFollowups.length" type="button" class="mm-btn sm soft" data-test="mm-follow-empty-action" @click="followScope = { projectId: '', meetingId: '' }">{{ $t('清除筛选') }}</button>
          <button v-else type="button" class="mm-btn sm soft" data-test="mm-follow-empty-action" @click="taskOpen = true">{{ $t('直接建任务') }}</button>
        </div>
        <div v-else class="mm-cats">
          <section v-for="g in followGroups" :key="g.key" class="mm-cat" :class="{ urgent: g.urgent }" :data-test="`mm-follow-cat-${g.key}`">
            <header class="mm-cat__head">
              <strong>{{ g.title }}</strong>
              <span class="mm-cat__n">{{ g.items.length }}</span>
            </header>
            <article
              v-for="f in shown(`f:${g.key}`, g.items)"
              :key="f.id"
              class="mm-todo"
              :class="{ urgent: f.urgency === 'urgent' }"
              :data-test="`mm-follow-${f.id}`"
              @click="openLink(f.link)"
            >
              <div class="mm-todo__main">
                <strong :title="f.title">{{ f.title }}</strong>
                <small :title="f.subtitle">{{ f.subtitle }}</small>
                <small v-if="f.nudge" class="mm-nudged" :data-test="`mm-follow-nudged-${f.id}`">
                  <i class="ri-alarm-warning-line" aria-hidden="true"></i>{{ $t('已催办 {n} 次 · 最近 {p0}（{p1}）', { n: f.nudge.count, p0: fmtAgo(f.nudge.at), p1: f.nudge.byName }) }}
                </small>
              </div>
              <div class="mm-todo__side">
                <span v-if="f.hint" class="mm-todo__hint" :class="f.urgency">{{ f.hint }}</span>
                <button
                  type="button"
                  class="mm-btn sm"
                  :class="cooling(f) ? '' : f.urgency === 'urgent' ? 'primary' : 'soft'"
                  :disabled="cooling(f) || !!nudging[f.id]"
                  :title="nudgeTitle(f)"
                  :data-test="`mm-follow-nudge-${f.id}`"
                  @click.stop="nudge(f)"
                >{{ cooling(f) ? $t('已催办') : $t('催办') }}</button>
              </div>
            </article>
            <button v-if="g.items.length > CAT_LIMIT" type="button" class="ss-link mm-cat__more" :data-test="`mm-follow-cat-more-${g.key}`" @click="toggleCat(`f:${g.key}`)">
              {{ catOpen[`f:${g.key}`] ? $t('收起') : $t('展开其余 {n} 项', { n: g.items.length - CAT_LIMIT }) }}<i :class="catOpen[`f:${g.key}`] ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"></i>
            </button>
          </section>
        </div>
      </section>

      <!-- 第 3 层 · 我的项目：每个项目一行；点「展开」才看它的会议和进展（不再默认摆三层） -->
      <section class="mm-card l3" data-test="mm-home-projects">
        <header class="mm-card__head">
          <span class="mm-card__ico" aria-hidden="true"><i class="ri-folder-3-line"></i></span>
          <h3>{{ $t('我的项目') }}</h3>
          <span class="mm-card__n">{{ tree.length }}</span>
          <span class="mm-card__sub">{{ $t('项目把相关的会议和任务归在一起') }}</span>
          <span class="mm-grow"></span>
          <ul v-if="anyProjectOpen" class="mm-legend" :aria-label="$t('颜色说明')" data-test="mm-tree-legend">
            <li><i class="ok"></i>{{ $t('已完成') }}</li>
            <li><i class="brand"></i>{{ $t('进行中') }}</li>
            <li><i class="warn"></i>{{ $t('等人处理') }}</li>
            <li><i class="bad"></i>{{ $t('逾期 / 失败') }}</li>
          </ul>
          <button type="button" class="ss-link" data-test="mm-home-projects-all" @click="goTab('projects')">{{ $t('全部项目') }}<i class="ri-arrow-right-s-line"></i></button>
        </header>
        <div v-if="!tree.length" class="mm-empty" data-test="mm-home-projects-empty">
          <i class="ri-folder-open-line" aria-hidden="true"></i>
          <div class="mm-empty__body">
            <strong>{{ $t('还没有参与的项目') }}</strong>
            <small>{{ $t('项目把相关的会议和任务归在一起，方便看整体进度。可以自己建一个，或者等别人把你加进来。') }}</small>
          </div>
          <button v-if="canCreateProject" type="button" class="mm-btn sm soft" data-test="mm-home-projects-empty-action" @click="projectOpen = true">{{ $t('新建项目') }}</button>
          <button v-else type="button" class="mm-btn sm soft" data-test="mm-home-projects-empty-action" @click="goTab('projects')">{{ $t('全部项目') }}</button>
        </div>
        <ul v-else class="mm-hps">
          <li v-for="p in tree" :key="p.id" class="mm-hp" :class="{ open: !!projectsOpen[p.id], late: p.overdue > 0 }" :data-test="`mm-home-project-${p.id}`">
            <div class="mm-hp__row">
              <span class="mm-hp__ico" :class="p.overdue ? 'bad' : p.status === 'closing' ? 'warn' : 'brand'" aria-hidden="true"><i class="ri-folder-3-line"></i></span>
              <div class="mm-hp__main">
                <span class="mm-hp__top">
                  <strong :title="p.name">{{ p.name }}</strong>
                  <TermTip :term="`project:${p.status}`"><span class="mm-tag" :class="p.status === 'active' ? 'brand' : 'warn'">{{ PROJECT_STATUS_LABEL[p.status] || p.status }}</span></TermTip>
                  <span v-if="p.isOwner" class="mm-tag">{{ $t('我负责') }}</span>
                  <span v-if="p.overdue" class="mm-tag bad">{{ $t('逾期 {n}', { n: p.overdue }) }}</span>
                </span>
                <small :title="p.note">{{ p.note }}</small>
              </div>
              <span v-if="p.total" class="mm-hp__prog" :title="$t('任务完成 {a}/{b}', { a: p.done, b: p.total })">
                <i class="mm-bar"><b :class="{ bad: p.overdue > 0 }" :style="{ width: `${ratio(p.done, p.total)}%` }"></b></i>
                <em>{{ p.done }}/{{ p.total }}</em>
              </span>
              <button
                type="button"
                class="ss-link mm-hp__toggle"
                :aria-expanded="!!projectsOpen[p.id]"
                :data-test="`mm-home-project-expand-${p.id}`"
                @click="toggleProject(p.id)"
              >{{ projectsOpen[p.id] ? $t('收起') : $t('展开') }}<i :class="projectsOpen[p.id] ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i></button>
              <button type="button" class="mm-btn sm soft" :data-test="`mm-home-project-open-${p.id}`" @click="openLink({ kind: 'project', id: p.id })">{{ $t('打开项目') }}</button>
            </div>
            <div v-if="projectsOpen[p.id]" class="mm-hp__more">
              <ProjectColumns :tree="singleTree[p.id] || []" single />
            </div>
          </li>
        </ul>
      </section>
    </template>

    <MeetingCreateDialog v-if="meetingOpen" @close="meetingOpen = false" @created="onMeetingCreated" />
    <TaskCreateDialog v-if="taskOpen" @close="taskOpen = false" @created="onTaskCreated" />
    <ProjectCreateDialog v-if="projectOpen" :open="projectOpen" @close="projectOpen = false" @created="onProjectCreated" />
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 首页。
 * 2.2.0 信息组织：最上面「从这里开始」（StartGuide：主线 + 起步入口；还没有会议和任务时展开，之后收成一行），
 * 下面三层分量依次递减 —— 第 1 层 待处理（轮到我，最醒目）、第 2 层 待跟进（等别人，可催办、可让 AI 看看哪些要催）、
 * 第 3 层 我的项目（每个项目一行，点「展开」才看它的会议与进展，不再默认嵌三层）。空状态都写清这里会出现什么，并给一个入口。
 * 1. 待处理：轮到我做的事，按待办紧急程度拆开（每类先露 CAT_LIMIT 条）；可按具体项目、会议筛选。
 * 2. 待跟进：我派发出去、等别人处理的事（发言确认、方案确认、任务接收、异议驳回待回应、逾期、该更新进度），能催办；同样可筛选。
 * 3. 我的项目：项目一行（状态、进度、说明），展开 = ProjectColumns single 模式（会议 / 进展两栏）。
 * 筛选、起步区和项目的展开状态放在 mmViewState：点进对象再「返回」时还在。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmFollowup, MmHomeView, MmProject, MmTaskView, MmTreeProject } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { PROJECT_STATUS_LABEL, TODO_ACTION_LABEL, errorMessage, fmtAgo, goTab, mm, mmBoot, mmViewState, openLink } from './shared';
import { TODO_MODULE_LABEL, applyScope, groupFollowups, groupTodosByUrgency, homeRoleLabel, type ScopeFilter } from './meetingUi';
import ProjectColumns from './ProjectColumns.vue';
import ScopeSelect from './ScopeSelect.vue';
import StartGuide from './StartGuide.vue';
import FollowRiskAssist from './FollowRiskAssist.vue';
import TermTip from './TermTip.vue';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import TaskCreateDialog from './TaskCreateDialog.vue';
import ProjectCreateDialog from './ProjectCreateDialog.vue';

withDefaults(defineProps<{ /** 外壳正在载入演示数据 */ demoBusy?: boolean }>(), { demoBusy: false });
const emit = defineEmits<{
  (e: 'role', label: string): void;
  (e: 'tour'): void;
  (e: 'glossary'): void;
  (e: 'demo'): void;
}>();

/** 每类默认露几条 */
const CAT_LIMIT = 3;

const home = ref<MmHomeView | null>(null);
const error = ref('');
const catOpen = reactive<Record<string, boolean>>({});
const todoScope = mmViewState<ScopeFilter>('home.todoScope', () => ({ projectId: '', meetingId: '' }));
const followScope = mmViewState<ScopeFilter>('home.followScope', () => ({ projectId: '', meetingId: '' }));
/** 起步区：null = 按有没有数据自动；用户点过展开 / 收起就按用户的 */
const startPref = mmViewState<boolean | null>('home.startOpen', () => null);
/** 我的项目：展开了哪几个 */
const projectsOpen = mmViewState<Record<string, boolean>>('home.projectsOpen', () => ({}));

const allTodos = computed(() => home.value?.todos ?? []);
const allFollowups = computed(() => home.value?.followups ?? []);
const tree = computed<MmTreeProject[]>(() => home.value?.projectTree ?? []);
const todoList = computed(() => applyScope(allTodos.value, todoScope.value));
const followList = computed(() => applyScope(allFollowups.value, followScope.value));
const todoGroups = computed(() => groupTodosByUrgency(todoList.value));
const followGroups = computed(() => groupFollowups(followList.value));
/** 展开的项目给 ProjectColumns 的单项目树（固定对象，不每次渲染都换新数组） */
const singleTree = computed<Record<string, MmTreeProject[]>>(() => Object.fromEntries(tree.value.map((p) => [p.id, [p]])));
const anyProjectOpen = computed(() => tree.value.some((p) => !!projectsOpen.value[p.id]));

const me = computed(() => mmBoot.value?.me ?? null);
/** 看一遍演示：和外壳「载入演示数据」同一个条件（管理员，或者还没有管理员） */
const canDemo = computed(() => !!me.value?.isAdmin || (mmBoot.value?.settings.adminIds.length ?? 0) === 0);
const canCreateProject = computed(() => !!me.value?.canCreateProject);

function shown<T>(key: string, items: T[]): T[] {
  return catOpen[key] ? items : items.slice(0, CAT_LIMIT);
}
function toggleCat(key: string): void {
  catOpen[key] = !catOpen[key];
}
function toggleProject(id: string): void {
  projectsOpen.value = { ...projectsOpen.value, [id]: !projectsOpen.value[id] };
}
const ratio = (a: number, b: number) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);

// ── 起步区：有没有数据 ─────────────────────────────────
// 「有数据」= 已经有会议或任务（和我有关的）。先看首页数据；首页看不出（比如只建过一个不挂项目、已被接收的任务）
// 再用两个现成的只读动作 meeting.list / task.list 问一次。查不到就当没有（新用户）。

const homeHasData = computed(() => {
  const h = home.value;
  if (!h) return false;
  return !!(h.todos?.length || h.followups?.length || h.recentMeetings?.length || h.myTasksThisWeek?.length
    || (h.projectTree ?? []).some((p) => p.meetings?.length || p.otherTasks?.length || p.total > 0)
    || (h.projects ?? []).some((p) => p.total > 0));
});
const listHasData = ref<boolean | null>(null);
let listSeq = 0;
async function checkLists(): Promise<void> {
  const my = ++listSeq;
  const asList = (r: unknown) => (Array.isArray(r) ? r.length > 0 : false);
  const [ms, ts] = await Promise.all([
    mm('meeting.list', {}).catch(() => null),
    mm('task.list', { view: 'all' }).catch(() => null),
  ]);
  if (my === listSeq) listHasData.value = asList(ms) || asList(ts);
}
const hasData = computed(() => homeHasData.value || listHasData.value === true);
const startKnown = computed(() => !!home.value && (homeHasData.value || listHasData.value !== null));
const startOpen = computed(() => startPref.value ?? !hasData.value);

async function refresh(): Promise<void> {
  try {
    home.value = await mm<MmHomeView>('home.get');
    error.value = '';
    if (!homeHasData.value) void checkLists();
  } catch (e) {
    error.value = errorMessage(e);
  }
}

// ── 起步入口：建会议 / 建任务 / 建项目（原来的弹窗和动作），建好直接打开 ──
const meetingOpen = ref(false);
const taskOpen = ref(false);
const projectOpen = ref(false);
function onMeetingCreated(id: string): void {
  meetingOpen.value = false;
  if (id) openLink({ kind: 'meeting', id });
}
function onTaskCreated(t: MmTaskView): void {
  taskOpen.value = false;
  if (t?.id) openLink({ kind: 'task', id: t.id });
  else void refresh();
}
function onProjectCreated(p: MmProject): void {
  projectOpen.value = false;
  if (p?.id) openLink({ kind: 'project', id: p.id });
  else void refresh();
}

// ── AI 看看哪些要催（只出建议；「催一下」走原来的 followup.nudge）──
/** 有待跟进，或者我是任务负责人、手上有派出去还没办完的任务 */
const showRisk = computed(() => allFollowups.value.length > 0 || tree.value.some((p) => [...(p.meetings ?? []).flatMap((m) => m.tasks ?? []), ...(p.otherTasks ?? [])]
  .some((t) => t.byMe && t.status !== 'done' && t.status !== 'cancelled')));
const riskOpen = ref(false);
const riskKey = ref(0);
function openRisk(): void {
  riskKey.value += 1;
  riskOpen.value = true;
}
function onRiskNudged(): void {
  now.value = Date.now();
  void refresh();
}

// ── 催办 ───────────────────────────────────────────

/** 冷却按「现在」算：每 30 秒走一次，冷却到点按钮自己恢复 */
const now = ref(Date.now());
let tick: ReturnType<typeof setInterval> | null = null;
const nudging = reactive<Record<string, boolean>>({});
const nudgeError = ref('');
const nudgeDone = ref('');
let doneTimer: ReturnType<typeof setTimeout> | null = null;

const targetNames = (f: MmFollowup) => f.targets.map((x) => x.name).join(i18nT('、'));
function cooling(f: MmFollowup): boolean {
  return !!f.nextNudgeAt && f.nextNudgeAt > now.value;
}
function nudgeTitle(f: MmFollowup): string {
  if (cooling(f)) return i18nT('刚催过，{n} 分钟后可以再催', { n: Math.max(1, Math.ceil((f.nextNudgeAt! - now.value) / 60_000)) });
  return i18nT('给 {p0} 发一条催办（系统内通知；接了企微也推卡片）', { p0: targetNames(f) });
}
async function nudge(f: MmFollowup): Promise<void> {
  if (cooling(f) || nudging[f.id]) return;
  nudging[f.id] = true;
  nudgeError.value = '';
  try {
    await mm('followup.nudge', { id: f.id });
    nudgeDone.value = i18nT('已催办 {p0}：{p1}', { p0: targetNames(f), p1: f.title });
    if (doneTimer) clearTimeout(doneTimer);
    doneTimer = setTimeout(() => { nudgeDone.value = ''; }, 5000);
    now.value = Date.now();
    await refresh();
  } catch (e) {
    nudgeDone.value = '';
    nudgeError.value = errorMessage(e);
  } finally {
    nudging[f.id] = false;
  }
}

watch(() => homeRoleLabel(home.value), (r) => { if (r) emit('role', r); }, { immediate: true });

onMounted(() => {
  void refresh();
  tick = setInterval(() => { now.value = Date.now(); }, 30_000);
});
onBeforeUnmount(() => {
  if (tick) clearInterval(tick);
  if (doneTimer) clearTimeout(doneTimer);
});
defineExpose({ refresh });
</script>

<style scoped>
.mm-home { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }

.mm-card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-6);
  background: var(--color-bg-card);
  padding: 16px 20px;
  display: grid;
  gap: 12px;
  align-content: start;
  min-width: 0;
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-text-primary) 4%, transparent);
}
/* 三层分量递减：待处理最醒目（品牌色边 + 更大的标题），待跟进照常，我的项目最轻 */
.mm-card.l1 {
  border-color: color-mix(in srgb, var(--color-brand) 30%, var(--color-border));
  border-top: 3px solid var(--color-brand);
  padding: 18px 22px 20px;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--color-brand) 8%, transparent);
}
.mm-card.l1 .mm-card__head h3 { font-size: 18px; }
.mm-card.l1 .mm-card__ico { width: 30px; height: 30px; font-size: 16px; }
.mm-card.l3 {
  background: color-mix(in srgb, var(--color-bg-hover) 35%, var(--color-bg-card));
  box-shadow: none;
  padding: 12px 18px 14px;
  gap: 10px;
}
.mm-card.l3 .mm-card__head h3 { font-size: 14px; font-weight: 700; }
.mm-card__head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-card__head h3 { margin: 0; font-size: 15.5px; font-weight: 800; letter-spacing: -.01em; }
.mm-card__head .ss-link { display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; }
.mm-card__ico {
  width: 26px;
  height: 26px;
  border-radius: var(--radius-3);
  display: inline-grid;
  place-items: center;
  font-size: 14px;
  flex: none;
  background: var(--color-bg-hover);
  color: var(--color-text-secondary);
}
.mm-card__ico.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-card__ico.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-card__n {
  min-width: 20px; height: 20px; padding: 0 7px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
  background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 11.5px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.mm-card.l1 .mm-card__n { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-card__sub { color: var(--color-text-secondary); font-size: 12px; }
.mm-card > .ss-note { margin: 0; }

/* 我的项目：颜色说明（展开了项目才有） */
.mm-legend { list-style: none; margin: 0; padding: 0; display: inline-flex; align-items: center; gap: 12px; flex-wrap: wrap; color: var(--color-text-secondary); font-size: 11.5px; }
.mm-legend li { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.mm-legend i { width: 8px; height: 8px; border-radius: 50%; background: var(--color-text-secondary); }
.mm-legend i.ok { background: var(--color-success); }
.mm-legend i.brand { background: var(--color-brand); }
.mm-legend i.warn { background: var(--color-warning); }
.mm-legend i.bad { background: var(--color-danger); }

.mm-grow { flex: 1; }
/* 空状态：这里会出现什么 + 一个入口 */
.mm-empty {
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--radius-4);
  background: color-mix(in srgb, var(--color-bg-hover) 65%, transparent);
  border: 1px dashed color-mix(in srgb, var(--color-border) 85%, transparent);
  color: var(--color-text-secondary);
  font-size: 12.5px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.mm-empty > i { font-size: 18px; opacity: .75; flex: none; }
.mm-empty__body { display: grid; gap: 2px; flex: 1; min-width: 0; }
.mm-empty__body strong { font-size: 13px; font-weight: 700; color: var(--color-text-primary); }
.mm-empty__body small { font-size: 12px; line-height: 1.5; }

/* ── 待处理 / 待跟进：按类型的小卡 ── */
.mm-cats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
  gap: 12px;
  align-items: start;
}
.mm-cat {
  display: grid;
  gap: 6px;
  padding: 10px 12px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-5, var(--radius-4));
  background: color-mix(in srgb, var(--color-bg-hover) 40%, var(--color-bg-card));
  min-width: 0;
}
.mm-cat.urgent { border-color: color-mix(in srgb, var(--color-danger) 35%, var(--color-border)); background: color-mix(in srgb, var(--color-danger) 3%, var(--color-bg-card)); }
.mm-cat__head { display: flex; align-items: center; gap: 6px; padding: 0 2px 2px; }
.mm-cat__head strong { font-size: 13px; font-weight: 800; }
.mm-cat.urgent .mm-cat__head strong { color: var(--color-danger); }
.mm-cat__n {
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 9px;
  background: var(--color-bg-hover);
  color: var(--color-text-secondary);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
}
.mm-cat.urgent .mm-cat__n { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-cat__more { justify-self: start; display: inline-flex; align-items: center; gap: 2px; font-size: 12px; padding: 0 2px; }

.mm-todo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 9px 10px 9px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-4);
  background: var(--color-bg-card);
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s, background-color .15s;
}
.mm-todo:hover {
  border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border));
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-text-primary) 5%, transparent);
}
.mm-todo.urgent { border-inline-start: 3px solid var(--color-danger); }
.mm-todo__main { display: grid; gap: 2px; min-width: 0; }
.mm-todo__main strong { font-size: 13.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* 待处理按紧急程度分组，每条来自哪个模块（会议 / 任务 / 项目）写在标题前的小标签上（2026-12-05） */
.mm-todo__top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.mm-todo__top strong { min-width: 0; }
.mm-todo__type {
  flex: none; padding: 1px 7px; border-radius: var(--radius-2, 4px); font-size: 11px; font-weight: 600; white-space: nowrap;
  background: var(--color-bg-hover); color: var(--color-text-secondary);
}

.mm-todo__main small { color: var(--color-text-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-todo__side { display: grid; justify-items: end; gap: 4px; }
.mm-todo__hint { font-size: 11.5px; white-space: nowrap; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-todo__hint.urgent { color: var(--color-danger); font-weight: 600; }
.mm-todo__hint.today { color: var(--color-warning); font-weight: 600; }
.mm-todo__main .mm-nudged { display: inline-flex; align-items: center; gap: 4px; color: var(--color-warning); font-size: 11.5px; }
.mm-btn:disabled { opacity: .55; cursor: default; filter: none; }

/* ── 我的项目：每个项目一行，展开看会议与进展 ── */
.mm-hps { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.mm-hp { border: 1px solid var(--color-border); border-radius: var(--radius-4); background: var(--color-bg-card); min-width: 0; }
.mm-hp.late { border-inline-start: 3px solid var(--color-danger); }
.mm-hp__row { display: flex; align-items: center; gap: 10px; padding: 8px 12px; min-width: 0; flex-wrap: wrap; }
.mm-hp__ico { width: 26px; height: 26px; border-radius: var(--radius-3); display: grid; place-items: center; flex: none; font-size: 14px; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-hp__ico.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-hp__ico.warn { background: color-mix(in srgb, var(--color-warning) 15%, transparent); color: var(--color-warning); }
.mm-hp__ico.bad { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-hp__main { flex: 1 1 260px; display: grid; gap: 2px; min-width: 0; }
.mm-hp__top { display: flex; align-items: center; gap: 6px; min-width: 0; flex-wrap: wrap; }
.mm-hp__top strong { font-size: 13.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; max-width: 100%; }
.mm-hp__main > small { color: var(--color-text-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-hp.late .mm-hp__main > small { color: var(--color-danger); }
.mm-hp__prog { display: inline-flex; align-items: center; gap: 6px; width: 150px; flex: none; }
.mm-hp__prog em { font-style: normal; font-size: 11.5px; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mm-bar { flex: 1; height: 6px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-bar b.bad { background: var(--color-danger); }
.mm-hp__toggle { display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; white-space: nowrap; }
.mm-hp__more { padding: 0 12px 12px; display: grid; gap: 8px; min-width: 0; }

.mm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 76px;
  height: 32px;
  padding: 0 14px;
  border-radius: var(--radius-3);
  border: 1px solid var(--color-border);
  background: var(--color-bg-card);
  color: var(--color-text-primary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color .15s, border-color .15s, filter .15s;
}
.mm-btn.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); }
.mm-btn.primary:hover { filter: brightness(1.06); }
.mm-btn.soft { background: color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 32%, var(--color-border)); color: var(--color-brand); }
.mm-btn.soft:hover { background: color-mix(in srgb, var(--color-brand) 14%, var(--color-bg-card)); }
.mm-btn.sm { min-width: 64px; height: 28px; padding: 0 10px; font-size: var(--font-size-sm); }

.mm-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; flex: none; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }

.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>
