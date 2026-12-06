import { describe, expect, it } from 'vitest';
import { ASR_AUDIO_MAX_SEC, ASR_MERGE_MAX_GAP_SEC, ASR_MERGE_MAX_SEC, ASR_PAD_SEC, asrChunkAudio, planAsrChunks } from './asrChunks';

const sl = (start: number, end: number) => ({ start, end, speech: Math.round((end - start) * 1000) / 1000 });

describe('planAsrChunks 同一个人挨着的片拼成一块', () => {
  it('同人、停顿不超过上限、整块不超过上限 → 一块', () => {
    const chunks = planAsrChunks([sl(0, 4), sl(4.6, 9), sl(9.5, 12)], ['S1', 'S1', 'S1']);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toMatchObject({ start: 0, end: 12, label: 'S1', sliceIndices: [0, 1, 2] });
    expect(chunks[0]!.speech).toBeCloseTo(4 + 4.4 + 2.5, 3);
  });

  it('上限是实测定的：同人停顿 3 秒、整块 18 秒（2026-12-05 以前停顿上限 1.8 秒）', () => {
    expect(ASR_MERGE_MAX_GAP_SEC).toBe(3);
    expect(ASR_MERGE_MAX_SEC).toBe(18);
    // 停顿 2.5 秒：拼成一块，音频是连续的一整段（停顿那一截也在里面 —— 那里常有切片没切到的轻声）
    const chunks = planAsrChunks([sl(0, 5), sl(7.5, 12)], ['S1', 'S1']);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toMatchObject({ start: 0, end: 12, sliceIndices: [0, 1] });
    // 停顿 3.2 秒：各一块
    expect(planAsrChunks([sl(0, 5), sl(8.2, 12)], ['S1', 'S1'])).toHaveLength(2);
  });

  it('停顿超过上限 → 另起一块', () => {
    const chunks = planAsrChunks([sl(0, 4), sl(4 + ASR_MERGE_MAX_GAP_SEC + 0.1, 9)], ['S1', 'S1']);
    expect(chunks.map(c => c.sliceIndices)).toEqual([[0], [1]]);
  });

  it('拼上去会超过整块上限 → 另起一块', () => {
    const chunks = planAsrChunks([sl(0, 10), sl(10.5, ASR_MERGE_MAX_SEC + 0.5)], ['S1', 'S1']);
    expect(chunks.map(c => c.sliceIndices)).toEqual([[0], [1]]);
    // 刚好不超过时拼
    expect(planAsrChunks([sl(0, 10), sl(10.5, ASR_MERGE_MAX_SEC)], ['S1', 'S1'])).toHaveLength(1);
  });

  it('换了人 → 各一块；没给标签的片当 S1', () => {
    const chunks = planAsrChunks([sl(0, 4), sl(4.5, 8), sl(8.5, 12)], ['S1', 'S2', '']);
    expect(chunks.map(c => c.label)).toEqual(['S1', 'S2', 'S1']);
  });

  it('别人插的话（哪怕只有一个「嗯」）一定把块断开：不跨过去接，纪要里谁先谁后和录音一致', () => {
    // A 说 0~6 秒，B 在 6.4~7.2 秒插一句，A 7.6~12 秒接着说
    const chunks = planAsrChunks([sl(0, 6), sl(6.4, 7.2), sl(7.6, 12)], ['S1', 'S2', 'S1']);
    expect(chunks.map(c => [c.label, c.sliceIndices])).toEqual([['S1', [0]], ['S2', [1]], ['S1', [2]]]);
    // 问一句、答一个字、再问一句：一片一块，先后不动
    const s: ReturnType<typeof sl>[] = [];
    const l: string[] = [];
    for (let k = 0; k < 5; k++) { s.push(sl(k * 4, k * 4 + 3)); l.push('S1'); s.push(sl(k * 4 + 3.1, k * 4 + 3.9)); l.push('S2'); }
    expect(planAsrChunks(s, l).map(c => c.sliceIndices)).toEqual(s.map((_, i) => [i]));
  });

  it('每一片恰好进一块、块里的片是连续的；各块按时间先后、互不重叠', () => {
    const s: ReturnType<typeof sl>[] = [];
    const l: string[] = [];
    let t = 0;
    for (let i = 0; i < 200; i++) {
      const d = 0.4 + ((i * 37) % 50) / 10;
      s.push(sl(Math.round(t * 100) / 100, Math.round((t + d) * 100) / 100));
      l.push(`S${1 + ((i * 7 + (i % 3)) % 3)}`);
      t += d + ((i * 13) % 20) / 10;
    }
    const chunks = planAsrChunks(s, l);
    expect(chunks.flatMap(c => c.sliceIndices)).toEqual(s.map((_, i) => i));
    for (let k = 1; k < chunks.length; k++) expect(chunks[k]!.start).toBeGreaterThanOrEqual(chunks[k - 1]!.end);
    for (const c of chunks) {
      for (const i of c.sliceIndices) expect(l[i]).toBe(c.label);
      if (c.sliceIndices.length > 1) expect(c.end - c.start).toBeLessThanOrEqual(ASR_MERGE_MAX_SEC + 1e-6);
      expect(c.start).toBe(s[c.sliceIndices[0]!]!.start);
      expect(c.end).toBe(s[c.sliceIndices[c.sliceIndices.length - 1]!]!.end);
    }
  });
});

