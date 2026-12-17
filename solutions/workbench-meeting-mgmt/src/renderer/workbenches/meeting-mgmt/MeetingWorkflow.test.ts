// @vitest-environment happy-dom
/**
 * 会议详情 · 人工环节（电脑端）：外部人员 / 杂音指认、逐段改给外部人员、「这段不是我」、主持人认定 / 代离职的人确认、
 * 确认带版本、需要重新整理的提示、排队与取消、重转失败恢复的提示；声纹库现场录音不默认成管理员本人、离职员工的声纹、补充样本管理。
 * 打桩主进程动作，核对界面发出的动作与载荷。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DOMWrapper, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmMeeting, MmPerson } from '../../../shared/meetingMgmt/types';

const dialogConfirm = vi.fn(async () => true);
// 应用内弹窗（Electron 里 window.prompt 会直接抛错，组件一律用 useDialog().prompt）：用例按需设定这次弹窗的返回值
const dialogPrompt = vi.hoisted(() => vi.fn(async (_opts?: unknown): Promise<string | null> => ''));
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: dialogConfirm, prompt: dialogPrompt }) }));

import MeetingDetail from './MeetingDetail.vue';
import SpeakerAssignDialog from './SpeakerAssignDialog.vue';
import SettingsVoiceprint from './SettingsVoiceprint.vue';
import VoiceRecorder from './VoiceRecorder.vue';
import { mmBoot } from './shared';
import { clearPeopleCache, isOwnSegment, speakerName, speakerTag, type MmMeetingDetail } from './meetingUi';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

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
  return { calls, last: (a: string) => calls.filter((c) => c[0] === a).at(-1)?.[1], names: () => calls.map((c) => c[0]) };
}
function mountIt(component: any, props: Record<string, unknown> = {}) {
  const w = mount(component, { props, global: { plugins: [createPinia()], mocks: { $t } } });
  wrappers.push(w);
  return w;
}
function bootAs(personId: string, name: string, isAdmin = false) {
  mmBoot.value = {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin, canCreateProject: isAdmin },
    org: { source: 'demo', deptCount: 1, peopleCount: 3 },
    settings: { adminIds: isAdmin ? [personId] : ['admin'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  clearPeopleCache();
  vi.restoreAllMocks();
});

/** 提示条右侧按钮打开「指认 / 更正发言人」弹窗（Teleport 到 body，用 findComponent 取弹窗里的内容） */
async function openSpeakers(w: VueWrapper) {
  await w.find('[data-test="mm-action-openSpeakers"]').trigger('click');
  await flushPromises();
  return new DOMWrapper(document.body.querySelector('[data-test="mm-speaker-dialog"]') as HTMLElement);
}

const PEOPLE = { depts: [{ id: 'd1', name: '运营中心', leaderIds: [] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }, { id: 'u3', name: '孙浩', deptId: 'd1' }] };

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '客户沟通会', time: Date.now(), source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2', 'u3'],
    createdBy: 'u1', createdAt: 0, status: 'pending_confirm', files: [{ id: 'f', name: 'a.m4a', kind: 'audio', size: 1, path: '/x', uploadedAt: 0 }],
    speakers: [
      { label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' },
      { label: 'S3', kind: 'external', externalName: 'Mr. Lee' }, { label: 'S4', kind: 'ignored' },
    ],
    segments: [
      { id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' },
      { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '我来讲进度' },
      { id: 'c', start: 9, end: 12, speakerLabel: 'S3', text: 'How about the price?' },
      { id: 'd', start: 13, end: 15, speakerLabel: 'S4', text: '嗡嗡' },
    ],
    topics: [], decisions: [{ id: 'x1', text: '赵磊下周给 Mr. Lee 报价', segmentIds: ['b'] }], summaryLines: [],
    confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending', rev: 2 }], taskIds: [], ...over,
  };
}
function detailOf(m: MmMeeting, my: Partial<MmMeetingDetail['my']> = {}, extra: Partial<MmMeetingDetail> = {}): MmMeetingDetail {
  return {
    meeting: m, projectName: '数字化工厂一期', projectStatus: 'active',
    names: { u1: { name: '李娜', deptName: '运营中心' }, u2: { name: '赵磊', deptName: '运营中心' }, u3: { name: '孙浩', deptName: '运营中心', left: true } },
    my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [], ...my },
    confirm: { done: m.confirmations.filter((c) => c.status === 'confirmed').length, total: m.confirmations.length }, tasks: [], ...extra,
  };
}

