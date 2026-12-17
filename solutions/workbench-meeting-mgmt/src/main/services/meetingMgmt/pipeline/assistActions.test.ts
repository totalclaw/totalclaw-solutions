/**
 * 会议助手办事的纯函数（2.13.0）：是不是要办事、关键词兜底挑哪一件、做不了的原因、原话拆成任务字段。
 */
import { describe, expect, it } from 'vitest';
import {
  changeTarget, cleanTitle, dayOf, distinctiveOverlap, heuristicActionTool, isQuestion, isWriteRequest, matchDept, matchPerson, membersSaid, movedToDay,
  namedInMessage, objectPhrase, peopleSaid, peopleSaidDetail, phraseFits, pickByName, projectNameFallback, quotedNames, reasonOf, saysCancelTask, saysComplete,
  shiftedDue, splitNames, stripDatePhrases, taskDates, taskSpansFallback, unsupportedReason,
} from './assistActions';
import { heuristicTool, objectionDecision, progressDecision, routeAssist } from './assistChat';
import type { MmAssistTool } from '../../../../shared/meetingMgmt/types';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime(); // 周一
const PEOPLE = [
  { id: 'XiaoLiu', name: '刘延泽', wecomUserId: 'XiaoLiu' },
  { id: 'liuyang', name: '刘洋', wecomUserId: 'liuyang' },
  { id: 'zhaolei', name: '赵磊' },
  { id: 'zhouting', name: '周婷' },
];
const ALL: MmAssistTool[] = [
  'ask_overall', 'create_task', 'create_meeting', 'create_project', 'assign_task', 'accept_task', 'update_progress', 'set_task_start',
  'request_change', 'delete_meeting', 'retry_meeting', 'edit_project_members', 'close_project', 'generate_report',
];

describe('是不是要办事', () => {
  it('命令句、客气的请求算；提问、要看东西的不算', () => {
    expect(isWriteRequest('创建一个新任务给刘延泽去吃饭')).toBe(true);
    // 带问号 / 「能不能」：拿不准，按问题答（2.13.0 审查）
    expect(isWriteRequest('能不能帮我建个任务给刘洋？')).toBe(false);
    expect(isWriteRequest('帮我接收这个任务')).toBe(true);
    expect(isWriteRequest('明天下午3点开个会')).toBe(true);
    expect(isWriteRequest('哪些任务逾期了？')).toBe(false);
    expect(isWriteRequest('最近删除了哪些会议')).toBe(false);
    expect(isWriteRequest('告诉我怎么新建任务')).toBe(false);
    expect(isWriteRequest('我手上有几个任务')).toBe(false);
    expect(isWriteRequest('')).toBe(false);
  });
  // 2.13.0 审查：这些都是在问，不是要办事（原来被当成建任务 / 会议 / 项目，或回「做不了」）
  it.each([
    '新建任务的按钮在哪里', '请问怎么新建任务？', 'Can you tell me how to create a task?', '创建任务需要什么权限',
    'could you explain how to add a meeting?', '能不能告诉我怎么建项目', '可以新建会议吗？', '能不能帮我看看哪些任务要删除',
    '能不能帮我看看哪些任务的截止日期要调整', '最近删除了哪些会议', '帮我看下哪些任务完成了', '我手上的任务完成了多少',
    'show me tasks due this week', '刘洋上周说的延期是什么意思', '项目结项需要满足什么条件',
  ])('「%s」是在问', (msg) => {
    expect(isWriteRequest(msg)).toBe(false);
  });
  it('请 / 帮我 / 麻烦 后面直接跟动作才算要办事', () => {
    expect(isWriteRequest('请新建一个任务给赵磊整理报表')).toBe(true);
    expect(isWriteRequest('麻烦帮我把整理报表转给赵磊')).toBe(true);
    expect(isWriteRequest('请看看哪些任务要删除')).toBe(false);
    expect(isQuestion('请问怎么新建任务')).toBe(true);
    expect(isQuestion('新建任务给赵磊')).toBe(false);
  });
});

