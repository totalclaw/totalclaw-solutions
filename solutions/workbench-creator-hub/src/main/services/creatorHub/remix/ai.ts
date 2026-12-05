/**
 * 视频二创 · AI 能力（都只是「起草」，结果给你预览 / 修改，确认后才落进工程）：
 *   自然语言修片、AI 导演建议、看图辅助、标题框候选、爆款结构复刻、长片拆高光、看片写解说、空镜配素材、
 *   多钩子裂变、图文轮播文案、双语等长译制、字幕翻译。
 * 模型输出一律校验：镜号 / 字段走白名单，数字必须原文里有，复刻台词不许照抄参考稿，时间不许越界。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { qiyeApiBridge } from '../../qiyeApiBridge';
import type { ProcRegistry } from '../../charityContent/media';
import { CreatorHubError, platformLabel, type HubCore } from '../core';
import {
  assignBroll, chapterize, copiesReference, medianOf, skinCenterX, topCandidates, unsupportedNumbers, verifyChapterScores, verifyHooks,
  verifyNarration, verifySkeleton, type BrollCandidate, type Chapter, type HookVariant, type ScoredChapter, type SkeletonShot,
} from './analysis';
import { charBudget, charsPerSec, judgeFit, speechLength, verifyLines } from './dubbing';
import {
  CANVAS, LIMITS, RECOMMENDED_ASPECT, blankProject, defaultShot, mediaKindOf, newId, projectDuration, round3, timeline,
  type Aspect, type RemixProject, type Shot, type SubtitleCue, type TargetPlatform,
} from './model';
import { drawContactSheet } from './overlay';
import { applyPatch, parseOps, projectBrief, type PatchOp, type PatchResult } from './patch';
import type { ProbeInfo } from './plan';
import * as P from './prompts';
import type { RemixStore } from './store';
import { alignCuesToShots, cuesForSpan, maxLineWidth } from './subtitles';
import { frameAt, sampleFrames, type Tools } from './tools';
import { readPixels } from './overlay';
import { synthLine } from './voice';
import { userFacingError } from '../../../utils/userFacingError';

const MODULE = 'remix';

export interface AiCtx {
  core: HubCore;
  store: RemixStore;
  tools: () => Tools;
  registry?: ProcRegistry;
}

export function platformNameOf(p: TargetPlatform): string {
  return p === 'generic' ? i18nT('通用') : platformLabel(p);
}

/** 工程里能当「原文」核对数字的全部文字 */
export function projectSource(p: RemixProject): string {
  return [p.name, p.title.text, p.title.sub, p.caption, ...p.shots.map((s) => `${s.text} ${s.note}`), ...p.subtitles.cues.map((c) => `${c.text} ${c.text2 || ''}`)].join('\n');
}

function parseLooseJson(text: string): any {
  const s = String(text || '');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch { return null; }
}

async function vision(imageFile: string, prompt: string, maxTokens = 1800): Promise<any> {
  const b64 = readFileSync(imageFile).toString('base64');
  const r = await qiyeApiBridge.chatCompletionsForVision({ imageDataUrl: `data:image/jpeg;base64,${b64}`, prompt, timeoutMs: 180_000, maxTokens });
  const j = parseLooseJson(r?.text || '');
  if (!j) throw new CreatorHubError('LLM_FORMAT', i18nT('看图模型返回的格式不对'));
  return j;
}

// ── M13 自然语言修片 / AI 导演 / 看图辅助 ──

export async function aiEdit(ctx: AiCtx, p: RemixProject, instruction: string): Promise<PatchResult & { explain: string }> {
  const raw = await ctx.core.llmJson(MODULE, P.editPrompt(projectBrief(p), instruction), 90_000);
  const { ops, skipped } = parseOps(raw);
  // 文案类改动里的数字必须出现在工程原文或你的指令里，否则不采用（不编数据）
  const src = `${projectSource(p)}\n${instruction}`;
  const unverified = ops.filter((o) => !numbersOk(o, src));
  const r = applyPatch(p, ops.filter((o) => numbersOk(o, src)), ctx.core.now());
  return {
    ...r,
    skipped: [...skipped, ...unverified.map((op) => ({ op, reason: 'unverified' as const })), ...r.skipped],
    explain: String(raw?.explain || '').slice(0, 400),
  };
}

