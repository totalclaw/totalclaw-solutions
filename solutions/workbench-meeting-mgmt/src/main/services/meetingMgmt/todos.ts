/**
 * 会议智能管理 · 按当前身份算首页待办（13 类）、任务提醒（本周截止 / 逾期）、计数、紧急程度与提示语。
 * 纯函数：输入状态与「现在」，输出视图数据；不改状态。
 *
 * 紧急程度（types.ts MmTodo.urgency）：待裁决、逾期 → 紧急；今天到期 / 超时 → 今天；其余 → 本周。
 * 提示语：「已等待 1 天」「剩 6 小时」「逾期 2 天」。
 */
import { t as i18nT } from '@totalclaw/i18n';
import {
  MM_NUDGE_COOLDOWN_MS,
  type MmFollowup, type MmMeeting, type MmNudgeRecord, type MmOrg, type MmProject, type MmSettings, type MmTask, type MmTaskView, type MmTodo,
  type MmTreeMeeting, type MmTreeProject, type MmTreeTask,
} from '../../../shared/meetingMgmt/types';
import {
  DAY_MS, HOUR_MS, activePerson, daysBetweenYmd, endOfDay, hasOpenObjection, isSlotResolved, isTaskOverdue, isYmd, planOwners, taskOverdueDays, taskOwners, weekRange, ymd, ymdStart, meetingFrozen, meetingProjectIds, projectNames, pendingReviewers, taskDeptLead } from './rules';

/** 多位任务负责人的名字（顿号连起来） */
const ownerNames = (org: MmOrg, ids: string[]): string => ids.map((id) => personName(org, id)).filter(Boolean).join(i18nT('、'));

export interface TodoInput {
  org: MmOrg;
  settings: MmSettings;
  projects: MmProject[];
  meetings: MmMeeting[];
  tasks: MmTask[];
}

// ─── 提示语 ───────────────────────────────────────────────────────────

/** 「已等待 N 天 / N 小时」；不到 1 小时 →「刚刚」 */
export function waitedHint(since: number | undefined, now: number): string {
  if (!since) return '';
  const ms = Math.max(0, now - since);
  if (ms >= DAY_MS) return i18nT('已等待 {n} 天', { n: Math.floor(ms / DAY_MS) });
  if (ms >= HOUR_MS) return i18nT('已等待 {n} 小时', { n: Math.floor(ms / HOUR_MS) });
  return i18nT('刚刚');
}

/** 「剩 N 天 / 剩 N 小时」（向上取整，至少 1） */
export function remainHint(deadline: number, now: number): string {
  const ms = deadline - now;
  if (ms >= DAY_MS) return i18nT('剩 {n} 天', { n: Math.ceil(ms / DAY_MS) });
  return i18nT('剩 {n} 小时', { n: Math.max(1, Math.ceil(ms / HOUR_MS)) });
}

export function overdueHint(days: number): string {
  return i18nT('逾期 {n} 天', { n: Math.max(1, days) });
}

/** 按截止日的提示：逾期 N 天 / 今天到期剩 N 小时 / 剩 N 天 */
export function dueHint(due: string, now: number): string {
  if (!isYmd(due)) return '';
  const today = ymd(now);
  if (due < today) return overdueHint(daysBetweenYmd(due, today));
  if (due === today) return remainHint(endOfDay(now), now);
  return i18nT('剩 {n} 天', { n: daysBetweenYmd(today, due) });
}

// ─── 名字 ─────────────────────────────────────────────────────────────

export function personName(org: MmOrg, id: string | undefined | null): string {
  if (!id) return '';
  return org.people.find((p) => p.id === id)?.name || i18nT('未知人员');
}

export function deptName(org: MmOrg, id: string | undefined | null): string {
  if (!id) return '';
  return org.depts.find((d) => d.id === id)?.name || i18nT('未知部门');
}

/** 部门负责人（2.1.0 三个角色）：id、姓名、部门 */
function deptLeadView(t: MmTask, org: TodoInput['org']): Pick<MmTaskView, 'deptLeadId' | 'deptLeadName' | 'deptLeadDeptName'> {
  const lead = taskDeptLead(t, org);
  const person = org.people.find((p) => p.id === lead);
  return { deptLeadId: lead, deptLeadName: personName(org, lead), deptLeadDeptName: person ? deptName(org, person.deptId) : '' };
}

/** 任务视图：带好显示用的名字和逾期标记 */
export function taskView(t: MmTask, s: Pick<TodoInput, 'org' | 'projects' | 'meetings'>, now: number): MmTaskView {
  return {
    ...t,
    overdue: isTaskOverdue(t, now),
    overdueDays: taskOverdueDays(t, now),
    projectName: s.projects.find((p) => p.id === t.projectId)?.name || '',
    meetingTitle: s.meetings.find((m) => m.id === t.meetingId)?.title || '',
    deptName: deptName(s.org, t.deptId),
    assigneeName: personName(s.org, t.assigneeId),
    ownerName: ownerNames(s.org, taskOwners(t)),
    ...deptLeadView(t, s.org),
    ...(t.pendingProgress ? { pendingReview: true } : {}),
    owners: taskOwners(t).map((id) => {
      const person = s.org.people.find((p) => p.id === id);
      return { id, name: personName(s.org, id), deptName: person ? deptName(s.org, person.deptId) : '' };
    }),
  };
}

// ─── 待办 ─────────────────────────────────────────────────────────────

const URGENCY_ORDER: Record<MmTodo['urgency'], number> = { urgent: 0, today: 1, week: 2 };

