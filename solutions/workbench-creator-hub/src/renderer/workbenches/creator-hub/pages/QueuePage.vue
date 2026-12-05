<template>
  <section class="ch-page" data-test="ch-queue">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm danger" :disabled="!liveCount" data-test="ch-queue-stop-all" @click="stopAll"><i class="ri-stop-circle-line"></i>{{ $t('全部停止（{n}）', { n: liveCount }) }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="!finishedCount" @click="clearFinished"><i class="ri-delete-bin-6-line"></i>{{ $t('清理已结束') }}</button>
    </Teleport>

    <div class="ch-kpis">
      <button v-for="s in stateCards" :key="s.id" type="button" class="ch-kpi btn" :class="{ on: state === s.id }" :data-state="s.id" @click="state = state === s.id ? '' : s.id">
        <small><i :class="s.icon"></i>{{ s.label }}</small><strong>{{ s.n }}</strong>
      </button>
    </div>

    <div class="ch-row ch-toolbar">
      <input v-model="q" class="ch-in search" :placeholder="$t('搜索任务名、原因')" />
      <select v-model="type" class="ch-in narrow" :aria-label="$t('类型')">
        <option value="">{{ $t('全部类型') }}</option>
        <option v-for="t in types" :key="t" :value="t">{{ typeLabel(t) }}</option>
      </select>
      <select v-model="trigger" class="ch-in narrow" :aria-label="$t('来源')">
        <option value="">{{ $t('全部来源') }}</option>
        <option value="manual">{{ $t('手动') }}</option>
        <option value="schedule">{{ $t('定时') }}</option>
        <option value="patrol">{{ $t('巡检') }}</option>
        <option value="batch">{{ $t('批量') }}</option>
      </select>
      <span class="ch-muted">{{ $t('共 {n} 条', { n: filtered.length }) }}</span>
      <template v-if="selected.length">
        <button type="button" class="ch-btn sm danger" @click="stopSelected">{{ $t('停止所选（{n}）', { n: selected.length }) }}</button>
        <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
      </template>
    </div>

    <div class="ch-table-wrap">
      <table class="ch-table compact" data-test="ch-task-table">
        <thead>
          <tr>
            <th></th><th>{{ $t('任务') }}</th><th>{{ $t('平台') }}</th><th>{{ $t('类型') }}</th><th>{{ $t('来源') }}</th>
            <th>{{ $t('状态') }}</th><th class="wide">{{ $t('进度 / 原因') }}</th><th>{{ $t('开始') }}</th><th>{{ $t('耗时') }}</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in filtered" :key="t.id" :data-task="t.id" :data-state="t.state">
            <td><input v-if="isLive(t)" v-model="selected" type="checkbox" :value="t.id" :aria-label="$t('选择')" /></td>
            <td class="title">{{ t.title }}</td>
            <td>{{ t.platform ? platformName(t.platform) : '—' }}</td>
            <td>{{ typeLabel(t.type) }}</td>
            <td>{{ triggerLabel(t.trigger) }}</td>
            <td><span class="ch-chip" :class="stateClass(t.state)">{{ stateLabel(t.state) }}</span></td>
            <td class="wide">
              <template v-if="t.state === 'running'">
                <div class="ch-bar"><span :style="{ width: `${Math.round((t.progress || 0) * 100)}%` }"></span></div>
                <small>{{ t.stage || $t('进行中') }}<template v-if="eta(t)"> · {{ $t('剩余') }} {{ eta(t) }}</template></small>
              </template>
              <small v-else-if="t.state === 'waiting'" class="warn">
                {{ serverNotice(t.waitReason, $t('等待中')) }}<template v-if="t.waitUntil && t.waitUntil > now"> · {{ $t('还要 {n}', { n: countdown(t.waitUntil) }) }}</template>
              </small>
              <small v-else-if="t.state === 'skipped'" class="warn">{{ serverNotice(t.waitReason, $t('已跳过')) }}</small>
              <small v-else-if="t.state === 'failed'" class="bad">{{ errorMessage(t.error) }}</small>
              <small v-else-if="t.state === 'review'">{{ t.note && !t.note.startsWith('page:') ? t.note : $t('结果要你到平台上核对后标记') }}</small>
              <small v-else-if="t.note && !t.note.startsWith('page:')">{{ t.note }}</small>
              <!-- 读页面诊断：这次读取走到哪一步、为什么停 -->
              <small v-if="t.diag && t.state !== 'running' && t.diag !== t.error" class="ch-taskdiag" data-test="ch-task-diag"><i class="ri-stethoscope-line"></i> {{ t.diag }}</small>
            </td>
            <td>{{ fmtTime(t.startedAt || t.createdAt) }}</td>
            <td>{{ duration(t) }}</td>
            <td class="ops">
              <button v-if="isLive(t)" type="button" class="ch-btn xs" @click="stop(t)">{{ $t('停止') }}</button>
              <template v-if="t.state === 'review'">
                <button type="button" class="ch-btn xs pri" @click="resolve(t, 'done')">{{ $t('已完成') }}</button>
                <button type="button" class="ch-btn xs" @click="resolve(t, 'failed')">{{ $t('没完成') }}</button>
              </template>
              <button v-if="pageOf(t)" type="button" class="ch-btn xs ghost" :title="$t('跳到这个任务所在的页面')" @click="locate(t)"><i class="ri-focus-3-line"></i></button>
              <button v-if="t.state === 'failed' || t.state === 'waiting' || t.state === 'skipped'" type="button" class="ch-btn xs ghost" :title="$t('让 AI 助手看看为什么')" @click="hub.go('assistant', { task: t.id })"><i class="ri-robot-2-line"></i></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="!filtered.length" class="ch-empty">{{ tasks.length ? $t('没有符合筛选条件的任务') : $t('还没有任务：读作品、监控、发布、下载等动作都会出现在这里') }}</p>

    <!-- S06 后台计划 -->
    <div class="ch-card" data-test="ch-schedule">
      <h3><i class="ri-calendar-check-line"></i>{{ $t('后台计划') }}</h3>
      <label class="ch-check">
        <input type="checkbox" :checked="!!b.settings.background" data-test="ch-background" @change="setBackgroundRun(($event.target as HTMLInputElement).checked)" />
        {{ $t('应用开着就按计划查看（离开工作台页面也继续，仍按低频、风控冷却与夜间休眠执行）') }}
      </label>
      <p class="ch-muted">
        {{ b.quietNow ? $t('现在是夜间休眠时段：自动读取暂停，手动操作不受影响。') : $t('每分钟检查一次，到点的计划一次只跑一个。') }}
      </p>
      <ul class="ch-list">
        <li v-for="j in jobs" :key="j.id">
          <i :class="j.running ? 'ri-loader-4-line spin' : 'ri-time-line'"></i>
          <strong class="grow">{{ $t(j.label) }}</strong>
          <small>{{ $t('每 {n} 分钟检查', { n: Math.round(j.everyMs / 60_000) }) }}</small>
          <small>{{ j.lastAt ? $t('上次 {t}', { t: fmtTime(j.lastAt) }) : $t('还没检查过') }}</small>
          <small v-if="j.nextAt">{{ $t('下次不早于 {t}', { t: fmtTime(j.nextAt) }) }}</small>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * 统一任务队列（S01–S07）：所有读页面 / 监控 / 发布 / 下载 / 导出 / 提文案 / 渲染动作都在这里，
 * 能看到等待原因与倒计时、进度与剩余时间，能停止、批量停止、人工核对结果、跳回对应页面。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { HubTask, TaskState, TaskTrigger, TaskType } from '../../../../shared/creatorHub/types';
