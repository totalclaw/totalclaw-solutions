/**
 * 多平台内容运营工作台（workbench-creator-hub）主进程入口。
 *
 * 动态方案（hostApi 2）：界面经宿主共用的 solution-rt:invoke 通道调这里用 ctx.handle 注册的 action，
 * 不新增 App 侧 IPC 通道 / preload / ipc-map 条目。
 *
 * ⚠ 需要 ctx：宿主 activate(ctx) 时要把 ctx 作为第二个参数传进来（registerCreatorHubHandlers(ctx.host.deps, ctx)）。
 * qiye-app 的 scripts/solutions-build.mjs 目前只传 ctx.host.deps，用它重建本方案会在激活时报下面那条错 ——
 * 需要把那一行改成 `${fn}(ctx.host.deps, ctx)`（对只接一个参数的存量方案无影响），见 docs/creator-hub-workbench.md。
 *
 * 浏览器读页面在渲染层（用户本人登录的内置浏览器 / 外部 Chrome）；这里只做频率闸门、风控即停、模型整理 + 原文核对、
 * 本机存储与作品下载。数据只在本机账号目录 creator-hub/。
 */
import { BrowserWindow, dialog, session } from 'electron';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import type { WorkbenchIpcDeps } from './workbenchApi';
import { createWorkbenchLlm } from '../services/workbenchLlm';
import { getActiveAccountKey } from '../services/accountScope';
import { CREATOR_PLATFORMS, withLocalBase } from '../../shared/creatorHub/platforms';
import type { PageCapture } from '../../shared/creatorHub/types';
import { CreatorHubService, DATA_DIR } from '../services/creatorHub/service';
import { downloadMedia } from '../services/creatorHub/download';

/** 宿主 SolutionContext 里本方案用到的部分 */
export interface CreatorHubCtx {
  handle(action: string, fn: (payload: any) => unknown): void;
  readJson<T>(rel: string, fallback?: T): T;
  writeJson(rel: string, value: unknown): void;
  dataPath(rel: string): string;
  emit?(event: string, payload?: unknown): void;
}

/** 与 main/services/embeddedBrowserTabs.ts 的 safeKey 同一规则：内置浏览器分区 = persist:totalclaw-browser-<账号> */
function safeKey(raw: string): string {
  return (raw || 'guest').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'guest';
}
export function embeddedBrowserPartition(accountKey: string | null): string {
  return `persist:totalclaw-browser-${safeKey(accountKey || 'guest')}`;
}

const TEXT_LIMIT = 60_000;
/** 渲染层传来的页面：只留字符串字段并限长 */
export function sanitizePage(raw: unknown): PageCapture {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || '').slice(0, 2000),
    title: String(p.title || '').slice(0, 300),
    text: String(p.text || '').slice(0, TEXT_LIMIT),
    links: links
      .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
      .slice(0, 200)
      .map(([t, h]) => [String(t || '').slice(0, 200), String(h || '').slice(0, 2000)] as [string, string]),
    media: (Array.isArray(p.media) ? p.media : []).slice(0, 10).map((u) => String(u || '').slice(0, 4000)),
  };
}

/** E2E：TOTALCLAW_E2E=1 且给了回环地址时，平台地址换成本机假页面（生产永远是真实地址） */
function platformsForRun() {
  const base = process.env.TOTALCLAW_E2E === '1' ? String(process.env.TOTALCLAW_E2E_CREATOR_HUB_BASE || '') : '';
  return /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(base) ? withLocalBase(CREATOR_PLATFORMS, base) : CREATOR_PLATFORMS.map((p) => ({ ...p }));
}

