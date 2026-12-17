/**
 * 会议智能管理 2.16.0「会议助手能办页面上的发言人 / 流程按钮」服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织 + 「刘延泽」，假模型。
 *
 * 用户 2026-12-17：「全部的发言人都改成刘延泽」回「这个我做不了」—— 改 / 指认发言人、试听、标外部或杂音、这段不是我、维持原样、
 * 代确认、终审退回、AI 重新整理纪要、取消处理、总结报告通过 / 重新生成都要能在助手里办。
 * 每条：助手出的卡 → 界面点了发哪个通道、什么参数（renderer 的 runSteps，和页面上的按钮同一个）→ 真的发过去，数据照页面上那样变。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-a216-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
vi.mock('../../../renderer/i18n', () => ({ t: (s: string, a?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_: string, k: string) => String(a?.[k] ?? k)) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService } from './service';
import type { MmLlm } from './llm';
import type { MmAssistAction, MmMeeting } from '../../../shared/meetingMgmt/types';
import { initialForm, runSteps } from '../../../renderer/workbenches/meeting-mgmt/assistActions';
import { markNameSaid, pageToolSaid, segmentsSaid, speakerLabelsSaid } from './pipeline/assistChat';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-a216-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const CAP = 'mt_east_capacity'; // 待指认 · 主持人吴刚 · 有没认出来的发言人
const A2 = 'mt_a2_review'; // 待确认 · 主持人陈立峰
const WEEKLY = 'mt_df_weekly'; // 待终审 · 主持人林晓

function fakeLlm(route: unknown = { tool: 'ask_meeting', args: {} }): { llm: MmLlm; prompts: string[] } {
  const prompts: string[] = [];
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    return /^【会议助手:route】/.test(prompt) ? JSON.stringify(route) : null;
  };
  return { llm, prompts };
}
const routed = (prompts: string[]): boolean => prompts.some((p) => p.startsWith('【会议助手:route】'));

async function make(dir: string, llm: MmLlm = fakeLlm().llm) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const svc = new MeetingMgmtService({
    store, llm, emit: () => {}, now: () => NOW, logger: { warn: vi.fn(), info: vi.fn() },
    ext: {
      startScheduler: vi.fn(() => () => {}), seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) }, createWecomBot: () => ({ start: () => {}, stop: async () => {} }),
      // 试听：截出来的片段（真截要 ffmpeg）
      exportSpeakerClip: async ({ workDir, label }: { workDir: string; label: string }) => {
        mkdirSync(workDir, { recursive: true });
        const p = join(workDir, `clip-${label}.wav`);
        writeFileSync(p, 'RIFF-fake');
        return p;
      },
    } as any,
  });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  await call('linxiao', 'boot');
  store.update((st) => { st.org.people.push({ id: 'XiaoLiu', name: '刘延泽', deptId: 'd_ops', wecomUserId: 'XiaoLiu' }); });
  const meeting = (id: string): MmMeeting => store.read().meetings.find((m) => m.id === id)!;
  /** 助手出卡 → 界面点了要发的（和页面上的按钮同一个通道、参数） */
  const card = async (actor: string, message: string, focus: Record<string, string>): Promise<any> => call(actor, 'assist.chat', { message, focus });
  const steps = (a: MmAssistAction) => runSteps(a, initialForm(a) ?? {});
  /** 照界面的顺序真的发过去 */
  const exec = async (actor: string, a: MmAssistAction): Promise<unknown> => {
    let res: unknown;
    for (const s of steps(a)!) res = await call(actor, s.channel, s.payload);
    return res;
  };
  return { svc, store, call, meeting, card, steps, exec };
}
const unknownLabels = (m: MmMeeting): string[] => m.speakers.filter((s) => !s.personId && !s.kind).map((s) => s.label);
const num = (label: string): string => label.replace(/^S/, '');

