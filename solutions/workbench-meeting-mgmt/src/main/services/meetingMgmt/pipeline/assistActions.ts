/**
 * 统一会议助手「办事」的纯函数（2.13.0，用户 2026-12-16：「创建一个新任务给刘延泽去吃饭」被回成「我无法创建任务」——
 * 「但是应该是能做的，你改一下」）：不碰存储、不改数据。
 *
 *   - isWriteRequest / heuristicActionTool：一句话是不是要办事、要办哪一件（模型不可用时的关键词兜底）；
 *   - unsupportedReason：确实做不了的事（看板统计、直接改截止日、删项目…）说清楚为什么、该怎么办；
 *   - taskSpans* / taskDates / matchDept / matchPerson：把原话里的任务名、人名、开始 / 截止日期、部门对成 task.create 要的字段。
 * 谁能办、办什么，一律由 service 按原来手动操作的同一套判断算（这里只认话）。
 *
 * 这里的中文正则（「新建」「派给」「删掉」「结项」…）是拿去和用户原话比对的模式，不是界面文案。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmAssistTool } from '../../../../shared/meetingMgmt/types';
import { matchPersonExact, nameTail, namesInText, parseTimePhrase, toHalfWidth } from './assist';
import { guardNumbers, allowedNumbers } from './util';

// ─── 是不是要办事 ──────────────────────────────────────────────────────────
//
// 原则（2.13.0 审查）：问题永远不变成确认卡、也不回「做不了」。拿不准是问还是要办，就当问题答 ——
// 照常回答是原来的行为，出错一张卡是新毛病。所以「要办事」只认毫不含糊的祈使句：有动作、没有任何问句标记。

const Q_START = /^(谁|什么|哪|几|多少|怎么|为什么|为啥|是否|有没有|有哪些|是不是|能不能|会不会|请问|what|who|which|when|where|why|how|is |are |do |does |did |can |could |should |will )/i;
const Q_END = /[?？]\s*$|(吗|呢|没有|么)[。.]?\s*$/;
// i18n-ignore：问句标记（句中任何位置出现就当提问）
const Q_MARK = /(请问|能不能|能否|可不可以|可否|告诉我|我想知道|想知道|想了解|想问|怎么|怎样|如何|在哪|哪里|哪儿|哪些|哪个|哪场|哪位|哪天|哪一|什么|多少|几个|几项|几场|几次|几天|几位|几条|是否|有没有|有哪些|为什么|为啥|是不是|会不会|要不要|对不对|行不行|好不好|谁|吗|呢|[?？])/;
const Q_MARK_EN = /\b(how|what|which|who|whom|whose|where|why|when|explain|tell me|show me|is there|are there)\b/i;
const Q_LEAD_EN = /^(is|are|am|do|does|did|can|could|would|should|will|may|might|have|has|shall)\b/i;

// i18n-ignore：任务内容一上来就是问法（「什么时候合适」「谁来做」），或说的是「建任务要 / 需要…」
const CONTENT_ASKS = /^\s*(个|一个|一项|一条)?\s*(新的?)?\s*(任务|待办|会议|项目)?\s*(哪|什么|谁|几|多少|怎么|如何|为什么|为啥|是否|有没有|是不是|能不能|可不可以|要不要)/;
const CONTENT_MODAL = /^\s*(个|一个|一项|一条)?\s*(新的?)?\s*(任务|待办|会议|项目)?\s*(需要|应该|可以|能够|得先|要先|有什么|是什么)/;
// i18n-ignore：开头就是派活 / 建东西的命令（后面「：」「，」之后是任务内容）
const COMMAND_HEAD = /^(请你?|麻烦你?|帮我|帮忙|你帮我|给我)?\s*(新建|创建|新增|建个|建一个|建一条|建立|派个|派一个|安排个|安排一个|布置|加个|加一个|添加|给[^，,：:；;]{1,10}?(建|派|安排|布置|加)|让[^，,：:；;]{1,8}?去|叫[^，,：:；;]{1,8}?去|create\b|add\b|make\b|assign\b)/i;
// i18n-ignore：只有命令、没说给谁也没说内容（「创建任务」「新建项目」）—— 后面用「，」接着的是在问（「创建任务，交给哪个部门比较好」），整句看
const BARE_COMMAND = /^(请你?|麻烦你?|帮我|帮忙|你帮我|给我)?\s*(新建|创建|新增|建个|建一个|建一条|建立|派个|派一个|安排个|安排一个|布置|加个|加一个|添加|create|add|make)\s*(个|一个|一项|一条|一场|a|an|new)?\s*(新的?)?\s*(任务|待办|会议|会|项目|task|meeting|project)?\s*$/i;

/**
 * 这句话像不像在问。句首 / 句尾的问句标记一律算；句中的问句标记只看「任务内容」之前的部分：
 * 「新建任务给赵磊：确认供应商是否能按期交货」「建个任务给赵磊，统计各部门报销了多少钱」是命令，「是否」「多少」是任务内容。
 * 拿不准的都算问。
 */
export function isQuestion(text: string): boolean {
  const t = toHalfWidth(String(text || '')).trim();
  if (Q_START.test(t) || Q_END.test(t) || Q_LEAD_EN.test(t)) return true;
  const m = COMMAND_HEAD.exec(t);
  if (!m) return Q_MARK.test(t) || Q_MARK_EN.test(t);
  // 命令开头：只看任务内容之前那段 ——「：」「，」之前；没有标点就到「给 / 让某某」为止（开头就是「给某某建 / 让某某去」的，到那儿为止）。
  // 两样都没有（「创建任务要填哪些字段」）分不出哪段是任务内容，整句照旧看；
  // 内容一上来就是问法（「新建任务给赵磊：什么时候合适」「创建任务给赵磊需要什么权限」「让刘洋去哪里」）也整句看
  const d = t.search(/[：:，,；;]/);
  let cut = t;
  if (d >= 0) {
    cut = t.slice(0, d);
    if (CONTENT_ASKS.test(t.slice(d + 1))) cut = t;
    // 只有命令（没说给谁、没说内容）+「，」：后面不是任务内容，是接着问（冒号后面才算内容）
    else if (!/[：:]/.test(t[d]!) && BARE_COMMAND.test(cut)) cut = t;
  } else {
    // 任务内容可能从哪儿开始：「给某某建 / 让某某去」之后；或「给 / 让」后面名字的两个字、三个字之后
    let from: number[] = [];
    if (/(给|让|叫)/.test(m[0]!)) { cut = m[0]!; from = [cut.length]; } else {
      const g = /(派给|交给|分给|给|让|叫|for|to)\s*([\u4e00-\u9fa5]{1,3}|[A-Za-z]+(?:\s+[A-Za-z]+)?)/i.exec(t.slice(m[0]!.length));
      if (g) {
        cut = t.slice(0, m[0]!.length + g.index + g[0].length);
        const nameAt = m[0]!.length + g.index + g[0].lastIndexOf(g[2]!);
        from = /^[a-z]/i.test(g[2]!) ? [cut.length] : [nameAt + 2, nameAt + 3];
      }
    }
    // 「创建任务给赵磊需要什么权限」「让刘洋去哪里」：名字后面紧跟问法 / 情态，整句看
    if (from.some((k) => CONTENT_ASKS.test(t.slice(k)) || CONTENT_MODAL.test(t.slice(k)))) cut = t;
  }
  return Q_MARK.test(cut) || Q_MARK_EN.test(cut);
}

