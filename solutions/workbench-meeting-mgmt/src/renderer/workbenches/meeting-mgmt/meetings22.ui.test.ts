// @vitest-environment happy-dom
/**
 * 会议智能管理 2.2.0 · 会议页（信息组织 + 智能体助手）：
 * - 会议详情三层模板：环节条是唯一的二级导航（没有页签行），原来各页签的内容都能从对应环节打开；meeting_plan 链接落到「方案」；
 * - 会议列表：选中 / 不选中时登记 mmHere；筛选、搜索、收起列表经 mmViewState 跨重新挂载保留；不带对象的导航回到列表；
 * - 智能体助手只在对应的已有操作出现时出现，只调 assist.*（不调任何改数据的动作）；一句话建会议只填表、不建会议。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmMeeting } from '../../../shared/meetingMgmt/types';

const dialogConfirm = vi.fn(async () => true);
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: dialogConfirm, prompt: vi.fn(async () => '') }) }));

import MeetingDetail from './MeetingDetail.vue';
import MeetingsTab from './MeetingsTab.vue';
import MeetingCreateDialog from './MeetingCreateDialog.vue';
import PlanPanel from './PlanPanel.vue';
import { mmBoot, mmHere, mmNav, resetMmSession } from './shared';
import { clearPeopleCache, lastMeetingId, toLocalInput, type MmMeetingDetail } from './meetingUi';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

/** 只读的动作（助手之外，界面打开时本来就会调的） */
const READ_ACTIONS = new Set(['meeting.get', 'meeting.list', 'people.list', 'project.list']);
const PEOPLE = { depts: [{ id: 'd1', name: '运营中心', leaderIds: ['u1'] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }, { id: 'u3', name: '孙浩', deptId: 'd1' }] };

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
  return {
    calls,
    names: () => calls.map((c) => c[0]),
    last: (a: string) => calls.filter((c) => c[0] === a).at(-1)?.[1],
    /** 从第 from 次调用起，除了只读动作和 assist.* 以外还调了什么 */
    writesSince: (from: number) => calls.slice(from).map((c) => c[0]).filter((n) => !READ_ACTIONS.has(n) && !n.startsWith('assist.')),
  };
}
function mountIt(component: any, props: Record<string, unknown> = {}) {
  const w = mount(component, { props, global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return w;
}
function bootAs(personId: string, name: string) {
  mmBoot.value = {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin: false, canCreateProject: false },
    org: { source: 'demo', deptCount: 1, peopleCount: 3 },
    settings: { adminIds: ['admin'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  lastMeetingId.value = '';
  resetMmSession();
  clearPeopleCache();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '客户沟通会', time: Date.now(), source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2', 'u3'],
    createdBy: 'u1', createdAt: 0, status: 'pending_review', files: [{ id: 'f', name: 'a.m4a', kind: 'audio', size: 1, path: '/x', uploadedAt: 0 }],
    speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }],
    segments: [
      { id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会，先过进度' },
      { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '接口文档我周五前给' },
      { id: 'c', start: 9, end: 12, speakerLabel: 'S1', text: '好，预算按 30 万' },
    ],
    topics: [], decisions: [{ id: 'x1', text: '赵磊周五前给接口文档', segmentIds: ['b'] }], summaryLines: [],
    confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }], taskIds: [],
    process: { stage: 'done', progress: 100, finishedAt: 1, log: [{ at: 1, text: '转写完成' }] },
    ...over,
  } as MmMeeting;
}
function detailOf(m: MmMeeting, my: Partial<MmMeetingDetail['my']> = {}, extra: Partial<MmMeetingDetail> = {}): MmMeetingDetail {
  return {
    meeting: m, projectName: '数字化工厂一期', projectStatus: 'active', projects: [{ id: 'p1', name: '数字化工厂一期', status: 'active' }],
    names: { u1: { name: '李娜', deptName: '运营中心' }, u2: { name: '赵磊', deptName: '运营中心' }, u3: { name: '孙浩', deptName: '运营中心' } },
    my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [], ...my },
    confirm: { done: m.confirmations.filter((c) => c.status === 'confirmed').length, total: m.confirmations.length }, tasks: [], ...extra,
  };
}
const PLAN = { items: [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' }], summary: '概述', generatedAt: 1, ownerIds: ['u1'] };
const TASK = { id: 't1', title: '给接口文档', deptName: '运营中心', assigneeName: '赵磊', due: '2026-12-12', status: 'not_started', percent: 20, overdue: false, overdueDays: 0 };

describe('会议详情：环节条是唯一的二级导航', () => {
  it('没有页签行；每个 role=tab 都是环节条上的环节；还没到的环节不能点', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }] }), { isHost: true, myLabels: ['S1'] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('.mm-dt__tabs').exists()).toBe(false);
    // 除了发言列表自己的「我的 / 全部」切换，页面上的 tab 全在吸顶头的环节条里，每个对应一个环节
    const inContent = (el: Element) => !!el.closest('[data-test="mm-minutes"]');
    const tabs = w.findAll('[role="tab"]').filter((t) => !inContent(t.element));
    // 2.6.0：上传和处理合成一格，发言确认时能点的是「上传处理」「发言确认」两格
    expect(tabs.length).toBe(2);
    expect(w.findAll('[data-test="mm-meeting-steps"] .mm-stages [role="tab"]').length).toBe(tabs.length);
    for (const t of tabs) expect(t.attributes('data-stage')).toBeTruthy();
    expect(w.findAll('[role="tablist"]').filter((t) => !inContent(t.element)).length).toBe(1);
    // 打开落在当前环节「发言确认」
    expect(w.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('confirm');
    // 2.4.1：内容上方不再有「发言确认 每位发言人确认自己说的话。」这一行环节说明
    expect(w.find('[data-test="mm-stage-lead"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-stage-content"]').text()).not.toContain('每位发言人确认自己说的话');
    // 终审 / 定稿 / 方案 / 已派发还没到：没有按钮
    for (const k of ['review', 'plan', 'dispatched']) {
      const step = w.find(`[data-test="mm-step-${k}"]`);
      expect(step.find('button').exists()).toBe(false);
      expect(step.find('[aria-disabled="true"]').exists()).toBe(true);
    }
    // 环节外面包了说明（悬停看这一步做什么）
    expect(w.find('[data-test="mm-step-review"] [data-test="mm-term-step:review"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-term-meeting:pending_confirm"] [data-test="mm-meeting-status"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-term-role:host"]').text()).toContain('主持人 李娜');
  });

  it('原来各页签的内容都能从环节打开：纪要 / 发言确认 / 文件 / 处理记录 / 方案 / 关联任务', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ status: 'dispatched', plan: PLAN as any, taskIds: ['t1'], finalizedAt: 1, finalizedBy: 'u1' });
    setup({ 'meeting.get': () => detailOf(m, { isHost: true, isPlanOwner: true, myLabels: ['S1'] }, { tasks: [TASK as any] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    // 已派发 = 原「关联任务」，打开就在这
    expect(w.find('[data-test="mm-dtab-tasks"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-meeting-tasks"]').exists()).toBe(true);
    // 2.6.0（「这个也改成按部门的表格的样式」）：和方案的任务清单一样，部门标签 + 一张表
    expect(w.find('[data-test="mm-meeting-tasks"] table').exists()).toBe(true);
    expect(w.find('[data-test="mm-meeting-task-depts"] [data-test="mm-meeting-task-dept-all"]').text()).toContain('全部');
    const row = w.find('[data-test="mm-meeting-task-row-t1"]');
    expect(row.findAll('td').length).toBe(7);
    // 关联任务用统一的对象链接，点了经 openLink 去任务
    await w.find('[data-test="mm-meeting-task-t1"]').trigger('click');
    expect(mmNav.value.tab).toBe('tasks');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 't1' });
    // 纪要（原「纪要内容」）：在定稿环节，沿用 mm-dtab-minutes
    await w.find('[data-test="mm-dtab-minutes"]').trigger('click');
    expect(w.find('[data-test="mm-dtab-minutes"]').attributes('data-stage')).toBe('review');
    expect(w.find('[data-test="mm-minutes"]').attributes('data-view')).toBe('topics');
    expect(w.find('[data-test="mm-decisions"]').exists()).toBe(true);
    // 发言确认
    await w.find('[data-test="mm-dtab-confirm"]').trigger('click');
    expect(w.find('[data-test="mm-confirm-table"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-minutes"]').attributes('data-view')).toBe('speeches');
    // 上传 = 原「文件与处理记录」的文件部分
    await w.find('[data-test="mm-dtab-files"]').trigger('click');
    expect(w.find('[data-test="mm-file-export-f"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-files-export-audio"]').exists()).toBe(true);
    // 处理记录（2.4.1）：在头部会议信息行里，默认收起，点开是下拉面板
    expect(w.find('[data-test="mm-meeting-meta"] [data-test="mm-process-log-toggle"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-stage-content"] [data-test="mm-process-log"]').exists()).toBe(false);
    expect(w.find('.mm-log').exists()).toBe(false);
    await w.find('[data-test="mm-process-log-toggle"]').trigger('click');
    expect(w.find('[data-test="mm-process-log-panel"] .mm-log').text()).toContain('转写完成');
    expect(w.find('[data-test="mm-process-log-toggle"]').attributes('aria-expanded')).toBe('true');
    // 点面板里面不收起；点外面、按 Esc 收起
    await w.find('[data-test="mm-process-log-panel"]').trigger('pointerdown');
    expect(w.find('[data-test="mm-process-log-panel"]').exists()).toBe(true);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-process-log-panel"]').exists()).toBe(false);
    await w.find('[data-test="mm-process-log-toggle"]').trigger('click');
    expect(w.find('[data-test="mm-process-log-toggle"]').attributes('aria-controls')).toBe(w.find('[data-test="mm-process-log-panel"]').attributes('id'));
    // 上传区「查看日志」本身就是打开面板的：点它不先收起（审查后补的，不然一收一开闪一下）
    const trig = document.createElement('button');
    trig.setAttribute('data-mm-log-trigger', '');
    document.body.appendChild(trig);
    trig.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushPromises();
    expect(w.find('[data-test="mm-process-log-panel"]').exists()).toBe(true);
    trig.remove();
    // 输入法还在组字时按的 Esc 不收；别处已经处理过的 Esc 也不收
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }));
    const handled = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    handled.preventDefault();
    document.dispatchEvent(handled);
    await flushPromises();
    expect(w.find('[data-test="mm-process-log-panel"]').exists()).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(w.find('[data-test="mm-process-log-panel"]').exists()).toBe(false);
    // 2.6.0：终审和定稿合成「终审定稿」一格，纪要就在这一格（没有单独的「终审记录」和「定稿」）
    expect(w.find('[data-test="mm-dtab-review"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-review-record"]').exists()).toBe(false);
    // 方案
    await w.find('[data-test="mm-dtab-plan"]').trigger('click');
    await flushPromises();
    expect(w.findComponent(PlanPanel).exists()).toBe(true);
    // 关联的项目（2.4.2）：会议信息里的「项目」字段；主持人点值下拉，已关联的项右边能打开项目
    expect(w.find('[data-test="mm-meeting-meta"] [data-test="mm-meeting-projects"]').text()).toContain('数字化工厂一期');
    await w.find('[data-test="mm-meeting-projects-field-value"]').trigger('click');
    await flushPromises();
    const open = document.body.querySelector('[data-test="mm-meeting-projects-field-open-p1"]') as HTMLElement;
    open.click();
    await flushPromises();
    expect(mmNav.value.link).toEqual({ kind: 'project', id: 'p1' });
  });

  it('上传处理环节：纪要往后走了就只留处理结果的记录 + 去看纪要；2.4.2 起没有「用当前模型重新转写」', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'pending_review' }), { isHost: true, myLabels: ['S1'] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-dtab-minutes"]').attributes('data-stage')).toBe('review');
    await w.find('[data-test="mm-dtab-files"]').trigger('click');
    expect(w.find('[data-test="mm-reprocess"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-stage-content"]').text()).not.toContain('重新转写');
    // 纪要已经在「终审定稿」：上传处理环节只留记录（+ 上传的文件）+ 去看纪要
    expect(w.find('[data-test="mm-minutes"]').exists()).toBe(false);
    await w.find('[data-test="mm-process-goto-minutes"]').trigger('click');
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('review');
  });

  it('通知带着老页签名 / 段落打开：files → 上传、tasks → 已派发、段落 → 发言确认并高亮', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting(), { isHost: true, myLabels: ['S1'] }) });
    const w1 = mountIt(MeetingDetail, { meetingId: 'm1', focus: { tab: 'files', seq: 1 } });
    await flushPromises();
    expect(w1.find('[data-test="mm-dtab-files"]').classes()).toContain('on');
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1', focus: { anchor: 'b', seq: 2 } });
    await flushPromises();
    expect(w2.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    expect(w2.find('[data-test="mm-seg-b"]').classes()).toContain('hl');
    // 换环节：上一处的高亮不带过去
    await w2.find('[data-test="mm-dtab-minutes"]').trigger('click');
    expect(w2.find('.hl').exists()).toBe(false);
  });

  it('2.6.0 已派发：按部门标签筛任务，行号按全部的顺序；点行打开任务；换会议回到「全部」', async () => {
    bootAs('u1', '李娜');
    const tk = (id: string, deptId: string, deptName: string, extra: Record<string, unknown> = {}) => ({ ...(TASK as any), id, title: `任务${id}`, deptId, deptName, ...extra });
    const tasks = [tk('a', 'd1', '研发部'), tk('b', 'd2', '销售部', { overdue: true, overdueDays: 3 }), tk('c', 'd1', '研发部')];
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'dispatched', plan: PLAN as any, taskIds: ['a', 'b', 'c'], finalizedAt: 1 }), { isHost: true }, { tasks }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const tabs = w.findAll('[data-test="mm-meeting-task-depts"] [role="tab"]').map((x) => x.text().replace(/\s+/g, ''));
    expect(tabs).toEqual(['全部3', '研发部2', '销售部1']);
    await w.find('[data-test="mm-meeting-task-dept-d2"]').trigger('click');
    expect(w.findAll('[data-test^="mm-meeting-task-row-"]').map((x) => x.attributes('data-test'))).toEqual(['mm-meeting-task-row-b']);
    const b = w.find('[data-test="mm-meeting-task-row-b"]');
    expect(b.find('td').text()).toBe('2');
    expect(b.text()).toContain('逾期 3 天');
    await b.trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'task', id: 'b' });
    await w.setProps({ meetingId: 'm2' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-task-dept-all"]').classes()).toContain('on');
  });

  it('自己审核通过后还在「终审定稿」这一格（2.6.0 终审和定稿合成一格）；别处的刷新不把人拽走', async () => {
    bootAs('u1', '李娜');
    let cur = meeting();
    const h = setup({
      'meeting.get': () => detailOf(cur, { isHost: true, myLabels: ['S1'] }),
      'meeting.review.approve': () => { cur = meeting({ status: 'finalized', finalizedAt: 1, finalizedBy: 'u1' }); return { ok: true }; },
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-stage="review"][role="tab"]').classes()).toContain('on');
    await w.find('[data-test="mm-action-approve"]').trigger('click');
    await flushPromises();
    expect(h.names()).toContain('meeting.review.approve');
    expect(w.find('[data-stage="review"][role="tab"]').classes()).toContain('on');
    expect(w.find('[data-stage="review"][role="tab"]').text()).toContain('终审定稿');
    expect(w.find('[data-test="mm-minutes"]').exists()).toBe(true);
    expect(w.find('[data-stage="final"]').exists()).toBe(false);
    // 看着「上传」时别处改了会议：刷新后还停在「上传」
    await w.find('[data-test="mm-dtab-files"]').trigger('click');
    cur = meeting({ status: 'ended', finalizedAt: 1 });
    await (w.vm as any).refresh();
    await flushPromises();
    expect(w.find('[data-test="mm-dtab-files"]').classes()).toContain('on');
  });
});

