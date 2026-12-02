/**
 * 按发言导出（2.0.13）：排序、余量不越界（录音头尾 / 文件头尾 / 相邻发言）、跨文件映射、段间静音、文件名清洗、文字稿；
 * renderClips 用真 ffmpeg 从「样本编号编码」的原始文件截取，逐样本核对截对了位置；没有 ffmpeg 时回落转写副本。
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeSync, mkdtempSync, openSync, readSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CLIP_GAP_SEC, clipBaseName, clipsText, fileClock, mapToSources, orderSegments, padRanges, renderClips, sanitizeFileName, textClock,
} from './clipExport';
import { readWavInfo } from './audio';
import { FFMPEG, FFPROBE } from './testHelpers';

const seg = (id: string, start: number, end: number) => ({ id, start, end });

describe('选段排序', () => {
  it('按开始时间排（同起点按结束），去重、丢掉不存在 / 时间无效的段', () => {
    const all = [seg('c', 30, 31), seg('a', 5, 9), seg('b', 5, 6), seg('x', 7, 7), seg('y', NaN, 3)];
    expect(orderSegments(all, ['c', 'a', 'b', 'a', 'x', 'y', 'nope']).map((s) => s.id)).toEqual(['b', 'a', 'c']);
  });
});

describe('余量不越界', () => {
  it('前后各 0.2 秒；不早于 0、不晚于录音总长', () => {
    expect(padRanges([seg('a', 0.1, 2)], [seg('a', 0.1, 2)], 100, null)).toEqual([{ id: 'a', start: 0, end: 2.2 }]);
    expect(padRanges([seg('z', 98, 99.9)], [seg('z', 98, 99.9)], 100, null)).toEqual([{ id: 'z', start: 97.8, end: 100 }]);
  });

  it('不伸进相邻发言：最多到间隙的一半；和相邻段重叠时不加', () => {
    const all = [seg('p', 0, 10), seg('a', 10.1, 12), seg('n', 12.3, 15), seg('o', 14, 20)];
    expect(padRanges([seg('a', 10.1, 12)], all, 100, null)).toEqual([{ id: 'a', start: 10.05, end: 12.15 }]);
    // n 和后一段 o 重叠：后面不加余量
    expect(padRanges([seg('n', 12.3, 15)], all, 100, null)[0]!.end).toBe(15);
    // 前一段离得远：照常 0.2
    expect(padRanges([seg('n', 12.3, 15)], all, 100, null)[0]!.start).toBe(12.15);
  });

  it('不越过所在文件的头尾（文件交界是接起来的，不把另一份文件的声音带进来）', () => {
    const spans = [{ offsetSec: 0, durationSec: 10 }, { offsetSec: 10, durationSec: 5 }];
    expect(padRanges([seg('a', 9.95, 9.99)], [seg('a', 9.95, 9.99)], 15, spans)).toEqual([{ id: 'a', start: 9.75, end: 10 }]);
    expect(padRanges([seg('b', 10.05, 11)], [seg('b', 10.05, 11)], 15, spans)).toEqual([{ id: 'b', start: 10, end: 11.2 }]);
    // 跨文件的段：头尾各自按所在文件夹住
    expect(padRanges([seg('c', 9.5, 10.5)], [seg('c', 9.5, 10.5)], 15, spans)).toEqual([{ id: 'c', start: 9.3, end: 10.7 }]);
  });
});

describe('映射到源文件与段间静音', () => {
  const spans = [{ offsetSec: 0, durationSec: 10 }, { offsetSec: 10, durationSec: 5 }];
  it('每段映射到所在文件的偏移；第一段前不加静音，后面每段前 0.5 秒', () => {
    const p = mapToSources([{ id: 'a', start: 1, end: 2 }, { id: 'b', start: 11, end: 12.5 }], spans);
    expect(p).toEqual([
      { segId: 'a', start: 1, end: 2, gapBefore: 0, source: { index: 0, from: 1, to: 2 } },
      { segId: 'b', start: 11, end: 12.5, gapBefore: CLIP_GAP_SEC, source: { index: 1, from: 1, to: 2.5 } },
    ]);
  });
  it('一段跨两份文件：拆成两片接上，中间不加静音', () => {
    const p = mapToSources([{ id: 'x', start: 0, end: 0.5 }, { id: 'c', start: 9.3, end: 10.7 }], spans);
    expect(p.slice(1)).toEqual([
      { segId: 'c', start: 9.3, end: 10, gapBefore: CLIP_GAP_SEC, source: { index: 0, from: 9.3, to: 10 } },
      { segId: 'c', start: 10, end: 10.7, gapBefore: 0, source: { index: 1, from: 0, to: 0.7 } },
    ]);
  });
  it('没有时间轴 / 落在所有文件之外：交给转写副本（source = null）', () => {
    expect(mapToSources([{ id: 'a', start: 1, end: 2 }], null)[0]!.source).toBeNull();
    expect(mapToSources([{ id: 'a', start: 20, end: 21 }], spans)[0]!.source).toBeNull();
  });
});

describe('文件名与文字稿', () => {
  it('去掉系统不允许的字符和控制字符、首尾的点和空格；Windows 保留名加下划线；太长截断', () => {
    expect(sanitizeFileName('周例会: A/B <草稿>?*|"x"\u0001.')).toBe('周例会_ A_B _草稿_x_');
    expect(sanitizeFileName('  ..  ')).toBe('meeting');
    expect(sanitizeFileName('CON')).toBe('_CON');
    expect(Array.from(sanitizeFileName('长'.repeat(300))).length).toBe(100);
  });
  it('时刻：12分05秒、1时02分05秒；文字稿 mm:ss', () => {
    expect(fileClock(725.9)).toBe('12分05秒');
    expect(fileClock(3725)).toBe('1时02分05秒');
    expect(textClock(725.9)).toBe('12:05');
    expect(textClock(3725)).toBe('1:02:05');
  });
  it('默认名：一段 = 会议_发言人_起-止；多段同一人 = 会议_发言人_所选N段；多人 = 会议_所选N段', () => {
    expect(clipBaseName('周例会', [{ start: 725, end: 820, speakerName: '张三' }])).toBe('周例会_张三_12分05秒-13分40秒');
    expect(clipBaseName('周例会', [{ start: 1, end: 2, speakerName: '张三' }, { start: 5, end: 6, speakerName: '张三' }])).toBe('周例会_张三_所选2段');
    expect(clipBaseName('周例会/第3次', [{ start: 1, end: 2, speakerName: '张三' }, { start: 5, end: 6, speakerName: '李四' }, { start: 9, end: 10, speakerName: '张三' }])).toBe('周例会_第3次_所选3段');
  });
  it('文字稿：会议、时间、每段「[起 - 止] 发言人」+ 确认后的文字', () => {
    const t = clipsText({ meetingTitle: '周例会', meetingTime: '2026-12-01 10:00', segs: [
      { id: 'a', start: 5, end: 9, speakerLabel: 'S1', speakerName: '张三', text: '设备下周到。' },
      { id: 'b', start: 65, end: 70, speakerLabel: 'S2', speakerName: '客户 王总', text: ' 好的 ' },
    ] });
    expect(t).toBe('会议：周例会\n会议时间：2026-12-01 10:00\n导出 2 段发言（按时间顺序，录音里段与段之间有约 0.5 秒静音）\n\n[00:05 - 00:09] 张三\n设备下周到。\n\n[01:05 - 01:10] 客户 王总\n好的\n');
  });
});

// ─── 真截取：原始文件用「样本编号」编码（左声道 = 编号 % 32768，右声道 = 文件号×100 + 编号 / 32768），读输出就知道截的是哪个样本 ───

const RATE = 44100;
function writeIndexWav(path: string, seconds: number, fileNo: number): void {
  const frames = Math.round(seconds * RATE);
  const data = Buffer.alloc(frames * 4);
  for (let i = 0; i < frames; i++) {
    data.writeInt16LE(i % 32768, i * 4);
    data.writeInt16LE(fileNo * 100 + Math.floor(i / 32768), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'ascii'); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8, 'ascii'); h.write('fmt ', 12, 'ascii');
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 4, 28);
  h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36, 'ascii'); h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
}
function write16k(path: string, seconds: number): void {
  const n = Math.round(seconds * 16000);
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) data.writeInt16LE(Math.round(8000 * Math.sin(i / 7)), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'ascii'); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8, 'ascii'); h.write('fmt ', 12, 'ascii');
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36, 'ascii'); h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
}
/** 输出里第 t 秒那个样本：{ file, index }（静音返回 null） */
function sampleAt(path: string, t: number): { file: number; index: number } | null {
  const info = readWavInfo(path);
  const frame = Math.round(t * info.sampleRate);
  const buf = Buffer.alloc(4);
  const fd = openSync(path, 'r');
  try { readSync(fd, buf, 0, 4, info.dataOffset + frame * 4); } finally { closeSync(fd); }
  const l = buf.readInt16LE(0);
  const r = buf.readInt16LE(2);
  if (l === 0 && r === 0) return null;
  return { file: Math.floor(r / 100), index: (r % 100) * 32768 + l };
}

