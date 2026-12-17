/**
 * 会议智能管理 · 智能体助手（2.2.0 assist.*）：纯函数 + 模型调用，不碰存储、不改数据。
 *
 * 规矩（shared/meetingMgmt/types.ts「2.2.0 智能体助手」）：
 *   - 只出草稿 / 建议；数字、日期、排序由代码算，模型只写叙述。
 *   - 引用会议原话：段落必须是给模型的那几段之一（按 #序号 找回 id），引用的话要能在那一段原文里逐字找到
 *     （比较前去掉空白和标点、全角转半角），找不到的引用丢掉。模型返回的任务 / 部门编号必须是给过的。
 *   - 叙述里材料没有的数字整句删掉（util.guardNumbers）。
 *   - 模型不可用：代码能算的照常给；整个答案都靠模型的抛「AI 暂时不可用」。
 * 提示词与要求模型返回的 JSON 形状在 prompts.ts（E2E 假模型照那里写）。
 *
 * 这里的中文正则（「做完了」「一半」「明天下午」…）是拿去和用户原话比对的模式，不是界面文案。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type {
  MmAssistAnswer, MmAssistBoardAnswer, MmAssistCheckItem, MmAssistCitation, MmAssistMinutesRevision, MmAssistObjectionBrief, MmAssistPrecheckItem,
  MmAssistNudgeDraft, MmAssistProgressDraft, MmAssistRiskItem, MmAssistSpeakerBrief, MmAssistSubmissionCheck, MmAssistSummaryRevision, MmFollowupType,
  MmTaskStatus,
} from '../../../../shared/meetingMgmt/types';
import type { MmBoard, MmBoardCounts } from '../../../../shared/meetingMgmt/board';
import { allowedNumbers, cnToInt, fmtClock, guardNumbers, numberAllowed, numberTokens, parseLlmJson, truncate } from './util';
import {
  boardAskPrompt, followupNudgePrompt, followupRiskPrompt, meetingDraftPrompt, minutesAskPrompt, minutesRevisePrompt, objectionBriefPrompt, progressCheckPrompt,
  progressDraftPrompt, reviewPrecheckPrompt, speakerBriefPrompt, summaryRevisePrompt,
} from './prompts';
import type { MmLlm } from './types';
import { MAX_TOPICS, MAX_TOPIC_TITLE, arrangeTopics } from '../rules';

const DAY = 86_400_000;
/** 交互式的助手：模型最长空闲等待（llm.ts 另有 4 倍的总时长上限） */
const ASK_TIMEOUT_MS = 60_000;
const LONG_TIMEOUT_MS = 90_000;
/** 会议时间的合理范围（和 meeting.create 一致）：2000-01-01 起，到现在往后十年 */
const TIME_MIN = Date.UTC(2000, 0, 1);
const TIME_AHEAD_MS = 3660 * DAY;
/** 给模型看的任务状态 */
const STATUS_EN: Record<MmTaskStatus, string> = { to_accept: 'waiting to be accepted', not_started: 'not started', in_progress: 'in progress', accepting: 'marked complete, waiting for the task owner to accept it', done: 'done', cancelled: 'cancelled' };

export function aiUnavailableError(): Error {
  return new Error(i18nT('AI 暂时不可用，请稍后再试'));
}

/** 调模型要 JSON：模型不可用 / 解析不了都返回 null */
async function askJson(llm: MmLlm, prompt: string, timeoutMs: number): Promise<Record<string, any> | null> {
  let raw: string | null = null;
  try { raw = await llm(prompt, { json: true, timeoutMs }); } catch { return null; }
  const j = parseLlmJson<any>(raw);
  return j && typeof j === 'object' && !Array.isArray(j) ? j : null;
}

/** 模型给的字符串：去首尾、合并空白、截断；不是字符串就是 '' */
function textOf(v: unknown, max: number, keepLines = false): string {
  if (typeof v !== 'string') return '';
  const s = keepLines ? v.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : v.replace(/\s+/g, ' ').trim();
  return s.slice(0, max);
}

/** 材料里的数字（会议原话 / 任务内容：日期拆开的月、日也认，见 allowedNumbers） */
const tokensOf = (...texts: string[]): Set<string> => allowedNumbers(texts.map((t) => t || ''));
/** 叙述里材料没有的数字整句删掉 */
const guard = (text: string, allowed: Set<string>): string => (text ? guardNumbers(text, allowed).text : '');
const uniq = <T>(xs: T[]): T[] => [...new Set(xs)];

// ─── 原话比对：去空白和标点、全角转半角、小写 ───────────────────────────────

function halfWidthChar(ch: string): string {
  const cp = ch.codePointAt(0)!;
  if (cp >= 0xff01 && cp <= 0xff5e) return String.fromCodePoint(cp - 0xfee0);
  if (cp === 0x3000) return ' ';
  return ch;
}

export function toHalfWidth(s: string): string {
  let out = '';
  for (const ch of s) out += halfWidthChar(ch);
  return out;
}

const DROP_RE = /[\s\p{P}\p{S}]/u;

/** 比对用的归一化文字，map[k] = 第 k 个字在原文里的下标 */
export function normalizeForMatch(s: string): { text: string; map: number[] } {
  let text = '';
  const map: number[] = [];
  let i = 0;
  for (const ch of String(s || '')) {
    const h = halfWidthChar(ch);
    if (!DROP_RE.test(h)) {
      for (const c of h.toLowerCase()) { text += c; map.push(i); }
    }
    i += ch.length;
  }
  return { text, map };
}

/** 引用的话在原文里逐字出现（归一化后）→ 返回原文里对应的那一段；找不到 / 太短返回 null */
export function findQuote(source: string, quote: string): string | null {
  const q = normalizeForMatch(quote).text;
  if (Array.from(q).length < 2) return null;
  const src = normalizeForMatch(source);
  const at = src.text.indexOf(q);
  if (at < 0) return null;
  const from = src.map[at]!;
  const lastIdx = src.map[at + q.length - 1]!;
  const lastLen = (source.codePointAt(lastIdx) ?? 0) > 0xffff ? 2 : 1;
  return source.slice(from, lastIdx + lastLen);
}

/** 原话是否包含这句（归一化后） */
export function containsQuote(source: string, quote: string): boolean {
  return findQuote(source, quote) !== null;
}

/** 给模型的一段会议原话（模型按 #序号 引用；序号 = 在列表里的位置 + 1） */
export interface AssistSeg {
  id: string;
  text: string;
  /** 秒 */
  start: number;
  speakerName: string;
}

function segRef(v: unknown, segs: AssistSeg[]): AssistSeg | null {
  if (typeof v === 'number' && Number.isInteger(v)) return segs[v - 1] ?? null;
  if (typeof v === 'string') {
    const s = v.trim();
    const m = /^#?\s*(\d+)$/.exec(s);
    if (m) return segs[Number(m[1]) - 1] ?? null;
    return segs.find((x) => x.id === s) ?? null;
  }
  return null;
}

/**
 * 核对模型给的引用：段落必须在 segs 里（按 #序号 或段落 id），引用的话必须在那一段原文里逐字找到；
 * 对不上的丢掉，同一段同一句去重。quote 换成原文里那一段（标点、空白以原文为准）。
 */
export function verifyCitations(raw: unknown, segs: AssistSeg[], max = 3): MmAssistCitation[] {
  const out: MmAssistCitation[] = [];
  const seen = new Set<string>();
  for (const c of Array.isArray(raw) ? raw : []) {
    if (!c || typeof c !== 'object') continue;
    const x = c as Record<string, unknown>;
    const seg = segRef(x.seg ?? x.segment ?? x.segmentId, segs);
    if (!seg || typeof x.quote !== 'string') continue;
    const quote = findQuote(seg.text, x.quote);
    if (!quote) continue;
    const key = `${seg.id}\n${quote}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ segmentId: seg.id, quote, start: seg.start, ...(seg.speakerName ? { speakerName: seg.speakerName } : {}) });
    if (out.length >= max) break;
  }
  return out;
}

/** 给模型的逐行原话：#序号 [时:分:秒] 发言人: 原文 */
export function transcriptLines(segs: AssistSeg[], o: { speaker?: boolean; perSeg?: number } = {}): string {
  const per = o.perSeg ?? 500;
  return segs.map((g, k) => `#${k + 1} [${fmtClock(g.start)}] ${o.speaker === false ? '' : `${g.speakerName || '?'}: `}${truncate(g.text.replace(/\s+/g, ' '), per)}`).join('\n');
}

/** 按顺序取段落，总字数不超过 cap（至少取一段） */
function capSegs(segs: AssistSeg[], cap: number): AssistSeg[] {
  const out: AssistSeg[] = [];
  let total = 0;
  for (const g of segs) {
    const len = Math.min(g.text.length, 500) + 24;
    if (out.length && total + len > cap) break;
    out.push(g);
    total += len;
  }
  return out;
}

// ─── 进度：话里明说的数 ─────────────────────────────────────────────────────

const numOf = (s: string): number | null => (/^\d+$/.test(s) ? Number(s) : cnToInt(s));

export interface PercentHit {
  value: number;
  /** 话里有好几个不同的百分比（按「进度 / 到 / 完成」后面那个，或最大的那个算的） */
  ambiguous: boolean;
}

/**
 * 话里明说的进度：60% / 百分之六十 / 六成 / 一半 / 三分之二。认不出返回 null。
 * 有几个不同的数时，取紧跟「进度 / 到 / 达到 / 完成 / 目前」后面的最后一个，没有就取最大的。
 */
export function extractPercent(text: string): PercentHit | null {
  const s = toHalfWidth(String(text || ''));
  const hits: Array<{ v: number; at: number }> = [];
  const push = (v: number | null, at: number): void => { if (v !== null && Number.isFinite(v) && v >= 0 && v <= 100) hits.push({ v: Math.round(v), at }); };
  for (const m of s.matchAll(/(\d{1,3}(?:\.\d+)?)\s*(?:%|percent\b)/gi)) push(Number(m[1]), m.index!);
  for (const m of s.matchAll(/百分之\s*(\d{1,3}|[零〇一二两三四五六七八九十百]+)/g)) push(numOf(m[1]!), m.index!);
  for (const m of s.matchAll(/(10|\d|[一二两三四五六七八九十])\s*成(?=$|[\s,.;:!?，。；：！？了左多的啦吧])/g)) {
    const d = numOf(m[1]!);
    push(d === null ? null : d * 10, m.index!);
  }
  for (const m of s.matchAll(/(?<![多过超大])一半/g)) push(50, m.index!);
  for (const m of s.matchAll(/([二两三四五六七八九十])分之([一二三四五六七八九])/g)) {
    const den = cnToInt(m[1]!);
    const num = cnToInt(m[2]!);
    if (den && num !== null && num <= den) push((num / den) * 100, m.index!);
  }
  for (const m of s.matchAll(/\bhalf(?:way)?\b/gi)) push(50, m.index!);
  if (!hits.length) return null;
  const values = uniq(hits.map((h) => h.v));
  if (values.length === 1) return { value: values[0]!, ambiguous: false };
  const lead = /(进度|到了?|至|达到|达|目前|现在|已经|已|完成了?|做了|干了|弄了|写了|完了|约|大概|差不多|reached|now|at)\s*$/i;
  const keyed = hits.filter((h) => lead.test(s.slice(Math.max(0, h.at - 6), h.at)));
  const pick = keyed.length ? keyed[keyed.length - 1]!.v : Math.max(...values);
  return { value: pick, ambiguous: true };
}

/** 话里提到还有没做完的部分 */
export function mentionsRemaining(text: string): boolean {
  return /(还剩|剩下|剩余|还差|还没|还未|尚未|还有[^，。,.；;！!？?]{0,8}(没|未)|未完成|没完成|没做完|没有完成|一部分|部分完成|接下来|下一步|\bnot (yet )?(done|finished)\b|\bremaining\b|\bstill need)/i.test(text);
}

/**
 * 话里说「做完了」：strong = 完成类动词带「了 / 已 / 全部」且在句末（「做完了。」「都搞定了」「已全部完成」）；
 * weak = 带了「了 / 已」但后面还跟着东西（「完成了 3 个模块」——可能只是一部分，交给模型判断）；没说返回 null。
 * 前面是「没 / 快 / 预计 / 要」的不算。
 */
export function saysFinished(text: string): 'strong' | 'weak' | null {
  const s = toHalfWidth(String(text || ''));
  if (/\b(?:all|is|it'?s|have|has|got it|everything(?:'s| is)?)\s+(?:done|finished|completed)\b/i.test(s) || /^\s*(?:done|finished|completed)[.!]*\s*$/i.test(s)) {
    return /\b(?:not|almost|nearly)\s+(?:done|finished|completed)\b/i.test(s) ? null : 'strong';
  }
  let best: 'strong' | 'weak' | null = null;
  // 「做完 / 确认完 / 调试完」：完 前面是动词（不是「没 / 快 / 还」这类）
  for (const m of s.matchAll(/(全部|全都|都|已经|已)?\s*(完成|交付|搞定|弄好|做好|[^\s\d没未不快要将会能还尚，。,.；;！!？?、]{1,2}完(?!成))(了|啦)?/g)) {
    const before = s.slice(Math.max(0, m.index! - 4), m.index!);
    if (/(没|未|没有|尚未|还没|还未|不|快|快要|即将|马上|准备|预计|计划|争取|打算|将|将会|要|会|能|可以)$/.test(before)) continue;
    if (!m[1] && !m[3]) continue;
    const after = s.slice(m.index! + m[0].length);
    const atEnd = /^\s*(?:了|啦)?\s*(?:吧|呢|哈|啊|呀|哦)?\s*(?:$|[,.;:!?，。；：！？\n])/.test(after);
    if (atEnd) return 'strong';
    best = 'weak';
  }
  return best;
}