// i18n-ignore：要办事的动词（和用户原话比对）
const ACTION_VERB = /(新建|创建|新增|建(一|个|立|场|任务|会议|项目)|开(一|个)(会|场)|约(个|一个|一场)?会|添加|加(一|个)|安排|派(给|个|一|了)|指派|分派|转给|交给|改派|转派|接收|接下|接了|领了|更新进度|进度(改|更新|报|填|到|是)|做完|完成了|已完成|标记完成|搞定|删|移出|移除|踢出|拉.{0,8}进|加.{0,8}(成员|进项目|到项目|进来)|结项|关闭项目|重试|重新处理|重跑|再处理|汇总报告|进度报告|周报|申请|延期|推迟|延后|提前|改|换成|调整|催|下发|确认|通过|驳回|关联|挂到|上传|发送|发给|通知|重新转写|重转|\bcreate\b|\bmake (a|an)\b|\badd\b|\bassign\b|\bdelete\b|\bremove\b|\bclose\b|\bretry\b|\bchange\b|\bset\b|\bupdate\b|\bmark\b|\baccept\b|\bmove\b|\bpostpone\b|\bsend\b|\bupload\b)/i;

/** 话里有没有「要办事」的动词（不管是不是问句） */
export function mentionsAction(text: string): boolean {
  return ACTION_VERB.test(String(text || ''));
}

/** 「告诉我 / 列出 / 看看 / 查一下…」开头的是要看东西，不是办事（话里带「确认」「完成」也一样） */
export const READ_LEAD = /^(请|麻烦)?\s*(帮我|给我)?\s*(告诉我|我想知道|想知道|我想看|想看看|列出|列一下|列个|看看|看一下|看下|查一下|查查|查下|查询|找一下|找找|统计一下|统计下|汇总一下|说说|讲讲|说一下|说下|讲一下|讲下|总结一下|解释|show\b|list\b|tell me\b|find\b|explain\b)/i;
/** 客气的开头：后面要紧跟着动作（或「把 / 将」）才算要办事 */
const POLITE_LEAD = /^(请你?|麻烦你?|劳驾|帮我|帮忙|你帮我|给我|please\b|kindly\b)\s*/i;
// i18n-ignore：紧跟在客气开头后面的动作（和用户原话比对）
const ACTION_START = /^(把|将|给.{1,10}?(建|派|安排|布置)|新建|创建|新增|建|添加|加|安排|派|指派|分派|转给|交给|改派|转派|接收|接下|更新|标记|删|移出|移除|结项|关闭|重试|重新处理|重跑|生成|申请|延期|推迟|提前|改|调整|催|下发|确认|通过|驳回|关联|开|约|create\b|add\b|assign\b|delete\b|remove\b|close\b|retry\b|change\b|set\b|update\b|mark\b|accept\b|move\b|postpone\b|generate\b|make\b|schedule\b)/i;

/**
 * 这句话是毫不含糊的「要办事 / 要改东西」：有动作、不是「告诉我 / 看看」开头、句中没有任何问句标记；
 * 「请 / 帮我 / 麻烦」开头的，后面要紧跟着动作。「请问怎么新建任务？」「能不能帮我看看哪些任务要删除」都不算。
 */
export function isWriteRequest(text: string): boolean {
  const t0 = toHalfWidth(String(text || '')).trim();
  if (!t0 || READ_LEAD.test(t0) || isQuestion(t0)) return false;
  // 「已删除的会议」「已完成的任务」「新建的任务」：动词是定语（说的是哪些东西），不是要办
  const t = t0.replace(ATTRIBUTIVE, ' ').trim();
  if (!t) return false;
  let rest = t;
  let polite = false;
  for (let k = 0; k < 3; k++) {
    const m = POLITE_LEAD.exec(rest);
    if (!m || !m[0]) break;
    polite = true;
    rest = rest.slice(m[0].length);
  }
  // 「让刘洋明天去拜访客户」「叫赵磊去整理报表」：开头就是派活
  if (SEND_SOMEONE.test(rest)) return true;
  if (!ACTION_VERB.test(t)) return false;
  return !polite || ACTION_START.test(rest);
}
// i18n-ignore：动词当定语（「已删除的会议」「完成了的任务」「被删除的」「新建的任务」「刘洋上传的文件」）；「改纪要的标题」不算（改的是标题）
const ATTRIBUTIVE = /(?:已经?|被|最近|刚刚?|刚才)?\s*(?:删除|删掉|删了|删去|新建|创建|新增|添加|加入|拉进|完成|做完|搞定|结项|关闭|取消|作废|指派|分派|派|转给|交给|改派|转派|接收|接下|领|下发|确认|通过|驳回|上传|发送|通知|安排|推迟|延期|延后|提前|调整|移出|移除|更新|标记|重试|重新处理)\s*(?:好|过|完)?\s*(?:了)?的/g;
// i18n-ignore：开头就派人去做（「让某某去…」「叫某某去…」）
const SEND_SOMEONE = /^(让|叫)[\u4e00-\u9fa5A-Za-z]{1,6}?\s*(明天|今天|后天|下周.?|本周.?|周.|马上|尽快)?\s*去/;

// ─── 异议复核 / 裁决时「删除该任务」──────────────────────────────────────

// i18n-ignore：否定（「不要删除」「不用作废」）
const NEG_CANCEL = /(不要|不用|别|无需|不必|不需要|没必要|先不|暂不|不)\s*(要)?\s*(把[^，,。；;]{0,12})?\s*(删除|删掉|删了|删去|删|作废|取消)/;
// i18n-ignore：删的是任务本身
// 删 / 作废的宾语到「任务」为止（后面是句末、标点或「吧 / 了」）：「删除这个任务里重复的那条交付标准」删的是任务里的内容
const CANCEL_END = String.raw`(?=\s*(?:本身)?\s*(?:吧|了|掉|啊|呀)*\s*(?:[，,。.!！;；]|$))`;
const CANCEL_OBJ = new RegExp(String.raw`((删除|删掉|删了|删去|作废|取消)\s*(掉)?\s*(这个|该|此|整个|这条|本)?\s*任务${CANCEL_END}|(这个|该|此|整个|这条|本)\s*任务\s*(本身)?\s*(直接)?\s*(删除|删掉|删了|删去|作废|取消)${CANCEL_END}|任务本身\s*(直接)?\s*(删除|删掉|删了|作废|取消)${CANCEL_END}|\b(delete|cancel|drop)\s+(the|this)\s+task\b(?=\s*([.!,;]|$)))`, 'i');
// i18n-ignore：整句就是「删除 / 作废」
const CANCEL_BARE = /^(那就|就|直接|请)?\s*(删除|删掉|删了|作废|delete( it)?|cancel( it)?)\s*(吧|它|掉|掉吧|它吧)?\s*[。.!！]?$/i;

