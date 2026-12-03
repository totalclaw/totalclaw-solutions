/**
 * 视频二创 · 渲染队列：一次只跑一个；每步 ffmpeg 的 -progress 换成整体进度（节流推给界面）；可取消；
 * 合成那步用 GPU 编码失败时自动换 libx264 重跑；配音没合成 / 台词改过的句子渲染前先补上。
 */
import { existsSync, mkdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ChildProcess } from 'node:child_process';
import { t as i18nT } from '@totalclaw/i18n';
import { describeFailure, prepareSubtitleFonts, runProc, type ProcRegistry } from '../../charityContent/media';
import { CreatorHubError } from '../core';
import { chooseEncoder, encoderArgs, gpuCandidates, overallProgress, parseEncoderList, createThrottle, testEncodeArgs, type EncoderName, type EncoderProbe } from './encoders';
import { LIMITS, cueVoiceLines, newId, projectDuration, safeAreaFor, shotVoiceLines, sliceProject, type RemixProject, type VoiceSegment } from './model';
import { drawLayersPng, drawTitlePng } from './overlay';
import { PlanError, buildPlan, checkSources, layoutVoice, outputSize, voiceTrackArgs, type Overlay, type ProbeInfo } from './plan';
import type { RemixStore, RenderKind, RenderRecord } from './store';
import { buildAss, cuesFromVoice, maxLineWidth, scriptOf } from './subtitles';
import { probe, resolveTools, runWithProgress, type Tools } from './tools';
import { synthLine } from './voice';

export function createRegistry(): ProcRegistry & { abort(): void; size(): number } {
  const ctrl = new AbortController();
  const kids = new Set<ChildProcess>();
  return {
    add: (c) => { kids.add(c); },
    remove: (c) => { kids.delete(c); },
    signal: ctrl.signal,
    abort: () => ctrl.abort(),
    size: () => kids.size,
  };
}

export function requireTools(): Tools {
  const t = resolveTools();
  if (!t) throw new CreatorHubError('NO_FFMPEG', i18nT('本机没有找到 ffmpeg：请在「设置 → 运行环境」里安装多媒体组件，或把 ffmpeg 加到系统 PATH'));
  return t;
}

/** 工程里用到的全部本机文件 → 探测结果 */
export async function probeAll(tools: Tools, p: RemixProject, registry?: ProcRegistry): Promise<Record<string, ProbeInfo>> {
  const files = new Set<string>();
  for (const s of p.shots) {
    files.add(s.src);
    if (s.visual) files.add(s.visual);
  }
  if (p.audio.bgm.path) files.add(p.audio.bgm.path);
  const out: Record<string, ProbeInfo> = {};
  for (const f of files) {
    const r = await probe(tools, f, registry);
    if (r) out[f] = r;
  }
  return out;
}

/** 素材问题 → 人话 */
export function sourceProblems(p: RemixProject, probes: Record<string, ProbeInfo>): string[] {
  return checkSources(p, probes).map((x) => {
    const n = x.index + 1;
    if (x.problem === 'missing') return i18nT('第 {n} 镜的素材找不到或读不了', { n });
    if (x.problem === 'no_video') return i18nT('第 {n} 镜的素材没有画面', { n });
    return i18nT('第 {n} 镜的入点超过了素材时长', { n });
  });
}

// ── 配音 ──

/** 当前工程该念的句子（按配音设置取分镜台词或字幕） */
export function voiceLines(p: RemixProject): Array<{ id: string; start: number; text: string; slot: number }> {
  const v = p.audio.voice;
  return v.source === 'cues' ? cueVoiceLines(p.subtitles.cues, v.field) : shotVoiceLines(p);
}

export interface VoiceReport {
  segments: VoiceSegment[];
  notes: string[];
  synthesized: number;
  cached: number;
}

