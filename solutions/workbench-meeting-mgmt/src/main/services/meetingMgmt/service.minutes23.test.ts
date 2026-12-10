/**
 * 会议智能管理 2.3.0 服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织，假模型（按提示词第一行分流）。
 *
 *   - assist.minutes.revise（纪要助手「改纪要」）：只有能改纪要的主持人能用；只出草稿不落盘；
 *     议题只能用会上真有的段、编错的段号丢掉；摘要里材料没有的数字整句删掉；不是在改纪要时说明一句、什么都不改
 *   - meeting.minutes.save 带 topics：整份替换议题，原来在议题里的段不丢（接到前一个议题），段落跟着换 topicId；各种不合法的拒绝
 *   - 追问的上一轮：{ q, a } 和 { question, answer } 两种都认（2.3.0 修：界面带的是后一种，原来主进程读不到）
 *   - 项目卡片 / 会议卡片的新字段（异议数、在流程中的会议、下一个到期、最近一场会；处理进度）
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-m23-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';
import { arrangeTopics } from './rules';
import { parseSegRefs } from './pipeline/assist';
import type { MmLlm } from './llm';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-m23-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** 假模型：按第一行【会议助手:kind】分流回 JSON；记下每次的提示词 */
function routerLlm(over: Record<string, (prompt: string) => unknown> = {}): { llm: MmLlm; prompts: string[] } {
  const prompts: string[] = [];
  const replies: Record<string, (prompt: string) => unknown> = {
    'minutes-ask': () => ({ answer: '会上定了上线范围。', cites: [], noAnswer: false }),
    'minutes-revise': () => ({ reply: '好的。', summary: null, topics: null, unsupported: false }),
    ...over,
  };
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    const kind = /^【会议助手:([a-z-]+)】/.exec(prompt)?.[1] ?? '';
    const fn = replies[kind];
    return fn ? JSON.stringify(fn(prompt)) : null;
  };
  return { llm, prompts };
}

function make(dir: string, o: { llm?: MmLlm } = {}) {
  const clock = { now: NOW };
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    readAttachmentText: async (path) => readFileSync(path, 'utf8'),
    createWecomBot: () => ({ start: () => {}, stop: async () => {} }),
  };
  const svc = new MeetingMgmtService({ store, llm: o.llm ?? routerLlm().llm, emit: () => {}, now: () => clock.now, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  const snap = (): { file: string; mem: string } => ({ file: readFileSync(store.statePath(), 'utf8'), mem: JSON.stringify(store.read()) });
  return { svc, store, clock, call, snap };
}

/** 林晓主持、纪要等终审的演示会议 */
const MID = 'mt_df_weekly';

describe('议题整理规则（arrangeTopics）', () => {
  const segs = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }));
  it('只认会上真有的段；同一段先到先得；空议题 / 没标题的丢掉；按第一段的时间排；编号重排', () => {
    const r = arrangeTopics([
      { title: '  收尾  ', segmentIds: ['e', 'f', 'zz'] },
      { title: '开场', segmentIds: ['a', 'b'] },
      { title: '重复', segmentIds: ['b'] }, // b 已经归了「开场」，这个议题空了 → 丢掉
      { title: '', segmentIds: ['c'] },
    ], segs, []);
    expect(r).toEqual([
      { id: 'tp_1', title: '开场', segmentIds: ['a', 'b'] },
      { id: 'tp_2', title: '收尾', segmentIds: ['e', 'f'] },
    ]);
  });
  it('原来在议题里、这次没归到任何议题的段：接到时间上的前一个议题（最前面的接到第一个），不会丢', () => {
    const r = arrangeTopics([{ title: '中段', segmentIds: ['c', 'd'] }, { title: '尾段', segmentIds: ['f'] }], segs, ['a', 'b', 'c', 'd', 'e', 'f']);
    expect(r).toEqual([
      { id: 'tp_1', title: '中段', segmentIds: ['a', 'b', 'c', 'd', 'e'] },
      { id: 'tp_2', title: '尾段', segmentIds: ['f'] },
    ]);
  });
  it('同一个议题里重复列的段（模型给了重叠的区间）只算一次（审查发现：原来会存两份）', () => {
    const r = arrangeTopics([{ title: '前半', segmentIds: ['a', 'b', 'b', 'c'] }, { title: '后半', segmentIds: ['c', 'd', 'd'] }], segs, []);
    expect(r).toEqual([
      { id: 'tp_1', title: '前半', segmentIds: ['a', 'b', 'c'] },
      { id: 'tp_2', title: '后半', segmentIds: ['d'] },
    ]);
  });
  it('没标题的议题不认领段落：它的段和「没分到的」一样接到前一个议题（审查发现：原来这些段在预览里落到「其他」、保存时却接到前一个议题）', () => {
    const r = arrangeTopics([
      { title: '开场', segmentIds: ['a', 'b'] },
      { title: '  ', segmentIds: ['c', 'd'] },
      { title: '收尾', segmentIds: ['e', 'f'] },
    ], segs, ['a', 'b', 'c', 'd', 'e', 'f']);
    expect(r).toEqual([
      { id: 'tp_1', title: '开场', segmentIds: ['a', 'b', 'c', 'd'] },
      { id: 'tp_2', title: '收尾', segmentIds: ['e', 'f'] },
    ]);
  });
  it('段号解析：单个数字、#a-#b 区间、中文「至」；越界、倒序、乱写的丢掉', () => {
    expect(parseSegRefs(['#1-#3', 5, '7至8', '#9', '12', '3-1', 'abc', 0], 10)).toEqual([0, 1, 2, 4, 6, 7, 8]);
  });
});

