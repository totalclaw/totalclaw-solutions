<template>
  <section class="mm-pd" :style="headH ? { '--mm-pd-head-h': `${headH}px` } : undefined" data-test="mm-project-detail">
    <p v-if="loading && !d" class="mm-pd__loading"><i class="ri-loader-4-line spin"></i>{{ $t('加载中…') }}</p>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <template v-if="d && p">
      <!-- 详情模板（2.2.0）第 1 层 概要：名称 + 状态（带说明）+ 进度条 + 负责人与成员（sticky，滚动时始终可见） -->
      <header ref="headEl" class="mm-pd__head">
        <div class="mm-pd__titlerow">
          <h3 :title="p.desc || undefined">{{ p.name }}</h3>
          <TermTip :term="`project:${p.status}`"><span class="mm-tag" :class="projectTone(p.status)" data-test="mm-project-status">{{ PROJECT_STATUS_LABEL[p.status] }}</span></TermTip>
          <span class="grow"></span>
          <ol class="mm-steps" :aria-label="$t('项目状态')">
            <template v-for="(s, i) in PROJECT_STEPS" :key="s">
              <li v-if="i > 0" class="mm-steps__line" :class="{ done: i <= stepIdx }" aria-hidden="true"></li>
              <li class="mm-steps__step" :class="{ done: i < stepIdx, on: i === stepIdx }" :aria-current="i === stepIdx ? 'step' : undefined">
                <i aria-hidden="true"></i>{{ PROJECT_STATUS_LABEL[s] }}
              </li>
            </template>
          </ol>
          <div ref="moreEl" class="mm-more">
            <button type="button" class="mm-more__btn" :aria-label="$t('更多')" :aria-expanded="menuOpen" data-test="mm-project-more" @click.stop="menuOpen = !menuOpen"><i class="ri-more-fill"></i></button>
            <Transition name="mm-pop">
              <div v-if="menuOpen" class="mm-more__menu" role="menu">
                <button type="button" role="menuitem" :disabled="!d.can.editMembers" data-test="mm-project-edit-members" @click="menuOpen = false; membersOpen = true"><i class="ri-team-line"></i>{{ $t('编辑成员') }}</button>
                <button type="button" role="menuitem" @click="menuOpen = false; load()"><i class="ri-refresh-line"></i>{{ $t('刷新') }}</button>
                <!-- 还有没办完的事：结项是收尾动作，收进「更多」，并写明还差几项（点了照样走结项检查、列出未完成事项） -->
                <button v-if="canClose && !closeReady" type="button" role="menuitem" :disabled="busy" data-test="mm-project-close" @click="menuOpen = false; closeProject()">
                  <i class="ri-flag-2-line"></i>{{ $t('发起结项') }}<small class="mm-more__note" data-test="mm-project-close-left">{{ $t('还有 {n} 项未完成', { n: openBlockers }) }}</small>
                </button>
              </div>
            </Transition>
          </div>
          <!-- 事情都办完了（会议已派发 / 结束、任务完成 / 取消、没有异议）才把「发起结项」摆成主按钮 -->
          <button v-if="canClose && closeReady" type="button" class="ss-btn primary" :disabled="busy" data-test="mm-project-close" @click="closeProject">
            <i :class="busy ? 'ri-loader-4-line spin' : 'ri-flag-2-line'"></i>{{ $t('发起结项') }}
          </button>
        </div>
        <!-- 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） -->
        <div class="mm-pd__metarow">
          <p class="mm-pd__meta">
            <TermTip term="role:projectOwner">{{ $t('负责人 {name}', { name: d.ownerName }) }}</TermTip>
            <span>{{ $t('· {n} 位成员 · {date} 创建', { n: d.members.length, date: fmtDate(p.createdAt) }) }}</span>
          </p>
          <div v-if="d.members.length" class="mm-avs" role="list" :aria-label="$t('成员')" data-test="mm-project-members">
            <i
              v-for="m in shownMembers"
              :key="m.id"
              role="listitem"
              :class="{ owner: m.id === p.ownerId }"
              :style="{ background: avatarOf(m.name).color }"
              :title="m.id === p.ownerId ? $t('{name}（负责人）', { name: m.name }) : m.name"
              :aria-label="m.name"
            >{{ avatarOf(m.name).text }}</i>
            <i v-if="moreMembers.length" role="listitem" class="more" :title="moreMembers.map((m) => m.name).join(listSep)" data-test="mm-project-members-more">+{{ moreMembers.length }}</i>
          </div>
        </div>
      </header>

      <!-- 结项检查不通过：列出未完成事项 -->
      <section v-if="closeFail" class="mm-pd__fail" data-test="mm-close-fail">
        <header>
          <strong>{{ $t('结项检查未通过，还有 {n} 项未完成', { n: closeFail.length }) }}</strong>
          <button type="button" class="mm-x" :aria-label="$t('关闭')" @click="closeFail = null"><i class="ri-close-line"></i></button>
        </header>
        <p class="ss-muted">{{ $t('结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。') }}</p>
        <ul class="mm-block-list">
          <li v-for="it in closeFail" :key="`${it.kind}-${it.id}`">
            <span class="mm-tag" :class="blockerView(it, d.tasks, { canArbitrate: !!d.can.close }).tone">{{ blockerView(it, d.tasks, { canArbitrate: !!d.can.close }).chip }}</span>
            <span class="t">{{ it.title }}<small> · {{ it.reason }}</small></span>
            <button type="button" class="ss-link" @click="openLink(blockerView(it, d.tasks, { canArbitrate: !!d.can.close }).link)">{{ blockerView(it, d.tasks, { canArbitrate: !!d.can.close }).action }} <i class="ri-arrow-right-s-line"></i></button>
          </li>
        </ul>
      </section>

      <nav class="mm-pd__tabs" role="tablist">
        <button v-for="tb in tabs" :key="tb.key" type="button" role="tab" :aria-selected="tab === tb.key" :class="{ on: tab === tb.key }" :data-test="`mm-pd-tab-${tb.key}`" @click="pickTab(tb.key)">
          {{ tb.title }}<em v-if="tb.count !== undefined">{{ tb.count }}</em>
        </button>
      </nav>

      <!-- 第 2 层 正文：甘特图 / 进度报告 / 总结报告 / 决议记录（2.3.0：决议记录从总结报告下面的折叠块挪成页签） -->
      <div :key="tab" class="mm-pd__pane">
        <ProjectGantt v-if="tab === 'gantt'" :meetings="d.meetings" :tasks="d.tasks" />
        <ProjectReports v-else-if="tab === 'reports'" :project="p" :focus-report-id="focusReportId" :can-generate="d.can.generateReport ?? p.status !== 'archived'" @changed="onChildChanged" />
        <ProjectSummary v-else-if="tab === 'summary'" :project="p" :can="d.can" :members="d.members" :generating="!!d.summaryGenerating" :is-owner="isOwner" @changed="onChildChanged" />

        <!-- 决议记录：各场会议定下的事，新的在前，点会议名回到那场会 -->
        <section v-else class="mm-pd__records" data-test="mm-project-records">
          <p class="mm-pd__records-lead">{{ $t('各场会议定下的事（会议纪要终审时确认的决议）') }}</p>
          <p v-if="!d.decisions?.length" class="mm-pd__records-empty" data-test="mm-project-records-empty">{{ $t('还没有决议。会议纪要终审定稿后，定下的事会出现在这里。') }}</p>
          <ul v-else class="mm-pd__decisions">
            <li v-for="(x, i) in d.decisions" :key="`${x.at}-${i}`" :data-test="`mm-project-decision-${i}`">
              <span class="t">{{ x.text }}</span>
              <button
                v-if="x.meetingId"
                type="button"
                class="mm-linkchip"
                :title="x.meetingTitle"
                :data-test="`mm-project-decision-meeting-${i}`"
                @click="openLink({ kind: 'meeting', id: x.meetingId })"
              ><i class="ri-calendar-event-line" aria-hidden="true"></i>{{ x.meetingTitle }}</button>
              <span v-else-if="x.meetingTitle" class="mm-linkchip plain"><i class="ri-calendar-event-line" aria-hidden="true"></i>{{ x.meetingTitle }}</span>
              <small>{{ fmtDate(x.at) }}</small>
            </li>
          </ul>
        </section>
      </div>
    </template>

    <ProjectMembersDialog
      v-if="d && p"
      :open="membersOpen"
      :project-id="p.id"
      :owner-id="p.ownerId"
      :member-ids="p.memberIds"
      :members="d.members"
      @close="membersOpen = false"
      @saved="onMembersSaved"
    />
  </section>
