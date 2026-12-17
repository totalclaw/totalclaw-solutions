/**
 * 会议智能管理 · 人工环节真能用起来（service.dispatch 端到端，落盘是真的，流水线 / 企微换成替身）：
 *   外部人员 / 杂音 → 定稿；离职发言人代确认；「这段不是我」；改发言人通知合并；处理排队与取消；重转失败恢复；
 *   会议补充声纹只学声纹认出的段、样本随改动 / 删会删除；采集闸门；SILK 拒收；确认版本；重新整理期间被改的竞态。
 * 每块都带对抗用例：错的人、过期页面、并发、已离职的人、手机页、英文称呼。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-wf-unused', ...sub) }));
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
  isLanOnlyUrl: () => false,
}));

import type { MmMeeting, MmNotice, MmSpeakerSlot } from '../../../shared/meetingMgmt/types';
import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, MM_NOTICE_COALESCE_MS, type MmExternals, type PipelineInputLike } from './service';
import { diffOrg } from './wecom';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
const MID = 'mt_a2_weekly'; // 演示数据：主持人陈立峰，参会 陈立峰 / 吴刚 / 郑凯 / 周婷，待上传
const HOST = 'chenlifeng';
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-wf-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const unit = (k: number, n = 16): number[] => Array.from({ length: n }, (_, i) => (i === k ? 1 : 0));

/**
 * 替身流水线：吴刚（声纹 0.82）、周婷（声纹 0.6）、郑凯（主持人以后会改）、S8 杂音、S9 客户；陈立峰按声纹认出。
 * 决议里照抄了「郑凯」（流水线按发言人写进去的名字）和编号 S9。
 */
function pipeline(over: { score?: number } = {}) {
  return vi.fn(async (i: PipelineInputLike) => {
    i.onStage('transcribe', 40);
    const speakers: MmSpeakerSlot[] = [
      { label: 'S1', personId: 'chenlifeng', matchedBy: 'voiceprint', score: 0.9 },
      { label: 'S2', personId: 'wugang', matchedBy: 'voiceprint', score: over.score ?? 0.82 },
      { label: 'S3', personId: 'zhouting', matchedBy: 'voiceprint', score: 0.6 },
      { label: 'S4', personId: 'zhengkai', matchedBy: 'voiceprint', score: 0.7 },
      { label: 'S8' }, { label: 'S9' },
    ];
    const segments = [
      ['S1', '开会'], ['S2', '我来讲一下进度'], ['S3', '采购这边没问题'], ['S4', '我补充两点'], ['S8', '嗡嗡'], ['S9', '价格还能谈吗'], ['S2', '下周给报价'],
    ].map(([label, text], k) => ({ id: `g${k + 1}`, start: k * 20, end: k * 20 + 15, speakerLabel: label!, text: text! }));
    return {
      segments, speakers, topics: [{ id: 't1', title: '郑凯补充说明', segmentIds: segments.map((s) => s.id) }],
      decisions: [{ id: 'd1', text: '郑凯下周给 S9 报价', segmentIds: ['g4'] }], summaryLines: ['郑凯补充了两点'], durationSec: 140,
    };
  });
}

