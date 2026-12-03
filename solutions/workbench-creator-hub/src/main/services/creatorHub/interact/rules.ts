/**
 * 自动回复规则引擎（纯函数，可单测）：校验规则、匹配评论 / 私信、按文案模式决定这一条起草成什么。
 *
 * 规则只「起草」：匹配上的评论 / 私信生成草稿进审核队列，人逐条或批量确认后，由人在平台上亲自发出。
 * 没有「免审直发」、没有发送频控（我们根本不自动发）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import {
  COMMENT_RULE_PLATFORMS, DM_RULE_PLATFORMS, type CommentLevel, type DraftIssue, type QueueItem, type QueueState,
  type ReplyRule, type RichComment, type RuleLevel, type RuleMatchMode, type RuleSource, type RuleTextMode,
  type DmReply,
} from '../../../../shared/creatorHub/interact/types';
import { CreatorHubError } from '../core';
import { compactText, normalizeText, stableId, tidyText } from '../extract';
import { checkDraft, issueLabel } from './drafts';
import { compileSafeRegex, safeTest, type RegexError } from './safeRegex';
import { compactLength, parseRelativeTime } from './text';

export const MAX_RULES = 40;
const MAX_TERMS = 30;
const MAX_TEMPLATES = 12;
const MATCH_MODES: readonly RuleMatchMode[] = ['any', 'all', 'regex'];
const LEVELS: readonly RuleLevel[] = ['all', 'top', 'reply'];
const TEXT_MODES: readonly RuleTextMode[] = ['template', 'ai_fallback', 'ai_draft', 'ai_skip'];

function terms(raw: unknown, itemLimit: number, regex = false): string[] {
  // 正则里常有逗号（{0,3}）：正则模式只按换行分
  const list = Array.isArray(raw) ? raw : String(raw ?? '').split(regex ? /\n/ : /\n|[,，、;；]/);
  return [...new Set(list.map((x) => tidyText(String(x ?? '')).slice(0, itemLimit)).filter(Boolean))].slice(0, MAX_TERMS);
}

export function regexErrorLabel(e: RegexError): string {
  switch (e) {
    case 'too_long': return i18nT('正则太长（最多 120 个字符）');
    case 'syntax': return i18nT('正则写法有误');
    case 'backref': return i18nT('正则里不能用反向引用');
    case 'nested': return i18nT('正则里有「量词套量词」，可能卡住，换个写法');
    case 'too_many': return i18nT('正则里的量词太多');
    case 'slow': return i18nT('这个正则匹配太慢，换个更简单的写法');
    default: return i18nT('正则是空的');
  }
}

/**
 * 校验并补齐规则（界面传来的一律不信任）。workTitleOf：作品 id → 标题（只认本账号作品列表里有的）。
 * 不合格直接抛 CreatorHubError（人话原因）。
 */
