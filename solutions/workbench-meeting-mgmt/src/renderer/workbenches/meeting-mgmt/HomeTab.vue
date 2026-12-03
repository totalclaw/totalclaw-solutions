<template>
  <div class="mm-home" data-test="mm-home">
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span><button type="button" class="ss-link" @click="refresh">{{ $t('重试') }}</button></p>
    <p v-if="!home && !error" class="ss-note"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载首页…') }}</p>

    <template v-if="home">
      <!-- 待我处理：按类型拆开，每种类型一张小卡（2026-12-02）；通知收到右上角「通知」按钮 -->
      <section class="mm-card mm-todos" data-test="mm-home-todos">
        <header class="mm-card__head">
          <span class="mm-card__ico brand" aria-hidden="true"><i class="ri-checkbox-circle-line"></i></span>
          <h3>{{ $t('待我处理') }}</h3>
          <span class="mm-grow"></span>
          <div class="mm-chips">
            <button
              v-for="f in FILTERS"
              :key="f.key"
              type="button"
              class="mm-chip"
              :class="{ on: filter === f.key }"
              :data-test="`mm-todo-filter-${f.key}`"
              @click="filter = f.key"
            >{{ f.title }} <span>{{ todoGroups.counts[f.key] }}</span></button>
          </div>
        </header>

        <p v-if="!todoGroups.groups.length" class="mm-empty"><i class="ri-check-double-line" aria-hidden="true"></i><span>{{ $t('暂无待办') }}</span></p>
        <div v-else class="mm-cats">
          <section
            v-for="g in todoGroups.groups"
            :key="g.key"
            class="mm-cat"
            :class="{ urgent: g.urgent }"
            :data-test="`mm-todo-cat-${g.key}`"
          >
            <header class="mm-cat__head">
              <strong>{{ g.title }}</strong>
              <span class="mm-cat__n">{{ g.items.length }}</span>
            </header>
            <article
              v-for="t in catItems(g)"
              :key="t.id"
              class="mm-todo"
              :class="{ urgent: t.urgency === 'urgent' }"
              :data-test="`mm-todo-${t.id}`"
              @click="openLink(t.link)"
            >
              <div class="mm-todo__main">
                <strong :title="t.title">{{ t.title }}</strong>
                <small v-if="t.subtitle" :title="t.subtitle">{{ t.subtitle }}</small>
              </div>
              <div class="mm-todo__side">
                <span v-if="t.hint" class="mm-todo__hint" :class="t.urgency">{{ t.hint }}</span>
                <button type="button" class="mm-btn sm" :class="t.urgency === 'urgent' ? 'primary' : 'soft'" @click.stop="openLink(t.link)">{{ TODO_ACTION_LABEL[t.type] }}</button>
              </div>
            </article>
            <button
              v-if="g.items.length > CAT_LIMIT"
              type="button"
              class="ss-link mm-cat__more"
              :data-test="`mm-todo-cat-more-${g.key}`"
              @click="catOpen[g.key] = !catOpen[g.key]"
            >
              {{ catOpen[g.key] ? $t('收起') : $t('展开其余 {n} 项', { n: g.items.length - CAT_LIMIT }) }}<i :class="catOpen[g.key] ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"></i>
            </button>
          </section>
        </div>
      </section>

      <!-- 我参与的项目：任务和会议按项目归拢（2026-12-02 取代原来的「我的任务 / 我参与的项目 / 最近会议」三栏） -->
      <section class="mm-card" data-test="mm-home-projects">
        <header class="mm-card__head">
          <span class="mm-card__ico brand" aria-hidden="true"><i class="ri-folder-3-line"></i></span>
          <h3>{{ $t('我参与的项目') }}</h3>
          <span class="mm-grow"></span>
          <button type="button" class="ss-link" @click="goTab('projects')">{{ $t('全部项目') }}<i class="ri-arrow-right-s-line"></i></button>
        </header>
        <p v-if="!boards.length" class="mm-empty"><i class="ri-folder-open-line" aria-hidden="true"></i><span>{{ $t('还没有参与的项目') }}</span></p>
        <div v-else class="mm-boards">
          <article v-for="b in boards" :key="b.id" class="mm-board" :data-test="`mm-board-${b.id}`">
            <header
              class="mm-board__head"
              role="button"
              tabindex="0"
              :data-test="`mm-board-open-${b.id}`"
              @click="openProject(b.id)"
              @keydown.enter="openProject(b.id)"
            >
              <div class="mm-board__title">
                <strong :title="b.name">{{ b.name }}</strong>
                <span class="mm-tag" :class="b.status === 'active' ? 'brand' : b.status === 'closing' ? 'warn' : ''">{{ PROJECT_STATUS_LABEL[b.status] }}</span>
                <i class="ri-arrow-right-s-line mm-board__go" aria-hidden="true"></i>
              </div>
              <div class="mm-board__stat">
                <span class="mm-bar"><i :class="{ bad: b.overdue > 0 }" :style="{ width: `${b.total ? Math.round((b.done / b.total) * 100) : 0}%` }"></i></span>
                <small>{{ $t('任务 {a}/{b}', { a: b.done, b: b.total }) }}</small>
                <small v-if="b.overdue" class="bad">{{ $t('逾期 {n}', { n: b.overdue }) }}</small>
              </div>
            </header>

            <div class="mm-board__sec">
              <h4><i class="ri-task-line" aria-hidden="true"></i>{{ $t('任务') }}<span>{{ b.openTasks }}</span></h4>
              <p v-if="!b.tasks.length" class="mm-board__none">{{ $t('没有进行中的任务') }}</p>
              <ul v-else class="mm-board__list">
                <li v-for="t in b.tasks" :key="t.id" :data-test="`mm-board-task-${t.id}`" @click="openLink({ kind: 'task', id: t.id })">
                  <div class="mm-board__main">
                    <strong :title="t.title">{{ t.title }}</strong>
                    <small>{{ t.assigneeName }}<template v-if="t.due"> · {{ $t('截止 {d}', { d: dueDayLabel(t.due).md }) }}</template></small>
                  </div>
                  <span v-if="t.mine" class="mm-tag brand">{{ $t('我的') }}</span>
                  <span v-if="t.overdue" class="mm-tag bad">{{ $t('逾期 {n} 天', { n: t.overdueDays }) }}</span>
                  <small v-else class="mm-board__pct">{{ clampPct(t.percent) }}%</small>
                </li>
              </ul>
              <button v-if="b.openTasks > b.tasks.length" type="button" class="ss-link mm-board__more" :data-test="`mm-board-more-tasks-${b.id}`" @click="openProject(b.id)">
                {{ $t('还有 {n} 项', { n: b.openTasks - b.tasks.length }) }}<i class="ri-arrow-right-s-line"></i>
              </button>
            </div>

            <div class="mm-board__sec">
              <h4><i class="ri-vidicon-line" aria-hidden="true"></i>{{ $t('会议') }}<span>{{ b.meetingTotal }}</span></h4>
              <p v-if="!b.meetings.length" class="mm-board__none">
                {{ $t('还没有会议') }}
                <button v-if="b.status === 'active'" type="button" class="ss-link" :data-test="`mm-board-new-meeting-${b.id}`" @click="newMeeting">{{ $t('新建会议') }}</button>
              </p>
              <ul v-else class="mm-board__list">
                <li v-for="m in b.meetings" :key="m.id" :data-test="`mm-board-meeting-${m.id}`" @click="openLink({ kind: 'meeting', id: m.id })">
                  <div class="mm-board__main">
                    <strong :title="m.title">{{ m.title }}</strong>
                    <small>{{ fmtMd(m.time) }}</small>
                  </div>
                  <span class="mm-tag" :class="MEETING_STATUS_TONE[m.status]">{{ MEETING_STATUS_LABEL[m.status] }}</span>
                </li>
              </ul>
              <button v-if="b.meetingTotal > b.meetings.length" type="button" class="ss-link mm-board__more" :data-test="`mm-board-more-meetings-${b.id}`" @click="openProject(b.id)">
                {{ $t('还有 {n} 场', { n: b.meetingTotal - b.meetings.length }) }}<i class="ri-arrow-right-s-line"></i>
              </button>
            </div>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 首页（2026-12-02 改版）。
 * 1. 待我处理：按待办类型拆开（异议复核 / 待指认 / 方案确认…），每种类型一张小卡，紧急的类型排前；
 *    上面的「全部 / 会议 / 任务 / 项目」先筛再分组；每类默认露 CAT_LIMIT 条，其余点「展开」。
 * 2. 我参与的项目：每个项目一张卡，项目进度 + 这个项目没结束的任务 + 最近的会议（任务、会议按项目归拢）。
 * 问候计数卡、通知栏、原来的三栏都已删：通知在右上角「通知」按钮，手机端在右上角「手机端」按钮。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import type { MmHomeView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import {
  MEETING_STATUS_LABEL, PROJECT_STATUS_LABEL, TODO_ACTION_LABEL,
  errorMessage, goTab, mm, openLink,
} from './shared';
import {
  MEETING_STATUS_TONE, dueDayLabel, fmtMd, groupTodosByType, homeRoleLabel, pendingCreateMeeting, type TodoFilter, type TodoTypeGroup,
} from './meetingUi';

const emit = defineEmits<{ (e: 'role', label: string): void }>();

const FILTERS: Array<{ key: TodoFilter; title: string }> = [
  { key: 'all', title: i18nT('全部') },
  { key: 'meeting', title: i18nT('会议') },
  { key: 'task', title: i18nT('任务') },
  { key: 'project', title: i18nT('项目') },
];
/** 每类默认露几条 */
const CAT_LIMIT = 3;

const home = ref<MmHomeView | null>(null);
const error = ref('');
const filter = ref<TodoFilter>('all');
const catOpen = reactive<Record<string, boolean>>({});

const todoGroups = computed(() => groupTodosByType(home.value?.todos ?? [], filter.value));
const boards = computed(() => home.value?.projectBoards ?? []);
const catItems = (g: TodoTypeGroup) => (catOpen[g.key] ? g.items : g.items.slice(0, CAT_LIMIT));
const clampPct = (n: number | undefined) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

async function refresh(): Promise<void> {
  try {
    home.value = await mm<MmHomeView>('home.get');
    error.value = '';
  } catch (e) {
    error.value = errorMessage(e);
  }
}
function openProject(id: string): void {
  openLink({ kind: 'project', id });
}
function newMeeting(): void {
  pendingCreateMeeting.value = true;
  goTab('meetings');
}

watch(() => homeRoleLabel(home.value), (r) => { if (r) emit('role', r); }, { immediate: true });

onMounted(() => { void refresh(); });
defineExpose({ refresh });
</script>

<style scoped>
.mm-home { display: grid; gap: 14px; }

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
}
.mm-card__ico.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }

