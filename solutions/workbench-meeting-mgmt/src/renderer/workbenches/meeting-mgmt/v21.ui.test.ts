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
import DateInput from './DateInput.vue';
import TaskDetailPanel from './TaskDetailPanel.vue';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import ProjectCreateDialog from './ProjectCreateDialog.vue';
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
/** 2.3.0：部门 / 项目 / 会议 / 参会人都是能按名称搜索的下拉，选项浮层在 body 上：聚焦输入框、点选项 */
async function pickOpt(w: VueWrapper, tid: string, id: string) {
  await w.find(`[data-test="${tid}"]`).trigger('focus');
  await flushPromises();
  const el = document.body.querySelector(`[data-test="${tid}-opt-${id}"]`) as HTMLElement | null;
  if (!el) throw new Error(`下拉 ${tid} 里没有选项 ${id}`);
  el.click();
  await flushPromises();
  await w.find(`[data-test="${tid}"]`).trigger('blur');
  await flushPromises();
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
    // 渐进式披露（2.1.1）：打开时只摆必填项；两个负责人是一行选人框（不是整棵通讯录），可选项收着
    expect(w.find('.mm-pp__list').exists()).toBe(false);
    expect(w.find('[data-test="mm-tcd-assignee"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-tcd-owners"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-tcd-support-text"]').exists()).toBe(false);
    // 2.1.1（用户定）：字段旁不放说明小字；所属项目 / 会议直接摆出来、默认空，不再收成分组
    for (const hint of ['接下这个任务的人', '（1 位）', '派活、验收', '不选人就给部门的负责人', '可不选', '可选', '怎么理解、怎么做', '关联']) expect(w.text()).not.toContain(hint);
    expect(w.find('[data-test="mm-tcd-links-toggle"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-tcd-project"]').element.closest('.ss-field')!.textContent).toContain('所属项目');
    expect(w.find('[data-test="mm-tcd-meeting"]').element.closest('.ss-field')!.textContent).toContain('所属会议');
    for (const dt of ['mm-tcd-project', 'mm-tcd-meeting']) {
      expect((w.find(`[data-test="${dt}"]`).element as HTMLInputElement).value).toBe('');
      expect(w.find(`[data-test="${dt}-value"]`).exists()).toBe(false); // 默认空：什么都没选
    }
    await w.find('[data-test="mm-tcd-title"]').setValue('整理供应商名录');
    await pickOpt(w, 'mm-tcd-dept', 'd1');
    expect((submit().element as HTMLButtonElement).disabled).toBe(false);
    await w.find('[data-test="mm-tcd-support-gen"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.support.generate')[0]).toMatchObject({ title: '整理供应商名录', deptId: 'd1' });
    // 点了 AI 生成，编辑器才展开；2.3.0 生成完先是排好版的预览（不露 ** 这些符号），点「编辑」才是文本框
    expect(w.find('[data-test="mm-tcd-support-text-rendered"]').text()).toContain('整理供应商名录');
    expect(w.find('[data-test="mm-tcd-support-text-rendered"]').text()).not.toContain('**');
    await w.find('[data-test="mm-tcd-support-text-edit"]').trigger('click');
    const ta = w.find('[data-test="mm-tcd-support-text"]');
    expect((ta.element as HTMLTextAreaElement).value).toBe('**任务理解**\n整理供应商名录');
    await ta.setValue('**任务理解**\n整理供应商名录\n**注意**\n先问采购部');
    await pickOpt(w, 'mm-tcd-project', 'p1');
    await submit().trigger('click');
    await flushPromises();
    const p = h.sent('task.create')[0];
    expect(p).toMatchObject({ title: '整理供应商名录', deptId: 'd1', projectId: 'p1', meetingId: '', ownerIds: ['u2'] });
    expect(p.support).toContain('先问采购部');
    expect(p.assigneeId).toBeUndefined(); // 不选人 = 给部门负责人（主进程定）
    expect(w.emitted('created')?.[0]?.[0]).toMatchObject({ id: 'tn' });
  });

  it('选人收成一行（2.1.1）：部门负责人本部门的人排前面，任务负责人再加一位（你自己总在）；「自己写」不调 AI 直接展开', async () => {
    const h = install({
      'people.list': () => people(), 'project.list': () => [], 'meeting.list': () => [],
      'task.create': (p: any) => task({ id: 'tn', title: p.title }),
    });
    mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' }, isAdmin: false } } as any;
    const w = mountIt(TaskCreateDialog);
    await flushPromises();
    await w.find('[data-test="mm-tcd-title"]').setValue('整理供应商名录');
    await pickOpt(w, 'mm-tcd-dept', 'd1');
    // 部门负责人：采购部的人排在最前面
    const pick = async (dt: string, id: string) => {
      (document.body.querySelector(`[data-test="${dt}-opt-${id}"]`) as HTMLElement).click();
      await flushPromises();
    };
    await w.find('[data-test="mm-tcd-assignee"]').trigger('focus');
    await flushPromises();
    const names = [...document.body.querySelectorAll('[data-test^="mm-tcd-assignee-opt-"] .mm-pss-pop__name')].map((e) => e.textContent);
    expect(names.slice(0, 3)).toEqual(['周婷', '刘洋', '何静']);
    await pick('mm-tcd-assignee', 'u5');
    // 任务负责人：下拉里没有自己（自己总在），加一位吴刚
    await w.find('[data-test="mm-tcd-owners"]').trigger('focus');
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-tcd-owners-opt-u2"]')).toBeNull();
    await pick('mm-tcd-owners', 'u3');
    // 「自己写」：不调 AI，文本框展开
    await w.find('[data-test="mm-tcd-support-write"]').trigger('click');
    expect(w.find('[data-test="mm-tcd-support-text"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-tcd-support-write"]').exists()).toBe(false);
    await w.find('[data-test="mm-tcd-support-text"]').setValue('先问采购部');
    await w.find('[data-test="mm-tcd-submit"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.support.generate')).toEqual([]);
    expect(h.sent('task.create')[0]).toMatchObject({ assigneeId: 'u5', ownerIds: ['u2', 'u3'], support: '先问采购部', projectId: '', meetingId: '' });
  });

  it('任务时间（2.1.1）：开始默认今天、截止默认一周后，自动算出共几天；开始挪到截止后面截止跟着挪；截止早于开始不能建', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 8, 10));
    try {
      const h = install({ 'people.list': () => people(), 'project.list': () => [], 'meeting.list': () => [], 'task.create': (p: any) => task({ id: 'tn', title: p.title }) });
      mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' }, isAdmin: false } } as any;
      const w = mountIt(TaskCreateDialog);
      await flushPromises();
      const start = () => w.find('[data-test="mm-tcd-start"]').element as HTMLInputElement;
      const due = () => w.find('[data-test="mm-tcd-due"]').element as HTMLInputElement;
      const days = () => w.find('[data-test="mm-tcd-days"]');
      const submit = () => w.find('[data-test="mm-tcd-submit"]').element as HTMLButtonElement;
      expect([start().value, due().value]).toEqual(['2026-12-08', '2026-12-15']);
      expect(days().text()).toBe('共 8 天');
      await w.find('[data-test="mm-tcd-title"]').setValue('整理供应商名录');
      await pickOpt(w, 'mm-tcd-dept', 'd1');
      await w.find('[data-test="mm-tcd-due"]').setValue('2026-12-10');
      expect(days().text()).toBe('共 3 天');
      // 开始挪到截止后面：截止跟着挪，还是 3 天；截止最早只能选开始那天
      await w.find('[data-test="mm-tcd-start"]').setValue('2026-12-20');
      expect(due().value).toBe('2026-12-22');
      expect(days().text()).toBe('共 3 天');
      // 日历（系统日期框，看不见、只用来弹日历）最早只能选开始那天
      expect((due().closest('.mm-date')!.querySelector('input[type="date"]') as HTMLInputElement).min).toBe('2026-12-20');
      // 手动把截止改到开始之前：报错、不能建
      await w.find('[data-test="mm-tcd-due"]').setValue('2026-12-19');
      expect(days().text()).toBe('截止日期不能早于起始日期');
      expect(days().attributes('role')).toBe('alert');
      expect(submit().disabled).toBe(true);
      await w.find('[data-test="mm-tcd-due"]').setValue('2026-12-31');
      expect(days().text()).toBe('共 12 天');
      expect(submit().disabled).toBe(false);
      await w.find('[data-test="mm-tcd-submit"]').trigger('click');
      await flushPromises();
      expect(h.sent('task.create')[0]).toMatchObject({ start: '2026-12-20', due: '2026-12-31' });
    } finally {
      vi.useRealTimers();
    }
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
    await pickOpt(w, 'mm-tcd-dept', 'd2');
    await w.find('[data-test="mm-tcd-submit"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-tcd-error"]').text()).toContain('请选择责任部门');
    expect(w.emitted('created')).toBeUndefined();
  });
});

