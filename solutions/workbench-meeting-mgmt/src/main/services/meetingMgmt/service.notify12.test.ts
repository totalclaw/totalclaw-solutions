/**
 * 2.0.12：转写完成 / 失败通知（消息中心 + 企微 + 电脑系统通知，同一人一次最多一条）与声纹采集邀请勾选发送对象。
 * 落盘是真的（临时目录）；流水线、企微、群机器人、系统通知换成替身。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-n12-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
vi.mock('./pipeline/index', () => ({
  runMeetingPipeline: vi.fn(), generatePlan: vi.fn(), generateWeeklyReport: vi.fn(), generateProjectSummary: vi.fn(),
  enrollVoiceprint: vi.fn(), exportSpeakerClip: vi.fn(), buildReportStats: vi.fn(),
}));
vi.mock('./mobile/server', () => ({
  startMeetingMobileServer: vi.fn(),
  buildMobileUrl: (b: string, t: string, link?: { kind: string; id: string } | null) => `${b}/m?t=${t}#/${link ? `${link.kind}/${link.id}` : 'home'}`,
  buildVoiceprintUrl: (b: string, t: string) => `${b}/v?t=${t}`,
  buildGroupUrl: (b: string, link?: { kind: string; id: string } | null, page?: string) => (page === 'voiceprint' ? `${b}/g?p=v` : `${b}/g#/${link ? `${link.kind}/${link.id}` : 'home'}`),
  isLanOnlyUrl: (u: string) => /^https?:\/\/(192\.168\.|10\.|127\.|localhost)/.test(u),
}));

import type { MmDept, MmNotice, MmPerson } from '../../../shared/meetingMgmt/types';
import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, voiceprintSendTargets, type MmExternals, type PipelineInputLike } from './service';
import { diffOrg } from './wecom';
import { noticeButtonText, noticeTypeLabel } from './notifier';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-n12-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** 替身流水线：参会人按声纹认出（skip 里的人没说话）；unknown = 再多一个没认出的发言人；fail = 抛错；hang = 等到被取消 */
function fakePipeline(opts: { unknown?: boolean; fail?: string; hang?: boolean; skip?: string[] } = {}) {
  return vi.fn(async (i: PipelineInputLike) => {
    i.onStage('transcribe', 40, '转写中');
    if (opts.hang) {
      await new Promise<void>((resolve) => { if (i.signal?.aborted) resolve(); i.signal?.addEventListener('abort', () => resolve()); });
      throw new Error('aborted');
    }
    if (opts.fail) throw new Error(opts.fail);
    const who = i.attendees.filter((p) => !opts.skip?.includes(p.id));
    const segments = who.map((p, k) => ({ id: `g${k + 1}`, start: k * 10, end: k * 10 + 8, speakerLabel: p.name, text: `${p.name}的发言` }));
    const speakers: any[] = who.map((p) => ({ label: p.name, personId: p.id, matchedBy: 'voiceprint' }));
    if (opts.unknown) { segments.push({ id: 'g99', start: 99, end: 100, speakerLabel: 'S9', text: '没认出的人' }); speakers.push({ label: 'S9' }); }
    return { segments, speakers, topics: [], decisions: [], summaryLines: ['摘要'], durationSec: 120 };
  });
}

