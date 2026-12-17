/**
 * 统一会议助手（2.5.0 assist.chat）：纯函数 + 模型调用，不碰存储、不改数据。
 *
 *   - routeAssist：这一句交给哪个本事。只在后台算好的「当前能用的本事」里挑；模型不可用 / 挑了不存在的 → 关键词兜底。
 *   - reviseTranscript：终审之前改发言原文。「把 X 改成 Y」且 X 能在可改的段里逐字找到 → 代码直接替换（不经模型）；
 *     其它说法交给模型，只认给过的段、改后不为空、和原文不同。
 *   - overallFacts / answerOverall：不针对一场会议的问题，按这个人能看到的会议 / 任务 / 项目回答，数字只能是材料里有的。
 * 提示词在 prompts.ts（assistRoutePrompt / transcriptRevisePrompt / overallAskPrompt，E2E 假模型照那里写）。
 *
 * 这里的中文正则（「改成」「催」「下发」…）是拿去和用户原话比对的模式，不是界面文案。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmAssistOverallAnswer, MmAssistTool } from '../../../../shared/meetingMgmt/types';
import { allowedNumbers, fmtClock, guardNumbers, numberAllowed, numberTokens, parseLlmJson, truncate } from './util';
import { assistRoutePrompt, overallAskPrompt, transcriptRevisePrompt } from './prompts';
import { CREATE_LEAD, READ_LEAD, heuristicActionTool, isQuestion, isWriteRequest, mentionsAction, saysCancelTask, unsupportedReason } from './assistActions';
import type { AssistSeg } from './assist';
import { pageOpSaid } from './assistFlow';
import type { MmLlm } from './types';

const ROUTE_TIMEOUT_MS = 30_000;
const LONG_TIMEOUT_MS = 90_000;
/** 一次最多改多少段发言 */
export const TRANSCRIPT_MAX_EDITS = 40;
/** 给模型看的可改发言最多多少字 */
const TRANSCRIPT_CAP = 14_000;
const SEG_MAX = 10_000;

async function askJson(llm: MmLlm, prompt: string, timeoutMs: number): Promise<Record<string, any> | null> {
  let raw: string | null = null;
  try { raw = await llm(prompt, { json: true, timeoutMs }); } catch { return null; }
  const j = parseLlmJson<any>(raw);
  return j && typeof j === 'object' && !Array.isArray(j) ? j : null;
}

function textOf(v: unknown, max: number, keepLines = false): string {
  if (typeof v !== 'string') return '';
  const s = keepLines ? v.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : v.replace(/\s+/g, ' ').trim();
  return s.slice(0, max);
}

const uniq = <T>(xs: T[]): T[] => [...new Set(xs)];

// ─── 路由 ─────────────────────────────────────────────────────────────────

export interface ToolSpec { name: MmAssistTool; use: string; args?: string }

/** 给路由模型看的本事说明（英文，模型看的） */
export const TOOL_SPECS: Record<MmAssistTool, ToolSpec> = {
  ask_meeting: { name: 'ask_meeting', use: 'answer a question about what was said or decided in the meeting the user is looking at.' },
  ask_overall: { name: 'ask_overall', use: 'answer a question about the user\'s meetings, tasks and projects in general (progress, who does what, what is overdue, what to do next).' },
  revise_minutes: { name: 'revise_minutes', use: 'change the summary or the topic grouping of the meeting minutes the user is looking at.' },
  revise_transcript: { name: 'revise_transcript', use: 'fix the wording of what people said in the meeting transcript (wrong words, typos, missing words).' },
  revise_plan: { name: 'revise_plan', use: 'change the contents of the task list (任务清单) of the execution plan the user is looking at: add, remove, merge or split tasks; change departments, who a task is sent to (下发给 / 交给 someone, also for all tasks of a department or all tasks at once), start / due dates, deliverables, and the execution suggestion column (执行建议, also called 行动计划 / 行动建议: write, fill in or change it). Any change to what is in the list, for one task or many, is this tool, not assign_task (tasks already sent out) and not dispatch_plan (sends the whole list out).' },
  revise_summary: { name: 'revise_summary', use: 'change the project summary report the user is looking at.' },
  nudge: { name: 'nudge', use: 'remind (chase) people who have not yet done something the user is waiting for (see the follow-up list in the context).', args: '{ "item": <follow-up ref F1, F2 …> }' },
  dispatch_plan: { name: 'dispatch_plan', use: 'confirm the execution plan and send the tasks out to the people now (「确认方案并下发」). Saying who a task should go to (「下发给 / 交给 某人」) is revise_plan, not this.' },
  link_meeting_projects: { name: 'link_meeting_projects', use: 'change which projects the meeting the user is looking at belongs to.', args: '{ "projects": [<project refs P1, P2 … the meeting should belong to after the change; [] = none>] }' },
  confirm_speech: { name: 'confirm_speech', use: 'confirm the user\'s own speech in the meeting the user is looking at (the user says it is correct / confirms it).' },
  approve_minutes: { name: 'approve_minutes', use: 'approve (final review) the minutes of the meeting the user is looking at, which locks and finalizes them.' },
  review_progress: { name: 'review_progress', use: 'approve or reject the progress update waiting for review on the task the user is looking at.', args: '{ "decision": "approve" | "reject", "reason": <why, when rejecting; "" if the user did not say> }' },
  handle_objection: { name: 'handle_objection', use: 'handle the open objection on the task the user is looking at (see the objection in the context).', args: '{ "decision": <one of the decisions listed for the objection in the context>, "note": <the user\'s comment or reason; "" if none> }' },
  link_task: { name: 'link_task', use: 'change which project or meeting the task the user is looking at belongs to.', args: '{ "project": <project ref P1 …, "" = no project, omit = keep>, "meeting": <meeting ref M1 …, "" = no meeting, omit = keep> }' },
  // 2.13.0：建任务 / 会议 / 项目（哪个页签都能用）；按名字办这个人能处理的任务 / 会议 / 项目。参数只要原话里的词，换算和对人由代码做
  create_task: {
    name: 'create_task',
    use: 'create a new task and send it to someone (any page; the user does not need to be looking at anything). Not for questions about how to create tasks, and not for adding an item to an execution plan the user is editing (that is revise_plan).',
    args: '{ "title": <what to do, in the user\'s own words, without the person and the deadline>, "assignee": <who should do it, the name(s) exactly as the user said them; "" if not said>, "due": <the deadline words exactly as said, e.g. "by Friday"; "" if no deadline was said - a date that is part of the work itself ("today\'s minutes") or when the work starts is not a deadline>, "start": <the start-date words as said, e.g. "from next Monday"; "" if not said>, "dept": <department name as said; "" if not said>, "project": <project name as said; "" if not said>, "standard": <deliverable / acceptance criteria as said; "" if not said> }',
  },
  create_meeting: { name: 'create_meeting', use: 'create (schedule) a new meeting.' },
  create_project: {
    name: 'create_project',
    use: 'create a new project.',
    args: '{ "name": <project name as said>, "owner": <owner name as said; "" = the user>, "members": [<member names as said>], "desc": <description as said; ""> }',
  },
  assign_task: { name: 'assign_task', use: 'hand an existing task over to another person (reassign it).', args: '{ "task": <task ref TK1 …>, "to": <the person\'s name exactly as the user said it>, "note": <a note for the person, as said; ""> }' },
  accept_task: { name: 'accept_task', use: 'accept a task that was sent to the user.', args: '{ "task": <task ref TK1 …> }' },
  update_progress: { name: 'update_progress', use: 'report progress on, or mark complete, a task the user is doing.', args: '{ "task": <task ref TK1 …> }' },
  set_task_start: { name: 'set_task_start', use: 'change the start date of a task the user owns.', args: '{ "task": <task ref TK1 …>, "start": <the date words as said; "" = clear it> }' },
  request_change: {
    name: 'request_change',
    use: 'as the person doing a task, ask its owner to change the due date or the content (raise an objection / change request; the owner decides).',
    args: '{ "task": <task ref TK1 …>, "due": <the new due-date words as said; "">, "reason": <why, in the user\'s words; ""> }',
  },
  delete_meeting: { name: 'delete_meeting', use: 'delete a meeting together with its files, minutes and tasks.', args: '{ "meeting": <meeting ref MG1 …> }' },
  retry_meeting: { name: 'retry_meeting', use: 'process again a meeting whose processing failed.', args: '{ "meeting": <meeting ref MG1 …> }' },
  edit_project_members: { name: 'edit_project_members', use: 'add or remove members of a project the user owns.', args: '{ "project": <project ref PJ1 …>, "add": [<names as said>], "remove": [<names as said>] }' },
  close_project: { name: 'close_project', use: 'start closing (wrapping up) a project the user owns.', args: '{ "project": <project ref PJ1 …> }' },
  generate_report: { name: 'generate_report', use: 'generate the progress summary report of a project.', args: '{ "project": <project ref PJ1 …> }' },
  // 2.14.0：点页面上现在有的按钮（和人点一样）
  page_action: {
    name: 'page_action',
    use: 'press one of the buttons on the page the user is looking at (listed under "Buttons on the page" in the context), exactly as if the user clicked it. Use it whenever the user asks to do what one of those buttons does, even in very few words (e.g. just the button name).',
    args: '{ "button": <button ref B1 …>, "people": [<the names exactly as the user said them; only for a button that needs people; [] if none were said>] }',
  },
  // 2.16.0：发言人和流程里的几个按钮（只对正在看的会议 / 项目）。说的是谁、哪几段由代码按原话拆，模型只挑本事
  change_speaker: { name: 'change_speaker', use: 'change WHO said something in the meeting being looked at: identify a detected speaker (说话人1 / S2 is someone), move one or more passages to another person, or move a speaker\'s / everyone\'s passages to someone (「全部的发言人都改成刘延泽」). Not for fixing the wording (that is revise_transcript).' },
  play_speaker_clip: { name: 'play_speaker_clip', use: 'play a sample audio clip of one speaker of the meeting (试听).' },
  mark_speaker: { name: 'mark_speaker', use: 'mark a whole speaker of the meeting as an outside person (客户 / 嘉宾, with a name to show) or as noise / invalid (杂音 / 无效).' },
  dispute_segment: { name: 'dispute_segment', use: 'as a speaker, say that a passage put under the user\'s name was not said by the user (「这段不是我」), which sends it back to the host.' },
  keep_disputed: { name: 'keep_disputed', use: 'as the host, keep a passage someone said "not me" about under that person (「维持原样」 / it really was them).' },
  proxy_confirm: { name: 'proxy_confirm', use: 'as the host, confirm (or skip) the speech on behalf of a speaker who has left the company.' },
  return_speech: { name: 'return_speech', use: 'during the final review, send one speaker\'s speech back to that speaker to check and confirm again (退回).' },
  reorganize_minutes: { name: 'reorganize_minutes', use: 'let AI reorganize the minutes (topics, decisions, summary) from the current speakers and wording (重新整理纪要).' },
  cancel_processing: { name: 'cancel_processing', use: 'cancel the processing (transcription) of the meeting that is running now.' },
  approve_summary: { name: 'approve_summary', use: 'approve the project summary report and archive the project being looked at.' },
  regenerate_summary: { name: 'regenerate_summary', use: 'generate the project summary report again from the current project data.' },
};

