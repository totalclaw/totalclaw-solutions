/**
 * 多平台内容运营工作台 · 读取诊断（主进程）：每次读页面走到哪一步、为什么停，生成给人看的一句话并留存。
 *
 *   - 记在本机 creator-hub/read-diag.json（每个平台 × 账号 × 读取类型留最后一次，另留最近 200 次）；
 *   - 写一条操作记录（read.diag / read.selftest），日志与诊断页、诊断包里都看得到；
 *   - 渲染层带了 taskId 的，挂到那条任务记录上（任务队列里直接看到原因）。
 * 话里只有数字、页面地址（去掉查询串）和平台界面上的固定字样，没有作品标题、评论原文、昵称。
 *
 * 读取路径（ingestWorks / ingestComments / ingestProfile / checkLogin / 评论增强 cm.ingest / monitor.ingest）不改签名：
 * ipc 层按 action 名统一包一层（traceRead），成功时取 readers 记下的核对计数，失败时按错误码归到某一步。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../shared/creatorHub/types';
import { bareUrl, type CaptureMeta, type ReadDiag, type ReadKind, type ReadStage } from '../../../shared/creatorHub/readDiag';
import { DATA_DIR, platformLabel, type HubIo } from './core';
import { compactText, normalizeText } from './extract';

export const F_READ_DIAG = `${DATA_DIR}/read-diag.json`;
const MAX_RECENT = 200;

/** readers 在一次读取里记下的核对计数（ipc 包装层取走后拼成诊断） */
export interface ReadStats {
  /** model = 模型整理 + 原文核对；api = 页面自己的数据接口 */
  via: 'model' | 'api';
  /** 用了哪个接口（api 时） */
  apiKey?: string;
  /** 模型 / 接口给了几条 */
  found: number;
  /** 核对通过收下几条 */
  kept: number;
  /** 标题 / 正文在页面上找不到而丢弃的条数 */
  textMissing?: number;
  /** 核对了几个数字、没通过几个 */
  numbers?: number;
  numbersFailed?: number;
  /** 没通过的数字样本：模型给的写法 → 页面上附近的写法 */
  samples?: Array<{ key: string; model: string; page: string[] }>;
  /** 给模型看的文字被截过（页面太长）：从第几个字开始、总共多少字 */
  cutFrom?: number;
  totalChars?: number;
  /** 资料：昵称核对通过没有 */
  nickname?: boolean;
  /** 资料：没核实的项 */
  unverifiedKeys?: string[];
  /** 页面自己的数据接口读失败的原因（退回模型整理时告诉人） */
  apiNote?: string;
}

const pending = new Map<string, ReadStats>();
/** 键按账号（默认账号 = 平台 id）：同一平台两个账号同时在读时，各取各的计数，不会被另一个账号清掉或拿走 */
const stashKey = (account: string, kind: ReadKind) => `${account}:${kind}`;

/** readers 记下这次读取的计数（同一账号同一类读取只留最后一次，ipc 层马上取走）；account = 账号键（默认账号 = 平台 id） */
export function stashStats(account: string, kind: ReadKind, stats: ReadStats): void {
  pending.set(stashKey(account, kind), stats);
}
export function takeStats(account: string, kind: ReadKind): ReadStats | undefined {
  const k = stashKey(account, kind);
  const s = pending.get(k);
  pending.delete(k);
  return s;
}

// ── 页面过程事实 → 人话 ─────────────────────────────

const secs = (ms?: number) => Math.max(0, Math.round((ms || 0) / 1000));

