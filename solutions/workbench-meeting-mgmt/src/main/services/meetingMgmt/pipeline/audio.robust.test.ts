/**
 * 解码的健壮性（2026-12-01）：录屏多条音轨全部混进来（麦克风常在第 2 轨）、多语配音只取默认轨；
 * 很小声的录音自动放大而正常录音一个字节都不改；磁盘空间不够时先拦下 / 写满时报「磁盘空间不足」。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const fsState = vi.hoisted(() => ({ fakeFree: null as number | null }));
vi.mock('fs', async (orig) => {
  const real = await orig<typeof import('fs')>();
  return {
    ...real,
    statfsSync: ((p: any, o?: any) => (fsState.fakeFree !== null ? { bavail: fsState.fakeFree, bsize: 1 } : real.statfsSync(p, o))) as typeof real.statfsSync,
  };
});

import {
  applyGainInPlace, concatWav16k, convertToWav16k, decodedWavBytes, DiskFullError, ensureFreeSpace, frameEnergiesDb, freeDiskBytes,
  isDiskFullError, measureLevels, meetingDecodeBytesNeeded, mixFilterGraph, pickAudioTracks, quietGainDb, readPcmRange, readWavInfo,
  QUIET_SPEECH_DB, writeWav16k,
} from './audio';
import { FFMPEG, FFPROBE, hasEncoder, speechExpr, synth } from './testHelpers';

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const avgDb = (db: Float32Array, from: number, to: number) => {
  let s = 0;
  for (let i = from; i < to; i++) s += db[i]!;
  return s / (to - from);
};

describe('音轨选择 / 混音滤镜', () => {
  it('一条轨只取它；多条无语言标记全混；明确不同语言只取默认轨；最多 8 条', () => {
    expect(pickAudioTracks([{ isDefault: true }])).toEqual([0]);
    expect(pickAudioTracks([{ isDefault: true }, { isDefault: false }])).toEqual([0, 1]);
    expect(pickAudioTracks([{ isDefault: true, language: 'chi' }, { isDefault: false, language: 'chi' }])).toEqual([0, 1]);
    expect(pickAudioTracks([{ isDefault: false, language: 'chi' }, { isDefault: true, language: 'eng' }])).toEqual([1]);
    expect(pickAudioTracks([{ isDefault: false, language: 'chi' }, { isDefault: false, language: 'eng' }])).toEqual([0]);
    expect(pickAudioTracks(Array.from({ length: 12 }, () => ({ isDefault: false })))).toHaveLength(8);
    const g = mixFilterGraph([0, 1]);
    expect(g).toContain('[0:a:0]');
    expect(g).toContain('[0:a:1]');
    expect(g).toContain('amix=inputs=2');
    expect(g).toContain('normalize=0');
  });
});

describe('很小声的录音放大规则', () => {
  it('正常电平 / 数字静音 / 太短不动；小声放大到约 -20dB，最多 30dB，峰值不超过 -1dBFS', () => {
    expect(quietGainDb({ speechDb: -18, peakDb: -3, frames: 10000 })).toBe(0);
    expect(quietGainDb({ speechDb: QUIET_SPEECH_DB, peakDb: -30, frames: 10000 })).toBe(0);
    expect(quietGainDb({ speechDb: -120, peakDb: -110, frames: 10000 })).toBe(0);
    expect(quietGainDb({ speechDb: -50, peakDb: -40, frames: 10 })).toBe(0);
    expect(quietGainDb({ speechDb: -50, peakDb: -40, frames: 10000 })).toBe(30);
    expect(quietGainDb({ speechDb: -70, peakDb: -60, frames: 10000 })).toBe(30);
    expect(quietGainDb({ speechDb: -45, peakDb: -36, frames: 10000 })).toBe(25);
    // 峰值太高：放大受限；放大不到 6dB 就不动
    expect(quietGainDb({ speechDb: -50, peakDb: -12, frames: 10000 })).toBe(11);
    expect(quietGainDb({ speechDb: -50, peakDb: -4, frames: 10000 })).toBe(0);
  });

  it('applyGainInPlace：按增益缩放，超出 16 位的削到满幅', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mm-gain-'));
    try {
      const p = join(dir, 'g.wav');
      writeWav16k(p, Int16Array.from([100, -100, 20000, -20000, 0, 1]));
      applyGainInPlace(p, 20 * Math.log10(4));
      const info = readWavInfo(p);
      expect(Array.from(readPcmRange(p, info, 0, 1))).toEqual([400, -400, 32767, -32768, 0, 4]);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('磁盘空间', () => {
  it('剩余空间不够：抛 DiskFullError（code=ENOSPC），文案带大小、不带本机路径（目录留在 err.dir 给日志）；读不到剩余空间时放行', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mm-disk-'));
    try {
      expect(freeDiskBytes(join(dir, 'not', 'yet', 'created'))).toBeGreaterThan(0);
      expect(() => ensureFreeSpace(dir, 1024)).not.toThrow();
      fsState.fakeFree = 10 * 1024 ** 2;
      let err: any = null;
      try { ensureFreeSpace(dir, 500 * 1024 ** 2); } catch (e) { err = e; }
      expect(err).toBeInstanceOf(DiskFullError);
      expect(isDiskFullError(err)).toBe(true);
      expect(err.code).toBe('ENOSPC');
      // 文案会进处理记录、手机页也看得到：不带本机路径（里面有用户名）；目录留在 err.dir 里
      expect(err.message).not.toContain(dir);
      expect(err.dir).toBe(dir);
      expect(err.message).toContain('10 MB');
      expect(err.neededBytes).toBeGreaterThan(500 * 1024 ** 2);
    } finally {
      fsState.fakeFree = null;
      rmSync(dir, { recursive: true, force: true });
    }
    expect(decodedWavBytes(3600)).toBe(3600 * 32000 + 44);
    expect(meetingDecodeBytesNeeded(3600, 2)).toBeGreaterThan(2 * 3600 * 32000);
    expect(meetingDecodeBytesNeeded(3600, 1)).toBeLessThan(2 * 3600 * 32000);
  });

  it('concatWav16k：拼接前查空间，不够直接报磁盘空间不足、不留半个临时文件', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mm-concat-'));
    try {
      const a = join(dir, 'a.wav');
      const b = join(dir, 'b.wav');
      writeWav16k(a, new Int16Array(16000));
      writeWav16k(b, new Int16Array(16000));
      fsState.fakeFree = 1024;
      await expect(concatWav16k([a, b], join(dir, 'ab.wav'))).rejects.toMatchObject({ code: 'ENOSPC' });
      fsState.fakeFree = null;
      // 目标目录不存在：写入流异步报错也被接住（不成为未捕获异常）
      await expect(concatWav16k([a, b], join(dir, 'nope', 'ab.wav'))).rejects.toMatchObject({ code: 'ENOENT' });
      expect(await concatWav16k([a, b], join(dir, 'ab.wav'))).toEqual([0, 1]);
    } finally {
      fsState.fakeFree = null;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe.skipIf(!FFMPEG || !FFPROBE)('ffmpeg：多音轨、小声放大、磁盘满', () => {
  let dir = '';
  beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'mm-audio-robust-')); });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  /** 两条音轨：第 1 轨只有前 3 秒有声（远端），第 2 轨只有后 3 秒有声（本地麦克风） */
  const twoTrack = (out: string, langs: [string, string] | null, codec: string[]) => {
    const a = `aevalsrc='${speechExpr({ duration: 6, silences: [[3, 6]] })}':s=16000:d=6`;
    const b = `aevalsrc='${speechExpr({ duration: 6, f0: 220, silences: [[0, 3]] })}':s=48000:d=6`;
    execFileSync(FFMPEG!, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-f', 'lavfi', '-i', a, '-f', 'lavfi', '-i', b, '-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=10:duration=6',
      '-map', '2:v', '-map', '0:a', '-map', '1:a', '-c:v', 'mpeg4', ...codec, '-ac:a:1', '2',
      ...(langs ? ['-metadata:s:a:0', `language=${langs[0]}`, '-metadata:s:a:1', `language=${langs[1]}`] : []),
      '-shortest', out,
    ], { stdio: 'ignore', timeout: 60_000 });
  };

  it.skipIf(!hasEncoder('aac'))('录屏两条音轨（远端 + 麦克风）：两条都进转写音频，仍是 16k 单声道 16 位', async () => {
    const src = join(dir, 'obs.mp4');
    twoTrack(src, null, ['-c:a', 'aac']);
    const out = join(dir, 'obs.wav');
    const r = await convertToWav16k(FFMPEG!, src, out, 'obs.mp4', undefined, { ffprobe: FFPROBE });
    expect(r.tracks).toBe(2);
    const info = readWavInfo(out);
    expect([info.sampleRate, info.channels, info.bitsPerSample]).toEqual([16000, 1, 16]);
    expect(info.duration).toBeGreaterThan(5.7);
    const db = frameEnergiesDb(out, info);
    expect(avgDb(db, 50, 250)).toBeGreaterThan(-35); // 前半：第 1 轨
    expect(avgDb(db, 350, 550)).toBeGreaterThan(-35); // 后半：第 2 轨（旧做法这里是静音）
    // 对照：旧做法只取第 1 轨，后半是静音
    const old = join(dir, 'obs-old.wav');
    execFileSync(FFMPEG!, ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 'wav', old]);
    expect(avgDb(frameEnergiesDb(old, readWavInfo(old)), 350, 550)).toBeLessThan(-45);
  });

  it.skipIf(!hasEncoder('aac'))('两条轨标了不同语言（多语配音）：只取默认轨，不混', async () => {
    const src = join(dir, 'dub.mp4');
    twoTrack(src, ['chi', 'eng'], ['-c:a', 'aac']);
    const out = join(dir, 'dub.wav');
    const r = await convertToWav16k(FFMPEG!, src, out, 'dub.mp4', undefined, { ffprobe: FFPROBE });
    expect(r.tracks).toBe(1);
    const db = frameEnergiesDb(out, readWavInfo(out));
    expect(avgDb(db, 350, 550)).toBeLessThan(-45);
  });

  it('单音轨、正常音量：输出与原来的参数逐字节相同（不混音、不放大）', async () => {
    const src = join(dir, 'normal.m4a');
    synth(src, speechExpr({ duration: 4 }), 4, hasEncoder('aac') ? ['-c:a', 'aac'] : ['-c:a', 'pcm_s16le', '-f', 'wav']);
    const out = join(dir, 'normal.wav');
    const r = await convertToWav16k(FFMPEG!, src, out, 'normal.m4a', undefined, { ffprobe: FFPROBE });
    expect(r).toMatchObject({ tracks: 1, gainDb: 0 });
    expect(r.speechDb!).toBeGreaterThan(QUIET_SPEECH_DB);
    const old = join(dir, 'normal-old.wav');
    execFileSync(FFMPEG!, ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', '-sn', '-dn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 'wav', old]);
    expect(readFileSync(out).equals(readFileSync(old))).toBe(true);
  });

  it('很小声的录音（比正常低 40dB）：自动放大，切段时不再被当成静音（-55dB 以下）', async () => {
    const src = join(dir, 'quiet.wav');
    // 正常 speechExpr 振幅 0.35，这里乘 0.01（-40dB）
    const quiet = speechExpr({ duration: 4 }).replace('0.35*', '0.0035*').replace('0.002*', '0.00002*');
    synth(src, quiet, 4, ['-c:a', 'pcm_s16le']);
    const before = frameEnergiesDb(src, readWavInfo(src), 10, { highPassHz: 200 });
    expect(Math.max(...before)).toBeLessThan(-50);
    const out = join(dir, 'quiet-out.wav');
    const r = await convertToWav16k(FFMPEG!, src, out, 'quiet.wav', undefined, { ffprobe: FFPROBE });
    expect(r.gainDb).toBeGreaterThanOrEqual(20);
    const info = readWavInfo(out);
    const after = frameEnergiesDb(out, info, 10, { highPassHz: 200 });
    expect(Math.max(...after)).toBeGreaterThan(-35);
    const lv = measureLevels(out, info);
    expect(lv.peakDb).toBeLessThanOrEqual(-0.5);
    // boostQuiet:false 时不动
    const raw = join(dir, 'quiet-raw.wav');
    expect((await convertToWav16k(FFMPEG!, src, raw, 'quiet.wav', undefined, { ffprobe: FFPROBE, boostQuiet: false })).gainDb).toBe(0);
  });

  it('已知时长、磁盘放不下：解码前就报磁盘空间不足（不起 ffmpeg、不留半个文件）', async () => {
    const src = join(dir, 'normal.m4a');
    const out = join(dir, 'big.wav');
    fsState.fakeFree = 1024 ** 2;
    try {
      const err = await convertToWav16k(FFMPEG!, src, out, 'normal.m4a', undefined, { ffprobe: FFPROBE, durationSec: 3 * 3600 }).catch(e => e);
      expect(isDiskFullError(err)).toBe(true);
      expect(err.message).toContain('磁盘空间不足');
    } finally { fsState.fakeFree = null; }
  });

  it('ffmpeg 写失败且失败后磁盘几乎没空间：报磁盘空间不足而不是「文件损坏」，删掉半截输出', async () => {
    const src = join(dir, 'normal.m4a');
    const ro = join(dir, 'ro');
    mkdirSync(ro);
    const out = join(ro, 'missing-subdir', 'x.wav'); // 输出目录不存在 → ffmpeg 失败
    fsState.fakeFree = 1024;
    try {
      const err = await convertToWav16k(FFMPEG!, src, out, 'normal.m4a', undefined, { ffprobe: null }).catch(e => e);
      expect(err?.code).toBe('ENOSPC');
    } finally { fsState.fakeFree = null; }
    const err2 = await convertToWav16k(FFMPEG!, src, out, 'normal.m4a', undefined, { ffprobe: null }).catch(e => e);
    expect(err2?.code).toBeUndefined();
    expect(err2.message).toContain('解码失败');
  });
});
