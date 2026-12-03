/**
 * 多平台内容运营工作台 · 评论增强 / 自动回复规则 / 私信（主进程与渲染层共用的纯类型与常量，不 import electron / i18n）。
 *
 * 原则（docs/creator-hub-gap-review.md 第 3 节）：规则只「起草」，不发送；人逐条或批量确认后，
 * 由人在平台页面上亲自发出。不私信陌生人、不自动点赞 / 关注。
 */
import type { CreatorPlatformId } from '../platforms';
import type { CommentStatus, CreatorComment } from '../types';

/** 评论层级：主评 / 楼中楼（回复） */
export type CommentLevel = 'top' | 'reply';

/** 本区写进 comments.json 的可选字段（核心结构 CreatorComment 不变，核心服务原样读写这些字段） */
export interface CommentExtra {
  level?: CommentLevel;
  /** 楼中楼回复的对象昵称（页面上能看到才留） */
  replyTo?: string;
  /** 页面上显示的地区（如「IP 属地：广东」里的「广东」），核对过原文才留 */
  region?: string;
  /** 逐作品读取时：作品 id / 作品页 */
  workId?: string;
  workUrl?: string;
  /** list = 评论 / 通知列表页；work = 逐作品读取 */
  via?: 'list' | 'work';
  /** 规则起草的：规则 id 与名称（审核队列按它归集） */
  ruleId?: string;
  ruleName?: string;
  draftOrigin?: 'ai' | 'template' | 'manual';
  /** 草稿检查没过的项（见 DraftIssue） */
  draftIssues?: DraftIssue[];
  /** 起草说明（如「AI 判断不宜自动回复，交给你决定」） */
  draftNote?: string;
}

export type RichComment = CreatorComment & CommentExtra;

/** 草稿检查：超长 / 承诺价格或效果 / 引导站外联系 / 诱导互动 / 空 */
export type DraftIssue = 'empty' | 'too_long' | 'price' | 'contact' | 'bait';

// ── 逐作品读取参数（F04） ─────────────────────────────

export type SyncInterval = 0 | 1 | 3 | 6 | 12 | 24;
export const SYNC_INTERVALS: readonly SyncInterval[] = [0, 1, 3, 6, 12, 24];

export interface SyncParams {
  /** 逐条打开的近期作品数（0–20；0 = 不打开作品页，只读评论列表页） */
  recentWorks: number;
  /** 只读近 N 天发布的作品（0 = 不限） */
  lastDays: number;
  /** 每个作品页向下翻几屏（0–5） */
  pageDepth: number;
  /** 自动检查间隔（小时，0 = 只手动） */
  intervalHours: SyncInterval;
  /** 同时读评论 / 通知列表页 */
  includeList: boolean;
}

export interface SyncRun {
  at: number;
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带） */
  accountId?: string;
  trigger: 'manual' | 'auto';
  pages: number;
  added: number;
  dropped: number;
  /** 出错 / 中途停下的原因 */
  error?: string;
}

export interface SyncPlanItem {
  workId: string;
  title: string;
  url: string;
  publishedAt?: string;
}

/** 渲染层读作品页时额外带回的「每行文字的横向位置」（只读 DOM 几何，判断楼中楼缩进用） */
export type LayoutLine = [number, string];

// ── 自动回复规则（Q01 / Q03 / Q04 / Q06 / Q12） ───────

export type RuleSource = 'comments' | 'dm';
export type RuleMatchMode = 'any' | 'all' | 'regex';
export type RuleLevel = 'all' | 'top' | 'reply';
/** 仅模板 / AI 优先失败回退模板 / 仅 AI 失败留空草稿给你写 / 仅 AI 失败跳过 */
export type RuleTextMode = 'template' | 'ai_fallback' | 'ai_draft' | 'ai_skip';

export interface ReplyRule {
  id: string;
  name: string;
  platform: CreatorPlatformId;
  source: RuleSource;
  enabled: boolean;
  /** 评论规则：recent = 本账号近期作品；works = 指定作品 */
  scope: 'recent' | 'works';
  /** 近期作品数（0 = 本账号全部作品） */
  recentWorks: number;
  /** 指定作品：作品 id 与标题（列表页的评论只有作品标题，用标题对） */
  works: Array<{ id: string; title: string }>;
  match: RuleMatchMode;
  include: string[];
  exclude: string[];
  level: RuleLevel;
  /** 原文最少字数（去空白标点后） */
  minLength: number;
  /** 原文最大时效（小时，0 = 不限） */
  maxAgeHours: number;
  textMode: RuleTextMode;
  templates: string[];
  /** 人设预设 id（内置或自定义）；'custom' = 用 personaText */
  personaId: string;
  personaText?: string;
  /** 规则级模型（provider/model）；空 = 跟随工作台默认 */
  model?: string;
  /** 单条字数上限（0 = 按人设预设） */
  maxChars: number;
  /** 私信规则：同一会话两次起草的最短间隔（分钟） */
  cooldownMin: number;
  createdAt: number;
  updatedAt: number;
}