export function normalizeRule(raw: any, ctx: { now: number; workTitleOf: (platform: CreatorPlatformId, id: string) => string | undefined; personaIds: string[] }): ReplyRule {
  const platform = raw?.platform;
  if (!isCreatorPlatformId(platform)) throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(platform) }));
  const source: RuleSource = raw?.source === 'dm' ? 'dm' : 'comments';
  const allowed = source === 'dm' ? DM_RULE_PLATFORMS : COMMENT_RULE_PLATFORMS;
  if (!allowed.includes(platform)) {
    throw new CreatorHubError('UNSUPPORTED', source === 'dm'
      ? i18nT('私信规则目前只支持小红书和哔哩哔哩')
      : i18nT('这个平台没有评论回复规则（视频号、TikTok、海外小红书请在评论监控里逐条处理）'));
  }
  const match: RuleMatchMode = MATCH_MODES.includes(raw?.match) ? raw.match : 'any';
  const include = terms(raw?.include, match === 'regex' ? 120 : 40, match === 'regex');
  const exclude = terms(raw?.exclude, 40);
  if (match === 'regex') {
    if (!include.length) throw new CreatorHubError('BAD_RULE', i18nT('正则模式至少要写一条正则'));
    for (const p of include) {
      const r = compileSafeRegex(p);
      if ('error' in r) throw new CreatorHubError('BAD_REGEX', i18nT('正则「{p0}」不能用：{p1}', { p0: p.slice(0, 40), p1: regexErrorLabel(r.error) }));
    }
  }
  if (match === 'all' && !include.length) throw new CreatorHubError('BAD_RULE', i18nT('「全部词都要出现」至少要写一个关键词'));
  const textMode: RuleTextMode = TEXT_MODES.includes(raw?.textMode) ? raw.textMode : 'ai_fallback';
  const templates = (Array.isArray(raw?.templates) ? raw.templates : String(raw?.templates ?? '').split('\n'))
    .map((x: unknown) => tidyText(String(x ?? '')).slice(0, 300))
    .filter(Boolean)
    .slice(0, MAX_TEMPLATES) as string[];
  if ((textMode === 'template' || textMode === 'ai_fallback') && !templates.length) {
    throw new CreatorHubError('BAD_RULE', i18nT('「仅模板」和「AI 优先、失败用模板」都要至少写一条模板'));
  }
  const maxChars = Math.min(300, Math.max(0, Math.round(Number(raw?.maxChars) || 0)));
  for (const tpl of templates) {
    const c = checkDraft(tpl.replace(/\{author\}|\{work\}/g, ''), { platform, maxChars: maxChars || undefined, dm: source === 'dm' });
    const bad = c.issues.filter((x) => x !== 'empty');
    if (bad.length) throw new CreatorHubError('BAD_TEMPLATE', i18nT('模板「{p0}」没过草稿检查：{p1}', { p0: tpl.slice(0, 30), p1: bad.map(issueLabel).join('、') }));
  }
  const scope = source === 'comments' && raw?.scope === 'works' ? 'works' : 'recent';
  const works: Array<{ id: string; title: string }> = [];
  if (scope === 'works') {
    for (const w of Array.isArray(raw?.works) ? raw.works.slice(0, 50) : []) {
      const id = String(w?.id ?? w ?? '').slice(0, 40);
      const title = ctx.workTitleOf(platform, id);
      if (title && !works.some((x) => x.id === id)) works.push({ id, title });
    }
    if (!works.length) throw new CreatorHubError('BAD_RULE', i18nT('「指定作品」至少选一条本账号作品（先在「本账号作品」里读取作品列表）'));
  }
  const personaId = ctx.personaIds.includes(String(raw?.personaId)) ? String(raw.personaId) : raw?.personaId === 'custom' ? 'custom' : ctx.personaIds[0] || 'natural';
  const personaText = personaId === 'custom' ? tidyText(String(raw?.personaText || '')).slice(0, 300) : undefined;
  if (personaId === 'custom' && !personaText && textMode !== 'template') throw new CreatorHubError('BAD_RULE', i18nT('选了「自定义人设」就要写一句语气要求'));
  const model = tidyText(String(raw?.model || '')).slice(0, 160);
  if (model && !/^[\w.:@-]+\/[\w.:@/+-]+$/.test(model)) throw new CreatorHubError('BAD_RULE', i18nT('模型写法不对'));
  const id = /^r-[a-f0-9]{12}$/.test(String(raw?.id || '')) ? String(raw.id) : `r-${stableId('rule', platform, String(ctx.now), String(Math.random()))}`;
  const name = tidyText(String(raw?.name || '')).slice(0, 40) || (source === 'dm' ? i18nT('私信自动起草') : i18nT('评论自动起草'));
  return {
    id,
    name,
    platform,
    source,
    enabled: raw?.enabled !== false,
    scope,
    recentWorks: Math.min(50, Math.max(0, Math.round(Number(raw?.recentWorks) || 0))),
    works,
    match,
    include,
    exclude,
    level: source === 'dm' ? 'all' : LEVELS.includes(raw?.level) ? raw.level : 'all',
    minLength: Math.min(200, Math.max(0, Math.round(Number(raw?.minLength) || 0))),
    maxAgeHours: Math.min(24 * 90, Math.max(0, Math.round(Number(raw?.maxAgeHours) || 0))),
    textMode,
    templates,
    personaId,
    ...(personaText ? { personaText } : {}),
    ...(model ? { model } : {}),
    maxChars,
    cooldownMin: source === 'dm' ? Math.min(7 * 24 * 60, Math.max(0, Math.round(Number(raw?.cooldownMin ?? 60)))) : 0,
    createdAt: Number(raw?.createdAt) > 0 ? Number(raw.createdAt) : ctx.now,
    updatedAt: ctx.now,
  };
}

/** 匹配用的一条（评论或私信会话统一成这个形状） */
export interface MatchItem {
  id: string;
  platform: CreatorPlatformId;
  kind: 'comment' | 'dm';
  author: string;
  text: string;
  time?: string;
  /** 读取时刻（时间原文是相对它说的） */
  fetchedAt: number;
  level?: CommentLevel;
  workId?: string;
  workTitle?: string;
  /** 私信：同一会话上一次起草回复的时刻 */
  lastDraftAt?: number;
}

export interface MatchCtx {
  now: number;
  /** 本账号近期作品（按发布先后排好）：用于「近 N 条作品」 */
  recentWorks: Array<{ id: string; title: string }>;
}