function make(dirName: string, over: Partial<MmExternals> = {}) {
  const clock = { now: NOW };
  const wecom = {
    test: vi.fn(async () => ({ ok: true })),
    fetchOrg: vi.fn(async () => ({ depts: [], people: [] })),
    sendCard: vi.fn(async (_to: string[], _card: any): Promise<{ ok: boolean; error?: string }> => ({ ok: true })),
  };
  let enrollN = 0;
  const ext: MmExternals = {
    runMeetingPipeline: pipeline(),
    generatePlan: vi.fn(async () => ({ generatedAt: clock.now, summary: '', items: [] })),
    organizeMinutes: vi.fn(async ({ segments }) => ({
      segments: segments.map((x: any) => ({ ...x, topicId: 'tp_1' })),
      topics: [{ id: 'tp_1', title: '重新整理', segmentIds: segments.map((x: any) => x.id) }],
      decisions: [{ id: 'dc_1', text: '重新整理的决议', segmentIds: [segments[0].id] }], summaryLines: ['新摘要'],
    })),
    generateWeeklyReport: vi.fn(),
    generateProjectSummary: vi.fn(),
    enrollVoiceprint: vi.fn(async () => ({ ok: true as const, vector: unit(enrollN++ % 16), seconds: 12, quality: { speechSec: 10.2, snrDb: 28.5, levelDb: -18.2, halfSim: 0.81 } })),
    meetingVoiceSample: vi.fn(async () => ({ vector: unit(0), seconds: 30 })),
    exportSpeakerClip: vi.fn(async ({ workDir, label }) => { const p = join(workDir, `clip-${label}.wav`); writeFileSync(p, 'RIFF'); return p; }),
    createWecom: vi.fn(() => wecom),
    createWebhook: vi.fn(() => ({ send: vi.fn(async () => ({ ok: true })), sendMarkdown: vi.fn(async () => ({ ok: true })), test: vi.fn(async () => ({ ok: true })) })),
    checkRuntime: vi.fn(async () => ({ python: true, ffmpeg: true, asrModel: 'small', speaker: true, modelsDir: tmp })),
    detectHardware: vi.fn(() => ({ cpu: 'x', cores: 8, memGb: 16, arch: 'arm64', platform: 'darwin', appleSilicon: true, freeDiskGb: 100 })),
    cloudTranscribe: vi.fn(async () => ({ ok: true, text: '' })),
    installModel: vi.fn(async () => ({ ok: true })),
    segmentAudio: vi.fn(() => null),
    diffOrg,
    noticeCard: (n, ctx) => ({ title: n.title, description: n.summary, url: ctx.linkFor(n.to, n.link), btntxt: '查看' }),
    dueReminders: vi.fn(() => []),
    startScheduler: vi.fn(() => () => {}),
    startMobileServer: vi.fn(async () => ({ url: 'http://192.168.1.5:8280', port: 8280, stop: async () => {} })),
    seal: { can: () => true, seal: (s) => `S:${s}`, unseal: (s) => s.slice(2) },
    ...over,
  };
  const store = new MeetingMgmtStore(() => join(tmp, dirName));
  const svc = new MeetingMgmtService({ store, llm: async () => null, now: () => clock.now, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string | null, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const meeting = (id = MID): MmMeeting => store.read().meetings.find((x) => x.id === id)!;
  const notices = (to?: string, type?: string): MmNotice[] => store.read().notices.filter((n) => !n.id.startsWith('nt_demo') && (!to || n.to === to) && (!type || n.type === type));
  /** 上传一段录音并等处理完 */
  const upload = async (id = MID, host = HOST) => {
    const f = join(tmp, `${dirName}-${id}.m4a`);
    writeFileSync(f, 'audio');
    await call(host, 'meeting.upload', { id, paths: [f] });
    await svc.idle();
  };
  /** 配好企微自建应用（看卡片发了几张） */
  const connectWecom = async () => {
    await call('linxiao', 'wecom.save', { corpId: 'ww1', agentId: '1000', secret: 'sec' });
    await call('linxiao', 'settings.save', { patch: { wecom: { cardBaseUrl: 'https://mm.example.com' } } });
    // 演示组织里的企微账号是编的、不发卡片：当成管理员手动填过真实账号
    store.update((s) => { for (const p of s.org.people) p.wecomIdManual = true; });
  };
  return { svc, store, clock, ext, wecom, call, meeting, notices, upload, connectWecom };
}

describe('外部人员 / 无效杂音：有客户、有杂音的会议也能定稿', () => {
  it('主持人把客户标成外部人员、杂音标成无效 → 待确认 → 员工确认 → 终审 → 定稿；纪要里编号换成客户称呼', async () => {
    const t = make('ext');
    await t.upload();
    expect(t.meeting().status).toBe('pending_assign');
    // 手机页上的主持人也能标；不是主持人不行
    await expect(t.call('wugang', 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' }, 'mobile')).rejects.toThrow('只有主持人');
    await expect(t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'weird' })).rejects.toThrow('外部人员');
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户 王总' }, 'mobile');
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    const m = t.meeting();
    expect(m.status).toBe('pending_confirm');
    expect(m.decisions[0]!.text).toBe('郑凯下周给 客户 王总 报价');
    expect(m.confirmations.map((c) => c.personId).sort()).toEqual(['chenlifeng', 'wugang', 'zhengkai', 'zhouting']);
    expect(t.notices(undefined, 'speech_confirm').map((n) => n.to).sort()).toEqual(['chenlifeng', 'wugang', 'zhengkai', 'zhouting']);
    for (const c of m.confirmations) await t.call(c.personId, 'meeting.confirm', { id: MID });
    expect(t.meeting().status).toBe('pending_review');
    await t.call(HOST, 'meeting.review.approve', { id: MID });
    expect(t.meeting().status).toBe('finalized');
  });

  it('文字记录里匹配不到员工的昵称也能标成外部人员；逐段改给外部人员（英文称呼）', async () => {
    const t = make('ext-nick', {
      runMeetingPipeline: vi.fn(async () => ({
        segments: [{ id: 'g1', start: 0, end: 5, speakerLabel: 'Tom', text: 'Can we lower the price?' }, { id: 'g2', start: 5, end: 9, speakerLabel: '周婷', text: '可以谈' }],
        speakers: [{ label: 'Tom' }, { label: '周婷', personId: 'zhouting', matchedBy: 'nickname' as const }],
        topics: [], decisions: [], summaryLines: [],
      })),
    });
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'Tom', kind: 'external', name: 'Tom (Client)' });
    expect(t.meeting().status).toBe('pending_confirm');
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g2', external: 'Tom (Client)' });
    const m = t.meeting();
    expect(m.segments.every((g) => g.speakerLabel === 'Tom')).toBe(true);
    // 周婷没有发言了 → 没有人需要确认 → 直接待终审
    expect(m.confirmations).toEqual([]);
    expect(m.status).toBe('pending_review');
  });
});

