// @vitest-environment happy-dom
/**
 * 会议智能管理 2.16.0：会议助手办页面上的发言人 / 流程按钮（用户 2026-12-17「全部的发言人都改成刘延泽」回「这个我做不了」）。
 * 每张卡：卡上列清楚要改什么；点了发哪个通道、什么参数（和页面上的按钮同一个）；签核类（终审退回、总结归档）先过统一权限，
 * 代确认、维持原样页面上不过签核，这里也不过；几步的卡中途出错，再点从没做的那步接着做。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';

vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => '') }) }));
const gates = vi.hoisted(() => ({ signOff: [] as Array<[string, string | undefined]>, allow: true }));
vi.mock('./orgGate', async (orig) => ({
  ...(await orig<typeof import('./orgGate')>()),
  gateSignOff: vi.fn(async (title: string, _own?: unknown, objectId?: string) => { gates.signOff.push([title, objectId]); return gates.allow; }),
}));

import MeetingAssistant from './MeetingAssistant.vue';
import { resetAssistBus } from './assistBus';
import { mmBoot, mmNav, resetMmSession } from './shared';
import { clearPeopleCache } from './meetingUi';
import type { MmAssistAction } from '../../../shared/meetingMgmt/types';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const PEOPLE = { depts: [{ id: 'd1', name: '运营中心', leaderIds: ['u1'] }], people: [{ id: 'u1', name: '吴刚', deptId: 'd1' }, { id: 'XiaoLiu', name: '刘延泽', deptId: 'd1' }] };

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
function setup(action: MmAssistAction, handlers: Handlers = {}) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (name: string, payload: any) => {
    calls.push([name, payload]);
    const fn = name === 'assist.chat' ? () => ({ kind: 'action', action }) : handlers[name] ?? (name === 'people.list' ? () => PEOPLE : () => ({}));
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } } };
  mmBoot.value = {
    me: { person: { id: 'u1', name: '吴刚', deptId: 'd1' }, isAdmin: false, canCreateProject: false },
    org: { source: 'demo', deptCount: 1, peopleCount: 2 },
    settings: { adminIds: [], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
  const w = mount(MeetingAssistant, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  /** 除了聊天和取人以外发出去的（卡片点了以后的动作） */
  const sent = () => calls.filter((c) => c[0] !== 'assist.chat' && c[0] !== 'people.list');
  return { w, sent };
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
  gates.signOff = [];
  gates.allow = true;
  document.body.innerHTML = '';
});
const $ = (w: VueWrapper, t: string) => w.find(`[data-test="${t}"]`);
async function sayAndRun(w: VueWrapper, text = '办一下') {
  await $(w, 'mm-assistant-input').setValue(text);
  await $(w, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
  await flushPromises();
  await $(w, 'mm-assistant-action-run').trigger('click');
  await flushPromises();
}
const M = { meetingId: 'm1', meetingTitle: '产能测算讨论会' };

describe('1 / 2. 改发言人、指认', () => {
  it('卡上逐条列出（整位发言人 / 一段 → 谁），点了按顺序走 meeting.speaker.assign / meeting.segment.speaker', async () => {
    const { w, sent } = setup({
      type: 'change_speaker', ...M, changes: [
        { kind: 'speaker', label: 'S2', fromName: '未识别 S2', segments: 2, toId: 'XiaoLiu', toName: '刘延泽' },
        { kind: 'segment', segmentId: 'g3', start: 75, text: '换型时间要算进去', fromName: '罗军', toId: 'XiaoLiu', toName: '刘延泽' },
      ],
    });
    await $(w, 'mm-assistant-input').setValue('全部的发言人都改成刘延泽');
    await $(w, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    const items = $(w, 'mm-asst-speaker-changes').findAll('li').map((x) => x.text());
    expect(items).toEqual(['未识别 S2（S2，2 段）→ 刘延泽', '01:15「换型时间要算进去」（罗军）→ 刘延泽']);
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent()).toEqual([
      ['meeting.speaker.assign', { id: 'm1', label: 'S2', personId: 'XiaoLiu' }],
      ['meeting.segment.speaker', { id: 'm1', segmentId: 'g3', personId: 'XiaoLiu' }],
    ]);
    expect($(w, 'mm-assistant-state').text()).toBe('已改好 2 处发言人');
    expect(gates.signOff).toEqual([]);
  });

  it('第二处出错：说做完了几处；再点只补没做的那处', async () => {
    let fail = true;
    const { w, sent } = setup({
      type: 'change_speaker', ...M, changes: [
        { kind: 'speaker', label: 'S2', fromName: '未识别 S2', segments: 2, toId: 'XiaoLiu', toName: '刘延泽' },
        { kind: 'speaker', label: 'S3', fromName: '未识别 S3', segments: 1, toId: 'XiaoLiu', toName: '刘延泽' },
      ],
    }, { 'meeting.speaker.assign': (p) => { if (p.label === 'S3' && fail) { fail = false; throw new Error('会议当前不能改发言人'); } return {}; } });
    await sayAndRun(w);
    expect($(w, 'mm-assistant-action-error').text()).toContain('已做完 1 / 2 处，第 2 处没成');
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent().map((c) => c[1].label)).toEqual(['S2', 'S3', 'S3']);
    expect($(w, 'mm-assistant-state').text()).toBe('已改好 2 处发言人');
  });
});

