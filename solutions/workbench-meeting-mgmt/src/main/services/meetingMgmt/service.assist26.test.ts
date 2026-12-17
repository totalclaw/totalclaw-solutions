/**
 * 会议智能管理 2.13.0「会议助手能办事」服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织 + 「刘延泽」，假模型（按提示词第一行分流）。
 *
 * 用户 2026-12-16：看板页上说「创建一个新任务给刘延泽去吃饭」，助手回「我不能创建任务……」——「但是应该是能做的，你改一下」。
 *   - 建任务 / 会议 / 项目：哪个页签都能用；出确认卡（每一项能改），点了走原来的 task.create / meeting.create / project.create
 *   - 按名字办这个人能处理的任务 / 会议 / 项目（不必正在看）：指派、接收、进度、开始日期、申请变更、删会、重试、成员、结项、报告
 *   - 签核类仍只对正在看的；复核 / 裁决异议时可以「删除该任务」
 *   - 做不了的说清楚为什么（看板统计、直接改截止日、删项目…），不交给问答让模型写「我无法…」
 *   - assist.chat 一律只读；执行走原来的动作，权限和手动操作一样
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-a26-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
// 卡片的纯逻辑（点了发什么）在渲染层；它的 i18n 要 localStorage，这里只要原文
vi.mock('../../../renderer/i18n', () => ({ t: (s: string, a?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_: string, k: string) => String(a?.[k] ?? k)) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService } from './service';
import type { MmLlm } from './llm';
import { routeAssist } from './pipeline/assistChat';
import { initialForm, runSpec } from '../../../renderer/workbenches/meeting-mgmt/assistActions';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime(); // 周一
const IN_A_WEEK = '2026-11-23';
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-a26-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const REVIEW = 'mt_a2_review'; // 待确认 · 主持人陈立峰 · A2 试产问题复盘会
const CAPACITY = 'mt_east_capacity'; // 待指认 · 主持人吴刚

type Replies = Record<string, (prompt: string) => unknown>;
function fakeLlm(over: Replies = {}): { llm: MmLlm; prompts: string[]; set: (r: Replies) => void } {
  const prompts: string[] = [];
  let replies: Replies = { route: () => ({ tool: 'ask_overall', args: {} }), 'overall-ask': () => ({ answer: '有任务在办。', refs: [], noAnswer: false }), ...over };
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    const kind = /^【会议助手:([a-z-]+)】/.exec(prompt)?.[1] ?? '';
    const fn = replies[kind];
    return fn ? JSON.stringify(fn(prompt)) : null;
  };
  return { llm, prompts, set: (r) => { replies = { ...replies, ...r }; } };
}
const routeTo = (tool: string, args: Record<string, unknown> = {}) => () => ({ tool, args });

async function make(dir: string, llm: MmLlm) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const svc = new MeetingMgmtService({
    store, llm, emit: () => {}, now: () => NOW, logger: { warn: vi.fn(), info: vi.fn() },
    ext: { startScheduler: vi.fn(() => () => {}), seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) }, createWecomBot: () => ({ start: () => {}, stop: async () => {} }) },
  });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const file = (): string => readFileSync(store.statePath(), 'utf8');
  await call('linxiao', 'boot');
  // 用户截图里的人：企业微信账号 XiaoLiu，运营中心
  store.update((st) => { st.org.people.push({ id: 'XiaoLiu', name: '刘延泽', deptId: 'd_ops', wecomUserId: 'XiaoLiu' }); });
  return { svc, store, call, file };
}

function routedTools(prompts: string[]): string[] {
  const p = [...prompts].reverse().find((x) => x.startsWith('【会议助手:route】'));
  if (!p) return [];
  return [...p.matchAll(/^- ([a-z_]+): /gm)].map((m) => m[1]!).filter((x) => x !== 'none');
}
const said = (prompts: string[], kind: string): boolean => prompts.some((p) => p.startsWith(`【会议助手:${kind}】`));

describe('用户原话：看板页上「创建一个新任务给刘延泽去吃饭」', () => {
  it('模型按原话给参数 → 建任务确认卡：下发给刘延泽、部门跟着他、没说截止日按一周后并写明；点了走 task.create', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '去吃饭', assignee: '刘延泽', due: '', dept: '', project: '', standard: '' }) });
    const t = await make('origin', f.llm);
    const before = t.file();
    const r = await t.call<any>('XiaoLiu', 'assist.chat', { message: '创建一个新任务给刘延泽去吃饭', focus: { tab: 'board' } });
    expect(routedTools(f.prompts)).toEqual(expect.arrayContaining(['ask_overall', 'create_task', 'create_meeting', 'create_project']));
    expect(t.file()).toBe(before);
    expect(r).toMatchObject({ kind: 'action', action: { type: 'create_task', draft: { title: '去吃饭', assigneeId: 'XiaoLiu', deptId: 'd_ops', start: '2026-11-16', due: IN_A_WEEK, ownerIds: ['XiaoLiu'], projectId: '', meetingId: '' } } });
    expect(r.action.names.XiaoLiu).toBe('刘延泽');
    expect(r.action.hints.join('\n')).toContain('一周后');
    // 点了：照卡片上的走原来的建任务
    const d = r.action.draft;
    const task = await t.call<any>('XiaoLiu', 'task.create', { title: d.title, standard: d.standard, due: d.due, deptId: d.deptId, assigneeId: d.assigneeId, ownerIds: d.ownerIds, projectId: d.projectId, meetingId: d.meetingId });
    const list = await t.call<any[]>('XiaoLiu', 'task.list', {});
    expect(list.find((x) => x.id === task.id)).toMatchObject({ title: '去吃饭', assigneeId: 'XiaoLiu', status: 'to_accept', due: IN_A_WEEK });
  });

  it('模型不可用 → 关键词兜底也出建任务卡：任务名按原话拆出「吃饭」，人对上刘延泽', async () => {
    const f = fakeLlm({ route: () => null });
    const t = await make('origin-down', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '创建一个新任务给刘延泽去吃饭', focus: { tab: 'board' } });
    expect(r).toMatchObject({ kind: 'action', action: { type: 'create_task', draft: { title: '吃饭', assigneeId: 'XiaoLiu', deptId: 'd_ops', due: IN_A_WEEK, ownerIds: ['linxiao'] } } });
    expect(said(f.prompts, 'overall-ask')).toBe(false);
  });

  it('模型挑了问答（原来的「我无法创建任务」就是这么来的）→ 改成建任务，不交给问答', async () => {
    const f = fakeLlm({ route: routeTo('ask_overall') });
    const t = await make('origin-ask', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '创建一个新任务给刘延泽去吃饭', focus: { tab: 'board' } });
    expect(r.kind).toBe('action');
    expect(r.action).toMatchObject({ type: 'create_task', draft: { title: '吃饭', assigneeId: 'XiaoLiu' } });
    expect(said(f.prompts, 'overall-ask')).toBe(false);
  });

  it('只剩一样本事时：要办事的话不再落到问答（原来的一键捷径）', async () => {
    const down: MmLlm = async () => null;
    expect((await routeAssist({ message: '创建一个新任务给刘延泽去吃饭', history: '', context: '', tools: ['ask_overall'], llm: down })).tool).toBe('none');
    expect((await routeAssist({ message: '我手上有几个任务？', history: '', context: '', tools: ['ask_overall'], llm: down })).tool).toBe('ask_overall');
    // 能建东西、这一页只能问全部、话是在问：不问路由模型
    const f = fakeLlm();
    const r = await routeAssist({ message: '哪些任务逾期了？', history: '', context: '', tools: ['ask_overall', 'create_task', 'create_meeting', 'create_project'], llm: f.llm });
    expect(r).toEqual({ tool: 'ask_overall', args: {}, viaModel: false });
    expect(f.prompts).toHaveLength(0);
  });
});

describe('建任务：人、部门、日期、项目', () => {
  it('人名：同名的 / 对不上的写明原话让人选；企业微信账号也认；「我」是自己；说了日期按说的', async () => {
    const f = fakeLlm();
    const t = await make('names', f.llm);
    const ask = async (args: Record<string, unknown>, message = '建个任务') => {
      f.set({ route: routeTo('create_task', args) });
      return (await t.call<any>('linxiao', 'assist.chat', { message, focus: {} })).action;
    };
    // 模型给的人名要在原话里（审查修正）：原话里说了这些名字
    const a1 = await ask({ title: '整理报表', assignee: '小刘' }, '建个任务给小刘');
    expect(a1.draft.assigneeId).toBe('');
    expect(a1.unresolved.person).toBe('小刘');
    expect(a1.hints.join('\n')).toContain('不止一位');
    const a2 = await ask({ title: '整理报表', assignee: '王五' }, '建个任务给王五');
    expect(a2.unresolved.person).toBe('王五');
    expect(a2.hints.join('\n')).toContain('没找到「王五」');
    const a3 = await ask({ title: '整理报表', assignee: 'xiaoliu' }, '建个任务给xiaoliu');
    expect(a3.draft.assigneeId).toBe('XiaoLiu');
    const a4 = await ask({ title: '整理报表', assignee: '我', due: '周五前' }, '给我建个任务，周五前');
    expect(a4.draft).toMatchObject({ assigneeId: 'linxiao', deptId: 'd_ops', due: '2026-11-20' });
    expect(a4.hints.join('\n')).not.toContain('一周后');
    // 只说部门：部门对上、下发给留空（由部门默认负责人接，卡上写出是谁）
    const a5 = await ask({ title: '核对来料', dept: '采购' });
    expect(a5.draft).toMatchObject({ deptId: 'd_pur', assigneeId: '' });
    expect(a5.names.zhouting).toBe('周婷');
    // 模型编的数字不进任务名
    const a6 = await ask({ title: '整理 3 份报表' }, '建个任务整理报表');
    expect(a6.draft.title).not.toContain('3');
  });

  it('正在看的项目 / 会议预先填上（能关联才填）；说了项目名按说的', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '补充测试数据', assignee: '赵磊' }) });
    const t = await make('inside', f.llm);
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '建个任务给赵磊补充测试数据', focus: { meetingId: REVIEW } });
    expect(r.action.draft).toMatchObject({ projectId: 'pj_a2', meetingId: REVIEW, assigneeId: 'zhaolei', deptId: 'd_rd' });
    expect(r.action.options.projects.map((x: any) => x.id)).toContain('pj_a2');
    expect(r.action.options.meetings.map((x: any) => x.id)).toContain(REVIEW);
    f.set({ route: routeTo('create_task', { title: '补充测试数据', assignee: '赵磊', project: '数字化工厂' }) });
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '在数字化工厂项目里建个任务', focus: { tab: 'tasks' } });
    expect(r2.action.draft.projectId).toBe('pj_dfactory');
    // 看不到的项目不填（刘洋不在 A2 项目里也不在那场会里）
    f.set({ route: routeTo('create_task', { title: '补充测试数据', assignee: '赵磊' }) });
    const r3 = await t.call<any>('liuyang', 'assist.chat', { message: '建个任务给赵磊', focus: { meetingId: REVIEW, projectId: 'pj_a2' } });
    expect(r3.action.draft).toMatchObject({ projectId: '', meetingId: '' });
  });
});

describe('建会议 / 建项目', () => {
  it('建会议：模型不可用也按原话认时间和参会人；正在看的项目预先填上', async () => {
    const f = fakeLlm({ route: () => null });
    const t = await make('meeting', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '明天下午3点开个会讨论扩产，叫上赵磊', focus: { projectId: 'pj_east' } });
    expect(r.action.type).toBe('create_meeting');
    expect(r.action.draft).toMatchObject({ hostId: 'wugang', attendeeIds: ['zhaolei'], projectIds: ['pj_east'], time: new Date(2026, 10, 17, 15, 0).getTime() });
  });

  it('建项目：名称、成员按原话；对不上的成员写明', async () => {
    const f = fakeLlm({ route: () => null });
    const t = await make('project', f.llm);
    const before = t.file();
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '新建项目「华南仓储升级」，成员有赵磊和周婷', focus: {} });
    expect(t.file()).toBe(before);
    expect(r.action).toMatchObject({ type: 'create_project', draft: { name: '华南仓储升级', ownerId: 'linxiao', memberIds: ['zhaolei', 'zhouting'] } });
    f.set({ route: routeTo('create_project', { name: '华南仓储升级', owner: '', members: ['赵磊', '王五'] }) });
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '新建项目华南仓储升级，成员有赵磊和王五', focus: {} });
    expect(r2.action.draft.memberIds).toEqual(['zhaolei']);
    expect(r2.action.unresolved.people).toEqual(['王五']);
    const p = await t.call<any>('linxiao', 'project.create', r2.action.draft);
    expect(p).toMatchObject({ name: '华南仓储升级', ownerId: 'linxiao' });
  });
});

describe('按名字办事（不必正在看）', () => {
  async function withTask(dir: string, f: ReturnType<typeof fakeLlm>) {
    const t = await make(dir, f.llm);
    const id = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    return { ...t, id };
  }

  it('接收 → 指派 → 进度 → 申请变更 → 开始日期：每一步卡片都对、点了走原来的动作', async () => {
    const f = fakeLlm();
    const t = await withTask('by-name', f);
    const say = async (actor: string, message: string, route: () => unknown) => {
      f.set({ route });
      const before = t.file();
      const r = await t.call<any>(actor, 'assist.chat', { message, focus: { tab: 'home' } });
      expect(t.file()).toBe(before);
      return r;
    };
    // 接收（周婷是采购部负责人，任务下发给了她）
    const a = await say('zhouting', '帮我接收核对来料检验记录', routeTo('accept_task'));
    expect(routedTools(f.prompts)).toContain('accept_task');
    expect(a.action).toMatchObject({ type: 'accept_task', taskId: t.id, due: '2026-12-10', ownerNames: ['刘洋'] });
    await t.call('zhouting', 'task.accept', { id: t.id });
    // 指派：部门负责人转给员工（executor）；模型给的名字
    const b = await say('zhouting', '把核对来料检验记录转给何静', routeTo('assign_task', { to: '何静' }));
    expect(b.action).toMatchObject({ type: 'assign_task', taskId: t.id, toId: 'hejing', toName: '何静', fromName: '周婷', mode: 'executor' });
    await t.call('zhouting', 'task.assign', { id: t.id, assigneeId: b.action.toId });
    // 转给已经在手上的人：直接说
    const b2 = await say('zhouting', '把核对来料检验记录转给何静', routeTo('assign_task', { to: '何静' }));
    expect(b2.kind).toBe('text');
    await t.call('hejing', 'task.accept', { id: t.id });
    // 进度：说了百分比；员工交的要审批
    const c = await say('hejing', '核对来料检验记录进度 50%', routeTo('update_progress'));
    expect(c.action).toMatchObject({ type: 'update_progress', taskId: t.id, kind: 'progress', percent: 50, needsReview: true, current: 0 });
    // 申请变更：推迟一周 + 原因（模型不可用时也认）
    const d = await say('hejing', '核对来料检验记录推迟一周，因为供应商放假', () => null);
    expect(d.action).toMatchObject({ type: 'request_change', taskId: t.id, kind: 'change', target: 'time', due: '2026-12-10', suggestedDue: '2026-12-17', reason: '供应商放假' });
    await t.call('hejing', 'task.objection.raise', { id: t.id, target: d.action.target, reason: d.action.reason, suggestion: '', suggestedDue: d.action.suggestedDue });
    expect(t.store.read().tasks.find((x) => x.id === t.id)!.objection).toMatchObject({ stage: 'review', suggestedDue: '2026-12-17' });
    // 开始日期：任务负责人（刘洋）
    const e = await say('liuyang', '核对来料检验记录开始日期改成12月1日', routeTo('set_task_start', { start: '12月1日' }));
    expect(e.action).toMatchObject({ type: 'set_task_start', taskId: t.id, before: '', start: '2026-12-01', due: '2026-12-10' });
  });

  it('说不清是哪个：列出能办的让人说；一个也没有：说明为什么', async () => {
    const f = fakeLlm({ route: routeTo('accept_task') });
    const t = await withTask('which', f);
    await t.call('liuyang', 'task.create', { title: '更新供应商名录', due: '2026-12-12', deptId: 'd_pur' });
    const r = await t.call<any>('zhouting', 'assist.chat', { message: '接收任务', focus: {} });
    expect(r.kind).toBe('text');
    expect(r.text).toContain('核对来料检验记录');
    expect(r.text).toContain('更新供应商名录');
    // 要申请变更、但他不是执行人（任务负责人想直接改截止日）：说明要走异议 / 变更
    f.set({ route: routeTo('none') });
    const r2 = await t.call<any>('liuyang', 'assist.chat', { message: '把核对来料检验记录的截止日期改到12月20日', focus: {} });
    expect(r2.kind).toBe('text');
    expect(r2.text).toContain('异议');
    expect(r2.text).toContain('这个我做不了');
  });

  it('删除会议：只有能删的人有这个本事；卡片写明连带删掉什么；点了走原来的删除', async () => {
    const f = fakeLlm({ route: routeTo('delete_meeting') });
    const t = await make('delete', f.llm);
    const before = t.file();
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除A2 试产问题复盘会', focus: {} });
    expect(t.file()).toBe(before);
    expect(r.action).toMatchObject({ type: 'delete_meeting', meetingId: REVIEW, meetingTitle: 'A2 试产问题复盘会' });
    expect(typeof r.action.taskCount).toBe('number');
    // 发言人（不是主持人）：没有这个本事，回「做不了」（不出卡）
    const r2 = await t.call<any>('sunhao', 'assist.chat', { message: '删除A2 试产问题复盘会', focus: {} });
    expect(routedTools(f.prompts)).not.toContain('delete_meeting');
    expect(r2.kind).toBe('text');
    expect(r2.text).toContain('这个我做不了');
    // 绕过卡片直接调：原来的权限照样拦
    await expect(t.call('sunhao', 'meeting.delete', { id: REVIEW })).rejects.toThrow(/只有主持人/);
    await t.call('chenlifeng', 'meeting.delete', { id: r.action.meetingId });
    expect(t.store.read().meetings.some((m) => m.id === REVIEW)).toBe(false);
  });

  it('重新处理失败的会议：只有主持人、只对处理失败的', async () => {
    const f = fakeLlm({ route: routeTo('retry_meeting') });
    const t = await make('retry', f.llm);
    t.store.update((st) => {
      const m = st.meetings.find((x) => x.id === CAPACITY)!;
      m.status = 'failed';
      m.process = { stage: 'transcribe', progress: 30, error: '转写模型没有下载完', log: [] } as any;
      if (!m.files.length) m.files = [{ id: 'f1', name: 'a.wav', path: '', size: 1, kind: 'audio', uploadedAt: NOW }];
    });
    const r = await t.call<any>('wugang', 'assist.chat', { message: '重新处理一下产能测算讨论会', focus: {} });
    expect(r.action).toMatchObject({ type: 'retry_meeting', meetingId: CAPACITY, error: '转写模型没有下载完' });
    await t.call('zhaolei', 'assist.chat', { message: '重新处理一下', focus: {} });
    expect(routedTools(f.prompts)).not.toContain('retry_meeting');
  });

  it('项目：改成员（有没完成事项的不能移出）、结项、汇总报告', async () => {
    const f = fakeLlm({ route: routeTo('edit_project_members') });
    const t = await make('project-own', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '把宋佳加进华东生产基地扩产', focus: {} });
    expect(r.action).toMatchObject({ type: 'edit_project_members', projectId: 'pj_east', ownerId: 'wugang' });
    expect(r.action.memberIds).toContain('songjia');
    expect(r.action.beforeIds).not.toContain('songjia');
    await t.call('wugang', 'project.members', { id: 'pj_east', memberIds: r.action.memberIds });
    expect(t.store.read().projects.find((p) => p.id === 'pj_east')!.memberIds).toContain('songjia');
    // 有没完成事项的人：留着并写明
    const { memberOpenItems } = await import('./rules');
    const st = t.store.read();
    const east = st.projects.find((p) => p.id === 'pj_east')!;
    const busyId = east.memberIds.find((id) => id !== east.ownerId && memberOpenItems(id, east, st.meetings, st.tasks).length)!;
    const busyName = st.org.people.find((p) => p.id === busyId)!.name;
    f.set({ route: routeTo('edit_project_members', { remove: [busyName] }) });
    const r2 = await t.call<any>('wugang', 'assist.chat', { message: `把${busyName}移出华东生产基地扩产`, focus: {} });
    expect(r2.action.memberIds).toContain(busyId);
    expect(r2.action.hints.join('\n')).toContain('不能移出');
    f.set({ route: routeTo('close_project') });
    const r3 = await t.call<any>('wugang', 'assist.chat', { message: '华东生产基地扩产结项', focus: {} });
    expect(r3.action).toMatchObject({ type: 'close_project', projectId: 'pj_east' });
    expect(r3.action.openItems).toBeGreaterThan(0);
    f.set({ route: routeTo('generate_report') });
    const r4 = await t.call<any>('wugang', 'assist.chat', { message: '生成华东生产基地扩产的进度汇总报告', focus: {} });
    expect(r4.action).toMatchObject({ type: 'generate_report', projectId: 'pj_east' });
    // 不是负责人：没有这几样
    await t.call('songjia', 'assist.chat', { message: '华东生产基地扩产结项', focus: {} });
    expect(routedTools(f.prompts)).not.toContain('close_project');
  });

  it('签核仍只对正在看的：复核 / 裁决异议时可以「删除该任务」', async () => {
    const f = fakeLlm({ route: routeTo('handle_objection') });
    const t = await make('cancel', f.llm);
    const st = t.store.read();
    const chip = st.tasks.find((x) => x.objection?.id === 'ob_chip')!;
    const arbiter = st.projects.find((p) => p.id === chip.projectId)!.ownerId;
    // 没在看这个任务：没有处理异议这个本事
    await t.call<any>(arbiter, 'assist.chat', { message: '删除这个任务', focus: {} });
    expect(routedTools(f.prompts)).not.toContain('handle_objection');
    const r = await t.call<any>(arbiter, 'assist.chat', { message: '删除这个任务', focus: { taskId: chip.id } });
    expect(f.prompts.at(-1)).toContain('cancel = delete the task');
    expect(r.action).toMatchObject({ type: 'handle_objection', stage: 'arbitration', decision: 'cancel' });
    await t.call(arbiter, 'task.objection.arbitrate', { id: chip.id, decision: 'adjust', note: '删除该任务', changes: { cancel: true } });
    expect(t.store.read().tasks.find((x) => x.id === chip.id)!.status).toBe('cancelled');
  });
});

/** 2.13.0 审查：问题不变成卡片 / 「做不了」；不办错对象；日期、人名、成员、条数都按真实情况 */
describe('2.13.0 审查', () => {
  const QUESTIONS = [
    '新建任务的按钮在哪里', '请问怎么新建任务？', 'Can you tell me how to create a task?', '创建任务需要什么权限',
    'could you explain how to add a meeting?', '能不能告诉我怎么建项目', '可以新建会议吗？', '能不能帮我看看哪些任务要删除',
    '能不能帮我看看哪些任务的截止日期要调整',
  ];
  it('模型挑了问答：问题照模型的问（不改成建东西、不回「做不了」）', async () => {
    const f = fakeLlm();
    const t = await make('q-model', f.llm);
    for (const m of QUESTIONS) {
      const r = await t.call<any>('linxiao', 'assist.chat', { message: m, focus: { tab: 'board' } });
      expect([m, r.kind]).toEqual([m, 'overall_answer']);
    }
  });
  it('模型挑了建东西 / 按名字办事，话却是在问：交给问答，不出卡', async () => {
    const f = fakeLlm();
    const t = await make('q-model-act', f.llm);
    for (const [m, tool] of [['可以新建会议吗？', 'create_meeting'], ['最近删除了哪些会议', 'delete_meeting'], ['新建任务的按钮在哪里', 'create_task'], ['我手上的任务完成了多少', 'update_progress']] as const) {
      f.set({ route: routeTo(tool) });
      const r = await t.call<any>('linxiao', 'assist.chat', { message: m, focus: { tab: 'board' } });
      expect([m, r.kind]).toEqual([m, 'overall_answer']);
    }
  });
  it('模型不可用：问题交给问答（和 2.12 一样），不出卡', async () => {
    const f = fakeLlm({ route: () => null });
    const t = await make('q-fallback', f.llm);
    for (const m of [...QUESTIONS, '最近删除了哪些会议', '帮我看下哪些任务完成了', '我手上的任务完成了多少', 'show me tasks due this week', '刘洋上周说的延期是什么意思', '项目结项需要满足什么条件']) {
      const r = await t.call<any>('hejing', 'assist.chat', { message: m, focus: { tab: 'home' } });
      expect([m, r.kind]).toEqual([m, 'overall_answer']);
    }
  });

  it('点名了别的会议：不退回正在看的那场；看得到但不能删的说不能删，看不到的和没有的一样回答（审查第二轮）', async () => {
    for (const [k, route] of [routeTo('delete_meeting'), () => null].entries()) {
      const f = fakeLlm({ route });
      const t = await make(`wt-named-${k}`, f.llm);
      // 产能测算讨论会陈立峰看不到：和说一个没有的会一样回答，不出正在看的复盘会的删除卡
      const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除产能测算讨论会', focus: { meetingId: REVIEW } });
      const none = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除产能规划讨论会', focus: { meetingId: REVIEW } });
      expect([r.kind, r.action]).toEqual(['text', undefined]);
      expect(r.text).toBe(none.text);
      expect(r.text).not.toContain('产能');
      // 让他看得到（参会）但不是主持人：说不能删，不换成正在看的那场
      t.store.update((st) => { st.meetings.find((m) => m.id === CAPACITY)!.attendeeIds.push('chenlifeng'); });
      const seen = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除产能测算讨论会', focus: { meetingId: REVIEW } });
      expect(seen.kind).toBe('text');
      expect(seen.text).toContain('「产能测算讨论会」你不能删除');
      expect(seen.text).not.toContain('A2 试产问题复盘会');
    }
  });

  it('「删除这个会议」：正在看的那场不能删就说不能删，不换成自己别的会议', async () => {
    for (const [k, route] of [routeTo('delete_meeting'), () => null].entries()) {
      const f = fakeLlm({ route });
      const t = await make(`wt-this-${k}`, f.llm);
      await t.call<any>('lina', 'meeting.create', { title: '李娜的周会', time: NOW - 3600_000, attendeeIds: [] });
      t.store.update((st) => { st.meetings.find((m) => m.id === REVIEW)!.attendeeIds.push('lina'); });
      const r = await t.call<any>('lina', 'assist.chat', { message: '删除这个会议', focus: { meetingId: REVIEW } });
      expect(r.kind).toBe('text');
      expect(r.text).toContain('「A2 试产问题复盘会」你不能删除');
    }
  });

  it('同名的几场会议：列出来带时间和主持人，让人说清楚', async () => {
    const f = fakeLlm({ route: routeTo('delete_meeting') });
    const t = await make('dup', f.llm);
    await t.call<any>('wugang', 'meeting.create', { title: '质量周会', time: new Date(2026, 10, 9, 9, 0).getTime(), attendeeIds: [] });
    await t.call<any>('wugang', 'meeting.create', { title: '质量周会', time: new Date(2026, 10, 13, 15, 30).getTime(), attendeeIds: [] });
    const r = await t.call<any>('wugang', 'assist.chat', { message: '删除质量周会', focus: {} });
    expect(r.kind).toBe('text');
    expect(r.text).toContain('「质量周会」（11-09 09:00 · 主持人 吴刚）');
    expect(r.text).toContain('「质量周会」（11-13 15:30 · 主持人 吴刚）');
  });

  it('建任务：任务内容里的日期不当截止日；「从下周一开始」是开始日期；只包含同事名字的人名不悄悄对上；说了两个人不挑', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '整理今天的会议纪要', assignee: '赵磊', due: '' }) });
    const t = await make('ct-review', f.llm);
    const a = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给赵磊整理今天的会议纪要', focus: { tab: 'tasks' } });
    expect(a.action.draft).toMatchObject({ title: '整理今天的会议纪要', assigneeId: 'zhaolei', start: '2026-11-16', due: IN_A_WEEK });
    expect(a.action.hints.join('\n')).toContain('没说截止日期');
    // 模型把开始那天当成截止
    f.set({ route: routeTo('create_task', { title: '盘点', assignee: '赵磊', due: '下周一' }) });
    const b = await t.call<any>('linxiao', 'assist.chat', { message: '从下周一开始做盘点，交给赵磊', focus: { tab: 'tasks' } });
    expect(b.action.draft).toMatchObject({ start: '2026-11-23', due: '2026-11-30' });
    expect(b.action.hints.join('\n')).toContain('当作开始日期');
    f.set({ route: routeTo('create_task', { title: '盘点', assignee: '赵磊', due: '12月20日', start: '12月1日' }) });
    const c = await t.call<any>('linxiao', 'assist.chat', { message: '从12月1日开始，12月20日前完成盘点，交给赵磊', focus: { tab: 'tasks' } });
    expect(c.action.draft).toMatchObject({ start: '2026-12-01', due: '2026-12-20' });
    f.set({ route: routeTo('create_task', { title: '整理报表', assignee: '刘洋洋', due: '' }) });
    const d = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给刘洋洋整理报表', focus: { tab: 'tasks' } });
    expect(d.action.draft.assigneeId).toBe('');
    expect(d.action.unresolved).toEqual({ person: '刘洋洋' });
    expect(d.action.hints).toContain('通讯录里没有「刘洋洋」，是「刘洋」吗？请在卡片上选');
    f.set({ route: routeTo('create_task', { title: '整理今天的会议纪要', assignee: '刘洋和赵磊', due: '' }) });
    const e = await t.call<any>('linxiao', 'assist.chat', { message: '给刘洋和赵磊建个任务整理今天的会议纪要', focus: { tab: 'tasks' } });
    expect(e.action.draft).toMatchObject({ title: '整理今天的会议纪要', assigneeId: '', deptId: '' });
    expect(e.action.unresolved).toEqual({ people: ['刘洋', '赵磊'] });
    expect(e.action.hints).toContain('说了两个人：刘洋、赵磊，任务只能下发给一个人，请选；另一位可以加为负责人');
    // 模型不可用也一样
    f.set({ route: () => null });
    const g = await t.call<any>('linxiao', 'assist.chat', { message: '新建任务：周五前整理本周报表', focus: { tab: 'tasks' } });
    expect(g.action.draft).toMatchObject({ title: '整理本周报表', due: '2026-11-20' });
    const h = await t.call<any>('linxiao', 'assist.chat', { message: '给刘洋和赵磊建个任务整理今天的会议纪要', focus: { tab: 'tasks' } });
    expect(h.action.draft).toMatchObject({ title: '整理今天的会议纪要', assigneeId: '' });
    expect(h.action.unresolved).toEqual({ people: ['刘洋', '赵磊'] });
  });

  it('改项目成员的卡片：出卡后页面上加了人，点卡片只加卡片上的人，不把后加的移掉', async () => {
    const f = fakeLlm({ route: routeTo('edit_project_members', { add: ['宋佳'] }) });
    const t = await make('stale-members', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '把宋佳加进华东生产基地扩产', focus: {} });
    const before = t.store.read().projects.find((p) => p.id === 'pj_east')!.memberIds;
    expect(before).not.toContain('lina');
    await t.call('wugang', 'project.members', { id: 'pj_east', memberIds: [...before, 'lina'] });
    const spec = runSpec(r.action, initialForm(r.action))!;
    await t.call('wugang', spec.channel, spec.payload);
    const after = t.store.read().projects.find((p) => p.id === 'pj_east')!.memberIds;
    expect(after).toContain('lina');
    expect(after).toContain('songjia');
  });

  it('结项中的项目也能改成员（和项目页一样），但不能再发起结项；结项卡列出没完成的事项和负责人', async () => {
    const f = fakeLlm({ route: routeTo('close_project') });
    const t = await make('closing-members', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '华东生产基地扩产结项', focus: {} });
    expect(r.action.items.length).toBe(Math.min(r.action.openItems, 20));
    expect(r.action.items.every((x: any) => x.title && x.reason && typeof x.who === 'string')).toBe(true);
    expect(r.action.items.some((x: any) => x.who)).toBe(true);
    t.store.update((st) => { st.projects.find((p) => p.id === 'pj_east')!.status = 'closing'; });
    f.set({ route: routeTo('edit_project_members', { add: ['宋佳'] }) });
    const m = await t.call<any>('wugang', 'assist.chat', { message: '把宋佳加进华东生产基地扩产', focus: {} });
    expect(routedTools(f.prompts)).toContain('edit_project_members');
    expect(routedTools(f.prompts)).not.toContain('close_project');
    expect(m.action).toMatchObject({ type: 'edit_project_members', projectId: 'pj_east' });
  });

  it('删会议卡上的任务数和会议页删除确认一样', async () => {
    const f = fakeLlm({ route: routeTo('delete_meeting') });
    const t = await make('task-count', f.llm);
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除A2 试产问题复盘会', focus: {} });
    const card = (await t.call<any[]>('chenlifeng', 'meeting.list', {})).find((x) => x.id === REVIEW);
    expect(r.action.taskCount).toBe(card.taskCount ?? 0);
  });
});