/** 不看「正在看什么」也能用的本事（建东西、按名字办事）：路由时不算进「这一页能用的」 */
export const ANYWHERE_TOOLS: ReadonlySet<MmAssistTool> = new Set<MmAssistTool>([
  'create_task', 'create_meeting', 'create_project', 'assign_task', 'accept_task', 'update_progress', 'set_task_start', 'request_change',
  'delete_meeting', 'retry_meeting', 'edit_project_members', 'close_project', 'generate_report',
]);
const ASK_TOOLS: ReadonlySet<MmAssistTool> = new Set<MmAssistTool>(['ask_meeting', 'ask_overall']);

const Q_START = /^(谁|什么|哪|几|多少|怎么|为什么|为啥|是否|有没有|有哪些|是不是|能不能|会不会|请问|what|who|which|when|where|why|how|is |are |do |does |did |can |could |should |will )/i;
const Q_END = /[?？]\s*$|(吗|呢|没有|么)[。.]?\s*$/;
export function looksLikeQuestion(text: string): boolean {
  const t = String(text || '').trim();
  return Q_START.test(t) || Q_END.test(t);
}

const EDIT_VERB = /(改|换成|替换|合并|拆成|拆分|删|去掉|加上|加一|补上|补充|调整|重写|缩短|精简|写短|写长|移到|挪到|\bchange\b|\breplace\b|\bmerge\b|\bsplit\b|\bremove\b|\bdelete\b|\badd\b|\brewrite\b|\bshorten\b|\bmove\b|\brename\b)/i;

/** 执行方案里的某一项（「第二项」「新增一项」「加一项」）：方案页上这类话是改方案，不是按名字办已有的任务 */
// i18n-ignore：和用户原话比对
const PLAN_ITEM = /(第\s*[\d一二三四五六七八九十两]+\s*(项|条)|(新增|添加|增加|再加|加|补|添)\s*(一|1)\s*(项|条)|(方案|清单|计划)里)/;

/**
 * 2.14.0 改任务清单里的内容（用户截图：「销售部的任务都下发给张晶晶」「再增加一列行动建议」被回「这个我做不了」——
 * 模型没把这两句当改方案；关键词兜底还把「下发给某人」当成确认整份方案下发、把「交给某人」当成改派已经下发的任务）。
 * 认法：说到清单里的一样东西（下发给谁 / 开始完成时间 / 交付标准 / 执行事项 / 责任部门），又说了是哪些任务（某部门的、所有、都、每项、第几项、清单里）；
 * 说到「执行建议（2.14.0 叫行动计划）/ 行动建议」或「一列」本身就是清单里的东西。只在方案能改（有 revise_plan）时用；问句、「确认方案并下发」不算。
 */