/**
 * 处理异议时这句话是不是要「删除该任务」：删 / 作废的对象是任务本身（这个任务、该任务、任务本身），或者整句就是「删除」「作废」。
 * 「不要删除这个任务」「不用作废」是不删；「把原来的交付标准删掉」删的是内容；「删除产能测算讨论会」说的是别的东西。
 */
export function saysCancelTask(text: string): boolean {
  const t = toHalfWidth(String(text || '')).trim();
  if (!t || NEG_CANCEL.test(t)) return false;
  return CANCEL_BARE.test(t) || CANCEL_OBJ.test(t);
}

// ─── 关键词兜底：要办哪一件 ────────────────────────────────────────────────

const CREATE_VERB = /(新建|创建|新增|建(一|个|立|场|任务|会议|项目)|开(一|个)(会|场)|约(个|一个|一场)?会|安排(一|个)?场?会|添加|加(一|个)(新的?)?(任务|会议|项目)|\bcreate\b|\badd (a|an)\b|\bmake (a|an)\b|\bschedule (a|an)\b)/i;
const MEETING_WORD = /(会议|开会|例会|周会|评审会|讨论会|复盘会|(个|场|次)会|\bmeeting\b)/i;
const PROJECT_WORD = /(项目|\bproject\b)/i;
const TASK_WORD = /(任务|待办|\btask\b|\btodo\b)/i;
/** 「把这个任务改派 / 转给 / 交给某人」：改派；「派个任务给某人」「给某人派个任务」：新建 */
const REASSIGN = /(改派|转派|指派给|转给|交给|换成.{1,8}(做|来做|负责|接)|(把|将).{0,20}(派给|分给|给)|\breassign\b|\bassign\b.*\bto\b)/i;
const NEW_FOR = /(派(个|一个|一项|一条)|安排(个|一个|一项)?.{0,6}任务|给.{1,10}(派|安排|布置)(个|一个|一项)?|让.{1,10}去|叫.{1,10}去)/;

/**
 * 新本事的关键词兜底（模型不可用、或挑了不能用的）：只在 available 里挑，挑不出返回 null。
 * 顺序：删除 / 重试 → 新建（会议 / 项目 / 任务）→ 改派 → 成员 / 结项 / 报告 → 接收 / 开始日期 / 申请变更 / 进度。
 */
export function heuristicActionTool(message: string, available: readonly MmAssistTool[]): MmAssistTool | null {
  // 当定语的动词（「已删除的会议」「已完成的任务」）说的是哪些东西，不是要办哪件
  const t = toHalfWidth(String(message || '')).trim().replace(ATTRIBUTIVE, ' ').trim();
  if (!t) return null;
  const has = (x: MmAssistTool): boolean => available.includes(x);
  // 看板上的统计数（完成率、逾期率）不是哪个任务的进度：不往「更新进度」上套
  const boardStats = /(看板|完成率|逾期率|统计)/.test(t);
  if (/(删除|删掉|删了|删去|\bdelete\b|\bremove\b)/i.test(t) && MEETING_WORD.test(t) && !TASK_WORD.test(t)) return has('delete_meeting') ? 'delete_meeting' : null;
  if (/(重试|重新处理|重跑|再处理|\bretry\b|\breprocess\b)/i.test(t) && !/(重新转写|重转)/.test(t)) return has('retry_meeting') ? 'retry_meeting' : null;
  const creating = CREATE_VERB.test(t) || (NEW_FOR.test(t) && !REASSIGN.test(t));
  if (creating) {
    if (MEETING_WORD.test(t) && !TASK_WORD.test(t)) return has('create_meeting') ? 'create_meeting' : null;
    if (PROJECT_WORD.test(t) && !TASK_WORD.test(t)) return has('create_project') ? 'create_project' : null;
    if (has('create_task') && (TASK_WORD.test(t) || NEW_FOR.test(t))) return 'create_task';
  }
  if (REASSIGN.test(t) && has('assign_task')) return 'assign_task';
  if (/(成员|拉.{0,8}进|移出|踢出|\bmembers?\b)/i.test(t) && has('edit_project_members')) return 'edit_project_members';
  if (/(结项|关闭项目|项目结束|收尾|\bclose\b.*\bproject\b)/i.test(t) && has('close_project')) return 'close_project';
  if (/(汇总报告|进度报告|周报|\breport\b)/i.test(t) && has('generate_report')) return 'generate_report';
  if (/(接收|接下|接了|领了|\baccept\b)/i.test(t) && !/(驳回|异议)/.test(t) && has('accept_task')) return 'accept_task';
  if (/(开始日期|起始日期|开始时间|开工|\bstart date\b)/i.test(t) && has('set_task_start')) return 'set_task_start';
  if (/(截止|期限|延期|推迟|延后|往后|提前|改.{0,4}(内容|要求|标准)|申请变更|提异议|\bdeadline\b|\bdue\b|\bpostpone\b)/i.test(t) && has('request_change')) return 'request_change';
  if (!boardStats && /(进度|做完|完成了|已完成|标记完成|搞定|做了一半|\bprogress\b|\bdone\b|\bfinished\b)/i.test(t) && has('update_progress')) return 'update_progress';
  if (creating && has('create_task')) return 'create_task';
  return null;
}

// ─── 做不了的：说清楚为什么 ────────────────────────────────────────────────

/**
 * 系统里本来就没有这个操作（或者要走别的流程）的请求：返回一句说明；不认识返回 null（只列能做什么）。
 * 只看话：能不能做由本事列表决定（有对应本事的不会走到这里）。
 */