/** 文案类字段（标题 / 台词 / 文案 / 名称）的改动：里面的数字必须在 src 里出现过 */
export function numbersOk(o: PatchOp, src: string): boolean {
  return typeof o.value !== 'string' || !['text', 'sub', 'caption', 'name', 'note'].includes(o.field || '') || !unsupportedNumbers(o.value, src).length;
}

export interface DirectorTip { text: string; ops: PatchOp[]; changes: number }

export async function aiDirector(ctx: AiCtx, p: RemixProject): Promise<DirectorTip[]> {
  const raw = await ctx.core.llmJson(MODULE, P.directorPrompt(projectBrief(p), platformNameOf(p.platform)), 90_000);
  const list: any[] = Array.isArray(raw?.suggestions) ? raw.suggestions : [];
  const src = projectSource(p);
  const out: DirectorTip[] = [];
  for (const s of list.slice(0, 8)) {
    const text = String(s?.text || '').trim().slice(0, 300);
    if (!text) continue;
    const { ops } = parseOps({ ops: s?.ops });
    // 文案类改动（标题 / 台词）里的数字必须原文有
    const safeOps = ops.filter((o) => numbersOk(o, src));
    const changes = safeOps.length ? applyPatch(p, safeOps, ctx.core.now()).changes.length : 0;
    out.push({ text, ops: changes ? safeOps : [], changes });
  }
  return out;
}

export function applyOps(p: RemixProject, rawOps: unknown, now: number): PatchResult {
  const { ops, skipped } = parseOps({ ops: rawOps });
  const r = applyPatch(p, ops, now);
  return { ...r, skipped: [...skipped, ...r.skipped] };
}

