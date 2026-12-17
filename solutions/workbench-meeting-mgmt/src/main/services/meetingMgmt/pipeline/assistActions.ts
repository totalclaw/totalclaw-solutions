/**
 * 统一会议助手「办事」的纯函数（2.13.0，用户 2026-12-16：「创建一个新任务给刘延泽去吃饭」被回成「我无法创建任务」——
 * 「但是应该是能做的，你改一下」）：不碰存储、不改数据。
 *
 *   - isWriteRequest / heuristicActionTool：一句话是不是要办事、要办哪一件（模型不可用时的关键词兜底）；
 *   - unsupportedReason：确实做不了的事（看板统计、直接改截止日、删项目…）说清楚为什么、该怎么办；
 *   - taskSpans* / dueOf / matchDept / matchPerson：把原话里的任务名、人名、日期、部门对成 task.create 要的字段。
 * 谁能办、办什么，一律由 service 按原来手动操作的同一套判断算（这里只认话）。
 *
 * 这里的中文正则（「新建」「派给」「删掉」「结项」…）是拿去和用户原话比对的模式，不是界面文案。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmAssistTool } from '../../../../shared/meetingMgmt/types';
import { matchPeople, parseTimePhrase, toHalfWidth } from './assist';
import { guardNumbers, allowedNumbers } from './util';

// ─── 是不是要办事 ──────────────────────────────────────────────────────────

const Q_START = /^(谁|什么|哪|几|多少|怎么|为什么|为啥|是否|有没有|有哪些|是不是|会不会|请问|what|who|which|when|where|why|how|is |are |do |does |did |should |will )/i;
const Q_END = /[?？]\s*$|(吗|呢|没有|么)[。.]?\s*$/;
/** 客气的请求（「能不能帮我…吗」「可以…吗」「帮我…」）不算提问 */
const POLITE = /^(请|麻烦|帮我|帮忙|你帮我|给我|能不能|能否|可以|可不可以|你能|你可以|please\b|can you\b|could you\b|would you\b)/i;
// i18n-ignore：要办事的动词（和用户原话比对）
const ACTION_VERB = /(新建|创建|新增|建(一|个|立|场|任务|会议|项目)|新(的)?(任务|会议|项目)|开(一|个)(会|场)|约(个|一个|一场)?会|添加|加(一|个)|安排|派(给|个|一|了)|指派|分派|转给|交给|改派|转派|接收|接下|接了|领了|更新进度|进度(改|更新|报|填|到|是)|做完|完成了|已完成|标记完成|搞定|删|移出|移除|踢出|拉.{0,8}进|加.{0,8}(成员|进项目|到项目|进来)|结项|关闭项目|重试|重新处理|重跑|再处理|汇总报告|进度报告|周报|申请|延期|推迟|延后|提前|改|换成|调整|催|下发|确认|通过|驳回|关联|挂到|上传|发送|发给|通知|重新转写|重转|\bcreate\b|\bnew\b|\badd\b|\bassign\b|\bdelete\b|\bremove\b|\bclose\b|\bretry\b|\bchange\b|\bset\b|\bupdate\b|\bmark\b|\baccept\b|\bmove\b|\bpostpone\b|\bsend\b|\bupload\b)/i;

/** 「告诉我 / 列出 / 看看 / 查一下…」开头的是要看东西，不是办事（话里带「确认」「完成」也一样） */
const READ_LEAD = /^(请|麻烦)?\s*(帮我|给我)?\s*(告诉我|我想知道|想知道|我想看|想看看|列出|列一下|列个|看看|看一下|看下|查一下|查查|查下|查询|找一下|找找|统计一下|统计下|汇总一下|说说|讲讲|总结一下|show\b|list\b|tell me\b|find\b)/i;

/** 句中的疑问词（「最近删除了哪些会议」不带问号也是在问） */
const Q_ANY = /(哪些|哪个|哪场|哪位|哪天|哪儿|几个|几场|几项|多少|是否|有没有|为什么|怎么样|\bwhich\b|\bhow many\b)/i;