export type UnsupportedCode = 'board' | 'reprocess' | 'upload' | 'project_delete' | 'project_edit' | 'project_reopen' | 'task_delete' | 'task_due' | 'task_edit' | 'meeting_edit' | 'send' | 'settings' | 'sign_off';
export function unsupportedReason(message: string, o: { onObject?: boolean } = {}): { code: UnsupportedCode; text: string } | null {
  const r = unsupportedText(message, o);
  return r ? { code: r[0], text: r[1] } : null;
}
function unsupportedText(message: string, o: { onObject?: boolean }): [UnsupportedCode, string] | null {
  const t = toHalfWidth(String(message || '')).trim();
  if (/看板/.test(t) && /(统计|数字|数据|完成率|逾期率|比例|改|调|修改)/.test(t)) return ['board', i18nT('看板上的数字是按任务算出来的，不能直接改；要改就改对应的任务。')];
  if (/(完成率|逾期率|统计数)/.test(t) && /(改|调|修改)/.test(t)) return ['board', i18nT('看板上的数字是按任务算出来的，不能直接改；要改就改对应的任务。')];
  if (/(重新转写|重转|换.{0,6}模型.{0,6}转写)/.test(t)) return ['reprocess', i18nT('「重新转写」已经不提供了；处理失败的会议可以重新处理。')];
  if (/(上传|传一下|传上去|\bupload\b)/i.test(t)) return ['upload', i18nT('上传会议文件要在会议页上选文件，助手这里传不了。')];
  if (PROJECT_WORD.test(t) && /(删除|删掉|删了|\bdelete\b)/i.test(t) && !MEETING_WORD.test(t) && !TASK_WORD.test(t)) return ['project_delete', i18nT('项目不能删除；做完了可以发起结项，结项审核通过后归档（只读）。')];
  if (PROJECT_WORD.test(t) && /(改名|重命名|名称|名字|说明|描述|简介)/.test(t) && /(改|换|修改|重命名)/.test(t)) return ['project_edit', i18nT('项目建好后名称和说明不能改。')];
  if (PROJECT_WORD.test(t) && /(重新打开|重开|恢复|激活|取消结项)/.test(t)) return ['project_reopen', i18nT('结项中 / 已归档的项目不能重新打开。')];
  if (TASK_WORD.test(t) && /(删除|删掉|删了|取消|作废|\bdelete\b|\bcancel\b)/i.test(t) && !NEG_CANCEL.test(t)) return ['task_delete', i18nT('任务不能直接删除：执行人对任务提异议后，任务负责人复核（或项目负责人裁决）时可以删除该任务。')];
  if (/(截止|期限|到期日|deadline|\bdue\b)/i.test(t) && /(改|延|推迟|提前|调整|换)/.test(t)) return ['task_due', i18nT('任务的截止日期不能直接改：由执行人在任务页提异议（申请变更），任务负责人复核同意后才改。')];
  if (TASK_WORD.test(t) && /(名称|名字|标题|交付标准|标准|内容|要求)/.test(t) && /(改|换|修改|调整)/.test(t)) return ['task_edit', i18nT('任务下发后名称和交付标准不能直接改：由执行人提异议，任务负责人复核采纳时一起改。')];
  if (MEETING_WORD.test(t) && /(主题|标题|名字|时间|日期|参会|与会|主持人)/.test(t) && /(改|换|修改|调整|加|删|去掉)/.test(t)) return ['meeting_edit', i18nT('会议建好后主题、时间、主持人和参会人不能改；会议关联的项目可以改。')];
  if (/(发消息|发邮件|发短信|发微信|群发|对外|发给客户|通知所有人|\bemail\b|\bsms\b)/i.test(t)) return ['send', i18nT('助手不替你对外发消息；能做的是催办在等你的事，通知按系统设置推送。')];
  if (/(设置|权限|声纹|管理员|角色|通讯录|企业微信)/.test(t) && /(改|设|加|删|开|关|配置|同步)/.test(t)) return ['settings', i18nT('系统设置、权限、声纹、通讯录由管理员在「系统设置」或企业管理里操作，助手不改。')];
  if (!o.onObject && /(终审|定稿|确认发言|审核|审批|裁决|异议|驳回)/.test(t)) return ['sign_off', i18nT('确认发言、终审、审核进度、处理异议这类签核要先打开那场会议或那个任务，助手只对正在看的那一项出确认卡。')];
  return null;
}

// ─── 建任务：原话 → 字段 ───────────────────────────────────────────────────

export interface TaskSpans {
  title: string;
  /** 下发给谁（原话里的名字；说了几个人时用「、」连起来） */
  assignee: string;
  /** 截止日期的原话（「周五前」「12月20日」） */
  due: string;
  /** 开始日期的原话（「下周一」，「从下周一开始」里的） */
  start: string;
  dept: string;
  project: string;
  standard: string;
}

const s = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** 路由模型给的 args（只认原话里的词，见 TOOL_SPECS.create_task） */
export function taskSpansFromArgs(args: Record<string, unknown>): TaskSpans {
  return {
    title: stripDatePhrases(s(args.title, 80)), assignee: s(args.assignee, 40), due: s(args.due, 40), start: s(args.start, 40),
    dept: s(args.dept, 40), project: s(args.project, 60), standard: s(args.standard, 500),
  };
}

// i18n-ignore：一个日期说法（不带「前 / 开始」）
const DATE_SRC = String.raw`(?:\d{4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*[日号]?|\d{1,2}\s*月\s*\d{1,2}\s*[日号]?|[一二三四五六七八九十]{1,2}月[一二三四五六七八九十]{1,3}[日号]?|\d{1,2}\s*[日号]|大后天|后天|明天|今天|今晚|明晚|(?:下下?个?|上个?|本|这个?)?\s*(?:周|星期|礼拜)\s*[一二三四五六日天1-7]|(?:本|这个?|下个?)?月底|(?:下个?)?月末|年底|年末|(?:本|这个?|下个?)?周末|下周|本周|这周|(?:next\s+|this\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|tomorrow|today|end of (?:the |this |next )?month)`;
// i18n-ignore：截止的标记（日期后面跟「前 / 之前 / 为止」，或前面是「截止 / 到期 / by」）
const DUE_AFTER = String.raw`(?:之前|以前|前|为止|截止|到期)`;
const DUE_DONE = String.raw`(?:完成|做完|搞定|弄好)`;
// i18n-ignore：日期 + 动词后面跟着「的 + 名词」是任务内容里的定语（「12月20日到期的合同」「明天交付的订单」「从12月1日起生效的制度」），不是截止 / 开始
// 「的」要紧跟在标记后面（中间最多是把动词说完整的字：交「付」、起「生效」）；「周五前提交新的方案」的「的」修饰的是方案，日期照样是截止
const NOT_ATTRIBUTIVE = String.raw`(?!\s*(?:付|货|齐|生效|执行|实施|施行|上线|发布|启用|到账|结束|截止|开始|开工|交付|完成|提交|到期|做完)?\s*的)`;
// i18n-ignore：开始的标记
const START_RE = new RegExp(String.raw`(?:从|自)?\s*(${DATE_SRC})\s*(?:开始|起)${NOT_ATTRIBUTIVE}`, 'i');
const DUE_RE = new RegExp(String.raw`(?:(?:截止(?:到|日期是?|于)?|到期(?:日是?)?|\bdue\b|\bby\b|\bbefore\b|\bdeadline\b)\s*(${DATE_SRC})${NOT_ATTRIBUTIVE})|(?:(${DATE_SRC})\s*(?:${DUE_AFTER}|(?:要|得|必须)?\s*(?:完成|交|提交|做完|搞定|弄好|到期))${NOT_ATTRIBUTIVE})`, 'i');
const LEAD_START = new RegExp(String.raw`^(?:从|自)?\s*${DATE_SRC}\s*(?:开始|起)\s*(?:做|干|弄|搞)?\s*[，,、;；\s]*`, 'i');
const LEAD_DUE = new RegExp(String.raw`^(?:(?:截止(?:到|于)?|\bby\b|\bbefore\b)\s*${DATE_SRC}|(?:在|于|到)?\s*${DATE_SRC}\s*${DUE_AFTER}\s*${DUE_DONE}?)\s*[，,、;；:：\s]*`, 'i');
const TAIL_DUE = new RegExp(String.raw`[，,、;；\s]*(?:(?:在|于|到|截止(?:到)?)?\s*${DATE_SRC}\s*(?:${DUE_AFTER}\s*(?:${DUE_DONE}|交|提交)?|${DUE_DONE}|交|提交)|(?:\bby\b|\bbefore\b)\s*${DATE_SRC})\s*[。.!！]?$`, 'i');
/** 开头就是「新建 / 创建」（「新建任务：把纪要改一下」是建任务，不是改纪要） */
export const CREATE_LEAD = /^(请|麻烦|帮我|帮忙|你帮我|给我)?\s*(新建|创建|建立|建一个|建个|\bcreate\b)/i;
const LEAD_CMD = /^(请|麻烦|帮我|帮忙|你帮我|给我)?\s*(新建|创建|新增|建立|建|添加|加|安排|布置|派)?\s*(一个|一条|一项|个|条|项)?\s*(新的?)?\s*(任务|待办)?\s*[:：，,]?\s*/;