/** 确认发言的起算时间：发出「发言待确认」的时间（被退回时更新为退回时间）；老数据没有就按处理完成时间 */
export function confirmStartAt(m: MmMeeting, personId: string): number {
  const c = m.confirmations.find((x) => x.personId === personId);
  return c?.requestedAt || c?.returnedAt || m.process?.finishedAt || m.createdAt;
}

/** 按截止日的紧急程度：逾期 → 紧急；今天到期 → 今天；其余本周 */
/** 过了截止日（不管状态）：待接收 / 异议中的任务 isTaskOverdue 不算逾期，但待办要按最急排 */
const pastDue = (t: MmTask, now: number): boolean => isYmd(t.due) && ymd(now) > t.due;
function dueUrgency(t: MmTask, now: number): MmTodo['urgency'] {
  if (isTaskOverdue(t, now)) return 'urgent';
  return t.due === ymd(now) ? 'today' : 'week';
}

/** 最近一次进度更新（没更新过从接收 / 下发时算） */
export function lastProgressAt(t: MmTask): number {
  const last = t.progressLog.length ? t.progressLog[t.progressLog.length - 1].at : 0;
  return last || t.acceptedAt || t.createdAt;
}

/**
 * 「待更新进度」：本人接收的未开始 / 进行中任务（不在异议处理中），且
 * 逾期、或快到期（提前 dueRemindDays 天）、或一个跟踪周期（trackCycleDays）内没更新过。
 */
export function needsProgressUpdate(t: MmTask, settings: MmSettings, now: number): boolean {
  if (t.status !== 'not_started' && t.status !== 'in_progress') return false;
  if (hasOpenObjection(t)) return false;
  // 交了进展在等审批：不催（等部门负责人审批）
  if (t.pendingProgress) return false;
  if (isTaskOverdue(t, now)) return true;
  if (isYmd(t.due) && daysBetweenYmd(ymd(now), t.due) <= Math.max(0, settings.dueRemindDays)) return true;
  return now - lastProgressAt(t) >= Math.max(1, settings.trackCycleDays) * DAY_MS;
}

/** 还要主持人推进的会议（派发了 / 无需生成任务的已经走完） */
export const hostChangeable = (m: Pick<MmMeeting, 'status'>): boolean => m.status !== 'dispatched' && m.status !== 'ended';

