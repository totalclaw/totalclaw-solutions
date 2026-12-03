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
  /** 读页面的过程事实（等了多久、滚了几次、补读 shadow DOM / 同源框架多少字…），诊断用 */
  meta?: import('./readDiag').CaptureMeta;
  /** 页面自己的数据接口（同源 JSON，你本人的登录会话）读回的原文；只认 readers 认识的键 */
  api?: Array<import('./readDiag').ApiCapture>;
}

export type AccountStatus = 'unknown' | 'logged_in' | 'logged_out';

export interface CreatorAccount {
  /**
   * 账号 id（稳定）：每个平台的默认账号 = 平台 id（旧版本迁移来的那个，用默认浏览器分区）；
   * 后加的账号 = <平台>-<6 位>，用自己的独立浏览器档案（见 shared/creatorHub/accounts.ts）。读存储时一律补齐。
   */
  id?: string;
  platform: CreatorPlatformId;
  /** 独立浏览器档案名（只有后加的账号有；默认账号用 TotalClaw 账号的默认分区） */
  browserProfile?: string;
  /** 添加时间（默认账号没有） */
  createdAt?: number;
  status: AccountStatus;
  /** page = 按页面判定；user = 用户在页面上看过后自己确认 */
  confirmedBy?: 'page' | 'user';
  checkedAt?: number;
  /** 判定依据 / 最近一次问题（人话） */
  note?: string;
  /** 作品在本人主页上的平台（Instagram / X / 海外小红书）：用户自己填的本人主页链接，读作品只认它 */
  profileUrl?: string;
  /** 小红书 / 海外小红书：主站（看笔记、评论通知）与创作者后台（发布）是两套登录，主站单独检测 */
  mainStatus?: AccountStatus;
  mainCheckedAt?: number;
  mainNote?: string;
}

/** 账号的本地备注（只在本机，不同步到平台） */
export interface AccountMeta {
  /** 备注名（如「主号」「采集小号」） */
  alias?: string;
  /** 更长的说明（只在本机） */
  remark?: string;
  tags?: string[];
  pinned?: boolean;
  /** 人设组 */
  groupId?: string;
}

/** 人设组：把同一人设在各平台的账号归成一组 */
export interface PersonaGroup {
  id: string;
  name: string;
  color: string;
  purpose?: string;
  createdAt: number;
}

export type ProfileMetricKey = 'followers' | 'following' | 'likesTotal' | 'worksCount';
export const PROFILE_METRIC_KEYS: readonly ProfileMetricKey[] = ['followers', 'following', 'likesTotal', 'worksCount'];

/** 账号资料：读你本人主页 / 创作者后台首页上可见的内容，数字回原文核对 */
export interface AccountProfile {
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带） */
  accountId?: string;
  nickname?: string;
  metrics: Partial<Record<ProfileMetricKey, number | null>>;
  raw: Partial<Record<ProfileMetricKey, string>>;
  unverified: ProfileMetricKey[];
  fetchedAt: number;
  sourceUrl: string;
}

/** 每平台每天一条粉丝快照（同一天多次读取取最后一次） */
export interface FollowerSnapshot {
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带）；每个账号每天一条 */
  accountId?: string;
  date: string;
  followers: number | null;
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
  /** 后加的账号（默认账号不带） */
  accountId?: string;
  title: string;
  publishedAt?: string;
  /** 作品页地址（只取页面链接清单里真实存在的） */
  url?: string;
  metrics: WorkMetrics;
  /** 页面上写着的作品状态（审核中 / 已下架 / 违规 / 仅自己可见…），核对过原文才留 */
  status?: string;
  /** 指标在页面上的原文（如「1.2万」），核对过才留 */
  raw: Partial<Record<MetricKey, string>>;
  /** 模型给了但在页面原文里找不到的指标：不采用，标「未核实」 */
  unverified: MetricKey[];
  fetchedAt: number;
}

