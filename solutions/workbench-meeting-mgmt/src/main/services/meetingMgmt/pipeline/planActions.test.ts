/**
 * 会议智能管理 2.14.0：任务清单最后一列「行动计划」（2.15.0 改名「执行建议」）+ 会议助手能改任务清单里的内容。
 *
 * 用户 2026-12-17（截图）：在方案页对会议助手说「销售部的任务都下发给张晶晶」「再增加一列行动建议」，两句都回「这个我做不了」——
 * 「会议助手可以操作执行清单里的内容，并且默认在任务清单的最后一列增加行动计划。」
 */
import { describe, expect, it } from 'vitest';
import type { MmMeeting, MmOrg, MmPlanItem, MmProject } from '../../../../shared/meetingMgmt/types';
import { buildDemoOrg } from '../demo';
import * as R from '../rules';
import { heuristicTool, routeAssist, saysContentEdit, saysPlanEdit } from './assistChat';
import { bulkAssignOps, diffPlanItems, generatePlan, normActions, revisePlan } from './plan';
import type { MmAssistTool } from '../../../../shared/meetingMgmt/types';

const today = '2026-11-16';
const org = (): MmOrg => {
  const o: MmOrg = { ...buildDemoOrg(), source: 'demo' };
  o.depts.push({ id: 'd_sales', name: '销售部', leaderIds: ['zhangjj'] });
  o.people.push({ id: 'zhangjj', name: '张晶晶', deptId: 'd_sales' }, { id: 'wangpeng', name: '王鹏', deptId: 'd_sales' });
  return o;
};
const items = (): MmPlanItem[] => [
  { id: 'pi1', deptId: 'd_sales', title: '整理重点客户名单', standard: '名单表', due: '2026-12-01' },
  { id: 'pi2', deptId: 'd_prod', title: '产能测算报告', standard: '测算报告', due: '2026-12-05', actions: '1. 收集订单预测\n2. 测算产能' },
  { id: 'pi3', deptId: 'd_sales', title: '拜访三家经销商', standard: '拜访纪要', due: '2026-12-10', assigneeId: 'wangpeng' },
];
const project: MmProject = { id: 'pj', name: '扩产', desc: '', ownerId: 'linxiao', memberIds: ['linxiao'], status: 'active', createdAt: 0, createdBy: 'linxiao', weeklyReports: [] };
function meeting(decisions: string[]): MmMeeting {
  return {
    id: 'm1', projectId: 'pj', title: '销售周会', time: 0, source: 'offline', hostId: 'linxiao', attendeeIds: ['linxiao'], createdBy: 'linxiao', createdAt: 0,
    status: 'finalized', files: [], speakers: [], segments: [], topics: [], summaryLines: [], confirmations: [], taskIds: [],
    decisions: decisions.map((text, k) => ({ id: `dc_${k + 1}`, text, segmentIds: [] })),
  };
}
const NO_LLM = async (): Promise<string> => { throw new Error('不该问模型'); };

describe('normActions：一行一步、统一编号', () => {
  it('数组 / 带各种编号的多行都认，统一成「1. 」；最多 8 步；太短的去掉', () => {
    expect(normActions(['联系客户', '  确认需求 ', 'x'], new Set())).toBe('1. 联系客户\n2. 确认需求');
    expect(normActions('一、联系客户\n(2) 确认需求\n- 出方案\n• 复盘', new Set())).toBe('1. 联系客户\n2. 确认需求\n3. 出方案\n4. 复盘');
    expect(normActions(Array.from({ length: 12 }, (_, k) => `第${'一二三四五六七八九十'[k % 10]}步做事`), new Set()).split('\n')).toHaveLength(8);
    expect(normActions('', new Set())).toBe('');
    expect(normActions(42, new Set())).toBe('');
  });
  it('一步里有材料里没有的数字：这一步去掉（不编数字）', () => {
    const allowed = new Set(['3']);
    expect(normActions(['拜访 3 家经销商', '签下 20 个订单', '整理拜访纪要'], allowed)).toBe('1. 拜访 3 家经销商\n2. 整理拜访纪要');
  });
});

