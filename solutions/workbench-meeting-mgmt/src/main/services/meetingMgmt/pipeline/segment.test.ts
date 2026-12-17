import { describe, expect, it } from 'vitest';
import { adaptiveThreshold, planSlices, smoothDb, speechMask, type PlannedSlice } from './slice';
import { applyCutsTrimmed, findIslandCandidates, findLocalSpeakerCuts, isInterjectionIsland, splitAtOverlaps, splitIslands, findViterbiSpeakerCuts, refineSlicesBySpeaker, snapToAcousticValley, type WindowEmbedding } from './segment';
import { fakeWorkerFactory, speakerVector } from './testHelpers';

const ROOM = speakerVector(99);
function voice(spk: number, salt: number, noise = 0.25, room = 0.6): number[] {
  const own = speakerVector(spk, noise, salt);
  const v = own.map((x, k) => x + room * ROOM[k]!);
  const n = Math.hypot(...v);
  return v.map(x => x / n);
}

function makeDbAndMask(totalSec: number, silences: Array<[number, number]> = []): { rawDb: Float32Array; db: Float32Array; mask: Uint8Array } {
  const n = Math.round(totalSec * 100);
  const rawDb = new Float32Array(n).fill(-20);
  // 首尾和指定区间放底噪
  for (let i = 0; i < Math.min(n, 40); i++) rawDb[i] = -55;
  for (let i = Math.max(0, n - 40); i < n; i++) rawDb[i] = -55;
  for (const [a, b] of silences) {
    for (let i = Math.max(0, Math.round(a * 100)); i < Math.min(n, Math.round(b * 100)); i++) rawDb[i] = -55;
  }
  const db = smoothDb(rawDb, 5);
  const mask = speechMask(db, adaptiveThreshold(db));
  return { rawDb, db, mask };
}

function makeWindows(slice: PlannedSlice, speakerAt: (midSec: number) => number, opts: { winSec?: number; hopSec?: number; noise?: number } = {}): WindowEmbedding[] {
  const winSec = opts.winSec ?? 1.0;
  const hopSec = opts.hopSec ?? 0.2;
  const out: WindowEmbedding[] = [];
  let k = 0;
  for (let t = slice.start; t + winSec <= slice.end + 0.01; t += hopSec) {
    const e = Math.min(slice.end, t + winSec);
    out.push({ s: Math.round(t * 1000) / 1000, e: Math.round(e * 1000) / 1000, emb: voice(speakerAt((t + e) / 2), k++, opts.noise ?? 0.2) });
  }
  return out;
}