describe('做不了的说清楚', () => {
  it('看板统计不能直接改：说为什么，不交给问答；模型挑了问答也一样', async () => {
    const f = fakeLlm({ route: routeTo('none') });
    const t = await make('unsupported', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '把看板完成率改成100%', focus: { tab: 'board' } });
    expect(r.kind).toBe('text');
    expect(r.text).toContain('看板上的数字是按任务算出来的');
    expect(r.text).toContain('建任务并下发');
    f.set({ route: routeTo('ask_overall') });
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '把看板完成率改成100%', focus: { tab: 'board' } });
    expect(r2.kind).toBe('text');
    expect(said(f.prompts, 'overall-ask')).toBe(false);
    // 删项目：没有这个操作，说结项
    f.set({ route: routeTo('none') });
    const r3 = await t.call<any>('linxiao', 'assist.chat', { message: '删除数字化工厂一期项目', focus: {} });
    expect(r3.text).toContain('结项');
  });

  it('手机页不能用（办事卡也一样）', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '吃饭', assignee: '刘延泽' }) });
    const t = await make('mobile', f.llm);
    await expect(t.call('linxiao', 'assist.chat', { message: '创建一个新任务给刘延泽去吃饭', focus: {} }, 'mobile')).rejects.toThrow();
  });
});

