/**
 * 读取自检（日志与诊断页）：按正式读取同样的打开 / 等待 / 读法把作品页、资料页、评论页各读一遍，
 * 交主进程「只判断、只整理、不写数据」，拿回每一步的诊断（停在哪一步、为什么）。
 * 主进程先过风控 / 休眠闸门与自检间隔；页面出现验证就停，不再读后面的页。
 */
import { t as i18nT } from '../../i18n';
import type { CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { ReadDiag, ReadKind } from '../../../shared/creatorHub/readDiag';
import type { PageCapture } from '../../../shared/creatorHub/types';
import { errorMessage, hub } from './shared';
import { capturePage, contextFor, readOptions, YOUTUBE_CONTEXT } from './pageIo';

export interface SelftestStepPlan { kind: Extract<ReadKind, 'works' | 'profile' | 'comments'>; url: string; skip?: string }
export interface SelftestPlanDto { browser: CreatorPlatformDef['browser']; accountId: string; steps: SelftestStepPlan[] }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 跳过的一步：主进程没打开页面，直接给人看原因 */
function skipped(p: CreatorPlatformDef, kind: ReadKind, why: string): ReadDiag {
  return { platform: p.id, kind, at: Date.now(), ok: false, stage: 'login', code: 'SKIPPED', message: why, selftest: true };
}

export interface SelftestDeps {
  capture?: typeof capturePage;
  call?: typeof hub;
  gapMs?: number;
}

export async function runReadSelftest(
  p: CreatorPlatformDef,
  accountId: string | undefined,
  onStep?: (text: string) => void,
  deps: SelftestDeps = {},
): Promise<ReadDiag[]> {
  const capture = deps.capture || capturePage;
  const call = deps.call || hub;
  const acc = accountId && accountId !== p.id ? { accountId } : {};
  const plan = await call<SelftestPlanDto>('readcheck.begin', { platform: p.id, ...acc });
  const ctx = plan.browser === 'external' ? YOUTUBE_CONTEXT : contextFor(accountId || p.id);
  const out: ReadDiag[] = [];
  let lastUrl = '';
  let lastPage: PageCapture | null = null;
  let loginDone = false;
  for (const step of plan.steps) {
    if (step.skip) { out.push(skipped(p, step.kind, step.skip)); continue; }
    if (!step.url) continue;
    onStep?.(i18nT('自检：打开{p0}', { p0: kindText(step.kind) }));
    let page: PageCapture;
    try {
      // 同一个地址（作品在本人主页的平台、资料与登录同页）不重复打开
      page = lastPage && step.url === lastUrl && step.kind !== 'works'
        ? lastPage
        : await capture({ browser: plan.browser, contextId: ctx, url: step.url, timeoutMs: 20_000, read: readOptions(p, step.kind) });
    } catch (e) {
      out.push(await call<ReadDiag>('readcheck.page', { platform: p.id, kind: step.kind, error: errorMessage(e), ...acc }));
      continue;
    }
    lastUrl = step.url;
    lastPage = page;
    if (!loginDone) {
      loginDone = true;
      out.push(await call<ReadDiag>('readcheck.login', { platform: p.id, page, ...acc }));
    }
    onStep?.(i18nT('自检：整理并核对{p0}', { p0: kindText(step.kind) }));
    const d = await call<ReadDiag>('readcheck.page', { platform: p.id, kind: step.kind, page, ...acc });
    out.push(d);
    // 平台拦截就停：后面的页不再打开
    if (d.stage === 'risk') break;
    await sleep(deps.gapMs ?? 3000);
  }
  return out;
}

export function kindText(kind: ReadKind): string {
  switch (kind) {
    case 'login': return i18nT('登录');
    case 'profile': return i18nT('账号资料');
    case 'works': return i18nT('作品');
    case 'comments': return i18nT('评论');
    default: return i18nT('监控');
  }
}
