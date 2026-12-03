/**
 * 多平台内容运营工作台 · 主进程公共底座（各功能区共用的接口）。
 *
 * 每个功能区（账号、作品、评论、私信、采集、监控、汇总库、发布、文案提取、二创、报表…）都拿同一个 HubCore：
 *   - 读平台页面之前先 gate()（风控冷却 + 夜间休眠），页面出现验证就 trip()，读正常就 readOk()；
 *   - 关键动作 audit() 留痕，需要提醒的事 notify()；
 *   - 模型只用 llmJson()/llmText()（宿主统一模型通道），整理出的东西必须回页面原文核对后才收。
 * 数据都在本机账号目录 creator-hub/ 下；新功能区用自己的文件（creator-hub/<区>.json），不改别人的文件。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { CreatorAccount, CreatorHubSettings, NotifyEventKind } from '../../../shared/creatorHub/types';

export const DATA_DIR = 'creator-hub';

export interface HubIo {
  read<T>(rel: string, fallback: T): T;
  write(rel: string, value: unknown): void;
  dataPath(rel: string): string;
}

export interface DownloadRequest {
  url: string;
  /** 目标文件（不含扩展名，下载器按内容类型补） */
  destBase: string;
  referer: string;
  /** 用哪个账号的浏览器档案（同平台后加的账号）的登录会话去取；不给 = 默认分区 */
  profile?: string;
}

export class CreatorHubError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

/** 平台显示名（报错 / 留痕文案用；渲染层有同一份映射） */
export function platformLabel(id: CreatorPlatformId | string): string {
  switch (id) {
    case 'douyin': return i18nT('抖音');
    case 'xiaohongshu': return i18nT('小红书');
    case 'rednote': return i18nT('海外小红书');
    case 'kuaishou': return i18nT('快手');
    case 'wxchannels': return i18nT('视频号');
    case 'tiktok': return 'TikTok';
    case 'bilibili': return i18nT('哔哩哔哩');
    case 'instagram': return 'Instagram';
    case 'twitter': return 'X';
    case 'facebook': return 'Facebook';
    case 'youtube': return 'YouTube';
    default: return String(id);
  }
}

export type ReadTrigger = 'manual' | 'auto';

export interface HubCore {
  io: HubIo;
  now(): number;
  platforms(): CreatorPlatformDef[];
  /** 不认识的平台直接抛 BAD_PLATFORM */
  def(platform: unknown): CreatorPlatformDef;
  /** accountId：后加的账号（默认账号不用给） */
  audit(kind: string, detail: string, platform?: CreatorPlatformId, accountId?: string): void;
  llmText(module: string, prompt: string, timeoutMs?: number): Promise<string>;
  /** 模型返回 JSON（宽松解析）；模型通道出错 = LLM_ERROR，格式不对 = LLM_FORMAT */
  llmJson(module: string, prompt: string, timeoutMs?: number): Promise<any>;
  /** 发提醒（按事件开关与 30 分钟去重；不抛、不等） */
  notify(event: NotifyEventKind, title: string, body: string, dedupeKey?: string): void;
  /**
   * 读平台页面之前：风控冷却 / 只人工恢复 / 夜间休眠（auto 才受休眠限制）。不放行就抛 CreatorHubError（code = COOLING / RISK_MANUAL / QUIET）。
   * 返回 probe=true 表示冷却刚过、这一次读取算探测。
   * key：账号 id（风控按账号分开；默认账号的 id 就是平台 id，所以传平台 id = 这个平台的默认账号）。
   */
  gate(key: CreatorPlatformId | string, trigger: ReadTrigger): { probe: boolean };
  /** 页面出现验证 / 限频：这个账号进入冷却并留痕、提醒；返回给人看的原因 */
  trip(key: CreatorPlatformId | string, risk: string): string;
  /** 读页面正常：冷却后的探测成功就恢复 */
  readOk(key: CreatorPlatformId | string): void;
  /**
   * 正式读取的频率闸门：同一账号同类页面（works / comments / profile）方案间隔内只读一次。
   * 不放行抛 TOO_SOON；stamp=false 只检查，true（默认）全部放行才一起记下。
   */
  readGuard?(key: string, kinds: ReadonlyArray<string>, stamp?: boolean): void;
  /** 按账号 id 取账号（传平台 id = 这个平台的默认账号） */
  account(key: CreatorPlatformId | string): CreatorAccount | undefined;
  /**
   * 同平台多账号：把「平台 + 可选账号 id」解析成账号键（默认账号 = 平台 id）。
   * 给了账号 id 但不是这个平台的 / 已删除的就抛 NOT_FOUND，绝不回落到默认账号（免得用错登录身份）。
   */
  accountKeyFor?(platform: unknown, accountId?: unknown): string;
  /** 某平台的全部账号（默认账号在前） */
  accountsOf?(platform: CreatorPlatformId): CreatorAccount[];
  /** 给人看的账号称呼：平台名，同平台有多个账号时再带上备注 / 昵称 */
  accountLabel?(key: string): string;
  /** 添加同平台的另一个账号（独立浏览器档案）；profiles = 宿主支持独立档案 */
  addAccount?(platform: unknown, opts?: { profiles?: unknown; alias?: unknown }): CreatorAccount;
  /** 删除账号记录；返回它的浏览器档案名（后加的账号才有），由渲染层清掉 */
  removeAccount?(id: unknown): { id: string; platform: CreatorPlatformId; browserProfile?: string };
  settings(): CreatorHubSettings;
  downloadDir(): string;
  /** 按「设置 → 下载」算保存位置（不含扩展名）；同名已存在且设了跳过时返回 '' */
  downloadBase?: (platform: CreatorPlatformId, name: string) => string;
  writeText?: (absPath: string, text: string) => void;
  download?: (req: DownloadRequest) => Promise<{ path: string; bytes: number }>;
  /**
   * 订阅提醒事件（去重之后、事件开关之前；Webhook 订阅用）。返回取消订阅函数。
   */
  onEvent?: (fn: (e: HubEvent) => void) => () => void;
  /** 本机加密保存（系统钥匙串）；不可用时原样返回 */
  sealText?: (plain: string) => string;
  openText?: (stored: string) => string;
}

