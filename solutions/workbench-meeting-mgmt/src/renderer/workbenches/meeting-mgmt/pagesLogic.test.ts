import { describe, expect, it } from 'vitest';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import {
  applyTaskFilter, blockerView, buildChanges, dedupeBlockers, changeLog, defaultDrawerTab, dueRangeOf, eventText, filterTasks, fuzzyIncludes, initialChanges, orderTasks,
  nameOf, paginate, pct, pickUrl, projectRole, projectStepIndex, ratioPct, resolveProjectLink, sortTasks, taskBucket, taskStatusKey,
  taskFilterOptions, taskLongStatus, taskOwnerIds, taskRole, taskShortStatus, taskTone, type TaskFilter,
} from './pagesLogic';

function task(p: Partial<MmTaskView> & { id: string }): MmTaskView {
  return {
    projectId: 'p1', meetingId: 'm1', planItemId: 'i1', deptId: 'd1', assigneeId: 'u1', ownerId: 'u2',
    title: p.id, standard: '', due: '2026-12-01', status: 'not_started', percent: 0, createdAt: 1,
    objectionHistory: [], progressLog: [], events: [], reminders: {},
    overdue: false, overdueDays: 0, projectName: 'A2', meetingTitle: '周例会', deptName: '采购部', assigneeName: '周婷', ownerName: '刘洋',
    ...p,
  } as MmTaskView;
}
const objection = (stage: 'review' | 'dept_reply' | 'arbitration' | 'resolved') => ({
  id: 'o1', kind: 'objection' as const, target: 'time' as const, reason: '供应商晚到', suggestion: '延到 12-20', suggestedDue: '2026-12-20',
  raisedBy: 'u1', raisedAt: 10, prevStatus: 'to_accept' as const, stage,
});

describe('任务状态与分组', () => {
  it('异议处理中：短状态按阶段、长状态带「异议处理中」、红色、进「需要处理」', () => {
    const t = task({ id: 'a', status: 'in_progress', objection: objection('arbitration') });
    expect(taskShortStatus(t)).toBe('待裁决');
    expect(taskLongStatus(t)).toBe('异议处理中 · 待裁决');
    expect(taskTone(t)).toBe('bad');
    expect(taskBucket(t)).toBe('action');
    expect(taskShortStatus(task({ id: 'b', objection: objection('review') }))).toBe('待复核');
  });

  it('已结束的异议不算处理中', () => {
    const t = task({ id: 'a', status: 'in_progress', objection: objection('resolved') });
    expect(taskShortStatus(t)).toBe('进行中');
    expect(taskBucket(t)).toBe('doing');
  });

  it('表格不分组后的行顺序：需要处理（待接收 / 异议处理中）→ 进行中（未开始 / 进行中）→ 已结束（完成 / 取消），每档内逾期在前', () => {
    const list = [
      task({ id: 'done', status: 'done' }),
      task({ id: 'ns', status: 'not_started', due: '2026-12-20' }),
      task({ id: 'cx', status: 'cancelled' }),
      task({ id: 'ip-late', status: 'in_progress', overdue: true, due: '2026-12-30' }),
      task({ id: 'obj', status: 'in_progress', objection: { stage: 'review' } as MmTaskView['objection'] }),
      task({ id: 'accept', status: 'to_accept' }),
    ];
    const ids = orderTasks(list).map((t) => t.id);
    expect(new Set(ids.slice(0, 2))).toEqual(new Set(['accept', 'obj']));
    expect(ids.slice(2, 4)).toEqual(['ip-late', 'ns']);
    expect(new Set(ids.slice(4))).toEqual(new Set(['done', 'cx']));
    expect(orderTasks([])).toEqual([]);
  });

  it('组内排序：逾期在前，其次截止早的在前，结束的最后', () => {
    const sorted = sortTasks([
      task({ id: 'late', due: '2026-12-30' }),
      task({ id: 'done', status: 'done', due: '2026-01-01' }),
      task({ id: 'over', due: '2026-12-31', overdue: true, overdueDays: 2 }),
      task({ id: 'early', due: '2026-11-20' }),
    ]);
    expect(sorted.map((t) => t.id)).toEqual(['over', 'early', 'late', 'done']);
  });

  it('搜索：标题、来源会议、部门、人名都能命中', () => {
    const list = [task({ id: 'x', title: '主控芯片到货跟踪' }), task({ id: 'y', title: '夹具', assigneeName: '吴刚', deptName: '生产部' })];
    expect(filterTasks(list, '芯片').map((t) => t.id)).toEqual(['x']);
    expect(filterTasks(list, '吴刚').map((t) => t.id)).toEqual(['y']);
    expect(filterTasks(list, '  ')).toHaveLength(2);
  });
});

