/**
 * 发言人识别（纯函数）：每个切片一个 CAM++ 声纹 → 聚类 → 和本场参会人的声纹比对 → 每片一个发言人标签。
 *
 *   1. 声纹可靠的切片（有效发声 ≥ 1.5 秒）做层次聚类：**平均连接**（两组之间所有切片两两相似度的加权平均），
 *      低于 clusterSim 停止合并。不用质心连接 —— 同一间会议室、同一支麦克风录下来的不同人，CAM++ 余弦也有 0.4 上下
 *      （用户 67 分钟实测：随机两片中位数 0.44，相邻两片中位数 0.84），大组的质心是「平均嗓音」，跟谁都像，
 *      质心连接会把所有人并成一个（实测 0.4~0.6 门限下 99% 都归到同一人）；平均连接在 0.55~0.6 之间稳定分出 5 个主要发言人。
 *   2. 每个聚类和参会人声纹逐片比对，取组内各片余弦的（按时长）加权平均：≥ 门限、且明显领先第二像的人才认作这个人
 *      （一个人分成两组时两组都认给他）。逐片比、按组投票，比单片认人稳：短片、咳嗽、两人抢话的片不会把人认错。
 *      两道保护（用户 67 分钟录音实测，前半场注册、认后半场）：正确认人时第一名领先第二名 0.22~0.34；
 *      某人没注册声纹时，他那组「最像的别人」只领先 0.00~0.12，得分 0.44~0.56（会越过 0.55 门槛），
 *      而那个别人自己那组的得分还要高 0.19~0.40。所以 ① 领先不到 matchMargin 不认；
 *      ② 同一个人被几组认领时，比他得分最高那组低 duplicateGap 以上、且只比门槛高不到 weakBand 的组不认
 *      （同一个人远近麦克风分成两组时，弱的那组也明显高于门槛，照样认给他）。认不出的留给主持人指认。
 *      ③ 但弱的那组领先第二像的人 ≥ duplicateKeepMargin 时照样认：有底噪时同一个人会按「声音清楚 / 被噪声盖住」
 *      分成两组，被盖住那组得分掉到 0.55 上下（贴着门槛），却仍明显领先第二像的人。用户录音后半场加粉红噪声实测
 *      （信噪比 20 / 15 / 10dB）：这种组领先 0.18~0.20，被②挡掉要占后半场 22% 的时长；
 *      没注册声纹的人被认成别人时最多领先 0.15（7 种噪声 × 缺任一人，共 26 组）。
 *   3. 总时长太短的小组（零星几句）并到最像的大组（平均相似度 ≥ tinyMergeSim 才并）。
 *   4. 声纹不可靠的短切片（「好」「对」）：先看前后相邻切片是哪一组，和那一组不比最像的一组差太多就跟着前后文走。
 *   5. 按首次发言的先后编号 S1、S2…；认出的人在槽位上带 personId（matchedBy = 'voiceprint'），其余留给主持人指认。
 */
import type { MmSpeakerSlot } from '../../../../shared/meetingMgmt/types';

export interface DiarizeSlice {
  start: number;
  end: number;
  /** 有效发声秒数 */
  speech: number;
  /** CAM++ 声纹 */
  emb: number[] | null | undefined;
  /** ERes2NetV2 声纹（装了这个模型才有）：有就用它聚类；参会人都有新模型声纹时也用它认人 */
  emb2?: number[] | null;
}

/** 本场用的是哪个声纹模型（cluster = 聚类，match = 认人） */
export type DiarizeModel = 'campplus' | 'eres2netv2';

export interface DiarizeOptions {
  reliableSec: number;
  clusterSim: number;
  minSpeakerSec: number;
  tinyMergeSim: number;
  neighborSlack: number;
  /** 聚类时一片的权重上限（秒）：几段长独白不能把组间平均拖走 */
  maxWeightSec: number;
  /** 参与聚类的切片上限（再多就挑最长的这么多片聚类，其余按最近的组归属），控制内存 */
  maxClusterItems: number;
  /** 认人时第一像的人至少领先第二像的人这么多 */
  matchMargin: number;
  /** 同一个人被几组认领：比得分最高那组低这么多以上、且只比门槛高不到 weakBand 的组不认 */
  duplicateGap: number;
  weakBand: number;
  /** 弱的那组领先第二像的人至少这么多时，②不挡 */
  duplicateKeepMargin: number;
}

export const DEFAULT_DIARIZE_OPTIONS: DiarizeOptions = {
  reliableSec: 1.5,
  clusterSim: 0.58,
  minSpeakerSec: 8,
  tinyMergeSim: 0.5,
  neighborSlack: 0.12,
  maxWeightSec: 12,
  maxClusterItems: 3000,
  matchMargin: 0.15,
  duplicateGap: 0.12,
  weakBand: 0.1,
  duplicateKeepMargin: 0.18,
};

export interface DiarizeSpeaker extends MmSpeakerSlot {
  /** 本场累计切片时长（秒） */
  seconds: number;
  firstStart: number;
  /** 本组声纹均值（已归一化）；没有声纹时为 null */
  centroid: number[] | null;
  /** 最有代表性的切片（试听用）下标 */
  repSlice: number | null;
  sliceCount: number;
}

export interface DiarizeResult {
  labels: string[];
  speakers: DiarizeSpeaker[];
  model?: { cluster: DiarizeModel; match: DiarizeModel | null };
}

/**
 * ERes2NetV2 的参数（2026-11-17；这个模型目前不上架，见 speakerModel.ts）。扫过 聚类门槛 0.58~0.66 × 领先 0.08~0.15 × 认人门槛 0.5~0.6：
 * 没有一组在真实会议和合成演示上同时不差于 CAM++（聚类门槛高了把同一个人拆成两组，低了把两个相近的声音并成一组），所以沿用 CAM++ 那套。
 */
