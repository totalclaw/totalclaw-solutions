/**
 * 2.2.0 智能体助手的纯函数：进度认数、原话引用核对、看板数字核对、风险排序、认人认项目、相对日期、模型不可用时的兜底。
 * 模型一律是假的（按顺序返回预设的 JSON），不联网。
 */
import { describe, expect, it } from 'vitest';
import type { MmBoard, MmBoardCounts } from '../../../../shared/meetingMgmt/board';
import type { MmTaskView } from '../../../../shared/meetingMgmt/types';
import {
  answerBoard, askMinutes, boardFacts, checkSubmission, codePrecheckItems, draftMeeting, draftProgress, extractPercent, findQuote,
  matchPeople, matchProjects, mentionsRemaining, objectionBrief, objectionImpact, parseTimePhrase, pickRelevant, precheckMinutes, riskReport,
  saysFinished, scoreRisk, speakerBrief, splitStandard, suspiciousSegments, verifyCitations, type AssistSeg, type RiskInput,
} from './assist';
import type { MmLlm } from './types';

/** 假模型：按顺序回 replies（对象转 JSON，null = 不可用）；记下每次的提示词 */
function fakeLlm(...replies: unknown[]): { llm: MmLlm; prompts: string[] } {
  const prompts: string[] = [];
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    const r = replies.length ? replies.shift() : null;
    if (r === null || r === undefined) return null;
    return typeof r === 'string' ? r : JSON.stringify(r);
  };
  return { llm, prompts };
}
const firstLine = (s: string): string => s.split('\n')[0]!;

// 2026-11-16 是星期一
const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
const at = (y: number, mo: number, d: number, h = 9, mi = 0): number => new Date(y, mo - 1, d, h, mi).getTime();

