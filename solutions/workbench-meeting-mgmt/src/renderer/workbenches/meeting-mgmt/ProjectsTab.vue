<template>
  <div ref="rootEl" class="mm-projects" :class="{ sub: !!selectedId }" data-test="mm-projects-tab">
    <!-- 详情（2.1.1 二级页，2.2.0 详情模板）：顶部一条路径「← 全部项目 › 项目」，下面是项目详情（概要 / 正文 / 记录） -->
    <template v-if="selectedId">
      <div class="mm-projects__crumb">
        <!-- 从别处（首页、会议、链接…）点进来的：只给「返回那里」；从项目列表点进来的：只给「全部项目」 -->
        <button v-if="mmBackLabel" type="button" class="mm-projects__back" data-test="mm-back" @click="mmBack()">
          <i class="ri-arrow-left-line" aria-hidden="true"></i>{{ $t('返回{name}', { name: mmBackLabel }) }}
        </button>
        <button v-else type="button" class="mm-projects__back" data-test="mm-projects-back" @click="back">
          <i class="ri-arrow-left-line" aria-hidden="true"></i>{{ $t('全部项目') }}
        </button>
        <template v-if="crumbName">
          <i class="ri-arrow-right-s-line mm-projects__sep" aria-hidden="true"></i>
          <MmCrumbs :items="[{ kind: 'project', id: selectedId, label: crumbName }]" />
        </template>
      </div>
      <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
      <div class="mm-projects__detail">
        <ProjectDetail :project-id="selectedId" :refresh-seq="detailSeq" :focus="focus" @changed="loadList" @role="setRole" @loaded="detailName = $event" @tab="onDetailTab" />
      </div>
    </template>

    <!-- 列表（2.2.0 列表模板）：第 1 层 标题 + 新建；第 2 层 搜索与状态筛选一行；第 3 层 项目卡片 -->
    <template v-else>
      <header class="mm-pagehead">
        <div class="mm-pagehead__title">
          <div class="mm-pagehead__text">
            <h2>{{ $t('项目') }}</h2>
            <p>{{ $t('把相关的会议和任务归在一起，看整体进度、出进度报告') }}</p>
          </div>
          <span class="grow"></span>
          <button v-if="mmBoot?.me.canCreateProject" type="button" class="ss-btn primary" data-test="mm-project-new" @click="createOpen = true"><i class="ri-add-line"></i>{{ $t('新建项目') }}</button>
        </div>
        <div class="mm-pagehead__filters" data-test="mm-projects-filters">
          <label class="mm-search">
            <i class="ri-search-line" aria-hidden="true"></i>
            <input v-model="q" type="search" :placeholder="$t('搜索项目')" :aria-label="$t('搜索项目')" data-test="mm-projects-search" />
          </label>
          <div class="mm-plist__filters" role="tablist" :aria-label="$t('项目状态')">
            <button v-for="s in STATUSES" :key="s" type="button" role="tab" :aria-selected="status === s" :class="{ on: status === s }" :data-test="`mm-projects-filter-${s}`" @click="status = s">
              {{ PROJECT_STATUS_LABEL[s] }} <em>{{ counts[s] }}</em>
            </button>
          </div>
        </div>
      </header>
      <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

      <p v-if="loading && !cards.length" class="mm-projects__none">{{ $t('加载中…') }}</p>
      <div v-else-if="!shown.length" class="mm-projects__none" data-test="mm-projects-empty">
        <i class="ri-folder-open-line" aria-hidden="true"></i>
        <p><strong>{{ q ? $t('没有匹配的项目') : cards.length ? EMPTY[status] : $t('还没有你参与的项目') }}</strong></p>
        <small>{{ q ? $t('换个关键词，或者清除搜索看全部项目。') : cards.length ? $t('这个状态下暂时没有项目，换个状态看看。') : $t('项目把相关的会议和任务归在一起，方便看整体进度、出进度报告。建好后，开会和建任务时都可以选它。') }}</small>
        <button v-if="q" type="button" class="ss-btn" data-test="mm-projects-empty-action" @click="q = ''"><i class="ri-close-line"></i>{{ $t('清除搜索') }}</button>
        <button v-else-if="cards.length && otherStatus" type="button" class="ss-btn" data-test="mm-projects-empty-action" @click="status = otherStatus">{{ $t('看{name}的项目', { name: PROJECT_STATUS_LABEL[otherStatus] }) }}</button>
        <button v-else-if="!cards.length && mmBoot?.me.canCreateProject" type="button" class="ss-btn primary" data-test="mm-projects-empty-action" @click="createOpen = true"><i class="ri-add-line"></i>{{ $t('新建项目') }}</button>
      </div>
      <div v-else class="mm-pgrid" data-test="mm-projects-grid">
        <button
          v-for="c in shown"
          :key="c.id"
          type="button"
          class="mm-pcard"
          :data-test="`mm-project-card-${c.id}`"
          @click="select(c.id)"
        >
          <!-- 2.3.0 卡片重点信息：名称 + 风险标记（逾期 / 异议）、说明、三个数（会议 / 任务 / 成员）、进度、最近要到期的任务、最近一场会议、负责人 -->
          <span class="mm-pcard__top">
            <span class="mm-pcard__ico" :class="c.overdue > 0 ? 'bad' : 'brand'" aria-hidden="true"><i class="ri-folder-3-line"></i></span>
            <strong :title="c.name">{{ c.name }}</strong>
            <span v-if="c.overdue > 0" class="mm-pcard__over" :data-test="`mm-project-card-overdue-${c.id}`">{{ $t('逾期 {n}', { n: c.overdue }) }}</span>
            <span v-if="c.objections" class="mm-pcard__warn" :data-test="`mm-project-card-objections-${c.id}`">{{ $t('异议 {n}', { n: c.objections }) }}</span>
          </span>
          <span class="mm-pcard__desc" :class="{ empty: !c.desc }" :title="c.desc || undefined">{{ c.desc || $t('没有项目说明') }}</span>
          <span class="mm-pcard__stats">
            <span><b>{{ c.meetingCount ?? 0 }}</b><small>{{ c.inFlowMeetings ? $t('会议 · {n} 场在流程中', { n: c.inFlowMeetings }) : $t('会议') }}</small></span>
            <span><b>{{ c.done }}<i>/{{ c.total }}</i></b><small>{{ $t('任务完成') }}</small></span>
            <span><b>{{ c.memberCount ?? 0 }}</b><small>{{ $t('成员') }}</small></span>
          </span>
          <span class="mm-pcard__bot">
            <i class="mm-bar" :class="{ bad: c.overdue > 0 }"><b :style="{ width: `${cardPct(c)}%` }"></b></i>
            <em>{{ cardPct(c) }}%</em>
          </span>
          <span class="mm-pcard__facts">
            <span v-if="c.nextDue" :class="{ bad: c.nextDue.overdue }" :title="c.nextDue.title" :data-test="`mm-project-card-next-${c.id}`">
              <i class="ri-flag-line" aria-hidden="true"></i>{{ c.nextDue.overdue ? $t('已逾期') : $t('最近截止') }} {{ c.nextDue.due }}<small>{{ c.nextDue.title }}</small>
            </span>
            <span v-if="c.lastMeeting" :title="c.lastMeeting.title" :data-test="`mm-project-card-meeting-${c.id}`">
              <i class="ri-calendar-event-line" aria-hidden="true"></i>{{ $t('最近会议') }} {{ fmtMd(c.lastMeeting.time) }}<small>{{ c.lastMeeting.title }}</small>
            </span>
            <span v-if="!c.nextDue && !c.lastMeeting" class="muted"><i class="ri-information-line" aria-hidden="true"></i>{{ $t('还没有会议和任务') }}</span>
          </span>
          <span class="mm-pcard__foot">
            <PersonChip :name="c.ownerName" />
            <small>{{ $t('负责人') }}</small>
          </span>
        </button>
      </div>
    </template>

    <ProjectCreateDialog :open="createOpen" @close="createOpen = false" @created="onCreated" />
  </div>
