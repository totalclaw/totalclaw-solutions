/**
 * 多平台内容运营工作台 · 视频二创（主进程功能区入口，M01–M27，不含 M10 / M19）。
 *
 * 素材只收你自己的视频 / 图片 / 本机文件（汇总库里别人的作品只能拿来参考结构，不能当素材）。
 * 工程正文存 creator-hub/remix/projects/<id>.json，索引在 creator-hub/remix.json；成片在下载目录 remix/。
 * 渲染一次一个（主进程排队），进度经 remix.progress 推给界面；AI 只起草，你确认后才落进工程；不自动发布任何东西。
 */
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, isAbsolute, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import type { LibraryItem } from '../../../../shared/creatorHub/types';
import { CreatorHubError, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import {
  aiDirector, aiEdit, aiLook, aiTitles, applyBroll, applyOps, brollMatch, cardsDraft, dub, highlightProjects, highlightScore, hookProjects,
  hookVariants, narrate, replicaAnalyze, replicaProject, translateCues, type AiCtx,
} from './ai';
import { segmentsToCues, timedSegmentsOf, transcribeSpan, type TimedSegment } from './asr';
import { GPU_ENCODERS, type EncoderName } from './encoders';
import { cardFramesOf, detectJianyingDir, renderCards, writeJianyingDraft, type CardSpec } from './exports';
import {
  ASPECTS, COLOR_GRADES, LIMITS, RECOMMENDED_ASPECT, TARGET_PLATFORMS, TRANSITIONS, VOICE_PROVIDERS, applyRecipe, blankProject, brandLayers, defaultShot, mediaKindOf, newId,
  normalizeBrandKit, normalizeProject, normalizeRecipe, pick, recipeFromProject, round3, safeAreaFor, searchProjects, str, timeline,
  type Aspect, type BrandKit, type Recipe, type RemixProject, type SubtitleCue, type TargetPlatform, type VoiceSegment,
} from './model';
import type { ProbeInfo } from './plan';
import { RenderQueue, createRegistry, probeAll, probeEncoders, requireTools, sourceProblems, synthVoice } from './runner';
import { RemixStore, type CloneProvider, type VoiceProfile } from './store';
import { alignCuesToShots, formatSubtitleFile, parseSubtitleFile } from './subtitles';
import { dirSize, probe, resolveTools, toWav48, wavDuration } from './tools';
import { cloneDelete, cloneKeys, cloneRegister, localVoices, routerStatus, synthLine, voiceDir } from './voice';

const VIDEO_EXT = ['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi'];
const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp'];
const AUDIO_EXT = ['mp3', 'm4a', 'wav', 'aac', 'flac', 'ogg', 'opus'];
const MAX_MEDIA = 60;
/** 本人声明的固定文案（随样本一起保存，事后可查） */
/** 本人声音声明（登记时原样存进音色记录，界面勾选框上显示同一句） */
const declarationText = (): string => i18nT('我确认这段样本是我本人的声音，只用于给我自己的作品配音；不用它模仿任何其他人。');

function absList(v: unknown, max = MAX_MEDIA): string[] {
  const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : [];
  return [...new Set(arr.map((x) => String(x || '').trim()).filter((x) => x && isAbsolute(x) && !/[\r\n]/.test(x)))].slice(0, max);
}
function oneAbs(v: unknown): string {
  return absList(v, 1)[0] || '';
}
function idOf(v: unknown): string {
  const s = String(v || '');
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(s)) throw new CreatorHubError('BAD_ID', i18nT('参数不对'));
  return s;
}
function langOf(v: unknown, def = 'auto'): string {
  const s = String(v || '').trim();
  return /^(auto|[a-z]{2,3}(-[A-Za-z0-9]{2,8})?)$/.test(s) ? s : def;
}
function platformOf(v: unknown, def: TargetPlatform = 'douyin'): TargetPlatform {
  return pick(v, TARGET_PLATFORMS, def);
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const sealer = core.sealText && core.openText ? { seal: core.sealText, open: core.openText } : undefined;
  const store = new RemixStore(core.io, env.dataPath, () => core.downloadDir(), sealer);
  const queue = new RenderQueue({
    store,
    emit: (e, p) => env.emit(e, p),
    audit: (kind, detail) => core.audit(`remix.${kind}`, detail),
    notifyFailed: (title, body) => core.notify('task_failed', title, body, `remix:${body.slice(0, 40)}`),
    now: () => core.now(),
  });
  /** 长动作（识别 / 配音 / 译制 / AI 看片…）：可取消，进度经 remix.op 推 */
  const ops = new Map<string, ReturnType<typeof createRegistry>>();
  const opStage = (opId: string, stage: string, progress: number) => env.emit('remix.op', { opId, stage, progress: Math.max(0, Math.min(1, progress)) });
  async function withOp<T>(opId: unknown, fn: (reg: ReturnType<typeof createRegistry>, id: string) => Promise<T>): Promise<T> {
    const id = /^[A-Za-z0-9_-]{4,40}$/.test(String(opId || '')) ? String(opId) : newId('op');
    const reg = createRegistry();
    ops.set(id, reg);
    try {
      return await fn(reg, id);
    } finally {
      ops.delete(id);
    }
  }
  const ai = (reg?: ReturnType<typeof createRegistry>): AiCtx => ({ core, store, tools: requireTools, registry: reg });

  // 上次关闭时没跑完的渲染：进程已经没了，记成失败
  store.update((ix) => {
    for (const r of ix.renders) if (r.state === 'running' || r.state === 'queued') { r.state = 'failed'; r.error = i18nT('应用关闭时中断，请重新渲染'); }
  });

  env.bootPart('remix', () => ({ projects: store.index().projects.length, rendering: queue.running() }));

  const must = (id: unknown): RemixProject => {
    const p = store.get(idOf(id));
    if (!p) throw new CreatorHubError('NOT_FOUND', i18nT('工程不存在或已删除'));
    return p;
  };
  const renders = () => [...queue.list(), ...store.index().renders.filter((r) => r.state !== 'running' && r.state !== 'queued').reverse()].slice(0, 40);

  async function shotsFromMedia(paths: string[]): Promise<{ shots: RemixProject['shots']; skipped: string[] }> {
    const tools = requireTools();
    const shots: RemixProject['shots'] = [];
    const skipped: string[] = [];
    for (const f of paths) {
      const kind = mediaKindOf(f);
      if (kind !== 'video' && kind !== 'image') { skipped.push(basename(f)); continue; }
      const pr = await probe(tools, f);
      if (!pr || !pr.hasVideo) { skipped.push(basename(f)); continue; }
      if (kind === 'image' || pr.duration <= 0.05) shots.push(defaultShot(f, 'image', 0, 3));
      else shots.push(defaultShot(f, 'video', 0, round3(Math.min(pr.duration, LIMITS.maxSec))));
    }
    return { shots, skipped };
  }

  async function libraryItem(id: string): Promise<LibraryItem | undefined> {
    const get = env.use<(id: string) => LibraryItem | undefined | Promise<LibraryItem | undefined>>('library.get');
    return get ? await get(id) : undefined;
  }
  async function transcriptOf(id: string): Promise<any> {
    const get = env.use<(id: string) => any>('transcripts.get');
    return get ? await get(id) : undefined;
  }
  async function referenceText(p: any): Promise<string> {
    let text = str(p.text, 20000);
    if (!text.trim() && p.transcriptId) {
      const tr = await transcriptOf(String(p.transcriptId));
      text = String(tr?.polished || (tr?.raw?.segments || []).map((s: any) => s.text).join('\n') || '');
    }
    return text;
  }

  // ── 列表 / 工程 ──

  h('remix.list', (p) => {
    const ix = store.index();
    const tools = resolveTools();
    return {
      projects: searchProjects(ix.projects, str(p.q, 80)).slice(0, 300),
      recipes: ix.recipes,
      brandKits: ix.brandKits,
      voices: ix.voices.map(({ sample: _s, ...v }) => v),
      renders: renders(),
      settings: { encoder: ix.settings.encoder, probe: ix.settings.probe, jianyingDir: ix.settings.jianyingDir || detectJianyingDir(), brollDir: ix.settings.brollDir || '' },
      tools: tools ? { ok: true, legacy: tools.legacy, major: tools.major } : { ok: false, legacy: false, major: 0 },
      tts: routerStatus(),
      keys: { elevenlabs: cloneKeys(store, 'elevenlabs').source, minimax: cloneKeys(store, 'minimax').source, canSeal: store.canSeal() },
      platform: process.platform,
      declaration: declarationText(),
    };
  });

  h('remix.get', (p) => must(p.id));

  h('remix.create', async (p) => {
    const platform = platformOf(p.platform);
    const media = absList(p.media);
    let proj = blankProject(str(p.name, LIMITS.name).trim() || i18nT('未命名二创'), core.now(), platform);
    if (p.aspect) proj.aspect = pick(p.aspect, ASPECTS, proj.aspect);
    let skipped: string[] = [];
    if (media.length) {
      const r = await shotsFromMedia(media);
      proj.shots = r.shots;
      skipped = r.skipped;
    }
    const recipe = p.recipeId ? store.index().recipes.find((x) => x.id === String(p.recipeId)) : undefined;
    if (recipe) proj = applyRecipe(proj, recipe);
    proj.origin = { kind: recipe ? 'recipe' : 'blank' };
    const saved = store.save(proj);
    core.audit('remix.create', saved.name);
    return { project: saved, skipped };
  });

  /** 保存：成片记录、合成好的配音文件以主进程为准（渲染期间界面自动保存不会把它们冲掉） */
  h('remix.save', (p) => {
    const incoming = normalizeProject(p.project, core.now());
    const cur = store.get(incoming.id);
    if (cur) {
      incoming.outputs = cur.outputs;
      incoming.createdAt = cur.createdAt;
      const byId = new Map(cur.audio.voice.segments.map((s) => [s.id, s]));
      incoming.audio.voice.segments = incoming.audio.voice.segments.map((s): VoiceSegment => {
        const old = byId.get(s.id);
        return old && old.text === s.text && old.file && (!s.file || !existsSync(s.file)) ? { ...s, file: old.file, dur: old.dur, start: old.start, tempo: old.tempo } : s;
      });
    }
    incoming.updatedAt = core.now();
    return store.save(incoming);
  });

  h('remix.duplicate', (p) => {
    const src = must(p.id);
    const copy: RemixProject = { ...JSON.parse(JSON.stringify(src)), id: newId('p'), name: `${src.name} ${i18nT('副本')}`.slice(0, LIMITS.name), createdAt: core.now(), updatedAt: core.now(), outputs: [] };
    return store.save(copy);
  });

  h('remix.delete', (p) => {
    const id = idOf(p.id);
    if (queue.busyProjects().has(id)) throw new CreatorHubError('BUSY', i18nT('这个工程正在渲染，先取消再删除'));
    const name = store.get(id)?.name || id;
    const r = store.remove(id, p.cleanOutputs === true);
    core.audit('remix.delete', `${name}${r.removedFiles ? ` (+${r.removedFiles})` : ''}`);
    return r;
  });

  h('remix.pick', async (p) => {
    const kind = String(p.kind || 'media');
    if (kind === 'folder') return { paths: [await env.pickDir(i18nT('选择文件夹'))].filter(Boolean) };
    const map: Record<string, { title: string; name: string; ext: string[]; multi: boolean }> = {
      media: { title: i18nT('选择你自己的视频或图片'), name: i18nT('视频 / 图片'), ext: [...VIDEO_EXT, ...IMAGE_EXT], multi: true },
      video: { title: i18nT('选择你自己的视频'), name: i18nT('视频'), ext: VIDEO_EXT, multi: p.multi === true },
      image: { title: i18nT('选择图片'), name: i18nT('图片'), ext: IMAGE_EXT, multi: p.multi === true },
      audio: { title: i18nT('选择音频'), name: i18nT('音频'), ext: AUDIO_EXT, multi: false },
      subtitle: { title: i18nT('选择字幕文件'), name: 'SRT / VTT', ext: ['srt', 'vtt'], multi: false },
    };
    const m = map[kind] || map.media;
    return { paths: await env.pickFiles({ title: m.title, filters: [{ name: m.name, extensions: m.ext }], multi: m.multi }) };
  });

  h('remix.probe', async (p) => {
    const tools = requireTools();
    const out: Record<string, ProbeInfo | null> = {};
    for (const f of absList(p.paths, 80)) out[f] = await probe(tools, f);
    return out;
  });

  h('remix.addMedia', async (p) => {
    const proj = must(p.id);
    const r = await shotsFromMedia(absList(p.paths));
    if (proj.shots.length + r.shots.length > LIMITS.shots) throw new CreatorHubError('TOO_MANY', i18nT('一个工程最多 {n} 个镜头', { n: LIMITS.shots }));
    const at = typeof p.at === 'number' ? Math.max(0, Math.min(proj.shots.length, Math.floor(p.at))) : proj.shots.length;
    proj.shots.splice(at, 0, ...r.shots);
    return { project: store.save(proj), skipped: r.skipped };
  });

  /** 别的功能区带过来的条目：只有本账号 / 下载 / 本地上传的能当素材，别人的作品只能参考结构 */
  h('remix.fromItem', async (p) => {
    const item = await libraryItem(String(p.itemId || ''));
    if (!item) return { media: [], reference: false, title: '', itemId: '', transcript: false };
    const own = item.source === 'own' || item.source === 'download' || item.source === 'upload';
    const media = own ? [item.localPath, ...(item.images || [])].filter((x): x is string => !!x && existsSync(x)) : [];
    const has = env.use<(ids: string[]) => string[]>('transcripts.hasFor');
    const transcript = has ? ((await has([item.id])) || []).length > 0 : false;
    return { media: [...new Set(media)].slice(0, MAX_MEDIA), reference: !own, title: item.title || '', itemId: item.id, transcript };
  });

  // ── 字幕（M03 / M14） ──

  h('remix.subs.import', async (p) => {
    const proj = must(p.id);
    const file = oneAbs(p.path) || (await env.pickFiles({ title: i18nT('选择字幕文件'), filters: [{ name: 'SRT / VTT', extensions: ['srt', 'vtt'] }] }))[0];
    if (!file) return { project: proj, count: 0 };
    const cues = parseSubtitleFile(readFileSync(file, 'utf8')).slice(0, LIMITS.cues);
    if (!cues.length) throw new CreatorHubError('BAD_SUBS', i18nT('没有读到字幕（只认 SRT / VTT）'));
    if (p.mode === 'second') {
      // 另一种语言的字幕：按时间重叠最多的那句对上，填进第二行
      if (!proj.subtitles.cues.length) throw new CreatorHubError('NO_CUES', i18nT('先导入或生成原文字幕，再导入译文'));
      let matched = 0;
      proj.subtitles.cues = proj.subtitles.cues.map((c) => {
        let best: SubtitleCue | null = null;
        let bestOv = 0;
        for (const q of cues) {
          const ov = Math.min(c.end, q.end) - Math.max(c.start, q.start);
          if (ov > bestOv) { bestOv = ov; best = q; }
        }
        if (best && bestOv >= Math.min(c.end - c.start, best.end - best.start) * 0.3) { matched += 1; return { ...c, text2: best.text }; }
        return c;
      });
      proj.subtitles.style.mode = 'bilingual';
      return { project: store.save(proj), count: matched, total: proj.subtitles.cues.length };
    }
    proj.subtitles.cues = cues;
    proj.subtitles.style.enabled = true;
    if (cues.some((c) => c.text2)) proj.subtitles.style.mode = 'bilingual';
    if (p.toShots === true) {
      const texts = alignCuesToShots(cues, timeline(proj).entries);
      proj.shots.filter((s) => s.enabled).forEach((s, i) => { if (texts[i] && !s.text.trim()) s.text = texts[i] as string; });
    }
    return { project: store.save(proj), count: cues.length };
  });

  h('remix.subs.export', async (p) => {
    const proj = must(p.id);
    const kind = p.kind === 'vtt' ? 'vtt' : 'srt';
    const which = p.which === 'text' || p.which === 'text2' ? p.which : 'both';
    if (!proj.subtitles.cues.length) throw new CreatorHubError('NO_CUES', i18nT('还没有字幕'));
    const file = await env.savePath(i18nT('导出字幕'), `${proj.name}.${kind}`, kind, kind.toUpperCase());
    if (!file) return { file: '' };
    writeFileSync(file, formatSubtitleFile(proj.subtitles.cues, kind, which), 'utf8');
    return { file };
  });

  /** 自动字幕：先用「文案提取」里现成的带时间段落，没有再本机识别 */
  h('remix.asr', (p) => withOp(p.opId, async (reg, opId) => {
    const proj = must(p.id);
    const tools = requireTools();
    const bySrc = new Map<string, TimedSegment[]>();
    let fromTranscript = 0;
    const tr = p.transcriptId ? await transcriptOf(String(p.transcriptId)) : undefined;
    if (tr?.mediaPath) {
      const segs = timedSegmentsOf(tr);
      if (segs.length) { bySrc.set(tr.mediaPath, segs); fromTranscript += 1; }
    }
    const { entries } = timeline(proj);
    const srcs = [...new Set(entries.filter((e) => e.shot.kind === 'video' && !e.shot.mute).map((e) => e.shot.src))].filter((s) => !bySrc.has(s));
    let model: string | undefined;
    let downgraded: string | undefined;
    const workDir = store.dir('work', proj.id, 'asr');
    const language = langOf(p.language);
    try {
      for (const [k, src] of srcs.entries()) {
        const spans = entries.filter((e) => e.shot.src === src);
        const from = Math.min(...spans.map((e) => e.shot.in));
        const to = Math.max(...spans.map((e) => e.shot.out));
        const r = await transcribeSpan(tools, src, from, to, workDir, {
          language: language === 'auto' ? undefined : language,
          registry: reg,
          onProgress: (i, n) => opStage(opId, i18nT('识别 {a}/{b} · 第 {i}/{n} 句', { a: k + 1, b: srcs.length, i: i + 1, n }), (k + i / Math.max(1, n)) / Math.max(1, srcs.length)),
        });
        model = r.model || model;
        downgraded = r.downgradedFrom || downgraded;
        bySrc.set(src, r.segments);
      }
    } finally {
      rmSync(workDir, { recursive: true, force: true });
    }
    const latest = store.get(proj.id) || proj;
    const cues = segmentsToCues(latest, bySrc);
    latest.subtitles.cues = cues.slice(0, LIMITS.cues);
    latest.subtitles.style.enabled = true;
    if (p.toShots === true) {
      const texts = alignCuesToShots(cues, timeline(latest).entries);
      latest.shots.filter((s) => s.enabled).forEach((s, i) => { if (texts[i] && !s.text.trim()) s.text = texts[i] as string; });
    }
    return { project: store.save(latest), count: cues.length, fromTranscript, model, downgradedFrom: downgraded };
  }));

  h('remix.subs.translate', (p) => withOp(p.opId, async (reg) => {
    const proj = must(p.id);
    const r = await translateCues(ai(reg), proj.subtitles.cues, langOf(p.lang, 'en'));
    const latest = store.get(proj.id) || proj;
    latest.subtitles.cues = r.cues;
    latest.subtitles.style.mode = 'bilingual';
    return { project: store.save(latest), missing: r.missing };
  }));

  // ── 配音（M05 / M06 / M07） ──

  h('remix.voice.synth', (p) => withOp(p.opId, async (reg, opId) => {
    const proj = must(p.id);
    const r = await synthVoice(store, requireTools(), proj, reg, (i, n) => opStage(opId, i18nT('合成配音 {i}/{n}', { i: i + 1, n }), i / n));
    const saved = store.save(r.project);
    core.audit('remix.voice', `${saved.name}: ${r.report.synthesized}/${r.report.segments.length}`);
    return { project: saved, ...r.report };
  }));

  h('remix.voice.preview', async (p) => {
    const text = str(p.text, 300).trim() || i18nT('你好，这是配音试听。');
    const provider = pick(p.provider, VOICE_PROVIDERS, 'auto');
    const r = await synthLine({ store, tools: requireTools }, text, {
      provider, voiceId: str(p.voiceId, 120), lang: langOf(p.lang), rate: Math.max(0.5, Math.min(2, Number(p.rate) || 1)), gender: p.gender === 'male' ? 'male' : 'female',
    });
    return { file: r.file, dur: r.dur, provider: r.provider, note: r.note };
  });

  h('remix.voice.localVoices', () => localVoices());

  /** 登记本人声音：必须勾选本人声明；样本 3–15 秒干声（文件或现场录音） */
  h('remix.voice.enroll', async (p) => {
    if (p.declareSelf !== true) throw new CreatorHubError('NEED_DECLARATION', i18nT('请先勾选「这是我本人的声音」声明；只能复刻你自己的声音'));
    const name = str(p.name, 40).trim() || i18nT('我的声音');
    const tools = requireTools();
    const id = newId('v');
    const dir = voiceDir(store, id);
    let src = oneAbs(p.path);
    if (!src && typeof p.dataBase64 === 'string') {
      const ext = ['webm', 'wav', 'mp3', 'm4a', 'ogg'].includes(String(p.ext)) ? String(p.ext) : 'webm';
      const buf = Buffer.from(p.dataBase64, 'base64');
      if (buf.length > 20 * 1024 * 1024) { rmSync(dir, { recursive: true, force: true }); throw new CreatorHubError('TOO_BIG', i18nT('样本太大')); }
      src = join(dir, `recorded.${ext}`);
      writeFileSync(src, buf);
    }
    if (!src || !existsSync(src)) { rmSync(dir, { recursive: true, force: true }); throw new CreatorHubError('NO_SAMPLE', i18nT('请选择或录一段你自己的声音')); }
    const sample = join(dir, 'sample.wav');
    const ok = await toWav48(tools, src, sample);
    if (src.startsWith(dir)) rmSync(src, { force: true });
    const dur = ok ? wavDuration(sample) : 0;
    if (!ok || dur < 3 || dur > 15.5) {
      rmSync(dir, { recursive: true, force: true });
      throw new CreatorHubError('BAD_SAMPLE', ok ? i18nT('样本要 3–15 秒（现在 {p0} 秒）', { p0: dur.toFixed(1) }) : i18nT('读不了这个音频'));
    }
    const prof: VoiceProfile = { id, name, sample, durationSec: round3(dur), declaredSelf: true, declaredAt: core.now(), declaration: declarationText() };
    store.update((ix) => { ix.voices.push(prof); });
    core.audit('remix.voice.enroll', name);
    const { sample: _s, ...pub } = prof;
    return pub;
  });

  h('remix.voice.register', async (p) => {
    const id = idOf(p.id);
    const provider = pick(p.provider, ['elevenlabs', 'minimax'] as const, 'elevenlabs') as CloneProvider;
    const prof = store.index().voices.find((v) => v.id === id);
    if (!prof) throw new CreatorHubError('NOT_FOUND', i18nT('没有找到这个音色'));
    let providerVoiceId = '';
    let error = '';
    try { providerVoiceId = await cloneRegister(store, prof, provider); } catch (e: any) { error = String(e?.message || e).slice(0, 300); }
    store.update((ix) => {
      const v = ix.voices.find((x) => x.id === id);
      if (!v) return;
      if (providerVoiceId) Object.assign(v, { provider, providerVoiceId, registeredAt: core.now(), error: undefined });
      else v.error = error;
    });
    if (!providerVoiceId) throw new CreatorHubError('CLONE_FAILED', error);
    core.audit('remix.voice.register', `${prof.name} → ${provider}`);
    return { ok: true, provider };
  });

  h('remix.voice.remove', async (p) => {
    const id = idOf(p.id);
    const prof = store.index().voices.find((v) => v.id === id);
    if (!prof) return { ok: true, remote: false };
    const remote = await cloneDelete(store, prof);
    rmSync(voiceDir(store, id), { recursive: true, force: true });
    store.update((ix) => { ix.voices = ix.voices.filter((v) => v.id !== id); });
    core.audit('remix.voice.remove', prof.name);
    return { ok: true, remote };
  });

  h('remix.voice.setKey', (p) => {
    const provider = pick(p.provider, ['elevenlabs', 'minimax'] as const, 'elevenlabs');
    if (!store.canSeal()) throw new CreatorHubError('NO_SEAL', i18nT('本机加密存储不可用，无法保存密钥'));
    store.setSecret(provider, str(p.key, 300).trim());
    if (provider === 'minimax') {
      store.setSecret('minimax_group', str(p.groupId, 80).trim());
      const base = str(p.base, 120).trim();
      store.setSecret('minimax_base', /^https:\/\/api\.minimax(i)?\.(com|io|chat)$/.test(base) ? base : '');
    }
    core.audit('remix.voice.key', provider);
    return { ok: true, source: cloneKeys(store, provider).source };
  });

  h('remix.dub', (p) => withOp(p.opId, async (reg, opId) => {
    const proj = must(p.id);
    const target = langOf(p.lang, 'en');
    if (target === 'auto') throw new CreatorHubError('BAD_LANG', i18nT('请选择要译成的语言'));
    const r = await dub(ai(reg), proj, target, Math.max(0, Math.min(3, Math.floor(Number(p.rounds ?? 2)))), (s, f) => opStage(opId, s, f));
    const saved = store.save(r.project);
    core.audit('remix.dub', `${saved.name} → ${target}`);
    return { project: saved, lines: r.lines, notes: r.notes };
  }));

  // ── 渲染 / 队列（M08 / M15 / M25） ──

  h('remix.render', (p) => {
    const proj = must(p.id);
    const kind = p.kind === 'preview' ? 'preview' : 'full';
    if (!proj.shots.some((s) => s.enabled)) throw new CreatorHubError('NO_SHOTS', i18nT('工程里没有可用的镜头'));
    requireTools();
    return queue.enqueue({ kind, projectId: proj.id, at: Math.max(0, Number(p.at) || 0) }, proj.name);
  });

  h('remix.check', async (p) => {
    const proj = must(p.id);
    const probes = await probeAll(requireTools(), proj);
    return { problems: sourceProblems(proj, probes), probes };
  });

  h('remix.cancel', (p) => {
    const id = String(p.id || '');
    const op = ops.get(id);
    if (op) { op.abort(); return { ok: true }; }
    return { ok: queue.cancel(id) };
  });

  h('remix.queue', () => ({ renders: renders() }));

  h('remix.encoders.probe', async () => {
    const tools = requireTools();
    const dir = store.dir('work', '_probe');
    const r = await probeEncoders(tools, dir, core.now());
    rmSync(dir, { recursive: true, force: true });
    store.update((ix) => { ix.settings.probe = r; });
    return r;
  });

  h('remix.settings.set', (p) => {
    const ix = store.update((x) => {
      if (p.encoder !== undefined) x.settings.encoder = p.encoder === 'libx264' || GPU_ENCODERS.includes(p.encoder) ? (p.encoder as EncoderName) : 'auto';
      if (p.jianyingDir !== undefined) x.settings.jianyingDir = oneAbs(p.jianyingDir);
      if (p.brollDir !== undefined) x.settings.brollDir = oneAbs(p.brollDir);
    });
    return ix.settings;
  });

  h('remix.reveal', (p) => { env.reveal(oneAbs(p.path)); return { ok: true }; });
  h('remix.open', async (p) => { await env.open(oneAbs(p.path)); return { ok: true }; });

  h('remix.cache.info', () => ({ bytes: store.cacheDirs().reduce((n, d) => n + (existsSync(d) ? dirSize(d) : 0), 0) }));
  h('remix.cache.clear', () => {
    const freed = store.clearCache(queue.busyProjects());
    // 试看文件清掉了：工程里的试看记录一起去掉
    for (const s of store.index().projects) {
      const pj = store.get(s.id);
      if (pj && pj.outputs.some((o) => o.kind === 'preview' && !existsSync(o.path))) store.save({ ...pj, outputs: pj.outputs.filter((o) => o.kind === 'full' || existsSync(o.path)) });
    }
    core.audit('remix.cache', String(freed));
    return { freed };
  });

  // ── 配方 / 品牌套件（M26） ──

  h('remix.recipe.save', (p) => {
    const proj = must(p.id);
    const r = recipeFromProject(proj, str(p.name, LIMITS.name), core.now());
    store.update((ix) => { ix.recipes = [...ix.recipes.filter((x) => x.name !== r.name), r].slice(-100); });
    return r;
  });
  h('remix.recipe.apply', (p) => {
    const proj = must(p.id);
    const r = store.index().recipes.find((x) => x.id === String(p.recipeId));
    if (!r) throw new CreatorHubError('NOT_FOUND', i18nT('配方不存在'));
    return store.save(applyRecipe(proj, r));
  });
  h('remix.recipe.delete', (p) => {
    store.update((ix) => { ix.recipes = ix.recipes.filter((x) => x.id !== String(p.recipeId)); });
    return { ok: true };
  });
  h('remix.recipe.export', async (p) => {
    const ix = store.index();
    const ids = Array.isArray(p.recipeIds) ? p.recipeIds.map(String) : null;
    const recipes = ids ? ix.recipes.filter((r) => ids.includes(r.id)) : ix.recipes;
    // 角标图片是本机路径，导出只带文字设置
    const brandKits = ix.brandKits.map((k) => ({ ...k, badgeImage: '' }));
    const file = await env.savePath(i18nT('导出配方'), 'remix-recipes.json', 'json', 'JSON');
    if (!file) return { file: '', recipes: 0, brandKits: 0 };
    writeFileSync(file, JSON.stringify({ kind: 'totalclaw-remix-recipes', v: 1, recipes, brandKits }, null, 2), 'utf8');
    return { file, recipes: recipes.length, brandKits: brandKits.length };
  });
  h('remix.recipe.import', async (p) => {
    const file = oneAbs(p.path) || (await env.pickFiles({ title: i18nT('选择配方文件'), filters: [{ name: 'JSON', extensions: ['json'] }] }))[0];
    if (!file) return { recipes: 0, brandKits: 0 };
    let raw: any;
    try { raw = JSON.parse(readFileSync(file, 'utf8')); } catch { throw new CreatorHubError('BAD_FILE', i18nT('不是有效的配方文件')); }
    const now = core.now();
    const recipes: Recipe[] = (Array.isArray(raw?.recipes) ? raw.recipes : []).map((r: unknown) => normalizeRecipe(r, now)).filter((r: Recipe | null): r is Recipe => !!r).map((r: Recipe) => ({ ...r, id: newId('r') }));
    const kits: BrandKit[] = (Array.isArray(raw?.brandKits) ? raw.brandKits : []).map(normalizeBrandKit).filter((k: BrandKit | null): k is BrandKit => !!k).map((k: BrandKit) => ({ ...k, id: newId('b'), badgeImage: '' }));
    if (!recipes.length && !kits.length) throw new CreatorHubError('BAD_FILE', i18nT('不是有效的配方文件'));
    store.update((ix) => { ix.recipes = [...ix.recipes, ...recipes].slice(-100); ix.brandKits = [...ix.brandKits, ...kits].slice(-30); });
    return { recipes: recipes.length, brandKits: kits.length };
  });
  h('remix.brand.save', (p) => {
    const raw = { ...(p.kit || {}) };
    // 角标图片拷进工作台数据目录（原图挪走也不影响）
    const img = oneAbs(raw.badgeImage);
    if (img && !img.startsWith(store.root()) && existsSync(img) && mediaKindOf(img) === 'image') {
      const dst = join(store.dir('brand'), `${newId('img')}${extname(img).toLowerCase()}`);
      copyFileSync(img, dst);
      raw.badgeImage = dst;
    }
    const kit = normalizeBrandKit(raw);
    if (!kit) throw new CreatorHubError('BAD_KIT', i18nT('品牌套件至少要有角标文字、角标图片或引导语之一'));
    store.update((ix) => { ix.brandKits = [...ix.brandKits.filter((k) => k.id !== kit.id), kit].slice(-30); });
    return kit;
  });
  h('remix.brand.delete', (p) => {
    store.update((ix) => { ix.brandKits = ix.brandKits.filter((k) => k.id !== String(p.kitId)); });
    return { ok: true };
  });
  h('remix.brand.apply', (p) => {
    const proj = must(p.id);
    const kit = store.index().brandKits.find((k) => k.id === String(p.kitId));
    if (!kit) throw new CreatorHubError('NOT_FOUND', i18nT('品牌套件不存在'));
    const layers = brandLayers(kit, safeAreaFor(proj.platform, proj.aspect));
    proj.layers = [...proj.layers.filter((l) => l.kind !== 'badge' && l.kind !== 'guide'), ...layers].slice(0, LIMITS.layers);
    if (proj.title.enabled) proj.title.bg = kit.titleBg;
    return store.save(proj);
  });

  // ── AI（M13：只起草，你确认后界面再调 remix.save） ──

  h('remix.ai.edit', async (p) => {
    const proj = must(p.id);
    const text = str(p.instruction, 1000).trim();
    if (!text) throw new CreatorHubError('NO_TEXT', i18nT('请说一下想怎么改'));
    return aiEdit(ai(), proj, text);
  });
  h('remix.ai.director', async (p) => ({ suggestions: await aiDirector(ai(), must(p.id)) }));
  h('remix.ai.applyOps', (p) => applyOps(must(p.id), p.ops, core.now()));
  h('remix.ai.look', (p) => withOp(p.opId, async (reg) => aiLook(ai(reg), must(p.id))));
  h('remix.ai.titles', async (p) => aiTitles(ai(), must(p.id)));

  // ── 一键二创（M02） ──

  h('remix.quick', async (p) => {
    const media = absList(p.media);
    if (!media.length) throw new CreatorHubError('NO_MEDIA', i18nT('请先选择你自己的视频或图片'));
    const platform = platformOf(p.platform);
    const proj = blankProject(str(p.name, LIMITS.name).trim() || str(p.title, 40).trim() || basename(media[0], extname(media[0])), core.now(), platform);
    proj.aspect = pick(p.aspect, ASPECTS, RECOMMENDED_ASPECT[platform]);
    const r = await shotsFromMedia(media);
    if (!r.shots.length) throw new CreatorHubError('NO_MEDIA', i18nT('选的文件都读不了：{p0}', { p0: r.skipped.join('、') }));
    const color = pick(p.color, COLOR_GRADES, 'vivid');
    const transition = pick(p.transition, TRANSITIONS, 'fade');
    proj.shots = r.shots.map((s, i, all) => ({ ...s, fit: 'blur', color, transition: i < all.length - 1 ? transition : 'none', transitionSec: 0.4 }));
    const title = str(p.title, 40).trim();
    if (title) proj.title = { ...proj.title, enabled: true, text: title, durationSec: 3, style: 'bar' };
    proj.subtitles.style = { ...proj.subtitles.style, enabled: p.subtitles !== false, mode: 'karaoke' };
    proj.audio.loudnorm = true;
    const bgm = oneAbs(p.bgm);
    if (bgm) proj.audio.bgm = { ...proj.audio.bgm, path: bgm, volume: 0.22, duck: true };
    if (p.kitId) {
      const kit = store.index().brandKits.find((k) => k.id === String(p.kitId));
      if (kit) proj.layers = brandLayers(kit, safeAreaFor(proj.platform, proj.aspect));
    }
    proj.origin = { kind: 'quick', ...(p.itemId ? { ref: str(p.itemId, 120) } : {}) };
    const saved = store.save(proj);
    core.audit('remix.quick', saved.name);
    return { project: saved, skipped: r.skipped };
  });

  // ── 工具箱 ──

  /** M20：参考稿来自「文案提取」（可以是别人的作品，只学结构）或粘贴；成片只用你的素材 */
  h('remix.replica.analyze', (p) => withOp(p.opId, async (reg) => replicaAnalyze(ai(reg), await referenceText(p), str(p.topic, 500), absList(p.media), Math.max(10, Math.min(180, Number(p.maxSec) || 60)))));
  h('remix.replica.create', async (p) => {
    const media = absList(p.media);
    const tools = requireTools();
    const probes: Record<string, ProbeInfo> = {};
    for (const f of media) { const r = await probe(tools, f); if (r) probes[f] = r; }
    const draft = p.draft || {};
    const shots = (Array.isArray(draft.shots) ? draft.shots : []).slice(0, 40).map((s: any) => ({
      sec: Math.max(1, Math.min(30, Number(s?.sec) || 3)), line: str(s?.line, 300), visual: str(s?.visual, 200), purpose: str(s?.purpose, 120),
    }));
    if (shots.length < 2) throw new CreatorHubError('BAD_DRAFT', i18nT('脚本至少要两镜'));
    const proj = replicaProject({ hook: str(draft.hook, 200), shots }, media, probes, platformOf(p.platform), str(p.name, LIMITS.name) || i18nT('结构复刻'), core.now(), str(p.ref, 120));
    const saved = store.save(proj);
    core.audit('remix.replica', saved.name);
    return saved;
  });

  /** M21：长片 → 章节打分 */
  h('remix.highlights.analyze', (p) => withOp(p.opId, async (reg, opId) => {
    const file = oneAbs(p.path);
    const tools = requireTools();
    const pr = file ? await probe(tools, file, reg) : null;
    if (!pr?.hasVideo || pr.duration < 30) throw new CreatorHubError('TOO_SHORT', i18nT('请选择一条 30 秒以上的视频'));
    let segs: TimedSegment[] = [];
    let source: 'transcript' | 'asr' | 'none' = 'none';
    let asrNote = '';
    if (p.transcriptId) {
      const tr = await transcriptOf(String(p.transcriptId));
      if (tr?.mediaPath === file) segs = timedSegmentsOf(tr);
      if (segs.length) source = 'transcript';
    }
    if (!segs.length && p.asr !== false && pr.hasAudio) {
      const dir = store.dir('work', '_hl');
      try {
        segs = (await transcribeSpan(tools, file, 0, pr.duration, dir, { registry: reg, onProgress: (i, n) => opStage(opId, i18nT('识别 第 {i}/{n} 句', { i: i + 1, n }), (i / n) * 0.8) })).segments;
        source = segs.length ? 'asr' : 'none';
      } catch (e: any) {
        if (e?.code !== 'ASR_UNAVAILABLE') throw e;
        asrNote = String(e.message || '');
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
    opStage(opId, i18nT('给章节打分'), 0.85);
    const cues: SubtitleCue[] = segs.map((s) => ({ start: s.start, end: s.end, text: s.text }));
    const r = await highlightScore(ai(reg), cues, pr.duration);
    return { ...r, reason: [asrNote, r.reason].filter(Boolean).join(i18nT('；')) || undefined, duration: pr.duration, cues, source };
  }));
  h('remix.highlights.create', (p) => withOp(p.opId, async (reg) => {
    const file = oneAbs(p.path);
    if (!file) throw new CreatorHubError('NO_MEDIA', i18nT('请选择视频'));
    const picks = (Array.isArray(p.chapters) ? p.chapters : []).slice(0, 20).map((c: any) => ({
      start: Math.max(0, Number(c?.start) || 0), end: Math.max(0, Number(c?.end) || 0), title: str(c?.title, 40).trim(),
    })).filter((c: { start: number; end: number }) => c.end - c.start >= 3);
    if (!picks.length) throw new CreatorHubError('NO_PICK', i18nT('请至少勾选一章'));
    const cues: SubtitleCue[] = (Array.isArray(p.cues) ? p.cues : []).slice(0, LIMITS.cues)
      .map((c: any) => ({ start: Number(c?.start) || 0, end: Number(c?.end) || 0, text: str(c?.text, 500) }))
      .filter((c: SubtitleCue) => c.end > c.start && c.text);
    const aspect = pick(p.aspect, ASPECTS, '9:16') as Aspect;
    const r = await highlightProjects(ai(reg), file, picks, cues, platformOf(p.platform), aspect);
    const saved = r.projects.map((x) => store.save(x));
    core.audit('remix.highlights', `${basename(file)} → ${saved.length}`);
    return { projects: saved.map((x) => ({ id: x.id, name: x.name })), centered: r.centered };
  }));

  /** M22：没声音的素材 → 看片写解说 */
  h('remix.narrate', (p) => withOp(p.opId, async (reg, opId) => {
    const file = oneAbs(p.path);
    const tools = requireTools();
    const pr = file ? await probe(tools, file, reg) : null;
    if (!pr?.hasVideo || pr.duration < 3) throw new CreatorHubError('BAD_SOURCE', i18nT('请选择一条视频'));
    opStage(opId, i18nT('抽帧并看片'), 0.2);
    const r = await narrate(ai(reg), file, pr.duration, langOf(p.lang, 'zh-CN'), str(p.style, 200), platformOf(p.platform), str(p.name, LIMITS.name) || basename(file, extname(file)));
    const saved = store.save(r.project);
    core.audit('remix.narrate', saved.name);
    return { project: saved, vision: r.vision, reason: r.reason, withNumbers: r.withNumbers };
  }));

  /** M23：空镜配素材（只扫你指定的本机文件夹） */
  h('remix.broll.match', (p) => withOp(p.opId, async (reg) => {
    const proj = must(p.id);
    const dir = oneAbs(p.dir) || store.index().settings.brollDir || '';
    if (dir) store.update((ix) => { ix.settings.brollDir = dir; });
    return brollMatch(ai(reg), proj, dir, p.useAi === true);
  }));
  h('remix.broll.apply', (p) => {
    const proj = must(p.id);
    const picks = (Array.isArray(p.picks) ? p.picks : []).slice(0, LIMITS.shots)
      .map((x: any) => ({ shot: Math.floor(Number(x?.shot)), path: oneAbs(x?.path) }))
      .filter((x: { shot: number; path: string }) => x.path && x.shot >= 0);
    return store.save(applyBroll(proj, picks));
  });

  /** M24：多钩子裂变 */
  h('remix.hooks.draft', async (p) => hookVariants(ai(), must(p.id), Math.max(2, Math.min(5, Math.floor(Number(p.count) || 3)))));
  h('remix.hooks.create', (p) => {
    const proj = must(p.id);
    const hooks = (Array.isArray(p.hooks) ? p.hooks : []).slice(0, 5).map((x: any) => ({
      hook: str(x?.hook, 120).trim(), title: str(x?.title, 40).trim(), shot: Math.max(0, Math.floor(Number(x?.shot) || 0)), sec: Math.max(1.5, Math.min(3, Number(x?.sec) || 3)),
    })).filter((x: { hook: string }) => x.hook);
    if (!hooks.length) throw new CreatorHubError('NO_PICK', i18nT('请至少保留一个钩子'));
    const list = hookProjects(proj, hooks, core.now()).map((x) => store.save(x));
    core.audit('remix.hooks', `${proj.name} → ${list.length}`);
    return { projects: list.map((x) => ({ id: x.id, name: x.name })) };
  });

  /** M18：图文轮播 */
  h('remix.cards.draft', async (p) => {
    const proj = p.id ? must(p.id) : null;
    let text = await referenceText(p);
    if (!text && proj) text = [proj.title.text, ...proj.shots.map((s) => s.text), ...proj.subtitles.cues.map((c) => c.text)].filter(Boolean).join('\n');
    const count = Math.max(3, Math.min(9, Math.floor(Number(p.count) || 5)));
    const aspect = p.aspect === '4:5' ? '4:5' : '3:4';
    const r = await cardsDraft(ai(), text, count, aspect === '3:4' ? i18nT('小红书种草') : 'Instagram Reels / Carousel');
    const frames = proj ? cardFramesOf(proj, r.cards.length) : [];
    return { cards: r.cards.map((c, i) => ({ ...c, image: frames[i]?.image || '', ...(frames[i]?.frame ? { frame: frames[i].frame } : {}) })), dropped: r.dropped };
  });
  h('remix.cards.render', async (p) => {
    const list: CardSpec[] = (Array.isArray(p.cards) ? p.cards : []).slice(0, 12).map((c: any) => ({
      title: str(c?.title, 40).trim(), body: str(c?.body, 300).trim(), image: oneAbs(c?.image),
      ...(c?.frame && oneAbs(c.frame.src) ? { frame: { src: oneAbs(c.frame.src), sec: Math.max(0, Number(c.frame.sec) || 0) } } : {}),
    })).filter((c: CardSpec) => c.title || c.body);
    const aspect = p.aspect === '4:5' ? '4:5' : '3:4';
    const accent = /^#[0-9a-f]{6}$/i.test(String(p.accent)) ? String(p.accent) : '#FF2D55';
    const r = await renderCards(resolveTools(), list, aspect, accent, str(p.badge, 30).trim(), store.outputDir(), core.now());
    core.audit('remix.cards', `${r.files.length}`);
    return r;
  });

  /** M17：剪映草稿 */
  h('remix.jianying', async (p) => {
    const proj = must(p.id);
    let root = oneAbs(p.dir) || store.index().settings.jianyingDir || detectJianyingDir();
    if (!root || !existsSync(root) || p.choose === true) {
      root = await env.pickDir(i18nT('选择剪映草稿目录（com.lveditor.draft）'));
      if (!root) return { dir: '', total: 0 };
    }
    store.update((ix) => { ix.settings.jianyingDir = root; });
    const tools = requireTools();
    const probes = await probeAll(tools, proj);
    const problems = sourceProblems(proj, probes);
    if (problems.length) throw new CreatorHubError('BAD_SOURCE', problems.slice(0, 5).join(i18nT('；')));
    const r = writeJianyingDraft(proj, probes, root, core.now());
    core.audit('remix.jianying', `${proj.name} → ${r.dir}`);
    return r;
  });

  /** 给别的功能区查：最近的二创工程（只读） */
  env.provide('remix.projects', () => store.index().projects.map((x) => ({ id: x.id, name: x.name, updatedAt: x.updatedAt, lastOutput: x.lastOutput })));
}
