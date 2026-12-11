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
import type { AssistSeg } from './assist';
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
  revise_plan: { name: 'revise_plan', use: 'change the task list of the execution plan the user is looking at (add, remove, merge or split tasks, change departments, people, due dates, deliverables).' },
  plan_support: { name: 'plan_support', use: 'generate the AI analysis suggestions for the tasks in the execution plan.' },
  revise_summary: { name: 'revise_summary', use: 'change the project summary report the user is looking at.' },
  nudge: { name: 'nudge', use: 'remind (chase) people who have not yet done something the user is waiting for (see the follow-up list in the context).', args: '{ "item": <follow-up ref F1, F2 …> }' },
  dispatch_plan: { name: 'dispatch_plan', use: 'confirm the execution plan and send the tasks out to the people.' },
  link_meeting_projects: { name: 'link_meeting_projects', use: 'change which projects the meeting the user is looking at belongs to.', args: '{ "projects": [<project refs P1, P2 … the meeting should belong to after the change; [] = none>] }' },
  confirm_speech: { name: 'confirm_speech', use: 'confirm the user\'s own speech in the meeting the user is looking at (the user says it is correct / confirms it).' },
  approve_minutes: { name: 'approve_minutes', use: 'approve (final review) the minutes of the meeting the user is looking at, which locks and finalizes them.' },
  review_progress: { name: 'review_progress', use: 'approve or reject the progress update waiting for review on the task the user is looking at.', args: '{ "decision": "approve" | "reject", "reason": <why, when rejecting; "" if the user did not say> }' },
  handle_objection: { name: 'handle_objection', use: 'handle the open objection on the task the user is looking at (see the objection in the context).', args: '{ "decision": <one of the decisions listed for the objection in the context>, "note": <the user\'s comment or reason; "" if none> }' },
  link_task: { name: 'link_task', use: 'change which project or meeting the task the user is looking at belongs to.', args: '{ "project": <project ref P1 …, "" = no project, omit = keep>, "meeting": <meeting ref M1 …, "" = no meeting, omit = keep> }' },
};

const Q_START = /^(谁|什么|哪|几|多少|怎么|为什么|为啥|是否|有没有|有哪些|是不是|能不能|会不会|请问|what|who|which|when|where|why|how|is |are |do |does |did |can |could |should |will )/i;
const Q_END = /[?？]\s*$|(吗|呢|没有|么)[。.]?\s*$/;
export function looksLikeQuestion(text: string): boolean {
  const t = String(text || '').trim();
  return Q_START.test(t) || Q_END.test(t);
}

const EDIT_VERB = /(改|换成|替换|合并|拆成|拆分|删|去掉|加上|加一|补上|补充|调整|重写|缩短|精简|写短|写长|移到|挪到|\bchange\b|\breplace\b|\bmerge\b|\bsplit\b|\bremove\b|\bdelete\b|\badd\b|\brewrite\b|\bshorten\b|\bmove\b|\brename\b)/i;

/**
 * 关键词兜底（模型不可用、或挑了不能用的本事时）：只在 available 里挑，挑不出返回 null。
 * 顺序：动作（催办 / 下发 / 分析建议）→ 明确对象的修改（发言 / 摘要议题 / 方案 / 报告）→ 只有一个能改的就是它 → 问答。
 */