export const DEFAULT_DIARIZE_OPTIONS_V2: DiarizeOptions = { ...DEFAULT_DIARIZE_OPTIONS };
/** 两个模型各自的默认认人门限；设置里的门限按「比默认严 / 松多少」换算到当前模型（设置默认 0.55 = 各用各的默认） */
export const MATCH_THRESHOLD_BASE: Record<DiarizeModel, number> = { campplus: 0.55, eres2netv2: 0.55 };
export const SETTINGS_THRESHOLD_DEFAULT = 0.55;
/** 认人用的声纹参数（门限 / 领先 / 同一人多组），按认人用的模型取 */
const MATCH_KEYS = ['matchMargin', 'duplicateGap', 'weakBand', 'duplicateKeepMargin'] as const;

export function dot(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) s += a[i]! * b[i]!;
  return s;
}

export function norm(a: ArrayLike<number>): number {
  return Math.sqrt(dot(a, a));
}

export function cosineSim(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (!a.length || a.length !== b.length) return -1;
  const na = norm(a);
  const nb = norm(b);
  return na > 0 && nb > 0 ? dot(a, b) / (na * nb) : -1;
}

function unit(v: ArrayLike<number>): number[] {
  const n = norm(v);
  return n > 1e-12 ? Array.from(v, x => x / n) : Array.from(v);
}

/**
 * 按权重的平均连接层次聚类（UPGMA）。每行缓存最像的那一列，合并后只重算受影响的行。
 * vectors 须已归一化。返回每个聚类的成员（输入下标，升序）。
 */
export function agglomerate(vectors: number[][], weights: number[], stopSim: number): number[][] {
  const n = vectors.length;
  if (!n) return [];
  if (n === 1) return [[0]];
  const S = new Float32Array(n * n);
  for (let i = 0; i < n; i++) {
    S[i * n + i] = -Infinity;
    for (let j = i + 1; j < n; j++) { const s = dot(vectors[i]!, vectors[j]!); S[i * n + j] = s; S[j * n + i] = s; }
  }
  const size = weights.map(w => Math.max(1e-6, w));
  const alive = new Uint8Array(n).fill(1);
  const members: number[][] = vectors.map((_, i) => [i]);
  const bestJ = new Int32Array(n).fill(-1);
  const bestS = new Float64Array(n).fill(-Infinity);
  const recompute = (i: number) => {
    let bj = -1;
    let bs = -Infinity;
    const row = i * n;
    for (let j = 0; j < n; j++) {
      if (j === i || !alive[j]) continue;
      const s = S[row + j]!;
      if (s > bs) { bs = s; bj = j; }
    }
    bestJ[i] = bj;
    bestS[i] = bs;
  };
  for (let i = 0; i < n; i++) recompute(i);
  for (;;) {
    let bi = -1;
    let bs = -Infinity;
    for (let i = 0; i < n; i++) if (alive[i] && bestS[i]! > bs) { bs = bestS[i]!; bi = i; }
    if (bi < 0 || bs < stopSim) break;
    const bj = bestJ[bi]!;
    if (bj < 0 || !alive[bj]) { recompute(bi); continue; }
    const wi = size[bi]!;
    const wj = size[bj]!;
    for (let k = 0; k < n; k++) {
      if (!alive[k] || k === bi || k === bj) continue;
      const v = (wi * S[bi * n + k]! + wj * S[bj * n + k]!) / (wi + wj);
      S[bi * n + k] = v;
      S[k * n + bi] = v;
    }
    size[bi] = wi + wj;
    alive[bj] = 0;
    members[bi]!.push(...members[bj]!);
    recompute(bi);
    for (let k = 0; k < n; k++) {
      if (!alive[k] || k === bi) continue;
      if (bestJ[k] === bj || bestJ[k] === bi) { recompute(k); continue; }
      const s = S[k * n + bi]!;
      if (s > bestS[k]!) { bestS[k] = s; bestJ[k] = bi; }
    }
  }
  const out: number[][] = [];
  for (let i = 0; i < n; i++) if (alive[i]) out.push(members[i]!.sort((a, b) => a - b));
  return out;
}

interface Group {
  personId?: string;
  members: number[];
  score?: number;
}