describe('离职的发言人', () => {
  it('他确认不了：主持人收到待办，代为确认 / 跳过（记谁操作）；在职的人不能代；能看到「已离职」', async () => {
    const t = make('left');
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    // 郑凯会后离职（同步通讯录时标离职）
    t.store.update((s) => { s.org.people.find((p) => p.id === 'zhengkai')!.left = true; });
    for (const id of ['chenlifeng', 'wugang', 'zhouting']) await t.call(id, 'meeting.confirm', { id: MID });
    expect(t.meeting().status).toBe('pending_confirm');
    await expect(t.call('zhengkai', 'meeting.confirm', { id: MID })).rejects.toThrow('当前身份无效');
    const home = await t.call<any>(HOST, 'home.get');
    expect(home.todos.find((x: any) => x.type === 'proxy_confirm')).toMatchObject({ link: { kind: 'meeting', id: MID } });
    const d = await t.call<any>(HOST, 'meeting.get', { id: MID });
    expect(d.names.zhengkai).toMatchObject({ name: '郑凯', left: true });
    expect(d.can.proxy).toBe(true);
    await expect(t.call('wugang', 'meeting.confirm.proxy', { id: MID, personId: 'zhengkai', mode: 'confirm' })).rejects.toThrow('只有主持人');
    await expect(t.call(HOST, 'meeting.confirm.proxy', { id: MID, personId: 'zhouting', mode: 'confirm' })).rejects.toThrow('在职的人请本人确认');
    await t.call(HOST, 'meeting.confirm.proxy', { id: MID, personId: 'zhengkai', mode: 'confirm', note: '内容已核对' }, 'mobile');
    const m = t.meeting();
    expect(m.status).toBe('pending_review');
    expect(m.confirmations.find((c) => c.personId === 'zhengkai')!.proxy).toMatchObject({ by: HOST, mode: 'confirm', note: '内容已核对' });
    expect(t.notices(HOST, 'minutes_review').length).toBe(1);
  });

  it('在职的人不能被代确认；离职的参会人可以被指认为发言人，不在本场的离职人员不行', async () => {
    const t = make('left2');
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    await expect(t.call(HOST, 'meeting.confirm.proxy', { id: MID, personId: 'wugang', mode: 'skip' })).rejects.toThrow('在职的人请本人确认');
    t.store.update((s) => { s.org.people.find((p) => p.id === 'zhouting')!.left = true; s.org.people.find((p) => p.id === 'liuyang')!.left = true; });
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g6', personId: 'zhouting' });
    await expect(t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g6', personId: 'liuyang' })).rejects.toThrow('不在组织里或已离职');
  });
});

describe('「这段不是我」', () => {
  it('发言人标了 → 主持人收到一条通知（连标几段只发一条）+ 待办；挡终审；主持人认定「就是他」→ 他重新确认、收到通知', async () => {
    const t = make('dispute');
    await t.connectWecom();
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    await t.svc.idle();
    t.wecom.sendCard.mockClear();
    await expect(t.call('zhouting', 'meeting.segment.dispute', { id: MID, segmentId: 'g2' })).rejects.toThrow('只能标记记在你名下的发言');
    await t.call('wugang', 'meeting.segment.dispute', { id: MID, segmentId: 'g2', note: '我没说这句' }, 'mobile');
    await t.call('wugang', 'meeting.segment.dispute', { id: MID, segmentId: 'g7' });
    await t.svc.idle();
    expect(t.notices(HOST, 'speech_dispute')).toHaveLength(1);
    expect(t.notices(HOST, 'speech_dispute')[0]!.summary).toContain('2 段');
    expect(t.wecom.sendCard.mock.calls.filter((c) => c[1].title.includes('不是我')).length).toBe(1);
    const home = await t.call<any>(HOST, 'home.get');
    expect(home.todos.find((x: any) => x.type === 'resolve_dispute')).toMatchObject({ link: { id: MID, anchor: 'g2' } });
    expect((await t.call<any>(HOST, 'meeting.get', { id: MID })).disputes).toBe(2);
    for (const c of t.meeting().confirmations) await t.call(c.personId, 'meeting.confirm', { id: MID });
    expect(t.meeting().status).toBe('pending_review');
    await expect(t.call(HOST, 'meeting.review.approve', { id: MID })).rejects.toThrow('不是我');
    // g7 主持人核实就是吴刚：他回到待确认、收到通知；g2 其实是周婷
    await t.call(HOST, 'meeting.segment.dispute.keep', { id: MID, segmentId: 'g7' });
    expect(t.meeting().confirmations.find((c) => c.personId === 'wugang')!.status).toBe('pending');
    expect(t.notices('wugang', 'speech_confirm').filter((n) => !n.read).length).toBe(1);
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g2', personId: 'zhouting' });
    expect(t.meeting().segments.find((g) => g.id === 'g2')!.disputed).toBeUndefined();
    // 处理完了：主持人那条「不是我」通知算已处理
    expect(t.notices(HOST, 'speech_dispute').every((n) => n.read)).toBe(true);
  });
});

describe('改发言人的通知不刷屏', () => {
  it('主持人连着把 5 段改给已确认的同一个人：消息中心 1 条、企微 1 张；他还没重新确认时再改不重复通知；他确认后再改发新的；主持人选「不用重新确认」不发', async () => {
    const t = make('coalesce');
    await t.connectWecom();
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    for (const c of t.meeting().confirmations) await t.call(c.personId, 'meeting.confirm', { id: MID });
    await t.svc.idle();
    t.wecom.sendCard.mockClear();
    const base = t.notices('liuyang', 'speech_confirm').length;
    for (const [k, seg] of ['g1', 'g2', 'g3', 'g4', 'g7'].entries()) {
      t.clock.now = NOW + k * 30_000;
      await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: seg, personId: 'liuyang' });
    }
    await t.svc.idle();
    expect(t.notices('liuyang', 'speech_confirm').length - base).toBe(1);
    expect(t.wecom.sendCard.mock.calls.filter((c) => c[0][0] === 'liuyang').length).toBe(1);
    // 他还没重新确认（已经在「未确认」里、待办里看得到）：读了通知、过了合并窗口，主持人再改也不重复通知（2026-12-05 规则 1）
    await t.call('liuyang', 'notice.read', { all: true });
    t.clock.now += MM_NOTICE_COALESCE_MS + 1;
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g6', personId: 'liuyang' });
    expect(t.notices('liuyang', 'speech_confirm').length - base).toBe(1);
    // 他确认以后主持人又改给他：要他重新确认 → 新发一条
    await t.call('liuyang', 'meeting.confirm', { id: MID });
    t.clock.now += MM_NOTICE_COALESCE_MS + 1;
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g5', personId: 'liuyang', reconfirm: true });
    expect(t.notices('liuyang', 'speech_confirm').length - base).toBe(2);
    // 主持人选「不用重新确认」：确认保留、不通知、会议留在终审（规则 2）
    await t.call('liuyang', 'meeting.confirm', { id: MID });
    expect(t.meeting().status).toBe('pending_review');
    t.clock.now += MM_NOTICE_COALESCE_MS + 1;
    const moveBack = t.meeting().segments.find((g) => g.id === 'g6')!;
    expect(moveBack).toBeTruthy();
    await t.call(HOST, 'meeting.segment.edit', { id: MID, segmentId: 'g6', text: '主持人补全的一句', reconfirm: false });
    expect(t.meeting().status).toBe('pending_review');
    expect(t.meeting().confirmations.find((c) => c.personId === 'liuyang')!.status).toBe('confirmed');
    expect(t.notices('liuyang', 'speech_confirm').length - base).toBe(2);
    // 改他的文字、选「请他重新确认」：他回到未确认、会议退回待确认、发一条
    await t.call(HOST, 'meeting.segment.edit', { id: MID, segmentId: 'g6', text: '主持人又改了一次', reconfirm: true });
    expect(t.meeting().status).toBe('pending_confirm');
    expect(t.meeting().confirmations.find((c) => c.personId === 'liuyang')!.status).toBe('pending');
    expect(t.notices('liuyang', 'speech_confirm').length - base).toBe(3);
  });
});