describe('关键词兜底：要办哪一件', () => {
  it('建任务 / 会议 / 项目', () => {
    expect(heuristicActionTool('创建一个新任务给刘延泽去吃饭', ALL)).toBe('create_task');
    expect(heuristicActionTool('给刘洋派个活：整理报表', ALL)).toBe('create_task');
    expect(heuristicActionTool('明天下午3点开个会讨论扩产', ALL)).toBe('create_meeting');
    expect(heuristicActionTool('新建项目「华南仓储升级」，成员有赵磊', ALL)).toBe('create_project');
    expect(heuristicActionTool('新建一个任务', ['ask_overall'])).toBeNull();
  });
  it('按名字办事', () => {
    expect(heuristicActionTool('把整理报表转给赵磊', ALL)).toBe('assign_task');
    expect(heuristicActionTool('接收整理报表', ALL)).toBe('accept_task');
    expect(heuristicActionTool('整理报表做完了', ALL)).toBe('update_progress');
    expect(heuristicActionTool('整理报表推迟一周', ALL)).toBe('request_change');
    expect(heuristicActionTool('删除产能测算讨论会', ALL)).toBe('delete_meeting');
    expect(heuristicActionTool('重新处理产能测算讨论会', ALL)).toBe('retry_meeting');
    expect(heuristicActionTool('把宋佳拉进华东扩产项目', ALL)).toBe('edit_project_members');
    expect(heuristicActionTool('华东扩产结项', ALL)).toBe('close_project');
    expect(heuristicActionTool('生成华东扩产的汇总报告', ALL)).toBe('generate_report');
    expect(heuristicActionTool('整理报表开始日期改成下周一', ALL)).toBe('set_task_start');
  });
  it('看板统计不往「更新进度」上套；没有能办的本事返回 null', () => {
    expect(heuristicActionTool('把看板完成率改成100%', ALL)).toBeNull();
    expect(heuristicActionTool('删除产能测算讨论会', ['ask_overall', 'create_task'])).toBeNull();
  });
  it('原来的兜底：要办事、但没有能办的本事 → 不落到问答', () => {
    expect(heuristicTool('创建一个新任务给刘延泽去吃饭', ['ask_overall'])).toBeNull();
    expect(heuristicTool('创建一个新任务给刘延泽去吃饭', ['ask_overall', 'create_task'])).toBe('create_task');
    expect(heuristicTool('哪些任务逾期了？', ['ask_overall', 'create_task'])).toBe('ask_overall');
  });
});

/** 2.13.0 审查：模型不可用时，不是毫不含糊的祈使句就和 2.12 分得一样（问题交给问答，不出卡） */
describe('关键词兜底：问题不变成办事', () => {
  const BOARD: MmAssistTool[] = ['ask_overall', ...ALL.filter((x) => x !== 'ask_overall')];
  it.each([
    '最近删除了哪些会议', '帮我看下哪些任务完成了', '我手上的任务完成了多少', 'show me tasks due this week',
    '刘洋上周说的延期是什么意思', '项目结项需要满足什么条件', '新建任务的按钮在哪里', '请问怎么新建任务？',
    'Can you tell me how to create a task?', '创建任务需要什么权限', 'could you explain how to add a meeting?', '能不能告诉我怎么建项目',
    '可以新建会议吗？', '能不能帮我看看哪些任务要删除', '能不能帮我看看哪些任务的截止日期要调整',
  ])('看板上「%s」→ 问全部', (msg) => {
    expect(heuristicTool(msg, BOARD)).toBe('ask_overall');
  });
  const PLAN: MmAssistTool[] = ['ask_meeting', 'ask_overall', 'revise_minutes', 'revise_plan', 'dispatch_plan', ...ALL.filter((x) => x !== 'ask_overall')];
  it.each([
    ['纪要里把延期改成推迟', 'revise_minutes'],
    ['把第二项交给研发部', 'revise_plan'],
    ['第二项改派给赵磊', 'revise_plan'],
    ['新增一项任务：整理测试报告，交给赵磊', 'revise_plan'],
    ['把第三项的截止日期推迟一周', 'revise_plan'],
    ['删掉第二项任务', 'revise_plan'],
  ])('方案页上「%s」→ %s', (msg, tool) => {
    expect(heuristicTool(msg, PLAN)).toBe(tool);
  });
});

