/**
 * 会议智能管理 · 看板（需求 3「老板看板」）：纯函数，不碰存储。主进程动作 board.get 调它。
 *
 *   boardScopeFor：这个人能看什么 —— 管理员 / 管理层看全公司；部门负责人看自己负责的部门 + 全部下级部门；都不是返回 null。
 *   computeBoard：按范围（和可选的项目筛选）算总览、部门维度（own / rollup 两套数）、任务维度。
 *
 * 口径：已取消的任务不计；逾期用 rules.isTaskOverdue（和任务页同一个口径）；任务名字等用 todos.taskView 拼。
 * 任务可以不挂项目（projectId 为空串）：项目筛选传 MM_BOARD_NO_PROJECT 筛「未挂项目」。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmMeeting, MmOrg, MmProject, MmTask, MmTaskView } from '../../../shared/meetingMgmt/types';
import {
  MM_BOARD_NO_PROJECT, MM_BOARD_OTHER_DEPT,
  type MmBoard, type MmBoardCounts, type MmBoardDeptRow, type MmBoardProjectOption, type MmBoardScope,
} from '../../../shared/meetingMgmt/board';
import { isTaskOverdue } from './rules';
import { taskView } from './todos';

// ─── 范围 ─────────────────────────────────────────────────────────────

/** 部门 id → 直接下级部门 id（按通讯录顺序） */
function childrenMap(org: MmOrg): Map<string, string[]> {
  const ids = new Set(org.depts.map((d) => d.id));
  const map = new Map<string, string[]>();
  for (const d of org.depts) {
    if (!d.parentId || !ids.has(d.parentId) || d.parentId === d.id) continue;
    const list = map.get(d.parentId) ?? [];
    list.push(d.id);
    map.set(d.parentId, list);
  }
  return map;
}

/** 本部门 + 全部下级部门（按层级先后；部门的上下级关系成环时不会死循环） */
export function deptWithDescendants(org: MmOrg, deptId: string, children = childrenMap(org)): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const walk = (id: string): void => {
    if (seen.has(id)) return;
    seen.add(id);
    out.push(id);
    for (const c of children.get(id) ?? []) walk(c);
  };
  walk(deptId);
  return out;
}

/**
 * 这个人能看的范围：管理员 / 管理层 → 全公司；是某些部门的负责人 → 这些部门 + 全部下级（去重）；都不是 → null（没有看板）。
 * 「部门负责人」按通讯录：部门的 leaderIds 里有他。
 */
export function boardScopeFor(org: MmOrg, personId: string, o: { isAdmin: boolean; isManager: boolean }): MmBoardScope | null {
  if (o.isAdmin || o.isManager) return { all: true };
  if (!personId) return null;
  const lead = org.depts.filter((d) => d.leaderIds.includes(personId)).map((d) => d.id);
  if (!lead.length) return null;
  const children = childrenMap(org);
  const deptIds: string[] = [];
  const seen = new Set<string>();
  for (const id of lead) {
    for (const x of deptWithDescendants(org, id, children)) {
      if (seen.has(x)) continue;
      seen.add(x);
      deptIds.push(x);
    }
  }
  return { all: false, deptIds, leadDeptIds: lead };
}

// ─── 计数 ─────────────────────────────────────────────────────────────

function emptyCounts(): MmBoardCounts {
  return { total: 0, toAccept: 0, notStarted: 0, inProgress: 0, pendingApproval: 0, done: 0, overdue: 0, completionRate: 0, avgPercent: 0 };
}

/** 一组任务（已去掉取消的）的计数 */
function countTasks(tasks: MmTask[], now: number, pending: Set<string>): MmBoardCounts {
  const c = emptyCounts();
  let percentSum = 0;
  for (const t of tasks) {
    c.total += 1;
    if (t.status === 'to_accept') c.toAccept += 1;
    else if (t.status === 'not_started') c.notStarted += 1;
    // 验收中（2.16.0）还没完成，算进行中
    else if (t.status === 'in_progress' || t.status === 'accepting') c.inProgress += 1;
    else if (t.status === 'done') c.done += 1;
    if (pending.has(t.id)) c.pendingApproval += 1;
    if (isTaskOverdue(t, now)) c.overdue += 1;
    percentSum += t.status === 'done' ? 100 : clampPercent(t.percent);
  }
  if (c.total) {
    c.completionRate = Math.round((c.done / c.total) * 100);
    c.avgPercent = Math.round(percentSum / c.total);
  }
  return c;
}

function clampPercent(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
}

// ─── 看板 ─────────────────────────────────────────────────────────────

export interface BoardInput {
  org: MmOrg;
  tasks: MmTask[];
  projects: MmProject[];
  /** 拼任务行上的会议名用；不给就是空 */
  meetings?: MmMeeting[];
}

export interface BoardOptions {
  /** 不给或 '' = 全部项目；MM_BOARD_NO_PROJECT = 只看没挂项目的任务；其它 = 这个项目 */
  projectId?: string;
  /** 这个任务有没有进展在等审批（需求 6；没给 = 一律没有） */
  isPendingApproval?: (t: MmTask) => boolean;
}

