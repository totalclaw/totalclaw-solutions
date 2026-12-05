import { describe, expect, it } from 'vitest';
import type { MmFollowup, MmHomeView, MmMeeting, MmTodo } from '../../../shared/meetingMgmt/types';
import {
  applyScope, defaultOwnFilter, dueDayLabel, fmtDuration, fmtSize, fromLocalInput, greetingOf, groupFollowups, groupPeopleByDept, groupTodosByModule, homeRoleLabel, scopeOptions,
  isOwnSegment, lastProgressAt, meetingRoleLabel, precedingContextMap, speakerName, toLocalInput, topicBlocks, topicNo, type MmMeetingDetail,
} from './meetingUi';

const todo = (id: string, group: MmTodo['group'], urgency: MmTodo['urgency'], at = 0, type: MmTodo['type'] = 'confirm_speech'): MmTodo => ({
  id, type, title: id, subtitle: '', urgency, link: { kind: 'meeting', id }, at, group,
});

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '周例会', time: 0, source: 'zoom', hostId: 'u1', attendeeIds: ['u1', 'u2', 'u3'], createdBy: 'u1', createdAt: 0,
    status: 'pending_review', files: [], speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }, { label: 'S3' }],
    segments: [
      { id: 'a', start: 0, end: 5, speakerLabel: 'S1', text: '一' },
      { id: 'b', start: 6, end: 9, speakerLabel: 'S2', text: '二' },
      { id: 'c', start: 10, end: 12, speakerLabel: 'S3', text: '三' },
      { id: 'd', start: 13, end: 15, speakerLabel: 'S2', text: '四' },
    ],
    topics: [{ id: 't1', title: '上线范围', segmentIds: ['a', 'b', 'zz'] }],
    decisions: [], summaryLines: [], confirmations: [], taskIds: [], ...over,
  };
}
function detail(over: Partial<MmMeetingDetail> = {}, m: Partial<MmMeeting> = {}): MmMeetingDetail {
  return {
    meeting: meeting(m), projectName: '数字化工厂一期', projectStatus: 'active',
    names: { u1: { name: '李娜', deptName: '运营中心' }, u2: { name: '赵磊', deptName: '研发部' }, u3: { name: '孙浩', deptName: '质量部' } },
    my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [] }, confirm: { done: 0, total: 0 }, tasks: [], ...over,
  };
}

describe('首页身份胶囊', () => {
  const base = (over: Partial<MmHomeView>): MmHomeView => ({
    me: { person: { id: 'u1', name: '林晓', deptId: 'd1' }, isAdmin: true, canCreateProject: true }, greetingName: '林晓',
    counts: { todos: 0, dueToday: 0, overdue: 0, unread: 0 }, todos: [], myTasksThisWeek: [], projects: [], recentMeetings: [], notices: [], followups: [], projectTree: [], ...over,
  });
  it('负责的项目优先显示项目负责人（原型 01 右上角）', () => {
    expect(homeRoleLabel(base({ projects: [{ id: 'p', name: 'A2', status: 'active', done: 0, total: 0, overdue: 0, ownerName: '林晓' }] }))).toBe('项目负责人');
  });
  it('否则按手上的待办推断', () => {
    expect(homeRoleLabel(base({ todos: [todo('x', 'meeting', 'today', 0, 'review_minutes')] }))).toBe('主持人');
    expect(homeRoleLabel(base({ todos: [todo('x', 'task', 'today', 0, 'accept_task')] }))).toBe('部门负责人');
    expect(homeRoleLabel(base({}))).toBe('管理员');
    expect(homeRoleLabel(base({ me: { person: null, isAdmin: false, canCreateProject: false } }))).toBe('项目成员');
  });
});

