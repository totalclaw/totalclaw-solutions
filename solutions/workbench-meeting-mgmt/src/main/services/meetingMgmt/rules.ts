/**
 * 会议智能管理 · 状态机与业务规则（纯函数，不碰磁盘、不发通知）。
 * 严格照需求第七章（docs/meeting-mgmt-workbench.md 1.4）：
 *   项目：进行中 →（结项检查通过）结项中 →（审核通过）已归档；已归档全部只读、不能重新激活。
 *   纪要：待上传 → 处理中 →（失败 / 重试）→ 待指认 / 待确认 → 待终审 →（退回某发言人：只那人回到未确认）
 *         → 已定稿 →「无需」已结束 /「生成任务」待指定负责人 → 方案待确认 → 已派发。
 *   任务：待接收 → 未开始 → 进行中 → 已完成；异议四条支路；已取消是终态。逾期是标记不是状态。
 *
 * 约定：函数直接改传入的对象（调用方在 store.update 里调用，抛错时 store 会回滚）；
 * 越权或非法流转一律抛中文错误（i18nT）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type {
  MmAttachment, MmCloseCheckItem, MmDecision, MmDept, MmMeeting, MmMeetingBackup, MmMeetingFile, MmMeetingStatus, MmObjection, MmOrg, MmPerson, MmPlan, MmPlanItem,
  MmProgressSubmission, MmProject, MmSegment, MmSettings, MmSpeakerSlot, MmTask, MmTaskStatus, MmTopic,
} from '../../../shared/meetingMgmt/types';

export const DAY_MS = 86_400_000;
export const HOUR_MS = 3_600_000;

function fail(msg: string): never {
  throw new Error(msg);
}

// ─── 日期（截止日一律本地日期 'YYYY-MM-DD'）────────────────────────────

const pad = (n: number): string => String(n).padStart(2, '0');

export function ymd(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isYmd(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** 'YYYY-MM-DD' 当天 0 点（本地） */
export function ymdStart(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

export function addDaysYmd(s: string, n: number): string {
  const [y, m, d] = s.split('-').map(Number);
  return ymd(new Date(y, m - 1, d + n).getTime());
}

/** b - a 的天数（按日历日，跨夏令时也准） */
export function daysBetweenYmd(a: string, b: string): number {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / DAY_MS);
}

/** 本周（周一 0 点 ~ 下周一 0 点） */
export function weekRange(now: number): { from: number; to: number; fromYmd: string; toYmd: string } {
  const d = new Date(now);
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  const next = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
  return { from: monday.getTime(), to: next.getTime(), fromYmd: ymd(monday.getTime()), toYmd: ymd(next.getTime() - 1) };
}

/** 今天 24 点 */
export function endOfDay(now: number): number {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
}

// ─── 标签（错误提示、结项检查里要用）──────────────────────────────────

export function meetingStatusLabel(s: MmMeetingStatus): string {
  switch (s) {
    case 'pending_upload': return i18nT('待上传');
    case 'processing': return i18nT('处理中');
    case 'failed': return i18nT('处理失败');
    case 'pending_assign': return i18nT('待指认');
    case 'pending_confirm': return i18nT('待确认');
    case 'pending_review': return i18nT('待终审');
    case 'finalized': return i18nT('已定稿');
    case 'ended': return i18nT('已结束');
    case 'pending_owner': return i18nT('待指定负责人');
    case 'plan_confirm': return i18nT('方案待确认');
    case 'dispatched': return i18nT('已派发');
    default: return String(s);
  }
}

export function taskStatusLabel(s: MmTaskStatus): string {
  switch (s) {
    case 'to_accept': return i18nT('待接收');
    case 'not_started': return i18nT('未开始');
    case 'in_progress': return i18nT('进行中');
    case 'accepting': return i18nT('验收中');
    case 'done': return i18nT('已完成');
    case 'cancelled': return i18nT('已取消');
    default: return String(s);
  }
}

// ─── 组织 ─────────────────────────────────────────────────────────────

export function activePerson(org: MmOrg, id: string | null | undefined): MmPerson | null {
  if (!id) return null;
  const p = org.people.find((x) => x.id === id);
  return p && !p.left ? p : null;
}

export function requireActivePerson(org: MmOrg, id: string | null | undefined, what = i18nT('人员')): MmPerson {
  const p = activePerson(org, id);
  if (!p) fail(i18nT('{p0}不在组织里或已离职', { p0: what }));
  return p;
}

/**
 * 部门在通讯录里的第一位负责人（企微 department_leader 的第一个）：任务下发给他。
 * 只认第一位：第一位不在同步范围（企微应用可见范围之外）或已离职时返回 null，不悄悄换成第二位（需求风险 G）。
 */
export function firstLeader(org: MmOrg, deptId: string): MmPerson | null {
  const dept = org.depts.find((d) => d.id === deptId);
  if (!dept || !dept.leaderIds.length) return null;
  return activePerson(org, dept.leaderIds[0]);
}

/**
 * 部门默认下发给谁：通讯录里的第一位负责人；没有可用负责人时用上次给这个部门手工选的人（settings.deptAssignees，还在职才用）。
 * 返回 { person, remembered }；都没有返回 null。
 */
export function deptDefaultAssignee(org: MmOrg, deptId: string, remembered?: Record<string, string> | null): { person: MmPerson; remembered: boolean } | null {
  const l = firstLeader(org, deptId);
  if (l) return { person: l, remembered: false };
  const pid = remembered?.[deptId];
  const p = pid ? activePerson(org, pid) : null;
  return p ? { person: p, remembered: true } : null;
}

/**
 * 记住部门默认下发人：方案里给「通讯录里没有可用负责人」的部门手工选了人的，记成这个部门下次的默认（同一部门以最后一项为准）。
 * 有负责人的部门不记（默认就是负责人，手选别人只算这一次）。返回有没有改动。
 */
export function rememberDeptAssignees(settings: MmSettings, org: MmOrg, items: MmPlanItem[]): boolean {
  let changed = false;
  for (const it of items) {
    if (!it.deptId || !it.assigneeId || firstLeader(org, it.deptId) || !activePerson(org, it.assigneeId)) continue;
    const map = settings.deptAssignees ?? (settings.deptAssignees = {});
    if (map[it.deptId] !== it.assigneeId) { map[it.deptId] = it.assigneeId; changed = true; }
  }
  return changed;
}

/** 部门第一负责人不可用的原因（可用返回 null） */
export function leaderProblem(org: MmOrg, deptId: string): string | null {
  const dept = org.depts.find((d) => d.id === deptId);
  if (!dept) return i18nT('责任部门不在组织里');
  if (!dept.leaderIds.length) return i18nT('部门「{p0}」在通讯录里没有设置负责人，无法下发', { p0: dept.name });
  const p = org.people.find((x) => x.id === dept.leaderIds[0]);
  if (!p) return i18nT('部门「{p0}」的第一负责人不在通讯录同步范围内（企微应用可见范围之外），无法下发；请调整可见范围或部门负责人后重新同步通讯录', { p0: dept.name });
  if (p.left) return i18nT('部门「{p0}」的第一负责人{p1}已离职，无法下发；请在企业微信里调整部门负责人后重新同步通讯录', { p0: dept.name, p1: p.name });
  return null;
}

export function deptOf(org: MmOrg, deptId: string): MmDept | undefined {
  return org.depts.find((d) => d.id === deptId);
}

// ─── 关联（2.1.0 起会议 / 任务 / 项目解耦）────────────────────────────
//
// 会议可以不挂项目，也可以关联多个项目；任务最多挂一个项目、一个会议，也可以都不挂；建好后都能改关联。
// 项目归档以后，挂在它下面的东西只读：任务看自己那一个项目；会议要关联的项目「全部」归档才只读（还挂着别的进行中项目就照常）。

/** 会议关联的项目 id（去重；旧数据只有 projectId 时取它） */
export function meetingProjectIds(m: Pick<MmMeeting, 'projectId' | 'projectIds'>): string[] {
  const ids = Array.isArray(m.projectIds) && m.projectIds.length ? m.projectIds : (m.projectId ? [m.projectId] : []);
  return [...new Set(ids.map(String).filter(Boolean))];
}

/** 改会议关联的项目：projectIds 和兼容用的 projectId（第一个）一起改 */
export function setMeetingProjects(m: Pick<MmMeeting, 'projectId' | 'projectIds'>, ids: string[]): void {
  const next = [...new Set(ids.map(String).filter(Boolean))];
  m.projectIds = next;
  m.projectId = next[0] || '';
}

/** 会议关联的、还存在的项目 */
export function meetingProjects(m: Pick<MmMeeting, 'projectId' | 'projectIds'>, projects: MmProject[]): MmProject[] {
  const ids = meetingProjectIds(m);
  return ids.map((id) => projects.find((p) => p.id === id)).filter((p): p is MmProject => !!p);
}

/** 会议是不是只读：关联了项目、而且关联的项目全都归档了（没挂项目的会议不会因此只读） */
export function meetingFrozen(m: Pick<MmMeeting, 'projectId' | 'projectIds'>, projects: MmProject[]): boolean {
  const ps = meetingProjects(m, projects);
  return ps.length > 0 && ps.every((p) => p.status === 'archived');
}

export function assertMeetingNotFrozen(m: Pick<MmMeeting, 'projectId' | 'projectIds'>, projects: MmProject[]): void {
  const ps = meetingProjects(m, projects);
  if (ps.length === 1 && ps[0].status === 'archived') assertProjectNotArchived(ps[0]); // 只挂一个项目时沿用原来的说法
  if (meetingFrozen(m, projects)) fail(i18nT('这场会议关联的项目都已归档，只能查看'));
}

/** 任务挂的项目（没挂 / 项目已删除时是 undefined） */
export function taskProject(t: Pick<MmTask, 'projectId'>, projects: MmProject[]): MmProject | undefined {
  return t.projectId ? projects.find((p) => p.id === t.projectId) : undefined;
}

/** 任务是不是只读：挂的项目已归档 */
export function taskFrozen(t: Pick<MmTask, 'projectId'>, projects: MmProject[]): boolean {
  return taskProject(t, projects)?.status === 'archived';
}

/** 一组项目名（顿号连接；没有返回空串） */
export function projectNames(ids: string[], projects: MmProject[]): string {
  return ids.map((id) => projects.find((p) => p.id === id)?.name).filter(Boolean).join(i18nT('、'));
}

// ─── 项目 ─────────────────────────────────────────────────────────────

export function assertProjectNotArchived(p: MmProject): void {
  if (p.status === 'archived') fail(i18nT('项目「{p0}」已归档，只能查看', { p0: p.name }));
}

/** 新建会议 / 生成任务前：只有进行中的项目可以 */
export function assertProjectActive(p: MmProject): void {
  assertProjectNotArchived(p);
  if (p.status === 'closing') fail(i18nT('项目「{p0}」正在结项，不能再新建会议或任务', { p0: p.name }));
}

export function assertProjectOwner(p: MmProject, actor: string, what: string): void {
  if (p.ownerId !== actor) fail(i18nT('只有项目负责人可以{p0}', { p0: what }));
}

/** 自动加入项目成员（项目负责人、主持人、参会人、任务负责人、接收任务的部门负责人） */
export function ensureMembers(p: MmProject, ids: Array<string | null | undefined>): string[] {
  const added: string[] = [];
  for (const id of ids) {
    if (!id || p.memberIds.includes(id)) continue;
    p.memberIds.push(id);
    added.push(id);
  }
  return added;
}

const MEETING_CLOSED: MmMeetingStatus[] = ['dispatched', 'ended'];
const TASK_CLOSED: MmTaskStatus[] = ['done', 'cancelled'];

export const isMeetingClosed = (m: MmMeeting): boolean => MEETING_CLOSED.includes(m.status);
export const isTaskClosed = (t: MmTask): boolean => TASK_CLOSED.includes(t.status);
export const hasOpenObjection = (t: MmTask): boolean => !!t.objection && t.objection.stage !== 'resolved';

/** 结项检查：所有会议已派发或已结束；所有任务已完成或已取消；没有处理中的异议 */
export function closeCheckItems(p: MmProject, meetings: MmMeeting[], tasks: MmTask[]): MmCloseCheckItem[] {
  const items: MmCloseCheckItem[] = [];
  for (const m of meetings) {
    if (!meetingProjectIds(m).includes(p.id) || isMeetingClosed(m)) continue;
    items.push({ kind: 'meeting', id: m.id, title: m.title, reason: i18nT('会议纪要状态：{p0}', { p0: meetingStatusLabel(m.status) }) });
  }
  for (const t of tasks) {
    if (t.projectId !== p.id) continue;
    if (!isTaskClosed(t)) items.push({ kind: 'task', id: t.id, title: t.title, reason: i18nT('任务状态：{p0}', { p0: taskStatusLabel(t.status) }) });
    if (hasOpenObjection(t)) items.push({ kind: 'objection', id: t.id, title: t.title, reason: i18nT('异议处理中') });
  }
  return items;
}