describe('进度：话里明说的数由代码认', () => {
  it('认 60% / 百分之六十 / 六成 / 一半 / 三分之二', () => {
    expect(extractPercent('联调完成60%')?.value).toBe(60);
    expect(extractPercent('联调完成６０％')?.value).toBe(60);
    expect(extractPercent('完成了百分之六十')?.value).toBe(60);
    expect(extractPercent('大概做了六成')?.value).toBe(60);
    expect(extractPercent('做了一半了')?.value).toBe(50);
    expect(extractPercent('已经完成三分之二')?.value).toBe(67);
    expect(extractPercent('about 40 percent done')?.value).toBe(40);
    expect(extractPercent('接口还在调')).toBeNull();
    // 「一大半」「多一半」不当成 50
    expect(extractPercent('做了一大半')).toBeNull();
    // 「六成品」「成本」不是进度
    expect(extractPercent('成本控制住了')).toBeNull();
  });

  it('几个不同的数：取「完成 / 到 / 目前」后面的', () => {
    const hit = extractPercent('目标是100%覆盖，目前完成了大概30%');
    expect(hit).toEqual({ value: 30, ambiguous: true });
  });

  it('做完了 / 还没做完', () => {
    expect(saysFinished('全部做完了')).toBe('strong');
    expect(saysFinished('都搞定了。')).toBe('strong');
    expect(saysFinished('已完成')).toBe('strong');
    expect(saysFinished('还没做完')).toBeNull();
    expect(saysFinished('快做完了')).toBeNull();
    expect(saysFinished('预计周五完成')).toBeNull();
    expect(saysFinished('完成了三个模块，还差测试')).toBe('weak');
    expect(mentionsRemaining('完成了三个模块，还差测试')).toBe(true);
    expect(saysFinished('需求全部确认完了')).toBe('strong');
    expect(saysFinished('还没确认完')).toBeNull();
    expect(saysFinished('快调试完了')).toBeNull();
    expect(saysFinished('All done.')).toBe('strong');
    expect(saysFinished('not done yet')).toBeNull();
  });

  const task = { title: '接口联调', standard: '联调通过', status: 'in_progress' as const, percent: 20 };

  it('话里明说的数盖过模型估的，不加「估的」提示', async () => {
    const { llm, prompts } = fakeLlm({ percent: 30, note: '接口联调完成六成。', complete: false, hints: [] });
    const d = await draftProgress({ text: '接口联调做完六成了', mode: 'progress', task, canComplete: true, llm });
    expect(d.percent).toBe(60);
    expect(d.complete).toBe(false);
    expect(d.hints.join()).not.toContain('估的');
    expect(firstLine(prompts[0]!)).toBe('【会议助手:progress-draft】');
  });

  it('话里没数：用模型估的并提示核对；模型给的数越界会被夹住', async () => {
    const { llm } = fakeLlm({ percent: 145, note: '联调基本顺利。', complete: false, hints: [] });
    const d = await draftProgress({ text: '联调基本顺利', mode: 'progress', task, canComplete: true, llm });
    expect(d.percent).toBe(100);
    expect(d.hints).toContain('进度是按你的描述估的，请核对');
  });

  it('模型也说不出：保持当前进度；模型不可用：原话当说明并提示', async () => {
    const a = await draftProgress({ text: '在调', mode: 'progress', task, canComplete: true, llm: fakeLlm({ percent: null, note: '在调。', complete: false, hints: [] }).llm });
    expect(a.percent).toBe(20);
    const b = await draftProgress({ text: '接口还在调', mode: 'progress', task, canComplete: true, llm: fakeLlm(null).llm });
    expect(b.percent).toBe(20);
    expect(b.note).toBe('接口还在调');
    expect(b.hints.join()).toContain('AI 暂时不可用');
    const c = await draftProgress({ text: '全部做完了', mode: 'progress', task, canComplete: true, llm: fakeLlm(null).llm });
    expect(c).toMatchObject({ percent: 100, complete: true });
  });

  it('明说做完了 → 100 且完成；还不能标记完成时只给提示', async () => {
    const reply = { percent: 100, note: '接口联调全部完成。', complete: true, hints: [] };
    const d = await draftProgress({ text: '全部做完了', mode: 'progress', task, canComplete: true, llm: fakeLlm(reply).llm });
    expect(d).toMatchObject({ percent: 100, complete: true });
    const e = await draftProgress({ text: '全部做完了', mode: 'progress', task: { ...task, status: 'not_started' }, canComplete: false, llm: fakeLlm(reply).llm });
    expect(e.complete).toBe(false);
    expect(e.hints.join()).toContain('之后才能标记完成');
    // 模型说完成、但话里只说了「完成了 3 个」：不算完成
    const f = await draftProgress({ text: '完成了3个接口', mode: 'progress', task, canComplete: true, llm: fakeLlm({ percent: 70, note: '完成了3个接口。', complete: false, hints: [] }).llm });
    expect(f.complete).toBe(false);
    expect(f.percent).toBe(70);
  });

  it('说明里编出来的数字整句删掉', async () => {
    const { llm } = fakeLlm({ percent: 70, note: '完成了 80% 的接口。接口文档已更新。', complete: false, hints: ['预计还要 3 天'] });
    const d = await draftProgress({ text: '接口做了一大半，文档也更新了', mode: 'progress', task, canComplete: true, llm });
    expect(d.note).toBe('接口文档已更新。');
    expect(d.hints.join()).not.toContain('3 天');
  });
});

