/**
 * 转写完成 / 失败通知的去重规则与内容（transcribeNotice.ts，纯函数）：
 * 上传人与主持人去重；本人要确认发言 / 终审时并进那一条；同一人在一次转写完成时最多一条；系统通知文案。
 */
import { describe, expect, it } from 'vitest';
import type { MmMeeting, MmMeetingStatus } from '../../../shared/meetingMgmt/types';
import { countsText, planTranscribeDone, planTranscribeFailed, transcribeCounts, transcribeRecipients } from './transcribeNotice';

function meeting(status: MmMeetingStatus, over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'mt_1', projectId: 'pj_1', title: '设备到货协调会', time: 1, source: 'upload' as any, hostId: 'host', attendeeIds: ['host', 'a', 'b'],
    createdBy: 'host', createdAt: 1, status, files: [],
    process: { stage: 'done', progress: 100, log: [], by: 'host' },
    speakers: [{ label: 'S1', personId: 'host' }, { label: 'S2', personId: 'a' }, { label: 'S3', personId: 'b' }],
    segments: [
      { id: 'g1', start: 0, end: 5, speakerLabel: 'S1', text: '一' },
      { id: 'g2', start: 5, end: 9, speakerLabel: 'S2', text: '二' },
      { id: 'g3', start: 9, end: 12, speakerLabel: 'S3', text: '三' },
    ],
    topics: [], decisions: [], summaryLines: [], confirmations: [], taskIds: [],
    ...over,
  } as MmMeeting;
}

/** 一个计划里每个人最多一条 */
function perPerson(drafts: Array<{ to: string }>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of drafts) out[d.to] = (out[d.to] || 0) + 1;
  return out;
}

describe('通知谁：上传人与主持人去重', () => {
  it('开始处理的人在前、主持人在后；同一个人只算一次；没有记录开始人时只通知主持人', () => {
    expect(transcribeRecipients(meeting('pending_confirm'))).toEqual(['host']);
    expect(transcribeRecipients(meeting('pending_confirm', { process: { stage: 'done', progress: 100, log: [], by: 'a' } }))).toEqual(['a', 'host']);
    expect(transcribeRecipients(meeting('pending_confirm', { process: { stage: 'done', progress: 100, log: [] } }))).toEqual(['host']);
  });
});

describe('段数与「待确认」段数', () => {
  it('发言人没认定的段（没有员工、也不是外部人员 / 杂音）算待确认；外部人员、杂音不算', () => {
    const m = meeting('pending_assign', {
      speakers: [{ label: 'S1', personId: 'host' }, { label: 'S2' }, { label: 'S3', kind: 'external', externalName: '客户' }, { label: 'S4', kind: 'ignored' }],
      segments: [
        { id: 'g1', start: 0, end: 1, speakerLabel: 'S1', text: '' }, { id: 'g2', start: 1, end: 2, speakerLabel: 'S2', text: '' },
        { id: 'g3', start: 2, end: 3, speakerLabel: 'S2', text: '' }, { id: 'g4', start: 3, end: 4, speakerLabel: 'S3', text: '' },
        { id: 'g5', start: 4, end: 5, speakerLabel: 'S4', text: '' }, { id: 'g6', start: 5, end: 6, speakerLabel: 'S9', text: '' },
      ],
    });
    expect(transcribeCounts(m)).toEqual({ segments: 6, unresolved: 3 });
    expect(countsText({ segments: 6, unresolved: 3 })).toBe('共 6 段发言，3 段待确认');
    expect(countsText({ segments: 4, unresolved: 0 })).toBe('共 4 段发言');
  });
});