describe('格式', () => {
  it('问候语按钟点', () => {
    expect(greetingOf(8)).toBe('早上好');
    expect(greetingOf(12)).toBe('中午好');
    expect(greetingOf(15)).toBe('下午好');
    expect(greetingOf(21)).toBe('晚上好');
    expect(greetingOf(2)).toBe('晚上好');
  });
  it('截止日：今天 / 明天 / 周几', () => {
    const now = new Date(2026, 10, 11, 10).getTime(); // 2026-11-11 周三
    expect(dueDayLabel('2026-11-11', now)).toEqual({ day: '今天', md: '11-11' });
    expect(dueDayLabel('2026-11-12', now)).toEqual({ day: '明天', md: '11-12' });
    expect(dueDayLabel('2026-11-13', now)).toEqual({ day: '周五', md: '11-13' });
    expect(dueDayLabel('bad', now)).toEqual({ day: '', md: 'bad' });
  });
  it('时长 / 大小 / 时间输入框互转', () => {
    expect(fmtDuration(52 * 60)).toBe('52 分钟');
    expect(fmtDuration(67 * 60)).toBe('1 小时 07 分');
    expect(fmtDuration(0)).toBe('');
    expect(fmtSize(3 * 1024 * 1024)).toBe('3.0 MB');
    const ms = new Date(2026, 10, 9, 14, 0).getTime();
    expect(toLocalInput(ms)).toBe('2026-11-09T14:00');
    expect(fromLocalInput('2026-11-09T14:00')).toBe(ms);
    expect(Number.isNaN(fromLocalInput(''))).toBe(true);
  });
  it('议题序号：中文界面用一二三', () => {
    expect(topicNo(0)).toBe('一');
    expect(topicNo(9)).toBe('十');
    expect(topicNo(11)).toBe('十二');
    expect(topicNo(20)).toBe('二十一');
  });
});

describe('会议详情', () => {
  it('议题分块：丢掉不存在的段；没归到议题的收进「其他发言」；列出发言人', () => {
    const blocks = topicBlocks(detail());
    expect(blocks.map((b) => b.id)).toEqual(['t1', '__rest']);
    expect(blocks[0].segmentIds).toEqual(['a', 'b']);
    expect(blocks[0].speakers).toEqual(['李娜', '赵磊']);
    expect(blocks[1].title).toBe('其他发言');
    expect(blocks[1].segmentIds).toEqual(['c', 'd']);
    expect(blocks[1].speakers).toEqual(['未识别 S3', '赵磊']);
  });
  it('没有议题时全部发言一块', () => {
    const blocks = topicBlocks(detail({}, { topics: [] }));
    expect(blocks).toHaveLength(1);
    expect(blocks[0].title).toBe('全部发言');
  });
  it('本人段：myLabels 或指认到本人', () => {
    const d = detail({ my: { isHost: false, isSpeaker: true, isPlanOwner: false, myLabels: ['S3'] } });
    expect(isOwnSegment(d, 'S3', 'u9')).toBe(true);
    expect(isOwnSegment(d, 'S2', 'u2')).toBe(true);
    expect(isOwnSegment(d, 'S1', 'u2')).toBe(false);
    expect(speakerName(d, 'S1')).toBe('李娜');
  });
  it('身份胶囊：方案阶段的任务负责人优先，其次主持人', () => {
    expect(meetingRoleLabel(detail({ my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: [] } }), 'u1')).toBe('主持人');
    expect(meetingRoleLabel(detail({ my: { isHost: true, isSpeaker: false, isPlanOwner: true, myLabels: [] } }, { status: 'plan_confirm' }), 'u1')).toBe('任务负责人');
    expect(meetingRoleLabel(detail(), 'u3')).toBe('参会人');
    expect(meetingRoleLabel(detail(), 'u9')).toBe('项目成员');
  });
  it('处理进度最后动静：事件 > 日志 > 开始时间', () => {
    const p = { stage: 'transcribe' as const, progress: 10, startedAt: 100, log: [{ at: 200, text: 'x' }] };
    expect(lastProgressAt(p)).toBe(200);
    expect(lastProgressAt(p, 300)).toBe(300);
    expect(lastProgressAt(undefined)).toBeUndefined();
  });
  it('发言确认默认只看本人：待确认时非主持人默认开启，主持人未确认时开启、确认后切回全部', () => {
    const confPending = [{ personId: 'u1', status: 'pending' as const }, { personId: 'u2', status: 'pending' as const }];
    const confHostDone = [{ personId: 'u1', status: 'confirmed' as const }, { personId: 'u2', status: 'pending' as const }];
    expect(defaultOwnFilter(detail({ my: { isHost: false, isSpeaker: true, isPlanOwner: false, myLabels: ['S2'] } }, { status: 'pending_confirm', confirmations: confPending }), 'u2')).toBe(true);
    expect(defaultOwnFilter(detail({ my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: ['S1'] } }, { status: 'pending_confirm', confirmations: confPending }), 'u1')).toBe(true);
    expect(defaultOwnFilter(detail({ my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: ['S1'] } }, { status: 'pending_confirm', confirmations: confHostDone }), 'u1')).toBe(false);
    expect(defaultOwnFilter(detail({ my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [] } }, { status: 'pending_confirm', confirmations: confPending }), 'u9')).toBe(false);
    expect(defaultOwnFilter(detail({ my: { isHost: false, isSpeaker: true, isPlanOwner: false, myLabels: ['S2'] } }, { status: 'pending_review', confirmations: confHostDone }), 'u2')).toBe(false);
  });
  it('紧邻前情上文：按时间序取本人每段前 1~2 条非本人发言；连续本人发言不重复、跨 3 条以上截最近 2 条', () => {
    const segs = [
      { id: 's7', start: 70, end: 75, speakerLabel: 'S2', text: '我第4段' },
      { id: 's0', start: 0, end: 5, speakerLabel: 'S2', text: '我开场' },
      { id: 's1', start: 10, end: 15, speakerLabel: 'S1', text: '别人1' },
      { id: 's2', start: 20, end: 25, speakerLabel: 'S3', text: '别人2' },
      { id: 's3', start: 30, end: 35, speakerLabel: 'S1', text: '别人3' },
      { id: 's4', start: 40, end: 45, speakerLabel: 'S2', text: '我第2段' },
      { id: 's5', start: 50, end: 55, speakerLabel: 'S2', text: '我第3段连着说' },
      { id: 's6', start: 60, end: 65, speakerLabel: 'S1', text: '别人4' },
    ];
    const d = detail({ my: { isHost: false, isSpeaker: true, isPlanOwner: false, myLabels: ['S2'] } }, { segments: segs });
    const map = precedingContextMap(d, 'u2');
    expect(map.get('s0')).toBeUndefined();
    expect(map.get('s4')?.map((s) => s.id)).toEqual(['s2', 's3']);
    expect(map.get('s5')).toBeUndefined();
    expect(map.get('s7')?.map((s) => s.id)).toEqual(['s6']);
  });
});