/** 发起结项：检查通过进入结项中；不通过留在进行中，记下未完成事项 */
export function startClose(p: MmProject, actor: string, items: MmCloseCheckItem[], now: number): boolean {
  assertProjectNotArchived(p);
  assertProjectOwner(p, actor, i18nT('发起结项'));
  if (p.status !== 'active') fail(i18nT('项目已经在结项中'));
  const ok = items.length === 0;
  p.closeCheck = { at: now, ok, items };
  if (ok) p.status = 'closing';
  return ok;
}

/** 审核通过总结 → 已归档（只读，不能重新激活） */
export function approveSummary(p: MmProject, actor: string, now: number): void {
  assertProjectNotArchived(p);
  assertProjectOwner(p, actor, i18nT('审核总结报告'));
  if (p.status !== 'closing') fail(i18nT('项目还没有通过结项检查'));
  if (!p.summary) fail(i18nT('总结报告还没有生成好'));
  p.summary.approvedAt = now;
  p.summary.approvedBy = actor;
  p.status = 'archived';
  p.archivedAt = now;
}

export function assertSummaryEditable(p: MmProject, actor: string): void {
  assertProjectNotArchived(p);
  assertProjectOwner(p, actor, i18nT('修改总结报告'));
  if (p.status !== 'closing') fail(i18nT('项目还没有通过结项检查'));
}

/** 方案的任务负责人（多位；旧数据只有 ownerId） */
export function planOwners(plan: MmPlan | undefined | null): string[] {
  if (!plan) return [];
  const ids = Array.isArray(plan.ownerIds) && plan.ownerIds.length ? plan.ownerIds : plan.ownerId ? [plan.ownerId] : [];
  return [...new Set(ids.filter(Boolean))];
}

/** 任务的任务负责人（多位；旧数据只有 ownerId） */
export function taskOwners(t: Pick<MmTask, 'ownerId' | 'ownerIds'>): string[] {
  const ids = Array.isArray(t.ownerIds) && t.ownerIds.length ? t.ownerIds : t.ownerId ? [t.ownerId] : [];
  return [...new Set(ids.filter(Boolean))];
}

/** 某人在本项目里还没完成的事项（有就不能移除） */
export function memberOpenItems(personId: string, p: MmProject, meetings: MmMeeting[], tasks: MmTask[]): string[] {
  const out: string[] = [];
  for (const m of meetings) {
    if (!meetingProjectIds(m).includes(p.id) || isMeetingClosed(m)) continue;
    if (m.hostId === personId) out.push(m.title);
    else if (m.confirmations.some((c) => c.personId === personId && c.status === 'pending')) out.push(m.title);
    else if (planOwners(m.plan).includes(personId) && m.status === 'plan_confirm') out.push(m.title);
  }
  for (const t of tasks) {
    if (t.projectId !== p.id || isTaskClosed(t)) continue;
    if (t.assigneeId === personId || taskOwners(t).includes(personId)) out.push(t.title);
  }
  return out;
}

/** 改项目成员：负责人不能移除，有未完成事项的人不能移除 */
export function applyMembers(
  p: MmProject, actor: string, nextIds: string[], meetings: MmMeeting[], tasks: MmTask[], nameOf: (id: string) => string,
): { added: string[]; removed: string[] } {
  assertProjectNotArchived(p);
  assertProjectOwner(p, actor, i18nT('修改项目成员'));
  const next = [...new Set(nextIds.filter(Boolean))];
  if (!next.includes(p.ownerId)) next.unshift(p.ownerId);
  const removed = p.memberIds.filter((id) => !next.includes(id));
  for (const id of removed) {
    if (id === p.ownerId) fail(i18nT('项目负责人不能移除'));
    if (memberOpenItems(id, p, meetings, tasks).length) fail(i18nT('{p0}：该成员还有未完成事项', { p0: nameOf(id) }));
  }
  const added = next.filter((id) => !p.memberIds.includes(id));
  p.memberIds = next;
  return { added, removed };
}

// ─── 会议纪要 ─────────────────────────────────────────────────────────

export function assertHost(m: MmMeeting, actor: string, what: string): void {
  if (m.hostId !== actor) fail(i18nT('只有主持人可以{p0}', { p0: what }));
}

const FINALIZED_STATUSES: MmMeetingStatus[] = ['finalized', 'ended', 'pending_owner', 'plan_confirm', 'dispatched'];
export const isMinutesLocked = (m: MmMeeting): boolean => FINALIZED_STATUSES.includes(m.status);

/** lockedHint：纪要已定稿时给「已锁定」的提示（改发言 / 确认 / 指认这类动作） */
function assertMeetingStatus(m: MmMeeting, allowed: MmMeetingStatus[], what: string, lockedHint = false): void {
  if (allowed.includes(m.status)) return;
  if (lockedHint && isMinutesLocked(m)) fail(i18nT('纪要已定稿锁定，不能{p0}', { p0: what }));
  fail(i18nT('会议当前状态是「{p0}」，不能{p1}', { p0: meetingStatusLabel(m.status), p1: what }));
}

/** 上传文件 / 重试 → 处理中 */
export function startProcessing(m: MmMeeting, actor: string, now: number, opts: { retry?: boolean; reprocess?: boolean; files?: MmMeetingFile[] } = {}): void {
  assertHost(m, actor, opts.reprocess ? i18nT('重新转写') : opts.retry ? i18nT('重试处理') : i18nT('上传会议文件'));
  if (opts.reprocess) {
    // 换了更准的转写模型后重跑：定稿前都行（已确认、改过的内容会清掉，界面先确认）；定稿后纪要锁定，不重跑
    assertMeetingStatus(m, ['pending_assign', 'pending_confirm', 'pending_review', 'failed'], i18nT('重新转写'), true);
    if (!m.files.length) fail(i18nT('还没有上传会议文件'));
  } else if (opts.retry) {
    if (m.status !== 'failed') fail(i18nT('只有处理失败的会议可以重试'));
    if (!m.files.length) fail(i18nT('还没有上传会议文件'));
  } else {
    assertMeetingStatus(m, ['pending_upload', 'failed'], i18nT('上传会议文件'));
    if (!opts.files?.length) fail(i18nT('请选择要上传的会议文件'));
    m.files = opts.files;
    // 换了文件：旧的时间轴不再对应
    delete m.audioTimeline;
  }
  // 重新转写：先把现在的结果存一份，重转失败 / 取消 / 中断时原样恢复（不能让一次失败的重转把已确认的纪要清空）
  if (opts.reprocess && m.status !== 'failed') m.reprocessBackup = backupOf(m);
  else delete m.reprocessBackup;
  m.status = 'processing';
  m.process = { stage: 'extract', progress: 0, startedAt: now, by: actor, log: [{ at: now, text: opts.reprocess ? i18nT('重新转写（用当前的转写模型）') : opts.retry ? i18nT('重新开始处理') : i18nT('开始处理') }] };
  m.reviewStartedAt = undefined;
  m.minutesStale = undefined;
  m.speakers = [];
  m.segments = [];
  m.topics = [];
  m.decisions = [];
  m.summaryLines = [];
  m.confirmations = [];
}

/** 重转前的纪要快照（深拷贝，之后改 m 不影响它） */
function backupOf(m: MmMeeting): MmMeetingBackup {
  return structuredClone({
    status: m.status, speakers: m.speakers, segments: m.segments, topics: m.topics, decisions: m.decisions, summaryLines: m.summaryLines,
    confirmations: m.confirmations, attendeeIds: m.attendeeIds, reviewStartedAt: m.reviewStartedAt, durationSec: m.durationSec,
    voiceprintThreshold: m.voiceprintThreshold, labelSeq: m.labelSeq, minutesStale: m.minutesStale,
  });
}

/** 把重转前的结果放回去；试听片段可能已被这次重转覆盖，路径清掉、要听时重新截 */
function restoreBackup(m: MmMeeting, b: MmMeetingBackup): void {
  m.status = b.status;
  m.speakers = (b.speakers || []).map((x) => ({ ...x, clipPath: undefined }));
  m.segments = b.segments || [];
  m.topics = b.topics || [];
  m.decisions = b.decisions || [];
  m.summaryLines = b.summaryLines || [];
  m.confirmations = b.confirmations || [];
  m.attendeeIds = b.attendeeIds || m.attendeeIds;
  m.reviewStartedAt = b.reviewStartedAt;
  m.durationSec = b.durationSec;
  m.voiceprintThreshold = b.voiceprintThreshold;
  m.labelSeq = b.labelSeq;
  m.minutesStale = b.minutesStale;
}

/**
 * 处理失败（或被取消 / 被应用退出打断）：
 *   - 是重新转写、存过重转前的结果 → 原样恢复，记下失败原因（不让一次失败的重转毁掉已有纪要）；
 *   - 否则 → 处理失败，等主持人重试 / 换文件。
 */
export function failProcessing(m: MmMeeting, error: string, now: number, detail?: string, opts: { cancelled?: boolean } = {}): void {
  if (m.status !== 'processing') return;
  const p = m.process || { stage: 'extract', progress: 0, log: [] };
  const entries = [{ at: now, text: error }];
  const extra = typeof detail === 'string' ? detail.trim() : '';
  if (extra && extra !== error.trim()) {
    entries.push({ at: now, text: i18nT('诊断详情：{p0}', { p0: extra.slice(0, 800) }) });
  }
  const b = m.reprocessBackup;
  delete m.reprocessBackup;
  const flags = { queued: undefined, ...(opts.cancelled ? { cancelled: true } : {}) };
  if (b) {
    restoreBackup(m, b);
    entries.push({ at: now, text: i18nT('重新转写没有完成，已恢复成重转前的结果') });
    m.process = { ...p, ...flags, error, finishedAt: now, restoredAt: now, log: [...(p.log || []), ...entries].slice(-200) };
    return;
  }
  m.status = 'failed';
  m.process = { ...p, ...flags, error, finishedAt: now, log: [...(p.log || []), ...entries].slice(-200) };
}

/** 主持人取消正在跑（或排队）的处理：重转的恢复原结果，第一次处理的标「处理失败（已取消）」可重试 / 换文件 */
export function cancelProcessing(m: MmMeeting, actor: string, now: number): void {
  assertHost(m, actor, i18nT('取消处理'));
  if (m.status !== 'processing') fail(i18nT('会议当前不在处理中'));
  failProcessing(m, i18nT('已取消处理'), now, undefined, { cancelled: true });
}

export interface PipelineOutput {
  segments: MmSegment[];
  speakers: MmSpeakerSlot[];
  topics: MmTopic[];
  decisions: MmDecision[];
  summaryLines: string[];
  durationSec?: number;
  audioTimeline?: Array<{ fileId: string; offsetSec: number; durationSec: number }>;
  /** 文字记录开头写明的会议开始时间（毫秒） */
  meetingTime?: number;
}

/** 本场会议的发言人：识别 / 指认到的员工（去重，按首次出现排序）；外部人员、杂音不算 */
export function speakerPersonIds(m: MmMeeting): string[] {
  const out: string[] = [];
  for (const s of m.speakers) if (s.personId && !s.kind && !out.includes(s.personId)) out.push(s.personId);
  return out;
}

/** 发言人认定了：是员工，或主持人标成了外部人员 / 无效杂音（这两种不用确认、不挡流程） */
export function isSlotResolved(s: MmSpeakerSlot): boolean {
  return !!s.personId || s.kind === 'external' || s.kind === 'ignored';
}

/** 外部人员称呼：去首尾空白、合并空格，1~40 个字 */
export function normalizeExternalName(raw: unknown): string {
  const v = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (!v) fail(i18nT('请填写外部人员的称呼，例如「客户 王总」'));
  if (Array.from(v).length > 40) fail(i18nT('称呼最多 40 个字'));
  return v;
}

/**
 * 新开一个发言人标签：编号取这场会议出现过的最大编号 + 1（包括已经没有发言、被收掉的标签，
 * 以及段落上记的识别时标签）—— 不重用旧编号，免得试听片段、「识别时是 S3」这类记录串到别人身上。
 */
export function nextSpeakerLabel(m: MmMeeting): string {
  let max = m.labelSeq ?? 0;
  const see = (l?: string): void => { const x = /^S(\d+)$/.exec(l || ''); if (x) max = Math.max(max, Number(x[1])); };
  for (const s of m.speakers) see(s.label);
  for (const g of m.segments) { see(g.speakerLabel); see(g.originalSpeakerLabel); }
  max += 1;
  m.labelSeq = max;
  return `S${max}`;
}

function maxLabelNo(m: MmMeeting): number {
  let max = m.labelSeq ?? 0;
  for (const s of m.speakers) { const x = /^S(\d+)$/.exec(s.label); if (x) max = Math.max(max, Number(x[1])); }
  return max;
}

/** 主持人改过这些人的发言（改发言人 / 改文字）：他们的确认版本加 1，已打开的页面再确认会被拦下要求刷新 */
function bumpRev(m: MmMeeting, personIds: Array<string | undefined>): void {
  for (const c of m.confirmations) {
    if (!personIds.includes(c.personId)) continue;
    c.rev = Math.max(c.rev ?? 0, m.confirmRevSeq ?? 0) + 1;
    m.confirmRevSeq = c.rev;
  }
}

