// @vitest-environment happy-dom
/**
 * 手机页（H5）· 人工环节：在 happy-dom 里真跑页面脚本，fetch 打桩，核对手机上的主持人 / 发言人能把流程推下去：
 *   指认时标外部人员（文字记录昵称预填）/ 无效杂音；外部人员、杂音、已离职的显示；「这段不是我」与撤回；
 *   确认带版本；主持人代离职的人确认 / 跳过、处理「不是我」、逐段改给外部人员；排队中可取消；「我的」里关补充、删样本。
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../../util/quitRegistry', () => ({ onAppWillQuit: () => {} }));

import { MM_APP_JS } from './appScript';
import { buildPageScript } from './pages';

type Responder = (action: string, payload: any) => unknown;
interface Mounted { calls: Array<{ action: string; payload: any }> }

const ME = { id: 'p1', name: '赵磊', deptId: 'd1' };
const HOST = { id: 'p2', name: '李娜', deptId: 'd1' };
const bootOf = (person: any) => ({ me: { person, isAdmin: false, canCreateProject: false }, badges: { home: 0, meetings: 0, tasks: 0 } });
const PEOPLE = { depts: [{ id: 'd1', name: '研发部', leaderIds: ['p1'] }], people: [ME, HOST, { id: 'p3', name: '周婷', deptId: 'd1' }] };

function mount(url: string, responder: Responder): Mounted {
  document.body.innerHTML = '<div id="app"></div>';
  history.replaceState(null, '', url);
  const calls: Mounted['calls'] = [];
  (globalThis as any).fetch = vi.fn(async (u: string, init?: any) => {
    if (/^api\/meta/.test(String(u))) return { status: 200, ok: true, json: async () => ({ maxUploadBytes: 10_000_000, httpsBase: '' }) };
    const body = JSON.parse(init?.body || '{}');
    calls.push({ action: body.action, payload: body.payload });
    let r: any;
    try { r = responder(body.action, body.payload); } catch (e) { return { status: 200, ok: true, json: async () => ({ ok: false, error: (e as Error).message }) }; }
    return { status: 200, ok: true, json: async () => ({ ok: true, data: r ?? null }) };
  });
  // eslint-disable-next-line no-new-func
  new Function(buildPageScript(MM_APP_JS))();
  return { calls };
}

async function waitFor<T>(fn: () => T | null | undefined | false, ms = 3000): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v as T;
    if (Date.now() - t0 > ms) throw new Error(`waitFor timeout; body = ${document.body.innerHTML.slice(-2500)}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
/** 当前打开的底部弹层的第 i 个按钮（formSheet / confirmBox：0 取消、1 确定）；上一个弹层收起动画期间还在 DOM 里，只认 .show 的 */
const sheetBtn = (i: number) => waitFor(() => {
  const list = document.querySelectorAll(`.mask.show .sheet-f [data-i="${i}"]`);
  return (list[list.length - 1] as HTMLElement | undefined) || null;
});
/** 等当前弹层收起（提交完要先关掉，下一个弹层才不会和它混在一起） */
const sheetClosed = () => waitFor(() => !document.querySelector('.mask.show'));
/** 当前打开的弹层里的元素 */
const inSheet = (sel: string) => waitFor(() => {
  const list = document.querySelectorAll(`.mask.show ${sel}`);
  return (list[list.length - 1] as HTMLElement | undefined) || null;
});

beforeEach(() => { document.querySelectorAll('.mask,.toast').forEach((n) => n.remove()); });

const baseMeeting = (over: any = {}) => ({
  id: 'm1', projectId: 'pr1', title: '客户沟通会', time: Date.now(), source: 'offline', hostId: 'p2', attendeeIds: ['p1', 'p2', 'p3'],
  files: [], taskIds: [], topics: [], decisions: [], summaryLines: [], confirmations: [], ...over,
});
const detailOf = (meeting: any, my: any, extra: any = {}) => ({
  meeting, projectName: 'A2', projectStatus: 'active',
  names: { p1: { name: '赵磊' }, p2: { name: '李娜' }, p3: { name: '周婷', left: true } },
  my, confirm: { done: 0, total: meeting.confirmations.length }, tasks: [], ...extra,
});

