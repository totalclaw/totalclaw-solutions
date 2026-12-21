/**
 * 统一会议助手（2.5.0）界面的纯逻辑：会话记录的结构、带给后台的对话记录、发言修改前后对比、草稿合并。
 * 组件在 MeetingAssistant.vue；后台入口 assist.chat（main/services/meetingMgmt/service.ts）。
 */
import type {
  MmAssistAction, MmAssistChatReply, MmAssistMinutesRevision, MmAssistSummaryRevision, MmLink,
} from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import type { MinutesPreview } from './pagesLogic';
import type { AssistFile, AssistForm } from './assistActions';

/**
 * 一条会话：
 *   user —— 用户说的话；note —— 系统补的一句（草稿作废的原因等）；
 *   ai   —— 助手的回复（reply）或出错（error）。草稿 / 动作带状态：
 *     草稿（纪要 / 总结 / 发言）：pending 待应用 → applied / discarded / replaced；
 *     动作：proposed 待确认 → running → done / cancelled（出错留在 proposed，带 error 可以再点）；
 *     方案：applied 已填进清单（可撤销）→ undone。
 */
export type AssistMsgStatus = 'pending' | 'applied' | 'discarded' | 'replaced' | 'proposed' | 'running' | 'done' | 'cancelled' | 'undone';
export interface AssistMsg {
  id: number;
  role: 'user' | 'ai' | 'note';
  text?: string;
  reply?: MmAssistChatReply;
  errorText?: string;
  status?: AssistMsgStatus;
  /** 动作执行后的结果一句话 / 执行出错 */
  result?: string;
  actionError?: string;
  /** 催办：可以改的那句话 */
  note?: string;
  /** 发言修改：不要的段 */
  off?: string[];
  /** 这句话是对着哪个对象说的（会议 / 项目 / 任务）：带给后台的对话记录只取同一个对象的，别把 A 会议的问答带到 B 会议 */
  ctx?: string;
  /** 2.13.0 办事卡：卡片上能改的表单（建任务 / 会议 / 项目、指派、进度…） */
  form?: AssistForm;
  /** 执行完能点开的对象（新建的任务 / 会议 / 项目，办的那个任务…） */
  link?: MmLink;
  /** 点了但没办成（结项检查没过）：不显示成绿色的「已执行」，下面列出没完成的事项 */
  notDone?: string[];
  /** 2.16.0 一张卡几步（改几处发言人…）：已经做完几步（出错停下后再点，从没做的那步接着做） */
  stepsDone?: number;
  /** 2.16.0 试听：载入的片段（data URL） */
  audio?: string;
  /** 2.16.0 这句话带的附件（本机文件） */
  files?: AssistFile[];
}

/** 带给后台的对话记录：用户原话 + 助手回复的要点（最近 8 条） */
export function historyOf(msgs: readonly AssistMsg[], max = 8): Array<{ role: 'user' | 'assistant'; text: string }> {
  const out: Array<{ role: 'user' | 'assistant'; text: string }> = [];
  for (const m of msgs) {
    if (m.role === 'user' && m.text) out.push({ role: 'user', text: m.text });
    else if (m.role === 'ai') {
      const t = m.errorText ? '' : replyText(m);
      if (t) out.push({ role: 'assistant', text: t });
    }
  }
  return out.slice(-max);
}

