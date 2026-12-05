/**
 * 会议处理 worker 进程池：起 N 个 Python 进程（每个常驻转写模型 + CAM++），按批分发切片、逐片回收结果。
 *
 * - 批按「累计音频 ≤ 90 秒或 ≤ 12 片」打包（实测一批 12 片比逐片快约 3 倍），谁空闲谁领下一批：长短不一的切片也能均匀摊开，进度粒度也细。
 * - 失败处理（2026-12-01 重写，原来一批坏片 / 一个进程连挂两次就让整场会议失败）：
 *   · 一批失败（进程崩溃 / 超时 / 内存不足 / Python 报错）→ 还没回来的片拆成单片重排；单片仍失败（崩溃类再给一次新进程）
 *     → 这一片带 asrError / embError + failKind 返回，不拖垮整场会议；
 *   · 进程死掉后用更小的批、更少的线程重起；内存不足（oom / 被系统杀）再减并行进程数 —— 降级而不是原样重复 OOM；
 *   · 进程起不来（模型文件坏 / 运行组件缺）立刻报错交给自动修复；连续崩溃且一片都没处理成（系统性问题）停下报错。
 * - 进程失败一律抛 MeetingWorkerError：kind / reason / exitCode / signal / stderrTail + 按 kind 给的大白话说明（不靠匹配界面文案）。
 * - 取消：杀掉全部进程，抛「处理已取消」。
 */
import { spawn, type ChildProcessWithoutNullStreams } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, renameSync, statSync, unlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { createChunkDecoder } from '@totalclaw/node-runtime';
import { t as i18nT } from '@totalclaw/i18n';
import { MEETING_WORKER_PY } from './worker.py';
import { abortError } from './audio';

let cachedWorkerScript: string | null = null;
/**
 * 把 worker 脚本落到临时 .py 文件再传给 Python：避免在 Windows 上通过 `-c <18KB 多行脚本>` 触发命令行转义 / 长度 / 安全软件拦截问题。
 * 写临时目录失败时返回 null，回落 `-c`。
 */
function ensureWorkerScriptFile(): string | null {
  try {
    const expected = Buffer.byteLength(MEETING_WORKER_PY, 'utf8');
    if (cachedWorkerScript && existsSync(cachedWorkerScript) && statSync(cachedWorkerScript).size === expected) {
      return cachedWorkerScript;
    }
    const hash = createHash('sha256').update(MEETING_WORKER_PY).digest('hex').slice(0, 12);
    const file = join(tmpdir(), `tc-mm-worker-${hash}.py`);
    if (!existsSync(file) || statSync(file).size !== expected) {
      const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
      writeFileSync(tmp, MEETING_WORKER_PY, 'utf8');
      try {
        renameSync(tmp, file);
      } catch {
        try { unlinkSync(tmp); } catch { /* ignore */ }
        if (!existsSync(file) || statSync(file).size !== expected) writeFileSync(file, MEETING_WORKER_PY, 'utf8');
      }
    }
    cachedWorkerScript = file;
    return file;
  } catch {
    return null;
  }
}

// ─── 失败分类 ────────────────────────────────────────────────────────────────

/**
 * 进程失败的类别（给调用方做决定用，不要去匹配 message 文字）：
 *   native_crash   原生扩展崩溃（访问冲突 / 段错误 / 栈溢出 / 非法指令…）
 *   oom            内存不足（MemoryError / bad_alloc / STATUS_NO_MEMORY / 分页文件太小）
 *   killed         被系统或别的程序强制结束（POSIX 上 SIGKILL 多半是内存不足被杀）
 *   load_failed    起不来：解释器找不到 / 没权限 / 缺 DLL / 模型文件坏 / numpy 坏 / 模型没加载上
 *   missing_module 运行组件没装（No module named 'sherpa_onnx' 等）
 *   timeout        加载或处理超时（被我们杀掉）
 *   exited         其它退出（含 Python 处理某个请求时报错、我们自己停掉的进程）
 */
export type WorkerErrorKind = 'native_crash' | 'oom' | 'killed' | 'load_failed' | 'missing_module' | 'timeout' | 'exited';
/** 同一 kind 下更细的原因（决定能不能靠重新下载修好） */
export type WorkerErrorReason =
  | 'spawn_enoent' | 'spawn_eacces' | 'dll_missing' | 'cpu_unsupported' | 'model_file' | 'numpy'
  | 'asr_not_loaded' | 'emb_not_loaded' | 'io_error' | 'oom_suspected' | 'request_error' | 'killed_by_host';
export type WorkerPhase = 'start' | 'run';

export class MeetingWorkerError extends Error {
  readonly kind: WorkerErrorKind;
  readonly reason?: WorkerErrorReason;
  /** start = 加载模型阶段（还没就绪）；run = 就绪之后处理录音时 */
  readonly phase: WorkerPhase;
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  /** stderr 最后 2000 字（含 faulthandler 打出的 Python 调用栈） */
  readonly stderrTail: string;
  /** 完整诊断（退出码 / 信号 / 解释器路径 / stderr），进处理日志和主进程日志 */
  detail: string;
  constructor(message: string, init: {
    kind: WorkerErrorKind; reason?: WorkerErrorReason; phase: WorkerPhase;
    exitCode?: number | null; signal?: NodeJS.Signals | null; stderrTail?: string; detail?: string;
  }) {
    super(message);
    this.name = 'MeetingWorkerError';
    this.kind = init.kind;
    if (init.reason) this.reason = init.reason;
    this.phase = init.phase;
    this.exitCode = init.exitCode ?? null;
    this.signal = init.signal ?? null;
    this.stderrTail = init.stderrTail ?? '';
    this.detail = init.detail ?? '';
  }
}

export function isMeetingWorkerError(e: unknown): e is MeetingWorkerError {
  return e instanceof MeetingWorkerError
    || (!!e && typeof e === 'object' && (e as { name?: unknown }).name === 'MeetingWorkerError' && typeof (e as { kind?: unknown }).kind === 'string');
}

/**
 * 本地转写失败时该走哪种自动修复（service.ts 的 repairLocalAsr）；null = 重新下载修不好（缺 VC++ / 内存 / 指令集 / 超时…）。
 *   missing_module                → runtime（补装运行组件）
 *   load_failed + model_file      → redownload（强制重下 = 逐文件核对 SHA-256，只重下坏的）
 *   load_failed + asr/emb 没加载上 → verify_redownload（原因不明，先核对 SHA-256 再说）
 *   native_crash（指令集 / 读盘错误除外）→ verify_redownload
 */
export function localAsrRepairMode(e: unknown): 'runtime' | 'redownload' | 'verify_redownload' | null {
  if (!isMeetingWorkerError(e)) return null;
  if (e.kind === 'missing_module') return 'runtime';
  if (e.kind === 'load_failed') {
    if (e.reason === 'model_file') return 'redownload';
    if (e.reason === 'asr_not_loaded' || e.reason === 'emb_not_loaded') return 'verify_redownload';
    return null;
  }
  if (e.kind === 'native_crash') return e.reason === 'cpu_unsupported' || e.reason === 'io_error' ? null : 'verify_redownload';
  return null;
}

