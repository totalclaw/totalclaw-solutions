<template>
  <div class="mm-ptree" data-test="mm-ptree">
    <p v-if="!tree.length" class="mm-ptree__empty"><i class="ri-folder-open-line" aria-hidden="true"></i><span>{{ $t('还没有参与的项目') }}</span></p>
    <template v-else>
      <!-- 左：项目 → 会议 → 任务 三级树；每行带状态、进度和一句话说明 -->
      <div
        ref="treeEl"
        class="mm-ptree__tree"
        role="tree"
        :aria-label="$t('我的项目')"
        data-test="mm-ptree-tree"
        @keydown="onKey"
      >
        <div
          v-for="r in rows"
          :key="r.key"
          class="mm-row"
          :class="[`lv${r.level}`, r.kind, { on: r.key === selKey, late: r.late }]"
          role="treeitem"
          :aria-level="r.level"
          :aria-expanded="r.hasChildren ? r.expanded : undefined"
          :aria-selected="r.key === selKey"
          :tabindex="r.key === selKey ? 0 : -1"
          :data-key="r.key"
          :data-test="`mm-tree-${r.key}`"
          @click="select(r.key, true)"
          @dblclick="openRow(r)"
        >
          <span class="mm-row__indent" aria-hidden="true"><i v-for="n in r.level - 1" :key="n"></i></span>
          <button
            v-if="r.hasChildren"
            type="button"
            class="mm-row__caret"
            tabindex="-1"
            :aria-label="r.expanded ? $t('收起') : $t('展开')"
            :data-test="`mm-tree-toggle-${r.key}`"
            @click.stop="toggle(r.key)"
          ><i :class="r.expanded ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'"></i></button>
          <span v-else class="mm-row__caret none" aria-hidden="true"></span>
          <span class="mm-row__ico" :class="r.tone" aria-hidden="true"><i :class="r.icon"></i></span>
          <span class="mm-row__main">
            <strong :title="r.title">{{ r.title }}</strong>
            <small :title="r.note">{{ r.note }}</small>
          </span>
          <span class="mm-row__meta">
            <span v-for="tg in r.tags" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
            <span v-if="r.progress" class="mm-row__prog" :title="r.progress.title">
              <span class="mm-bar"><i :class="{ bad: r.progress.bad }" :style="{ width: `${r.progress.pct}%` }"></i></span>
              <small>{{ r.progress.text }}</small>
            </span>
          </span>
        </div>
      </div>

      <!-- 右：选中那一级的说明（上下级关系、走到哪一步、等谁、关键信息、下一级） -->
      <aside v-if="sel" class="mm-ptree__detail" data-test="mm-ptree-detail" :aria-label="$t('详情')">
        <nav class="mm-crumbs" :aria-label="$t('所在位置')">
          <template v-for="(c, i) in crumbs" :key="c.key">
            <i v-if="i" class="ri-arrow-right-s-line" aria-hidden="true"></i>
            <button type="button" class="mm-crumb" :class="{ cur: c.key === selKey }" :data-test="`mm-crumb-${c.key}`" @click="select(c.key, true)">
              <i :class="c.icon" aria-hidden="true"></i>{{ c.title }}
            </button>
          </template>
        </nav>

        <header class="mm-det__head">
          <span class="mm-det__kind">{{ KIND_LABEL[sel.kind] }}</span>
          <h4 :title="sel.title">{{ sel.title }}</h4>
          <span v-for="tg in sel.tags" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
          <span class="mm-grow"></span>
          <button v-if="sel.link" type="button" class="mm-btn sm soft" data-test="mm-ptree-open" @click="openLink(sel.link)">
            {{ OPEN_LABEL[sel.kind] }}<i class="ri-arrow-right-up-line" aria-hidden="true"></i>
          </button>
        </header>

        <ol v-if="steps.length" class="mm-steps" :aria-label="$t('进度阶段')" data-test="mm-ptree-steps">
          <li v-for="(s, i) in steps" :key="s.label" :class="s.state" :aria-current="s.state === 'cur' ? 'step' : undefined">
            <span class="mm-steps__dot">
              <i v-if="s.state === 'done'" class="ri-check-line" aria-hidden="true"></i>
              <template v-else>{{ i + 1 }}</template>
            </span>
            <span class="mm-steps__label">{{ s.label }}</span>
          </li>
        </ol>

        <p class="mm-det__note" :class="sel.tone" data-test="mm-ptree-note"><i :class="NOTE_ICON[sel.tone] || 'ri-information-line'" aria-hidden="true"></i><span>{{ sel.note }}</span></p>

        <dl class="mm-facts">
          <template v-for="f in sel.facts" :key="f.label">
            <dt>{{ f.label }}</dt>
            <dd :class="f.tone">
              <span v-if="f.pct !== undefined" class="mm-bar wide"><i :class="{ bad: f.tone === 'bad' }" :style="{ width: `${f.pct}%` }"></i></span>
              {{ f.value }}
            </dd>
          </template>
        </dl>

        <section v-if="sel.children.length || sel.childEmpty" class="mm-kids">
          <h5>{{ sel.childTitle }}<span>{{ sel.children.length }}</span></h5>
          <p v-if="!sel.children.length" class="mm-kids__none">{{ sel.childEmpty }}</p>
          <ul v-else>
            <li v-for="k in sel.children" :key="k.key" :data-test="`mm-kid-${k.key}`" @click="select(k.key, true)">
              <span class="mm-row__ico sm" :class="k.tone" aria-hidden="true"><i :class="k.icon"></i></span>
              <span class="mm-row__main">
                <strong :title="k.title">{{ k.title }}</strong>
                <small :title="k.note">{{ k.note }}</small>
              </span>
              <span v-for="tg in k.tags.slice(0, 2)" :key="tg.text" class="mm-tag" :class="tg.tone">{{ tg.text }}</span>
            </li>
          </ul>
        </section>
      </aside>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 首页「我的项目」：项目 → 会议 → 任务 三级树（2026-12-02）。
 * 左边是树（每行：状态、进度、一句话说明「走到哪、等谁」；有逾期的标红），右边是选中那一级的说明：
 * 所在位置（上级可点）、阶段条、说明、关键信息、下一级列表（点了在树里切过去）。
 * 键盘：↑↓ 移动，→ 展开 / 进下一级，← 收起 / 回上一级，Enter 打开对应页面。
 */