describe('模型挑错时（2.13.0 审查）', () => {
  const PLAN: MmAssistTool[] = ['ask_meeting', 'ask_overall', 'revise_minutes', 'revise_plan', ...ALL.filter((x) => x !== 'ask_overall')];
  const model = (tool: string) => async (): Promise<string> => JSON.stringify({ tool, args: {} });
  const route = (message: string, tool: string, tools = PLAN) => routeAssist({ message, history: '', context: '', tools, llm: model(tool) }).then((r) => r.tool);
  it('方案页：方案里的某一项是改方案（模型挑了问答 / 指派 / 建任务都一样），不回「做不了」', async () => {
    expect(await route('删掉第二项任务', 'ask_overall')).toBe('revise_plan');
    expect(await route('把第二项交给研发部', 'assign_task')).toBe('revise_plan');
    expect(await route('新增一项任务：整理测试报告', 'create_task')).toBe('revise_plan');
  });
  it('明说了改纪要，模型挑了申请延期：改纪要；建任务照建', async () => {
    expect(await route('纪要里把延期改成推迟', 'request_change')).toBe('revise_minutes');
    expect(await route('新建任务：把纪要改一下发给大家', 'create_task')).toBe('create_task');
    expect(heuristicTool('新建任务：把纪要改一下发给大家', PLAN)).toBe('create_task');
  });
  it('「不要删除这个任务」不说「任务不能删除」', () => {
    expect(unsupportedReason('驳回，不要删除这个任务')?.code).toBe('sign_off');
    expect(unsupportedReason('把这个任务删掉')?.code).toBe('task_delete');
  });
});

describe('删除该任务：删的得是任务本身', () => {
  it.each([
    ['驳回，不要删除这个任务', false],
    ['维持原方案，不用作废', false],
    ['采纳异议，把原来的交付标准删掉', false],
    ['删除产能测算讨论会', false],
    ['别删这个任务', false],
    ['删除这个任务', true],
    ['采纳，任务本身作废', true],
    ['删除', true],
    ['作废吧', true],
  ] as const)('%s → %s', (msg, yes) => {
    expect(saysCancelTask(msg)).toBe(yes);
  });
  it('复核 / 裁决：否定的删除不当删除，模型说 cancel 也要原话这么说', () => {
    expect(objectionDecision('驳回，不要删除这个任务', 'review', {})).toBe('reject');
    expect(objectionDecision('维持原方案，不用作废', 'arbitration', {})).toBe('keep');
    expect(objectionDecision('采纳异议，把原来的交付标准删掉', 'review', { decision: 'cancel' })).toBe('adopt');
    expect(objectionDecision('采纳异议，把原来的交付标准删掉', 'review', {})).toBe('adopt');
    expect(objectionDecision('删除这个任务', 'review', {})).toBe('cancel');
    expect(objectionDecision('删除这个任务', 'dept_reply', {})).not.toBe('cancel');
  });
});

describe('做不了的说清楚', () => {
  it.each([
    ['把看板完成率改成100%', 'board'],
    ['改一下部门看板的统计', 'board'],
    ['删除数字化工厂项目', 'project_delete'],
    ['把这个任务删掉', 'task_delete'],
    ['把整理报表的截止日期改到下周五', 'task_due'],
    ['帮我上传会议录音', 'upload'],
    ['发邮件给客户', 'send'],
    ['把纪要终审通过', 'sign_off'],
  ])('%s → %s', (msg, code) => {
    expect(unsupportedReason(msg)?.code).toBe(code);
  });
  it('正在看那一项时签核不说「先打开」；认不出的返回 null', () => {
    expect(unsupportedReason('把纪要终审通过', { onObject: true })).toBeNull();
    expect(unsupportedReason('今天天气怎么样')).toBeNull();
  });
});