import { inScope, useHub, type PageId } from '../console/hubContext';
import { etaText } from '../console/taskRunner';
import { jobStates, setBackground } from '../console/scheduler';
import { PAGES } from '../console/pages';
import { errorMessage, fmtTime, hub as call, platformName, serverNotice } from '../shared';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const tasks = ref<HubTask[]>([...(hub.boot.value?.tasks || [])]);
const now = ref(Date.now());
const q = ref('');
const type = ref('');
const trigger = ref('');
const state = ref<TaskState | ''>('');
const selected = ref<string[]>([]);
const jobs = ref(jobStates());

const LIVE: TaskState[] = ['running', 'queued', 'waiting'];
const isLive = (t: HubTask) => LIVE.includes(t.state);

const scoped = computed(() => tasks.value.filter((t) => inScope(hub.platform.value, t.platform) || !t.platform));
const liveCount = computed(() => scoped.value.filter(isLive).length);
const finishedCount = computed(() => scoped.value.filter((t) => ['done', 'failed', 'cancelled', 'skipped'].includes(t.state)).length);
const types = computed(() => [...new Set(scoped.value.map((t) => t.type))]);

const stateCards = computed(() => [
  { id: 'running' as const, label: i18nT('进行中'), icon: 'ri-loader-4-line', n: scoped.value.filter((t) => t.state === 'running').length },
  { id: 'waiting' as const, label: i18nT('等待中'), icon: 'ri-hourglass-line', n: scoped.value.filter((t) => t.state === 'waiting' || t.state === 'queued').length },
  { id: 'review' as const, label: i18nT('待你核对'), icon: 'ri-question-answer-line', n: scoped.value.filter((t) => t.state === 'review').length },
  { id: 'failed' as const, label: i18nT('失败'), icon: 'ri-error-warning-line', n: scoped.value.filter((t) => t.state === 'failed').length },
  { id: 'skipped' as const, label: i18nT('已跳过'), icon: 'ri-skip-forward-line', n: scoped.value.filter((t) => t.state === 'skipped').length },
  { id: 'done' as const, label: i18nT('已完成'), icon: 'ri-checkbox-circle-line', n: scoped.value.filter((t) => t.state === 'done').length },
  { id: 'cancelled' as const, label: i18nT('已停止'), icon: 'ri-stop-circle-line', n: scoped.value.filter((t) => t.state === 'cancelled').length },
]);

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return scoped.value
    .filter((t) => {
      if (state.value === 'waiting' ? !(t.state === 'waiting' || t.state === 'queued') : state.value && t.state !== state.value) return false;
      if (type.value && t.type !== type.value) return false;
      if (trigger.value && t.trigger !== trigger.value) return false;
      if (!needle) return true;
      return [t.title, t.waitReason, t.error, t.stage, t.note].join(' ').toLowerCase().includes(needle);
    })
    .sort((x, y) => rank(x) - rank(y) || (y.startedAt || y.createdAt) - (x.startedAt || x.createdAt));
});
function rank(t: HubTask): number {
  return ({ running: 0, review: 1, waiting: 2, queued: 2, failed: 3, skipped: 4, done: 4, cancelled: 5 } as Record<string, number>)[t.state] ?? 6;
}

