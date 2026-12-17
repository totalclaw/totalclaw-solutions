// @vitest-environment happy-dom
/**
 * 2026-12-17 审查修正（界面）：首页不给组织没授权的页签入口；声纹采集换人清录音和授权；只读会议不给上传 / 重试；
 * 催办冷却到点自己恢复；「先 AI 重新整理」的进度提示；换身份不带上一个人选中的会议；方案草稿按身份分开；
 * 转写模型只显示自己的下载错误；还没对应身份时配置引导的「完成」；大模型测试结果记住；切换身份失败列表留着；重试不重复发。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { routeLocationKey, routerKey } from 'vue-router';
import { MM_NUDGE_COOLDOWN_MS, type MmMeeting, type MmPerson } from '../../../shared/meetingMgmt/types';

vi.mock('../../composables/useDialog', () => ({ useDialog: () => ({ confirm: vi.fn(async () => true), prompt: vi.fn(async () => '') }) }));
vi.mock('./mmConfirm', async (importOriginal) => ({ ...(await importOriginal<typeof import('./mmConfirm')>()), askApproveStale: vi.fn(async () => 'reorganize') }));

import MeetingMgmtWorkbenchView from '../../views/MeetingMgmtWorkbenchView.vue';
import HomeTab from './HomeTab.vue';
import MeetingDetail from './MeetingDetail.vue';
import UploadPanel from './UploadPanel.vue';
import SettingsVoiceprint from './SettingsVoiceprint.vue';
import PersonPicker from './PersonPicker.vue';
import VoiceRecorder from './VoiceRecorder.vue';
import AsrModelPicker from './AsrModelPicker.vue';
import SetupWizard from './SetupWizard.vue';
import { mmBoot, mmNav, openLink, resetMmSession } from './shared';
import { clearPeopleCache, lastMeetingId, operatorAdminId, type MmMeetingDetail } from './meetingUi';
import { getPlanDraft, resetPlanDrafts, setPlanDraft } from './planDraft';
import { resetAssistBus } from './assistBus';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));

let wrappers: VueWrapper[] = [];
let listeners: Array<(ev: any) => void> = [];
function setup(handlers: Record<string, (p: any) => unknown>) {
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    const fn = handlers[action];
    if (!fn) throw new Error(`unexpected action ${action}`);
    return fn(payload);
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: (cb: any) => { listeners.push(cb); return () => {}; } } } };
  return { calls, count: (a: string) => calls.filter((c) => c[0] === a).length };
}
function mountIt(component: any, props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) {
  const w = mount(component, { props, attachTo: document.body, global: { plugins: [createPinia()], mocks: { $t } }, ...extra });
  wrappers.push(w);
  return w;
}
function boot(personId: string, name: string, isAdmin: boolean, over: Record<string, unknown> = {}): any {
  return {
    me: { person: { id: personId, name, deptId: 'd1' }, isAdmin, canCreateProject: isAdmin },
    org: { source: 'demo', deptCount: 1, peopleCount: 3 },
    settings: { adminIds: ['u1'], projectCreatorIds: [], confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7, wecom: { corpId: '', agentId: '', hasSecret: false }, ai: { asr: 'local', voiceprintThreshold: 0.55 } },
    wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 }, ...over,
  };
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  listeners = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  mmNav.value = { tab: 'home', seq: 0 };
  lastMeetingId.value = '';
  operatorAdminId.value = '';
  resetMmSession();
  resetAssistBus();
  resetPlanDrafts();
  clearPeopleCache();
  try { localStorage.clear(); } catch { /* 忽略 */ }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '周例会', time: Date.now(), source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2'],
    createdBy: 'u1', createdAt: 0, status: 'pending_review', files: [{ id: 'f', name: 'a.m4a', kind: 'audio', size: 1, path: '/x', uploadedAt: 0 }],
    speakers: [{ label: 'S1', personId: 'u1' }, { label: 'S2', personId: 'u2' }],
    segments: [{ id: 'a', start: 0, end: 3, speakerLabel: 'S1', text: '开会' }, { id: 'b', start: 4, end: 8, speakerLabel: 'S2', text: '讲进度' }],
    topics: [{ id: 't1', title: '进度', segmentIds: ['a', 'b'] }], decisions: [], summaryLines: [],
    confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'confirmed' }], taskIds: [], durationSec: 600, ...over,
  } as MmMeeting;
}
function detailOf(m: MmMeeting, my: Partial<MmMeetingDetail['my']> = {}, over: Partial<MmMeetingDetail> = {}): MmMeetingDetail {
  return {
    meeting: m, projectName: '一期', projectStatus: 'active',
    names: { u1: { name: '李娜', deptName: '运营' }, u2: { name: '赵磊', deptName: '研发' } },
    my: { isHost: false, isSpeaker: false, isPlanOwner: false, myLabels: [], ...my },
    confirm: { done: m.confirmations.filter((c) => c.status === 'confirmed').length, total: m.confirmations.length }, tasks: [], ...over,
  };
}
const failed = () => meeting({ status: 'failed', segments: [], topics: [], process: { stage: 'transcribe', progress: 30, error: '没有人声', log: [] } as any });