.mm-grow { flex: 1; }
.mm-empty {
  margin: 0;
  padding: 14px 14px;
  border-radius: var(--radius-4);
  background: color-mix(in srgb, var(--color-bg-hover) 65%, transparent);
  border: 1px dashed color-mix(in srgb, var(--color-border) 85%, transparent);
  color: var(--color-text-secondary);
  font-size: 12.5px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.mm-empty i { font-size: 15px; opacity: .75; flex: none; }

/* ── 筛选胶囊条 ── */
.mm-chips {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-pill);
  background: var(--color-bg-hover);
  flex-wrap: wrap;
}
.mm-chip {
  height: 26px;
  padding: 0 11px;
  border-radius: var(--radius-pill);
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color .15s, color .15s, box-shadow .15s;
}
.mm-chip span { opacity: .72; margin-inline-start: 2px; font-variant-numeric: tabular-nums; }
.mm-chip:hover { color: var(--color-text-primary); }
.mm-chip.on {
  background: var(--color-bg-card);
  color: var(--color-text-primary);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--color-text-primary) 10%, transparent);
}
.mm-chip.on span { color: var(--color-brand); opacity: 1; }

/* ── 待我处理：按类型的小卡 ── */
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
.mm-todo__main small { color: var(--color-text-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-todo__side { display: grid; justify-items: end; gap: 4px; }
.mm-todo__hint { font-size: 11.5px; white-space: nowrap; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-todo__hint.urgent { color: var(--color-danger); font-weight: 600; }
.mm-todo__hint.today { color: var(--color-warning); font-weight: 600; }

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

/* ── 我参与的项目：按项目归拢任务和会议 ── */
.mm-boards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
  gap: 12px;
  align-items: start;
}
.mm-board {
  display: grid;
  gap: 10px;
  padding: 12px 14px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-5, var(--radius-4));
  background: var(--color-bg-card);
  min-width: 0;
}
.mm-board__head { display: grid; gap: 8px; padding: 2px 4px 10px; margin: 0 -4px; border-bottom: 1px solid var(--color-border); cursor: pointer; border-radius: var(--radius-3) var(--radius-3) 0 0; }
.mm-board__head:hover .mm-board__title strong, .mm-board__head:hover .mm-board__go { color: var(--color-brand); }
.mm-board__title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.mm-board__title strong { font-size: 15px; font-weight: 800; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__go { margin-inline-start: auto; color: var(--color-text-secondary); font-size: 16px; }
.mm-board__stat { display: flex; align-items: center; gap: 10px; }
.mm-board__stat small { color: var(--color-text-secondary); font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.mm-board__stat small.bad { color: var(--color-danger); font-weight: 700; }
.mm-bar { flex: 1; min-width: 70px; height: 6px; border-radius: 4px; background: var(--color-bg-hover); overflow: hidden; }
.mm-bar i { display: block; height: 100%; border-radius: 4px; background: var(--color-brand); }
.mm-bar i.bad { background: var(--color-danger); }

.mm-board__sec { display: grid; gap: 4px; min-width: 0; }
.mm-board__sec h4 { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: var(--color-text-secondary); }
.mm-board__sec h4 i { font-size: 13px; }
.mm-board__sec h4 span { font-weight: 600; opacity: .75; font-variant-numeric: tabular-nums; }
.mm-board__none { margin: 0; padding: 6px 0 2px; color: var(--color-text-secondary); font-size: 12.5px; display: flex; align-items: center; gap: 8px; }
.mm-board__none .ss-link { font-size: 12.5px; }
.mm-board__list { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; }
.mm-board__list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  margin: 0 -8px;
  border-radius: var(--radius-3);
  cursor: pointer;
  min-width: 0;
  transition: background-color .15s;
}
.mm-board__list li:hover { background: var(--color-bg-hover); }
.mm-board__list li:hover strong { color: var(--color-brand); }
.mm-board__main { flex: 1; display: grid; gap: 1px; min-width: 0; }
.mm-board__main strong { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__main small { color: var(--color-text-secondary); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-board__pct { flex: none; color: var(--color-text-secondary); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.mm-board__more { justify-self: start; display: inline-flex; align-items: center; gap: 2px; font-size: 12px; }

.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>