describe('人员按部门分组', () => {
  const src = {
    depts: [{ id: 'd1', name: '研发部', leaderIds: [] }, { id: 'd2', name: '采购部', leaderIds: [] }],
    people: [
      { id: 'a', name: '赵磊', deptId: 'd1' }, { id: 'b', name: '周婷', deptId: 'd2' },
      { id: 'c', name: '离职者', deptId: 'd1', left: true }, { id: 'e', name: '外援', deptId: 'dx' },
    ],
  };
  it('不含离职；没有部门的归「其他」；搜索只留命中的', () => {
    expect(groupPeopleByDept(src).map((g) => [g.name, g.people.map((p) => p.id)])).toEqual([['研发部', ['a']], ['采购部', ['b']], ['其他', ['e']]]);
    expect(groupPeopleByDept(src, '周').map((g) => g.name)).toEqual(['采购部']);
  });
});

describe('首页待办按所属模块分组（groupTodosByModule，2026-12-05 不按状态分）', () => {
  const list: MmTodo[] = [
    todo('a', 'meeting', 'week', 5, 'confirm_speech'), todo('b', 'meeting', 'today', 9, 'confirm_speech'), todo('c', 'meeting', 'week', 3, 'assign_speaker'),
    todo('d', 'task', 'urgent', 1, 'update_progress'), todo('e', 'task', 'week', 2, 'update_progress'), todo('f', 'task', 'week', 4, 'review_objection'),
    todo('g', 'task', 'urgent', 7, 'arbitrate'), todo('h', 'meeting', 'week', 1, 'confirm_speech'), todo('i', 'project', 'week', 2, 'review_report'),
  ];
  it('会议 / 任务 / 项目三组（和页签同序，只出有事项的）；有紧急的组标红；各种类型混在同一模块组里', () => {
    const r = groupTodosByModule(list);
    expect(r.map((g) => g.key)).toEqual(['meeting', 'task', 'project']);
    expect(r.map((g) => g.title)).toEqual(['会议', '任务', '项目']);
    expect(r.map((g) => g.urgent)).toEqual([false, true, false]);
    expect(r.reduce((n, g) => n + g.items.length, 0)).toBe(9);
    expect(groupTodosByModule(list.filter((t) => t.group !== 'meeting')).map((g) => g.key)).toEqual(['task', 'project']);
  });
  it('组内：紧急 → 今天 → 本周，同级等得久的（at 小）在前', () => {
    const r = groupTodosByModule(list);
    expect(r.find((g) => g.key === 'meeting')!.items.map((t) => t.id)).toEqual(['b', 'h', 'c', 'a']);
    expect(r.find((g) => g.key === 'task')!.items.map((t) => t.id)).toEqual(['d', 'g', 'e', 'f']);
  });
  it('空 / 非数组不炸', () => {
    expect(groupTodosByModule([])).toEqual([]);
    expect(groupTodosByModule(undefined)).toEqual([]);
  });
});