/** 看图辅助：每镜中间一帧拼成带镜号的拼图交给看图模型；不可用时如实说明 */
export async function aiLook(ctx: AiCtx, p: RemixProject): Promise<{ available: boolean; reason?: string; result?: PatchResult }> {
  const tools = ctx.tools();
  const { entries } = timeline(p);
  const pick = entries.slice(0, 16);
  if (!pick.length) throw new CreatorHubError('NO_SHOTS', i18nT('工程里没有可用的镜头'));
  const dir = join(ctx.store.root(), 'frames', `look-${p.id}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const frames: Array<{ file: string; sec: number }> = [];
  for (const e of pick) {
    const s = e.shot;
    const file = s.visual || s.src;
    const kind = s.visual ? s.visualKind : s.kind;
    if (kind === 'image') { frames.push({ file, sec: e.start }); continue; }
    const at = (s.visual ? s.visualIn || 0 : s.in) + (s.out - s.in) / 2;
    const f = join(dir, `s${e.index}.jpg`);
    if (await frameAt(tools, file, at, f, 360, ctx.registry)) frames.push({ file: f, sec: e.start });
  }
  if (frames.length !== pick.length) throw new CreatorHubError('FRAME_FAILED', i18nT('有镜头抽不出画面，请检查素材'));
  const sheet = join(dir, 'sheet.jpg');
  await drawContactSheet(frames, 4, 320, sheet);
  let raw: any;
  try {
    raw = await vision(sheet, P.lookPrompt(frames.length));
  } catch (e: any) {
    return { available: false, reason: i18nT('看图模型不可用（{p0}）：请在「设置 → 模型」里配一个支持看图的模型；没有看图能力时，AI 导演只能依据台词和字幕给建议', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')).slice(0, 120) }) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const list: any[] = Array.isArray(raw?.shots) ? raw.shots : [];
  const ops: PatchOp[] = [];
  for (const it of list) {
    const n = Math.floor(Number(it?.n)) - 1;
    const note = String(it?.note || '').trim().slice(0, 120);
    if (n < 0 || n >= pick.length || !note) continue;
    // 拼图序号 → 工程里的镜号（停用的镜头不在时间轴上）
    const idx = p.shots.indexOf(pick[n].shot);
    if (idx >= 0) ops.push({ op: 'set', target: 'shot', index: idx, field: 'note', value: note });
  }
  return { available: true, result: applyPatch(p, ops, ctx.core.now()) };
}

export async function aiTitles(ctx: AiCtx, p: RemixProject): Promise<{ titles: string[]; dropped: number }> {
  const text = [...p.shots.map((s) => s.text), ...p.subtitles.cues.map((c) => c.text)].filter(Boolean).join('\n');
  if (!text.trim()) throw new CreatorHubError('NO_TEXT', i18nT('工程里还没有台词或字幕，没法据此起标题'));
  const raw = await ctx.core.llmJson(MODULE, P.titlesPrompt(text, platformNameOf(p.platform)), 60_000);
  const all = (Array.isArray(raw?.titles) ? raw.titles : []).map((x: unknown) => String(x || '').trim().slice(0, 30)).filter(Boolean);
  const src = projectSource(p);
  const titles = all.filter((t: string) => !unsupportedNumbers(t, src).length);
  return { titles: [...new Set<string>(titles)].slice(0, 6), dropped: all.length - titles.length };
}

// ── M20 爆款结构复刻 ──

export interface ReplicaDraft {
  hook: string;
  structure: string;
  shots: Array<SkeletonShot & { purpose: string; copied?: boolean }>;
  cleared: number;
}

export async function replicaAnalyze(ctx: AiCtx, reference: string, topic: string, footage: string[], maxSec: number): Promise<ReplicaDraft> {
  if (reference.trim().length < 20) throw new CreatorHubError('NO_REFERENCE', i18nT('参考稿太短：请带入一条已提取的文案，或粘贴参考逐字稿'));
  if (!topic.trim()) throw new CreatorHubError('NO_TOPIC', i18nT('请写一句你这条视频要讲什么'));
  const raw = await ctx.core.llmJson(MODULE, P.replicaPrompt(reference, topic, footage.map((f) => basename(f)), maxSec), 120_000);
  const sk = verifySkeleton(raw, maxSec);
  if (!sk.shots.length) throw new CreatorHubError('LLM_FORMAT', i18nT('模型没给出可用的结构，请重试'));
  const purposes: any[] = Array.isArray(raw?.shots) ? raw.shots : [];
  let cleared = 0;
  const shots = sk.shots.map((s, i) => {
    const copied = !!s.line && copiesReference(s.line, reference);
    const nums = s.line ? unsupportedNumbers(s.line, topic) : [];
    if (copied || nums.length) cleared += 1;
    return { ...s, line: copied || nums.length ? '' : s.line, purpose: String(purposes[i]?.purpose || '').slice(0, 120), ...(copied ? { copied: true } : {}) };
  });
  const hookCopied = copiesReference(sk.hook, reference, 10) || unsupportedNumbers(sk.hook, topic).length > 0;
  return { hook: hookCopied ? '' : sk.hook, structure: String(raw?.structure || '').slice(0, 300), shots, cleared: cleared + (hookCopied && sk.hook ? 1 : 0) };
}

/** 用你的素材按骨架排镜：视频按顺序往后切片，图片做缓推 */
export function replicaProject(draft: { hook: string; shots: Array<{ sec: number; line: string; visual?: string; purpose?: string }> }, media: string[], probes: Record<string, ProbeInfo>, platform: TargetPlatform, name: string, now: number, ref: string): RemixProject {
  const p = blankProject(name, now, platform);
  const usable = media.filter((m) => probes[m]?.hasVideo);
  if (!usable.length) throw new CreatorHubError('NO_MEDIA', i18nT('请先选几段你自己的视频或图片作为素材'));
  const cursor = new Map<string, number>();
  draft.shots.forEach((s, i) => {
    const src = usable[i % usable.length];
    const pr = probes[src];
    const isImage = mediaKindOf(src) === 'image' || pr.duration <= 0.05;
    let shot: Shot;
    if (isImage) shot = defaultShot(src, 'image', 0, s.sec);
    else {
      let at = cursor.get(src) || 0;
      if (at + s.sec > pr.duration) at = 0;
      const out = Math.min(pr.duration, at + s.sec);
      cursor.set(src, out);
      shot = defaultShot(src, 'video', round3(at), round3(out));
    }
    shot.text = s.line;
    shot.note = [s.purpose, s.visual].filter(Boolean).join(' · ').slice(0, 200);
    shot.transition = i < draft.shots.length - 1 ? 'fade' : 'none';
    shot.transitionSec = 0.3;
    p.shots.push(shot);
  });
  if (draft.hook) p.title = { ...p.title, enabled: true, text: draft.hook.slice(0, 40), durationSec: Math.min(4, draft.shots[0]?.sec || 3) };
  p.audio.voice = { ...p.audio.voice, enabled: p.shots.some((s) => s.text), source: 'shots' };
  p.origin = { kind: 'replica', ref, note: i18nT('按参考结构起草的原创脚本，台词请自己过一遍') };
  return p;
}

// ── M21 长片拆高光 ──

export async function highlightScore(ctx: AiCtx, cues: SubtitleCue[], total: number): Promise<{ chapters: Array<ScoredChapter | (Chapter & { score: null; title: string; reason: string })>; scored: boolean; reason?: string }> {
  const chapters = chapterize(cues, total);
  if (!chapters.length) throw new CreatorHubError('TOO_SHORT', i18nT('视频太短，不用拆'));
  if (!cues.length) {
    return { chapters: chapters.map((c) => ({ ...c, score: null, title: '', reason: '' })), scored: false, reason: i18nT('没有字幕 / 逐字稿：只按时间切了章节，没打分') };
  }
  try {
    const raw = await ctx.core.llmJson(MODULE, P.highlightPrompt(chapters), 120_000);
    const src = cues.map((c) => c.text).join('\n');
    const scored = verifyChapterScores(chapters, raw).map((c) => (unsupportedNumbers(c.title, src).length ? { ...c, title: '' } : c));
    return { chapters: scored, scored: true };
  } catch (e: any) {
    return { chapters: chapters.map((c) => ({ ...c, score: null, title: '', reason: '' })), scored: false, reason: i18nT('模型不可用，没打分：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')).slice(0, 120) }) };
  }
}

/** 片段里人物大致在哪（肤色像素重心，不是人脸识别）；估不出返回 null（居中裁） */
export async function personFocus(tools: Tools, file: string, start: number, end: number, dir: string, registry?: ProcRegistry): Promise<number | null> {
  mkdirSync(dir, { recursive: true });
  const xs: Array<number | null> = [];
  for (let i = 0; i < 5; i += 1) {
    const at = start + ((end - start) * (i + 0.5)) / 5;
    const f = join(dir, `focus-${i}.jpg`);
    if (!(await frameAt(tools, file, at, f, 160, registry))) continue;
    const px = await readPixels(f, 96);
    xs.push(px ? skinCenterX(px.data, px.width, px.height) : null);
  }
  rmSync(dir, { recursive: true, force: true });
  return medianOf(xs);
}

export async function highlightProjects(
  ctx: AiCtx, file: string, picks: Array<{ start: number; end: number; title: string }>, cues: SubtitleCue[], platform: TargetPlatform, aspect: Aspect,
): Promise<{ projects: RemixProject[]; centered: number }> {
  const tools = ctx.tools();
  const out: RemixProject[] = [];
  let centered = 0;
  const now = ctx.core.now();
  const stem = basename(file, extname(file));
  for (const [i, c] of picks.entries()) {
    const fx = aspect === '16:9' ? 0.5 : await personFocus(tools, file, c.start, c.end, join(ctx.store.root(), 'frames', `hl-${i}`), ctx.registry);
    if (fx === null) centered += 1;
    const p = blankProject(c.title || `${stem} #${i + 1}`, now + i, platform);
    p.aspect = aspect;
    const s = defaultShot(file, 'video', round3(c.start), round3(c.end));
    s.fit = aspect === '16:9' ? 'blur' : 'crop';
    s.focusX = fx === null ? 0.5 : round3(fx);
    p.shots = [s];
    const max = maxLineWidth(aspect, p.subtitles.style.scale);
    p.subtitles.cues = cues
      .filter((q) => q.end > c.start && q.start < c.end)
      .flatMap((q) => cuesForSpan(q.text, round3(Math.max(0, q.start - c.start)), round3(Math.min(c.end, q.end) - c.start), max, q.text2));
    if (c.title) p.title = { ...p.title, enabled: true, text: c.title, durationSec: 3 };
    p.origin = { kind: 'highlight', ref: file, note: `${c.start.toFixed(1)}–${c.end.toFixed(1)}s` };
    out.push(p);
  }
  return { projects: out, centered };
}

