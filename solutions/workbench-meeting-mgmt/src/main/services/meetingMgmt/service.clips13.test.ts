/**
 * 2.0.13 按发言导出：prepareClipExport（权限、选段、时间轴来源：处理时记下的 / 单文件 / ffprobe 推算 / 对不上回落副本）、
 * renderClipExport（同名 .txt、回落说明）、只能在电脑端。落盘是真的（临时目录）；流水线、截取换成替身。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-c13-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
vi.mock('./pipeline/index', () => ({
  runMeetingPipeline: vi.fn(), generatePlan: vi.fn(), generateWeeklyReport: vi.fn(), generateProjectSummary: vi.fn(),
  enrollVoiceprint: vi.fn(), exportSpeakerClip: vi.fn(), buildReportStats: vi.fn(),
}));
vi.mock('./mobile/server', () => ({
  startMeetingMobileServer: vi.fn(),
  buildMobileUrl: (b: string, t: string) => `${b}/m?t=${t}`,
  buildVoiceprintUrl: (b: string, t: string) => `${b}/v?t=${t}`,
  buildGroupUrl: (b: string) => `${b}/g`,
  isLanOnlyUrl: () => true,
}));

import type { PipelineInputLike, MmExternals } from './service';
import { MeetingMgmtService } from './service';
import { MeetingMgmtStore } from './store';
import { AUDIO_FILE } from './pipeline/voiceprint';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-c13-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** 替身流水线：每份文件 10 秒、首尾相接；每位参会人一段（周婷那段跨两份文件），带时间轴（timeline=false 模拟 2.0.13 之前处理的会议） */
function pipe(timeline = true) {
  return vi.fn(async (i: PipelineInputLike) => {
    const spans = i.files.map((f, k) => ({ fileId: f.id, offsetSec: k * 10, durationSec: 10 }));
    const times: Array<[number, number]> = [[1, 4], [9, 11.5], [13, 16], [16.5, 18]];
    const segments = i.attendees.map((p, k) => ({ id: `g${k + 1}`, start: times[k]![0], end: times[k]![1], speakerLabel: p.name, text: `${p.name}的发言` }));
    const speakers: any[] = i.attendees.map((p) => ({ label: p.name, personId: p.id, matchedBy: 'voiceprint' }));
    return { segments, speakers, topics: [], decisions: [], summaryLines: [], durationSec: 10 * i.files.length, ...(timeline ? { audioTimeline: spans } : {}) };
  });
}

