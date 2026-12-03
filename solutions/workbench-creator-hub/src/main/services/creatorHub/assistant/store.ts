/**
 * AI 助手 · 本机对话存储（creator-hub/assistant.json，只本功能区写）。
 *
 * 上限：最多 40 条对话、每条最多 30 轮；证据原文只保留最近 40 轮（更早的清掉证据、留问答与核对结果），
 * 免得文件越长越大。应用重启时还在「生成中」的回复标成「中断」，不自动重新调用模型。
 */
import type { AssistantConversation, AssistantTurn, ConversationSummary, McpTestResult } from './types';

export const ASSISTANT_FILE = 'creator-hub/assistant.json';
export const MAX_CONVERSATIONS = 40;
export const MAX_TURNS = 30;
export const EVIDENCE_KEEP_TURNS = 40;

export interface AssistantFile {
  version: 1;
  conversations: AssistantConversation[];
  mcp: { enabled: boolean; lastTest?: McpTestResult };
}

export interface StoreIo {
  read<T>(rel: string, fallback: T): T;
  write(rel: string, value: unknown): void;
}

export class AssistantStore {
  private cachedCount: number | null = null;

  constructor(private readonly io: StoreIo) {}

  /** 对话条数（boot 摘要用：只在第一次读文件，之后跟着写入更新） */
  count(): number {
    if (this.cachedCount === null) this.cachedCount = this.load().conversations.length;
    return this.cachedCount;
  }

  load(): AssistantFile {
    let raw: any = {};
    try { raw = this.io.read<any>(ASSISTANT_FILE, {}); } catch { raw = {}; }
    const convs: AssistantConversation[] = (Array.isArray(raw?.conversations) ? raw.conversations : [])
      .filter((c: any) => c && typeof c.id === 'string' && Array.isArray(c.turns));
    const mcp = raw?.mcp && typeof raw.mcp === 'object' ? { enabled: !!raw.mcp.enabled, ...(raw.mcp.lastTest ? { lastTest: raw.mcp.lastTest } : {}) } : { enabled: false };
    return { version: 1, conversations: convs, mcp };
  }

  save(f: AssistantFile): void {
    f.conversations.sort((a, b) => b.updatedAt - a.updatedAt);
    f.conversations = f.conversations.slice(0, MAX_CONVERSATIONS);
    for (const c of f.conversations) if (c.turns.length > MAX_TURNS) c.turns = c.turns.slice(-MAX_TURNS);
    // 证据只留最近 EVIDENCE_KEEP_TURNS 轮
    const all = f.conversations.flatMap((c) => c.turns).sort((a, b) => b.at - a.at);
    for (const t of all.slice(EVIDENCE_KEEP_TURNS)) {
      if (t.evidence.length) { t.evidence = []; t.evidenceTrimmed = true; }
    }
    this.io.write(ASSISTANT_FILE, f);
    this.cachedCount = f.conversations.length;
  }

  /** 改一下再存（读-改-写在同一个同步调用里完成） */
  mutate<T>(fn: (f: AssistantFile) => T): T {
    const f = this.load();
    const r = fn(f);
    this.save(f);
    return r;
  }

  get(id: string): AssistantConversation | undefined {
    return this.load().conversations.find((c) => c.id === id);
  }

  summaries(runningIds: Set<string>): ConversationSummary[] {
    return this.load().conversations
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((c) => ({
        id: c.id, title: c.title, scope: c.scope, createdAt: c.createdAt, updatedAt: c.updatedAt, turns: c.turns.length,
        lastQuestion: c.turns.length ? c.turns[c.turns.length - 1].question.slice(0, 120) : '',
        running: c.turns.some((t) => t.status === 'running' && runningIds.has(t.id)),
      }));
  }

  updateTurn(convId: string, turnId: string, patch: Partial<AssistantTurn>, now: number): AssistantTurn | undefined {
    return this.mutate((f) => {
      const c = f.conversations.find((x) => x.id === convId);
      const t = c?.turns.find((x) => x.id === turnId);
      if (!c || !t) return undefined;
      Object.assign(t, patch);
      c.updatedAt = now;
      return t;
    });
  }

  /** 重启后：还在「生成中」的标成中断（已收到的部分正文保留） */
  recoverInterrupted(now: number): number {
    let n = 0;
    const f = this.load();
    for (const c of f.conversations) {
      for (const t of c.turns) {
        if (t.status === 'running') { t.status = 'interrupted'; t.finishedAt = now; n += 1; }
      }
    }
    if (n) this.save(f);
    return n;
  }
}
