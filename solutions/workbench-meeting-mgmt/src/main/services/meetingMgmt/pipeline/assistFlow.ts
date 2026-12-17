/**
 * 会议助手懂流程（2.14.0，用户 2026-12-17「加上操作页面的能力，我还需要你理解流程」）：纯函数，不碰存储。
 *
 * 一场会议的流程：上传会议文件 → 转写整理 → 指认发言人 → 发言人确认 → 主持人终审 → 决定是否生成任务
 *   → 指定任务负责人 → 任务负责人确认方案并下发 → 已派发（或「无需生成任务」直接结束）。
 *
 *   - flowStep / flowStepLabel / flowNowText：这场会现在在哪一步、在等谁（「这场会议现在在哪一步」「在等谁」这类话直接答）；
 *   - flowStepSaid：一句话说的是流程里的哪一步（「生成任务」「指定刘延泽为任务负责人」）；
 *   - flowNotNowText：说的那一步现在做不了（已经过了 / 还没到 / 该别人做）时说清楚，而不是拿会议原话去答
 *     （用户截图：在「方案」这一步说「生成任务」，回成「会议记录中没有提到要生成哪些具体任务」）；
 *   - pageOpSaid：一句话说的是页面上哪个按钮（最长的说法优先，「不需要生成任务」不会认成「生成任务」）；
 *   - flowContextEn：给路由模型看的流程说明（英文，模型看的）。
 *
 * 这里的中文正则（「生成任务」「任务负责人」「终审」…）是拿去和用户原话比对的模式，不是界面文案。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmAssistPageOp, MmMeetingStatus } from '../../../../shared/meetingMgmt/types';
import { toHalfWidth } from './assist';

export type FlowStep = 'upload' | 'process' | 'speakers' | 'confirm' | 'review' | 'decide' | 'owner' | 'plan_confirm' | 'dispatched' | 'ended';
/** 流程顺序（ended = 选了「无需生成任务」，排在「决定」之后） */
const ORDER: FlowStep[] = ['upload', 'process', 'speakers', 'confirm', 'review', 'decide', 'owner', 'plan_confirm', 'dispatched'];
const rank = (s: FlowStep): number => (s === 'ended' ? ORDER.indexOf('decide') + 0.5 : ORDER.indexOf(s));

export function flowStep(status: MmMeetingStatus | string): FlowStep {
  switch (status) {
    case 'pending_upload': return 'upload';
    case 'processing': case 'failed': return 'process';
    case 'pending_assign': return 'speakers';
    case 'pending_confirm': return 'confirm';
    case 'pending_review': return 'review';
    case 'finalized': return 'decide';
    case 'ended': return 'ended';
    case 'pending_owner': return 'owner';
    case 'plan_confirm': return 'plan_confirm';
    case 'dispatched': return 'dispatched';
    default: return 'upload';
  }
}

export function flowStepLabel(s: FlowStep): string {
  switch (s) {
    case 'upload': return i18nT('上传会议文件');
    case 'process': return i18nT('转写整理');
    case 'speakers': return i18nT('指认发言人');
    case 'confirm': return i18nT('发言人确认');
    case 'review': return i18nT('主持人终审');
    case 'decide': return i18nT('决定是否生成任务');
    case 'owner': return i18nT('指定任务负责人');
    case 'plan_confirm': return i18nT('确认方案并下发');
    case 'dispatched': return i18nT('已派发');
    case 'ended': return i18nT('会议已结束');
  }
}

/** 页面上这一步在哪个环节页签（环节条上的字） */
export function flowStageTab(s: FlowStep): string {
  if (s === 'upload' || s === 'process' || s === 'speakers') return i18nT('上传处理');
  if (s === 'confirm') return i18nT('发言确认');
  if (s === 'review' || s === 'decide' || s === 'ended') return i18nT('终审定稿');
  if (s === 'owner' || s === 'plan_confirm') return i18nT('方案');
  return i18nT('已派发');
}

export interface FlowFacts {
  status: MmMeetingStatus | string;
  isHost: boolean;
  hostName: string;
  /** 任务负责人（方案确认那一步等的人） */
  ownerNames: string[];
  isPlanOwner: boolean;
  /** 发言确认：确认了几位 / 一共几位；我自己还没确认 */
  confirmDone: number;
  confirmTotal: number;
  myConfirmPending: boolean;
  /** 我是发言人、已经确认过自己的发言 */
  myConfirmed?: boolean;
  /** 处理失败的原因（一句话） */
  failedReason?: string;
}

