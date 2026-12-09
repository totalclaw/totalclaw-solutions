/**
 * 会议智能管理 2.1.0 六项需求（用户 2026-12-08）的服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织。
 *
 *   需求 2 解耦：会议可以不挂项目 / 关联多个项目、能改关联；任务可以都不挂、能改关联；方案里逐项选项目；归档规则
 *   需求 4 直接建任务（所有人都能建；也都能建项目）
 *   需求 6 + 三个角色：部门负责人转给员工；员工交的进展要部门负责人审批（通过才生效、完成也要审、驳回要原因）；
 *         部门负责人自己交的直接生效；审批人不在职时由任务负责人审
 *   需求 5 附件：本机文件收进任务附件目录、数量 / 大小 / 链接校验、看得到任务的人才能拿
 *   没挂项目的任务不能升级裁决
 *   需求 3 看板：管理员 / 管理层看全公司，部门负责人看自己负责的部门，员工看不到
 *   需求 1 AI 支持建议：方案里整批 / 单项生成（不保存）、保存和下发时带上；直接建任务时生成
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-v21-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import type { MmNotice, MmTask } from '../../../shared/meetingMgmt/types';
import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-v21-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

function make(dir: string, ext: Partial<MmExternals> = {}) {
  const clock = { now: NOW };
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const base: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    generateSupport: vi.fn(async ({ items }: any) => Object.fromEntries(items.map((x: any) => [x.key, `**任务理解**\n${x.title}\n**怎么做**\n1. 第一步`]))),
  };
  const svc = new MeetingMgmtService({ store, llm: async () => null, emit: () => {}, now: () => clock.now, ext: { ...base, ...ext }, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const task = (id: string): MmTask => store.read().tasks.find((x) => x.id === id)!;
  const notices = (to: string, type?: string): MmNotice[] => store.read().notices.filter((n) => n.to === to && (!type || n.type === type) && !n.id.startsWith('nt_demo'));
  return { svc, store, clock, call, task, notices };
}

/** 一个本机文件（附件用） */
function file(name: string, bytes = 'x'): string {
  const dir = mkdtempSync(join(tmp, 'src-'));
  const p = join(dir, name);
  writeFileSync(p, bytes);
  return p;
}

/** 演示里待确认的方案没指定任务负责人：给它指定一位，返回会议和负责人 */
function planMeeting(t: ReturnType<typeof make>): { m0: any; owner: string } {
  const m0 = t.store.read().meetings.find((x) => x.status === 'plan_confirm' && x.plan?.items.length)!;
  t.store.update((s) => { s.meetings.find((x) => x.id === m0.id)!.plan!.ownerIds = ['linxiao']; });
  return { m0: t.store.read().meetings.find((x) => x.id === m0.id)!, owner: 'linxiao' };
}