describe('生成方案：默认写好执行建议', () => {
  it('模型给的 actions 进每一项；编的数字那一步去掉；没给的不硬塞', async () => {
    const llm = async () => JSON.stringify({
      summary: '共 2 项任务。',
      items: [
        { decision: 1, dept: 'd_sales', title: '拜访经销商', standard: '拜访纪要', due: '2026-12-10', actions: ['列出 3 家经销商名单', '逐家约时间拜访', '拜访后 50 字内写纪要'] },
        { decision: 2, dept: 'd_prod', title: '产能测算', standard: '测算报告', due: '2026-12-05' },
      ],
    });
    const plan = await generatePlan({ meeting: meeting(['销售部拜访 3 家经销商', '生产部做产能测算']), project, org: org(), today, llm });
    expect(plan.items[0]!.actions).toBe('1. 列出 3 家经销商名单\n2. 逐家约时间拜访');
    expect(plan.items[1]!.actions).toBeUndefined();
  });
  it('提示词要求写 actions（执行建议）', async () => {
    let prompt = '';
    await generatePlan({ meeting: meeting(['销售部拜访经销商']), project, org: org(), today, llm: async (p) => { prompt = p; return null; } });
    expect(prompt).toContain('"actions": [<step>, ...]');
    expect(prompt).toContain('execution suggestion (执行建议)');
  });
});

describe('对话改方案：执行建议能写、能改、能清', () => {
  const run = (ops: unknown[], instruction = '照着改') => revisePlan({ items: items(), summary: 's', instruction, org: org(), today, llm: async () => JSON.stringify({ ops }) });
  it('update 补上 / 改写 / 清掉；add 带上；改动说明里写明', async () => {
    const r = await run([
      { op: 'update', no: 1, actions: ['整理客户名单', '按成交额排序'] },
      { op: 'update', no: 2, actions: '' },
      { op: 'add', dept: '销售部', title: '准备报价单', due: '2026-12-08', actions: ['收集价格', '出报价单'] },
    ]);
    expect(r.ok).toBe(true);
    expect(r.items[0]!.actions).toBe('1. 整理客户名单\n2. 按成交额排序');
    expect(r.items[1]!.actions).toBeUndefined();
    expect(r.items[3]).toMatchObject({ title: '准备报价单', actions: '1. 收集价格\n2. 出报价单' });
    expect(r.changes.join('\n')).toContain('补上了执行建议');
    expect(r.changes.join('\n')).toContain('清掉了执行建议');
    expect(diffPlanItems(items(), items().map((x) => (x.id === 'pi2' ? { ...x, actions: '1. 新步骤' } : x)), org())).toEqual([expect.stringContaining('执行建议改了')]);
  });
  it('写不出可用步骤（全是编的数字）：不改，说明原因', async () => {
    const r = await run([{ op: 'update', no: 1, actions: ['签下 99 个订单'] }]);
    expect(r.items[0]!.actions).toBeUndefined();
    expect(r.skipped.join('\n')).toContain('执行建议没写出可用的内容');
  });
  it('模型看得到现有的执行建议，提示词说明「执行建议 / 行动建议 / 行动计划」那一列是 actions、别的新列不加', async () => {
    let prompt = '';
    await revisePlan({ items: items(), summary: 's', instruction: '再增加一列行动建议', org: org(), today, llm: async (p) => { prompt = p; return JSON.stringify({ ops: [] }); } });
    expect(prompt).toContain('1. 收集订单预测 / 2. 测算产能');
    expect(prompt).toContain('执行建议 / 行动建议 / 行动计划');
    expect(prompt).toContain('Asked for any other new column: make no operations');
    expect(prompt).toContain('applies to EVERY item in that group');
  });
});