describe('segment（插话 / 换人细切）', () => {
  it('snapToAcousticValley：优先对齐到微停顿中点，无停顿时对齐到能量谷', () => {
    const { db, mask } = makeDbAndMask(10, [[4.85, 5.15]]);
    const snapped = snapToAcousticValley(5.1, 1, 9, db, mask);
    expect(snapped).toBeGreaterThanOrEqual(4.9);
    expect(snapped).toBeLessThanOrEqual(5.1);

    const { db: db2, mask: mask2 } = makeDbAndMask(10);
    for (let f = 490; f <= 496; f++) db2[f] = -36;
    const snapped2 = snapToAcousticValley(5.0, 1, 9, db2, mask2);
    expect(snapped2).toBeGreaterThanOrEqual(4.85);
    expect(snapped2).toBeLessThanOrEqual(5.02);
  });

  it('applyCutsTrimmed：拆分子片并裁掉微停顿静音，保留真实间隙', () => {
    const { mask } = makeDbAndMask(12, [[5.0, 5.4]]);
    const base: PlannedSlice = { start: 0.4, end: 11.6, speech: 10.8 };
    const subs = applyCutsTrimmed(base, [5.2], mask);
    expect(subs).toHaveLength(2);
    expect(subs[0]!.end).toBeLessThan(5.25);
    expect(subs[1]!.start).toBeGreaterThan(5.15);
    expect(subs[1]!.start).toBeGreaterThanOrEqual(subs[0]!.end);
  });

  it('findLocalSpeakerCuts：无停顿的 A→B 换人准确切开；单人高噪声/混响独白不误切', () => {
    const { db, mask } = makeDbAndMask(14, [[6.9, 7.1]]);
    const slice: PlannedSlice = { start: 0.4, end: 13.6, speech: 13.0 };
    const winsAB = makeWindows(slice, m => (m < 7.0 ? 1 : 2));
    const cutsAB = findLocalSpeakerCuts(slice, winsAB, db, mask);
    expect(cutsAB).toHaveLength(1);
    expect(cutsAB[0]!).toBeGreaterThan(6.5);
    expect(cutsAB[0]!).toBeLessThan(7.5);

    // 单人独白即使有较强帧间噪声（模拟混响），宽上下文一致 → 0 误切
    const winsMono = makeWindows(slice, () => 1, { noise: 0.9 });
    expect(findLocalSpeakerCuts(slice, winsMono, db, mask)).toEqual([]);
  });

  it('findLocalSpeakerCuts：检测 A→B→A 中途短插话并成对切出入口和出口', () => {
    const { db, mask } = makeDbAndMask(15, [[6.0, 6.2], [7.4, 7.6]]);
    const slice: PlannedSlice = { start: 0.4, end: 14.6, speech: 13.8 };
    const winsABA = makeWindows(slice, m => (m >= 6.1 && m <= 7.5 ? 2 : 1));
    const cuts = findLocalSpeakerCuts(slice, winsABA, db, mask);
    expect(cuts.length).toBeGreaterThanOrEqual(2);
    expect(cuts.some(c => Math.abs(c - 6.1) < 0.5)).toBe(true);
    expect(cuts.some(c => Math.abs(c - 7.5) < 0.5)).toBe(true);
  });

  it('findViterbiSpeakerCuts：利用全局发言人原型切出段首短插话，单人段不误切', () => {
    const { db, mask } = makeDbAndMask(12, [[2.0, 2.2]]);
    const slice: PlannedSlice = { start: 0.4, end: 11.6, speech: 11.0 };
    const protos = [voice(1, 100, 0.05), voice(2, 200, 0.05)];
    const wins = makeWindows(slice, m => (m < 2.1 ? 2 : 1));
    const cuts = findViterbiSpeakerCuts(slice, wins, protos, db, mask);
    expect(cuts).toHaveLength(1);
    expect(Math.abs(cuts[0]! - 2.1)).toBeLessThan(0.5);

    const mono = makeWindows(slice, () => 1, { noise: 0.4 });
    expect(findViterbiSpeakerCuts(slice, mono, protos, db, mask)).toEqual([]);
  });

  it('refineSlicesBySpeaker：真实插话保持切开，单人整段即使候选误切也会合回完整切片', async () => {
    // 0.4~13.6：A(0.4~5.9) + B 短插话(6.1~7.6，仅 0.2s 间隙未被 planSlices 切开) + A(7.8~13.6)
    // 15.0~22.0：B 单人完整发言
    const { rawDb } = makeDbAndMask(23, [[5.9, 6.1], [7.6, 7.8], [13.6, 15.0]]);
    const baseSlices = planSlices(rawDb);
    expect(baseSlices).toHaveLength(2);
    const spkAt = (s: number, e: number) => {
      const m = (s + e) / 2;
      if (m > 14.3) return 2;
      return m >= 6.0 && m <= 7.7 ? 2 : 1;
    };
    const refined = await refineSlicesBySpeaker({
      spec: { python: 'py', pluginsDir: '', model: '', modelsDir: '', campp: '/fake.onnx', threads: 2, env: {} },
      wavPath: '/fake.wav',
      rawDb,
      baseSlices,
      voiceprints: [],
      threshold: 0.55,
      workers: 1,
      createWorker: fakeWorkerFactory({ emb: (s, e, k) => voice(spkAt(s, e), Math.round(s * 10) + k, 0.2) }),
    });
    // 第一段拆成 A / B / A 三段，第二段 B 保持 1 段 → 共 4 段
    expect(refined.slices).toHaveLength(4);
    expect(refined.splitCount).toBe(2);
    expect(refined.embs.every(e => Array.isArray(e) && e.length === 192)).toBe(true);
  });

  it('refineSlicesBySpeaker：双声纹空间混合（聚类用 ERes2NetV2、认人回落 CAM++）时 Viterbi 原型仍落在窗口向量空间', async () => {
    // 换人点在 1.4s（距片头 0.4s 仅 1.0s < 局部切分 1.3s 边距，只能由 Stage 2B Viterbi 检出），
    // 且窗口落在 emb2 空间、声纹含正常 vector2 与 NaN 损坏向量
    const { rawDb } = makeDbAndMask(23, [[1.35, 1.5], [13.6, 15.0]]);
    const baseSlices = planSlices(rawDb);
    const spkAt = (s: number, e: number) => {
      const m = (s + e) / 2;
      if (m > 14.3) return 2;
      return m < 1.42 ? 2 : 1;
    };
    const refined = await refineSlicesBySpeaker({
      spec: { python: 'py', pluginsDir: '', model: '', modelsDir: '', campp: '/c1.onnx', campp2: '/c2.onnx', threads: 2, env: {} },
      wavPath: '/fake.wav',
      rawDb,
      baseSlices,
      voiceprints: [
        { personId: 'p1', vector: voice(1, 501, 0.05), vector2: speakerVector(1 + 30, 0.05, 501) },
        { personId: 'pBad', vector: [Number.NaN, 1, 2], vector2: [Number.NaN, 1, 2] },
      ],
      threshold: 0.55,
      workers: 1,
      createWorker: fakeWorkerFactory({
        emb: (s, e, k) => voice(spkAt(s, e), Math.round(s * 10) + k, 0.15),
        emb2: (s, e, k) => speakerVector(spkAt(s, e) + 30, 0.15, Math.round(s * 10) + k),
      }),
    });
    expect(refined.slices.length).toBeGreaterThanOrEqual(3);
    expect(refined.slices[0]!.end).toBeLessThan(1.8);
  });
});