</template>

<script setup lang="ts">
/**
 * 项目页签：一级页 = 搜索 + 进行中 / 结项中 / 已归档 筛选与计数 + 新建项目 + 项目卡片；
 * 点卡片进二级页 = 项目详情（占满整页，左上角回到全部项目；再点一次「项目」页签也回去）。2.1.1 前是左列卡片 + 右侧详情。
 * 首页待办 / 通知点进来：mmNav.link = { kind:'project' | 'project_summary' | 'report', id } → 打开对应项目与页签。
 * 2.2.0：列表按「标题 + 新建 ｜ 搜索与筛选 ｜ 卡片」三层；搜索和状态筛选放在 mmViewState，从项目里点去别处再「返回」时还在
 * （mmNav.back = 返回带回来的：不清搜索）。打开项目时 setMmHere 记下当前对象（内页签也跟着记），关掉时清掉。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmProject, MmProjectStatus } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import ProjectDetail from './ProjectDetail.vue';
import ProjectCreateDialog from './ProjectCreateDialog.vue';
import MmCrumbs from './MmCrumbs.vue';
import PersonChip from './PersonChip.vue';
import { fmtMd } from './meetingUi';
import { PROJECT_STATUS_LABEL, errorMessage, mm, mmBack, mmBackInline, mmBackLabel, mmBoot, mmNav, mmRole, mmViewState, onMmEvent, setMmHere } from './shared';
import { useAssistFocus } from './assistBus';
import { pct, ratioPct, resolveProjectLink, type ProjectTabKey } from './pagesLogic';
import '../service-settlement/styles.css';

interface ProjectCard {
  id: string; name: string; desc?: string; status: MmProjectStatus; ownerName: string; done: number; total: number; overdue: number; rate: number;
  memberCount?: number; meetingCount?: number; objections?: number; inFlowMeetings?: number;
  nextDue?: { id: string; title: string; due: string; overdue: boolean };
  lastMeeting?: { id: string; title: string; time: number };
}

const STATUSES: MmProjectStatus[] = ['active', 'closing', 'archived'];
const EMPTY: Record<MmProjectStatus, string> = {
  active: i18nT('没有进行中的项目'),
  closing: i18nT('没有结项中的项目'),
  archived: i18nT('没有已归档的项目'),
};

const notif = useNotificationStore();
const cards = ref<ProjectCard[]>([]);
const status = mmViewState<MmProjectStatus>('projects.status', () => 'active');
const q = mmViewState<string>('projects.q', () => '');
const selectedId = ref('');
/** 详情载入后拿到的项目名（路径用；列表里没有这个项目时也有名字） */
const detailName = ref('');
const detailSeq = ref(0);
// 会议助手（2.5.0）：正在看这个项目
useAssistFocus(() => {
  if (!selectedId.value) return {};
  const name = detailName.value || cards.value.find((c) => c.id === selectedId.value)?.name || '';
  return { projectId: selectedId.value, label: name ? i18nT('项目「{p}」', { p: name }) : i18nT('项目') };
});
const focus = ref<{ tab: ProjectTabKey; reportId?: string; seq: number } | null>(null);
const createOpen = ref(false);
const loading = ref(false);
const error = ref('');
const rootEl = ref<HTMLElement | null>(null);

