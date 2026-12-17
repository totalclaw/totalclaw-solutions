/**
 * 解决方案 · 会议智能管理工作台（主进程 IPC）。docs/meeting-mgmt-workbench.md
 *
 * 一条动作通道 WORKBENCH_MM_INVOKE：{ action, payload } → MeetingMgmtService.dispatch(PC 当前身份, action, payload)；
 * 数据变化 / 处理进度 / 手机页服务状态经 WORKBENCH_MM_EVENT 推给窗口。
 * 只在电脑端的三个动作在这一层处理：
 *   meeting.pickFiles   弹系统选择框 → meeting.upload
 *   voiceprint.import   弹系统选择框选一段录音 → voiceprint.enroll（PC 导入声纹，同一入口）
 *   org.importFile      弹系统选择框选通讯录表格 → org.import
 *   file.open           用系统默认程序打开会议文件（openPathGuarded，不直接 shell.openPath）
 * 模型下载（installMeetingModel）：CDN 直下为主、宿主安装器兜底；「重新下载」只重下 SHA-256 不对的文件，
 * 任何通道失败都不删能用的旧模型（原来 CDN 失败时先 remove 整个模型再走备用通道，备用通道也被墙就两头落空）。
 * 设置里 AI 转写选「agent」时，流水线逐段调 agent 自己的 STT（transcribeWavViaAgent，与语音输入同一条路）；
 * agent 没就绪时流水线回落本机 Whisper。
 * 转写完成 / 失败在这台电脑上弹系统通知（createMeetingDesktopNotifier）：点开唤起主窗口，经方案 SDK 的 navigate
 * 跳到 /workbenches/meeting-mgmt?mmOpen=meeting:<id>，工作台读到参数打开会议详情（不用改 App）。
 * 返回的函数停掉定时提醒、手机页服务和正在跑的流水线（卸载 / 停用时由宿主调用）。
 */