describe('会议列表：链接、mmHere、mmViewState', () => {
  const cards = [
    { id: 'm1', title: '客户沟通会', projectName: '数字化工厂一期', time: 0, status: 'plan_confirm', needsMe: true },
    { id: 'm2', title: '华东扩产专题会', projectName: '华东', time: 0, status: 'processing', needsMe: false },
  ];
  function listHandlers(): Handlers {
    return {
      'meeting.list': (p: any) => {
        const hit = cards.filter((c) => !p.q || c.title.includes(p.q) || c.projectName.includes(p.q));
        return p.filter === 'todo' ? hit.filter((c) => c.needsMe) : p.filter === 'processing' ? hit.filter((c) => c.status === 'processing') : p.filter === 'final' ? [] : hit;
      },
      'meeting.get': (p: any) => detailOf(meeting({ id: p.id, status: p.id === 'm1' ? 'plan_confirm' : 'pending_review', plan: PLAN as any }), { isPlanOwner: true, isHost: true }),
    };
  }

  it('meeting_plan 链接落到「方案」环节', async () => {
    bootAs('u1', '李娜');
    setup(listHandlers());
    mmNav.value = { tab: 'meetings', link: { kind: 'meeting_plan', id: 'm1' }, seq: 5 };
    const w = mountIt(MeetingsTab);
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-m1"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-dtab-plan"]').classes()).toContain('on');
    expect(w.findComponent(PlanPanel).exists()).toBe(true);
  });

  it('选中 / 换会议登记 mmHere；不带对象的导航选中列表里排第一的（2.4.2「默认选择第一个」）；带对象的导航选中它', async () => {
    bootAs('u1', '李娜');
    setup(listHandlers());
    const w = mountIt(MeetingsTab);
    await flushPromises();
    // 进来时选中的是左边排第一的那场（正在处理的单独一组放最上面：m2）
    const firstId = () => w.findAll('.mm-mcard')[0]!.attributes('data-test')!.replace('mm-meeting-', '');
    expect(firstId()).toBe('m2');
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm2' });
    await w.find('[data-test="mm-meeting-m1"]').trigger('click');
    await flushPromises();
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm1' });
    // 点顶部「会议」页签（不带对象）：选中列表里排第一的，右边不空着
    mmNav.value = { tab: 'meetings', seq: mmNav.value.seq + 1 };
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-placeholder"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-m2"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-meeting-m1"]').classes()).not.toContain('on');
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm2' });
    // 换成按「会议时间」排：再点「会议」页签，选中的是新顺序里排第一的
    await w.find('[data-test="mm-meeting-sort-time"]').trigger('click');
    await flushPromises();
    mmNav.value = { tab: 'meetings', seq: mmNav.value.seq + 1 };
    await flushPromises();
    expect(w.find(`[data-test="mm-meeting-${firstId()}"]`).classes()).toContain('on');
    expect(w.find('[data-test="mm-meeting-detail"]').exists()).toBe(true);
    mmNav.value = { tab: 'meetings', link: { kind: 'meeting', id: 'm2' }, seq: mmNav.value.seq + 1 };
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-m2"]').classes()).toContain('on');
    expect(mmHere.value).toEqual({ kind: 'meeting', id: 'm2' });
  });

  it('筛选、搜索、收起列表经 mmViewState 跨重新挂载保留；「返回」带回来不清筛选，别处点进来清', async () => {
    bootAs('u1', '李娜');
    const h = setup(listHandlers());
    const w = mountIt(MeetingsTab);
    await flushPromises();
    await w.find('[data-test="mm-meeting-filter-processing"]').trigger('click');
    await w.find('[data-test="mm-meeting-search"]').setValue('华东');
    await w.find('[data-test="mm-meeting-m2"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-meeting-list-collapse"]').trigger('click');
    expect(w.find('[data-test="mm-meeting-list-expand"]').exists()).toBe(true);
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);

    const w2 = mountIt(MeetingsTab);
    await flushPromises();
    expect(w2.find('[data-test="mm-meeting-filter-processing"]').attributes('aria-pressed')).toBe('true');
    expect((w2.find('[data-test="mm-meeting-search"]').element as HTMLInputElement).value).toBe('华东');
    expect(h.calls.filter((c) => c[0] === 'meeting.list').at(-1)?.[1]).toMatchObject({ q: '华东' });
    // 打开着会议时列表还收着；点窄栏展开（不再记成收起）
    expect(w2.find('[data-test="mm-meeting-list-expand"]').exists()).toBe(true);
    await w2.find('[data-test="mm-meeting-list-expand"]').trigger('click');
    expect(w2.find('[data-test="mm-meeting-list-expand"]').exists()).toBe(false);

    // 「返回」带回 m1（不在当前筛选里）：筛选原样
    mmNav.value = { tab: 'meetings', link: { kind: 'meeting', id: 'm1' }, seq: mmNav.value.seq + 1, back: true };
    await flushPromises();
    expect(w2.find('[data-test="mm-meeting-filter-processing"]').attributes('aria-pressed')).toBe('true');
    // 别处点进来（不是返回）：清掉筛选让它露出来
    mmNav.value = { tab: 'meetings', link: { kind: 'meeting', id: 'm1' }, seq: mmNav.value.seq + 1 };
    await flushPromises();
    expect(w2.find('[data-test="mm-meeting-filter-all"]').attributes('aria-pressed')).toBe('true');
    expect((w2.find('[data-test="mm-meeting-search"]').element as HTMLInputElement).value).toBe('');
  });

  it('空状态各只有一个按钮：没有会议 →「建一场会议」；筛掉了 →「清除筛选」', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.list': () => [], 'project.list': () => [] });
    const w = mountIt(MeetingsTab);
    await flushPromises();
    const empty = w.find('[data-test="mm-meeting-empty"]');
    expect(empty.exists()).toBe(true);
    expect(empty.findAll('button').length).toBe(1);
    await empty.find('[data-test="mm-meeting-empty-create"]').trigger('click');
    expect(document.body.querySelector('[data-test="mm-create-dialog"]')).not.toBeNull();
    w.unmount();
    wrappers = wrappers.filter((x) => x !== w);
    resetMmSession();

    setup(listHandlers());
    const w2 = mountIt(MeetingsTab);
    await flushPromises();
    await w2.find('[data-test="mm-meeting-filter-final"]').trigger('click');
    const fe = w2.find('[data-test="mm-meeting-filtered-empty"]');
    expect(fe.findAll('button').length).toBe(1);
    await fe.find('[data-test="mm-meeting-clear-filters"]').trigger('click');
    expect(w2.find('[data-test="mm-meeting-filter-all"]').attributes('aria-pressed')).toBe('true');
    expect(w2.find('[data-test="mm-meeting-m1"]').exists()).toBe(true);
  });

  it('列表排序：默认按「最近更新」排，刚编辑完且不再需要我处理的会议依然排第一；可切换「待处理」与「会议时间」', async () => {
    bootAs('u1', '李娜');
    let list = [
      { id: 'm_new', title: '今天新会', projectName: 'A', time: 3000, updatedAt: 3000, status: 'pending_assign', needsMe: true },
      { id: 'm_old', title: '上周老会', projectName: 'B', time: 1000, updatedAt: 1000, status: 'pending_review', needsMe: true },
    ];
    setup({
      'meeting.list': () => list,
      'meeting.get': (p: any) => detailOf(meeting({ id: p.id }), { isHost: true }),
    });
    const w = mountIt(MeetingsTab);
    await flushPromises();
    const order = () => w.findAll('.mm-mcard').map((c) => c.attributes('data-test'));
    expect(order()).toEqual(['mm-meeting-m_new', 'mm-meeting-m_old']);
    // 选中并编辑老会，编辑完成后它不再需要我处理（needsMe=false），在「最近更新」下仍排第一
    await w.find('[data-test="mm-meeting-m_old"]').trigger('click');
    await flushPromises();
    list = [
      { id: 'm_new', title: '今天新会', projectName: 'A', time: 3000, updatedAt: 3000, status: 'pending_assign', needsMe: true },
      { id: 'm_old', title: '上周老会', projectName: 'B', time: 1000, updatedAt: 9000, status: 'dispatched', needsMe: false },
    ];
    w.findComponent(MeetingDetail).vm.$emit('changed');
    await flushPromises();
    expect(order()).toEqual(['mm-meeting-m_old', 'mm-meeting-m_new']);
    expect(w.find('[data-test="mm-meeting-m_old"]').text()).toContain('刚编辑');
    // 切到「待处理」分组：需要我处理的排在前面；切到「会议时间」：按开会时间倒序
    await w.find('[data-test="mm-meeting-sort-todo"]').trigger('click');
    expect(order()).toEqual(['mm-meeting-m_new', 'mm-meeting-m_old']);
    await w.find('[data-test="mm-meeting-sort-time"]').trigger('click');
    expect(order()).toEqual(['mm-meeting-m_new', 'mm-meeting-m_old']);
  });
});