import { computed, nextTick, ref, watch } from 'vue';
import type { MmLink, MmTreeMeeting, MmTreeProject, MmTreeTask } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { MEETING_STATUS_LABEL, PROJECT_STATUS_LABEL, TASK_STATUS_LABEL, fmtAgo, openLink } from './shared';
import { MEETING_STATUS_TONE, dueDayLabel, fmtMd } from './meetingUi';

const props = defineProps<{ tree: MmTreeProject[] }>();

type Kind = 'project' | 'meeting' | 'task' | 'other';
type Tone = '' | 'ok' | 'brand' | 'warn' | 'bad' | 'muted';
interface Tag { text: string; tone: Tone }
interface Row {
  key: string;
  kind: Kind;
  level: 1 | 2 | 3;
  title: string;
  note: string;
  icon: string;
  tone: Tone;
  tags: Tag[];
  progress?: { pct: number; text: string; title: string; bad: boolean };
  hasChildren: boolean;
  expanded: boolean;
  late: boolean;
  parent?: string;
}
interface Fact { label: string; value: string; tone?: Tone; pct?: number }
interface Detail extends Row {
  link?: MmLink;
  facts: Fact[];
  children: Row[];
  childTitle: string;
  childEmpty: string;
}

const KIND_LABEL: Record<Kind, string> = { project: i18nT('项目'), meeting: i18nT('会议'), task: i18nT('任务'), other: i18nT('其他任务') };
const OPEN_LABEL: Record<Kind, string> = { project: i18nT('打开项目'), meeting: i18nT('打开会议'), task: i18nT('打开任务'), other: '' };
const NOTE_ICON: Partial<Record<Tone, string>> = { bad: 'ri-error-warning-line', warn: 'ri-time-line', ok: 'ri-checkbox-circle-line' };

