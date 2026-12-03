/**
 * 发布区 · 编辑器里的一份内容（界面状态 ↔ 主进程 pub.save 的入参）。纯函数，可单测。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import {
  defaultOpts, kindSupported, normalizeMentions, normalizeTopics, type PubAction, type PubContent, type PubKind, type PubOpts,
} from '../../../../main/services/creatorHub/publish/rules';
import type { PubPost, PubSource, ScheduleMode } from '../../../../main/services/creatorHub/publish/store';

export interface MediaInfo {
  path: string;
  exists: boolean;
  type: string;
  bytes: number;
  url: string;
}

export interface DraftState {
  id?: string;
  kind: PubKind;
  title: string;
  body: string;
  /** 输入框里的原样文字（「#a #b」或「a, b」都行） */
  topics: string;
  mentions: string;
  media: MediaInfo[];
  cover: string;
  coverStd: string;
  coverWide: string;
  thumbnail: string;
  platforms: CreatorPlatformId[];
  opts: Partial<Record<CreatorPlatformId, PubOpts>>;
  action: PubAction;
  source?: PubSource;
}

export interface ScheduleState {
  mode: ScheduleMode;
  /** datetime-local 的值（本机时区） */
  at: string;
  gapMin: number;
}

export function emptyDraft(): DraftState {
  return { kind: 'video', title: '', body: '', topics: '', mentions: '', media: [], cover: '', coverStd: '', coverWide: '', thumbnail: '', platforms: [], opts: {}, action: 'publish' };
}

export function toContent(d: DraftState): PubContent {
  const c: PubContent = {
    kind: d.kind,
    title: d.title.trim(),
    body: d.body.trim(),
    topics: normalizeTopics(d.topics),
    mentions: normalizeMentions(d.mentions),
    media: d.kind === 'text' ? [] : d.media.map((m) => m.path),
  };
  if (d.kind !== 'text') {
    if (d.cover) c.cover = d.cover;
    if (d.coverStd) c.coverStd = d.coverStd;
    if (d.coverWide) c.coverWide = d.coverWide;
    if (d.thumbnail) c.thumbnail = d.thumbnail;
  }
  return c;
}

/** 平台选项：空字符串的覆盖视为没填（用共用内容） */
export function cleanOpts(o: PubOpts | undefined): PubOpts {
  const out: PubOpts = { ...(o || {}) };
  if (!out.title?.trim()) delete out.title;
  if (!out.body?.trim()) delete out.body;
  if (!out.firstComment?.trim()) delete out.firstComment;
  return out;
}

export function optsFor(d: DraftState, id: CreatorPlatformId): PubOpts {
  return cleanOpts(d.opts[id]);
}

/** 勾选 / 取消平台：新勾的平台给默认选项；内容类型不支持的勾不上 */
export function togglePlatform(d: DraftState, id: CreatorPlatformId): void {
  if (d.platforms.includes(id)) {
    d.platforms = d.platforms.filter((x) => x !== id);
    return;
  }
  if (!kindSupported(id, d.kind)) return;
  d.platforms = [...d.platforms, id];
  if (!d.opts[id]) d.opts[id] = defaultOpts(id, d.kind);
}

/** datetime-local ↔ 毫秒 */
export function parseLocal(v: string): number {
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? t : NaN;
}
export function toLocalInput(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function savePayload(d: DraftState, s: ScheduleState): Record<string, unknown> {
  return {
    ...(d.id ? { id: d.id } : {}),
    content: toContent(d),
    action: d.action,
    targets: d.platforms.map((platform) => ({ platform, opts: optsFor(d, platform) })),
    schedule: { mode: s.mode, at: s.mode === 'at' || s.mode === 'stagger' ? parseLocal(s.at) : undefined, gapMin: s.gapMin },
    ...(d.source ? { source: d.source } : {}),
  };
}

/** 从记录载回编辑器（媒体信息由调用方再查一次） */
export function fromPost(p: PubPost, media: MediaInfo[]): DraftState {
  const c = p.content;
  return {
    id: p.id,
    kind: c.kind,
    title: c.title,
    body: c.body,
    topics: c.topics.map((x) => `#${x}`).join(' '),
    mentions: c.mentions.map((x) => `@${x}`).join(' '),
    media,
    cover: c.cover || '',
    coverStd: c.coverStd || '',
    coverWide: c.coverWide || '',
    thumbnail: c.thumbnail || '',
    platforms: p.targets.map((t) => t.platform),
    opts: Object.fromEntries(p.targets.map((t) => [t.platform, { ...t.opts }])),
    action: p.action,
    source: p.source,
  };
}