</template>

<script setup lang="ts">
/**
 * 项目详情（原型 04 右侧）：名称 + 状态、sticky 状态进度条（进行中—结项中—已归档）、··· 编辑成员、发起结项；
 * 负责人行带成员头像；页签 甘特图 / 进度报告 / 总结报告（2026-12-02：概览 / 会议 / 任务三个页签和统计条删掉，
 * 换成甘特图——会议、任务放在一条时间轴上总览；结项检查不通过时照样列出未完成事项）。
 * 2.2.0 详情模板：第 1 层 概要（名称、状态与负责人带一句话说明）· 第 2 层 正文（三个页签）· 第 3 层 记录（决议，默认收起）。
 * 载入后把项目名告诉上层（路径用），换页签时告诉上层（「返回」回到这个页签）。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  MmCloseCheckItem, MmMeetingStatus, MmPerson, MmProject, MmTaskView,
} from '../../../shared/meetingMgmt/types';
import { listSeparator, t as i18nT } from '../../i18n';
import { useDialog } from '../../composables/useDialog';
import { useNotificationStore } from '../../stores/notification';
import ProjectGantt from './ProjectGantt.vue';
import ProjectReports from './ProjectReports.vue';
import ProjectSummary from './ProjectSummary.vue';
import ProjectMembersDialog from './ProjectMembersDialog.vue';
import TermTip from './TermTip.vue';
import { PROJECT_STATUS_LABEL, avatarOf, errorMessage, fmtDate, mm, mmBoot, openLink } from './shared';
import {
  PROJECT_STEPS, blockerView, dedupeBlockers, projectRole, projectStepIndex, projectTone, type ProjectTabKey,
} from './pagesLogic';

interface ProjectGet {
  project: MmProject;
  ownerName: string;
  members: MmPerson[];
  meetings: Array<{ id: string; title: string; projectName: string; time: number; status: MmMeetingStatus; needsMe: boolean; confirmText?: string }>;
  tasks: MmTaskView[];
  stats: { meetings: number; done: number; total: number; overdue: number; objections: number; weekRate: number };
  deptProgress: Array<{ deptId: string; name: string; done: number; total: number }>;
  decisions: Array<{ text: string; at: number; meetingTitle: string; meetingId?: string }>;
  closeBlockers: MmCloseCheckItem[];
  /** 总结报告正在后台生成 */
  summaryGenerating?: boolean;
  can: { editMembers?: boolean; close?: boolean; reviewSummary?: boolean; createMeeting?: boolean; generateReport?: boolean };
}

