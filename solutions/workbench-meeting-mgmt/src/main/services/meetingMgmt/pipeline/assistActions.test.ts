/**
 * 会议助手办事的纯函数（2.13.0）：是不是要办事、关键词兜底挑哪一件、做不了的原因、原话拆成任务字段。
 */
import { describe, expect, it } from 'vitest';
import {
  changeTarget, cleanTitle, dayOf, dueOf, heuristicActionTool, isWriteRequest, matchDept, matchPerson, peopleSaid, pickByName,
  projectNameFallback, reasonOf, saysComplete, shiftedDue, taskSpansFallback, unsupportedReason,
} from './assistActions';
import { heuristicTool } from './assistChat';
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
    expect(isWriteRequest('能不能帮我建个任务给刘洋？')).toBe(true);
    expect(isWriteRequest('帮我接收这个任务')).toBe(true);
    expect(isWriteRequest('明天下午3点开个会')).toBe(true);
    expect(isWriteRequest('哪些任务逾期了？')).toBe(false);
    expect(isWriteRequest('最近删除了哪些会议')).toBe(false);
    expect(isWriteRequest('告诉我怎么新建任务')).toBe(false);
    expect(isWriteRequest('我手上有几个任务')).toBe(false);
    expect(isWriteRequest('')).toBe(false);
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
  it('兜底拆：去掉命令词、人名、日期', () => {
    expect(taskSpansFallback('创建一个新任务给刘延泽去吃饭', PEOPLE)).toMatchObject({ title: '吃饭', assignee: '刘延泽', due: '' });
    expect(taskSpansFallback('给刘洋派个任务：整理报表', PEOPLE)).toMatchObject({ title: '整理报表', assignee: '刘洋' });
    expect(taskSpansFallback('让刘延泽明天前把报表交上来', PEOPLE)).toMatchObject({ title: '把报表交上来', assignee: '刘延泽', due: '明天前' });
    expect(taskSpansFallback('新建任务整理报表', PEOPLE)).toMatchObject({ title: '整理报表', assignee: '' });
  });
  it('人名：长名字优先（「刘洋」不吃掉「刘洋洋」）；企业微信账号也认；同名的标出来', () => {
    expect(peopleSaid('交给刘洋洋', [...PEOPLE, { id: 'lyy', name: '刘洋洋' }]).map((x) => x.id)).toEqual(['lyy']);
    expect(matchPerson('XIAOLIU', PEOPLE, 'me')).toEqual({ id: 'XiaoLiu', ambiguous: false });
    expect(matchPerson('小刘', PEOPLE, 'me')).toEqual({ id: null, ambiguous: true });
    expect(matchPerson('我', PEOPLE, 'me')).toEqual({ id: 'me', ambiguous: false });
    expect(matchPerson('王五', PEOPLE, 'me')).toEqual({ id: null, ambiguous: false });
  });
  it('截止日期：没说 → 一周后 + 提示；说了按说的；说的已经过了 → 一周后 + 提示', () => {
    expect(dueOf('', '建个任务', NOW)).toMatchObject({ due: '2026-11-23' });
    expect(dueOf('', '建个任务', NOW).hint).toContain('一周后');
    expect(dueOf('周五前', '', NOW)).toEqual({ due: '2026-11-20', hint: '' });
    expect(dueOf('', '12月20日前交', NOW)).toEqual({ due: '2026-12-20', hint: '' });
    expect(dueOf('昨天', '', NOW).hint).toContain('已经过了');
    expect(dayOf('下午三点', NOW)).toBe('');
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
