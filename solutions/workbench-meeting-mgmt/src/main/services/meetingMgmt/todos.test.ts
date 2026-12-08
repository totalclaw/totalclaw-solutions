/**
 * 会议智能管理 · 首页待办（13 类）、紧急程度、提示语、任务提醒与计数。用演示数据（和原型同名）按身份核对。
 */
import { describe, expect, it } from 'vitest';
import { MM_DEFAULT_SETTINGS, type MmMeeting, type MmSettings } from '../../../shared/meetingMgmt/types';
import { buildDemoData, buildDemoOrg } from './demo';
import * as T from './todos';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime(); // 周一 10:00
const HOUR = 3_600_000;
const DAY = 86_400_000;

function input(now = NOW) {
  const data = buildDemoData(now);
  const settings: MmSettings = JSON.parse(JSON.stringify(MM_DEFAULT_SETTINGS));
  return { org: { ...buildDemoOrg(), source: 'demo' as const }, settings, ...data };
}

describe('提示语', () => {
  it('已等待 / 剩 / 逾期', () => {
    expect(T.waitedHint(NOW - 26 * HOUR, NOW)).toBe('已等待 1 天');
    expect(T.waitedHint(NOW - 5 * HOUR, NOW)).toBe('已等待 5 小时');
    expect(T.waitedHint(NOW - 60_000, NOW)).toBe('刚刚');
    expect(T.remainHint(NOW + 6 * HOUR, NOW)).toBe('剩 6 小时');
    expect(T.remainHint(NOW + 30 * HOUR, NOW)).toBe('剩 2 天');
    expect(T.overdueHint(2)).toBe('逾期 2 天');
    expect(T.dueHint('2026-11-14', NOW)).toBe('逾期 2 天');
    expect(T.dueHint('2026-11-16', NOW)).toBe('剩 14 小时');
    expect(T.dueHint('2026-11-19', NOW)).toBe('剩 3 天');
  });
});

