/**
 * 后台回答：用假模型（不碰任何真实模型）走提问 → 流式进度 → 回核 → 存档；追问、换范围、停止、失败、草稿、重启中断。
 */
import { describe, expect, it } from 'vitest';
import { CREATOR_PLATFORMS } from '../../../../shared/creatorHub/platforms';
import { loadHubData } from './evidence';
import { AssistantRunner, MAX_RUNNING, type LlmFn } from './runner';
import { AssistantStore } from './store';
import { UNVERIFIED_MARK } from './verify';
import { NOW, memIo } from './__fixtures__/data';

function setup(llm: LlmFn) {
  const io = memIo();
  const store = new AssistantStore(io);
  const events: Array<[string, any]> = [];
  const audits: string[] = [];
  const runner = new AssistantRunner({
    store,
    loadData: () => loadHubData(io.read),
    platforms: () => CREATOR_PLATFORMS.map((p) => ({ ...p })),
    llm,
    emit: (e, p) => events.push([e, p]),
    now: () => NOW,
    minIntervalHours: () => 3,
    label: (id) => id,
    audit: (k, d) => audits.push(`${k} ${d}`),
  });
  return { io, store, events, audits, runner };
}

/** 可控的假模型：每次调用记下提示词，由测试决定何时、返回什么 */
function controllable() {
  const calls: Array<{ prompt: string; onDelta: (s: string) => void; resolve: (t: string) => void; reject: (e: Error) => void }> = [];
  const llm: LlmFn = (prompt, o) => new Promise((resolve, reject) => {
    calls.push({ prompt, onDelta: o.onDelta, resolve: (t) => resolve({ text: t, model: 'fake/model' }), reject });
  });
  return { calls, llm };
}

