/**
 * 基于声纹的段内插话 / 换人细切（在转写之前执行）：
 *
 * 仅靠 0.5 秒静音停顿切片时，停顿短于 0.5 秒的快速抢话、短句插话（A→B→A）或轻微重叠会被并进同一切片，
 * 既让多个人的文字混成一段，也会把声纹混合成「中间态」导致认错人或漏掉整句转写。
 *
 * 两阶段策略（零新增外部依赖，复用本机 CAM++ / ERes2NetV2 批量推理）：
 *   1. 对能量切片做 1.0s 窗 / 0.2s 步长的批量声纹扫描，识别两类局部变化：
 *      - 步阶换人（A→B）：非重叠左右窗余弦跌破自适应门限（抗混响过切）且更宽上下文仍不一致；
 *      - 短插话孤岛（A→B→A）：两侧语境高度一致、中间 0.5~3.5s 明显偏离两侧，同时切出入口与出口。
 *      所有切点对齐到 ±0.45s 内最近的微停顿或能量谷，并裁掉两端静音余量保留真实停顿。
 *   2. 聚类得到本场全局发言人原型（叠加本场已注册参会人声纹），对每片滑窗序列跑 Viterbi 解码，
 *      补抓段首 / 段尾短插话和相近音色间的换人。
 *   3. 对候选子片跑一次说话人归类，把同属一个原切片且归为同一人的相邻子片**重新合回完整句子**
 *      （保证单人独白 / 混响 / 噪声下 0 误切，不把正常句子切碎伤转写），再把干净的单人切片交给 ASR。
 */
import { adaptiveThreshold, DEFAULT_SLICE_OPTIONS, smoothDb, speechMask, type PlannedSlice } from './slice';
import { diarize, dot } from './diarize';
import { scanSlices, type RunSlicesOptions, type ScanSlicesOptions, type SliceOutput, type WorkerSpec } from './workerPool';

export interface WindowEmbedding {
  s: number;
  e: number;
  emb: number[];
}

export interface RefinedSlicesResult {
  slices: PlannedSlice[];
  embs: Array<number[] | null>;
  emb2s: Array<number[] | null>;
  /** 新增切分出的段数（final.length - base.length） */
  splitCount: number;
  /** 与 slices 同序：这一片是从同一人长段中间切出的短插话孤岛（diarize 认人时不归回两侧那个人） */
  islands?: boolean[];
  /** 按「两人同时说话」检测在重叠中点切开的处数 */
  overlapCuts?: number;
}

/**
 * 在「两人同时说话」区间的中点把切片切开（两边各至少 0.8 秒），让前一个人和抢话的人各自认人、各自转写。
 * 2026-11-29 合成会议实测：重叠的两句原来并成一片、整片归给一个人；在中点切开后 7 处重叠两半全部认对人，
 * 两半的转写字错率比整片转写低（中点两侧各丢一点重叠里的字，但不再把两个人的话混成一句）。
 */
export function splitAtOverlaps(slices: PlannedSlice[], overlaps: Array<[number, number]>, mask: Uint8Array, minSideSec = 0.8): { slices: PlannedSlice[]; cuts: number } {
  if (!overlaps.length) return { slices, cuts: 0 };
  const out: PlannedSlice[] = [];
  let cuts = 0;
  for (const sl of slices) {
    const mids = overlaps.map(([a, b]) => (a + b) / 2)
      .filter(m => m - sl.start >= minSideSec && sl.end - m >= minSideSec)
      .sort((a, b) => a - b);
    let cur = sl.start;
    for (const m of mids) {
      if (m - cur < minSideSec) continue;
      out.push({ start: round3(cur), end: round3(m), speech: speechSecIn(mask, cur, m) });
      cur = m;
      cuts++;
    }
    out.push(cur === sl.start ? sl : { start: round3(cur), end: sl.end, speech: speechSecIn(mask, cur, sl.end) });
  }
  return { slices: out, cuts };
}

