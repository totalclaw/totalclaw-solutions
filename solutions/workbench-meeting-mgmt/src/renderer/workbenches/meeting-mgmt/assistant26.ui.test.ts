// @vitest-environment happy-dom
/**
 * 会议智能管理 2.13.0：会议助手能办事（用户 2026-12-16：「创建一个新任务给刘延泽去吃饭」被回成「我无法创建任务」）。
 *   - 建任务 / 会议 / 项目：确认卡上每一项能改，正在看的项目是能去掉的标签；还差什么不让点、写明差什么；点了走 task.create …
 *   - 按名字办事：指派（英文 / 拼音名字按拼音再对一次）、进度、申请变更；删会议要勾「我知道删除后不能恢复」并过统一权限
 *   - 执行完写结果、能点开新建的对象；出错留着能再点
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';

vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => '') }) }));
const gates = vi.hoisted(() => ({ del: [] as string[], allow: true, hold: null as Promise<void> | null }));
vi.mock('./orgGate', async (orig) => ({
  ...(await orig<typeof import('./orgGate')>()),
  gateDelete: vi.fn(async (title: string, own?: () => Promise<boolean>) => {
    gates.del.push(title);
    // 统一确认卡还没点（慢）：hold 放行前一直等着
    if (gates.hold) await gates.hold;
    return gates.allow && (own ? own() : true);
  }),
}));

import MeetingAssistant from './MeetingAssistant.vue';
import { resetAssistBus } from './assistBus';
import { mmBoot, mmNav, resetMmSession } from './shared';
import { clearPeopleCache } from './meetingUi';
import { formProblem, initialForm, matchByPinyin, membersDiff, notDoneItems, runSpec } from './assistActions';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const PEOPLE = {
  depts: [{ id: 'd1', name: '运营中心', leaderIds: ['u1'] }, { id: 'd2', name: '研发部', leaderIds: ['u2'] }],
  people: [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd2' }, { id: 'XiaoLiu', name: '刘延泽', deptId: 'd1' }],
};
const pad = (n: number) => String(n).padStart(2, '0');
const ymdAfter = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const DUE = ymdAfter(7);
const TODAY = ymdAfter(0);

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
function setup(handlers: Handlers) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action] ?? (action === 'people.list' ? () => PEOPLE : undefined);
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  return { calls, sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]) };
}
function mountIt(component: any, props: Record<string, unknown> = {}) {
  const w = mount(component, { props, global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
function bootAs(personId: string, name: string) {
  mmBoot.value = {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin: false, canCreateProject: false },
    org: { source: 'demo', deptCount: 2, peopleCount: 3 },
    settings: { adminIds: [], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
}
afterEach(() => {
  localStorage.clear();
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  resetMmSession();
  clearPeopleCache();
  resetAssistBus();
  gates.del = [];
  gates.allow = true;
  gates.hold = null;
  document.body.innerHTML = '';
});
const $ = (w: VueWrapper, t: string) => w.find(`[data-test="${t}"]`);
async function say(asst: VueWrapper, text: string) {
  await $(asst, 'mm-assistant-input').setValue(text);
  await $(asst, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
  await flushPromises();
}
const runBtn = (asst: VueWrapper) => $(asst, 'mm-assistant-action-run');

function taskCard(over: Record<string, unknown> = {}) {
  return {
    kind: 'action',
    action: {
      type: 'create_task',
      draft: { title: '吃饭', standard: '', start: TODAY, due: DUE, deptId: 'd1', assigneeId: 'XiaoLiu', ownerIds: ['u1'], projectId: '', meetingId: '', ...over },
      names: { XiaoLiu: '刘延泽', u1: '李娜' },
      options: { projects: [{ id: 'p1', name: 'A2 量产导入' }], meetings: [{ id: 'm1', title: '客户沟通会' }] },
      hints: [`没说截止日期，先按一周后（${DUE}）填的，请核对`],
      unresolved: {},
    },
  };
}

describe('建任务：用户原话「创建一个新任务给刘延泽去吃饭」', () => {
  it('出确认卡（不是「我做不到」）：名称、下发给、截止日、部门都填好、提示写明默认的截止日；点了走 task.create，结果写清、能打开', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => taskCard(),
      'task.create': (p) => ({ id: 't9', title: p.title, assigneeId: 'XiaoLiu', assigneeName: '刘延泽', status: 'to_accept' }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '创建一个新任务给刘延泽去吃饭');
    expect($(asst, 'mm-assistant-action-create_task').exists()).toBe(true);
    expect(($(asst, 'mm-asst-ct-title').element as HTMLInputElement).value).toBe('吃饭');
    // 起始日期和「新建任务」对话框一样默认今天、能改
    expect(($(asst, 'mm-asst-ct-start').element as HTMLInputElement).value).toBe(TODAY);
    expect(($(asst, 'mm-asst-ct-due').element as HTMLInputElement).value).toBe(DUE);
    expect($(asst, 'mm-asst-ct-assignee-value').text()).toContain('刘延泽');
    expect($(asst, 'mm-asst-hints').text()).toContain('一周后');
    expect(runBtn(asst).text()).toContain('建好并下发');
    expect(h.sent('task.create')).toHaveLength(0);
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.create')).toEqual([{ title: '吃饭', standard: '', start: TODAY, due: DUE, deptId: 'd1', assigneeId: 'XiaoLiu', ownerIds: ['u1'], projectId: '', meetingId: '' }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('任务「吃饭」已建好，下发给了刘延泽，等对方接收');
    await $(asst, 'mm-assistant-action-open').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 't9' });
    // 卡片执行完只剩摘要
    expect($(asst, 'mm-asst-ct-title').exists()).toBe(false);
    expect($(asst, 'mm-asst-ct-summary').text()).toContain('吃饭');
  });

  it('改了卡片再建：改名、去掉正在看的项目；名称清空 / 没选部门不让点并写明差什么', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'assist.chat': () => taskCard({ projectId: 'p1', meetingId: 'm1' }), 'task.create': () => ({ id: 't1' }) });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '建个任务给刘延泽去吃饭');
    await $(asst, 'mm-asst-ct-title').setValue('');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    expect($(asst, 'mm-assistant-action-need').text()).toBe('请填写任务名称');
    await $(asst, 'mm-asst-ct-title').setValue('午饭');
    expect(runBtn(asst).attributes('disabled')).toBeUndefined();
    await $(asst, 'mm-asst-ct-project-clear').trigger('click');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.create')[0]).toMatchObject({ title: '午饭', projectId: '', meetingId: 'm1' });
  });

  it('起始日期：挪到截止后面，截止跟着挪、天数不变（同新建任务对话框）；清空起始就不传', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'assist.chat': () => taskCard({ start: '2030-03-01', due: '2030-03-03' }), 'task.create': () => ({ id: 't1' }) });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '建个任务给刘延泽去吃饭');
    await $(asst, 'mm-asst-ct-start').setValue('2030-03-10');
    await $(asst, 'mm-asst-ct-start').trigger('blur');
    expect(($(asst, 'mm-asst-ct-due').element as HTMLInputElement).value).toBe('2030-03-12');
    // 手动把截止改到起始之前：不让点
    await $(asst, 'mm-asst-ct-due').setValue('2030-03-09');
    await $(asst, 'mm-asst-ct-due').trigger('blur');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    expect($(asst, 'mm-assistant-action-need').text()).toBe('截止日期不能早于起始日期');
    await $(asst, 'mm-asst-ct-due').setValue('2030-03-15');
    await $(asst, 'mm-asst-ct-due').trigger('blur');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.create')[0]).toMatchObject({ start: '2030-03-10', due: '2030-03-15' });
  });

  it('后台建不成（权限、部门没负责人…）：原因写在卡上，还能再点', async () => {
    bootAs('u1', '李娜');
    let fail = true;
    const h = setup({ 'assist.chat': () => taskCard(), 'task.create': () => { if (fail) { fail = false; throw new Error('「下发给」的人不在组织里或已离职'); } return { id: 't1' }; } });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '建任务');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect($(asst, 'mm-assistant-action-error').text()).toContain('已离职');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.create')).toHaveLength(2);
    expect($(asst, 'mm-assistant-state').exists()).toBe(true);
  });
});

describe('按名字办事', () => {
  it('指派：原话是拼音（后台对不上）→ 卡片按拼音对上刘延泽并提示核对；点了走 task.assign', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'assign_task', taskId: 't1', taskTitle: '整理报表', fromName: '赵磊', toId: '', toName: '', mode: 'lead', note: '', hints: ['组织里没找到「liuyanze」，请在「指派给」里选'], unresolved: { person: 'liuyanze' } } }),
      'task.assign': () => ({ id: 't1' }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '把整理报表转给 liuyanze');
    await vi.waitFor(() => expect($(asst, 'mm-asst-hints').text()).toContain('按拼音对上了刘延泽'));
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.assign')).toEqual([{ id: 't1', assigneeId: 'XiaoLiu', note: '' }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('已指派给刘延泽，等对方接收');
  });

  it('进度：改百分比再交；标记完成要任务已开始', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'update_progress', taskId: 't1', taskTitle: '整理报表', kind: 'progress', canComplete: false, current: 0, percent: 40, note: '做了一部分', needsReview: true, hints: [] } }),
      'task.progress': () => ({ id: 't1', pendingProgress: { percent: 60 } }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '整理报表做了四成');
    expect($(asst, 'mm-asst-progress-kind-complete').attributes('disabled')).toBeDefined();
    await $(asst, 'mm-asst-progress-percent').setValue('60');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.progress')).toEqual([{ id: 't1', percent: 60, note: '做了一部分' }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('进度 60% 已提交，等审批');
  });

  it('标记完成（2.16.0）：附件和链接至少一项；交了进验收中，等任务负责人验收；进度填 100% 也按标记完成', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'update_progress', taskId: 't1', taskTitle: '整理报表', kind: 'progress', canComplete: true, current: 40, percent: 80, note: '做完了', needsReview: true, link: '', acceptorNames: ['刘洋'], hints: [] } }),
      'task.complete': () => ({ id: 't1', status: 'accepting', pendingProgress: { kind: 'complete' } }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '整理报表做完了');
    // 进度拉条 + 数字框（不是原生的数字输入），附件和链接框一直在
    expect($(asst, 'mm-asst-progress-range').exists()).toBe(true);
    expect($(asst, 'mm-attach-links').exists()).toBe(true);
    await $(asst, 'mm-asst-progress-percent').setValue('100');
    expect($(asst, 'mm-asst-progress-accept').text()).toContain('由任务负责人 刘洋 验收');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    expect($(asst, 'mm-assistant-action-need').text()).toContain('附件和链接至少填写一项');
    await $(asst, 'mm-attach-links').setValue('不是链接');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    await $(asst, 'mm-attach-links').setValue('https://pan.example.com/s/abc');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.complete')).toEqual([{ id: 't1', note: '做完了', links: ['https://pan.example.com/s/abc'] }]);
    expect(h.sent('task.progress')).toEqual([]);
    expect($(asst, 'mm-assistant-state').text()).toBe('已标记完成，等任务负责人验收');
  });

  it('附件（2.16.0）：选的文件随这一问发给后台、显示在我的话下面；进度卡默认带上，提交时一起交；可以在卡上删', async () => {
    bootAs('u1', '李娜');
    const xlsx = { path: '/Users/x/成果.xlsx', name: '成果.xlsx', size: 2048, image: false };
    const png = { path: '/Users/x/签字.png', name: '签字.png', size: 4096, image: true };
    const big = { path: '/Users/x/录像.mp4', name: '录像.mp4', size: 60 * 1024 * 1024, image: false };
    const h = setup({
      'task.pickAttachments': () => [xlsx, png, big],
      'assist.chat': () => ({ kind: 'action', action: { type: 'update_progress', taskId: 't1', taskTitle: '整理报表', kind: 'complete', canComplete: true, current: 40, percent: 100, note: '做完了', needsReview: false, hints: [] } }),
      'task.complete': () => ({ id: 't1', status: 'done' }),
    });
    const asst = mountIt(MeetingAssistant);
    await $(asst, 'mm-assistant-attach').trigger('click');
    await flushPromises();
    expect($(asst, 'mm-assistant-files').text()).toContain('成果.xlsx');
    expect($(asst, 'mm-assistant-files').text()).toContain('签字.png');
    expect($(asst, 'mm-assistant-files').text()).not.toContain('录像.mp4');
    expect($(asst, 'mm-assistant-file-note').text()).toContain('超过 50MB 的没加上：录像.mp4');
    await say(asst, '整理报表完成了，成果在附件里');
    expect(h.sent('assist.chat').at(-1).files).toEqual([{ path: xlsx.path, name: '成果.xlsx' }, { path: png.path, name: '签字.png' }]);
    expect(asst.find('[data-test="mm-assistant-files"]').exists()).toBe(false); // 发出去就清掉
    expect($(asst, 'mm-assistant-q-0').text()).toContain('成果.xlsx');
    // 卡片上默认带着这两个附件；删掉图片再交
    const card = $(asst, 'mm-asst-obj-update_progress');
    expect(card.find('[data-test="mm-attach-input"]').text()).toContain('成果.xlsx');
    expect(runBtn(asst).attributes('disabled')).toBeUndefined();
    const idx = card.findAll('[data-test="mm-attach-input"] li').findIndex((li) => li.text().includes('签字.png'));
    await card.find(`[data-test="mm-attach-remove-${idx}"]`).trigger('click');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.complete')).toEqual([{ id: 't1', note: '做完了', files: [xlsx.path] }]);
    // 下一问还带着这段对话里发过的附件
    await say(asst, '再看一下这个表');
    expect(h.sent('assist.chat').at(-1).files).toEqual([{ path: xlsx.path, name: '成果.xlsx' }, { path: png.path, name: '签字.png' }]);
    asst.unmount();
    const restored = mountIt(MeetingAssistant);
    expect($(restored, 'mm-assistant-q-0').text()).toContain('成果.xlsx');
    await say(restored, '重新打开后再问');
    expect(h.sent('assist.chat').at(-1).files ?? []).toEqual([]);
  });

  it('申请变更：原因必填；按卡片提交异议', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'request_change', taskId: 't1', taskTitle: '整理报表', kind: 'change', target: 'time', due: '2026-12-10', suggestedDue: '2026-12-17', reason: '', suggestion: '', hints: ['请写明原因（必填，任务负责人会看到）'] } }),
      'task.objection.raise': () => ({ id: 't1' }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '整理报表推迟一周');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    await $(asst, 'mm-asst-change-reason').setValue('供应商放假');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('task.objection.raise')).toEqual([{ id: 't1', target: 'time', reason: '供应商放假', suggestion: '', suggestedDue: '2026-12-17' }]);
  });

  it('删会议：写明连带删掉什么；不勾「我知道删除后不能恢复」不让点；勾了过统一权限再删；权限拒绝就不删', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'delete_meeting', meetingId: 'm1', meetingTitle: '客户沟通会', date: '2026-11-15', taskCount: 2, fileCount: 1 } }),
      'meeting.delete': () => ({ ok: true, id: 'm1', deletedTasks: 2 }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '删除客户沟通会');
    expect($(asst, 'mm-asst-delete-what').text()).toContain('关联的 2 项任务');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    await $(asst, 'mm-asst-delete-ack').setValue(true);
    gates.allow = false;
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(gates.del).toEqual(['删除会议']);
    expect(h.sent('meeting.delete')).toHaveLength(0);
    gates.allow = true;
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('meeting.delete')).toEqual([{ id: 'm1' }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('会议已删除（连同 2 项任务）');
  });

  it('异议复核时删除该任务：同样要勾、过统一权限；走「采纳并删除」', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'handle_objection', taskId: 't1', taskTitle: '整理报表', stage: 'review', decision: 'cancel', reason: '已经不需要了', suggestion: '', due: '2026-12-10', note: '' } }),
      'task.objection.review': () => ({ id: 't1' }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '删除这个任务');
    expect($(asst, 'mm-assistant-objection-effect').text()).toContain('已取消');
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    await $(asst, 'mm-asst-cancel-ack').setValue(true);
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(gates.del).toEqual(['删除任务']);
    expect(h.sent('task.objection.review')).toEqual([{ id: 't1', decision: 'adopt', note: '删除该任务', changes: { cancel: true } }]);
  });
});

describe('2.13.0 审查', () => {
  it('连点两下（统一确认卡还没点完）：只删一次；确认前按钮已是「执行中」', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'delete_meeting', meetingId: 'm1', meetingTitle: '客户沟通会', date: '2026-11-15', taskCount: 2, fileCount: 1 } }),
      'meeting.delete': () => ({ ok: true, id: 'm1', deletedTasks: 2 }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '删除客户沟通会');
    await $(asst, 'mm-asst-delete-ack').setValue(true);
    let release!: () => void;
    gates.hold = new Promise<void>((r) => { release = r; });
    const btn = runBtn(asst).element as HTMLButtonElement;
    btn.click();
    btn.click();
    await flushPromises();
    expect(runBtn(asst).attributes('disabled')).toBeDefined();
    release();
    await flushPromises();
    expect(gates.del).toEqual(['删除会议']);
    expect(h.sent('meeting.delete')).toEqual([{ id: 'm1' }]);
  });

  it('统一确认卡取消：卡片回到能点的状态，再点能删', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'delete_meeting', meetingId: 'm1', meetingTitle: '客户沟通会', date: '2026-11-15', taskCount: 0, fileCount: 0 } }),
      'meeting.delete': () => ({ ok: true, id: 'm1', deletedTasks: 0 }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '删除客户沟通会');
    await $(asst, 'mm-asst-delete-ack').setValue(true);
    gates.allow = false;
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(runBtn(asst).attributes('disabled')).toBeUndefined();
    gates.allow = true;
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('meeting.delete')).toEqual([{ id: 'm1' }]);
  });

  it('结项检查没过：不显示成绿色的「已执行」，列出没完成的事项和负责人', async () => {
    bootAs('u1', '李娜');
    const items = [
      { kind: 'task', id: 't1', title: '整理报表', reason: '任务未完成', who: '赵磊' },
      { kind: 'objection', id: 't2', title: '核对来料', reason: '有未处理的异议', who: '刘延泽' },
    ];
    setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'close_project', projectId: 'p1', projectName: 'A2 量产导入', openItems: 2, items } }),
      'project.close': () => ({ ok: false, items: [
        { kind: 'task', id: 't1', title: '整理报表', reason: '任务未完成' },
        { kind: 'task', id: 't2', title: '核对来料', reason: '任务未完成' },
        { kind: 'objection', id: 't2', title: '核对来料', reason: '有未处理的异议' },
      ] }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, 'A2 量产导入结项');
    expect($(asst, 'mm-asst-close-items').text()).toContain('整理报表 · 任务未完成 · 负责人 赵磊');
    await runBtn(asst).trigger('click');
    await flushPromises();
    const state = $(asst, 'mm-assistant-state');
    expect(state.classes()).not.toContain('applied');
    expect(state.text()).toContain('没有结项');
    const list = $(asst, 'mm-assistant-not-done').findAll('li').map((x) => x.text());
    expect(list).toEqual(['整理报表 · 任务未完成 · 负责人 赵磊', '核对来料 · 有未处理的异议 · 负责人 刘延泽']);
  });

  it('改项目成员：只发卡片上的加入 / 移出（出卡后页面上加的人不会被冲掉）', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'edit_project_members', projectId: 'p1', projectName: 'A2 量产导入', ownerId: 'u1', beforeIds: ['u1', 'u2'], memberIds: ['u1', 'XiaoLiu'], names: { u1: '李娜', u2: '赵磊', XiaoLiu: '刘延泽' }, hints: [], unresolved: {} } }),
      'project.members': () => ({ id: 'p1' }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '把刘延泽加进 A2 量产导入，赵磊移出');
    expect($(asst, 'mm-asst-members-added').text()).toContain('刘延泽');
    expect($(asst, 'mm-asst-members-removed').text()).toContain('赵磊');
    await runBtn(asst).trigger('click');
    await flushPromises();
    expect(h.sent('project.members')).toEqual([{ id: 'p1', add: ['XiaoLiu'], remove: ['u2'] }]);
  });

  it('纯逻辑：申请变更改成不是时间就不发建议截止日；说了人没对上要先选；成员差；没办成的事项', () => {
    const rc = { type: 'request_change', taskId: 't1', taskTitle: '整理报表', kind: 'change', target: 'time', due: '2026-12-10', suggestedDue: '2026-12-17', reason: 'x', suggestion: '', hints: [] } as any;
    expect(runSpec(rc, { ...initialForm(rc), target: 'content' })!.payload).not.toHaveProperty('suggestedDue');
    expect(runSpec(rc, initialForm(rc))!.payload).toMatchObject({ suggestedDue: '2026-12-17' });
    const ct = { ...taskCard({ assigneeId: '', deptId: 'd1' }).action, unresolved: { person: '刘洋洋' } } as any;
    expect(formProblem(ct, initialForm(ct), '2026-01-01')).toBe('请选择下发给谁');
    expect(formProblem(ct, { ...initialForm(ct), assigneeId: 'u2' }, '2026-01-01')).toBe('');
    const two = { ...taskCard({ assigneeId: '', deptId: '' }).action, unresolved: { people: ['刘洋', '赵磊'] } } as any;
    expect(formProblem(two, initialForm(two), '2026-01-01')).toBe('请选择下发给谁');
    expect(membersDiff(['a', 'b'], ['a', 'c'])).toEqual({ add: ['c'], remove: ['b'] });
    const cp = { type: 'close_project', projectId: 'p1', projectName: 'x', openItems: 0 } as any;
    expect(notDoneItems(cp, { ok: true })).toBeNull();
    expect(notDoneItems(cp, { ok: false, items: [{ kind: 'meeting', id: 'm1', title: '周会', reason: '纪要未定稿' }] })).toEqual(['周会 · 纪要未定稿']);
  });
});

describe('纯逻辑', () => {
  it('表单、还差什么、调哪个动作', () => {
    const a = taskCard().action as any;
    const f = initialForm(a)!;
    expect(formProblem(a, f, '2026-01-01')).toBe('');
    expect(formProblem(a, { ...f, deptId: '' }, '2026-01-01')).toBe('请选择责任部门');
    expect(formProblem(a, { ...f, due: '2025-01-01' }, '2026-01-01')).toBe('截止日期不能早于今天');
    expect(formProblem(a, { ...f, start: '2026-03-10', due: '2026-03-09' }, '2026-01-01')).toBe('截止日期不能早于起始日期');
    expect(runSpec(a, f)).toEqual({ channel: 'task.create', payload: { title: '吃饭', standard: '', start: TODAY, due: DUE, deptId: 'd1', assigneeId: 'XiaoLiu', ownerIds: ['u1'], projectId: '', meetingId: '' } });
    const m = { type: 'create_meeting', draft: { title: '周会', time: null, hostId: 'u1', attendeeIds: [], projectIds: [] }, names: {}, options: { projects: [], meetings: [] }, hints: [], unresolved: {} } as any;
    expect(formProblem(m, initialForm(m), '2026-01-01')).toBe('请选择会议时间');
  });
  it('拼音对人：全拼 / 首字母都认；对上不止一个不算', () => {
    const py: Record<string, string[]> = { 刘延泽: ['liu', 'yan', 'ze'], 刘洋: ['liu', 'yang'], 李娜: ['li', 'na'], 林楠: ['lin', 'nan'] };
    const people = Object.keys(py).map((name, i) => ({ id: `p${i}`, name }));
    const toPy = (n: string) => py[n] ?? [];
    expect(matchByPinyin('liuyanze', people, toPy)).toBe('p0');
    expect(matchByPinyin('Liu Yanze', people, toPy)).toBe('p0');
    expect(matchByPinyin('lyz', people, toPy)).toBe('p0');
    expect(matchByPinyin('ln', people, toPy)).toBeNull();
    expect(matchByPinyin('刘延泽', people, toPy)).toBeNull();
  });
});
