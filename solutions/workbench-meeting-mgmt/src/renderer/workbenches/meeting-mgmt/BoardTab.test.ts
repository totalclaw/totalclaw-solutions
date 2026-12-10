// @vitest-environment happy-dom
/**
 * 看板页签（需求 3）：按契约打桩主进程 board.get，核对总览数字、部门层级缩进与合计 / 仅本部门、点部门筛任务、
 * 状态筛选、项目筛选带参数重新取、点任务发 open-task、出错显示错误。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { MM_BOARD_NO_PROJECT, type MmBoard, type MmBoardCounts } from '../../../shared/meetingMgmt/board';
import BoardTab from './BoardTab.vue';
import { mmNav, resetMmSession } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function counts(p: Partial<MmBoardCounts>): MmBoardCounts {
  return { total: 0, toAccept: 0, notStarted: 0, inProgress: 0, pendingApproval: 0, done: 0, overdue: 0, completionRate: 0, avgPercent: 0, ...p };
}
function task(p: Partial<MmTaskView> & { id: string; deptId: string }): MmTaskView {
  return {
    projectId: 'p1', meetingId: 'm1', planItemId: 'i1', assigneeId: 'u1', ownerId: 'u2',
    title: p.id, standard: '', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
    objectionHistory: [], progressLog: [], events: [], reminders: {},
    overdue: false, overdueDays: 0, projectName: '一号项目', meetingTitle: '启动会', deptName: '', assigneeName: '周婷', ownerName: '王总',
    ...p,
  } as MmTaskView;
}

const TASKS = [
  task({ id: 'ta', deptId: 'rd' }),
  task({ id: 'tb', deptId: 'fe', status: 'done', percent: 100 }),
  task({ id: 'tc', deptId: 'fe', overdue: true, overdueDays: 3 }),
  task({ id: 'td', deptId: 'be', status: 'to_accept', percent: 0 }),
  task({ id: 'te', deptId: 'mk' }),
];
function board(over: Partial<MmBoard> = {}): MmBoard {
  return {
    generatedAt: 1,
    scope: { all: true, deptIds: [], deptNames: [] },
    projectId: '',
    overview: counts({ total: 5, toAccept: 1, inProgress: 3, pendingApproval: 1, done: 1, overdue: 1, completionRate: 20, avgPercent: 32 }),
    depts: [
      { deptId: 'hq', name: '总部', level: 0, leaderNames: ['王总'], own: counts({}), rollup: counts({ total: 5, done: 1, overdue: 1, completionRate: 20, pendingApproval: 1 }), deptIds: ['hq', 'rd', 'fe', 'be', 'mk'] },
      { deptId: 'rd', name: '研发中心', level: 1, parentId: 'hq', leaderNames: ['研发负责人'], own: counts({ total: 1, inProgress: 1 }), rollup: counts({ total: 4, done: 1, overdue: 1, completionRate: 25, pendingApproval: 1 }), deptIds: ['rd', 'fe', 'be'] },
      { deptId: 'fe', name: '前端组', level: 2, parentId: 'rd', leaderNames: [], own: counts({ total: 2, done: 1, overdue: 1, completionRate: 50, pendingApproval: 1 }), rollup: counts({ total: 2, done: 1, overdue: 1, completionRate: 50, pendingApproval: 1 }), deptIds: ['fe'] },
      { deptId: 'be', name: '后端组', level: 2, parentId: 'rd', leaderNames: ['后端负责人'], own: counts({ total: 1, toAccept: 1 }), rollup: counts({ total: 1, toAccept: 1 }), deptIds: ['be'] },
      { deptId: 'mk', name: '市场部', level: 1, parentId: 'hq', leaderNames: ['市场负责人'], own: counts({ total: 1, inProgress: 1 }), rollup: counts({ total: 1, inProgress: 1 }), deptIds: ['mk'] },
    ],
    tasks: TASKS,
    pendingApprovalIds: ['tc'],
    projects: [{ id: 'p1', label: '一号项目', count: 4 }, { id: MM_BOARD_NO_PROJECT, label: '未挂项目', count: 1 }],
    ...over,
  };
}

let wrappers: VueWrapper[] = [];
let calls: Array<[string, any]> = [];
function install(fn: (payload: any) => unknown) {
  calls = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    if (action !== 'board.get') throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  return invoke;
}
function mountIt() {
  const w = mount(BoardTab, { attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
  wrappers.push(w);
  return w;
}
const rowIds = (w: VueWrapper) => w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test')!.replace('mm-task-row-', '')).sort();
const cell = (w: VueWrapper, dept: string, col: string) => w.find(`[data-test="mm-board-dept-${dept}"] [data-col="${col}"]`).text();

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  // 2.2.0：看板的筛选存在 mmViewState（跨挂载保留），用例之间清掉
  resetMmSession();
});

describe('看板页签', () => {
  it('总览：一排数字；全公司范围；逾期 / 待审批有数时标色', async () => {
    install(() => board());
    const w = mountIt();
    await flushPromises();
    expect(calls).toEqual([['board.get', { projectId: '' }]]);
    expect(w.find('[data-test="mm-board-scope"]').text()).toBe('全公司');
    const kpi = (k: string) => w.find(`[data-test="mm-board-kpi-${k}"]`);
    expect(kpi('total').text()).toContain('5');
    expect(kpi('completionRate').text()).toContain('20%');
    expect(kpi('avgPercent').text()).toContain('32%');
    expect(kpi('overdue').classes()).toContain('bad');
    expect(kpi('pendingApproval').classes()).toContain('warn');
    expect(kpi('done').classes()).not.toContain('bad');
  });

  it('部门负责人范围：写明负责的部门', async () => {
    install(() => board({ scope: { all: false, deptIds: ['rd', 'fe', 'be'], deptNames: ['研发中心'] } }));
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-board-scope"]').text()).toBe('你负责的部门：研发中心');
  });

  it('部门维度：按层级缩进；默认显示含下级的合计，切「仅本部门」显示本部门自己的数；没有负责人显示 —', async () => {
    install(() => board());
    const w = mountIt();
    await flushPromises();
    const level = (id: string) => w.find(`[data-test="mm-board-dept-${id}"] [data-level]`).attributes('data-level');
    expect(['hq', 'rd', 'fe', 'be', 'mk'].map(level)).toEqual(['0', '1', '2', '2', '1']);
    expect(w.find('[data-test="mm-board-dept-fe"] [data-level]').attributes('style')).toContain('36px');
    expect(cell(w, 'rd', 'total')).toBe('4');
    expect(cell(w, 'rd', 'completionRate')).toBe('25%');
    expect(cell(w, 'hq', 'total')).toBe('5');
    expect(w.find('[data-test="mm-board-dept-fe"]').text()).toContain('—');
    await w.find('[data-test="mm-board-mode-own"]').trigger('click');
    expect(cell(w, 'rd', 'total')).toBe('1');
    expect(cell(w, 'hq', 'total')).toBe('0');
  });

  it('点部门：任务只看这个部门（含下级时连下级一起）；再点或点筛选标签取消；仅本部门时只看它自己', async () => {
    install(() => board());
    const w = mountIt();
    await flushPromises();
    expect(rowIds(w)).toEqual(['ta', 'tb', 'tc', 'td', 'te']);
    await w.find('[data-test="mm-board-dept-rd"]').trigger('click');
    expect(rowIds(w)).toEqual(['ta', 'tb', 'tc', 'td']);
    expect(w.find('[data-test="mm-board-dept-rd"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-board-dept-clear"]').text()).toContain('研发中心');
    await w.find('[data-test="mm-board-mode-own"]').trigger('click');
    expect(rowIds(w)).toEqual(['ta']);
    await w.find('[data-test="mm-board-dept-rd"]').trigger('click');
    expect(rowIds(w)).toEqual(['ta', 'tb', 'tc', 'td', 'te']);
    await w.find('[data-test="mm-board-dept-fe"]').trigger('click');
    expect(rowIds(w)).toEqual(['tb', 'tc']);
    await w.find('[data-test="mm-board-dept-clear"]').trigger('click');
    expect(rowIds(w)).toHaveLength(5);
  });

  it('状态筛选：逾期 / 待审批 / 进行中 / 已完成，各自带件数；和部门筛选叠加', async () => {
    install(() => board());
    const w = mountIt();
    await flushPromises();
    const tab = (k: string) => w.find(`[data-test="mm-board-status-${k}"]`);
    expect(tab('overdue').text()).toContain('1');
    await tab('overdue').trigger('click');
    expect(rowIds(w)).toEqual(['tc']);
    await tab('pending').trigger('click');
    expect(rowIds(w)).toEqual(['tc']);
    await tab('done').trigger('click');
    expect(rowIds(w)).toEqual(['tb']);
    await tab('in_progress').trigger('click');
    expect(rowIds(w)).toEqual(['ta', 'tc', 'te']);
    await w.find('[data-test="mm-board-dept-mk"]').trigger('click');
    expect(rowIds(w)).toEqual(['te']);
    expect(tab('in_progress').text()).toContain('1');
  });

  it('项目筛选：带参数重新取看板（含「未挂项目」）；选中的部门不在新结果里就清掉', async () => {
    install((p) => (p.projectId === MM_BOARD_NO_PROJECT
      ? board({ projectId: MM_BOARD_NO_PROJECT, tasks: [TASKS[4]], depts: board().depts.filter((r) => r.deptId === 'mk').map((r) => ({ ...r, level: 0 })) })
      : board()));
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-board-dept-rd"]').trigger('click');
    await w.find('[data-test="mm-board-project"]').trigger('click');
    await flushPromises();
    const opts = document.body.querySelectorAll('[data-test="mm-board-project-pop"] [role="option"]');
    const none = [...opts].find((o) => o.textContent?.includes('未挂项目')) as HTMLElement;
    expect(none).toBeTruthy();
    none.click();
    await flushPromises();
    expect(calls.map((c) => c[1])).toEqual([{ projectId: '' }, { projectId: MM_BOARD_NO_PROJECT }]);
    expect(rowIds(w)).toEqual(['te']);
    expect(w.find('[data-test="mm-board-dept-clear"]').exists()).toBe(false);
  });

  it('点任务行或「⋯ → 查看详情」：发 open-task 带任务 id', async () => {
    install(() => board());
    const w = mountIt();
    await flushPromises();
    await w.find('[data-test="mm-task-row-tc"]').trigger('click');
    await w.find('[data-test="mm-task-more-te"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-task-view-te"]').trigger('click');
    expect(w.emitted('open-task')).toEqual([['tc'], ['te']]);
  });

  it('「⋯」菜单（2.1.1）：接收任务就地办并刷新看板；其余动作跳到任务页、带上要展开的表单', async () => {
    calls = [];
    const invoke = vi.fn(async (action: string, payload: any) => {
      calls.push([action, payload]);
      if (action === 'board.get') return board();
      if (action === 'task.get') return { task: { id: payload.id }, roles: { deptLeadId: 'someone' }, can: payload.id === 'tc' ? { accept: true } : { progress: true } };
      if (action === 'task.accept') return {};
      throw new Error(`unexpected action ${action}`);
    });
    (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
    const w = mountIt();
    await flushPromises();
    const boards = calls.filter((c) => c[0] === 'board.get').length;
    await w.find('[data-test="mm-task-more-tc"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-task-menu-accept"]').trigger('click');
    await flushPromises();
    expect(calls.filter((c) => c[0] === 'task.accept').map((c) => c[1])).toEqual([{ id: 'tc' }]);
    expect(calls.filter((c) => c[0] === 'board.get').length).toBe(boards + 1);
    expect(w.emitted('open-task')).toBeUndefined();
    await w.find('[data-test="mm-task-more-te"]').trigger('click');
    await flushPromises();
    const seq = mmNav.value.seq;
    await w.find('[data-test="mm-task-menu-progress"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 'te' }, taskForm: 'progress', seq: seq + 1 });
  });

  it('取不到（没有权限等）：显示错误；刷新后恢复', async () => {
    let fail = true;
    install(() => { if (fail) throw new Error('你没有看板的查看权限'); return board(); });
    const w = mountIt();
    await flushPromises();
    expect(w.find('[data-test="mm-board-error"]').text()).toContain('你没有看板的查看权限');
    fail = false;
    await w.find('[data-test="mm-board-refresh"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-board-error"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-board-kpi-total"]').text()).toContain('5');
  });

  it('可视化图表区：渲染 4 张图表卡片，点击部门柱条与逾期胶囊可联动筛选下方任务', async () => {
    install(() => board());
    const w = mountIt();
    await flushPromises();
    const charts = w.find('[data-test="mm-board-charts"]');
    expect(charts.exists()).toBe(true);
    expect(charts.findAll('article.mm-bc')).toHaveLength(4);
    await charts.find('.mm-bc__alert').trigger('click');
    expect(w.find('[data-test="mm-board-status-overdue"]').attributes('aria-selected')).toBe('true');
    await charts.find('.mm-dbar').trigger('click');
    expect(w.find('[data-test="mm-board-dept-clear"]').exists()).toBe(true);
  });
});