/** 某个发言人标签现在归谁：员工 id / 外部人员称呼 / 杂音 */
export interface SlotWho { personId?: string; externalName?: string; ignored?: boolean }
export function slotWho(s: MmSpeakerSlot | undefined): SlotWho {
  if (!s) return {};
  if (s.kind === 'ignored') return { ignored: true };
  if (s.kind === 'external') return { externalName: s.externalName || s.label };
  return s.personId ? { personId: s.personId } : {};
}

/** 发言人改动的结果：要通知确认的人；这次失去了全部发言的员工（声纹样本要删、纪要里的名字可以换）；改之前 / 之后是谁 */
export interface SpeakerChange {
  pending: string[];
  lost: string[];
  from: SlotWho;
  to: SlotWho;
}

/** 某人在本场会议里的发言人标签 */
export function labelsOf(m: MmMeeting, personId: string): string[] {
  return m.speakers.filter((s) => s.personId === personId).map((s) => s.label);
}

/**
 * 按当前的发言人指认重建确认表：标签没变的人保留原状态；新出现或标签变了的人回到未确认。
 * 返回新进入「未确认」的人。
 */
/**
 * 主持人改发言人时，确认表怎么跟着变（2026-12-05 按用户定的规则）：
 *   - 还没确认的人：名下发言变了也不另外通知（规则 1：确认之前主持人随便改，不打扰别人）；
 *   - 已经确认的人：只是被改走一部分发言（不是这次的新归属人）→ 确认保留；
 *     是这次的新归属人 → 主持人选：reconfirm = true 回到未确认并通知，false 保留确认（规则 2）；
 *   - 新加进来的人：reconfirm = false 记成「主持人代确认」，否则进入未确认。
 * 不传 opts（重新转写等）：照旧——名下发言变了的人全部回到未确认。返回这次要通知「请确认」的人。
 */
export interface SpeakerEditOpts { owner?: string; reconfirm: boolean; actor: string; now: number }
function syncConfirmations(m: MmMeeting, before: Map<string, string>, o?: SpeakerEditOpts): string[] {
  const persons = speakerPersonIds(m);
  const pending: string[] = [];
  const next = persons.map((pid): MmMeeting['confirmations'][number] => {
    const prev = m.confirmations.find((c) => c.personId === pid);
    const same = prev && before.get(pid) === labelsOf(m, pid).sort().join('|');
    if (prev && same) return prev;
    if (o) {
      if (prev && prev.status === 'pending') return prev;
      if (prev && prev.status === 'confirmed' && (pid !== o.owner || !o.reconfirm)) return prev;
      if (!prev && pid === o.owner && !o.reconfirm) {
        return { personId: pid, status: 'confirmed', confirmedAt: o.now, proxy: { by: o.actor, at: o.now, mode: 'confirm', note: i18nT('主持人改定发言人，不需要本人确认') } };
      }
    }
    pending.push(pid);
    return { personId: pid, status: 'pending' as const, ...(prev?.rev ? { rev: prev.rev } : {}) };
  });
  m.confirmations = next;
  return pending;
}

function labelSnapshot(m: MmMeeting): Map<string, string> {
  const map = new Map<string, string>();
  for (const pid of speakerPersonIds(m)) map.set(pid, labelsOf(m, pid).sort().join('|'));
  return map;
}

/** 记下「发出发言待确认」的时间（超时催办从这里起算） */
function stampRequested(m: MmMeeting, personIds: string[], now: number): void {
  for (const c of m.confirmations) if (personIds.includes(c.personId) && c.status === 'pending') c.requestedAt = now;
}

const pendingIds = (m: MmMeeting): string[] => m.confirmations.filter((c) => c.status === 'pending').map((c) => c.personId);

/** 有没认定的发言人 → 待指认；否则有发言人 → 待确认；一个员工发言人都没有（全是外部人员 / 杂音）→ 直接待终审 */
function settleAfterSpeakers(m: MmMeeting, now: number): void {
  if (m.speakers.some((s) => !isSlotResolved(s))) { m.status = 'pending_assign'; return; }
  if (m.confirmations.length && m.confirmations.some((c) => c.status === 'pending')) { m.status = 'pending_confirm'; return; }
  m.status = 'pending_review';
  m.reviewStartedAt = now;
}

/**
 * 流水线跑完：写入结果，进入待指认 / 待确认（/ 待终审）。
 * 返回进入「未确认」的发言人（要通知他们确认）。
 */
export function applyPipelineResult(m: MmMeeting, r: PipelineOutput, now: number, opts: { threshold?: number } = {}): { pending: string[] } {
  if (m.status !== 'processing') fail(i18nT('会议已不在处理中，结果作废'));
  // 重转成功：重转前的结果不要了；编号从这次结果和以前用过的最大编号往后排
  const prevSeq = m.reprocessBackup ? Math.max(m.labelSeq ?? 0, maxLabelNo({ ...m, speakers: m.reprocessBackup.speakers || [] })) : (m.labelSeq ?? 0);
  // 删备份之前记下：这是不是一次重转、以前发过的确认版本号最大是多少（下面给新确认编号要用）
  const wasReprocess = !!m.reprocessBackup;
  const prevRevMax = Math.max(m.confirmRevSeq ?? 0, ...((m.reprocessBackup?.confirmations as Array<{ rev?: number }> | undefined) || []).map((c) => Number(c?.rev) || 0));
  delete m.reprocessBackup;
  m.minutesStale = undefined;
  // 新纪要是 AI 重新生成的：手改标记清掉（开始处理时不清 —— 重转失败恢复旧结果时标记还在）
  m.minutesHandEdited = undefined;
  if (typeof opts.threshold === 'number') m.voiceprintThreshold = opts.threshold;
  m.segments = Array.isArray(r.segments) ? r.segments : [];
  // 只保留真有发言的标签
  const used = new Set(m.segments.map((s) => s.speakerLabel));
  m.speakers = (Array.isArray(r.speakers) ? r.speakers : []).filter((s) => used.has(s.label));
  for (const label of used) if (!m.speakers.some((s) => s.label === label)) m.speakers.push({ label });
  m.topics = Array.isArray(r.topics) ? r.topics : [];
  m.decisions = Array.isArray(r.decisions) ? r.decisions : [];
  m.summaryLines = Array.isArray(r.summaryLines) ? r.summaryLines.map(String).slice(0, 3) : [];
  if (typeof r.durationSec === 'number') m.durationSec = r.durationSec;
  // 文字记录写明了会议时间，而会议时间还是建会议时默认的创建时刻（前后 1 小时内）：改用记录里的（B-105）
  if (typeof r.meetingTime === 'number' && r.meetingTime > 0 && Math.abs(m.time - m.createdAt) <= 3600_000) m.time = r.meetingTime;
  // 录音会议记下每份文件在时间轴上的位置（按发言导出用）；文字记录会议没有
  if (Array.isArray(r.audioTimeline) && r.audioTimeline.length) m.audioTimeline = r.audioTimeline.map((x) => ({ fileId: String(x.fileId), offsetSec: Number(x.offsetSec) || 0, durationSec: Number(x.durationSec) || 0 }));
  else delete m.audioTimeline;
  m.labelSeq = Math.max(prevSeq, maxLabelNo(m));
  const p = m.process || { stage: 'done' as const, progress: 100, log: [] };
  m.process = { ...p, stage: 'done', progress: 100, finishedAt: now, error: undefined, queued: undefined, restoredAt: undefined, cancelled: undefined, log: [...(p.log || []), { at: now, text: i18nT('处理完成') }].slice(-200) };
  // 识别到的发言人自动算参会人
  for (const pid of speakerPersonIds(m)) if (!m.attendeeIds.includes(pid)) m.attendeeIds.push(pid);
  m.confirmations = [];
  syncConfirmations(m, new Map());
  // 新结果的确认版本号比以前发过的都大：转写前打开、还没刷新的确认页（带着旧版本号）确认不了没看过的新内容
  // （以前重转后版本号回到 0，和旧页面一样，旧页面点「确认」也能过 —— 2026-12-01 独立审查）
  if (prevRevMax > 0 || wasReprocess) {
    const gen = prevRevMax + 1;
    for (const c of m.confirmations) c.rev = gen;
    m.confirmRevSeq = gen;
  }
  settleAfterSpeakers(m, now);
  if ((m.status as MmMeetingStatus) !== 'pending_confirm') return { pending: [] };
  const pending = pendingIds(m);
  stampRequested(m, pending, now);
  return { pending };
}

/** 定稿前主持人都能改发言人：待指认、待确认、终审（声纹认错了在这几步都要能更正） */
const SPEAKER_EDIT_STATUSES: MmMeetingStatus[] = ['pending_assign', 'pending_confirm', 'pending_review'];

/** 改完发言人后：重排确认表、推进状态。返回要通知确认的人；终审中改了没影响任何人就留在终审（不重置终审开始时间） */
function afterSpeakerChange(m: MmMeeting, before: Map<string, string>, prevStatus: MmMeetingStatus, now: number, o: SpeakerEditOpts, extraPending: string[] = []): { pending: string[] } {
  const prevReviewAt = m.reviewStartedAt;
  const newly = syncConfirmations(m, before, o);
  // 新归属人名下标签没变（段挪进他已有的组）：已确认且主持人要他重新确认 → 回到未确认
  if (o.owner && o.reconfirm) {
    const c = m.confirmations.find((x) => x.personId === o.owner);
    if (c && c.status === 'confirmed') {
      c.status = 'pending';
      c.confirmedAt = undefined;
      c.returnedAt = undefined;
      c.returnNote = undefined;
      c.remindedAt = undefined;
      delete c.proxy;
      if (!newly.includes(o.owner)) newly.push(o.owner);
    }
  }
  for (const pid of extraPending) {
    const c = m.confirmations.find((x) => x.personId === pid);
    if (c && c.status !== 'pending') {
      c.status = 'pending';
      c.confirmedAt = undefined;
      c.returnedAt = undefined;
      c.returnNote = undefined;
      c.remindedAt = undefined;
      delete c.proxy;
    }
    if (c && !newly.includes(pid)) newly.push(pid);
  }
  settleAfterSpeakers(m, now);
  if (prevStatus === 'pending_review' && m.status === 'pending_review') m.reviewStartedAt = prevReviewAt;
  else if (m.status !== 'pending_review') m.reviewStartedAt = undefined;
  if (m.status !== 'pending_confirm') return { pending: [] };
  // 刚指认完（待指认 → 待确认）：全体未确认的人这时才收到通知；确认中 / 终审中改：只通知受影响的人
  const pending = prevStatus === 'pending_assign' ? pendingIds(m) : newly;
  stampRequested(m, pending, now);
  return { pending };
}

/** 改动前每个员工有几段发言（改完后变成 0 的 = 这次失去了全部发言） */
function segCountByPerson(m: MmMeeting): Map<string, number> {
  const owner = new Map(m.speakers.filter((s) => s.personId && !s.kind).map((s) => [s.label, s.personId!] as const));
  const out = new Map<string, number>();
  for (const g of m.segments) { const pid = owner.get(g.speakerLabel); if (pid) out.set(pid, (out.get(pid) || 0) + 1); }
  return out;
}

function lostPersons(before: Map<string, number>, m: MmMeeting): string[] {
  const after = segCountByPerson(m);
  return [...before.keys()].filter((pid) => !after.get(pid));
}

/** 整组换人后：组里被原来的人标「不是我」的段已经不算他的了，标记作废 */
function clearDisputesOf(m: MmMeeting, label: string): void {
  for (const g of m.segments) if (g.speakerLabel === label && g.disputed) delete g.disputed;
}

/** 发言人换了（A → B / 外部 / 杂音）：纪要里流水线按发言人写进去的称呼可能还是 A，标「需要重新整理」 */
function markStale(m: MmMeeting, from: SlotWho, actor: string, now: number): void {
  if (from.personId || from.externalName || from.ignored) m.minutesStale = { at: now, by: actor };
}

/** 主持人指认 / 更正发言人（整组）；全部指认完自动进入待确认。返回新进入「未确认」的人 */
/** reconfirm：新归属人已经确认过（或会议在终审、他是新加的）时，要不要他重新确认；不传 = 要（主持人自己除外） */
export function assignSpeaker(m: MmMeeting, actor: string, label: string, personId: string, now: number, reconfirm?: boolean): SpeakerChange {
  assertHost(m, actor, i18nT('指认发言人'));
  assertMeetingStatus(m, SPEAKER_EDIT_STATUSES, i18nT('指认发言人'), true);
  const slot = m.speakers.find((s) => s.label === label);
  if (!slot) fail(i18nT('没有找到发言人「{p0}」', { p0: label }));
  const from = slotWho(slot);
  if (slot.personId === personId && !slot.kind) return { pending: [], lost: [], from, to: from };
  const prevStatus = m.status;
  const before = labelSnapshot(m);
  const counts = segCountByPerson(m);
  slot.personId = personId;
  slot.matchedBy = 'manual';
  slot.score = undefined;
  delete slot.kind;
  delete slot.externalName;
  delete slot.markedBy;
  delete slot.markedAt;
  clearDisputesOf(m, label);
  if (!m.attendeeIds.includes(personId)) m.attendeeIds.push(personId);
  const out = afterSpeakerChange(m, before, prevStatus, now, { owner: personId, reconfirm: reconfirm ?? personId !== actor, actor, now });
  bumpRev(m, [from.personId, personId]);
  markStale(m, from, actor, now);
  return { ...out, lost: lostPersons(counts, m), from, to: { personId } };
}

