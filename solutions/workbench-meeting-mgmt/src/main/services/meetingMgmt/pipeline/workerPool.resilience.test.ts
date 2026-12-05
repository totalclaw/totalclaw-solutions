/**
 * 进程池的失败处理（2026-12-01）：一片坏 / 进程连挂不再拖垮整场会议；OOM 降级不重复；进程失败带 kind / 退出码 / stderr；
 * 声纹模型没加载上一定给出原因；重叠检测回报进度、按「多久没进度」判卡死。
 * 前半用假 worker（可控地崩溃 / OOM / 报错），后半起真 Python 进程（真崩溃、真 SIGKILL、真 worker 脚本 + 假 sherpa_onnx）。
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { spawnSync } from 'child_process';
import { setLocale } from '@totalclaw/i18n';
import {
  classifyWorkerFailure, detectOverlaps, isMeetingWorkerError, localAsrRepairMode, MeetingWorker, MeetingWorkerError,
  overlapTotalTimeoutMs, runSlices, scanSlices, workerFailureError, type WorkerReady, type WorkerSpec,
} from './workerPool';
import { writeWav16k } from './audio';
import { MEETING_WORKER_PY } from './worker.py';

const spec: WorkerSpec = { python: 'py', pluginsDir: '', model: 'm', modelsDir: '', campp: '/c.onnx', threads: 8, env: {} };
const slices30 = Array.from({ length: 30 }, (_, i) => ({ start: i * 10, end: i * 10 + 9 }));

afterEach(() => { setLocale('zh-CN' as any); });

type Behaviour = (req: any, spec: WorkerSpec, w: { alive: boolean; kill(): void }) => void | Promise<void>;

/** 可控的假 worker：behaviour 抛错 = 这一批失败（w.alive=false 表示进程死了） */
function scriptedFactory(o: { behaviour?: Behaviour; ready?: (spec: WorkerSpec) => WorkerReady; start?: (n: number, spec: WorkerSpec) => void } = {}) {
  const stats = { created: 0, specs: [] as WorkerSpec[], requests: [] as Array<{ size: number; threads: number }>, active: 0, maxActive: 0, activeLog: [] as number[] };
  const factory = (sp: WorkerSpec) => {
    stats.created++;
    stats.specs.push(sp);
    const nth = stats.created;
    const w = {
      ready: null as WorkerReady | null,
      alive: false,
      async start() {
        o.start?.(nth, sp);
        w.alive = true;
        w.ready = o.ready ? o.ready(sp) : { asr: true, emb: true };
        return w.ready;
      },
      async request(req: any, onItem: (m: any) => void) {
        stats.requests.push({ size: req.slices.length, threads: sp.threads });
        stats.active++;
        stats.maxActive = Math.max(stats.maxActive, stats.active);
        stats.activeLog.push(stats.active);
        try {
          await new Promise(r => setTimeout(r, 1));
          await o.behaviour?.(req, sp, w);
          (req.slices as number[][]).forEach(([s], k) => onItem({ i: k, ...(req.op === 'scan' ? { emb: [1], windows: [[s, s! + 1, [1]]] } : { text: `t${s}`, ...(req.emb && w.ready!.emb ? { emb: [1] } : {}) }) }));
          return { done: true };
        } finally {
          stats.active--;
        }
      },
      kill() { w.alive = false; },
    };
    return w;
  };
  return { factory, stats };
}

const crash = () => new MeetingWorkerError('crash', { kind: 'native_crash', phase: 'run', exitCode: -1073741819 });
const oom = () => new MeetingWorkerError('oom', { kind: 'oom', phase: 'run' });