const emit = defineEmits<{ (e: 'role', label: string): void }>();

/** 顶部身份胶囊：选中项目时显示我在这个项目上的角色 */
function setRole(label: string): void {
  mmRole.value = label;
  emit('role', label);
}
watch(selectedId, (id, prev) => {
  if (!id) setRole('');
  if (id !== prev) detailName.value = '';
});

const counts = computed(() => Object.fromEntries(STATUSES.map((s) => [s, cards.value.filter((c) => c.status === s).length])) as Record<MmProjectStatus, number>);
const shown = computed(() => {
  const k = q.value.trim().toLowerCase();
  return cards.value.filter((c) => c.status === status.value && (!k || `${c.name} ${c.ownerName}`.toLowerCase().includes(k)));
});
/** 当前状态下没有项目时，「看…的项目」去的那一栏：有项目的第一个状态 */
const otherStatus = computed(() => STATUSES.find((s) => s !== status.value && counts.value[s] > 0) ?? null);
// 详情页自己带「返回…」：外壳那一行让出来（卸载时还回去）
watch(selectedId, (id) => { mmBackInline.value = !!id; }, { immediate: true });
onBeforeUnmount(() => { mmBackInline.value = false; });
const crumbName = computed(() => detailName.value || cards.value.find((c) => c.id === selectedId.value)?.name || '');
const cardPct = (c: ProjectCard) => (typeof c.rate === 'number' && Number.isFinite(c.rate) ? pct(c.rate) : ratioPct(c.done, c.total));

