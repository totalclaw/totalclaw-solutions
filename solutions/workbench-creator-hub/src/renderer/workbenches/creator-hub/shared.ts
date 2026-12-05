/**
 * 多平台内容运营工作台 · 渲染层共享：主进程 action 调用、平台显示名、格式化。
 *
 * 主进程调用走宿主共用的动态方案通道（SDK invoke → solution-rt:invoke），不新增 App 侧通道。
 * 出参一律先 toPlain：contextBridge 克隆不了 Vue 的 reactive Proxy（仓库踩过多次，见 utils/ipcPlain.ts）。
 */
import { i18n, t as i18nT } from '../../i18n';
import { toPlain } from '../../utils/ipcPlain';
import { humanizeErrorMessage } from '../../utils/humanize';
import type { CreatorPlatformDef, CreatorPlatformId, PublishRoute } from '../../../shared/creatorHub/platforms';
import type { AccountStatus, CommentStatus, CreatorAccount, CreatorHubBoot } from '../../../shared/creatorHub/types';
import { accountNickname, accountsOf } from '../../../shared/creatorHub/accounts';

export const SOLUTION_ID = 'workbench-creator-hub';
export const ROUTE_PATH = '/workbenches/creator-hub';

export interface HubSdk {
  invoke<T = any>(action: string, payload?: unknown): Promise<T>;
}

let testSdk: HubSdk | null = null;
/** 单测注入 */
export function __setHubSdkForTests(sdk: HubSdk | null): void {
  testSdk = sdk;
}

function sdk(): HubSdk {
  if (testSdk) return testSdk;
  const g = (globalThis as any).__TOTALCLAW_SDK__;
  const s = g?.forSolution?.(SOLUTION_ID);
  if (!s?.invoke) throw new Error(i18nT('方案运行时不可用'));
  return s;
}

export function hub<T = any>(action: string, payload?: unknown): Promise<T> {
  return sdk().invoke<T>(action, payload === undefined ? undefined : toPlain(payload));
}

/**
 * 过桥错误的外壳与元信息尾巴（宿主 shared/ipcError.ts 的同一约定，2.0.24 起不变）。这里自己解析而不 import 宿主模块：
 * 新增宿主模块要 App 重新打包才登记得上，方案就得抬高 minAppVersion，2.0.24 – 2.0.26 的用户装不了。
 */
const IPC_META_SENTINEL = '⟪totalclaw-ipc-meta⟫';
const ERROR_WRAPPERS = [
  /^Error invoking remote method\s+['"][^'"]+['"]:\s*/i,
  /^Error occurred in handler for\s+['"][^'"]+['"]:\s*/i,
  /^Uncaught(?:\s+\(in promise\))?\s+/i,
  /^(?:Error|TypeError|RangeError|ReferenceError|AggregateError):\s*/i,
];

function stripErrorShell(raw: string): string {
  let s = String(raw || '');
  const at = s.indexOf(IPC_META_SENTINEL);
  if (at >= 0) s = s.slice(0, at);
  s = s.trim();
  for (let pass = 0; pass < 8; pass += 1) {
    const before = s;
    for (const re of ERROR_WRAPPERS) s = s.replace(re, '').trim();
    if (s === before) break;
  }
  return s.split(/\r?\n\s*at\s+/i, 1)[0]?.trim() || '';
}

/** 元信息里的主进程原文（宿主把认不出的错误换成「操作失败，请稍后重试」时，原因只在这里） */
function ipcSourceMessage(raw: string): string {
  const at = raw.indexOf(IPC_META_SENTINEL);
  if (at < 0) return '';
  const line = raw.slice(at + IPC_META_SENTINEL.length).split(/\r?\n/, 1)[0] || '';
  try {
    const v = JSON.parse(line)?.sourceMessage;
    return typeof v === 'string' ? v : '';
  } catch {
    return '';
  }
}