describe('需求 2：会议 / 任务 / 项目解耦', () => {
  const t = make('decouple');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('所有人都能建会议、可以不挂项目；不挂项目的会议主持人 / 参会人看得到，按「未挂项目」筛得出来', async () => {
    const m = await t.call<any>('hejing', 'meeting.create', { title: '采购周会', hostId: 'hejing', attendeeIds: ['xuliang'] });
    expect(m.projectIds).toEqual([]);
    expect(m.projectId).toBe('');
    const mine = await t.call<any[]>('xuliang', 'meeting.list', { projectId: '__none__' });
    expect(mine.map((x) => x.id)).toContain(m.id);
    expect(mine.find((x) => x.id === m.id).projectName).toBe('');
    await expect(t.call('qiancheng', 'meeting.get', { id: m.id })).rejects.toThrow('你没有参与这场会议');
    // 不挂项目的会议照常能改、能删
    expect((await t.call<any>('hejing', 'meeting.get', { id: m.id })).projectStatus).toBe('active');
  });

  it('会议可以关联多个项目：两个项目的详情里都有它；只能关联自己所在的项目', async () => {
    const m = await t.call<any>('linxiao', 'meeting.create', { projectIds: ['pj_dfactory', 'pj_a2'], title: '两个项目的联席会', attendeeIds: ['chenlifeng'] });
    expect(m.projectIds).toEqual(['pj_dfactory', 'pj_a2']);
    for (const pid of ['pj_dfactory', 'pj_a2']) {
      const pj = await t.call<any>('linxiao', 'project.get', { id: pid });
      expect(pj.meetings.map((x: any) => x.id)).toContain(m.id);
    }
    const card = (await t.call<any[]>('linxiao', 'meeting.list', {})).find((x) => x.id === m.id);
    expect(card.projectName).toBe('数字化工厂一期、A2 量产导入项目');
    // 钱程不在华东扩产项目里：不能把会议挂过去
    await expect(t.call('qiancheng', 'meeting.create', { projectIds: ['pj_east'], title: 'x', attendeeIds: ['zhaolei'] })).rejects.toThrow('不能关联到这个项目');
  });

  it('会议改关联：主持人 / 创建人 / 管理员能改，别人不行；去掉全部 = 不挂项目', async () => {
    const m = await t.call<any>('linxiao', 'meeting.create', { projectIds: ['pj_dfactory'], title: '改关联用', attendeeIds: ['liuyang'] });
    await expect(t.call('liuyang', 'meeting.projects.set', { id: m.id, projectIds: [] })).rejects.toThrow('只有主持人、创建人或管理员');
    const m2 = await t.call<any>('linxiao', 'meeting.projects.set', { id: m.id, projectIds: ['pj_dfactory', 'pj_east'] });
    expect(m2.projectIds).toEqual(['pj_dfactory', 'pj_east']);
    const m3 = await t.call<any>('linxiao', 'meeting.projects.set', { id: m.id, projectIds: [] });
    expect(m3.projectIds).toEqual([]);
    expect(t.store.read().meetings.find((x) => x.id === m.id)!.projectId).toBe('');
  });

  it('归档：会议关联的项目全部归档才只读；还挂着进行中的项目就照常', async () => {
    const m = await t.call<any>('linxiao', 'meeting.create', { projectIds: ['pj_dfactory', 'pj_east'], title: '归档规则', attendeeIds: ['wugang'] });
    t.store.update((s) => { s.projects.find((p) => p.id === 'pj_east')!.status = 'archived'; });
    expect((await t.call<any>('linxiao', 'meeting.get', { id: m.id })).projectStatus).toBe('active');
    await t.call('linxiao', 'meeting.delete', { id: m.id }).catch((e: Error) => { expect(e.message).toContain('删除'); }); // 关联里有已归档的项目：不让删（规则同原来）
    const only = await t.call<any>('linxiao', 'meeting.create', { projectIds: ['pj_dfactory'], title: '只挂一个', attendeeIds: ['wugang'] });
    t.store.update((s) => { s.meetings.find((x) => x.id === only.id)!.projectIds = ['pj_east']; s.meetings.find((x) => x.id === only.id)!.projectId = 'pj_east'; });
    expect((await t.call<any>('linxiao', 'meeting.get', { id: only.id })).projectStatus).toBe('archived');
    t.store.update((s) => { s.projects.find((p) => p.id === 'pj_east')!.status = 'active'; });
  });

  it('旧数据只有 projectId：读出来自动补成 projectIds', () => {
    t.store.update((s) => { const m = s.meetings[0]!; delete (m as any).projectIds; });
    const fresh = new MeetingMgmtStore(() => join(tmp, 'decouple')).read();
    const m = fresh.meetings[0]!;
    expect(m.projectIds).toEqual(m.projectId ? [m.projectId] : []);
  });
});

