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
        <button v-if="selectedId && detailWide" type="button" class="mm-mlist__fold" data-test="mm-meeting-list-fold" @click="listPinned = false">
          <i class="ri-side-bar-line" aria-hidden="true"></i>{{ $t('收起会议列表') }}
        </button>
        <button v-else-if="selectedId" type="button" class="mm-mlist__fold" data-test="mm-meeting-list-collapse" @click="listCollapsed = true">
          <i class="ri-side-bar-line" aria-hidden="true"></i>{{ $t('收起会议列表') }}
        </button>
        <p v-if="loading && !loadedOnce" class="mm-mlist__state"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载会议…') }}</p>
        <!-- 筛选 / 搜索把会议都筛掉了：只给「清除筛选」 -->
        <div v-else-if="!shown.length" class="mm-mlist__empty" data-test="mm-meeting-filtered-empty">
          <span>{{ q.trim() ? $t('没有找到匹配的会议') : $t('这个筛选下没有会议') }}</span>
          <button type="button" class="ss-link" data-test="mm-meeting-clear-filters" @click="clearFilters">{{ $t('清除筛选') }}</button>
        </div>
        <template v-else>
          <template v-for="g in grouped" :key="g.key">
            <div v-if="g.items.length" class="mm-mlist__group"><span>{{ g.title }}</span><i></i></div>
            <div
              v-for="c in g.items"
              :key="c.id"
              role="button"
              tabindex="0"
              class="mm-mcard"
              :class="{ on: c.id === selectedId }"
              :data-test="`mm-meeting-${c.id}`"
              @click="select(c.id)"
              @keydown.enter.self="select(c.id)"
              @keydown.space.self.prevent="select(c.id)"
            >
              <span class="mm-mcard__title">
                <span class="mm-mcard__name">{{ c.title }}</span>
                <i v-if="c.needsMe" class="mm-mcard__dot" :title="$t('需要我处理')"></i>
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
                <small>{{ c.projectName ? `${c.projectName} · ${fmtMd(c.time)}` : fmtMd(c.time) }}</small>
                <span class="mm-tag" :class="MEETING_STATUS_TONE[c.status]">{{ c.confirmText || MEETING_STATUS_LABEL[c.status] }}</span>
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
        @changed="refreshList"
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
 * 左列会议列表（「需要我处理」「其他」分组），右侧会议详情。
 * 筛选、搜索词、「收起会议列表」存在 mmViewState 里：跳去任务再「返回」、切页签再切回来都还在。
 * 首页待办 / 通知点进来时经 mmNav 直接选中会议（meeting_plan 落到「方案」环节）；点顶部「会议」页签（不带对象）回到列表、不选中会议。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { usePaneFit } from './usePaneFit';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { MEETING_STATUS_LABEL, errorMessage, mm, mmNav, mmViewState, refreshBoot, setMmHere } from './shared';
import { MEETING_STATUS_TONE, fmtMd, lastMeetingId, pendingCreateMeeting, type MmMeetingCard } from './meetingUi';
import MeetingDetail from './MeetingDetail.vue';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import { mmConfirm } from './mmConfirm';

type Filter = 'all' | 'todo' | 'processing' | 'final';
const FILTERS: Array<{ key: Filter; title: string }> = [
  { key: 'all', title: i18nT('全部') },
  { key: 'todo', title: i18nT('待我处理') },
  { key: 'processing', title: i18nT('处理中') },
  { key: 'final', title: i18nT('已定稿') },
];

const emit = defineEmits<{ (e: 'role', label: string): void }>();

const notif = useNotificationStore();
const filter = mmViewState<Filter>('meetings.filter', () => 'all');
const q = mmViewState<string>('meetings.q', () => '');
/** 打开着会议时自己点了「收起会议列表」（记住，返回 / 切页签回来还收着） */
const listCollapsed = mmViewState<boolean>('meetings.listCollapsed', () => false);
const loading = ref(false);
const loadedOnce = ref(false);
const deletingId = ref('');
const error = ref('');
const createOpen = ref(false);
const selectedId = ref(lastMeetingId.value);
/** 在看列表（点了顶部「会议」页签 / 返回到列表）：不自动选中会议 */
const listMode = ref(false);
const focus = ref<{ tab?: string; anchor?: string; seq: number } | null>(null);
const detailRef = ref<{ refresh?: () => Promise<void> } | null>(null);
const lists = reactive<Record<Filter, MmMeetingCard[]>>({ all: [], todo: [], processing: [], final: [] });

// 左右分开滚动：会议列表和会议详情各自滚动，外层页面不跟着滚（见 usePaneFit）
const gridEl = ref<HTMLElement | null>(null);
const { paneStyle } = usePaneFit(gridEl);