export function registerCreatorHubHandlers(deps: WorkbenchIpcDeps, ctx?: CreatorHubCtx): () => void {
  if (!ctx || typeof ctx.handle !== 'function') {
    throw new Error(i18nT('多平台内容运营工作台需要宿主传入方案上下文（ctx），请用支持的构建脚本重建方案包'));
  }
  const wl = createWorkbenchLlm(deps, { logTag: 'creator-hub', moduleModel: () => '' });
  const service = new CreatorHubService({
    io: {
      read: (rel, fallback) => ctx.readJson(rel, fallback),
      write: (rel, value) => ctx.writeJson(rel, value),
      dataPath: (rel) => ctx.dataPath(rel),
    },
    llm: async (module, prompt, timeoutMs) => (await wl.llm(module, prompt, timeoutMs)).text,
    platforms: platformsForRun,
    download: (req) => downloadMedia(
      (url, init) => session.fromPartition(embeddedBrowserPartition(getActiveAccountKey())).fetch(url, init as any),
      req,
    ),
    writeText: (path, text) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text, 'utf8');
    },
  });

  const win = (): BrowserWindow | undefined => {
    const w = (deps as any).getMainWindow?.();
    return w && !w.isDestroyed?.() ? w : undefined;
  };
  const h = (action: string, fn: (p: any) => unknown) => ctx.handle(action, (payload) => fn(payload && typeof payload === 'object' ? payload : {}));

  h('boot', () => service.boot());
  h('settings.save', (p) => service.setSettings({ replyPersona: p.replyPersona, downloadDir: p.downloadDir }));

  h('account.check', (p) => service.checkLogin(p.platform, sanitizePage(p.page)));
  h('account.confirm', (p) => service.confirmLogin(p.platform, p.status));
  h('account.profile', (p) => service.setProfile(p.platform, p.url));

  h('read.begin', (p) => service.beginRead(p.platform, p.kind));
  h('works.ingest', (p) => service.ingestWorks(p.platform, sanitizePage(p.page)));
  h('works.export', (p) => ({ path: service.exportWorks(p.platform || undefined) }));

  h('comments.ingest', (p) => service.ingestComments(p.platform, sanitizePage(p.page)));
  h('comments.draft', (p) => service.draftReplies(p.ids, p.persona));
  h('comments.update', (p) => service.updateComment(p.id, { status: p.status, final: p.final }));

  h('monitor.save', (p) => service.saveMonitor(p));
  h('monitor.remove', (p) => { service.removeMonitor(p.id); return { ok: true }; });
  h('monitor.due', () => service.dueMonitors());
  h('monitor.begin', (p) => service.beginMonitor(p.id, p.trigger));
  h('monitor.ingest', (p) => service.ingestMonitor(p.id, sanitizePage(p.page)));
  h('monitor.fail', (p) => service.failMonitor(p.id, p.error));
  h('monitor.resume', (p) => service.resumeMonitor(p.id));

  h('publish.captions', (p) => service.suggestCaptions(p.title, p.brief, p.platforms));
  h('publish.record', (p) => service.recordPublish(p));
  h('publish.update', (p) => service.updatePublish(p.id, p.platform, p.state, p.note));
  h('media.pick', async () => {
    const opts = {
      title: i18nT('选择要发布的视频'),
      properties: ['openFile'] as Array<'openFile'>,
      filters: [{ name: i18nT('视频'), extensions: ['mp4', 'mov', 'm4v', 'webm'] }],
    };
    const w = win();
    const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    return { path: r.canceled ? '' : r.filePaths[0] || '' };
  });

  h('download.work', (p) => service.downloadWork(p.platform, p.workId, sanitizePage(p.page)));
  h('download.ensureDir', () => {
    const dir = service.downloadDir();
    mkdirSync(dir, { recursive: true });
    return { dir };
  });
  h('download.pickDir', async () => {
    const opts = { title: i18nT('选择作品保存位置'), properties: ['openDirectory', 'createDirectory'] as Array<'openDirectory' | 'createDirectory'> };
    const w = win();
    const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    if (r.canceled || !r.filePaths[0]) return { dir: service.downloadDir(), changed: false };
    service.setSettings({ downloadDir: r.filePaths[0] });
    return { dir: service.downloadDir(), changed: true };
  });

  deps.logger?.info?.('creator-hub', 'registered', { dataDir: DATA_DIR });
  return () => { /* 没有定时器 / 子进程：自动检查只在界面打开时由界面驱动 */ };
}
