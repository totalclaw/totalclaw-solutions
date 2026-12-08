/**
 * 会议智能管理 · 看板（需求 3）：谁能看什么、总览 / 部门 / 任务三个维度的数、项目筛选（含「未挂项目」）、其他部门。
 * 演示组织是一级部门，这里另造一个三级部门的小组织核对「部门负责人看自己部门 + 全部下级」和合计。
 */
import { describe, expect, it } from 'vitest';
import type { MmOrg, MmProject, MmTask, MmTaskStatus } from '../../../shared/meetingMgmt/types';
import { MM_BOARD_NO_PROJECT, MM_BOARD_OTHER_DEPT } from '../../../shared/meetingMgmt/board';
import { buildDemoData, buildDemoOrg } from './demo';
import { boardScopeFor, computeBoard, deptWithDescendants } from './board';
import { isTaskOverdue } from './rules';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime(); // 2026-11-16

function demo() {
  const data = buildDemoData(NOW);
  return { org: { ...buildDemoOrg(), source: 'demo' as const }, ...data };
}

// ── 三级部门：总部 hq → 研发中心 rd → 前端组 fe / 后端组 be；市场部 mk 是另一条线 ──
const ORG: MmOrg = {
  source: 'demo',
  depts: [
    { id: 'hq', name: '总部', leaderIds: ['boss'] },
    { id: 'rd', name: '研发中心', parentId: 'hq', leaderIds: ['rdlead'] },
    { id: 'fe', name: '前端组', parentId: 'rd', leaderIds: ['felead'] },
    { id: 'be', name: '后端组', parentId: 'rd', leaderIds: ['belead', 'gone'] },
    { id: 'mk', name: '市场部', parentId: 'hq', leaderIds: ['mklead'] },
  ],
  people: [
    { id: 'boss', name: '王总', deptId: 'hq' },
    { id: 'rdlead', name: '研发负责人', deptId: 'rd' },
    { id: 'felead', name: '前端负责人', deptId: 'fe' },
    { id: 'belead', name: '后端负责人', deptId: 'be' },
    { id: 'gone', name: '已离职', deptId: 'be', left: true },
    { id: 'mklead', name: '市场负责人', deptId: 'mk' },
    { id: 'staff', name: '普通员工', deptId: 'fe' },
  ],
};
const PROJECTS: MmProject[] = [
  { id: 'p1', name: '一号项目', desc: '', ownerId: 'boss', memberIds: [], status: 'active', createdAt: 0, createdBy: 'boss', weeklyReports: [] } as MmProject,
];
let seq = 0;
function task(deptId: string, status: MmTaskStatus, o: Partial<MmTask> = {}): MmTask {
  seq += 1;
  return {
    id: `t${seq}`, projectId: 'p1', meetingId: '', planItemId: '', deptId, assigneeId: 'staff', ownerId: 'boss', ownerIds: ['boss'],
    title: `任务${seq}`, standard: '', due: '2026-12-31', status, percent: status === 'done' ? 100 : 0, createdAt: 0,
    objectionHistory: [], progressLog: [], events: [], reminders: {},
    ...o,
  } as MmTask;
}
const TASKS: MmTask[] = [
  task('rd', 'in_progress', { percent: 40 }),
  task('fe', 'done'),
  task('fe', 'in_progress', { percent: 50, due: '2026-11-10' }), // 逾期
  task('be', 'to_accept'),
  task('be', 'not_started', { projectId: '' }), // 没挂项目
  task('be', 'cancelled'), // 不计
  task('mk', 'in_progress', { percent: 20 }),
  task('ghost-dept', 'not_started'), // 部门不在通讯录
];
const input = { org: ORG, tasks: TASKS, projects: PROJECTS };

