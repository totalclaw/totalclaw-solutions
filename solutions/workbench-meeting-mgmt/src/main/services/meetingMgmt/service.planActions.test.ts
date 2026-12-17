/**
 * 会议智能管理 2.14.0 服务层：会议助手改任务清单里的内容 + 行动计划随方案保存、下发到任务。
 * 真的服务 + 真的规则 + 真落盘（临时目录），演示组织（加一个采购部的「张晶晶」），假模型（按提示词第一行分流；改方案的提示词没有标记，走 ''）。
 *
 * 用户 2026-12-17（截图）：方案页上说「销售部的任务都下发给张晶晶」「再增加一列行动建议」都回「这个我做不了」——
 * 「会议助手可以操作执行清单里的内容，并且默认在任务清单的最后一列增加行动计划。」
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-pa-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
vi.mock('../../../renderer/i18n', () => ({ t: (s: string, a?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_: string, k: string) => String(a?.[k] ?? k)) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService } from './service';
import type { MmLlm } from './llm';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-pa-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const PLAN = 'mt_east_plan'; // 方案待确认 · 任务负责人林晓 · 生产部 / 工艺部 / 采购部各一项

type Replies = Record<string, (prompt: string) => unknown>;
function fakeLlm(over: Replies = {}): { llm: MmLlm; prompts: string[] } {
  const prompts: string[] = [];
  const replies: Replies = { route: () => ({ tool: 'none', args: {} }), ...over };
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    const kind = /^【会议助手:([a-z-]+)】/.exec(prompt)?.[1] ?? '';
    const fn = replies[kind];
    return fn ? JSON.stringify(fn(prompt)) : null;
  };
  return { llm, prompts };
}
const reviseAsked = (prompts: string[]): boolean => prompts.some((p) => p.startsWith('You help the task owner of a meeting edit its task list'));

async function make(dir: string, llm: MmLlm) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const svc = new MeetingMgmtService({
    store, llm, emit: () => {}, now: () => NOW, logger: { warn: vi.fn(), info: vi.fn() },
    ext: { startScheduler: vi.fn(() => () => {}), seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) }, createWecomBot: () => ({ start: () => {}, stop: async () => {} }) },
  });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  await call('linxiao', 'boot');
  store.update((st) => { st.org.people.push({ id: 'zhangjj', name: '张晶晶', deptId: 'd_pur', wecomUserId: 'zhangjj' }); });
  return { svc, store, call };
}
const ask = (t: Awaited<ReturnType<typeof make>>, message: string, plan?: unknown) =>
  t.call<any>('linxiao', 'assist.chat', { message, focus: { meetingId: PLAN }, targets: ['plan'], ...(plan ? { drafts: { plan } } : {}) });

describe('用户截图：方案页上对会议助手说改任务清单', () => {
  it('「采购部的任务都下发给张晶晶」：改方案（不回「做不了」、不问模型），采购部那项下发给张晶晶，别的不动', async () => {
    const f = fakeLlm();
    const t = await make('a', f.llm);
    const r = await ask(t, '采购部的任务都下发给张晶晶');
    expect(r.kind).toBe('plan');
    expect(r.revision.ok).toBe(true);
    const byDept = Object.fromEntries(r.revision.items.map((x: any) => [x.deptId, x.assigneeId]));
    expect(byDept).toEqual({ d_prod: undefined, d_proc: undefined, d_pur: 'zhangjj' });
    expect(r.revision.changes.join('\n')).toContain('张晶晶');
    expect(f.prompts.some((p) => p.startsWith('【会议助手:route】'))).toBe(false);
    expect(reviseAsked(f.prompts)).toBe(false);
  });

  it('「再增加一列行动建议」：改方案，模型给每项写行动计划；回来的草稿每项都有', async () => {
    const f = fakeLlm({
      '': () => ({
        reply: '已给 3 项任务补上行动计划',
        ops: [1, 2, 3].map((no) => ({ op: 'update', no, actions: ['对照决议拆出要做的事', '排出时间表', '按交付标准自查后提交'] })),
      }),
    });
    const t = await make('b', f.llm);
    const r = await ask(t, '再增加一列行动建议');
    expect(r.kind).toBe('plan');
    expect(reviseAsked(f.prompts)).toBe(true);
    expect(r.revision.items.map((x: any) => x.actions)).toEqual(Array(3).fill('1. 对照决议拆出要做的事\n2. 排出时间表\n3. 按交付标准自查后提交'));
    expect(r.revision.changes.filter((x: string) => x.includes('补上了执行建议'))).toHaveLength(3);
  });

  it('草稿里已有的行动计划：助手改别的（下发给谁）时不丢', async () => {
    const t = await make('c', fakeLlm().llm);
    const items = (await t.call<any>('linxiao', 'meeting.get', { id: PLAN })).meeting.plan.items.map((x: any) => ({ ...x, actions: `1. ${x.title}第一步` }));
    const r = await ask(t, '采购部的任务都下发给张晶晶', { items, summary: 's' });
    expect(r.revision.items.map((x: any) => x.actions)).toEqual(items.map((x: any) => x.actions));
  });
});

describe('行动计划：保存、下发、任务详情', () => {
  it('方案里写的行动计划保存后还在；确认下发后，任务详情里带着', async () => {
    const t = await make('d', fakeLlm().llm);
    const items = (await t.call<any>('linxiao', 'meeting.get', { id: PLAN })).meeting.plan.items.map((x: any, k: number) => (k === 0 ? { ...x, actions: '1. 收集订单预测\n2. 测算产能' } : x));
    await t.call('linxiao', 'meeting.plan.save', { id: PLAN, items });
    const saved = (await t.call<any>('linxiao', 'meeting.get', { id: PLAN })).meeting.plan.items;
    expect(saved[0].actions).toBe('1. 收集订单预测\n2. 测算产能');
    expect(saved[1].actions).toBeUndefined();
    await t.call('linxiao', 'meeting.plan.confirm', { id: PLAN });
    const m = (await t.call<any>('linxiao', 'meeting.get', { id: PLAN })).meeting;
    expect(m.status).toBe('dispatched');
    const task = await t.call<any>('linxiao', 'task.get', { id: m.taskIds[0] });
    expect(task.task.actions).toBe('1. 收集订单预测\n2. 测算产能');
  });
});