describe('需求 2：方案里逐项选项目', () => {
  const t = make('plan-project');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('会议关联多个项目：每项任务归自己选的项目（可以不挂）；选的不是会议关联的项目 → 不让下发', async () => {
    const { m0, owner } = planMeeting(t);
    // 让这场会议同时挂两个项目（主持人改关联）
    t.store.update((s) => { const m = s.meetings.find((x) => x.id === m0.id)!; m.projectIds = [m0.projectId, 'pj_dfactory'].filter((v, i, a) => a.indexOf(v) === i); m.projectId = m.projectIds[0]!; });
    const items = m0.plan!.items.map((it: any, i: number) => ({ ...it, projectId: i === 0 ? '' : i === 1 ? 'pj_dfactory' : undefined }));
    // 选了会议没关联的项目：拒绝
    await t.call(owner, 'meeting.plan.save', { id: m0.id, items: items.map((it: any, i: number) => (i === 0 ? { ...it, projectId: 'pj_a2' === m0.projectId ? 'pj_east' : 'pj_a2' } : it)) });
    await expect(t.call(owner, 'meeting.plan.confirm', { id: m0.id })).rejects.toThrow('不在这场会议关联的项目里');
    await t.call(owner, 'meeting.plan.save', { id: m0.id, items });
    await t.call(owner, 'meeting.plan.confirm', { id: m0.id });
    const tasks = t.store.read().tasks.filter((x) => x.meetingId === m0.id);
    expect(tasks).toHaveLength(items.length);
    const byItem = new Map(tasks.map((x) => [x.planItemId, x]));
    expect(byItem.get(items[0]!.id)!.projectId).toBe('');
    if (items[1]) expect(byItem.get(items[1].id)!.projectId).toBe('pj_dfactory');
    if (items[2]) expect(byItem.get(items[2].id)!.projectId).toBe(m0.projectId);
    // 新任务带上了部门负责人（三个角色）
    for (const x of tasks) expect(x.deptLeadId).toBe(x.assigneeId);
  });
});

describe('需求 4：直接建任务 + 所有人都能建项目', () => {
  const t = make('create');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('员工也能建项目', async () => {
    const p = await t.call<any>('hejing', 'project.create', { name: '何静的小项目', desc: '', ownerId: 'hejing', memberIds: [] });
    expect(p.ownerId).toBe('hejing');
  });

  it('员工直接建任务：不挂项目也不挂会议；不选人就给部门负责人；建的人是任务负责人；对方收到「新任务待接收」', async () => {
    const r = await t.call<any>('hejing', 'task.create', { title: '整理供应商名录', standard: '覆盖前 20 家', due: '2026-11-30', deptId: 'd_pur' });
    const x = t.task(r.id);
    expect(x).toMatchObject({ projectId: '', meetingId: '', planItemId: '', deptId: 'd_pur', assigneeId: 'zhouting', deptLeadId: 'zhouting', status: 'to_accept', createdBy: 'hejing', ownerIds: ['hejing'] });
    expect(t.notices('zhouting', 'task_new')).toHaveLength(1);
    // 看得到：建的人、部门负责人；看不到：无关的人
    await t.call('hejing', 'task.get', { id: r.id });
    await t.call('zhouting', 'task.get', { id: r.id });
    await expect(t.call('qiancheng', 'task.get', { id: r.id })).rejects.toThrow('你没有参与这个任务');
    expect((await t.call<any[]>('hejing', 'task.list', { view: 'all', projectId: '__none__' })).map((y) => y.id)).toContain(r.id);
  });

  it('开始日期（2.1.1）：选了就存在任务上（任务天数按开始到截止算）；不选没有这一项；格式不对、晚于截止都拒绝', async () => {
    const r = await t.call<any>('hejing', 'task.create', { title: '整理供应商名录', due: '2026-12-15', start: '2026-12-08', deptId: 'd_pur' });
    expect(t.task(r.id)).toMatchObject({ start: '2026-12-08', due: '2026-12-15' });
    expect(r.start).toBe('2026-12-08');
    expect((await t.call<any>('zhouting', 'task.get', { id: r.id })).task.start).toBe('2026-12-08');
    const r2 = await t.call<any>('hejing', 'task.create', { title: '不选开始日期', due: '2026-12-15', deptId: 'd_pur' });
    expect('start' in t.task(r2.id)).toBe(false);
    // 当天开始当天截止可以（1 天）
    const r3 = await t.call<any>('hejing', 'task.create', { title: '一天的事', due: '2026-12-15', start: '2026-12-15', deptId: 'd_pur' });
    expect(t.task(r3.id).start).toBe('2026-12-15');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '2026-12-15', start: '2026-12-16', deptId: 'd_pur' })).rejects.toThrow('截止日期不能早于起始日期');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '2026-12-15', start: '下周一', deptId: 'd_pur' })).rejects.toThrow('起始日期请写成');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '2026-12-15', start: '2026-02-30', deptId: 'd_pur' })).rejects.toThrow('起始日期请写成');
  });

  it('校验：名称、日期、部门必填；关联的项目要是自己所在的；手机页不能直接建', async () => {
    await expect(t.call('hejing', 'task.create', { title: '', due: '2026-11-30', deptId: 'd_pur' })).rejects.toThrow('请填写任务名称');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '下周', deptId: 'd_pur' })).rejects.toThrow('截止日期');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '2026-11-30', deptId: 'nope' })).rejects.toThrow('请选择责任部门');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '2026-11-30', deptId: 'd_pur', projectId: 'pj_a2' })).rejects.toThrow('不能关联到这个项目');
    await expect(t.call('hejing', 'task.create', { title: 'x', due: '2026-11-30', deptId: 'd_pur' }, 'mobile')).rejects.toThrow('手机页不能执行');
  });

  it('改任务关联：任务负责人能挂到自己所在的项目 / 会议，也能解除；别人不行', async () => {
    const r = await t.call<any>('linxiao', 'task.create', { title: '挂关联', due: '2026-11-30', deptId: 'd_rd' });
    await expect(t.call('zhaolei', 'task.link', { id: r.id, projectId: 'pj_dfactory' })).rejects.toThrow('只有任务负责人');
    const v = await t.call<any>('linxiao', 'task.link', { id: r.id, projectId: 'pj_dfactory', meetingId: 'mt_df_kickoff' });
    expect(v).toMatchObject({ projectId: 'pj_dfactory', meetingId: 'mt_df_kickoff', projectName: '数字化工厂一期' });
    expect(t.store.read().projects.find((p) => p.id === 'pj_dfactory')!.memberIds).toContain('zhaolei');
    expect((await t.call<any>('linxiao', 'task.link', { id: r.id, projectId: '', meetingId: '' }))).toMatchObject({ projectId: '', meetingId: '' });
  });
});

