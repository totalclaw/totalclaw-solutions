/**
 * 会议助手「办事」确认卡的纯逻辑（2.13.0）：卡片上能改的表单、还差什么不能执行、点了调哪个动作、执行完的一句话和链接。
 *
 * 用户 2026-12-16：「创建一个新任务给刘延泽去吃饭」被回成「我无法创建任务」——「但是应该是能做的，你改一下」。
 * 后台（assist.chat）只出卡、不改数据；点了才走原来的动作（task.create / meeting.create / task.assign …），权限和手动操作一样。
 * 组件：AssistCreateCard.vue（建任务 / 会议 / 项目）、AssistObjectCard.vue（按名字办事），接在 MeetingAssistant.vue 的动作卡里。
 */
import type { MmAssistAction, MmLink } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';

/** 这几种是 2.13.0 新加的（卡片带表单、走 runSpec） */
export const CREATE_TYPES = ['create_task', 'create_meeting', 'create_project'] as const;
export const OBJECT_TYPES = [
  'assign_task', 'accept_task', 'update_progress', 'set_task_start', 'request_change',
  'delete_meeting', 'retry_meeting', 'edit_project_members', 'close_project', 'generate_report',
  // 2.16.0：发言人和流程里的几个按钮（只对正在看的会议 / 项目）
  'change_speaker', 'play_speaker_clip', 'mark_speaker', 'dispute_segment', 'keep_disputed',
  'proxy_confirm', 'return_speech', 'reorganize_minutes', 'cancel_processing', 'approve_summary', 'regenerate_summary',
] as const;
export type CreateAction = Extract<MmAssistAction, { type: typeof CREATE_TYPES[number] }>;
export type ObjectAction = Extract<MmAssistAction, { type: typeof OBJECT_TYPES[number] }>;
export const isCreateAction = (a: MmAssistAction): a is CreateAction => (CREATE_TYPES as readonly string[]).includes(a.type);
export const isObjectAction = (a: MmAssistAction): a is ObjectAction => (OBJECT_TYPES as readonly string[]).includes(a.type);

/** 卡片上能改的东西（按卡片种类用其中几项） */
export interface AssistForm {
  // 建任务
  title?: string;
  standard?: string;
  due?: string;
  deptId?: string;
  /** '' = 责任部门的默认负责人 */
  assigneeId?: string;
  ownerIds?: string[];
  projectId?: string;
  meetingId?: string;
  // 建会议
  /** 'YYYY-MM-DDTHH:mm'，'' = 还没选 */
  time?: string;
  hostId?: string;
  attendeeIds?: string[];
  projectIds?: string[];
  // 建项目
  name?: string;
  desc?: string;
  ownerId?: string;
  memberIds?: string[];
  // 按名字办事
  /** 进度 / 标记完成带的附件（2.16.0：对话里发过的文件默认带上，可以删）和链接（每行一个） */
  files?: AssistFile[];
  linkText?: string;
  toId?: string;
  note?: string;
  kind?: 'progress' | 'complete';
  percent?: number;
  start?: string;
  target?: 'content' | 'time' | 'requirement';
  suggestedDue?: string;
  reason?: string;
  suggestion?: string;
  /** 删除前的「我知道删除后不能恢复」 */
  ack?: boolean;
  /** 代确认还是跳过（2.16.0） */
  mode?: 'confirm' | 'skip';
}

/** 会议助手里选的本机文件（和任务页的附件一样：系统选择框给的路径、名字、大小） */
export interface AssistFile { path: string; name: string; size: number; image: boolean }
export const ASSIST_MAX_FILES = 10;
export const ASSIST_MAX_FILE_BYTES = 50 * 1024 * 1024;
const linksOf = (f: AssistForm): string[] => (f.linkText || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);