/** 插话孤岛：单人长段中间被 ≥ 0.18 秒停顿隔开、发声 0.15~1.2 秒、两侧各有 ≥ 1 秒语音的一小块 */
export interface IslandCandidate { slice: number; s: number; e: number; left: [number, number]; right: [number, number] }
export const ISLAND_MIN_GAP_SEC = 0.18;
/** Viterbi 原型：组均值和某位注册的人这么像就当作是他的组（不另放，用他的注册声纹） */
export const PROTO_SAME_PERSON = 0.8;
/** Viterbi 原型：组均值同时和两位注册的人都这么像，是两人混在一起的组（不放） */
export const PROTO_MIXTURE = 0.75;
export function findIslandCandidates(slices: PlannedSlice[], mask: Uint8Array, hopSec = 0.01): IslandCandidate[] {
  const out: IslandCandidate[] = [];
  slices.forEach((sl, si) => {
    if (sl.speech < 2.3) return;
    const f0 = Math.max(0, Math.round(sl.start / hopSec));
    const f1 = Math.min(mask.length, Math.round(sl.end / hopSec));
    const blocks: Array<[number, number]> = [];
    for (let i = f0; i < f1;) {
      if (!mask[i]) { i++; continue; }
      let j = i;
      while (j < f1 && mask[j]) j++;
      const last = blocks[blocks.length - 1];
      if (last && (i - last[1]) * hopSec < ISLAND_MIN_GAP_SEC) last[1] = j; else blocks.push([i, j]);
      i = j;
    }
    for (let k = 1; k < blocks.length - 1; k++) {
      const [a, b] = blocks[k]!;
      const sp = (b - a) * hopSec;
      if (sp < 0.15 || sp > 1.2) continue;
      const left = blocks.slice(0, k).reduce((x, y) => x + (y[1] - y[0]), 0) * hopSec;
      const right = blocks.slice(k + 1).reduce((x, y) => x + (y[1] - y[0]), 0) * hopSec;
      if (left < 1 || right < 1) continue;
      out.push({ slice: si, s: a * hopSec, e: b * hopSec, left: [sl.start, blocks[k - 1]![1] * hopSec], right: [blocks[k + 1]![0] * hopSec, sl.end] });
    }
  });
  return out;
}

/**
 * 判孤岛是不是别人插的话：孤岛与左右两翼都不像（两翼里更像的那侧 < 0.45），而两翼彼此很像（≥ 0.75，确实是同一个人在说）。
 * 阈值按合成调参集定（插话孤岛两翼最像 0.03~0.49、同人孤岛 0.60~0.84；两翼互像 0.80~0.91），验证集与两场真实会议上核过。
 */
export function isInterjectionIsland(emb: number[] | null | undefined, embL: number[] | null | undefined, embR: number[] | null | undefined): boolean {
  if (!emb || !embL || !embR) return false;
  const u = unit(emb);
  const l = unit(embL);
  const r = unit(embR);
  return Math.max(dot(u, l), dot(u, r)) < 0.45 && dot(l, r) >= 0.75;
}

function round3(x: number): number {
  return Math.round(x * 1000) / 1000;
}

function unit(v: ArrayLike<number>): number[] {
  let s = 0;
  for (let i = 0; i < v.length; i++) s += v[i]! * v[i]!;
  const n = Math.sqrt(s);
  return n > 1e-12 ? Array.from(v, x => x / n) : Array.from(v);
}

function meanVec(vecs: number[][]): number[] {
  const d = vecs[0]!.length;
  const out = new Array<number>(d).fill(0);
  for (const v of vecs) for (let k = 0; k < d; k++) out[k]! += v[k]!;
  return unit(out);
}

function speechSecIn(mask: Uint8Array, s: number, e: number, hopSec = 0.01): number {
  const f0 = Math.max(0, Math.round(s / hopSec));
  const f1 = Math.min(mask.length, Math.round(e / hopSec));
  let sp = 0;
  for (let f = f0; f < f1; f++) sp += mask[f]!;
  return round3(sp * hopSec);
}

/** 把候选声纹切点对齐到 ±searchSec 内最近的微停顿（优先 ≥ 80ms 静音隙）或平滑能量谷 */
export function snapToAcousticValley(
  t: number,
  minT: number,
  maxT: number,
  db: Float32Array,
  mask: Uint8Array,
  hopSec = 0.01,
  searchSec = 0.45,
): number {
  const lo = Math.max(Math.round(minT / hopSec), Math.round((t - searchSec) / hopSec));
  const hi = Math.min(Math.round(maxT / hopSec), Math.round((t + searchSec) / hopSec));
  if (lo >= hi) return round3(t);
  let bestGapScore = -Infinity;
  let bestGapMid = -1;
  let i = lo;
  while (i < hi) {
    if (mask[i]) { i++; continue; }
    let j = i;
    while (j < hi && !mask[j]) j++;
    const dur = (j - i) * hopSec;
    if (dur >= 0.08) {
      const mid = ((i + j) / 2) * hopSec;
      const score = dur * 4 - Math.abs(mid - t);
      if (score > bestGapScore) { bestGapScore = score; bestGapMid = mid; }
    }
    i = j;
  }
  if (bestGapMid >= 0) return round3(bestGapMid);
  let bestF = Math.round(t / hopSec);
  let bestCost = Infinity;
  for (let f = lo; f < hi; f++) {
    const e = ((db[f - 2] ?? db[f]!) + (db[f - 1] ?? db[f]!) + db[f]! + (db[f + 1] ?? db[f]!) + (db[f + 2] ?? db[f]!)) / 5;
    const cost = e + Math.abs(f * hopSec - t) * 12;
    if (cost < bestCost) { bestCost = cost; bestF = f; }
  }
  return round3(bestF * hopSec);
}

