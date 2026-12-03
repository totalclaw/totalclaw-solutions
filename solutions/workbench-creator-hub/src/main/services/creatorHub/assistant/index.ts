/**
 * 多平台内容运营工作台 · AI 助手与本机只读 MCP（主进程功能区入口，Y01–Y03、Y05–Y07）。
 *
 * 决定（docs/creator-hub-gap-review.md 第二十四组）：数据问答只用本机数据；MCP 只读。
 *   - 问答 / 诊断 / 草稿的证据都来自本工作台自己的 creator-hub/*.json（只读），脱敏后发给宿主统一模型通道；
 *   - 草稿只提议，人逐步确认后由界面调现成的 monitor.save / collect.job.save 创建；
 *   - 本区只写 creator-hub/assistant.json 与 creator-hub/mcp/ 下的脚本。
 * action 前缀 ai.；boot 摘要 ext.assistant = { conversations }。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { createWorkbenchLlm } from '../../workbenchLlm';
import { SCENARIOS, scenarioOf } from '../../../../shared/creatorHub/risk';
import { CreatorHubError, platformLabel, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { loadHubData } from './evidence';
import { MCP_SCRIPT_REL, McpManager } from './mcp';
import { AssistantRunner, type LlmFn } from './runner';
import { AssistantStore } from './store';
import { stepAction } from './workflow';
import type { AssistantConversation, AssistantState, WorkflowStepState } from './types';

const STEP_STATES: readonly WorkflowStepState[] = ['done', 'failed', 'skipped', 'pending'];

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const store = new AssistantStore({ read: (rel, fb) => core.io.read(rel, fb), write: (rel, v) => core.io.write(rel, v) });
  store.recoverInterrupted(core.now());

  // 模型：要边收边显示正文、拿到实际用的模型名，所以自己建一个 workbenchLlm（与 core.llmText 同一条宿主通道）
  let llm: LlmFn;
  try {
    const wl = createWorkbenchLlm(env.deps as any, { logTag: 'creator-hub-ai', moduleModel: () => '' });
    llm = async (prompt, o) => {
      let acc = '';
      const r = await wl.llm('assistant', prompt, o.timeoutMs, {
        onActivity: (a) => {
          if (a.kind === 'text' && a.delta) { acc += a.delta; o.onDelta(acc); }
        },
      });
      return { text: r.text, model: r.model };
    };
  } catch {
    llm = async (prompt, o) => ({ text: await core.llmText('assistant', prompt, o.timeoutMs) });
  }

  const runner = new AssistantRunner({
    store,
    loadData: () => loadHubData((rel, fb) => core.io.read(rel, fb)),
    platforms: () => core.platforms(),
    llm,
    emit: (event, payload) => env.emit(event, payload),
    now: () => core.now(),
    minIntervalHours: () => SCENARIOS[scenarioOf(core.settings().scenario)].minIntervalHours,
    label: (id) => platformLabel(id),
    audit: (kind, detail) => core.audit(kind, detail),
  });

  const mcp = new McpManager({
    scriptPath: env.dataPath(MCP_SCRIPT_REL),
    dataDir: env.dataPath('creator-hub'),
    execPath: process.execPath,
    store,
    now: () => core.now(),
  });
  try { mcp.sync(); } catch { /* 写不了脚本不影响助手本身 */ }

  env.bootPart('assistant', () => ({ conversations: store.count() }));

  const idOf = (v: unknown, what: string): string => {
    const s = typeof v === 'string' ? v.trim() : '';
    if (!s || s.length > 80) throw new CreatorHubError('BAD_ID', i18nT('缺少{p0}', { p0: what }));
    return s;
  };

  /** 对话（还在生成的回复带上已收到的部分） */
  const withLive = (c: AssistantConversation): AssistantConversation => {
    const live = new Map(runner.running().map((r) => [r.turnId, r]));
    return { ...c, turns: c.turns.map((t) => (live.has(t.id) ? { ...t, partial: live.get(t.id)!.partial } : t)) };
  };

  h('ai.state', (): AssistantState => ({ conversations: store.summaries(runner.runningIds()), running: runner.running(), mcp: mcp.status() }));

  h('ai.conversation', (p) => {
    const c = store.get(idOf(p.id, i18nT('对话编号')));
    if (!c) throw new CreatorHubError('NOT_FOUND', i18nT('这条对话已经不在了'));
    return withLive(c);
  });

  h('ai.ask', (p) => runner.ask({ conversationId: p.conversationId, question: p.question, mode: p.mode, scope: p.scope, taskId: p.taskId }));

  h('ai.stop', (p) => runner.stop(p.turnId));

  h('ai.conversation.remove', (p) => {
    const id = idOf(p.id, i18nT('对话编号'));
    const running = runner.runningIds();
    store.mutate((f) => {
      const c = f.conversations.find((x) => x.id === id);
      if (c?.turns.some((t) => running.has(t.id))) throw new CreatorHubError('BUSY', i18nT('这条对话还有回答在生成，先停止再删除'));
      f.conversations = f.conversations.filter((x) => x.id !== id);
    });
    return { ok: true };
  });

  h('ai.history.clear', () => {
    const running = runner.runningIds();
    const removed = store.mutate((f) => {
      const before = f.conversations.length;
      f.conversations = f.conversations.filter((c) => c.turns.some((t) => running.has(t.id)));
      return before - f.conversations.length;
    });
    core.audit('ai.history.clear', String(removed));
    return { count: removed };
  });

  /** 工作流草稿：取某一步要调用的现成 action 和参数（界面拿去调，调完回报结果） */
  h('ai.workflow.step', (p) => {
    const c = store.get(idOf(p.conversationId, i18nT('对话编号')));
    const t = c?.turns.find((x) => x.id === p.turnId);
    const wf = t?.workflow;
    const i = Number(p.index);
    if (!wf || !Number.isInteger(i) || i < 0 || i >= wf.steps.length) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这一步草稿'));
    if (p.hash !== wf.hash) throw new CreatorHubError('CHANGED', i18nT('草稿内容和你看到的不一致，请刷新后再确认'));
    if (wf.stepStates[i]?.state === 'done') throw new CreatorHubError('DONE', i18nT('这一步已经创建过了'));
    return stepAction(wf.steps[i]);
  });

  h('ai.workflow.mark', (p) => {
    const convId = idOf(p.conversationId, i18nT('对话编号'));
    const state = (STEP_STATES as readonly string[]).includes(String(p.state)) ? (p.state as WorkflowStepState) : null;
    if (!state) throw new CreatorHubError('BAD_STATE', i18nT('步骤状态不对'));
    const i = Number(p.index);
    const out = store.mutate((f) => {
      const c = f.conversations.find((x) => x.id === convId);
      const t = c?.turns.find((x) => x.id === p.turnId);
      const wf = t?.workflow;
      if (!c || !wf || !Number.isInteger(i) || i < 0 || i >= wf.steps.length) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这一步草稿'));
      wf.stepStates[i] = {
        state, at: core.now(),
        ...(typeof p.resultId === 'string' && p.resultId ? { resultId: p.resultId.slice(0, 80) } : {}),
        ...(typeof p.error === 'string' && p.error ? { error: p.error.slice(0, 300) } : {}),
      };
      c.updatedAt = core.now();
      return wf;
    });
    if (state === 'done') core.audit('ai.workflow.apply', `${String(p.turnId).slice(0, 40)} #${i + 1}`);
    return out;
  });

  h('ai.mcp.status', () => mcp.status());
  h('ai.mcp.enable', () => { const s = mcp.enable(); core.audit('ai.mcp.enable', s.scriptPath); return s; });
  h('ai.mcp.disable', () => { const s = mcp.disable(); core.audit('ai.mcp.disable', ''); return s; });
  h('ai.mcp.test', async () => ({ result: await mcp.test(), status: mcp.status() }));
  h('ai.mcp.reveal', () => {
    const s = mcp.status();
    if (!s.enabled) throw new CreatorHubError('NOT_ENABLED', i18nT('还没有启用本机 MCP'));
    env.reveal(s.scriptPath);
    return { ok: true };
  });
}