// i18n-ignore：和用户原话比对
const PLAN_FIELD = /((?<!一)下发给|交给|派给|分给|转给|改派给?|指派给|由\s*[^，,。；;\s]{1,10}?\s*来?\s*负责(?!人)|完成时间|截止|开始(日期|时间)|交付标准|执行事项|责任部门|推迟|延后|提前|往后(推|挪)|拆(成|细|分)|合并|\bassign(ee)?\b|\bdue\b|\bdeadline\b|\bpostpone\b)/i;
// i18n-ignore：说的是哪些任务
const PLAN_SCOPE = /(任务|事项|清单|方案|这几项|这些|所有|全部|都|每\s*一?\s*(项|条)|各项|第\s*[\d一二三四五六七八九十两]+\s*(项|条)|\b(all|every|each)\b|\btasks?\b|\bitems?\b)/i;
// i18n-ignore：清单里的一列（「执行建议」「行动计划」「行动建议」「再加一列…」）
const PLAN_COLUMN = /(执行\s*建议|行动\s*(计划|建议|方案|步骤)|[一新]\s*列|这一列|那一列|最后一列|\baction (plan|steps)\b|\bcolumn\b)/i;
// i18n-ignore：「确认方案并下发」「下发吧」「把方案下发出去」——整份方案发出去；「下发给某人」不是
const DISPATCH_ALL = /(确认\s*(方案|并下发|下发)|^(请|那就|就|直接)?\s*(把)?\s*(方案|清单|任务)?\s*(都|全部)?\s*(下发|派发)\s*(吧|出去|下去|了吧)?\s*[。.!！]?$)/;
// i18n-ignore：「确认方案并下发给各部门」「…下发给大家」：下发给的是所有人，还是整份方案发出去
const DISPATCH_TO_ALL = /(下发给|交给|派给|分给|发给)\s*(各|大家|所有人|全体|相关|对应|每个|每位)/;
/** 「确认方案并下发给各部门」「确认方案，下发给大家」：确认整份方案下发（不是改「下发给」那一列） */
export function saysDispatchToAll(text: string): boolean {
  const t = String(text || '').trim();
  return !!t && !looksLikeQuestion(t) && !isQuestion(t) && DISPATCH_ALL.test(t) && DISPATCH_TO_ALL.test(t);
}
export function saysPlanEdit(text: string): boolean {
  const t = String(text || '').trim();
  if (!t || looksLikeQuestion(t) || isQuestion(t)) return false;
  // 「解释一下第2项的执行建议」「列出所有任务的截止时间」：是要看，不是改
  if (READ_LEAD.test(t)) return false;
  // 明说「新建 / 创建…」的是建一个单独的任务（「新建任务：把纪要改一下发给大家」），不是改清单
  if (CREATE_LEAD.test(t)) return false;
  if (DISPATCH_ALL.test(t) && (!/(下发给|交给|派给|分给)/.test(t) || DISPATCH_TO_ALL.test(t))) return false;
  // 「指定刘延泽为任务负责人」是方案负责人（页面按钮），「催一下」是催办
  if (/负责人/.test(t) && !/(下发给|交给|派给|分给)/.test(t)) return false;
  if (/(催|提醒一下|\bnudge\b|\bchase\b)/i.test(t)) return false;
  return PLAN_COLUMN.test(t) || (PLAN_FIELD.test(t) && PLAN_SCOPE.test(t));
}

/**
 * 改的是内容（清单里的某一项、明说改发言 / 纪要 / 方案 / 报告）：话里带着流程里的词（「第3项改为上传测试报告」
 * 「把发言里的『终审』改成『中审』」「新增一项：重新处理样品数据」）也不是流程里的那一步。只算现在能改的
 */
export function saysContentEdit(text: string, tools: readonly MmAssistTool[]): boolean {
  const t = String(text || '').trim();
  const has = (x: MmAssistTool): boolean => tools.includes(x);
  if (has('revise_plan') && (PLAN_ITEM.test(t) || saysPlanEdit(t))) return true;
  return !!explicitEditor(t, has);
}

/** 明确说了改哪样东西（发言 / 纪要 / 方案 / 报告）的修改：在「按名字办事」之前认（「纪要里把延期改成推迟」是改纪要，不是申请延期） */
function explicitEditor(t: string, has: (x: MmAssistTool) => boolean): MmAssistTool | null {
  if (!EDIT_VERB.test(t)) return null;
  if (has('revise_transcript') && /(发言|原话|原文|转写|识别|错字|听错|\btranscript\b|\bwording\b|\btypo)/i.test(t)) return 'revise_transcript';
  if (has('revise_minutes') && /(摘要|议题|纪要|\bsummary\b|\btopics?\b|\bminutes\b)/i.test(t)) return 'revise_minutes';
  if (has('revise_plan') && /(任务|方案|部门|截止|完成时间|交付|下发给|\btasks?\b|\bplan\b|\bdue\b)/i.test(t)) return 'revise_plan';
  if (has('revise_summary') && /(报告|总结|章节|\breport\b|\bsection\b)/i.test(t)) return 'revise_summary';
  return null;
}

/**
 * 关键词兜底（模型不可用、或挑了不能用的本事时）：只在 available 里挑，挑不出返回 null。
 * 顺序：动作（催办 / 下发 / 分析建议）→ 明确对象的修改（发言 / 摘要议题 / 方案 / 报告）→ 只有一个能改的就是它 → 问答。
 * 2.13.0：只有毫不含糊的祈使句（isWriteRequest）才看建任务 / 按名字办事的关键词；其余的话和原来（2.12）分得一模一样。
 */
export function heuristicTool(message: string, available: readonly MmAssistTool[]): MmAssistTool | null {
  const t = String(message || '').trim();
  const has = (x: MmAssistTool): boolean => available.includes(x);
  const question = looksLikeQuestion(t);
  const request = isWriteRequest(t);
  if (!question) {
    if (has('nudge') && /(催|提醒一下|\bnudge\b|\bchase\b|\bremind\b)/i.test(t)) return 'nudge';
    // 2.14.0：改任务清单里的内容（「销售部的任务都下发给张晶晶」不是确认下发，也不是改派已经下发的任务）
    if (has('revise_plan') && saysPlanEdit(t)) return 'revise_plan';
    if (has('dispatch_plan') && /(下发|派发|确认方案|\bdispatch\b|send (the )?tasks)/i.test(t)) return 'dispatch_plan';
    if (has('confirm_speech') && /(确认|没问题|无误|\bconfirm)/i.test(t) && /(发言|我说的|我的话|\bspeech|\bwhat i said)/i.test(t)) return 'confirm_speech';
    if (has('approve_minutes') && /(终审|定稿|审核通过|审批通过|通过纪要|纪要.*通过|\bapprove|\bfinali[sz]e)/i.test(t)) return 'approve_minutes';
    if (has('handle_objection') && (/(异议|采纳|驳回|接受驳回|提交裁决|裁决|维持原|按异议|\bobjection|\badopt|\barbitrat|\bescalate)/i.test(t) || (request && saysCancelTask(t)))) return 'handle_objection';
    if (has('review_progress') && /(通过|批准|同意|驳回|退回|不通过|\bapprove|\breject)/i.test(t)) return 'review_progress';
    if (has('link_meeting_projects') && /(关联|挂到|挂在|归到|\blink\b)/.test(t) && /项目|\bproject/i.test(t)) return 'link_meeting_projects';
    if (has('link_task') && /(关联|挂到|挂在|归到|\blink\b)/i.test(t)) return 'link_task';
    // 2.13.0：要办事的祈使句 —— 方案里的某一项、明确说了改哪样东西的修改先认，再看建任务 / 会议 / 项目、按名字办事
    if (request) {
      if (has('revise_plan') && PLAN_ITEM.test(t)) return 'revise_plan';
      const act = heuristicActionTool(t, available);
      if (act?.startsWith('create_') && CREATE_LEAD.test(t)) return act;
      const ed = explicitEditor(t, has);
      if (ed) return ed;
      if (act) return act;
    }
    if (EDIT_VERB.test(t)) {
      const ed = explicitEditor(t, has);
      if (ed) return ed;
      const editors = (['revise_transcript', 'revise_minutes', 'revise_plan', 'revise_summary'] as const).filter(has);
      if (editors.length === 1) return editors[0]!;
      if (has('revise_transcript') && literalReplacePair(t)) return 'revise_transcript';
    }
  }
  // 2.13.0：明明是要办事、但没有能办这件事的本事 → 不交给问答（原来交给「问全部」，模型照着事实写一句「我无法创建任务」）
  if (request) return null;
  // 问会议还是问全部：说到任务进度、逾期、我的待办、项目、部门，且没指明这场会议 → 问全部（审查发现：会议页上问「哪些任务逾期了」只按这场会的原话答）
  if (has('ask_overall') && OVERALL_WORDS.test(t) && !THIS_MEETING_WORDS.test(t)) return 'ask_overall';
  if (has('ask_meeting')) return 'ask_meeting';
  if (has('ask_overall')) return 'ask_overall';
  return null;
}
const OVERALL_WORDS = /(逾期|超期|延期|待办|待处理|待跟进|我的任务|我这周|本周|这周|下周|今天|明天|哪些任务|任务进度|进度怎么样|项目进度|哪个项目|各部门|哪个部门|看板|所有会议|全部|\boverdue\b|\bmy tasks\b|\bthis week\b|\bwhich project\b|\bdepartments?\b)/i;
const THIS_MEETING_WORDS = /(会上|这场|本场|这次会|本次会|会议上|纪要|发言|谁说|说了什么|决定|决议|定了|\bin the meeting\b|\bthis meeting\b|\bdecided\b)/i;