describe('处理排队与取消', () => {
  it('同一时间只跑一场：第二场排队（显示排队中、前面 1 场），第一场完了自动开始；取消排队中的不影响正在跑的', async () => {
    let active = 0;
    let maxActive = 0;
    const gates: Array<() => void> = [];
    const pipe = vi.fn(async (i: PipelineInputLike) => {
      active++; maxActive = Math.max(maxActive, active);
      await new Promise<void>((res) => { gates.push(res); i.signal?.addEventListener('abort', () => res()); });
      active--;
      return pipeline()(i);
    });
    const t = make('queue', { runMeetingPipeline: pipe as any });
    t.svc.pcActorId();
    // 再建两场会
    const mk = async (title: string) => (await t.call<any>(HOST, 'meeting.create', { projectId: t.meeting().projectId, title, hostId: HOST, attendeeIds: ['wugang'] })).id as string;
    const m2 = await mk('第二场');
    const m3 = await mk('第三场');
    const up = async (id: string) => { const f = join(tmp, `q-${id}.m4a`); writeFileSync(f, 'a'); await t.call(HOST, 'meeting.upload', { id, paths: [f] }); };
    await up(MID);
    await up(m2);
    await up(m3);
    await vi.waitFor(() => expect(pipe).toHaveBeenCalledTimes(1));
    expect(t.meeting(m2).process).toMatchObject({ queued: true });
    expect((await t.call<any>(HOST, 'meeting.get', { id: m2 })).queue).toEqual({ ahead: 1 });
    expect((await t.call<any>(HOST, 'meeting.get', { id: m3 })).queue).toEqual({ ahead: 2 });
    expect((await t.call<any[]>(HOST, 'meeting.list', { filter: 'processing' })).find((x) => x.id === m2)!.confirmText).toBe('排队中');
    // 取消排队中的第三场：不碰正在跑的
    await expect(t.call('wugang', 'meeting.process.cancel', { id: m3 })).rejects.toThrow('只有主持人');
    await t.call(HOST, 'meeting.process.cancel', { id: m3 });
    expect(t.meeting(m3)).toMatchObject({ status: 'failed', process: { cancelled: true } });
    expect(pipe).toHaveBeenCalledTimes(1);
    gates.shift()!();
    await vi.waitFor(() => expect(pipe).toHaveBeenCalledTimes(2));
    expect(t.meeting(MID).status).toBe('pending_assign');
    expect(t.meeting(m2).process?.queued).toBeFalsy();
    gates.shift()!();
    await t.svc.idle();
    expect(t.meeting(m2).status).toBe('pending_assign');
    expect(maxActive).toBe(1);
    expect(pipe).toHaveBeenCalledTimes(2); // 第三场被取消，没跑
  });

  it('工作台停掉（关窗 / 退出）时正在跑和排队中的会议：再打开时标「处理被中断」可重试，不会一直卡在处理中', async () => {
    const pipe = vi.fn(async (i: PipelineInputLike) => { await new Promise<void>((res) => i.signal?.addEventListener('abort', () => res())); throw new Error('aborted'); });
    const t = make('stop-queue', { runMeetingPipeline: pipe as any });
    t.svc.pcActorId();
    const m2 = (await t.call<any>(HOST, 'meeting.create', { projectId: t.meeting().projectId, title: '第二场', hostId: HOST, attendeeIds: ['wugang'] })).id as string;
    for (const id of [MID, m2]) { const f = join(tmp, `sq-${id}.m4a`); writeFileSync(f, 'a'); await t.call(HOST, 'meeting.upload', { id, paths: [f] }); }
    await vi.waitFor(() => expect(pipe).toHaveBeenCalledTimes(1));
    expect(t.meeting(m2).process?.queued).toBe(true);
    await t.svc.stop();
    await t.svc.idle();
    await t.call(HOST, 'boot');
    for (const id of [MID, m2]) expect(t.meeting(id)).toMatchObject({ status: 'failed', process: { error: expect.stringContaining('处理被中断') } });
    expect(pipe).toHaveBeenCalledTimes(1); // 排队的那场没有偷偷开跑
  });

  it('工作台停掉后（方案重载换了新实例），旧实例还没退干净的后台活写不了盘，不会拿旧缓存盖掉新实例写的内容（2.16.0）', async () => {
    let release!: () => void;
    const pipe = vi.fn(async () => { await new Promise<void>((res) => { release = res; }); return {} as any; });
    const t = make('stop-stale', { runMeetingPipeline: pipe as any });
    t.svc.pcActorId();
    const f = join(tmp, 'stale.m4a'); writeFileSync(f, 'a');
    await t.call(HOST, 'meeting.upload', { id: MID, paths: [f] });
    await vi.waitFor(() => expect(pipe).toHaveBeenCalledTimes(1));
    await t.svc.stop();
    // 新实例往磁盘写了东西
    const root = t.store.root();
    const fresh = new MeetingMgmtStore(() => root);
    fresh.update((s) => { s.meetings.find((m) => m.id === MID)!.title = '新实例改的标题'; });
    // 旧实例的流水线这时才回来
    release();
    await t.svc.idle();
    expect(new MeetingMgmtStore(() => root).read().meetings.find((m) => m.id === MID)!.title).toBe('新实例改的标题');
  });

  it('处理中删会议：等流水线停下再删一遍（停下前还在往会议目录写的也删掉）；下次启动清掉会议 / 任务已经不在的目录', async () => {
    const pipe = vi.fn(async (i: PipelineInputLike) => {
      await new Promise<void>((res) => i.signal?.addEventListener('abort', () => res()));
      // 进程收到中止后还没退干净：又往会议目录写了一个文件
      await new Promise((r) => setTimeout(r, 30));
      mkdirSync(i.workDir, { recursive: true });
      writeFileSync(join(i.workDir, 'late.wav'), 'x');
      throw new Error('aborted');
    });
    const t = make('del-running', { runMeetingPipeline: pipe as any });
    t.svc.pcActorId();
    const f = join(tmp, 'del-running.m4a');
    writeFileSync(f, 'a');
    await t.call(HOST, 'meeting.upload', { id: MID, paths: [f] });
    await vi.waitFor(() => expect(pipe).toHaveBeenCalledTimes(1));
    await t.call(HOST, 'meeting.delete', { id: MID });
    await t.svc.idle();
    const root = join(tmp, 'del-running');
    expect(existsSync(join(root, 'files', MID))).toBe(false);
    // 删不掉留下来的（模拟）：重开后会议 / 任务已经不在的目录清掉，还在的不动
    const keepMeeting = t.store.read().meetings[0]!.id;
    for (const d of [join(root, 'files', MID), join(root, 'files', keepMeeting), join(root, 'task-files', 'tk_gone')]) mkdirSync(d, { recursive: true });
    const t2 = make('del-running');
    t2.svc.pcActorId();
    expect(existsSync(join(root, 'files', MID))).toBe(false);
    expect(existsSync(join(root, 'task-files', 'tk_gone'))).toBe(false);
    expect(existsSync(join(root, 'files', keepMeeting))).toBe(true);
  });

  it('换账号：上一个账号正在跑 / 排队的处理停掉，不会按新账号的数据接着跑', async () => {
    const signals: AbortSignal[] = [];
    const pipe = vi.fn(async (i: PipelineInputLike) => { signals.push(i.signal!); await new Promise<void>((res) => i.signal?.addEventListener('abort', () => res())); throw new Error('aborted'); });
    const t = make('acct-a', { runMeetingPipeline: pipe as any });
    t.svc.pcActorId();
    const m2 = (await t.call<any>(HOST, 'meeting.create', { projectId: t.meeting().projectId, title: '第二场', hostId: HOST, attendeeIds: ['wugang'] })).id as string;
    for (const id of [MID, m2]) { const f = join(tmp, `acct-${id}.m4a`); writeFileSync(f, 'a'); await t.call(HOST, 'meeting.upload', { id, paths: [f] }); }
    await vi.waitFor(() => expect(pipe).toHaveBeenCalledTimes(1));
    (t.store as any).dirOf = () => join(tmp, 'acct-b');
    t.svc.pcActorId();
    expect(signals[0]!.aborted).toBe(true);
    await t.svc.idle();
    expect(pipe).toHaveBeenCalledTimes(1); // 排队的那场没有在新账号下开跑
  });

  it('取消正在跑的重转：恢复成重转前的结果，迟到的结果不会覆盖；之后能再重转', async () => {
    const t = make('cancel-run');
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    await t.call('wugang', 'meeting.confirm', { id: MID });
    const before = structuredClone(t.meeting().confirmations);
    let release: () => void = () => {};
    (t.ext.runMeetingPipeline as any).mockImplementationOnce(async (i: PipelineInputLike) => {
      await new Promise<void>((res) => { release = res; });
      return { segments: [], speakers: [], topics: [], decisions: [], summaryLines: [] };
    });
    await t.call(HOST, 'meeting.reprocess', { id: MID });
    expect(t.meeting().status).toBe('processing');
    const during = await t.call<any>(HOST, 'meeting.get', { id: MID });
    expect(during.can.cancel).toBe(true);
    expect(t.meeting().reprocessBackup).toBeTruthy();
    expect(during.meeting.reprocessBackup).toBeUndefined(); // 快照不发给界面（里面有本机路径）
    expect((await t.call<any>('wugang', 'meeting.get', { id: MID }, 'mobile')).meeting.reprocessBackup).toBeUndefined();
    await t.call(HOST, 'meeting.process.cancel', { id: MID });
    expect(t.meeting().status).toBe('pending_confirm');
    expect(t.meeting().confirmations).toEqual(before);
    release();
    await t.svc.idle();
    expect(t.meeting().status).toBe('pending_confirm');
    expect(t.meeting().segments.length).toBe(7);
    await t.call(HOST, 'meeting.reprocess', { id: MID });
    await t.svc.idle();
    expect(t.meeting().status).toBe('pending_assign');
  });

  it('重转失败：已确认的纪要原样保留；应用中途退出（重启）也恢复', async () => {
    const t = make('reproc-fail');
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    await t.call('wugang', 'meeting.confirm', { id: MID });
    (t.ext.runMeetingPipeline as any).mockImplementationOnce(async () => { throw new Error('转写失败的片段太多（9/10），请重试'); });
    await t.call(HOST, 'meeting.reprocess', { id: MID });
    await t.svc.idle();
    const m = t.meeting();
    expect(m.status).toBe('pending_confirm');
    expect(m.confirmations.find((c) => c.personId === 'wugang')!.status).toBe('confirmed');
    expect(m.process).toMatchObject({ error: expect.stringContaining('转写失败'), restoredAt: expect.any(Number) });
    // 重转中途应用退出：重启后恢复（而不是标「处理失败」把纪要清空）
    (t.ext.runMeetingPipeline as any).mockImplementationOnce(() => new Promise(() => {}));
    await t.call(HOST, 'meeting.reprocess', { id: MID });
    const again = new MeetingMgmtService({ store: new MeetingMgmtStore(() => t.store.root()), llm: async () => null, ext: t.ext });
    again.pcActorId();
    const r = again.store.read().meetings.find((x) => x.id === MID)!;
    expect(r.status).toBe('pending_confirm');
    expect(r.segments.length).toBe(7);
    expect(r.process?.error).toContain('处理被中断');
    await t.svc.stop();
  });

  it('微信语音 SILK 直接拒收、说清楚怎么办（不进处理）', async () => {
    const t = make('silk');
    const f = join(tmp, 'voice.silk');
    writeFileSync(f, '#!SILK_V3');
    await expect(t.call(HOST, 'meeting.upload', { id: MID, paths: [f] })).rejects.toThrow('SILK');
    expect(t.meeting().status).toBe('pending_upload');
    expect(t.ext.runMeetingPipeline).not.toHaveBeenCalled();
  });
});

