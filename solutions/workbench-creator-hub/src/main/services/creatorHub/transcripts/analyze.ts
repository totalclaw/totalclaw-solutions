/**
 * 文案提取 · 模板（L07–L09）：提示词、模型输出核对、Markdown 渲染（纯逻辑，可单测；调模型在 pipeline / index 里）。
 *
 * 核对规则（与工作台其它功能区同一口径）：
 *   - 凡是「原话」字段，必须逐字出现在逐字稿（或你精校 / 改过的文案）里，对不上就去掉并记一条提示；
 *   - 镜头 / 结构用段号引用，原话由这里按段号原样填入 —— 模型不经手原话；
 *   - 评论只能从给模型的那几条（你本人作品下的评论）里原样挑；
 *   - 改写稿里出现原文没有的数字，标出来给你看（改写本来就是新写的，不删，只提醒）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { appearsIn, compactText, tidyText } from '../extract';
import { firstSecondsText } from './segments';
import { fmtClock } from './subtitle';
import type { BuiltinTemplate, Segment, TranscriptKind } from './types';

export function templateName(t: BuiltinTemplate | string): string {
  switch (t) {
    case 'polish': return i18nT('口播精校纯文案');
    case 'viral': return i18nT('爆款结构拆解');
    case 'shots': return i18nT('分镜逐字脚本表');
    case 'rewrite': return i18nT('跨平台二创改写');
    default: return String(t);
  }
}

/** 界面语言 → 给模型看的语言名 */
// i18n-ignore：给模型看的语言名，不是展示文案
export function langName(locale: string): string {
  switch (locale) {
    case 'en-US': return 'English';
    case 'ar': return 'Arabic (العربية)';
    case 'vi': return 'Vietnamese (Tiếng Việt)';
    case 'ms': return 'Malay (Bahasa Melayu)';
    default: return '简体中文';
  }
}

export interface AnalyzeCtx {
  title: string;
  platformName?: string;
  kind: TranscriptKind;
  segments: Segment[];
  timed: boolean;
  /** 你精校 / 改过的文案（引文也认它） */
  polished?: string;
  /** 页面上的数字原文（汇总库带来的） */
  metric?: string;
  /** 你本人作品下的评论原文（最多 15 条） */
  comments: string[];
  outLang: string;
  extra?: string;
}

const PROMPT_TEXT_CAP = 12_000;

/** 逐字稿给模型看的样子：#段号 [时间] 原话；超长截断并说明 */
export function transcriptBlock(segs: Segment[], timed: boolean, cap = PROMPT_TEXT_CAP): string {
  const lines: string[] = [];
  let used = 0;
  for (let i = 0; i < segs.length; i += 1) {
    const s = segs[i];
    const line = timed ? `#${i} [${fmtClock(s.start)}-${fmtClock(s.end)}] ${s.text}` : `#${i} ${s.text}`;
    if (used + line.length > cap) {
      // i18n-ignore：给模型看的
      lines.push(`（后面还有 ${segs.length - i} 段，略）`);
      break;
    }
    lines.push(line);
    used += line.length + 1;
  }
  return lines.join('\n');
}

function firstSeconds(ctx: AnalyzeCtx): string {
  return firstSecondsText(ctx.segments, 3, ctx.timed);
}

// i18n-ignore：给模型的提示词
function contextBlock(ctx: AnalyzeCtx, withComments: boolean): string[] {
  const kind = ctx.kind === 'text' ? '纯文字动态' : ctx.kind === 'image' ? '图文（画面文字识别）' : ctx.kind === 'audio' ? '音频' : '视频';
  return [
    `作品标题：${ctx.title || '（无）'}`,
    `平台：${ctx.platformName || '本地文件'}；类型：${kind}`,
    ...(ctx.metric ? [`页面上的数据原文：${ctx.metric}`] : []),
    ...(ctx.kind === 'video' || ctx.kind === 'audio' ? [`【前 3 秒】${firstSeconds(ctx) || '（没有）'}`] : []),
    '【逐字稿】（#段号 [时间] 原话）',
    transcriptBlock(ctx.segments, ctx.timed),
    ...(withComments
      ? ['【评论】（你本人作品下的评论原文）', ...(ctx.comments.length ? ctx.comments.map((c, i) => `${i + 1}. ${c}`) : ['（没有读到评论）'])]
      : []),
    ...(ctx.extra ? ['', `补充要求（创作者本人写的，优先照做，但仍须遵守上面的规则）：${ctx.extra}`] : []),
  ];
}

