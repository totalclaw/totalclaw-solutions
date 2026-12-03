/**
 * 链接下载（K01–K04、K07、K11、K13）：粘贴你本人作品的链接 / 分享文案 → 在你本人登录的内置浏览器里打开作品页 →
 * 核对是你本人的作品 → 用你本人的会话把页面上在播放的视频 / 显示的图片按顺序存到本机。
 *
 * 不做的事：不调平台接口、不解签名、不去水印（存的就是页面本身播放 / 显示的文件）、不下载别人的作品。
 * 页面里是分段流（blob:）或加密流的作品不保存，告诉用户用平台后台自带的下载。
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { AccountProfile, CreatorAccount, PageCapture, PlatformWorks } from '../../../../shared/creatorHub/types';
import { CreatorHubError, DATA_DIR, platformLabel, type HubCore } from '../core';
import { MAX_DOWNLOAD_BYTES } from '../download';
import { detectRisk, stableId } from '../extract';
import { cacheCover, writeCoverSideFile, type ToJpeg } from './covers';
import type { LinkDlFile, LinkDlRecord, ParsedShare } from './dto';
import { DownloadFailed, fetchFile, type SessionFetch } from './fetcher';
import { recordState, upsertRecord } from './history';
import { ownWorkUrls, pageKey } from './items';
import { hasIdentity, sanitizeHints, verifyOwnWork, type AuthorHints, type OwnIdentity } from './ownWork';
import {
  LINK_DOWNLOAD_PLATFORMS, SHARE_TEXT_LIMIT, classifyWorkUrl, detectPlatform, extractUrls, isLoopbackHost, isShortLink, safeFileName,
  tidyWorkTitle, workKey,
} from './shareLink';

export const MAX_IMAGES = 35;
export const MAX_IMAGE_BYTES = 60 * 1024 * 1024;

/** 读页面脚本额外带回的东西（主内容的媒体顺序、封面、作者栏） */
export interface WorkExtra {
  items: Array<{ type: 'video' | 'image'; src: string }>;
  cover: string;
  title: string;
  hints: AuthorHints;
}

export function sanitizeExtra(raw: unknown): WorkExtra {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const items = (Array.isArray(o.items) ? o.items : [])
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
    .slice(0, 60)
    .map((x) => ({ type: x.type === 'image' ? 'image' as const : 'video' as const, src: String(x.src || '').slice(0, 4000) }))
    .filter((x) => !!x.src);
  return {
    items,
    cover: String(o.cover || '').slice(0, 4000),
    title: String(o.title || '').replace(/\s+/g, ' ').trim().slice(0, 300),
    hints: sanitizeHints(o.hints),
  };
}

/** 私网 / 本机地址：页面上的媒体地址指到这里不去取（E2E 的本机假页面除外） */
export function isPrivateHost(host: string): boolean {
  const h = String(host || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || isLoopbackHost(h) || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^(127|10)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^0\./.test(h)) return true;
  const m = /^172\.(\d+)\./.exec(h);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  if (h.includes(':') && (/^f[cd]/.test(h) || /^fe80/.test(h) || h === '::')) return true;
  return false;
}

function mediaUrlOk(raw: string, allowLoopback: boolean): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    if (isPrivateHost(u.hostname)) return allowLoopback && isLoopbackHost(u.hostname);
    return true;
  } catch {
    return false;
  }
}

/** 不在本工作台保存的平台：为什么 */
export function unsupportedReason(platform: CreatorPlatformId): string {
  if (platform === 'wxchannels') return i18nT('视频号的视频是加密流，工作台不保存；你本人的作品请用视频号助手自带的下载');
  return i18nT('{p0} 的视频是分段流 / 签名取流，工作台不保存；你本人的作品请用平台后台自带的下载功能', { p0: platformLabel(platform) });
}

export interface ParseDeps {
  defs: readonly Pick<CreatorPlatformDef, 'id' | 'domains'>[];
  /** 跟一次公开跳转（短链接）；拿不到返回 ''，不抛 */
  resolve?: (url: string) => Promise<string>;
  findExisting?: (platform: CreatorPlatformId, key: string, url: string) => string | undefined;
}

