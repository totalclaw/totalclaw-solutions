/**
 * 会议智能管理 2.14.0「会议助手能点页面按钮、懂流程」服务层用例：真的服务 + 真的规则 + 真落盘（临时目录），演示组织 + 「刘延泽」，假模型（按提示词第一行分流）。
 *
 * 用户 2026-12-17（两张截图）：
 *   - 纪要定稿后在助手里说「生成任务」→ 回「会议记录中没有提到要生成哪些具体任务」，可页面上点「生成任务」能生成 ——「这俩表现要一致」「你可以找到按钮点击按钮来实现」；
 *   - 方案生成后说「指定刘延泽为任务负责人」→ 回「会议记录里没有讨论由谁担任任务负责人」——「加上操作页面的能力，我还需要你理解流程」。
 * 做法：页面把现在能点的按钮报给助手（pageOps），话里说的是哪个按钮就出一张卡，点卡片 = 点页面上那个按钮（界面里调同一个函数）；
 * 说的那一步现在做不了（已经过了 / 还没到 / 该别人做）就按流程说清楚，问「到哪一步了」直接答。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-a27-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
vi.mock('../../../renderer/i18n', () => ({ t: (s: string, a?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_: string, k: string) => String(a?.[k] ?? k)) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService } from './service';
import type { MmLlm } from './llm';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-a27-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const EQUIP = 'mt_east_equip'; // 纪要已定稿 · 主持人吴刚 · 参会 郑凯 梁宇
const BUILD = 'mt_east_build'; // 方案待指定负责人 · 主持人吴刚 · 参会 罗军 高峰 周婷
const SITE = 'mt_east_site'; // 已结束（无需生成任务）

type Replies = Record<string, (prompt: string) => unknown>;
function fakeLlm(over: Replies = {}): { llm: MmLlm; prompts: string[]; set: (r: Replies) => void } {
  const prompts: string[] = [];
  let replies: Replies = { route: () => ({ tool: 'ask_meeting', args: {} }), ...over };
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    const kind = /^【会议助手:([a-z-]+)】/.exec(prompt)?.[1] ?? '';
    const fn = replies[kind];
    return fn ? JSON.stringify(fn(prompt)) : null;
  };
  return { llm, prompts, set: (r) => { replies = { ...replies, ...r }; } };
}
const said = (prompts: string[], kind: string): boolean => prompts.some((p) => p.startsWith(`【会议助手:${kind}】`));

async function make(dir: string, llm: MmLlm) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const svc = new MeetingMgmtService({
    store, llm, emit: () => {}, now: () => NOW, logger: { warn: vi.fn(), info: vi.fn() },
    ext: { startScheduler: vi.fn(() => () => {}), seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) }, createWecomBot: () => ({ start: () => {}, stop: async () => {} }) },
  });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  await call('linxiao', 'boot');
  store.update((st) => { st.org.people.push({ id: 'XiaoLiu', name: '刘延泽', deptId: 'd_ops', wecomUserId: 'XiaoLiu' }); });
  return { svc, store, call };
}

/** 页面报上来的按钮（和 MeetingDetail / PlanPanel 登记的一样） */
const DECIDE_OPS = [
  { id: `meeting:${EQUIP}:generate`, label: '生成任务', desc: '由 AI 按决议事项拆成执行方案和任务清单', say: ['生成任务', '拆任务', '生成执行方案', '生成方案'] },
  { id: `meeting:${EQUIP}:none`, label: '无需生成任务', desc: '不生成任务，会议直接结束', say: ['无需生成任务', '不需要生成任务', '不用生成任务', '不生成任务'] },
];
const OWNER_OPS = [
  { id: `plan:${BUILD}:owner`, label: '指定任务负责人', button: '指定', desc: '任务负责人负责确认方案', say: ['任务负责人', '指定负责人', '当负责人', '为负责人'], people: true },
];