/** 属性选择器里的值（id 是本模块生成的字母数字，这里只防引号和反斜杠） */
const attr = (v: string) => v.replace(/["\\]/g, '\\$&');
const pct = (a: number, b: number) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

// ── 行模型 ─────────────────────────────────────────

function projectRow(p: MmTreeProject): Row {
  const kids = p.meetings.length + (p.otherTasks.length ? 1 : 0);
  return {
    key: `p:${p.id}`, kind: 'project', level: 1, title: p.name, note: p.note,
    icon: 'ri-folder-3-line', tone: p.overdue ? 'bad' : p.status === 'closing' ? 'warn' : 'brand',
    tags: [
      { text: PROJECT_STATUS_LABEL[p.status] || p.status, tone: p.status === 'active' ? 'brand' : 'warn' },
      ...(p.isOwner ? [{ text: i18nT('我负责'), tone: '' as Tone }] : []),
    ],
    progress: p.total ? { pct: pct(p.done, p.total), text: `${p.done}/${p.total}`, title: i18nT('任务完成 {a}/{b}', { a: p.done, b: p.total }), bad: p.overdue > 0 } : undefined,
    hasChildren: kids > 0, expanded: false, late: p.overdue > 0,
  };
}
function meetingRow(m: MmTreeMeeting, parent: string): Row {
  const tone = MEETING_STATUS_TONE[m.status] as Tone;
  return {
    key: `m:${m.id}`, kind: 'meeting', level: 2, title: m.title, note: `${fmtMd(m.time)} · ${m.note}`,
    icon: 'ri-vidicon-line', tone: m.overdue ? 'bad' : tone,
    tags: [
      { text: MEETING_STATUS_LABEL[m.status] || m.status, tone },
      ...(m.isHost ? [{ text: i18nT('我主持'), tone: '' as Tone }] : []),
    ],
    progress: m.total ? { pct: pct(m.done, m.total), text: `${m.done}/${m.total}`, title: i18nT('任务完成 {a}/{b}', { a: m.done, b: m.total }), bad: m.overdue > 0 } : undefined,
    hasChildren: m.tasks.length > 0, expanded: false, late: m.overdue > 0, parent,
  };
}
function taskTone(t: MmTreeTask): Tone {
  if (t.status === 'done') return 'ok';
  if (t.overdue) return 'bad';
  if (t.objectionStage || t.status === 'to_accept') return 'warn';
  return t.status === 'in_progress' ? 'brand' : 'muted';
}
function taskTags(t: MmTreeTask): Tag[] {
  const tags: Tag[] = [];
  if (t.objectionStage) tags.push({ text: i18nT('异议中'), tone: 'warn' });
  else tags.push({ text: TASK_STATUS_LABEL[t.status] || t.status, tone: t.status === 'done' ? 'ok' : t.status === 'to_accept' ? 'warn' : t.status === 'in_progress' ? 'brand' : '' });
  if (t.overdue) tags.push({ text: i18nT('逾期 {n} 天', { n: Math.max(1, t.overdueDays) }), tone: 'bad' });
  if (t.mine) tags.push({ text: i18nT('我的'), tone: 'brand' });
  else if (t.byMe) tags.push({ text: i18nT('我派发'), tone: '' });
  return tags;
}
function taskRow(t: MmTreeTask, parent: string, level: 2 | 3): Row {
  return {
    key: `t:${t.id}`, kind: 'task', level, title: t.title, note: t.note,
    icon: t.status === 'done' ? 'ri-checkbox-circle-fill' : t.overdue ? 'ri-error-warning-fill' : 'ri-checkbox-blank-circle-line', tone: taskTone(t),
    tags: taskTags(t),
    progress: t.status === 'done' ? undefined : { pct: clamp(t.percent), text: `${clamp(t.percent)}%`, title: i18nT('进度 {n}%', { n: clamp(t.percent) }), bad: t.overdue },
    hasChildren: false, expanded: false, late: t.overdue, parent,
  };
}
function otherRow(p: MmTreeProject): Row {
  const late = p.otherTasks.filter((t) => t.overdue).length;
  return {
    key: `o:${p.id}`, kind: 'other', level: 2, title: i18nT('其他任务'),
    note: i18nT('{n} 项任务和你有关，但所属会议你没参加', { n: p.otherTasks.length }),
    icon: 'ri-stack-line', tone: late ? 'bad' : 'muted', tags: [], hasChildren: true, expanded: false, late: late > 0, parent: `p:${p.id}`,
  };
}

// ── 索引（key → 节点与父级），树一变就重建 ───────────

interface Entry { row: Row; project: MmTreeProject; meeting?: MmTreeMeeting; task?: MmTreeTask; kids: string[] }
const index = computed(() => {
  const map = new Map<string, Entry>();
  for (const p of props.tree) {
    const pk = `p:${p.id}`;
    const pe: Entry = { row: projectRow(p), project: p, kids: [] };
    map.set(pk, pe);
    for (const m of p.meetings) {
      const mk = `m:${m.id}`;
      const me: Entry = { row: meetingRow(m, pk), project: p, meeting: m, kids: [] };
      map.set(mk, me);
      pe.kids.push(mk);
      for (const t of m.tasks) {
        map.set(`t:${t.id}`, { row: taskRow(t, mk, 3), project: p, meeting: m, task: t, kids: [] });
        me.kids.push(`t:${t.id}`);
      }
    }
    if (p.otherTasks.length) {
      const ok = `o:${p.id}`;
      const oe: Entry = { row: otherRow(p), project: p, kids: [] };
      map.set(ok, oe);
      pe.kids.push(ok);
      for (const t of p.otherTasks) {
        map.set(`t:${t.id}`, { row: taskRow(t, ok, 3), project: p, task: t, kids: [] });
        oe.kids.push(`t:${t.id}`);
      }
    }
  }
  return map;
});

/** 展开状态：项目默认展开，会议默认收起（点了才展开）；刷新数据时保留用户的展开 / 收起 */
const expanded = ref(new Set<string>());
const touched = new Set<string>();
const selKey = ref('');

watch(index, (map) => {
  const next = new Set<string>();
  for (const [key] of map) {
    if (touched.has(key)) { if (expanded.value.has(key)) next.add(key); continue; }
    if (key.startsWith('p:')) next.add(key);
  }
  expanded.value = next;
  if (!selKey.value || !map.has(selKey.value)) selKey.value = props.tree[0] ? `p:${props.tree[0].id}` : '';
}, { immediate: true });

const rows = computed<Row[]>(() => {
  const out: Row[] = [];
  const walk = (key: string) => {
    const e = index.value.get(key);
    if (!e) return;
    const open = expanded.value.has(key);
    out.push({ ...e.row, expanded: open });
    if (open) for (const k of e.kids) walk(k);
  };
  for (const p of props.tree) walk(`p:${p.id}`);
  return out;
});

function setOpen(key: string, open: boolean): void {
  touched.add(key);
  const s = new Set(expanded.value);
  if (open) s.add(key); else s.delete(key);
  expanded.value = s;
}
function toggle(key: string): void {
  setOpen(key, !expanded.value.has(key));
}
/** 选中：把上级都展开（从右边下一级 / 面包屑点过来时，树里也看得到）；从行上点也顺手展开这一行 */
function select(key: string, expand = false): void {
  const e = index.value.get(key);
  if (!e) return;
  let p = e.row.parent;
  while (p) { if (!expanded.value.has(p)) setOpen(p, true); p = index.value.get(p)?.row.parent; }
  if (expand && e.kids.length && !expanded.value.has(key)) setOpen(key, true);
  selKey.value = key;
  void nextTick(() => {
    const el = treeEl.value?.querySelector<HTMLElement>(`[data-key="${attr(key)}"]`);
    el?.scrollIntoView?.({ block: 'nearest' });
  });
}
function linkOf(e: Entry): MmLink | undefined {
  if (e.row.kind === 'project') return { kind: 'project', id: e.project.id };
  if (e.row.kind === 'meeting' && e.meeting) return { kind: 'meeting', id: e.meeting.id };
  if (e.row.kind === 'task' && e.task) return { kind: 'task', id: e.task.id };
  return undefined;
}
function openRow(r: Row): void {
  const e = index.value.get(r.key);
  const link = e && linkOf(e);
  if (link) openLink(link);
}

// ── 键盘 ───────────────────────────────────────────

const treeEl = ref<HTMLElement | null>(null);
function focusSel(): void {
  void nextTick(() => treeEl.value?.querySelector<HTMLElement>(`[data-key="${attr(selKey.value)}"]`)?.focus());
}
function onKey(ev: KeyboardEvent): void {
  const list = rows.value;
  const i = list.findIndex((r) => r.key === selKey.value);
  const cur = list[i];
  if (!cur) return;
  let handled = true;
  if (ev.key === 'ArrowDown') { if (list[i + 1]) selKey.value = list[i + 1]!.key; }
  else if (ev.key === 'ArrowUp') { if (i > 0) selKey.value = list[i - 1]!.key; }
  else if (ev.key === 'Home') selKey.value = list[0]!.key;
  else if (ev.key === 'End') selKey.value = list[list.length - 1]!.key;
  else if (ev.key === 'ArrowRight') {
    if (cur.hasChildren && !cur.expanded) setOpen(cur.key, true);
    else if (cur.hasChildren && list[i + 1]) selKey.value = list[i + 1]!.key;
  } else if (ev.key === 'ArrowLeft') {
    if (cur.hasChildren && cur.expanded) setOpen(cur.key, false);
    else if (cur.parent) selKey.value = cur.parent;
  } else if (ev.key === 'Enter') openRow(cur);
  else handled = false;
  if (handled) { ev.preventDefault(); focusSel(); }
}

// ── 右边：选中那一级的说明 ──────────────────────────

const crumbs = computed(() => {
  const out: Array<{ key: string; title: string; icon: string }> = [];
  let k: string | undefined = selKey.value;
  while (k) {
    const e = index.value.get(k);
    if (!e) break;
    out.unshift({ key: k, title: e.row.title, icon: e.row.icon });
    k = e.row.parent;
  }
  return out;
});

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
  { label: i18nT('已完成'), status: 'done' },
];

/** 阶段条：done 走过的 / cur 当前 / todo 还没到 / skip 不需要（会议「无需生成任务」后面两步）；当前一步出问题标 bad */
const steps = computed<Array<{ label: string; state: 'done' | 'cur' | 'todo' | 'skip' | 'bad' }>>(() => {
  const e = index.value.get(selKey.value);
  if (!e) return [];
  if (e.row.kind === 'meeting' && e.meeting) {
    const st = e.meeting.status;
    const cur = MEETING_PHASES.findIndex((p) => p.statuses.includes(st));
    return MEETING_PHASES.map((p, i) => ({
      label: p.label,
      state: st === 'dispatched' ? 'done'
        : st === 'ended' ? (i <= cur ? 'done' : 'skip')
          : i < cur ? 'done' : i === cur ? (st === 'failed' ? 'bad' : 'cur') : 'todo',
    }));
  }
  if (e.row.kind === 'task' && e.task) {
    const t = e.task;
    const cur = TASK_PHASES.findIndex((p) => p.status === t.status);
    return TASK_PHASES.map((p, i) => ({
      label: p.label,
      state: t.status === 'done' ? 'done' : i < cur ? 'done' : i === cur ? (t.overdue || t.objectionStage ? 'bad' : 'cur') : 'todo',
    }));
  }
  return [];
});

const sel = computed<Detail | null>(() => {
  const e = index.value.get(selKey.value);
  if (!e) return null;
  const row = { ...e.row, expanded: expanded.value.has(e.row.key) };
  const kids = e.kids.map((k) => index.value.get(k)!.row);
  const base = { ...row, link: linkOf(e), children: kids };
  if (e.row.kind === 'project') {
    const p = e.project;
    return {
      ...base,
      childTitle: i18nT('会议'),
      childEmpty: i18nT('还没有会议'),
      facts: [
        { label: i18nT('项目负责人'), value: p.isOwner ? i18nT('{p0}（我）', { p0: p.ownerName }) : p.ownerName },
        { label: i18nT('状态'), value: PROJECT_STATUS_LABEL[p.status] || p.status },
        { label: i18nT('任务完成'), value: p.total ? `${p.done}/${p.total}` : i18nT('还没有派发任务'), pct: p.total ? pct(p.done, p.total) : undefined, tone: p.overdue ? 'bad' : undefined },
        { label: i18nT('逾期任务'), value: p.overdue ? i18nT('{n} 项', { n: p.overdue }) : i18nT('没有'), tone: p.overdue ? 'bad' : 'ok' },
        { label: i18nT('会议'), value: i18nT('{n} 场', { n: p.meetings.length }) },
      ],
    };
  }
  if (e.row.kind === 'meeting' && e.meeting) {
    const m = e.meeting;
    return {
      ...base,
      childTitle: i18nT('派发的任务'),
      childEmpty: m.status === 'dispatched' ? i18nT('这场会派发的任务你都看不到') : m.status === 'ended' ? i18nT('这场会不需要生成任务') : i18nT('方案确认后才会派发任务'),
      facts: [
        { label: i18nT('时间'), value: fmtMd(m.time) },
        { label: i18nT('主持人'), value: m.isHost ? i18nT('{p0}（我）', { p0: m.hostName }) : m.hostName },
        { label: i18nT('纪要状态'), value: MEETING_STATUS_LABEL[m.status] || m.status },
        ...(m.total ? [
          { label: i18nT('任务完成'), value: `${m.done}/${m.total}`, pct: pct(m.done, m.total), tone: (m.overdue ? 'bad' : undefined) as Tone | undefined },
          { label: i18nT('逾期任务'), value: m.overdue ? i18nT('{n} 项', { n: m.overdue }) : i18nT('没有'), tone: (m.overdue ? 'bad' : 'ok') as Tone },
        ] : []),
      ],
    };
  }
  if (e.row.kind === 'task' && e.task) {
    const t = e.task;
    const due = t.due ? dueDayLabel(t.due).md : '';
    return {
      ...base,
      childTitle: '',
      childEmpty: '',
      facts: [
        { label: i18nT('接收人'), value: t.mine ? i18nT('{p0}（我）', { p0: t.assigneeName }) : t.assigneeName },
        ...(t.deptName ? [{ label: i18nT('部门'), value: t.deptName }] : []),
        { label: i18nT('任务负责人'), value: t.byMe ? i18nT('{p0}（我）', { p0: t.ownerNames }) : t.ownerNames },
        { label: i18nT('截止'), value: t.overdue ? i18nT('{p0} · 逾期 {n} 天', { p0: due, n: Math.max(1, t.overdueDays) }) : due, tone: t.overdue ? 'bad' : undefined },
        t.status === 'done'
          ? { label: i18nT('完成时间'), value: t.doneAt ? fmtMd(t.doneAt) : '—', tone: 'ok' as Tone }
          : { label: i18nT('进度'), value: `${clamp(t.percent)}%`, pct: clamp(t.percent), tone: (t.overdue ? 'bad' : undefined) as Tone | undefined },
        ...(t.status !== 'done' && t.status !== 'to_accept' ? [{ label: i18nT('最近更新'), value: fmtAgo(t.lastProgressAt) }] : []),
      ],
    };
  }
  return {
    ...base,
    childTitle: i18nT('任务'),
    childEmpty: '',
    facts: [{ label: i18nT('说明'), value: i18nT('这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身') }],
  };
});
</script>

<style scoped>
.mm-ptree {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, 1fr);
  gap: 12px;
  min-width: 0;
}
@media (max-width: 1080px) { .mm-ptree { grid-template-columns: minmax(0, 1fr); } }
.mm-ptree__empty {
  grid-column: 1 / -1;
  margin: 0;
  padding: 14px;
  border-radius: var(--radius-4);
  background: color-mix(in srgb, var(--color-bg-hover) 65%, transparent);
  border: 1px dashed color-mix(in srgb, var(--color-border) 85%, transparent);
  color: var(--color-text-secondary);
  font-size: 12.5px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ── 树 ── */
.mm-ptree__tree {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-5, var(--radius-4));
  padding: 6px;
  height: clamp(420px, 62vh, 640px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  outline: none;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.mm-row {
  display: grid;
  grid-template-columns: auto 20px 24px minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  padding: 6px 8px 6px 4px;
  border-radius: var(--radius-3);
  cursor: pointer;
  min-width: 0;
  outline: none;
  border: 1px solid transparent;
  transition: background-color .12s, border-color .12s;
}
.mm-row:hover { background: var(--color-bg-hover); }
.mm-row.on { background: color-mix(in srgb, var(--color-brand) 8%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 40%, transparent); }
.mm-row:focus-visible { border-color: var(--color-brand); }
.mm-row.lv1 { margin-top: 4px; }
.mm-row.lv1:first-child { margin-top: 0; }
.mm-row.lv1 .mm-row__main strong { font-size: 14px; font-weight: 800; }
.mm-row.lv2 .mm-row__main strong { font-size: 13px; font-weight: 700; }
.mm-row.lv3 .mm-row__main strong { font-size: 12.5px; font-weight: 600; }
.mm-row__indent { display: flex; align-self: stretch; margin-block: -6px; }
.mm-row__indent i { width: 20px; border-inline-start: 1px dashed color-mix(in srgb, var(--color-border) 90%, var(--color-text-secondary) 10%); margin-inline-start: 10px; }
.mm-row__indent i + i { margin-inline-start: 0; }
.mm-row__caret {
  width: 20px; height: 20px; padding: 0; border: none; border-radius: var(--radius-2, 4px);
  background: transparent; color: var(--color-text-secondary); cursor: pointer; display: grid; place-items: center; font-size: 16px;
}
.mm-row__caret:hover { background: color-mix(in srgb, var(--color-text-primary) 8%, transparent); color: var(--color-text-primary); }
.mm-row__caret.none { cursor: default; }
.mm-row__ico {
  width: 24px; height: 24px; border-radius: var(--radius-3); display: grid; place-items: center; font-size: 14px;
  background: var(--color-bg-hover); color: var(--color-text-secondary);
}
.mm-row__ico.sm { width: 22px; height: 22px; font-size: 13px; }
.mm-row__ico.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-row__ico.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-row__ico.warn { background: color-mix(in srgb, var(--color-warning) 15%, transparent); color: var(--color-warning); }
.mm-row__ico.bad { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-row.lv3 .mm-row__ico { background: transparent; }
.mm-row__main { display: grid; gap: 1px; min-width: 0; }
.mm-row__main strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-row__main small { color: var(--color-text-secondary); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-row.late > .mm-row__main small { color: var(--color-danger); }
.mm-row__meta { display: inline-flex; align-items: center; gap: 6px; justify-content: flex-end; }
.mm-row__prog { display: inline-flex; align-items: center; gap: 6px; width: 104px; }
.mm-row__prog small { width: 36px; text-align: end; color: var(--color-text-secondary); font-size: 11.5px; font-variant-numeric: tabular-nums; }
@media (max-width: 1280px) { .mm-row .mm-row__meta .mm-tag:nth-child(n + 3) { display: none; } }

.mm-bar { flex: 1; min-width: 40px; height: 6px; border-radius: 4px; background: var(--color-bg-hover); overflow: hidden; display: inline-block; vertical-align: middle; }
.mm-bar i { display: block; height: 100%; border-radius: 4px; background: var(--color-brand); }
.mm-bar i.bad { background: var(--color-danger); }
.mm-bar.wide { width: 120px; flex: none; margin-inline-end: 8px; }

.mm-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; flex: none; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }

/* ── 详情 ── */
.mm-ptree__detail {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-5, var(--radius-4));
  padding: 14px 16px;
  height: clamp(420px, 62vh, 640px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: color-mix(in srgb, var(--color-bg-hover) 30%, var(--color-bg-card));
  min-width: 0;
}
@media (max-width: 1080px) { .mm-ptree__detail, .mm-ptree__tree { height: auto; max-height: 520px; } }
.mm-crumbs { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; color: var(--color-text-secondary); font-size: 12px; }
.mm-crumb {
  display: inline-flex; align-items: center; gap: 4px; max-width: 220px; padding: 2px 6px; border: none; border-radius: var(--radius-2, 4px);
  background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mm-crumb:hover { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-crumb.cur { color: var(--color-text-primary); font-weight: 700; cursor: default; }
.mm-det__head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-det__head h4 { margin: 0; font-size: 16px; font-weight: 800; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-det__kind { font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: var(--radius-3); border: 1px solid var(--color-border); color: var(--color-text-secondary); }
.mm-grow { flex: 1; }
.mm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 28px; padding: 0 10px; border-radius: var(--radius-3);
  border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: var(--font-size-sm); font-weight: 700; cursor: pointer; white-space: nowrap;
}
.mm-btn.soft { background: color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 32%, var(--color-border)); color: var(--color-brand); }
.mm-btn.soft:hover { background: color-mix(in srgb, var(--color-brand) 14%, var(--color-bg-card)); }

.mm-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
.mm-steps li { position: relative; display: grid; justify-items: center; gap: 4px; text-align: center; min-width: 0; }
.mm-steps li + li::before {
  content: ''; position: absolute; top: 11px; inset-inline-end: calc(50% + 14px); width: calc(100% - 28px); height: 2px; background: var(--color-border);
}
.mm-steps li.done + li::before, .mm-steps li.done + li.cur::before, .mm-steps li.done + li.bad::before { background: var(--color-brand); }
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

.mm-det__note {
  margin: 0; display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: var(--radius-4); font-size: 13px; line-height: 1.55;
  background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 22%, var(--color-border));
}
.mm-det__note i { font-size: 15px; margin-top: 1px; color: var(--color-brand); flex: none; }
.mm-det__note.bad { background: color-mix(in srgb, var(--color-danger) 6%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-danger) 30%, var(--color-border)); }
.mm-det__note.bad i { color: var(--color-danger); }
.mm-det__note.warn { background: color-mix(in srgb, var(--color-warning) 8%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-warning) 32%, var(--color-border)); }
.mm-det__note.warn i { color: var(--color-warning); }
.mm-det__note.ok { background: color-mix(in srgb, var(--color-success) 7%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-success) 30%, var(--color-border)); }
.mm-det__note.ok i { color: var(--color-success); }

.mm-facts { margin: 0; display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 7px 14px; font-size: 12.5px; }
.mm-facts dt { color: var(--color-text-secondary); }
.mm-facts dd { margin: 0; display: flex; align-items: center; min-width: 0; font-weight: 600; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.mm-facts dd.bad { color: var(--color-danger); }
.mm-facts dd.ok { color: var(--color-success); }

.mm-kids { display: grid; gap: 4px; }
.mm-kids h5 { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: var(--color-text-secondary); }
.mm-kids h5 span { opacity: .75; font-variant-numeric: tabular-nums; }
.mm-kids__none { margin: 0; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-kids ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; }
.mm-kids li { display: flex; align-items: center; gap: 8px; padding: 6px 8px; margin: 0 -8px; border-radius: var(--radius-3); cursor: pointer; min-width: 0; }
.mm-kids li:hover { background: var(--color-bg-hover); }
.mm-kids li:hover strong { color: var(--color-brand); }
.mm-kids .mm-row__main { flex: 1; }
.mm-kids .mm-row__main strong { font-size: 12.5px; font-weight: 600; }
</style>