const pad = (n: number): string => String(n).padStart(2, '0');
export function localInput(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export function fromLocalInput(v: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v || '');
  return m ? new Date(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!).getTime() : NaN;
}
const isYmd = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** 卡片刚出来时的表单（后台给的草稿）；没有表单的卡返回 undefined */
export function initialForm(a: MmAssistAction): AssistForm | undefined {
  switch (a.type) {
    case 'create_task': return { ...a.draft, ownerIds: [...a.draft.ownerIds] };
    case 'create_meeting': return { title: a.draft.title, time: a.draft.time ? localInput(a.draft.time) : '', hostId: a.draft.hostId, attendeeIds: [...a.draft.attendeeIds], projectIds: [...a.draft.projectIds] };
    case 'create_project': return { name: a.draft.name, desc: a.draft.desc, ownerId: a.draft.ownerId, memberIds: [...a.draft.memberIds] };
    case 'assign_task': return { toId: a.toId, note: a.note };
    case 'update_progress': return { kind: a.kind, percent: a.percent, note: a.note, files: [], linkText: a.link || '' };
    case 'set_task_start': return { start: a.start };
    case 'request_change': return { target: a.target, suggestedDue: a.suggestedDue, reason: a.reason, suggestion: a.suggestion };
    case 'delete_meeting': return { ack: false };
    case 'edit_project_members': return { memberIds: [...a.memberIds] };
    case 'handle_objection': return a.decision === 'cancel' ? { ack: false } : undefined;
    case 'mark_speaker': return { name: a.name };
    case 'dispute_segment': case 'return_speech': return { note: a.note };
    case 'proxy_confirm': return { mode: a.mode, note: a.note };
    default: return undefined;
  }
}

/** 现在还不能点「执行」的原因（'' = 可以）；today = 今天 YYYY-MM-DD */
export function formProblem(a: MmAssistAction, f: AssistForm | undefined, today: string): string {
  if (!f) return '';
  switch (a.type) {
    case 'create_task':
      if (!f.title?.trim()) return i18nT('请填写任务名称');
      // 说了人但没对上（「刘洋洋」/ 说了两个人）：要人自己选，不按部门默认负责人悄悄下发
      if (!f.assigneeId && (a.unresolved.person || a.unresolved.people?.length)) return i18nT('请选择下发给谁');
      if (!isYmd(f.due)) return i18nT('请选择截止日期');
      if (f.due < today) return i18nT('截止日期不能早于今天');
      if (f.start && f.due < f.start) return i18nT('截止日期不能早于起始日期');
      if (!f.deptId) return i18nT('请选择责任部门');
      return '';
    case 'create_meeting':
      if (!f.title?.trim()) return i18nT('请填写会议主题');
      if (!Number.isFinite(fromLocalInput(f.time || ''))) return i18nT('请选择会议时间');
      if (!f.hostId) return i18nT('请选择主持人');
      return '';
    case 'create_project':
      if (!f.name?.trim()) return i18nT('请填写项目名称');
      if (!f.ownerId) return i18nT('请选择项目负责人');
      return '';
    case 'assign_task':
      return f.toId ? '' : i18nT('请选择指派给谁');
    case 'update_progress':
      if (f.kind !== 'complete' && !(Number.isInteger(f.percent) && f.percent! >= 0 && f.percent! <= 100)) return i18nT('进度请填 0 到 100 的整数');
      if ((f.files ?? []).some((x) => x.size > ASSIST_MAX_FILE_BYTES)) return i18nT('有附件超过 50MB，请先移除');
      if ((f.files ?? []).length > ASSIST_MAX_FILES) return i18nT('每条进展最多 {n} 个附件', { n: ASSIST_MAX_FILES });
      if (linksOf(f).length > 10) return i18nT('每条进展最多 {n} 个链接', { n: 10 });
      for (const l of linksOf(f)) if (!/^https?:\/\/\S+$/i.test(l)) return i18nT('链接格式不对：{p0}', { p0: l.slice(0, 60) });
      // 进度 100% 就是标记完成（2.16.0）：要附上成果，附件和链接至少一项
      if ((f.kind === 'complete' || f.percent === 100) && !(f.files ?? []).length && !linksOf(f).length) return i18nT('标记完成要附上成果：附件和链接至少填写一项');
      return '';
    case 'set_task_start':
      return f.start && f.start > a.due ? i18nT('开始日期不能晚于截止日期') : '';
    case 'request_change':
      if (!f.reason?.trim()) return i18nT('请写明原因');
      if (f.target === 'time' && !isYmd(f.suggestedDue)) return i18nT('请选择建议的截止日');
      return '';
    case 'delete_meeting':
      return f.ack ? '' : i18nT('请先勾选「我知道删除后不能恢复」');
    case 'handle_objection':
      return a.decision === 'cancel' && !f.ack ? i18nT('请先勾选「我知道删除后不能恢复」') : '';
    case 'mark_speaker':
      return a.kind === 'external' && !f.name?.trim() ? i18nT('请填写外部人员的称呼') : '';
    default:
      return '';
  }
}