describe('按身份算待办（演示数据）', () => {
  it('林晓：逾期任务、待裁决为紧急；确认发言剩 6 小时为今天；终审、确认方案为本周', () => {
    const todos = T.computeTodos(input(), 'linxiao', NOW);
    expect(todos.map((t) => [t.type, t.urgency, t.hint])).toEqual([
      ['update_progress', 'urgent', '逾期 2 天'],
      ['arbitrate', 'urgent', '已等待 1 天'],
      ['confirm_speech', 'today', '剩 6 小时'],
      ['confirm_plan', 'week', '已等待 2 天'],
      ['review_minutes', 'week', '已等待 5 小时'],
    ]);
    expect(todos.find((t) => t.type === 'arbitrate')).toMatchObject({ title: '主控芯片到货跟踪', link: { kind: 'task' }, group: 'task' });
    expect(todos.find((t) => t.type === 'arbitrate')!.subtitle).toContain('周婷与刘洋对截止日有分歧（2026-12-15 / 2026-12-20）');
    expect(todos.find((t) => t.type === 'review_minutes')).toMatchObject({ title: '数字化工厂周例会', link: { kind: 'meeting', id: 'mt_df_weekly' } });
    expect(todos.find((t) => t.type === 'confirm_plan')!.link).toEqual({ kind: 'meeting_plan', id: 'mt_east_plan' });
    expect(T.todoBadges(todos)).toEqual({ home: 5, meetings: 3, tasks: 2 });
  });

  it('吴刚：待指认、定稿待选择、待指定负责人、待更新进度（一周没更新）', () => {
    const types = T.computeTodos(input(), 'wugang', NOW).map((t) => t.type).sort();
    expect(types).toEqual(['assign_owner', 'assign_speaker', 'decide_tasks', 'update_progress']);
  });

  it('陈立峰待复核异议；郑凯待接收；孙浩待确认发言；周婷：自己在做的任务 + 异议在等项目负责人裁决的任务（写明在等谁）', () => {
    // 陈立峰主持的 A2 周会两小时前开过、还没上传 → 另有一条「待上传」
    expect(T.computeTodos(input(), 'chenlifeng', NOW).map((t) => t.type)).toEqual(['review_objection', 'upload_files']);
    expect(T.computeTodos(input(), 'zhengkai', NOW).map((t) => t.type)).toEqual(['accept_task']);
    // 孙浩：确认发言 + 他接收的「首件检验方案」（异议在等复核，2026-12-05 起也算他的待处理）
    expect(T.computeTodos(input(), 'sunhao', NOW).map((t) => t.type).sort()).toEqual(['confirm_speech', 'do_task']);
    // 我接收的任务除了已完成的都在待处理（2026-12-05）：在做的 + 异议在等裁决的（「主控芯片到货跟踪」）
    const zt = T.computeTodos(input(), 'zhouting', NOW);
    expect(zt.map((t) => [t.type, t.title]).sort()).toEqual([['do_task', 'A2 物料齐套确认'], ['do_task', '主控芯片到货跟踪']]);
    const doing = zt.find((t) => t.title === 'A2 物料齐套确认')!;
    expect([doing.urgency, doing.hint, doing.subtitle]).toEqual(['week', '剩 3 天', 'A2 量产导入项目 · 截止 2026-11-19 · 当前进度 40%']);
    expect(zt.find((t) => t.title === '主控芯片到货跟踪')!.subtitle).toMatch(/异议处理中，等 .+ 裁决/);
    expect(doing.link).toMatchObject({ kind: 'task' });
    expect(T.computeTodos(input(), null, NOW)).toEqual([]);
  });

  it('我接收的任务除了已完成 / 已取消都在待处理里，每项只出一次：未开始 / 进行中 → 我接收的任务；要催的只出「更新进度」；待接收出「待接收」；异议在等复核的也列出并写明在等谁', () => {
    const s = input();
    const mine = s.tasks.filter((t) => t.assigneeId === 'zhouting');
    const base = mine.find((t) => t.title === 'A2 物料齐套确认')!;
    const clone = (id: string, over: Partial<typeof base>) => ({ ...structuredClone(base), id, ...over });
    s.tasks.push(
      clone('x_ns', { status: 'not_started', percent: 0, due: '2026-12-30', progressLog: [], createdAt: NOW - HOUR, acceptedAt: NOW - HOUR }),
      clone('x_done', { status: 'done', percent: 100 }),
      clone('x_cx', { status: 'cancelled' }),
      clone('x_acc', { status: 'to_accept', percent: 0, due: '2026-12-30' }),
      clone('x_late', { status: 'in_progress', due: '2026-11-10' }),
      clone('x_obj', { status: 'in_progress', objection: { id: 'o9', kind: 'objection', target: 'time', reason: '来不及', suggestion: '延后', raisedBy: 'zhouting', raisedAt: NOW - 3600_000, prevStatus: 'in_progress', stage: 'review' } as any }),
      clone('x_acc_obj', { status: 'to_accept', objection: { id: 'o8', kind: 'objection', target: 'content', reason: '不归我', suggestion: '', raisedBy: 'zhouting', raisedAt: NOW - 3600_000, prevStatus: 'to_accept', stage: 'review' } as any }),
    );
    const byId = Object.fromEntries(T.computeTodos(s, 'zhouting', NOW).filter((t) => t.link.kind === 'task').map((t) => [t.link.id, t.type]));
    expect(byId.x_ns).toBe('do_task');
    expect(byId.x_acc).toBe('accept_task');
    expect(byId.x_late).toBe('update_progress');
    expect(byId.x_done).toBeUndefined();
    expect(byId.x_cx).toBeUndefined();
    expect(byId.x_obj).toBe('do_task');
    expect(byId.x_acc_obj).toBe('do_task');
    const obj = T.computeTodos(s, 'zhouting', NOW).find((t) => t.link.id === 'x_obj')!;
    expect(obj.subtitle).toMatch(/异议处理中，等 .+ 复核/);
    expect(obj.hint).toBe('已等待 1 小时');
    // 每项只出一次
    const ids = T.computeTodos(s, 'zhouting', NOW).filter((t) => t.link.kind === 'task').map((t) => t.link.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(T.computeTodos(s, 'zhouting', NOW).filter((t) => t.link.id === 'x_late')).toHaveLength(1);
    // 别人的任务不算
    expect(T.computeTodos(s, 'sunhao', NOW).some((t) => t.type === 'do_task' && String(t.link.id).startsWith('x_'))).toBe(false);
  });

  it('驳回待回应、处理失败、待审核总结也会出现；归档项目里的不算', () => {
    const s = input();
    const chip = s.tasks.find((t) => t.title === '主控芯片到货跟踪')!;
    chip.objection!.stage = 'dept_reply';
    // 驳回要回应的那项只出「异议回应」，不重复；另一项在做的照常
    expect(T.computeTodos(s, 'zhouting', NOW).map((t) => t.type)).toEqual(['dept_reply', 'do_task']);
    const weekly = s.meetings.find((m) => m.id === 'mt_a2_weekly')!;
    weekly.status = 'failed';
    weekly.process = { stage: 'transcribe', progress: 30, error: '没有检测到人声', finishedAt: NOW - HOUR, log: [] };
    const fail = T.computeTodos(s, 'chenlifeng', NOW).find((t) => t.type === 'retry_process')!;
    expect(fail.subtitle).toContain('没有检测到人声');
    const east = s.projects.find((p) => p.id === 'pj_east')!;
    east.status = 'closing';
    east.summary = { id: 'r', kind: 'summary', generatedAt: NOW - HOUR, markdown: '', stats: { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 } };
    expect(T.computeTodos(s, 'wugang', NOW).some((t) => t.type === 'review_report' && t.link.kind === 'project_summary')).toBe(true);
    east.status = 'archived';
    expect(T.computeTodos(s, 'wugang', NOW).filter((t) => ['review_report', 'assign_speaker', 'decide_tasks'].includes(t.type))).toEqual([]);
  });

  it('结项中但总结报告没生成出来 → 项目负责人有「总结报告未生成」待办（定位到总结页）；别人没有；有了报告就换成「报告审核」', () => {
    const s = input();
    const east = s.projects.find((p) => p.id === 'pj_east')!;
    east.status = 'closing';
    east.summary = undefined;
    east.closeCheck = { at: NOW - 3 * HOUR, ok: true, items: [] };
    const mine = T.computeTodos(s, east.ownerId, NOW).filter((t) => t.type === 'regen_report');
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ id: `regen_report:${east.id}`, title: east.name, link: { kind: 'project_summary', id: east.id }, at: NOW - 3 * HOUR, group: 'project' });
    expect(mine[0]!.hint).toContain('3');
    const other = s.org.people.find((p) => p.id !== east.ownerId)!.id;
    expect(T.computeTodos(s, other, NOW).some((t) => t.type === 'regen_report')).toBe(false);
    east.summary = { id: 'r', kind: 'summary', generatedAt: NOW - HOUR, markdown: '', stats: { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 } };
    expect(T.computeTodos(s, east.ownerId, NOW).map((t) => t.type).filter((x) => x === 'regen_report' || x === 'review_report')).toEqual(['review_report']);
  });

  it('会议开过了还没上传 → 主持人有「待上传」待办；还没到时间的不催；不是主持人的没有；上传后就没了', () => {
    const s = input();
    const weekly = s.meetings.find((m) => m.id === 'mt_a2_weekly')!;
    const host = weekly.hostId;
    const mine = (who: string) => T.computeTodos(s, who, NOW).filter((t) => t.type === 'upload_files' && t.link.id === weekly.id);
    weekly.status = 'pending_upload';
    weekly.time = NOW - 2 * DAY;
    const todo = mine(host);
    expect(todo).toHaveLength(1);
    expect(todo[0]).toMatchObject({ id: `upload_files:${weekly.id}`, title: weekly.title, link: { kind: 'meeting', id: weekly.id }, at: NOW - 2 * DAY, group: 'meeting' });
    expect(todo[0]!.subtitle).toContain('请上传录音或文字记录');
    const guest = weekly.attendeeIds.find((id) => id !== host)!;
    expect(mine(guest)).toEqual([]);
    weekly.time = NOW + HOUR; // 还没开
    expect(mine(host)).toEqual([]);
    weekly.time = NOW - 2 * DAY;
    weekly.status = 'processing';
    expect(mine(host)).toEqual([]);
  });

  it('确认发言：被退回的从退回时算；超时后显示已等待并算今天', () => {
    const s = input();
    const m = s.meetings.find((x) => x.id === 'mt_a2_review') as MmMeeting;
    const c = m.confirmations.find((x) => x.personId === 'sunhao')!;
    c.requestedAt = NOW - 30 * HOUR;
    const t = T.computeTodos(s, 'sunhao', NOW).find((x) => x.type === 'confirm_speech')!;
    expect([t.urgency, t.hint]).toEqual(['today', '已等待 1 天']);
    c.returnedAt = NOW - HOUR;
    c.requestedAt = NOW - HOUR;
    c.returnNote = '数字说错了';
    const r = T.computeTodos(s, 'sunhao', NOW).find((x) => x.type === 'confirm_speech')!;
    expect(r.subtitle).toContain('数字说错了');
    expect(r.hint).toBe('剩 23 小时');
  });

  it('待更新进度：逾期、快到期、一个跟踪周期没更新才出现；异议处理中不出现', () => {
    const s = input();
    const t = s.tasks.find((x) => x.title === 'MES 二期需求确认')!; // 赵磊：截止 +5 天，3 天前更新过
    expect(T.needsProgressUpdate(t, s.settings, NOW)).toBe(false);
    expect(T.needsProgressUpdate(t, s.settings, NOW + 4 * DAY)).toBe(true); // 快到期
    expect(T.needsProgressUpdate(t, { ...s.settings, trackCycleDays: 2 }, NOW)).toBe(true);
    const inspect = s.tasks.find((x) => x.title === '首件检验方案')!;
    expect(T.needsProgressUpdate(inspect, s.settings, NOW + 30 * DAY)).toBe(false);
  });
});