describe('三个角色 + 需求 6 进展审批 + 需求 5 附件', () => {
  const t = make('review');
  let id = '';
  beforeAll(async () => {
    await t.call('linxiao', 'boot');
    id = (await t.call<any>('liuyang', 'task.create', { title: '核对来料检验记录', due: '2026-12-10', deptId: 'd_pur' })).id;
    await t.call('zhouting', 'task.accept', { id });
  });

  it('部门负责人转给员工：只换执行人，部门和部门负责人不变；员工不能再往下转', async () => {
    const v = await t.call<any>('zhouting', 'task.assign', { id, assigneeId: 'hejing' });
    expect(v).toMatchObject({ assigneeId: 'hejing', deptLeadId: 'zhouting', deptId: 'd_pur', status: 'to_accept' });
    await t.call('hejing', 'task.accept', { id });
    await expect(t.call('hejing', 'task.assign', { id, assigneeId: 'xuliang' })).rejects.toThrow('只有部门负责人或任务负责人');
    const g = await t.call<any>('hejing', 'task.get', { id });
    expect(g.roles).toEqual({ ownerIds: ['liuyang'], deptLeadId: 'zhouting', executorId: 'hejing' });
    expect(g.review).toEqual({ needed: true, reviewerIds: ['zhouting'] });
  });

  it('员工交进展（带附件和链接）：进度先不变、存成待审批；审批人收到通知和待办；员工自己不能审', async () => {
    const img = file('现场.png', 'PNGDATA');
    const doc = file('记录.xlsx', 'XLSX');
    const v = await t.call<any>('hejing', 'task.progress', { id, percent: 40, note: '核了一半', files: [img, doc], links: ['https://example.com/a'] });
    expect(v.percent).toBe(0);
    expect(v.status).toBe('not_started');
    expect(v.pendingReview).toBe(true);
    const p = t.task(id).pendingProgress!;
    expect(p).toMatchObject({ by: 'hejing', kind: 'progress', percent: 40, note: '核了一半', links: ['https://example.com/a'] });
    expect(p.attachments.map((a) => [a.name, a.kind])).toEqual([['现场.png', 'image'], ['记录.xlsx', 'file']]);
    // 文件进了任务附件目录，文件名换成编号（不是原名，拼不出目录外的路径）
    for (const a of p.attachments) {
      expect(a.file).not.toContain('现场');
      const r = await t.call<any>('zhouting', 'task.attachment', { id, fileId: a.id });
      expect(existsSync(r.path)).toBe(true);
      expect(r.path).toContain(join('task-files', id));
    }
    expect(readFileSync((await t.call<any>('liuyang', 'task.attachment', { id, fileId: p.attachments[0]!.id })).path, 'utf8')).toBe('PNGDATA');
    await expect(t.call('qiancheng', 'task.attachment', { id, fileId: p.attachments[0]!.id })).rejects.toThrow('你没有参与这个任务');
    expect(t.notices('zhouting', 'progress_review')).toHaveLength(1);
    expect((await t.call<any>('zhouting', 'home.get')).todos.some((x: any) => x.type === 'review_progress' && x.link.id === id)).toBe(true);
    expect((await t.call<any>('hejing', 'task.get', { id })).can.approveProgress).toBe(false);
    expect((await t.call<any>('zhouting', 'task.get', { id })).can.approveProgress).toBe(true);
    await expect(t.call('hejing', 'task.progress.review', { id, decision: 'approve' })).rejects.toThrow('只有部门负责人可以审批');
    // 任务负责人收到的是生效后的进度通知：现在还没有（「任务已指派」也是这个类型，按标题区分）
    expect(t.notices('liuyang', 'task_progress').filter((n) => n.link.id === id && n.title.startsWith('任务进度更新'))).toHaveLength(0);
  });

  it('驳回要写原因；驳回后任务不变，员工收到原因', async () => {
    await expect(t.call('zhouting', 'task.progress.review', { id, decision: 'reject', reason: ' ' })).rejects.toThrow('请写明驳回原因');
    await t.call('zhouting', 'task.progress.review', { id, decision: 'reject', reason: '缺第二批的记录' });
    const x = t.task(id);
    expect(x.pendingProgress).toBeUndefined();
    expect(x.percent).toBe(0);
    expect(x.rejectedProgress!.at(-1)!.review).toMatchObject({ result: 'rejected', by: 'zhouting', reason: '缺第二批的记录' });
    expect(t.notices('hejing', 'progress_result').at(-1)!.summary).toContain('缺第二批的记录');
  });

  it('再交、通过：按提交的内容生效，记录带附件、链接和审批人；任务负责人收到进度通知', async () => {
    await t.call('hejing', 'task.progress', { id, percent: 60, note: '补齐了', links: ['https://example.com/b'] });
    await t.call('zhouting', 'task.progress.review', { id, decision: 'approve' });
    const x = t.task(id);
    expect(x).toMatchObject({ percent: 60, status: 'in_progress' });
    expect(x.progressLog.at(-1)).toMatchObject({ by: 'hejing', percent: 60, note: '补齐了', links: ['https://example.com/b'], review: { result: 'approved', by: 'zhouting' } });
    expect(t.notices('liuyang', 'task_progress').filter((n) => n.link.id === id && n.title.startsWith('任务进度更新')).at(-1)!.summary).toContain('60%');
    expect(t.notices('hejing', 'progress_result').at(-1)!.title).toContain('进展已通过');
  });

  it('标记完成也要审批：通过后才算完成', async () => {
    await t.call('hejing', 'task.complete', { id, note: '全部核完' });
    expect(t.task(id).status).toBe('in_progress');
    expect(t.task(id).pendingProgress!.kind).toBe('complete');
    await t.call('zhouting', 'task.progress.review', { id, decision: 'approve' });
    expect(t.task(id)).toMatchObject({ status: 'done', percent: 100 });
    expect(t.notices('liuyang', 'task_done').some((n) => n.link.id === id)).toBe(true);
  });

  it('部门负责人自己做（没转给员工）：交的进展直接生效', async () => {
    const id2 = (await t.call<any>('liuyang', 'task.create', { title: '询价', due: '2026-12-10', deptId: 'd_pur' })).id;
    await t.call('zhouting', 'task.accept', { id: id2 });
    expect((await t.call<any>('zhouting', 'task.get', { id: id2 })).review.needed).toBe(false);
    const v = await t.call<any>('zhouting', 'task.progress', { id: id2, percent: 30, note: '' });
    expect(v.percent).toBe(30);
    expect(t.task(id2).pendingProgress).toBeUndefined();
  });

  it('部门负责人离职了：由任务负责人审', async () => {
    const id3 = (await t.call<any>('liuyang', 'task.create', { title: '对账', due: '2026-12-10', deptId: 'd_pur' })).id;
    await t.call('zhouting', 'task.accept', { id: id3 });
    await t.call('zhouting', 'task.assign', { id: id3, assigneeId: 'xuliang' });
    await t.call('xuliang', 'task.accept', { id: id3 });
    t.store.update((s) => { s.org.people.find((p) => p.id === 'zhouting')!.left = true; });
    await t.call('xuliang', 'task.progress', { id: id3, percent: 50, note: '' });
    expect((await t.call<any>('xuliang', 'task.get', { id: id3 })).review.reviewerIds).toEqual(['liuyang']);
    await t.call('liuyang', 'task.progress.review', { id: id3, decision: 'approve' });
    expect(t.task(id3).percent).toBe(50);
    t.store.update((s) => { s.org.people.find((p) => p.id === 'zhouting')!.left = false; });
  });

  it('附件和链接的限制：超过 10 个、单个超过 50MB、不是 http(s) 的链接都不收，也不会留下文件', async () => {
    const id4 = (await t.call<any>('liuyang', 'task.create', { title: '附件限制', due: '2026-12-10', deptId: 'd_rd' })).id;
    await t.call('zhaolei', 'task.accept', { id: id4 });
    const eleven = Array.from({ length: 11 }, (_, i) => file(`f${i}.txt`));
    await expect(t.call('zhaolei', 'task.progress', { id: id4, percent: 10, note: '', files: eleven })).rejects.toThrow('最多 10 个附件');
    const big = file('big.bin');
    truncateSync(big, 50 * 1024 * 1024 + 1);
    await expect(t.call('zhaolei', 'task.progress', { id: id4, percent: 10, note: '', files: [big] })).rejects.toThrow('不超过 50MB');
    await expect(t.call('zhaolei', 'task.progress', { id: id4, percent: 10, note: '', links: ['javascript:alert(1)'] })).rejects.toThrow('http');
    await expect(t.call('zhaolei', 'task.progress', { id: id4, percent: 10, note: '', files: [file('ok.txt')], links: ['not a url'] })).rejects.toThrow('链接格式不对');
    const dir = t.store.taskFilesDir(id4);
    expect(require('node:fs').readdirSync(dir)).toEqual([]);
    expect(t.task(id4).percent).toBe(0);
  });
});