describe('会议补充声纹：只学声纹认出的段，样本随改动删除', () => {
  async function withVoiceprints(dir: string, over: Partial<MmExternals> = {}) {
    const t = make(dir, over);
    t.svc.pcActorId();
    // 吴刚、周婷本人采集（不同的声纹），默认开补充
    for (const id of ['wugang', 'zhouting', 'zhengkai']) {
      const wav = join(tmp, `${dir}-${id}.wav`);
      writeFileSync(wav, 'wav');
      await t.call(id, 'voiceprint.enroll', { personId: id, path: wav, consent: true });
    }
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    return t;
  }

  it('声纹认出（0.82 ≥ 门槛）的人确认后补样本，只用他自己那组的段；手动指认的人不补；低于门槛的不补', async () => {
    const t = await withVoiceprints('learn');
    const vec = t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.vector;
    (t.ext.meetingVoiceSample as any).mockImplementation(async () => ({ vector: vec, seconds: 30 }));
    await t.call('wugang', 'meeting.confirm', { id: MID });
    await t.svc.idle();
    const ranges = (t.ext.meetingVoiceSample as any).mock.calls.at(-1)[1];
    expect(ranges).toEqual([{ start: 20, end: 35 }, { start: 120, end: 135 }]);
    expect(t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.extra).toMatchObject([{ meetingId: MID, seconds: 30 }]);
    // 主持人把 S3 整组改给郑凯（手动指认）→ 郑凯确认后不补
    const calls = (t.ext.meetingVoiceSample as any).mock.calls.length;
    await t.call(HOST, 'meeting.speaker.assign', { id: MID, label: 'S3', personId: 'zhengkai' });
    await t.call('zhengkai', 'meeting.confirm', { id: MID });
    await t.svc.idle();
    const zkRanges = (t.ext.meetingVoiceSample as any).mock.calls.slice(calls).map((c: any) => c[1]);
    // 只拿郑凯声纹认出的 S4，那组 0.7 ≥ 0.55；手动指认的 S3（采购那段 40~55 秒）不在里面
    expect(zkRanges.flat()).toEqual([{ start: 60, end: 75 }]);
  });

  it('低于本场门槛的声纹匹配不学', async () => {
    const t = await withVoiceprints('learn-low', { runMeetingPipeline: pipeline({ score: 0.5 }) });
    await t.call('wugang', 'meeting.confirm', { id: MID });
    await t.svc.idle();
    expect(t.ext.meetingVoiceSample).not.toHaveBeenCalled();
  });

  it('样本和本人注册声纹不够像（< 门槛）不补；主持人改走他的段 / 删会议 → 这场的样本删掉；本人和管理员能删样本，管理员只能关不能开', async () => {
    const t = await withVoiceprints('learn-drop');
    const vec = t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.vector;
    // 像本人只有 0.5：不补（旧门槛 0.35 会补进去）
    (t.ext.meetingVoiceSample as any).mockImplementationOnce(async () => ({ vector: vec.map((x, i) => (i === 15 ? Math.sqrt(3) : x)).map((x) => x / 2), seconds: 30 }));
    await t.call('wugang', 'meeting.confirm', { id: MID });
    await t.svc.idle();
    expect(t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.extra).toBeUndefined();
    // 手工塞一份这场的样本，再让主持人把吴刚的一段改给别人 → 删
    t.store.update((s) => { s.voiceprints.find((v) => v.personId === 'wugang')!.extra = [{ meetingId: MID, at: NOW, seconds: 30, vector: vec }, { meetingId: 'other', at: NOW, seconds: 20, vector: vec }]; });
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g7', personId: 'zhouting' });
    expect(t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.extra!.map((x) => x.meetingId)).toEqual(['other']);
    // 本人在手机上删样本（手机上只能删本人的）
    await t.call('wugang', 'voiceprint.samples.clear', {}, 'mobile');
    expect(t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.extra).toBeUndefined();
    // 别人不能删他的；管理员能删、能替他关、不能替他开
    await expect(t.call('zhouting', 'voiceprint.samples.clear', { personId: 'wugang' })).rejects.toThrow('只能删除本人');
    expect(await t.call('linxiao', 'voiceprint.samples.clear', { personId: 'wugang' })).toEqual({ removed: 0 });
    await expect(t.call('linxiao', 'voiceprint.autoLearn.set', { personId: 'wugang', enabled: true })).rejects.toThrow('只能由本人开启');
    await expect(t.call('zhouting', 'voiceprint.autoLearn.set', { personId: 'wugang', enabled: false })).rejects.toThrow('只能设置本人');
    await t.call('linxiao', 'voiceprint.autoLearn.set', { personId: 'wugang', enabled: false });
    expect(t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.autoLearn).toBe(false);
    // 删会议：所有人这场的样本都删
    t.store.update((s) => { s.voiceprints.find((v) => v.personId === 'zhouting')!.extra = [{ meetingId: MID, at: NOW, seconds: 30 }]; });
    await t.call(HOST, 'meeting.delete', { id: MID });
    expect(t.store.read().voiceprints.find((v) => v.personId === 'zhouting')!.extra).toBeUndefined();
  });

  it('本人标「这段不是我」：这场补进他声纹的样本作废', async () => {
    const t = await withVoiceprints('learn-dispute');
    t.store.update((s) => { s.voiceprints.find((v) => v.personId === 'wugang')!.extra = [{ meetingId: MID, at: NOW, seconds: 30 }]; });
    await t.call('wugang', 'meeting.segment.dispute', { id: MID, segmentId: 'g7' });
    expect(t.store.read().voiceprints.find((v) => v.personId === 'wugang')!.extra).toBeUndefined();
  });
});

