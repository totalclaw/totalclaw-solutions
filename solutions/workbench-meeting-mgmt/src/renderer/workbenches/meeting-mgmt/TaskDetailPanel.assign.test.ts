// @vitest-environment happy-dom
/** 任务详情 ·「指派」：按 can.assign 给按钮；选人 + 说明 → task.assign；失败把原因显示在表单里 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import TaskDetailPanel from './TaskDetailPanel.vue';
import { clearPeopleCache } from './meetingUi';
import { mmBoot } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const task = (p: Partial<MmTaskView> = {}): MmTaskView => ({
  id: 't1', projectId: 'p1', meetingId: 'm1', planItemId: 'i1', deptId: 'd1', assigneeId: 'u1', ownerId: 'u2',
  title: '主控芯片到货跟踪', standard: '到货 200 套', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
  objectionHistory: [], progressLog: [], events: [], reminders: {},
  overdue: false, overdueDays: 0, projectName: 'A2', meetingTitle: 'A2 周例会', deptName: '采购部', assigneeName: '周婷', ownerName: '刘洋',
  ...p,
} as MmTaskView);
const people = () => ({
  depts: [{ id: 'd1', name: '采购部', leaderIds: ['u1'] }, { id: 'd2', name: '生产部', leaderIds: ['u3'] }],
  people: [{ id: 'u1', name: '周婷', deptId: 'd1' }, { id: 'u2', name: '刘洋', deptId: 'd1' }, { id: 'u3', name: '吴刚', deptId: 'd2' }, { id: 'u4', name: '老张', deptId: 'd2', left: true }],
});

let wrappers: VueWrapper[] = [];
function setup(can: Record<string, boolean>, assign: (p: any) => unknown = () => ({})) {
  const calls: Array<[string, any]> = [];
  let current = task();
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    if (action === 'task.get') return { task: current, names: { u1: '周婷', u2: '刘洋', u3: '吴刚' }, project: { id: 'p1', name: 'A2', status: 'active', ownerId: 'u9' }, meeting: null, can };
    if (action === 'people.list') return people();
    if (action === 'task.assign') { const r = await assign(payload); current = task({ assigneeId: payload.assigneeId, assigneeName: '吴刚', status: 'to_accept' }); return r; }
    throw new Error(`unexpected action ${action}`);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  mmBoot.value = { me: { person: { id: 'u1', name: '周婷', deptId: 'd1' }, isAdmin: false, canCreateProject: false } } as any;
  const w = mount(TaskDetailPanel, { props: { taskId: 't1' }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return { w, calls, sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]) };
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  clearPeopleCache();
  document.body.innerHTML = '';
});

describe('任务详情 · 指派给别人', () => {
  it('没有这个权限（can.assign 不给）就没有「指派」按钮', async () => {
    const { w } = setup({ progress: true, complete: true });
    await flushPromises();
    expect(w.find('[data-test="mm-task-progress"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-task-assign"]').exists()).toBe(false);
  });

  it('只能指派时底部也有按钮：部门负责人看到「转给员工」，任务负责人看到「改派」（2.1.0 三个角色）', async () => {
    const { w } = setup({ assign: true });
    await flushPromises();
    expect(w.find('[data-test="mm-task-assign"]').text()).toBe('转给员工'); // 当前身份周婷 = 部门负责人
    w.unmount();
    const o = setup({ assign: true });
    mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' }, isAdmin: false, canCreateProject: true } } as any; // 任务负责人
    await flushPromises();
    expect(o.w.find('[data-test="mm-task-assign"]').text()).toBe('改派');
    await o.w.find('[data-test="mm-task-assign"]').trigger('click');
    expect(o.w.find('[data-test="mm-form-assign"]').text()).toContain('新任务待接收');
  });

  it('点「指派」→ 选人（不列现在的接收人和离职的人）→ 填说明 → 发 task.assign；成功后表单收起、任务重新读一遍', async () => {
    const { w, sent } = setup({ progress: true, assign: true });
    await flushPromises();
    await w.find('[data-test="mm-task-assign"]').trigger('click');
    await flushPromises();
    // 部门负责人自己点：是「转给员工」，说明里写明员工的进展要他审批
    expect(w.find('[data-test="mm-form-assign"]').text()).toContain('转给员工');
    expect(w.find('[data-test="mm-form-assign"]').text()).toContain('要你审批才生效');
    // 没选人不能提交
    expect((w.find('[data-test="mm-assign-submit"]').element as HTMLButtonElement).disabled).toBe(true);
    await w.find('[data-test="mm-assign-select"]').trigger('focus');
    await flushPromises();
    const names = [...document.body.querySelectorAll('[data-test^="mm-assign-select-opt-"] .mm-pss-pop__name')].map((e) => e.textContent);
    expect(names).toContain('吴刚');
    expect(names).toContain('刘洋');
    expect(names).not.toContain('周婷');
    expect(names).not.toContain('老张');
    (document.body.querySelector('[data-test="mm-assign-select-opt-u3"]') as HTMLElement).click();
    await flushPromises();
    await w.find('[data-test="mm-assign-note"]').setValue('  他在现场，更方便  ');
    expect((w.find('[data-test="mm-assign-submit"]').element as HTMLButtonElement).disabled).toBe(false);
    const gets = sent('task.get').length;
    await w.find('[data-test="mm-assign-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.assign')).toEqual([{ id: 't1', assigneeId: 'u3', note: '他在现场，更方便' }]);
    expect(w.find('[data-test="mm-form-assign"]').exists()).toBe(false);
    expect(sent('task.get').length).toBe(gets + 1);
    expect(w.emitted('changed')).toBeTruthy();
  });

  it('不写说明：不带 note；主进程拒绝时原因显示出来、表单留着可以改', async () => {
    const { w, sent } = setup({ assign: true }, () => { throw new Error('任务正在异议处理中，等处理完再操作'); });
    await flushPromises();
    await w.find('[data-test="mm-task-assign"]').trigger('click');
    await w.find('[data-test="mm-assign-select"]').trigger('focus');
    await flushPromises();
    (document.body.querySelector('[data-test="mm-assign-select-opt-u2"]') as HTMLElement).click();
    await flushPromises();
    await w.find('[data-test="mm-assign-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.assign')).toEqual([{ id: 't1', assigneeId: 'u2', note: undefined }]);
    expect(w.text()).toContain('任务正在异议处理中');
    expect(w.find('[data-test="mm-form-assign"]').exists()).toBe(true);
    // 取消：表单收起，没再发
    await w.find('[data-test="mm-form-assign"] .ss-link').trigger('click');
    expect(w.find('[data-test="mm-form-assign"]').exists()).toBe(false);
    expect(sent('task.assign')).toHaveLength(1);
  });
});
