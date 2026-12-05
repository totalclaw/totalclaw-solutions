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
 *   4b. 没认出人的组逐片核验：和组里主干明显不像的短句挪出来（能归别组就归别组，否则收进「分不清是谁的零散短句」一组）。
 *   5. 按首次发言的先后编号 S1、S2…（零散短句排最后）；认出的人在槽位上带 personId（matchedBy = 'voiceprint'），其余留给主持人指认。
 *   另：1d 合并同一人被拆开的两组 —— 既合「质心很高」的，也合「换了语气、质心稍低但两组分不开」的（2026-12-04）。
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
  /** 从同一人长段中间切出、声纹明显不像两侧的短插话孤岛：不按邻段归回两侧那个人 */
  island?: boolean;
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
  /** 分不清是谁的零散短句（4b）：可能来自不同的人，编号排在最后 */
  uncertain?: boolean;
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
/** 逐片核验命名（diarize 2c）：声纹够可靠、能拿来核验的最短发声 */
export const VERIFY_MIN_SPEECH_SEC = 0.8;
/** 某人本场「正常水平」至少要有这么多秒把握大的发言才算数（不够就只按「更像别人」核验） */
export const VERIFY_MIN_REF_SEC = 3;
/** 比本场正常水平低多少算「不像这个人」：中位绝对偏差 × K，夹在 [MIN, MAX] */
export const VERIFY_MAD_K = 3;
export const VERIFY_MIN_TOL = 0.12;
export const VERIFY_MAX_TOL = 0.25;
/** 另一位已注册参会人领先这么多就算「更像别人」 */
export const VERIFY_OTHER_LEAD = 0.10;
/** 同一人被几组认领：弱的那组比最像那组低这么多，就当作另一个人（除非它自己明显领先第二像的人） */
export const DUP_FAR_GAP = 0.15;
/** upperMode 判「两团」：类间方差占总方差的下限（一团正态 ≈ 0.64；均匀 0.75、低团较散的真两团也只有 0.75，靠下面的空档区分） */
export const UPPER_MODE_MIN_RATIO = 0.70;
/** upperMode 判「两团」：切点两边相邻两片分数之间至少空出这么多（同一个人的分数是连续的，中间不空） */
export const UPPER_MODE_MIN_EDGE_GAP = 0.06;
/** upperMode 判「两团」：两团均值至少隔开几倍组内标准差 */
export const UPPER_MODE_MIN_SIGMAS = 3;
/**
 * 1d 第二条合并判据：同一个人换了语气（平静 / 激动、念稿 / 插话）被拆成两组。2026-12-04 用户反馈「未识别 S9、S10 是同一个人，
 * 只是语气不同」，本机按产品切片 + CAM++ 实测：两组平均连接 0.552（聚类门槛 0.58）、质心 0.757（原合并门槛 0.78），都只差一点。
 * 只放低质心门槛会误并音色相近的两个人，所以再看「分离度」：每片到本组其余片的平均相似度 − 到对方组的平均相似度（按权重平均）。
 *   同一个人被拆开的四对（本例三对 + 40 分钟周会里同一轮发言里前后紧挨着的两组）：质心 0.730~0.763，分离度 0.113~0.152；
 *   67 分钟真实会议 5 个不同的人 10 对：质心 ≤ 0.668，分离度 ≥ 0.254。两条同时满足才合并。
 * 每组至少 SPLIT_MERGE_MIN_SLICES 片可靠片、合计 SPLIT_MERGE_MIN_SPEECH 秒有效发声，片太少时分离度不稳，不用这条。
 * 只在「原始的紧凑子组」之间判：同一人两种语气合并后这一组变松，拿松的组去比，音色很像的另一个人分离度也会变小、被连带并进来
 * （合成数据实测：子组之间分离度 0.21 挡住，拿合并后的组比只剩 0.17）。所以合并后的组记住它由哪几块组成，任意两块之间满足才合。
 */