describe('meetingUi：外部人员 / 杂音 / 已离职的显示', () => {
  it('外部人员显示主持人填的称呼（英文原样）、杂音显示「无效 / 杂音」、已离职标注；都不算任何人的本人段', () => {
    const d = detailOf(meeting({ speakers: [...meeting().speakers, { label: 'S5', personId: 'u3' }] }), { myLabels: ['S2'] });
    expect(speakerName(d, 'S3')).toBe('Mr. Lee');
    expect(speakerTag(d, 'S3')).toBe('外部');
    expect(speakerName(d, 'S4')).toBe('无效 / 杂音');
    expect(speakerTag(d, 'S5')).toBe('已离职');
    expect(speakerName(d, 'S9')).toBe('未识别 S9');
    // 就算 myLabels 里误带了外部人员的标签，也不算本人段（不能对客户的话点「确认」或「不是我」）
    expect(isOwnSegment({ ...d, my: { ...d.my, myLabels: ['S3'] } }, 'S3', 'u2')).toBe(false);
    expect(isOwnSegment(d, 'S2', 'u2')).toBe(true);
  });
});

describe('会议详情 · 主持人指认外部人员 / 杂音', () => {
  it('待指认：切到「外部人员」填称呼（文字记录昵称预填）→ meeting.speaker.mark；「无效 / 杂音」→ 标无效', async () => {
    bootAs('u1', '李娜');
    const m = meeting({
      status: 'pending_assign', confirmations: [],
      speakers: [{ label: 'S1', personId: 'u1', matchedBy: 'voiceprint', score: 0.8 }, { label: '王总' }, { label: 'S4' }],
      segments: [{ id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' }, { id: 'b', start: 4, end: 8, speakerLabel: '王总', text: '价格' }, { id: 'c', start: 9, end: 10, speakerLabel: 'S4', text: '嗡' }],
    });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }), 'meeting.speaker.mark': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('有 2 位发言人没认出来');
    const dlg = await openSpeakers(w);
    await dlg.find('[data-test="mm-speaker-mode-external-王总"]').trigger('click');
    const input = dlg.find('[data-test="mm-speaker-ext-input-王总"]');
    expect((input.element as HTMLInputElement).value).toBe('王总');
    await input.setValue('客户 王总');
    await dlg.find('[data-test="mm-speaker-ext-save-王总"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.speaker.mark')).toEqual({ id: 'm1', label: '王总', kind: 'external', name: '客户 王总' });
    // S4：编号不预填称呼；标无效
    await dlg.find('[data-test="mm-speaker-mode-external-S4"]').trigger('click');
    expect((dlg.find('[data-test="mm-speaker-ext-input-S4"]').element as HTMLInputElement).value).toBe('');
    expect(dlg.find('[data-test="mm-speaker-ext-save-S4"]').attributes('disabled')).toBeDefined();
    await dlg.find('[data-test="mm-speaker-mode-ignored-S4"]').trigger('click');
    await dlg.find('[data-test="mm-speaker-ign-save-S4"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.speaker.mark')).toEqual({ id: 'm1', label: 'S4', kind: 'ignored' });
  });

  it('已标的外部人员 / 杂音显示出来，能「更正」回员工；逐段改给新的外部人员、标杂音', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'meeting.get': () => detailOf(meeting(), { isHost: true, isSpeaker: true, myLabels: ['S1'] }), 'meeting.segment.speaker': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const dlg = await openSpeakers(w);
    expect(dlg.find('[data-test="mm-speaker-ext-S3"]').text()).toContain('Mr. Lee');
    expect(dlg.find('[data-test="mm-speaker-ign-S4"]').exists()).toBe(true);
    await dlg.find('[data-test="mm-speaker-edit-S3"]').trigger('click');
    expect((dlg.find('[data-test="mm-speaker-ext-input-S3"]').element as HTMLInputElement).value).toBe('Mr. Lee');
    await dlg.find('[data-test="mm-speaker-dialog-close"]').trigger('click');
    await flushPromises();
    expect(w.findComponent(SpeakerAssignDialog).exists()).toBe(false);
    // 纪要里：外部人员的段写称呼 + 「外部」，杂音的段灰掉
    expect(w.find('[data-test="mm-seg-c"]').text()).toContain('Mr. Lee');
    expect(w.find('[data-test="mm-seg-c"]').text()).toContain('外部');
    expect(w.find('[data-test="mm-seg-d"]').classes()).toContain('ignored');
    // 段 b 改给新的外部人员
    await w.find('[data-test="mm-seg-move-b"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-seg-speaker-pick-b"]').trigger('focus');
    await flushPromises();
    (document.body.querySelector('[data-test="mm-seg-speaker-pick-b-opt-external:"]') as HTMLElement).click();
    await flushPromises();
    expect(w.find('[data-test="mm-seg-speaker-save-b"]').attributes('disabled')).toBeDefined(); // 没填称呼
    await w.find('[data-test="mm-seg-speaker-ext-b"]').setValue('Customer Wang');
    await w.find('[data-test="mm-seg-speaker-save-b"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.segment.speaker')).toEqual({ id: 'm1', segmentId: 'b', external: 'Customer Wang' });
  });

  it('指认弹窗 · 外部人员称呼框：输入法拼字时的回车不提交（称呼还没进输入框）；拼完按回车才提交，提交中连按不再发第二次（审查 R5）', async () => {
    bootAs('u1', '李娜');
    const m = meeting({
      status: 'pending_assign', confirmations: [],
      speakers: [{ label: 'S1', personId: 'u1' }, { label: '王总' }],
      segments: [{ id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' }, { id: 'b', start: 4, end: 8, speakerLabel: '王总', text: '价格' }],
    });
    let release: (() => void) | null = null;
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }), 'meeting.speaker.mark': () => new Promise((r) => { release = () => r({ ok: true }); }) });
    const marks = () => h.calls.filter((c) => c[0] === 'meeting.speaker.mark');
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const dlg = await openSpeakers(w);
    await dlg.find('[data-test="mm-speaker-mode-external-王总"]').trigger('click');
    const input = dlg.find('[data-test="mm-speaker-ext-input-王总"]'); // 预填「王总」
    // 正在用拼音在前面补「客户」，按回车确认候选字：这一下是给输入法的（macOS 带 isComposing，有的环境只有 keyCode 229）
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    await input.trigger('keydown', { key: 'Enter', keyCode: 229 });
    await flushPromises();
    expect(marks()).toHaveLength(0);
    await input.setValue('客户 王总');
    await input.trigger('keydown', { key: 'Enter' });
    await input.trigger('keydown', { key: 'Enter' }); // 手快连按：还在提交
    await flushPromises();
    expect(marks().map((c) => c[1])).toEqual([{ id: 'm1', label: '王总', kind: 'external', name: '客户 王总' }]);
    release!();
    await flushPromises();
  });

  it('逐段改给外部人员 · 称呼框：输入法拼字时的回车不提交，拼完按回车才提交（审查 R5）', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'meeting.get': () => detailOf(meeting(), { isHost: true, isSpeaker: true, myLabels: ['S1'] }), 'meeting.segment.speaker': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-seg-move-b"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-seg-speaker-pick-b"]').trigger('focus');
    await flushPromises();
    (document.body.querySelector('[data-test="mm-seg-speaker-pick-b-opt-external:"]') as HTMLElement).click();
    await flushPromises();
    const ext = w.find('[data-test="mm-seg-speaker-ext-b"]');
    await ext.setValue('客户');
    await ext.trigger('keydown', { key: 'Enter', isComposing: true }); // 正在拼后面的「王总」
    await ext.trigger('keydown', { key: 'Enter', keyCode: 229 });
    await flushPromises();
    expect(h.last('meeting.segment.speaker')).toBeUndefined();
    expect(w.find('[data-test="mm-seg-speaker-ext-b"]').exists()).toBe(true); // 还开着，没被当成「改好了」收起
    await ext.setValue('客户 王总');
    await ext.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(h.last('meeting.segment.speaker')).toEqual({ id: 'm1', segmentId: 'b', external: '客户 王总' });
  });
});