export interface WorkerStartFailureInfo {
  err?: NodeJS.ErrnoException;
  code?: number | null;
  signal?: NodeJS.Signals | null;
  stderr?: string;
  python?: string;
}

export interface WorkerFailureInfo extends WorkerStartFailureInfo {
  phase?: WorkerPhase;
  /** 我们自己停掉的进程（取消 / 收尾 / 报错后清理） */
  killedByHost?: boolean;
  /** 超时被我们杀掉 */
  timedOut?: boolean;
  timeoutMs?: number;
  /** worker 自报的错误码（ready:false 的 code、asrCode / embCode） */
  pyCode?: string | null;
  /** worker 自报的错误文字（Python 英文原文，只进 detail） */
  pyError?: string | null;
  /** 只用来分类的 stderr：运行阶段只看就绪之后的输出，加载期的告警不算；缺省用 stderr */
  classifyStderr?: string;
}

// 这些正则只匹配 Python / onnxruntime / 操作系统自己的输出（英文，或 Windows 本地化的系统加载器报错），不匹配我们的界面文案
const DLL_RE = /DLL load failed|vcruntime|msvcp|api-ms-win|0xc0000135|找不到指定的模块|无法定位程序输入点/i;
const OOM_RE = /out of memory|bad_alloc|MemoryError|Cannot allocate memory|paging file is too small|页面文件太小|Failed to allocate memory/i;
const MODEL_FILE_RE = /does not exist|no such file|failed to open|unable to open|ReadFile|InvalidProtobuf|Protobuf parsing failed|model file missing or empty|model\.int8\.onnx|encoder\.int8\.onnx|tokens\.txt/i;
const MISSING_MODULE_RE = /No module named '?[\w.]+/;
const FATAL_RE = /Fatal Python error|Segmentation fault|Windows fatal exception|access violation|Bus error/i;

const NT_DLL = new Set([0xC0000135, 0xC0000139, 0xC000007B]);
const NT_ILLEGAL_INSTRUCTION = 0xC000001D;
const NT_NO_MEMORY = new Set([0xC0000017, 0xC000012D]);
const NT_IN_PAGE_ERROR = 0xC0000006;
const NT_CRASH = new Set([0xC0000005, 0xC0000409, 0xC00000FD, 0xC0000374, 0xC0000420, 0xE06D7363, 0x80000003, 0xC0000094, 0xC0000096, 0xC000008E]);
const CRASH_SIGNALS = new Set<string>(['SIGSEGV', 'SIGABRT', 'SIGFPE', 'SIGTRAP', 'SIGSYS']);
const TERM_SIGNALS = new Set<string>(['SIGTERM', 'SIGINT', 'SIGHUP', 'SIGQUIT']);

type Classified = { kind: WorkerErrorKind; reason?: WorkerErrorReason };

function kindFromPyCode(code: string | null | undefined): Classified | null {
  switch (code) {
    case 'missing_module': return { kind: 'missing_module' };
    case 'model_file': return { kind: 'load_failed', reason: 'model_file' };
    case 'dll_missing': return { kind: 'load_failed', reason: 'dll_missing' };
    case 'numpy': return { kind: 'load_failed', reason: 'numpy' };
    case 'oom': return { kind: 'oom' };
    case 'load_failed': return { kind: 'load_failed' };
    default: return null;
  }
}

/** 旧 worker（没有错误码）报的加载失败：按 Python 的英文原文分类 */
function kindFromPyText(text: string | null | undefined): Classified | null {
  const s = String(text || '');
  if (!s) return null;
  if (DLL_RE.test(s)) return { kind: 'load_failed', reason: 'dll_missing' };
  if (/numpy unavailable/.test(s)) return { kind: 'load_failed', reason: 'numpy' };
  if (OOM_RE.test(s)) return { kind: 'oom' };
  if (MISSING_MODULE_RE.test(s)) return { kind: 'missing_module' };
  if (MODEL_FILE_RE.test(s) || /FileNotFoundError|model not cached/.test(s)) return { kind: 'load_failed', reason: 'model_file' };
  return null;
}

const u32Of = (code: number | null): number | null => (code !== null && (code < 0 || code >= 0x80000000) ? (code >>> 0) : null);
const hexOf = (u32: number | null): string | null => (u32 !== null ? `0x${u32.toString(16).toUpperCase().padStart(8, '0')}` : null);

/** 进程失败分类：只看 spawn 错误码、退出码、信号、worker 自报的错误码和工具 / 系统输出，不看界面文案。 */
export function classifyWorkerFailure(info: WorkerFailureInfo): Classified {
  const errCode = info.err?.code;
  if (errCode === 'ENOENT') return { kind: 'load_failed', reason: 'spawn_enoent' };
  if (errCode === 'EACCES' || errCode === 'EPERM') return { kind: 'load_failed', reason: 'spawn_eacces' };
  if (errCode === 'ENOMEM') return { kind: 'oom' };
  if (info.timedOut) return { kind: 'timeout' };
  const phase = info.phase ?? 'start';
  if (phase === 'start') {
    const py = kindFromPyCode(info.pyCode) ?? kindFromPyText(info.pyError);
    if (py) return py;
  }
  if (info.killedByHost) return { kind: 'exited', reason: 'killed_by_host' };
  const code = typeof info.code === 'number' ? info.code : null;
  const u32 = u32Of(code);
  const signal = info.signal || null;
  const stderr = String(info.classifyStderr ?? info.stderr ?? '');
  if ((u32 !== null && NT_DLL.has(u32)) || DLL_RE.test(stderr)) return { kind: 'load_failed', reason: 'dll_missing' };
  if (u32 === NT_ILLEGAL_INSTRUCTION || signal === 'SIGILL') return { kind: 'native_crash', reason: 'cpu_unsupported' };
  if ((u32 !== null && NT_NO_MEMORY.has(u32)) || OOM_RE.test(stderr)) return { kind: 'oom' };
  if (signal === 'SIGKILL') return { kind: 'killed', reason: 'oom_suspected' };
  if (signal && TERM_SIGNALS.has(signal)) return { kind: 'killed' };
  if (phase === 'start') {
    if (MISSING_MODULE_RE.test(stderr)) return { kind: 'missing_module' };
    if (MODEL_FILE_RE.test(stderr)) return { kind: 'load_failed', reason: 'model_file' };
  }
  if (u32 === NT_IN_PAGE_ERROR || signal === 'SIGBUS') return { kind: 'native_crash', reason: 'io_error' };
  if ((u32 !== null && NT_CRASH.has(u32)) || (signal && CRASH_SIGNALS.has(signal)) || FATAL_RE.test(stderr)) return { kind: 'native_crash' };
  return { kind: 'exited' };
}

