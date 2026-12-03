/**
 * 多平台内容运营工作台 · 读取诊断的 ipc 包装：读页面的几个 action（检测登录 / 读资料 / 读作品 / 读评论 / 评论增强 / 监控）
 * 不改各自的签名，由 ipc 入口按 action 名统一包一层：
 *   成功 → 取 readers 记下的核对计数（takeStats）拼成诊断；失败 → 按错误码归到某一步（diagFromError），原错误照样抛出。
 * 诊断存 read-diag.json、没读成或只核对上一部分的写一条操作记录（read.diag），渲染层带了 taskId 的挂到那条任务上。
 * 记诊断本身出任何错都吞掉，绝不影响读取结果。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import { urlBelongsToPlatform } from '../../../shared/creatorHub/platforms';
import type { ReadDiag, ReadKind } from '../../../shared/creatorHub/readDiag';
import type { HubTask, PageCapture } from '../../../shared/creatorHub/types';
import type { HubIo } from './core';
import { detectRisk, tidyText } from './extract';
import { loginVerdict as verdictOf, readRisk } from './readers';
import { diagFromError, diagFromLogin, diagFromStats, saveDiag, sanitizeCaptureExtras, takeStats } from './readDiag';

/** 要记诊断的 action → 读取类型 */
export const TRACED_ACTIONS: Readonly<Record<string, ReadKind>> = {
  'account.check': 'login',
  'profile.ingest': 'profile',
  'works.ingest': 'works',
  'comments.ingest': 'comments',
  'cm.ingest': 'comments',
  'monitor.ingest': 'monitor',
};

export interface TraceHost {
  io: HubIo;
  now(): number;
  def(platform: unknown): CreatorPlatformDef;
  audit(kind: string, detail: string, platform?: CreatorPlatformId, accountId?: string): void;
  upsertTask?(input: Partial<HubTask>): unknown;
  accountKeyFor?(platform: unknown, accountId?: unknown): string;
}

export function kindLabel(kind: ReadKind): string {
  switch (kind) {
    case 'login': return i18nT('检测登录');
    case 'profile': return i18nT('读账号资料');
    case 'works': return i18nT('读作品');
    case 'comments': return i18nT('读评论');
    default: return i18nT('监控');
  }
}

function pageOf(raw: unknown): PageCapture | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  return { url: String(p.url || '').slice(0, 2000), title: String(p.title || '').slice(0, 300), text: String(p.text || '').slice(0, 60_000), links: [], ...sanitizeCaptureExtras(p) };
}

/** 记一条诊断：本机诊断文件 + 操作记录（不是 OK 的）+ 任务记录（带了 taskId 的） */
export function recordDiag(host: TraceHost, d: ReadDiag, opts: { accountId?: string; taskId?: string } = {}): void {
  try {
    const key = host.accountKeyFor ? host.accountKeyFor(d.platform, opts.accountId) : d.platform;
    saveDiag(host.io, d, key);
    // 没读成 / 只核对上一部分的写操作记录（正常读完的已有 works.read 等记录，不重复）；自检每次都记
    if (!d.ok || d.code === 'OK_PARTIAL' || d.selftest) {
      host.audit(d.selftest ? 'read.selftest' : 'read.diag', `${kindLabel(d.kind)} · ${d.message}`.slice(0, 400), d.platform, key !== d.platform ? key : undefined);
    }
    if (opts.taskId && host.upsertTask) {
      host.upsertTask({ id: String(opts.taskId).slice(0, 80), diag: d.message.slice(0, 400) });
    }
  } catch { /* 诊断记不下来不影响读取 */ }
}

/** 包一层：不在 TRACED_ACTIONS 里的 action 原样返回 */
export function traceRead(action: string, host: TraceHost, handler: (payload: any) => unknown): (payload: any) => unknown {
  const kind = TRACED_ACTIONS[action];
  if (!kind) return handler;
  return async (payload: any) => {
    const p = payload && typeof payload === 'object' ? payload : {};
    const page = pageOf(p.page);
    let def: CreatorPlatformDef | null = null;
    try { def = p.platform ? host.def(p.platform) : null; } catch { def = null; }
    const platform = def?.id;
    const opts = { accountId: p.accountId ? String(p.accountId) : undefined, taskId: p.taskId ? String(p.taskId) : undefined };
    // 核对计数按账号取（同一平台两个账号同时在读，不清掉 / 拿走另一个账号的）
    const acc = platform ? statsKey(host, platform, opts.accountId) : '';
    if (acc) takeStats(acc, kind); // 清掉这个账号上一次没被取走的
    // 多屏读作品：第 2 屏起只是「再往下读一点」，成功了不覆盖第 1 屏的诊断（出错照记）
    const later = kind === 'works' && Number(p.screen) > 0;
    try {
      const r: any = await handler(payload);
      let d: ReadDiag | null = null;
      try {
        d = later ? null : okDiag(kind, def, page, r, host.now(), acc);
        if (d) recordDiag(host, d, opts);
      } catch { /* 同上 */ }
      // 结果里带上诊断（浅拷贝，不动存储里的对象），界面一条都没读到时直接说原因
      return d && r && typeof r === 'object' && !Array.isArray(r) ? { ...r, readDiag: d } : r;
    } catch (e) {
      try {
        if (platform) recordDiag(host, diagFromError(platform, kind, page, String((e as any)?.code || ''), tidyText(String((e as Error)?.message || e)), host.now()), opts);
      } catch { /* 同上 */ }
      throw e;
    }
  };
}

/** 账号键（默认账号 = 平台 id）；账号已删除等解析不了时退回平台 id */
function statsKey(host: TraceHost, platform: CreatorPlatformId, accountId?: string): string {
  if (!host.accountKeyFor) return platform;
  try { return host.accountKeyFor(platform, accountId); } catch { return platform; }
}

function okDiag(kind: ReadKind, def: CreatorPlatformDef | null, page: PageCapture | null, r: any, now: number, acc: string): ReadDiag | null {
  if (kind === 'monitor') return monitorDiag(page, r, now);
  if (!def || !page) return null;
  if (kind === 'login') {
    const risk = readRisk(page);
    const foreign = !urlBelongsToPlatform(def, page.url);
    return diagFromLogin(def, page, verdictOf(def, page), risk, foreign, now);
  }
  // 评论增强的软失败（{ ok:false, code, message }）
  if (r && r.ok === false && typeof r.code === 'string') return diagFromError(def.id, kind, page, r.code, String(r.message || ''), now);
  return diagFromStats(def.id, kind, page, takeStats(acc || def.id, kind), now);
}

function monitorDiag(page: PageCapture | null, r: any, now: number): ReadDiag | null {
  const t = r?.target;
  if (!t?.platform || !page) return null;
  if (r?.paused) {
    return diagFromError(t.platform, 'monitor', page, detectRisk(page) ? 'PLATFORM_CHALLENGE' : 'MONITOR_PAUSED', String(r.paused), now);
  }
  const run = Array.isArray(t.runs) ? t.runs[t.runs.length - 1] : null;
  const count = Number(run?.count) || 0;
  return diagFromStats(t.platform, 'monitor', page, { via: 'model', found: count, kept: count }, now);
}