export type MissReason = 'platform' | 'source' | 'work' | 'level' | 'length' | 'age' | 'exclude' | 'include' | 'cooldown';

export interface CompiledRule {
  rule: ReplyRule;
  regexes: RegExp[];
}

export function compileRule(rule: ReplyRule): CompiledRule {
  const regexes: RegExp[] = [];
  if (rule.match === 'regex') {
    for (const p of rule.include) {
      const r = compileSafeRegex(p);
      if ('re' in r) regexes.push(r.re);
    }
  }
  return { rule, regexes };
}

function hasTerm(haystack: string, term: string): boolean {
  const t = normalizeText(term).toLowerCase();
  return !!t && haystack.includes(t);
}

function sameTitle(a: string | undefined, b: string): boolean {
  if (!a) return false;
  const x = compactText(a);
  const y = compactText(b);
  if (!x || !y) return false;
  return x === y || (x.length >= 6 && y.startsWith(x.slice(0, 20))) || (y.length >= 6 && x.startsWith(y.slice(0, 20)));
}

/** 这一条够不够规则的条件；不够返回原因（试跑预览里给人看为什么没匹配上） */
export function matchRule(c: CompiledRule, item: MatchItem, ctx: MatchCtx): { ok: true } | { ok: false; reason: MissReason } {
  const r = c.rule;
  if (item.platform !== r.platform) return { ok: false, reason: 'platform' };
  if ((r.source === 'dm') !== (item.kind === 'dm')) return { ok: false, reason: 'source' };
  if (r.source === 'comments') {
    const pool = r.scope === 'works' ? r.works : r.recentWorks > 0 ? ctx.recentWorks.slice(0, r.recentWorks) : null;
    if (pool && !pool.some((w) => (item.workId && w.id === item.workId) || sameTitle(item.workTitle, w.title))) return { ok: false, reason: 'work' };
    if (r.level !== 'all' && item.level !== r.level) return { ok: false, reason: 'level' };
  }
  if (r.source === 'dm' && r.cooldownMin > 0 && item.lastDraftAt && ctx.now - item.lastDraftAt < r.cooldownMin * 60_000) return { ok: false, reason: 'cooldown' };
  if (r.minLength > 0 && compactLength(item.text) < r.minLength) return { ok: false, reason: 'length' };
  if (r.maxAgeHours > 0) {
    const at = parseRelativeTime(item.time, item.fetchedAt) ?? item.fetchedAt;
    if (ctx.now - at > r.maxAgeHours * 3_600_000) return { ok: false, reason: 'age' };
  }
  const hay = normalizeText(item.text).toLowerCase();
  if (r.exclude.some((t) => hasTerm(hay, t))) return { ok: false, reason: 'exclude' };
  if (r.match === 'regex') {
    if (!c.regexes.some((re) => safeTest(re, item.text))) return { ok: false, reason: 'include' };
  } else if (r.include.length) {
    const ok = r.match === 'all' ? r.include.every((t) => hasTerm(hay, t)) : r.include.some((t) => hasTerm(hay, t));
    if (!ok) return { ok: false, reason: 'include' };
  }
  return { ok: true };
}

export function missLabel(r: MissReason | 'handled'): string {
  switch (r) {
    case 'platform': return i18nT('不是这个平台');
    case 'source': return i18nT('来源不对（评论 / 私信）');
    case 'work': return i18nT('不在规则指定的作品里');
    case 'level': return i18nT('层级不符（主评 / 回复）');
    case 'length': return i18nT('原文太短');
    case 'age': return i18nT('超过最大时效');
    case 'exclude': return i18nT('含排除词');
    case 'include': return i18nT('没命中关键词 / 正则');
    case 'cooldown': return i18nT('这个会话还在冷却时间内');
    default: return i18nT('已经处理过');
  }
}

/** AI 给这一条的结果（模型没给 / 出错 = undefined） */
export interface AiResult {
  text?: string;
  /** 模型判断不宜自动回复（辱骂 / 广告 / 无关 / 需要人判断） */
  skip?: boolean;
  /** 草稿检查没过的项 */
  issues?: DraftIssue[];
  error?: string;
}

export interface Outcome {
  /** draft = 有草稿待你审；manual = 没有草稿，交给你写；skip = 按规则跳过这条 */
  kind: 'draft' | 'manual' | 'skip';
  text: string;
  origin?: 'ai' | 'template';
  issues: DraftIssue[];
  note?: string;
}