/** 「等了 8 秒、滚了 2 次，页面文字 3456 字」 */
export function captureFacts(page: Pick<PageCapture, 'text' | 'meta'>): string {
  const m = page.meta || {};
  const parts: string[] = [];
  if (m.waitedMs !== undefined) parts.push(i18nT('等了 {n} 秒', { n: secs(m.waitedMs) }));
  if (m.scrolls) parts.push(i18nT('滚了 {n} 次', { n: m.scrolls }));
  parts.push(i18nT('页面文字 {n} 字', { n: normalizeText(page.text).length }));
  if (m.shadowChars) parts.push(i18nT('其中 {n} 字从页面内嵌组件（shadow DOM）里补读', { n: m.shadowChars }));
  if (m.frameChars) parts.push(i18nT('{n} 字从内嵌框架里补读', { n: m.frameChars }));
  if (m.blockedFrames) parts.push(i18nT('{n} 个跨域内嵌框架读不到', { n: m.blockedFrames }));
  if (m.source === 'foreground-short') parts.push(i18nT('外部 Chrome 只读到了页面开头 2400 字'));
  return parts.join(i18nT('，'));
}

function factsOf(page: Pick<PageCapture, 'text' | 'meta'>): Record<string, string | number | boolean> {
  const m: CaptureMeta = page.meta || {};
  const f: Record<string, string | number | boolean> = { chars: normalizeText(page.text).length };
  if (m.waitedMs !== undefined) f.waitedSec = secs(m.waitedMs);
  if (m.scrolls !== undefined) f.scrolls = m.scrolls;
  if (m.ready) f.ready = m.ready;
  if (m.shadowChars) f.shadowChars = m.shadowChars;
  if (m.frameChars) f.frameChars = m.frameChars;
  if (m.blockedFrames) f.blockedFrames = m.blockedFrames;
  if (m.source) f.source = m.source;
  for (const a of m.api || []) f[`api:${a.key}`] = a.ok ? a.status : `${a.status || 0}${a.error ? ` ${a.error.slice(0, 40)}` : ''}`;
  return f;
}

function kindWhat(kind: ReadKind): string {
  switch (kind) {
    case 'works': return i18nT('作品列表');
    case 'comments': return i18nT('评论列表');
    case 'profile': return i18nT('账号资料');
    case 'monitor': return i18nT('监控页面');
    default: return i18nT('页面');
  }
}

const PROFILE_FIELD: Record<string, () => string> = {
  followers: () => i18nT('粉丝数'),
  following: () => i18nT('关注数'),
  likesTotal: () => i18nT('获赞数'),
  worksCount: () => i18nT('作品数'),
};

/** 页面文字短到像空白页的门槛 */
export const BLANK_CHARS = 40;

/**
 * 读取失败（CreatorHubError 的 code）→ 哪一步、怎么说。message 是原错误文案（已经是人话），这里补上过程事实。
 */
export function diagFromError(
  platform: CreatorPlatformId, kind: ReadKind, page: PageCapture | null, code: string, message: string, now: number,
): ReadDiag {
  const facts = page ? factsOf(page) : {};
  const where = page ? captureFacts(page) : '';
  const add = (s: string) => (where ? `${s}（${where}）` : s);
  let stage: ReadStage = 'capture';
  let text = message;
  switch (code) {
    case 'PLATFORM_CHALLENGE':
      stage = 'risk';
      text = i18nT('页面被平台拦截（滑块 / 验证 / 限频）：{p0}', { p0: message });
      break;
    case 'NOT_LOGGED_IN':
      stage = 'login';
      text = add(i18nT('停在登录页（请在浏览器里登录你自己的账号）'));
      break;
    case 'NOT_OWN_PAGE':
    case 'WRONG_PAGE':
      stage = 'own';
      text = i18nT('页面不是本账号的后台页，没有读取：浏览器停在 {p0}', { p0: page ? bareUrl(page.url) : '' });
      break;
    case 'EMPTY_PAGE':
      stage = 'page';
      text = add(i18nT('页面文字太少，像空白页：页面没加载出来（检查网络；开着代理 / VPN 的把这个平台设为直连）'));
      break;
    case 'LLM_ERROR':
    case 'LLM_FORMAT':
      stage = 'model';
      text = i18nT('页面读到了，整理这一步出错：{p0}', { p0: message });
      break;
    case 'NO_PROFILE':
    case 'NOT_LOGGED_IN_STATE':
      stage = 'login';
      break;
    default:
      stage = page ? 'verify' : 'capture';
      text = page ? add(message) : i18nT('打开 / 读取页面这一步失败：{p0}', { p0: message });
  }
  return { platform, kind, at: now, ok: false, stage, code: code || 'ERROR', message: text, ...(page ? { url: bareUrl(page.url) } : {}), facts };
}

