/**
 * 企微「智能机器人」对话桥（2.2.0）：认人、群里不办事、列表编号、接收要确认、确认以本人身份执行、别的话作废、过期、
 * 进展 → AI 草稿 → 确认 → task.progress / task.complete、错误原样回人话、限流、连接状态（鉴权失败 / 被顶掉）、
 * 以及经假长连接收一条消息 → 回复帧带原 req_id。
 * dispatch 是假的（按动作名回固定数据），不连真企微、不调模型。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MmAssistProgressDraft, MmTaskView } from '../../../shared/meetingMgmt/types';
import type { AiBotInbound, WsLike } from './wecomAiBot';
import { AIBOT_MARKDOWN_MAX_BYTES } from './wecomAiBot';
import { BOT_MAX_PER_MINUTE, BOT_PENDING_TTL_MS, BOT_UNKNOWN_NOTE_MS, WecomBotBridge, normalizeBotText, parseBotIndex, type WecomBotBridgeDeps } from './wecomBotBridge';

const task = (over: Partial<MmTaskView>): MmTaskView => ({
  id: 't?', projectId: '', meetingId: '', planItemId: '', deptId: 'd1', assigneeId: 'p3', ownerId: 'p2', ownerIds: ['p2'],
  title: '任务', standard: '', due: '2026-12-20', status: 'in_progress', percent: 0, createdAt: 1,
  objectionHistory: [], progressLog: [], events: [], reminders: {},
  overdue: false, overdueDays: 0, projectName: '', meetingTitle: '', deptName: '研发部', assigneeName: '周婷', ownerName: '李娜',
  ...over,
} as MmTaskView);

interface Call { personId: string; action: string; payload: any }

function setup(opts: { tasks?: MmTaskView[]; draft?: Partial<MmAssistProgressDraft>; reviewNeeded?: boolean } = {}) {
  let clock = 1_800_000_000_000;
  const calls: Call[] = [];
  const statuses: Array<[string, string | undefined]> = [];
  const tasks: MmTaskView[] = opts.tasks ?? [
    task({ id: 't1', title: '主控芯片到货跟踪', status: 'in_progress', percent: 30, standard: '到货 200 套，附验收单', actions: '1. **先**联系供应商' }),
    task({ id: 't2', title: '样机测试报告', status: 'to_accept', due: '2026-12-25' }),
    task({ id: 't3', title: '供应商对账', status: 'not_started' }),
  ];
  const reviewNeeded = opts.reviewNeeded ?? true;
  const draft: MmAssistProgressDraft = { percent: 60, note: '样品已到，正在做来料检验', complete: false, hints: ['没说预计哪天完成'], ...opts.draft };
  const find = (id: string) => {
    const t = tasks.find((x) => x.id === id);
    if (!t) throw new Error('任务不存在或已删除');
    return t;
  };
  const handlers: Record<string, (p: any, pid: string) => unknown> = {
    'task.list': (p, pid) => {
      expect(p).toEqual({ view: 'received', status: 'active' });
      return tasks.filter((t) => t.assigneeId === pid && t.status !== 'done' && t.status !== 'cancelled').map((t) => ({ ...t }));
    },
    'task.get': (p) => {
      const t = find(p.id);
      const running = t.status === 'not_started' || t.status === 'in_progress';
      return {
        task: { ...t }, names: { p1: { name: '赵磊' }, p2: { name: '李娜' } },
        review: { needed: reviewNeeded, reviewerIds: reviewNeeded ? ['p1'] : [] },
        can: { accept: t.status === 'to_accept', progress: running, complete: t.status === 'in_progress' },
      };
    },
    'task.accept': (p) => { const t = find(p.id); t.status = 'not_started'; return { ...t }; },
    'task.progress': (p) => { const t = find(p.id); if (!reviewNeeded) { t.percent = p.percent; t.status = 'in_progress'; } return { ...t, ...(reviewNeeded ? { pendingReview: true } : {}) }; },
    'task.complete': (p) => { const t = find(p.id); if (!reviewNeeded) { t.status = 'done'; t.percent = 100; } return { ...t, ...(reviewNeeded ? { pendingReview: true } : {}) }; },
    'assist.progress.draft': () => ({ ...draft }),
  };
  const deps: WecomBotBridgeDeps = {
    botId: 'bot-1',
    secret: 'sec-1',
    personByWecomUserId: (u) => ({ zhou: 'p3', zhao: 'p1' } as Record<string, string>)[u] ?? null,
    dispatch: async (personId, action, payload) => {
      calls.push({ personId, action, payload });
      const h = handlers[action];
      if (!h) throw new Error(`未知操作：${action}`);
      return h(payload, personId);
    },
    llm: async () => null,
    onStatus: (s, e) => { statuses.push([s, e]); },
    now: () => clock,
  };
  const bridge = new WecomBotBridge(deps);
  const say = (text: string, over: Partial<AiBotInbound> = {}) =>
    bridge.respond({ kind: 'message', chatType: 'single', chatId: 'zhou', userId: 'zhou', text, reqId: 'r1', ...over });
  const acts = (name: string) => calls.filter((c) => c.action === name);
  return { bridge, deps, calls, statuses, tasks, handlers, say, acts, tick: (ms: number) => { clock += ms; } };
}

describe('认人与群聊', () => {
  it('企微账号对不上人：只回一句说明（同一个人一小时一次），不执行任何动作', async () => {
    const s = setup();
    const r1 = await s.say('我的任务', { userId: 'stranger', chatId: 'stranger' });
    expect(r1).toContain('还没和会议管理系统里的人对上');
    expect(r1).toContain('通讯录');
    expect(await s.say('收到', { userId: 'stranger', chatId: 'stranger' })).toBeNull();
    s.tick(BOT_UNKNOWN_NOTE_MS + 1);
    expect(await s.say('确认', { userId: 'stranger', chatId: 'stranger' })).toContain('还没和会议管理系统里的人对上');
    expect(s.calls).toEqual([]);
  });

  it('在组织里认不出人：不叫人去「通讯录」填（组织里填不了），叫找企业管理员在「工作台权限」里对应', async () => {
    const s = setup();
    s.deps.orgManaged = () => true;
    const r = await s.say('我的任务', { userId: 'stranger', chatId: 'stranger' });
    expect(r).toContain('企业管理 → 工作台权限');
    expect(r).not.toContain('通讯录');
  });

  it('群里：不办任务，只提示私聊（同一个群同一个人 10 分钟内只提示一次）', async () => {
    const s = setup();
    const r = await s.say('我的任务', { chatType: 'group', chatId: 'grp1' });
    expect(r).toContain('私信');
    expect(await s.say('收到', { chatType: 'group', chatId: 'grp1' })).toBeNull();
    expect(s.calls).toEqual([]);
  });

  it('非文字消息：说明只看得懂文字，附用法', async () => {
    const s = setup();
    const r = await s.say('');
    expect(r).toContain('文字消息');
    expect(r).toContain('我的任务');
    expect(s.calls).toEqual([]);
  });
});

describe('列表与编号', () => {
  it('「我的任务」→ 以本人身份 task.list，带编号、截止、状态和进度；「背景 1」按编号取 task.get', async () => {
    const s = setup();
    const r = await s.say('我的任务');
    expect(s.acts('task.list')).toEqual([{ personId: 'p3', action: 'task.list', payload: { view: 'received', status: 'active' } }]);
    expect(r).toContain('1. 「主控芯片到货跟踪」 · 截止 2026-12-20 · 进行中 30%');
    expect(r).toContain('2. 「样机测试报告」 · 截止 2026-12-25 · 待接收');
    expect(r).toContain('3. 「供应商对账」');
    const bg = await s.say('背景 1');
    expect(s.acts('task.get').at(-1)!.payload).toEqual({ id: 't1' });
    expect(bg).toContain('到货 200 套，附验收单');
    // 2.15.0：「AI分析建议」删掉了，带的是执行建议
    expect(bg).toContain('执行建议');
    expect(bg).not.toContain('AI分析建议');
    expect(bg).toContain('联系供应商');
    // 中文编号、编号在前
    expect(await s.say('第三个的要求')).toContain('「供应商对账」');
    expect(s.acts('task.get').at(-1)!.payload).toEqual({ id: 't3' });
  });

  it('编号 30 分钟后作废；没看过列表就用编号 → 提示先看列表，不按编号乱办', async () => {
    const s = setup();
    expect(await s.say('接收 2')).toContain('请先回复「我的任务」');
    await s.say('我的任务');
    s.tick(31 * 60_000);
    expect(await s.say('背景 1')).toContain('请先回复「我的任务」');
    expect(s.acts('task.get')).toEqual([]);
    expect(s.acts('task.accept')).toEqual([]);
  });

  it('只回一个编号（没有上一句「是哪一项」）→ 看这项的详情', async () => {
    const s = setup();
    await s.say('我的任务');
    const r = await s.say('2');
    expect(r).toContain('「样机测试报告」');
    expect(s.acts('task.get').at(-1)!.payload).toEqual({ id: 't2' });
  });

  it('执行建议很长：整条回复不超过企微 markdown 上限', async () => {
    const s = setup({ tasks: [task({ id: 't1', title: '长任务', actions: '很长的建议'.repeat(5000) })] });
    const r = (await s.say('背景'))!;
    expect(Buffer.byteLength(r, 'utf8')).toBeLessThanOrEqual(AIBOT_MARKDOWN_MAX_BYTES);
    expect(r).toContain('「长任务」');
  });
});

describe('接收任务要确认', () => {
  it('只有一项待接收：「收到」先说要做什么，不执行；「确认」才以本人身份 task.accept', async () => {
    const s = setup();
    const r = await s.say('收到');
    expect(r).toContain('将接收任务「样机测试报告」');
    expect(r).toContain('回复「确认」执行，回复其它内容作废');
    expect(s.acts('task.accept')).toEqual([]);
    const ok = await s.say('确认');
    expect(s.acts('task.accept')).toEqual([{ personId: 'p3', action: 'task.accept', payload: { id: 't2' } }]);
    expect(ok).toContain('已接收「样机测试报告」');
    // 同一个确认不能用两次
    expect(await s.say('确认')).toContain('现在没有等你确认的操作');
    expect(s.acts('task.accept')).toHaveLength(1);
  });

  it('多项待接收：问是哪一项，回编号后再确认；「接收 2」直接按列表编号', async () => {
    const s = setup({ tasks: [task({ id: 'a', title: '甲', status: 'to_accept' }), task({ id: 'b', title: '乙', status: 'to_accept' })] });
    const ask = await s.say('收到了');
    expect(ask).toContain('有 2 项任务等你接收');
    expect(ask).toContain('1. 「甲」');
    expect(await s.say('2')).toContain('将接收任务「乙」');
    await s.say('好');
    expect(s.acts('task.accept').map((c) => c.payload)).toEqual([{ id: 'b' }]);

    const s2 = setup({ tasks: [task({ id: 'a', title: '甲', status: 'to_accept' }), task({ id: 'b', title: '乙', status: 'in_progress' })] });
    await s2.say('我的任务');
    expect(await s2.say('接收 2')).toContain('不用再接收');
    expect(await s2.say('接收 1')).toContain('将接收任务「甲」');
    await s2.say('是');
    expect(s2.acts('task.accept').map((c) => c.payload)).toEqual([{ id: 'a' }]);
  });

  it('待确认时说别的：作废，这句照常处理；之后再「确认」什么也不做', async () => {
    const s = setup();
    await s.say('收到');
    const r = await s.say('帮助');
    expect(r).toContain('上一条待确认的操作已作废');
    expect(r).toContain('「我的任务」');
    expect(await s.say('确认')).toContain('现在没有等你确认的操作');
    expect(s.acts('task.accept')).toEqual([]);
    // 「好的」不是确认词：作废
    await s.say('收到');
    expect(await s.say('好的')).toContain('已作废');
    expect(s.acts('task.accept')).toEqual([]);
  });

  it('待确认超过 10 分钟：「确认」不执行，告诉对方已过期', async () => {
    const s = setup();
    await s.say('收到');
    s.tick(BOT_PENDING_TTL_MS + 1000);
    const r = await s.say('确认');
    expect(r).toContain('超过 10 分钟');
    expect(s.acts('task.accept')).toEqual([]);
  });

  it('确认词句末带标点也认（「确认。」）', async () => {
    const s = setup();
    await s.say('收到');
    await s.say('确认！');
    expect(s.acts('task.accept')).toHaveLength(1);
  });
});

describe('交进展：AI 草稿 → 确认 → 提交', () => {
  it('两项在办、没给编号：先问是哪一项；回编号 → assist.progress.draft → 草稿 + 审批人 → 确认 → task.progress 用草稿的值', async () => {
    const s = setup();
    const ask = await s.say('进度 60%，样品已到');
    expect(ask).toContain('这是哪一项任务的进展');
    expect(ask).toContain('1. 「主控芯片到货跟踪」');
    expect(ask).toContain('2. 「供应商对账」');
    expect(s.acts('assist.progress.draft')).toEqual([]);
    const draft = await s.say('1');
    expect(s.acts('assist.progress.draft')).toEqual([{ personId: 'p3', action: 'assist.progress.draft', payload: { taskId: 't1', text: '进度 60%，样品已到' } }]);
    expect(draft).toContain('AI 整理，提交前请核对');
    expect(draft).toContain('- 进度：60%');
    expect(draft).toContain('样品已到，正在做来料检验');
    expect(draft).toContain('没说预计哪天完成');
    expect(draft).toContain('提交后要 赵磊 审批');
    expect(draft).toContain('回复「确认」提交');
    expect(s.acts('task.progress')).toEqual([]);
    const done = await s.say('确认');
    expect(s.acts('task.progress')).toEqual([{ personId: 'p3', action: 'task.progress', payload: { id: 't1', percent: 60, note: '样品已到，正在做来料检验' } }]);
    expect(done).toContain('等 赵磊 审批');
    expect(s.acts('task.complete')).toEqual([]);
  });

  it('只有一项在办：直接出草稿；不用审批的直接生效，回「已更新到 N%」', async () => {
    const s = setup({ tasks: [task({ id: 't1', title: '主控芯片到货跟踪', status: 'in_progress', percent: 30 })], reviewNeeded: false });
    const draft = await s.say('搞定一半了');
    expect(draft).toContain('- 进度：60%');
    expect(draft).not.toContain('审批');
    expect(await s.say('确认')).toContain('进度更新到 60%');
  });

  it('草稿说做完了（complete=true）且任务在进行中 → 确认后 task.complete（带说明），不走 task.progress', async () => {
    const s = setup({ draft: { complete: true, percent: 100, note: '200 套全部到货，验收单已上传', hints: [] }, reviewNeeded: false });
    await s.say('我的任务');
    // 2.16.0：完成要附上成果，没带链接不出草稿
    expect(await s.say('1 做完了')).toContain('附件和链接至少一项');
    expect(s.acts('assist.progress.draft').at(-1)!.payload).toEqual({ taskId: 't1', text: '做完了' });
    const draft = await s.say('1 做完了 https://pan.example.com/s/abc');
    expect(draft).toContain('提交为：标记完成');
    expect(draft).toContain('成果链接：https://pan.example.com/s/abc');
    await s.say('确认');
    expect(s.acts('task.complete')).toEqual([{ personId: 'p3', action: 'task.complete', payload: { id: 't1', note: '200 套全部到货，验收单已上传', links: ['https://pan.example.com/s/abc'] } }]);
    expect(s.acts('task.progress')).toEqual([]);
  });

  it('进度 100% 就是标记完成（2.16.0）：没带链接不出草稿；带了走 task.complete', async () => {
    const s = setup({ draft: { complete: false, percent: 100, note: '对完了', hints: [] } });
    await s.say('我的任务');
    expect(await s.say('3 对账进度 100%')).toContain('附件和链接至少一项');
    await s.say('确认');
    expect(s.acts('task.progress')).toEqual([]);
    expect(s.acts('task.complete')).toEqual([]);
    expect(await s.say('3 对账进度 100% https://doc.example.com/x')).toContain('提交为：标记完成');
    await s.say('确认');
    expect(s.acts('task.complete')).toEqual([{ personId: 'p3', action: 'task.complete', payload: { id: 't3', note: '对完了', links: ['https://doc.example.com/x'] } }]);
    expect(s.acts('task.progress')).toEqual([]);
  });

  it('句首的数量不当编号（「10 个样品到了」「60% 了」）；「第二个」「任务 2」当编号', async () => {
    const s = setup();
    await s.say('我的任务');
    expect(await s.say('10 个样品到了')).toContain('这是哪一项任务的进展');
    expect(await s.say('60% 了')).toContain('这是哪一项任务的进展');
    expect(s.acts('assist.progress.draft')).toEqual([]);
    await s.say('我的任务');
    await s.say('第三个已经开始对账了');
    expect(s.acts('assist.progress.draft').at(-1)!.payload).toEqual({ taskId: 't3', text: '已经开始对账了' });
    await s.say('我的任务');
    await s.say('任务 1 进度 70%');
    expect(s.acts('assist.progress.draft').at(-1)!.payload).toEqual({ taskId: 't1', text: '进度 70%' });
  });

  it('任务还没接收：不出草稿，提示先「收到」', async () => {
    const s = setup();
    await s.say('我的任务');
    expect(await s.say('2 已经开始做了')).toContain('先回复「收到」接收');
    expect(s.acts('assist.progress.draft')).toEqual([]);
  });

  it('AI 不可用：回人话并指到手机页，不留待确认', async () => {
    const s = setup();
    s.handlers['assist.progress.draft'] = () => { throw new Error('AI 暂时不可用，请稍后再试'); };
    await s.say('我的任务');
    const r = await s.say('1 进度 80%');
    expect(r).toContain('AI 暂时不可用');
    expect(r).toContain('手机页');
    expect(await s.say('确认')).toContain('现在没有等你确认的操作');
    expect(s.acts('task.progress')).toEqual([]);
  });
});

describe('出错与限流', () => {
  it('执行时状态变了 / 没权限：回服务给的中文原话，不带栈', async () => {
    const s = setup();
    await s.say('收到');
    s.handlers['task.accept'] = () => { const e = new Error('任务当前状态是「进行中」，不能接收'); e.stack = 'Error: x\n    at Object.<anonymous> (/Users/a/b/service.ts:10:3)'; throw e; };
    const r = await s.say('确认');
    expect(r).toBe('任务当前状态是「进行中」，不能接收');
    expect(r).not.toContain('service.ts');
    s.handlers['task.list'] = () => { throw new Error('手机页不能执行这个操作，请在电脑端操作'); };
    expect(await s.say('我的任务')).toBe('手机页不能执行这个操作，请在电脑端操作');
  });

  it('同一个人一分钟最多处理 20 条，超出的不处理也不回', async () => {
    const s = setup();
    for (let i = 0; i < BOT_MAX_PER_MINUTE + 5; i++) await s.bridge.handleInbound({ kind: 'message', chatType: 'single', chatId: 'zhou', userId: 'zhou', text: '我的任务', reqId: `r${i}` });
    expect(s.acts('task.list')).toHaveLength(BOT_MAX_PER_MINUTE);
    s.tick(61_000);
    await s.bridge.handleInbound({ kind: 'message', chatType: 'single', chatId: 'zhou', userId: 'zhou', text: '我的任务', reqId: 'later' });
    expect(s.acts('task.list')).toHaveLength(BOT_MAX_PER_MINUTE + 1);
  });

  it('认不出的话：回用法，不调任何动作', async () => {
    const s = setup();
    const r = await s.say('今天天气怎么样');
    expect(r).toContain('没看懂');
    expect(r).toContain('「背景 2」');
    expect(s.calls).toEqual([]);
  });
});

describe('解析小工具', () => {
  it('中文编号、全角数字和百分号', () => {
    expect(parseBotIndex('2')).toBe(2);
    expect(parseBotIndex('两')).toBe(2);
    expect(parseBotIndex('十')).toBe(10);
    expect(parseBotIndex('十二')).toBe(12);
    expect(parseBotIndex('二十')).toBe(20);
    expect(parseBotIndex('二十三')).toBe(23);
    expect(parseBotIndex('十十')).toBeNull();
    expect(parseBotIndex('')).toBeNull();
    expect(normalizeBotText('　进度　６０％ ')).toBe('进度 60%');
  });
});

// ─── 经假长连接 ─────────────────────────────────────────────────────

class FakeWs implements WsLike {
  readyState = 0;
  sent: any[] = [];
  private h: Record<string, Array<(...a: any[]) => void>> = {};
  on(ev: string, cb: (...a: any[]) => void): this { (this.h[ev] ||= []).push(cb); return this; }
  emit(ev: string, ...a: unknown[]): void { for (const cb of this.h[ev] || []) cb(...a); }
  send(d: string): void { this.sent.push(JSON.parse(d)); }
  close(): void { this.readyState = 3; this.emit('close', 1000); }
  open(): void { this.readyState = 1; this.emit('open'); }
  frame(o: unknown): void { this.emit('message', JSON.stringify(o)); }
  subscribeId(): string { return String(this.sent.find((f) => f.cmd === 'aibot_subscribe')?.headers?.req_id || ''); }
}

async function waitFor<T>(fn: () => T | null | undefined | false, ms = 3000): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v as T;
    if (Date.now() - t0 > ms) throw new Error('waitFor timeout');
    await new Promise((r) => setTimeout(r, 5));
  }
}

describe('连接状态与收发', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('鉴权成功 → online；收到单聊文字 → 以本人身份处理 → aibot_respond_msg 透传原 req_id；stop → off', async () => {
    const s = setup();
    s.deps.now = undefined; // 走真实时间（长连接的超时 / 心跳用真定时器）
    const sockets: FakeWs[] = [];
    s.deps.wsFactory = () => { const w = new FakeWs(); sockets.push(w); return w; };
    const bridge = new WecomBotBridge(s.deps);
    bridge.start();
    expect(s.statuses.at(-1)![0]).toBe('connecting');
    const w = sockets[0]!;
    w.open();
    expect(w.sent[0]).toMatchObject({ cmd: 'aibot_subscribe', body: { bot_id: 'bot-1', secret: 'sec-1' } });
    w.frame({ headers: { req_id: w.subscribeId() }, errcode: 0 });
    expect(s.statuses.at(-1)).toEqual(['online', undefined]);

    w.frame({ cmd: 'aibot_msg_callback', headers: { req_id: 'req-9' }, body: { msgtype: 'text', chattype: 'single', from: { userid: 'zhou' }, text: { content: '我的任务' } } });
    const reply = await waitFor(() => w.sent.find((f) => f.cmd === 'aibot_respond_msg'));
    expect(reply.headers.req_id).toBe('req-9');
    expect(reply.body.msgtype).toBe('markdown');
    expect(reply.body.markdown.content).toContain('1. 「主控芯片到货跟踪」');
    expect(s.acts('task.list')[0]!.personId).toBe('p3');
    w.frame({ headers: { req_id: 'req-9' }, errcode: 0 });

    // 群里 @机器人：只提示私聊
    w.frame({ cmd: 'aibot_msg_callback', headers: { req_id: 'req-g' }, body: { msgtype: 'text', chattype: 'group', chatid: 'grp', from: { userid: 'zhou' }, text: { content: '@会议助手 我的任务' } } });
    const g = await waitFor(() => w.sent.find((f) => f.cmd === 'aibot_respond_msg' && f.headers.req_id === 'req-g'));
    expect(g.body.markdown.content).toContain('私信');
    expect(s.acts('task.list')).toHaveLength(1);
    w.frame({ headers: { req_id: 'req-g' }, errcode: 0 });

    // 没写 chattype 的消息：按群聊对待（不把任务信息回到可能是群的地方）
    w.frame({ cmd: 'aibot_msg_callback', headers: { req_id: 'req-x' }, body: { msgtype: 'text', chatid: 'grp2', from: { userid: 'zhou' }, text: { content: '我的任务' } } });
    const x = await waitFor(() => w.sent.find((f) => f.cmd === 'aibot_respond_msg' && f.headers.req_id === 'req-x'));
    expect(x.body.markdown.content).toContain('私信');
    expect(s.acts('task.list')).toHaveLength(1);
    w.frame({ headers: { req_id: 'req-x' }, errcode: 0 });

    await bridge.stop();
    expect(s.statuses.at(-1)).toEqual(['off', undefined]);
  });

  it('连续三次鉴权失败 → error，原因是 Bot ID / Secret 不对；中途重连期间算「连接中」并带原因', async () => {
    vi.useFakeTimers();
    const s = setup();
    const sockets: FakeWs[] = [];
    s.deps.wsFactory = () => { const w = new FakeWs(); sockets.push(w); return w; };
    const bridge = new WecomBotBridge(s.deps);
    bridge.start();
    for (let i = 0; i < 3; i++) {
      const w = sockets[i]!;
      w.open();
      w.frame({ headers: { req_id: w.subscribeId() }, errcode: 40058, errmsg: 'invalid secret' });
      if (i < 2) {
        expect(s.statuses.at(-1)![0]).toBe('connecting');
        expect(s.statuses.at(-1)![1]).toContain('鉴权失败');
        vi.advanceTimersByTime(60_000);
      }
    }
    const last = s.statuses.at(-1)!;
    expect(last[0]).toBe('error');
    expect(last[1]).toContain('Bot ID 或 Secret 不对');
    expect(sockets).toHaveLength(3);
    await bridge.stop();
  });

  it('同一个机器人在别处连上（disconnected_event）→ error，说明只能有一条连接', async () => {
    vi.useFakeTimers();
    const s = setup();
    const sockets: FakeWs[] = [];
    s.deps.wsFactory = () => { const w = new FakeWs(); sockets.push(w); return w; };
    const bridge = new WecomBotBridge(s.deps);
    bridge.start();
    const w = sockets[0]!;
    w.open();
    w.frame({ headers: { req_id: w.subscribeId() }, errcode: 0 });
    w.frame({ cmd: 'aibot_event_callback', headers: { req_id: 'e1' }, body: { event: { eventtype: 'disconnected_event' } } });
    expect(s.statuses.at(-1)![0]).toBe('error');
    expect(s.statuses.at(-1)![1]).toContain('只能有一条连接');
    await bridge.stop();
  });

  it('没填 Bot ID 或 Secret：不连，状态 off', () => {
    const s = setup();
    const factory = vi.fn();
    const bridge = new WecomBotBridge({ ...s.deps, secret: '', wsFactory: factory as any });
    bridge.start();
    expect(factory).not.toHaveBeenCalled();
    expect(s.statuses.at(-1)).toEqual(['off', undefined]);
  });
});

describe('审查补的几道闸（2.2.0）', () => {
  it('出草稿后任务在别处变了（手机页交了 80%）：回「确认」不执行，请对方重说', async () => {
    const s = setup({ reviewNeeded: false, draft: { percent: 40 }, tasks: [task({ id: 't1', title: '主控芯片到货跟踪', status: 'in_progress', percent: 30 })] });
    const r = await s.say('进度 40%，样品已到');
    expect(r).toContain('回复「确认」');
    // 本人在手机页上交了 80%
    s.tasks[0]!.percent = 80;
    s.tasks[0]!.progressLog = [{ at: 1, by: 'p3', percent: 80, note: '手机页交的' } as any];
    const c = await s.say('确认');
    expect(c).toContain('在你确认前有了变化');
    expect(s.acts('task.progress')).toEqual([]);
    expect(s.tasks[0]!.percent).toBe(80);
  });

  it('接收也一样：出草稿后被转给别人 / 状态变了，确认不执行', async () => {
    const s = setup();
    expect(await s.say('收到')).toContain('将接收任务');
    s.tasks[1]!.status = 'not_started';
    expect(await s.say('确认')).toContain('在你确认前有了变化');
    expect(s.acts('task.accept')).toEqual([]);
  });

  it('企微重投同一条消息（同一个 msgid）：只处理一次，「确认」不会被执行两次', async () => {
    const s = setup({ reviewNeeded: false, draft: { percent: 40 }, tasks: [task({ id: 't1', title: '主控芯片到货跟踪', status: 'in_progress', percent: 30 })] });
    await s.say('进度 40%，样品已到', { msgId: 'm1' });
    expect(await s.say('确认', { msgId: 'm2' })).toContain('40%');
    expect(await s.say('确认', { msgId: 'm2' })).toBeNull();
    expect(s.acts('task.progress')).toHaveLength(1);
  });

  it('别人写的标题 / 交付标准 / 执行建议里的链接和 @：换成全角，不会变成可点的链接或真 @ 人', async () => {
    const s = setup({
      tasks: [task({ id: 't1', title: '点[这里](http://evil.example) <@all>', status: 'in_progress', standard: '见 [文档](http://x.example)\n第二行 <@zhao>', actions: '1. **怎么做**：打开 [链接](http://y.example)' })],
    });
    const list = await s.say('我的任务');
    expect(list).not.toMatch(/\[这里\]\(|<@all>/);
    expect(list).toContain('［这里］');
    const bg = (await s.say('背景 1'))!;
    expect(bg).not.toMatch(/\]\(http|<@/);
    expect(bg).toContain('第二行 ＜@zhao＞');
    expect(bg).toContain('**怎么做**'); // 加粗照留
  });
});