describe('一片坏 / 进程连挂：不拖垮整场会议', () => {
  it('某一片每次都把进程弄崩：只有这一片带 asrError + failKind，其余照常转写；进程重起次数有上限', async () => {
    const { factory, stats } = scriptedFactory({
      behaviour: (req, _sp, w) => {
        if ((req.slices as number[][]).some(([s]) => s === 50)) { w.alive = false; throw crash(); }
      },
    });
    const progress: number[] = [];
    const out = await runSlices(spec, '/x.wav', slices30, { workers: 1, asr: true, emb: false, batchCount: 4, createWorker: factory as any, onProgress: d => progress.push(d) });
    expect(out).toHaveLength(30);
    const bad = out.filter(o => o.asrError);
    expect(bad.map(o => o.i)).toEqual([5]);
    expect(bad[0]!.failKind).toBe('native_crash');
    expect(bad[0]!.text).toBeUndefined();
    expect(out.filter(o => o.text).length).toBe(29);
    // 批失败 1 次 + 单片 2 次 = 3 次崩溃 → 初始 1 个 + 3 次重起
    expect(stats.created).toBeLessThanOrEqual(4);
    expect(progress[progress.length - 1]).toBe(30);
  });

  it('普通 Error（旧替身）连续两批进程死掉也不整体失败', async () => {
    let n = 0;
    const { factory } = scriptedFactory({
      behaviour: (_req, _sp, w) => { n++; if (n === 1 || n === 2) { w.alive = false; throw new Error('worker exited'); } },
    });
    const out = await runSlices(spec, '/x.wav', slices30, { workers: 1, asr: true, emb: false, batchCount: 6, createWorker: factory as any });
    expect(out.every(o => typeof o.text === 'string' && !o.asrError)).toBe(true);
  });

  it('Python 报错（进程还活着）只影响那一片，不重起进程、不重试同一片', async () => {
    let poisonCalls = 0;
    const { factory, stats } = scriptedFactory({
      behaviour: (req) => {
        if ((req.slices as number[][]).some(([s]) => s === 120)) {
          poisonCalls++;
          throw new MeetingWorkerError('bad slice', { kind: 'exited', reason: 'request_error', phase: 'run' });
        }
      },
    });
    const out = await runSlices(spec, '/x.wav', slices30, { workers: 2, asr: true, emb: true, batchCount: 5, createWorker: factory as any });
    expect(out.filter(o => o.asrError).map(o => o.i)).toEqual([12]);
    expect(out[12]!.failKind).toBe('exited');
    expect(out[12]!.embError).toBe('bad slice');
    expect(out[12]!.emb).toBeNull();
    expect(stats.created).toBe(2);
    expect(poisonCalls).toBe(2); // 整批一次 + 单片一次
  });

  it('每一片都把进程弄崩（系统性问题）：有限次重起后整体报错，带 kind', async () => {
    const { factory, stats } = scriptedFactory({ behaviour: (_req, _sp, w) => { w.alive = false; throw crash(); } });
    const err = await runSlices(spec, '/x.wav', slices30, { workers: 2, asr: true, emb: false, batchCount: 4, createWorker: factory as any }).catch(e => e);
    expect(isMeetingWorkerError(err)).toBe(true);
    expect(err.kind).toBe('native_crash');
    expect(stats.created).toBeLessThanOrEqual(8);
  });

  it('全部片都是 Python 报错（如录音中间文件读不了）：整体报错，不返回一堆空结果', async () => {
    const { factory } = scriptedFactory({
      behaviour: () => { throw new MeetingWorkerError('no such wav', { kind: 'exited', reason: 'request_error', phase: 'run' }); },
    });
    await expect(runSlices(spec, '/x.wav', slices30.slice(0, 6), { workers: 1, asr: true, emb: false, batchCount: 3, createWorker: factory as any }))
      .rejects.toThrow('no such wav');
  });
});

describe('内存不足：降级而不是原样重复', () => {
  it('批大 / 线程多时 OOM：之后批更小、线程减半、并行降到 1，全部转完，OOM 次数有限', async () => {
    let ooms = 0;
    let firstOomAt = -1;
    const { factory, stats } = scriptedFactory({
      behaviour: (req, sp, w) => {
        if (req.slices.length > 3 || sp.threads > 4) {
          ooms++;
          if (firstOomAt < 0) firstOomAt = stats.requests.length;
          w.alive = false;
          throw oom();
        }
      },
    });
    const out = await runSlices({ ...spec, threads: 8 }, '/x.wav', slices30, { workers: 2, asr: true, emb: false, batchCount: 12, createWorker: factory as any });
    expect(out.every(o => typeof o.text === 'string' && !o.asrError)).toBe(true);
    expect(ooms).toBeGreaterThan(0);
    expect(ooms).toBeLessThanOrEqual(4);
    // 降级后起的进程线程更少
    expect(Math.min(...stats.specs.map(s => s.threads))).toBeLessThanOrEqual(4);
    // OOM 之后不再两个进程同时跑
    const after = stats.activeLog.slice(firstOomAt + 2);
    expect(Math.max(0, ...after)).toBeLessThanOrEqual(1);
    // OOM 之后的批不再超过 3 片
    expect(stats.requests.slice(-10).every(r => r.size <= 3)).toBe(true);
  });

  it('Python 抛 MemoryError（进程还活着）也按内存不足处理：杀掉重起、降级', async () => {
    const { factory, stats } = scriptedFactory({
      behaviour: (req, sp) => { if (req.slices.length > 2 || sp.threads > 2) throw oom(); },
    });
    const out = await runSlices({ ...spec, threads: 4 }, '/x.wav', slices30, { workers: 1, asr: true, emb: false, batchCount: 8, createWorker: factory as any });
    expect(out.every(o => typeof o.text === 'string')).toBe(true);
    expect(stats.created).toBeGreaterThan(1);
    expect(stats.specs[stats.specs.length - 1]!.threads).toBeLessThanOrEqual(2);
  });
});