// i18n-ignore：给模型的提示词
export function polishPrompt(text: string, extra?: string): string {
  return [
    '你在帮一位创作者把「他自己作品」的语音转写稿整理成口播精校文案。',
    '要求：',
    '- 只修正转写错误（同音错字、断句、标点），去掉口头禅和无意义的重复（嗯、啊、那个、就是说…），按意思分自然段；',
    '- 不增加原文没有的内容、数字、观点，不改变意思，不总结、不扩写、不加标题；',
    '- 保持原文的语言（原文是英文就输出英文）；',
    '- 只输出整理后的正文，不要任何解释。',
    ...(extra ? [`补充要求（创作者本人写的）：${extra}`] : []),
    '',
    '转写稿：',
    '<<<',
    text,
    '>>>',
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function viralPrompt(ctx: AnalyzeCtx): string {
  return [
    '你在帮一位创作者拆解「他自己发布的作品」为什么有效，方便复用到下一条内容。',
    '只依据下面给出的标题、逐字稿和评论。引用原话的 quote 字段必须从逐字稿里逐字摘抄（可以只摘一部分），不许改写、不许编造；结构与分镜用段号引用，不要抄写原话；评论只能从【评论】里原样挑。',
    `分析说明用 ${ctx.outLang} 写。`,
    '输出 JSON：',
    '{"hook":{"summary":"前 3 秒用了什么钩子、为什么能留住人","quote":"从【前 3 秒】里摘抄的原话，没有就空字符串"},',
    ' "painPoints":[{"point":"击中的痛点 / 需求","quote":"体现它的原话"}],',
    ' "structure":[{"part":"这一段的作用（开头钩子 / 铺垫 / 干货 / 转折 / 结尾引导…）","summary":"这一段做了什么","from":起始段号,"to":结束段号}],',
    ' "shots":[{"from":起始段号,"to":结束段号,"scene":"画面 / 镜头建议","purpose":"这一镜的作用"}],',
    ' "comments":[{"comment":"评论原文","insight":"观众在意什么、和内容哪一段呼应"}],',
    ' "takeaways":["下一条可以复用的做法"]}',
    'painPoints 最多 5 条，structure 最多 8 段，shots 最多 12 镜，comments 最多 8 条，takeaways 最多 5 条；没有评论就给空数组。只输出 JSON，不要解释。',
    '',
    ...contextBlock(ctx, true),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function shotsPrompt(ctx: AnalyzeCtx): string {
  return [
    '把下面这条作品（创作者本人的）的逐字稿整理成分镜逐字脚本表：按意思把相邻段落分成镜头，给出景别、画面内容建议、运镜和备注。',
    '台词不用你写——我会按段号把原话原样填进去。',
    `说明文字用 ${ctx.outLang} 写。`,
    '输出 JSON：{"shots":[{"from":起始段号,"to":结束段号,"shot":"景别（远景 / 全景 / 中景 / 近景 / 特写）","scene":"画面内容建议","camera":"运镜（固定 / 推 / 拉 / 摇 / 跟…）","note":"字幕花字、音效等备注，可以空"}]}',
    '段号按顺序、不重叠，尽量覆盖全部段落，最多 40 镜。只输出 JSON，不要解释。',
    '',
    ...contextBlock(ctx, false),
  ].join('\n');
}

/** 各平台的写法提示（给模型看） */
// i18n-ignore：给模型的提示词
const PLATFORM_STYLE: Record<string, string> = {
  douyin: '抖音：口播短视频，标题 30 字内一句强钩子，正文 1–3 句，3–5 个话题',
  kuaishou: '快手：口语化、接地气，标题 30 字内，3–5 个话题',
  wxchannels: '视频号：稳重可信，标题 30 字内，正文 1–3 句，2–4 个话题',
  xiaohongshu: '小红书：标题 20 字内有情绪价值，正文分段种草（可用少量表情），300 字内，3–5 个话题',
  rednote: '海外小红书（RedNote）：同小红书风格，正文 300 字内，3–5 个话题',
  bilibili: 'B 站：标题信息量足、可带梗，简介式正文 150 字内，3–5 个标签',
  tiktok: 'TikTok：短句、强钩子，正文 150 字符内，3–5 个 hashtag',
  instagram: 'Instagram：第一句抓人，正文 2–4 句，5–8 个 hashtag',
  twitter: 'X：一条推文 260 字符内，最多 2 个 hashtag，标题可空',
  facebook: 'Facebook：2–4 句完整说明，语气亲切，0–3 个 hashtag',
  youtube: 'YouTube：标题 70 字符内含关键词，描述第一行概括 + 两三句补充，3–5 个标签',
};

export const REWRITE_PLATFORMS = Object.keys(PLATFORM_STYLE);

// i18n-ignore：给模型的提示词
export function rewritePrompt(ctx: AnalyzeCtx, platforms: string[]): string {
  return [
    '把下面这条作品（创作者本人的）改写成适合其它平台发布的二次创作文案。',
    '要求：保留原意和事实；不许新增原文没有的数字、价格、效果承诺、人名、机构；按各平台习惯调整标题、语气、长度和话题标签；语言跟随原文（补充要求另有指定时照补充要求）。',
    '目标平台：',
    ...platforms.map((p) => `- ${p}：${PLATFORM_STYLE[p] || p}`),
    `输出 JSON：{"versions":[{"platform":"平台 id（${platforms.join(' / ')}）","title":"标题","body":"正文 / 口播稿","tags":["话题，不带 #"]}]}`,
    '每个平台一条。只输出 JSON，不要解释。',
    '',
    ...contextBlock(ctx, false),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function customPrompt(ctx: AnalyzeCtx, name: string, instruction: string): string {
  return [
    `你在帮创作者处理「他自己作品」的文案（任务：${name}）。`,
    `要求：${instruction}`,
    '规则：只依据下面给出的内容；引用原话时用「」括起来并逐字摘抄逐字稿；不许编造原文没有的数字、事实。',
    `用 ${ctx.outLang} 写（要求里另有指定时照要求）。直接输出结果，可以用 Markdown。`,
    '',
    ...contextBlock(ctx, true),
  ].join('\n');
}

// ── 核对 ──────────────────────────────────────────────────

export class QuoteChecker {
  private readonly sources: string[];

  constructor(segs: Segment[], polished?: string) {
    this.sources = [compactText(segs.map((s) => s.text).join('')), compactText(polished || '')].filter(Boolean);
  }

  ok(quote: unknown): boolean {
    const q = String(quote || '');
    if (compactText(q).length < 2) return false;
    return this.sources.some((src) => appearsIn(src, q));
  }
}

function str(v: unknown, max: number): string {
  return tidyText(typeof v === 'string' ? v : v === null || v === undefined ? '' : String(v)).slice(0, max);
}

function arr(v: unknown, max: number): any[] {
  return Array.isArray(v) ? v.slice(0, max) : [];
}

function idx(v: unknown, n: number): number | null {
  const x = Number(v);
  return Number.isInteger(x) && x >= 0 && x < n ? x : null;
}

/** 段号区间 → 原话与时间（模型不经手原话） */
function rangeOf(segs: Segment[], from: unknown, to: unknown): { from: number; to: number; start: number; end: number; text: string } | null {
  const a = idx(from, segs.length);
  const b0 = to === undefined || to === null || to === '' ? a : idx(to, segs.length);
  if (a === null || b0 === null) return null;
  const b = Math.max(a, b0);
  if (b - a > 40) return null;
  const part = segs.slice(a, b + 1);
  return { from: a, to: b, start: part[0].start, end: part[part.length - 1].end, text: part.map((s) => s.text).join(' ') };
}

export interface ViralData {
  hook: { summary: string; quote: string | null };
  painPoints: Array<{ point: string; quote: string | null }>;
  structure: Array<{ part: string; summary: string; from: number; to: number; start: number; end: number; text: string }>;
  shots: Array<{ from: number; to: number; start: number; end: number; scene: string; purpose: string; text: string }>;
  comments: Array<{ comment: string; insight: string }>;
  takeaways: string[];
}

export function verifyViral(json: any, ctx: AnalyzeCtx): { data: ViralData; warnings: string[] } {
  const qc = new QuoteChecker(ctx.segments, ctx.polished);
  const hookSrc = new QuoteChecker([{ start: 0, end: 0, text: firstSeconds(ctx) || ctx.segments.map((s) => s.text).join('') }]);
  let badQuotes = 0;
  let badRanges = 0;
  let badComments = 0;
  const h = json?.hook && typeof json.hook === 'object' ? json.hook : {};
  let hookQuote: string | null = str(h.quote, 300) || null;
  if (hookQuote && !hookSrc.ok(hookQuote)) { hookQuote = null; badQuotes += 1; }
  const painPoints = arr(json?.painPoints, 5).map((p) => {
    let quote: string | null = str(p?.quote, 300) || null;
    if (quote && !qc.ok(quote)) { quote = null; badQuotes += 1; }
    return { point: str(p?.point, 200), quote };
  }).filter((p) => p.point);
  const structure: ViralData['structure'] = [];
  for (const s of arr(json?.structure, 8)) {
    const r = rangeOf(ctx.segments, s?.from, s?.to);
    if (!r) { badRanges += 1; continue; }
    structure.push({ part: str(s?.part, 40), summary: str(s?.summary, 300), ...r });
  }
  const shots: ViralData['shots'] = [];
  for (const s of arr(json?.shots, 12)) {
    const r = rangeOf(ctx.segments, s?.from, s?.to);
    if (!r) { badRanges += 1; continue; }
    shots.push({ scene: str(s?.scene, 200), purpose: str(s?.purpose, 120), ...r });
  }
  const pool = ctx.comments.map((c) => ({ c, k: compactText(c) }));
  const comments: ViralData['comments'] = [];
  for (const c of arr(json?.comments, 8)) {
    const k = compactText(str(c?.comment, 400));
    const hit = k.length >= 2 ? pool.find((p) => p.k === k || p.k.includes(k)) : undefined;
    if (!hit) { badComments += 1; continue; }
    if (comments.some((x) => x.comment === hit.c)) continue;
    comments.push({ comment: hit.c, insight: str(c?.insight, 200) });
  }
  const takeaways = arr(json?.takeaways, 5).map((t) => str(t, 200)).filter(Boolean);
  const warnings: string[] = [];
  if (badQuotes) warnings.push(i18nT('{n} 处引用的原话在逐字稿里找不到，已去掉', { n: badQuotes }));
  if (badRanges) warnings.push(i18nT('{n} 处段号不对，已去掉', { n: badRanges }));
  if (badComments) warnings.push(i18nT('{n} 条评论不是你作品下读到的原文，已去掉', { n: badComments }));
  return { data: { hook: { summary: str(h.summary, 300), quote: hookQuote }, painPoints, structure, shots, comments, takeaways }, warnings };
}

export interface ShotRow { from: number; to: number; start: number; end: number; shot: string; scene: string; camera: string; note: string; text: string }

/** 分镜表：按段号排序去重叠，漏掉的段落补成空白镜头，保证原话一句不少 */
export function verifyShots(json: any, segs: Segment[]): { data: { shots: ShotRow[] }; warnings: string[] } {
  const rows: ShotRow[] = [];
  let bad = 0;
  for (const s of arr(json?.shots, 60)) {
    const r = rangeOf(segs, s?.from, s?.to);
    if (!r) { bad += 1; continue; }
    rows.push({ shot: str(s?.shot, 20), scene: str(s?.scene, 200), camera: str(s?.camera, 40), note: str(s?.note, 120), ...r });
  }
  rows.sort((a, b) => a.from - b.from || a.to - b.to);
  const out: ShotRow[] = [];
  let next = 0;
  for (const r of rows) {
    if (r.from < next) { bad += 1; continue; }
    for (let k = next; k < r.from; k += 1) out.push(blankShot(segs, k));
    out.push(r);
    next = r.to + 1;
  }
  for (let k = next; k < segs.length; k += 1) out.push(blankShot(segs, k));
  const warnings = bad ? [i18nT('{n} 个镜头的段号不对或重叠，已按原话补齐', { n: bad })] : [];
  return { data: { shots: out }, warnings };
}

function blankShot(segs: Segment[], k: number): ShotRow {
  const s = segs[k];
  return { from: k, to: k, start: s.start, end: s.end, shot: '', scene: '', camera: '', note: '', text: s.text };
}

/** 文字里出现、但原文没有的数字（两位以上、带小数或百分号的才算；一位数多是「3 个方法」这类结构词） */
export function numbersNotIn(text: string, source: string): string[] {
  const src = String(source || '').replace(/[,，\s]/g, '');
  const found = String(text || '').replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?%?/g) || [];
  const out = new Set<string>();
  for (const n of found) {
    const digits = n.replace('%', '');
    if (digits.length < 2 && !n.includes('%')) continue;
    if (!src.includes(digits)) out.add(n);
  }
  return [...out].slice(0, 8);
}

export interface RewriteVersion { platform: string; title: string; body: string; tags: string[]; unverifiedNumbers: string[] }

export function verifyRewrite(json: any, platforms: string[], sourceText: string, nameOf: (id: string) => string): { data: { versions: RewriteVersion[] }; warnings: string[] } {
  const versions: RewriteVersion[] = [];
  const warnings: string[] = [];
  for (const v of arr(json?.versions, 20)) {
    const platform = str(v?.platform, 20).toLowerCase();
    if (!platforms.includes(platform) || versions.some((x) => x.platform === platform)) continue;
    const title = str(v?.title, 200);
    const body = String(typeof v?.body === 'string' ? v.body : '').replace(/\r\n?/g, '\n').trim().slice(0, 3000);
    const tags = arr(v?.tags, 10).map((t) => str(t, 30).replace(/^#+/, '')).filter(Boolean);
    if (!title && !body) continue;
    const unverifiedNumbers = numbersNotIn(`${title}\n${body}`, sourceText);
    if (unverifiedNumbers.length) warnings.push(i18nT('{p0} 版本里有原文没有的数字：{p1}，发布前请核对', { p0: nameOf(platform), p1: unverifiedNumbers.join('、') }));
    versions.push({ platform, title, body, tags, unverifiedNumbers });
  }
  const missing = platforms.filter((p) => !versions.some((v) => v.platform === p));
  if (missing.length) warnings.push(i18nT('模型没有给出这些平台的版本：{p0}', { p0: missing.map(nameOf).join('、') }));
  return { data: { versions }, warnings };
}

/** 自由文本（自定义预设）：「」里的原话逐条核对，对不上的删掉换成标记 */
export function verifyFreeText(text: string, qc: QuoteChecker, sourceText: string): { text: string; warnings: string[] } {
  let bad = 0;
  const out = String(text || '').replace(/「([^「」\n]{1,400})」/g, (m, q: string) => {
    if (qc.ok(q)) return m;
    bad += 1;
    return i18nT('〔引文未核实，已删除〕');
  }).trim().slice(0, 20_000);
  const warnings: string[] = [];
  if (bad) warnings.push(i18nT('{n} 处引用的原话在逐字稿里找不到，已去掉', { n: bad }));
  const nums = numbersNotIn(out, sourceText);
  if (nums.length) warnings.push(i18nT('结果里有原文没有的数字：{p0}，请核对', { p0: nums.join('、') }));
  return { text: out, warnings };
}

/**
 * 精校稿与原文的重合度（0–1）：精校稿的字二元组有多少出现在原文里。
 * 修同音字、加标点会降一点；大段新增内容会降很多。
 */
export function fidelity(raw: string, polished: string): number {
  const grams = (s: string) => {
    const c = [...compactText(s)];
    const out: string[] = [];
    for (let i = 0; i < c.length - 1; i += 1) out.push(c[i] + c[i + 1]);
    return out;
  };
  const p = grams(polished);
  if (!p.length) return 0;
  const r = new Set(grams(raw));
  return p.filter((g) => r.has(g)).length / p.length;
}

/** 精校按段落分批（每批 ≤ maxChars 字，在段落边界切） */
export function polishChunks(segs: Segment[], maxChars = 2400): string[] {
  const out: string[] = [];
  let cur = '';
  for (const s of segs) {
    const t = s.text.trim();
    if (!t) continue;
    if (cur && cur.length + t.length + 1 > maxChars) { out.push(cur); cur = ''; }
    cur = cur ? `${cur}\n${t}` : t;
  }
  if (cur) out.push(cur);
  return out;
}

/** 模型精校回来的文字：去掉 ``` 围栏与「以下是…」这类开场白 */
export function cleanPolished(text: string): string {
  return String(text || '')
    .replace(/^```[a-z]*\s*/i, '')
    .replace(/```\s*$/i, '')
    // 模型回复里的开场白（正则，不是展示文案）
    .replace(/^(以下是|下面是|整理后的|精校后的)[^\n]{0,30}[：:]\s*\n/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ── 评论（L08：你本人作品下的评论） ─────────────────────────

export interface CommentLike { platform?: string; workTitle?: string; text?: string; likes?: unknown; fetchedAt?: unknown }

/** 标题对得上的评论（同平台），按点赞（有的话）再按时间取前 15 条 */
export function matchComments(items: CommentLike[], title: string, platform?: string, limit = 15): string[] {
  const t = compactText(title);
  if (t.length < 2) return [];
  const probe = t.slice(0, 16);
  const hits = (Array.isArray(items) ? items : []).filter((c) => {
    if (!c || typeof c.text !== 'string' || !c.text.trim()) return false;
    if (platform && c.platform && c.platform !== platform) return false;
    const w = compactText(String(c.workTitle || ''));
    if (w.length < 2) return false;
    if (w === t) return true;
    return Math.min(w.length, t.length) >= 6 && (w.includes(probe) || t.includes(w.slice(0, 16)));
  });
  const likes = (c: CommentLike) => (typeof c.likes === 'number' && Number.isFinite(c.likes) ? c.likes : -1);
  hits.sort((a, b) => likes(b) - likes(a) || (Number(b.fetchedAt) || 0) - (Number(a.fetchedAt) || 0));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of hits) {
    const s = tidyText(String(c.text)).slice(0, 200);
    if (seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= limit) break;
  }
  return out;
}

// ── Markdown（导出 / 旁路文件 / MCP 读取） ──────────────────

function cell(s: string): string {
  return String(s || '').replace(/\|/g, '\\|').replace(/\n+/g, ' ');
}

function timeRange(timed: boolean, start: number, end: number): string {
  return timed ? `${fmtClock(start)}–${fmtClock(end)}` : '';
}

export function renderViralMd(d: ViralData, timed: boolean): string {
  const L: string[] = [];
  L.push(`### ${i18nT('前 3 秒钩子')}`, d.hook.summary || '—');
  if (d.hook.quote) L.push(`> ${i18nT('原话')}：「${d.hook.quote}」`);
  if (d.painPoints.length) {
    L.push('', `### ${i18nT('痛点 / 需求')}`);
    for (const p of d.painPoints) L.push(`- ${p.point}${p.quote ? ` —「${p.quote}」` : ''}`);
  }
  if (d.structure.length) {
    L.push('', `### ${i18nT('内容结构')}`, `| ${i18nT('段落')} | ${i18nT('时间')} | ${i18nT('做了什么')} | ${i18nT('原话')} |`, '|---|---|---|---|');
    for (const s of d.structure) L.push(`| ${cell(s.part)} | ${timeRange(timed, s.start, s.end)} | ${cell(s.summary)} | ${cell(s.text)} |`);
  }
  if (d.shots.length) {
    L.push('', `### ${i18nT('分镜')}`, `| # | ${i18nT('时间')} | ${i18nT('画面')} | ${i18nT('作用')} | ${i18nT('原话')} |`, '|---|---|---|---|---|');
    d.shots.forEach((s, i) => L.push(`| ${i + 1} | ${timeRange(timed, s.start, s.end)} | ${cell(s.scene)} | ${cell(s.purpose)} | ${cell(s.text)} |`));
  }
  if (d.comments.length) {
    L.push('', `### ${i18nT('评论对照')}`);
    for (const c of d.comments) L.push(`- 「${c.comment}」${c.insight ? ` → ${c.insight}` : ''}`);
  }
  if (d.takeaways.length) {
    L.push('', `### ${i18nT('可复用的做法')}`);
    for (const t of d.takeaways) L.push(`- ${t}`);
  }
  return L.join('\n');
}

export function renderShotsMd(rows: ShotRow[], timed: boolean): string {
  const L = [`| # | ${i18nT('时间')} | ${i18nT('景别')} | ${i18nT('画面')} | ${i18nT('运镜')} | ${i18nT('台词（原话）')} | ${i18nT('备注')} |`, '|---|---|---|---|---|---|---|'];
  rows.forEach((r, i) => L.push(`| ${i + 1} | ${timeRange(timed, r.start, r.end)} | ${cell(r.shot)} | ${cell(r.scene)} | ${cell(r.camera)} | ${cell(r.text)} | ${cell(r.note)} |`));
  return L.join('\n');
}

export function renderRewriteMd(versions: RewriteVersion[], nameOf: (id: string) => string): string {
  const L: string[] = [];
  for (const v of versions) {
    L.push(`### ${nameOf(v.platform)}`);
    if (v.title) L.push(`**${v.title}**`, '');
    if (v.body) L.push(v.body);
    if (v.tags.length) L.push('', v.tags.map((t) => `#${t}`).join(' '));
    if (v.unverifiedNumbers.length) L.push('', `> ${i18nT('原文没有的数字：{p0}', { p0: v.unverifiedNumbers.join('、') })}`);
    L.push('');
  }
  return L.join('\n').trim();
}