export interface WorksSnapshot {
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带）；每个账号每天一条 */
  accountId?: string;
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
  /** 后加的账号（默认账号不带）。boot.works 按账号 id 存（默认账号的键就是平台 id） */
  accountId?: string;
  fetchedAt: number;
  sourceUrl: string;
  items: CreatorWork[];
  /** 模型给出、但标题在页面上找不到而丢弃的条数（按条目去重：同一批次几屏里重复出现的只算一条） */
  dropped: number;
  /** 丢弃条目的键（与收下的作品 id 同一算法），多屏合并时去重用 */
  droppedKeys?: string[];
  /** 多屏读取：同一批次的几屏合并成一份 */
  batch?: string;
  screens?: number;
}

export type CommentStatus = 'new' | 'drafted' | 'approved' | 'sent' | 'skipped';

export interface CreatorComment {
  id: string;
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带） */
  accountId?: string;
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
/** 0 = 只手动；其余为自动检查间隔（小时）；最短间隔受风控方案限制 */
export type MonitorInterval = 0 | 1 | 3 | 6 | 12 | 24;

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
  /**
   * 用哪个账号的浏览器去看（后加的账号才写；不写 = 默认浏览器分区）。
   * 同一个账号（浏览器身份）的监控共用一个读页面标签、一份每小时上限，不同账号各自一份。
   */
  accountId?: string;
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
  platforms: Array<{ id: CreatorPlatformId; accountId?: string; route: PublishRoute; state: PublishPlatformState; note?: string }>;
}

export interface DownloadRecord {
  id: string;
  at: number;
  platform: CreatorPlatformId;
  accountId?: string;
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
  /** 后加的账号（默认账号不带） */
  accountId?: string;
  detail: string;
}

/**
 * 风控场景方案：决定读页面的间隔、每小时上限、遇到验证后的冷却阶梯。
 * 无论哪个方案，页面一出现验证 / 限频提示都立即停；区别只在「停多久、要不要人点恢复」。
 */
export type RiskScenario = 'manual' | 'light' | 'steady' | 'strict';

export type RiskEventKind = 'challenge' | 'probe' | 'probe_ok' | 'manual_probe' | 'manual_clear' | 'scenario';
export interface RiskEvent {
  at: number;
  kind: RiskEventKind;
  detail: string;
}

/** 每个平台的风控状态 */
export interface PlatformRisk {
  platform: CreatorPlatformId;
  /** 后加的账号（默认账号不带）。boot.risk 按账号 id 存：同一平台两个账号的冷却、阶梯、待解除互不影响 */
  accountId?: string;
  /** 0 = 正常；1–4 = 冷却阶梯第几级（24 小时内第几次触发） */
  level: number;
  reason?: string;
  since?: number;
  /** 冷却到这个时刻；到点后下一次读取是一次探测 */
  cooldownUntil?: number;
  /** 「只人工恢复」方案下：要人点「解除」 */
  needsManual?: boolean;
  events: RiskEvent[];
}

export interface QuietHours {
  enabled: boolean;
  /** HH:MM，本地时间 */
  start: string;
  end: string;
}

export type NotifyChannelKind = 'desktop' | 'dingtalk' | 'wecom' | 'feishu' | 'bark' | 'telegram';
export type NotifyEventKind = 'login_invalid' | 'monitor_new' | 'comment_new' | 'dm_new' | 'work_health' | 'risk' | 'task_failed' | 'publish_ready';
export const NOTIFY_EVENTS: readonly NotifyEventKind[] = ['login_invalid', 'monitor_new', 'comment_new', 'dm_new', 'work_health', 'risk', 'task_failed', 'publish_ready'];

/** 通知渠道（密钥类字段只存在主进程本机，界面只看到打码后的样子） */
export interface NotifyChannel {
  id: string;
  kind: NotifyChannelKind;
  name: string;
  enabled: boolean;
  /** 机器人 Webhook 地址 / Bark 服务地址（含 key） */
  url?: string;
  /** 钉钉加签 / 飞书签名校验的密钥 */
  secret?: string;
  /** Telegram：机器人 token 与 chat id */
  token?: string;
  chatId?: string;
}