describe('原话引用核对', () => {
  const segs: AssistSeg[] = [
    { id: 'g1', text: '我们下周三之前，把样机交给质量部。', start: 12, speakerName: '林晓' },
    { id: 'g2', text: '预算控制在 20 万以内', start: 40, speakerName: '赵磊' },
  ];

  it('忽略空白、标点、全角半角后逐字比；返回原文里那一段', () => {
    expect(findQuote(segs[0]!.text, '下周三之前把样机交给质量部')).toBe('下周三之前，把样机交给质量部');
    expect(findQuote(segs[1]!.text, '预算控制在２０万以内')).toBe('预算控制在 20 万以内');
    expect(findQuote(segs[0]!.text, '下周四之前')).toBeNull();
    expect(findQuote(segs[0]!.text, '我')).toBeNull();
  });

  it('编的话、段落不对、序号越界的引用丢掉；同一句去重', () => {
    const out = verifyCitations([
      { seg: 1, quote: '下周三之前，把样机交给质量部' },
      { seg: 1, quote: '下周三之前 把样机交给质量部。' },
      { seg: 2, quote: '把样机交给质量部' },
      { seg: 1, quote: '下周四之前交样机' },
      { seg: 9, quote: '预算' },
      { seg: 'g2', quote: '预算控制在20万以内' },
      'junk',
    ], segs);
    expect(out).toEqual([
      { segmentId: 'g1', quote: '下周三之前，把样机交给质量部', start: 12, speakerName: '林晓' },
      { segmentId: 'g2', quote: '预算控制在 20 万以内', start: 40, speakerName: '赵磊' },
    ]);
  });

  it('问纪要：引用都对不上 → 会上没有找到；有一条对得上 → 照常回答；模型不可用 → 抛错', async () => {
    const base = { meeting: '周会', segs, question: '样机什么时候交？', history: [], topics: [], decisions: [], summary: [] };
    const ok = await askMinutes({ ...base, llm: fakeLlm({ answer: '下周三之前交给质量部。', cites: [{ seg: 1, quote: '把样机交给质量部' }], noAnswer: false }).llm });
    expect(ok.noAnswer).toBe(false);
    expect(ok.citations.map((x) => x.segmentId)).toEqual(['g1']);
    const bad = await askMinutes({ ...base, llm: fakeLlm({ answer: '周四交。', cites: [{ seg: 1, quote: '周四交样机' }], noAnswer: false }).llm });
    expect(bad).toEqual({ answer: '会上没有找到相关内容', citations: [], noAnswer: true });
    const none = await askMinutes({ ...base, llm: fakeLlm({ answer: '会上没有讨论这个。', cites: [], noAnswer: true }).llm });
    expect(none.noAnswer).toBe(true);
    await expect(askMinutes({ ...base, llm: fakeLlm(null).llm })).rejects.toThrow('AI 暂时不可用，请稍后再试');
  });

  it('按问题挑相关段落（字对重合），会上没提到的从决议段落起', () => {
    const many: AssistSeg[] = Array.from({ length: 40 }, (_, k) => ({ id: `s${k}`, text: k === 25 ? '样机下周三交给质量部' : `第${k}段闲聊内容`, start: k, speakerName: 'x' }));
    const hit = pickRelevant(many, '样机什么时候交？');
    expect(hit.map((g) => g.id)).toEqual(['s24', 's25', 's26']);
    const fallback = pickRelevant(many, 'zzz', { anchorIds: new Set(['s3']) });
    expect(fallback.map((g) => g.id)).toEqual(['s3']);
  });
});