/** 按切点拆分子片，并按 mask 裁去两端静音（每侧留不超过 padSec 且不超过间隙一半的余量），保留真实停顿间隙 */
export function applyCutsTrimmed(
  slice: PlannedSlice,
  cuts: number[],
  mask: Uint8Array,
  minSubSpeech = 0.25,
  hopSec = 0.01,
  padSec = 0.08,
): PlannedSlice[] {
  if (!cuts.length) return [slice];
  const sorted = cuts.slice().sort((a, b) => a - b);
  const rawBounds = [slice.start, ...sorted, slice.end];
  const merged: Array<{ s: number; e: number; sp: number }> = [];
  for (let i = 0; i < rawBounds.length - 1; i++) {
    const s = rawBounds[i]!;
    const e = rawBounds[i + 1]!;
    const sp = speechSecIn(mask, s, e, hopSec);
    if (sp < minSubSpeech && merged.length) {
      merged[merged.length - 1]!.e = e;
      merged[merged.length - 1]!.sp = speechSecIn(mask, merged[merged.length - 1]!.s, e, hopSec);
    } else if (sp >= minSubSpeech) {
      merged.push({ s, e, sp });
    }
  }
  if (merged.length <= 1) return [slice];

  const voiced = merged.map(m => {
    const f0 = Math.max(0, Math.round(m.s / hopSec));
    const f1 = Math.min(mask.length, Math.round(m.e / hopSec));
    let vs = f0;
    let ve = f1;
    while (vs < ve && !mask[vs]) vs++;
    while (ve > vs && !mask[ve - 1]) ve--;
    return ve <= vs ? { s: f0, e: f1 } : { s: vs, e: ve };
  });
  const padF = Math.round(padSec / hopSec);
  const sliceStartF = Math.round(slice.start / hopSec);
  const sliceEndF = Math.round(slice.end / hopSec);
  return voiced.map((v, k) => {
    const prevEnd = k > 0 ? voiced[k - 1]!.e : sliceStartF;
    const nextStart = k < voiced.length - 1 ? voiced[k + 1]!.s : sliceEndF;
    const padL = k === 0 ? Math.max(0, v.s - sliceStartF) : Math.min(padF, Math.floor((v.s - prevEnd) / 2));
    const padR = k === voiced.length - 1 ? Math.max(0, sliceEndF - v.e) : Math.min(padF, Math.floor((nextStart - v.e) / 2));
    const s = round3((v.s - Math.max(0, padL)) * hopSec);
    const e = round3((v.e + Math.max(0, padR)) * hopSec);
    return { start: s, end: e, speech: speechSecIn(mask, s, e, hopSec) };
  });
}

/**
 * 局部换人 + A-B-A 短插话孤岛检测（纯函数）：
 *   - 步阶换人：自适应本片内部一致性（第 75 分位），混响片门限自动收严；同时核对 ±3s 宽上下文避免单窗抖动误切；
 *   - A-B-A 孤岛：左右 1.4~3.6s 外翼互像（≥ 0.50）、中间窗同时明显偏离两侧 → 成对输出入口与出口切点。
 */
