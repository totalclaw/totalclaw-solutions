/**
 * 执行方案的本地草稿（只在这次打开应用期间留着，不落盘）。
 *
 * 为什么要有：执行方案面板挂在页签下，切到「纪要内容」核对一句再回来、点通知跳去别处再回来，面板会重建——
 * 之前没保存的改动（含会议助手改好、还没点保存的）就都没了。这里按会议存一份，回来时接着用（2.5.0 起对话在右侧会议助手里，不在这里存）。
 * 草稿记着它是基于哪一版已保存方案改的（base）：已保存的方案变了（别人保存 / 确认下发了），草稿作废。
 * 条目原样整份留着（2.1.0 起含 projectId 归属项目、support 任务支持建议），保存 / 确认下发时随条目一起提交。
 */
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';
import { mmBoot } from './shared';

/** 一次 AI 修改：改之前的草稿（撤销用）+ 改之后的样子（之后又手动改过就不能整步撤销了） */
export interface PlanRevision { items: MmPlanItem[]; summary: string; dirty: boolean; afterKey: string }
export interface PlanDraft { base: string; items: MmPlanItem[]; summary: string; revs: PlanRevision[] }

const drafts = new Map<string, PlanDraft>();
/** 按「当前身份 + 会议」存：管理员切成别人（代办 / 演示）后，看不到、也提交不了上一个身份没保存的改动 */
const keyOf = (meetingId: string) => `${mmBoot.value?.me?.person?.id || ''}\n${meetingId}`;

/** 草稿内容的指纹（比对「有没有再改过」用） */
export function planKey(items: MmPlanItem[], summary: string): string {
  return JSON.stringify([items, summary]);
}
export function getPlanDraft(meetingId: string): PlanDraft | undefined {
  return drafts.get(keyOf(meetingId));
}
export function setPlanDraft(meetingId: string, d: PlanDraft): void {
  drafts.set(keyOf(meetingId), d);
}
/** 丢掉草稿（保存了 / 放弃了 / 方案已不可改） */
export function dropPlanDraft(meetingId: string): void {
  drafts.delete(keyOf(meetingId));
}
/** 测试用：清空 */
export function resetPlanDrafts(): void {
  drafts.clear();
}