describe('手机页 · 主持人指认：外部人员 / 无效杂音', () => {
  it('选「外部人员」弹出称呼（文字记录昵称预填），提交走 meeting.speaker.mark；选「无效」直接标', async () => {
    const meeting = baseMeeting({
      status: 'pending_assign',
      speakers: [{ label: 'S1', personId: 'p2', matchedBy: 'voiceprint', score: 0.8 }, { label: 'Tom' }, { label: 'S4' }],
      segments: [{ id: 'g1', start: 0, end: 5, speakerLabel: 'S1', text: '开会' }, { id: 'g2', start: 5, end: 9, speakerLabel: 'Tom', text: 'Price?' }, { id: 'g3', start: 9, end: 12, speakerLabel: 'S4', text: '嗡' }],
    });
    const m = mount('/m?t=tok#/meeting/m1', (a) => (a === 'boot' ? bootOf(HOST) : a === 'people.list' ? PEOPLE
      : a === 'meeting.get' ? detailOf(meeting, { isHost: true, isSpeaker: true, myLabels: ['S1'] }) : { ok: true }));
    const sel = await waitFor(() => $('select[data-slot="Tom"]') as HTMLSelectElement | null);
    expect([...sel.options].map((o) => o.value)).toEqual(expect.arrayContaining(['__external', '__ignored']));
    expect(document.body.textContent).toContain('有 2 位发言人没有识别出来');
    sel.value = '__external';
    ($('[data-act="assign"][data-label="Tom"]') as HTMLElement).click();
    const input = await inSheet('#xn') as HTMLInputElement;
    expect(input.value).toBe('Tom'); // 文字记录里的昵称直接当称呼
    input.value = 'Tom (Client)';
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.speaker.mark'));
    expect(m.calls.find((c) => c.action === 'meeting.speaker.mark')!.payload).toEqual({ id: 'm1', label: 'Tom', kind: 'external', name: 'Tom (Client)' });
    // S4：标无效，不弹称呼；S 开头的编号不预填
    const s4 = await waitFor(() => $('select[data-slot="S4"]') as HTMLSelectElement | null);
    s4.value = '__ignored';
    ($('[data-act="assign"][data-label="S4"]') as HTMLElement).click();
    await waitFor(() => m.calls.filter((c) => c.action === 'meeting.speaker.mark').length === 2);
    expect(m.calls.filter((c) => c.action === 'meeting.speaker.mark')[1]!.payload).toEqual({ id: 'm1', label: 'S4', kind: 'ignored' });
  });

  it('称呼不填：弹层不关、给出提示，不发请求', async () => {
    const meeting = baseMeeting({ status: 'pending_assign', speakers: [{ label: 'S3' }], segments: [{ id: 'g1', start: 0, end: 5, speakerLabel: 'S3', text: 'x' }] });
    const m = mount('/m?t=tok#/meeting/m1', (a) => (a === 'boot' ? bootOf(HOST) : a === 'people.list' ? PEOPLE
      : a === 'meeting.get' ? detailOf(meeting, { isHost: true, isSpeaker: false, myLabels: [] }) : { ok: true }));
    const sel = await waitFor(() => $('select[data-slot="S3"]') as HTMLSelectElement | null);
    sel.value = '__external';
    ($('[data-act="assign"][data-label="S3"]') as HTMLElement).click();
    const input = await inSheet('#xn') as HTMLInputElement;
    expect(input.value).toBe('');
    (await sheetBtn(1)).click();
    await waitFor(() => $('.mask.show .sheet-err')?.textContent);
    expect(m.calls.some((c) => c.action === 'meeting.speaker.mark')).toBe(false);
  });
});