describe('异议调整与抽屉', () => {
  it('调整表单按异议建议的截止日预填，只提交改了的字段', () => {
    const t = task({ id: 'a', title: '主控芯片到货跟踪', standard: '到货 200 套', due: '2026-12-15', objection: objection('arbitration') });
    const init = initialChanges(t);
    expect(init.due).toBe('2026-12-20');
    expect(buildChanges(init, t)).toEqual({ due: '2026-12-20' });
    expect(buildChanges({ title: ' 主控芯片到货跟踪 ', standard: '到货 200 套', due: '2026-12-15' }, t)).toBeUndefined();
    expect(buildChanges({ title: '新标题', standard: '', due: '' }, t)).toEqual({ title: '新标题' });
  });

  it('轮到我处理异议 / 有处理中的异议时默认打开「异议与变更」', () => {
    const plain = task({ id: 'a' });
    expect(defaultDrawerTab(plain, { progress: true })).toBe('detail');
    expect(defaultDrawerTab(plain, { arbitrate: true })).toBe('objection');
    expect(defaultDrawerTab(task({ id: 'b', objection: objection('review') }), {})).toBe('objection');
  });

  it('变更记录只留异议相关事件、新的在前，文案按动作', () => {
    const log = changeLog([
      { at: 1, by: 'u1', action: 'created' },
      { at: 2, by: 'u1', action: 'objection_raised', note: '时间节点' },
      { at: 3, by: 'u2', action: 'review_reject' },
      { at: 4, by: 'u1', action: 'escalated' },
      { at: 5, by: 'u1', action: 'progress' },
    ]);
    expect(log.map((e) => e.action)).toEqual(['escalated', 'review_reject', 'objection_raised']);
    expect(eventText(log[0])).toBe('不接受驳回，提交裁决');
    expect(eventText({ action: 'review_reject' })).toBe('复核：驳回');
  });

  it('名字表兼容字符串和 { name } 两种写法', () => {
    expect(nameOf({ u1: '周婷', u2: { name: '刘洋', deptName: '计划部' } }, 'u2')).toBe('刘洋');
    expect(nameOf({ u1: '周婷' }, 'u1')).toBe('周婷');
    expect(nameOf({}, 'u9', '某人')).toBe('某人');
    expect(nameOf(undefined, 'u9')).toBe('u9');
  });
});

describe('身份胶囊上的角色', () => {
  it('任务：轮到谁处理显示谁，否则按部门负责人 → 任务负责人 → 项目负责人 → 项目成员', () => {
    const t = { assigneeId: 'u1', ownerId: 'u2' };
    expect(taskRole(t, 'u5', 'u5', { arbitrate: true })).toBe('项目负责人');
    expect(taskRole(t, 'u2', 'u5', { review: true })).toBe('任务负责人');
    expect(taskRole(t, 'u1', 'u5', { accept: true })).toBe('部门负责人');
    expect(taskRole(t, 'u1', 'u5')).toBe('部门负责人');
    expect(taskRole(t, 'u2', 'u5')).toBe('任务负责人');
    expect(taskRole(t, 'u5', 'u5')).toBe('项目负责人');
    expect(taskRole(t, 'u9', 'u5')).toBe('项目成员');
    expect(taskRole(t, undefined, 'u5')).toBe('');
  });
  it('项目：负责人 / 成员 / 都不是', () => {
    const p = { ownerId: 'u5', memberIds: ['u5', 'u1'] };
    expect(projectRole(p, 'u5')).toBe('项目负责人');
    expect(projectRole(p, 'u1')).toBe('项目成员');
    expect(projectRole(p, 'u9')).toBe('');
    expect(projectRole(null, 'u5')).toBe('');
  });
});