const props = withDefaults(defineProps<{
  projectId: string;
  refreshSeq?: number;
  /** 外部要求切到某个页签（首页 / 通知点进来）；seq 变了才生效 */
  focus?: { tab: ProjectTabKey; reportId?: string; seq: number } | null;
}>(), { refreshSeq: 0, focus: null });
const emit = defineEmits<{
  (e: 'changed'): void;
  (e: 'role', label: string): void;
  /** 载入后的项目名 */
  (e: 'loaded', name: string): void;
  /** 用户换了内页签（外部 focus 带进来的不算） */
  (e: 'tab', tab: ProjectTabKey): void;
}>();

const dialog = useDialog();
const notif = useNotificationStore();
const d = ref<ProjectGet | null>(null);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
const tab = ref<ProjectTabKey>('gantt');
const focusReportId = ref('');
const closeFail = ref<MmCloseCheckItem[] | null>(null);
const menuOpen = ref(false);
const membersOpen = ref(false);
const moreEl = ref<HTMLElement | null>(null);

const p = computed(() => d.value?.project ?? null);
const stepIdx = computed(() => (p.value ? projectStepIndex(p.value.status) : 0));
const canClose = computed(() => !!d.value?.can.close && p.value?.status === 'active');
/** 结项检查还没过的事项数（project.get 对进行中的项目按结项同一套规则算好；同一件事多条只算一次） */
const openBlockers = computed(() => dedupeBlockers(d.value?.closeBlockers).length);
const closeReady = computed(() => openBlockers.value === 0);
const isOwner = computed(() => !!p.value && p.value.ownerId === mmBoot.value?.me.person?.id);
const tabs = computed(() => [
  { key: 'gantt' as const, title: i18nT('甘特图'), count: undefined as number | undefined },
  { key: 'reports' as const, title: i18nT('进度报告'), count: p.value?.weeklyReports?.length ?? 0 as number | undefined },
  { key: 'summary' as const, title: i18nT('总结报告'), count: undefined as number | undefined },
  { key: 'decisions' as const, title: i18nT('决议记录'), count: d.value?.decisions?.length ?? 0 as number | undefined },
]);
/** 头像最多摆 10 个（负责人排第一），其余收成「+N」，悬停看名字 */
const MAX_AVATARS = 10;
const listSep = listSeparator();
const orderedMembers = computed(() => {
  const list = d.value?.members ?? [];
  const owner = p.value?.ownerId;
  return [...list.filter((m) => m.id === owner), ...list.filter((m) => m.id !== owner)];
});
const shownMembers = computed(() => (orderedMembers.value.length > MAX_AVATARS ? orderedMembers.value.slice(0, MAX_AVATARS - 1) : orderedMembers.value));
const moreMembers = computed(() => orderedMembers.value.slice(shownMembers.value.length));