describe('智能体助手：出现条件和对应的已有操作一致，只调 assist.*', () => {
  it('「AI 帮我过一遍我的发言」：只给还没确认、有本人发言的发言人（和「确认我的发言」同时出现）；点引用定位到那一段', async () => {
    bootAs('u2', '赵磊');
    const m = meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }] });
    const brief = {
      points: [{ text: '接口文档周五前给', citations: [{ segmentId: 'b', quote: '接口文档我周五前给', start: 4, speakerName: '赵磊' }] }],
      assigned: [{ text: '给接口文档', citations: [{ segmentId: 'b', quote: '我周五前给' }] }],
      suspicious: [{ segmentId: 'c', reason: '数字可能听错' }],
    };
    const h = setup({ 'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'] }), 'assist.meeting.brief': () => brief });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-action-confirm"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-assist-brief"]').exists()).toBe(false);
    const from = h.calls.length;
    // 2.5.1（用户截图「移动」）：入口在「我的发言 / 全部发言」那一行的右侧、和「⋯」一行，不单独占一行
    const bar = w.find('[data-test="mm-minutes"] .mm-min__bar');
    expect(bar.find('[data-test="mm-minutes-mine"]').exists()).toBe(true);
    expect(bar.find('[data-test="mm-assist-brief-run"]').exists()).toBe(true);
    await w.find('[data-test="mm-assist-brief-run"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-brief-run"]').exists()).toBe(false);
    expect(h.last('assist.meeting.brief')).toEqual({ id: 'm1' });
    const card = w.find('[data-test="mm-assist-brief"]');
    expect(card.text()).toContain('我说的要点');
    expect(card.text()).toContain('交给我的事');
    expect(card.text()).toContain('建议重点核对');
    expect(card.text()).toContain('数字可能听错');
    // 核对项是别人的段：切到全部发言并高亮
    await card.find('[data-test="mm-assist-brief-check-c"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-seg-c"]').classes()).toContain('hl');
    await card.findAll('[data-test="mm-cite-b"]')[0]!.trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-seg-b"]').classes()).toContain('hl');
    expect(w.find('[data-test="mm-seg-c"]').classes()).not.toContain('hl');
    await card.find('[data-test="mm-assist-brief-regen"]').trigger('click');
    await flushPromises();
    expect(h.writesSince(from)).toEqual([]);
    // 关掉卡片：按钮回到那一行
    await w.find('[data-test="mm-assist-brief-close"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-assist-brief"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-minutes"] .mm-min__bar [data-test="mm-assist-brief-run"]').exists()).toBe(true);

    // 已确认 / 没有本人发言 / 项目只读：和「确认我的发言」一起不出现
    const cases: Array<[MmMeetingDetail, boolean]> = [
      [detailOf(meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u2', status: 'confirmed' }] }), { isSpeaker: true, myLabels: ['S2'] }), false],
      [detailOf(meeting({ status: 'pending_confirm', segments: [meeting().segments[0]!], confirmations: [{ personId: 'u2', status: 'pending' }] }), { isSpeaker: true, myLabels: ['S2'] }), true],
      [detailOf(m, { isSpeaker: true, myLabels: ['S2'] }, { projectStatus: 'closing' as any }), false],
    ];
    for (const [dt, confirmShown] of cases) {
      setup({ 'meeting.get': () => dt });
      const x = mountIt(MeetingDetail, { meetingId: 'm1' });
      await flushPromises();
      await x.find('[data-test="mm-dtab-confirm"]').trigger('click');
      expect(x.find('[data-test="mm-action-confirm"]').exists()).toBe(confirmShown);
      expect(x.find('[data-test="mm-assist-brief-run"]').exists()).toBe(false);
    }
  });

  // 「问纪要」两条用例 2.5.0 起挪到 assistant25.ui.test.ts（问会议收进了右侧会议助手）

  it('2.4.1：终审不放提示条、环节说明和「终审前检查」，只有纪要 + 底部「审核通过」；已派发不放提示条也没有底部操作条；别的环节提示条照旧', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'meeting.get': () => detailOf(meeting(), { isHost: true, myLabels: ['S1'] }), 'assist.meeting.precheck': () => ({ items: [] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('review');
    expect(w.find('[data-test="mm-action-approve"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-stage-lead"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-assist-precheck-run"]').exists()).toBe(false);
    expect(w.text()).not.toContain('终审前检查');
    expect(w.text()).not.toContain('等你终审');
    expect(w.find('[data-test="mm-minutes-box"]').exists()).toBe(true);
    expect(h.names()).not.toContain('assist.meeting.precheck');

    // 不是主持人 / 项目只读：终审这一步同样没有提示条
    for (const dt of [detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'] }), detailOf(meeting(), { isHost: true }, { projectStatus: 'archived' as any })]) {
      setup({ 'meeting.get': () => dt });
      const x = mountIt(MeetingDetail, { meetingId: 'm1' });
      await flushPromises();
      expect(x.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
      expect(x.find('[data-test="mm-assist-precheck-run"]').exists()).toBe(false);
    }
    // 已派发：不放「已派发 N 项任务」提示条；看别的环节时底部也没有「查看关联任务」（整条操作条都没有）
    const sent = meeting({ status: 'dispatched', finalizedAt: 1, taskDecision: 'generate', plan: PLAN as any, taskIds: ['t1'], confirmations: [{ personId: 'u1', status: 'confirmed', confirmedAt: 1 }] });
    setup({ 'meeting.get': () => detailOf(sent, { isHost: true, myLabels: ['S1'] }, { tasks: [TASK as any] }) });
    const z = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(z.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(z.find('[data-test="mm-meeting-dock"]').exists()).toBe(false);
    await z.find('[data-test="mm-dtab-confirm"]').trigger('click');
    expect(z.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('confirm');
    expect(z.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(z.find('[data-test="mm-meeting-dock"]').exists()).toBe(false);
    expect(z.text()).not.toContain('查看关联任务');
    expect(z.find('[data-test="mm-stage-lead"]').exists()).toBe(false);
    // 环节条上点「已派发」照样看关联任务
    await z.find('[data-test="mm-dtab-tasks"]').trigger('click');
    expect(z.find('[data-test="mm-meeting-tasks"]').exists()).toBe(true);
    // 别的环节照旧有提示条（只去掉终审、已派发这两步的）
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'finalized', finalizedAt: 1 }), { isHost: true }) });
    const y = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(y.find('[data-test="mm-meeting-banner"]').text()).toContain('纪要已定稿');
    expect(y.find('[data-test="mm-action-generate"]').exists()).toBe(true);
    expect(y.find('[data-test="mm-stage-lead"]').exists()).toBe(false);
  });
});