describe('会议详情 · 「这段不是我」与确认版本', () => {
  it('发言人：本人段有「这段不是我」（写说明）、标过的能撤回；客户的段没有；确认带版本', async () => {
    bootAs('u2', '赵磊');
    const m = meeting({ segments: [...meeting().segments, { id: 'e', start: 16, end: 20, speakerLabel: 'S2', text: '不是我说的', disputed: { by: 'u2', at: 1 } }] });
    const h = setup({
      'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'], confirmRev: 2 }, { disputes: 1 }),
      'meeting.segment.dispute': () => ({ ok: true }), 'meeting.confirm': () => ({ ok: true }),
    });
    dialogPrompt.mockResolvedValueOnce('这是客户说的');
    const nativePrompt = vi.spyOn(window, 'prompt');
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-dispute-note"]').text()).toContain('等主持人处理');
    await w.find('[data-test="mm-minutes-all"]').trigger('click');
    expect(w.find('[data-test="mm-seg-dispute-c"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-seg-disputed-e"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-seg-dispute-e"]').text()).toContain('撤回');
    await w.find('[data-test="mm-seg-dispute-b"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.segment.dispute')).toEqual({ id: 'm1', segmentId: 'b', note: '这是客户说的' });
    // 走应用内弹窗，不碰 window.prompt（Electron 里它直接抛 "prompt() is not supported"，按钮会点了没反应）
    expect(dialogPrompt).toHaveBeenCalled();
    expect(nativePrompt).not.toHaveBeenCalled();
    await w.find('[data-test="mm-seg-dispute-e"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.segment.dispute')).toEqual({ id: 'm1', segmentId: 'e', withdraw: true });
    await w.find('[data-test="mm-action-confirm"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.confirm')).toEqual({ id: 'm1', rev: 2 });
  });

  it('取消说明弹窗就不发请求；版本对不上时报错并自动刷新', async () => {
    bootAs('u2', '赵磊');
    let gets = 0;
    const h = setup({
      'meeting.get': () => { gets++; return detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'], confirmRev: 2 }); },
      'meeting.confirm': () => { throw new Error('主持人刚刚改过你的发言，请刷新页面、核对最新内容后再确认'); },
    });
    dialogPrompt.mockResolvedValueOnce(null);
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-seg-dispute-b"]').trigger('click');
    await flushPromises();
    expect(h.names()).not.toContain('meeting.segment.dispute');
    const before = gets;
    await w.find('[data-test="mm-action-confirm"]').trigger('click');
    await flushPromises();
    expect(w.text()).toContain('请刷新页面');
    expect(gets).toBeGreaterThan(before);
  });

  it('主持人：被标「不是我」的段可「确认就是本人」；离职的人在「发言确认」里代为确认 / 跳过；需要重新整理时右栏有一键整理', async () => {
    bootAs('u1', '李娜');
    const m = meeting({
      minutesStale: { at: 1, by: 'u1' },
      speakers: [...meeting().speakers, { label: 'S5', personId: 'u3' }],
      segments: [...meeting().segments.map((g) => (g.id === 'b' ? { ...g, disputed: { by: 'u2', at: 1 } } : g)), { id: 'f', start: 21, end: 25, speakerLabel: 'S5', text: '采购这边' }],
      confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending' }, { personId: 'u3', status: 'pending' }],
    });
    const h = setup({
      'meeting.get': () => detailOf(m, { isHost: true, isSpeaker: true, myLabels: ['S1'] }, { disputes: 1, can: { proxy: true } as any }),
      'meeting.segment.dispute.keep': () => ({ ok: true }), 'meeting.confirm.proxy': () => ({ ok: true }), 'meeting.minutes.reorganize': () => ({ note: '' }),
    });
    dialogConfirm.mockResolvedValue(true);
    dialogPrompt.mockResolvedValueOnce('已离职，联系不上');
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-dispute-note"]').text()).toContain('确认就是本人');
    expect(w.find('[data-test="mm-proxy-note"]').text()).toContain('孙浩');
    await w.find('[data-test="mm-seg-keep-b"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.segment.dispute.keep')).toEqual({ id: 'm1', segmentId: 'b' });
    // 2.2.0：打开落在当前环节「发言确认」；纪要（含「需要重新整理」）在纪要所处的环节（这时是「处理」，沿用 mm-dtab-minutes）
    expect(w.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    await w.find('[data-test="mm-dtab-minutes"]').trigger('click');
    expect(w.find('[data-test="mm-dtab-minutes"]').attributes('data-stage')).toBe('upload'); // 2.6.0 起是「上传处理」
    expect(w.find('[data-test="mm-minutes-stale"]').exists()).toBe(true);
    await w.find('[data-test="mm-minutes-stale-reorganize"]').trigger('click');
    await flushPromises();
    expect(h.names()).toContain('meeting.minutes.reorganize');
    // 发言确认页签：在职的赵磊没有代确认；离职的孙浩有
    await w.find('[data-test="mm-dtab-confirm"]').trigger('click');
    expect(w.find('[data-test="mm-proxy-confirm-u2"]').exists()).toBe(false);
    await w.find('[data-test="mm-proxy-skip-u3"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.confirm.proxy')).toEqual({ id: 'm1', personId: 'u3', mode: 'skip', note: '已离职，联系不上' });
  });
});

