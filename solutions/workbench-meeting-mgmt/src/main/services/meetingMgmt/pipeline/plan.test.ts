import { describe, expect, it } from 'vitest';
import type { MmMeeting, MmOrg, MmProject } from '../../../../shared/meetingMgmt/types';
import type { MmPlanItem } from '../../../../shared/meetingMgmt/types';
import { datesFromText, decisionMaterial, deptsMentioned, diffPlanItems, dueFromText, generatePlan, resolveDepts, revisePlan } from './plan';
import { calendarHint } from './prompts';

const org: MmOrg = {
  source: 'demo',
  depts: [
    { id: 'd-rd', name: '研发部', leaderIds: ['u2'] },
    { id: 'd-qa', name: '测试部', leaderIds: ['u3'] },
    { id: 'd-mk', name: '市场中心', leaderIds: ['u4'] },
    { id: 'd-pm', name: '项目管理部', leaderIds: ['u1'] },
  ],
  people: [
    { id: 'u1', name: '林晓', deptId: 'd-pm' },
    { id: 'u2', name: '王建国', deptId: 'd-rd' },
    { id: 'u3', name: '赵敏', deptId: 'd-qa' },
    { id: 'u4', name: '孙悦', deptId: 'd-mk' },
  ],
};
const project: MmProject = { id: 'p1', name: '二期', desc: '', ownerId: 'u1', memberIds: ['u1'], status: 'active', createdAt: 0, createdBy: 'u1', weeklyReports: [] };
function meeting(decisions: string[]): MmMeeting {
  return {
    id: 'm1', projectId: 'p1', title: '二期评审会', time: 0, source: 'offline', hostId: 'u1', attendeeIds: ['u1', 'u2'], createdBy: 'u1', createdAt: 0,
    status: 'finalized', files: [], speakers: [], segments: [], topics: [], summaryLines: [], confirmations: [], taskIds: [],
    decisions: decisions.map((text, k) => ({ id: `dc_${k + 1}`, text, segmentIds: [] })),
  };
}
const today = '2026-11-16';

describe('generatePlan：模型可用', () => {
  it('部门必须是组织里有的；多部门的拆开；日期不合法的改成默认', async () => {
    const llm = async () => JSON.stringify({
      summary: '本次共 3 项任务，11 月 30 日上线。',
      items: [
        { decision: 1, dept: 'd-rd', title: '完成发布', standard: '生产环境发布成功', due: '2026-11-30' },
        { decision: 2, dept: ['测试部', '市场'], title: '回归测试与宣传准备', standard: '测试报告 / 宣传物料', due: 'next week' },
        { decision: 2, dept: '财务部', title: '不存在的部门', standard: 'x', due: '2026-11-20' },
        { decision: 1, dept: 'd-rd', title: '', standard: '', due: '' },
      ],
    });
    const plan = await generatePlan({ meeting: meeting(['11 月 30 日上线，研发部负责发布', '测试部完成回归测试，市场中心准备宣传，尽快']), project, org, today, llm });
    expect(plan.items.map(x => [x.deptId, x.title, x.due])).toEqual([
      ['d-rd', '完成发布', '2026-11-30'],
      ['d-qa', '回归测试与宣传准备', '2026-11-23'],
      ['d-mk', '回归测试与宣传准备', '2026-11-23'],
    ]);
    expect(plan.items.map(x => x.id)).toEqual(['pi_1', 'pi_2', 'pi_3']);
    expect(plan.items[0]!.decisionId).toBe('dc_1');
    expect(plan.summary).toBe('本次共 3 项任务，11 月 30 日上线。');
  });

  it('决议里写明了期限：模型给的完成时间比它晚的按决议改回来；比它早的（前置步骤）不动；决议里是中文数字也认', async () => {
    const llm = async () => JSON.stringify({
      summary: '',
      items: [
        { decision: 1, dept: 'd-rd', title: '完成发布', standard: '发布成功', due: '2026-12-20' },   // 决议写的是 11 月 30 日
        { decision: 1, dept: 'd-qa', title: '发布前回归', standard: '报告', due: '2026-11-25' },      // 前置步骤，比期限早：不动
        { decision: 2, dept: 'd-mk', title: '物料到位', standard: '到货', due: '2027-01-10' },        // 决议：十二月十五号
        { decision: 3, dept: 'd-rd', title: '没有期限的事', standard: 'x', due: '2026-12-01' },       // 决议没写日期：信模型
        { decision: 4, dept: 'd-qa', title: '第二阶段测试', standard: 'x', due: '2026-11-30' },       // 决议有两个日期，没超过最晚的：不动
      ],
    });
    const plan = await generatePlan({ meeting: meeting(['11 月 30 日上线，研发部负责发布', '市场中心负责十二月十五号前物料到位', '研发部跟进一下', '11 月 28 日前完成一阶段测试，11 月 30 日完成二阶段']), project, org, today, llm });
    expect(plan.items.map(x => [x.title, x.due])).toEqual([
      ['完成发布', '2026-11-30'], ['发布前回归', '2026-11-25'], ['物料到位', '2026-12-15'], ['没有期限的事', '2026-12-01'], ['第二阶段测试', '2026-11-30'],
    ]);
  });

  it('执行事项、完成标准里材料没有的数字同执行建议一样去掉：标题没了这项不要，标准没了用默认的', async () => {
    const llm = async () => JSON.stringify({
      summary: '',
      items: [
        { decision: 1, dept: 'd-rd', title: '11 月 30 日上线发布', standard: '11 月 30 日前发布成功。完成 3 轮压测。', due: '2026-11-30' },
        { decision: 1, dept: 'd-rd', title: '采购 500 台服务器', standard: '到货', due: '2026-11-30' },
        { decision: 1, dept: 'd-qa', title: '回归测试', standard: '覆盖率 95%', due: '2026-11-28' },
      ],
    });
    const plan = await generatePlan({ meeting: meeting(['11 月 30 日上线，研发部负责发布，测试部配合回归']), project, org, today, llm });
    expect(plan.items.map(x => [x.title, x.standard])).toEqual([
      ['11 月 30 日上线发布', '11 月 30 日前发布成功。'],
      ['回归测试', '完成「回归测试」，在系统内更新进度并提交完成说明'],
    ]);
  });

  it('概述里出现材料没有的数字的句子删掉', async () => {
    const llm = async () => JSON.stringify({ summary: '共 1 项任务。预算 80 万。', items: [{ decision: 1, dept: 'd-rd', title: '发布', standard: '上线', due: '2026-11-25' }] });
    const plan = await generatePlan({ meeting: meeting(['研发部发布']), project, org, today, llm });
    expect(plan.summary).toBe('共 1 项任务。');
  });
});