async function loadList(): Promise<void> {
  loading.value = true;
  try {
    const list = await mm<ProjectCard[]>('project.list', {});
    cards.value = Array.isArray(list) ? list : [];
    error.value = '';
    ensureSelection();
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
}

let firstLoad = true;
/**
 * 列表刷新后：打开着的项目状态变了（发起结项 → 结项中、审核通过 → 已归档）就把筛选跟过去，回到卡片页时停在它那一栏；
 * 第一次打开时当前筛选没有项目，就换到有项目的那一栏。不再自动打开第一个项目（2.1.1：默认是卡片页）。
 * 打开着的项目不在列表里（权限 / 刚变动 / 从首页点进来）：保持打开，由详情页报错。
 */
function ensureSelection(): void {
  const cur = cards.value.find((c) => c.id === selectedId.value);
  if (cur) {
    if (cur.status !== status.value) status.value = cur.status;
    firstLoad = false;
    return;
  }
  if (firstLoad && !counts.value[status.value]) {
    const s = STATUSES.find((x) => counts.value[x] > 0);
    if (s) status.value = s;
  }
  firstLoad = false;
}

/** 进二级页：页面已经往下滚过（卡片多），把详情顶到可见处 */
function select(id: string): void {
  selectedId.value = id;
  focus.value = null;
  setMmHere({ kind: 'project', id });
  void nextTick(() => {
    const el = rootEl.value;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  });
}

/** 回到卡片页：焦点落回刚才那张卡片（键盘用户不用从头找） */
function back(): void {
  const id = selectedId.value;
  selectedId.value = '';
  focus.value = null;
  setMmHere(null);
  if (!id) return;
  void nextTick(() => {
    rootEl.value?.querySelector<HTMLElement>(`[data-test="mm-project-card-${id}"]`)?.focus();
  });
}

/** 报告链接只给了一个 id：它是项目 id 就直接开；否则在我参与的项目里找哪个项目有这份报告 */
async function findProjectOfReport(reportId: string): Promise<string> {
  if (cards.value.some((c) => c.id === reportId)) return reportId;
  for (const c of cards.value) {
    try {
      const r = await mm<{ project: MmProject }>('project.get', { id: c.id });
      if (r?.project?.weeklyReports?.some((x) => x.id === reportId) || r?.project?.summary?.id === reportId) return c.id;
    } catch { /* 跳过没权限的 */ }
  }
  return '';
}

async function handleNav(): Promise<void> {
  const nav = mmNav.value;
  if (nav.tab !== 'projects') return;
  // 点「项目」页签（没带要打开的项目）：在二级页就回到卡片页
  if (!nav.link) {
    if (selectedId.value) back();
    return;
  }
  const target = resolveProjectLink(nav.link);
  if (!target) return;
  let projectId = target.projectId || '';
  let reportId = target.reportId;
  if (nav.link?.kind === 'report' && !nav.link.anchor) {
    projectId = await findProjectOfReport(nav.link.id);
    if (projectId === nav.link.id) reportId = undefined;
  }
  if (!projectId) {
    notif.warn(i18nT('没找到要打开的项目或报告'));
    return;
  }
  const card = cards.value.find((c) => c.id === projectId);
  if (card) status.value = card.status;
  // 「返回」带回来的不清搜索（回到列表时还是原来的筛选）；别处点进来的清掉，免得打开的项目在列表里被搜索词藏起来
  if (!nav.back) q.value = '';
  selectedId.value = projectId;
  focus.value = { tab: target.tab, reportId, seq: nav.seq };
  setMmHere(nav.link ?? null);
}

/** 详情里换了内页签：当前对象跟着换（从这里点去别处再「返回」，回到的是这个内页签） */
function onDetailTab(tab: ProjectTabKey): void {
  const id = selectedId.value;
  if (!id) return;
  setMmHere(tab === 'summary' ? { kind: 'project_summary', id } : tab === 'reports' ? { kind: 'report', id } : tab === 'decisions' ? { kind: 'project', id, anchor: 'decisions' } : { kind: 'project', id });
}
watch(() => mmNav.value.seq, () => { void handleNav(); });

async function onCreated(p: MmProject): Promise<void> {
  createOpen.value = false;
  notif.success(i18nT('项目已创建'));
  status.value = 'active';
  q.value = '';
  await loadList();
  if (p?.id) select(p.id);
}

let timer: ReturnType<typeof setTimeout> | null = null;
let off: (() => void) | null = null;
let lastReloadAt = 0;
/** 数据变了：合并短时间内的多次触发（自己订阅的事件 + 外壳调 refresh）只拉一次 */
function scheduleReload(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    lastReloadAt = Date.now();
    void loadList();
    detailSeq.value += 1;
  }, 250);
}
/** 外壳在数据变化 / 切换身份后调用 */
function refresh(): void {
  if (timer || Date.now() - lastReloadAt < 800) return;
  scheduleReload();
}
defineExpose({ refresh });