describe('数据问答', () => {
  it('提问立刻返回；正文边收边推；完成后数字回核、推理拆出、用量写「未提供」、证据随消息保存', async () => {
    const m = controllable();
    const { runner, store, events, audits } = setup(m.llm);
    const r = runner.ask({ question: '哪个平台涨粉最快？', mode: 'chat', scope: 'all' });
    expect(r.newConversation).toBe(true);
    expect(runner.running()).toHaveLength(1);
    expect(m.calls[0].prompt).toContain('【证据】');
    expect(m.calls[0].prompt).toContain('哪个平台涨粉最快？');
    expect(m.calls[0].prompt).not.toContain('评论人张小喵');
    m.calls[0].onDelta('<think>看粉丝趋势</think>抖音');
    await new Promise((res) => setTimeout(res, 250));
    m.calls[0].onDelta('<think>看粉丝趋势</think>抖音近 7 天涨了 345');
    expect(runner.running()[0].partial).toContain('抖音近 7 天涨了 345');
    m.calls[0].resolve('<think>看粉丝趋势</think>抖音近 7 天涨了 345 [E3]，粉丝 99999。');
    await runner.idle();
    const turn = store.get(r.conversationId)!.turns[0];
    expect(turn.status).toBe('done');
    expect(turn.reasoning).toBe('看粉丝趋势');
    expect(turn.answer).toBe(`抖音近 7 天涨了 345 [E3]，粉丝 99999${UNVERIFIED_MARK}。`);
    expect(turn.check).toMatchObject({ unverified: ['99999'], removed: 0 });
    expect(turn.usage).toMatchObject({ inputTokens: null, outputTokens: null, totalTokens: null, cost: null, source: 'none' });
    expect(turn.usage!.promptChars).toBeGreaterThan(100);
    expect(turn.model).toBe('fake/model');
    expect(turn.evidence.length).toBeGreaterThan(3);
    expect(events.some(([e]) => e === 'ai.progress')).toBe(true);
    expect(events[events.length - 1]).toEqual(['ai.done', { turnId: r.turnId, conversationId: r.conversationId, status: 'done' }]);
    expect(runner.running()).toEqual([]);
    expect(audits[0]).toContain('ai.ask chat');
    expect(audits[0]).not.toContain('涨粉');
  });

  it('追问带上同一条对话之前的问答；换了平台范围另开一条对话、不带旧历史', async () => {
    const m = controllable();
    const { runner, store } = setup(m.llm);
    const a = runner.ask({ question: '第一问', mode: 'chat', scope: 'douyin' });
    m.calls[0].resolve('抖音粉丝 12345');
    await runner.idle();
    const b = runner.ask({ question: '第二问', mode: 'chat', scope: 'douyin', conversationId: a.conversationId });
    expect(b.conversationId).toBe(a.conversationId);
    expect(b.newConversation).toBe(false);
    expect(m.calls[1].prompt).toContain('【之前的问答】');
    expect(m.calls[1].prompt).toContain('问：第一问');
    m.calls[1].resolve('好的');
    await runner.idle();
    const c = runner.ask({ question: '第三问', mode: 'chat', scope: 'xiaohongshu', conversationId: a.conversationId });
    expect(c.conversationId).not.toBe(a.conversationId);
    expect(c.note).toBeTruthy();
    expect(m.calls[2].prompt).not.toContain('第一问');
    m.calls[2].resolve('好的');
    await runner.idle();
    expect(store.get(a.conversationId)!.turns).toHaveLength(2);
  });

  it('停止：立刻标已停止并保留已收到的部分；模型之后再回也不采用', async () => {
    const m = controllable();
    const { runner, store, events } = setup(m.llm);
    const r = runner.ask({ question: '问', mode: 'chat', scope: 'all' });
    m.calls[0].onDelta('已经收到的一半');
    expect(runner.stop(r.turnId)).toEqual({ ok: true });
    m.calls[0].resolve('完整答复');
    await runner.idle();
    await new Promise((res) => setTimeout(res, 10));
    const t = store.get(r.conversationId)!.turns[0];
    expect(t.status).toBe('stopped');
    expect(t.partial).toBe('已经收到的一半');
    expect(t.answer).toBe('');
    expect(events.filter(([e]) => e === 'ai.done')).toHaveLength(1);
    expect(runner.stop(r.turnId)).toEqual({ ok: false });
  });

  it('模型出错：标失败并写原因；同时最多 2 个在跑；空问题 / 诊断没选任务被拒', async () => {
    const m = controllable();
    const { runner, store } = setup(m.llm);
    expect(() => runner.ask({ question: '  ', mode: 'chat', scope: 'all' })).toThrow();
    expect(() => runner.ask({ question: '为什么', mode: 'diagnose', scope: 'all' })).toThrow();
    expect(() => runner.ask({ question: '为什么', mode: 'diagnose', scope: 'all', taskId: 'nope' })).toThrow();
    expect(() => runner.ask({ question: 'x', mode: 'chat', scope: 'weibo' })).toThrow();
    const a = runner.ask({ question: '一', mode: 'chat', scope: 'all' });
    runner.ask({ question: '二', mode: 'chat', scope: 'all' });
    expect(MAX_RUNNING).toBe(2);
    expect(() => runner.ask({ question: '三', mode: 'chat', scope: 'all' })).toThrow();
    m.calls[0].reject(new Error('通道不可用'));
    m.calls[1].resolve('ok');
    await runner.idle();
    const t = store.get(a.conversationId)!.turns[0];
    expect(t.status).toBe('failed');
    expect(t.error).toContain('通道不可用');
  });

  it('建议绕开风控的句子被删掉并计数', async () => {
    const m = controllable();
    const { runner, store } = setup(m.llm);
    const r = runner.ask({ question: '抖音为什么读不了', mode: 'chat', scope: 'douyin' });
    m.calls[0].resolve('抖音在冷却。可以换个代理 IP 继续读。等冷却结束再读。');
    await runner.idle();
    const t = store.get(r.conversationId)!.turns[0];
    expect(t.answer).not.toContain('代理');
    expect(t.check!.removed).toBe(1);
  });
});

