/**
 * 统一会议助手（2.5.0）的「总线」：页面和右侧助手之间只通过这里说话。
 *
 *   - 页面 → 助手：正在看什么（useAssistFocus，多个组件各报一段，后挂的盖先挂的同名字段：会议页报会议，打开的任务弹窗再报任务）；
 *     哪里能预览 / 套用草稿（registerAssistHost：会议详情报「纪要 / 发言」，执行方案报「方案」，项目总结报「总结报告」）。
 *   - 助手 → 页面：纪要 / 总结的预览（minutesPreview / summaryPreview，页面按它显示「预览：AI 改过的样子」）；
 *     方案的修改直接交给方案宿主填进清单（照旧由人保存 / 下发）。
 * 宿主卸载或换了对象，助手把没应用的草稿作废并说一句（草稿是按那份内容写的）。
 */
import { computed, getCurrentInstance, markRaw, onBeforeUnmount, reactive, watch } from 'vue';
import type { MmAssistFocus, MmAssistPageOp, MmAssistTarget, MmPlanItem } from '../../../shared/meetingMgmt/types';
import type { MinutesPreview } from './pagesLogic';

/** 会议详情：纪要（摘要 / 议题）和发言 */
export interface AssistMeetingHost {
  meetingId: string;
  title(): string;
  /** 已保存的摘要 / 议题（草稿接着改的底；判断「刚被别处改过」） */
  savedMinutes(): { summaryLines: string[]; topics: Array<{ id?: string; title: string; segmentIds: string[] }> };
  /** 这段现在的文字（应用发言修改前核对：等回复的时候被手动改过就不套） */
  segText(segmentId: string): string | null;
  /** 改这些段要不要请发言人重新确认（和手动改发言同一个问法）；null = 取消 */
  askReconfirm(segmentIds: string[]): Promise<Record<string, boolean> | null>;
  /** 切到纪要所在的环节（预览在那里） */
  revealMinutes(): void;
  /** 在纪要 / 发言里定位到某段 */
  jump(segmentId: string): void;
  /** 段 → 「说话人 · 时间」 */
  segLabel(segmentId: string): string;
  /** 能用一句话改摘要 / 议题（只用来决定给不给这个示例说法；能不能改以后台为准） */
  canReviseMinutes(): boolean;
}

/** 执行方案（任务负责人在改方案时） */
export interface AssistPlanHost {
  meetingId: string;
  draft(): { items: MmPlanItem[]; summary: string };
  apply(v: { items: MmPlanItem[]; summary: string; changedIds: string[] }): void;
  undo(): void;
  canUndo(): boolean;
  /** 生成 AI 分析建议（填进清单，不保存）；返回生成了几项、几项没生成 */
  runSupport(): Promise<{ done: number; missing: number }>;
  /** 确认方案并下发（助手的确认卡就是确认，不再弹一次）；返回是否下发了 */
  dispatch(): Promise<boolean>;
  /** 方案里还有没填完的任务时的说明；没有返回 '' */
  problemText(): string;
}

/** 项目总结报告（项目负责人在结项中审核时） */
export interface AssistSummaryHost {
  projectId: string;
  saved(): string;
  /** 现在不能改的原因（比如正在重新生成）；能改返回 '' */
  disabledText(): string;
}

/**
 * 页面上现在能替人点的按钮（2.14.0，用户 2026-12-17「加上操作页面的能力」）。
 * run = 页面上那个按钮的处理函数（同一个函数：权限、确认框、提示都和人点一样）；
 * 返回 true = 做了，false = 人在页面的确认框里取消了；出错抛错（助手卡片上显示）。
 */
export interface AssistPageOp extends MmAssistPageOp {
  run(args: { personIds: string[] }): Promise<boolean>;
}

interface FocusEntry { id: number; get: () => AssistFocusPart }
interface PageOpsEntry { id: number; get: () => AssistPageOp[] }
export type AssistFocusPart = MmAssistFocus & { label?: string };

let seq = 0;
const state = reactive({
  focus: [] as FocusEntry[],
  /** 各组件登记的、页面上现在能点的按钮 */
  pageOps: [] as PageOpsEntry[],
  meeting: null as AssistMeetingHost | null,
  plan: null as AssistPlanHost | null,
  summary: null as AssistSummaryHost | null,
  minutesPreview: null as { meetingId: string; draft: MinutesPreview } | null,
  summaryPreview: null as { projectId: string; markdown: string } | null,
  /** 助手在改总结（总结页的「在线修改 / 通过」按钮先锁住） */
  summaryBusy: false,
  /** 看板：点答案里的部门 → 看板筛到这个部门 */
  pickDept: null as ((deptId: string) => void) | null,
});
export const assistBus = state;