describe('任务提醒与计数', () => {
  it('我接收的：本周截止 / 已逾期；首页计数', () => {
    const s = input();
    const r = T.myTaskReminders(s, 'zhouting', NOW);
    expect(r.dueThisWeek.map((t) => t.title)).toEqual(['A2 物料齐套确认']);
    expect(r.overdue).toEqual([]);
    const lx = T.myTaskReminders(s, 'linxiao', NOW);
    expect(lx.overdue.map((t) => [t.title, t.overdue, t.overdueDays, t.deptName, t.ownerName, t.projectName])).toEqual([['上线培训计划编制', true, 2, '运营中心', '刘洋', '数字化工厂一期']]);
    expect(T.myTasksThisWeek(s, 'linxiao', NOW).map((t) => t.title)).toEqual(['上线培训计划编制']);
    const todos = T.computeTodos(s, 'linxiao', NOW);
    expect(T.homeCounts(todos, s, 'linxiao', 3, NOW)).toEqual({ todos: 5, dueToday: 0, overdue: 1, unread: 3 });
    expect(T.homeCounts(todos, s, 'zhouting', 0, NOW + 3 * DAY).dueToday).toBe(1);
  });
});

describe('人工环节的待办：「这段不是我」、离职发言人、外部人员不算没认出', () => {
  it('主持人：有段被标「不是我」→ 去处理（定位到第一段）；离职的人没确认 → 去代确认；外部人员 / 杂音不算待指认', () => {
    const s = input();
    const m = s.meetings.find((x) => x.status === 'pending_confirm' && x.confirmations.length >= 2)!;
    const host = m.hostId;
    const speaker = m.confirmations.find((c) => c.personId !== host)!.personId;
    const label = m.speakers.find((x) => x.personId === speaker)!.label;
    const seg = m.segments.find((g) => g.speakerLabel === label)!;
    seg.disputed = { by: speaker, at: NOW - 2 * HOUR };
    let todos = T.computeTodos(s, host, NOW).filter((t) => t.link.id === m.id);
    expect(todos.find((t) => t.type === 'resolve_dispute')).toMatchObject({ link: { kind: 'meeting', id: m.id, anchor: seg.id }, hint: '已等待 2 小时' });
    // 别人看不到这条
    expect(T.computeTodos(s, speaker, NOW).some((t) => t.type === 'resolve_dispute')).toBe(false);
    // 发言人离职、还没确认 → 代确认待办（在职时没有）
    expect(todos.some((t) => t.type === 'proxy_confirm')).toBe(false);
    m.confirmations.find((c) => c.personId === speaker)!.status = 'pending';
    s.org.people.find((p) => p.id === speaker)!.left = true;
    todos = T.computeTodos(s, host, NOW).filter((t) => t.link.id === m.id);
    expect(todos.find((t) => t.type === 'proxy_confirm')!.subtitle).toContain(s.org.people.find((p) => p.id === speaker)!.name);
    // 待指认：外部人员和杂音不算「没认出」
    const a: MmMeeting = { ...m, status: 'pending_assign', speakers: [{ label: 'S8', kind: 'external', externalName: '客户' }, { label: 'S9' }, { label: 'S7', kind: 'ignored' }] };
    s.meetings = [a];
    expect(T.computeTodos(s, host, NOW).find((t) => t.type === 'assign_speaker')!.subtitle).toContain('有 1 位发言人');
  });
});