describe('generatePlan：兜底', () => {
  it('模型不可用：按决议里点到的部门 / 人拆项，没点到给主持人所在部门；完成时间默认 7~14 天', async () => {
    const plan = await generatePlan({
      meeting: meeting(['研发部和测试部在 12 月 5 日前完成联调', '王建国负责整理接口文档', '大家尽快把周报交上来']),
      project, org, today, llm: async () => null,
    });
    expect(plan.items.map(x => [x.deptId, x.due])).toEqual([
      ['d-rd', '2026-12-05'],
      ['d-qa', '2026-12-05'],
      ['d-rd', '2026-11-30'],
      ['d-pm', '2026-11-23'],
    ]);
    expect(plan.items.every(x => x.standard.length > 0)).toBe(true);
    expect(plan.summary).toContain('3');
    expect(plan.summary).toContain('4');
  });

  it('没有决议：从纪要原文规则抽；还没有就给空方案和说明', async () => {
    const m = meeting([]);
    m.segments = [{ id: 'seg_1', start: 0, end: 5, speakerLabel: 'S1', text: '决定由市场中心负责下周发布会。' }];
    const plan = await generatePlan({ meeting: m, project, org, today, llm: async () => 'not json' });
    expect(plan.items).toHaveLength(1);
    expect(plan.items[0]!.deptId).toBe('d-mk');
    const empty = await generatePlan({ meeting: meeting([]), project, org, today, llm: async () => null });
    expect(empty.items).toEqual([]);
    expect(empty.summary).toMatch(/没有识别出决议/);
  });
});