export interface PersonaPreset {
  id: string;
  name: string;
  description: string;
  /** 给模型的风格说明（模型可见） */
  style: string;
  maxChars: number;
  /** auto = 跟随原文语言 */
  lang: 'auto' | 'zh' | 'en';
  builtin: boolean;
}

export interface RuleRunStat {
  at: number;
  matched: number;
  drafted: number;
  manual: number;
  skipped: number;
  failed: number;
  trigger: 'manual' | 'auto';
}

/** 审核队列里的一条（评论或私信），由主进程从评论 / 私信记录汇出 */
export type QueueState = 'manual' | 'pending' | 'approved' | 'sent' | 'cancelled';
export interface QueueItem {
  kind: 'comment' | 'dm';
  id: string;
  platform: CreatorPlatformId;
  accountId?: string;
  ruleId: string;
  ruleName: string;
  author: string;
  source: string;
  workTitle?: string;
  text: string;
  origin?: 'ai' | 'template' | 'manual';
  issues: DraftIssue[];
  note?: string;
  state: QueueState;
  at: number;
  sentAt?: number;
}

/** 试跑预览的一条（不落库、不发送） */
export interface PreviewRow {
  id: string;
  author: string;
  text: string;
  workTitle?: string;
  matched: boolean;
  /** 没匹配上的原因（platform / work / level / length / age / exclude / include / cooldown / handled） */
  reason?: string;
  draft?: string;
  origin?: 'ai' | 'template';
  issues?: DraftIssue[];
  outcome?: 'draft' | 'manual' | 'skip';
  note?: string;
}

// ── 私信（H01 / H02 / H04 / H05 / H06 / H08） ─────────

export interface DmMessage {
  from: 'me' | 'them' | 'unknown';
  text: string;
  time?: string;
  seenAt: number;
}

export interface DmConversation {
  id: string;
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带）：私信收件箱按账号分开 */
  accountId?: string;
  /** 页面上显示的会话名（原样） */
  name: string;
  lastMessage?: string;
  lastTime?: string;
  /** 页面上看得到并核对过的未读数；看不到 = 0 */
  unread: number;
  /** 会话页（只认页面链接清单里、在私信区域里的地址） */
  url?: string;
  /** 最近一次在收件箱页上看到它 */
  seenAt: number;
  firstSeenAt: number;
  /** 最后一条消息变化的时刻（规则的「消息最大时效」兜底用） */
  changedAt: number;
  messages?: DmMessage[];
  threadAt?: number;
}

export type DmReplyState = 'drafted' | 'approved' | 'sent' | 'skipped';
export interface DmReply {
  id: string;
  convId: string;
  platform: CreatorPlatformId;
  accountId?: string;
  name: string;
  /** 要回复的那条消息（原文） */
  source: string;
  draft: string;
  final?: string;
  state: DmReplyState;
  ruleId?: string;
  ruleName?: string;
  origin: 'ai' | 'template' | 'manual';
  issues: DraftIssue[];
  note?: string;
  createdAt: number;
  sentAt?: number;
}

export interface DmRead {
  at: number;
  url: string;
  count: number;
  unread: number;
  /** 页面停在加密私信 PIN 输入处 */
  pin?: boolean;
  error?: string;
}

export interface DmState {
  conversations: DmConversation[];
  replies: DmReply[];
  reads: Record<string, DmRead>;
  settings: { intervalHours: SyncInterval; platforms: CreatorPlatformId[] };
  dmUrls: Record<string, string>;
  /** H08：加密私信 / PIN 的说明（X、Messenger、Instagram） */
  pinHelp?: Record<string, string>;
}

/** 有网页版私信页、能读到你本人会话的平台 */
export const DM_PLATFORMS: readonly CreatorPlatformId[] = ['douyin', 'xiaohongshu', 'bilibili', 'instagram', 'twitter', 'facebook'];
/** 私信自动起草规则（H05 / H06） */
export const DM_RULE_PLATFORMS: readonly CreatorPlatformId[] = ['xiaohongshu', 'bilibili'];
/** 评论自动起草规则（Q01） */
export const COMMENT_RULE_PLATFORMS: readonly CreatorPlatformId[] = ['douyin', 'xiaohongshu', 'kuaishou', 'bilibili', 'instagram', 'twitter', 'facebook', 'youtube'];
/** 私信页可能停在加密 PIN 输入处的平台（H08） */
export const DM_PIN_PLATFORMS: readonly CreatorPlatformId[] = ['twitter', 'facebook', 'instagram'];

export type { CommentStatus };
