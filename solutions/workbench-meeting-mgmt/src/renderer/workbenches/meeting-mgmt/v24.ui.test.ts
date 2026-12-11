// @vitest-environment happy-dom
/**
 * 会议智能管理 2.4.0（交互优化 P1）界面用例：
 *   - 会议详情：提示条只说明这一步要做什么，按钮都在底部固定操作条；「确认我的发言」「审核通过」只在看着对应内容时给，
 *     在别的环节换成「去核对我的发言」「去终审」；发言确认里底部写「已看过 x / N 段」（只提示，不拦确认）
 *   - 项目总结：左边报告、右边总结助手（一句话改 → 先预览 → 应用 / 放弃，接着改带草稿）；
 *     「在线修改 / 重新生成 / 审核通过并归档」在底部操作条，助手的修改没应用时先不让点；在线修改时助手收起来；
 *     和纪要助手一样处理两个竞态（放弃时作废正在改的那一句；已保存的报告变了就作废旧草稿）
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import type { MmMeeting, MmProject } from '../../../shared/meetingMgmt/types';

const dialogConfirm = vi.fn(async () => true);
vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: dialogConfirm, prompt: vi.fn(async () => '') }) }));

import MeetingDetail from './MeetingDetail.vue';
import ProjectSummary from './ProjectSummary.vue';
import MinutesAsk from './MinutesAsk.vue';
import { mmBoot, mmNav } from './shared';
import { clearPeopleCache, type MmMeetingDetail } from './meetingUi';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
const PEOPLE = { depts: [{ id: 'd1', name: '运营中心', leaderIds: [] }], people: [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }] };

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
    org: { source: 'demo', deptCount: 1, peopleCount: 2 },
    settings: { adminIds: ['admin'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 },
  } as any;
}
const realIO = (globalThis as any).IntersectionObserver;
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  clearPeopleCache();
  (globalThis as any).IntersectionObserver = realIO;
  document.body.innerHTML = '';
  dialogConfirm.mockClear();
});

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '客户沟通会', time: Date.now(), source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2'],
    createdBy: 'u1', createdAt: 0, status: 'pending_confirm', files: [{ id: 'f', name: 'a.m4a', kind: 'audio', size: 1, path: '/x', uploadedAt: 0 }],
    speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }],
    segments: [
      { id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' },
      { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '我来讲进度' },
      { id: 'c', start: 9, end: 12, speakerLabel: 'S1', text: '好的' },
      { id: 'e', start: 13, end: 16, speakerLabel: 'S2', text: '下周交接口文档' },
    ],
    topics: [{ id: 'tp_1', title: '进度', segmentIds: ['a', 'b', 'c', 'e'] }], decisions: [], summaryLines: ['定了接口文档时间'],
    confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending', rev: 2 }], taskIds: [], ...over,
  };
}
function detailOf(m: MmMeeting, my: Partial<MmMeetingDetail['my']> = {}): MmMeetingDetail {
  return {
    meeting: m, projectName: '数字化工厂一期', projectStatus: 'active',
    names: { u1: { name: '李娜', deptName: '运营中心' }, u2: { name: '赵磊', deptName: '运营中心' } },
    my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [], ...my },
    confirm: { done: m.confirmations.filter((c) => c.status === 'confirmed').length, total: m.confirmations.length }, tasks: [],
  };
}
const dock = (w: VueWrapper) => w.find('[data-test="mm-meeting-dock"]');
const stageBtn = (w: VueWrapper, k: string) => w.find(`button[data-stage="${k}"]`);
/** a 在文档里排在 b 前面 */
const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// ─────────────────────────────────────────────────────────────
describe('会议详情 · 底部操作条（先看后做）', () => {
  it('发言人待确认：提示条只有说明、没有按钮；「确认我的发言」在内容后面的底部操作条里，点了带版本确认', async () => {
    (globalThis as any).IntersectionObserver = undefined;
    bootAs('u2', '赵磊');
    let m = meeting();
    const h = setup({
      'meeting.get': () => detailOf(m, { isSpeaker: true, myLabels: ['S2'], confirmRev: 2 }),
      'meeting.confirm': () => { m = meeting({ confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }] }); return { ok: true }; },
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const banner = w.find('[data-test="mm-meeting-banner"]');
    expect(banner.text()).toContain('请核对你的 2 段发言');
    expect(banner.text()).toContain('底部的「确认我的发言」');
    expect(banner.find('button').exists()).toBe(false);
    const btn = dock(w).find('[data-test="mm-action-confirm"]');
    expect(btn.text()).toBe('确认我的发言');
    expect(btn.classes()).toContain('primary');
    // 浏览器不支持 IntersectionObserver：不写「已看过」，写「你现在可以」
    expect(w.find('[data-test="mm-meeting-dock-cap"]').text()).toBe('你现在可以');
    // 操作条排在要核对的发言后面
    expect(before(w.find('[data-test="mm-stage-content"]').element, dock(w).element)).toBe(true);
    await btn.trigger('click');
    await flushPromises();
    expect(h.sent('meeting.confirm')).toEqual([{ id: 'm1', rev: 2 }]);
    // 确认完：提示条换成「你已确认」，没有要点的了，操作条收起
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('你已确认本人发言');
    expect(dock(w).exists()).toBe(false);
  });

  it('在别的环节看着：不放提示条（2.4.2）；操作条给「去核对我的发言」（不让没看就确认），点了回到发言确认，按钮换回「确认我的发言」', async () => {
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'], confirmRev: 2 }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    // 2.4.2（用户「这是整个会议的状态条，不要固定在每个环节下显示」）：提示条只在会议现在所处的环节（发言确认）里
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('请核对你的 2 段发言');
    await stageBtn(w, 'upload').trigger('click');
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    await stageBtn(w, 'process').trigger('click');
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('process');
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(dock(w).find('[data-test="mm-action-confirm"]').exists()).toBe(false);
    const go = dock(w).find('[data-test="mm-action-goConfirm"]');
    expect(go.text()).toBe('去核对我的发言');
    await go.trigger('click');
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('confirm');
    expect(dock(w).find('[data-test="mm-action-confirm"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-meeting-banner"]').text()).toContain('请核对你的 2 段发言');
  });

  it('已看过几段：本人发言在屏幕上出现过（大半段可见）才算；看完写「都看过了」；只是提示，没看完也能确认', async () => {
    const observers: Array<{ cb: IntersectionObserverCallback; els: Element[] }> = [];
    (globalThis as any).IntersectionObserver = class {
      els: Element[] = [];
      constructor(public cb: IntersectionObserverCallback) { observers.push(this as any); }
      observe(el: Element) { this.els.push(el); }
      disconnect() { this.els = []; }
      unobserve() {}
      takeRecords() { return []; }
    };
    const fire = (sid: string, ratio: number) => {
      const io = observers.filter((o) => o.els.length).at(-1)!;
      const el = io.els.find((x) => (x as HTMLElement).dataset.seg === sid)!;
      io.cb([{ target: el, isIntersecting: ratio > 0, intersectionRatio: ratio, intersectionRect: { height: ratio * 40 }, rootBounds: { height: 800 } } as any], io as any);
    };
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'], confirmRev: 2 }), 'meeting.confirm': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const cap = () => w.find('[data-test="mm-meeting-dock-cap"]');
    expect(cap().text()).toBe('已看过 0 / 2 段');
    // 只观察本人的段
    expect(observers.filter((o) => o.els.length).at(-1)!.els.map((x) => (x as HTMLElement).dataset.seg).sort()).toEqual(['b', 'e']);
    fire('b', 0.3);
    await flushPromises();
    expect(cap().text()).toBe('已看过 0 / 2 段');
    fire('b', 0.8);
    await flushPromises();
    expect(cap().text()).toBe('已看过 1 / 2 段');
    expect(dock(w).find('[data-test="mm-action-confirm"]').attributes('disabled')).toBeUndefined();
    fire('e', 1);
    await flushPromises();
    expect(cap().text()).toBe('你的 2 段发言都看过了');
    expect(cap().classes()).toContain('ok');
  });

  it('主持人终审：2.4.1 起不放提示条，纪要下面就是底部「审核通过」+「更正发言人」；回看发言确认时换成「去终审」', async () => {
    bootAs('u1', '李娜');
    const m = meeting({ status: 'pending_review', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }] });
    const h = setup({ 'meeting.get': () => detailOf(m, { isHost: true }), 'meeting.review.approve': () => ({ ok: true }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('review');
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false);
    expect(dock(w).findAll('button').map((b) => b.attributes('data-test'))).toEqual(['mm-action-approve', 'mm-action-openSpeakers']);
    expect(before(w.find('[data-test="mm-minutes-layout"]').element, dock(w).element)).toBe(true);

    await stageBtn(w, 'confirm').trigger('click');
    expect(dock(w).find('[data-test="mm-action-approve"]').exists()).toBe(false);
    await dock(w).find('[data-test="mm-action-goReview"]').trigger('click');
    expect(w.find('[data-test="mm-stage-content"]').attributes('data-stage')).toBe('review');
    await dock(w).find('[data-test="mm-action-approve"]').trigger('click');
    await flushPromises();
    expect(dialogConfirm).toHaveBeenCalled();
    expect(h.sent('meeting.review.approve')).toEqual([{ id: 'm1' }]);
  });

  it('只是等别人（没有要点的）：不出操作条', async () => {
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting({ status: 'pending_review' }), { isSpeaker: true, myLabels: ['S2'] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-banner"]').exists()).toBe(false); // 2.4.1 终审这一步不放提示条
    expect(w.find('[data-test="mm-meeting-status"]').text()).toContain('待终审');
    expect(dock(w).exists()).toBe(false);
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
function mountSummary(props: Record<string, unknown> = {}) {
  return mountIt(ProjectSummary, { project: project(), can: { reviewSummary: true }, members: [], isOwner: true, ...props });
}
async function say(w: VueWrapper, text: string) {
  await w.find('[data-test="mm-summary-chat-input"]').setValue(text);
  await w.find('[data-test="mm-summary-chat-send"]').trigger('click');
  await flushPromises();
}
const md = (w: VueWrapper) => w.find('[data-test="mm-summary-doc"] .mm-rv__md').text();
const dockBtns = (w: VueWrapper) => w.findAll('[data-test="mm-summary-dock"] button');

describe('项目总结 · 左正文右助手 + 底部操作条', () => {
  it('项目负责人审核：说明在上、报告在左、助手在右；三个按钮在底部操作条（不再在正文上面）', () => {
    setup({});
    const w = mountSummary();
    expect(w.find('[data-test="mm-summary-lead"]').text()).toContain('在右边用一句话改');
    expect(w.find('[data-test="mm-summary-layout"]').classes()).toContain('has-chat');
    expect(w.find('[data-test="mm-summary-chat"]').exists()).toBe(true);
    expect(dockBtns(w).map((b) => b.attributes('data-test'))).toEqual(['mm-summary-edit', 'mm-summary-regen', 'mm-summary-approve']);
    expect(before(w.find('[data-test="mm-summary-doc"]').element, w.find('[data-test="mm-summary-dock"]').element)).toBe(true);
    expect(w.find('.mm-psm__bar').exists()).toBe(false);
  });

  it('不是项目负责人 / 已归档：只读，没有助手、没有操作条', () => {
    setup({});
    const other = mountSummary({ can: { reviewSummary: false }, isOwner: false });
    expect(other.text()).toContain('总结报告待项目负责人审核');
    expect(other.find('[data-test="mm-summary-chat"]').exists()).toBe(false);
    expect(other.find('[data-test="mm-summary-dock"]').exists()).toBe(false);
    const archived = mountSummary({ project: project({ status: 'archived' }), can: { reviewSummary: false } });
    expect(archived.text()).toContain('项目已归档');
    expect(archived.find('[data-test="mm-summary-dock"]').exists()).toBe(false);
  });

  it('一句话改 → 左边预览（还没保存）→ 操作条先不让点并说明 → 应用走 project.summary.save', async () => {
    const h = setup({
      'assist.project.summary.revise': () => ({ reply: '把建议写具体了。', markdown: REVISED, changes: [{ heading: '总结与建议', kind: 'edit' }], dropped: 1 }),
      'project.summary.save': () => ({ ok: true }),
    });
    const w = mountSummary();
    await say(w, '总结与建议写具体点');
    expect(h.sent('assist.project.summary.revise')).toEqual([{ id: 'p1', instruction: '总结与建议写具体点' }]);
    expect(w.find('[data-test="mm-summary-doc"]').classes()).toContain('previewing');
    expect(w.find('[data-test="mm-summary-previewing"]').exists()).toBe(true);
    expect(md(w)).toContain('建议立项时预留缓冲时间');
    const notes = w.find('[data-test="mm-summary-revise-changes"]').text();
    expect(notes).toContain('改写「总结与建议」');
    expect(notes).toContain('有 1 句带了材料里没有的数字，已删掉');
    expect(dockBtns(w).every((b) => b.attributes('disabled') !== undefined)).toBe(true);
    expect(w.find('[data-test="mm-summary-dock-hint"]').text()).toContain('先在右边应用或放弃');
    expect(h.sent('project.summary.save')).toEqual([]);

    await w.find('[data-test="mm-summary-revise-apply"]').trigger('click');
    await flushPromises();
    // basedOn：草稿是按哪一版改的（服务端发现已保存的变了就不存）
    expect(h.sent('project.summary.save')).toEqual([{ id: 'p1', markdown: REVISED, basedOn: SAVED }]);
    expect(w.emitted('changed')).toBeTruthy();
    // 父组件刷新：已保存的变成改过的；不算「别处改了」，不提示作废
    await w.setProps({ project: project({ summary: { ...project().summary!, markdown: REVISED } }) });
    expect(w.find('[data-test="mm-summary-revise-state"]').text()).toContain('已应用到总结报告');
    expect(w.text()).not.toContain('总结报告刚被改过');
    expect(w.find('[data-test="mm-summary-doc"]').classes()).not.toContain('previewing');
    expect(dockBtns(w).every((b) => b.attributes('disabled') === undefined)).toBe(true);
  });

  it('接着改：在没应用的草稿上改（带 base 和上一轮）；放弃后左边回到已保存的', async () => {
    let n = 0;
    const h = setup({ 'assist.project.summary.revise': () => ({ reply: `第${++n}次`, markdown: n === 1 ? REVISED : `${REVISED}\n更多。\n`, changes: [{ heading: '总结与建议', kind: 'edit' }] }) });
    const w = mountSummary();
    await say(w, '写具体点');
    await say(w, '再加一句');
    expect(h.sent('assist.project.summary.revise')[1]).toEqual({ id: 'p1', instruction: '再加一句', base: REVISED, history: [{ q: '写具体点', a: '第1次' }] });
    expect(w.findAll('.mm-mchat__state').map((x) => x.text())).toEqual(['已被下一次修改替代', '左边是预览，还没保存']);
    await w.find('[data-test="mm-summary-revise-discard"]').trigger('click');
    expect(w.find('[data-test="mm-summary-doc"]').classes()).not.toContain('previewing');
    expect(md(w)).toContain('建议多沟通');
  });

  it('正在接着改时点「放弃」：那一句也作废，回来的结果不会把草稿带回来', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const h = setup({
      'assist.project.summary.revise': () => (++n === 1 ? { reply: '改了。', markdown: REVISED, changes: [] } : new Promise((r) => { release = r; })),
      'project.summary.save': () => ({ ok: true }),
    });
    const w = mountSummary();
    await say(w, '写具体点');
    await say(w, '再短一点');
    expect(w.find('[data-test="mm-summary-chat-busy"]').exists()).toBe(true);
    await w.find('[data-test="mm-summary-revise-discard"]').trigger('click');
    expect(w.find('[data-test="mm-summary-chat-busy"]').exists()).toBe(false);
    release({ reply: '短了。', markdown: `${REVISED}x\n` });
    await flushPromises();
    expect(w.find('[data-test="mm-summary-revise-pending"]').exists()).toBe(false);
    expect(w.text()).toContain('AI 正在改的那一句也不用了');
    expect(w.text()).not.toContain('短了。');
    expect(h.sent('project.summary.save')).toEqual([]);
  });

  it('草稿出来后已保存的报告变了（在线修改 / 重新生成）：草稿作废并说明，不拿旧草稿盖掉', async () => {
    const h = setup({ 'assist.project.summary.revise': () => ({ reply: '改了。', markdown: REVISED, changes: [] }), 'project.summary.save': () => ({ ok: true }) });
    const w = mountSummary();
    await say(w, '写具体点');
    expect(w.find('[data-test="mm-summary-revise-pending"]').exists()).toBe(true);
    await w.setProps({ project: project({ summary: { ...project().summary!, markdown: `${SAVED}\n别处改的。\n` } }) });
    expect(w.find('[data-test="mm-summary-revise-pending"]').exists()).toBe(false);
    expect(w.text()).toContain('总结报告刚被改过');
    expect(h.sent('project.summary.save')).toEqual([]);
  });

  it('在线修改：正文换成编辑框、助手收起来；操作条换成「取消 / 保存修改」；正在生成时助手不能用', async () => {
    const h = setup({ 'project.summary.save': () => ({ ok: true }) });
    const w = mountSummary();
    await w.find('[data-test="mm-summary-edit"]').trigger('click');
    expect(w.find('[data-test="mm-summary-editor"]').exists()).toBe(true);
    expect((w.find('.mm-psm__chat').element as HTMLElement).style.display).toBe('none');
    expect(dockBtns(w).map((b) => b.attributes('data-test'))).toEqual(['mm-summary-cancel', 'mm-summary-save']);
    await w.find('[data-test="mm-summary-editor"]').setValue('# 手改的');
    await w.find('[data-test="mm-summary-save"]').trigger('click');
    await flushPromises();
    expect(h.sent('project.summary.save')).toEqual([{ id: 'p1', markdown: '# 手改的' }]);

    const gen = mountSummary({ generating: true });
    expect(gen.find('[data-test="mm-summary-chat-disabled"]').text()).toContain('正在重新生成');
    expect(gen.find('[data-test="mm-summary-chat-input"]').attributes('disabled')).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────
describe('审查补：应用和「接着改」的竞态、开始重新生成、没改成的原因', () => {
  it('接着改的请求还在跑：「应用到总结」和底部三个按钮先不让点并说明；回来后应用的是新的一份', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const h = setup({
      'assist.project.summary.revise': () => (++n === 1 ? { reply: '改了。', markdown: REVISED, changes: [] } : new Promise((r) => { release = r; })),
      'project.summary.save': () => ({ ok: true }),
    });
    const w = mountSummary();
    await say(w, '写具体点');
    await say(w, '再加一句');
    expect(w.find('[data-test="mm-summary-revise-apply"]').attributes('disabled')).toBeDefined();
    expect(dockBtns(w).every((b) => b.attributes('disabled') !== undefined)).toBe(true);
    expect(w.find('[data-test="mm-summary-dock-hint"]').text()).toContain('总结助手正在改');
    await w.find('[data-test="mm-summary-revise-apply"]').trigger('click');
    await flushPromises();
    expect(h.sent('project.summary.save')).toEqual([]);
    release({ reply: '又加了一句。', markdown: `${REVISED}\n更多。\n`, changes: [] });
    await flushPromises();
    expect(w.find('[data-test="mm-summary-revise-apply"]').attributes('disabled')).toBeUndefined();
    await w.find('[data-test="mm-summary-revise-apply"]').trigger('click');
    await flushPromises();
    expect(h.sent('project.summary.save')).toEqual([{ id: 'p1', markdown: `${REVISED}\n更多。\n`, basedOn: SAVED }]);
  });

  it('应用后马上接着改、父组件这时才刷新到刚应用的内容：不算「别处改过」，接着改的那一句照常回来', async () => {
    let release: (v: unknown) => void = () => {};
    let n = 0;
    setup({
      'assist.project.summary.revise': () => (++n === 1 ? { reply: '改了。', markdown: REVISED, changes: [] } : new Promise((r) => { release = r; })),
      'project.summary.save': () => ({ ok: true }),
    });
    const w = mountSummary();
    await say(w, '写具体点');
    await w.find('[data-test="mm-summary-revise-apply"]').trigger('click');
    await flushPromises();
    await say(w, '再短一点');
    await w.setProps({ project: project({ summary: { ...project().summary!, markdown: REVISED } }) });
    expect(w.text()).not.toContain('总结报告刚被改过');
    expect(w.find('[data-test="mm-summary-chat-busy"]').exists()).toBe(true);
    release({ reply: '短了。', markdown: `${REVISED}短。\n`, changes: [] });
    await flushPromises();
    expect(w.find('[data-test="mm-summary-revise-pending"]').exists()).toBe(true);
    expect(w.text()).toContain('短了。');
  });

  it('草稿还没应用时开始重新生成：草稿作废，会话里说明是因为重新生成', async () => {
    setup({ 'assist.project.summary.revise': () => ({ reply: '改了。', markdown: REVISED, changes: [] }) });
    const w = mountSummary();
    await say(w, '写具体点');
    await w.setProps({ generating: true });
    expect(w.find('[data-test="mm-summary-revise-pending"]').exists()).toBe(false);
    expect(w.text()).toContain('总结报告开始重新生成，没应用的修改已作废');
  });

  it('没改成：把原因列出来（模型回复不会说成「改好了」由服务端保证）', async () => {
    setup({ 'assist.project.summary.revise': () => ({ reply: '这次没有改成，原报告没动。', skipped: ['「总结与建议」太长，只能用「在线修改」改'] }) });
    const w = mountSummary();
    await say(w, '写短');
    expect(w.find('[data-test="mm-summary-revise-reply"]').text()).toBe('这次没有改成，原报告没动。');
    expect(w.find('[data-test="mm-summary-revise-changes"]').text()).toContain('「总结与建议」太长，只能用「在线修改」改');
    expect(w.find('[data-test="mm-summary-revise-pending"]').exists()).toBe(false);
  });

  it('纪要助手同样：接着改时「应用到纪要」不能点；应用后马上接着改、刷新到刚应用的纪要不算「别处改过」', async () => {
    bootAs('u1', '李娜');
    let release: (v: unknown) => void = () => {};
    let n = 0;
    const h = setup({
      'assist.minutes.revise': () => (++n === 2 ? new Promise((r) => { release = r; }) : { reply: `第${n}次。`, summaryLines: [`摘要${n}`] }),
      'meeting.minutes.save': () => ({ ok: true }),
    });
    const m = meeting({ status: 'pending_review' });
    const w = mountIt(MinutesAsk, { detail: detailOf(m, { isHost: true }), canRevise: true });
    const revise = async (q: string) => {
      await w.find('[data-test="mm-minutes-chat-mode-revise"]').trigger('click');
      await w.find('[data-test="mm-assist-ask-input"]').setValue(q);
      await w.find('[data-test="mm-assist-ask-send"]').trigger('click');
      await flushPromises();
    };
    await revise('摘要改短');
    await revise('再短一点');
    expect(w.find('[data-test="mm-minutes-revise-apply"]').attributes('disabled')).toBeDefined();
    release({ reply: '第2次。', summaryLines: ['摘要2'] });
    await flushPromises();
    await w.find('[data-test="mm-minutes-revise-apply"]').trigger('click');
    await flushPromises();
    expect(h.sent('meeting.minutes.save')).toEqual([{ id: 'm1', summaryLines: ['摘要2'] }]);
    await revise('再改一句');
    await w.setProps({ detail: detailOf({ ...m, summaryLines: ['摘要2'] }, { isHost: true }) });
    expect(w.text()).not.toContain('纪要刚被改过');
    expect(w.find('[data-test="mm-minutes-revise-pending"]').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────
describe('会议详情 ·「项目」字段（2.4.2：不要「修改关联」，字段在会议信息里，点值下拉直接改）', () => {
  const PROJECTS = [{ id: 'p1', name: '数字化工厂一期' }, { id: 'p2', name: '华东扩产' }];
  const pop = () => document.body.querySelector('[data-test="mm-meeting-projects-field-menu"]') as HTMLElement | null;
  const opt = (id: string) => document.body.querySelector(`[data-test="mm-meeting-projects-field-opt-${id}"]`) as HTMLButtonElement;

  it('主持人：字段在会议信息行（时间 / 来源后面），没有「修改关联」和单独的路径行；点值下拉，勾一个存一个、菜单不收', async () => {
    bootAs('u1', '李娜');
    let linked = [PROJECTS[0]!];
    const h = setup({
      'meeting.get': () => ({ ...detailOf(meeting()), my: { isHost: true, isSpeaker: true, isPlanOwner: false, myLabels: ['S1'] }, projects: linked }),
      'project.list': () => PROJECTS,
      'meeting.projects.set': (p: any) => { linked = PROJECTS.filter((x) => p.projectIds.includes(x.id)); return { ok: true }; },
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    const field = w.find('[data-test="mm-meeting-meta"] [data-test="mm-meeting-projects"]');
    expect(field.text()).toContain('项目');
    expect(w.find('[data-test="mm-meeting-projects-field-value"]').text()).toBe('数字化工厂一期');
    expect(w.text()).not.toContain('修改关联');
    expect(w.find('[data-test="mm-meeting-projects-edit"]').exists()).toBe(false);
    expect(w.find('.mm-dt__path').exists()).toBe(false);
    expect(w.find('[data-test="mm-meeting-projects-form"]').exists()).toBe(false);
    // 选项点开时才取
    expect(h.sent('project.list')).toHaveLength(0);
    await w.find('[data-test="mm-meeting-projects-field-value"]').trigger('click');
    await flushPromises();
    expect(pop()).not.toBeNull();
    expect(h.sent('project.list')).toEqual([{ status: 'active' }]);
    expect(opt('p1').getAttribute('aria-selected')).toBe('true');
    expect(opt('p2').getAttribute('aria-selected')).toBe('false');
    // 勾上 p2：马上存整组，菜单不收
    opt('p2').click();
    await flushPromises();
    expect(h.sent('meeting.projects.set')).toEqual([{ id: 'm1', projectIds: ['p1', 'p2'] }]);
    expect(pop()).not.toBeNull();
    expect(w.find('[data-test="mm-meeting-projects-field-value"]').text()).toBe('数字化工厂一期、华东扩产');
    // 去掉 p1
    opt('p1').click();
    await flushPromises();
    expect(h.sent('meeting.projects.set').at(-1)).toEqual({ id: 'm1', projectIds: ['p2'] });
    expect(w.find('[data-test="mm-meeting-projects-field-value"]').text()).toBe('华东扩产');
    // Esc 收起，焦点回到值上
    pop()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(w.find('[data-test="mm-meeting-projects-field-value"]').element);
  });

  it('全都去掉显示「-」；保存失败时勾选回到原样', async () => {
    bootAs('u1', '李娜');
    let linked: Array<{ id: string; name: string }> = [];
    let fail = false;
    setup({
      'meeting.get': () => ({ ...detailOf(meeting({ projectId: '' })), projectName: '', my: { isHost: true, isSpeaker: false, isPlanOwner: false, myLabels: [] }, projects: linked }),
      'project.list': () => PROJECTS,
      'meeting.projects.set': (p: any) => { if (fail) throw new Error('项目已结项'); linked = PROJECTS.filter((x) => p.projectIds.includes(x.id)); return { ok: true }; },
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-projects-field-value"]').text()).toBe('-');
    await w.find('[data-test="mm-meeting-projects-field-value"]').trigger('click');
    await flushPromises();
    fail = true;
    opt('p2').click();
    await flushPromises();
    expect(opt('p2').getAttribute('aria-selected')).toBe('false');
    expect(w.find('[data-test="mm-meeting-projects-field-value"]').text()).toBe('-');
    // 焦点不在菜单里（落到了页面上）时按 Esc 也收起，并且事件不再往外传（外面的弹窗不会跟着关）
    (document.activeElement as HTMLElement | null)?.blur();
    const outer = vi.fn();
    document.addEventListener('keydown', outer);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await flushPromises();
    document.removeEventListener('keydown', outer);
    expect(pop()).toBeNull();
    expect(outer).not.toHaveBeenCalled();
  });

  it('不能改的人（不是主持人 / 创建人 / 管理员）：项目名是去项目的链接，没有下拉；没关联写「-」', async () => {
    bootAs('u2', '赵磊');
    setup({ 'meeting.get': () => detailOf(meeting(), { isSpeaker: true, myLabels: ['S2'] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w.find('[data-test="mm-meeting-projects-field-value"]').exists()).toBe(false);
    await w.find('[data-test="mm-meeting-project-link-p1"]').trigger('click');
    expect(mmNav.value.link).toEqual({ kind: 'project', id: 'p1' });
    w.unmount();
    wrappers = [];
    setup({ 'meeting.get': () => ({ ...detailOf(meeting({ projectId: '' }), { isSpeaker: true, myLabels: ['S2'] }), projectName: '' }) });
    const w2 = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    expect(w2.find('[data-test="mm-meeting-projects-none"]').text()).toBe('-');
  });
});