/** 粘贴的文字 → 作品页地址 + 平台 + 能不能保存 */
export async function parseShare(text: unknown, deps: ParseDeps): Promise<ParsedShare> {
  const raw = String(text ?? '').slice(0, SHARE_TEXT_LIMIT);
  const urls = extractUrls(raw);
  if (!urls.length) return { url: '', original: '', platform: '', supported: false, reason: i18nT('没在粘贴的内容里找到链接'), others: 0 };
  // 优先第一个认得出平台的地址
  const first = urls.find((u) => detectPlatform(u, deps.defs)) || urls[0];
  const others = urls.length - 1;
  let url = first;
  let unresolved = false;
  if (isShortLink(first)) {
    const r = deps.resolve ? await deps.resolve(first).catch(() => '') : '';
    if (r) url = r;
    else unresolved = true;
  }
  const platform = detectPlatform(url, deps.defs) || detectPlatform(first, deps.defs);
  if (!platform) return { url, original: first, platform: '', supported: false, reason: i18nT('认不出这是哪个平台的链接'), others };
  if (!LINK_DOWNLOAD_PLATFORMS.includes(platform)) return { url, original: first, platform, supported: false, reason: unsupportedReason(platform), others };
  if (unresolved) {
    return { url, original: first, platform, supported: true, unresolved: true, reason: i18nT('短链接还没展开，打开页面时再核对是不是作品页'), others };
  }
  const info = classifyWorkUrl(platform, url);
  if (!info.ok) {
    return { url, original: first, platform, supported: false, reason: i18nT('这不是作品页链接（主页、搜索页、后台页不能保存），请复制作品本身的分享链接'), others };
  }
  const existing = deps.findExisting?.(platform, workKey(platform, info), info.url || url);
  return {
    url: info.url || url,
    original: first,
    platform,
    supported: true,
    workId: info.workId,
    kind: info.kind,
    others,
    ...(existing ? { existing } : {}),
  };
}

/**
 * 跟短链接的公开跳转（最多 5 跳），每一跳都只认平台自己的域名 / 短链接域名；拿不到返回 ''。
 * 只是「浏览器点开分享链接」的同一件事，不碰平台接口。
 */
export async function resolveShortLink(fetchFn: SessionFetch, url: string, defs: ParseDeps['defs'], timeoutMs = 8000): Promise<string> {
  let cur = url;
  for (let hop = 0; hop < 5; hop += 1) {
    if (!isShortLink(cur)) return detectPlatform(cur, defs) ? cur : '';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let next = '';
    try {
      const res = await fetchFn(cur, { method: 'GET', redirect: 'manual', signal: ctrl.signal });
      const loc = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && loc) next = new URL(loc, cur).href;
      else if (res.url && res.url !== cur) next = res.url;
      try { await res.body?.cancel(); } catch { /* 已关闭 */ }
    } catch {
      return '';
    } finally {
      clearTimeout(timer);
    }
    if (!next || next === cur) return '';
    if (!/^https?:\/\//i.test(next)) return '';
    if (!isShortLink(next) && !detectPlatform(next, defs)) return '';
    cur = next;
  }
  return isShortLink(cur) ? '' : cur;
}

/** 本人身份：后台首页 / 主页上读到的昵称、自己填的主页链接、本账号作品列表 */
export function identityFor(core: HubCore, platform: CreatorPlatformId): OwnIdentity & { works: PlatformWorks | undefined } {
  const st = core.io.read<{ profiles?: Record<string, AccountProfile>; accounts?: Record<string, CreatorAccount> }>(`${DATA_DIR}/state.json`, {});
  const wf = core.io.read<{ byPlatform?: Record<string, PlatformWorks> }>(`${DATA_DIR}/works.json`, {});
  const by = wf.byPlatform && typeof wf.byPlatform === 'object' ? wf.byPlatform : {};
  const works = by[platform];
  return {
    nickname: st.profiles?.[platform]?.nickname || undefined,
    profileUrl: st.accounts?.[platform]?.profileUrl || undefined,
    ownWorkUrls: ownWorkUrls(by, platform),
    ownWorkIds: (works?.items || []).map((w) => (w.url ? classifyWorkUrl(platform, w.url).workId || '' : '')).filter(Boolean),
    works,
  };
}

export function noIdentityMessage(platform: CreatorPlatformId): string {
  return i18nT('还不知道你在 {p0} 的昵称或主页，没法核对是不是你本人的作品：请先到「平台账号」读取一次资料（或填写本人主页链接），或到「本账号作品」读取一次作品列表', { p0: platformLabel(platform) });
}

export interface RunDeps {
  core: HubCore;
  fetch: SessionFetch;
  coversDir: string;
  allowLoopback: boolean;
  readRecords(): LinkDlRecord[];
  writeRecords(list: LinkDlRecord[]): void;
  setCover(key: string, file: string): void;
  emit(event: string, payload: unknown): void;
  toJpeg?: ToJpeg;
  now(): number;
}