describe('3. 试听、标外部 / 杂音', () => {
  it('试听：meeting.speaker.clip，拿到的片段在卡上自动播放', async () => {
    const { w, sent } = setup({ type: 'play_speaker_clip', ...M, label: 'S2', speakerName: '未识别 S2', segments: 2 }, { 'meeting.speaker.clip': () => ({ dataUrl: 'data:audio/wav;base64,UklGRg==' }) });
    await sayAndRun(w, '试听说话人2');
    expect(sent()).toEqual([['meeting.speaker.clip', { id: 'm1', label: 'S2' }]]);
    const audio = $(w, 'mm-assistant-audio');
    expect(audio.attributes('src')).toBe('data:audio/wav;base64,UklGRg==');
    expect(audio.attributes('autoplay')).toBeDefined();
  });
  it('标外部人员：称呼能在卡上改，没填不让点；发 meeting.speaker.mark', async () => {
    const { w, sent } = setup({ type: 'mark_speaker', ...M, kind: 'external', name: '', speakers: [{ label: 'S2', speakerName: '未识别 S2', segments: 2 }] });
    await sayAndRun(w, '说话人2是外部的');
    expect(sent()).toEqual([]);
    expect($(w, 'mm-assistant-action-need').text()).toContain('请填写外部人员的称呼');
    await $(w, 'mm-asst-mark-name').setValue('客户 王总');
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent()).toEqual([['meeting.speaker.mark', { id: 'm1', label: 'S2', kind: 'external', name: '客户 王总' }]]);
  });
  it('标杂音：不带称呼', async () => {
    const { w, sent } = setup({ type: 'mark_speaker', ...M, kind: 'ignored', name: '', speakers: [{ label: 'S4', speakerName: '未识别 S4', segments: 1 }] });
    await sayAndRun(w);
    expect(sent()).toEqual([['meeting.speaker.mark', { id: 'm1', label: 'S4', kind: 'ignored' }]]);
  });
});

describe('4. 这段不是我 / 维持原样', () => {
  it('这段不是我：说明能改，发 meeting.segment.dispute（不过签核）', async () => {
    const { w, sent } = setup({ type: 'dispute_segment', ...M, segments: [{ segmentId: 'g2', start: 30, text: '首件有两项尺寸超差', speakerName: '孙浩' }], note: '' });
    await $(w, 'mm-assistant-input').setValue('这段不是我');
    await $(w, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    await $(w, 'mm-asst-dispute-note').setValue('是钱程说的');
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent()).toEqual([['meeting.segment.dispute', { id: 'm1', segmentId: 'g2', note: '是钱程说的' }]]);
    expect(gates.signOff).toEqual([]);
  });
  it('维持原样：每段一次 meeting.segment.dispute.keep（页面上不过签核，这里也不过）', async () => {
    const { w, sent } = setup({ type: 'keep_disputed', ...M, segments: [{ segmentId: 'g2', start: 30, text: 'a', speakerName: '孙浩' }, { segmentId: 'g5', start: 90, text: 'b', speakerName: '孙浩' }] });
    await sayAndRun(w, '都维持原样');
    expect(sent()).toEqual([['meeting.segment.dispute.keep', { id: 'm1', segmentId: 'g2' }], ['meeting.segment.dispute.keep', { id: 'm1', segmentId: 'g5' }]]);
    expect(gates.signOff).toEqual([]);
  });
});