/**
 * 按文案模式决定这一条起草成什么：
 *   template    → 模板；
 *   ai_fallback → AI 合格用 AI，否则模板；
 *   ai_draft    → AI 合格用 AI，否则留空交给你写；
 *   ai_skip     → AI 合格用 AI，否则跳过这条。
 * 「AI 合格」= 有文字且过了草稿检查。模型判断不宜回复（辱骂 / 广告）时，除「仅模板」外都交给你决定（不拿模板去回广告）。
 */
export function decideOutcome(mode: RuleTextMode, ai: AiResult | undefined, template: string, check: (text: string) => DraftIssue[]): Outcome {
  if (mode === 'template') {
    return { kind: template ? 'draft' : 'manual', text: template, origin: 'template', issues: template ? check(template) : ['empty'] };
  }
  if (ai?.skip) return { kind: mode === 'ai_skip' ? 'skip' : 'manual', text: '', issues: [], note: i18nT('AI 判断这条不宜自动回复（辱骂 / 广告 / 无关），交给你决定') };
  const aiText = tidyText(ai?.text || '');
  const aiIssues = aiText ? check(aiText) : ['empty' as DraftIssue];
  if (aiText && !aiIssues.length) return { kind: 'draft', text: aiText, origin: 'ai', issues: [] };
  const why = ai?.error ? i18nT('AI 没写出来：{p0}', { p0: ai.error.slice(0, 80) }) : aiText ? i18nT('AI 草稿没过检查：{p0}', { p0: aiIssues.join(', ') }) : i18nT('AI 没给出回复');
  if (mode === 'ai_fallback' && template) return { kind: 'draft', text: template, origin: 'template', issues: check(template), note: why };
  if (mode === 'ai_skip') return { kind: 'skip', text: '', issues: [], note: why };
  return { kind: 'manual', text: '', issues: [], note: why };
}

// ── 审核队列（Q09）：从评论记录与私信回复汇出 ─────────

export function commentQueueState(c: RichComment): QueueState {
  if (c.status === 'sent') return 'sent';
  if (c.status === 'approved') return 'approved';
  if (c.status === 'skipped') return 'cancelled';
  return (c.final || c.draft || '').trim() ? 'pending' : 'manual';
}

export function dmQueueState(r: DmReply): QueueState {
  if (r.state === 'sent') return 'sent';
  if (r.state === 'approved') return 'approved';
  if (r.state === 'skipped') return 'cancelled';
  return (r.final ?? r.draft).trim() ? 'pending' : 'manual';
}

export function buildQueue(comments: RichComment[], replies: DmReply[]): QueueItem[] {
  const out: QueueItem[] = [];
  for (const c of comments) {
    if (!c.ruleId) continue;
    out.push({
      kind: 'comment', id: c.id, platform: c.platform, ...(c.accountId ? { accountId: c.accountId } : {}), ruleId: c.ruleId, ruleName: c.ruleName || '',
      author: c.author, source: c.text, ...(c.workTitle ? { workTitle: c.workTitle } : {}),
      text: c.final ?? c.draft ?? '',
      ...(c.draftOrigin ? { origin: c.draftOrigin } : {}), issues: c.draftIssues || [], ...(c.draftNote ? { note: c.draftNote } : {}),
      state: commentQueueState(c), at: c.draftedAt || c.fetchedAt, ...(c.sentAt ? { sentAt: c.sentAt } : {}),
    });
  }
  for (const r of replies) {
    if (!r.ruleId) continue;
    out.push({
      kind: 'dm', id: r.id, platform: r.platform, ...(r.accountId ? { accountId: r.accountId } : {}), ruleId: r.ruleId, ruleName: r.ruleName || '', author: r.name, source: r.source,
      text: r.final ?? r.draft, origin: r.origin, issues: r.issues, ...(r.note ? { note: r.note } : {}), state: dmQueueState(r),
      at: r.createdAt, ...(r.sentAt ? { sentAt: r.sentAt } : {}),
    });
  }
  return out.sort((a, b) => b.at - a.at);
}

export function queueStats(items: QueueItem[]): Record<QueueState, number> & { total: number } {
  const s = { manual: 0, pending: 0, approved: 0, sent: 0, cancelled: 0, total: items.length };
  for (const it of items) s[it.state] += 1;
  return s;
}

/** 复制规则到别的平台（每个平台一个账号）：指定作品是平台专属的，复制后改成「近期作品」 */
export function copyRuleTo(rule: ReplyRule, platform: CreatorPlatformId, now: number): Record<string, unknown> {
  return {
    ...rule,
    id: '',
    platform,
    name: `${rule.name}`.slice(0, 40),
    scope: 'recent',
    works: [],
    enabled: false,
    createdAt: now,
  };
}