/** 任务名两头的截止 / 开始说法去掉（「周五前整理本周报表」→「整理本周报表」）；中间的日期是任务内容，不动（「整理今天的会议纪要」） */
export function stripDatePhrases(title: string): string {
  let t = String(title || '').trim();
  for (let k = 0; k < 3; k++) {
    const before = t;
    t = t.replace(LEAD_START, '').replace(LEAD_DUE, '').trim();
    if (t === before) break;
  }
  t = t.replace(TAIL_DUE, '').trim();
  t = t.replace(/^[\s:：，,。.、]+|[\s:：，,。.、！!]+$/g, '').trim();
  // 只剩「交 / 完成」之类：没有任务内容
  return /^(交|提交|完成|做完|搞定|弄好|开始|做)$/.test(t) ? '' : t;
}

const escRe = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// i18n-ignore：「给 / 让 / 交给…」后面跟的人；几个人之间的「和 / 、」
const ASSIGN_MARK = /(派给|交给|分给|转给|给|让|叫|安排|由)\s*/g;
const JOIN = /^\s*(和|与|及|以及|跟|、|,|，|&)\s*/;

/**
 * 「给 / 让 / 交给 某某」后面说的人（几个人用「和 / 、」连着的都算上）：返回每个人原话里的名字和整段在原话里的位置。
 * 名字后面紧跟同一个字的（「刘洋洋」里的「刘洋」+「洋」）当成说的是另一个名字，原样留着（不悄悄对成刘洋）。
 */
function assigneeGroup(raw: string, people: Array<{ id: string; name: string }>): { names: string[]; from: number; to: number } | null {
  const named = people.map((p) => p.name.replace(/\s+/g, '')).filter((n) => Array.from(n).length >= 2).sort((a, b) => b.length - a.length);
  ASSIGN_MARK.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ASSIGN_MARK.exec(raw))) {
    let pos = m.index + m[0].length;
    const names: string[] = [];
    for (;;) {
      const rest = raw.slice(pos);
      const n = named.find((x) => rest.startsWith(x));
      if (!n) break;
      // 名字后面不是边界（「给刘洋明建个任务」「给刘洋洋…」）：说的是更长的名字，原样留着，让认人时提示「是不是刘洋」
      const said = n + nameTail(raw, pos + n.length, n);
      names.push(said);
      pos += said.length;
      const j = JOIN.exec(raw.slice(pos));
      if (!j || !named.some((x) => raw.slice(pos + j[0].length).startsWith(x))) break;
      pos += j[0].length;
    }
    if (names.length) return { names, from: m.index, to: pos };
  }
  return null;
}