describe('发言摘要 / 终审检查 / 异议材料', () => {
  it('可疑段落先代码判，模型的只认本人段落；要点没有对得上的引用就丢掉', async () => {
    const segs = [
      { id: 'a1', text: '我负责把测试报告周五前发出来', start: 1, speakerName: '孙浩' },
      { id: 'a2', text: '嗯', start: 5, speakerName: '孙浩' },
      { id: 'a3', text: '这个这个这个这个方案可以', start: 9, speakerName: '孙浩', disputed: true },
      { id: 'a4', text: '质量这边没问题', start: 12, speakerName: '孙浩' },
    ];
    expect(suspiciousSegments(segs).map((x) => x.segmentId)).toEqual(['a2', 'a3']);
    const { llm, prompts } = fakeLlm({
      points: [
        { text: '质量这边没有问题。', cites: [{ seg: 4, quote: '质量这边没问题' }] },
        { text: '方案要重做。', cites: [{ seg: 4, quote: '方案要重做' }] },
      ],
      assigned: [{ text: '周五前发测试报告。', cites: [{ seg: 1, quote: '测试报告周五前发出来' }] }],
      suspicious: [{ seg: 4, reason: '和前文不连贯' }, { seg: 7, reason: '越界' }, { seg: 2, reason: '重复' }],
    });
    const b = await speakerBrief({ meeting: '周会', speaker: '孙浩', segs, llm });
    expect(firstLine(prompts[0]!)).toBe('【会议助手:speaker-brief】');
    expect(b.points.map((x) => x.text)).toEqual(['质量这边没有问题。']);
    expect(b.assigned[0]!.citations[0]!.segmentId).toBe('a1');
    expect(b.suspicious.map((x) => x.segmentId)).toEqual(['a2', 'a3', 'a4']);
    await expect(speakerBrief({ meeting: '周会', speaker: '孙浩', segs, llm: fakeLlm(null).llm })).rejects.toThrow('AI 暂时不可用');
  });

  it('终审检查：模型不可用只给代码判的；模型的条目要有对得上的段落或决议', async () => {
    const segs: AssistSeg[] = [
      { id: 'g1', text: '样机 12 月 1 日交', start: 0, speakerName: '林晓' },
      { id: 'g2', text: '样机 12 月 5 日交就行', start: 5, speakerName: '赵磊' },
    ];
    const codeItems = codePrecheckItems({ disputed: [{ segmentId: 'g2', byName: '赵磊' }], uncertain: [], unresolved: [{ label: 'S3', segmentIds: ['g9'] }] });
    expect(codeItems.map((x) => x.kind)).toEqual(['segment_disputed', 'speaker_uncertain']);
    const decisions = [{ id: 'd1', text: '样机按期交付', segmentIds: ['g1'] }];
    const off = await precheckMinutes({ meeting: '周会', segs, decisions, codeItems, llm: fakeLlm(null).llm });
    expect(off).toEqual({ items: codeItems, aiUsed: false });
    const on = await precheckMinutes({
      meeting: '周会', segs, decisions, codeItems,
      llm: fakeLlm({ items: [
        { kind: 'date_conflict', text: '交样机的日期前后说法不一致（12 月 1 日 / 12 月 5 日）。', segs: [1, 2], decision: null },
        { kind: 'decision_no_owner', text: '决议没写谁负责。', segs: [], decision: 1 },
        { kind: 'other', text: '无依据的问题。', segs: [8], decision: 5 },
        { kind: 'segment_disputed', text: '模型不能报这一类。', segs: [1] },
      ] }).llm,
    });
    expect(on.items.slice(2)).toEqual([
      { kind: 'date_conflict', text: '交样机的日期前后说法不一致（12 月 1 日 / 12 月 5 日）。', segmentIds: ['g1', 'g2'] },
      { kind: 'decision_no_owner', text: '决议没写谁负责。', segmentIds: [], decisionId: 'd1' },
    ]);
  });

  it('异议影响由代码算；背景只认会议原话', async () => {
    const impact = objectionImpact({
      today: '2026-11-16', due: '2026-11-20', suggestedDue: '2026-11-27', status: 'in_progress', percent: 40,
      executorName: '周婷', otherOpen: 3, otherOverdue: 1, hasProject: true,
    });
    expect(impact).toEqual([
      '截止日从 2026-11-20 改到 2026-11-27，推迟 7 天',
      '离原截止日（2026-11-20）还有 4 天',
      '当前进度 40%',
      '周婷手上还有 3 项其他任务在办，其中 1 项已逾期',
    ]);
    const segs: AssistSeg[] = [{ id: 'g1', text: '供应商切换要先过质量评审', start: 3, speakerName: '林晓' }];
    const { llm, prompts } = fakeLlm({
      background: '会上要求供应商切换先过质量评审。', cites: [{ seg: 1, quote: '供应商切换要先过质量评审' }],
      objection: '评审排不上，申请推迟一周。', adoptDraft: '同意推迟到 2026-11-27。', rejectDraft: '维持原截止日，评审可以加急，推迟 30 天不行。',
    });
    const b = await objectionBrief({
      stage: 'review',
      task: { title: '切换供应商', standard: '完成质量评审', due: '2026-11-20', assigneeName: '周婷' },
      objection: { kind: 'objection', target: 'time', reason: '评审排不上', suggestion: '推迟一周', suggestedDue: '2026-11-27' },
      impact, meeting: { title: '周会', decision: '供应商切换', segs }, llm,
    });
    expect(firstLine(prompts[0]!)).toBe('【会议助手:objection-brief】');
    expect(b.backgroundCitations).toHaveLength(1);
    expect(b.impact).toBe(impact);
    expect(b.adoptDraft).toBe('同意推迟到 2026-11-27。');
    // 「30 天」材料里没有：那句删掉
    expect(b.rejectDraft).toBe('');
    // 没有会议：背景为空
    const noMeeting = await objectionBrief({
      stage: 'arbitration', task: { title: 't', standard: '', due: '2026-11-20', assigneeName: '周婷' },
      objection: { kind: 'change', target: 'content', reason: 'r', suggestion: '' }, impact: [],
      llm: fakeLlm({ background: '会上说过要做。', cites: [], objection: 'r', adoptDraft: 'a', rejectDraft: 'b' }).llm,
    });
    expect(noMeeting.background).toBe('');
  });
});

