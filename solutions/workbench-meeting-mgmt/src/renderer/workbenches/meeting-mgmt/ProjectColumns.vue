<template>
  <div class="mm-pcols" :class="{ empty: !tree.length, single }" data-test="mm-pcols">
    <p v-if="!tree.length" class="mm-pcols__empty"><i class="ri-folder-open-line" aria-hidden="true"></i><span>{{ $t('还没有参与的项目') }}</span></p>
    <template v-else>
      <!-- ① 项目（single：首页项目卡片里展开的只是这一个项目，不再列项目栏） -->
      <section v-if="!single" class="mm-pcol c1" data-test="mm-pcol-projects">
        <header class="mm-pcol__head">
          <span class="mm-pcol__no" aria-hidden="true">1</span>
          <strong>{{ $t('项目') }}</strong>
          <span class="mm-pcol__n">{{ tree.length }}</span>
        </header>
        <div ref="col1" class="mm-pcol__body" role="listbox" :aria-label="$t('项目')" @keydown="onListKey($event, 0)">
          <div
            v-for="p in projectItems"
            :key="p.key"
            class="mm-item"
            :class="{ on: p.id === projectId, late: p.late }"
            role="option"
            :aria-selected="p.id === projectId"
            :tabindex="p.id === projectId ? 0 : -1"
            :data-key="p.key"
            :data-test="`mm-pcol-p-${p.id}`"
            :title="$t('双击打开项目')"
            @click="pickProject(p.id)"
            @dblclick="openLink({ kind: 'project', id: p.id })"
          >
            <span class="mm-item__ico" :class="p.tone" aria-hidden="true"><i :class="p.icon"></i></span>
            <span class="mm-item__main">
              <strong :title="p.title">{{ p.title }}</strong>
              <small :title="p.note">{{ p.note }}</small>
              <span class="mm-item__foot">
                <span v-for="tg in p.tags" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
                <span v-if="p.progress" class="mm-item__prog" :title="p.progress.title">
                  <span class="mm-bar"><i :class="{ bad: p.progress.bad }" :style="{ width: `${p.progress.pct}%` }"></i></span>
                  <small>{{ p.progress.text }}</small>
                </span>
              </span>
            </span>
            <i class="ri-arrow-right-s-line mm-item__go" aria-hidden="true"></i>
          </div>
        </div>
      </section>

      <!-- ② 会议（选中项目的） -->
      <section class="mm-pcol c2" data-test="mm-pcol-meetings">
        <header class="mm-pcol__head">
          <span class="mm-pcol__no" aria-hidden="true">2</span>
          <strong>{{ $t('会议') }}</strong>
          <span class="mm-pcol__n">{{ project?.meetings.length ?? 0 }}</span>
          <span class="mm-grow"></span>
          <button v-if="project && !single" type="button" class="ss-link mm-pcol__link" data-test="mm-pcol-open-project" @click="openLink({ kind: 'project', id: project.id })">
            {{ $t('打开项目') }}<i class="ri-arrow-right-up-line" aria-hidden="true"></i>
          </button>
        </header>
        <p v-if="project && !single" class="mm-pcol__ctx" data-test="mm-pcol-project-ctx">
          <i class="ri-folder-3-line" aria-hidden="true"></i>
          <span :title="project.name">{{ project.name }}</span>
          <em>{{ $t('负责人 {p0}', { p0: project.isOwner ? $t('{p0}（我）', { p0: project.ownerName }) : project.ownerName }) }}</em>
        </p>
        <div ref="col2" class="mm-pcol__body" role="listbox" :aria-label="$t('会议')" @keydown="onListKey($event, 1)">
          <p v-if="!meetingItems.length" class="mm-pcol__none" data-test="mm-pcol-meetings-empty">{{ $t('这个项目还没有和你有关的会议') }}</p>
          <div
            v-for="m in meetingItems"
            :key="m.key"
            class="mm-item"
            :class="[m.kind, { on: m.key === meetingKey, late: m.late }]"
            role="option"
            :aria-selected="m.key === meetingKey"
            :tabindex="m.key === meetingKey ? 0 : -1"
            :data-key="m.key"
            :data-test="m.kind === 'other' ? `mm-pcol-o-${projectId}` : `mm-pcol-m-${m.id}`"
            :title="m.kind === 'meeting' ? $t('双击打开会议') : undefined"
            @click="pickMeeting(m.key)"
            @dblclick="m.kind === 'meeting' && openLink({ kind: 'meeting', id: m.id })"
          >
            <span class="mm-item__ico" :class="m.tone" aria-hidden="true"><i :class="m.icon"></i></span>
            <span class="mm-item__main">
              <strong :title="m.title">{{ m.title }}</strong>
              <small :title="m.note">{{ m.note }}</small>
              <span class="mm-item__foot">
                <span v-for="tg in m.tags" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
                <span v-if="m.progress" class="mm-item__prog" :title="m.progress.title">
                  <span class="mm-bar"><i :class="{ bad: m.progress.bad }" :style="{ width: `${m.progress.pct}%` }"></i></span>
                  <small>{{ m.progress.text }}</small>
                </span>
              </span>
            </span>
            <i class="ri-arrow-right-s-line mm-item__go" aria-hidden="true"></i>
          </div>
        </div>
      </section>

      <!-- ③ 进展（选中会议的；项目还没有会议时是项目概况） -->
      <section class="mm-pcol prog" data-test="mm-pcol-progress">
        <header class="mm-pcol__head">
          <span class="mm-pcol__no" aria-hidden="true">3</span>
          <strong>{{ $t('进展') }}</strong>
          <small class="mm-pcol__sub" :title="progressTitle">{{ progressTitle }}</small>
        </header>
        <div ref="col3" class="mm-pcol__body prog" @keydown="onProgressKey">
          <template v-if="meeting">
            <div class="mm-prog__head">
              <span v-for="tg in meetingTags(meeting)" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
              <span class="mm-grow"></span>
              <button type="button" class="mm-btn sm soft" data-test="mm-prog-open" @click="openLink({ kind: 'meeting', id: meeting.id })">
                {{ $t('打开会议') }}<i class="ri-arrow-right-up-line" aria-hidden="true"></i>
              </button>
            </div>
            <ol class="mm-steps" :aria-label="$t('进度阶段')" data-test="mm-prog-steps">
              <li v-for="(s, i) in meetingSteps(meeting)" :key="s.label" :class="s.state" :aria-current="s.state === 'cur' ? 'step' : undefined">
                <span class="mm-steps__dot"><i v-if="s.state === 'done'" class="ri-check-line" aria-hidden="true"></i><template v-else>{{ i + 1 }}</template></span>
                <span class="mm-steps__label">{{ s.label }}</span>
              </li>
            </ol>
            <p class="mm-prog__note" :class="meetingTone(meeting)" data-test="mm-prog-note">
              <i :class="NOTE_ICON[meetingTone(meeting)] || 'ri-information-line'" aria-hidden="true"></i><span>{{ meeting.note }}</span>
            </p>
            <dl class="mm-facts">
              <template v-for="f in meetingFacts(meeting)" :key="f.label">
                <dt>{{ f.label }}</dt>
                <dd :class="f.tone"><span v-if="f.pct !== undefined" class="mm-bar wide"><i :class="{ bad: f.tone === 'bad' }" :style="{ width: `${f.pct}%` }"></i></span>{{ f.value }}</dd>
              </template>
            </dl>
          </template>
          <template v-else-if="otherSel && project">
            <p class="mm-prog__note" data-test="mm-prog-note">
              <i class="ri-information-line" aria-hidden="true"></i><span>{{ $t('这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身') }}</span>
            </p>
          </template>
          <template v-else-if="project">
            <p class="mm-prog__note" :class="project.overdue ? 'bad' : ''" data-test="mm-prog-note">
              <i :class="project.overdue ? NOTE_ICON.bad : 'ri-information-line'" aria-hidden="true"></i><span>{{ project.note }}</span>
            </p>
            <dl class="mm-facts">
              <template v-for="f in projectFacts(project)" :key="f.label">
                <dt>{{ f.label }}</dt>
                <dd :class="f.tone"><span v-if="f.pct !== undefined" class="mm-bar wide"><i :class="{ bad: f.tone === 'bad' }" :style="{ width: `${f.pct}%` }"></i></span>{{ f.value }}</dd>
              </template>
            </dl>
          </template>

          <!-- 任务：每条一行（状态、进度、说明），点开看它自己的阶段和关键信息 -->
          <section v-if="meeting || otherSel" class="mm-ptasks" data-test="mm-prog-tasks">
            <h5>{{ meeting ? $t('派发的任务') : $t('任务') }}<span>{{ taskList.length }}</span></h5>
            <p v-if="!taskList.length" class="mm-pcol__none inline">{{ taskEmpty }}</p>
            <ul v-else>
              <li v-for="t in taskList" :key="t.id" class="mm-ptask" :class="[taskTone(t), { open: openTasks.has(t.id) }]" :data-test="`mm-prog-t-${t.id}`">
                <button type="button" class="mm-ptask__row" :aria-expanded="openTasks.has(t.id)" :data-test="`mm-prog-ttoggle-${t.id}`" @click="toggleTask(t.id)">
                  <span class="mm-ptask__ico" aria-hidden="true"><i :class="taskIcon(t)"></i></span>
                  <span class="mm-item__main">
                    <strong :title="t.title">{{ t.title }}</strong>
                    <small :title="t.note">{{ t.note }}</small>
                    <span class="mm-item__foot">
                      <span v-for="tg in taskTags(t)" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
                      <span v-if="t.status !== 'done'" class="mm-item__prog" :title="$t('进度 {n}%', { n: clamp(t.percent) })">
                        <span class="mm-bar"><i :class="{ bad: t.overdue }" :style="{ width: `${clamp(t.percent)}%` }"></i></span>
                        <small>{{ clamp(t.percent) }}%</small>
                      </span>
                    </span>
                  </span>
                  <i class="mm-ptask__caret" :class="openTasks.has(t.id) ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i>
                </button>
                <div v-if="openTasks.has(t.id)" class="mm-ptask__det" :data-test="`mm-prog-tdet-${t.id}`">
                  <ol class="mm-steps sm" :aria-label="$t('进度阶段')" :data-test="`mm-prog-tsteps-${t.id}`">
                    <li v-for="(s, i) in taskSteps(t)" :key="s.label" :class="s.state" :aria-current="s.state === 'cur' ? 'step' : undefined">
                      <span class="mm-steps__dot"><i v-if="s.state === 'done'" class="ri-check-line" aria-hidden="true"></i><template v-else>{{ i + 1 }}</template></span>
                      <span class="mm-steps__label">{{ s.label }}</span>
                    </li>
                  </ol>
                  <dl class="mm-facts">
                    <template v-for="f in taskFacts(t)" :key="f.label">
                      <dt>{{ f.label }}</dt>
                      <dd :class="f.tone"><span v-if="f.pct !== undefined" class="mm-bar wide"><i :class="{ bad: f.tone === 'bad' }" :style="{ width: `${f.pct}%` }"></i></span>{{ f.value }}</dd>
                    </template>
                  </dl>
                  <div class="mm-ptask__act">
                    <button type="button" class="mm-btn sm soft" :data-test="`mm-prog-topen-${t.id}`" @click="openLink({ kind: 'task', id: t.id })">
                      {{ $t('打开任务') }}<i class="ri-arrow-right-up-line" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 首页「我的项目」：项目 / 会议 / 进展 三栏联动（2026-12-02）。
 * ① 项目：和我有关、没归档的项目（状态、任务进度、一句话说明，有逾期标红）；
 * ② 会议：选中项目里我看得到的会议（走到哪一步、在等谁）；会议我没参加、但和我有关的任务归在末尾「其他任务」；
 * ③ 进展：选中会议的阶段条、说明、关键信息和它派发的任务（每条任务点开看自己的阶段与关键信息）；项目还没有会议时是项目概况。
 * 选项目时会议栏换成它的会议并自动选上（记住每个项目上次选的会议）；数据刷新后保留选择。
 * 键盘：栏内 ↑↓ / Home / End 移动，→ 去下一栏，← 回上一栏，Enter 打开对应页面。
 * 2.2.0：首页不再默认摆三层（项目 → 会议 → 进展）；项目卡片点「展开」才出这里的 single 模式（会议 + 进展两栏）。
 */