export const SPLIT_MERGE_MIN_CENT = 0.70;
export const SPLIT_MERGE_MAX_SEP = 0.20;
/** 两组可靠片之间的平均相似度下限：同一人被拆开的实测 0.542~0.552，67 分钟会议不同的人最高 0.527 */
export const SPLIT_MERGE_MIN_LINK = 0.50;
export const SPLIT_MERGE_MIN_SLICES = 3;
export const SPLIT_MERGE_MIN_SPEECH = 4;
/**
 * 4b 没认出人的组逐片核验：0.5 秒到 reliableSec 之间的短句，和组里主干（可靠片）质心相似度低于 UNSURE_FIT 的，不留在这一组。
 * 2026-12-04 用户反馈「未识别 S7 里有好几个人」：S7 的这类短句到主干只有 0.12~0.31，同一个人的短句（S9、S10）基本在 0.5 以上（最低 0.34）。
 * 两场真实会议里这样的短句每场约 10 段、10 秒左右，多是笑声、咳嗽、几个人同时出声。
 * 能明显归到别的组就归过去，否则放进单独一组「分不清是谁的零散短句」交主持人逐段核对，不挂在某个人的组里一键指认错。
 * 挪出的总时长超过整场 UNSURE_MAX_SHARE 时说明这场录音整体声纹不可靠（电话 / 强噪声），不做这一步、保持原样。
 * 夹在同一组连续发言中间的短句（前后两片都是这一组、间隔都 ≤ UNSURE_FLANK_GAP 秒）不挪：一个人说话中间的「对」「嗯」声纹乱，跟前后文走。
 * S7 那些短句是单独成段的（前后是别人的话），不受这条影响。
 */
export const UNSURE_FLANK_GAP = 1.5;
export const UNSURE_MIN_SPEECH = 0.5;
export const UNSURE_FIT = 0.35;
export const UNSURE_REHOME_FIT = 0.45;
export const UNSURE_REHOME_LEAD = 0.10;
export const UNSURE_MAX_SHARE = 0.10;
/** 认人用的声纹参数（门限 / 领先 / 同一人多组），按认人用的模型取 */
const MATCH_KEYS = ['matchMargin', 'duplicateGap', 'weakBand', 'duplicateKeepMargin'] as const;

/** 按权重的中位数 */
export function wMedian(xs: Array<{ s: number; w: number }>): number {
  if (!xs.length) return NaN;
  const sorted = xs.slice().sort((a, b) => a.s - b.s);
  const total = sorted.reduce((a, p) => a + p.w, 0);
  let acc = 0;
  for (const p of sorted) { acc += p.w; if (acc >= total / 2) return p.s; }
  return sorted[sorted.length - 1]!.s;
}

/**
 * 一组分数是不是「两团」（Otsu：按权重找类间方差最大的切点）：是 → cut = 高的那团的下界；不是 → cut = -Infinity（全部算一团）。
 * 两团的条件：两类均值差 ≥ VERIFY_MIN_TOL，类间方差 ≥ 总方差的 0.6，高的那团至少 VERIFY_MIN_REF_SEC 秒。
 */
