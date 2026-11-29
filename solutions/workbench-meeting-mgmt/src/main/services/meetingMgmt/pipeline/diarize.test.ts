import { describe, expect, it } from 'vitest';
import { agglomerate, cosineSim, diarize, type DiarizeSlice } from './diarize';
import { speakerVector } from './testHelpers';

/** 同一间会议室：每个人的声纹 = 本人 + 一个公共分量（不同人之间余弦约 0.4，和真实录音一致） */
const ROOM = speakerVector(99);
function voice(spk: number, salt: number, noise = 0.6, room = 0.8): number[] {
  const own = speakerVector(spk, noise, salt);
  const v = own.map((x, k) => x + room * ROOM[k]!);
  const n = Math.hypot(...v);
  return v.map(x => x / n);
}

/** 时间线：[说话人, 秒数]，每 5 秒一片 */
function timeline(plan: Array<[number, number]>, sliceSec = 5): { slices: DiarizeSlice[]; truth: number[] } {
  const slices: DiarizeSlice[] = [];
  const truth: number[] = [];
  let t = 0;
  let salt = 0;
  for (const [spk, dur] of plan) {
    for (let k = 0; k < dur / sliceSec; k++) {
      slices.push({ start: t, end: t + sliceSec - 0.5, speech: sliceSec - 1, emb: voice(spk, salt++) });
      truth.push(spk);
      t += sliceSec;
    }
  }
  return { slices, truth };
}

/** 预测标签和真实说话人一一对应的比例 */
function purity(labels: string[], truth: number[]): number {
  const map = new Map<string, Map<number, number>>();
  labels.forEach((l, i) => { const m = map.get(l) || new Map(); m.set(truth[i]!, (m.get(truth[i]!) || 0) + 1); map.set(l, m); });
  let ok = 0;
  for (const m of map.values()) ok += Math.max(...m.values());
  return ok / labels.length;
}

describe('agglomerate（平均连接）', () => {
  it('同一间会议室里不同人也有 0.4 上下的相似度，平均连接照样分得开', () => {
    const vs = [voice(1, 1), voice(1, 2), voice(1, 3), voice(2, 4), voice(2, 5), voice(3, 6), voice(3, 7)];
    expect(cosineSim(vs[0]!, vs[3]!)).toBeGreaterThan(0.25);
    const cl = agglomerate(vs, vs.map(() => 4), 0.58);
    expect(cl.map(c => c.length).sort()).toEqual([2, 2, 3]);
  });
});