describe('原话 → 任务字段', () => {
  it('兜底拆：去掉命令词、人名、两头的截止日期', () => {
    expect(taskSpansFallback('创建一个新任务给刘延泽去吃饭', PEOPLE)).toMatchObject({ title: '吃饭', assignee: '刘延泽', due: '' });
    expect(taskSpansFallback('给刘洋派个任务：整理报表', PEOPLE)).toMatchObject({ title: '整理报表', assignee: '刘洋' });
    expect(taskSpansFallback('让刘延泽明天前把报表交上来', PEOPLE)).toMatchObject({ title: '把报表交上来', assignee: '刘延泽', due: '明天' });
    expect(taskSpansFallback('新建任务整理报表', PEOPLE)).toMatchObject({ title: '整理报表', assignee: '' });
  });
  it('任务名里的日期是内容，不去掉；只去两头的截止说法', () => {
    expect(taskSpansFallback('建个任务给赵磊整理今天的会议纪要', PEOPLE)).toMatchObject({ title: '整理今天的会议纪要', assignee: '赵磊', due: '' });
    expect(taskSpansFallback('新建任务：周五前整理本周报表', PEOPLE)).toMatchObject({ title: '整理本周报表', due: '周五' });
    expect(stripDatePhrases('整理今天的会议纪要')).toBe('整理今天的会议纪要');
    expect(stripDatePhrases('整理本周报表，周五前完成')).toBe('整理本周报表');
    expect(stripDatePhrases('周五前交')).toBe('');
  });
  it('说了几个人：都留着（不挑一个），任务名不吃掉', () => {
    const r = taskSpansFallback('给刘洋和赵磊建个任务整理今天的会议纪要', PEOPLE);
    expect(splitNames(r.assignee)).toEqual(['刘洋', '赵磊']);
    expect(r.title).toBe('整理今天的会议纪要');
    expect(splitNames('刘洋、赵磊')).toEqual(['刘洋', '赵磊']);
  });
  it('「刘洋洋」只包含了「刘洋」：不悄悄对成刘洋，任务名也不吃掉剩下的字', () => {
    const r = taskSpansFallback('给刘洋洋建个任务整理报表', PEOPLE);
    expect(r.assignee).toBe('刘洋洋');
    expect(r.title).toBe('整理报表');
    expect(matchPerson('刘洋洋', PEOPLE, 'me')).toEqual({ id: null, ambiguous: false, suggest: '刘洋' });
    expect(matchPerson('王明明', [...PEOPLE, { id: 'wm', name: '王明' }], 'me')).toEqual({ id: null, ambiguous: false, suggest: '王明' });
    // 通讯录里真有刘洋洋：对上他
    expect(matchPerson('刘洋洋', [...PEOPLE, { id: 'lyy', name: '刘洋洋' }], 'me').id).toBe('lyy');
  });
  it('人名：长名字优先（「刘洋」不吃掉「刘洋洋」）；企业微信账号也认；同名的标出来', () => {
    expect(peopleSaid('交给刘洋洋', [...PEOPLE, { id: 'lyy', name: '刘洋洋' }]).map((x) => x.id)).toEqual(['lyy']);
    expect(matchPerson('XIAOLIU', PEOPLE, 'me')).toEqual({ id: 'XiaoLiu', ambiguous: false });
    expect(matchPerson('小刘', PEOPLE, 'me')).toEqual({ id: null, ambiguous: true });
    expect(matchPerson('我', PEOPLE, 'me')).toEqual({ id: 'me', ambiguous: false });
    expect(matchPerson('王五', PEOPLE, 'me')).toEqual({ id: null, ambiguous: false });
  });
  it('截止日期：没说 → 一周后 + 提示；说了按说的；说的已经过了 → 一周后 + 提示', () => {
    const d = (message: string, due = '', start = ''): ReturnType<typeof taskDates> => taskDates({ due, start, message, now: NOW });
    expect(d('建个任务')).toMatchObject({ due: '2026-11-23', start: '' });
    expect(d('建个任务').hint).toContain('没说截止日期');
    expect(d('', '周五前')).toEqual({ due: '2026-11-20', start: '', hint: '' });
    expect(d('12月20日前交')).toEqual({ due: '2026-12-20', start: '', hint: '' });
    expect(d('', '昨天').hint).toContain('已经过了');
    expect(dayOf('下午三点', NOW)).toBe('');
  });
  it('任务内容里的日期、开始日期都不当截止日期', () => {
    const d = (message: string): ReturnType<typeof taskDates> => taskDates({ due: '', start: '', message, now: NOW });
    expect(d('建个任务给赵磊整理今天的会议纪要')).toMatchObject({ due: '2026-11-23', start: '' });
    expect(d('建个任务给赵磊整理今天的会议纪要').hint).toContain('没说截止日期');
    const a = d('从下周一开始做盘点，交给赵磊');
    expect(a).toMatchObject({ start: '2026-11-23', due: '2026-11-30' });
    expect(a.hint).toContain('当作开始日期');
    expect(a.hint).toContain('没说截止日期');
    expect(d('从12月1日开始，12月20日前完成')).toEqual({ start: '2026-12-01', due: '2026-12-20', hint: '' });
    expect(d('下周一开始做，周五前交')).toEqual({ start: '2026-11-23', due: '2026-11-27', hint: '' });
    expect(d('月底前整理报表')).toEqual({ start: '', due: '2026-11-30', hint: '' });
    expect(d('截止到12月20日')).toMatchObject({ due: '2026-12-20', hint: '' });
    expect(d('by Friday')).toMatchObject({ due: '2026-11-20', hint: '' });
  });
  it('月底 / 下月底 / 周末 / 年底', () => {
    expect(dayOf('月底', NOW)).toBe('2026-11-30');
    expect(dayOf('本月底', NOW)).toBe('2026-11-30');
    expect(dayOf('下月底', NOW)).toBe('2026-12-31');
    expect(dayOf('周末', NOW)).toBe('2026-11-22');
    expect(dayOf('年底', NOW)).toBe('2026-12-31');
  });
  it('点名的对象：只认原样出现的；「这个周会」不算点名正在看的那场；引号里的说法', () => {
    const list = [{ id: 'm1', n: 'A2 试产问题复盘会' }, { id: 'm2', n: '产能测算讨论会' }, { id: 'm3', n: '周会' }];
    expect(namedInMessage('删除产能测算讨论会', list, (x) => x.n, 'A2 试产问题复盘会').map((x) => x.id)).toEqual(['m2']);
    expect(namedInMessage('删除这个会议', list, (x) => x.n, 'A2 试产问题复盘会')).toEqual([]);
    expect(quotedNames('删除「季度复盘」')).toEqual(['季度复盘']);
  });
  it('推迟 / 提前 n 天、n 周', () => {
    expect(shiftedDue('推迟一周', '2026-12-10')).toBe('2026-12-17');
    expect(shiftedDue('延期 3 天', '2026-12-10')).toBe('2026-12-13');
    expect(shiftedDue('提前两天', '2026-12-10')).toBe('2026-12-08');
    expect(shiftedDue('改到周五', '2026-12-10')).toBe('');
  });
  it('部门、对象、原因、项目名、完成、变更针对什么', () => {
    const depts = [{ id: 'd_pur', name: '采购部' }, { id: 'd_rd', name: '研发部' }];
    expect(matchDept('采购', depts)).toBe('d_pur');
    expect(matchDept('销售', depts)).toBeNull();
    const list = [{ id: 'a', n: '整理报表' }, { id: 'b', n: '整理报表附件' }, { id: 'c', n: '吃饭' }];
    expect(pickByName('把整理报表附件转给赵磊', list, (x) => x.n).hit?.id).toBe('b');
    expect(pickByName('转给赵磊', list, (x) => x.n).hit).toBeNull();
    expect(reasonOf('推迟一周，因为供应商放假。')).toBe('供应商放假');
    expect(projectNameFallback('新建项目「华南仓储升级」')).toBe('华南仓储升级');
    expect(projectNameFallback('建一个华南仓储升级项目，成员有赵磊')).toBe('华南仓储升级');
    expect(projectNameFallback('新建项目，名字叫华南仓储升级')).toBe('华南仓储升级');
    expect(saysComplete('整理报表做完了')).toBe(true);
    expect(saysComplete('还没做完')).toBe(false);
    expect(changeTarget('推迟一周')).toBe('time');
    expect(changeTarget('验收标准要改')).toBe('requirement');
    expect(cleanTitle('整理 3 份报表', '整理报表', '整理报表')).not.toContain('3');
  });
});