import { computed, nextTick, ref, watch } from 'vue';
import type { MmTreeMeeting, MmTreeProject, MmTreeTask } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { MEETING_STATUS_LABEL, PROJECT_STATUS_LABEL, TASK_STATUS_LABEL, fmtAgo, openLink } from './shared';
import { MEETING_STATUS_TONE, dueDayLabel, fmtMd } from './meetingUi';

/** single（2.2.0）：只摆会议、进展两栏（首页「我的项目」卡片里点「展开」时，tree 只给这一个项目） */
const props = defineProps<{ tree: MmTreeProject[]; single?: boolean }>();

type Tone = '' | 'ok' | 'brand' | 'warn' | 'bad' | 'muted';
interface Tag { text: string; tone: Tone }
interface Progress { pct: number; text: string; title: string; bad: boolean }
interface Item { key: string; id: string; kind: 'project' | 'meeting' | 'other'; title: string; note: string; icon: string; tone: Tone; tags: Tag[]; progress?: Progress; late: boolean }
interface Fact { label: string; value: string; tone?: Tone; pct?: number }
type StepState = 'done' | 'cur' | 'todo' | 'skip' | 'bad';

const NOTE_ICON: Partial<Record<Tone, string>> = { bad: 'ri-error-warning-line', warn: 'ri-time-line', ok: 'ri-checkbox-circle-line' };

