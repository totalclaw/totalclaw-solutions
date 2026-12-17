<template>
  <div class="mm-meetings" data-test="mm-meetings">
    <header class="mm-meetings__head">
      <h2>{{ $t('会议') }}</h2>
      <p :title="$t('上传会议文件后自动转写、识别发言人、整理纪要')">{{ $t('上传会议文件后自动转写、识别发言人、整理纪要') }}</p>
      <span class="mm-grow"></span>
      <!-- 状态筛选（2.1.1）：从会议列表上方挪到这里，和搜索一行 -->
      <div class="mm-chips" role="group" :aria-label="$t('会议状态')">
        <button
          v-for="f in FILTERS"
          :key="f.key"
          type="button"
          class="mm-chip"
          :class="{ on: filter === f.key }"
          :aria-pressed="filter === f.key"
          :data-test="`mm-meeting-filter-${f.key}`"
          @click="filter = f.key"
        >{{ f.title }} <span>{{ counts[f.key] }}</span></button>
      </div>
      <label class="mm-search">
        <i class="ri-search-line" aria-hidden="true"></i>
        <input v-model="q" type="search" :placeholder="$t('搜索会议、项目')" data-test="mm-meeting-search" />
      </label>
      <button type="button" class="mm-btn primary" data-test="mm-meeting-create" @click="createOpen = true"><i class="ri-add-line"></i>{{ $t('创建会议') }}</button>
    </header>

    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span><button type="button" class="ss-link" @click="refresh">{{ $t('重试') }}</button></p>

    <!-- 一场会议都没有：说清楚会议是干什么的，只给一个按钮 -->
    <section v-if="noMeetings" class="mm-empty" data-test="mm-meeting-empty">
      <i class="ri-team-line" aria-hidden="true"></i>
      <h3>{{ $t('还没有会议') }}</h3>
      <p>{{ $t('建一场会议，上传录音、录屏或文字记录：系统自动转写、认出发言人、整理纪要；每人确认自己的发言、主持人终审后，可以把决议拆成任务派下去。') }}</p>
      <button type="button" class="mm-btn primary" data-test="mm-meeting-empty-create" @click="createOpen = true"><i class="ri-add-line"></i>{{ $t('建一场会议') }}</button>
    </section>

    <div v-else ref="gridEl" class="mm-meetings__grid" :class="{ 'mm-meetings__grid--wide': listFolded }" :style="paneStyle">
      <!-- 会议列表收成一条窄栏（自己收起的，或正在改执行方案要腾宽度），点一下展开 -->
      <button v-if="listFolded" type="button" class="mm-mrail" :title="$t('展开会议列表')" :aria-label="$t('展开会议列表')" data-test="mm-meeting-list-expand" @click="expandList">
        <i class="ri-side-bar-line" aria-hidden="true"></i><span>{{ $t('会议列表') }}</span>
      </button>
      <aside v-show="!listFolded" class="mm-mlist" data-test="mm-meeting-list-pane">
        <div class="mm-mlist__bar">
          <div class="mm-mlist__sort" role="group" :aria-label="$t('排序方式')">
            <button
              v-for="s in SORTS"
              :key="s.key"
              type="button"
              :class="{ on: sortBy === s.key }"
              :aria-pressed="sortBy === s.key"
              :data-test="`mm-meeting-sort-${s.key}`"
              @click="sortBy = s.key"
            >{{ s.label }}</button>
          </div>
          <button v-if="selectedId && detailWide" type="button" class="mm-mlist__fold" :title="$t('收起会议列表')" data-test="mm-meeting-list-fold" @click="listPinned = false">
            <i class="ri-side-bar-line" aria-hidden="true"></i>
          </button>
          <button v-else-if="selectedId" type="button" class="mm-mlist__fold" :title="$t('收起会议列表')" data-test="mm-meeting-list-collapse" @click="listCollapsed = true">
            <i class="ri-side-bar-line" aria-hidden="true"></i>
          </button>
        </div>
        <p v-if="loading && !loadedOnce" class="mm-mlist__state"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载会议…') }}</p>
        <!-- 筛选 / 搜索把会议都筛掉了：只给「清除筛选」 -->
        <div v-else-if="!shown.length" class="mm-mlist__empty" data-test="mm-meeting-filtered-empty">
          <span>{{ q.trim() ? $t('没有找到匹配的会议') : $t('这个筛选下没有会议') }}</span>
          <button type="button" class="ss-link" data-test="mm-meeting-clear-filters" @click="clearFilters">{{ $t('清除筛选') }}</button>
        </div>
        <template v-else>
          <template v-for="g in grouped" :key="g.key">
            <div v-if="g.title && g.items.length" class="mm-mlist__group" :class="g.key" :data-test="`mm-meeting-group-${g.key}`">
              <i v-if="g.key === 'processing'" class="ri-loader-4-line spin" aria-hidden="true"></i>
              <span>{{ g.title }}</span><em>{{ g.items.length }}</em><b></b>
            </div>
            <div
              v-for="c in g.items"
              :key="c.id"
              role="button"
              tabindex="0"
              class="mm-mcard"
              :class="{ on: c.id === selectedId, proc: c.status === 'processing' }"
              :data-test="`mm-meeting-${c.id}`"
              @click="select(c.id)"
              @keydown.enter.self="select(c.id)"
              @keydown.space.self.prevent="select(c.id)"
            >
              <span class="mm-mcard__title">
                <i v-if="c.needsMe" class="mm-mcard__dot" :title="$t('需要我处理')"></i>
                <span class="mm-mcard__name">{{ c.title }}</span>
                <button
                  v-if="c.canDelete !== false"
                  type="button"
                  class="mm-mcard__del"
                  :disabled="deletingId === c.id"
                  :title="$t('删除会议')"
                  :aria-label="$t('删除会议')"
                  :data-test="`mm-meeting-delete-${c.id}`"
                  @click.stop="removeMeeting(c)"
                ><i :class="deletingId === c.id ? 'ri-loader-4-line spin' : 'ri-delete-bin-line'" aria-hidden="true"></i></button>
              </span>
              <span class="mm-mcard__meta">
                <small>
                  {{ c.projectName ? `${c.projectName} · ${fmtMd(c.time)}` : fmtMd(c.time) }}
                  <em v-if="recentEditedAt[c.id]" class="mm-mcard__recent">{{ $t('刚编辑') }}</em>
                </small>
                <span v-if="c.status !== 'processing'" class="mm-tag" :class="MEETING_STATUS_TONE[c.status]">{{ c.confirmText || MEETING_STATUS_LABEL[c.status] }}</span>
              </span>
              <!-- 处理中：阶段 + 进度条 + 百分比（收到处理进度事件就跟着走，不用点进去看） -->
              <span v-if="c.status === 'processing'" class="mm-mcard__prog" :data-test="`mm-meeting-progress-${c.id}`">
                <span class="mm-mcard__prog-text">
                  <span>{{ procText(c) }}</span>
                  <em v-if="!procOf(c).queued">{{ procOf(c).progress }}%</em>
                </span>
                <i class="mm-mcard__bar" :class="{ queued: procOf(c).queued }"><b :style="{ width: `${procOf(c).queued ? 0 : procOf(c).progress}%` }"></b></i>
              </span>
            </div>
          </template>
        </template>
      </aside>

      <MeetingDetail
        v-if="selectedId"
        :key="selectedId"
        ref="detailRef"
        class="mm-meetings__detail"
        :meeting-id="selectedId"
        :focus="focus"
        @wide="detailWide = $event"
        @changed="onDetailChanged"
        @role="emit('role', $event)"
      />
      <section v-else class="mm-placeholder" data-test="mm-meeting-placeholder">
        <i class="ri-file-list-3-line" aria-hidden="true"></i>
        <p>{{ $t('选择左侧的会议查看详情') }}</p>
      </section>
    </div>

    <MeetingCreateDialog v-if="createOpen" @close="createOpen = false" @created="onCreated" />
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 会议页签（2.2.0 列表模板）：标题 +「创建会议」；一行状态筛选（全部 / 待我处理 / 处理中 / 已定稿 + 计数）和搜索；
 * 左列会议列表（排序：最近更新 / 待处理 / 会议时间；正在处理的会议单独一组放最上面、带进度条），右侧会议详情。
 * 筛选、搜索词、「收起会议列表」存在 mmViewState 里：跳去任务再「返回」、切页签再切回来都还在。
 * 首页待办 / 通知点进来时经 mmNav 直接选中会议（meeting_plan 落到「方案」环节）；点顶部「会议」页签（不带对象）回到列表、不选中会议。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { usePaneFit } from './usePaneFit';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import type { MmProcessStage } from '../../../shared/meetingMgmt/types';