describe('进展对照交付标准', () => {
  it('交付标准按行 / 编号 / 分号拆', () => {
    expect(splitStandard('1. 完成接口联调；2. 输出测试报告\n3、通过评审')).toEqual(['完成接口联调', '输出测试报告', '通过评审']);
    expect(splitStandard('（1）样机交付（2）附检验记录')).toEqual(['样机交付', '附检验记录']);
    expect(splitStandard('交付 v1.2 版本说明')).toEqual(['交付 v1.2 版本说明']);
  });

  it('「做到了」的依据要在材料里找得到；读不出的附件列出来；缺项时给驳回草稿', async () => {
    const { llm, prompts } = fakeLlm({
      items: [
        { no: 1, verdict: 'met', evidence: '接口联调已全部通过' },
        { no: 2, verdict: 'met', evidence: '测试报告已上传' },
        { no: 3, verdict: 'missing', evidence: '没看到评审记录' },
      ],
      summary: '三条要求里有一条没做到。', rejectDraft: '请补充评审记录后再提交。',
    });
    const r = await checkSubmission({
      title: '联调', standard: '1. 完成接口联调；2. 输出测试报告；3. 通过评审', note: '接口联调已全部通过。', links: [],
      attachments: [{ name: '截图.png', text: null }, { name: '说明.docx', text: '联调记录' }], llm,
    });
    expect(firstLine(prompts[0]!)).toBe('【会议助手:progress-check】');
    expect(r.items.map((x) => x.verdict)).toEqual(['met', 'unclear', 'missing']);
    expect(r.items[0]!.evidence).toBe('接口联调已全部通过');
    expect(r.unreadable).toEqual(['截图.png']);
    expect(r.rejectDraft).toBe('请补充评审记录后再提交。');
    await expect(checkSubmission({ title: 't', standard: 's', note: '', links: [], attachments: [], llm: fakeLlm(null).llm })).rejects.toThrow('AI 暂时不可用');
  });
});