describe('整组改「下发给」：代码按部门 / 全部逐项改，不问模型', () => {
  it('「销售部的任务都下发给张晶晶」：销售部两项都改成张晶晶，别的部门不动', async () => {
    const r = await revisePlan({ items: items(), summary: 's', instruction: '销售部的任务都下发给张晶晶', org: org(), today, llm: NO_LLM });
    expect(r.ok).toBe(true);
    expect(r.items.map((x) => [x.id, x.assigneeId])).toEqual([['pi1', 'zhangjj'], ['pi2', undefined], ['pi3', 'zhangjj']]);
    expect(r.changes).toEqual([expect.stringContaining('下发给 部门默认 → 张晶晶'), expect.stringContaining('下发给 王鹏 → 张晶晶')]);
  });
  it('各种说法：所有任务 / 统一由…负责 / 两个部门', () => {
    const o = org();
    expect(bulkAssignOps('所有任务都下发给张晶晶', items(), o)?.map((x) => x.no)).toEqual([1, 2, 3]);
    expect(bulkAssignOps('把销售部的任务统一由张晶晶负责', items(), o)?.map((x) => x.no)).toEqual([1, 3]);
    expect(bulkAssignOps('销售部和生产部的任务都交给张晶晶。', items(), o)?.map((x) => x.no)).toEqual([1, 2, 3]);
    expect(bulkAssignOps('生产部都派给张晶晶', items(), o)).toEqual([{ op: 'update', no: 2, assignee: '张晶晶' }]);
  });
  it('认不准的交给模型：部门名不在通讯录、没有这个部门的任务、不是「都」、「默认」', () => {
    const o = org();
    expect(bulkAssignOps('市场部的任务都下发给张晶晶', items(), o)).toBeNull();
    expect(bulkAssignOps('质量部的任务都下发给张晶晶', items(), o)).toBeNull();
    expect(bulkAssignOps('第1项下发给张晶晶', items(), o)).toBeNull();
    expect(bulkAssignOps('销售部的任务都交给部门默认', items(), o)).toBeNull();
    expect(bulkAssignOps('销售部最近的任务都下发给张晶晶', items(), o)).toBeNull();
  });
  it('通讯录里没有这个人：一项不改，说明原因（不问模型）', async () => {
    const r = await revisePlan({ items: items(), summary: 's', instruction: '销售部的任务都下发给张三丰', org: org(), today, llm: NO_LLM });
    expect(r.items.map((x) => x.assigneeId)).toEqual([undefined, undefined, 'wangpeng']);
    expect(r.skipped.join('\n')).toContain('通讯录里找不到「张三丰」');
  });
});