describe('谁能看什么', () => {
  it('管理员 / 管理层看全公司；部门负责人看自己部门 + 全部下级；别人没有看板', () => {
    expect(boardScopeFor(ORG, 'staff', { isAdmin: true, isManager: false })).toEqual({ all: true });
    expect(boardScopeFor(ORG, 'staff', { isAdmin: false, isManager: true })).toEqual({ all: true });
    expect(boardScopeFor(ORG, 'rdlead', { isAdmin: false, isManager: false })).toEqual({ all: false, deptIds: ['rd', 'fe', 'be'], leadDeptIds: ['rd'] });
    expect(boardScopeFor(ORG, 'felead', { isAdmin: false, isManager: false })).toEqual({ all: false, deptIds: ['fe'], leadDeptIds: ['fe'] });
    expect(boardScopeFor(ORG, 'boss', { isAdmin: false, isManager: false })).toEqual({ all: false, deptIds: ['hq', 'rd', 'fe', 'be', 'mk'], leadDeptIds: ['hq'] });
    expect(boardScopeFor(ORG, 'staff', { isAdmin: false, isManager: false })).toBeNull();
    expect(boardScopeFor(ORG, '', { isAdmin: false, isManager: false })).toBeNull();
  });

  it('同时负责两条线：两边的下级都算、不重复；上下级成环不死循环', () => {
    const org: MmOrg = { ...ORG, depts: ORG.depts.map((d) => (d.id === 'mk' ? { ...d, leaderIds: ['rdlead'] } : d)) };
    expect(boardScopeFor(org, 'rdlead', { isAdmin: false, isManager: false })).toEqual({ all: false, deptIds: ['rd', 'fe', 'be', 'mk'], leadDeptIds: ['rd', 'mk'] });
    const loop: MmOrg = { ...ORG, depts: [{ id: 'a', name: 'A', parentId: 'b', leaderIds: ['x'] }, { id: 'b', name: 'B', parentId: 'a', leaderIds: [] }] };
    expect(deptWithDescendants(loop, 'a')).toEqual(['a', 'b']);
    const b = computeBoard({ org: loop, tasks: [], projects: [] }, { all: true }, NOW);
    expect(b.depts.map((r) => r.deptId).sort()).toEqual(['a', 'b']);
  });
});

describe('全公司', () => {
  const b = computeBoard(input, { all: true }, NOW);

  it('总览：已取消的不计，逾期和任务页同一口径，完成率 / 平均进度按任务算', () => {
    expect(b.overview).toEqual({
      total: 7, toAccept: 1, notStarted: 2, inProgress: 3, pendingApproval: 0, done: 1, overdue: 1,
      completionRate: Math.round((1 / 7) * 100), avgPercent: Math.round((40 + 100 + 50 + 0 + 0 + 20 + 0) / 7),
    });
    expect(b.scope).toEqual({ all: true, deptIds: [], deptNames: [] });
    expect(b.tasks.map((t) => t.id)).not.toContain(TASKS[5].id);
  });

  it('部门维度：按层级先父后子、带缩进；own 是本部门、rollup 是本部门 + 全部下级；离职的负责人不列', () => {
    expect(b.depts.map((r) => [r.deptId, r.level])).toEqual([['hq', 0], ['rd', 1], ['fe', 2], ['be', 2], ['mk', 1], [MM_BOARD_OTHER_DEPT, 0]]);
    const row = (id: string) => b.depts.find((r) => r.deptId === id)!;
    expect(row('fe').own.total).toBe(2);
    expect(row('be').own.total).toBe(2); // 取消的那条不计
    expect(row('rd').own.total).toBe(1);
    expect(row('rd').rollup.total).toBe(5);
    expect(row('rd').rollup.done).toBe(1);
    expect(row('rd').rollup.overdue).toBe(1);
    expect(row('rd').rollup.completionRate).toBe(20);
    expect(row('rd').rollup.avgPercent).toBe(Math.round((40 + 100 + 50 + 0 + 0) / 5));
    expect(row('rd').deptIds).toEqual(['rd', 'fe', 'be']);
    expect(row('hq').own.total).toBe(0);
    expect(row('hq').rollup.total).toBe(6); // 不含「其他部门」
    // 合计 = 本部门 + 各直接下级的合计
    for (const r of b.depts) {
      const kids = b.depts.filter((x) => x.parentId === r.deptId);
      expect(r.rollup.total, r.deptId).toBe(r.own.total + kids.reduce((n, k) => n + k.rollup.total, 0));
    }
    expect(row('be').leaderNames).toEqual(['后端负责人']);
    expect(row('hq').parentId).toBeUndefined();
    expect(row('fe').parentId).toBe('rd');
  });

  it('部门不在通讯录里的任务归到「其他部门」', () => {
    const other = b.depts.find((r) => r.deptId === MM_BOARD_OTHER_DEPT)!;
    expect(other).toMatchObject({ name: '其他部门', level: 0, deptIds: ['ghost-dept'], leaderNames: [] });
    expect(other.own.total).toBe(1);
  });

  it('项目选项：按范围内的任务算，没挂项目的单独一项', () => {
    expect(b.projects).toEqual([
      { id: 'p1', label: '一号项目', count: 6 },
      { id: MM_BOARD_NO_PROJECT, label: '未挂项目', count: 1 },
    ]);
  });
});