describe('1 首页：组织没授权的页签不给入口', () => {
  const homeView = () => ({
    me: { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, isAdmin: false, canCreateProject: false }, greetingName: '赵磊',
    counts: { todos: 0, dueToday: 1, overdue: 1, unread: 0 }, todos: [], myTasksThisWeek: [], projects: [], recentMeetings: [], followups: [], projectTree: [], notices: [],
  });
  async function mountHome(orgPages?: string[]) {
    mmBoot.value = boot('u2', '赵磊', false, orgPages ? { me: { person: { id: 'u2', name: '赵磊', deptId: 'd1' }, isAdmin: false, canCreateProject: false, orgPages } } : {});
    setup({ 'home.get': homeView, 'meeting.list': () => [], 'task.list': () => [] });
    const w = mountIt(HomeTab);
    await flushPromises();
    return w;
  }
  it('只授了首页和会议：「看全部任务」「全部项目」不出，任务 / 项目指标卡点不了；待处理指标卡照常', async () => {
    const w = await mountHome(['home', 'meetings']);
    expect(w.find('[data-test="mm-todo-empty-action"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-home-projects-all"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-home-projects-empty-action"]').exists()).toBe(false);
    for (const k of ['due', 'overdue', 'projects']) expect(w.find(`[data-test="mm-kpi-${k}"]`).attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-kpi-todos"]').attributes('disabled')).toBeUndefined();
    await w.find('[data-test="mm-kpi-due"]').trigger('click');
    expect(mmNav.value.tab).toBe('home');
  });
  it('不在组织里（没有 orgPages）：入口都在', async () => {
    const w = await mountHome();
    expect(w.find('[data-test="mm-todo-empty-action"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-home-projects-all"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-kpi-due"]').attributes('disabled')).toBeUndefined();
    await w.find('[data-test="mm-kpi-projects"]').trigger('click');
    expect(mmNav.value.tab).toBe('projects');
  });
});

describe('2 声纹库：换了被采集的人，上一个人的录音和授权作废', () => {
  const PEOPLE = [{ id: 'u1', name: '李娜', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }, { id: 'u3', name: '孙浩', deptId: 'd1' }] as MmPerson[];
  const pickerIn = (w: VueWrapper, dt: string) => w.findAllComponents(PersonPicker).find((c) => !!(c.element as Element).closest?.(`[data-test="${dt}"]`)) as unknown as VueWrapper;
  it('现场录音：A 录好、勾了授权后改成 B → 录音清掉（录音组件重建）、授权要重新勾，提交不可点', async () => {
    mmBoot.value = boot('u1', '李娜', true);
    setup({ 'voiceprint.list': () => [] });
    const w = mountIt(SettingsVoiceprint, { people: PEOPLE, depts: [{ id: 'd1', name: '运营' }] });
    await flushPromises();
    await w.find('[data-test="mm-vp-record"]').trigger('click');
    await flushPromises();
    pickerIn(w, 'mm-vp-record-dialog').vm.$emit('update:modelValue', 'u2');
    await flushPromises();
    const rec1 = w.findComponent(VoiceRecorder);
    rec1.vm.$emit('recorded', { data: 'QUJD', ext: 'webm', seconds: 12 });
    const consent = () => document.body.querySelector('[data-test="mm-vp-rec-consent"]') as HTMLInputElement;
    const submit = () => document.body.querySelector('[data-test="mm-vp-rec-submit"]') as HTMLButtonElement;
    consent().checked = true;
    consent().dispatchEvent(new Event('change'));
    await flushPromises();
    expect(submit().disabled).toBe(false);
    pickerIn(w, 'mm-vp-record-dialog').vm.$emit('update:modelValue', 'u3');
    await flushPromises();
    expect(consent().checked).toBe(false);
    expect(submit().disabled).toBe(true);
    expect(w.findComponent(VoiceRecorder).vm).not.toBe(rec1.vm);
    // B 再勾授权也提交不了：没有 B 的录音
    consent().checked = true;
    consent().dispatchEvent(new Event('change'));
    await flushPromises();
    expect(submit().disabled).toBe(true);
  });
  it('导入录音：勾了授权后换人 → 授权取消', async () => {
    mmBoot.value = boot('u1', '李娜', true);
    setup({ 'voiceprint.list': () => [] });
    const w = mountIt(SettingsVoiceprint, { people: PEOPLE, depts: [{ id: 'd1', name: '运营' }] });
    await flushPromises();
    await w.find('[data-test="mm-vp-import"]').trigger('click');
    await flushPromises();
    pickerIn(w, 'mm-vp-import-dialog').vm.$emit('update:modelValue', 'u2');
    await flushPromises();
    const consent = () => document.body.querySelector('[data-test="mm-vp-consent"]') as HTMLInputElement;
    consent().checked = true;
    consent().dispatchEvent(new Event('change'));
    await flushPromises();
    expect(consent().checked).toBe(true);
    pickerIn(w, 'mm-vp-import-dialog').vm.$emit('update:modelValue', 'u3');
    await flushPromises();
    expect(consent().checked).toBe(false);
  });
});

describe('3 / 12 上传区：只读不给按钮；和底部操作条共用一个忙碌状态', () => {
  it('项目结项中：处理失败不给「重试」「换文件重新上传」；待上传不给「选择文件」', async () => {
    mmBoot.value = boot('u1', '李娜', false);
    const d = { ...detailOf(failed(), { isHost: true }), projectStatus: 'closing' as const };
    const w = mountIt(UploadPanel, { detail: d, live: null, now: Date.now(), waitFrom: 0 });
    expect(w.find('[data-test="mm-retry"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-repick-files"]').exists()).toBe(false);
    await w.setProps({ detail: { ...d, meeting: meeting({ status: 'pending_upload', files: [] }) } });
    expect(w.find('[data-test="mm-pick-files"]').exists()).toBe(false);
    // 项目进行中照常有
    await w.setProps({ detail: { ...d, projectStatus: 'active' } });
    expect(w.find('[data-test="mm-retry"]').exists()).toBe(true);
  });

  it('上传区点了「重试」还没回来：底部操作条的「重试」也是灰的，点了不再发；反过来一样', async () => {
    mmBoot.value = boot('u1', '李娜', false);
    let release: () => void = () => {};
    const h = setup({ 'meeting.get': () => detailOf(failed(), { isHost: true }), 'meeting.retry': () => new Promise<void>((r) => { release = r; }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-retry"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-action-retry"]').attributes('disabled')).toBeDefined();
    await w.find('[data-test="mm-action-retry"]').trigger('click');
    await flushPromises();
    expect(h.count('meeting.retry')).toBe(1);
    release();
    await flushPromises();
    expect(w.find('[data-test="mm-action-retry"]').attributes('disabled')).toBeUndefined();
    // 底部操作条先点：上传区的「重试」灰
    await w.find('[data-test="mm-action-retry"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-retry"]').attributes('disabled')).toBeDefined();
    await w.find('[data-test="mm-retry"]').trigger('click');
    await flushPromises();
    expect(h.count('meeting.retry')).toBe(2);
    release();
    await flushPromises();
  });
});

describe('4 / 5 会议详情', () => {
  it('催办冷却到点，「催办」自己恢复（不用刷新）', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    mmBoot.value = boot('u1', '李娜', false);
    const m = meeting({ status: 'pending_confirm', confirmations: [{ personId: 'u1', status: 'confirmed' }, { personId: 'u2', status: 'pending', remindedAt: Date.now() - MM_NUDGE_COOLDOWN_MS + 20_000 } as any] });
    setup({ 'meeting.get': () => detailOf(m, { isHost: true, isSpeaker: true, myLabels: ['S1'] }), 'people.list': () => ({ depts: [], people: [] }) });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-dtab-confirm"]').trigger('click');
    const btn = () => w.find('[data-test="mm-confirm-nudge-u2"]');
    expect(btn().attributes('disabled')).toBeDefined();
    vi.advanceTimersByTime(31_000);
    await flushPromises();
    expect(btn().attributes('disabled')).toBeUndefined();
  });

  it('审核通过时选「先 AI 重新整理」：进度提示说整理纪要，不说定稿', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    mmBoot.value = boot('u1', '李娜', false);
    let release: () => void = () => {};
    setup({
      'meeting.get': () => detailOf(meeting({ minutesStale: { at: 1, by: 'u1' } } as any), { isHost: true }),
      'meeting.minutes.reorganize': () => new Promise((r) => { release = () => r({ note: '' }); }),
    });
    const w = mountIt(MeetingDetail, { meetingId: 'm1' });
    await flushPromises();
    await w.find('[data-test="mm-action-approve"]').trigger('click');
    await flushPromises();
    vi.advanceTimersByTime(2100);
    await flushPromises();
    const note = w.find('[data-test="mm-busy-note"]').text();
    expect(note).toContain('重新整理纪要');
    expect(note).not.toContain('定稿');
    release();
    await flushPromises();
    expect(w.find('[data-test="mm-busy-note"]').exists()).toBe(false);
  });
});