import { MEETING_STATUS_LABEL, errorMessage, mm, mmNav, mmViewState, onMmEvent, refreshBoot, setMmHere } from './shared';
import { MEETING_STATUS_TONE, STAGE_LABEL, fmtMd, groupMeetingCards, lastMeetingId, pendingCreateMeeting, type MeetingSortKey, type MmMeetingCard } from './meetingUi';
import MeetingDetail from './MeetingDetail.vue';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import { mmConfirm } from './mmConfirm';
import { gateDelete, mmObject } from './orgGate';

type Filter = 'all' | 'todo' | 'processing' | 'final';
type SortKey = MeetingSortKey;
const FILTERS: Array<{ key: Filter; title: string }> = [
  { key: 'all', title: i18nT('全部') },
  { key: 'todo', title: i18nT('待我处理') },
  { key: 'processing', title: i18nT('处理中') },
  { key: 'final', title: i18nT('已定稿') },
];
const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: 'recent', label: i18nT('最近更新') },
  { key: 'todo', label: i18nT('待处理') },
  { key: 'time', label: i18nT('会议时间') },
];

const emit = defineEmits<{ (e: 'role', label: string): void }>();

const notif = useNotificationStore();
const filter = mmViewState<Filter>('meetings.filter', () => 'all');
const sortBy = mmViewState<SortKey>('meetings.sort', () => 'recent');
const recentEditedAt = mmViewState<Record<string, number>>('meetings.recentEdited', () => ({}));
const q = mmViewState<string>('meetings.q', () => '');
/** 打开着会议时自己点了「收起会议列表」（记住，返回 / 切页签回来还收着） */
const listCollapsed = mmViewState<boolean>('meetings.listCollapsed', () => false);
const loading = ref(false);
const loadedOnce = ref(false);
const deletingId = ref('');
const error = ref('');
const createOpen = ref(false);
const selectedId = ref(lastMeetingId.value);
const focus = ref<{ tab?: string; anchor?: string; seq: number } | null>(null);
const detailRef = ref<{ refresh?: () => Promise<void> } | null>(null);
const lists = reactive<Record<Filter, MmMeetingCard[]>>({ all: [], todo: [], processing: [], final: [] });

