/**
 * AI 助手 · 渲染层状态（浮窗与整页共用一份）。
 *
 * 回答在主进程里生成：这里只发起、订阅进度（ai.progress / ai.done）。页面重新挂载或整窗刷新后，
 * 先用 ai.state 拿到还在生成的回复（含已收到的部分）再订阅 —— 不会重新调用模型。
 * 当前对话、输入草稿、模式记在本机（localStorage），切页 / 收起浮窗 / 刷新都不丢。
 */
import { reactive } from 'vue';
import { errorMessage, hub } from '../shared';
import type {
  AiDoneEvent, AiProgressEvent, AssistantConversation, AssistantMode, AssistantScope, AssistantState, ConversationSummary,
  McpStatus, RunningTurn,
} from '../../../../main/services/creatorHub/assistant/types';

const LS_KEY = 'creator-hub.assistant';

interface Persisted { currentId: string; draft: string; mode: AssistantMode; taskId: string }

function loadPersisted(): Persisted {
  try {
    const v = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    return {
      currentId: typeof v.currentId === 'string' ? v.currentId : '',
      draft: typeof v.draft === 'string' ? v.draft.slice(0, 4000) : '',
      mode: ['chat', 'diagnose', 'workflow'].includes(v.mode) ? v.mode : 'chat',
      taskId: typeof v.taskId === 'string' ? v.taskId : '',
    };
  } catch {
    return { currentId: '', draft: '', mode: 'chat', taskId: '' };
  }
}

const p0 = loadPersisted();

export const ai = reactive({
  loaded: false,
  loading: false,
  error: '',
  conversations: [] as ConversationSummary[],
  running: {} as Record<string, RunningTurn>,
  current: null as AssistantConversation | null,
  currentId: p0.currentId,
  draft: p0.draft,
  mode: p0.mode as AssistantMode,
  taskId: p0.taskId,
  mcp: null as McpStatus | null,
  sending: false,
});

export function persist(): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ currentId: ai.currentId, draft: ai.draft, mode: ai.mode, taskId: ai.taskId }));
  } catch { /* 隐私模式 */ }
}

type On = (event: string, fn: (payload: any) => void) => () => void;
let subscribers = 0;
let offs: Array<() => void> = [];

function onProgress(p: AiProgressEvent): void {
  if (!p || typeof p.turnId !== 'string') return;
  ai.running[p.turnId] = { turnId: p.turnId, conversationId: p.conversationId, partial: String(p.partial || ''), stage: String(p.stage || ''), startedAt: ai.running[p.turnId]?.startedAt || Date.now() };
  const t = ai.current?.id === p.conversationId ? ai.current.turns.find((x) => x.id === p.turnId) : undefined;
  if (t) t.partial = String(p.partial || '');
}

function onDone(p: AiDoneEvent): void {
  if (!p || typeof p.turnId !== 'string') return;
  delete ai.running[p.turnId];
  if (ai.current?.id === p.conversationId) void openConversation(p.conversationId);
  void refresh(false);
}

/** 挂载时调用：订阅进度并拉一次当前状态；返回取消订阅 */
export function attachAssistant(on: On): () => void {
  subscribers += 1;
  if (subscribers === 1) offs = [on('ai.progress', onProgress), on('ai.done', onDone)];
  void refresh(true);
  return () => {
    subscribers -= 1;
    if (subscribers <= 0) { subscribers = 0; offs.forEach((f) => f()); offs = []; }
  };
}

export async function refresh(reopen: boolean): Promise<void> {
  ai.loading = true;
  try {
    const s = await hub<AssistantState>('ai.state');
    ai.conversations = s.conversations;
    ai.running = Object.fromEntries(s.running.map((r) => [r.turnId, r]));
    ai.mcp = s.mcp;
    ai.loaded = true;
    ai.error = '';
    if (reopen && ai.currentId) {
      if (s.conversations.some((c) => c.id === ai.currentId)) await openConversation(ai.currentId);
      else newConversation();
    }
  } catch (e) {
    ai.error = errorMessage(e);
  } finally {
    ai.loading = false;
  }
}

export async function openConversation(id: string): Promise<void> {
  try {
    const c = await hub<AssistantConversation>('ai.conversation', { id });
    // 还在生成的：用最新推来的部分正文（比拉取时更新）
    for (const t of c.turns) if (ai.running[t.id]) t.partial = ai.running[t.id].partial;
    ai.current = c;
    ai.currentId = c.id;
    persist();
  } catch (e) {
    ai.error = errorMessage(e);
    if (ai.currentId === id) newConversation();
  }
}

export function newConversation(): void {
  ai.current = null;
  ai.currentId = '';
  persist();
}

/** 当前对话里正在生成的那一轮 */
export function runningTurnId(): string {
  const c = ai.current;
  if (!c) return '';
  const t = c.turns.find((x) => x.status === 'running' && ai.running[x.id]);
  return t?.id || '';
}

export interface AskOutcome { note?: string }

export async function ask(question: string, scope: AssistantScope): Promise<AskOutcome> {
  ai.sending = true;
  try {
    const r = await hub<{ conversationId: string; turnId: string; newConversation: boolean; note?: string }>('ai.ask', {
      ...(ai.currentId ? { conversationId: ai.currentId } : {}),
      question, mode: ai.mode, scope, ...(ai.mode === 'diagnose' ? { taskId: ai.taskId } : {}),
    });
    ai.running[r.turnId] = { turnId: r.turnId, conversationId: r.conversationId, partial: '', stage: '', startedAt: Date.now() };
    ai.currentId = r.conversationId;
    ai.draft = '';
    persist();
    await openConversation(r.conversationId);
    void refresh(false);
    return r.note ? { note: r.note } : {};
  } finally {
    ai.sending = false;
  }
}

export async function stop(turnId: string): Promise<void> {
  await hub('ai.stop', { turnId });
  delete ai.running[turnId];
  if (ai.currentId) await openConversation(ai.currentId);
}

export async function removeConversation(id: string): Promise<void> {
  await hub('ai.conversation.remove', { id });
  if (ai.currentId === id) newConversation();
  await refresh(false);
}

export async function clearHistory(): Promise<number> {
  const r = await hub<{ count: number }>('ai.history.clear');
  if (ai.currentId && !ai.conversations.some((c) => c.id === ai.currentId && c.running)) newConversation();
  await refresh(false);
  return r.count;
}
