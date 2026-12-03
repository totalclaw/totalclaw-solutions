/**
 * 文案提取 · 本机索引 creator-hub/transcripts.json（只有本功能区写它）。
 *
 * 读进来先「宽松修复」：字段类型不对的丢掉，坏条目跳过，设置缺的补默认值 —— 文件被手改坏了也能打开。
 * 进度这类高频变化只在内存里，阶段变化才落盘（节流）。
 */
import { isCreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type {
  Analysis, ExtractMode, Segment, TranscriptIndex, TranscriptItem, TranscriptKind, TranscriptMethod, TranscriptPreset,
  TranscriptSettings, TranscriptSource, TranscriptStatus, TranscriptSummary,
} from './types';

export const INDEX_FILE = 'creator-hub/transcripts.json';
export const MAX_ITEMS = 500;
export const MAX_SEGMENTS = 3000;
export const MAX_ANALYSES = 12;
export const MAX_PRESETS = 20;
export const MAX_POLISHED = 60_000;

const STATUSES: readonly TranscriptStatus[] = ['queued', 'running', 'done', 'failed'];
const METHODS: readonly TranscriptMethod[] = ['subtitle', 'asr', 'ocr', 'text'];
const KINDS: readonly TranscriptKind[] = ['video', 'audio', 'image', 'text'];
const SOURCES: readonly TranscriptSource[] = ['local', 'library', 'download', 'work', 'paste'];
export const MODES: readonly ExtractMode[] = ['auto', 'subtitle', 'asr', 'ocr'];
export const MODEL_CHOICES = ['auto', 'large-v3', 'medium', 'small', 'base', 'tiny'] as const;
/** 语种（Whisper 语言代码）；'' = 自动识别 */
export const LANG_CHOICES = ['', 'zh', 'en', 'ja', 'ko', 'ar', 'vi', 'ms', 'es', 'fr', 'de', 'ru', 'pt', 'id', 'th'] as const;

export const DEFAULT_SETTINGS: TranscriptSettings = {
  mode: 'auto',
  model: 'auto',
  language: '',
  autoPolish: true,
  sidecar: true,
  sidecarLocal: false,
};

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function oneOf<T extends string>(v: unknown, list: readonly T[], fallback: T): T {
  return list.includes(v as T) ? (v as T) : fallback;
}

export function sanitizeSegments(v: unknown): Segment[] {
  if (!Array.isArray(v)) return [];
  const out: Segment[] = [];
  for (const s of v.slice(0, MAX_SEGMENTS)) {
    if (!s || typeof s !== 'object') continue;
    const text = str((s as any).text, 2000).trim();
    if (!text) continue;
    const start = Math.max(0, num((s as any).start));
    out.push({ start, end: Math.max(start, num((s as any).end)), text });
  }
  return out;
}

function sanitizeAnalysis(v: unknown): Analysis | null {
  if (!v || typeof v !== 'object') return null;
  const a = v as Record<string, unknown>;
  const text = str(a.text, 40_000);
  const template = str(a.template, 60);
  if (!template || !text) return null;
  return {
    id: str(a.id, 40) || `${template}-${num(a.at)}`,
    template,
    name: str(a.name, 80) || template,
    text,
    ...(a.data !== undefined ? { data: a.data } : {}),
    at: num(a.at),
    ...(typeof a.extra === 'string' && a.extra ? { extra: a.extra.slice(0, 1000) } : {}),
    ...(Array.isArray(a.warnings) ? { warnings: a.warnings.filter((w) => typeof w === 'string').slice(0, 10) as string[] } : {}),
  };
}

export function sanitizeItem(v: unknown): TranscriptItem | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as Record<string, unknown>;
  const id = str(r.id, 40);
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return null;
  const raw = r.raw && typeof r.raw === 'object' ? r.raw as Record<string, unknown> : null;
  const item: TranscriptItem = {
    id,
    title: str(r.title, 300),
    createdAt: num(r.createdAt),
    updatedAt: num(r.updatedAt),
    status: oneOf(r.status, STATUSES, 'failed'),
    kind: oneOf(r.kind, KINDS, 'video'),
    source: oneOf(r.source, SOURCES, 'local'),
    mode: oneOf(r.mode, MODES, 'auto'),
  };
  if (typeof r.itemId === 'string' && r.itemId) item.itemId = r.itemId.slice(0, 200);
  if (typeof r.mediaPath === 'string' && r.mediaPath) item.mediaPath = r.mediaPath.slice(0, 2000);
  if (Array.isArray(r.images)) item.images = r.images.filter((x) => typeof x === 'string').slice(0, 60) as string[];
  if (isCreatorPlatformId(r.platform)) item.platform = r.platform;
  if (typeof r.sha256 === 'string' && /^[a-f0-9]{64}$/.test(r.sha256)) item.sha256 = r.sha256;
  if (typeof r.stage === 'string') item.stage = r.stage.slice(0, 200);
  if (typeof r.error === 'string') item.error = r.error.slice(0, 500);
  if (METHODS.includes(r.method as TranscriptMethod)) item.method = r.method as TranscriptMethod;
  if (typeof r.template === 'string' && r.template) item.template = r.template.slice(0, 60);
  if (typeof r.textInput === 'string') item.textInput = r.textInput.slice(0, 20_000);
  if (typeof r.workId === 'string') item.workId = r.workId.slice(0, 80);
  if (typeof r.metric === 'string') item.metric = r.metric.slice(0, 80);
  if (raw) {
    item.raw = {
      segments: sanitizeSegments(raw.segments),
      timed: raw.timed === true || (raw.timed === undefined && sanitizeSegments(raw.segments).some((s) => s.end > 0)),
      ...(typeof raw.language === 'string' ? { language: raw.language.slice(0, 20) } : {}),
      ...(typeof raw.model === 'string' ? { model: raw.model.slice(0, 40) } : {}),
      ...(typeof raw.downgradedFrom === 'string' ? { downgradedFrom: raw.downgradedFrom.slice(0, 40) } : {}),
      ...(num(raw.durationSec) > 0 ? { durationSec: num(raw.durationSec) } : {}),
      ...(typeof raw.subtitleSource === 'string' ? { subtitleSource: raw.subtitleSource.slice(0, 2000) } : {}),
      ...(typeof raw.reusedFrom === 'string' ? { reusedFrom: raw.reusedFrom.slice(0, 40) } : {}),
      ...(raw.uncertain === true ? { uncertain: true } : {}),
    };
  }
  if (typeof r.polished === 'string') item.polished = r.polished.slice(0, MAX_POLISHED);
  if (r.polishedBy === 'ai' || r.polishedBy === 'user' || r.polishedBy === 'raw') item.polishedBy = r.polishedBy;
  if (Array.isArray(r.analyses)) item.analyses = r.analyses.map(sanitizeAnalysis).filter((a): a is Analysis => !!a).slice(0, MAX_ANALYSES);
  if (Array.isArray(r.sidecars)) item.sidecars = r.sidecars.filter((x) => typeof x === 'string').slice(0, 10) as string[];
  if (Array.isArray(r.notes)) item.notes = r.notes.filter((x) => typeof x === 'string').slice(0, 10) as string[];
  if (r.cancelled === true) item.cancelled = true;
  return item;
}

