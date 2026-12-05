<template>
  <div class="mm-home" data-test="mm-home">
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span><button type="button" class="ss-link" @click="refresh">{{ $t('重试') }}</button></p>
    <p v-if="!home && !error" class="ss-note"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载首页…') }}</p>

    <template v-if="home">
      <!-- 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 -->
      <section class="mm-card" data-test="mm-home-todos">
        <header class="mm-card__head">
          <span class="mm-card__ico brand" aria-hidden="true"><i class="ri-checkbox-circle-line"></i></span>
          <h3>{{ $t('待处理') }}</h3>
          <span class="mm-card__n" data-test="mm-todo-count">{{ todoList.length }}</span>
          <span class="mm-card__sub">{{ $t('轮到我做的事') }}</span>
          <span class="mm-grow"></span>
          <ScopeSelect v-model="todoScope" :items="allTodos" test-id="mm-todo-scope" />
        </header>
        <p v-if="!todoGroups.length" class="mm-empty" data-test="mm-todo-empty">
          <i class="ri-check-double-line" aria-hidden="true"></i><span>{{ allTodos.length ? $t('这个项目 / 会议下没有待处理的事') : $t('暂无待办') }}</span>
        </p>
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
                  <span class="mm-todo__type" :class="t.urgency" :data-test="`mm-todo-type-${t.id}`">{{ TODO_TYPE_LABEL[t.type] }}</span>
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

      <!-- 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 -->
      <section class="mm-card" data-test="mm-home-followups">
        <header class="mm-card__head">
          <span class="mm-card__ico warn" aria-hidden="true"><i class="ri-send-plane-line"></i></span>
          <h3>{{ $t('待跟进') }}</h3>
          <span class="mm-card__n" data-test="mm-follow-count">{{ followList.length }}</span>
          <span class="mm-card__sub">{{ $t('我派发出去、等别人处理的事') }}</span>
          <span class="mm-grow"></span>
          <ScopeSelect v-model="followScope" :items="allFollowups" test-id="mm-follow-scope" />
        </header>
        <p v-if="nudgeError" class="ss-note danger" data-test="mm-follow-error"><i class="ri-error-warning-line"></i><span>{{ nudgeError }}</span></p>
        <p v-else-if="nudgeDone" class="ss-note" data-test="mm-follow-done"><i class="ri-check-line"></i><span>{{ nudgeDone }}</span></p>
        <p v-if="!followGroups.length" class="mm-empty" data-test="mm-follow-empty">
          <i class="ri-check-double-line" aria-hidden="true"></i>
          <span>{{ allFollowups.length ? $t('这个项目 / 会议下没有要跟进的事') : $t('没有要跟进的事：你派发出去的都已处理，或还不到该催的时候') }}</span>
        </p>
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

      <!-- 3. 我的项目：项目 / 会议 / 进展 三栏联动 -->
      <section class="mm-card" data-test="mm-home-projects">
        <header class="mm-card__head">
          <span class="mm-card__ico brand" aria-hidden="true"><i class="ri-node-tree"></i></span>
          <h3>{{ $t('我的项目') }}</h3>
          <span class="mm-card__n">{{ tree.length }}</span>
          <span class="mm-card__sub">{{ $t('选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样') }}</span>
          <span class="mm-grow"></span>
          <ul class="mm-legend" :aria-label="$t('颜色说明')" data-test="mm-tree-legend">
            <li><i class="ok"></i>{{ $t('已完成') }}</li>
            <li><i class="brand"></i>{{ $t('进行中') }}</li>
            <li><i class="warn"></i>{{ $t('等人处理') }}</li>
            <li><i class="bad"></i>{{ $t('逾期 / 失败') }}</li>
          </ul>
          <button type="button" class="ss-link" @click="goTab('projects')">{{ $t('全部项目') }}<i class="ri-arrow-right-s-line"></i></button>
        </header>
        <ProjectColumns :tree="tree" />
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 首页（2026-12-02 改版，三个模块）。
 * 1. 待处理：轮到我做的事，按待办类型拆开（每类一张小卡，紧急的类型排前，每类先露 CAT_LIMIT 条）；可按具体项目、会议筛选。
 * 2. 待跟进：我派发出去、等别人处理的事（发言确认、方案确认、任务接收、异议驳回待回应、逾期、该更新进度），能催办；同样可筛选。
 * 3. 我的项目：项目 / 会议 / 进展 三栏联动（ProjectColumns）：选项目看它的会议，选会议看阶段、说明和派发的任务。
 * 问候计数卡、通知栏、原来的「我的任务 / 我参与的项目 / 最近会议」都已删；手机端在右上角「手机端」按钮。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmFollowup, MmHomeView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { TODO_ACTION_LABEL, TODO_TYPE_LABEL, errorMessage, fmtAgo, goTab, mm, openLink } from './shared';