/** 合成整条配音（逐句缓存）并按实测时长排好；字幕跟随时按配音重排字幕 */
export async function synthVoice(store: RemixStore, tools: Tools, p: RemixProject, registry?: ProcRegistry, onLine?: (i: number, n: number) => void): Promise<{ project: RemixProject; report: VoiceReport }> {
  const v = p.audio.voice;
  const lines = voiceLines(p);
  if (!lines.length) throw new CreatorHubError('NO_LINES', v.source === 'cues' ? i18nT('字幕里没有可念的句子') : i18nT('分镜里还没有台词：先在「分镜台本」里给镜头写台词'));
  const prev = new Map(v.segments.map((s) => [s.id, s]));
  const segs: VoiceSegment[] = [];
  const notes = new Set<string>();
  let synthesized = 0;
  let cached = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (registry?.signal.aborted) throw new CreatorHubError('CANCELLED', i18nT('已取消'));
    onLine?.(i, lines.length);
    const l = lines[i];
    const tempo = prev.get(l.id)?.text === l.text ? prev.get(l.id)?.tempo || 1 : 1;
    const r = await synthLine({ store, tools: () => tools, registry }, l.text, { provider: v.provider, voiceId: v.voiceId, lang: v.lang, rate: v.rate, gender: v.gender }, tempo);
    if (r.note) notes.add(r.note);
    if (r.cached) cached += 1;
    else synthesized += 1;
    segs.push({ id: l.id, start: l.start, text: l.text, file: r.file, dur: r.dur, slot: l.slot, ...(tempo !== 1 ? { tempo } : {}) });
  }
  const starts = layoutVoice(segs.map((s) => ({ start: s.start, dur: s.dur || 0 })));
  segs.forEach((s, i) => { s.start = starts[i]; });
  let next: RemixProject = { ...p, audio: { ...p.audio, voice: { ...v, enabled: true, segments: segs.slice(0, LIMITS.segments) } } };
  if (v.subtitlesFollow && v.source === 'shots') {
    const max = maxLineWidth(p.aspect, p.subtitles.style.scale);
    next = { ...next, subtitles: { ...next.subtitles, cues: cuesFromVoice(segs, max) } };
  }
  return { project: next, report: { segments: segs, notes: [...notes], synthesized, cached } };
}

/** 渲染前：配音开着但有句子没合成 / 台词改过 / 缓存被清掉 → 补合成 */
export function voiceStale(p: RemixProject): boolean {
  const v = p.audio.voice;
  if (!v.enabled) return false;
  const lines = voiceLines(p);
  if (!lines.length) return false;
  const byId = new Map(v.segments.map((s) => [s.id, s]));
  return lines.some((l) => {
    const s = byId.get(l.id);
    return !s || s.text !== l.text || !s.file || !existsSync(s.file) || !s.dur;
  });
}

// ── 编码器探测（M08） ──

export async function probeEncoders(tools: Tools, workDir: string, now: number): Promise<EncoderProbe> {
  const r = await runProc(tools.ffmpeg, ['-hide_banner', '-encoders'], { timeoutMs: 20_000 });
  const listed = parseEncoderList(r.stdout);
  const usable: EncoderName[] = ['libx264'];
  const errors: EncoderProbe['errors'] = {};
  mkdirSync(workDir, { recursive: true });
  for (const enc of gpuCandidates(listed, process.platform)) {
    const out = join(workDir, `probe-${enc}.mp4`);
    const t = await runProc(tools.ffmpeg, [...testEncodeArgs(enc), out], { timeoutMs: 30_000 });
    if (t.code === 0 && existsSync(out)) usable.push(enc);
    else errors[enc] = (t.stderr || '').trim().split('\n').slice(-1)[0]?.slice(0, 200) || `exit ${t.code}`;
    try { unlinkSync(out); } catch { /* 没写出来 */ }
  }
  return { ffmpeg: tools.ffmpeg, listed, usable, chosen: chooseEncoder(usable, 'auto'), at: now, errors };
}

// ── 渲染队列 ──

export interface RenderJobInput {
  kind: Extract<RenderKind, 'full' | 'preview'>;
  projectId: string;
  /** 试看：从第几秒开始看 5 秒 */
  at?: number;
}

export interface QueueDeps {
  store: RemixStore;
  emit: (event: string, payload: unknown) => void;
  audit: (kind: string, detail: string) => void;
  notifyFailed: (title: string, body: string) => void;
  now: () => number;
}

interface Job {
  rec: RenderRecord;
  input: RenderJobInput;
  registry: ReturnType<typeof createRegistry>;
}