// ─── 2.13.0 审查第二轮（独立审查对 956e4d0 证实的问题，原探针转成回归用例）────────────────

/** 路由提示词里某个对象的编号（「MG3 | A2 量产导入周会 |」→ MG3） */
const refIn = (prompt: string, prefix: string, title: string): string => new RegExp(`^(${prefix}\\d+) \\| ${title} \\|`, 'm').exec(prompt)?.[1] ?? '';
const WEEKLY = 'mt_a2_weekly'; // 主持人陈立峰 · A2 量产导入周会
const down: MmLlm = async () => null;

describe('2.13.0 审查第二轮：不能办错对象', () => {
  it('正在看「A2 试产问题复盘会」，说「删除量产导入周会」、模型挑了周会 → 卡片是周会，不是正在看的复盘会', async () => {
    const f = fakeLlm({ route: (p) => ({ tool: 'delete_meeting', args: { meeting: refIn(p, 'MG', 'A2 量产导入周会') } }) });
    const t = await make('r2-focus-ref', f.llm);
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除量产导入周会', focus: { meetingId: REVIEW } });
    expect(refIn(f.prompts.at(-1)!, 'MG', 'A2 量产导入周会')).not.toBe('');
    expect(r.action?.meetingId ?? r.text).toBe(WEEKLY);
  });
  it('模型不可用也一样：话里有周会名字里有区分度的一段，不用正在看的复盘会', async () => {
    const t = await make('r2-focus-partial', down);
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除量产导入周会', focus: { meetingId: REVIEW } });
    expect(r.action?.meetingId ?? r.text).toBe(WEEKLY);
  });
  it('正在看任务 A，说「把供应商名录那个任务转给何静」、模型挑了 B → 卡片是 B；模型不可用也是 B', async () => {
    const f = fakeLlm();
    const t = await make('r2-task-ref', f.llm);
    const a = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    const b = (await t.call<any>('liuyang', 'task.create', { title: '更新供应商名录', due: '2026-12-12', deptId: 'd_pur' })).id as string;
    f.set({ route: (p) => ({ tool: 'assign_task', args: { task: refIn(p, 'TK', '更新供应商名录'), to: '何静' } }) });
    const r = await t.call<any>('liuyang', 'assist.chat', { message: '把供应商名录那个任务转给何静', focus: { taskId: a } });
    expect(refIn(f.prompts.at(-1)!, 'TK', '更新供应商名录')).not.toBe('');
    expect(r.action?.taskId ?? r.text).toBe(b);
    f.set({ route: () => null });
    const r2 = await t.call<any>('liuyang', 'assist.chat', { message: '把供应商名录那个任务转给何静', focus: { taskId: a } });
    expect(r2.action?.taskId ?? r2.text).toBe(b);
  });
  it('只用指代（「这个任务」）说正在看的：就是它，模型给了别的编号也不换', async () => {
    const f = fakeLlm();
    const t = await make('r2-pointing', f.llm);
    const a = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    await t.call<any>('liuyang', 'task.create', { title: '更新供应商名录', due: '2026-12-12', deptId: 'd_pur' });
    f.set({ route: (p) => ({ tool: 'assign_task', args: { task: refIn(p, 'TK', '更新供应商名录'), to: '何静' } }) });
    const r = await t.call<any>('liuyang', 'assist.chat', { message: '把这个任务转给何静', focus: { taskId: a } });
    expect(r.action?.taskId ?? r.text).toBe(a);
  });
  it('话里没点名、也没用指代：模型给的编号比正在看的优先', async () => {
    const f = fakeLlm();
    const t = await make('r2-ref-first', f.llm);
    const a = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    const b = (await t.call<any>('liuyang', 'task.create', { title: '更新供应商名录', due: '2026-12-12', deptId: 'd_pur' })).id as string;
    f.set({ route: (p) => ({ tool: 'assign_task', args: { task: refIn(p, 'TK', '更新供应商名录'), to: '何静' } }) });
    const r = await t.call<any>('liuyang', 'assist.chat', { message: '转给何静', focus: { taskId: a } });
    expect(r.action?.taskId ?? r.text).toBe(b);
  });
  it('模型给的编号和话里点名的对不上：不信它，列出来问', async () => {
    const f = fakeLlm();
    const t = await make('r2-ref-mismatch', f.llm);
    await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' });
    f.set({ route: (p) => ({ tool: 'assign_task', args: { task: refIn(p, 'TK', '核对来料检验记录'), to: '何静' } }) });
    const r = await t.call<any>('liuyang', 'assist.chat', { message: '把供应商对账任务转给何静', focus: {} });
    expect(r.action).toBeUndefined();
    expect(r.text).toContain('要指派哪个任务');
  });
});

