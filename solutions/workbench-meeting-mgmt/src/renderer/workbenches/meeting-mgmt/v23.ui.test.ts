// @vitest-environment happy-dom
/**
 * 会议智能管理 2.3.0 界面（用户 2026-12-09 的 #9–#27）：
 * - 纯逻辑：「改纪要 / 提问」自动判断（中英阿马越）、首页待办「新到的排前面」、会议列表「处理中」永远单独一组放最上面、任务动态时间线；
 * - OptionSelect：按名称模糊搜索、键盘选、清除、多选标签；
 * - SupportEditor（AI分析建议）：有内容先看排好版的预览、点「编辑」才是文本框，外面换了内容回到预览；
 * - 纪要助手：主持人一句话改纪要 → 左边预览 → 应用（meeting.minutes.save 带 summaryLines / topics）/ 放弃；不是主持人没有「改纪要」；
 * - 会议列表：处理中的会议在最上面一组、带进度条，收到处理进度事件就跟着走。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmMeeting, MmTodo } from '../../../shared/meetingMgmt/types';

vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => '') }) }));

import OptionSelect from './OptionSelect.vue';
import SupportEditor from './SupportEditor.vue';
import MinutesAsk from './MinutesAsk.vue';
import MeetingsTab from './MeetingsTab.vue';
import { mmBoot, mmNav, resetMmSession } from './shared';
import { clearPeopleCache, groupMeetingCards, groupTodosByUrgency, lastMeetingId, type MmMeetingCard, type MmMeetingDetail } from './meetingUi';
import { looksLikeMinutesRevise, taskTimeline } from './pagesLogic';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
let listeners: Array<(ev: any) => void> = [];
function setup(handlers: Handlers) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action];
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  listeners = [];
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: (cb: (ev: any) => void) => { listeners.push(cb); return () => { listeners = listeners.filter((x) => x !== cb); }; } } } };
  return { calls, sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]), emitEvent: (ev: any) => listeners.forEach((cb) => cb(ev)) };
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
    settings: { adminIds: [], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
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

// ─────────────────────────────────────────────────────────────
describe('纯逻辑', () => {
  it('纪要助手「提问 / 改纪要」自动判断：提要求（哪怕带问号）→ 改纪要；问事 → 提问（中英阿马越）', () => {
    const rows: Array<[string, boolean]> = [
      ['把议题二改成「预算」', true], ['能把议题1和2合并吗？', true], ['帮我把摘要缩短一点', true], ['摘要写短一点', true], ['删掉第三个议题', true],
      ['谁负责接口文档？', false], ['会上定了什么', false], ['预算多少', false], ['这个议题标题是什么？', false], ['好', false],
      ['Merge topics 1 and 2', true], ['Can you rename topic 2 to Budget?', true], ['Who owns the API doc?', false], ['What was decided?', false],
      ['Gabungkan topik 1 dan 2', true], ['Siapa yang bertanggungjawab?', false],
      ['Gộp chủ đề 1 và 2', true], ['Ai phụ trách tài liệu?', false],
      ['ادمج الموضوعين 1 و 2', true], ['من المسؤول عن الوثيقة؟', false],
    ];
    expect(rows.filter(([t, want]) => looksLikeMinutesRevise(t) !== want)).toEqual([]);
  });

  it('首页待办：24 小时内新到的排在本类最前（新的在前），其余等得久的在前；不折叠', () => {
    const NOW = new Date(2026, 11, 10, 12).getTime();
    const H = 3600_000;
    const t = (id: string, at: number, urgency: MmTodo['urgency'] = 'week') => ({ id, at, urgency, type: 'confirm_speech', title: id, link: { kind: 'meeting', id }, group: 'meeting' }) as unknown as MmTodo;
    const groups = groupTodosByUrgency([t('old', NOW - 100 * H), t('new1', NOW - 3 * H), t('older', NOW - 200 * H), t('new2', NOW - H), t('u', NOW - 50 * H, 'urgent')], NOW);
    expect(groups.map((g) => g.key)).toEqual(['urgent', 'week']);
    expect(groups[1]!.items.map((x) => x.id)).toEqual(['new2', 'new1', 'older', 'old']);
  });

  it('会议列表：不管按什么排序，处理中的都单独一组放最上面；「待处理」分 需要我处理 / 进行中 / 已定稿', () => {
    const c = (id: string, status: string, over: Partial<MmMeetingCard> = {}) => ({ id, title: id, projectName: '', time: 0, status, needsMe: false, ...over }) as MmMeetingCard;
    const cards = [c('done', 'finalized', { time: 5 }), c('up', 'processing', { time: 1 }), c('mine', 'pending_confirm', { needsMe: true, time: 3 }), c('flow', 'pending_review', { time: 4 })];
    const act = (x: MmMeetingCard) => ({ done: 50, up: 10, mine: 30, flow: 40 } as Record<string, number>)[x.id]!;
    const recent = groupMeetingCards(cards, { sort: 'recent', activityOf: act });
    expect(recent.map((g) => [g.key, g.title, g.items.map((x) => x.id)])).toEqual([['processing', '处理中', ['up']], ['rest', '其余会议', ['done', 'flow', 'mine']]]);
    const time = groupMeetingCards(cards, { sort: 'time', activityOf: act });
    expect(time[0]!.items.map((x) => x.id)).toEqual(['up']);
    expect(time[1]!.items.map((x) => x.id)).toEqual(['done', 'flow', 'mine']);
    const todo = groupMeetingCards(cards, { sort: 'todo', activityOf: act });
    expect(todo.map((g) => [g.key, g.items.map((x) => x.id)])).toEqual([['processing', ['up']], ['mine', ['mine']], ['flow', ['flow']], ['final', ['done']]]);
    // 没有处理中的：其余那组不带组名（列表不多一行标题）
    expect(groupMeetingCards(cards.filter((x) => x.id !== 'up'), { sort: 'recent', activityOf: act })[1]!.title).toBe('');
  });

  it('任务动态：下发、进度、驳回、异议事件合成一条，新的在前；老数据没有「下发」事件时按建立时间补一条', () => {
    const tl = taskTimeline({
      createdAt: 1,
      events: [{ at: 5, by: 'u1', action: 'objection_raised', note: '太紧' }, { at: 9, by: 'u2', action: 'progress' }] as any,
      progressLog: [{ id: 'l1', at: 9, by: 'u2', status: 'in_progress', percent: 30, note: '第一批' }] as any,
    }, [{ id: 'r1', at: 7, by: 'u2', kind: 'progress', status: 'in_progress', percent: 20, review: { result: 'rejected', by: 'u1', at: 8, reason: '缺数据' } } as any]);
    expect(tl.map((x) => [x.kind, x.group])).toEqual([['progress', 'progress'], ['rejected', 'progress'], ['change', 'objection'], ['created', 'progress']]);
    expect(tl.find((x) => x.kind === 'change')!.note).toBe('太紧');
  });
});

// ─────────────────────────────────────────────────────────────
describe('OptionSelect（项目 / 会议 / 部门的可搜索下拉）', () => {
  const OPTS = [{ id: 'p1', label: '数字化工厂一期' }, { id: 'p2', label: 'A2 量产导入' }, { id: 'p3', label: '数字化仓储' }];
  const opts = () => [...document.body.querySelectorAll('[data-test^="sel-opt-"]')].map((e) => e.getAttribute('data-test')!.replace('sel-opt-', ''));

  it('按名称模糊搜索（按顺序出现的字也算）；↓ 回车选中；可清除；Esc 关', async () => {
    const w = mountIt(OptionSelect, { modelValue: '', options: OPTS, clearable: true, noneLabel: '不挂项目', dataTest: 'sel' });
    await w.find('[data-test="sel"]').trigger('focus');
    expect(opts()).toEqual(['none', 'p1', 'p2', 'p3']);
    await w.find('[data-test="sel"]').setValue('数仓');
    expect(opts()).toEqual(['p3']);
    await w.find('[data-test="sel"]').setValue('数字');
    await w.find('[data-test="sel"]').trigger('keydown', { key: 'ArrowDown' });
    await w.find('[data-test="sel"]').trigger('keydown', { key: 'Enter' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['p3']);
    await w.setProps({ modelValue: 'p3' });
    expect(w.find('[data-test="sel-value"]').text()).toBe('数字化仓储');
    await w.find('[data-test="sel-clear"]').trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['']);
    await w.find('[data-test="sel"]').trigger('focus');
    expect(document.body.querySelector('[data-test="sel-list"]')).not.toBeNull();
    await w.find('[data-test="sel"]').trigger('keydown', { key: 'Escape' });
    expect(document.body.querySelector('[data-test="sel-list"]')).toBeNull();
  });

  it('多选：选中的显示成标签，点选项切换，标签上的 × 去掉', async () => {
    const w = mountIt(OptionSelect, { multiple: true, values: ['p2'], options: OPTS, dataTest: 'ms' });
    expect(w.find('[data-test="ms-chip-p2"]').text()).toContain('A2 量产导入');
    await w.find('[data-test="ms"]').trigger('focus');
    (document.body.querySelector('[data-test="ms-opt-p1"]') as HTMLElement).click();
    expect(w.emitted('update:values')!.at(-1)).toEqual([['p2', 'p1']]);
    await w.setProps({ values: ['p2', 'p1'] });
    (document.body.querySelector('[data-test="ms-opt-p2"]') as HTMLElement).click();
    expect(w.emitted('update:values')!.at(-1)).toEqual([['p1']]);
    await w.find('[data-test="ms-chip-x-p1"]').trigger('click');
    expect(w.emitted('update:values')!.at(-1)).toEqual([['p2']]);
  });
});

// ─────────────────────────────────────────────────────────────
describe('SupportEditor（AI分析建议）', () => {
  const TEXT = '**任务理解**\n整理供应商名录\n- [ ] 先问采购部';
  it('有内容：先是排好版的预览（不露 ** 和 - [ ]）；点「编辑」是文本框，带格式按钮；外面换了内容（AI 重新生成）回到预览', async () => {
    const w = mountIt(SupportEditor, { modelValue: TEXT, dataTest: 'se' });
    const rendered = w.find('[data-test="se-rendered"]');
    expect(rendered.text()).toContain('任务理解');
    expect(rendered.text()).not.toContain('**');
    expect(rendered.text()).not.toContain('- [ ]');
    expect(w.find('textarea').exists()).toBe(false);
    await w.find('[data-test="se-edit"]').trigger('click');
    expect((w.find('[data-test="se"]').element as HTMLTextAreaElement).value).toBe(TEXT);
    expect(w.findAll('.mm-sed__tool').length).toBeGreaterThan(2);
    await w.find('[data-test="se"]').setValue(`${TEXT}\n补一句`);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([`${TEXT}\n补一句`]);
    // 正在框里打字时外面的值变了不打断；点了别处（比如「AI 重新生成」按钮）再换内容，回到预览
    (w.find('[data-test="se"]').element as HTMLTextAreaElement).blur();
    await w.setProps({ modelValue: '**新的建议**\n重新生成的' });
    expect(w.find('[data-test="se-rendered"]').text()).toContain('新的建议');
  });

  it('空的或「自己写」：直接是文本框，光标在框里；没内容时「预览」点不了；AI 生成打开的不抢焦点', async () => {
    const w = mountIt(SupportEditor, { modelValue: '', startEditing: true, dataTest: 'se' });
    await flushPromises();
    expect(w.find('[data-test="se"]').exists()).toBe(true);
    expect(document.activeElement).toBe(w.find('[data-test="se"]').element);
    const w2 = mountIt(SupportEditor, { modelValue: '', dataTest: 'se2' });
    await flushPromises();
    expect(w2.find('[data-test="se2"]').exists()).toBe(true);
    expect(document.activeElement).not.toBe(w2.find('[data-test="se2"]').element);
    expect((w.find('[data-test="se-preview"]').element as HTMLButtonElement).disabled).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────
function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '客户沟通会', time: Date.now(), source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2'],
    createdBy: 'u1', createdAt: 0, status: 'pending_review', files: [],
    speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }],
    segments: [
      { id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会，先过进度', topicId: 't1' },
      { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '接口文档我周五前给', topicId: 't1' },
      { id: 'c', start: 9, end: 12, speakerLabel: 'S1', text: '好，预算按 30 万', topicId: 't2' },
    ],
    topics: [{ id: 't1', title: '进度', segmentIds: ['a', 'b'] }, { id: 't2', title: '预算', segmentIds: ['c'] }],
    decisions: [], summaryLines: ['进度正常'],
    confirmations: [], taskIds: [], process: { stage: 'done', progress: 100 },
    ...over,
  } as MmMeeting;
}
function detailOf(m: MmMeeting, isHost: boolean): MmMeetingDetail {
  return {
    meeting: m, projectName: 'P', projectStatus: 'active', projects: [],
    names: { u1: { name: '李娜', deptName: '' }, u2: { name: '赵磊', deptName: '' } },
    my: { isHost, isSpeaker: false, isPlanOwner: false, myLabels: [] }, confirm: { done: 0, total: 0 }, tasks: [],
  };
}

describe('纪要助手：一句话改纪要 → 左边预览 → 应用 / 放弃', () => {
  it('主持人：话像在改就自动切到「改纪要」；结果先预览（emit preview），底部「应用到纪要」才保存；接着说就在草稿上改', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.minutes.revise': (p: any) => (p.instruction.includes('合并')
        ? { reply: '合并成一个议题。', topics: [{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] }
        : { reply: '摘要改短了。', summaryLines: ['一切正常'] }),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    const w = mountIt(MinutesAsk, { detail: detailOf(meeting(), true), canRevise: true });
    expect(w.find('[data-test="mm-minutes-chat-mode-ask"]').attributes('aria-checked')).toBe('true');
    await w.find('[data-test="mm-assist-ask-input"]').setValue('把议题一和议题二合并');
    await w.find('[data-test="mm-assist-ask-input"]').trigger('input');
    expect(w.find('[data-test="mm-minutes-chat-mode-revise"]').attributes('aria-checked')).toBe('true');
    await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
    await flushPromises();
    expect(h.sent('assist.minutes.revise')[0]).toMatchObject({ id: 'm1', instruction: '把议题一和议题二合并' });
    expect(w.find('[data-test="mm-minutes-revise-reply"]').text()).toBe('合并成一个议题。');
    expect(w.find('[data-test="mm-minutes-revise-state"]').text()).toContain('还没保存');
    expect(w.emitted('preview')!.at(-1)![0]).toMatchObject({ topics: [{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] });
    expect(h.sent('meeting.minutes.save')).toEqual([]);
    // 接着说：base 带上没应用的草稿
    await w.find('[data-test="mm-minutes-chat-mode-revise"]').trigger('click');
    await w.find('[data-test="mm-assist-ask-input"]').setValue('摘要再短一点');
    await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
    await flushPromises();
    const second = h.sent('assist.minutes.revise')[1];
    expect(second.base.topics).toEqual([{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }]);
    expect(second.history).toEqual([{ q: '把议题一和议题二合并', a: '合并成一个议题。' }]);
    expect(w.emitted('preview')!.at(-1)![0]).toMatchObject({ summaryLines: ['一切正常'], topics: [{ title: '进度和预算' }] });
    // 应用：一次保存摘要和议题
    await w.find('[data-test="mm-minutes-revise-apply"]').trigger('click');
    await flushPromises();
    expect(h.sent('meeting.minutes.save')).toEqual([{ id: 'm1', summaryLines: ['一切正常'], topics: [{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] }]);
    expect(w.emitted('preview')!.at(-1)).toEqual([null]);
    expect(w.emitted('changed')).toBeTruthy();
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(false);
  });

  it('放弃：预览撤掉、不保存；保存失败把原因显示出来、草稿还在', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.minutes.revise': () => ({ reply: '改了。', summaryLines: ['新摘要'] }),
      'meeting.minutes.save': () => { throw new Error('会议当前状态不能改纪要'); },
    });
    const w = mountIt(MinutesAsk, { detail: detailOf(meeting(), true), canRevise: true });
    await w.find('[data-test="mm-minutes-chat-mode-revise"]').trigger('click');
    await w.find('[data-test="mm-assist-ask-input"]').setValue('摘要改一下');
    await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-minutes-revise-apply"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-minutes-revise-error"]').text()).toContain('会议当前状态不能改纪要');
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(true);
    await w.find('[data-test="mm-minutes-revise-discard"]').trigger('click');
    expect(w.emitted('preview')!.at(-1)).toEqual([null]);
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(false);
    expect(h.sent('meeting.minutes.save')).toHaveLength(1);
  });

  it('正在接着改时点「放弃」：那一句也作废，回来的结果不会把草稿带回来（审查发现的竞态）', async () => {
    bootAs('u1', '李娜');
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const h = setup({
      'assist.minutes.revise': () => (++n === 1
        ? { reply: '改短了。', summaryLines: ['短摘要'] }
        : new Promise((r) => { release = r; })),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    const w = mountIt(MinutesAsk, { detail: detailOf(meeting(), true), canRevise: true });
    await w.find('[data-test="mm-minutes-chat-mode-revise"]').trigger('click');
    await w.find('[data-test="mm-assist-ask-input"]').setValue('摘要改短');
    await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(true);
    // 接着改（在草稿上），还没回来就放弃
    await w.find('[data-test="mm-minutes-chat-mode-revise"]').trigger('click');
    await w.find('[data-test="mm-assist-ask-input"]').setValue('议题再合并一下');
    await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-minutes-chat-busy"]').exists()).toBe(true);
    await w.find('[data-test="mm-minutes-revise-discard"]').trigger('click');
    expect(w.find('[data-test="mm-minutes-chat-busy"]').exists()).toBe(false);
    expect(w.emitted('preview')!.at(-1)).toEqual([null]);
    release({ reply: '合并了。', topics: [{ title: '全部', segmentIds: ['a', 'b', 'c'] }] });
    await flushPromises();
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(false);
    expect(w.emitted('preview')!.at(-1)).toEqual([null]);
    expect(w.text()).toContain('AI 正在改的那一句也不用了');
    expect(w.text()).not.toContain('合并了。');
    expect(h.sent('meeting.minutes.save')).toEqual([]);
  });

  it('草稿出来后，已保存的纪要被改了（AI 重新整理 / 改发言人带着改了人名）：草稿作废并说明，不会拿旧草稿盖掉新内容；自己「应用」后的刷新不算', async () => {
    bootAs('u1', '李娜');
    const h = setup({
      'assist.minutes.revise': () => ({ reply: '合并了。', topics: [{ title: '全部', segmentIds: ['a', 'b', 'c'] }] }),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    const w = mountIt(MinutesAsk, { detail: detailOf(meeting(), true), canRevise: true });
    const revise = async (q: string) => {
      await w.find('[data-test="mm-minutes-chat-mode-revise"]').trigger('click');
      await w.find('[data-test="mm-assist-ask-input"]').setValue(q);
      await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
      await flushPromises();
    };
    await revise('议题合并');
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(true);
    // 刷新回来、内容没变：草稿还在
    await w.setProps({ detail: detailOf(meeting(), true) });
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(true);
    // 已保存的议题变了（AI 重新整理）
    await w.setProps({ detail: detailOf(meeting({ topics: [{ id: 't1', title: '重新整理后的', segmentIds: ['a', 'b', 'c'] }] } as any), true) });
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(false);
    expect(w.emitted('preview')!.at(-1)).toEqual([null]);
    expect(w.text()).toContain('纪要刚被改过');
    expect(h.sent('meeting.minutes.save')).toEqual([]);
    // 再改一次、应用；应用后的刷新（内容变成草稿的样子）不再提示作废
    await revise('议题再合并');
    await w.find('[data-test="mm-minutes-revise-apply"]').trigger('click');
    await flushPromises();
    expect(h.sent('meeting.minutes.save')).toHaveLength(1);
    const notesBefore = w.text().split('纪要刚被改过').length;
    await w.setProps({ detail: detailOf(meeting({ topics: [{ id: 'tp_1', title: '全部', segmentIds: ['a', 'b', 'c'] }] } as any), true) });
    expect(w.text().split('纪要刚被改过').length).toBe(notesBefore);
    expect(w.find('[data-test="mm-minutes-revise-state"]').text()).toContain('已应用');
  });

  it('不是主持人：没有「改纪要」，只能提问（只调 assist.meeting.ask）', async () => {
    bootAs('u2', '赵磊');
    const h = setup({ 'assist.meeting.ask': () => ({ answer: '李娜主持', citations: [], noAnswer: false }) });
    const w = mountIt(MinutesAsk, { detail: detailOf(meeting(), false), canRevise: false });
    expect(w.find('[data-test="mm-minutes-chat-mode-revise"]').exists()).toBe(false);
    await w.find('[data-test="mm-assist-ask-input"]').setValue('把议题合并');
    await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
    await flushPromises();
    expect(h.calls.map((c) => c[0])).toEqual(['assist.meeting.ask']);
  });
});

// ─────────────────────────────────────────────────────────────
describe('会议列表：处理中的放最上面、带进度', () => {
  it('上传 / 转写中的会议在「处理中」组（不混在其他里）；收到处理进度事件进度条跟着走；排队的写前面还有几场', async () => {
    bootAs('u1', '李娜');
    const cards: MmMeetingCard[] = [
      { id: 'm_old', title: '老会议', projectName: '', time: 100, updatedAt: 900, status: 'finalized', needsMe: false },
      { id: 'm_up', title: '正在转写', projectName: '', time: 50, updatedAt: 10, status: 'processing', needsMe: false, progress: 12 },
      { id: 'm_q', title: '排队的', projectName: '', time: 40, updatedAt: 5, status: 'processing', needsMe: false, queued: true, queueAhead: 1 },
    ];
    const h = setup({
      'meeting.list': (p: any) => (p.filter === 'processing' ? cards.filter((c) => c.status === 'processing') : p.filter === 'final' ? [cards[0]] : p.filter === 'todo' ? [] : cards),
      'meeting.get': () => detailOf(meeting({ id: 'm_old', status: 'finalized' }), true),
      'people.list': () => ({ depts: [], people: [] }),
      'project.list': () => [],
    });
    const w = mountIt(MeetingsTab);
    await flushPromises();
    const groups = w.findAll('.mm-mlist__group').map((g) => g.attributes('data-test'));
    expect(groups[0]).toBe('mm-meeting-group-processing');
    const proc = w.find('[data-test="mm-meeting-group-processing"]');
    expect(proc.text()).toContain('2');
    expect(w.find('[data-test="mm-meeting-progress-m_up"]').text()).toContain('12%');
    expect(w.find('[data-test="mm-meeting-progress-m_q"]').text()).toContain('前面还有 1 场');
    // 默认「最近更新」排序下，处理中的会议在老会议前面（老会议更新得更近也一样）
    const order = w.findAll('[data-test^="mm-meeting-m_"]').map((x) => x.attributes('data-test'));
    expect(order.indexOf('mm-meeting-m_up')).toBeLessThan(order.indexOf('mm-meeting-m_old'));
    // 处理进度事件：不用刷新列表，进度条直接走
    h.emitEvent({ type: 'process', meetingId: 'm_up', stage: 'diarize', progress: 67.4 });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-progress-m_up"]').text()).toContain('67%');
    // 换成「会议时间」排序也还在最上面
    await w.find('[data-test="mm-meeting-sort-time"]').trigger('click');
    expect(w.findAll('.mm-mlist__group')[0]!.attributes('data-test')).toBe('mm-meeting-group-processing');
  });
});