/**
 * 主持人把一位发言人整组标成「外部人员」（客户 / 嘉宾，填称呼）或「无效 / 杂音」。
 * 不用确认、不挡流程、不拿来学声纹；原来认成的员工失去这组发言（不用再确认这组）。
 */
export function markSpeaker(m: MmMeeting, actor: string, label: string, target: { external?: string; ignored?: boolean }, now: number): SpeakerChange {
  assertHost(m, actor, i18nT('标记发言人'));
  assertMeetingStatus(m, SPEAKER_EDIT_STATUSES, i18nT('标记发言人'), true);
  const slot = m.speakers.find((s) => s.label === label);
  if (!slot) fail(i18nT('没有找到发言人「{p0}」', { p0: label }));
  const name = target.ignored ? '' : normalizeExternalName(target.external);
  const from = slotWho(slot);
  if (target.ignored ? slot.kind === 'ignored' : slot.kind === 'external' && slot.externalName === name) return { pending: [], lost: [], from, to: from };
  const prevStatus = m.status;
  const before = labelSnapshot(m);
  const counts = segCountByPerson(m);
  delete slot.personId;
  slot.matchedBy = 'manual';
  slot.score = undefined;
  slot.kind = target.ignored ? 'ignored' : 'external';
  if (target.ignored) delete slot.externalName; else slot.externalName = name;
  slot.markedBy = actor;
  slot.markedAt = now;
  clearDisputesOf(m, label);
  const out = afterSpeakerChange(m, before, prevStatus, now, { reconfirm: false, actor, now });
  bumpRev(m, [from.personId]);
  markStale(m, from, actor, now);
  return { ...out, lost: lostPersons(counts, m), from, to: target.ignored ? { ignored: true } : { externalName: name } };
}

/**
 * 主持人把某一段发言改给另一位发言人（需求第九章：识别错了逐段改）。
 * 目标是已有的发言人标签、某位员工（本场还没有他的标签就新开一个，编号不重用）、外部人员（按称呼合并）或无效 / 杂音。
 * 这段原来的发言人不用重新确认；新的员工发言人要重新确认（多了一段话算在他名下）。
 */
export function moveSegment(
  m: MmMeeting, actor: string, segmentId: string,
  target: { label?: string; personId?: string; external?: string; ignored?: boolean }, now: number, reconfirm?: boolean,
): SpeakerChange {
  assertHost(m, actor, i18nT('修改这段的发言人'));
  assertMeetingStatus(m, SPEAKER_EDIT_STATUSES, i18nT('修改这段的发言人'), true);
  const seg = m.segments.find((s) => s.id === segmentId);
  if (!seg) fail(i18nT('没有找到这段发言'));
  const prevSlot0 = m.speakers.find((s) => s.label === seg.speakerLabel);
  const from = slotWho(prevSlot0);
  let slot = target.label ? m.speakers.find((s) => s.label === target.label) : undefined;
  if (target.label && !slot) fail(i18nT('没有找到发言人「{p0}」', { p0: target.label }));
  if (!slot && target.ignored) {
    slot = m.speakers.find((s) => s.kind === 'ignored');
    if (!slot) { slot = { label: nextSpeakerLabel(m), kind: 'ignored', matchedBy: 'manual', markedBy: actor, markedAt: now }; m.speakers.push(slot); }
  } else if (!slot && target.external !== undefined) {
    const name = normalizeExternalName(target.external);
    const key = name.toLowerCase();
    slot = m.speakers.find((s) => s.kind === 'external' && String(s.externalName || '').toLowerCase() === key);
    if (!slot) { slot = { label: nextSpeakerLabel(m), kind: 'external', externalName: name, matchedBy: 'manual', markedBy: actor, markedAt: now }; m.speakers.push(slot); }
  } else if (!slot && target.personId) {
    slot = m.speakers.find((s) => s.personId === target.personId && !s.kind);
    if (!slot) {
      slot = { label: nextSpeakerLabel(m), personId: target.personId, matchedBy: 'manual' };
      m.speakers.push(slot);
    }
  }
  if (!slot) fail(i18nT('请选择这段的发言人'));
  if (seg.speakerLabel === slot.label) return { pending: [], lost: [], from, to: from };
  const prevStatus = m.status;
  const before = labelSnapshot(m);
  const counts = segCountByPerson(m);
  const prevLabel = seg.speakerLabel;
  if (seg.originalSpeakerLabel === undefined) seg.originalSpeakerLabel = seg.speakerLabel;
  seg.speakerLabel = slot.label;
  seg.editedBy = actor;
  seg.editedAt = now;
  delete seg.disputed;
  // 两边的试听片段都变了：清掉，要听时重新截
  const prevSlot = m.speakers.find((s) => s.label === prevLabel);
  if (prevSlot) prevSlot.clipPath = undefined;
  slot.clipPath = undefined;
  // 没有发言了的标签不再列为发言人（编号记在 labelSeq 里，不会再被重用）
  m.labelSeq = Math.max(m.labelSeq ?? 0, maxLabelNo(m));
  const used = new Set(m.segments.map((s) => s.speakerLabel));
  m.speakers = m.speakers.filter((s) => used.has(s.label));
  if (slot.personId && !m.attendeeIds.includes(slot.personId)) m.attendeeIds.push(slot.personId);
  const owner = slot.personId && !slot.kind ? slot.personId : undefined;
  const out = afterSpeakerChange(m, before, prevStatus, now, { owner, reconfirm: owner ? reconfirm ?? owner !== actor : false, actor, now });
  bumpRev(m, [from.personId, slot.personId]);
  m.minutesStale = { at: now, by: actor };
  return { ...out, lost: lostPersons(counts, m), from, to: slotWho(slot) };
}

/**
 * 纪要初稿里的「S3」这类识别编号换成指认后的人名（决议、摘要、议题标题）。
 * 整理时没认出的人以编号出现在模型看到的文字稿里，模型写决议时会照抄「S3 负责…」。
 * 只换 S+数字 形式的标签（文字记录里的昵称原样保留）。返回有没有改动。
 */
export function replaceSpeakerLabels(m: MmMeeting, nameOf: (personId: string) => string | undefined): boolean {
  const pairs = m.speakers
    .filter((s) => /^S\d+$/.test(s.label) && (s.personId || s.kind === 'external'))
    .map((s) => ({ re: new RegExp(`(?<![A-Za-z0-9])${s.label}(?![0-9])`, 'g'), name: s.kind === 'external' ? (s.externalName || '') : (nameOf(s.personId!) || '') }))
    .filter((x) => x.name);
  if (!pairs.length) return false;
  let changed = false;
  const fix = (t: string): string => {
    let out = t;
    for (const p of pairs) out = out.replace(p.re, p.name);
    if (out !== t) changed = true;
    return out;
  };
  for (const d of m.decisions) d.text = fix(d.text);
  m.summaryLines = m.summaryLines.map(fix);
  for (const tp of m.topics) tp.title = fix(tp.title);
  return changed;
}

const escRe = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * 发言人改了（A → B）之后，把纪要（议题标题、决议、摘要）里流水线按发言人写进去的「A」换成「B」。
 * 整理时模型看到的文字稿每段前面写着发言人名字，会照抄进「A 负责…」；人改了名字也得跟着改。只在稳妥时换：
 *   - 发言原文里没人说过 A（说过的话，纪要里的 A 可能是会上点名，不能乱换）；
 *   - A 不是别的称呼的一部分（「林晓」不动「林晓明」里的；英文名按整词）。
 * 返回有没有改动。换不了的由调用方标「需要重新整理」。
 */
export function renameInMinutes(m: MmMeeting, oldName: string, newName: string, otherNames: string[] = []): boolean {
  const a = String(oldName || '').trim();
  const b = String(newName || '').trim();
  if (!a || !b || a === b) return false;
  // 主持人亲手写过的纪要里，「A」可能是他写的任务负责人而不是照抄的发言人 —— 不替他改，只标「需要重新整理」（2026-12-01 独立审查）
  if (m.minutesHandEdited) return false;
  const spoken = m.segments.some((g) => g.text.includes(a) || (g.originalText || '').includes(a));
  if (spoken) return false;
  if (otherNames.some((n) => n && n !== a && n.includes(a))) return false;
  // 拉丁字母的名字按整词换（John 不动 Johnny）；中文名直接按字换
  const latin = /^[A-Za-z]/.test(a) || /[A-Za-z]$/.test(a);
  const re = latin ? new RegExp(`(?<![A-Za-z0-9])${escRe(a)}(?![A-Za-z0-9])`, 'g') : new RegExp(escRe(a), 'g');
  let changed = false;
  const fix = (t: string): string => { const out = t.replace(re, b); if (out !== t) changed = true; return out; };
  for (const d of m.decisions) d.text = fix(d.text);
  m.summaryLines = m.summaryLines.map(fix);
  for (const tp of m.topics) tp.title = fix(tp.title);
  return changed;
}

/** 纪要（议题标题、决议、摘要）里还写不写着某个称呼（判断改发言人后纪要要不要重新整理用） */
export function minutesMention(m: MmMeeting, name: string): boolean {
  const a = String(name || '').trim();
  if (!a) return false;
  const latin = /^[A-Za-z]/.test(a) || /[A-Za-z]$/.test(a);
  const re = latin ? new RegExp(`(?<![A-Za-z0-9])${escRe(a)}(?![A-Za-z0-9])`) : new RegExp(escRe(a));
  return m.decisions.some((d) => re.test(d.text)) || m.summaryLines.some((t) => re.test(t)) || m.topics.some((t) => re.test(t.title));
}

/** 主持人定稿前改决议事项 / 3 行摘要（AI 初稿只是草稿；决议会拆成任务、摘要进纪要卡片） */
/** 一场会议最多几个议题、议题标题多长（2.3.0 用一句话改议题） */
export const MAX_TOPICS = 30;
export const MAX_TOPIC_TITLE = 60;

/**
 * 议题重排（2.3.0）：按给的标题和段落排出完整的议题列表 ——
 * 只认这场会议里有的段，一段只归第一个认领它的议题；没有段的议题丢掉；
 * 原来在议题里、这次没被分到的段接到时间上前一个议题（开头的接到第一个），不会因为改议题丢发言；
 * 议题按第一段的时间排，编号 tp_1、tp_2…（和 AI 整理出来的一致）。
 */