export interface RunInput {
  platform: unknown;
  /** 打开的作品页（dl.begin 给的） */
  url: string;
  page: PageCapture;
  extra: WorkExtra;
  /** 重试：沿用这条记录（已下好的文件不重下，没下完的接着下） */
  retryOf?: string;
  /** 已经保存过也再存一份 */
  force?: boolean;
}

/** 一次只下一条：多条同时下既慢又容易被平台当成异常流量 */
const active = new Map<string, AbortController>();

export function activeIds(): ReadonlySet<string> {
  return new Set(active.keys());
}
export function busy(): boolean {
  return active.size > 0;
}
export function cancelDownload(id: string): boolean {
  const c = active.get(String(id || ''));
  if (!c) return false;
  c.abort();
  return true;
}

/** 主内容的媒体：脚本按页面顺序给的；没有就退回页面 <video> 地址 */
export function pickMedia(page: PageCapture, extra: WorkExtra, allowLoopback: boolean): { kind: 'video' | 'images'; files: Array<{ kind: 'video' | 'image'; src: string }>; notes: string[]; blobOnly: boolean } {
  const notes: string[] = [];
  const seen = new Set<string>();
  const files: Array<{ kind: 'video' | 'image'; src: string }> = [];
  let blob = 0;
  extra.items.forEach((it, i) => {
    if (/^blob:/i.test(it.src)) {
      blob += 1;
      if (extra.items.length > 1) notes.push(i18nT('第 {n} 项是分段视频流，没有可直接保存的文件，已跳过', { n: i + 1 }));
      return;
    }
    if (!mediaUrlOk(it.src, allowLoopback) || seen.has(it.src)) return;
    seen.add(it.src);
    files.push({ kind: it.type, src: it.src });
  });
  if (!files.length) {
    for (const m of page.media || []) {
      if (/^blob:/i.test(m)) { blob += 1; continue; }
      if (mediaUrlOk(m, allowLoopback) && !seen.has(m)) {
        files.push({ kind: 'video', src: m });
        break;
      }
    }
  }
  const hasImage = files.some((f) => f.kind === 'image');
  if (!hasImage) {
    // 视频作品只存一个（页面上的其它 <video> 是推荐流 / 预加载）
    return { kind: 'video', files: files.slice(0, 1), notes, blobOnly: !files.length && blob > 0 };
  }
  if (files.length > MAX_IMAGES) notes.push(i18nT('图集超过 {n} 张，只保存前 {n} 张', { n: MAX_IMAGES }));
  return { kind: 'images', files: files.slice(0, MAX_IMAGES), notes, blobOnly: false };
}

function exists(p: string): boolean {
  try { return !!p && existsSync(p); } catch { return false; }
}

/** 核对结果：哪一页、是不是本人作品、要存哪些文件 */
export interface LinkCheck {
  platform: CreatorPlatformId;
  pageUrl: string;
  workId: string;
  key: string;
  title: string;
  proof: 'works' | 'profile' | 'nickname';
  kind: 'video' | 'images';
  files: Array<{ kind: 'video' | 'image'; src: string }>;
  notes: string[];
}

/**
 * ①–④ 核对（不下载）：风控 → 页面还是这个平台的作品页 → 是你本人的作品 → 页面上有能直接保存的文件。
 * 「打开并核对」那一步单独调它，「保存」时再调一遍（页面是界面传来的，不信任上一步的结论）。
 */