/** 这一步现在在等什么（一句话，不带句号） */
export function flowNowText(f: FlowFacts): string {
  const host = f.isHost ? i18nT('你') : i18nT('主持人{name}', { name: f.hostName || '-' });
  const owners = f.isPlanOwner ? i18nT('你') : (f.ownerNames.join(i18nT('、')) || '-');
  switch (f.status) {
    case 'pending_upload': return i18nT('等{who}上传会议文件', { who: host });
    case 'processing': return i18nT('正在转写、识别发言人、整理纪要，完成后通知发言人确认');
    case 'failed': return f.failedReason
      ? i18nT('处理失败（{why}），等{who}重新处理或换文件', { why: f.failedReason, who: host })
      : i18nT('处理失败，等{who}重新处理或换文件', { who: host });
    case 'pending_assign': return i18nT('有发言人没认出来，等{who}指认', { who: host });
    case 'pending_confirm': return f.myConfirmPending
      ? i18nT('发言人正在确认自己的发言（{a}/{b}），你的还没确认', { a: f.confirmDone, b: f.confirmTotal })
      : i18nT('发言人正在确认自己的发言（{a}/{b}），全部确认后交主持人终审', { a: f.confirmDone, b: f.confirmTotal });
    case 'pending_review': return i18nT('发言人都已确认，等{who}终审纪要', { who: host });
    case 'finalized': return i18nT('纪要已定稿，等{who}决定要不要生成任务', { who: host });
    case 'ended': return i18nT('选了「无需生成任务」，会议已结束');
    case 'pending_owner': return i18nT('执行方案已经生成，等{who}指定任务负责人', { who: host });
    case 'plan_confirm': return i18nT('等任务负责人{who}确认方案并下发', { who: owners });
    case 'dispatched': return i18nT('任务已经派发，进度在「任务」里跟进');
    default: return '';
  }
}

/** 「这场会议现在在「方案」这一步：执行方案已经生成，等你指定任务负责人。」 */
export function flowReplyText(f: FlowFacts, canDo: string[] = []): string {
  const s = flowStep(f.status);
  const head = i18nT('这场会议现在在「{step}」这一步：{now}。', { step: flowStepLabel(s), now: flowNowText(f) });
  return canDo.length ? head + i18nT('你现在可以：{list}。', { list: canDo.join(i18nT('、')) }) : head;
}

// i18n-ignore：一句话说的是流程里的哪一步（和用户原话比对）
const STEP_WORDS: Array<[FlowStep, RegExp]> = [
  ['decide', /(生成任务|拆成?任务|生成(执行)?方案|无需生成|不(需要|用|要)?生成任务|generate (the )?(tasks|plan)|\bno tasks\b)/i],
  ['owner', /(任务负责人|方案负责人|指定负责人|指定.{1,16}(为|当|做|作为)负责人|让.{1,16}(当|做)负责人|\btask owners?\b|\bplan owners?\b)/i],
  ['plan_confirm', /(确认方案|方案.{0,4}确认|确认并下发|下发方案|方案.{0,4}下发|\bconfirm (the )?plan\b|\bdispatch\b)/i],
  ['review', /(终审|定稿|审核通过|通过纪要|纪要.{0,4}通过|\bapprove (the )?minutes\b|\bfinal review\b)/i],
  ['confirm', /(确认.{0,6}发言|发言.{0,4}确认|\bconfirm (my )?speech\b)/i],
  ['speakers', /(指认发言人|更正发言人|认.{0,2}发言人|\bidentify (the )?speakers\b)/i],
  ['process', /(重新处理|重试|再处理一下|\bretry\b|\breprocess\b)/i],
  ['upload', /(上传|传文件|换文件|选文件|\bupload\b)/i],
];
const NOT_A_STEP = /(分析建议|支持建议|\bsuggestions?\b)/i;

export function flowStepSaid(message: string): FlowStep | null {
  const t = toHalfWidth(String(message || '')).trim();
  if (!t || NOT_A_STEP.test(t)) return null;
  for (const [s, rx] of STEP_WORDS) if (rx.test(t)) return s;
  return null;
}