describe('风险排序', () => {
  const base: Omit<RiskInput, 'taskId' | 'title'> = {
    assigneeName: '赵磊', status: 'in_progress', percent: 50, due: '2026-12-30', startedAt: at(2026, 11, 10), lastProgressAt: NOW - 86_400_000, hasObjection: false,
  };
  const items: RiskInput[] = [
    { ...base, taskId: 'fine', title: '正常的任务' },
    { ...base, taskId: 'stale', title: '很久没更新', lastProgressAt: NOW - 10 * 86_400_000 },
    { ...base, taskId: 'late', title: '已逾期', due: '2026-11-11', percent: 30 },
    { ...base, taskId: 'wait', title: '没接收', status: 'to_accept', percent: 0, waitingSince: NOW - 3 * 86_400_000 },
  ];

  it('逾期 > 很久没更新 > 等接收；没风险的不列', () => {
    expect(scoreRisk(items[0]!, NOW)).toEqual({ score: 0, facts: [] });
    expect(scoreRisk(items[2]!, NOW).facts).toContain('已逾期 5 天');
    expect(scoreRisk(items[1]!, NOW).facts).toContain('10 天没更新进度');
    expect(scoreRisk(items[3]!, NOW).facts).toContain('3 天还没接收');
  });

  it('模型按任务 id 写判断和话术；没写到的用模板；模型不可用全用模板', async () => {
    const { llm, prompts } = fakeLlm({ items: { late: { reason: '已逾期 5 天，进度才 30%。', message: '赵磊你好，进展如何？需要帮忙吗？' }, nope: { reason: 'x', message: 'y' } } });
    const rows = await riskReport({ items, now: NOW, llm });
    expect(firstLine(prompts[0]!)).toBe('【会议助手:followup-risk】');
    expect(rows.map((r) => r.taskId)).toEqual(['late', 'stale', 'wait']);
    expect(rows[0]!.reason).toBe('已逾期 5 天，进度才 30%。');
    expect(rows[1]!.reason).toBe('');
    expect(rows[1]!.message).toContain('很久没更新');
    const off = await riskReport({ items, now: NOW, llm: fakeLlm(null).llm });
    expect(off.every((r) => r.reason === '' && r.message.includes('赵磊'))).toBe(true);
    expect(await riskReport({ items: [items[0]!], now: NOW, llm: fakeLlm().llm })).toEqual([]);
  });
});