export function diarize(input: {
  slices: DiarizeSlice[];
  /** samples = 本人确认过的会议里自动补充的样本（本人同意才有）：认人时取注册声纹和各样本里最像的那个 */
  voiceprints: Array<{ personId: string; vector: number[]; vector2?: number[] | null; samples?: Array<{ vector?: number[] | null; vector2?: number[] | null }> }>;
  threshold: number;
  opts?: Partial<DiarizeOptions>;
  /** ERes2NetV2 时的参数（测试 / 调参用；缺省 DEFAULT_DIARIZE_OPTIONS_V2） */
  optsV2?: Partial<DiarizeOptions>;
}): DiarizeResult {
  const slices = input.slices;
  // 聚类用哪个模型：切片大多有 ERes2NetV2 声纹就用它；认人：参会人的声纹全都有 ERes2NetV2 才用它（两个模型的分数不能混着比），
  // 有人还是只有旧 CAM++ 声纹就整场用 CAM++ 认人（CAM++ 没装、切片没有 CAM++ 声纹时，只认有新声纹的人）
  const okVec = (x: unknown): x is number[] => Array.isArray(x) && x.length > 0 && x.every(Number.isFinite);
  const n1 = slices.filter(s => okVec(s.emb)).length;
  const n2 = slices.filter(s => okVec(s.emb2)).length;
  const clusterModel: DiarizeModel = n2 > 0 && n2 >= n1 * 0.9 ? 'eres2netv2' : 'campplus';
  const v1Of = (v: (typeof input.voiceprints)[number]) => [v.vector].filter(okVec);
  const v2Of = (v: (typeof input.voiceprints)[number]) => [v.vector2].filter(okVec);
  const s1Of = (v: (typeof input.voiceprints)[number]) => (v.samples || []).map(s => s.vector).filter(okVec);
  const s2Of = (v: (typeof input.voiceprints)[number]) => (v.samples || []).map(s => s.vector2).filter(okVec);
  const withV1 = input.voiceprints.filter(v => v1Of(v).length > 0);
  const withV2 = input.voiceprints.filter(v => v2Of(v).length > 0);
  const matchModel: DiarizeModel | null = !input.voiceprints.length ? null
    : n2 > 0 && (withV2.length === input.voiceprints.length || n1 === 0) ? 'eres2netv2'
      : n1 > 0 && withV1.length ? 'campplus' : n2 > 0 && withV2.length ? 'eres2netv2' : null;
  const clusterOpts = clusterModel === 'eres2netv2' ? { ...DEFAULT_DIARIZE_OPTIONS_V2, ...(input.optsV2 || {}) } : { ...DEFAULT_DIARIZE_OPTIONS, ...(input.opts || {}) };
  const matchOpts = matchModel === 'eres2netv2' ? { ...DEFAULT_DIARIZE_OPTIONS_V2, ...(input.optsV2 || {}) } : { ...DEFAULT_DIARIZE_OPTIONS, ...(input.opts || {}) };
  const o: DiarizeOptions = { ...clusterOpts };
  for (const k of MATCH_KEYS) (o as any)[k] = matchOpts[k];
  // 设置里的门限是「相对默认严 / 松多少」：换算到认人用的模型
  const threshold = matchModel ? MATCH_THRESHOLD_BASE[matchModel] + (input.threshold - SETTINGS_THRESHOLD_DEFAULT) : input.threshold;
  // base = 注册时录的声纹；extra = 本人同意后从确认过的会议里补的样本
  const vps = matchModel === 'eres2netv2'
    ? withV2.map(v => ({ personId: v.personId, base: v2Of(v).map(unit), extra: s2Of(v).map(unit) }))
    : withV1.map(v => ({ personId: v.personId, base: v1Of(v).map(unit), extra: s1Of(v).map(unit) }));
  const pick = (s: DiarizeSlice, m: DiarizeModel) => (m === 'eres2netv2' ? s.emb2 : s.emb);
  const units: Array<number[] | null> = slices.map(s => { const e = pick(s, clusterModel); return okVec(e) ? unit(e) : null; });
  const matchUnits: Array<number[] | null> = matchModel === clusterModel ? units
    : slices.map(s => { const e = matchModel ? pick(s, matchModel) : null; return okVec(e) ? unit(e) : null; });
  const weightOf = (i: number) => Math.max(0.1, Math.min(o.maxWeightSec, slices[i]!.speech || (slices[i]!.end - slices[i]!.start)));
  const durOf = (i: number) => slices[i]!.end - slices[i]!.start;
  const groupOf = new Int32Array(slices.length).fill(-1);
  const groups: Group[] = [];

  // 1. 可靠切片聚类（太多时挑最长的那些）
  let reliable = slices.map((_, i) => i).filter(i => units[i] && slices[i]!.speech >= o.reliableSec);
  if (reliable.length > o.maxClusterItems) {
    reliable = reliable.slice().sort((a, b) => slices[b]!.speech - slices[a]!.speech).slice(0, o.maxClusterItems).sort((a, b) => a - b);
  }
  const clusters = agglomerate(reliable.map(i => units[i]!), reliable.map(weightOf), o.clusterSim).map(c => c.map(k => reliable[k]!));
  for (const c of clusters) {
    const gi = groups.length;
    groups.push({ members: c });
    for (const i of c) groupOf[i] = gi;
  }

  /** 组内声纹加权质心（已归一化） */
  const centroidOf = (members: number[], vecs: Array<number[] | null>): number[] | null => {
    const dim = vecs.find(Boolean)?.length || 192;
    const sum = new Array<number>(dim).fill(0);
    let w = 0;
    for (const i of members) {
      const u = vecs[i];
      if (!u) continue;
      const wt = weightOf(i);
      for (let k = 0; k < u.length; k++) sum[k]! += u[k]! * wt;
      w += wt;
    }
    return w > 0 ? unit(sum) : null;
  };
  /** 一组切片与某个参会人声纹的按时长加权平均余弦（在认人用的模型空间里比） */
  const avgSim = (members: number[], v: number[]): number => {
    let s = 0;
    let w = 0;
    for (const i of members) { const u = matchUnits[i]; if (!u) continue; const wt = weightOf(i); s += dot(u, v) * wt; w += wt; }
    return w > 0 ? s / w : -1;
  };
  /** 两组之间的平均连接相似度（抽样上限，免得两个大组 n² 太慢） */
  const groupSim = (a: number[], b: number[]): number => {
    const sa = a.filter(i => units[i]).slice(0, 200);
    const sb = b.filter(i => units[i]).slice(0, 200);
    let s = 0;
    let w = 0;
    for (const i of sa) for (const j of sb) { const wt = weightOf(i) * weightOf(j); s += dot(units[i]!, units[j]!) * wt; w += wt; }
    return w > 0 ? s / w : -1;
  };
  const seconds = (g: Group) => g.members.reduce((s, i) => s + durOf(i), 0);

  // 1b. 中短插话补强（0.70 秒 ≤ 发声 < reliableSec）：在过滤小组之前，把明确匹配某组的短插话归进去，
  //     避免只有 1 段可靠发言 + 几段 0.8~1.4 秒插话的发言人因总时长不足被误删；
  //     剩余互相高度一致且明显区别于已有各组的短插话（≥ 2 段）也单独成组。
  if (groups.length) {
    const initMeans = groups.map(g => centroidOf(g.members, units));
    const semi = slices.map((_, i) => i).filter(i => groupOf[i] < 0 && units[i] && slices[i]!.speech >= 0.70 && slices[i]!.speech < o.reliableSec);
    const unattached: number[] = [];
    for (const i of semi) {
      const u = units[i]!;
      let b1 = -1;
      let s1 = -Infinity;
      let s2 = -Infinity;
      for (let gi = 0; gi < groups.length; gi++) {
        const m = initMeans[gi];
        if (!m) continue;
        const sc = dot(u, m);
        if (sc > s1) { s2 = s1; s1 = sc; b1 = gi; } else if (sc > s2) s2 = sc;
      }
      if (b1 >= 0 && s1 >= o.clusterSim && (s1 - (Number.isFinite(s2) ? s2 : -1)) >= 0.08) {
        groupOf[i] = b1;
        groups[b1]!.members.push(i);
      } else if (slices[i]!.speech >= 0.75) {
        unattached.push(i);
      }
    }
    if (unattached.length >= 2) {
      const subCl = agglomerate(unattached.map(i => units[i]!), unattached.map(weightOf), Math.max(o.clusterSim + 0.04, 0.62))
        .map(c => c.map(k => unattached[k]!));
      for (const c of subCl) {
        if (c.length < 2) continue;
        let intS = 0;
        let intN = 0;
        for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) { intS += dot(units[c[a]!]!, units[c[b]!]!); intN++; }
        const internalSim = intN > 0 ? intS / intN : 0;
        const bestExisting = Math.max(...groups.map(g => groupSim(c, g.members)));
        if (internalSim >= 0.62 && internalSim - bestExisting >= 0.14) {
          const gi = groups.length;
          groups.push({ members: c });
          for (const i of c) groupOf[i] = gi;
        }
      }
    }
  }

  // 1c. 聚类后离群片纠偏：如果某一片与另一组质心的相似度明显高于自己所在组，归到更像的那一组
  if (groups.length >= 2) {
    const cMeans = groups.map(g => centroidOf(g.members, units));
    for (let i = 0; i < slices.length; i++) {
      const own = groupOf[i]!;
      const u = units[i];
      if (own < 0 || !u || groups[own]!.members.length <= 1) continue;
      const ownM = cMeans[own];
      if (!ownM) continue;
      const ownS = dot(u, ownM);
      let bestG = own;
      let bestS = ownS;
      for (let gi = 0; gi < groups.length; gi++) {
        if (gi === own || !cMeans[gi]) continue;
        const sc = dot(u, cMeans[gi]!);
        if (sc > bestS) { bestS = sc; bestG = gi; }
      }
      if (bestG !== own && bestS >= 0.55 && bestS - ownS >= 0.14) {
        groups[own]!.members = groups[own]!.members.filter(x => x !== i);
        groups[bestG]!.members.push(i);
        groupOf[i] = bestG;
      }
    }
  }

  // 1d. 过切同人质心合并：短/噪片方差会把同一人的 UPGMA 平均连接压到 clusterSim 以下（例如 40 分钟实测同一人两簇 avgLink=0.483），
  //     但两簇质心余弦高达 0.83（全数据集不同人最高仅 0.67）；仅在质心 ≥ max(0.78, clusterSim+0.20) 且平均连接 ≥ max(0.45, clusterSim-0.13) 时合回一组。
  const dead = new Set<number>();
  const centMergeMin = Math.max(0.78, o.clusterSim + 0.20);
  const avgLinkFloor = Math.max(0.45, o.clusterSim - 0.13);
  for (;;) {
    const active = groups.map((_, gi) => gi).filter(gi => !dead.has(gi) && groups[gi]!.members.length > 0);
    if (active.length < 2) break;
    const cents = new Map<number, number[]>();
    for (const gi of active) { const c = centroidOf(groups[gi]!.members, units); if (c) cents.set(gi, c); }
    let bi = -1;
    let bj = -1;
    let bestCS = -Infinity;
    for (let a = 0; a < active.length; a++) {
      for (let b = a + 1; b < active.length; b++) {
        const ga = active[a]!;
        const gb = active[b]!;
        const ca = cents.get(ga);
        const cb = cents.get(gb);
        if (!ca || !cb) continue;
        const cs = dot(ca, cb);
        if (cs >= centMergeMin && cs > bestCS) {
          const gs = groupSim(groups[ga]!.members, groups[gb]!.members);
          if (gs >= avgLinkFloor) { bestCS = cs; bi = ga; bj = gb; }
        }
      }
    }
    if (bi < 0) break;
    const [keep, drop] = seconds(groups[bi]!) >= seconds(groups[bj]!) ? [bi, bj] : [bj, bi];
    for (const idx of groups[drop]!.members) groupOf[idx] = keep;
    groups[keep]!.members.push(...groups[drop]!.members);
    groups[drop]!.members = [];
    dead.add(drop);
  }

  const totalSec = slices.reduce((s, x) => s + (x.end - x.start), 0);
  const minSpeakerSec = Math.min(o.minSpeakerSec, Math.max(3, totalSec * 0.005));

  // 1e. 被吞并的已注册小发言人拆出：远场电话频段 / 强底噪下，发言少（例如 2 段共十来秒）的已注册参会人可能被 UPGMA 并进音色相近的大簇；
  //     在认人前检查尚未独占整簇的已注册参会人：只拆出与本人声纹极像（≥ max(0.70, threshold+0.15)）、至少不弱于宿主质心、
  //     且拆出子集质心比剩余宿主簇高 ≥ 0.22 且与剩余宿主质心 < 0.78 的独立子集。
  if (vps.length && o.matchMargin > 0) {
    const splitThresh = Math.max(0.70, threshold + 0.15);
    for (const vp of vps) {
      const vpVec = vp.base[0]!;
      const activeIdxs = groups.map((_, gi) => gi).filter(gi => !dead.has(gi) && groups[gi]!.members.length > 0);
      const ownsCluster = activeIdxs.some(gi => {
        const s = avgSim(groups[gi]!.members, vpVec);
        if (s < threshold + 0.10) return false;
        const bestOther = vps.filter(q => q.personId !== vp.personId).reduce((m, q) => Math.max(m, avgSim(groups[gi]!.members, q.base[0]!)), -Infinity);
        return !Number.isFinite(bestOther) || s - bestOther >= o.matchMargin;
      });
      if (ownsCluster) continue;
      for (const gi of activeIdxs) {
        const g = groups[gi]!;
        if (g.members.length < 4) continue;
        const gCent = centroidOf(g.members, matchUnits);
        if (!gCent) continue;
        const trapped: number[] = [];
        for (const idx of g.members) {
          const u = matchUnits[idx];
          if (!u || slices[idx]!.speech < o.reliableSec) continue;
          const sVp = dot(u, vpVec);
          if (sVp < splitThresh || sVp < dot(u, gCent) - 0.02) continue;
          const bestOtherVp = vps.filter(q => q.personId !== vp.personId).reduce((m, q) => Math.max(m, dot(u, q.base[0]!)), -Infinity);
          if (Number.isFinite(bestOtherVp) && sVp - bestOtherVp < Math.max(0.12, o.matchMargin - 0.03)) continue;
          trapped.push(idx);
        }
        const rem = g.members.filter(idx => !trapped.includes(idx));
        const trappedSpeech = trapped.reduce((s, i) => s + slices[i]!.speech, 0);
        if (trapped.length < 1 || trappedSpeech < 4 || rem.length < 2) continue;
        const cTrapped = centroidOf(trapped, matchUnits);
        const cRem = centroidOf(rem, matchUnits);
        if (!cTrapped || !cRem) continue;
        const sTrap = dot(cTrapped, vpVec);
        const sRem = dot(cRem, vpVec);
        if (sTrap >= splitThresh + 0.02 && sTrap - sRem >= 0.22 && dot(cTrapped, cRem) < 0.78) {
          g.members = rem;
          const newGi = groups.length;
          groups.push({ members: trapped });
          for (const idx of trapped) groupOf[idx] = newGi;
          break;
        }
      }
    }
  }

  // 2. 认人：双向矩阵匹配（行领先 + 列领先 + 会议室均值去偏 cSub）+ 两轮二分细化。
  //    - 会议室均值去偏（≥ 3 位独立发言人时减去各簇质心均值 roomMean 再归一化）：实测能把远场同屋缺席冒充者从 0.66 压到 0.20，
  //      同时让跨设备真人（近场注册 ↔ 手机/会议室录音，原始余弦 0.45~0.50）保持 cSub ≥ 0.27 并显著领先本场所有其他发言人（colLead ≥ 0.18）。
  //    - 两轮二分细化：第一轮已高置信归属某簇的参会人，不再在第二轮挡住与他音色相近但尚未归属的另一位参会人（电话/底噪压低行差时尤其有效）。
  //    - 会议补充样本只用来「补认」：先只用注册声纹认；没认出来的组再加上样本认一次（不推翻注册声纹认出的结果）。
  type Hit = { personId: string; score: number; lead: number; cent: number };
  const roomContextOf = (allLive: Group[]) => {
    const gCentMap = new Map<Group, number[] | null>();
    for (const g of allLive) gCentMap.set(g, centroidOf(g.members, matchUnits));
    const majorGroups = allLive.filter(g => gCentMap.get(g) && seconds(g) >= minSpeakerSec);
    const realGroups = majorGroups.length >= 2 ? majorGroups : allLive.filter(g => gCentMap.get(g) && (seconds(g) >= minSpeakerSec || g.members.length >= 2));
    const cohortGroups = realGroups.length >= 2 ? realGroups : allLive.filter(g => gCentMap.get(g));
    const uniqCents: number[][] = [];
    for (const g of cohortGroups) {
      const c = gCentMap.get(g)!;
      if (!uniqCents.some(u => dot(u, c) >= 0.80)) uniqCents.push(c);
    }
    let roomMean: number[] | null = null;
    if (uniqCents.length >= 3) {
      const dim = uniqCents[0]!.length;
      const m = new Array<number>(dim).fill(0);
      for (const c of uniqCents) for (let k = 0; k < dim; k++) m[k]! += c[k]! / uniqCents.length;
      roomMean = m;
    }
    return { gCentMap, cohortGroups, uniqCents, roomMean };
  };
  const matchWith = (useExtra: boolean, only: Group[]): Map<Group, Hit> => {
    const hits = new Map<Group, Hit>();
    if (!vps.length || !only.length) return hits;

    const allLive = groups.filter((g, gi) => !dead.has(gi) && g.members.length > 0);
    const { gCentMap, cohortGroups, roomMean } = roomContextOf(allLive);

    const scoreOf = (g: Group, vp: (typeof vps)[number]) => {
      const refs = useExtra ? [...vp.base, ...vp.extra] : vp.base;
      const gCent = gCentMap.get(g);
      const avg = Math.max(...refs.map(x => avgSim(g.members, x)));
      const cent = gCent ? Math.max(...refs.map(x => dot(gCent, x))) : avg;
      let cSub = -Infinity;
      if (gCent && roomMean) {
        const diff = gCent.map((v, k) => v - roomMean![k]!);
        const dn = norm(diff);
        if (dn > 1e-6) {
          const cu = diff.map(v => v / dn);
          cSub = Math.max(...refs.map(x => dot(cu, x)));
        }
      }
      return { avg, cent, cSub };
    };
    const mat = new Map<Group, Map<string, { avg: number; cent: number; cSub: number }>>();
    for (const g of allLive) {
      const m = new Map<string, { avg: number; cent: number; cSub: number }>();
      for (const vp of vps) m.set(vp.personId, scoreOf(g, vp));
      mat.set(g, m);
    }

    const guardsEnabled = o.matchMargin > 0 && o.duplicateGap <= 1;
    const evalPass = (candidates: Group[], claimed: Map<string, { g: Group; cent: number }>) => {
      const passHits = new Map<Group, Hit>();
      for (const g of candidates) {
        if (!g.members.length) continue;
        const gCent = gCentMap.get(g);
        const isTinySingle = g.members.length === 1 && seconds(g) < minSpeakerSec && cohortGroups.length >= 2;
        const rowAll = vps.map(vp => ({ personId: vp.personId, ...mat.get(g)!.get(vp.personId)! }))
          .filter(x => Number.isFinite(x.avg));
        const row = claimed.size
          ? rowAll.filter(x => {
            const cl = claimed.get(x.personId);
            if (!cl) return true;
            const clCent = gCentMap.get(cl.g);
            if (gCent && clCent && dot(gCent, clCent) >= 0.75) return true;
            return cl.cent < x.cent + 0.15;
          })
          : rowAll;
        if (!row.length) continue;

        row.sort((a, b) => b.cent - a.cent || b.avg - a.avg);
        const rowByAvg = row.slice().sort((a, b) => b.avg - a.avg);
        const best = rowByAvg[0]!.avg >= threshold ? rowByAvg[0]! : row[0]!;
        const second = row.find(x => x.personId !== best.personId);
        const secondByAvg = rowByAvg.find(x => x.personId !== best.personId);
        const avgLead = secondByAvg ? best.avg - secondByAvg.avg : 0;
        const centLead = second ? best.cent - second.cent : 0;

        const rawOther = rowAll.filter(x => x.personId !== best.personId).sort((a, b) => b.avg - a.avg)[0];
        if (claimed.size && rawOther && best.avg - rawOther.avg < 0.08) continue;

        const otherClusters = cohortGroups.filter(og => {
          if (og === g) return false;
          const oc = gCentMap.get(og);
          if (gCent && oc && dot(gCent, oc) >= 0.80) return false;
          return true;
        });
        const otherCents = otherClusters.map(og => mat.get(og)!.get(best.personId)!.cent);
        const nOther = otherCents.length;
        const hasCol = nOther > 0;
        const bestOtherCent = hasCol ? Math.max(...otherCents) : -Infinity;
        const meanOtherCent = hasCol ? otherCents.reduce((a, b) => a + b, 0) / nOther : -Infinity;
        const colLead = hasCol ? best.cent - bestOtherCent : Infinity;
        const colMeanGap = hasCol ? best.cent - meanOtherCent : Infinity;
        const hasRoom = roomMean !== null && Number.isFinite(best.cSub);

        // ① 标准匹配：avg ≥ 门限且行领先够大；多人场中非压倒性领先时叠加列领先与去偏防线，拦截同屋远场缺席冒充者
        const strongRowBypass = !!secondByAvg && avgLead >= o.duplicateKeepMargin;
        const highCentPass = !isTinySingle && best.cent >= threshold + 0.18 && colLead >= 0.08 && (!hasRoom || best.cSub >= 0.18);
        const colGuardStandard = !guardsEnabled || strongRowBypass || !hasCol || (!isTinySingle && best.avg >= threshold + 0.15) || colLead >= 0.12 || highCentPass;
        const roomGuardStandard = !guardsEnabled || strongRowBypass || !hasRoom || (!isTinySingle && best.avg >= threshold + 0.15) || best.cSub >= 0.25 || highCentPass;
        const passStandard = best.avg >= threshold && (!secondByAvg || avgLead >= o.matchMargin) && colGuardStandard && roomGuardStandard;

        // ② 噪声 / 聊天干扰质心补救（≥ 2 片，质心跨门限）：行大幅领先或单人注册下列显著领先且通过去偏检验
        const strongRowNoise = !!second && avgLead >= Math.max(0.20, o.matchMargin + 0.05) && centLead >= Math.max(0.22, o.matchMargin + 0.07) && (!hasCol || colLead >= 0.08);
        const strongColNoise = !second && hasCol && colLead >= 0.08 && (hasRoom ? best.cSub >= 0.255 : colMeanGap >= 0.20);
        const passCentroidNoise = !passStandard && g.members.length >= 2
          && best.avg >= threshold - 0.08
          && best.cent >= threshold
          && (strongRowNoise || strongColNoise);

        // ③ 跨设备 / 跨场地补救（仅常规门限 ≤ 0.70 且 ≥ 3 位独立发言人的多人群组，避免 1~2 人跨性别虚高列差）：
        //    质心 ≥ 门限-0.10、均值 ≥ 门限-0.15，且列领先 ≥ 0.18、均值差 ≥ 0.22、去偏 cSub ≥ 0.26（压灭同屋/同合成器冒充）
        const passCrossDeviceMulti = !passStandard && !passCentroidNoise && !isTinySingle && threshold <= 0.70 && nOther >= 2
          && best.cent >= threshold - 0.10
          && best.avg >= threshold - 0.15
          && colLead >= 0.18
          && colMeanGap >= 0.22
          && (!hasRoom || best.cSub >= 0.26)
          && (!second || (centLead >= Math.max(0.20, o.matchMargin + 0.05) && avgLead >= o.matchMargin));

        if (passStandard || passCentroidNoise || passCrossDeviceMulti) {
          const reported = passStandard ? best.avg : Math.min(best.cent, threshold + 0.02);
          passHits.set(g, { personId: best.personId, score: reported, lead: Math.max(avgLead, centLead), cent: best.cent });
        }
      }
      return passHits;
    };

    const p1 = evalPass(only, new Map());
    for (const [g, h] of p1) hits.set(g, h);
    if (p1.size > 0 && p1.size < only.length && vps.length >= 2) {
      const claimed = new Map<string, { g: Group; cent: number }>();
      for (const [g, h] of p1) {
        const prev = claimed.get(h.personId);
        if (!prev || h.cent > prev.cent) claimed.set(h.personId, { g, cent: h.cent });
      }
      const p2 = evalPass(only.filter(g => !hits.has(g)), claimed);
      for (const [g, h] of p2) hits.set(g, h);
    }
    return hits;
  };
  if (vps.length) {
    const liveGroups = groups.filter((_, gi) => !dead.has(gi) && groups[gi]!.members.length > 0);
    const hits = matchWith(false, liveGroups);
    if (vps.some(vp => vp.extra.length)) {
      for (const [g, h] of matchWith(true, liveGroups.filter(g => !hits.has(g)))) hits.set(g, h);
    }
    // 同一个人被几组认领：弱的那组只是勉强过门槛、又比最像那组差很多 → 多半是没注册声纹的另一个人
    const top = new Map<string, number>();
    for (const h of hits.values()) top.set(h.personId, Math.max(top.get(h.personId) ?? -Infinity, h.score));
    for (const [g, h] of hits) {
      if (h.score < top.get(h.personId)! - o.duplicateGap && h.score < threshold + o.weakBand && h.lead < o.duplicateKeepMargin) continue;
      g.personId = h.personId;
      g.score = Math.round(h.score * 1000) / 1000;
    }

    // 2b. 已注册参会人全程只插了几句短话（未进可靠聚类）：用更严门限 + 已有簇列差 + 会议室去偏直接认出，
    //     既避免被邻段吞掉，也拦截同屋缺席冒充者借孤立短片伪造发言人
    const matchedPeople = new Set(groups.filter(g => g.personId).map(g => g.personId!));
    if (vps.some(vp => !matchedPeople.has(vp.personId))) {
      const { uniqCents, roomMean } = roomContextOf(liveGroups);
      const vpById = new Map(vps.map(vp => [vp.personId, vp] as const));
      const guardsEnabled = o.matchMargin > 0 && o.duplicateGap <= 1;
      const byMissing = new Map<string, { idxs: number[]; scores: number[] }>();
      for (let i = 0; i < slices.length; i++) {
        if (groupOf[i] >= 0 || !matchUnits[i] || slices[i]!.speech < 0.70) continue;
        const u = matchUnits[i]!;
        const sc = vps.map(vp => ({ personId: vp.personId, score: Math.max(...vp.base.map(x => dot(u, x))) }))
          .sort((a, b) => b.score - a.score);
        const best = sc[0];
        const second = sc[1];
        if (!best || matchedPeople.has(best.personId)) continue;
        if (best.score < threshold + 0.05) continue;
        if (second && best.score - second.score < o.matchMargin + 0.03) continue;
        const vp = vpById.get(best.personId)!;
        if (guardsEnabled && uniqCents.length) {
          const maxOther = Math.max(...uniqCents.map(c => Math.max(...vp.base.map(x => dot(c, x)))));
          if (best.score - maxOther < 0.08) continue;
        }
        if (guardsEnabled && roomMean) {
          const diff = u.map((v, k) => v - roomMean[k]!);
          const dn = norm(diff);
          const cSub = dn > 1e-6 ? Math.max(...vp.base.map(x => dot(diff.map(v => v / dn), x))) : -Infinity;
          if (cSub < 0.25) continue;
        }
        const entry = byMissing.get(best.personId) || { idxs: [], scores: [] };
        entry.idxs.push(i);
        entry.scores.push(best.score);
        byMissing.set(best.personId, entry);
      }
      for (const [personId, entry] of byMissing) {
        const gi = groups.length;
        const avgSc = entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length;
        groups.push({ personId, members: entry.idxs, score: Math.round(avgSc * 1000) / 1000 });
        for (const i of entry.idxs) groupOf[i] = gi;
      }
    }
  }

  // 3. 零星几句的小组（没认出人的）：够像就并到最像的大组；不像任何组也不单列成一位发言人
  //    （实测 67 分钟里有 7 个这样的小组，各一两片、合计 1.6% 时长，多是笑声、咳嗽、杂音），拆散后按前后文归属。
  //    门槛随会议长短：总时长的 0.5%，3~8 秒之间。
  const smallOrder = groups.map((g, gi) => gi).filter(gi => !dead.has(gi) && groups[gi]!.members.length > 0 && !groups[gi]!.personId && seconds(groups[gi]!) < minSpeakerSec)
    .sort((a, b) => seconds(groups[a]!) - seconds(groups[b]!));
  for (const gi of smallOrder) {
    let target = -1;
    let bs = -Infinity;
    groups.forEach((g, gj) => {
      if (gj === gi || dead.has(gj) || seconds(g) <= seconds(groups[gi]!)) return;
      const s = groupSim(groups[gi]!.members, g.members);
      if (s > bs) { bs = s; target = gj; }
    });
    if (target >= 0 && bs >= o.tinyMergeSim) {
      for (const i of groups[gi]!.members) groupOf[i] = target;
      groups[target]!.members.push(...groups[gi]!.members);
    } else if (groups.some((g, gj) => gj !== gi && !dead.has(gj) && seconds(g) >= minSpeakerSec)) {
      for (const i of groups[gi]!.members) groupOf[i] = -1;
    } else continue;
    groups[gi]!.members = [];
    dead.add(gi);
  }
  // 同一人被分成几组：合成一组（槽位里只出现一次）
  const byPerson = new Map<string, number>();
  groups.forEach((g, gi) => {
    if (!g.personId || dead.has(gi)) return;
    const first = byPerson.get(g.personId);
    if (first === undefined) { byPerson.set(g.personId, gi); return; }
    for (const i of g.members) groupOf[i] = first;
    groups[first]!.members.push(...g.members);
    groups[first]!.score = Math.max(groups[first]!.score ?? -1, g.score ?? -1);
    g.members = [];
    dead.add(gi);
  });

  // 4. 声纹不可靠 / 没参与聚类的短片：结合质心、成员样本、已匹配声纹与自适应邻段容差归属
  const live = () => groups.map((g, gi) => ({ g, gi })).filter(x => x.g.members.length && !dead.has(x.gi));
  if (!live().length) {
    // 一个可靠声纹都没有（没有声纹模型 / 全是短句）：全部归一个人，交主持人分配
    groups.push({ members: [] });
  }
  const means = new Map<number, number[] | null>();
  for (const { g, gi } of live()) means.set(gi, centroidOf(g.members, units));
  const vpByPerson = matchModel === clusterModel ? new Map(vps.map(v => [v.personId, v.base[0]!])) : new Map<string, number[]>();

  const scoreGroup = (u: number[], gi: number): number => {
    const m = means.get(gi);
    let s = m ? dot(u, m) : -Infinity;
    const pid = groups[gi]?.personId;
    const vp = pid ? vpByPerson.get(pid) : undefined;
    if (vp) s = Math.max(s, dot(u, vp));
    // 同时参考组内最像成员（缓解「长段朗读声」与「短句口语插话」声学风格差异）
    const mems = groups[gi]?.members || [];
    if (mems.length >= 2) {
      let bestM = -Infinity;
      for (const j of mems) {
        const uj = units[j];
        if (!uj || slices[j]!.speech < 0.7) continue;
        const d = dot(u, uj);
        if (d > bestM) bestM = d;
      }
      if (bestM > -Infinity) s = Math.max(s, 0.55 * s + 0.45 * bestM);
    }
    return s;
  };

  const neighborInfo = (i: number): { nb: number; flankedSame: boolean; minGap: number } => {
    let gp = -1;
    let gq = -1;
    let dp = Infinity;
    let dq = Infinity;
    for (let d = 1; d < slices.length; d++) {
      if (gp < 0 && i - d >= 0 && groupOf[i - d]! >= 0) { gp = groupOf[i - d]!; dp = slices[i]!.start - slices[i - d]!.end; }
      if (gq < 0 && i + d < slices.length && groupOf[i + d]! >= 0) { gq = groupOf[i + d]!; dq = slices[i + d]!.start - slices[i]!.end; }
      if (gp >= 0 && gq >= 0) break;
    }
    if (gp >= 0 && gq >= 0) return { nb: dp <= dq ? gp : gq, flankedSame: gp === gq, minGap: Math.min(dp, dq) };
    if (gp >= 0) return { nb: gp, flankedSame: false, minGap: dp };
    if (gq >= 0) return { nb: gq, flankedSame: false, minGap: dq };
    return { nb: -1, flankedSame: false, minGap: Infinity };
  };

  // 先归属较长的短片（≥ 0.7s）以补齐口语风格样本，再归属极短片
  const pending = slices.map((_, i) => i).filter(i => groupOf[i] < 0)
    .sort((a, b) => slices[b]!.speech - slices[a]!.speech);
  for (const i of pending) {
    const u = units[i];
    const { nb, flankedSame, minGap } = neighborInfo(i);
    let pick = nb;
    if (u) {
      let bg = -1;
      let bs = -Infinity;
      for (const { gi } of live()) {
        const s = scoreGroup(u, gi);
        if (s > bs) { bs = s; bg = gi; }
      }
      if (bg >= 0) {
        const nbScore = nb >= 0 ? scoreGroup(u, nb) : -Infinity;
        // 极短句（< 0.6s）或声纹不清晰（bs < 0.35）保留完整邻段容差；
        // 清晰的短插话（≥ 0.6s 且 bs ≥ 0.35）按前后是否同人及停顿间隙收紧容差，防止插话被强行并回主讲人
        let slack = o.neighborSlack;
        if (slices[i]!.speech >= 0.60 && bs >= 0.35) {
          slack = !flankedSame ? Math.min(slack, 0.04) : (minGap >= 0.15 ? Math.min(slack, 0.05) : Math.min(slack, 0.06));
        }
        pick = nb >= 0 && nbScore >= bs - slack ? nb : bg;
      }
    }
    if (pick < 0) {
      const l = live();
      pick = l.length ? l.sort((a, b) => seconds(b.g) - seconds(a.g))[0]!.gi : groups.length - 1;
    }
    groupOf[i] = pick;
    if (slices[i]!.speech >= 0.70 && units[i]) groups[pick]!.members.push(i);
  }
  // 归属回填到组成员（pending 的片也算进时长）
  for (const g of groups) g.members = [];
  groupOf.forEach((gi, i) => { if (gi >= 0) groups[gi]!.members.push(i); });

  // 5. 编号
  const used = groups.map((g, gi) => gi).filter(gi => groups[gi]!.members.length);
  const firstStart = (gi: number) => Math.min(...groups[gi]!.members.map(i => slices[i]!.start));
  used.sort((a, b) => firstStart(a) - firstStart(b));
  const labelOf = new Map<number, string>();
  used.forEach((gi, k) => labelOf.set(gi, `S${k + 1}`));
  const speakers: DiarizeSpeaker[] = used.map((gi) => {
    const g = groups[gi]!;
    const m = means.get(gi) ?? null;
    let rep: number | null = null;
    let repScore = -Infinity;
    for (const i of g.members) {
      const dur = durOf(i);
      // 优先 5 秒以上、最像本组的一片；都不够 5 秒就挑最长的
      const score = (dur >= 5 ? 10 : 0) + (m && units[i] ? dot(units[i]!, m) : 0) + Math.min(dur, 8) / 100;
      if (score > repScore) { repScore = score; rep = i; }
    }
    const slot: DiarizeSpeaker = {
      label: labelOf.get(gi)!,
      seconds: Math.round(seconds(g) * 10) / 10,
      firstStart: firstStart(gi),
      centroid: m,
      repSlice: rep,
      sliceCount: g.members.length,
    };
    if (g.personId) {
      slot.personId = g.personId;
      slot.matchedBy = 'voiceprint';
      if (g.score !== undefined) slot.score = g.score;
    }
    return slot;
  });
  return { labels: Array.from(groupOf, gi => labelOf.get(gi) || 'S1'), speakers, model: { cluster: clusterModel, match: matchModel } };
}