/** Chromium 网络错误码：页面或它的脚本没连上（常见是系统代理 / VPN 连不上国内平台的资源域名） */
const NET_ERROR_CODES = /\bERR_(?:TUNNEL_CONNECTION_FAILED|PROXY_CONNECTION_FAILED|PROXY_CERTIFICATE_INVALID|NAME_NOT_RESOLVED|NAME_RESOLUTION_FAILED|INTERNET_DISCONNECTED|CONNECTION_(?:TIMED_OUT|RESET|REFUSED|CLOSED|FAILED)|TIMED_OUT|NETWORK_CHANGED|ADDRESS_UNREACHABLE)\b/;

/** 宿主「页面加载超过 N 秒仍未完成」按当前界面语言翻译过：取译文里 N 之前那段来认 */
function loadTimeoutPrefix(): string {
  const s = i18nT('页面加载超过 {p0} 秒仍未完成：{p1}', { p0: '\u0000', p1: '' });
  const head = s.split('\u0000')[0].trim();
  return head.length >= 4 ? head : '';
}

function isLoadTimeout(message: string): boolean {
  const head = loadTimeoutPrefix();
  return !!head && message.includes(head);
}

/** 浏览器里的平台页面没加载出来（网络 / 代理问题），不是平台或工作台的错 */
export function isNetworkError(message: string): boolean {
  return NET_ERROR_CODES.test(message) || isLoadTimeout(message) || message.includes(netHintHead());
}

/** 网络类提示（按界面语言），也用来认出已经改写过的提示 */
function netHintHead(): string {
  return i18nT('网页没加载出来：请检查网络；开着系统代理 / VPN 的，把这个平台的网址设为直连后再试');
}

/**
 * 给人看的错误（K23）：界面语言的一句话，技术原文只进日志。
 * 先剥掉过桥外壳与给程序读的元信息尾巴（宿主把认不出的主进程错误换成「操作失败，请稍后重试」，原文放在元信息里）；
 * 网页 / 代理类错误改写成一句能照着处理的话（错误码只进日志）；其余交给宿主 humanizeErrorMessage
 * （错误码映射、技术原文换成按类别的话、语种不符给兜底，原文落控制台）。
 */
export function errorMessage(e: unknown): string {
  if (!e) return i18nT('未知错误');
  const raw = (e as Error)?.message || String(e);
  const source = ipcSourceMessage(raw);
  const shown = stripErrorShell(raw) || stripErrorShell(source);
  const both = `${source}\n${shown}`;
  const code = NET_ERROR_CODES.exec(both)?.[0];
  if (code || isLoadTimeout(both)) {
    try { console.warn('[creator-hub] 网页加载失败（原文未直接展示）:', (code || both).slice(0, 400)); } catch { /* 控制台不可用不影响主流程 */ }
    return netHintHead();
  }
  if (shown && shown.includes(netHintHead())) return shown;
  return humanizeErrorMessage(stripErrorShell(source) || shown || e, i18nT('操作失败，请稍后重试'));
}

/**
 * 主进程带回来的提示（成功 / 软失败的说明句）：词典里有就按界面语言给；
 * 技术原文或语种对不上的给调用方的本地文案（经 humanizeErrorMessage，原文落控制台）。
 */
export function serverNotice(msg: unknown, fallback: string): string {
  const s = stripErrorShell(String(msg ?? '')).trim();
  if (!s) return fallback;
  const tr = i18nT(s);
  if (tr !== s) return tr;
  return humanizeErrorMessage(s, fallback);
}

