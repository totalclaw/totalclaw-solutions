/**
 * 会议智能管理 · 任务 / 项目 / 系统设置三页的纯逻辑（分组、状态色、文案、导航解析、分页）。
 * 只依赖契约类型与 shared.ts 的标签，不碰界面；单测见 pagesLogic.test.ts。
 */
import type {
  MmCloseCheckItem, MmLink, MmObjection, MmProgressLog, MmProgressSubmission, MmProjectStatus, MmTaskEvent, MmTaskView,
} from '../../../shared/meetingMgmt/types';
import { listSeparator, t as i18nT } from '../../i18n';
import { TASK_STATUS_LABEL, objectionLabel } from './shared';

export type Tone = 'bad' | 'warn' | 'brand' | 'ok' | 'muted' | '';

/** 异议还在处理中（有 objection 且没结束） */
export function hasOpenObjection(t: Pick<MmTaskView, 'objection'>): boolean {
  return !!t.objection && t.objection.stage !== 'resolved';
}

/** 列表里的短状态（原型：待裁决 / 待接收 / 进行中） */
export function taskShortStatus(t: Pick<MmTaskView, 'status' | 'objection'>): string {
  if (hasOpenObjection(t)) {
    const st = t.objection!.stage;
    if (st === 'review') return i18nT('待复核');
    if (st === 'dept_reply') return i18nT('待部门回应');
    if (st === 'arbitration') return i18nT('待裁决');
  }
  return TASK_STATUS_LABEL[t.status] ?? t.status;
}

/** 详情抽屉顶部的完整状态（原型：「异议处理中 · 待裁决」） */
export function taskLongStatus(t: Pick<MmTaskView, 'status' | 'objection'>): string {
  return hasOpenObjection(t) ? objectionLabel(t.objection) : (TASK_STATUS_LABEL[t.status] ?? t.status);
}

export function taskTone(t: Pick<MmTaskView, 'status' | 'objection'>): Tone {
  if (hasOpenObjection(t)) return 'bad';
  switch (t.status) {
    case 'to_accept': return 'warn';
    case 'in_progress': return 'brand';
    case 'accepting': return 'warn';
    case 'done': return 'ok';
    case 'cancelled': return 'muted';
    default: return '';
  }
}

/**
 * 任务表的行顺序（2026-12-05 按用户要求）：按截止日期倒序（截止晚的在前），不再按状态分档；
 * 没设截止日期的排最后；截止相同的新派的在前。状态用表头「状态」筛。
 */
export function orderTasks(tasks: MmTaskView[]): MmTaskView[] {
  const dueKey = (t: MmTaskView) => (/^\d{4}-\d{2}-\d{2}$/.test(String(t.due || '')) ? String(t.due) : '');
  return [...tasks].sort((a, b) => {
    const da = dueKey(a);
    const db = dueKey(b);
    if (!da || !db) return Number(!da) - Number(!db) || (b.createdAt || 0) - (a.createdAt || 0);
    return db.localeCompare(da) || (b.createdAt || 0) - (a.createdAt || 0) || String(a.title).localeCompare(String(b.title));
  });
}

/** 关键字过滤：标题、来源会议、部门、部门负责人、任务负责人、项目 */
export function filterTasks(tasks: MmTaskView[], q: string): MmTaskView[] {
  const k = q.trim().toLowerCase();
  if (!k) return tasks;
  return tasks.filter((t) => [t.title, t.meetingTitle, t.deptName, t.assigneeName, t.ownerName, t.projectName, t.standard]
    .some((x) => String(x || '').toLowerCase().includes(k)));
}

// ── 任务页筛选（2026-12-02：项目 / 会议 / 任务名称 / 负责人 / 派发人 / 截止日期区间） ──

export interface TaskFilter {
  projectId: string;
  meetingId: string;
  /** 任务名称，模糊匹配 */
  name: string;
  /** 执行人（2.1.0 起；原来叫「部门负责人 / 接收人」） */
  assigneeId: string;
  /** 部门负责人（2.1.0 三个角色：接活、转给员工、审批员工的进展）；老调用方不传也行 */
  deptLeadId?: string;
  /** 派发人 = 任务负责人（确认方案、把任务下发出去的人） */
  ownerId: string;
  /** 截止日期区间 'YYYY-MM-DD'，空 = 不限 */
  dueFrom: string;
  dueTo: string;
  /** 状态（taskStatusKey），空 = 全部；老调用方不传也行 */
  status?: string;
}
export interface TaskFilterOption { id: string; label: string; count: number }

const squash = (s: string): string => String(s || '').toLowerCase().replace(/\s+/g, '');
/**
 * 模糊匹配（忽略大小写和空白）：整串包含；或按空格拆开的每个词都包含；或字按顺序出现
 * （「首件方案」能找到「首件检验方案」，「方案 首件」也能）。
 */