// ─── 2.13.0 审查第二轮（独立审查对 956e4d0 证实的 10 个问题，原探针转成回归用例）────────────────

describe('2.13.0 审查第二轮：「新任务 / 新会议」是名词、是在问', () => {
  const askModel = (tool: string, args: Record<string, unknown> = {}) => async (): Promise<string> => JSON.stringify({ tool, args });
  it.each(['今天的新任务', '这周的新会议', '新项目的进展', 'any new tasks for me today'])('模型说问答：「%s」照模型的问，不改成建东西', async (msg) => {
    expect(isWriteRequest(msg)).toBe(false);
    const r = await routeAssist({ message: msg, history: '', context: '', tools: ALL, llm: askModel('ask_overall') });
    expect([msg, r.tool]).toEqual([msg, 'ask_overall']);
  });
  it.each(['今天的新任务', '这周的新会议', '已删除的会议', '已完成的任务', '新项目的进展'])('模型不可用：「%s」和 2.12.1 一样交给问答', (msg) => {
    expect([msg, heuristicTool(msg, ALL)]).toEqual([msg, 'ask_overall']);
    expect(heuristicActionTool(msg, ALL)).toBeNull();
  });
  it('明说了新建 / 创建 / 建个 / 加个 / 派个 / 开个 / create / add 的照样是建', () => {
    for (const m of ['新建一个任务给赵磊整理报表', '创建会议：明天下午三点评审', '建个项目叫华南仓储', '加个任务给周婷核对发票', '派个任务给刘洋整理报表', '开个会讨论扩产', 'create a task for Zhao Lei', 'add a meeting tomorrow 3pm']) {
      expect([m, isWriteRequest(m)]).toEqual([m, true]);
      expect([m, heuristicActionTool(m, ALL)?.startsWith('create_')]).toEqual([m, true]);
    }
  });
  it('动词当定语不算要办（「已删除的会议」）；定语外还有动作的照样是办事', () => {
    expect(isWriteRequest('已删除的会议')).toBe(false);
    expect(isWriteRequest('刘洋上传的文件')).toBe(false);
    expect(isWriteRequest('删除已完成的任务')).toBe(true);
    expect(isWriteRequest('把刘洋新建的任务转给赵磊')).toBe(true);
    expect(isWriteRequest('改纪要的标题')).toBe(true);
  });
});