describe('会议详情 · 处理排队、取消、重转失败', () => {
  it('排队中：横幅和处理区都写前面还有几场，主持人能取消（先确认）', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ status: 'processing', process: { stage: 'extract', progress: 0, queued: true, log: [] }, speakers: [], segments: [], confirmations: [] });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }, { queue: { ahead: 2 }, can: { cancel: true } as any }), 'meeting.process.cancel': () => ({ ok: true }) });
    dialogConfirm.mockResolvedValue(false);
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('前面还有 2 场');
    expect(w.find('[data-test="mm-process-queued"]').text()).toContain('前面还有 2 场');
    await w.find('[data-test="mm-process-cancel"]').trigger('click');
    await flushPromises();
    expect(h.names()).not.toContain('meeting.process.cancel');
    // 用的是 App 自己的确认框，不是浏览器原生 window.confirm（B-105）
    expect(dialogConfirm).toHaveBeenLastCalledWith(expect.objectContaining({ message: expect.stringContaining('取消这场会议的处理') }));
    dialogConfirm.mockResolvedValue(true);
    await w.find('[data-test="mm-action-cancel"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.process.cancel')).toEqual({ id: 'm1' });
  });

  it('不是主持人看不到取消；重转失败恢复了原结果时给提示', async () => {
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'processing', process: { stage: 'transcribe', progress: 30, log: [] }, speakers: [], segments: [] }), {}, { queue: { ahead: 0 }, can: { cancel: false } as any }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-process-cancel"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-action-cancel"]').exists()).toBe(false);
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting({ process: { stage: 'transcribe', progress: 30, log: [], error: '转写失败的片段太多', restoredAt: 5 } }), { isHost: true }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w2.find('[data-test="mm-reprocess-restored"]').text()).toContain('转写失败的片段太多');
  });
});