describe('没挂项目的任务不能升级裁决', () => {
  const t = make('escalate');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('任务负责人驳回就是最终结果：没有「提交裁决」，硬调也拒绝', async () => {
    const id = (await t.call<any>('liuyang', 'task.create', { title: '不挂项目', due: '2026-12-10', deptId: 'd_rd' })).id;
    await t.call('zhaolei', 'task.objection.raise', { id, target: 'time', reason: '人手不够', suggestion: '延期一周', suggestedDue: '2026-12-17' });
    await t.call('liuyang', 'task.objection.review', { id, decision: 'reject', note: '先按原计划' });
    const g = await t.call<any>('zhaolei', 'task.get', { id });
    expect(g.project).toBeNull();
    expect(g.can.reply).toBe(true);
    expect(g.can.escalate).toBe(false);
    await expect(t.call('zhaolei', 'task.objection.reply', { id, decision: 'escalate' })).rejects.toThrow('不能提交裁决');
    await t.call('zhaolei', 'task.objection.reply', { id, decision: 'accept' });
  });
});

describe('需求 3：看板', () => {
  const t = make('board');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('管理员看全公司；部门负责人只看自己部门；员工看不到；管理层也看全公司', async () => {
    const all = await t.call<any>('linxiao', 'board.get', {});
    expect(all.scope).toMatchObject({ all: true });
    const pur = await t.call<any>('zhouting', 'board.get', {});
    expect(pur.depts.map((d: any) => d.deptId)).toEqual(['d_pur']);
    expect(pur.tasks.every((x: any) => x.deptId === 'd_pur')).toBe(true);
    await expect(t.call('hejing', 'board.get', {})).rejects.toThrow('没有看板的查看权限');
    expect((await t.call<any>('hejing', 'boot')).me.canSeeBoard).toBe(false);
    await t.call('linxiao', 'settings.save', { patch: { managerIds: ['hejing'] } });
    expect((await t.call<any>('hejing', 'boot')).me).toMatchObject({ isManager: true, canSeeBoard: true });
    expect((await t.call<any>('hejing', 'board.get', {})).scope).toMatchObject({ all: true });
    await expect(t.call('linxiao', 'board.get', {}, 'mobile')).rejects.toThrow('手机页不能执行');
  });

  it('待审批的进展计入看板', async () => {
    const id = (await t.call<any>('liuyang', 'task.create', { title: '看板待审批', due: '2026-12-10', deptId: 'd_pur' })).id;
    await t.call('zhouting', 'task.accept', { id });
    await t.call('zhouting', 'task.assign', { id, assigneeId: 'hejing' });
    await t.call('hejing', 'task.accept', { id });
    const before = (await t.call<any>('zhouting', 'board.get', {})).overview;
    await t.call('hejing', 'task.progress', { id, percent: 20, note: '' });
    const after = (await t.call<any>('zhouting', 'board.get', {})).overview;
    expect(JSON.stringify(after)).not.toBe(JSON.stringify(before));
  });
});

