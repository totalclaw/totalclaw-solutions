import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { detectLanguage, diagnoseWorkerStartFailure, ensureWorkerScriptFile, makeBatches, MeetingWorker, runSlices, scanSlices, type WorkerSpec } from './workerPool';
import { MEETING_WORKER_PY } from './worker.py';
import { writeWav16k } from './audio';
import { fakeWorkerFactory } from './testHelpers';

const spec: WorkerSpec = { python: 'py', pluginsDir: '', model: 'large-v3', modelsDir: '', campp: '/c.onnx', threads: 2, env: {} };

describe('分批', () => {
  it('按累计音频秒数和片数打包，每片仍单独转写（不拼接）', () => {
    const slices = [[0, 5], [6, 12], [13, 20], [21, 41], [42, 44], [45, 52], [53, 80]].map(([s, e]) => ({ start: s!, end: e! }));
    expect(makeBatches(slices, 30, 8)).toEqual([[0, 1, 2], [3, 4, 5], [6]]);
    expect(makeBatches(slices, 1000, 2)).toEqual([[0, 1], [2, 3], [4, 5], [6]]);
  });
});

describe('worker 脚本文件', () => {
  it('放在本进程自己建的私有目录里，不是共享临时目录里的固定名字；被改过（哪怕大小一样）就重写', () => {
    const f = ensureWorkerScriptFile()!;
    expect(dirname(f)).not.toBe(tmpdir());
    expect(readFileSync(f, 'utf8')).toBe(MEETING_WORKER_PY);
    if (process.platform !== 'win32') expect(statSync(dirname(f)).mode & 0o077).toBe(0);
    const tampered = `#${MEETING_WORKER_PY.slice(1)}`;
    writeFileSync(f, tampered, 'utf8');
    expect(ensureWorkerScriptFile()).toBe(f);
    expect(readFileSync(f, 'utf8')).toBe(MEETING_WORKER_PY);
  });
});

describe('runSlices（假 worker）', () => {
  const slices = Array.from({ length: 30 }, (_, k) => ({ start: k * 6, end: k * 6 + 5 }));

  it('多进程并行跑完，结果与切片同序，进度逐片回报', async () => {
    const log: any[] = [];
    const progress: number[] = [];
    const out = await runSlices(spec, '/x.wav', slices, { workers: 3, asr: true, emb: true, lang: 'zh', createWorker: fakeWorkerFactory({ log }), onProgress: d => progress.push(d) });
    expect(out.map(o => o.text)).toEqual(slices.map(s => `t${s.start * 10}`));
    expect(out.every(o => o.emb?.length === 192)).toBe(true);
    expect(progress[progress.length - 1]).toBe(30);
    expect(new Set(log.map(l => l.spec)).size).toBe(1);
    expect(log.every(l => l.slices.length >= 1 && l.slices.length <= 12)).toBe(true);
  });

  it('某个进程中途死掉：重起一次把这一批重跑，不丢片', async () => {
    const out = await runSlices(spec, '/x.wav', slices, { workers: 2, asr: true, emb: false, createWorker: fakeWorkerFactory({ failOnRequest: 2 }) });
    expect(out.every(o => typeof o.text === 'string')).toBe(true);
  });

  it('有个进程起不来：剩下的进程把活干完；全都起不来才报错', async () => {
    const out = await runSlices(spec, '/x.wav', slices, { workers: 2, asr: true, emb: false, createWorker: fakeWorkerFactory({ failStartFor: [1, 3] }) });
    expect(out.every(o => typeof o.text === 'string')).toBe(true);
    await expect(runSlices(spec, '/x.wav', slices, { workers: 2, asr: true, emb: false, createWorker: fakeWorkerFactory({ failStartFor: [1, 2, 3, 4, 5, 6] }) })).rejects.toThrow(/cannot start/);
  });

  it('取消：抛「处理已取消」', async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(runSlices(spec, '/x.wav', slices, { workers: 2, asr: true, emb: true, signal: ac.signal, createWorker: fakeWorkerFactory() })).rejects.toThrow(/取消/);
  });

  it('scanSlices：返回整片声纹与滑动窗口声纹', async () => {
    const out = await scanSlices(spec, '/x.wav', [{ start: 0, end: 4 }, { start: 5, end: 6 }], {
      workers: 1, winSec: 1.0, hopSec: 0.25, windows: true, createWorker: fakeWorkerFactory(),
    });
    expect(out).toHaveLength(2);
    expect(out[0]!.emb?.length).toBe(192);
    expect((out[0]!.windows || []).length).toBeGreaterThanOrEqual(10);
    expect(out[1]!.emb?.length).toBe(192);
    expect(out[1]!.windows).toEqual([]);
    // 声纹模型没加载时立刻抛明确错误，不静默返回全空向量
    await expect(scanSlices(spec, '/x.wav', [{ start: 0, end: 4 }], {
      workers: 1, createWorker: fakeWorkerFactory({ emb_: false }),
    })).rejects.toThrow('声纹模型未能加载');
  });

  it('detectLanguage：支持 AbortSignal 立即中止并结束 worker', async () => {
    const ac = new AbortController();
    let killed = false;
    const p = detectLanguage(spec, '/x.wav', [{ start: 0, end: 3 }], () => ({
      ready: { asr: true, emb: false },
      get alive() { return !killed; },
      async start() { return { asr: true, emb: false }; },
      async request() { return new Promise(() => { /* 模拟挂起 */ }); },
      kill() { killed = true; },
    }) as any, ac.signal);
    setTimeout(() => ac.abort(), 15);
    await expect(p).rejects.toThrow('取消');
    expect(killed).toBe(true);
  });
});