export function sanitizeSettings(v: unknown, base: TranscriptSettings = DEFAULT_SETTINGS): TranscriptSettings {
  const r = v && typeof v === 'object' ? v as Record<string, unknown> : {};
  return {
    mode: oneOf(r.mode, MODES, base.mode),
    model: oneOf(r.model, MODEL_CHOICES as readonly string[], base.model),
    language: oneOf(r.language, LANG_CHOICES as readonly string[], base.language),
    autoPolish: typeof r.autoPolish === 'boolean' ? r.autoPolish : base.autoPolish,
    sidecar: typeof r.sidecar === 'boolean' ? r.sidecar : base.sidecar,
    sidecarLocal: typeof r.sidecarLocal === 'boolean' ? r.sidecarLocal : base.sidecarLocal,
  };
}

function sanitizePreset(v: unknown): TranscriptPreset | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as Record<string, unknown>;
  const id = str(r.id, 40);
  const name = str(r.name, 40).trim();
  const instruction = str(r.instruction, 2000).trim();
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id) || !name || !instruction) return null;
  return { id, name, instruction, createdAt: num(r.createdAt) };
}

export function loadIndex(raw: unknown): TranscriptIndex {
  const r = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const items = (Array.isArray(r.items) ? r.items : []).map(sanitizeItem).filter((x): x is TranscriptItem => !!x);
  const seen = new Set<string>();
  return {
    version: 1,
    items: items.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true))).slice(-MAX_ITEMS),
    settings: sanitizeSettings(r.settings),
    presets: (Array.isArray(r.presets) ? r.presets : []).map(sanitizePreset).filter((x): x is TranscriptPreset => !!x).slice(0, MAX_PRESETS),
  };
}