/** 读取成功（或成功但什么都没收下）→ 人话 */
export function diagFromStats(platform: CreatorPlatformId, kind: ReadKind, page: PageCapture, stats: ReadStats | undefined, now: number): ReadDiag {
  const facts: Record<string, string | number | boolean> = { ...factsOf(page) };
  const base = { platform, kind, at: now, url: bareUrl(page.url) };
  const where = captureFacts(page);
  if (!stats) return { ...base, ok: true, stage: 'done', code: 'OK', message: i18nT('读完了（{p0}）', { p0: where }), facts };
  facts.via = stats.via;
  facts.found = stats.found;
  facts.kept = stats.kept;
  if (stats.numbers !== undefined) { facts.numbers = stats.numbers; facts.numbersFailed = stats.numbersFailed || 0; }
  if (stats.cutFrom !== undefined) { facts.cutFrom = stats.cutFrom; facts.totalChars = stats.totalChars || 0; }
  const meta = page.meta || {};
  const what = kindWhat(kind);
  const tail: string[] = [];
  if (stats.apiNote) tail.push(stats.apiNote);
  if (stats.numbersFailed) {
    const s = stats.samples?.[0];
    tail.push(s
      ? i18nT('{n} 个数字在页面上找不到，没有采用（例：模型给「{a}」，页面附近的写法是「{b}」）', { n: stats.numbersFailed, a: s.model, b: s.page.slice(0, 3).join(' / ') || '—' })
      : i18nT('{n} 个数字在页面上找不到，没有采用', { n: stats.numbersFailed }));
  }
  if (stats.cutFrom !== undefined && stats.totalChars) tail.push(i18nT('页面文字 {a} 字太长，模型只看了其中一段', { a: stats.totalChars }));
  const extra = tail.length ? `${i18nT('；')}${tail.join(i18nT('；'))}` : '';

  if (kind === 'profile' && (stats.kept > 0 || stats.nickname)) {
    const missing = (stats.unverifiedKeys || []).map((k) => PROFILE_FIELD[k]?.() || k);
    const msg = stats.via === 'api'
      ? i18nT('通过页面自己的数据接口读到账号资料（{n} 项数字，直接取自接口原文）', { n: stats.kept })
      : i18nT('读到账号资料：{n} 项数字核对通过', { n: stats.kept });
    const miss = missing.length ? `${i18nT('；')}${i18nT('{p0} 在页面上没核对上，没有采用', { p0: missing.join(i18nT('、')) })}` : '';
    const apiNote = stats.apiNote ? `${i18nT('；')}${stats.apiNote}` : '';
    return { ...base, ok: true, stage: 'done', code: missing.length ? 'OK_PARTIAL' : 'OK', message: `${msg}${miss}${apiNote}`, facts };
  }
  if (stats.kept > 0) {
    const msg = stats.via === 'api'
      ? i18nT('通过页面自己的数据接口读到 {n} 条（数字直接取自接口原文）', { n: stats.kept })
      : i18nT('读到 {k} 条（模型认出 {m} 条，核对通过 {k} 条）', { k: stats.kept, m: stats.found });
    return { ...base, ok: true, stage: 'done', code: stats.numbersFailed ? 'OK_PARTIAL' : 'OK', message: `${msg}${extra}`, facts };
  }
  if (stats.via === 'api') {
    return { ...base, ok: true, stage: 'list', code: 'LIST_EMPTY', message: `${i18nT('页面自己的数据接口返回 0 条（账号下还没有）')}${extra}`, facts };
  }
  if (kind === 'profile') {
    const msg = stats.nickname
      ? i18nT('读到昵称，但粉丝 / 获赞 / 作品数都没核对上（{p0}）', { p0: where })
      : i18nT('没读出账号资料：页面上没找到昵称和粉丝数（{p0}）', { p0: where });
    return { ...base, ok: false, stage: 'verify', code: 'PROFILE_UNVERIFIED', message: `${msg}${extra}`, facts };
  }
  // 什么都没收下：按先后找原因
  if (meta.ready === 'empty') {
    return { ...base, ok: true, stage: 'list', code: 'LIST_EMPTY', message: i18nT('{p0}是空的：页面上写着「{p1}」', { p0: what, p1: meta.readyMark || '' }), facts };
  }
  if (stats.found > 0) {
    const why = stats.textMissing && stats.textMissing >= stats.found
      ? i18nT('标题 / 正文在页面上找不到（模型可能改写了原文）')
      : i18nT('核对没通过');
    return { ...base, ok: false, stage: 'verify', code: 'VERIFY_DROPPED_ALL', message: `${i18nT('模型读出 {m} 条，核对通过 0 条：{p0}', { m: stats.found, p0: why })}${extra}`, facts };
  }
  const chars = normalizeText(page.text).length;
  if (chars < BLANK_CHARS) {
    return { ...base, ok: false, stage: 'page', code: 'BLANK_PAGE', message: i18nT('页面文字只有 {n} 字，像空白页（{p0}）', { n: chars, p0: where }), facts };
  }
  if (meta.ready === 'missing') {
    return {
      ...base, ok: false, stage: 'list', code: 'LIST_NOT_READY',
      message: `${i18nT('{p0}没加载出来（等了 {s} 秒、滚了 {n} 次，页面上一直没出现列表）', { p0: what, s: secs(meta.waitedMs), n: meta.scrolls || 0 })}${extra}`, facts,
    };
  }
  return {
    ...base, ok: false, stage: 'model', code: 'MODEL_FOUND_NONE',
    message: `${i18nT('页面读到了，但没从页面文字里认出{p0}（{p1}）：可能列表在页面下方还没加载，或平台改了页面布局', { p0: what, p1: where })}${extra}`, facts,
  };
}