describe('路由：方案能改时，说的是任务清单里的内容就改方案', () => {
  const tools: MmAssistTool[] = ['ask_meeting', 'ask_overall', 'revise_plan', 'dispatch_plan', 'page_action', 'create_task', 'assign_task', 'nudge'];
  const PLAN_EDITS = [
    '销售部的任务都下发给张晶晶', '再增加一列行动建议', '把销售部的任务都交给张晶晶', '所有任务都下发给张晶晶', '给每项任务补上行动计划', '再增加一列执行建议', '给每项任务补上执行建议',
    '第2项的行动计划改成先摸底再出方案', '把研发部的完成时间都推迟一周', '销售部的任务由张晶晶负责', 'Add an action plan column',
  ];
  const NOT_EDITS = [
    '确认方案并下发', '下发吧', '把方案下发出去', '指定刘延泽为任务负责人', '催一下销售部确认方案', '销售部的任务下发给谁了？',
    '行动计划是怎么生成的？', '生成任务的AI分析建议', '会上说了什么', '张晶晶负责哪些任务', '把需求评审推迟到下周',
    // 「改一下发给」里有「下发给」三个字；明说新建的是建单独的任务
    '新建任务：把纪要改一下发给大家', '把纪要改一下发给销售部的人',
  ];
  it('用户截图两句 + 同类说法：模型说「做不了」也改方案（不问模型）', async () => {
    for (const m of PLAN_EDITS) {
      expect(saysPlanEdit(m), m).toBe(true);
      const r = await routeAssist({ message: m, history: '', context: '', tools, llm: NO_LLM });
      expect(r.tool, m).toBe('revise_plan');
      expect(heuristicTool(m, tools), m).toBe('revise_plan');
    }
  });
  it('不是改清单内容的不动：确认下发、指定负责人、催办、提问、分析建议、按名字办已有的任务', () => {
    for (const m of NOT_EDITS) expect(saysPlanEdit(m), m).toBe(false);
    expect(heuristicTool('确认方案并下发', tools)).toBe('dispatch_plan');
    expect(heuristicTool('催一下销售部确认方案', tools)).toBe('nudge');
    // 2.15.0：「AI分析建议」删掉了，不再有 plan_support
    expect(heuristicTool('生成任务的AI分析建议', tools)).not.toBe('revise_plan');
  });
  it('方案不能改（没有 revise_plan）时不抢：照原来的路走', async () => {
    const noPlan: MmAssistTool[] = ['ask_meeting', 'ask_overall', 'assign_task'];
    expect(heuristicTool('把销售部的任务都交给张晶晶', noPlan)).toBe('assign_task');
    const r = await routeAssist({ message: '把销售部的任务都交给张晶晶', history: '', context: '', tools: noPlan, llm: async () => JSON.stringify({ tool: 'assign_task', args: {} }) });
    expect(r.tool).toBe('assign_task');
  });
  it('「下发给某人」不再被页面上「确认方案并下发」的按钮抢走', async () => {
    const r = await routeAssist({
      message: '销售部的任务都下发给张晶晶', history: '', context: '', tools, llm: NO_LLM,
      pageOps: [{ ref: 'B1', label: '确认方案并下发', say: ['确认方案并下发', '下发方案', '下发'] }],
    });
    expect(r.tool).toBe('revise_plan');
  });
});

describe('保存与下发：执行建议跟着走', () => {
  it('保存时留下（去首尾空白、超长截断）；确认下发后任务上带着', () => {
    const o = org();
    const saved = R.sanitizePlanItems([
      { id: 'pi1', deptId: 'd_sales', title: '整理名单', standard: '', due: '2026-12-01', actions: '  1. 整理\n2. 排序  ' },
      { id: 'pi2', deptId: 'd_prod', title: '测算', standard: '', due: '2026-12-05', actions: '   ' },
      { id: 'pi3', deptId: 'd_prod', title: '长的', standard: '', due: '2026-12-05', actions: 'x'.repeat(R.MM_ACTIONS_MAX_CHARS + 50) },
    ], o, () => 'nid');
    expect(saved[0]!.actions).toBe('1. 整理\n2. 排序');
    expect(saved[1]!.actions).toBeUndefined();
    expect(saved[2]!.actions).toHaveLength(R.MM_ACTIONS_MAX_CHARS);

    const m = meeting(['x']);
    m.taskDecision = 'generate';
    R.attachPlan(m, { generatedAt: 0, summary: 's', items: saved.slice(0, 2) });
    R.setPlanOwner(m, 'linxiao', 'linxiao');
    let n = 0;
    const tasks = R.confirmPlan(m, 'linxiao', [project], o, Date.now(), () => `t${++n}`);
    expect(tasks.map((t) => t.actions)).toEqual(['1. 整理\n2. 排序', undefined]);
  });
});