function make(dirName: string, over: Partial<MmExternals> = {}) {
  const render = vi.fn(async (o: any) => { writeFileSync(o.outPath, 'RIFF'); return { durationSec: 3, sampleRate: 44100, channels: 2, from: 'original' as const }; });
  const ext: Partial<MmExternals> = {
    runMeetingPipeline: pipe(),
    exportSpeakerClip: vi.fn(async () => null),
    meetingVoiceSample: vi.fn(async () => null),
    dueReminders: vi.fn(() => []),
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s) => `S:${s}`, unseal: (s) => s.slice(2) },
    probeAudioDuration: vi.fn(async () => 10),
    renderClips: render,
    ...over,
  };
  const store = new MeetingMgmtStore(() => join(tmp, dirName));
  const svc = new MeetingMgmtService({ store, llm: async () => null, now: () => NOW, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string | null, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  return { svc, store, render, ext, call };
}

/** 主持人陈立峰上传两份录音（演示会议 mt_a2_weekly，参会人周婷 / 吴刚 / 郑凯 + 主持人） */
async function uploadTwo(t: ReturnType<typeof make>): Promise<void> {
  const a = join(tmp, `${Math.random().toString(36).slice(2)}-上午.m4a`);
  const b = join(tmp, `${Math.random().toString(36).slice(2)}-下午.m4a`);
  writeFileSync(a, 'audio-a');
  writeFileSync(b, 'audio-b');
  await t.call('chenlifeng', 'meeting.upload', { id: 'mt_a2_weekly', paths: [a, b] });
  await t.svc.idle();
}
const meetingOf = (t: ReturnType<typeof make>) => t.store.read().meetings.find((x) => x.id === 'mt_a2_weekly')!;

describe('按发言导出：计划', () => {
  it('处理时记下时间轴：跨文件的段拆成两片、余量夹在文件内；默认名带发言人和起止时间；文字稿用确认后的文字和发言人', async () => {
    const t = make('stored');
    await uploadTwo(t);
    const m = meetingOf(t);
    expect(m.audioTimeline).toEqual([{ fileId: m.files[0]!.id, offsetSec: 0, durationSec: 10 }, { fileId: m.files[1]!.id, offsetSec: 10, durationSec: 10 }]);
    const g2 = m.segments.find((s) => s.id === 'g2')!; // 周婷 9~11.5，跨两份文件
    await t.call('zhouting', 'meeting.segment.edit', { id: m.id, segmentId: 'g2', text: '周婷改过的发言' });
    const one = await t.svc.prepareClipExport('zhouting', { id: m.id, segmentIds: ['g2'] });
    expect(one.timeline).toBe('stored');
    expect(one.defaultName).toBe('A2 量产导入周会_周婷_0分09秒-0分11秒');
    // 9~11.5 加余量 8.8~11.7，跨两份文件：前一份 8.8~10、后一份 0~1.7，中间不加静音
    expect(one.pieces).toEqual([
      { segId: 'g2', start: 8.8, end: 10, gapBefore: 0, source: { index: 0, from: 8.8, to: 10 } },
      { segId: 'g2', start: 10, end: 11.7, gapBefore: 0, source: { index: 1, from: 0, to: 1.7 } },
    ]);
    expect(one.sources!.map((s) => s.path)).toEqual(m.files.map((f) => f.path));
    expect(one.text).toContain('[00:09 - 00:11] 周婷\n周婷改过的发言');
    expect(one.speechSec).toBeCloseTo(g2.end - g2.start, 3);

    // 多段（两人）按时间排、段间 0.5 秒静音；名字是「所选N段」
    const many = await t.svc.prepareClipExport('chenlifeng', { id: m.id, segmentIds: ['g4', 'g1', 'g3'] });
    expect(many.pieces.map((p) => [p.segId, p.gapBefore])).toEqual([['g1', 0], ['g3', 0.5], ['g4', 0.5]]);
    expect(many.defaultName).toBe('A2 量产导入周会_所选3段');
    expect(many.segments).toBe(3);
  });

  it('权限与边界：不是参会人看不到；手机页不能用；没选 / 选的段不在；处理中不能导', async () => {
    const t = make('perm');
    await uploadTwo(t);
    const st = t.store.read();
    const pj = st.projects.find((x) => x.id === 'pj_a2')!;
    const mt = meetingOf(t);
    const outsider = st.org.people.find((x) => !x.left && x.id !== pj.ownerId && x.id !== pj.createdBy && !pj.memberIds.includes(x.id) && !st.settings.adminIds.includes(x.id) && !mt.attendeeIds.includes(x.id))!;
    expect(outsider).toBeTruthy();
    await expect(t.svc.prepareClipExport(outsider.id, { id: 'mt_a2_weekly', segmentIds: ['g1'] })).rejects.toThrow('你没有参与这场会议');
    await expect(t.call('chenlifeng', 'meeting.exportClips', { id: 'mt_a2_weekly', segmentIds: ['g1'] }, 'mobile')).rejects.toThrow('只能在电脑端');
    await expect(t.call('chenlifeng', 'meeting.exportClips', { id: 'mt_a2_weekly', segmentIds: ['g1'] })).rejects.toThrow('只能在电脑端');
    await expect(t.svc.prepareClipExport('chenlifeng', { id: 'mt_a2_weekly', segmentIds: [] })).rejects.toThrow('请选择要导出的发言');
    await expect(t.svc.prepareClipExport('chenlifeng', { id: 'mt_a2_weekly', segmentIds: ['nope'] })).rejects.toThrow('已不存在');
    t.store.update((s) => { s.meetings.find((x) => x.id === 'mt_a2_weekly')!.status = 'processing'; });
    await expect(t.svc.prepareClipExport('chenlifeng', { id: 'mt_a2_weekly', segmentIds: ['g1'] })).rejects.toThrow('正在处理中');
  });

  it('文字记录导入的会议：说明没有录音可以导出', async () => {
    const t = make('text', { runMeetingPipeline: vi.fn(async () => ({ segments: [{ id: 'g1', start: 0, end: 3, speakerLabel: '周婷', text: 'x' }], speakers: [{ label: '周婷', personId: 'zhouting' }], topics: [], decisions: [], summaryLines: [], durationSec: 3 })) as any });
    const txt = join(tmp, 'notes.txt');
    writeFileSync(txt, '周婷：你好');
    await t.call('chenlifeng', 'meeting.upload', { id: 'mt_a2_weekly', paths: [txt] });
    await t.svc.idle();
    expect(meetingOf(t).files.every((f) => f.kind === 'transcript')).toBe(true);
    await expect(t.svc.prepareClipExport('chenlifeng', { id: 'mt_a2_weekly', segmentIds: ['g1'] })).rejects.toThrow('文字记录导入的，没有录音可以导出');
  });

  it('2.0.13 之前处理的会议（没记时间轴）：单文件从 0 开始；多文件按 ffprobe 时长推算，和转写副本总长对不上就只用副本', async () => {
    const probe = vi.fn(async () => 10);
    const t = make('legacy', { runMeetingPipeline: pipe(false), probeAudioDuration: probe });
    await uploadTwo(t);
    const m = meetingOf(t);
    expect(m.audioTimeline).toBeUndefined();
    // 转写副本 20 秒：和 10 + 10 对得上 → 推算可用
    const wav = join(t.store.filesDir(m.id), AUDIO_FILE);
    const wav16 = (sec: number) => {
      const n = Math.round(sec * 16000);
      const h = Buffer.alloc(44);
      h.write('RIFF', 0, 'ascii'); h.writeUInt32LE(36 + n * 2, 4); h.write('WAVE', 8, 'ascii'); h.write('fmt ', 12, 'ascii');
      h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28);
      h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36, 'ascii'); h.writeUInt32LE(n * 2, 40);
      writeFileSync(wav, Buffer.concat([h, Buffer.alloc(n * 2)]));
    };
    wav16(20);
    const ok = await t.svc.prepareClipExport('chenlifeng', { id: m.id, segmentIds: ['g3'] });
    expect(ok.timeline).toBe('probe');
    expect(ok.pieces[0]!.source).toEqual({ index: 1, from: 2.8, to: 6.2 });
    expect(ok.wav16k).toBe(wav);
    // 副本 25 秒：对不上 → 不冒险，只用副本
    wav16(25);
    const bad = await t.svc.prepareClipExport('chenlifeng', { id: m.id, segmentIds: ['g3'] });
    expect(bad.timeline).toBe('none');
    expect(bad.sources).toBeNull();
    expect(bad.pieces[0]!.source).toBeNull();
    // 只有一份文件：从 0 开始，长度取副本
    t.store.update((s) => { const mm = s.meetings.find((x) => x.id === m.id)!; mm.files = [mm.files[0]!]; });
    const single = await t.svc.prepareClipExport('chenlifeng', { id: m.id, segmentIds: ['g1'] });
    expect(single.timeline).toBe('single');
    expect(single.pieces[0]!.source).toEqual({ index: 0, from: 0.8, to: 4.2 });
  });
});