describe('部门与日期解析', () => {
  it('resolveDepts / deptsMentioned', () => {
    expect(resolveDepts('研发部、测试部', org.depts)).toEqual(['d-rd', 'd-qa']);
    expect(resolveDepts('市场', org.depts)).toEqual(['d-mk']);
    expect(resolveDepts('财务部', org.depts)).toEqual([]);
    // 含「及 / 和 / /」的复合部门名先做整串精确匹配，不误拆成别的部门
    const combo = [...org.depts, { id: 'd-hra', name: '人事及行政部', leaderIds: [] }, { id: 'd-adm', name: '行政部', leaderIds: [] }];
    expect(resolveDepts('人事及行政部', combo)).toEqual(['d-hra']);
    expect(deptsMentioned('请测试部配合研发部', org)).toEqual(['d-qa', 'd-rd']);
    expect(deptsMentioned('赵敏跟进', org)).toEqual(['d-qa']);
    // 给了出处：出处（发言原文 + 发言人）里没有的人名不用来派活（模型整理决议时编进去的名字）
    expect(deptsMentioned('赵敏跟进', org, '林晓 这个下周再跟进一下')).toEqual([]);
    expect(deptsMentioned('赵敏跟进', org, '赵敏 我来跟进')).toEqual(['d-qa']);
  });
  it('dueFromText', () => {
    expect(dueFromText('11月30日前完成', today)).toBe('2026-11-30');
    expect(dueFromText('2027年1月5日', today)).toBe('2027-01-05');
    expect(dueFromText('1月5日前', today)).toBe('2027-01-05');
    // 历史引用完整日期不遮蔽后面的截止月日；非闰年「2月29日」滚到下个闰年
    expect(dueFromText('按2026年10月15日评审结论，12月10日前完成', '2026-11-29')).toBe('2026-12-10');
    expect(dueFromText('仅2026年10月15日评审', '2026-11-29')).toBeNull();
    expect(dueFromText('2月29日前交付', '2027-06-01')).toBe('2028-02-29');
    expect(dueFromText('没有日期', today)).toBeNull();
    // 转写出来的决议常是中文数字
    expect(dueFromText('采购部负责在十二月十五号前到货', today)).toBe('2026-12-15');
    expect(dueFromText('二〇二七年一月五日前验收', today)).toBe('2027-01-05');
    expect(dueFromText('十一月三十日上线', today)).toBe('2026-11-30');
    expect(dueFromText('三月份再说，十三月四十号不是日期', today)).toBeNull();
    // 文字里的全部日期（按出现顺序）
    expect(datesFromText('11 月 28 日前完成回归测试，11 月 30 日上线', today)).toEqual(['2026-11-28', '2026-11-30']);
    expect(datesFromText('十二月十号评审，2026年12月20日前交付', today)).toEqual(['2026-12-10', '2026-12-20']);
    expect(dueFromText('十二月十号评审，2026年12月20日前交付', today)).toBe('2026-12-20');
  });
});

