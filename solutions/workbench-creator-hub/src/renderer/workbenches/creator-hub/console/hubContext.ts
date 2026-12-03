/**
 * 多平台内容运营工作台 · 控制台上下文（外壳 provide，各页面 useHub() 取）。
 *
 * 页面约定：
 *   - 页面组件不收 props，全部从 useHub() 拿：boot、当前平台视角、跳页、跑任务、提示；
 *   - 页面的操作按钮放到页头：<Teleport defer to="#ch-page-actions">…</Teleport>；
 *   - 跨页带入（素材送去提文案 / 二创 / 发布）：hub.go('publish', { media, caption })，目标页读 hub.query；
 *   - 读平台页面、下载、渲染等耗时动作一律包在 hub.runTask(...) 里：自动进任务队列、可取消、失败原因写进队列；
 *   - 多步操作在页面里用吸顶步骤条（StickyProgress + StepCard），每步独立状态。
 */
import { inject, type InjectionKey, type Ref } from 'vue';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot, HandoffQuery, TaskTrigger, TaskType } from '../../../../shared/creatorHub/types';

export type PageId =
  | 'overview' | 'accounts' | 'monitor' | 'collect' | 'comments' | 'danmaku' | 'dm'
  | 'works'
  | 'library' | 'transcripts' | 'remix'
  | 'queue' | 'publish' | 'rules' | 'downloads' | 'notify' | 'reports' | 'assistant' | 'settings'
  | 'risk' | 'audit' | 'diagnostics';

export type PlatformScope = CreatorPlatformId | 'all';

export interface TaskSpec {
  type: TaskType;
  title: string;
  platform?: CreatorPlatformId;
  /** 同平台后加的账号（默认账号不用给）：同一个账号读页面的任务一个接一个跑（共用一个标签），不同账号互不等 */
  accountId?: string;
  /** 预计耗时（秒），队列里显示剩余时间用 */
  estimateSec?: number;
  trigger?: TaskTrigger;
  /** 关联对象 id（监控 / 作品 / 发布记录…），队列里「定位」用 */
  ref?: string;
  /** 队列里「定位」跳去的页面 */
  page?: PageId;
}

export interface TaskHandle {
  id: string;
  /** 报告当前阶段（和可选的 0–1 进度）；节流写入队列 */
  stage(text: string, progress?: number): void;
  /** 用户在队列里点了取消：长任务在每个阶段之间检查，取消了就抛 TaskCancelled */
  cancelled(): boolean;
  throwIfCancelled(): void;
}

export class TaskCancelled extends Error {
  constructor() {
    super('cancelled');
  }
}

export interface HubContext {
  boot: Ref<CreatorHubBoot | null>;
  /** 顶栏平台视角：'all' = 全部平台 */
  platform: Ref<PlatformScope>;
  page: Ref<PageId>;
  /** 跳页时带的参数（跨页带入用） */
  query: Ref<HandoffQuery & Record<string, string | undefined>>;
  reload(): Promise<void>;
  go(page: PageId, query?: HandoffQuery & Record<string, string | undefined>): void;
  setPlatform(p: PlatformScope): void;
  /** 跑一个会进任务队列的动作；失败会抛（原因也写进队列），取消抛 TaskCancelled */
  runTask<T>(spec: TaskSpec, fn: (t: TaskHandle) => Promise<T>): Promise<T>;
  cancelTask(id: string): Promise<void>;
  toast(kind: 'success' | 'info' | 'warn' | 'error', text: string): void;
  confirm(text: string, opts?: { danger?: boolean; title?: string }): Promise<boolean>;
  prompt(text: string, defaultValue?: string): Promise<string | null>;
  /** 订阅主进程事件（env.emit 发出的）；返回取消订阅函数 */
  on(event: string, fn: (payload: any) => void): () => void;
}

export const HUB_CTX: InjectionKey<HubContext> = Symbol('creator-hub-console');

export function useHub(): HubContext {
  const c = inject(HUB_CTX, null);
  if (!c) throw new Error('useHub() must be used inside the creator-hub console');
  return c;
}

/** 当前视角下的平台筛选：'all' 时不过滤 */
export function inScope(scope: PlatformScope, platform?: string | null): boolean {
  return scope === 'all' || platform === scope;
}