// 左右分开滚动：会议列表和会议详情各自滚动，外层页面不跟着滚（见 usePaneFit）
const gridEl = ref<HTMLElement | null>(null);
const { paneStyle } = usePaneFit(gridEl);

const counts = computed(() => ({ all: lists.all.length, todo: lists.todo.length, processing: lists.processing.length, final: lists.final.length }));
const shown = computed(() => lists[filter.value] ?? []);
const activityOf = (c: MmMeetingCard) => Math.max(recentEditedAt.value[c.id] || 0, c.updatedAt || 0, c.time || 0);
// 默认「最近更新」：刚编辑 / 刚创建的排在前面，不会因为处理完从「需要我处理」掉到最底下找不到；
// 不管怎么排，正在上传 / 转写的会议都单独一组放最上面（2.3.0），进度不用往下翻着找
const grouped = computed(() => groupMeetingCards(shown.value, { sort: sortBy.value, activityOf }));

// ── 处理中的进度（2.3.0）：列表卡片上的进度条跟着处理进度事件走；处理完 / 状态变了刷新列表 ──
const liveProc = reactive<Record<string, { stage: MmProcessStage; progress: number }>>({});
function procOf(c: MmMeetingCard): { progress: number; queued: boolean; stage?: MmProcessStage } {
  const l = liveProc[c.id];
  if (l) return { progress: Math.max(0, Math.min(100, Math.round(l.progress))), queued: false, stage: l.stage };
  return { progress: c.progress ?? 0, queued: !!c.queued };
}
function procText(c: MmMeetingCard): string {
  const p = procOf(c);
  if (p.queued) return c.queueAhead ? i18nT('排队中 · 前面还有 {n} 场', { n: c.queueAhead }) : i18nT('排队中');
  return p.stage ? STAGE_LABEL[p.stage] : (c.confirmText || MEETING_STATUS_LABEL[c.status]);
}
let evTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleListRefresh(): void {
  if (evTimer) return;
  evTimer = setTimeout(() => { evTimer = null; void refreshList(); }, 600);
}
let offEv: (() => void) | null = null;
/** 一场会议都没有（不是被筛掉的）：整块换成说明 +「建一场会议」 */
const noMeetings = computed(() => loadedOnce.value && !lists.all.length && !q.value.trim() && !selectedId.value);