/**
 * 这一句交给哪个本事。tools 只有一个问答类时不问模型（省一次调用）。
 * 返回 tool='none'：要办的事哪个本事都办不了（只对毫不含糊的祈使句）。viaModel=false：用的是关键词兜底。
 * 2.13.0 原则：问题永远交给问答 —— 不变成确认卡，也不回「做不了」；拿不准是问还是要办，按问题答。
 */
export async function routeAssist(i: {
  message: string; history: string; context: string; tools: MmAssistTool[]; llm: MmLlm;
  /** 2.14.0：页面上的按钮（ref = 给模型看的编号 B1 …）；话里说了哪个按钮就点哪个，不问模型 */
  pageOps?: Array<{ ref: string; label: string; button?: string; say?: string[] }>;
  /** 2.16.0：通讯录里在职同事的名字（认「改成 / 是」后面是不是一个人） */
  people?: string[];
}): Promise<{ tool: MmAssistTool | 'none'; args: Record<string, unknown>; viaModel: boolean }> {
  const tools = uniq(i.tools);
  const msg = String(i.message || '');
  const request = isWriteRequest(msg);
  /**
   * 话里说的是页面上的哪个按钮（「生成任务」「指定刘延泽为任务负责人」）：问句不算（「怎么生成任务？」照常答），
   * 方案页上说「第二项…」是改方案，不是点按钮
   */
  const button = (): { tool: MmAssistTool | 'none'; args: Record<string, unknown>; viaModel: boolean } | null => {
    if (!tools.includes('page_action') || !i.pageOps?.length || looksLikeQuestion(msg) || isQuestion(msg)) return null;
    if (tools.includes('revise_plan') && (PLAN_ITEM.test(msg) || saysPlanEdit(msg))) return null;
    const hit = pageOpSaid(msg, i.pageOps);
    return hit ? { tool: 'page_action', args: { button: hit.ref }, viaModel: false } : null;
  };
  const fallback = (): { tool: MmAssistTool | 'none'; args: Record<string, unknown>; viaModel: boolean } =>
    button() ?? ({ tool: heuristicTool(msg, tools) ?? 'none', args: {}, viaModel: false });
  /** 交给问答（问会议还是问全部按关键词分） */
  const ask = (): { tool: MmAssistTool | 'none'; args: Record<string, unknown>; viaModel: boolean } =>
    ({ tool: heuristicTool(msg, tools.filter((x) => ASK_TOOLS.has(x))) ?? tools.find((x) => ASK_TOOLS.has(x)) ?? 'none', args: {}, viaModel: false });
  if (!tools.length) return { tool: 'none', args: {}, viaModel: false };
  // 2.16.0：发言人 / 流程里的几个按钮（「全部的发言人都改成刘延泽」「说话人1是罗军」「取消处理」…）：说法明确就不问模型
  const direct = pageToolSaid(msg, tools, i.people ?? []);
  if (direct) return { tool: direct, args: {}, viaModel: false };
  // 2.14.0：方案能改时，说的是任务清单里的内容（下发给谁、时间、交付标准、执行建议、加一列…）→ 改方案，不问模型（和人在清单里改一样，不因模型挑错回「做不了」）
  if (tools.includes('revise_plan') && saysPlanEdit(msg)) return { tool: 'revise_plan', args: {}, viaModel: false };
  // 「确认方案并下发给各部门」：整份方案下发，不问模型（模型会因为「下发给…」挑成改方案）
  if (tools.includes('dispatch_plan') && saysDispatchToAll(msg)) return { tool: 'dispatch_plan', args: {}, viaModel: false };
  // 话里就是页面上某个按钮的说法：直接点（和人点一样，不必等模型；用户截图「生成任务」被当成问会议原话）
  const pressed = button();
  if (pressed) return pressed;
  // 只有一样能用时不问模型；能问这场会议也能问全部时交给模型分（一句话说不清是问哪个；模型不可用时关键词兜底也会分）
  // 2.13.0：要办事、但兜底挑不出能办的 → none（原来一律落到唯一的问答，模型写一句「我做不到」）
  if (tools.length === 1) {
    return { tool: heuristicTool(msg, tools) ?? (request ? 'none' : tools[0]!), args: {}, viaModel: false };
  }
  // 2.13.0：这一页只能问一种（建东西 / 按名字办事的本事到处都在，不算），话是在提问、也没提任何动作 → 不问模型，直接问
  const here = tools.filter((x) => !ANYWHERE_TOOLS.has(x));
  if (here.length === 1 && ASK_TOOLS.has(here[0]!) && isQuestion(msg) && !mentionsAction(msg)) {
    return { tool: here[0]!, args: {}, viaModel: false };
  }
  const j = await askJson(i.llm, assistRoutePrompt({
    tools: tools.map((x) => TOOL_SPECS[x]), context: i.context, history: i.history, message: msg.slice(0, 500),
  }), ROUTE_TIMEOUT_MS);
  if (!j) return fallback();
  const tool = String(j.tool ?? '').trim();
  const args = j.args && typeof j.args === 'object' && !Array.isArray(j.args) ? j.args as Record<string, unknown> : {};
  if (tool === 'none') return request ? { tool: 'none', args: {}, viaModel: true } : ask();
  if (!(tools as string[]).includes(tool)) return fallback();
  const picked = tool as MmAssistTool;
  if (ASK_TOOLS.has(picked)) {
    // 模型挑了问答：只有毫不含糊的祈使句才改 —— 建任务 / 会议 / 项目改成建东西（「我无法创建任务」就是这么来的），
    // 系统里本来就没有的操作（改看板数字…）改成 none（说为什么）；其余照模型的问
    if (request) {
      if (tools.includes('revise_plan') && PLAN_ITEM.test(msg)) return { tool: 'revise_plan', args: {}, viaModel: false };
      const pb = button();
      if (pb) return pb;
      const act = heuristicActionTool(msg, tools);
      if (act?.startsWith('create_')) return { tool: act, args: {}, viaModel: false };
      if (!act && unsupportedReason(msg)) return { tool: 'none', args: {}, viaModel: false };
    }
    return { tool: picked, args, viaModel: true };
  }
  // 模型挑了建东西 / 按名字办事，话却是在问（「最近删除了哪些会议」「可以新建会议吗？」）→ 交给问答，不出卡
  if (ANYWHERE_TOOLS.has(picked) && !request && isQuestion(msg)) return ask();
  // 方案页上说「第二项…」「新增一项…」：是改方案，不是建任务 / 指派已有的任务
  if (ANYWHERE_TOOLS.has(picked) && tools.includes('revise_plan') && PLAN_ITEM.test(msg)) return { tool: 'revise_plan', args: {}, viaModel: false };
  // 明说了改纪要 / 发言 / 报告（「纪要里把延期改成推迟」），模型却挑了按名字办事（申请延期…）：改那样东西
  if (ANYWHERE_TOOLS.has(picked) && !picked.startsWith('create_') && request) {
    const ed = explicitEditor(msg, (x) => tools.includes(x));
    if (ed && ed !== 'revise_plan') return { tool: ed, args: {}, viaModel: false };
  }
  return { tool: picked, args, viaModel: true };
}