describe('项目', () => {
  it('状态进度条下标', () => {
    expect(projectStepIndex('active')).toBe(0);
    expect(projectStepIndex('closing')).toBe(1);
    expect(projectStepIndex('archived')).toBe(2);
  });

  it('结项前需处理：逾期任务标「逾期」去查看，异议去处理，会议去会议页', () => {
    const tasks = [{ id: 't1', overdue: true }, { id: 't2', overdue: false }];
    expect(blockerView({ kind: 'task', id: 't1', title: '', reason: '' }, tasks)).toMatchObject({ chip: '逾期', tone: 'bad', link: { kind: 'task', id: 't1' } });
    expect(blockerView({ kind: 'task', id: 't2', title: '', reason: '' }, tasks).chip).toBe('未完成');
    expect(blockerView({ kind: 'objection', id: 't3', title: '', reason: '' }, tasks)).toMatchObject({ chip: '异议', action: '去处理', link: { kind: 'task', id: 't3' } });
    expect(blockerView({ kind: 'meeting', id: 'm1', title: '', reason: '' })).toMatchObject({ link: { kind: 'meeting', id: 'm1' } });
    const arb = [{ id: 't5', overdue: false, objection: { ...objection('arbitration') } }];
    expect(blockerView({ kind: 'objection', id: 't5', title: '', reason: '' }, arb, { canArbitrate: true }).action).toBe('去裁决');
    expect(blockerView({ kind: 'objection', id: 't5', title: '', reason: '' }, arb).action).toBe('去处理');
  });

  it('结项清单：同一任务的「未完成」与「异议」只留异议', () => {
    const items = dedupeBlockers([
      { kind: 'task', id: 't1', title: 'a', reason: '任务状态：进行中' },
      { kind: 'objection', id: 't1', title: 'a', reason: '异议处理中' },
      { kind: 'task', id: 't2', title: 'b', reason: '任务状态：进行中' },
      { kind: 'meeting', id: 'm1', title: 'c', reason: '' },
    ]);
    expect(items.map((i) => `${i.kind}:${i.id}`)).toEqual(['objection:t1', 'task:t2', 'meeting:m1']);
    expect(dedupeBlockers(undefined)).toEqual([]);
  });

  it('首页链接 → 项目与页签', () => {
    expect(resolveProjectLink({ kind: 'project', id: 'p1' })).toEqual({ projectId: 'p1', tab: 'gantt' });
    expect(resolveProjectLink({ kind: 'project_summary', id: 'p1' })).toEqual({ projectId: 'p1', tab: 'summary' });
    expect(resolveProjectLink({ kind: 'report', id: 'p1', anchor: 'r9' })).toEqual({ projectId: 'p1', reportId: 'r9', tab: 'reports' });
    expect(resolveProjectLink({ kind: 'task', id: 't1' })).toBeNull();
    expect(resolveProjectLink(undefined)).toBeNull();
  });
});

describe('通用', () => {
  it('百分比夹在 0~100', () => {
    expect(pct(62.4)).toBe(62);
    expect(pct(130)).toBe(100);
    expect(pct('x')).toBe(0);
    expect(ratioPct(16, 18)).toBe(89);
    expect(ratioPct(0, 0)).toBe(0);
  });

  it('分页越界自动夹住', () => {
    const list = Array.from({ length: 20 }, (_, i) => i);
    expect(paginate(list, 1, 8)).toMatchObject({ pages: 3, page: 1, rows: [0, 1, 2, 3, 4, 5, 6, 7] });
    expect(paginate(list, 9, 8)).toMatchObject({ page: 3, rows: [16, 17, 18, 19] });
    expect(paginate([], 1, 8)).toMatchObject({ pages: 1, page: 1, rows: [] });
  });

  it('链接返回值兼容字符串 / { url }', () => {
    expect(pickUrl('http://a')).toBe('http://a');
    expect(pickUrl({ url: 'http://b' })).toBe('http://b');
    expect(pickUrl({ link: 'http://c' })).toBe('http://c');
    expect(pickUrl(null)).toBe('');
  });
});

