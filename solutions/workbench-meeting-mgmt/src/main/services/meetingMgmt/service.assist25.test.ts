/**
 * 会议智能管理 2.5.0「统一会议助手」服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织，假模型（按提示词第一行分流）。
 *
 *   - assist.chat 只给当前能用的本事（正在看的东西 + 原来的权限 + 页面上能预览的地方）
 *   - assist.chat 只读：每种回答前后 state.json 和内存一字不差（改的是草稿，动作是提议）
 *   - 改发言原文：只在终审之前；谁能改哪段和手动改发言一样；「把 X 改成 Y」逐字替换不经模型；一段不行整批不改
 *   - 问全部：材料里只有这个人能看到的会议 / 任务 / 项目；编号对回链接；编的数字删掉
 *   - 路由：模型挑了不能用的 / 模型不可用 → 关键词兜底；模型说哪个都不行 → 回一句能做什么
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-a25-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import type { MmAssistChatReply } from '../../../shared/meetingMgmt/types';
import { MeetingMgmtStore } from './store';
import { MeetingMgmtService } from './service';
import type { MmLlm } from './llm';
import { heuristicTool, literalReplacePair, routeAssist } from './pipeline/assistChat';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-a25-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const REVIEW = 'mt_a2_review'; // 待确认 · 主持人陈立峰；孙浩没确认，郑凯 / 钱程 / 陈立峰已确认
const CAPACITY = 'mt_east_capacity'; // 待指认 · 主持人吴刚
const WEEKLY = 'mt_df_weekly'; // 待终审 · 主持人林晓
const EAST_PLAN = 'mt_east_plan'; // 方案待确认 · 任务负责人林晓

type Replies = Record<string, (prompt: string) => unknown>;
function fakeLlm(over: Replies = {}): { llm: MmLlm; prompts: string[]; set: (r: Replies) => void } {
  const prompts: string[] = [];
  let replies: Replies = {
    route: () => ({ tool: 'ask_overall', args: {} }),
    'overall-ask': () => ({ answer: '有任务在办。', refs: ['M1', 'T1', 'X9'], noAnswer: false }),
    'minutes-ask': () => ({ answer: '定了第二轮试产时间。', cites: [{ seg: 1, quote: '复盘一下' }], noAnswer: false }),
    'minutes-revise': () => ({ reply: '摘要改短了。', summary: ['试产问题已定责。'], topics: null, unsupported: false }),
    'followup-nudge': () => ({ reason: '等了一阵了。', message: '麻烦抽空处理一下，谢谢。' }),
    ...over,
  };
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    const kind = /^【会议助手:([a-z-]+)】/.exec(prompt)?.[1] ?? '';
    const fn = replies[kind];
    return fn ? JSON.stringify(fn(prompt)) : null;
  };
  return { llm, prompts, set: (r) => { replies = { ...replies, ...r }; } };
}

function make(dir: string, llm: MmLlm) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const svc = new MeetingMgmtService({
    store, llm, emit: () => {}, now: () => NOW, logger: { warn: vi.fn(), info: vi.fn() },
    ext: { startScheduler: vi.fn(() => () => {}), seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) }, createWecomBot: () => ({ start: () => {}, stop: async () => {} }) },
  });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const snap = (): { file: string; mem: string } => ({ file: readFileSync(store.statePath(), 'utf8'), mem: JSON.stringify(store.read()) });
  const meeting = (id: string) => store.read().meetings.find((m) => m.id === id)!;
  return { svc, store, call, snap, meeting };
}

/** 路由提示词里列出的本事 */
function routedTools(prompts: string[]): string[] {
  const p = [...prompts].reverse().find((x) => x.startsWith('【会议助手:route】'));
  if (!p) return [];
  return [...p.matchAll(/^- ([a-z_]+): /gm)].map((m) => m[1]!).filter((x) => x !== 'none');
}