/** 点了调哪个动作（和页面上手动操作同一个）；不是新卡返回 null */
export function runSpec(a: MmAssistAction, f: AssistForm = {}): { channel: string; payload: Record<string, unknown> } | null {
  switch (a.type) {
    case 'create_task': return {
      channel: 'task.create',
      payload: {
        title: (f.title || '').trim(), standard: (f.standard || '').trim(), due: f.due, deptId: f.deptId,
        ...(f.assigneeId ? { assigneeId: f.assigneeId } : {}), ...(f.start ? { start: f.start } : {}),
        ownerIds: f.ownerIds ?? [], projectId: f.projectId || '', meetingId: f.meetingId || '',
      },
    };
    case 'create_meeting': return {
      channel: 'meeting.create',
      payload: { title: (f.title || '').trim(), time: fromLocalInput(f.time || ''), hostId: f.hostId, attendeeIds: f.attendeeIds ?? [], projectIds: f.projectIds ?? [], source: 'offline' },
    };
    case 'create_project': return { channel: 'project.create', payload: { name: (f.name || '').trim(), desc: (f.desc || '').trim(), ownerId: f.ownerId, memberIds: f.memberIds ?? [] } };
    case 'assign_task': return { channel: 'task.assign', payload: { id: a.taskId, assigneeId: f.toId, note: (f.note || '').trim() } };
    case 'accept_task': return { channel: 'task.accept', payload: { id: a.taskId } };
    case 'update_progress': {
      // 附件和链接（和任务页一样：files 是本机路径，主进程拷进任务目录）
      const paths = (f.files ?? []).map((x) => x.path);
      const links = linksOf(f);
      const extra = { ...(paths.length ? { files: paths } : {}), ...(links.length ? { links } : {}) };
      return f.kind === 'complete' || f.percent === 100
        ? { channel: 'task.complete', payload: { id: a.taskId, note: (f.note || '').trim(), ...extra } }
        : { channel: 'task.progress', payload: { id: a.taskId, percent: f.percent, note: (f.note || '').trim(), ...extra } };
    }
    case 'set_task_start': return { channel: 'task.start.set', payload: { id: a.taskId, start: f.start || '' } };
    case 'request_change': return {
      channel: 'task.objection.raise',
      // 建议的截止日只对「时间节点」有用（卡片上改成内容 / 要求就不发，和异议面板一样）
      payload: { id: a.taskId, target: f.target, reason: (f.reason || '').trim(), suggestion: (f.suggestion || '').trim(), ...(f.target === 'time' && f.suggestedDue ? { suggestedDue: f.suggestedDue } : {}) },
    };
    case 'delete_meeting': return { channel: 'meeting.delete', payload: { id: a.meetingId } };
    case 'retry_meeting': return { channel: 'meeting.retry', payload: { id: a.meetingId } };
    // 只发卡片上的「加入 / 移出」：后台按项目当时的成员改（出卡以后页面上加的人不会被移掉）
    case 'edit_project_members': return { channel: 'project.members', payload: { id: a.projectId, ...membersDiff(a.beforeIds, f.memberIds ?? []) } };
    case 'close_project': return { channel: 'project.close', payload: { id: a.projectId } };
    case 'generate_report': return { channel: 'project.report.generate', payload: { id: a.projectId } };
    // 2.16.0：和页面上的按钮同一个通道、同样的参数
    case 'play_speaker_clip': return { channel: 'meeting.speaker.clip', payload: { id: a.meetingId, label: a.label } };
    case 'proxy_confirm': return { channel: 'meeting.confirm.proxy', payload: { id: a.meetingId, personId: a.personId, mode: f.mode ?? a.mode, note: (f.note || '').trim() } };
    case 'return_speech': return { channel: 'meeting.review.return', payload: { id: a.meetingId, personId: a.personId, note: (f.note || '').trim() } };
    case 'reorganize_minutes': return { channel: 'meeting.minutes.reorganize', payload: { id: a.meetingId } };
    case 'cancel_processing': return { channel: 'meeting.process.cancel', payload: { id: a.meetingId } };
    case 'approve_summary': return { channel: 'project.summary.approve', payload: { id: a.projectId } };
    case 'regenerate_summary': return { channel: 'project.summary.regenerate', payload: { id: a.projectId } };
    default: return null;
  }
}