/** 当前身份的全部待办（归档项目里的不算），按紧急程度、再按时间先后排 */
export function computeTodos(s: TodoInput, personId: string | null, now: number, opts: { admin?: boolean } = {}): MmTodo[] {
  if (!personId) return [];
  const todos: MmTodo[] = [];
  const projectOf = (id: string): MmProject | undefined => s.projects.find((p) => p.id === id);
  // 2.1.0 起会议 / 任务可以不挂项目：没挂的照常算；挂了的，项目归档（会议：关联的全归档）就不算；挂的项目已删除的不算
  const live = (projectId: string): boolean => { if (!projectId) return true; const p = projectOf(projectId); return !!p && p.status !== 'archived'; };
  const mname = (m: MmMeeting): string => projectNames(meetingProjectIds(m), s.projects) || i18nT('未关联项目');
  const tname = (t: MmTask): string => projectOf(t.projectId)?.name || s.meetings.find((m) => m.id === t.meetingId)?.title || i18nT('独立任务');
  const timeoutMs = Math.max(1, s.settings.confirmTimeoutHours) * HOUR_MS;

  for (const m of s.meetings) {
    if (meetingFrozen(m, s.projects)) continue;
    const base = { at: m.time, group: 'meeting' as const };
    const isHost = m.hostId === personId;
    // 主持人离职了：会议后面的步骤没人能做，提醒能换主持人的人（同 service.canChangeHost）
    if (hostChangeable(m) && !activePerson(s.org, m.hostId)
      && (opts.admin || m.createdBy === personId || meetingProjectIds(m).some((id) => projectOf(id)?.ownerId === personId))) {
      todos.push({ ...base, id: `change_host:${m.id}`, type: 'change_host', title: m.title,
        subtitle: i18nT('{p0} · 主持人{p1}已离职，会议没人推进，请更换主持人', { p0: mname(m), p1: personName(s.org, m.hostId) }),
        urgency: 'today', link: { kind: 'meeting', id: m.id } });
    }
    // 会议开过了还没上传：只有主持人能上传，创建人不是主持人时没人知道该谁动手（还没到时间的会议不催）
    if (isHost && m.status === 'pending_upload' && m.time <= now) {
      todos.push({ ...base, id: `upload_files:${m.id}`, type: 'upload_files', title: m.title,
        subtitle: i18nT('{p0} · 会议开过了，请上传录音或文字记录', { p0: mname(m) }),
        urgency: 'week', hint: waitedHint(m.time, now), link: { kind: 'meeting', id: m.id } });
    }
    if (isHost && m.status === 'failed') {
      todos.push({ ...base, id: `retry_process:${m.id}`, type: 'retry_process', title: m.title,
        subtitle: i18nT('{p0} · 处理失败：{p1}', { p0: mname(m), p1: m.process?.error || i18nT('原因未知') }),
        urgency: 'week', hint: waitedHint(m.process?.finishedAt, now), link: { kind: 'meeting', id: m.id }, at: m.process?.finishedAt || m.time });
    }
    if (isHost && m.status === 'pending_assign') {
      const n = m.speakers.filter((x) => !isSlotResolved(x)).length;
      todos.push({ ...base, id: `assign_speaker:${m.id}`, type: 'assign_speaker', title: m.title,
        subtitle: i18nT('{p0} · 有 {n} 位发言人没有识别出来，请指认', { p0: mname(m), n }),
        urgency: 'week', hint: waitedHint(m.process?.finishedAt, now), link: { kind: 'meeting', id: m.id }, at: m.process?.finishedAt || m.time });
    }
    if (m.status === 'pending_confirm') {
      const c = m.confirmations.find((x) => x.personId === personId && x.status === 'pending');
      if (c) {
        const start = confirmStartAt(m, personId);
        const deadline = start + timeoutMs;
        const urgency: MmTodo['urgency'] = deadline <= endOfDay(now) ? 'today' : 'week';
        todos.push({ ...base, id: `confirm_speech:${m.id}`, type: 'confirm_speech', title: m.title,
          subtitle: c.returnedAt
            ? i18nT('{p0} · 主持人退回了你的发言：{p1}', { p0: mname(m), p1: c.returnNote || i18nT('请重新核对') })
            : i18nT('{p0} · 请核对并确认你的发言', { p0: mname(m) }),
          urgency, hint: deadline > now ? remainHint(deadline, now) : waitedHint(start, now), link: { kind: 'meeting', id: m.id }, at: start });
      }
    }
    if (isHost && (m.status === 'pending_confirm' || m.status === 'pending_review')) {
      const disputed = m.segments.filter((g) => g.disputed);
      if (disputed.length) {
        const since = Math.min(...disputed.map((g) => g.disputed!.at));
        const who = [...new Set(disputed.map((g) => g.disputed!.by))];
        todos.push({ ...base, id: `resolve_dispute:${m.id}`, type: 'resolve_dispute', title: m.title,
          subtitle: i18nT('{p0} · {p1}说有 {n} 段不是本人的发言，请改发言人或确认就是本人', { p0: mname(m), p1: ownerNames(s.org, who), n: disputed.length }),
          urgency: 'week', hint: waitedHint(since, now), link: { kind: 'meeting', id: m.id, anchor: disputed[0]!.id }, at: since });
      }
    }
    if (isHost && m.status === 'pending_confirm') {
      // 已离职的人确认不了，流程会一直卡着：提醒主持人代确认或跳过
      const gone = m.confirmations.filter((c) => c.status === 'pending' && !activePerson(s.org, c.personId)).map((c) => c.personId);
      if (gone.length) {
        todos.push({ ...base, id: `proxy_confirm:${m.id}`, type: 'proxy_confirm', title: m.title,
          subtitle: i18nT('{p0} · {p1}已离职，确认不了本人发言，请代为确认或跳过', { p0: mname(m), p1: ownerNames(s.org, gone) }),
          urgency: 'week', hint: waitedHint(m.process?.finishedAt, now), link: { kind: 'meeting', id: m.id, anchor: 'confirm' }, at: m.process?.finishedAt || m.time });
      }
    }
    if (isHost && m.status === 'pending_review') {
      const since = m.reviewStartedAt || m.time;
      todos.push({ ...base, id: `review_minutes:${m.id}`, type: 'review_minutes', title: m.title,
        subtitle: i18nT('{p0} · 发言人已全部确认，待你终审', { p0: mname(m) }),
        urgency: now - since >= timeoutMs ? 'today' : 'week', hint: waitedHint(since, now), link: { kind: 'meeting', id: m.id }, at: since });
    }
    if (isHost && m.status === 'finalized' && !m.taskDecision) {
      todos.push({ ...base, id: `decide_tasks:${m.id}`, type: 'decide_tasks', title: m.title,
        subtitle: i18nT('{p0} · 纪要已定稿，请选择是否生成任务', { p0: mname(m) }),
        urgency: 'week', hint: waitedHint(m.finalizedAt, now), link: { kind: 'meeting', id: m.id }, at: m.finalizedAt || m.time });
    }
    if (isHost && m.status === 'pending_owner') {
      todos.push({ ...base, id: `assign_owner:${m.id}`, type: 'assign_owner', title: m.title,
        subtitle: i18nT('{p0} · AI 已生成执行方案（{n} 项任务），请指定任务负责人', { p0: mname(m), n: m.plan?.items.length || 0 }),
        urgency: 'week', hint: waitedHint(m.plan?.generatedAt, now), link: { kind: 'meeting_plan', id: m.id }, at: m.plan?.generatedAt || m.time });
    }
    if (m.status === 'plan_confirm' && m.plan && planOwners(m.plan).includes(personId)) {
      todos.push({ ...base, id: `confirm_plan:${m.id}`, type: 'confirm_plan', title: m.title,
        subtitle: i18nT('{p0} · {n} 项任务待你确认后下发', { p0: mname(m), n: m.plan.items.length }),
        urgency: 'week', hint: waitedHint(m.plan.generatedAt, now), link: { kind: 'meeting_plan', id: m.id }, at: m.plan.generatedAt || m.time });
    }
  }

  for (const t of s.tasks) {
    if (!live(t.projectId)) continue;
    const project = { name: tname(t), ownerId: projectOf(t.projectId)?.ownerId ?? '' };
    const link = { kind: 'task' as const, id: t.id };
    // 员工交的进展等我审批（2.1.0）
    if (t.pendingProgress && pendingReviewers(t, s.org).includes(personId)) {
      const pp = t.pendingProgress;
      todos.push({ id: `review_progress:${t.id}`, type: 'review_progress', title: t.title,
        subtitle: pp.kind === 'complete'
          ? i18nT('{p0} · {p1}已标记完成，等你验收', { p0: project.name, p1: personName(s.org, pp.by) })
          : i18nT('{p0} · {p1}提交了进展：{n}%', { p0: project.name, p1: personName(s.org, pp.by), n: pp.percent }),
        urgency: isTaskOverdue(t, now) ? 'urgent' : 'today', hint: waitedHint(pp.at, now), link, at: pp.at, group: 'task' });
    }
    const o = t.objection && t.objection.stage !== 'resolved' ? t.objection : undefined;
    if (t.assigneeId === personId && t.status === 'to_accept' && !o) {
      const since = [...t.events].reverse().find((e) => e.action === 'review_adopt')?.at || t.createdAt;
      todos.push({ id: `accept_task:${t.id}`, type: 'accept_task', title: t.title,
        subtitle: i18nT('{p0} · 截止 {p1}', { p0: project.name, p1: t.due }),
        urgency: pastDue(t, now) ? 'urgent' : t.due === ymd(now) ? 'today' : 'week', hint: waitedHint(since, now), link, at: since, group: 'task' });
    }
    if (t.assigneeId === personId && needsProgressUpdate(t, s.settings, now)) {
      const overdue = isTaskOverdue(t, now);
      todos.push({ id: `update_progress:${t.id}`, type: 'update_progress', title: t.title,
        subtitle: overdue
          ? i18nT('{p0} · 截止 {p1} 已逾期，请更新进度', { p0: project.name, p1: t.due })
          : i18nT('{p0} · 截止 {p1} · 当前进度 {n}%', { p0: project.name, p1: t.due, n: t.percent }),
        urgency: dueUrgency(t, now), hint: dueHint(t.due, now), link, at: isYmd(t.due) ? ymdStart(t.due) : t.createdAt, group: 'task' });
    } else if (t.assigneeId === personId && t.status !== 'done' && t.status !== 'cancelled' && !(t.status === 'to_accept' && !o) && o?.stage !== 'dept_reply') {
      // 我接收的任务（2026-12-05 用户定：除了已完成的，都在首页待处理里）：已接收、还不到催进度的；
      // 异议在等任务负责人复核 / 项目负责人裁决的也列出来，写明在等谁（待接收的另有 accept_task，被驳回要回应的另有 dept_reply）
      const waiting = o?.stage === 'review'
        ? i18nT('{p0} · 异议处理中，等 {p1} 复核 · 截止 {p2}', { p0: project.name, p1: ownerNames(s.org, taskOwners(t)), p2: t.due })
        : o?.stage === 'arbitration'
          ? i18nT('{p0} · 异议处理中，等 {p1} 裁决 · 截止 {p2}', { p0: project.name, p1: personName(s.org, project.ownerId), p2: t.due })
          : '';
      todos.push({ id: `do_task:${t.id}`, type: 'do_task', title: t.title,
        subtitle: waiting || (t.status === 'accepting'
          ? i18nT('{p0} · 已标记完成，等 {p1} 验收', { p0: project.name, p1: ownerNames(s.org, pendingReviewers(t, s.org)) })
          : i18nT('{p0} · 截止 {p1} · 当前进度 {n}%', { p0: project.name, p1: t.due, n: t.percent })),
        urgency: 'week', hint: o ? waitedHint(o.review?.at || o.raisedAt, now) : dueHint(t.due, now), link,
        at: o ? o.review?.at || o.raisedAt : isYmd(t.due) ? ymdStart(t.due) : t.createdAt, group: 'task' });
    }
    if (!o) continue;
    if (o.stage === 'review' && taskOwners(t).includes(personId)) {
      todos.push({ id: `review_objection:${t.id}`, type: 'review_objection', title: t.title,
        subtitle: o.kind === 'change'
          ? i18nT('{p0}申请变更：{p1}', { p0: personName(s.org, o.raisedBy), p1: o.reason })
          : i18nT('{p0}提出异议：{p1}', { p0: personName(s.org, o.raisedBy), p1: o.reason }),
        urgency: isTaskOverdue(t, now) ? 'urgent' : 'week', hint: waitedHint(o.raisedAt, now), link, at: o.raisedAt, group: 'task' });
    }
    if (o.stage === 'dept_reply' && t.assigneeId === personId) {
      todos.push({ id: `dept_reply:${t.id}`, type: 'dept_reply', title: t.title,
        subtitle: i18nT('{p0}驳回了你的异议，请选择接受驳回或提交裁决', { p0: personName(s.org, o.review?.by || t.ownerId) }),
        urgency: pastDue(t, now) ? 'urgent' : 'week', hint: waitedHint(o.review?.at || o.raisedAt, now), link, at: o.review?.at || o.raisedAt, group: 'task' });
    }
    if (o.stage === 'arbitration' && project.ownerId === personId) {
      const since = [...t.events].reverse().find((e) => e.action === 'escalated')?.at || o.review?.at || o.raisedAt;
      todos.push({ id: `arbitrate:${t.id}`, type: 'arbitrate', title: t.title,
        subtitle: o.suggestedDue
          ? i18nT('{p0}与{p1}对截止日有分歧（{p2} / {p3}）', { p0: personName(s.org, t.assigneeId), p1: ownerNames(s.org, taskOwners(t)), p2: t.due, p3: o.suggestedDue })
          : i18nT('{p0}与{p1}对任务有分歧，待你裁决', { p0: personName(s.org, t.assigneeId), p1: ownerNames(s.org, taskOwners(t)) }),
        urgency: 'urgent', hint: waitedHint(since, now), link, at: since, group: 'task' });
    }
  }

  for (const p of s.projects) {
    // 结项中、总结报告却没有：生成被打断或失败了（正在生成的由 service 滤掉）。不提醒的话项目一直停在「结项中」
    if (p.status === 'closing' && p.ownerId === personId && !p.summary) {
      const since = p.closeCheck?.at || now;
      todos.push({ id: `regen_report:${p.id}`, type: 'regen_report', title: p.name,
        subtitle: i18nT('项目在结项中，但总结报告没有生成出来，请重新生成'),
        urgency: 'week', hint: waitedHint(since, now), link: { kind: 'project_summary', id: p.id }, at: since, group: 'project' });
    }
    if (p.status === 'closing' && p.ownerId === personId && p.summary && !p.summary.approvedAt) {
      todos.push({ id: `review_report:${p.id}`, type: 'review_report', title: p.name,
        subtitle: i18nT('AI 已生成项目总结报告，待你审核后归档'),
        urgency: 'week', hint: waitedHint(p.summary.generatedAt, now), link: { kind: 'project_summary', id: p.id }, at: p.summary.generatedAt, group: 'project' });
    }
  }

  return todos.map((x) => withScope(x, s)).sort((a, b) => URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency] || a.at - b.at);
}