describe('2.13.0 审查第二轮：问句词在任务内容里不算问', () => {
  const createModel = async (): Promise<string> => JSON.stringify({ tool: 'create_task', args: { title: 'x', assignee: '赵磊' } });
  it.each(['新建任务给赵磊：确认供应商是否能按期交货', '派个任务给刘洋：调研竞品怎么定价', '建个任务给赵磊，统计各部门报销了多少钱', '建个任务给赵磊统计各部门报销了多少钱', '让刘洋去问问客户为什么延期'])('「%s」是建任务（模型可用 / 不可用都是）', async (msg) => {
    expect(isQuestion(msg)).toBe(false);
    expect(isWriteRequest(msg)).toBe(true);
    expect((await routeAssist({ message: msg, history: '', context: '', tools: ALL, llm: createModel })).tool).toBe('create_task');
    expect(heuristicTool(msg, ALL)).toBe('create_task');
  });
  it('句子本身是问的照样是问：句末问号 / 吗 / 呢、「怎么 / 能不能 / 请问」开头、问句词在任务内容之前', () => {
    for (const m of ['新建任务给赵磊：确认供应商是否能按期交货？', '能不能新建任务给赵磊', '怎么新建任务给赵磊', '请问新建任务给赵磊：要填什么', '新建任务给谁比较好', '创建任务要填哪些字段', '可以新建会议吗',
      '创建任务给赵磊需要什么权限', '新建任务给赵磊：什么时候合适', '让刘洋去哪里开会']) {
      expect([m, isQuestion(m)]).toEqual([m, true]);
      expect([m, isWriteRequest(m)]).toEqual([m, false]);
    }
  });
});

describe('2.13.0 审查第二轮：任务内容里的日期不是截止 / 开始', () => {
  it.each([
    '建个任务给赵磊整理12月20日到期的合同', '建个任务给赵磊跟进明天交付的订单', '建个任务给赵磊统计今天完成的订单', '建个任务给赵磊整理12月20日前的合同',
  ])('「%s」→ 一周后 + 「没说截止日期」', (message) => {
    const d = taskDates({ due: '', start: '', message, now: NOW });
    expect([message, d.due, d.start]).toEqual([message, '2026-11-23', '']);
    expect(d.hint).toContain('没说截止日期');
    expect(taskSpansFallback(message, PEOPLE).due).toBe('');
  });
  it('「整理从12月1日起生效的新制度」：开始日期不从内容里取', () => {
    expect(taskDates({ due: '', start: '', message: '建个任务给赵磊整理从12月1日起生效的新制度', now: NOW }).start).toBe('');
    expect(taskSpansFallback('建个任务给赵磊整理从12月1日起生效的新制度', PEOPLE).start).toBe('');
  });
  it('真说了截止 / 开始的照样认（含「周五前提交新的方案」「从下周一开始」）', () => {
    expect(taskDates({ due: '', start: '', message: '建个任务给赵磊，周五前提交新的方案', now: NOW }).due).toBe('2026-11-20');
    expect(taskDates({ due: '', start: '', message: '整理12月20日到期的合同，周五前交', now: NOW }).due).toBe('2026-11-20');
    expect(taskDates({ due: '', start: '', message: '建个任务给赵磊，从下周一开始整理制度', now: NOW }).start).toBe('2026-11-23');
    expect(taskDates({ due: '', start: '', message: '建个任务给赵磊，12月20日前完成', now: NOW }).due).toBe('2026-12-20');
  });
  it('模型摘过了（scan=false）：模型说没有截止日就不再从整句里找', () => {
    const d = taskDates({ due: '', start: '', message: '建个任务给赵磊，周五前交', now: NOW, scan: false });
    expect(d.due).toBe('2026-11-23');
    expect(d.hint).toContain('没说截止日期');
    expect(taskDates({ due: '周五前', start: '', message: '建个任务给赵磊，周五前交', now: NOW, scan: false }).due).toBe('2026-11-20');
  });
});