describe('声纹采集闸门与记录', () => {
  it('和别人已有的声纹几乎一样 → 拒收并点名；记授权人 / 采集人 / 质量；离职员工的声纹管理员看得到、删得掉', async () => {
    const same = unit(3);
    const t = make('enroll-gate', { enrollVoiceprint: vi.fn(async () => ({ ok: true as const, vector: same, seconds: 12, quality: { speechSec: 11, snrDb: 30, levelDb: -20 } })) });
    t.svc.pcActorId();
    const wav = join(tmp, 'gate.wav');
    writeFileSync(wav, 'wav');
    // 管理员代吴刚采
    await t.call('linxiao', 'voiceprint.enroll', { personId: 'wugang', path: wav, consent: true });
    const v = t.store.read().voiceprints.find((x) => x.personId === 'wugang')!;
    expect(v).toMatchObject({ consentBy: 'wugang', collectedBy: 'linxiao', quality: { speechSec: 11, snrDb: 30 } });
    // 同一段声音再给周婷采：拒收、说是像吴刚
    await expect(t.call('linxiao', 'voiceprint.enroll', { personId: 'zhouting', path: wav, consent: true })).rejects.toThrow(/吴刚.*1\.00.*周婷本人/);
    expect(t.store.read().voiceprints.some((x) => x.personId === 'zhouting')).toBe(false);
    // 吴刚本人重录同一个声音：不算冲突（是他自己）
    await t.call('wugang', 'voiceprint.enroll', { personId: 'wugang', path: wav, consent: true });
    expect(t.store.read().voiceprints.find((x) => x.personId === 'wugang')!.collectedBy).toBe('wugang');
    // 列表：授权人 / 采集人名字、质量，没有向量
    const row = (await t.call<any[]>('linxiao', 'voiceprint.list')).find((x) => x.person.id === 'wugang');
    expect(row).toMatchObject({ consentByName: '吴刚', collectedByName: '吴刚', quality: { snrDb: 30 } });
    expect(JSON.stringify(row)).not.toContain('"vector"');
    // 吴刚离职：管理员的声纹库里还能看到（标离职），能删
    t.store.update((s) => { s.org.people.find((p) => p.id === 'wugang')!.left = true; });
    const list = await t.call<any[]>('linxiao', 'voiceprint.list');
    expect(list.find((x) => x.person.id === 'wugang')).toMatchObject({ left: true, status: 'collected' });
    await t.call('linxiao', 'voiceprint.delete', { personId: 'wugang' });
    expect(t.store.read().voiceprints.some((x) => x.personId === 'wugang')).toBe(false);
    expect((await t.call<any[]>('linxiao', 'voiceprint.list')).some((x) => x.person.id === 'wugang')).toBe(false);
  });
});

