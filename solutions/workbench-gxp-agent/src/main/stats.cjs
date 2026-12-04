/**
 * 数据分析（URS-F-24/25/26）：全部程序计算，不经模型。
 * - mapping：库房 / 冷库温湿度分布验证统计（万级数据点），口径随结果输出
 * - tableFacts：表单数据汇总（数字核对的依据）
 * - factors：按批号整合多张数据表，比较异常批与正常批，按关联强度排序（辅助分析）
 */
const { num } = require('./table.cjs');

const round = (v, d = 2) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10 ** d) / 10 ** d);

/** 统计口径（默认值，界面与报告里都会显示；附录 B 待用户方确认） */
const MAPPING_DEFINITIONS = [
  ['最大值 / 最小值', '全部测点全部时刻读数中的最大 / 最小值，并给出测点与时刻'],
  ['平均最大 / 平均最小', '各测点在整个周期内的平均值中，最大的一个 / 最小的一个（即「最热点 / 最冷点」）'],
  ['波动度', '测点在周期内（最大值 − 最小值）÷ 2，以 ± 表示；指定了中心点时取中心点，否则取各测点中最大者（参照 JJF 1101 的思路）'],
  ['均匀度', '每个时刻各测点读数的（最大 − 最小），再对全部时刻求平均（参照 JJF 1101 的思路）'],
  ['偏差值', '各测点平均值 − 设定值；未给设定值时不计算'],
  ['超限', '读数低于下限或高于上限的点数（按测点和整体统计）'],
  ['平均动力学温度 MKT', 'MKT = (ΔH/R) ÷ (−ln(Σe^(−ΔH/RT)/n)) − 273.15，ΔH/R 取 10000 K（ΔH = 83.144 kJ/mol）；仅温度数据有意义'],
];

/**
 * @param {string[][]} rows  含表头
 * @param {{ timeCol?: number, probeCols?: number[], setpoint?: number|null, lower?: number|null, upper?: number|null, centerCol?: number|null, decimals?: number, mkt?: boolean }} opt
 */