describe('diarize', () => {
  it('聚出 3 位发言人，按首次发言编号 S1/S2/S3，回到同一个人时用同一个标签', () => {
    const { slices, truth } = timeline([[1, 60], [2, 40], [3, 30], [1, 30], [2, 20]]);
    const r = diarize({ slices, voiceprints: [], threshold: 0.5 });
    expect(r.speakers.map(s => s.label)).toEqual(['S1', 'S2', 'S3']);
    expect(purity(r.labels, truth)).toBeGreaterThan(0.95);
    expect(r.labels[0]).toBe('S1');
    expect(r.labels[slices.length - 1]).toBe(r.labels[12]); // 最后一段是 2 号，和第一次出现的 2 号同标签
    expect(r.speakers.every(s => !s.personId)).toBe(true);
    const s1 = r.speakers[0]!;
    expect(s1.seconds).toBeGreaterThan(80);
    expect(s1.repSlice).not.toBeNull();
  });

  it('和本场参会人的声纹比对：够门限认人，不够的留给主持人指认', () => {
    const { slices } = timeline([[1, 40], [2, 40], [3, 40]]);
    const vps = [
      { personId: 'p-b', vector: voice(2, 1000) },   // 2 号的注册声纹（另一次录音）
      { personId: 'p-x', vector: voice(7, 1001) },   // 没来发言的人
    ];
    const r = diarize({ slices, voiceprints: vps, threshold: 0.5 });
    const b = r.speakers.find(s => s.personId === 'p-b');
    expect(b).toBeTruthy();
    expect(b!.matchedBy).toBe('voiceprint');
    expect(b!.score!).toBeGreaterThanOrEqual(0.5);
    expect(r.speakers.filter(s => s.personId).length).toBe(1);
    expect(r.speakers.some(s => s.personId === 'p-x')).toBe(false);
    // 门限调高到够不着：谁也不认
    const strict = diarize({ slices, voiceprints: vps, threshold: 0.99 });
    expect(strict.speakers.every(s => !s.personId)).toBe(true);
  });

  it('某人没注册声纹：他那组即使够门槛，也不认给只是「稍微更像」的别人', () => {
    const { slices } = timeline([[1, 40], [2, 40], [3, 40]]);
    // 只有 2 号、3 号注册了；1 号那组和 2、3 号都一样「有点像」（同一间会议室）
    const vps = [{ personId: 'p2', vector: voice(2, 1000) }, { personId: 'p3', vector: voice(3, 1001) }];
    const loose = diarize({ slices, voiceprints: vps, threshold: 0.2 });
    const one = loose.speakers.find(s => s.label === 'S1')!;
    expect(one.personId).toBeUndefined();
    expect(loose.speakers.find(s => s.label === 'S2')!.personId).toBe('p2');
    expect(loose.speakers.find(s => s.label === 'S3')!.personId).toBe('p3');
    // 不加领先保护时（matchMargin 0、duplicateGap 很大），1 号那组会被认给 2 号或 3 号
    const raw = diarize({ slices, voiceprints: vps, threshold: 0.2, opts: { matchMargin: 0, duplicateGap: 9 } });
    expect(raw.speakers.filter(s => s.personId).length).toBe(2);
    expect(new Set(raw.labels).size).toBe(2);
  });

  it('同一个人被两组认领：比最像那组差很多的那组不认（多半是没注册声纹的另一个人）', () => {
    const { slices } = timeline([[1, 40], [2, 40]]);
    // 只注册了 2 号；1 号那组和 2 号的声纹只有会议室公共分量那点像。门槛压到刚好低于这点「像」：
    // 只看门槛（只有一个人注册，没有第二名可比领先）会被认成 2 号
    const vp = voice(2, 1000);
    const cross = slices.slice(0, 8).reduce((s, x) => s + cosineSim(x.emb!, vp), 0) / 8;
    const own = slices.slice(8).reduce((s, x) => s + cosineSim(x.emb!, vp), 0) / 8;
    expect(own - cross).toBeGreaterThan(0.12);
    const threshold = cross - 0.05;
    const vps = [{ personId: 'p2', vector: vp }];
    const noDup = diarize({ slices, voiceprints: vps, threshold, opts: { duplicateGap: 9 } });
    expect(noDup.speakers.filter(s => s.personId === 'p2')).toHaveLength(1);
    expect(new Set(noDup.labels).size).toBe(1); // 两组被并成「p2」一个人
    const r = diarize({ slices, voiceprints: vps, threshold });
    expect(r.speakers).toHaveLength(2);
    expect(r.speakers.find(s => s.label === 'S2')!.personId).toBe('p2');
    expect(r.speakers.find(s => s.label === 'S1')!.personId).toBeUndefined();
  });

  it('有底噪时同一人被拆成「清楚 / 被盖住」两组：弱的那组贴着门槛但明显领先第二像的人，照样认给他', () => {
    // 4 维手搓向量：A、B 两人的注册声纹是两个坐标轴；被噪声盖住的那组只剩 0.57 像 A
    const mk = (a: number, b: number) => [a, b, Math.sqrt(Math.max(0, 1 - a * a - b * b)), 0];
    const vps = [{ personId: 'A', vector: [1, 0, 0, 0] }, { personId: 'B', vector: [0, 1, 0, 0] }];
    const build = (weakB: number): DiarizeSlice[] => [
      ...Array.from({ length: 8 }, (_, k) => ({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: [0.95, 0.05, 0, Math.sqrt(1 - 0.95 ** 2 - 0.05 ** 2)] })),
      ...Array.from({ length: 8 }, (_, k) => ({ start: 50 + k * 5, end: 50 + k * 5 + 4.5, speech: 4, emb: mk(0.57, weakB) })),
    ];
    // 领先 0.22（≥ 0.18）：两组都认给 A，并成一个槽位
    const kept = diarize({ slices: build(0.35), voiceprints: vps, threshold: 0.55 });
    expect(kept.speakers.filter(s => s.personId === 'A')).toHaveLength(1);
    expect(new Set(kept.labels).size).toBe(1);
    // 领先 0.16（过了 0.15 的认人保护，但不到 0.18）：弱的那组仍按「同一人被几组认领」不认，交给主持人
    const held = diarize({ slices: build(0.41), voiceprints: vps, threshold: 0.55 });
    expect(held.speakers).toHaveLength(2);
    expect(held.speakers.filter(s => s.personId === 'A')).toHaveLength(1);
    expect(held.speakers.filter(s => !s.personId)).toHaveLength(1);
  });

  it('同一个人被分成两组时都认给他，合成一个槽位', () => {
    const slices: DiarizeSlice[] = [];
    // 2 号的前后两段用两个明显不同的「状态」（远近麦克风），聚成两组
    for (let k = 0; k < 8; k++) slices.push({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: voice(2, k, 0.3) });
    const shifted = speakerVector(55);
    for (let k = 0; k < 8; k++) {
      const v = voice(2, 100 + k, 0.3).map((x, i) => x + 2 * shifted[i]!);
      const n = Math.hypot(...v);
      slices.push({ start: 40 + k * 5, end: 40 + k * 5 + 4.5, speech: 4, emb: v.map(x => x / n) });
    }
    const vp = voice(2, 999, 0.3).map((x, i) => x + 1 * shifted[i]!);
    expect(diarize({ slices, voiceprints: [], threshold: 0.5 }).speakers).toHaveLength(2);
    const r = diarize({ slices, voiceprints: [{ personId: 'p2', vector: vp }], threshold: 0.5 });
    expect(r.speakers.filter(s => s.personId === 'p2')).toHaveLength(1);
    expect(new Set(r.labels).size).toBe(1);
  });

  it('声纹不可靠的短句跟着前后文走；零星一两句的「杂音」组不单列成发言人', () => {
    const { slices } = timeline([[1, 40], [2, 40]]);
    // 1 号说话中间插一句 0.6 秒的「对」（声纹很乱）
    slices.splice(4, 0, { start: 19.6, end: 20.2, speech: 0.6, emb: speakerVector(42) });
    // 一片 2 秒的怪声（不像任何人）
    slices.push({ start: 200, end: 202, speech: 1.8, emb: speakerVector(77) });
    const r = diarize({ slices, voiceprints: [], threshold: 0.5 });
    expect(r.speakers).toHaveLength(2);
    expect(r.labels[4]).toBe(r.labels[3]);
    expect(r.labels[slices.length - 1]).toBe(r.labels[slices.length - 2]);
  });

  it('没有声纹（未下载声纹模型）：全部归 S1', () => {
    const slices: DiarizeSlice[] = [0, 5, 10].map(t => ({ start: t, end: t + 4, speech: 3, emb: null }));
    const r = diarize({ slices, voiceprints: [{ personId: 'p', vector: voice(1, 1) }], threshold: 0.5 });
    expect(r.labels).toEqual(['S1', 'S1', 'S1']);
    expect(r.speakers).toHaveLength(1);
    expect(r.speakers[0]!.personId).toBeUndefined();
  });

  it('几百片也很快', () => {
    const plan: Array<[number, number]> = [];
    for (let k = 0; k < 40; k++) plan.push([1 + (k % 5), 50]);
    const { slices, truth } = timeline(plan);
    const t0 = Date.now();
    const r = diarize({ slices, voiceprints: [], threshold: 0.5 });
    expect(Date.now() - t0).toBeLessThan(3000);
    expect(r.speakers).toHaveLength(5);
    expect(purity(r.labels, truth)).toBeGreaterThan(0.95);
  });
});

