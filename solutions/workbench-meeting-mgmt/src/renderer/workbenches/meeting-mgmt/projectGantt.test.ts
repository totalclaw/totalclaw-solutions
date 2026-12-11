/**
 * 项目甘特图纯逻辑（2026-12-02）：分组、条的起止、逾期虚线、完成标记、时间范围对齐、自动刻度、刻度行。
 * 日期一律用本地时间构造（截止日 'YYYY-MM-DD' 是本地日期）。
 */
import { describe, expect, it } from 'vitest';
import { addDays, autoScale, buildGantt, dayDiff, dayStart, ganttTicks, monthBands, parseDay } from './projectGantt';

const at = (y: number, mo: number, d: number, h = 0) => new Date(y, mo - 1, d, h).getTime();
const day = (y: number, mo: number, d: number) => new Date(y, mo - 1, d).getTime();
const NOW = at(2026, 12, 16, 10); // 周三

function task(p: Record<string, any>): any {
  return {
    id: 't', projectId: 'p1', meetingId: 'm1', planItemId: '', deptId: 'd1', assigneeId: 'u1', ownerId: 'u9', title: '任务', standard: '',
    due: '', status: 'in_progress', percent: 0, createdAt: at(2026, 12, 1, 9), objectionHistory: [], progressLog: [], events: [], reminders: {},
    overdue: false, overdueDays: 0, projectName: 'A2', meetingTitle: '', deptName: '研发部', assigneeName: '周婷', ownerName: '陈立峰', ...p,
  };
}
const meetings = [
  { id: 'm2', title: '第 2 次周例会', time: at(2026, 12, 10, 9), status: 'pending_confirm' as const },
  { id: 'm1', title: '第 1 次周例会', time: at(2026, 11, 20, 14), status: 'dispatched' as const },
  { id: 'm0', title: '没派任务的会', time: at(2026, 12, 1, 10), status: 'ended' as const },
];
const tasks = [
  task({ id: 't1', meetingId: 'm1', title: '样机评审', createdAt: at(2026, 11, 21, 9), due: '2026-12-05', status: 'done', doneAt: at(2026, 12, 3, 17), percent: 100 }),
  task({ id: 't2', meetingId: 'm1', title: '主控芯片到货', createdAt: at(2026, 11, 21, 10), due: '2026-12-12', overdue: true, overdueDays: 4, percent: 40 }),
  task({ id: 't7', meetingId: 'm1', title: '截止早于下发', createdAt: at(2026, 12, 2, 9), due: '2026-11-30', overdue: true, overdueDays: 16 }),
  task({ id: 't3', meetingId: 'm2', title: '没有截止日', createdAt: at(2026, 12, 10, 11), due: '', status: 'to_accept' }),
  task({ id: 't4', meetingId: 'm2', title: '作业指导书', createdAt: at(2026, 12, 11, 9), due: '2026-12-20', objection: { stage: 'arbitration' }, percent: 60 }),
  task({ id: 't5', meetingId: 'm2', title: '已取消', status: 'cancelled', due: '2026-12-30' }),
  task({ id: 't6', meetingId: 'mX', title: '别处来的任务', createdAt: at(2026, 12, 14, 9), due: '2026-12-18' }),
];