let listSeq = 0;
/** 从链接点进来的会议：列表里暂时没有也不要被自动选中别的会议顶掉 */
let navPinnedId = '';
/** 四个筛选各拉一次（计数和服务端的筛选口径保持一致） */
async function refreshList(): Promise<void> {
  const seq = ++listSeq;
  loading.value = true;
  try {
    const query = q.value.trim();
    const res = await Promise.all(FILTERS.map((f) => mm<MmMeetingCard[]>('meeting.list', { filter: f.key, ...(query ? { q: query } : {}) })));
    if (seq !== listSeq) return;
    FILTERS.forEach((f, i) => { lists[f.key] = Array.isArray(res[i]) ? res[i] : []; });
    // 不在处理中的会议不再用事件里的进度
    for (const id of Object.keys(liveProc)) if (!lists.all.some((c) => c.id === id && c.status === 'processing')) delete liveProc[id];
    error.value = '';
    loadedOnce.value = true;
    const lost = !lists.all.some((c) => c.id === selectedId.value) && !query && selectedId.value !== navPinnedId;
    if (!selectedId.value || lost) {
      const pick = firstShownId();
      if (pick) select(pick);
      else selectedId.value = '';
    }
  } catch (e) {
    if (seq === listSeq) error.value = errorMessage(e);
  } finally {
    if (seq === listSeq) loading.value = false;
  }
}
async function refresh(): Promise<void> {
  await Promise.all([refreshList(), detailRef.value?.refresh?.()]);
}

function select(id: string): void {
  // 换了会议：上一次从链接带来的「定位到某环节 / 段落」不再适用
  if (id !== selectedId.value) focus.value = null;
  selectedId.value = id;
  lastMeetingId.value = id;
}
/**
 * 列表里排第一的会议（按当前的筛选、排序，和左边看到的顺序一样）。
 * 2.4.2（用户 2026-12-11「默认选择第一个」）：没指定会议时（进会议页、点顶部「会议」页签、返回到列表）默认选中它，
 * 右边不再空着「选择左侧的会议查看详情」；列表是空的才显示那句。
 */