export function checkLinkWork(core: HubCore, input: Pick<RunInput, 'platform' | 'page' | 'extra'>, allowLoopback: boolean): LinkCheck {
  const def = core.def(input.platform);
  if (!LINK_DOWNLOAD_PLATFORMS.includes(def.id)) throw new CreatorHubError('UNSUPPORTED', unsupportedReason(def.id));
  const page = input.page;
  // ① 风控：页面在拦人就停，不重试、不绕
  const risk = detectRisk(page);
  if (risk) throw new CreatorHubError('RISK', core.trip(def.id, risk));
  // ② 页面必须还是这个平台的作品页（被跳去登录页 / 首页 / 别的平台都不存）
  const info = classifyWorkUrl(def.id, page.url);
  if (detectPlatform(page.url, core.platforms()) !== def.id || !info.ok) {
    throw new CreatorHubError('WRONG_PAGE', i18nT('打开后的页面不是 {p0} 的作品页（{p1}），没有保存；可能需要先登录，或链接已失效', { p0: platformLabel(def.id), p1: String(page.url || '').slice(0, 100) }));
  }
  core.readOk(def.id);
  // ③ 只保存你本人的作品
  const id = identityFor(core, def.id);
  if (!hasIdentity(id)) throw new CreatorHubError('NO_IDENTITY', noIdentityMessage(def.id));
  const own = verifyOwnWork({ pageUrl: page.url, workId: info.workId, hints: input.extra.hints, identity: id });
  if (!own.ok) {
    core.audit('library.dl.refuse', `${String(page.url).slice(0, 160)}`, def.id);
    throw new CreatorHubError('NOT_OWN', i18nT('只限你本人的作品：这个作品页的作者栏里没有你的昵称或本人主页链接，没有保存。若确实是你的作品，请先到「本账号作品」读取一次作品列表再试'));
  }
  // ④ 页面上能直接保存的媒体
  const media = pickMedia(page, input.extra, allowLoopback);
  if (!media.files.length) {
    throw new CreatorHubError('NO_MEDIA', media.blobOnly
      ? i18nT('这个作品页用的是分段视频流（blob），没有可直接保存的文件；请用平台后台自带的下载功能')
      : i18nT('作品页里没有找到视频或图片地址（可能还没加载出来）：等页面显示完整后点「按当前页面保存」'));
  }
  const pageUrl = info.url || page.url;
  const workTitle = own.proof === 'works' ? (id.works?.items || []).find((w) => w.url && pageKey(w.url) === pageKey(pageUrl))?.title : '';
  return {
    platform: def.id,
    pageUrl,
    workId: info.workId || '',
    key: workKey(def.id, info),
    title: (workTitle || tidyWorkTitle(input.extra.title || page.title) || info.workId || i18nT('作品')).slice(0, 120),
    proof: own.proof,
    kind: media.kind,
    files: media.files,
    notes: media.notes,
  };
}

