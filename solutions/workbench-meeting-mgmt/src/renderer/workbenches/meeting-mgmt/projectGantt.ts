/**
 * 项目甘特图的纯逻辑（2026-12-02）：会议是里程碑（开会那天一个菱形），任务是条（下发那天 → 截止那天，含截止当天）。
 * 按会议分组：每场会议下面是它派发出去的任务；不属于本项目任何一场会议的任务归到最后一组。
 * 时间都按本地日期算（截止日 'YYYY-MM-DD' 本来就是本地日期）；单测见 projectGantt.test.ts。
 */
import type { MmMeetingStatus, MmTaskView } from '../../../shared/meetingMgmt/types';

export type GanttScale = 'day' | 'week' | 'month';
/** 每天多宽（px） */
export const GANTT_PX: Record<GanttScale, number> = { day: 30, week: 12, month: 4 };
const DAY = 86_400_000;

export interface GanttMeetingInput { id: string; title: string; time: number; status: MmMeetingStatus }
export interface GanttTask {
  id: string;
  title: string;
  /** 下发那天（本地零点） */
  start: number;
  /** 截止那天的第二天零点（条画到截止当天为止）；没有截止日 = 画到今天，noDue */
  end: number;
  noDue: boolean;
  /** 完成那天（本地零点） */
  doneDay?: number;
  /** 截止那天还没完成、到今天还拖着：从截止画一段虚线到今天 */
  lateUntil?: number;
  percent: number;
  tone: 'ok' | 'bad' | 'warn' | 'brand' | 'muted';
  task: MmTaskView;
}
export interface GanttGroup {
  /** null = 不属于本项目任何一场会议的任务 */
  meeting: (GanttMeetingInput & { day: number }) | null;
  tasks: GanttTask[];
  /** 这组任务覆盖的时间段（会议那天也算进去），画一条浅色的总览条 */
  span: { start: number; end: number } | null;
  done: number;
  overdue: number;
}
export interface GanttModel {
  from: number;
  /** 不含 */
  to: number;
  days: number;
  today: number;
  groups: GanttGroup[];
}

/** 本地零点 */
export function dayStart(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
/** 'YYYY-MM-DD' → 本地零点；不合法返回 null */
export function parseDay(s: string | undefined | null): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  if (!m) return null;
  const t = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  return Number.isFinite(t) ? t : null;
}
/** 加减天数（按日历走，不受夏令时影响） */
export function addDays(ms: number, n: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
}
/** 两个本地零点之间差几天 */
export function dayDiff(a: number, b: number): number {
  return Math.round((b - a) / DAY);
}

function taskTone(t: MmTaskView): GanttTask['tone'] {
  if (t.status === 'done') return 'ok';
  if (t.objection && t.objection.stage !== 'resolved') return 'warn';
  if (t.overdue) return 'bad';
  if (t.status === 'to_accept') return 'muted';
  return 'brand';
}

/** 起点对齐：日 / 周刻度对齐到周一，月刻度对齐到 1 号；终点同理往后补齐 */
function snapFrom(ms: number, scale: GanttScale): number {
  const d = new Date(ms);
  if (scale === 'month') return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const back = (d.getDay() + 6) % 7; // 周一 = 0
  return addDays(dayStart(ms), -back);
}
function snapTo(ms: number, scale: GanttScale): number {
  const d = new Date(ms);
  if (scale === 'month') return new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
  const fwd = (7 - ((d.getDay() + 6) % 7)) % 7;
  return addDays(dayStart(ms), fwd);
}