function firstShownId(): string {
  for (const g of grouped.value) if (g.items[0]) return g.items[0].id;
  return '';
}
function selectFirst(): void {
  focus.value = null;
  navPinnedId = '';
  const id = firstShownId();
  if (id) select(id);
  // 列表还没拉回来：先空着，拉回来后 refreshList 选第一个
  else selectedId.value = '';
}
watch(selectedId, (id) => { if (!id) emit('role', ''); });
/** 外壳的「返回」靠它记来路：选中会议 = 正在看这场会议；没选中 = 在看列表 */
function syncHere(): void { setMmHere(selectedId.value ? { kind: 'meeting', id: selectedId.value } : null); }
watch(selectedId, syncHere);
/**
 * 会议详情正在改执行方案（左对话、右清单要宽度）：会议列表收成窄栏；用户点开过（listPinned）就留着，换会议时恢复自动。
 * 换会议时同步清掉（新详情挂载前），免得上一场的状态带过来。另外打开着会议时可以自己收起列表（listCollapsed，记住）。
 */
const detailWide = ref(false);
const listPinned = ref(false);
const listFolded = computed(() => !!selectedId.value && (listCollapsed.value || (detailWide.value && !listPinned.value)));
watch(selectedId, () => { detailWide.value = false; listPinned.value = false; }, { flush: 'sync' });
function expandList(): void {
  listPinned.value = true;
  listCollapsed.value = false;
}
function clearFilters(): void {
  filter.value = 'all';
  q.value = '';
}
function markRecent(id: string): void {
  if (!id) return;
  recentEditedAt.value = { ...recentEditedAt.value, [id]: Date.now() };
}
function onDetailChanged(): void {
  markRecent(selectedId.value);
  void refreshList();
}
function onCreated(id: string): void {
  createOpen.value = false;
  filter.value = 'all';
  q.value = '';
  markRecent(id);
  select(id);
  void refreshList();
}

async function removeMeeting(c: MmMeetingCard): Promise<void> {
  if (deletingId.value) return;
  const tip = c.taskCount
    ? i18nT('确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。', { title: c.title, n: c.taskCount })
    : i18nT('确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。', { title: c.title });
  if (!(await gateDelete(i18nT('删除会议'), () => mmConfirm(tip, { danger: true, okText: i18nT('删除') }), mmObject('meeting', c.id)))) return;
  deletingId.value = c.id;
  try {
    await mm('meeting.delete', { id: c.id });
    if (selectedId.value === c.id) {
      selectedId.value = '';
      lastMeetingId.value = '';
    }
    if (navPinnedId === c.id) navPinnedId = '';
    notif.success(i18nT('已删除会议'));
    await Promise.all([refreshList(), refreshBoot().catch(() => {})]);
  } catch (e) {
    const msg = errorMessage(e);
    error.value = msg;
    notif.error(msg);
  } finally {
    deletingId.value = '';
  }
}

/**
 * 导航到会议页签：
 * - 不带对象（点顶部「会议」页签、返回到列表）：选中列表里排第一的会议（2.4.2 起；原来是不选中）；
 * - 带会议（首页待办 / 通知 / 别处的关联）：选中它，执行方案类落到「方案」环节；
 *   这场会议被当前筛选 / 搜索挡住时清掉筛选，「返回」带回来的不清（筛选原样保留）。
 */
function applyNav(): void {
  const nav = mmNav.value;
  if (nav.tab !== 'meetings') return;
  if (!nav.link) { selectFirst(); return; }
  if (nav.link.kind !== 'meeting' && nav.link.kind !== 'meeting_plan') return;
  if (!nav.back && !lists.all.some((c) => c.id === nav.link!.id)) clearFilters();
  navPinnedId = nav.link.id;
  select(nav.link.id);
  // 同一场会议再次点进来也要重新定位：seq 每次导航都会变
  focus.value = { tab: nav.link.kind === 'meeting_plan' ? 'plan' : undefined, anchor: nav.link.anchor, seq: nav.seq };
}
watch(() => mmNav.value.seq, applyNav);

let qTimer: ReturnType<typeof setTimeout> | null = null;
watch(q, () => {
  if (qTimer) clearTimeout(qTimer);
  qTimer = setTimeout(() => { qTimer = null; void refreshList(); }, 250);
});