const attr = (v: string) => v.replace(/["\\]/g, '\\$&');
const pct = (a: number, b: number) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const doneOf = (done: number, total: number, overdue: number): Progress | undefined =>
  total ? { pct: pct(done, total), text: `${done}/${total}`, title: i18nT('任务完成 {a}/{b}', { a: done, b: total }), bad: overdue > 0 } : undefined;

// ── 每一栏的条目 ───────────────────────────────────

const projectItems = computed<Item[]>(() => props.tree.map((p) => ({
  key: `p:${p.id}`, id: p.id, kind: 'project', title: p.name, note: p.note,
  icon: 'ri-folder-3-line', tone: p.overdue ? 'bad' : p.status === 'closing' ? 'warn' : 'brand',
  tags: [
    { text: PROJECT_STATUS_LABEL[p.status] || p.status, tone: p.status === 'active' ? 'brand' : 'warn' },
    ...(p.isOwner ? [{ text: i18nT('我负责'), tone: '' as Tone }] : []),
  ],
  progress: doneOf(p.done, p.total, p.overdue), late: p.overdue > 0,
})));

function meetingTone(m: MmTreeMeeting): Tone {
  return m.overdue ? 'bad' : (MEETING_STATUS_TONE[m.status] as Tone) || '';
}
function meetingTags(m: MmTreeMeeting): Tag[] {
  return [
    { text: MEETING_STATUS_LABEL[m.status] || m.status, tone: (MEETING_STATUS_TONE[m.status] as Tone) || '' },
    ...(m.isHost ? [{ text: i18nT('我主持'), tone: '' as Tone }] : []),
  ];
}

const projectId = ref('');
const meetingKey = ref('');
/** 每个项目上次选的会议（切回来还是它） */
const lastPick = new Map<string, string>();

const project = computed(() => props.tree.find((p) => p.id === projectId.value));

const meetingItems = computed<Item[]>(() => {
  const p = project.value;
  if (!p) return [];
  const out: Item[] = p.meetings.map((m) => ({
    key: `m:${m.id}`, id: m.id, kind: 'meeting', title: m.title, note: `${fmtMd(m.time)} · ${m.note}`,
    icon: 'ri-vidicon-line', tone: meetingTone(m), tags: meetingTags(m), progress: doneOf(m.done, m.total, m.overdue), late: m.overdue > 0,
  }));
  if (p.otherTasks.length) {
    const late = p.otherTasks.filter((t) => t.overdue).length;
    out.push({
      key: `o:${p.id}`, id: p.id, kind: 'other', title: i18nT('其他任务'),
      note: i18nT('{n} 项任务和你有关，但所属会议你没参加', { n: p.otherTasks.length }),
      icon: 'ri-stack-line', tone: late ? 'bad' : 'muted', tags: [],
      progress: doneOf(p.otherTasks.filter((t) => t.status === 'done').length, p.otherTasks.length, late), late: late > 0,
    });
  }
  return out;
});

const meeting = computed(() => (meetingKey.value.startsWith('m:') ? project.value?.meetings.find((m) => `m:${m.id}` === meetingKey.value) : undefined));
const otherSel = computed(() => !!project.value && meetingKey.value === `o:${project.value.id}`);
const taskList = computed<MmTreeTask[]>(() => meeting.value?.tasks ?? (otherSel.value ? project.value!.otherTasks : []));
const taskEmpty = computed(() => {
  const m = meeting.value;
  if (!m) return '';
  return m.status === 'dispatched' ? i18nT('这场会派发的任务你都看不到') : m.status === 'ended' ? i18nT('这场会不需要生成任务') : i18nT('方案确认后才会派发任务');
});
const progressTitle = computed(() => meeting.value?.title ?? (otherSel.value ? i18nT('其他任务') : project.value?.name ?? ''));

/** 选中的会议在不在当前项目里；不在就用这个项目上次选的，再不行选第一场 */
function settleMeeting(): void {
  const keys = meetingItems.value.map((m) => m.key);
  if (keys.includes(meetingKey.value)) return;
  const last = lastPick.get(projectId.value);
  meetingKey.value = last && keys.includes(last) ? last : keys[0] ?? '';
}

watch(() => props.tree, (tree) => {
  if (!tree.some((p) => p.id === projectId.value)) projectId.value = tree[0]?.id ?? '';
  settleMeeting();
}, { immediate: true });

const col1 = ref<HTMLElement | null>(null);
const col2 = ref<HTMLElement | null>(null);
const col3 = ref<HTMLElement | null>(null);

function pickProject(id: string): void {
  if (id === projectId.value) return;
  projectId.value = id;
  meetingKey.value = '';
  settleMeeting();
  void nextTick(() => { col2.value?.scrollTo?.({ top: 0 }); col3.value?.scrollTo?.({ top: 0 }); });
}
function pickMeeting(key: string): void {
  if (key === meetingKey.value) return;
  meetingKey.value = key;
  lastPick.set(projectId.value, key);
  void nextTick(() => col3.value?.scrollTo?.({ top: 0 }));
}

// ── 任务（进展栏里点开 / 收起） ──────────────────────

const openTasks = ref(new Set<string>());
function toggleTask(id: string): void {
  const s = new Set(openTasks.value);
  if (s.has(id)) s.delete(id); else s.add(id);
  openTasks.value = s;
}
function taskTone(t: MmTreeTask): Tone {
  if (t.status === 'done') return 'ok';
  if (t.overdue) return 'bad';
  if (t.objectionStage || t.status === 'to_accept' || t.status === 'accepting') return 'warn';
  return t.status === 'in_progress' ? 'brand' : 'muted';
}
function taskIcon(t: MmTreeTask): string {
  return t.status === 'done' ? 'ri-checkbox-circle-fill' : t.overdue ? 'ri-error-warning-fill' : t.objectionStage ? 'ri-question-answer-line' : 'ri-checkbox-blank-circle-line';
}
function taskTags(t: MmTreeTask): Tag[] {
  const tags: Tag[] = [];
  if (t.objectionStage) tags.push({ text: i18nT('异议中'), tone: 'warn' });
  else tags.push({ text: TASK_STATUS_LABEL[t.status] || t.status, tone: t.status === 'done' ? 'ok' : t.status === 'to_accept' || t.status === 'accepting' ? 'warn' : t.status === 'in_progress' ? 'brand' : '' });
  if (t.overdue) tags.push({ text: i18nT('逾期 {n} 天', { n: Math.max(1, t.overdueDays) }), tone: 'bad' });
  if (t.mine) tags.push({ text: i18nT('我的'), tone: 'brand' });
  else if (t.byMe) tags.push({ text: i18nT('我派发'), tone: '' });
  return tags;
}

// ── 阶段条与关键信息 ────────────────────────────────

const MEETING_PHASES: Array<{ label: string; statuses: string[] }> = [
  { label: i18nT('录音处理'), statuses: ['pending_upload', 'processing', 'failed'] },
  { label: i18nT('发言确认'), statuses: ['pending_assign', 'pending_confirm'] },
  { label: i18nT('纪要定稿'), statuses: ['pending_review', 'finalized', 'ended'] },
  { label: i18nT('执行方案'), statuses: ['pending_owner', 'plan_confirm'] },
  { label: i18nT('任务派发'), statuses: ['dispatched'] },
];
const TASK_PHASES: Array<{ label: string; status: string }> = [
  { label: i18nT('待接收'), status: 'to_accept' },
  { label: i18nT('未开始'), status: 'not_started' },
  { label: i18nT('进行中'), status: 'in_progress' },
  { label: i18nT('验收中'), status: 'accepting' },
  { label: i18nT('已完成'), status: 'done' },
];

/** done 走过的 / cur 当前 / todo 还没到 / skip 不需要（「无需生成任务」的会议后面两步）；当前一步出问题标 bad */
function meetingSteps(m: MmTreeMeeting): Array<{ label: string; state: StepState }> {
  const st = m.status;
  const cur = MEETING_PHASES.findIndex((p) => p.statuses.includes(st));
  return MEETING_PHASES.map((p, i) => ({
    label: p.label,
    state: st === 'dispatched' ? 'done'
      : st === 'ended' ? (i <= cur ? 'done' : 'skip')
        : i < cur ? 'done' : i === cur ? (st === 'failed' ? 'bad' : 'cur') : 'todo',
  }));
}
function taskSteps(t: MmTreeTask): Array<{ label: string; state: StepState }> {
  const cur = TASK_PHASES.findIndex((p) => p.status === t.status);
  return TASK_PHASES.map((p, i) => ({
    label: p.label,
    state: t.status === 'done' ? 'done' : i < cur ? 'done' : i === cur ? (t.overdue || t.objectionStage ? 'bad' : 'cur') : 'todo',
  }));
}
function meetingFacts(m: MmTreeMeeting): Fact[] {
  return [
    { label: i18nT('时间'), value: fmtMd(m.time) },
    { label: i18nT('主持人'), value: m.isHost ? i18nT('{p0}（我）', { p0: m.hostName }) : m.hostName },
    ...(m.total ? [
      { label: i18nT('任务完成'), value: `${m.done}/${m.total}`, pct: pct(m.done, m.total), tone: (m.overdue ? 'bad' : undefined) as Tone | undefined },
      { label: i18nT('逾期任务'), value: m.overdue ? i18nT('{n} 项', { n: m.overdue }) : i18nT('没有'), tone: (m.overdue ? 'bad' : 'ok') as Tone },
    ] : []),
  ];
}
function projectFacts(p: MmTreeProject): Fact[] {
  return [
    { label: i18nT('项目负责人'), value: p.isOwner ? i18nT('{p0}（我）', { p0: p.ownerName }) : p.ownerName },
    { label: i18nT('状态'), value: PROJECT_STATUS_LABEL[p.status] || p.status },
    { label: i18nT('任务完成'), value: p.total ? `${p.done}/${p.total}` : i18nT('还没有派发任务'), pct: p.total ? pct(p.done, p.total) : undefined, tone: p.overdue ? 'bad' : undefined },
    { label: i18nT('逾期任务'), value: p.overdue ? i18nT('{n} 项', { n: p.overdue }) : i18nT('没有'), tone: p.overdue ? 'bad' : 'ok' },
  ];
}
function taskFacts(t: MmTreeTask): Fact[] {
  const due = t.due ? dueDayLabel(t.due).md : '—';
  return [
    { label: i18nT('接收人'), value: t.mine ? i18nT('{p0}（我）', { p0: t.assigneeName }) : t.assigneeName },
    ...(t.deptName ? [{ label: i18nT('部门'), value: t.deptName }] : []),
    { label: i18nT('任务负责人'), value: t.byMe ? i18nT('{p0}（我）', { p0: t.ownerNames }) : t.ownerNames },
    { label: i18nT('截止'), value: t.overdue ? i18nT('{p0} · 逾期 {n} 天', { p0: due, n: Math.max(1, t.overdueDays) }) : due, tone: t.overdue ? 'bad' : undefined },
    t.status === 'done'
      ? { label: i18nT('完成时间'), value: t.doneAt ? fmtMd(t.doneAt) : '—', tone: 'ok' as Tone }
      : { label: i18nT('进度'), value: `${clamp(t.percent)}%`, pct: clamp(t.percent), tone: (t.overdue ? 'bad' : undefined) as Tone | undefined },
    ...(t.status !== 'done' && t.status !== 'to_accept' ? [{ label: i18nT('最近更新'), value: fmtAgo(t.lastProgressAt) }] : []),
  ];
}

// ── 键盘 ───────────────────────────────────────────

function focusIn(el: HTMLElement | null, key: string): void {
  void nextTick(() => {
    const target = el?.querySelector<HTMLElement>(`[data-key="${attr(key)}"]`);
    target?.focus();
    target?.scrollIntoView?.({ block: 'nearest' });
  });
}
function onListKey(ev: KeyboardEvent, col: 0 | 1): void {
  const list = col === 0 ? projectItems.value : meetingItems.value;
  const cur = col === 0 ? `p:${projectId.value}` : meetingKey.value;
  const i = list.findIndex((x) => x.key === cur);
  const pick = (it: Item | undefined) => {
    if (!it) return;
    if (col === 0) pickProject(it.id); else pickMeeting(it.key);
    focusIn(col === 0 ? col1.value : col2.value, it.key);
  };
  let handled = true;
  if (ev.key === 'ArrowDown') pick(list[Math.min(list.length - 1, i + 1)]);
  else if (ev.key === 'ArrowUp') pick(list[Math.max(0, i - 1)]);
  else if (ev.key === 'Home') pick(list[0]);
  else if (ev.key === 'End') pick(list[list.length - 1]);
  else if (ev.key === 'ArrowRight') {
    if (col === 0 && meetingKey.value) focusIn(col2.value, meetingKey.value);
    else if (col === 1) void nextTick(() => col3.value?.querySelector<HTMLElement>('button')?.focus());
  } else if (ev.key === 'ArrowLeft') {
    if (col === 1 && !props.single) focusIn(col1.value, `p:${projectId.value}`);
  } else if (ev.key === 'Enter') {
    const it = list[i];
    if (it?.kind === 'project') openLink({ kind: 'project', id: it.id });
    else if (it?.kind === 'meeting') openLink({ kind: 'meeting', id: it.id });
  } else handled = false;
  if (handled) ev.preventDefault();
}
function onProgressKey(ev: KeyboardEvent): void {
  if (ev.key !== 'ArrowLeft' || !meetingKey.value) return;
  ev.preventDefault();
  focusIn(col2.value, meetingKey.value);
}
</script>

<style scoped>
/*
 * 三栏是一整块（2026-12-05 按用户意见）：原来三张分开的卡片看不出「选项目 → 看会议 → 看进展」的联动。
 * 现在外面一个框、栏与栏之间不留缝，靠背景色逐级加深区分（项目 → 会议 → 进展）。
 * 底色用中性灰（2026-12-05 用户选的方案 A）：原来是品牌紫的淡色，和橙 / 红 / 绿的状态色放一起不和谐；
 * 选中的项目条用会议栏的底色、一直铺到栏边，选中的会议条用进展栏的底色，看得出它「连着」右边那一栏。
 */
.mm-pcols {
  --pc-bg1: var(--color-bg-card);
  --pc-bg2: color-mix(in srgb, var(--color-text-primary) 2.5%, var(--color-bg-card));
  --pc-bg3: color-mix(in srgb, var(--color-text-primary) 5%, var(--color-bg-card));
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.3fr);
  gap: 0;
  min-width: 0;
  border: 1px solid var(--color-border); border-radius: var(--radius-5, var(--radius-4)); overflow: hidden;
}
.mm-pcols.empty { border: none; border-radius: 0; overflow: visible; }
.mm-pcols.single { grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); }
.mm-pcols.single .mm-pcol { height: clamp(320px, 46vh, 520px); }
@media (max-width: 1180px) {
  .mm-pcols { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .mm-pcol.prog { grid-column: 1 / -1; height: auto; max-height: 560px; }
  .mm-pcols.single .mm-pcol.prog { grid-column: auto; }
}
@media (max-width: 760px) {
  .mm-pcols, .mm-pcols.single { grid-template-columns: minmax(0, 1fr); }
  .mm-pcol { height: auto; max-height: 420px; }
}
.mm-pcols__empty {
  grid-column: 1 / -1; margin: 0; padding: 14px; border-radius: var(--radius-4); display: flex; align-items: center; gap: 8px;
  background: color-mix(in srgb, var(--color-bg-hover) 65%, transparent); border: 1px dashed color-mix(in srgb, var(--color-border) 85%, transparent);
  color: var(--color-text-secondary); font-size: 12.5px;
}

/* ── 栏 ── */
.mm-pcol {
  display: flex; flex-direction: column; min-width: 0; min-height: 0;
  height: clamp(420px, 62vh, 640px);
  background: var(--pc-bg1); overflow: hidden;
}
.mm-pcol.c2 { background: var(--pc-bg2); }
.mm-pcol.prog { background: var(--pc-bg3); }
.mm-pcol__head {
  flex: none; display: flex; align-items: center; gap: 7px; min-width: 0; padding: 10px 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); font-size: 13px;
}
.mm-pcol__head strong { font-weight: 800; white-space: nowrap; }
.mm-pcol__no {
  width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; flex: none; font-size: 11px; font-weight: 800;
  background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand);
}
.mm-pcol__n { min-width: 20px; height: 18px; padding: 0 6px; border-radius: 9px; display: inline-grid; place-items: center; font-size: 11px; font-weight: 700; background: var(--color-bg-hover); color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-pcol__sub { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-text-secondary); font-size: 12px; }
.mm-pcol__sub::before { content: '·'; margin-inline-end: 6px; }
.mm-pcol__link { font-size: 12px; display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }
.mm-pcol__ctx {
  flex: none; margin: 0; padding: 7px 12px; display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px;
  background: color-mix(in srgb, var(--color-text-primary) 4%, var(--color-bg-card)); border-bottom: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); color: var(--color-text-primary);
}
.mm-pcol__ctx i { color: var(--color-brand); flex: none; }
.mm-pcol__ctx span { font-weight: 700; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-pcol__ctx em { font-style: normal; color: var(--color-text-secondary); white-space: nowrap; flex: none; }
.mm-pcol__ctx em::before { content: '·'; margin-inline-end: 6px; }
.mm-pcol__body {
  flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; outline: none;
  padding: 6px; display: flex; flex-direction: column; gap: 2px;
}
.mm-pcol__body.prog { padding: 12px 14px; gap: 12px; }
.mm-pcol__none { margin: 8px 6px; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-pcol__none.inline { margin: 0; }

/* ── 条目（项目 / 会议） ── */
.mm-item {
  position: relative;
  display: grid; grid-template-columns: 26px minmax(0, 1fr) 14px; align-items: start; gap: 8px; padding: 8px 6px 8px 8px; min-width: 0;
  border-radius: var(--radius-3); border: 1px solid transparent; cursor: pointer; outline: none; transition: background-color .12s, border-color .12s;
}
.mm-item:hover { background: color-mix(in srgb, var(--color-text-primary) 4%, transparent); }
/* 选中：用右边那一栏的底色、铺到栏边（栏内边距 6px），左侧一道品牌色竖条 */
.mm-item.on { margin-inline-end: -6px; border-start-end-radius: 0; border-end-end-radius: 0; }
.mm-pcol.c1 .mm-item.on { background: var(--pc-bg2); }
.mm-pcol.c2 .mm-item.on { background: var(--pc-bg3); }
.mm-item.on::before {
  content: ''; position: absolute; inset-block: 6px; inset-inline-start: 0; width: 3px; border-radius: 2px; background: var(--color-brand);
}
/* 上下排（窄窗口）的时候选中条不往栏边铺（必须写在上面的基础规则之后才盖得住） */
@media (max-width: 760px) {
  .mm-item.on { margin-inline-end: 0; border-radius: var(--radius-3); }
}
.mm-item:focus-visible { border-color: var(--color-brand); }
.mm-item__ico {
  width: 26px; height: 26px; border-radius: var(--radius-3); display: grid; place-items: center; font-size: 14px;
  background: var(--color-bg-hover); color: var(--color-text-secondary);
}
.mm-item__ico.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-item__ico.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-item__ico.warn { background: color-mix(in srgb, var(--color-warning) 15%, transparent); color: var(--color-warning); }
.mm-item__ico.bad { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-item__main { display: grid; gap: 3px; min-width: 0; }
.mm-item__main strong { font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-item__main > small {
  color: var(--color-text-secondary); font-size: 11.5px; line-height: 1.45;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere;
}
.mm-item.late .mm-item__main > small { color: var(--color-danger); }
.mm-item__foot { display: flex; align-items: center; gap: 5px; min-width: 0; flex-wrap: wrap; }
.mm-item__prog { display: inline-flex; align-items: center; gap: 6px; flex: 1; min-width: 90px; max-width: 160px; margin-inline-start: auto; }
.mm-item__prog small { color: var(--color-text-secondary); font-size: 11.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mm-item__go { align-self: center; color: var(--color-text-secondary); opacity: 0; font-size: 15px; transition: opacity .12s; }
.mm-item:hover .mm-item__go { opacity: .6; }
.mm-item.on .mm-item__go { opacity: 1; color: var(--color-brand); }
.mm-item.other .mm-item__main strong { font-weight: 600; color: var(--color-text-secondary); }

.mm-bar { flex: 1; min-width: 40px; height: 6px; border-radius: 4px; background: var(--color-bg-hover); overflow: hidden; display: inline-block; vertical-align: middle; }
.mm-bar i { display: block; height: 100%; border-radius: 4px; background: var(--color-brand); }
.mm-bar i.bad { background: var(--color-danger); }
.mm-bar.wide { width: 120px; flex: none; margin-inline-end: 8px; }

.mm-tag { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: var(--radius-3); font-size: 11px; font-weight: 600; background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; flex: none; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }

/* ── 进展 ── */
.mm-prog__head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mm-grow { flex: 1; }
.mm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: var(--mm-ctl-h-sm, 30px); padding: 0 11px; border-radius: var(--mm-ctl-r-sm, 6px);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-btn.sm { height: var(--mm-ctl-h-sm, 30px); padding: 0 10px; font-size: 12px; }
.mm-btn.soft { background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 26%, var(--color-border)); color: var(--color-brand); }
.mm-btn.soft:hover { background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); }

.mm-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
.mm-steps li { position: relative; display: grid; justify-items: center; gap: 4px; text-align: center; min-width: 0; }
.mm-steps li + li::before {
  content: ''; position: absolute; top: 11px; inset-inline-end: calc(50% + 14px); width: calc(100% - 28px); height: 2px; background: var(--color-border);
}
.mm-steps li.done + li::before { background: var(--color-brand); }
.mm-steps__dot {
  width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 800;
  border: 2px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-secondary); z-index: 1;
}
.mm-steps li.done .mm-steps__dot { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); }
.mm-steps li.cur .mm-steps__dot { border-color: var(--color-brand); color: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 18%, transparent); }
.mm-steps li.bad .mm-steps__dot { border-color: var(--color-danger); color: var(--color-danger); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-danger) 16%, transparent); }
.mm-steps li.skip .mm-steps__dot { border-style: dashed; opacity: .55; }
.mm-steps__label { font-size: 11.5px; color: var(--color-text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.mm-steps li.cur .mm-steps__label { color: var(--color-brand); font-weight: 700; }
.mm-steps li.bad .mm-steps__label { color: var(--color-danger); font-weight: 700; }
.mm-steps li.skip .mm-steps__label { text-decoration: line-through; opacity: .6; }
.mm-steps.sm li + li::before { top: 9px; inset-inline-end: calc(50% + 12px); width: calc(100% - 24px); }
.mm-steps.sm .mm-steps__dot { width: 18px; height: 18px; font-size: 10px; }
.mm-steps.sm .mm-steps__label { font-size: 11px; }

.mm-prog__note {
  margin: 0; display: flex; align-items: flex-start; gap: 8px; padding: 9px 11px; border-radius: var(--radius-4); font-size: 12.5px; line-height: 1.55;
  background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 22%, var(--color-border));
}
.mm-prog__note i { font-size: 15px; margin-top: 1px; color: var(--color-brand); flex: none; }
.mm-prog__note.bad { background: color-mix(in srgb, var(--color-danger) 6%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-danger) 30%, var(--color-border)); }
.mm-prog__note.bad i { color: var(--color-danger); }
.mm-prog__note.warn { background: color-mix(in srgb, var(--color-warning) 8%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-warning) 32%, var(--color-border)); }
.mm-prog__note.warn i { color: var(--color-warning); }
.mm-prog__note.ok { background: color-mix(in srgb, var(--color-success) 7%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-success) 30%, var(--color-border)); }
.mm-prog__note.ok i { color: var(--color-success); }