describe('用户截图一：纪要定稿后在助手里说「生成任务」', () => {
  it('出「点页面上的「生成任务」」卡，不问模型、不拿会议原话去答', async () => {
    const f = fakeLlm();
    const t = await make('a', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '生成任务', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(r).toMatchObject({ kind: 'action', action: { type: 'page_action', opId: `meeting:${EQUIP}:generate`, label: '生成任务', button: '生成任务', personIds: [] } });
    expect(said(f.prompts, 'route')).toBe(false);
    expect(said(f.prompts, 'minutes-ask')).toBe(false);
  });
  it('「不需要生成任务」点的是「无需生成任务」（不会认成「生成任务」）', async () => {
    const t = await make('b', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '这场不需要生成任务', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(r.action).toMatchObject({ type: 'page_action', opId: `meeting:${EQUIP}:none` });
  });
  it('换个说法由模型挑按钮（「帮我把执行方案弄出来」→ B1），路由时看得到流程和页面上的按钮', async () => {
    const f = fakeLlm({ route: () => ({ tool: 'page_action', args: { button: 'B1' } }) });
    const t = await make('c', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '帮我把执行方案弄出来', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(r.action).toMatchObject({ type: 'page_action', opId: `meeting:${EQUIP}:generate` });
    const route = f.prompts.find((p) => p.startsWith('【会议助手:route】'))!;
    expect(route).toContain('- page_action: press one of the buttons on the page');
    expect(route).toContain('Meeting workflow:');
    expect(route).toContain('Current step: host decides: generate tasks');
    expect(route).toContain('B1 | 生成任务 |');
    expect(route).toContain('B2 | 无需生成任务 |');
  });
  it('问句照常答（「会上定了哪些事？」不点按钮、不说流程）', async () => {
    const f = fakeLlm();
    const t = await make('d', f.llm);
    // 假模型不答会议问题（会报「AI 暂时不可用」）：这里只看它照常交给了问会议，没有出按钮卡、没有回流程
    const r = await t.call<any>('wugang', 'assist.chat', { message: '会上定了哪些事？', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS }).catch((e: Error) => ({ kind: 'error', text: e.message }));
    expect(r.kind).not.toBe('action');
    expect(r.text ?? '').not.toContain('这一步');
    expect(said(f.prompts, 'minutes-ask')).toBe(true);
  });
});

describe('用户截图二：方案生成后说「指定刘延泽为任务负责人」', () => {
  it('出「指定任务负责人：刘延泽」卡，按钮字和页面上一样（「指定」），人对上通讯录', async () => {
    const f = fakeLlm();
    const t = await make('e', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定刘延泽为任务负责人', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(r).toMatchObject({ kind: 'action', action: { type: 'page_action', opId: `plan:${BUILD}:owner`, button: '指定', personIds: ['XiaoLiu'], personNames: ['刘延泽'] } });
    expect(said(f.prompts, 'minutes-ask')).toBe(false);
  });
  it('说几个人、说「我」都认', async () => {
    const t = await make('f', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定刘延泽和罗军当负责人', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(r.action.personNames).toEqual(expect.arrayContaining(['刘延泽', '罗军']));
    const me = await t.call<any>('wugang', 'assist.chat', { message: '指定我为任务负责人', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(me.action.personIds).toEqual(['wugang']);
  });
  it('没说是谁：问要指定谁（不出空卡）', async () => {
    const t = await make('g', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定任务负责人', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(r).toMatchObject({ kind: 'text' });
    expect(r.text).toContain('「指定任务负责人」要选人');
  });
  it('名字对不上：说清楚是谁没对上，不出卡', async () => {
    const t = await make('h', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定刘延泽泽为任务负责人', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(r.kind).toBe('text');
    expect(r.text).toMatch(/刘延泽/);
  });
});

describe('懂流程：说的那一步现在做不了，按流程说清楚', () => {
  it('方案已经生成（页面上没有「生成任务」按钮）再说「生成任务」→ 这一步已经过了，现在等你指定任务负责人', async () => {
    const f = fakeLlm();
    const t = await make('i', f.llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '生成任务', focus: { meetingId: BUILD }, pageOps: [] });
    expect(r).toEqual({ kind: 'text', text: '「决定是否生成任务」这一步已经过了。这场会议现在在「指定任务负责人」这一步：执行方案已经生成，等你指定任务负责人。' });
    expect(said(f.prompts, 'minutes-ask')).toBe(false);
  });
  it('轮到自己、只是没打开「方案」→ 打开「方案」环节再说一遍', async () => {
    const t = await make('j', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定刘延泽为任务负责人', focus: { meetingId: BUILD }, pageOps: [] });
    expect(r.text).toMatch(/^「指定任务负责人」现在就该你做：打开这场会议的「方案」环节再说一遍，我来点。/);
  });
  it('不是主持人说「生成任务」→ 这一步不是由你来做，等主持人吴刚', async () => {
    const t = await make('k', fakeLlm().llm);
    const r = await t.call<any>('zhengkai', 'assist.chat', { message: '生成任务', focus: { meetingId: EQUIP }, pageOps: [] });
    expect(r.text).toBe('「决定是否生成任务」这一步不是由你来做。这场会议现在在「决定是否生成任务」这一步：纪要已定稿，等主持人吴刚决定要不要生成任务。');
  });
  it('选了「无需生成任务」的会议说「指定负责人」→ 没有这一步了', async () => {
    const t = await make('l', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定刘延泽为任务负责人', focus: { meetingId: SITE }, pageOps: [] });
    expect(r.text).toMatch(/^这场会议选了「无需生成任务」，没有「指定任务负责人」这一步了。/);
  });
  it('「为什么不能生成任务？」（问能不能）→ 按流程说', async () => {
    const t = await make('m', fakeLlm().llm);
    const r = await t.call<any>('luojun', 'assist.chat', { message: '为什么不能生成任务？', focus: { meetingId: BUILD }, pageOps: [] });
    expect(r.text).toMatch(/^「决定是否生成任务」这一步已经过了。/);
  });
  it('问「现在到哪一步了」→ 在哪一步、等谁、我能做什么', async () => {
    const t = await make('n', fakeLlm().llm);
    const other = await t.call<any>('luojun', 'assist.chat', { message: '现在到哪一步了？', focus: { meetingId: BUILD }, pageOps: [] });
    expect(other).toEqual({ kind: 'text', text: '这场会议现在在「指定任务负责人」这一步：执行方案已经生成，等主持人吴刚指定任务负责人。' });
    const host = await t.call<any>('wugang', 'assist.chat', { message: '我现在该做什么', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(host.text).toBe('这场会议现在在「指定任务负责人」这一步：执行方案已经生成，等你指定任务负责人。你现在可以：「指定任务负责人」。');
  });
  it('建任务的话不被流程拦（「新建任务给刘延泽：整理设备清单」照常出建任务卡）', async () => {
    const t = await make('o', fakeLlm({ route: () => ({ tool: 'create_task', args: { title: '整理设备清单', assignee: '刘延泽' } }) }).llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '新建任务给刘延泽：整理设备清单', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(r.action?.type).toBe('create_task');
  });
  it('「做不了」时列出页面上能点的按钮', async () => {
    const t = await make('p', fakeLlm({ route: () => ({ tool: 'none', args: {} }) }).llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '把这场会议改成明天开', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(r.text).toContain('点页面上的「生成任务」「无需生成任务」');
  });
  it('assist.chat 只读：说完「生成任务」会议状态不变（点卡片才生成）', async () => {
    const t = await make('q', fakeLlm().llm);
    await t.call<any>('wugang', 'assist.chat', { message: '生成任务', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(t.store.read().meetings.find((m) => m.id === EQUIP)!.status).toBe('finalized');
  });
});

describe('审查修正', () => {
  it('改清单里的某一项、话里带「上传」：是改方案，不回「这一步已经过了」', async () => {
    const t = await make('fix-plan-item', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '第3项改为上传测试报告', focus: { meetingId: BUILD }, targets: ['plan'], pageOps: OWNER_OPS });
    expect(r.kind).toBe('plan');
  });
  it('说了两个人、有一个没对上：不出悄悄少了人的卡，说清楚是谁没对上', async () => {
    const t = await make('fix-owner-missing', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '指定刘延泽和罗军军为任务负责人', focus: { meetingId: BUILD }, pageOps: OWNER_OPS });
    expect(r.kind).toBe('text');
    expect(r.text).toContain('「罗军军」（是「罗军」吗？）');
  });
  it('「先别生成任务」：不出卡、不说「该你做」，说现在在哪一步', async () => {
    const t = await make('fix-hold', fakeLlm().llm);
    const r = await t.call<any>('wugang', 'assist.chat', { message: '先别生成任务', focus: { meetingId: EQUIP }, pageOps: DECIDE_OPS });
    expect(r.kind).toBe('text');
    expect(r.text).toMatch(/^这场会议现在在「决定是否生成任务」这一步/);
  });
});
