// @vitest-environment happy-dom
/**
 * 会议智能管理 2.1.0 界面：任务理解与支持（解析 + 显示不出 HTML）、直接新建任务、进展审批（待审批卡 / 批准 / 驳回要原因）、
 * 进展附件与链接（选文件上限、链接核对、带进 task.progress）、改任务关联、新建会议可不挂项目、看板页签只给能看的人。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { parseSupportMd } from './supportMd';
import TaskSupportBlock from './TaskSupportBlock.vue';
import TaskCreateDialog from './TaskCreateDialog.vue';
import TaskDetailPanel from './TaskDetailPanel.vue';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import { clearPeopleCache } from './meetingUi';
import { mmBoot } from './shared';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const people = () => ({
  depts: [{ id: 'd1', name: '采购部', leaderIds: ['u1'] }, { id: 'd2', name: '生产部', leaderIds: ['u3'] }],
  people: [{ id: 'u1', name: '周婷', deptId: 'd1' }, { id: 'u2', name: '刘洋', deptId: 'd1' }, { id: 'u3', name: '吴刚', deptId: 'd2' }, { id: 'u5', name: '何静', deptId: 'd1' }],
});
const task = (p: Partial<MmTaskView> = {}): MmTaskView => ({
  id: 't1', projectId: '', meetingId: '', planItemId: '', deptId: 'd1', assigneeId: 'u5', deptLeadId: 'u1', ownerId: 'u2', ownerIds: ['u2'],
  title: '核对来料检验记录', standard: '两批都核完', due: '2026-12-15', status: 'in_progress', percent: 30, createdAt: 1,
  objectionHistory: [], progressLog: [], events: [], reminders: {},
  overdue: false, overdueDays: 0, projectName: '', meetingTitle: '', deptName: '采购部', assigneeName: '何静', ownerName: '刘洋',
  deptLeadName: '周婷',
  ...p,
} as MmTaskView);

let wrappers: VueWrapper[] = [];
type Handler = (payload: any) => unknown;
function install(handlers: Record<string, Handler>) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const h = handlers[action];
    if (!h) throw new Error(`unexpected action ${action}`);
    return h(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  return { calls, sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]) };
}
function mountIt(comp: any, props: Record<string, unknown> = {}) {
  const w = mount(comp, { props, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t }, stubs: { Teleport: true } } });
  wrappers.push(w);
  return w;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  clearPeopleCache();
  document.body.innerHTML = '';
});

describe('任务理解与支持：解析与显示', () => {
  it('认标签行、编号步骤、列表、自查清单；行内加粗去掉星号', () => {
    const b = parseSupportMd('**任务理解**：先弄清两批来料\n**怎么做**\n1. 调出记录\n2) 逐条核对\n- 注意批次号\n- [ ] 两批都核完\n- [x] 已拍照');
    expect(b).toEqual([
      { kind: 'label', text: '任务理解' }, { kind: 'p', text: '先弄清两批来料' },
      { kind: 'label', text: '怎么做' }, { kind: 'ol', items: ['调出记录', '逐条核对'] },
      { kind: 'ul', items: ['注意批次号'] }, { kind: 'check', items: ['两批都核完', '已拍照'] },
    ]);
    expect(parseSupportMd('')).toEqual([]);
    expect(parseSupportMd(null)).toEqual([]);
  });

  it('建议里混进的标签只当文字显示，不会变成页面元素', () => {
    const w = mountIt(TaskSupportBlock, { text: '**提醒**\n<img src=x onerror="window.__x=1"><script>window.__x=2</script>' });
    expect(w.find('[data-test="mm-task-support"]').exists()).toBe(true);
    expect(w.find('img').exists()).toBe(false);
    expect(w.find('script').exists()).toBe(false);
    expect(w.text()).toContain('<script>');
    expect((window as any).__x).toBeUndefined();
  });

  it('没有建议时整块不显示', () => {
    const w = mountIt(TaskSupportBlock, { text: '  ' });
    expect(w.find('[data-test="mm-task-support"]').exists()).toBe(false);
  });
});

describe('直接新建任务', () => {
  it('名称 + 日期 + 部门齐了才能建；AI 生成填进可改的文本框；提交带上自己作为任务负责人和改过的建议', async () => {
    const h = install({
      'people.list': () => people(),
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active' }],
      'meeting.list': () => [{ id: 'm1', title: '周例会' }],
      'task.support.generate': ({ title }: any) => ({ support: `**任务理解**\n${title}` }),
      'task.create': (p: any) => task({ id: 'tn', title: p.title }),
    });
    mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' }, isAdmin: false } } as any;
    const w = mountIt(TaskCreateDialog);
    await flushPromises();
    const submit = () => w.find('[data-test="mm-tcd-submit"]');
    expect((submit().element as HTMLButtonElement).disabled).toBe(true);
    expect((w.find('[data-test="mm-tcd-support-gen"]').element as HTMLButtonElement).disabled).toBe(true); // 没名称不能生成
    await w.find('[data-test="mm-tcd-title"]').setValue('整理供应商名录');
    await w.find('[data-test="mm-tcd-dept"]').setValue('d1');
    expect((submit().element as HTMLButtonElement).disabled).toBe(false);
    await w.find('[data-test="mm-tcd-support-gen"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.support.generate')[0]).toMatchObject({ title: '整理供应商名录', deptId: 'd1' });
    const ta = w.find('[data-test="mm-tcd-support-text"]');
    expect((ta.element as HTMLTextAreaElement).value).toBe('**任务理解**\n整理供应商名录');
    await ta.setValue('**任务理解**\n整理供应商名录\n**注意**\n先问采购部');
    await w.find('[data-test="mm-tcd-project"]').setValue('p1');
    await submit().trigger('click');
    await flushPromises();
    const p = h.sent('task.create')[0];
    expect(p).toMatchObject({ title: '整理供应商名录', deptId: 'd1', projectId: 'p1', meetingId: '', ownerIds: ['u2'] });
    expect(p.support).toContain('先问采购部');
    expect(p.assigneeId).toBeUndefined(); // 不选人 = 给部门负责人（主进程定）
    expect(w.emitted('created')?.[0]?.[0]).toMatchObject({ id: 'tn' });
  });

  it('建失败：原因显示在弹窗里，不关', async () => {
    install({
      'people.list': () => people(), 'project.list': () => [], 'meeting.list': () => [],
      'task.create': () => { throw new Error('请选择责任部门'); },
    });
    mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' } } } as any;
    const w = mountIt(TaskCreateDialog);
    await flushPromises();
    await w.find('[data-test="mm-tcd-title"]').setValue('x');
    await w.find('[data-test="mm-tcd-dept"]').setValue('d2');
    await w.find('[data-test="mm-tcd-submit"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-tcd-error"]').text()).toContain('请选择责任部门');
    expect(w.emitted('created')).toBeUndefined();
  });
});

describe('任务详情：三个角色、进展审批、附件、改关联', () => {
  const pending = {
    id: 'ps1', at: 1, by: 'u5', kind: 'progress', status: 'in_progress', percent: 60, note: '核了一半',
    attachments: [{ id: 'a1', name: '现场.png', size: 2048, kind: 'image', file: 'a1.png' }, { id: 'a2', name: '记录.xlsx', size: 4096, kind: 'file', file: 'a2.xlsx' }],
    links: ['https://example.com/a'],
  };
  function setup(me: string, can: Record<string, boolean>, over: Partial<MmTaskView> = {}, extra: Record<string, Handler> = {}) {
    let current = task(over);
    const h = install({
      'task.get': () => ({
        task: current, names: { u1: '周婷', u2: '刘洋', u5: '何静' }, project: null, meeting: null, can,
        roles: { ownerIds: ['u2'], deptLeadId: 'u1', executorId: current.assigneeId },
        review: { needed: current.assigneeId !== 'u1', reviewerIds: ['u1'] },
        pendingProgress: (current as any).pendingProgress, rejectedProgress: (current as any).rejectedProgress ?? [],
      }),
      'people.list': () => people(),
      'task.attachment.preview': () => ({ dataUrl: 'data:image/png;base64,AA==' }),
      'task.progress.review': (p: any) => { current = task({ ...over, pendingProgress: undefined, percent: p.decision === 'approve' ? 60 : 30 } as any); return {}; },
      'task.progress': () => ({}),
      'task.pickAttachments': () => Array.from({ length: 12 }, (_, i) => ({ path: `/tmp/f${i}.txt`, name: `f${i}.txt`, size: 10, image: false })),
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active' }],
      'meeting.list': () => [{ id: 'm1', title: '周例会' }],
      'task.link': () => ({}),
      ...extra,
    });
    mmBoot.value = { me: { person: { id: me, name: me, deptId: 'd1' }, isAdmin: false } } as any;
    const w = mountIt(TaskDetailPanel, { taskId: 't1' });
    return { w, ...h };
  }

  it('三个角色都显示；没挂项目 / 会议写明「未挂项目 / 未关联会议」', async () => {
    const { w } = setup('u5', { progress: true });
    await flushPromises();
    expect(w.find('[data-test="mm-td-meta-lead"]').text()).toContain('周婷');
    expect(w.find('[data-test="mm-td-meta-exec"]').text()).toContain('何静');
    expect(w.find('[data-test="mm-td-project"]').text()).toContain('未挂项目');
    expect(w.find('[data-test="mm-td-meeting"]').text()).toContain('未关联会议');
  });

  it('部门负责人看到待审批卡（附件、链接都在）：批准 → task.progress.review approve', async () => {
    const { w, sent } = setup('u1', { approveProgress: true }, { pendingProgress: pending } as any);
    await flushPromises();
    const card = w.find('[data-test="mm-td-pending"]');
    expect(card.exists()).toBe(true);
    expect(card.text()).toContain('60%');
    expect(card.text()).toContain('核了一半');
    expect(card.find('[data-test="mm-att-img-a1"]').exists()).toBe(true);
    expect(card.find('[data-test="mm-att-file-a2"]').text()).toContain('记录.xlsx');
    expect(card.find('[data-test="mm-att-link-0"]').exists()).toBe(true);
    await w.find('[data-test="mm-td-approve"]').trigger('click');
    await flushPromises();
    expect(sent('task.progress.review')[0]).toEqual({ id: 't1', decision: 'approve' });
  });

  it('驳回要先写原因，写了才发，原因带过去', async () => {
    const { w, sent } = setup('u1', { approveProgress: true }, { pendingProgress: pending } as any);
    await flushPromises();
    await w.find('[data-test="mm-td-reject"]').trigger('click');
    const go = () => w.find('[data-test="mm-td-reject-submit"]');
    expect((go().element as HTMLButtonElement).disabled).toBe(true);
    await w.find('[data-test="mm-td-reject-reason"]').setValue('缺第二批的记录');
    await go().trigger('click');
    await flushPromises();
    expect(sent('task.progress.review')[0]).toEqual({ id: 't1', decision: 'reject', reason: '缺第二批的记录' });
  });

  it('员工自己看：只有「等待周婷审批」，没有批准 / 驳回按钮', async () => {
    const { w } = setup('u5', { progress: true }, { pendingProgress: pending } as any);
    await flushPromises();
    await w.find('[data-test="mm-td-tab-progress"]').trigger('click');
    expect(w.find('[data-test="mm-td-pending-wait"]').text()).toContain('周婷');
    expect(w.find('[data-test="mm-td-approve"]').exists()).toBe(false);
  });

  it('员工交进展：提示要审批；选文件最多留 10 个并提示；不是 http(s) 的链接拦在界面上；正常时文件和链接带进 task.progress', async () => {
    const { w, sent } = setup('u5', { progress: true });
    await flushPromises();
    await w.find('[data-test="mm-task-progress"]').trigger('click');
    expect(w.find('[data-test="mm-progress-review-hint"]').text()).toContain('周婷');
    await w.find('[data-test="mm-attach-pick"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-attach-error"]').text()).toContain('最多 10 个附件');
    expect(w.findAll('[data-test^="mm-attach-remove-"]')).toHaveLength(10);
    await w.find('[data-test="mm-attach-remove-0"]').trigger('click');
    await w.find('[data-test="mm-attach-links"]').setValue('javascript:alert(1)');
    await w.find('[data-test="mm-progress-percent"]').setValue('50');
    await w.find('[data-test="mm-progress-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.progress')).toHaveLength(0);
    expect(w.find('[data-test="mm-attach-error"]').text()).toContain('链接格式不对');
    await w.find('[data-test="mm-attach-links"]').setValue('https://example.com/a\n\nhttps://example.com/b');
    await w.find('[data-test="mm-progress-submit"]').trigger('click');
    await flushPromises();
    const p = sent('task.progress')[0];
    expect(p).toMatchObject({ id: 't1', percent: 50, links: ['https://example.com/a', 'https://example.com/b'] });
    expect(p.files).toHaveLength(9);
    expect(p.files[0]).toBe('/tmp/f1.txt');
  });

  it('任务负责人改关联：可以挂上项目和会议', async () => {
    const { w, sent } = setup('u2', { link: true, assign: true });
    await flushPromises();
    await w.find('[data-test="mm-td-link-edit"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-link-project"]').setValue('p1');
    await w.find('[data-test="mm-link-meeting"]').setValue('m1');
    await w.find('[data-test="mm-link-submit"]').trigger('click');
    await flushPromises();
    expect(sent('task.link')[0]).toEqual({ id: 't1', projectId: 'p1', meetingId: 'm1' });
  });

  it('不能改关联的人看不到「修改关联」', async () => {
    const { w } = setup('u5', { progress: true });
    await flushPromises();
    expect(w.find('[data-test="mm-td-link-edit"]').exists()).toBe(false);
  });
});

describe('新建会议：项目可不选、可多选', () => {
  function setup(props: Record<string, unknown> = {}) {
    const h = install({
      'project.list': () => [{ id: 'p1', name: 'A2', status: 'active' }, { id: 'p2', name: '扩产', status: 'active' }],
      'people.list': () => people(),
      'meeting.create': () => ({ id: 'mn' }),
    });
    mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' } } } as any;
    const w = mountIt(MeetingCreateDialog, props);
    return { w, ...h };
  }
  async function fillAndSubmit(w: VueWrapper) {
    await w.find('[data-test="mm-create-title"]').setValue('采购周会');
    // 再选一位参会人
    const pick = w.find('[data-test="mm-create-person-u1"]').exists() ? w.find('[data-test="mm-create-person-u1"]') : w.findAll('[data-test^="mm-create-person-"]')[0]!;
    await pick.trigger('click');
    await w.find('[data-test="mm-create-submit"]').trigger('click');
    await flushPromises();
  }

  it('一个项目都不勾也能建：projectIds 为空', async () => {
    const { w, sent } = setup();
    await flushPromises();
    expect(w.text()).not.toContain('请选择所属项目');
    await fillAndSubmit(w);
    expect(sent('meeting.create')[0].projectIds).toEqual([]);
  });

  it('勾两个：两个都带上；从项目里点进来默认勾上那个项目', async () => {
    const { w, sent } = setup({ projectId: 'p2' });
    await flushPromises();
    expect((w.find('[data-test="mm-create-project-p2"]').element as HTMLInputElement).checked).toBe(true);
    await w.find('[data-test="mm-create-project-p1"]').setValue(true);
    await fillAndSubmit(w);
    expect([...sent('meeting.create')[0].projectIds].sort()).toEqual(['p1', 'p2']);
  });
});