describe('部门负责人', () => {
  it('研发负责人：只看研发中心 + 前端组 + 后端组；最上层就是研发中心；没有「其他部门」', () => {
    const scope = boardScopeFor(ORG, 'rdlead', { isAdmin: false, isManager: false })!;
    const b = computeBoard(input, scope, NOW);
    expect(b.scope).toEqual({ all: false, deptIds: ['rd', 'fe', 'be'], deptNames: ['研发中心'] });
    expect(b.depts.map((r) => [r.deptId, r.level])).toEqual([['rd', 0], ['fe', 1], ['be', 1]]);
    expect(b.overview.total).toBe(5);
    expect(new Set(b.tasks.map((t) => t.deptId))).toEqual(new Set(['rd', 'fe', 'be']));
    expect(b.depts[0].rollup).toEqual(b.overview);
  });

  it('前端负责人：只看前端组', () => {
    const b = computeBoard(input, boardScopeFor(ORG, 'felead', { isAdmin: false, isManager: false })!, NOW);
    expect(b.depts.map((r) => r.deptId)).toEqual(['fe']);
    expect(b.tasks.map((t) => t.deptId)).toEqual(['fe', 'fe']);
  });
});

describe('项目筛选与待审批', () => {
  it('按项目筛 / 只看未挂项目；选项不受当前筛选影响', () => {
    const p1 = computeBoard(input, { all: true }, NOW, { projectId: 'p1' });
    expect(p1.overview.total).toBe(6);
    expect(p1.projectId).toBe('p1');
    expect(p1.tasks.every((t) => t.projectId === 'p1')).toBe(true);
    const none = computeBoard(input, { all: true }, NOW, { projectId: MM_BOARD_NO_PROJECT });
    expect(none.tasks.map((t) => t.id)).toEqual([TASKS[4].id]);
    expect(none.projects).toEqual(p1.projects);
    expect(computeBoard(input, { all: true }, NOW, { projectId: '' }).overview.total).toBe(7);
  });

  it('待审批：按给的判断函数计数并列出任务 id；部门行也计', () => {
    const b = computeBoard(input, { all: true }, NOW, { isPendingApproval: (t) => t.id === TASKS[1].id || t.id === TASKS[6].id });
    expect(b.overview.pendingApproval).toBe(2);
    expect(b.pendingApprovalIds.sort()).toEqual([TASKS[1].id, TASKS[6].id].sort());
    expect(b.depts.find((r) => r.deptId === 'fe')!.own.pendingApproval).toBe(1);
    expect(b.depts.find((r) => r.deptId === 'hq')!.rollup.pendingApproval).toBe(2);
  });
});

describe('演示数据', () => {
  it('全公司：计数和逐条任务对得上；任务行带好名字', () => {
    const d = demo();
    const b = computeBoard({ org: d.org, tasks: d.tasks, projects: d.projects, meetings: d.meetings }, { all: true }, NOW);
    const live = d.tasks.filter((t) => t.status !== 'cancelled');
    expect(b.overview.total).toBe(live.length);
    expect(b.overview.done).toBe(live.filter((t) => t.status === 'done').length);
    expect(b.overview.overdue).toBe(live.filter((t) => isTaskOverdue(t, NOW)).length);
    expect(b.depts.reduce((n, r) => n + r.own.total, 0)).toBe(live.length);
    expect(b.tasks.every((t) => t.assigneeName && t.deptName && t.projectName)).toBe(true);
    expect(b.tasks.some((t) => t.meetingTitle)).toBe(true);
  });

  it('演示组织里某个部门负责人只看到自己部门的任务', () => {
    const d = demo();
    const dept = d.org.depts.find((x) => d.tasks.some((t) => t.deptId === x.id && t.status !== 'cancelled'))!;
    const scope = boardScopeFor(d.org, dept.leaderIds[0], { isAdmin: false, isManager: false })!;
    const b = computeBoard({ org: d.org, tasks: d.tasks, projects: d.projects, meetings: d.meetings }, scope, NOW);
    expect(b.tasks.length).toBeGreaterThan(0);
    expect(b.tasks.every((t) => (scope as { deptIds: string[] }).deptIds.includes(t.deptId))).toBe(true);
    expect(b.overview.total).toBe(d.tasks.filter((t) => t.status !== 'cancelled' && (scope as { deptIds: string[] }).deptIds.includes(t.deptId)).length);
  });
});