/**
 * 点了按顺序调哪几个动作（2.16.0）：改发言人每处一次（整位发言人 = 指认 / 更正发言人的 meeting.speaker.assign，一段 = 改发言人的 meeting.segment.speaker），
 * 标外部 / 杂音每位一次，「这段不是我」/ 维持原样每段一次；其余就是 runSpec 那一个。不是办事卡返回 null。
 */
export function runSteps(a: MmAssistAction, f: AssistForm = {}): Array<{ channel: string; payload: Record<string, unknown> }> | null {
  switch (a.type) {
    case 'change_speaker': return a.changes.map((c) => (c.kind === 'speaker'
      ? { channel: 'meeting.speaker.assign', payload: { id: a.meetingId, label: c.label, personId: c.toId } }
      : { channel: 'meeting.segment.speaker', payload: { id: a.meetingId, segmentId: c.segmentId, personId: c.toId } }));
    case 'mark_speaker': return a.speakers.map((x) => ({
      channel: 'meeting.speaker.mark', payload: { id: a.meetingId, label: x.label, kind: a.kind, ...(a.kind === 'external' ? { name: (f.name || '').trim() } : {}) },
    }));
    case 'dispute_segment': return a.segments.map((g) => ({ channel: 'meeting.segment.dispute', payload: { id: a.meetingId, segmentId: g.segmentId, note: (f.note || '').trim() } }));
    case 'keep_disputed': return a.segments.map((g) => ({ channel: 'meeting.segment.dispute.keep', payload: { id: a.meetingId, segmentId: g.segmentId } }));
    default: { const one = runSpec(a, f); return one ? [one] : null; }
  }
}

/** 卡片上改成员：比出卡时多了谁（加入）、少了谁（移出） */
export function membersDiff(before: readonly string[], after: readonly string[]): { add: string[]; remove: string[] } {
  return { add: after.filter((id) => !before.includes(id)), remove: before.filter((id) => !after.includes(id)) };
}

/**
 * 点了但没办成的（结项检查没过）：返回没完成的事项（每条「标题 · 原因 · 负责人」）；办成了返回 null。
 * 同一任务既未完成又有异议只列异议那条（和项目页一样）；负责人取出卡时的名单。
 */
export function notDoneItems(a: MmAssistAction, res: unknown): string[] | null {
  if (a.type !== 'close_project') return null;
  const r = (res && typeof res === 'object' ? res : {}) as { ok?: boolean; items?: Array<{ kind: string; id: string; title: string; reason: string }> };
  if (r.ok !== false) return null;
  const items = Array.isArray(r.items) ? r.items : [];
  const objection = new Set(items.filter((i) => i.kind === 'objection').map((i) => i.id));
  const who = new Map((a.items ?? []).map((i) => [`${i.kind}:${i.id}`, i.who]));
  return items.filter((i) => !(i.kind === 'task' && objection.has(i.id))).slice(0, 20).map((i) => {
    const w = who.get(`${i.kind}:${i.id}`);
    return w ? i18nT('{title} · {reason} · 负责人 {who}', { title: i.title, reason: i.reason, who: w }) : i18nT('{title} · {reason}', { title: i.title, reason: i.reason });
  });
}