export function findLocalSpeakerCuts(
  slice: PlannedSlice,
  windows: WindowEmbedding[],
  db: Float32Array,
  mask: Uint8Array,
  opts: { winSec?: number; hopSec?: number; minSubDur?: number } = {},
): number[] {
  const winSec = opts.winSec ?? 1.0;
  const hopSec = opts.hopSec ?? 0.2;
  const minSubDur = opts.minSubDur ?? 0.5;
  const winOff = Math.max(1, Math.round(winSec / hopSec));
  if (windows.length <= winOff + 1) return [];
  const spFrac = (w: WindowEmbedding) => speechSecIn(mask, w.s, w.e) / Math.max(0.1, w.e - w.s);

  const adjSims: number[] = [];
  const curve: Array<{ t: number; sim: number }> = [];
  for (let k = 0; k + winOff < windows.length; k++) {
    const L = windows[k]!;
    const R = windows[k + winOff]!;
    if (spFrac(L) < 0.25 || spFrac(R) < 0.25) continue;
    const s = dot(L.emb, R.emb);
    adjSims.push(s);
    curve.push({ t: (L.e + R.s) / 2, sim: s });
  }
  if (curve.length < 2) return [];
  const sortedAdj = adjSims.slice().sort((a, b) => a - b);
  const sliceCohesion = sortedAdj[Math.min(sortedAdj.length - 1, Math.floor(sortedAdj.length * 0.75))]!;

  const cuts: number[] = [];
  const addCut = (t: number) => {
    const snapped = snapToAcousticValley(t, slice.start + minSubDur, slice.end - minSubDur, db, mask);
    if (snapped - slice.start < minSubDur || slice.end - snapped < minSubDur) return;
    if (cuts.some(x => Math.abs(x - snapped) < minSubDur)) return;
    cuts.push(snapped);
  };

  // A. 步阶换人（近切片边缘 1.3s 内需要更深谷值，避免把 2 秒短发言尾端切碎）
  const simCeiling = Math.min(0.38, Math.max(0.22, sliceCohesion - 0.17));
  const candidates = curve
    .filter((p, idx) => {
      const nearEdge = p.t - slice.start < 1.3 || slice.end - p.t < 1.3;
      const lim = nearEdge ? Math.min(0.24, simCeiling - 0.08) : simCeiling;
      if (p.sim >= lim) return false;
      const prev = idx > 0 ? curve[idx - 1]!.sim : Infinity;
      const next = idx < curve.length - 1 ? curve[idx + 1]!.sim : Infinity;
      return p.sim <= prev && p.sim <= next;
    })
    .sort((a, b) => a.sim - b.sim);

  for (const c of candidates) {
    const leftWs = windows.filter(w => w.e <= c.t + 0.15 && w.s >= c.t - 3.0 && spFrac(w) >= 0.25);
    const rightWs = windows.filter(w => w.s >= c.t - 0.15 && w.e <= c.t + 3.0 && spFrac(w) >= 0.25);
    if (!leftWs.length || !rightWs.length) continue;
    const cross = dot(meanVec(leftWs.map(w => w.emb)), meanVec(rightWs.map(w => w.emb)));
    if (cross >= Math.min(0.55, sliceCohesion - 0.08)) continue;
    addCut(c.t);
  }

  // B. A-B-A 短插话孤岛检测
  if (windows.length >= 8) {
    const minOff = Math.round(1.4 / hopSec);
    const maxOff = Math.round(3.6 / hopSec);
    const anomaly: boolean[] = new Array(windows.length).fill(false);
    for (let k = minOff; k < windows.length - minOff; k++) {
      if (spFrac(windows[k]!) < 0.25) continue;
      const lFlank: number[][] = [];
      const rFlank: number[][] = [];
      for (let d = minOff; d <= maxOff; d++) {
        if (k - d >= 0 && spFrac(windows[k - d]!) >= 0.25) lFlank.push(windows[k - d]!.emb);
        if (k + d < windows.length && spFrac(windows[k + d]!) >= 0.25) rFlank.push(windows[k + d]!.emb);
      }
      if (!lFlank.length || !rFlank.length) continue;
      const lM = meanVec(lFlank);
      const rM = meanVec(rFlank);
      const flankSim = dot(lM, rM);
      if (flankSim < 0.50) continue;
      const maxToFlank = Math.max(dot(windows[k]!.emb, lM), dot(windows[k]!.emb, rM));
      if (maxToFlank < Math.min(0.48, flankSim - 0.22)) anomaly[k] = true;
    }
    let k = 0;
    while (k < anomaly.length) {
      if (!anomaly[k]) { k++; continue; }
      let j = k;
      while (j < anomaly.length && anomaly[j]) j++;
      const entryT = windows[k]!.s;
      const exitT = windows[j - 1]!.e;
      if (exitT - entryT <= 3.5) {
        addCut(entryT);
        addCut(exitT);
      }
      k = j;
    }
  }

  return cuts.sort((a, b) => a - b);
}