describe('两个声纹模型（CAM++ / ERes2NetV2）', () => {
  // 新模型空间里每个人用不同的种子（和 CAM++ 空间互不相干），模拟「同一段声音、两个模型各出一个声纹」
  const v2 = (spk: number, salt: number) => voice(spk + 50, salt + 1000);
  function dual(plan: Array<[number, number]>, noV1 = false): { slices: DiarizeSlice[]; truth: number[] } {
    const base = timeline(plan);
    let salt = 0;
    base.slices = base.slices.map((s, i) => ({ ...s, emb: noV1 ? null : s.emb, emb2: v2(base.truth[i]!, salt++) }));
    return base;
  }
  const plan: Array<[number, number]> = [[1, 30], [2, 30], [3, 30], [1, 20]];

  it('参会人都有新模型声纹：聚类和认人都用 ERes2NetV2；分数按新模型空间算', () => {
    const { slices, truth } = dual(plan);
    const r = diarize({
      slices, threshold: 0.55,
      voiceprints: [1, 2, 3].map(p => ({ personId: `p${p}`, vector: voice(p, 500 + p), vector2: v2(p, 600 + p) })),
    });
    expect(r.model).toEqual({ cluster: 'eres2netv2', match: 'eres2netv2' });
    expect(purity(r.labels, truth)).toBeGreaterThan(0.95);
    const who = new Map(r.speakers.map(s => [s.label, s.personId]));
    expect(r.labels.every((l, i) => who.get(l) === `p${truth[i]}`)).toBe(true);
  });

  it('有人还是只有旧 CAM++ 声纹：聚类用新模型，认人整场退回 CAM++（两个模型的分数不混着比）', () => {
    const { slices, truth } = dual(plan);
    const r = diarize({
      slices, threshold: 0.55,
      voiceprints: [
        { personId: 'p1', vector: voice(1, 501), vector2: v2(1, 601) },
        { personId: 'p2', vector: voice(2, 502) },
        { personId: 'p3', vector: voice(3, 503), vector2: v2(3, 603) },
      ],
    });
    expect(r.model).toEqual({ cluster: 'eres2netv2', match: 'campplus' });
    const who = new Map(r.speakers.map(s => [s.label, s.personId]));
    expect(r.labels.every((l, i) => who.get(l) === `p${truth[i]}`)).toBe(true);
  });

  it('只装了新模型（切片没有 CAM++ 声纹）：只认有新声纹的人，旧声纹的人留给主持人指认', () => {
    const { slices, truth } = dual(plan, true);
    const r = diarize({
      slices, threshold: 0.55,
      voiceprints: [{ personId: 'p1', vector: voice(1, 501), vector2: v2(1, 601) }, { personId: 'p2', vector: voice(2, 502) }],
    });
    expect(r.model).toEqual({ cluster: 'eres2netv2', match: 'eres2netv2' });
    const who = new Map(r.speakers.map(s => [s.label, s.personId]));
    expect(r.labels.filter((l, i) => truth[i] === 1).every(l => who.get(l) === 'p1')).toBe(true);
    expect(r.labels.filter((l, i) => truth[i] === 2).every(l => !who.get(l))).toBe(true);
  });

  it('设置里的门限是相对默认的松紧：默认 0.55 = 各用各的默认，调高 0.4 谁都认不出', () => {
    const { slices } = dual(plan);
    const vps = [1, 2, 3].map(p => ({ personId: `p${p}`, vector: voice(p, 500 + p), vector2: v2(p, 600 + p) }));
    expect(diarize({ slices, threshold: 0.55, voiceprints: vps }).speakers.filter(s => s.personId).length).toBe(3);
    expect(diarize({ slices, threshold: 0.95, voiceprints: vps }).speakers.filter(s => s.personId).length).toBe(0);
  });
});