/** 模型不可用时：按原话拆。人名只认组织里在职的人（名字原样出现在话里），任务名 = 去掉命令、人名、两头的日期后剩下的 */
export function taskSpansFallback(message: string, people: Array<{ id: string; name: string }>): TaskSpans {
  const raw = String(message || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  let title = raw;
  let assignee = '';
  const g = assigneeGroup(raw, people);
  if (g) {
    assignee = g.names.join('、');
    title = `${raw.slice(0, g.from)} ${raw.slice(g.to).replace(/^\s*(去|来|做|负责|处理|跟进|完成)/, '')}`;
  } else {
    // 没有「给 / 让」：话里只说到一个同事时就是他；只说了一个差一点的名字（「刘洋洋」）就原样留着，让认人时提示
    const said = namesInText(raw, people);
    const one = said.hits.length === 1 && !said.near.length ? said.hits[0]!.name : !said.hits.length && said.near.length === 1 ? said.near[0]!.said : '';
    if (one) {
      assignee = one;
      title = title.replace(new RegExp(`${escRe(one)}\\s*(去|来|做|负责|处理|跟进|完成)?`), ' ');
    }
  }
  const dueHit = DUE_RE.exec(raw);
  const startHit = START_RE.exec(raw);
  title = title.replace(/\s{2,}/g, ' ').trim().replace(LEAD_CMD, '').replace(/^(去|来|做|负责)/, '');
  return {
    title: stripDatePhrases(title).slice(0, 80), assignee, due: dueHit ? (dueHit[1] || dueHit[2] || '').trim() : '', start: startHit ? startHit[1]!.trim() : '',
    dept: '', project: '', standard: '',
  };
}

/** 说的几个人（「刘洋和赵磊」「刘洋、赵磊」）拆开 */
export function splitNames(said: string): string[] {
  return String(said || '').split(/\s*(?:和|与|以及|及|跟|、|,|，|&|\band\b)\s*/i).map((x) => x.trim()).filter(Boolean);
}

/** 任务名：数字要在原话里出现过（模型编的数字去掉），太长截断；空了用兜底拆出来的 */
export function cleanTitle(title: string, message: string, fallback: string): string {
  const t = guardNumbers(String(title || '').trim(), allowedNumbers([message])).text.trim().slice(0, 80);
  return t || fallback;
}

const pad2 = (x: number): string => String(x).padStart(2, '0');
const ymdOf = (ms: number): string => { const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
/** 今天往后 n 天（本地日期） */
export function ymdAfter(now: number, days: number): string {
  const d = new Date(now);
  return ymdOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime());
}
const addDays = (ymd: string, n: number): string => { const [y, m, d] = ymd.split('-').map(Number) as [number, number, number]; return ymdOf(new Date(y, m - 1, d + n).getTime()); };
/** 建任务没说截止日期时：一周后（和「新建任务」对话框的默认一样） */
export const DEFAULT_DUE_DAYS = 7;

/** 一个日期说法 → YYYY-MM-DD（只认说了哪天的；月底 / 下月底 / 年底 / 周末也认）；认不出 '' */
export function dayOf(words: string, now: number): string {
  const w = toHalfWidth(String(words || '')).trim().toLowerCase();
  if (!w) return '';
  const base = new Date(now);
  const y = base.getFullYear();
  const mo = base.getMonth();
  const idx = (base.getDay() + 6) % 7;
  // i18n-ignore：月底 / 年底 / 周末（parseTimePhrase 不认）
  if (/下个?月(底|末)|end of next month/.test(w)) return ymdOf(new Date(y, mo + 2, 0).getTime());
  if (/月(底|末)|end of (the |this )?month/.test(w)) return ymdOf(new Date(y, mo + 1, 0).getTime());
  if (/年(底|末)/.test(w)) return ymdOf(new Date(y, 11, 31).getTime());
  if (/下个?周末/.test(w)) return ymdOf(new Date(y, mo, base.getDate() + (6 - idx) + 7).getTime());
  if (/周末|this weekend/.test(w)) return ymdOf(new Date(y, mo, base.getDate() + (6 - idx)).getTime());
  const p = parseTimePhrase(w, now);
  return p?.dayGiven ? ymdOf(p.time) : '';
}

/**
 * 建任务的开始 / 截止日期。截止日期只认模型摘出来的截止说法，或原话里明确带截止标记的（「周五前」「12月20日前完成」「截止 12 月 20 日」「by Friday」）；
 * 任务内容里的日期（「整理今天的会议纪要」）不算，「从下周一开始」是开始日期。
 * 没说截止 → 一周后（开始日期晚于一周后时按开始后一周），写一句提示；说的日子已过 → 同样按默认并提示。
 */
export function taskDates(i: { due: string; start: string; message: string; now: number; scan?: boolean }): { due: string; start: string; hint: string } {
  const today = ymdAfter(i.now, 0);
  const msg = toHalfWidth(String(i.message || ''));
  // scan=false（模型摘过了）：模型说没有截止日就是没有，不再从整句里找（「整理12月20日到期的合同」里的日期是任务内容）；
  // 开始日期照旧认原话里的「从…开始」（模型常把开始那天填进截止，下面要靠它认出来）
  const scan = i.scan !== false;
  const startHit = START_RE.exec(msg);
  const startWords = i.start || (startHit ? startHit[1]! : '');
  const start = dayOf(startWords, i.now);
  const dueHit = DUE_RE.exec(msg);
  const dueWords = i.due || (scan && dueHit ? (dueHit[1] || dueHit[2] || '') : '');
  let due = dayOf(dueWords, i.now);
  // 模型把开始那天当成了截止：原话里那天后面是「开始」不是「前」
  if (due && start && due === start && !dueHit) due = '';
  // 「下周一开始做，周五前交」：周五指开始以后的那个周五
  if (due && start && due < start && /^(周|星期|礼拜)\s*[一二三四五六日天1-7]$/.test(dueWords.trim())) {
    while (due < start) due = addDays(due, 7);
  }
  // 默认截止：一周后；说了开始日期（晚于今天）就按开始后一周
  const later = !!start && start > today;
  const fallback = later ? addDays(start, DEFAULT_DUE_DAYS) : ymdAfter(i.now, DEFAULT_DUE_DAYS);
  const startNote = start ? i18nT('「{w}」当作开始日期（{d}）；', { w: startWords.trim(), d: start }) : '';
  if (!due) {
    return {
      due: fallback, start,
      hint: startNote + (later ? i18nT('没说截止日期，先按开始后一周（{d}）填的，请核对', { d: fallback }) : i18nT('没说截止日期，先按一周后（{d}）填的，请核对', { d: fallback })),
    };
  }
  if (due < today) return { due: fallback, start, hint: startNote + i18nT('说的截止日期 {a} 已经过了，先按一周后（{d}）填的，请核对', { a: due, d: fallback }) };
  if (start && due < start) return { due, start, hint: i18nT('截止日期 {a} 早于开始日期 {b}，请核对', { a: due, b: start }) };
  return { due, start, hint: '' };
}

/** 说的部门名 → 部门：完全一致 → 去掉「部 / 部门 / 中心」后一致 → 唯一的互相包含（至少两个字） */
export function matchDept(said: string, depts: Array<{ id: string; name: string }>): string | null {
  const x = String(said || '').replace(/\s+/g, '').trim();
  if (!x) return null;
  const bare = (v: string): string => v.replace(/\s+/g, '').replace(/(部门|部|中心|组|科|处|室)$/, '').toLowerCase();
  let hit = depts.filter((d) => d.name.replace(/\s+/g, '') === x);
  if (!hit.length && bare(x)) hit = depts.filter((d) => bare(d.name) === bare(x));
  if (!hit.length && Array.from(bare(x)).length >= 2) hit = depts.filter((d) => { const n = bare(d.name); return Array.from(n).length >= 2 && (n.includes(bare(x)) || bare(x).includes(n)); });
  return hit.length === 1 ? hit[0]!.id : null;
}

/**
 * 说的人名 → 在职的人：只认完全一致的名字（matchPersonExact，去掉「老师 / 总」这类称谓后完全一致也算），
 * 再按企业微信账号 / 人员 id（英文、不分大小写）。返回对上的 id；差一点的（「刘洋洋」「赵总」）不对上，给出 suggest 或 ambiguous。
 */
export function matchPerson(
  said: string, people: Array<{ id: string; name: string; wecomUserId?: string }>, meId: string,
): { id: string | null; ambiguous: boolean; suggest?: string } {
  const x = String(said || '').trim();
  if (!x) return { id: null, ambiguous: false };
  // 只认完全一致的名字（去掉称谓后完全一致也算）；「刘洋洋」「刘洋」「刘洋洋老师」这种差一点的不悄悄对上，给出「是不是某某」
  const r = matchPersonExact(x, people, meId);
  if (r.id || r.ambiguous) return r;
  if (/^[a-z0-9._-]+$/i.test(x)) {
    const low = x.toLowerCase();
    const hit = people.filter((p) => p.id.toLowerCase() === low || (p.wecomUserId || '').toLowerCase() === low);
    if (hit.length === 1) return { id: hit[0]!.id, ambiguous: false };
  }
  return r;
}

/** 进度 / 完成的原话里说没说「完成」 */
export function saysComplete(text: string): boolean {
  return /(标记完成|做完了|完成了|已完成|全部完成|搞定了|\bdone\b|\bfinished\b|\bcompleted?\b)/i.test(String(text || '')) && !/(没|未|还没|快|将|差不多)(做完|完成|搞定)/.test(String(text || ''));
}

/** 异议 / 变更针对什么：说到日期 → time；说到标准 / 要求 → requirement；其余 content */
export function changeTarget(text: string): 'content' | 'time' | 'requirement' {
  const t = String(text || '');
  if (/(截止|期限|延期|推迟|延后|往后|提前|日期|时间|天|周|月|\bdeadline\b|\bdue\b|\bpostpone\b)/i.test(t)) return 'time';
  if (/(标准|要求|验收|交付物|\brequirement)/i.test(t)) return 'requirement';
  return 'content';
}

/** 对象（任务 / 会议 / 项目）按名字找：编号对上的优先；再找名字出现在话里的（最长的那个）；只有一个时就是它 */
export function pickByName<T>(
  message: string, list: readonly T[], nameOf: (x: T) => string,
): { hit: T | null; many: T[] } {
  const t = String(message || '').replace(/\s+/g, '');
  const named = list.filter((x) => { const n = nameOf(x).replace(/\s+/g, ''); return Array.from(n).length >= 2 && t.includes(n); });
  if (named.length === 1) return { hit: named[0]!, many: [] };
  if (named.length > 1) {
    const longest = Math.max(...named.map((x) => nameOf(x).length));
    const top = named.filter((x) => nameOf(x).length === longest);
    return top.length === 1 ? { hit: top[0]!, many: [] } : { hit: null, many: top };
  }
  return { hit: null, many: [] };
}

/** 话里引号括起来的说法（「…」“…”"…"），至少两个字 */
export function quotedNames(message: string): string[] {
  return [...String(message || '').matchAll(/[「“"『]([^」”"』]{2,60})[」”"』]/g)].map((m) => m[1]!.trim()).filter(Boolean);
}

/**
 * 话里点名说到的对象（名字原样出现、至少两个字；互相包含时只留长的）。
 * 话里有「这个 / 这场 / 当前」且说到的名字只是正在看的那个的一部分（看着「A2 量产导入周会」说「这个周会」）→ 不算点名。
 */
// ─── 说的是哪一个（2.13.0 审查第二轮）──────────────────────────────────────

// i18n-ignore：指代词（「这个任务」「这场会」「它」）
export const POINTING = /(这个|这场|这次|这项|这条|这一?个|该(任务|会议|会|项目)|此(任务|会议|会|项目)|本(任务|会议|场会|项目)|当前|它|\bthis\b|\bthat\b|\bit\b|\bcurrent\b)/i;
// i18n-ignore：对象名词（任务 / 会议 / 项目）
const OBJ_NOUN: Record<'task' | 'meeting' | 'project', RegExp> = {
  task: /(任务|待办|\btasks?\b|\btodos?\b)/gi,
  meeting: /(会议|会|\bmeetings?\b)/gi,
  project: /(项目|\bprojects?\b)/gi,
};
// i18n-ignore：名词前面不算「点名」的字（指代、动词、客气话）
const PH_TAIL = /(?:那个|这个|那场|这场|这次|那次|这条|那条|这项|那项|该|此|它|这|那|的|个|场|条|项|一下|一个|一场)+$/;
const PH_HEAD = /^(?:请你?|麻烦你?|帮我|帮忙|你帮我|给我|把|将|我要|我想|就是|也就是|那就|就|直接|这个|这场|这次|这项|这条|那个|那场|该|此|当前|本场|本次|删除|删掉|删了|删去|取消|作废|重试|重新处理|重跑|再处理|结项|关闭|接收|接下|接了|领了|更新|标记|完成|做完|开始|移出|拉进|指派|改派|转派|生成|发起|看看|我的|你的|自己的|一下)+/;
const PH_STOP_EN = new Set(['the', 'this', 'that', 'my', 'a', 'an', 'it', 'delete', 'remove', 'cancel', 'retry', 'reprocess', 'close', 'mark', 'update', 'accept', 'assign', 'reassign', 'move', 'please', 'for', 'of', 'to', 'current', 'set', 'change']);

/**
 * 话里在任务 / 会议 / 项目前面点名说的那几个字（「供应商对账任务」→「供应商对账」，「删除季度复盘会议」→「季度复盘」）；
 * 只有指代 / 动词（「这个任务」「删除会议」「把任务转给何静」）返回 ''。
 */
export function objectPhrase(message: string, kind: 'task' | 'meeting' | 'project'): string {
  return objectPhraseSaid(message, kind).core;
}
/** 同上，另给出原话里的说法（带名词：「供应商对账任务」「季度复盘会议」），回答「没找到」时用 */
export function objectPhraseSaid(message: string, kind: 'task' | 'meeting' | 'project'): { core: string; said: string } {
  const t = toHalfWidth(String(message || ''));
  const re = new RegExp(OBJ_NOUN[kind].source, 'gi');
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const before = t.slice(0, m.index);
    if (/^[a-z]/i.test(m[0])) {
      const words = before.trim().split(/\s+/).slice(-4).map((w) => w.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff-]/g, ''));
      let k = words.length;
      while (k > 0 && words[k - 1] && !PH_STOP_EN.has(words[k - 1]!)) k--;
      const own = words.slice(k).filter(Boolean).join(' ');
      if (own) return { core: own, said: `${own} ${m[0]}` };
      continue;
    }
    let p = before.slice(before.search(/[^\s,，。.;；:：!！?？、"'“”「」『』]*$/));
    for (let k = 0; k < 3; k++) p = p.replace(PH_TAIL, '').replace(PH_HEAD, '');
    if (Array.from(p).length >= 2 && /[\u4e00-\u9fffA-Za-z]/.test(p)) return { core: p, said: p + m[0] };
  }
  return { core: '', said: '' };
}

const cjkCount = (x: string): number => (x.match(/[\u4e00-\u9fff]/g) || []).length;
/** 够不够「有区分度」：至少 4 个汉字，或至少 6 个字母数字（「复盘会」「供应商」这种短的不算） */
const distinctive = (x: string): boolean => cjkCount(x) >= 4 || x.replace(/[\u4e00-\u9fff]/g, '').length >= 6;

/**
 * 话和某个名字共有的、有区分度的那一段（「把供应商名录那个任务转给何静」和「更新供应商名录」→「供应商名录」）；
 * 落在 exclude（正在看的那个的名字）里的不算。没有返回 ''。
 */
export function distinctiveOverlap(message: string, name: string, exclude = ''): string {
  const norm = (x: string): string => toHalfWidth(String(x || '')).replace(/\s+/g, '').toLowerCase();
  const a = norm(message);
  const b = norm(name);
  const ex = norm(exclude);
  if (!a || !b) return '';
  let best = '';
  let prev = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array<number>(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] !== b[j - 1]) continue;
      cur[j] = prev[j - 1]! + 1;
      if (cur[j]! <= best.length) continue;
      for (let L = cur[j]!; L > best.length; L--) {
        const sub = b.slice(j - L, j);
        if (!distinctive(sub)) break;
        if (!ex || !ex.includes(sub)) { best = sub; break; }
      }
    }
    prev = cur;
  }
  return best;
}