describe('手机页 · 发言人核对', () => {
  const meeting = () => baseMeeting({
    status: 'pending_confirm',
    speakers: [
      { label: 'S1', personId: 'p2' }, { label: 'S2', personId: 'p1' },
      { label: 'S3', kind: 'external', externalName: 'Mr. Lee' }, { label: 'S4', kind: 'ignored' },
    ],
    segments: [
      { id: 'g1', start: 0, end: 5, speakerLabel: 'S1', text: '开会' },
      { id: 'g2', start: 5, end: 9, speakerLabel: 'S2', text: '我来讲进度' },
      { id: 'g3', start: 9, end: 12, speakerLabel: 'S3', text: 'How about the price?' },
      { id: 'g4', start: 12, end: 14, speakerLabel: 'S4', text: '嗡嗡' },
      { id: 'g5', start: 14, end: 20, speakerLabel: 'S2', text: '这句其实是客户说的', disputed: { by: 'p1', at: Date.now() } },
    ],
    confirmations: [{ personId: 'p1', status: 'pending', rev: 3 }, { personId: 'p2', status: 'confirmed' }],
  });

  it('外部人员显示称呼和「外部」、杂音灰显；本人段有「这段不是我」，标过的显示撤回；确认带上版本', async () => {
    const m = mount('/m?t=tok#/meeting/m1', (a) => (a === 'boot' ? bootOf(ME) : a === 'people.list' ? PEOPLE
      : a === 'meeting.get' ? detailOf(meeting(), { isHost: false, isSpeaker: true, myLabels: ['S2'], confirmRev: 3 }, { disputes: 1 }) : { ok: true }));
    await waitFor(() => $('#seg-g2'));
    ($('[data-act="segFilter"][data-v="all"]') as HTMLElement).click();
    const g3 = await waitFor(() => $('#seg-g3'));
    expect(g3.textContent).toContain('Mr. Lee');
    expect(g3.textContent).toContain('外部');
    expect(g3.querySelector('[data-act="segDispute"]')).toBeNull();
    expect($('#seg-g4')!.className).toContain('ignored');
    expect($('#seg-g4')!.textContent).toContain('无效 / 杂音');
    expect($('#seg-g5')!.textContent).toContain('发言人说不是本人');
    expect($('#seg-g5 [data-act="segDispute"]')!.textContent).toContain('撤回');
    expect(document.body.textContent).toContain('等主持人处理');
    // 标「这段不是我」
    ($('#seg-g2 [data-act="segDispute"]') as HTMLElement).click();
    const ta = await inSheet('#dn') as HTMLTextAreaElement;
    ta.value = '我没说';
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.segment.dispute'));
    expect(m.calls.find((c) => c.action === 'meeting.segment.dispute')!.payload).toEqual({ id: 'm1', segmentId: 'g2', note: '我没说' });
    await sheetClosed();
    // 撤回
    (await waitFor(() => $('#seg-g5 [data-act="segDispute"]'))).click();
    await waitFor(() => m.calls.filter((c) => c.action === 'meeting.segment.dispute').length === 2);
    expect(m.calls.filter((c) => c.action === 'meeting.segment.dispute')[1]!.payload).toEqual({ id: 'm1', segmentId: 'g5', withdraw: true });
    // 确认：带上页面看到的版本
    (await waitFor(() => $('[data-act="confirmMine"]'))).click();
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.confirm'));
    expect(m.calls.find((c) => c.action === 'meeting.confirm')!.payload).toEqual({ id: 'm1', rev: 3 });
  });

  it('主持人改过、版本对不上：提示错误并重新加载（不会悄悄确认）', async () => {
    let gets = 0;
    const m = mount('/m?t=tok#/meeting/m1', (a) => {
      if (a === 'boot') return bootOf(ME);
      if (a === 'people.list') return PEOPLE;
      if (a === 'meeting.get') { gets++; return detailOf(meeting(), { isHost: false, isSpeaker: true, myLabels: ['S2'], confirmRev: 3 }); }
      if (a === 'meeting.confirm') throw new Error('主持人刚刚改过你的发言，请刷新页面、核对最新内容后再确认');
      return { ok: true };
    });
    (await waitFor(() => $('[data-act="confirmMine"]'))).click();
    (await sheetBtn(1)).click();
    await waitFor(() => $('.toast')?.textContent?.includes('请刷新页面'));
    await waitFor(() => gets >= 2);
    expect(m.calls.filter((c) => c.action === 'meeting.confirm')).toHaveLength(1);
  });
});