export function heuristicTool(message: string, available: readonly MmAssistTool[]): MmAssistTool | null {
  const t = String(message || '').trim();
  const has = (x: MmAssistTool): boolean => available.includes(x);
  const question = looksLikeQuestion(t);
  if (!question) {
    if (has('nudge') && /(催|提醒一下|\bnudge\b|\bchase\b|\bremind\b)/i.test(t)) return 'nudge';
    if (has('dispatch_plan') && /(下发|派发|确认方案|\bdispatch\b|send (the )?tasks)/i.test(t)) return 'dispatch_plan';
    if (has('confirm_speech') && /(确认|没问题|无误|\bconfirm)/i.test(t) && /(发言|我说的|我的话|\bspeech|\bwhat i said)/i.test(t)) return 'confirm_speech';
    if (has('approve_minutes') && /(终审|定稿|审核通过|审批通过|通过纪要|纪要.*通过|\bapprove|\bfinali[sz]e)/i.test(t)) return 'approve_minutes';
    if (has('handle_objection') && /(异议|采纳|驳回|接受驳回|提交裁决|裁决|维持原|按异议|\bobjection|\badopt|\barbitrat|\bescalate)/i.test(t)) return 'handle_objection';
    if (has('review_progress') && /(通过|批准|同意|驳回|退回|不通过|\bapprove|\breject)/i.test(t)) return 'review_progress';
    if (has('plan_support') && /(分析建议|支持建议|\bsuggestions?\b)/i.test(t)) return 'plan_support';
    if (has('link_meeting_projects') && /(关联|挂到|挂在|归到|\blink\b)/.test(t) && /项目|\bproject/i.test(t)) return 'link_meeting_projects';
    if (has('link_task') && /(关联|挂到|挂在|归到|\blink\b)/i.test(t)) return 'link_task';
    if (EDIT_VERB.test(t)) {
      if (has('revise_transcript') && /(发言|原话|原文|转写|识别|错字|听错|\btranscript\b|\bwording\b|\btypo)/i.test(t)) return 'revise_transcript';
      if (has('revise_minutes') && /(摘要|议题|纪要|\bsummary\b|\btopics?\b|\bminutes\b)/i.test(t)) return 'revise_minutes';
      if (has('revise_plan') && /(任务|方案|部门|截止|完成时间|交付|下发给|\btasks?\b|\bplan\b|\bdue\b)/i.test(t)) return 'revise_plan';
      if (has('revise_summary') && /(报告|总结|章节|\breport\b|\bsection\b)/i.test(t)) return 'revise_summary';
      const editors = (['revise_transcript', 'revise_minutes', 'revise_plan', 'revise_summary'] as const).filter(has);
      if (editors.length === 1) return editors[0]!;
      if (has('revise_transcript') && literalReplacePair(t)) return 'revise_transcript';
    }
  }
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
 * 返回 tool='none'：模型明确说哪个都做不了。viaModel=false：用的是关键词兜底。
 */
export async function routeAssist(i: {
  message: string; history: string; context: string; tools: MmAssistTool[]; llm: MmLlm;
}): Promise<{ tool: MmAssistTool | 'none'; args: Record<string, unknown>; viaModel: boolean }> {
  const tools = uniq(i.tools);
  const fallback = (): { tool: MmAssistTool | 'none'; args: Record<string, unknown>; viaModel: boolean } =>
    ({ tool: heuristicTool(i.message, tools) ?? 'none', args: {}, viaModel: false });
  if (!tools.length) return { tool: 'none', args: {}, viaModel: false };
  // 只有一样能用时不问模型；能问这场会议也能问全部时交给模型分（一句话说不清是问哪个；模型不可用时关键词兜底也会分）
  if (tools.length === 1) {
    return { tool: heuristicTool(i.message, tools) ?? tools[0]!, args: {}, viaModel: false };
  }
  const j = await askJson(i.llm, assistRoutePrompt({
    tools: tools.map((x) => TOOL_SPECS[x]), context: i.context, history: i.history, message: String(i.message || '').slice(0, 500),
  }), ROUTE_TIMEOUT_MS);
  if (!j) return fallback();
  const tool = String(j.tool ?? '').trim();
  const args = j.args && typeof j.args === 'object' && !Array.isArray(j.args) ? j.args as Record<string, unknown> : {};
  if (tool === 'none') return { tool: 'none', args: {}, viaModel: true };
  if ((tools as string[]).includes(tool)) return { tool: tool as MmAssistTool, args, viaModel: true };
  return fallback();
}

// ─── 审核进度 / 处理异议：通过还是驳回（2.6.0）────────────────────────────

const REJECT_WORDS = /(驳回|退回|不通过|不同意|不批|打回|\breject|\bdecline|\bdeny)/i;
const APPROVE_WORDS = /(通过|批准|同意|可以|没问题|\bapprove|\baccept\b|\bok\b)/i;

/** 审核进度：模型给的 decision 优先，没给按话里的词；分不出来 null（让人说清楚） */
export function progressDecision(message: string, args: Record<string, unknown>): 'approve' | 'reject' | null {
  const d = String(args.decision ?? '').trim().toLowerCase();
  if (d === 'approve' || d === 'reject') return d;
  const t = String(message || '');
  if (REJECT_WORDS.test(t)) return 'reject';
  if (APPROVE_WORDS.test(t)) return 'approve';
  return null;
}

export type ObjectionStage = 'review' | 'dept_reply' | 'arbitration';
export type ObjectionDecision = 'adopt' | 'reject' | 'accept' | 'escalate' | 'keep' | 'adjust';
/** 每个环节能选的两种处理 */
export const OBJECTION_DECISIONS: Record<ObjectionStage, readonly [ObjectionDecision, ObjectionDecision]> = {
  review: ['adopt', 'reject'], dept_reply: ['accept', 'escalate'], arbitration: ['keep', 'adjust'],
};

/** 处理异议：只认这个环节能选的；模型给的优先，没给按话里的词；分不出来 null */
export function objectionDecision(message: string, stage: ObjectionStage, args: Record<string, unknown>): ObjectionDecision | null {
  const allowed = OBJECTION_DECISIONS[stage];
  const d = String(args.decision ?? '').trim().toLowerCase() as ObjectionDecision;
  if (allowed.includes(d)) return d;
  const t = String(message || '');
  if (stage === 'review') {
    if (REJECT_WORDS.test(t)) return 'reject';
    if (/(采纳|同意|接受|按.*(建议|异议)|\badopt|\baccept)/i.test(t)) return 'adopt';
  } else if (stage === 'dept_reply') {
    if (/(裁决|上报|升级|不接受|不同意|\bescalate|\barbitrat)/i.test(t)) return 'escalate';
    if (/(接受|认可|同意|算了|\baccept)/i.test(t)) return 'accept';
  } else {
    if (/(维持|按原|原方案|不调整|不改|\bkeep)/i.test(t)) return 'keep';
    if (/(调整|按异议|采纳|同意|\badjust|\badopt)/i.test(t)) return 'adjust';
  }
  return null;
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