/** 点名的那几个字是不是在说正在看的那个（「来料检验任务」↔「核对来料检验记录」） */
export function phraseFits(phrase: string, name: string): boolean {
  const p = toHalfWidth(phrase).replace(/\s+/g, '').toLowerCase();
  const n = toHalfWidth(name).replace(/\s+/g, '').toLowerCase();
  if (!p || !n) return false;
  if (n.includes(p)) return true;
  // 共有的一段占了说法的大半
  let best = 0;
  for (let i = 0; i < p.length; i++) for (let j = i + best + 1; j <= p.length; j++) { if (n.includes(p.slice(i, j))) best = j - i; else break; }
  return best >= Math.max(2, Math.ceil(Array.from(p).length * 0.6));
}

export function namedInMessage<T>(message: string, list: readonly T[], nameOf: (x: T) => string, focusedName = ''): T[] {
  const t = String(message || '').replace(/\s+/g, '');
  const pointing = /(这个|这场|这次|这项|这条|该|此|当前|本场|\bthis\b|\bcurrent\b)/i.test(String(message || ''));
  const f = focusedName.replace(/\s+/g, '');
  const hit = list.filter((x) => {
    const n = nameOf(x).replace(/\s+/g, '');
    if (Array.from(n).length < 2 || !t.includes(n)) return false;
    return !(pointing && f && n !== f && f.includes(n));
  });
  const len = (x: T): number => nameOf(x).replace(/\s+/g, '').length;
  return hit.filter((x) => !hit.some((y) => y !== x && len(y) > len(x) && nameOf(y).replace(/\s+/g, '').includes(nameOf(x).replace(/\s+/g, ''))));
}