/** 给待办 / 待跟进标上属于哪个项目、哪场会议（首页按项目、会议筛选） */
function withScope<T extends { link: MmTodo['link'] }>(x: T, s: Pick<TodoInput, 'projects' | 'meetings' | 'tasks'>): T & Pick<MmTodo, 'projectId' | 'projectName' | 'meetingId' | 'meetingTitle'> {
  let projectId = '';
  let meetingId = '';
  if (x.link.kind === 'meeting' || x.link.kind === 'meeting_plan') {
    const m = s.meetings.find((y) => y.id === x.link.id);
    projectId = m?.projectId || '';
    meetingId = m?.id || '';
  } else if (x.link.kind === 'task') {
    const t = s.tasks.find((y) => y.id === x.link.id);
    projectId = t?.projectId || '';
    meetingId = t?.meetingId || '';
  } else if (x.link.kind === 'project' || x.link.kind === 'project_summary') {
    projectId = x.link.id;
  }
  const project = projectId ? s.projects.find((p) => p.id === projectId) : undefined;
  const meeting = meetingId ? s.meetings.find((m) => m.id === meetingId) : undefined;
  return {
    ...x,
    ...(project ? { projectId: project.id, projectName: project.name } : {}),
    ...(meeting ? { meetingId: meeting.id, meetingTitle: meeting.title } : {}),
  };
}