export interface HubEvent {
  event: NotifyEventKind | 'test';
  title: string;
  body: string;
  at: number;
}

/** 给 action 注册用：payload 一律是对象 */
export type ActionRegistrar = (action: string, fn: (payload: any) => unknown) => void;

/**
 * 功能区注册时拿到的宿主能力（electron 相关的都在 ipc 层实现好再传进来，功能区代码保持可单测）。
 * 功能区入口：main/services/creatorHub/<区>/index.ts 导出 register(core, h, env)。
 */
export interface AreaEnv {
  /** 选文件（取消返回 []） */
  pickFiles(opts: { title: string; filters?: Array<{ name: string; extensions: string[] }>; multi?: boolean }): Promise<string[]>;
  pickDir(title: string): Promise<string>;
  /** 选保存位置（默认在下载目录；取消返回 ''） */
  savePath(title: string, defaultName: string, ext: string, label: string): Promise<string>;
  /** 用内置浏览器分区（你本人的登录态）发请求：只用于下载你本人作品的媒体 / 封面 */
  sessionFetch(url: string, init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal }): Promise<Response>;
  /** 推事件给界面（渲染层 sdk.on(event) 收；进度类事件自己节流） */
  emit(event: string, payload?: unknown): void;
  /** 往 boot.ext 挂一份小摘要（概览与菜单角标用，保持小、别做重活） */
  bootPart<K extends keyof import('../../../shared/creatorHub/types').HubExt>(name: K, fn: () => import('../../../shared/creatorHub/types').HubExt[K]): void;
  /** 功能区之间互相提供能力（如 collect 提供汇总库来源、transcripts 提供「有没有提过文案」） */
  provide(name: string, fn: (...args: any[]) => any): void;
  use<T extends (...args: any[]) => any>(name: string): T | undefined;
  /** 本工作台数据目录下的绝对路径 */
  dataPath(rel: string): string;
  /** 在系统文件管理器里显示 / 用默认程序打开（只限本工作台的文件） */
  reveal(absPath: string): void;
  open(absPath: string): Promise<void>;
  /** 宿主 deps（createWorkbenchLlm 等宿主模块要它） */
  deps: unknown;
  isE2E: boolean;
  /** 应用版本（Webhook / 诊断包里带上） */
  appVersion?: string;
}

export type AreaRegister = (core: HubCore, h: ActionRegistrar, env: AreaEnv) => void;
