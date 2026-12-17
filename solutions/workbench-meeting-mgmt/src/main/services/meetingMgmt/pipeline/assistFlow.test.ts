/**
 * 会议助手懂流程、能点页面按钮（2.14.0）的纯函数。
 * 用户 2026-12-17：「助手里生成任务不给生，但是点击页面上的按钮却能生成任务，这俩表现要一致」「加上操作页面的能力，我还需要你理解流程」。
 */
import { describe, expect, it } from 'vitest';
import { asksFlow, flowNotNowText, flowReplyText, flowStep, flowStepHeld, flowStepSaid, pageOpSaid, pageOpsFrom, type FlowFacts } from './assistFlow';
import { routeAssist } from './assistChat';
import type { MmAssistTool } from '../../../../shared/meetingMgmt/types';

const facts = (status: string, o: Partial<FlowFacts> = {}): FlowFacts => ({
  status, isHost: false, hostName: '张晶晶', ownerNames: [], isPlanOwner: false, confirmDone: 2, confirmTotal: 4, myConfirmPending: false, ...o,
});

describe('一句话说的是流程里的哪一步', () => {
  it.each([
    ['生成任务', 'decide'], ['帮我生成任务', 'decide'], ['不需要生成任务', 'decide'], ['无需生成任务，结束吧', 'decide'], ['generate tasks', 'decide'],
    ['指定刘延泽为任务负责人', 'owner'], ['让刘延泽当负责人', 'owner'], ['make Liu the task owner', 'owner'],
    ['确认方案并下发', 'plan_confirm'], ['审核通过', 'review'], ['把纪要定稿', 'review'], ['确认我的发言', 'confirm'],
    ['指认发言人', 'speakers'], ['重新处理一下', 'process'], ['重新上传', 'upload'],
  ])('「%s」→ %s', (msg, step) => {
    expect(flowStepSaid(msg)).toBe(step);
  });
  it('「生成任务的AI分析建议」是方案里的分析建议，不是「决定是否生成任务」', () => {
    expect(flowStepSaid('生成任务的AI分析建议')).toBeNull();
    expect(flowStepSaid('会上定了哪些事')).toBeNull();
  });
});

describe('问流程', () => {
  it.each(['现在到哪一步了？', '这场会在等谁', '我现在该做什么', '接下来该干什么', "what's next"])('「%s」是问流程', (q) => {
    expect(asksFlow(q)).toBe(true);
  });
  it.each(['会上定了哪些事？', '谁负责什么、什么时候完成？', '下一步计划是谁负责'])('「%s」不是问流程（问会议原话）', (q) => {
    expect(asksFlow(q)).toBe(false);
  });
  it('按状态说在哪一步、等谁；是自己就说「你」', () => {
    expect(flowReplyText(facts('pending_owner'))).toBe('这场会议现在在「指定任务负责人」这一步：执行方案已经生成，等主持人张晶晶指定任务负责人。');
    expect(flowReplyText(facts('pending_owner', { isHost: true }), ['「指定任务负责人」'])).toBe('这场会议现在在「指定任务负责人」这一步：执行方案已经生成，等你指定任务负责人。你现在可以：「指定任务负责人」。');
    expect(flowReplyText(facts('plan_confirm', { ownerNames: ['刘延泽', '梁'] }))).toContain('等任务负责人刘延泽、梁确认方案并下发');
    expect(flowReplyText(facts('pending_confirm', { myConfirmPending: true }))).toContain('（2/4），你的还没确认');
    expect(flowStep('failed')).toBe('process');
  });
});

describe('说的那一步现在做不了：说清楚（不拿会议原话去答）', () => {
  it('用户截图：方案已经生成，再说「生成任务」→ 这一步已经过了，现在等指定任务负责人', () => {
    const t = flowNotNowText('decide', facts('pending_owner'));
    expect(t).toContain('「决定是否生成任务」这一步已经过了');
    expect(t).toContain('等主持人张晶晶指定任务负责人');
  });
  it('纪要还没定稿就说「指定负责人」→ 还没到', () => {
    expect(flowNotNowText('owner', facts('pending_review'))).toMatch(/^还没到「指定任务负责人」这一步。这场会议现在在「主持人终审」/);
  });
  it('不是主持人说「生成任务」→ 不是由你来做', () => {
    expect(flowNotNowText('decide', facts('finalized'))).toMatch(/^「决定是否生成任务」这一步不是由你来做。/);
  });
  it('轮到自己、只是没打开那个环节 → 打开那个环节再说一遍', () => {
    expect(flowNotNowText('owner', facts('pending_owner', { isHost: true }), { mine: true })).toMatch(/^「指定任务负责人」现在就该你做：打开这场会议的「方案」环节再说一遍/);
  });
  it('选了「无需生成任务」结束的会议：后面几步都没有了', () => {
    expect(flowNotNowText('owner', facts('ended'))).toMatch(/^这场会议选了「无需生成任务」，没有「指定任务负责人」这一步了/);
  });
});