function failureDetail(info: WorkerFailureInfo, c: Classified): { detail: string; stderrTail: string; tag: string } {
  const errCode = info.err?.code;
  const code = typeof info.code === 'number' ? info.code : null;
  const hex = hexOf(u32Of(code));
  const signal = info.signal || null;
  const stderrTail = String(info.stderr || '').replace(/\r\n/g, '\n').trim().slice(-2000);
  const parts: string[] = [];
  if (errCode || info.err?.message) parts.push(`spawn=${[errCode, info.err?.message].filter(Boolean).join(' ')}`);
  if (code !== null) parts.push(`exit=${hex ? `${code}(${hex})` : code}`);
  if (signal) parts.push(`signal=${signal}`);
  if (info.python) parts.push(`python=${info.python}`);
  parts.push(`phase=${info.phase ?? 'start'}`, `kind=${c.kind}${c.reason ? `/${c.reason}` : ''}`);
  if (info.timedOut && info.timeoutMs) parts.push(`timeoutMs=${info.timeoutMs}`);
  if (info.pyCode) parts.push(`pyCode=${info.pyCode}`);
  if (info.pyError) parts.push(`py=${String(info.pyError).slice(0, 600)}`);
  if (stderrTail) parts.push(`stderr=${stderrTail}`);
  const tag = hex ? i18nT('退出码 {p0}', { p0: hex })
    : code !== null ? i18nT('退出码 {p0}', { p0: String(code) })
    : signal ? i18nT('信号 {p0}', { p0: signal })
    : '';
  return { detail: parts.join(' | '), stderrTail, tag };
}

/** 加载阶段（还没就绪）的提示：沿用原来的文案 */
function startMessage(c: Classified, tag: string, info: WorkerFailureInfo): string {
  switch (c.reason) {
    case 'spawn_enoent': return i18nT('本地语音识别进程未能启动：找不到内置语音运行时（可能被杀毒软件隔离或安装不完整），请检查安全软件拦截记录或重装应用');
    case 'spawn_eacces': return i18nT('本地语音识别进程未能启动：运行权限被拒绝（可能被安全软件拦截），请将应用目录加入杀毒软件白名单后重试');
    case 'dll_missing': return i18nT('本地语音识别进程未能启动：系统缺少 VC++ 运行库（Visual C++ 2015–2022 Redistributable x64）或语音组件 DLL 被拦截；请安装微软 VC++ 运行库后重试，或到「系统设置 → AI 配置」临时改用在线语音识别');
    case 'cpu_unsupported': return i18nT('本地语音识别进程未能启动：当前电脑处理器不支持本地语音模型所需指令集，请到「系统设置 → AI 配置」改用在线语音识别接口');
    case 'model_file': return i18nT('本地语音识别进程未能启动：语音模型文件缺失、损坏或无法读取，请到「配置引导 → 电脑配置与语音模型」重新下载模型后重试');
    default: break;
  }
  if (c.kind === 'oom' || (c.kind === 'killed' && c.reason === 'oom_suspected')) {
    return i18nT('本地语音识别进程未能启动：可用内存不足（模型加载被系统终止），请关闭其他程序、在设置里改用更轻量的 SenseVoice 模型，或改用在线语音识别');
  }
  if (c.kind === 'missing_module') {
    return i18nT('语音识别组件没装好（模型文件在，但运行组件缺失）。请在「配置引导 → 电脑配置与语音模型」里重新下载推荐的转写模型。');
  }
  if (c.kind === 'native_crash') {
    return i18nT('本地语音识别进程未能启动：语音模型加载异常退出（可能是模型损坏、内存不足或安全软件拦截），请点「查看处理日志」核对详情，也可在设置里换用 SenseVoice 或在线语音识别');
  }
  if (c.kind === 'timeout') {
    return i18nT('本地语音模型加载超时（{p0} 秒内没有就绪）：电脑可能过于繁忙、内存不足或磁盘太慢，请关闭其他程序后重试', { p0: Math.round((info.timeoutMs || 180_000) / 1000) });
  }
  return tag
    ? i18nT('本地语音识别进程未能启动（{p0}）：请点「查看处理日志」查看原因，也可到「系统设置 → AI 配置」临时改用在线语音识别', { p0: tag })
    : i18nT('本地语音识别进程未能启动：请点「查看处理日志」查看原因，也可到「系统设置 → AI 配置」临时改用在线语音识别');
}

/** 处理阶段（模型已加载）的提示：按 kind 说人话，带上退出码 / 信号 */
function runMessage(c: Classified, tag: string, info: WorkerFailureInfo): string {
  switch (c.kind) {
    case 'native_crash':
      if (c.reason === 'cpu_unsupported') return startMessage(c, tag, info);
      if (c.reason === 'io_error') return i18nT('读取录音中间文件时出错（{p0}）：可能是磁盘故障、空间不足或文件被其他程序改动，请重试', { p0: tag || 'SIGBUS' });
      return i18nT('本地语音识别进程处理录音时崩溃（{p0}）：已自动缩小批量重试仍失败。可能是模型文件损坏或安全软件拦截，请点「查看处理日志」核对详情，也可在设置里换用 SenseVoice 或在线语音识别', { p0: tag || 'crash' });
    case 'oom':
      return i18nT('本地语音识别内存不足（{p0}）：已自动减少并行进程和每批片数仍不够。请关闭其他占内存的程序，或在设置里改用更轻量的 SenseVoice 模型、在线语音识别', { p0: tag || 'MemoryError' });
    case 'killed':
      return i18nT('本地语音识别进程被系统强制结束（{p0}），常见原因是内存不足或安全软件拦截：请关闭其他程序后重试，或把应用目录加入杀毒软件白名单', { p0: tag || 'SIGKILL' });
    case 'timeout':
      return i18nT('本地语音识别处理超时没有响应（电脑可能过于繁忙或内存不足），请关闭其他程序后重试，或在设置里改用更轻量的 SenseVoice 模型');
    case 'exited':
      if (c.reason === 'killed_by_host') return i18nT('本地语音识别进程已停止');
      return i18nT('本地语音识别进程意外退出（{p0}）：请点「查看处理日志」查看原因，也可到「系统设置 → AI 配置」临时改用在线语音识别', { p0: tag || '?' });
    default:
      return startMessage(c, tag, info);
  }
}

/** 由进程失败信息构造带 kind 的错误（message 可覆盖，detail 可追加） */
export function workerFailureError(info: WorkerFailureInfo, override?: { message?: string; detail?: string; classified?: Classified }): MeetingWorkerError {
  const c = override?.classified ?? classifyWorkerFailure(info);
  const d = failureDetail(info, c);
  const phase = info.phase ?? 'start';
  const message = override?.message ?? (phase === 'start' ? startMessage(c, d.tag, info) : runMessage(c, d.tag, info));
  return new MeetingWorkerError(message, {
    kind: c.kind, ...(c.reason ? { reason: c.reason } : {}), phase,
    exitCode: typeof info.code === 'number' ? info.code : null,
    signal: info.signal || null,
    stderrTail: d.stderrTail,
    detail: override?.detail ? `${override.detail} | ${d.detail}` : d.detail,
  });
}