// ── M22 看片写解说 ──

export async function narrate(ctx: AiCtx, file: string, total: number, lang: string, style: string, platform: TargetPlatform, name: string): Promise<{ project: RemixProject; vision: boolean; reason?: string; withNumbers: number }> {
  const tools = ctx.tools();
  const dir = join(ctx.store.root(), 'frames', `nar-${newId()}`);
  const n = Math.max(6, Math.min(24, Math.round(total / 2.5)));
  const p = blankProject(name, ctx.core.now(), platform);
  p.audio.voice = { ...p.audio.voice, enabled: true, source: 'shots', lang: lang || 'auto', subtitlesFollow: true };
  p.origin = { kind: 'narrate', ref: file };
  const even = () => {
    const step = 4;
    for (let t = 0; t < total - 0.5; t += step) {
      const s = defaultShot(file, 'video', round3(t), round3(Math.min(total, t + step)));
      s.mute = true;
      p.shots.push(s);
    }
  };
  let raw: any;
  try {
    const frames = await sampleFrames(tools, file, total, n, dir, 360, ctx.registry);
    if (frames.length < 3) throw new Error('frames');
    const sheet = join(dir, 'sheet.jpg');
    await drawContactSheet(frames, frames.length > 12 ? 6 : 4, 300, sheet);
    raw = await vision(sheet, P.narrationPrompt(total, frames.length, lang || 'zh', charsPerSec(lang || 'zh'), style), 2500);
  } catch (e: any) {
    even();
    return { project: p, vision: false, reason: i18nT('看图模型不可用（{p0}）：已按 4 秒切好镜头，请在「分镜台本」里自己写旁白', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')).slice(0, 120) }), withNumbers: 0 };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const shots = verifyNarration(raw, total, charsPerSec(lang || 'zh'));
  if (!shots.length) {
    even();
    return { project: p, vision: false, reason: i18nT('模型没给出可用的分镜：已按 4 秒切好镜头，请自己写旁白'), withNumbers: 0 };
  }
  let withNumbers = 0;
  for (const s of shots) {
    const shot = defaultShot(file, 'video', s.start, s.end);
    shot.mute = true;
    shot.text = s.line;
    shot.note = s.visual;
    // 看图写出来的数字没有原文可核对：标出来让你自己确认
    if (/\d/.test(s.line)) {
      withNumbers += 1;
      shot.note = `${i18nT('【旁白含数字，未核实】')}${s.visual}`.slice(0, 200);
    }
    p.shots.push(shot);
  }
  const title = String(raw?.title || '').trim().slice(0, 30);
  if (title && !/\d/.test(title)) p.title = { ...p.title, enabled: true, text: title, durationSec: 3 };
  return { project: p, vision: true, withNumbers };
}

// ── M23 空镜 / B-Roll 配素材（只扫你指定的本机文件夹） ──

const MEDIA_EXT = new Set(['.mp4', '.mov', '.m4v', '.webm', '.mkv', '.jpg', '.jpeg', '.png', '.webp']);

export function scanFolder(dir: string, max = 800): BrollCandidate[] {
  const out: BrollCandidate[] = [];
  const walk = (d: string, depth: number) => {
    if (depth > 3 || out.length >= max) return;
    let names: string[] = [];
    try { names = readdirSync(d); } catch { return; }
    for (const n of names) {
      if (n.startsWith('.')) continue;
      const f = join(d, n);
      let st;
      try { st = statSync(f); } catch { continue; }
      if (st.isDirectory()) walk(f, depth + 1);
      else if (MEDIA_EXT.has(extname(n).toLowerCase())) {
        const stem = basename(n, extname(n)).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-.]+/g, ' ');
        out.push({ path: f, label: `${stem} ${basename(d)}` });
      }
      if (out.length >= max) return;
    }
  };
  walk(dir, 0);
  return out;
}

export interface BrollPick { shot: number; path: string; score: number; by: 'keyword' | 'ai' }

export async function brollMatch(ctx: AiCtx, p: RemixProject, dir: string, useAi: boolean): Promise<{ picks: BrollPick[]; candidates: number; ai: boolean; reason?: string }> {
  if (!dir || !existsSync(dir)) throw new CreatorHubError('NO_DIR', i18nT('请选择存放你自己空镜素材的文件夹'));
  const used = new Set(p.shots.flatMap((s) => [s.src, s.visual || '']));
  const cands = scanFolder(dir).filter((c) => !used.has(c.path));
  if (!cands.length) throw new CreatorHubError('NO_MEDIA', i18nT('这个文件夹里没有视频或图片'));
  const texts = p.shots.map((s) => (s.enabled && !s.visual ? `${s.text} ${s.note}`.trim() : ''));
  const kw = assignBroll(texts, cands);
  const picks: BrollPick[] = kw.flatMap((r, i) => (r ? [{ shot: i, path: r.path, score: Math.round(r.score * 100) / 100, by: 'keyword' as const }] : []));
  if (!useAi) return { picks, candidates: cands.length, ai: false };
  try {
    const lines = texts.map((t, i) => ({ shot: i, text: t, opts: t ? topCandidates(t, cands, 8) : [] })).filter((l) => l.text && l.opts.length);
    if (!lines.length) return { picks, candidates: cands.length, ai: false };
    const raw = await ctx.core.llmJson(MODULE, P.brollPrompt(lines.map((l) => ({ shot: l.shot, text: l.text, options: l.opts.map((o) => o.label) }))), 90_000);
    const list: any[] = Array.isArray(raw?.picks) ? raw.picks : [];
    const taken = new Set<string>();
    const aiPicks: BrollPick[] = [];
    for (const it of list) {
      const line = lines.find((l) => l.shot === Math.floor(Number(it?.shot)));
      const k = Math.floor(Number(it?.pick));
      if (!line || !(k >= 0 && k < line.opts.length)) continue;
      const path = line.opts[k].path;
      if (taken.has(path) || aiPicks.some((x) => x.shot === line.shot)) continue;
      taken.add(path);
      aiPicks.push({ shot: line.shot, path, score: 1, by: 'ai' });
    }
    return { picks: aiPicks, candidates: cands.length, ai: true };
  } catch (e: any) {
    return { picks, candidates: cands.length, ai: false, reason: i18nT('模型不可用，改用关键词匹配：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')).slice(0, 120) }) };
  }
}