let reqSeq = 0;
let unmounted = false;
async function load(): Promise<void> {
  const id = props.projectId;
  if (!id) return;
  const my = ++reqSeq;
  loading.value = true;
  try {
    const r = await mm<ProjectGet>('project.get', { id });
    if (unmounted || my !== reqSeq || id !== props.projectId) return;
    d.value = r;
    emit('role', projectRole(r.project, mmBoot.value?.me.person?.id));
    if (r?.project?.name) emit('loaded', r.project.name);
    error.value = '';
  } catch (e) {
    if (!unmounted && my === reqSeq) error.value = errorMessage(e);
  } finally {
    if (!unmounted && my === reqSeq) loading.value = false;
  }
}

watch(() => props.projectId, () => {
  d.value = null;
  closeFail.value = null;
  menuOpen.value = false;
  membersOpen.value = false;
  focusReportId.value = '';
  tab.value = 'gantt';
  void load();
}, { immediate: true });
watch(() => props.refreshSeq, () => { void load(); });
function pickTab(k: ProjectTabKey): void {
  if (tab.value === k) return;
  tab.value = k;
  emit('tab', k);
}
watch(() => props.focus?.seq, () => {
  if (!props.focus) return;
  tab.value = props.focus.tab;
  focusReportId.value = props.focus.reportId || '';
}, { immediate: true });

async function closeProject(): Promise<void> {
  if (!p.value || busy.value) return;
  const targetId = p.value.id;
  const ok = await dialog.confirm({
    title: i18nT('发起结项'),
    message: i18nT('先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。'),
    confirmLabel: i18nT('检查并结项'),
  });
  if (!ok || unmounted || props.projectId !== targetId) return;
  busy.value = true;
  error.value = '';
  try {
    const r = await mm<{ ok: boolean; items: MmCloseCheckItem[] }>('project.close', { id: targetId });
    if (unmounted) return;
    if (props.projectId !== targetId) { emit('changed'); return; }
    if (r?.ok) {
      closeFail.value = null;
      notif.success(i18nT('结项检查通过，项目进入结项中，AI 正在生成总结报告'));
      tab.value = 'summary';
    } else {
      closeFail.value = dedupeBlockers(r?.items);
    }
    await load();
    emit('changed');
  } catch (e) {
    if (!unmounted && props.projectId === targetId) error.value = errorMessage(e);
  } finally {
    if (!unmounted) busy.value = false;
  }
}

/** 报告 / 总结有动作（生成、审核归档）：详情重拉，左侧列表的状态与计数也跟着刷新 */
async function onChildChanged(): Promise<void> {
  await load();
  emit('changed');
}

async function onMembersSaved(): Promise<void> {
  membersOpen.value = false;
  notif.success(i18nT('成员已更新'));
  await load();
  emit('changed');
}

function onDocClick(ev: MouseEvent): void {
  if (menuOpen.value && moreEl.value && !moreEl.value.contains(ev.target as Node)) menuOpen.value = false;
}
onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => { unmounted = true; document.removeEventListener('click', onDocClick); });

/** 吸顶的项目头有多高：放进 --mm-pd-head-h，总结助手（右栏，sticky）停在它下面 */
const headEl = ref<HTMLElement | null>(null);
const headH = ref(0);
let headRo: ResizeObserver | null = null;
watch(headEl, (h) => {
  headRo?.disconnect();
  headRo = null;
  headH.value = Math.round(h?.getBoundingClientRect().height ?? 0);
  if (!h || typeof ResizeObserver === 'undefined') return;
  headRo = new ResizeObserver(() => { headH.value = Math.round(h.getBoundingClientRect().height); });
  headRo.observe(h);
}, { flush: 'post' });
onBeforeUnmount(() => { headRo?.disconnect(); headRo = null; });
</script>