describe('起不来：立刻报错并带 kind（交给自动修复）', () => {
  it('模型文件坏（load_failed/model_file）：不重试，kind 可直接决定修复方式', async () => {
    const { factory, stats } = scriptedFactory({
      start: () => { throw new MeetingWorkerError('model bad', { kind: 'load_failed', reason: 'model_file', phase: 'start' }); },
    });
    const err = await runSlices(spec, '/x.wav', slices30, { workers: 2, asr: true, emb: false, createWorker: factory as any }).catch(e => e);
    expect(err.kind).toBe('load_failed');
    expect(localAsrRepairMode(err)).toBe('redownload');
    expect(stats.created).toBeLessThanOrEqual(2);
  });

  it('运行组件没装（ready.asrCode=missing_module）：missing_module → 补装组件', async () => {
    const { factory } = scriptedFactory({ ready: () => ({ asr: false, asrError: "sherpa model unavailable: No module named 'sherpa_onnx'", asrCode: 'missing_module', emb: true }) });
    const err = await runSlices(spec, '/x.wav', slices30, { workers: 1, asr: true, emb: true, createWorker: factory as any }).catch(e => e);
    expect(err.kind).toBe('missing_module');
    expect(localAsrRepairMode(err)).toBe('runtime');
    expect(err.message).toContain('语音识别组件没装好');
  });

  it('加载模型时内存不够（asrCode=oom）：不当成致命错误，降并行后再起', async () => {
    let n = 0;
    const { factory, stats } = scriptedFactory({
      ready: () => (++n === 1 ? { asr: false, asrError: 'MemoryError', asrCode: 'oom', emb: false } : { asr: true, emb: false }),
    });
    const out = await runSlices(spec, '/x.wav', slices30, { workers: 2, asr: true, emb: false, createWorker: factory as any });
    expect(out.every(o => typeof o.text === 'string')).toBe(true);
    expect(stats.created).toBeGreaterThanOrEqual(2);
  });
});

describe('声纹模型没加载上：一定给出原因', () => {
  it('转写 + 声纹：转写照常，每片带 embError，onReady 收到原因', async () => {
    const readies: WorkerReady[] = [];
    const { factory } = scriptedFactory({ ready: () => ({ asr: true, emb: false, embError: 'speaker model unavailable: INVALID_PROTOBUF', embCode: 'model_file' }) });
    const out = await runSlices(spec, '/x.wav', slices30.slice(0, 5), { workers: 1, asr: true, emb: true, createWorker: factory as any, onReady: r => readies.push(r) });
    expect(out.every(o => o.text && !o.emb && o.embError === 'speaker model unavailable: INVALID_PROTOBUF')).toBe(true);
    expect(readies[0]!.embError).toContain('INVALID_PROTOBUF');
  });

  it('只要声纹：直接报「声纹模型未能加载」+ 原因，kind 可判断', async () => {
    const { factory } = scriptedFactory({ ready: () => ({ asr: false, emb: false, embError: 'speaker model unavailable: INVALID_PROTOBUF', embCode: 'model_file' }) });
    const err = await runSlices(spec, '/x.wav', slices30.slice(0, 5), { workers: 1, asr: false, emb: true, createWorker: factory as any }).catch(e => e);
    expect(err.message).toContain('声纹模型未能加载');
    expect(err.message).toContain('INVALID_PROTOBUF');
    expect(err.kind).toBe('load_failed');
    expect(err.reason).toBe('model_file');
  });

  it('scanSlices：坏片返回空声纹 + 空窗口 + embError，不整体失败；进度逐片', async () => {
    const { factory } = scriptedFactory({ behaviour: (req, _sp, w) => { if ((req.slices as number[][]).some(([s]) => s === 30)) { w.alive = false; throw crash(); } } });
    const progress: number[] = [];
    const out = await scanSlices(spec, '/x.wav', slices30.slice(0, 8), { workers: 1, batchCount: 4, createWorker: factory as any, onProgress: d => progress.push(d) });
    expect(out[3]).toMatchObject({ i: 3, emb: null, windows: [], failKind: 'native_crash' });
    expect(out.filter((o, i) => i !== 3).every(o => Array.isArray(o.emb))).toBe(true);
    expect(progress[progress.length - 1]).toBe(8);
  });
});