describe('assist.minutes.revise：主持人用一句话改纪要（只出草稿）', () => {
  it('权限和「改纪要」一样：不是主持人、没参会的都不能用；要求为空要说一句', async () => {
    const t = make('perm');
    await t.call('linxiao', 'boot');
    await expect(t.call('zhaolei', 'assist.minutes.revise', { id: MID, instruction: '把第一个议题改名' })).rejects.toThrow('只有主持人');
    await expect(t.call('qiancheng', 'assist.minutes.revise', { id: MID, instruction: '把第一个议题改名' })).rejects.toThrow('你没有参与这场会议');
    await expect(t.call('linxiao', 'assist.minutes.revise', { id: MID, instruction: '   ' })).rejects.toThrow('请说一下要怎么改');
  });

  it('议题：只用会上真有的段（编错的段号丢掉），整理成按时间排的议题；摘要里材料没有的数字整句删掉；不落盘', async () => {
    const { llm, prompts } = routerLlm({
      'minutes-revise': () => ({
        reply: '把议题拆成两个，摘要压成两行。',
        summary: ['上线范围已经定下来。', '预算追加 987654 万元。'],
        topics: [{ title: '后半场', segs: ['#3-#999'] }, { title: '前半场', segs: ['#1-#2', '#0', 'abc'] }],
        unsupported: false,
      }),
    });
    const t = make('revise', { llm });
    await t.call('linxiao', 'boot');
    const m = t.store.read().meetings.find((x) => x.id === MID)!;
    const total = m.segments.length;
    expect(total).toBeGreaterThan(3);
    const before = t.snap();
    const r = await t.call<any>('linxiao', 'assist.minutes.revise', { id: MID, instruction: '议题按前后半场分两个，摘要压成两行' });
    expect(t.snap()).toEqual(before); // 只读
    expect(prompts.at(-1)).toContain('【会议助手:minutes-revise】');
    expect(r.reply).toBe('把议题拆成两个，摘要压成两行。');
    // 摘要：编出来的数字那一行删掉
    expect(r.summaryLines).toEqual(['上线范围已经定下来。']);
    // 议题：按第一段的时间排（前半场在前），段落 id 都是这场会上的，#999 / #0 / abc 都没进来
    expect(r.topics.map((x: any) => x.title)).toEqual(['前半场', '后半场']);
    const ids = new Set(m.segments.map((g) => g.id));
    const all = r.topics.flatMap((x: any) => x.segmentIds);
    expect(all.every((id: string) => ids.has(id))).toBe(true);
    expect(r.topics[0].segmentIds).toEqual([m.segments[0]!.id, m.segments[1]!.id]);
    expect(r.topics[1].segmentIds[0]).toBe(m.segments[2]!.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it('模型给了重叠的区间、标题里有材料没有的数字：草稿里每段只出现一次；标题被删空的议题不占段，它的段接到前一个议题，一段不丢', async () => {
    let total = 0;
    const { llm } = routerLlm({
      'minutes-revise': () => ({
        reply: '重新分了三段。',
        summary: null,
        topics: [{ title: '前半', segs: ['#1-#3', '#2-#3'] }, { title: '第 987654 项', segs: ['#4'] }, { title: '后半', segs: [`#5-#${total}`] }],
        unsupported: false,
      }),
    });
    const t = make('overlap', { llm });
    await t.call('linxiao', 'boot');
    const m = t.store.read().meetings.find((x) => x.id === MID)!;
    total = m.segments.length;
    const owned = new Set(m.topics.flatMap((x) => x.segmentIds));
    const r = await t.call<any>('linxiao', 'assist.minutes.revise', { id: MID, instruction: '重新分一下议题' });
    expect(r.topics.map((x: any) => x.title)).toEqual(['前半', '后半']);
    const all = r.topics.flatMap((x: any) => x.segmentIds);
    expect(all.length).toBe(new Set(all).size);
    for (const id of owned) expect(all).toContain(id);
    expect(r.topics[0].segmentIds).toContain(m.segments[3]!.id); // #4 接到了「前半」
    // 草稿原样「应用」：保存成功，和预览一样
    await t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: r.topics });
    const saved = t.store.read().meetings.find((x) => x.id === MID)!.topics.map((x) => ({ title: x.title, segmentIds: x.segmentIds }));
    expect(saved).toEqual(r.topics);
  });

  it('不是在改纪要（比如在提问）：说一句，不带摘要 / 议题', async () => {
    const t = make('unsupported', { llm: routerLlm({ 'minutes-revise': () => ({ reply: '', summary: ['乱改'], topics: [{ title: 'x', segs: [1] }], unsupported: true }) }).llm });
    await t.call('linxiao', 'boot');
    const r = await t.call<any>('linxiao', 'assist.minutes.revise', { id: MID, instruction: '谁负责接口文档？' });
    expect(r.unsupported).toBe(true);
    expect(r.reply).toContain('不是在改摘要或议题');
    expect(r.summaryLines).toBeUndefined();
    expect(r.topics).toBeUndefined();
  });

  it('接着上一版草稿改：base 里的议题只认这场会的段；上一轮（q / a 或 question / answer 都行）带进提示词', async () => {
    const { llm, prompts } = routerLlm();
    const t = make('base', { llm });
    await t.call('linxiao', 'boot');
    const m = t.store.read().meetings.find((x) => x.id === MID)!;
    await t.call('linxiao', 'assist.minutes.revise', {
      id: MID, instruction: '再把标题改短一点',
      base: { summaryLines: ['草稿摘要第一行'], topics: [{ title: '草稿议题', segmentIds: [m.segments[0]!.id, 'not_in_meeting'] }] },
      history: [{ q: '议题合成一个', a: '合成了一个' }, { question: '摘要短一点', answer: '压成了一行' }],
    });
    const p = prompts.at(-1)!;
    expect(p).toContain('草稿摘要第一行');
    expect(p).toContain('Topic 1: 草稿议题 (#1)');
    expect(p).toContain('Request: 议题合成一个');
    expect(p).toContain('Request: 摘要短一点');
    expect(p).toContain('Result: 压成了一行');
  });

  it('AI 不可用：说 AI 暂时不可用，不改数据', async () => {
    const t = make('noai', { llm: async () => null });
    await t.call('linxiao', 'boot');
    const before = t.snap();
    await expect(t.call('linxiao', 'assist.minutes.revise', { id: MID, instruction: '议题合成一个' })).rejects.toThrow('AI');
    expect(t.snap()).toEqual(before);
  });
});

describe('meeting.minutes.save 带议题（「应用到纪要」）', () => {
  it('整份替换议题，段落跟着换议题；原来在议题里、这次没提到的段接到前一个议题；不合法的拒绝；非主持人不能改', async () => {
    const t = make('save');
    await t.call('linxiao', 'boot');
    const m0 = t.store.read().meetings.find((x) => x.id === MID)!;
    const segIds = m0.segments.map((g) => g.id);
    const ownedBefore = new Set(m0.topics.flatMap((x) => x.segmentIds));
    // 只给两段：其余原来在议题里的段要接过来，不能丢
    await t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: '只说第二段', segmentIds: [segIds[1]] }, { title: '只说第一段', segmentIds: [segIds[0]] }] });
    const m1 = t.store.read().meetings.find((x) => x.id === MID)!;
    expect(m1.topics.map((x) => x.title)).toEqual(['只说第一段', '只说第二段']);
    expect(m1.topics.map((x) => x.id)).toEqual(['tp_1', 'tp_2']);
    const ownedAfter = new Set(m1.topics.flatMap((x) => x.segmentIds));
    for (const id of ownedBefore) expect(ownedAfter.has(id)).toBe(true);
    for (const g of m1.segments) {
      if (ownedAfter.has(g.id)) expect(m1.topics.find((x) => x.id === g.topicId)!.segmentIds).toContain(g.id);
    }
    expect(m1.minutesHandEdited).toBe(true);

    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: '', segmentIds: [segIds[0]] }] })).rejects.toThrow('议题标题不能为空');
    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: '长'.repeat(61), segmentIds: [segIds[0]] }] })).rejects.toThrow('议题标题不能超过 60 个字');
    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: Array.from({ length: 31 }, (_, k) => ({ title: `t${k}`, segmentIds: [segIds[0]] })) })).rejects.toThrow('议题最多 30 个');
    // 段号对不上（这场会没有 / 重复）：拒绝，不悄悄丢段（审查发现：原来整条议题悄悄消失、照样保存成功）
    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: '混进一个不存在的段', segmentIds: [segIds[0], 'nope'] }] })).rejects.toThrow('这场会议没有的段落');
    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: '同一段列两次', segmentIds: [segIds[0], segIds[0]] }] })).rejects.toThrow('同一段只能归一个议题');
    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: 'x', segmentIds: [segIds[0]] }, { title: 'y', segmentIds: [segIds[0]] }] })).rejects.toThrow('同一段只能归一个议题');
    await expect(t.call('linxiao', 'meeting.minutes.save', { id: MID, topics: [{ title: '没有段', segmentIds: [] }] })).rejects.toThrow('至少保留一个议题');
    await expect(t.call('zhaolei', 'meeting.minutes.save', { id: MID, topics: [{ title: 'x', segmentIds: [segIds[0]] }] })).rejects.toThrow('只有主持人');
    // 拒绝的都没落盘
    expect(t.store.read().meetings.find((x) => x.id === MID)!.topics.map((x) => x.title)).toEqual(['只说第一段', '只说第二段']);
  });
});