// ─── 待跟进：我派发出去、等别人处理的事 ───────────────────────────────

/**
 * 当前身份的待跟进（归档项目里的不算）：
 * - 我主持的会议：发言人还没确认发言（不含我自己、已离职的人——那两种是我自己的待办）；任务负责人还没确认执行方案（不含我自己）
 * - 我是任务负责人、接收人是别人的任务：还没接收（含调整后待重新接收）；我驳回了异议等对方回应；逾期；快到期或一个跟踪周期没更新进度
 * 催办记录只算同一轮的（对方处理过、事情又回来就重新算次数和冷却）。按紧急程度、再按等得久的在前。
 */
export function computeFollowups(s: TodoInput, personId: string | null, now: number, nudges: Record<string, MmNudgeRecord> = {}): MmFollowup[] {
  if (!personId) return [];
  const out: Array<Omit<MmFollowup, 'projectId' | 'projectName' | 'meetingId' | 'meetingTitle' | 'nudge' | 'nextNudgeAt'>> = [];
  const projectOf = (id: string): MmProject | undefined => s.projects.find((p) => p.id === id);
  const live = (projectId: string): boolean => { if (!projectId) return true; const p = projectOf(projectId); return !!p && p.status !== 'archived'; };
  const mname = (m: MmMeeting): string => projectNames(meetingProjectIds(m), s.projects) || i18nT('未关联项目');
  const tname = (t: MmTask): string => projectOf(t.projectId)?.name || s.meetings.find((m) => m.id === t.meetingId)?.title || i18nT('独立任务');
  const people = (ids: string[]) => ids.map((id) => ({ id, name: personName(s.org, id) }));
  const names = (ids: string[]) => ownerNames(s.org, ids);
  const timeoutMs = Math.max(1, s.settings.confirmTimeoutHours) * HOUR_MS;

  for (const m of s.meetings) {
    if (meetingFrozen(m, s.projects) || m.hostId !== personId) continue;
    if (m.status === 'pending_confirm') {
      const waiting = m.confirmations.filter((c) => c.status === 'pending' && c.personId !== personId && activePerson(s.org, c.personId)).map((c) => c.personId);
      if (waiting.length) {
        const since = Math.min(...waiting.map((id) => confirmStartAt(m, id)));
        const deadline = since + timeoutMs;
        const done = m.confirmations.filter((c) => c.status === 'confirmed').length;
        out.push({ id: `speech_confirm:${m.id}`, type: 'speech_confirm', title: m.title,
          subtitle: i18nT('{p0} · 等 {p1} 确认发言（已确认 {c}/{n}）', { p0: mname(m), p1: names(waiting), c: done, n: m.confirmations.length }),
          targets: people(waiting), urgency: deadline <= now ? 'urgent' : deadline <= endOfDay(now) ? 'today' : 'week',
          hint: deadline > now ? remainHint(deadline, now) : waitedHint(since, now), since, link: { kind: 'meeting', id: m.id } });
      }
    }
    if (m.status === 'plan_confirm' && m.plan) {
      const waiting = planOwners(m.plan).filter((id) => id !== personId && activePerson(s.org, id));
      if (waiting.length) {
        const since = m.plan.generatedAt || m.time;
        out.push({ id: `plan_confirm:${m.id}`, type: 'plan_confirm', title: m.title,
          subtitle: i18nT('{p0} · 等 {p1} 确认执行方案（{n} 项任务）', { p0: mname(m), p1: names(waiting), n: m.plan.items.length }),
          targets: people(waiting), urgency: now - since >= timeoutMs ? 'today' : 'week', hint: waitedHint(since, now), since, link: { kind: 'meeting_plan', id: m.id } });
      }
    }
  }

  for (const t of s.tasks) {
    if (!live(t.projectId) || !taskOwners(t).includes(personId) || t.assigneeId === personId) continue;
    if (t.status === 'done' || t.status === 'cancelled' || !activePerson(s.org, t.assigneeId)) continue;
    const project = { name: tname(t), ownerId: projectOf(t.projectId)?.ownerId ?? '' };
    const link = { kind: 'task' as const, id: t.id };
    const who = personName(s.org, t.assigneeId);
    const target = people([t.assigneeId]);
    const overdue = isTaskOverdue(t, now);
    const o = t.objection && t.objection.stage !== 'resolved' ? t.objection : undefined;
    if (t.status === 'to_accept' && !o) {
      const adjustedAt = [...t.events].reverse().find((e) => e.action === 'review_adopt' || e.action === 'arbitrate_adjust')?.at;
      const since = adjustedAt || t.createdAt;
      out.push({ id: `accept_task:${t.id}`, type: 'accept_task', title: t.title,
        subtitle: adjustedAt
          ? i18nT('{p0} · 调整后的任务等 {p1} 重新接收 · 截止 {p2}', { p0: project.name, p1: who, p2: t.due })
          : i18nT('{p0} · 等 {p1} 接收 · 截止 {p2}', { p0: project.name, p1: who, p2: t.due }),
        targets: target, urgency: pastDue(t, now) ? 'urgent' : t.due === ymd(now) ? 'today' : 'week', hint: waitedHint(since, now), since, link });
      continue;
    }
    if (o?.stage === 'dept_reply') {
      const since = o.review?.at || o.raisedAt;
      out.push({ id: `dept_reply:${t.id}`, type: 'dept_reply', title: t.title,
        subtitle: i18nT('{p0} · 异议已驳回，等 {p1} 接受驳回或提交裁决', { p0: project.name, p1: who }),
        targets: target, urgency: pastDue(t, now) ? 'urgent' : 'week', hint: waitedHint(since, now), since, link });
      continue;
    }
    if (o || (t.status !== 'not_started' && t.status !== 'in_progress')) continue;
    if (overdue) {
      out.push({ id: `task_overdue:${t.id}`, type: 'task_overdue', title: t.title,
        subtitle: i18nT('{p0} · {p1} · 截止 {p2} · 进度 {n}%', { p0: project.name, p1: who, p2: t.due, n: t.percent }),
        targets: target, urgency: 'urgent', hint: overdueHint(taskOverdueDays(t, now)), since: isYmd(t.due) ? ymdStart(t.due) : t.createdAt, link });
    } else if (needsProgressUpdate(t, s.settings, now)) {
      const last = lastProgressAt(t);
      const stale = now - last >= Math.max(1, s.settings.trackCycleDays) * DAY_MS;
      out.push({ id: `task_progress:${t.id}`, type: 'task_progress', title: t.title,
        subtitle: stale
          ? i18nT('{p0} · {p1} · {d} 天没更新进度（{n}%）· 截止 {p2}', { p0: project.name, p1: who, d: Math.floor((now - last) / DAY_MS), n: t.percent, p2: t.due })
          : i18nT('{p0} · {p1} · 截止 {p2} · 进度 {n}%', { p0: project.name, p1: who, p2: t.due, n: t.percent }),
        targets: target, urgency: t.due === ymd(now) ? 'today' : 'week', hint: dueHint(t.due, now), since: last, link });
    }
  }

  return out
    .map((f) => {
      const r = nudges[f.id];
      const same = r && (r.since === undefined || r.since === f.since) ? r : undefined;
      return {
        ...withScope(f, s),
        ...(same ? { nudge: { at: same.at, byName: personName(s.org, same.by), count: same.count } } : {}),
        ...(same && now - same.at < MM_NUDGE_COOLDOWN_MS ? { nextNudgeAt: same.at + MM_NUDGE_COOLDOWN_MS } : {}),
      } as MmFollowup;
    })
    .sort((a, b) => URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency] || a.since - b.since);
}