/** 把 Python worker 启动阶段退出 / spawn 失败转成可操作的中文提示 + 完整诊断细节（进处理日志和主进程日志）。 */
export function diagnoseWorkerStartFailure(info: WorkerStartFailureInfo): { message: string; detail: string; kind: WorkerErrorKind; reason?: WorkerErrorReason } {
  const e = workerFailureError({ ...info, phase: 'start' });
  // user-error-ok：message 由 workerFailureError 按类别写成中文提示，原文在 detail（进处理日志）
  return { message: e.message, detail: e.detail, kind: e.kind, ...(e.reason ? { reason: e.reason } : {}) };
}

/** 把 worker 主动报 ready:false 的 error 转成可读中文，同时保留「本地语音识别运行时不可用」前缀。 */
function formatNotReadyError(c: Classified, raw: string): string {
  const base = i18nT('本地语音识别运行时不可用');
  const why = raw.trim();
  if (!why && c.kind === 'load_failed' && !c.reason) return base;
  if (c.kind === 'missing_module') {
    return `${base}：${i18nT('语音识别组件没装好（模型文件在，但运行组件缺失）。请在「配置引导 → 电脑配置与语音模型」里重新下载推荐的转写模型。')}（${why.slice(0, 120)}）`;
  }
  if (c.reason === 'dll_missing') {
    return `${base}（${i18nT('本地语音识别进程未能启动：系统缺少 VC++ 运行库（Visual C++ 2015–2022 Redistributable x64）或语音组件 DLL 被拦截；请安装微软 VC++ 运行库后重试，或到「系统设置 → AI 配置」临时改用在线语音识别')}）`;
  }
  if (c.reason === 'model_file') {
    return `${base}：${i18nT('语音模型文件缺失或已损坏，请在「配置引导 → 电脑配置与语音模型」重新下载模型后重试。')}（${why.slice(0, 120)}）`;
  }
  if (c.reason === 'numpy') {
    return `${base}：${i18nT('内置 Python 运行时的 numpy 加载失败（已排除外部 Python 环境干扰，多为运行时文件被杀毒软件改动或安装不完整），请重装应用运行时；点「查看处理日志」可看到具体文件路径。')}（${why.slice(0, 160)}）`;
  }
  if (c.kind === 'oom') {
    return `${base}（${i18nT('本地语音识别进程未能启动：可用内存不足（模型加载被系统终止），请关闭其他程序、在设置里改用更轻量的 SenseVoice 模型，或改用在线语音识别')}）`;
  }
  return why ? `${base}（${why.slice(0, 200)}）` : base;
}

/** Python 处理某个请求时抛了异常（进程还活着）：MemoryError 算内存不足，其它算 request_error */
function requestFailureError(msg: { error?: unknown; etype?: unknown }, python: string): MeetingWorkerError {
  const raw = String(msg.error || '');
  const etype = String(msg.etype || '');
  const oom = etype === 'MemoryError' || OOM_RE.test(raw);
  const classified: Classified = oom ? { kind: 'oom' } : { kind: 'exited', reason: 'request_error' };
  const info: WorkerFailureInfo = { phase: 'run', python, pyError: etype ? `${etype}: ${raw}` : raw };
  return workerFailureError(info, {
    classified,
    message: oom
      ? i18nT('本地语音识别内存不足（{p0}）：已自动减少并行进程和每批片数仍不够。请关闭其他占内存的程序，或在设置里改用更轻量的 SenseVoice 模型、在线语音识别', { p0: etype || 'MemoryError' })
      : i18nT('本地语音识别处理录音时出错：{p0}', { p0: (raw || etype || '?').slice(0, 160) }),
  });
}

/** 要转写 / 要声纹，进程却没能加载对应模型：按 worker 报的错误码给出原因与 kind */
function notLoadedError(what: 'asr' | 'emb', ready: WorkerReady): MeetingWorkerError {
  const why = String((what === 'asr' ? ready.asrError : ready.embError) || '');
  const code = what === 'asr' ? ready.asrCode : ready.embCode;
  const fallbackReason: WorkerErrorReason = what === 'asr' ? 'asr_not_loaded' : 'emb_not_loaded';
  const c: Classified = kindFromPyCode(code) ?? kindFromPyText(why) ?? { kind: 'load_failed', reason: fallbackReason };
  const reason: WorkerErrorReason = c.reason ?? fallbackReason;
  let message: string;
  if (what === 'asr') {
    if (c.kind === 'missing_module') {
      message = i18nT('语音识别组件没装好（模型文件在，但运行组件缺失）。请在「配置引导 → 电脑配置与语音模型」里重新下载推荐的转写模型。') + `（${why.slice(0, 120)}）`;
    } else if (c.reason === 'model_file') {
      message = i18nT('语音模型文件缺失或已损坏，请在「配置引导 → 电脑配置与语音模型」重新下载模型后重试。') + `（${why.slice(0, 120)}）`;
    } else {
      message = i18nT('语音识别模型没能加载：{p0}', { p0: (why || i18nT('原因未知')).slice(0, 300) });
    }
  } else {
    message = why ? i18nT('声纹模型未能加载：{p0}', { p0: why.slice(0, 200) }) : i18nT('声纹模型未能加载');
  }
  return new MeetingWorkerError(message, { kind: c.kind, reason, phase: 'start', detail: `kind=${c.kind}/${reason}${code ? ` | pyCode=${code}` : ''}${why ? ` | py=${why}` : ''}` });
}

// ─── 单个 worker 进程 ────────────────────────────────────────────────────────

export interface WorkerSpec {
  python: string;
  pluginsDir: string;
  /** Whisper 模型名；空 = 只提声纹 */
  model: string;
  modelsDir: string;
  /** CAM++ 模型路径；空 = 只转写 */
  campp: string;
  /** 第二个声纹模型（ERes2NetV2）路径；空 = 没装 */
  campp2?: string;
  /** 两人同时说话检测模型（pyannote segmentation-3.0）路径；空 = 没装、不检测重叠 */
  overlap?: string;
  threads: number;
  env: NodeJS.ProcessEnv;
}

export interface WorkerReady {
  asr: boolean;
  asrError?: string | null;
  /** 转写模型没加载上的错误码：missing_module / model_file / dll_missing / oom / load_failed */
  asrCode?: string | null;
  emb: boolean;
  /** 要了声纹模型却没加载上时一定有值（不会悄悄关掉声纹）；第二个声纹模型没加载上时也有值（emb 仍为 true） */
  embError?: string | null;
  embCode?: string | null;
  fbank?: string | null;
  /** 重叠检测模型加载成功 */
  ovl?: boolean;
  ovlError?: string | null;
  /** FireRedASR2 的 SenseVoice 兜底没加载上（不影响转写，只是少了兜底） */
  svError?: string | null;
}