describe('转写完成：去重与合并', () => {
  it('上传人 = 主持人、他也要确认发言：只收一条合并的「发言待确认」（写明转写完成），不单发「转写完成」；其他发言人照旧', () => {
    const p = planTranscribeDone(meeting('pending_confirm'), ['host', 'a', 'b'], 'A2 项目');
    expect(perPerson(p.drafts)).toEqual({ host: 1, a: 1, b: 1 });
    expect(p.drafts.some((d) => d.type === 'transcribe_done')).toBe(false);
    const host = p.drafts.find((d) => d.to === 'host')!;
    expect(host).toMatchObject({ type: 'speech_confirm', title: '转写完成，发言待确认：设备到货协调会', link: { kind: 'meeting', id: 'mt_1' } });
    expect(host.summary).toBe('共 3 段发言；请核对并确认你在会上的发言（A2 项目）');
    expect(p.drafts.find((d) => d.to === 'a')).toMatchObject({ type: 'speech_confirm', title: '发言待确认：设备到货协调会', summary: '请核对并确认你在会上的发言（A2 项目）' });
  });

  it('主持人不用确认发言（没说话）：单发一条「转写完成」，写明已通知几位发言人', () => {
    const m = meeting('pending_confirm', { speakers: [{ label: 'S2', personId: 'a' }, { label: 'S3', personId: 'b' }], segments: meeting('x' as any).segments.slice(1) });
    const p = planTranscribeDone(m, ['a', 'b'], 'A2 项目');
    expect(perPerson(p.drafts)).toEqual({ a: 1, b: 1, host: 1 });
    expect(p.drafts.find((d) => d.to === 'host')).toMatchObject({ type: 'transcribe_done', title: '转写完成：设备到货协调会', summary: '共 2 段发言；已通知 2 位发言人确认（A2 项目）' });
  });

  it('上传人不是主持人：上传人要确认 → 并进他的「发言待确认」；主持人另收一条「转写完成」；每人一条', () => {
    const m = meeting('pending_confirm', { process: { stage: 'done', progress: 100, log: [], by: 'a' }, speakers: [{ label: 'S2', personId: 'a' }, { label: 'S3', personId: 'b' }] });
    const p = planTranscribeDone(m, ['a', 'b'], 'P');
    expect(perPerson(p.drafts)).toEqual({ a: 1, b: 1, host: 1 });
    expect(p.drafts.find((d) => d.to === 'a')!.title).toBe('转写完成，发言待确认：设备到货协调会');
    expect(p.drafts.find((d) => d.to === 'b')!.title).toBe('发言待确认：设备到货协调会');
    expect(p.drafts.find((d) => d.to === 'host')!.type).toBe('transcribe_done');
  });

  it('待指认：主持人收「转写完成，请试听后指认」，上传人（非主持人）收「等主持人指认」；系统通知写段数与待确认段数', () => {
    const m = meeting('pending_assign', { process: { stage: 'done', progress: 100, log: [], by: 'a' }, speakers: [{ label: 'S1', personId: 'host' }, { label: 'S2' }, { label: 'S3', personId: 'b' }] });
    const p = planTranscribeDone(m, [], 'P');
    expect(perPerson(p.drafts)).toEqual({ a: 1, host: 1 });
    expect(p.drafts.find((d) => d.to === 'host')).toMatchObject({ type: 'transcribe_done', summary: '共 3 段发言，1 段待确认；请试听后指认发言人（P）' });
    expect(p.drafts.find((d) => d.to === 'a')!.summary).toBe('共 3 段发言，1 段待确认；等主持人指认发言人（P）');
    expect(p.desktop).toEqual({ title: '《设备到货协调会》转写完成', body: '共 3 段发言，1 段待确认；请试听后指认发言人', link: { kind: 'meeting', id: 'mt_1' } });
  });

  it('直接进待终审（没有要员工确认的发言）：主持人只收一条合并的「纪要待终审」', () => {
    const m = meeting('pending_review', { speakers: [{ label: 'S1', kind: 'external', externalName: '客户' }], segments: [{ id: 'g1', start: 0, end: 1, speakerLabel: 'S1', text: '' }] });
    const p = planTranscribeDone(m, [], 'P');
    expect(p.drafts).toEqual([{ to: 'host', type: 'minutes_review', title: '转写完成，纪要待终审：设备到货协调会', summary: '共 1 段发言；没有要员工确认的发言，请终审（P）', link: { kind: 'meeting', id: 'mt_1' } }]);
    expect(p.desktop.body).toBe('共 1 段发言；请终审纪要');
  });

  it('系统通知：完成时标题《会议名》转写完成、正文段数 + 下一步', () => {
    const p = planTranscribeDone(meeting('pending_confirm'), ['host', 'a', 'b'], 'P');
    expect(p.desktop).toMatchObject({ title: '《设备到货协调会》转写完成', body: '共 3 段发言；已通知 3 位发言人确认' });
  });
});

describe('转写失败', () => {
  it('上传人与主持人去重各一条「转写失败」，写原因和怎么办；系统通知同样写原因', () => {
    const m = meeting('failed', { process: { stage: 'transcribe', progress: 30, log: [], by: 'host', error: '没有检测到人声' } });
    const p = planTranscribeFailed(m, '没有检测到人声', 'P');
    expect(p.drafts).toEqual([{ to: 'host', type: 'transcribe_failed', title: '转写失败：设备到货协调会', summary: '原因：没有检测到人声；可以在会议详情里重试或换文件重新上传（P）', link: { kind: 'meeting', id: 'mt_1' } }]);
    expect(p.desktop).toEqual({ title: '《设备到货协调会》转写失败', body: '原因：没有检测到人声', link: { kind: 'meeting', id: 'mt_1' } });
    const m2 = meeting('failed', { process: { stage: 'transcribe', progress: 30, log: [], by: 'a' } });
    expect(planTranscribeFailed(m2, 'x', 'P').drafts.map((d) => d.to)).toEqual(['a', 'host']);
  });

  it('重新转写失败、已恢复原结果：说明已恢复', () => {
    const m = meeting('pending_confirm', { process: { stage: 'transcribe', progress: 30, log: [], by: 'host', restoredAt: 5, error: '模型加载失败' } });
    const p = planTranscribeFailed(m, '模型加载失败', 'P');
    expect(p.drafts[0]!.summary).toBe('原因：模型加载失败；重新转写没有完成，已恢复成重转前的结果（P）');
    expect(p.desktop.body).toBe('原因：模型加载失败；重新转写没有完成，已恢复成重转前的结果');
  });
});