/** 全局发言人原型 Viterbi 重分段（纯函数）：用已知发言人原型解码滑窗序列，补抓边缘与相近音色插话 */
export function findViterbiSpeakerCuts(
  slice: PlannedSlice,
  windows: WindowEmbedding[],
  prototypes: number[][],
  db: Float32Array,
  mask: Uint8Array,
  opts: { switchPenalty?: number; minGain?: number; minSegDur?: number } = {},
): number[] {
  const K = prototypes.length;
  if (K < 2) return [];
  const switchPenalty = opts.switchPenalty ?? 0.34;
  const minGain = opts.minGain ?? 0.12;
  const minSegDur = opts.minSegDur ?? 0.5;
  const spFrac = (w: WindowEmbedding) => speechSecIn(mask, w.s, w.e) / Math.max(0.1, w.e - w.s);
  const ws = windows.filter(w => w.e > slice.start + 0.05 && w.s < slice.end - 0.05 && spFrac(w) >= 0.2);
  if (ws.length < 3) return [];
  const T = ws.length;
  const dp: number[][] = Array.from({ length: T }, () => new Array(K).fill(-Infinity));
  const ptr: number[][] = Array.from({ length: T }, () => new Array(K).fill(0));
  const emit = (t: number, k: number) => dot(ws[t]!.emb, prototypes[k]!) * (0.4 + 0.6 * spFrac(ws[t]!));
  for (let k = 0; k < K; k++) dp[0]![k] = emit(0, k);
  for (let t = 1; t < T; t++) {
    for (let k = 0; k < K; k++) {
      let bestPrev = 0;
      let bestVal = -Infinity;
      for (let p = 0; p < K; p++) {
        const v = dp[t - 1]![p]! - (p === k ? 0 : switchPenalty);
        if (v > bestVal) { bestVal = v; bestPrev = p; }
      }
      dp[t]![k] = bestVal + emit(t, k);
      ptr[t]![k] = bestPrev;
    }
  }
  let bestEnd = 0;
  for (let k = 1; k < K; k++) if (dp[T - 1]![k]! > dp[T - 1]![bestEnd]!) bestEnd = k;
  const path = new Array<number>(T);
  path[T - 1] = bestEnd;
  for (let t = T - 2; t >= 0; t--) path[t] = ptr[t + 1]![path[t + 1]!]!;

  const runs: Array<{ state: number; from: number; to: number }> = [];
  for (let t = 0; t < T; t++) {
    if (!runs.length || runs[runs.length - 1]!.state !== path[t]!) runs.push({ state: path[t]!, from: t, to: t });
    else runs[runs.length - 1]!.to = t;
  }
  if (runs.length <= 1) return [];

  const cuts: number[] = [];
  for (let r = 0; r < runs.length - 1; r++) {
    const leftRun = runs[r]!;
    const rightRun = runs[r + 1]!;
    const midT = (ws[leftRun.to]!.s + ws[leftRun.to]!.e + ws[rightRun.from]!.s + ws[rightRun.from]!.e) / 4;
    let lGain = 0;
    let rGain = 0;
    for (let t = leftRun.from; t <= leftRun.to; t++) lGain += dot(ws[t]!.emb, prototypes[leftRun.state]!) - dot(ws[t]!.emb, prototypes[rightRun.state]!);
    lGain /= (leftRun.to - leftRun.from + 1);
    for (let t = rightRun.from; t <= rightRun.to; t++) rGain += dot(ws[t]!.emb, prototypes[rightRun.state]!) - dot(ws[t]!.emb, prototypes[leftRun.state]!);
    rGain /= (rightRun.to - rightRun.from + 1);
    if (lGain < minGain || rGain < minGain) continue;
    const snapped = snapToAcousticValley(midT, slice.start + minSegDur, slice.end - minSegDur, db, mask);
    if (snapped - slice.start < minSegDur || slice.end - snapped < minSegDur) continue;
    if (cuts.some(c => Math.abs(c - snapped) < minSegDur)) continue;
    cuts.push(snapped);
  }
  return cuts.sort((a, b) => a - b);
}

function toWindowEmbeddings(raw: SliceOutput['windows']): WindowEmbedding[] {
  if (!Array.isArray(raw)) return [];
  const out: WindowEmbedding[] = [];
  for (const w of raw) {
    if (Array.isArray(w) && w.length >= 3 && Array.isArray(w[2]) && w[2].length && w[2].every(Number.isFinite)) {
      out.push({ s: Number(w[0]), e: Number(w[1]), emb: unit(w[2]) });
    }
  }
  return out;
}

/**
 * 端到端两阶段声纹细切与同人合回（在 ASR 之前运行），返回干净的单人切片及其声纹向量（可直接复用于最终聚类与认人）。
 */