export function applyBroll(p: RemixProject, picks: Array<{ shot: number; path: string }>): RemixProject {
  const shots = p.shots.map((s) => ({ ...s }));
  for (const k of picks) {
    const s = shots[k.shot];
    if (!s || !k.path) continue;
    s.visual = k.path;
    s.visualKind = mediaKindOf(k.path) === 'image' ? 'image' : 'video';
    s.visualIn = 0;
  }
  return { ...p, shots };
}

// ── M24 多钩子裂变 ──

export async function hookVariants(ctx: AiCtx, p: RemixProject, count: number): Promise<{ hooks: HookVariant[]; dropped: number }> {
  const { entries } = timeline(p);
  if (!entries.length) throw new CreatorHubError('NO_SHOTS', i18nT('工程里没有可用的镜头'));
  const raw = await ctx.core.llmJson(MODULE, P.hooksPrompt(entries.map((e) => ({ n: e.index, text: e.shot.text, note: e.shot.note, sec: e.dur })), count, platformNameOf(p.platform)), 90_000);
  const all = verifyHooks(raw, entries.length, count);
  const src = projectSource(p);
  const hooks = all.filter((h) => !unsupportedNumbers(`${h.hook} ${h.title}`, src).length);
  return { hooks, dropped: all.length - hooks.length };
}