describe('手机页 · 主持人处理', () => {
  it('离职的人：代为确认 / 跳过带说明；「不是我」的段：确认就是本人、改给外部人员；需要重新整理时能一键整理', async () => {
    const meeting = baseMeeting({
      status: 'pending_confirm', minutesStale: { at: Date.now(), by: 'p2' },
      speakers: [{ label: 'S1', personId: 'p2' }, { label: 'S2', personId: 'p1' }, { label: 'S3', personId: 'p3' }],
      segments: [
        { id: 'g1', start: 0, end: 5, speakerLabel: 'S1', text: '开会' },
        { id: 'g2', start: 5, end: 9, speakerLabel: 'S2', text: '这句不是我', disputed: { by: 'p1', at: Date.now() } },
        { id: 'g3', start: 9, end: 12, speakerLabel: 'S3', text: '我负责采购' },
      ],
      confirmations: [{ personId: 'p1', status: 'pending' }, { personId: 'p2', status: 'confirmed' }, { personId: 'p3', status: 'pending' }],
    });
    const m = mount('/m?t=tok#/meeting/m1', (a) => (a === 'boot' ? bootOf(HOST) : a === 'people.list' ? PEOPLE
      : a === 'meeting.get' ? detailOf(meeting, { isHost: true, isSpeaker: true, myLabels: ['S1'] }, { disputes: 1 }) : { ok: true }));
    await waitFor(() => $('#confirm-list'));
    expect($('#note-proxy')!.textContent).toContain('周婷');
    expect($('#note-dispute')!.textContent).toContain('1 段');
    expect($('#note-stale')).not.toBeNull();
    // 在职的赵磊没有代确认按钮；离职的周婷有
    expect($('[data-act="proxyConfirm"][data-pid="p1"]')).toBeNull();
    ($('[data-act="proxyConfirm"][data-pid="p3"][data-mode="skip"]') as HTMLElement).click();
    const pn = await inSheet('#pn') as HTMLTextAreaElement;
    pn.value = '已离职联系不上';
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.confirm.proxy'));
    expect(m.calls.find((c) => c.action === 'meeting.confirm.proxy')!.payload).toEqual({ id: 'm1', personId: 'p3', mode: 'skip', note: '已离职联系不上' });
    await sheetClosed();
    // 「不是我」的段：确认就是本人
    (await waitFor(() => $('#seg-g2 [data-act="segKeep"]'))).click();
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.segment.dispute.keep'));
    expect(m.calls.find((c) => c.action === 'meeting.segment.dispute.keep')!.payload).toEqual({ id: 'm1', segmentId: 'g2' });
    await sheetClosed();
    // 改给外部人员
    (await waitFor(() => $('#seg-g2 [data-act="segMove"]'))).click();
    (await sheetBtn(1)).click(); // 外部人员
    await sheetClosed();
    const xn = await inSheet('#xn') as HTMLInputElement;
    xn.value = 'Customer Wang';
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.segment.speaker'));
    expect(m.calls.find((c) => c.action === 'meeting.segment.speaker')!.payload).toEqual({ id: 'm1', segmentId: 'g2', external: 'Customer Wang' });
    await sheetClosed();
    // 一键重新整理：点了就跑，不再先弹确认（2026-12-05 规则 3）
    (await waitFor(() => $('#note-stale [data-act="reorganize"]'))).click();
    // 没点任何弹层按钮就发出了请求 = 没有先弹确认
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.minutes.reorganize'));
  });

  it('排队中：显示前面还有几场，主持人能取消；不是主持人看不到取消', async () => {
    const meeting = baseMeeting({ status: 'processing', process: { stage: 'extract', progress: 0, queued: true, log: [] }, speakers: [], segments: [] });
    const m = mount('/m?t=tok#/meeting/m1', (a) => (a === 'boot' ? bootOf(HOST) : a === 'people.list' ? PEOPLE
      : a === 'meeting.get' ? detailOf(meeting, { isHost: true, isSpeaker: false, myLabels: [] }, { queue: { ahead: 2 }, can: { cancel: true } }) : { ok: true }));
    const q = await waitFor(() => $('#proc-queued'));
    expect(q.textContent).toContain('前面还有 2 场');
    ($('[data-act="cancelProc"]') as HTMLElement).click();
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'meeting.process.cancel'));
    await sheetClosed();
    mount('/m?t=tok#/meeting/m1', (a) => (a === 'boot' ? bootOf(ME) : a === 'people.list' ? PEOPLE
      : a === 'meeting.get' ? detailOf(meeting, { isHost: false, isSpeaker: false, myLabels: [] }, { queue: { ahead: 2 }, can: { cancel: false } }) : { ok: true }));
    await waitFor(() => $('#proc-queued'));
    expect($('[data-act="cancelProc"]')).toBeNull();
  });
});