export async function refineSlicesBySpeaker(input: {
  spec: WorkerSpec;
  wavPath: string;
  rawDb: Float32Array;
  baseSlices: PlannedSlice[];
  voiceprints: Array<{ personId: string; vector: number[]; vector2?: number[] | null; samples?: Array<{ vector?: number[] | null; vector2?: number[] | null }> }>;
  threshold: number;
  workers: number;
  signal?: AbortSignal;
  onProgress?: (done: number, total: number) => void;
  createWorker?: RunSlicesOptions['createWorker'];
  /** 「两人同时说话」区间（秒）：先在重叠中点切开基础切片 */
  overlaps?: Array<[number, number]>;
}): Promise<RefinedSlicesResult> {
  const { spec, wavPath, rawDb, voiceprints, threshold, workers, signal, onProgress, createWorker } = input;
  const db = smoothDb(rawDb, DEFAULT_SLICE_OPTIONS.smoothFrames);
  const thr = adaptiveThreshold(db);
  const mask = speechMask(db, thr);
  const ovCut = splitAtOverlaps(input.baseSlices, input.overlaps || [], mask);
  const baseSlices = ovCut.slices;
  const origCount = input.baseSlices.length;
  const scanOptsBase: Omit<ScanSlicesOptions, 'windows'> = { workers, winSec: 1.0, hopSec: 0.2, signal, createWorker };

  // Pass 1：对基础能量切片提取整片声纹 + 滑动窗口声纹
  const scan1 = await scanSlices(spec, wavPath, baseSlices, { ...scanOptsBase, windows: true, onProgress });
  const winByBase = scan1.map(r => toWindowEmbeddings(r.windows));
  const useV2 = scan1.some(r => Array.isArray(r.emb2) && r.emb2.length > 0 && r.emb2.every(Number.isFinite));

  // Stage 2A：局部换人 + A-B-A 短插话切分
  interface TrackedSlice extends PlannedSlice { parent: number }
  const preSlices: TrackedSlice[] = [];
  const localCutsByBase: number[][] = [];
  baseSlices.forEach((sl, idx) => {
    const cuts = findLocalSpeakerCuts(sl, winByBase[idx]!, db, mask);
    localCutsByBase.push(cuts);
    for (const sub of applyCutsTrimmed(sl, cuts, mask)) preSlices.push({ ...sub, parent: idx });
  });

  const preEmbs: Array<number[] | null> = preSlices.map(s => scan1[s.parent]?.emb || null);
  const preEmb2s: Array<number[] | null> = preSlices.map(s => scan1[s.parent]?.emb2 || null);
  const preSplitIdxs = preSlices.map((_, i) => i).filter(i => localCutsByBase[preSlices[i]!.parent]!.length > 0);
  if (preSplitIdxs.length) {
    const subScan = await scanSlices(spec, wavPath, preSplitIdxs.map(i => preSlices[i]!), { ...scanOptsBase, windows: false });
    preSplitIdxs.forEach((gi, k) => {
      preEmbs[gi] = subScan[k]?.emb || null;
      preEmb2s[gi] = subScan[k]?.emb2 || null;
    });
  }

  // 从 Stage 2A 子片聚类 + 本场参会人声纹构筑全局发言人原型（与滑窗声纹保持同一模型空间）
  const preDiar = diarize({
    slices: preSlices.map((s, i) => ({ start: s.start, end: s.end, speech: s.speech, emb: preEmbs[i], emb2: preEmb2s[i] })),
    voiceprints,
    threshold,
  });
  const winSpaceVecs = useV2 ? preEmb2s : preEmbs;
  const byLabel = new Map<string, number[][]>();
  for (let i = 0; i < preSlices.length; i++) {
    const v = winSpaceVecs[i];
    if (!Array.isArray(v) || !v.length || !v.every(Number.isFinite)) continue;
    const lbl = preDiar.labels[i]!;
    const arr = byLabel.get(lbl);
    if (arr) arr.push(unit(v)); else byLabel.set(lbl, [unit(v)]);
  }
  // 原型：先放本场已注册参会人的声纹（最干净的单人参照），再放和它们都不像的组均值（没注册的人）。
  // 以前顺序相反：快速你来我往时第一遍切片里 A、B 的话常在同一片里，聚出一个「A+B 混合」组，它的均值和 A、B 的声纹
  // 都 ≥ 0.65，于是 A、B 的声纹都没放进来 —— Viterbi 只有「混合」这一个状态，A/B 之间永远切不开（2026-12-01 合成基准：
  // 吴刚 / 周婷快速交替的 56% 时长整段认不出）。
  //   组均值只在两种情况下不放：和某位注册的人 ≥ PROTO_SAME_PERSON —— 是这个人的组，常还混着别人的话
  //   （实测：吴刚+周婷快速交替聚出的组 0.85 / 0.73，吴刚+客户+王磊聚出的组 0.81 / 0.61；纯的本人组 0.86~0.93），
  //   用他干净的注册声纹当原型，边界才切得开；同时和两位注册的人都 ≥ PROTO_MIXTURE 的「混合」组也不放。
  //   声音和某位注册的人相近、但确实是另一个人（没注册的同事 / 客户，约 0.6~0.7）的组要留下，不然他和那位的边界切不开。
  const protos: number[][] = [];
  const vpUnits: number[][] = [];
  for (const vp of voiceprints) {
    const rawVec = useV2 ? vp.vector2 : vp.vector;
    if (!Array.isArray(rawVec) || !rawVec.length || !rawVec.every(Number.isFinite)) continue;
    const u = unit(rawVec);
    vpUnits.push(u);
    if (!protos.some(p => dot(p, u) >= 0.95)) protos.push(u);
  }
  for (const vecs of byLabel.values()) {
    if (!vecs.length) continue;
    const m = meanVec(vecs);
    const sims = vpUnits.map(u => dot(m, u));
    if (sims.some(x => x >= PROTO_SAME_PERSON)) continue;
    if (sims.filter(x => x >= PROTO_MIXTURE).length >= 2) continue;
    if (protos.some(p => dot(p, m) >= 0.95)) continue;
    protos.push(m);
  }

  // Stage 2B：全局原型 Viterbi 切分，合并局部切点（去重 0.45s）
  const candSlices: TrackedSlice[] = [];
  const candCutCount: number[] = [];
  baseSlices.forEach((sl, idx) => {
    const c1 = localCutsByBase[idx]!;
    const c2 = findViterbiSpeakerCuts(sl, winByBase[idx]!, protos, db, mask);
    const merged: number[] = [...c2];
    for (const c of c1) if (!merged.some(m => Math.abs(m - c) < 0.45)) merged.push(c);
    candCutCount.push(merged.length);
    for (const sub of applyCutsTrimmed(sl, merged, mask)) candSlices.push({ ...sub, parent: idx });
  });

  // 没有任何候选切分时直接复用 Pass 1 声纹返回
  if (!candCutCount.some(n => n > 0)) {
    return splitIslands({
      slices: baseSlices,
      embs: scan1.map(r => r.emb || null),
      emb2s: scan1.map(r => r.emb2 || null),
    }, mask, spec, wavPath, scanOptsBase, origCount, ovCut.cuts);
  }

  const candEmbs: Array<number[] | null> = candSlices.map(s => scan1[s.parent]?.emb || null);
  const candEmb2s: Array<number[] | null> = candSlices.map(s => scan1[s.parent]?.emb2 || null);
  const candSplitIdxs = candSlices.map((_, i) => i).filter(i => candCutCount[candSlices[i]!.parent]! > 0);
  if (candSplitIdxs.length) {
    const subScan = await scanSlices(spec, wavPath, candSplitIdxs.map(i => candSlices[i]!), { ...scanOptsBase, windows: false });
    candSplitIdxs.forEach((gi, k) => {
      candEmbs[gi] = subScan[k]?.emb || null;
      candEmb2s[gi] = subScan[k]?.emb2 || null;
    });
  }

  const candDiar = diarize({
    slices: candSlices.map((s, i) => ({ start: s.start, end: s.end, speech: s.speech, emb: candEmbs[i], emb2: candEmb2s[i] })),
    voiceprints,
    threshold,
  });

  // 同人合回：同一基础切片切出的相邻子片若归属同一位发言人，合回完整句子（避免单人独白 / 混响过切伤转写）
  const finalSlices: PlannedSlice[] = [];
  const finalParents: number[] = [];
  const finalEmbs: Array<number[] | null> = [];
  const finalEmb2s: Array<number[] | null> = [];
  const mergedIdxs: number[] = [];
  for (let i = 0; i < candSlices.length; i++) {
    const cur = candSlices[i]!;
    const lbl = candDiar.labels[i]!;
    const prevIdx = finalSlices.length - 1;
    const prevCand = i > 0 ? candSlices[i - 1]! : null;
    const prevLbl = i > 0 ? candDiar.labels[i - 1]! : null;
    if (prevIdx >= 0 && prevCand && cur.parent === prevCand.parent && lbl === prevLbl) {
      finalSlices[prevIdx]!.end = cur.end;
      finalSlices[prevIdx]!.speech = speechSecIn(mask, finalSlices[prevIdx]!.start, cur.end);
      if (!mergedIdxs.includes(prevIdx)) mergedIdxs.push(prevIdx);
    } else {
      finalSlices.push({ start: cur.start, end: cur.end, speech: cur.speech });
      finalParents.push(cur.parent);
      finalEmbs.push(candEmbs[i]!);
      finalEmb2s.push(candEmb2s[i]!);
    }
  }

  // 合回整段的直接复用 Pass 1 原声纹；部分合回的仅重提一次声纹
  const needReEmb: number[] = [];
  for (const fi of mergedIdxs) {
    const base = baseSlices[finalParents[fi]!]!;
    if (Math.abs(finalSlices[fi]!.start - base.start) < 0.02 && Math.abs(finalSlices[fi]!.end - base.end) < 0.02) {
      finalSlices[fi] = base;
      finalEmbs[fi] = scan1[finalParents[fi]!]?.emb || null;
      finalEmb2s[fi] = scan1[finalParents[fi]!]?.emb2 || null;
    } else {
      needReEmb.push(fi);
    }
  }
  if (needReEmb.length) {
    const reScan = await scanSlices(spec, wavPath, needReEmb.map(i => finalSlices[i]!), { ...scanOptsBase, windows: false });
    needReEmb.forEach((fi, k) => {
      finalEmbs[fi] = reScan[k]?.emb || null;
      finalEmb2s[fi] = reScan[k]?.emb2 || null;
    });
  }

  return splitIslands({ slices: finalSlices, embs: finalEmbs, emb2s: finalEmb2s }, mask, spec, wavPath, scanOptsBase, origCount, ovCut.cuts);
}

