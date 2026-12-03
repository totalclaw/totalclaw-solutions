/**
 * 汇总预览库 · 五个来源统一成 LibraryItem（纯逻辑，可单测）。
 *
 * 来源：本账号作品（works.json，只读）、主页监控（monitors.json，只读）、下载（activity.json 的「本账号作品」下载 +
 * 本区的链接下载）、本地上传（本区只记文件位置，不复制）、关键词采集（collect 功能区提供）。
 * 本机文件一律先核对还在不在（exists），不在就不当「本地已就绪」。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { isCreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { DownloadRecord, LibraryItem, LibrarySource, MonitorTarget, PlatformWorks } from '../../../../shared/creatorHub/types';
import { parseCount } from '../extract';
import { classifyWorkUrl } from './shareLink';
import type { LinkDlRecord } from './dto';

export const MAX_LIBRARY_ITEMS = 6000;

/** 本地上传：只记位置（文件留在原处） */
export interface UploadRef {
  id: string;
  at: number;
  title: string;
  kind: 'video' | 'images';
  paths: string[];
}

export interface LibrarySources {
  works: Record<string, PlatformWorks>;
  monitors: MonitorTarget[];
  coreDownloads: DownloadRecord[];
  /** 下载历史里删掉的「本账号作品」下载记录（activity.json 不归本区写，只在这里隐藏） */
  hiddenCore: string[];
  linkDownloads: LinkDlRecord[];
  uploads: UploadRef[];
  collect: LibraryItem[];
  /** 作品页地址（规整后）→ 本机封面缓存 */
  covers: Record<string, string>;
}