export function upperMode(xs: Array<{ s: number; w: number }>): { cut: number } {
  const sorted = xs.slice().sort((a, b) => a.s - b.s);
  const W = sorted.reduce((a, p) => a + p.w, 0);
  if (sorted.length < 2 || W <= 0) return { cut: -Infinity };
  const mean = sorted.reduce((a, p) => a + p.s * p.w, 0) / W;
  const varT = sorted.reduce((a, p) => a + p.w * (p.s - mean) ** 2, 0) / W;
  if (varT <= 1e-9) return { cut: -Infinity };
  let best = { sb: -1, k: -1, m1: 0, m2: 0, w1: 0, w2: 0 };
  let w1 = 0;
  let s1 = 0;
  for (let k = 0; k < sorted.length - 1; k++) {
    w1 += sorted[k]!.w;
    s1 += sorted[k]!.s * sorted[k]!.w;
    const w2 = W - w1;
    if (w1 <= 0 || w2 <= 0) continue;
    const m1 = s1 / w1;
    const m2 = (mean * W - s1) / w2;
    const sb = (w1 * w2 * (m2 - m1) ** 2) / (W * W);
    if (sb > best.sb) best = { sb, k, m1, m2, w1, w2 };
  }
  if (best.k < 0 || best.w2 < VERIFY_MIN_REF_SEC) return { cut: -Infinity };
  // 2026-12-01 独立审查实测：只看「类间方差 ≥ 总方差 0.6」不够 —— 一团正态分布按 Otsu 切本来就是 2/π≈0.64，
  // 同一个人音质时好时坏（逐片标准差 0.08）就被当成两个人，大批认对的片丢了名字。现在两条都要满足：
  //   ① 类间方差占比 ≥ UPPER_MODE_MIN_RATIO；
  //   ② 两团均值差 ≥ 两团各自标准差（合并）的 UPPER_MODE_MIN_SIGMAS 倍，且不小于 VERIFY_MIN_TOL。
  const lo = sorted.slice(0, best.k + 1);
  const hi = sorted.slice(best.k + 1);
  const within = (xs: typeof sorted, m: number, w: number) => xs.reduce((a, p) => a + p.w * (p.s - m) ** 2, 0) / Math.max(1e-9, w);
  const pooledSd = Math.sqrt((within(lo, best.m1, best.w1) * best.w1 + within(hi, best.m2, best.w2) * best.w2) / W);
  const gap = best.m2 - best.m1;
  // ③ 切点两边真有一段空档：一个人的分数（正态 / 均匀）中间不会空出一截，两拨人才会。
  //    只看类间方差占比不够 —— 低的那团是两个没注册的人（0.58~0.73）时占比只有 0.75，和均匀分布一样（合成基准「缺声纹」实测）。
  const edgeGap = sorted[best.k + 1]!.s - sorted[best.k]!.s;
  if (best.sb / varT < UPPER_MODE_MIN_RATIO
    || gap < Math.max(VERIFY_MIN_TOL, UPPER_MODE_MIN_SIGMAS * pooledSd)
    || edgeGap < Math.max(UPPER_MODE_MIN_EDGE_GAP, pooledSd)) return { cut: -Infinity };
  return { cut: sorted[best.k + 1]!.s };
}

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
  /** 4b 收拢的零散短句 */
  uncertain?: boolean;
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
    const semi = slices.map((_, i) => i).filter(i => groupOf[i] < 0 && !slices[i]!.island && units[i] && slices[i]!.speech >= 0.70 && slices[i]!.speech < o.reliableSec);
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

  // 1d. 过切同人合并（两条判据，满足其一就合）：
  //   ① 短/噪片方差会把同一人的 UPGMA 平均连接压到 clusterSim 以下（例如 40 分钟实测同一人两簇 avgLink=0.483），
  //      但两簇质心余弦高达 0.83（全数据集不同人最高仅 0.67）；质心 ≥ max(0.78, clusterSim+0.20) 且平均连接 ≥ max(0.45, clusterSim-0.13) 时合回一组。
  //   ② 同一个人换了语气被拆成两组：质心 ≥ SPLIT_MERGE_MIN_CENT 且分离度 ≤ SPLIT_MERGE_MAX_SEP（见常量处的实测）。
  //      两组各自明确是两位不同的已注册参会人时不合（音色相近的两个人，留给 1f / 认人去分）。
  const dead = new Set<number>();
  const centMergeMin = Math.max(0.78, o.clusterSim + 0.20);
  const avgLinkFloor = Math.max(0.45, o.clusterSim - 0.13);
  const reliableOf = (members: number[]) => members.filter(i => units[i] && slices[i]!.speech >= o.reliableSec);
  /**
   * 分离度：每片到本组其余片的加权平均相似度 − 到对方组的，按权重平均；cross = 两组之间的加权平均相似度
   * （两组各取最长的 200 片，控制计算量）。片不够时返回 null。
   */
  const separation = (a: number[], b: number[]): { sep: number; cross: number } | null => {
    const top = (xs: number[]) => (xs.length > 200 ? xs.slice().sort((p, q) => slices[q]!.speech - slices[p]!.speech).slice(0, 200) : xs);
    const ra = top(reliableOf(a));
    const rb = top(reliableOf(b));
    const speechOf = (xs: number[]) => xs.reduce((s, i) => s + slices[i]!.speech, 0);
    if (ra.length < SPLIT_MERGE_MIN_SLICES || rb.length < SPLIT_MERGE_MIN_SLICES) return null;
    if (speechOf(ra) < SPLIT_MERGE_MIN_SPEECH || speechOf(rb) < SPLIT_MERGE_MIN_SPEECH) return null;
    const meanTo = (i: number, xs: number[]) => {
      let s = 0;
      let w = 0;
      for (const j of xs) { if (j === i) continue; const wt = weightOf(j); s += dot(units[i]!, units[j]!) * wt; w += wt; }
      return w > 0 ? s / w : 0;
    };
    let sep = 0;
    let ws = 0;
    for (const [own, other] of [[ra, rb], [rb, ra]] as const) {
      for (const i of own) { const wt = weightOf(i); sep += (meanTo(i, own) - meanTo(i, other)) * wt; ws += wt; }
    }
    let cross = 0;
    let wc = 0;
    for (const i of ra) { const wt = weightOf(i); cross += meanTo(i, rb) * wt; wc += wt; }
    return ws > 0 && wc > 0 ? { sep: sep / ws, cross: cross / wc } : null;
  };
  /** 两块（各自是紧凑的子组）像不像同一个人换了语气 */
  const sameSpeakerParts = (a: number[], b: number[]): boolean => {
    const ca = centroidOf(a, units);
    const cb = centroidOf(b, units);
    if (!ca || !cb || dot(ca, cb) < SPLIT_MERGE_MIN_CENT) return false;
    const r = separation(a, b);
    return !!r && r.sep <= SPLIT_MERGE_MAX_SEP && r.cross >= SPLIT_MERGE_MIN_LINK;
  };
  /** 两组各自明确是两位不同的已注册参会人（够门限且领先第二像的人 matchMargin） */
  const claimedApart = (a: number[], b: number[]): boolean => {
    if (vps.length < 2) return false;
    const claim = (members: number[]) => {
      const sc = vps.map(vp => ({ personId: vp.personId, s: Math.max(...vp.base.map(x => avgSim(members, x))) })).sort((p, q) => q.s - p.s);
      return sc[0]!.s >= threshold && sc[0]!.s - sc[1]!.s >= o.matchMargin ? sc[0]!.personId : null;
    };
    const pa = claim(a);
    const pb = claim(b);
    return !!pa && !!pb && pa !== pb;
  };
  /** 反复合并最像的一对，直到没有可合的；eligible 限定哪些组参与。parts = 每组由哪几块原始子组合成（第二条判据只在块之间判） */
  const mergeSplitSpeakers = (eligible: (gi: number) => boolean) => {
    const parts = new Map<number, number[][]>();
    const partsOf = (gi: number) => parts.get(gi) ?? [groups[gi]!.members.slice()];
    for (;;) {
      const active = groups.map((_, gi) => gi).filter(gi => !dead.has(gi) && groups[gi]!.members.length > 0 && eligible(gi));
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
          if (cs <= bestCS || cs < Math.min(centMergeMin, SPLIT_MERGE_MIN_CENT)) continue;
          const A = groups[ga]!.members;
          const B = groups[gb]!.members;
          let ok = cs >= centMergeMin && groupSim(A, B) >= avgLinkFloor;
          if (!ok && cs >= SPLIT_MERGE_MIN_CENT && !claimedApart(A, B)) {
            ok = partsOf(ga).some(pa => partsOf(gb).some(pb => sameSpeakerParts(pa, pb)));
          }
          if (ok) { bestCS = cs; bi = ga; bj = gb; }
        }
      }
      if (bi < 0) break;
      const [keep, drop] = seconds(groups[bi]!) >= seconds(groups[bj]!) ? [bi, bj] : [bj, bi];
      parts.set(keep, [...partsOf(keep), ...partsOf(drop)]);
      parts.delete(drop);
      for (const idx of groups[drop]!.members) groupOf[idx] = keep;
      groups[keep]!.members.push(...groups[drop]!.members);
      groups[drop]!.members = [];
      dead.add(drop);
    }
  };
  mergeSplitSpeakers(() => true);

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

  // 1f. 一组里混了两位以上已注册参会人时按注册声纹拆开：两个音色相近的人（注册声纹互相 0.6~0.7，高于聚类门槛）
  //     会被 UPGMA 并成一组，整组和谁都不够领先，结果两个人都没认出（合成验证会议实测 B/D 两人 20 秒整组「未识别」）。
  //     只看「明确是某个人」的片：发声 ≥ reliableSec、和本人注册声纹 ≥ max(0.70, 门限+0.15)、领先第二像的人 ≥ 0.20；
  //     这样的片在一组里指向 ≥ 2 个不同的人、每人都有 ≥ 3 秒时才拆；其余片归给最像的那个子组（声纹领先 < 0.05 时按子组质心）。
  //     只有一位注册参会人、或片和谁都不像时不触发（真实会议没有这种情况时行为不变）。
  if (vps.length >= 2) {
    const strongThr = Math.max(0.70, threshold + 0.15);
    const bestVpOf = (i: number) => {
      const u = matchUnits[i];
      if (!u) return null;
      const sc = vps.map(vp => ({ personId: vp.personId, score: Math.max(...vp.base.map(x => dot(u, x))) })).sort((a, b) => b.score - a.score);
      return { best: sc[0]!, lead: sc.length > 1 ? sc[0]!.score - sc[1]!.score : Infinity, all: sc };
    };
    const activeIdxs = groups.map((_, gi) => gi).filter(gi => !dead.has(gi) && groups[gi]!.members.length >= 2);
    for (const gi of activeIdxs) {
      const g = groups[gi]!;
      const strong = new Map<string, number[]>();
      for (const idx of g.members) {
        if (slices[idx]!.speech < o.reliableSec) continue;
        const b = bestVpOf(idx);
        if (!b || b.best.score < strongThr || b.lead < 0.20) continue;
        const arr = strong.get(b.best.personId) || [];
        arr.push(idx);
        strong.set(b.best.personId, arr);
      }
      const people = [...strong.entries()].filter(([, idxs]) => idxs.reduce((s, i) => s + slices[i]!.speech, 0) >= 3);
      if (people.length < 2) continue;
      const subs = people.map(([personId, idxs]) => ({ personId, members: [...idxs] }));
      const assigned = new Set(subs.flatMap(s => s.members));
      const subCents = subs.map(s => centroidOf(s.members, units));
      for (const idx of g.members) {
        if (assigned.has(idx)) continue;
        const b = bestVpOf(idx);
        let k = -1;
        if (b) {
          const inSubs = b.all.filter(x => subs.some(s => s.personId === x.personId));
          if (inSubs.length >= 2 && inSubs[0]!.score - inSubs[1]!.score >= 0.05) k = subs.findIndex(s => s.personId === inSubs[0]!.personId);
        }
        if (k < 0) {
          const u = units[idx];
          let bs = -Infinity;
          subCents.forEach((c, j) => { if (c && u) { const s = dot(u, c); if (s > bs) { bs = s; k = j; } } });
        }
        subs[Math.max(0, k)]!.members.push(idx);
      }
      g.members = subs[0]!.members;
      for (let j = 1; j < subs.length; j++) {
        const newGi = groups.length;
        groups.push({ members: subs[j]!.members });
        for (const idx of subs[j]!.members) groupOf[idx] = newGi;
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
  /**
   * 同一个人被几组认领时，弱的那组是不是「多半是另一个没注册的人」：比最像那组低 duplicateGap 以上，并且
   *   - 只比门槛高一点（weakBand 内），或者
   *   - 比最像那组低很多（≥ DUP_FAR_GAP —— 2026-12-01 合成基准：客户 + 王磊那组 0.70，卡在「门槛 + weakBand」上面漏过去，
   *     而吴刚本人那组 0.88，差 0.18）；
   * 且它领先第二像的人不到 duplicateKeepMargin（同一个人被底噪盖住的那组领先 0.18~0.20，照样认）。
   */
  const isWeakDuplicate = (h: { score: number; lead: number }, best: number): boolean =>
    h.score < best - o.duplicateGap
    // 「低很多」只在至少两人注册时才用：只有一位注册时算不出「领先第二像的人」，同一个人远近麦克风的两组也会差这么多
    && (h.score < threshold + o.weakBand || (vps.length >= 2 && h.score < best - DUP_FAR_GAP))
    && h.lead < o.duplicateKeepMargin;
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
      if (isWeakDuplicate(h, top.get(h.personId)!)) continue;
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

  // 2c. 逐片核验命名（宁可交主持人，不可认错）：一组被认成某人后，组里每一片（声纹可靠的）都要和这一组对得上。
  //     2026-12-01 基准实测：聚类把声音相近的几个人并成一组，整组按其中一位命名 —— 没采声纹的参会人、客户
  //     被写成吴刚（55% 时长认错）；混响 / 电话音质下几个人的插话并进林晓那组（20% 认错）。逐片看，每一片其实都和
  //     本人（或「不像任何已注册的人」）分得很清楚。所以命名后在每一组里逐片核验：
  //       - 明显更像另一位已注册参会人（领先 ≥ VERIFY_OTHER_LEAD）→ 拿出来；
  //       - 组内分数是「两团」（混进了别人，见 upperMode）→ 低的那团拿出来；单个片远低于本组正常水平（中位数 − 容差）→ 拿出来。
  //     按「组」而不是按「人」核验：同一个人「清楚 / 被底噪盖住」被聚成两组时，两组各自是一团，不会互相当成冒充者。
  //     拿出来的片按更严的门槛重新聚类，新组再走一遍上面同一套组级认人规则（含「同一人被几组认领」的保护）：
  //     是本人被盖住的那部分照样认回本人，没注册的人留给主持人指认。后面「小组并入大组」「零散片按邻段归属」
  //     都不许把一片放进它对不上的有名组。
  const vpByIdFull = new Map(vps.map(v => [v.personId, v] as const));
  const scoreTo = (i: number, personId: string): number => {
    const u = matchUnits[i];
    const vp = vpByIdFull.get(personId);
    return u && vp ? Math.max(...vp.base.map(x => dot(u, x))) : -Infinity;
  };
  const bestOtherOf = (i: number, personId: string): { personId: string; score: number } | null => {
    let best: { personId: string; score: number } | null = null;
    for (const vp of vps) {
      if (vp.personId === personId) continue;
      const sc = scoreTo(i, vp.personId);
      if (!best || sc > best.score) best = { personId: vp.personId, score: sc };
    }
    return best;
  };
  const verifiable = (i: number) => !!matchUnits[i] && slices[i]!.speech >= VERIFY_MIN_SPEECH_SEC;
  /** 某一片从哪些组被拿出来过（不许再放回去） */
  const notGroup = new Map<number, Set<number>>();
  /** 每个有名组的「正常水平」：组内分数是两团时只取高的那团；中位数 − 容差（按离散程度放宽） */
  const levelOfGroup = new Map<number, { ref: number; tol: number; cut: number }>();
  const computeLevel = (gi: number) => {
    levelOfGroup.delete(gi);
    const g = groups[gi]!;
    if (!g.personId) return;
    const pts = g.members.filter(verifiable).map(i => ({ i, s: scoreTo(i, g.personId!), w: Math.min(slices[i]!.speech, o.maxWeightSec) }));
    if (pts.reduce((a, p) => a + p.w, 0) < VERIFY_MIN_REF_SEC) return;
    const { cut } = upperMode(pts);
    const own = pts.filter(p => p.s >= cut);
    const ref = wMedian(own);
    const mad = wMedian(own.map(p => ({ s: Math.abs(p.s - ref), w: p.w })));
    levelOfGroup.set(gi, { ref, tol: Math.min(VERIFY_MAX_TOL, Math.max(VERIFY_MIN_TOL, VERIFY_MAD_K * mad)), cut });
  };
  /** 这一片能不能放进（留在）这一组：没人名的组都能；有人名的组要对得上（声纹不可靠的短片判不了，按能） */
  const fitsGroup = (i: number, gi: number): boolean => {
    if (notGroup.get(i)?.has(gi)) return false;
    const pid = groups[gi]?.personId;
    if (!pid || !verifiable(i)) return true;
    const s = scoreTo(i, pid);
    const oth = bestOtherOf(i, pid);
    if (oth && oth.score - s >= VERIFY_OTHER_LEAD && oth.score >= threshold - 0.15) return false;
    const lv = levelOfGroup.get(gi);
    if (!lv) return true;
    // 组里确实是两团（混进了别人）：低的那团整团拿出来
    if (Number.isFinite(lv.cut) && s < lv.cut) return false;
    // 一团里的个别低分片：只有它本身也没过认人门槛才拿出来 —— 过了门槛的不因为「比这人平时弱」就丢名字
    return !(s < lv.ref - lv.tol && s < threshold);
  };
  const nameNewGroups = (fresh: Group[]) => {
    if (!fresh.length || !vps.length) return;
    const hits = matchWith(false, fresh);
    if (vps.some(vp => vp.extra.length)) {
      for (const [g, h] of matchWith(true, fresh.filter(g => !hits.has(g)))) hits.set(g, h);
    }
    const top = new Map<string, number>();
    groups.forEach((g, gi) => { if (!dead.has(gi) && g.personId && g.score !== undefined) top.set(g.personId, Math.max(top.get(g.personId) ?? -Infinity, g.score)); });
    for (const h of hits.values()) top.set(h.personId, Math.max(top.get(h.personId) ?? -Infinity, h.score));
    for (const [g, h] of hits) {
      if (isWeakDuplicate(h, top.get(h.personId)!)) continue;
      g.personId = h.personId;
      g.score = Math.round(h.score * 1000) / 1000;
    }
  };
  if (vps.length) {
    const detached: number[] = [];
    groups.forEach((g, gi) => {
      if (dead.has(gi) || !g.personId) return;
      computeLevel(gi);
      const keep: number[] = [];
      for (const i of g.members) {
        if (fitsGroup(i, gi)) { keep.push(i); continue; }
        const set = notGroup.get(i) || new Set<number>();
        set.add(gi);
        notGroup.set(i, set);
        detached.push(i);
        groupOf[i] = -1;
      }
      g.members = keep;
    });
    const withEmb = detached.filter(i => units[i]);
    if (withEmb.length) {
      // 先按「这一片明显最像哪位注册的人」分堆，堆内再聚类：拿出来的片里常有两种人 —— 被并错的另一位注册参会人（如电话音质下
      // 周婷的话并进了林晓那组）和原组里低分的本人片；混在一起聚会聚成「林晓 + 周婷」一个标签，主持人一指认就错一半
      // （2026-12-01 合成基准 interject/phone）。分堆只决定谁和谁能聚在一起，起名字仍然走下面同一套组级规则。
      const piles = new Map<string, number[]>();
      for (const i of withEmb) {
        const sc = vps.map(vp => ({ personId: vp.personId, s: scoreTo(i, vp.personId) })).sort((a, b) => b.s - a.s);
        const top = sc[0];
        const key = top && top.s >= threshold - 0.15 && (sc.length < 2 || top.s - sc[1]!.s >= VERIFY_OTHER_LEAD) ? top.personId : '';
        const arr = piles.get(key) || [];
        arr.push(i);
        piles.set(key, arr);
      }
      const fresh: Group[] = [];
      for (const pile of piles.values()) {
        for (const c of agglomerate(pile.map(i => units[i]!), pile.map(weightOf), Math.max(o.clusterSim + 0.06, 0.64))) {
          const members = c.map(k => pile[k]!);
          const gi = groups.length;
          const g: Group = { members };
          groups.push(g);
          fresh.push(g);
          for (const i of members) groupOf[i] = gi;
        }
      }
      nameNewGroups(fresh);
      // 新认出的组也要有自己的正常水平（后面归属零散片时核验用）
      for (const g of fresh) if (g.personId) computeLevel(groups.indexOf(g));
    }
  }

  // 2d. 核验拆出来的片重新聚成的组（2c）也可能是同一个人的两种语气：没认出人的组之间再按 1d 合一次
  if (vps.length) mergeSplitSpeakers(gi => !groups[gi]!.personId);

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
      // 有人名的组：小组里声纹可靠的片必须大多对得上那一组，否则不并（并进去就是认错）
      if (g.personId) {
        const rel = groups[gi]!.members.filter(verifiable);
        if (rel.length && rel.filter(i => fitsGroup(i, gj)).length < rel.length * 0.8) return;
      }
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
    // 插话孤岛：已确认不像两侧那个人 → 不给邻段容差，也不归回两侧那组；在其余组里按声纹挑最像的
    if (slices[i]!.island && u && nb >= 0) {
      const host = new Set<number>();
      for (const k of [i - 1, i + 1]) if (k >= 0 && k < slices.length && groupOf[k]! >= 0) host.add(groupOf[k]!);
      let bg = -1;
      let bs = -Infinity;
      for (const { gi } of live()) {
        if (host.has(gi) || !fitsGroup(i, gi)) continue;
        const sc = scoreGroup(u, gi);
        if (sc > bs) { bs = sc; bg = gi; }
      }
      if (bg >= 0) {
        groupOf[i] = bg;
        continue;
      }
    }
    // 邻段那组有人名、而这一片的声纹对不上那个人：不给邻段容差（不然又把别人的话挂到他名下）
    let pick = nb >= 0 && fitsGroup(i, nb) ? nb : -1;
    if (u) {
      let bg = -1;
      let bs = -Infinity;
      for (const { gi } of live()) {
        if (!fitsGroup(i, gi)) continue;
        const s = scoreGroup(u, gi);
        if (s > bs) { bs = s; bg = gi; }
      }
      if (bg >= 0) {
        const nbScore = pick >= 0 ? scoreGroup(u, pick) : -Infinity;
        // 极短句（< 0.6s）或声纹不清晰（bs < 0.35）保留完整邻段容差；
        // 清晰的短插话（≥ 0.6s 且 bs ≥ 0.35）按前后是否同人及停顿间隙收紧容差，防止插话被强行并回主讲人
        let slack = o.neighborSlack;
        if (slices[i]!.speech >= 0.60 && bs >= 0.35) {
          slack = !flankedSame ? Math.min(slack, 0.04) : (minGap >= 0.15 ? Math.min(slack, 0.05) : Math.min(slack, 0.06));
        }
        pick = pick >= 0 && nbScore >= bs - slack ? pick : bg;
      }
    }
    if (pick < 0) {
      // 没有对得上的组：按时长挑一个没有人名的组；一个都没有就单开一组「待指认」
      const l = live().filter(x => fitsGroup(i, x.gi));
      if (l.length) pick = l.sort((a, b) => seconds(b.g) - seconds(a.g))[0]!.gi;
      else { pick = groups.length; groups.push({ members: [] }); }
    }
    groupOf[i] = pick;
    if (slices[i]!.speech >= 0.70 && units[i]) groups[pick]!.members.push(i);
  }
  // 归属回填到组成员（pending 的片也算进时长）
  for (const g of groups) g.members = [];
  groupOf.forEach((gi, i) => { if (gi >= 0) groups[gi]!.members.push(i); });

  // 4b. 没认出人的组逐片核验（见 UNSURE_* 常量处的实测）：主持人会把整组一键指认给一个人，组里混进别人的短句就整段认错。
  //     有人名的组不在这里管（2c 已按注册声纹核验过，之后每人还要确认本人发言）。
  {
    const coreCent = new Map<number, number[] | null>();
    const coreOf = (gi: number): number[] | null => {
      if (coreCent.has(gi)) return coreCent.get(gi)!;
      const core = reliableOf(groups[gi]!.members);
      const c = core.length >= 2 && core.reduce((s, i) => s + slices[i]!.speech, 0) >= VERIFY_MIN_REF_SEC ? centroidOf(core, units) : null;
      coreCent.set(gi, c);
      return c;
    };
    /** 夹在这一组的连续发言中间（前后两片都是这一组、间隔都不超过 UNSURE_FLANK_GAP 秒）：一个人说话中间的「对」「嗯」跟前后文走 */
    const flankedBy = (i: number, gi: number): boolean => {
      const p = slices[i - 1];
      const q = slices[i + 1];
      return !!p && !!q && groupOf[i - 1] === gi && groupOf[i + 1] === gi
        && slices[i]!.start - p.end <= UNSURE_FLANK_GAP && q.start - slices[i]!.end <= UNSURE_FLANK_GAP;
    };
    const misfit: Array<{ i: number; to: number }> = [];
    groups.forEach((g, gi) => {
      if (dead.has(gi) || g.personId || !g.members.length) return;
      const c = coreOf(gi);
      if (!c) return;
      for (const i of g.members) {
        const u = units[i];
        if (!u || slices[i]!.speech < UNSURE_MIN_SPEECH || slices[i]!.speech >= o.reliableSec) continue;
        const own = dot(u, c);
        if (own >= UNSURE_FIT || flankedBy(i, gi)) continue;
        // 明显更像另一组（含有人名的组，要对得上那个人）就归过去
        let to = -1;
        let bs = Math.max(UNSURE_REHOME_FIT, own + UNSURE_REHOME_LEAD);
        groups.forEach((h, gj) => {
          if (gj === gi || dead.has(gj) || !h.members.length || !fitsGroup(i, gj)) return;
          const hc = coreOf(gj);
          if (!hc) return;
          const s = dot(u, hc);
          if (s >= bs) { bs = s; to = gj; }
        });
        misfit.push({ i, to });
      }
    });
    const parked = misfit.filter(x => x.to < 0);
    const parkedSec = parked.reduce((s, x) => s + durOf(x.i), 0);
    if (misfit.length && parkedSec <= totalSec * UNSURE_MAX_SHARE) {
      let bucket = -1;
      if (parked.length) { bucket = groups.length; groups.push({ members: [], uncertain: true }); }
      for (const { i, to } of misfit) {
        const from = groupOf[i]!;
        const dest = to >= 0 ? to : bucket;
        groups[from]!.members = groups[from]!.members.filter(x => x !== i);
        groups[dest]!.members.push(i);
        groupOf[i] = dest;
      }
    }
  }

  // 5. 编号（4b 的零散短句排在最后）
  const used = groups.map((g, gi) => gi).filter(gi => groups[gi]!.members.length);
  const firstStart = (gi: number) => Math.min(...groups[gi]!.members.map(i => slices[i]!.start));
  used.sort((a, b) => Number(!!groups[a]!.uncertain) - Number(!!groups[b]!.uncertain) || firstStart(a) - firstStart(b));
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
    if (g.uncertain) slot.uncertain = true;
    return slot;
  });
  return { labels: Array.from(groupOf, gi => labelOf.get(gi) || 'S1'), speakers, model: { cluster: clusterModel, match: matchModel } };
}