onMounted(() => {
  applyNav();
  syncHere();
  if (pendingCreateMeeting.value) { pendingCreateMeeting.value = false; createOpen.value = true; }
  void refreshList();
  offEv = onMmEvent((ev) => {
    if (ev?.type === 'process') {
      liveProc[ev.meetingId] = { stage: ev.stage, progress: ev.progress };
      // 列表里还没显示成处理中（刚上传 / 刚开始重转），或者处理完了：重新拉一次列表
      const card = lists.all.find((c) => c.id === ev.meetingId);
      if (ev.stage === 'done' || !card || card.status !== 'processing') scheduleListRefresh();
      return;
    }
    if (ev?.type === 'changed' && (ev.scope === 'all' || ev.scope === 'meeting')) scheduleListRefresh();
  });
});
onBeforeUnmount(() => {
  if (qTimer) clearTimeout(qTimer);
  if (evTimer) clearTimeout(evTimer);
  offEv?.();
});
defineExpose({ refresh });
</script>

<style scoped>
/* 列宽钉在可用宽度内：默认 auto 列会被最宽的子项（不换行的页头、方案表单）撑开，整页横向溢出、方案栏判断成「够宽」 */
.mm-meetings { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.mm-meetings__head {
  position: sticky; top: var(--mm-head-h, 0px); z-index: 12;
  display: flex; align-items: center; gap: 10px 12px; flex-wrap: nowrap;
  margin: -20px -28px 0; padding: 18px 28px 8px;
  background: color-mix(in srgb, var(--color-bg-primary, var(--color-bg, #f6f7f8)) 94%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
}
.mm-meetings__head h2 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
.mm-meetings__head p { margin: 0; color: var(--color-text-muted); font-size: 13px; flex: 0 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mm-meetings__head h2, .mm-meetings__head > .mm-chips, .mm-meetings__head > .mm-btn { flex: none; }
.mm-meetings__head > .mm-chips { flex-wrap: nowrap; }
.mm-meetings__head > .mm-search { flex: 0 1 240px; width: auto; min-width: 160px; }
.mm-grow { flex: 1; }
.mm-search {
  display: inline-flex; align-items: center; gap: 7px; height: 34px; width: 260px; max-width: 100%; padding: 0 11px;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-card); color: var(--color-text-muted);
  transition: border-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-search:focus-within { border-color: var(--color-brand); box-shadow: var(--mm-ring); }
.mm-search input { flex: 1; min-width: 0; border: none; background: transparent; color: var(--color-text-primary); font: inherit; font-size: 13px; outline: none; }

.mm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 15px; border-radius: var(--radius-4);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-primary);
  font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-btn.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); box-shadow: 0 1px 2px color-mix(in srgb, var(--color-brand) 28%, transparent); }
.mm-btn.primary:hover { background: var(--color-brand-hover, var(--color-brand)); border-color: var(--color-brand-hover, var(--color-brand)); box-shadow: 0 3px 10px color-mix(in srgb, var(--color-brand) 28%, transparent); }

.mm-meetings__grid { display: grid; grid-template-columns: minmax(248px, 284px) minmax(0, 1fr); gap: 16px; align-items: start; }
.mm-meetings__grid--wide { grid-template-columns: 36px minmax(0, 1fr); gap: 12px; }
.mm-mrail {
  display: flex; flex-direction: column; align-items: center; gap: 8px; width: 36px; height: var(--mm-pane-h, auto); min-height: 120px; padding: 12px 0; box-sizing: border-box;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); color: var(--color-text-secondary);
  font: inherit; font-size: 12.5px; cursor: pointer;
  transition: border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-mrail:hover { border-color: var(--color-brand); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 5%, var(--color-bg-card)); }
.mm-mrail i { font-size: 16px; }
.mm-mrail span { writing-mode: vertical-rl; letter-spacing: 2px; }
.mm-mlist__bar {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 2px 2px 4px; position: sticky; top: 0; z-index: 2;
  background: var(--color-bg-primary, var(--color-bg, #f6f7f8));
}
.mm-mlist__sort {
  display: inline-flex; align-items: center; padding: 2px; border-radius: var(--radius-3);
  background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); min-width: 0;
}
.mm-mlist__sort button {
  height: 24px; padding: 0 8px; border: none; border-radius: var(--radius-2, 4px); background: transparent;
  color: var(--color-text-secondary); font: inherit; font-size: 11.5px; font-weight: 500; cursor: pointer; white-space: nowrap;
  transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-mlist__sort button:hover:not(.on) { color: var(--color-text-primary); }
.mm-mlist__sort button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }
.mm-mlist__fold {
  display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border-radius: var(--radius-3); flex: none;
  border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); background: var(--color-bg-card); color: var(--color-text-secondary);
  font: inherit; font-size: 14px; cursor: pointer;
  transition: color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-mlist__fold:hover { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); }
/* 左右各自滚动（高度由脚本算好放在 --mm-pane-h） */
.mm-meetings__grid > .mm-mlist,
.mm-meetings__grid > .mm-meetings__detail { max-height: var(--mm-pane-h, none); overflow-y: auto; overscroll-behavior: contain; }
.mm-meetings__grid > .mm-meetings__detail { animation: mm-view-enter 200ms var(--mm-ease-out) both; }
.mm-meetings__grid > .mm-mlist { padding-right: 4px; scrollbar-gutter: stable; }
@media (max-width: 1000px) {
  .mm-meetings__grid { grid-template-columns: minmax(0, 1fr); }
  .mm-mrail { flex-direction: row; width: auto; height: auto; min-height: 0; padding: 6px 12px; }
  .mm-mrail span { writing-mode: horizontal-tb; letter-spacing: 0; }
  .mm-meetings__grid > .mm-mlist,
  .mm-meetings__grid > .mm-meetings__detail { max-height: none; overflow-y: visible; }
}

.mm-mlist { display: grid; gap: 6px; align-content: start; min-width: 0; }
.mm-mlist, .mm-mcard { grid-template-columns: minmax(0, 1fr); }
.mm-chips { display: flex; gap: 5px; flex-wrap: wrap; }
.mm-chip {
  height: 30px; padding: 0 11px; border-radius: var(--radius-pill); border: 1px solid var(--mm-line, var(--color-border));
  background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12.5px; font-weight: 500;
  cursor: pointer; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-chip span { color: var(--color-text-muted); font-variant-numeric: tabular-nums; margin-inline-start: 2px; }
.mm-chip:hover { border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); color: var(--color-text-primary); }
.mm-chip.on { background: var(--color-text-primary); border-color: var(--color-text-primary); color: var(--color-bg-card); font-weight: 600; }
.mm-chip.on span { color: inherit; opacity: .78; }
.mm-mlist__state { margin: 0; display: flex; gap: 6px; align-items: center; color: var(--color-text-secondary); font-size: 12.5px; padding: 8px 4px; }
.mm-mlist__empty { display: grid; gap: 6px; justify-items: start; padding: 14px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 60%, transparent); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-mlist__group { display: flex; align-items: center; gap: 8px; margin-top: 6px; padding: 0 6px; font-size: 11.5px; font-weight: 600; color: var(--color-text-muted); letter-spacing: .02em; }
.mm-mlist__group b { flex: 1; height: 1px; background: var(--mm-line-soft, var(--color-border-subtle)); }
.mm-mlist__group em { font-style: normal; font-size: 11px; font-weight: 600; min-width: 18px; height: 18px; padding: 0 6px; border-radius: 9px; display: inline-grid; place-items: center; background: var(--color-bg-hover); font-variant-numeric: tabular-nums; letter-spacing: 0; }
.mm-mlist__group.processing { color: var(--color-brand); }
.mm-mlist__group.processing em { background: color-mix(in srgb, var(--color-brand) 12%, transparent); }
.mm-mcard.proc { background: color-mix(in srgb, var(--color-brand) 4%, transparent); }
.mm-mcard__prog { display: grid; gap: 5px; }
.mm-mcard__prog-text { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--color-brand); font-weight: 600; }
.mm-mcard__prog-text span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-mcard__prog-text em { font-style: normal; font-variant-numeric: tabular-nums; }
.mm-mcard__bar { display: block; height: 5px; border-radius: 3px; background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-hover)); overflow: hidden; }
.mm-mcard__bar b { display: block; height: 100%; border-radius: 3px; background: var(--gradient-brand, var(--color-brand)); transition: width .4s ease; }
.mm-mcard__bar.queued { background: repeating-linear-gradient(-45deg, var(--color-bg-hover) 0 6px, color-mix(in srgb, var(--color-brand) 10%, var(--color-bg-hover)) 6px 12px); }

