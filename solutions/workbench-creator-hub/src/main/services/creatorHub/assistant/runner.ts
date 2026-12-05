/**
 * AI 助手 · 后台回答（Y01 数据问答 / Y02 任务诊断 / Y03 工作流草稿 / Y05 推理与用量 / Y06 对话、追问、停止、重订阅）。
 *
 * 生成在主进程里跑：界面提问后立刻返回 turnId，正文边收边经 emit('ai.progress') 推给界面；界面刷新 / 重开后
 * 用 ai.state 拿到还在跑的回复（含已收到的部分）再订阅，不会重新调用模型。
 *
 *   - 追问：只带本机保存的同一条对话里之前的问答（最多 6 轮、限长），不接受界面传来的历史；
 *     换了平台范围就另开一条对话（旧对话的历史不带到新范围）；
 *   - 停止：本轮立刻标「已停止」，已收到的部分保留。宿主模型通道不支持中途取消请求，模型那边这次调用可能仍会跑完，
 *     结果不再采用；
 *   - 同时最多 2 个回复在生成，每个最长 180 秒；
 *   - 每条答复：拆出 <think> 推理内容 → 删掉建议绕开风控的句子 → 数字回证据核对，对不上的标「未核实」；
 *   - 用量：宿主模型通道不回传 token / 费用，记 null（界面显示「未提供」），另记真实字数。
 */
import { randomUUID } from 'node:crypto';
import { t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, type CreatorPlatformDef } from '../../../../shared/creatorHub/platforms';
import { CreatorHubError } from '../core';
import { parseJsonLoose } from '../extract';
import { buildDataPack, buildTaskPack, packText, type HubData } from './evidence';
import { chatPrompt, diagnosePrompt, workflowPrompt, type HistoryTurn } from './prompts';
import { clip } from './privacy';
import { AssistantStore } from './store';
import { splitReasoning, stripBypass, verifyNumbers, UNVERIFIED_MARK } from './verify';
import { validateDraft } from './workflow';
import type { AiDoneEvent, AiProgressEvent, AssistantConversation, AssistantMode, AssistantScope, AssistantTurn, RunningTurn, TurnUsage } from './types';
import { userFacingError } from '../../../utils/userFacingError';

export const MAX_RUNNING = 2;
export const RUN_TIMEOUT_MS = 180_000;
export const MAX_QUESTION = 2000;
const HISTORY_TURNS = 6;
const HISTORY_CHARS = 10_000;
const EMIT_GAP_MS = 200;

export type LlmFn = (prompt: string, opts: { onDelta: (soFar: string) => void; timeoutMs: number }) => Promise<{ text: string; model?: string }>;

export interface RunnerDeps {
  store: AssistantStore;
  loadData: () => HubData;
  platforms: () => CreatorPlatformDef[];
  llm: LlmFn;
  emit: (event: string, payload: unknown) => void;
  now: () => number;
  minIntervalHours: () => number;
  label: (id: string) => string;
  audit?: (kind: string, detail: string) => void;
}

export interface AskInput {
  conversationId?: unknown;
  question?: unknown;
  mode?: unknown;
  scope?: unknown;
  taskId?: unknown;
}

export interface AskResult {
  conversationId: string;
  turnId: string;
  newConversation: boolean;
  /** 为什么另开了对话（范围变了） */
  note?: string;
}

interface Live {
  conversationId: string;
  partial: string;
  stage: string;
  startedAt: number;
  stopped: boolean;
  lastEmit: number;
  done: Promise<void>;
}

const MODES: readonly AssistantMode[] = ['chat', 'diagnose', 'workflow'];

function plainAnswer(t: AssistantTurn): string {
  return String(t.answer || '').split(UNVERIFIED_MARK).join('');
}

export class AssistantRunner {
  private live = new Map<string, Live>();

  constructor(private readonly d: RunnerDeps) {}

  running(): RunningTurn[] {
    return [...this.live.entries()].map(([turnId, l]) => ({ turnId, conversationId: l.conversationId, partial: l.partial, stage: l.stage, startedAt: l.startedAt }));
  }

  runningIds(): Set<string> {
    return new Set(this.live.keys());
  }

  /** 单测用：等所有在跑的回复结束 */
  async idle(): Promise<void> {
    await Promise.all([...this.live.values()].map((l) => l.done));
  }