describe('重叠检测：进度 + 按卡住多久判超时', () => {
  const ovlSpec = { ...spec, overlap: '/o.onnx' };
  it('worker 回报的进度传给 onProgress，结果过滤非法区间', async () => {
    const seen: Array<[number, number]> = [];
    let opts: any = null;
    let total = 0;
    const factory = () => ({
      ready: null, alive: true,
      async start() { return { asr: false, emb: false, ovl: true }; },
      async request(_req: any, onItem: (m: any) => void, timeoutMs: number, o: any) {
        total = timeoutMs; opts = o;
        for (let d = 1; d <= 5; d++) onItem({ id: 1, progress: [d, 5] });
        onItem({ id: 1, progress: ['x', 5] });
        return { done: true, overlaps: [[1, 2], [3, 3], [5, 'a'], [6, 7]] };
      },
      kill() {},
    });
    const r = await detectOverlaps(ovlSpec, '/x.wav', 3 * 3600, factory as any, undefined, (d, t) => seen.push([d, t]));
    expect(r).toEqual([[1, 2], [6, 7]]);
    expect(seen).toEqual([[1, 5], [2, 5], [3, 5], [4, 5], [5, 5]]);
    expect(opts.idleTimeoutMs).toBeGreaterThan(0);
    // 3 小时录音的总上限 ≥ 1 小时（旧的固定 9 分钟在慢电脑上会误杀）
    expect(total).toBe(overlapTotalTimeoutMs(3 * 3600));
    expect(total).toBeGreaterThanOrEqual(3600_000);
  });

  it('处理中取消：抛「处理已取消」而不是进程被杀的错误', async () => {
    const ac = new AbortController();
    let killed = false;
    const factory = () => ({
      ready: null, alive: true,
      async start() { return { asr: false, emb: false, ovl: true }; },
      request() { return new Promise((_res, rej) => { const t = setInterval(() => { if (killed) { clearInterval(t); rej(new MeetingWorkerError('x', { kind: 'exited', reason: 'killed_by_host', phase: 'run' })); } }, 2); }); },
      kill() { killed = true; },
    });
    const p = detectOverlaps(ovlSpec, '/x.wav', 60, factory as any, ac.signal);
    setTimeout(() => ac.abort(), 10);
    await expect(p).rejects.toThrow('取消');
  });
});