let disposed = false;
onMounted(async () => {
  lastReloadAt = Date.now();
  await loadList();
  if (disposed) return;
  await handleNav();
  if (disposed) return;
  off = onMmEvent((ev) => {
    if (ev.type !== 'changed' || !['all', 'project', 'task', 'meeting', 'org'].includes(ev.scope)) return;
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
.mm-projects { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
/* 列表模板（2.2.0）：标题 + 新建一行，搜索与状态筛选一行，滚动卡片时吸顶保留 */
.mm-pagehead {
  position: sticky;
  top: var(--mm-head-h, 0px);
  z-index: 12;
  display: grid;
  gap: 12px;
  margin: -20px -28px 0;
  padding: 20px 28px 12px;
  background: color-mix(in srgb, var(--color-bg-primary, var(--color-bg, #f6f7f8)) 94%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.mm-pagehead__title { display: flex; align-items: center; gap: 12px 16px; flex-wrap: wrap; }
.mm-pagehead__text { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; min-width: 0; }
.mm-pagehead__text h2 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
.mm-pagehead__text p { margin: 0; font-size: 13px; color: var(--color-text-muted); }
.mm-pagehead__filters { display: flex; align-items: center; gap: 10px 12px; flex-wrap: wrap; }
.mm-pagehead .grow { flex: 1; }
.mm-search {
  display: flex; align-items: center; gap: 7px; flex: 0 1 280px; min-width: 200px; height: 34px; padding: 0 11px;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-card); color: var(--color-text-muted);
  transition: border-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-search input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font: inherit; font-size: 13px; color: var(--color-text-primary); }
.mm-search:focus-within { border-color: var(--color-brand); box-shadow: var(--mm-ring); }
.mm-plist__filters { display: flex; gap: 6px; flex-wrap: wrap; }
.mm-plist__filters button {
  height: 30px; padding: 0 13px; border-radius: var(--radius-pill); border: 1px solid var(--mm-line, var(--color-border));
  background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12.5px; font-weight: 500;
  cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-plist__filters button:hover:not(.on) { border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); color: var(--color-text-primary); }
.mm-plist__filters button:active { transform: scale(0.97); }
.mm-plist__filters button em { font-style: normal; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-plist__filters button.on { background: var(--color-text-primary); border-color: var(--color-text-primary); color: var(--color-bg-card); font-weight: 600; }
.mm-plist__filters button.on em { color: inherit; opacity: .78; }
.mm-plist__filters button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
/* 卡片网格：窗口多宽排多少列，每张至少 280px */
.mm-pgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(288px, 1fr)); gap: 14px; animation: mm-view-enter 200ms var(--mm-ease-out) both; }
.mm-pcard {
  display: grid; gap: 12px; align-content: start; min-width: 0; padding: 18px 20px;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-6); background: var(--color-bg-card);
  box-shadow: var(--mm-shadow-card); cursor: pointer; font: inherit; color: var(--color-text-primary); text-align: start;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-pcard:hover { border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); box-shadow: var(--mm-shadow-hover); }
.mm-pcard:active { transform: scale(0.988); }
.mm-pcard:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-pcard__top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.mm-pcard__top strong { flex: 1; min-width: 0; font-size: 15px; font-weight: 650; letter-spacing: -.01em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-pcard__over { padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, transparent); white-space: nowrap; }
.mm-pcard__ico { width: 28px; height: 28px; flex: none; border-radius: var(--radius-3); display: grid; place-items: center; font-size: 15px; }
.mm-pcard__ico.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-pcard__ico.bad { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-pcard__warn { padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, transparent); white-space: nowrap; }
.mm-pcard__desc { font-size: 12.5px; line-height: 1.55; color: var(--color-text-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: calc(1.55em * 2); }
.mm-pcard__desc.empty { color: var(--color-text-muted); }
.mm-pcard__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 10px 0; border-block: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-pcard__stats > span { display: grid; gap: 2px; min-width: 0; }
.mm-pcard__stats b { font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
.mm-pcard__stats b i { font-style: normal; font-size: 13px; font-weight: 600; color: var(--color-text-secondary); }
.mm-pcard__stats small { font-size: 11.5px; color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-pcard__facts { display: grid; gap: 4px; font-size: 12.5px; color: var(--color-text-secondary); min-width: 0; }
.mm-pcard__facts > span { display: flex; align-items: baseline; gap: 5px; min-width: 0; white-space: nowrap; font-variant-numeric: tabular-nums; }
.mm-pcard__facts > span.bad { color: var(--color-danger); }
.mm-pcard__facts > span.muted { color: var(--color-text-muted); }
.mm-pcard__facts i { flex: none; }
.mm-pcard__facts small { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--color-text-primary); font-size: 12.5px; margin-inline-start: 4px; }
.mm-pcard__foot { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-text-muted); }
.mm-pcard__bot { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.mm-pcard__bot em { font-style: normal; color: var(--color-text-muted); font-variant-numeric: tabular-nums; min-width: 34px; text-align: end; }
.mm-bar { flex: 1; height: 5px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-bar.bad b { background: var(--color-danger); }
.mm-projects__none { display: grid; justify-items: center; align-content: center; gap: 10px; min-height: 300px; margin: 0; border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-6); background: var(--color-bg-card); color: var(--color-text-secondary); font-size: 13px; }
.mm-projects__none > i { font-size: 34px; color: var(--color-text-muted); opacity: .6; }
.mm-projects__none p { margin: 0; }
.mm-projects__none p strong { font-size: 14.5px; color: var(--color-text-primary); }
.mm-projects__none small { max-width: 420px; text-align: center; font-size: 12.5px; line-height: 1.6; color: var(--color-text-muted); }
/* 二级页 */
.mm-projects__crumb { display: flex; align-items: center; gap: 2px; min-width: 0; }
.mm-projects__sep { color: var(--color-text-muted); font-size: 14px; }
[dir='rtl'] .mm-projects__sep { transform: scaleX(-1); }
.mm-projects__back {
  display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px 0 7px; margin-inline-start: -7px;
  border: none; border-radius: var(--radius-3); background: none; font: inherit; font-size: 13px; font-weight: 500; color: var(--color-text-secondary); cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-projects__back:hover { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-projects__back:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-projects__back > i { font-size: 16px; transition: transform var(--mm-t-fast) var(--mm-ease-out); }
.mm-projects__back:hover > i { transform: translateX(-2px); }
[dir='rtl'] .mm-projects__back > i { transform: scaleX(-1); }
[dir='rtl'] .mm-projects__back:hover > i { transform: scaleX(-1) translateX(-2px); }
.mm-projects__detail { min-width: 0; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-6); background: var(--color-bg-card); box-shadow: var(--mm-shadow-card); min-height: 480px; animation: mm-view-enter 210ms var(--mm-ease-out) both; }
@media (prefers-reduced-motion: reduce) {
  .mm-pgrid, .mm-projects__detail { animation: mm-overlay-in 120ms ease both; }
  .mm-pcard:active, .mm-plist__filters button:active, .mm-projects__back:hover > i { transform: none; }
}
</style>