describe('2.13.0 审查第二轮：点名说了一个对不上的，不挑唯一的候选', () => {
  it('李娜只能删「李娜的周会」，说「删除季度复盘会议」→ 不出删除卡，问是哪场', async () => {
    const t = await make('r2-only-meeting', down);
    await t.call<any>('lina', 'meeting.create', { title: '李娜的周会', time: NOW - 3600_000, attendeeIds: [] });
    const r = await t.call<any>('lina', 'assist.chat', { message: '删除季度复盘会议', focus: {} });
    expect(r.action?.type).not.toBe('delete_meeting');
    expect(r.text).toContain('你说的那个没对上');
    expect(r.text).toContain('李娜的周会');
    // 只说了「会议」：就是唯一能删的那场
    const g = await t.call<any>('lina', 'assist.chat', { message: '删除会议', focus: {} });
    expect(g.action?.meetingTitle).toBe('李娜的周会');
  });
  it('何静手上只有「核对来料检验记录」，说「供应商对账任务做完了」→ 不改它的进度', async () => {
    const t = await make('r2-only-task', down);
    const id = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    await t.call('zhouting', 'task.accept', { id });
    await t.call('zhouting', 'task.assign', { id, assigneeId: 'hejing' });
    await t.call('hejing', 'task.accept', { id });
    const r = await t.call<any>('hejing', 'assist.chat', { message: '供应商对账任务做完了', focus: {} });
    expect(r.action?.taskId).not.toBe(id);
    expect(r.text).toContain('核对来料检验记录');
    const g = await t.call<any>('hejing', 'assist.chat', { message: '任务做完了', focus: {} });
    expect(g.action?.taskId).toBe(id);
  });
});