export function arrangeTopics(
  input: Array<{ title: string; segmentIds: string[] }>,
  segments: Array<{ id: string }>,
  owned: Iterable<string>,
): MmTopic[] {
  const order = segments.map((g) => g.id);
  const pos = new Map(order.map((id, i) => [id, i]));
  const seen = new Set<string>();
  const topics: Array<{ title: string; segmentIds: string[] }> = [];
  for (const t of input) {
    // 没标题的议题不认领段落：它的段当「没分到」接到前一个议题（预览和保存一个结果）
    const title = t.title.trim();
    if (!title) continue;
    // 一段只归一个议题，同一个议题里重复列的也只算一次（逐个认领，不是先过滤再登记）
    const ids: string[] = [];
    for (const id of t.segmentIds) {
      if (!pos.has(id) || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
    }
    if (ids.length) topics.push({ title, segmentIds: ids });
  }
  if (!topics.length) return [];
  const owner = new Map<string, number>();
  topics.forEach((t, k) => t.segmentIds.forEach((id) => owner.set(id, k)));
  const leftovers = new Set([...owned].filter((id) => pos.has(id) && !seen.has(id)));
  if (leftovers.size) {
    const firstOwned = order.find((id) => owner.has(id));
    const firstTopic = firstOwned !== undefined ? owner.get(firstOwned)! : 0;
    let prev = -1;
    for (const id of order) {
      const k = owner.get(id);
      if (k !== undefined) { prev = k; continue; }
      if (!leftovers.has(id)) continue;
      const target = prev >= 0 ? prev : firstTopic;
      topics[target]!.segmentIds.push(id);
      owner.set(id, target);
    }
  }
  for (const t of topics) t.segmentIds.sort((a, b) => pos.get(a)! - pos.get(b)!);
  topics.sort((a, b) => pos.get(a.segmentIds[0]!)! - pos.get(b.segmentIds[0]!)!);
  return topics.map((t, k) => ({ id: `tp_${k + 1}`, title: t.title, segmentIds: t.segmentIds }));
}

/** 改纪要（决议 / 摘要 / 议题）的权限：主持人；定稿前要在能改发言人的环节，定稿后可以修正 */
export function assertMinutesEditable(m: MmMeeting, actor: string, what: string): void {
  assertHost(m, actor, what);
  if (!FINALIZED_STATUSES.includes(m.status)) assertMeetingStatus(m, SPEAKER_EDIT_STATUSES, what, true);
}

export function saveMinutesDraft(
  m: MmMeeting, actor: string,
  input: { decisions?: Array<{ id?: string; text?: string }>; summaryLines?: string[]; topics?: Array<{ title?: string; segmentIds?: string[] }> },
  newIdFn: () => string,
): void {
  // 定稿后主持人也能修正决议和摘要的文字（已拆出的任务不跟着变）
  assertMinutesEditable(m, actor, i18nT('修改决议和摘要'));
  if (Array.isArray(input.decisions)) {
    if (input.decisions.length > 50) fail(i18nT('决议事项最多 50 条'));
    const next: MmMeeting['decisions'] = [];
    for (const d of input.decisions) {
      const text = String(d?.text ?? '').trim();
      if (!text) continue;
      if (text.length > 500) fail(i18nT('一条决议不能超过 500 字'));
      const prev = d?.id ? m.decisions.find((x) => x.id === d.id) : undefined;
      next.push(prev ? { ...prev, text } : { id: newIdFn(), text, segmentIds: [] });
    }
    m.decisions = next;
  }
  if (Array.isArray(input.summaryLines)) {
    const lines = input.summaryLines.map((x) => String(x ?? '').trim()).filter(Boolean);
    if (lines.length > 3) fail(i18nT('摘要最多 3 行'));
    if (lines.some((l) => l.length > 200)) fail(i18nT('一行摘要不能超过 200 字'));
    m.summaryLines = lines;
  }
  // 议题（2.3.0）：整份替换；原来在议题里的段不会因为改议题丢掉（接到前一个议题）
  if (Array.isArray(input.topics)) {
    if (input.topics.length > MAX_TOPICS) fail(i18nT('议题最多 {n} 个', { n: MAX_TOPICS }));
    const list = input.topics.map((t) => ({
      title: String(t?.title ?? '').trim(),
      segmentIds: Array.isArray(t?.segmentIds) ? t.segmentIds.map(String) : [],
    }));
    if (list.some((t) => !t.title)) fail(i18nT('议题标题不能为空'));
    if (list.some((t) => t.title.length > MAX_TOPIC_TITLE)) fail(i18nT('议题标题不能超过 {n} 个字', { n: MAX_TOPIC_TITLE }));
    // 段号要是这场会议现在有的、且只出现一次：对不上多半是纪要在这期间变了（重新转写 / 拆段），不悄悄丢段，让人重来
    const known = new Set(m.segments.map((g) => g.id));
    const used = new Set<string>();
    for (const t of list) {
      for (const id of t.segmentIds) {
        if (!known.has(id)) fail(i18nT('议题里有这场会议没有的段落，纪要可能刚被改过，请刷新后重新改'));
        if (used.has(id)) fail(i18nT('同一段只能归一个议题'));
        used.add(id);
      }
    }
    const owned = m.topics.flatMap((t) => t.segmentIds);
    const next = arrangeTopics(list, m.segments, owned);
    if (!next.length && owned.length) fail(i18nT('至少保留一个议题'));
    m.topics = next;
    const topicOf = new Map(next.flatMap((t) => t.segmentIds.map((id) => [id, t.id] as const)));
    for (const g of m.segments) g.topicId = topicOf.get(g.id);
  }
  // 主持人亲手核对改过了：「需要重新整理」的提示收掉；之后改发言人不再自动替换纪要里的人名
  m.minutesStale = undefined;
  m.minutesHandEdited = true;
}

/** 定稿前能不能重新整理 / 改决议摘要（给服务层在等模型回来后复查） */
export function assertMinutesDraftEditable(m: MmMeeting, actor: string, what: string): void {
  assertHost(m, actor, what);
  assertMeetingStatus(m, SPEAKER_EDIT_STATUSES, what, true);
}

/** 发言人改本人发言（待确认、本人未确认时）；终审时主持人可改任意段 */
/**
 * 改一段的文字。reconfirm（2026-12-05 规则 2）：主持人改了「已确认的人」的发言时，要不要他重新确认 ——
 * true：他回到未确认（终审中的会议退回待确认），返回他的 id 供调用方通知；不传 / false：确认保留。
 */
export function editSegment(m: MmMeeting, actor: string, segmentId: string, text: string, now: number, reconfirm?: boolean): { reconfirm?: string } {
  const seg = m.segments.find((s) => s.id === segmentId);
  if (!seg) fail(i18nT('没有找到这段发言'));
  const value = String(text ?? '').trim();
  if (!value) fail(i18nT('发言内容不能为空'));
  if (value.length > 10_000) fail(i18nT('这段发言太长了'));
  if (m.status === 'pending_review') {
    assertHost(m, actor, i18nT('在终审时修改发言'));
  } else if (FINALIZED_STATUSES.includes(m.status)) {
    // 定稿后发现错字：主持人还能修正文字（项目归档后不行，调用方已拦）；改发言人不行（会打乱已确认的人）
    assertHost(m, actor, i18nT('修改已定稿纪要'));
  } else if (m.status === 'pending_confirm') {
    // 待确认：主持人可改任意段的文字（补全转写漏的、改错字）；发言人可补全 / 改本人的段，确认过也还能改（会议还没进终审）。
    // 改过的段保留原文（originalText）并记谁改的，纪要里显示「已修改」
    if (m.hostId !== actor) {
      const owner = m.speakers.find((s) => s.label === seg.speakerLabel)?.personId;
      if (owner !== actor) fail(i18nT('只能修改本人的发言'));
    }
  } else if (m.status === 'pending_assign') {
    // 待指认（还没人确认）：主持人随便改（规则 1）
    assertHost(m, actor, i18nT('修改发言'));
  } else {
    assertMeetingStatus(m, ['pending_confirm', 'pending_review'], i18nT('修改发言'), true);
  }
  const owner = m.speakers.find((s) => s.label === seg.speakerLabel && !s.kind)?.personId;
  const changed = seg.text !== value;
  if (owner && owner !== actor && changed) bumpRev(m, [owner]);
  if (seg.originalText === undefined && changed) seg.originalText = seg.text;
  else if (seg.originalText === value) seg.originalText = undefined;
  seg.text = value;
  seg.editedBy = actor;
  seg.editedAt = now;
  // 主持人改了已确认的人的发言、并选了要他重新确认（只在待确认 / 终审；定稿后改错字不牵动确认）
  if (reconfirm === true && changed && owner && owner !== actor && (m.status === 'pending_confirm' || m.status === 'pending_review')) {
    const c = m.confirmations.find((x) => x.personId === owner);
    if (c && c.status === 'confirmed') {
      c.status = 'pending';
      c.confirmedAt = undefined;
      c.returnedAt = undefined;
      c.returnNote = undefined;
      c.remindedAt = undefined;
      delete c.proxy;
      c.requestedAt = now;
      if (m.status === 'pending_review') { m.status = 'pending_confirm'; m.reviewStartedAt = undefined; }
      return { reconfirm: owner };
    }
  }
  return {};
}

/** 某段现在归谁（员工 id；外部人员 / 杂音 / 没认出为空） */
function segOwner(m: MmMeeting, seg: MmSegment): string | undefined {
  const s = m.speakers.find((x) => x.label === seg.speakerLabel);
  return s && !s.kind ? s.personId : undefined;
}

/** 还没处理的「这段不是我」 */
export function disputedSegments(m: MmMeeting): MmSegment[] {
  return m.segments.filter((g) => !!g.disputed);
}

/**
 * 发言人说「这段不是我」（待确认时）：这段退回主持人（改发言人或确认就是他），
 * 在那之前不算进他的确认、不拿来学他的声纹。同一个人再点一次 = 撤回。
 */
export function disputeSegment(m: MmMeeting, actor: string, segmentId: string, input: { note?: string; withdraw?: boolean }, now: number): { disputed: boolean } {
  assertMeetingStatus(m, ['pending_confirm'], i18nT('标记「这段不是我」'), true);
  const seg = m.segments.find((s) => s.id === segmentId);
  if (!seg) fail(i18nT('没有找到这段发言'));
  if (segOwner(m, seg) !== actor) fail(i18nT('只能标记记在你名下的发言'));
  if (input.withdraw) {
    if (!seg.disputed) return { disputed: false };
    if (seg.disputed.by !== actor) fail(i18nT('这段不是你标记的'));
    delete seg.disputed;
    return { disputed: false };
  }
  if (seg.disputed) return { disputed: true };
  const note = String(input.note ?? '').trim().slice(0, 200);
  seg.disputed = { by: actor, at: now, ...(note ? { note } : {}) };
  return { disputed: true };
}

/**
 * 主持人核实后认定「这段就是他说的」：标记作废，这个人要重新确认（多了一段算在他名下）。
 * 认定是别人的，直接用改发言人（moveSegment 会顺手清掉标记）。
 */
export function keepDisputedSegment(m: MmMeeting, actor: string, segmentId: string, now: number): SpeakerChange {
  assertHost(m, actor, i18nT('处理「这段不是我」'));
  assertMeetingStatus(m, SPEAKER_EDIT_STATUSES, i18nT('处理「这段不是我」'), true);
  const seg = m.segments.find((s) => s.id === segmentId);
  if (!seg) fail(i18nT('没有找到这段发言'));
  if (!seg.disputed) fail(i18nT('这段没有被标记为「不是我」'));
  const owner = segOwner(m, seg);
  const who = slotWho(m.speakers.find((s) => s.label === seg.speakerLabel));
  delete seg.disputed;
  if (!owner) return { pending: [], lost: [], from: who, to: who };
  const prevStatus = m.status;
  const before = labelSnapshot(m);
  const out = afterSpeakerChange(m, before, prevStatus, now, { reconfirm: false, actor, now }, [owner]);
  bumpRev(m, [owner]);
  return { ...out, lost: [], from: who, to: who };
}

/**
 * 会议补充声纹能用哪几段：只取声纹认出来的（matchedBy = voiceprint、分数不低于本场门槛）组里，
 * 没被标「不是我」、也不是主持人从别处改过来的段。主持人指认的、外部人员、杂音一律不学。
 */
export function learnableRanges(m: MmMeeting, personId: string, threshold: number): Array<{ start: number; end: number }> {
  const labels = new Set(m.speakers
    .filter((s) => s.personId === personId && !s.kind && s.matchedBy === 'voiceprint' && typeof s.score === 'number' && s.score >= threshold)
    .map((s) => s.label));
  return m.segments
    .filter((g) => labels.has(g.speakerLabel) && !g.disputed && (g.originalSpeakerLabel === undefined || g.originalSpeakerLabel === g.speakerLabel))
    .map((g) => ({ start: g.start, end: g.end }));
}

/** 当前身份确认本人发言；全员确认后自动进入待终审 */
export function confirmSpeech(m: MmMeeting, actor: string, now: number, rev?: number): { allConfirmed: boolean } {
  assertMeetingStatus(m, ['pending_confirm'], i18nT('确认发言'), true);
  const c = m.confirmations.find((x) => x.personId === actor);
  if (!c) fail(i18nT('你不是这场会议的发言人'));
  if (c.status === 'confirmed') fail(i18nT('你已经确认过了'));
  // 页面打开后主持人又改过你的发言：先刷新看到最新的再确认（不带版本的老页面照旧放行）
  if (typeof rev === 'number' && Number.isFinite(rev) && rev !== (c.rev ?? 0)) fail(i18nT('主持人刚刚改过你的发言，请刷新页面、核对最新内容后再确认'));
  c.status = 'confirmed';
  c.confirmedAt = now;
  // 本人确认了：之前留下的「主持人代确认 / 已跳过」记录作废（否则记录里还写着是主持人代的）
  delete c.proxy;
  const allConfirmed = m.confirmations.every((x) => x.status === 'confirmed');
  if (allConfirmed) { m.status = 'pending_review'; m.reviewStartedAt = now; }
  return { allConfirmed };
}

/**
 * 已离职的发言人确认不了：主持人代确认（他说的内容主持人核过）或跳过（不再等他），记下是谁、什么时候。
 * 只对已离职 / 不在通讯录里的人开放（在职的人必须本人确认）。全员确认后进入待终审。
 */
export function proxyConfirm(
  m: MmMeeting, actor: string, personId: string, mode: 'confirm' | 'skip', note: string, now: number, departed: boolean,
): { allConfirmed: boolean } {
  assertHost(m, actor, i18nT('代离职人员确认'));
  assertMeetingStatus(m, ['pending_confirm'], i18nT('代离职人员确认'), true);
  if (mode !== 'confirm' && mode !== 'skip') fail(i18nT('请选择「代为确认」或「跳过」'));
  const c = m.confirmations.find((x) => x.personId === personId);
  if (!c) fail(i18nT('这个人不是本场会议的发言人'));
  if (!departed) fail(i18nT('只有已离职的发言人可以由主持人代确认，在职的人请本人确认'));
  if (c.status === 'confirmed') fail(i18nT('这位发言人已经确认过了'));
  const text = String(note ?? '').trim().slice(0, 200);
  c.status = 'confirmed';
  c.confirmedAt = now;
  c.proxy = { by: actor, at: now, mode, ...(text ? { note: text } : {}) };
  const allConfirmed = m.confirmations.every((x) => x.status === 'confirmed');
  if (allConfirmed) { m.status = 'pending_review'; m.reviewStartedAt = now; }
  return { allConfirmed };
}

/** 终审退回某位发言人：只那人回到未确认，其他人的确认保留 */
export function returnToSpeaker(m: MmMeeting, actor: string, personId: string, note: string, now: number): void {
  assertHost(m, actor, i18nT('退回发言'));
  assertMeetingStatus(m, ['pending_review'], i18nT('退回发言'), true);
  const c = m.confirmations.find((x) => x.personId === personId);
  if (!c) fail(i18nT('这个人不是本场会议的发言人'));
  c.status = 'pending';
  c.confirmedAt = undefined;
  c.remindedAt = undefined;
  delete c.proxy;
  c.returnedAt = now;
  c.requestedAt = now;
  c.returnNote = String(note ?? '').trim().slice(0, 500);
  m.status = 'pending_confirm';
  m.reviewStartedAt = undefined;
}

/** 终审通过 → 已定稿（纪要锁定） */
export function approveMinutes(m: MmMeeting, actor: string, now: number): void {
  assertHost(m, actor, i18nT('终审纪要'));
  assertMeetingStatus(m, ['pending_review'], i18nT('终审纪要'));
  if (m.confirmations.some((c) => c.status !== 'confirmed')) fail(i18nT('还有发言人没有确认'));
  const disputed = disputedSegments(m).length;
  if (disputed) fail(i18nT('还有 {n} 段被发言人标为「不是我」，请先改发言人或确认就是本人', { n: disputed }));
  if (m.speakers.some((s) => !isSlotResolved(s))) fail(i18nT('还有发言人没有指认'));
  m.status = 'finalized';
  m.finalizedAt = now;
  m.finalizedBy = actor;
}

/** 定稿后的选择：无需生成任务 → 已结束；生成任务 → 先记下选择，方案生成好后 attachPlan */
export function decideTasks(m: MmMeeting, actor: string, decision: 'generate' | 'none'): void {
  assertHost(m, actor, i18nT('选择是否生成任务'));
  if (m.status !== 'finalized') fail(i18nT('会议当前状态是「{p0}」，不能{p1}', { p0: meetingStatusLabel(m.status), p1: i18nT('选择是否生成任务') }));
  if (decision !== 'generate' && decision !== 'none') fail(i18nT('请选择「生成任务」或「无需生成任务」'));
  m.taskDecision = decision;
  if (decision === 'none') m.status = 'ended';
}

/** AI 方案生成好 → 待指定任务负责人 */
export function attachPlan(m: MmMeeting, plan: MmPlan): void {
  if (m.status !== 'finalized' || m.taskDecision !== 'generate') fail(i18nT('会议状态已变化，方案作废'));
  m.plan = { ...plan, ownerId: undefined, ownerIds: undefined, confirmedAt: undefined, items: Array.isArray(plan.items) ? plan.items : [] };
  m.status = 'pending_owner';
}

/** 一个方案最多指定几位任务负责人 */
export const MAX_PLAN_OWNERS = 10;

/** 主持人指定任务负责人（可以多位）→ 方案待确认（方案待确认时也可以改指定） */
export function setPlanOwner(m: MmMeeting, actor: string, ownerIds: string[] | string): void {
  assertHost(m, actor, i18nT('指定任务负责人'));
  assertMeetingStatus(m, ['pending_owner', 'plan_confirm'], i18nT('指定任务负责人'));
  if (!m.plan) fail(i18nT('执行方案还没有生成'));
  const ids = [...new Set((Array.isArray(ownerIds) ? ownerIds : [ownerIds]).map((x) => String(x ?? '').trim()).filter(Boolean))];
  if (!ids.length) fail(i18nT('请至少选一位任务负责人'));
  if (ids.length > MAX_PLAN_OWNERS) fail(i18nT('任务负责人最多 {p0} 位', { p0: MAX_PLAN_OWNERS }));
  m.plan.ownerIds = ids;
  m.plan.ownerId = ids[0];
  m.status = 'plan_confirm';
}

export function assertPlanOwner(m: MmMeeting, actor: string, what: string): void {
  if (!planOwners(m.plan).includes(actor)) fail(i18nT('只有任务负责人可以{p0}', { p0: what }));
}

/** 校验一份方案条目：每项一个责任部门、执行事项必填、完成时间是有效日期 */
export function sanitizePlanItems(raw: unknown, org: MmOrg, newIdFn: () => string): MmPlanItem[] {
  if (!Array.isArray(raw)) fail(i18nT('方案内容格式不对'));
  if (raw.length > 200) fail(i18nT('任务太多了（最多 200 项）'));
  return raw.map((it: any, i: number) => {
    const n = i + 1;
    const deptId = typeof it?.deptId === 'string' ? it.deptId : '';
    if (!deptId) fail(i18nT('第 {p0} 项任务还没有选责任部门（一项任务只能有一个责任部门，多部门的请拆开）', { p0: n }));
    if (!deptOf(org, deptId)) fail(i18nT('第 {p0} 项任务的责任部门不在组织里', { p0: n }));
    const title = String(it?.title ?? '').trim();
    if (!title) fail(i18nT('第 {p0} 项任务的执行事项不能为空', { p0: n }));
    const due = String(it?.due ?? '').trim();
    if (!isYmd(due)) fail(i18nT('第 {p0} 项任务的完成时间请写成 2026-12-15 这样的日期', { p0: n }));
    const assigneeId = typeof it?.assigneeId === 'string' ? it.assigneeId : '';
    if (assigneeId && !activePerson(org, assigneeId)) fail(i18nT('第 {p0} 项任务「下发给」的人不在组织里或已离职', { p0: n }));
    // 2.6.2 开始日期（用户「任务的开始时间不是下发时间，而是自定义的开始时间」）：可不填；填了要是日期、不晚于完成时间
    const start = String(it?.start ?? '').trim();
    if (start && !isYmd(start)) fail(i18nT('第 {p0} 项任务的开始日期请写成 2026-12-08 这样的日期', { p0: n }));
    if (start && start > due) fail(i18nT('第 {p0} 项任务的开始日期不能晚于完成时间', { p0: n }));
    return {
      // 界面新加的条目 id 以 new- 开头（或没有 id）：换成正式 id
      id: typeof it?.id === 'string' && it.id && !it.id.startsWith('new-') ? it.id : newIdFn(),
      deptId,
      title: title.slice(0, 200),
      standard: String(it?.standard ?? '').trim().slice(0, 2000),
      due,
      ...(start ? { start } : {}),
      ...(typeof it?.decisionId === 'string' && it.decisionId ? { decisionId: it.decisionId } : {}),
      ...(assigneeId ? { assigneeId } : {}),
      // 2.1.0：这项归哪个项目（'' = 不挂；没给 = 默认第一个关联项目；确认派发时再核对是不是会议关联的项目）。
      // 2.15.0 起「AI分析建议」（support）删掉了（用户：「原来 AI分析建议 不要了 删除」）：不再保存，旧方案里的保存一次就没了
      ...(typeof it?.projectId === 'string' ? { projectId: it.projectId } : {}),
      // 执行建议（2.14.0 叫行动计划；任务清单最后一列）
      ...(typeof it?.actions === 'string' && it.actions.trim() ? { actions: it.actions.trim().slice(0, MM_ACTIONS_MAX_CHARS) } : {}),
    };
  });
}

/** 执行建议（字段名 actions，2.14.0 叫行动计划）的长度上限（字） */
export const MM_ACTIONS_MAX_CHARS = 2000;

/** 能不能改方案（任务负责人、方案待确认）：一句话改方案用（2026-12-05） */
/**
 * 谁能改执行方案：方案待确认时是任务负责人；待指定任务负责人时是主持人（2.6.0，用户 2026-12-11「这个拆解的任务应该也能修改」——
 * 主持人指定负责人之前就能先把拆出来的任务改好）。确认并下发仍只有任务负责人（meeting.plan.confirm 不变）。
 */
export function assertPlanEditable(m: MmMeeting, actor: string, what: string): void {
  if (m.status === 'pending_owner' && m.plan) {
    if (m.hostId !== actor) fail(i18nT('只有主持人可以{p0}', { p0: what }));
    return;
  }
  assertMeetingStatus(m, ['plan_confirm'], what);
  // 2.10.0（用户 2026-12-16「能修改 AI 生成的内容」）：方案待确认时主持人也能改（改了通知任务负责人）；确认并下发仍只有任务负责人
  if (m.hostId === actor) return;
  assertPlanOwner(m, actor, what);
}

/** 任务负责人编辑方案（增删任务、改完成时间） */
export function savePlan(m: MmMeeting, actor: string, items: MmPlanItem[], summary?: string): void {
  assertPlanEditable(m, actor, i18nT('编辑执行方案'));
  m.plan!.items = items;
  if (typeof summary === 'string') m.plan!.summary = summary.slice(0, 20_000);
}

/** 方案里一项任务会下发给谁：指定了就是指定的人，否则是部门默认下发人（通讯录第一负责人 → 上次给这个部门选的人）；都不可用返回 null */
export function planItemAssignee(org: MmOrg, it: MmPlanItem, remembered?: Record<string, string> | null): MmPerson | null {
  return it.assigneeId ? activePerson(org, it.assigneeId) : (deptDefaultAssignee(org, it.deptId, remembered)?.person ?? null);
}

/**
 * 任务负责人确认方案 → 已派发：每项生成一个任务，下发给「下发给」里指定的人；没指定的下发给责任部门在通讯录里的第一位负责人。
 * 返回生成的任务（调用方负责存进 state、把接收人加进项目成员、发通知）。
 */
export function confirmPlan(m: MmMeeting, actor: string, projects: MmProject[], org: MmOrg, now: number, newIdFn: () => string, remembered?: Record<string, string> | null): MmTask[] {
  assertMeetingStatus(m, ['plan_confirm'], i18nT('确认执行方案'));
  assertPlanOwner(m, actor, i18nT('确认执行方案'));
  assertMeetingNotFrozen(m, projects);
  const plan = m.plan!;
  if (!plan.items.length) fail(i18nT('方案里还没有任务'));
  const owners = planOwners(plan);
  const tasks: MmTask[] = plan.items.map((it, i) => {
    // 每项任务归哪个项目：方案里逐项选（只能是会议关联的项目之一，或不挂）；没选过 = 会议关联的第一个项目
    const projectId = planItemProjectId(m, it);
    if (projectId) {
      const pj = projects.find((x) => x.id === projectId);
      if (!pj || !meetingProjectIds(m).includes(projectId)) fail(i18nT('第 {p0} 项任务选的项目不在这场会议关联的项目里，请重新选择', { p0: i + 1 }));
      assertProjectActive(pj!);
    }
    if (!deptOf(org, it.deptId)) fail(i18nT('第 {p0} 项任务的责任部门不在组织里', { p0: i + 1 }));
    const leader = planItemAssignee(org, it, remembered);
    if (!leader) {
      if (it.assigneeId) fail(i18nT('第 {p0} 项任务「下发给」的人不在组织里或已离职', { p0: i + 1 }));
      fail(i18nT('第 {p0} 项任务：{p1}。可以在「下发给」里直接选人', { p0: i + 1, p1: leaderProblem(org, it.deptId) || '' }));
    }
    if (!isYmd(it.due)) fail(i18nT('第 {p0} 项任务的完成时间请写成 2026-12-15 这样的日期', { p0: i + 1 }));
    return {
      id: newIdFn(), projectId, meetingId: m.id, planItemId: it.id, deptId: it.deptId,
      // 下发给谁，谁就是这项任务的部门负责人（接活的人；没转给员工前自己就是执行人）——记下来，别靠读时推断
      assigneeId: leader.id, deptLeadId: leader.id, ownerId: owners[0]!, ownerIds: owners, title: it.title, standard: it.standard, due: it.due,
      ...(it.start && isYmd(it.start) && it.start <= it.due ? { start: it.start } : {}),
      status: 'to_accept', percent: 0, createdAt: now, objectionHistory: [], progressLog: [],
      events: [{ at: now, by: actor, action: 'created' }], reminders: {},
      // 2.15.0：不再把 AI分析建议（support）带到任务上，只带执行建议
      ...(it.actions?.trim() ? { actions: it.actions.trim() } : {}),
    };
  });
  plan.confirmedAt = now;
  m.status = 'dispatched';
  m.taskIds = tasks.map((t) => t.id);
  return tasks;
}

/**
 * 改任务的开始日期（2.6.2，用户选「方案里填 + 任务里能改」）：任务负责人；没完成、没取消的任务；'' = 清掉（回到按下发那天算）；
 * 不能晚于截止日。记一条处理记录。
 */
export function setTaskStart(t: MmTask, actor: string, start: string, now: number): void {
  if (!taskOwners(t).includes(actor)) fail(i18nT('只有任务负责人可以改开始日期'));
  assertTaskStatus(t, ['to_accept', 'not_started', 'in_progress'], i18nT('改开始日期'));
  const v = String(start ?? '').trim();
  if (v && !isYmd(v)) fail(i18nT('开始日期请写成 2026-12-08 这样的日期'));
  if (v && v > t.due) fail(i18nT('开始日期不能晚于截止日期'));
  const before = t.start || '';
  if (v === before) return;
  if (v) t.start = v; else delete t.start;
  log(t, actor, 'start_changed', now, `${before || '-'} → ${v || '-'}`);
}

/** 方案里这一项归哪个项目：选过就用选的（'' = 不挂）；没选过 = 会议关联的第一个项目 */
export function planItemProjectId(m: Pick<MmMeeting, 'projectId' | 'projectIds'>, it: Pick<MmPlanItem, 'projectId'>): string {
  if (typeof it.projectId === 'string') return it.projectId;
  return meetingProjectIds(m)[0] || '';
}

// ─── 任务 ─────────────────────────────────────────────────────────────

/** 逾期：未开始 / 进行中且过了截止日（异议期间照常计时） */
export function isTaskOverdue(t: MmTask, now: number): boolean {
  if (t.status !== 'not_started' && t.status !== 'in_progress') return false;
  return isYmd(t.due) && ymd(now) > t.due;
}

export function taskOverdueDays(t: MmTask, now: number): number {
  return isTaskOverdue(t, now) ? Math.max(1, daysBetweenYmd(t.due, ymd(now))) : 0;
}

function assertAssignee(t: MmTask, actor: string, what: string): void {
  if (t.assigneeId !== actor) fail(i18nT('只有任务的执行人可以{p0}', { p0: what }));
}

function assertNoObjection(t: MmTask): void {
  if (hasOpenObjection(t)) fail(i18nT('任务正在异议处理中，等处理完再操作'));
}

function assertTaskStatus(t: MmTask, allowed: MmTaskStatus[], what: string): void {
  if (allowed.includes(t.status)) return;
  fail(i18nT('任务当前状态是「{p0}」，不能{p1}', { p0: taskStatusLabel(t.status), p1: what }));
}

const log = (t: MmTask, by: string, action: string, at: number, note?: string): void => {
  t.events.push({ at, by, action, ...(note ? { note } : {}) });
};

/** 接收 → 未开始 */
export function acceptTask(t: MmTask, actor: string, now: number): void {
  assertAssignee(t, actor, i18nT('接收任务'));
  assertNoObjection(t);
  assertTaskStatus(t, ['to_accept'], i18nT('接收'));
  // 做到一半申请变更、被采纳后重新接收：进度还在，接着算「进行中」（否则状态写「未开始」、进度却是 60%，还标不了完成）
  t.status = t.percent > 0 ? 'in_progress' : 'not_started';
  t.acceptedAt = now;
  log(t, actor, 'accepted', now);
}

/**
 * 指派给别人（用户 2026-12-07）：接收任务的人自己转给别人，或任务负责人换一个人来做。
 * 新的人要重新接收（状态回到「待接收」）；进度、记录都留着，提醒从头算。返回原来接收的人。
 * 异议处理中不能指派（那条流程里「谁回应、谁复核」是按当时的人定的）。
 */
/**
 * 指派（2.1.0 三个角色）：
 *   - 部门负责人转给员工：只换执行人，部门负责人和部门不变（员工的进展由他审批）；
 *   - 任务负责人改派：换成另一位部门负责人接活（部门跟着那个人走），执行人也是他；
 *   - 员工（执行人）自己不能再往下转。
 * 两种情况任务都回到「待接收」，新的执行人重新接收；进度和记录保留。还没审批的进展作废（换人了）。
 */
export function assignTask(t: MmTask, actor: string, toId: string, note: string, now: number, deptId: string | undefined, org: MmOrg): { prev: string; mode: 'executor' | 'lead' } {
  const lead = taskDeptLead(t, org);
  const isLead = actor === lead;
  const isOwner = taskOwners(t).includes(actor);
  if (!isLead && !isOwner) fail(i18nT('只有部门负责人或任务负责人可以指派给别人'));
  assertNoObjection(t);
  assertTaskStatus(t, ['to_accept', 'not_started', 'in_progress'], i18nT('指派'));
  if (toId === t.assigneeId) fail(i18nT('这个任务已经在这位同事手上了'));
  const prev = t.assigneeId;
  const mode: 'executor' | 'lead' = isLead ? 'executor' : 'lead';
  t.deptLeadId = mode === 'lead' ? toId : lead;
  t.assigneeId = toId;
  if (mode === 'lead' && deptId) t.deptId = deptId;
  t.status = 'to_accept';
  delete t.acceptedAt;
  delete t.pendingProgress;
  t.reminders = {};
  log(t, actor, 'assigned', now, note || undefined);
  return { prev, mode };
}

/** 更新进度：未开始 → 进行中 */
/** 更新进度：默认算「进行中」；明确选「未开始」时进度必须是 0（手机端进度弹窗可选） */
export function updateProgress(t: MmTask, actor: string, percent: number, note: string, now: number, status?: 'not_started' | 'in_progress', extra?: ProgressExtra): void {
  assertAssignee(t, actor, i18nT('更新进度'));
  assertNoObjection(t);
  assertTaskStatus(t, ['not_started', 'in_progress'], i18nT('更新进度'));
  const p = checkPercent(percent, status);
  const text = String(note ?? '').trim().slice(0, 2000);
  const next = status === 'not_started' ? 'not_started' : 'in_progress';
  t.status = next;
  t.percent = p;
  t.progressLog.push({ at: now, by: actor, status: next, percent: p, note: text, ...progressExtra(extra) });
  log(t, actor, 'progress', now, text || undefined);
}

/** 标记完成 → 已完成（不用验收时直接走这里；要验收的由任务负责人验收通过后走这里） */
export function completeTask(t: MmTask, actor: string, note: string | undefined, now: number, extra?: ProgressExtra): void {
  assertAssignee(t, actor, i18nT('标记完成'));
  assertNoObjection(t);
  assertTaskStatus(t, ['not_started', 'in_progress', 'accepting'], i18nT('标记完成'));
  const text = String(note ?? '').trim().slice(0, 2000);
  t.status = 'done';
  t.percent = 100;
  t.doneAt = now;
  t.progressLog.push({ at: now, by: actor, status: 'done', percent: 100, note: text, ...progressExtra(extra) });
  log(t, actor, 'done', now, text || undefined);
}

// ─── 三个角色与进展审批（2.1.0，用户 2026-12-08 定）────────────────────
//
// 任务负责人派活、验收、复核异议；部门负责人（deptLeadId）接活，可以转给员工，审批员工交的进展；执行人（assigneeId）干活、交进展。
// 员工交的进展（执行人既不是这个任务的部门负责人、也不是这个部门的负责人之一）要审批：通过后才写进进度，「标记完成」也一样；
// 驳回要写原因。审批人：任务的部门负责人；他不在职时找这个部门在职的负责人；都没有就由任务负责人审。

/** 进展里带的附件和链接（审批时原样带过去） */
export interface ProgressExtra { id?: string; attachments?: MmAttachment[]; links?: string[]; submittedAt?: number; review?: MmProgressSubmission['review'] }

function progressExtra(x?: ProgressExtra): Partial<MmTask['progressLog'][number]> {
  if (!x) return {};
  return {
    ...(x.id ? { id: x.id } : {}),
    ...(x.attachments?.length ? { attachments: x.attachments } : {}),
    ...(x.links?.length ? { links: x.links } : {}),
    ...(x.submittedAt ? { submittedAt: x.submittedAt } : {}),
    ...(x.review ? { review: x.review } : {}),
  };
}

function checkPercent(percent: number, status?: 'not_started' | 'in_progress'): number {
  const p = Math.round(Number(percent));
  if (!Number.isFinite(p) || p < 0 || p > 100) fail(i18nT('进度请填 0~100 之间的数'));
  if (status === 'not_started' && p > 0) fail(i18nT('「未开始」的任务进度只能是 0'));
  return p;
}

/** 某人是不是某部门的负责人（通讯录里的 leaderIds） */
export function isDeptLeader(org: MmOrg, personId: string, deptId: string): boolean {
  return !!deptOf(org, deptId)?.leaderIds.includes(personId);
}

/**
 * 任务的部门负责人（接活的人）：新任务存在 deptLeadId 里；旧任务没有 —— 执行人本身是该部门负责人就是他，
 * 否则取该部门第一位在职负责人，再没有就当执行人自己（这样旧任务的进展照旧直接生效）
 */
export function taskDeptLead(t: Pick<MmTask, 'deptLeadId' | 'assigneeId' | 'deptId'>, org: MmOrg): string {
  if (t.deptLeadId) return t.deptLeadId;
  if (isDeptLeader(org, t.assigneeId, t.deptId)) return t.assigneeId;
  const lead = (deptOf(org, t.deptId)?.leaderIds ?? []).find((id) => activePerson(org, id));
  return lead || t.assigneeId;
}

/** 执行人交的进展要不要审批：执行人就是部门负责人、或是这个部门的负责人之一时不用 */
export function progressNeedsReview(t: MmTask, org: MmOrg): boolean {
  return t.assigneeId !== taskDeptLead(t, org) && !isDeptLeader(org, t.assigneeId, t.deptId);
}

/** 谁来审：部门负责人（在职）→ 该部门其他在职负责人 → 任务负责人 */
export function progressReviewers(t: MmTask, org: MmOrg): string[] {
  const lead = taskDeptLead(t, org);
  if (lead && lead !== t.assigneeId && activePerson(org, lead)) return [lead];
  const leaders = (deptOf(org, t.deptId)?.leaderIds ?? []).filter((id) => id !== t.assigneeId && activePerson(org, id));
  if (leaders.length) return leaders;
  return taskOwners(t).filter((id) => id !== t.assigneeId && activePerson(org, id));
}

/**
 * 验收人（2.16.0，用户 2026-12-17「任务执行人标记完成需要向任务负责人发送验收通知」）：在职的任务负责人；
 * 执行人自己就是任务负责人时不用验收（返回空）；任务负责人都不在职时按进展审批人兜底。
 */
export function acceptReviewers(t: MmTask, org: MmOrg): string[] {
  const owners = taskOwners(t);
  if (owners.includes(t.assigneeId)) return [];
  const live = owners.filter((id) => activePerson(org, id));
  return live.length ? live : progressReviewers(t, org);
}

/** 有待审批的进展时，能审批的人（没有就是空）：标记完成的是验收人，更新进度的是部门负责人 */
export function pendingReviewers(t: MmTask, org: MmOrg): string[] {
  if (!t.pendingProgress) return [];
  return t.pendingProgress.kind === 'complete' ? acceptReviewers(t, org) : progressReviewers(t, org);
}

/** 完成要有成果：附件和链接至少一项（2.16.0） */
function assertDeliverable(attachments: MmAttachment[], links: string[]): void {
  if (!attachments.length && !links.length) fail(i18nT('标记完成要附上成果：附件和链接至少填写一项'));
}

export const MM_PROGRESS_MAX_FILES = 10;
export const MM_PROGRESS_MAX_LINKS = 10;
export const MM_PROGRESS_MAX_FILE_BYTES = 50 * 1024 * 1024;

/** 规整进展里的链接：只收 http(s)，去重，最多 10 个，每个不超过 2000 字 */
export function sanitizeLinks(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw : [];
  const out: string[] = [];
  for (const x of list) {
    const v = String(x ?? '').trim();
    if (!v) continue;
    if (v.length > 2000) fail(i18nT('链接太长了（最多 2000 个字符）'));
    let u: URL | null = null;
    try { u = new URL(v); } catch { u = null; }
    if (!u) fail(i18nT('链接格式不对：{p0}', { p0: v.slice(0, 80) }));
    if (u!.protocol !== 'http:' && u!.protocol !== 'https:') fail(i18nT('只能填 http:// 或 https:// 开头的链接'));
    if (!out.includes(v)) out.push(v);
  }
  if (out.length > MM_PROGRESS_MAX_LINKS) fail(i18nT('每条进展最多 {n} 个链接', { n: MM_PROGRESS_MAX_LINKS }));
  return out;
}

/**
 * 执行人提交进展 / 标记完成。不用审批的直接生效（和原来一样）；要审批的存成待审批，任务的进度和状态先不变。
 * 已经有一条待审批的：用新的替换（返回被替换的那条，调用方清掉它的附件文件）。
 */
export function submitProgress(
  t: MmTask, actor: string, org: MmOrg,
  sub: { kind: 'progress' | 'complete'; percent?: number; note?: string; status?: 'not_started' | 'in_progress'; attachments?: MmAttachment[]; links?: string[] },
  now: number, newIdFn: () => string,
): { applied: boolean; kind: 'progress' | 'complete'; replaced?: MmProgressSubmission } {
  const attachments = sub.attachments ?? [];
  const links = sub.links ?? [];
  if (attachments.length > MM_PROGRESS_MAX_FILES) fail(i18nT('每条进展最多 {n} 个附件', { n: MM_PROGRESS_MAX_FILES }));
  const id = newIdFn();
  // 进度 100% 就是标记完成（2.16.0）：要附成果，由任务负责人验收
  if (sub.kind === 'complete' || (sub.status !== 'not_started' && Math.round(Number(sub.percent)) === 100)) {
    assertAssignee(t, actor, i18nT('标记完成'));
    assertNoObjection(t);
    assertTaskStatus(t, ['not_started', 'in_progress'], i18nT('标记完成'));
    assertDeliverable(attachments, links);
    if (!acceptReviewers(t, org).length) {
      completeTask(t, actor, sub.note, now, { id, attachments, links });
      return { applied: true, kind: 'complete' };
    }
    const replaced = t.pendingProgress;
    t.pendingProgress = { id, at: now, by: actor, kind: 'complete', status: 'done', percent: 100, note: String(sub.note ?? '').trim().slice(0, 2000), attachments, links };
    t.status = 'accepting';
    log(t, actor, 'complete_submitted', now, t.pendingProgress.note || undefined);
    return { applied: false, kind: 'complete', ...(replaced ? { replaced } : {}) };
  }
  if (!progressNeedsReview(t, org)) {
    updateProgress(t, actor, Number(sub.percent), String(sub.note ?? ''), now, sub.status, { id, attachments, links });
    return { applied: true, kind: 'progress' };
  }
  // 要审批：先做和直接生效时一样的校验（谁能交、什么状态能交、进度范围），通过了才存成待审批
  const what = i18nT('更新进度');
  assertAssignee(t, actor, what);
  assertNoObjection(t);
  assertTaskStatus(t, ['not_started', 'in_progress'], what);
  const percent = checkPercent(Number(sub.percent), sub.status);
  const status: MmTaskStatus = sub.status === 'not_started' ? 'not_started' : 'in_progress';
  const replaced = t.pendingProgress;
  t.pendingProgress = {
    id, at: now, by: actor, kind: 'progress', status, percent,
    note: String(sub.note ?? '').trim().slice(0, 2000), attachments, links,
  };
  log(t, actor, replaced ? 'progress_resubmitted' : 'progress_submitted', now, t.pendingProgress.note || undefined);
  return { applied: false, kind: 'progress', ...(replaced ? { replaced } : {}) };
}

function assertReviewer(t: MmTask, org: MmOrg, actor: string): void {
  if (pendingReviewers(t, org).includes(actor)) return;
  fail(t.pendingProgress?.kind === 'complete' ? i18nT('只有任务负责人可以验收') : i18nT('只有部门负责人可以审批这条进展'));
}

/** 审批人通过：把待审批的进展按提交的内容生效（记在提交人名下，生效时间是现在） */
export function approveProgress(t: MmTask, actor: string, org: MmOrg, now: number): MmProgressSubmission {
  const p = t.pendingProgress;
  if (!p) fail(i18nT('这条进展已经处理过了'));
  assertReviewer(t, org, actor);
  if (p!.by !== t.assigneeId) fail(i18nT('任务已经换了执行人，这条进展不能再审批'));
  const review = { result: 'approved' as const, by: actor, at: now };
  const extra = { id: p!.id, attachments: p!.attachments, links: p!.links, submittedAt: p!.at, review };
  if (p!.kind === 'complete') completeTask(t, p!.by, p!.note, now, extra);
  else updateProgress(t, p!.by, p!.percent, p!.note, now, p!.status === 'not_started' ? 'not_started' : undefined, extra);
  delete t.pendingProgress;
  log(t, actor, p!.kind === 'complete' ? 'complete_accepted' : 'progress_approved', now);
  return p!;
}

/** 审批人驳回：任务不变，这条进展留在「被驳回」里给提交的人看原因 */
export function rejectProgress(t: MmTask, actor: string, org: MmOrg, reason: string, now: number): MmProgressSubmission {
  const p = t.pendingProgress;
  if (!p) fail(i18nT('这条进展已经处理过了'));
  assertReviewer(t, org, actor);
  const why = String(reason ?? '').trim().slice(0, 500);
  if (!why) fail(p!.kind === 'complete' ? i18nT('请写明验收不通过的原因') : i18nT('请写明驳回原因'));
  // 验收不通过：回到进行中（2.16.0）
  if (p!.kind === 'complete' && t.status === 'accepting') t.status = 'in_progress';
  const done = { ...p!, review: { result: 'rejected' as const, by: actor, at: now, reason: why } };
  t.rejectedProgress = [...(t.rejectedProgress ?? []), done].slice(-20);
  delete t.pendingProgress;
  log(t, actor, p!.kind === 'complete' ? 'complete_rejected' : 'progress_rejected', now, why);
  return done;
}


export interface ObjectionInput {
  target: MmObjection['target'];
  reason: string;
  suggestion: string;
  suggestedDue?: string;
}

/** 提出异议（接收时）/ 申请变更（执行中）→ 异议处理中·待复核 */
export function raiseObjection(t: MmTask, actor: string, input: ObjectionInput, now: number, id: string): MmObjection {
  assertAssignee(t, actor, i18nT('提出异议'));
  assertNoObjection(t);
  assertTaskStatus(t, ['to_accept', 'not_started', 'in_progress'], i18nT('提出异议'));
  if (!['content', 'time', 'requirement'].includes(input?.target)) fail(i18nT('请选择异议针对的是任务内容、时间节点还是执行要求'));
  const reason = String(input.reason ?? '').trim();
  if (!reason) fail(i18nT('请填写异议原因'));
  const due = String(input.suggestedDue ?? '').trim();
  if (due && !isYmd(due)) fail(i18nT('建议的截止日请写成 2026-12-20 这样的日期'));
  const o: MmObjection = {
    id, kind: t.status === 'to_accept' ? 'objection' : 'change', target: input.target,
    reason: reason.slice(0, 2000), suggestion: String(input.suggestion ?? '').trim().slice(0, 2000),
    ...(due ? { suggestedDue: due } : {}),
    raisedBy: actor, raisedAt: now, prevStatus: t.status, stage: 'review',
  };
  t.objection = o;
  log(t, actor, 'objection_raised', now, o.reason);
  return o;
}

export interface TaskChanges { title?: string; standard?: string; due?: string; cancel?: boolean }

/** 按调整内容改任务；截止日变了提醒记录清零（以新截止日为准） */
function applyChanges(t: MmTask, o: MmObjection, changes: TaskChanges | undefined): void {
  const c = changes || {};
  if (c.title !== undefined) {
    const v = String(c.title).trim();
    if (!v) fail(i18nT('执行事项不能为空'));
    t.title = v.slice(0, 200);
  }
  if (c.standard !== undefined) t.standard = String(c.standard).trim().slice(0, 2000);
  let due = c.due !== undefined ? String(c.due).trim() : '';
  // 时间类异议没给新日期时，按异议里建议的截止日调整
  if (!due && o.target === 'time' && o.suggestedDue) due = o.suggestedDue;
  if (due) {
    if (!isYmd(due)) fail(i18nT('截止日请写成 2026-12-20 这样的日期'));
    if (t.start && due < t.start) fail(i18nT('截止日 {p0} 早于任务的开始日期 {p1}，请改一个不早于开始日期的截止日', { p0: due, p1: t.start }));
    if (due !== t.due) { t.due = due; t.reminders = {}; }
  }
}

function resolveObjection(t: MmTask, outcome: NonNullable<MmObjection['outcome']>, now: number): void {
  const o = t.objection!;
  o.stage = 'resolved';
  o.outcome = outcome;
  o.resolvedAt = now;
  t.objectionHistory.push(o);
  t.objection = undefined;
}

function cancelTask(t: MmTask, actor: string, now: number, note: string): void {
  if (t.objection) resolveObjection(t, 'cancelled', now);
  t.status = 'cancelled';
  t.pendingProgress = undefined; // 任务取消了，等审批的进展不再有人批（2.15.2）
  log(t, actor, 'cancelled', now, note || undefined);
}

/** 取消还没接收的任务（2.16.0，任务页行菜单「取消任务」）：标成「已取消」留痕，结项算办完；谁能删由 service 判（任务负责人或管理员） */
export function cancelUnaccepted(t: MmTask, actor: string, now: number, note: string): void {
  assertNoObjection(t);
  assertTaskStatus(t, ['to_accept'], i18nT('取消'));
  cancelTask(t, actor, now, note);
}

export type ObjectionResult = 'adopted' | 'rejected' | 'cancelled' | 'accepted_reject' | 'escalated' | 'kept' | 'adjusted';

/**
 * 任务负责人复核：
 *   采纳并调整 → 待接收（部门负责人重新确认）；可「删除该任务」→ 已取消
 *   驳回 → 待部门回应
 */
export function reviewObjection(
  t: MmTask, actor: string, decision: 'adopt' | 'reject', note: string, changes: TaskChanges | undefined, now: number,
): ObjectionResult {
  if (!taskOwners(t).includes(actor)) fail(i18nT('只有任务负责人可以复核异议'));
  const o = t.objection;
  if (!o || o.stage !== 'review') fail(i18nT('这个任务没有待复核的异议'));
  const text = String(note ?? '').trim().slice(0, 2000);
  if (decision === 'adopt') {
    o.review = { by: actor, at: now, decision: 'adopt', note: text };
    if (changes?.cancel) { cancelTask(t, actor, now, text); return 'cancelled'; }
    applyChanges(t, o, changes);
    resolveObjection(t, 'adopted', now);
    t.status = 'to_accept';
    t.acceptedAt = undefined;
    t.pendingProgress = undefined; // 任务按调整后的内容重新接收，调整前交的进展 / 完成申请作废（2.15.2）
    log(t, actor, 'review_adopt', now, text || undefined);
    return 'adopted';
  }
  if (decision === 'reject') {
    if (changes?.cancel) fail(i18nT('驳回时不能删除任务；要删除请选择「采纳并调整」'));
    o.review = { by: actor, at: now, decision: 'reject', note: text };
    o.stage = 'dept_reply';
    log(t, actor, 'review_reject', now, text || undefined);
    return 'rejected';
  }
  fail(i18nT('请选择「采纳并调整」或「驳回」'));
}

/** 部门负责人回应驳回：接受驳回 → 回到发起前状态；提交裁决 → 待裁决 */
export function replyObjection(t: MmTask, actor: string, decision: 'accept' | 'escalate', now: number): ObjectionResult {
  assertAssignee(t, actor, i18nT('回应驳回'));
  const o = t.objection;
  if (!o || o.stage !== 'dept_reply') fail(i18nT('这个任务没有待你回应的驳回'));
  if (decision === 'accept') {
    const prev = o.prevStatus;
    resolveObjection(t, 'accepted_reject', now);
    t.status = prev;
    log(t, actor, 'reply_accept', now);
    return 'accepted_reject';
  }
  if (decision === 'escalate') {
    o.stage = 'arbitration';
    log(t, actor, 'escalated', now);
    return 'escalated';
  }
  fail(i18nT('请选择「接受驳回」或「提交裁决」'));
}

/**
 * 项目负责人裁决（最终结果）：
 *   维持原方案 → 回到发起前状态（原来是待接收的直接变未开始）
 *   按异议调整 → 未开始或进行中（按调整后内容）；可「删除该任务」→ 已取消
 */
export function arbitrateObjection(
  t: MmTask, actor: string, projectOwnerId: string, decision: 'keep' | 'adjust', note: string, changes: TaskChanges | undefined, now: number,
): ObjectionResult {
  if (actor !== projectOwnerId) fail(i18nT('只有项目负责人可以裁决'));
  const o = t.objection;
  if (!o || o.stage !== 'arbitration') fail(i18nT('这个任务没有待裁决的异议'));
  const text = String(note ?? '').trim().slice(0, 2000);
  const toRunning = (): void => {
    // 和接收一样按进度定：中途调整过的任务原来是待接收，但进度不是 0（2.15.2）
    if (o.prevStatus === 'in_progress' || t.percent > 0) t.status = 'in_progress';
    else t.status = 'not_started';
    if (!t.acceptedAt) t.acceptedAt = now;
  };
  if (decision === 'keep') {
    o.arbitration = { by: actor, at: now, decision: 'keep', note: text };
    resolveObjection(t, 'kept', now);
    toRunning();
    log(t, actor, 'arbitrate_keep', now, text || undefined);
    return 'kept';
  }
  if (decision === 'adjust') {
    o.arbitration = { by: actor, at: now, decision: 'adjust', note: text };
    if (changes?.cancel) { cancelTask(t, actor, now, text); return 'cancelled'; }
    applyChanges(t, o, changes);
    resolveObjection(t, 'adjusted', now);
    toRunning();
    log(t, actor, 'arbitrate_adjust', now, text || undefined);
    return 'adjusted';
  }
  fail(i18nT('请选择「维持原方案」或「按异议调整」'));
}