export interface SliceOutput {
  i: number;
  text?: string;
  /** 并行辅助引擎的转写（FireRedASR2 为主时来自同片 SenseVoice，带标点与数字规整） */
  alt?: string;
  /** 热词增强：同一片带热词（术语表）的 SeACo-Paraformer 转写；只取其中的术语移植进主转写（glossaryTransplant.ts） */
  hw?: string;
  hwError?: string;
  lp?: number | null;
  ns?: number | null;
  dropped?: number;
  emb?: number[] | null;
  asrError?: string;
  embError?: string;
  /** 这一片重试后仍失败（进程池给的）：失败类别；有它时 asrError / embError 是给人看的说明 */
  failKind?: WorkerErrorKind;
  ms?: number;
  /** sherpa 引擎按片判出的语种（zh / yue / en …）；Whisper 不给 */
  lang?: string | null;
  /** 第二个声纹模型（ERes2NetV2）的声纹；没装这个模型时没有 */
  emb2?: number[] | null;
  /** 滑动窗口声纹（op="scan" 返回）：[窗口起秒, 窗口止秒, 归一化向量] */
  windows?: Array<[number, number, number[]]>;
}

type LineHandler = (msg: any) => void;
const WORKER_GONE = '__tcWorkerGone';

export interface WorkerRequestOptions {
  /** 这么久没收到任何消息（结果 / 进度）就算卡死：杀进程、按 timeout 报错。不给 = 只看总超时 */
  idleTimeoutMs?: number;
}

export class MeetingWorker {
  private child: ChildProcessWithoutNullStreams | null = null;
  private buf = '';
  private handlers = new Map<number, LineHandler>();
  private seq = 0;
  private exited = false;
  private stderrTail = '';
  /** 就绪之后的 stderr（处理阶段按它分类，加载期的告警不算） */
  private stderrRun = '';
  private killReason: 'host' | 'timeout' | null = null;
  private exitError: MeetingWorkerError | null = null;
  ready: WorkerReady | null = null;

  constructor(private readonly spec: WorkerSpec) {}

  start(timeoutMs = 180_000): Promise<WorkerReady> {
    return new Promise((resolve, reject) => {
      const s = this.spec;
      const scriptFile = ensureWorkerScriptFile();
      // -I（isolated）：不把脚本所在目录(%TEMP%)或 cwd 塞进 sys.path[0]，忽略宿主 PYTHONPATH / PYTHONHOME / user-site；
      // 因 -I 会同时忽略 PYTHONUTF8 / PYTHONDONTWRITEBYTECODE，显式加 -X utf8 -B 保持 UTF-8 且不写 .pyc。
      // -X faulthandler：原生扩展（sherpa-onnx / onnxruntime）访问冲突 0xC0000005 崩溃时把 Python 调用栈写进 stderr，进处理日志。
      const pyFlags = ['-I', '-X', 'utf8', '-X', 'faulthandler', '-B', '-u'];
      const args = scriptFile
        ? [...pyFlags, scriptFile, s.pluginsDir || '', s.model || '', s.modelsDir || '', s.campp || '', String(s.threads), s.campp2 || '', s.overlap || '']
        : [...pyFlags, '-c', MEETING_WORKER_PY, s.pluginsDir || '', s.model || '', s.modelsDir || '', s.campp || '', String(s.threads), s.campp2 || '', s.overlap || ''];
      const cleanEnv: NodeJS.ProcessEnv = { ...s.env };
      delete cleanEnv.PYTHONPATH;
      delete cleanEnv.PYTHONHOME;
      delete cleanEnv.PYTHONSTARTUP;
      delete cleanEnv.PYTHONCASEOK;
      delete cleanEnv.PYTHONINSPECT;
      let c: ChildProcessWithoutNullStreams;
      try {
        c = spawn(s.python, args, { env: cleanEnv, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
      } catch (e) {
        this.exited = true;
        this.exitError = workerFailureError({ err: e as NodeJS.ErrnoException, phase: 'start', python: s.python });
        reject(this.exitError);
        return;
      }
      this.child = c;
      // 进程已退出时再写 stdin 会异步抛 EPIPE：没有监听器就成了主进程的未捕获异常。真正的原因由 close 事件统一报告
      c.stdin.on('error', () => { /* handled by close */ });
      const decode = createChunkDecoder();
      const decodeErr = createChunkDecoder(true);
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        this.killReason = 'timeout';
        const e = workerFailureError({ phase: 'start', timedOut: true, timeoutMs, stderr: this.stderrTail, python: s.python });
        this.kill();
        reject(e);
      }, timeoutMs);
      c.stdout.on('data', (b: Buffer) => {
        this.buf += decode(b);
        let i: number;
        while ((i = this.buf.indexOf('\n')) >= 0) {
          const line = this.buf.slice(0, i).trim();
          this.buf = this.buf.slice(i + 1);
          if (!line.startsWith('__TC_MM__')) continue;
          let msg: any;
          try { msg = JSON.parse(line.slice('__TC_MM__'.length)); } catch { continue; }
          if (!settled && typeof msg?.ready === 'boolean') {
            settled = true;
            clearTimeout(timer);
            if (msg.ready) {
              const r: WorkerReady = {
                asr: !!msg.asr, asrError: msg.asrError ?? null, asrCode: msg.asrCode ?? null,
                emb: !!msg.emb, embError: msg.embError ?? null, embCode: msg.embCode ?? null,
                fbank: msg.fbank, ovl: !!msg.ovl, ovlError: msg.ovlError ?? null, svError: msg.svError ?? null,
              };
              // 要了声纹模型却没加载上：一定给出原因，调用方据此报错 / 提示，不悄悄关掉声纹
              if ((s.campp || s.campp2) && !r.emb && !r.embError) r.embError = 'speaker model unavailable';
              this.ready = r;
              resolve(r);
            } else {
              const errText = String(msg.error || '');
              const info: WorkerFailureInfo = { phase: 'start', pyCode: msg.code ?? null, pyError: errText, stderr: this.stderrTail, python: s.python };
              const classified = classifyWorkerFailure(info);
              const e = workerFailureError(info, { classified, message: formatNotReadyError(classified, errText), detail: String(msg.detail || errText) });
              this.kill();
              reject(e);
            }
            continue;
          }
          if (typeof msg?.id === 'number') this.handlers.get(msg.id)?.(msg);
        }
      });
      c.stderr.on('data', (b: Buffer) => {
        const t = decodeErr(b);
        this.stderrTail = (this.stderrTail + t).slice(-4000);
        if (this.ready) this.stderrRun = (this.stderrRun + t).slice(-4000);
      });
      let gone = false;
      const onGone = (err?: NodeJS.ErrnoException, code?: number | null, signal?: NodeJS.Signals | null) => {
        if (gone) return;
        gone = true;
        this.exited = true;
        const phase: WorkerPhase = this.ready ? 'run' : 'start';
        const e = workerFailureError({
          err, code, signal, phase, python: s.python,
          stderr: this.stderrTail, classifyStderr: phase === 'run' ? this.stderrRun : this.stderrTail,
          killedByHost: this.killReason === 'host', timedOut: this.killReason === 'timeout',
        });
        this.exitError = e;
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(e);
        }
        for (const [, h] of this.handlers) h({ done: true, [WORKER_GONE]: e });
        this.handlers.clear();
      };
      // 'error' 只在没能起来（没有 pid）或已经退出时才算进程没了；kill 失败之类的 error 不影响进程状态
      c.on('error', (e) => { if (c.pid === undefined || this.exited) onGone(e as NodeJS.ErrnoException); });
      c.on('close', (code, signal) => onGone(undefined, code, signal));
    });
  }

  get alive(): boolean {
    return !!this.child && !this.exited;
  }

  /** 发一个请求；onItem 收逐片结果 / 进度，Promise 在 done 时结束；失败抛 MeetingWorkerError */
  request(req: Record<string, unknown>, onItem: (msg: any) => void, timeoutMs: number, opts: WorkerRequestOptions = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.alive) {
        reject(this.exitError ?? workerFailureError({ phase: 'run', killedByHost: true, python: this.spec.python }));
        return;
      }
      const id = ++this.seq;
      let total: ReturnType<typeof setTimeout> | null = null;
      let idle: ReturnType<typeof setTimeout> | null = null;
      const clear = () => {
        if (total) clearTimeout(total);
        if (idle) clearTimeout(idle);
        total = idle = null;
      };
      const onTimeout = (ms: number) => {
        clear();
        this.handlers.delete(id);
        if (!this.killReason) this.killReason = 'timeout';
        const e = workerFailureError({ phase: 'run', timedOut: true, timeoutMs: ms, stderr: this.stderrTail, classifyStderr: this.stderrRun, python: this.spec.python });
        this.kill();
        reject(e);
      };
      total = setTimeout(() => onTimeout(timeoutMs), timeoutMs);
      const bumpIdle = () => {
        const ms = opts.idleTimeoutMs;
        if (!ms || ms <= 0) return;
        if (idle) clearTimeout(idle);
        idle = setTimeout(() => onTimeout(ms), ms);
      };
      bumpIdle();
      this.handlers.set(id, (msg) => {
        if (msg?.[WORKER_GONE]) {
          clear();
          this.handlers.delete(id);
          reject(msg[WORKER_GONE]);
          return;
        }
        bumpIdle();
        if (msg.done) {
          clear();
          this.handlers.delete(id);
          if (msg.error) reject(requestFailureError(msg, this.spec.python));
          else resolve(msg);
          return;
        }
        onItem(msg);
      });
      try {
        this.child!.stdin.write(`${JSON.stringify({ ...req, id })}\n`);
      } catch (e) {
        clear();
        this.handlers.delete(id);
        reject(this.exitError ?? workerFailureError({ phase: 'run', err: e as NodeJS.ErrnoException, python: this.spec.python }, { classified: { kind: 'exited' } }));
      }
    });
  }

  kill(): void {
    if (!this.killReason && !this.exited) this.killReason = 'host';
    try { this.child?.kill('SIGKILL'); } catch { /* */ }
    this.exited = true;
  }
}