describe('2.13.0 审查第二轮：看不到的和没有的回答一样', () => {
  it('李娜说「删除裁员方案讨论会」（吴刚的会，她看不到）和「删除裁员方案沟通会」（没有）→ 同一句话', async () => {
    const llm: MmLlm = async (p) => (p.startsWith('【会议助手:route】') ? JSON.stringify({ tool: 'delete_meeting', args: {} }) : null);
    const t = await make('r2-scope', llm);
    await t.call<any>('wugang', 'meeting.create', { title: '裁员方案讨论会', time: NOW - 7200_000, attendeeIds: [] });
    await t.call<any>('lina', 'meeting.create', { title: '李娜的周会', time: NOW - 3600_000, attendeeIds: [] });
    expect((await t.call<any[]>('lina', 'meeting.list', {})).some((m) => m.title === '裁员方案讨论会')).toBe(false);
    const hidden = await t.call<any>('lina', 'assist.chat', { message: '删除裁员方案讨论会', focus: {} });
    const none = await t.call<any>('lina', 'assist.chat', { message: '删除裁员方案沟通会', focus: {} });
    expect(hidden.text).toBeTruthy();
    expect(hidden.text).toBe(none.text);
    // 列她能删的；不透露那场会存在（不复述、不说「你不能删除」）
    expect(hidden.text).toContain('李娜的周会');
    expect(hidden.text).not.toContain('裁员');
    expect(hidden.text).not.toContain('你不能');
    // 引号里说的也一样
    const q1 = await t.call<any>('lina', 'assist.chat', { message: '删除「裁员方案讨论会」', focus: {} });
    const q2 = await t.call<any>('lina', 'assist.chat', { message: '删除「裁员方案沟通会」', focus: {} });
    expect(q1.text.replace('讨论会', 'X')).toBe(q2.text.replace('沟通会', 'X'));
  });
});

