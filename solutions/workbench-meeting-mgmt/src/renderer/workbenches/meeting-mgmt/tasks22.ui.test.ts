// @vitest-environment happy-dom
/**
 * 会议智能管理 2.2.0 · 任务页的信息组织与智能体助手：
 *  - 任务详情三层（概要 / 正文与现在要处理的 / 记录与历史默认收起）、归属路径只列挂上的、术语说明包在状态和角色上；
 *  - 打开 / 关掉详情登记 setMmHere；视图和筛选存在 mmViewState，跳走再回来还在；没带对象的导航收起详情；「返回」不弹表单；
 *  - 空状态说清会出现什么 + 一个入口；
 *  - 三个 AI 助手：和对应表单 / 动作同一个权限才出现、打开详情不自动跑、
 *    「填进表单 / 用作驳回理由 / 用采纳回复」只填字段，不发任何会改数据的动作；换了任务结果作废。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOMWrapper, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import TaskDetailPanel from './TaskDetailPanel.vue';
import TasksTab from './TasksTab.vue';
import ObjectionPanel from './ObjectionPanel.vue';
import TaskCreateDialog from './TaskCreateDialog.vue';
import { clearPeopleCache } from './meetingUi';
import { goTab, mmBack, mmBoot, mmHere, mmHistory, mmNav, resetMmSession } from './shared';

vi.mock('../../composables/useDialog', () => ({
  useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => null) }),
}));

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const task = (p: Partial<MmTaskView> = {}): MmTaskView => ({
  id: 't1', projectId: 'p1', meetingId: 'm1', planItemId: 'i1', deptId: 'd1', assigneeId: 'u5', deptLeadId: 'u1', ownerId: 'u2', ownerIds: ['u2'],
  title: '核对来料检验记录', standard: '两批都核完；附检验记录', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
  objectionHistory: [], progressLog: [], events: [], reminders: {},
  overdue: false, overdueDays: 0, projectName: 'A2 量产导入', meetingTitle: 'A2 周例会', deptName: '采购部', assigneeName: '何静', ownerName: '刘洋',
  deptLeadName: '周婷', owners: [{ id: 'u2', name: '刘洋', deptName: '运营中心' }],
  ...p,
} as MmTaskView);
const NAMES = { u1: '周婷', u2: '刘洋', u5: '何静', u9: '陈立峰' };

/** 会改数据的动作：助手按钮点下去以后这些一个都不许发 */
const WRITE_ACTIONS = [
  'task.progress', 'task.complete', 'task.progress.review', 'task.accept', 'task.assign', 'task.link',
  'task.objection.raise', 'task.objection.review', 'task.objection.reply', 'task.objection.arbitrate', 'task.create',
];

type Handler = (payload: any) => unknown;
let wrappers: VueWrapper[] = [];
let calls: Array<[string, any]> = [];
const sent = (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]);
const writes = () => calls.filter((c) => WRITE_ACTIONS.includes(c[0])).map((c) => c[0]);
const assists = () => calls.filter((c) => c[0].startsWith('assist.')).map((c) => c[0]);
function install(handlers: Record<string, Handler>) {
  calls = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const h = handlers[action];
    if (!h) throw new Error(`unexpected action ${action}`);
    return h(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
}
function mountIt(comp: any, props: Record<string, unknown> = {}, teleport = false) {
  const w = mount(comp, {
    props,
    attachTo: document.body,
    global: { plugins: [createPinia()], mocks: { $t }, ...(teleport ? {} : { stubs: { Teleport: true } }) },
  });
  wrappers.push(w);
  return w;
}
const B = () => new DOMWrapper(document.body);
const me = (id: string) => { mmBoot.value = { me: { person: { id, name: NAMES[id as keyof typeof NAMES] || id, deptId: 'd1' }, isAdmin: false } } as any; };

/** 任务详情的 task.get（三个角色、审批人周婷） */
function taskGet(t: MmTaskView, can: Record<string, boolean>, extra: Record<string, unknown> = {}) {
  return {
    task: t, names: NAMES, project: t.projectId ? { id: t.projectId, name: t.projectName, status: 'active', ownerId: 'u9' } : null, can,
    roles: { ownerIds: t.ownerIds ?? [t.ownerId], deptLeadId: 'u1', executorId: t.assigneeId },
    review: { needed: t.assigneeId !== 'u1', reviewerIds: ['u1'] },
    pendingProgress: (t as any).pendingProgress ?? null, rejectedProgress: (t as any).rejectedProgress ?? [],
    ...extra,
  };
}
function detail(meId: string, can: Record<string, boolean>, over: Partial<MmTaskView> = {}, extra: Record<string, Handler> = {}) {
  const t = task(over);
  install({ 'task.get': () => taskGet(t, can), 'task.attachment.preview': () => null, ...extra });
  me(meId);
  return mountIt(TaskDetailPanel, { taskId: t.id });
}

beforeEach(() => {
  resetMmSession();
  mmNav.value = { tab: 'tasks', seq: 0 };
});
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  resetMmSession();
  goTab('home');
  mmBoot.value = null;
  clearPeopleCache();
  document.body.innerHTML = '';
});