describe('待跟进（我派发、等别人处理）', () => {
  const ids = (pid: string, s = input(), nudges = {}) => T.computeFollowups(s, pid, NOW, nudges).map((f) => f.id);

  it('主持人：等发言人确认（不含自己、已离职的人）；全是自己 / 离职的人就没有这一项', () => {
    const s = input();
    const m = s.meetings.find((x) => x.id === 'mt_a2_review')!;
    const f = T.computeFollowups(s, 'chenlifeng', NOW).find((x) => x.type === 'speech_confirm')!;
    const pending = m.confirmations.filter((c) => c.status === 'pending').map((c) => c.personId);
    expect(f.targets.map((x) => x.id).sort()).toEqual(pending.filter((id) => id !== 'chenlifeng').sort());
    expect(f).toMatchObject({ projectId: 'pj_a2', projectName: 'A2 量产导入项目', meetingId: 'mt_a2_review', meetingTitle: 'A2 试产问题复盘会' });
    // 主持人自己也是没确认的发言人：不算进「等别人」
    m.confirmations.push({ personId: 'chenlifeng', status: 'pending', requestedAt: NOW - HOUR });
    expect(T.computeFollowups(s, 'chenlifeng', NOW).find((x) => x.type === 'speech_confirm')!.targets.some((x) => x.id === 'chenlifeng')).toBe(false);
    // 其余没确认的人都离职了：只剩主持人自己的「代确认」待办，没有待跟进
    for (const id of pending) { const p = s.org.people.find((x) => x.id === id); if (p) (p as any).left = true; }
    expect(ids('chenlifeng', s)).not.toContain('speech_confirm:mt_a2_review');
  });

  it('超过确认时限 → 紧急；还在时限内显示剩多久', () => {
    const s = input();
    const f = T.computeFollowups(s, 'chenlifeng', NOW).find((x) => x.type === 'speech_confirm')!;
    expect(f.hint).toMatch(/^剩 /);
    const later = NOW + 3 * DAY;
    const g = T.computeFollowups(s, 'chenlifeng', later).find((x) => x.type === 'speech_confirm')!;
    expect(g.urgency).toBe('urgent');
    expect(g.hint).toMatch(/^已等待 /);
  });

  it('任务负责人：等接收 / 驳回待回应 / 逾期 / 一个周期没更新；接收人是我自己的任务、异议在复核或裁决中的都不算', () => {
    const s = input();
    const chip = s.tasks.find((t) => t.title === '主控芯片到货跟踪')!;
    const owner = chip.ownerId;
    // 裁决中：等项目负责人，不算我派发出去等对方的
    expect(ids(owner, s)).not.toContain(`dept_reply:${chip.id}`);
    expect(ids(owner, s).some((id) => id.endsWith(chip.id))).toBe(false);
    chip.objection!.stage = 'dept_reply';
    chip.objection!.review = { by: owner, at: NOW - 2 * HOUR, decision: 'reject', note: '' } as any;
    const dr = T.computeFollowups(s, owner, NOW).find((f) => f.id === `dept_reply:${chip.id}`)!;
    expect(dr).toMatchObject({ type: 'dept_reply', targets: [{ id: chip.assigneeId }], hint: '已等待 2 小时' });
    // 进行中、不逾期、刚更新过：不用跟进；一个跟踪周期没更新：等更新进度
    const t = s.tasks.find((x) => x.status === 'in_progress' && !x.objection && x.assigneeId !== x.ownerId)!;
    t.due = '2026-12-31';
    t.progressLog = [{ at: NOW - HOUR, by: t.assigneeId, percent: t.percent, note: '' } as any];
    expect(ids(t.ownerId, s)).not.toContain(`task_progress:${t.id}`);
    t.progressLog = [{ at: NOW - 30 * DAY, by: t.assigneeId, percent: t.percent, note: '' } as any];
    const tp = T.computeFollowups(s, t.ownerId, NOW).find((f) => f.id === `task_progress:${t.id}`)!;
    expect(tp.subtitle).toContain('30 天没更新进度');
    // 接收人就是任务负责人自己：不出现在待跟进
    t.assigneeId = t.ownerId;
    expect(ids(t.ownerId, s)).not.toContain(`task_progress:${t.id}`);
    // 接收人离职：催不了，不列
    const acc = s.tasks.find((x) => x.status === 'to_accept' && !x.objection)!;
    expect(ids(acc.ownerId, s)).toContain(`accept_task:${acc.id}`);
    (s.org.people.find((x) => x.id === acc.assigneeId) as any).left = true;
    expect(ids(acc.ownerId, s)).not.toContain(`accept_task:${acc.id}`);
  });

  it('归档项目里的不算；没有身份返回空', () => {
    const s = input();
    expect(ids('wugang', s)).toContain('plan_confirm:mt_east_plan');
    s.projects.find((p) => p.id === 'pj_east')!.status = 'archived';
    expect(ids('wugang', s)).not.toContain('plan_confirm:mt_east_plan');
    expect(T.computeFollowups(s, null, NOW)).toEqual([]);
  });

  it('催办记录：同一轮才算；一小时冷却；过了冷却不再带 nextNudgeAt', () => {
    const s = input();
    const id = 'plan_confirm:mt_east_plan';
    const since = s.meetings.find((m) => m.id === 'mt_east_plan')!.plan!.generatedAt;
    const at = NOW - 10 * 60_000;
    let f = T.computeFollowups(s, 'wugang', NOW, { [id]: { at, by: 'wugang', count: 2, since } }).find((x) => x.id === id)!;
    expect(f.nudge).toEqual({ at, byName: '吴刚', count: 2 });
    expect(f.nextNudgeAt).toBe(at + HOUR);
    f = T.computeFollowups(s, 'wugang', NOW + HOUR, { [id]: { at, by: 'wugang', count: 2, since } }).find((x) => x.id === id)!;
    expect(f.nudge?.count).toBe(2);
    expect(f.nextNudgeAt).toBeUndefined();
    // 上一轮的记录（since 对不上）：不算
    f = T.computeFollowups(s, 'wugang', NOW, { [id]: { at, by: 'wugang', count: 5, since: since - 1 } }).find((x) => x.id === id)!;
    expect(f.nudge).toBeUndefined();
    expect(f.nextNudgeAt).toBeUndefined();
  });

  it('待办也带上项目 / 会议', () => {
    const todos = T.computeTodos(input(), 'linxiao', NOW);
    const plan = todos.find((t) => t.type === 'confirm_plan')!;
    expect(plan).toMatchObject({ projectId: 'pj_east', projectName: '华东生产基地扩产', meetingId: 'mt_east_plan', meetingTitle: '扩产规划评审会' });
    const arb = todos.find((t) => t.type === 'arbitrate')!;
    expect(arb).toMatchObject({ projectId: 'pj_dfactory', meetingId: 'mt_df_kickoff', meetingTitle: '数字化工厂启动会' });
  });
});