/** 平台显示名：按当前界面语言（写成函数，别在模块加载时求值） */
export function platformName(id: CreatorPlatformId | string): string {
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

export function routeLabel(route: PublishRoute): string {
  switch (route) {
    case 'publishRun': return i18nT('自动上传并填好文案，你确认后发布');
    case 'meta': return i18nT('自动放入视频与文案，最后由你点发布');
    case 'youtube': return i18nT('在外部 Chrome 放入视频，由你完成发布');
    default: return i18nT('打开上传页并复制文案，由你上传发布');
  }
}

export function accountStatusLabel(s: AccountStatus | undefined): string {
  if (s === 'logged_in') return i18nT('已登录');
  if (s === 'logged_out') return i18nT('未登录');
  return i18nT('未检测');
}

export function commentStatusLabel(s: CommentStatus): string {
  switch (s) {
    case 'new': return i18nT('待处理');
    case 'drafted': return i18nT('AI 已起草');
    case 'approved': return i18nT('已确认，待你发出');
    case 'sent': return i18nT('已发出');
    default: return i18nT('已跳过');
  }
}

/** 当前界面语言（vue-i18n 的 locale 可能是 ref 也可能是字符串） */
function uiLocale(): string {
  const l: any = (i18n as any)?.global?.locale;
  const v = l && typeof l === 'object' && 'value' in l ? l.value : l;
  return typeof v === 'string' && v ? v : 'zh-CN';
}

/** 大数字按界面语言缩写：中文「1.5万」、英文「15K」…（用 Intl，不自己拼单位） */
export function fmtNum(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  if (n < 1e4) return String(n);
  try {
    return new Intl.NumberFormat(uiLocale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  } catch {
    return String(n);
  }
}

export function fmtTime(ts?: number): string {
  if (!ts) return '—';
  const d = new Date(ts);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 有已登录账号的平台（同平台多个账号时，任一个登录了就算） */
export function loggedInPlatforms(boot: CreatorHubBoot | null): CreatorPlatformDef[] {
  if (!boot) return [];
  return boot.platforms.filter((p) => accountsOf(boot.accounts, p.id).some((a) => a.status === 'logged_in'));
}

/** 某平台的账号（默认账号在前；默认账号没有记录也给一个占位，和旧版本「每个平台一张卡」一致） */
export function platformAccounts(boot: CreatorHubBoot | null, platform: CreatorPlatformId): CreatorAccount[] {
  if (!boot) return [];
  return accountsOf(boot.accounts, platform, true);
}

/** 已登录的账号（scope = 'all' 或某个平台），按平台顺序 */
export function loggedInAccounts(boot: CreatorHubBoot | null, scope: CreatorPlatformId | 'all' = 'all'): CreatorAccount[] {
  if (!boot) return [];
  return boot.platforms
    .filter((p) => scope === 'all' || p.id === scope)
    .flatMap((p) => accountsOf(boot.accounts, p.id))
    .filter((a) => a.status === 'logged_in');
}

/**
 * 账号的称呼：平台名；同一平台有多个账号时带上「备注 / 昵称 / 账号 N」。
 * 默认账号的 id 就是平台 id，所以给平台 id 也行。
 */
export function accountName(boot: CreatorHubBoot | null, id: string | undefined, opts: { withPlatform?: boolean } = {}): string {
  const key = String(id || '');
  const acc = boot?.accounts[key];
  const platform = (acc?.platform || key.split('-')[0]) as CreatorPlatformId;
  const base = platformName(platform);
  if (!boot) return base;
  const list = accountsOf(boot.accounts, platform, true);
  const nick = accountNickname(boot.accountMeta[key], boot.profiles[key]);
  if (list.length <= 1 && key === platform) return opts.withPlatform === false ? nick || base : base;
  const idx = list.findIndex((a) => a.id === key);
  const short = nick || i18nT('账号 {n}', { n: idx >= 0 ? idx + 1 : '?' });
  return opts.withPlatform === false ? short : i18nT('{p0}（{p1}）', { p0: base, p1: short });
}

/** 某平台有不止一个账号（界面上才需要区分账号） */
export function hasManyAccounts(boot: CreatorHubBoot | null, platform: string | undefined): boolean {
  if (!boot || !platform) return false;
  return accountsOf(boot.accounts, platform as CreatorPlatformId).filter((a) => a.id !== platform).length > 0;
}

/** 步骤控制（由外层视图给每一步一份） */
export interface StepCtl {
  start(): void;
  done(summary?: string): void;
  fail(error: unknown): void;
  /** 回到「待执行」（单个平台出错不算整步失败时用） */
  idle?(): void;
}