// i18n-ignore：说法前面紧挨着「别 / 先不 / 暂时不…」，或后面跟着「之前先等等 / 先缓缓 / 再说」：是先不要做（「先别生成任务」「生成任务之前先等等」）
const NEG_BEFORE = /(别|不要|不用|先不|暂不|暂时不|不急着?|甭|\bdon'?t\b|\bnot\b)\s*(急着|着急|去|点|做)?\s*$/i;
const HOLD_AFTER = /^\s*(之前|以前|前)?\s*[，,]?\s*(先|请)?\s*(等等|等一下|等一等|等会儿?|缓一缓|缓缓|别急|再说)/;
function negatedAt(t: string, at: number, len: number): boolean {
  return NEG_BEFORE.test(t.slice(Math.max(0, at - 8), at)) || HOLD_AFTER.test(t.slice(at + len));
}

/** 说到流程里的那一步，却是叫先别做（「先别生成任务」「生成任务之前先等等」） */
export function flowStepHeld(message: string): boolean {
  const t = toHalfWidth(String(message || '')).trim();
  if (!t || NOT_A_STEP.test(t)) return false;
  for (const [, rx] of STEP_WORDS) {
    const m = rx.exec(t);
    if (m) return negatedAt(t, m.index, m[0].length);
  }
  return false;
}

// i18n-ignore：问这场会走到哪了 / 在等谁 / 接下来该干什么（问流程，不是问会上说了什么）
const ASKS_FLOW = /(到哪一?步|哪一步了|哪个环节|什么环节|卡在哪|卡住了|在等谁|等谁|该谁(处理|操作|做)|轮到谁|轮到我|流程(走到|到)?哪|处理到哪|进行到哪|走到哪|接下来(该|要)?(做|干)什么|下一步(该|要)?(做|干)什么|我(现在)?(该|要|能|可以)(做|干)什么|\bwhat('s| is) next\b|\bwhich step\b|\bwho is it waiting\b|\bwhat should i do\b)/i;
export function asksFlow(message: string): boolean {
  return ASKS_FLOW.test(toHalfWidth(String(message || '')).trim());
}

/**
 * 说的那一步现在做不了：已经过了 / 还没到 / 该别人做 / 要先切到那个环节。
 * here = 这一步就是现在这步、这个人也能做，只是页面上没有那个按钮（没打开那个环节）。
 */
export function flowNotNowText(said: FlowStep, f: FlowFacts, o: { mine: boolean } = { mine: false }): string {
  const now = flowStep(f.status);
  const step = flowStepLabel(said);
  const where = flowReplyText(f);
  if (said === now || (said === 'process' && f.status === 'failed')) {
    if (said === 'confirm' && f.myConfirmed && !f.myConfirmPending) return i18nT('你已经确认过自己的发言了。') + where;
    if (o.mine) return i18nT('「{step}」现在就该你做：打开这场会议的「{tab}」环节再说一遍，我来点。', { step, tab: flowStageTab(said) }) + where;
    return i18nT('「{step}」这一步不是由你来做。', { step }) + where;
  }
  // 「无需生成任务」结束的会议：后面几步都不会有了
  if (now === 'ended' && rank(said) > rank('decide')) return i18nT('这场会议选了「无需生成任务」，没有「{step}」这一步了。', { step }) + where;
  if (rank(said) < rank(now)) return i18nT('「{step}」这一步已经过了。', { step }) + where;
  return i18nT('还没到「{step}」这一步。', { step }) + where;
}

/** 给路由模型看的流程说明（英文，模型可见） */
export function flowContextEn(status: MmMeetingStatus | string): string {
  const now = flowStep(status);
  const en: Record<FlowStep, string> = {
    upload: 'upload the meeting files (host)', process: 'transcribe and organize (automatic; host retries if it failed)',
    speakers: 'host identifies unknown speakers', confirm: 'every speaker confirms their own speech', review: 'host final review of the minutes',
    decide: 'host decides: generate tasks (AI drafts an execution plan) or no tasks (meeting ends)', owner: 'host assigns task owner(s) for the plan',
    plan_confirm: 'a task owner confirms the plan, tasks are dispatched to departments', dispatched: 'tasks dispatched', ended: 'ended without tasks',
  };
  return `Meeting workflow: ${ORDER.map((s) => en[s]).join(' -> ')}. Current step: ${en[now]}.`;
}

// ─── 页面上的按钮 ──────────────────────────────────────────────────────────

/** 后台收到的按钮（界面带来的，先清洗） */
export function pageOpsFrom(v: unknown): MmAssistPageOp[] {
  if (!Array.isArray(v)) return [];
  const s = (x: unknown, max: number): string => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  const out: MmAssistPageOp[] = [];
  for (const x of v.slice(0, 12)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const id = s(o.id, 120);
    const label = s(o.label, 30);
    if (!id || !label || out.some((y) => y.id === id)) continue;
    const say = Array.isArray(o.say) ? o.say.map((w) => s(w, 24)).filter((w) => w.length >= 2).slice(0, 12) : [];
    out.push({ id, label, button: s(o.button, 30) || label, desc: s(o.desc, 200), say, people: o.people === true });
  }
  return out;
}

/** 一句话说的是哪个按钮：说法（按钮名 + say）在话里出现，最长的那个；没有、或是叫先别点（「先别生成任务」）返回 null */
export function pageOpSaid<T extends Pick<MmAssistPageOp, 'label' | 'say' | 'button'>>(message: string, ops: readonly T[]): T | null {
  const t = toHalfWidth(String(message || '')).trim().toLowerCase();
  if (!t) return null;
  let best: T | null = null;
  let len = 0;
  let at = -1;
  for (const op of ops) {
    for (const w of [op.label, ...(op.say ?? [])]) {
      const k = toHalfWidth(String(w || '')).trim().toLowerCase();
      if (k.length >= 2 && k.length > len && t.includes(k)) { best = op; len = k.length; at = t.indexOf(k); }
    }
  }
  return best && negatedAt(t, at, len) ? null : best;
}