describe('需求 1：AI 任务理解与支持建议', () => {
  const t = make('support');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('方案里整批 / 单项生成：只返回建议、不保存；保存方案和下发时带上', async () => {
    const { m0, owner } = planMeeting(t);
    const r = await t.call<any>(owner, 'meeting.plan.support', { id: m0.id });
    expect(Object.keys(r.supports).sort()).toEqual(m0.plan!.items.map((x: any) => x.id).sort());
    expect(r.missing).toEqual([]);
    expect(t.store.read().meetings.find((x) => x.id === m0.id)!.plan!.items.every((x) => !x.support)).toBe(true);
    const one = await t.call<any>(owner, 'meeting.plan.support', { id: m0.id, ids: [m0.plan!.items[0]!.id] });
    expect(Object.keys(one.supports)).toEqual([m0.plan!.items[0]!.id]);
    await expect(t.call('qiancheng', 'meeting.plan.support', { id: m0.id })).rejects.toThrow('只有任务负责人');
    const items = m0.plan!.items.map((x: any) => ({ ...x, support: r.supports[x.id] }));
    await t.call(owner, 'meeting.plan.save', { id: m0.id, items });
    await t.call(owner, 'meeting.plan.confirm', { id: m0.id });
    const tasks = t.store.read().tasks.filter((x) => x.meetingId === m0.id);
    expect(tasks.every((x) => x.support && x.support.includes('**任务理解**'))).toBe(true);
    expect((await t.call<any>(tasks[0]!.assigneeId, 'task.get', { id: tasks[0]!.id })).task.support).toContain('怎么做');
  });

  it('直接建任务时生成：返回文字；AI 没出结果时说清楚', async () => {
    expect((await t.call<any>('hejing', 'task.support.generate', { title: '盘点仓库', deptId: 'd_pur' })).support).toContain('盘点仓库');
    const t2 = make('support-empty', { generateSupport: vi.fn(async () => ({})) });
    await t2.call('linxiao', 'boot');
    await expect(t2.call('hejing', 'task.support.generate', { title: '盘点仓库' })).rejects.toThrow('AI 没有生成出建议');
  });
});