describe('声纹库', () => {
  const rows = () => [
    { person: { id: 'u1', name: '李娜', deptId: 'd1' }, deptName: '运营中心', status: 'collected', consentAt: 1, enrolledAt: 1, consentBy: 'u1', consentByName: '李娜', collectedBy: 'u1', collectedByName: '李娜', autoLearn: true, extraCount: 0 },
    { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, deptName: '运营中心', status: 'collected', consentAt: 1, enrolledAt: 1, consentBy: 'u2', consentByName: '赵磊', collectedBy: 'u1', collectedByName: '李娜', autoLearn: true, extraCount: 2, quality: { speechSec: 10.5, snrDb: 28, levelDb: -18 } },
    { person: { id: 'u3', name: '孙浩', deptId: 'd1', left: true }, deptName: '运营中心', status: 'collected', consentAt: 1, enrolledAt: 1, left: true },
  ];
  const people = PEOPLE.people as MmPerson[];

  it('工具栏「现场录音」不预选人（提示先选是谁），提交按钮不可点；从行里进来才是那个人', async () => {
    bootAs('u1', '李娜', true);
    setup({ 'voiceprint.list': () => rows() });
    const w = mountIt(SettingsVoiceprint, { people, depts: PEOPLE.depts });
    await flushPromises();
    await w.find('[data-test="mm-vp-record"]').trigger('click');
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-vp-rec-pick-hint"]')).not.toBeNull();
    expect((document.body.querySelector('[data-test="mm-vp-rec-submit"]') as HTMLButtonElement).disabled).toBe(true);
    expect((document.body.querySelector('[data-test="mm-vp-rec-consent"]') as HTMLInputElement).disabled).toBe(true);
  });

  it('授权人 / 采集人、离职员工的声纹能删；管理员能删别人的补充样本、替别人关补充', async () => {
    bootAs('u1', '李娜', true);
    const h = setup({ 'voiceprint.list': () => rows(), 'voiceprint.delete': () => ({ ok: true }), 'voiceprint.samples.clear': () => ({ removed: 2 }), 'voiceprint.autoLearn.set': () => ({ autoLearn: false }) });
    const w = mountIt(SettingsVoiceprint, { people, depts: PEOPLE.depts });
    await flushPromises();
    expect(w.find('[data-test="mm-vp-who-u2"]').text()).toContain('李娜 代为采集');
    expect(w.find('[data-test="mm-vp-who-u1"]').text()).toContain('本人采集');
    expect(w.find('[data-test="mm-vp-left-u3"]').exists()).toBe(true);
    // 已离职的只有一个操作「删除（已离职）」，直接摆在行里、没有「⋯」
    expect(w.find('[data-test="mm-vp-more-u3"]').exists()).toBe(false);
    await w.find('[data-test="mm-vp-del-u3"]').trigger('click');
    await flushPromises();
    expect(h.last('voiceprint.delete')).toEqual({ personId: 'u3' });
    // 其余操作在「⋯」菜单里（2.1.1）：行里只摆「现场重录」
    const menuItem = async (personId: string, dt: string): Promise<HTMLElement | null> => {
      if (!document.body.querySelector(`[data-test="mm-vp-menu-${personId}"]`)) {
        await w.find(`[data-test="mm-vp-more-${personId}"]`).trigger('click');
        await flushPromises();
      }
      return document.body.querySelector<HTMLElement>(`[data-test="mm-vp-menu-${personId}"] [data-test="${dt}"]`);
    };
    expect(w.find('[data-test="mm-vp-row-u2"] [data-test="mm-vp-rec-u2"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-vp-row-u2"] [data-test="mm-vp-samples-clear-u2"]').exists()).toBe(false);
    (await menuItem('u2', 'mm-vp-samples-clear-u2'))!.click();
    await flushPromises();
    expect(h.last('voiceprint.samples.clear')).toEqual({ personId: 'u2' });
    (await menuItem('u2', 'mm-vp-learn-off-u2'))!.click();
    await flushPromises();
    expect(h.last('voiceprint.autoLearn.set')).toEqual({ enabled: false, personId: 'u2' });
    // 管理员不能替别人「开」：u3（已离职）没有开关入口，u1 是本人走本人开关
    expect(document.body.querySelector('[data-test="mm-vp-learn-off-u3"]')).toBeNull();
    expect(await menuItem('u1', 'mm-vp-learn-toggle')).not.toBeNull();
  });

  describe('现场录音（VoiceRecorder）· 等麦克风权限的那一会儿（审查 R7）', () => {
    /** 假的麦克风与录音器：getUserMedia 先挂着（系统权限框还开着），grant() 才放行 */
    function fakeMic() {
      const streams: Array<{ stopped: boolean; getTracks: () => Array<{ stop: () => void }> }> = [];
      const waiting: Array<() => void> = [];
      const recorders: FakeRecorder[] = [];
      class FakeRecorder {
        state = 'inactive';
        mimeType = 'audio/webm';
        ondataavailable: ((ev: unknown) => void) | null = null;
        onstop: (() => void) | null = null;
        constructor(public stream: unknown) { recorders.push(this); }
        static isTypeSupported(): boolean { return true; }
        start(): void { this.state = 'recording'; }
        stop(): void { this.state = 'inactive'; this.onstop?.(); }
      }
      const getUserMedia = vi.fn(() => new Promise((resolve) => {
        const s = { stopped: false, getTracks: () => [{ stop: () => { s.stopped = true; } }] };
        streams.push(s);
        waiting.push(() => resolve(s));
      }));
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
      (globalThis as any).MediaRecorder = FakeRecorder;
      return { getUserMedia, streams, recorders, grant: async () => { waiting.splice(0).forEach((f) => f()); await flushPromises(); } };
    }
    afterEach(() => {
      delete (globalThis as any).MediaRecorder;
      delete (navigator as any).mediaDevices;
    });

    it('权限框还开着时再点「开始录音」：按钮不可点，也不会再开一路麦克风；放行后只有一路、一个录音器', async () => {
      const mic = fakeMic();
      const w = mountIt(VoiceRecorder, { script: '请朗读这段话' });
      const btn = w.find('[data-test="mm-rec-start"]');
      await btn.trigger('click');
      await btn.trigger('click');
      btn.element.dispatchEvent(new Event('click')); // 双击的第二下已经在路上（绕过禁用）：也不再开
      await flushPromises();
      expect(mic.getUserMedia).toHaveBeenCalledTimes(1);
      expect(btn.attributes('disabled')).toBeDefined();
      await mic.grant();
      expect(mic.recorders).toHaveLength(1);
      expect(mic.recorders[0]!.state).toBe('recording');
      expect(w.find('[data-test="mm-rec-stop"]').exists()).toBe(true);
      // 停止后能重录（不会一直卡在「正在打开」）
      await w.find('[data-test="mm-rec-stop"]').trigger('click');
      await flushPromises();
      expect(mic.streams[0]!.stopped).toBe(true);
      expect(w.find('[data-test="mm-rec-start"]').attributes('disabled')).toBeUndefined();
      await w.find('[data-test="mm-rec-start"]').trigger('click');
      expect(mic.getUserMedia).toHaveBeenCalledTimes(2);
      await mic.grant();
      expect(mic.recorders).toHaveLength(2);
    });

    it('还在等权限时面板关了：权限给了以后马上把麦克风放掉，不开始录', async () => {
      const mic = fakeMic();
      const w = mount(VoiceRecorder, { props: { script: '请朗读这段话' }, global: { plugins: [createPinia()], mocks: { $t } } });
      await w.find('[data-test="mm-rec-start"]').trigger('click');
      w.unmount();
      await mic.grant();
      expect(mic.streams).toHaveLength(1);
      expect(mic.streams[0]!.stopped).toBe(true);
      expect(mic.recorders).toHaveLength(0);
    });

    it('没给麦克风权限：提示原因，按钮恢复可点', async () => {
      const getUserMedia = vi.fn(async () => { throw Object.assign(new Error('denied'), { name: 'NotAllowedError' }); });
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
      const w = mountIt(VoiceRecorder, { script: '请朗读这段话' });
      await w.find('[data-test="mm-rec-start"]').trigger('click');
      await flushPromises();
      expect(w.find('[data-test="mm-rec-error"]').text()).toContain('没有麦克风权限');
      expect(w.find('[data-test="mm-rec-start"]').attributes('disabled')).toBeUndefined();
    });
  });
});