describe('失败分类（只看退出码 / 信号 / 错误码，不看界面文案）', () => {
  it('处理阶段：信号 / NTSTATUS / stderr 分类', () => {
    expect(classifyWorkerFailure({ phase: 'run', signal: 'SIGSEGV' })).toEqual({ kind: 'native_crash' });
    expect(classifyWorkerFailure({ phase: 'run', code: -1073741819 })).toEqual({ kind: 'native_crash' });
    expect(classifyWorkerFailure({ phase: 'run', code: 3221225477 })).toEqual({ kind: 'native_crash' });
    expect(classifyWorkerFailure({ phase: 'run', code: 0xC000001D })).toEqual({ kind: 'native_crash', reason: 'cpu_unsupported' });
    expect(classifyWorkerFailure({ phase: 'run', signal: 'SIGBUS' })).toEqual({ kind: 'native_crash', reason: 'io_error' });
    expect(classifyWorkerFailure({ phase: 'run', code: 0xC0000017 })).toEqual({ kind: 'oom' });
    expect(classifyWorkerFailure({ phase: 'run', code: 1, classifyStderr: 'Traceback...\nMemoryError' })).toEqual({ kind: 'oom' });
    expect(classifyWorkerFailure({ phase: 'run', signal: 'SIGKILL' })).toEqual({ kind: 'killed', reason: 'oom_suspected' });
    expect(classifyWorkerFailure({ phase: 'run', signal: 'SIGTERM' })).toEqual({ kind: 'killed' });
    expect(classifyWorkerFailure({ phase: 'run', signal: 'SIGKILL', killedByHost: true })).toEqual({ kind: 'exited', reason: 'killed_by_host' });
    expect(classifyWorkerFailure({ phase: 'run', timedOut: true, signal: 'SIGKILL' })).toEqual({ kind: 'timeout' });
    expect(classifyWorkerFailure({ phase: 'run', code: 1 })).toEqual({ kind: 'exited' });
    // 加载期 stderr 里的「model.int8.onnx」告警不影响处理阶段的分类
    expect(classifyWorkerFailure({ phase: 'run', code: 1, stderr: 'warning: model.int8.onnx slow', classifyStderr: '' })).toEqual({ kind: 'exited' });
    expect(classifyWorkerFailure({ phase: 'start', code: 1, stderr: 'model.int8.onnx does not exist' })).toEqual({ kind: 'load_failed', reason: 'model_file' });
    expect(classifyWorkerFailure({ phase: 'start', code: 1, stderr: "ModuleNotFoundError: No module named 'sherpa_onnx'" })).toEqual({ kind: 'missing_module' });
    expect(classifyWorkerFailure({ phase: 'start', pyCode: 'numpy', pyError: 'numpy unavailable: x' })).toEqual({ kind: 'load_failed', reason: 'numpy' });
    expect(classifyWorkerFailure({ phase: 'start', err: Object.assign(new Error('x'), { code: 'ENOENT' }) })).toEqual({ kind: 'load_failed', reason: 'spawn_enoent' });
  });

  it('自动修复映射', () => {
    const e = (kind: any, reason?: any) => new MeetingWorkerError('x', { kind, reason, phase: 'start' });
    expect(localAsrRepairMode(e('missing_module'))).toBe('runtime');
    expect(localAsrRepairMode(e('load_failed', 'model_file'))).toBe('redownload');
    expect(localAsrRepairMode(e('load_failed', 'asr_not_loaded'))).toBe('verify_redownload');
    expect(localAsrRepairMode(e('native_crash'))).toBe('verify_redownload');
    for (const [k, r] of [['native_crash', 'cpu_unsupported'], ['native_crash', 'io_error'], ['load_failed', 'dll_missing'], ['load_failed', 'spawn_enoent'], ['load_failed', 'numpy'], ['oom'], ['killed', 'oom_suspected'], ['timeout'], ['exited']] as const) {
      expect(localAsrRepairMode(e(k, (r as any)))).toBeNull();
    }
    expect(localAsrRepairMode(new Error('0xC0000005'))).toBeNull();
  });

  it('英文界面下 kind / 退出码照样可用（不依赖中文文案）', () => {
    setLocale('en-US' as any);
    const err = workerFailureError({ phase: 'run', code: -1073741819, stderr: 'Windows fatal exception: access violation', python: 'C:/py/python.exe' });
    expect(err.kind).toBe('native_crash');
    expect(err.exitCode).toBe(-1073741819);
    expect(err.detail).toContain('0xC0000005');
    expect(err.stderrTail).toContain('access violation');
    expect(localAsrRepairMode(err)).toBe('verify_redownload');
  });
});