describe('5. 代确认', () => {
  it('卡上能切「跳过」、写说明；发 meeting.confirm.proxy（页面上不过签核，这里也不过）', async () => {
    const { w, sent } = setup({ type: 'proxy_confirm', ...M, personId: 'qiancheng', personName: '钱程', mode: 'confirm', note: '' });
    await $(w, 'mm-assistant-input').setValue('帮钱程确认');
    await $(w, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect($(w, 'mm-assistant-action-run').text()).toBe('代为确认');
    await $(w, 'mm-asst-proxy-skip').trigger('click');
    expect($(w, 'mm-assistant-action-run').text()).toBe('跳过');
    await $(w, 'mm-asst-proxy-note').setValue('已离职');
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent()).toEqual([['meeting.confirm.proxy', { id: 'm1', personId: 'qiancheng', mode: 'skip', note: '已离职' }]]);
    expect(gates.signOff).toEqual([]);
    expect($(w, 'mm-assistant-state').text()).toBe('已跳过 钱程');
  });
});

describe('6. 终审退回（签核）', () => {
  it('先过统一权限（和纪要页「退回给发言人」同一个标题、对象），放行才发 meeting.review.return', async () => {
    const { w, sent } = setup({ type: 'return_speech', ...M, personId: 'zhaolei', personName: '赵磊', note: '数字不对' });
    gates.allow = false;
    await sayAndRun(w, '把赵磊的发言退回');
    expect(gates.signOff).toEqual([['纪要审核：退回发言重新确认', 'meeting:m1']]);
    expect(sent()).toEqual([]);
    gates.allow = true;
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent()).toEqual([['meeting.review.return', { id: 'm1', personId: 'zhaolei', note: '数字不对' }]]);
  });
});

describe('7 / 8. 重新整理纪要、取消处理', () => {
  it('重新整理：meeting.minutes.reorganize，结果用后台的说法', async () => {
    const { w, sent } = setup({ type: 'reorganize_minutes', ...M, handEdited: true }, { 'meeting.minutes.reorganize': () => ({ note: '纪要已按新的发言人重新整理' }) });
    await $(w, 'mm-assistant-input').setValue('重新整理纪要');
    await $(w, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(w.text()).toContain('纪要手动改过，重新整理会覆盖这些修改。');
    await $(w, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(sent()).toEqual([['meeting.minutes.reorganize', { id: 'm1' }]]);
    expect($(w, 'mm-assistant-state').text()).toBe('纪要已按新的发言人重新整理');
  });
  it('取消处理：meeting.process.cancel', async () => {
    const { w, sent } = setup({ type: 'cancel_processing', ...M });
    await sayAndRun(w, '取消转写');
    expect(sent()).toEqual([['meeting.process.cancel', { id: 'm1' }]]);
    expect($(w, 'mm-assistant-state').text()).toBe('已取消处理');
  });
});

describe('9. 总结报告', () => {
  it('审核通过并归档：先过统一权限（和总结页同一个标题、对象），发 project.summary.approve', async () => {
    const { w, sent } = setup({ type: 'approve_summary', projectId: 'pj1', projectName: '华东扩产' });
    await sayAndRun(w, '审核通过并归档');
    expect(gates.signOff).toEqual([['项目结项审核通过并归档', 'project:pj1']]);
    expect(sent()).toEqual([['project.summary.approve', { id: 'pj1' }]]);
    expect($(w, 'mm-assistant-state').text()).toBe('项目已归档');
  });
  it('重新生成：project.summary.regenerate（不过签核）', async () => {
    const { w, sent } = setup({ type: 'regenerate_summary', projectId: 'pj1', projectName: '华东扩产', edited: false });
    await sayAndRun(w, '重新生成总结报告');
    expect(sent()).toEqual([['project.summary.regenerate', { id: 'pj1' }]]);
    expect(gates.signOff).toEqual([]);
  });
});