describe('任务页筛选（2026-12-02）', () => {
  const F = (p: Partial<TaskFilter> = {}): TaskFilter => ({ projectId: '', meetingId: '', name: '', assigneeId: '', ownerId: '', dueFrom: '', dueTo: '', status: '', ...p });
  const list = [
    task({ id: 'a', title: '主控芯片到货跟踪', projectId: 'p1', projectName: 'A2', meetingId: 'm1', meetingTitle: '周例会', assigneeId: 'u1', assigneeName: '周婷', deptName: '采购部', due: '2026-12-10', owners: [{ id: 'u2', name: '刘洋' }] }),
    task({ id: 'b', title: '首件检验方案', projectId: 'p1', projectName: 'A2', meetingId: 'm2', meetingTitle: '启动会', assigneeId: 'u3', assigneeName: '孙浩', deptName: '', due: '2026-11-22', ownerId: 'u2', ownerIds: ['u2', 'u7'], owners: [{ id: 'u2', name: '刘洋' }, { id: 'u7', name: '陈立峰' }] }),
    task({ id: 'c', title: 'Supplier audit report', projectId: 'p2', projectName: '工厂一期', meetingId: 'm3', meetingTitle: 'Kickoff', assigneeId: 'u1', assigneeName: '周婷', deptName: '采购部', due: '', ownerId: 'u9', ownerName: '林晓' }),
  ];

  it('模糊匹配：整串包含 / 每个词都包含 / 字按顺序出现；忽略大小写和空白；中英阿马越都能找', () => {
    expect(fuzzyIncludes('首件检验方案', '检验')).toBe(true);
    expect(fuzzyIncludes('首件检验方案', '首件方案')).toBe(true); // 按顺序出现
    expect(fuzzyIncludes('首件检验方案', '方案 首件')).toBe(true); // 每个词都包含（顺序不限）
    expect(fuzzyIncludes('首件检验方案', '方案首件')).toBe(false); // 连写就要按顺序
    expect(fuzzyIncludes('首件检验方案', '首件 合同')).toBe(false);
    expect(fuzzyIncludes('Supplier audit report', 'AUDIT  rep')).toBe(true);
    expect(fuzzyIncludes('Supplier audit report', 'sar')).toBe(true);
    expect(fuzzyIncludes('Supplier audit report', 'zz')).toBe(false);
    expect(fuzzyIncludes('تقرير تدقيق المورد', 'تدقيق')).toBe(true);
    expect(fuzzyIncludes('Laporan audit pembekal', 'laporan pembekal')).toBe(true);
    expect(fuzzyIncludes('Báo cáo kiểm toán nhà cung cấp', 'kiểm toán')).toBe(true);
    expect(fuzzyIncludes('anything', '   ')).toBe(true);
  });

  it('近 N 天 = 今天往前 N 天（含今天）；未来 N 天 = 今天往后；跨月、按本地日期', () => {
    const now = new Date(2026, 11, 2, 23, 30).getTime();
    expect(dueRangeOf(7, now)).toEqual({ dueFrom: '2026-11-26', dueTo: '2026-12-02' });
    expect(dueRangeOf(30, now)).toEqual({ dueFrom: '2026-11-03', dueTo: '2026-12-02' });
    expect(dueRangeOf(-7, now)).toEqual({ dueFrom: '2026-12-02', dueTo: '2026-12-08' });
    expect(dueRangeOf(1, now)).toEqual({ dueFrom: '2026-12-02', dueTo: '2026-12-02' });
  });

  it('各项条件同时生效；截止区间两端都算；没有截止日的任务在设了区间时不算在内', () => {
    const ids = (f: TaskFilter) => applyTaskFilter(list, f).map((t) => t.id);
    expect(ids(F())).toEqual(['a', 'b', 'c']);
    expect(ids(F({ projectId: 'p1' }))).toEqual(['a', 'b']);
    expect(ids(F({ projectId: 'p1', meetingId: 'm2' }))).toEqual(['b']);
    expect(ids(F({ assigneeId: 'u1' }))).toEqual(['a', 'c']);
    expect(ids(F({ ownerId: 'u7' }))).toEqual(['b']); // 多位任务负责人里的任何一位
    expect(ids(F({ ownerId: 'u9' }))).toEqual(['c']); // 老数据只有 ownerId
    expect(ids(F({ name: '芯片 跟踪' }))).toEqual(['a']);
    expect(ids(F({ dueFrom: '2026-11-22', dueTo: '2026-12-10' }))).toEqual(['a', 'b']);
    expect(ids(F({ dueFrom: '2026-11-23' }))).toEqual(['a']);
    expect(ids(F({ dueTo: '2026-11-22' }))).toEqual(['b']);
    // skip：除了截止日期都满足的（算「被日期挡住」的件数）
    expect(applyTaskFilter(list, F({ assigneeId: 'u1', dueFrom: '2026-12-11' }), ['due']).map((t) => t.id)).toEqual(['a', 'c']);
    expect(taskOwnerIds(list[1]!)).toEqual(['u2', 'u7']);
    expect(taskOwnerIds(list[2]!)).toEqual(['u9']);
  });

  it('下拉选项：会议跟着项目、负责人 / 派发人跟着项目 + 会议，带件数；名称和日期不影响选项', () => {
    const o = taskFilterOptions(list, F({ projectId: 'p1', name: '不存在的名字', dueFrom: '2030-01-01' }));
    expect(o.meetings).toEqual([{ id: 'm1', label: '周例会', count: 1 }, { id: 'm2', label: '启动会', count: 1 }]);
    expect(o.assignees).toEqual([{ id: 'u1', label: '周婷 · 采购部', count: 1 }, { id: 'u3', label: '孙浩', count: 1 }]);
    expect(o.owners).toEqual([{ id: 'u2', label: '刘洋', count: 2 }, { id: 'u7', label: '陈立峰', count: 1 }]);
    const m2 = taskFilterOptions(list, F({ projectId: 'p1', meetingId: 'm2' }));
    expect(m2.meetings.map((x) => x.id)).toEqual(['m1', 'm2']); // 会议下拉不被自己筛掉
    expect(m2.assignees.map((x) => x.id)).toEqual(['u3']);
    // 老主进程不带 owners：单个负责人用 ownerName
    expect(taskFilterOptions(list, F({ projectId: 'p2' })).owners).toEqual([{ id: 'u9', label: '林晓', count: 1 }]);
  });
});