function make(dirName: string, over: Partial<MmExternals> = {}) {
  const wecom = {
    test: vi.fn(async () => ({ ok: true })),
    fetchOrg: vi.fn(async () => ({ depts: [] as MmDept[], people: [] as MmPerson[] })),
    sendCard: vi.fn(async (_to: string[], _card: any): Promise<{ ok: boolean; error?: string }> => ({ ok: true })),
  };
  const webhook = {
    send: vi.fn(async (_m: any): Promise<{ ok: boolean; error?: string }> => ({ ok: true })),
    sendMarkdown: vi.fn(async () => ({ ok: true })),
    test: vi.fn(async () => ({ ok: true })),
  };
  const desktop = vi.fn();
  const ext: Partial<MmExternals> = {
    runMeetingPipeline: fakePipeline(),
    createWecom: vi.fn(() => wecom),
    createWebhook: vi.fn(() => webhook),
    exportSpeakerClip: vi.fn(async () => null),
    enrollVoiceprint: vi.fn(async () => ({ ok: true as const, vector: Array.from({ length: 64 }, (_, i) => (i === 3 ? 1 : 0)), seconds: 12 })),
    meetingVoiceSample: vi.fn(async () => null),
    diffOrg,
    noticeCard: (n, ctx) => ({ title: n.title, description: n.summary, url: ctx.linkFor(n.to, n.link), btntxt: noticeButtonText(n.type) }),
    dueReminders: vi.fn(() => []),
    startScheduler: vi.fn(() => () => {}),
    startMobileServer: vi.fn(async () => ({ url: 'http://192.168.1.5:8280', port: 8280, stop: vi.fn(async () => {}) })),
    seal: { can: () => true, seal: (s) => `S:${s}`, unseal: (s) => s.slice(2) },
    desktopNotify: desktop,
    ...over,
  };
  const store = new MeetingMgmtStore(() => join(tmp, dirName));
  const svc = new MeetingMgmtService({ store, llm: async () => null, now: () => NOW, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string | null, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  const notices = (to?: string, type?: string): MmNotice[] => store.read().notices.filter((n) => !n.id.startsWith('nt_demo') && (!to || n.to === to) && (!type || n.type === type));
  return { svc, store, wecom, webhook, desktop, call, notices };
}

const upload = async (t: ReturnType<typeof make>, name = 'rec.m4a', meetingId = 'mt_a2_weekly', by = 'chenlifeng') => {
  const src = join(tmp, `${Math.random().toString(36).slice(2)}-${name}`);
  writeFileSync(src, 'audio');
  await t.call(by, 'meeting.upload', { id: meetingId, paths: [src] });
  await t.svc.idle();
};

describe('转写完成：消息中心 + 企微 + 系统通知，同一人只一条', () => {
  it('主持人上传、自己没发言（不用确认）：主持人收 1 条「转写完成」（消息中心 + 企微卡片），发言人各收 1 条「发言待确认」；系统通知弹一次', async () => {
    const t = make('done-app', { runMeetingPipeline: fakePipeline({ skip: ['chenlifeng'] }) });
    await t.call('linxiao', 'wecom.save', { corpId: 'ww1', agentId: '1', secret: 's', cardBaseUrl: 'https://mm.example.com' });
    await upload(t);
    const m = t.store.read().meetings.find((x) => x.id === 'mt_a2_weekly')!;
    expect(m.status).toBe('pending_confirm');
    expect(m.process?.by).toBe('chenlifeng');
    // 主持人陈立峰：一条「转写完成」；三位发言人各一条「发言待确认」
    expect(t.notices('chenlifeng').map((n) => n.type)).toEqual(['transcribe_done']);
    expect(t.notices('chenlifeng')[0]).toMatchObject({ title: '转写完成：A2 量产导入周会', summary: '共 3 段发言；已通知 3 位发言人确认（A2 量产导入项目）', link: { kind: 'meeting', id: 'mt_a2_weekly' } });
    for (const id of ['zhouting', 'wugang', 'zhengkai']) expect(t.notices(id).map((n) => n.type)).toEqual(['speech_confirm']);
    // 企微：每人一张，主持人只有一张
    const to = t.wecom.sendCard.mock.calls.map((c) => c[0][0]);
    expect(to.filter((x) => x === 'chenlifeng')).toHaveLength(1);
    expect(to.sort()).toEqual(['chenlifeng', 'wugang', 'zhengkai', 'zhouting']);
    const card = t.wecom.sendCard.mock.calls.find((c) => c[0][0] === 'chenlifeng')![1];
    expect(card).toMatchObject({ title: '转写完成：A2 量产导入周会', btntxt: '查看' });
    expect(card.url).toMatch(/^https:\/\/mm\.example\.com\/m\?t=.+#\/meeting\/mt_a2_weekly$/);
    expect(t.notices().every((n) => n.wecom?.sentAt)).toBe(true);
    // 系统通知
    expect(t.desktop).toHaveBeenCalledTimes(1);
    expect(t.desktop.mock.calls[0][0]).toEqual({ title: '《A2 量产导入周会》转写完成', body: '共 3 段发言；已通知 3 位发言人确认', link: { kind: 'meeting', id: 'mt_a2_weekly' } });
  });

  it('主持人自己也是发言人：「转写完成」并进他的「发言待确认」，企微只一张', async () => {
    const t = make('done-merge');
    await t.call('linxiao', 'wecom.save', { corpId: 'ww1', agentId: '1', secret: 's', cardBaseUrl: 'https://mm.example.com' });
    await upload(t);
    expect(t.notices('chenlifeng')).toHaveLength(1);
    expect(t.notices('chenlifeng')[0]).toMatchObject({ type: 'speech_confirm', title: '转写完成，发言待确认：A2 量产导入周会' });
    expect(t.notices('chenlifeng')[0].summary).toContain('共 4 段发言');
    expect(t.wecom.sendCard.mock.calls.filter((c) => c[0][0] === 'chenlifeng')).toHaveLength(1);
    expect(t.notices(undefined, 'transcribe_done')).toHaveLength(0);
  });

  it('有没认出的发言人（待指认）：主持人收「转写完成，请试听后指认」，系统通知写待确认段数', async () => {
    const t = make('done-assign', { runMeetingPipeline: fakePipeline({ unknown: true }) });
    await upload(t);
    expect(t.notices('chenlifeng').map((n) => n.type)).toEqual(['transcribe_done']);
    expect(t.notices('chenlifeng')[0].summary).toBe('共 5 段发言，1 段待确认；请试听后指认发言人（A2 量产导入项目）');
    expect(t.notices(undefined, 'speech_confirm')).toHaveLength(0);
    expect(t.desktop.mock.calls[0][0]).toMatchObject({ title: '《A2 量产导入周会》转写完成', body: '共 5 段发言，1 段待确认；请试听后指认发言人' });
  });

  it('群机器人模式：「转写完成」发一条群消息 @ 主持人，按钮是群链接', async () => {
    const t = make('done-hook', { runMeetingPipeline: fakePipeline({ unknown: true }) });
    await t.call('linxiao', 'wecom.webhook.save', { url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=693a91f6-7a1b-4bc4-97a0-0ec2b1fa5aaa' });
    await t.call('linxiao', 'mobile.start');
    await upload(t);
    const msgs = t.webhook.send.mock.calls.map((c) => c[0]);
    expect(msgs).toHaveLength(1);
    expect(msgs[0].content).toContain('【转写完成】');
    expect(msgs[0].content).toContain('@陈立峰');
    expect(msgs[0].content).toContain('http://192.168.1.5:8280/g#/meeting/mt_a2_weekly');
  });
});

describe('转写失败 / 取消', () => {
  it('失败：主持人 1 条「转写失败」（消息中心 + 企微，按钮「去处理」），系统通知写原因；重试成功后再收「转写完成」', async () => {
    const pipe = vi.fn(fakePipeline());
    pipe.mockImplementationOnce(fakePipeline({ fail: '没有检测到人声' }));
    const t = make('fail', { runMeetingPipeline: pipe });
    await t.call('linxiao', 'wecom.save', { corpId: 'ww1', agentId: '1', secret: 's', cardBaseUrl: 'https://mm.example.com' });
    await upload(t);
    expect(t.store.read().meetings.find((x) => x.id === 'mt_a2_weekly')!.status).toBe('failed');
    expect(t.notices('chenlifeng')).toHaveLength(1);
    expect(t.notices('chenlifeng')[0]).toMatchObject({ type: 'transcribe_failed', title: '转写失败：A2 量产导入周会', summary: '原因：没有检测到人声；可以在会议详情里重试或换文件重新上传（A2 量产导入项目）' });
    expect(t.wecom.sendCard).toHaveBeenCalledTimes(1);
    expect(t.wecom.sendCard.mock.calls[0][1]).toMatchObject({ title: '转写失败：A2 量产导入周会', btntxt: '去处理' });
    expect(t.desktop.mock.calls[0][0]).toEqual({ title: '《A2 量产导入周会》转写失败', body: '原因：没有检测到人声', link: { kind: 'meeting', id: 'mt_a2_weekly' } });
    await t.call('chenlifeng', 'meeting.retry', { id: 'mt_a2_weekly' });
    await t.svc.idle();
    // 重试成功：主持人自己也发了言 → 「转写完成」并进他的「发言待确认」
    expect(t.notices('chenlifeng').map((n) => n.type)).toEqual(['transcribe_failed', 'speech_confirm']);
    expect(t.notices('chenlifeng')[1].title).toBe('转写完成，发言待确认：A2 量产导入周会');
    expect(t.desktop).toHaveBeenCalledTimes(2);
    expect(t.desktop.mock.calls[1][0].title).toBe('《A2 量产导入周会》转写完成');
  });

  it('主持人自己取消处理：不发失败通知', async () => {
    const t = make('cancel', { runMeetingPipeline: fakePipeline({ hang: true }) });
    const src = join(tmp, 'cancel.m4a');
    writeFileSync(src, 'audio');
    await t.call('chenlifeng', 'meeting.upload', { id: 'mt_a2_weekly', paths: [src] });
    await new Promise((r) => setTimeout(r, 10));
    await t.call('chenlifeng', 'meeting.process.cancel', { id: 'mt_a2_weekly' });
    await t.svc.idle();
    expect(t.notices(undefined, 'transcribe_failed')).toHaveLength(0);
    expect(t.desktop).not.toHaveBeenCalled();
  });

  it('系统通知出错不影响流程：消息中心照常', async () => {
    const t = make('desk-throw', { desktopNotify: vi.fn(() => { throw new Error('通知不可用'); }) });
    await upload(t);
    expect(t.store.read().meetings.find((x) => x.id === 'mt_a2_weekly')!.status).toBe('pending_confirm');
    expect(t.notices('chenlifeng')).toHaveLength(1);
    expect(t.notices('chenlifeng')[0].title).toBe('转写完成，发言待确认：A2 量产导入周会');
  });

  it('新通知类型有事件名和按钮字', () => {
    expect(noticeTypeLabel('transcribe_done')).toBe('转写完成');
    expect(noticeTypeLabel('transcribe_failed')).toBe('转写失败');
    expect(noticeButtonText('transcribe_done')).toBe('查看');
    expect(noticeButtonText('transcribe_failed')).toBe('去处理');
  });
});

describe('声纹采集邀请：勾选发送对象', () => {
  const people = [
    { id: 'a', name: 'A', deptId: 'd' }, { id: 'b', name: 'B', deptId: 'd' }, { id: 'c', name: 'C', deptId: 'd' }, { id: 'x', name: 'X', deptId: 'd', left: true },
  ] as MmPerson[];
  it('没勾 = 全部未采集的在职员工；勾了 = 勾的人里在职的（已采集的记为重新采集），不认识的 id 丢掉', () => {
    const vps = [{ personId: 'a' }];
    expect(voiceprintSendTargets(people, vps, [])).toEqual({ mode: 'missing', people: [people[1], people[2]], recollect: [] });
    expect(voiceprintSendTargets(people, vps, ['a', 'c', 'x', 'nobody'])).toEqual({ mode: 'picked', people: [people[0], people[2]], recollect: ['a'] });
    expect(voiceprintSendTargets(people, vps, ['x'])).toEqual({ mode: 'picked', people: [], recollect: [] });
  });

  it('自建应用：只给勾的 2 人推卡片（已采集的人收「重新采集」）；不勾 = 全部未采集；勾的人都不在了报错', async () => {
    const t = make('vp-app');
    await t.call('linxiao', 'wecom.save', { corpId: 'ww1', agentId: '1', secret: 's', cardBaseUrl: 'https://mm.example.com' });
    const src = join(tmp, 'vp-app.m4a');
    writeFileSync(src, 'audio');
    await t.call('linxiao', 'voiceprint.enroll', { personId: 'zhouting', path: src, consent: true });
    const r = await t.call<any>('linxiao', 'voiceprint.send', { personIds: ['zhouting', 'wugang'] });
    expect(r).toEqual({ sent: 2, failed: [], recollect: 1 });
    const calls = t.wecom.sendCard.mock.calls;
    expect(calls.map((c) => c[0][0]).sort()).toEqual(['wugang', 'zhouting']);
    expect(calls.find((c) => c[0][0] === 'zhouting')![1]).toMatchObject({ title: '声纹重新采集邀请', btntxt: '去采集' });
    expect(calls.find((c) => c[0][0] === 'wugang')![1].title).toBe('声纹采集邀请');
    expect(calls.every((c) => /\/v\?t=/.test(c[1].url))).toBe(true);
    t.wecom.sendCard.mockClear();
    const all = await t.call<any>('linxiao', 'voiceprint.send', {});
    const active = t.store.read().org.people.filter((p) => !p.left);
    expect(all).toMatchObject({ sent: active.length - 1, failed: [] });
    expect(t.wecom.sendCard.mock.calls.map((c) => c[0][0])).not.toContain('zhouting');
    await expect(t.call('linxiao', 'voiceprint.send', { personIds: ['nobody'] })).rejects.toThrow('所选的人都不在组织里或已离职');
    await expect(t.call('zhouting', 'voiceprint.send', { personIds: ['wugang'] })).rejects.toThrow('管理员');
  });

  it('群机器人：发一条群消息，只 @ 勾的人（含已采集的人时写「重新录」）', async () => {
    const t = make('vp-hook');
    await t.call('linxiao', 'wecom.webhook.save', { url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=693a91f6-7a1b-4bc4-97a0-0ec2b1fa5aaa' });
    await t.call('linxiao', 'mobile.start');
    const src = join(tmp, 'vp-hook.m4a');
    writeFileSync(src, 'audio');
    await t.call('linxiao', 'voiceprint.enroll', { personId: 'zhouting', path: src, consent: true });
    const r = await t.call<any>('linxiao', 'voiceprint.send', { personIds: ['zhouting', 'wugang'] });
    expect(r).toEqual({ sent: 2, failed: [], group: true, recollect: 1 });
    expect(t.webhook.send).toHaveBeenCalledTimes(1);
    const content = t.webhook.send.mock.calls[0][0].content as string;
    expect(content).toContain('请以下同事录（或重新录）一段 10~15 秒的声音');
    expect(content).toContain('@周婷');
    expect(content).toContain('@吴刚');
    expect(content).not.toContain('@林晓');
    expect(content).not.toContain('@郑凯');
  });
});