// ─── 我的项目：项目 → 会议 → 任务 ─────────────────────────────────────

const MEETING_DONE: ReadonlySet<string> = new Set(['ended', 'dispatched']);

/** 会议现在在哪一步、等谁（一句话） */
export function meetingNote(m: MmMeeting, s: Pick<TodoInput, 'org' | 'tasks'>, now: number): string {
  const host = personName(s.org, m.hostId);
  switch (m.status) {
    case 'pending_upload': return i18nT('等 {p0} 上传录音或文字记录', { p0: host });
    case 'processing': return i18nT('正在转写、识别发言人、整理纪要');
    case 'failed': return i18nT('处理失败：{p0}', { p0: m.process?.error || i18nT('原因未知') });
    case 'pending_assign': return i18nT('{n} 位发言人没识别出来，等 {p0} 指认', { n: m.speakers.filter((x) => !isSlotResolved(x)).length, p0: host });
    case 'pending_confirm': {
      const waiting = m.confirmations.filter((c) => c.status === 'pending').map((c) => c.personId);
      const done = m.confirmations.length - waiting.length;
      return i18nT('等 {p0} 确认发言（已确认 {c}/{n}）', { p0: ownerNames(s.org, waiting), c: done, n: m.confirmations.length });
    }
    case 'pending_review': return i18nT('发言人已全部确认，等 {p0} 终审纪要', { p0: host });
    case 'finalized': return i18nT('纪要已定稿，等 {p0} 决定是否生成任务', { p0: host });
    case 'ended': return i18nT('纪要已定稿，这场会不需要生成任务');
    case 'pending_owner': return i18nT('AI 已生成 {n} 项任务的方案，等 {p0} 指定任务负责人', { n: m.plan?.items.length || 0, p0: host });
    case 'plan_confirm': return i18nT('等 {p0} 确认执行方案（{n} 项任务）', { p0: ownerNames(s.org, planOwners(m.plan)), n: m.plan?.items.length || 0 });
    case 'dispatched': {
      const ts = s.tasks.filter((t) => t.meetingId === m.id && t.status !== 'cancelled');
      const done = ts.filter((t) => t.status === 'done').length;
      const overdue = ts.filter((t) => isTaskOverdue(t, now)).length;
      return overdue
        ? i18nT('已派发 {n} 项任务，完成 {d} 项，{o} 项逾期', { n: ts.length, d: done, o: overdue })
        : i18nT('已派发 {n} 项任务，完成 {d} 项', { n: ts.length, d: done });
    }
    default: return '';
  }
}