/** 超出上限时先丢最旧的已结束条目（排队 / 进行中的不丢） */
export function capItems(items: TranscriptItem[]): TranscriptItem[] {
  if (items.length <= MAX_ITEMS) return items;
  const drop = new Set(
    items
      .filter((x) => x.status === 'done' || x.status === 'failed')
      .sort((a, b) => a.updatedAt - b.updatedAt)
      .slice(0, items.length - MAX_ITEMS)
      .map((x) => x.id),
  );
  return items.filter((x) => !drop.has(x.id));
}

export function summarize(it: TranscriptItem): TranscriptSummary {
  const segs = it.raw?.segments || [];
  const body = (it.polished || '').trim() || segs.map((s) => s.text).join('');
  return {
    id: it.id,
    title: it.title,
    ...(it.itemId ? { itemId: it.itemId } : {}),
    ...(it.mediaPath ? { mediaPath: it.mediaPath } : {}),
    ...(it.platform ? { platform: it.platform } : {}),
    status: it.status,
    ...(it.stage ? { stage: it.stage } : {}),
    ...(it.progress !== undefined ? { progress: it.progress } : {}),
    ...(it.error ? { error: it.error } : {}),
    ...(it.method ? { method: it.method } : {}),
    kind: it.kind,
    source: it.source,
    createdAt: it.createdAt,
    updatedAt: it.updatedAt,
    chars: body.replace(/\s+/g, '').length,
    segments: segs.length,
    ...(it.raw?.durationSec ? { durationSec: it.raw.durationSec } : {}),
    analyses: it.analyses?.length || 0,
    ...(it.cancelled ? { cancelled: true } : {}),
    ...(it.raw?.reusedFrom ? { reused: true } : {}),
  };
}

/** L10：同一媒体（SHA-256 相同）已经提取成功的那条；强制重提、或换了提取方式的不复用 */
export function findReusable(items: TranscriptItem[], sha: string, self: Pick<TranscriptItem, 'id' | 'mode'>): TranscriptItem | undefined {
  if (!sha) return undefined;
  return items
    .filter((x) => x.id !== self.id && x.sha256 === sha && x.status === 'done' && (x.raw?.segments.length || 0) > 0)
    .filter((x) => self.mode === 'auto' || x.method === self.mode)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

/** 重启后：上次没跑完的回到排队（等页面或后台计划接着跑） */
export function requeueInterrupted(items: TranscriptItem[], now: number, stage: string): number {
  let n = 0;
  for (const it of items) {
    if (it.status !== 'running') continue;
    it.status = 'queued';
    it.stage = stage;
    it.progress = undefined;
    it.updatedAt = now;
    n += 1;
  }
  return n;
}
