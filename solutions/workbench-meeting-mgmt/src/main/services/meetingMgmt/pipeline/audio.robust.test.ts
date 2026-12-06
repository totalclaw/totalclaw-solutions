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
  applyGainInPlace, boostQuietRecording, concatWav16k, convertToWav16k, decodedWavBytes, DiskFullError, ensureFreeSpace, frameEnergiesDb, freeDiskBytes,
  isDiskFullError, measureLevels, meetingDecodeBytesNeeded, mixFilterGraph, pickAudioTracks, quietGainDb, readPcmRange, readWavInfo,
  QUIET_SPEECH_DB, writeWav16k,
} from './audio';
import { planSlices } from './slice';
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
    // 说话的峰值偏高（比说话电平高不到 24dB）：放大受限，放大后峰值不超过 -1dBFS；放大不到 6dB 就不动
    expect(quietGainDb({ speechDb: -45, peakDb: -25, frames: 10000 })).toBe(24);
    expect(quietGainDb({ speechDb: -41, peakDb: -18, frames: 10000 })).toBe(17);
    expect(quietGainDb({ speechDb: -41, peakDb: -19, frames: 10000 })).toBe(18);
    expect(quietGainDb({ speechDb: -42, peakDb: -6.5, frames: 10000 }, -20)).toBe(17);
    expect(quietGainDb({ speechDb: -24, peakDb: -5, frames: 10000 }, -20)).toBe(0);
  });

  it('说话电平偏低（-26 ~ -40dBFS）也放大到 -20 左右（以前只管 -40 以下的）；离目标不到 6dB 的不动', () => {
    expect(QUIET_SPEECH_DB).toBe(-26);
    expect(quietGainDb({ speechDb: -30, peakDb: -12, frames: 10000 })).toBe(10);
    // 实测的几场会议录音（AliMeeting 远场）
    expect(quietGainDb({ speechDb: -33.5, peakDb: -15.25, frames: 165465 })).toBe(13.5);
    expect(quietGainDb({ speechDb: -31.75, peakDb: -13.25, frames: 197392 })).toBe(11.8);
    expect(quietGainDb({ speechDb: -27, peakDb: -10.25, frames: 157385 })).toBe(7);
    // 峰值偏高：只放大到峰值 -1dBFS
    expect(quietGainDb({ speechDb: -28.75, peakDb: -7, frames: 206800 })).toBe(6);
    expect(quietGainDb({ speechDb: -30, peakDb: -6, frames: 10000 })).toBe(0);
    // 本来就够响
    expect(quietGainDb({ speechDb: -25, peakDb: -12, frames: 10000 })).toBe(0);
    expect(quietGainDb({ speechDb: -22.5, peakDb: -6.5, frames: 185632 })).toBe(0);
  });

  it('一直都在的大声（电源哼声 / 低频轰鸣，说话电平过了高通量不到它）不是「几下响动」：照旧按它算还能放大多少', () => {
    // 说话 -45dBFS，哼声一直顶在 -12dBFS：最多放大到哼声不削顶（11dB），不是按「说话 + 24dB」放大 20dB 把整段波形削平
    expect(quietGainDb({ speechDb: -45, peakDb: -12, loudDb: -12, frames: 30000 })).toBe(11);
    // 按「最响的 1% 时间里的峰值」（-12.5）算，不按偶尔才到的最高峰（-10）：那一点点时间放大时压回满幅以内
    expect(quietGainDb({ speechDb: -45, peakDb: -10, loudDb: -12.5, frames: 30000 })).toBe(11.5);
    // 轰鸣把能放大的余量吃光了：不动
    expect(quietGainDb({ speechDb: -45, peakDb: -4, loudDb: -5, frames: 30000 })).toBe(0);
    // 对照：同样的峰值，但只是偶尔几下（99% 的时间都不到「说话 + 24dB」）→ 照样放大
    expect(quietGainDb({ speechDb: -45, peakDb: -12, loudDb: -34, frames: 30000 })).toBe(20);
    expect(quietGainDb({ speechDb: -45, peakDb: -2, loudDb: -35, frames: 30000 })).toBe(20);
    // 实测的 8 场会议录音：这个量比说话电平高 10dB 上下，远不到 24dB，结果和不看它一样
    expect(quietGainDb({ speechDb: -33.5, peakDb: -15.25, loudDb: -23.25, frames: 165465 })).toBe(13.5);
    expect(quietGainDb({ speechDb: -43.25, peakDb: -24, loudDb: -33.25, frames: 200000 })).toBe(23);
  });

  it('几下大响动把峰值顶到满幅：不再因此不放大（以前按实测峰值算，一点都不放大 / 只放大一点）', () => {
    // 比「说话电平 + 24dB」还高的峰值不是说话：按说话电平 + 24dB 当说话的峰值
    expect(quietGainDb({ speechDb: -50, peakDb: -4, frames: 10000 })).toBe(25);
    expect(quietGainDb({ speechDb: -50, peakDb: -12, frames: 10000 })).toBe(25);
    // 实测的两份录音（AliMeeting 一场会议衰减 10 / 20dB 后插 30 下响动）
    expect(quietGainDb({ speechDb: -43.25, peakDb: -2, frames: 165465 })).toBe(18.3);
    expect(quietGainDb({ speechDb: -53.25, peakDb: -2, frames: 165465 })).toBe(28.3);
    // 说话电平本来就正常：有没有响动都不动
    expect(quietGainDb({ speechDb: -22, peakDb: -1, frames: 10000 })).toBe(0);
  });

  describe('applyGainInPlace', () => {
    let gdir = '';
    beforeAll(() => { gdir = mkdtempSync(join(tmpdir(), 'mm-gain-')); });
    afterAll(() => { rmSync(gdir, { recursive: true, force: true }); });
    const readAll = (p: string) => { const info = readWavInfo(p); return readPcmRange(p, info, 0, info.duration + 1); };
    /** 3 秒 440Hz 的小声（幅度 300），1.5~1.6 秒是幅度 20000 的一截 */
    const quietWithLoudPart = () => {
      const pcm = new Int16Array(48000);
      for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round((i >= 24000 && i < 25600 ? 20000 : 300) * Math.sin(2 * Math.PI * 440 * i / 16000));
      return pcm;
    };

    it('乘完没有超出 16 位的：就是逐点乘增益', () => {
      const p = join(gdir, 'plain.wav');
      writeWav16k(p, Int16Array.from([100, -100, 8000, -8191, 0, 1]));
      applyGainInPlace(p, 20 * Math.log10(4));
      expect(Array.from(readAll(p))).toEqual([400, -400, 32000, -32764, 0, 4]);
    });

    it('乘完正好落在 -32768（16 位装得下）不算超：不压增益，周围的点照常逐点乘', () => {
      const p = join(gdir, 'negfull.wav');
      const pcm = new Int16Array(960).fill(1000);
      pcm[400] = -16384; pcm[401] = 16383;
      writeWav16k(p, pcm);
      applyGainInPlace(p, 20 * Math.log10(2));
      const out = readAll(p);
      expect(out[400]).toBe(-32768);
      expect(out[401]).toBe(32766);
      for (let i = 0; i < out.length; i++) if (i !== 400 && i !== 401) expect(out[i]).toBe(2000);
      // 0 dB：-32768 原样留着，一个点都不变
      const q = join(gdir, 'negfull-0db.wav');
      const pcm2 = new Int16Array(960).fill(20000);
      pcm2[500] = -32768;
      writeWav16k(q, pcm2);
      applyGainInPlace(q, 0);
      expect(Array.from(readAll(q))).toEqual(Array.from(pcm2));
    });

    it('孤零零超一下（磕碰）：只动那一块和前后各一块半，过了就回到原来的增益', () => {
      // 3200 点幅度 1000，第 10 块（1600~1759）里有一个 20000；放大 2 倍
      const p = join(gdir, 'bang.wav');
      const pcm = new Int16Array(3200).fill(1000);
      pcm[1680] = 20000;
      writeWav16k(p, pcm);
      applyGainInPlace(p, 20 * Math.log10(2));
      const out = readAll(p);
      // 第 8 块中心（1360）以前、第 12 块中心（2000）以后：逐点乘 2
      for (let i = 0; i < out.length; i++) if (i < 1360 || i >= 2000) expect(out[i]).toBe(2000);
      expect(out[1680]).toBe(32767);
      // 中间是渐变的：压到约 1.64 倍，两头各用一块的时间过渡
      expect(out[1700]).toBe(Math.round(1000 * 32767 / 20000));
      expect(out[1440]!).toBeLessThan(2000);
      expect(out[1440]!).toBeGreaterThan(1638);
      expect(out[1920]!).toBeGreaterThan(1800);
      expect(out[1920]!).toBeLessThan(1850);
    });

    it('一阵一阵连着超（近处有人说话，音节有响有轻）：轻的音节不被拉到和响的一样；说完以后慢慢回到原来的增益', () => {
      // 1 秒小声（幅度 300）→ 8 个音节（每个 100 毫秒、间隔 50 毫秒，幅度 20000 / 5000 交替）→ 3 秒小声；放大 8 倍
      const p = join(gdir, 'syll.wav');
      const pcm = new Int16Array(16000 * 6);
      const syl: Array<{ from: number; to: number; amp: number }> = [];
      for (let k = 0; k < 8; k++) syl.push({ from: 16000 + k * 2400, to: 16000 + k * 2400 + 1600, amp: k % 2 === 0 ? 20000 : 5000 });
      const speechEnd = syl[7]!.to;
      for (let i = 0; i < pcm.length; i++) {
        const s = syl.find(x => i >= x.from && i < x.to);
        const amp = s ? s.amp : i >= 16000 && i < speechEnd ? 0 : 300;
        pcm[i] = Math.round(amp * Math.sin(2 * Math.PI * 440 * i / 16000));
      }
      writeWav16k(p, pcm);
      applyGainInPlace(p, 20 * Math.log10(8));
      const out = readAll(p);
      const peak = (from: number, to: number) => { let m = 0; for (let i = from; i < to; i++) m = Math.max(m, Math.abs(out[i]!)); return m; };
      // 响的音节顶到满幅附近；轻的音节和它的比例还是 1 : 4 左右（各压各的话，轻的也会被顶到满幅，比例变成 1 : 1）
      for (let k = 0; k < 8; k += 2) {
        const loud = peak(syl[k]!.from, syl[k]!.to), weak = peak(syl[k + 1]!.from, syl[k + 1]!.to);
        expect(loud).toBeGreaterThan(30000);
        expect(loud).toBeLessThanOrEqual(32767);
        expect(weak / loud).toBeGreaterThan(0.22);
        expect(weak / loud).toBeLessThan(0.32);
      }
      // 说话以前：逐点乘 8
      for (let i = 0; i < 16000 - 240; i++) if (out[i] !== Math.round(pcm[i]! * 8)) throw new Error(`第 ${i} 点：${out[i]} ≠ ${Math.round(pcm[i]! * 8)}`);
      // 说完以后：每秒回升约 6 dB（压到约 1.64 倍 = 4.3 dB，离 8 倍 = 18.1 dB 差 13.8 dB，约 2.3 秒回完），之后逐点乘 8
      const gainAt = (sec: number) => { const from = speechEnd + Math.round(sec * 16000); return peak(from, from + 160) / 300; };
      const db = (x: number) => 20 * Math.log10(x);
      expect(db(gainAt(0.5)) - db(gainAt(0.1))).toBeGreaterThan(2);
      expect(db(gainAt(0.5)) - db(gainAt(0.1))).toBeLessThan(2.8);
      expect(db(gainAt(1.5)) - db(gainAt(0.5))).toBeGreaterThan(5.6);
      expect(db(gainAt(1.5)) - db(gainAt(0.5))).toBeLessThan(6.4);
      let prev = 0;
      for (let s = 0.1; s < 2.9; s += 0.1) { const gn = gainAt(s); expect(gn).toBeGreaterThanOrEqual(prev - 0.05); expect(gn).toBeLessThanOrEqual(8.01); prev = gn; }
      for (let i = speechEnd + 16000 * 2.5; i < pcm.length; i++) if (out[i] !== Math.round(pcm[i]! * 8)) throw new Error(`第 ${i} 点：${out[i]} ≠ ${Math.round(pcm[i]! * 8)}`);
    });

    it('乘完会超的那一截（0.1 秒）：压低增益、不削顶（波形形状不变）；它以前的地方照常逐点放大，以后慢慢回升', () => {
      const p = join(gdir, 'loud.wav');
      const pcm = quietWithLoudPart();
      writeWav16k(p, pcm);
      applyGainInPlace(p, 20 * Math.log10(8));
      const out = readAll(p);
      expect(out.length).toBe(pcm.length);
      // 那一截前一块半（15 毫秒）以前：逐点乘 8
      for (let i = 0; i < 24000 - 240; i++) {
        if (out[i] !== Math.round(pcm[i]! * 8)) throw new Error(`第 ${i} 点：${out[i]} ≠ ${Math.round(pcm[i]! * 8)}`);
      }
      // 那一截以后：增益从约 1.64 倍慢慢回升（每秒 6 dB），不超过 8 倍；到文件末尾（1.4 秒后）还没回完
      const after = (sec: number) => { let m = 0; const from = 25600 + Math.round(sec * 16000); for (let i = from; i < from + 160; i++) m = Math.max(m, Math.abs(out[i]!)); return m / 300; };
      expect(after(0.1)).toBeGreaterThan(1.6);
      expect(after(0.1)).toBeLessThan(2);
      expect(20 * Math.log10(after(1.1) / after(0.1))).toBeGreaterThan(5.6);
      expect(20 * Math.log10(after(1.1) / after(0.1))).toBeLessThan(6.4);
      expect(after(1.35)).toBeLessThan(8);
      // 那一截：不超满幅，接近满幅，没有被削平 —— 顶在满幅的点只是零星几个（直接削顶的话，这一截九成的点都顶在满幅）
      let atFull = 0, maxAbs = 0;
      for (let i = 24000; i < 25600; i++) { const a = Math.abs(out[i]!); if (a >= 32767) atFull++; if (a > maxAbs) maxAbs = a; }
      expect(maxAbs).toBeLessThanOrEqual(32767);
      expect(maxAbs).toBeGreaterThan(32000);
      expect(atFull).toBeLessThan(1600 * 0.05);
      // 形状不变：这一截里每 10 毫秒的输出和输入成比例（约 1.64 倍 = 满幅 / 20000），偏差很小
      for (let b = 24000 + 160; b < 25600 - 160; b += 160) {
        let num = 0, den = 0;
        for (let i = b; i < b + 160; i++) { num += out[i]! * pcm[i]!; den += pcm[i]! * pcm[i]!; }
        const ratio = num / den;
        expect(ratio).toBeGreaterThan(1.6);
        expect(ratio).toBeLessThan(1.66);
        let err = 0;
        for (let i = b; i < b + 160; i++) err += (out[i]! - ratio * pcm[i]!) ** 2;
        expect(Math.sqrt(err / 160)).toBeLessThan(100);
      }
      // 增益是渐变的：相邻两点的「输出 / 输入」不会突然跳（过渡段在那一截前后各 20 毫秒里）
      let prevRatio = 8, maxJump = 0;
      for (let i = 23000; i < 26600; i++) {
        if (Math.abs(pcm[i]!) < 100) continue; // 过零点附近比值不稳
        const r = out[i]! / pcm[i]!;
        maxJump = Math.max(maxJump, Math.abs(r - prevRatio));
        prevRatio = r;
      }
      expect(maxJump).toBeLessThan(0.5);
    });

    it('分批读写的边界落在那一截中间：结果和一次读完逐字节相同', () => {
      const pcm = quietWithLoudPart();
      const a = join(gdir, 'step-a.wav');
      const b = join(gdir, 'step-b.wav');
      const c = join(gdir, 'step-c.wav');
      for (const p of [a, b, c]) writeWav16k(p, pcm);
      applyGainInPlace(a, 20 * Math.log10(8));
      // 每批 24160 个采样点：第一批结束在那一截（24000~25600）里面
      applyGainInPlace(b, 20 * Math.log10(8), readWavInfo(b), { stepBytes: 48320 });
      // 不是整块倍数的批大小：向下取到整块
      applyGainInPlace(c, 20 * Math.log10(8), readWavInfo(c), { stepBytes: 1000 });
      expect(readFileSync(b).equals(readFileSync(a))).toBe(true);
      expect(readFileSync(c).equals(readFileSync(a))).toBe(true);
    });

    it('全场说话声很小，只有坐在录音设备旁边的人说了几句（很响，不到 1% 的时间）：照样放大，那几句不被削成方波', () => {
      // 60 秒：远处的人一直在说（幅度 300，约 -44dBFS）；旁边的人说了 0.3 秒（幅度 23000，约 -3dBFS）
      const p = join(gdir, 'near.wav');
      const pcm = new Int16Array(60 * 16000);
      const from = 30 * 16000, to = from + 4800;
      for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round((i >= from && i < to ? 23000 : 300) * Math.sin(2 * Math.PI * 440 * i / 16000));
      writeWav16k(p, pcm);
      const lv = measureLevels(p, readWavInfo(p));
      expect(lv.peakDb).toBeGreaterThan(-4);
      expect(lv.loudDb!).toBeLessThan(-38);
      const r = boostQuietRecording(p);
      expect(r.gainDb).toBeGreaterThanOrEqual(15);
      const g = 10 ** (r.gainDb / 20);
      const out = readAll(p);
      // 远处的人：照常放大（旁边的人说完以后的几秒里增益是慢慢回来的，6 秒以后肯定回完了）
      for (const i of [1000, 100000, from - 1000, to + 6 * 16000, pcm.length - 1000]) expect(out[i]).toBe(Math.round(pcm[i]! * g));
      let justAfter = 0;
      for (let i = to + 800; i < to + 1600; i++) justAfter = Math.max(justAfter, Math.abs(out[i]!));
      expect(justAfter / 300).toBeGreaterThan(1);
      expect(justAfter / 300).toBeLessThan(g / 2);
      // 旁边的人：没放大那么多，但波形没被削平
      let atFull = 0, maxAbs = 0;
      for (let i = from; i < to; i++) { const a = Math.abs(out[i]!); if (a >= 32767) atFull++; if (a > maxAbs) maxAbs = a; }
      expect(maxAbs).toBeLessThanOrEqual(32767);
      expect(atFull / (to - from)).toBeLessThan(0.05);
    });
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

  it('很小声的录音里有一下大响动（关门 / 杯子放桌上）：照样放大，说话声切得出来（以前峰值已经顶满 → 不放大 → 说话声被当成静音）', async () => {
    const src = join(dir, 'quiet-bang.wav');
    // 说话声比正常低 48dB（落在切段的绝对静音线 -55dBFS 以下）；第 2 秒有 30 毫秒接近满幅的响动
    const quiet = `${speechExpr({ duration: 6 }).replace('0.35*', '0.0014*').replace('0.002*', '0.00001*')}+0.9*sin(2*PI*900*t)*between(t,2.0,2.03)`;
    synth(src, quiet, 6, ['-c:a', 'pcm_s16le']);
    const lv0 = measureLevels(src, readWavInfo(src));
    expect(lv0.peakDb).toBeGreaterThan(-3);
    expect(lv0.speechDb).toBeLessThan(-55);
    const coveredSec = (wav: string) => planSlices(frameEnergiesDb(wav, readWavInfo(wav), 10, { highPassHz: 200 })).reduce((a, s) => a + (s.end - s.start), 0);
    // 对照：不放大时几乎切不出发言
    const raw = join(dir, 'quiet-bang-raw.wav');
    expect((await convertToWav16k(FFMPEG!, src, raw, 'quiet-bang.wav', undefined, { ffprobe: FFPROBE, boostQuiet: false })).gainDb).toBe(0);
    expect(coveredSec(raw)).toBeLessThan(1);
    const out = join(dir, 'quiet-bang-out.wav');
    const r = await convertToWav16k(FFMPEG!, src, out, 'quiet-bang.wav', undefined, { ffprobe: FFPROBE });
    expect(r.gainDb).toBeGreaterThanOrEqual(20);
    expect(coveredSec(out)).toBeGreaterThan(4);
  });

  it('很小声的录音里一直有很强的电源哼声：只放大到哼声不削顶，不把整段波形削平', async () => {
    const src = join(dir, 'quiet-hum.wav');
    // 说话声约 -55dBFS；50Hz 哼声一直在，峰值约 -12dBFS。量说话电平时过了 200Hz 高通，哼声只剩一点底（约 -40dBFS），
    // 比它实际的峰值低 28dB —— 只看「说话电平 + 24dB」会以为还有很大余量
    const hum = `${speechExpr({ duration: 6 }).replace('0.35*', '0.0014*').replace('0.002*', '0.00001*')}+0.25*sin(2*PI*50*t)`;
    synth(src, hum, 6, ['-c:a', 'pcm_s16le']);
    const lv = measureLevels(src, readWavInfo(src));
    expect(lv.speechDb).toBeLessThan(-37);
    expect(lv.speechDb + 24).toBeLessThan(lv.loudDb! - 2);
    expect(lv.loudDb!).toBeGreaterThan(-14);
    expect(lv.loudDb!).toBeLessThan(-10);
    const out = join(dir, 'quiet-hum-out.wav');
    const r = await convertToWav16k(FFMPEG!, src, out, 'quiet-hum.wav', undefined, { ffprobe: FFPROBE });
    // 放大了，但不超过哼声的余量（以前按「说话电平 + 24dB」算会放大 25dB 以上）
    expect(r.gainDb).toBeGreaterThanOrEqual(6);
    expect(r.gainDb).toBeLessThanOrEqual(12.5);
    const info = readWavInfo(out);
    const pcm = readPcmRange(out, info, 0, info.duration);
    let clipped = 0;
    for (let i = 0; i < pcm.length; i++) if (pcm[i]! >= 32767 || pcm[i]! <= -32768) clipped++;
    expect(clipped / pcm.length).toBeLessThan(0.001);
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