// 真 Python 进程（不加载任何模型）：验证 worker 源码能跑、wav 解析与按窗口回报的协议
const PY = join(__dirname, '../../../../../../../resources/vendor/totalclaw-agent/.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
describe.skipIf(!existsSync(PY))('MeetingWorker（真 Python，不加载模型）', () => {
  let dir = '';
  beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'mm-py-')); });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  it('没给模型时报告 asr/emb 都不可用，逐片回报', async () => {
    const wav = join(dir, 'a.wav');
    writeWav16k(wav, new Int16Array(16000 * 10));
    const w = new MeetingWorker({ python: PY, pluginsDir: '', model: '', modelsDir: '', campp: '', threads: 1, env: { ...process.env, PYTHONUTF8: '1' } });
    try {
      const ready = await w.start(60_000);
      expect(ready).toMatchObject({ asr: false, emb: false });
      const items: any[] = [];
      const done = await w.request({ op: 'run', wav, slices: [[0, 2], [3, 5], [6, 9]], asr: true, emb: true }, m => items.push(m), 30_000);
      expect(done.done).toBe(true);
      expect(items.map(m => m.i).sort()).toEqual([0, 1, 2]);
      const scanItems: any[] = [];
      const scanDone = await w.request({ op: 'scan', wav, slices: [[0, 2], [3, 5]], windows: true }, m => scanItems.push(m), 30_000);
      expect(scanDone.done).toBe(true);
      expect(scanItems.map(m => m.i).sort()).toEqual([0, 1]);
      expect(scanItems.every(m => Array.isArray(m.windows))).toBe(true);
      const bad = await w.request({ op: 'run', wav: join(dir, 'missing.wav'), slices: [[0, 1]] }, () => {}, 30_000).catch(e => e);
      expect(String(bad?.message || bad)).toMatch(/No such file|not a wav|Errno/);
    } finally {
      w.kill();
    }
  }, 60_000);
  it('要转写但进程没能加载语音识别模型（只剩声纹）：报出原因，不悄悄返回一堆空文字', async () => {
    const slices = [{ start: 0, end: 3 }, { start: 3, end: 6 }];
    await expect(runSlices(spec, '/x.wav', slices, { workers: 1, asr: true, emb: true, createWorker: fakeWorkerFactory({ asr: false }) }))
      .rejects.toThrow('语音识别模型没能加载');
    // 只要声纹（不转写）时照常跑
    const out = await runSlices(spec, '/x.wav', slices, { workers: 1, asr: false, emb: true, createWorker: fakeWorkerFactory({ asr: false }) });
    expect(out.every((o) => o.emb)).toBe(true);
  });

  it('中文路径下模型文件缺失：返回可读错误，不让底层进程直接崩溃', async () => {
    const zhDir = join(dir, '中文目录_刘芳');
    mkdirSync(zhDir, { recursive: true });
    const w = new MeetingWorker({
      python: PY,
      pluginsDir: '',
      model: `sherpa:${JSON.stringify({ kind: 'sense_voice', dir: zhDir })}`,
      modelsDir: '',
      campp: '',
      threads: 1,
      env: { ...process.env, PYTHONUTF8: '1' },
    });
    const err = await w.start(60_000).catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect(String(err.message)).toContain('本地语音识别运行时不可用');
    expect(String(err.message)).toMatch(/重新下载/);
    expect(String(err.detail || '')).toMatch(/missing or empty|No module named 'sherpa_onnx'/);
  }, 60_000);

  it('PYTHONPATH 和 pluginsDir 里存在同名 numpy.py / numbers.py 时不被劫持（-I 隔离 + append 顺序）', async () => {
    const poison = join(dir, 'poison');
    mkdirSync(poison, { recursive: true });
    writeFileSync(join(poison, 'numpy.py'), 'raise RuntimeError("shadowed numpy")\n', 'utf8');
    writeFileSync(join(poison, 'numbers.py'), 'import numpy\n_ = numpy.short\n', 'utf8');
    const w = new MeetingWorker({
      python: PY,
      pluginsDir: poison,
      model: '',
      modelsDir: '',
      campp: '',
      threads: 1,
      env: { ...process.env, PYTHONPATH: poison, PYTHONUTF8: '1' },
    });
    try {
      const ready = await w.start(60_000);
      expect(ready).toMatchObject({ asr: false, emb: false });
    } finally {
      w.kill();
    }
  }, 60_000);

  it('即使不带 -I（宿主 PYTHONPATH 里有同名 numbers.py 会触发 numpy.short 循环导入），worker 先收窄 sys.path 也能加载内置 numpy', async () => {
    const { spawnSync } = await import('child_process');
    const { MEETING_WORKER_PY } = await import('./worker.py');
    const poison = join(dir, 'poison2');
    mkdirSync(poison, { recursive: true });
    writeFileSync(join(poison, 'numbers.py'), 'import numpy\n_ = numpy.short\n', 'utf8');
    const r = spawnSync(PY, ['-u', '-c', MEETING_WORKER_PY, '', '', '', '', '1', ''], {
      env: { ...process.env, PYTHONPATH: poison, PYTHONUTF8: '1' }, input: '', encoding: 'utf8', timeout: 60_000,
    });
    const line = String(r.stdout).split('\n').find(l => l.startsWith('__TC_MM__')) || '';
    expect(JSON.parse(line.slice('__TC_MM__'.length))).toMatchObject({ ready: true });
  }, 60_000);

  it('原生扩展访问冲突崩溃时（-X faulthandler）把 Python 调用栈带进 detail', async () => {
    const crashPy = join(dir, 'crash.py');
    writeFileSync(crashPy, 'import ctypes\nctypes.string_at(0)\n', 'utf8');
    const { spawn } = await import('child_process');
    const stderr = await new Promise<string>((resolve) => {
      const c = spawn(PY, ['-I', '-X', 'faulthandler', crashPy], { stdio: ['ignore', 'ignore', 'pipe'] });
      let s = '';
      c.stderr.on('data', (b) => { s += b; });
      c.on('close', () => resolve(s));
    });
    const diag = diagnoseWorkerStartFailure({ code: 3221225477, stderr });
    expect(diag.message).toContain('异常退出');
    expect(diag.detail).toMatch(/Fatal Python error|Segmentation fault|access violation/i);
    expect(diag.detail).toContain('crash.py');
  }, 30_000);

  it('找不到 Python 解释器时给出明确诊断和 detail', async () => {
    const w = new MeetingWorker({ python: join(dir, 'no-such-python-bin'), pluginsDir: '', model: '', modelsDir: '', campp: '', threads: 1, env: {} });
    const err = await w.start(10_000).catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err.message).toContain('找不到内置语音运行时');
    expect(String(err.detail || '')).toContain('ENOENT');
  });

  it('worker _choose / _clean_sherpa 拦截全大写英文幻听、嵌入碎拉丁、脱轨幻听、泄漏标签与复读', async () => {
    const { spawnSync } = await import('child_process');
    const { MEETING_WORKER_PY } = await import('./worker.py');
    const head = MEETING_WORKER_PY.split('emit({"ready": True')[0]!;
    const check = `
${head}
assert _clean_sherpa("还有个啊<sil>然后<unk>我们都都都都是可以的", 10) == "还有个啊 然后 我们都是可以的", _clean_sherpa("还有个啊<sil>然后<unk>我们都都都都是可以的", 10)
assert _clean_sherpa("金额1000000热线88888888", 10) == "金额1000000热线88888888"
# 英文正常语速（每秒 15~17 个字符）不截尾；中文照旧按每秒 12 字封顶；英文跑飞（每秒 60 个字符）照截
_en = ("we need to finish the regression tests before the end of november and ship it " * 4).strip()
assert len(_en) > 18 * 12 + 20 and _clean_sherpa(_en, 18) == _en, len(_clean_sherpa(_en, 18))
_zh = "我们下周三之前把回归测试做完然后月底上线" * 12
assert len(_clean_sherpa(_zh, 10)) == 10 * 12 + 20
_wild = " ".join("alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima".split() * 16)
assert len(_clean_sherpa(_wild, 10)) == 10 * 28 + 40
assert _choose("IT'S CALLED PANDORA COVID EXAMPLE UM UM 可能比较差", "啊，然后那个像汕头啊，潮州啊，可能比较差。")[1] is True
assert _choose("PANDORA COVID EXAMPLE可能比较差", "可能比较差。")[1] is True
assert _choose("都同re位同re的啊基本上都达标了", "基本上都达标了，除了潮州差了3个百分点。")[1] is True
assert _choose("那个人要快进入我们的生活在", "我要再记住，我每周五再给你回复。")[1] is True
assert _choose("AND", "") == ("", True)
assert _choose("AND", "嗯") == ("嗯", True)
assert _choose("AND", "and") == ("", True)
assert _choose("AND", "And.") == ("", True)
assert _choose("AND.", "Yeah.") == ("", True)
import time as _t
_t0 = _t.monotonic()
_ALLCAPS_HALLU.search("A'" * 200 + "Ax")
assert _t.monotonic() - _t0 < 0.2
sv_lang = "en"
assert _choose("Yeah", "Yeah")[0] == "Yeah"
sv_lang = "zh"
t, fb = _choose("现在做 AI私域相当于十年前做微商 OK", "现在做AS语相当于10年前做微商，OK。")
assert fb is False and "AI私域" in t
print("OK_CHOOSE")
`;
    const r = spawnSync(PY, ['-I', '-X', 'utf8', '-c', check, '', '', '', '', '1', ''], { encoding: 'utf8', timeout: 30_000 });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('OK_CHOOSE');
  }, 30_000);
});