describe('2.13.0 审查第二轮：申请变更「推迟到 X」先认 X', () => {
  it('「推迟到下周五，因为明天供应商放假」→ 下周五', () => {
    expect(movedToDay('核对来料检验记录推迟到下周五，因为明天供应商放假', NOW)).toBe('2026-11-27');
    expect(movedToDay('改到12月1日', NOW)).toBe('2026-12-01');
    expect(movedToDay('提前到周三吧', NOW)).toBe('2026-11-18');
    expect(movedToDay('延期到月底', NOW)).toBe('2026-11-30');
    expect(movedToDay('因为明天供应商放假，想推迟三天', NOW)).toBe('');
  });
});

describe('2.13.0 审查第二轮：人名只认完全一致的', () => {
  it('通讯录里只有「刘洋洋」、说的是「刘洋」：不对上，问是不是刘洋洋', () => {
    expect(matchPerson('刘洋', [{ id: 'lyy', name: '刘洋洋' }], 'me')).toEqual({ id: null, ambiguous: false, suggest: '刘洋洋' });
  });
  it('模型带着称谓（「刘洋洋老师」）：去掉称谓再完全比对，对不上不悄悄换成刘洋；「刘洋老师」「赵磊经理」对上', () => {
    expect(matchPerson('刘洋洋老师', PEOPLE, 'me')).toEqual({ id: null, ambiguous: false, suggest: '刘洋' });
    expect(matchPerson('刘洋老师', PEOPLE, 'me').id).toBe('liuyang');
    expect(matchPerson('赵磊经理', PEOPLE, 'me').id).toBe('zhaolei');
    // 只说了姓：不对上（一位像的给建议，几位像的标同名）
    expect(matchPerson('赵总', PEOPLE, 'me')).toEqual({ id: null, ambiguous: false, suggest: '赵磊' });
  });
  it('「给刘洋明建个任务」：名字后面不是边界，说的是「刘洋明」，不对上刘洋；「给刘洋明天建个任务」是刘洋', () => {
    const a = taskSpansFallback('给刘洋明建个任务整理报表', PEOPLE);
    expect(a.assignee).toBe('刘洋明');
    expect(a.title).toBe('整理报表');
    expect(matchPerson(a.assignee, PEOPLE, 'me')).toEqual({ id: null, ambiguous: false, suggest: '刘洋' });
    const b = taskSpansFallback('给刘洋明天建个任务整理报表', PEOPLE);
    expect(b.assignee).toBe('刘洋');
    expect(taskSpansFallback('派个任务给刘洋整理报表', PEOPLE).assignee).toBe('刘洋');
    expect(taskSpansFallback('让刘洋去拜访客户', PEOPLE).assignee).toBe('刘洋');
  });
  it('没有「给 / 让」：「新建任务：刘洋洋整理报表」原样留「刘洋洋」，不悄悄对成刘洋', () => {
    const r = taskSpansFallback('新建任务：刘洋洋整理报表', PEOPLE);
    expect(r.assignee).toBe('刘洋洋');
    expect(matchPerson(r.assignee, PEOPLE, 'me').id).toBeNull();
    expect(taskSpansFallback('新建任务：刘洋整理报表', PEOPLE).assignee).toBe('刘洋');
  });
  it('原话里的人：「刘洋洋」只包含了刘洋 → 不算说到刘洋，记成差一点的', () => {
    expect(peopleSaid('把刘洋洋拉进华东生产基地扩产', PEOPLE).map((x) => x.name)).not.toContain('刘洋');
    expect(peopleSaidDetail('把刘洋洋拉进华东生产基地扩产', PEOPLE).near).toEqual([{ said: '刘洋洋', suggest: '刘洋' }]);
    expect(peopleSaid('把刘洋拉进华东生产基地扩产', PEOPLE).map((x) => x.name)).toEqual(['刘洋']);
    expect(peopleSaid('刘洋明天和赵磊一起去', PEOPLE).map((x) => x.name).sort()).toEqual(['刘洋', '赵磊']);
  });
});

describe('2.13.0 审查第二轮：成员逐句判断加还是移出（模型不可用）', () => {
  const ORG = [...PEOPLE, { id: 'songjia', name: '宋佳' }, { id: 'gaofeng', name: '高峰' }];
  it('「把宋佳拉进华东生产基地扩产，把高峰移出」→ 加宋佳、移出高峰', () => {
    expect(membersSaid('把宋佳拉进华东生产基地扩产，把高峰移出', ORG, '华东生产基地扩产')).toEqual({ add: ['宋佳'], remove: ['高峰'] });
  });
  it('没说加还是移出的那句跟着后面说了的走；全句只有一个动作照旧', () => {
    expect(membersSaid('把宋佳、高峰移出', ORG)).toEqual({ add: [], remove: ['宋佳', '高峰'] });
    expect(membersSaid('把宋佳和高峰拉进项目', ORG)).toEqual({ add: ['宋佳', '高峰'], remove: [] });
    expect(membersSaid('把高峰移出，然后把宋佳加进来', ORG)).toEqual({ add: ['宋佳'], remove: ['高峰'] });
    expect(membersSaid('把刘洋洋拉进项目', ORG)).toEqual({ add: ['刘洋洋'], remove: [] });
  });
});

