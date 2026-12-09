/**
 * 术语就地解释（2.2.0 信息组织优化 · 理解层）：状态、阶段、流程词各一句话 —— 这一步是谁在做什么、做完去哪。
 * 界面上用 <TermTip :term="..."> 包住状态标签 / 阶段名；新用户悬停或点一下就知道这个词什么意思。
 * key 用数据里的状态值（task:in_progress、meeting:pending_review…）或流程词（word:dispatch…），文字只在这一处写。
 */
import { t as i18nT } from '../../i18n';
import type { MmMeetingStatus, MmObjectionStage, MmProjectStatus, MmTaskStatus } from '../../../shared/meetingMgmt/types';

export type MmTermKey =
  | `task:${MmTaskStatus}`
  | `meeting:${MmMeetingStatus}`
  | `objection:${Exclude<MmObjectionStage, 'resolved'>}`
  | `project:${MmProjectStatus}`
  | `step:${'upload' | 'process' | 'confirm' | 'review' | 'final' | 'plan' | 'dispatched'}`
  | `role:${'owner' | 'lead' | 'executor' | 'host' | 'speaker' | 'projectOwner'}`
  | `word:${'pendingReview' | 'overdue' | 'dispatch' | 'support' | 'arbitrate' | 'closeProject'}`;

const TERMS: Record<MmTermKey, string> = {
  // 任务
  'task:to_accept': i18nT('任务已派给部门负责人，等部门负责人接收。接收后变成「未开始」；对任务有意见可以在接收前提出异议。'),
  'task:not_started': i18nT('已接收、还没开始做。执行人第一次更新进度后变成「进行中」。'),
  'task:in_progress': i18nT('正在做。执行人随时更新进度，做完点「标记完成」；员工交的进展要部门负责人批准才生效。'),
  'task:done': i18nT('已完成。任务负责人可以对照交付标准验收；整个项目结项时算作办完。'),
  'task:cancelled': i18nT('在处理异议时被删除的任务，不再需要做；结项时算作办完。'),
  // 会议
  'meeting:pending_upload': i18nT('会议建好了，等主持人上传录音、录屏或文字记录。'),
  'meeting:processing': i18nT('系统正在转写、认发言人、整理纪要，完成后通知主持人。'),
  'meeting:failed': i18nT('处理没成功。主持人看一下原因后重试。'),
  'meeting:pending_assign': i18nT('有几段话系统认不出是谁说的，等主持人指认发言人。'),
  'meeting:pending_confirm': i18nT('等每位发言人确认自己的发言。全部确认后交给主持人终审。'),
  'meeting:pending_review': i18nT('发言都确认了，等主持人终审：可以退回某个人，也可以定稿。'),
  'meeting:finalized': i18nT('纪要已定稿、锁定。主持人决定要不要根据决议生成任务。'),
  'meeting:ended': i18nT('会议已结束，不需要生成任务。'),
  'meeting:pending_owner': i18nT('AI 正在根据决议拆任务，或等主持人指定任务负责人。'),
  'meeting:plan_confirm': i18nT('执行方案等任务负责人确认。确认后任务派发给各部门。'),
  'meeting:dispatched': i18nT('任务都已派发，到任务页跟进。'),
  // 异议
  'objection:review': i18nT('执行人对任务提了异议或变更，等任务负责人复核：采纳并调整，或驳回。'),
  'objection:dept_reply': i18nT('任务负责人驳回了异议，等部门负责人回应：接受驳回，或提交项目负责人裁决。'),
  'objection:arbitration': i18nT('等项目负责人裁决：维持原方案，或按异议调整。裁决是最终结果。'),
  // 项目
  'project:active': i18nT('项目进行中，可以在里面开会、建任务。'),
  'project:closing': i18nT('已发起结项，AI 在写项目总结，等项目负责人审核。'),
  'project:archived': i18nT('项目已归档，所有内容只读。'),
  // 会议阶段条
  'step:upload': i18nT('上传会议录音、录屏或文字记录。'),
  'step:process': i18nT('系统转写、认发言人、整理纪要；认不出的由主持人指认。'),
  'step:confirm': i18nT('每位发言人确认自己说的话。'),
  'step:review': i18nT('主持人终审纪要。'),
  'step:final': i18nT('纪要定稿；决定要不要生成任务。'),
  'step:plan': i18nT('AI 拆出执行方案，任务负责人确认。'),
  'step:dispatched': i18nT('任务已派发给各部门。'),
  // 角色
  'role:owner': i18nT('任务负责人：派活、验收、复核异议。'),
  'role:lead': i18nT('部门负责人：接活，可以转给本部门员工，批准员工交的进展。'),
  'role:executor': i18nT('执行人：实际干活、交进展。没转给员工时就是部门负责人自己。'),
  'role:host': i18nT('主持人：建会、上传文件、指认发言人、终审纪要、决定要不要生成任务。'),
  'role:speaker': i18nT('发言人：确认自己在会上说的话，有错可以改。'),
  'role:projectOwner': i18nT('项目负责人：管理项目成员、裁决异议、发起结项、审核项目总结。'),
  // 流程词
  'word:pendingReview': i18nT('员工交了进展，等部门负责人批准；批准前进度不变。'),
  'word:overdue': i18nT('过了截止日期还没完成。逾期是标记，不是状态。'),
  'word:dispatch': i18nT('确认执行方案后，系统把每项任务发给对应部门的负责人。'),
  'word:support': i18nT('AI 写的任务理解与支持：怎么理解、怎么做、注意什么、交付前自查什么。随任务下发。'),
  'word:arbitrate': i18nT('部门不接受任务负责人的驳回时，由项目负责人做最终决定。没挂项目的任务没有这一步。'),
  'word:closeProject': i18nT('项目里的会议和任务都办完后，项目负责人发起结项，AI 写总结，审核后归档。'),
};

export function termText(key: MmTermKey | string | null | undefined): string {
  return key && Object.hasOwn(TERMS, key) ? TERMS[key as MmTermKey] : '';
}

export const MM_TERM_KEYS = Object.keys(TERMS) as MmTermKey[];
