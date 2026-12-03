/**
 * 多平台内容运营工作台 · 风控（纯逻辑，主进程与渲染层共用，不 import electron / i18n）。
 *
 * 原则：页面一出现验证 / 访问频繁提示就停下这个平台的全部读取 —— 这一条哪个方案都不变。
 * 方案只决定「停多久、到点怎么恢复」：
 *   - manual（只人工恢复）：停了就一直停，要人点「解除」；
 *   - light / steady / strict：按阶梯冷却（24 小时内第几次触发就停第几级），冷却到点后下一次读取当作一次探测，
 *     探测正常就恢复，又遇到验证就进入下一级。
 * 冷却 / 探测只是「少读、晚读」，不做任何绕过（不换出口、不改指纹、不模拟人手）。
 */
import type { CreatorPlatformId } from './platforms';
import type { PlatformRisk, QuietHours, RiskEvent, RiskScenario } from './types';

export interface ScenarioPreset {
  /** 同一平台同类页面两次读取的最小间隔（秒） */
  readGapSec: number;
  /** 全部监控每小时合计上限 */
  monitorHourlyCap: number;
  /** 自动检查最短间隔（小时） */
  minIntervalHours: number;
  /** 冷却阶梯（分钟）；空 = 只人工恢复 */
  ladderMin: number[];
  /** 夜间休眠是否强制打开 */
  forceQuiet: boolean;
}

export const SCENARIOS: Record<RiskScenario, ScenarioPreset> = {
  manual: { readGapSec: 60, monitorHourlyCap: 6, minIntervalHours: 6, ladderMin: [], forceQuiet: false },
  light: { readGapSec: 60, monitorHourlyCap: 10, minIntervalHours: 1, ladderMin: [15, 60, 180, 720], forceQuiet: false },
  steady: { readGapSec: 60, monitorHourlyCap: 6, minIntervalHours: 3, ladderMin: [30, 120, 360, 1440], forceQuiet: false },
  strict: { readGapSec: 180, monitorHourlyCap: 3, minIntervalHours: 6, ladderMin: [120, 360, 1440, 4320], forceQuiet: true },
};
export const DEFAULT_SCENARIO: RiskScenario = 'steady';
export const SCENARIO_IDS: readonly RiskScenario[] = ['manual', 'light', 'steady', 'strict'];
export const DEFAULT_QUIET: QuietHours = { enabled: false, start: '23:00', end: '07:00' };

const DAY = 24 * 3_600_000;
const MAX_EVENTS = 40;

export function scenarioOf(v: unknown): RiskScenario {
  return (SCENARIO_IDS as readonly string[]).includes(String(v)) ? (v as RiskScenario) : DEFAULT_SCENARIO;
}

export function emptyRisk(platform: CreatorPlatformId): PlatformRisk {
  return { platform, level: 0, events: [] };
}

function pushEvent(r: PlatformRisk, ev: RiskEvent): void {
  r.events = [...r.events, ev].slice(-MAX_EVENTS);
}

/** 24 小时内触发过几次（含这一次之前的） */
function recentChallenges(r: PlatformRisk, now: number): number {
  return r.events.filter((e) => e.kind === 'challenge' && now - e.at < DAY).length;
}

/** 平台出现验证 / 限频：进入下一级冷却（manual 方案：一直停到人解除） */
export function tripRisk(prev: PlatformRisk, scenario: RiskScenario, reason: string, now: number): PlatformRisk {
  const r: PlatformRisk = { ...prev, events: [...prev.events] };
  const ladder = SCENARIOS[scenario].ladderMin;
  const n = recentChallenges(r, now) + 1;
  pushEvent(r, { at: now, kind: 'challenge', detail: reason });
  r.reason = reason;
  r.since = r.level > 0 && r.since ? r.since : now;
  if (!ladder.length) {
    r.level = Math.max(1, Math.min(4, n));
    r.needsManual = true;
    delete r.cooldownUntil;
    return r;
  }
  r.level = Math.min(ladder.length, n);
  r.needsManual = false;
  r.cooldownUntil = now + ladder[r.level - 1] * 60_000;
  return r;
}

export type RiskGate =
  | { ok: true; probe: boolean }
  | { ok: false; reason: 'manual' | 'cooling'; waitMs: number };

/** 读之前问一下：能不能读；冷却已过的这一次是探测 */
export function riskGate(r: PlatformRisk | undefined, now: number): RiskGate {
  if (!r || r.level <= 0) return { ok: true, probe: false };
  if (r.needsManual) return { ok: false, reason: 'manual', waitMs: 0 };
  const until = r.cooldownUntil || 0;
  if (until > now) return { ok: false, reason: 'cooling', waitMs: until - now };
  return { ok: true, probe: true };
}

/** 探测（或冷却后的第一次读取）正常：恢复 */
export function riskProbeOk(prev: PlatformRisk, now: number): PlatformRisk {
  if (prev.level <= 0) return prev;
  const r: PlatformRisk = { ...prev, events: [...prev.events], level: 0 };
  delete r.cooldownUntil;
  delete r.needsManual;
  delete r.reason;
  delete r.since;
  pushEvent(r, { at: now, kind: 'probe_ok', detail: '' });
  return r;
}

/** 人工：现在就探测一次（把冷却截到现在，下一次读取就是探测；manual 方案也适用） */
export function riskManualProbe(prev: PlatformRisk, now: number, by: string): PlatformRisk {
  if (prev.level <= 0) return prev;
  const r: PlatformRisk = { ...prev, events: [...prev.events], cooldownUntil: now, needsManual: false };
  pushEvent(r, { at: now, kind: 'manual_probe', detail: by });
  return r;
}

/** 人工：直接解除（留记录） */
export function riskManualClear(prev: PlatformRisk, now: number, by: string): PlatformRisk {
  const r: PlatformRisk = { ...prev, events: [...prev.events], level: 0 };
  delete r.cooldownUntil;
  delete r.needsManual;
  delete r.reason;
  delete r.since;
  pushEvent(r, { at: now, kind: 'manual_clear', detail: by });
  return r;
}

function minutesOf(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

export function normalizeQuiet(raw: unknown): QuietHours {
  const q = (raw && typeof raw === 'object' ? raw : {}) as Partial<QuietHours>;
  const start = minutesOf(String(q.start || '')) === null ? DEFAULT_QUIET.start : String(q.start).trim().padStart(5, '0');
  const end = minutesOf(String(q.end || '')) === null ? DEFAULT_QUIET.end : String(q.end).trim().padStart(5, '0');
  return { enabled: !!q.enabled, start, end };
}

/** 本地时间是否落在休眠时段（支持跨零点，如 23:00–07:00；起止相同视为不休眠） */
export function inQuietHours(q: QuietHours | undefined, at: Date): boolean {
  if (!q?.enabled) return false;
  const s = minutesOf(q.start);
  const e = minutesOf(q.end);
  if (s === null || e === null || s === e) return false;
  const m = at.getHours() * 60 + at.getMinutes();
  return s < e ? m >= s && m < e : m >= s || m < e;
}

/** 休眠什么时候结束（返回时间戳；不在休眠里返回 0） */
export function quietEndsAt(q: QuietHours | undefined, at: Date): number {
  if (!inQuietHours(q, at)) return 0;
  const e = minutesOf(q!.end)!;
  const d = new Date(at.getTime());
  d.setSeconds(0, 0);
  d.setHours(Math.floor(e / 60), e % 60);
  if (d.getTime() <= at.getTime()) d.setDate(d.getDate() + 1);
  return d.getTime();
}