// ─── 真 Python 进程 ──────────────────────────────────────────────────────────
const PY = join(__dirname, '../../../../../../../resources/vendor/totalclaw-agent/.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
describe.skipIf(!existsSync(PY) || process.platform === 'win32')('真进程：就绪之后崩溃 / 被杀 / 退出', () => {
  let dir = '';
  beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'mm-res-')); });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  /** 一个「解释器」：忽略 worker 参数，先报就绪，收到第一个请求后执行 action */
  const fakePython = (name: string, action: string): string => {
    const code = [
      'import sys, os, json, signal, ctypes',
      'sys.stdout.write("__TC_MM__" + json.dumps({"ready": True, "asr": True, "emb": False}) + "\\n"); sys.stdout.flush()',
      'sys.stderr.write("loading model.int8.onnx warning\\n"); sys.stderr.flush()',
      'line = sys.stdin.readline()',
      action,
    ].join('\n');
    const script = join(dir, `${name}.py`);
    writeFileSync(script, code, 'utf8');
    const sh = join(dir, `${name}.sh`);
    writeFileSync(sh, `#!/bin/sh\nexec "${PY}" -I -X faulthandler "${script}"\n`, 'utf8');
    chmodSync(sh, 0o755);
    return sh;
  };

  const runOne = async (python: string) => {
    const w = new MeetingWorker({ python, pluginsDir: '', model: '', modelsDir: '', campp: '', threads: 1, env: { ...process.env } });
    await w.start(30_000);
    const err = await w.request({ op: 'run', wav: '/x.wav', slices: [[0, 1]] }, () => {}, 30_000).catch(e => e);
    w.kill();
    return err;
  };

  it('原生崩溃（段错误）：kind=native_crash、phase=run，带信号和 faulthandler 调用栈；加载期告警不误判', async () => {
    const err = await runOne(fakePython('segv', 'ctypes.string_at(0)'));
    expect(isMeetingWorkerError(err)).toBe(true);
    expect(err.kind).toBe('native_crash');
    expect(err.phase).toBe('run');
    expect(err.signal === 'SIGSEGV' || err.exitCode !== null).toBe(true);
    expect(err.stderrTail).toMatch(/Fatal Python error|Segmentation fault/);
    expect(err.message).toContain('处理录音时崩溃');
    expect(err.detail).toContain('phase=run');
  }, 60_000);

  it('被 SIGKILL（多为内存不足被系统杀）：kind=killed，说明里提到内存', async () => {
    const err = await runOne(fakePython('kill', 'os.kill(os.getpid(), signal.SIGKILL)'));
    expect(err.kind).toBe('killed');
    expect(err.reason).toBe('oom_suspected');
    expect(err.signal).toBe('SIGKILL');
    expect(err.message).toContain('内存不足');
  }, 60_000);

  it('Python 未捕获 MemoryError 退出：kind=oom', async () => {
    const err = await runOne(fakePython('memerr', 'raise MemoryError("fake")'));
    expect(err.kind).toBe('oom');
    expect(err.exitCode).toBe(1);
  }, 60_000);

  it('普通退出码：kind=exited，退出码进说明；之后再发请求也拿到同一个原因，不会抛未捕获的 EPIPE', async () => {
    const w = new MeetingWorker({ python: fakePython('exit3', 'sys.exit(3)'), pluginsDir: '', model: '', modelsDir: '', campp: '', threads: 1, env: { ...process.env } });
    await w.start(30_000);
    const err = await w.request({ op: 'run' }, () => {}, 30_000).catch(e => e);
    expect(err.kind).toBe('exited');
    expect(err.exitCode).toBe(3);
    expect(err.message).toContain('3');
    const again = await w.request({ op: 'run' }, () => {}, 30_000).catch(e => e);
    expect(again).toBe(err);
    w.kill();
  }, 60_000);

  it('请求卡住：总超时 / 空闲超时都按 timeout 报，进程被杀', async () => {
    const w = new MeetingWorker({ python: fakePython('hang', 'import time\ntime.sleep(60)'), pluginsDir: '', model: '', modelsDir: '', campp: '', threads: 1, env: { ...process.env } });
    await w.start(30_000);
    const t0 = Date.now();
    const err = await w.request({ op: 'overlap' }, () => {}, 60_000, { idleTimeoutMs: 300 }).catch(e => e);
    expect(Date.now() - t0).toBeLessThan(10_000);
    expect(err.kind).toBe('timeout');
    expect(w.alive).toBe(false);
  }, 60_000);
});

/**
 * 只认假 sherpa_onnx 的解释器。worker 有意让解释器自带的包优先、py-plugins 追加在 sys.path 末尾（见 worker.py.ts），
 * 开发机的 agent venv 里要是装过真 sherpa_onnx（例如语音唤醒实验用 uv 装进去），真包会盖住放在 plugins 里的假包，
 * 拿 1 字节的假模型去加载必然失败，后面的兜底逻辑一条都测不到。所以另起一个临时 venv：它自己的 site-packages
 * 只放假 sherpa_onnx，再用 .pth 把 agent venv 的 site-packages 接在后面（numpy / onnxruntime 照用）。
 * 接入走临时 venv 目录里的链接，worker「只留解释器目录之内的路径」的收窄逻辑照样生效，worker 脚本一个字不改。
 */