/** 一条回复的要点（给模型看上文用；也是测试里核对的文字） */
export function replyText(m: AssistMsg, transcriptLimit = 600): string {
  const r = m.reply;
  if (!r) return '';
  const undone = m.status === 'undone' ? i18nT('（这次修改后来被撤销了）') : m.status === 'discarded' ? i18nT('（这次修改没有应用）') : '';
  switch (r.kind) {
    case 'text': return r.text;
    case 'meeting_answer': return r.answer.answer;
    case 'overall_answer': return r.answer.answer;
    case 'minutes': return [r.revision.reply, undone].filter(Boolean).join('\n');
    case 'summary': return [r.revision.reply, ...(r.revision.changes ?? []).map((c) => c.heading), undone].filter(Boolean).join('\n');
    case 'transcript': return [r.reply, ...r.edits.map((e) => `${e.speakerName}: ${e.after}`), undone].filter(Boolean).join('\n').slice(0, transcriptLimit);
    case 'plan': return [r.revision.reply, ...r.revision.changes, ...r.revision.skipped, r.revision.ask || '', undone].filter(Boolean).join('\n');
    case 'action': return actionTitle(r.action) + (m.status === 'done' ? i18nT('（已执行）') : m.status === 'cancelled' ? i18nT('（取消了）') : '');
  }
  return '';
}

export function actionTitle(a: MmAssistAction): string {
  switch (a.type) {
    case 'nudge': return i18nT('催办「{title}」', { title: a.title });
    case 'dispatch_plan': return i18nT('确认「{title}」的执行方案并下发', { title: a.meetingTitle });
    case 'link_meeting_projects': return i18nT('修改会议「{title}」关联的项目', { title: a.meetingTitle });
    case 'link_task': return i18nT('修改任务「{title}」的关联', { title: a.taskTitle });
    case 'confirm_speech': return i18nT('确认你在「{title}」的发言', { title: a.meetingTitle });
    case 'approve_minutes': return i18nT('终审「{title}」的纪要', { title: a.meetingTitle });
    case 'review_progress': return i18nT('审核「{title}」的进展', { title: a.taskTitle });
    case 'handle_objection': return a.decision === 'cancel' ? i18nT('删除任务「{title}」', { title: a.taskTitle })
      : a.stage === 'review' ? i18nT('复核「{title}」的异议', { title: a.taskTitle })
        : a.stage === 'dept_reply' ? i18nT('回应「{title}」异议的驳回', { title: a.taskTitle })
          : i18nT('裁决「{title}」的异议', { title: a.taskTitle });
    case 'create_task': return i18nT('新建任务');
    case 'create_meeting': return i18nT('新建会议');
    case 'create_project': return i18nT('新建项目');
    case 'assign_task': return i18nT('指派任务「{title}」', { title: a.taskTitle });
    case 'accept_task': return i18nT('接收任务「{title}」', { title: a.taskTitle });
    case 'update_progress': return i18nT('更新「{title}」的进度', { title: a.taskTitle });
    case 'set_task_start': return i18nT('修改「{title}」的开始日期', { title: a.taskTitle });
    case 'request_change': return a.kind === 'objection' ? i18nT('对「{title}」提出异议', { title: a.taskTitle }) : i18nT('申请变更「{title}」', { title: a.taskTitle });
    case 'delete_meeting': return i18nT('删除会议「{title}」', { title: a.meetingTitle });
    case 'retry_meeting': return i18nT('重新处理会议「{title}」', { title: a.meetingTitle });
    case 'edit_project_members': return i18nT('修改项目「{name}」的成员', { name: a.projectName });
    case 'close_project': return i18nT('项目「{name}」发起结项', { name: a.projectName });
    case 'generate_report': return i18nT('生成项目「{name}」的进度汇总报告', { name: a.projectName });
    case 'page_action': return a.personNames.length
      ? i18nT('{label}：{names}', { label: a.label, names: a.personNames.join(i18nT('、')) })
      : i18nT('点页面上的「{label}」', { label: a.label });
    case 'change_speaker': return i18nT('改「{title}」的发言人', { title: a.meetingTitle });
    case 'play_speaker_clip': return i18nT('试听「{name}」的发言片段', { name: a.speakerName });
    case 'mark_speaker': return a.kind === 'ignored'
      ? i18nT('把{names}标为无效 / 杂音', { names: a.speakers.map((x) => `「${x.speakerName}」`).join(i18nT('、')) })
      : i18nT('把{names}标为外部人员', { names: a.speakers.map((x) => `「${x.speakerName}」`).join(i18nT('、')) });
    case 'dispute_segment': return i18nT('标记「这段不是我」');
    case 'keep_disputed': return i18nT('「这段不是我」维持原样');
    case 'proxy_confirm': return a.mode === 'skip' ? i18nT('跳过 {name} 的确认', { name: a.personName }) : i18nT('代 {name} 确认发言', { name: a.personName });
    case 'return_speech': return i18nT('退回 {name} 的发言重新确认', { name: a.personName });
    case 'reorganize_minutes': return i18nT('AI 重新整理「{title}」的纪要', { title: a.meetingTitle });
    case 'cancel_processing': return i18nT('取消「{title}」的处理', { title: a.meetingTitle });
    case 'approve_summary': return i18nT('项目「{name}」结项审核通过并归档', { name: a.projectName });
    case 'regenerate_summary': return i18nT('重新生成项目「{name}」的总结报告', { name: a.projectName });
  }
  return '';
}