describe('能用哪些本事：正在看的东西 + 原来的权限 + 页面上能预览的地方', () => {
  const f = fakeLlm();
  const t = make('tools', f.llm);
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('待确认会议的主持人：页面上有纪要和发言时能改摘要议题、改发言；没报这两个地方就没有', async () => {
    await t.call('chenlifeng', 'assist.chat', { message: '把摘要改短一点', focus: { tab: 'meetings', meetingId: REVIEW }, targets: ['minutes', 'transcript'] });
    expect(routedTools(f.prompts)).toEqual(expect.arrayContaining(['ask_overall', 'ask_meeting', 'revise_minutes', 'revise_transcript', 'link_meeting_projects']));
    await t.call('chenlifeng', 'assist.chat', { message: '把摘要改短一点', focus: { tab: 'meetings', meetingId: REVIEW }, targets: [] });
    const tools = routedTools(f.prompts);
    expect(tools).not.toContain('revise_minutes');
    expect(tools).not.toContain('revise_transcript');
  });

  it('发言人（不是主持人）：能改自己的发言，不能改纪要、不能改关联', async () => {
    await t.call('sunhao', 'assist.chat', { message: '把卡扣改成扣位', focus: { meetingId: REVIEW }, targets: ['minutes', 'transcript'] });
    const tools = routedTools(f.prompts);
    expect(tools).toContain('revise_transcript');
    expect(tools).not.toContain('revise_minutes');
    expect(tools).not.toContain('link_meeting_projects');
  });

  it('待终审的会议：主持人也不能让助手改发言原文（手动改照旧）', async () => {
    await t.call('linxiao', 'assist.chat', { message: '把摘要改短一点', focus: { meetingId: WEEKLY }, targets: ['minutes', 'transcript'] });
    const tools = routedTools(f.prompts);
    expect(tools).toContain('revise_minutes');
    expect(tools).not.toContain('revise_transcript');
  });

  it('方案待确认：任务负责人在方案页能改方案 / 下发；主持人（2.10.0）能改方案，不能下发；其他参会人都没有（2.15.0 起没有「生成分析建议」）', async () => {
    await t.call('linxiao', 'assist.chat', { message: '把预算那项截止日推一周', focus: { meetingId: EAST_PLAN }, targets: ['plan'] });
    expect(routedTools(f.prompts)).toEqual(expect.arrayContaining(['revise_plan', 'dispatch_plan']));
    expect(routedTools(f.prompts)).not.toContain('plan_support');
    await t.call('wugang', 'assist.chat', { message: '把 CEO 办事处那项的负责人改为周婷', focus: { meetingId: EAST_PLAN }, targets: ['plan'] });
    const host = routedTools(f.prompts);
    expect(host).toEqual(expect.arrayContaining(['revise_plan']));
    expect(host).not.toContain('dispatch_plan');
    // 页面上没报方案（不在方案页）：主持人也没有
    await t.call('wugang', 'assist.chat', { message: '把预算那项截止日推一周', focus: { meetingId: EAST_PLAN }, targets: [] });
    expect(routedTools(f.prompts)).not.toContain('revise_plan');
    await t.call('zhengkai', 'assist.chat', { message: '把预算那项截止日推一周', focus: { meetingId: EAST_PLAN }, targets: ['plan'] });
    const other = routedTools(f.prompts);
    expect(other).not.toContain('revise_plan');
    expect(other).not.toContain('dispatch_plan');
  });

  it('看不到的会议当没看：不给问这场会议，也不泄露标题', async () => {
    f.prompts.length = 0;
    // 刘洋不在这场会、也不在它的项目里（原来写的 gaofeng 其实看得到，只是以前问答类不走路由才没露出来）
    await expect(t.call('liuyang', 'meeting.get', { id: EAST_PLAN })).rejects.toThrow();
    await t.call('liuyang', 'assist.chat', { message: '这场会定了什么？', focus: { meetingId: EAST_PLAN }, targets: ['minutes'] });
    expect(f.prompts.some((p) => p.includes('扩产规划评审会'))).toBe(false);
    expect(routedTools(f.prompts)).not.toContain('ask_meeting');
  });

  it('手机页不能用', async () => {
    await expect(t.call('chenlifeng', 'assist.chat', { message: '会上定了什么', focus: { meetingId: REVIEW } }, 'mobile')).rejects.toThrow();
    await expect(t.call('chenlifeng', 'assist.transcript.apply', { id: REVIEW, edits: [] }, 'mobile')).rejects.toThrow();
  });
});