describe('手机页 · 我的声纹', () => {
  it('能关会议补充（确认后）和删补充样本', async () => {
    const vp = [{ person: ME, status: 'collected', autoLearn: true, extraCount: 2 }];
    const m = mount('/m?t=tok#/me', (a) => (a === 'boot' ? bootOf(ME) : a === 'people.list' ? PEOPLE : a === 'voiceprint.list' ? vp : { ok: true }));
    const row = await waitFor(() => $('#vp-learn'));
    expect(row.textContent).toContain('已补 2 条');
    ($('[data-act="vpLearn"]') as HTMLElement).click();
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'voiceprint.autoLearn.set'));
    expect(m.calls.find((c) => c.action === 'voiceprint.autoLearn.set')!.payload).toEqual({ enabled: false });
    await sheetClosed();
    (await waitFor(() => $('[data-act="vpSamplesClear"]'))).click();
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'voiceprint.samples.clear'));
  });
});

describe('手机页 · 任务指派给别人', () => {
  const task = (over: any = {}) => ({
    id: 't1', projectId: 'pj1', meetingId: 'm1', title: '主控芯片到货跟踪', standard: '到货 200 套', due: '2026-12-15', status: 'in_progress', percent: 30,
    assigneeId: 'p1', ownerId: 'p2', ownerIds: ['p2'], assigneeName: '赵磊', ownerName: '李娜', deptName: '研发部', projectName: 'A2', meetingTitle: '周会',
    objectionHistory: [], progressLog: [], events: [], reminders: {}, overdue: false, overdueDays: 0, ...over,
  });
  const NAMES = { p1: '赵磊', p2: '李娜', p3: '周婷' };

  it('有权限才有「指派」；选人时不列现在接收的人；确认后发 task.assign（带说明），提示指派给了谁并重新加载', async () => {
    let current = task();
    const m = mount('/m?t=tok#/task/t1', (a, p) => {
      if (a === 'boot') return bootOf(ME);
      if (a === 'people.list') return PEOPLE;
      if (a === 'task.get') return { task: current, names: NAMES, roles: { ownerIds: ['p2'], deptLeadId: 'p1', executorId: 'p1' }, can: { progress: true, assign: true } };
      if (a === 'task.assign') { current = task({ assigneeId: p.assigneeId, assigneeName: '周婷', status: 'to_accept' }); return current; }
      return { ok: true };
    });
    // 2.1.0 三个角色：部门负责人看到的是「转给员工」（任务负责人看到「改派」，员工没有这个按钮）
    const b = await waitFor(() => $('[data-act="taskAssign"]'));
    expect(b.textContent).toBe('转给员工');
    b.click();
    await inSheet('#pk-list .pick-row');
    const rows = [...document.querySelectorAll('.mask.show #pk-list .pick-row')].map((r) => r.textContent || '');
    expect(rows.some((r) => r.includes('周婷'))).toBe(true);
    expect(rows.some((r) => r.includes('李娜'))).toBe(true);
    expect(rows.some((r) => r.includes('赵磊'))).toBe(false);
    const radio = (await inSheet('#pk-list input[value="p3"]')) as HTMLInputElement;
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    (await waitFor(() => { const l = document.querySelectorAll('.mask.show .btn.pri'); return (l[l.length - 1] as HTMLElement | undefined) || null; })).click();
    const note = (await inSheet('#an')) as HTMLTextAreaElement;
    expect(document.querySelector('.mask.show')!.textContent).toContain('周婷 会收到「新任务待接收」的通知');
    note.value = '  她在现场  ';
    (await sheetBtn(1)).click();
    await waitFor(() => m.calls.find((c) => c.action === 'task.assign'));
    expect(m.calls.filter((c) => c.action === 'task.assign').map((c) => c.payload)).toEqual([{ id: 't1', assigneeId: 'p3', note: '她在现场' }]);
    await waitFor(() => (document.querySelector('.toast')?.textContent || '').includes('已指派给 周婷'));
    await waitFor(() => m.calls.filter((c) => c.action === 'task.get').length >= 2);
  });

  it('没有权限：没有「指派」按钮；选人时取消：不发请求', async () => {
    const m = mount('/m?t=tok#/task/t1', (a) => (a === 'boot' ? bootOf(ME) : a === 'people.list' ? PEOPLE : a === 'task.get' ? { task: task(), names: NAMES, can: { progress: true } } : { ok: true }));
    await waitFor(() => $('[data-act="progress"]'));
    expect($('[data-act="taskAssign"]')).toBeNull();
    expect(m.calls.some((c) => c.action === 'task.assign')).toBe(false);
  });
});
