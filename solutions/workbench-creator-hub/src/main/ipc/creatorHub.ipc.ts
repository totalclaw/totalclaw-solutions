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
import { BrowserWindow, Notification, app, dialog, safeStorage, session, shell } from 'electron';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import type { WorkbenchIpcDeps } from './workbenchApi';
import { createWorkbenchLlm } from '../services/workbenchLlm';
import { getActiveAccountKey } from '../services/accountScope';
import { CREATOR_PLATFORMS, withLocalBase } from '../../shared/creatorHub/platforms';
import { profileKey } from '../../shared/creatorHub/accounts';
import type { PageCapture } from '../../shared/creatorHub/types';
import { CreatorHubService, DATA_DIR } from '../services/creatorHub/service';
import { downloadMedia } from '../services/creatorHub/download';
import { sendAll, type FetchLike } from '../services/creatorHub/notify';
import { REPORT_SHEETS, diagnosticsSummary, writeDiagnostics, writeReport, type ReportSheet } from '../services/creatorHub/reports';
import { localDate } from '../services/creatorHub/extract';
import type { ActionRegistrar, AreaEnv, AreaRegister } from '../services/creatorHub/core';
import type { HubExt } from '../../shared/creatorHub/types';
import { register as registerLibrary } from '../services/creatorHub/library';
import { register as registerTranscripts } from '../services/creatorHub/transcripts';
import { register as registerRemix } from '../services/creatorHub/remix';
import { register as registerPublishPlus } from '../services/creatorHub/publish';
import { register as registerCollect } from '../services/creatorHub/collect';
import { register as registerInteract } from '../services/creatorHub/interact';
import { register as registerAssistant } from '../services/creatorHub/assistant';
import { register as registerWebhooks } from '../services/creatorHub/webhooks';
import { register as registerAccounts2 } from '../services/creatorHub/accounts2';
import { register as registerInsights } from '../services/creatorHub/insights';
import { register as registerReadSelftest } from '../services/creatorHub/readSelftest';
import { traceRead } from '../services/creatorHub/readTrace';
import { sanitizeCaptureExtras } from '../services/creatorHub/readDiag';

