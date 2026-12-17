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
import SettingsParams from './SettingsParams.vue';
import SettingsRoles from './SettingsRoles.vue';
import SettingsWecom from './SettingsWecom.vue';
import ObjectionPanel from './ObjectionPanel.vue';
import ProjectReports from './ProjectReports.vue';
import ProjectMembersDialog from './ProjectMembersDialog.vue';
import { mmBoot, mmNav, mmRole } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

function task(p: Partial<MmTaskView> & { id: string }): MmTaskView {
  return {
    projectId: 'p1', meetingId: 'm1', planItemId: 'i1', deptId: 'd1', assigneeId: 'u1', ownerId: 'u2',
    title: p.id, standard: '到货 200 套', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
    objectionHistory: [], progressLog: [], events: [], reminders: {},
    overdue: false, overdueDays: 0, projectName: 'A2 量产导入项目', meetingTitle: 'A2 第 3 次周例会', deptName: '采购部', assigneeName: '周婷', ownerName: '刘洋',
    owners: [{ id: 'u2', name: '刘洋', deptName: '运营中心' }],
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
      'task.list': () => [{ ...done, due: '2026-12-30' }, { ...guide, start: '2026-11-25', due: '2026-12-01' }, { ...chip, due: '2026-12-15', createdAt: new Date(2026, 11, 2, 9).getTime() }, { ...jig, due: '2026-12-20' }],
    });
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-plan-banner"]').exists()).toBe(false);
    expect(w.text()).not.toContain('执行方案待你确认');
    expect(sent('home.get')).toEqual([]);
    expect(sent('task.list')[0]).toEqual({ view: 'received' }); // 2.3.0 用户定：默认「我接收的」
    // 没有分组行、没有展开 / 收起
    expect(w.find('.mm-tt__group').exists()).toBe(false);
    expect(w.find('[data-test^="mm-tt-fold-"]').exists()).toBe(false);
    for (const g of ['需要处理 ·', '进行中 ·', '已完成 ·']) expect(w.text()).not.toContain(g);
    const order = w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test')!.replace('mm-task-row-', ''));
    expect(order).toEqual(['t4', 't2', 't1', 't3']); // 截止 12-30 → 12-20 → 12-15 → 12-01，不按状态分档
    expect(w.find('[data-test="mm-task-row-t3"]').text()).toContain('逾期 2 天');
    // 2.1.1：「截止」列改成「任务时间」：起始日期在上、截止日期在下（带年份）；逾期只把截止那行标红
    expect(w.find('[data-test="mm-tasks-due"]').text()).toContain('任务时间');
    expect(w.find('.mm-tt__head').text()).not.toContain('截止');
    const cell = w.find('[data-test="mm-task-time-t3"]');
    expect(cell.findAll('.mm-tt__d').map((x) => x.text())).toEqual(['2026-11-25', '2026-12-01']);
    expect(cell.find('.mm-tt__d.due').text()).toBe('2026-12-01');
    expect(cell.classes()).toContain('bad');
    // 没填起始日期（会议方案派发的）：起始按下发那天
    expect(w.find('[data-test="mm-task-time-t1"]').findAll('.mm-tt__d').map((x) => x.text())).toEqual(['2026-12-02', '2026-12-15']);
    expect(w.find('[data-test="mm-task-row-t1"]').text()).toContain('待裁决');
    // 表头多了「操作」列，每行一个「⋯」（2.1.1：「查看详情」和动作都收在它的菜单里）
    expect(w.find('.mm-tt__head').text()).toContain('操作');
    // 2.1.0 三个角色：任务 / 任务负责人 / 部门负责人 / 执行人；每行是「姓名 · 部门」
    const heads = w.findAll('.mm-tt__head > span').map((x) => x.text());
    expect(heads.indexOf('任务负责人')).toBe(1);
    expect(heads.indexOf('部门负责人')).toBe(2);
    expect(heads.indexOf('执行人')).toBe(3);
    expect(heads).not.toContain('项目负责人');
    const ownerCell = w.find('[data-test="mm-task-owner-t3"]');
    // 2.6.0（「只显示名字，不显示图标和部门」）：人名列只写名字，部门在悬停提示里
    expect(ownerCell.find('.mm-tt__name').text()).toBe('刘洋');
    expect(ownerCell.find('.mm-tt__name').attributes('title')).toBe('刘洋 · 运营中心');
    expect(ownerCell.find('.mm-pc').exists()).toBe(false);
    expect(ownerCell.text()).not.toContain('运营中心');
    expect(w.find('[data-test="mm-task-owner-more-t3"]').exists()).toBe(false);
    // 每行的格子数和表头一样多（列对得齐）
    expect(w.find('[data-test="mm-task-row-t3"]').findAll(':scope > span').length).toBe(heads.length);
    expect(w.find('[data-test="mm-task-more-t3"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-task-view-t3"]').exists()).toBe(false); // 不再常摆在行里
  });

  it('任务负责人列：多位时显示第一位 +N、悬停看全部；老版本主进程没有 owners 时退回名字；都没有显示 —', async () => {
    install({
      ...taskHandlers(),
      'task.list': () => [
        task({ id: 't7', title: '两位负责人', owners: [{ id: 'u2', name: '刘洋', deptName: '运营中心' }, { id: 'u5', name: '陈立峰', deptName: '总经办' }] }),
        task({ id: 't8', title: '旧主进程', owners: undefined, ownerName: '刘洋' }),
        task({ id: 't9', title: '没有负责人', owners: [], ownerName: '' }),
      ],
    });
    const w = mountIt(TasksTab);
    await flushPromises();
    const two = w.find('[data-test="mm-task-owner-t7"]');
    expect(two.find('.mm-tt__name').text()).toBe('刘洋');
    expect(w.find('[data-test="mm-task-owner-more-t7"]').text()).toBe('+1');
    expect(two.attributes('title')).toBe('刘洋、陈立峰');
    const old = w.find('[data-test="mm-task-owner-t8"]');
    expect(old.find('.mm-tt__name').text()).toBe('刘洋');
    expect(old.find('.mm-tt__name').attributes('title')).toBe('刘洋');
    const none = w.find('[data-test="mm-task-owner-t9"]');
    expect(none.text()).toBe('—');
    expect(none.find('.mm-pc').exists()).toBe(false);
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
    // 2.3.0：变更记录并进任务的「动态」时间线
    expect(drawer.find('[data-test="mm-td-records"]').text()).toContain('不接受驳回，提交裁决');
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

  it('异议表单：任务数据刷新（同一任务、同一阶段的新对象）不收起正在写的驳回理由；阶段变了、换了任务才收起（审查 R2）', async () => {
    install({});
    const reviewing = task({ id: 't9', objection: { ...chip.objection!, stage: 'review', review: undefined } });
    const w = mountIt(ObjectionPanel, { task: reviewing, can: { review: true }, names: {} });
    await w.find('[data-test="mm-ob-reject"]').trigger('click');
    await w.find('[data-test="mm-ob-note"]').setValue('先用试产库存顶两周');
    // 后台刷新：还是这个任务、还在复核，只是拿到了新对象（别人更新了进度）
    await w.setProps({ task: { ...reviewing, objection: { ...reviewing.objection! }, percent: 35 } });
    expect(w.find('[data-test="mm-ob-form"]').exists()).toBe(true);
    expect((w.find('[data-test="mm-ob-note"]').element as HTMLTextAreaElement).value).toBe('先用试产库存顶两周');
    // 阶段变了（已经被处理）：表单收起
    await w.setProps({ task: { ...reviewing, objection: { ...reviewing.objection!, stage: 'dept_reply', review: { by: 'u2', at: 20, decision: 'reject', note: '维持' } } } });
    expect(w.find('[data-test="mm-ob-form"]').exists()).toBe(false);
    // 换了任务：也收起
    await w.setProps({ task: reviewing });
    await w.find('[data-test="mm-ob-adopt"]').trigger('click');
    expect(w.find('[data-test="mm-ob-form"]').exists()).toBe(true);
    await w.setProps({ task: { ...reviewing, id: 't10' } });
    expect(w.find('[data-test="mm-ob-form"]').exists()).toBe(false);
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
    // 替身里当前身份（u9）不是这个任务的部门负责人（u1），能接收就是执行人（2.1.0 三个角色）
    expect(mmRole.value).toBe('执行人');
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
    for (const k of ['name-filter', 'lead', 'assignee', 'due', 'status']) expect(head.find(`[data-test="mm-tasks-${k}"]`).exists()).toBe(true);
    const bar = B().find('[data-test="mm-tasks-filters"]');
    for (const k of ['project', 'meeting', 'owner']) expect(bar.find(`[data-test="mm-tasks-${k}"]`).exists()).toBe(true);
    expect(bar.find('[data-test="mm-tasks-name"]').exists()).toBe(false);
    expect(bar.find('[data-test="mm-tasks-assignee"]').exists()).toBe(false);
    // 全部是同一个筛选控件（不再混用原生 select / 日期框 / 搜索框）
    expect(w.findAll('select')).toHaveLength(0);
    expect(w.findAllComponents(FilterMenu)).toHaveLength(8);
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

  /** 操作列「⋯」→ 菜单（2.1.1） */
  const openMenu = async (w: VueWrapper, id: string) => {
    await w.find(`[data-test="mm-task-more-${id}"]`).trigger('click');
    await flushPromises();
  };
  const menuLabels = (w: VueWrapper, id: string) => w.findAll(`[data-test="mm-task-menu-${id}"] [role="menuitem"]`).map((b) => b.text());

  it('操作列「⋯ → 查看详情」打开详情弹窗；点整行也打开；×、Esc、遮罩关闭', async () => {
    install(handlers());
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
    await openMenu(w, 'a');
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
    await openMenu(w, 'a');
    await w.find('[data-test="mm-task-view-a"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-task-dialog"]').trigger('mouseup');
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(true);
    await w.find('[data-test="mm-task-dialog"]').trigger('mousedown');
    await w.find('[data-test="mm-task-dialog"]').trigger('mouseup');
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
  });

  it('「⋯」菜单：能取消的待接收任务有「取消任务」，确认后发 task.delete，不开详情（2.16.0）', async () => {
    install({
      ...handlers(),
      'task.get': ({ id }) => ({ task: many.find((t) => t.id === id), names: {}, roles: { ownerIds: ['u9'], deptLeadId: 'u1', executorId: '' }, can: id === 'd' ? { assign: true, delete: true } : { progress: true } }),
      'task.delete': () => ({}),
    });
    const w = mountIt(TasksTab);
    await flushPromises();
    await openMenu(w, 'a');
    expect(menuLabels(w, 'a')).not.toContain('取消任务');
    await openMenu(w, 'a');
    await openMenu(w, 'd');
    expect(menuLabels(w, 'd')).toEqual(['查看详情', '改派', '取消任务']);
    await w.find('[data-test="mm-task-menu-delete"]').trigger('click');
    await flushPromises();
    expect(sent('task.delete')).toEqual([{ id: 'd' }]);
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
  });

  it('「⋯」菜单：查看详情 + 详情底部同样的动作（按 task.get 的权限，只读）；接收任务直接办，其余打开详情并展开表单', async () => {
    const can: Record<string, Record<string, boolean>> = {
      a: { progress: true, complete: true, change: true },
      d: { accept: true, object: true, assign: true },
    };
    install({
      ...handlers(),
      'task.get': ({ id }) => ({ task: many.find((t) => t.id === id), names: {}, roles: { ownerIds: ['u9'], deptLeadId: id === 'd' ? 'u9' : 'u1', executorId: '' }, can: can[id] ?? {} }),
      'task.accept': () => ({}),
    });
    const w = mountIt(TasksTab);
    await flushPromises();
    // 待接收、我是部门负责人：接收任务 / 提出异议 / 转给员工
    await openMenu(w, 'd');
    expect(sent('task.get').at(-1)).toEqual({ id: 'd' });
    expect(menuLabels(w, 'd')).toEqual(['查看详情', '接收任务', '提出异议', '转给员工']);
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false); // 只开菜单，不开详情
    // 再点一次「⋯」收起；换一行只开那一行的
    await openMenu(w, 'd');
    expect(w.find('[data-test="mm-task-menu-d"]').exists()).toBe(false);
    await openMenu(w, 'a');
    expect(menuLabels(w, 'a')).toEqual(['查看详情', '更新进度', '标记完成', '申请变更']);
    // 更新进度：打开详情并直接展开进度表单
    await w.find('[data-test="mm-task-menu-progress"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-task-menu-a"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-task-dialog"] [data-test="mm-form-progress"]').exists()).toBe(true);
    await w.find('[data-test="mm-task-detail-close"]').trigger('click');
    // 之后正常点开同一行：不再自动展开表单
    await w.find('[data-test="mm-task-row-a"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-form-progress"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-task-progress"]').exists()).toBe(true); // 详情底部的按钮还在
    await w.find('[data-test="mm-task-detail-close"]').trigger('click');
    // 申请变更 → 异议 / 变更表单
    await openMenu(w, 'a');
    await w.find('[data-test="mm-task-menu-change"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-form-raise"]').exists()).toBe(true);
    await w.find('[data-test="mm-task-detail-close"]').trigger('click');
    // 接收任务：不开详情，直接接收并刷新列表
    const lists = sent('task.list').length;
    await openMenu(w, 'd');
    await w.find('[data-test="mm-task-menu-accept"]').trigger('click');
    await flushPromises();
    expect(sent('task.accept')).toEqual([{ id: 'd' }]);
    expect(sent('task.list').length).toBe(lists + 1);
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
  });

  it('「⋯」菜单：取不到权限只留「查看详情」；不是部门负责人时指派叫「改派」', async () => {
    install({
      ...handlers(),
      'task.get': ({ id }) => {
        if (id === 'b') throw new Error('网络断了');
        return { task: many.find((t) => t.id === id), names: {}, roles: { ownerIds: ['u9'], deptLeadId: 'u1', executorId: '' }, can: { assign: true } };
      },
    });
    const w = mountIt(TasksTab);
    await flushPromises();
    await openMenu(w, 'b');
    expect(menuLabels(w, 'b')).toEqual(['查看详情']);
    expect(w.find('[data-test="mm-task-menu-loading"]').exists()).toBe(false);
    await openMenu(w, 'c');
    expect(menuLabels(w, 'c')).toEqual(['查看详情', '改派']);
    await w.find('[data-test="mm-task-menu-assign"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-form-assign"]').exists()).toBe(true);
  });

  it('看板「⋯ → 更新进度」跳过来（mmNav.taskForm）：打开详情并直接展开进度表单', async () => {
    install(handlers());
    mmNav.value = { tab: 'tasks', link: { kind: 'task', id: 'b' }, seq: 7, taskForm: 'progress' };
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-task-detail"]').text()).toContain('首件检验方案');
    expect(w.find('[data-test="mm-form-progress"]').exists()).toBe(true);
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
  /** 2.1.1：项目页默认是卡片页，点卡片进项目详情（二级页） */
  const openProject = async (w: ReturnType<typeof mountIt>, id = 'p1') => {
    await w.find(`[data-test="mm-project-card-${id}"]`).trigger('click');
    await flushPromises();
  };
  it('默认是项目卡片（不自动打开）：顶栏 = 搜索 + 状态筛选 + 新建项目；点卡片进二级页（项目详情：甘特图 / 进度报告 / 总结报告，默认甘特图），返回回到卡片', async () => {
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
    // 顶栏（2.2.0 列表模板，和会议 / 任务页一致）：第 1 层 标题 + 新建项目；第 2 层 搜索与状态筛选一行
    const head = w.find('.mm-pagehead');
    expect(head.find('h2').text()).toBe('项目');
    expect(head.find('[data-test="mm-project-new"]').exists()).toBe(true);
    const filters = head.find('[data-test="mm-projects-filters"]');
    expect(filters.find('[data-test="mm-projects-search"]').exists()).toBe(true);
    expect(filters.find('[data-test="mm-projects-filter-active"]').exists()).toBe(true);
    expect(filters.find('[data-test="mm-project-new"]').exists()).toBe(false);
    expect(w.text()).not.toContain('汇总查看项目下的会议、任务和报告');
    expect(w.find('[data-test="mm-projects-filter-active"]').text()).toContain('2');
    expect(w.find('[data-test="mm-projects-filter-archived"]').text()).toContain('1');
    // 卡片页：进行中的两个项目都是卡片，没有打开任何项目、没有「选择左侧的一个项目」
    expect(w.findAll('[data-test="mm-projects-grid"] .mm-pcard').map((c) => c.attributes('data-test'))).toEqual(['mm-project-card-p1', 'mm-project-card-p2']);
    expect(sent('project.get')).toHaveLength(0);
    expect(w.find('[data-test="mm-pd-tab-gantt"]').exists()).toBe(false);
    expect(w.text()).not.toContain('选择左侧的一个项目查看详情');
    expect(w.text()).not.toContain('只显示你参与的项目');
    const card = w.find('[data-test="mm-project-card-p1"]');
    expect(card.text()).toContain('逾期 1');
    expect(card.text()).toContain('89%');
    // 2.3.0 卡片：统计一行（会议 / 任务完成 / 成员），负责人在卡片底部
    expect(card.find('.mm-pcard__foot').text()).toContain('陈立峰');
    expect(card.find('.mm-pcard__foot').text()).toContain('负责人');
    expect(card.find('.mm-pcard__stats').text()).toContain('16/18');
    expect(card.find('.mm-pcard__stats').text()).toContain('任务完成');
    // 点卡片进二级页：顶栏（搜索 / 筛选）不在了，左上角「全部项目」
    await openProject(w);
    expect(sent('project.get')).toEqual([{ id: 'p1' }]);
    expect(w.find('[data-test="mm-projects-search"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-projects-grid"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-projects-back"]').text()).toBe('全部项目');
    expect(mmRole.value).toBe('项目成员');
    // 统计条、项目说明、概览 / 会议 / 任务页签都删掉；换成甘特图，默认落在甘特图
    expect(w.find('[data-test="mm-project-stats"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-close-blockers"]').exists()).toBe(false);
    expect(w.find('.mm-pd__desc').exists()).toBe(false);
    expect(w.find('.mm-pd__titlerow h3').attributes('title')).toBe('首批量产导入');
    // 2.3.0：决议记录从总结报告下面的折叠块挪成第四个页签
    expect(w.findAll('.mm-pd__tabs [role="tab"]').map((b) => b.text().replace(/\d+$/, '').trim())).toEqual(['甘特图', '进度报告', '总结报告', '决议记录']);
    expect(w.find('[data-test="mm-pd-tab-gantt"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-gantt"]').exists()).toBe(true);
    await w.find('[data-test="mm-pd-tab-reports"]').trigger('click');
    expect(w.find('[data-test="mm-project-reports"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-gantt"]').exists()).toBe(false);
    // 成员头像在负责人那一行，负责人排第一并标出
    const members = w.find('.mm-pd__metarow [data-test="mm-project-members"]');
    expect(members.findAll('i').map((i) => i.attributes('title'))).toEqual(['陈立峰（负责人）', '周婷']);
    expect(members.find('i.owner').text()).toBe('陈');
    // 返回：回到卡片页、身份胶囊清掉
    await w.find('[data-test="mm-projects-back"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-projects-grid"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-pd-tab-gantt"]').exists()).toBe(false);
    expect(mmRole.value).toBe('');
    // 再点一次「项目」页签（goTab，不带要打开的项目）也回到卡片页
    await openProject(w, 'p2');
    expect(w.find('[data-test="mm-projects-back"]').exists()).toBe(true);
    mmNav.value = { tab: 'projects', seq: mmNav.value.seq + 1 };
    await flushPromises();
    expect(w.find('[data-test="mm-projects-grid"]').exists()).toBe(true);
  });

  it('成员超过 10 位：摆 9 个头像，其余收成「+N」，悬停看名字', async () => {
    const people = Array.from({ length: 13 }, (_, i) => ({ id: `u${i}`, name: `成员${i}`, deptId: 'd0' }));
    install({
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active', ownerName: '成员12', done: 0, total: 0, overdue: 0, rate: 0 }],
      'project.get': () => { const g = projectGet(); return { ...g, members: people, project: { ...g.project, ownerId: 'u12', memberIds: people.map((x) => x.id) } }; },
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    await openProject(w);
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
    await openProject(w);
    // 渐进式披露（2.1.1）：还有没办完的事，「发起结项」不当主按钮，收在「更多」里并写明还差几项
    expect(w.find('[data-test="mm-project-close"]').exists()).toBe(false);
    await w.find('[data-test="mm-project-more"]').trigger('click');
    expect(w.find('[data-test="mm-project-close-left"]').text()).toBe('还有 2 项未完成');
    await w.find('[data-test="mm-project-close"]').trigger('click');
    await flushPromises();
    expect(sent('project.close')[0]).toEqual({ id: 'p1' });
    expect(w.find('[data-test="mm-close-fail"]').text()).toContain('结项检查未通过，还有 1 项未完成');
    expect(w.find('[data-test="mm-close-fail"]').text()).toContain('同步更新作业指导书');
  });

  it('事情都办完了（没有结项阻碍）：「发起结项」才是主按钮，「更多」里不再重复', async () => {
    install({
      'project.list': () => [{ id: 'p1', name: 'A2 量产导入项目', status: 'active', ownerName: '陈立峰', done: 18, total: 18, overdue: 0, rate: 100 }],
      'project.get': () => ({ ...projectGet(), closeBlockers: [] }),
      'project.close': () => ({ ok: true, items: [] }),
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    await openProject(w);
    const btn = w.find('[data-test="mm-project-close"]');
    expect(btn.exists()).toBe(true);
    expect(btn.classes()).toContain('primary');
    await w.find('[data-test="mm-project-more"]').trigger('click');
    expect(w.findAll('[data-test="mm-project-close"]').length).toBe(1);
    expect(w.find('[data-test="mm-project-close-left"]').exists()).toBe(false);
  });

  it('不能结项的人（不是负责人）：主按钮和「更多」里都没有结项', async () => {
    install({
      'project.list': () => [{ id: 'p1', name: 'A2 量产导入项目', status: 'active', ownerName: '陈立峰', done: 16, total: 18, overdue: 1, rate: 89 }],
      'project.get': () => ({ ...projectGet(), can: { ...projectGet().can, close: false } }),
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    await openProject(w);
    await w.find('[data-test="mm-project-more"]').trigger('click');
    expect(w.find('[data-test="mm-project-close"]').exists()).toBe(false);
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
    expect(sent('project.get').at(-1)).toEqual({ id: 'p2' });
    expect(w.find('[data-test="mm-project-summary"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-report-view"]').html()).toContain('<h1');
    expect(w.find('[data-test="mm-summary-approve"]').exists()).toBe(true);
    // 直接进的是二级页；返回卡片页时停在「结项中」那一栏
    await w.find('[data-test="mm-projects-back"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-projects-filter-closing"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-project-card-p2"]').exists()).toBe(true);
  });

  it('进度报告上下结构：日期卡片一行、放不下左右滚动（箭头 / 滚轮 / ← →），下面是选中的报告', async () => {
    const rep = (id: string, from: string, to: string, at: number) => ({ id, kind: 'weekly', periodFrom: new Date(from).getTime(), periodTo: new Date(to).getTime(), generatedAt: at, markdown: `# 报告 ${id}`, stats: { total: 4, done: 2, cancelled: 0, overdue: 0, onTime: 2, late: 0, completionRate: 50 } });
    install({
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active', ownerName: '陈立峰', done: 1, total: 2, overdue: 0, rate: 50 }],
      'project.get': () => { const g = projectGet(); return { ...g, project: { ...g.project, weeklyReports: [rep('r1', '2026-11-09', '2026-11-15', 1), rep('r2', '2026-11-16', '2026-11-22', 2), rep('r3', '2026-11-23', '2026-11-29', 3)] } }; },
    });
    const w = mountIt(ProjectsTab);
    await flushPromises();
    await openProject(w);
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

  it('进度报告：正在看以前的一份，项目数据刷新（同一项目的新对象）后还停在这一份；通知指定了另一份、换了项目才换（审查 R9）', async () => {
    install({});
    const rep = (id: string, at: number) => ({ id, kind: 'weekly', periodFrom: at, periodTo: at, generatedAt: at, markdown: `# 报告 ${id}`, stats: { total: 4, done: 2, cancelled: 0, overdue: 0, onTime: 2, late: 0, completionRate: 50 } });
    const proj = { ...projectGet().project, weeklyReports: [rep('r1', 1), rep('r2', 2), rep('r3', 3)] };
    const w = mountIt(ProjectReports, { project: proj });
    const selected = () => w.findAll('[role="option"]').filter((b) => b.attributes('aria-selected') === 'true').map((b) => b.attributes('data-test'));
    expect(selected()).toEqual(['mm-report-r3']);
    await w.find('[data-test="mm-report-r1"]').trigger('click');
    expect(selected()).toEqual(['mm-report-r1']);
    // 后台刷新：还是这个项目，只是拿到了新对象
    await w.setProps({ project: { ...proj, weeklyReports: [...proj.weeklyReports] } });
    expect(selected()).toEqual(['mm-report-r1']);
    expect(w.find('[data-test="mm-report-view"]').text()).toContain('报告 r1');
    // 通知点进来指定了 r2：换过去
    await w.setProps({ focusReportId: 'r2' });
    expect(selected()).toEqual(['mm-report-r2']);
    // 换了项目：回到那个项目最新的一份
    await w.setProps({ project: { ...proj, id: 'p2', weeklyReports: [rep('x1', 1), rep('x2', 2)] }, focusReportId: '' });
    expect(selected()).toEqual(['mm-report-x2']);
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
      await openProject(w);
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
    expect(w.find('[data-test="mm-vp-row-u3"]').text()).toContain('复制重录链接'); // 旧声纹：复制重录链接摆在行里
    // 2.1.1：会议补充开关收进本人那一行的「⋯」菜单（菜单挂在 body）
    expect(document.body.querySelectorAll('[data-test="mm-vp-learn-toggle"]').length).toBe(0);
    await w.find('[data-test="mm-vp-more-u3"]').trigger('click');
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-vp-menu-u3"] [data-test="mm-vp-learn-toggle"]')).toBeNull(); // 别人的菜单里没有开关
    await w.find('[data-test="mm-vp-more-u9"]').trigger('click');
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-vp-menu-u3"]')).toBeNull(); // 同时只开一个菜单
    const toggle = () => document.body.querySelector('[data-test="mm-vp-menu-u9"] [data-test="mm-vp-learn-toggle"]') as HTMLElement;
    expect(document.body.querySelectorAll('[data-test="mm-vp-learn-toggle"]').length).toBe(1);
    expect(toggle().textContent).toBe('开启会议补充');
    toggle().click();
    await flushPromises();
    expect(sent('voiceprint.autoLearn.set')[0]).toEqual({ enabled: true });
    expect(document.body.querySelector('[data-test="mm-vp-menu-u9"]')).toBeNull(); // 点完菜单收起
    expect(w.find('[data-test="mm-vp-learn-u9"]').text()).toContain('会议补充 2 条');
    await w.find('[data-test="mm-vp-more-u9"]').trigger('click');
    await flushPromises();
    expect(toggle().textContent).toBe('关闭会议补充');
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

  // ── 2026-12-05 审查 R1：设置对象每次刷新都是新的，面板不能把没保存的输入冲掉 ──
  const valueOf = (w: VueWrapper, dt: string) => (w.find(`[data-test="${dt}"]`).element as HTMLInputElement | HTMLTextAreaElement).value;

  it('AI 能力配置：后台刷新设置（数据变了的事件）不冲掉没保存的术语表，没动过的字段跟着新设置走；保存后表单回到已保存的值', async () => {
    let saved: any = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'], ai: { asr: 'local', voiceprintThreshold: 0.55, glossary: '漏扫率' } };
    const listeners: Array<(ev: any) => void> = [];
    install({
      ...settingsHandlers(),
      'settings.get': () => JSON.parse(JSON.stringify(saved)),
      'settings.save': ({ patch }) => { saved = { ...saved, ...patch, ai: { ...saved.ai, ...patch.ai } }; return JSON.parse(JSON.stringify(saved)); },
    });
    (window as any).electronAPI.workbenches.meetingMgmt.onEvent = (cb: (ev: any) => void) => { listeners.push(cb); return () => {}; };
    const w = mountIt(SettingsTab);
    await flushPromises();
    await w.find('[data-test="mm-settings-menu-ai"]').trigger('click');
    await flushPromises();
    expect(valueOf(w, 'mm-ai-glossary')).toBe('漏扫率');
    await w.find('[data-test="mm-ai-glossary"]').setValue('漏扫率\n错分率\n');
    // 别处把相似度下限改成了 0.6（换转写模型、手机端有人确认发言也一样会发 changed）：设置页重拉，拿到的是新对象
    saved = { ...saved, ai: { ...saved.ai, voiceprintThreshold: 0.6 } };
    const before = sent('settings.get').length;
    listeners.forEach((cb) => cb({ type: 'changed', scope: 'settings' }));
    await new Promise((r) => setTimeout(r, 360));
    await flushPromises();
    expect(sent('settings.get').length).toBe(before + 1);
    expect(valueOf(w, 'mm-ai-glossary')).toBe('漏扫率\n错分率\n'); // 没保存的修改还在
    expect(w.find('.mm-sa__range b').text()).toBe('0.60'); // 没动过的字段跟着新设置走
    // 保存：发出去的是手头的术语表 + 跟过来的 0.6；保存后表单就是已保存的值（末尾空行被收掉），不再算「有修改」
    await w.find('[data-test="mm-ai-save"]').trigger('click');
    await flushPromises();
    expect(sent('settings.save')[0].patch.ai).toMatchObject({ glossary: '漏扫率\n错分率', voiceprintThreshold: 0.6 });
    expect(valueOf(w, 'mm-ai-glossary')).toBe('漏扫率\n错分率');
    expect(w.find('[data-test="mm-ai-save"]').attributes('disabled')).toBeDefined();
  });

  it('参数设置：设置刷新后改了没保存的那一项还在，别的项跟着新设置走；「撤销修改」回到当前设置', async () => {
    install(settingsHandlers());
    const s0 = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'] };
    const w = mountIt(SettingsParams, { settings: s0 });
    await w.find('[data-test="mm-param-confirmTimeoutHours"]').setValue('12');
    await w.setProps({ settings: { ...s0, dueRemindDays: 3 } });
    expect(valueOf(w, 'mm-param-confirmTimeoutHours')).toBe('12');
    expect(valueOf(w, 'mm-param-dueRemindDays')).toBe('3');
    await w.findAll('.ss-link').find((b) => b.text() === '撤销修改')!.trigger('click');
    expect(valueOf(w, 'mm-param-confirmTimeoutHours')).toBe('24');
    expect(valueOf(w, 'mm-param-dueRemindDays')).toBe('3');
  });

  it('角色权限：设置刷新后刚勾上还没保存的管理员还在，没动过的「管理层」跟着新设置走', async () => {
    install(settingsHandlers());
    const s0 = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'] };
    const people = [{ id: 'u9', name: '林晓', deptId: 'd1' }, { id: 'u3', name: '赵磊', deptId: 'd1' }, { id: 'u4', name: '钱程', deptId: 'd1' }];
    const w = mountIt(SettingsRoles, { settings: s0, people, depts: [{ id: 'd1', name: '研发部', leaderIds: [] }] });
    const picked = (i: number, id: string) => w.findAll(`[data-test="mm-pp-${id}"]`)[i]!.attributes('aria-selected');
    await w.findAll('[data-test="mm-pp-u3"]')[0]!.trigger('click'); // 管理员里勾上赵磊，没保存
    expect(picked(0, 'u3')).toBe('true');
    await w.setProps({ settings: { ...s0, adminIds: ['u9'], managerIds: ['u4'] } });
    expect(picked(0, 'u3')).toBe('true');
    expect(picked(0, 'u9')).toBe('true');
    expect(picked(1, 'u4')).toBe('true');
    expect(w.find('[data-test="mm-roles-save"]').attributes('disabled')).toBeUndefined();
  });

  it('参数设置 / 角色权限：保存后表单以保存结果为准（保存下来的和填的不一样时显示保存下来的），不再算「有修改」', async () => {
    const s0 = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'] };
    // 参数：填 12，存下来的是 10
    install({ ...settingsHandlers(), 'settings.save': ({ patch }) => ({ ...s0, ...patch, confirmTimeoutHours: 10 }) });
    const p = mountIt(SettingsParams, { settings: s0 });
    await p.find('[data-test="mm-param-confirmTimeoutHours"]').setValue('12');
    await p.find('[data-test="mm-params-save"]').trigger('click');
    await flushPromises();
    expect(sent('settings.save')[0].patch.confirmTimeoutHours).toBe(12);
    await p.setProps({ settings: (p.emitted('saved')![0] as any[])[0] }); // 设置页拿保存结果换掉 settings
    expect(valueOf(p, 'mm-param-confirmTimeoutHours')).toBe('10');

    // 角色：勾上赵磊保存，存下来的名单里没有他（比如这个人刚被别人从通讯录删了）
    install({ ...settingsHandlers(), 'settings.save': ({ patch }) => ({ ...s0, ...patch, adminIds: ['u9'] }) });
    const people = [{ id: 'u9', name: '林晓', deptId: 'd1' }, { id: 'u3', name: '赵磊', deptId: 'd1' }];
    const r = mountIt(SettingsRoles, { settings: s0, people, depts: [{ id: 'd1', name: '研发部', leaderIds: [] }] });
    await r.findAll('[data-test="mm-pp-u3"]')[0]!.trigger('click');
    await r.find('[data-test="mm-roles-save"]').trigger('click');
    await flushPromises();
    expect(sent('settings.save')[0].patch.adminIds).toEqual(['u9', 'u3']);
    await r.setProps({ settings: (r.emitted('saved')![0] as any[])[0] });
    expect(r.findAll('[data-test="mm-pp-u3"]')[0]!.attributes('aria-selected')).not.toBe('true');
    expect(r.find('[data-test="mm-roles-save"]').attributes('disabled')).toBeDefined();
  });

  it('消息推送：有转发通道时告诉管理员「企业可信 IP」填哪个固定 IP、能复制；测试连接成功时说明走的是转发；没有这条通道时不显示', async () => {
    const s0 = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'], wecom: { corpId: 'ww1', agentId: '1000002', hasSecret: true } };
    const mountWecom = () => {
      const w = mount(SettingsWecom, { props: { settings: s0 }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true, PushFailedList: true } } });
      wrappers.push(w);
      return w;
    };
    install({ ...settingsHandlers(), 'wecom.relay': () => ({ enabled: true, ips: ['39.103.124.158'], signedIn: true }), 'wecom.test': () => ({ ok: true, agentName: '会议助手', route: 'relay' }) });
    const w = mountWecom();
    await flushPromises();
    const note = w.find('[data-test="mm-wecom-relay-ip"]');
    expect(note.text()).toContain('「企业可信 IP」填 39.103.124.158（泰途转发服务器的固定 IP）：全公司只用填一次');
    const writeText = vi.fn(async () => ({ ok: true }));
    (window as any).electronAPI.writeClipboardText = writeText;
    await w.find('[data-test="mm-wecom-relay-ip-copy"]').trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('39.103.124.158');
    expect(w.find('[data-test="mm-wecom-relay-ip-copy"]').text()).toBe('已复制');
    await w.find('[data-test="mm-wecom-test"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-wecom-test-result"]').text()).toBe('连接正常（经泰途转发服务器）');

    // 直连就通：还是原来那句
    install({ ...settingsHandlers(), 'wecom.relay': () => ({ enabled: true, ips: ['39.103.124.158'], signedIn: true }), 'wecom.test': () => ({ ok: true, route: 'direct' }) });
    const d = mountWecom();
    await flushPromises();
    await d.find('[data-test="mm-wecom-test"]').trigger('click');
    await flushPromises();
    expect(d.find('[data-test="mm-wecom-test-result"]').text()).toBe('连接正常');

    // 没有这条通道（被关掉 / 方案主进程是旧的、不认这个动作）、或应用没登录账号（不会走转发，出错时提示的也是加本机 IP）：
    // 不显示这一条，其余照常
    for (const relay of [() => ({ enabled: false, ips: [], signedIn: false }), () => ({ enabled: true, ips: ['39.103.124.158'], signedIn: false }), () => { throw new Error('未知操作：wecom.relay'); }]) {
      install({ ...settingsHandlers(), 'wecom.relay': relay, 'wecom.test': () => ({ ok: true }) });
      const off = mountWecom();
      await flushPromises();
      expect(off.find('[data-test="mm-wecom-relay-ip"]').exists()).toBe(false);
      expect(off.find('[data-test="mm-wecom-save"]').exists()).toBe(true);
    }
  });

  it('消息推送：CorpID 填了没保存，先保存群机器人（设置随之刷新）—— CorpID 和 Secret 都还在；没动过的字段跟着新设置走', async () => {
    install({ ...settingsHandlers(), 'wecom.webhook.save': () => ({}) });
    const s0 = { ...MM_DEFAULT_SETTINGS, adminIds: ['u9'], wecom: { corpId: '', agentId: '', hasSecret: false } };
    const w = mount(SettingsWecom, { props: { settings: s0 }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { teleport: true, PushFailedList: true } } });
    wrappers.push(w);
    await w.find('[data-test="mm-wecom-corp"]').setValue('ww1234567890');
    await w.find('[data-test="mm-wecom-secret"]').setValue('s3cret');
    await w.find('[data-test="mm-webhook-url"]').setValue('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=abc');
    await w.find('[data-test="mm-webhook-save"]').trigger('click');
    await flushPromises();
    expect(sent('wecom.webhook.save')[0]).toEqual({ url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=abc' });
    expect(w.emitted('saved')).toHaveLength(1);
    // 设置页收到 saved 重拉：wecom 是个新对象（多了群机器人；别处还改了卡片跳转前缀）
    await w.setProps({ settings: { ...s0, wecom: { ...s0.wecom, hasWebhook: true, webhookMasked: '…key=ab****', cardBaseUrl: 'https://m.example.com' } } });
    expect(valueOf(w, 'mm-wecom-corp')).toBe('ww1234567890');
    expect(valueOf(w, 'mm-wecom-secret')).toBe('s3cret');
    expect(valueOf(w, 'mm-wecom-base')).toBe('https://m.example.com');
    expect(w.find('[data-test="mm-webhook-set"]').exists()).toBe(true);
  });
});