describe('1. 改发言人：一段、全部（用户原话「全部的发言人都改成刘延泽」）', () => {
  it('「全部的发言人都改成刘延泽」：卡上列出每位发言人 → 刘延泽，点了按位走 meeting.speaker.assign（和「更正发言人」一样），全场都记在刘延泽名下', async () => {
    const f = fakeLlm();
    const t = await make('c1a', f.llm);
    const m0 = t.meeting(CAP);
    const r = await t.card('wugang', '全部的发言人都改成刘延泽', { meetingId: CAP });
    expect(r.kind).toBe('action');
    expect(r.action.type).toBe('change_speaker');
    expect(routed(f.prompts)).toBe(false);
    const labels = m0.speakers.filter((s) => s.kind !== 'ignored').map((s) => s.label);
    expect(r.action.changes.map((c: any) => [c.kind, c.label, c.toId, c.toName])).toEqual(labels.map((l) => ['speaker', l, 'XiaoLiu', '刘延泽']));
    expect(t.steps(r.action)).toEqual(labels.map((label) => ({ channel: 'meeting.speaker.assign', payload: { id: CAP, label, personId: 'XiaoLiu' } })));
    await t.exec('wugang', r.action);
    const m = t.meeting(CAP);
    for (const g of m.segments) expect(m.speakers.find((s) => s.label === g.speakerLabel)?.personId).toBe('XiaoLiu');
  });

  it('一段：「把『换型时间要算进去』这段的发言人改成刘延泽」→ 只改这一段，走 meeting.segment.speaker', async () => {
    const t = await make('c1b');
    const seg = t.meeting(CAP).segments.find((g) => g.text.includes('换型时间要算进去'))!;
    const othersBefore = t.meeting(CAP).segments.filter((g) => g.id !== seg.id && g.speakerLabel === seg.speakerLabel).map((g) => g.id);
    const r = await t.card('wugang', '把『换型时间要算进去』这段的发言人改成刘延泽', { meetingId: CAP });
    expect(r.action).toMatchObject({ type: 'change_speaker', changes: [{ kind: 'segment', segmentId: seg.id, toId: 'XiaoLiu', fromName: '罗军' }] });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.segment.speaker', payload: { id: CAP, segmentId: seg.id, personId: 'XiaoLiu' } }]);
    await t.exec('wugang', r.action);
    const m = t.meeting(CAP);
    const moved = m.segments.find((g) => g.id === seg.id)!;
    expect(m.speakers.find((s) => s.label === moved.speakerLabel)?.personId).toBe('XiaoLiu');
    // 罗军别的段不动
    expect(m.segments.filter((g) => g.id !== seg.id && g.speakerLabel === seg.speakerLabel).map((g) => g.id)).toEqual(othersBefore);
  });

  it('名字对不上、重名：问，不猜', async () => {
    const t = await make('c1c');
    const r1 = await t.card('wugang', '全部的发言人都改成刘延泽泽', { meetingId: CAP });
    expect(r1).toMatchObject({ kind: 'text' });
    expect(r1.text).toContain('是「刘延泽」吗');
    t.store.update((st) => { st.org.people.push({ id: 'LiuYZ2', name: '刘延泽', deptId: 'd_prod' }); });
    const r2 = await t.card('wugang', '全部的发言人都改成刘延泽', { meetingId: CAP });
    expect(r2.kind).toBe('text');
    expect(r2.text).toContain('通讯录里有 2 位「刘延泽」');
    const r3 = await t.card('wugang', '这段的发言人改成罗军', { meetingId: CAP });
    expect(r3.kind).toBe('text');
    expect(r3.text).toContain('是哪一段');
  });

  it('不抢「改发言里的文字」：「把发言里的『测算』改成『核算』」照常是改文字', async () => {
    const f = fakeLlm({ tool: 'revise_transcript', args: {} });
    const t = await make('c1d', f.llm);
    // 假模型不改文字（会报「AI 暂时不可用」）：这里只看它交给了改发言文字，没有出「改发言人」卡
    const r = await t.call('wugang', 'assist.chat', { message: '把发言里的『测算』改成『核算』', focus: { meetingId: CAP }, targets: ['transcript', 'minutes'] }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(r.kind).not.toBe('action');
    expect(routed(f.prompts)).toBe(true);
    expect(f.prompts.some((p) => p.startsWith('【会议助手:transcript-revise】'))).toBe(true);
  });

  it('不是主持人：不给（页面上也没有「改发言人」）', async () => {
    const t = await make('c1e');
    const r = await t.card('luojun', '全部的发言人都改成刘延泽', { meetingId: CAP }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(r.action?.type).not.toBe('change_speaker');
  });
});

describe('2. 指认发言人：说话人1 / 2 对上通讯录里的人', () => {
  it('「说话人A是罗军，说话人B是刘延泽」→ 两位各自指认，走 meeting.speaker.assign', async () => {
    const t = await make('c2');
    const [a, b] = unknownLabels(t.meeting(CAP));
    expect(a && b).toBeTruthy();
    const r = await t.card('wugang', `说话人${num(a!)}是罗军，说话人${num(b!)}是刘延泽`, { meetingId: CAP });
    expect(r.action.changes.map((c: any) => [c.label, c.toId])).toEqual([[a, 'luojun'], [b, 'XiaoLiu']]);
    expect(t.steps(r.action)).toEqual([
      { channel: 'meeting.speaker.assign', payload: { id: CAP, label: a, personId: 'luojun' } },
      { channel: 'meeting.speaker.assign', payload: { id: CAP, label: b, personId: 'XiaoLiu' } },
    ]);
    await t.exec('wugang', r.action);
    const m = t.meeting(CAP);
    expect(m.speakers.find((s) => s.label === a)?.personId).toBe('luojun');
    expect(m.speakers.find((s) => s.label === b)?.personId).toBe('XiaoLiu');
  });
});

describe('2b. 换个说法', () => {
  it('「说话人N不是罗军，是刘延泽」「刘延泽是说话人M」都认；「这段不是我，是刘延泽说的」没说哪段就问', async () => {
    const t = await make('c2b');
    const [a, b] = unknownLabels(t.meeting(CAP));
    const r1 = await t.card('wugang', `说话人${num(a!)}不是罗军，是刘延泽`, { meetingId: CAP });
    expect(t.steps(r1.action)).toEqual([{ channel: 'meeting.speaker.assign', payload: { id: CAP, label: a, personId: 'XiaoLiu' } }]);
    const r2 = await t.card('wugang', `刘延泽是说话人${num(b!)}`, { meetingId: CAP });
    expect(t.steps(r2.action)).toEqual([{ channel: 'meeting.speaker.assign', payload: { id: CAP, label: b, personId: 'XiaoLiu' } }]);
    const r3 = await t.card('wugang', '这段不是我，是刘延泽说的', { meetingId: CAP });
    expect(r3.kind).toBe('text');
    expect(r3.text).toContain('是哪一段');
  });
});

describe('3. 试听片段、标外部人员 / 杂音', () => {
  it('「试听一下说话人N」→ meeting.speaker.clip，拿到能播的片段；没有录音时不给', async () => {
    const t = await make('c3a');
    const [a] = unknownLabels(t.meeting(CAP));
    const none = await t.card('wugang', `试听一下说话人${num(a!)}`, { meetingId: CAP }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(none.action?.type).not.toBe('play_speaker_clip');
    t.store.update((st) => { const m = st.meetings.find((x) => x.id === CAP)!; m.files = m.files.map((x) => ({ ...x, path: join(tmp, 'c3a.m4a') })); });
    const r = await t.card('wugang', `试听一下说话人${num(a!)}`, { meetingId: CAP });
    expect(r.action).toMatchObject({ type: 'play_speaker_clip', label: a });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.speaker.clip', payload: { id: CAP, label: a } }]);
    const res = await t.exec('wugang', r.action) as { dataUrl: string };
    expect(res.dataUrl).toMatch(/^data:audio\/wav;base64,/);
  });

  it('「把说话人N标成外部人员，客户王总」→ meeting.speaker.mark external；「说话人M是杂音」→ ignored', async () => {
    const t = await make('c3b');
    const [a, b] = unknownLabels(t.meeting(CAP));
    const r = await t.card('wugang', `把说话人${num(a!)}标成外部人员，客户王总`, { meetingId: CAP });
    expect(r.action).toMatchObject({ type: 'mark_speaker', kind: 'external', name: '客户王总' });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.speaker.mark', payload: { id: CAP, label: a, kind: 'external', name: '客户王总' } }]);
    await t.exec('wugang', r.action);
    expect(t.meeting(CAP).speakers.find((s) => s.label === a)).toMatchObject({ kind: 'external', externalName: '客户王总' });
    const r2 = await t.card('wugang', `说话人${num(b!)}是杂音`, { meetingId: CAP });
    expect(t.steps(r2.action)).toEqual([{ channel: 'meeting.speaker.mark', payload: { id: CAP, label: b, kind: 'ignored' } }]);
    await t.exec('wugang', r2.action);
    expect(t.meeting(CAP).speakers.find((s) => s.label === b)?.kind).toBe('ignored');
  });
  it('一句里又指认、又标杂音：只标说了杂音的那位', async () => {
    const t = await make('c3c');
    const [a, b] = unknownLabels(t.meeting(CAP));
    const r = await t.card('wugang', `说话人${num(a!)}是罗军，说话人${num(b!)}是杂音`, { meetingId: CAP });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.speaker.mark', payload: { id: CAP, label: b, kind: 'ignored' } }]);
  });
});

describe('4. 这段不是我 / 维持原样', () => {
  it('发言人：「『首件有两项尺寸超差』这段不是我」→ meeting.segment.dispute；主持人「维持原样」→ meeting.segment.dispute.keep', async () => {
    const t = await make('c4');
    const seg = t.meeting(A2).segments.find((g) => g.text.includes('首件有两项尺寸超差'))!;
    const r = await t.card('sunhao', '『首件有两项尺寸超差』这段不是我', { meetingId: A2 });
    expect(r.action).toMatchObject({ type: 'dispute_segment', segments: [{ segmentId: seg.id }] });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.segment.dispute', payload: { id: A2, segmentId: seg.id, note: '' } }]);
    await t.exec('sunhao', r.action);
    expect(t.meeting(A2).segments.find((g) => g.id === seg.id)?.disputed?.by).toBe('sunhao');
    // 别人的段不让标
    const other = await t.card('sunhao', '『卡扣问题和夹具定位有关』这段不是我', { meetingId: A2 });
    expect(other.kind).toBe('text');
    expect(other.text).toContain('没有记在你名下');

    const k = await t.card('chenlifeng', '维持原样', { meetingId: A2 });
    expect(k.action).toMatchObject({ type: 'keep_disputed', segments: [{ segmentId: seg.id, speakerName: '孙浩' }] });
    expect(t.steps(k.action)).toEqual([{ channel: 'meeting.segment.dispute.keep', payload: { id: A2, segmentId: seg.id } }]);
    await t.exec('chenlifeng', k.action);
    expect(t.meeting(A2).segments.find((g) => g.id === seg.id)?.disputed).toBeUndefined();
  });
});

describe('5. 代确认（主持人，已离职的发言人）', () => {
  it('「帮孙浩确认发言」→ meeting.confirm.proxy confirm；在职的人不给代；不是主持人不给', async () => {
    const t = await make('c5');
    const qName = t.store.read().org.people.find((p) => p.id === 'sunhao')!.name;
    // 在职：不给这个本事（页面上也没有「代为确认」），照流程说
    const r0 = await t.card('chenlifeng', `帮${qName}确认发言`, { meetingId: A2 }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(r0.action?.type).not.toBe('proxy_confirm');
    t.store.update((st) => { st.org.people.find((p) => p.id === 'sunhao')!.left = true; });
    const r = await t.card('chenlifeng', `帮${qName}确认发言`, { meetingId: A2 });
    expect(r.action).toMatchObject({ type: 'proxy_confirm', personId: 'sunhao', mode: 'confirm' });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.confirm.proxy', payload: { id: A2, personId: 'sunhao', mode: 'confirm', note: '' } }]);
    const skip = await t.card('chenlifeng', `跳过${qName}，他已经离职了`, { meetingId: A2 });
    expect(t.steps(skip.action)).toEqual([{ channel: 'meeting.confirm.proxy', payload: { id: A2, personId: 'sunhao', mode: 'skip', note: '' } }]);
    const notHost = await t.card('zhengkai', `帮${qName}确认发言`, { meetingId: A2 }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(notHost.action?.type).not.toBe('proxy_confirm');
    await t.exec('chenlifeng', r.action);
    expect(t.meeting(A2).confirmations.find((c) => c.personId === 'sunhao')).toMatchObject({ status: 'confirmed', proxy: { by: 'chenlifeng', mode: 'confirm' } });
  });
});

describe('6. 终审退回', () => {
  it('「把赵磊的发言退回，原因是数字不对」→ meeting.review.return，只赵磊回到待确认', async () => {
    const t = await make('c6');
    const r = await t.card('linxiao', '把赵磊的发言退回，原因是数字不对', { meetingId: WEEKLY });
    expect(r.action).toMatchObject({ type: 'return_speech', personId: 'zhaolei', personName: '赵磊', note: '数字不对' });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.review.return', payload: { id: WEEKLY, personId: 'zhaolei', note: '数字不对' } }]);
    await t.exec('linxiao', r.action);
    const m = t.meeting(WEEKLY);
    expect(m.status).toBe('pending_confirm');
    expect(m.confirmations.find((c) => c.personId === 'zhaolei')?.status).toBe('pending');
    expect(m.confirmations.filter((c) => c.personId !== 'zhaolei').every((c) => c.status === 'confirmed')).toBe(true);
  });
  it('说的不是这场的发言人：说清楚，不出卡', async () => {
    const t = await make('c6b');
    const r = await t.card('linxiao', '把刘延泽的发言退回', { meetingId: WEEKLY });
    expect(r).toMatchObject({ kind: 'text' });
    expect(r.text).toContain('「刘延泽」不是这场会议的发言人');
  });
});

describe('7. AI 重新整理纪要', () => {
  it('「AI 重新整理一下纪要」→ meeting.minutes.reorganize；手改过的提示会被覆盖', async () => {
    const t = await make('c7');
    t.store.update((st) => { st.meetings.find((m) => m.id === CAP)!.minutesHandEdited = true; });
    const r = await t.card('wugang', 'AI 重新整理一下纪要', { meetingId: CAP });
    expect(r.action).toEqual({ type: 'reorganize_minutes', meetingId: CAP, meetingTitle: '产能测算讨论会', handEdited: true });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.minutes.reorganize', payload: { id: CAP } }]);
  });
});

describe('8. 取消正在进行的处理', () => {
  it('「取消转写」→ meeting.process.cancel，会议标成已取消；没在处理时不给', async () => {
    const t = await make('c8');
    const none = await t.card('wugang', '取消转写', { meetingId: CAP }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(none.action?.type).not.toBe('cancel_processing');
    t.store.update((st) => { const m = st.meetings.find((x) => x.id === CAP)!; m.status = 'processing'; m.process = { stage: 'transcribe', progress: 30, log: [] } as any; });
    const r = await t.card('wugang', '取消转写', { meetingId: CAP });
    expect(r.action).toEqual({ type: 'cancel_processing', meetingId: CAP, meetingTitle: '产能测算讨论会' });
    expect(t.steps(r.action)).toEqual([{ channel: 'meeting.process.cancel', payload: { id: CAP } }]);
    await t.exec('wugang', r.action);
    expect(t.meeting(CAP)).toMatchObject({ status: 'failed', process: { cancelled: true } });
  });
});

describe('9. 项目总结报告：审核通过 / 重新生成', () => {
  it('结项中的项目负责人：「重新生成总结报告」→ project.summary.regenerate；「审核通过并归档」→ project.summary.approve，项目归档', async () => {
    const t = await make('c9');
    t.store.update((st) => { const p = st.projects.find((x) => x.id === 'pj_east')!; p.status = 'closing'; p.summary = { markdown: '# 总结', generatedAt: NOW, editedAt: NOW } as any; });
    const g = await t.card('wugang', '重新生成总结报告', { projectId: 'pj_east' });
    expect(g.action).toEqual({ type: 'regenerate_summary', projectId: 'pj_east', projectName: '华东生产基地扩产', edited: true });
    expect(t.steps(g.action)).toEqual([{ channel: 'project.summary.regenerate', payload: { id: 'pj_east' } }]);
    const a = await t.card('wugang', '审核通过并归档', { projectId: 'pj_east' });
    expect(a.action).toEqual({ type: 'approve_summary', projectId: 'pj_east', projectName: '华东生产基地扩产' });
    expect(t.steps(a.action)).toEqual([{ channel: 'project.summary.approve', payload: { id: 'pj_east' } }]);
    // 不是项目负责人：不给
    const other = await t.card('luojun', '审核通过并归档', { projectId: 'pj_east' }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(other.action?.type).not.toBe('approve_summary');
    await t.exec('wugang', a.action);
    expect(t.store.read().projects.find((x) => x.id === 'pj_east')?.status).toBe('archived');
  });
});

describe('能做的事里报上新本事', () => {
  it('做不了的事回「现在我能：…」里有「指认 / 改发言人」', async () => {
    const t = await make('cz', fakeLlm({ tool: 'none', args: {} }).llm);
    const r = await t.card('wugang', '帮我把会议室空调调整到26度', { meetingId: CAP });
    expect(r.kind).toBe('text');
    expect(r.text).toContain('指认 / 改发言人（一段、一位或全部）');
  });
});

describe('路由（真的函数）：哪些话算这几样操作、哪些不算', () => {
  const NAMES = ['刘延泽', '罗军', '赵磊', '孙浩'];
  const HOST: any[] = ['ask_meeting', 'ask_overall', 'revise_transcript', 'revise_minutes', 'change_speaker', 'mark_speaker', 'play_speaker_clip', 'keep_disputed', 'reorganize_minutes'];
  it.each([
    ['全部的发言人都改成刘延泽', 'change_speaker'],
    ['说话人1是罗军', 'change_speaker'],
    ['指认说话人2为罗军', 'change_speaker'],
    ['把『换型时间』这段改成刘延泽说的', 'change_speaker'],
    ['这段是我说的，第 2 段', 'change_speaker'],
    ['重新整理纪要', 'reorganize_minutes'],
    ['试听一下说话人2', 'play_speaker_clip'],
    ['说话人3是杂音', 'mark_speaker'],
    ['说话人2是客户王总', 'mark_speaker'],
    ['都维持原样', 'keep_disputed'],
  ])('「%s」→ %s', (msg, tool) => expect(pageToolSaid(msg, HOST, NAMES)).toBe(tool));
  it.each([
    '赵磊说的就是刘延泽的意思', '罗军说的是对的，就按他的来', '把发言里的『测算』改成『核算』', '说话人1是谁？',
    '先别重新整理纪要', '指认发言人', '这场会上谁负责测算报告', '纪要里的摘要写得太长了，改短一点',
  ])('「%s」→ 不是（交给原来的路）', (msg) => expect(pageToolSaid(msg, HOST, NAMES)).toBeNull());
  it('「这段不是我，是刘延泽说的」：主持人能改就改发言人；只是发言人就标「不是我」', () => {
    expect(pageToolSaid('这段不是我，是刘延泽说的', [...HOST, 'dispute_segment'], NAMES)).toBe('change_speaker');
    expect(pageToolSaid('这段不是我，是刘延泽说的', ['ask_meeting', 'dispute_segment'], NAMES)).toBe('dispute_segment');
    expect(pageToolSaid('『首件超差』这段不是我', ['ask_meeting', 'dispute_segment'], NAMES)).toBe('dispute_segment');
  });
  it('流程按钮：取消处理、代确认、退回、总结；前面说了「别 / 先不」的不算', () => {
    expect(pageToolSaid('取消转写', ['cancel_processing'])).toBe('cancel_processing');
    expect(pageToolSaid('转写先停了吧', ['cancel_processing'])).toBe('cancel_processing');
    expect(pageToolSaid('不要取消处理', ['cancel_processing'])).toBeNull();
    expect(pageToolSaid('帮孙浩确认发言', ['proxy_confirm'], NAMES)).toBe('proxy_confirm');
    expect(pageToolSaid('跳过孙浩', ['proxy_confirm'], NAMES)).toBe('proxy_confirm');
    expect(pageToolSaid('帮我确认发言', ['proxy_confirm'], NAMES)).toBeNull();
    expect(pageToolSaid('把赵磊的发言退回', ['return_speech'], NAMES)).toBe('return_speech');
    expect(pageToolSaid('审核通过并归档', ['approve_summary', 'regenerate_summary'])).toBe('approve_summary');
    expect(pageToolSaid('先别归档', ['approve_summary', 'regenerate_summary'])).toBeNull();
    expect(pageToolSaid('重新生成总结报告', ['approve_summary', 'regenerate_summary'])).toBe('regenerate_summary');
    // 没有这个本事（不在那一步 / 不是那个人）：不认
    expect(pageToolSaid('取消转写', ['ask_meeting'])).toBeNull();
  });
  it('说的是哪位发言人 / 哪几段', () => {
    expect(speakerLabelsSaid('说话人1和S3，还有发言人 2', ['S1', 'S2', 'S3'])).toEqual(['S1', 'S3', 'S2']);
    expect(speakerLabelsSaid('张经理那组', ['S1', '张经理'])).toEqual(['张经理']);
    const segs = [{ id: 'a', start: 0, end: 5, text: '今天对一下口径' }, { id: 'b', start: 75, end: 80, text: '换型时间要算进去' }, { id: 'c', start: 90, end: 95, text: '口径按 1100 台' }];
    expect(segmentsSaid('『换型时间』这段', segs)).toEqual({ ids: ['b'], unclear: [] });
    expect(segmentsSaid('01:15 那段', segs)).toEqual({ ids: ['b'], unclear: [] });
    expect(segmentsSaid('第 3 段', segs)).toEqual({ ids: ['c'], unclear: [] });
    expect(segmentsSaid('『口径』这段', segs)).toEqual({ ids: [], unclear: ['『口径』'] });
    expect(segmentsSaid('这段', segs)).toBeNull();
  });
  it('外部人员的称呼', () => {
    expect(markNameSaid('把说话人2标成外部人员，客户王总')).toBe('客户王总');
    expect(markNameSaid('说话人2是客户王总')).toBe('客户王总');
    expect(markNameSaid('说话人2标成外部人员「李经理」')).toBe('李经理');
    expect(markNameSaid('说话人2是外部的')).toBe('');
  });
});