export async function runLinkDownload(deps: RunDeps, input: RunInput): Promise<LinkDlRecord> {
  const { core } = deps;
  const chk = checkLinkWork(core, input, deps.allowLoopback);
  if (active.size) throw new CreatorHubError('BUSY', i18nT('正在保存另一条作品，等它完成后再来'));
  const { pageUrl, key, title, platform } = chk;
  const media = { kind: chk.kind, files: chk.files, notes: [...chk.notes] };
  const now = deps.now();
  let list = deps.readRecords();
  let rec = input.retryOf ? list.find((r) => r.id === String(input.retryOf) && r.platform === platform) : undefined;
  // 重试时页面已经换成别的作品：不接着写旧记录（断点文件是另一条作品的），按新的一条存
  if (rec && pageKey(rec.url) !== pageKey(pageUrl) && !(rec.workId && rec.workId === chk.workId)) rec = undefined;
  if (!rec && !input.force) {
    const done = list.find((r) => r.state === 'done' && r.platform === platform && (pageKey(r.url) === pageKey(pageUrl) || (!!r.workId && r.workId === chk.workId)) && r.files.every((f) => exists(f.path)));
    if (done) return { ...done, notes: [...(done.notes || []), i18nT('这条作品之前已经保存过，没有重复下载')] };
  }
  const plan: LinkDlFile[] = media.files.map((f, i) => {
    const old = rec?.kind === media.kind ? rec.files.find((x) => x.index === i + 1 && x.kind === f.kind) : undefined;
    return old ? { ...old, error: undefined } : { index: i + 1, kind: f.kind, path: '', bytes: 0, done: false };
  });
  // 保存位置按「设置 → 下载」（按平台分文件夹、日期-标题命名、同名时改名 / 跳过）；重试沿用上次的位置（断点在那里）
  let base = media.kind === 'images' && rec?.dir ? rec.dir : '';
  if (!base && plan.some((f) => !f.path)) {
    const name = `${safeFileName(title, 50)}-${safeFileName(chk.workId || stableId(pageUrl), 40)}`;
    base = core.downloadBase ? core.downloadBase(platform, name) : join(core.downloadDir(), safeFileName(platformLabel(platform), 30), name);
    if (!base) throw new CreatorHubError('EXISTS', i18nT('同名文件已经存在，按「设置 → 下载」的「同名时跳过」没有再存；要再存一份，请把设置改成「自动改名」'));
  }
  rec = {
    id: rec?.id || stableId('linkdl', key, String(now)),
    at: rec?.at || now,
    updatedAt: now,
    platform,
    url: pageUrl,
    workId: chk.workId,
    title,
    kind: media.kind,
    state: 'running',
    files: plan,
    ...(media.kind === 'images' && base ? { dir: base } : {}),
    bytes: 0,
    proof: chk.proof,
    attempts: (rec?.attempts || 0) + 1,
    notes: media.notes,
  };
  const recId = rec.id;
  list = upsertRecord(list, rec);
  deps.writeRecords(list);
  const ctrl = new AbortController();
  active.set(recId, ctrl);
  // 进度事件节流：换文件时立刻发，同一个文件里最多 4 次 / 秒
  let lastEmit = 0;
  let lastIndex = -1;
  const emit = (patch: { index: number; bytes: number; total?: number }) => {
    const t = Date.now();
    if (patch.index === lastIndex && t - lastEmit < 250) return;
    lastEmit = t;
    lastIndex = patch.index;
    deps.emit('library.dl.progress', { id: recId, count: plan.length, ...patch });
  };
  try {
    for (let i = 0; i < plan.length; i += 1) {
      const f = plan[i];
      if (ctrl.signal.aborted) break;
      if (f.done && exists(f.path)) continue;
      f.done = false;
      const src = media.files[i].src;
      const destBase = media.kind === 'images' ? join(base, String(i + 1).padStart(2, '0')) : base;
      if (!f.path && !base) continue;
      emit({ index: i + 1, bytes: 0 });
      try {
        const r = await fetchFile(deps.fetch, {
          url: src,
          ...(f.path ? { dest: f.path } : { destBase }),
          referer: pageUrl,
          accept: f.kind === 'image' ? 'image' : 'video',
          ...(f.total ? { expectedTotal: f.total } : {}),
        }, {
          maxBytes: f.kind === 'image' ? MAX_IMAGE_BYTES : MAX_DOWNLOAD_BYTES,
          signal: ctrl.signal,
          onProgress: (bytes, total) => emit({ index: i + 1, bytes, total }),
        });
        f.path = r.path;
        f.bytes = r.bytes;
        f.total = r.total;
        f.done = true;
      } catch (e) {
        const d = e instanceof DownloadFailed ? e : null;
        if (d?.dest) f.path = d.dest;
        f.bytes = d?.bytes || 0;
        if (d?.total) f.total = d.total;
        f.error = (e as Error)?.message || String(e);
        if (d?.cancelled || ctrl.signal.aborted) break;
      }
      // 每个文件落盘后就记一次：中途关掉应用，下次能接着下
      rec.files = plan;
      rec.updatedAt = deps.now();
      deps.writeRecords(upsertRecord(deps.readRecords(), rec));
    }
    // ⑤ 封面：进本机封面缓存（Z08）；设置里开着「存封面」时，视频旁再放一份 .cover.jpg（K13）
    const firstVideo = plan.find((f) => f.kind === 'video' && f.done);
    if (input.extra.cover && mediaUrlOk(input.extra.cover, deps.allowLoopback) && !ctrl.signal.aborted) {
      const cached = await cacheCover(deps.fetch, input.extra.cover, deps.coversDir, { referer: pageUrl, toJpeg: deps.toJpeg });
      if (cached) {
        deps.setCover(pageKey(pageUrl), cached);
        const saveCover = core.settings().downloadOptions?.saveCover !== false;
        const side = saveCover && firstVideo && media.kind === 'video' ? writeCoverSideFile(firstVideo.path, cached) : '';
        rec.cover = side || cached;
      }
    }
    if (!rec.cover) {
      const firstImage = plan.find((f) => f.kind === 'image' && f.done);
      if (firstImage) {
        rec.cover = firstImage.path;
        deps.setCover(pageKey(pageUrl), firstImage.path);
      }
    }
  } finally {
    active.delete(recId);
  }
  rec.files = plan;
  rec.bytes = plan.reduce((a, f) => a + (f.done ? f.bytes : 0), 0);
  rec.state = recordState(plan);
  const errors = plan.filter((f) => !f.done && f.error).map((f) => (plan.length > 1 ? `#${f.index} ${f.error}` : String(f.error)));
  rec.error = ctrl.signal.aborted ? i18nT('已取消（没下完的部分可以重试接着下）') : errors.length ? errors.slice(0, 3).join(i18nT('；')) : undefined;
  rec.updatedAt = deps.now();
  deps.writeRecords(upsertRecord(deps.readRecords(), rec));
  core.audit('library.dl', `${rec.title} · ${rec.state} · ${rec.files.filter((f) => f.done).length}/${rec.files.length}`, platform);
  if (ctrl.signal.aborted) throw new CreatorHubError('CANCELLED', rec.error || i18nT('已取消'));
  return rec;
}

/** 下载历史的「删除 + 删文件」：只删本工作台保存目录里的文件 */
export function insideRoots(path: string, roots: string[]): boolean {
  const norm = (p: string) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '');
  const f = norm(path);
  return roots.map(norm).some((r) => !!r && (f === r || f.startsWith(`${r}/`)));
}