/** 正在看什么：所有报上来的合在一起（后报的盖先报的同名字段），label 用最后一个有的 */
export const assistFocus = computed<AssistFocusPart>(() => {
  const out: AssistFocusPart = {};
  for (const e of state.focus) {
    const f = e.get();
    for (const [k, v] of Object.entries(f)) if (v !== undefined && v !== '') (out as Record<string, unknown>)[k] = v;
  }
  return out;
});

/** 页面上现在能预览 / 套用草稿的地方 */
export const assistTargets = computed<MmAssistTarget[]>(() => [
  ...(state.meeting ? (['minutes', 'transcript'] as const) : []),
  ...(state.plan ? (['plan'] as const) : []),
  ...(state.summary ? (['summary'] as const) : []),
]);

/** 页面上现在能替人点的按钮（各组件登记的合在一起，同 id 的只留第一个） */
export const assistPageOps = computed<AssistPageOp[]>(() => {
  const out: AssistPageOp[] = [];
  for (const e of state.pageOps) for (const op of e.get()) if (!out.some((x) => x.id === op.id)) out.push(op);
  return out;
});
/** 按 id 找页面上现在的按钮（卡片点了以后再找：会议往下走了、离开了页面，按钮就不在了） */
export function findPageOp(id: string): AssistPageOp | null {
  return assistPageOps.value.find((x) => x.id === id) ?? null;
}
/** 组件挂着时登记页面上能点的按钮（get 是响应式的：按钮出现 / 消失跟着变）；卸载时撤掉 */
export function useAssistPageOps(get: () => AssistPageOp[]): void {
  const entry: PageOpsEntry = { id: ++seq, get: () => markRawAll(get()) };
  state.pageOps.push(entry);
  const drop = (): void => { const i = state.pageOps.findIndex((x) => x.id === entry.id); if (i >= 0) state.pageOps.splice(i, 1); };
  if (getCurrentInstance()) onBeforeUnmount(drop);
}
const markRawAll = (ops: AssistPageOp[]): AssistPageOp[] => ops.map((x) => markRaw(x));

/** 组件挂着时报「正在看什么」（get 是响应式的，跟着变）；卸载时撤掉 */
export function useAssistFocus(get: () => AssistFocusPart): void {
  const entry: FocusEntry = { id: ++seq, get };
  state.focus.push(entry);
  const drop = (): void => { const i = state.focus.findIndex((x) => x.id === entry.id); if (i >= 0) state.focus.splice(i, 1); };
  if (getCurrentInstance()) onBeforeUnmount(drop);
}

type HostKind = 'meeting' | 'plan' | 'summary';
type HostOf<K extends HostKind> = K extends 'meeting' ? AssistMeetingHost : K extends 'plan' ? AssistPlanHost : AssistSummaryHost;

/**
 * 组件挂着、且 get() 有值时登记为宿主（换对象时换宿主）；卸载时撤掉。
 * 只撤自己登记的那个（另一个组件已经接手的不动）。
 * 宿主按原样放（markRaw）：放进 reactive 会被包成代理，读回来和自己登记的不是同一个对象，「只撤自己的」就永远判不中、离开页面也撤不掉。
 */
export function useAssistHost<K extends HostKind>(kind: K, get: () => HostOf<K> | null): void {
  let mine: HostOf<K> | null = null;
  const set = (h: HostOf<K> | null): void => {
    if (mine && (state[kind] as unknown) === mine) (state as Record<HostKind, unknown>)[kind] = null;
    mine = h ? markRaw(h) : null;
    if (mine) (state as Record<HostKind, unknown>)[kind] = mine;
  };
  watch(get, (h) => set(h), { immediate: true });
  if (getCurrentInstance()) onBeforeUnmount(() => set(null));
}

/** 只给测试用：清空 */
export function resetAssistBus(): void {
  state.focus.splice(0);
  state.pageOps.splice(0);
  state.meeting = null;
  state.plan = null;
  state.summary = null;
  state.minutesPreview = null;
  state.summaryPreview = null;
  state.summaryBusy = false;
  state.pickDept = null;
}