/** 任务现在在哪一步、等谁（一句话） */
export function taskNote(t: MmTask, s: Pick<TodoInput, 'org' | 'projects'>, now: number): string {
  const who = personName(s.org, t.assigneeId);
  const o = t.objection && t.objection.stage !== 'resolved' ? t.objection : undefined;
  const late = isTaskOverdue(t, now) ? i18nT('逾期 {n} 天 · ', { n: Math.max(1, taskOverdueDays(t, now)) }) : '';
  if (t.status === 'done') return i18nT('{p0} 完成', { p0: t.doneAt ? ymd(t.doneAt) : '' }).trim();
  if (t.status === 'cancelled') return i18nT('任务已删除');
  if (o?.stage === 'review') return late + i18nT('{p0}提出异议，等 {p1} 复核', { p0: personName(s.org, o.raisedBy), p1: ownerNames(s.org, taskOwners(t)) });
  if (o?.stage === 'dept_reply') return late + i18nT('异议被驳回，等 {p0} 接受驳回或提交裁决', { p0: who });
  if (o?.stage === 'arbitration') {
    const po = s.projects.find((p) => p.id === t.projectId)?.ownerId;
    return late + i18nT('有分歧，等项目负责人 {p0} 裁决', { p0: personName(s.org, po) });
  }
  if (t.status === 'to_accept') return late + i18nT('等 {p0} 接收', { p0: who });
  if (t.status === 'not_started') return late + i18nT('{p0} 已接收，还没开始', { p0: who });
  const days = Math.floor((now - lastProgressAt(t)) / DAY_MS);
  return late + (days >= 1
    ? i18nT('{p0} 负责 · 进度 {n}% · {d} 天前更新', { p0: who, n: t.percent, d: days })
    : i18nT('{p0} 负责 · 进度 {n}% · 今天更新', { p0: who, n: t.percent }));
}

/**
 * 「我的项目」三级树。visibility 由调用方给（权限规则在 service 里）：
 * - 项目：和我有关（是成员 / 负责人 / 创建人，或手上有这个项目的任务、参加过它的会议）且没归档
 * - 会议：看得到的，新的在前；任务挂在所属会议下面，会议看不到的任务放「其他任务」
 * - 任务：不含已删除；没结束的在前（逾期 → 截止早），已完成的在后
 * 项目排序：进行中在前 → 有逾期的在前 → 最近有会议的在前。
 */