export function fuzzyIncludes(text: string, q: string): boolean {
  const t = squash(text);
  const k = squash(q);
  if (!k) return true;
  if (t.includes(k)) return true;
  const words = String(q).toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length > 1 && words.every((w) => t.includes(w))) return true;
  let i = 0;
  for (const ch of t) if (ch === k[i] && ++i === k.length) return true;
  return false;
}

/** 任务负责人（派发人）的 id；老数据只有 ownerId */
export function taskOwnerIds(t: Pick<MmTaskView, 'ownerId' | 'ownerIds'>): string[] {
  return t.ownerIds?.length ? t.ownerIds : t.ownerId ? [t.ownerId] : [];
}

/** 本地日期往前推：近 n 天 = 今天往前 n 天（含今天）；n 为负 = 今天往后 |n| 天（含今天） */
export function dueRangeOf(days: number, now = Date.now()): { dueFrom: string; dueTo: string } {
  const d = new Date(now);
  const shift = (n: number) => todayIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime());
  return days >= 0 ? { dueFrom: shift(-(days - 1)), dueTo: shift(0) } : { dueFrom: shift(0), dueTo: shift(-days - 1) };
}

/**
 * 状态筛选用的键：异议处理中按阶段分开（待复核 / 待部门回应 / 待裁决），其余就是任务状态；
 * 显示文字与表格「状态」列一致（taskShortStatus）。
 */
export function taskStatusKey(t: Pick<MmTaskView, 'status' | 'objection'>): string {
  return hasOpenObjection(t) ? `objection_${t.objection!.stage}` : t.status;
}
/** 状态下拉的先后：按流程走（待接收 → 异议各阶段 → 未开始 → 进行中 → 已完成 → 已取消） */
const STATUS_ORDER = ['to_accept', 'objection_review', 'objection_dept_reply', 'objection_arbitration', 'not_started', 'in_progress', 'accepting', 'done', 'cancelled'];

type FilterKey = 'project' | 'meeting' | 'name' | 'assignee' | 'lead' | 'owner' | 'due' | 'status';
/** 项目筛选里「未挂项目」的取值（2.1.0 起任务可以不挂项目） */
export const MM_NO_PROJECT = '__none__';
/** 按筛选条件过滤；skip 用来算「除了这一项以外都满足」（下拉选项、被日期挡住的件数） */
export function applyTaskFilter(tasks: MmTaskView[], f: TaskFilter, skip: FilterKey[] = []): MmTaskView[] {
  const no = (k: FilterKey) => !skip.includes(k);
  return tasks.filter((t) => {
    if (no('project') && f.projectId && (f.projectId === MM_NO_PROJECT ? !!t.projectId : t.projectId !== f.projectId)) return false;
    if (no('meeting') && f.meetingId && t.meetingId !== f.meetingId) return false;
    if (no('name') && f.name.trim() && !fuzzyIncludes(t.title, f.name)) return false;
    if (no('assignee') && f.assigneeId && t.assigneeId !== f.assigneeId) return false;
    if (no('lead') && f.deptLeadId && (t.deptLeadId || t.assigneeId) !== f.deptLeadId) return false;
    if (no('owner') && f.ownerId && !taskOwnerIds(t).includes(f.ownerId)) return false;
    if (no('status') && f.status && taskStatusKey(t) !== f.status) return false;
    if (no('due') && (f.dueFrom || f.dueTo)) {
      if (!t.due) return false;
      const due = String(t.due).slice(0, 10);
      if (f.dueFrom && due < f.dueFrom) return false;
      if (f.dueTo && due > f.dueTo) return false;
    }
    return true;
  });
}

function countOptions(list: MmTaskView[], pick: (t: MmTaskView) => Array<{ id: string; label: string }>): TaskFilterOption[] {
  const map = new Map<string, TaskFilterOption>();
  for (const t of list) {
    for (const x of pick(t)) {
      if (!x.id) continue;
      const o = map.get(x.id) ?? { id: x.id, label: x.label || x.id, count: 0 };
      o.count += 1;
      map.set(x.id, o);
    }
  }
  return [...map.values()];
}

/**
 * 会议 / 负责人 / 派发人 / 状态下拉：只列当前范围里有任务的（带件数；人按出现先后——列表已按紧急程度排好，状态按流程先后）。
 * 会议跟着项目走；负责人、派发人、状态跟着项目 + 会议走（不受名称、日期和彼此影响，免得下拉随手输入跳来跳去）。
 */
