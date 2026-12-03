/**
 * 多平台内容运营工作台 · 读取自检（日志与诊断页「读取自检」）：
 * 按正式读取同一套步骤（风控 → 登录 → 本账号页面 → 列表 → 页面接口 / 模型整理 → 原文核对）把作品页、资料页、评论页各读一遍，
 * 只给出诊断、不写作品 / 资料 / 评论数据。诊断存 read-diag.json 并写操作记录（read.selftest）。
 *
 * 闸门照旧：风控冷却 / 只人工恢复 / 夜间休眠一律先过 gate；页面出现验证照样 trip（停下、冷却）；
 * 同一账号 READ_SELFTEST_GAP_SEC 秒内只自检一次（自检一次会打开三个页面）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { ReadDiag, ReadKind } from '../../../shared/creatorHub/readDiag';
import type { PageCapture } from '../../../shared/creatorHub/types';
import { CreatorHubError, platformLabel, type ActionRegistrar, type AreaEnv, type HubCore } from './core';
import { extractComments, extractProfile, extractWorks, loginVerdict, pageProblem } from './readers';
import { diagFromError, diagFromLogin, diagFromStats, loadDiags, sanitizeCaptureExtras, takeStats } from './readDiag';
import { recordDiag, type TraceHost } from './readTrace';
import { detectRisk } from './extract';
import { urlBelongsToPlatform } from '../../../shared/creatorHub/platforms';

export const READ_SELFTEST_GAP_SEC = 120;
type StepKind = Extract<ReadKind, 'works' | 'profile' | 'comments'>;

export interface SelftestStep { kind: StepKind; url: string; skip?: string }
export interface SelftestPlan { browser: CreatorPlatformDef['browser']; accountId: string; steps: SelftestStep[] }

function cleanPage(raw: unknown): PageCapture {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || '').slice(0, 2000),
    title: String(p.title || '').slice(0, 300),
    text: String(p.text || '').slice(0, 60_000),
    links: links
      .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
      .slice(0, 200)
      .map(([t, h]) => [String(t || '').slice(0, 200), String(h || '').slice(0, 2000)] as [string, string]),
    ...sanitizeCaptureExtras(p),
  };
}

/** 自检要打开哪几页（作品在本人主页的平台没填主页就跳过作品 / 资料两步，并说明） */
export function selftestPlan(def: CreatorPlatformDef, profileUrl: string, accountId: string): SelftestPlan {
  const needProfile = def.worksOnProfile && !profileUrl;
  const skip = needProfile ? i18nT('{p0} 的作品在你本人主页上：先在「平台账号」填写你自己的主页链接', { p0: platformLabel(def.id) }) : '';
  return {
    browser: def.browser,
    accountId,
    steps: [
      { kind: 'works', url: def.worksOnProfile ? profileUrl : def.urls.works, ...(skip ? { skip } : {}) },
      { kind: 'profile', url: def.worksOnProfile ? profileUrl : def.urls.profile || def.urls.login, ...(skip ? { skip } : {}) },
      { kind: 'comments', url: def.urls.comments },
    ],
  };
}

export function register(core: HubCore, h: ActionRegistrar, _env: AreaEnv): void {
  const last = new Map<string, number>();
  const host: TraceHost = {
    io: core.io,
    now: () => core.now(),
    def: (p) => core.def(p),
    audit: (k, d, p, a) => core.audit(k, d, p, a),
    ...(core.accountKeyFor ? { accountKeyFor: (p: unknown, a?: unknown) => core.accountKeyFor!(p, a) } : {}),
  };
  const keyOf = (def: CreatorPlatformDef, accountId: unknown) => (core.accountKeyFor ? core.accountKeyFor(def.id, accountId) : def.id);

  /** 领许可：过风控 / 休眠闸门、自检间隔；返回要打开的页 */
  h('readcheck.begin', (p) => {
    const def = core.def(p.platform);
    const key = keyOf(def, p.accountId);
    core.gate(key, 'manual');
    const now = core.now();
    const wait = Math.ceil(((last.get(key) || 0) + READ_SELFTEST_GAP_SEC * 1000 - now) / 1000);
    if (wait > 0) throw new CreatorHubError('TOO_SOON', i18nT('读取自检会打开三个页面，同一账号 {p0} 秒内只做一次，请 {p1} 秒后再试', { p0: READ_SELFTEST_GAP_SEC, p1: wait }));
    last.set(key, now);
    return selftestPlan(def, core.account(key)?.profileUrl || '', key);
  });

  /** 自检一页：只判断、只整理，不写数据；返回诊断 */
  h('readcheck.page', async (p): Promise<ReadDiag> => {
    const def = core.def(p.platform);
    const key = keyOf(def, p.accountId);
    const kind: StepKind = p.kind === 'profile' || p.kind === 'comments' ? p.kind : 'works';
    const now = core.now();
    const opts = { accountId: key !== def.id ? key : undefined };
    if (p.error) {
      // 渲染层打开 / 读页面就失败了（标签打不开、外部 Chrome 没开…）
      const d = { ...diagFromError(def.id, kind, null, 'CAPTURE', String(p.error).slice(0, 300), now), selftest: true };
      recordDiag(host, d, opts);
      return d;
    }
    const page = cleanPage(p.page);
    const finish = (d: ReadDiag): ReadDiag => {
      const out = { ...d, selftest: true };
      recordDiag(host, out, opts);
      return out;
    };
    const problem = pageProblem(def, page, kind, core.account(key)?.profileUrl || '');
    if (problem) {
      if (problem.code === 'PLATFORM_CHALLENGE') {
        const why = core.trip(key, problem.risk || 'challenge');
        return finish(diagFromError(def.id, kind, page, problem.code, why, now));
      }
      return finish(diagFromError(def.id, kind, page, problem.code, problem.message, now));
    }
    takeStats(def.id, kind);
    try {
      if (kind === 'works') await extractWorks(core, def, page, now);
      else if (kind === 'profile') await extractProfile(core, def, page, now);
      else await extractComments(core, def, page);
    } catch (e) {
      return finish(diagFromError(def.id, kind, page, String((e as any)?.code || ''), String((e as Error)?.message || e), now));
    }
    core.readOk(key);
    return finish(diagFromStats(def.id, kind, page, takeStats(def.id, kind), now));
  });

  /** 自检时顺带看登录：用作品页 / 资料页判（不改账号状态，只给诊断） */
  h('readcheck.login', (p): ReadDiag => {
    const def = core.def(p.platform);
    const page = cleanPage(p.page);
    const risk = detectRisk(page);
    const foreign = !urlBelongsToPlatform(def, page.url);
    return { ...diagFromLogin(def, page, loginVerdict(def, page), risk, foreign, core.now()), selftest: true };
  });

  /** 最近的读取诊断（每个账号每类读取最后一次 + 最近 200 次） */
  h('read.diag', () => loadDiags(core.io));
}