/** 功能区（顺序无关：互相提供的能力是用到时才取） */
const AREAS: Array<[string, AreaRegister]> = [
  ['library', registerLibrary],
  ['transcripts', registerTranscripts],
  ['remix', registerRemix],
  ['publish', registerPublishPlus],
  ['collect', registerCollect],
  ['interact', registerInteract],
  ['assistant', registerAssistant],
  ['webhooks', registerWebhooks],
  ['accounts2', registerAccounts2],
  ['insights', registerInsights],
  ['readcheck', registerReadSelftest],
];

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
export function embeddedBrowserPartition(accountKey: string | null, profile?: string): string {
  const base = `persist:totalclaw-browser-${safeKey(accountKey || 'guest')}`;
  // 同平台后加的账号：宿主独立浏览器档案的分区 = 默认分区 + --p-<档案名>（与 embeddedBrowserTabs.partitionFor 同一规则）
  const prof = profileKey(profile);
  return prof ? `${base}--p-${prof}` : base;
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
    // 读页面的过程事实与页面自己的数据接口原文（读取诊断 / readers 用）
    ...sanitizeCaptureExtras(p),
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
      (url, init) => session.fromPartition(embeddedBrowserPartition(getActiveAccountKey(), req.profile)).fetch(url, init as any),
      req,
    ),
    writeText: (path, text) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text, 'utf8');
    },
    sendNotify: (channels, msg) => sendAll(channels, msg, {
      fetch: ((url, init) => fetch(url, init as any)) as FetchLike,
      desktop: (title, body) => {
        if (Notification.isSupported()) new Notification({ title, body: body.slice(0, 240) }).show();
      },
      now: () => Date.now(),
      allowLoopback: process.env.TOTALCLAW_E2E === '1',
    }),
    seal: safeStorage.isEncryptionAvailable()
      ? { seal: (plain) => safeStorage.encryptString(plain).toString('base64'), open: (sealed) => safeStorage.decryptString(Buffer.from(sealed, 'base64')) }
      : undefined,
    appVersion: (() => { try { return app.getVersion(); } catch { return undefined; } })(),
    baseExists: (dir: string, base: string) => { try { return readdirSync(dir).some((f) => f === base || f.startsWith(`${base}.`)); } catch { return false; } },
    allowLoopbackNotify: process.env.TOTALCLAW_E2E === '1',
  });
  // 上次没跑完 / 没结束的任务收尾：后台任务记「已跳过」（到点由计划重新发起），手动任务标中断；不留排队中挂着
  try { service.recoverTasks(); } catch { /* 任务文件坏了不影响启动 */ }

  const win = (): BrowserWindow | undefined => {
    const w = (deps as any).getMainWindow?.();
    return w && !w.isDestroyed?.() ? w : undefined;
  };
  // 读页面的几个 action（检测登录 / 资料 / 作品 / 评论 / 监控）统一包一层读取诊断（readTrace.ts），其余原样
  const h = (action: string, fn: (p: any) => unknown) => ctx.handle(action, traceRead(action, service, (payload) => fn(payload && typeof payload === 'object' ? payload : {})));

  /** 只允许打开 / 定位本工作台自己的文件（下载目录、数据目录、报表） */
  // 本次启动里用户在系统对话框里亲自选过 / 存到的文件与目录：可以「在文件夹中显示 / 打开」
  const userFiles = new Set<string>();
  const userRoots = new Set<string>();
  const ownFile = (raw: unknown): string => {
    const f = resolve(String(raw || ''));
    const roots = [service.downloadDir(), ctx.dataPath(DATA_DIR), ...userRoots].map((r) => resolve(r));
    if (!userFiles.has(f) && !roots.some((r) => f === r || f.startsWith(r + sep))) throw new Error(i18nT('只能打开本工作台保存的文件'));
    if (!existsSync(f)) throw new Error(i18nT('文件不存在：{p0}', { p0: f }));
    return f;
  };
  const savePath = async (title: string, name: string, ext: string, label: string): Promise<string> => {
    const opts = { title, defaultPath: join(service.downloadDir(), name), filters: [{ name: label, extensions: [ext] }] };
    mkdirSync(service.downloadDir(), { recursive: true });
    const w = win();
    const r = w ? await dialog.showSaveDialog(w, opts) : await dialog.showSaveDialog(opts);
    if (r.canceled || !r.filePath) return '';
    userFiles.add(resolve(r.filePath));
    return r.filePath;
  };
  const stamp = () => `${localDate(Date.now())}-${Date.now() % 100000}`;

  // ── 功能区 ──
  const bootParts = new Map<string, () => unknown>();
  const provided = new Map<string, (...args: any[]) => any>();
  const env: AreaEnv = {
    pickFiles: async (opts) => {
      const o = { title: opts.title, properties: (opts.multi ? ['openFile', 'multiSelections'] : ['openFile']) as Array<'openFile' | 'multiSelections'>, filters: opts.filters };
      const w = win();
      const r = w ? await dialog.showOpenDialog(w, o) : await dialog.showOpenDialog(o);
      if (r.canceled) return [];
      for (const f of r.filePaths) userFiles.add(resolve(f));
      return r.filePaths;
    },
    pickDir: async (title) => {
      const o = { title, properties: ['openDirectory', 'createDirectory'] as Array<'openDirectory' | 'createDirectory'> };
      const w = win();
      const r = w ? await dialog.showOpenDialog(w, o) : await dialog.showOpenDialog(o);
      if (r.canceled || !r.filePaths[0]) return '';
      userRoots.add(resolve(r.filePaths[0]));
      return r.filePaths[0];
    },
    savePath: (title, name, ext, label) => savePath(title, name, ext, label),
    sessionFetch: (url, init) => session.fromPartition(embeddedBrowserPartition(getActiveAccountKey())).fetch(url, init as any),
    emit: (event, payload) => { try { ctx.emit?.(event, payload); } catch { /* 界面没开就算了 */ } },
    bootPart: (name, fn) => { bootParts.set(String(name), fn as () => unknown); },
    provide: (name, fn) => { provided.set(name, fn); },
    use: <T extends (...args: any[]) => any>(name: string) => provided.get(name) as T | undefined,
    dataPath: (rel) => ctx.dataPath(rel),
    reveal: (p) => shell.showItemInFolder(ownFile(p)),
    open: async (p) => { const err = await shell.openPath(ownFile(p)); if (err) throw new Error(err); },
    deps,
    isE2E: process.env.TOTALCLAW_E2E === '1',
    appVersion: (() => { try { return app.getVersion(); } catch { return undefined; } })(),
  };
  const areaActions = new Set<string>();
  for (const [name, reg] of AREAS) {
    const ah: ActionRegistrar = (action, fn) => {
      if (areaActions.has(action)) throw new Error(`creator-hub: duplicate action ${action} (${name})`);
      areaActions.add(action);
      h(action, fn);
    };
    try {
      reg(service, ah, env);
    } catch (e) {
      // 某个功能区坏了不拖垮整个工作台：它的 action 不注册，界面会提示「功能区未就绪」
      (deps as any)?.logger?.warn?.(`[creator-hub] area ${name} failed to register: ${(e as Error)?.message || e}`);
    }
  }
  const bootExt = (): HubExt => {
    const ext: Record<string, unknown> = {};
    for (const [k, fn] of bootParts) {
      try { ext[k] = fn(); } catch { /* 单个摘要出错不影响启动 */ }
    }
    return ext as HubExt;
  };

  h('boot', () => ({ ...service.boot(), ext: bootExt() }));
  h('settings.save', (p) => service.setSettings(p));

  // 账号类 action 都认可选的 accountId（同平台后加的账号）；不给 = 这个平台的默认账号（旧版本的行为）
  h('account.check', (p) => service.checkLogin(p.platform, sanitizePage(p.page), p.accountId));
  h('account.confirm', (p) => service.confirmLogin(p.platform, p.status, p.accountId));
  h('account.profile', (p) => service.setProfile(p.platform, p.url, p.accountId));
  h('account.main', (p) => service.checkMainLogin(p.platform, sanitizePage(p.page), p.accountId));
  // meta / batch：platform 传账号 id（默认账号的 id 就是平台 id）
  h('account.meta', (p) => service.setAccountMeta(p.accountId || p.platform, p.patch || {}));
  h('account.batch', (p) => ({ count: service.batchAccountMeta(p.accounts || p.platforms, p.op || {}) }));
  h('account.retire', (p) => { service.retireAccount(p.accountId || p.platform); return { ok: true }; });
  h('group.save', (p) => service.saveGroup(p));
  h('group.remove', (p) => { service.removeGroup(p.id); return { ok: true }; });
  h('profile.begin', (p) => service.beginProfileRead(p.platform, p.trigger, p.accountId));
  h('profile.ingest', (p) => service.ingestProfile(p.platform, sanitizePage(p.page), p.accountId));
  h('patrol.due', () => service.patrolDue());

  h('risk.probe', (p) => service.riskProbeNow(p.platform, p.accountId));
  h('risk.clear', (p) => service.riskClear(p.platform, p.accountId));

  h('notify.save', (p) => service.saveChannel(p));
  h('notify.remove', (p) => { service.removeChannel(p.id); return { ok: true }; });
  h('notify.test', (p) => service.testNotify(p.id));

  h('task.list', () => ({ items: service.tasks().items.slice(-300) }));
  h('task.upsert', (p) => service.upsertTask(p));
  h('task.cancel', (p) => service.cancelTask(p.id));
  h('task.cancelAll', () => ({ count: service.cancelAllTasks() }));
  h('task.resolve', (p) => service.resolveTask(p.id, p.outcome, p.note));
  h('task.clear', () => ({ count: service.clearFinishedTasks() }));

  h('report.export', async (p) => {
    const sheets = (Array.isArray(p.sheets) ? p.sheets : []).filter((x: string) => (REPORT_SHEETS as readonly string[]).includes(x)) as ReportSheet[];
    const name = `${i18nT('内容运营报表')}-${stamp()}.xlsx`;
    const file = p.pick ? await savePath(i18nT('保存报表'), name, 'xlsx', 'Excel') : join(service.downloadDir(), name);
    if (!file) return { file: '', rows: 0 };
    mkdirSync(dirname(file), { recursive: true });
    const r = writeReport(service.boot(), sheets, file, Date.now(), { platform: p.platform, days: p.days });
    service.audit('report.export', `${sheets.join(',') || 'all'} → ${file}`);
    return r;
  });
  h('config.export', async () => {
    const file = await savePath(i18nT('导出配置'), `${i18nT('内容运营配置')}-${stamp()}.json`, 'json', 'JSON');
    if (!file) return { file: '' };
    writeFileSync(file, JSON.stringify(service.exportConfig(), null, 2), 'utf8');
    service.audit('config.export', file);
    return { file };
  });
  h('config.import', async () => {
    const opts = { title: i18nT('导入配置'), properties: ['openFile'] as Array<'openFile'>, filters: [{ name: 'JSON', extensions: ['json'] }] };
    const w = win();
    const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    if (r.canceled || !r.filePaths[0]) return { cancelled: true };
    let raw: unknown;
    try { raw = JSON.parse(readFileSync(r.filePaths[0], 'utf8')); } catch { throw new Error(i18nT('配置文件不是有效的 JSON')); }
    return service.importConfig(raw);
  });
  h('diag.export', async () => {
    const file = await savePath(i18nT('导出诊断包'), `creator-hub-diagnostics-${stamp()}.zip`, 'zip', 'ZIP');
    if (!file) return { file: '', summary: '' };
    const summary = writeDiagnostics(service.boot(), file, Date.now());
    service.audit('diag.export', file);
    return { file, summary };
  });
  // 只要文字摘要（复制给客服 / 开发排查用），不落盘
  h('diag.summary', () => ({ summary: diagnosticsSummary(service.boot(), Date.now()) }));
  h('audit.list', () => ({ items: service.auditList() }));
  h('diag.clear', (p) => service.pruneHistory(p?.days));
  h('diag.paths', () => ({ dataDir: ctx.dataPath(DATA_DIR), downloadDir: service.downloadDir() }));
  // 运行指标：本工作台各数据文件的大小（只看大小与修改时间，不读内容）
  h('diag.stats', () => {
    const dir = ctx.dataPath(DATA_DIR);
    const files: Array<{ name: string; bytes: number; mtime: number }> = [];
    const walk = (d: string, prefix: string, depth: number) => {
      let names: string[] = [];
      try { names = readdirSync(d); } catch { return; }
      for (const n of names) {
        const full = join(d, n);
        let st: ReturnType<typeof statSync>;
        try { st = statSync(full); } catch { continue; }
        if (st.isDirectory()) {
          if (depth < 2 && n !== 'downloads') walk(full, `${prefix}${n}/`, depth + 1);
          continue;
        }
        files.push({ name: `${prefix}${n}`, bytes: st.size, mtime: st.mtimeMs });
        if (files.length >= 400) return;
      }
    };
    walk(dir, '', 0);
    return { dataDir: dir, files: files.sort((a, b) => b.bytes - a.bytes).slice(0, 60), total: files.reduce((n, f) => n + f.bytes, 0), count: files.length };
  });
  h('file.reveal', (p) => { shell.showItemInFolder(ownFile(p.path)); return { ok: true }; });
  h('file.open', async (p) => { const err = await shell.openPath(ownFile(p.path)); if (err) throw new Error(err); return { ok: true }; });

  h('read.begin', (p) => service.beginRead(p.platform, p.kind, p.trigger, p.accountId));
  h('works.ingest', (p) => service.ingestWorks(p.platform, sanitizePage(p.page), p.batch, p.accountId));
  h('works.export', (p) => ({ path: service.exportWorks(p.platform || undefined) }));

  h('comments.ingest', (p) => service.ingestComments(p.platform, sanitizePage(p.page), p.accountId));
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
  h('publish.update', (p) => service.updatePublish(p.id, p.platform, p.state, p.note, p.accountId));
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

  h('download.work', (p) => service.downloadWork(p.platform, p.workId, sanitizePage(p.page), p.accountId));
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