describe('diagnoseWorkerStartFailure', () => {
  it('按 spawn 错误、Windows NTSTATUS 退出码、信号和 stderr 给出对应中文排查提示', () => {
    const enoent = diagnoseWorkerStartFailure({ err: Object.assign(new Error('spawn ENOENT'), { code: 'ENOENT' }), python: 'C:\\py\\python.exe' });
    expect(enoent.message).toContain('找不到内置语音运行时');
    expect(enoent.detail).toContain('ENOENT');
    expect(enoent.detail).toContain('C:\\py\\python.exe');

    const eacces = diagnoseWorkerStartFailure({ err: Object.assign(new Error('spawn EACCES'), { code: 'EACCES' }) });
    expect(eacces.message).toContain('运行权限被拒绝');

    // Windows 缺 DLL（无符号与有符号两种表现）
    const dllUnsigned = diagnoseWorkerStartFailure({ code: 3221225781 });
    expect(dllUnsigned.message).toContain('VC++ 运行库');
    expect(dllUnsigned.detail).toContain('0xC0000135');
    const dllSigned = diagnoseWorkerStartFailure({ code: -1073741515 });
    expect(dllSigned.message).toContain('VC++ 运行库');
    expect(dllSigned.detail).toContain('0xC0000135');

    const avx = diagnoseWorkerStartFailure({ code: 3221225501 });
    expect(avx.message).toContain('指令集');

    const oom = diagnoseWorkerStartFailure({ signal: 'SIGKILL' });
    expect(oom.message).toContain('可用内存不足');

    const modelBad = diagnoseWorkerStartFailure({ code: 1, stderr: 'Failed to open model.int8.onnx' });
    expect(modelBad.message).toContain('语音模型文件缺失、损坏或无法读取');
    expect(modelBad.detail).toContain('model.int8.onnx');

    const crash = diagnoseWorkerStartFailure({ code: 3221225477 });
    expect(crash.message).toContain('异常退出');
    expect(crash.detail).toContain('0xC0000005');

    const generic = diagnoseWorkerStartFailure({ code: 1, stderr: 'unexpected error' });
    expect(generic.message).toContain('退出码 1');
    expect(generic.message).toContain('查看处理日志');
    expect(generic.detail).toContain('unexpected error');
  });
});
