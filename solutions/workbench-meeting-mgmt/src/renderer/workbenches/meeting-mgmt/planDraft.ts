/**
 * 执行方案的本地草稿与对话记录（只在这次打开应用期间留着，不落盘）。
 *
 * 为什么要有：执行方案面板挂在页签下，切到「纪要内容」核对一句再回来、点通知跳去别处再回来，面板会重建——
 * 之前没保存的改动（含 AI 按对话改好、还没点保存的）和整段对话就都没了。这里按会议存一份，回来时接着用。
 * 草稿记着它是基于哪一版已保存方案改的（base）：已保存的方案变了（别人保存 / 确认下发了），草稿作废。
 * 条目原样整份留着（2.1.0 起含 projectId 归属项目、support 任务支持建议），保存 / 确认下发时随条目一起提交。
 */
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';

export interface PlanChatMsg {
  role: 'user' | 'assistant';
  text: string;
  changes?: string[];
  skipped?: string[];
  /** AI 的追问（指代不清 / 没说改成什么） */
  ask?: string;
  /** 这条回复把改动填进了任务清单（可以撤销） */
  applied?: boolean;
  undone?: boolean;
}
/** 一次 AI 修改：改之前的草稿（撤销用）+ 改之后的样子（之后又手动改过就不能整步撤销了） */
export interface PlanRevision { items: MmPlanItem[]; summary: string; dirty: boolean; afterKey: string }
export interface PlanDraft { base: string; items: MmPlanItem[]; summary: string; revs: PlanRevision[] }

const drafts = new Map<string, PlanDraft>();
const chats = new Map<string, PlanChatMsg[]>();

/** 草稿内容的指纹（比对「有没有再改过」用） */
export function planKey(items: MmPlanItem[], summary: string): string {
  return JSON.stringify([items, summary]);
}
export function getPlanDraft(meetingId: string): PlanDraft | undefined {
  return drafts.get(meetingId);
}
export function setPlanDraft(meetingId: string, d: PlanDraft): void {
  drafts.set(meetingId, d);
}
/** 丢掉草稿（保存了 / 放弃了 / 方案已不可改）；对话记录另算 */
export function dropPlanDraft(meetingId: string): void {
  drafts.delete(meetingId);
}
/** 这场会议的对话记录（同一个数组，面板重建后接着用） */
export function planChatOf(meetingId: string): PlanChatMsg[] {
  let list = chats.get(meetingId);
  if (!list) { list = []; chats.set(meetingId, list); }
  return list;
}
export function dropPlanChat(meetingId: string): void {
  chats.delete(meetingId);
}
/** 测试用：清空 */
export function resetPlanDrafts(): void {
  drafts.clear();
  chats.clear();
}