describe('只读：回答 / 草稿 / 提议都不改数据', () => {
  const f = fakeLlm();
  const t = make('readonly', f.llm);
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  const cases: Array<[string, string, Record<string, unknown>, Replies, MmAssistChatReply['kind']]> = [
    ['问这场会', 'chenlifeng', { message: '第二轮试产定在哪天？', focus: { meetingId: REVIEW } }, { route: () => ({ tool: 'ask_meeting', args: {} }) }, 'meeting_answer'],
    ['问全部', 'linxiao', { message: '哪些任务逾期了？', focus: {} }, { route: () => ({ tool: 'ask_overall', args: {} }) }, 'overall_answer'],
    ['改纪要', 'chenlifeng', { message: '把摘要改短', focus: { meetingId: REVIEW }, targets: ['minutes'] }, { route: () => ({ tool: 'revise_minutes', args: {} }) }, 'minutes'],
    ['改发言', 'chenlifeng', { message: '把夹具改成治具', focus: { meetingId: REVIEW }, targets: ['transcript'] }, { route: () => ({ tool: 'revise_transcript', args: {} }) }, 'transcript'],
    ['催办', 'chenlifeng', { message: '催一下', focus: {} }, { route: () => ({ tool: 'nudge', args: { item: 'F1' } }) }, 'action'],
    ['改关联', 'chenlifeng', { message: '这场会也挂到 A2', focus: { meetingId: REVIEW } }, { route: () => ({ tool: 'link_meeting_projects', args: { projects: [] } }) }, 'action'],
    ['下发', 'linxiao', { message: '确认方案并下发', focus: { meetingId: EAST_PLAN }, targets: ['plan'] }, { route: () => ({ tool: 'dispatch_plan', args: {} }) }, 'action'],
  ];
  for (const [name, actor, payload, replies, kind] of cases) {
    it(name, async () => {
      f.set(replies);
      const before = t.snap();
      const r = await t.call<MmAssistChatReply>(actor, 'assist.chat', payload);
      expect(r.kind).toBe(kind);
      expect(t.snap()).toEqual(before);
    });
  }
});

describe('改发言原文', () => {
  const f = fakeLlm({ route: () => ({ tool: 'revise_transcript', args: {} }) });
  const t = make('transcript', f.llm);
  beforeAll(async () => { await t.call('linxiao', 'boot'); });
  const seg = (id: string, k: number) => t.meeting(id).segments[k]!;

  it('「把 X 改成 Y」：逐字替换，不经模型；只出草稿', async () => {
    f.prompts.length = 0;
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '把夹具改成治具', focus: { meetingId: REVIEW }, targets: ['transcript'] });
    expect(r.kind).toBe('transcript');
    expect(r.edits).toHaveLength(1);
    expect(r.edits[0]).toMatchObject({ segmentId: seg(REVIEW, 2).id, speakerName: '郑凯' });
    expect(r.edits[0].after).toBe(seg(REVIEW, 2).text.split('夹具').join('治具'));
    expect(f.prompts.some((p) => p.startsWith('【会议助手:transcript-revise】'))).toBe(false);
    expect(seg(REVIEW, 2).text).toContain('夹具');
  });

  it('应用：主持人改已确认的人的发言，选不用重新确认 → 文字改了、保留原文、确认不动', async () => {
    const before = seg(REVIEW, 2).text;
    const after = before.split('夹具').join('治具');
    await t.call('chenlifeng', 'assist.transcript.apply', { id: REVIEW, edits: [{ segmentId: seg(REVIEW, 2).id, text: after, reconfirm: false }] });
    expect(seg(REVIEW, 2)).toMatchObject({ text: after, originalText: before, editedBy: 'chenlifeng' });
    expect(t.meeting(REVIEW).confirmations.find((c) => c.personId === 'zhengkai')?.status).toBe('confirmed');
  });

  it('应用：选请他重新确认 → 他回到未确认并收到通知', async () => {
    const s3 = seg(REVIEW, 3);
    await t.call('chenlifeng', 'assist.transcript.apply', { id: REVIEW, edits: [{ segmentId: s3.id, text: `${s3.text}（已核对）`, reconfirm: true }] });
    expect(t.meeting(REVIEW).confirmations.find((c) => c.personId === 'qiancheng')?.status).toBe('pending');
    expect(t.store.read().notices.some((n) => n.to === 'qiancheng' && n.type === 'speech_confirm')).toBe(true);
  });

  it('发言人只能改自己的段：一段不行整批不改', async () => {
    // 比文件（抛错后内存缓存会被丢掉重读，重读时补的默认字段不算改动）
    const before = t.snap().file;
    const texts = t.meeting(REVIEW).segments.map((g) => g.text);
    const mine = seg(REVIEW, 1); // 孙浩
    const other = seg(REVIEW, 0); // 陈立峰
    await expect(t.call('sunhao', 'assist.transcript.apply', {
      id: REVIEW, edits: [{ segmentId: mine.id, text: `${mine.text}！` }, { segmentId: other.id, text: `${other.text}！` }],
    })).rejects.toThrow('只能修改本人的发言');
    expect(t.snap().file).toBe(before);
    expect(t.meeting(REVIEW).segments.map((g) => g.text)).toEqual(texts);
  });

  it('发言人：草稿里只有自己的段（模型也只看到自己的段）', async () => {
    f.set({ 'transcript-revise': () => ({ reply: '改好了。', edits: [{ seg: 1, text: '首件有两项尺寸超差，集中在外壳扣位的位置。' }, { seg: 9, text: '编的段' }], unsupported: false }) });
    f.prompts.length = 0;
    const r = await t.call<any>('sunhao', 'assist.chat', { message: '我那段说的是扣位', focus: { meetingId: REVIEW }, targets: ['transcript'] });
    const p = f.prompts.find((x) => x.startsWith('【会议助手:transcript-revise】'))!;
    expect(p).toContain('孙浩');
    expect(p).not.toContain('陈立峰:');
    expect(r.edits.map((e: any) => e.segmentId)).toEqual([seg(REVIEW, 1).id]);
    expect(r.skipped).toHaveLength(1);
  });

  it('模型改出来和原文一样 / 空的：不算修改', async () => {
    f.set({ 'transcript-revise': (p) => {
      const line = /^#1 \[[\d:]+\] [^:]+: (.+)$/m.exec(p)![1]!;
      return { reply: '改好了。', edits: [{ seg: 1, text: line }, { seg: 2, text: '  ' }], unsupported: false };
    } });
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '第一段的标点调一下', focus: { meetingId: REVIEW }, targets: ['transcript'] });
    expect(r.edits).toHaveLength(0);
    expect(r.skipped.length).toBe(1);
  });

  it('待指认：主持人能改；终审中：应用被拦下（哪怕绕过界面直接调）', async () => {
    const s0 = seg(CAPACITY, 0);
    await t.call('wugang', 'assist.transcript.apply', { id: CAPACITY, edits: [{ segmentId: s0.id, text: '今天把新线的产能测算口径统一一下。' }] });
    expect(seg(CAPACITY, 0).text).toBe('今天把新线的产能测算口径统一一下。');
    const w0 = seg(WEEKLY, 0);
    const before = t.snap().file;
    await expect(t.call('linxiao', 'assist.transcript.apply', { id: WEEKLY, edits: [{ segmentId: w0.id, text: `${w0.text}。` }] })).rejects.toThrow('终审');
    expect(t.snap().file).toBe(before);
    expect(seg(WEEKLY, 0).text).toBe(w0.text);
  });
});