describe('2.13.0 审查第二轮：问的不出卡、要办的不变成回答', () => {
  it('看板页、模型说问答：「今天的新任务」→ 回答，不出建任务卡', async () => {
    const t = await make('r2-new-task', fakeLlm().llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '今天的新任务', focus: { tab: 'board' } });
    expect([r.kind, r.action?.type]).toEqual(['overall_answer', undefined]);
  });
  it('会议页、模型说问答：「这周的新会议」→ 回答，不出建会议卡', async () => {
    const t = await make('r2-new-meeting', fakeLlm().llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '这周的新会议', focus: { tab: 'meetings' } });
    expect([r.kind, r.action?.type]).toEqual(['overall_answer', undefined]);
  });
  it('模型不可用：「已删除的会议」（李娜正好能删一场）→ 回答，不出删除卡', async () => {
    const f = fakeLlm({ route: () => null });
    const t = await make('r2-deleted', f.llm);
    await t.call<any>('lina', 'meeting.create', { title: '李娜的周会', time: NOW - 3600_000, attendeeIds: [] });
    const r = await t.call<any>('lina', 'assist.chat', { message: '已删除的会议', focus: { tab: 'meetings' } });
    expect([r.kind, r.action?.type, r.text]).toEqual(['overall_answer', undefined, undefined]);
  });
  it('模型挑了建任务：「新建任务给赵磊：确认供应商是否能按期交货」→ 建任务卡（内容里的「是否」不算问）；模型不可用也是', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '确认供应商是否能按期交货', assignee: '赵磊', due: '' }) });
    const t = await make('r2-content-q', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '新建任务给赵磊：确认供应商是否能按期交货', focus: { tab: 'board' } });
    expect([r.kind, r.action?.type, r.action?.draft?.assigneeId]).toEqual(['action', 'create_task', 'zhaolei']);
    f.set({ route: () => null });
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给赵磊，统计各部门报销了多少钱', focus: { tab: 'board' } });
    expect([r2.kind, r2.action?.type, r2.action?.draft?.assigneeId]).toEqual(['action', 'create_task', 'zhaolei']);
  });
});