describe('我的项目树：说明文字', () => {
  it('会议：按纪要状态说清走到哪、等谁；任务：等谁 / 进度 / 逾期 / 异议', () => {
    const s = input();
    const note = (id: string) => T.meetingNote(s.meetings.find((m) => m.id === id)!, s, NOW);
    expect(note('mt_east_plan')).toBe('等 林晓 确认执行方案（3 项任务）');
    expect(note('mt_a2_review')).toMatch(/^等 .+ 确认发言（已确认 3\/5）$/);
    expect(note('mt_df_weekly')).toBe('发言人已全部确认，等 林晓 终审纪要');
    const late = s.tasks.find((t) => t.title === '上线培训计划编制')!;
    expect(T.taskNote(late, s, NOW)).toMatch(/^逾期 2 天 · 林晓 负责 · 进度 30% · /);
    const chip = s.tasks.find((t) => t.title === '主控芯片到货跟踪')!;
    expect(T.taskNote(chip, s, NOW)).toBe('有分歧，等项目负责人 林晓 裁决');
    const acc = s.tasks.find((t) => t.status === 'to_accept' && !t.objection)!;
    expect(T.taskNote(acc, s, NOW)).toMatch(/^(逾期 \d+ 天 · )?等 .+ 接收$/);
  });
});