describe('任务详情：三层（概要 / 正文 / 记录与历史）', () => {
  const pending = { id: 'ps1', at: 50, by: 'u5', kind: 'progress', status: 'in_progress', percent: 60, note: '核了一半', attachments: [], links: [] };

  it('2.3.0 布局：概要（状态 / 角色带说明、当前进度）→ 参考信息（交付标准）→ 现在要处理（有才出）→ 动态；按钮都在底部操作条', async () => {
    const w = detail('u5', { progress: true, complete: true, object: false }, {
      progressLog: [
        { id: 'l1', at: 10, by: 'u5', status: 'in_progress', percent: 20, note: '开工' },
        { id: 'l2', at: 20, by: 'u5', status: 'in_progress', percent: 30, note: '第一批' },
      ],
      objectionHistory: [{ id: 'o0', kind: 'objection', target: 'time', reason: '太紧', suggestion: '延后', raisedBy: 'u1', raisedAt: 5, prevStatus: 'to_accept', stage: 'resolved', outcome: 'accepted_reject', resolvedAt: 6 }],
      events: [{ at: 5, by: 'u1', action: 'objection_raised', note: '太紧' }, { at: 6, by: 'u1', action: 'reply_accept' }, { at: 10, by: 'u5', action: 'progress' }],
    } as any);
    await flushPromises();
    const sum = w.find('[data-test="mm-td-summary"]');
    const body = w.find('[data-test="mm-td-content"]');
    expect(sum.exists() && body.exists()).toBe(true);
    // 概要：状态、三个角色都包着一句话说明；当前进度挪进概要（和起止日期放一起）
    expect(sum.find('[data-test="mm-term-task:in_progress"] [data-test="mm-task-status"]').text()).toBe('进行中');
    for (const r of ['owner', 'lead', 'executor']) expect(sum.find(`[data-test="mm-term-role:${r}"]`).exists()).toBe(true);
    expect(sum.text()).toContain('刘洋');
    expect(sum.find('[data-test="mm-td-meta-lead"]').text()).toContain('周婷');
    expect(sum.find('[data-test="mm-td-meta-exec"]').text()).toContain('何静');
    expect(sum.find('[data-test="mm-td-progress-now"]').text()).toContain('30%');
    // 正文：先看参考信息；没有待审批 / 驳回 / 异议 / 表单时不出「现在要处理」
    expect(body.find('[data-test="mm-td-standard"]').text()).toContain('两批都核完');
    expect(body.find('[data-test="mm-td-now"]').exists()).toBe(false);
    const order = [...body.element.querySelectorAll('[data-test="mm-td-standard"], [data-test="mm-td-records"]')].map((e) => e.getAttribute('data-test'));
    expect(order).toEqual(['mm-td-standard', 'mm-td-records']);
    // 按钮都在底部操作条（主要的下一步排第一），信息流里没有按钮
    const bar = w.find('[data-test="mm-td-bar"]');
    expect(bar.findAll('[data-test="mm-td-actions"] button').map((b) => b.attributes('data-test'))).toEqual(['mm-task-progress', 'mm-task-complete']);
    expect(body.find('[data-test="mm-task-progress"]').exists()).toBe(false);
    // 动态：一条时间线，新的在前；条数 = 进度 2 + 异议 / 变更事件 2（+ 下发）
    const rec = w.find('[data-test="mm-td-records"]');
    const items = () => rec.findAll('.mm-feed__item');
    expect(Number(rec.find('[data-test="mm-td-records-count"]').text())).toBeGreaterThanOrEqual(4);
    expect(items()[0]!.text()).toContain('第一批');
    expect(items()[1]!.text()).toContain('开工');
    // 只看「异议与变更」：提出异议（带原因）、接受驳回
    await w.find('[data-test="mm-td-tab-objection"]').trigger('click');
    expect(items()).toHaveLength(2);
    expect(items().every((li) => li.classes().includes('k-change'))).toBe(true);
    expect(rec.text()).toContain('太紧');
    // 只看「进度」
    await w.find('[data-test="mm-td-tab-progress"]').trigger('click');
    expect(rec.text()).toContain('第一批');
    expect(rec.text()).not.toContain('太紧');
  });

  it('动态默认露最近 4 条，多了「查看全部 N 条」；收着的那几条的图片不先取', async () => {
    const img = (id: string, at: number) => ({ id, at, by: 'u5', status: 'in_progress', percent: at, note: `第${at}次`, attachments: [{ id: `a${id}`, name: `${id}.png`, size: 10, kind: 'image', file: `${id}.png` }] });
    const w = detail('u5', {}, { progressLog: [img('l1', 1), img('l2', 2), img('l3', 3), img('l4', 4), img('l5', 5)], events: [] } as any);
    await flushPromises();
    const rec = w.find('[data-test="mm-td-records"]');
    expect(rec.findAll('.mm-feed__item')).toHaveLength(4);
    // 最早那条（l1）收着：它的图还没取
    expect(sent('task.attachment.preview').map((x: any) => x.fileId)).not.toContain('al1');
    await rec.find('[data-test="mm-td-records-toggle"]').trigger('click');
    await flushPromises();
    expect(rec.findAll('.mm-feed__item').length).toBeGreaterThanOrEqual(5);
    expect(sent('task.attachment.preview').map((x: any) => x.fileId)).toContain('al1');
  });

  it('待审批的进展和处理中的异议在第 2 层（不用切页签就看得到）；逾期、待审批在概要里有标记和说明', async () => {
    const w = detail('u2', { review: true }, {
      overdue: true, overdueDays: 3, pendingProgress: pending,
      objection: { id: 'o1', kind: 'change', target: 'time', reason: '供应商晚到', suggestion: '延一周', raisedBy: 'u1', raisedAt: 30, prevStatus: 'in_progress', stage: 'review' },
    } as any);
    await flushPromises();
    const sum = w.find('[data-test="mm-td-summary"]');
    expect(sum.find('[data-test="mm-term-word:overdue"]').text()).toContain('逾期 3 天');
    expect(sum.find('[data-test="mm-term-word:pendingReview"]').exists()).toBe(true);
    expect(sum.find('[data-test="mm-term-objection:review"] [data-test="mm-task-status"]').text()).toBe('异议处理中 · 待复核');
    expect(sum.text()).toContain('（处理期间照常计时）');
    const now = w.find('[data-test="mm-td-now"]');
    expect(now.find('[data-test="mm-td-pending"]').exists()).toBe(true);
    expect(now.find('[data-test="mm-objection-panel"] [data-test="mm-ob-review"]').exists()).toBe(true);
    // 当前分歧不在记录里重复
    expect(w.find('[data-test="mm-objection-records"] [data-test="mm-ob-raiser"]').exists()).toBe(false);
  });

  it('上次交的被驳回、之后没有新进展：驳回原因在第 2 层；更早的驳回在记录里', async () => {
    const rej = (id: string, at: number, reason: string) => ({ id, at, by: 'u5', kind: 'progress', status: 'in_progress', percent: 50, note: '', attachments: [], links: [], review: { result: 'rejected', by: 'u1', at: at + 1, reason } });
    const w = detail('u5', { progress: true }, { rejectedProgress: [rej('r1', 10, '缺第一批'), rej('r2', 40, '缺联系人电话')], progressLog: [{ id: 'l1', at: 20, by: 'u5', status: 'in_progress', percent: 30, note: '' }] } as any);
    await flushPromises();
    expect(w.find('[data-test="mm-td-now"] [data-test="mm-td-rejected-now"]').text()).toContain('缺联系人电话');
    expect(w.find('[data-test="mm-td-records"] [data-test="mm-td-rejected-r1"]').text()).toContain('缺第一批');
    expect(w.find('[data-test="mm-td-records"] [data-test="mm-td-rejected-r2"]').exists()).toBe(false);
  });

  it('归属路径只列挂上的：项目 › 会议 › 任务；都没挂就不出路径，字段写「-」', async () => {
    let w = detail('u5', {});
    await flushPromises();
    const crumbs = w.find('[data-test="mm-td-summary"] [data-test="mm-crumbs"]');
    expect(crumbs.findAll('[data-test^="mm-crumb-"]').map((c) => c.attributes('data-test'))).toEqual(['mm-crumb-project', 'mm-crumb-meeting', 'mm-crumb-task']);
    expect(crumbs.find('[data-test="mm-crumb-task"]').element.tagName).toBe('SPAN'); // 当前这一级不可点
    w.unmount();
    w = detail('u5', {}, { projectId: '', projectName: '' });
    await flushPromises();
    expect(w.findAll('[data-test="mm-crumbs"] [data-test^="mm-crumb-"]').map((c) => c.attributes('data-test'))).toEqual(['mm-crumb-meeting', 'mm-crumb-task']);
    expect(w.find('[data-test="mm-td-project"]').text().trim()).toBe('-');
    w.unmount();
    w = detail('u5', {}, { projectId: '', projectName: '', meetingId: '', meetingTitle: '' });
    await flushPromises();
    expect(w.find('[data-test="mm-crumbs"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-td-meeting"]').text().trim()).toBe('-');
  });

  it('点路径里的会议 / 概要里的项目标签：跳过去并记下来路（能返回到这个任务）', async () => {
    goTab('tasks');
    const w = detail('u5', {});
    await flushPromises();
    mmHere.value = { kind: 'task', id: 't1' }; // 任务页打开详情时会登记
    await w.find('[data-test="mm-crumb-meeting"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'meetings', link: { kind: 'meeting', id: 'm1' } });
    expect(mmHistory.value.at(-1)).toMatchObject({ tab: 'tasks', link: { kind: 'task', id: 't1' } });
    await w.find('[data-test="mm-td-project-link"]').trigger('click');
    expect(mmNav.value).toMatchObject({ tab: 'projects', link: { kind: 'project', id: 'p1' } });
    // 两种关联用同一种标签样式
    expect(w.find('[data-test="mm-td-meeting-link"]').classes()).toEqual(w.find('[data-test="mm-td-project-link"]').classes());
  });
});

describe('任务页：登记当前对象、视图状态、导航、空状态', () => {
  const list = [
    task({ id: 'a', title: '主控芯片到货跟踪', due: '2026-12-10' }),
    task({ id: 'b', title: '夹具工装到位', due: '2026-12-16', status: 'to_accept', percent: 0 }),
  ];
  function tab(tasks: MmTaskView[] = list, can: Record<string, boolean> = { progress: true }, teleport = false) {
    install({
      'task.list': () => tasks,
      'task.get': ({ id }) => taskGet(tasks.find((t) => t.id === id) ?? list[0]!, can),
      'people.list': () => ({ depts: [], people: [] }),
      'project.list': () => [],
      'meeting.list': () => [],
    });
    me('u5');
    return mountIt(TasksTab, {}, teleport);
  }

  it('任务名下面一行标注清楚「项目：… · 会议：…」（2.5.1）；都没有的写「独立任务」', async () => {
    const w = tab([...list, task({ id: 'c', title: '独立的事', projectId: '', projectName: '', meetingId: '', meetingTitle: '' })]);
    await flushPromises();
    expect(w.find('[data-test="mm-task-row-a"] .mm-tt__title small').text()).toBe('项目：A2 量产导入 · 会议：A2 周例会');
    expect(w.find('[data-test="mm-task-row-c"] .mm-tt__title small').text()).toBe('独立任务');
  });

  it('打开详情登记 setMmHere({ task })，关掉清空', async () => {
    const w = tab();
    await flushPromises();
    expect(mmHere.value).toBeNull();
    await w.find('[data-test="mm-task-row-a"]').trigger('click');
    await flushPromises();
    expect(mmHere.value).toEqual({ kind: 'task', id: 'a' });
    await w.find('[data-test="mm-task-detail-close"]').trigger('click');
    await flushPromises();
    expect(mmHere.value).toBeNull();
  });

  it('列表里的状态标签包着一句话说明（样子不变：还是原来的标签）', async () => {
    const w = tab();
    await flushPromises();
    const tip = w.find('[data-test="mm-task-row-b"] [data-test="mm-term-task:to_accept"]');
    expect(tip.find('.mm-tag').text()).toBe('待接收');
    // 表格根节点的样式类和术语说明的根不同名，不会互相吃样式
    expect(w.find('.mm-ttable').exists()).toBe(true);
    expect(tip.classes()).not.toContain('mm-ttable');
  });

  it('视图和筛选存在视图状态里：卸载（跳去别的页签）再装回来还在', async () => {
    let w = tab(list, { progress: true }, true);
    await flushPromises();
    await w.find('[data-test="mm-tasks-view-received"]').trigger('click');
    await flushPromises();
    await B().find('[data-test="mm-tasks-name-filter"]').trigger('click');
    await flushPromises();
    await B().find('[data-test="mm-tasks-name"]').setValue('夹具');
    await flushPromises();
    expect(w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test'))).toEqual(['mm-task-row-b']);
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    document.body.innerHTML = '';
    w = tab(list, { progress: true }, true);
    await flushPromises();
    expect(sent('task.list')[0]).toEqual({ view: 'received' });
    expect(w.find('[data-test="mm-tasks-view-received"]').attributes('aria-selected')).toBe('true');
    expect(w.findAll('[data-test^="mm-task-row-"]').map((r) => r.attributes('data-test'))).toEqual(['mm-task-row-b']);
    expect(B().find('[data-test="mm-tasks-name-filter-value"]').text()).toBe('夹具');
    // 换身份 / 离开工作台：清空回默认
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    resetMmSession();
    w = tab(list, { progress: true }, true);
    await flushPromises();
    expect(sent('task.list')[0]).toEqual({ view: 'received' }); // 2.3.0 默认「我接收的」
    expect(w.findAll('[data-test^="mm-task-row-"]')).toHaveLength(2);
  });

  it('点「任务」页签（导航不带对象）：收起打开着的详情，筛选照旧', async () => {
    const w = tab();
    await flushPromises();
    await w.find('[data-test="mm-tasks-view-received"]').trigger('click');
    await w.find('[data-test="mm-task-row-a"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(true);
    goTab('tasks');
    await flushPromises();
    expect(w.find('[data-test="mm-task-dialog"]').exists()).toBe(false);
    expect(mmHere.value).toBeNull();
    expect(w.find('[data-test="mm-tasks-view-received"]').attributes('aria-selected')).toBe('true');
  });

  it('「返回」带回来的任务：打开详情但不展开表单；同样的导航不是返回时照常展开', async () => {
    install({ 'task.list': () => list, 'task.get': () => taskGet(list[0]!, { progress: true }), 'people.list': () => ({ depts: [], people: [] }) });
    me('u5');
    mmNav.value = { tab: 'tasks', link: { kind: 'task', id: 'a' }, seq: 3, taskForm: 'progress', back: true };
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-task-detail"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-form-progress"]').exists()).toBe(false);
    expect(mmHere.value).toEqual({ kind: 'task', id: 'a' });
    w.unmount();
    wrappers = [];
    mmNav.value = { tab: 'tasks', link: { kind: 'task', id: 'a' }, seq: 4, taskForm: 'progress' };
    const w2 = mountIt(TasksTab);
    await flushPromises();
    expect(w2.find('[data-test="mm-form-progress"]').exists()).toBe(true);
  });

  it('从任务详情点会议跳走、再返回：回到这个任务的详情', async () => {
    const w = tab();
    await flushPromises();
    await w.find('[data-test="mm-task-row-a"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-crumb-meeting"]').trigger('click');
    expect(mmNav.value.tab).toBe('meetings');
    w.unmount(); // 外壳换页签时任务页卸载（不应把刚登记的会议冲掉）
    wrappers = [];
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm1' });
    expect(mmBack()).toBe(true);
    const w2 = tab();
    await flushPromises();
    expect(w2.find('[data-test="mm-task-detail"]').text()).toContain('主控芯片到货跟踪');
    expect(mmHere.value).toEqual({ kind: 'task', id: 'a' });
  });

  it('2.3.0 新建任务后：不在「我接收的」里就换到能看到它的视图（自己是任务负责人 → 我分派的，否则 → 全部任务），列表里有它、详情打开', async () => {
    const created = task({ id: 'n1', title: '整理供应商名录', assigneeId: 'u1', ownerIds: ['u5'], owners: [{ id: 'u5', name: '何静' }] });
    const byView = (v: string) => (v === 'received' ? [] : [created]);
    install({
      'task.list': ({ view }) => byView(view),
      'task.get': () => taskGet(created, {}),
      'people.list': () => ({ depts: [], people: [] }),
      'project.list': () => [],
      'meeting.list': () => [],
    });
    me('u5');
    const w = mountIt(TasksTab);
    await flushPromises();
    expect(w.find('[data-test="mm-tasks-view-received"]').attributes('aria-selected')).toBe('true');
    await w.find('[data-test="mm-task-create"]').trigger('click');
    await flushPromises();
    w.findComponent(TaskCreateDialog).vm.$emit('created', created);
    await flushPromises();
    expect(w.find('[data-test="mm-tasks-view-assigned"]').attributes('aria-selected')).toBe('true');
    expect(w.find('[data-test="mm-task-row-n1"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-task-detail"]').text()).toContain('整理供应商名录');
    expect(sent('task.list').map((x) => x.view)).toEqual(['received', 'received', 'assigned']);
    // 不是任务负责人（比如管理员替别人建的）→ 全部任务
    w.unmount();
    wrappers = [];
    resetMmSession();
    const other = { ...created, id: 'n2', owners: [{ id: 'u2', name: '刘洋' }] };
    install({ 'task.list': ({ view }) => (view === 'all' ? [other] : []), 'task.get': () => taskGet(other, {}), 'people.list': () => ({ depts: [], people: [] }), 'project.list': () => [], 'meeting.list': () => [] });
    const w2 = mountIt(TasksTab);
    await flushPromises();
    await w2.find('[data-test="mm-task-create"]').trigger('click');
    await flushPromises();
    w2.findComponent(TaskCreateDialog).vm.$emit('created', other);
    await flushPromises();
    expect(w2.find('[data-test="mm-tasks-view-all"]').attributes('aria-selected')).toBe('true');
    expect(w2.find('[data-test="mm-task-row-n2"]').exists()).toBe(true);
  });

  it('空状态：一项任务都没有 → 说清任务从哪来 + 直接建任务；我接收的为空 → 看全部任务；筛空了 → 清除筛选', async () => {
    let w = tab([]);
    await flushPromises();
    const empty = () => w.find('[data-test="mm-tasks-empty"]');
    // 2.3.0 默认「我接收的」：为空时说清这里放什么，并给「看全部任务」
    expect(w.find('[data-test="mm-tasks-view-received"]').attributes('aria-selected')).toBe('true');
    expect(empty().text()).toContain('派给你或你部门的任务会出现在这里');
    await empty().find('[data-test="mm-tasks-empty-all"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-tasks-view-all"]').attributes('aria-selected')).toBe('true');
    expect(empty().text()).toContain('还没有任务。任务来自会议派发，也可以直接建一个。');
    await empty().find('[data-test="mm-tasks-empty-create"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-task-create-dialog"]').exists()).toBe(true);
    w.unmount();
    wrappers = [];
    document.body.innerHTML = '';
    resetMmSession();
    w = tab(list, { progress: true }, true);
    await flushPromises();
    await B().find('[data-test="mm-tasks-name-filter"]').trigger('click');
    await flushPromises();
    await B().find('[data-test="mm-tasks-name"]').setValue('不存在的任务');
    await flushPromises();
    expect(empty().text()).toContain('没有符合筛选条件的任务');
    await empty().find('[data-test="mm-tasks-empty-clear"]').trigger('click');
    await flushPromises();
    expect(w.findAll('[data-test^="mm-task-row-"]')).toHaveLength(2);
  });
});