describe('任务诊断', () => {
  it('证据是这个任务相关的内容', async () => {
    const m = controllable();
    const { runner, store } = setup(m.llm);
    const r = runner.ask({ question: '这个任务为什么失败？', mode: 'diagnose', scope: 'all', taskId: 't-fail' });
    expect(m.calls[0].prompt).toContain('## 你可以做的');
    expect(m.calls[0].prompt).toContain('t-fail');
    m.calls[0].resolve('## 发生了什么\n平台出现验证 [E1]');
    await runner.idle();
    const t = store.get(r.conversationId)!.turns[0];
    expect(t.taskId).toBe('t-fail');
    expect(t.evidence.map((e) => e.label)).toContain('规则初判');
  });
});

describe('工作流草稿', () => {
  it('模型给 JSON → 校验后的草稿存进消息；格式不对标失败', async () => {
    const m = controllable();
    const { runner, store } = setup(m.llm);
    const r = runner.ask({ question: '帮我盯一下露营相关内容', mode: 'workflow', scope: 'all' });
    expect(m.calls[0].prompt).toContain('"action":"collect"');
    m.calls[0].resolve('```json\n{"reply":"起草了两步","title":"露营观察","steps":[{"action":"collect","platforms":["douyin","wxchannels"],"keywords":["露营"]},{"action":"monitor","platform":"douyin","kind":"keyword","query":"露营装备","intervalHours":6}],"notes":[],"unsupported":["定时日报不支持"]}\n```');
    await runner.idle();
    const t = store.get(r.conversationId)!.turns[0];
    expect(t.status).toBe('done');
    expect(t.answer).toBe('起草了两步');
    expect(t.workflow!.steps).toEqual([{ action: 'collect', platforms: ['douyin'], keywords: ['露营'] }]);
    expect(t.workflow!.unsupported.length).toBe(3); // 原有一条 + 视频号 + 重复监控

    const r2 = runner.ask({ question: '再来', mode: 'workflow', scope: 'all', conversationId: r.conversationId });
    m.calls[1].resolve('我不知道');
    await runner.idle();
    expect(store.get(r2.conversationId)!.turns[1].status).toBe('failed');
  });
});

describe('重启恢复', () => {
  it('上次还在生成的标成中断，不自动重新调用模型', () => {
    const io = memIo();
    io.write('creator-hub/assistant.json', {
      version: 1, mcp: { enabled: false },
      conversations: [{ id: 'c', title: 't', scope: 'all', createdAt: 1, updatedAt: 1, turns: [{ id: 'x', at: 1, question: 'q', mode: 'chat', scope: 'all', status: 'running', answer: '', partial: '半句', evidence: [], startedAt: 1 }] }],
    });
    const store = new AssistantStore(io);
    expect(store.recoverInterrupted(5)).toBe(1);
    const t = store.get('c')!.turns[0];
    expect(t.status).toBe('interrupted');
    expect(t.partial).toBe('半句');
    expect(store.count()).toBe(1);
  });

  it('对话数与每条轮数有上限，较早的证据被清掉', () => {
    const io = memIo();
    const store = new AssistantStore(io);
    store.mutate((f) => {
      for (let i = 0; i < 50; i += 1) {
        f.conversations.push({ id: `c${i}`, title: 't', scope: 'all', createdAt: i, updatedAt: i, turns: Array.from({ length: 35 }, (_, j) => ({ id: `t${i}-${j}`, at: i * 100 + j, question: 'q', mode: 'chat' as const, scope: 'all' as const, status: 'done' as const, answer: 'a', evidence: [{ id: 'E1', label: 'x', text: '{}' }], startedAt: 0 })) });
      }
    });
    const f = store.load();
    expect(f.conversations).toHaveLength(40);
    expect(f.conversations.every((c) => c.turns.length === 30)).toBe(true);
    expect(f.conversations.flatMap((c) => c.turns).filter((t) => t.evidence.length).length).toBe(40);
    expect(f.conversations[0].id).toBe('c49');
  });
});