/** 执行完的一句话；name(id) 取人名 */
export function resultText(a: MmAssistAction, f: AssistForm, res: unknown, name: (id: string) => string): string {
  const r = (res && typeof res === 'object' ? res : {}) as Record<string, any>;
  switch (a.type) {
    case 'create_task': return i18nT('任务「{title}」已建好，下发给了{name}，等对方接收', { title: (f.title || '').trim(), name: name(String(r.assigneeId || f.assigneeId || '')) || '-' });
    case 'create_meeting': return i18nT('会议「{title}」已建好', { title: (f.title || '').trim() });
    case 'create_project': return i18nT('项目「{name}」已建好', { name: (f.name || '').trim() });
    case 'assign_task': return i18nT('已指派给{name}，等对方接收', { name: name(f.toId || '') || '-' });
    case 'accept_task': return i18nT('已接收，任务开始计时');
    case 'update_progress': {
      const pending = !!r.pendingProgress;
      if (f.kind === 'complete' || f.percent === 100) return pending ? i18nT('已标记完成，等任务负责人验收') : i18nT('已标记完成');
      return pending ? i18nT('进度 {n}% 已提交，等审批', { n: f.percent ?? 0 }) : i18nT('进度已更新为 {n}%', { n: f.percent ?? 0 });
    }
    case 'set_task_start': return f.start ? i18nT('开始日期已改为 {d}', { d: f.start }) : i18nT('已清掉开始日期');
    case 'request_change': return i18nT('已提交，等任务负责人复核');
    case 'delete_meeting': return Number(r.deletedTasks) ? i18nT('会议已删除（连同 {n} 项任务）', { n: Number(r.deletedTasks) }) : i18nT('会议已删除');
    case 'retry_meeting': return i18nT('已重新开始处理');
    case 'edit_project_members': return i18nT('项目成员已更新');
    case 'close_project': return r.ok ? i18nT('结项检查通过，项目进入结项中，正在生成总结报告')
      : i18nT('没有结项：还有 {n} 项没完成，项目仍在进行中', { n: notDoneItems(a, res)?.length ?? 0 });
    case 'generate_report': return i18nT('进度汇总报告已生成');
    case 'change_speaker': return i18nT('已改好 {n} 处发言人', { n: a.changes.length });
    case 'play_speaker_clip': return i18nT('「{name}」的片段已载入，正在播放', { name: a.speakerName });
    case 'mark_speaker': return a.kind === 'ignored' ? i18nT('已标为无效 / 杂音') : i18nT('已标为外部人员「{name}」', { name: (f.name || '').trim() });
    case 'dispute_segment': return i18nT('已退回主持人处理');
    case 'keep_disputed': return i18nT('已维持原样 {n} 段，发言人需要重新确认', { n: a.segments.length });
    case 'proxy_confirm': return (f.mode ?? a.mode) === 'skip' ? i18nT('已跳过 {name}', { name: a.personName }) : i18nT('已代 {name} 确认', { name: a.personName });
    case 'return_speech': return i18nT('已退回给 {name} 重新确认', { name: a.personName });
    case 'reorganize_minutes': return String(r.note || '') || i18nT('纪要已重新整理，请核对');
    case 'cancel_processing': return i18nT('已取消处理');
    case 'approve_summary': return i18nT('项目已归档');
    case 'regenerate_summary': return i18nT('总结报告已重新生成');
    default: return '';
  }
}

/** 执行完能点开的对象（新建的 / 办的那一个）；删除的没有 */
export function resultLink(a: MmAssistAction, res: unknown): MmLink | null {
  const r = (res && typeof res === 'object' ? res : {}) as Record<string, any>;
  switch (a.type) {
    case 'create_task': return typeof r.id === 'string' ? { kind: 'task', id: r.id } : null;
    case 'create_meeting': return typeof r.id === 'string' ? { kind: 'meeting', id: r.id } : null;
    case 'create_project': return typeof r.id === 'string' ? { kind: 'project', id: r.id } : null;
    case 'assign_task': case 'accept_task': case 'update_progress': case 'set_task_start': case 'request_change':
      return { kind: 'task', id: a.taskId };
    case 'retry_meeting': return { kind: 'meeting', id: a.meetingId };
    case 'edit_project_members': case 'close_project': case 'generate_report': case 'approve_summary': case 'regenerate_summary': return { kind: 'project', id: a.projectId };
    case 'change_speaker': case 'mark_speaker': case 'dispute_segment': case 'keep_disputed': case 'proxy_confirm': case 'return_speech': case 'reorganize_minutes': case 'cancel_processing':
      return { kind: 'meeting', id: a.meetingId };
    default: return null;
  }
}

/**
 * 原话里的英文 / 拼音名字（「liuyanze」「Liu Yanze」）→ 按拼音唯一对上的人；toPinyin 由调用方给（pinyin-pro 按需加载）。
 * 全拼或首字母都认；对上不止一个 / 一个也没有返回 null。
 */
export function matchByPinyin(said: string, people: Array<{ id: string; name: string; left?: boolean }>, toPinyin: (name: string) => string[]): string | null {
  const key = String(said || '').toLowerCase().replace(/[^a-z]/g, '');
  if (key.length < 2 || !/^[\sA-Za-z.'-]+$/.test(String(said || '').trim())) return null;
  const hit = people.filter((p) => {
    if (p.left) return false;
    let arr: string[] = [];
    try { arr = toPinyin(p.name).map((x) => String(x).toLowerCase()); } catch { return false; }
    return arr.length > 0 && (arr.join('') === key || arr.map((x) => x[0] || '').join('') === key);
  });
  return hit.length === 1 ? hit[0]!.id : null;
}