describe('6 / 11 外壳：换身份', () => {
  const PEOPLE = { depts: [{ id: 'd1', name: '研发部', leaderIds: [] }], people: [{ id: 'u1', name: '林晓', deptId: 'd1' }, { id: 'u2', name: '赵磊', deptId: 'd1' }] };
  const card = (id: string) => ({ id, title: id, status: 'pending_review', time: 1, updatedAt: 1, taskCount: 0, needsMe: false });
  function mountShell() {
    const w = mount(MeetingMgmtWorkbenchView, {
      attachTo: document.body,
      global: {
        plugins: [createPinia()], mocks: { $t },
        stubs: { HomeTab: true, TasksTab: true, ProjectsTab: true, SettingsTab: true, MeetingDetail: true, MeetingAssistant: true },
        provide: { [routerKey as symbol]: { push: vi.fn(), back: vi.fn(), replace: vi.fn(async () => {}) }, [routeLocationKey as symbol]: { path: '/workbenches/meeting-mgmt', params: {}, query: {} } },
      },
    });
    wrappers.push(w);
    return w;
  }
  async function switchTo(w: VueWrapper, id: string) {
    await w.find('[data-test="mm-identity"]').trigger('click');
    await flushPromises();
    await w.find(`[data-test="mm-identity-${id}"]`).trigger('click');
    await flushPromises();
  }

  it('上一个身份从链接打开的会议：换身份后不再选中 / 钉住，改选新身份列表里的第一场', async () => {
    let current = boot('u1', '林晓', true);
    setup({
      boot: () => current,
      'people.list': () => PEOPLE,
      'identity.set': (p: any) => { current = boot(p.personId, '赵磊', false); return current.me; },
      'meeting.list': () => (current.me.person.id === 'u1' ? [card('mA')] : [card('mB')]),
    });
    const w = mountShell();
    await flushPromises();
    openLink({ kind: 'meeting', id: 'mA' });
    await flushPromises();
    expect(w.findComponent({ name: 'MeetingDetail' }).props('meetingId')).toBe('mA');
    await switchTo(w, 'u2');
    expect(mmNav.value.link).toBeUndefined();
    expect(mmNav.value.tab).toBe('meetings');
    expect(w.findComponent({ name: 'MeetingDetail' }).props('meetingId')).toBe('mB');
  });

  it('切换失败：原因写在列表上面，列表还在（可以再点）', async () => {
    let fail = true;
    const current = boot('u1', '林晓', true);
    const h = setup({
      boot: () => current,
      'people.list': () => PEOPLE,
      'identity.set': () => { if (fail) throw new Error('网络断了'); return current.me; },
    });
    const w = mountShell();
    await flushPromises();
    await switchTo(w, 'u2');
    expect(w.find('[data-test="mm-identity-error"]').text()).toContain('网络断了');
    expect(w.find('[data-test="mm-identity-u2"]').exists()).toBe(true);
    fail = false;
    await w.find('[data-test="mm-identity-u2"]').trigger('click');
    await flushPromises();
    expect(h.count('identity.set')).toBe(2);
    expect(w.find('[data-test="mm-identity-error"]').exists()).toBe(false);
  });
});