// i18n-ignore：中文数字（和用户原话比对）
const CN_NUM: Record<string, number> = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function smallNum(x: string): number | null {
  if (/^\d+$/.test(x)) return Number(x);
  // i18n-ignore：中文数字（和用户原话比对）
  if (x === '十') return 10;
  if (/^十[一二三四五六七八九]$/.test(x)) return 10 + (CN_NUM[x[1]!] ?? 0);
  if (/^[一二两三四五六七八九]十[一二三四五六七八九]?$/.test(x)) return (CN_NUM[x[0]!] ?? 0) * 10 + (x[2] ? CN_NUM[x[2]] ?? 0 : 0);
  return CN_NUM[x] ?? null;
}

/** 「推迟一周」「延期 3 天」「提前两天」→ 在 base（YYYY-MM-DD）上加减；说的不是这种返回 '' */
// i18n-ignore：「推迟到 / 改到 / 提前到 + 日期」：改到的那天（原因里的日期不算）
const MOVED_TO = new RegExp(String.raw`(?:推迟|延期|延后|顺延|延|改|提前|挪|调整|调|放)\s*(?:到|至)\s*(${DATE_SRC})`, 'i');
/** 「推迟到下周五，因为明天供应商放假」→ 下周五（不是原因里的「明天」）；没说「改到哪天」返回 '' */
export function movedToDay(message: string, now: number): string {
  const m = MOVED_TO.exec(toHalfWidth(String(message || '')));
  return m ? dayOf(m[1]!, now) : '';
}

// i18n-ignore：成员的加 / 移出（逐句判断）
const MEMBER_REMOVE = /(移出|移除|踢出|去掉|删掉|删除|拿掉|退出|撤出|剔除|\bremove\b|\bkick\b)/i;
const MEMBER_ADD = /(拉进|拉入|拉到|加入|加进|加到|加上|添加|邀请|进来|加|\badd\b|\binvite\b)/i;
/**
 * 模型不可用时从原话里拆出要加 / 要移出的人：按「，；。、然后 / 并且 / 再」分句，每句自己判断是加还是移出；
 * 句子里没说加还是移出的（「把宋佳、高峰移出」拆开后的「把宋佳」）跟后面最近一句说了的走，后面都没说就跟前面的，都没说算加。
 * 差一点的名字（「刘洋洋」）原样给出，让认人时提示「是不是刘洋」。
 */
export function membersSaid(message: string, people: Array<{ id: string; name: string }>, skip = ''): { add: string[]; remove: string[] } {
  const clauses = toHalfWidth(String(message || '')).split(/[,;.!?，；。！？、\n]|然后|并且|而且|同时|另外|再|\band then\b|\bthen\b/i).map((x) => x.trim()).filter(Boolean);
  const rows = clauses.map((c) => {
    const d = peopleSaidDetail(c, people, skip);
    return { verb: MEMBER_REMOVE.test(c) ? 'remove' as const : MEMBER_ADD.test(c) ? 'add' as const : null, names: [...d.hits.map((p) => p.name), ...d.near.map((x) => x.said)] };
  });
  const add: string[] = [];
  const remove: string[] = [];
  rows.forEach((r, k) => {
    const verb = r.verb ?? rows.slice(k + 1).find((x) => x.verb)?.verb ?? rows.slice(0, k).reverse().find((x) => x.verb)?.verb ?? 'add';
    for (const n of r.names) (verb === 'remove' ? remove : add).push(n);
  });
  return { add: [...new Set(add)], remove: [...new Set(remove)] };
}

export function shiftedDue(message: string, base: string): string {
  const t = toHalfWidth(String(message || ''));
  const m = /(推迟|延期|延后|往后|顺延|晚|提前|往前|早)\s*(\d{1,3}|[一二两三四五六七八九十]{1,3})\s*(个)?\s*(天|日|周|星期|礼拜|个月|月)/.exec(t);
  if (!m || !/^\d{4}-\d{2}-\d{2}$/.test(base)) return '';
  const n = smallNum(m[2]!);
  if (!n) return '';
  const unit = m[4]!;
  const sign = /^(提前|往前|早)$/.test(m[1]!) ? -1 : 1;
  const [y, mo, d] = base.split('-').map(Number) as [number, number, number];
  const dt = /月/.test(unit) ? new Date(y, mo - 1 + sign * n, d) : new Date(y, mo - 1, d + sign * n * (/^(周|星期|礼拜)$/.test(unit) ? 7 : 1));
  return ymdOf(dt.getTime());
}

/** 原话里「因为 / 原因是 …」后面的那段（异议原因）；没有返回 '' */
export function reasonOf(message: string): string {
  const m = /(因为|由于|原因是|原因：|原因:|理由是)\s*(.+)$/.exec(String(message || '').trim());
  return m ? m[2]!.replace(/[。.！!]+$/, '').trim().slice(0, 500) : '';
}

/** 建项目、模型不可用时：项目名 = 引号里的 / 「叫 …」后面的 / 去掉命令词后第一句（去掉结尾的「项目」） */
export function projectNameFallback(message: string): string {
  const t = String(message || '').replace(/\s+/g, ' ').trim();
  const q = /[「“"『]([^」”"』]{2,60})[」”"』]/.exec(t);
  if (q) return q[1]!.trim();
  const named = /(叫做?|名为|名叫|名字是|名称是|命名为)\s*([^，,。;；]{2,60})/.exec(t);
  const raw = named ? named[2]! : t.replace(/^(请|麻烦|帮我|帮忙|你帮我|给我)?\s*(新建|创建|新增|建立|建|添加|加|开)\s*(一个|个)?\s*(新的?)?\s*/, '').split(/[，,。;；]/)[0]!;
  return raw.replace(/^(项目)\s*[:：]?\s*/, '').replace(/的?项目$/, '').trim().slice(0, 100);
}

/** 话里出现的在职同事（名字原样出现、至少两个字），可去掉某段文字里的（任务名里的人名不算） */
export function peopleSaid(message: string, people: Array<{ id: string; name: string }>, skip = ''): Array<{ id: string; name: string }> {
  return peopleSaidDetail(message, people, skip).hits;
}
/**
 * 原话里说到的人：名字后面是名字的边界才算（「刘洋明天」是刘洋，「刘洋洋」「刘洋明」不是）；
 * 只包含了某人名字的说法记进 near（said 是原话里的说法，suggest 是像的那位），让卡片上提示「是不是某某」。
 */
export function peopleSaidDetail<P extends { id: string; name: string }>(message: string, people: P[], skip = ''): { hits: P[]; near: Array<{ said: string; suggest: string }> } {
  let t = String(message || '').replace(/\s+/g, '');
  const k = String(skip || '').replace(/\s+/g, '');
  if (k) t = t.split(k).join(' ');
  return namesInText(t, people);
}