/** 检测登录的诊断：判定 + 依据 */
export function diagFromLogin(
  def: Pick<CreatorPlatformDef, 'id' | 'read'>, page: PageCapture, verdict: { status: string; reason: string; hit?: string }, risk: string, foreign: boolean, now: number,
): ReadDiag {
  const base = { platform: def.id, kind: 'login' as ReadKind, at: now, url: bareUrl(page.url), facts: factsOf(page) };
  const where = captureFacts(page);
  if (risk) return { ...base, ok: false, stage: 'risk', code: 'CHALLENGE', message: i18nT('页面被平台拦截（滑块 / 验证 / 限频），没有判断登录') };
  if (foreign) return { ...base, ok: false, stage: 'own', code: 'FOREIGN', message: i18nT('浏览器当前页面不是 {p0} 的页面，没有判断', { p0: platformLabel(def.id) }) };
  if (verdict.status === 'logged_in') {
    const msg = verdict.reason === 'api'
      ? i18nT('已登录（页面自己的账号信息接口确认）')
      : verdict.hit ? i18nT('已登录：页面上有「{p0}」', { p0: verdict.hit }) : i18nT('已登录');
    return { ...base, ok: true, stage: 'done', code: 'LOGGED_IN', message: msg };
  }
  if (verdict.status === 'logged_out') {
    return {
      ...base, ok: false, stage: 'login', code: 'LOGIN_PAGE',
      message: verdict.reason === 'api'
        ? i18nT('没有登录（页面自己的账号信息接口说未登录，请在浏览器里登录）')
        : verdict.reason === 'login_url'
        ? i18nT('停在登录页（地址是登录页，请在浏览器里登录）')
        : i18nT('停在登录页（页面上有「{p0}」，请在浏览器里登录）', { p0: verdict.hit || '' }),
    };
  }
  if (verdict.reason === 'empty' || compactText(page.text).length < BLANK_CHARS) {
    return { ...base, ok: false, stage: 'page', code: 'BLANK_PAGE', message: i18nT('页面文字太少，像空白页（{p0}）：检查网络 / 代理后再试', { p0: where }) };
  }
  return {
    ...base, ok: false, stage: 'login', code: 'LOGIN_UNKNOWN',
    message: verdict.reason === 'mixed'
      ? i18nT('判断不了：页面上同时有后台字样和登录字样（「{p0}」）（{p1}）', { p0: verdict.hit || '', p1: where })
      : i18nT('判断不了：页面上没有后台字样也没有登录字样（{p0}）', { p0: where }),
  };
}