<style scoped>
.mm-pd { display: grid; gap: 16px; align-content: start; min-width: 0; }
.mm-pd > .ss-note { margin: 0 26px; }
.mm-pd__loading { margin: 0; padding: 24px; color: var(--color-text-secondary); display: flex; gap: 6px; align-items: center; }
.mm-pd__head {
  position: sticky; top: var(--mm-head-h, 0px); z-index: 2; display: grid; gap: 6px; padding: 20px 26px 12px;
  background: color-mix(in srgb, var(--color-bg-card) 92%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-6) var(--radius-6) 0 0;
}
.mm-pd__titlerow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mm-pd__titlerow h3 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
.mm-pd__titlerow .grow { flex: 1; }
.mm-pd__metarow { display: flex; align-items: center; gap: 6px 14px; flex-wrap: wrap; min-height: 28px; }
.mm-pd__meta { margin: 0; color: var(--color-text-muted); font-size: 13px; display: inline-flex; align-items: baseline; flex-wrap: wrap; gap: 4px; }
.mm-steps { list-style: none; margin: 0 4px 0 0; padding: 0; display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--color-text-muted); }
.mm-steps__step { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.mm-steps__step i { width: 8px; height: 8px; border-radius: 50%; background: var(--color-border); display: inline-block; transition: background-color var(--mm-t-base) ease, box-shadow var(--mm-t-base) ease; }
.mm-steps__step.done { color: var(--color-text-secondary); }
.mm-steps__step.done i { background: color-mix(in srgb, var(--color-brand) 55%, var(--color-border)); }
.mm-steps__step.on { color: var(--color-brand); font-weight: 650; }
.mm-steps__step.on i { background: var(--color-brand); box-shadow: 0 0 0 3px var(--color-brand-subtle); }
.mm-steps__line { width: 24px; height: 1px; background: var(--mm-line-soft, var(--color-border-subtle)); transition: background-color var(--mm-t-base) ease; }
.mm-steps__line.done { background: var(--color-brand); }
.mm-more { position: relative; }
.mm-more__btn {
  width: 34px; height: 34px; border-radius: var(--radius-4); border: 1px solid var(--mm-line, var(--color-border));
  background: var(--color-bg-card); color: var(--color-text-secondary); cursor: pointer; font-size: 17px; display: grid; place-items: center;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-more__btn:hover { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 5%, var(--color-bg-card)); }
.mm-more__btn:active { transform: scale(0.95); }
.mm-more__menu {
  position: absolute; inset-inline-end: 0; top: calc(100% + 6px); z-index: 5; min-width: 190px; padding: 5px;
  border-radius: var(--radius-4); border: 1px solid var(--mm-line, var(--color-border));
  background: var(--color-bg-elevated, var(--color-bg-card)); box-shadow: var(--mm-shadow-pop);
  display: grid; gap: 1px; transform-origin: top right;
}
[dir='rtl'] .mm-more__menu { transform-origin: top left; }
.mm-more__menu button { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border: none; background: none; border-radius: var(--radius-3); font: inherit; font-size: 13px; color: var(--color-text-primary); cursor: pointer; text-align: left; transition: background-color var(--mm-t-fast) ease; }
.mm-more__menu button:hover:not(:disabled) { background: var(--color-bg-hover); }
.mm-more__menu button:disabled { opacity: .5; cursor: not-allowed; }
.mm-more__note { margin-inline-start: auto; padding-inline-start: 12px; font-size: 11.5px; color: var(--color-warning); white-space: nowrap; }
.mm-pd__fail { margin: 0 26px; display: grid; gap: 8px; padding: 14px 16px; border-radius: var(--radius-5); border: 1px solid color-mix(in srgb, var(--color-danger) 32%, var(--color-border)); background: color-mix(in srgb, var(--color-danger) 5%, var(--color-bg-card)); animation: mm-reveal-enter 180ms var(--mm-ease-out) both; }
.mm-pd__fail header { display: flex; align-items: center; justify-content: space-between; color: var(--color-danger); }
.mm-pd__fail .ss-muted { margin: 0; }
.mm-x { border: none; background: none; color: var(--color-text-secondary); cursor: pointer; font-size: 16px; border-radius: var(--radius-2); padding: 2px; transition: background-color var(--mm-t-fast) ease; }
.mm-x:hover { background: var(--color-bg-hover); }
.mm-pd__tabs { display: flex; gap: 22px; margin: 2px 26px 0; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-pd__tabs button {
  position: relative; height: 40px; padding: 0 2px; border: none; background: none; font: inherit; font-size: 14px; font-weight: 500;
  color: var(--color-text-secondary); cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
  transition: color var(--mm-t-fast) ease;
}
.mm-pd__tabs button:hover { color: var(--color-text-primary); }
.mm-pd__tabs button em { font-style: normal; font-size: 11px; padding: 0 6px; border-radius: var(--radius-pill); background: var(--color-bg-hover); color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-pd__tabs button::after {
  content: ''; position: absolute; inset-inline: 0; bottom: -1px; height: 2px; border-radius: 2px 2px 0 0;
  background: var(--color-brand); opacity: 0; transform: scaleX(0.4);
  transition: opacity 180ms var(--mm-ease-out), transform 200ms var(--mm-ease-out);
}
.mm-pd__tabs button.on { color: var(--color-brand); font-weight: 650; }
.mm-pd__tabs button.on::after { opacity: 1; transform: scaleX(1); }
.mm-pd__pane { margin: 0 26px 26px; min-width: 0; animation: mm-view-enter 190ms var(--mm-ease-out) both; }
/* 第 3 层 记录：默认收起，用顶部分隔线代替套框 */
.mm-pd__records { display: grid; gap: 10px; }
.mm-pd__records-lead { margin: 0; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-pd__records-empty { margin: 0; padding: 18px; border-radius: var(--radius-4); border: 1px dashed var(--mm-line, var(--color-border)); color: var(--color-text-secondary); font-size: 13px; text-align: center; }
.mm-pd__decisions { list-style: none; margin: 0; padding: 0; display: grid; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); overflow: hidden; animation: mm-reveal-enter 180ms var(--mm-ease-out) both; }
.mm-pd__decisions li { display: flex; align-items: center; gap: 10px; padding: 10px 14px; font-size: 13px; min-width: 0; }
.mm-pd__decisions li + li { border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-pd__decisions li::before { content: ''; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--color-brand); }
.mm-pd__decisions .t { flex: 1; min-width: 0; line-height: 1.5; overflow-wrap: anywhere; }
.mm-pd__decisions small { color: var(--color-text-muted); font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; }
/* 关联的会议 / 任务：全工作台同一种小标签（BoardAsk 里同款） */
.mm-linkchip {
  display: inline-flex; align-items: center; gap: 4px; max-width: 240px; height: 24px; padding: 0 8px; border-radius: var(--radius-pill); flex: none;
  border: 1px solid color-mix(in srgb, var(--color-brand) 26%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 5%, var(--color-bg-card));
  color: var(--color-brand); font: inherit; font-size: 12px; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease;
}
.mm-linkchip:hover { background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 44%, var(--color-border)); }
.mm-linkchip:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-linkchip.plain { cursor: default; color: var(--color-text-secondary); border-color: var(--mm-line-soft, var(--color-border-subtle)); background: var(--color-bg-hover); }
.mm-pd h4 { margin: 0 0 10px; font-size: 14.5px; display: flex; align-items: baseline; gap: 8px; }
.mm-pd h4 small { font-size: 12.5px; font-weight: 400; color: var(--color-text-muted); }
.mm-block-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.mm-block-list li { display: flex; align-items: center; gap: 10px; font-size: 13px; }
.mm-block-list .t { flex: 1; min-width: 0; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-height: 1.5; overflow-wrap: anywhere; }
.mm-block-list .t small { color: var(--color-text-muted); font-size: 12.5px; }
.mm-block-list .ss-link { display: inline-flex; align-items: center; white-space: nowrap; }
.mm-avs { display: flex; align-items: center; padding-inline-start: 6px; }
.mm-avs i { width: 26px; height: 26px; border-radius: 50%; display: inline-grid; place-items: center; color: var(--color-on-accent, #fff); font-style: normal; font-size: 11px; font-weight: 700; border: 2px solid var(--color-bg-card); margin-inline-start: -6px; cursor: default; }
.mm-avs i.owner { box-shadow: 0 0 0 2px var(--color-brand); position: relative; z-index: 1; }
.mm-avs i.more { background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 11px; }
.mm-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; white-space: nowrap; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 13%, transparent); color: var(--color-success); }
.mm-tag.muted { opacity: .75; }
.spin { animation: mm-pd-spin .85s linear infinite; }
@keyframes mm-pd-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-pd__pane, .mm-pd__fail, .mm-pd__decisions { animation: mm-overlay-in 120ms ease both; }
  .mm-more__btn:active { transform: none; }
  .spin { animation: none; }
}
</style>
