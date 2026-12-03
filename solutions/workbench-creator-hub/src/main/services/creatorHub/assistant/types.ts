/**
 * 多平台内容运营工作台 · AI 助手（Y01–Y07）主进程与渲染层共用的数据结构（纯类型）。
 * 渲染层只用 `import type` 引这里（构建时擦除），不引运行时代码。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';

export type AssistantScope = CreatorPlatformId | 'all';
export type AssistantMode = 'chat' | 'diagnose' | 'workflow';
export type TurnStatus = 'running' | 'done' | 'stopped' | 'failed' | 'interrupted';

/** 给模型看的一段证据（本机数据摘要，已脱敏）；界面里可展开核对 */
export interface EvidenceItem {
  id: string;
  label: string;
  /** 紧凑 JSON（已脱敏） */
  text: string;
  /** 这段因为篇幅被截短了 */
  truncated?: boolean;
}

/**
 * 每条回复的用量。宿主统一模型通道目前不回传 token 数 / 费用：拿不到就是 null，界面写「未提供」，
 * 不按字数估算 token、不猜金额。字数是我们自己数的真实字数，单独列。
 */
export interface TurnUsage {
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  cost: { amount: number; currency: string } | null;
  /** 'none' = 模型通道没有回传用量 */
  source: 'none' | 'upstream';
  promptChars: number;
  answerChars: number;
}

export type WorkflowAction = 'monitor' | 'collect';

/** 工作流草稿的一步（已校验；只会调现成的 monitor.save / collect.job.save） */
export interface WorkflowStep {
  action: WorkflowAction;
  /** monitor：单平台 */
  platform?: CreatorPlatformId;
  kind?: 'keyword' | 'profile';
  query?: string;
  intervalHours?: number;
  /** collect：多平台关键词采集 */
  platforms?: CreatorPlatformId[];
  keywords?: string[];
  minLikes?: number;
  screens?: number;
  /** 给人看的一句说明（模型写的，已脱敏、限长） */
  why?: string;
}

export type WorkflowStepState = 'pending' | 'done' | 'failed' | 'skipped';

export interface WorkflowDraft {
  title: string;
  steps: WorkflowStep[];
  notes: string[];
  /** 不支持 / 被拿掉的部分（人话原因） */
  unsupported: string[];
  /** 草稿内容摘要：确认时核对没被改过 */
  hash: string;
  stepStates: Array<{ state: WorkflowStepState; at?: number; resultId?: string; error?: string }>;
}

export interface AssistantTurn {
  id: string;
  at: number;
  question: string;
  mode: AssistantMode;
  scope: AssistantScope;
  taskId?: string;
  status: TurnStatus;
  /** 最终答复（数字已回证据核对，未核实的数字带标记） */
  answer: string;
  /** 生成中 / 停止 / 中断时已经收到的部分正文 */
  partial?: string;
  /** 模型公开返回的推理内容（<think>…</think>）；没有就空 */
  reasoning?: string;
  model?: string;
  usage?: TurnUsage;
  evidence: EvidenceItem[];
  /** 证据因为保存上限被清掉了（较早的回复） */
  evidenceTrimmed?: boolean;
  check?: { numbers: number; unverified: string[]; removed: number };
  workflow?: WorkflowDraft;
  error?: string;
  startedAt: number;
  finishedAt?: number;
}

export interface AssistantConversation {
  id: string;
  title: string;
  scope: AssistantScope;
  createdAt: number;
  updatedAt: number;
  turns: AssistantTurn[];
}

export interface ConversationSummary {
  id: string;
  title: string;
  scope: AssistantScope;
  createdAt: number;
  updatedAt: number;
  turns: number;
  lastQuestion: string;
  running: boolean;
}

export interface McpTestResult {
  ok: boolean;
  at: number;
  ms: number;
  protocolVersion?: string;
  serverName?: string;
  tools: string[];
  error?: string;
}

export interface McpStatus {
  enabled: boolean;
  /** 脚本是旧版本生成的（应用更新后会自动重写） */
  outdated: boolean;
  scriptPath: string;
  dataDir: string;
  execPath: string;
  /** 可直接粘贴到 MCP 客户端的配置 */
  config: string;
  tools: string[];
  lastTest?: McpTestResult;
}

export interface RunningTurn {
  turnId: string;
  conversationId: string;
  partial: string;
  stage: string;
  startedAt: number;
}

export interface AssistantState {
  conversations: ConversationSummary[];
  running: RunningTurn[];
  mcp: McpStatus;
}

/** env.emit('ai.progress', …) */
export interface AiProgressEvent {
  turnId: string;
  conversationId: string;
  partial: string;
  stage: string;
}

/** env.emit('ai.done', …) */
export interface AiDoneEvent {
  turnId: string;
  conversationId: string;
  status: TurnStatus;
}