describe('页面上的按钮', () => {
  const ops = [
    { ref: 'B1', label: '生成任务', say: ['生成任务', '拆任务'] },
    { ref: 'B2', label: '无需生成任务', say: ['无需生成任务', '不需要生成任务', '不用生成任务', '不生成任务'] },
  ];
  it('最长的说法优先：「不需要生成任务」不会认成「生成任务」', () => {
    expect(pageOpSaid('生成任务', ops)?.ref).toBe('B1');
    expect(pageOpSaid('帮我把任务拆一下，拆任务', ops)?.ref).toBe('B1');
    expect(pageOpSaid('不需要生成任务', ops)?.ref).toBe('B2');
    expect(pageOpSaid('这场不用生成任务了', ops)?.ref).toBe('B2');
    expect(pageOpSaid('会上定了哪些事', ops)).toBeNull();
  });
  it('叫先别点的不点（「先别生成任务」「暂时别生成任务」「生成任务之前先等等」），流程上认得出是「先不做」', () => {
    for (const m of ['先别生成任务', '暂时别生成任务', '生成任务之前先等等']) {
      expect(pageOpSaid(m, ops), m).toBeNull();
      expect(flowStepHeld(m), m).toBe(true);
    }
    expect(pageOpSaid('生成任务', ops)?.ref).toBe('B1');
    expect(flowStepHeld('生成任务')).toBe(false);
    expect(flowStepHeld('不需要生成任务')).toBe(false);
  });
  it('界面带来的按钮先清洗：没 id / 没名字的丢掉、同 id 只留一个、最多 12 个', () => {
    const r = pageOpsFrom([
      { id: 'a', label: '生成任务', desc: 'x', say: ['生成任务', 'x'], people: 'yes' },
      { id: 'a', label: '重复' }, { label: '没 id' }, { id: 'b' }, null, 'x',
      ...Array.from({ length: 20 }, (_, k) => ({ id: `k${k}`, label: `按钮${k}` })),
    ]);
    expect(r[0]).toEqual({ id: 'a', label: '生成任务', button: '生成任务', desc: 'x', say: ['生成任务'], people: false });
    expect(r.filter((x) => x.id === 'a')).toHaveLength(1);
    expect(r.length).toBeLessThanOrEqual(12);
    expect(pageOpsFrom('nope')).toEqual([]);
  });
});

describe('路由：说的是页面上的按钮就点它（不问模型）', () => {
  const tools: MmAssistTool[] = ['ask_overall', 'ask_meeting', 'page_action', 'create_task'];
  const pageOps = [
    { ref: 'B1', label: '生成任务', say: ['生成任务'] },
    { ref: 'B2', label: '无需生成任务', say: ['无需生成任务', '不需要生成任务'] },
  ];
  const llm = async (): Promise<string> => { throw new Error('不该问模型'); };
  it('「生成任务」→ 点 B1', async () => {
    expect(await routeAssist({ message: '生成任务', history: '', context: '', tools, llm, pageOps })).toEqual({ tool: 'page_action', args: { button: 'B1' }, viaModel: false });
  });
  it('「不需要生成任务」→ 点 B2', async () => {
    expect(await routeAssist({ message: '不需要生成任务', history: '', context: '', tools, llm, pageOps })).toEqual({ tool: 'page_action', args: { button: 'B2' }, viaModel: false });
  });
  it('问句照常答（「怎么生成任务？」不点按钮）', async () => {
    const r = await routeAssist({ message: '怎么生成任务？', history: '', context: '', tools, llm: async () => JSON.stringify({ tool: 'ask_meeting', args: {} }), pageOps });
    expect(r.tool).toBe('ask_meeting');
  });
  it('页面上没有这个按钮时不点', async () => {
    const r = await routeAssist({ message: '生成任务', history: '', context: '', tools: ['ask_overall', 'ask_meeting'], llm: async () => JSON.stringify({ tool: 'ask_meeting', args: {} }), pageOps });
    expect(r.tool).not.toBe('page_action');
  });
});