describe('2.13.0 审查第二轮：异议「删除这个任务里的…」删的是内容', () => {
  it('模型说采纳、原话删的是任务里的一条交付标准 → 采纳，不是删除任务', () => {
    expect(saysCancelTask('采纳，删除这个任务里重复的那条交付标准')).toBe(false);
    expect(objectionDecision('采纳，删除这个任务里重复的那条交付标准', 'review', { decision: 'adopt' })).toBe('adopt');
    expect(objectionDecision('删掉任务中的第二条标准', 'arbitration', { decision: 'adjust' })).toBe('adjust');
    expect(objectionDecision('驳回，删掉这个任务里那句备注就行', 'review', { decision: 'reject' })).toBe('reject');
  });
  it('删的是任务本身（到「任务」为止）照样是删除', () => {
    for (const m of ['删除这个任务', '采纳，删除这个任务吧', '这个任务作废', '删掉任务。', '直接删除该任务，不做了', 'delete this task, it is a duplicate']) {
      expect([m, saysCancelTask(m)]).toEqual([m, true]);
    }
    expect(objectionDecision('采纳，删除这个任务吧', 'review', { decision: 'adopt' })).toBe('cancel');
  });
});

describe('2.13.0 审查第二轮：说的是哪一个', () => {
  it('点名的那几个字：只有指代 / 动词的返回空', () => {
    expect(objectPhrase('供应商对账任务做完了', 'task')).toBe('供应商对账');
    expect(objectPhrase('把供应商名录那个任务转给何静', 'task')).toBe('供应商名录');
    expect(objectPhrase('删除季度复盘会议', 'meeting')).toBe('季度复盘');
    expect(objectPhrase('删除量产导入周会', 'meeting')).toBe('量产导入周');
    expect(objectPhrase('delete the weekly sync meeting', 'meeting')).toBe('weekly sync');
    for (const [m, k] of [['这个任务做完了', 'task'], ['把任务转给何静', 'task'], ['删除这个会议', 'meeting'], ['删除会议', 'meeting'], ['我的任务做完了', 'task'], ['delete this meeting', 'meeting'], ['推迟到下周五', 'task']] as const) {
      expect([m, objectPhrase(m, k)]).toEqual([m, '']);
    }
  });
  it('有区分度的一段：至少 4 个字、不在正在看的那个名字里', () => {
    expect(distinctiveOverlap('把供应商名录那个任务转给何静', '更新供应商名录')).toBe('供应商名录');
    expect(distinctiveOverlap('删除量产导入周会', 'A2 量产导入周会', 'A2 试产问题复盘会')).toBe('量产导入周会');
    expect(distinctiveOverlap('这个任务推迟到下周五，因为供应商放假', '更新供应商名录')).toBe('');
    expect(distinctiveOverlap('来料检验那个任务', '核对来料检验记录', '核对来料检验记录')).toBe('');
    expect(phraseFits('来料检验', '核对来料检验记录')).toBe(true);
    expect(phraseFits('季度复盘', 'A2 试产问题复盘会')).toBe(false);
  });
});

describe('审查修正：审核进度 / 处理异议按用户原话', () => {
  it('原话明说了驳回 / 通过 / 采纳：模型（看得到对方写的理由）给反了也照原话；两边都说了照模型', () => {
    expect(progressDecision('驳回，数据不对', { decision: 'approve' })).toBe('reject');
    expect(progressDecision('通过', { decision: 'reject' })).toBe('approve');
    expect(progressDecision('不通过', { decision: 'approve' })).toBe('reject');
    expect(objectionDecision('采纳', 'review', { decision: 'reject' })).toBe('adopt');
    expect(objectionDecision('驳回', 'review', { decision: 'adopt' })).toBe('reject');
    expect(objectionDecision('不同意，上报裁决', 'dept_reply', { decision: 'accept' })).toBe('escalate');
    expect(objectionDecision('不调整', 'arbitration', { decision: 'adjust' })).toBe('keep');
    expect(progressDecision('通过吧，不用退回', { decision: 'approve' })).toBe('approve');
    expect(progressDecision('就这样吧', { decision: 'reject' })).toBe('reject');
  });
});