export function taskFilterOptions(tasks: MmTaskView[], f: TaskFilter): { meetings: TaskFilterOption[]; assignees: TaskFilterOption[]; leads: TaskFilterOption[]; owners: TaskFilterOption[]; statuses: TaskFilterOption[] } {
  const inProject = applyTaskFilter(tasks, { ...f, meetingId: '' }, ['name', 'assignee', 'lead', 'owner', 'due', 'status']);
  const inMeeting = applyTaskFilter(tasks, f, ['name', 'assignee', 'lead', 'owner', 'due', 'status']);
  const rank = (id: string) => { const k = STATUS_ORDER.indexOf(id); return k < 0 ? STATUS_ORDER.length : k; };
  return {
    statuses: countOptions(inMeeting, (t) => [{ id: taskStatusKey(t), label: taskShortStatus(t) }]).sort((a, b) => rank(a.id) - rank(b.id)),
    meetings: countOptions(inProject, (t) => [{ id: t.meetingId, label: t.meetingTitle }]),
    assignees: countOptions(inMeeting, (t) => [{ id: t.assigneeId, label: t.deptName ? `${t.assigneeName} · ${t.deptName}` : t.assigneeName }]),
    leads: countOptions(inMeeting, (t) => {
      const id = t.deptLeadId || t.assigneeId;
      const name = t.deptLeadName || t.assigneeName;
      const dept = t.deptLeadName ? t.deptLeadDeptName : t.deptName;
      return [{ id, label: dept ? `${name} · ${dept}` : name }];
    }),
    owners: countOptions(inMeeting, (t) => {
      if (t.owners?.length) return t.owners.map((o) => ({ id: o.id, label: o.name }));
      const ids = taskOwnerIds(t);
      return ids.map((id) => ({ id, label: ids.length === 1 ? t.ownerName : id }));
    }),
  };
}