/**
 * 最后一步：单人长段中间停顿隔开的短插话（「嗯」「对」「好的」，常不到 0.5 秒）。
 * 声纹切分的 1 秒滑窗对它们太粗、整片声纹又被两侧主讲人盖住，原来整句并进主讲人那片。
 * 这里把孤岛和两翼各提一次声纹，确实不像两翼（见 isInterjectionIsland）才切成三段并标记，认人时不再归回主讲人。
 * 两翼沿用原整片声纹（只重提孤岛本身）：两翼重提会让长段多出一批短声纹，67 分钟实测因此多聚出一组 27 秒的假发言人。
 */
export async function splitIslands(
  cur: { slices: PlannedSlice[]; embs: Array<number[] | null>; emb2s: Array<number[] | null> },
  mask: Uint8Array,
  spec: WorkerSpec,
  wavPath: string,
  scanOptsBase: Omit<ScanSlicesOptions, 'windows'>,
  origCount: number,
  overlapCuts: number,
): Promise<RefinedSlicesResult> {
  const done = (r: typeof cur, islands: boolean[]): RefinedSlicesResult => ({
    ...r,
    islands,
    overlapCuts,
    splitCount: Math.max(0, r.slices.length - origCount),
  });
  const cands = findIslandCandidates(cur.slices, mask);
  if (!cands.length) return done(cur, cur.slices.map(() => false));
  const padOf = (gap: number) => Math.min(0.08, Math.max(0, gap / 2));
  const ranges = cands.flatMap(c => [
    { start: c.s - padOf(ISLAND_MIN_GAP_SEC), end: c.e + padOf(ISLAND_MIN_GAP_SEC) },
    { start: c.left[0], end: c.left[1] },
    { start: c.right[0], end: c.right[1] },
  ]);
  const sc = await scanSlices(spec, wavPath, ranges, { ...scanOptsBase, windows: false });
  const passBySlice = new Map<number, IslandCandidate[]>();
  cands.forEach((c, k) => {
    if (!isInterjectionIsland(sc[3 * k]?.emb, sc[3 * k + 1]?.emb, sc[3 * k + 2]?.emb)) return;
    const arr = passBySlice.get(c.slice) || [];
    arr.push(c);
    passBySlice.set(c.slice, arr);
  });
  if (!passBySlice.size) return done(cur, cur.slices.map(() => false));
  const slices: PlannedSlice[] = [];
  const embs: Array<number[] | null> = [];
  const emb2s: Array<number[] | null> = [];
  const islands: boolean[] = [];
  const reEmb: number[] = [];
  cur.slices.forEach((sl, si) => {
    const isl = passBySlice.get(si);
    if (!isl) { slices.push(sl); embs.push(cur.embs[si] ?? null); emb2s.push(cur.emb2s[si] ?? null); islands.push(false); return; }
    let from = sl.start;
    for (const c of isl.sort((a, b) => a.s - b.s)) {
      let ls = Math.max(from, c.s - padOf(ISLAND_MIN_GAP_SEC));
      const le = Math.min(sl.end, c.e + padOf(ISLAND_MIN_GAP_SEC));
      if (ls - from > 0.3) {
        slices.push({ start: round3(from), end: round3(ls), speech: speechSecIn(mask, from, ls) });
        embs.push(cur.embs[si] ?? null); emb2s.push(cur.emb2s[si] ?? null); islands.push(false);
      } else ls = from; // 不到 0.3 秒的零头（两个插话之间）并进这个插话，原来哪片都不进、这点音频就丢了
      reEmb.push(slices.length);
      slices.push({ start: round3(ls), end: round3(le), speech: speechSecIn(mask, ls, le) });
      embs.push(null); emb2s.push(null); islands.push(true);
      from = le;
    }
    if (sl.end - from > 0.3) {
      slices.push({ start: round3(from), end: sl.end, speech: speechSecIn(mask, from, sl.end) });
      embs.push(cur.embs[si] ?? null); emb2s.push(cur.emb2s[si] ?? null); islands.push(false);
    } else if (sl.end > from) {
      // 结尾不到 0.3 秒的零头并进最后一个插话
      const last = slices[slices.length - 1]!;
      last.end = sl.end;
      last.speech = speechSecIn(mask, last.start, sl.end);
    }
  });
  const re = await scanSlices(spec, wavPath, reEmb.map(i => slices[i]!), { ...scanOptsBase, windows: false });
  reEmb.forEach((i, k) => { embs[i] = re[k]?.emb || null; emb2s[i] = re[k]?.emb2 || null; });
  return done({ slices, embs, emb2s }, islands);
}