describe('审查修正（会议助手改方案）', () => {
  const tools: MmAssistTool[] = ['ask_meeting', 'ask_overall', 'revise_plan', 'dispatch_plan', 'page_action', 'create_task', 'assign_task', 'nudge'];
  it('改内容的话里带着流程词（上传 / 重新处理 / 终审）也是改内容，不是流程里的那一步', () => {
    expect(saysContentEdit('第3项改为上传测试报告', tools)).toBe(true);
    expect(saysContentEdit('新增一项：重新处理样品数据', tools)).toBe(true);
    expect(saysContentEdit("把发言里的'终审'改成'中审'", ['ask_meeting', 'revise_transcript'])).toBe(true);
    // 现在改不了发言：不算（照流程说）
    expect(saysContentEdit("把发言里的'终审'改成'中审'", ['ask_meeting'])).toBe(false);
    for (const m of ['生成任务', '确认方案并下发', '重新上传', '审核通过']) expect(saysContentEdit(m, tools), m).toBe(false);
  });
  it('看 / 解释清单里的内容不是改：「解释一下第2项的执行建议」「列出所有任务的截止时间」「说一下第2项的完成时间」', async () => {
    for (const m of ['解释一下第2项的执行建议', '列出所有任务的截止时间', '说一下第2项的完成时间']) {
      expect(saysPlanEdit(m), m).toBe(false);
      expect((await routeAssist({ message: m, history: '', context: '', tools, llm: NO_LLM })).tool, m).not.toBe('revise_plan');
    }
  });
  it('「确认方案并下发给各部门」「确认方案，下发给大家」是确认下发，不是改「下发给」', async () => {
    for (const m of ['确认方案并下发给各部门', '确认方案，下发给大家']) {
      expect(saysPlanEdit(m), m).toBe(false);
      expect((await routeAssist({ message: m, history: '', context: '', tools, llm: NO_LLM })).tool, m).toBe('dispatch_plan');
    }
  });
  it('整组下发给重名的人：不按各项部门拆给两个人，先问是哪一位', async () => {
    const o = org();
    o.people.push({ id: 'zhangjj2', name: '张晶晶', deptId: 'd_prod' });
    const r = await revisePlan({ items: items(), summary: 's', instruction: '所有任务都下发给张晶晶', org: o, today, llm: NO_LLM });
    expect(r.items.map((x) => x.assigneeId)).toEqual([undefined, undefined, 'wangpeng']);
    expect(r.ask).toContain('销售部');
    expect(r.ask).toContain('生产部');
  });
  it('「这些 / 上面的任务都…」不当成所有任务（交给模型）；「全部任务」照旧', () => {
    const o = org();
    expect(bulkAssignOps('这些任务都下发给张晶晶', items(), o)).toBeNull();
    expect(bulkAssignOps('上面的任务都交给张晶晶', items(), o)).toBeNull();
    expect(bulkAssignOps('全部任务都交给张晶晶', items(), o)?.map((x) => x.no)).toEqual([1, 2, 3]);
  });
  it('执行建议给模型看全文；整份太长时截断了的那格不让模型改（改了会丢掉没看到的步骤）', async () => {
    const long = Array.from({ length: 8 }, (_, k) => `${k + 1}. 第${k + 1}步${'很长的说明'.repeat(8)}`).join('\n');
    let prompt = '';
    await revisePlan({ items: [{ ...items()[0]!, actions: long }], summary: 's', instruction: '第1项执行建议第2步改短', org: org(), today, llm: async (p) => { prompt = p; return JSON.stringify({ ops: [] }); } });
    expect(prompt).toContain('8. 第8步');
    const many = Array.from({ length: 40 }, (_, k) => ({ ...items()[0]!, id: `p${k}`, actions: long }));
    const r = await revisePlan({ items: many, summary: 's', instruction: '第1项执行建议第2步改短', org: org(), today, llm: async () => JSON.stringify({ ops: [{ op: 'update', no: 1, actions: ['只剩一步'] }] }) });
    expect(r.items[0]!.actions).toBe(long);
    expect(r.skipped.join('\n')).toContain('执行建议太长');
  });
});