describe('asrChunkAudio 送转写的音频两头各多带一点', () => {
  it('每块两头各多带 0.2 秒；块本身的起止时间不动', () => {
    expect(ASR_PAD_SEC).toBe(0.2);
    const slices = [sl(1, 3), sl(4, 8), sl(9, 12)];
    const chunks = planAsrChunks(slices, ['S1', 'S2', 'S1']);
    const before = JSON.stringify(chunks);
    expect(asrChunkAudio(chunks)).toEqual([{ start: 0.8, end: 3.2 }, { start: 3.8, end: 8.2 }, { start: 8.8, end: 12.2 }]);
    expect(JSON.stringify(chunks)).toBe(before);
  });

  it('不看前后隔多远，一律多带：停顿不到 0.4 秒时两块送去的音频重叠一点（实测比「各带到停顿一半」好）', () => {
    const slices = [sl(0.5, 3), sl(3.2, 6), sl(6.01, 9)];
    const chunks = planAsrChunks(slices, ['S1', 'S2', 'S3']);
    expect(asrChunkAudio(chunks)).toEqual([{ start: 0.3, end: 3.2 }, { start: 3, end: 6.2 }, { start: 5.81, end: 9.2 }]);
  });

  it('紧贴着的换人位置（按声纹估出来的，常把一个字切成两半）：两边各伸进对方 0.2 秒；块本身还是紧贴着、不重叠', () => {
    // A 0.5~5 秒，B 5~9 秒紧接着，再隔 2 秒 A 11~14 秒
    const slices = [sl(0.5, 5), sl(5, 9), sl(11, 14)];
    const chunks = planAsrChunks(slices, ['S1', 'S2', 'S1']);
    expect(asrChunkAudio(chunks)).toEqual([{ start: 0.3, end: 5.2 }, { start: 4.8, end: 9.2 }, { start: 10.8, end: 14.2 }]);
    expect(chunks.map(c => [c.start, c.end])).toEqual([[0.5, 5], [5, 9], [11, 14]]);
  });

  it('紧贴和差 10 毫秒带的一样多（上游切片的边界落在哪一帧是碰运气的，不能因此差出 0.2 秒）', () => {
    const abut = asrChunkAudio(planAsrChunks([sl(1, 5), sl(5, 9)], ['S1', 'S2']));
    const near = asrChunkAudio(planAsrChunks([sl(1, 5), sl(5.01, 9)], ['S1', 'S2']));
    expect(abut[0]!.end - 5).toBeCloseTo(0.2, 6);
    expect(near[0]!.end - 5).toBeCloseTo(0.2, 6);
    expect(5 - abut[1]!.start).toBeCloseTo(0.2, 6);
    expect(5.01 - near[1]!.start).toBeCloseTo(0.2, 6);
  });

  it('录音开头不会带到 0 秒以前；最后一块后面照样多带（转写进程按录音长度截）', () => {
    const slices = [sl(0.05, 2), sl(5, 7)];
    expect(asrChunkAudio(planAsrChunks(slices, ['S1', 'S2']))).toEqual([{ start: 0, end: 2.2 }, { start: 4.8, end: 7.2 }]);
    expect(asrChunkAudio(planAsrChunks([sl(0, 2)], ['S1']))).toEqual([{ start: 0, end: 2.2 }]);
  });

  it('同人拼起来的块：按整块的两头算（块里面的停顿本来就在音频里）', () => {
    const slices = [sl(2, 5), sl(6, 9), sl(10, 12)];
    const chunks = planAsrChunks(slices, ['S1', 'S1', 'S2']);
    expect(chunks.map(c => c.sliceIndices)).toEqual([[0, 1], [2]]);
    expect(asrChunkAudio(chunks)).toEqual([{ start: 1.8, end: 9.2 }, { start: 9.8, end: 12.2 }]);
  });

  it('多带不把一块音频撑过 20 秒：快到上限的少带一点，到了上限（或更长）的不带', () => {
    expect(ASR_AUDIO_MAX_SEC).toBe(20);
    const audio = asrChunkAudio([{ start: 10, end: 29.5 }, { start: 40, end: 59.8 }, { start: 70, end: 90 }, { start: 100, end: 125 }, { start: 0.05, end: 19.95 }]);
    expect(audio).toEqual([{ start: 9.8, end: 29.7 }, { start: 39.9, end: 59.9 }, { start: 70, end: 90 }, { start: 100, end: 125 }, { start: 0, end: 20 }]);
    for (const a of audio.slice(0, 3)) expect(a.end - a.start).toBeLessThanOrEqual(ASR_AUDIO_MAX_SEC + 1e-9);
  });

  it('pad = 0 / 负数 → 原样；没有块 → 空', () => {
    const chunks = planAsrChunks([sl(1, 3), sl(4, 8)], ['S1', 'S2']);
    expect(asrChunkAudio(chunks, 0)).toEqual([{ start: 1, end: 3 }, { start: 4, end: 8 }]);
    expect(asrChunkAudio(chunks, -1)).toEqual([{ start: 1, end: 3 }, { start: 4, end: 8 }]);
    expect(asrChunkAudio([])).toEqual([]);
  });

  it('每块恰好比块本身前后各长 0.2 秒（开头截到 0），和块一一对应、不改顺序', () => {
    const s: ReturnType<typeof sl>[] = [];
    const l: string[] = [];
    let t = 0.1;
    for (let i = 0; i < 300; i++) {
      const d = 0.4 + ((i * 37) % 50) / 10;
      s.push(sl(Math.round(t * 100) / 100, Math.round((t + d) * 100) / 100));
      l.push(`S${1 + ((i * 7 + (i % 3)) % 3)}`);
      t += d + ((i * 13) % 20) / 10;
    }
    const chunks = planAsrChunks(s, l);
    const audio = asrChunkAudio(chunks);
    expect(audio).toHaveLength(chunks.length);
    audio.forEach((a, k) => {
      expect(a.start).toBeCloseTo(Math.max(0, chunks[k]!.start - ASR_PAD_SEC), 6);
      expect(a.end).toBeCloseTo(chunks[k]!.end + ASR_PAD_SEC, 6);
      expect(a.end).toBeGreaterThan(a.start);
      if (k > 0) expect(a.start).toBeGreaterThanOrEqual(audio[k - 1]!.start);
    });
  });
});