// ─── 发言人和流程里的几个按钮（2.16.0）────────────────────────────────────
//
// 用户 2026-12-17：「全部的发言人都改成刘延泽」回「这个我做不了」。助手只出确认卡，点了走页面上同一个动作；
// 这里只认说法、拆出说的是哪位发言人 / 哪几段 / 改成谁的原话，对人由服务层按通讯录做（对不上、重名就问，不猜）。

// i18n-ignore：和用户原话比对的说法
const STRONG_SPEAKER = /(发言人|说话人|讲话人|指认|\bspeakers?\b|(?<![A-Za-z0-9])S\d+(?!\d))/i;
const SEG_REF = /(发言|这段|那段|这句|那句|这一段|那一段|这几段|段话|说的|讲的|第\s*[\d一二三四五六七八九十]+\s*段|\d{1,2}\s*[:：]\s*\d{2}|[「『“"])/;
const CHANGE_VERB = /(改成|改为|换成|改给|改到|归到|归给|算到|算在|算成|认成|指认为|指认给|指认成|应该是|其实是|都是|就是|是|(?<=\d\s*)为)/g;
const CLIP_WORDS = /(试听|播放|放一下|放一段|放给我听|听一下|听听|听一听|\bplay\b|\blisten\b)/i;
export const MARK_KIND = /(外部人员|外部|客户|嘉宾|访客|杂音|噪音|无效|\bexternal\b|\bguest\b|\bnoise\b)/i;
const MARK_VERB = /(标|设为|设成|算作|算成|当作|当成|是|改成|改为|\bmark\b)/i;
export const IGNORED_WORDS = /(杂音|噪音|无效|\bnoise\b)/i;
const NOT_ME = /(不是我|不是本人|并非我|\bnot me\b|\bwasn'?t me\b)/i;
const KEEP_WORDS = /(维持原样|保持原样|维持原判|保持不变|就是本人|确认就是本人|就是(他|她)(本人)?说的|\bkeep (it )?as is\b)/i;
const PROXY_WORDS = /(代(?!表)[^，,。；;]{0,8}确认|(替|帮)(?!我)[^，,。；;]{1,8}确认|跳过(?!这)|\bon behalf\b)/i;
export const SKIP_WORDS = /(跳过|不用等|不等了?|\bskip\b)/i;
const RETURN_WORDS = /(退回|打回|驳回|\bsend (it )?back\b|\breturn\b)/i;
const REORG_WORDS = /(重新整理|再整理一下|重新生成纪要|重新出纪要|重整纪要|\breorgani[sz]e\b)/i;
const CANCEL_PROC = /((取消|停止|停掉|中止|终止|别再|不要再|不用再|\bcancel\b|\bstop\b)\s*[^，,。]{0,6}(转写|处理|识别|转录|\btranscri|\bprocess)|(转写|处理|识别|转录)\s*(先)?\s*(取消|停止|停掉|中止|停了|不要了|别做了))/i;
const SUMMARY_REGEN = /((重新|再)(生成|出|写)[^，,。]{0,4}(总结|报告)|(总结|报告)[^，,。]{0,4}(重新|再)(生成|出|写)|\bregenerate\b)/i;
const SUMMARY_APPROVE = /((审核|审批)?通过[^，,。]{0,4}归档|(总结|报告|结项)[^，,。]{0,6}(审核|审批)?通过|通过[^，,。]{0,4}(总结|报告|结项)|^(请|帮我|直接)?\s*归档|\barchive\b|\bapprove\b)/i;
/** 说法前面紧挨着「别 / 先不 / 不要」：是叫先别做 */
const NEG_LEAD = /(别|不要|不用|先不|暂不|暂时不|\bdon'?t\b)\s*$/i;
const QUOTED = /[「『“"]([^」』”"]{1,80})[」』”"]/g;

function said(rx: RegExp, t: string): boolean {
  const m = new RegExp(rx.source, rx.flags.replace('g', '')).exec(t);
  return !!m && !NEG_LEAD.test(t.slice(Math.max(0, m.index - 6), m.index));
}
/** 引号里的字换成占位（同样长），找「改成 / 是」时不算引号里的 */
function maskQuotes(t: string): string {
  return t.replace(QUOTED, (x) => '＿'.repeat(x.length));
}
const tailStart = (tail: string): string => tail.replace(/^\s*(了|给|为|成)?\s*/, '');

/**
 * 「改成 / 是」后面紧跟着的是不是一个人（names = 通讯录里的名字；「我」也算）。
 * 「把发言里的『终审』改成『中审』」后面是引号里的词 → 不是改发言人（是改文字）。
 */
/** 人名后面只能是这些（「改成刘延泽」「是刘延泽说的」「改给刘延泽吧」）；「赵磊说的就是刘延泽的意思」不算 */
const AFTER_TARGET = /^(\s*$|\s*[，,。；;！!]|\s*(说|讲)|\s*的(发言)?\s*$|\s*名下|\s*(吧|了|啊|呀)\s*$)/;
function targetIsPerson(tail: string, names: readonly string[]): boolean {
  const x = tailStart(tail);
  if (/^我(?!们)/.test(x)) return AFTER_TARGET.test(x.slice(1));
  return names.some((n) => Array.from(n).length >= 2 && x.startsWith(n) && AFTER_TARGET.test(x.slice(n.length)));
}

/** 一句话拆成几处「谁 / 哪几段 → 改成谁」（逗号、分号、句号分开；找不到「改成 / 是」的那句跳过；引号里的「是」不算） */
export function speakerChangeClauses(text: string): Array<{ head: string; tail: string }> {
  const out: Array<{ head: string; tail: string }> = [];
  const src = String(text || '');
  const masked = maskQuotes(src);
  let from = 0;
  for (const part of masked.split(/[，,；;。\n]/)) {
    const at0 = from;
    from += part.length + 1;
    let hit: RegExpMatchArray | null = null;
    for (const m of part.matchAll(CHANGE_VERB)) {
      if (part[m.index! - 1] === '不') continue;
      hit = m;
      break;
    }
    if (!hit) continue;
    const orig = src.slice(at0, at0 + part.length);
    out.push({ head: orig.slice(0, hit.index!), tail: orig.slice(hit.index! + hit[0].length) });
  }
  return out;
}

/** 说的是改发言人：有「改成 / 是」，后面是一个人；或者明说了发言人 / 说话人 / 编号 */
export function speakerChangeSaid(text: string, names: readonly string[] = []): boolean {
  const t = String(text || '');
  const clauses = speakerChangeClauses(t);
  if (!clauses.length) return false;
  if (clauses.some((c) => targetIsPerson(c.tail, names)) && (STRONG_SPEAKER.test(t) || SEG_REF.test(t))) return true;
  // 明说了发言人：改成的不是引号里的词（那是改文字）
  return STRONG_SPEAKER.test(t) && clauses.some((c) => !/^[「『“"]/.test(tailStart(c.tail)) && tailStart(c.tail).length > 0);
}

/**
 * 这一句是不是在说页面上这几样操作里的一样（不问模型）：问句不算（交给问答 / 模型）。
 * names = 通讯录里在职同事的名字（判断「改成 / 是」后面是不是一个人）。
 */
export function pageToolSaid(message: string, tools: readonly MmAssistTool[], names: readonly string[] = []): MmAssistTool | null {
  const t = String(message || '').trim();
  if (!t || looksLikeQuestion(t) || isQuestion(t)) return null;
  const has = (x: MmAssistTool): boolean => tools.includes(x);
  if (has('cancel_processing') && said(CANCEL_PROC, t)) return 'cancel_processing';
  if (has('regenerate_summary') && said(SUMMARY_REGEN, t)) return 'regenerate_summary';
  if (has('approve_summary') && said(SUMMARY_APPROVE, t)) return 'approve_summary';
  if (has('reorganize_minutes') && said(REORG_WORDS, t)) return 'reorganize_minutes';
  if (has('proxy_confirm') && said(PROXY_WORDS, t)) return 'proxy_confirm';
  if (has('return_speech') && said(RETURN_WORDS, t)) return 'return_speech';
  if (has('keep_disputed') && said(KEEP_WORDS, t)) return 'keep_disputed';
  const change = has('change_speaker') && speakerChangeSaid(t, names);
  // 「这段不是我，是刘延泽说的」：主持人能直接改就改发言人；发言人本人是标「不是我」
  if (has('dispute_segment') && said(NOT_ME, t) && !change) return 'dispute_segment';
  if (has('play_speaker_clip') && said(CLIP_WORDS, t)) return 'play_speaker_clip';
  if (has('mark_speaker') && MARK_KIND.test(t) && MARK_VERB.test(t) && (STRONG_SPEAKER.test(t) || SEG_REF.test(t))) return 'mark_speaker';
  if (change) return 'change_speaker';
  return null;
}

/** 话里说到的发言人编号（「说话人1」「发言人 2」「未识别 S3」「S4」，或文字记录里的标签原样）→ 这场会议的标签（按出现顺序） */
export function speakerLabelsSaid(text: string, labels: readonly string[]): string[] {
  const t = String(text || '');
  const found: Array<{ at: number; label: string }> = [];
  for (const m of t.matchAll(/(?:说话人|发言人|讲话人|未识别|speaker)\s*S?\s*(\d+)|(?<![A-Za-z0-9])S(\d+)(?!\d)/gi)) {
    const n = m[1] ?? m[2]!;
    const raw = m[0].replace(/\s+/g, '');
    const label = labels.includes(raw) ? raw : labels.includes(`S${n}`) ? `S${n}` : '';
    if (label) found.push({ at: m.index!, label });
  }
  // 文字记录导入的标签（昵称）原样出现
  for (const l of labels) {
    if (/^S\d+$/.test(l) || Array.from(l).length < 2) continue;
    const at = t.indexOf(l);
    if (at >= 0) found.push({ at, label: l });
  }
  return uniq(found.sort((a, b) => a.at - b.at).map((x) => x.label));
}

const CN_NUM: Record<string, number> = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
/**
 * 话里指的是哪几段：引号里的原话（段落文字里有，唯一）、时间（「12:30 那段」= 这段开始的时间）、「第 3 段」（按时间顺序）。
 * ids：认出来的段；unclear：说了但对不上 / 对上不止一段的说法（要问）。什么都没说返回 null。
 */
export function segmentsSaid(
  text: string, segs: ReadonlyArray<{ id: string; start: number; end: number; text: string }>,
): { ids: string[]; unclear: string[] } | null {
  const t = String(text || '');
  const flat = (x: string): string => x.replace(/\s+/g, '');
  const ids: string[] = [];
  const unclear: string[] = [];
  let any = false;
  const take = (phrase: string, hits: Array<{ id: string }>): void => {
    any = true;
    if (hits.length === 1) ids.push(hits[0]!.id);
    else unclear.push(phrase);
  };
  for (const m of t.matchAll(QUOTED)) {
    const q = flat(m[1]!);
    if (Array.from(q).length < 2) continue;
    take(m[0], segs.filter((g) => flat(g.text).includes(q)));
  }
  for (const m of t.matchAll(/(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?/g)) {
    const sec = m[3] !== undefined ? +m[1]! * 3600 + +m[2]! * 60 + +m[3] : +m[1]! * 60 + +m[2]!;
    const exact = segs.filter((g) => Math.floor(g.start) === sec);
    take(m[0], exact.length ? exact : segs.filter((g) => g.start <= sec && sec < g.end));
  }
  const ordered = [...segs].sort((a, b) => a.start - b.start);
  for (const m of t.matchAll(/第\s*(\d+|[一二两三四五六七八九十])\s*段/g)) {
    const n = /\d/.test(m[1]!) ? +m[1]! : CN_NUM[m[1]!] ?? 0;
    take(m[0], n >= 1 && n <= ordered.length ? [ordered[n - 1]!] : []);
  }
  return any ? { ids: uniq(ids), unclear } : null;
}

/** 说的是「全部 / 所有发言人」 */
export function saysAllSpeakers(text: string): boolean {
  return /(全部|所有|全体|每个|每位|每一位|整场|\ball\b|\bevery)/i.test(String(text || ''));
}

/** 标外部人员时说的称呼（去掉编号、「标成 / 外部人员」这些词；「说话人2是客户王总」→「客户王总」）；没说返回 '' */
export function markNameSaid(text: string): string {
  let t = String(text || '');
  const q = /[「『“"]([^」』”"]{1,40})[」』”"]/.exec(t);
  if (q) return q[1]!.trim();
  const parts = t.split(/(外部人员|外部的人|外部|标成|标为|标记为|标记成|设为|设成|算作|算成|当作|当成|改成|改为|是)/);
  t = parts.length > 1 ? parts[parts.length - 1]! : '';
  return t.replace(/^[\s:：，,、的人员]+/, '').replace(/[，,。；;！!].*$/, '').replace(/(吧|了|啊|呀)$/, '').trim().slice(0, 40);
}

/** 原因 / 说明（「原因是…」「因为…」后面的话；「这段不是我，是…」的后半句）；没说返回 '' */
export function reasonSaid(text: string): string {
  const m = /(原因是|原因[:：]|因为|理由是|理由[:：]|说明[:：]|备注[:：])\s*(.+)$/.exec(String(text || ''));
  return m ? m[2]!.trim().slice(0, 200) : '';
}

// ─── 审核进度 / 处理异议：通过还是驳回（2.6.0）────────────────────────────

const REJECT_WORDS = /(驳回|退回|不通过|不同意|不采纳|不接受|不批|打回|\breject|\bdecline|\bdeny)/i;
const APPROVE_WORDS = /(通过|批准|同意|可以|没问题|\bapprove|\baccept\b|\bok\b)/i;

/**
 * 两种处理里用户原话明说了哪一种：只说了一边的照原话（模型看得到对方写的说明 / 理由，可能被带偏）；
 * 两边都说了（「通过吧，不用退回」）或都没说 → 模型给的；模型也没给 → 原来的顺序（先认 first）。
 * second 先去掉 first 的说法再认（「不同意」不算同意，「不调整」不算调整）
 */
function decisionSaid<T>(t: string, first: [T, RegExp], second: [T, RegExp], model: T | null): T | null {
  const a = first[1].test(t);
  const b = second[1].test(t.replace(new RegExp(first[1].source, 'gi'), ' '));
  if (a !== b) return a ? first[0] : second[0];
  return model ?? (a ? first[0] : null);
}

/** 审核进度：原话明说了通过 / 驳回的照原话，否则模型给的；分不出来 null（让人说清楚） */
export function progressDecision(message: string, args: Record<string, unknown>): 'approve' | 'reject' | null {
  const d = String(args.decision ?? '').trim().toLowerCase();
  return decisionSaid(String(message || ''), ['reject', REJECT_WORDS], ['approve', APPROVE_WORDS], d === 'approve' || d === 'reject' ? d : null);
}

export type ObjectionStage = 'review' | 'dept_reply' | 'arbitration';
export type ObjectionDecision = 'adopt' | 'reject' | 'accept' | 'escalate' | 'keep' | 'adjust' | 'cancel';
/** 每个环节能选的两种处理 */
export const OBJECTION_DECISIONS: Record<ObjectionStage, readonly [ObjectionDecision, ObjectionDecision]> = {
  review: ['adopt', 'reject'], dept_reply: ['accept', 'escalate'], arbitration: ['keep', 'adjust'],
};

/** 处理异议：只认这个环节能选的；原话明说了哪种照原话，否则模型给的；分不出来 null */
export function objectionDecision(message: string, stage: ObjectionStage, args: Record<string, unknown>): ObjectionDecision | null {
  const allowed = OBJECTION_DECISIONS[stage];
  const d = String(args.decision ?? '').trim().toLowerCase() as ObjectionDecision;
  const t = String(message || '');
  // 复核 / 裁决时「删除该任务」（2.13.0）：删的得是任务本身（「不要删除这个任务」「把交付标准删掉」「删除某某会议」都不是）；
  // 模型说 cancel 也要原话这么说才算；回应驳回的执行人不能删
  const cancel = stage !== 'dept_reply' && saysCancelTask(t);
  if (cancel) return 'cancel';
  const model = allowed.includes(d) ? d : null;
  if (stage === 'review') return decisionSaid(t, ['reject', REJECT_WORDS], ['adopt', /(采纳|同意|接受|按.*(建议|异议)|\badopt|\baccept)/i], model);
  if (stage === 'dept_reply') return decisionSaid(t, ['escalate', /(裁决|上报|升级|不接受|不同意|\bescalate|\barbitrat)/i], ['accept', /(接受|认可|同意|算了|\baccept)/i], model);
  return decisionSaid(t, ['keep', /(维持|按原|原方案|不调整|不改|\bkeep)/i], ['adjust', /(调整|按异议|采纳|同意|\badjust|\badopt)/i], model);
}

/** 模型给的编号（"F2"、"f2"、2）→ 对回 map 里的值；对不上 null */
export function refOf<T>(raw: unknown, prefix: string, map: Map<string, T>): T | null {
  if (raw === null || raw === undefined) return null;
  let s = String(raw).trim().toUpperCase();
  if (/^\d+$/.test(s)) s = `${prefix}${s}`;
  return map.get(s) ?? null;
}

// ─── 改发言原文 ───────────────────────────────────────────────────────────

const QUOTE_RE = /^[「『“"'‘【《\s]+|[」』”"'’】》\s]+$/g;
const unquote = (s: string): string => s.replace(QUOTE_RE, '').trim();

/**
 * 「把 X 改成 Y」「X 改成 Y」「replace X with Y」「change X to Y」→ { from, to }；不是这种说法返回 null。
 * 只认短词（各 ≤ 40 字），Y 去掉句末标点。
 */
export function literalReplacePair(instruction: string): { from: string; to: string } | null {
  const t = String(instruction || '').trim().replace(/[。！!；;]+$/, '');
  const pats = [
    /^(?:请|帮我|麻烦)?(?:把|将)(.+?)(?:都|全部|统一|一律)?(?:改成|改为|换成|替换成|替换为|更正为|纠正为)(.+)$/,
    /^(.+?)(?:都|全部|统一|一律)?(?:改成|改为|换成|替换成|替换为|更正为|纠正为)(.+)$/,
    /^replace\s+(.+?)\s+with\s+(.+)$/i,
    /^change\s+(.+?)\s+to\s+(.+)$/i,
  ];
  for (const re of pats) {
    const m = re.exec(t);
    if (!m) continue;
    const from = unquote(m[1]!);
    const to = unquote(m[2]!);
    if (!from || !to || from === to || from.length > 40 || to.length > 40) return null;
    return { from, to };
  }
  return null;
}

/** 逐字替换（区分大小写）：只改含 from 的段 */
export function literalReplace(segs: readonly AssistSeg[], from: string, to: string): Array<{ segmentId: string; text: string }> {
  if (!from) return [];
  return segs.filter((g) => g.text.includes(from)).map((g) => ({ segmentId: g.id, text: g.text.split(from).join(to) }));
}

/**
 * 终审之前用一句话改发言原文。segs = 这个人能改的段（按时间排好）。
 * 返回要改的段（整段新文字）；做不了时 edits 为空、reply 说原因。模型不可用：能逐字替换的照常替换，否则抛「AI 暂时不可用」。
 */
export async function reviseTranscript(i: {
  meeting: string; segs: AssistSeg[]; instruction: string; history: Array<{ q: string; a: string }>; llm: MmLlm;
}): Promise<{ reply: string; edits: Array<{ segmentId: string; text: string }>; skipped: string[]; unsupported?: boolean }> {
  const instruction = String(i.instruction || '').trim().slice(0, 500);
  if (!instruction) return { reply: i18nT('请说一下要怎么改'), edits: [], skipped: [], unsupported: true };
  if (!i.segs.length) return { reply: i18nT('没有你能修改的发言'), edits: [], skipped: [], unsupported: true };
  const pair = literalReplacePair(instruction);
  if (pair) {
    const edits = literalReplace(i.segs, pair.from, pair.to).slice(0, TRANSCRIPT_MAX_EDITS);
    if (edits.length) {
      const total = literalReplace(i.segs, pair.from, pair.to).length;
      return {
        reply: i18nT('把「{from}」改成了「{to}」，共 {n} 段。', { from: pair.from, to: pair.to, n: edits.length }),
        edits,
        skipped: total > edits.length ? [i18nT('还有 {n} 段也有「{from}」，一次最多改 {max} 段，应用后再说一次', { n: total - edits.length, from: pair.from, max: TRANSCRIPT_MAX_EDITS })] : [],
      };
    }
  }
  // 交给模型：段太多时按顺序取到字数上限（给过的才能改）
  const shown: AssistSeg[] = [];
  let used = 0;
  for (const g of i.segs) {
    const len = Math.min(g.text.length, 600) + 24;
    if (shown.length && used + len > TRANSCRIPT_CAP) break;
    shown.push(g);
    used += len;
  }
  const transcript = shown.map((g, k) => `#${k + 1} [${fmtClock(g.start)}] ${g.speakerName || '?'}: ${truncate(g.text.replace(/\s+/g, ' '), 600)}`).join('\n');
  const history = i.history.map((h) => `Q: ${h.q}\nA: ${h.a}`).join('\n');
  const j = await askJson(i.llm, transcriptRevisePrompt({ meeting: i.meeting, transcript, history, instruction }), LONG_TIMEOUT_MS);
  if (!j) throw new Error(i18nT('AI 暂时不可用，请稍后再试'));
  const reply = textOf(j.reply, 300);
  if (j.unsupported === true) return { reply: reply || i18nT('这句话不是在改发言的文字'), edits: [], skipped: [], unsupported: true };
  const skipped: string[] = [];
  const out = new Map<string, string>();
  for (const e of Array.isArray(j.edits) ? j.edits : []) {
    const n = Number(String(e?.seg ?? '').replace(/^#/, ''));
    const g = Number.isInteger(n) && n >= 1 && n <= shown.length ? shown[n - 1]! : null;
    if (!g) { skipped.push(i18nT('第 {n} 段不在你能改的发言里，没改', { n: String(e?.seg ?? '?') })); continue; }
    const text = typeof e?.text === 'string' ? e.text.trim() : '';
    if (!text) { skipped.push(i18nT('{who} {at} 这段改完是空的，没改', { who: g.speakerName, at: fmtClock(g.start) })); continue; }
    if (text.length > SEG_MAX) { skipped.push(i18nT('{who} {at} 这段改完太长，没改', { who: g.speakerName, at: fmtClock(g.start) })); continue; }
    if (text === g.text.trim()) continue;
    out.set(g.id, text);
  }
  const edits = [...out].slice(0, TRANSCRIPT_MAX_EDITS).map(([segmentId, text]) => ({ segmentId, text }));
  if (!edits.length) return { reply: reply && !skipped.length ? reply : i18nT('没有找到要改的地方'), edits: [], skipped };
  return { reply: reply || i18nT('改了 {n} 段发言。', { n: edits.length }), edits, skipped };
}

// ─── 问全部 ───────────────────────────────────────────────────────────────

export interface OverallInput {
  today: string;
  /** 看全公司 / 自己带的部门（有看板权限的人）；没有就是只看和自己有关的 */
  scope: string;
  projects: Array<{ id: string; name: string; status: string; owner: string; done: number; total: number; overdue: number }>;
  meetings: Array<{ id: string; title: string; date: string; status: string; projects: string; host: string; summary: string; decisions: number; tasks: number }>;
  tasks: Array<{ id: string; title: string; assignee: string; dept: string; status: string; percent: number; due: string; overdueDays: number; project: string; meeting: string }>;
  /** 看板范围里的部门统计（有看板权限才有；数字是系统算的，含下级部门） */
  depts?: Array<{ id: string; name: string; stats: string }>;
  /** 看板上筛了项目 */
  boardProject?: string;
}

export type OverallRef = { kind: 'meeting' | 'task' | 'project' | 'dept'; id: string; label: string };

/** 会议 M…、任务 T…、项目 P… → 给模型的事实；refs 把编号对回对象 */
export function overallFacts(i: OverallInput, o: { maxMeetings?: number; maxTasks?: number } = {}): { text: string; refs: Map<string, OverallRef> } {
  const refs = new Map<string, OverallRef>();
  const lines: string[] = [`Today: ${i.today}`, `Scope: ${i.scope}`];
  lines.push('Projects (ref | name | status | owner | tasks done / total | overdue tasks):');
  i.projects.slice(0, 60).forEach((p, k) => {
    refs.set(`P${k + 1}`, { kind: 'project', id: p.id, label: p.name });
    lines.push(`P${k + 1} | ${p.name} | ${p.status} | ${p.owner || '-'} | ${p.done} / ${p.total} | ${p.overdue}`);
  });
  const maxM = o.maxMeetings ?? 40;
  lines.push('Meetings, most recent first (ref | title | date | status | projects | host | decisions | tasks | summary):');
  i.meetings.slice(0, maxM).forEach((m, k) => {
    refs.set(`M${k + 1}`, { kind: 'meeting', id: m.id, label: m.title });
    lines.push(`M${k + 1} | ${m.title} | ${m.date} | ${m.status} | ${m.projects || '-'} | ${m.host || '-'} | ${m.decisions} | ${m.tasks} | ${truncate(m.summary.replace(/\s+/g, ' '), 160) || '-'}`);
  });
  if (i.meetings.length > maxM) lines.push(`(${i.meetings.length - maxM} older meetings not listed)`);
  const maxT = o.maxTasks ?? 80;
  lines.push('Tasks, most urgent first (ref | title | assignee | department | status | progress | due | overdue days | project | meeting):');
  i.tasks.slice(0, maxT).forEach((t, k) => {
    refs.set(`T${k + 1}`, { kind: 'task', id: t.id, label: t.title });
    lines.push(`T${k + 1} | ${t.title} | ${t.assignee || '-'} | ${t.dept || '-'} | ${t.status} | ${t.percent}% | ${t.due || '-'} | ${t.overdueDays} | ${t.project || '-'} | ${t.meeting || '-'}`);
  });
  if (i.tasks.length > maxT) lines.push(`(${i.tasks.length - maxT} more tasks not listed)`);
  if (i.depts?.length) {
    lines.push(`Departments on the board${i.boardProject ? ` (project filter: ${i.boardProject})` : ''} (ref | name | tasks including sub-departments):`);
    i.depts.slice(0, 60).forEach((d, k) => {
      refs.set(`D${k + 1}`, { kind: 'dept', id: d.id, label: d.name });
      lines.push(`D${k + 1} | ${d.name} | ${d.stats}`);
    });
  }
  return { text: lines.join('\n'), refs };
}

function unverified(text: string, allowed: Set<string>): string[] {
  return uniq(numberTokens(text).filter((n) => !numberAllowed(n, allowed)).map((n) => n.replace(/^[dymt]:/, '')));
}

/**
 * 按事实回答；回答里有事实里没有的数字 → 带着那些数字再问一次；还对不上就删掉那些句子并注明。编号只认给过的。模型不可用抛错。
 */
export async function answerOverall(i: { question: string; history: string; facts: ReturnType<typeof overallFacts>; llm: MmLlm }): Promise<MmAssistOverallAnswer> {
  const question = String(i.question || '').trim().slice(0, 500);
  const allowed = allowedNumbers(i.facts.text, { strict: true });
  let j = await askJson(i.llm, overallAskPrompt({ facts: i.facts.text, question, history: i.history }), LONG_TIMEOUT_MS);
  if (!j) throw new Error(i18nT('AI 暂时不可用，请稍后再试'));
  let answer = textOf(j.answer, 1500, true);
  let bad = unverified(answer, allowed);
  if (bad.length) {
    const j2 = await askJson(i.llm, overallAskPrompt({ facts: i.facts.text, question, history: i.history, bad }), LONG_TIMEOUT_MS);
    const a2 = j2 ? textOf(j2.answer, 1500, true) : '';
    if (j2 && a2) { j = j2; answer = a2; bad = unverified(answer, allowed); }
  }
  if (bad.length) {
    const kept = guardNumbers(answer, allowed).text;
    const note = i18nT('（部分数字无法核对，已省略）');
    answer = kept ? `${kept}${note}` : note;
  }
  if (j.noAnswer === true) return { answer: answer || i18nT('没有找到相关内容'), links: [], noAnswer: true };
  if (!answer) return { answer: i18nT('没能回答这个问题，换个问法试试'), links: [], noAnswer: true };
  const links = uniq((Array.isArray(j.refs) ? j.refs : []).map((x: unknown) => String(x ?? '').trim().toUpperCase()))
    .map((r) => i.facts.refs.get(r)).filter((x): x is OverallRef => !!x).slice(0, 12);
  return { answer, links };
}