describe('问全部', () => {
  const f = fakeLlm({ route: () => ({ tool: 'ask_overall', args: {} }) });
  const t = make('overall', f.llm);
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('材料里只有这个人能看到的会议；编号对回链接，没给过的编号丢掉', async () => {
    f.prompts.length = 0;
    const r = await t.call<any>('gaofeng', 'assist.chat', { message: '我最近有哪些会？', focus: {} });
    const p = f.prompts.find((x) => x.startsWith('【会议助手:overall-ask】'))!;
    expect(p).toContain('产能测算讨论会');
    // 高峰不在 A2 项目、也没参加 A2 的会
    expect(p).not.toContain('A2 试产问题复盘会');
    expect(p).not.toContain('A2 量产导入项目');
    expect(r.kind).toBe('overall_answer');
    expect(r.answer.links.every((l: any) => ['meeting', 'task', 'project'].includes(l.kind) && l.id && l.label)).toBe(true);
    // 给的是 M1、T1、X9：X9 没给过要丢掉（高峰手上可能没有任务，T1 也可能不存在）
    expect(r.answer.links.length).toBeGreaterThanOrEqual(1);
    expect(r.answer.links.some((l: any) => l.kind === 'meeting')).toBe(true);
  });

  it('答案里有材料没有的数字：重问一次，还不对就删掉那句并注明', async () => {
    f.set({ 'overall-ask': () => ({ answer: '一共有 987 个任务逾期。其它都正常。', refs: [], noAnswer: false }) });
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '逾期多少？', focus: {} });
    expect(r.answer.answer).not.toContain('987');
    expect(r.answer.answer).toContain('部分数字无法核对');
  });
});