/** 作品页的去重 / 封面键：同源同路径（忽略查询串、结尾斜杠、大小写） */
export function pageKey(url?: string): string {
  try {
    const u = new URL(String(url || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return `${u.origin}${u.pathname.replace(/\/+$/, '')}`.toLowerCase();
  } catch {
    return '';
  }
}

/** 页面上的数字原文里是不是点赞数（「1.2万赞」「3.4K likes」），是就换算，否则 null */
export function likesFromMetric(metric?: string): number | null {
  const s = String(metric || '');
  // i18n-ignore：页面原文里的点赞字样，按原样匹配
  if (!/(赞|喜欢|like|❤|♥)/i.test(s)) return null;
  return parseCount(s);
}

function kindFromUrl(platform: CreatorPlatformId | undefined, url?: string): 'video' | 'images' {
  if (!platform || !url) return 'video';
  const k = classifyWorkUrl(platform, url).kind;
  return k === 'note' || k === 'post' ? 'images' : 'video';
}

function isAbs(p: string): boolean {
  return /^(\/|[A-Za-z]:[\\/]|\\\\)/.test(String(p || ''));
}

/** 别的功能区给的条目：只留认得的字段、限长；本机路径只认绝对路径 */
export function sanitizeLibraryItem(raw: unknown, forceSource?: LibrarySource): LibraryItem | null {
  const o = (raw && typeof raw === 'object' ? raw : null) as Record<string, any> | null;
  if (!o) return null;
  const id = String(o.id || '').slice(0, 200);
  const title = String(o.title || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!id || !title) return null;
  const source = forceSource || (['own', 'collect', 'monitor', 'download', 'upload'].includes(o.source) ? o.source : 'collect');
  const kind = o.kind === 'images' || o.kind === 'text' ? o.kind : 'video';
  const str = (v: unknown, n: number) => (v === undefined || v === null || v === '' ? undefined : String(v).slice(0, n));
  const url = str(o.url, 2000);
  return {
    id,
    source,
    ...(isCreatorPlatformId(o.platform) ? { platform: o.platform } : {}),
    title,
    ...(str(o.author, 120) ? { author: str(o.author, 120) } : {}),
    ...(url && /^https?:\/\//i.test(url) ? { url } : {}),
    kind,
    ...(typeof o.localPath === 'string' && isAbs(o.localPath) ? { localPath: o.localPath.slice(0, 2000) } : {}),
    ...(Array.isArray(o.images) ? { images: o.images.filter((p: unknown) => typeof p === 'string' && isAbs(p)).slice(0, 40) } : {}),
    ...(typeof o.cover === 'string' && isAbs(o.cover) ? { cover: o.cover.slice(0, 2000) } : {}),
    ...(str(o.metric, 60) ? { metric: str(o.metric, 60) } : {}),
    likes: typeof o.likes === 'number' && Number.isFinite(o.likes) ? o.likes : null,
    ...(str(o.publishedAt, 40) ? { publishedAt: str(o.publishedAt, 40) } : {}),
    at: Number(o.at) || 0,
  };
}

/** 链接下载记录里已经保存好的文件 */
function doneFiles(r: LinkDlRecord, exists: (p: string) => boolean): { video?: string; images: string[] } {
  const files = r.files.filter((f) => f.done && exists(f.path)).sort((a, b) => a.index - b.index);
  return { video: files.find((f) => f.kind === 'video')?.path, images: files.filter((f) => f.kind === 'image').map((f) => f.path) };
}

function attachLocal(item: LibraryItem, r: LinkDlRecord, exists: (p: string) => boolean): void {
  const d = doneFiles(r, exists);
  if (r.kind === 'images' && d.images.length) {
    item.kind = 'images';
    item.images = d.images;
    item.localPath = d.images[0];
  } else if (d.video) {
    item.localPath = d.video;
  }
  if (r.cover && exists(r.cover)) item.cover = r.cover;
}

export function buildLibrary(src: LibrarySources, exists: (p: string) => boolean): LibraryItem[] {
  const out: LibraryItem[] = [];
  const coverOf = (url?: string) => {
    const k = pageKey(url);
    const c = k ? src.covers[k] : '';
    return c && exists(c) ? c : undefined;
  };
  const linkByPage = new Map<string, LinkDlRecord>();
  for (const r of src.linkDownloads) {
    const k = pageKey(r.url);
    if (k && !linkByPage.has(k) && r.files.some((f) => f.done)) linkByPage.set(k, r);
  }
  const hidden = new Set(src.hiddenCore);
  const coreDone = src.coreDownloads.filter((d) => d.state === 'done' && d.path && !hidden.has(d.id));

  // ① 本账号作品
  const workUrlById = new Map<string, string>();
  const ownPages = new Set<string>();
  for (const [pid, pw] of Object.entries(src.works || {})) {
    if (!isCreatorPlatformId(pid) || !pw || !Array.isArray(pw.items)) continue;
    for (const w of pw.items) {
      if (w.url) workUrlById.set(w.id, w.url);
      const item: LibraryItem = {
        id: `own:${pid}:${w.id}`,
        source: 'own',
        platform: pid,
        title: w.title,
        ...(w.url ? { url: w.url } : {}),
        kind: kindFromUrl(pid, w.url),
        ...(w.raw?.likes || w.raw?.plays ? { metric: w.raw.likes ? String(w.raw.likes) : String(w.raw.plays) } : {}),
        likes: typeof w.metrics?.likes === 'number' ? w.metrics.likes : null,
        ...(w.publishedAt ? { publishedAt: w.publishedAt } : {}),
        at: w.fetchedAt || pw.fetchedAt || 0,
      };
      const core = coreDone.find((d) => d.workId === w.id && exists(String(d.path)));
      if (core?.path) item.localPath = core.path;
      const link = w.url ? linkByPage.get(pageKey(w.url)) : undefined;
      if (link) attachLocal(item, link, exists);
      if (!item.cover) {
        const c = coverOf(w.url);
        if (c) item.cover = c;
      }
      if (w.url) ownPages.add(pageKey(w.url));
      out.push(item);
    }
  }

  // ② 主页监控（同一条作品多次出现只留最近一次）
  for (const m of src.monitors || []) {
    if (!m || !isCreatorPlatformId(m.platform) || !Array.isArray(m.runs)) continue;
    const seen = new Set<string>();
    const runs = [...m.runs].sort((a, b) => (b.at || 0) - (a.at || 0));
    for (const run of runs) {
      for (const it of run.items || []) {
        if (!it?.key || seen.has(it.key)) continue;
        seen.add(it.key);
        const cover = coverOf(it.url);
        out.push({
          id: `monitor:${m.id}:${it.key}`,
          source: 'monitor',
          platform: m.platform,
          title: it.title,
          ...(it.author ? { author: it.author } : {}),
          ...(it.url ? { url: it.url } : {}),
          kind: kindFromUrl(m.platform, it.url),
          ...(it.metric ? { metric: it.metric } : {}),
          likes: likesFromMetric(it.metric),
          ...(cover ? { cover } : {}),
          at: run.at || 0,
        });
      }
    }
  }

  // ③ 下载：「本账号作品」列表里点的下载（已并到本账号作品那条的不再单列）
  for (const d of coreDone) {
    const url = workUrlById.get(d.workId);
    if (url && ownPages.has(pageKey(url))) continue;
    if (!exists(String(d.path))) continue;
    out.push({
      id: `download:works:${d.id}`,
      source: 'download',
      platform: d.platform,
      title: d.title,
      ...(url ? { url } : {}),
      kind: 'video',
      localPath: d.path,
      likes: null,
      at: d.at,
    });
  }
  // 链接下载（作品在本账号作品列表里的，已并到那一条）
  for (const r of src.linkDownloads) {
    const k = pageKey(r.url);
    if (k && ownPages.has(k)) continue;
    const item: LibraryItem = {
      id: `download:${r.id}`,
      source: 'download',
      platform: r.platform,
      title: r.title,
      url: r.url,
      kind: r.kind,
      likes: null,
      at: r.updatedAt || r.at,
    };
    attachLocal(item, r, exists);
    if (!item.localPath) continue;
    if (!item.cover) {
      const c = coverOf(r.url);
      if (c) item.cover = c;
    }
    out.push(item);
  }

  // ④ 本地上传
  for (const u of src.uploads) {
    const paths = u.paths.filter((p) => exists(p));
    out.push({
      id: `upload:${u.id}`,
      source: 'upload',
      title: u.title,
      kind: u.kind,
      ...(paths[0] ? { localPath: paths[0] } : {}),
      ...(u.kind === 'images' ? { images: paths } : {}),
      likes: null,
      at: u.at,
    });
  }

  // ⑤ 关键词采集（collect 功能区给）
  for (const c of src.collect) {
    const item = sanitizeLibraryItem(c, 'collect');
    if (!item) continue;
    if (item.localPath && !exists(item.localPath)) delete item.localPath;
    if (item.images) item.images = item.images.filter((p) => exists(p));
    if (item.cover && !exists(item.cover)) delete item.cover;
    if (!item.cover) {
      const cv = coverOf(item.url);
      if (cv) item.cover = cv;
    }
    out.push(item);
  }

  const ids = new Set<string>();
  return out
    .filter((x) => (ids.has(x.id) ? false : (ids.add(x.id), true)))
    .sort((a, b) => (b.at || 0) - (a.at || 0))
    .slice(0, MAX_LIBRARY_ITEMS);
}

/** 概览 / 菜单角标用的小摘要：只数数，不查文件（boot 时要轻） */
export function librarySummary(src: Omit<LibrarySources, 'covers'>): { items: number; local: number } {
  const own = Object.values(src.works || {}).reduce((a, w) => a + (Array.isArray(w?.items) ? w.items.length : 0), 0);
  const monitorKeys = new Set<string>();
  for (const m of src.monitors || []) for (const r of m.runs || []) for (const it of r.items || []) monitorKeys.add(`${m.id}:${it.key}`);
  const hidden = new Set(src.hiddenCore);
  const core = src.coreDownloads.filter((d) => d.state === 'done' && !hidden.has(d.id)).length;
  const link = src.linkDownloads.filter((r) => r.files.some((f) => f.done)).length;
  const uploads = src.uploads.length;
  return { items: own + monitorKeys.size + core + link + uploads + src.collect.length, local: core + link + uploads };
}

/** 作品页地址是不是本账号作品列表里的（给下载用的「本人作品」认定） */
export function ownWorkUrls(works: Record<string, PlatformWorks>, platform: CreatorPlatformId): string[] {
  const pw = works?.[platform];
  return Array.isArray(pw?.items) ? pw.items.map((w) => w.url || '').filter((u) => /^https?:\/\//i.test(u)) : [];
}