/** 两段文字的差异：相同的开头、被换掉的部分、换成的部分、相同的结尾（按字比，够用来标出改了哪儿） */
export function textDiff(before: string, after: string): { pre: string; del: string; ins: string; post: string } {
  const a = [...before];
  const b = [...after];
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return { pre: a.slice(0, i).join(''), del: a.slice(i, a.length - j).join(''), ins: b.slice(i, b.length - j).join(''), post: a.slice(a.length - j).join('') };
}

/** 差异两边各留多少字的上下文（长段只看改动附近） */
export function clipDiff(d: ReturnType<typeof textDiff>, ctx = 24): { pre: string; del: string; ins: string; post: string } {
  const pre = [...d.pre];
  const post = [...d.post];
  return {
    pre: pre.length > ctx ? `…${pre.slice(-ctx).join('')}` : d.pre,
    del: d.del,
    ins: d.ins,
    post: post.length > ctx ? `${post.slice(0, ctx).join('')}…` : d.post,
  };
}

/**
 * 改纪要的回复叠到还没应用的草稿上：这次没动的部分沿用草稿（后台是在草稿上改的）；不是在改纪要（unsupported）就只回一句。
 */
export function mergeMinutes(res: MmAssistMinutesRevision, draft: MinutesPreview | null): MmAssistMinutesRevision {
  const keep = !res?.unsupported;
  return {
    reply: String(res?.reply || ''),
    ...(Array.isArray(res?.summaryLines) ? { summaryLines: res.summaryLines.map(String) } : (keep && draft?.summaryLines ? { summaryLines: draft.summaryLines } : {})),
    ...(Array.isArray(res?.topics) ? { topics: res.topics } : (keep && draft?.topics ? { topics: draft.topics } : {})),
    ...(res?.unsupported ? { unsupported: true } : {}),
  };
}
export function minutesChanged(r: MmAssistMinutesRevision): boolean {
  return !r.unsupported && !!(r.summaryLines || r.topics);
}

/** 改总结的回复：只认非空的整份正文 */
export function normalizeSummary(res: MmAssistSummaryRevision): MmAssistSummaryRevision {
  const markdown = typeof res?.markdown === 'string' && res.markdown.trim() && !res.unsupported ? res.markdown : undefined;
  return {
    reply: String(res?.reply || ''),
    ...(markdown ? { markdown } : {}),
    ...(markdown && Array.isArray(res?.changes) ? { changes: res.changes } : {}),
    ...(typeof res?.dropped === 'number' && res.dropped > 0 ? { dropped: res.dropped } : {}),
    ...(Array.isArray(res?.skipped) && res.skipped.length ? { skipped: res.skipped.map(String) } : {}),
    ...(res?.unsupported ? { unsupported: true } : {}),
  };
}

/** 摘要 / 议题的比较键（判断已保存的纪要变没变） */
export function minutesKey(lines: readonly string[], topics: ReadonlyArray<{ title: string; segmentIds: readonly string[] }>): string {
  return JSON.stringify([lines, topics.map((t) => [t.title, t.segmentIds])]);
}