describe('路由', () => {
  it('模型挑了不能用的本事 → 关键词兜底；模型不可用也一样', async () => {
    const f = fakeLlm({ route: () => ({ tool: 'revise_plan', args: {} }) });
    const t = make('route1', f.llm);
    await t.call('linxiao', 'boot');
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '把摘要改短一点', focus: { meetingId: REVIEW }, targets: ['minutes'] });
    expect(r.kind).toBe('minutes');
    f.set({ route: () => null });
    const r2 = await t.call<any>('chenlifeng', 'assist.chat', { message: '把摘要改短一点', focus: { meetingId: REVIEW }, targets: ['minutes'] });
    expect(r2.kind).toBe('minutes');
  });

  it('模型说哪个都不行 → 回一句现在能做什么（2.6.0 起确认 / 终审也能做，不再说「要你自己来」）', async () => {
    const f = fakeLlm({ route: () => ({ tool: 'none', args: {} }) });
    const t = make('route2', f.llm);
    await t.call('linxiao', 'boot');
    // 2.14.0 懂流程：说的是流程里还没到的一步（发言人还在确认就要终审）→ 按流程说清楚，不再只回「做不了」
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '帮我把纪要终审通过', focus: { meetingId: REVIEW }, targets: ['minutes'] });
    expect(r.kind).toBe('text');
    expect(r.text).toMatch(/^还没到「主持人终审」这一步。这场会议现在在「发言人确认」这一步/);
    expect(r.text).not.toContain('要你自己来');
    // 不是流程里的事：照旧回一句现在能做什么
    const r2 = await t.call<any>('chenlifeng', 'assist.chat', { message: '把这场会议改成明天开', focus: { meetingId: REVIEW }, targets: ['minutes'] });
    expect(r2.kind).toBe('text');
    expect(r2.text).toContain('这个我做不了');
    expect(r2.text).not.toContain('要你自己来');
  });

  it('只能问答、话也不像要改 / 要做事：不问路由模型', async () => {
    const f = fakeLlm();
    const t = make('route3', f.llm);
    await t.call('linxiao', 'boot');
    f.prompts.length = 0;
    await t.call('gaofeng', 'assist.chat', { message: '我手上有几个任务？', focus: {} });
    expect(f.prompts.some((p) => p.startsWith('【会议助手:route】'))).toBe(false);
  });

  it('能问这场会议也能问全部：交给路由模型分（不是一律问这场会）', async () => {
    const f = fakeLlm({ route: () => ({ tool: 'ask_overall', args: {} }) });
    const r = await routeAssist({ message: '哪些任务逾期了？', history: '', context: '', tools: ['ask_meeting', 'ask_overall'], llm: f.llm });
    expect(r).toEqual({ tool: 'ask_overall', args: {}, viaModel: true });
    expect(f.prompts.filter((p) => p.startsWith('【会议助手:route】'))).toHaveLength(1);
    // 模型不可用：关键词兜底也分得开
    const down: MmLlm = async () => null;
    expect((await routeAssist({ message: '哪些任务逾期了？', history: '', context: '', tools: ['ask_meeting', 'ask_overall'], llm: down })).tool).toBe('ask_overall');
    expect((await routeAssist({ message: '会上怎么说的？', history: '', context: '', tools: ['ask_meeting', 'ask_overall'], llm: down })).tool).toBe('ask_meeting');
  });

  it('关键词兜底 / 逐字替换的说法', () => {
    expect(heuristicTool('把摘要改得更简短', ['ask_meeting', 'revise_minutes', 'revise_transcript'])).toBe('revise_minutes');
    expect(heuristicTool('发言里的泰图改成泰途', ['ask_meeting', 'revise_minutes', 'revise_transcript'])).toBe('revise_transcript');
    expect(heuristicTool('催一下周会没确认的人', ['ask_overall', 'nudge'])).toBe('nudge');
    expect(heuristicTool('会上谁负责改夹具？', ['ask_meeting', 'revise_transcript'])).toBe('ask_meeting');
    // 会议页上问任务、逾期、待办：问全部，不是只翻这场会的原话（独立审查发现）；说了「会上」还是问这场会
    expect(heuristicTool('哪些任务逾期了？', ['ask_meeting', 'ask_overall'])).toBe('ask_overall');
    expect(heuristicTool('我这周要做哪些事？', ['ask_meeting', 'ask_overall'])).toBe('ask_overall');
    expect(heuristicTool('会上定了哪些任务？', ['ask_meeting', 'ask_overall'])).toBe('ask_meeting');
    expect(heuristicTool('接口文档谁负责？', ['ask_meeting', 'ask_overall'])).toBe('ask_meeting');
    expect(literalReplacePair('把「泰图」都改成「泰途」。')).toEqual({ from: '泰图', to: '泰途' });
    expect(literalReplacePair('replace Taitu with TaiTu')).toEqual({ from: 'Taitu', to: 'TaiTu' });
    expect(literalReplacePair('会上定了什么')).toBeNull();
  });
});