describe('按发言导出：写文件', () => {
  it('写同名 .txt（UTF-8 带 BOM）；从副本截取时文字稿里也写明', async () => {
    const t = make('render', { renderClips: vi.fn(async (o: any) => { writeFileSync(o.outPath, 'RIFF'); return { durationSec: 4.2, sampleRate: 16000, channels: 1, from: 'transcode16k' as const, note: '原始录音不可用，已改用转写副本' }; }) });
    await uploadTwo(t);
    const plan = await t.svc.prepareClipExport('chenlifeng', { id: 'mt_a2_weekly', segmentIds: ['g1', 'g3'] });
    const out = join(tmp, '导出.wav');
    const r = await t.svc.renderClipExport(plan, out, true);
    expect(r).toMatchObject({ path: out, segments: 2, from: 'transcode16k', note: '原始录音不可用，已改用转写副本', textPath: join(tmp, '导出.txt') });
    const txt = readFileSync(join(tmp, '导出.txt'), 'utf8');
    expect(txt.startsWith('﻿会议：A2 量产导入周会')).toBe(true);
    expect(txt).toContain('说明：原始录音不可用，已改用转写副本');
    expect(txt).toContain('] 吴刚\n');
    const noText = await t.svc.renderClipExport(plan, join(tmp, '只要录音.wav'), false);
    expect(noText.textPath).toBeUndefined();
  });
});