describe('首页按项目、会议筛选（scopeOptions / applyScope）', () => {
  const x = (projectId?: string, projectName?: string, meetingId?: string, meetingTitle?: string) => ({ projectId, projectName, meetingId, meetingTitle });
  const items = [
    x('p1', '数字化工厂', 'm1', '周例会'), x('p1', '数字化工厂', 'm1', '周例会'), x('p1', '数字化工厂', 'm2', '启动会'),
    x('p2', 'A2', 'm3', '周例会'), x('p2', 'A2'), x(),
  ];
  it('项目：只列有事项的，带件数，按出现先后（事项已按紧急排好）；没项目的事项不算', () => {
    expect(scopeOptions(items, '').projects).toEqual([{ id: 'p1', label: '数字化工厂', count: 3 }, { id: 'p2', label: 'A2', count: 2 }]);
    expect(scopeOptions([...items].reverse(), '').projects.map((p) => p.id)).toEqual(['p2', 'p1']);
  });
  it('会议：没选项目时带项目名（同名会议分得清）；选了项目只列这个项目的、不带项目名', () => {
    expect(scopeOptions(items, '').meetings).toEqual([
      { id: 'm1', label: '周例会 · 数字化工厂', count: 2 }, { id: 'm2', label: '启动会 · 数字化工厂', count: 1 }, { id: 'm3', label: '周例会 · A2', count: 1 },
    ]);
    expect(scopeOptions(items, 'p1').meetings).toEqual([{ id: 'm1', label: '周例会', count: 2 }, { id: 'm2', label: '启动会', count: 1 }]);
  });
  it('同一个项目里两场同名会议：后面的编号', () => {
    const same = [x('p1', 'P', 'a', '周会'), x('p1', 'P', 'b', '周会')];
    expect(scopeOptions(same, 'p1').meetings.map((m) => m.label)).toEqual(['周会', '周会 (2)']);
  });
  it('applyScope：项目、会议各自过滤；选了会议时没有会议的事项不出', () => {
    expect(applyScope(items, { projectId: '', meetingId: '' })).toHaveLength(6);
    expect(applyScope(items, { projectId: 'p2', meetingId: '' })).toHaveLength(2);
    expect(applyScope(items, { projectId: 'p2', meetingId: 'm3' })).toHaveLength(1);
    expect(applyScope(items, { projectId: '', meetingId: 'm1' })).toHaveLength(2);
    expect(applyScope(undefined, { projectId: 'p1', meetingId: '' })).toEqual([]);
  });
});

describe('首页待跟进分组（groupFollowups）', () => {
  const f = (id: string, type: MmFollowup['type'], urgency: MmFollowup['urgency'], since: number): MmFollowup => ({
    id: `${type}:${id}`, type, title: id, subtitle: '', targets: [{ id: 'u', name: 'U' }], urgency, hint: '', since, link: { kind: 'task', id }, projectId: 'p', projectName: 'P',
  });
  it('有紧急的组在前，其余按流程（发言 → 方案 → 接收 → 驳回 → 逾期 → 进度）；组内紧急在前、等得久的在前', () => {
    const r = groupFollowups([
      f('a', 'task_progress', 'week', 5), f('b', 'accept_task', 'week', 9), f('c', 'accept_task', 'today', 20), f('d', 'speech_confirm', 'week', 1),
      f('e', 'accept_task', 'week', 3), f('g', 'task_overdue', 'urgent', 2), f('h', 'plan_confirm', 'urgent', 8),
    ]);
    expect(r.map((g) => g.key)).toEqual(['plan_confirm', 'task_overdue', 'speech_confirm', 'accept_task', 'task_progress']);
    expect(r.map((g) => g.title)).toEqual(['等确认方案', '任务逾期', '等确认发言', '等接收任务', '等更新进度']);
    expect(r.find((g) => g.key === 'accept_task')!.items.map((x) => x.title)).toEqual(['c', 'e', 'b']);
    expect(groupFollowups(undefined)).toEqual([]);
  });
});