// ─── 进程池 ──────────────────────────────────────────────────────────────────

export interface SliceRange { start: number; end: number }

/**
 * 切片打包成批（一批一个请求）：累计音频不超过 maxSec、片数不超过 maxCount。
 * 一批里的切片在 worker 里一起送进模型批量计算（每片仍是独立输入），谁空闲谁领下一批。
 */
export function makeBatches(slices: SliceRange[], maxSec = 90, maxCount = 12): number[][] {
  return batchIndices(slices, slices.map((_, i) => i), maxSec, maxCount);
}

function batchIndices(slices: SliceRange[], indices: number[], maxSec: number, maxCount: number): number[][] {
  const batches: number[][] = [];
  let cur: number[] = [];
  let acc = 0;
  for (const i of indices) {
    const s = slices[i]!;
    const d = Math.max(0, s.end - s.start);
    if (cur.length && (acc + d > maxSec || cur.length >= maxCount)) { batches.push(cur); cur = []; acc = 0; }
    cur.push(i);
    acc += d;
  }
  if (cur.length) batches.push(cur);
  return batches;
}

type WorkerLike = Pick<MeetingWorker, 'start' | 'request' | 'kill' | 'alive' | 'ready'>;

export interface RunSlicesOptions {
  workers: number;
  asr: boolean;
  emb: boolean;
  lang?: string | null;
  prompt?: string;
  beam?: number;
  /** 一批最多几片（测试 / 调参用） */
  batchCount?: number;
  signal?: AbortSignal;
  /** 每回来（或确定失败）一片回报一次 */
  onProgress?: (done: number, total: number) => void;
  /** 进程起好后回报一次（日志用）；要了声纹却没加载上时 ready.embError 是原因（转写照常进行） */
  onReady?: (ready: WorkerReady, index: number) => void;
  /** 测试注入 */
  createWorker?: (spec: WorkerSpec) => WorkerLike;
}

const kindOf = (e: unknown): WorkerErrorKind | undefined => (isMeetingWorkerError(e) ? e.kind : undefined);

/** 测试替身 / 意外抛出的普通 Error：补上 kind（进程没了 = exited，进程还在 = 这个请求出错） */
function asWorkerError(e: unknown, died: boolean): MeetingWorkerError {
  if (isMeetingWorkerError(e)) return e;
  const msg = String((e as Error)?.message || e || '');
  return new MeetingWorkerError(msg || i18nT('本地语音识别进程已停止'), {
    kind: 'exited', ...(died ? {} : { reason: 'request_error' as const }), phase: 'run', detail: msg,
  });
}

/**
 * runSlices / scanSlices 共享的进程池分批调度（失败处理见文件头）。
 * 返回与 slices 同序的结果；确定失败的片带 failKind（以及 failedOutput 给的 asrError / embError）。
 */