describe('任务视图带项目负责人（任务表「项目负责人」列）', () => {
  it('每个任务都带上所属项目的负责人姓名和部门；项目没了 / 负责人不在通讯录时不报错', () => {
    const inp = input();
    expect(inp.tasks.length).toBeGreaterThan(0);
    for (const t of inp.tasks) {
      const v = T.taskView(t, inp, NOW);
      const project = inp.projects.find((p) => p.id === t.projectId)!;
      const owner = inp.org.people.find((p) => p.id === project.ownerId)!;
      expect(v.projectOwnerId).toBe(project.ownerId);
      expect(v.projectOwnerName).toBe(owner.name);
      expect(v.projectOwnerDeptName).toBe(inp.org.depts.find((d) => d.id === owner.deptId)!.name);
    }
    // 演示数据里至少有两个项目、负责人不是同一个人（这一列确实按项目变）
    const owners = new Set(inp.tasks.map((t) => T.taskView(t, inp, NOW).projectOwnerName));
    expect(owners.size).toBeGreaterThan(1);

    const t0 = inp.tasks[0];
    expect(T.taskView({ ...t0, projectId: 'no-such-project' }, inp, NOW)).toMatchObject({ projectOwnerId: '', projectOwnerName: '', projectOwnerDeptName: '' });
    const gone = { ...inp, projects: inp.projects.map((p) => (p.id === t0.projectId ? { ...p, ownerId: 'nobody' } : p)) };
    expect(T.taskView(t0, gone, NOW)).toMatchObject({ projectOwnerId: 'nobody', projectOwnerName: '未知人员', projectOwnerDeptName: '' });
  });
});