describe('会议补充样本（本人同意后从确认过的会议里加的）', () => {
  it('注册时的声音和开会时不一样（换了麦克风 / 房间）：注册声纹认不出，加上会议样本后认得出；取最像的那个', () => {
    // 注册时带麦克风 A 的特征，开会时带会议室 B 的特征（两者无关）：同一个人两种录音余弦只有 0.4 多，过不了 0.55
    const MIC = speakerVector(76);
    const ROOM2 = speakerVector(77);
    const mix = (own: number[], ch: number[]) => { const v = own.map((x, k) => x + ch[k]!); const n = Math.hypot(...v); return v.map(x => x / n); };
    const meetVoice = (spk: number, salt: number) => mix(speakerVector(spk, 0.6, salt), ROOM2);
    const slices: DiarizeSlice[] = [];
    let t = 0;
    for (const [spk, n] of [[1, 6], [2, 6], [1, 4]] as Array<[number, number]>) for (let k = 0; k < n; k++) { slices.push({ start: t, end: t + 4.5, speech: 4, emb: meetVoice(spk, t) }); t += 5; }
    const enrolled = [1, 2].map(p => ({ personId: `p${p}`, vector: mix(speakerVector(p, 0.6, 900 + p), MIC) }));
    const before = diarize({ slices, threshold: 0.55, voiceprints: enrolled });
    expect(before.speakers.filter(s => s.personId).length).toBe(0);
    const learned = enrolled.map((v, i) => ({ ...v, samples: [{ vector: meetVoice(i + 1, 5000 + i) }] }));
    const after = diarize({ slices, threshold: 0.55, voiceprints: learned });
    const who = new Map(after.speakers.map(s => [s.label, s.personId]));
    expect(after.labels.slice(0, 6).every(l => who.get(l) === 'p1')).toBe(true);
    expect(after.labels.slice(6, 12).every(l => who.get(l) === 'p2')).toBe(true);
    expect(after.labels.slice(12).every(l => who.get(l) === 'p1')).toBe(true);
  });
});