/** 话像不像在提问（和 assistChat.looksLikeQuestion 同一口径，但「可以 / 能不能」开头的客气请求不算） */
function questionShaped(t: string): boolean {
  return Q_START.test(t) || Q_END.test(t) || Q_ANY.test(t);
}

/** 这句话是要办事 / 要改东西（不是问问题）。「能不能帮我建个任务？」算办事；「哪些任务完成了？」不算 */
export function isWriteRequest(text: string): boolean {
  const t = String(text || '').trim();
  if (!t || !ACTION_VERB.test(t) || READ_LEAD.test(t)) return false;
  if (!questionShaped(t)) return true;
  return POLITE.test(t) || /(帮我|帮忙)/.test(t);
}

// ─── 关键词兜底：要办哪一件 ────────────────────────────────────────────────

const CREATE_VERB = /(新建|创建|新增|建(一|个|立|场|任务|会议|项目)|新(的)?(任务|会议|项目)|开(一|个)(会|场)|约(个|一个|一场)?会|安排(一|个)?场?会|添加|加(一|个)(新的?)?(任务|会议|项目)|\bcreate\b|\bnew\b|\badd (a|an)\b)/i;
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
  const t = toHalfWidth(String(message || '')).trim();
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
  if (TASK_WORD.test(t) && /(删除|删掉|删了|取消|作废|\bdelete\b|\bcancel\b)/i.test(t)) return ['task_delete', i18nT('任务不能直接删除：执行人对任务提异议后，任务负责人复核（或项目负责人裁决）时可以删除该任务。')];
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
  /** 下发给谁（原话里的名字） */
  assignee: string;
  /** 截止日期的原话（「周五前」「12月20日」） */
  due: string;
  dept: string;
  project: string;
  standard: string;
}

const s = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** 路由模型给的 args（只认原话里的词，见 TOOL_SPECS.create_task） */
export function taskSpansFromArgs(args: Record<string, unknown>): TaskSpans {
  return { title: s(args.title, 80), assignee: s(args.assignee, 40), due: s(args.due, 40), dept: s(args.dept, 40), project: s(args.project, 60), standard: s(args.standard, 500) };
}