describe('智能体助手：权限与原来的表单 / 动作一致，打开不自动跑', () => {
  const pending = { id: 'ps1', at: 50, by: 'u5', kind: 'progress', status: 'in_progress', percent: 60, note: '核了一半', attachments: [], links: [] };
  const objection = (stage: string) => ({ id: 'o1', kind: 'change', target: 'time', reason: '供应商晚到', suggestion: '延一周', suggestedDue: '2026-12-22', raisedBy: 'u1', raisedAt: 30, prevStatus: 'in_progress', stage, ...(stage !== 'review' ? { review: { by: 'u2', at: 31, decision: 'reject', note: '先顶上' } } : {}) });

  it('一句话说进展：只在进度 / 完成表单里；没有更新进度权限的人看不到', async () => {
    let w = detail('u5', { progress: true, complete: true });
    await flushPromises();
    expect(w.find('[data-test="mm-assist-progress-entry"]').exists()).toBe(false);
    await w.find('[data-test="mm-task-progress"]').trigger('click');
    expect(w.find('[data-test="mm-form-progress"] [data-test="mm-assist-progress-entry"]').exists()).toBe(true);
    await w.find('[data-test="mm-td-form-cancel"]').trigger('click'); // 取消（2.3.0 在底部操作条）
    await w.find('[data-test="mm-task-complete"]').trigger('click');
    expect(w.find('[data-test="mm-form-complete"] [data-test="mm-assist-progress-entry"]').exists()).toBe(true);
    w.unmount();
    w = detail('u9', {});
    await flushPromises();
    expect(w.find('[data-test="mm-task-progress"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-assist-progress-entry"]').exists()).toBe(false);
    expect(assists()).toEqual([]);
  });

  it('对照交付标准核对：只给能审批的人；执行人只看到「等待审批」', async () => {
    let w = detail('u1', { approveProgress: true }, { pendingProgress: pending } as any);
    await flushPromises();
    expect(w.find('[data-test="mm-td-review"] [data-test="mm-assist-check-run"]').text()).toBe('AI 对照交付标准核对');
    w.unmount();
    w = detail('u5', { progress: true }, { pendingProgress: pending } as any);
    await flushPromises();
    expect(w.find('[data-test="mm-td-pending-wait"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-assist-check-run"]').exists()).toBe(false);
    expect(assists()).toEqual([]);
  });

  it('验收核对：只给已完成任务的任务负责人', async () => {
    let w = detail('u2', {}, { status: 'done', percent: 100, doneAt: 99 });
    await flushPromises();
    expect(w.find('[data-test="mm-td-standard"] [data-test="mm-assist-check-run"]').text()).toBe('AI 验收核对');
    w.unmount();
    w = detail('u5', {}, { status: 'done', percent: 100, doneAt: 99 });
    await flushPromises();
    expect(w.find('[data-test="mm-assist-check-run"]').exists()).toBe(false);
    w.unmount();
    w = detail('u2', {}, { status: 'in_progress' });
    await flushPromises();
    expect(w.find('[data-test="mm-assist-check-run"]').exists()).toBe(false);
  });

  it('异议处理材料：复核 / 回应 / 裁决的人才有；只在等着看的人没有', async () => {
    for (const [can, stage] of [[{ review: true }, 'review'], [{ reply: true, escalate: true }, 'dept_reply'], [{ arbitrate: true }, 'arbitration']] as const) {
      const w = detail('u2', can, { objection: objection(stage) } as any);
      await flushPromises();
      expect(w.find('[data-test="mm-assist-objection-run"]').exists()).toBe(true);
      w.unmount();
    }
    const w = detail('u5', {}, { objection: objection('review') } as any);
    await flushPromises();
    expect(w.find('[data-test="mm-objection-panel"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-assist-objection-run"]').exists()).toBe(false);
    expect(assists()).toEqual([]);
  });
});