describe.skipIf(!FFMPEG)('renderClips：真 ffmpeg 从原始文件截取', () => {
  let dir = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'mm-clip-'));
    writeIndexWav(join(dir, 'a.wav'), 2, 1);
    writeIndexWav(join(dir, 'b.wav'), 1.5, 2);
    write16k(join(dir, 'audio16k.wav'), 3.5);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('两段（第二段跨文件）：原采样率 / 声道、段间 0.5 秒静音、每片截对样本位置', async () => {
    const spans = [{ offsetSec: 0, durationSec: 2 }, { offsetSec: 2, durationSec: 1.5 }];
    const segs = [seg('s1', 0.5, 0.8), seg('s2', 1.9, 2.3)];
    const pieces = mapToSources(padRanges(segs, segs, 3.5, spans), spans);
    const out = join(dir, 'out.wav');
    const r = await renderClips({ pieces, sources: [{ path: join(dir, 'a.wav'), name: 'a.wav' }, { path: join(dir, 'b.wav'), name: 'b.wav' }], wav16k: join(dir, 'audio16k.wav'), outPath: out, ffmpeg: FFMPEG, ffprobe: FFPROBE });
    expect(r).toMatchObject({ from: 'original', sampleRate: RATE, channels: 2 });
    // 0.3~1.0（0.7）+ 静音 0.5 + 1.7~2.0（0.3）+ 2.0~2.5（0.5）= 2.0 秒
    expect(r.durationSec).toBeCloseTo(2.0, 2);
    const near = (got: { file: number; index: number } | null, file: number, sec: number) => {
      expect(got?.file).toBe(file);
      expect(Math.abs(got!.index - Math.round(sec * RATE))).toBeLessThanOrEqual(2);
    };
    near(sampleAt(out, 0), 1, 0.3);
    near(sampleAt(out, 0.69), 1, 0.99);
    expect(sampleAt(out, 0.95)).toBeNull(); // 段间静音
    near(sampleAt(out, 1.2), 1, 1.7);
    near(sampleAt(out, 1.5), 2, 0); // 跨文件：接上后一份文件的开头
    near(sampleAt(out, 1.99), 2, 0.49);
  });

  it('原始文件不在：回落 16k 转写副本并说明；副本也不在：报错且不留半个文件', async () => {
    const spans = [{ offsetSec: 0, durationSec: 2 }, { offsetSec: 2, durationSec: 1.5 }];
    const pieces = mapToSources([{ id: 'a', start: 0.3, end: 1.0 }, { id: 'b', start: 2.2, end: 2.6 }], spans);
    const out = join(dir, 'fallback.wav');
    const r = await renderClips({ pieces, sources: [{ path: join(dir, 'nope.wav'), name: 'nope.wav' }, { path: join(dir, 'b.wav'), name: 'b.wav' }], wav16k: join(dir, 'audio16k.wav'), outPath: out, ffmpeg: FFMPEG, ffprobe: FFPROBE });
    expect(r.from).toBe('mixed');
    expect(r.note).toContain('16k 单声道副本');
    expect(r.durationSec).toBeCloseTo(0.7 + 0.5 + 0.4, 2);
    const r2 = await renderClips({ pieces, sources: null, wav16k: join(dir, 'audio16k.wav'), outPath: join(dir, 'copy.wav'), ffmpeg: null, ffprobe: null });
    expect(r2).toMatchObject({ from: 'transcode16k', sampleRate: 16000, channels: 1 });
    expect(r2.durationSec).toBeCloseTo(1.6, 2);
    await expect(renderClips({ pieces, sources: null, wav16k: join(dir, 'gone.wav'), outPath: join(dir, 'none.wav'), ffmpeg: null, ffprobe: null })).rejects.toThrow('找不到这场会议的录音文件');
    expect(() => readWavInfo(join(dir, 'none.wav'))).toThrow();
  });
});