const PREVIEW_SEC = 5;

function stamp(t: number): string {
  const d = new Date(t);
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
}
function safeName(s: string): string {
  // eslint-disable-next-line no-control-regex
  return (s.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/\s+/g, ' ').trim().replace(/^[. ]+|[. ]+$/g, '') || 'remix').slice(0, 40);
}

export class RenderQueue {
  private jobs: Job[] = [];
  private current: Job | null = null;

  constructor(private d: QueueDeps) {}

  busyProjects(): Set<string> {
    return new Set([...this.jobs.map((j) => j.rec.projectId), ...(this.current ? [this.current.rec.projectId] : [])]);
  }
  running(): number {
    return (this.current ? 1 : 0) + this.jobs.length;
  }
  list(): RenderRecord[] {
    return [...(this.current ? [this.current.rec] : []), ...this.jobs.map((j) => j.rec)];
  }

  enqueue(input: RenderJobInput, projectName: string): RenderRecord {
    const rec: RenderRecord = { id: newId('r'), projectId: input.projectId, projectName, kind: input.kind, state: 'queued', progress: 0, at: this.d.now() };
    // 同一工程的试看只留最新一个排队
    if (input.kind === 'preview') {
      this.jobs = this.jobs.filter((j) => {
        if (j.input.kind === 'preview' && j.input.projectId === input.projectId) {
          j.rec.state = 'cancelled';
          this.push(j.rec, true);
          return false;
        }
        return true;
      });
    }
    const job: Job = { rec, input, registry: createRegistry() };
    // 试看插到队头（成片可能要跑好几分钟）
    if (input.kind === 'preview') this.jobs.unshift(job);
    else this.jobs.push(job);
    this.push(rec, true);
    void this.pump();
    return rec;
  }

  cancel(id: string): boolean {
    const q = this.jobs.findIndex((j) => j.rec.id === id);
    if (q >= 0) {
      const [j] = this.jobs.splice(q, 1);
      j.rec.state = 'cancelled';
      j.rec.finishedAt = this.d.now();
      this.push(j.rec, true);
      return true;
    }
    if (this.current?.rec.id === id) {
      this.current.registry.abort();
      return true;
    }
    return false;
  }

  cancelAll(): void {
    for (const j of [...this.jobs]) this.cancel(j.rec.id);
    if (this.current) this.current.registry.abort();
  }

  private persist = new Set<string>();
  private throttles = new Map<string, (p: number, force?: boolean) => boolean>();
  private push(rec: RenderRecord, force = false): void {
    let ok = this.throttles.get(rec.id);
    if (!ok) { ok = createThrottle(400, this.d.now); this.throttles.set(rec.id, ok); }
    if (!ok(rec.progress, force)) return;
    this.d.emit('remix.progress', { ...rec });
    // 进度中间态不落盘，只在状态变化时写（少写盘）
    const key = `${rec.id}:${rec.state}`;
    if (force || !this.persist.has(key)) {
      this.persist.add(key);
      this.d.store.putRender({ ...rec });
    }
    if (rec.state === 'done' || rec.state === 'failed' || rec.state === 'cancelled') this.throttles.delete(rec.id);
  }

  private async pump(): Promise<void> {
    if (this.current) return;
    const job = this.jobs.shift();
    if (!job) return;
    this.current = job;
    job.rec.state = 'running';
    job.rec.startedAt = this.d.now();
    this.push(job.rec, true);
    try {
      const out = await this.run(job);
      job.rec.state = 'done';
      job.rec.progress = 1;
      job.rec.output = out.path;
      job.rec.encoder = out.encoder;
      job.rec.sec = out.sec;
      this.d.audit('remix_render', `${job.rec.kind}:${job.rec.projectName}`);
    } catch (e: any) {
      const cancelled = job.registry.signal.aborted || e?.code === 'CANCELLED';
      job.rec.state = cancelled ? 'cancelled' : 'failed';
      if (!cancelled) {
        job.rec.error = String(e?.message || e).slice(0, 600);
        if (job.rec.kind === 'full') this.d.notifyFailed(i18nT('视频二创渲染失败'), `${job.rec.projectName}：${job.rec.error}`);
      }
    } finally {
      job.rec.finishedAt = this.d.now();
      job.rec.stage = undefined;
      this.push(job.rec, true);
      this.current = null;
      void this.pump();
    }
  }