/**
 * assist.progress.draft：执行人的一句话 → 进展草稿。
 * percent：话里明说的数（代码认）> 说「做完了」= 100 > 模型估的（加一条「请核对」）> 当前进度。
 * complete：明说做完了 / 100%，且没提到还剩什么；模型不可用时照样按代码给，说明用原话。
 */
export async function draftProgress(i: {
  text: string;
  mode: 'progress' | 'complete';
  task: { title: string; standard: string; status: MmTaskStatus; percent: number };
  /** 现在能不能「标记完成」（任务进行中、没有异议） */
  canComplete: boolean;
  llm: MmLlm;
}): Promise<MmAssistProgressDraft> {
  const text = String(i.text || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  const explicit = extractPercent(text);
  const done = saysFinished(text);
  const remaining = mentionsRemaining(text);
  const j = await askJson(i.llm, progressDraftPrompt({
    title: i.task.title, standard: truncate(i.task.standard || '', 600), status: i.task.status, percent: i.task.percent, text, mode: i.mode,
  }), ASK_TIMEOUT_MS);
  const hints: string[] = [];
  const modelPct = j && j.percent !== null && j.percent !== '' && Number.isFinite(Number(j.percent)) ? Math.min(100, Math.max(0, Math.round(Number(j.percent)))) : null;

  let complete: boolean;
  if (i.mode === 'complete') complete = true;
  else if (explicit && explicit.value < 100) complete = false;
  else if (remaining) complete = false;
  else if (explicit?.value === 100 || done === 'strong') complete = j ? j.complete !== false : true;
  else if (done === 'weak') complete = j?.complete === true;
  else complete = false;

  let percent: number;
  if (complete) percent = 100;
  else if (explicit) {
    percent = explicit.value;
    if (explicit.ambiguous) hints.push(i18nT('你的话里有好几个百分比，进度按 {n}% 算的，请核对', { n: percent }));
  } else if (modelPct !== null) {
    percent = modelPct;
    hints.push(i18nT('进度是按你的描述估的，请核对'));
  } else percent = Math.min(100, Math.max(0, Math.round(Number(i.task.percent) || 0)));
  if (complete && !i.canComplete && i.mode !== 'complete') {
    complete = false;
    hints.push(i18nT('现在不能标记完成'));
  }
  if (i.mode === 'complete' && remaining) hints.push(i18nT('你的话里提到还有没做完的部分，确认要标记完成吗？'));

  const allowed = tokensOf(text, String(percent));
  const note = guard(textOf(j?.note, 500), allowed) || text;
  for (const h of Array.isArray(j?.hints) ? j!.hints : []) {
    const x = guard(textOf(h, 80), allowed);
    if (x && hints.length < 4) hints.push(x);
  }
  if (!j) hints.push(i18nT('AI 暂时不可用，说明先用你的原话'));
  return { percent, note, complete, hints: uniq(hints).slice(0, 4) };
}

// ─── 进展对照交付标准 ──────────────────────────────────────────────────────

/** 「1.」「2、」要在开头或分隔符后面才算编号（免得把 v1.2 拆开）；「（1）」「①」在哪都算 */
const ITEM_MARK_RE = /(^|[\s；;。])(\d{1,2}[.、)）](?!\d))/g;
const PAREN_MARK_RE = /([（(]\d{1,2}[)）]|[①-⑳])/g;
const LEAD_MARK_RE = /^\s*(?:[-*•·]|\d{1,2}[.、)）](?!\d)|[（(]\d{1,2}[)）]|[①-⑳])\s*/;

/** 交付标准拆成一条条要求：按行、按编号（1. / 1、/ （1）/ ①）、按「；」拆；最多 12 条 */
export function splitStandard(standard: string): string[] {
  const s = String(standard || '').replace(ITEM_MARK_RE, '$1\n$2').replace(PAREN_MARK_RE, '\n$1');
  const out: string[] = [];
  for (const line of s.split(/\r?\n|[；;]/)) {
    const x = line.replace(LEAD_MARK_RE, '').replace(/[。.，,\s]+$/, '').trim();
    if (Array.from(x).length >= 2 && !out.includes(x)) out.push(x);
  }
  return out.slice(0, 12);
}

/** 一个附件：读出来的文字（读不出为 null） */
export interface CheckAttachment { name: string; text: string | null }

/**
 * assist.progress.check：进展（说明 + 链接 + 附件）对照交付标准逐条判。
 * 判「做到了」的依据必须能在材料里逐字找到，找不到改判「看不出来」。模型不可用抛错。
 */
