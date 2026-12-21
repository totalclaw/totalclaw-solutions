// @vitest-environment happy-dom
/**
 * 会议智能管理 2.5.0：统一会议助手（工作台右侧固定的会话窗口）。
 *   - 和真页面一起挂（会议详情 / 项目总结）：正在看什么、预览在页面上、底部「应用 / 放弃」、引用定位；
 *   - 和假宿主一起挂：发言原文（逐段勾选、等回复时被改过的段不套、问要不要重新确认）、执行方案（回填 / 等回复时清单又改过不套 / 撤销）；
 *   - 动作：先给确认卡，点了才执行（催办的话能改、取消、出错留着能再点）；
 *   - 竞态：接着改时放弃 → 那一句作废；已保存的内容被别处改了 → 草稿作废；离开页面 → 草稿作废；重新生成 → 总结草稿作废。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setAccountStorageScope } from '../../utils/accountStorageScope';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { reactive } from 'vue';
import { createPinia } from 'pinia';
import type { MmMeeting, MmProject } from '../../../shared/meetingMgmt/types';

// 页面确认框：默认点「确定」；个别用例改成取消
const dlg = vi.hoisted(() => ({ ok: true }));
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => dlg.ok), prompt: vi.fn(async () => '') }) }));

import MeetingAssistant from './MeetingAssistant.vue';
import MeetingDetail from './MeetingDetail.vue';
import ProjectSummary from './ProjectSummary.vue';
import { assistBus, findPageOp, resetAssistBus, useAssistFocus, type AssistMeetingHost, type AssistPlanHost } from './assistBus';
import { assistantHistoryKey, mmBoot, mmNav, resetMmSession } from './shared';
import { clearPeopleCache, type MmMeetingDetail } from './meetingUi';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const PEOPLE = { depts: [{ id: 'd1', name: '运营中心', leaderIds: [] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }] };

type Handlers = Record<string, (p: any) => unknown>;
let wrappers: VueWrapper[] = [];
let listeners: Array<(ev: any) => void> = [];
function setup(handlers: Handlers) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action] ?? (action === 'people.list' ? () => PEOPLE : undefined);
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  listeners = [];
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: (cb: (ev: any) => void) => { listeners.push(cb); return () => { listeners = listeners.filter((x) => x !== cb); }; } } } };
  return {
    calls,
    sent: (a: string) => calls.filter((c) => c[0] === a).map((c) => c[1]),
    emitEvent: (ev: any) => listeners.forEach((cb) => cb(ev)),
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
    org: { source: 'demo', deptCount: 1, peopleCount: 2 },
    settings: { adminIds: [], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
}
afterEach(() => {
  setAccountStorageScope(null);
  localStorage.clear();
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  resetMmSession();
  clearPeopleCache();
  resetAssistBus();
  document.body.innerHTML = '';
  vi.useRealTimers();
  dlg.ok = true;
});

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '客户沟通会', time: Date.now(), source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2'],
    createdBy: 'u1', createdAt: 0, status: 'pending_review', files: [{ id: 'f', name: 'a.m4a', kind: 'audio', size: 1, path: '/x', uploadedAt: 0 }],
    speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }],
    segments: [
      { id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' },
      { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '接口文档我周五前给' },
      { id: 'c', start: 9, end: 12, speakerLabel: 'S1', text: '好的' },
    ],
    topics: [{ id: 'tp_1', title: '进度', segmentIds: ['a', 'b'] }, { id: 'tp_2', title: '预算', segmentIds: ['c'] }], decisions: [], summaryLines: ['定了接口文档时间'],
    confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }], taskIds: [], ...over,
  } as MmMeeting;
}
function detailOf(m: MmMeeting, my: Partial<MmMeetingDetail['my']> = {}): MmMeetingDetail {
  return {
    meeting: m, projectName: '数字化工厂一期', projectStatus: 'active',
    names: { u1: { name: '李娜', deptName: '运营中心' }, u2: { name: '赵磊', deptName: '运营中心' } },
    my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: ['S1'], ...my },
    confirm: { done: 2, total: 2 }, tasks: [],
  };
}
const $ = (w: VueWrapper, t: string) => w.find(`[data-test="${t}"]`);
async function say(asst: VueWrapper, text: string) {
  await $(asst, 'mm-assistant-input').setValue(text);
  await $(asst, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
  await flushPromises();
}
function lastReq(h: ReturnType<typeof setup>) {
  return h.sent('assist.chat').at(-1);
}

// ─────────────────────────────────────────────────────────────
describe('和会议详情一起：问会议、改纪要（预览在会议纪要里）', () => {
  async function both(handlers: Handlers, m = meeting(), my: Partial<MmMeetingDetail['my']> = {}) {
    bootAs('u1', '李娜');
    let cur = detailOf(m, my);
    const h = setup({ 'meeting.get': () => cur, ...handlers });
    const detail = mountIt(MeetingDetail, { meetingId: 'm1' });
    const asst = mountIt(MeetingAssistant);
    await flushPromises();
    return { h, detail, asst, setDetail: (d: MmMeetingDetail) => { cur = d; } };
  }

  it('报「正在看会议」；问一句带上正在看什么、能预览的地方、已保存的纪要；引用点了在会议里定位；Shift+回车不发', async () => {
    const { h, detail, asst } = await both({
      'assist.chat': () => ({ kind: 'meeting_answer', meetingId: 'm1', meetingTitle: '客户沟通会', answer: { answer: '赵磊负责，周五前给', citations: [{ segmentId: 'b', quote: '接口文档我周五前给' }], noAnswer: false } }),
    });
    expect($(asst, 'mm-assistant-focus').text()).toBe('正在看：会议「客户沟通会」');
    await $(asst, 'mm-assistant-input').setValue('接口文档谁负责？');
    await $(asst, 'mm-assistant-input').trigger('keydown', { key: 'Enter', shiftKey: true });
    await flushPromises();
    expect(h.sent('assist.chat')).toEqual([]);
    await $(asst, 'mm-assistant-input').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(lastReq(h)).toEqual({
      message: '接口文档谁负责？', focus: { meetingId: 'm1' }, history: [], targets: ['minutes', 'transcript'],
      drafts: { minutes: { summaryLines: ['定了接口文档时间'], topics: [{ title: '进度', segmentIds: ['a', 'b'] }, { title: '预算', segmentIds: ['c'] }] } },
      // 2.14.0：页面上现在能替人点的按钮（这里会议页报的环节按钮）
      pageOps: expect.any(Array),
    });
    expect($(asst, 'mm-assistant-answer').text()).toBe('赵磊负责，周五前给');
    expect($(asst, 'mm-assistant-cite-b').text()).toContain('赵磊');
    await $(asst, 'mm-assistant-cite-b').trigger('click');
    await flushPromises();
    expect($(detail, 'mm-seg-b').classes()).toContain('hl');
    // 第二问：带上上一轮
    await say(asst, '预算呢？');
    expect(lastReq(h).history).toEqual([{ role: 'user', text: '接口文档谁负责？' }, { role: 'assistant', text: '赵磊负责，周五前给' }]);
  });

  it('改纪要：会议纪要里预览（还没保存）→ 接着改带草稿 → 底部「应用」一次保存摘要和议题；应用后的刷新不算「别处改过」', async () => {
    let n = 0;
    const { h, detail, asst, setDetail } = await both({
      'assist.chat': () => (++n === 1
        ? { kind: 'minutes', meetingId: 'm1', revision: { reply: '合并成一个议题。', topics: [{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] } }
        : { kind: 'minutes', meetingId: 'm1', revision: { reply: '摘要改短了。', summaryLines: ['都定了'] } }),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    await say(asst, '把两个议题合并');
    expect($(detail, 'mm-minutes-box').classes()).toContain('previewing');
    expect($(detail, 'mm-minutes-box').text()).toContain('进度和预算');
    expect($(asst, 'mm-assistant-pending').text()).toContain('议题已在会议纪要里预览');
    expect(h.sent('meeting.minutes.save')).toEqual([]);
    await say(asst, '摘要再短一点');
    expect(lastReq(h).drafts.minutes).toEqual({ summaryLines: ['定了接口文档时间'], topics: [{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] });
    expect(asst.findAll('[data-test="mm-assistant-state"]').map((x) => x.text())).toEqual(['已被下一次修改替代', '页面上是预览，还没保存']);
    await $(asst, 'mm-assistant-apply').trigger('click');
    await flushPromises();
    expect(h.sent('meeting.minutes.save')).toEqual([{ id: 'm1', summaryLines: ['都定了'], topics: [{ title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] }]);
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect($(detail, 'mm-minutes-box').classes()).not.toContain('previewing');
    // 主进程推 changed、详情刷新成刚应用的内容：不提示作废
    setDetail(detailOf(meeting({ summaryLines: ['都定了'], topics: [{ id: 'tp_9', title: '进度和预算', segmentIds: ['a', 'b', 'c'] }] })));
    h.emitEvent({ type: 'changed', scope: 'meeting', id: 'm1' });
    await new Promise((r) => setTimeout(r, 400));
    await flushPromises();
    expect(asst.text()).not.toContain('纪要刚被改过');
    expect(asst.findAll('[data-test="mm-assistant-state"]').at(-1)!.text()).toBe('已应用到纪要');
  });

  it('草稿出来后已保存的纪要被别处改了：草稿作废并说明、预览撤掉，不拿旧草稿盖新内容', async () => {
    const { h, detail, asst, setDetail } = await both({
      'assist.chat': () => ({ kind: 'minutes', meetingId: 'm1', revision: { reply: '改了。', summaryLines: ['新摘要'] } }),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    await say(asst, '摘要改短');
    expect($(asst, 'mm-assistant-pending').exists()).toBe(true);
    setDetail(detailOf(meeting({ summaryLines: ['别人改的摘要'] })));
    h.emitEvent({ type: 'changed', scope: 'meeting', id: 'm1' });
    await new Promise((r) => setTimeout(r, 400));
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect(asst.text()).toContain('纪要刚被改过');
    expect($(detail, 'mm-minutes-box').classes()).not.toContain('previewing');
    expect(h.sent('meeting.minutes.save')).toEqual([]);
  });

  it('接着改时点「放弃」：那一句也作废，回来的结果不会把草稿带回来；保存失败把原因显示出来、草稿还在', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const { h, asst } = await both({
      'assist.chat': () => (++n === 2
        ? new Promise((r) => { release = r; })
        : { kind: 'minutes', meetingId: 'm1', revision: { reply: `第${n}次。`, summaryLines: [`摘要${n}`] } }),
      'meeting.minutes.save': () => { throw new Error('会议当前状态不能改纪要'); },
    });
    await say(asst, '摘要改短');
    await $(asst, 'mm-assistant-apply').trigger('click');
    await flushPromises();
    expect($(asst, 'mm-assistant-apply-error').text()).toContain('会议当前状态不能改纪要');
    expect($(asst, 'mm-assistant-pending').exists()).toBe(true);
    await say(asst, '再短一点');
    expect($(asst, 'mm-assistant-busy').exists()).toBe(true);
    expect($(asst, 'mm-assistant-apply').attributes('disabled')).toBeDefined();
    await $(asst, 'mm-assistant-discard').trigger('click');
    expect($(asst, 'mm-assistant-busy').exists()).toBe(false);
    release({ kind: 'minutes', meetingId: 'm1', revision: { reply: '又短了。', summaryLines: ['短'] } });
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect(asst.text()).toContain('AI 正在处理的那一句也不用了');
    expect(asst.text()).not.toContain('又短了。');
    expect(h.sent('meeting.minutes.save')).toHaveLength(1);
  });

  it('等回复的时候纪要被别处改了（例如重新整理）：回来的修改是按旧内容写的，不预览、不能应用（独立审查发现）', async () => {
    let release: (v: unknown) => void = () => {};
    const { h, detail, asst, setDetail } = await both({
      'assist.chat': () => new Promise((r) => { release = r; }),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    await say(asst, '摘要改短');
    setDetail(detailOf(meeting({ summaryLines: ['重新整理后的摘要'] })));
    h.emitEvent({ type: 'changed', scope: 'meeting', id: 'm1' });
    await new Promise((r) => setTimeout(r, 400));
    await flushPromises();
    release({ kind: 'minutes', meetingId: 'm1', revision: { reply: '改短了。', summaryLines: ['按旧内容改的'] } });
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect($(asst, 'mm-assistant-apply').exists()).toBe(false);
    expect(asst.text()).toContain('等回复的时候纪要被改过了');
    expect($(detail, 'mm-minutes-box').classes()).not.toContain('previewing');
    expect(h.sent('meeting.minutes.save')).toEqual([]);
  });

  it('助手卸载（换身份）：页面上的预览撤掉，路上的回复不再处理', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const { detail, asst } = await both({
      'assist.chat': () => (++n === 1 ? { kind: 'minutes', meetingId: 'm1', revision: { reply: '改了。', summaryLines: ['新摘要'] } } : new Promise((r) => { release = r; })),
    });
    await say(asst, '摘要改短');
    expect($(detail, 'mm-minutes-box').classes()).toContain('previewing');
    await say(asst, '再短一点');
    asst.unmount();
    wrappers = wrappers.filter((w) => w !== asst);
    await flushPromises();
    expect(assistBus.minutesPreview).toBeNull();
    expect($(detail, 'mm-minutes-box').classes()).not.toContain('previewing');
    release({ kind: 'minutes', meetingId: 'm1', revision: { reply: '又改了。', summaryLines: ['更短'] } });
    await flushPromises();
    expect(assistBus.minutesPreview).toBeNull();
  });

  it('对话记录只带同一个对象的：换了会议，上一场的问答不带给后台（独立审查发现）', async () => {
    const { h, asst } = await both({
      'assist.chat': () => ({ kind: 'text', text: '好的' }),
    });
    await say(asst, '这场定了什么？');
    const Reporter = { props: ['f'], setup(p: any) { useAssistFocus(() => p.f); return () => null; } };
    const r = mountIt(Reporter, { f: { meetingId: 'm2', label: '会议「B」' } });
    await flushPromises();
    await say(asst, '这场呢？');
    expect(lastReq(h).focus.meetingId).toBe('m2');
    expect(lastReq(h).history).toEqual([]);
    r.unmount();
    wrappers = wrappers.filter((w) => w !== r);
    await flushPromises();
    await say(asst, '回到第一场再问');
    expect(lastReq(h).history).toEqual([{ role: 'user', text: '这场定了什么？' }, { role: 'assistant', text: '好的' }]);
  });

  it('离开这场会议（详情卸载）：没应用的修改作废并说一句；回复到时已不在会议：不预览', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const { detail, asst } = await both({
      'assist.chat': () => (++n === 1
        ? { kind: 'minutes', meetingId: 'm1', revision: { reply: '改了。', summaryLines: ['新摘要'] } }
        : new Promise((r) => { release = r; })),
    });
    await say(asst, '摘要改短');
    await say(asst, '再改一下');
    detail.unmount();
    wrappers = wrappers.filter((x) => x !== detail);
    await flushPromises();
    expect(assistBus.meeting).toBe(null);
    expect(asst.text()).toContain('离开了那场会议');
    expect(assistBus.minutesPreview).toBe(null);
    release({ kind: 'minutes', meetingId: 'm1', revision: { reply: '改好了。', summaryLines: ['x'] } });
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect(asst.text()).toContain('你已经离开了这场会议');
  });

  it('不是主持人：示例里没有「改摘要」（能不能改以后台为准）；问照样能问', async () => {
    const { asst } = await both({}, meeting(), { isHost: false, myLabels: ['S2'] });
    const ex = asst.findAll('.mm-mchat__ex').map((x) => x.text());
    expect(ex).toContain('会上定了哪些事？');
    expect(ex).not.toContain('把摘要改得更简短');
  });
});

// ─────────────────────────────────────────────────────────────
describe('发言原文（终审之前）：逐段看改了哪儿，勾掉不要的，「应用到发言」才保存', () => {
  function fakeMeeting(over: Partial<AssistMeetingHost> = {}) {
    const texts: Record<string, string> = { a: '开会', b: '接口文档我周五前给', c: '好的' };
    const host: AssistMeetingHost = {
      meetingId: 'm1', title: () => '客户沟通会',
      savedMinutes: () => ({ summaryLines: [], topics: [] }),
      segText: (id) => texts[id] ?? null,
      askReconfirm: vi.fn(async (ids: string[]) => Object.fromEntries(ids.map((id) => [id, id === 'b']))),
      revealMinutes: vi.fn(), jump: vi.fn(), segLabel: (id) => `S · ${id}`, canReviseMinutes: () => true,
      ...over,
    };
    assistBus.meeting = host;
    return { host, texts };
  }
  const EDITS = [
    { segmentId: 'a', before: '开会', after: '现在开会', speakerName: '李娜', start: 0 },
    { segmentId: 'b', before: '接口文档我周五前给', after: '接口文档我下周五前给', speakerName: '赵磊', start: 4 },
  ];

  it('对比标出改了哪儿；勾掉一段只应用另一段；带上每段要不要请发言人重新确认', async () => {
    bootAs('u1', '李娜');
    const { host } = fakeMeeting();
    const h = setup({
      'assist.chat': () => ({ kind: 'transcript', meetingId: 'm1', reply: '改了 2 段。', edits: EDITS, skipped: [] }),
      'assist.transcript.apply': () => ({ ok: true }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '把周五改成下周五，开会前加现在');
    expect(lastReq(h).targets).toEqual(['minutes', 'transcript']);
    const card = $(asst, 'mm-assistant-edits');
    expect(card.findAll('ins').map((x) => x.text())).toEqual(['现在', '下']);
    expect(h.sent('assist.transcript.apply')).toEqual([]);
    await $(asst, 'mm-assistant-edit-on-a').setValue(false);
    await $(asst, 'mm-assistant-transcript-apply').trigger('click');
    await flushPromises();
    expect(host.askReconfirm).toHaveBeenCalledWith(['b']);
    expect(h.sent('assist.transcript.apply')).toEqual([{ id: 'm1', edits: [{ segmentId: 'b', text: '接口文档我下周五前给', reconfirm: true }] }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('已应用到发言');
  });

  it('等回复的时候某段被手动改过：那段不套并说明；全都被改过就不保存', async () => {
    bootAs('u1', '李娜');
    const { texts } = fakeMeeting();
    const h = setup({
      'assist.chat': () => ({ kind: 'transcript', meetingId: 'm1', reply: '改了 2 段。', edits: EDITS, skipped: [] }),
      'assist.transcript.apply': () => ({ ok: true }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '改一下');
    texts.a = '手动改过的';
    await $(asst, 'mm-assistant-transcript-apply').trigger('click');
    await flushPromises();
    expect(h.sent('assist.transcript.apply')[0].edits.map((e: any) => e.segmentId)).toEqual(['b']);
    expect(asst.text()).toContain('1 段等回复的时候被改过，没有套用');
    await say(asst, '再改');
    texts.b = '也被改了';
    texts.a = '还是被改了';
    await asst.findAll('[data-test="mm-assistant-transcript-apply"]').at(-1)!.trigger('click');
    await flushPromises();
    expect(h.sent('assist.transcript.apply')).toHaveLength(1);
    expect(asst.text()).toContain('这些发言在等回复的时候已经被改过了');
  });

  it('问要不要重新确认时点了取消：什么都不存；服务端拒绝（已进终审）把原因写在卡片里', async () => {
    bootAs('u1', '李娜');
    const { host } = fakeMeeting();
    (host.askReconfirm as any).mockResolvedValueOnce(null);
    const h = setup({
      'assist.chat': () => ({ kind: 'transcript', meetingId: 'm1', reply: '改了。', edits: [EDITS[1]], skipped: [] }),
      'assist.transcript.apply': () => { throw new Error('会议已经进入终审，助手不能再改发言原文；需要改请在发言里手动修改'); },
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '改一下');
    await $(asst, 'mm-assistant-transcript-apply').trigger('click');
    await flushPromises();
    expect(h.sent('assist.transcript.apply')).toEqual([]);
    expect($(asst, 'mm-assistant-transcript-apply').exists()).toBe(true);
    await $(asst, 'mm-assistant-transcript-apply').trigger('click');
    await flushPromises();
    expect(asst.text()).toContain('会议已经进入终审');
    expect($(asst, 'mm-assistant-transcript-apply').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────
describe('执行方案：改好的直接填进清单（还没保存），可撤销；动作先确认再执行', () => {
  function fakePlan(over: Partial<AssistPlanHost> = {}) {
    let items = [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-10' }];
    let undoable = false;
    const host: AssistPlanHost = {
      meetingId: 'm1',
      draft: () => ({ items: items.map((x) => ({ ...x })), summary: '概述' }),
      apply: vi.fn((v) => { items = v.items as typeof items; undoable = true; }),
      undo: vi.fn(() => { undoable = false; }),
      canUndo: () => undoable,
      dispatch: vi.fn(async () => true),
      problemText: () => '',
      ...over,
    };
    assistBus.plan = host;
    return { host, edit: () => { items = [{ ...items[0]!, title: '手动改的' }]; } };
  }
  const PLAN_REPLY = { kind: 'plan', meetingId: 'm1', revision: { ok: true, reply: '截止日推后了。', items: [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '清单', due: '2026-12-17' }], summary: '概述', changes: ['第 1 项截止日 12-10 → 12-17'], changedIds: ['pi_1'], skipped: [] } };

  it('回填清单 + 说改了什么 + 撤销；带上清单草稿', async () => {
    bootAs('u1', '李娜');
    const { host } = fakePlan();
    const h = setup({ 'assist.chat': () => PLAN_REPLY });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '截止日推后一周');
    expect(lastReq(h).targets).toEqual(['plan']);
    expect(lastReq(h).drafts.plan.items[0].due).toBe('2026-12-10');
    expect(host.apply).toHaveBeenCalledWith({ items: PLAN_REPLY.revision.items, summary: '概述', changedIds: ['pi_1'] });
    expect(asst.text()).toContain('第 1 项截止日 12-10 → 12-17');
    await $(asst, 'mm-assistant-plan-undo').trigger('click');
    expect(host.undo).toHaveBeenCalled();
    expect(asst.text()).toContain('已撤销');
  });

  it('等回复的时候清单又改过 / 离开了方案：不套，说一句', async () => {
    bootAs('u1', '李娜');
    let release: (v: unknown) => void = () => {};
    const { host, edit } = fakePlan();
    setup({ 'assist.chat': () => new Promise((r) => { release = r; }) });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '截止日推后一周');
    edit();
    release(PLAN_REPLY);
    await flushPromises();
    expect(host.apply).not.toHaveBeenCalled();
    expect(asst.text()).toContain('等回复的时候任务清单又改过了');
    await say(asst, '截止日推后一周');
    assistBus.plan = null;
    release(PLAN_REPLY);
    await flushPromises();
    expect(asst.text()).toContain('你已经离开了执行方案');
  });

  it('确认并下发：先出确认卡，点了才调方案宿主；取消就不做（2.15.0 起没有「生成AI分析建议」）', async () => {
    bootAs('u1', '李娜');
    const { host } = fakePlan();
    setup({ 'assist.chat': () => ({ kind: 'action', action: { type: 'dispatch_plan', meetingId: 'm1', meetingTitle: '客户沟通会', count: 1 } }) });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '确认方案下发吧');
    expect($(asst, 'mm-assistant-action-dispatch_plan').text()).toContain('确认后将生成 1 项任务');
    expect(host.dispatch).not.toHaveBeenCalled();
    await $(asst, 'mm-assistant-action-cancel').trigger('click');
    expect(host.dispatch).not.toHaveBeenCalled();
    expect($(asst, 'mm-assistant-state').text()).toBe('取消了');
    await say(asst, '确认方案下发吧');
    await asst.findAll('[data-test="mm-assistant-action-run"]').at(-1)!.trigger('click');
    await flushPromises();
    expect(host.dispatch).toHaveBeenCalledTimes(1);
    expect(asst.text()).toContain('方案已确认，任务已下发');
    expect(asst.text()).not.toContain('生成AI分析建议');
  });

  it('下发卡上的条数按现在的清单算：出卡后清单又加了一项，卡上跟着变（独立审查发现）', async () => {
    bootAs('u1', '李娜');
    let items = [{ id: 'pi_1', deptId: 'd1', title: '设备清单', standard: '', due: '2026-12-10' }];
    const plan = reactive({ items });
    assistBus.plan = {
      meetingId: 'm1', draft: () => ({ items: plan.items.map((x) => ({ ...x })), summary: '' }), apply: vi.fn(), undo: vi.fn(), canUndo: () => false,
      dispatch: vi.fn(async () => true), problemText: () => '',
    };
    setup({ 'assist.chat': () => ({ kind: 'action', action: { type: 'dispatch_plan', meetingId: 'm1', meetingTitle: '客户沟通会', count: 1 } }) });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '下发吧');
    expect($(asst, 'mm-assistant-action-dispatch_plan').text()).toContain('确认后将生成 1 项任务');
    plan.items = [...plan.items, { id: 'pi_2', deptId: 'd1', title: '供应商比价', standard: '', due: '2026-12-20' }];
    await flushPromises();
    expect($(asst, 'mm-assistant-action-dispatch_plan').text()).toContain('确认后将生成 2 项任务');
    items = [];
  });

  it('下发前方案有没填完的：不下发，原因写在卡片上，按钮还能再点', async () => {
    bootAs('u1', '李娜');
    const { host } = fakePlan({ problemText: () => '还有没填完的任务，先补齐再确认' });
    setup({ 'assist.chat': () => ({ kind: 'action', action: { type: 'dispatch_plan', meetingId: 'm1', meetingTitle: '客户沟通会', count: 1 } }) });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '下发');
    await $(asst, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(host.dispatch).not.toHaveBeenCalled();
    expect($(asst, 'mm-assistant-action-error').text()).toContain('还有没填完的任务');
    expect($(asst, 'mm-assistant-action-run').attributes('disabled')).toBeUndefined();
  });
});

// ─────────────────────────────────────────────────────────────
describe('动作：催办、改关联', () => {
  it('催办：附上的话可以改；清空了不让点；点了走 followup.nudge；出错留着能再点', async () => {
    bootAs('u1', '李娜');
    let fail = true;
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: { type: 'nudge', followupId: 'f1', title: '接口文档', targetNames: ['赵磊'], hint: '已经 3 天没动', facts: ['截止 12-12'], message: '赵磊，接口文档进展如何？' } }),
      'followup.nudge': () => { if (fail) { fail = false; throw new Error('刚催过，过一会儿再催'); } return { sent: 1 }; },
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '催一下赵磊');
    const box = $(asst, 'mm-assistant-nudge-msg');
    expect((box.element as HTMLTextAreaElement).value).toBe('赵磊，接口文档进展如何？');
    await box.setValue('  ');
    expect($(asst, 'mm-assistant-action-run').attributes('disabled')).toBeDefined();
    await box.setValue('赵磊，周五前能给吗？');
    await $(asst, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect($(asst, 'mm-assistant-action-error').text()).toContain('刚催过');
    await $(asst, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(h.sent('followup.nudge')).toEqual([{ id: 'f1', note: '赵磊，周五前能给吗？' }, { id: 'f1', note: '赵磊，周五前能给吗？' }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('已催办，通知了 1 人');
    // 带给后台的对话记录里写明已执行
    await say(asst, '好');
    expect(lastReq(h).history.at(-1)).toEqual({ role: 'assistant', text: '催办「接口文档」（已执行）' });
  });

  it('改任务关联 / 会议关联：确认卡写清改成什么；点了走原来的动作', async () => {
    bootAs('u1', '李娜');
    let n = 0;
    const h = setup({
      'assist.chat': () => (++n === 1
        ? { kind: 'action', action: { type: 'link_task', taskId: 't1', taskTitle: '设备清单', projectId: 'p2', projectName: '华东扩产' } }
        : { kind: 'action', action: { type: 'link_meeting_projects', meetingId: 'm1', meetingTitle: '客户沟通会', projectIds: ['p1', 'p2'], projectNames: ['一期', '华东扩产'], beforeNames: ['一期'] } }),
      'task.link': () => ({ ok: true }),
      'meeting.projects.set': () => ({ ok: true }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '这个任务归到华东扩产');
    expect($(asst, 'mm-assistant-action-link_task').text()).toContain('所属项目改为：华东扩产');
    expect($(asst, 'mm-assistant-action-link_task').text()).not.toContain('来源会议');
    await $(asst, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(h.sent('task.link')).toEqual([{ id: 't1', projectId: 'p2' }]);
    await say(asst, '会议也关联华东扩产');
    expect($(asst, 'mm-assistant-action-link_meeting_projects').text()).toContain('一期 → 一期、华东扩产');
    await asst.findAll('[data-test="mm-assistant-action-run"]').at(-1)!.trigger('click');
    await flushPromises();
    expect(h.sent('meeting.projects.set')).toEqual([{ id: 'm1', projectIds: ['p1', 'p2'] }]);
  });
  // 2.6.0「确认发言、终审、审核进度、裁决异议 这些你都能做」—— 只对正在看的，先出确认卡，点了才执行；走页面上同一个动作
  it('确认发言 / 终审：卡片写清后果；点了才调 meeting.confirm（带版本）/ meeting.review.approve', async () => {
    bootAs('u1', '李娜');
    let n = 0;
    const h = setup({
      'assist.chat': () => (++n === 1
        ? { kind: 'action', action: { type: 'confirm_speech', meetingId: 'm1', meetingTitle: '周例会', rev: 2, segments: 5 } }
        : { kind: 'action', action: { type: 'approve_minutes', meetingId: 'm1', meetingTitle: '周例会', stale: true } }),
      'meeting.confirm': () => ({ ok: true }),
      'meeting.review.approve': () => ({ ok: true }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '我的发言没问题，确认');
    const card = $(asst, 'mm-assistant-action-confirm_speech');
    expect(card.text()).toContain('确认你在「周例会」的发言');
    expect(card.text()).toContain('5 段发言');
    expect(h.sent('meeting.confirm')).toEqual([]);
    await $(asst, 'mm-assistant-action-run').trigger('click');
    await flushPromises();
    expect(h.sent('meeting.confirm')).toEqual([{ id: 'm1', rev: 2 }]);
    expect($(asst, 'mm-assistant-state').text()).toBe('已确认你的发言');
    await say(asst, '终审通过');
    const ap = $(asst, 'mm-assistant-action-approve_minutes');
    expect(ap.find('[data-test="mm-assistant-approve-stale"]').exists()).toBe(true);
    expect(ap.find('[data-test="mm-assistant-action-run"]').text()).toBe('仍然审核通过');
    // 取消不执行
    await ap.find('[data-test="mm-assistant-action-cancel"]').trigger('click');
    await flushPromises();
    expect(h.sent('meeting.review.approve')).toEqual([]);
  });

  it('审核进度：驳回要写原因才能点；通过直接点', async () => {
    bootAs('u1', '李娜');
    let n = 0;
    const h = setup({
      'assist.chat': () => (++n === 1
        ? { kind: 'action', action: { type: 'review_progress', taskId: 't1', taskTitle: '夹具到位', decision: 'reject', byName: '赵磊', kind: 'progress', percent: 60, note: '到了一半', reason: '' } }
        : { kind: 'action', action: { type: 'review_progress', taskId: 't1', taskTitle: '夹具到位', decision: 'approve', byName: '赵磊', kind: 'complete', percent: 100, note: '', reason: '' } }),
      'task.progress.review': () => ({ ok: true }),
    });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '驳回这条进展');
    const card = $(asst, 'mm-assistant-action-review_progress');
    expect(card.text()).toContain('赵磊 提交：进度 60%');
    expect(card.find('[data-test="mm-assistant-action-run"]').text()).toBe('驳回');
    expect(card.find('[data-test="mm-assistant-action-run"]').attributes('disabled')).toBeDefined();
    await card.find('[data-test="mm-assistant-action-note"]').setValue('缺验收照片');
    await card.find('[data-test="mm-assistant-action-run"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.progress.review')).toEqual([{ id: 't1', decision: 'reject', reason: '缺验收照片' }]);
    await say(asst, '通过');
    const c2 = asst.findAll('[data-test="mm-assistant-action-review_progress"]').at(-1)!;
    expect(c2.text()).toContain('赵磊 提交：标记完成');
    expect(c2.find('[data-test="mm-assistant-action-note"]').exists()).toBe(false);
    await c2.find('[data-test="mm-assistant-action-run"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.progress.review').at(-1)).toEqual({ id: 't1', decision: 'approve' });
  });

  it('处理异议：复核采纳按建议的新截止日改；回应驳回不带说明；裁决维持', async () => {
    bootAs('u1', '李娜');
    const acts = [
      { type: 'handle_objection', taskId: 't1', taskTitle: '夹具到位', stage: 'review', decision: 'adopt', reason: '供应商延期', suggestion: '推后一周', due: '2026-12-10', suggestedDue: '2026-12-17', note: '' },
      { type: 'handle_objection', taskId: 't1', taskTitle: '夹具到位', stage: 'dept_reply', decision: 'escalate', reason: '供应商延期', suggestion: '', due: '2026-12-10', note: '' },
      { type: 'handle_objection', taskId: 't1', taskTitle: '夹具到位', stage: 'arbitration', decision: 'keep', reason: '供应商延期', suggestion: '', due: '2026-12-10', note: '按期完成' },
    ];
    let n = 0;
    const h = setup({
      'assist.chat': () => ({ kind: 'action', action: acts[n++] }),
      'task.objection.review': () => ({ ok: true }), 'task.objection.reply': () => ({ ok: true }), 'task.objection.arbitrate': () => ({ ok: true }),
    });
    const asst = mountIt(MeetingAssistant);
    const last = () => asst.findAll('[data-test="mm-assistant-action-handle_objection"]').at(-1)!;
    await say(asst, '采纳这条异议');
    expect(last().text()).toContain('复核「夹具到位」的异议');
    expect(last().find('[data-test="mm-assistant-objection-effect"]').text()).toContain('2026-12-10 → 2026-12-17');
    await last().find('[data-test="mm-assistant-action-run"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.objection.review')).toEqual([{ id: 't1', decision: 'adopt', note: '', changes: { due: '2026-12-17' } }]);
    await say(asst, '提交裁决');
    expect(last().find('[data-test="mm-assistant-action-note"]').exists()).toBe(false);
    expect(last().find('[data-test="mm-assistant-action-run"]').text()).toBe('提交裁决');
    await last().find('[data-test="mm-assistant-action-run"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.objection.reply')).toEqual([{ id: 't1', decision: 'escalate' }]);
    await say(asst, '维持原方案');
    expect((last().find('[data-test="mm-assistant-action-note"]').element as HTMLTextAreaElement).value).toBe('按期完成');
    await last().find('[data-test="mm-assistant-action-run"]').trigger('click');
    await flushPromises();
    expect(h.sent('task.objection.arbitrate')).toEqual([{ id: 't1', decision: 'keep', note: '按期完成' }]);
  });
});

// ─────────────────────────────────────────────────────────────
const SAVED = '# 数字化工厂一期 · 项目总结报告\n\n## 项目概况\n\n项目顺利。\n\n## 总结与建议\n\n建议多沟通。\n';
const REVISED = '# 数字化工厂一期 · 项目总结报告\n\n## 项目概况\n\n项目顺利。\n\n## 总结与建议\n\n建议立项时预留缓冲时间。\n';
function project(over: Partial<MmProject> = {}): MmProject {
  return {
    id: 'p1', name: '数字化工厂一期', status: 'closing', ownerId: 'u1', memberIds: ['u1', 'u2'], createdAt: 0, createdBy: 'u1',
    summary: { id: 'rp1', kind: 'summary', generatedAt: 0, markdown: SAVED, stats: { total: 4, done: 4, cancelled: 0, overdue: 0, onTime: 3, late: 1, completionRate: 100 } },
    ...over,
  } as MmProject;
}
describe('和项目总结一起：改总结报告', () => {
  function both(handlers: Handlers) {
    bootAs('u1', '李娜');
    const h = setup(handlers);
    const sum = mountIt(ProjectSummary, { project: project(), can: { reviewSummary: true }, members: [], isOwner: true });
    const asst = mountIt(MeetingAssistant);
    return { h, sum, asst };
  }

  it('报告里预览、操作条锁住 → 应用带 basedOn（旧草稿不盖新内容）；父组件刷新成刚应用的不提示作废', async () => {
    const { h, sum, asst } = both({
      'assist.chat': () => ({ kind: 'summary', projectId: 'p1', revision: { reply: '把建议写具体了。', markdown: REVISED, changes: [{ heading: '总结与建议', kind: 'edit' }], dropped: 1 } }),
      'project.summary.save': () => ({ ok: true }),
    });
    await say(asst, '总结与建议写具体点');
    expect(lastReq(h).targets).toEqual(['summary']);
    expect(lastReq(h).drafts).toEqual({});
    expect(sum.find('[data-test="mm-summary-doc"]').classes()).toContain('previewing');
    expect(sum.find('[data-test="mm-summary-doc"] .mm-rv__md').text()).toContain('建议立项时预留缓冲时间');
    expect(asst.text()).toContain('改写「总结与建议」');
    expect(asst.text()).toContain('有 1 句带了材料里没有的数字，已删掉');
    expect(sum.findAll('[data-test="mm-summary-dock"] button').every((b) => b.attributes('disabled') !== undefined)).toBe(true);
    // 接着改：带上草稿
    await say(asst, '再加一句');
    expect(lastReq(h).drafts).toEqual({ summary: REVISED });
    await $(asst, 'mm-assistant-apply').trigger('click');
    await flushPromises();
    expect(h.sent('project.summary.save')).toEqual([{ id: 'p1', markdown: REVISED, basedOn: SAVED }]);
    await sum.setProps({ project: project({ summary: { ...project().summary!, markdown: REVISED } }) });
    expect(asst.text()).not.toContain('总结报告刚被改过');
    expect(sum.find('[data-test="mm-summary-doc"]').classes()).not.toContain('previewing');
  });

  it('等回复的时候报告被别处改了（重新生成完 / 在线修改）：回来的修改不预览，不会带着新的 basedOn 盖掉新报告（独立审查发现）', async () => {
    let release: (v: unknown) => void = () => {};
    const { h, sum, asst } = both({
      'assist.chat': () => new Promise((r) => { release = r; }),
      'project.summary.save': () => ({ ok: true }),
    });
    await say(asst, '写具体点');
    await sum.setProps({ project: project({ summary: { ...project().summary!, markdown: `${SAVED}\n新生成的一段\n` } }) });
    await flushPromises();
    release({ kind: 'summary', projectId: 'p1', revision: { reply: '改了。', markdown: REVISED, changes: [] } });
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect(asst.text()).toContain('等回复的时候总结报告被改过了');
    expect(sum.find('[data-test="mm-summary-doc"]').classes()).not.toContain('previewing');
    expect(h.sent('project.summary.save')).toEqual([]);
  });

  it('草稿没应用时开始重新生成：草稿作废并说明；回复到达时正在生成也不预览', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const { sum, asst } = both({
      'assist.chat': () => (++n === 1 ? { kind: 'summary', projectId: 'p1', revision: { reply: '改了。', markdown: REVISED, changes: [] } } : new Promise((r) => { release = r; })),
    });
    await say(asst, '写具体点');
    await sum.setProps({ generating: true });
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect(asst.text()).toContain('总结报告开始重新生成，没应用的修改已作废');
    await say(asst, '再改');
    release({ kind: 'summary', projectId: 'p1', revision: { reply: '又改了。', markdown: `${REVISED}x\n`, changes: [] } });
    await flushPromises();
    expect($(asst, 'mm-assistant-pending').exists()).toBe(false);
    expect(asst.text()).toContain('总结报告正在重新生成，生成完再改');
  });
});

// ─────────────────────────────────────────────────────────────
describe('面板本身', () => {
  it('重进和继续提问都只留最近 100 轮，整轮删除并写回本机', async () => {
    bootAs('u1', '李娜');
    setup({ 'assist.chat': () => ({ kind: 'text', text: '最新回答' }) });
    const key = assistantHistoryKey();
    const rows = Array.from({ length: 101 }, (_, i) => [
      { role: 'user', text: '提问' + i }, { role: 'ai', text: '回答' + i }, { role: 'note', text: '提示' + i },
    ]).flat();
    localStorage.setItem(key, JSON.stringify(rows));
    const asst = mountIt(MeetingAssistant);
    await flushPromises();
    expect($(asst, 'mm-assistant-q-0').text()).toBe('提问1');
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual(rows.slice(3));

    await say(asst, '最新提问');
    expect($(asst, 'mm-assistant-q-0').text()).toBe('提问2');
    expect(asst.findAll('[data-test^="mm-assistant-q-"]')).toHaveLength(100);
    const saved = JSON.parse(localStorage.getItem(key)!);
    expect(saved.slice(0, -2)).toEqual(rows.slice(6));
    expect(saved.slice(-2).map((m: { text: string }) => m.text)).toEqual(['最新提问', '最新回答']);
  });

  it('重进工作台能接着聊，换人隔离，旧操作只读，清空后不恢复', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'assist.chat': () => ({ kind: 'action', action: { type: 'nudge', followupId: 'f1', title: '接口文档', targetNames: ['赵磊'], facts: [], message: '请同步进展' } }) });
    setAccountStorageScope(10);
    const first = mountIt(MeetingAssistant);
    await say(first, '帮忙催一下');
    first.unmount();
    setAccountStorageScope(20);
    const differentAccount = mountIt(MeetingAssistant);
    expect(differentAccount.text()).not.toContain('帮忙催一下');
    differentAccount.unmount();
    setAccountStorageScope(10);
    bootAs('u2', '赵磊');
    const other = mountIt(MeetingAssistant);
    expect(other.text()).not.toContain('帮忙催一下');
    other.unmount();
    bootAs('u1', '李娜');
    const again = mountIt(MeetingAssistant);
    expect(again.text()).toContain('帮忙催一下');
    expect(again.text()).toContain('请同步进展');
    expect($(again, 'mm-assistant-action-run').exists()).toBe(false);
    await say(again, '再问一句');
    expect(lastReq(h).history).toEqual([{ role: 'user', text: '帮忙催一下' }, { role: 'assistant', text: expect.stringContaining('接口文档') }]);
    await $(again, 'mm-assistant-clear').trigger('click');
    again.unmount();
    expect($(mountIt(MeetingAssistant), 'mm-assistant-clear').exists()).toBe(false);
  });

  it('没在看具体对象：示例是「问全部」的；后挂的报告盖先挂的（任务弹窗盖会议页）；清空对话', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'assist.chat': () => ({ kind: 'text', text: '好的' }) });
    const asst = mountIt(MeetingAssistant);
    expect($(asst, 'mm-assistant-focus').text()).toBe('可以问会议、任务、项目的任何事');
    // 2.13.0：第一条是建任务的说法（出确认卡，点了才建）
    expect(asst.findAll('.mm-mchat__ex').map((x) => x.text())).toEqual(['新建任务：周五前整理本周报表', '我这周要做哪些事？', '哪些任务逾期了？', '有哪些事在等别人处理？']);
    const Reporter = { props: ['f'], setup(p: any) { useAssistFocus(() => p.f); return () => null; } };
    mountIt(Reporter, { f: { tab: 'meetings', meetingId: 'm1', label: '会议「A」' } });
    mountIt(Reporter, { f: { taskId: 't1', label: '任务「B」' } });
    await flushPromises();
    expect($(asst, 'mm-assistant-focus').text()).toBe('正在看：任务「B」');
    await say(asst, '这个任务归哪个项目？');
    expect(lastReq(h).focus).toEqual({ tab: 'meetings', meetingId: 'm1', taskId: 't1' });
    await $(asst, 'mm-assistant-clear').trigger('click');
    expect(asst.findAll('[data-test^="mm-assistant-q-"]')).toHaveLength(0);
    await say(asst, '再问');
    expect(lastReq(h).history).toEqual([]);
  });

  it('2.5.2：去掉能力介绍；「可以这样说」在输入框正上方；按看的页面换说法（看板 / 任务 / 项目 / 任务详情），点了按「问全部」问', async () => {
    bootAs('u1', '李娜');
    const h = setup({ 'assist.chat': () => ({ kind: 'text', text: '好的' }) });
    const asst = mountIt(MeetingAssistant);
    expect(asst.text()).not.toContain('改的先给你看，动作先让你确认');
    // 在输入框所在的那一栏里、排在输入框前面
    const bar = asst.find('form.mm-mchat__bar');
    const kids = [...bar.element.children];
    expect(kids.indexOf(bar.find('[data-test="mm-assistant-examples"]').element)).toBeLessThan(kids.indexOf(bar.find('.mm-mchat__input').element));
    expect(asst.find('[data-test="mm-assistant-list"] [data-test="mm-assistant-examples"]').exists()).toBe(false);
    const exs = () => asst.findAll('.mm-mchat__ex').map((x) => x.text());
    const Reporter = { props: ['f'], setup(p: any) { useAssistFocus(() => p.f); return () => null; } };
    const r = mountIt(Reporter, { f: { tab: 'board', label: '看板 · 全部项目' } });
    await flushPromises();
    // 2.13.0：页签上第一条是建东西的说法（看板 / 任务 / 首页建任务，会议页建会议，项目页建项目）
    expect(exs()).toEqual(['新建任务：周五前整理本周报表', '哪个部门逾期的任务最多？', '各部门任务完成得怎么样？', '哪些任务逾期最久？']);
    // 2.6.0：占位是一行放得下的短句（建议已经列在上方，不再拿第一条当例子 —— 项目页上太长折成两行）
    expect(($(asst, 'mm-assistant-input').element as HTMLTextAreaElement).placeholder).toBe('直接问，或点上面的说法');
    await r.setProps({ f: { tab: 'tasks' } });
    expect(exs()).toEqual(['新建任务：周五前整理本周报表', '哪些任务逾期了？', '这周有哪些任务到期？', '我负责的任务进度怎么样？']);
    await r.setProps({ f: { tab: 'projects' } });
    expect(exs().slice(0, 2)).toEqual(['新建一个项目', '哪个项目进度最慢？']);
    await r.setProps({ f: { tab: 'projects', projectId: 'p1', label: '项目「A2 量产导入」' } });
    expect(exs()).toEqual(['项目「A2 量产导入」还有哪些任务没完成？', '项目「A2 量产导入」有哪些任务逾期了？', '项目「A2 量产导入」最近开了哪些会、定了什么？']);
    await r.setProps({ f: { tab: 'tasks', taskId: 't1', label: '任务「夹具到位」' } });
    expect(exs()[0]).toBe('任务「夹具到位」现在进度怎么样、谁在负责？');
    await $(asst, 'mm-assistant-ex-1').trigger('click');
    await flushPromises();
    expect(lastReq(h)).toMatchObject({ message: '任务「夹具到位」是哪场会议定的？', tool: 'ask_overall' });
    // 开始对话以后不再摆说法
    expect(asst.find('[data-test="mm-assistant-examples"]').exists()).toBe(false);
  });

  it('后台出错：显示原因，不当成回答；输入框在发送后清空', async () => {
    bootAs('u1', '李娜');
    setup({ 'assist.chat': () => { throw new Error('AI 服务没配置'); } });
    const asst = mountIt(MeetingAssistant);
    await say(asst, '问一下');
    expect(asst.find('.mm-mchat__err').text()).toContain('AI 服务没配置');
    expect(($(asst, 'mm-assistant-input').element as HTMLTextAreaElement).value).toBe('');
  });
});

describe('审查修正：助手点页面按钮', () => {
  it('上一次「生成任务」失败后，再点「无需生成任务」、在页面确认框里取消 → 只是没做，不把上次的错误再抛一遍', async () => {
    bootAs('u1', '李娜');
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'finalized' })), 'meeting.decide': () => { throw new Error('生成失败'); } });
    mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await expect(findPageOp('meeting:m1:generate')!.run({ personIds: [] })).rejects.toThrow('生成失败');
    dlg.ok = false;
    await expect(findPageOp('meeting:m1:none')!.run({ personIds: [] })).resolves.toBe(false);
  });
});