/** 每个钩子一份工程：开头插一段钩子画面（选中镜头的前 sec 秒）+ 标题框；其余不变 */
export function hookProjects(p: RemixProject, hooks: HookVariant[], now: number): RemixProject[] {
  const enabled = p.shots.filter((s) => s.enabled);
  const group = newId('g');
  return hooks.map((h, i) => {
    const base = enabled[h.shot] || enabled[0];
    const lenSrc = Math.min(base.out - base.in, h.sec * base.speed);
    const hookShot: Shot = { ...base, id: newId('s'), out: round3(base.in + lenSrc), text: h.hook, transition: 'fade', transitionSec: 0.25, note: i18nT('钩子开头') };
    const copy = JSON.parse(JSON.stringify(p)) as RemixProject;
    copy.id = newId('p');
    copy.name = `${p.name} · ${String.fromCharCode(65 + i)}`.slice(0, LIMITS.name);
    copy.createdAt = now + i;
    copy.updatedAt = now + i;
    copy.shots = [hookShot, ...copy.shots];
    copy.title = { ...copy.title, enabled: true, text: h.title, durationSec: round3(h.sec + 0.5) };
    copy.outputs = [];
    copy.hookGroup = group;
    copy.origin = { kind: 'hook', ref: p.id, note: h.hook };
    // 时间轴整体后移了：字幕与配音跟着挪
    const shift = timeline({ shots: [hookShot, ...p.shots] }).entries[1]?.start || h.sec;
    copy.subtitles.cues = copy.subtitles.cues.map((c) => ({ ...c, start: round3(c.start + shift), end: round3(c.end + shift) }));
    copy.audio.voice.segments = [];
    return copy;
  });
}

