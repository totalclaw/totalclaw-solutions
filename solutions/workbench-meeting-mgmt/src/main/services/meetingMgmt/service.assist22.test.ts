/**
 * 会议智能管理 2.2.0「智能体助手」服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织，假模型（按提示词第一行分流）。
 *
 *   - 每个 assist.* 的权限：和对应的原动作一样（能做的能用、不能做的不能用）
 *   - 只读：每次调用前后 state.json 和内存里的数据一字不差
 *   - 手机页：看板问答、企微智能机器人配置只在电脑端；进展草稿等手机页能用
 *   - followup.nudge 带一句话：接在通知摘要后面，冷却不变
 *   - wecom.bot.*：只有管理员；Secret 不回传；按配置启停（注入假的机器人，不联网）
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-a22-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MM_NUDGE_COOLDOWN_MS, type MmNotice } from '../../../shared/meetingMgmt/types';
import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';
import type { WecomBotBridgeDeps } from './wecomBotBridge';
import type { MmLlm } from './llm';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-a22-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** 提示词里第 1 段原话的开头几个字（假模型拿来当「逐字引用」） */
function quoteOfFirstSeg(prompt: string): string {
  const m = /^#1 \[[\d:]+\] (?:[^:\n]{1,20}: )?(.{2,8})/m.exec(prompt);
  return m ? m[1]! : '';
}