describe('项目甘特图（2026-12-02）', () => {
  it('日期工具：本地零点、解析截止日、按日历加减天、天数差', () => {
    expect(dayStart(at(2026, 12, 16, 23))).toBe(day(2026, 12, 16));
    expect(parseDay('2026-12-05')).toBe(day(2026, 12, 5));
    expect(parseDay('')).toBeNull();
    expect(parseDay('下周')).toBeNull();
    expect(addDays(day(2026, 12, 30), 3)).toBe(day(2027, 1, 2));
    expect(dayDiff(day(2026, 11, 30), day(2026, 12, 2))).toBe(2);
  });

  it('按会议分组（按开会时间排）：每场会下面是它派的任务；不属于这些会议的归到最后一组；已取消的不画', () => {
    const g = buildGantt(meetings, tasks, NOW, 'day');
    expect(g.groups.map((x) => x.meeting?.id ?? null)).toEqual(['m1', 'm0', 'm2', null]);
    expect(g.groups[0]!.tasks.map((b) => b.id)).toEqual(['t1', 't2', 't7']);
    expect(g.groups[1]!.tasks).toEqual([]);
    expect(g.groups[1]!.span).toBeNull();
    expect(g.groups[2]!.tasks.map((b) => b.id)).toEqual(['t3', 't4']);
    expect(g.groups[3]!.tasks.map((b) => b.id)).toEqual(['t6']);
    expect(g.groups.flatMap((x) => x.tasks).some((b) => b.id === 't5')).toBe(false);
    expect(g.groups[0]).toMatchObject({ done: 1, overdue: 2 });
  });

  it('条：下发那天 → 截止那天（含当天）；没有截止日画到今天并标出；截止早于下发至少画一天；完成那天打标记；拖着没完成的从截止画虚线到今天', () => {
    const g = buildGantt(meetings, tasks, NOW, 'day');
    const bar = (id: string) => g.groups.flatMap((x) => x.tasks).find((b) => b.id === id)!;
    expect(bar('t1')).toMatchObject({ start: day(2026, 11, 21), end: day(2026, 12, 6), noDue: false, doneDay: day(2026, 12, 3), tone: 'ok', percent: 100 });
    expect(bar('t1').lateUntil).toBeUndefined();
    expect(bar('t2')).toMatchObject({ start: day(2026, 11, 21), end: day(2026, 12, 13), lateUntil: day(2026, 12, 17), tone: 'bad', percent: 40 });
    expect(bar('t2').doneDay).toBeUndefined();
    expect(bar('t3')).toMatchObject({ start: day(2026, 12, 10), end: day(2026, 12, 17), noDue: true, tone: 'muted' });
    expect(bar('t3').lateUntil).toBeUndefined();
    expect(bar('t7')).toMatchObject({ start: day(2026, 12, 2), end: day(2026, 12, 3) });
    expect(bar('t4')).toMatchObject({ end: day(2026, 12, 21), tone: 'warn' });
    expect(bar('t4').lateUntil).toBeUndefined();
    // 今天截止、还没完成：不算拖延（截止当天还没过）
    const dueToday = buildGantt([], [task({ id: 'x', due: '2026-12-16' })], NOW, 'day').groups[0]!.tasks[0]!;
    expect(dueToday.lateUntil).toBeUndefined();
    // 过了截止日但主进程不算逾期（待接收 / 异议处理中）：不画逾期虚线，和顶上的「逾期 N」一致
    const notLate = buildGantt([], [
      task({ id: 'a', due: '2026-12-10', status: 'to_accept', overdue: false, overdueDays: 0 }),
      task({ id: 'o', due: '2026-12-10', objection: { stage: 'review' }, overdue: false, overdueDays: 0 }),
    ], NOW, 'day').groups[0]!.tasks;
    expect(notLate.map((b) => [b.id, b.lateUntil, b.tone])).toEqual([['a', undefined, 'muted'], ['o', undefined, 'warn']]);
    // 异议已解决：不再标黄
    expect(buildGantt([], [task({ id: 'y', due: '2026-12-20', objection: { stage: 'resolved' } })], NOW, 'day').groups[0]!.tasks[0]!.tone).toBe('brand');
  });

  it('2.5.2：选了起始日期的任务从起始日期画起（不是建任务那天）；起始日期不合法 / 没有的按下发那天', () => {
    const now = at(2026, 12, 11, 10);
    const g = buildGantt([], [
      task({ id: 'a', title: '下周开工', createdAt: at(2026, 12, 11, 9), start: '2026-12-15', due: '2026-12-19' }),
      task({ id: 'b', title: '没选起始', createdAt: at(2026, 12, 8, 9), due: '2026-12-19' }),
      task({ id: 'c', title: '起始写坏了', createdAt: at(2026, 12, 9, 9), start: 'abc', due: '2026-12-19' }),
    ], now, 'day');
    const bar = (id: string) => g.groups.flatMap((x) => x.tasks).find((t) => t.id === id)!;
    expect(bar('a').start).toBe(parseDay('2026-12-15'));
    expect(bar('a').end).toBe(addDays(parseDay('2026-12-19')!, 1));
    expect(bar('b').start).toBe(dayStart(at(2026, 12, 8, 9)));
    expect(bar('c').start).toBe(dayStart(at(2026, 12, 9, 9)));
  });

  it('会议行的总览条覆盖开会那天和这场会全部任务（含逾期虚线）', () => {
    const g = buildGantt(meetings, tasks, NOW, 'day');
    expect(g.groups[0]!.span).toEqual({ start: day(2026, 11, 20), end: day(2026, 12, 17) });
    expect(g.groups[2]!.span).toEqual({ start: day(2026, 12, 10), end: day(2026, 12, 21) });
  });

  it('时间范围：前后留白后，按天 / 按周对齐到周一，按月对齐到 1 号；今天一定在范围里', () => {
    const d = buildGantt(meetings, tasks, NOW, 'day');
    expect(d.from).toBe(day(2026, 11, 16)); // 11-20 往前 2 天 = 11-18（周三）→ 周一 11-16
    expect(d.to).toBe(day(2026, 12, 28)); // 12-21 往后 3 天 = 12-24（周四）→ 下周一 12-28
    expect(d.days).toBe(42);
    expect(d.today).toBe(day(2026, 12, 16));
    const m = buildGantt(meetings, tasks, NOW, 'month');
    expect(m.from).toBe(day(2026, 11, 1));
    expect(m.to).toBe(day(2027, 1, 1));
    const empty = buildGantt([], [], NOW, 'week');
    expect(empty.groups).toEqual([]);
    expect(empty.from).toBeLessThanOrEqual(empty.today);
    expect(empty.to).toBeGreaterThan(empty.today);
  });

  it('自动刻度：一个半月内按天，七个月内按周，再长按月', () => {
    expect(autoScale(meetings, tasks, NOW)).toBe('day');
    const long = [task({ id: 'l', meetingId: 'mX', createdAt: at(2026, 9, 1), due: '2026-12-20' })];
    expect(autoScale([], long, NOW)).toBe('week');
    const longer = [task({ id: 'l', meetingId: 'mX', createdAt: at(2026, 1, 5), due: '2026-12-20' })];
    expect(autoScale([], longer, NOW)).toBe('month');
  });

  it('刻度行：月份带按月切开（首尾被范围截断）；按天每天一格标周末；按周每个周一一格；按月不出第二行', () => {
    expect(monthBands(day(2026, 11, 16), day(2026, 12, 28))).toEqual([
      { start: day(2026, 11, 16), end: day(2026, 12, 1), label: '2026-11' },
      { start: day(2026, 12, 1), end: day(2026, 12, 28), label: '2026-12' },
    ]);
    const dt = ganttTicks(day(2026, 11, 16), day(2026, 11, 30), 'day');
    expect(dt).toHaveLength(14);
    expect(dt[0]).toEqual({ at: day(2026, 11, 16), label: '16', weekend: false });
    expect(dt.filter((t) => t.weekend).map((t) => t.label)).toEqual(['21', '22', '28', '29']);
    expect(ganttTicks(day(2026, 11, 16), day(2026, 12, 14), 'week').map((t) => t.label)).toEqual(['11/16', '11/23', '11/30', '12/7']);
    expect(ganttTicks(day(2026, 11, 1), day(2027, 1, 1), 'month')).toEqual([]);
  });
});