describe('动作提议', () => {
  it('催办：带 AI 写好的话，冷却中直接说', async () => {
    const f = fakeLlm({ route: () => ({ tool: 'nudge', args: { item: 'F1' } }) });
    const t = make('nudge', f.llm);
    await t.call('linxiao', 'boot');
    const before = t.snap().file;
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '催一下', focus: {} });
    expect(t.snap().file).toBe(before);
    expect(t.store.read().notices.filter((n) => n.type === 'nudge')).toHaveLength(0);
    expect(r.kind).toBe('action');
    expect(r.action).toMatchObject({ type: 'nudge', message: '麻烦抽空处理一下，谢谢。' });
    expect(r.action.targetNames.length).toBeGreaterThan(0);
    await t.call('chenlifeng', 'followup.nudge', { id: r.action.followupId });
    const r2 = await t.call<any>('chenlifeng', 'assist.chat', { message: '催一下', focus: {} });
    if (r2.kind === 'text') expect(r2.text).toContain('刚催过');
    else expect(r2.action.followupId).not.toBe(r.action.followupId);
  });

  it('改会议关联：按编号出提议（改前 / 改后的项目名）', async () => {
    // 挑上下文里列出的全部项目（主持人能关联的进行中项目 + 原来关联的）
    const f = fakeLlm({ route: (p) => ({ tool: 'link_meeting_projects', args: { projects: [...p.matchAll(/^(P\d+) \| /gm)].map((m) => m[1]) } }) });
    const t = make('link', f.llm);
    await t.call('linxiao', 'boot');
    // 林晓是管理员（能改任何会议的关联），参加的项目不止 A2
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '再挂一个项目', focus: { meetingId: REVIEW } });
    expect(r.kind).toBe('action');
    expect(r.action.type).toBe('link_meeting_projects');
    expect(r.action.beforeNames).toEqual(['A2 量产导入项目']);
    expect(r.action.projectNames.length).toBe(r.action.projectIds.length);
  });
});