describe('智能体助手：只出草稿，填进原来的表单，不替人提交', () => {
  it('「AI 帮我整理」→ 填进表单（百分比 + 说明）；「改为标记完成」带着说明和附件换表单；全程不发 task.progress / task.complete', async () => {
    const w = detail('u5', { progress: true, complete: true }, {}, {
      'assist.progress.draft': () => ({ percent: 100, note: '两批来料都核完，记录已上传共享盘', complete: true, hints: ['没写记录放在哪个文件夹'] }),
      'task.pickAttachments': () => [{ path: '/tmp/记录.xlsx', name: '记录.xlsx', size: 10, image: false }],
    });
    await flushPromises();
    await w.find('[data-test="mm-task-progress"]').trigger('click');
    await w.find('[data-test="mm-attach-pick"]').trigger('click');
    await flushPromises();
    expect((w.find('[data-test="mm-assist-progress-run"]').element as HTMLButtonElement).disabled).toBe(true); // 没说话不能整理
    await w.find('[data-test="mm-assist-progress-text"]').setValue('都弄完了 记录传了');
    await w.find('[data-test="mm-assist-progress-run"]').trigger('click');
    await flushPromises();
    expect(sent('assist.progress.draft')).toEqual([{ taskId: 't1', text: '都弄完了 记录传了', kind: 'progress' }]);
    const card = w.find('[data-test="mm-assist-progress"]');
    expect(card.text()).toContain('AI 生成');
    expect(card.find('[data-test="mm-assist-progress-percent"]').text()).toBe('100%');
    expect(card.find('[data-test="mm-assist-progress-hints"]').text()).toContain('没写记录放在哪个文件夹');
    await card.find('[data-test="mm-assist-progress-fill"]').trigger('click');
    expect((w.find('[data-test="mm-progress-percent"]').element as HTMLInputElement).value).toBe('100');
    expect((w.find('[data-test="mm-progress-note"]').element as HTMLTextAreaElement).value).toBe('两批来料都核完，记录已上传共享盘');
    expect(w.find('[data-test="mm-form-progress"]').exists()).toBe(true);
    await card.find('[data-test="mm-assist-progress-to-complete"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-form-complete"]').exists()).toBe(true);
    expect((w.find('[data-test="mm-complete-note"]').element as HTMLTextAreaElement).value).toBe('两批来料都核完，记录已上传共享盘');
    expect(w.find('[data-test="mm-form-complete"] [data-test="mm-attach-input"]').text()).toContain('记录.xlsx');
    expect(writes()).toEqual([]);
    // 人点了「确认完成」才走原来的动作，附件照样带上
    install({ 'task.get': () => taskGet(task(), { progress: true, complete: true }), 'task.complete': () => ({}) });
    await w.find('[data-test="mm-complete-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.complete')).toEqual([{ id: 't1', note: '两批来料都核完，记录已上传共享盘', files: ['/tmp/记录.xlsx'] }]);
  });

  it('不能标记完成的人：AI 说做完了也不给「改为标记完成」；出错能重试', async () => {
    let n = 0;
    const w = detail('u5', { progress: true }, {}, {
      'assist.progress.draft': () => { n += 1; if (n === 1) throw new Error('AI 暂时不可用，请稍后再试'); return { percent: 100, note: '做完了', complete: true, hints: [] }; },
    });
    await flushPromises();
    await w.find('[data-test="mm-task-progress"]').trigger('click');
    await w.find('[data-test="mm-assist-progress-text"]').setValue('做完了');
    await w.find('[data-test="mm-assist-progress-run"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-progress-error"]').text()).toContain('AI 暂时不可用');
    await w.find('[data-test="mm-assist-progress-error"] button').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-progress-done"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-assist-progress-to-complete"]').exists()).toBe(false);
    expect(writes()).toEqual([]);
  });

  it('对照交付标准核对 → 逐条结论、读不了的附件；「用作驳回理由」只填进驳回原因，不驳回', async () => {
    const pending = { id: 'ps1', at: 50, by: 'u5', kind: 'progress', status: 'in_progress', percent: 60, note: '核了一半', attachments: [], links: [] };
    const w = detail('u1', { approveProgress: true }, { pendingProgress: pending } as any, {
      'assist.progress.check': () => ({
        items: [{ requirement: '两批都核完', verdict: 'missing', evidence: '说明里只提到第一批' }, { requirement: '附检验记录', verdict: 'met', evidence: '附件 记录.xlsx' }, { requirement: '签字', verdict: 'unclear', evidence: '' }],
        summary: '还缺第二批', rejectDraft: '第二批还没核，请补上后再交', unreadable: ['现场.heic'],
      }),
    });
    await flushPromises();
    await w.find('[data-test="mm-assist-check-run"]').trigger('click');
    await flushPromises();
    expect(sent('assist.progress.check')).toEqual([{ taskId: 't1', submissionId: 'ps1' }]);
    const card = w.find('[data-test="mm-assist-check"]');
    expect([0, 1, 2].map((i) => card.find(`[data-test="mm-assist-check-verdict-${i}"]`).text())).toEqual(['缺少', '满足', '说不清']);
    expect(card.find('[data-test="mm-assist-check-unreadable"]').text()).toContain('这几个附件 AI 读不了，请自己看：现场.heic');
    await card.find('[data-test="mm-assist-check-use-reject"]').trigger('click');
    await flushPromises();
    expect((w.find('[data-test="mm-td-reject-reason"]').element as HTMLTextAreaElement).value).toBe('第二批还没核，请补上后再交');
    expect(w.find('[data-test="mm-td-reject-submit"]').exists()).toBe(true);
    expect(writes()).toEqual([]);
  });

  it('验收核对不带 submissionId；没有缺项（驳回草稿为空）时不给「用作驳回理由」', async () => {
    const w = detail('u2', {}, { status: 'done', percent: 100, doneAt: 99 }, {
      'assist.progress.check': () => ({ items: [{ requirement: '两批都核完', verdict: 'met', evidence: '进展里写了' }], summary: '都满足', rejectDraft: '', unreadable: [] }),
    });
    await flushPromises();
    await w.find('[data-test="mm-assist-check-run"]').trigger('click');
    await flushPromises();
    expect(sent('assist.progress.check')).toEqual([{ taskId: 't1' }]);
    expect(w.find('[data-test="mm-assist-check-summary"]').text()).toBe('都满足');
    expect(w.find('[data-test="mm-assist-check-use-reject"]').exists()).toBe(false);
  });

  const brief = {
    background: '会上定了 12-15 前到货，晚了影响试产', backgroundCitations: [{ segmentId: 's1', quote: '芯片 15 号之前必须到', speakerName: '刘洋', start: 12 }],
    objection: '供应商最早 12-18 到货，申请延后一周', impact: ['截止日推迟 7 天', '何静手上还有 3 项在办'], adoptDraft: '同意延到 12-22，请同步试产计划', rejectDraft: '维持 12-15，先用试产库存顶上',
  };
  const objection = (stage: string) => ({ id: 'o1', kind: 'change', target: 'time', reason: '供应商晚到', suggestion: '延一周', suggestedDue: '2026-12-22', raisedBy: 'u1', raisedAt: 30, prevStatus: 'in_progress', stage, ...(stage !== 'review' ? { review: { by: 'u2', at: 31, decision: 'reject', note: '先顶上' } } : {}) });

  it('处理材料：会上原话（说话人 · 原话）、异议要点、影响；「用采纳回复」打开采纳表单并填进说明，不提交', async () => {
    const w = detail('u2', { review: true }, { objection: objection('review') } as any, { 'assist.objection.brief': () => brief });
    await flushPromises();
    await w.find('[data-test="mm-assist-objection-run"]').trigger('click');
    await flushPromises();
    expect(sent('assist.objection.brief')).toEqual([{ taskId: 't1' }]);
    const card = w.find('[data-test="mm-assist-objection"]');
    expect(card.find('[data-test="mm-assist-objection-background"]').text()).toContain('12-15 前到货');
    const cite = card.find('[data-test="mm-assist-objection-cite-0"]');
    expect(cite.text().replace(/\s+/g, '')).toBe('刘洋·芯片15号之前必须到');
    expect(cite.element.tagName).toBe('LI'); // 只展示，不是可点的链接
    expect(card.find('[data-test="mm-assist-objection-points"]').text()).toContain('申请延后一周');
    expect(card.find('[data-test="mm-assist-objection-impact"]').text()).toContain('截止日推迟 7 天');
    await card.find('[data-test="mm-assist-objection-use-adopt"]').trigger('click');
    await flushPromises();
    const f = w.find('[data-test="mm-ob-form"]');
    expect(f.find('h5').text()).toBe('采纳并调整');
    expect((f.find('[data-test="mm-ob-note"]').element as HTMLTextAreaElement).value).toBe('同意延到 12-22，请同步试产计划');
    await card.find('[data-test="mm-assist-objection-use-reject"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-ob-form"] h5').text()).toBe('驳回并说明');
    expect((w.find('[data-test="mm-ob-note"]').element as HTMLTextAreaElement).value).toBe('维持 12-15，先用试产库存顶上');
    expect(writes()).toEqual([]);
  });

  it('裁决的人：「用驳回回复」= 维持原方案；回应驳回的人只看材料，没有填写按钮', async () => {
    const a = detail('u9', { arbitrate: true }, { objection: objection('arbitration') } as any, { 'assist.objection.brief': () => brief });
    await flushPromises();
    await a.find('[data-test="mm-assist-objection-run"]').trigger('click');
    await flushPromises();
    await a.find('[data-test="mm-assist-objection-use-reject"]').trigger('click');
    await flushPromises();
    expect(a.find('[data-test="mm-ob-form"] h5').text()).toBe('维持原方案');
    expect((a.find('[data-test="mm-ob-note"]').element as HTMLTextAreaElement).value).toBe('维持 12-15，先用试产库存顶上');
    a.unmount();
    const r = detail('u1', { reply: true, escalate: true }, { objection: objection('dept_reply') } as any, { 'assist.objection.brief': () => brief });
    await flushPromises();
    await r.find('[data-test="mm-assist-objection-run"]').trigger('click');
    await flushPromises();
    expect(r.find('[data-test="mm-assist-objection-points"]').exists()).toBe(true);
    expect(r.find('[data-test="mm-assist-objection-use-adopt"]').exists()).toBe(false);
    expect(r.find('[data-test="mm-assist-objection-use-reject"]').exists()).toBe(false);
    expect(writes()).toEqual([]);
  });

  it('换了任务：AI 结果作废（不会把上一个任务的材料带到这个任务）', async () => {
    install({ 'assist.objection.brief': () => brief });
    me('u2');
    const t = task({ objection: objection('review') } as any);
    const w = mountIt(ObjectionPanel, { task: t, can: { review: true }, names: NAMES });
    await w.find('[data-test="mm-assist-objection-run"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-objection"]').exists()).toBe(true);
    await w.setProps({ task: { ...t, id: 't2' } });
    await flushPromises();
    expect(w.find('[data-test="mm-assist-objection"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-assist-objection-run"]').exists()).toBe(true);
  });

  it('关掉 AI 卡片：结果丢掉，回到按钮', async () => {
    const w = detail('u1', { approveProgress: true }, { pendingProgress: { id: 'ps1', at: 50, by: 'u5', kind: 'progress', status: 'in_progress', percent: 60, note: '', attachments: [], links: [] } } as any, {
      'assist.progress.check': () => ({ items: [], summary: '看不出', rejectDraft: '', unreadable: [] }),
    });
    await flushPromises();
    await w.find('[data-test="mm-assist-check-run"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-assist-check-close"]').trigger('click');
    expect(w.find('[data-test="mm-assist-check"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-assist-check-run"]').exists()).toBe(true);
  });
});