function typeLabel(t: TaskType | string): string {
  const map: Record<string, string> = {
    'login.check': i18nT('检测登录态'), 'login.main': i18nT('检测主站登录'), 'profile.read': i18nT('刷新资料'), 'works.read': i18nT('读本账号作品'),
    'comments.read': i18nT('读评论'), 'monitor.run': i18nT('监控'), download: i18nT('下载'), publish: i18nT('发布'), export: i18nT('导出'),
    collect: i18nT('关键词采集'), 'danmaku.read': i18nT('读弹幕'), 'dm.read': i18nT('读私信'), transcript: i18nT('提文案'), 'remix.render': i18nT('二创渲染'),
    library: i18nT('资料库'), 'rules.run': i18nT('评论规则'), assistant: i18nT('AI 助手'), batch: i18nT('批量'), webhook: 'Webhook', 'insight.read': i18nT('平台数据页'),
  };
  return map[t] || t;
}
function triggerLabel(t: TaskTrigger): string {
  return ({ manual: i18nT('手动'), schedule: i18nT('定时'), patrol: i18nT('巡检'), batch: i18nT('批量') } as Record<string, string>)[t] || t;
}
function stateLabel(s: TaskState): string {
  return ({ queued: i18nT('排队中'), running: i18nT('进行中'), waiting: i18nT('等待中'), done: i18nT('已完成'), failed: i18nT('失败'), cancelled: i18nT('已停止'), review: i18nT('待你核对'), skipped: i18nT('已跳过') } as Record<string, string>)[s] || s;
}
function stateClass(s: TaskState): string {
  return s === 'done' ? 'logged_in' : s === 'failed' ? 'failed' : s === 'waiting' || s === 'review' || s === 'skipped' ? 'warn' : '';
}
const eta = (t: HubTask) => etaText(t, now.value);
function countdown(until: number): string {
  const s = Math.max(0, Math.round((until - now.value) / 1000));
  if (s < 60) return i18nT('{n} 秒', { n: s });
  if (s < 3600) return i18nT('{n} 分钟', { n: Math.ceil(s / 60) });
  return i18nT('{h} 小时 {m} 分', { h: Math.floor(s / 3600), m: Math.round((s % 3600) / 60) });
}
function duration(t: HubTask): string {
  if (!t.startedAt) return '—';
  const end = t.finishedAt || (t.state === 'running' ? now.value : t.startedAt);
  const s = Math.max(0, Math.round((end - t.startedAt) / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s`;
}
function pageOf(t: HubTask): PageId | '' {
  const m = /^page:([a-z]+)/.exec(t.note || '');
  return m && PAGES.some((p) => p.id === m[1]) ? (m[1] as PageId) : '';
}
function locate(t: HubTask): void {
  const p = pageOf(t);
  if (p) hub.go(p, t.platform ? { platform: t.platform } : {});
}

async function refresh(): Promise<void> {
  try {
    const r = await call<{ items: HubTask[] }>('task.list');
    tasks.value = r.items || [];
  } catch { /* 下次再刷 */ }
  jobs.value = jobStates();
}

async function stop(t: HubTask): Promise<void> {
  await hub.cancelTask(t.id);
  await refresh();
}
async function stopSelected(): Promise<void> {
  for (const id of selected.value) await hub.cancelTask(id);
  selected.value = [];
  await refresh();
}
async function stopAll(): Promise<void> {
  if (!(await hub.confirm(i18nT('停止全部 {n} 个进行中 / 等待中的任务？已经在平台上完成的步骤不会撤回。', { n: liveCount.value }), { danger: true }))) return;
  for (const t of scoped.value.filter(isLive)) await hub.cancelTask(t.id).catch(() => {});
  await call('task.cancelAll').catch(() => {});
  await refresh();
}
async function clearFinished(): Promise<void> {
  try {
    const r = await call<{ count: number }>('task.clear');
    hub.toast('success', i18nT('已清理 {n} 条', { n: r.count }));
    await refresh();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function resolve(t: HubTask, outcome: 'done' | 'failed'): Promise<void> {
  const note = await hub.prompt(outcome === 'done' ? i18nT('备注（可空），如「已在平台看到」') : i18nT('没完成的原因（可空）'), '');
  if (note === null) return;
  try {
    await call('task.resolve', { id: t.id, outcome, note });
    await refresh();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function setBackgroundRun(on: boolean): Promise<void> {
  try {
    await call('settings.save', { background: on });
    setBackground(on);
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

// 有活动任务时 2 秒刷一次，没有时 15 秒（倒计时每秒走）
let poll: ReturnType<typeof setTimeout> | null = null;
let tick: ReturnType<typeof setInterval> | null = null;
let alive = true;
function schedule(): void {
  poll = setTimeout(async () => {
    await refresh();
    if (alive) schedule();
  }, liveCount.value ? 2000 : 15_000);
}
const offs: Array<() => void> = [];
onMounted(() => {
  if (hub.query.value.state) state.value = hub.query.value.state as TaskState;
  void refresh();
  schedule();
  tick = setInterval(() => { now.value = Date.now(); }, 1000);
  offs.push(hub.on('task.changed', () => { void refresh(); }));
});
onBeforeUnmount(() => {
  alive = false;
  if (poll) clearTimeout(poll);
  if (tick) clearInterval(tick);
  offs.forEach((f) => f());
});
</script>

<style scoped>
.ch-toolbar .search { width: 220px; }
.ch-in.narrow { width: auto; min-width: 120px; }
.ch-kpi.btn { cursor: pointer; font: inherit; color: inherit; text-align: start; }
.ch-kpi.btn.on { border-color: var(--color-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 25%, transparent); }
.ch-btn.danger { color: var(--color-danger); }
.ch-bar { height: 6px; border-radius: 3px; background: var(--color-border); overflow: hidden; margin-bottom: 3px; min-width: 120px; }
.ch-bar span { display: block; height: 100%; background: var(--color-brand); transition: width 0.4s; }
td.wide { min-width: 220px; }
small.warn { color: var(--color-warning); }
small.bad { color: var(--color-danger); }
.ch-taskdiag { display: block; margin-top: 2px; color: var(--color-text-secondary); }
</style>