describe('7 方案草稿按身份分开', () => {
  it('管理员切成别人：看不到上一个身份没保存的草稿；切回来还在', () => {
    const d = { base: 'b', items: [], summary: 's', revs: [] };
    mmBoot.value = boot('u1', '林晓', true);
    setPlanDraft('m1', d);
    expect(getPlanDraft('m1')).toEqual(d);
    mmBoot.value = boot('u2', '赵磊', false);
    expect(getPlanDraft('m1')).toBeUndefined();
    mmBoot.value = boot('u1', '林晓', true);
    expect(getPlanDraft('m1')).toEqual(d);
  });
});

const PRESETS = [{ id: 'dashscope', protocol: 'chat-audio', baseUrl: 'https://x/v1', models: ['qwen3-asr-flash'], keyUrl: '' }];
function status(over: Record<string, any> = {}) {
  return {
    done: false,
    org: { source: 'demo', people: 20, depts: 6, lastSync: null, mentionable: 0 },
    push: { channel: null, hasWebhook: false, webhookMasked: '', appConfigured: false },
    me: { id: 'u1', name: '林晓', deptName: '运营中心', mobile: '', voiceprint: false },
    mobile: { running: false }, voiceprints: { collected: 0, total: 20 },
    hardware: { cpu: 'M5', cores: 18, memGb: 24, arch: 'arm64', platform: 'darwin', appleSilicon: true, freeDiskGb: 120 },
    models: { python: true, ffmpeg: true, asrModel: 'small', senseVoice: false, fireRed: false, speaker: false, asrReady: false },
    recommend: { engine: 'sensevoice', installIds: ['asr-meeting-sensevoice'], sizeMb: 228, estMinPerHour: 2, workers: 1, tier: 'good', speakerInstallId: 'speaker-campplus' },
    estimates: { firered: 12, sensevoice: 2 },
    asr: { mode: 'local', localModel: 'auto', cloud: null, presets: PRESETS },
    ...over,
  };
}
const dl = (over: Record<string, unknown>) => ({ activeId: null, queue: [], percent: null, line: '', error: '', updatedAt: 1, ...over });