export async function checkSubmission(i: {
  title: string; standard: string; note: string; links: string[]; attachments: CheckAttachment[]; llm: MmLlm;
}): Promise<MmAssistSubmissionCheck> {
  const reqs = splitStandard(i.standard);
  const requirements = reqs.length ? reqs : [String(i.title || '').trim()].filter(Boolean);
  const unreadable = i.attachments.filter((a) => !a.text).map((a) => a.name);
  let budget = 8000;
  const attachLines: string[] = [];
  i.attachments.forEach((a, k) => {
    attachLines.push(`[${k + 1}] ${a.name}${a.text ? '' : ' (content not readable)'}`);
    if (a.text && budget > 0) {
      const body = a.text.slice(0, Math.min(3000, budget));
      budget -= body.length;
      attachLines.push(body);
    }
  });
  const materialParts = [
    `Progress note: ${i.note || '(empty)'}`,
    `Links: ${i.links.length ? i.links.join(' ') : '(none)'}`,
    `Attachments: ${i.attachments.length ? '' : '(none)'}`,
    ...attachLines,
  ];
  const material = materialParts.join('\n');
  const j = await askJson(i.llm, progressCheckPrompt({
    title: i.title, requirements: requirements.map((r, k) => `${k + 1}. ${r}`).join('\n'), material,
  }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();
  const allowed = tokensOf(i.title, i.standard, material);
  const byNo = new Map<number, Record<string, unknown>>();
  for (const it of Array.isArray(j.items) ? j.items : []) {
    const no = Number(it?.no);
    if (Number.isInteger(no) && no >= 1 && no <= requirements.length && !byNo.has(no)) byNo.set(no, it);
  }
  const items: MmAssistCheckItem[] = requirements.map((requirement, k) => {
    const it = byNo.get(k + 1);
    const v = it?.verdict;
    const ev = textOf(it?.evidence, 200);
    if (v === 'met') {
      if (ev && containsQuote(material, ev)) return { requirement, verdict: 'met', evidence: findQuote(material, ev)! };
      return { requirement, verdict: 'unclear', evidence: i18nT('AI 认为已做到，但在进展里找不到对应的原话，请自己核对') };
    }
    if (v === 'missing') return { requirement, verdict: 'missing', evidence: guard(ev, allowed) || i18nT('进展里没看到这一项') };
    return { requirement, verdict: 'unclear', evidence: guard(ev, allowed) || i18nT('看不出来是否做到，请自己核对') };
  });
  const missing = items.filter((x) => x.verdict === 'missing');
  const counts = { n: items.length, a: items.filter((x) => x.verdict === 'met').length, b: missing.length, c: items.filter((x) => x.verdict === 'unclear').length };
  const allowedSummary = new Set([...allowed, ...Object.values(counts).map(String)]);
  const summary = guard(textOf(j.summary, 300), allowedSummary)
    || i18nT('共 {n} 条要求：做到 {a} 条，缺 {b} 条，看不出来 {c} 条', counts);
  const rejectDraft = missing.length
    ? (guard(textOf(j.rejectDraft, 500), allowed) || i18nT('以下要求还没看到：{p0}。请补充后再提交。', { p0: missing.map((x) => x.requirement).join(i18nT('；')) }))
    : '';
  return { items, summary, rejectDraft, unreadable };
}

// ─── 发言确认前的个人摘要 ──────────────────────────────────────────────────

export interface BriefSeg extends AssistSeg {
  /** 被标了「这段不是我」 */
  disputed?: boolean;
  /** 认人没把握（零散短句组 / 声纹分数贴着门槛） */
  uncertainMatch?: boolean;
}

/** 代码判的可疑段落：被说不是我、认人没把握、很短、连续重复字、夹着乱码 */
export function suspiciousSegments(segs: BriefSeg[]): Array<{ segmentId: string; reason: string }> {
  const out: Array<{ segmentId: string; reason: string }> = [];
  for (const g of segs) {
    const norm = normalizeForMatch(g.text).text;
    const cjk = (norm.match(/[㐀-鿿]/g) || []).length;
    let reason = '';
    if (g.disputed) reason = i18nT('已被标为「不是我」，等主持人处理');
    else if (g.uncertainMatch) reason = i18nT('系统认这段是你说的把握不大，建议试听核对');
    else if (Array.from(norm).length <= 3) reason = i18nT('这段很短，可能没转写完整');
    else if (/(.)\1{3,}/u.test(norm)) reason = i18nT('有连续重复的字，可能转写有误');
    else if (/�/.test(g.text) || (cjk >= norm.length / 2 && /[a-z]{6,}/.test(norm))) reason = i18nT('夹杂看不懂的字母，可能转写有误');
    if (reason) out.push({ segmentId: g.id, reason });
  }
  return out;
}

/**
 * assist.meeting.brief：只拿本人的发言给模型，出「我说的要点 / 交给我的事 / 可能转错的段」。
 * 要点和交给我的事至少要有一条核对得上的引用，否则丢掉；可疑段落先代码判，模型的只认本人段落。模型不可用抛错。
 */
export async function speakerBrief(i: { meeting: string; speaker: string; segs: BriefSeg[]; llm: MmLlm }): Promise<MmAssistSpeakerBrief> {
  const segs = capSegs(i.segs, 12_000);
  const j = await askJson(i.llm, speakerBriefPrompt({ meeting: i.meeting, speaker: i.speaker, transcript: transcriptLines(segs, { speaker: false }) }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();
  const allowed = tokensOf(...segs.map((g) => g.text));
  const list = (raw: unknown): MmAssistSpeakerBrief['points'] => {
    const out: MmAssistSpeakerBrief['points'] = [];
    for (const x of Array.isArray(raw) ? raw : []) {
      const text = guard(textOf(x?.text, 200), allowed);
      const citations = verifyCitations(x?.cites ?? x?.citations, segs);
      if (text && citations.length) out.push({ text, citations });
      if (out.length >= 6) break;
    }
    return out;
  };
  const suspicious = suspiciousSegments(i.segs);
  for (const x of Array.isArray(j.suspicious) ? j.suspicious : []) {
    const seg = segRef(x?.seg ?? x?.segmentId, segs);
    const reason = guard(textOf(x?.reason, 80), allowed);
    if (!seg || !reason || suspicious.some((s) => s.segmentId === seg.id)) continue;
    suspicious.push({ segmentId: seg.id, reason });
    if (suspicious.length >= 12) break;
  }
  return { points: list(j.points), assigned: list(j.assigned), suspicious };
}

// ─── 问纪要 ───────────────────────────────────────────────────────────────

/** 问句里的虚词（拆字对之前去掉，免得「什么」「会上」把所有段落都算成相关） */
const QUESTION_FILLER_RE = /(什么|怎么样|怎么|为什么|为何|是不是|有没有|会议上|会上|会议|大家|我们|你们|他们|这个|那个|哪些|哪个|哪位|多少|一下|请问|说了|提到|讨论|了吗|是否|吗|呢|吧|啊|的|了|谁|是|\b(what|who|when|where|why|how|did|does|the|a|an|is|are|was|were|in|on|of|to|about|meeting)\b)/gi;

function gramsOf(text: string, dropFiller: boolean): string[] {
  let s = toHalfWidth(String(text || '')).toLowerCase();
  if (dropFiller) s = s.replace(QUESTION_FILLER_RE, ' ');
  const out: string[] = [];
  for (const m of s.matchAll(/[㐀-鿿]+/g)) {
    const run = Array.from(m[0]);
    for (let k = 0; k + 1 < run.length; k++) out.push(run[k]! + run[k + 1]!);
  }
  for (const m of s.matchAll(/[a-z0-9]+/g)) if (m[0].length >= 2 || /\d/.test(m[0])) out.push(`~${m[0]}`);
  return out;
}

/**
 * 按问题挑相关段落（字对重合）：命中最多的若干段 + 前后各一段；一段都没命中时用 anchorIds（决议所在的段落），
 * 再没有就从头取。返回按时间排好、总字数不超过 cap 的段落。
 */
export function pickRelevant(segs: AssistSeg[], question: string, o: { anchorIds?: Set<string>; cap?: number; top?: number } = {}): AssistSeg[] {
  const cap = o.cap ?? 6000;
  const qg = uniq(gramsOf(question, true));
  const order: number[] = [];
  if (qg.length) {
    const scored = segs.map((g, k) => {
      const set = new Set(gramsOf(g.text, false));
      return { k, s: qg.reduce((n, x) => n + (set.has(x) ? (x.startsWith('~') ? 2 : 1) : 0), 0) };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.k - b.k).slice(0, o.top ?? 12);
    for (const h of scored) order.push(h.k);
    for (const h of scored) { order.push(h.k - 1, h.k + 1); }
  }
  if (!order.length) {
    segs.forEach((g, k) => { if (o.anchorIds?.has(g.id)) order.push(k); });
    if (!order.length) segs.forEach((_, k) => order.push(k));
  }
  const picked = new Set<number>();
  let total = 0;
  for (const k of order) {
    if (k < 0 || k >= segs.length || picked.has(k)) continue;
    const len = Math.min(segs[k]!.text.length, 500) + 24;
    if (picked.size && total + len > cap) continue;
    picked.add(k);
    total += len;
  }
  return [...picked].sort((a, b) => a - b).map((k) => segs[k]!);
}

/**
 * assist.meeting.ask：按问题挑相关原话给模型，回答带引用；没有一条核对得上的引用 → 当作「会上没有找到相关内容」。模型不可用抛错。
 */
export async function askMinutes(i: {
  meeting: string; segs: AssistSeg[]; question: string; history: Array<{ q: string; a: string }>;
  topics: string[]; decisions: Array<{ text: string; segmentIds: string[] }>; summary: string[]; llm: MmLlm;
}): Promise<MmAssistAnswer> {
  const question = String(i.question || '').trim().slice(0, 500);
  const anchorIds = new Set(i.decisions.flatMap((d) => d.segmentIds));
  const lastQ = i.history.length ? i.history[i.history.length - 1]!.q : '';
  const segs = pickRelevant(i.segs, `${question} ${lastQ}`, { anchorIds, cap: 7000 });
  const context = [
    ...(i.topics.length ? [`Topics: ${i.topics.join(' / ')}`] : []),
    ...i.decisions.map((d, k) => `Decision ${k + 1}: ${d.text}`),
    ...(i.summary.length ? [`Summary: ${i.summary.join(' / ')}`] : []),
  ].join('\n');
  const history = i.history.map((h) => `Q: ${h.q}\nA: ${h.a}`).join('\n');
  const j = await askJson(i.llm, minutesAskPrompt({ meeting: i.meeting, context, transcript: transcriptLines(segs), history, question }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();
  const notFound = i18nT('会上没有找到相关内容');
  const allowed = tokensOf(i.meeting, context, ...segs.map((g) => `${g.speakerName} ${g.text}`));
  const answer = guard(textOf(j.answer, 1200, true), allowed);
  if (j.noAnswer === true) return { answer: answer || notFound, citations: [], noAnswer: true };
  const citations = verifyCitations(j.cites ?? j.citations, segs, 6);
  if (!citations.length || !answer) return { answer: notFound, citations: [], noAnswer: true };
  return { answer, citations, noAnswer: false };
}

// ─── 用一句话改纪要（2.3.0）────────────────────────────────────────────────

/** 给模型看的文字稿最多多少字（长会议只给每个议题的头尾和与要求相关的段） */
const REVISE_TRANSCRIPT_CAP = 14_000;
const REVISE_PER_SEG = 80;

/** 模型给的段序号：数字、"12"、"#12"、"12-30"、"#12-#30" → 0 起的下标（超出范围的丢掉） */
export function parseSegRefs(v: unknown, total: number): number[] {
  const out: number[] = [];
  const add = (n: number) => { if (Number.isInteger(n) && n >= 1 && n <= total) out.push(n - 1); };
  for (const x of Array.isArray(v) ? v : [v]) {
    if (typeof x === 'number') { add(x); continue; }
    if (typeof x !== 'string') continue;
    const m = x.replace(/\s+/g, '').match(/^#?(\d{1,5})(?:[-~–—至到]#?(\d{1,5}))?$/);
    if (!m) continue;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (b < a || b - a > 5000) continue;
    for (let n = a; n <= b; n++) add(n);
  }
  return out;
}

/** 段下标列表 → 「#1-#5, #8」 */
function rangesOf(idx: number[]): string {
  const xs = [...new Set(idx)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let k = 0; k < xs.length; k++) {
    const start = xs[k]!;
    while (k + 1 < xs.length && xs[k + 1] === xs[k]! + 1) k++;
    parts.push(start === xs[k] ? `#${start + 1}` : `#${start + 1}-#${xs[k]! + 1}`);
  }
  return parts.join(', ');
}

/**
 * assist.minutes.revise：主持人用一句话改纪要的摘要 / 议题，只出草稿（不保存）。
 * base 是改之前的样子（界面上还没应用的上一版草稿，或者会议现在的纪要）。
 * 摘要：最多 3 行、每行 200 字内，材料（原话 + 现在的纪要 + 这句要求）里没有的数字整句删掉；和 base 一样就当没改。
 * 议题：段序号要在范围内、一段只归一个议题，没分到的段接到前一个议题（rules.arrangeTopics）；标题 60 字内、同样核对数字；和 base 一样就当没改。
 */
export async function reviseMinutes(i: {
  meeting: string; segs: AssistSeg[]; instruction: string; history: Array<{ q: string; a: string }>;
  base: { summaryLines: string[]; topics: Array<{ title: string; segmentIds: string[] }> }; llm: MmLlm;
}): Promise<MmAssistMinutesRevision> {
  const instruction = String(i.instruction || '').trim().slice(0, 500);
  const total = i.segs.length;
  const idxOf = new Map(i.segs.map((g, k) => [g.id, k]));
  const baseTopics = i.base.topics.map((t) => ({ title: t.title, idx: t.segmentIds.map((id) => idxOf.get(id)).filter((k): k is number => k !== undefined) }))
    .filter((t) => t.idx.length);
  // 文字稿：放得下就全给；放不下给每个议题的头 3 段、尾 2 段 + 与要求相关的段，其余用「…」
  const line = (k: number) => `#${k + 1} [${fmtClock(i.segs[k]!.start)}] ${i.segs[k]!.speakerName || '?'}: ${truncate(i.segs[k]!.text.replace(/\s+/g, ' '), REVISE_PER_SEG)}`;
  const full = i.segs.map((_, k) => line(k));
  let keep: Set<number>;
  if (full.reduce((n, l) => n + l.length + 1, 0) <= REVISE_TRANSCRIPT_CAP) keep = new Set(full.map((_, k) => k));
  else {
    keep = new Set<number>();
    for (const t of baseTopics) { const xs = [...t.idx].sort((a, b) => a - b); [...xs.slice(0, 3), ...xs.slice(-2)].forEach((k) => keep.add(k)); }
    for (const g of pickRelevant(i.segs, instruction, { cap: REVISE_TRANSCRIPT_CAP / 2 })) keep.add(idxOf.get(g.id)!);
    let used = [...keep].reduce((n, k) => n + full[k]!.length + 1, 0);
    for (let k = 0; k < total && used < REVISE_TRANSCRIPT_CAP; k += Math.max(1, Math.floor(total / 200))) {
      if (!keep.has(k)) { keep.add(k); used += full[k]!.length + 1; }
    }
  }
  const lines: string[] = [];
  let gap = false;
  for (let k = 0; k < total; k++) {
    if (keep.has(k)) { lines.push(full[k]!); gap = false; } else if (!gap) { lines.push('…'); gap = true; }
  }
  const history = i.history.map((h) => `Request: ${h.q}\nResult: ${h.a}`).join('\n');
  const j = await askJson(i.llm, minutesRevisePrompt({
    meeting: i.meeting,
    summary: i.base.summaryLines.map((l, k) => `${k + 1}. ${l}`).join('\n'),
    topics: baseTopics.map((t, k) => `Topic ${k + 1}: ${t.title} (${rangesOf(t.idx)})`).join('\n'),
    transcript: lines.join('\n'), history, instruction, total,
  }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();

  const allowed = tokensOf(i.meeting, instruction, ...i.base.summaryLines, ...i.base.topics.map((t) => t.title), ...i.segs.map((g) => `${g.speakerName} ${g.text}`));
  const reply = guard(textOf(j.reply, 300), allowed);
  if (j.unsupported === true) {
    return { reply: reply || i18nT('这句话不是在改摘要或议题。要提问请切到「提问」。'), unsupported: true };
  }
  const out: MmAssistMinutesRevision = { reply };
  // 摘要
  if (Array.isArray(j.summary)) {
    const next = j.summary.map((x: unknown) => guard(textOf(x, 200), allowed)).filter(Boolean).slice(0, 3);
    const same = next.length === i.base.summaryLines.length && next.every((l: string, k: number) => l === i.base.summaryLines[k]);
    if (next.length && !same) out.summaryLines = next;
  }
  // 议题
  if (Array.isArray(j.topics)) {
    const raw = (j.topics as unknown[]).slice(0, MAX_TOPICS).map((t: any) => ({
      title: guard(textOf(t?.title, MAX_TOPIC_TITLE), allowed),
      segmentIds: parseSegRefs(t?.segs ?? t?.segments, total).map((k) => i.segs[k]!.id),
    }));
    const owned = i.base.topics.flatMap((t) => t.segmentIds);
    const next = arrangeTopics(raw, i.segs, owned);
    const key = (ts: Array<{ title: string; segmentIds: string[] }>) => JSON.stringify(ts.map((t) => [t.title, t.segmentIds]));
    if (next.length && key(next) !== key(arrangeTopics(i.base.topics, i.segs, owned))) out.topics = next.map((t) => ({ title: t.title, segmentIds: t.segmentIds }));
  }
  if (!out.summaryLines && !out.topics && !out.reply) out.reply = i18nT('没有需要改的地方');
  return out;
}

// ─── 用一句话改项目总结（2.4.0）────────────────────────────────────────────

/** 报告的一个章节（「## 小标题」到下一个「## 」之前） */
export interface ReportSection { heading: string; body: string }

/** 报告按「## 小标题」分章节；head 是第一个章节前面的部分（报告标题等，不让改） */
export function splitReport(markdown: string): { head: string; sections: ReportSection[] } {
  const head: string[] = [];
  const sections: Array<{ heading: string; lines: string[] }> = [];
  let fence = '';
  for (const line of String(markdown || '').replace(/\r\n?/g, '\n').split('\n')) {
    // 代码块里的「## 」不是章节标题
    const f = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (f) fence = !fence ? f[1]![0]!.repeat(3) : (f[1]!.startsWith(fence) ? '' : fence);
    // 结尾的 #（closing sequence）要和标题隔一个空格才算，「## C#」的 # 是标题的一部分
    const h = fence ? null : /^##(?!#)\s+(.*?)(?:\s+#+)?\s*$/.exec(line);
    if (h) { sections.push({ heading: h[1]!.trim(), lines: [] }); continue; }
    (sections.length ? sections[sections.length - 1]!.lines : head).push(line);
  }
  // 只去掉前后的空行，不动首行缩进（缩进代码块、嵌套列表）
  const tidy = (lines: string[]): string => lines.join('\n').replace(/^(?:[ \t]*\n)+/, '').trimEnd();
  return { head: tidy(head), sections: sections.map((x) => ({ heading: x.heading, body: tidy(x.lines) })) };
}

export function joinReport(head: string, sections: ReportSection[]): string {
  return `${[head.trimEnd(), ...sections.map((x) => (x.body ? `## ${x.heading}\n\n${x.body}` : `## ${x.heading}`))].filter(Boolean).join('\n\n')}\n`;
}

/** 一个章节太长就不让模型改（提示词里只给开头，改了会丢内容） */
const SUMMARY_SECTION_EDIT_MAX = 12_000;
const SUMMARY_FACTS_CAP = 30_000;
const SUMMARY_MAX_SECTIONS = 30;
const SUMMARY_MAX_CHANGES = 12;

/**
 * assist.project.summary.revise：项目负责人用一句话改项目总结报告，只出草稿（不保存）。
 * 模型只回要改的章节；没提到的章节原样保留（统计表不会被顺手改掉）。章节正文里材料（项目事实、已保存的报告、当前草稿、
 * 这句要求）没有的数字整句删掉，删了几句回给界面。报告标题（第一个「## 」前面）不让改；一二级标题不许写进章节正文。
 */
export async function reviseSummary(i: {
  project: string; facts: string; saved: string; base: string; instruction: string; history: Array<{ q: string; a: string }>; llm: MmLlm;
}): Promise<MmAssistSummaryRevision> {
  const instruction = String(i.instruction || '').trim().slice(0, 500);
  const { head, sections } = splitReport(i.base);
  if (!sections.length) {
    return { reply: i18nT('这份报告没有按「## 小标题」分章节，没法按章节改；请用「在线修改」直接改。'), unsupported: true };
  }
  const readOnly = sections.map((x) => x.body.length > SUMMARY_SECTION_EDIT_MAX);
  const sectionsText = sections.map((x, k) => [
    `S${k + 1}: ${x.heading}${readOnly[k] ? ' (read only)' : ''}`,
    readOnly[k] ? `${x.body.slice(0, 2000)}\n…` : (x.body || '(empty)'),
  ].join('\n')).join('\n\n');
  const history = i.history.map((h) => `Request: ${h.q}\nResult: ${h.a}`).join('\n');
  const j = await askJson(i.llm, summaryRevisePrompt({
    project: i.project, facts: truncate(i.facts, SUMMARY_FACTS_CAP), sections: sectionsText, history, instruction,
  }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();

  // 报告按统计数字说话：日期只给同一个日期作证（和生成总结时一样 strict）
  const allowed = allowedNumbers([i.facts, i.saved, i.base, instruction], { strict: true });
  const reply = guard(textOf(j.reply, 300), allowed);
  if (j.unsupported === true) {
    return { reply: reply || i18nT('这句话不是在改总结报告。'), unsupported: true };
  }
  const idxOf = (v: unknown): number => {
    const m = /^S?(\d+)$/i.exec(String(v ?? '').trim());
    const k = m ? Number(m[1]) - 1 : -1;
    return k >= 0 && k < sections.length ? k : -1;
  };
  /**
   * 章节正文：一二级标题去掉（会打乱章节；前面带最多 3 个空格的也算），setext 标题的下划线行（=== / ---）去掉，三级以下保留。
   * 不截断：超过上限的整条不采用（截断会悄悄丢掉原来的结尾）
   */
  const clean = (v: unknown): string => (typeof v === 'string'
    ? v.replace(/\r\n?/g, '\n').split('\n').filter((l) => !/^ {0,3}#{1,2}(?!#)(\s|$)/.test(l) && !/^ {0,3}(=+|-{2,})\s*$/.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').replace(/^(?:[ \t]*\n)+/, '').trimEnd()
    : '');
  /** 没改成的原因（回给界面；模型的回复可能说改了） */
  const skipped: string[] = [];
  const skip = (note: string): void => { if (!skipped.includes(note)) skipped.push(note); };
  const next = sections.map((x) => ({ heading: x.heading, body: x.body, removed: false }));
  const adds: Array<{ after: number; heading: string; body: string }> = [];
  const touched = new Set<number>();
  let dropped = 0;
  const rewrite = (k: number, text: string): void => {
    const g = guardNumbers(text, allowed);
    dropped += g.dropped;
    if (g.text && g.text !== sections[k]!.body) { next[k]!.body = g.text; touched.add(k); }
  };
  let attempted = 0;
  for (const c of (Array.isArray(j.changes) ? j.changes : []).slice(0, SUMMARY_MAX_CHANGES) as any[]) {
    if (!c || typeof c !== 'object') continue;
    attempted++;
    const k = idxOf(c.section);
    if (k >= 0) {
      if (readOnly[k]) { skip(i18nT('「{h}」太长，只能用「在线修改」改', { h: sections[k]!.heading })); continue; }
      if (touched.has(k)) continue;
      if (c.remove === true) { next[k]!.removed = true; touched.add(k); continue; }
      const text = clean(c.text);
      if (text.length > SUMMARY_SECTION_EDIT_MAX) { skip(i18nT('改完的「{h}」超过 {n} 字，没有采用', { h: sections[k]!.heading, n: SUMMARY_SECTION_EDIT_MAX })); continue; }
      if (text && text !== sections[k]!.body) rewrite(k, text);
      continue;
    }
    if (String(c.section ?? '').trim().toLowerCase() !== 'new') { skip(i18nT('AI 指的章节对不上，那一处没有改')); continue; }
    const rawHeading = textOf(c.heading, 40).replace(/^#+\s*/, '');
    const heading = guard(rawHeading, allowed);
    // 新章节标题带了材料里没有的数字：整节不加，算进「删掉的句子」
    if (rawHeading && !heading) { dropped += 1; continue; }
    const text = clean(c.text);
    if (!heading || !text) continue;
    if (text.length > SUMMARY_SECTION_EDIT_MAX) { skip(i18nT('新章节「{h}」超过 {n} 字，没有采用', { h: heading, n: SUMMARY_SECTION_EDIT_MAX })); continue; }
    // 和已有章节同名：当成改写那一章
    const same = sections.findIndex((x, n) => x.heading === heading && !readOnly[n] && !touched.has(n));
    if (same >= 0) { rewrite(same, text); continue; }
    if (sections.length + adds.length >= SUMMARY_MAX_SECTIONS) { skip(i18nT('章节已经有 {n} 个，不能再加', { n: SUMMARY_MAX_SECTIONS })); continue; }
    const g = guardNumbers(text, allowed);
    dropped += g.dropped;
    if (g.text) adds.push({ after: idxOf(c.after), heading, body: g.text });
  }
  // 不能把章节删光：删除全部撤回，回复改成说明（模型的回复会说「删了」，和结果对不上）
  let keptAll = false;
  if (!adds.length && next.every((x) => x.removed)) {
    keptAll = true;
    for (const [k, x] of next.entries()) { if (x.removed) { x.removed = false; touched.delete(k); } }
  }

  const result: ReportSection[] = [];
  const pushAdds = (after: number): void => { for (const a of adds) if (a.after === after) result.push({ heading: a.heading, body: a.body }); };
  next.forEach((x, k) => { if (!x.removed) result.push({ heading: x.heading, body: x.body }); pushAdds(k); });
  pushAdds(-1);

  const out: MmAssistSummaryRevision = { reply: keptAll ? i18nT('不能把所有章节都删掉，删除没有做。') : reply };
  const markdown = joinReport(head, result);
  if (markdown !== joinReport(head, sections)) {
    out.markdown = markdown;
    out.changes = [
      ...[...touched].sort((a, b) => a - b).map((k) => ({ heading: sections[k]!.heading, kind: next[k]!.removed ? 'remove' as const : 'edit' as const })),
      ...adds.map((a) => ({ heading: a.heading, kind: 'add' as const })),
    ];
  }
  if (dropped) out.dropped = dropped;
  if (skipped.length) out.skipped = skipped;
  // 模型给了修改、结果什么都没改成，它的回复却可能说「已改好」：换成如实的说明
  if (!out.markdown && !keptAll && attempted) {
    out.reply = skipped.length || dropped ? i18nT('这次没有改成，原报告没动。') : i18nT('改完和原来一样，原报告没动。');
  }
  if (!out.markdown && !out.reply) out.reply = i18nT('没有需要改的地方');
  return out;
}

// ─── 终审前检查 ───────────────────────────────────────────────────────────

/** 代码判的终审前问题：被说「不是我」还没处理的段、分不清是谁的零散短句组、还没指认的发言人 */
export function codePrecheckItems(i: {
  disputed: Array<{ segmentId: string; byName: string }>;
  uncertain: Array<{ label: string; ownerName: string; segmentIds: string[] }>;
  unresolved: Array<{ label: string; segmentIds: string[] }>;
}): MmAssistPrecheckItem[] {
  const out: MmAssistPrecheckItem[] = [];
  for (const d of i.disputed) {
    out.push({ kind: 'segment_disputed', text: i18nT('{p0}说这段不是本人的发言，还没处理', { p0: d.byName }), segmentIds: [d.segmentId] });
  }
  for (const u of i.uncertain) {
    out.push({
      kind: 'speaker_uncertain',
      text: u.ownerName
        ? i18nT('「{p0}」这组是分不清是谁的零散短句（记在{p1}名下），可能来自不同的人，建议逐段试听核对', { p0: u.label, p1: u.ownerName })
        : i18nT('「{p0}」这组是分不清是谁的零散短句，可能来自不同的人，建议逐段试听核对', { p0: u.label }),
      segmentIds: u.segmentIds.slice(0, 50),
    });
  }
  for (const u of i.unresolved) {
    out.push({ kind: 'speaker_uncertain', text: i18nT('发言人「{p0}」还没有指认', { p0: u.label }), segmentIds: u.segmentIds.slice(0, 50) });
  }
  return out;
}

const PRECHECK_MODEL_KINDS = new Set(['decision_no_owner', 'date_conflict', 'number_conflict', 'other']);
/** 有日期 / 数字的段落（终审检查里日期、数字对不上要看它们） */
const HAS_NUMBER_RE = /\d|[零〇一二两三四五六七八九十百千万]{1,4}\s*[号日月周天点个项台件人%]|周[一二三四五六日天]|星期|月底|月初|下周|本周|明天|后天/;

/**
 * assist.meeting.precheck：代码判的问题 + 模型找的（决议没写谁负责、日期 / 数字前后对不上…）。
 * 模型的每一条都要有核对得上的段落序号或决议序号，否则丢掉；模型不可用时只返回代码判的。
 */
export async function precheckMinutes(i: {
  meeting: string; segs: AssistSeg[]; decisions: Array<{ id: string; text: string; segmentIds: string[] }>;
  codeItems: MmAssistPrecheckItem[]; llm: MmLlm;
}): Promise<{ items: MmAssistPrecheckItem[]; aiUsed: boolean }> {
  if (!i.segs.length && !i.decisions.length) return { items: i.codeItems, aiUsed: false };
  // 长会议：先保证决议所在的段落、带数字 / 日期的段落进材料，再按时间补齐
  const linked = new Set(i.decisions.flatMap((d) => d.segmentIds));
  const pri = i.segs.filter((g) => linked.has(g.id) || HAS_NUMBER_RE.test(g.text));
  const chosen = new Set(capSegs(pri, 12_000).map((g) => g.id));
  let total = [...chosen].reduce((n, id) => n + Math.min(i.segs.find((g) => g.id === id)!.text.length, 500) + 24, 0);
  for (const g of i.segs) {
    if (chosen.has(g.id)) continue;
    const len = Math.min(g.text.length, 500) + 24;
    if (total + len > 16_000) break;
    chosen.add(g.id);
    total += len;
  }
  const segs = i.segs.filter((g) => chosen.has(g.id));
  const decisionsText = i.decisions.map((d, k) => `${k + 1}. ${d.text}`).join('\n');
  const j = await askJson(i.llm, reviewPrecheckPrompt({ meeting: i.meeting, decisions: decisionsText, transcript: transcriptLines(segs) }), LONG_TIMEOUT_MS);
  if (!j) return { items: i.codeItems, aiUsed: false };
  const allowed = tokensOf(i.meeting, decisionsText, ...segs.map((g) => `${g.speakerName} ${g.text}`));
  const out = [...i.codeItems];
  let added = 0;
  for (const x of Array.isArray(j.items) ? j.items : []) {
    if (added >= 8) break;
    const kind = String(x?.kind || '');
    if (!PRECHECK_MODEL_KINDS.has(kind)) continue;
    const text = guard(textOf(x?.text, 200), allowed);
    if (!text) continue;
    const rawSegs: unknown[] = Array.isArray(x?.segs) ? x.segs : Array.isArray(x?.segments) ? x.segments : [];
    const segmentIds = uniq(rawSegs.map((v) => segRef(v, segs)?.id).filter((v): v is string => !!v));
    const dn = Number(x?.decision);
    const decisionId = Number.isInteger(dn) && dn >= 1 && dn <= i.decisions.length ? i.decisions[dn - 1]!.id : undefined;
    if (!segmentIds.length && !decisionId) continue;
    out.push({ kind: kind as MmAssistPrecheckItem['kind'], text, segmentIds, ...(decisionId ? { decisionId } : {}) });
    added++;
  }
  return { items: out, aiUsed: true };
}

// ─── 异议复核 / 裁决材料 ───────────────────────────────────────────────────

const daysBetween = (a: string, b: string): number => {
  const [ya, ma, da] = a.split('-').map(Number) as [number, number, number];
  const [yb, mb, db] = b.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / DAY);
};
const isYmd = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** 异议的影响（代码算的事实） */
export function objectionImpact(i: {
  today: string; due: string; suggestedDue?: string; status: MmTaskStatus; percent: number;
  executorName: string; otherOpen: number; otherOverdue: number; hasProject: boolean;
}): string[] {
  const out: string[] = [];
  if (i.suggestedDue && isYmd(i.suggestedDue) && isYmd(i.due)) {
    const d = daysBetween(i.due, i.suggestedDue);
    if (d > 0) out.push(i18nT('截止日从 {p0} 改到 {p1}，推迟 {n} 天', { p0: i.due, p1: i.suggestedDue, n: d }));
    else if (d < 0) out.push(i18nT('截止日从 {p0} 改到 {p1}，提前 {n} 天', { p0: i.due, p1: i.suggestedDue, n: -d }));
    else out.push(i18nT('建议的截止日和原来一样（{p0}）', { p0: i.due }));
  }
  if (isYmd(i.due)) {
    const left = daysBetween(i.today, i.due);
    if (left < 0) out.push(i18nT('原截止日 {p0} 已经过了 {n} 天', { p0: i.due, n: -left }));
    else if (left === 0) out.push(i18nT('原截止日就是今天（{p0}）', { p0: i.due }));
    else out.push(i18nT('离原截止日（{p0}）还有 {n} 天', { p0: i.due, n: left }));
  }
  if (i.status === 'in_progress' || i.status === 'not_started') out.push(i18nT('当前进度 {n}%', { n: Math.round(i.percent) || 0 }));
  if (i.otherOpen > 0) {
    out.push(i.otherOverdue > 0
      ? i18nT('{p0}手上还有 {n} 项其他任务在办，其中 {k} 项已逾期', { p0: i.executorName, n: i.otherOpen, k: i.otherOverdue })
      : i18nT('{p0}手上还有 {n} 项其他任务在办', { p0: i.executorName, n: i.otherOpen }));
  } else out.push(i18nT('{p0}手上没有其他在办的任务', { p0: i.executorName }));
  if (!i.hasProject) out.push(i18nT('这个任务没挂项目：任务负责人驳回就是最终结果，没有裁决环节'));
  return out;
}

const STAGE_ROLE: Record<'review' | 'dept_reply' | 'arbitration', { role: string; adopt: string; reject: string }> = {
  review: {
    role: 'the task owner reviewing the objection',
    adopt: 'adopting the objection (agree with it and adjust the task)',
    reject: 'rejecting the objection (keep the task as it is and explain why)',
  },
  dept_reply: {
    role: 'the assignee, whose objection the task owner has rejected',
    adopt: 'accepting the rejection and carrying on with the task as it is',
    reject: 'not accepting the rejection and asking the project owner to arbitrate (explain why)',
  },
  arbitration: {
    role: 'the project owner arbitrating between the assignee and the task owner',
    adopt: 'ruling to adjust the task as the objection asks',
    reject: 'ruling to keep the original plan',
  },
};

/**
 * assist.objection.brief：会上为什么这么定（带引用）+ 异议整理 + 代码算的影响 + 两种处理的回复草稿。模型不可用抛错。
 */
export async function objectionBrief(i: {
  stage: 'review' | 'dept_reply' | 'arbitration';
  task: { title: string; standard: string; due: string; assigneeName: string };
  objection: { kind: string; target: string; reason: string; suggestion: string; suggestedDue?: string };
  review?: string;
  impact: string[];
  meeting?: { title: string; decision: string; segs: AssistSeg[] };
  llm: MmLlm;
}): Promise<MmAssistObjectionBrief> {
  const role = STAGE_ROLE[i.stage];
  const segs = i.meeting ? i.meeting.segs : [];
  const taskText = [`Title: ${i.task.title}`, `Delivery standard: ${i.task.standard || '(none)'}`, `Due: ${i.task.due}`, `Assignee: ${i.task.assigneeName}`].join('\n');
  const objText = [
    `Type: ${i.objection.kind === 'change' ? 'change request during execution' : 'objection when receiving the task'} about ${i.objection.target}`,
    `Reason: ${i.objection.reason}`,
    `Suggestion: ${i.objection.suggestion || '(none)'}`,
    ...(i.objection.suggestedDue ? [`Suggested new due date: ${i.objection.suggestedDue}`] : []),
  ].join('\n');
  const facts = i.impact.map((x) => `- ${x}`).join('\n');
  const j = await askJson(i.llm, objectionBriefPrompt({
    role: role.role, adoptLabel: role.adopt, rejectLabel: role.reject, task: taskText, objection: objText, review: i.review || '', facts,
    meeting: i.meeting?.title || '', decision: i.meeting?.decision || '', transcript: segs.length ? transcriptLines(segs) : '',
  }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();
  const meetingText = i.meeting ? `${i.meeting.title} ${i.meeting.decision} ${segs.map((g) => `${g.speakerName} ${g.text}`).join(' ')}` : '';
  const allowedAll = tokensOf(taskText, objText, i.review || '', facts, meetingText);
  let backgroundCitations = i.meeting ? verifyCitations(j.cites ?? j.citations, segs, 4) : [];
  let background = i.meeting ? guard(textOf(j.background, 400), tokensOf(meetingText, taskText)) : '';
  // 背景必须有原话撑着（会议原话里核对得上的引用），没有就不给，免得把猜的当成会上定的
  if (!backgroundCitations.length && !i.meeting?.decision) background = '';
  if (!background) backgroundCitations = [];
  const objection = guard(textOf(j.objection, 300), tokensOf(objText)) || truncate([i.objection.reason, i.objection.suggestion].filter(Boolean).join(i18nT('；')), 300);
  return {
    background,
    backgroundCitations,
    objection,
    impact: i.impact,
    adoptDraft: guard(textOf(j.adoptDraft, 500), allowedAll),
    rejectDraft: guard(textOf(j.rejectDraft, 500), allowedAll),
  };
}

// ─── 派出去的任务里哪些有风险 ───────────────────────────────────────────────

export interface RiskInput {
  taskId: string;
  title: string;
  assigneeName: string;
  status: MmTaskStatus;
  percent: number;
  due: string;
  /** 开始日期（直接建的任务有） */
  start?: string;
  /** 开始算时间的点：接收时间 / 下发时间（没有开始日期时用） */
  startedAt: number;
  /** 最近一次进度更新（没更新过 = 接收 / 下发时间） */
  lastProgressAt: number;
  /** 等接收：从什么时候开始等（调整后重新接收的从调整时算） */
  waitingSince?: number;
  hasObjection: boolean;
}

const ymdLocal = (ms: number): string => {
  const d = new Date(ms);
  const p = (x: number): string => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const ymdStartMs = (s: string): number => { const [y, m, d] = s.split('-').map(Number) as [number, number, number]; return new Date(y, m - 1, d).getTime(); };

const pctOf = (x: { percent: number }): number => Math.round(Number(x.percent) || 0);

/**
 * 风险分（只用来排序）和事实：逾期天数、多少天没更新进度、进度落后于时间、等接收多少天、有异议、快到期还差得多。
 */
export function scoreRisk(x: RiskInput, now: number): { score: number; facts: string[] } {
  const facts: string[] = [];
  let score = 0;
  const today = ymdLocal(now);
  const running = x.status === 'not_started' || x.status === 'in_progress';
  const dueOk = isYmd(x.due);
  const overdue = dueOk && today > x.due ? daysBetween(x.due, today) : 0;
  if (overdue > 0) {
    score += 40 + Math.min(overdue, 30) * 8;
    facts.push(x.status === 'to_accept' ? i18nT('已过截止日 {n} 天还没接收', { n: overdue }) : i18nT('已逾期 {n} 天', { n: overdue }));
  }
  if (x.status === 'to_accept' && x.waitingSince) {
    const wait = Math.floor((now - x.waitingSince) / DAY);
    if (wait >= 1) {
      score += Math.min(wait, 20) * 6;
      if (!overdue) facts.push(i18nT('{n} 天还没接收', { n: wait }));
    }
  }
  if (running) {
    const stale = Math.floor((now - x.lastProgressAt) / DAY);
    if (stale >= 3) {
      score += Math.min(stale - 2, 30) * 3;
      facts.push(i18nT('{n} 天没更新进度', { n: stale }));
    }
    if (dueOk && !overdue) {
      const from = x.start && isYmd(x.start) ? ymdStartMs(x.start) : x.startedAt;
      const to = ymdStartMs(x.due) + DAY;
      const span = to - from;
      if (span > 0) {
        const elapsed = Math.round(Math.min(1, Math.max(0, (now - from) / span)) * 100);
        const pct = Math.round(Number(x.percent) || 0);
        const gap = elapsed - pct;
        if (elapsed >= 30 && gap >= 25) {
          score += Math.round(gap * 0.8);
          facts.push(i18nT('进度 {p0}%，时间已过 {p1}%', { p0: pct, p1: elapsed }));
        }
      }
      const left = daysBetween(today, x.due);
      if (left >= 0 && left <= 2 && (Number(x.percent) || 0) < 80) {
        score += (3 - left) * 8;
        facts.push(left === 0 ? i18nT('今天到期') : i18nT('还有 {n} 天到期', { n: left }));
      }
    }
  }
  if (x.hasObjection) {
    score += 15;
    facts.push(i18nT('有异议在处理'));
  }
  return { score: facts.length ? score : 0, facts };
}

/**
 * assist.followup.risk：按风险分取前 8 项，一次调用让模型写一句判断和催办话术（按任务 id）；
 * 模型不可用或某项没写出来：判断留空、话术用模板。
 */
export async function riskReport(i: { items: RiskInput[]; now: number; llm: MmLlm; max?: number }): Promise<Array<Omit<MmAssistRiskItem, 'followupId'>>> {
  const scored = i.items.map((x) => ({ x, ...scoreRisk(x, i.now) })).filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.x.due.localeCompare(b.x.due) || a.x.taskId.localeCompare(b.x.taskId))
    .slice(0, i.max ?? 8);
  if (!scored.length) return [];
  const lines = scored.map((r) => `${r.x.taskId} | ${r.x.title} | ${r.x.assigneeName} | ${STATUS_EN[r.x.status] || r.x.status} | ${pctOf(r.x)}% | ${r.x.due || '-'} | ${r.facts.join('; ')}`).join('\n');
  const j = await askJson(i.llm, followupRiskPrompt({ tasks: lines }), LONG_TIMEOUT_MS);
  const map: Record<string, any> = j && j.items && typeof j.items === 'object' && !Array.isArray(j.items) ? j.items : {};
  return scored.map((r) => {
    const allowed = tokensOf(r.x.title, r.x.due, r.facts.join(' '), r.x.assigneeName, String(pctOf(r.x)));
    const got = Object.hasOwn(map, r.x.taskId) ? map[r.x.taskId] : null;
    const reason = guard(textOf(got?.reason, 200), allowed);
    const message = guard(textOf(got?.message, 300), allowed)
      || i18nT('{p0}你好，「{p1}」{p2}，麻烦抽空更新一下进度，有困难随时说。', { p0: r.x.assigneeName, p1: r.x.title, p2: r.facts.join(i18nT('，')) });
    return { taskId: r.x.taskId, title: r.x.title, assigneeName: r.x.assigneeName, score: r.score, facts: r.facts, reason, message };
  });
}

// ─── 单件催办：首页「待跟进」点「催办」时起草的话 ─────────────────────────────

/** 每类待跟进要对方做什么（给模型看） */
const NUDGE_NEED_EN: Record<MmFollowupType, string> = {
  speech_confirm: 'check and confirm what they said in the meeting (their own speech in the minutes)',
  plan_confirm: 'confirm the execution plan of the meeting',
  accept_task: 'accept the task assigned to them',
  dept_reply: 'respond to the rejected objection on the task: accept the rejection or submit it for arbitration',
  task_overdue: 'the task is past its due date: update its progress',
  task_progress: 'update the progress of the task',
};

/** 模型不可用 / 没写出来时的催办话术（事实放在括号里，没有事实就不放） */
function nudgeTemplate(type: MmFollowupType, names: string, title: string, facts: string): string {
  const p = { p0: names, p1: title, p2: facts ? i18nT('（{p0}）', { p0: facts }) : '' };
  switch (type) {
    case 'speech_confirm': return i18nT('{p0}你好，「{p1}」还等你确认会上的发言{p2}，麻烦抽空看一下。', p);
    case 'plan_confirm': return i18nT('{p0}你好，「{p1}」的执行方案还等你确认{p2}，麻烦抽空看一下。', p);
    case 'accept_task': return i18nT('{p0}你好，任务「{p1}」还等你接收{p2}，麻烦抽空看一下，有困难随时说。', p);
    case 'dept_reply': return i18nT('{p0}你好，任务「{p1}」的异议驳回还等你回应{p2}，麻烦抽空看一下。', p);
    case 'task_overdue': return i18nT('{p0}你好，任务「{p1}」已经过了截止日{p2}，麻烦抽空更新一下进度，有困难随时说。', p);
    default: return i18nT('{p0}你好，任务「{p1}」该更新进度了{p2}，有困难随时说。', p);
  }
}

/**
 * assist.followup.draft：一件待跟进 → 一句话判断 + 催办的话（事实由调用方用代码算好）。
 * 模型不可用 / 没写出来：判断留空、话术用模板；材料里没有的数字整句删掉。
 */
export async function nudgeDraft(i: {
  followupId: string; type: MmFollowupType; title: string; details: string; names: string[]; facts: string[]; llm: MmLlm;
}): Promise<MmAssistNudgeDraft> {
  const names = i.names.join(i18nT('、'));
  const j = await askJson(i.llm, followupNudgePrompt({ need: NUDGE_NEED_EN[i.type], title: i.title, details: i.details, names, facts: i.facts.join('; ') }), ASK_TIMEOUT_MS);
  const allowed = tokensOf(i.title, i.details, i.facts.join(' '), names);
  const reason = guard(textOf(j?.reason, 200), allowed);
  const message = guard(textOf(j?.message, 300), allowed) || nudgeTemplate(i.type, names, i.title, i.facts.join(i18nT('，')));
  return { followupId: i.followupId, facts: i.facts, reason, message };
}

// ─── 一句话建会议：时间、认人、认项目 ───────────────────────────────────────

export interface ParsedTime {
  time: number;
  /** 说了哪天 */
  dayGiven: boolean;
  /** 说了几点 */
  clockGiven: boolean;
  /** 只说了「三点」没说上午下午：按下午算的 */
  assumedPm: boolean;
}

const WEEKDAY_IDX: Record<string, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6 };
const EN_WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function weekdayIdx(ch: string): number {
  if (/^\d$/.test(ch)) return WEEKDAY_IDX[ch] ?? -1;
  // 一 … 六 → 0 … 5；日 / 天 → 6（周一是一周的第一天）
  // i18n-ignore：星期几的中文字，拿去和原话比对，不是界面文案
  const k = '一二三四五六'.indexOf(ch);
  return k >= 0 ? k : /[日天]/.test(ch) ? 6 : -1;
}

/**
 * 把「明天下午三点」「下周一上午 10 点」「12月15日 14:30」「tomorrow 3pm」换算成本地时间的毫秒时间戳（按 now 算）。
 * 只说了哪天 → 按上午 9 点（说了上午 / 下午 / 晚上就按 9 / 14 / 19 点）；只说了几点 → 今天（已经过了就明天）；
 * 「三点」没说上午下午、1~6 点按下午算。都说不清 / 不在合理范围（2000 年起、十年内）返回 null。
 */
export function parseTimePhrase(raw: string, now: number): ParsedTime | null {
  const s = toHalfWidth(String(raw || '')).replace(/\s+/g, ' ').trim().toLowerCase();
  if (!s) return null;
  const base = new Date(now);
  const today = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const plus = (n: number): Date => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);
  const exact = (y: number, mo: number, d: number): Date | null => {
    const dt = new Date(y, mo - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null;
  };
  const todayIdx = (today.getDay() + 6) % 7;
  let day: Date | null = null;
  let m: RegExpExecArray | null;
  if ((m = /(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(s))) {
    day = exact(Number(m[1]), Number(m[2]), Number(m[3]));
    if (!day) return null;
  } else if ((m = /(\d{1,2}|[一二三四五六七八九十]{1,3})\s*月\s*(\d{1,2}|[一二三四五六七八九十]{1,3})\s*[日号]?/.exec(s))) {
    const mo = numOf(m[1]!);
    const d = numOf(m[2]!);
    if (!mo || !d) return null;
    let dt = exact(today.getFullYear(), mo, d);
    if (dt && today.getTime() - dt.getTime() > 180 * DAY) dt = exact(today.getFullYear() + 1, mo, d);
    if (!dt) return null;
    day = dt;
  } else if (/大后天/.test(s)) day = plus(3);
  else if (/后天|day after tomorrow/.test(s)) day = plus(2);
  else if (/明天|明日|明早|明晚|明儿|tomorrow/.test(s)) day = plus(1);
  else if (/今天|今日|今早|今晚|今儿|today|tonight/.test(s)) day = plus(0);
  else if (/前天/.test(s)) day = plus(-2);
  else if (/昨天|昨日|昨晚|yesterday/.test(s)) day = plus(-1);
  else if ((m = /(下下|下个?|上个?|这个?|本)?\s*(?:周|星期|礼拜)\s*([一二三四五六日天1-7])/.exec(s))) {
    const target = weekdayIdx(m[2]!);
    if (target < 0) return null;
    const pre = m[1] || '';
    if (/^下下/.test(pre)) day = plus(14 - todayIdx + target);
    else if (/^下/.test(pre)) day = plus(7 - todayIdx + target);
    else if (/^上/.test(pre)) day = plus(-7 - todayIdx + target);
    else if (pre) day = plus(target - todayIdx);
    else day = plus((target - todayIdx + 7) % 7);
  } else if ((m = /\b(next|this)?\s*(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.exec(s))) {
    const target = EN_WEEKDAYS.indexOf(m[2]!);
    if (m[1] === 'this') day = plus(target - todayIdx);
    else {
      const diff = (target - todayIdx + 7) % 7;
      day = plus(m[1] === 'next' && diff === 0 ? 7 : diff);
    }
  } else if ((m = /(?:^|[^\d月])(\d{1,2}|[一二三四五六七八九十]{1,3})\s*[日号](?![楼线厂房车间仓门机位])/.exec(s))) {
    const d = numOf(m[1]!);
    if (!d) return null;
    let dt = exact(today.getFullYear(), today.getMonth() + 1, d);
    if (!dt || dt.getTime() < today.getTime()) {
      const next = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      dt = exact(next.getFullYear(), next.getMonth() + 1, d);
    }
    if (!dt) return null;
    day = dt;
  }

  const pmWord = /(下午|午后|傍晚|晚上|今晚|明晚|昨晚|夜里|夜间)/.test(s) || /\b(pm|p\.m\.|evening|afternoon|tonight)\b/.test(s);
  const amWord = /(凌晨|早上|早晨|清晨|上午|今早|明早)/.test(s) || /\b(am|a\.m\.|morning)\b/.test(s);
  const noonWord = /中午|\bnoon\b/.test(s);
  const eveningWord = /(晚上|今晚|明晚|昨晚|夜里|夜间)/.test(s) || /\b(evening|tonight)\b/.test(s);
  let hour = -1;
  let minute = 0;
  let explicitAmPm = false;
  if ((m = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)/.exec(s))) {
    hour = Number(m[1]);
    minute = m[2] ? Number(m[2]) : 0;
    const pm = m[3]!.startsWith('p');
    if (pm && hour < 12) hour += 12;
    if (!pm && hour === 12) hour = 0;
    explicitAmPm = true;
  } else if ((m = /(\d{1,2})\s*[:：]\s*(\d{2})/.exec(s))) {
    hour = Number(m[1]);
    minute = Number(m[2]);
  } else if ((m = /(\d{1,2}|[零〇一二两三四五六七八九十]{1,3})\s*[点點时時](?:\s*(半|一刻|三刻|(\d{1,2}|[零〇一二两三四五六七八九十]{1,3})\s*分?))?/.exec(s))) {
    const h = numOf(m[1]!);
    if (h === null) return null;
    hour = h;
    if (m[2] === '半') minute = 30;
    else if (m[2] === '一刻') minute = 15;
    else if (m[2] === '三刻') minute = 45;
    else if (m[4]) minute = numOf(m[4]) ?? 0;
  } else if ((m = /\bat\s+(\d{1,2})(?::(\d{2}))?\b/.exec(s))) {
    hour = Number(m[1]);
    minute = m[2] ? Number(m[2]) : 0;
  }
  let assumedPm = false;
  const clockGiven = hour >= 0;
  if (clockGiven && !explicitAmPm) {
    if (pmWord && hour < 12) hour += 12;
    else if (noonWord && hour <= 2) hour += 12;
    else if (!pmWord && !amWord && !noonWord && hour >= 1 && hour <= 6) { hour += 12; assumedPm = true; }
  }
  if (!clockGiven) {
    if (!day && !pmWord && !amWord && !noonWord) return null;
    hour = eveningWord ? 19 : pmWord ? 14 : noonWord ? 12 : 9;
    minute = 0;
  }
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  const dayGiven = !!day;
  let d = day ?? plus(0);
  let t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute).getTime();
  if (!dayGiven && t < now) {
    d = plus(1);
    t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute).getTime();
  }
  if (t < TIME_MIN || t > now + TIME_AHEAD_MS) return null;
  return { time: t, dayGiven, clockGiven, assumedPm };
}

/** 称谓后缀 / 「老 · 小」前缀（「林总」「王经理」「小林」）：去掉后按姓找 */
const TITLE_SUFFIX_RE = /(总经理|副总|经理|总监|主管|主任|老师|部长|处长|科长|组长|工程师|老板|同学|总|工|姐|哥)$/;
const SELF_RE = /^(我|我自己|本人|自己|me|myself|i)$/i;

/**
 * 说的名字 → 在职的人：完全一致 → 唯一的开头一致 / 互相包含（至少两个字）→ 「林总」「小林」按姓唯一匹配。
 * 「我」= 本人。同名的、对不上的分别返回。
 */
export function matchPeople(names: string[], people: Array<{ id: string; name: string }>, meId: string): { ids: string[]; unmatched: string[]; ambiguous: string[] } {
  const ids: string[] = [];
  const unmatched: string[] = [];
  const ambiguous: string[] = [];
  for (const raw of names) {
    const said = String(raw || '').replace(/\s+/g, '').trim().slice(0, 40);
    if (!said) continue;
    if (SELF_RE.test(said)) { if (!ids.includes(meId)) ids.push(meId); continue; }
    const one = (list: Array<{ id: string; name: string }>): 'none' | 'many' | string => {
      const u = uniq(list.map((p) => p.id));
      return !u.length ? 'none' : u.length > 1 ? 'many' : u[0]!;
    };
    const lower = said.toLowerCase();
    let r = one(people.filter((p) => p.name.replace(/\s+/g, '').toLowerCase() === lower));
    if (r === 'none' && Array.from(said).length >= 2) {
      r = one(people.filter((p) => p.name.startsWith(said)));
      if (r === 'none') r = one(people.filter((p) => { const n = p.name.replace(/\s+/g, ''); return Array.from(n).length >= 2 && (n.includes(said) || said.includes(n)); }));
    }
    if (r === 'none') {
      const core = said.replace(TITLE_SUFFIX_RE, '').replace(/^[老小]/, '');
      if (core && core !== said) {
        r = one(people.filter((p) => p.name === core));
        if (r === 'none') r = one(people.filter((p) => p.name.startsWith(core)));
      }
    }
    if (r === 'many') ambiguous.push(said);
    else if (r === 'none') unmatched.push(said);
    else if (!ids.includes(r)) ids.push(r);
  }
  return { ids, unmatched: uniq(unmatched), ambiguous: uniq(ambiguous) };
}

/**
 * 会议助手用的认人（2.13.0 审查）：只认完全一致的名字（去掉「老师 / 总 / 经理」这类称谓后完全一致也算）。
 * 差一点的（「刘洋洋」⊃「刘洋」、「刘洋」⊂「刘洋洋」、「赵总」）一律不对上：只有一位像的给出 suggest（让人在卡片上选），
 * 几位都像的标 ambiguous。会议页「一句话建会议」等别处仍用 matchPeople。
 */
export function matchPersonExact(said: string, people: Array<{ id: string; name: string }>, meId: string): { id: string | null; ambiguous: boolean; suggest?: string } {
  const x = String(said || '').replace(/\s+/g, '').trim().slice(0, 40);
  if (!x) return { id: null, ambiguous: false };
  if (SELF_RE.test(x)) return { id: meId, ambiguous: false };
  const norm = (n: string): string => n.replace(/\s+/g, '').toLowerCase();
  const exact = (w: string): string[] => uniq(people.filter((p) => norm(p.name) === w.toLowerCase()).map((p) => p.id));
  let hit = exact(x);
  let core = x;
  // 「刘洋洋老师」「赵磊经理」：去掉称谓再比一次（只去一层，不去「老 / 小」前缀）
  if (!hit.length) {
    const c = x.replace(TITLE_SUFFIX_RE, '');
    if (c && c !== x && Array.from(c).length >= 2) { core = c; hit = exact(c); }
    else if (c && c !== x) core = c;
  }
  if (hit.length === 1) return { id: hit[0]!, ambiguous: false };
  if (hit.length > 1) return { id: null, ambiguous: true };
  // 差一点的：互相包含（至少两个字），或「赵总 / 小刘 / 老赵」这种只说了姓
  const bare = core.replace(/^[老小]/, '').toLowerCase();
  const near = uniq(people.filter((p) => {
    const n = p.name.replace(/\s+/g, '').toLowerCase();
    if (Array.from(n).length < 2) return false;
    if (Array.from(bare).length === 1) return /[\u4e00-\u9fff]/.test(bare) && n.startsWith(bare);
    return n.includes(bare) || bare.includes(n);
  }).map((p) => p.id));
  if (near.length > 1) return { id: null, ambiguous: true };
  if (near.length === 1) return { id: null, ambiguous: false, suggest: people.find((p) => p.id === near[0])!.name };
  return { id: null, ambiguous: false };
}

// i18n-ignore：名字后面紧跟着的这些字 / 说法说明名字到此为止（「刘洋明天去」「刘洋整理报表」）；别的汉字说明说的是更长的名字（「刘洋明」「刘洋洋」）
const NAME_END_WORD = /^(?:\s|[，,。.;；:：!！?？、"'“”「」『』()（）\[\]【】<>《》/\\|·~～-]|$|大后天|后天|明天|今天|今晚|明晚|上午|下午|中午|晚上|早上|傍晚|本周|这周|下周|下下周|上周|周[一二三四五六日天1-7]|星期|礼拜|月底|月末|年底|\d|老师|总监|总经理|经理|主管|主任|部长|处长|科长|组长|工程师|同学|老板|总|尽快|尽早|马上|立刻|立即|立马|赶紧|赶快|抓紧|务必|重新|继续|全权|全力|独立|独自|亲自|自己|自行|今年|明年|这个月|下个月|本月|月内|周内)/;
const NAME_END_CHAR = /^[和与跟及同去来做为当担作负责处理跟进完成主持参加出席整理写准备检查核对确认联系调研统计提交出安排建派加拉移踢退也都一的吧了呢啊吗进入到在从把将给让叫是说看查改修测评审汇分设采对沟拜跑接领交发送通打约开组召牵协配帮带盯催问回签填录读算画拍剪买订办管推等这那每个项条位盘复招维优培报上下搬清收寄取拿搞弄讲演讨谈拟起草制编翻校验批续付支运装拆换补删减提升关停搭排列选挑请邀陪见访落执试找核搜归整再先还就要得必]/;

/** 名字在 text 的 at 处结束后，后面是不是名字的边界；不是的话说的其实是更长的名字（返回那几个多出来的字，最多补到 4 个字） */
export function nameTail(text: string, at: number, name: string): string {
  const rest = text.slice(at);
  if (NAME_END_WORD.test(rest) || NAME_END_CHAR.test(rest)) return '';
  let extra = '';
  for (const ch of Array.from(rest)) {
    if (!/[\u4e00-\u9fff]/.test(ch) || Array.from(name).length + Array.from(extra).length >= 4) break;
    const after = rest.slice(extra.length);
    if (extra && (NAME_END_WORD.test(after) || NAME_END_CHAR.test(after))) break;
    extra += ch;
  }
  return extra;
}

/**
 * 原话里出现的人（会议助手用）：名字后面要是名字的边界才算说到了他；「刘洋洋」「刘洋明」只包含了「刘洋」的，记进 near（说的是谁、像谁）。
 * 「刘洋」和「刘洋洋」都在通讯录里、话里说的是「刘洋洋」时只认刘洋洋。
 */
export function namesInText<P extends { id: string; name: string }>(text: string, people: P[]): { hits: P[]; near: Array<{ said: string; suggest: string }> } {
  const t = String(text || '');
  const sorted = people.filter((p) => Array.from(p.name.replace(/\s+/g, '')).length >= 2).sort((a, b) => b.name.length - a.name.length);
  const taken: Array<[number, number]> = [];
  const hits: P[] = [];
  const near: Array<{ said: string; suggest: string }> = [];
  for (const p of sorted) {
    const n = p.name.replace(/\s+/g, '');
    let from = 0;
    for (;;) {
      const i = t.indexOf(n, from);
      if (i < 0) break;
      from = i + 1;
      if (taken.some(([a, b]) => i >= a && i < b)) continue;
      const extra = nameTail(t, i + n.length, n);
      taken.push([i, i + n.length + extra.length]);
      if (!extra) { if (!hits.includes(p)) hits.push(p); }
      else if (!near.some((x) => x.said === n + extra)) near.push({ said: n + extra, suggest: p.name });
    }
  }
  return { hits, near };
}

/** 说的项目名 → 可选的项目（完全一致 → 去掉「项目」两字后一致 → 唯一的互相包含，至少两个字） */
export function matchProjects(names: string[], projects: Array<{ id: string; name: string }>): { ids: string[]; unmatched: string[] } {
  const ids: string[] = [];
  const unmatched: string[] = [];
  const bare = (s: string): string => s.replace(/\s+/g, '').replace(/(项目|project)$/i, '').toLowerCase();
  for (const raw of names) {
    const said = String(raw || '').trim().slice(0, 60);
    if (!said) continue;
    const b = bare(said);
    let hit = projects.filter((p) => p.name.trim() === said);
    if (!hit.length && b) hit = projects.filter((p) => bare(p.name) === b);
    if (!hit.length && Array.from(b).length >= 2) hit = projects.filter((p) => { const n = bare(p.name); return Array.from(n).length >= 2 && (n.includes(b) || b.includes(n)); });
    if (hit.length === 1) { if (!ids.includes(hit[0]!.id)) ids.push(hit[0]!.id); } else unmatched.push(said);
  }
  return { ids, unmatched: uniq(unmatched) };
}

const pad2 = (x: number): string => String(x).padStart(2, '0');
const fmtLocal = (ms: number): string => { const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };

/**
 * assist.meeting.draft（不含 carryOver，那个要查数据，在 service 里算）：模型只抽原话（主题、说时间的词、人名、项目名），
 * 时间由代码换算，人和项目由代码对。模型不可用：按原话直接找（全名出现在话里的人 / 项目），时间从整句里认。
 */
export async function draftMeeting(i: {
  text: string; now: number; meId: string;
  people: Array<{ id: string; name: string }>;
  projects: Array<{ id: string; name: string }>;
  llm: MmLlm;
  /** 会议助手：人名只认完全一致的（差一点的不对上，提示「是不是某某」）；会议页的一句话建会议不传，照旧 */
  exactNames?: boolean;
}): Promise<{ title: string; time: number | null; hostId: string; attendeeIds: string[]; projectIds: string[]; hints: string[] }> {
  const text = String(i.text || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  const hints: string[] = [];
  const j = await askJson(i.llm, meetingDraftPrompt({ text }), ASK_TIMEOUT_MS);
  const allowed = tokensOf(text);
  const fallbackTitle = truncate(text.split(/[，。,.;；!！?？\n]/)[0] || text, 30);
  let title = '';
  let timeWords = '';
  let hostSaid = '';
  let peopleSaid: string[] = [];
  let projectsSaid: string[] = [];
  if (j) {
    title = guard(textOf(j.title, 60), allowed);
    timeWords = textOf(j.time, 60);
    hostSaid = textOf(j.host, 40);
    peopleSaid = (Array.isArray(j.people) ? j.people : []).map((x: unknown) => textOf(x, 40)).filter(Boolean).slice(0, 50);
    projectsSaid = (Array.isArray(j.projects) ? j.projects : []).map((x: unknown) => textOf(x, 60)).filter(Boolean).slice(0, 10);
  } else {
    hints.push(i18nT('AI 暂时不可用，已按原话识别，请核对'));
    const norm = text.replace(/\s+/g, '');
    if (i.exactNames) {
      const found = namesInText(norm, i.people);
      peopleSaid = [...found.hits.map((p) => p.name), ...found.near.map((x) => x.said)];
    } else peopleSaid = i.people.filter((p) => Array.from(p.name).length >= 2 && norm.includes(p.name.replace(/\s+/g, ''))).map((p) => p.name);
    projectsSaid = i.projects.filter((p) => Array.from(p.name).length >= 2 && norm.includes(p.name.replace(/\s+/g, ''))).map((p) => p.name);
  }
  if (!title) title = fallbackTitle;

  // 时间：先认模型摘出来的那几个字，认不出再从整句里认
  const parsed = (timeWords ? parseTimePhrase(timeWords, i.now) : null) ?? parseTimePhrase(text, i.now);
  const time = parsed?.time ?? null;
  if (!parsed) hints.push(i18nT('没说清楚开会时间，请自己选'));
  else {
    if (!parsed.dayGiven) hints.push(i18nT('没说哪天，按最近的 {p0} 算的，请核对', { p0: fmtLocal(parsed.time) }));
    if (!parsed.clockGiven) hints.push(i18nT('没说几点，先按 {p0} 填的，请核对', { p0: fmtLocal(parsed.time) }));
    else if (parsed.assumedPm) hints.push(i18nT('没说上午还是下午，按 {p0} 算的，请核对', { p0: fmtLocal(parsed.time) }));
  }

  let hostId = i.meId;
  if (hostSaid && i.exactNames) {
    const h = matchPersonExact(hostSaid, i.people, i.meId);
    if (h.id) hostId = h.id;
    else if (h.suggest) hints.push(i18nT('通讯录里没有主持人「{n}」，是「{m}」吗？先按你自己填的，请在卡片上选', { n: hostSaid, m: h.suggest }));
    else hints.push(i18nT('没找到主持人「{p0}」，先按你自己填的', { p0: hostSaid }));
  } else if (hostSaid) {
    const h = matchPeople([hostSaid], i.people, i.meId);
    if (h.ids.length === 1) hostId = h.ids[0]!;
    else hints.push(i18nT('没找到主持人「{p0}」，先按你自己填的', { p0: hostSaid }));
  }
  if (i.exactNames) {
    const ids: string[] = [];
    for (const n of uniq(peopleSaid)) {
      const r = matchPersonExact(n, i.people, i.meId);
      if (r.id) { if (!ids.includes(r.id)) ids.push(r.id); }
      else if (r.ambiguous) hints.push(i18nT('有几位同名的「{p0}」，请自己选', { p0: n }));
      else if (r.suggest) hints.push(i18nT('通讯录里没有「{n}」，是「{m}」吗？请在卡片上选', { n, m: r.suggest }));
      else hints.push(i18nT('通讯录里没找到「{p0}」，请自己选参会人', { p0: n }));
    }
    const pj = matchProjects(projectsSaid, i.projects);
    for (const n of pj.unmatched) hints.push(i18nT('没找到你能关联的进行中项目「{p0}」', { p0: n }));
    return { title, time, hostId, attendeeIds: ids.filter((id) => id !== hostId), projectIds: pj.ids, hints: uniq(hints) };
  }
  const pm = matchPeople(peopleSaid, i.people, i.meId);
  for (const n of pm.ambiguous) hints.push(i18nT('有几位同名的「{p0}」，请自己选', { p0: n }));
  for (const n of pm.unmatched) hints.push(i18nT('通讯录里没找到「{p0}」，请自己选参会人', { p0: n }));
  const pj = matchProjects(projectsSaid, i.projects);
  for (const n of pj.unmatched) hints.push(i18nT('没找到你能关联的进行中项目「{p0}」', { p0: n }));
  return {
    title,
    time,
    hostId,
    attendeeIds: pm.ids.filter((id) => id !== hostId),
    projectIds: pj.ids,
    hints: uniq(hints),
  };
}

// ─── 看板问答 ─────────────────────────────────────────────────────────────


function countsLine(c: MmBoardCounts): string {
  return `total ${c.total}, waiting to be accepted ${c.toAccept}, not started ${c.notStarted}, in progress ${c.inProgress}, progress waiting for approval ${c.pendingApproval}, done ${c.done}, overdue ${c.overdue}, completion rate ${c.completionRate}%, average progress ${c.avgPercent}%`;
}

/** 看板 → 给模型的事实（部门 D1…、任务 T1…）；refs 把编号对回 id */
export function boardFacts(b: MmBoard, o: { projectLabel?: string; maxTasks?: number } = {}): { text: string; taskRefs: Map<string, string>; deptRefs: Map<string, string> } {
  const taskRefs = new Map<string, string>();
  const deptRefs = new Map<string, string>();
  const lines: string[] = [];
  lines.push(`Scope: ${b.scope.all ? 'the whole company' : `departments led by the asker: ${b.scope.deptNames.join(', ') || '-'} (and their sub-departments)`}`);
  lines.push(`Project filter: ${o.projectLabel || 'all projects'}`);
  lines.push(`Today: ${ymdLocal(b.generatedAt)}`);
  lines.push(`Overview (cancelled tasks not counted): ${countsLine(b.overview)}`);
  lines.push('Departments (ref | name | level | own tasks | including sub-departments):');
  b.depts.forEach((d, k) => {
    const ref = `D${k + 1}`;
    deptRefs.set(ref, d.deptId);
    lines.push(`${ref} | ${d.name} | ${d.level} | ${countsLine(d.own)} | ${countsLine(d.rollup)}`);
  });
  const pending = new Set(b.pendingApprovalIds);
  const rank = (t: MmBoard['tasks'][number]): number => (t.overdue ? 0 : pending.has(t.id) ? 1 : t.status === 'to_accept' ? 2 : t.status === 'in_progress' ? 3 : t.status === 'not_started' ? 4 : 5);
  const sorted = [...b.tasks].sort((a, c) => rank(a) - rank(c) || (c.overdueDays - a.overdueDays) || a.due.localeCompare(c.due));
  const max = o.maxTasks ?? 80;
  lines.push('Tasks (ref | title | department | assignee | status | progress | due | overdue days | progress waiting for approval):');
  sorted.slice(0, max).forEach((t, k) => {
    const ref = `T${k + 1}`;
    taskRefs.set(ref, t.id);
    lines.push(`${ref} | ${t.title} | ${t.deptName || '-'} | ${t.assigneeName || '-'} | ${STATUS_EN[t.status] || t.status} | ${t.status === 'done' ? 100 : Math.round(t.percent) || 0}% | ${t.due || '-'} | ${t.overdue ? t.overdueDays : 0} | ${pending.has(t.id) ? 'yes' : 'no'}`);
  });
  if (sorted.length > max) lines.push(`(${sorted.length - max} more tasks not listed)`);
  return { text: lines.join('\n'), taskRefs, deptRefs };
}

/** 叙述里材料没有的数字 */
export function unverifiedNumbers(text: string, allowed: Set<string>): string[] {
  // 日期 / 时刻记号（d:12-9、t:9:30…）给模型看时去掉前缀
  return uniq(numberTokens(text).filter((n) => !numberAllowed(n, allowed)).map((n) => n.replace(/^[dymt]:/, '')));
}

/**
 * assist.board.ask：模型按看板事实回答；回答里有事实里没有的数字 → 带着那些数字再问一次；
 * 还对不上就删掉含这些数字的句子，末尾注明「部分数字无法核对，已省略」。任务 / 部门编号只认给过的。模型不可用抛错。
 */
export async function answerBoard(i: { question: string; facts: ReturnType<typeof boardFacts>; llm: MmLlm }): Promise<MmAssistBoardAnswer> {
  const question = String(i.question || '').trim().slice(0, 500);
  // 看板是统计数字：日期不给单个数字作证
  const allowed = allowedNumbers(i.facts.text, { strict: true });
  let j = await askJson(i.llm, boardAskPrompt({ facts: i.facts.text, question }), LONG_TIMEOUT_MS);
  if (!j) throw aiUnavailableError();
  let answer = textOf(j.answer, 1500, true);
  let bad = unverifiedNumbers(answer, allowed);
  if (bad.length) {
    const j2 = await askJson(i.llm, boardAskPrompt({ facts: i.facts.text, question, bad }), LONG_TIMEOUT_MS);
    const a2 = j2 ? textOf(j2.answer, 1500, true) : '';
    if (j2 && a2) { j = j2; answer = a2; bad = unverifiedNumbers(answer, allowed); }
  }
  if (bad.length) {
    const kept = guardNumbers(answer, allowed).text;
    const note = i18nT('（部分数字无法核对，已省略）');
    answer = kept ? `${kept}${note}` : note;
  }
  if (!answer) answer = i18nT('没能回答这个问题，换个问法试试');
  const refs = (raw: unknown, map: Map<string, string>): string[] => uniq((Array.isArray(raw) ? raw : [])
    .map((x) => String(x ?? '').trim().toUpperCase()).map((x) => map.get(x)).filter((x): x is string => !!x)).slice(0, 30);
  return { answer, taskIds: refs(j.tasks, i.facts.taskRefs), deptIds: refs(j.depts, i.facts.deptRefs) };
}
