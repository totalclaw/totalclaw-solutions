// @vitest-environment happy-dom
/**
 * 任务 / 项目 / 系统设置三页：按契约（docs/meeting-mgmt-workbench.md 3.2）打桩主进程，核对界面发出的动作与载荷、
 * 按 can 显示按钮、首页链接打开详情、错误显示。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOMWrapper, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { MM_DEFAULT_SETTINGS } from '../../../shared/meetingMgmt/types';

vi.mock('../../composables/useDialog', () => ({
  useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => '并入其它任务') }),
}));

import TasksTab from './TasksTab.vue';
import FilterMenu from './FilterMenu.vue';
import ProjectsTab from './ProjectsTab.vue';
import SettingsTab from './SettingsTab.vue';
import ProjectMembersDialog from './ProjectMembersDialog.vue';
import { mmBoot, mmNav, mmRole } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function task(p: Partial<MmTaskView> & { id: string }): MmTaskView {
  return {
    projectId: 'p1', meetingId: 'm1', planItemId: 'i1', deptId: 'd1', assigneeId: 'u1', ownerId: 'u2',
    title: p.id, standard: '到货 200 套', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
    objectionHistory: [], progressLog: [], events: [], reminders: {},
    overdue: false, overdueDays: 0, projectName: 'A2 量产导入项目', meetingTitle: 'A2 第 3 次周例会', deptName: '采购部', assigneeName: '周婷', ownerName: '刘洋',
    ...p,
  } as MmTaskView;
}

const chip = task({
  id: 't1', title: '主控芯片到货跟踪',
  objection: { id: 'o1', kind: 'change', target: 'time', reason: '供应商最早 12-18 到货', suggestion: '建议截止调整', suggestedDue: '2026-12-20', raisedBy: 'u1', raisedAt: 10, prevStatus: 'in_progress', stage: 'arbitration', review: { by: 'u2', at: 20, decision: 'reject', note: '先用试产库存' } },
  events: [
    { at: 10, by: 'u1', action: 'objection_raised', note: '时间节点' },
    { at: 20, by: 'u2', action: 'review_reject' },
    { at: 30, by: 'u1', action: 'escalated' },
  ],
});
const jig = task({ id: 't2', title: '夹具工装到位', status: 'to_accept', percent: 0, assigneeName: '吴刚', deptName: '生产部' });
const guide = task({ id: 't3', title: '同步更新作业指导书', overdue: true, overdueDays: 2, percent: 80 });
const done = task({ id: 't4', title: '已完成的一项', status: 'done', percent: 100 });

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
let calls: Array<[string, any]> = [];

function install(handlers: Handlers) {
  calls = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action];
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = {
    workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } },
    getPathForFile: () => '/Users/me/录音/林晓.m4a',
    writeClipboardText: async () => ({ ok: true }),
  };
  return invoke;
}
const sent = (action: string) => calls.filter((c) => c[0] === action).map((c) => c[1]);

function mountIt(component: any, props: Record<string, unknown> = {}) {
  const w = mount(component, { props, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true } } });
  wrappers.push(w);
  return w;
}

beforeEach(() => {
  mmBoot.value = {
    me: { person: { id: 'u9', name: '林晓', deptId: 'd0' }, isAdmin: true, canCreateProject: true },
    org: { source: 'demo', deptCount: 6, peopleCount: 20 },
    settings: { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'] },
    wecomConnected: false,
    mobile: { running: false },
    badges: { home: 0, meetings: 0, tasks: 0 },
  };
  mmNav.value = { tab: 'tasks', seq: 0 };
});
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
});

const taskHandlers = (can: Record<string, boolean> = {}): Handlers => ({
  // 故意打乱：表格自己按截止日期倒序排
  'task.list': () => [done, guide, chip, jig],
  'project.list': () => [{ id: 'p1', name: 'A2 量产导入项目', status: 'active', ownerName: '陈立峰', done: 16, total: 18, overdue: 1, rate: 89 }],
  'home.get': () => ({ todos: [{ id: 'td1', type: 'confirm_plan', title: 'A2 量产导入第 4 次周例会', subtitle: 'AI 已拆出 4 项任务', urgency: 'week', link: { kind: 'meeting_plan', id: 'm4' }, at: 1, group: 'meeting' }] }),
  'task.get': ({ id }) => ({ task: [chip, jig, guide, done].find((t) => t.id === id), names: { u1: { name: '周婷' }, u2: '刘洋' }, project: { id: 'p1', name: 'A2', status: 'active', ownerId: 'u9' }, can }),
  'task.objection.arbitrate': () => ({}),
  'task.progress': () => ({}),
  'task.accept': () => ({}),
});

describe('任务页签', () => {
  // 截止日期快捷范围按「今天」算：钉住今天（只假 Date，不动定时器）
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 16, 10)); });
  afterEach(() => { vi.useRealTimers(); });

  it('平铺表（不分组，按截止日期倒序，已完成也直接列出）；没有「执行方案待确认」横幅，也不再为它拉首页数据', async () => {
    install({
      ...taskHandlers(),
      'task.list': () => [{ ...done, due: '2026-12-30' }, { ...guide, due: '2026-12-01' }, { ...chip, due: '2026-12-15' }, { ...jig, due: '2026-12-20' }],
    });
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-plan-banner"]').exists()).toBe(false);
    expect(w.text()).not.toContain('执行方案待你确认');
    expect(sent('home.get')).toEqual([]);
    expect(sent('task.list')[0]).toEqual({ view: 'all' });
    // 没有分组行、没有展开 / 收起
    expect(w.find('.mm-tt__group').exists()).toBe(false);
    expect(w.find('[data-test^="mm-tt-fold-"]').exists()).toBe(false);
    for (const g of ['需要处理 ·', '进行中 ·', '已完成 ·']) expect(w.text()).not.toContain(g);
    const order = w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test')!.replace('mm-task-row-', ''));
    expect(order).toEqual(['t4', 't2', 't1', 't3']); // 截止 12-30 → 12-20 → 12-15 → 12-01，不按状态分档
    expect(w.find('[data-test="mm-task-row-t3"]').text()).toContain('逾期 2 天');
    expect(w.find('[data-test="mm-task-row-t1"]').text()).toContain('待裁决');
    // 表头多了「操作」列，每行都有「查看详情」
    expect(w.find('.mm-tt__head').text()).toContain('操作');
    expect(w.find('[data-test="mm-task-view-t3"]').text()).toBe('查看详情');
  });

  it('切到「我接收的」按 received 重新拉列表；三个视图和手机端同名同序', async () => {
    install(taskHandlers());
    const w = mountIt(TasksTab);
    await flushPromises();
    await w.find('[data-test="mm-tasks-view-received"]').trigger('click');
    await flushPromises();
    expect(sent('task.list').at(-1)).toMatchObject({ view: 'received' });
    expect(['received', 'assigned', 'all'].map((k) => w.find(`[data-test="mm-tasks-view-${k}"]`).text())).toEqual(['我接收的', '我分派的', '全部任务']);
  });

  it('项目负责人裁决：按异议调整，截止按建议预填，只提交改了的字段', async () => {
    install(taskHandlers({ arbitrate: true }));
    const w = mountIt(TasksTab);
    await flushPromises();
    await w.find('[data-test="mm-task-row-t1"]').trigger('click');
    await flushPromises();
    const drawer = w.find('[data-test="mm-task-detail"]');
    expect(drawer.find('[data-test="mm-task-status"]').text()).toBe('异议处理中 · 待裁决');
    expect(drawer.text()).toContain('（处理期间照常计时）');
    // 默认落在「异议与变更」：双方意见、变更记录
    expect(drawer.find('[data-test="mm-ob-raiser"]').text()).toContain('周婷');
    expect(drawer.find('[data-test="mm-ob-owner"]').text()).toContain('已驳回');
    expect(drawer.find('[data-test="mm-ob-log"]').text()).toContain('不接受驳回，提交裁决');
    await drawer.find('[data-test="mm-ob-adjust"]').trigger('click');
    expect((drawer.find('[data-test="mm-ob-due"]').element as HTMLInputElement).value).toBe('2026-12-20');
    await drawer.find('[data-test="mm-ob-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.objection.arbitrate')[0]).toEqual({ id: 't1', decision: 'adjust', note: '', changes: { due: '2026-12-20' } });
    // 顶部身份胶囊：打开时是「项目负责人」，关掉恢复默认
    expect(mmRole.value).toBe('项目负责人');
    expect(w.emitted('role')?.at(-1)).toEqual(['项目负责人']);
    await w.find('[data-test="mm-task-detail-close"]').trigger('click');
    await flushPromises();
    expect(mmRole.value).toBe('');
  });

  it('没有裁决权限时不出裁决按钮，只提示在等谁', async () => {
    install(taskHandlers({}));
    const w = mountIt(TasksTab);
    await flushPromises();
    await w.find('[data-test="mm-task-row-t1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-ob-arbitrate"]').exists()).toBe(false);
    expect(w.text()).toContain('已提交裁决，等待项目负责人裁决');
  });

  it('更多：删除该任务 → 裁决 adjust + cancel', async () => {
    install(taskHandlers({ arbitrate: true }));
    const w = mountIt(TasksTab);
    await flushPromises();
    await w.find('[data-test="mm-task-row-t1"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-ob-delete-arbitrate"]').trigger('click');
    await flushPromises();
    expect(sent('task.objection.arbitrate')[0]).toEqual({ id: 't1', decision: 'adjust', note: '并入其它任务', changes: { cancel: true } });
  });

  it('部门负责人：更新进度（百分比 + 状态 + 说明）', async () => {
    install(taskHandlers({ progress: true, complete: true, change: true }));
    const w = mountIt(TasksTab);
    await flushPromises();
    await w.find('[data-test="mm-task-row-t3"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-task-accept"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-task-change"]').exists()).toBe(true);
    await w.find('[data-test="mm-task-progress"]').trigger('click');
    await w.find('[data-test="mm-progress-percent"]').setValue('90');
    await w.find('[data-test="mm-progress-note"]').setValue('图纸已发');
    await w.find('[data-test="mm-progress-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.progress')[0]).toEqual({ id: 't3', percent: 90, note: '图纸已发', status: 'in_progress' });
  });

  it('首页待办点进来：打开对应任务', async () => {
    install(taskHandlers({ accept: true, object: true }));
    mmNav.value = { tab: 'tasks', link: { kind: 'task', id: 't2' }, seq: 3 };
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(sent('task.get')[0]).toEqual({ id: 't2' });
    expect(w.find('[data-test="mm-task-accept"]').exists()).toBe(true);
    await w.find('[data-test="mm-task-accept"]').trigger('click');
    await flushPromises();
    expect(sent('task.accept')[0]).toEqual({ id: 't2' });
    expect(mmRole.value).toBe('部门负责人');
  });
});

describe('任务页签 · 筛选与详情弹窗（2026-12-02）', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 16, 10)); });
  afterEach(() => { vi.useRealTimers(); });

  const many = [
    task({ id: 'a', title: '主控芯片到货跟踪', due: '2026-12-10', projectId: 'p1', projectName: 'A2 量产导入项目', meetingId: 'm1', meetingTitle: '第 3 次周例会', assigneeId: 'u1', assigneeName: '周婷', deptName: '采购部', owners: [{ id: 'u2', name: '刘洋' }] }),
    task({ id: 'b', title: '首件检验方案', due: '2026-11-22', overdue: true, overdueDays: 24, projectId: 'p1', projectName: 'A2 量产导入项目', meetingId: 'm2', meetingTitle: 'A2 量产导入启动会', assigneeId: 'u3', assigneeName: '孙浩', deptName: '品质部', ownerId: 'u2', ownerIds: ['u2', 'u7'], ownerName: '刘洋、陈立峰', owners: [{ id: 'u2', name: '刘洋' }, { id: 'u7', name: '陈立峰' }] }),
    task({ id: 'c', title: '夹具工装到位', due: '2026-12-16', projectId: 'p2', projectName: '数字化工厂一期', meetingId: 'm3', meetingTitle: '一期启动会', assigneeId: 'u1', assigneeName: '周婷', deptName: '采购部', ownerId: 'u9', ownerName: '林晓', owners: [{ id: 'u9', name: '林晓' }] }),
    task({ id: 'd', title: '供应商审核报告', due: '2026-12-20', status: 'to_accept', percent: 0, projectId: 'p2', projectName: '数字化工厂一期', meetingId: 'm3', meetingTitle: '一期启动会', assigneeId: 'u4', assigneeName: '吴刚', deptName: '生产部', ownerId: 'u9', ownerName: '林晓', owners: [{ id: 'u9', name: '林晓' }] }),
  ];
  const rows = (w: VueWrapper) => w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test')!.replace('mm-task-row-', '')).sort();
  const handlers = (): Handlers => ({ ...taskHandlers({ progress: true }), 'task.list': () => many, 'task.get': ({ id }) => ({ task: many.find((t) => t.id === id), names: {}, project: { id: 'p1', name: 'A2', status: 'active', ownerId: 'u9' }, can: { progress: true } }) });

  // 筛选控件（FilterMenu）：点触发器打开弹层，选项 = 名字 + 件数。
  // 这几条用真的 Teleport（弹层挂在 body 上，和 App 里一样）：测试库的 Teleport 替身不会把父组件的更新打进 slot 内容，
  // 会把「弹层里的勾没跟着变」这种真问题和假问题混在一起。查找一律从 body 开始。
  const B = () => new DOMWrapper(document.body);
  function mountReal(component: any) {
    const w = mount(component, { attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    return w;
  }
  const pop = (_w: VueWrapper, k: string) => B().find(`[data-test="mm-tasks-${k}-pop"]`);
  async function openF(w: VueWrapper, k: string) {
    if (!pop(w, k).exists()) await B().find(`[data-test="mm-tasks-${k}"]`).trigger('click');
    await flushPromises();
    expect(pop(w, k).exists()).toBe(true);
    return pop(w, k);
  }
  async function opts(w: VueWrapper, k: string) {
    const p = await openF(w, k);
    const list = p.findAll('[role="option"]').map((o) => (o.find('small').exists() ? `${o.find('span').text()}（${o.find('small').text()}）` : o.find('span').text()));
    await B().find(`[data-test="mm-tasks-${k}"]`).trigger('click'); // 再点一下收起
    await flushPromises();
    return list;
  }
  async function pick(w: VueWrapper, k: string, id: string) {
    const p = await openF(w, k);
    await p.find(`[data-test="mm-tasks-${k}-opt-${id || 'all'}"]`).trigger('click');
    await flushPromises();
    expect(pop(w, k).exists()).toBe(false); // 选完自动收起
  }
  const val = (_w: VueWrapper, dt: string) => (B().find(`[data-test="${dt}"]`).element as HTMLInputElement).value;
  const rowsB = () => B().findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test')!.replace('mm-task-row-', '')).sort();

  it('筛选位置：有对应列的在表头（任务 / 部门负责人 / 截止 / 状态），项目 / 会议 / 派发人在顶部一行；同一种控件、没有原生下拉', async () => {
    install(handlers());
    const w = mountReal(TasksTab);
    await flushPromises();
    const head = B().find('.mm-tt__head');
    for (const k of ['name-filter', 'assignee', 'due', 'status']) expect(head.find(`[data-test="mm-tasks-${k}"]`).exists()).toBe(true);
    const bar = B().find('[data-test="mm-tasks-filters"]');
    for (const k of ['project', 'meeting', 'owner']) expect(bar.find(`[data-test="mm-tasks-${k}"]`).exists()).toBe(true);
    expect(bar.find('[data-test="mm-tasks-name"]').exists()).toBe(false);
    expect(bar.find('[data-test="mm-tasks-assignee"]').exists()).toBe(false);
    // 全部是同一个筛选控件（不再混用原生 select / 日期框 / 搜索框）
    expect(w.findAll('select')).toHaveLength(0);
    expect(w.findAllComponents(FilterMenu)).toHaveLength(7);
    // 默认什么都没筛（截止日期也不限）：表头不显示所选值、漏斗空心
    expect(B().find('[data-test="mm-tasks-due-value"]').exists()).toBe(false);
    expect(B().find('[data-test="mm-tasks-due"] i').classes()).toContain('ri-filter-3-line');
    expect(B().find('[data-test="mm-tasks-status-value"]').exists()).toBe(false);
    expect(B().find('[data-test="mm-tasks-status"] i').classes()).toContain('ri-filter-3-line');
  });

  it('截止日期默认不限（全部任务都显示，没有「近 7 天起」这一项）；选了范围后被挡住的有提示，「不限日期」全部显示；快捷范围与两个日期框联动', async () => {
    install(handlers());
    const w = mountReal(TasksTab);
    await flushPromises();
    let p = await openF(w, 'due');
    expect(val(w, 'mm-tasks-due-from')).toBe('');
    expect(val(w, 'mm-tasks-due-to')).toBe('');
    expect(p.find('[data-test="mm-tasks-due-preset-any"]').attributes('aria-selected')).toBe('true');
    expect(p.find('[data-test="mm-tasks-due-preset-since7"]').exists()).toBe(false);
    expect(rowsB()).toEqual(['a', 'b', 'c', 'd']); // 过了截止的 b（11-22）默认也看得到
    expect(B().find('[data-test="mm-tasks-due-hidden"]').exists()).toBe(false);
    expect(B().find('[data-test="mm-tasks-reset"]').exists()).toBe(false); // 默认条件不算改过
    expect(B().find('[data-test="mm-tasks-due-value"]').exists()).toBe(false); // 不限 = 没筛上
    // 「近 7 天」：截到今天为止；被挡住的有提示，点「不限日期」恢复全部
    await p.find('[data-test="mm-tasks-due-preset-last7"]').trigger('click');
    await flushPromises();
    expect(B().find('[data-test="mm-tasks-due-value"]').text()).toBe('近 7 天');
    expect(rowsB()).toEqual(['a', 'c']);
    expect(B().find('[data-test="mm-tasks-due-hidden"]').text()).toContain('另有 2 项任务的截止日期不在所选范围');
    await B().find('[data-test="mm-tasks-due-clear"]').trigger('click');
    await flushPromises();
    expect(rowsB()).toEqual(['a', 'b', 'c', 'd']);
    expect(B().find('[data-test="mm-tasks-due-hidden"]').exists()).toBe(false);
    p = await openF(w, 'due');
    await p.find('[data-test="mm-tasks-due-preset-last7"]').trigger('click');
    await flushPromises();
    expect(rowsB()).toEqual(['a', 'c']);
    p = await openF(w, 'due');
    // 未来 7 天：12-16 ~ 12-22（选快捷范围后弹层收起）
    await p.find('[data-test="mm-tasks-due-preset-next7"]').trigger('click');
    await flushPromises();
    expect(pop(w, 'due').exists()).toBe(false);
    expect(B().find('[data-test="mm-tasks-due-value"]').text()).toBe('未来 7 天');
    expect(rowsB()).toEqual(['c', 'd']);
    // 手改一端 → 「自定义」，表头写起止日期（今年的省掉年份）
    p = await openF(w, 'due');
    expect(val(w, 'mm-tasks-due-to')).toBe('2026-12-22');
    await B().find('[data-test="mm-tasks-due-from"]').setValue('2026-11-01');
    expect(p.find('[aria-selected="true"]').exists()).toBe(false);
    expect(B().find('[data-test="mm-tasks-due-value"]').text()).toBe('11-01 ~ 12-22');
    expect(rowsB()).toEqual(['a', 'b', 'c', 'd']);
    // 重置回默认（不限）
    await B().find('[data-test="mm-tasks-reset"]').trigger('click');
    expect(rowsB()).toEqual(['a', 'b', 'c', 'd']);
    expect(B().find('[data-test="mm-tasks-due-value"]').exists()).toBe(false);
  });

  it('项目 → 会议级联；负责人 / 派发人（多位任务负责人任一位）；状态；任务名称模糊匹配；换项目清掉不在范围里的会议', async () => {
    install(handlers());
    const w = mountReal(TasksTab);
    await flushPromises();
    // 默认不限日期，不用先清截止筛选
    expect(B().find('[data-test="mm-tasks-due-clear"]').exists()).toBe(false);
    expect(await opts(w, 'project')).toEqual(['全部', 'A2 量产导入项目（2）', '数字化工厂一期（2）']);
    await pick(w, 'project', 'p1');
    expect(rowsB()).toEqual(['a', 'b']);
    expect(B().find('[data-test="mm-tasks-project"]').text()).toContain('A2 量产导入项目');
    expect(await opts(w, 'meeting')).toEqual(['全部', '第 3 次周例会（1）', 'A2 量产导入启动会（1）']);
    expect(await opts(w, 'owner')).toEqual(['全部', '刘洋（2）', '陈立峰（1）']);
    await pick(w, 'owner', 'u7');
    expect(rowsB()).toEqual(['b']);
    await pick(w, 'owner', '');
    await pick(w, 'meeting', 'm2');
    expect(rowsB()).toEqual(['b']);
    expect(await opts(w, 'assignee')).toEqual(['全部', '孙浩 · 品质部（1）']);
    // 换到项目二：会议 m2 不在里面 → 自动清掉
    await pick(w, 'project', 'p2');
    expect(B().find('[data-test="mm-tasks-meeting"]').text()).toContain('全部');
    expect(rowsB()).toEqual(['c', 'd']);
    await pick(w, 'assignee', 'u4');
    expect(rowsB()).toEqual(['d']);
    expect(B().find('[data-test="mm-tasks-assignee-value"]').text()).toBe('吴刚 · 生产部');
    await pick(w, 'assignee', '');
    await pick(w, 'project', '');
    // 状态：按流程先后、带件数（跟着项目 / 会议走）
    expect(await opts(w, 'status')).toEqual(['全部', '待接收（1）', '进行中（3）']);
    await pick(w, 'status', 'to_accept');
    expect(rowsB()).toEqual(['d']);
    expect(B().find('[data-test="mm-tasks-status-value"]').text()).toBe('待接收');
    // 换到没有待接收任务的项目：状态条件自动清掉（不留看不见的条件）
    await pick(w, 'project', 'p1');
    expect(B().find('[data-test="mm-tasks-status-value"]').exists()).toBe(false);
    expect(rowsB()).toEqual(['a', 'b']);
    await pick(w, 'project', '');
    // 名称模糊：字按顺序出现即可（输入框在表头「任务」的弹层里，输入即时生效）
    await openF(w, 'name-filter');
    await B().find('[data-test="mm-tasks-name"]').setValue('夹具到位');
    expect(rowsB()).toEqual(['c']);
    expect(B().find('[data-test="mm-tasks-name-filter-value"]').text()).toBe('夹具到位');
    await B().find('[data-test="mm-tasks-name"]').setValue('不存在');
    expect(B().text()).toContain('没有符合筛选条件的任务');
    expect(B().find('.mm-tt__head').exists()).toBe(true); // 筛空了表头还在，能改回来
    await B().find('[data-test="mm-tasks-name-clear"]').trigger('click');
    expect(rowsB()).toEqual(['a', 'b', 'c', 'd']);
    await B().find('[data-test="mm-tasks-name"]').setValue('夹具');
    await B().find('[data-test="mm-tasks-reset"]').trigger('click');
    expect(B().find('[data-test="mm-tasks-project"]').text()).toContain('全部');
    expect(B().find('[data-test="mm-tasks-name-filter-value"]').exists()).toBe(false);
  });

  it('筛选弹层：Esc 只关弹层（不关别的）、焦点回到触发器；点外面关闭；选项多时可搜索', async () => {
    const lots = Array.from({ length: 10 }, (_, i) => task({ id: `x${i}`, title: `任务${i}`, due: '2026-12-15', assigneeId: `p${i}`, assigneeName: `成员${i}`, deptName: '' }));
    install({ ...handlers(), 'task.list': () => lots });
    const w = mountReal(TasksTab);
    await flushPromises();
    const p = await openF(w, 'assignee');
    // 10 位负责人 > 8：出搜索框，按名字模糊找
    await p.find('[data-test="mm-tasks-assignee-search"]').setValue('成员7');
    expect(p.findAll('[role="option"]').map((o) => o.find('span').text())).toEqual(['成员7']);
    await p.find('[data-test="mm-tasks-assignee-search"]').setValue('没有这个人');
    expect(p.text()).toContain('没有匹配的选项');
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    p.element.dispatchEvent(esc);
    await flushPromises();
    expect(esc.defaultPrevented).toBe(true); // 外面的弹窗看到 defaultPrevented 就不会跟着关
    expect(pop(w, 'assignee').exists()).toBe(false);
    expect(document.activeElement).toBe(B().find('[data-test="mm-tasks-assignee"]').element);
    // 焦点没进弹层（还在触发器上）时按 Esc 也关弹层，并标记已处理
    await openF(w, 'status');
    (B().find('[data-test="mm-tasks-status"]').element as HTMLElement).focus();
    const esc2 = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(esc2);
    await flushPromises();
    expect(esc2.defaultPrevented).toBe(true);
    expect(pop(w, 'status').exists()).toBe(false);
    await openF(w, 'status');
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await flushPromises();
    expect(pop(w, 'status').exists()).toBe(false);
  });

  it('操作列「查看详情」打开详情弹窗；点整行也打开；×、Esc、遮罩关闭', async () => {
    install(handlers());
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
    await w.find('[data-test="mm-task-view-a"]').trigger('click');
    await flushPromises();
    expect(sent('task.get').at(-1)).toEqual({ id: 'a' });
    const dlg = w.find('[data-test="mm-task-dialog"]');
    expect(dlg.find('[role="dialog"]').attributes('aria-modal')).toBe('true');
    expect(dlg.find('[data-test="mm-task-detail"]').text()).toContain('主控芯片到货跟踪');
    expect(dlg.find('[data-test="mm-task-detail"]').classes()).toContain('flat');
    await dlg.find('[data-test="mm-task-detail-close"]').trigger('click');
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
    // 点整行
    await w.find('[data-test="mm-task-row-c"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-task-detail"]').text()).toContain('夹具工装到位');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
    // 遮罩：按下和松开都在遮罩上才关
    await w.find('[data-test="mm-task-view-a"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-task-dialog"]').trigger('mouseup');
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(true);
    await w.find('[data-test="mm-task-dialog"]').trigger('mousedown');
    await w.find('[data-test="mm-task-dialog"]').trigger('mouseup');
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
  });

  it('首页 / 通知点进来：直接打开详情弹窗，不改筛选（默认不限日期，过了截止的也在表里）', async () => {
    install(handlers());
    mmNav.value = { tab: 'tasks', link: { kind: 'task', id: 'b' }, seq: 5 };
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-task-detail"]').text()).toContain('首件检验方案');
    expect(rows(w)).toEqual(['a', 'b', 'c', 'd']);
    expect(w.find('[data-test="mm-tasks-due-value"]').exists()).toBe(false);
  });
});

const projectGet = (status: 'active' | 'closing' = 'active') => ({
  project: { id: 'p1', name: 'A2 量产导入项目', desc: '', ownerId: 'u9', memberIds: ['u9', 'u1'], status, createdAt: new Date(2026, 10, 10).getTime(), createdBy: 'u5', weeklyReports: [] },
  ownerName: '陈立峰',
  members: [{ id: 'u5', name: '陈立峰', deptId: 'd0' }, { id: 'u1', name: '周婷', deptId: 'd1' }],
  meetings: [{ id: 'm1', title: '第 3 次周例会', projectName: 'A2', time: 1, status: 'dispatched', needsMe: false }],
  tasks: [guide, chip],
  stats: { meetings: 4, done: 16, total: 18, overdue: 1, objections: 1, weekRate: 62 },
  deptProgress: [{ deptId: 'd1', name: '研发部', done: 4, total: 5 }],
  decisions: [{ text: '全尺寸检验作为首批量产放行条件', at: 1, meetingTitle: '第 3 次周例会' }],
  closeBlockers: [{ kind: 'task', id: 't3', title: '同步更新作业指导书', reason: '工艺部 郑凯' }, { kind: 'objection', id: 't1', title: '主控芯片到货跟踪', reason: '待你裁决' }],
  can: { editMembers: true, close: true, reviewSummary: true, createMeeting: true },
});

describe('项目页签', () => {
  it('列表计数、默认选中第一个；顶栏 = 搜索 + 状态筛选 + 新建项目（没有「项目」标题）；详情页签 甘特图 / 进度报告 / 总结报告（默认甘特图），成员头像在负责人行', async () => {
    install({
      'project.list': () => [
        { id: 'p1', name: 'A2 量产导入项目', status: 'active', ownerName: '陈立峰', done: 16, total: 18, overdue: 1, rate: 89 },
        { id: 'p2', name: '数字化工厂一期', status: 'active', ownerName: '陈立峰', done: 5, total: 7, overdue: 0, rate: 72 },
        { id: 'p3', name: '老项目', status: 'archived', ownerName: '吴刚', done: 3, total: 3, overdue: 0, rate: 100 },
      ],
      'project.get': () => {
        const g = projectGet();
        return { ...g, project: { ...g.project, ownerId: 'u5', desc: '首批量产导入' } };
      },
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    // 顶栏：搜索、状态筛选、新建项目都在同一行；页面标题和说明删掉
    const head = w.find('.mm-pagehead');
    expect(head.find('[data-test="mm-projects-search"]').exists()).toBe(true);
    expect(head.find('[data-test="mm-projects-filter-active"]').exists()).toBe(true);
    expect(head.find('[data-test="mm-project-new"]').exists()).toBe(true);
    expect(head.find('h2').exists()).toBe(false);
    expect(w.text()).not.toContain('汇总查看项目下的会议、任务和报告');
    expect(w.find('.mm-plist [data-test="mm-projects-search"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-projects-filter-active"]').text()).toContain('2');
    expect(w.find('[data-test="mm-projects-filter-archived"]').text()).toContain('1');
    expect(w.find('[data-test="mm-project-card-p1"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-project-card-p1"]').text()).toContain('逾期 1');
    expect(w.find('[data-test="mm-project-card-p1"]').text()).toContain('89%');
    expect(mmRole.value).toBe('项目成员');
    // 统计条、项目说明、概览 / 会议 / 任务页签都删掉；换成甘特图，默认落在甘特图
    expect(w.find('[data-test="mm-project-stats"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-close-blockers"]').exists()).toBe(false);
    expect(w.find('.mm-pd__desc').exists()).toBe(false);
    expect(w.find('.mm-pd__titlerow h3').attributes('title')).toBe('首批量产导入');
    expect(w.findAll('.mm-pd__tabs [role="tab"]').map((b) => b.text().replace(/\d+$/, '').trim())).toEqual(['甘特图', '进度报告', '总结报告']);
    expect(w.find('[data-test="mm-pd-tab-gantt"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-gantt"]').exists()).toBe(true);
    await w.find('[data-test="mm-pd-tab-reports"]').trigger('click');
    expect(w.find('[data-test="mm-project-reports"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-gantt"]').exists()).toBe(false);
    // 成员头像在负责人那一行，负责人排第一并标出
    const members = w.find('.mm-pd__metarow [data-test="mm-project-members"]');
    expect(members.findAll('i').map((i) => i.attributes('title'))).toEqual(['陈立峰（负责人）', '周婷']);
    expect(members.find('i.owner').text()).toBe('陈');
  });

  it('成员超过 10 位：摆 9 个头像，其余收成「+N」，悬停看名字', async () => {
    const people = Array.from({ length: 13 }, (_, i) => ({ id: `u${i}`, name: `成员${i}`, deptId: 'd0' }));
    install({
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active', ownerName: '成员12', done: 0, total: 0, overdue: 0, rate: 0 }],
      'project.get': () => { const g = projectGet(); return { ...g, members: people, project: { ...g.project, ownerId: 'u12', memberIds: people.map((x) => x.id) } }; },
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    const avs = w.findAll('[data-test="mm-project-members"] i');
    expect(avs).toHaveLength(10);
    expect(avs[0]!.attributes('title')).toBe('成员12（负责人）');
    const more = w.find('[data-test="mm-project-members-more"]');
    expect(more.text()).toBe('+4');
    expect(more.attributes('title')).toBe(['成员8', '成员9', '成员10', '成员11'].join('、'));
  });

  it('发起结项不通过：列出未完成事项', async () => {
    install({
      'project.list': () => [{ id: 'p1', name: 'A2 量产导入项目', status: 'active', ownerName: '陈立峰', done: 16, total: 18, overdue: 1, rate: 89 }],
      'project.get': () => projectGet(),
      'project.close': () => ({ ok: false, items: [{ kind: 'task', id: 't3', title: '同步更新作业指导书', reason: '进行中' }] }),
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    await w.find('[data-test="mm-project-close"]').trigger('click');
    await flushPromises();
    expect(sent('project.close')[0]).toEqual({ id: 'p1' });
    expect(w.find('[data-test="mm-close-fail"]').text()).toContain('结项检查未通过，还有 1 项未完成');
    expect(w.find('[data-test="mm-close-fail"]').text()).toContain('同步更新作业指导书');
  });

  it('首页「总结报告待审核」点进来：切到结项中筛选并打开总结报告页签', async () => {
    install({
      'project.list': () => [
        { id: 'p1', name: 'A2', status: 'active', ownerName: '陈立峰', done: 1, total: 2, overdue: 0, rate: 50 },
        { id: 'p2', name: '华东生产基地扩产', status: 'closing', ownerName: '吴刚', done: 2, total: 2, overdue: 0, rate: 100 },
      ],
      'project.get': ({ id }) => ({
        ...projectGet('closing'),
        project: { ...projectGet('closing').project, id, summary: { id: 's1', kind: 'summary', generatedAt: 1, markdown: '# 项目总结\n\n按期完成。', stats: { total: 2, done: 2, cancelled: 0, overdue: 0, onTime: 2, late: 0, completionRate: 100 } } },
      }),
    });
    mmNav.value = { tab: 'projects', link: { kind: 'project_summary', id: 'p2' }, seq: 7 };
    const w = mountIt(ProjectsTab);
    await flushPromises();
    expect(w.find('[data-test="mm-projects-filter-closing"]').classes()).toContain('on');
    expect(sent('project.get').at(-1)).toEqual({ id: 'p2' });
    expect(w.find('[data-test="mm-project-summary"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-report-view"]').html()).toContain('<h1');
    expect(w.find('[data-test="mm-summary-approve"]').exists()).toBe(true);
  });

  it('进度报告上下结构：日期卡片一行、放不下左右滚动（箭头 / 滚轮 / ← →），下面是选中的报告', async () => {
    const rep = (id: string, from: string, to: string, at: number) => ({ id, kind: 'weekly', periodFrom: new Date(from).getTime(), periodTo: new Date(to).getTime(), generatedAt: at, markdown: `# 报告 ${id}`, stats: { total: 4, done: 2, cancelled: 0, overdue: 0, onTime: 2, late: 0, completionRate: 50 } });
    install({
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active', ownerName: '陈立峰', done: 1, total: 2, overdue: 0, rate: 50 }],
      'project.get': () => { const g = projectGet(); return { ...g, project: { ...g.project, weeklyReports: [rep('r1', '2026-11-09', '2026-11-15', 1), rep('r2', '2026-11-16', '2026-11-22', 2), rep('r3', '2026-11-23', '2026-11-29', 3)] } }; },
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    await w.find('[data-test="mm-pd-tab-reports"]').trigger('click');
    const list = w.find('.mm-prp__list');
    expect(list.attributes('aria-orientation')).toBe('horizontal');
    // 新的在左、默认选中最新一份；报告在卡片下面
    expect(list.findAll('[role="option"]').map((b) => b.attributes('data-test'))).toEqual(['mm-report-r3', 'mm-report-r2', 'mm-report-r1']);
    expect(w.find('[data-test="mm-report-r3"]').attributes('aria-selected')).toBe('true');
    expect(w.find('[data-test="mm-report-view"]').text()).toContain('报告 r3');
    expect(w.find('.mm-prp__stack > .mm-prp__strip + *').attributes('data-test')).toBe('mm-report-view');
    // 放得下：没有箭头
    expect(w.find('[data-test="mm-report-prev"]').exists()).toBe(false);
    await w.find('[data-test="mm-report-r1"]').trigger('click');
    expect(w.find('[data-test="mm-report-view"]').text()).toContain('报告 r1');
    // ← → 换选中
    await list.trigger('keydown', { key: 'ArrowLeft' });
    expect(w.find('[data-test="mm-report-r2"]').attributes('aria-selected')).toBe('true');
    await list.trigger('keydown', { key: 'Home' });
    expect(w.find('[data-test="mm-report-view"]').text()).toContain('报告 r3');
    // 模拟一行放不下：出现左右箭头；在最左时左箭头不可点；滚轮竖滚变横滚；滚到最右右箭头不可点
    const el = list.element as HTMLElement;
    let x = 0;
    Object.defineProperty(el, 'scrollWidth', { configurable: true, get: () => 900 });
    Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => 400 });
    Object.defineProperty(el, 'scrollLeft', { configurable: true, get: () => x, set: (v: number) => { x = Math.max(0, Math.min(500, v)); } });
    await list.trigger('scroll');
    expect(w.find('[data-test="mm-report-prev"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-report-next"]').attributes('disabled')).toBeUndefined();
    const wheel = new WheelEvent('wheel', { deltaY: 120, cancelable: true });
    el.dispatchEvent(wheel);
    expect(x).toBe(120);
    expect(wheel.defaultPrevented).toBe(true);
    x = 500;
    await list.trigger('scroll');
    expect(w.find('[data-test="mm-report-next"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-report-prev"]').attributes('disabled')).toBeUndefined();
  });

  describe('甘特图（2026-12-02）', () => {
    beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 16, 10)); });
    afterEach(() => { vi.useRealTimers(); });
    const at = (mo: number, d: number, h = 9) => new Date(2026, mo - 1, d, h).getTime();
    const ganttGet = () => ({
      ...projectGet(),
      meetings: [
        { id: 'm2', title: '第 2 次周例会', projectName: 'A2', time: at(12, 10), status: 'pending_confirm', needsMe: false },
        { id: 'm1', title: '第 1 次周例会', projectName: 'A2', time: at(11, 20, 14), status: 'dispatched', needsMe: false },
      ],
      tasks: [
        task({ id: 'g1', meetingId: 'm1', title: '样机评审', createdAt: at(11, 21), due: '2026-12-05', status: 'done', doneAt: at(12, 3, 17), percent: 100 }),
        task({ id: 'g2', meetingId: 'm1', title: '主控芯片到货', createdAt: at(11, 21), due: '2026-12-12', overdue: true, overdueDays: 4, percent: 40 }),
        task({ id: 'g3', meetingId: 'm2', title: '作业指导书', createdAt: at(12, 11), due: '2026-12-20', percent: 60 }),
        task({ id: 'g4', meetingId: 'm2', title: '已取消', status: 'cancelled', createdAt: at(12, 11), due: '2026-12-22' }),
        task({ id: 'g5', meetingId: 'mX', title: '别处来的', createdAt: at(12, 14), due: '2026-12-18' }),
      ],
    });
    const mountGantt = async (get: () => unknown = ganttGet) => {
      install({ 'project.list': () => [{ id: 'p1', name: 'A2', status: 'active', ownerName: '陈立峰', done: 1, total: 4, overdue: 1, rate: 25 }], 'project.get': get });
      const w = mountIt(ProjectsTab);
      await flushPromises();
      return w;
    };
    const left = (el: { attributes: (k: string) => string | undefined }) => Number(/inset-inline-start:\s*([\d.]+)px/.exec(el.attributes('style') || '')?.[1]);
    const width = (el: { attributes: (k: string) => string | undefined }) => Number(/width:\s*([\d.]+)px/.exec(el.attributes('style') || '')?.[1]);

    it('会议按时间排、下面跟它派的任务，别处来的任务归「其他任务」，已取消的不画；汇总数字；按天刻度（跨度一个多月）', async () => {
      const w = await mountGantt();
      const g = w.find('[data-test="mm-gantt"]');
      expect(g.find('[data-test="mm-gantt-summary"]').text()).toBe('2 场会议 · 4 项任务（已完成 1，逾期 1）');
      const rowsOrder = g.findAll('.mm-gantt__row:not(.head)').map((r) => r.attributes('data-test'));
      expect(rowsOrder).toEqual(['mm-gantt-m-m1', 'mm-gantt-t-g1', 'mm-gantt-t-g2', 'mm-gantt-m-m2', 'mm-gantt-t-g3', 'mm-gantt-m-other', 'mm-gantt-t-g5']);
      expect(g.find('[data-test="mm-gantt-m-m1"]').text()).toContain('第 1 次周例会');
      expect(g.find('[data-test="mm-gantt-m-m1"]').text()).toContain('1/2 项完成');
      expect(g.find('[data-test="mm-gantt-m-other"]').text()).toContain('其他任务');
      expect(g.find('[data-test="mm-gantt-scale-day"]').attributes('aria-selected')).toBe('true');
    });

    it('条的位置和长度按日期算（按天 30px / 天，起点是 11-16 周一）；进度填色；逾期从截止画虚线到今天；完成那天有标记', async () => {
      const w = await mountGantt();
      const b1 = w.find('[data-test="mm-gantt-bar-g1"]');
      expect(left(b1)).toBe(5 * 30); // 11-21
      expect(width(b1)).toBe(15 * 30); // 11-21 ~ 12-05 含当天
      expect(b1.classes()).toContain('ok');
      const b2 = w.find('[data-test="mm-gantt-bar-g2"]');
      expect(b2.classes()).toContain('bad');
      expect(b2.find('.fill').attributes('style')).toContain('width: 40%');
      expect(b2.attributes('title')).toContain('逾期 4 天');
      const late = w.find('[data-test="mm-gantt-late-g2"]');
      expect(left(late)).toBe(27 * 30); // 12-13
      expect(width(late)).toBe(4 * 30); // 12-13 ~ 12-16
      expect(w.find('[data-test="mm-gantt-late-g3"]').exists()).toBe(false);
      expect(w.find('[data-test="mm-gantt-t-g1"] .mm-gantt__done').exists()).toBe(true);
      expect(w.find('[data-test="mm-gantt-t-g2"] .mm-gantt__done').exists()).toBe(false);
      // 会议菱形在开会那天，今天线在 12-16
      expect(left(w.find('[data-test="mm-gantt-m-m1"] .mm-gantt__dia'))).toBe(4 * 30 + 15);
      expect(left(w.find('.mm-gantt__today'))).toBe(260 + 30 * 30 + 15);
      expect(w.find('.mm-gantt__ticks .today').text()).toBe('16');
    });

    it('点会议 / 任务名、点任务条跳到对应详情；会议可以收起；切刻度换宽度；没有会议和任务时给空状态', async () => {
      const w = await mountGantt();
      await w.find('[data-test="mm-gantt-m-m2"] .mm-gantt__name').trigger('click');
      expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm2' } });
      await w.find('[data-test="mm-gantt-bar-g3"]').trigger('click');
      expect(mmNav.value).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 'g3' } });
      await w.find('[data-test="mm-gantt-t-g1"] .mm-gantt__name').trigger('click');
      expect(mmNav.value).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 'g1' } });
      // 收起第 1 次周例会
      const fold = w.find('[data-test="mm-gantt-m-m1"] .mm-gantt__fold');
      expect(fold.attributes('aria-expanded')).toBe('true');
      await fold.trigger('click');
      expect(w.find('[data-test="mm-gantt-t-g1"]').exists()).toBe(false);
      expect(w.find('[data-test="mm-gantt-t-g3"]').exists()).toBe(true);
      // 按周：12px / 天
      await w.find('[data-test="mm-gantt-scale-week"]').trigger('click');
      expect(width(w.find('[data-test="mm-gantt-bar-g3"]'))).toBe(10 * 12);
      expect(w.findAll('.mm-gantt__ticks span').map((x) => x.text())).toContain('12/14');
      await w.find('[data-test="mm-gantt-scale-month"]').trigger('click');
      expect(w.find('.mm-gantt__ticks').exists()).toBe(false);
      expect(w.findAll('.mm-gantt__months span').map((x) => x.text())).toEqual(['2026-11', '2026-12']);
      // 空项目
      const e = await mountGantt(() => ({ ...projectGet(), meetings: [], tasks: [] }));
      expect(e.find('[data-test="mm-gantt-empty"]').text()).toBe('这个项目还没有会议和任务');
    });
  });

  it('编辑成员：主进程拒绝时显示原因', async () => {
    install({
      'people.list': () => ({ depts: [{ id: 'd1', name: '采购部', leaderIds: ['u1'] }], people: [{ id: 'u5', name: '陈立峰', deptId: 'd1' }, { id: 'u1', name: '周婷', deptId: 'd1' }] }),
      'project.members': () => { throw new Error("Error invoking remote method 'x': Error: 该成员还有未完成事项"); },
    });
    const w = mountIt(ProjectMembersDialog, { open: true, projectId: 'p1', ownerId: 'u5', memberIds: ['u5', 'u1'] });
    await flushPromises();
    await w.find('[data-test="mm-pp-u1"]').trigger('click');
    await w.find('[data-test="mm-pm-save"]').trigger('click');
    await flushPromises();
    expect(sent('project.members')[0]).toEqual({ id: 'p1', memberIds: ['u5'] });
    expect(w.find('[data-test="mm-pm-error"]').text()).toBe('该成员还有未完成事项');
  });
});

describe('系统设置页签', () => {
  const settingsHandlers = (): Handlers => ({
    'settings.get': () => ({ ...MM_DEFAULT_SETTINGS, adminIds: ['u9'] }),
    'people.list': () => ({ depts: [{ id: 'd1', name: '研发部', leaderIds: ['u3'] }], people: [{ id: 'u3', name: '赵磊', deptId: 'd1' }, { id: 'u4', name: '钱程', deptId: 'd1' }] }),
    boot: () => mmBoot.value,
    'voiceprint.list': () => [
      { person: { id: 'u3', name: '赵磊', deptId: 'd1' }, deptName: '研发部', status: 'collected', consentAt: new Date(2026, 10, 10, 9, 42, 26).getTime(), enrolledAt: new Date(2026, 10, 10, 9, 42).getTime() },
      { person: { id: 'u4', name: '钱程', deptId: 'd1' }, deptName: '研发部', status: 'missing' },
    ],
    'voiceprint.enroll': () => ({}),
    'voiceprint.enrollData': () => ({ ok: true, seconds: 12 }),
    'settings.save': ({ patch }) => ({ ...MM_DEFAULT_SETTINGS, adminIds: ['u9'], ...patch }),
  });

  it('左侧标题和菜单一直留在原处：网格拿到两栏高度（右侧面板自己滚），换设置项右侧回到顶部', async () => {
    install(settingsHandlers());
    const w = mountIt(SettingsTab);
    await flushPromises();
    const grid = w.find('[data-test="mm-settings-grid"]');
    expect(grid.exists()).toBe(true);
    const h = (grid.element as HTMLElement).style.getPropertyValue('--mm-pane-h');
    expect(h).toMatch(/^\d+px$/);
    expect(parseInt(h, 10)).toBeGreaterThanOrEqual(480);
    // 菜单和面板是网格的两栏（标题在网格外面、不随右侧滚动）
    expect(grid.find(':scope > .mm-smenu').exists()).toBe(true);
    expect(grid.find(':scope > [data-test="mm-settings-panel"]').exists()).toBe(true);
    expect(w.find('.mm-pagehead').element.contains(grid.element)).toBe(false);
    const panel = w.find('[data-test="mm-settings-panel"]').element as HTMLElement;
    panel.scrollTop = 300;
    await w.find('[data-test="mm-settings-menu-params"]').trigger('click');
    await flushPromises();
    expect(panel.scrollTop).toBe(0);
  });

  it('非管理员看不到设置', async () => {
    install(settingsHandlers());
    mmBoot.value!.me.isAdmin = false;
    const w = mountIt(SettingsTab);
    await flushPromises();
    expect(w.find('[data-test="mm-settings-denied"]').exists()).toBe(true);
    expect(calls).toHaveLength(0);
  });

  it('声纹库：覆盖率、授权时间带秒；导入录音代为采集要勾同意', async () => {
    install(settingsHandlers());
    const w = mountIt(SettingsTab);
    await flushPromises();
    expect(w.find('[data-test="mm-vp-coverage"]').text()).toContain('覆盖率 50% · 还有 1 人未采集');
    expect(w.find('[data-test="mm-vp-row-u3"]').text()).toContain('2026-11-10 09:42:26');
    await w.find('[data-test="mm-vp-filter-missing"]').trigger('click');
    expect(w.find('[data-test="mm-vp-row-u3"]').exists()).toBe(false);
    await w.find('[data-test="mm-vp-import"]').trigger('click');
    await w.find('[data-test="mm-pp-u4"]').trigger('click');
    const input = w.find('[data-test="mm-vp-file"]');
    Object.defineProperty(input.element, 'files', { value: [new File(['x'], '林晓.m4a')] });
    await input.trigger('change');
    expect(w.find('[data-test="mm-vp-import-submit"]').attributes('disabled')).toBeDefined();
    await w.find('[data-test="mm-vp-consent"]').setValue(true);
    await w.find('[data-test="mm-vp-import-submit"]').trigger('click');
    await flushPromises();
    expect(sent('voiceprint.enroll')[0]).toEqual({ personId: 'u4', path: '/Users/me/录音/林晓.m4a', consent: true });
  });

  it('声纹库：现场录音采集要录完并勾同意，走 voiceprint.enrollData 提交', async () => {
    install(settingsHandlers());
    const w = mountIt(SettingsTab);
    await flushPromises();
    await w.find('[data-test="mm-vp-rec-u4"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-rec-script"]').text()).toContain('钱程');
    expect(w.find('[data-test="mm-vp-rec-submit"]').attributes('disabled')).toBeDefined();
    w.findComponent({ name: 'VoiceRecorder' }).vm.$emit('recorded', { data: 'QUJD', ext: 'webm', seconds: 12 });
    await flushPromises();
    expect(w.find('[data-test="mm-vp-rec-submit"]').attributes('disabled')).toBeDefined();
    await w.find('[data-test="mm-vp-rec-consent"]').setValue(true);
    expect(w.find('[data-test="mm-vp-rec-submit"]').attributes('disabled')).toBeUndefined();
    await w.find('[data-test="mm-vp-rec-submit"]').trigger('click');
    await flushPromises();
    expect(sent('voiceprint.enrollData')[0]).toEqual({ personId: 'u4', consent: true, data: 'QUJD', ext: 'webm' });
  });

  it('声纹库：会议补充只有本人能开关（先确认），别人的只显示状态；旧模型声纹提示重录', async () => {
    const h = settingsHandlers();
    let learn = false;
    install({
      ...h,
      'voiceprint.list': () => [
        { person: { id: 'u9', name: '林晓', deptId: 'd0' }, deptName: '总经办', status: 'collected', consentAt: 1, enrolledAt: 2, autoLearn: learn, extraCount: learn ? 2 : 0 },
        { person: { id: 'u3', name: '赵磊', deptId: 'd1' }, deptName: '研发部', status: 'collected', consentAt: 1, enrolledAt: 3, autoLearn: true, extraCount: 3, needsUpdate: true },
        { person: { id: 'u4', name: '钱程', deptId: 'd1' }, deptName: '研发部', status: 'missing' },
      ],
      'voiceprint.autoLearn.set': ({ enabled }: any) => { learn = !!enabled; return { autoLearn: learn }; },
    } as any);
    const w = mountIt(SettingsTab);
    await flushPromises();
    // 别人：只显示状态，没有开关；旧模型提示重录 + 复制重录链接
    expect(w.find('[data-test="mm-vp-learn-u3"]').text()).toContain('会议补充 3 条');
    expect(w.find('[data-test="mm-vp-old-u3"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-vp-row-u3"]').text()).toContain('复制重录链接');
    expect(w.findAll('[data-test="mm-vp-learn-toggle"]').length).toBe(1);
    expect(w.find('[data-test="mm-vp-row-u9"] [data-test="mm-vp-learn-toggle"]').text()).toBe('开启会议补充');
    await w.find('[data-test="mm-vp-learn-toggle"]').trigger('click');
    await flushPromises();
    expect(sent('voiceprint.autoLearn.set')[0]).toEqual({ enabled: true });
    expect(w.find('[data-test="mm-vp-learn-u9"]').text()).toContain('会议补充 2 条');
    expect(w.find('[data-test="mm-vp-learn-toggle"]').text()).toBe('关闭会议补充');
  });

  it('参数设置：只把四个周期作为 patch 保存', async () => {
    install(settingsHandlers());
    const w = mountIt(SettingsTab);
    await flushPromises();
    await w.find('[data-test="mm-settings-menu-params"]').trigger('click');
    await w.find('[data-test="mm-param-confirmTimeoutHours"]').setValue('12');
    await w.find('[data-test="mm-params-save"]').trigger('click');
    await flushPromises();
    expect(sent('settings.save')[0]).toEqual({ patch: { confirmTimeoutHours: 12, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 } });
  });
});