async function dispatchBatches(
  spec: WorkerSpec,
  slices: SliceRange[],
  opts: {
    workers: number;
    maxBatchSec: number;
    batchCount?: number;
    signal?: AbortSignal;
    onProgress?: (done: number, total: number) => void;
    createWorker?: RunSlicesOptions['createWorker'];
    /** 进程就绪后检查；抛错 = 这个配置跑不了（load_failed / missing_module 立刻整体失败，oom 等按启动失败处理） */
    onReady: (ready: WorkerReady, idx: number, w: { kill(): void }) => void;
    makeRequest: (ids: number[]) => { req: Record<string, unknown>; timeoutMs: number };
    /** 一片重试后仍失败：它的输出 */
    failedOutput: (i: number, err: MeetingWorkerError) => SliceOutput;
  },
): Promise<SliceOutput[]> {
  if (opts.signal?.aborted) throw abortError();
  if (!slices.length) return [];
  const results: Array<SliceOutput | undefined> = Array.from({ length: slices.length }, () => undefined);
  let maxSec = opts.maxBatchSec;
  let maxCount = Math.max(1, opts.batchCount || 12);
  let queue: number[][] = makeBatches(slices, maxSec, maxCount);
  const create = opts.createWorker || ((s: WorkerSpec) => new MeetingWorker(s));
  const n = Math.max(1, Math.min(opts.workers, queue.length || 1));
  let maxActive = n;
  let running = n;
  let threads = Math.max(1, Math.floor(spec.threads || 1));
  const live = new Set<WorkerLike>();
  let done = 0;
  let succeeded = 0;
  let failedCount = 0;
  let aborted = false;
  let fatal: unknown = null;
  let lastError: unknown = null;
  // 连续多少次进程死掉期间一片都没回来：超过就是系统性问题（每片都崩），停下报错，不无限重起
  let deathsNoProgress = 0;
  const deathLimit = 3 + n;
  const sliceTries = new Map<number, number>();
  const stopAll = () => { for (const w of live) w.kill(); };
  const onAbort = () => { aborted = true; stopAll(); };
  opts.signal?.addEventListener('abort', onAbort, { once: true });
  const report = () => opts.onProgress?.(done, slices.length);

  const markFailed = (i: number, err: MeetingWorkerError) => {
    if (results[i]) return;
    results[i] = { ...opts.failedOutput(i, err), i, failKind: err.kind };
    failedCount++;
    done++;
    report();
  };

  /** 进程死了：之后的批更小、线程更少；内存类再减并行进程数。队列里多片的批按新上限重新打包（单片重试不动） */
  const degrade = (kind: WorkerErrorKind | undefined) => {
    maxCount = Math.max(1, Math.floor(maxCount / 2));
    maxSec = Math.max(10, maxSec / 2);
    threads = Math.max(1, Math.floor(threads / 2));
    if (kind === 'oom' || kind === 'killed') maxActive = Math.max(1, maxActive - 1);
    const singles = queue.filter(b => b.length <= 1);
    const rest = queue.filter(b => b.length > 1).flat().filter(i => !results[i]);
    queue = [...singles, ...batchIndices(slices, rest, maxSec, maxCount)];
  };

  const loop = async (idx: number) => {
    let w: WorkerLike | null = null;
    let startFails = 0;
    const drop = () => { if (w) { w.kill(); live.delete(w); } w = null; };
    try {
      while (!aborted && !fatal) {
        if (running > maxActive) break; // 降低并行：这个进程退下
        const batch = queue.shift();
        if (!batch) break;
        const ids = batch.filter(i => !results[i]);
        if (!ids.length) continue;
        if (!w || !w.alive) {
          drop();
          try {
            const fresh = create(threads === spec.threads ? spec : { ...spec, threads });
            w = fresh;
            live.add(fresh);
            const ready = await fresh.start();
            if (aborted) break;
            opts.onReady(ready, idx, fresh);
            startFails = 0;
          } catch (e) {
            if (aborted) break;
            queue.unshift(ids);
            lastError = e;
            drop();
            const k = kindOf(e);
            // 起不来且重试也没用（模型 / 组件 / 解释器问题）：整体停下，交给调用方（自动修复）
            if (k === 'load_failed' || k === 'missing_module') { fatal = e; stopAll(); break; }
            if (k === 'oom' || k === 'killed') degrade(k);
            if (++startFails >= 2) break;
            continue;
          }
        }
        const cur = w!;
        try {
          const { req, timeoutMs } = opts.makeRequest(ids);
          await cur.request(req, (msg) => {
            const gi = ids[Number(msg?.i)];
            if (gi === undefined || results[gi]) return;
            results[gi] = { ...msg, i: gi };
            done++;
            succeeded++;
            deathsNoProgress = 0;
            report();
          }, timeoutMs);
        } catch (e) {
          if (aborted || fatal) break;
          lastError = e;
          const died = !cur.alive;
          const k = kindOf(e);
          if (died || k === 'oom') {
            drop();
            deathsNoProgress++;
            degrade(k);
          }
          const left = ids.filter(i => !results[i]);
          if (left.length > 1) {
            // 一批坏了：没回来的片拆成单片，找出到底是哪一片的问题
            queue.unshift(...left.map(i => [i]));
          } else if (left.length === 1) {
            const i = left[0]!;
            const tries = (sliceTries.get(i) || 0) + 1;
            sliceTries.set(i, tries);
            // 单片把进程弄死：换一个新进程（已降级）再试一次；Python 报错（进程还活着）是确定性的，不再试
            if ((died || k === 'oom') && tries < 2) queue.unshift([i]);
            else markFailed(i, asWorkerError(e, died));
          }
          if (deathsNoProgress >= deathLimit) { fatal = e; stopAll(); break; }
        }
      }
    } finally {
      running--;
      drop();
    }
  };

  try {
    await Promise.all(Array.from({ length: n }, (_, idx) => loop(idx)));
  } finally {
    opts.signal?.removeEventListener('abort', onAbort);
    stopAll();
  }
  if (aborted || opts.signal?.aborted) throw abortError();
  if (fatal) throw fatal;
  if (results.some(r => !r)) {
    if (lastError instanceof Error) throw lastError;
    throw new MeetingWorkerError(i18nT('本地语音识别进程未能启动'), { kind: 'exited', phase: 'start' });
  }
  // 一片都没处理成：不是个别坏片，是整体问题（录音文件读不了等），照常报错
  if (succeeded === 0 && failedCount > 0 && lastError instanceof Error) throw lastError;
  return results as SliceOutput[];
}

/** 并行跑完全部切片；返回与 slices 同序的结果（个别片失败时带 asrError / embError + failKind，不整体报错） */
export async function runSlices(spec: WorkerSpec, wavPath: string, slices: SliceRange[], o: RunSlicesOptions): Promise<SliceOutput[]> {
  let embUnavailable: string | null = null;
  const outs = await dispatchBatches(spec, slices, {
    workers: o.workers,
    maxBatchSec: 90,
    batchCount: o.batchCount,
    signal: o.signal,
    onProgress: o.onProgress,
    createWorker: o.createWorker,
    onReady: (ready, idx, w) => {
      // 要转写、进程却没能加载语音识别模型（只剩声纹）：不能接着跑——否则每片文字都是空的，最后只会报「没有识别出任何发言」，
      // 用户看不到真正的原因（模型文件坏了 / 组件没装上 / 内存不够）
      if (o.asr && !ready.asr) {
        w.kill();
        throw notLoadedError('asr', ready);
      }
      if (o.emb && !ready.emb) {
        // 只要声纹却没有声纹模型：没法做，直接报原因；转写 + 声纹时转写照常，声纹缺失的原因写进每片 embError 并经 onReady 告诉调用方
        if (!o.asr) {
          w.kill();
          throw notLoadedError('emb', ready);
        }
        embUnavailable ||= String(ready.embError || 'speaker model unavailable');
      }
      o.onReady?.(ready, idx);
    },
    makeRequest: (ids) => {
      const audioSec = ids.reduce((s, i) => s + (slices[i]!.end - slices[i]!.start), 0);
      return {
        req: {
          op: 'run',
          wav: wavPath,
          slices: ids.map(i => [slices[i]!.start, slices[i]!.end]),
          asr: o.asr,
          emb: o.emb,
          lang: o.lang || '',
          prompt: o.prompt || '',
          beam: o.beam || 1,
        },
        timeoutMs: Math.max(120_000, audioSec * 6_000),
      };
    },
    failedOutput: (i, err) => ({
      i,
      ...(o.asr ? { asrError: err.message } : {}),
      ...(o.emb ? { emb: null, embError: err.message } : {}),
    }),
  });
  if (embUnavailable) for (const x of outs) if (!x.emb && !x.embError) x.embError = embUnavailable;
  return outs;
}