/** 假模型：按第一行【会议助手:kind】分流回 JSON；记下每次的提示词 */
function routerLlm(over: Record<string, (prompt: string) => unknown> = {}): { llm: MmLlm; prompts: string[] } {
  const prompts: string[] = [];
  const replies: Record<string, (prompt: string) => unknown> = {
    'progress-draft': () => ({ percent: 70, note: '检测车间需求基本确认完了。', complete: false, hints: [] }),
    'progress-check': () => ({ items: [{ no: 1, verdict: 'met', evidence: '检测车间需求已确认' }], summary: '', rejectDraft: '' }),
    'speaker-brief': (p) => ({ points: [{ text: '我说了范围的建议。', cites: [{ seg: 1, quote: quoteOfFirstSeg(p) }] }], assigned: [], suspicious: [] }),
    'minutes-ask': (p) => ({ answer: '会上定了上线范围。', cites: [{ seg: 1, quote: quoteOfFirstSeg(p) }], noAnswer: false }),
    'review-precheck': () => ({ items: [{ kind: 'decision_no_owner', text: '有一条决议没写谁负责。', segs: [1], decision: 1 }] }),
    'objection-brief': (p) => ({ background: '会上要求提前锁定芯片货源。', cites: [{ seg: 1, quote: quoteOfFirstSeg(p) }], objection: '交期赶不上，申请推迟。', adoptDraft: '同意调整。', rejectDraft: '维持原截止日。' }),
    'followup-risk': () => ({ items: {} }),
    'meeting-draft': () => ({ title: '数字化工厂周会', time: '明天下午三点', host: '', people: ['赵磊'], projects: ['数字化工厂'] }),
    'board-ask': () => ({ answer: '看板上有任务在办。', tasks: ['T1'], depts: ['D1'] }),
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

function make(dir: string, o: { llm?: MmLlm; ext?: Partial<MmExternals> } = {}) {
  const clock = { now: NOW };
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const base: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    readAttachmentText: async (path) => readFileSync(path, 'utf8'),
    // 默认的机器人工厂会真的连企微：这里一律换成什么都不做的假的
    createWecomBot: () => ({ start: () => {}, stop: async () => {} }),
  };
  const llm = o.llm ?? routerLlm().llm;
  const svc = new MeetingMgmtService({ store, llm, emit: () => {}, now: () => clock.now, ext: { ...base, ...(o.ext || {}) }, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> => svc.dispatch(actor, action, payload, origin) as Promise<R>;
  const snap = (): { file: string; mem: string } => ({ file: readFileSync(store.statePath(), 'utf8'), mem: JSON.stringify(store.read()) });
  const notices = (to: string, type?: string): MmNotice[] => store.read().notices.filter((n) => n.to === to && (!type || n.type === type) && !n.id.startsWith('nt_demo'));
  return { svc, store, clock, call, snap, notices };
}

const K1 = 'mt_df_kickoff_k1'; // 周婷 · 异议在裁决（项目负责人林晓），任务负责人刘洋
const K2 = 'mt_df_kickoff_k2'; // 赵磊（研发部负责人）· 进行中 60%，任务负责人刘洋
const K3 = 'mt_df_kickoff_k3'; // 林晓 · 进行中 30% 已逾期，任务负责人刘洋
const A2K3 = 'mt_a2_kickoff_k3'; // 吴刚 · 未开始
const A2K4 = 'mt_a2_kickoff_k4'; // 孙浩 · 变更申请在复核（任务负责人陈立峰）

describe('assist.*：权限和对应的原动作一样', () => {
  const t = make('perm');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('进展草稿：执行人能用（手机页也能）；任务负责人 / 管理员不是执行人不能用；未开始的任务也能直接标记完成（2.16.0）', async () => {
    const d = await t.call<any>('zhaolei', 'assist.progress.draft', { taskId: K2, text: '检测车间需求确认了七成' });
    expect(d).toMatchObject({ percent: 70, complete: false });
    // 话里明说的数盖过 AI 估的（假模型恒回 70）
    const m = await t.call<any>('zhaolei', 'assist.progress.draft', { taskId: K2, text: '检测车间需求确认了八成' }, 'mobile');
    expect(m.percent).toBe(80);
    for (const who of ['liuyang', 'linxiao']) {
      await expect(t.call(who, 'assist.progress.draft', { taskId: K2, text: '做完了' })).rejects.toThrow('你现在不能更新这个任务的进度');
    }
    await expect(t.call('qiancheng', 'assist.progress.draft', { taskId: K2, text: '做完了' })).rejects.toThrow('你没有参与这个任务');
    expect(await t.call<any>('wugang', 'assist.progress.draft', { taskId: A2K3, text: '做完了', kind: 'complete' })).toMatchObject({ percent: 100, complete: true });
    expect((await t.call<any>('wugang', 'assist.progress.draft', { taskId: A2K3, text: '排产计划出了初稿' })).complete).toBe(false);
    await expect(t.call('zhaolei', 'assist.progress.draft', { taskId: K2, text: '   ' })).rejects.toThrow('请先说一句进展');
  });

  it('核对最近一次进展：任务负责人或审批人能用，执行人自己不能', async () => {
    const r = await t.call<any>('liuyang', 'assist.progress.check', { taskId: K2 });
    expect(r.items.length).toBeGreaterThan(0);
    await expect(t.call('zhaolei', 'assist.progress.check', { taskId: K2 })).rejects.toThrow('只有任务负责人或审批人可以核对进展');
    await expect(t.call('liuyang', 'assist.progress.check', { taskId: A2K3 })).rejects.toThrow('你没有参与这个任务');
  });

  it('发言摘要：看得到会议、会上有本人发言的人能用；只把本人的发言交给 AI', async () => {
    const { llm, prompts } = routerLlm();
    const x = make('brief', { llm });
    await x.call('linxiao', 'boot');
    const b = await x.call<any>('zhaolei', 'assist.meeting.brief', { id: 'mt_df_weekly' });
    expect(b.points).toHaveLength(1);
    expect(b.points[0].citations[0].segmentId).toBe('mt_df_weekly_g2');
    const prompt = prompts.find((p) => p.startsWith('【会议助手:speaker-brief】'))!;
    expect(prompt).toContain('仓储模块的接口还没联调完');
    expect(prompt).not.toContain('工艺部同意');
    expect(prompt).not.toContain('今天过三件事');
    await expect(x.call('lina', 'assist.meeting.brief', { id: 'mt_df_weekly' })).rejects.toThrow('这场会议里没有你的发言');
    await expect(x.call('qiancheng', 'assist.meeting.brief', { id: 'mt_df_weekly' })).rejects.toThrow('你没有参与这场会议');
  });

  it('问纪要：看得到会议的人能用（手机页也能），回答带核对过的引用', async () => {
    const r = await t.call<any>('zhaolei', 'assist.meeting.ask', { id: 'mt_df_weekly', question: '上线范围怎么定的？', history: [{ q: '谁主持的', a: '林晓' }] }, 'mobile');
    expect(r.noAnswer).toBe(false);
    expect(r.citations[0].segmentId).toMatch(/^mt_df_weekly_g\d+$/);
    await expect(t.call('qiancheng', 'assist.meeting.ask', { id: 'mt_df_weekly', question: '范围？' })).rejects.toThrow('你没有参与这场会议');
    await expect(t.call('zhaolei', 'assist.meeting.ask', { id: 'mt_df_weekly', question: ' ' })).rejects.toThrow('请输入问题');
  });

  it('终审前检查：只有主持人、只在纪要等终审时', async () => {
    const r = await t.call<any>('linxiao', 'assist.meeting.precheck', { id: 'mt_df_weekly' });
    expect(r.items).toEqual([{ kind: 'decision_no_owner', text: '有一条决议没写谁负责。', segmentIds: ['mt_df_weekly_g1'], decisionId: 'mt_df_weekly_d1' }]);
    await expect(t.call('zhaolei', 'assist.meeting.precheck', { id: 'mt_df_weekly' })).rejects.toThrow('只有主持人可以终审纪要');
    await expect(t.call('linxiao', 'assist.meeting.precheck', { id: 'mt_df_kickoff' })).rejects.toThrow('不能做终审检查');
    await expect(t.call('chenlifeng', 'assist.meeting.precheck', { id: 'mt_a2_review' })).rejects.toThrow('不能做终审检查');
  });

  it('异议材料：复核 / 回应 / 裁决的人能用；背景引用来自任务来源会议的决议原话；影响由代码算', async () => {
    const r = await t.call<any>('linxiao', 'assist.objection.brief', { taskId: K1 });
    expect(r.backgroundCitations[0].segmentId).toBe('mt_df_kickoff_g3');
    expect(r.impact.join('\n')).toContain('推迟 5 天');
    expect(r.impact.join('\n')).toContain('周婷手上还有 1 项其他任务在办');
    expect(r.adoptDraft).toBe('同意调整。');
    // 刘洋是任务负责人，但异议已经到裁决这一步，不归他处理
    await expect(t.call('liuyang', 'assist.objection.brief', { taskId: K1 })).rejects.toThrow('只有处理这个异议的人可以查看异议材料');
    expect((await t.call<any>('chenlifeng', 'assist.objection.brief', { taskId: A2K4 })).objection).toBeTruthy();
    await expect(t.call('sunhao', 'assist.objection.brief', { taskId: A2K4 })).rejects.toThrow('只有处理这个异议的人可以查看异议材料');
    await expect(t.call('zhaolei', 'assist.objection.brief', { taskId: K2 })).rejects.toThrow('只有处理这个异议的人可以查看异议材料');
  });

  it('异议材料里「执行人手上还有几项任务」只数看材料的人本来就看得到的', async () => {
    const before = (await t.call<any>('chenlifeng', 'assist.objection.brief', { taskId: A2K4 })).impact.join('\n');
    // 给孙浩加一项陈立峰看不到的任务（挂在数字化工厂一期的一份拷贝，负责人换成刘洋）
    const hiddenId = 'hidden_extra_for_sunhao';
    t.store.update((st) => {
      const src = st.tasks.find((x) => x.id === K2)!;
      st.tasks.push({ ...JSON.parse(JSON.stringify(src)), id: hiddenId, assigneeId: 'sunhao', ownerId: 'liuyang', ownerIds: ['liuyang'], status: 'in_progress', objection: undefined });
    });
    await expect(t.call('chenlifeng', 'task.get', { id: hiddenId })).rejects.toThrow();
    const after = (await t.call<any>('chenlifeng', 'assist.objection.brief', { taskId: A2K4 })).impact.join('\n');
    expect(after).toBe(before);
    t.store.update((st) => { st.tasks = st.tasks.filter((x) => x.id !== hiddenId); });
  });

  it('风险提醒：只看我是任务负责人、别人在做的；按风险排；带上能直接催办的待跟进 id', async () => {
    const r = await t.call<any>('liuyang', 'assist.followup.risk', {}, 'mobile');
    expect(r.items.map((x: any) => x.taskId)).toEqual([K1, K3, K2]);
    const k3 = r.items.find((x: any) => x.taskId === K3);
    expect(k3.facts).toContain('已逾期 2 天');
    expect(k3.followupId).toBe(`task_overdue:${K3}`);
    expect(k3.message).toContain('林晓');
    expect((await t.call<any>('qiancheng', 'assist.followup.risk', {})).items).toEqual([]);
  });

  it('一句话建会议：认人、认我能关联的项目、带上上次会议没做完的任务', async () => {
    const d = await t.call<any>('linxiao', 'assist.meeting.draft', { text: '明天下午三点和赵磊开数字化工厂周会' }, 'mobile');
    expect(d).toMatchObject({ title: '数字化工厂周会', time: new Date(2026, 10, 17, 15).getTime(), hostId: 'linxiao', attendeeIds: ['zhaolei'], projectIds: ['pj_dfactory'] });
    expect(d.carryOver.map((x: any) => x.taskId)).toEqual([K1, K2, K3]);
    // 钱程不在这个项目里：不给关联，提示一句
    const q = await t.call<any>('qiancheng', 'assist.meeting.draft', { text: '明天下午三点和赵磊开数字化工厂周会' });
    expect(q.projectIds).toEqual([]);
    expect(q.carryOver).toEqual([]);
    expect(q.hints.join()).toContain('数字化工厂');
  });

  it('看板问答：和看板同一个范围；手机页不能用', async () => {
    const r = await t.call<any>('linxiao', 'assist.board.ask', { question: '现在情况怎么样？' });
    expect(r.answer).toBe('看板上有任务在办。');
    expect(r.taskIds).toHaveLength(1);
    expect(r.deptIds).toHaveLength(1);
    await expect(t.call('qiancheng', 'assist.board.ask', { question: '怎么样？' })).rejects.toThrow('你没有看板的查看权限');
    await expect(t.call('linxiao', 'assist.board.ask', { question: '怎么样？' }, 'mobile')).rejects.toThrow('手机页不能执行这个操作');
    // 部门负责人只看自己部门的
    const z = await t.call<any>('zhaolei', 'assist.board.ask', { question: '研发部怎么样？' });
    const s = t.store.read();
    for (const id of z.taskIds) expect(s.tasks.find((x) => x.id === id)!.deptId).toBe('d_rd');
  });
});

describe('待审批进展的核对', () => {
  const t = make('check');
  beforeAll(async () => {
    await t.call('linxiao', 'boot');
    // 赵磊把任务转给黄海，黄海交了一条进展在等赵磊审批（带一个文档附件和一张图）
    const dir = t.store.taskFilesDir(K2);
    writeFileSync(join(dir, 'a1.txt'), '检测车间需求已确认，双方已签字。');
    writeFileSync(join(dir, 'a2.png'), 'png');
    t.store.update((s) => {
      const k = s.tasks.find((x) => x.id === K2)!;
      k.assigneeId = 'huanghai';
      k.deptLeadId = 'zhaolei';
      k.pendingProgress = {
        id: 'pg_x', at: NOW - 3600_000, by: 'huanghai', kind: 'progress', status: 'in_progress', percent: 80, note: '需求确认书已提交', links: [],
        attachments: [
          { id: 'a1', name: '需求确认书.txt', size: 40, kind: 'file', file: 'a1.txt' },
          { id: 'a2', name: '签字照片.png', size: 3, kind: 'image', file: 'a2.png' },
        ],
      } as any;
    });
  });

  it('审批人能核对那条待审批的进展；附件内容交给 AI，图片列为读不出', async () => {
    const { llm, prompts } = routerLlm();
    const x = make('check', { llm });
    const r = await x.call<any>('zhaolei', 'assist.progress.check', { taskId: K2, submissionId: 'pg_x' });
    expect(r.items[0]).toMatchObject({ verdict: 'met', evidence: '检测车间需求已确认' });
    expect(r.unreadable).toEqual(['签字照片.png']);
    expect(prompts[0]).toContain('双方已签字');
    // 任务负责人不是这条进展的审批人
    await expect(x.call('liuyang', 'assist.progress.check', { taskId: K2, submissionId: 'pg_x' })).rejects.toThrow('只有审批人可以核对待审批的进展');
    await expect(x.call('zhaolei', 'assist.progress.check', { taskId: K2, submissionId: 'pg_old' })).rejects.toThrow('这条进展已经处理过了');
  });
});

describe('只读：每个 assist 调用前后数据一字不差', () => {
  const t = make('readonly');
  beforeAll(async () => {
    await t.call('linxiao', 'boot');
    writeFileSync(join(t.store.taskFilesDir(K2), 'a1.txt'), '检测车间需求已确认');
    t.store.update((s) => {
      const k = s.tasks.find((x) => x.id === K2)!;
      k.progressLog[k.progressLog.length - 1]!.attachments = [{ id: 'a1', name: '确认书.txt', size: 10, kind: 'file', file: 'a1.txt' }];
    });
  });

  const cases: Array<[actor: string, action: string, payload: Record<string, unknown>]> = [
    ['zhaolei', 'assist.progress.draft', { taskId: K2, text: '检测车间需求确认了七成' }],
    ['zhaolei', 'assist.progress.draft', { taskId: K2, text: '全部做完了', kind: 'complete' }],
    ['liuyang', 'assist.progress.check', { taskId: K2 }],
    ['zhaolei', 'assist.meeting.brief', { id: 'mt_df_weekly' }],
    ['zhaolei', 'assist.meeting.ask', { id: 'mt_df_weekly', question: '上线范围怎么定的？' }],
    ['linxiao', 'assist.meeting.precheck', { id: 'mt_df_weekly' }],
    ['linxiao', 'assist.objection.brief', { taskId: K1 }],
    ['liuyang', 'assist.followup.risk', {}],
    ['liuyang', 'assist.followup.draft', { id: `task_overdue:${K3}` }],
    ['linxiao', 'assist.meeting.draft', { text: '明天下午三点和赵磊开数字化工厂周会' }],
    ['linxiao', 'assist.board.ask', { question: '现在情况怎么样？' }],
  ];
  for (const [actor, action, payload] of cases) {
    it(`${action}（${actor}）不改数据`, async () => {
      const before = t.snap();
      await t.call(actor, action, payload);
      expect(t.snap()).toEqual(before);
    });
  }

  it('AI 不可用：草稿 / 风险 / 终审检查 / 建会议给代码算的部分，其余说「AI 暂时不可用」；也不改数据', async () => {
    const x = make('readonly', { llm: async () => null });
    const before = x.snap();
    expect((await x.call<any>('zhaolei', 'assist.progress.draft', { taskId: K2, text: '确认了七成' })).percent).toBe(70);
    expect((await x.call<any>('liuyang', 'assist.followup.risk', {})).items[0].reason).toBe('');
    // 2.4.2 催办草稿：判断留空，话术用模板（点名执行人、带上代码算的事实）
    const nd = await x.call<any>('liuyang', 'assist.followup.draft', { id: `task_overdue:${K3}` });
    expect(nd.reason).toBe('');
    expect(nd.message).toContain('林晓你好');
    expect(nd.message).toContain('已逾期 2 天');
    expect((await x.call<any>('linxiao', 'assist.meeting.precheck', { id: 'mt_df_weekly' })).items).toEqual([]);
    expect((await x.call<any>('linxiao', 'assist.meeting.draft', { text: '明天下午3点和赵磊开会' })).attendeeIds).toEqual(['zhaolei']);
    for (const [actor, action, payload] of [
      ['liuyang', 'assist.progress.check', { taskId: K2 }],
      ['zhaolei', 'assist.meeting.brief', { id: 'mt_df_weekly' }],
      ['zhaolei', 'assist.meeting.ask', { id: 'mt_df_weekly', question: '范围？' }],
      ['linxiao', 'assist.objection.brief', { taskId: K1 }],
      ['linxiao', 'assist.board.ask', { question: '怎么样？' }],
    ] as const) {
      await expect(x.call(actor, action, payload)).rejects.toThrow('AI 暂时不可用，请稍后再试');
    }
    expect(x.snap()).toEqual(before);
  });
});

describe('assist.followup.draft：首页点「催办」时 AI 起草的话（2.4.2）', () => {
  const reply = { reason: '已经逾期 2 天，还没有新进展。', message: '林晓你好，这条任务已逾期 2 天，麻烦抽空更新一下进度。' };
  const { llm, prompts } = routerLlm({ 'followup-nudge': () => reply });
  const t = make('nudge-draft', { llm });
  beforeAll(async () => { await t.call('linxiao', 'boot'); });
  const followupsOf = async (who: string): Promise<any[]> => (await t.call<any>(who, 'home.get')).followups;

  it('身份无效（没选身份 / 不在名单里）先拦下，和催办一样，不去调模型', async () => {
    const before = prompts.length;
    await expect(t.call(null as unknown as string, 'assist.followup.draft', { id: `task_overdue:${K3}` })).rejects.toThrow('当前身份无效');
    await expect(t.call('nobody_here', 'assist.followup.draft', { id: `task_overdue:${K3}` })).rejects.toThrow('当前身份无效');
    expect(prompts.length).toBe(before);
  });

  it('只能起草自己待跟进里现有的那件事（和催办同一条规则、同样的报错）；任务类的事实和风险提醒同一套算法', async () => {
    const fu = (await followupsOf('liuyang')).find((f) => f.link.id === K3);
    expect(fu.id).toBe(`task_overdue:${K3}`);
    const d = await t.call<any>('liuyang', 'assist.followup.draft', { id: fu.id });
    expect(d).toEqual({ followupId: fu.id, facts: expect.arrayContaining(['已逾期 2 天']), reason: reply.reason, message: reply.message });
    const p = prompts.filter((x) => x.startsWith('【会议助手:followup-nudge】')).at(-1)!;
    expect(p).toContain(fu.title);
    expect(p).toContain('林晓');
    expect(p).toContain('已逾期 2 天');
    expect(p).toContain('past its due date');
    await expect(t.call('qiancheng', 'assist.followup.draft', { id: fu.id })).rejects.toThrow('这件事已经处理完或不归你跟进了');
    await expect(t.call('liuyang', 'assist.followup.draft', { id: 'task_overdue:nope' })).rejects.toThrow('这件事已经处理完或不归你跟进了');
  });

  it('不是任务的待跟进（发言确认 / 方案确认）：事实就是列表上的「已等待 N 天」，要对方做什么按类型说', async () => {
    let hit: { who: string; f: any } | null = null;
    for (const who of ['linxiao', 'liuyang', 'zhaolei', 'chenlifeng', 'zhouting', 'qiancheng']) {
      const f = (await followupsOf(who)).find((x) => x.type === 'speech_confirm' || x.type === 'plan_confirm');
      if (f) { hit = { who, f }; break; }
    }
    expect(hit, '演示组织里应该有人在等发言 / 方案确认').toBeTruthy();
    const d = await t.call<any>(hit!.who, 'assist.followup.draft', { id: hit!.f.id });
    expect(d.facts).toEqual(hit!.f.hint ? [hit!.f.hint] : []);
    const p = prompts.filter((x) => x.startsWith('【会议助手:followup-nudge】')).at(-1)!;
    expect(p).toContain(hit!.f.type === 'speech_confirm' ? 'confirm what they said in the meeting' : 'confirm the execution plan');
    for (const n of hit!.f.targets) expect(p).toContain(n.name);
  });

  it('模型写了材料里没有的数字：那句整句删掉；话术删光了用模板', async () => {
    const x = make('nudge-draft-num', { llm: routerLlm({ 'followup-nudge': () => ({ reason: '已经拖了 37 天。', message: '请在 58 小时内给个结果。' }) }).llm });
    await x.call('linxiao', 'boot');
    const d = await x.call<any>('liuyang', 'assist.followup.draft', { id: `task_overdue:${K3}` });
    expect(d.reason).toBe('');
    expect(d.message).not.toContain('58');
    expect(d.message).toContain('林晓你好');
  });
});

describe('followup.nudge 带一句话', () => {
  const t = make('nudge');
  beforeAll(async () => { await t.call('linxiao', 'boot'); });

  it('一句话接在通知摘要后面（去首尾空白、最多 300 字），冷却照旧', async () => {
    const fu = ((await t.call<any>('liuyang', 'home.get')).followups as any[]).find((f) => f.link.id === K3);
    expect(fu.id).toBe(`task_overdue:${K3}`);
    const note = `  ${'请今天给个完成时间'.repeat(40)}  `;
    const r = await t.call<any>('liuyang', 'followup.nudge', { id: fu.id, note });
    expect(r).toMatchObject({ ok: true, sent: 1, nextNudgeAt: NOW + MM_NUDGE_COOLDOWN_MS });
    const n = t.notices('linxiao', 'nudge');
    expect(n).toHaveLength(1);
    const [head, tail] = n[0]!.summary.split('\n');
    expect(head).toContain('刘洋催你处理');
    expect(tail).toBe(note.trim().slice(0, 300));
    await expect(t.call('liuyang', 'followup.nudge', { id: fu.id, note: '再催一次' })).rejects.toThrow(/刚催过，60 分钟后/);
    // 不带 note：和原来一样
    t.clock.now += MM_NUDGE_COOLDOWN_MS + 1;
    await t.call('liuyang', 'followup.nudge', { id: fu.id });
    const n2 = t.notices('linxiao', 'nudge');
    expect(n2).toHaveLength(2);
    expect(n2[1]!.summary).not.toContain('\n');
  });
});

describe('企业微信智能机器人', () => {
  interface FakeBot { deps: WecomBotBridgeDeps; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }
  const bots: FakeBot[] = [];
  const createWecomBot = (deps: WecomBotBridgeDeps) => {
    const b: FakeBot = { deps, start: vi.fn(), stop: vi.fn(async () => {}) };
    bots.push(b);
    return { start: b.start, stop: b.stop };
  };
  const t = make('bot', { ext: { createWecomBot } });
  beforeAll(async () => { await t.call('linxiao', 'boot'); });
  const SECRET = 'TOPSECRET-123';

  it('只有管理员、只在电脑端', async () => {
    await expect(t.call('zhaolei', 'wecom.bot.status')).rejects.toThrow('只有管理员可以');
    await expect(t.call('zhaolei', 'wecom.bot.save', { botId: 'b', secret: 's', enabled: true })).rejects.toThrow('只有管理员可以');
    for (const a of ['wecom.bot.status', 'wecom.bot.save']) await expect(t.call('linxiao', a, {}, 'mobile')).rejects.toThrow('手机页不能执行这个操作');
    expect(await t.call('linxiao', 'wecom.bot.status')).toEqual({ configured: false, enabled: false, botId: '', status: 'off' });
    await expect(t.call('linxiao', 'wecom.bot.save', { botId: 'bot1', enabled: true })).rejects.toThrow('请先填写机器人的 Bot ID 和 Secret');
    expect(bots).toHaveLength(0);
  });

  it('保存并打开：连上；Secret 不回传、不进 state.json；状态变化随时可查', async () => {
    const r = await t.call<any>('linxiao', 'wecom.bot.save', { botId: 'bot1', secret: SECRET, enabled: true });
    expect(r).toEqual({ configured: true, enabled: true, botId: 'bot1', status: 'connecting' });
    expect(JSON.stringify(r)).not.toContain(SECRET);
    expect(readFileSync(t.store.statePath(), 'utf8')).not.toContain(SECRET);
    expect(readFileSync(t.store.botSecretPath(), 'utf8')).toBe(`S:${SECRET}`);
    expect(bots).toHaveLength(1);
    expect(bots[0]!.deps).toMatchObject({ botId: 'bot1', secret: SECRET });
    expect(bots[0]!.start).toHaveBeenCalledTimes(1);
    bots[0]!.deps.onStatus('online');
    expect(await t.call('linxiao', 'wecom.bot.status')).toEqual({ configured: true, enabled: true, botId: 'bot1', status: 'online' });
    expect(JSON.stringify(await t.call('linxiao', 'settings.get'))).not.toContain('bot1');
  });

  it('机器人认人：演示组织里编的企微账号不认；管理员手动填过的才认；同一个账号对上两个人谁都不认', async () => {
    const d = bots[0]!.deps;
    // 演示组织：账号是编的（lina、zhaolei…），真员工碰巧同名也不能冒充
    expect(d.personByWecomUserId('zhaolei')).toBeNull();
    await t.call('linxiao', 'org.person.contact', { personId: 'zhaolei', wecomUserId: 'ZhaoLei' });
    expect(d.personByWecomUserId('ZhaoLei')).toBe('zhaolei');
    expect(d.personByWecomUserId('zhaolei')).toBe('zhaolei'); // 不分大小写，只对上一个人
    expect(d.personByWecomUserId('nobody')).toBeNull();
    // 再给另一个人手动填一个只差大小写的账号：大小写不同的那个说法就对上两个人 → 谁都不认；原样对上的照认
    const other = 'zhouting';
    await t.call('linxiao', 'org.person.contact', { personId: other, wecomUserId: 'zhaolei' });
    expect(d.personByWecomUserId('ZHAOLEI')).toBeNull();
    expect(d.personByWecomUserId('ZhaoLei')).toBe('zhaolei');
    expect(d.personByWecomUserId('zhaolei')).toBe(other);
    await t.call('linxiao', 'org.person.contact', { personId: other, wecomUserId: '' });
  });

  it('机器人按本人身份走手机页那套权限', async () => {
    const d = bots[0]!.deps;
    expect(((await d.dispatch('zhaolei', 'task.get', { id: K2 })) as any).task.id).toBe(K2);
    await expect(d.dispatch('zhaolei', 'assist.board.ask', { question: 'x' })).rejects.toThrow('手机页不能执行这个操作');
    await expect(d.dispatch('zhaolei', 'wecom.bot.status', {})).rejects.toThrow('手机页不能执行这个操作');
  });

  it('不填 Secret = 沿用；换 Secret 重连；关掉就断开；工作台停掉时断开', async () => {
    await t.call('linxiao', 'wecom.bot.save', { botId: 'bot1', secret: '', enabled: true });
    expect(bots).toHaveLength(1);
    expect(readFileSync(t.store.botSecretPath(), 'utf8')).toBe(`S:${SECRET}`);
    await t.call('linxiao', 'wecom.bot.save', { botId: 'bot1', secret: 'NEW-SECRET', enabled: true });
    expect(bots).toHaveLength(2);
    expect(bots[0]!.stop).toHaveBeenCalledTimes(1);
    expect(bots[1]!.deps.secret).toBe('NEW-SECRET');
    // 旧连接后来的状态不算数
    bots[0]!.deps.onStatus('error', 'old');
    expect((await t.call<any>('linxiao', 'wecom.bot.status')).status).toBe('connecting');
    const off = await t.call<any>('linxiao', 'wecom.bot.save', { botId: 'bot1', enabled: false });
    expect(off).toEqual({ configured: true, enabled: false, botId: 'bot1', status: 'off' });
    expect(bots[1]!.stop).toHaveBeenCalledTimes(1);
    // 再打开（沿用 Secret）→ 新连接；工作台停掉 → 断开
    await t.call('linxiao', 'wecom.bot.save', { botId: 'bot1', enabled: true });
    expect(bots).toHaveLength(3);
    await t.svc.stop();
    expect(bots[2]!.stop).toHaveBeenCalledTimes(1);
  });

  it('工作台启动时按已保存的配置连上；清掉 Bot ID = 移除', async () => {
    const created: WecomBotBridgeDeps[] = [];
    const x = make('bot', { ext: { createWecomBot: (d) => { created.push(d); return { start: () => {}, stop: async () => {} }; } } });
    x.svc.startBackground();
    expect(created).toHaveLength(1);
    expect(created[0]!.secret).toBe('NEW-SECRET');
    const r = await x.call<any>('linxiao', 'wecom.bot.save', { botId: '', enabled: false });
    expect(r).toEqual({ configured: false, enabled: false, botId: '', status: 'off' });
    expect(x.store.readBotSecret()).toBe('');
    await x.svc.stop();
  });
});