describe('插话与相同声纹归类增强', () => {
  it('短插话补强小组：只有 1 段可靠发言 + 2 段 1.0~1.2 秒短插话的发言人不会被误删并入别人', () => {
    const slices: DiarizeSlice[] = [
      ...Array.from({ length: 6 }, (_, k) => ({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: voice(1, k, 0.3) })),
      { start: 30, end: 32.0, speech: 1.8, emb: voice(2, 100, 0.25) },
      ...Array.from({ length: 6 }, (_, k) => ({ start: 33 + k * 5, end: 33 + k * 5 + 4.5, speech: 4, emb: voice(1, 20 + k, 0.3) })),
      { start: 64, end: 65.2, speech: 1.05, emb: voice(2, 101, 0.25) },
      { start: 66, end: 67.3, speech: 1.15, emb: voice(2, 102, 0.25) },
    ];
    const r = diarize({ slices, voiceprints: [], threshold: 0.55 });
    expect(r.speakers).toHaveLength(2);
    expect(r.labels[6]).toBe('S2');
    expect(r.labels[13]).toBe('S2');
    expect(r.labels[14]).toBe('S2');
  });

  it('全程只插了几句短话（均 < 1.5 秒）的发言人：无论是否注册声纹都能独立归类，不被前后主讲人吞掉', () => {
    const slices: DiarizeSlice[] = [
      ...Array.from({ length: 5 }, (_, k) => ({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: voice(1, k, 0.25) })),
      { start: 25.2, end: 26.4, speech: 1.1, emb: voice(3, 301, 0.15) },
      ...Array.from({ length: 5 }, (_, k) => ({ start: 27 + k * 5, end: 27 + k * 5 + 4.5, speech: 4, emb: voice(2, k, 0.25) })),
      { start: 52.2, end: 53.5, speech: 1.2, emb: voice(3, 302, 0.15) },
      { start: 54.0, end: 55.2, speech: 1.1, emb: voice(3, 303, 0.15) },
    ];
    // 未注册声纹：3 段高内聚短插话独立成第 3 位发言人
    const none = diarize({ slices, voiceprints: [], threshold: 0.55 });
    expect(none.speakers).toHaveLength(3);
    expect(new Set([none.labels[5], none.labels[11], none.labels[12]]).size).toBe(1);
    expect(none.labels[5]).not.toBe(none.labels[0]);
    expect(none.labels[5]).not.toBe(none.labels[6]);

    // 已注册声纹：直接认出第 3 人
    const vps = [1, 2, 3].map(id => ({ personId: `p${id}`, vector: voice(id, 900 + id, 0.15) }));
    const enrolled = diarize({ slices, voiceprints: vps, threshold: 0.55 });
    const p3 = enrolled.speakers.find(s => s.personId === 'p3');
    expect(p3).toBeTruthy();
    expect(enrolled.labels[5]).toBe(p3!.label);
    expect(enrolled.labels[11]).toBe(p3!.label);
    expect(enrolled.labels[12]).toBe(p3!.label);
  });

  it('清晰的 0.9 秒短插话不被 0.12 邻段容差强行并回前后主讲人', () => {
    // 构造 4 维向量：A=[1,0,0,0], B=[0,1,0,0]；B 的 0.9s 插话夹在 A 中间，与 B 相似度 0.48、与 A 0.40（领先 0.08 < 旧 0.12）
    const mk = (a: number, b: number) => [a, b, Math.sqrt(Math.max(0, 1 - a * a - b * b)), 0];
    const slices: DiarizeSlice[] = [
      { start: 0, end: 5, speech: 4.5, emb: mk(0.95, 0.1) },
      { start: 5.5, end: 10.5, speech: 4.5, emb: mk(0.96, 0.08) },
      { start: 10.8, end: 11.8, speech: 0.9, emb: mk(0.40, 0.48) },
      { start: 12.1, end: 17.0, speech: 4.5, emb: mk(0.95, 0.1) },
      { start: 18.0, end: 23.0, speech: 4.5, emb: mk(0.1, 0.95) },
      { start: 23.5, end: 28.5, speech: 4.5, emb: mk(0.08, 0.96) },
    ];
    const r = diarize({ slices, voiceprints: [], threshold: 0.55 });
    expect(r.speakers).toHaveLength(2);
    expect(r.labels[2]).toBe(r.labels[4]);
    expect(r.labels[2]).not.toBe(r.labels[1]);
  });

  it('背景聊天拉低单片余弦（0.50 < 0.55）但质心跨过门限且大幅领先第二名时，仍能准确认出且不误认未注册者', () => {
    // 6 维正交噪声维度：每片叠不同方向噪声使单片 avgSim ≈ 0.50，但 4 片质心平均掉随机噪声后 > 0.70
    const vpA = [1, 0, 0, 0, 0, 0];
    const vpB = [0, 1, 0, 0, 0, 0];
    const noisyA = (dim: number) => {
      const v = [0.50, 0.15, 0, 0, 0, 0];
      v[dim] = Math.sqrt(1 - 0.50 ** 2 - 0.15 ** 2);
      return v;
    };
    const slices: DiarizeSlice[] = [
      { start: 0, end: 4, speech: 3.5, emb: noisyA(2) },
      { start: 5, end: 9, speech: 3.5, emb: noisyA(3) },
      { start: 10, end: 14, speech: 3.5, emb: noisyA(4) },
      { start: 15, end: 19, speech: 3.5, emb: noisyA(5) },
      { start: 25, end: 30, speech: 4.5, emb: [0.05, 0.95, 0.3, 0, 0, 0] },
      { start: 31, end: 36, speech: 4.5, emb: [0.05, 0.95, -0.3, 0, 0, 0] },
    ];
    // 4 片 noisyA 彼此余弦只有 0.27，这里显式拉低 clusterSim 让它们成一组来验证认人补救
    const r = diarize({ slices, voiceprints: [{ personId: 'A', vector: vpA }, { personId: 'B', vector: vpB }], threshold: 0.55, opts: { clusterSim: 0.25 } });
    expect(r.speakers.find(s => s.personId === 'A')).toBeTruthy();
    expect(r.speakers.find(s => s.personId === 'B')).toBeTruthy();
    // 去掉 A 的声纹（留一）：不能把 A 误认成 B
    const loo = diarize({ slices, voiceprints: [{ personId: 'B', vector: vpB }], threshold: 0.55, opts: { clusterSim: 0.25 } });
    expect(loo.speakers.filter(s => s.personId === 'B')).toHaveLength(1);
    expect(loo.speakers.filter(s => !s.personId)).toHaveLength(1);
  });

  it('跨设备声纹匹配（会议室均值去偏）：多人场中真人跨设备余弦 0.49 但显著领先他簇时准确认出，同时拒绝同屋远场缺席冒充', () => {
    // 构造 4 位说话人共享一个会议室方向 R（不同人余弦 ~0.50，聚成 4 簇），1 号近场注册带自有麦克风分量 MIC（跨设备余弦 ~0.49）
    const R = speakerVector(91);
    const MIC = speakerVector(92);
    const mixCh = (own: number[], ch: number[], w: number) => {
      const v = own.map((x, k) => x + w * ch[k]!);
      const n = Math.hypot(...v);
      return v.map(x => x / n);
    };
    const mixRoom = (spk: number, salt: number, noise = 0.25, room = 1.0) => mixCh(speakerVector(spk, noise, salt), R, room);
    const slices: DiarizeSlice[] = [];
    let t = 0;
    for (const spk of [1, 2, 3, 4]) {
      for (let k = 0; k < 6; k++) { slices.push({ start: t, end: t + 4.5, speech: 4, emb: mixRoom(spk, k) }); t += 5; }
    }
    const clean1 = mixCh(speakerVector(1, 0.1, 999), MIC, 1.0);
    const sim1 = cosineSim(clean1, mixRoom(1, 50));
    expect(sim1).toBeGreaterThan(0.45);
    expect(sim1).toBeLessThan(0.55);
    const rCross = diarize({ slices, voiceprints: [{ personId: 'p1', vector: clean1 }], threshold: 0.55 });
    expect(rCross.speakers).toHaveLength(4);
    expect(rCross.speakers.find(s => s.personId === 'p1')?.label).toBe('S1');
    expect(rCross.speakers.filter(s => s.personId)).toHaveLength(1);

    // 同屋缺席冒充者（5 号在同一个会议室里录过声纹，没出席本场）：与在场所有人共享房间分量，原始余弦 ~0.60 ≥ 0.55，但去偏后被拦截
    const absentSameRoom = mixRoom(5, 888, 0.05, 1.4);
    expect(cosineSim(absentSameRoom, mixRoom(1, 50))).toBeGreaterThan(0.55);
    const rAbsent = diarize({ slices, voiceprints: [{ personId: 'p5_absent', vector: absentSameRoom }], threshold: 0.55 });
    expect(rAbsent.speakers).toHaveLength(4);
    expect(rAbsent.speakers.filter(s => s.personId)).toHaveLength(0);

    // 同屋缺席冒充者同样不能经 Step 2b 劫持场上未注册者的孤立短插话（0.9s）；而在场真人仅插一句短话仍能认出
    const slicesWithUnregShort: DiarizeSlice[] = [
      ...slices,
      { start: t, end: t + 1.0, speech: 0.9, emb: mixRoom(6, 777, 0.05, 1.3) },
    ];
    const rAbsentShort = diarize({ slices: slicesWithUnregShort, voiceprints: [{ personId: 'p5_absent', vector: absentSameRoom }], threshold: 0.55 });
    expect(rAbsentShort.speakers.filter(s => s.personId)).toHaveLength(0);

    const slicesWithRealShort: DiarizeSlice[] = [
      ...slices,
      { start: t, end: t + 1.0, speech: 0.9, emb: mixRoom(5, 777, 0.05, 1.0) },
    ];
    const rRealShort = diarize({ slices: slicesWithRealShort, voiceprints: [{ personId: 'p5_present', vector: mixRoom(5, 888, 0.05, 1.0) }], threshold: 0.55 });
    expect(rRealShort.speakers.find(s => s.personId === 'p5_present')).toBeTruthy();
  });

  it('同人被短噪片方差拆成高质心两簇（>0.80）时自动合并；音色相近两人经两轮二分细化均能准确认出', () => {
    // 192 维真实几何：A1 清晰组（6 片）与 A2 略带噪声/微偏移组（6 片，各自独立噪声拉低成对 avgLink < 0.58，但质心平均掉噪声后与 A1 余弦 > 0.82）
    const slices: DiarizeSlice[] = [];
    const mk6 = (arr: number[]) => { const n = Math.hypot(...arr); return arr.map(x => x / n); };
    const shift = speakerVector(88, 0, 1);
    for (let k = 0; k < 6; k++) slices.push({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: speakerVector(1, 0.35, k) });
    for (let k = 0; k < 6; k++) {
      const base = speakerVector(1, 0.55, 100 + k).map((x, d) => x + 0.55 * shift[d]!);
      const n = Math.hypot(...base);
      slices.push({ start: 40 + k * 5, end: 40 + k * 5 + 4.5, speech: 4, emb: base.map(x => x / n) });
    }
    for (let k = 0; k < 6; k++) slices.push({ start: 80 + k * 5, end: 80 + k * 5 + 4.5, speech: 4, emb: speakerVector(2, 0.35, 200 + k) });
    const merged = diarize({ slices, voiceprints: [], threshold: 0.55 });
    expect(merged.speakers).toHaveLength(2);
    expect(new Set(merged.labels.slice(0, 12)).size).toBe(1);

    // 两轮二分细化：A、B 音色偏近（S2 对 B=0.72、对 A=0.59，行差 0.13 < 0.15），但 S1 对 A=0.92 先认领 A 后，第二轮把 S2 认给 B
    const vpA = mk6([1, 0, 0, 0, 0, 0]);
    const vpB = mk6([0.58, 0.81, 0, 0, 0, 0]);
    const pairSlices: DiarizeSlice[] = [
      ...Array.from({ length: 5 }, (_, k) => ({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: mk6([0.95, 0.1, 0.15 * (k % 2 ? 1 : -1), 0, 0, 0]) })),
      ...Array.from({ length: 5 }, (_, k) => ({ start: 30 + k * 5, end: 30 + k * 5 + 4.5, speech: 4, emb: mk6([0.59, 0.46, 0, 0.65 * (k % 2 ? 1 : -1), 0, 0]) })),
      ...Array.from({ length: 5 }, (_, k) => ({ start: 60 + k * 5, end: 60 + k * 5 + 4.5, speech: 4, emb: mk6([0, 0, 0, 0, 0.95, 0.15 * (k % 2 ? 1 : -1)]) })),
    ];
    const bp = diarize({ slices: pairSlices, voiceprints: [{ personId: 'A', vector: vpA }, { personId: 'B', vector: vpB }], threshold: 0.55 });
    expect(bp.speakers.find(s => s.personId === 'A')?.label).toBe('S1');
    expect(bp.speakers.find(s => s.personId === 'B')?.label).toBe('S2');
    // 去掉 B 的声纹（留一）：S2 不能误认给 A
    const bpLoo = diarize({ slices: pairSlices, voiceprints: [{ personId: 'A', vector: vpA }], threshold: 0.55 });
    expect(bpLoo.speakers.filter(s => s.personId === 'A')).toHaveLength(1);
    expect(bpLoo.speakers.find(s => s.label === 'S2')?.personId).toBeUndefined();
  });

  it('被大簇吞并的已注册小发言人自动拆出认领，且不误拆纯单人簇', () => {
    const mk4 = (a: number, b: number, c: number, d = 0) => { const n = Math.hypot(a, b, c, d); return [a / n, b / n, c / n, d / n]; };
    const vpBig = mk4(1, 0, 0);
    const vpSmall = mk4(0.55, 0.83, 0);
    // 强制用偏低 clusterSim=0.45 模拟远场噪声把小发言人 2 段并进大簇
    const slices: DiarizeSlice[] = [
      ...Array.from({ length: 6 }, (_, k) => ({ start: k * 5, end: k * 5 + 4.5, speech: 4, emb: mk4(0.95, 0.12, 0.1 * (k % 2 ? 1 : -1)) })),
      { start: 35, end: 40, speech: 4.5, emb: mk4(0.52, 0.82, 0.08) },
      { start: 41, end: 46, speech: 4.5, emb: mk4(0.50, 0.84, -0.08) },
    ];
    const r = diarize({ slices, voiceprints: [{ personId: 'big', vector: vpBig }, { personId: 'small', vector: vpSmall }], threshold: 0.55, opts: { clusterSim: 0.45 } });
    expect(r.speakers.find(s => s.personId === 'big')).toBeTruthy();
    expect(r.speakers.find(s => s.personId === 'small')).toBeTruthy();
    expect(r.labels[6]).toBe(r.labels[7]);
    expect(r.labels[6]).not.toBe(r.labels[0]);
  });

  it('含 NaN / Infinity 的损坏向量不会污染聚类或声纹匹配，也不导致崩溃', () => {
    const bad = Array.from({ length: 192 }, (_, i) => (i === 0 ? Number.NaN : 0.1));
    const inf = Array.from({ length: 192 }, (_, i) => (i === 0 ? Number.POSITIVE_INFINITY : 0.1));
    const slices: DiarizeSlice[] = [
      { start: 0, end: 4, speech: 3.5, emb: voice(1, 1), emb2: bad },
      { start: 5, end: 9, speech: 3.5, emb: voice(1, 2), emb2: inf },
      { start: 10, end: 14, speech: 3.5, emb: bad },
      { start: 15, end: 19, speech: 3.5, emb: voice(2, 1) },
      { start: 20, end: 24, speech: 3.5, emb: voice(2, 2) },
    ];
    const r = diarize({
      slices,
      voiceprints: [
        { personId: 'p1', vector: voice(1, 99), vector2: bad },
        { personId: 'p2', vector: voice(2, 99) },
        { personId: 'pBad', vector: bad },
      ],
      threshold: 0.55,
    });
    expect(r.labels).toHaveLength(5);
    expect(r.model).toEqual({ cluster: 'campplus', match: 'campplus' });
    const who = new Map(r.speakers.map(s => [s.label, s.personId]));
    expect(who.get(r.labels[0]!)).toBe('p1');
    expect(who.get(r.labels[3]!)).toBe('p2');
    expect(r.speakers.every(s => s.score === undefined || Number.isFinite(s.score))).toBe(true);
  });
});
