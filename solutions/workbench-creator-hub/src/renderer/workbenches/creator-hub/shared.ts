/**
 * 多平台内容运营工作台 · 渲染层共享：主进程 action 调用、平台显示名、格式化。
 *
 * 主进程调用走宿主共用的动态方案通道（SDK invoke → solution-rt:invoke），不新增 App 侧通道。
 * 出参一律先 toPlain：contextBridge 克隆不了 Vue 的 reactive Proxy（仓库踩过多次，见 utils/ipcPlain.ts）。
 */
import { i18n, t as i18nT } from '../../i18n';
import { toPlain } from '../../utils/ipcPlain';
import type { CreatorPlatformDef, CreatorPlatformId, PublishRoute } from '../../../shared/creatorHub/platforms';
import type { AccountStatus, CommentStatus, CreatorHubBoot } from '../../../shared/creatorHub/types';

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

export function errorMessage(e: unknown): string {
  if (!e) return i18nT('未知错误');
  const raw = (e as Error)?.message || String(e);
  return raw.replace(/^Error invoking remote method '[^']+': /, '').replace(/^Error: /, '');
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

export function loggedInPlatforms(boot: CreatorHubBoot | null): CreatorPlatformDef[] {
  if (!boot) return [];
  return boot.platforms.filter((p) => boot.accounts[p.id]?.status === 'logged_in');
}

/** 步骤控制（由外层视图给每一步一份） */
export interface StepCtl {
  start(): void;
  done(summary?: string): void;
  fail(error: unknown): void;
}