// ── 存储 ─────────────────────────────────────────────

export interface ReadDiagFile {
  /** 键：<平台或账号键>:<读取类型> */
  last: Record<string, ReadDiag>;
  recent: ReadDiag[];
}

export function loadDiags(io: HubIo): ReadDiagFile {
  const raw = io.read<Partial<ReadDiagFile>>(F_READ_DIAG, {});
  return {
    last: raw.last && typeof raw.last === 'object' ? raw.last : {},
    recent: Array.isArray(raw.recent) ? raw.recent : [],
  };
}

export function saveDiag(io: HubIo, d: ReadDiag, accountKey?: string): void {
  const f = loadDiags(io);
  const key = `${accountKey || d.platform}:${d.kind}${d.selftest ? ':selftest' : ''}`;
  f.last[key] = d;
  f.recent = [...f.recent, d].slice(-MAX_RECENT);
  io.write(F_READ_DIAG, f);
}

// ── 渲染层传来的过程事实与接口原文：只留认识的字段并限长 ──

const API_BODY_LIMIT = 400_000;

export function sanitizeCaptureExtras(raw: unknown): Pick<PageCapture, 'meta' | 'api'> {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const out: Pick<PageCapture, 'meta' | 'api'> = {};
  const m = p.meta && typeof p.meta === 'object' ? p.meta : null;
  if (m) {
    const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(Math.round(v), 10_000_000) : undefined);
    const meta: CaptureMeta = {};
    for (const k of ['waitedMs', 'scrolls', 'bodyChars', 'shadowChars', 'frameChars', 'blockedFrames', 'ariaChars'] as const) {
      const v = n(m[k]);
      if (v !== undefined) meta[k] = v;
    }
    if (typeof m.stable === 'boolean') meta.stable = m.stable;
    if (['found', 'empty', 'missing', ''].includes(m.ready)) meta.ready = m.ready;
    if (typeof m.readyMark === 'string') meta.readyMark = m.readyMark.slice(0, 60);
    if (['dom', 'foreground', 'foreground-short'].includes(m.source)) meta.source = m.source;
    if (Array.isArray(m.api)) {
      meta.api = m.api.slice(0, 6).map((a: any) => ({
        key: String(a?.key || '').slice(0, 40), status: n(a?.status) ?? 0, ok: !!a?.ok, bytes: n(a?.bytes) ?? 0, ...(a?.error ? { error: String(a.error).slice(0, 200) } : {}),
      }));
    }
    out.meta = meta;
  }
  if (Array.isArray(p.api)) {
    out.api = p.api.slice(0, 6).map((a: any) => ({
      key: String(a?.key || '').slice(0, 40),
      url: String(a?.url || '').slice(0, 2000),
      status: typeof a?.status === 'number' && Number.isFinite(a.status) ? a.status : 0,
      body: String(a?.body || '').slice(0, API_BODY_LIMIT),
      ...(a?.error ? { error: String(a.error).slice(0, 200) } : {}),
    }));
  }
  return out;
}