function mapping(rows, opt = {}) {
  if (!rows || rows.length < 2) throw new Error('数据至少要有表头和一行数据');
  const head = rows[0];
  const d = Number.isInteger(opt.decimals) ? opt.decimals : 2;
  const timeCol = Number.isInteger(opt.timeCol) ? opt.timeCol : head.findIndex((h) => /时间|日期|time|date/i.test(h));
  let probes = Array.isArray(opt.probeCols) && opt.probeCols.length ? opt.probeCols : head.map((_, j) => j).filter((j) => j !== timeCol);
  // 自动识别：数值占比 ≥ 80% 的列才算测点
  probes = probes.filter((j) => {
    let n = 0;
    let ok = 0;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][j] == null || rows[i][j] === '') continue;
      n++;
      if (num(rows[i][j]) != null) ok++;
    }
    return n > 0 && ok / n >= 0.8;
  });
  if (!probes.length) throw new Error('没有找到数值测点列');
  const lower = opt.lower == null || opt.lower === '' ? null : Number(opt.lower);
  const upper = opt.upper == null || opt.upper === '' ? null : Number(opt.upper);
  const sp = opt.setpoint == null || opt.setpoint === '' ? null : Number(opt.setpoint);
  const K = 10000;

  const P = probes.map((j) => ({ col: j, name: head[j] || `测点${j + 1}`, n: 0, sum: 0, sq: 0, max: -Infinity, min: Infinity, maxAt: '', minAt: '', low: 0, high: 0, mktSum: 0 }));
  let rangeSum = 0;
  let rangeN = 0;
  let maxRange = { v: -Infinity, at: '' };
  let missing = 0;
  let total = 0;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const at = timeCol >= 0 ? String(r[timeCol] ?? '') : `第${i}行`;
    let rmax = -Infinity;
    let rmin = Infinity;
    let cnt = 0;
    for (const p of P) {
      const v = num(r[p.col]);
      if (v == null) {
        missing++;
        continue;
      }
      total++;
      cnt++;
      p.n++;
      p.sum += v;
      p.sq += v * v;
      if (v > p.max) {
        p.max = v;
        p.maxAt = at;
      }
      if (v < p.min) {
        p.min = v;
        p.minAt = at;
      }
      if (lower != null && v < lower) p.low++;
      if (upper != null && v > upper) p.high++;
      if (opt.mkt !== false) p.mktSum += Math.exp(-K / (v + 273.15));
      if (v > rmax) rmax = v;
      if (v < rmin) rmin = v;
    }
    if (cnt >= 2) {
      const rg = rmax - rmin;
      rangeSum += rg;
      rangeN++;
      if (rg > maxRange.v) maxRange = { v: rg, at };
    }
  }
  const per = P.filter((p) => p.n).map((p) => {
    const mean = p.sum / p.n;
    const sd = p.n > 1 ? Math.sqrt(Math.max(0, (p.sq - p.n * mean * mean) / (p.n - 1))) : 0;
    return {
      name: p.name,
      n: p.n,
      max: round(p.max, d),
      maxAt: p.maxAt,
      min: round(p.min, d),
      minAt: p.minAt,
      mean: round(mean, d),
      sd: round(sd, d),
      fluctuation: round((p.max - p.min) / 2, d),
      deviation: sp == null ? null : round(mean - sp, d),
      low: p.low,
      high: p.high,
      mkt: opt.mkt === false ? null : round(K / -Math.log(p.mktSum / p.n) - 273.15, d),
      _mean: mean,
      _mktSum: p.mktSum,
    };
  });
  const hot = per.reduce((a, b) => (b._mean > a._mean ? b : a));
  const cold = per.reduce((a, b) => (b._mean < a._mean ? b : a));
  const gmax = per.reduce((a, b) => (b.max > a.max ? b : a));
  const gmin = per.reduce((a, b) => (b.min < a.min ? b : a));
  const center = opt.centerCol != null ? per.find((p) => p.name === head[opt.centerCol]) : null;
  const fl = center || per.reduce((a, b) => (b.fluctuation > a.fluctuation ? b : a));
  const allN = per.reduce((s, p) => s + p.n, 0);
  const overall = {
    probes: per.length,
    rows: rows.length - 1,
    points: total,
    missing,
    max: { value: gmax.max, probe: gmax.name, at: gmax.maxAt },
    min: { value: gmin.min, probe: gmin.name, at: gmin.minAt },
    meanMax: { value: hot.mean, probe: hot.name },
    meanMin: { value: cold.mean, probe: cold.name },
    mean: round(per.reduce((s, p) => s + p._mean * p.n, 0) / allN, d),
    fluctuation: { value: fl.fluctuation, probe: fl.name, basis: center ? '中心点' : '各测点最大' },
    uniformity: rangeN ? round(rangeSum / rangeN, d) : null,
    maxSpread: rangeN ? { value: round(maxRange.v, d), at: maxRange.at } : null,
    deviation: sp == null ? null : (() => {
      const w = per.reduce((a, b) => (Math.abs(b.deviation) > Math.abs(a.deviation) ? b : a));
      return { value: w.deviation, probe: w.name, setpoint: sp };
    })(),
    out: { low: per.reduce((s, p) => s + p.low, 0), high: per.reduce((s, p) => s + p.high, 0), lower, upper },
    mkt: opt.mkt === false ? null : round(K / -Math.log(per.reduce((s, p) => s + p._mktSum, 0) / allN) - 273.15, d),
    pass: lower == null && upper == null ? null : per.every((p) => p.low === 0 && p.high === 0),
  };
  for (const p of per) {
    delete p._mean;
    delete p._mktSum;
  }
  return { overall, probes: per, definitions: MAPPING_DEFINITIONS, options: { timeCol, probeCols: probes, setpoint: sp, lower, upper, centerCol: opt.centerCol ?? null, decimals: d } };
}