describe('重叠切分 / 插话孤岛', () => {
  it('在重叠中点切开，两边不足 0.8 秒的不切；没有重叠时原样返回', () => {
    const { mask } = makeDbAndMask(12);
    const sl: PlannedSlice[] = [{ start: 0.5, end: 10, speech: 9.5 }];
    expect(splitAtOverlaps(sl, [], mask)).toEqual({ slices: sl, cuts: 0 });
    const r = splitAtOverlaps(sl, [[4, 5], [0.6, 0.9], [9.5, 9.9]], mask);
    expect(r.cuts).toBe(1);
    expect(r.slices.map(x => [x.start, x.end])).toEqual([[0.5, 4.5], [4.5, 10]]);
  });

  it('长段中间停顿隔开的短块才算孤岛候选，两侧都要有 ≥ 1 秒语音', () => {
    const { mask } = makeDbAndMask(12, [[4, 4.3], [4.7, 5.0], [10.6, 10.9]]);
    const c = findIslandCandidates([{ start: 0.5, end: 11.5, speech: 10 }], mask);
    expect(c.length).toBe(1);
    expect(c[0]!.s).toBeCloseTo(4.3, 1);
    expect(c[0]!.e).toBeCloseTo(4.7, 1);
    expect(findIslandCandidates([{ start: 0.5, end: 11.5, speech: 2 }], mask)).toEqual([]);
  });

  it('孤岛不像两翼、两翼彼此很像才算插话', () => {
    const a1 = voice(1, 1, 0.1, 0); const a2 = voice(1, 2, 0.1, 0); const b = voice(2, 3, 0.1, 0);
    expect(isInterjectionIsland(b, a1, a2)).toBe(true);
    expect(isInterjectionIsland(voice(1, 4, 0.1, 0), a1, a2)).toBe(false);
    expect(isInterjectionIsland(b, a1, voice(3, 5, 0.1, 0))).toBe(false);
    expect(isInterjectionIsland(null, a1, a2)).toBe(false);
  });

  it('两个插话挨着（中间不到 0.3 秒）：中间的零头并进后一个插话，切完首尾相接、一点音频都不丢', async () => {
    // A 0.4~2.4 | 插话 2.6~3.0 | 插话 3.2~3.6 | A 3.8~6.6（间隙都是 0.2 秒）
    const mask = new Uint8Array(700);
    for (const [a, b] of [[40, 240], [260, 300], [320, 360], [380, 660]] as const) mask.fill(1, a, b);
    const sl: PlannedSlice = { start: 0.4, end: 6.6, speech: 5.6 };
    // 短的（插话本身）是 B，长的两翼是 A
    const emb = (s: number, e: number, k: number) => voice(e - s < 1 ? 2 : 1, k, 0.05, 0);
    const r = await splitIslands({ slices: [sl], embs: [voice(1, 0, 0.05, 0)], emb2s: [null] }, mask,
      { python: 'py', pluginsDir: '', model: '', modelsDir: '', campp: '/fake.onnx', threads: 1, env: {} }, '/fake.wav',
      { workers: 1, createWorker: fakeWorkerFactory({ emb }) }, 1, 0);
    expect(r.islands).toEqual([false, true, true, false]);
    expect(r.slices[0]!.start).toBe(0.4);
    expect(r.slices[r.slices.length - 1]!.end).toBe(6.6);
    for (let k = 1; k < r.slices.length; k++) expect(r.slices[k]!.start).toBe(r.slices[k - 1]!.end);
  });
});