// 2.6.0「确认发言、终审、审核进度、裁决异议 这些你都能做」：只对正在看的、轮到我处理的；只出确认卡（不改数据），点了走原来的动作
describe('2.6.0 确认发言 / 终审 / 审核进度 / 处理异议', () => {
  const routeTo = (tool: string, args: Record<string, unknown> = {}) => () => ({ tool, args });

  it('确认发言：没确认的发言人有；已确认的没有；卡带当前版本、不改数据', async () => {
    const f = fakeLlm({ route: routeTo('confirm_speech') });
    const t = make('a26-confirm', f.llm);
    await t.call('linxiao', 'boot');
    const before = t.snap().file;
    const r = await t.call<any>('sunhao', 'assist.chat', { message: '我的发言没问题，确认', focus: { meetingId: REVIEW } });
    expect(routedTools(f.prompts)).toContain('confirm_speech');
    expect(t.snap().file).toBe(before);
    const conf = t.meeting(REVIEW).confirmations.find((x) => x.personId === 'sunhao')!;
    expect(r).toMatchObject({ kind: 'action', action: { type: 'confirm_speech', meetingId: REVIEW, rev: conf.rev ?? 0 } });
    const labels = (await import('./rules')).labelsOf(t.meeting(REVIEW), 'sunhao');
    expect(r.action.segments).toBe(t.meeting(REVIEW).segments.filter((x) => labels.includes(x.speakerLabel) && !x.disputed).length);
    expect(r.action.segments).toBeGreaterThan(0);
    expect(conf.status).not.toBe('confirmed');
    // 点了之后走 meeting.confirm（带版本）
    await t.call('sunhao', 'meeting.confirm', { id: REVIEW, rev: r.action.rev });
    expect(t.meeting(REVIEW).confirmations.find((x) => x.personId === 'sunhao')!.status).toBe('confirmed');
    // 主持人已确认过：没有这个本事（2.14.0 起直接按流程说「已经确认过了」，不再去问路由）
    const n = f.prompts.length;
    const again = await t.call<any>('chenlifeng', 'assist.chat', { message: '确认我的发言', focus: { meetingId: REVIEW } });
    expect(routedTools(f.prompts.slice(n))).not.toContain('confirm_speech');
    expect(again).toMatchObject({ kind: 'text', text: expect.stringMatching(/^你已经确认过自己的发言了。/) });
  });

  it('终审：只有待终审会议的主持人有；还不能终审时直接说原因，不出卡', async () => {
    const f = fakeLlm({ route: routeTo('approve_minutes') });
    const t = make('a26-approve', f.llm);
    await t.call('linxiao', 'boot');
    const host = t.meeting(WEEKLY).hostId;
    const other = t.meeting(WEEKLY).attendeeIds.find((x) => x !== host)!;
    const before = t.snap().file;
    const r = await t.call<any>(host, 'assist.chat', { message: '终审通过', focus: { meetingId: WEEKLY } });
    expect(routedTools(f.prompts)).toContain('approve_minutes');
    expect(t.snap().file).toBe(before);
    expect(r).toMatchObject({ kind: 'action', action: { type: 'approve_minutes', meetingId: WEEKLY } });
    expect(t.meeting(WEEKLY).status).toBe('pending_review');
    const n = f.prompts.length;
    const ro = await t.call<any>(other, 'assist.chat', { message: '终审通过', focus: { meetingId: WEEKLY } });
    expect(routedTools(f.prompts.slice(n))).not.toContain('approve_minutes');
    // 2.14.0：不是主持人 → 按流程说这一步该主持人做
    expect(ro).toMatchObject({ kind: 'text', text: expect.stringMatching(/^「主持人终审」这一步不是由你来做。/) });
    // 有一段被标成「不是我」：照规则不能终审 → 回原因
    t.store.update((st) => {
      const m = st.meetings.find((x) => x.id === WEEKLY)!;
      (m.segments[0] as any).disputed = { by: other, at: NOW, note: '' };
      return m;
    });
    const r2 = await t.call<any>(host, 'assist.chat', { message: '终审通过', focus: { meetingId: WEEKLY } });
    expect(r2).toMatchObject({ kind: 'text', text: expect.stringContaining('现在还不能终审') });
    expect(r2.text).toContain('不是我');
  });

  it('审核进度：只有审批人有；模型给驳回 + 原因 → 卡带原因；没说通过还是驳回 → 问一句', async () => {
    const f = fakeLlm({ route: routeTo('review_progress', { decision: 'reject', reason: '缺验收照片' }) });
    const t = make('a26-progress', f.llm);
    await t.call('linxiao', 'boot');
    const id = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id;
    await t.call('zhouting', 'task.accept', { id });
    await t.call('zhouting', 'task.assign', { id, assigneeId: 'hejing' });
    await t.call('hejing', 'task.accept', { id });
    await t.call('hejing', 'task.progress', { id, percent: 40, note: '核了一半' });
    const before = t.snap().file;
    const r = await t.call<any>('zhouting', 'assist.chat', { message: '驳回，缺照片', focus: { taskId: id } });
    expect(routedTools(f.prompts)).toContain('review_progress');
    expect(t.snap().file).toBe(before);
    expect(r).toMatchObject({ kind: 'action', action: { type: 'review_progress', taskId: id, decision: 'reject', reason: '缺验收照片', byName: '何静', percent: 40, note: '核了一半' } });
    // 交进展的人自己：没有这个本事（只剩问答时不问路由模型，所以看回答而不是看提示词）
    const nRoute = f.prompts.filter((x) => x.startsWith('【会议助手:route】')).length;
    const self = await t.call<any>('hejing', 'assist.chat', { message: '通过', focus: { taskId: id } });
    expect(self.kind).not.toBe('action');
    if (f.prompts.filter((x) => x.startsWith('【会议助手:route】')).length > nRoute) expect(routedTools(f.prompts)).not.toContain('review_progress');
    f.set({ route: routeTo('review_progress') });
    const r2 = await t.call<any>('zhouting', 'assist.chat', { message: '看一下这条', focus: { taskId: id } });
    expect(r2).toMatchObject({ kind: 'text', text: expect.stringContaining('通过还是驳回') });
    const r3 = await t.call<any>('zhouting', 'assist.chat', { message: '可以，通过', focus: { taskId: id } });
    expect(r3.action).toMatchObject({ type: 'review_progress', decision: 'approve', reason: '' });
  });

  it('处理异议：只给这个环节能选的；裁决「按异议调整」带建议的新截止日；改内容的异议采纳要去面板', async () => {
    const f = fakeLlm({ route: routeTo('handle_objection', { decision: 'adjust', note: '同意顺延' }) });
    const t = make('a26-objection', f.llm);
    await t.call('linxiao', 'boot');
    const st = t.store.read();
    const chip = st.tasks.find((x) => x.objection?.id === 'ob_chip')!;
    const arbiter = st.projects.find((p) => p.id === chip.projectId)!.ownerId;
    const suggested = chip.objection!.suggestedDue!;
    const due0 = chip.due;
    const before = t.snap().file;
    const r = await t.call<any>(arbiter, 'assist.chat', { message: '按异议调整', focus: { taskId: chip.id } });
    expect(routedTools(f.prompts)).toContain('handle_objection');
    expect(f.prompts.at(-1)).toContain('Objection decisions: keep');
    expect(t.snap().file).toBe(before);
    expect(r).toMatchObject({ kind: 'action', action: { type: 'handle_objection', stage: 'arbitration', decision: 'adjust', due: due0, suggestedDue: suggested, note: '同意顺延' } });
    // 点了之后走裁决动作、截止日按建议改
    await t.call(arbiter, 'task.objection.arbitrate', { id: chip.id, decision: 'adjust', note: '同意顺延', changes: { due: r.action.suggestedDue } });
    expect(t.store.read().tasks.find((x) => x.id === chip.id)!.due).toBe(suggested);
    // 发起人（不是裁决人）没有这个本事
    const f2 = fakeLlm({ route: routeTo('handle_objection', { decision: 'adopt' }) });
    const t2 = make('a26-objection2', f2.llm);
    await t2.call('linxiao', 'boot');
    const st2 = t2.store.read();
    const chip2 = st2.tasks.find((x) => x.objection?.id === 'ob_chip')!;
    await t2.call<any>('zhouting', 'assist.chat', { message: '维持原方案', focus: { taskId: chip2.id } });
    expect(routedTools(f2.prompts)).not.toContain('handle_objection');
    // 模型给了这个环节没有的选项（裁决时说 adopt）→ 按话里的词
    const arbiter2 = st2.projects.find((p) => p.id === chip2.projectId)!.ownerId;
    const r2 = await t2.call<any>(arbiter2, 'assist.chat', { message: '维持原方案', focus: { taskId: chip2.id } });
    expect(r2.action).toMatchObject({ decision: 'keep' });
    // 复核环节、改的是要求（不只是日期）：采纳 → 去异议面板；驳回 → 出卡
    const inspect = st2.tasks.find((x) => x.objection?.id === 'ob_inspect')!;
    const owner = (await import('./rules')).taskOwners(inspect)[0]!;
    const r3 = await t2.call<any>(owner, 'assist.chat', { message: '采纳', focus: { taskId: inspect.id } });
    expect(r3).toMatchObject({ kind: 'text', text: expect.stringContaining('异议面板') });
    f2.set({ route: routeTo('handle_objection', { decision: 'reject' }) });
    const r4 = await t2.call<any>(owner, 'assist.chat', { message: '驳回', focus: { taskId: inspect.id } });
    expect(r4.action).toMatchObject({ type: 'handle_objection', stage: 'review', decision: 'reject' });
  });

  it('关键词兜底认得这些说法', async () => {
    const { heuristicTool: H, progressDecision, objectionDecision } = await import('./pipeline/assistChat');
    expect(H('确认我的发言', ['ask_meeting', 'confirm_speech'])).toBe('confirm_speech');
    expect(H('终审通过', ['ask_meeting', 'approve_minutes'])).toBe('approve_minutes');
    expect(H('驳回这条进展', ['ask_overall', 'review_progress'])).toBe('review_progress');
    expect(H('提交裁决', ['ask_overall', 'handle_objection', 'review_progress'])).toBe('handle_objection');
    expect(progressDecision('不通过，重做', {})).toBe('reject');
    expect(progressDecision('通过吧', {})).toBe('approve');
    expect(progressDecision('看看', {})).toBeNull();
    expect(objectionDecision('接受驳回', 'dept_reply', {})).toBe('accept');
    expect(objectionDecision('我不接受，提交裁决', 'dept_reply', {})).toBe('escalate');
    expect(objectionDecision('随便', 'review', { decision: 'keep' })).toBeNull();
  });
});