describe('会议详情 · 主持人离职换主持人（2.16.0）', () => {
  it('能换的人看到提示条：选在职的人、点更换，调 meeting.host.set；离职的原主持人不在候选里；不能换的人看不到', async () => {
    bootAs('u2', '赵磊');
    const m = meeting({ hostId: 'u3', status: 'pending_assign' });
    let can = true;
    const h = setup({
      'meeting.get': () => detailOf(m, { isHost: false, isSpeaker: false, myLabels: [] }, { can: { changeHost: can } as any }),
      'meeting.host.set': () => ({ ...m, hostId: 'u1' }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const bar = w.find('[data-test="mm-change-host"]');
    expect(bar.text()).toContain('孙浩');
    expect((w.find('[data-test="mm-change-host-submit"]').element as HTMLButtonElement).disabled).toBe(true);
    await w.find('[data-test="mm-change-host-select"]').trigger('focus');
    await flushPromises();
    expect(document.body.querySelector('[data-test="mm-change-host-select-opt-u3"]')).toBeNull();
    (document.body.querySelector('[data-test="mm-change-host-select-opt-u1"]') as HTMLElement).click();
    await flushPromises();
    can = false;
    await w.find('[data-test="mm-change-host-submit"]').trigger('click');
    await flushPromises();
    expect(h.last('meeting.host.set')).toEqual({ id: 'm1', hostId: 'u1' });
    expect(w.find('[data-test="mm-change-host"]').exists()).toBe(false);
  });
});

describe('会议详情 · 指认 / 更正发言人收进提示条右侧按钮的弹窗（2026-12-02）', () => {
  const pendingAssign = () => meeting({
    status: 'pending_assign', confirmations: [],
    speakers: [{ label: 'S1', personId: 'u1', matchedBy: 'voiceprint', score: 0.8 }, { label: 'S2' }],
    segments: [{ id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' }, { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '我来讲进度' }],
  });

  it('待指认（主持人）：纪要内容里不再内嵌指认面板；底部操作条「指认发言人」打开弹窗（2.4.0 起按钮不在提示条里）；Esc / 点遮罩 / × 关闭', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(pendingAssign(), { isHost: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-speaker-assign"]').exists()).toBe(false);
    expect(document.body.querySelector('[data-test="mm-speaker-dialog"]')).toBeNull();
    expect(w.find('[data-test="mm-meeting-banner"] button').exists()).toBe(false);
    const btn = w.find('[data-test="mm-meeting-dock"] [data-test="mm-action-openSpeakers"]');
    expect(btn.text()).toBe('指认发言人');
    expect(btn.classes()).toContain('primary');
    let dlg = await openSpeakers(w);
    expect(dlg.text()).toContain('指认发言人');
    expect(dlg.text()).toContain('客户沟通会');
    expect(dlg.find('[data-test="mm-speaker-S2"]').exists()).toBe(true);
    // 弹窗里面板不再折叠、不重复标题
    expect(dlg.find('[data-test="mm-speaker-toggle"]').exists()).toBe(false);
    expect(dlg.find('.mm-sa__head h4').exists()).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(w.findComponent(SpeakerAssignDialog).exists()).toBe(false);
    dlg = await openSpeakers(w);
    (document.body.querySelector('[data-test="mm-speaker-dialog"]') as HTMLElement).click();
    await flushPromises();
    expect(w.findComponent(SpeakerAssignDialog).exists()).toBe(false);
    // 2.5.1（「这个常驻的底部的不要」）：回看别的环节时没有底部操作条；回到当前环节照旧能打开
    // 2.6.0：待指认算「发言确认」这一格（「这个提示移动到发言人确认节点下展示」），纪要在「上传处理」
    expect(w.find('[data-test="mm-dtab-confirm"]').classes()).toContain('on');
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('请先指认');
    await w.find('[data-test="mm-dtab-minutes"]').trigger('click');
    expect(w.find('[data-test="mm-meeting-dock"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    await w.find('[data-test="mm-dtab-confirm"]').trigger('click');
    dlg = await openSpeakers(w);
    expect(dlg.exists()).toBe(true);
  });

  it('全部指认完、会议进入发言确认：弹窗自动关，提示条换成确认进度，底部操作条多一个「更正发言人」', async () => {
    bootAs('u1', '李娜');
    let current = pendingAssign();
    setup({
      'meeting.get': () => detailOf(current, { isHost: true }),
      'meeting.speaker.mark': () => {
        current = meeting({ ...current, status: 'pending_confirm', speakers: [current.speakers[0]!, { label: 'S2', kind: 'ignored' }], confirmations: [{ personId: 'u1', status: 'pending' }] });
        return { ok: true };
      },
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const dlg = await openSpeakers(w);
    await dlg.find('[data-test="mm-speaker-mode-ignored-S2"]').trigger('click');
    await dlg.find('[data-test="mm-speaker-ign-save-S2"]').trigger('click');
    await flushPromises();
    await flushPromises();
    expect(w.findComponent(SpeakerAssignDialog).exists()).toBe(false);
    const banner = w.find('[data-test="mm-meeting-banner"]');
    expect(banner.text()).not.toContain('没认出来');
    expect(banner.find('button').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-dock"] [data-test="mm-action-openSpeakers"]').text()).toBe('更正发言人');
  });

  it('更正发言人：只给主持人、项目进行中；发言确认 / 终审都有；弹窗标题是「更正发言人」', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'pending_review', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }] }), { isHost: true }) });
    let w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-action-approve"]').exists()).toBe(true);
    const dlg = await openSpeakers(w);
    expect(dlg.find('h3').text()).toBe('更正发言人');
    expect(dlg.find('[data-test="mm-speaker-S1"]').exists()).toBe(true);
    w.unmount();
    // 不是主持人：没有按钮
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'] }) });
    w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-action-openSpeakers"]').exists()).toBe(false);
    // 项目结项中（只读）：主持人也没有
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting(), { isHost: true }, { projectStatus: 'closing' }) });
    w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-action-openSpeakers"]').exists()).toBe(false);
    // 已定稿：没有
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'finalized' }), { isHost: true }) });
    w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-action-openSpeakers"]').exists()).toBe(false);
  });

  it('换到另一场会议：弹窗关掉', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': (p: any) => detailOf({ ...pendingAssign(), id: p.id }, { isHost: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await openSpeakers(w);
    await w.setProps({ meetingId: 'm2' });
    await flushPromises();
    expect(w.findComponent(SpeakerAssignDialog).exists()).toBe(false);
  });
});