describe('新建项目：负责人 / 成员收成一行选人框（2.1.1 渐进式披露）', () => {
  it('负责人默认是你、成员只有你；换负责人后原负责人留作成员；成员下拉不列负责人', async () => {
    const h = install({ 'people.list': () => people(), 'project.create': (p: any) => ({ id: 'pn', ...p }) });
    mmBoot.value = { me: { person: { id: 'u2', name: '刘洋', deptId: 'd1' }, isAdmin: true, canCreateProject: true } } as any;
    const w = mountIt(ProjectCreateDialog, { open: true });
    await flushPromises();
    expect(w.find('.mm-pp__list').exists()).toBe(false); // 不再常开整棵通讯录
    expect(w.find('[data-test="mm-pc-owner-value"]').text()).toContain('刘洋');
    expect(w.text()).toContain('项目成员（1 人）');
    await w.find('[data-test="mm-pc-name"]').setValue('A3 试产项目');
    await w.find('[data-test="mm-pc-owner"]').trigger('focus');
    await flushPromises();
    await w.find('[data-test="mm-pc-owner-opt-u1"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-pc-owner-value"]').text()).toContain('周婷');
    expect(w.text()).toContain('项目成员（2 人）');
    await w.find('[data-test="mm-pc-members"]').trigger('focus');
    await flushPromises();
    expect(w.find('[data-test="mm-pc-members-opt-u1"]').exists()).toBe(false);
    await w.find('[data-test="mm-pc-members-opt-u3"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-pc-submit"]').trigger('click');
    await flushPromises();
    expect(h.sent('project.create')[0]).toEqual({ name: 'A3 试产项目', desc: '', ownerId: 'u1', memberIds: ['u1', 'u2', 'u3'] });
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

  it('起始日期（2.1.1）：有就显示「起始日期 · 共 N 天」；没填按下发那天；截止被改到开始之前不显示天数', async () => {
    const a = setup('u5', {}, { start: '2026-12-08', due: '2026-12-15' });
    await flushPromises();
    expect(a.w.find('[data-test="mm-td-start"]').text()).toBe('2026-12-08 · 共 8 天');
    a.w.unmount();
    wrappers = wrappers.filter((x) => x !== a.w);
    // 没填起始日期（会议方案派发的）：按下发那天算，和任务表「任务时间」一致
    const b = setup('u5', {}, { due: '2026-12-15', createdAt: new Date(2026, 11, 1, 9).getTime() });
    await flushPromises();
    expect(b.w.find('[data-test="mm-td-start"]').text()).toBe('2026-12-01 · 共 15 天');
    b.w.unmount();
    wrappers = wrappers.filter((x) => x !== b.w);
    const c = setup('u5', {}, { start: '2026-12-20', due: '2026-12-15' });
    await flushPromises();
    expect(c.w.find('[data-test="mm-td-start"]').text()).toBe('2026-12-20');
  });

  it('2.6.2 任务负责人能改开始日期（选了就保存、清空回到下发那天）；别人只看', async () => {
    const a = setup('u2', { setStart: true }, { due: '2026-12-15', createdAt: new Date(2026, 11, 1, 9).getTime() }, { 'task.start.set': () => ({}) });
    await flushPromises();
    const inp = a.w.find('[data-test="mm-td-start-input"]');
    expect(inp.exists()).toBe(true);
    expect(a.w.find('[data-test="mm-td-start"]').text()).toContain('没设时按下发那天算');
    await inp.setValue('2026-12-05');
    await inp.trigger('change');
    await flushPromises();
    expect(a.sent('task.start.set')).toEqual([{ id: 't1', start: '2026-12-05' }]);
    a.w.unmount();
    wrappers = wrappers.filter((x) => x !== a.w);
    const b = setup('u5', {}, { start: '2026-12-08', due: '2026-12-15' });
    await flushPromises();
    expect(b.w.find('[data-test="mm-td-start-input"]').exists()).toBe(false);
    expect(b.w.find('[data-test="mm-td-start"]').text()).toBe('2026-12-08 · 共 8 天');
  });

  it('三个角色都显示；没挂项目 / 会议写「-」（2.4.2）', async () => {
    const { w } = setup('u5', { progress: true });
    await flushPromises();
    expect(w.find('[data-test="mm-td-meta-lead"]').text()).toContain('周婷');
    expect(w.find('[data-test="mm-td-meta-exec"]').text()).toContain('何静');
    expect(w.find('[data-test="mm-td-project"]').text().trim()).toBe('-');
    expect(w.find('[data-test="mm-td-meeting"]').text().trim()).toBe('-');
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

  it('任务负责人改关联（2.4.2）：没有「修改关联」按钮 / 表单；点字段值下拉，选了就存（只改选的那一个）', async () => {
    const { w, sent } = setup('u2', { link: true, assign: true });
    await flushPromises();
    expect(w.find('[data-test="mm-td-link-edit"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-form-link"]').exists()).toBe(false);
    for (const [field, id, want] of [
      ['mm-td-project-field', 'p1', { id: 't1', projectId: 'p1', meetingId: '' }],
      ['mm-td-meeting-field', 'm1', { id: 't1', projectId: '', meetingId: 'm1' }],
    ] as const) {
      expect(w.find(`[data-test="${field}-value"]`).text()).toBe('-');
      await w.find(`[data-test="${field}-value"]`).trigger('click');
      await flushPromises();
      (document.body.querySelector(`[data-test="${field}-opt-${id}"]`) as HTMLElement).click();
      await flushPromises();
      // 单选：选完菜单收起
      expect(document.body.querySelector(`[data-test="${field}-menu"]`)).toBeNull();
      expect(sent('task.link').at(-1)).toEqual(want);
    }
    expect(sent('task.link')).toHaveLength(2);
  });

  it('改关联不打断正在填的表单；选的和现在的一样就不保存', async () => {
    const { w, sent } = setup('u2', { link: true, assign: true });
    await flushPromises();
    await w.find('[data-test="mm-task-assign"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-form-assign"]').exists()).toBe(true);
    await w.find('[data-test="mm-td-project-field-value"]').trigger('click');
    await flushPromises();
    (document.body.querySelector('[data-test="mm-td-project-field-opt-none"]') as HTMLElement).click();
    await flushPromises();
    expect(sent('task.link')).toHaveLength(0);
    await w.find('[data-test="mm-td-project-field-value"]').trigger('click');
    await flushPromises();
    (document.body.querySelector('[data-test="mm-td-project-field-opt-p1"]') as HTMLElement).click();
    await flushPromises();
    expect(sent('task.link')).toHaveLength(1);
    expect(w.find('[data-test="mm-form-assign"]').exists()).toBe(true);
  });

  it('不能改关联的人：字段只显示值（没有下拉）', async () => {
    const { w } = setup('u5', { progress: true });
    await flushPromises();
    expect(w.find('[data-test="mm-td-link-edit"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-td-project-field-value"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-td-meeting-field-value"]').exists()).toBe(false);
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
    // 再选一位参会人（2.3.0：搜索选人框，选项在 body 上）
    await w.find('[data-test="mm-create-attendees"]').trigger('focus');
    await flushPromises();
    const first = document.body.querySelector('[data-test="mm-create-attendees-opt-u1"]') ?? document.body.querySelector('[data-test^="mm-create-attendees-opt-"]');
    (first as HTMLElement).click();
    await flushPromises();
    await w.find('[data-test="mm-create-submit"]').trigger('click');
    await flushPromises();
  }

  it('一个项目都不勾也能建：projectIds 为空', async () => {
    const { w, sent } = setup();
    await flushPromises();
    expect(w.text()).not.toContain('请选择所属项目');
    // 渐进式披露（2.1.1）：必填的主题、参会人在前，可选的「关联项目」排在最后
    const order = [...document.body.querySelectorAll('[data-test="mm-create-title"], [data-test="mm-create-attendees"], [data-test="mm-create-projects"]')]
      .map((e) => e.getAttribute('data-test'));
    expect(order).toEqual(['mm-create-title', 'mm-create-attendees', 'mm-create-projects']);
    await fillAndSubmit(w);
    expect(sent('meeting.create')[0].projectIds).toEqual([]);
  });

  it('勾两个：两个都带上；从项目里点进来默认勾上那个项目', async () => {
    const { w, sent } = setup({ projectId: 'p2' });
    await flushPromises();
    expect(w.find('[data-test="mm-create-projects-chip-p2"]').exists()).toBe(true);
    await pickOpt(w, 'mm-create-projects', 'p1');
    await fillAndSubmit(w);
    expect([...sent('meeting.create')[0].projectIds].sort()).toEqual(['p1', 'p2']);
  });
});

describe('日期框 DateInput（2.1.1：一律按「年-月-日」显示）', () => {
  const mountDate = (props: Record<string, unknown> = {}) => {
    const w = mount(DateInput, { props: { modelValue: '2026-12-08', dataTest: 'd', ...props }, global: { mocks: { $t } }, attachTo: document.body });
    wrappers.push(w);
    return w;
  };
  const text = (w: VueWrapper) => w.find('[data-test="d"]');
  it('显示年-月-日；不是系统日期框（系统的按地区显示，有的机器上是 08.12.2026）', () => {
    const w = mountDate();
    expect(text(w).attributes('type')).toBe('text');
    expect((text(w).element as HTMLInputElement).value).toBe('2026-12-08');
  });
  it('打字：写全了才改值；离开时认 2026/12/9、2026年12月9日、20261209；认不出 / 不存在的日期恢复原值', async () => {
    const w = mountDate();
    await text(w).setValue('2026-12-1');
    expect(w.emitted('update:modelValue')).toBeUndefined(); // 打到一半不改
    await text(w).setValue('2026-12-19');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['2026-12-19']);
    expect(w.emitted('change')!.at(-1)).toEqual(['2026-12-19']);
    await w.setProps({ modelValue: '2026-12-19' });
    for (const [typed, want] of [['2026/12/9', '2026-12-09'], ['2026年12月10日', '2026-12-10'], ['20261211', '2026-12-11'], [' 2026.1.2 ', '2026-01-02']] as const) {
      await text(w).setValue(typed);
      await text(w).trigger('blur');
      expect(w.emitted('update:modelValue')!.at(-1)).toEqual([want]);
      expect((text(w).element as HTMLInputElement).value).toBe(want);
      await w.setProps({ modelValue: want });
    }
    const n = w.emitted('update:modelValue')!.length;
    for (const bad of ['明天', '2026-02-30', '2026-13-01']) {
      await text(w).setValue(bad);
      await text(w).trigger('blur');
      expect((text(w).element as HTMLInputElement).value).toBe('2026-01-02');
    }
    expect(w.emitted('update:modelValue')!.length).toBe(n);
  });
  it('清空：可选的框清空就是没填；必填的框清空后恢复原值', async () => {
    const opt = mountDate();
    await text(opt).setValue('');
    await text(opt).trigger('blur');
    expect(opt.emitted('update:modelValue')!.at(-1)).toEqual(['']);
    const req = mountDate({ required: true, dataTest: 'r' });
    await req.find('[data-test="r"]').setValue('');
    await req.find('[data-test="r"]').trigger('blur');
    expect(req.emitted('update:modelValue')).toBeUndefined();
    expect((req.find('[data-test="r"]').element as HTMLInputElement).value).toBe('2026-12-08');
  });
  it('日历：右边按钮 / Alt+↓ 打开系统日历（showPicker），选了就填回；外面改了值框里跟着变', async () => {
    const w = mountDate({ min: '2026-12-01' });
    const native = w.find('input[type="date"]');
    expect(native.attributes('aria-hidden')).toBe('true');
    expect(native.attributes('tabindex')).toBe('-1');
    expect((native.element as HTMLInputElement).min).toBe('2026-12-01');
    const shown = vi.fn();
    (native.element as HTMLInputElement & { showPicker: () => void }).showPicker = shown;
    await w.find('[data-test="d-pick"]').trigger('click');
    await text(w).trigger('keydown', { key: 'ArrowDown', altKey: true });
    expect(shown).toHaveBeenCalledTimes(2);
    await native.setValue('2026-12-24'); // setValue 会发 input + change（日历选完就是 change）
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['2026-12-24']);
    expect((text(w).element as HTMLInputElement).value).toBe('2026-12-24');
    await w.setProps({ modelValue: '2027-01-05' });
    expect((text(w).element as HTMLInputElement).value).toBe('2027-01-05');
  });
});