export function buildGantt(meetings: GanttMeetingInput[], tasks: MmTaskView[], now: number, scale: GanttScale): GanttModel {
  const today = dayStart(now);
  const live = tasks.filter((t) => t.status !== 'cancelled');
  const toBar = (t: MmTaskView): GanttTask => {
    // 条的起点 = 任务的起始日期（2.5.2，用户问「甘特图用了起始时间么」：原来一律按建任务 / 下发那天画，选了起始日期的任务对不上）；
    // 没选的（方案派发的、老数据）按下发那天 —— 和任务表「任务时间」、任务详情「起始日期」同一个规则（pagesLogic.taskStartYmd）
    const start = parseDay(t.start) ?? dayStart(t.createdAt || now);
    const due = parseDay(t.due);
    let end = due !== null ? addDays(due, 1) : Math.max(addDays(today, 1), addDays(start, 1));
    if (end <= start) end = addDays(start, 1);
    const doneDay = t.status === 'done' && t.doneAt ? dayStart(t.doneAt) : undefined;
    // 逾期虚线跟主进程的逾期判定走（t.overdue：只有未开始 / 进行中、过了截止日才算），和顶上的「逾期 N」、悬停的「逾期 N 天」一致；
    // 待接收、异议处理中的任务过了截止日也不画（那时不算部门负责人拖延）
    const lateUntil = t.overdue && due !== null && t.status !== 'done' && today >= end ? addDays(today, 1) : undefined;
    return { id: t.id, title: t.title, start, end, noDue: due === null, doneDay, lateUntil, percent: Math.max(0, Math.min(100, Math.round(t.percent || 0))), tone: taskTone(t), task: t };
  };
  const sortBars = (a: GanttTask, b: GanttTask) => a.start - b.start || a.end - b.end || a.title.localeCompare(b.title);
  const mkGroup = (meeting: GanttGroup['meeting'], list: MmTaskView[]): GanttGroup => {
    const bars = list.map(toBar).sort(sortBars);
    const points = [
      ...bars.flatMap((b) => [b.start, b.end, ...(b.lateUntil ? [b.lateUntil] : [])]),
      ...(meeting ? [meeting.day, addDays(meeting.day, 1)] : []),
    ];
    return {
      meeting,
      tasks: bars,
      span: bars.length ? { start: Math.min(...points), end: Math.max(...points) } : null,
      done: list.filter((t) => t.status === 'done').length,
      overdue: list.filter((t) => t.overdue && t.status !== 'done').length,
    };
  };
  const ids = new Set(meetings.map((m) => m.id));
  const groups = [...meetings]
    .sort((a, b) => a.time - b.time || a.title.localeCompare(b.title))
    .map((m) => mkGroup({ ...m, day: dayStart(m.time) }, live.filter((t) => t.meetingId === m.id)));
  const orphans = live.filter((t) => !ids.has(t.meetingId));
  if (orphans.length) groups.push(mkGroup(null, orphans));

  const points = [today, addDays(today, 1), ...groups.flatMap((g) => [...(g.span ? [g.span.start, g.span.end] : []), ...(g.meeting ? [g.meeting.day] : [])])];
  const from = snapFrom(addDays(Math.min(...points), -2), scale);
  const to = snapTo(addDays(Math.max(...points), 3), scale);
  return { from, to, days: dayDiff(from, to), today, groups };
}

/** 跨度自动挑刻度：一个半月内按天，七个月内按周，再长按月 */
export function autoScale(meetings: GanttMeetingInput[], tasks: MmTaskView[], now: number): GanttScale {
  const g = buildGantt(meetings, tasks, now, 'day');
  return g.days <= 50 ? 'day' : g.days <= 220 ? 'week' : 'month';
}

/** 顶行：月份（跨度、文字 'YYYY-MM'） */
export function monthBands(from: number, to: number): Array<{ start: number; end: number; label: string }> {
  const out: Array<{ start: number; end: number; label: string }> = [];
  let cur = from;
  while (cur < to) {
    const d = new Date(cur);
    const next = Math.min(new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(), to);
    out.push({ start: cur, end: next, label: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` });
    cur = next;
  }
  return out;
}

/** 第二行刻度：按天 = 每天的日号（周末标出）；按周 = 每个周一 'M/D'；按月不出 */
export function ganttTicks(from: number, to: number, scale: GanttScale): Array<{ at: number; label: string; weekend?: boolean }> {
  if (scale === 'month') return [];
  const out: Array<{ at: number; label: string; weekend?: boolean }> = [];
  for (let t = from; t < to; t = addDays(t, scale === 'day' ? 1 : 7)) {
    const d = new Date(t);
    out.push(scale === 'day'
      ? { at: t, label: String(d.getDate()), weekend: d.getDay() === 0 || d.getDay() === 6 }
      : { at: t, label: `${d.getMonth() + 1}/${d.getDate()}` });
  }
  return out;
}