describe('2.13.0 审查第二轮：任务内容里的日期、申请变更改到哪天', () => {
  it('模型说没有截止日：「建个任务给赵磊整理12月20日到期的合同」→ 一周后 + 提示，不拿内容里的日期', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '整理12月20日到期的合同', assignee: '赵磊', due: '' }) });
    const t = await make('r2-content-date', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给赵磊整理12月20日到期的合同', focus: { tab: 'tasks' } });
    expect([r.action.draft.due, r.action.hints.join('|')]).toEqual([IN_A_WEEK, expect.stringContaining('没说截止日期')]);
    expect(r.action.draft.title).toBe('整理12月20日到期的合同');
    f.set({ route: () => null });
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给赵磊跟进明天交付的订单', focus: { tab: 'tasks' } });
    // 「明天交付的」是内容：截止按一周后，开始日期也不是明天（没说开始就是今天）
    expect([r2.action.draft.due, r2.action.draft.start]).toEqual([IN_A_WEEK, '2026-11-16']);
  });
  it('模型不可用：「核对来料检验记录推迟到下周五，因为明天供应商放假」→ 建议截止日是下周五', async () => {
    const f = fakeLlm();
    const t = await make('r2-moved-to', f.llm);
    const id = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    await t.call('zhouting', 'task.accept', { id });
    f.set({ route: () => null });
    const r = await t.call<any>('zhouting', 'assist.chat', { message: '核对来料检验记录推迟到下周五，因为明天供应商放假', focus: {} });
    expect([r.action?.type, r.action?.target, r.action?.suggestedDue]).toEqual(['request_change', 'time', '2026-11-27']);
  });
});

