// @vitest-environment happy-dom
/** 任务详情 · 标记完成与验收（2.16.0）：进度拉到 100% = 标记完成；附件和链接至少一项；任务负责人看到「验收通过 / 验收不通过」 */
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

let wrappers: VueWrapper[] = [];
function setup(meId: string, can: Record<string, boolean>, extra: Record<string, unknown> = {}) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    if (action === 'task.get') return { task: task(extra.task as any), names: { u1: '周婷', u2: '刘洋' }, project: { id: 'p1', name: 'A2', status: 'active', ownerId: 'u9' }, meeting: null, can, review: { needed: false, reviewerIds: [], acceptorIds: ['u2'] }, ...extra };
    if (action === 'people.list') return { depts: [], people: [] };
    return { id: 't1' };
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  mmBoot.value = { me: { person: { id: meId, name: meId === 'u1' ? '周婷' : '刘洋', deptId: 'd1' }, isAdmin: false, canCreateProject: false } } as any;
  const w = mount(TaskDetailPanel, { props: { taskId: 't1' }, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return { w, sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]) };
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  clearPeopleCache();
  document.body.innerHTML = '';
});

describe('任务详情 · 标记完成与验收（2.16.0）', () => {
  it('更新进度拉到 100% 就换成「标记完成」；不带附件和链接不提交；带了链接发 task.complete，说明里写清由任务负责人验收', async () => {
    const { w, sent } = setup('u1', { progress: true, complete: true });
    await flushPromises();
    await w.find('[data-test="mm-task-progress"]').trigger('click');
    await w.find('[data-test="mm-progress-note"]').setValue('全部到货');
    await w.find('[data-test="mm-progress-percent"]').setValue('100');
    await flushPromises();
    expect(w.find('[data-test="mm-form-progress"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-form-complete"]').exists()).toBe(true);
    expect((w.find('[data-test="mm-complete-note"]').element as HTMLTextAreaElement).value).toBe('全部到货');
    expect(w.find('[data-test="mm-complete-accept-hint"]').text()).toContain('由任务负责人 刘洋 验收');
    await w.find('[data-test="mm-complete-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.complete')).toEqual([]);
    expect(w.find('[data-test="mm-attach-error"]').text()).toContain('附件和链接至少填写一项');
    await w.find('[data-test="mm-attach-links"]').setValue('https://pan.example.com/s/abc');
    await w.find('[data-test="mm-complete-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.complete')).toEqual([{ id: 't1', note: '全部到货', links: ['https://pan.example.com/s/abc'] }]);
    expect(sent('task.progress')).toEqual([]);
  });

  it('验收中：执行人看到「等待任务负责人验收」；任务负责人看到「验收通过 / 验收不通过…」', async () => {
    const pendingProgress = { id: 'pp1', kind: 'complete', by: 'u1', at: 2, percent: 100, note: '全部到货', attachments: [], links: ['https://pan.example.com/s/abc'] };
    const a = setup('u1', {}, { task: { status: 'accepting' }, pendingProgress });
    await flushPromises();
    expect(a.w.find('[data-test="mm-td-accepting"]').exists()).toBe(true);
    expect(a.w.find('[data-test="mm-td-pending-wait"]').text()).toContain('等待任务负责人 刘洋 验收');
    a.w.unmount();
    const o = setup('u2', { approveProgress: true }, { task: { status: 'accepting' }, pendingProgress });
    await flushPromises();
    expect(o.w.find('[data-test="mm-td-approve"]').text()).toBe('验收通过');
    expect(o.w.find('[data-test="mm-td-reject"]').text()).toBe('验收不通过…');
  });
});