describe('8 转写模型：只显示自己的下载错误', () => {
  it('声纹模型下载失败不显示在这里；转写模型下载失败照常显示', async () => {
    mmBoot.value = boot('u1', '林晓', true);
    // 主进程的下载状态：setup.status 和事件给的是同一份
    let state = dl({ error: '声纹模型下载失败' });
    setup({ 'setup.status': () => status({ modelDownload: state }) });
    const w = mountIt(AsrModelPicker);
    await flushPromises();
    expect(w.find('[data-test="mm-asr-error"]').exists()).toBe(false);
    const send = async (s: Record<string, unknown>) => { state = dl(s); listeners.forEach((f) => f({ type: 'model_download', status: state })); await flushPromises(); };
    await send({ activeId: 'speaker-campplus', percent: 10 });
    await send({ error: '声纹模型下载失败' });
    expect(w.find('[data-test="mm-asr-error"]').exists()).toBe(false);
    await send({ activeId: 'asr-meeting-sensevoice', percent: 10 });
    await send({ error: '网络断了' });
    expect(w.find('[data-test="mm-asr-error"]').text()).toContain('网络断了');
  });
});

describe('9 / 10 配置引导', () => {
  function mountWizard(bootOver: Record<string, unknown> = {}) {
    mmBoot.value = boot('u1', '林晓', true, bootOver);
    const h = setup({ 'setup.status': () => status(), 'setup.llmTest': () => ({ ok: true, reply: '收到', ms: 1800 }), 'setup.finish': () => ({ ok: true }), 'people.list': () => ({ depts: [], people: [] }), 'mobile.status': () => ({ running: false }) });
    const w = mountIt(SetupWizard);
    return { w, h };
  }
  const account = { name: '林晓', companyRole: 'member', roleNames: [] };

  it('云端对应、还没对应：「完成」灰着并写明找企业管理员；企业管理统一配置、还没有通讯录：「完成」能点', async () => {
    const a = mountWizard({ account, binding: { personId: null, orgReady: true, canConfigure: false, isAdmin: false, mode: 'cloud' } });
    await flushPromises();
    expect(a.w.find('[data-test="mm-setup-done"]').attributes('disabled')).toBeDefined();
    expect(a.w.find('[data-test="mm-setup-done-why"]').text()).toContain('请联系企业管理员');
    a.w.unmount();
    wrappers = [];
    const b = mountWizard({ account, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: false, mode: 'cloud' }, wecomOrg: { managed: true, configured: false, hasWebhook: false, cardBaseUrl: '', dirSource: null, companyAdmin: false, following: false } });
    await flushPromises();
    expect(b.w.find('[data-test="mm-setup-done-why"]').exists()).toBe(false);
    expect(b.w.find('[data-test="mm-setup-done"]').attributes('disabled')).toBeUndefined();
    await b.w.find('[data-test="mm-setup-done"]').trigger('click');
    await flushPromises();
    expect(b.h.count('setup.finish')).toBe(1);
  });

  it('本机还没有企业微信组织架构（不是企业管理统一配置）：「完成」灰着，说先配置组织架构', async () => {
    const { w } = mountWizard({ account, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: false, mode: 'local' } });
    await flushPromises();
    expect(w.find('[data-test="mm-setup-done"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-setup-done-why"]').text()).toContain('企业微信组织架构还没配置');
  });

  it('大模型测通过后关掉引导再打开：这一步还是打勾的', async () => {
    const a = mountWizard();
    await flushPromises();
    await a.w.find('[data-test="mm-setup-step-ai"]').trigger('click');
    await a.w.find('[data-test="mm-setup-llm-test"]').trigger('click');
    await flushPromises();
    expect(a.w.find('[data-test="mm-setup-step-ai"]').classes()).toContain('ok');
    a.w.unmount();
    wrappers = [];
    const b = mountWizard();
    await flushPromises();
    expect(b.w.find('[data-test="mm-setup-step-ai"]').classes()).toContain('ok');
    expect(b.h.count('setup.llmTest')).toBe(0);
  });
});