function mappingFactsText(m) {
  const o = m.overall;
  return [
    `测点 ${o.probes} 个，记录 ${o.rows} 行，有效数据点 ${o.points} 个，缺失 ${o.missing} 个。`,
    `最大值 ${o.max.value}（${o.max.probe}，${o.max.at}）；最小值 ${o.min.value}（${o.min.probe}，${o.min.at}）。`,
    `平均最大 ${o.meanMax.value}（${o.meanMax.probe}）；平均最小 ${o.meanMin.value}（${o.meanMin.probe}）；总体平均 ${o.mean}。`,
    `波动度 ±${o.fluctuation.value}（${o.fluctuation.probe}，${o.fluctuation.basis}）；均匀度 ${o.uniformity}；单一时刻最大温差 ${o.maxSpread ? o.maxSpread.value : '—'}。`,
    o.deviation ? `最大偏差 ${o.deviation.value}（${o.deviation.probe}，设定值 ${o.deviation.setpoint}）。` : '',
    o.out.lower != null || o.out.upper != null ? `低于下限 ${o.out.low} 点，高于上限 ${o.out.high} 点（限度 ${o.out.lower ?? '—'} ~ ${o.out.upper ?? '—'}），结论：${o.pass ? '全部在限度内' : '存在超限'}。` : '',
    o.mkt != null ? `平均动力学温度 MKT ${o.mkt}。` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

// ───────── 表单汇总 ─────────

/** 数值写成几种常见精度，供数字核对 */
function addNumber(set, v) {
  if (v == null || !Number.isFinite(v)) return;
  set.add(String(v));
  for (let k = 0; k <= 3; k++) set.add(String(Number(v.toFixed(k))));
}

/**
 * @param {{ name: string, rows: string[][] }[]} sheets
 * @returns {{ text: string, numbers: Set<string>, columns: object[] }}
 */
function tableFacts(sheets, label = '') {
  const numbers = new Set();
  const lines = [];
  const columns = [];
  for (const sh of sheets) {
    const rows = sh.rows || [];
    if (rows.length < 2) continue;
    const head = rows[0];
    const n = rows.length - 1;
    addNumber(numbers, n);
    lines.push(`〔${label ? `${label} / ` : ''}${sh.name}〕共 ${n} 行，${head.length} 列。`);
    head.forEach((h, j) => {
      const vals = rows.slice(1).map((r) => r[j]).filter((x) => x != null && x !== '');
      if (!vals.length) return;
      const nums = vals.map(num).filter((x) => x != null);
      const name = h || `第${j + 1}列`;
      if (nums.length / vals.length >= 0.6 && !/批号|编号|日期|时间|批次|No|date|time/i.test(name)) {
        const sum = nums.reduce((a, b) => a + b, 0);
        const mean = sum / nums.length;
        const c = { sheet: sh.name, name, type: 'number', n: nums.length, min: nums.reduce((a, b) => (b < a ? b : a)), max: nums.reduce((a, b) => (b > a ? b : a)), mean: round(mean, 3), sum: round(sum, 3) };
        columns.push(c);
        [c.n, c.min, c.max, c.mean, c.sum].forEach((v) => addNumber(numbers, v));
        nums.forEach((v) => addNumber(numbers, v));
        lines.push(`- ${name}：数值 ${c.n} 个，最小 ${c.min}，最大 ${c.max}，平均 ${c.mean}，合计 ${c.sum}`);
      } else {
        const cnt = new Map();
        for (const v of vals) cnt.set(v, (cnt.get(v) || 0) + 1);
        const top = [...cnt.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
        const c = { sheet: sh.name, name, type: 'category', n: vals.length, distinct: cnt.size, top };
        columns.push(c);
        [c.n, c.distinct, ...top.map((t) => t[1])].forEach((v) => addNumber(numbers, v));
        for (const [v] of top) for (const m of String(v).matchAll(/\d+(?:\.\d+)?/g)) addNumber(numbers, Number(m[0]));
        lines.push(`- ${name}：${c.n} 条，${c.distinct} 种取值；最多的：${top.map(([v, k]) => `${v}（${k}）`).join('、')}`);
      }
    });
  }
  return { text: lines.join('\n'), numbers, columns };
}

// ───────── 异常因素分析（F-25） ─────────

const BATCH = /批号|批次|batch|lot/i;

/**
 * @param {{ name: string, rows: string[][] }[]} tables  每张表须有批号列
 * @param {{ col: string, rule: 'gt'|'lt'|'list', value?: number, batches?: string[] }} target
 */
function factors(tables, target) {
  const data = new Map(); // batch → { col: value }
  const cols = [];
  for (const t of tables) {
    const head = t.rows[0] || [];
    const bi = head.findIndex((h) => BATCH.test(h));
    if (bi < 0) throw new Error(`「${t.name}」里找不到批号列`);
    head.forEach((h, j) => {
      if (j === bi || !h) return;
      const name = cols.includes(h) ? `${t.name}·${h}` : h;
      cols.push(name);
      for (const r of t.rows.slice(1)) {
        const b = String(r[bi] || '').trim();
        if (!b) continue;
        if (!data.has(b)) data.set(b, {});
        if (r[j] != null && r[j] !== '') data.get(b)[name] = r[j];
      }
    });
  }
  const batches = [...data.keys()];
  if (batches.length < 3) throw new Error('合并后批次太少（少于 3 批），无法比较');
  let abnormal;
  if (target.rule === 'list') {
    const set = new Set((target.batches || []).map((x) => String(x).trim()));
    abnormal = new Set(batches.filter((b) => set.has(b)));
  } else {
    if (!cols.includes(target.col)) throw new Error('目标列不存在');
    const th = Number(target.value);
    abnormal = new Set(batches.filter((b) => {
      const v = num(data.get(b)[target.col]);
      return v != null && (target.rule === 'gt' ? v > th : v < th);
    }));
  }
  if (!abnormal.size) throw new Error('按条件没有找到异常批');
  if (abnormal.size === batches.length) throw new Error('全部批次都是异常批，无法比较');
  const nA = abnormal.size;
  const nN = batches.length - nA;
  const out = [];
  for (const c of cols) {
    if (target.rule !== 'list' && c === target.col) continue;
    const vals = batches.map((b) => ({ b, raw: data.get(b)[c], v: num(data.get(b)[c]), a: abnormal.has(b) })).filter((x) => x.raw != null);
    if (vals.length < 3) continue;
    const numeric = vals.filter((x) => x.v != null).length / vals.length >= 0.8;
    if (numeric) {
      const xs = vals.filter((x) => x.v != null);
      const A = xs.filter((x) => x.a).map((x) => x.v);
      const N = xs.filter((x) => !x.a).map((x) => x.v);
      if (!A.length || !N.length) continue;
      const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
      const all = xs.map((x) => x.v);
      const m = mean(all);
      const sd = Math.sqrt(all.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, all.length - 1));
      if (!sd) continue;
      const p = A.length / all.length;
      const r = ((mean(A) - mean(N)) / sd) * Math.sqrt(p * (1 - p)); // 点二列相关
      out.push({ factor: c, type: 'number', strength: round(Math.min(1, Math.abs(r)), 3), direction: mean(A) > mean(N) ? '异常批偏高' : '异常批偏低', meanAbnormal: round(mean(A), 3), meanNormal: round(mean(N), 3), nAbnormal: A.length, nNormal: N.length, abnormalValues: xs.filter((x) => x.a).map((x) => `${x.b}:${x.raw}`).slice(0, 10) });
    } else {
      const cats = new Map();
      for (const x of vals) {
        const k = String(x.raw).trim();
        if (!cats.has(k)) cats.set(k, { a: 0, n: 0 });
        cats.get(k)[x.a ? 'a' : 'n']++;
      }
      if (cats.size < 2 || cats.size > vals.length * 0.8) continue;
      // Cramér's V（2 × k 列联表）
      const N2 = vals.length;
      const ta = vals.filter((x) => x.a).length;
      let chi = 0;
      for (const { a, n } of cats.values()) {
        const tot = a + n;
        const ea = (tot * ta) / N2;
        const en = (tot * (N2 - ta)) / N2;
        if (ea) chi += (a - ea) ** 2 / ea;
        if (en) chi += (n - en) ** 2 / en;
      }
      const v = Math.sqrt(chi / N2);
      const worst = [...cats.entries()].map(([k, x]) => ({ value: k, rate: round(x.a / (x.a + x.n), 3), abnormal: x.a, total: x.a + x.n })).sort((a, b) => b.rate - a.rate);
      out.push({ factor: c, type: 'category', strength: round(Math.min(1, v), 3), direction: `「${worst[0].value}」异常率 ${Math.round(worst[0].rate * 100)}%（${worst[0].abnormal}/${worst[0].total}）`, categories: worst.slice(0, 8), nAbnormal: ta, nNormal: N2 - ta });
    }
  }
  out.sort((a, b) => b.strength - a.strength);
  return {
    batches: batches.length,
    abnormal: [...abnormal],
    nAbnormal: nA,
    nNormal: nN,
    ranking: out,
    basis: '数值因素：点二列相关系数 |r|；分类因素：Cramér’s V。两者都在 0–1 之间，越大表示与异常的关联越强。关联不等于因果，结论须经调查确认。',
  };
}

// ───────── 趋势分析（年度回顾 / 公用系统 / 过程数据） ─────────

const TREND_DEFINITIONS = [
  ['控制限', '均值 ± 3 倍标准差（样本标准差），超出记为失控点'],
  ['连续同侧', '连续 9 点在均值同一侧（Nelson 规则 2），提示均值偏移'],
  ['连续上升 / 下降', '连续 6 点递增或递减（Nelson 规则 3），提示趋势'],
  ['超标', '低于规格下限或高于规格上限（规格由用户填写）'],
  ['Cpk', 'min(上限 − 均值, 均值 − 下限) ÷ (3 × 标准差)；只给一侧规格时按单侧计算'],
];

/**
 * @param {string[][]} rows 含表头
 * @param {{ xCol?: number, cols?: number[], specs?: Record<string,{lsl?:number,usl?:number}>, decimals?: number }} o specs 以列名为键
 */
function trend(rows, o = {}) {
  if (!rows || rows.length < 3) throw new Error('数据太少（至少 2 行数据）');
  const head = rows[0];
  const d = Number.isInteger(o.decimals) ? o.decimals : 3;
  const xCol = Number.isInteger(o.xCol) && o.xCol >= 0 ? o.xCol : head.findIndex((h) => /批号|批次|日期|时间|batch|lot|date|time/i.test(h));
  let cols = Array.isArray(o.cols) && o.cols.length ? o.cols : head.map((_, j) => j).filter((j) => j !== xCol);
  cols = cols.filter((j) => {
    const vals = rows.slice(1).map((r) => r[j]).filter((v) => v != null && v !== '');
    return vals.length >= 2 && vals.filter((v) => num(v) != null).length / vals.length >= 0.8;
  });
  if (!cols.length) throw new Error('没有找到数值指标列');
  const metrics = cols.map((j) => {
    const pts = rows.slice(1).map((r, i) => ({ x: xCol >= 0 ? String(r[xCol] ?? '') : `#${i + 1}`, v: num(r[j]) })).filter((p) => p.v != null);
    const n = pts.length;
    const mean = pts.reduce((s, p) => s + p.v, 0) / n;
    const sd = n > 1 ? Math.sqrt(pts.reduce((s, p) => s + (p.v - mean) ** 2, 0) / (n - 1)) : 0;
    const ucl = mean + 3 * sd;
    const lcl = mean - 3 * sd;
    const spec = (o.specs || {})[head[j]] || {};
    const lsl = spec.lsl === '' || spec.lsl == null ? null : Number(spec.lsl);
    const usl = spec.usl === '' || spec.usl == null ? null : Number(spec.usl);
    const outControl = sd ? pts.filter((p) => p.v > ucl || p.v < lcl).map((p) => p.x) : [];
    const oos = pts.filter((p) => (lsl != null && p.v < lsl) || (usl != null && p.v > usl)).map((p) => `${p.x}:${p.v}`);
    const run9 = [];
    let side = 0;
    let len = 0;
    pts.forEach((p, i) => {
      const s = p.v > mean ? 1 : p.v < mean ? -1 : 0;
      len = s && s === side ? len + 1 : s ? 1 : 0;
      side = s;
      if (len === 9) run9.push(pts[i - 8].x);
    });
    const trend6 = [];
    let up = 1;
    let down = 1;
    for (let i = 1; i < n; i++) {
      up = pts[i].v > pts[i - 1].v ? up + 1 : 1;
      down = pts[i].v < pts[i - 1].v ? down + 1 : 1;
      if (up === 6 || down === 6) trend6.push(`${pts[i - 5].x}→${pts[i].x}`);
    }
    let cpk = null;
    if (sd && (lsl != null || usl != null)) {
      const a = usl != null ? (usl - mean) / (3 * sd) : Infinity;
      const b = lsl != null ? (mean - lsl) / (3 * sd) : Infinity;
      cpk = round(Math.min(a, b), 2);
    }
    const signals = outControl.length + run9.length + trend6.length + oos.length;
    return { name: head[j] || `第${j + 1}列`, n, mean: round(mean, d), sd: round(sd, d), min: round(pts.reduce((a, p) => Math.min(a, p.v), Infinity), d), max: round(pts.reduce((a, p) => Math.max(a, p.v), -Infinity), d), ucl: round(ucl, d), lcl: round(lcl, d), lsl, usl, outControl, run9, trend6, oos, cpk, signals, series: pts.slice(-500) };
  });
  return { xName: xCol >= 0 ? head[xCol] : '序号', metrics, definitions: TREND_DEFINITIONS };
}

function trendFactsText(t, label = '') {
  return t.metrics
    .map((m) => `〔趋势${label ? ` / ${label}` : ''}〕${m.name}：n=${m.n}，均值 ${m.mean}，标准差 ${m.sd}，范围 ${m.min}~${m.max}，控制限 ${m.lcl}~${m.ucl}${m.cpk != null ? `，Cpk ${m.cpk}` : ''}；失控点 ${m.outControl.length}${m.outControl.length ? `（${m.outControl.slice(0, 5).join('、')}）` : ''}，连续同侧 ${m.run9.length}，连续升降 ${m.trend6.length}，超标 ${m.oos.length}${m.oos.length ? `（${m.oos.slice(0, 5).join('、')}）` : ''}。`)
    .join('\n');
}

module.exports = { trend, trendFactsText, TREND_DEFINITIONS, mapping, mappingFactsText, tableFacts, factors, MAPPING_DEFINITIONS, round, addNumber };