export interface ScanSlicesOptions {
  workers: number;
  winSec?: number;
  hopSec?: number;
  windows?: boolean;
  batchCount?: number;
  signal?: AbortSignal;
  /** 每扫完（或确定失败）一片回报一次 */
  onProgress?: (done: number, total: number) => void;
  createWorker?: RunSlicesOptions['createWorker'];
}

/** 并行扫描整片声纹 + 滑动窗口声纹（供插话 / 换人切分使用）；返回与 slices 同序的结果 */
export async function scanSlices(spec: WorkerSpec, wavPath: string, slices: SliceRange[], o: ScanSlicesOptions): Promise<SliceOutput[]> {
  const wantWindows = o.windows ?? true;
  return dispatchBatches(spec, slices, {
    workers: o.workers,
    maxBatchSec: 60,
    batchCount: o.batchCount,
    signal: o.signal,
    onProgress: o.onProgress,
    createWorker: o.createWorker,
    onReady: (ready, _idx, w) => {
      if (!ready.emb) {
        w.kill();
        throw notLoadedError('emb', ready);
      }
    },
    makeRequest: (ids) => {
      const audioSec = ids.reduce((s, i) => s + (slices[i]!.end - slices[i]!.start), 0);
      return {
        req: {
          op: 'scan',
          wav: wavPath,
          slices: ids.map(i => [slices[i]!.start, slices[i]!.end]),
          winSec: o.winSec ?? 1.0,
          hopSec: o.hopSec ?? 0.2,
          windows: wantWindows,
        },
        timeoutMs: Math.max(120_000, audioSec * 4_000),
      };
    },
    failedOutput: (i, err) => ({ i, emb: null, embError: err.message, ...(wantWindows ? { windows: [] } : {}) }),
  });
}

/** 重叠检测：这么久没有进度就算卡死（worker 每秒至少回报一次进度） */
export const OVERLAP_IDLE_TIMEOUT_MS = 180_000;
/** 重叠检测总时长上限：每小时录音 24 分钟（实测 67 分钟录音 27 秒，慢机器十几倍也够），至少 5 分钟 */
export function overlapTotalTimeoutMs(durationSec: number): number {
  return Math.max(300_000, Math.round((Number(durationSec) || 0) * 400));
}

/**
 * 用一个进程扫全程找「两人同时说话」的区间（秒）；模型没加载成功时返回空数组。
 * onProgress(done, total)：按扫过的 10 秒窗口数回报（3 小时录音约 4300 窗）；卡住 3 分钟没进度按超时处理。
 */
export async function detectOverlaps(
  spec: WorkerSpec,
  wavPath: string,
  durationSec: number,
  createWorker?: RunSlicesOptions['createWorker'],
  signal?: AbortSignal,
  onProgress?: (done: number, total: number) => void,
): Promise<Array<[number, number]>> {
  if (signal?.aborted) throw abortError();
  if (!spec.overlap) return [];
  const w = (createWorker || ((s: WorkerSpec) => new MeetingWorker(s)))(spec);
  const onAbort = () => w.kill();
  signal?.addEventListener('abort', onAbort, { once: true });
  try {
    const ready = await w.start();
    if (signal?.aborted) throw abortError();
    if (!ready.ovl) return [];
    const msg = await w.request({ op: 'overlap', wav: wavPath, slices: [] }, (m) => {
      const p = m?.progress;
      if (Array.isArray(p) && p.length === 2) {
        const d = Number(p[0]);
        const t = Number(p[1]);
        if (Number.isFinite(d) && Number.isFinite(t) && t > 0) onProgress?.(Math.min(d, t), t);
      }
    }, overlapTotalTimeoutMs(durationSec), { idleTimeoutMs: OVERLAP_IDLE_TIMEOUT_MS });
    if (signal?.aborted) throw abortError();
    const list = Array.isArray(msg?.overlaps) ? msg.overlaps : [];
    return list.filter((x: unknown): x is [number, number] => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite) && x[1] > x[0]);
  } catch (e) {
    if (signal?.aborted) throw abortError();
    throw e;
  } finally {
    signal?.removeEventListener('abort', onAbort);
    w.kill();
  }
}

/** 用一个进程判语种：取几段较长的切片投票 */
export async function detectLanguage(
  spec: WorkerSpec,
  wavPath: string,
  sample: SliceRange[],
  createWorker?: RunSlicesOptions['createWorker'],
  signal?: AbortSignal,
): Promise<{ lang: string | null; prob: number; share?: number; n?: number }> {
  if (signal?.aborted) throw abortError();
  if (!sample.length) return { lang: null, prob: 0 };
  const w = (createWorker || ((s: WorkerSpec) => new MeetingWorker(s)))(spec);
  let rejectAbort: ((err: Error) => void) | undefined;
  const abortPromise = signal
    ? new Promise<never>((_, rej) => { rejectAbort = rej; })
    : null;
  const onAbort = () => { w.kill(); rejectAbort?.(abortError()); };
  signal?.addEventListener('abort', onAbort, { once: true });
  const raceAbort = <T>(p: Promise<T>): Promise<T> => {
    if (!abortPromise) return p;
    p.catch(() => {});
    return Promise.race([p, abortPromise]);
  };
  try {
    const ready = await raceAbort(w.start());
    if (signal?.aborted) throw abortError();
    if (!ready.asr) return { lang: null, prob: 0 };
    const msg = await raceAbort(w.request({ op: 'detect', wav: wavPath, slices: sample.map(s => [s.start, s.end]) }, () => {}, 180_000));
    if (signal?.aborted) throw abortError();
    const share = Number(msg?.share);
    const n = Number(msg?.n);
    // share = 这个语种拿到的票占全部样本的比例（一片一票）；旧进程不回这两个字段
    return { lang: msg?.lang || null, prob: Number(msg?.prob) || 0, ...(Number.isFinite(share) && share > 0 ? { share } : {}), ...(Number.isFinite(n) && n > 0 ? { n } : {}) };
  } finally {
    signal?.removeEventListener('abort', onAbort);
    w.kill();
  }
}