describe('确认版本与重新整理的竞态', () => {
  it('页面打开后主持人改了我的段：带旧版本确认被拒，刷新后带新版本能确认', async () => {
    const t = make('rev');
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    const seen = (await t.call<any>('wugang', 'meeting.get', { id: MID })).my.confirmRev;
    expect(typeof seen).toBe('number');
    await t.call(HOST, 'meeting.segment.edit', { id: MID, segmentId: 'g2', text: '我来讲一下项目进度' });
    await expect(t.call('wugang', 'meeting.confirm', { id: MID, rev: seen }, 'mobile')).rejects.toThrow('请刷新页面');
    const fresh = (await t.call<any>('wugang', 'meeting.get', { id: MID })).my.confirmRev;
    expect(fresh).toBe(seen + 1);
    await t.call('wugang', 'meeting.confirm', { id: MID, rev: fresh });
    expect(t.meeting().confirmations.find((c) => c.personId === 'wugang')!.status).toBe('confirmed');
  });

  it('整组改人后纪要里的旧名字换成新名字（换干净了就不标「需要重新整理」）；AI 重新整理不带杂音、带外部称呼，整理完提示收掉', async () => {
    const t = make('rename');
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: 'Mr. Lee' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    // S4 其实是刘洋：郑凯这场没说话 → 纪要里的「郑凯」换成「刘洋」
    await t.call(HOST, 'meeting.speaker.assign', { id: MID, label: 'S4', personId: 'liuyang' });
    let m = t.meeting();
    expect(m.decisions[0]!.text).toBe('刘洋下周给 Mr. Lee 报价');
    expect(m.topics[0]!.title).toBe('刘洋补充说明');
    expect(m.summaryLines).toEqual(['刘洋补充了两点']);
    // 纪要里已经没有「郑凯」了：不用提示重新整理（2026-12-05）
    expect(m.minutesStale).toBeUndefined();
    // 纪要被主持人手改过（不再自动换名），再改人后纪要里还写着原来的人：标「需要重新整理」
    await t.call(HOST, 'meeting.minutes.save', { id: MID, decisions: m.decisions.map((d) => ({ id: d.id, text: d.text })), summaryLines: m.summaryLines });
    await t.call(HOST, 'meeting.speaker.assign', { id: MID, label: 'S9', personId: 'wugang' });
    expect(t.meeting().decisions[0]!.text).toContain('Mr. Lee');
    expect(t.meeting().minutesStale).toBeTruthy();
    await t.call(HOST, 'meeting.minutes.reorganize', { id: MID });
    const arg = (t.ext.organizeMinutes as any).mock.calls[0][0];
    expect(arg.segments.map((g: any) => g.id)).not.toContain('g5'); // 杂音不给模型
    expect(arg.speakerNames).toMatchObject({ S9: '吴刚', S4: '刘洋' });
    m = t.meeting();
    expect(m.minutesStale).toBeUndefined();
  });

  it('整理期间主持人又改了发言人：这次结果作废（不把旧名字表写进纪要），提示再整理一次', async () => {
    let release: () => void = () => {};
    const t = make('race', {
      organizeMinutes: vi.fn(async ({ segments, speakerNames }) => {
        await new Promise<void>((res) => { release = res; });
        return { segments, topics: [], decisions: [{ id: 'x', text: `${speakerNames.S4} 负责`, segmentIds: [] }], summaryLines: ['旧'] };
      }) as any,
    });
    await t.upload();
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S9', kind: 'external', name: '客户' });
    await t.call(HOST, 'meeting.speaker.mark', { id: MID, label: 'S8', kind: 'ignored' });
    const p = t.call(HOST, 'meeting.minutes.reorganize', { id: MID });
    await vi.waitFor(() => expect(t.ext.organizeMinutes).toHaveBeenCalled());
    await t.call(HOST, 'meeting.speaker.assign', { id: MID, label: 'S4', personId: 'liuyang' });
    release();
    await expect(p).rejects.toThrow('整理期间发言人又被改过');
    expect(t.meeting().decisions.map((d) => d.text)).not.toContain('郑凯 负责');
    // 这次改人时纪要里的「郑凯」已自动换成「刘洋」，纪要里不再有原来的人，不标「需要重新整理」
    expect(t.meeting().decisions.map((d) => d.text).join('')).not.toContain('郑凯');
    expect(t.meeting().minutesStale).toBeUndefined();
  });

  it('整理期间主持人手改了纪要：这次结果作废，不覆盖刚改的内容', async () => {
    let release: () => void = () => {};
    const t = make('race-minutes', {
      organizeMinutes: vi.fn(async ({ segments }) => {
        await new Promise<void>((res) => { release = res; });
        return { segments, topics: [], decisions: [{ id: 'x', text: '模型整理的决议', segmentIds: [] }], summaryLines: ['模型摘要'] };
      }) as any,
    });
    await t.upload();
    const p = t.call(HOST, 'meeting.minutes.reorganize', { id: MID });
    await vi.waitFor(() => expect(t.ext.organizeMinutes).toHaveBeenCalled());
    await t.call(HOST, 'meeting.minutes.save', { id: MID, decisions: [{ text: '主持人手写的决议' }], summaryLines: ['主持人手写的摘要'] });
    release();
    await expect(p).rejects.toThrow('整理期间纪要又被改过');
    expect(t.meeting().decisions.map((d) => d.text)).toEqual(['主持人手写的决议']);
    expect(t.meeting().summaryLines).toEqual(['主持人手写的摘要']);
  });

  it('截试听片段期间这位发言人的段被改走：这次截的是旧的段，不记回发言人（下次按新的段重截）', async () => {
    let release: () => void = () => {};
    const t = make('race-clip', {
      exportSpeakerClip: vi.fn(async ({ workDir, label }) => {
        await new Promise<void>((res) => { release = res; });
        const out = join(workDir, `clip-${label}.wav`);
        writeFileSync(out, 'RIFF');
        return out;
      }) as any,
    });
    await t.upload();
    t.store.update((s) => { for (const sp of s.meetings.find((x) => x.id === MID)!.speakers) delete sp.clipPath; });
    const p = t.call<any>(HOST, 'meeting.speaker.clip', { id: MID, label: 'S2' });
    await vi.waitFor(() => expect(t.ext.exportSpeakerClip).toHaveBeenCalled());
    await t.call(HOST, 'meeting.segment.speaker', { id: MID, segmentId: 'g7', personId: 'zhouting' });
    release();
    expect((await p).dataUrl).toMatch(/^data:audio\/wav;base64,/);
    expect(t.meeting().speakers.find((x) => x.label === 'S2')!.clipPath).toBeUndefined();
  });
});
