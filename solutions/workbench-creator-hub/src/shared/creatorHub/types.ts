/**
 * 多平台内容运营工作台 · 主进程与渲染层之间的数据结构（纯类型）。
 * 数据全部存在本机账号目录 creator-hub/ 下（JSON，原子写），不上传第三方。
 */
import type { CreatorPlatformDef, CreatorPlatformId, PublishRoute } from './platforms';

/** 渲染层从浏览器标签读回来的页面（只有页面上正常可见的文字与链接） */
export interface PageCapture {
  url: string;
  title: string;
  text: string;
  /** [链接文字, 绝对地址]，最多 200 条 */
  links: Array<[string, string]>;
  /** 页面里 <video> 的地址与 og:video（下载本账号作品时用） */
  media?: string[];
}

export type AccountStatus = 'unknown' | 'logged_in' | 'logged_out';

export interface CreatorAccount {
  platform: CreatorPlatformId;
  status: AccountStatus;
  /** page = 按页面判定；user = 用户在页面上看过后自己确认 */
  confirmedBy?: 'page' | 'user';
  checkedAt?: number;
  /** 判定依据 / 最近一次问题（人话） */
  note?: string;
  /** 作品在本人主页上的平台（Instagram / X / 海外小红书）：用户自己填的本人主页链接，读作品只认它 */
  profileUrl?: string;
}

export interface WorkMetrics {
  plays?: number | null;
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  collects?: number | null;
}
export type MetricKey = keyof WorkMetrics;
export const METRIC_KEYS: readonly MetricKey[] = ['plays', 'likes', 'comments', 'shares', 'collects'];

export interface CreatorWork {
  id: string;
  platform: CreatorPlatformId;
  title: string;
  publishedAt?: string;
  /** 作品页地址（只取页面链接清单里真实存在的） */
  url?: string;
  metrics: WorkMetrics;
  /** 指标在页面上的原文（如「1.2万」），核对过才留 */
  raw: Partial<Record<MetricKey, string>>;
  /** 模型给了但在页面原文里找不到的指标：不采用，标「未核实」 */
  unverified: MetricKey[];
  fetchedAt: number;
}

export interface WorksSnapshot {
  platform: CreatorPlatformId;
  /** 本地日期 YYYY-MM-DD，每平台每天一条（同一天多次读取取最后一次） */
  date: string;
  count: number;
  plays: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface PlatformWorks {
  platform: CreatorPlatformId;
  fetchedAt: number;
  sourceUrl: string;
  items: CreatorWork[];
  /** 模型给出、但标题在页面上找不到而丢弃的条数 */
  dropped: number;
}

export type CommentStatus = 'new' | 'drafted' | 'approved' | 'sent' | 'skipped';

export interface CreatorComment {
  id: string;
  platform: CreatorPlatformId;
  author: string;
  text: string;
  time?: string;
  workTitle?: string;
  fetchedAt: number;
  status: CommentStatus;
  /** AI 起草的回复（人可改） */
  draft?: string;
  /** 人确认后的回复原文 */
  final?: string;
  draftedAt?: number;
  sentAt?: number;
}

export type MonitorKind = 'keyword' | 'profile';
/** 0 = 只手动；其余为自动检查间隔（小时），只在工作台打开时检查 */
export type MonitorInterval = 0 | 6 | 12 | 24;

export interface MonitorItem {
  key: string;
  title: string;
  author?: string;
  metric?: string;
  url?: string;
  isNew?: boolean;
}

export interface MonitorRun {
  at: number;
  url: string;
  count: number;
  newCount: number;
  items: MonitorItem[];
}

export interface MonitorTarget {
  id: string;
  platform: CreatorPlatformId;
  kind: MonitorKind;
  /** 关键词，或公开主页地址 */
  query: string;
  intervalHours: MonitorInterval;
  createdAt: number;
  lastRunAt?: number;
  /** 出错 / 平台要求验证时自动暂停，写明原因；要人点「恢复」才继续 */
  pausedReason?: string;
  runs: MonitorRun[];
}

export type PublishPlatformState = 'prepared' | 'handback' | 'submitted' | 'failed' | 'manual';

export interface PublishRecord {
  id: string;
  at: number;
  title: string;
  caption: string;
  mediaPath: string;
  platforms: Array<{ id: CreatorPlatformId; route: PublishRoute; state: PublishPlatformState; note?: string }>;
}

export interface DownloadRecord {
  id: string;
  at: number;
  platform: CreatorPlatformId;
  workId: string;
  title: string;
  path?: string;
  bytes?: number;
  state: 'done' | 'failed';
  error?: string;
}

export interface AuditEntry {
  at: number;
  kind: string;
  platform?: CreatorPlatformId;
  detail: string;
}

export interface CreatorHubSettings {
  /** 作品下载保存目录（空 = 账号数据目录下 creator-hub/downloads） */
  downloadDir?: string;
  /** 起草回复的语气 / 人设（如「品牌客服，亲切简短」） */
  replyPersona?: string;
}

export interface CreatorHubBoot {
  platforms: CreatorPlatformDef[];
  accounts: Record<string, CreatorAccount>;
  works: Record<string, PlatformWorks>;
  snapshots: WorksSnapshot[];
  comments: CreatorComment[];
  monitors: MonitorTarget[];
  publishes: PublishRecord[];
  downloads: DownloadRecord[];
  audit: AuditEntry[];
  settings: CreatorHubSettings;
  /** 下载默认目录（展示用） */
  downloadDir: string;
  limits: {
    readGapSec: number;
    monitorManualGapMin: number;
    monitorHourlyCap: number;
    maxMonitors: number;
  };
}