describe('问纪要：追问带上一轮', () => {
  it('{ question, answer }（界面原来带的）和 { q, a } 都带进提示词', async () => {
    const { llm, prompts } = routerLlm();
    const t = make('ask', { llm });
    await t.call('linxiao', 'boot');
    await t.call('zhaolei', 'assist.meeting.ask', { id: MID, question: '预算呢？', history: [{ question: '谁主持的', answer: '林晓主持' }] });
    expect(prompts.at(-1)).toContain('谁主持的');
    expect(prompts.at(-1)).toContain('林晓主持');
    await t.call('zhaolei', 'assist.meeting.ask', { id: MID, question: '预算呢？', history: [{ q: '上线时间', a: '下个月' }] });
    expect(prompts.at(-1)).toContain('上线时间');
    expect(prompts.at(-1)).toContain('下个月');
  });
});

describe('卡片上的新字段', () => {
  it('项目卡片：异议数、在流程中的会议数、下一个到期（逾期标出来）、最近一场会', async () => {
    const t = make('cards');
    await t.call('linxiao', 'boot');
    const cards = await t.call<any[]>('linxiao', 'project.list', {});
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      expect(typeof c.objections).toBe('number');
      expect(typeof c.inFlowMeetings).toBe('number');
      if (c.nextDue) expect(c.nextDue).toMatchObject({ id: expect.any(String), title: expect.any(String), due: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), overdue: expect.any(Boolean) });
      if (c.lastMeeting) expect(c.lastMeeting).toMatchObject({ id: expect.any(String), title: expect.any(String), time: expect.any(Number) });
    }
    // 演示组织里数字化工厂一期有在裁决的异议、有会议
    const df = cards.find((c) => /数字化工厂/.test(c.name))!;
    expect(df.objections).toBeGreaterThan(0);
    expect(df.lastMeeting).toBeTruthy();
  });

  it('会议卡片：处理中的带进度（0~100）', async () => {
    const t = make('mcard');
    await t.call('linxiao', 'boot');
    t.store.update((st) => {
      const m = st.meetings.find((x) => x.id === MID)!;
      m.status = 'processing';
      m.process = { ...(m.process || {}), stage: 'transcribe', progress: 0.42 } as any;
    });
    const list = await t.call<any[]>('linxiao', 'meeting.list', { filter: 'all' });
    const c = list.find((x) => x.id === MID)!;
    expect(c.status).toBe('processing');
    expect(c.progress).toBeGreaterThanOrEqual(0);
    expect(c.progress).toBeLessThanOrEqual(100);
    const others = list.filter((x) => x.status !== 'processing');
    for (const o of others) expect(o.progress).toBeUndefined();
  });
});