export function buildProjectTree(
  s: TodoInput,
  personId: string,
  now: number,
  can: {
    related: (p: MmProject) => boolean;
    seeMeeting: (m: MmMeeting, p: MmProject) => boolean;
    seeTask: (t: MmTask, p: MmProject) => boolean;
  },
): MmTreeProject[] {
  const taskNode = (t: MmTask): MmTreeTask => {
    const o = t.objection && t.objection.stage !== 'resolved' ? t.objection : undefined;
    return {
      id: t.id, title: t.title, status: t.status, percent: t.percent, due: t.due,
      overdue: isTaskOverdue(t, now), overdueDays: taskOverdueDays(t, now),
      assigneeName: personName(s.org, t.assigneeId), ownerNames: ownerNames(s.org, taskOwners(t)), deptName: deptName(s.org, t.deptId),
      mine: t.assigneeId === personId, byMe: taskOwners(t).includes(personId),
      ...(o ? { objectionStage: o.stage } : {}),
      lastProgressAt: lastProgressAt(t), ...(t.doneAt ? { doneAt: t.doneAt } : {}),
      note: taskNote(t, s, now),
    };
  };
  const taskRank = (t: MmTask): number => (t.status === 'done' ? 2 : isTaskOverdue(t, now) ? 0 : 1);
  const sortTasks = (ts: MmTask[]): MmTask[] => [...ts].sort((a, b) => taskRank(a) - taskRank(b) || a.due.localeCompare(b.due));
  const stat = (ts: MmTask[]) => ({ done: ts.filter((t) => t.status === 'done').length, total: ts.length, overdue: ts.filter((t) => isTaskOverdue(t, now)).length });

  const out: Array<MmTreeProject & { _last: number }> = [];
  for (const p of s.projects) {
    if (p.status === 'archived' || !can.related(p)) continue;
    const all = s.tasks.filter((t) => t.projectId === p.id && t.status !== 'cancelled');
    const meetings = s.meetings.filter((m) => meetingProjectIds(m).includes(p.id) && can.seeMeeting(m, p)).sort((a, b) => b.time - a.time);
    const seen = new Set(meetings.map((m) => m.id));
    const visible = all.filter((t) => can.seeTask(t, p));
    const st = stat(all);
    const nodes: MmTreeMeeting[] = meetings.map((m) => {
      const mt = all.filter((t) => t.meetingId === m.id);
      return {
        id: m.id, title: m.title, time: m.time, status: m.status, hostName: personName(s.org, m.hostId), isHost: m.hostId === personId,
        ...stat(mt), note: meetingNote(m, s, now),
        tasks: sortTasks(mt.filter((t) => can.seeTask(t, p))).map(taskNode),
      };
    });
    const live = meetings.filter((m) => !MEETING_DONE.has(m.status)).length;
    out.push({
      id: p.id, name: p.name, status: p.status, ownerName: personName(s.org, p.ownerId), isOwner: p.ownerId === personId,
      ...st,
      note: p.status === 'closing'
        ? i18nT('结项中：总结报告待 {p0} 审核后归档', { p0: personName(s.org, p.ownerId) })
        : st.total
          ? (st.overdue
            ? i18nT('{n} 场会议（{l} 场还在流程中）· 任务完成 {d}/{t}，{o} 项逾期', { n: meetings.length, l: live, d: st.done, t: st.total, o: st.overdue })
            : i18nT('{n} 场会议（{l} 场还在流程中）· 任务完成 {d}/{t}', { n: meetings.length, l: live, d: st.done, t: st.total }))
          : i18nT('{n} 场会议（{l} 场还在流程中）· 还没有派发任务', { n: meetings.length, l: live }),
      meetings: nodes,
      otherTasks: sortTasks(visible.filter((t) => !seen.has(t.meetingId))).map(taskNode),
      _last: meetings[0]?.time || p.createdAt || 0,
    });
  }
  const stRank = (x: MmTreeProject['status']) => (x === 'active' ? 0 : 1);
  return out
    .sort((a, b) => stRank(a.status) - stRank(b.status) || (b.overdue ? 1 : 0) - (a.overdue ? 1 : 0) || b._last - a._last)
    .map(({ _last, ...x }) => x);
}

/** 侧栏角标：首页 = 全部待办；会议 / 任务 = 各自分组的待办 */
export function todoBadges(todos: MmTodo[]): { home: number; meetings: number; tasks: number } {
  return {
    home: todos.length,
    meetings: todos.filter((t) => t.group === 'meeting').length,
    tasks: todos.filter((t) => t.group === 'task').length,
  };
}

const ACTIVE_FOR_ME = (t: MmTask): boolean => t.status === 'to_accept' || t.status === 'not_started' || t.status === 'in_progress' || t.status === 'accepting';

/** 我接收的任务里：本周截止（未逾期）/ 已逾期 */
export function myTaskReminders(s: Pick<TodoInput, 'org' | 'projects' | 'meetings' | 'tasks'>, personId: string | null, now: number): { dueThisWeek: MmTaskView[]; overdue: MmTaskView[] } {
  if (!personId) return { dueThisWeek: [], overdue: [] };
  const week = weekRange(now);
  const today = ymd(now);
  const mine = s.tasks.filter((t) => t.assigneeId === personId && ACTIVE_FOR_ME(t) && s.projects.find((p) => p.id === t.projectId)?.status !== 'archived');
  const byDue = (a: MmTask, b: MmTask): number => a.due.localeCompare(b.due);
  return {
    dueThisWeek: mine.filter((t) => !isTaskOverdue(t, now) && t.due >= today && t.due <= week.toYmd).sort(byDue).map((t) => taskView(t, s, now)),
    overdue: mine.filter((t) => isTaskOverdue(t, now)).sort(byDue).map((t) => taskView(t, s, now)),
  };
}

/** 首页的「我的本周任务」：本周截止的 + 已逾期的，按截止日排 */
export function myTasksThisWeek(s: Pick<TodoInput, 'org' | 'projects' | 'meetings' | 'tasks'>, personId: string | null, now: number): MmTaskView[] {
  const r = myTaskReminders(s, personId, now);
  return [...r.overdue, ...r.dueThisWeek];
}

/** 首页计数：待办数、今天到期、已逾期（我接收的）、未读通知 */
export function homeCounts(todos: MmTodo[], s: Pick<TodoInput, 'tasks' | 'projects'>, personId: string | null, unread: number, now: number): { todos: number; dueToday: number; overdue: number; unread: number } {
  const today = ymd(now);
  const mine = personId ? s.tasks.filter((t) => t.assigneeId === personId && ACTIVE_FOR_ME(t) && s.projects.find((p) => p.id === t.projectId)?.status !== 'archived') : [];
  return {
    todos: todos.length,
    dueToday: mine.filter((t) => t.due === today).length,
    overdue: mine.filter((t) => isTaskOverdue(t, now)).length,
    unread,
  };
}
