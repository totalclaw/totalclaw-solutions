/**
 * 关键词采集 / 主页监控增强 / 本账号弹幕 · 数据结构（纯类型，主进程与渲染层共用；渲染层只 import type）。
 *
 * 存储（都在本机账号目录 creator-hub/ 下，只写本区的文件）：
 *   - creator-hub/collect.json              采集任务（配置 + 逐词逐平台进度，断点续采用）
 *   - creator-hub/collect/<任务 id>.json     这个任务采到的条目
 *   - creator-hub/monx.json                 监控的附加设置（备注 / 分组 / 标签 / 屏数 / 回填 / 筛选 / 暂停 / 静音）与已见过的条目
 *   - creator-hub/monx-records.json         监控发现的作品记录（E10）
 *   - creator-hub/danmaku.json              本账号作品弹幕监控目标
 *   - creator-hub/danmaku/<目标 id>.json     这个目标的弹幕记录
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { MonitorInterval, MonitorKind } from '../../../../shared/creatorHub/types';

export type CollectSort = 'default' | 'latest' | 'likes';
export type CollectPeriod = 'any' | 'day' | 'week' | 'halfyear';
export type CollectKind = 'any' | 'video' | 'images';
export type YtDuration = 'any' | 'short' | 'medium' | 'long';
export type ItemKind = 'video' | 'images' | 'unknown';

/** 一项筛选在这个平台上怎么生效：url = 平台搜索页自带（写进网址）；local = 读回后按核实过的内容筛；none = 平台没有这个选项 */
export type FilterHow = 'url' | 'local' | 'none';

export interface FilterCaps {
  sort: FilterHow;
  period: FilterHow;
  video: FilterHow;
  images: FilterHow;
  minLikes: FilterHow;
  /** 平台没有「最多点赞」排序、用相近排序代替 */
  likesSortAlt?: 'plays' | 'views' | 'top';
  /** 平台没有「半年内」档、用更宽的「一年内」读，再按核实过的日期筛 */
  halfyearAlt?: boolean;
  /** Instagram：按话题（#hashtag）页读 */
  hashtag?: boolean;
  /** X：支持搜索算子 */
  operators?: boolean;
  /** YouTube：时长筛选 */
  duration?: boolean;
}

export interface SearchOptions {
  sort: CollectSort;
  period: CollectPeriod;
  kind: CollectKind;
  minLikes: number;
  ytDuration?: YtDuration;
}

// ── 关键词采集 ──────────────────────────────────────────

export type CollectUnitState = 'todo' | 'running' | 'done' | 'failed' | 'skipped';

/** 一个关键词在一个平台上的采集进度（断点续采按它走） */
export interface CollectUnit {
  platform: CreatorPlatformId;
  keyword: string;
  state: CollectUnitState;
  /** 已读完几屏 */
  screensDone: number;
  /** 收下了几条（筛选、去重之后） */
  found: number;
  /** 这一步为什么结束 / 跳过 / 失败（人话） */
  note?: string;
  error?: string;
  at?: number;
}

export type CollectJobState = 'idle' | 'running' | 'stopped' | 'done';
export type CollectStopReason = 'cancel' | 'risk' | 'error' | 'interrupted' | 'wait';

export interface CollectJob {
  id: string;
  name: string;
  platforms: CreatorPlatformId[];
  keywords: string[];
  sort: CollectSort;
  period: CollectPeriod;
  kind: CollectKind;
  minLikes: number;
  /** 每个关键词向下读几屏（1–10） */
  screens: number;
  /** 每个关键词每个平台最多收几条（1–100） */
  perKeyword: number;
  ytDuration: YtDuration;
  /** 因限速 / 夜间休眠 / 冷却 / 应用重启停下的，应用开着时自动接着采 */
  autoResume: boolean;
  state: CollectJobState;
  stopReason?: CollectStopReason;
  message?: string;
  units: CollectUnit[];
  /** 已收条目数 */
  items: number;
  /** 按筛选略过的条数（原因 → 条数） */
  skipped: Record<string, number>;
  runs: number;
  createdAt: number;
  updatedAt: number;
  startedAt?: number;
  finishedAt?: number;
}

export interface CollectItem {
  id: string;
  platform: CreatorPlatformId;
  keyword: string;
  title: string;
  author?: string;
  /** 作者 ID / 用户名（页面上可见、核对过才留） */
  authorId?: string;
  url?: string;
  likes?: number | null;
  comments?: number | null;
  plays?: number | null;
  /** 数字在页面上的原文 */
  raw: { likes?: string; comments?: string; plays?: string };
  publishedAt?: string;
  kind: ItemKind;
  /** 模型给了、但页面原文核对不上的字段 */
  unverified: string[];
  screen: number;
  at: number;
}