// ── M18 图文轮播文案 ──

export async function cardsDraft(ctx: AiCtx, text: string, count: number, kind: string): Promise<{ cards: Array<{ title: string; body: string }>; dropped: number }> {
  if (text.trim().length < 10) throw new CreatorHubError('NO_TEXT', i18nT('没有可整理的文字：先给镜头写台词、生成字幕，或带入一条已提取的文案'));
  const raw = await ctx.core.llmJson(MODULE, P.cardsPrompt(text, count, kind), 90_000);
  const list: any[] = Array.isArray(raw?.cards) ? raw.cards : [];
  let dropped = 0;
  const cards = list.slice(0, 12).map((c) => ({ title: String(c?.title || '').trim().slice(0, 30), body: String(c?.body || '').trim().slice(0, 200) }))
    .filter((c) => {
      const bad = !c.title || unsupportedNumbers(`${c.title} ${c.body}`, text).length > 0;
      if (bad) dropped += 1;
      return !bad;
    });
  return { cards, dropped };
}

// ── M03 字幕翻译（双语第二行） ──

export async function translateCues(ctx: AiCtx, cues: SubtitleCue[], lang: string): Promise<{ cues: SubtitleCue[]; missing: number }> {
  if (!cues.length) throw new CreatorHubError('NO_CUES', i18nT('还没有字幕'));
  const out = cues.map((c) => ({ ...c }));
  let missing = 0;
  for (let i = 0; i < cues.length; i += 60) {
    const chunk = cues.slice(i, i + 60).map((c, k) => ({ id: String(i + k), text: c.text }));
    const raw = await ctx.core.llmJson(MODULE, P.subtitleTranslatePrompt(chunk, lang), 120_000);
    const got = verifyLines(raw, chunk.map((c) => c.id));
    for (const c of chunk) {
      const t = got.get(c.id);
      if (t) out[Number(c.id)].text2 = t;
      else missing += 1;
    }
  }
  return { cues: out, missing };
}

// ── M07 双语等长译制 ──

export interface DubLine { id: string; source: string; text: string; slot: number; dur: number; tempo: number; status: 'fits' | 'tempo' | 'over' | 'untranslated'; rounds: number }