  ask(input: AskInput): AskResult {
    const question = String(input.question ?? '').replace(/\r\n/g, '\n').trim();
    if (!question) throw new CreatorHubError('EMPTY', i18nT('请先输入问题'));
    if (question.length > MAX_QUESTION) throw new CreatorHubError('TOO_LONG', i18nT('问题太长了，请控制在 {p0} 字以内', { p0: MAX_QUESTION }));
    const mode = (MODES as readonly string[]).includes(String(input.mode)) ? (input.mode as AssistantMode) : 'chat';
    const scope: AssistantScope = input.scope === 'all' || input.scope === undefined ? 'all' : isCreatorPlatformId(input.scope) ? input.scope : (() => { throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(input.scope) })); })();
    const taskId = mode === 'diagnose' ? String(input.taskId ?? '').trim().slice(0, 80) : '';
    if (mode === 'diagnose' && !taskId) throw new CreatorHubError('NO_TASK', i18nT('任务诊断要先选一个任务'));
    if (this.live.size >= MAX_RUNNING) throw new CreatorHubError('BUSY', i18nT('已经有 {p0} 个回答在生成，请等它们完成或先停止', { p0: MAX_RUNNING }));

    const now = this.d.now();
    const data = this.d.loadData();
    const pack = mode === 'diagnose' ? buildTaskPack(data, { scope, now, mode, taskId }) : buildDataPack(data, { scope, now, mode });
    if (!pack) throw new CreatorHubError('NOT_FOUND', i18nT('任务队列里没有找到这个任务，可能已经被清理'));
    const evidenceText = packText(pack.items);

    const turnId = randomUUID();
    let note = '';
    const res = this.d.store.mutate((f) => {
      const wantId = typeof input.conversationId === 'string' ? input.conversationId : '';
      let conv: AssistantConversation | undefined = wantId ? f.conversations.find((c) => c.id === wantId) : undefined;
      if (conv && conv.scope !== scope) {
        note = i18nT('平台范围变了，已另开一条对话（之前的问答不带到新范围）');
        conv = undefined;
      }
      if (conv && conv.turns.some((t) => t.status === 'running' && this.live.has(t.id))) {
        throw new CreatorHubError('BUSY', i18nT('这条对话还有回答在生成，请等它完成或先停止'));
      }
      const fresh = !conv;
      if (!conv) {
        conv = { id: randomUUID(), title: clip(question.replace(/\s+/g, ' '), 40), scope, createdAt: now, updatedAt: now, turns: [] };
        f.conversations.push(conv);
      }
      const history = this.history(conv);
      const turn: AssistantTurn = {
        id: turnId, at: now, question, mode, scope, ...(taskId ? { taskId } : {}),
        status: 'running', answer: '', partial: '', evidence: pack.items, startedAt: now,
      };
      conv.turns.push(turn);
      conv.updatedAt = now;
      return { conv, history, fresh };
    });

    const prompt = mode === 'diagnose'
      ? diagnosePrompt(question, evidenceText, res.history)
      : mode === 'workflow'
        ? workflowPrompt(question, scope, this.d.platforms(), this.d.minIntervalHours(), evidenceText, res.history)
        : chatPrompt(question, scope, evidenceText, res.history);

    const live: Live = { conversationId: res.conv.id, partial: '', stage: i18nT('模型正在思考'), startedAt: now, stopped: false, lastEmit: 0, done: Promise.resolve() };
    this.live.set(turnId, live);
    live.done = this.run(turnId, live, { prompt, mode, scope, question, corpus: `${evidenceText}\n${question}` });
    this.d.audit?.('ai.ask', `${mode} · ${scope}${taskId ? ` · task ${taskId}` : ''} · ${question.length}`);
    this.progress(turnId, live, true);
    return { conversationId: res.conv.id, turnId, newConversation: res.fresh, ...(note ? { note } : {}) };
  }

  /** 停止：立刻标「已停止」并保留已收到的部分 */
  stop(turnId: unknown): { ok: boolean } {
    const id = String(turnId || '');
    const l = this.live.get(id);
    if (!l) return { ok: false };
    l.stopped = true;
    this.live.delete(id);
    const { answer } = splitReasoning(l.partial);
    this.d.store.updateTurn(l.conversationId, id, {
      status: 'stopped', partial: answer, finishedAt: this.d.now(),
      error: i18nT('你停止了这次回答。已收到的部分保留；模型那边这次调用可能仍会跑完，结果不再采用'),
    }, this.d.now());
    this.d.emit('ai.done', { turnId: id, conversationId: l.conversationId, status: 'stopped' } satisfies AiDoneEvent);
    return { ok: true };
  }

  private history(conv: AssistantConversation): HistoryTurn[] {
    const done = conv.turns.filter((t) => t.status === 'done' && (t.answer || t.workflow)).slice(-HISTORY_TURNS);
    const out: HistoryTurn[] = [];
    let chars = 0;
    for (const t of done.reverse()) {
      const answer = clip(plainAnswer(t) || (t.workflow ? `${t.workflow.title}: ${t.workflow.steps.length} steps` : ''), 2000);
      const q = clip(t.question, 1000);
      if (chars + q.length + answer.length > HISTORY_CHARS) break;
      chars += q.length + answer.length;
      out.unshift({ question: q, answer });
    }
    return out;
  }

  private progress(turnId: string, l: Live, force = false): void {
    const now = Date.now();
    if (!force && now - l.lastEmit < EMIT_GAP_MS) return;
    l.lastEmit = now;
    this.d.emit('ai.progress', { turnId, conversationId: l.conversationId, partial: l.partial, stage: l.stage } satisfies AiProgressEvent);
  }

  private async run(turnId: string, l: Live, job: { prompt: string; mode: AssistantMode; scope: AssistantScope; question: string; corpus: string }): Promise<void> {
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const timeout = new Promise<never>((_, rej) => {
        timer = setTimeout(() => rej(new CreatorHubError('TIMEOUT', i18nT('超过 {p0} 秒没有完成，已放弃这次回答', { p0: RUN_TIMEOUT_MS / 1000 }))), RUN_TIMEOUT_MS);
      });
      const call = this.d.llm(job.prompt, {
        timeoutMs: RUN_TIMEOUT_MS,
        onDelta: (soFar) => {
          if (l.stopped) return;
          l.partial = soFar;
          const sp = splitReasoning(soFar);
          l.stage = sp.answer ? i18nT('模型正在回答') : i18nT('模型正在思考');
          this.progress(turnId, l);
        },
      });
      const r = await Promise.race([call, timeout]);
      if (l.stopped) return;
      l.stage = i18nT('正在核对数字');
      this.progress(turnId, l, true);
      const { reasoning, answer: rawAnswer } = splitReasoning(String(r.text || ''));
      let body = rawAnswer.trim();
      let workflow;
      if (job.mode === 'workflow') {
        let json: any;
        try { json = parseJsonLoose(body); } catch {
          throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有按要求返回方案草稿，请换个说法再试'));
        }
        workflow = validateDraft(json, {
          scope: job.scope, platforms: this.d.platforms(), minIntervalHours: this.d.minIntervalHours(),
          existingMonitors: this.d.loadData().monitors.map((m) => ({ platform: m.platform, kind: m.kind, query: m.query })),
          label: this.d.label,
        });
        body = String(json?.reply || '').trim() || (workflow.steps.length
          ? i18nT('起草了 {p0} 步，请逐步核对后确认创建', { p0: workflow.steps.length })
          : i18nT('这次没有能创建的步骤，原因见下方'));
      }
      const safe = stripBypass(body);
      const checked = verifyNumbers(safe.text, job.corpus);
      const usage: TurnUsage = {
        inputTokens: null, outputTokens: null, totalTokens: null, cost: null, source: 'none',
        promptChars: job.prompt.length, answerChars: String(r.text || '').length,
      };
      if (!this.live.has(turnId)) return;
      this.live.delete(turnId);
      const fin = this.d.now();
      this.d.store.updateTurn(l.conversationId, turnId, {
        status: 'done', answer: checked.text, partial: '', ...(reasoning ? { reasoning: clip(reasoning, 16_000) } : {}),
        ...(r.model ? { model: String(r.model).slice(0, 120) } : {}), usage,
        check: { numbers: checked.checked, unverified: checked.unverified.slice(0, 30), removed: safe.removed },
        ...(workflow ? { workflow } : {}), finishedAt: fin,
      }, fin);
      this.d.emit('ai.done', { turnId, conversationId: l.conversationId, status: 'done' } satisfies AiDoneEvent);
    } catch (e) {
      if (l.stopped || !this.live.has(turnId)) return;
      this.live.delete(turnId);
      const msg = e instanceof CreatorHubError ? e.message : i18nT('调用模型失败：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')) });
      const fin = this.d.now();
      this.d.store.updateTurn(l.conversationId, turnId, { status: 'failed', partial: splitReasoning(l.partial).answer, error: clip(msg, 500), finishedAt: fin }, fin);
      this.d.emit('ai.done', { turnId, conversationId: l.conversationId, status: 'failed' } satisfies AiDoneEvent);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