.mm-facts { margin: 0; display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 6px 14px; font-size: 12.5px; }
.mm-facts dt { color: var(--color-text-secondary); }
.mm-facts dd { margin: 0; display: flex; align-items: center; min-width: 0; font-weight: 600; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.mm-facts dd.bad { color: var(--color-danger); }
.mm-facts dd.ok { color: var(--color-success); }

.mm-ptasks { display: grid; gap: 6px; }
.mm-ptasks h5 { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: var(--color-text-secondary); }
.mm-ptasks h5 span { opacity: .75; font-variant-numeric: tabular-nums; }
.mm-ptasks ul { list-style: none; margin: 0; padding: 0; display: grid; border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-4); background: var(--color-bg-card); overflow: hidden; }
.mm-ptask { min-width: 0; }
.mm-ptask + .mm-ptask { border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-ptask__row {
  width: 100%; display: grid; grid-template-columns: 18px minmax(0, 1fr) 16px; align-items: start; gap: 8px; padding: 9px 11px;
  border: none; background: transparent; font: inherit; color: inherit; text-align: start; cursor: pointer;
  transition: background-color var(--mm-t-fast) ease;
}
.mm-ptask__row:hover { background: color-mix(in srgb, var(--color-text-primary) 2.5%, transparent); }
.mm-ptask__row:hover strong { color: var(--color-brand); }
.mm-ptask__row:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-ptask__ico { font-size: 15px; line-height: 18px; color: var(--color-text-secondary); }
.mm-ptask.ok .mm-ptask__ico { color: var(--color-success); }
.mm-ptask.brand .mm-ptask__ico { color: var(--color-brand); }
.mm-ptask.warn .mm-ptask__ico { color: var(--color-warning); }
.mm-ptask.bad .mm-ptask__ico { color: var(--color-danger); }
.mm-ptask .mm-item__main strong { font-size: 12.5px; font-weight: 600; }
.mm-ptask.bad .mm-item__main > small { color: var(--color-danger); }
.mm-ptask__caret { color: var(--color-text-secondary); font-size: 16px; line-height: 18px; }
.mm-ptask__det { display: grid; gap: 10px; padding: 10px 12px 12px 36px; border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-bg-hover) 32%, transparent); animation: mm-reveal-enter 180ms var(--mm-ease-out) both; }
.mm-ptask__act { display: flex; justify-content: flex-end; }
</style>