describe('revisePlan：对话改任务（模型只给操作，代码核对后应用）', () => {
  const items: MmPlanItem[] = [
    { id: 'pi_1', deptId: 'd-rd', title: '发布二期', standard: '上线', due: '2026-11-25', decisionId: 'dc_1' },
    { id: 'pi_2', deptId: 'd-qa', title: '回归测试', standard: '用例全过', due: '2026-11-28', assigneeId: 'u3' },
    { id: 'pi_3', deptId: 'd-mk', title: '出宣传稿', standard: '定稿', due: '2026-11-30' },
  ];
  const run = (reply: unknown, over: Partial<Parameters<typeof revisePlan>[0]> = {}) => {
    let prompt = '';
    const llm = async (pr: string) => { prompt = pr; return typeof reply === 'string' || reply === null ? (reply as string | null) : JSON.stringify(reply); };
    return revisePlan({ items, summary: '二期分三项推进', instruction: '照着改', org, today, llm, ...over }).then((r) => ({ r, prompt }));
  };
  const shape = (r: { items: MmPlanItem[] }) => r.items.map((x) => [x.id.startsWith('new-') ? 'new' : x.id, x.deptId, x.due, x.assigneeId ?? '']);

  it('2.6.3 开始日期：update / add 能改开始日期（\'\' = 下发当天），晚于完成时间的不改并说明；改动里写「开始日期 A → B」', async () => {
    const { r, prompt } = await run({
      reply: '已改',
      ops: [
        { op: 'update', no: 1, start: '2026-11-20' },
        { op: 'update', no: 2, start: '2026-12-01' },
        { op: 'add', dept: '市场中心', title: '投放', standard: '', start: '2026-11-25', due: '2026-12-02', assignee: '' },
      ],
    }, { items: [{ ...items[0]! }, { ...items[1]! }, { ...items[2]!, start: '2026-11-18' }] });
    expect(prompt).toContain('"start"');
    expect(prompt).toContain('3. | 市场中心 | 出宣传稿 | 定稿 | 2026-11-18 | 2026-11-30');
    expect(r.items[0]!.start).toBe('2026-11-20');
    expect(r.items[1]!.start).toBeUndefined();
    expect(r.items[2]!.start).toBe('2026-11-18');
    expect(r.items[3]!.start).toBe('2026-11-25');
    expect(r.changes[0]).toBe('第 1 项「发布二期」：开始日期 下发当天 → 2026-11-20');
    expect(r.skipped).toEqual(['第 2 项：开始日期 2026-12-01 晚于完成时间 2026-11-28，没改']);
    // 清掉
    const c = await run({ reply: '已改', ops: [{ op: 'update', no: 1, start: '' }] }, { items: [{ ...items[2]!, start: '2026-11-18' }] });
    expect(c.r.items[0]!.start).toBeUndefined();
    expect(c.r.changes).toEqual(['第 1 项「出宣传稿」：开始日期 2026-11-18 → 下发当天']);
  });

  it('2.6.3 拆细：会议材料（决议 + 发言）进提示词；跟在第 N 项后面加的继承决议来源和所属项目', async () => {
    const material = decisionMaterial({
      decisions: [{ id: 'dc_1', text: '二期 11 月底上线', segmentIds: ['s1', 's2'] }],
      segments: [{ id: 's1', text: '先做灰度  发布' }, { id: 's2', text: '再全量' }] as any,
    });
    expect(material).toBe('1. 二期 11 月底上线\n   said: 先做灰度 发布 / 再全量');
    const { r, prompt } = await run({
      reply: '拆好了',
      ops: [
        { op: 'update', no: 1, title: '二期灰度发布', standard: '灰度 10% 用户无故障' },
        { op: 'add', dept: '研发部', title: '二期全量发布', standard: '全量上线', due: '2026-11-25', after: 1 },
      ],
    }, { items: [{ ...items[0]!, projectId: 'pj_1' }, items[1]!], material, decisionNo: { dc_1: 1 } });
    expect(prompt).toContain('Meeting material (decisions and what was said behind them):\n1. 二期 11 月底上线');
    expect(prompt).toContain('8a. Splitting');
    expect(prompt).toContain('1. | 研发部 | 发布二期 | 上线 | "" | 2026-11-25 | "" | "" | 1');
    expect(r.items.map((x) => x.title)).toEqual(['二期灰度发布', '二期全量发布', '回归测试']);
    expect(r.items[1]).toMatchObject({ decisionId: 'dc_1', projectId: 'pj_1', deptId: 'd-rd' });
    // 材料有总长上限，超了的决议整条不放
    const long = decisionMaterial({ decisions: [{ id: 'a', text: 'x'.repeat(50), segmentIds: [] }, { id: 'b', text: 'y'.repeat(50), segmentIds: [] }], segments: [] }, 60);
    expect(long).toBe(`1. ${'x'.repeat(50)}`);
  });

  it('改 / 加：只动操作里点到的项和字段，其余原样；新加的按 after 插在指定项后面；决议来源跟着原项', async () => {
    const { r, prompt } = await run({
      reply: '已改好',
      ops: [
        { op: 'update', no: 2, due: '2026-12-05', assignee: '林晓' },
        { op: 'add', dept: '市场中心', title: '拍宣传片', standard: '', due: '2026-12-10', assignee: '', after: 2 },
      ],
    });
    // 提示词：带日历（今天星期几、下周每天的日期）和当前清单
    expect(prompt).toContain('Today: 2026-11-16 (Mon 周一)');
    expect(prompt).toContain('Next week 下周: Mon 周一 2026-11-23');
    expect(prompt).toContain('2. | 测试部 | 回归测试 | 用例全过 | "" | 2026-11-28 | 赵敏 | "" | -');
    expect(prompt).not.toContain('Department default assignee');
    expect(r.ok).toBe(true);
    expect(shape(r)).toEqual([['pi_1', 'd-rd', '2026-11-25', ''], ['pi_2', 'd-qa', '2026-12-05', 'u1'], ['new', 'd-mk', '2026-12-10', ''], ['pi_3', 'd-mk', '2026-11-30', '']]);
    expect(r.items[0]).toEqual(items[0]);
    expect(r.items[3]).toEqual(items[2]);
    expect(r.changes).toEqual([
      '第 2 项「回归测试」：完成时间 2026-11-28 → 2026-12-05；下发给 赵敏 → 林晓',
      '新加第 3 项「拍宣传片」（市场中心，2026-12-10 完成）',
    ]);
    expect(r.skipped).toEqual([]);
  });

  it('删：序号按改之前的说；后面的项位置变了的补一句现在排第几', async () => {
    const { r } = await run({ ops: [{ op: 'delete', no: 1 }, { op: 'update', no: 3, due: '2026-12-02' }] });
    expect(shape(r)).toEqual([['pi_2', 'd-qa', '2026-11-28', 'u3'], ['pi_3', 'd-mk', '2026-12-02', '']]);
    expect(r.changes).toEqual(['第 3 项「出宣传稿」：完成时间 2026-11-30 → 2026-12-02（现在排第 2）', '删掉了第 1 项「发布二期」']);
  });

  it('挪：调顺序算改动，内容不变', async () => {
    const { r } = await run({ ops: [{ op: 'move', no: 3, to: 1 }] });
    expect(r.items.map((x) => x.id)).toEqual(['pi_3', 'pi_1', 'pi_2']);
    expect(r.items[0]).toEqual(items[2]);
    expect(r.changes).toEqual(['第 3 项「出宣传稿」挪到了第 1 位']);
  });

  it('模型漏写别的项不等于删：只给一步操作，其余两项都在；旧协议那种整份 items 不认', async () => {
    expect((await run({ ops: [{ op: 'update', no: 2, title: '回归测试（含性能）' }] })).r.items).toHaveLength(3);
    const legacy = (await run({ items: [{ no: 2, due: '2026-12-05' }] })).r;
    expect(legacy).toMatchObject({ ok: false, items, reply: expect.stringContaining('没看懂') });
  });

  it('编的部门 / 人、不是日期、已经过去的日期、对不上号的序号：不照办并说明；能办的照办', async () => {
    const { r } = await run({
      ops: [
        { op: 'update', no: 2, dept: '火星部', due: '下周', assignee: '张三' },
        { op: 'update', no: 3, due: '2026-11-01' },
        { op: 'update', no: 9, due: '2026-12-01' },
        { op: 'add', dept: '火星部', title: '新活', due: '2026-11-30' },
        { op: 'add', dept: '研发部', title: '补文档', due: '' },
        { op: 'rename', no: 1 },
      ],
    });
    expect(r.ok).toBe(true);
    expect(r.items.slice(0, 3)).toEqual(items);
    expect(r.items[3]).toMatchObject({ deptId: 'd-rd', title: '补文档', due: '2026-11-30' }); // 没给日期：默认 14 天
    expect(r.skipped).toEqual([
      '第 2 项：通讯录里没有「火星部」这个部门，保留原部门',
      '第 2 项：「下周」不是日期，完成时间没改',
      '第 2 项：通讯录里找不到「张三」，下发给没改',
      '第 3 项：2026-11-01 已经过去了，完成时间没改',
      '清单里没有第 9 项，这一步没做',
      '新加的「新活」：通讯录里没有「火星部」这个部门，没加',
      '新加的「补文档」：没有给出可用的完成时间，先填了 2026-11-30，请核对',
      '有一步操作没看懂，跳过了',
    ]);
    expect(r.changes).toEqual(['新加第 4 项「补文档」（研发部，2026-11-30 完成）']);
  });

  it('重名：写了「名字@部门」按部门认；没写按任务所在部门认；还认不出就不改并列出是哪几个部门的', async () => {
    const dup = { ...org, people: [...org.people, { id: 'u9', name: '赵敏', deptId: 'd-mk' }] } as typeof org;
    const a = (await run({ ops: [{ op: 'update', no: 1, assignee: '赵敏@市场中心' }] }, { org: dup })).r;
    expect(a.items[0]!.assigneeId).toBe('u9');
    expect(a.changes).toEqual(['第 1 项「发布二期」：下发给 部门默认 → 赵敏（市场中心）']);
    const b = (await run({ ops: [{ op: 'update', no: 3, assignee: '赵敏' }] }, { org: dup })).r;
    expect(b.items[2]!.assigneeId).toBe('u9'); // 第 3 项是市场中心的
    const c = (await run({ ops: [{ op: 'update', no: 1, assignee: '赵敏' }] }, { org: dup })).r;
    expect(c.items[0]!.assigneeId).toBeUndefined();
    expect(c.skipped).toEqual(['第 1 项：通讯录里有 2 位「赵敏」（测试部、市场中心），下发给没改，请说明是哪个部门的']);
  });

  it('换责任部门又没说交给谁：原来点名的人不跟过去；说了「默认」清空点名', async () => {
    const a = (await run({ ops: [{ op: 'update', no: 2, dept: '研发部' }] })).r;
    expect(a.items[1]).toMatchObject({ deptId: 'd-rd' });
    expect(a.items[1]!.assigneeId).toBeUndefined();
    expect(a.changes).toEqual(['第 2 项「回归测试」：责任部门 测试部 → 研发部；下发给 赵敏 → 部门默认']);
    const b = (await run({ ops: [{ op: 'update', no: 2, assignee: '' }] })).r;
    expect(b.items[1]!.assigneeId).toBeUndefined();
  });

  it('追问：没有操作、带问题；没改动时那句话由代码定调，模型说「已改好」不照搬', async () => {
    const q = (await run({ ops: [], ask: '是第 1 项还是第 2 项？', reply: '请确认' })).r;
    expect(q).toMatchObject({ ok: true, ask: '是第 1 项还是第 2 项？', changes: [], items });
    const same = (await run({ ops: [{ op: 'update', no: 2, assignee: '赵敏' }], reply: '已改好' })).r;
    expect(same).toMatchObject({ ok: true, changes: [], reply: '没有改动：任务清单里已经是这样了' });
    const lie = (await run({ ops: [], reply: '已将第 3 项移到最前' })).r;
    expect(lie.reply).toBe('没有改动。已将第 3 项移到最前');
  });

  it('模型不可用 / 看不懂 / 改完一项不剩 / 没说要改什么：不改，原样返回并说明', async () => {
    expect((await run(null)).r).toMatchObject({ ok: false, items, reply: expect.stringContaining('没有连上大模型') });
    expect((await run('随便聊聊')).r).toMatchObject({ ok: false, reply: expect.stringContaining('没看懂') });
    expect((await run({ ops: [{ op: 'delete', no: 1 }, { op: 'delete', no: 2 }, { op: 'delete', no: 3 }] })).r).toMatchObject({ ok: false, items, reply: expect.stringContaining('一项任务都不剩') });
    expect((await run({ ops: [] }, { instruction: '  ' })).r).toMatchObject({ ok: false, reply: '请先说一下要怎么改' });
  });

  it('概述改了要标出来；概述里冒出材料没有的数字整句删掉', async () => {
    const { r } = await run({ ops: [], summary: '二期分三项推进。预算 80 万。' });
    expect(r.ok).toBe(true);
    expect(r.summary).not.toContain('80');
    expect(r.items).toEqual(items);
    expect(r.changes).toEqual(['方案概述改了']);
  });

  it('给了部门默认下发人：写进提示词（回答「这项谁负责」用），没给的部门写 (none)；结果带改动行的 id', async () => {
    const { r, prompt } = await run({ ops: [{ op: 'move', no: 3, to: 1 }, { op: 'update', no: 2, due: '2026-12-01' }] }, { defaults: { 'd-rd': '林晓' } });
    expect(prompt).toContain('Department default assignee');
    expect(prompt).toContain('研发部: 林晓');
    expect(prompt).toContain('市场中心: (none)');
    expect(r.changedIds.sort()).toEqual(['pi_2', 'pi_3']);
  });

  it('diffPlanItems：没改动返回空', () => {
    expect(diffPlanItems(items, items.map((x) => ({ ...x })), org)).toEqual([]);
  });
});

describe('calendarHint：给模型查的日历', () => {
  it('周六：本周从周一算，下周三是 12-09；月底跨年', () => {
    const c = calendarHint('2026-12-05');
    expect(c).toContain('Today: 2026-12-05 (Sat 周六)');
    expect(c).toContain('This week 本周: Mon 周一 2026-11-30');
    expect(c).toMatch(/Next week 下周: Mon 周一 2026-12-07, Tue 周二 2026-12-08, Wed 周三 2026-12-09/);
    expect(c).toContain('Week after next 下下周: Mon 周一 2026-12-14');
    expect(c).toContain('本月底: 2026-12-31; last day of next month 下月底: 2027-01-31');
  });
  it('周日算本周最后一天；闰年 2 月', () => {
    expect(calendarHint('2028-02-06')).toContain('This week 本周: Mon 周一 2028-01-31');
    expect(calendarHint('2028-02-06')).toContain('本月底: 2028-02-29');
  });
});