const counts = computed(() => ({ all: lists.all.length, todo: lists.todo.length, processing: lists.processing.length, final: lists.final.length }));
const shown = computed(() => lists[filter.value] ?? []);
const grouped = computed(() => [
  { key: 'mine', title: i18nT('需要我处理'), items: shown.value.filter((c) => c.needsMe) },
  { key: 'other', title: i18nT('其他'), items: shown.value.filter((c) => !c.needsMe) },
]);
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
    error.value = '';
    loadedOnce.value = true;
    if (listMode.value) return;
    const lost = !lists.all.some((c) => c.id === selectedId.value) && !query && selectedId.value !== navPinnedId;
    if (!selectedId.value || lost) {
      const pick = lists.all.find((c) => c.needsMe) || lists.all[0];
      if (pick) select(pick.id);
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
  listMode.value = false;
  selectedId.value = id;
  lastMeetingId.value = id;
}
/** 回到列表：不选中会议 */
function deselect(): void {
  listMode.value = true;
  focus.value = null;
  navPinnedId = '';
  selectedId.value = '';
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
function onCreated(id: string): void {
  createOpen.value = false;
  filter.value = 'all';
  q.value = '';
  select(id);
  void refreshList();
}

async function removeMeeting(c: MmMeetingCard): Promise<void> {
  if (deletingId.value) return;
  const tip = c.taskCount
    ? i18nT('确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。', { title: c.title, n: c.taskCount })
    : i18nT('确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。', { title: c.title });
  if (!(await mmConfirm(tip, { danger: true, okText: i18nT('删除') }))) return;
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
 * - 不带对象（点顶部「会议」页签、返回到列表）：回到列表，不选中会议；
 * - 带会议（首页待办 / 通知 / 别处的关联）：选中它，执行方案类落到「方案」环节；
 *   这场会议被当前筛选 / 搜索挡住时清掉筛选，「返回」带回来的不清（筛选原样保留）。
 */
function applyNav(): void {
  const nav = mmNav.value;
  if (nav.tab !== 'meetings') return;
  if (!nav.link) { deselect(); return; }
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
});
onBeforeUnmount(() => { if (qTimer) clearTimeout(qTimer); });
defineExpose({ refresh });
</script>

<style scoped>
/* 列宽钉在可用宽度内：默认 auto 列会被最宽的子项（不换行的页头、方案表单）撑开，整页横向溢出、方案栏判断成「够宽」 */
.mm-meetings { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.mm-meetings__head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.mm-meetings__head h2 { margin: 0; font-size: 24px; font-weight: 800; }
.mm-meetings__head p { margin: 0; color: var(--color-text-secondary); font-size: var(--font-size-md); }
/* 2.1.1：状态筛选挪进页头后一行放不下时，先让说明文字收成省略号、搜索框变窄，「创建会议」不掉到第二行 */
.mm-meetings__head { flex-wrap: nowrap; }
.mm-meetings__head h2, .mm-meetings__head > .mm-chips, .mm-meetings__head > .mm-btn { flex: none; }
.mm-meetings__head > .mm-chips { flex-wrap: nowrap; }
.mm-meetings__head p { flex: 0 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mm-meetings__head > .mm-search { flex: 0 1 260px; width: auto; min-width: 160px; }
.mm-grow { flex: 1; }
.mm-search { display: inline-flex; align-items: center; gap: 8px; height: 40px; width: 300px; max-width: 100%; padding: 0 12px; border: 1px solid var(--color-border); border-radius: var(--radius-4); background: var(--color-bg-card); color: var(--color-text-secondary); }
.mm-search:focus-within { border-color: var(--color-brand); }
.mm-search input { flex: 1; min-width: 0; border: none; background: transparent; color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); outline: none; }

.mm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 40px; padding: 0 18px; border-radius: var(--radius-4); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); font-weight: 700; cursor: pointer; white-space: nowrap; }
.mm-btn.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); }
.mm-btn.primary:hover { filter: brightness(1.06); }

.mm-meetings__grid { display: grid; grid-template-columns: minmax(240px, 280px) minmax(0, 1fr); gap: 18px; align-items: start; }
/* 会议列表收成窄栏 */
.mm-meetings__grid--wide { grid-template-columns: 36px minmax(0, 1fr); gap: 12px; }
.mm-mrail {
  display: flex; flex-direction: column; align-items: center; gap: 8px; width: 36px; height: var(--mm-pane-h, auto); min-height: 120px; padding: 12px 0; box-sizing: border-box;
  border: 1px solid var(--color-border); border-radius: var(--radius-4); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12.5px; cursor: pointer;
}
.mm-mrail:hover { border-color: var(--color-brand); color: var(--color-brand); }
.mm-mrail i { font-size: 17px; }
.mm-mrail span { writing-mode: vertical-rl; letter-spacing: 2px; }
.mm-mlist__fold {
  display: inline-flex; align-items: center; gap: 4px; justify-self: start; padding: 2px 8px; border-radius: var(--radius-3); border: 1px dashed var(--color-border);
  background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer;
}
.mm-mlist__fold:hover { color: var(--color-brand); border-color: var(--color-brand); }
/* 左右各自滚动（高度由脚本算好放在 --mm-pane-h） */
.mm-meetings__grid > .mm-mlist,
.mm-meetings__grid > .mm-meetings__detail { max-height: var(--mm-pane-h, none); overflow-y: auto; overscroll-behavior: contain; }
.mm-meetings__grid > .mm-mlist { padding-right: 4px; scrollbar-gutter: stable; }
@media (max-width: 1000px) {
  .mm-meetings__grid { grid-template-columns: minmax(0, 1fr); }
  .mm-mrail { flex-direction: row; width: auto; height: auto; min-height: 0; padding: 6px 12px; }
  .mm-mrail span { writing-mode: horizontal-tb; letter-spacing: 0; }
  .mm-meetings__grid > .mm-mlist,
  .mm-meetings__grid > .mm-meetings__detail { max-height: none; overflow-y: visible; }
}

