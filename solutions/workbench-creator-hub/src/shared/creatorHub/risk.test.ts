import { describe, expect, it } from 'vitest';
import {
  SCENARIOS, emptyRisk, inQuietHours, normalizeQuiet, quietEndsAt, riskGate, riskManualClear, riskManualProbe, riskProbeOk, scenarioOf, tripRisk,
} from './risk';

const T0 = new Date(2026, 11, 2, 10, 0, 0).getTime();
const MIN = 60_000;

describe('风控阶梯', () => {
  it('24 小时内第几次触发就停第几级；到点算探测，探测正常恢复', () => {
    let r = tripRisk(emptyRisk('douyin'), 'steady', '访问频繁', T0);
    expect(r).toMatchObject({ level: 1, cooldownUntil: T0 + 30 * MIN, needsManual: false });
    expect(riskGate(r, T0 + 29 * MIN)).toMatchObject({ ok: false, reason: 'cooling' });
    expect(riskGate(r, T0 + 30 * MIN)).toEqual({ ok: true, probe: true });
    r = tripRisk(r, 'steady', '又验证', T0 + 31 * MIN);
    expect(r.level).toBe(2);
    expect(r.cooldownUntil).toBe(T0 + 31 * MIN + 120 * MIN);
    r = tripRisk(tripRisk(tripRisk(r, 'steady', 'x', T0 + 200 * MIN), 'steady', 'x', T0 + 400 * MIN), 'steady', 'x', T0 + 600 * MIN);
    expect(r.level).toBe(SCENARIOS.steady.ladderMin.length); // 封顶
    const ok = riskProbeOk(r, T0 + 3000 * MIN);
    expect(ok.level).toBe(0);
    expect(riskGate(ok, T0 + 3000 * MIN)).toEqual({ ok: true, probe: false });
    expect(ok.events.at(-1)?.kind).toBe('probe_ok');
  });

  it('超过 24 小时的旧触发不再叠级', () => {
    const r1 = tripRisk(emptyRisk('douyin'), 'light', 'x', T0);
    const r2 = tripRisk(riskProbeOk(r1, T0 + 20 * MIN), 'light', 'x', T0 + 25 * 3_600_000);
    expect(r2.level).toBe(1);
  });

  it('只人工恢复：一直停，人工探测 / 解除都留记录', () => {
    const r = tripRisk(emptyRisk('kuaishou'), 'manual', '验证', T0);
    expect(r.needsManual).toBe(true);
    expect(riskGate(r, T0 + 30 * 24 * 3_600_000)).toMatchObject({ ok: false, reason: 'manual' });
    const p = riskManualProbe(r, T0 + MIN, 'user');
    expect(riskGate(p, T0 + MIN)).toEqual({ ok: true, probe: true });
    const c = riskManualClear(r, T0 + MIN, 'user');
    expect(c.level).toBe(0);
    expect(c.events.map((e) => e.kind)).toEqual(['challenge', 'manual_clear']);
  });

  it('不认识的方案按稳妥算', () => {
    expect(scenarioOf('evil')).toBe('steady');
    expect(scenarioOf('strict')).toBe('strict');
  });
});

describe('夜间休眠', () => {
  const q = { enabled: true, start: '23:00', end: '07:00' };
  it('跨零点', () => {
    expect(inQuietHours(q, new Date(2026, 11, 2, 23, 30))).toBe(true);
    expect(inQuietHours(q, new Date(2026, 11, 3, 6, 59))).toBe(true);
    expect(inQuietHours(q, new Date(2026, 11, 3, 7, 0))).toBe(false);
    expect(inQuietHours(q, new Date(2026, 11, 2, 12, 0))).toBe(false);
    expect(inQuietHours({ ...q, enabled: false }, new Date(2026, 11, 2, 23, 30))).toBe(false);
  });
  it('结束时刻：今晚开始的到明早，早上的就是当天', () => {
    expect(quietEndsAt(q, new Date(2026, 11, 2, 23, 30))).toBe(new Date(2026, 11, 3, 7, 0).getTime());
    expect(quietEndsAt(q, new Date(2026, 11, 3, 3, 0))).toBe(new Date(2026, 11, 3, 7, 0).getTime());
    expect(quietEndsAt(q, new Date(2026, 11, 3, 12, 0))).toBe(0);
  });
  it('格式不对回落默认；起止相同视为不休眠', () => {
    expect(normalizeQuiet({ enabled: true, start: '25:00', end: '7:05' })).toEqual({ enabled: true, start: '23:00', end: '07:05' });
    expect(inQuietHours({ enabled: true, start: '08:00', end: '08:00' }, new Date(2026, 11, 2, 8, 0))).toBe(false);
  });
});