import { applyScope, groupFollowups, groupTodosByModule, homeRoleLabel, type ScopeFilter } from './meetingUi';
import ProjectColumns from './ProjectColumns.vue';
import ScopeSelect from './ScopeSelect.vue';

const emit = defineEmits<{ (e: 'role', label: string): void }>();

/** 每类默认露几条 */
const CAT_LIMIT = 3;

const home = ref<MmHomeView | null>(null);
const error = ref('');
const catOpen = reactive<Record<string, boolean>>({});
const todoScope = ref<ScopeFilter>({ projectId: '', meetingId: '' });
const followScope = ref<ScopeFilter>({ projectId: '', meetingId: '' });

const allTodos = computed(() => home.value?.todos ?? []);
const allFollowups = computed(() => home.value?.followups ?? []);
const tree = computed(() => home.value?.projectTree ?? []);
const todoList = computed(() => applyScope(allTodos.value, todoScope.value));
const followList = computed(() => applyScope(allFollowups.value, followScope.value));
const todoGroups = computed(() => groupTodosByModule(todoList.value));
const followGroups = computed(() => groupFollowups(followList.value));

function shown<T>(key: string, items: T[]): T[] {
  return catOpen[key] ? items : items.slice(0, CAT_LIMIT);
}
function toggleCat(key: string): void {
  catOpen[key] = !catOpen[key];
}

async function refresh(): Promise<void> {
  try {
    home.value = await mm<MmHomeView>('home.get');
    error.value = '';
  } catch (e) {
    error.value = errorMessage(e);
  }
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
.mm-card__ico.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-card__n {
  min-width: 20px; height: 20px; padding: 0 7px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
  background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 11.5px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.mm-card__sub { color: var(--color-text-secondary); font-size: 12px; }
.mm-card > .ss-note { margin: 0; }

/* 我的项目：颜色说明 */
.mm-legend { list-style: none; margin: 0; padding: 0; display: inline-flex; align-items: center; gap: 12px; flex-wrap: wrap; color: var(--color-text-secondary); font-size: 11.5px; }
.mm-legend li { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.mm-legend i { width: 8px; height: 8px; border-radius: 50%; background: var(--color-text-secondary); }
.mm-legend i.ok { background: var(--color-success); }
.mm-legend i.brand { background: var(--color-brand); }
.mm-legend i.warn { background: var(--color-warning); }
.mm-legend i.bad { background: var(--color-danger); }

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
/* 待处理按模块分组后，每条是什么事写在标题前的小标签上（2026-12-05） */
.mm-todo__top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.mm-todo__top strong { min-width: 0; }
.mm-todo__type {
  flex: none; padding: 1px 7px; border-radius: var(--radius-2, 4px); font-size: 11px; font-weight: 600; white-space: nowrap;
  background: var(--color-bg-hover); color: var(--color-text-secondary);
}
.mm-todo__type.urgent { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-todo__type.today { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-todo__main small { color: var(--color-text-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-todo__side { display: grid; justify-items: end; gap: 4px; }
.mm-todo__hint { font-size: 11.5px; white-space: nowrap; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-todo__hint.urgent { color: var(--color-danger); font-weight: 600; }
.mm-todo__hint.today { color: var(--color-warning); font-weight: 600; }
.mm-todo__main .mm-nudged { display: inline-flex; align-items: center; gap: 4px; color: var(--color-warning); font-size: 11.5px; }
.mm-btn:disabled { opacity: .55; cursor: default; filter: none; }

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