describe('一句话建会议', () => {
  const people = [
    { id: 'a', name: '林晓' }, { id: 'b', name: '林晓峰' }, { id: 'c', name: '赵磊' },
    { id: 'd', name: '王芳' }, { id: 'e', name: '王芳' }, { id: 'f', name: 'Alice Chen' },
  ];
  it('认人：全名 → 唯一开头 / 包含 → 称谓按姓；同名和对不上的分别列', () => {
    const r = matchPeople(['林晓', '赵总', '小赵', '王芳', '张三', '我', '晓峰', 'alice chen'], people, 'me');
    expect(r.ids).toEqual(['a', 'c', 'me', 'b', 'f']);
    expect(r.ambiguous).toEqual(['王芳']);
    expect(r.unmatched).toEqual(['张三']);
  });

  it('认项目：完全一致 / 去掉「项目」/ 唯一包含', () => {
    const projects = [{ id: 'p1', name: '东区产线改造' }, { id: 'p2', name: 'A2 样机' }, { id: 'p3', name: '东区仓库' }];
    expect(matchProjects(['东区产线', 'A2样机项目', '西区', '东区'], projects)).toEqual({ ids: ['p1', 'p2'], unmatched: ['西区', '东区'] });
  });

  it('相对日期按本地时间换算', () => {
    const t = (s: string) => parseTimePhrase(s, NOW)?.time ?? null;
    expect(t('明天下午三点')).toBe(at(2026, 11, 17, 15));
    expect(t('下周一上午10点')).toBe(at(2026, 11, 23, 10));
    expect(t('周三 14:30')).toBe(at(2026, 11, 18, 14, 30));
    expect(t('这周五')).toBe(at(2026, 11, 20, 9));
    expect(t('12月1日下午')).toBe(at(2026, 12, 1, 14));
    expect(t('下午3点半')).toBe(at(2026, 11, 16, 15, 30));
    expect(t('大后天晚上8点')).toBe(at(2026, 11, 19, 20));
    expect(t('20号')).toBe(at(2026, 11, 20, 9));
    expect(t('2026-11-20 9:00')).toBe(at(2026, 11, 20, 9));
    expect(t('tomorrow 3pm')).toBe(at(2026, 11, 17, 15));
    expect(t('next monday')).toBe(at(2026, 11, 23, 9));
    // 只说几点：今天还没到就今天，过了就明天；「三点」没说上午下午按下午
    expect(parseTimePhrase('三点', NOW)).toMatchObject({ time: at(2026, 11, 16, 15), dayGiven: false, assumedPm: true });
    expect(t('9点')).toBe(at(2026, 11, 17, 9));
    expect(t('1月5日')).toBe(at(2027, 1, 5, 9));
    expect(t('2月30日')).toBeNull();
    expect(t('1999年1月1日')).toBeNull();
    expect(t('随便什么时候')).toBeNull();
  });

  it('模型只抽原话，时间 / 人 / 项目由代码对；对不上的写进提示', async () => {
    const projects = [{ id: 'p1', name: '东区产线改造' }];
    const { llm, prompts } = fakeLlm({ title: '东区产线周会', time: '明天下午三点', host: '', people: ['赵总', '张三', '我'], projects: ['东区产线', '西区'] });
    const d = await draftMeeting({ text: '明天下午三点和赵总、张三开东区产线周会', now: NOW, meId: 'a', people, projects, llm });
    expect(firstLine(prompts[0]!)).toBe('【会议助手:meeting-draft】');
    expect(d).toMatchObject({ title: '东区产线周会', time: at(2026, 11, 17, 15), hostId: 'a', attendeeIds: ['c'], projectIds: ['p1'] });
    expect(d.hints.some((h) => h.includes('张三'))).toBe(true);
    expect(d.hints.some((h) => h.includes('西区'))).toBe(true);
  });

  it('模型不可用：按原话里出现的全名、项目名和时间填', async () => {
    const d = await draftMeeting({
      text: '明天下午3点和赵磊开东区产线改造周会', now: NOW, meId: 'a', people, projects: [{ id: 'p1', name: '东区产线改造' }], llm: fakeLlm(null).llm,
    });
    expect(d).toMatchObject({ time: at(2026, 11, 17, 15), hostId: 'a', attendeeIds: ['c'], projectIds: ['p1'] });
    expect(d.title).toBe('明天下午3点和赵磊开东区产线改造周会');
    expect(d.hints[0]).toContain('AI 暂时不可用');
    const noTime = await draftMeeting({ text: '和赵磊碰一下', now: NOW, meId: 'a', people, projects: [], llm: fakeLlm(null).llm });
    expect(noTime.time).toBeNull();
    expect(noTime.hints.join()).toContain('没说清楚开会时间');
  });
});

describe('一句话建会议：会议助手只认完全一致的名字（2.13.0 审查第二轮）', () => {
  const people = [{ id: 'me', name: '林晓' }, { id: 'liuyang', name: '刘洋' }, { id: 'zl', name: '赵磊' }];
  it('模型说主持人 / 参会人「刘洋洋」→ 不对成刘洋：主持人按自己、参会人留空，提示是不是刘洋', async () => {
    const llm = fakeLlm({ title: '扩产讨论', time: '明天下午3点', host: '刘洋洋', people: ['刘洋洋'], projects: [] }).llm;
    const d = await draftMeeting({ text: '明天下午3点开个会讨论扩产，刘洋洋主持，叫上刘洋洋', now: NOW, meId: 'me', people, projects: [], llm, exactNames: true });
    expect([d.hostId, d.attendeeIds]).toEqual(['me', []]);
    expect(d.hints.join('|')).toContain('是「刘洋」吗');
  });
  it('完全一致 / 去掉称谓后一致的照样对上；模型不可用时按名字边界认', async () => {
    const llm = fakeLlm({ title: '扩产讨论', time: '明天下午3点', host: '赵磊经理', people: ['刘洋', '我'], projects: [] }).llm;
    const d = await draftMeeting({ text: 'x', now: NOW, meId: 'me', people, projects: [], llm, exactNames: true });
    expect([d.hostId, d.attendeeIds.sort()]).toEqual(['zl', ['liuyang', 'me']]);
    const off = await draftMeeting({ text: '明天下午3点和刘洋洋、赵磊开会', now: NOW, meId: 'me', people, projects: [], llm: fakeLlm(null).llm, exactNames: true });
    expect(off.attendeeIds).toEqual(['zl']);
    expect(off.hints.join('|')).toContain('是「刘洋」吗');
  });
  it('会议页的一句话建会议（不传 exactNames）照旧', async () => {
    const llm = fakeLlm({ title: '扩产讨论', time: '明天下午3点', host: '', people: ['赵总'], projects: [] }).llm;
    const d = await draftMeeting({ text: 'x', now: NOW, meId: 'me', people, projects: [], llm });
    expect(d.attendeeIds).toEqual(['zl']);
  });
});