export interface NotifyLogEntry {
  at: number;
  event: NotifyEventKind | 'test';
  title: string;
  results: Array<{ channel: string; ok: boolean; error?: string }>;
}

export interface CreatorHubSettings {
  /** 作品下载保存目录（空 = 账号数据目录下 creator-hub/downloads） */
  downloadDir?: string;
  /** 起草回复的语气 / 人设（如「品牌客服，亲切简短」） */
  replyPersona?: string;
  /** 风控场景方案（默认稳妥） */
  scenario?: RiskScenario;
  /** 夜间休眠：这段时间不做自动读取（手动不受限） */
  quietHours?: QuietHours;
  /** 登录态巡检间隔（小时，0 = 不巡检）；只在应用开着时 */
  patrolHours?: 0 | 6 | 12 | 24;
  /** 作品健康：发布满 N 小时仍 0 播放算异常 */
  zeroPlayHours?: number;
  /** 本地读作品时向下读几屏（1–8） */
  worksScreens?: number;
  notifyEvents?: Partial<Record<NotifyEventKind, boolean>>;
  /** 应用开着就按计划查看（离开工作台页面后后台计划继续低频跑；本次启动要先打开过一次工作台） */
  background?: boolean;
  /** 保存作品 / 链接下载的默认选项（各功能区下载时按这里来） */
  downloadOptions?: DownloadOptions;
  /** 读完页面后自动关掉本工作台打开的平台标签（空闲回收；登录状态保留） */
  closeTabsAfterRead?: boolean;
}

export interface DownloadOptions {
  /** 按平台建子文件夹（默认开） */
  byPlatform: boolean;
  /** 文件名：title = 标题；date-title = 日期-标题 */
  naming: 'title' | 'date-title';
  /** 页面上能看到封面时，旁边存一份 .cover.jpg */
  saveCover: boolean;
  /** 同名文件：rename = 自动加序号；skip = 跳过不下 */
  onExists: 'rename' | 'skip';
}

export const DEFAULT_DOWNLOAD_OPTIONS: DownloadOptions = { byPlatform: true, naming: 'date-title', saveCover: true, onExists: 'rename' };

export function normalizeDownloadOptions(raw: unknown): DownloadOptions {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Partial<DownloadOptions>;
  return {
    byPlatform: o.byPlatform !== false,
    naming: o.naming === 'title' ? 'title' : 'date-title',
    saveCover: o.saveCover !== false,
    onExists: o.onExists === 'skip' ? 'skip' : 'rename',
  };
}

export type TaskType =
  | 'login.check' | 'login.main' | 'profile.read' | 'works.read' | 'comments.read' | 'monitor.run' | 'download' | 'publish' | 'export'
  | 'collect' | 'danmaku.read' | 'dm.read' | 'transcript' | 'remix.render' | 'library' | 'rules.run' | 'assistant' | 'batch' | 'webhook' | 'insight.read';
/**
 * skipped：主进程闸门没放行（频率间隔 / 风控冷却 / 夜间休眠 / 每小时上限 / 等你解除），这一次没做也不算失败。
 * 是终态：手动动作由你稍后再点，定时动作到点由计划重新发起；原因（含何时能再试）记在 waitReason。
 */
export type TaskState = 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'cancelled' | 'review' | 'skipped';
export type TaskTrigger = 'manual' | 'schedule' | 'patrol' | 'batch';

/** 统一任务队列里的一条（读页面、监控、下载、发布、导出都记在这里） */
export interface HubTask {
  id: string;
  type: TaskType;
  platform?: CreatorPlatformId;
  /** 后加的账号（默认账号不带） */
  accountId?: string;
  title: string;
  state: TaskState;
  trigger: TaskTrigger;
  /** 关联对象：监控 id / 作品 id / 发布记录 id */
  ref?: string;
  /** 为什么在等 / 为什么跳过（冷却、频率间隔、每小时上限、夜间休眠、等你解除…，含何时能再试） */
  waitReason?: string;
  waitUntil?: number;
  /** 当前阶段的人话（打开页面 / 等页面稳定 / 第 2 屏 / 模型整理中…） */
  stage?: string;
  /** 0–1 */
  progress?: number;
  /** 预计耗时（秒，用来算剩余时间） */
  estimateSec?: number;
  note?: string;
  error?: string;
  /** 读页面诊断：这次读取走到哪一步、为什么停（人话，见 readDiag.ts） */
  diag?: string;
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
  /** 旧版本：应用重启时还没跑完、改成了排队（从没有执行者）。新版本启动时一律收成「已跳过」，不再设置 */
  resumed?: boolean;
}