.mm-mlist { display: grid; gap: 8px; align-content: start; min-width: 0; }
/* 嵌套 grid 的隐式列是 auto，会被卡片里不换行的「项目 · 日期」撑宽、溢出左栏：每一层锁成 minmax(0, 1fr)，让它省略 */
.mm-mlist, .mm-mcard { grid-template-columns: minmax(0, 1fr); }
.mm-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.mm-chip { height: 32px; padding: 0 12px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); cursor: pointer; white-space: nowrap; }
.mm-chip span { color: var(--color-text-secondary); }
.mm-chip:hover { border-color: var(--color-brand); }
.mm-chip.on { background: var(--color-text-primary); border-color: var(--color-text-primary); color: var(--color-bg-card); }
.mm-chip.on span { color: inherit; }
.mm-mlist__state { margin: 0; display: flex; gap: 6px; align-items: center; color: var(--color-text-secondary); font-size: 12.5px; padding: 8px 4px; }
.mm-mlist__empty { display: grid; gap: 6px; justify-items: start; padding: 12px; border-radius: var(--radius-4); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-mlist__group { display: flex; align-items: center; gap: 8px; margin-top: 6px; padding: 0 4px; font-size: var(--font-size-md); font-weight: 700; color: var(--color-text-secondary); }
.mm-mlist__group i { flex: 1; height: 1px; background: var(--color-border); }

.mm-mcard { display: grid; gap: 8px; padding: 14px 18px; border: 1px solid transparent; border-radius: var(--radius-5); background: transparent; color: var(--color-text-primary); font: inherit; text-align: start; cursor: pointer; transition: background .15s, border-color .15s; }
.mm-mcard:hover { background: var(--color-bg-card); }
.mm-mcard:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-mcard.on { background: var(--color-bg-card); border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); box-shadow: 0 2px 10px color-mix(in srgb, var(--color-brand) 10%, transparent); }
.mm-mcard__title { display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 700; min-width: 0; }
.mm-mcard__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-mcard__dot { width: 7px; height: 7px; border-radius: 50%; background: var(--color-danger); flex: 0 0 auto; }
.mm-mcard__del { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 14px; cursor: pointer; flex: 0 0 auto; opacity: .45; transition: opacity .15s, color .15s, background .15s; }
.mm-mcard:hover .mm-mcard__del, .mm-mcard.on .mm-mcard__del, .mm-mcard:focus-within .mm-mcard__del { opacity: .85; }
.mm-mcard__del:hover, .mm-mcard__del:focus-visible { opacity: 1; color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, transparent); outline: none; }
.mm-mcard__del:disabled { opacity: .5; cursor: wait; }
.mm-mcard__meta { display: flex; align-items: center; gap: 8px; }
.mm-mcard__meta small { flex: 1; min-width: 0; color: var(--color-text-secondary); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.mm-tag { display: inline-flex; align-items: center; padding: 2px 10px; border-radius: var(--radius-3); font-size: var(--font-size-sm); font-weight: 600; background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }

.mm-empty { display: grid; justify-items: center; gap: 10px; padding: 48px 24px; border: 1px dashed var(--color-border); border-radius: var(--radius-6); background: var(--color-bg-card); text-align: center; color: var(--color-text-secondary); }
.mm-empty > i { font-size: 40px; opacity: .6; }
.mm-empty h3 { margin: 0; color: var(--color-text-primary); font-size: 18px; }
.mm-empty p { margin: 0; max-width: 560px; line-height: 1.7; font-size: var(--font-size-md); }
.mm-placeholder { display: grid; place-items: center; gap: 8px; min-height: 360px; border: 1px dashed var(--color-border); border-radius: var(--radius-6); color: var(--color-text-secondary); font-size: var(--font-size-md); text-align: center; padding: 24px; }
.mm-placeholder i { font-size: 36px; opacity: .6; }
.mm-placeholder p { margin: 0; }
.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>