// i18n-ignore：日期说法（从任务名里去掉）
const DUE_WORDS = /(在|于|到)?\s*(\d{4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*[日号]?|\d{1,2}\s*月\s*\d{1,2}\s*[日号]?|[一二三四五六七八九十]{1,2}月[一二三四五六七八九十]{1,3}[日号]?|大后天|后天|明天|今天|今晚|明晚|下下?(个)?\s*(周|星期|礼拜)\s*[一二三四五六日天1-7]|(本|这)(个)?\s*(周|星期|礼拜)\s*[一二三四五六日天1-7]|(周|星期|礼拜)\s*[一二三四五六日天1-7]|月底|周末|下周|本周|这周)\s*(之前|以前|前|为止)?\s*(完成|做完|交|搞定|弄好)?/g;
const LEAD_CMD = /^(请|麻烦|帮我|帮忙|你帮我|给我)?\s*(新建|创建|新增|建立|建|添加|加|安排|布置|派)?\s*(一个|一条|一项|个|条|项)?\s*(新的?)?\s*(任务|待办)?\s*[:：，,]?\s*/;

/** 模型不可用时：按原话拆。人名只认组织里在职的人（名字原样出现在话里），任务名 = 去掉命令、人名、日期后剩下的 */
export function taskSpansFallback(message: string, people: Array<{ id: string; name: string }>): TaskSpans {
  const raw = String(message || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  const said = peopleSaid(raw, people);
  // 话里有几个人：优先「给 / 让 / 派给 / 交给 / 叫」后面紧跟的那位
  const lead = said.filter((p) => new RegExp(`(给|让|派给|交给|叫|安排)\\s*${p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(raw));
  const who = (lead.length ? lead : said).sort((a, b) => b.name.length - a.name.length)[0];
  let title = raw;
  if (who) {
    const n = who.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    title = title.replace(new RegExp(`(派给|交给|给|让|叫|安排)?\\s*${n}\\s*(去|来|做|负责|处理|跟进|完成)?`, 'g'), ' ');
  }
  const dueHit = raw.match(DUE_WORDS)?.[0] ?? '';
  title = title.replace(DUE_WORDS, ' ').replace(LEAD_CMD, '').replace(/^(去|来|做|负责)/, '')
    .replace(/^[\s:：，,。.、]+|[\s:：，,。.、！!]+$/g, '').replace(/\s{2,}/g, ' ').trim();
  return { title: title.slice(0, 80), assignee: who?.name ?? '', due: dueHit.trim(), dept: '', project: '', standard: '' };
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
/** 建任务没说截止日期时：一周后（和「新建任务」对话框的默认一样） */
export const DEFAULT_DUE_DAYS = 7;

/**
 * 截止日期：先认模型摘出来的那几个字，认不出再从整句里认；只认说了哪天的（只说几点不算）。
 * 没说 / 认不出 / 早于今天 → 一周后，并写一句提示。
 */
export function dueOf(words: string, message: string, now: number): { due: string; hint: string } {
  const today = ymdAfter(now, 0);
  const fallback = ymdAfter(now, DEFAULT_DUE_DAYS);
  const p = (words ? parseTimePhrase(words, now) : null) ?? parseTimePhrase(message, now);
  if (!p || !p.dayGiven) return { due: fallback, hint: i18nT('没说截止日期，先按一周后（{d}）填的，请核对', { d: fallback }) };
  const d = ymdOf(p.time);
  if (d < today) return { due: fallback, hint: i18nT('说的截止日期 {a} 已经过了，先按一周后（{d}）填的，请核对', { a: d, d: fallback }) };
  return { due: d, hint: '' };
}

/** 一个日期说法 → YYYY-MM-DD（只认说了哪天的）；认不出 '' */
export function dayOf(words: string, now: number): string {
  const p = words ? parseTimePhrase(words, now) : null;
  return p?.dayGiven ? ymdOf(p.time) : '';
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
 * 说的人名 → 在职的人：先按名字（matchPeople：完全一致 → 开头一致 → 互相包含 → 「林总」「小林」按姓），
 * 再按企业微信账号 / 人员 id（英文、不分大小写）。返回对上的 id，或没对上 / 同名的原因。
 */
export function matchPerson(
  said: string, people: Array<{ id: string; name: string; wecomUserId?: string }>, meId: string,
): { id: string | null; ambiguous: boolean } {
  const x = String(said || '').trim();
  if (!x) return { id: null, ambiguous: false };
  const r = matchPeople([x], people, meId);
  if (r.ids.length === 1) return { id: r.ids[0]!, ambiguous: false };
  if (r.ambiguous.length) return { id: null, ambiguous: true };
  if (/^[a-z0-9._-]+$/i.test(x)) {
    const low = x.toLowerCase();
    const hit = people.filter((p) => p.id.toLowerCase() === low || (p.wecomUserId || '').toLowerCase() === low);
    if (hit.length === 1) return { id: hit[0]!.id, ambiguous: false };
  }
  return { id: null, ambiguous: false };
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
  let t = String(message || '').replace(/\s+/g, '');
  const k = String(skip || '').replace(/\s+/g, '');
  if (k) t = t.split(k).join(' ');
  const hit = people.filter((p) => { const n = p.name.replace(/\s+/g, ''); return Array.from(n).length >= 2 && t.includes(n); });
  // 「刘洋」和「刘洋洋」都在话里时只认长的
  return hit.filter((p) => !hit.some((q) => q !== p && q.name.length > p.name.length && q.name.includes(p.name)));
}