function pythonWithFakeSherpa(root: string, fakeInit: string): string {
  const purelib = (py: string): string => {
    const r = spawnSync(py, ['-I', '-c', 'import sysconfig; print(sysconfig.get_paths()["purelib"])'], { encoding: 'utf8', timeout: 60_000 });
    if (r.status !== 0) throw new Error(`读不到 ${py} 的 site-packages：${r.stderr || r.error}`);
    return r.stdout.trim();
  };
  const venv = join(root, 'venv');
  const made = spawnSync(PY, ['-I', '-m', 'venv', '--without-pip', venv], { encoding: 'utf8', timeout: 120_000 });
  if (made.status !== 0) throw new Error(`建临时 venv 失败：${made.stderr || made.error}`);
  const py = join(venv, process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
  const site = purelib(py);
  mkdirSync(join(site, 'sherpa_onnx'), { recursive: true });
  writeFileSync(join(site, 'sherpa_onnx', '__init__.py'), fakeInit, 'utf8');
  const agentSite = join(venv, 'agent-site');
  symlinkSync(purelib(PY), agentSite, 'junction');
  writeFileSync(join(site, 'zz_agent_site.pth'), `${agentSite}\n`, 'utf8');
  return py;
}

describe.skipIf(!existsSync(PY))('真 worker 脚本 + 假 sherpa_onnx：批失败逐片兜底、错误码、声纹模型加载失败原因', () => {
  let dir = '';
  let plugins = '';
  let modelDir = '';
  let wav = '';
  let py = '';
  beforeAll(() => {
    // realpath：macOS 的 /var 是 /private/var 的链接，venv 的 sys.prefix 与 .pth 里的路径要同一种写法，收窄时才认得出
    dir = realpathSync(mkdtempSync(join(tmpdir(), 'mm-fake-sherpa-')));
    plugins = join(dir, 'plugins');
    mkdirSync(plugins, { recursive: true });
    py = pythonWithFakeSherpa(dir, [
      'import os',
      'MODE = os.environ.get("TC_FAKE_SHERPA_MODE", "")',
      'POISON = int(os.environ.get("TC_FAKE_POISON_SAMPLES", "0") or 0)',
      'class _Res:',
      '    def __init__(self, text): self.text = text; self.lang = "<|zh|>"',
      'class _Stream:',
      '    def __init__(self): self.n = 0; self.result = None',
      '    def accept_waveform(self, sr, a): self.n = len(a)',
      'class _Rec:',
      '    def create_stream(self): return _Stream()',
      '    def decode_streams(self, streams):',
      '        if MODE == "oom" and len(streams) > 1: raise MemoryError("fake batch oom")',
      '        for s in streams:',
      '            if POISON and s.n == POISON: raise RuntimeError("fake decoder failure")',
      '            s.result = _Res("片%d" % s.n)',
      'class OfflineRecognizer:',
      '    @staticmethod',
      '    def from_sense_voice(**kw): return _Rec()',
    ].join('\n'));
    modelDir = join(dir, 'sv');
    mkdirSync(modelDir);
    writeFileSync(join(modelDir, 'model.int8.onnx'), 'x');
    writeFileSync(join(modelDir, 'tokens.txt'), 'x');
    wav = join(dir, 'a.wav');
    const pcm = new Int16Array(16000 * 10);
    for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(3000 * Math.sin(i / 7));
    writeWav16k(wav, pcm);
  }, 120_000);
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  const mk = (env: Record<string, string>, campp = '') => new MeetingWorker({
    python: py, pluginsDir: plugins, model: `sherpa:${JSON.stringify({ kind: 'sense_voice', dir: modelDir })}`, modelsDir: '', campp, threads: 1,
    env: { ...process.env, ...env },
  });
  const slices = [[0, 1], [1, 3], [3, 6], [6, 10]];

  it('一批里某片让解码器报错：只有这一片带 asrError（etype），同批其它片照常出字', async () => {
    const w = mk({ TC_FAKE_POISON_SAMPLES: String(3 * 16000) });
    try {
      const ready = await w.start(60_000);
      expect(ready.asr).toBe(true);
      const items: any[] = [];
      await w.request({ op: 'run', wav, slices, asr: true, emb: false }, m => items.push(m), 60_000);
      items.sort((a, b) => a.i - b.i);
      expect(items.map(m => m.text ?? null)).toEqual(['片16000', '片32000', null, '片64000']);
      expect(items[2]).toMatchObject({ etype: 'RuntimeError' });
      expect(items[2].asrError).toContain('fake decoder failure');
    } finally { w.kill(); }
  }, 60_000);

  it('整批一起算内存不够（MemoryError）：逐片重转，全部出字', async () => {
    const w = mk({ TC_FAKE_SHERPA_MODE: 'oom' });
    try {
      await w.start(60_000);
      const items: any[] = [];
      await w.request({ op: 'run', wav, slices, asr: true, emb: false }, m => items.push(m), 60_000);
      expect(items.every(m => typeof m.text === 'string' && !m.asrError)).toBe(true);
    } finally { w.kill(); }
  }, 60_000);

  it('请求级 Python 异常带 etype；读不到录音是 request_error，不触发重下模型', async () => {
    const w = mk({});
    try {
      await w.start(60_000);
      const err = await w.request({ op: 'run', wav: join(dir, 'missing.wav'), slices: [[0, 1]], asr: true }, () => {}, 30_000).catch(e => e);
      expect(err.kind).toBe('exited');
      expect(err.reason).toBe('request_error');
      expect(localAsrRepairMode(err)).toBeNull();
      expect(w.alive).toBe(true);
    } finally { w.kill(); }
  }, 60_000);

  it('声纹模型文件是坏的：ready.emb=false 且 embError 有原因、embCode=model_file；只要声纹时 runSlices 报错可修复', async () => {
    const bad = join(dir, 'campp.onnx');
    writeFileSync(bad, 'not an onnx model');
    const w = mk({}, bad);
    let ready: WorkerReady;
    try {
      ready = await w.start(60_000);
    } finally { w.kill(); }
    expect(ready.asr).toBe(true);
    expect(ready.emb).toBe(false);
    expect(String(ready.embError)).toContain('speaker model unavailable');
    expect(ready.embCode).toBe('model_file');
    const err = await runSlices({ python: py, pluginsDir: plugins, model: '', modelsDir: '', campp: bad, threads: 1, env: { ...process.env } }, wav, [{ start: 0, end: 3 }], { workers: 1, asr: false, emb: true }).catch(e => e);
    expect(err.kind).toBe('load_failed');
    expect(err.reason).toBe('model_file');
    expect(localAsrRepairMode(err)).toBe('redownload');
  }, 90_000);

  it('detect_overlaps 进度回调：逐窗回报、结果与不带回调时完全一致（不改检测算法）', () => {
    const head = MEETING_WORKER_PY.split('emit({"ready": True')[0]!;
    const check = `
${head}
class _In:
    name = "x"
class _Ovl:
    def get_inputs(self):
        return [_In()]
    def run(self, _o, feeds):
        x = feeds["x"][0, 0]
        frames = 589
        p = np.full((1, frames, 7), 1e-6)
        loud = np.abs(x).reshape(frames, -1).mean(axis=1) if len(x) % frames == 0 else np.full(frames, np.abs(x).mean())
        p[0, :, 0] = 0.9
        p[0, :, 4] = np.where(loud > 0.2, 0.9, 0.01)
        return [np.log(p)]
ovl_model = _Ovl()
n = 16000 * 95
pcm = (np.sin(np.arange(n) / 5.0) * 3000).astype(np.int16)
pcm[16000 * 30:16000 * 40] = (np.sin(np.arange(16000 * 10) / 3.0) * 20000).astype(np.int16)
a = detect_overlaps(pcm)
steps = []
b = detect_overlaps(pcm, on_step=lambda d, t: steps.append((d, t)))
assert a == b, (a, b)
assert len(a) >= 1
assert [d for d, _ in steps] == list(range(1, len(steps) + 1)), steps
assert steps[-1][0] == steps[-1][1]
print("OK_OVL", len(steps))
`;
    const r = spawnSync(PY, ['-I', '-X', 'utf8', '-c', check, '', '', '', '', '1', ''], { encoding: 'utf8', timeout: 60_000 });
    expect(r.stderr).toBe('');
    expect(r.stdout).toContain('OK_OVL');
  }, 60_000);
});