.mm-mcard {
  display: grid; gap: 5px; padding: 10px 12px; border: 1px solid transparent; border-radius: var(--radius-4);
  background: transparent; color: var(--color-text-primary); font: inherit; text-align: start; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease;
}
.mm-mcard:hover { background: color-mix(in srgb, var(--color-bg-hover) 70%, transparent); }
.mm-mcard:active { transform: scale(0.99); }
.mm-mcard:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-mcard.on { background: var(--color-bg-card); border-color: var(--mm-line, var(--color-border)); box-shadow: var(--mm-shadow-card); }
.mm-mcard.on .mm-mcard__name { color: var(--color-brand); }
.mm-mcard__title { display: flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 650; min-width: 0; min-height: 22px; }
.mm-mcard__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-mcard__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-danger); flex: 0 0 auto; }
.mm-mcard__del { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 14px; cursor: pointer; flex: 0 0 auto; opacity: 0; transition: opacity var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease; }
.mm-mcard:hover .mm-mcard__del, .mm-mcard.on .mm-mcard__del, .mm-mcard:focus-within .mm-mcard__del { opacity: .8; }
.mm-mcard__del:hover, .mm-mcard__del:focus-visible { opacity: 1; color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, transparent); outline: none; }
.mm-mcard__del:disabled { opacity: .5; cursor: wait; }
.mm-mcard__meta { display: flex; align-items: center; gap: 8px; }
.mm-mcard__meta small { flex: 1; min-width: 0; color: var(--color-text-muted); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; gap: 6px; }
.mm-mcard__recent { font-style: normal; font-size: 10.5px; font-weight: 600; padding: 0 5px; line-height: 16px; border-radius: var(--radius-2, 4px); background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); flex: none; }

.mm-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--radius-3); font-size: 11px; font-weight: 600; background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 13%, transparent); color: var(--color-warning); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 13%, transparent); color: var(--color-success); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); }

.mm-empty { display: grid; justify-items: center; gap: 10px; padding: 52px 24px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-6); background: var(--color-bg-card); text-align: center; color: var(--color-text-secondary); }
.mm-empty > i { font-size: 36px; opacity: .5; }
.mm-empty h3 { margin: 0; color: var(--color-text-primary); font-size: 17px; font-weight: 700; }
.mm-empty p { margin: 0; max-width: 520px; line-height: 1.65; font-size: 13px; color: var(--color-text-muted); }
.mm-placeholder { display: grid; place-items: center; gap: 8px; min-height: 360px; border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-6); background: color-mix(in srgb, var(--color-bg-card) 55%, transparent); color: var(--color-text-muted); font-size: 13px; text-align: center; padding: 24px; }
.mm-placeholder i { font-size: 32px; opacity: .45; }
.mm-placeholder p { margin: 0; }
.spin { animation: mm-spin .85s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-meetings__grid > .mm-meetings__detail { animation: mm-overlay-in 120ms ease both; }
  .mm-mcard:active { transform: none; }
  .spin { animation: none; }
}
</style>