describe('2.13.0 审查第二轮：人名差一点的不悄悄对上', () => {
  it('模型不可用：「把刘洋洋拉进华东生产基地扩产」→ 不加刘洋，提示是不是刘洋', async () => {
    const t = await make('r2-member-near', down);
    expect(t.store.read().projects.find((p) => p.id === 'pj_east')!.memberIds).not.toContain('liuyang');
    const r = await t.call<any>('wugang', 'assist.chat', { message: '把刘洋洋拉进华东生产基地扩产', focus: {} });
    expect([r.action?.type, r.action?.memberIds?.includes('liuyang')]).toEqual(['edit_project_members', false]);
    expect(r.action.hints.join('|')).toContain('是「刘洋」吗');
    expect(r.action.unresolved.people).toEqual(['刘洋洋']);
  });
  it('模型不可用：「把宋佳拉进华东生产基地扩产，把高峰移出」→ 加宋佳、移出高峰', async () => {
    const t = await make('r2-member-clauses', down);
    const before = t.store.read().projects.find((p) => p.id === 'pj_east')!.memberIds;
    expect(before).toContain('gaofeng');
    const r = await t.call<any>('wugang', 'assist.chat', { message: '把宋佳拉进华东生产基地扩产，把高峰移出', focus: {} });
    expect(r.action?.memberIds ?? r.text).toContain('songjia');
    expect(r.action.memberIds).not.toContain('gaofeng');
  });
  it('模型不可用：「新建任务：刘洋洋整理报表」→ 执行人留空 + 提示是不是刘洋', async () => {
    const t = await make('r2-task-near', down);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '新建任务：刘洋洋整理报表', focus: { tab: 'tasks' } });
    expect([r.action.draft.assigneeId, r.action.hints.join('|')]).toEqual(['', expect.stringContaining('刘洋洋')]);
    expect(r.action.unresolved).toEqual({ person: '刘洋洋' });
  });
  it('模型给的执行人带称谓「刘洋洋老师」→ 留空；「刘洋老师」→ 刘洋', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '整理报表', assignee: '刘洋洋老师', due: '' }) });
    const t = await make('r2-task-title', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给刘洋洋老师整理报表', focus: { tab: 'tasks' } });
    expect(r.action.draft.assigneeId).toBe('');
    expect(r.action.hints.join('|')).toContain('是「刘洋」吗');
    f.set({ route: routeTo('create_task', { title: '整理报表', assignee: '刘洋老师', due: '' }) });
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给刘洋老师整理报表', focus: { tab: 'tasks' } });
    expect(r2.action.draft.assigneeId).toBe('liuyang');
  });
  it('建会议：模型说主持人 / 参会人「刘洋洋」→ 不对成刘洋（主持人先按自己，提示）', async () => {
    const f = fakeLlm({ route: routeTo('create_meeting', {}), 'meeting-draft': () => ({ title: '扩产讨论', time: '明天下午3点', host: '刘洋洋', people: ['刘洋洋'], projects: [] }) });
    const t = await make('r2-meeting-near', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '明天下午3点开个会讨论扩产，刘洋洋主持，叫上刘洋洋', focus: { tab: 'meetings' } });
    expect([r.action?.type, r.action?.draft?.hostId, r.action?.draft?.attendeeIds]).toEqual(['create_meeting', 'linxiao', []]);
    expect(r.action.hints.join('|')).toContain('是「刘洋」吗');
  });
});

describe('2.13.0 复查：只有命令 +「，」后面接着问的仍是问题；「这场 / 这个 + 简称」仍是正在看的那个', () => {
  it.each(['创建任务，交给哪个部门比较好', '新建项目，成员最多能加多少人', '新建会议，参会人最多能选几个'])('模型说问答：「%s」→ 回答，不出卡', async (m) => {
    const r = await routeAssist({ message: m, history: '', context: '', tools: ['ask_overall', 'create_task', 'create_meeting', 'create_project'], llm: async () => JSON.stringify({ tool: 'ask_overall', args: {} }) });
    expect(r.tool).toBe('ask_overall');
  });
  it.each(['新建任务给赵磊：确认供应商是否能按期交货', '建个任务给赵磊，统计各部门报销了多少钱', '新建任务：确认供应商是否能按期交货'])('任务内容带问法的命令仍是要办：「%s」', async (m) => {
    const r = await routeAssist({ message: m, history: '', context: '', tools: ['ask_overall', 'create_task'], llm: async () => JSON.stringify({ tool: 'create_task', args: {} }) });
    expect(r.tool).toBe('create_task');
  });
  it.each([['删除这场周会', 'mt_a2_weekly'], ['删除这个复盘会', 'mt_a2_review'], ['删除这个会', 'mt_a2_weekly'], ['删除本场会议', 'mt_a2_review']])('正在看、模型不可用：「%s」→ %s 的删除卡', async (m, id) => {
    const t = await make(`rc-focus-${m}`, down);
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: m, focus: { meetingId: id } });
    expect([r.action?.type, r.action?.meetingId]).toEqual(['delete_meeting', id]);
  });
  it('点了别的名字仍不用正在看的：看着「A2 试产问题复盘会」说「删除量产导入周会」→ 不是复盘会', async () => {
    const t = await make('rc-other', down);
    const r = await t.call<any>('chenlifeng', 'assist.chat', { message: '删除量产导入周会', focus: { meetingId: 'mt_a2_review' } });
    expect(r.action?.meetingId).not.toBe('mt_a2_review');
  });
});

describe('审查修正：模型给的人名要是原话里说到的；任务名里的数字不算进度', () => {
  it('模型把「刘洋洋」写成「刘洋」→ 不对成刘洋、提示是不是刘洋；原话里没有的名字 → 留空让人选', async () => {
    const f = fakeLlm({ route: routeTo('create_task', { title: '整理报表', assignee: '刘洋', due: '' }) });
    const t = await make('fix-name-model', f.llm);
    const r = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给刘洋洋整理报表', focus: { tab: 'tasks' } });
    expect([r.action.draft.assigneeId, r.action.unresolved]).toEqual(['', { person: '刘洋洋' }]);
    expect(r.action.hints.join('|')).toContain('是「刘洋」吗');
    const r2 = await t.call<any>('linxiao', 'assist.chat', { message: '建个任务给小刘整理报表', focus: { tab: 'tasks' } });
    expect([r2.action.draft.assigneeId, r2.action.unresolved]).toEqual(['', { person: '刘洋' }]);
  });
  it('「『达到80%产能』进度更新为60%」→ 60%', async () => {
    const f = fakeLlm();
    const t = await make('fix-progress-title', f.llm);
    const id = (await t.call<any>('liuyang', 'task.create', { title: '达到80%产能', due: '2026-12-10', deptId: 'd_pur' })).id as string;
    await t.call('zhouting', 'task.accept', { id });
    f.set({ route: routeTo('update_progress') });
    const r = await t.call<any>('zhouting', 'assist.chat', { message: '『达到80%产能』进度更新为60%', focus: { tab: 'home' } });
    expect(r.action).toMatchObject({ type: 'update_progress', taskId: id, percent: 60 });
  });
});