/** collect.next 的回答：读哪一屏 / 等多久 / 停 / 全部完成 */
export type CollectStep =
  | { kind: 'done' }
  | { kind: 'stop'; reason: CollectStopReason; message: string }
  | { kind: 'wait'; ms: number; reason: string }
  | {
    kind: 'read';
    unit: number;
    platform: CreatorPlatformId;
    keyword: string;
    screen: number;
    /** 给了就打开这个地址（新的一词 / 续采），没给就在当前标签里接着往下读 */
    url?: string;
    scrolls: number;
    browser: 'embedded' | 'external';
    contextId: string;
    done: number;
    total: number;
  };

export interface CollectIngestResult {
  added: number;
  found: number;
  unitDone: boolean;
  /** 这一词为什么结束：screens / stagnant / cap / failed */
  why?: string;
  stop?: CollectStopReason;
  message?: string;
}

// ── 监控增强 ────────────────────────────────────────────

export interface MonitorFilters {
  minLikes?: number;
  minComments?: number;
  /** 只要近 N 天发布的（日期核对不上的不收） */
  days?: number;
  include?: string[];
  exclude?: string[];
  media?: CollectKind;
  /** 每轮最多记录几条（≤1000） */
  perRunCap?: number;
}

export interface MonitorExtra {
  id: string;
  note?: string;
  group?: string;
  tags?: string[];
  /** 每轮读几屏（1–100） */
  screens: number;
  /** 首次运行回填最近几条（记为历史、不算新） */
  backfill: number;
  filters: MonitorFilters;
  /** false = 你手动暂停（自动检查停，原间隔记在 pausedInterval） */
  active: boolean;
  pausedInterval?: MonitorInterval;
  /** 不发新作品通知 */
  muted: boolean;
  /** 跑过几轮（附加流程） */
  runs: number;
  lastSummary?: MonitorRunSummary;
}

export interface MonitorRunSummary {
  at: number;
  screens: number;
  read: number;
  recorded: number;
  fresh: number;
  filtered: number;
  first: boolean;
  stop?: string;
  message?: string;
}

/** 监控发现的一条作品（E10 作品记录） */
export interface MonitorRecord {
  id: string;
  monitorId: string;
  platform: CreatorPlatformId;
  kind: MonitorKind;
  query: string;
  title: string;
  author?: string;
  authorId?: string;
  url?: string;
  likes?: number | null;
  comments?: number | null;
  plays?: number | null;
  raw: { likes?: string; comments?: string; plays?: string };
  publishedAt?: string;
  media: ItemKind;
  /** true = 新出现；false = 首次运行回填的历史 */
  isNew: boolean;
  at: number;
}

export interface MonitorPlan {
  screens: number;
  gapMs: number;
  first: boolean;
}

export interface MonitorIngestResult {
  recorded: number;
  fresh: number;
  stop?: 'risk' | 'error' | 'cap' | 'stagnant';
  message?: string;
}

/** E11 识别结果 */
export interface DetectedTarget {
  platform: CreatorPlatformId;
  url: string;
  /** profile = 主页；work = 单条作品（没法反推作者主页） */
  kind: 'profile' | 'work';
  /** 怎么识别出来的：link = 文案里的链接；short = 短链跳转后；handle = @用户名 */
  via: 'link' | 'short' | 'handle';
  /** 从作品链接推出了作者主页 */
  derived?: boolean;
}

// ── 弹幕（只限本账号作品） ───────────────────────────────

export interface DanmakuFilters {
  /** 视频内时间段（秒）；0/空 = 不限 */
  fromSec?: number;
  toSec?: number;
  include?: string[];
  exclude?: string[];
  minLen?: number;
  maxLen?: number;
  minLikes?: number;
  /** 每轮最多收几条 */
  perRunCap: number;
  /** 这个目标最多存几条（超了丢最早的） */
  totalCap: number;
}

export type DanmakuPlatform = 'douyin' | 'bilibili';

export interface DanmakuTarget {
  id: string;
  platform: DanmakuPlatform;
  /** 创作中心里弹幕管理页的地址（你本人后台，校验过在后台区域内） */
  pageUrl: string;
  /** 只收这个视频的弹幕（页面上能看到所属视频标题时按它筛；空 = 页面上看到的都收） */
  videoTitle?: string;
  note?: string;
  filters: DanmakuFilters;
  intervalHours: MonitorInterval;
  screens: number;
  enabled: boolean;
  muted: boolean;
  createdAt: number;
  lastRunAt?: number;
  pausedReason?: string;
  runs: number;
  total: number;
  lastSummary?: { at: number; read: number; recorded: number; fresh: number; filtered: number };
}

export interface DanmakuRecord {
  id: string;
  targetId: string;
  platform: DanmakuPlatform;
  text: string;
  /** 视频内时间点（秒）；核对不上为 null */
  videoSec: number | null;
  videoTime?: string;
  sentAt?: string;
  likes?: number | null;
  videoTitle?: string;
  isNew: boolean;
  /** 新弹幕你看过了（角标清零） */
  acked?: boolean;
  at: number;
}
