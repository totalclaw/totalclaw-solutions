/**
 * 多平台内容运营工作台 · 文案提取（主进程功能区入口，L01–L14）。
 *
 * 素材只收你本人的作品与本机文件：本页选的文件、工作台下载目录 / 下载记录里的作品、汇总库里「本账号 / 下载 / 本地上传」的条目、
 * 本账号作品里的纯文字动态、你粘贴的文字。关键词采集 / 主页监控来的（别人的作品）不收。
 * 文字来源：字幕直读（0 成本）→ 本机 Whisper 转写 → 本机系统文字识别；不调云端语音、不调云端识图。
 * 任务一次跑一条（主进程排队），进度经 tr.progress 推给界面；重启后没跑完的回到排队，页面或后台计划接着跑。
 * 整理（精校 / 模板）用宿主统一模型通道，原话一律回逐字稿核对。
 */
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, resolve, sep } from 'node:path';
import * as XLSX from 'xlsx';
import { getLocale, t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { LibraryItem } from '../../../../shared/creatorHub/types';
import { CreatorHubError, platformLabel, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { localDate, stableId, tidyText } from '../extract';
import {
  QuoteChecker, REWRITE_PLATFORMS, cleanPolished, customPrompt, fidelity, langName, matchComments, polishChunks, polishPrompt,
  renderRewriteMd, renderShotsMd, renderViralMd, rewritePrompt, shotsPrompt, templateName, verifyFreeText, verifyRewrite,
  verifyShots, verifyViral, viralPrompt, type AnalyzeCtx,
} from './analyze';
import { hostEngines } from './engines';
import { EXPORT_FORMATS, canSrt, exportContent, safeName, sidecarTargets, toMarkdown, toSrtFile, xlsxRows, type ExportFormat } from './exporters';
import { JobCancelled, JobSignal, sha256File } from './media';
import { extractItem, type ExtractResult } from './pipeline';
import { segmentsText } from './segments';
import { runSetupTest } from './setupTest';
import {
  INDEX_FILE, MAX_ANALYSES, MAX_POLISHED, MAX_PRESETS, MODES, capItems, findReusable, loadIndex, requeueInterrupted, sanitizeSegments,
  sanitizeSettings, summarize,
} from './store';
import type { Analysis, ExtractMode, SourceInput, TranscriptItem, TranscriptKind, TranscriptProgressEvent, TranscriptSummary } from './types';
import { BUILTIN_TEMPLATES } from './types';

const VIDEO_EXT = new Set(['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi', 'flv', '3gp']);
const AUDIO_EXT = new Set(['mp3', 'm4a', 'wav', 'aac', 'flac', 'ogg', 'opus']);
const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);
export const PICK_EXTENSIONS = [...VIDEO_EXT, ...AUDIO_EXT, ...IMAGE_EXT];
const MAX_MEDIA_BYTES = 4 * 1024 ** 3;
const MAX_BATCH = 50;
const MAX_QUEUED = 200;

export function kindOfPath(p: string): Exclude<TranscriptKind, 'text'> | null {
  const ext = extname(p).slice(1).toLowerCase();
  if (VIDEO_EXT.has(ext)) return 'video';
  if (AUDIO_EXT.has(ext)) return 'audio';
  if (IMAGE_EXT.has(ext)) return 'image';
  return null;
}

function errMsg(e: unknown): string {
  return String((e as Error)?.message || e || '').slice(0, 300);
}

function ids(v: unknown, max = 200): string[] {
  return (Array.isArray(v) ? v : typeof v === 'string' ? [v] : [])
    .map((x) => String(x || ''))
    .filter((x) => /^[A-Za-z0-9_-]{4,40}$/.test(x))
    .slice(0, max);
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const engines = hostEngines(env.isE2E);
  const idx = loadIndex(core.io.read<unknown>(INDEX_FILE, {}));
  /** 本页选过的文件（用户亲手选的才放行，界面传来的任意路径不认） */
  const picked = new Set<string>();
  let current: { id: string; signal: JobSignal } | null = null;
  /** 正在跑的时候被删掉的：停下后再从索引里拿掉 */
  const removeAfterRun = new Set<string>();
  let pumping = false;

  // ── 存储 ──
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  const persist = (): void => {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    idx.items = capItems(idx.items);
    core.io.write(INDEX_FILE, idx);
  };
  const persistSoon = (): void => {
    if (!saveTimer) saveTimer = setTimeout(() => { saveTimer = null; persist(); }, 3000);
  };
  if (requeueInterrupted(idx.items, core.now(), i18nT('应用重启后等待继续'))) persist();

  const find = (id: unknown): TranscriptItem | undefined => idx.items.find((x) => x.id === String(id || ''));
  const must = (id: unknown): TranscriptItem => {
    const it = find(id);
    if (!it) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条文案记录（可能已删除）'));
    return it;
  };

  const lastEmit = new Map<string, number>();
  const emitProgress = (it: TranscriptItem, force = false): void => {
    const now = Date.now();
    if (!force && now - (lastEmit.get(it.id) || 0) < 600) return;
    lastEmit.set(it.id, now);
    const ev: TranscriptProgressEvent = {
      id: it.id,
      status: it.status,
      ...(it.stage ? { stage: it.stage } : {}),
      ...(it.progress !== undefined ? { progress: it.progress } : {}),
      ...(it.error ? { error: it.error } : {}),
    };
    env.emit('tr.progress', ev);
  };

  // ── 文件放行 ──
  const downloadRoot = () => resolve(core.downloadDir());
  const under = (p: string, root: string) => p === root || p.startsWith(root + sep);
  const downloadRecords = (): Array<{ id: string; platform?: CreatorPlatformId; title: string; path: string; at: number }> => {
    const a = core.io.read<any>('creator-hub/activity.json', {});
    return (Array.isArray(a?.downloads) ? a.downloads : [])
      .filter((d: any) => d && d.state === 'done' && typeof d.path === 'string' && d.path && isAbsolute(d.path))
      .map((d: any) => ({
        id: String(d.id || ''),
        ...(isCreatorPlatformId(d.platform) ? { platform: d.platform } : {}),
        title: tidyText(String(d.title || '')).slice(0, 200),
        path: resolve(d.path),
        at: Number(d.at) || 0,
      }));
  };
  const allowedPath = (p: string): boolean =>
    picked.has(p) || under(p, downloadRoot()) || under(p, resolve(env.dataPath('creator-hub'))) || downloadRecords().some((d) => d.path === p);

  /** 校验一个本机媒体路径；trusted = 来自主进程自己的数据（汇总库 / 下载记录 / 刚选的文件） */
  const checkMedia = (raw: unknown, trusted: boolean): { path: string; kind: Exclude<TranscriptKind, 'text'>; size: number } => {
    const s = typeof raw === 'string' ? raw : '';
    if (!s || s.length > 2000 || !isAbsolute(s)) throw new CreatorHubError('BAD_PATH', i18nT('文件路径不对'));
    const p = resolve(s);
    const kind = kindOfPath(p);
    if (!kind) throw new CreatorHubError('BAD_TYPE', i18nT('不支持这种文件：{p0}（支持 MP4 / MOV / MP3 / M4A / WAV / JPG / PNG 等）', { p0: basename(p) }));
    if (!trusted && !allowedPath(p)) throw new CreatorHubError('NOT_ALLOWED', i18nT('这个文件不是在本页选的，也不在工作台的下载目录里：请点「选择本地文件」重新选一次'));
    let size = 0;
    try {
      const st = statSync(p);
      if (!st.isFile()) throw new Error('not file');
      size = st.size;
    } catch {
      throw new CreatorHubError('NO_FILE', i18nT('文件不存在：{p0}', { p0: p }));
    }
    if (size <= 0) throw new CreatorHubError('NO_FILE', i18nT('文件是空的：{p0}', { p0: basename(p) }));
    if (size > MAX_MEDIA_BYTES) throw new CreatorHubError('TOO_BIG', i18nT('文件太大（超过 4GB）：{p0}', { p0: basename(p) }));
    return { path: p, kind, size };
  };

  const libraryItems = async (): Promise<LibraryItem[]> => {
    const fn = env.use<() => LibraryItem[] | Promise<LibraryItem[]>>('library.items');
    if (!fn) return [];
    try {
      const r = await fn();
      return Array.isArray(r) ? r.filter((x) => x && typeof x === 'object') : [];
    } catch {
      return [];
    }
  };
  /** 汇总库里这个文件属于谁：own = 本账号 / 下载 / 上传；other = 采集 / 监控（别人的作品）；null = 不在库里 */
  const libraryOwner = async (p: string): Promise<'own' | 'other' | null> => {
    let other = false;
    for (const li of await libraryItems()) {
      const files = [li.localPath, ...(li.images || [])].filter((x): x is string => typeof x === 'string' && isAbsolute(x)).map((x) => resolve(x));
      if (!files.includes(p)) continue;
      if (li.source === 'collect' || li.source === 'monitor') other = true;
      else return 'own';
    }
    return other ? 'other' : null;
  };

  const libraryGet = async (id: string): Promise<LibraryItem | undefined> => {
    const fn = env.use<(id: string) => LibraryItem | undefined | Promise<LibraryItem | undefined>>('library.get');
    if (!fn) return undefined;
    try { return (await fn(id)) || undefined; } catch { return undefined; }
  };

  const oursSet = (): Set<string> => new Set(idx.items.flatMap((x) => x.sidecars || []).map((p) => resolve(p)));

  // ── 素材 → 记录 ──
  type Draft = Omit<TranscriptItem, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'mode'>;
  const resolveSource = async (src: SourceInput): Promise<Draft> => {
    const title = tidyText(String(src.title || '')).slice(0, 200);
    if (typeof src.itemId === 'string' && src.itemId) {
      const li = await libraryGet(src.itemId.slice(0, 200));
      if (!li) throw new CreatorHubError('NOT_FOUND', i18nT('汇总库里找不到这条素材（可能已删除，或汇总库还没就绪）'));
      if (li.source === 'collect' || li.source === 'monitor') {
        throw new CreatorHubError('NOT_OWN', i18nT('只能提取你本人作品或本机文件的文案；这条来自关键词采集 / 主页监控（别人的作品）'));
      }
      const base: Draft = {
        title: tidyText(li.title || '').slice(0, 200) || title,
        itemId: li.id,
        kind: 'video',
        source: 'library',
        ...(li.platform ? { platform: li.platform } : {}),
        ...(li.metric ? { metric: String(li.metric).slice(0, 80) } : {}),
      };
      if (li.kind === 'text') {
        if (!li.title?.trim()) throw new CreatorHubError('NO_TEXT', i18nT('这条素材没有文字'));
        return { ...base, kind: 'text', textInput: li.title.slice(0, 20_000) };
      }
      if (li.kind === 'images') {
        const imgs = (li.images?.length ? li.images : [li.localPath || '']).filter((p) => {
          try { return checkMedia(p, true).kind === 'image'; } catch { return false; }
        }).map((p) => resolve(p));
        if (!imgs.length) throw new CreatorHubError('NOT_LOCAL', i18nT('这条图集还没保存到本机：先在汇总库或下载记录里保存'));
        return { ...base, kind: 'image', mediaPath: imgs[0], images: imgs.slice(0, 60) };
      }
      if (!li.localPath) throw new CreatorHubError('NOT_LOCAL', i18nT('这条作品还没保存到本机：先在汇总库或下载记录里保存'));
      const m = checkMedia(li.localPath, true);
      return { ...base, kind: m.kind, mediaPath: m.path, ...(m.kind === 'image' ? { images: [m.path] } : {}) };
    }
    if (typeof src.downloadId === 'string' && src.downloadId) {
      const d = downloadRecords().find((x) => x.id === src.downloadId);
      if (!d) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条下载记录'));
      const m = checkMedia(d.path, true);
      return { title: d.title || basename(d.path), kind: m.kind, mediaPath: m.path, source: 'download', ...(m.kind === 'image' ? { images: [m.path] } : {}), ...(d.platform ? { platform: d.platform } : {}) };
    }
    if (typeof src.workId === 'string' && src.workId) {
      if (!isCreatorPlatformId(src.platform)) throw new CreatorHubError('BAD_PLATFORM', i18nT('平台不对'));
      const works = core.io.read<any>('creator-hub/works.json', {});
      const list = works?.byPlatform?.[src.platform]?.items;
      const w = (Array.isArray(list) ? list : []).find((x: any) => x && x.id === src.workId);
      if (!w || typeof w.title !== 'string' || !w.title.trim()) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条本账号作品（先在「本账号作品」里读一次）'));
      return { title: tidyText(w.title).slice(0, 200), kind: 'text', source: 'work', textInput: String(w.title).slice(0, 20_000), workId: String(w.id).slice(0, 80), platform: src.platform };
    }
    if (typeof src.text === 'string' && src.text.trim()) {
      const text = src.text.replace(/\r\n?/g, '\n').trim().slice(0, 20_000);
      return { title: title || tidyText(text).slice(0, 30), kind: 'text', source: 'paste', textInput: text, ...(isCreatorPlatformId(src.platform) ? { platform: src.platform } : {}) };
    }
    if (typeof src.mediaPath === 'string' && src.mediaPath) {
      // 汇总库多选带过来的文件：库里登记为你本人的（本账号 / 下载 / 上传）才放行；采集 / 监控来的不收
      const asked = isAbsolute(src.mediaPath) ? resolve(src.mediaPath) : '';
      const owner = asked && !allowedPath(asked) ? await libraryOwner(asked) : null;
      if (owner === 'other') throw new CreatorHubError('NOT_OWN', i18nT('只能提取你本人作品或本机文件的文案；这条来自关键词采集 / 主页监控（别人的作品）'));
      const m = checkMedia(src.mediaPath, owner === 'own');
      const fromDl = downloadRecords().find((d) => d.path === m.path);
      return {
        title: title || fromDl?.title || basename(m.path, extname(m.path)),
        kind: m.kind,
        mediaPath: m.path,
        ...(m.kind === 'image' ? { images: [m.path] } : {}),
        source: fromDl || under(m.path, downloadRoot()) ? 'download' : 'local',
        ...(fromDl?.platform ? { platform: fromDl.platform } : isCreatorPlatformId(src.platform) ? { platform: src.platform } : {}),
      };
    }
    throw new CreatorHubError('BAD_SOURCE', i18nT('没有可提取的素材'));
  };

  const sameSource = (a: TranscriptItem, d: Draft): boolean =>
    (!!d.itemId && a.itemId === d.itemId)
    || (!!d.workId && a.workId === d.workId && a.platform === d.platform)
    || (!d.itemId && !d.workId && !!d.mediaPath && a.mediaPath === d.mediaPath && a.kind === d.kind);

  // ── 整理（精校 / 模板） ──
  const ctxFor = (it: TranscriptItem, extra?: string): AnalyzeCtx => {
    const commentsFile = it.platform ? core.io.read<any>('creator-hub/comments.json', {}) : null;
    return {
      title: it.title,
      ...(it.platform ? { platformName: platformLabel(it.platform) } : {}),
      kind: it.kind,
      segments: it.raw?.segments || [],
      timed: !!it.raw?.timed,
      ...(it.polished ? { polished: it.polished } : {}),
      ...(it.metric ? { metric: it.metric } : {}),
      comments: commentsFile ? matchComments(Array.isArray(commentsFile?.items) ? commentsFile.items : [], it.title, it.platform) : [],
      outLang: langName(getLocale()),
      ...(extra ? { extra } : {}),
    };
  };

  const polishText = async (it: TranscriptItem, signal?: JobSignal, extra?: string): Promise<{ text: string; notes: string[] }> => {
    const chunks = polishChunks(it.raw?.segments || []);
    if (!chunks.length) throw new CreatorHubError('NO_TEXT', i18nT('还没有逐字稿，先提取'));
    const out: string[] = [];
    let rejected = 0;
    let loose = 0;
    for (const c of chunks) {
      signal?.throwIfCancelled();
      const txt = cleanPolished(await core.llmText('transcript.polish', polishPrompt(c, extra), 180_000));
      const f = fidelity(c, txt);
      if (!txt || f < 0.35) { out.push(c); rejected += 1; continue; }
      out.push(txt);
      if (f < 0.6) loose += 1;
    }
    const notes: string[] = [];
    if (rejected) notes.push(i18nT('{n} 段精校稿和原话差别太大，已保留原话', { n: rejected }));
    if (loose) notes.push(i18nT('{n} 段精校改动较多，请对照逐字稿核对', { n: loose }));
    return { text: out.join('\n\n').slice(0, MAX_POLISHED), notes };
  };

  const rewriteTargets = (it: TranscriptItem, raw: unknown): CreatorPlatformId[] => {
    const want = (Array.isArray(raw) ? raw : []).filter((p): p is CreatorPlatformId => isCreatorPlatformId(p) && REWRITE_PLATFORMS.includes(p));
    if (want.length) return [...new Set(want)].slice(0, 6);
    const logged = core.platforms().map((p) => p.id).filter((p) => p !== it.platform && core.account(p)?.status === 'logged_in');
    const fallback = (['douyin', 'xiaohongshu', 'tiktok'] as CreatorPlatformId[]).filter((p) => p !== it.platform);
    return (logged.length ? logged : fallback).slice(0, 4);
  };

  const runAnalysis = async (it: TranscriptItem, template: string, opts: { extra?: string; platforms?: unknown }): Promise<Analysis> => {
    if (!it.raw?.segments.length) throw new CreatorHubError('NO_TEXT', i18nT('还没有逐字稿，先提取'));
    const extra = opts.extra ? tidyText(opts.extra).slice(0, 1000) : undefined;
    const ctx = ctxFor(it, extra);
    const sourceText = `${it.title}\n${segmentsText(ctx.segments)}\n${it.polished || ''}`;
    let name = templateName(template);
    let text = '';
    let data: unknown;
    let warnings: string[] = [];
    if (template === 'viral') {
      const r = verifyViral(await core.llmJson('transcript.viral', viralPrompt(ctx)), ctx);
      data = r.data; warnings = r.warnings; text = renderViralMd(r.data, ctx.timed);
    } else if (template === 'shots') {
      const r = verifyShots(await core.llmJson('transcript.shots', shotsPrompt(ctx)), ctx.segments);
      data = r.data; warnings = r.warnings; text = renderShotsMd(r.data.shots, ctx.timed);
    } else if (template === 'rewrite') {
      const targets = rewriteTargets(it, opts.platforms);
      if (!targets.length) throw new CreatorHubError('NO_TARGET', i18nT('选几个要改写的平台'));
      const r = verifyRewrite(await core.llmJson('transcript.rewrite', rewritePrompt(ctx, targets)), targets, sourceText, platformLabel);
      if (!r.data.versions.length) throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有给出可用的改写稿，请重试'));
      data = r.data; warnings = r.warnings; text = renderRewriteMd(r.data.versions, platformLabel);
    } else if (template.startsWith('preset:')) {
      const preset = idx.presets.find((p) => `preset:${p.id}` === template);
      if (!preset) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这个自定义预设（可能已删除）'));
      name = preset.name;
      const raw = await core.llmText('transcript.custom', customPrompt(ctx, preset.name, preset.instruction), 180_000);
      const r = verifyFreeText(raw.replace(/^```[a-z]*\s*|```\s*$/gi, ''), new QuoteChecker(ctx.segments, it.polished), sourceText);
      if (!r.text) throw new CreatorHubError('LLM_FORMAT', i18nT('模型没有返回内容，请重试'));
      text = r.text; warnings = r.warnings;
    } else {
      throw new CreatorHubError('BAD_TEMPLATE', i18nT('没有这个模板'));
    }
    const a: Analysis = {
      id: `an-${stableId(it.id, template, String(core.now()), String(Math.random()))}`,
      template,
      name,
      text,
      ...(data !== undefined ? { data } : {}),
      at: core.now(),
      ...(extra ? { extra } : {}),
      ...(warnings.length ? { warnings } : {}),
    };
    it.analyses = [a, ...(it.analyses || [])].slice(0, MAX_ANALYSES);
    it.updatedAt = core.now();
    return a;
  };

  /**
   * 旁路文件（L13）：媒体同目录写 .transcript.md / .srt。
   * 下载目录里的作品看「旁路文件」开关；其它本机文件要另开「本地文件也写」；写过的以后跟着更新；manual = 你点了「写旁路文件」。
   */
  const writeSidecars = (it: TranscriptItem, manual: boolean): string[] => {
    const p = it.mediaPath;
    if (!p || it.kind === 'text' || it.status !== 'done') {
      if (manual) throw new CreatorHubError('NO_MEDIA', i18nT('这条没有本机媒体文件，写不了旁路文件'));
      return [];
    }
    const inDownloads = under(resolve(p), downloadRoot());
    const allowed = manual || (inDownloads ? idx.settings.sidecar : idx.settings.sidecarLocal) || (it.sidecars?.length || 0) > 0;
    if (!allowed || !existsSync(dirname(p))) return [];
    const t = sidecarTargets(p, existsSync, oursSet(), it.id.slice(-6));
    const files: string[] = [];
    if (t.md) { writeFileSync(t.md, toMarkdown(it), 'utf8'); files.push(t.md); }
    if (t.srt && canSrt(it)) { writeFileSync(t.srt, toSrtFile(it), 'utf8'); files.push(t.srt); }
    it.sidecars = [...new Set([...(it.sidecars || []), ...files])].slice(-10);
    return files;
  };

  // ── 跑任务（一次一条） ──
  const runJob = async (it: TranscriptItem): Promise<void> => {
    const signal = new JobSignal();
    current = { id: it.id, signal };
    Object.assign(it, { status: 'running', stage: i18nT('准备中'), progress: 0, updatedAt: core.now() });
    delete it.error;
    delete it.cancelled;
    persist();
    emitProgress(it, true);
    const report = (stage: string, progress?: number) => {
      it.stage = stage;
      if (progress !== undefined) it.progress = Math.max(0, Math.min(1, progress));
      it.updatedAt = core.now();
      emitProgress(it);
      persistSoon();
    };
    const notes: string[] = [];
    try {
      if (it.mediaPath && it.kind !== 'text') {
        if (!existsSync(it.mediaPath)) throw new CreatorHubError('NO_FILE', i18nT('文件不存在：{p0}', { p0: it.mediaPath }));
        report(i18nT('计算文件指纹'), 0.01);
        it.sha256 = await sha256File(it.mediaPath, signal);
      }
      // 同类素材才复用（图集只看第一张的指纹，张数不同不算同一份）
      const sameShape = idx.items.filter((x) => x.kind === it.kind && (x.images?.length || 0) === (it.images?.length || 0));
      const reuse = !it.force && it.sha256 ? findReusable(sameShape, it.sha256, it) : undefined;
      let result: ExtractResult;
      if (reuse?.raw && reuse.method) {
        // L10：同一媒体（SHA-256 相同）直接复用，不再跑语音 / 识别
        report(i18nT('同一文件之前提取过，直接复用结果'), 0.6);
        result = { method: reuse.method, raw: { ...clone(reuse.raw), reusedFrom: reuse.id }, notes: [] };
        if (!it.polished && reuse.polished) { it.polished = reuse.polished; it.polishedBy = reuse.polishedBy; }
      } else {
        result = await extractItem(it, idx.settings, { engines, signal, report, ours: oursSet() });
      }
      signal.throwIfCancelled();
      it.method = result.method;
      it.raw = result.raw;
      notes.push(...result.notes);
      if (!it.polished) {
        if (it.kind === 'text' || (!idx.settings.autoPolish && it.template !== 'polish')) {
          it.polishedBy = 'raw';
        } else {
          report(i18nT('整理精校文案'), 0.95);
          try {
            const r = await polishText(it, signal);
            it.polished = r.text;
            it.polishedBy = 'ai';
            notes.push(...r.notes);
          } catch (e) {
            if (e instanceof JobCancelled) throw e;
            it.polishedBy = 'raw';
            notes.push(i18nT('精校没完成（{p0}），可以稍后点「重新精校」', { p0: errMsg(e) }));
          }
        }
      }
      if (it.template && it.template !== 'polish') {
        signal.throwIfCancelled();
        report(i18nT('套用模板：{p0}', { p0: templateName(it.template) }), 0.97);
        try { await runAnalysis(it, it.template, {}); } catch (e) { notes.push(i18nT('模板分析没完成：{p0}', { p0: errMsg(e) })); }
      }
      Object.assign(it, { status: 'done', progress: 1, updatedAt: core.now() });
      delete it.stage;
      try { writeSidecars(it, false); } catch (e) { notes.push(i18nT('旁路文件没写成：{p0}', { p0: errMsg(e) })); }
      it.notes = [...new Set(notes)].slice(0, 10);
      core.audit('transcript.done', `${it.title} · ${it.method}${it.raw?.reusedFrom ? ' (reused)' : ''}`, it.platform);
    } catch (e) {
      const cancelled = signal.cancelled || e instanceof JobCancelled;
      Object.assign(it, { status: 'failed', updatedAt: core.now(), error: cancelled ? i18nT('已取消') : errMsg(e) || i18nT('提取失败') });
      if (cancelled) it.cancelled = true;
      delete it.stage;
      delete it.progress;
      it.notes = [...new Set(notes)].slice(0, 10);
    } finally {
      current = null;
      delete it.force;
      if (removeAfterRun.delete(it.id)) idx.items = idx.items.filter((x) => x.id !== it.id);
      persist();
      emitProgress(it, true);
    }
  };

  const pump = async (): Promise<void> => {
    if (pumping) return;
    pumping = true;
    try {
      for (;;) {
        const next = idx.items.filter((x) => x.status === 'queued').sort((a, b) => a.createdAt - b.createdAt)[0];
        if (!next) break;
        await runJob(next);
      }
    } finally {
      pumping = false;
    }
  };
  const kick = (): void => { void pump().catch(() => { /* 单条失败已记在条目上 */ }); };

  const active = (): TranscriptItem[] => idx.items.filter((x) => x.status === 'queued' || x.status === 'running');

  // ── 给其它功能区 / 概览 ──
  env.bootPart('transcripts', () => ({ done: idx.items.filter((x) => x.status === 'done').length, running: active().length }));
  env.provide('transcripts.hasFor', (itemIds: unknown): string[] => {
    const want = new Set((Array.isArray(itemIds) ? itemIds : []).map((x) => String(x)));
    const out = new Set<string>();
    for (const it of idx.items) if (it.status === 'done' && it.itemId && want.has(it.itemId)) out.add(it.itemId);
    return [...out];
  });
  env.provide('transcripts.get', (id: unknown): TranscriptItem | undefined => {
    const key = String(id || '');
    const it = idx.items.find((x) => x.id === key)
      || idx.items.filter((x) => x.itemId === key && x.status === 'done').sort((a, b) => b.updatedAt - a.updatedAt)[0];
    return it ? clone(it) : undefined;
  });

  // ── action ──
  h('tr.list', () => ({
    items: idx.items.map(summarize).sort((a, b) => b.createdAt - a.createdAt),
    settings: idx.settings,
    presets: idx.presets,
    current: current?.id || null,
  }));
  h('tr.get', (p) => clone(must(p.id)));
  h('tr.status', (p): TranscriptSummary[] => {
    const want = ids(p.ids);
    return (want.length ? idx.items.filter((x) => want.includes(x.id)) : active()).map(summarize);
  });
  h('tr.setup', () => engines.status(idx.settings.model));
  h('tr.test', () => runSetupTest(engines, idx.settings));

  h('tr.pick', async () => {
    const paths = await env.pickFiles({
      title: i18nT('选择要提文案的文件'),
      filters: [{ name: i18nT('视频 / 音频 / 图片'), extensions: PICK_EXTENSIONS }],
      multi: true,
    });
    const files: Array<{ path: string; name: string; kind: string; size: number }> = [];
    let skipped = Math.max(0, paths.length - MAX_BATCH);
    for (const raw of paths.slice(0, MAX_BATCH)) {
      try {
        const m = checkMedia(raw, true);
        picked.add(m.path);
        files.push({ path: m.path, name: basename(m.path), kind: m.kind, size: m.size });
      } catch {
        skipped += 1;
      }
    }
    return { files, skipped };
  });

  h('tr.sources', async () => {
    const done = new Set(idx.items.filter((x) => x.status === 'done').flatMap((x) => [x.mediaPath, x.itemId].filter(Boolean) as string[]));
    const downloads = downloadRecords()
      .filter((d) => !!kindOfPath(d.path) && existsSync(d.path))
      .sort((a, b) => b.at - a.at)
      .slice(0, 300)
      .map((d) => ({ ...d, kind: kindOfPath(d.path), done: done.has(d.path) }));
    // 汇总库：只列你本人的（本账号 / 下载 / 上传），且本机有文件或本身是文字的
    const library = (await libraryItems())
      .filter((x) => (x.source === 'own' || x.source === 'download' || x.source === 'upload') && (x.localPath || x.kind === 'text' || x.images?.length))
      .sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0))
      .slice(0, 300)
      .map((x) => ({
        id: x.id, ...(x.platform ? { platform: x.platform } : {}), title: String(x.title || '').slice(0, 200), kind: x.kind,
        ...(x.localPath ? { localPath: x.localPath } : {}), source: x.source, at: Number(x.at) || 0, done: done.has(x.id),
      }));
    return { downloads, library, libraryReady: !!env.use('library.items') };
  });

  h('tr.enqueue', async (p) => {
    const sources = (Array.isArray(p.sources) ? p.sources : []).slice(0, MAX_BATCH) as SourceInput[];
    if (!sources.length) throw new CreatorHubError('BAD_SOURCE', i18nT('先选要提文案的素材'));
    if (active().length + sources.length > MAX_QUEUED) throw new CreatorHubError('QUEUE_FULL', i18nT('排队的太多了（最多 {n} 条），等前面的跑完再加', { n: MAX_QUEUED }));
    const mode: ExtractMode = MODES.includes(p.mode) ? p.mode : idx.settings.mode;
    const templates = [...BUILTIN_TEMPLATES, ...idx.presets.map((x) => `preset:${x.id}`)] as string[];
    const template = typeof p.template === 'string' && templates.includes(p.template) ? p.template : undefined;
    const force = p.force === true;
    const out: string[] = [];
    const existing: string[] = [];
    const errors: Array<{ index: number; label: string; error: string }> = [];
    for (let index = 0; index < sources.length; index += 1) {
      const src = sources[index];
      if (!src || typeof src !== 'object') continue;
      let draft: Draft;
      try {
        draft = await resolveSource(src);
      } catch (e) {
        const label = tidyText(String(src.title || (typeof src.mediaPath === 'string' ? basename(src.mediaPath) : '') || src.itemId || src.workId || '')).slice(0, 80);
        errors.push({ index, label, error: errMsg(e) });
        continue;
      }
      const now = core.now();
      const same = idx.items.find((x) => sameSource(x, draft));
      // 正在排队 / 在跑的同一素材：不重复加
      if (same && (same.status === 'queued' || same.status === 'running')) { existing.push(same.id); continue; }
      // 已经提过的：不重复提（要重提勾「强制重新提取」，会另起一条）
      if (same && same.status === 'done' && !force) { existing.push(same.id); continue; }
      // 失败过的：原条目重新排队
      if (same && same.status === 'failed') {
        Object.assign(same, { status: 'queued', mode, updatedAt: now, stage: i18nT('排队中') });
        if (template) same.template = template;
        if (force) same.force = true;
        delete same.error;
        delete same.cancelled;
        out.push(same.id);
        continue;
      }
      const it: TranscriptItem = {
        ...draft,
        id: `tr-${stableId(draft.mediaPath || draft.itemId || draft.workId || draft.title, String(now), String(Math.random()))}`,
        createdAt: now,
        updatedAt: now,
        status: 'queued',
        stage: i18nT('排队中'),
        mode,
        ...(template ? { template } : {}),
        ...(force ? { force: true } : {}),
      };
      idx.items.push(it);
      out.push(it.id);
    }
    persist();
    if (out.length) core.audit('transcript.enqueue', i18nT('提文案 {n} 条', { n: out.length }));
    kick();
    return { ids: out, existing, errors };
  });

  h('tr.resume', () => {
    const q = active().map((x) => x.id);
    if (q.length) kick();
    return { ids: q };
  });

  h('tr.cancel', (p) => {
    let n = 0;
    for (const id of ids(p.ids)) {
      const it = find(id);
      if (!it) continue;
      if (it.status === 'queued') {
        Object.assign(it, { status: 'failed', cancelled: true, error: i18nT('已取消'), updatedAt: core.now() });
        delete it.stage;
        emitProgress(it, true);
        n += 1;
      } else if (it.status === 'running' && current?.id === id) {
        current.signal.cancel();
        n += 1;
      }
    }
    persist();
    return { count: n };
  });

  h('tr.retry', (p) => {
    const out: string[] = [];
    for (const id of ids(p.ids)) {
      const it = find(id);
      if (!it || it.status !== 'failed') continue;
      Object.assign(it, { status: 'queued', stage: i18nT('排队中'), updatedAt: core.now() });
      delete it.error;
      delete it.cancelled;
      if (p.force === true) it.force = true;
      out.push(id);
    }
    persist();
    kick();
    return { ids: out };
  });

  h('tr.remove', (p) => {
    const want = new Set(ids(p.ids));
    let n = 0;
    if (current && want.has(current.id)) {
      // 正在跑的：先停，停下后再从索引里拿掉
      removeAfterRun.add(current.id);
      current.signal.cancel();
      want.delete(current.id);
      n += 1;
    }
    const before = idx.items.length;
    idx.items = idx.items.filter((x) => !want.has(x.id));
    n += before - idx.items.length;
    persist();
    if (n) core.audit('transcript.remove', i18nT('删除文案记录 {n} 条', { n }));
    return { count: n };
  });

  h('tr.save', (p) => {
    const it = must(p.id);
    if (it.status !== 'done') throw new CreatorHubError('NOT_DONE', i18nT('提取完成后才能编辑'));
    if (typeof p.title === 'string' && tidyText(p.title)) it.title = tidyText(p.title).slice(0, 200);
    if (typeof p.polished === 'string') {
      it.polished = p.polished.replace(/\r\n?/g, '\n').slice(0, MAX_POLISHED);
      it.polishedBy = 'user';
    }
    if (Array.isArray(p.segments) && it.raw) {
      const segs = sanitizeSegments(p.segments);
      if (segs.length) it.raw.segments = it.raw.timed ? segs : segs.map((s) => ({ ...s, start: 0, end: 0 }));
    }
    it.updatedAt = core.now();
    let sidecars: string[] = [];
    try { sidecars = writeSidecars(it, false); } catch { sidecars = []; }
    persist();
    return { item: clone(it), sidecars };
  });

  h('tr.polish', async (p) => {
    const it = must(p.id);
    if (it.status !== 'done') throw new CreatorHubError('NOT_DONE', i18nT('提取完成后才能精校'));
    const r = await polishText(it, undefined, typeof p.extra === 'string' ? tidyText(p.extra).slice(0, 1000) : undefined);
    const fresh = find(it.id);
    if (!fresh) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条文案记录（可能已删除）'));
    fresh.polished = r.text;
    fresh.polishedBy = 'ai';
    fresh.notes = r.notes.slice(0, 10);
    fresh.updatedAt = core.now();
    try { writeSidecars(fresh, false); } catch { /* 旁路文件写不了不影响精校 */ }
    persist();
    return { item: clone(fresh), notes: r.notes };
  });

  h('tr.analyze', async (p) => {
    const it = must(p.id);
    if (it.status !== 'done') throw new CreatorHubError('NOT_DONE', i18nT('提取完成后才能套用模板'));
    const a = await runAnalysis(it, String(p.template || ''), { extra: typeof p.extra === 'string' ? p.extra : undefined, platforms: p.platforms });
    try { writeSidecars(it, false); } catch { /* 同上 */ }
    persist();
    core.audit('transcript.analyze', `${it.title} · ${a.name}`, it.platform);
    return { analysis: a, item: clone(it) };
  });

  h('tr.analysis.remove', (p) => {
    const it = must(p.id);
    const before = it.analyses?.length || 0;
    it.analyses = (it.analyses || []).filter((a) => a.id !== String(p.analysisId || ''));
    if (it.analyses.length !== before) { it.updatedAt = core.now(); persist(); }
    return { item: clone(it) };
  });

  h('tr.export', async (p) => {
    const it = must(p.id);
    if (it.status !== 'done') throw new CreatorHubError('NOT_DONE', i18nT('提取完成后才能导出'));
    const format: ExportFormat = (EXPORT_FORMATS as readonly string[]).includes(p.format) ? p.format : 'txt';
    if (format === 'srt' && !canSrt(it)) throw new CreatorHubError('NO_TIMING', i18nT('这条没有时间轴（图片 / 文字素材），不能导出 SRT'));
    const label = format === 'txt' ? i18nT('文本') : format === 'srt' ? i18nT('字幕') : format === 'md' ? 'Markdown' : 'JSON';
    const file = await env.savePath(i18nT('导出文案'), `${safeName(it.title)}.${format}`, format, label);
    if (!file) return { file: '' };
    writeFileSync(file, exportContent(it, format), 'utf8');
    core.audit('transcript.export', `${format} → ${file}`, it.platform);
    return { file };
  });

  h('tr.exportXlsx', async (p) => {
    const want = ids(p.ids, 500);
    const list = idx.items.filter((x) => x.status === 'done' && (!want.length || want.includes(x.id))).sort((a, b) => b.updatedAt - a.updatedAt);
    if (!list.length) throw new CreatorHubError('EMPTY', i18nT('没有提取完成的文案可以导出'));
    const file = await env.savePath(i18nT('导出文案总表'), `${i18nT('文案总表')}-${localDate(core.now())}.xlsx`, 'xlsx', 'Excel');
    if (!file) return { file: '', rows: 0 };
    const rows = xlsxRows(list);
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [30, 10, 40, 12, 10, 8, 60, 60, 60, 18].map((wch) => ({ wch }));
    XLSX.utils.book_append_sheet(wb, ws, safeName(i18nT('文案总表'), 'Transcripts').replace(/[[\]*?:/\\]/g, ' ').slice(0, 31));
    XLSX.writeFile(wb, file);
    core.audit('transcript.export', `xlsx ${list.length} → ${file}`);
    return { file, rows: list.length };
  });

  h('tr.sidecar', (p) => {
    const it = must(p.id);
    const files = writeSidecars(it, true);
    persist();
    if (files.length) core.audit('transcript.sidecar', files.join(' · '), it.platform);
    return { files };
  });

  h('tr.settings.save', (p) => {
    idx.settings = sanitizeSettings(p, idx.settings);
    persist();
    return idx.settings;
  });

  h('tr.preset.save', (p) => {
    const name = tidyText(String(p.name || '')).slice(0, 40);
    const instruction = String(p.instruction || '').replace(/\r\n?/g, '\n').trim().slice(0, 2000);
    if (!name || !instruction) throw new CreatorHubError('BAD_PRESET', i18nT('预设要有名称和要求'));
    const id = typeof p.id === 'string' && idx.presets.some((x) => x.id === p.id) ? p.id : '';
    if (id) {
      idx.presets = idx.presets.map((x) => (x.id === id ? { ...x, name, instruction } : x));
    } else {
      if (idx.presets.length >= MAX_PRESETS) throw new CreatorHubError('TOO_MANY', i18nT('自定义预设最多 {n} 个', { n: MAX_PRESETS }));
      idx.presets.push({ id: `ps-${stableId(name, String(core.now()), String(Math.random()))}`, name, instruction, createdAt: core.now() });
    }
    persist();
    return { presets: idx.presets };
  });

  h('tr.preset.remove', (p) => {
    idx.presets = idx.presets.filter((x) => x.id !== String(p.id || ''));
    persist();
    return { presets: idx.presets };
  });
}