export interface CreatorHubBoot {
  platforms: CreatorPlatformDef[];
  /** 全部账号，按账号 id（默认账号的 id 就是平台 id，所以 accounts[平台] 仍是这个平台的默认账号） */
  accounts: Record<string, CreatorAccount>;
  /** 同一份账号，按平台顺序排好（每个平台默认账号在前；只含有记录的） */
  accountList?: CreatorAccount[];
  /** 按账号 id */
  accountMeta: Record<string, AccountMeta>;
  groups: PersonaGroup[];
  /** 按账号 id */
  profiles: Record<string, AccountProfile>;
  followerSnapshots: FollowerSnapshot[];
  risk: Record<string, PlatformRisk>;
  tasks: HubTask[];
  notify: { channels: NotifyChannel[]; log: NotifyLogEntry[] };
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
    /** 当前方案允许的最短自动检查间隔（小时） */
    minIntervalHours: number;
    /** 冷却阶梯（分钟） */
    cooldownLadderMin: number[];
  };
  /** 当前是不是夜间休眠时段 */
  quietNow: boolean;
  appVersion?: string;
  /** 各功能区附加的小摘要（概览与菜单角标用；功能区自己的明细走各自的 action） */
  ext?: HubExt;
}

/** 汇总预览库 / 跨区带入用的一条素材（各来源统一成这个形状） */
export type LibrarySource = 'own' | 'collect' | 'monitor' | 'download' | 'upload';
export interface LibraryItem {
  /** 全局唯一：<来源>:<来源内 id> */
  id: string;
  source: LibrarySource;
  platform?: CreatorPlatformId;
  title: string;
  author?: string;
  /** 平台上的作品页（只取页面上真实出现过的链接） */
  url?: string;
  kind: 'video' | 'images' | 'text';
  /** 本机文件（视频，或图集第一张）；图集全部图片见 images */
  localPath?: string;
  images?: string[];
  /** 本机封面缓存 */
  cover?: string;
  /** 页面上的数字原文（如「1.2万赞」），不换算 */
  metric?: string;
  likes?: number | null;
  publishedAt?: string;
  at: number;
}

/** 功能区之间的带入（跳页时带的查询参数，都是字符串） */
export interface HandoffQuery {
  /** 本机媒体文件，多个用换行分隔 */
  media?: string;
  title?: string;
  caption?: string;
  /** 汇总库条目 id（LibraryItem.id） */
  item?: string;
  /** 文案提取结果 id */
  transcript?: string;
  /** 平台作品页 */
  url?: string;
  platform?: string;
}

export interface HubExt {
  library?: { items: number; local: number };
  downloads?: { total: number; failed: number };
  transcripts?: { done: number; running: number };
  remix?: { projects: number; rendering: number };
  publish?: { scheduled: Array<{ id: string; title: string; at: number; platforms: string[] }>; running: number; review: number };
  collect?: { jobs: number; recent: Array<{ platform: CreatorPlatformId; title: string; author?: string; metric?: string; url?: string; at: number; source: 'collect' | 'monitor' }> };
  danmaku?: { targets: number; fresh: number };
  dm?: { unread: number; conversations: number };
  rules?: { rules: number; pending: number };
  assistant?: { conversations: number };
  webhooks?: { subscriptions: number; pending: number; failed: number };
  insights?: { pages: number; lastAt: number };
  profiles?: { supported: boolean; extra: number };
}