describe('看板问答：数字核对', () => {
  const counts = (o: Partial<MmBoardCounts>): MmBoardCounts => ({
    total: 0, toAccept: 0, notStarted: 0, inProgress: 0, pendingApproval: 0, done: 0, overdue: 0, completionRate: 0, avgPercent: 0, ...o,
  });
  const task = (id: string, o: Partial<MmTaskView>): MmTaskView => ({
    id, title: id, status: 'in_progress', percent: 40, due: '2026-11-20', overdue: false, overdueDays: 0, deptName: '研发部', assigneeName: '赵磊',
    ...o,
  } as MmTaskView);
  const board: MmBoard = {
    generatedAt: NOW, scope: { all: true, deptIds: [], deptNames: [] }, projectId: '',
    overview: counts({ total: 7, inProgress: 4, overdue: 2, done: 1, completionRate: 14, avgPercent: 46 }),
    depts: [{ deptId: 'd_rd', name: '研发部', level: 0, leaderNames: ['赵磊'], own: counts({ total: 7, overdue: 2 }), rollup: counts({ total: 7, overdue: 2 }), deptIds: ['d_rd'] }],
    tasks: [task('t_a', { title: '接口联调' }), task('t_b', { title: '样机试产', overdue: true, overdueDays: 3, percent: 20, due: '2026-11-13' })],
    pendingApprovalIds: [], projects: [],
  };
  const facts = boardFacts(board);

  it('事实里逾期的任务排前面，编号对得回 id', () => {
    expect(facts.taskRefs.get('T1')).toBe('t_b');
    expect(facts.deptRefs.get('D1')).toBe('d_rd');
    expect(facts.text).toContain('overdue 2');
  });

  it('第一次有对不上的数字 → 带着那些数字再问一次', async () => {
    const { llm, prompts } = fakeLlm(
      { answer: '共有 9 项逾期。', tasks: ['T1'], depts: [] },
      { answer: '有 2 项逾期，其中样机试产逾期 3 天。', tasks: ['T1', 'T9'], depts: ['D1'] },
    );
    const r = await answerBoard({ question: '现在逾期多少？', facts, llm });
    expect(prompts).toHaveLength(2);
    expect(firstLine(prompts[1]!)).toBe('【会议助手:board-ask】');
    expect(prompts[1]).toContain('IMPORTANT');
    expect(prompts[1]).toContain('9');
    expect(r).toEqual({ answer: '有 2 项逾期，其中样机试产逾期 3 天。', taskIds: ['t_b'], deptIds: ['d_rd'] });
  });

  it('再问还对不上：删掉那几句并注明', async () => {
    const { llm } = fakeLlm(
      { answer: '研发部逾期 2 项。完成率大概 35%。', tasks: [], depts: ['D1'] },
      { answer: '研发部逾期 2 项。完成率大概 35%。', tasks: [], depts: ['D1'] },
    );
    const r = await answerBoard({ question: '研发部怎么样？', facts, llm });
    expect(r.answer).toBe('研发部逾期 2 项。（部分数字无法核对，已省略）');
    await expect(answerBoard({ question: 'x', facts, llm: fakeLlm(null).llm })).rejects.toThrow('AI 暂时不可用');
  });
});