import { existsSync, promises as fsp, statSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import { Notification, dialog, ipcMain, type BrowserWindow, type OpenDialogOptions, type SaveDialogOptions } from 'electron';
import { IPC_CHANNELS } from '@totalclaw/ipc-contracts';
import { t as i18nT } from '@totalclaw/i18n';
import type { MmEvent, MmLink } from '../../shared/meetingMgmt/types';
import type { DesktopNotice } from '../services/meetingMgmt/transcribeNotice';
import type { WorkbenchIpcDeps } from './workbenchApi';
import { openPathGuarded } from '../utils/openPathGuarded';
import { userFacingError } from '../utils/userFacingError';
import { onAppWillQuit } from '../util/quitRegistry';
import { MM_PICK_EXTENSIONS, MeetingMgmtService } from '../services/meetingMgmt/service';
import type { MmOrgAccessHost } from '../services/meetingMgmt/dataScope';
import { WecomClient } from '../services/meetingMgmt/wecom';
import { createWecomRelay, relayEndpointFor } from '../services/meetingMgmt/wecomRelay';
import { createMobileServeTunnel, serveEndpointFor } from '../services/meetingMgmt/mobileServeTunnel';
import { createHash } from 'node:crypto';
import { createMeetingLlm } from '../services/meetingMgmt/llm';
import { configureMeetingPipeline } from '../services/meetingMgmt/pipeline/runtime';
import { downloadMeetingModelFromCdn, quarantineCorruptMeetingModelFiles, type CdnDownloadResult } from '../services/meetingMgmt/setupCheck';
import { MEETING_HOTWORD_ID } from '../services/meetingMgmt/pipeline/hotwordModel';

const VOICE_EXTENSIONS = ['wav', 'mp3', 'm4a', 'aac', 'amr', 'flac', 'ogg', 'opus', 'webm', 'caf', 'aiff', 'wma'];

type ModelProgress = { percent: number | null; line: string };
type InstallerLike = {
  install(id: string, onProgress?: (p: any) => void): Promise<{ ok: boolean; error?: string } | undefined | null>;
};

export interface InstallMeetingModelDeps {
  /** 宿主安装器（HF 镜像 / GitHub 兜底 + 补装运行组件）；没有时只走 CDN */
  installer?: InstallerLike | null;
  download?: (id: string, o: { signal: AbortSignal; force: boolean; onProgress: (p: { percent: number; line: string }) => void }) => Promise<CdnDownloadResult>;
  quarantine?: typeof quarantineCorruptMeetingModelFiles;
  /** 强制重下前停掉占着权重文件句柄的语音输入 worker */
  unload?: (id: string) => Promise<void>;
  logger?: { warn?: (scope: string, msg: string, meta?: Record<string, any>) => void } | null;
}

/**
 * 下载 / 重新下载一个会议语音模型。
 *   1. CDN 直下：重新下载时逐文件核对 SHA-256，只重下坏的；新文件校验通过才替换旧文件；失败 / 取消 / 断网时旧文件原样保留；
 *   2. CDN 不通（被墙 / 断网）且是重新下载：只把确实坏了的文件挪开让安装器补下，完好的不动；安装器也失败就挪回去；
 *   3. 磁盘空间不够：直接报，不再换通道白跑一遍；
 *   4. 最后由安装器核对 / 补装运行组件（sherpa-onnx 等）。
 * 绝不先删整个模型再下载。
 */
export async function installMeetingModel(
  id: string,
  onProgress: (p: ModelProgress) => void,
  signal: AbortSignal,
  opts: { force?: boolean } | undefined,
  d: InstallMeetingModelDeps,
): Promise<{ ok: boolean; error?: string }> {
  const force = !!opts?.force;
  if (force && d.unload) {
    try { await d.unload(id); } catch { /* ignore */ }
    if (signal.aborted) return { ok: false, error: i18nT('下载已取消') };
  }
  const download = d.download ?? ((mid, o) => downloadMeetingModelFromCdn(mid, o));
  const cdn = await download(id, { signal, force, onProgress: (p) => onProgress({ percent: p.percent, line: p.line }) });
  if (signal.aborted) return { ok: false, error: !cdn.ok ? cdn.error : i18nT('下载已取消') };
  if (!cdn.ok && cdn.code === 'disk_full') return { ok: false, error: cdn.error };
  // 热词增强模型是方案自带的固定版本，宿主安装器不认识它（没有备用通道、也不用补运行组件：用的是转写模型已装好的 onnxruntime / kaldi_native_fbank）
  if (id === MEETING_HOTWORD_ID) return cdn.ok ? { ok: true } : { ok: false, error: cdn.error };
  let quarantined: Awaited<ReturnType<typeof quarantineCorruptMeetingModelFiles>> | null = null;
  if (!cdn.ok) {
    d.logger?.warn?.('meeting-mgmt', 'cdn model download failed, falling back to pyPluginInstaller', { id, error: cdn.error, code: cdn.code });
    if (force && d.installer) {
      try {
        quarantined = await (d.quarantine ?? quarantineCorruptMeetingModelFiles)(id);
        if (quarantined.moved.length) onProgress({ percent: null, line: i18nT('已把校验不通过的 {p0} 个模型文件暂时移开，正在从备用通道重新下载…', { p0: quarantined.moved.length }) });
      } catch { quarantined = null; }
    }
  }
  if (!d.installer) return cdn.ok ? { ok: true } : { ok: false, error: cdn.error };
  onProgress({
    percent: cdn.ok ? 99 : null,
    line: cdn.ok ? i18nT('模型已下载，正在核对运行组件…') : i18nT('正在切换备用通道下载…'),
  });
  let r: { ok: boolean; error?: string } | undefined | null;
  try {
    r = await d.installer.install(id, (p: any) => {
      if (p?.line) onProgress({ percent: typeof p.percent === 'number' ? p.percent : null, line: String(p.line).slice(0, 200) });
    });
  } catch (e: any) {
    r = { ok: false, error: userFacingError(e, i18nT('运行组件安装失败')) };
  }
  if (!r?.ok) {
    quarantined?.restore();
    return { ok: false, error: r?.error || (cdn.ok ? i18nT('运行组件安装失败') : cdn.error) };
  }
  quarantined?.discard();
  return { ok: true };
}

/** 工作台路由与方案 id（点系统通知后跳回来用） */
export const MM_SOLUTION_ID = 'workbench-meeting-mgmt';
export const MM_ROUTE = '/workbenches/meeting-mgmt';

/** 点通知后要跳的地址：工作台路由 + ?mmOpen=<kind>:<id>（mmN 每次不同，同一场会议再点也会重新打开） */
export function meetingOpenPath(link: MmLink, nonce: number): string {
  return `${MM_ROUTE}?mmOpen=${encodeURIComponent(`${link.kind}:${link.id}`)}&mmN=${Math.max(0, Math.floor(nonce))}`;
}

/**
 * 在主窗口里执行的跳转脚本：优先用方案 SDK 的 navigate（router.push，宿主 2.0.19 起就有）；
 * 没有 SDK 时改 location.hash（路由是 hash 模式）。路径用 JSON 编码嵌入，不拼接用户内容。
 */
export function meetingOpenScript(path: string): string {
  return `(function(p){try{var s=window.__TOTALCLAW_SDK__;if(s&&typeof s.forSolution==='function'){s.forSolution(${JSON.stringify(MM_SOLUTION_ID)}).navigate(p);return 'sdk';}}catch(e){}location.hash='#'+p;return 'hash';})(${JSON.stringify(path)})`;
}

export interface NotificationLike {
  on(event: 'click' | 'close' | 'failed', fn: (...a: unknown[]) => void): unknown;
  show(): void;
}
export interface MeetingDesktopNotifierDeps {
  isSupported(): boolean;
  create(o: { title: string; body: string }): NotificationLike;
  getWindow(): Pick<BrowserWindow, 'isDestroyed' | 'isMinimized' | 'restore' | 'show' | 'focus' | 'webContents'> | null;
  now?: () => number;
  logger?: { warn?: (scope: string, msg: string, meta?: Record<string, any>) => void } | null;
}

/**
 * 转写完成 / 失败的系统通知：弹在运行方案的这台电脑上；点开唤起主窗口并打开会议详情。
 * 通知对象要留着引用（被回收后 macOS 上点了没反应），点开 / 关掉后放掉，最多留 50 个。
 */
export function createMeetingDesktopNotifier(d: MeetingDesktopNotifierDeps): (n: DesktopNotice) => void {
  const alive = new Set<NotificationLike>();
  const now = d.now ?? Date.now;
  return (n) => {
    if (!d.isSupported()) return;
    const title = String(n.title || '').slice(0, 80);
    const body = String(n.body || '').slice(0, 200);
    const notice = d.create({ title, body });
    if (alive.size >= 50) alive.delete(alive.values().next().value!);
    alive.add(notice);
    notice.on('close', () => { alive.delete(notice); });
    notice.on('failed', () => { alive.delete(notice); });
    notice.on('click', () => {
      alive.delete(notice);
      const w = d.getWindow();
      if (!w || w.isDestroyed()) return;
      try {
        if (w.isMinimized()) w.restore();
        w.show();
        w.focus();
        void w.webContents.executeJavaScript(meetingOpenScript(meetingOpenPath(n.link, now()))).catch((e: Error) => {
          d.logger?.warn?.('meeting-mgmt', 'open meeting from notification failed', { error: e?.message });
        });
      } catch (e) {
        d.logger?.warn?.('meeting-mgmt', 'open meeting from notification failed', { error: (e as Error)?.message });
      }
    });
    notice.show();
  };
}

/**
 * 宿主的组织工作台权限（ctx.host.orgAccess；2.0.34 之后的 App 才有）→ 本工作台用的形状。
 * 没有、形状对不上 → undefined：不按组织数据范围限制，和原来一样（老版本 App 照常能用这个方案包）。
 */
function orgAccessFrom(ctx: unknown): MmOrgAccessHost | undefined {
  const oa = (ctx as { host?: { orgAccess?: any } } | undefined)?.host?.orgAccess;
  if (!oa || typeof oa.mine !== 'function' || typeof oa.members !== 'function') return undefined;
  return {
    mine: () => oa.mine() ?? null,
    members: () => oa.members() ?? null,
    refresh: async (opts) => { if (typeof oa.refresh === 'function') await oa.refresh(opts); },
    // 2.11.0（App 2.0.37 起）：企业微信组织架构传到组织；老 App 没有就不给（服务里按没有处理）
    ...(typeof oa.uploadWecomDirectory === 'function' ? { uploadWecomDirectory: (dir: Parameters<NonNullable<MmOrgAccessHost['uploadWecomDirectory']>>[0]) => oa.uploadWecomDirectory(dir) } : {}),
    // 2.12.0（App 2.0.38 起）：企业管理里统一配置的企业微信；三个都有才给（老 App 没有，照旧用本机配置）
    ...(typeof oa.wecomApp === 'function' && typeof oa.wecomConfig === 'function' && typeof oa.pullWecomDirectory === 'function' ? {
      wecomApp: () => oa.wecomApp() ?? null,
      wecomConfig: () => oa.wecomConfig(),
      pullWecomDirectory: () => oa.pullWecomDirectory(),
    } : {}),
  };
}

/** ctx：方案运行时给的上下文（内置时代没有这个参数）；只从里面取宿主的可选能力 */
export function registerMeetingMgmtHandlers(deps: WorkbenchIpcDeps, ctx?: unknown): () => void {
  const logger = deps.logger;
  const orgAccess = orgAccessFrom(ctx);
  const win = (): BrowserWindow | null => deps.getMainWindow?.() ?? null;
  const emit = (ev: MmEvent): void => {
    try { win()?.webContents.send(IPC_CHANNELS.WORKBENCH_MM_EVENT, ev); } catch { /* 窗口已关 */ }
  };
  configureMeetingPipeline({
    agentTranscribe: async (wavBase64) => {
      const [{ transcribeWavViaAgent }, { QiyeApiClient }] = await Promise.all([import('../services/localAsr'), import('../services/qiyeApiClient')]);
      const proc = deps.qiyeApiProc;
      const client = proc && proc.getStatus() === 'ready'
        ? new QiyeApiClient({ baseUrl: proc.getBaseUrl(), getBearerToken: () => proc.getBearerToken(), defaultTimeoutMs: 180_000 })
        : null;
      return transcribeWavViaAgent(wavBase64, client);
    },
  });
  const desktopNotify = createMeetingDesktopNotifier({
    isSupported: () => { try { return Notification.isSupported(); } catch { return false; } },
    create: (o) => new Notification(o) as unknown as NotificationLike,
    getWindow: win,
    logger,
  });
  // 企业微信出口：直连被企微以「出口 IP 不在企业可信 IP 里」拒绝时，改从泰途转发服务器出去（wecomRelay.ts）。
  // 转发服务器凭应用当前登录的账号认人；令牌几秒内不重复读（同步通讯录一次几百个请求）。
  const authBase = ((): string => { try { return String(deps.serviceAuth?.getApiBaseUrl?.() || ''); } catch { return ''; } })();
  const relayEndpoint = relayEndpointFor(process.env, authBase);
  let tokenAt = 0;
  let tokenNow = '';
  const accountToken = (): string => {
    if (Date.now() - tokenAt > 3000) {
      tokenAt = Date.now();
      try { tokenNow = String(deps.serviceAuth?.readSession?.()?.accessToken || ''); } catch { tokenNow = ''; }
    }
    return tokenNow;
  };
  const wecomRelay = relayEndpoint ? createWecomRelay({
    endpoint: relayEndpoint,
    getToken: accountToken,
    refreshToken: async () => {
      const auth = deps.serviceAuth;
      if (typeof auth?.tryRefreshAndMe !== 'function') return '';
      const session = await auth.tryRefreshAndMe({ forceTokenRefresh: true });
      tokenAt = 0;
      return String(session?.accessToken || '');
    },
  }) : null;
  const refreshAccountToken = async (): Promise<string> => {
    const auth = deps.serviceAuth;
    if (typeof auth?.tryRefreshAndMe !== 'function') return '';
    const session = await auth.tryRefreshAndMe({ forceTokenRefresh: true });
    tokenAt = 0;
    return String(session?.accessToken || '');
  };
  // 手机页自动外网地址（2.12.2）：手机页服务开着时连到泰途转发服务器，拿到这台电脑固定的 https 地址；
  // 和企业微信出口一样凭应用当前登录的账号认人，只对泰途自己的账号服务开（私有化部署不连）
  const serveEndpoint = serveEndpointFor(process.env, authBase);
  const serveTunnel = serveEndpoint ? {
    create: (o: { deviceId: string; localPort(): number | null; onChange(s: import('../services/meetingMgmt/mobileServeTunnel').MobileServeStatus): void }) => createMobileServeTunnel({
      endpoint: serveEndpoint,
      getToken: accountToken,
      refreshToken: refreshAccountToken,
      deviceId: o.deviceId,
      localPort: o.localPort,
      onChange: o.onChange,
      log: (msg, meta) => logger?.warn?.('meeting-mgmt', msg, meta),
    }),
    account: (): string => {
      try {
        const id = String(deps.serviceAuth?.readSession?.()?.user?.id || '');
        return id ? createHash('sha256').update(id).digest('hex').slice(0, 24) : '';
      } catch { return ''; }
    },
  } : null;
  const service = new MeetingMgmtService({
    llm: createMeetingLlm(deps),
    emit,
    logger,
    ext: {
      createWecom: (cfg) => new WecomClient(cfg, undefined, { relay: wecomRelay, log: (msg, meta) => logger?.warn?.('meeting-mgmt', msg, meta) }),
      wecomRelayInfo: async () => ({
        enabled: !!wecomRelay,
        ips: wecomRelay ? await wecomRelay.refreshIps() : [],
        signedIn: !!wecomRelay?.ready(),
      }),
      desktopNotify,
      installModel: (id, onProgress, signal, opts) => installMeetingModel(id, onProgress, signal, opts, {
        installer: deps.pyPluginInstaller ?? null,
        logger,
        unload: async (mid) => {
          const { unloadLocalAsrModel } = await import('../services/localAsr');
          await unloadLocalAsrModel(mid);
        },
      }),
      ...(orgAccess ? { orgAccess } : {}),
      ...(serveTunnel ? { serveTunnel } : {}),
    },
  });
  service.startBackground();

  const pick = async (opts: OpenDialogOptions): Promise<string[]> => {
    const w = win();
    const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    return r.canceled ? [] : r.filePaths;
  };
  const pickSave = async (opts: SaveDialogOptions): Promise<string | null> => {
    const w = win();
    const r = w ? await dialog.showSaveDialog(w, opts) : await dialog.showSaveDialog(opts);
    return r.canceled || !r.filePath ? null : r.filePath;
  };

  const handlers: Record<string, (payload: any) => Promise<unknown>> = {
    'meeting.pickFiles': async (p) => {
      const paths = await pick({
        title: i18nT('选择会议录音、录屏或文字记录'),
        properties: ['openFile', 'multiSelections'],
        filters: [{ name: i18nT('会议文件'), extensions: MM_PICK_EXTENSIONS }, { name: i18nT('所有文件'), extensions: ['*'] }],
      });
      if (!paths.length) return null;
      return service.dispatchPc('meeting.upload', { id: p?.id, paths });
    },
    'voiceprint.import': async (p) => {
      const paths = await pick({
        title: i18nT('选择一段 10~15 秒的本人录音'),
        properties: ['openFile'],
        filters: [{ name: i18nT('录音'), extensions: VOICE_EXTENSIONS }, { name: i18nT('所有文件'), extensions: ['*'] }],
      });
      if (!paths.length) return null;
      return service.dispatchPc('voiceprint.enroll', { personId: p?.personId, path: paths[0], consent: p?.consent === true, ...(typeof p?.autoLearn === 'boolean' ? { autoLearn: p.autoLearn } : {}) });
    },
    'org.importFile': async () => {
      const paths = await pick({
        title: i18nT('选择通讯录表格（企微后台「通讯录 → 导出成员」导出的文件）'),
        properties: ['openFile'],
        filters: [{ name: i18nT('表格'), extensions: ['xlsx', 'xls', 'csv'] }, { name: i18nT('所有文件'), extensions: ['*'] }],
      });
      if (!paths.length) return null;
      return service.dispatchPc('org.import', { path: paths[0] });
    },
    /** 进展附件（2.1.0）：弹选择框选文件（多选），只回文件名和大小给界面显示，路径提交进展时带上 */
    'task.pickAttachments': async () => {
      const paths = await pick({ title: i18nT('选择要附上的文件'), properties: ['openFile', 'multiSelections'] });
      return paths.map((path) => {
        let size = 0;
        try { size = statSync(path).size; } catch { /* 选完又被删了：提交时会报 */ }
        return { path, name: basename(path), size, image: /\.(png|jpe?g|gif|webp|bmp)$/i.test(path) };
      });
    },
    /** 用本机程序打开进展附件（只开这个任务附件目录里的文件，看得到任务的人才能开） */
    'task.attachment.open': async (p) => {
      const info = await service.dispatchPc('task.attachment', p) as { path: string };
      const err = await openPathGuarded(info.path);
      if (err) throw new Error(i18nT('打开文件失败：{p0}', { p0: err }));
      return true;
    },
    /** 进展附件里的图片缩略图（只给图片，且不超过 8MB；界面用 data: 地址显示） */
    'task.attachment.preview': async (p) => {
      const info = await service.dispatchPc('task.attachment', p) as { path: string; kind: string; size: number };
      if (info.kind !== 'image' || info.size > 8 * 1024 * 1024) return null;
      const ext = extname(info.path).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : ext === '.gif' ? 'image/gif' : ext === '.webp' ? 'image/webp' : ext === '.bmp' ? 'image/bmp' : 'image/jpeg';
      return `data:${mime};base64,${(await fsp.readFile(info.path)).toString('base64')}`;
    },
    'file.open': async (p) => {
      const path = service.resolveMeetingFile(service.pcActorId(), p);
      const err = await openPathGuarded(path);
      if (err) throw new Error(i18nT('打开文件失败：{p0}', { p0: err }));
      return true;
    },
    'meeting.exportAudio': async (p) => {
      const src = service.resolveMeetingAudioExport(service.pcActorId(), p);
      const ext = extname(src.defaultName).replace(/^\./, '').toLowerCase();
      const dest = await pickSave({
        title: i18nT('导出会议录音'),
        defaultPath: src.defaultName,
        filters: [
          ...(ext ? [{ name: ext.toUpperCase(), extensions: [ext] }] : []),
          { name: i18nT('所有文件'), extensions: ['*'] },
        ],
      });
      if (!dest) return null;
      const sameFile = (): boolean => {
        if (resolve(src.path) === resolve(dest)) return true;
        if (!existsSync(dest)) return false;
        try {
          const a = statSync(src.path);
          const b = statSync(dest);
          return a.ino > 0 && a.ino === b.ino && a.dev === b.dev;
        } catch { return false; }
      };
      if (!sameFile()) await fsp.copyFile(src.path, dest);
      return { path: dest, name: basename(dest) };
    },
    /**
     * 按发言导出（2.0.13）：{ id, segmentIds, withText? } → 算计划 → 弹保存框（默认「会议名_发言人_起止时间.wav」）→ 截取拼接 → 可选同名 .txt。
     * 取消返回 null；不允许把导出文件存成会议自己的录音文件（会被覆盖）。
     */
    'meeting.exportClips': async (p) => {
      const plan = await service.prepareClipExport(service.pcActorId(), p);
      const dest = await pickSave({
        title: plan.segments > 1 ? i18nT('导出所选发言的录音') : i18nT('导出这段发言的录音'),
        defaultPath: `${plan.defaultName}.wav`,
        filters: [{ name: 'WAV', extensions: ['wav'] }, { name: i18nT('所有文件'), extensions: ['*'] }],
      });
      if (!dest) return null;
      const out = resolve(dest);
      const own = [...(plan.sources || []).map((x) => x.path).filter(Boolean), plan.wav16k || ''].filter(Boolean).map((x) => resolve(x));
      if (own.includes(out)) throw new Error(i18nT('不能存成会议自己的录音文件，请换一个文件名'));
      const r = await service.renderClipExport(plan, out, p?.withText === true);
      return { ...r, name: basename(r.path), ...(r.textPath ? { textName: basename(r.textPath) } : {}) };
    },
  };

  ipcMain.handle(IPC_CHANNELS.WORKBENCH_MM_INVOKE, async (_e, req: { action: string; payload?: unknown }) => {
    const action = String(req?.action || '');
    const payload = req?.payload ?? {};
    try {
      const h = Object.hasOwn(handlers, action) ? handlers[action] : undefined;
      return h ? await h(payload) : await service.dispatchPc(action, payload);
    } catch (error) {
      logger?.warn?.('meeting-mgmt', `${action} failed`, { error: (error as Error)?.message });
      throw new Error(userFacingError(error));
    }
  });

  let stopped = false;
  const stop = (): void => {
    if (stopped) return;
    stopped = true;
    void service.stop();
    wecomRelay?.close();
  };
  const offQuit = onAppWillQuit('meeting-mgmt', stop, { once: true });
  // 卸载 / 停用时由宿主调用（宿主只撤 IPC 通道，后台任务要自己停）
  return () => { offQuit(); stop(); };
}
