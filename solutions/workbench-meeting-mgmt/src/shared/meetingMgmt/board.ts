/**
 * 会议智能管理 · 看板（需求 3「老板看板」，2026-12-08）的数据形状：主进程 board.ts 算、渲染层 BoardTab.vue 显示。
 *
 * 谁看什么（用户已定）：管理员和「管理层」看全公司；部门负责人只看自己负责的部门及其所有下级部门；其他人没有看板。
 * 维度：总览（一排数）、部门（每个部门一行，按层级缩进；本部门自己的数 own 和含下级的合计 rollup 两套）、任务（范围内的任务）。
 */
import type { MmTaskView } from './types';

/** 按项目筛选时的「未挂项目」（任务可以不挂项目） */
export const MM_BOARD_NO_PROJECT = '__none__';
/** 部门维度里「其他部门」那一行：任务的部门不在通讯录里（部门被删 / 通讯录换过） */
export const MM_BOARD_OTHER_DEPT = '__other__';

/** 看的范围：全公司；或这些部门（自己负责的 + 全部下级）。leadDeptIds 是本人直接负责的那几个（界面写「你负责的部门：…」用） */
export type MmBoardScope = { all: true } | { all?: false; deptIds: string[]; leadDeptIds: string[] };

/** 一组任务的计数（不含已取消） */
export interface MmBoardCounts {
  total: number;
  toAccept: number;
  notStarted: number;
  inProgress: number;
  /** 有进展在等审批（需求 6）；主进程没给判断函数时是 0 */
  pendingApproval: number;
  done: number;
  /** 逾期：未开始 / 进行中且过了截止日（和任务页同一个口径） */
  overdue: number;
  /** 完成率 0~100（已完成 / 总数，四舍五入）；没有任务时 0 */
  completionRate: number;
  /** 平均进度 0~100（四舍五入）；没有任务时 0 */
  avgPercent: number;
}

export type MmBoardOverview = MmBoardCounts;

export interface MmBoardDeptRow {
  /** 部门 id；「其他部门」那一行是 MM_BOARD_OTHER_DEPT */
  deptId: string;
  name: string;
  /** 在看板里的层级（0 = 顶层）：范围里的部门，上级不在范围里时它就是顶层 */
  level: number;
  parentId?: string;
  /** 部门负责人姓名（通讯录里的顺序；离职的不列） */
  leaderNames: string[];
  /** 本部门自己的任务 */
  own: MmBoardCounts;
  /** 本部门 + 全部下级部门的任务合计（界面默认显示这一套） */
  rollup: MmBoardCounts;
  /** 合计里包含的部门 id（本部门 + 全部下级）；「其他部门」那一行是那些不在通讯录里的部门 id。点这一行筛任务用 */
  deptIds: string[];
}

export interface MmBoardProjectOption {
  /** 项目 id；没挂项目的是 MM_BOARD_NO_PROJECT */
  id: string;
  label: string;
  count: number;
}

export interface MmBoard {
  generatedAt: number;
  scope: {
    all: boolean;
    /** 范围内的全部部门（含下级）；全公司时为空 */
    deptIds: string[];
    /** 本人直接负责的部门名（全公司时为空） */
    deptNames: string[];
    /** 组织数据范围（2.7.0）：公司管理员限了这个人能看哪些数据时才有 —— 看板只算这个范围里的任务 */
    orgScope?: Array<'self' | 'dept' | 'dept_tree' | 'project' | 'all'>;
  };
  /** 这次按哪个项目筛的（'' = 全部） */
  projectId: string;
  overview: MmBoardOverview;
  depts: MmBoardDeptRow[];
  /** 范围内（且符合项目筛选）的任务，名字已拼好 */
  tasks: MmTaskView[];
  /** 其中有进展在等审批的任务 id（任务维度按「待审批」筛用） */
  pendingApprovalIds: string[];
  /** 项目筛选的选项：范围内的任务挂了哪些项目（不受当前项目筛选影响），有没挂项目的任务时多一项「未挂项目」 */
  projects: MmBoardProjectOption[];
}