  private stage(job: Job, text: string, progress?: number): void {
    job.rec.stage = text;
    if (progress !== undefined) job.rec.progress = Math.max(0, Math.min(0.999, progress));
    this.push(job.rec, progress === undefined);
  }

  private async run(job: Job): Promise<{ path: string; encoder: string; sec: number }> {
    const { store } = this.d;
    const reg = job.registry;
    const isPreview = job.input.kind === 'preview';
    const tools = requireTools();
    let p = store.get(job.input.projectId);
    if (!p) throw new CreatorHubError('NOT_FOUND', i18nT('工程不存在或已删除'));
    this.stage(job, i18nT('检查素材'), 0.01);
    const probes = await probeAll(tools, p, reg);
    const problems = sourceProblems(p, probes);
    if (problems.length) throw new CreatorHubError('BAD_SOURCE', problems.slice(0, 5).join(i18nT('；')));

    // 配音：缺的 / 改过的句子先补
    if (voiceStale(p)) {
      this.stage(job, i18nT('合成配音'), 0.02);
      const r = await synthVoice(store, tools, p, reg, (i, n) => this.stage(job, i18nT('合成配音 {i}/{n}', { i: i + 1, n }), 0.02 + 0.08 * (i / n)));
      p = store.save(r.project);
    }
    if (reg.signal.aborted) throw new CreatorHubError('CANCELLED', i18nT('已取消'));

    const full = p;
    if (isPreview) {
      const total = projectDuration(full);
      const at = Math.max(0, Math.min(job.input.at || 0, Math.max(0, total - PREVIEW_SEC)));
      p = sliceProject(full, at, PREVIEW_SEC);
    }

    const workDir = join(store.root(), 'work', p.id, isPreview ? 'preview' : 'full');
    rmSync(workDir, { recursive: true, force: true });
    mkdirSync(workDir, { recursive: true });
    const { w, h } = outputSize(p.aspect, isPreview);

    // 字幕
    let assName = '';
    let fontsName = '';
    const cues = p.subtitles.cues;
    if (p.subtitles.style.enabled && cues.length) {
      const fonts = prepareSubtitleFonts(workDir);
      const sample = cues.slice(0, 20).map((c) => c.text).join('');
      const sc = scriptOf(sample);
      const font = sc === 'cjk' ? fonts.nameFor.zh : sc === 'arabic' ? fonts.nameFor.ar : fonts.nameFor.en;
      writeFileSync(join(workDir, 'subs.ass'), buildAss(cues, p.subtitles.style, { width: w, height: h, font, safe: safeAreaFor(p.platform, p.aspect) }), 'utf8');
      assName = 'subs.ass';
      fontsName = 'fonts';
    }
    // 标题框 / 图层
    const overlays: Overlay[] = [];
    if (drawTitlePng(p, w, h, join(workDir, 'title.png'))) overlays.push({ file: join(workDir, 'title.png'), from: 0, to: p.title.durationSec || 0 });
    if (await drawLayersPng(p, w, h, join(workDir, 'layers.png'))) overlays.push({ file: join(workDir, 'layers.png'), from: 0, to: 0 });

    // 配音轨
    let voiceTrack = '';
    const segs = p.audio.voice.enabled ? p.audio.voice.segments.filter((s) => s.file && s.dur && existsSync(s.file)) : [];
    if (segs.length) {
      this.stage(job, i18nT('排配音轨'));
      voiceTrack = join(workDir, 'voice.wav');
      const r = await runProc(tools.ffmpeg, voiceTrackArgs(segs.map((s) => s.file as string), segs.map((s) => s.start), segs.map((s) => s.dur as number), voiceTrack), { registry: reg, timeoutMs: 600_000 });
      if (r.code !== 0) throw new CreatorHubError('VOICE_TRACK', describeFailure(i18nT('配音轨'), r));
    }

    // 编码器
    const settings = store.index().settings;
    let enc: EncoderName = 'libx264';
    if (!isPreview) {
      const usable = settings.probe && settings.probe.ffmpeg === tools.ffmpeg ? settings.probe.usable : ['libx264' as EncoderName];
      enc = chooseEncoder(usable, settings.encoder || 'auto');
    }

    const output = isPreview
      ? join(store.dir('previews'), `${p.id}-${stamp(this.d.now())}.mp4`)
      : join(store.outputDir(), `${safeName(full.name)}-${stamp(this.d.now())}.mp4`);
    const mk = (e: EncoderName) => buildPlan({
      project: p as RemixProject, probes, workDir, output, preview: isPreview,
      encoder: { name: e, args: encoderArgs(e, { preview: isPreview, width: w, height: h }) },
      assName, fontsName, overlays, voiceTrack,
    });
    let plan;
    try {
      plan = mk(enc);
    } catch (e) {
      if (e instanceof PlanError) throw new CreatorHubError(e.code, e.code === 'NO_SHOTS' ? i18nT('工程里没有可用的镜头') : i18nT('成片太短'));
      throw e;
    }
    const weights = plan.steps.map((s) => Math.max(0.2, s.sec) * (s.kind === 'compose' ? 1.6 : s.kind === 'join' ? 0.5 : 1));
    const base = segs.length || voiceStale(full) ? 0.1 : 0.03;
    const label = (k: string, i: number, n: number) => (k === 'shot' ? i18nT('处理镜头 {i}/{n}', { i: i + 1, n }) : k === 'join' ? i18nT('拼接与转场') : i18nT('合成字幕、图层与混音'));
    const shotCount = plan.steps.filter((s) => s.kind === 'shot').length;
    for (let i = 0; i < plan.steps.length; i += 1) {
      const step = plan.steps[i];
      for (const wr of step.writes || []) writeFileSync(wr.file, wr.content, 'utf8');
      const text = label(step.kind, step.index ?? i, shotCount);
      this.stage(job, text, base + (1 - base) * overallProgress(weights, i, 0));
      const onSec = (sec: number) => this.stage(job, text, base + (1 - base) * overallProgress(weights, i, step.sec > 0 ? sec / step.sec : 0));
      let r = await runWithProgress(tools, step.args, { registry: reg, cwd: step.cwd, onSec });
      if (r.aborted || reg.signal.aborted) throw new CreatorHubError('CANCELLED', i18nT('已取消'));
      if (r.code !== 0 && step.kind === 'compose' && enc !== 'libx264') {
        // GPU 编码失败（驱动 / 显存 / 分辨率限制）：换软件编码重跑这一步
        this.stage(job, i18nT('硬件编码失败，改用软件编码重试'));
        enc = 'libx264';
        const again = mk('libx264').steps[plan.steps.length - 1];
        r = await runWithProgress(tools, again.args, { registry: reg, cwd: again.cwd, onSec });
        if (r.aborted || reg.signal.aborted) throw new CreatorHubError('CANCELLED', i18nT('已取消'));
      }
      if (r.code !== 0) {
        try { if (existsSync(output)) unlinkSync(output); } catch { /* 半成品删不掉就留着 */ }
        throw new CreatorHubError('FFMPEG', describeFailure(text, r) + (tools.legacy ? i18nT('（本机 ffmpeg 版本较旧：{p0}，建议安装新版）', { p0: tools.major }) : ''));
      }
    }
    // 中间片用完就删（成片留着）
    if (!isPreview) rmSync(workDir, { recursive: true, force: true });

    // 写回工程：成片记录（试看只留最新一份）
    const latest = store.get(full.id) || full;
    const outputs = latest.outputs.filter((o) => !(isPreview && o.kind === 'preview'));
    if (isPreview) {
      for (const o of latest.outputs) if (o.kind === 'preview' && o.path !== output && store.owns(o.path)) { try { unlinkSync(o.path); } catch { /* 已删 */ } }
    }
    outputs.push({ path: output, at: this.d.now(), kind: isPreview ? 'preview' : 'full', sec: plan.total, encoder: enc });
    store.save({ ...latest, outputs: outputs.slice(-LIMITS.outputs) });
    return { path: output, encoder: enc, sec: plan.total };
  }
}