describe('新建会议 · 一句话建会议', () => {
  it('「AI 帮我填」只把草稿填进表单，不调 meeting.create；提示、上次没办完的任务只读展示；点「创建会议」才建', async () => {
    bootAs('u1', '李娜');
    const at = new Date(2026, 11, 20, 15, 0).getTime();
    const h = setup({
      'project.list': () => [{ id: 'p1', name: '数字化工厂一期', status: 'active' }, { id: 'p2', name: '华东', status: 'active' }],
      'assist.meeting.draft': () => ({
        title: '接口联调对齐会', time: at, hostId: 'u2', attendeeIds: ['u2', 'u3'], projectIds: ['p1', 'p9'],
        carryOver: [{ taskId: 't1', title: '给接口文档', assigneeName: '赵磊', status: 'in_progress' }],
        hints: ['「小王」在组织里没找到，没有加进参会人'],
      }),
      'meeting.create': () => ({ id: 'new1' }),
    });
    const w = mountIt(MeetingCreateDialog);
    await flushPromises();
    const root = () => document.body;
    const input = root().querySelector('[data-test="mm-assist-meeting-draft-input"]') as HTMLInputElement;
    input.value = '周日下午三点和赵磊、孙浩对接口，赵磊主持';
    input.dispatchEvent(new Event('input'));
    await flushPromises();
    (root().querySelector('[data-test="mm-assist-meeting-draft-run"]') as HTMLElement).click();
    await flushPromises();
    expect(h.last('assist.meeting.draft')).toEqual({ text: '周日下午三点和赵磊、孙浩对接口，赵磊主持' });
    expect(h.names()).not.toContain('meeting.create');
    expect((root().querySelector('[data-test="mm-create-title"]') as HTMLInputElement).value).toBe('接口联调对齐会');
    expect((root().querySelector('[data-test="mm-create-clock"]') as HTMLInputElement).value).toBe('15:00');
    // 2.3.0：关联项目 / 参会人是搜索选择框，选中的显示成标签（p9 不在可选项目里，不带）
    expect(root().querySelector('[data-test="mm-create-projects-chip-p1"]')).not.toBeNull();
    expect(root().querySelector('[data-test="mm-create-projects-chip-p2"]')).toBeNull();
    expect(root().querySelector('[data-test="mm-create-projects-chip-p9"]')).toBeNull();
    expect(root().querySelector('[data-test="mm-create-attendees-chip-u3"]')).not.toBeNull();
    expect(root().querySelector('[data-test="mm-assist-meeting-draft-hints"]')!.textContent).toContain('小王');
    expect(root().querySelector('[data-test="mm-assist-meeting-draft-carry-t1"]')!.textContent).toContain('给接口文档');
    expect(root().querySelector('[data-test="mm-assist-meeting-draft"]')!.textContent).toContain('这些项目上次会议还没办完的任务');
    expect(h.writesSince(0)).toEqual([]);
    // 用户自己点「创建会议」才建，按填好的表单
    (root().querySelector('[data-test="mm-create-submit"]') as HTMLElement).click();
    await flushPromises();
    expect(h.last('meeting.create')).toMatchObject({ title: '接口联调对齐会', time: new Date(toLocalInput(at)).getTime(), hostId: 'u2', projectIds: ['p1'] });
    expect([...h.last('meeting.create').attendeeIds].sort()).toEqual(['u2', 'u3']);
    expect(w.emitted('created')?.[0]).toEqual(['new1']);
  });

  it('时间说不清（null）不动原来的时间；AI 出错显示原因、表单不变', async () => {
    bootAs('u1', '李娜');
    let fail = false;
    setup({
      'project.list': () => [],
      'assist.meeting.draft': () => {
        if (fail) throw new Error('AI 暂时不可用');
        return { title: '周会', time: null, hostId: '', attendeeIds: [], projectIds: [], carryOver: [], hints: [] };
      },
    });
    mountIt(MeetingCreateDialog);
    await flushPromises();
    const clock = () => (document.body.querySelector('[data-test="mm-create-clock"]') as HTMLInputElement).value;
    const before = clock();
    const input = document.body.querySelector('[data-test="mm-assist-meeting-draft-input"]') as HTMLInputElement;
    input.value = '开个周会';
    input.dispatchEvent(new Event('input'));
    await flushPromises();
    (document.body.querySelector('[data-test="mm-assist-meeting-draft-run"]') as HTMLElement).click();
    await flushPromises();
    expect((document.body.querySelector('[data-test="mm-create-title"]') as HTMLInputElement).value).toBe('周会');
    expect(clock()).toBe(before);
    fail = true;
    (document.body.querySelector('[data-test="mm-assist-meeting-draft-regen"]') as HTMLElement).click();
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-assist-meeting-draft-error"]')?.textContent).toContain('AI 暂时不可用');
    expect((document.body.querySelector('[data-test="mm-create-title"]') as HTMLInputElement).value).toBe('周会');
  });
});