export async function dub(ctx: AiCtx, p: RemixProject, lang: string, rounds: number, onStage: (text: string, frac: number) => void): Promise<{ project: RemixProject; lines: DubLine[]; notes: string[] }> {
  // 原句：有字幕用字幕（时间准），没有就用分镜台词，先生成成字幕
  let cues = p.subtitles.cues.map((c) => ({ ...c }));
  if (!cues.length) {
    cues = timeline(p).entries.filter((e) => e.shot.text.trim()).map((e) => ({ start: round3(e.start + 0.15), end: round3(e.start + e.dur - 0.1), text: e.shot.text.trim() }));
  }
  if (!cues.length) throw new CreatorHubError('NO_LINES', i18nT('没有可译的句子：先生成字幕或写分镜台词'));
  const items = cues.map((c, i) => ({ id: `cu-${i}`, idx: i, source: c.text, slot: Math.max(0.6, c.end - c.start) }));
  onStage(i18nT('翻译中'), 0.05);
  const trans = new Map<string, string>();
  for (let i = 0; i < items.length; i += 40) {
    const chunk = items.slice(i, i + 40);
    const raw = await ctx.core.llmJson(MODULE, P.translatePrompt(chunk.map((x) => ({ id: x.id, text: x.source, max: charBudget(x.slot, lang) })), lang, ''), 120_000);
    for (const [k, v] of verifyLines(raw, chunk.map((x) => x.id))) trans.set(k, v);
  }
  const v = p.audio.voice;
  const opts = { provider: v.provider, voiceId: v.voiceId, lang, rate: v.rate, gender: v.gender };
  const deps = { store: ctx.store, tools: ctx.tools, registry: ctx.registry };
  const lines: DubLine[] = items.map((x) => ({ id: x.id, source: x.source, text: trans.get(x.id) || '', slot: x.slot, dur: 0, tempo: 1, status: trans.get(x.id) ? 'fits' : 'untranslated', rounds: 0 }));
  const notes = new Set<string>();
  const files = new Map<string, string>();
  const measure = async (l: DubLine, tempo: number) => {
    const r = await synthLine(deps, l.text, opts, tempo);
    if (r.note) notes.add(r.note);
    l.dur = r.dur;
    l.tempo = tempo;
    files.set(l.id, r.file);
  };
  let pending = lines.filter((l) => l.text);
  for (let round = 0; round <= rounds && pending.length; round += 1) {
    const over: Array<{ l: DubLine; budget: number }> = [];
    for (const [k, l] of pending.entries()) {
      if (ctx.registry?.signal.aborted) throw new CreatorHubError('CANCELLED', i18nT('已取消'));
      onStage(i18nT('配音并测时长（第 {r} 轮）{i}/{n}', { r: round + 1, i: k + 1, n: pending.length }), 0.1 + 0.8 * ((round + k / pending.length) / (rounds + 1)));
      await measure(l, 1);
      const verdict = judgeFit(l.dur, l.slot, speechLength(l.text, lang), rounds - round);
      if (verdict.kind === 'fits') l.status = 'fits';
      else if (verdict.kind === 'condense') over.push({ l, budget: verdict.budget });
      else {
        await measure(l, verdict.tempo);
        l.status = verdict.kind === 'tempo' ? 'tempo' : 'over';
      }
    }
    if (!over.length) break;
    onStage(i18nT('精炼超长的句子'), 0.1 + 0.8 * ((round + 1) / (rounds + 1)));
    const raw = await ctx.core.llmJson(MODULE, P.condensePrompt(over.map((o) => ({ id: o.l.id, text: o.l.text, source: o.l.source, max: o.budget })), lang), 120_000).catch(() => null);
    const got = raw ? verifyLines(raw, over.map((o) => o.l.id)) : new Map<string, string>();
    for (const o of over) {
      const t = got.get(o.l.id);
      // 只收真的变短了的
      if (t && speechLength(t, lang) < speechLength(o.l.text, lang)) o.l.text = t;
      o.l.rounds += 1;
    }
    pending = over.map((o) => o.l);
  }
  // 最后一轮精炼后还没测的句子补测
  for (const l of lines) if (l.text && !files.has(l.id)) await measure(l, 1);
  for (const l of lines) cues[Number(l.id.slice(3))].text2 = l.text || undefined;
  const segments = lines.filter((l) => l.text && files.get(l.id)).map((l) => {
    const c = cues[Number(l.id.slice(3))];
    return { id: l.id, start: c.start, text: l.text, file: files.get(l.id), dur: l.dur, slot: l.slot, ...(l.tempo !== 1 ? { tempo: l.tempo } : {}) };
  });
  const project: RemixProject = {
    ...p,
    subtitles: { style: { ...p.subtitles.style, enabled: true, mode: 'bilingual' }, cues },
    audio: { ...p.audio, voice: { ...v, enabled: true, source: 'cues', field: 'text2', lang, subtitlesFollow: false, duckOriginal: Math.min(v.duckOriginal, 0.1), segments } },
    origin: p.origin || { kind: 'dub', ref: lang },
  };
  return { project, lines, notes: [...notes] };
}

/** 渲染层要的画幅清单 */
export function aspectsFor(platform: TargetPlatform): { recommended: Aspect; all: Array<{ aspect: Aspect; w: number; h: number }> } {
  return { recommended: RECOMMENDED_ASPECT[platform], all: (Object.keys(CANVAS) as Aspect[]).map((a) => ({ aspect: a, ...CANVAS[a] })) };
}

export { projectDuration };