/** 百分比（契约里 rate / completionRate / weekRate 都是 0~100）→ 0~100 整数 */
export function pct(n: unknown): number {
  const v = Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function ratioPct(done: number, total: number): number {
  return total > 0 ? pct((done / total) * 100) : 0;
}

// ── 时间 ─────────────────────────────────────────────

const p2 = (n: number) => String(n).padStart(2, '0');

/** 毫秒 → 'YYYY-MM-DD HH:mm'（seconds=true 时带秒） */
export function fmtMs(ms: number | undefined, seconds = false): string {
  if (!ms) return '—';
  const d = new Date(ms);
  const base = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  return seconds ? `${base}:${p2(d.getSeconds())}` : base;
}

/** 毫秒 → 'MM-DD HH:mm'（时间线用） */
export function fmtMdHm(ms: number | undefined): string {
  if (!ms) return '';
  const d = new Date(ms);
  return `${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

/** 毫秒 → 'MM-DD' */
export function fmtMd(ms: number | undefined): string {
  if (!ms) return '';
  const d = new Date(ms);
  return `${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}

/** 'YYYY-MM-DD'（本地日期，给 <input type="date"> 默认值） */
export function todayIso(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}


// ── 名字 ─────────────────────────────────────────────

export type NameMap = Record<string, string | { name: string; deptName?: string }>;

export function nameOf(names: NameMap | undefined, id: string | undefined, fallback = ''): string {
  if (!id) return fallback;
  const v = names?.[id];
  if (!v) return fallback || id;
  return typeof v === 'string' ? v : v.name || fallback || id;
}

// ── 任务事件 / 异议 ───────────────────────────────────

/** 属于「变更记录」的事件（异议、复核、回应、裁决、调整、删除） */
export const CHANGE_ACTIONS = new Set([
  'objection_raised', 'review_adopt', 'review_reject', 'reply_accept', 'escalated',
  'arbitrate_keep', 'arbitrate_adjust', 'cancelled', 'adjusted', 'start_changed',
]);

export function eventText(ev: Pick<MmTaskEvent, 'action'>): string {
  switch (ev.action) {
    case 'created': return i18nT('任务已下发');
    case 'accepted': return i18nT('接收了任务');
    case 'progress': return i18nT('更新了进度');
    case 'done': return i18nT('标记完成');
    case 'objection_raised': return i18nT('提出异议');
    case 'review_adopt': return i18nT('复核：采纳并调整');
    case 'review_reject': return i18nT('复核：驳回');
    case 'reply_accept': return i18nT('接受驳回');
    case 'escalated': return i18nT('不接受驳回，提交裁决');
    case 'arbitrate_keep': return i18nT('裁决：维持原方案');
    case 'arbitrate_adjust': return i18nT('裁决：按异议调整');
    case 'cancelled': return i18nT('删除了该任务');
    case 'adjusted': return i18nT('调整了任务');
    case 'start_changed': return i18nT('改了开始日期');
    case 'nudged': return i18nT('催办');
    case 'assigned': return i18nT('指派给别人');
    case 'progress_submitted': return i18nT('提交进展（待审批）');
    case 'progress_resubmitted': return i18nT('重新提交进展（待审批）');
    case 'progress_approved': return i18nT('审批通过');
    case 'progress_rejected': return i18nT('审批驳回');
    case 'complete_submitted': return i18nT('标记完成，等待验收');
    case 'complete_accepted': return i18nT('验收通过');
    case 'complete_rejected': return i18nT('验收不通过');
    default: return ev.action;
  }
}

/** 变更记录时间线：新的在前 */
export function changeLog(events: MmTaskEvent[] | undefined): MmTaskEvent[] {
  return (events ?? []).filter((e) => CHANGE_ACTIONS.has(e.action)).sort((a, b) => b.at - a.at);
}

/**
 * 任务详情「动态」（2.3.0）：一条按时间倒序的时间线，把原来分开的「进度记录 / 被驳回的提交 / 以往的异议 / 变更记录 / 下发·接收·完成时间」
 * 合成一列，每条一个类型图标。进度、完成用 progressLog（带百分比、说明、附件、审批）；被驳回的提交单独一条；
 * 其它（下发、接收、指派、催办、异议与变更）用 events —— events 里的 progress / done 和 progressLog 重复，不再要。
 * group：筛选用（progress = 进度相关，objection = 异议与变更）。
 */
export type TaskTimelineKind = 'created' | 'accepted' | 'assigned' | 'nudged' | 'progress' | 'done' | 'rejected' | 'change';
export interface TaskTimelineItem {
  key: string;
  at: number;
  by: string;
  kind: TaskTimelineKind;
  group: 'progress' | 'objection';
  /** events 的 action（change / assigned / nudged 用来出文字） */
  action?: string;
  note?: string;
  log?: MmProgressLog;
  rejected?: MmProgressSubmission;
}
export function taskTimeline(t: Pick<MmTaskView, 'events' | 'progressLog' | 'createdAt'>, rejected: MmProgressSubmission[] = []): TaskTimelineItem[] {
  const out: TaskTimelineItem[] = [];
  let hasCreated = false;
  (t.events ?? []).forEach((e, i) => {
    if (e.action === 'progress' || e.action === 'done') return;
    const kind: TaskTimelineKind = CHANGE_ACTIONS.has(e.action) ? 'change'
      : e.action === 'created' ? 'created' : e.action === 'accepted' ? 'accepted' : e.action === 'assigned' ? 'assigned' : e.action === 'nudged' ? 'nudged' : 'change';
    if (kind === 'created') hasCreated = true;
    out.push({ key: `e${i}`, at: e.at, by: e.by, kind, group: kind === 'change' ? 'objection' : 'progress', action: e.action, ...(e.note ? { note: e.note } : {}) });
  });
  // 老数据没有「下发」事件：按任务的建立时间补一条
  if (!hasCreated && t.createdAt) out.push({ key: 'created', at: t.createdAt, by: '', kind: 'created', group: 'progress', action: 'created' });
  (t.progressLog ?? []).forEach((p, i) => {
    out.push({ key: p.id || `p${i}`, at: p.at, by: p.by, kind: p.status === 'done' ? 'done' : 'progress', group: 'progress', log: p, ...(p.note ? { note: p.note } : {}) });
  });
  for (const r of rejected) out.push({ key: `r${r.id}`, at: r.review?.at ?? r.at, by: r.by, kind: 'rejected', group: 'progress', rejected: r });
  return out.sort((a, b) => b.at - a.at);
}

export function outcomeLabel(o: MmObjection['outcome']): string {
  switch (o) {
    case 'adopted': return i18nT('已采纳并调整');
    case 'accepted_reject': return i18nT('部门接受驳回');
    case 'kept': return i18nT('裁决维持原方案');
    case 'adjusted': return i18nT('裁决按异议调整');
    case 'cancelled': return i18nT('任务已删除');
    default: return i18nT('已结束');
  }
}

export interface TaskChangesForm { title: string; standard: string; due: string }

/** 只把改了的字段放进 changes；一项都没改返回 undefined */
export function buildChanges(form: TaskChangesForm, task: Pick<MmTaskView, 'title' | 'standard' | 'due'>): { title?: string; standard?: string; due?: string } | undefined {
  const out: { title?: string; standard?: string; due?: string } = {};
  const title = form.title.trim();
  const standard = form.standard.trim();
  const due = form.due.trim();
  if (title && title !== task.title) out.title = title;
  if (standard && standard !== task.standard) out.standard = standard;
  if (due && due !== task.due) out.due = due;
  return Object.keys(out).length ? out : undefined;
}

/** 调整表单的初值：按异议建议的截止日预填 */
export function initialChanges(task: Pick<MmTaskView, 'title' | 'standard' | 'due' | 'objection'>): TaskChangesForm {
  return { title: task.title, standard: task.standard, due: task.objection?.suggestedDue || task.due };
}

export interface TaskCan {
  accept?: boolean; object?: boolean; progress?: boolean; complete?: boolean; change?: boolean;
  review?: boolean; reply?: boolean; escalate?: boolean; arbitrate?: boolean;
  /** 指派给别人（2.1.0：部门负责人转给员工，或任务负责人改派） */
  assign?: boolean;
  /** 审批员工交的进展（2.1.0） */
  approveProgress?: boolean;
  /** 改任务关联的项目 / 会议（任务负责人或管理员） */
  link?: boolean;
  /** 改开始日期（2.6.2）：任务负责人，任务没完成 / 取消 */
  setStart?: boolean;
  /** 删除还没接收的任务（2.16.0）：任务负责人或管理员 */
  delete?: boolean;
}

/** 打开抽屉时默认落在哪个页签：轮到我处理异议 / 有处理中的异议 → 「异议与变更」 */
export function defaultDrawerTab(task: Pick<MmTaskView, 'objection'>, can: TaskCan | undefined): 'detail' | 'progress' | 'objection' {
  if (can?.review || can?.reply || can?.escalate || can?.arbitrate || hasOpenObjection(task)) return 'objection';
  // 有员工交的进展等我审批：直接落在「进展」页签
  if (can?.approveProgress) return 'progress';
  return 'detail';
}

/**
 * 当前身份在这个任务上的角色（顶部身份胶囊显示用）。
 * 轮到谁处理就显示谁（裁决 → 项目负责人、复核 → 任务负责人、接收 / 进度 / 回应 → 部门负责人），
 * 否则按 部门负责人 → 任务负责人 → 项目负责人 → 项目成员 的顺序。
 */
export function taskRole(
  task: Pick<MmTaskView, 'assigneeId' | 'ownerId' | 'ownerIds'> & { deptLeadId?: string },
  meId: string | undefined,
  projectOwnerId?: string,
  can: TaskCan = {},
): string {
  if (!meId) return '';
  // 2.1.0 三个角色：部门负责人没转给员工时，执行人就是他自己 —— 这时显示「部门负责人」
  const isLead = (task.deptLeadId || task.assigneeId) === meId;
  if (can.arbitrate) return i18nT('项目负责人');
  if (can.review) return i18nT('任务负责人');
  if (can.approveProgress) return i18nT('部门负责人');
  if (can.accept || can.object || can.progress || can.complete || can.change || can.reply || can.escalate) return isLead ? i18nT('部门负责人') : i18nT('执行人');
  if (isLead) return i18nT('部门负责人');
  if (task.assigneeId === meId) return i18nT('执行人');
  if ((task.ownerIds?.length ? task.ownerIds : [task.ownerId]).includes(meId)) return i18nT('任务负责人');
  if (projectOwnerId && projectOwnerId === meId) return i18nT('项目负责人');
  return i18nT('项目成员');
}

// ── 项目 ─────────────────────────────────────────────

/** 当前身份在这个项目上的角色 */
export function projectRole(p: { ownerId: string; memberIds: string[] } | null | undefined, meId: string | undefined): string {
  if (!p || !meId) return '';
  if (p.ownerId === meId) return i18nT('项目负责人');
  return p.memberIds.includes(meId) ? i18nT('项目成员') : '';
}

export const PROJECT_STEPS: MmProjectStatus[] = ['active', 'closing', 'archived'];
export function projectStepIndex(s: MmProjectStatus): number {
  const i = PROJECT_STEPS.indexOf(s);
  return i < 0 ? 0 : i;
}

export function projectTone(s: MmProjectStatus): Tone {
  return s === 'active' ? 'brand' : s === 'closing' ? 'warn' : 'muted';
}

/**
 * 结项前需处理的一条：标签、颜色、按钮文字、跳转。
 * 异议已到裁决阶段、且看的人是项目负责人（canArbitrate）时按钮写「去裁决」（原型）。
 */
export function blockerView(
  item: MmCloseCheckItem,
  tasks: Array<Pick<MmTaskView, 'id' | 'overdue'> & { objection?: MmTaskView['objection'] }> = [],
  opts: { canArbitrate?: boolean } = {},
): { chip: string; tone: Tone; action: string; link: MmLink } {
  if (item.kind === 'objection') {
    const stage = tasks.find((t) => t.id === item.id)?.objection?.stage;
    const action = stage === 'arbitration' && opts.canArbitrate ? i18nT('去裁决') : i18nT('去处理');
    return { chip: i18nT('异议'), tone: 'warn', action, link: { kind: 'task', id: item.id } };
  }
  if (item.kind === 'meeting') return { chip: i18nT('会议'), tone: 'brand', action: i18nT('查看'), link: { kind: 'meeting', id: item.id } };
  const overdue = tasks.find((t) => t.id === item.id)?.overdue;
  return { chip: overdue ? i18nT('逾期') : i18nT('未完成'), tone: overdue ? 'bad' : '', action: i18nT('查看'), link: { kind: 'task', id: item.id } };
}

/** 项目详情页签（2026-12-02 起只剩 进度报告 / 总结报告） */
export type ProjectTabKey = 'gantt' | 'reports' | 'summary' | 'decisions';

/** 结项检查清单去重：同一任务既「未完成」又「异议处理中」时只留异议那条（原型每个任务一行） */
export function dedupeBlockers(items: MmCloseCheckItem[] | undefined): MmCloseCheckItem[] {
  const list = items ?? [];
  const objectionIds = new Set(list.filter((i) => i.kind === 'objection').map((i) => i.id));
  return list.filter((i) => !(i.kind === 'task' && objectionIds.has(i.id)));
}

/** 首页 / 通知点进来的项目类链接 → 要打开的项目、页签、报告 */
export interface ProjectNavTarget {
  projectId?: string;
  reportId?: string;
  tab: ProjectTabKey;
}
export function resolveProjectLink(link: MmLink | undefined): ProjectNavTarget | null {
  if (!link) return null;
  // 决议记录页签（2.3.0）：{ kind:'project', anchor:'decisions' }，从那里去别处再「返回」回到这个页签
  if (link.kind === 'project') return { projectId: link.id, tab: link.anchor === 'decisions' ? 'decisions' : 'gantt' };
  if (link.kind === 'project_summary') return { projectId: link.id, tab: 'summary' };
  if (link.kind === 'report') {
    // 约定 { kind:'report', id: 项目 id, anchor: 报告 id }；只给了 id 时它可能是项目 id，也可能是报告 id，由调用方再查
    return link.anchor ? { projectId: link.id, reportId: link.anchor, tab: 'reports' } : { projectId: link.id, reportId: link.id, tab: 'reports' };
  }
  return null;
}

// ── 列表通用 ─────────────────────────────────────────

export function paginate<T>(list: T[], page: number, size: number): { rows: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return { rows: list.slice((p - 1) * size, p * size), page: p, pages };
}

/** 动作返回的链接可能是字符串，也可能是 { url } */
export function pickUrl(r: unknown): string {
  if (typeof r === 'string') return r;
  if (r && typeof r === 'object') {
    const o = r as Record<string, unknown>;
    for (const k of ['url', 'link', 'href']) if (typeof o[k] === 'string') return o[k] as string;
  }
  return '';
}

/** 人员按关键字过滤（姓名 / 部门名 / 职务） */
export function matchPerson(p: { name: string; title?: string }, deptName: string, q: string): boolean {
  const k = q.trim().toLowerCase();
  if (!k) return true;
  return [p.name, p.title, deptName].some((x) => String(x || '').toLowerCase().includes(k));
}

// ── 声纹库勾选（选择跨分页 / 筛选保留：存的是人员 id 集合，和当前页无关）────────────

/** 表头「全选当前筛选结果」的状态：ids = 当前筛选结果里能勾的人（在职） */
export function selectAllState(selected: ReadonlySet<string>, ids: string[]): 'none' | 'some' | 'all' {
  if (!ids.length) return 'none';
  const n = ids.filter((id) => selected.has(id)).length;
  return n === 0 ? 'none' : n === ids.length ? 'all' : 'some';
}

/** 点表头勾选框：当前筛选结果已全选 → 取消这些人；否则把这些人都勾上（别的筛选里勾过的人不动） */
export function toggleAllSelected(selected: ReadonlySet<string>, ids: string[]): Set<string> {
  const next = new Set(selected);
  if (selectAllState(selected, ids) === 'all') for (const id of ids) next.delete(id);
  else for (const id of ids) next.add(id);
  return next;
}

/**
 * 「推送 / 复制链接」对谁生效：勾了人 = 勾的人里在职的（picked，collected = 其中已采集的人数，他们收到重新采集邀请）；
 * 没勾 = 全部未采集的在职员工（missing）；都采集过了、复制链接时退到全部在职员工（all，推送时后端会提示都已采集）。
 */
export function voiceprintTargets<T extends { person: { id: string }; status: 'collected' | 'missing'; left?: boolean }>(
  rows: T[], selected: ReadonlySet<string>, opts: { fallbackAll?: boolean } = {},
): { mode: 'picked' | 'missing' | 'all'; rows: T[]; collected: number } {
  const active = rows.filter((r) => !r.left);
  if (selected.size) {
    const picked = active.filter((r) => selected.has(r.person.id));
    return { mode: 'picked', rows: picked, collected: picked.filter((r) => r.status === 'collected').length };
  }
  const missing = active.filter((r) => r.status === 'missing');
  if (!missing.length && opts.fallbackAll) return { mode: 'all', rows: active, collected: active.length };
  return { mode: 'missing', rows: missing, collected: 0 };
}

// ── 按发言导出：发言人分组、筛选、所选时长 ────────────

/** 转写里的发言人（按显示名字合并，首次出现的先排）和各自段数 */
export function speakerGroups<T extends { speakerLabel: string }>(segs: T[], nameOf: (label: string) => string): Array<{ name: string; count: number }> {
  const out: Array<{ name: string; count: number }> = [];
  for (const s of segs) {
    const name = nameOf(s.speakerLabel);
    const g = out.find((x) => x.name === name);
    if (g) g.count += 1; else out.push({ name, count: 1 });
  }
  return out;
}

/** 按发言人筛选（空 = 全部） */
export function visibleSegments<T extends { speakerLabel: string }>(segs: T[], nameOf: (label: string) => string, speaker: string): T[] {
  return speaker ? segs.filter((s) => nameOf(s.speakerLabel) === speaker) : segs;
}

/** 所选各段本身的总时长（秒，不含导出时加的余量和静音） */
export function clipSelectionSec(segs: Array<{ start: number; end: number }>): number {
  return segs.reduce((a, s) => a + Math.max(0, s.end - s.start), 0);
}

// ── 浏览器小工具（非纯函数，放这里给几个设置面板共用）────────────

/** 复制到剪贴板：优先走主进程（窗口没聚焦时 navigator.clipboard 会拒绝） */
export async function copyText(text: string): Promise<boolean> {
  const api = (window as any).electronAPI;
  try {
    if (api?.writeClipboardText) {
      const r = await api.writeClipboardText(text);
      if (!r || r.ok !== false) return true;
    }
  } catch { /* 回落浏览器剪贴板 */ }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** <input type=file> 选中的文件 → 本机路径（Electron 32+ 没有 file.path） */
export function filePath(file: File | undefined | null): string {
  if (!file) return '';
  const get = (window as any).electronAPI?.getPathForFile as ((f: File) => string) | undefined;
  try {
    return (get ? get(file) : (file as any).path) || '';
  } catch {
    return '';
  }
}

// ── 任务时间（2.1.1）：开始日期 + 截止日期 → 任务天数 ──
const YMD_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** YYYY-MM-DD → UTC 零点毫秒（按日历日算，不受夏令时 / 时区影响）；不是合法日期返回 null */
function ymdUtc(s: string | undefined): number | null {
  const m = YMD_RE.exec(s || '');
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const dt = new Date(t);
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? t : null;
}
/** 任务天数：开始到截止，含首尾两天（12-08 → 12-15 是 8 天）；缺一个、不是日期、截止早于开始都返回 null */
export function taskDays(start: string | undefined, due: string | undefined): number | null {
  const a = ymdUtc(start);
  const b = ymdUtc(due);
  if (a === null || b === null || b < a) return null;
  return Math.round((b - a) / 86_400_000) + 1;
}
/** 日期加减天数（YYYY-MM-DD 进出）；不是合法日期原样返回 */
export function addDaysYmd(s: string, n: number): string {
  const t = ymdUtc(s);
  if (t === null) return s;
  const d = new Date(t + n * 86_400_000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

// ── 日期框（2.1.1）：一律按「年-月-日」显示 / 输入 ──
/**
 * 日期框里打的字 → YYYY-MM-DD；空 → ''；认不出、不是真实日期 → null。
 * 认：2026-12-08、2026/12/8、2026.12.8、2026年12月8日、20261208（年份 1900–2999）。
 */
export function parseYmdInput(raw: string | undefined): string | null {
  const s = (raw || '').trim();
  if (!s) return '';
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(s) || /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(s);
  if (!m) return null;
  const y = Number(m[1]);
  if (y < 1900 || y > 2999) return null;
  const out = `${m[1]}-${p2(Number(m[2]))}-${p2(Number(m[3]))}`;
  return ymdUtc(out) === null ? null : out;
}
/** 打字过程中只认写全了的 YYYY-MM-DD（打到一半不改值，免得「2026-12-1」先被当成 12 月 1 日） */
export function isFullYmd(raw: string | undefined): boolean {
  const s = (raw || '').trim();
  return YMD_RE.test(s) && ymdUtc(s) !== null;
}
/** 任务的起始日期：直接建任务时填的；没填（会议方案派发的）按下发那天算，和项目甘特图一致 */
export function taskStartYmd(t: { start?: string; createdAt?: number }): string {
  if (t.start && ymdUtc(t.start) !== null) return t.start;
  return typeof t.createdAt === 'number' && Number.isFinite(t.createdAt) && t.createdAt > 0 ? todayIso(t.createdAt) : '';
}

// ── 纪要助手：用一句话改摘要 / 议题（2.3.0）─────────────────────────

/** 左边纪要按这份草稿预览（只有要改的部分有值） */
export interface MinutesPreview {
  summaryLines?: string[];
  topics?: Array<{ id?: string; title: string; segmentIds: string[] }>;
}

/**
 * 这句话像不像在改纪要（「提问 / 改纪要」没手动选过时用来自动切换）。
 * i18n-ignore：拿去和用户原话比对的模式，不是界面文案。
 */
const REVISE_RE = /(改成|改为|改得|改一下|换成|重写|重新写|精简|缩短|简短|简洁|合并|拆分|拆成|拆开|删掉|删除|去掉|加上|加一|增加|新增|补充|调整|挪到|移到|放到|归到|标题|议题.{0,6}(改|叫|合|拆|删)|摘要.{0,6}(改|写|加|删|短))|\b(rename|merge|split|rewrite|shorten|remove|delete|add|change|move|combine|tukar|ubah|gabung\w*|pisah\w*|padam|buang|tambah|pindah\w*|ringkas\w*)\b|(đổi|sửa|gộp|tách|xóa|xoá|thêm|chuyển|rút gọn|viết lại)|(غيّ?ر|عدّ?ل|اختصر|ادمج|دمج|قسّ?م|احذف|حذف|أضف|اضف|انقل|أعد كتابة)/i;
/** 开头就是「把 / 将 …」「帮我把…」「Please merge …」这类，哪怕带问号也是在提要求 */
const REVISE_LEAD_RE = /^(?:(?:能不能|能否|可不可以|可以|能|麻烦|请|帮忙)?你?(?:帮我)?(?:把|将))|^(?:(?:please|pls|can you|could you)\s+)?(?:rename|merge|split|rewrite|shorten|remove|delete|add|change|move|combine)\b|^(?:tolong\s+)?(?:tukar|ubah|gabung|pisah|padam|buang|tambah|pindah|ringkas)|^(?:hãy\s+|vui lòng\s+)?(?:đổi|sửa|gộp|tách|xóa|xoá|thêm|chuyển|rút gọn|viết lại)|^(?:من فضلك\s+|رجاءً?\s+)?(?:غيّ?ر|عدّ?ل|اختصر|ادمج|قسّ?م|احذف|أضف|اضف|انقل|أعد)/i;
const ASK_RE = /^(谁|什么|哪|为什么|为何|怎么样|多少|几|是否|有没有|是不是|会上|请问)|^(who|what|when|where|why|how|which|is|are|was|were|does|did|siapa|apa|bila|mengapa|kenapa|bagaimana|berapa|ai|tại sao|khi nào|bao nhiêu|có phải)\b|^(من|ما|ماذا|متى|لماذا|كيف|هل|كم)\s|[？?؟]\s*$/i;
export function looksLikeMinutesRevise(text: string): boolean {
  const t = String(text || '').trim();
  if (t.length < 2) return false;
  if (REVISE_LEAD_RE.test(t)) return true;
  if (ASK_RE.test(t)) return false;
  return REVISE_RE.test(t);
}

/** 这次修改的要点（给会话里的回复列出来）：摘要改了几行、议题数变化、改名 / 新增 / 合并 */
export function revisionChangeNotes(
  base: { summaryLines: string[]; topics: Array<{ title: string; segmentIds: string[] }> },
  r: { summaryLines?: string[]; topics?: Array<{ title: string; segmentIds: string[] }> },
): string[] {
  const out: string[] = [];
  if (r.summaryLines) {
    const changed = r.summaryLines.filter((l, k) => l !== base.summaryLines[k]).length + Math.max(0, base.summaryLines.length - r.summaryLines.length);
    out.push(i18nT('摘要：{a} 行 → {b} 行，改了 {n} 处', { a: base.summaryLines.length, b: r.summaryLines.length, n: changed }));
  }
  if (r.topics) {
    const before = new Set(base.topics.map((t) => t.title));
    const added = r.topics.filter((t) => !before.has(t.title)).map((t) => t.title);
    out.push(i18nT('议题：{a} 个 → {b} 个', { a: base.topics.length, b: r.topics.length }));
    if (added.length) out.push(i18nT('新标题：{list}', { list: added.slice(0, 4).join(listSeparator()) + (added.length > 4 ? '…' : '') }));
  }
  return out;
}
