/**
 * 多平台内容运营工作台 · 汇总预览库（C01–C06）、链接下载（K01–K04、K07、K11–K13）、封面缓存（Z08）。主进程功能区入口。
 *
 * 本区自己的文件：
 *   creator-hub/library.json         本地上传（只记位置）、下载历史里隐藏的「本账号作品」下载记录、作品页 → 本机封面
 *   creator-hub/link-downloads.json  链接下载记录（状态、每个文件的实际路径 / 字节数 / 断点）
 *   creator-hub/covers/<sha1>.jpg    封面本机缓存
 * 只读别人的文件：works.json、monitors.json、comments.json、activity.json、state.json。
 *
 * 给别的功能区的能力（env.provide）：
 *   library.items()               全部条目（已核对本机文件）
 *   library.get(id)               一条
 *   library.cacheCover(url, page) 缓存一张页面上看得到的封面，返回本机路径（'' = 没存）
 */
import { existsSync, mkdirSync, readdirSync, rmdirSync, rmSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { shell } from 'electron';
import * as XLSX from 'xlsx';
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorComment, DownloadRecord, LibraryItem, MonitorTarget, PlatformWorks } from '../../../../shared/creatorHub/types';
import { CreatorHubError, DATA_DIR, platformLabel, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { compactText, localDate, stableId } from '../extract';
import { safeCell } from '../reports';
import { cacheCover } from './covers';
import type { DlPermit, DlRow, LibraryListResult, LinkDlRecord } from './dto';
import type { SessionFetch } from './fetcher';
import { buildRows, historySheet, historySummary, settleRecords, splitRowIds } from './history';
import { buildLibrary, librarySummary, pageKey, sanitizeLibraryItem, type LibrarySources, type UploadRef } from './items';
import {
  activeIds, busy, cancelDownload, checkLinkWork, identityFor, insideRoots, noIdentityMessage, parseShare, resolveShortLink, runLinkDownload,
  sanitizeExtra, unsupportedReason,
} from './linkDownload';
import { hasIdentity } from './ownWork';
import { sanitizePage } from './sanitize';
import { LINK_DOWNLOAD_PLATFORMS, classifyWorkUrl, detectPlatform, isShortLink, workKey } from './shareLink';

const LIB_FILE = `${DATA_DIR}/library.json`;
const DL_FILE = `${DATA_DIR}/link-downloads.json`;
const MAX_UPLOADS = 500;
const MAX_COVERS = 5000;

interface LibFile {
  uploads: UploadRef[];
  hiddenCore: string[];
  covers: Record<string, string>;
}

const VIDEO_EXT = ['mp4', 'mov', 'm4v', 'webm'];
const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

function exists(p: string): boolean {
  try { return !!p && existsSync(p); } catch { return false; }
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const fetchFn: SessionFetch = (url, init) => env.sessionFetch(url, init as any);
  const coversDir = () => env.dataPath(`${DATA_DIR}/covers`);

  // ── 本区存储 ──
  const lib = (): LibFile => {
    const f = core.io.read<Partial<LibFile>>(LIB_FILE, {});
    return {
      uploads: Array.isArray(f.uploads) ? f.uploads.filter((u) => u && typeof u.id === 'string' && Array.isArray(u.paths)) : [],
      hiddenCore: Array.isArray(f.hiddenCore) ? f.hiddenCore.map(String) : [],
      covers: f.covers && typeof f.covers === 'object' ? { ...f.covers } : {},
    };
  };
  const saveLib = (f: LibFile) => {
    const keys = Object.keys(f.covers);
    if (keys.length > MAX_COVERS) for (const k of keys.slice(0, keys.length - MAX_COVERS)) delete f.covers[k];
    f.hiddenCore = f.hiddenCore.slice(-1000);
    core.io.write(LIB_FILE, f);
  };
  const records = (): LinkDlRecord[] => settleRecords(core.io.read<{ items?: unknown }>(DL_FILE, {}).items, activeIds());
  const saveRecords = (list: LinkDlRecord[]) => core.io.write(DL_FILE, { items: list });
  const setCover = (key: string, file: string) => {
    if (!key || !file) return;
    const f = lib();
    f.covers[key] = file;
    saveLib(f);
  };

  // ── 别的区的文件（只读） ──
  const worksBy = (): Record<string, PlatformWorks> => {
    const w = core.io.read<{ byPlatform?: Record<string, PlatformWorks> }>(`${DATA_DIR}/works.json`, {});
    return w.byPlatform && typeof w.byPlatform === 'object' ? w.byPlatform : {};
  };
  const monitors = (): MonitorTarget[] => {
    const m = core.io.read<{ items?: MonitorTarget[] }>(`${DATA_DIR}/monitors.json`, {});
    return Array.isArray(m.items) ? m.items : [];
  };
  const coreDownloads = (): DownloadRecord[] => {
    const a = core.io.read<{ downloads?: DownloadRecord[] }>(`${DATA_DIR}/activity.json`, {});
    return Array.isArray(a.downloads) ? a.downloads : [];
  };
  const collectItems = (): LibraryItem[] => {
    const fn = env.use<() => unknown>('collect.libraryItems');
    if (!fn) return [];
    try {
      const raw = fn();
      return (Array.isArray(raw) ? raw : []).map((x) => sanitizeLibraryItem(x, 'collect')).filter((x): x is LibraryItem => !!x);
    } catch {
      return [];
    }
  };
  const sources = (): LibrarySources => {
    const f = lib();
    return {
      works: worksBy(), monitors: monitors(), coreDownloads: coreDownloads(), hiddenCore: f.hiddenCore, linkDownloads: records(),
      uploads: f.uploads, collect: collectItems(), covers: f.covers,
    };
  };
  const items = (): LibraryItem[] => buildLibrary(sources(), exists);
  const workUrlById = (): Map<string, string> => {
    const m = new Map<string, string>();
    for (const pw of Object.values(worksBy())) for (const w of pw?.items || []) if (w.url) m.set(w.id, w.url);
    return m;
  };
  const rows = (): DlRow[] => {
    const urls = workUrlById();
    return buildRows({ link: records(), core: coreDownloads(), hiddenCore: lib().hiddenCore, workUrl: (id) => urls.get(id), exists });
  };

  env.provide('library.items', () => items());
  env.provide('library.get', (id: unknown) => items().find((x) => x.id === String(id || '')));
  env.provide('library.cacheCover', async (url: unknown, pageUrl?: unknown) => {
    const file = await cacheCover(fetchFn, String(url || ''), coversDir(), { referer: String(pageUrl || '') });
    if (file && pageUrl) setCover(pageKey(String(pageUrl)), file);
    return file;
  });

  // 概览 / 菜单角标：只数数，不查文件
  env.bootPart('library', () => librarySummary(sources()));
  env.bootPart('downloads', () => historySummary(buildRows({ link: records(), core: coreDownloads(), hiddenCore: lib().hiddenCore, workUrl: () => undefined, exists: () => true })));

  // ── 汇总预览库 ──
  h('library.list', (): LibraryListResult => {
    const list = items();
    const hasFor = env.use<(ids: string[]) => string[]>('transcripts.hasFor');
    let transcribed: string[] = [];
    if (hasFor) {
      try {
        const r = hasFor(list.map((x) => x.id));
        transcribed = Array.isArray(r) ? r.map(String) : [];
      } catch { /* 文案区出错不影响预览库 */ }
    }
    return { items: list, transcribed, transcriptsReady: !!hasFor, collectReady: !!env.use('collect.libraryItems') };
  });

  h('library.upload', async (p) => {
    const kind = p.kind === 'images' ? 'images' : 'video';
    const picked = await env.pickFiles({
      title: kind === 'images' ? i18nT('选择一组图片（作为一个图集）') : i18nT('选择本地视频（可多选）'),
      filters: [kind === 'images' ? { name: i18nT('图片'), extensions: IMAGE_EXT } : { name: i18nT('视频'), extensions: VIDEO_EXT }],
      multi: true,
    });
    const allowed = kind === 'images' ? IMAGE_EXT : VIDEO_EXT;
    const ok = picked.map(String).filter((f) => allowed.includes(extname(f).slice(1).toLowerCase()) && exists(f));
    if (!ok.length) return { added: 0, skipped: 0 };
    const f = lib();
    const now = core.now();
    const add: UploadRef[] = kind === 'images'
      ? [{ id: stableId('upload', ok.join('|'), String(now)), at: now, title: String(p.title || '').trim().slice(0, 120) || basename(dirname(ok[0])) || basename(ok[0]), kind: 'images', paths: ok.slice(0, 40) }]
      : ok.map((path, i) => ({ id: stableId('upload', path, String(now + i)), at: now + i, title: basename(path, extname(path)).slice(0, 120), kind: 'video' as const, paths: [path] }));
    const known = new Set(f.uploads.map((u) => u.paths.join('|')));
    const fresh = add.filter((u) => !known.has(u.paths.join('|')));
    f.uploads = [...fresh, ...f.uploads].slice(0, MAX_UPLOADS);
    saveLib(f);
    core.audit('library.upload', `${fresh.length} · ${kind}`);
    return { added: fresh.length, skipped: add.length - fresh.length };
  });

  h('library.removeUpload', (p) => {
    const id = String(p.id || '').replace(/^upload:/, '');
    const f = lib();
    const before = f.uploads.length;
    f.uploads = f.uploads.filter((u) => u.id !== id);
    saveLib(f);
    return { removed: before - f.uploads.length };
  });

  h('library.reveal', (p) => {
    const it = items().find((x) => x.id === String(p.id || ''));
    const path = String(p.path || '') || it?.localPath || '';
    if (!it || !path) throw new CreatorHubError('NO_LOCAL', i18nT('这条还没有保存到本机'));
    const known = [it.localPath, ...(it.images || []), it.cover].filter(Boolean) as string[];
    if (!known.includes(path) || !exists(path)) throw new CreatorHubError('NO_LOCAL', i18nT('文件不存在：{p0}', { p0: path }));
    // 本地上传的文件在你自己选的位置：只认这条记录登记过的路径；其余走宿主「只限本工作台目录」的校验
    if (it.source === 'upload') shell.showItemInFolder(path);
    else env.reveal(path);
    return { ok: true };
  });

  // 预览时看评论：只给本账号作品（评论管理读到的、你本人作品下的评论）；别人的作品不采集评论
  h('library.comments', (p) => {
    const it = items().find((x) => x.id === String(p.id || ''));
    if (!it || it.source !== 'own' || !it.platform) return { items: [] };
    const c = core.io.read<{ items?: CreatorComment[] }>(`${DATA_DIR}/comments.json`, {});
    const t = compactText(it.title).slice(0, 24);
    const list = (Array.isArray(c.items) ? c.items : [])
      .filter((x) => x.platform === it.platform && t.length >= 2 && compactText(x.workTitle || '').includes(t))
      .slice(0, 12)
      .map((x) => ({ author: x.author, text: x.text, time: x.time || '' }));
    return { items: list };
  });

  // ── 链接下载 ──
  const findExisting = (platform: string, key: string, url: string): string | undefined => {
    const r = records().find((x) => x.state === 'done' && x.platform === platform
      && (workKey(x.platform, { workId: x.workId, url: x.url }) === key || pageKey(x.url) === pageKey(url)));
    return r?.id;
  };

  h('dl.parse', (p) => parseShare(p.text, {
    defs: core.platforms(),
    resolve: (url) => resolveShortLink(fetchFn, url, core.platforms()),
    findExisting,
  }));

  h('dl.begin', (p): DlPermit => {
    const def = core.def(p.platform);
    if (!LINK_DOWNLOAD_PLATFORMS.includes(def.id)) throw new CreatorHubError('UNSUPPORTED', unsupportedReason(def.id));
    // current = 按内置浏览器里当前停着的页面保存（你在页面上切过清晰度 / 翻完了图集）：地址在保存时按页面核对
    const current = p.current === true;
    const url = current ? '' : String(p.url || '').trim().slice(0, 2000);
    const short = isShortLink(url);
    if (!current && !short && detectPlatform(url, core.platforms()) !== def.id) throw new CreatorHubError('BAD_URL', i18nT('链接不是 {p0} 的', { p0: platformLabel(def.id) }));
    const info = current || short ? null : classifyWorkUrl(def.id, url);
    if (info && !info.ok) throw new CreatorHubError('BAD_URL', i18nT('这不是作品页链接（主页、搜索页、后台页不能保存），请复制作品本身的分享链接'));
    if (!hasIdentity(identityFor(core, def.id))) throw new CreatorHubError('NO_IDENTITY', noIdentityMessage(def.id));
    if (busy()) throw new CreatorHubError('BUSY', i18nT('正在保存另一条作品，等它完成后再来'));
    core.gate(def.id, 'manual');
    return { platform: def.id, url: info?.url || url, contextId: `creator-hub-${def.id}`, browser: 'embedded', expectVideo: info?.kind === 'video' };
  });

  // 打开并核对（不下载）：风控 → 是这个平台的作品页 → 是你本人的作品 → 页面上有能直接保存的文件
  h('dl.check', (p) => {
    const c = checkLinkWork(core, { platform: p.platform, page: sanitizePage(p.page), extra: sanitizeExtra(p.extra) }, env.isE2E);
    return {
      platform: c.platform,
      url: c.pageUrl,
      title: c.title,
      proof: c.proof,
      kind: c.kind,
      videos: c.files.filter((f) => f.kind === 'video').length,
      images: c.files.filter((f) => f.kind === 'image').length,
      notes: c.notes,
      existing: findExisting(c.platform, c.key, c.pageUrl) || '',
    };
  });

  h('dl.run', (p) => runLinkDownload({
    core,
    fetch: fetchFn,
    coversDir: coversDir(),
    allowLoopback: env.isE2E,
    readRecords: records,
    writeRecords: saveRecords,
    setCover,
    emit: (e, payload) => env.emit(e, payload),
    now: () => core.now(),
  }, {
    platform: p.platform,
    url: String(p.url || ''),
    page: sanitizePage(p.page),
    extra: sanitizeExtra(p.extra),
    ...(p.retryOf ? { retryOf: String(p.retryOf) } : {}),
    force: p.force === true,
  }));

  h('dl.cancel', (p) => ({ ok: cancelDownload(String(p.id || '')) }));

  h('dl.list', () => ({ rows: rows(), downloadDir: core.downloadDir() }));

  h('dl.platforms', () => ({
    items: core.platforms().map((d) => ({
      id: d.id,
      supported: LINK_DOWNLOAD_PLATFORMS.includes(d.id),
      ...(LINK_DOWNLOAD_PLATFORMS.includes(d.id) ? {} : { reason: unsupportedReason(d.id) }),
      identity: hasIdentity(identityFor(core, d.id)),
    })),
  }));

  h('dl.remove', (p) => {
    const { link, core: coreIds } = splitRowIds(p.ids);
    const deleteFiles = p.deleteFiles === true;
    const roots = [core.downloadDir(), env.dataPath(DATA_DIR)];
    const coverRoot = coversDir();
    let filesDeleted = 0;
    const rm = (path: string) => {
      // 只删本工作台保存目录里的文件；封面缓存目录里的文件别的条目可能还在用，不删
      if (!path || !insideRoots(path, roots) || insideRoots(path, [coverRoot])) return;
      if (exists(`${path}.part`)) { try { rmSync(`${path}.part`, { force: true }); } catch { /* 留着 */ } }
      if (exists(path)) { try { rmSync(path, { force: true }); filesDeleted += 1; } catch { /* 删不掉就留着 */ } }
    };
    const active = activeIds();
    const keep: LinkDlRecord[] = [];
    let removed = 0;
    for (const r of records()) {
      if (!link.includes(r.id) || active.has(r.id)) { keep.push(r); continue; }
      removed += 1;
      if (!deleteFiles) continue;
      for (const f of r.files) rm(f.path);
      if (r.cover) rm(r.cover);
      if (r.dir && insideRoots(r.dir, roots) && exists(r.dir)) {
        try { if (!readdirSync(r.dir).length) rmdirSync(r.dir); } catch { /* 不是空目录就留着 */ }
      }
    }
    saveRecords(keep);
    if (coreIds.length) {
      const f = lib();
      const coreList = coreDownloads();
      const known = new Set(coreList.map((d) => d.id));
      const add = coreIds.filter((id) => known.has(id) && !f.hiddenCore.includes(id));
      if (deleteFiles) for (const d of coreList) if (add.includes(d.id) && d.path) rm(d.path);
      f.hiddenCore = [...f.hiddenCore, ...add];
      saveLib(f);
      removed += add.length;
    }
    core.audit('library.dl.remove', `${removed}${deleteFiles ? ` · files ${filesDeleted}` : ''}`);
    return { removed, filesDeleted };
  });

  h('dl.reveal', (p) => {
    const path = String(p.path || '');
    const known = rows().some((r) => r.files.includes(path) || r.cover === path);
    if (!known || !exists(path)) throw new CreatorHubError('NO_LOCAL', i18nT('文件不存在：{p0}', { p0: path }));
    env.reveal(path);
    return { ok: true };
  });

  h('dl.export', async (p) => {
    const wanted = new Set((Array.isArray(p.ids) ? p.ids : []).map(String));
    const list = rows().filter((r) => !wanted.size || wanted.has(r.id));
    const name = `${i18nT('下载记录')}-${localDate(core.now())}-${core.now() % 100000}.xlsx`;
    const file = p.pick === false ? join(core.downloadDir(), name) : await env.savePath(i18nT('导出下载记录'), name, 'xlsx', 'Excel');
    if (!file) return { file: '', rows: 0 };
    mkdirSync(dirname(file), { recursive: true });
    const ws = XLSX.utils.aoa_to_sheet(historySheet(list).map((r) => r.map(safeCell)));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, i18nT('下载记录').slice(0, 31));
    XLSX.writeFile(wb, file);
    core.audit('library.dl.export', `${list.length} → ${file}`);
    return { file, rows: list.length };
  });
}