describe('任务页 · 状态筛选（2026-12-02 表头「状态」）', () => {
  const F = (p: Partial<TaskFilter> = {}): TaskFilter => ({ projectId: '', meetingId: '', name: '', assigneeId: '', ownerId: '', dueFrom: '', dueTo: '', status: '', ...p });
  const list = [
    task({ id: 'ip', status: 'in_progress', projectId: 'p1', meetingId: 'm1' }),
    task({ id: 'arb', status: 'in_progress', objection: { stage: 'arbitration' } as MmTaskView['objection'], projectId: 'p1', meetingId: 'm1' }),
    task({ id: 'rev', status: 'not_started', objection: { stage: 'review' } as MmTaskView['objection'], projectId: 'p1', meetingId: 'm2' }),
    task({ id: 'solved', status: 'in_progress', objection: { stage: 'resolved' } as MmTaskView['objection'], projectId: 'p2', meetingId: 'm3' }),
    task({ id: 'acc', status: 'to_accept', projectId: 'p2', meetingId: 'm3' }),
    task({ id: 'ok', status: 'done', projectId: 'p2', meetingId: 'm3' }),
  ];

  it('状态键：异议处理中按阶段分开（和「状态」列文字一致），异议已解决按原状态', () => {
    expect(list.map((t) => [t.id, taskStatusKey(t), taskShortStatus(t)])).toEqual([
      ['ip', 'in_progress', '进行中'],
      ['arb', 'objection_arbitration', '待裁决'],
      ['rev', 'objection_review', '待复核'],
      ['solved', 'in_progress', '进行中'],
      ['acc', 'to_accept', '待接收'],
      ['ok', 'done', '已完成'],
    ]);
  });

  it('按状态筛；下拉按流程先后、带件数，跟着项目 / 会议走，不受其它条件（含自己）影响', () => {
    expect(applyTaskFilter(list, F({ status: 'in_progress' })).map((t) => t.id)).toEqual(['ip', 'solved']);
    expect(applyTaskFilter(list, F({ status: 'objection_review' })).map((t) => t.id)).toEqual(['rev']);
    expect(applyTaskFilter(list, F({ status: 'in_progress' }), ['status'])).toHaveLength(list.length);
    const all = taskFilterOptions(list, F({ status: 'done', name: 'zzz' })).statuses;
    expect(all.map((o) => [o.id, o.label, o.count])).toEqual([
      ['to_accept', '待接收', 1],
      ['objection_review', '待复核', 1],
      ['objection_arbitration', '待裁决', 1],
      ['in_progress', '进行中', 2],
      ['done', '已完成', 1],
    ]);
    expect(taskFilterOptions(list, F({ projectId: 'p1' })).statuses.map((o) => o.id)).toEqual(['objection_review', 'objection_arbitration', 'in_progress']);
    expect(taskFilterOptions(list, F({ projectId: 'p1', meetingId: 'm2' })).statuses.map((o) => o.id)).toEqual(['objection_review']);
    // 老调用方不带 status 字段也照常
    const legacy = { projectId: '', meetingId: '', name: '', assigneeId: '', ownerId: '', dueFrom: '', dueTo: '' } as TaskFilter;
    expect(applyTaskFilter(list, legacy)).toHaveLength(list.length);
  });
});