export function computeBoard(input: BoardInput, scope: MmBoardScope, now: number, o: BoardOptions = {}): MmBoard {
  const { org } = input;
  const deptById = new Map(org.depts.map((d) => [d.id, d]));
  const inScopeDept = scope.all ? null : new Set(scope.deptIds);
  const live = input.tasks.filter((t) => t.status !== 'cancelled' && (!inScopeDept || inScopeDept.has(t.deptId)));

  // 项目筛选的选项：按范围内的任务算，不受当前项目筛选影响
  const projectName = new Map(input.projects.map((p) => [p.id, p.name]));
  const optionMap = new Map<string, MmBoardProjectOption>();
  for (const t of live) {
    const id = t.projectId ? t.projectId : MM_BOARD_NO_PROJECT;
    const opt = optionMap.get(id) ?? {
      id,
      label: id === MM_BOARD_NO_PROJECT ? i18nT('未挂项目') : projectName.get(id) || i18nT('项目不存在或已删除'),
      count: 0,
    };
    opt.count += 1;
    optionMap.set(id, opt);
  }
  const projects = [...optionMap.values()].sort((a, b) => (a.id === MM_BOARD_NO_PROJECT ? 1 : b.id === MM_BOARD_NO_PROJECT ? -1 : 0));

  const projectId = String(o.projectId ?? '');
  const tasks = live.filter((t) => {
    if (!projectId) return true;
    if (projectId === MM_BOARD_NO_PROJECT) return !t.projectId;
    return t.projectId === projectId;
  });

  const pendingIds: string[] = [];
  if (o.isPendingApproval) for (const t of tasks) if (o.isPendingApproval(t)) pendingIds.push(t.id);
  const pending = new Set(pendingIds);

  // ── 部门维度 ──
  const visibleDepts = scope.all ? org.depts : org.depts.filter((d) => inScopeDept!.has(d.id));
  const visibleIds = new Set(visibleDepts.map((d) => d.id));
  const tasksByDept = new Map<string, MmTask[]>();
  for (const t of tasks) {
    const list = tasksByDept.get(t.deptId) ?? [];
    list.push(t);
    tasksByDept.set(t.deptId, list);
  }
  const children = childrenMap(org);
  const rows: MmBoardDeptRow[] = [];
  const placed = new Set<string>();
  /** 深度优先排：先父后子，同级按通讯录顺序；返回这个部门（含下级）的部门 id。合计按合起来的任务重算（比率不是相加） */
  const place = (id: string, level: number): string[] => {
    placed.add(id);
    const d = deptById.get(id)!;
    const own = countTasks(tasksByDept.get(id) ?? [], now, pending);
    const row: MmBoardDeptRow = {
      deptId: id,
      name: d.name,
      level,
      ...(d.parentId && visibleIds.has(d.parentId) ? { parentId: d.parentId } : {}),
      leaderNames: d.leaderIds.map((pid) => org.people.find((p) => p.id === pid)).filter((p) => p && !p.left).map((p) => p!.name),
      own,
      rollup: own,
      deptIds: [id],
    };
    rows.push(row);
    const ids = [id];
    for (const c of children.get(id) ?? []) {
      if (!visibleIds.has(c) || placed.has(c)) continue;
      ids.push(...place(c, level + 1));
    }
    if (ids.length > 1) row.rollup = countTasks(ids.flatMap((x) => tasksByDept.get(x) ?? []), now, pending);
    row.deptIds = ids;
    return ids;
  };
  for (const d of visibleDepts) {
    // 顶层：上级不在范围里（或没有上级）
    const parentVisible = d.parentId && d.parentId !== d.id && visibleIds.has(d.parentId);
    if (!parentVisible && !placed.has(d.id)) place(d.id, 0);
  }
  // 上下级成环、一个都不是顶层时，剩下的也排上（不丢部门）
  for (const d of visibleDepts) if (!placed.has(d.id)) place(d.id, 0);

  // 任务的部门不在通讯录里：归到「其他部门」（只有看全公司时才有这一行；按部门看的范围本来就只含通讯录里的部门）
  const unknownDeptIds = [...tasksByDept.keys()].filter((id) => !deptById.has(id));
  if (scope.all && unknownDeptIds.length) {
    const other = countTasks(unknownDeptIds.flatMap((id) => tasksByDept.get(id) ?? []), now, pending);
    rows.push({ deptId: MM_BOARD_OTHER_DEPT, name: i18nT('其他部门'), level: 0, leaderNames: [], own: other, rollup: other, deptIds: unknownDeptIds });
  }

  return {
    generatedAt: now,
    scope: scope.all
      ? { all: true, deptIds: [], deptNames: [] }
      : { all: false, deptIds: [...scope.deptIds], deptNames: scope.leadDeptIds.map((id) => deptById.get(id)?.name).filter((x): x is string => !!x) },
    projectId,
    overview: countTasks(tasks, now, pending),
    depts: rows,
    tasks: tasks.map((t): MmTaskView => taskView(t, { org, projects: input.projects, meetings: input.meetings ?? [] }, now)),
    pendingApprovalIds: pendingIds,
    projects,
  };
}
